module

public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
public import Vibe.Base.RealAnalysis
public import Vibe.ChiralWalkAndCurvedHorizon
public import Vibe.CuspGrowth
public import Vibe.PlanckLengthMeshRatio

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Discrete Unitary-Walk Induced Gravity and Curved-Horizon Entropy Closure

Scope: Exact chordal-versus-quasienergy operator identities and fourth-order UV softening brackets, exact three-way propagator ordering cot(E/2)/(2 E) < 1/E^2 < 1/(4 sin^2(E/2)) on (0, pi], exact Floquet-Matsubara sign-reversal threshold across r = 11/12 and 44/45, exact Gibbs ternary filling-entropy ceiling H(rho_+, rho_-, rho_0) <= ln 3 bridged to Bekenstein horizon ratios and hyperbolic Page saturation, exact three-handle reconciliation of (s_link, m_0, kappa_R), and exact {3,4,3,4} warp-hierarchy exponent lock k_Lambda = 4 k_EW with Foata horizon-slope separation and underdetermination.
Does not prove: 4D Brillouin-zone numerical quadrature inside Lean, finite-size many-body BareBeat Hilbert-space diagonalization inside Lean, dynamical derivation of bare Regge stiffness kappa_R or overlap mass m_0 from unmodified bare U, derivation of a unique integer k_EW = 20 from bare U without a stabilization mechanism, or all-orders non-perturbative 4D quantum-gravity renormalization of G_eff.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.Base.RealAnalysis`,
`Vibe.CuspGrowth`, `Vibe.PlanckLengthMeshRatio`, and `Vibe.ChiralWalkAndCurvedHorizon`
with six machine-checked headline theorems:

1. `Vibe.WalkInducedGravityAndHorizonEntropy.thm_wig_chordal_vs_quasienergy_operator_and_taylor_bracket`:
   Proves `4 sin²(E/2) = 2 - 2 cos E`, the global 4th-order UV-softening bracket
   `E² - E⁴ / 12 ≤ 4 sin²(E/2) ≤ E² - E⁴ / 12 + E⁶ / 360`, strict Brillouin-zone ordering
   `0 < 4 sin²(E/2) < E²`, and the strict Floquet-Matsubara propagator excess lower bound
   `1 / 12 - E² / 360 < 1 / (4 sin²(E/2)) - 1 / E²` for all `0 < E ≤ π`.
2. `Vibe.WalkInducedGravityAndHorizonEntropy.thm_wig_cotangent_derivative_ordering_and_floquet_positivity`:
   Proves the strict three-way propagator ordering
   `cos(E/2) / (2 E sin(E/2)) < 1 / E² < 1 / (4 sin²(E/2))` across the entire Brillouin zone
   `0 < E ≤ π`, showing that phase-coupled Floquet derivatives suppress UV weight even below `1 / E²`
   and vanish identically at the doubler boundary `E = π`.
3. `Vibe.WalkInducedGravityAndHorizonEntropy.thm_wig_matsubara_sign_flip_boundary_and_excess_threshold`:
   Bridges `Vibe.PlanckLengthMeshRatio` to prove the exact `SM + 3 ν_R` (`11 / 12`) and minimal SM
   (`44 / 45`) sign-flip boundaries and the exact Matsubara-alias sign-reversal theorem showing how
   adding the `n ≠ 0` discrete-time Floquet excess `δr = r_chord - r_{E²}` reverses `G_ind < 0` to
   `G_ind > 0` with exact linear gain `48 δr` (`SM + 3 ν_R`) and `45 δr` (minimal SM).
4. `Vibe.WalkInducedGravityAndHorizonEntropy.thm_wig_ternary_filling_entropy_ceiling_and_page_saturation`:
   Proves via Gibbs' inequality that the ternary filling entropy satisfies
   `0 ≤ H(ρ_+, ρ_-, ρ_0) ≤ ln 3` for every probability triple, hits exact saturation `ln 3` at
   balanced filling `(1/3, 1/3, 1/3)` and `0` at neutral vacuum `(0, 0, 1)`, bounds `ℓ_P / a`
   from below via `plmHorizonRatio`, and bridges hyperbolic `{3,4,3,4}` Page-deficit suppression.
5. `Vibe.WalkInducedGravityAndHorizonEntropy.thm_wig_three_handle_planck_ratio_reconciliation`:
   Proves exact closed-form equivalences and trade-off laws for the three-route closure identity
   `(σ s) / (4 π) = κ_R + (N_eff / 12) I₀` across the filling handle `s`, the overlap-mass
   species handle `N_eff(m₀)`, and the bare Regge stiffness handle `κ_R`, including the exact sign
   criterion `κ_R > 0 ↔ N_eff < plmMatchedNeff σ s_max I₀`.
6. `Vibe.WalkInducedGravityAndHorizonEntropy.thm_wig_3434_warp_hierarchy_and_foata_slope_separation`:
   Bridges `Vibe.PlanckLengthMeshRatio` and `Vibe.CuspGrowth` to prove the exact `{3,4,3,4}`
   seesaw-to-`Λ` exponent lock `(λ⁻¹^k)^8 = (λ⁻¹^(4 k))²` (specifically `(λ⁻¹^20)^8 = λ⁻¹^160`),
   exact warp-vs-Foata dominance `18 < 18.28 < 19 < 33 < λ² = 17 + 12 √2` forcing
   `ln(λ²) / ln(18.28) > 1`, and exact underdetermination of single-equation horizon matching
   `c b^{k_hor} = λ^{2 k_Λ}` across all real `k_Λ`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace WalkInducedGravityAndHorizonEntropy

/-! ## Section 1: Exact Chordal vs Quasienergy Operator Identities & UV Softening Bracket -/

/-- Exact chordal squared kinetic eigenvalue `ω_chord²(E) = 4 sin²(E / 2)` of `D_ov† D_ov / m₀²`. -/
noncomputable def wigChordSq (E : ℝ) : ℝ :=
  4 * Real.sin (E / 2) ^ 2

/-- Headline Theorem 1: Exact algebraic identity `4 sin²(E / 2) = 2 - 2 cos E`, global 4th-order
    UV-softening bracket `E² - E⁴ / 12 ≤ 4 sin²(E / 2) ≤ E² - E⁴ / 12 + E⁶ / 360`, strict
    Brillouin-zone ordering `0 < 4 sin²(E / 2) < E²`, and exact Floquet-Matsubara propagator
    excess lower bound `1 / 12 - E² / 360 < 1 / (4 sin²(E / 2)) - 1 / E²` for all `0 < E ≤ π`. -/
theorem thm_wig_chordal_vs_quasienergy_operator_and_taylor_bracket :
    (∀ E : ℝ, wigChordSq E = 2 - 2 * Real.cos E) ∧
    (∀ E : ℝ,
      E ^ 2 - E ^ 4 / 12 ≤ wigChordSq E ∧
      wigChordSq E ≤ E ^ 2 - E ^ 4 / 12 + E ^ 6 / 360) ∧
    (∀ E : ℝ, 0 < E → E ≤ Real.pi →
      0 < wigChordSq E ∧
      wigChordSq E < E ^ 2 ∧
      1 / E ^ 2 < 1 / wigChordSq E ∧
      1 / 12 - E ^ 2 / 360 < 1 / wigChordSq E - 1 / E ^ 2) := by
  have hEq : ∀ E : ℝ, wigChordSq E = 2 - 2 * Real.cos E := by
    intro E
    unfold wigChordSq
    have h := Vibe.Base.RealAnalysis.two_sin_sq_half E
    linarith
  have hBracket : ∀ E : ℝ,
      E ^ 2 - E ^ 4 / 12 ≤ wigChordSq E ∧
      wigChordSq E ≤ E ^ 2 - E ^ 4 / 12 + E ^ 6 / 360 := by
    intro E
    rw [hEq E]
    obtain ⟨hLo, hHi⟩ := Vibe.Base.RealAnalysis.one_sub_cos_taylor4_bounds E
    exact ⟨by linarith, by linarith⟩
  refine ⟨hEq, hBracket, ?_⟩
  intro E hEpos hEpi
  have hPiLt : Real.pi < 3.15 := Real.pi_lt_d2
  have hELt : E < 3.15 := lt_of_le_of_lt hEpi hPiLt
  have hE2Pos : 0 < E ^ 2 := by positivity
  have hE2Lt10 : E ^ 2 < 10 := by nlinarith
  have hE4Pos : 0 < E ^ 4 := by positivity
  obtain ⟨hLo, hHi⟩ := hBracket E
  have hChordPos : 0 < wigChordSq E := by
    have hFac : E ^ 2 - E ^ 4 / 12 = E ^ 2 * (12 - E ^ 2) / 12 := by ring
    have h12 : 0 < 12 - E ^ 2 := by linarith
    have hLowPos : 0 < E ^ 2 * (12 - E ^ 2) / 12 := by positivity
    linarith
  have hChordLt : wigChordSq E < E ^ 2 := by
    have hDiff : E ^ 4 / 12 - E ^ 6 / 360 = E ^ 4 * (30 - E ^ 2) / 360 := by ring
    have h30 : 0 < 30 - E ^ 2 := by linarith
    have hPos : 0 < E ^ 4 * (30 - E ^ 2) / 360 := by positivity
    linarith
  have hInvLt : 1 / E ^ 2 < 1 / wigChordSq E := by
    rw [div_lt_div_iff₀ hE2Pos hChordPos]
    linarith
  have hExcess : 1 / 12 - E ^ 2 / 360 < 1 / wigChordSq E - 1 / E ^ 2 := by
    have hGap : E ^ 4 * (1 / 12 - E ^ 2 / 360) ≤ E ^ 2 - wigChordSq E := by linarith
    have hCoeffPos : 0 < 1 / 12 - E ^ 2 / 360 := by linarith
    have hDenPos : 0 < E ^ 2 * wigChordSq E := mul_pos hE2Pos hChordPos
    have hDenLt : E ^ 2 * wigChordSq E < E ^ 4 := by
      have hMul := mul_lt_mul_of_pos_left hChordLt hE2Pos
      linarith [show E ^ 2 * E ^ 2 = E ^ 4 by ring]
    have hMulStrict :
        (1 / 12 - E ^ 2 / 360) * (E ^ 2 * wigChordSq E) <
          (1 / 12 - E ^ 2 / 360) * E ^ 4 :=
      mul_lt_mul_of_pos_left hDenLt hCoeffPos
    have hNumStrict :
        (1 / 12 - E ^ 2 / 360) * (E ^ 2 * wigChordSq E) < E ^ 2 - wigChordSq E := by
      linarith
    have hDiffEq : 1 / wigChordSq E - 1 / E ^ 2 = (E ^ 2 - wigChordSq E) / (E ^ 2 * wigChordSq E) := by
      field_simp [ne_of_gt hChordPos, ne_of_gt hE2Pos]
    rw [hDiffEq, lt_div_iff₀ hDenPos]
    exact hNumStrict
  exact ⟨hChordPos, hChordLt, hInvLt, hExcess⟩

/-! ## Section 2: Exact Three-Way Propagator Ordering (`cot(E/2)/(2E) < 1/E² < 1/(4 sin²(E/2))`) -/

/-- Exact Floquet phase-derivative propagator `∂/∂(E²) ln(4 sin²(E/2)) = cos(E/2) / (2 E sin(E/2))`. -/
noncomputable def wigCotProp (E : ℝ) : ℝ :=
  Real.cos (E / 2) / (2 * E * Real.sin (E / 2))

/-- Headline Theorem 2: Exact strict three-way propagator ordering
    `0 ≤ cos(E / 2) / (2 E sin(E / 2)) < 1 / E² < 1 / (4 sin²(E / 2))` for every `0 < E ≤ π`,
    with exact zone-boundary vanishing `wigCotProp π = 0`, proving that phase-coupled Floquet
    derivatives suppress UV weight strictly below even the `n = 0` quasienergy propagator `1 / E²`. -/
theorem thm_wig_cotangent_derivative_ordering_and_floquet_positivity :
    (∀ E : ℝ, 0 < E → E ≤ Real.pi →
      0 < Real.sin (E / 2) ∧
      0 ≤ wigCotProp E ∧
      wigCotProp E < 1 / E ^ 2 ∧
      1 / E ^ 2 < 1 / wigChordSq E) ∧
    (wigCotProp Real.pi = 0 ∧ 1 / Real.pi ^ 2 < 1 / wigChordSq Real.pi) := by
  have hMain : ∀ E : ℝ, 0 < E → E ≤ Real.pi →
      0 < Real.sin (E / 2) ∧
      0 ≤ wigCotProp E ∧
      wigCotProp E < 1 / E ^ 2 ∧
      1 / E ^ 2 < 1 / wigChordSq E := by
    intro E hEpos hEpi
    set x : ℝ := E / 2 with hxDef
    have hxPos : 0 < x := by linarith
    have hPiLt : Real.pi < 3.15 := Real.pi_lt_d2
    have hxLeHalfPi : x ≤ Real.pi / 2 := by linarith
    have hxLt : x < 1.58 := by linarith
    have hx2Lt : x ^ 2 < 2.5 := by nlinarith
    have hx3Pos : 0 < x ^ 3 := by positivity
    have hSinGt : x - x ^ 3 / 6 < Real.sin x := Real.sin_gt_sub_cube hxPos
    have hSinPos : 0 < Real.sin x := by
      have hFac : x - x ^ 3 / 6 = x * (6 - x ^ 2) / 6 := by ring
      have h6 : 0 < 6 - x ^ 2 := by linarith
      have hPos : 0 < x * (6 - x ^ 2) / 6 := by positivity
      linarith
    have hCosNonneg : 0 ≤ Real.cos x := by
      rcases lt_or_eq_of_le hxLeHalfPi with hxLtHalfPi | hxEqHalfPi
      · exact le_of_lt (Real.cos_pos_of_mem_Ioo ⟨by linarith [Real.pi_pos], hxLtHalfPi⟩)
      · rw [hxEqHalfPi, Real.cos_pi_div_two]
    have hCotNonneg : 0 ≤ wigCotProp E := by
      unfold wigCotProp
      rw [← hxDef]
      exact div_nonneg hCosNonneg (by positivity)
    have hCosUp : Real.cos x ≤ 1 - x ^ 2 / 2 + x ^ 4 / 24 := by
      have hT := (Vibe.Base.RealAnalysis.one_sub_cos_taylor4_bounds x).1
      linarith
    have hXCosLtSin : x * Real.cos x < Real.sin x := by
      have hMul : x * Real.cos x ≤ x * (1 - x ^ 2 / 2 + x ^ 4 / 24) :=
        mul_le_mul_of_nonneg_left hCosUp (le_of_lt hxPos)
      have hRem : x * (1 - x ^ 2 / 2 + x ^ 4 / 24) < x - x ^ 3 / 6 := by
        have hDiff : (x - x ^ 3 / 6) - x * (1 - x ^ 2 / 2 + x ^ 4 / 24) =
            x ^ 3 * (8 - x ^ 2) / 24 := by ring
        have h8 : 0 < 8 - x ^ 2 := by linarith
        have hPos : 0 < x ^ 3 * (8 - x ^ 2) / 24 := by positivity
        linarith
      linarith
    have hCotLtInv : wigCotProp E < 1 / E ^ 2 := by
      unfold wigCotProp
      rw [← hxDef]
      have hDen1 : 0 < 2 * E * Real.sin x := by positivity
      have hDen2 : 0 < E ^ 2 := by positivity
      rw [div_lt_div_iff₀ hDen1 hDen2]
      have hE2x : E = 2 * x := by linarith
      rw [hE2x]
      have hLhs : Real.cos x * (2 * x) ^ 2 = 4 * x * (x * Real.cos x) := by ring
      have hRhs : 1 * (2 * (2 * x) * Real.sin x) = 4 * x * Real.sin x := by ring
      rw [hLhs, hRhs]
      exact mul_lt_mul_of_pos_left hXCosLtSin (by positivity)
    have hInvLtChord := (thm_wig_chordal_vs_quasienergy_operator_and_taylor_bracket.2.2 E hEpos hEpi).2.2.1
    exact ⟨hSinPos, hCotNonneg, hCotLtInv, hInvLtChord⟩
  refine ⟨hMain, ?_, (hMain Real.pi Real.pi_pos le_rfl).2.2.2⟩
  unfold wigCotProp
  rw [Real.cos_pi_div_two, zero_div]

/-! ## Section 3: Exact Floquet-Matsubara Sign-Flip Boundary (`r = 11/12` & `44/45`) -/

/-- Effective Sakharov species count `N_eff(r) = 4 + 48 r - 48` for `SM + 3 ν_R` (`ξ = 0`). -/
def wigSm3Neff (r : ℝ) : ℝ :=
  4 + 48 * r - 48

/-- Effective Sakharov species count `N_eff(r) = 4 + 45 r - 48` for minimal SM (`ξ = 0`). -/
def wigMinSmNeff (r : ℝ) : ℝ :=
  4 + 45 * r - 48

/-- Headline Theorem 3: Exact Sakharov `SM + 3 ν_R` (`11 / 12`) and minimal SM (`44 / 45`)
    sign-flip boundaries bridged to `Vibe.PlanckLengthMeshRatio`, together with the exact
    Floquet-Matsubara sign-reversal theorem showing that adding the positive `n ≠ 0` alias
    excess `δr = r_chord - r_{E²}` reverses negative `G_ind` to positive `G_ind` whenever
    `δr > 11 / 12 - r_{E²}`, with exact linear gain `48 δr` (`SM + 3 ν_R`) and `45 δr` (SM). -/
theorem thm_wig_matsubara_sign_flip_boundary_and_excess_threshold :
    (∀ r : ℝ,
      (0 < wigSm3Neff r ↔ 11 / 12 < r) ∧
      (wigSm3Neff r < 0 ↔ r < 11 / 12) ∧
      wigSm3Neff (11 / 12) = 0) ∧
    (∀ r : ℝ,
      (0 < wigMinSmNeff r ↔ 44 / 45 < r) ∧
      (wigMinSmNeff r < 0 ↔ r < 44 / 45) ∧
      wigMinSmNeff (44 / 45) = 0) ∧
    (∀ rE2 δr : ℝ,
      wigSm3Neff (rE2 + δr) - wigSm3Neff rE2 = 48 * δr ∧
      wigMinSmNeff (rE2 + δr) - wigMinSmNeff rE2 = 45 * δr ∧
      (rE2 < 11 / 12 → 11 / 12 - rE2 < δr →
        wigSm3Neff rE2 < 0 ∧ 0 < wigSm3Neff (rE2 + δr))) := by
  refine ⟨?_, ?_, ?_⟩
  · intro r
    have hPos := (Vibe.PlanckLengthMeshRatio.thm_plm_fermion_ratio_positivity_criterion.2.1 r).1
    unfold wigSm3Neff
    exact ⟨hPos, ⟨by intro h; linarith, by intro h; linarith⟩, by norm_num⟩
  · intro r
    have hPos := (Vibe.PlanckLengthMeshRatio.thm_plm_fermion_ratio_positivity_criterion.2.2.1 r).1
    unfold wigMinSmNeff
    exact ⟨hPos, ⟨by intro h; linarith, by intro h; linarith⟩, by norm_num⟩
  · intro rE2 δr
    unfold wigSm3Neff wigMinSmNeff
    refine ⟨by ring, by ring, ?_⟩
    intro hNeg hFlip
    exact ⟨by linarith, by linarith⟩

/-! ## Section 4: Exact Ternary Filling-Entropy Ceiling (`H ≤ ln 3`) & Hyperbolic Page Saturation -/

/-- Single-term Shannon entropy `-p ln p` (extended continuously by `0` at `p ≤ 0`). -/
noncomputable def wigEntTerm (p : ℝ) : ℝ :=
  if 0 < p then -(p * Real.log p) else 0

/-- Exact ternary filling entropy `H(ρ_+, ρ_-, ρ_0)` for fixed-density qutrit horizon states. -/
noncomputable def wigTernaryEntropy (ρp ρm ρ0 : ℝ) : ℝ :=
  wigEntTerm ρp + wigEntTerm ρm + wigEntTerm ρ0

private theorem wig_log_le_sub_one {x : ℝ} (hx : 0 < x) : Real.log x ≤ x - 1 := by
  have h := Real.add_one_le_exp (Real.log x)
  rw [Real.exp_log hx] at h
  linarith

private theorem wig_entTerm_nonneg {p : ℝ} (hp1 : p ≤ 1) : 0 ≤ wigEntTerm p := by
  unfold wigEntTerm
  by_cases hp : 0 < p
  · simp only [hp, ↓reduceIte]
    have hLogLe : Real.log p ≤ 0 := by
      have h := wig_log_le_sub_one hp
      linarith
    nlinarith
  · simp only [hp, ↓reduceIte, le_refl]

private theorem wig_entTerm_gibbs_bound {p : ℝ} (hp0 : 0 ≤ p) :
    wigEntTerm p - p * Real.log 3 ≤ 1 / 3 - p := by
  unfold wigEntTerm
  by_cases hp : 0 < p
  · simp only [hp, ↓reduceIte]
    have h3pPos : 0 < 3 * p := by positivity
    have hInvPos : 0 < (3 * p)⁻¹ := inv_pos.mpr h3pPos
    have hGibbs := wig_log_le_sub_one hInvPos
    rw [Real.log_inv, Real.log_mul (by norm_num : (3 : ℝ) ≠ 0) (ne_of_gt hp)] at hGibbs
    have hMul := mul_le_mul_of_nonneg_left hGibbs (le_of_lt hp)
    have hRhs : p * ((3 * p)⁻¹ - 1) = 1 / 3 - p := by
      field_simp [ne_of_gt hp]
    linarith
  · have hpZero : p = 0 := le_antisymm (not_lt.mp hp) hp0
    simp only [hp, ↓reduceIte, hpZero]
    norm_num

/-- Headline Theorem 4: Exact Gibbs filling-entropy ceiling `0 ≤ H(ρ_+, ρ_-, ρ_0) ≤ ln 3` for
    every ternary filling distribution, exact saturation `H(1/3, 1/3, 1/3) = ln 3` and vacuum
    vanishing `H(0, 0, 1) = 0`, induced Bekenstein lower bound on `ℓ_P / a`, and hyperbolic
    `{3,4,3,4}` Page-deficit suppression for `N_B ≥ 18 N_A`. -/
theorem thm_wig_ternary_filling_entropy_ceiling_and_page_saturation :
    (∀ ρp ρm ρ0 : ℝ, 0 ≤ ρp → 0 ≤ ρm → 0 ≤ ρ0 → ρp + ρm + ρ0 = 1 →
      0 ≤ wigTernaryEntropy ρp ρm ρ0 ∧ wigTernaryEntropy ρp ρm ρ0 ≤ Real.log 3) ∧
    (wigTernaryEntropy (1 / 3) (1 / 3) (1 / 3) = Real.log 3 ∧
      wigTernaryEntropy 0 0 1 = 0) ∧
    (∀ σ s ρp ρm ρ0 : ℝ,
      0 < σ → 0 < s → 0 ≤ ρp → 0 ≤ ρm → 0 ≤ ρ0 → ρp + ρm + ρ0 = 1 →
      s ≤ wigTernaryEntropy ρp ρm ρ0 →
      Vibe.PlanckLengthMeshRatio.plmHorizonRatio σ (Real.log 3) ≤
        Vibe.PlanckLengthMeshRatio.plmHorizonRatio σ (wigTernaryEntropy ρp ρm ρ0) ∧
      Vibe.PlanckLengthMeshRatio.plmHorizonRatio σ (wigTernaryEntropy ρp ρm ρ0) ≤
        Vibe.PlanckLengthMeshRatio.plmHorizonRatio σ s) ∧
    (∀ nA nB : ℕ, 1 ≤ nA → 18 * nA ≤ nB →
      (3 : ℝ) ^ nA / (2 * (3 : ℝ) ^ nB) ≤ 1 / (2 * (3 : ℝ) ^ (17 * nA)) ∧
      1 / (2 * (3 : ℝ) ^ (17 * nA)) < 1 / 2) := by
  have hBounds : ∀ ρp ρm ρ0 : ℝ, 0 ≤ ρp → 0 ≤ ρm → 0 ≤ ρ0 → ρp + ρm + ρ0 = 1 →
      0 ≤ wigTernaryEntropy ρp ρm ρ0 ∧ wigTernaryEntropy ρp ρm ρ0 ≤ Real.log 3 := by
    intro ρp ρm ρ0 hp hm h0 hSum
    unfold wigTernaryEntropy
    have hNonneg :
        0 ≤ wigEntTerm ρp + wigEntTerm ρm + wigEntTerm ρ0 := by
      have h1 := wig_entTerm_nonneg (by linarith : ρp ≤ 1)
      have h2 := wig_entTerm_nonneg (by linarith : ρm ≤ 1)
      have h3 := wig_entTerm_nonneg (by linarith : ρ0 ≤ 1)
      linarith
    have hUp : wigEntTerm ρp + wigEntTerm ρm + wigEntTerm ρ0 ≤ Real.log 3 := by
      have g1 := wig_entTerm_gibbs_bound hp
      have g2 := wig_entTerm_gibbs_bound hm
      have g3 := wig_entTerm_gibbs_bound h0
      have hSumLog :
          (ρp + ρm + ρ0) * Real.log 3 = Real.log 3 := by
        rw [hSum, one_mul]
      linarith
    exact ⟨hNonneg, hUp⟩
  refine ⟨hBounds, ?_, ?_, ?_⟩
  · constructor
    · unfold wigTernaryEntropy wigEntTerm
      have hPos : (0 : ℝ) < 1 / 3 := by norm_num
      simp only [hPos, ↓reduceIte]
      have hLogThird : Real.log (1 / 3 : ℝ) = -Real.log 3 := by
        rw [one_div, Real.log_inv]
      rw [hLogThird]
      ring
    · unfold wigTernaryEntropy wigEntTerm
      have hNot0 : ¬ ((0 : ℝ) < 0) := by norm_num
      have hPos1 : (0 : ℝ) < 1 := by norm_num
      simp only [hNot0, hPos1, ↓reduceIte, Real.log_one]
      ring
  · intro σ s ρp ρm ρ0 hσ hs hp hm h0 hSum hsLe
    have hHUp := (hBounds ρp ρm ρ0 hp hm h0 hSum).2
    have hHPos : 0 < wigTernaryEntropy ρp ρm ρ0 := lt_of_lt_of_le hs hsLe
    have hMono := Vibe.PlanckLengthMeshRatio.thm_plm_bekenstein_ratio_uniqueness_and_monotonicity.2.2.1
    exact ⟨hMono σ (wigTernaryEntropy ρp ρm ρ0) (Real.log 3) hσ hHPos hHUp,
      hMono σ s (wigTernaryEntropy ρp ρm ρ0) hσ hs hsLe⟩
  · intro nA nB hnA hNB
    exact Vibe.ChiralWalkAndCurvedHorizon.thm_cw_hyperbolic_page_deficit_exponential_suppression.1
      3 nA nB (by norm_num) hnA hNB

/-! ## Section 5: Exact Three-Handle Planck-Ratio Reconciliation (`s_link`, `m₀`, `κ_R`) -/

/-- Joint Route 1 = Route 2 = Route 3 closure predicate
    `(σ s) / (4 π) = κ_R + (N_eff / 12) I₀`. -/
def wigClosureEq (σ s κR Neff I0 : ℝ) : Prop :=
  (σ * s) / (4 * Real.pi) = κR + (Neff / 12) * I0

/-- Exact Handle-(i) matched link entropy `s_match(N_eff) = (π I₀ N_eff) / (3 σ)` at `κ_R = 0`. -/
noncomputable def wigMatchedEntropy (σ Neff I0 : ℝ) : ℝ :=
  (Real.pi * I0 * Neff) / (3 * σ)

/-- Exact Handle-(iii) required bare Regge stiffness `κ_R = (σ s) / (4 π) - (N_eff / 12) I₀`. -/
noncomputable def wigRequiredRegge (σ s Neff I0 : ℝ) : ℝ :=
  (σ * s) / (4 * Real.pi) - (Neff / 12) * I0

/-- Headline Theorem 5: Exact closed-form equivalences uniting all three reconciliation handles
    (`s_link`, `N_eff(m₀)`, and `κ_R`): Handle (i) sub-maximal filling at `κ_R = 0`, Handle (ii)
    overlap-mass species matching at `s = s_max, κ_R = 0`, Handle (iii) bare Regge stiffness
    sign law `0 < κ_R ↔ N_eff < plmMatchedNeff σ s_max I₀`, and exact Regge-vs-species trade-off. -/
theorem thm_wig_three_handle_planck_ratio_reconciliation :
    (∀ σ s Neff I0 : ℝ, 0 < σ → 0 < I0 →
      (wigClosureEq σ s 0 Neff I0 ↔ s = wigMatchedEntropy σ Neff I0)) ∧
    (∀ σ smax Neff I0 : ℝ, 0 < σ → 0 < I0 →
      (wigMatchedEntropy σ Neff I0 ≤ smax ↔
        Neff ≤ Vibe.PlanckLengthMeshRatio.plmMatchedNeff σ smax I0)) ∧
    (∀ σ smax Neff I0 : ℝ, 0 < I0 →
      (wigClosureEq σ smax 0 Neff I0 ↔
        Neff = Vibe.PlanckLengthMeshRatio.plmMatchedNeff σ smax I0)) ∧
    (∀ σ smax κR Neff I0 : ℝ, 0 < I0 →
      (wigClosureEq σ smax κR Neff I0 ↔ κR = wigRequiredRegge σ smax Neff I0) ∧
      (0 < wigRequiredRegge σ smax Neff I0 ↔
        Neff < Vibe.PlanckLengthMeshRatio.plmMatchedNeff σ smax I0)) ∧
    (∀ σ smax κR Neff I0 Δκ : ℝ, 0 < I0 →
      wigClosureEq σ smax κR Neff I0 →
      wigClosureEq σ smax (κR + Δκ) (Neff - (12 / I0) * Δκ) I0) := by
  have hpi : (0 : ℝ) < Real.pi := Real.pi_pos
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro σ s Neff I0 hσ hI0
    unfold wigClosureEq wigMatchedEntropy
    constructor
    · intro h
      field_simp [ne_of_gt hpi, ne_of_gt hσ] at h ⊢
      linarith
    · intro h
      field_simp [ne_of_gt hpi, ne_of_gt hσ] at h ⊢
      linarith
  · intro σ smax Neff I0 hσ hI0
    unfold wigMatchedEntropy Vibe.PlanckLengthMeshRatio.plmMatchedNeff
    rw [div_le_iff₀ (by positivity : (0 : ℝ) < 3 * σ),
      le_div_iff₀ (mul_pos hpi hI0)]
    constructor <;> intro h <;> linarith
  · intro σ smax Neff I0 hI0
    unfold wigClosureEq
    simpa [zero_add] using
      Vibe.PlanckLengthMeshRatio.thm_plm_route_unification_and_spacing_invariance.2.1 σ smax I0 Neff hI0
  · intro σ smax κR Neff I0 hI0
    unfold wigClosureEq wigRequiredRegge Vibe.PlanckLengthMeshRatio.plmMatchedNeff
    constructor
    · constructor <;> intro h <;> linarith
    · rw [lt_div_iff₀ (mul_pos hpi hI0)]
      have hEq :
          ((σ * smax) / (4 * Real.pi) - (Neff / 12) * I0) * (12 * Real.pi) =
            3 * σ * smax - Neff * (Real.pi * I0) := by
        field_simp [ne_of_gt hpi]
        ring
      have h12pi : (0 : ℝ) < 12 * Real.pi := by positivity
      constructor
      · intro hPos
        have hMul := mul_pos hPos h12pi
        rw [hEq] at hMul
        linarith
      · intro hLt
        have hMul : 0 < ((σ * smax) / (4 * Real.pi) - (Neff / 12) * I0) * (12 * Real.pi) := by
          rw [hEq]
          linarith
        nlinarith
  · intro σ smax κR Neff I0 Δκ hI0 hCl
    unfold wigClosureEq at hCl ⊢
    have hCancel : ((Neff - (12 / I0) * Δκ) / 12) * I0 = (Neff / 12) * I0 - Δκ := by
      field_simp [ne_of_gt hI0]
    rw [hCancel]
    linarith

/-! ## Section 6: Exact `{3,4,3,4}` Warp Hierarchy (`k_Λ = 4 k_EW`), Foata Slope & Underdetermination -/

/-- Headline Theorem 6: Exact `{3,4,3,4}` warp-hierarchy identities (`λ² = 17 + 12 √2`,
    general 4D seesaw-to-`Λ` exponent lock `(λ⁻¹^k)^8 = (λ⁻¹^(4 k))²`, explicitly
    `(λ⁻¹^20)^8 = λ⁻¹^160`), strict warp-vs-Foata growth separation `18 < 18.28 < 19 < 33 < λ²`
    forcing `ln(λ²) / ln(18) > 1` and `ln(λ²) / ln(18.28) > 1` (bridged to `Vibe.CuspGrowth`),
    and exact single-equation horizon-matching underdetermination across all real `k_Λ`. -/
theorem thm_wig_3434_warp_hierarchy_and_foata_slope_separation :
    (Vibe.PlanckLengthMeshRatio.plmLam3434 ^ 2 = 17 + 12 * Real.sqrt 2 ∧
      (∀ kEW : ℕ,
        (Vibe.PlanckLengthMeshRatio.plmLam3434Inv ^ kEW) ^ 8 =
          (Vibe.PlanckLengthMeshRatio.plmLam3434Inv ^ (4 * kEW)) ^ 2) ∧
      (Vibe.PlanckLengthMeshRatio.plmLam3434Inv ^ 20) ^ 8 =
        Vibe.PlanckLengthMeshRatio.plmLam3434Inv ^ 160 ∧
      (Vibe.PlanckLengthMeshRatio.plmLam3434Inv ^ 80) ^ 2 =
        Vibe.PlanckLengthMeshRatio.plmLam3434Inv ^ 160) ∧
    ((18 : ℝ) < 1828 / 100 ∧ (1828 : ℝ) / 100 < 19 ∧
      (19 : ℝ) < 33 ∧ (33 : ℝ) < Vibe.PlanckLengthMeshRatio.plmLam3434 ^ 2 ∧
      1 < Real.log (Vibe.PlanckLengthMeshRatio.plmLam3434 ^ 2) / Real.log 18 ∧
      1 < Real.log (Vibe.PlanckLengthMeshRatio.plmLam3434 ^ 2) / Real.log (1828 / 100)) ∧
    (∀ D : ℕ, 18 * Vibe.cuspShell D ≤ Vibe.cuspShell (D + 1)) ∧
    (∀ (c b lam kLam : ℝ), 0 < c → 1 < b → 1 < lam →
      ∃! kHor : ℝ,
        kHor * Real.log b = 2 * kLam * Real.log lam - Real.log c) := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)
  have hLamSq : Vibe.PlanckLengthMeshRatio.plmLam3434 ^ 2 = 17 + 12 * Real.sqrt 2 := by
    unfold Vibe.PlanckLengthMeshRatio.plmLam3434
    calc
      (3 + 2 * Real.sqrt 2) ^ 2 = 9 + 12 * Real.sqrt 2 + 4 * Real.sqrt 2 ^ 2 := by ring
      _ = 9 + 12 * Real.sqrt 2 + 4 * 2 := by rw [hSq2]
      _ = 17 + 12 * Real.sqrt 2 := by ring
  have hSqrt2Gt : (14 : ℝ) / 10 < Real.sqrt 2 :=
    Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have h33LtLamSq : (33 : ℝ) < Vibe.PlanckLengthMeshRatio.plmLam3434 ^ 2 := by
    rw [hLamSq]
    linarith
  have hLog18Pos : 0 < Real.log (18 : ℝ) := Real.log_pos (by norm_num)
  have hLogFoataPos : 0 < Real.log (1828 / 100 : ℝ) := Real.log_pos (by norm_num)
  have hLog18Lt : Real.log (18 : ℝ) < Real.log (Vibe.PlanckLengthMeshRatio.plmLam3434 ^ 2) :=
    Vibe.Base.RealAnalysis.log_lt_log_of_pos (by norm_num) (by linarith)
  have hLogFoataLt :
      Real.log (1828 / 100 : ℝ) < Real.log (Vibe.PlanckLengthMeshRatio.plmLam3434 ^ 2) :=
    Vibe.Base.RealAnalysis.log_lt_log_of_pos (by norm_num) (by linarith)
  have hSlope18 : 1 < Real.log (Vibe.PlanckLengthMeshRatio.plmLam3434 ^ 2) / Real.log 18 := by
    rw [one_lt_div hLog18Pos]
    exact hLog18Lt
  have hSlopeFoata :
      1 < Real.log (Vibe.PlanckLengthMeshRatio.plmLam3434 ^ 2) / Real.log (1828 / 100) := by
    rw [one_lt_div hLogFoataPos]
    exact hLogFoataLt
  refine ⟨?_, ⟨by norm_num, by norm_num, by norm_num, h33LtLamSq, hSlope18, hSlopeFoata⟩,
    Vibe.thm_cusp_growth_ge_18.2, ?_⟩
  · refine ⟨hLamSq, ?_, ?_, ?_⟩
    · intro kEW
      rw [← pow_mul, ← pow_mul]
      congr 1
      omega
    · rw [← pow_mul]
    · rw [← pow_mul]
  · intro c b lam kLam _hbC hb _hlam
    have hLogBPos : 0 < Real.log b := Real.log_pos hb
    have hLogBNe : Real.log b ≠ 0 := ne_of_gt hLogBPos
    refine ⟨(2 * kLam * Real.log lam - Real.log c) / Real.log b, ?_, ?_⟩
    · exact div_mul_cancel₀ _ hLogBNe
    · intro y hy
      rw [eq_div_iff hLogBNe]
      exact hy

end WalkInducedGravityAndHorizonEntropy
end Vibe

end
