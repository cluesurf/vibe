module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Arcosh
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Mathlib.NumberTheory.Real.GoldenRatio
public import Vibe.Curved5DOrbifoldD4HorosphereOSAndD4ThetaModuli
public import Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding

import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Five-Orthoplex `U(1)_X` Grading and Exact Seesaw Cancellation, `Q₂₄` Spinor-Plus-Singlet Embedding, and Warped `AdS₅` `D₄` Gauge Action

Scope: Three explicit, custom-axiom-free Lean 4.35.0 public headline theorems.
Part 1 proves the exact `U(1)_X` (`X = 3 (B - L) - 4 T_{3R} = ε₀ + ε₁ + ε₂ - ε₃ - ε₄`) and
Pati-Salam left-right parity (`P_{LR} = -ε₃ ε₄`) grading directly on the `16` even-chirality
facets (`evenSpinor16L`) of one 5-orthoplex cell in `Cl(10)`, including exact multiplicity counts
(`10 + 5 + 1 = 16` under `U(1)_X`, `8 + 8 = 16` under `P_{LR}`), exact `SU(2)_L`/`SU(2)_R`
chirality characterization of `P_{LR}` via `cartanT3L` and `cartanT3R`, exact `Cl(10)` Cartan
generator realization `u1xCartanMat` and quadratic grade-4 `Spin(4)` chirality parity operator
`psLRParityMat = -4 H₃ H₄`, vanishing of all `7` `U(1)_X` anomaly sums (`∑ X`, `∑ X³`,
`∑ Y² X`, `∑ Y X²`, `∑ T_{3L}² X`, `∑ T_{3C}² X`, and `∑ T_{8C}² X`), zero-additional-parameter
prediction `n₁ = 2 n₁₀ - n_{5bar}` yielding `(5, 2, 8)` and `(5, 3, 7)` from the two-parameter
linear `U(1)_X` law, versus the quadratic Casimir `X²` identity `n₁ = 3 n_{5bar} - 2 n₁₀` forcing
`n₁ < 0` whenever `3 n_{5bar} < 2 n₁₀` (in particular `(5, 2) ↦ -4 < 0` and `(5, 3) ↦ -1 < 0`),
exact matrix-level Type-I seesaw `F₁`-cancellation
`(F₁ M_D)ᵀ (F₁ M_R F₁)⁻¹ (F₁ M_D) = M_Dᵀ M_R⁻¹ M_D` for arbitrary dimension `n`, and the exact
`3 × 3` Majorana determinant scaling `det(F₁ M_R F₁) = w^{4 Δ} det(M_R)` specialized to `Δ = 6`
and `w = φ⁻²` (`w²⁴ = φ⁻⁴⁸ ∈ (9 × 10⁻¹¹, 10 × 10⁻¹¹)`).
Part 2 constructs the exact `24`-element Hurwitz quaternion group `Q₂₄ ≅ 2T = SL(2, 3)` on the
vertices of the 24-cell, proves exact group closure, associativity, central antipodal negation
`q24NegOne`, and explicit `SL(2, 3)` generator presentation `gS² = -1`, `gT³ = +1`,
`(gS gT)³ = -1` generating all `24` elements, proves the orthogonal `12 + 12` antipodal split
`ℂ[Q₂₄] = V_+ ⊕ V_-` of the unitary left-regular representation `q24LeftRep`, exhibits an
explicit `24 × 3` orthonormal basis `B` (`Bᴴ B = I₃`) separating `W_1 ⊂ V_+` from `W_{2_s} ⊂ V_-`
and intertwining `q24LeftRep g * B = B * rho1Plus2s g` across all `24` elements for the faithful
unitary spinor-plus-singlet representation `rho1Plus2s` with `rho1Plus2s (-1) = diag(1, -1, -1)`
and `Tr(rho1Plus2s (-1)) = -1`, and proves the bosonic `V_+` trace obstruction (`+3 ≠ -1`) as an
unconditional no-go theorem forbidding any orthonormal `24 × 3` frame inside `V_+` from
intertwining `q24LeftRep (-1)` with `rho1Plus2s (-1)`.
Part 3 proves exact continuum `AdS₅` metric conformal invariance of the 4D `F_{μν}²` coupling
(`√g g^{μρ} g^{νσ} = 1`) and `a²` scaling of the 5D `F_{μ5}²` coupling (`√g g^{μρ} g^{55} = a²`),
connects them directly to the `D₄` lattice weak-coupling action `d4LatticeWeakAction5D`, derives
the exact cell-averaged integral to midpoint ratio `wCell / wMid = sinh(d_cell) / d_cell = √5 / (2 d_cell)`
for `d_cell = ln(φ²) = arcosh(3 / 2)` (with dimensionless cell-index coordinate `y`,
`y_proper = y · d_cell`), proves exact antiderivative and definite cell-integral identities plus
brane normalizations for both IR and UV warp profiles, proves `1 < sinh(x) / x` for every `x > 0`
(hence `wMid < wCell` on every link interval), proves the exact `K_lock`-slice locked-column 4D
effective coupling sum rule (`g_{4,eff}²(K_lock, γ, g₅²) = γ g₅² / K_lock = g₅² / L_lock`,
matching pure-4D `beta4DD4 1 (g4EffSq K_lock γ g₅Sq)`, the action-level sum rule for arbitrary
vertical warp weights at `E₅ = 0`, exact refinement invariance under `(K_lock, γ) ↦ (m K_lock, m γ)`,
isotropic limit `g₅² / K_lock`, and fixed-`γ` ratio `g_{4,eff}²(5, γ, g₅²) / g_{4,eff}²(4, γ, g₅²) = 4 / 5`),
and proves the strict IR-normalized (`> 1`) versus UV-normalized (`< 1`) vertical warp dichotomy
for both midpoint and cell-integral schemes.

Does not prove: Non-Abelian `SU(5)` or `SU(4)_C × SU(2)_L × SU(2)_R` off-diagonal commutator
closure inside `Cl(10)`, dynamical selection of the `U(1)_X` linear bulk-flux slope or right-handed
neutrino scale, two-step Standard Model to Pati-Salam to `Spin(10)` renormalization-group fits,
unitary alignment of the `ℤ₃`-twisted `2T` doublets `2_0, 2_2` to explicit modular-form matrices
or dynamical selection of antipodal orbifold boundary conditions, non-perturbative `SU(3)` lattice
Monte Carlo critical couplings (`g_{5,c,IR}²`, `g_{5,c,bulk}²`, `γ_IR`), or an un-coarse-grained
exponentially branching 5D hyperbolic gauge graph with `N₄(y) ~ a(y)⁴`.

Headline theorems:
1. `Vibe.OrthoplexU1XSeesawQ24SpinorAndWarpedAdS5Gauge.thm_ousw_five_orthoplex_u1x_anomalies_linear_flux_and_exact_seesaw_cancellation`
2. `Vibe.OrthoplexU1XSeesawQ24SpinorAndWarpedAdS5Gauge.thm_ousw_q24_regular_rep_antipodal_split_and_spinor_doublet_plus_singlet_embedding`
3. `Vibe.OrthoplexU1XSeesawQ24SpinorAndWarpedAdS5Gauge.thm_ousw_warped_ads5_d4_conformal_action_locked_slice_sum_rule_and_uv_control`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace OrthoplexU1XSeesawQ24SpinorAndWarpedAdS5Gauge

open scoped BigOperators Matrix ComplexConjugate
open Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding
  (evenSpinor16L spinorSigns chiralitySign cartanHMat
    cartanT3L cartanT3R cartanBL cartanY cartanT3C
    thm_fose_five_orthoplex_32_facets_spin10_cl10_and_sin2_theta_w)
open Vibe.Curved5DOrbifoldD4HorosphereOSAndD4ThetaModuli
  (beta4DD4 beta5DD4 d4LatticeWeakAction5D d4PerSiteTriangleFluxSq d4PerSiteRectFluxSq
    fieldStrengthSq4D d4PerSiteTriangleFluxSq_eq d4PerSiteRectFluxSq_eq)

/-! ## Section 1: Exact 5-Orthoplex `16_L` `U(1)_X` & `P_{LR}` Grading, Linear Bulk Flux vs Quadratic No-Go, and Exact Type-I Seesaw `F₁`-Cancellation -/

/-- Chirality-preserving `W(D₅)` flipped spinor sign coordinates
    `η = (ε₀, ε₁, ε₂, -ε₃, -ε₄)` aligning `16_L` with canonical `SU(5) × U(1)_X`. -/
def su5AlignedSign (a : Fin 32) (k : Fin 5) : ℤ :=
  if k.val < 3 then spinorSigns a k else -spinorSigns a k

/-- Canonical Georgi-Glashow `U(1)_X` charge
    `X(a) = ∑_k η_k = ε₀ + ε₁ + ε₂ - ε₃ - ε₄ = 3 (B - L) - 4 T_{3R}` on facet `a : Fin 32`. -/
def u1xCharge (a : Fin 32) : ℤ :=
  ∑ k : Fin 5, su5AlignedSign a k

/-- Exact Pati-Salam left-right parity `P_{LR}(a) = -ε₃ ε₄ ∈ {+1, -1}` distinguishing
    `(4, 2, 1)` (`+1`) from `(4bar, 1, 2)` (`-1`) on `16_L`. -/
def psLRParity (a : Fin 32) : ℤ :=
  -(spinorSigns a 3 * spinorSigns a 4)

/-- Exact `32 × 32` `Cl(10)` Cartan matrix realization of `U(1)_X`:
    `X = 2 (H₀ + H₁ + H₂ - H₃ - H₄)`. -/
def u1xCartanMat : Matrix (Fin 32) (Fin 32) ℂ :=
  (2 : ℂ) • (cartanHMat 0 + cartanHMat 1 + cartanHMat 2 - cartanHMat 3 - cartanHMat 4)

/-- Exact `32 × 32` quadratic grade-4 `Spin(4)` chirality parity operator in `Cl(10)`:
    `P_{LR} = -4 H₃ H₄`. -/
def psLRParityMat : Matrix (Fin 32) (Fin 32) ℂ :=
  (-4 : ℂ) • (cartanHMat 3 * cartanHMat 4)

/-- Exact rational squared color-hypercharge Cartan generator
    `T_{8C}(a)² = (2 ε₂ - ε₀ - ε₁)² / 48` on facet `a : Fin 32`. -/
def cartanT8CSq (a : Fin 32) : ℚ :=
  ((2 * spinorSigns a 2 - spinorSigns a 0 - spinorSigns a 1 : ℚ) ^ 2) / 48

/-- Real color-hypercharge Cartan generator `T_{8C}(a) = (2 ε₂ - ε₀ - ε₁) / (4 √3)`. -/
def cartanT8CReal (a : Fin 32) : ℝ :=
  (2 * (spinorSigns a 2 : ℝ) - (spinorSigns a 0 : ℝ) - (spinorSigns a 1 : ℝ)) / (4 * Real.sqrt 3)

/-- Linear `U(1)_X` bulk-localization flux law `n(X) = a + b X`. -/
def linearFlux (a b X : ℚ) : ℚ :=
  a + b * X

/-- Quadratic Casimir `U(1)_X` bulk-localization law `n(X) = a + b X²`. -/
def quadFlux (a b X : ℚ) : ℚ :=
  a + b * X ^ 2

/-- Diagonal `3 × 3` bulk profile rescaling `F₁(w, Δ) = diag(w^Δ, w^Δ, 1)` shifting the
    first-two-generation right-handed neutrino layer count by `Δ` steps of warp factor `w`. -/
def seesawProfile3 (w : ℂ) (Δ : ℕ) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.diagonal ![w ^ Δ, w ^ Δ, (1 : ℂ)]

private def cartanYInt (a : Fin 32) : ℤ :=
  3 * (spinorSigns a 3 + spinorSigns a 4) +
    2 * (spinorSigns a 0 + spinorSigns a 1 + spinorSigns a 2)

private def cartanT3LInt (a : Fin 32) : ℤ :=
  spinorSigns a 3 - spinorSigns a 4

private def cartanT3CInt (a : Fin 32) : ℤ :=
  spinorSigns a 1 - spinorSigns a 0

private def cartanT8CInt (a : Fin 32) : ℤ :=
  2 * spinorSigns a 2 - spinorSigns a 0 - spinorSigns a 1

private lemma su5AlignedSign_prod_eq_chirality (a : Fin 32) :
    (∏ k : Fin 5, su5AlignedSign a k) = chiralitySign a := by
  revert a
  decide

private lemma u1xCharge_eq_bl_t3r (a : Fin 32) :
    (u1xCharge a : ℚ) = 3 * cartanBL a - 4 * cartanT3R a := by
  unfold u1xCharge su5AlignedSign cartanBL cartanT3R
  rw [Fin.sum_univ_five]
  norm_num [Fin.val_zero, Fin.val_one]
  ring

private lemma psLRParity_iff_t3l_t3r (a : Fin 32) :
    (psLRParity a = 1 ↔ cartanT3L a ≠ 0 ∧ cartanT3R a = 0) ∧
    (psLRParity a = -1 ↔ cartanT3L a = 0 ∧ cartanT3R a ≠ 0) := by
  have h3 : spinorSigns a 3 = 1 ∨ spinorSigns a 3 = -1 := by
    revert a; decide
  have h4 : spinorSigns a 4 = 1 ∨ spinorSigns a 4 = -1 := by
    revert a; decide
  rcases h3 with h3 | h3 <;> rcases h4 with h4 | h4 <;>
    simp [psLRParity, cartanT3L, cartanT3R, h3, h4]
  norm_num

private lemma u1x_and_psLR_cartan_matrices :
    u1xCartanMat = Matrix.diagonal (fun a : Fin 32 => (u1xCharge a : ℂ)) ∧
    psLRParityMat = Matrix.diagonal (fun a : Fin 32 => (psLRParity a : ℂ)) := by
  have hH := thm_fose_five_orthoplex_32_facets_spin10_cl10_and_sin2_theta_w.2.2.2.2.2.2.2.1
  constructor
  · unfold u1xCartanMat
    rw [hH 0, hH 1, hH 2, hH 3, hH 4]
    ext r c
    simp only [Matrix.smul_apply, Matrix.add_apply, Matrix.sub_apply, Matrix.diagonal_apply,
      smul_eq_mul]
    by_cases hrc : r = c
    · subst hrc
      simp only [↓reduceIte]
      unfold u1xCharge su5AlignedSign
      rw [Fin.sum_univ_five]
      norm_num [Fin.val_zero, Fin.val_one]
      ring
    · simp only [hrc, ↓reduceIte]
      ring
  · unfold psLRParityMat
    rw [hH 3, hH 4, Matrix.diagonal_mul_diagonal]
    ext r c
    simp only [Matrix.smul_apply, Matrix.diagonal_apply, smul_eq_mul]
    by_cases hrc : r = c
    · subst hrc
      simp only [↓reduceIte]
      unfold psLRParity
      push_cast
      ring
    · simp only [hrc, ↓reduceIte]
      ring

private lemma cartanT8CReal_sq (a : Fin 32) :
    cartanT8CReal a ^ 2 = (cartanT8CSq a : ℝ) := by
  unfold cartanT8CReal cartanT8CSq
  have hs3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hsne : Real.sqrt 3 ≠ 0 := by positivity
  push_cast
  field_simp [hsne]
  rw [hs3]
  ring

