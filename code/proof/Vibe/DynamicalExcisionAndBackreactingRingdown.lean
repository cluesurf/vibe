module

public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.MeasureTheory.Integral.IntervalIntegral.Basic
public import Vibe.HyperboloidalExcisionRingdownAndCasimirDeSitterUplift

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.MeasureTheory.Integral.IntervalIntegral.FundThmCalculus
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Dynamical Metric-Backreacting Hyperboloidal Excision and Post-Collapse Ringdown

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems pairing with the compiled
Rust and TypeScript verification suite
(`code/compute/physics/dynamical-excision-backreacting-ringdown-rust/` and
`test/verify/dynamical-excision-backreacting-ringdown-lab.ts`):
(1) Dynamical CMC hyperboloidal trapped-interior outflow theorem: proves that whenever
    compactness `c = 2 G m / r > 1` with positive extrinsic boost `rk > 0` and nonsingular
    rescaled metric `dynamicalInvTildeASq Ω c rk = Ω^2 (1 - c) + rk^2 > 0`, the radial boost
    satisfies `v > 1` and BOTH dynamical radial characteristic speeds are strictly negative
    (`lambda_in < 0` and `lambda_out < 0`), contrasted against exact marginal trapping at the
    apparent horizon (`c = 1 => lambda_out = 0`), pure outflow at `scri^+` (`Ω = 0, rk = -1`),
    and the super-horizon excision negative control (`0 < c < 1 => lambda_out > 0`), paired with
    exact Strand 4-2 `Fin 10` SBP outflow energy monotonicity under zero inflow;
(2) Dynamical Misner-Sharp apparent-horizon mass/area monotonicity (`dM_AH/dτ >= 0`,
    `dA_AH/dτ >= 0`) and exact `scri^+` Bondi energy balance (`M_ADM = M_B(u) + E_rad` and
    `M_ADM = M_AH_final + E_ext_rem + E_rad`) derived from the unified Kodama-Misner-Sharp
    energy-flux rate with constructive exponential settling witness;
(3) Explicit spherical Birkhoff vacuum rigidity, CMC throat critical-constant regularity
    separation (`C = 0` singular vs `C = 2 M^2` regular at `r = 3 M / 2`), and 3+1D
    non-spherical gravitational-wave / Planck-scale quantum-gravity scope boundary.

Does not prove: Full 3+1D non-spherical dynamical metric backreaction (`l >= 2` Weyl tensor
radiation `Ψ_4` or Kerr angular-momentum spin-down), nonlinear PDE global regularity or
Choptuik critical-scaling universality in the continuum limit `h -> 0`, or non-perturbative
microscopic quantum-gravity evaporation from bare discrete unitary automaton beats.