private lemma u1x_multiplicities_and_anomalies :
    (∀ a ∈ evenSpinor16L,
      (∏ k : Fin 5, su5AlignedSign a k) = 1 ∧
      (u1xCharge a = 1 ∨ u1xCharge a = -3 ∨ u1xCharge a = 5) ∧
      (psLRParity a = 1 ∨ psLRParity a = -1)) ∧
    (evenSpinor16L.filter fun a => u1xCharge a = 1).card = 10 ∧
    (evenSpinor16L.filter fun a => u1xCharge a = -3).card = 5 ∧
    (evenSpinor16L.filter fun a => u1xCharge a = 5).card = 1 ∧
    (evenSpinor16L.filter fun a => psLRParity a = 1).card = 8 ∧
    (evenSpinor16L.filter fun a => psLRParity a = -1).card = 8 ∧
    (∑ a ∈ evenSpinor16L, u1xCharge a) = 0 ∧
    (∑ a ∈ evenSpinor16L, u1xCharge a ^ 3) = 0 ∧
    (∑ a ∈ evenSpinor16L, cartanY a ^ 2 * (u1xCharge a : ℚ)) = 0 ∧
    (∑ a ∈ evenSpinor16L, cartanY a * (u1xCharge a : ℚ) ^ 2) = 0 ∧
    (∑ a ∈ evenSpinor16L, cartanT3L a ^ 2 * (u1xCharge a : ℚ)) = 0 ∧
    (∑ a ∈ evenSpinor16L, cartanT3C a ^ 2 * (u1xCharge a : ℚ)) = 0 ∧
    (∑ a ∈ evenSpinor16L, cartanT8CSq a * (u1xCharge a : ℚ)) = 0 ∧
    (∑ a ∈ evenSpinor16L, cartanT8CReal a ^ 2 * (u1xCharge a : ℝ)) = 0 := by
  have hMem : ∀ a ∈ evenSpinor16L,
      (∏ k : Fin 5, su5AlignedSign a k) = 1 ∧
      (u1xCharge a = 1 ∨ u1xCharge a = -3 ∨ u1xCharge a = 5) ∧
      (psLRParity a = 1 ∨ psLRParity a = -1) := by
    decide
  have hCard10 : (evenSpinor16L.filter fun a => u1xCharge a = 1).card = 10 := by decide
  have hCard5 : (evenSpinor16L.filter fun a => u1xCharge a = -3).card = 5 := by decide
  have hCard1 : (evenSpinor16L.filter fun a => u1xCharge a = 5).card = 1 := by decide
  have hCardL : (evenSpinor16L.filter fun a => psLRParity a = 1).card = 8 := by decide
  have hCardR : (evenSpinor16L.filter fun a => psLRParity a = -1).card = 8 := by decide
  have hSumX : (∑ a ∈ evenSpinor16L, u1xCharge a) = 0 := by decide
  have hSumX3 : (∑ a ∈ evenSpinor16L, u1xCharge a ^ 3) = 0 := by decide
  have hY2XInt : (∑ a ∈ evenSpinor16L, cartanYInt a ^ 2 * u1xCharge a) = 0 := by decide
  have hYX2Int : (∑ a ∈ evenSpinor16L, cartanYInt a * u1xCharge a ^ 2) = 0 := by decide
  have hT3L2XInt : (∑ a ∈ evenSpinor16L, cartanT3LInt a ^ 2 * u1xCharge a) = 0 := by decide
  have hT3C2XInt : (∑ a ∈ evenSpinor16L, cartanT3CInt a ^ 2 * u1xCharge a) = 0 := by decide
  have hT8C2XInt : (∑ a ∈ evenSpinor16L, cartanT8CInt a ^ 2 * u1xCharge a) = 0 := by decide
  have hEqY : ∀ a : Fin 32, cartanY a = (cartanYInt a : ℚ) / 12 := by
    intro a; unfold cartanY cartanT3R cartanBL cartanYInt; push_cast; ring
  have hEqT3L : ∀ a : Fin 32, cartanT3L a = (cartanT3LInt a : ℚ) / 4 := by
    intro a; unfold cartanT3L cartanT3LInt; push_cast; ring
  have hEqT3C : ∀ a : Fin 32, cartanT3C a = (cartanT3CInt a : ℚ) / 4 := by
    intro a; unfold cartanT3C cartanT3CInt; push_cast; ring
  have hEqT8CSq : ∀ a : Fin 32, cartanT8CSq a = ((cartanT8CInt a ^ 2 : ℤ) : ℚ) / 48 := by
    intro a; unfold cartanT8CSq cartanT8CInt; push_cast; ring
  have hSumY2X : (∑ a ∈ evenSpinor16L, cartanY a ^ 2 * (u1xCharge a : ℚ)) = 0 := by
    have hTerm : ∀ a : Fin 32,
        cartanY a ^ 2 * (u1xCharge a : ℚ) = ((cartanYInt a ^ 2 * u1xCharge a : ℤ) : ℚ) / 144 := by
      intro a; rw [hEqY]; push_cast; ring
    simp_rw [hTerm, ← Finset.sum_div]
    have hCast : (∑ a ∈ evenSpinor16L, ((cartanYInt a ^ 2 * u1xCharge a : ℤ) : ℚ)) = 0 := by
      exact_mod_cast hY2XInt
    rw [hCast]; norm_num
  have hSumYX2 : (∑ a ∈ evenSpinor16L, cartanY a * (u1xCharge a : ℚ) ^ 2) = 0 := by
    have hTerm : ∀ a : Fin 32,
        cartanY a * (u1xCharge a : ℚ) ^ 2 = ((cartanYInt a * u1xCharge a ^ 2 : ℤ) : ℚ) / 12 := by
      intro a; rw [hEqY]; push_cast; ring
    simp_rw [hTerm, ← Finset.sum_div]
    have hCast : (∑ a ∈ evenSpinor16L, ((cartanYInt a * u1xCharge a ^ 2 : ℤ) : ℚ)) = 0 := by
      exact_mod_cast hYX2Int
    rw [hCast]; norm_num
  have hSumT3L2X : (∑ a ∈ evenSpinor16L, cartanT3L a ^ 2 * (u1xCharge a : ℚ)) = 0 := by
    have hTerm : ∀ a : Fin 32,
        cartanT3L a ^ 2 * (u1xCharge a : ℚ) =
          ((cartanT3LInt a ^ 2 * u1xCharge a : ℤ) : ℚ) / 16 := by
      intro a; rw [hEqT3L]; push_cast; ring
    simp_rw [hTerm, ← Finset.sum_div]
    have hCast : (∑ a ∈ evenSpinor16L, ((cartanT3LInt a ^ 2 * u1xCharge a : ℤ) : ℚ)) = 0 := by
      exact_mod_cast hT3L2XInt
    rw [hCast]; norm_num
  have hSumT3C2X : (∑ a ∈ evenSpinor16L, cartanT3C a ^ 2 * (u1xCharge a : ℚ)) = 0 := by
    have hTerm : ∀ a : Fin 32,
        cartanT3C a ^ 2 * (u1xCharge a : ℚ) =
          ((cartanT3CInt a ^ 2 * u1xCharge a : ℤ) : ℚ) / 16 := by
      intro a; rw [hEqT3C]; push_cast; ring
    simp_rw [hTerm, ← Finset.sum_div]
    have hCast : (∑ a ∈ evenSpinor16L, ((cartanT3CInt a ^ 2 * u1xCharge a : ℤ) : ℚ)) = 0 := by
      exact_mod_cast hT3C2XInt
    rw [hCast]; norm_num
  have hSumT8C2X : (∑ a ∈ evenSpinor16L, cartanT8CSq a * (u1xCharge a : ℚ)) = 0 := by
    have hTerm : ∀ a : Fin 32,
        cartanT8CSq a * (u1xCharge a : ℚ) =
          ((cartanT8CInt a ^ 2 * u1xCharge a : ℤ) : ℚ) / 48 := by
      intro a; rw [hEqT8CSq]; push_cast; ring
    simp_rw [hTerm, ← Finset.sum_div]
    have hCast : (∑ a ∈ evenSpinor16L, ((cartanT8CInt a ^ 2 * u1xCharge a : ℤ) : ℚ)) = 0 := by
      exact_mod_cast hT8C2XInt
    rw [hCast]; norm_num
  have hSumT8C2XReal : (∑ a ∈ evenSpinor16L, cartanT8CReal a ^ 2 * (u1xCharge a : ℝ)) = 0 := by
    simp_rw [cartanT8CReal_sq]
    have hCast := congrArg (Rat.cast : ℚ → ℝ) hSumT8C2X
    simpa using hCast
  exact ⟨hMem, hCard10, hCard5, hCard1, hCardL, hCardR, hSumX, hSumX3,
    hSumY2X, hSumYX2, hSumT3L2X, hSumT3C2X, hSumT8C2X, hSumT8C2XReal⟩

private lemma linear_and_quad_flux_laws :
    (∀ a b : ℚ, linearFlux a b 5 = 2 * linearFlux a b 1 - linearFlux a b (-3)) ∧
    (∀ a b : ℚ, (linearFlux a b 1 = 5 ∧ linearFlux a b (-3) = 2) ↔ (a = 17 / 4 ∧ b = 3 / 4)) ∧
    linearFlux (17 / 4) (3 / 4) 5 = 8 ∧
    (∀ a b : ℚ, (linearFlux a b 1 = 5 ∧ linearFlux a b (-3) = 3) ↔ (a = 9 / 2 ∧ b = 1 / 2)) ∧
    linearFlux (9 / 2) (1 / 2) 5 = 7 ∧
    (∀ a b : ℚ, quadFlux a b 5 = 3 * quadFlux a b (-3) - 2 * quadFlux a b 1) ∧
    (∀ a b : ℚ, quadFlux a b 5 < 0 ↔ 3 * quadFlux a b (-3) < 2 * quadFlux a b 1) ∧
    (∀ a b : ℚ, (quadFlux a b 1 = 5 ∧ quadFlux a b (-3) = 2) ↔ (a = 43 / 8 ∧ b = -3 / 8)) ∧
    quadFlux (43 / 8) (-3 / 8) 5 = -4 ∧
    quadFlux (43 / 8) (-3 / 8) 5 < 0 ∧
    (∀ a b : ℚ, (quadFlux a b 1 = 5 ∧ quadFlux a b (-3) = 3) ↔ (a = 21 / 4 ∧ b = -1 / 4)) ∧
    quadFlux (21 / 4) (-1 / 4) 5 = -1 ∧
    quadFlux (21 / 4) (-1 / 4) 5 < 0 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro a b; unfold linearFlux; ring
  · intro a b; unfold linearFlux; constructor <;> intro ⟨h1, h2⟩ <;> constructor <;> linarith
  · unfold linearFlux; norm_num
  · intro a b; unfold linearFlux; constructor <;> intro ⟨h1, h2⟩ <;> constructor <;> linarith
  · unfold linearFlux; norm_num
  · intro a b; unfold quadFlux; ring
  · intro a b; unfold quadFlux; constructor <;> intro h <;> linarith
  · intro a b; unfold quadFlux; constructor <;> intro ⟨h1, h2⟩ <;> constructor <;> linarith
  · unfold quadFlux; norm_num
  · unfold quadFlux; norm_num
  · intro a b; unfold quadFlux; constructor <;> intro ⟨h1, h2⟩ <;> constructor <;> linarith
  · unfold quadFlux; norm_num
  · unfold quadFlux; norm_num

private lemma seesaw_f1_cancellation {n : ℕ}
    (F₁ F₁_inv M_R M_R_inv M_D : Matrix (Fin n) (Fin n) ℂ)
    (hFsymm : F₁ᵀ = F₁)
    (hFR : F₁ * F₁_inv = 1) (hFL : F₁_inv * F₁ = 1)
    (hMR : M_R * M_R_inv = 1) (hML : M_R_inv * M_R = 1) :
    (F₁ * M_R * F₁) * (F₁_inv * M_R_inv * F₁_inv) = 1 ∧
    (F₁_inv * M_R_inv * F₁_inv) * (F₁ * M_R * F₁) = 1 ∧
    (F₁ * M_D)ᵀ * (F₁_inv * M_R_inv * F₁_inv) * (F₁ * M_D) = M_Dᵀ * M_R_inv * M_D := by
  refine ⟨?_, ?_, ?_⟩
  · calc
      (F₁ * M_R * F₁) * (F₁_inv * M_R_inv * F₁_inv)
          = F₁ * M_R * (F₁ * F₁_inv) * M_R_inv * F₁_inv := by simp only [Matrix.mul_assoc]
      _ = F₁ * (M_R * M_R_inv) * F₁_inv := by rw [hFR, Matrix.mul_one]; simp only [Matrix.mul_assoc]
      _ = F₁ * F₁_inv := by rw [hMR, Matrix.mul_one]
      _ = 1 := hFR
  · calc
      (F₁_inv * M_R_inv * F₁_inv) * (F₁ * M_R * F₁)
          = F₁_inv * M_R_inv * (F₁_inv * F₁) * M_R * F₁ := by simp only [Matrix.mul_assoc]
      _ = F₁_inv * (M_R_inv * M_R) * F₁ := by rw [hFL, Matrix.mul_one]; simp only [Matrix.mul_assoc]
      _ = F₁_inv * F₁ := by rw [hML, Matrix.mul_one]
      _ = 1 := hFL
  · calc
      (F₁ * M_D)ᵀ * (F₁_inv * M_R_inv * F₁_inv) * (F₁ * M_D)
          = (M_Dᵀ * F₁ᵀ) * (F₁_inv * M_R_inv * F₁_inv) * (F₁ * M_D) := by
              rw [Matrix.transpose_mul]
      _ = M_Dᵀ * (F₁ * F₁_inv) * M_R_inv * (F₁_inv * F₁) * M_D := by
              rw [hFsymm]; simp only [Matrix.mul_assoc]
      _ = M_Dᵀ * M_R_inv * M_D := by rw [hFR, hFL, Matrix.mul_one, Matrix.mul_one]

private lemma seesawProfile3_props (w : ℂ) (Δ : ℕ) (M_R : Matrix (Fin 3) (Fin 3) ℂ) :
    (seesawProfile3 w Δ)ᵀ = seesawProfile3 w Δ ∧
    (w ≠ 0 →
      seesawProfile3 w Δ * seesawProfile3 w⁻¹ Δ = 1 ∧
      seesawProfile3 w⁻¹ Δ * seesawProfile3 w Δ = 1) ∧
    Matrix.det (seesawProfile3 w Δ * M_R * seesawProfile3 w Δ) = w ^ (4 * Δ) * Matrix.det M_R := by
  refine ⟨?_, ?_, ?_⟩
  · unfold seesawProfile3
    exact Matrix.diagonal_transpose _
  · intro hw
    have hwPow : w ^ Δ ≠ 0 := pow_ne_zero Δ hw
    constructor
    · unfold seesawProfile3
      rw [Matrix.diagonal_mul_diagonal]
      ext r c
      fin_cases r <;> fin_cases c <;> simp [mul_inv_cancel₀ hwPow]
    · unfold seesawProfile3
      rw [Matrix.diagonal_mul_diagonal]
      ext r c
      fin_cases r <;> fin_cases c <;> simp [inv_mul_cancel₀ hwPow]
  · rw [Matrix.det_mul, Matrix.det_mul]
    have hDetF : Matrix.det (seesawProfile3 w Δ) = w ^ (2 * Δ) := by
      unfold seesawProfile3
      rw [Matrix.det_diagonal, Fin.prod_univ_three]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, mul_one]
      rw [← pow_add, two_mul]
    rw [hDetF]
    calc
      w ^ (2 * Δ) * Matrix.det M_R * w ^ (2 * Δ)
          = (w ^ (2 * Δ) * w ^ (2 * Δ)) * Matrix.det M_R := by ring
      _ = w ^ (4 * Δ) * Matrix.det M_R := by
            rw [← pow_add]
            congr 2
            omega

private lemma golden_ratio_pow_neg48_bracket :
    (Real.goldenRatio ^ (-2 : ℤ)) ^ (24 : ℕ) = Real.goldenRatio ^ (-48 : ℤ) ∧
    Real.goldenRatio ^ (12 : ℕ) = 144 * Real.goldenRatio + 89 ∧
    (9 : ℝ) / 10 ^ 11 < Real.goldenRatio ^ (-48 : ℤ) ∧
    Real.goldenRatio ^ (-48 : ℤ) < (10 : ℝ) / 10 ^ 11 := by
  have hPhi2 : Real.goldenRatio ^ 2 = Real.goldenRatio + 1 := Real.goldenRatio_sq
  have hPhi4 : Real.goldenRatio ^ 4 = 3 * Real.goldenRatio + 2 := by
    calc
      Real.goldenRatio ^ 4 = (Real.goldenRatio ^ 2) ^ 2 := by ring
      _ = (Real.goldenRatio + 1) ^ 2 := by rw [hPhi2]
      _ = Real.goldenRatio ^ 2 + 2 * Real.goldenRatio + 1 := by ring
      _ = (Real.goldenRatio + 1) + 2 * Real.goldenRatio + 1 := by rw [hPhi2]
      _ = 3 * Real.goldenRatio + 2 := by ring
  have hPhi6 : Real.goldenRatio ^ 6 = 8 * Real.goldenRatio + 5 := by
    calc
      Real.goldenRatio ^ 6 = Real.goldenRatio ^ 4 * Real.goldenRatio ^ 2 := by ring
      _ = (3 * Real.goldenRatio + 2) * (Real.goldenRatio + 1) := by rw [hPhi4, hPhi2]
      _ = 3 * Real.goldenRatio ^ 2 + 5 * Real.goldenRatio + 2 := by ring
      _ = 3 * (Real.goldenRatio + 1) + 5 * Real.goldenRatio + 2 := by rw [hPhi2]
      _ = 8 * Real.goldenRatio + 5 := by ring
  have hPhi12 : Real.goldenRatio ^ (12 : ℕ) = 144 * Real.goldenRatio + 89 := by
    calc
      Real.goldenRatio ^ (12 : ℕ) = (Real.goldenRatio ^ 6) ^ 2 := by ring
      _ = (8 * Real.goldenRatio + 5) ^ 2 := by rw [hPhi6]
      _ = 64 * Real.goldenRatio ^ 2 + 80 * Real.goldenRatio + 25 := by ring
      _ = 64 * (Real.goldenRatio + 1) + 80 * Real.goldenRatio + 25 := by rw [hPhi2]
      _ = 144 * Real.goldenRatio + 89 := by ring
  have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSqrt5Lo : (223606 : ℝ) / 100000 < Real.sqrt 5 := by
    have hNonneg : 0 ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
    nlinarith [hSq5]
  have hSqrt5Hi : Real.sqrt 5 < (223607 : ℝ) / 100000 := by
    have hNonneg : 0 ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
    nlinarith [hSq5]
  have hPhiLo : (161803 : ℝ) / 100000 < Real.goldenRatio := by
    unfold Real.goldenRatio; linarith
  have hPhiHi : Real.goldenRatio < (161804 : ℝ) / 100000 := by
    unfold Real.goldenRatio; linarith
  have hPhi12Lo : (321 : ℝ) < Real.goldenRatio ^ (12 : ℕ) := by linarith
  have hPhi12Hi : Real.goldenRatio ^ (12 : ℕ) < (322 : ℝ) := by linarith
  have hPhi48Eq : Real.goldenRatio ^ (48 : ℕ) = (Real.goldenRatio ^ (12 : ℕ)) ^ 4 := by ring
  have hPhi48Lo : (10 : ℝ) ^ 10 < Real.goldenRatio ^ (48 : ℕ) := by
    rw [hPhi48Eq]
    have h1 : (321 : ℝ) ^ 4 < (Real.goldenRatio ^ (12 : ℕ)) ^ 4 :=
      pow_lt_pow_left₀ hPhi12Lo (by norm_num) (by norm_num)
    have h2 : (10 : ℝ) ^ 10 < (321 : ℝ) ^ 4 := by norm_num
    exact lt_trans h2 h1
  have hPhi48Hi : Real.goldenRatio ^ (48 : ℕ) < (10 : ℝ) ^ 11 / 9 := by
    rw [hPhi48Eq]
    have h1 : (Real.goldenRatio ^ (12 : ℕ)) ^ 4 < (322 : ℝ) ^ 4 :=
      pow_lt_pow_left₀ hPhi12Hi (by linarith) (by norm_num)
    have h2 : (322 : ℝ) ^ 4 < (10 : ℝ) ^ 11 / 9 := by norm_num
    exact lt_trans h1 h2
  have hPowNeg48 : Real.goldenRatio ^ (-48 : ℤ) = (Real.goldenRatio ^ (48 : ℕ))⁻¹ := by
    rw [show (-48 : ℤ) = -((48 : ℕ) : ℤ) by norm_num, zpow_neg, zpow_natCast]
  have hPow24 : (Real.goldenRatio ^ (-2 : ℤ)) ^ (24 : ℕ) = Real.goldenRatio ^ (-48 : ℤ) := by
    rw [← zpow_natCast (Real.goldenRatio ^ (-2 : ℤ)) 24, ← zpow_mul]
    norm_num
  have hPhi48Pos : (0 : ℝ) < Real.goldenRatio ^ (48 : ℕ) := by linarith
  have hInvLo : (9 : ℝ) / 10 ^ 11 < Real.goldenRatio ^ (-48 : ℤ) := by
    rw [hPowNeg48]
    have hInv := (inv_lt_inv₀ (by positivity : (0 : ℝ) < (10 : ℝ) ^ 11 / 9) hPhi48Pos).2 hPhi48Hi
    have hEq : ((10 : ℝ) ^ 11 / 9)⁻¹ = (9 : ℝ) / 10 ^ 11 := by norm_num
    rwa [hEq] at hInv
  have hInvHi : Real.goldenRatio ^ (-48 : ℤ) < (10 : ℝ) / 10 ^ 11 := by
    rw [hPowNeg48]
    have hInv := (inv_lt_inv₀ hPhi48Pos (by positivity : (0 : ℝ) < (10 : ℝ) ^ 10)).2 hPhi48Lo
    have hEq : ((10 : ℝ) ^ 10)⁻¹ = (10 : ℝ) / 10 ^ 11 := by norm_num
    rwa [hEq] at hInv
  exact ⟨hPow24, hPhi12, hInvLo, hInvHi⟩

/--
Scope: Formalizes the exact `U(1)_X` and Pati-Salam `P_{LR}` grading on the `16` even-chirality
facets (`evenSpinor16L`) of one 5-orthoplex cell (`10 + 5 + 1 = 16`, `8 + 8 = 16`, exact
`SU(2)_L`/`SU(2)_R` characterization of `P_{LR}` via `cartanT3L` and `cartanT3R`, exact `Cl(10)`
Cartan generator realization `u1xCartanMat` and quadratic grade-4 `Spin(4)` chirality parity
operator `psLRParityMat = -4 H₃ H₄`, and vanishing of all `7` `U(1)_X` anomaly sums), derives the
zero-additional-parameter prediction `n₁ = 2 n₁₀ - n_{5bar}` yielding `(5, 2, 8)` and `(5, 3, 7)`
from the two-parameter linear `U(1)_X` law, versus the quadratic Casimir `X²` identity
`n₁ = 3 n_{5bar} - 2 n₁₀` forcing `n₁ < 0` whenever `3 n_{5bar} < 2 n₁₀` (in particular
`(5, 2) ↦ -4 < 0` and `(5, 3) ↦ -1 < 0`), proves exact arbitrary-dimension Type-I seesaw
`F₁`-cancellation `(F₁ M_D)ᵀ (F₁ M_R F₁)⁻¹ (F₁ M_D) = M_Dᵀ M_R⁻¹ M_D`, and proves the `3 × 3`
Majorana determinant scaling `w^{4 Δ}` specialized to `Δ = 6` and `w = φ⁻²`
(`w²⁴ = φ⁻⁴⁸ ∈ (9 × 10⁻¹¹, 10 × 10⁻¹¹)`).

Does not prove: Off-diagonal `SU(5)` or Pati-Salam Lie-algebra closure inside `Cl(10)`, dynamical
selection of the bulk-flux slope, or renormalization-group fits to fermion masses and mixings.
-/
theorem thm_ousw_five_orthoplex_u1x_anomalies_linear_flux_and_exact_seesaw_cancellation :
    -- (1) Exact 5-orthoplex 16_L U(1)_X and Pati-Salam P_{LR} grading, Cl(10) realizations, and 7 anomaly sums
    ((∀ a : Fin 32,
        (∏ k : Fin 5, su5AlignedSign a k) = chiralitySign a ∧
        (u1xCharge a : ℚ) = 3 * cartanBL a - 4 * cartanT3R a) ∧
     u1xCartanMat = Matrix.diagonal (fun a : Fin 32 => (u1xCharge a : ℂ)) ∧
     psLRParityMat = Matrix.diagonal (fun a : Fin 32 => (psLRParity a : ℂ)) ∧
     (∀ a : Fin 32,
        (psLRParity a = 1 ↔ cartanT3L a ≠ 0 ∧ cartanT3R a = 0) ∧
        (psLRParity a = -1 ↔ cartanT3L a = 0 ∧ cartanT3R a ≠ 0)) ∧
     (∀ a ∈ evenSpinor16L,
        (∏ k : Fin 5, su5AlignedSign a k) = 1 ∧
        (u1xCharge a = 1 ∨ u1xCharge a = -3 ∨ u1xCharge a = 5) ∧
        (psLRParity a = 1 ∨ psLRParity a = -1)) ∧
     (evenSpinor16L.filter fun a => u1xCharge a = 1).card = 10 ∧
     (evenSpinor16L.filter fun a => u1xCharge a = -3).card = 5 ∧
     (evenSpinor16L.filter fun a => u1xCharge a = 5).card = 1 ∧
     (evenSpinor16L.filter fun a => psLRParity a = 1).card = 8 ∧
     (evenSpinor16L.filter fun a => psLRParity a = -1).card = 8 ∧
     (∑ a ∈ evenSpinor16L, u1xCharge a) = 0 ∧
     (∑ a ∈ evenSpinor16L, u1xCharge a ^ 3) = 0 ∧
     (∑ a ∈ evenSpinor16L, cartanY a ^ 2 * (u1xCharge a : ℚ)) = 0 ∧
     (∑ a ∈ evenSpinor16L, cartanY a * (u1xCharge a : ℚ) ^ 2) = 0 ∧
     (∑ a ∈ evenSpinor16L, cartanT3L a ^ 2 * (u1xCharge a : ℚ)) = 0 ∧
     (∑ a ∈ evenSpinor16L, cartanT3C a ^ 2 * (u1xCharge a : ℚ)) = 0 ∧
     (∑ a ∈ evenSpinor16L, cartanT8CSq a * (u1xCharge a : ℚ)) = 0 ∧
     (∑ a ∈ evenSpinor16L, cartanT8CReal a ^ 2 * (u1xCharge a : ℝ)) = 0) ∧
    -- (2) Canonical linear U(1)_X bulk flux (5, 2, 8) and (5, 3, 7) vs quadratic X² threshold & no-go
    ((∀ a b : ℚ, linearFlux a b 5 = 2 * linearFlux a b 1 - linearFlux a b (-3)) ∧
     (∀ a b : ℚ, (linearFlux a b 1 = 5 ∧ linearFlux a b (-3) = 2) ↔ (a = 17 / 4 ∧ b = 3 / 4)) ∧
     linearFlux (17 / 4) (3 / 4) 5 = 8 ∧
     (∀ a b : ℚ, (linearFlux a b 1 = 5 ∧ linearFlux a b (-3) = 3) ↔ (a = 9 / 2 ∧ b = 1 / 2)) ∧
     linearFlux (9 / 2) (1 / 2) 5 = 7 ∧
     (∀ a b : ℚ, quadFlux a b 5 = 3 * quadFlux a b (-3) - 2 * quadFlux a b 1) ∧
     (∀ a b : ℚ, quadFlux a b 5 < 0 ↔ 3 * quadFlux a b (-3) < 2 * quadFlux a b 1) ∧
     (∀ a b : ℚ, (quadFlux a b 1 = 5 ∧ quadFlux a b (-3) = 2) ↔ (a = 43 / 8 ∧ b = -3 / 8)) ∧
     quadFlux (43 / 8) (-3 / 8) 5 = -4 ∧
     quadFlux (43 / 8) (-3 / 8) 5 < 0 ∧
     (∀ a b : ℚ, (quadFlux a b 1 = 5 ∧ quadFlux a b (-3) = 3) ↔ (a = 21 / 4 ∧ b = -1 / 4)) ∧
     quadFlux (21 / 4) (-1 / 4) 5 = -1 ∧
     quadFlux (21 / 4) (-1 / 4) 5 < 0) ∧
    -- (3) Exact Type-I seesaw F₁-cancellation and φ⁻⁴⁸ Majorana determinant theorem
    ((∀ {n : ℕ} (F₁ F₁_inv M_R M_R_inv M_D : Matrix (Fin n) (Fin n) ℂ),
        F₁ᵀ = F₁ →
        F₁ * F₁_inv = 1 → F₁_inv * F₁ = 1 →
        M_R * M_R_inv = 1 → M_R_inv * M_R = 1 →
        (F₁ * M_R * F₁) * (F₁_inv * M_R_inv * F₁_inv) = 1 ∧
        (F₁_inv * M_R_inv * F₁_inv) * (F₁ * M_R * F₁) = 1 ∧
        (F₁ * M_D)ᵀ * (F₁_inv * M_R_inv * F₁_inv) * (F₁ * M_D) = M_Dᵀ * M_R_inv * M_D) ∧
     (∀ (w : ℂ) (Δ : ℕ) (M_R : Matrix (Fin 3) (Fin 3) ℂ),
        (seesawProfile3 w Δ)ᵀ = seesawProfile3 w Δ ∧
        (w ≠ 0 →
          seesawProfile3 w Δ * seesawProfile3 w⁻¹ Δ = 1 ∧
          seesawProfile3 w⁻¹ Δ * seesawProfile3 w Δ = 1) ∧
        Matrix.det (seesawProfile3 w Δ * M_R * seesawProfile3 w Δ) = w ^ (4 * Δ) * Matrix.det M_R) ∧
     (Real.goldenRatio ^ (-2 : ℤ)) ^ (24 : ℕ) = Real.goldenRatio ^ (-48 : ℤ) ∧
     Real.goldenRatio ^ (12 : ℕ) = 144 * Real.goldenRatio + 89 ∧
     (9 : ℝ) / 10 ^ 11 < Real.goldenRatio ^ (-48 : ℤ) ∧
     Real.goldenRatio ^ (-48 : ℤ) < (10 : ℝ) / 10 ^ 11) := by
  exact ⟨⟨fun a => ⟨su5AlignedSign_prod_eq_chirality a, u1xCharge_eq_bl_t3r a⟩,
      u1x_and_psLR_cartan_matrices.1, u1x_and_psLR_cartan_matrices.2, psLRParity_iff_t3l_t3r,
      u1x_multiplicities_and_anomalies.1, u1x_multiplicities_and_anomalies.2.1,
      u1x_multiplicities_and_anomalies.2.2.1, u1x_multiplicities_and_anomalies.2.2.2.1,
      u1x_multiplicities_and_anomalies.2.2.2.2.1, u1x_multiplicities_and_anomalies.2.2.2.2.2.1,
      u1x_multiplicities_and_anomalies.2.2.2.2.2.2.1, u1x_multiplicities_and_anomalies.2.2.2.2.2.2.2.1,
      u1x_multiplicities_and_anomalies.2.2.2.2.2.2.2.2.1, u1x_multiplicities_and_anomalies.2.2.2.2.2.2.2.2.2.1,
      u1x_multiplicities_and_anomalies.2.2.2.2.2.2.2.2.2.2.1, u1x_multiplicities_and_anomalies.2.2.2.2.2.2.2.2.2.2.2.1,
      u1x_multiplicities_and_anomalies.2.2.2.2.2.2.2.2.2.2.2.2.1, u1x_multiplicities_and_anomalies.2.2.2.2.2.2.2.2.2.2.2.2.2⟩,
    linear_and_quad_flux_laws,
    ⟨fun F₁ F₁_inv M_R M_R_inv M_D hS hFR hFL hMR hML =>
        seesaw_f1_cancellation F₁ F₁_inv M_R M_R_inv M_D hS hFR hFL hMR hML,
      fun w Δ M_R => seesawProfile3_props w Δ M_R,
      golden_ratio_pow_neg48_bracket.1, golden_ratio_pow_neg48_bracket.2.1,
      golden_ratio_pow_neg48_bracket.2.2.1, golden_ratio_pow_neg48_bracket.2.2.2⟩⟩

/-! ## Section 2: Exact `Q₂₄ = 2T = SL(2, 3)` Regular Representation, `12 + 12` Antipodal Split, and `1 ⊕ 2_s` Embedding in `ℂ[Q₂₄]` -/

/-- Twice the coordinates `2 q ∈ ℤ⁴` of the `24` unit Hurwitz quaternions `Q₂₄ = C₀ ⊔ C₁ ⊔ C₂`:
    indices `0..7` are `Q₈` (`±1, ±i, ±j, ±k`), `8..15` have even minus count (`C₁`), and `16..23`
    have odd minus count (`C₂`). -/
def q24VertInt (g : Fin 24) : Fin 4 → ℤ :=
  match g.val with
  | 0  => ![2, 0, 0, 0]
  | 1  => ![-2, 0, 0, 0]
  | 2  => ![0, 2, 0, 0]
  | 3  => ![0, -2, 0, 0]
  | 4  => ![0, 0, 2, 0]
  | 5  => ![0, 0, -2, 0]
  | 6  => ![0, 0, 0, 2]
  | 7  => ![0, 0, 0, -2]
  | 8  => ![1, 1, 1, 1]
  | 9  => ![1, 1, -1, -1]
  | 10 => ![1, -1, 1, -1]
  | 11 => ![1, -1, -1, 1]
  | 12 => ![-1, 1, 1, -1]
  | 13 => ![-1, 1, -1, 1]
  | 14 => ![-1, -1, 1, 1]
  | 15 => ![-1, -1, -1, -1]
  | 16 => ![1, 1, 1, -1]
  | 17 => ![1, 1, -1, 1]
  | 18 => ![1, -1, 1, 1]
  | 19 => ![1, -1, -1, -1]
  | 20 => ![-1, 1, 1, 1]
  | 21 => ![-1, 1, -1, -1]
  | 22 => ![-1, -1, 1, -1]
  | _  => ![-1, -1, -1, 1]

/-- Exact rational coordinates `q ∈ ℚ⁴` of the `24` unit Hurwitz quaternions (`24`-cell vertices). -/
def q24Vert (g : Fin 24) (μ : Fin 4) : ℚ :=
  (q24VertInt g μ : ℚ) / 2

/-- Rational Hamilton quaternion multiplication `(p₀, p₁, p₂, p₃) · (q₀, q₁, q₂, q₃)` on `ℚ⁴`. -/
def qMul (p q : Fin 4 → ℚ) : Fin 4 → ℚ
  | ⟨0, _⟩ => p 0 * q 0 - p 1 * q 1 - p 2 * q 2 - p 3 * q 3
  | ⟨1, _⟩ => p 0 * q 1 + p 1 * q 0 + p 2 * q 3 - p 3 * q 2
  | ⟨2, _⟩ => p 0 * q 2 - p 1 * q 3 + p 2 * q 0 + p 3 * q 1
  | ⟨3, _⟩ => p 0 * q 3 + p 1 * q 2 - p 2 * q 1 + p 3 * q 0

/-- Rational Hamilton quaternion conjugation `q* = (q₀, -q₁, -q₂, -q₃)`. -/
def qConj (q : Fin 4 → ℚ) : Fin 4 → ℚ
  | ⟨0, _⟩ => q 0
  | ⟨1, _⟩ => -q 1
  | ⟨2, _⟩ => -q 2
  | ⟨3, _⟩ => -q 3

/-- Unscaled integer Hamilton product `(2 p) · (2 q) = 4 (p q)` on `ℤ⁴`. -/
def qMulRawInt (p q : Fin 4 → ℤ) : Fin 4 → ℤ
  | ⟨0, _⟩ => p 0 * q 0 - p 1 * q 1 - p 2 * q 2 - p 3 * q 3
  | ⟨1, _⟩ => p 0 * q 1 + p 1 * q 0 + p 2 * q 3 - p 3 * q 2
  | ⟨2, _⟩ => p 0 * q 2 - p 1 * q 3 + p 2 * q 0 + p 3 * q 1
  | ⟨3, _⟩ => p 0 * q 3 + p 1 * q 2 - p 2 * q 1 + p 3 * q 0

/-- Lookup index in `Fin 24` for a doubled unit Hurwitz integer vector `2 q ∈ ℤ⁴`. -/
def q24FromInt4 (v : Fin 4 → ℤ) : Fin 24 :=
  match v 0, v 1, v 2, v 3 with
  | 2, 0, 0, 0    => 0
  | -2, 0, 0, 0   => 1
  | 0, 2, 0, 0    => 2
  | 0, -2, 0, 0   => 3
  | 0, 0, 2, 0    => 4
  | 0, 0, -2, 0   => 5
  | 0, 0, 0, 2    => 6
  | 0, 0, 0, -2   => 7
  | 1, 1, 1, 1    => 8
  | 1, 1, -1, -1  => 9
  | 1, -1, 1, -1  => 10
  | 1, -1, -1, 1  => 11
  | -1, 1, 1, -1  => 12
  | -1, 1, -1, 1  => 13
  | -1, -1, 1, 1  => 14
  | -1, -1, -1, -1 => 15
  | 1, 1, 1, -1   => 16
  | 1, 1, -1, 1   => 17
  | 1, -1, 1, 1   => 18
  | 1, -1, -1, -1 => 19
  | -1, 1, 1, 1   => 20
  | -1, 1, -1, -1 => 21
  | -1, -1, 1, -1 => 22
  | -1, -1, -1, 1 => 23
  | _, _, _, _    => 0

/-- Closed group multiplication table on `Q₂₄` (`Fin 24`). -/
def q24Mul (a b : Fin 24) : Fin 24 :=
  q24FromInt4 (fun μ => qMulRawInt (q24VertInt a) (q24VertInt b) μ / 2)

/-- Exact group inverse `q ↦ q*` on `Q₂₄` (`Fin 24`). -/
def q24Inv (a : Fin 24) : Fin 24 :=
  q24FromInt4 ![q24VertInt a 0, -q24VertInt a 1, -q24VertInt a 2, -q24VertInt a 3]

/-- Group identity `1 = (1, 0, 0, 0) ∈ Q₂₄`. -/
def q24One : Fin 24 := 0

/-- Central antipodal element `-1 = (-1, 0, 0, 0) ∈ Q₂₄`. -/
def q24NegOne : Fin 24 := 1

/-- Order-`4` `SL(2, 3)` generator `gS = -i = (0, -1, 0, 0) ∈ Q₂₄` (`gS² = -1`). -/
def q24GenS : Fin 24 := 3

/-- Order-`3` `SL(2, 3)` generator `gT = (-1 + i + j + k) / 2 ∈ Q₂₄` (`gT³ = +1`, `(gS gT)³ = -1`). -/
def q24GenT : Fin 24 := 20

/-- Evaluate a word over `{false ↦ gS, true ↦ gT}` in `Q₂₄`. -/
def q24EvalWord : List Bool → Fin 24
  | [] => q24One
  | false :: rest => q24Mul q24GenS (q24EvalWord rest)
  | true :: rest => q24Mul q24GenT (q24EvalWord rest)

/-- Explicit word in `{gS, gT}` generating every element of `Q₂₄`. -/
def q24Word (g : Fin 24) : List Bool :=
  match g.val with
  | 0  => []
  | 1  => [false, false]
  | 2  => [false, false, false]
  | 3  => [false]
  | 4  => [false, false, true, true, false, true]
  | 5  => [true, true, false, true]
  | 6  => [false, false, true, false, true, true]
  | 7  => [true, false, true, true]
  | 8  => [false, false, true, true]
  | 9  => [false, false, true, false, true, true, true, true]
  | 10 => [false, false, false, true, true]
  | 11 => [false, false, true, true, false, true, true, true]
  | 12 => [true, true, false, true, true, true]
  | 13 => [false, true, true]
  | 14 => [true, false, true, true, true, true]
  | 15 => [true, true]
  | 16 => [false, true]
  | 17 => [true, false, true, true, true]
  | 18 => [true, true, false, true, true]
  | 19 => [false, false, true]
  | 20 => [true]
  | 21 => [false, false, true, true, false, true, true]
  | 22 => [false, false, true, false, true, true, true]
  | _  => [false, false, false, true]

/-- Exact `24 × 24` unitary left-regular representation `ρ_L(g) |y⟩ = |g y⟩` of `Q₂₄` on `ℂ[Q₂₄]`. -/
def q24LeftRep (g : Fin 24) : Matrix (Fin 24) (Fin 24) ℂ :=
  Matrix.of fun x y => if x = q24Mul g y then 1 else 0

/-- Central antipodal involution `Z = ρ_L(-1)` on `ℂ[Q₂₄]`. -/
def q24AntipodalZ : Matrix (Fin 24) (Fin 24) ℂ :=
  q24LeftRep q24NegOne

/-- Bosonic (`Z = +1`) orthogonal projector `P_+ = (1 / 2) (I₂₄ + Z)` onto `V_+` (`dim 12`). -/
def q24ProjPlus : Matrix (Fin 24) (Fin 24) ℂ :=
  ((1 : ℂ) / 2) • (1 + q24AntipodalZ)