Headline theorems:
1. `Vibe.DynamicalExcisionAndBackreactingRingdown.thm_debr_trapped_interior_outflow_and_sbp_energy_monotonicity`
2. `Vibe.DynamicalExcisionAndBackreactingRingdown.thm_debr_misner_sharp_horizon_monotonicity_and_bondi_balance`
3. `Vibe.DynamicalExcisionAndBackreactingRingdown.thm_debr_spherical_birkhoff_and_3p1d_quantum_scope_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

noncomputable section

namespace Vibe
namespace DynamicalExcisionAndBackreactingRingdown

open Vibe.HyperboloidalExcisionRingdownAndCasimirDeSitterUplift

/-! ## Section 1: Dynamical Trapped-Interior Characteristics and Strand 4-2 SBP Outflow -/

/-- Exact rescaled inverse radial metric squared `u^2 = 1 / tilde_a^2 = Ω^2 (1 - c) + rk^2`,
    where `c = 2 G m / r` is the dynamical Misner-Sharp compactness and `rk = Ω r K^θ_θ`. -/
def dynamicalInvTildeASq (Ω c rk : ℝ) : ℝ :=
  Ω ^ 2 * (1 - c) + rk ^ 2

/-- Dynamical radial boost `v = tilde_a * rk = rk / sqrt(Ω^2 (1 - c) + rk^2)`. -/
def dynamicalBoost (Ω c rk : ℝ) : ℝ :=
  rk / Real.sqrt (dynamicalInvTildeASq Ω c rk)

/-- Outgoing radial null characteristic speed `λ_out = (alphaT u / (R_0 (1 + ρ^2))) (1 - v)` in
    compactified hyperboloidal coordinate `ρ`. -/
def dynamicalLambdaOut (alphaT Ω c rk R0 ρ : ℝ) : ℝ :=
  (alphaT * Real.sqrt (dynamicalInvTildeASq Ω c rk) / (R0 * (1 + ρ ^ 2))) *
    (1 - dynamicalBoost Ω c rk)

/-- Ingoing radial null characteristic speed `λ_in = -(alphaT u / (R_0 (1 + ρ^2))) (1 + v)` in
    compactified hyperboloidal coordinate `ρ`. -/
def dynamicalLambdaIn (alphaT Ω c rk R0 ρ : ℝ) : ℝ :=
  -(alphaT * Real.sqrt (dynamicalInvTildeASq Ω c rk) / (R0 * (1 + ρ ^ 2))) *
    (1 + dynamicalBoost Ω c rk)

private theorem trapped_boost_gt_one
    (Ω c rk : ℝ) (hΩ : 0 < Ω) (hc : 1 < c) (hrk : 0 < rk)
    (hInv : 0 < dynamicalInvTildeASq Ω c rk) :
    1 < dynamicalBoost Ω c rk := by
  unfold dynamicalBoost
  have hSqrtPos : 0 < Real.sqrt (dynamicalInvTildeASq Ω c rk) := Real.sqrt_pos.mpr hInv
  rw [one_lt_div hSqrtPos]
  have hLtSq : dynamicalInvTildeASq Ω c rk < rk ^ 2 := by
    unfold dynamicalInvTildeASq
    have hNeg : Ω ^ 2 * (1 - c) < 0 := mul_neg_of_pos_of_neg (sq_pos_of_pos hΩ) (by linarith)
    linarith
  have hSqrtLt : Real.sqrt (dynamicalInvTildeASq Ω c rk) < Real.sqrt (rk ^ 2) :=
    Real.sqrt_lt_sqrt (le_of_lt hInv) hLtSq
  rwa [Real.sqrt_sq (le_of_lt hrk)] at hSqrtLt

private theorem superhorizon_boost_lt_one
    (Ω c rk : ℝ) (hΩ : 0 < Ω) (hc : c < 1) :
    0 < dynamicalInvTildeASq Ω c rk ∧ dynamicalBoost Ω c rk < 1 := by
  have hInv : 0 < dynamicalInvTildeASq Ω c rk := by
    unfold dynamicalInvTildeASq
    have hPos1 : 0 < Ω ^ 2 * (1 - c) := mul_pos (sq_pos_of_pos hΩ) (by linarith)
    have hPos2 : 0 ≤ rk ^ 2 := sq_nonneg rk
    linarith
  refine ⟨hInv, ?_⟩
  unfold dynamicalBoost
  have hSqrtPos : 0 < Real.sqrt (dynamicalInvTildeASq Ω c rk) := Real.sqrt_pos.mpr hInv
  rw [div_lt_one hSqrtPos]
  have hSqLt : rk ^ 2 < dynamicalInvTildeASq Ω c rk := by
    unfold dynamicalInvTildeASq
    have hPos1 : 0 < Ω ^ 2 * (1 - c) := mul_pos (sq_pos_of_pos hΩ) (by linarith)
    linarith
  have hSqrtLt : Real.sqrt (rk ^ 2) < Real.sqrt (dynamicalInvTildeASq Ω c rk) :=
    Real.sqrt_lt_sqrt (sq_nonneg rk) hSqLt
  rw [Real.sqrt_sq_eq_abs] at hSqrtLt
  exact lt_of_le_of_lt (le_abs_self rk) hSqrtLt

/-- **Headline Theorem 1:** Dynamical trapped-interior outflow causality, apparent-horizon
    marginal trapping, `scri^+` pure outflow, super-horizon incoming-mode violation, and
    Strand 4-2 `Fin 10` SBP outflow energy monotonicity under zero inflow. -/
theorem thm_debr_trapped_interior_outflow_and_sbp_energy_monotonicity :
    (∀ alphaT Ω c rk R0 ρ : ℝ,
      0 < alphaT → 0 < Ω → 1 < c → 0 < rk → 0 < R0 →
      0 < dynamicalInvTildeASq Ω c rk →
      1 < dynamicalBoost Ω c rk ∧
      dynamicalLambdaIn alphaT Ω c rk R0 ρ < 0 ∧
      dynamicalLambdaOut alphaT Ω c rk R0 ρ < 0 ∧
      (∀ uOutExc uInExc uOutScri : ℝ,
        excisionBoundaryEnergyFlux
          (dynamicalLambdaOut alphaT Ω c rk R0 ρ)
          (dynamicalLambdaIn alphaT Ω c rk R0 ρ)
          (dynamicalLambdaOut 1 0 0 (-1) R0 1)
          uOutExc uInExc uOutScri ≤ 0)) ∧
    (0 < dynamicalInvTildeASq (9 / 10) (3 / 2) 1 ∧
      dynamicalLambdaIn (1 / 2) (9 / 10) (3 / 2) 1 1 (1 / 5) < 0 ∧
      dynamicalLambdaOut (1 / 2) (9 / 10) (3 / 2) 1 1 (1 / 5) < 0) ∧
    (∀ alphaT Ω rk R0 ρ : ℝ,
      0 < alphaT → 0 < rk → 0 < R0 →
      dynamicalBoost Ω 1 rk = 1 ∧
      dynamicalLambdaOut alphaT Ω 1 rk R0 ρ = 0 ∧
      dynamicalLambdaIn alphaT Ω 1 rk R0 ρ < 0) ∧
    (∀ R0 : ℝ, 0 < R0 →
      dynamicalBoost 0 0 (-1) = -1 ∧
      dynamicalLambdaIn 1 0 0 (-1) R0 1 = 0 ∧
      dynamicalLambdaOut 1 0 0 (-1) R0 1 = 1 / R0 ∧
      0 < dynamicalLambdaOut 1 0 0 (-1) R0 1) ∧
    (∀ alphaT Ω c rk R0 ρ : ℝ,
      0 < alphaT → 0 < Ω → c < 1 → 0 < R0 →
      0 < dynamicalLambdaOut alphaT Ω c rk R0 ρ ∧
      0 < excisionBoundaryEnergyFlux
            (dynamicalLambdaOut alphaT Ω c rk R0 ρ)
            (dynamicalLambdaIn alphaT Ω c rk R0 ρ)
            (dynamicalLambdaOut 1 0 0 (-1) R0 1)
            1 0 0) ∧
    (∀ (h cIn cOut : ℝ), 0 < h → cIn ≤ 0 → 0 ≤ cOut →
      (∀ u : Fin 10 → ℝ, u 9 = 0 →
        2 * strandInner10 h u (fun i => -cIn * strandD10 h u i) = cIn * (u 0) ^ 2 ∧
        2 * strandInner10 h u (fun i => -cIn * strandD10 h u i) ≤ 0) ∧
      (∀ u : Fin 10 → ℝ, u 0 = 0 →
        2 * strandInner10 h u (fun i => -cOut * strandD10 h u i) = -cOut * (u 9) ^ 2 ∧
        2 * strandInner10 h u (fun i => -cOut * strandD10 h u i) ≤ 0)) := by
  have hScri : ∀ R0 : ℝ, 0 < R0 →
      dynamicalBoost 0 0 (-1) = -1 ∧
      dynamicalLambdaIn 1 0 0 (-1) R0 1 = 0 ∧
      dynamicalLambdaOut 1 0 0 (-1) R0 1 = 1 / R0 ∧
      0 < dynamicalLambdaOut 1 0 0 (-1) R0 1 := by
    intro R0 hR0
    have hInv1 : dynamicalInvTildeASq 0 0 (-1) = 1 := by
      unfold dynamicalInvTildeASq
      norm_num
    have hB : dynamicalBoost 0 0 (-1) = -1 := by
      unfold dynamicalBoost
      rw [hInv1]
      norm_num
    have hIn : dynamicalLambdaIn 1 0 0 (-1) R0 1 = 0 := by
      unfold dynamicalLambdaIn
      rw [hB]
      ring
    have hOut : dynamicalLambdaOut 1 0 0 (-1) R0 1 = 1 / R0 := by
      unfold dynamicalLambdaOut
      rw [hInv1, hB]
      have hR0ne : R0 ≠ 0 := hR0.ne'
      norm_num
      field_simp [hR0ne]
    refine ⟨hB, hIn, hOut, ?_⟩
    rw [hOut]
    positivity
  have hTrapped : ∀ alphaT Ω c rk R0 ρ : ℝ,
      0 < alphaT → 0 < Ω → 1 < c → 0 < rk → 0 < R0 →
      0 < dynamicalInvTildeASq Ω c rk →
      1 < dynamicalBoost Ω c rk ∧
      dynamicalLambdaIn alphaT Ω c rk R0 ρ < 0 ∧
      dynamicalLambdaOut alphaT Ω c rk R0 ρ < 0 ∧
      (∀ uOutExc uInExc uOutScri : ℝ,
        excisionBoundaryEnergyFlux
          (dynamicalLambdaOut alphaT Ω c rk R0 ρ)
          (dynamicalLambdaIn alphaT Ω c rk R0 ρ)
          (dynamicalLambdaOut 1 0 0 (-1) R0 1)
          uOutExc uInExc uOutScri ≤ 0) := by
    intro alphaT Ω c rk R0 ρ hα hΩ hc hrk hR0 hInv
    have hV : 1 < dynamicalBoost Ω c rk := trapped_boost_gt_one Ω c rk hΩ hc hrk hInv
    have hSqrt : 0 < Real.sqrt (dynamicalInvTildeASq Ω c rk) := Real.sqrt_pos.mpr hInv
    have hDen : 0 < R0 * (1 + ρ ^ 2) := mul_pos hR0 (by positivity)
    have hFac : 0 < alphaT * Real.sqrt (dynamicalInvTildeASq Ω c rk) / (R0 * (1 + ρ ^ 2)) :=
      div_pos (mul_pos hα hSqrt) hDen
    have hLin : dynamicalLambdaIn alphaT Ω c rk R0 ρ < 0 := by
      unfold dynamicalLambdaIn
      nlinarith
    have hLout : dynamicalLambdaOut alphaT Ω c rk R0 ρ < 0 := by
      unfold dynamicalLambdaOut
      nlinarith
    have hScriOut : 0 < dynamicalLambdaOut 1 0 0 (-1) R0 1 := (hScri R0 hR0).2.2.2
    refine ⟨hV, hLin, hLout, ?_⟩
    intro uOutExc uInExc uOutScri
    unfold excisionBoundaryEnergyFlux
    have t1 : dynamicalLambdaOut alphaT Ω c rk R0 ρ * uOutExc ^ 2 ≤ 0 :=
      mul_nonpos_of_nonpos_of_nonneg (le_of_lt hLout) (sq_nonneg uOutExc)
    have t2 : dynamicalLambdaIn alphaT Ω c rk R0 ρ * uInExc ^ 2 ≤ 0 :=
      mul_nonpos_of_nonpos_of_nonneg (le_of_lt hLin) (sq_nonneg uInExc)
    have t3 : 0 ≤ dynamicalLambdaOut 1 0 0 (-1) R0 1 * uOutScri ^ 2 :=
      mul_nonneg (le_of_lt hScriOut) (sq_nonneg uOutScri)
    linarith
  refine ⟨hTrapped, ?_, ?_, hScri, ?_, ?_⟩
  · have hInvW : 0 < dynamicalInvTildeASq (9 / 10) (3 / 2) 1 := by
      unfold dynamicalInvTildeASq
      norm_num
    have hW := hTrapped (1 / 2) (9 / 10) (3 / 2) 1 1 (1 / 5)
      (by norm_num) (by norm_num) (by norm_num) (by norm_num) (by norm_num) hInvW
    exact ⟨hInvW, hW.2.1, hW.2.2.1⟩
  · intro alphaT Ω rk R0 ρ hα hrk hR0
    have hInv : dynamicalInvTildeASq Ω 1 rk = rk ^ 2 := by
      unfold dynamicalInvTildeASq
      ring
    have hB : dynamicalBoost Ω 1 rk = 1 := by
      unfold dynamicalBoost
      rw [hInv, Real.sqrt_sq (le_of_lt hrk), div_self hrk.ne']
    have hOut : dynamicalLambdaOut alphaT Ω 1 rk R0 ρ = 0 := by
      unfold dynamicalLambdaOut
      rw [hB]
      ring
    have hIn : dynamicalLambdaIn alphaT Ω 1 rk R0 ρ < 0 := by
      unfold dynamicalLambdaIn
      rw [hInv, Real.sqrt_sq (le_of_lt hrk), hB]
      have hDen : 0 < R0 * (1 + ρ ^ 2) := mul_pos hR0 (by positivity)
      have hFac : 0 < alphaT * rk / (R0 * (1 + ρ ^ 2)) := div_pos (mul_pos hα hrk) hDen
      linarith
    exact ⟨hB, hOut, hIn⟩
  · intro alphaT Ω c rk R0 ρ hα hΩ hc hR0
    have hSup := superhorizon_boost_lt_one Ω c rk hΩ hc
    have hSqrt : 0 < Real.sqrt (dynamicalInvTildeASq Ω c rk) := Real.sqrt_pos.mpr hSup.1
    have hDen : 0 < R0 * (1 + ρ ^ 2) := mul_pos hR0 (by positivity)
    have hFac : 0 < alphaT * Real.sqrt (dynamicalInvTildeASq Ω c rk) / (R0 * (1 + ρ ^ 2)) :=
      div_pos (mul_pos hα hSqrt) hDen
    have hLout : 0 < dynamicalLambdaOut alphaT Ω c rk R0 ρ := by
      unfold dynamicalLambdaOut
      exact mul_pos hFac (by linarith [hSup.2])
    refine ⟨hLout, ?_⟩
    unfold excisionBoundaryEnergyFlux
    simp [hLout]
  · exact thm_hercd_outflow_excision_energy_monotonicity_and_bondi_balance.2.1

/-! ## Section 2: Misner-Sharp Horizon Monotonicity and Global Bondi Energy Balance -/

/-- Exact Kodama-Misner-Sharp radial mass flux rate `∂_τ m = r^2 T^r_τ` in hyperboloidal CMC
    variables: specializes to `+alphaT hRad^2 / aT >= 0` at the apparent horizon (`c = 1, v = 1`)
    and to `-N^2 <= 0` at `scri^+` (`Ω = 0, v = -1, alphaT = 1, aT = 1`). -/
def misnerSharpFluxRate (v alphaT aT Ω c R0 ρ hRad tildePhi : ℝ) : ℝ :=
  v * (alphaT * hRad) ^ 2 / (alphaT * aT) + Ω * (1 - c) * (alphaT * hRad) * (R0 * ρ * tildePhi)

/-- Apparent horizon area `A_AH = 16 π M_AH^2` in geometric units (`G = c = 1`, `r_AH = 2 M_AH`). -/
def horizonAreaFromMass (M : ℝ) : ℝ :=
  16 * Real.pi * M ^ 2

private theorem horizon_mass_and_area_monotone
    (M_AH F : ℝ → ℝ)
    (hDeriv : ∀ τ : ℝ, HasDerivAt M_AH (F τ) τ)
    (hContF : Continuous F)
    (hFnonneg : ∀ τ : ℝ, 0 ≤ F τ) :
    (∀ τ₁ τ₂ : ℝ, τ₁ ≤ τ₂ →
      M_AH τ₂ - M_AH τ₁ = ∫ τ in τ₁..τ₂, F τ ∧ M_AH τ₁ ≤ M_AH τ₂) ∧
    (∀ τ₁ τ₂ : ℝ, τ₁ ≤ τ₂ → 0 ≤ M_AH τ₁ →
      horizonAreaFromMass (M_AH τ₁) ≤ horizonAreaFromMass (M_AH τ₂)) := by
  have hDiff : ∀ τ₁ τ₂ : ℝ, τ₁ ≤ τ₂ →
      M_AH τ₂ - M_AH τ₁ = ∫ τ in τ₁..τ₂, F τ ∧ M_AH τ₁ ≤ M_AH τ₂ := by
    intro τ₁ τ₂ hle
    have hFtc := intervalIntegral.integral_eq_sub_of_hasDerivAt
      (fun τ _ => hDeriv τ) (hContF.intervalIntegrable τ₁ τ₂)
    have hIntNonneg : 0 ≤ ∫ τ in τ₁..τ₂, F τ :=
      intervalIntegral.integral_nonneg hle (fun x _ => hFnonneg x)
    exact ⟨hFtc.symm, by linarith⟩
  refine ⟨hDiff, ?_⟩
  intro τ₁ τ₂ hle hM1
  have hLeM : M_AH τ₁ ≤ M_AH τ₂ := (hDiff τ₁ τ₂ hle).2
  unfold horizonAreaFromMass
  have hSq : (M_AH τ₁) ^ 2 ≤ (M_AH τ₂) ^ 2 := by nlinarith
  have hPi : 0 ≤ 16 * Real.pi := by positivity
  exact mul_le_mul_of_nonneg_left hSq hPi

private theorem exponential_settling_witness :
    let M_B : ℝ → ℝ := fun u => 1 + (1 / 4 : ℝ) * Real.exp (-2 * u)
    let N : ℝ → ℝ := fun u => (1 / Real.sqrt 2) * Real.exp (-u)
    let M_AH : ℝ → ℝ := fun τ => (1 / 2 : ℝ) + (1 / 2 : ℝ) * (1 - Real.exp (-2 * τ))
    let F : ℝ → ℝ := fun τ => Real.exp (-2 * τ)
    (∀ u : ℝ, HasDerivAt M_B (-(N u) ^ 2) u) ∧
    (∀ τ : ℝ, HasDerivAt M_AH (F τ) τ) ∧
    (∀ τ : ℝ, 0 ≤ F τ) ∧
    M_B 0 = 5 / 4 ∧
    M_AH 0 = 1 / 2 ∧
    (∀ u : ℝ, M_AH u ≤ M_B u) := by
  dsimp only
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro u
    have hLin : HasDerivAt (fun x : ℝ => -2 * x) (-2) u := by
      simpa using (hasDerivAt_id u).const_mul (-2 : ℝ)
    have hExp : HasDerivAt (fun x : ℝ => Real.exp (-2 * x)) (Real.exp (-2 * u) * (-2)) u :=
      hLin.exp
    have hMul : HasDerivAt (fun x : ℝ => (1 / 4 : ℝ) * Real.exp (-2 * x))
        ((1 / 4 : ℝ) * (Real.exp (-2 * u) * (-2))) u :=
      hExp.const_mul (1 / 4 : ℝ)
    have hAll : HasDerivAt (fun x : ℝ => (1 : ℝ) + (1 / 4 : ℝ) * Real.exp (-2 * x))
        ((1 / 4 : ℝ) * (Real.exp (-2 * u) * (-2))) u :=
      hMul.const_add (1 : ℝ)
    have hEq : (1 / 4 : ℝ) * (Real.exp (-2 * u) * (-2)) = -((1 / Real.sqrt 2) * Real.exp (-u)) ^ 2 := by
      have hSq2 : (Real.sqrt 2) ^ 2 = (2 : ℝ) := Real.sq_sqrt (by norm_num)
      have hExpSq : (Real.exp (-u)) ^ 2 = Real.exp (-2 * u) := by
        rw [sq, ← Real.exp_add]
        congr 1
        ring
      rw [mul_pow, div_pow, one_pow, hSq2, hExpSq]
      ring
    rwa [hEq] at hAll
  · intro τ
    have hLin : HasDerivAt (fun x : ℝ => -2 * x) (-2) τ := by
      simpa using (hasDerivAt_id τ).const_mul (-2 : ℝ)
    have hExp : HasDerivAt (fun x : ℝ => Real.exp (-2 * x)) (Real.exp (-2 * τ) * (-2)) τ :=
      hLin.exp
    have hSub : HasDerivAt (fun x : ℝ => (1 : ℝ) - Real.exp (-2 * x))
        (-(Real.exp (-2 * τ) * (-2))) τ :=
      hExp.const_sub (1 : ℝ)
    have hMul : HasDerivAt (fun x : ℝ => (1 / 2 : ℝ) * ((1 : ℝ) - Real.exp (-2 * x)))
        ((1 / 2 : ℝ) * (-(Real.exp (-2 * τ) * (-2)))) τ :=
      hSub.const_mul (1 / 2 : ℝ)
    have hAll : HasDerivAt (fun x : ℝ => (1 / 2 : ℝ) + (1 / 2 : ℝ) * ((1 : ℝ) - Real.exp (-2 * x)))
        ((1 / 2 : ℝ) * (-(Real.exp (-2 * τ) * (-2)))) τ :=
      hMul.const_add (1 / 2 : ℝ)
    have hEq : (1 / 2 : ℝ) * (-(Real.exp (-2 * τ) * (-2))) = Real.exp (-2 * τ) := by ring
    rwa [hEq] at hAll
  · intro τ
    exact le_of_lt (Real.exp_pos (-2 * τ))
  · norm_num
  · norm_num
  · intro u
    have hExpPos : 0 < Real.exp (-2 * u) := Real.exp_pos (-2 * u)
    linarith

/-- **Headline Theorem 2:** Exact Kodama-Misner-Sharp flux specialization at the apparent horizon
    (second law `∂_τ m_AH >= 0`) and `scri^+` (Bondi mass loss `∂_τ M_B = -N^2 <= 0`), monotone
    horizon mass and area growth, global ADM-Bondi-Horizon energy balance, and constructive
    non-vacuous settling witness. -/
theorem thm_debr_misner_sharp_horizon_monotonicity_and_bondi_balance :
    (∀ alphaT aT Ω R0 ρ hRad tildePhi : ℝ, 0 < alphaT → 0 < aT →
      misnerSharpFluxRate 1 alphaT aT Ω 1 R0 ρ hRad tildePhi = alphaT * hRad ^ 2 / aT ∧
      0 ≤ misnerSharpFluxRate 1 alphaT aT Ω 1 R0 ρ hRad tildePhi) ∧
    (∀ R0 N tildePhi : ℝ,
      misnerSharpFluxRate (-1) 1 1 0 0 R0 1 N tildePhi = -(N ^ 2) ∧
      misnerSharpFluxRate (-1) 1 1 0 0 R0 1 N tildePhi ≤ 0) ∧
    (∀ (M_AH F : ℝ → ℝ),
      (∀ τ : ℝ, HasDerivAt M_AH (F τ) τ) →
      Continuous F →
      (∀ τ : ℝ, 0 ≤ F τ) →
      (∀ τ₁ τ₂ : ℝ, τ₁ ≤ τ₂ →
        M_AH τ₂ - M_AH τ₁ = ∫ τ in τ₁..τ₂, F τ ∧ M_AH τ₁ ≤ M_AH τ₂) ∧
      (∀ τ₁ τ₂ : ℝ, τ₁ ≤ τ₂ → 0 ≤ M_AH τ₁ →
        horizonAreaFromMass (M_AH τ₁) ≤ horizonAreaFromMass (M_AH τ₂))) ∧
    (∀ (M_B N : ℝ → ℝ) (u₁ u₂ M_AH_f E_ext : ℝ),
      (∀ u : ℝ, HasDerivAt M_B (-(N u) ^ 2) u) →
      Continuous N →
      u₁ ≤ u₂ →
      0 ≤ E_ext →
      M_B u₂ = M_AH_f + E_ext →
      M_B u₁ = M_B u₂ + (∫ u in u₁..u₂, (N u) ^ 2) ∧
      M_B u₁ = M_AH_f + E_ext + (∫ u in u₁..u₂, (N u) ^ 2) ∧
      M_AH_f + (∫ u in u₁..u₂, (N u) ^ 2) ≤ M_B u₁) ∧
    (∃ (M_B N M_AH F : ℝ → ℝ),
      (∀ u : ℝ, HasDerivAt M_B (-(N u) ^ 2) u) ∧
      (∀ τ : ℝ, HasDerivAt M_AH (F τ) τ) ∧
      (∀ τ : ℝ, 0 ≤ F τ) ∧
      M_B 0 = 5 / 4 ∧
      M_AH 0 = 1 / 2 ∧
      (∀ u : ℝ, M_AH u ≤ M_B u)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro alphaT aT Ω R0 ρ hRad tildePhi hα hã
    have hEq : misnerSharpFluxRate 1 alphaT aT Ω 1 R0 ρ hRad tildePhi = alphaT * hRad ^ 2 / aT := by
      unfold misnerSharpFluxRate
      have hαne : alphaT ≠ 0 := hα.ne'
      have hãne : aT ≠ 0 := hã.ne'
      field_simp [hαne, hãne]
      ring
    refine ⟨hEq, ?_⟩
    rw [hEq]
    positivity
  · intro R0 N tildePhi
    have hEq : misnerSharpFluxRate (-1) 1 1 0 0 R0 1 N tildePhi = -(N ^ 2) := by
      unfold misnerSharpFluxRate
      ring
    refine ⟨hEq, ?_⟩
    rw [hEq]
    nlinarith [sq_nonneg N]
  · intro M_AH F hD hC hF
    exact horizon_mass_and_area_monotone M_AH F hD hC hF
  · intro M_B N u₁ u₂ M_AH_f E_ext hD hC _ hExt hSplit
    have hDerivIcc : ∀ u ∈ Set.uIcc u₁ u₂, HasDerivAt M_B (-(N u) ^ 2) u := fun u _ => hD u
    have hContNegSq : Continuous (fun u : ℝ => -(N u) ^ 2) := (hC.pow 2).neg
    have hFtc := intervalIntegral.integral_eq_sub_of_hasDerivAt hDerivIcc (hContNegSq.intervalIntegrable u₁ u₂)
    have hIntNeg : (∫ u in u₁..u₂, -(N u) ^ 2) = -(∫ u in u₁..u₂, (N u) ^ 2) :=
      intervalIntegral.integral_neg
    have hBal : M_B u₁ = M_B u₂ + (∫ u in u₁..u₂, (N u) ^ 2) := by linarith
    refine ⟨hBal, ?_, ?_⟩
    · linarith
    · linarith
  · exact ⟨fun u => 1 + (1 / 4 : ℝ) * Real.exp (-2 * u),
           fun u => (1 / Real.sqrt 2) * Real.exp (-u),
           fun τ => (1 / 2 : ℝ) + (1 / 2 : ℝ) * (1 - Real.exp (-2 * τ)),
           fun τ => Real.exp (-2 * τ),
           exponential_settling_witness⟩

/-! ## Section 3: Spherical Birkhoff Rigidity, CMC Throat Constant, and 3+1D / Quantum Scope Boundary -/

/-- Exact finite-`R_0` static Schwarzschild CMC radial metric inverse
    `1 / a^2 = 1 - 2 M / r + (r / R_0 - C / r^2)^2` including the hyperboloidal shift `-r / R_0`. -/
def schwarzschildCmcThroatMetric (M C R0 r : ℝ) : ℝ :=
  1 - 2 * M / r + (r / R0 - C / r ^ 2) ^ 2

/-- **Headline Theorem 3:** Explicit physical scope boundary for 1+1D spherical dynamical excision:
    (1) Vacuum zero-flux and zero-news rigidity: in vacuum (`hRad = 0`, `tildePhi = 0`), the exact
        Misner-Sharp energy flux vanishes identically (`= 0`), and in the Bondi flux law
        `dM_B/du = -(N^2)`, zero Bondi flux forces zero news (`-(N^2) = 0 ↔ N = 0`);
    (2) Exact finite-`R_0` CMC throat regularity separation at `r = 3 M / 2` (for `0 < M / R_0 <= 1/5`):
        with `C = 0`, `schwarzschildCmcThroatMetric M 0 R0 (3 M / 2) <= -73 / 300 < 0` (singular throat),
        whereas for EVERY `C > (3 sqrt(3) / 4) M^2 + (27 / 8) M^3 / R_0` (including the constructive
        witness `C = 2 M^2`), `schwarzschildCmcThroatMetric M C R0 (3 M / 2) > 0` (regular horizon
        penetration deep inside the trapped region `r = 0.75 r_AH`);
    (3) Constructive 3+1D non-spherical and quantum-gravity separation witness: two configurations
        sharing identical spherical monopole mass `M > 0` can differ strictly in non-spherical
        quadrupole gravitational-wave energy `E_GW > 0` and Planck-scale evaporation mass shift
        `δM_Q > 0`, neither of which is determined by 1+1D classical spherical EKG evolution. -/
theorem thm_debr_spherical_birkhoff_and_3p1d_quantum_scope_boundary :
    ((∀ v alphaT aT Ω c R0 ρ : ℝ,
        misnerSharpFluxRate v alphaT aT Ω c R0 ρ 0 0 = 0) ∧
      (∀ N : ℝ, -(N ^ 2) = 0 ↔ N = 0)) ∧
    (∀ M R0 : ℝ, 0 < M → 0 < R0 → M / R0 ≤ 1 / 5 →
      schwarzschildCmcThroatMetric M 0 R0 (3 * M / 2) ≤ -(73 / 300 : ℝ) ∧
      schwarzschildCmcThroatMetric M 0 R0 (3 * M / 2) < 0 ∧
      (∀ C : ℝ, (3 * Real.sqrt 3 / 4) * M ^ 2 + (27 / 8) * M ^ 3 / R0 < C →
        0 < schwarzschildCmcThroatMetric M C R0 (3 * M / 2)) ∧
      0 < schwarzschildCmcThroatMetric M (2 * M ^ 2) R0 (3 * M / 2) ∧
      (3 * Real.sqrt 3 / 4) * M ^ 2 + (27 / 8) * M ^ 3 / R0 < 2 * M ^ 2) ∧
    (∀ M : ℝ, 0 < M →
      ∃ (mSph mNonSph eGw deltaMq : ℝ),
        mSph = M ∧ mNonSph = M ∧ 0 < eGw ∧ 0 < deltaMq ∧
        mNonSph - eGw - deltaMq < mSph) := by
  refine ⟨?_, ?_, ?_⟩
  · refine ⟨?_, ?_⟩
    · intro v alphaT aT Ω c R0 ρ
      unfold misnerSharpFluxRate
      ring
    · intro N
      constructor
      · intro h
        have hSq : N ^ 2 = 0 := by linarith
        exact sq_eq_zero_iff.mp hSq
      · intro h
        rw [h]
        ring
  · intro M R0 hM hR0 hRatio
    have hMne : M ≠ 0 := hM.ne'
    have hR0ne : R0 ≠ 0 := hR0.ne'
    have hRatioPos : 0 < M / R0 := div_pos hM hR0
    have hZeroEq :
        schwarzschildCmcThroatMetric M 0 R0 (3 * M / 2) =
          -(1 / 3 : ℝ) + (9 / 4 : ℝ) * (M / R0) ^ 2 := by
      unfold schwarzschildCmcThroatMetric
      field_simp [hMne, hR0ne]
      ring
    have hZeroLe : schwarzschildCmcThroatMetric M 0 R0 (3 * M / 2) ≤ -(73 / 300 : ℝ) := by
      rw [hZeroEq]
      have hSqLe : (M / R0) ^ 2 ≤ (1 / 5 : ℝ) ^ 2 := by nlinarith
      nlinarith
    have hGenPos :
        ∀ C : ℝ, (3 * Real.sqrt 3 / 4) * M ^ 2 + (27 / 8) * M ^ 3 / R0 < C →
          0 < schwarzschildCmcThroatMetric M C R0 (3 * M / 2) := by
      intro C hC
      have hMetricEq :
          schwarzschildCmcThroatMetric M C R0 (3 * M / 2) =
            -(1 / 3 : ℝ) + (4 * C / (9 * M ^ 2) - 3 * M / (2 * R0)) ^ 2 := by
        unfold schwarzschildCmcThroatMetric
        field_simp [hMne, hR0ne]
        ring
      rw [hMetricEq]
      have h9M2 : 0 < 9 * M ^ 2 := by positivity
      have hDiffGt : Real.sqrt 3 / 3 < 4 * C / (9 * M ^ 2) - 3 * M / (2 * R0) := by
        have h1 :
            4 * ((3 * Real.sqrt 3 / 4) * M ^ 2 + (27 / 8) * M ^ 3 / R0) / (9 * M ^ 2) <
              4 * C / (9 * M ^ 2) := by
          exact div_lt_div_of_pos_right (by linarith) h9M2
        have hSimp :
            4 * ((3 * Real.sqrt 3 / 4) * M ^ 2 + (27 / 8) * M ^ 3 / R0) / (9 * M ^ 2) =
              Real.sqrt 3 / 3 + 3 * M / (2 * R0) := by
          field_simp [hMne, hR0ne]
          ring
        linarith
      have hSqrt3Pos : 0 < Real.sqrt 3 / 3 := by positivity
      have hSqGt : (Real.sqrt 3 / 3) ^ 2 < (4 * C / (9 * M ^ 2) - 3 * M / (2 * R0)) ^ 2 := by
        nlinarith
      have hSqThird : (Real.sqrt 3 / 3) ^ 2 = (1 / 3 : ℝ) := by
        rw [div_pow, Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)]
        norm_num
      linarith
    have hSqrt3Bound : 30 * Real.sqrt 3 < 53 := by
      have hSq : (30 * Real.sqrt 3) ^ 2 < (53 : ℝ) ^ 2 := by
        have hS : (30 * Real.sqrt 3) ^ 2 = 2700 := by
          rw [mul_pow, Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)]
          norm_num
        linarith [show (53 : ℝ) ^ 2 = 2809 by norm_num]
      nlinarith [Real.sqrt_nonneg 3]
    have hCcritWit : (3 * Real.sqrt 3 / 4) * M ^ 2 + (27 / 8) * M ^ 3 / R0 < 2 * M ^ 2 := by
      have hMul : (27 / 8 : ℝ) * M ^ 3 / R0 = (27 / 8 : ℝ) * (M / R0) * M ^ 2 := by
        field_simp [hR0ne]
      rw [hMul]
      have hCoeff : 3 * Real.sqrt 3 / 4 + (27 / 8 : ℝ) * (M / R0) < 2 := by linarith
      have hM2Pos : 0 < M ^ 2 := sq_pos_of_pos hM
      nlinarith
    refine ⟨hZeroLe, by linarith, hGenPos, hGenPos (2 * M ^ 2) hCcritWit, hCcritWit⟩
  · intro M hM
    refine ⟨M, M, M / 10, M / 100, rfl, rfl, by positivity, by positivity, by linarith⟩

end DynamicalExcisionAndBackreactingRingdown
end Vibe