/-- Spinorial (`Z = -1`) orthogonal projector `P_- = (1 / 2) (I₂₄ - Z)` onto `V_-` (`dim 12`). -/
def q24ProjMinus : Matrix (Fin 24) (Fin 24) ℂ :=
  ((1 : ℂ) / 2) • (1 - q24AntipodalZ)

/-- Faithful `SU(2)` matrix realization of a rational quaternion `q = (q₀, q₁, q₂, q₃)`:
    `M(q) = [[q₀ + i q₃, -q₂ + i q₁], [q₂ + i q₁, q₀ - i q₃]]`. -/
def quatToSU2 (q : Fin 4 → ℚ) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun r c =>
    match r.val, c.val with
    | 0, 0 => (q 0 : ℂ) + Complex.I * (q 3 : ℂ)
    | 0, 1 => -(q 2 : ℂ) + Complex.I * (q 1 : ℂ)
    | 1, 0 => (q 2 : ℂ) + Complex.I * (q 1 : ℂ)
    | _, _ => (q 0 : ℂ) - Complex.I * (q 3 : ℂ)

/-- Explicit `24 × 3` orthonormal embedding basis `B` of `W₁ ⊕ W_{2_s} ⊂ V_+ ⊕ V_- = ℂ[Q₂₄]`:
    column `0` is the uniform singlet `1 / √24 ∈ V_+`, and columns `1, 2` are the top row of
    `M(q)ᴴ / √12` inside `V_-`. -/
def q24SpinorSingletBasis : Matrix (Fin 24) (Fin 3) ℂ :=
  Matrix.of fun x j =>
    match j.val with
    | 0 => 1 / (Real.sqrt 24 : ℂ)
    | 1 => ((q24Vert x 0 : ℂ) - Complex.I * (q24Vert x 3 : ℂ)) / (Real.sqrt 12 : ℂ)
    | _ => ((q24Vert x 2 : ℂ) - Complex.I * (q24Vert x 1 : ℂ)) / (Real.sqrt 12 : ℂ)

/-- Explicit `3 × 3` faithful unitary `2T` representation `1 ⊕ 2_s` (`1 ⊕ M(g)`) on `W₁ ⊕ W_{2_s}`. -/
def rho1Plus2s (g : Fin 24) : Matrix (Fin 3) (Fin 3) ℂ :=
  let M := quatToSU2 (q24Vert g)
  Matrix.of fun r c =>
    match r.val, c.val with
    | 0, 0 => 1
    | 1, 1 => M 0 0
    | 1, 2 => M 0 1
    | 2, 1 => M 1 0
    | 2, 2 => M 1 1
    | _, _ => 0

private lemma q24FromInt4_vertInt (g : Fin 24) : q24FromInt4 (q24VertInt g) = g := by
  revert g; decide

private lemma q24VertInt_norm_sq (g : Fin 24) : (∑ μ : Fin 4, q24VertInt g μ ^ 2) = 4 := by
  revert g; decide

private lemma q24VertInt_mul_closure (a b : Fin 24) (μ : Fin 4) :
    qMulRawInt (q24VertInt a) (q24VertInt b) μ = 2 * q24VertInt (q24Mul a b) μ := by
  revert a b μ; decide

private lemma q24VertInt_inv_formula (a : Fin 24) :
    q24VertInt (q24Inv a) 0 = q24VertInt a 0 ∧
    q24VertInt (q24Inv a) 1 = -q24VertInt a 1 ∧
    q24VertInt (q24Inv a) 2 = -q24VertInt a 2 ∧
    q24VertInt (q24Inv a) 3 = -q24VertInt a 3 := by
  revert a; decide

private lemma q24VertInt_negOne_mul (a : Fin 24) (μ : Fin 4) :
    q24VertInt (q24Mul q24NegOne a) μ = -q24VertInt a μ := by
  revert a μ; decide

private lemma q24VertInt_sum_zero (μ : Fin 4) : (∑ x : Fin 24, q24VertInt x μ) = 0 := by
  revert μ; decide

private lemma q24VertInt_orthog (μ ν : Fin 4) :
    (∑ x : Fin 24, q24VertInt x μ * q24VertInt x ν) = if μ = ν then 24 else 0 := by
  revert μ ν; decide

private lemma q24Vert_injective : Function.Injective q24Vert := by
  intro a b hEq
  have hInt : q24VertInt a = q24VertInt b := by
    ext μ
    have hμ := congrFun hEq μ
    unfold q24Vert at hμ
    have hCast : (q24VertInt a μ : ℚ) = (q24VertInt b μ : ℚ) := by linarith
    exact_mod_cast hCast
  calc
    a = q24FromInt4 (q24VertInt a) := (q24FromInt4_vertInt a).symm
    _ = q24FromInt4 (q24VertInt b) := by rw [hInt]
    _ = b := q24FromInt4_vertInt b

private lemma q24Vert_unit_norm (g : Fin 24) : (∑ μ : Fin 4, q24Vert g μ ^ 2) = 1 := by
  have hTerm : ∀ μ : Fin 4, q24Vert g μ ^ 2 = ((q24VertInt g μ ^ 2 : ℤ) : ℚ) / 4 := by
    intro μ; unfold q24Vert; push_cast; ring
  simp_rw [hTerm, ← Finset.sum_div]
  have hCast : (∑ μ : Fin 4, ((q24VertInt g μ ^ 2 : ℤ) : ℚ)) = 4 := by
    exact_mod_cast q24VertInt_norm_sq g
  rw [hCast]; norm_num

private lemma qMul_q24Vert (a b : Fin 24) :
    qMul (q24Vert a) (q24Vert b) = q24Vert (q24Mul a b) := by
  ext μ
  have hCl := q24VertInt_mul_closure a b μ
  have hClQ : (qMulRawInt (q24VertInt a) (q24VertInt b) μ : ℚ) =
      2 * (q24VertInt (q24Mul a b) μ : ℚ) := by
    exact_mod_cast hCl
  fin_cases μ <;>
    (simp only [qMul, q24Vert, qMulRawInt] at hClQ ⊢; push_cast at hClQ ⊢; linarith)

private lemma qConj_q24Vert (a : Fin 24) : qConj (q24Vert a) = q24Vert (q24Inv a) := by
  rcases q24VertInt_inv_formula a with ⟨h0, h1, h2, h3⟩
  ext μ
  fin_cases μ
  · change (q24VertInt a 0 : ℚ) / 2 = (q24VertInt (q24Inv a) 0 : ℚ) / 2
    rw [h0]
  · change -((q24VertInt a 1 : ℚ) / 2) = (q24VertInt (q24Inv a) 1 : ℚ) / 2
    rw [h1]; push_cast; ring
  · change -((q24VertInt a 2 : ℚ) / 2) = (q24VertInt (q24Inv a) 2 : ℚ) / 2
    rw [h2]; push_cast; ring
  · change -((q24VertInt a 3 : ℚ) / 2) = (q24VertInt (q24Inv a) 3 : ℚ) / 2
    rw [h3]; push_cast; ring

private lemma qMul_assoc (p q r : Fin 4 → ℚ) : qMul (qMul p q) r = qMul p (qMul q r) := by
  ext μ
  fin_cases μ <;> (simp only [qMul]; ring)

private lemma q24_group_and_sl23_laws :
    (∀ a b c : Fin 24, q24Mul (q24Mul a b) c = q24Mul a (q24Mul b c)) ∧
    (∀ a : Fin 24, q24Mul q24One a = a ∧ q24Mul a q24One = a) ∧
    (∀ a : Fin 24, q24Mul (q24Inv a) a = q24One ∧ q24Mul a (q24Inv a) = q24One) ∧
    (∀ a : Fin 24, q24Mul q24NegOne a = q24Mul a q24NegOne) ∧
    q24Mul q24NegOne q24NegOne = q24One ∧
    q24NegOne ≠ q24One ∧
    (∀ a : Fin 24, ∀ μ : Fin 4, q24Vert (q24Mul q24NegOne a) μ = -q24Vert a μ) ∧
    q24Mul q24GenS q24GenS = q24NegOne ∧
    q24Mul (q24Mul q24GenT q24GenT) q24GenT = q24One ∧
    q24Mul (q24Mul (q24Mul q24GenS q24GenT) (q24Mul q24GenS q24GenT)) (q24Mul q24GenS q24GenT) =
      q24NegOne ∧
    (∀ g : Fin 24, q24EvalWord (q24Word g) = g) := by
  have hAssoc : ∀ a b c : Fin 24, q24Mul (q24Mul a b) c = q24Mul a (q24Mul b c) := by
    intro a b c
    apply q24Vert_injective
    rw [← qMul_q24Vert, ← qMul_q24Vert, qMul_assoc, qMul_q24Vert, qMul_q24Vert]
  have hOne : ∀ a : Fin 24, q24Mul q24One a = a ∧ q24Mul a q24One = a := by decide
  have hInv : ∀ a : Fin 24, q24Mul (q24Inv a) a = q24One ∧ q24Mul a (q24Inv a) = q24One := by decide
  have hCent : ∀ a : Fin 24, q24Mul q24NegOne a = q24Mul a q24NegOne := by decide
  have hNegSq : q24Mul q24NegOne q24NegOne = q24One := by decide
  have hNegNe : q24NegOne ≠ q24One := by decide
  have hNegVert : ∀ a : Fin 24, ∀ μ : Fin 4, q24Vert (q24Mul q24NegOne a) μ = -q24Vert a μ := by
    intro a μ
    unfold q24Vert
    rw [q24VertInt_negOne_mul a μ]
    push_cast
    ring
  have hS2 : q24Mul q24GenS q24GenS = q24NegOne := by decide
  have hT3 : q24Mul (q24Mul q24GenT q24GenT) q24GenT = q24One := by decide
  have hST3 :
      q24Mul (q24Mul (q24Mul q24GenS q24GenT) (q24Mul q24GenS q24GenT)) (q24Mul q24GenS q24GenT) =
        q24NegOne := by decide
  have hGen : ∀ g : Fin 24, q24EvalWord (q24Word g) = g := by decide
  exact ⟨hAssoc, hOne, hInv, hCent, hNegSq, hNegNe, hNegVert, hS2, hT3, hST3, hGen⟩

private lemma q24Mul_eq_iff_left (g x y : Fin 24) :
    x = q24Mul g y ↔ y = q24Mul (q24Inv g) x := by
  have hAssoc := q24_group_and_sl23_laws.1
  have hOne := q24_group_and_sl23_laws.2.1
  have hInv := q24_group_and_sl23_laws.2.2.1
  constructor
  · intro h
    subst h
    rw [← hAssoc, (hInv g).1, (hOne y).1]
  · intro h
    subst h
    rw [← hAssoc, (hInv g).2, (hOne x).1]

private lemma q24LeftRep_mul_apply {m : ℕ} (g : Fin 24) (M : Matrix (Fin 24) (Fin m) ℂ)
    (x : Fin 24) (j : Fin m) :
    (q24LeftRep g * M) x j = M (q24Mul (q24Inv g) x) j := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (q24Mul (q24Inv g) x)]
  · have hEq : x = q24Mul g (q24Mul (q24Inv g) x) := (q24Mul_eq_iff_left g x _).2 rfl
    simp only [q24LeftRep, Matrix.of_apply]
    split_ifs
    exact one_mul _
  · intro y _ hy
    have hNe : x ≠ q24Mul g y := fun hEq => hy ((q24Mul_eq_iff_left g x y).1 hEq)
    simp only [q24LeftRep, Matrix.of_apply]
    split_ifs with h
    · exact absurd h hNe
    · exact zero_mul _
  · intro hMem
    exact absurd (Finset.mem_univ _) hMem

private lemma q24LeftRep_and_antipodal_split :
    (∀ g h : Fin 24, q24LeftRep (q24Mul g h) = q24LeftRep g * q24LeftRep h) ∧
    (∀ g : Fin 24, (q24LeftRep g)ᴴ = q24LeftRep (q24Inv g)) ∧
    (∀ g : Fin 24, (q24LeftRep g)ᴴ * q24LeftRep g = 1) ∧
    q24AntipodalZ * q24AntipodalZ = 1 ∧
    (∀ g : Fin 24, q24AntipodalZ * q24LeftRep g = q24LeftRep g * q24AntipodalZ) ∧
    q24ProjPlusᴴ = q24ProjPlus ∧
    q24ProjMinusᴴ = q24ProjMinus ∧
    q24ProjPlus * q24ProjPlus = q24ProjPlus ∧
    q24ProjMinus * q24ProjMinus = q24ProjMinus ∧
    q24ProjPlus * q24ProjMinus = 0 ∧
    q24ProjPlus + q24ProjMinus = 1 ∧
    Matrix.trace q24ProjPlus = 12 ∧
    Matrix.trace q24ProjMinus = 12 := by
  have hAssoc := q24_group_and_sl23_laws.1
  have hOne := q24_group_and_sl23_laws.2.1
  have hInv := q24_group_and_sl23_laws.2.2.1
  have hCent := q24_group_and_sl23_laws.2.2.2.1
  have hNegSq := q24_group_and_sl23_laws.2.2.2.2.1
  have hOneRep : q24LeftRep q24One = 1 := by
    ext x y
    simp only [q24LeftRep, Matrix.of_apply, Matrix.one_apply, (hOne y).1]
  have hMul : ∀ g h : Fin 24, q24LeftRep (q24Mul g h) = q24LeftRep g * q24LeftRep h := by
    intro g h
    ext x z
    rw [q24LeftRep_mul_apply]
    simp only [q24LeftRep, Matrix.of_apply]
    have hIff : x = q24Mul (q24Mul g h) z ↔ q24Mul (q24Inv g) x = q24Mul h z := by
      rw [hAssoc, q24Mul_eq_iff_left]
      exact eq_comm
    simp only [hIff]
  have hConjT : ∀ g : Fin 24, (q24LeftRep g)ᴴ = q24LeftRep (q24Inv g) := by
    intro g
    ext x y
    simp only [Matrix.conjTranspose_apply, q24LeftRep, Matrix.of_apply,
      q24Mul_eq_iff_left g y x]
    split_ifs
    · exact star_one _
    · exact star_zero _
  have hUnit : ∀ g : Fin 24, (q24LeftRep g)ᴴ * q24LeftRep g = 1 := by
    intro g
    rw [hConjT g, ← hMul, (hInv g).1, hOneRep]
  have hZSq : q24AntipodalZ * q24AntipodalZ = 1 := by
    unfold q24AntipodalZ
    rw [← hMul, hNegSq, hOneRep]
  have hZComm : ∀ g : Fin 24, q24AntipodalZ * q24LeftRep g = q24LeftRep g * q24AntipodalZ := by
    intro g
    unfold q24AntipodalZ
    rw [← hMul, ← hMul, hCent g]
  have hZInv : q24Inv q24NegOne = q24NegOne := by decide
  have hZHerm : q24AntipodalZᴴ = q24AntipodalZ := by
    unfold q24AntipodalZ
    rw [hConjT, hZInv]
  have hPPHerm : q24ProjPlusᴴ = q24ProjPlus := by
    unfold q24ProjPlus
    rw [Matrix.conjTranspose_smul, Matrix.conjTranspose_add, Matrix.conjTranspose_one, hZHerm]
    congr 1
    simp
  have hPMHerm : q24ProjMinusᴴ = q24ProjMinus := by
    unfold q24ProjMinus
    rw [Matrix.conjTranspose_smul, Matrix.conjTranspose_sub, Matrix.conjTranspose_one, hZHerm]
    congr 1
    simp
  have hPPIdem : q24ProjPlus * q24ProjPlus = q24ProjPlus := by
    unfold q24ProjPlus
    rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, add_mul, mul_add, mul_add]
    simp only [Matrix.one_mul, Matrix.mul_one, hZSq]
    ext r c
    simp only [Matrix.smul_apply, Matrix.add_apply, smul_eq_mul]
    ring
  have hPMIdem : q24ProjMinus * q24ProjMinus = q24ProjMinus := by
    unfold q24ProjMinus
    rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, sub_mul, mul_sub, mul_sub]
    simp only [Matrix.one_mul, Matrix.mul_one, hZSq]
    ext r c
    simp only [Matrix.smul_apply, Matrix.sub_apply, smul_eq_mul]
    ring
  have hPPPM : q24ProjPlus * q24ProjMinus = 0 := by
    unfold q24ProjPlus q24ProjMinus
    rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, add_mul, mul_sub, mul_sub]
    simp only [Matrix.one_mul, Matrix.mul_one, hZSq]
    ext r c
    simp only [Matrix.smul_apply, Matrix.add_apply, Matrix.sub_apply, Matrix.zero_apply, smul_eq_mul]
    ring
  have hSum : q24ProjPlus + q24ProjMinus = 1 := by
    unfold q24ProjPlus q24ProjMinus
    ext r c
    simp only [Matrix.add_apply, Matrix.smul_apply, Matrix.sub_apply, smul_eq_mul]
    ring
  have hTrZ : Matrix.trace q24AntipodalZ = 0 := by
    have hNoFix : ∀ x : Fin 24, x ≠ q24Mul q24NegOne x := by decide
    simp only [Matrix.trace, Matrix.diag, q24AntipodalZ, q24LeftRep, Matrix.of_apply]
    refine Finset.sum_eq_zero fun x _ => ?_
    simp [hNoFix x]
  have hTr1 : Matrix.trace (1 : Matrix (Fin 24) (Fin 24) ℂ) = 24 := by
    simp [Matrix.trace]
  have hTrPlus : Matrix.trace q24ProjPlus = 12 := by
    unfold q24ProjPlus
    rw [Matrix.trace_smul, Matrix.trace_add, hTr1, hTrZ]
    norm_num
  have hTrMinus : Matrix.trace q24ProjMinus = 12 := by
    unfold q24ProjMinus
    rw [Matrix.trace_smul, Matrix.trace_sub, hTr1, hTrZ]
    norm_num
  exact ⟨hMul, hConjT, hUnit, hZSq, hZComm, hPPHerm, hPMHerm, hPPIdem, hPMIdem,
    hPPPM, hSum, hTrPlus, hTrMinus⟩

private lemma quatToSU2_mul (p q : Fin 4 → ℚ) :
    quatToSU2 (qMul p q) = quatToSU2 p * quatToSU2 q := by
  have hI : Complex.I ^ 2 = -1 := Complex.I_sq
  ext r c
  fin_cases r <;> fin_cases c
  · simp only [quatToSU2, qMul, Matrix.mul_apply, Fin.sum_univ_two, Matrix.of_apply,
      Fin.val_zero, Fin.val_one, Rat.cast_add, Rat.cast_sub, Rat.cast_mul]
    linear_combination -((p 1 : ℂ) * (q 1 : ℂ) + (p 3 : ℂ) * (q 3 : ℂ)) * hI
  · simp only [quatToSU2, qMul, Matrix.mul_apply, Fin.sum_univ_two, Matrix.of_apply,
      Fin.val_zero, Fin.val_one, Rat.cast_add, Rat.cast_sub, Rat.cast_mul]
    linear_combination ((p 1 : ℂ) * (q 3 : ℂ) - (p 3 : ℂ) * (q 1 : ℂ)) * hI
  · simp only [quatToSU2, qMul, Matrix.mul_apply, Fin.sum_univ_two, Matrix.of_apply,
      Fin.val_zero, Fin.val_one, Rat.cast_add, Rat.cast_sub, Rat.cast_mul]
    linear_combination ((p 3 : ℂ) * (q 1 : ℂ) - (p 1 : ℂ) * (q 3 : ℂ)) * hI
  · simp only [quatToSU2, qMul, Matrix.mul_apply, Fin.sum_univ_two, Matrix.of_apply,
      Fin.val_zero, Fin.val_one, Rat.cast_add, Rat.cast_sub, Rat.cast_mul]
    linear_combination -((p 1 : ℂ) * (q 1 : ℂ) + (p 3 : ℂ) * (q 3 : ℂ)) * hI

private lemma quatToSU2_conjTranspose (q : Fin 4 → ℚ) :
    (quatToSU2 q)ᴴ = quatToSU2 (qConj q) := by
  ext r c
  fin_cases r <;> fin_cases c <;>
    (simp only [Matrix.conjTranspose_apply, quatToSU2, qConj, Matrix.of_apply,
      Complex.star_def, map_add, map_sub, map_mul, map_neg,
      Complex.conj_I, map_ratCast, Rat.cast_neg];
     ring)

private lemma quatToSU2_det (q : Fin 4 → ℚ) :
    Matrix.det (quatToSU2 q) = ((∑ μ : Fin 4, q μ ^ 2 : ℚ) : ℂ) := by
  have hI : Complex.I ^ 2 = -1 := Complex.I_sq
  rw [Matrix.det_fin_two, Fin.sum_univ_four]
  simp only [quatToSU2, Matrix.of_apply, Fin.val_zero, Fin.val_one, Rat.cast_add, Rat.cast_pow]
  linear_combination -((q 1 : ℂ) ^ 2 + (q 3 : ℂ) ^ 2) * hI

private lemma quatToSU2_unitary (g : Fin 24) :
    (quatToSU2 (q24Vert g))ᴴ * quatToSU2 (q24Vert g) = 1 ∧
    Matrix.det (quatToSU2 (q24Vert g)) = 1 := by
  constructor
  · rw [quatToSU2_conjTranspose, qConj_q24Vert, ← quatToSU2_mul, qMul_q24Vert,
      (q24_group_and_sl23_laws.2.2.1 g).1]
    ext r c
    fin_cases r <;> fin_cases c <;>
      simp [quatToSU2, q24One, q24Vert, q24VertInt]
  · rw [quatToSU2_det, q24Vert_unit_norm g]
    norm_num

private lemma rho1Plus2s_props :
    (∀ g h : Fin 24, rho1Plus2s (q24Mul g h) = rho1Plus2s g * rho1Plus2s h) ∧
    (∀ g : Fin 24, (rho1Plus2s g)ᴴ * rho1Plus2s g = 1) ∧
    (∀ g : Fin 24, Matrix.det (rho1Plus2s g) = 1) ∧
    Function.Injective rho1Plus2s ∧
    rho1Plus2s q24NegOne = Matrix.diagonal ![1, -1, -1] ∧
    Matrix.trace (rho1Plus2s q24NegOne) = -1 := by
  have hMul : ∀ g h : Fin 24, rho1Plus2s (q24Mul g h) = rho1Plus2s g * rho1Plus2s h := by
    intro g h
    have hM : quatToSU2 (q24Vert (q24Mul g h)) =
        quatToSU2 (q24Vert g) * quatToSU2 (q24Vert h) := by
      rw [← qMul_q24Vert, quatToSU2_mul]
    ext r c
    fin_cases r <;> fin_cases c
    · simp [rho1Plus2s, Matrix.mul_apply, Fin.sum_univ_three]
    · simp [rho1Plus2s, Matrix.mul_apply, Fin.sum_univ_three]
    · simp [rho1Plus2s, Matrix.mul_apply, Fin.sum_univ_three]
    · simp [rho1Plus2s, Matrix.mul_apply, Fin.sum_univ_three]
    · have h00 := congrFun (congrFun hM 0) 0
      simp only [rho1Plus2s, Matrix.mul_apply, Fin.sum_univ_three, Fin.sum_univ_two,
        Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two, zero_mul, zero_add] at h00 ⊢
      exact h00
    · have h01 := congrFun (congrFun hM 0) 1
      simp only [rho1Plus2s, Matrix.mul_apply, Fin.sum_univ_three, Fin.sum_univ_two,
        Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two, zero_mul, zero_add] at h01 ⊢
      exact h01
    · simp [rho1Plus2s, Matrix.mul_apply, Fin.sum_univ_three]
    · have h10 := congrFun (congrFun hM 1) 0
      simp only [rho1Plus2s, Matrix.mul_apply, Fin.sum_univ_three, Fin.sum_univ_two,
        Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two, zero_mul, zero_add] at h10 ⊢
      exact h10
    · have h11 := congrFun (congrFun hM 1) 1
      simp only [rho1Plus2s, Matrix.mul_apply, Fin.sum_univ_three, Fin.sum_univ_two,
        Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two, zero_mul, zero_add] at h11 ⊢
      exact h11
  have hUnit : ∀ g : Fin 24, (rho1Plus2s g)ᴴ * rho1Plus2s g = 1 := by
    intro g
    have hU := (quatToSU2_unitary g).1
    ext r c
    fin_cases r <;> fin_cases c
    · simp [rho1Plus2s, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three]
    · simp [rho1Plus2s, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three]
    · simp [rho1Plus2s, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three]
    · simp [rho1Plus2s, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three]
    · have h00 := congrFun (congrFun hU 0) 0
      simp only [rho1Plus2s, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three,
        Fin.sum_univ_two, Matrix.of_apply, Matrix.one_apply, Fin.val_zero, Fin.val_one, Fin.val_two,
        star_zero, zero_mul, zero_add, ↓reduceIte] at h00 ⊢
      exact h00
    · have h01 := congrFun (congrFun hU 0) 1
      simp only [rho1Plus2s, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three,
        Fin.sum_univ_two, Matrix.of_apply, Matrix.one_apply, Fin.val_zero, Fin.val_one, Fin.val_two,
        star_zero, zero_mul, zero_add, Fin.reduceEq, ↓reduceIte] at h01 ⊢
      exact h01
    · simp [rho1Plus2s, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three]
    · have h10 := congrFun (congrFun hU 1) 0
      simp only [rho1Plus2s, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three,
        Fin.sum_univ_two, Matrix.of_apply, Matrix.one_apply, Fin.val_zero, Fin.val_one, Fin.val_two,
        star_zero, zero_mul, zero_add, Fin.reduceEq, ↓reduceIte] at h10 ⊢
      exact h10
    · have h11 := congrFun (congrFun hU 1) 1
      simp only [rho1Plus2s, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three,
        Fin.sum_univ_two, Matrix.of_apply, Matrix.one_apply, Fin.val_zero, Fin.val_one, Fin.val_two,
        star_zero, zero_mul, zero_add, ↓reduceIte] at h11 ⊢
      exact h11
  have hDet : ∀ g : Fin 24, Matrix.det (rho1Plus2s g) = 1 := by
    intro g
    have hD2 := (quatToSU2_unitary g).2
    rw [Matrix.det_fin_two] at hD2
    rw [Matrix.det_fin_three]
    simp only [rho1Plus2s, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
    linear_combination hD2
  have hInj : Function.Injective rho1Plus2s := by
    intro a b hEq
    have h11 := congrFun (congrFun hEq 1) 1
    have h12 := congrFun (congrFun hEq 1) 2
    simp only [rho1Plus2s, quatToSU2, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two] at h11 h12
    have hRe11 := congrArg Complex.re h11
    have hIm11 := congrArg Complex.im h11
    have hRe12 := congrArg Complex.re h12
    have hIm12 := congrArg Complex.im h12
    simp only [Complex.add_re, Complex.add_im, Complex.mul_re, Complex.mul_im,
      Complex.I_re, Complex.I_im, Complex.neg_re, Complex.neg_im,
      Complex.ratCast_re, Complex.ratCast_im, zero_mul, one_mul, mul_zero, sub_zero, add_zero,
      zero_add, neg_zero] at hRe11 hIm11 hRe12 hIm12
    apply q24Vert_injective
    ext μ
    fin_cases μ
    · exact_mod_cast hRe11
    · exact_mod_cast hIm12
    · exact_mod_cast neg_inj.mp hRe12
    · exact_mod_cast hIm11
  have hNeg : rho1Plus2s q24NegOne = Matrix.diagonal ![1, -1, -1] := by
    ext r c
    fin_cases r <;> fin_cases c <;>
      simp [rho1Plus2s, quatToSU2, q24NegOne, q24Vert, q24VertInt]
  have hTr : Matrix.trace (rho1Plus2s q24NegOne) = -1 := by
    rw [hNeg, Matrix.trace_diagonal, Fin.sum_univ_three]
    norm_num
  exact ⟨hMul, hUnit, hDet, hInj, hNeg, hTr⟩

private lemma q24SpinorSingletBasis_orthonormal_and_intertwining :
    q24SpinorSingletBasisᴴ * q24SpinorSingletBasis = 1 ∧
    q24ProjPlus * q24SpinorSingletBasis = q24SpinorSingletBasis * Matrix.diagonal ![(1 : ℂ), 0, 0] ∧
    q24ProjMinus * q24SpinorSingletBasis = q24SpinorSingletBasis * Matrix.diagonal ![(0 : ℂ), 1, 1] ∧
    (∀ g : Fin 24, q24LeftRep g * q24SpinorSingletBasis = q24SpinorSingletBasis * rho1Plus2s g) := by
  have hSumZeroC : ∀ μ : Fin 4, (∑ x : Fin 24, (q24Vert x μ : ℂ)) = 0 := by
    intro μ
    have hInt := q24VertInt_sum_zero μ
    have hTerm : ∀ x : Fin 24, (q24Vert x μ : ℂ) = ((q24VertInt x μ : ℤ) : ℂ) / 2 := by
      intro x; unfold q24Vert; push_cast; ring
    simp_rw [hTerm, ← Finset.sum_div]
    have hCast : (∑ x : Fin 24, ((q24VertInt x μ : ℤ) : ℂ)) = 0 := by exact_mod_cast hInt
    rw [hCast]; norm_num
  have hOrthC : ∀ μ ν : Fin 4,
      (∑ x : Fin 24, (q24Vert x μ : ℂ) * (q24Vert x ν : ℂ)) = if μ = ν then 6 else 0 := by
    intro μ ν
    have hInt := q24VertInt_orthog μ ν
    have hTerm : ∀ x : Fin 24,
        (q24Vert x μ : ℂ) * (q24Vert x ν : ℂ) =
          ((q24VertInt x μ * q24VertInt x ν : ℤ) : ℂ) / 4 := by
      intro x; unfold q24Vert; push_cast; ring
    simp_rw [hTerm, ← Finset.sum_div]
    have hCast :
        (∑ x : Fin 24, ((q24VertInt x μ * q24VertInt x ν : ℤ) : ℂ)) =
          if μ = ν then 24 else 0 := by
      split_ifs at hInt ⊢
      · exact_mod_cast hInt
      · exact_mod_cast hInt
    rw [hCast]
    split_ifs <;> norm_num
  have hs24Sq : (Real.sqrt 24 : ℂ) * (Real.sqrt 24 : ℂ) = 24 := by
    exact_mod_cast Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 24)
  have hs12Sq : (Real.sqrt 12 : ℂ) * (Real.sqrt 12 : ℂ) = 12 := by
    exact_mod_cast Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 12)
  have hs24Ne : (Real.sqrt 24 : ℂ) ≠ 0 := by
    have : Real.sqrt 24 ≠ 0 := by positivity
    exact_mod_cast this
  have hs12Ne : (Real.sqrt 12 : ℂ) ≠ 0 := by
    have : Real.sqrt 12 ≠ 0 := by positivity
    exact_mod_cast this
  have hI : Complex.I ^ 2 = -1 := Complex.I_sq
  have hOrth : q24SpinorSingletBasisᴴ * q24SpinorSingletBasis = 1 := by
    ext r c
    rw [Matrix.mul_apply]
    fin_cases r <;> fin_cases c
    · -- (0, 0)
      rw [Matrix.one_apply_eq]
      simp only [Matrix.conjTranspose_apply, q24SpinorSingletBasis, Matrix.of_apply,
        Complex.star_def, map_div₀, map_one, Complex.conj_ofReal]
      simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      field_simp [hs24Ne]
      linear_combination -hs24Sq
    · -- (0, 1)
      rw [Matrix.one_apply_ne (by decide)]
      simp only [Matrix.conjTranspose_apply, q24SpinorSingletBasis, Matrix.of_apply,
        Complex.star_def, map_div₀, map_one, Complex.conj_ofReal]
      have hFac :
          (∑ x : Fin 24,
            1 / (Real.sqrt 24 : ℂ) *
              (((q24Vert x 0 : ℂ) - Complex.I * (q24Vert x 3 : ℂ)) / (Real.sqrt 12 : ℂ))) =
          (1 / ((Real.sqrt 24 : ℂ) * (Real.sqrt 12 : ℂ))) *
            ((∑ x : Fin 24, (q24Vert x 0 : ℂ)) - Complex.I * ∑ x : Fin 24, (q24Vert x 3 : ℂ)) := by
        rw [Finset.mul_sum, ← Finset.sum_sub_distrib, Finset.mul_sum]
        refine Finset.sum_congr rfl fun x _ => ?_
        ring
      rw [hFac, hSumZeroC 0, hSumZeroC 3]
      ring
    · -- (0, 2)
      rw [Matrix.one_apply_ne (by decide)]
      simp only [Matrix.conjTranspose_apply, q24SpinorSingletBasis, Matrix.of_apply,
        Complex.star_def, map_div₀, map_one, Complex.conj_ofReal]
      have hFac :
          (∑ x : Fin 24,
            1 / (Real.sqrt 24 : ℂ) *
              (((q24Vert x 2 : ℂ) - Complex.I * (q24Vert x 1 : ℂ)) / (Real.sqrt 12 : ℂ))) =
          (1 / ((Real.sqrt 24 : ℂ) * (Real.sqrt 12 : ℂ))) *
            ((∑ x : Fin 24, (q24Vert x 2 : ℂ)) - Complex.I * ∑ x : Fin 24, (q24Vert x 1 : ℂ)) := by
        rw [Finset.mul_sum, ← Finset.sum_sub_distrib, Finset.mul_sum]
        refine Finset.sum_congr rfl fun x _ => ?_
        ring
      rw [hFac, hSumZeroC 2, hSumZeroC 1]
      ring
    · -- (1, 0)
      rw [Matrix.one_apply_ne (by decide)]
      simp only [Matrix.conjTranspose_apply, q24SpinorSingletBasis, Matrix.of_apply,
        Complex.star_def, map_div₀, map_sub, map_mul, Complex.conj_I, Complex.conj_ofReal,
        map_ratCast]
      have hFac :
          (∑ x : Fin 24,
            ((q24Vert x 0 : ℂ) - -Complex.I * (q24Vert x 3 : ℂ)) / (Real.sqrt 12 : ℂ) *
              (1 / (Real.sqrt 24 : ℂ))) =
          (1 / ((Real.sqrt 12 : ℂ) * (Real.sqrt 24 : ℂ))) *
            ((∑ x : Fin 24, (q24Vert x 0 : ℂ)) + Complex.I * ∑ x : Fin 24, (q24Vert x 3 : ℂ)) := by
        rw [Finset.mul_sum, ← Finset.sum_add_distrib, Finset.mul_sum]
        refine Finset.sum_congr rfl fun x _ => ?_
        ring
      rw [hFac, hSumZeroC 0, hSumZeroC 3]
      ring
    · -- (1, 1)
      rw [Matrix.one_apply_eq]
      simp only [Matrix.conjTranspose_apply, q24SpinorSingletBasis, Matrix.of_apply,
        Complex.star_def, map_div₀, map_sub, map_mul, Complex.conj_I, Complex.conj_ofReal,
        map_ratCast]
      have hFac :
          (∑ x : Fin 24,
            ((q24Vert x 0 : ℂ) - -Complex.I * (q24Vert x 3 : ℂ)) / (Real.sqrt 12 : ℂ) *
              (((q24Vert x 0 : ℂ) - Complex.I * (q24Vert x 3 : ℂ)) / (Real.sqrt 12 : ℂ))) =
          (1 / 12 : ℂ) *
            ((∑ x : Fin 24, (q24Vert x 0 : ℂ) * (q24Vert x 0 : ℂ)) +
              (∑ x : Fin 24, (q24Vert x 3 : ℂ) * (q24Vert x 3 : ℂ))) := by
        rw [← Finset.sum_add_distrib, Finset.mul_sum]
        refine Finset.sum_congr rfl fun x _ => ?_
        field_simp [hs12Ne]
        linear_combination (q24Vert x 3 : ℂ) ^ 2 * (-12) * hI -
          ((q24Vert x 0 : ℂ) ^ 2 + (q24Vert x 3 : ℂ) ^ 2) * hs12Sq
      rw [hFac, hOrthC 0 0, hOrthC 3 3]
      norm_num
    · -- (1, 2)
      rw [Matrix.one_apply_ne (by decide)]
      simp only [Matrix.conjTranspose_apply, q24SpinorSingletBasis, Matrix.of_apply,
        Complex.star_def, map_div₀, map_sub, map_mul, Complex.conj_I, Complex.conj_ofReal,
        map_ratCast]
      have hFac :
          (∑ x : Fin 24,
            ((q24Vert x 0 : ℂ) - -Complex.I * (q24Vert x 3 : ℂ)) / (Real.sqrt 12 : ℂ) *
              (((q24Vert x 2 : ℂ) - Complex.I * (q24Vert x 1 : ℂ)) / (Real.sqrt 12 : ℂ))) =
          (1 / 12 : ℂ) *
            ((∑ x : Fin 24, (q24Vert x 0 : ℂ) * (q24Vert x 2 : ℂ)) +
              (∑ x : Fin 24, (q24Vert x 3 : ℂ) * (q24Vert x 1 : ℂ)) +
              Complex.I *
                ((∑ x : Fin 24, (q24Vert x 3 : ℂ) * (q24Vert x 2 : ℂ)) -
                  (∑ x : Fin 24, (q24Vert x 0 : ℂ) * (q24Vert x 1 : ℂ)))) := by
        rw [← Finset.sum_sub_distrib, Finset.mul_sum, ← Finset.sum_add_distrib,
          ← Finset.sum_add_distrib, Finset.mul_sum]
        refine Finset.sum_congr rfl fun x _ => ?_
        field_simp [hs12Ne]
        linear_combination (-12) * (q24Vert x 3 : ℂ) * (q24Vert x 1 : ℂ) * hI -
          ((q24Vert x 0 : ℂ) * (q24Vert x 2 : ℂ) + (q24Vert x 3 : ℂ) * (q24Vert x 1 : ℂ) +
            Complex.I * ((q24Vert x 3 : ℂ) * (q24Vert x 2 : ℂ) -
              (q24Vert x 0 : ℂ) * (q24Vert x 1 : ℂ))) * hs12Sq
      rw [hFac, hOrthC 0 2, hOrthC 3 1, hOrthC 3 2, hOrthC 0 1]
      norm_num
    · -- (2, 0)
      rw [Matrix.one_apply_ne (by decide)]
      simp only [Matrix.conjTranspose_apply, q24SpinorSingletBasis, Matrix.of_apply,
        Complex.star_def, map_div₀, map_sub, map_mul, Complex.conj_I, Complex.conj_ofReal,
        map_ratCast]
      have hFac :
          (∑ x : Fin 24,
            ((q24Vert x 2 : ℂ) - -Complex.I * (q24Vert x 1 : ℂ)) / (Real.sqrt 12 : ℂ) *
              (1 / (Real.sqrt 24 : ℂ))) =
          (1 / ((Real.sqrt 12 : ℂ) * (Real.sqrt 24 : ℂ))) *
            ((∑ x : Fin 24, (q24Vert x 2 : ℂ)) + Complex.I * ∑ x : Fin 24, (q24Vert x 1 : ℂ)) := by
        rw [Finset.mul_sum, ← Finset.sum_add_distrib, Finset.mul_sum]
        refine Finset.sum_congr rfl fun x _ => ?_
        ring
      rw [hFac, hSumZeroC 2, hSumZeroC 1]
      ring
    · -- (2, 1)
      rw [Matrix.one_apply_ne (by decide)]
      simp only [Matrix.conjTranspose_apply, q24SpinorSingletBasis, Matrix.of_apply,
        Complex.star_def, map_div₀, map_sub, map_mul, Complex.conj_I, Complex.conj_ofReal,
        map_ratCast]
      have hFac :
          (∑ x : Fin 24,
            ((q24Vert x 2 : ℂ) - -Complex.I * (q24Vert x 1 : ℂ)) / (Real.sqrt 12 : ℂ) *
              (((q24Vert x 0 : ℂ) - Complex.I * (q24Vert x 3 : ℂ)) / (Real.sqrt 12 : ℂ))) =
          (1 / 12 : ℂ) *
            ((∑ x : Fin 24, (q24Vert x 2 : ℂ) * (q24Vert x 0 : ℂ)) +
              (∑ x : Fin 24, (q24Vert x 1 : ℂ) * (q24Vert x 3 : ℂ)) +
              Complex.I *
                ((∑ x : Fin 24, (q24Vert x 1 : ℂ) * (q24Vert x 0 : ℂ)) -
                  (∑ x : Fin 24, (q24Vert x 2 : ℂ) * (q24Vert x 3 : ℂ)))) := by
        rw [← Finset.sum_sub_distrib, Finset.mul_sum, ← Finset.sum_add_distrib,
          ← Finset.sum_add_distrib, Finset.mul_sum]
        refine Finset.sum_congr rfl fun x _ => ?_
        field_simp [hs12Ne]
        linear_combination (-12) * (q24Vert x 1 : ℂ) * (q24Vert x 3 : ℂ) * hI -
          ((q24Vert x 2 : ℂ) * (q24Vert x 0 : ℂ) + (q24Vert x 1 : ℂ) * (q24Vert x 3 : ℂ) +
            Complex.I * ((q24Vert x 1 : ℂ) * (q24Vert x 0 : ℂ) -
              (q24Vert x 2 : ℂ) * (q24Vert x 3 : ℂ))) * hs12Sq
      rw [hFac, hOrthC 2 0, hOrthC 1 3, hOrthC 1 0, hOrthC 2 3]
      norm_num
    · -- (2, 2)
      rw [Matrix.one_apply_eq]
      simp only [Matrix.conjTranspose_apply, q24SpinorSingletBasis, Matrix.of_apply,
        Complex.star_def, map_div₀, map_sub, map_mul, Complex.conj_I, Complex.conj_ofReal,
        map_ratCast]
      have hFac :
          (∑ x : Fin 24,
            ((q24Vert x 2 : ℂ) - -Complex.I * (q24Vert x 1 : ℂ)) / (Real.sqrt 12 : ℂ) *
              (((q24Vert x 2 : ℂ) - Complex.I * (q24Vert x 1 : ℂ)) / (Real.sqrt 12 : ℂ))) =
          (1 / 12 : ℂ) *
            ((∑ x : Fin 24, (q24Vert x 2 : ℂ) * (q24Vert x 2 : ℂ)) +
              (∑ x : Fin 24, (q24Vert x 1 : ℂ) * (q24Vert x 1 : ℂ))) := by
        rw [← Finset.sum_add_distrib, Finset.mul_sum]
        refine Finset.sum_congr rfl fun x _ => ?_
        field_simp [hs12Ne]
        linear_combination (q24Vert x 1 : ℂ) ^ 2 * (-12) * hI -
          ((q24Vert x 2 : ℂ) ^ 2 + (q24Vert x 1 : ℂ) ^ 2) * hs12Sq
      rw [hFac, hOrthC 2 2, hOrthC 1 1]
      norm_num
  have hIntertwine :
      ∀ g : Fin 24, q24LeftRep g * q24SpinorSingletBasis = q24SpinorSingletBasis * rho1Plus2s g := by
    intro g
    ext x j
    rw [q24LeftRep_mul_apply]
    have hMat :
        (quatToSU2 (q24Vert (q24Mul (q24Inv g) x)))ᴴ =
          (quatToSU2 (q24Vert x))ᴴ * quatToSU2 (q24Vert g) := by
      rw [← qMul_q24Vert, quatToSU2_mul, Matrix.conjTranspose_mul,
        quatToSU2_conjTranspose (q24Vert (q24Inv g)), qConj_q24Vert]
      have hInvInv : q24Inv (q24Inv g) = g := by
        revert g; decide
      rw [hInvInv]
    fin_cases j
    · simp [q24SpinorSingletBasis, rho1Plus2s, Matrix.mul_apply, Fin.sum_univ_three]
    · have h00 := congrFun (congrFun hMat 0) 0
      simp only [Matrix.conjTranspose_apply, Matrix.mul_apply, Fin.sum_univ_two, quatToSU2,
        Matrix.of_apply, Fin.val_zero, Fin.val_one, Complex.star_def, map_add, map_mul,
        Complex.conj_I, map_ratCast] at h00
      simp only [q24SpinorSingletBasis, rho1Plus2s, Matrix.mul_apply, Fin.sum_univ_three,
        Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two, mul_zero, zero_add]
      have h00' :
          (q24Vert (q24Mul (q24Inv g) x) 0 : ℂ) - Complex.I * (q24Vert (q24Mul (q24Inv g) x) 3 : ℂ) =
            ((q24Vert x 0 : ℂ) - Complex.I * (q24Vert x 3 : ℂ)) * quatToSU2 (q24Vert g) 0 0 +
            ((q24Vert x 2 : ℂ) - Complex.I * (q24Vert x 1 : ℂ)) * quatToSU2 (q24Vert g) 1 0 := by
        simp only [quatToSU2, Matrix.of_apply, Fin.val_zero, Fin.val_one]
        linear_combination h00
      rw [h00']
      ring
    · have h01 := congrFun (congrFun hMat 0) 1
      simp only [Matrix.conjTranspose_apply, Matrix.mul_apply, Fin.sum_univ_two, quatToSU2,
        Matrix.of_apply, Fin.val_zero, Fin.val_one, Complex.star_def, map_add, map_mul,
        Complex.conj_I, map_ratCast] at h01
      simp only [q24SpinorSingletBasis, rho1Plus2s, Matrix.mul_apply, Fin.sum_univ_three,
        Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two, mul_zero, zero_add]
      have h01' :
          (q24Vert (q24Mul (q24Inv g) x) 2 : ℂ) - Complex.I * (q24Vert (q24Mul (q24Inv g) x) 1 : ℂ) =
            ((q24Vert x 0 : ℂ) - Complex.I * (q24Vert x 3 : ℂ)) * quatToSU2 (q24Vert g) 0 1 +
            ((q24Vert x 2 : ℂ) - Complex.I * (q24Vert x 1 : ℂ)) * quatToSU2 (q24Vert g) 1 1 := by
        simp only [quatToSU2, Matrix.of_apply, Fin.val_zero, Fin.val_one]
        linear_combination h01
      rw [h01']
      ring
  have hZB :
      q24AntipodalZ * q24SpinorSingletBasis =
        q24SpinorSingletBasis * Matrix.diagonal ![(1 : ℂ), -1, -1] := by
    unfold q24AntipodalZ
    rw [hIntertwine q24NegOne, rho1Plus2s_props.2.2.2.2.1]
  have hPlusB :
      q24ProjPlus * q24SpinorSingletBasis =
        q24SpinorSingletBasis * Matrix.diagonal ![(1 : ℂ), 0, 0] := by
    unfold q24ProjPlus
    rw [Matrix.smul_mul, Matrix.add_mul, Matrix.one_mul, hZB]
    ext x j
    fin_cases j
    · simp [Matrix.mul_diagonal]; ring
    · simp [Matrix.mul_diagonal]
    · simp [Matrix.mul_diagonal]
  have hMinusB :
      q24ProjMinus * q24SpinorSingletBasis =
        q24SpinorSingletBasis * Matrix.diagonal ![(0 : ℂ), 1, 1] := by
    unfold q24ProjMinus
    rw [Matrix.smul_mul, Matrix.sub_mul, Matrix.one_mul, hZB]
    ext x j
    fin_cases j
    · simp [Matrix.mul_diagonal]
    · simp [Matrix.mul_diagonal]; ring
    · simp [Matrix.mul_diagonal]; ring
  exact ⟨hOrth, hPlusB, hMinusB, hIntertwine⟩

private lemma q24_bosonic_vplus_nogo (B : Matrix (Fin 24) (Fin 3) ℂ)
    (hOrth : Bᴴ * B = 1) (hPlus : q24ProjPlus * B = B) :
    Matrix.trace (Bᴴ * q24AntipodalZ * B) = 3 ∧
    q24LeftRep q24NegOne * B ≠ B * rho1Plus2s q24NegOne := by
  have hZB : q24AntipodalZ * B = B := by
    ext x j
    have hEntry := congrFun (congrFun hPlus x) j
    simp only [q24ProjPlus, Matrix.smul_mul, Matrix.add_mul, Matrix.one_mul,
      Matrix.smul_apply, Matrix.add_apply, smul_eq_mul] at hEntry
    linear_combination 2 * hEntry
  have hTr3 : Matrix.trace (Bᴴ * q24AntipodalZ * B) = 3 := by
    rw [Matrix.mul_assoc, hZB, hOrth]
    simp [Matrix.trace]
  have hNoIntertwine : q24LeftRep q24NegOne * B ≠ B * rho1Plus2s q24NegOne := by
    intro hInt
    have hConj : Bᴴ * q24AntipodalZ * B = rho1Plus2s q24NegOne := by
      calc
        Bᴴ * q24AntipodalZ * B = Bᴴ * (q24LeftRep q24NegOne * B) := by
          rw [Matrix.mul_assoc]; rfl
        _ = Bᴴ * (B * rho1Plus2s q24NegOne) := by rw [hInt]
        _ = (Bᴴ * B) * rho1Plus2s q24NegOne := by rw [Matrix.mul_assoc]
        _ = rho1Plus2s q24NegOne := by rw [hOrth, Matrix.one_mul]
    have hTrEq : (3 : ℂ) = -1 := by
      calc
        (3 : ℂ) = Matrix.trace (Bᴴ * q24AntipodalZ * B) := hTr3.symm
        _ = Matrix.trace (rho1Plus2s q24NegOne) := by rw [hConj]
        _ = -1 := rho1Plus2s_props.2.2.2.2.2
    norm_num at hTrEq
  exact ⟨hTr3, hNoIntertwine⟩

/--
Scope: Constructs the `24`-element Hurwitz quaternion group `Q₂₄ ≅ 2T = SL(2, 3)` on the vertices
of the 24-cell (`q24Vert`), proves exact unit norm, injectivity, closed Hamilton multiplication,
associativity, central antipodal negation `q24NegOne`, and explicit `SL(2, 3)` generator relations
`gS² = -1`, `gT³ = +1`, `(gS gT)³ = -1` generating all `24` elements, proves the orthogonal
`12 + 12` antipodal split `ℂ[Q₂₄] = V_+ ⊕ V_-` of the unitary left-regular representation
`q24LeftRep`, exhibits the explicit `24 × 3` orthonormal basis `q24SpinorSingletBasis`
(`Bᴴ B = I₃`) placing the singlet inside `V_+` and the faithful spinor doublet inside `V_-`,
intertwining `q24LeftRep g * B = B * rho1Plus2s g` across all `24` elements with unitary faithful
`det = 1` representation `rho1Plus2s` satisfying `rho1Plus2s (-1) = diag(1, -1, -1)` and
`Tr(rho1Plus2s (-1)) = -1`, and proves the bosonic `V_+` trace obstruction (`+3 ≠ -1`) as an
explicit no-go theorem for every orthonormal `24 × 3` frame `B` in `V_+` (`q24ProjPlus * B = B`).

Does not prove: Unitary alignment of the `ℤ₃`-twisted doublets `2_0, 2_2` to specific modular-form
bases or dynamical selection of antipodal orbifold boundary conditions.
-/
theorem thm_ousw_q24_regular_rep_antipodal_split_and_spinor_doublet_plus_singlet_embedding :
    -- (1) Exact Q₂₄ = 2T = SL(2, 3) Hurwitz quaternion group and generator presentation
    (Function.Injective q24Vert ∧
     (∀ g : Fin 24, (∑ μ : Fin 4, q24Vert g μ ^ 2) = 1) ∧
     (∀ a b : Fin 24, qMul (q24Vert a) (q24Vert b) = q24Vert (q24Mul a b)) ∧
     (∀ a b c : Fin 24, q24Mul (q24Mul a b) c = q24Mul a (q24Mul b c)) ∧
     (∀ a : Fin 24, q24Mul q24One a = a ∧ q24Mul a q24One = a) ∧
     (∀ a : Fin 24, q24Mul (q24Inv a) a = q24One ∧ q24Mul a (q24Inv a) = q24One) ∧
     (∀ a : Fin 24, q24Mul q24NegOne a = q24Mul a q24NegOne) ∧
     q24Mul q24NegOne q24NegOne = q24One ∧
     q24NegOne ≠ q24One ∧
     (∀ a : Fin 24, ∀ μ : Fin 4, q24Vert (q24Mul q24NegOne a) μ = -q24Vert a μ) ∧
     q24Mul q24GenS q24GenS = q24NegOne ∧
     q24Mul (q24Mul q24GenT q24GenT) q24GenT = q24One ∧
     q24Mul (q24Mul (q24Mul q24GenS q24GenT) (q24Mul q24GenS q24GenT)) (q24Mul q24GenS q24GenT) =
       q24NegOne ∧
     (∀ g : Fin 24, q24EvalWord (q24Word g) = g)) ∧
    -- (2) Exact 24 × 24 left-regular representation and 12 + 12 antipodal split V_+ ⊕ V_-
    ((∀ g h : Fin 24, q24LeftRep (q24Mul g h) = q24LeftRep g * q24LeftRep h) ∧
     (∀ g : Fin 24, (q24LeftRep g)ᴴ * q24LeftRep g = 1) ∧
     q24AntipodalZ * q24AntipodalZ = 1 ∧
     (∀ g : Fin 24, q24AntipodalZ * q24LeftRep g = q24LeftRep g * q24AntipodalZ) ∧
     q24ProjPlusᴴ = q24ProjPlus ∧
     q24ProjMinusᴴ = q24ProjMinus ∧
     q24ProjPlus * q24ProjPlus = q24ProjPlus ∧
     q24ProjMinus * q24ProjMinus = q24ProjMinus ∧
     q24ProjPlus * q24ProjMinus = 0 ∧
     q24ProjPlus + q24ProjMinus = 1 ∧
     Matrix.trace q24ProjPlus = 12 ∧
     Matrix.trace q24ProjMinus = 12) ∧
    -- (3) Explicit 24 × 3 orthonormal 1 ⊕ 2_s embedding, 2T-invariance, Tr(ρ(-1)) = -1, and bosonic V_+ no-go
    (q24SpinorSingletBasisᴴ * q24SpinorSingletBasis = 1 ∧
     q24ProjPlus * q24SpinorSingletBasis = q24SpinorSingletBasis * Matrix.diagonal ![(1 : ℂ), 0, 0] ∧
     q24ProjMinus * q24SpinorSingletBasis = q24SpinorSingletBasis * Matrix.diagonal ![(0 : ℂ), 1, 1] ∧
     (∀ g : Fin 24, q24LeftRep g * q24SpinorSingletBasis = q24SpinorSingletBasis * rho1Plus2s g) ∧
     (∀ g h : Fin 24, rho1Plus2s (q24Mul g h) = rho1Plus2s g * rho1Plus2s h) ∧
     (∀ g : Fin 24, (rho1Plus2s g)ᴴ * rho1Plus2s g = 1) ∧
     (∀ g : Fin 24, Matrix.det (rho1Plus2s g) = 1) ∧
     Function.Injective rho1Plus2s ∧
     rho1Plus2s q24NegOne = Matrix.diagonal ![1, -1, -1] ∧
     Matrix.trace (rho1Plus2s q24NegOne) = -1 ∧
     (3 : ℂ) ≠ Matrix.trace (rho1Plus2s q24NegOne) ∧
     (∀ B : Matrix (Fin 24) (Fin 3) ℂ,
        Bᴴ * B = 1 →
        q24ProjPlus * B = B →
        Matrix.trace (Bᴴ * q24AntipodalZ * B) = 3 ∧
        q24LeftRep q24NegOne * B ≠ B * rho1Plus2s q24NegOne)) := by
  have hTrNe : (3 : ℂ) ≠ Matrix.trace (rho1Plus2s q24NegOne) := by
    rw [rho1Plus2s_props.2.2.2.2.2]
    norm_num
  exact ⟨⟨q24Vert_injective, q24Vert_unit_norm, qMul_q24Vert,
      q24_group_and_sl23_laws.1, q24_group_and_sl23_laws.2.1,
      q24_group_and_sl23_laws.2.2.1, q24_group_and_sl23_laws.2.2.2.1,
      q24_group_and_sl23_laws.2.2.2.2.1, q24_group_and_sl23_laws.2.2.2.2.2.1,
      q24_group_and_sl23_laws.2.2.2.2.2.2.1, q24_group_and_sl23_laws.2.2.2.2.2.2.2.1,
      q24_group_and_sl23_laws.2.2.2.2.2.2.2.2.1, q24_group_and_sl23_laws.2.2.2.2.2.2.2.2.2.1,
      q24_group_and_sl23_laws.2.2.2.2.2.2.2.2.2.2⟩,
    ⟨q24LeftRep_and_antipodal_split.1, q24LeftRep_and_antipodal_split.2.2.1,
      q24LeftRep_and_antipodal_split.2.2.2.1, q24LeftRep_and_antipodal_split.2.2.2.2.1,
      q24LeftRep_and_antipodal_split.2.2.2.2.2.1, q24LeftRep_and_antipodal_split.2.2.2.2.2.2.1,
      q24LeftRep_and_antipodal_split.2.2.2.2.2.2.2.1, q24LeftRep_and_antipodal_split.2.2.2.2.2.2.2.2.1,
      q24LeftRep_and_antipodal_split.2.2.2.2.2.2.2.2.2.1, q24LeftRep_and_antipodal_split.2.2.2.2.2.2.2.2.2.2.1,
      q24LeftRep_and_antipodal_split.2.2.2.2.2.2.2.2.2.2.2.1, q24LeftRep_and_antipodal_split.2.2.2.2.2.2.2.2.2.2.2.2⟩,
    ⟨q24SpinorSingletBasis_orthonormal_and_intertwining.1,
      q24SpinorSingletBasis_orthonormal_and_intertwining.2.1,
      q24SpinorSingletBasis_orthonormal_and_intertwining.2.2.1,
      q24SpinorSingletBasis_orthonormal_and_intertwining.2.2.2,
      rho1Plus2s_props.1, rho1Plus2s_props.2.1, rho1Plus2s_props.2.2.1,
      rho1Plus2s_props.2.2.2.1, rho1Plus2s_props.2.2.2.2.1, rho1Plus2s_props.2.2.2.2.2,
      hTrNe, q24_bosonic_vplus_nogo⟩⟩

/-! ## Section 3: Exact Continuum Warped `AdS₅` `D₄` Gauge Action, Cell-Integral vs Midpoint Inequality, Locked-Slice Sum Rule, and IR vs UV Control -/

/-- Warped `AdS₅` volume element `√g = a⁴` for `ds² = dy_proper² + a(y_proper)² δ_{μν} dx^μ dx^ν`. -/
def ads5DetSqrt (a : ℝ) : ℝ :=
  a ^ 4

/-- Continuum 4D Yang-Mills warped metric prefactor `√g g^{μρ} g^{νσ} = a⁴ (a⁻²)²`. -/
def ads5Metric4DWeight (a : ℝ) : ℝ :=
  ads5DetSqrt a * (a ^ (-2 : ℤ)) ^ 2

/-- Continuum 5D mixed Yang-Mills warped metric prefactor `√g g^{μρ} g^{55} = a⁴ (a⁻²) · 1`. -/
def ads5Metric5DWeight (a : ℝ) : ℝ :=
  ads5DetSqrt a * (a ^ (-2 : ℤ)) * 1

/-- Warped continuum 5D Yang-Mills slice action density with local warp factor `a > 0`. -/
def warpedContinuumSliceAction5D (vSite γ g₅Sq a : ℝ) (F : Matrix (Fin 4) (Fin 4) ℝ)
    (E₅ : Fin 4 → ℝ) : ℝ :=
  (vSite / (2 * γ * g₅Sq)) *
    (ads5Metric4DWeight a * fieldStrengthSq4D F + ads5Metric5DWeight a * ∑ μ : Fin 4, (E₅ μ) ^ 2)

/-- `{3, 3, 3, 4, 3}` cell-to-cell hyperbolic geodesic step `d_cell = ln(φ²) = arcosh(3 / 2)`. -/
def dCell : ℝ :=
  Real.log (Real.goldenRatio ^ 2)

/-- IR-normalized squared `AdS₅` warp factor `a_IR(y)² = exp(2 (L₅ - 1 - y) d_cell)`
    in dimensionless cell-index coordinate `y` (`y_proper = y · d_cell`),
    satisfying `a_IR(L₅ - 1)² = 1` on the IR brane. -/
def ads5WarpIR (L₅ : ℕ) (y : ℝ) : ℝ :=
  Real.exp (2 * ((L₅ : ℝ) - 1 - y) * dCell)

/-- Midpoint interval vertical warp weight `wMid(L₅, y) = a_IR(y + 1 / 2)²` on `[y, y + 1]`
    in dimensionless cell-index coordinate `y` (`y_proper = y · d_cell`). -/
def wMid (L₅ : ℕ) (y : ℕ) : ℝ :=
  ads5WarpIR L₅ ((y : ℝ) + 1 / 2)

/-- Exact cell-averaged vertical warp weight
    `wCell(L₅, y) = ∫_y^{y+1} a_IR(t)² dt = (1 / d_cell) ∫_{y d_cell}^{(y+1) d_cell} a_IR(y_proper / d_cell)² dy_proper`. -/
def wCell (L₅ : ℕ) (y : ℕ) : ℝ :=
  (ads5WarpIR L₅ (y : ℝ) - ads5WarpIR L₅ ((y : ℝ) + 1)) / (2 * dCell)

/-- UV-normalized squared `AdS₅` warp factor `a_UV(y)² = exp(-2 y d_cell)`
    in dimensionless cell-index coordinate `y` (`y_proper = y · d_cell`),
    satisfying `a_UV(0)² = 1` on the UV brane. -/
def ads5WarpUV (y : ℝ) : ℝ :=
  Real.exp (-2 * y * dCell)

/-- UV-normalized midpoint vertical warp weight `wMidUV(y) = a_UV(y + 1 / 2)²` on `[y, y + 1]`
    in dimensionless cell-index coordinate `y` (`y_proper = y · d_cell`). -/
def wMidUV (y : ℕ) : ℝ :=
  ads5WarpUV ((y : ℝ) + 1 / 2)

/-- UV-normalized exact cell-averaged vertical warp weight
    `wCellUV(y) = ∫_y^{y+1} a_UV(t)² dt = (1 / d_cell) ∫_{y d_cell}^{(y+1) d_cell} a_UV(y_proper / d_cell)² dy_proper`. -/
def wCellUV (y : ℕ) : ℝ :=
  (ads5WarpUV (y : ℝ) - ads5WarpUV ((y : ℝ) + 1)) / (2 * dCell)

/-- Effective 4D gauge coupling squared `g_{4,eff}²(K_lock, γ, g₅²) = γ g₅² / K_lock = g₅² / L_lock`
    across `K_lock` rigidly locked 4D `D₄` slices of vertical thickness `a₅ = 1 / γ` (`L_lock = K_lock / γ`).
    At isotropic `γ = 1`, `g4EffSq K_lock 1 g₅Sq = g₅Sq / K_lock`. -/
def g4EffSq (K_lock : ℕ) (γ g₅Sq : ℝ) : ℝ :=
  γ * g₅Sq / (K_lock : ℝ)

private lemma ads5_metric_weights_and_d4_matching {a : ℝ} (ha : 0 < a) :
    ads5Metric4DWeight a = 1 ∧
    ads5Metric5DWeight a = a ^ 2 ∧
    (∀ γ g₅Sq : ℝ, 0 < γ → 0 < g₅Sq →
      ∀ F : Matrix (Fin 4) (Fin 4) ℝ, (∀ i j : Fin 4, F j i = -F i j) → ∀ E₅ : Fin 4 → ℝ,
        d4LatticeWeakAction5D (beta4DD4 γ g₅Sq) (a ^ 2 * beta5DD4 γ g₅Sq) γ F E₅ =
          warpedContinuumSliceAction5D (1 / 2) γ g₅Sq a F E₅) := by
  have hane : a ≠ 0 := ha.ne'
  have hZ : a ^ (-2 : ℤ) = (a ^ 2)⁻¹ := by
    rw [show (-2 : ℤ) = -((2 : ℕ) : ℤ) by norm_num, zpow_neg, zpow_natCast]
  have h4D : ads5Metric4DWeight a = 1 := by
    unfold ads5Metric4DWeight ads5DetSqrt
    rw [hZ]
    field_simp [hane]
  have h5D : ads5Metric5DWeight a = a ^ 2 := by
    unfold ads5Metric5DWeight ads5DetSqrt
    rw [hZ]
    field_simp [hane]
  refine ⟨h4D, h5D, ?_⟩
  intro γ g₅Sq hγ hg F hF E₅
  have hγne : γ ≠ 0 := hγ.ne'
  have hgne : g₅Sq ≠ 0 := hg.ne'
  unfold d4LatticeWeakAction5D warpedContinuumSliceAction5D beta4DD4 beta5DD4
  rw [d4PerSiteTriangleFluxSq_eq F hF, d4PerSiteRectFluxSq_eq E₅, h4D, h5D]
  field_simp [hγne, hgne]
  ring

private lemma dCell_exact_properties :
    0 < dCell ∧
    Real.exp dCell = Real.goldenRatio ^ 2 ∧
    dCell = Real.arcosh (3 / 2) ∧
    Real.sinh dCell = Real.sqrt 5 / 2 := by
  have hPhiGt1 : (1 : ℝ) < Real.goldenRatio := by
    unfold Real.goldenRatio
    have hSq5 : (2 : ℝ) < Real.sqrt 5 := by
      have : (2 : ℝ) ^ 2 < 5 := by norm_num
      have hNonneg : 0 ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
      nlinarith [Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 5)]
    linarith
  have hPhiSqGt1 : (1 : ℝ) < Real.goldenRatio ^ 2 := by nlinarith
  have hPhiSqPos : (0 : ℝ) < Real.goldenRatio ^ 2 := by linarith
  have hPos : 0 < dCell := Real.log_pos hPhiSqGt1
  have hExp : Real.exp dCell = Real.goldenRatio ^ 2 := Real.exp_log hPhiSqPos
  have hPhiSqExact : Real.goldenRatio ^ 2 = (3 + Real.sqrt 5) / 2 := by
    have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
    unfold Real.goldenRatio
    nlinarith [hSq5]
  have hArcosh : dCell = Real.arcosh (3 / 2) := by
    apply Real.exp_injective
    rw [hExp, Real.exp_arcosh (by norm_num : (1 : ℝ) ≤ 3 / 2)]
    have hRad : ((3 / 2 : ℝ) ^ 2 - 1) = 5 / 4 := by norm_num
    rw [hRad, Real.sqrt_div (by norm_num : (0 : ℝ) ≤ 5),
      show Real.sqrt 4 = 2 from by
        have : (4 : ℝ) = 2 ^ 2 := by norm_num
        rw [this, Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 2)]]
    linarith
  have hExpNeg : Real.exp (-dCell) = (3 - Real.sqrt 5) / 2 := by
    rw [Real.exp_neg, hExp, hPhiSqExact]
    have hProd : ((3 + Real.sqrt 5) / 2) * ((3 - Real.sqrt 5) / 2) = 1 := by
      have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
      nlinarith [hSq5]
    have hNe : (3 + Real.sqrt 5) / 2 ≠ 0 := by linarith
    exact inv_eq_of_mul_eq_one_right hProd
  have hSinh : Real.sinh dCell = Real.sqrt 5 / 2 := by
    rw [Real.sinh_eq, hExp, hPhiSqExact, hExpNeg]
    ring
  exact ⟨hPos, hExp, hArcosh, hSinh⟩

private lemma one_lt_sinh_div_self {x : ℝ} (hx : 0 < x) :
    1 < Real.sinh x / x := by
  let f : ℝ → ℝ := fun t => Real.sinh t - t
  have hDeriv : ∀ t : ℝ, HasDerivAt f (Real.cosh t - 1) t := by
    intro t
    have hExpP := Real.hasDerivAt_exp t
    have hExpM : HasDerivAt (fun s => Real.exp (-s)) (-Real.exp (-t)) t := by
      have hc := (Real.hasDerivAt_exp (-t)).comp t (hasDerivAt_neg t)
      have hFun : (Real.exp ∘ Neg.neg : ℝ → ℝ) = fun s => Real.exp (-s) := rfl
      rw [hFun] at hc
      convert hc using 1
      ring
    have h1 : HasDerivAt (fun s => (Real.exp s - Real.exp (-s)) / 2)
        ((Real.exp t + Real.exp (-t)) / 2) t := by
      have hSub := hExpP.sub hExpM
      have hDiv := hSub.div_const 2
      convert hDiv using 1
      ring
    have hEqF : f = fun s => (Real.exp s - Real.exp (-s)) / 2 - s := by
      ext s; simp [f, Real.sinh_eq]
    rw [hEqF, Real.cosh_eq]
    exact h1.sub (hasDerivAt_id t)
  have hCont : ContinuousOn f (Set.Ici 0) :=
    (fun t _ => (hDeriv t).continuousAt.continuousWithinAt)
  have hDerivPos : ∀ t ∈ interior (Set.Ici (0 : ℝ)), 0 < deriv f t := by
    intro t ht
    rw [interior_Ici] at ht
    rw [(hDeriv t).deriv]
    have hExpGt1 : 1 < Real.exp t := Real.one_lt_exp_iff.2 ht
    have hExpPos : 0 < Real.exp t := Real.exp_pos t
    have hSqPos : 0 < (Real.exp t - 1) ^ 2 := sq_pos_of_pos (by linarith)
    have hIdent : Real.cosh t - 1 = (Real.exp t - 1) ^ 2 / (2 * Real.exp t) := by
      rw [Real.cosh_eq, Real.exp_neg]
      have hne : Real.exp t ≠ 0 := hExpPos.ne'
      field_simp [hne]
      ring
    rw [hIdent]
    positivity
  have hMono : StrictMonoOn f (Set.Ici 0) :=
    strictMonoOn_of_deriv_pos (convex_Ici 0) hCont hDerivPos
  have hLt : f 0 < f x := hMono (le_refl (0 : ℝ)) (le_of_lt hx) hx
  have hZero : f 0 = 0 := by simp [f]
  have hSinhGt : x < Real.sinh x := by
    have : 0 < Real.sinh x - x := by simpa [f, hZero] using hLt
    linarith
  exact (one_lt_div hx).2 hSinhGt

private lemma warped_weights_ratio_antideriv_and_dichotomy :
    (∀ (L₅ : ℕ) (t : ℝ),
      HasDerivAt (fun s => -ads5WarpIR L₅ s / (2 * dCell)) (ads5WarpIR L₅ t) t) ∧
    (∀ (L₅ y : ℕ),
      (-ads5WarpIR L₅ ((y : ℝ) + 1) / (2 * dCell)) - (-ads5WarpIR L₅ (y : ℝ) / (2 * dCell)) =
        wCell L₅ y) ∧
    (∀ (L₅ y : ℕ),
      wCell L₅ y / wMid L₅ y = Real.sinh dCell / dCell ∧
      wCell L₅ y / wMid L₅ y = Real.sqrt 5 / (2 * dCell) ∧
      wMid L₅ y < wCell L₅ y) ∧
    (∀ t : ℝ,
      HasDerivAt (fun s => -ads5WarpUV s / (2 * dCell)) (ads5WarpUV t) t) ∧
    (∀ y : ℕ,
      (-ads5WarpUV ((y : ℝ) + 1) / (2 * dCell)) - (-ads5WarpUV (y : ℝ) / (2 * dCell)) =
        wCellUV y) ∧
    (∀ L₅ : ℕ, 1 ≤ L₅ → ads5WarpIR L₅ ((L₅ - 1 : ℕ) : ℝ) = 1) ∧
    ads5WarpUV 0 = 1 ∧
    (∀ (L₅ y : ℕ), 2 ≤ L₅ → y ≤ L₅ - 2 →
      1 < wMid L₅ y ∧ wMid L₅ y < wCell L₅ y) ∧
    (∀ (y : ℕ),
      wCellUV y / wMidUV y = Real.sinh dCell / dCell ∧
      wMidUV y < wCellUV y ∧
      wMidUV y < 1 ∧
      wCellUV y < 1) := by
  have hdPos : 0 < dCell := dCell_exact_properties.1
  have hdNe : dCell ≠ 0 := hdPos.ne'
  have hSinhEq : Real.sinh dCell = Real.sqrt 5 / 2 := dCell_exact_properties.2.2.2
  have hRatioGt1 : 1 < Real.sinh dCell / dCell := one_lt_sinh_div_self hdPos
  have hDeriv : ∀ (L₅ : ℕ) (t : ℝ),
      HasDerivAt (fun s => -ads5WarpIR L₅ s / (2 * dCell)) (ads5WarpIR L₅ t) t := by
    intro L₅ t
    have hLin : HasDerivAt (fun s : ℝ => 2 * ((L₅ : ℝ) - 1 - s) * dCell) (-2 * dCell) t := by
      have hSub : HasDerivAt (fun s : ℝ => (L₅ : ℝ) - 1 - s) (-1) t := by
        convert (hasDerivAt_const t ((L₅ : ℝ) - 1)).sub (hasDerivAt_id t) using 1
        · rfl
        · norm_num
      have hMul := (hSub.const_mul 2).mul_const dCell
      convert hMul using 1
      ring
    have hExp : HasDerivAt (fun s => ads5WarpIR L₅ s) (ads5WarpIR L₅ t * (-2 * dCell)) t := by
      unfold ads5WarpIR
      exact (Real.hasDerivAt_exp _).comp t hLin
    have hNegDiv := (hExp.neg).div_const (2 * dCell)
    convert hNegDiv using 1
    field_simp [hdNe]
  have hFtcIR : ∀ (L₅ y : ℕ),
      (-ads5WarpIR L₅ ((y : ℝ) + 1) / (2 * dCell)) - (-ads5WarpIR L₅ (y : ℝ) / (2 * dCell)) =
        wCell L₅ y := by
    intro L₅ y
    unfold wCell
    ring
  have hIRRatio : ∀ (L₅ y : ℕ),
      wCell L₅ y / wMid L₅ y = Real.sinh dCell / dCell ∧
      wCell L₅ y / wMid L₅ y = Real.sqrt 5 / (2 * dCell) ∧
      wMid L₅ y < wCell L₅ y := by
    intro L₅ y
    have hMidPos : 0 < wMid L₅ y := Real.exp_pos _
    have hMidNe : wMid L₅ y ≠ 0 := hMidPos.ne'
    have hLeft : ads5WarpIR L₅ (y : ℝ) = wMid L₅ y * Real.exp dCell := by
      unfold wMid ads5WarpIR
      rw [← Real.exp_add]
      congr 1; ring
    have hRight : ads5WarpIR L₅ ((y : ℝ) + 1) = wMid L₅ y * Real.exp (-dCell) := by
      unfold wMid ads5WarpIR
      rw [← Real.exp_add]
      congr 1; ring
    have hCellEq : wCell L₅ y = wMid L₅ y * (Real.sinh dCell / dCell) := by
      unfold wCell
      rw [hLeft, hRight, Real.sinh_eq]
      field_simp [hdNe]
    have hRat : wCell L₅ y / wMid L₅ y = Real.sinh dCell / dCell := by
      rw [hCellEq, mul_div_cancel_left₀ _ hMidNe]
    have hRatSqrt : wCell L₅ y / wMid L₅ y = Real.sqrt 5 / (2 * dCell) := by
      rw [hRat, hSinhEq]
      ring
    have hLt : wMid L₅ y < wCell L₅ y := by
      rw [hCellEq]
      nlinarith
    exact ⟨hRat, hRatSqrt, hLt⟩
  have hDerivUV : ∀ t : ℝ,
      HasDerivAt (fun s => -ads5WarpUV s / (2 * dCell)) (ads5WarpUV t) t := by
    intro t
    have hLin : HasDerivAt (fun s : ℝ => -2 * s * dCell) (-2 * dCell) t := by
      have hMul := ((hasDerivAt_id t).const_mul (-2 : ℝ)).mul_const dCell
      convert hMul using 1
      · rfl
      · ring
    have hExp : HasDerivAt (fun s => ads5WarpUV s) (ads5WarpUV t * (-2 * dCell)) t := by
      unfold ads5WarpUV
      exact (Real.hasDerivAt_exp _).comp t hLin
    have hNegDiv := (hExp.neg).div_const (2 * dCell)
    convert hNegDiv using 1
    field_simp [hdNe]
  have hFtcUV : ∀ y : ℕ,
      (-ads5WarpUV ((y : ℝ) + 1) / (2 * dCell)) - (-ads5WarpUV (y : ℝ) / (2 * dCell)) =
        wCellUV y := by
    intro y
    unfold wCellUV
    ring
  have hNormIR : ∀ L₅ : ℕ, 1 ≤ L₅ → ads5WarpIR L₅ ((L₅ - 1 : ℕ) : ℝ) = 1 := by
    intro L₅ hL
    unfold ads5WarpIR
    have hSub : ((L₅ - 1 : ℕ) : ℝ) = (L₅ : ℝ) - 1 := by
      rw [Nat.cast_sub hL]
      norm_num
    rw [hSub]
    have hZero : 2 * ((L₅ : ℝ) - 1 - ((L₅ : ℝ) - 1)) * dCell = 0 := by ring
    rw [hZero, Real.exp_zero]
  have hNormUV : ads5WarpUV 0 = 1 := by
    unfold ads5WarpUV
    simp
  have hIRGt1 : ∀ (L₅ y : ℕ), 2 ≤ L₅ → y ≤ L₅ - 2 →
      1 < wMid L₅ y ∧ wMid L₅ y < wCell L₅ y := by
    intro L₅ y hL hy
    have hyReal : (y : ℝ) ≤ (L₅ : ℝ) - 2 := by
      have hNat : y + 2 ≤ L₅ := by omega
      have hCast : (y : ℝ) + 2 ≤ (L₅ : ℝ) := by exact_mod_cast hNat
      linarith
    have hExpPos : 0 < 2 * ((L₅ : ℝ) - 1 - ((y : ℝ) + 1 / 2)) * dCell := by
      have hDiff : (1 / 2 : ℝ) ≤ (L₅ : ℝ) - 1 - ((y : ℝ) + 1 / 2) := by linarith
      nlinarith
    have hGt1 : 1 < wMid L₅ y := by
      unfold wMid ads5WarpIR
      exact Real.one_lt_exp_iff.2 hExpPos
    exact ⟨hGt1, (hIRRatio L₅ y).2.2⟩
  have hUV : ∀ (y : ℕ),
      wCellUV y / wMidUV y = Real.sinh dCell / dCell ∧
      wMidUV y < wCellUV y ∧
      wMidUV y < 1 ∧
      wCellUV y < 1 := by
    intro y
    have hMidPos : 0 < wMidUV y := Real.exp_pos _
    have hMidNe : wMidUV y ≠ 0 := hMidPos.ne'
    have hLeft : ads5WarpUV (y : ℝ) = wMidUV y * Real.exp dCell := by
      unfold wMidUV ads5WarpUV
      rw [← Real.exp_add]
      congr 1; ring
    have hRight : ads5WarpUV ((y : ℝ) + 1) = wMidUV y * Real.exp (-dCell) := by
      unfold wMidUV ads5WarpUV
      rw [← Real.exp_add]
      congr 1; ring
    have hCellEq : wCellUV y = wMidUV y * (Real.sinh dCell / dCell) := by
      unfold wCellUV
      rw [hLeft, hRight, Real.sinh_eq]
      field_simp [hdNe]
    have hRat : wCellUV y / wMidUV y = Real.sinh dCell / dCell := by
      rw [hCellEq, mul_div_cancel_left₀ _ hMidNe]
    have hLt : wMidUV y < wCellUV y := by
      rw [hCellEq]
      nlinarith
    have hMidLt1 : wMidUV y < 1 := by
      unfold wMidUV ads5WarpUV
      rw [Real.exp_lt_one_iff]
      have hy0 : (0 : ℝ) ≤ (y : ℝ) := Nat.cast_nonneg y
      nlinarith
    have hCellLt1 : wCellUV y < 1 := by
      have hBase : ads5WarpUV (y : ℝ) ≤ 1 := by
        unfold ads5WarpUV
        rw [Real.exp_le_one_iff]
        have hy0 : (0 : ℝ) ≤ (y : ℝ) := Nat.cast_nonneg y
        nlinarith
      have hBasePos : 0 < ads5WarpUV (y : ℝ) := Real.exp_pos _
      have hFactor : wCellUV y = ads5WarpUV (y : ℝ) * ((1 - Real.exp (-2 * dCell)) / (2 * dCell)) := by
        unfold wCellUV ads5WarpUV
        have hShift :
            Real.exp (-2 * ((y : ℝ) + 1) * dCell) =
              Real.exp (-2 * (y : ℝ) * dCell) * Real.exp (-2 * dCell) := by
          rw [← Real.exp_add]
          congr 1; ring
        rw [hShift]
        ring
      have hOneMinus : (1 - Real.exp (-2 * dCell)) / (2 * dCell) < 1 := by
        have hStep : -2 * dCell + 1 < Real.exp (-2 * dCell) :=
          Real.add_one_lt_exp (by linarith)
        rw [div_lt_one (by linarith)]
        linarith
      have hPosFac : 0 < (1 - Real.exp (-2 * dCell)) / (2 * dCell) := by
        have hExpLt1 : Real.exp (-2 * dCell) < 1 := Real.exp_lt_one_iff.2 (by linarith)
        exact div_pos (by linarith) (by linarith)
      rw [hFactor]
      nlinarith
    exact ⟨hRat, hLt, hMidLt1, hCellLt1⟩
  exact ⟨hDeriv, hFtcIR, hIRRatio, hDerivUV, hFtcUV, hNormIR, hNormUV, hIRGt1, hUV⟩

private lemma locked_slice_sum_rule :
    (∀ (K_lock : ℕ) (γ g₅Sq : ℝ),
      (∑ _y : Fin K_lock, beta4DD4 γ g₅Sq) = (K_lock : ℝ) * (3 / (γ * g₅Sq))) ∧
    (∀ (K_lock : ℕ), 0 < K_lock → ∀ (γ g₅Sq : ℝ), γ ≠ 0 →
      (∑ _y : Fin K_lock, beta4DD4 γ g₅Sq) = beta4DD4 1 (g4EffSq K_lock γ g₅Sq)) ∧
    (∀ (K_lock : ℕ), 0 < K_lock → ∀ (γ g₅Sq : ℝ) (w : Fin K_lock → ℝ) (F : Matrix (Fin 4) (Fin 4) ℝ),
      γ ≠ 0 → g₅Sq ≠ 0 → (∀ i j : Fin 4, F j i = -F i j) →
      (∑ y : Fin K_lock, d4LatticeWeakAction5D (beta4DD4 γ g₅Sq) (w y * beta5DD4 γ g₅Sq) γ F 0) =
        ((1 / 2 : ℝ) / (2 * g4EffSq K_lock γ g₅Sq)) * fieldStrengthSq4D F) ∧
    (∀ (K_lock : ℕ) (g₅Sq : ℝ), g4EffSq K_lock 1 g₅Sq = g₅Sq / (K_lock : ℝ)) ∧
    (∀ (m K_lock : ℕ), 0 < m → ∀ (γ g₅Sq : ℝ),
      g4EffSq (m * K_lock) ((m : ℝ) * γ) g₅Sq = g4EffSq K_lock γ g₅Sq) ∧
    (∀ (γ g₅Sq : ℝ), γ ≠ 0 → g₅Sq ≠ 0 → g4EffSq 5 γ g₅Sq / g4EffSq 4 γ g₅Sq = 4 / 5) ∧
    (∀ (γ g₅Sq : ℝ), 0 < γ → 0 < g₅Sq → g4EffSq 5 γ g₅Sq < g4EffSq 4 γ g₅Sq) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro K_lock γ g₅Sq
    simp [beta4DD4]
  · intro K_lock hK γ g₅Sq hγ
    have hKne : (K_lock : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.ne_of_gt hK)
    by_cases hg : g₅Sq = 0
    · subst hg
      simp [beta4DD4, g4EffSq]
    · simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul,
        beta4DD4, g4EffSq]
      field_simp [hKne, hγ, hg]
  · intro K_lock hK γ g₅Sq w F hγ hg hF
    have hKne : (K_lock : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.ne_of_gt hK)
    have hEach : ∀ y : Fin K_lock,
        d4LatticeWeakAction5D (beta4DD4 γ g₅Sq) (w y * beta5DD4 γ g₅Sq) γ F 0 =
          (beta4DD4 γ g₅Sq / 12) * fieldStrengthSq4D F := by
      intro y
      unfold d4LatticeWeakAction5D
      rw [d4PerSiteTriangleFluxSq_eq F hF, d4PerSiteRectFluxSq_eq 0]
      simp
    simp_rw [hEach]
    simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul,
      beta4DD4, g4EffSq]
    field_simp [hKne, hγ, hg]
    ring
  · intro K_lock g₅Sq
    unfold g4EffSq
    ring
  · intro m K_lock hm γ g₅Sq
    have hmne : (m : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.ne_of_gt hm)
    unfold g4EffSq
    push_cast
    by_cases hK : (K_lock : ℝ) = 0
    · simp [hK]
    · field_simp [hmne, hK]
  · intro γ g₅Sq hγ hg
    unfold g4EffSq
    field_simp [hγ, hg]
    norm_num
  · intro γ g₅Sq hγ hg
    unfold g4EffSq
    have hPos : 0 < γ * g₅Sq := mul_pos hγ hg
    have h4 : (0 : ℝ) < (4 : ℕ) := by norm_num
    have h45 : ((4 : ℕ) : ℝ) < ((5 : ℕ) : ℝ) := by norm_num
    exact div_lt_div_of_pos_left hPos h4 h45

/--
Scope: Formalizes the exact warped `AdS₅` continuum Yang-Mills metric weights
(`√g g^{μρ} g^{νσ} = 1`, `√g g^{μρ} g^{55} = a²`) and their exact matching to the `D₄` lattice
weak-coupling action `d4LatticeWeakAction5D`, proves the exact cell-step identities
`d_cell = ln(φ²) = arcosh(3 / 2)` and `sinh(d_cell) = √5 / 2`, proves that `wCell` is the exact
definite cell integral of `a_IR(t)²` evaluated via its antiderivative (and likewise `wCellUV` for
`a_UV(t)²`, together with both IR and UV brane normalizations) with exact ratio
`wCell / wMid = sinh(d_cell) / d_cell = √5 / (2 d_cell)`, proves `1 < sinh(x) / x` for every
`x > 0` (forcing `wMid < wCell` on every link interval), proves the exact `K_lock`-slice
locked-column 4D effective coupling sum rule
`∑ beta4DD4 γ g₅² = K_lock * (3 / (γ g₅²)) = beta4DD4 1 (g4EffSq K_lock γ g₅²)` with
`g4EffSq K_lock γ g₅² = γ g₅² / K_lock = g₅² / L_lock`, proves the action-level locked-column sum
rule for arbitrary vertical warp weights `w` at `E₅ = 0`, proves isotropic specialization
`g4EffSq K_lock 1 g₅² = g₅² / K_lock`, exact refinement invariance under
`(K_lock, γ) ↦ (m K_lock, m γ)`, and fixed-`γ` ratio `g4EffSq 5 γ g₅² / g4EffSq 4 γ g₅² = 4 / 5`,
and proves the strict IR-normalized (`> 1`) versus UV-normalized (`< 1`) vertical warp dichotomy
across both midpoint and cell-integral schemes.

Does not prove: Non-perturbative `SU(3)` lattice Monte Carlo critical couplings
(`g_{5,c,IR}²`, `g_{5,c,bulk}²`, `γ_IR`), Creutz string-tension extraction, or an un-coarse-grained
exponentially branching 5D hyperbolic gauge graph with `N₄(y) ~ a(y)⁴`.
-/
theorem thm_ousw_warped_ads5_d4_conformal_action_locked_slice_sum_rule_and_uv_control :
    -- (1) Exact continuum warped AdS₅ metric weights and D₄ lattice action matching
    ((∀ a : ℝ, 0 < a →
        ads5Metric4DWeight a = 1 ∧
        ads5Metric5DWeight a = a ^ 2 ∧
        (∀ γ g₅Sq : ℝ, 0 < γ → 0 < g₅Sq →
          ∀ F : Matrix (Fin 4) (Fin 4) ℝ, (∀ i j : Fin 4, F j i = -F i j) → ∀ E₅ : Fin 4 → ℝ,
            d4LatticeWeakAction5D (beta4DD4 γ g₅Sq) (a ^ 2 * beta5DD4 γ g₅Sq) γ F E₅ =
              warpedContinuumSliceAction5D (1 / 2) γ g₅Sq a F E₅))) ∧
    -- (2) Exact d_cell identities, 1 < sinh x / x, IR/UV antiderivatives, definite cell integrals, brane normalizations, and cell-vs-midpoint law
    (0 < dCell ∧
     Real.exp dCell = Real.goldenRatio ^ 2 ∧
     dCell = Real.arcosh (3 / 2) ∧
     Real.sinh dCell = Real.sqrt 5 / 2 ∧
     (∀ x : ℝ, 0 < x → 1 < Real.sinh x / x) ∧
     (∀ (L₅ : ℕ) (t : ℝ),
        HasDerivAt (fun s => -ads5WarpIR L₅ s / (2 * dCell)) (ads5WarpIR L₅ t) t) ∧
     (∀ (L₅ y : ℕ),
        (-ads5WarpIR L₅ ((y : ℝ) + 1) / (2 * dCell)) - (-ads5WarpIR L₅ (y : ℝ) / (2 * dCell)) =
          wCell L₅ y) ∧
     (∀ (L₅ y : ℕ),
        wCell L₅ y / wMid L₅ y = Real.sinh dCell / dCell ∧
        wCell L₅ y / wMid L₅ y = Real.sqrt 5 / (2 * dCell) ∧
        wMid L₅ y < wCell L₅ y) ∧
     (∀ t : ℝ,
        HasDerivAt (fun s => -ads5WarpUV s / (2 * dCell)) (ads5WarpUV t) t) ∧
     (∀ y : ℕ,
        (-ads5WarpUV ((y : ℝ) + 1) / (2 * dCell)) - (-ads5WarpUV (y : ℝ) / (2 * dCell)) =
          wCellUV y) ∧
     (∀ L₅ : ℕ, 1 ≤ L₅ → ads5WarpIR L₅ ((L₅ - 1 : ℕ) : ℝ) = 1) ∧
     ads5WarpUV 0 = 1) ∧
    -- (3) Locked-slice 4D effective coupling and action-level sum rule plus IR vs UV normalization dichotomy
    ((∀ (K_lock : ℕ) (γ g₅Sq : ℝ),
        (∑ _y : Fin K_lock, beta4DD4 γ g₅Sq) = (K_lock : ℝ) * (3 / (γ * g₅Sq))) ∧
     (∀ (K_lock : ℕ), 0 < K_lock → ∀ (γ g₅Sq : ℝ), γ ≠ 0 →
        (∑ _y : Fin K_lock, beta4DD4 γ g₅Sq) = beta4DD4 1 (g4EffSq K_lock γ g₅Sq)) ∧
     (∀ (K_lock : ℕ), 0 < K_lock → ∀ (γ g₅Sq : ℝ) (w : Fin K_lock → ℝ) (F : Matrix (Fin 4) (Fin 4) ℝ),
        γ ≠ 0 → g₅Sq ≠ 0 → (∀ i j : Fin 4, F j i = -F i j) →
        (∑ y : Fin K_lock, d4LatticeWeakAction5D (beta4DD4 γ g₅Sq) (w y * beta5DD4 γ g₅Sq) γ F 0) =
          ((1 / 2 : ℝ) / (2 * g4EffSq K_lock γ g₅Sq)) * fieldStrengthSq4D F) ∧
     (∀ (K_lock : ℕ) (g₅Sq : ℝ), g4EffSq K_lock 1 g₅Sq = g₅Sq / (K_lock : ℝ)) ∧
     (∀ (m K_lock : ℕ), 0 < m → ∀ (γ g₅Sq : ℝ),
        g4EffSq (m * K_lock) ((m : ℝ) * γ) g₅Sq = g4EffSq K_lock γ g₅Sq) ∧
     (∀ (γ g₅Sq : ℝ), γ ≠ 0 → g₅Sq ≠ 0 → g4EffSq 5 γ g₅Sq / g4EffSq 4 γ g₅Sq = 4 / 5) ∧
     (∀ (γ g₅Sq : ℝ), 0 < γ → 0 < g₅Sq → g4EffSq 5 γ g₅Sq < g4EffSq 4 γ g₅Sq) ∧
     (∀ (L₅ y : ℕ), 2 ≤ L₅ → y ≤ L₅ - 2 →
        1 < wMid L₅ y ∧ wMid L₅ y < wCell L₅ y) ∧
     (∀ (y : ℕ),
        wCellUV y / wMidUV y = Real.sinh dCell / dCell ∧
        wMidUV y < wCellUV y ∧
        wMidUV y < 1 ∧
        wCellUV y < 1)) := by
  exact ⟨fun a ha => ads5_metric_weights_and_d4_matching ha,
    ⟨dCell_exact_properties.1, dCell_exact_properties.2.1, dCell_exact_properties.2.2.1,
      dCell_exact_properties.2.2.2, fun _ hx => one_lt_sinh_div_self hx,
      warped_weights_ratio_antideriv_and_dichotomy.1,
      warped_weights_ratio_antideriv_and_dichotomy.2.1,
      warped_weights_ratio_antideriv_and_dichotomy.2.2.1,
      warped_weights_ratio_antideriv_and_dichotomy.2.2.2.1,
      warped_weights_ratio_antideriv_and_dichotomy.2.2.2.2.1,
      warped_weights_ratio_antideriv_and_dichotomy.2.2.2.2.2.1,
      warped_weights_ratio_antideriv_and_dichotomy.2.2.2.2.2.2.1⟩,
    ⟨locked_slice_sum_rule.1, locked_slice_sum_rule.2.1, locked_slice_sum_rule.2.2.1,
      locked_slice_sum_rule.2.2.2.1, locked_slice_sum_rule.2.2.2.2.1,
      locked_slice_sum_rule.2.2.2.2.2.1, locked_slice_sum_rule.2.2.2.2.2.2,
      warped_weights_ratio_antideriv_and_dichotomy.2.2.2.2.2.2.2.1,
      warped_weights_ratio_antideriv_and_dichotomy.2.2.2.2.2.2.2.2⟩⟩

end OrthoplexU1XSeesawQ24SpinorAndWarpedAdS5Gauge
end Vibe

end
end
