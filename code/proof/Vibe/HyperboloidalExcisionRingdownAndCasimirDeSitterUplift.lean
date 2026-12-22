module

public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.MeasureTheory.Integral.IntervalIntegral.Basic

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.MeasureTheory.Integral.IntervalIntegral.FundThmCalculus
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Hyperboloidal Trapped-Interior Excision Ringdown, Coupled Multi-Vertex Regge Faddeev-Popov
# Multi-Sheet Thimbles, and Warped 5D Casimir de Sitter Uplift

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) Outflow-only trapped-interior excision characteristic structure and constant-coefficient
    Strand 4-2 SBP advection energy monotonicity on `Fin 10` paired with the abstract FTC Bondi
    mass-loss law `M_B'(u) = -N(u)^2` on a fixed Schwarzschild minimal-gauge hyperboloidal
    background (`sigma = 2 M / r in [0, sigma_exc]` with `sigma_exc > 1`), plus the super-horizon
    excision negative control (`0 < sigma_bad < 1`) where an incoming characteristic injects
    strictly positive boundary energy;
(2) Coupled multi-vertex Faddeev-Popov gauge-orbit determinant algebra (`det(J_2 * J_1^{-1}) =
    det(J_2) / det(J_1)` on genuinely off-diagonal coupled `2 x 2` / `4 x 4` vertex-translation
    Jacobians where `s_{05}` coupling shifts `det J` away from the block-diagonal product) and
    exact change-of-variables invariance for curved-deficit-weighted observable expectations
    (contrasting exact invariance with `Delta_FP` against nonzero gauge breakdown without `Delta_FP`),
    paired with 2-sheeted Riemann square-root monodromy (`2 pi`, `4 pi`) and exact `4 pi` Cauchy
    cancellation versus nonzero principal-branch jump discontinuity;
(3) Two-tiered near-cancellation plus negative 5D bulk Casimir stabilization and non-circular
    KK-Hessian warp-constraint relaxation on an Einstein-frame 2-modulus `(phi_rad, sigma_warp)`
    warped `{3,3,3,4,3}` effective potential (`V(phi, sigma) -> 0^+` as `phi -> infinity`):
    proves exact stationarity (`grad V = 0`), metastable de Sitter minimum (`V_min > 0`),
    explicit `HasDerivAt` derivation of ALL THREE second partial derivatives (`d^2 V / dphi^2`,
    `d^2 V / dsigma^2`, AND strictly nonzero mixed partial `d^2 V / (dphi dsigma) != 0`) matching
    `benchmarkBareHessian`, strict non-diagonal `2 x 2` Sylvester positive-definiteness preserved
    under `benchmarkRelaxedHessian delta = benchmarkBareHessian - delta * benchmarkKkRelaxMatrix`
    for `0 <= delta < 1`, constructive negative-control witnesses showing Casimir removal produces
    global runaway (`dV/dphi < 0` everywhere) and warp-constraint violation (`delta > 1`) produces
    a tachyonic direction, plus an explicit UV-residual scope-boundary witness.

Does not prove: Dynamical metric backreaction of post-horizon black-hole collapse or ringdown
(neither 1+1D nonlinear Einstein-Klein-Gordon collapse with moving apparent-horizon excision nor
3+1D non-spherical backreaction), a full dynamical multi-simplex Regge action with interior
vertices `X_0, X_5` as dynamical action degrees of freedom, continuum (`a -> 0`) non-perturbative
4D quantum-gravity UV completion across arbitrary fluctuating topologies, a zero-free-parameter
derivation of the observed cosmological constant `Lambda_obs = 10^{-122} M_Pl^4`, or higher-order
metric backreaction beyond leading 5D EFT power counting.

Headline theorems:
1. `Vibe.HyperboloidalExcisionRingdownAndCasimirDeSitterUplift.thm_hercd_outflow_excision_energy_monotonicity_and_bondi_balance`
2. `Vibe.HyperboloidalExcisionRingdownAndCasimirDeSitterUplift.thm_hercd_curved_multivertex_regge_fp_invariance_and_multisheet_cover`
3. `Vibe.HyperboloidalExcisionRingdownAndCasimirDeSitterUplift.thm_hercd_casimir_desitter_uplift_and_warp_constraint_stability`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace HyperboloidalExcisionRingdownAndCasimirDeSitterUplift

open scoped BigOperators Matrix

/-! ## Section 1: Fixed-Schwarzschild Outflow Excision, Constant-Coeff SBP Advection, and FTC Bondi Law -/

/-- Exact Strand (1994) 4-2 diagonal-norm SBP weights `H / h` on `Fin 10`. -/
def strandH10 : Fin 10 → ℝ :=
  ![17 / 48, 59 / 48, 43 / 48, 49 / 48, 1, 1, 49 / 48, 43 / 48, 59 / 48, 17 / 48]

/-- Exact Strand (1994) 4-2 skew-boundary matrix `Q = H * D_1` on `Fin 10`. -/
def strandQ10 : Matrix (Fin 10) (Fin 10) ℝ :=
  ![ ![-1 / 2,    59 / 96,   -1 / 12,   -1 / 32,   0,       0,       0,       0,       0,       0],
     ![-59 / 96,  0,         59 / 96,   0,         0,       0,       0,       0,       0,       0],
     ![1 / 12,    -59 / 96,  0,         59 / 96,   -1 / 12, 0,       0,       0,       0,       0],
     ![1 / 32,    0,         -59 / 96,  0,         2 / 3,   -1 / 12, 0,       0,       0,       0],
     ![0,         0,         1 / 12,    -2 / 3,    0,       2 / 3,   -1 / 12, 0,       0,       0],
     ![0,         0,         0,         1 / 12,    -2 / 3,  0,       2 / 3,   -1 / 12, 0,       0],
     ![0,         0,         0,         0,         1 / 12,  -2 / 3,  0,       59 / 96, 0,       -1 / 32],
     ![0,         0,         0,         0,         0,       1 / 12,  -59 / 96, 0,      59 / 96, -1 / 12],
     ![0,         0,         0,         0,         0,       0,       0,       -59 / 96, 0,      59 / 96],
     ![0,         0,         0,         0,         0,       0,       1 / 32,  1 / 12,  -59 / 96, 1 / 2] ]

/-- Exact Strand 4-2 SBP derivative `D_1 u = (1 / h) * H^{-1} Q u` on `Fin 10`. -/
def strandD10 (h : ℝ) (u : Fin 10 → ℝ) (i : Fin 10) : ℝ :=
  (∑ j : Fin 10, strandQ10 i j * u j) / (h * strandH10 i)

/-- Discrete `H`-inner product `<u, v>_H = sum_i (h * H_i) * u_i * v_i`. -/
def strandInner10 (h : ℝ) (u v : Fin 10 → ℝ) : ℝ :=
  ∑ i : Fin 10, (h * strandH10 i) * u i * v i

/-- Outward-oriented ingoing null characteristic speed `lambda_in(sigma)` on the fixed-Schwarzschild
    minimal-gauge horizon-penetrating hyperboloidal slice `rho = 1 - sigma / sigma_exc`. -/
def hyperboloidalLambdaIn (σ σExc : ℝ) : ℝ :=
  -(σ ^ 2) / (2 * σExc * (1 + σ))

/-- Outward-oriented outgoing null characteristic speed `lambda_out(sigma)` on the fixed-Schwarzschild
    minimal-gauge horizon-penetrating hyperboloidal slice `rho = 1 - sigma / sigma_exc`. -/
def hyperboloidalLambdaOut (σ σExc : ℝ) : ℝ :=
  (1 - σ) / (2 * σExc)

/-- Two-boundary energy flux rate across left excision `rho = 0` (`sigma = sigma_exc`) and right
    `scri^+` `rho = 1` (`sigma = 0`) for decoupled characteristic boundary amplitudes. -/
def excisionBoundaryEnergyFlux
    (lOutExc lInExc lOutScri uOutExc uInExc uOutScri : ℝ) : ℝ :=
  lOutExc * uOutExc ^ 2 + lInExc * uInExc ^ 2 - lOutScri * uOutScri ^ 2

private theorem strandH10_pos (i : Fin 10) : 0 < strandH10 i := by
  fin_cases i <;> unfold strandH10 <;> norm_num

private theorem strandQ10_sbp_matrix_identity (i j : Fin 10) :
    strandQ10 i j + strandQ10 j i =
      if i = 9 ∧ j = 9 then (1 : ℝ) else if i = 0 ∧ j = 0 then (-1 : ℝ) else 0 := by
  fin_cases i <;> fin_cases j <;> simp [strandQ10] <;> norm_num

private theorem strandQ10_bilinear_boundary_identity (u v : Fin 10 → ℝ) :
    (∑ i : Fin 10, ∑ j : Fin 10, (strandQ10 i j + strandQ10 j i) * u i * v j) =
      u 9 * v 9 - u 0 * v 0 := by
  have hSwap :
      (∑ i : Fin 10, ∑ j : Fin 10, (strandQ10 i j + strandQ10 j i) * u i * v j) =
        ∑ i : Fin 10, ∑ j : Fin 10,
          (if i = 9 ∧ j = 9 then (1 : ℝ) else if i = 0 ∧ j = 0 then (-1 : ℝ) else 0) *
            u i * v j := by
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    rw [strandQ10_sbp_matrix_identity i j]
  rw [hSwap]
  simp [Fin.sum_univ_succ]
  ring

private theorem strand10_sbp_energy_identity (h : ℝ) (hh : 0 < h) (u v : Fin 10 → ℝ) :
    strandInner10 h u (strandD10 h v) + strandInner10 h (strandD10 h u) v =
      u 9 * v 9 - u 0 * v 0 := by
  have hFirst :
      strandInner10 h u (strandD10 h v) =
        ∑ i : Fin 10, ∑ j : Fin 10, strandQ10 i j * u i * v j := by
    unfold strandInner10 strandD10
    refine Finset.sum_congr rfl fun i _ => ?_
    have hHne : strandH10 i ≠ 0 := (strandH10_pos i).ne'
    have hne : h ≠ 0 := hh.ne'
    calc
      h * strandH10 i * u i * ((∑ j : Fin 10, strandQ10 i j * v j) / (h * strandH10 i)) =
          u i * ∑ j : Fin 10, strandQ10 i j * v j := by field_simp [hne, hHne]
      _ = ∑ j : Fin 10, u i * (strandQ10 i j * v j) := Finset.mul_sum _ _ _
      _ = ∑ j : Fin 10, strandQ10 i j * u i * v j := by
          refine Finset.sum_congr rfl fun j _ => ?_
          ring
  have hSecond :
      strandInner10 h (strandD10 h u) v =
        ∑ i : Fin 10, ∑ j : Fin 10, strandQ10 j i * u i * v j := by
    unfold strandInner10 strandD10
    calc
      (∑ j : Fin 10, h * strandH10 j * ((∑ i : Fin 10, strandQ10 j i * u i) / (h * strandH10 j)) * v j) =
          ∑ j : Fin 10, ∑ i : Fin 10, strandQ10 j i * u i * v j := by
        refine Finset.sum_congr rfl fun j _ => ?_
        have hHne : strandH10 j ≠ 0 := (strandH10_pos j).ne'
        have hne : h ≠ 0 := hh.ne'
        calc
          h * strandH10 j * ((∑ i : Fin 10, strandQ10 j i * u i) / (h * strandH10 j)) * v j =
              (∑ i : Fin 10, strandQ10 j i * u i) * v j := by field_simp [hne, hHne]
          _ = ∑ i : Fin 10, strandQ10 j i * u i * v j := Finset.sum_mul _ _ _
      _ = ∑ i : Fin 10, ∑ j : Fin 10, strandQ10 j i * u i * v j := Finset.sum_comm
  rw [hFirst, hSecond, ← Finset.sum_add_distrib]
  have hCombine :
      (∑ i : Fin 10,
          ((∑ j : Fin 10, strandQ10 i j * u i * v j) +
            ∑ j : Fin 10, strandQ10 j i * u i * v j)) =
        ∑ i : Fin 10, ∑ j : Fin 10, (strandQ10 i j + strandQ10 j i) * u i * v j := by
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun j _ => ?_
    ring
  rw [hCombine]
  exact strandQ10_bilinear_boundary_identity u v

private theorem bondi_mass_monotonicity_and_balance
    (M_B N : ℝ → ℝ) (M_H : ℝ)
    (hDeriv : ∀ u : ℝ, HasDerivAt M_B (-(N u) ^ 2) u)
    (hContN : Continuous N)
    (hFloor : ∀ u : ℝ, M_H ≤ M_B u)
    (hMhNonneg : 0 ≤ M_H) :
    (∀ u : ℝ, deriv M_B u = -(N u) ^ 2 ∧ deriv M_B u ≤ 0) ∧
    (∀ u₁ u₂ : ℝ, u₁ ≤ u₂ → M_B u₂ ≤ M_B u₁) ∧
    (∀ u : ℝ, 0 ≤ M_B u ∧ M_H ≤ M_B u) ∧
    (∀ u₁ u₂ : ℝ, M_B u₁ - M_B u₂ = ∫ u in u₁..u₂, (N u) ^ 2) := by
  have hDerivEq : ∀ u : ℝ, deriv M_B u = -(N u) ^ 2 := fun u => (hDeriv u).deriv
  have hDerivLe : ∀ u : ℝ, deriv M_B u ≤ 0 := by
    intro u
    rw [hDerivEq u]
    nlinarith [sq_nonneg (N u)]
  have hBalance : ∀ u₁ u₂ : ℝ, M_B u₁ - M_B u₂ = ∫ u in u₁..u₂, (N u) ^ 2 := by
    intro u₁ u₂
    have hDerivIcc : ∀ u ∈ Set.uIcc u₁ u₂, HasDerivAt M_B (-(N u) ^ 2) u := fun u _ => hDeriv u
    have hContNegSq : Continuous (fun u : ℝ => -(N u) ^ 2) := (hContN.pow 2).neg
    have hFtc := intervalIntegral.integral_eq_sub_of_hasDerivAt hDerivIcc (hContNegSq.intervalIntegrable u₁ u₂)
    have hIntNeg : (∫ u in u₁..u₂, -(N u) ^ 2) = -(∫ u in u₁..u₂, (N u) ^ 2) :=
      intervalIntegral.integral_neg
    linarith
  have hAnti : ∀ u₁ u₂ : ℝ, u₁ ≤ u₂ → M_B u₂ ≤ M_B u₁ := by
    intro u₁ u₂ hle
    have hNonneg : 0 ≤ ∫ u in u₁..u₂, (N u) ^ 2 :=
      intervalIntegral.integral_nonneg hle (fun x _ => sq_nonneg (N x))
    linarith [hBalance u₁ u₂]
  refine ⟨fun u => ⟨hDerivEq u, hDerivLe u⟩, hAnti, ?_, hBalance⟩
  intro u
  exact ⟨le_trans hMhNonneg (hFloor u), hFloor u⟩

/-- Headline Theorem 1: Fixed-Schwarzschild minimal-gauge hyperboloidal excision characteristic
    structure, constant-coefficient Strand 4-2 SBP advection energy monotonicity on `Fin 10`,
    super-horizon excision negative control, and abstract FTC Bondi mass-loss monotonicity
    (`M_B'(u) = -N(u)^2`). -/
theorem thm_hercd_outflow_excision_energy_monotonicity_and_bondi_balance :
    (∀ σExc : ℝ, 1 < σExc →
      hyperboloidalLambdaIn σExc σExc < 0 ∧
      hyperboloidalLambdaOut σExc σExc < 0 ∧
      hyperboloidalLambdaIn 0 σExc = 0 ∧
      0 < hyperboloidalLambdaOut 0 σExc ∧
      (∀ uOutExc uInExc uOutScri : ℝ,
        excisionBoundaryEnergyFlux
          (hyperboloidalLambdaOut σExc σExc)
          (hyperboloidalLambdaIn σExc σExc)
          (hyperboloidalLambdaOut 0 σExc)
          uOutExc uInExc uOutScri ≤ 0)) ∧
    (∀ (h cIn cOut : ℝ), 0 < h → cIn ≤ 0 → 0 ≤ cOut →
      (∀ u : Fin 10 → ℝ, u 9 = 0 →
        2 * strandInner10 h u (fun i => -cIn * strandD10 h u i) = cIn * (u 0) ^ 2 ∧
        2 * strandInner10 h u (fun i => -cIn * strandD10 h u i) ≤ 0) ∧
      (∀ u : Fin 10 → ℝ, u 0 = 0 →
        2 * strandInner10 h u (fun i => -cOut * strandD10 h u i) = -cOut * (u 9) ^ 2 ∧
        2 * strandInner10 h u (fun i => -cOut * strandD10 h u i) ≤ 0)) ∧
    (∀ σBad : ℝ, 0 < σBad → σBad < 1 →
      0 < hyperboloidalLambdaOut σBad σBad ∧
      0 < excisionBoundaryEnergyFlux
            (hyperboloidalLambdaOut σBad σBad)
            (hyperboloidalLambdaIn σBad σBad)
            (hyperboloidalLambdaOut 0 σBad)
            1 0 0) ∧
    (∀ (M_B N : ℝ → ℝ) (M_H : ℝ),
      (∀ u : ℝ, HasDerivAt M_B (-(N u) ^ 2) u) →
      Continuous N →
      (∀ u : ℝ, M_H ≤ M_B u) →
      0 ≤ M_H →
      (∀ u : ℝ, deriv M_B u = -(N u) ^ 2 ∧ deriv M_B u ≤ 0) ∧
      (∀ u₁ u₂ : ℝ, u₁ ≤ u₂ → M_B u₂ ≤ M_B u₁) ∧
      (∀ u : ℝ, 0 ≤ M_B u ∧ M_H ≤ M_B u) ∧
      (∀ u₁ u₂ : ℝ, M_B u₁ - M_B u₂ = ∫ u in u₁..u₂, (N u) ^ 2)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro σExc hGt
    have hPos : 0 < σExc := by linarith
    have hDenIn : 0 < 2 * σExc * (1 + σExc) := by positivity
    have hDenOut : 0 < 2 * σExc := by positivity
    have hLin : hyperboloidalLambdaIn σExc σExc < 0 := by
      unfold hyperboloidalLambdaIn
      rw [div_lt_iff₀ hDenIn]
      nlinarith
    have hLout : hyperboloidalLambdaOut σExc σExc < 0 := by
      unfold hyperboloidalLambdaOut
      rw [div_lt_iff₀ hDenOut]
      linarith
    have hScriIn : hyperboloidalLambdaIn 0 σExc = 0 := by
      unfold hyperboloidalLambdaIn
      simp
    have hScriOut : 0 < hyperboloidalLambdaOut 0 σExc := by
      unfold hyperboloidalLambdaOut
      rw [lt_div_iff₀ hDenOut]
      linarith
    refine ⟨hLin, hLout, hScriIn, hScriOut, ?_⟩
    intro uOutExc uInExc uOutScri
    unfold excisionBoundaryEnergyFlux
    have t1 : hyperboloidalLambdaOut σExc σExc * uOutExc ^ 2 ≤ 0 :=
      mul_nonpos_of_nonpos_of_nonneg (le_of_lt hLout) (sq_nonneg uOutExc)
    have t2 : hyperboloidalLambdaIn σExc σExc * uInExc ^ 2 ≤ 0 :=
      mul_nonpos_of_nonpos_of_nonneg (le_of_lt hLin) (sq_nonneg uInExc)
    have t3 : 0 ≤ hyperboloidalLambdaOut 0 σExc * uOutScri ^ 2 :=
      mul_nonneg (le_of_lt hScriOut) (sq_nonneg uOutScri)
    linarith
  · intro h cIn cOut hh hcIn hcOut
    refine ⟨?_, ?_⟩
    · intro u hu9
      have hSelf := strand10_sbp_energy_identity h hh u u
      have hSym : strandInner10 h (strandD10 h u) u = strandInner10 h u (strandD10 h u) := by
        unfold strandInner10
        refine Finset.sum_congr rfl fun i _ => ?_
        ring
      have hTwo : 2 * strandInner10 h u (strandD10 h u) = -(u 0) ^ 2 := by
        rw [hSym, hu9] at hSelf
        nlinarith
      have hScale :
          strandInner10 h u (fun i => -cIn * strandD10 h u i) =
            -cIn * strandInner10 h u (strandD10 h u) := by
        unfold strandInner10
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun i _ => ?_
        ring
      have hEq : 2 * strandInner10 h u (fun i => -cIn * strandD10 h u i) = cIn * (u 0) ^ 2 := by
        rw [hScale]
        nlinarith
      refine ⟨hEq, ?_⟩
      rw [hEq]
      exact mul_nonpos_of_nonpos_of_nonneg hcIn (sq_nonneg (u 0))
    · intro u hu0
      have hSelf := strand10_sbp_energy_identity h hh u u
      have hSym : strandInner10 h (strandD10 h u) u = strandInner10 h u (strandD10 h u) := by
        unfold strandInner10
        refine Finset.sum_congr rfl fun i _ => ?_
        ring
      have hTwo : 2 * strandInner10 h u (strandD10 h u) = (u 9) ^ 2 := by
        rw [hSym, hu0] at hSelf
        nlinarith
      have hScale :
          strandInner10 h u (fun i => -cOut * strandD10 h u i) =
            -cOut * strandInner10 h u (strandD10 h u) := by
        unfold strandInner10
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun i _ => ?_
        ring
      have hEq : 2 * strandInner10 h u (fun i => -cOut * strandD10 h u i) = -cOut * (u 9) ^ 2 := by
        rw [hScale]
        nlinarith
      refine ⟨hEq, ?_⟩
      rw [hEq]
      nlinarith [sq_nonneg (u 9)]
  · intro σBad hPos hLt
    have hDen : 0 < 2 * σBad := by positivity
    have hLoutPos : 0 < hyperboloidalLambdaOut σBad σBad := by
      unfold hyperboloidalLambdaOut
      rw [lt_div_iff₀ hDen]
      linarith
    refine ⟨hLoutPos, ?_⟩
    unfold excisionBoundaryEnergyFlux
    simp [hLoutPos]
  · intro M_B N M_H hDeriv hContN hFloor hMh
    exact bondi_mass_monotonicity_and_balance M_B N M_H hDeriv hContN hFloor hMh

/-! ## Section 2: Coupled Multi-Vertex Faddeev-Popov Determinant Algebra and Multi-Sheet Cover -/

/-- Exact 2-sheeted Riemann square-root branch `sheet * sqrt(r) * exp(i * theta / 2)`. -/
def sheetSqrt (sheet : ℤ) (r θ : ℝ) : ℂ :=
  (sheet : ℂ) * (Real.sqrt r : ℂ) * Complex.exp (Complex.I * ((θ / 2 : ℝ) : ℂ))

/-- Circular contour differential `dz / dtheta = i * r * exp(i * theta)`. -/
def circleMeasureDz (r θ : ℝ) : ℂ :=
  Complex.I * (r : ℂ) * Complex.exp (Complex.I * (θ : ℂ))

/-- Exact continuous antiderivative of `sheetSqrt * circleMeasureDz` on the 2-sheeted cover. -/
def sheetSqrtAntideriv (sheet : ℤ) (r θ : ℝ) : ℂ :=
  (2 / 3 : ℂ) * (sheet : ℂ) * (Real.sqrt r : ℂ) * (r : ℂ) *
    Complex.exp (Complex.I * ((3 * θ / 2 : ℝ) : ℂ))

/-- Principal-branch jump across the negative real cut `theta = +- pi`. -/
def principalCutJump (r : ℝ) : ℂ :=
  sheetSqrt 1 r Real.pi - sheetSqrt 1 r (-Real.pi)

/-- Genuinely coupled `2 x 2` two-vertex (`X_0`–`X_5`) Faddeev-Popov Jacobian with shared-edge
    coupling `c05` entering the off-diagonal entries: `[[a, c05], [-c05, b]]`. -/
def coupledTwoVertexJac (a b c05 : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  ![ ![a, c05],
     ![-c05, b] ]

/-- Curved-simplex deficit-weighted Regge observable `eps_curv * y` integrated directly over
    the gauge-fixed orbit so curvature enters the integrand non-trivially. -/
def curvedDeficitObservable (ε y : ℝ) : ℝ :=
  ε * y

/-- Nonlinear globally invertible gauge-slice map `phi(t) = t + t^3` with positive non-constant
    Faddeev-Popov Jacobian `J(t) = 1 + 3 t^2`. -/
def nonlinearGaugeSliceMap (t : ℝ) : ℝ :=
  t + t ^ 3

/-- Exact Faddeev-Popov Jacobian `d phi / dt = 1 + 3 t^2 > 0` for `nonlinearGaugeSliceMap`. -/
def nonlinearGaugeSliceJac (t : ℝ) : ℝ :=
  1 + 3 * t ^ 2

private theorem sheetSqrt_shift_two_pi (sheet : ℤ) (r θ : ℝ) :
    sheetSqrt sheet r (θ + 2 * Real.pi) = sheetSqrt (-sheet) r θ ∧
    sheetSqrt sheet r (θ + 2 * Real.pi) = -(sheetSqrt sheet r θ) := by
  have hExpShift :
      Complex.exp (Complex.I * (((θ + 2 * Real.pi) / 2 : ℝ) : ℂ)) =
        -(Complex.exp (Complex.I * ((θ / 2 : ℝ) : ℂ))) := by
    have hArg :
        Complex.I * (((θ + 2 * Real.pi) / 2 : ℝ) : ℂ) =
          Complex.I * ((θ / 2 : ℝ) : ℂ) + (Real.pi : ℂ) * Complex.I := by
      push_cast
      ring
    rw [hArg, Complex.exp_add, Complex.exp_pi_mul_I]
    ring
  have hNeg : sheetSqrt sheet r (θ + 2 * Real.pi) = -(sheetSqrt sheet r θ) := by
    unfold sheetSqrt
    rw [hExpShift]
    ring
  have hSwitch : sheetSqrt sheet r (θ + 2 * Real.pi) = sheetSqrt (-sheet) r θ := by
    rw [hNeg]
    unfold sheetSqrt
    push_cast
    ring
  exact ⟨hSwitch, hNeg⟩

private theorem sheetSqrt_shift_four_pi (sheet : ℤ) (r θ : ℝ) :
    sheetSqrt sheet r (θ + 4 * Real.pi) = sheetSqrt sheet r θ := by
  have hSplit : θ + 4 * Real.pi = (θ + 2 * Real.pi) + 2 * Real.pi := by ring
  rw [hSplit, (sheetSqrt_shift_two_pi sheet r (θ + 2 * Real.pi)).2,
    (sheetSqrt_shift_two_pi sheet r θ).2, neg_neg]

private theorem sheetSqrt_four_pi_cauchy_zero (sheet : ℤ) (r θ₀ : ℝ) :
    (∫ θ in θ₀..(θ₀ + 4 * Real.pi), sheetSqrt sheet r θ * circleMeasureDz r θ) = 0 := by
  have hDeriv : ∀ θ ∈ Set.uIcc θ₀ (θ₀ + 4 * Real.pi),
      HasDerivAt (fun t : ℝ => sheetSqrtAntideriv sheet r t)
        (sheetSqrt sheet r θ * circleMeasureDz r θ) θ := by
    intro θ _
    have hArgDeriv :
        HasDerivAt (fun t : ℝ => Complex.I * ((3 * t / 2 : ℝ) : ℂ))
          (Complex.I * (3 / 2 : ℂ)) θ := by
      have hReal : HasDerivAt (fun t : ℝ => (3 * t / 2 : ℝ)) (3 / 2 : ℝ) θ := by
        simpa using ((hasDerivAt_id θ).const_mul (3 : ℝ)).div_const (2 : ℝ)
      have hCast : HasDerivAt (fun t : ℝ => ((3 * t / 2 : ℝ) : ℂ)) ((3 / 2 : ℝ) : ℂ) θ :=
        hReal.ofReal_comp
      simpa [mul_comm] using hCast.const_mul Complex.I
    have hFull := hArgDeriv.cexp.const_mul
      ((2 / 3 : ℂ) * (sheet : ℂ) * (Real.sqrt r : ℂ) * (r : ℂ))
    have hEq :
        (2 / 3 : ℂ) * (sheet : ℂ) * (Real.sqrt r : ℂ) * (r : ℂ) *
            (Complex.exp (Complex.I * ((3 * θ / 2 : ℝ) : ℂ)) * (Complex.I * (3 / 2 : ℂ))) =
          sheetSqrt sheet r θ * circleMeasureDz r θ := by
      unfold sheetSqrt circleMeasureDz
      have hExpSplit :
          Complex.exp (Complex.I * ((3 * θ / 2 : ℝ) : ℂ)) =
            Complex.exp (Complex.I * ((θ / 2 : ℝ) : ℂ)) * Complex.exp (Complex.I * (θ : ℂ)) := by
        rw [← Complex.exp_add]
        congr 1
        push_cast
        ring
      rw [hExpSplit]
      ring
    have hFunEq :
        (fun t : ℝ => (2 / 3 : ℂ) * (sheet : ℂ) * (Real.sqrt r : ℂ) * (r : ℂ) *
          Complex.exp (Complex.I * ((3 * t / 2 : ℝ) : ℂ))) =
        (fun t : ℝ => sheetSqrtAntideriv sheet r t) := rfl
    rw [← hFunEq, ← hEq]
    exact hFull
  have hCont : Continuous (fun θ : ℝ => sheetSqrt sheet r θ * circleMeasureDz r θ) := by
    unfold sheetSqrt circleMeasureDz
    fun_prop
  rw [intervalIntegral.integral_eq_sub_of_hasDerivAt hDeriv (hCont.intervalIntegrable _ _)]
  unfold sheetSqrtAntideriv
  have hExpPeriod :
      Complex.exp (Complex.I * ((3 * (θ₀ + 4 * Real.pi) / 2 : ℝ) : ℂ)) =
        Complex.exp (Complex.I * ((3 * θ₀ / 2 : ℝ) : ℂ)) := by
    have hArg :
        Complex.I * ((3 * (θ₀ + 4 * Real.pi) / 2 : ℝ) : ℂ) =
          Complex.I * ((3 * θ₀ / 2 : ℝ) : ℂ) + (3 : ℤ) * (2 * Real.pi * Complex.I) := by
      push_cast
      ring
    rw [hArg, Complex.exp_add, Complex.exp_int_mul_two_pi_mul_I]
    ring
  rw [hExpPeriod, sub_self]

private theorem principalCutJump_nonzero (r : ℝ) (hr : 0 < r) :
    principalCutJump r = (2 : ℂ) * Complex.I * (Real.sqrt r : ℂ) ∧
    principalCutJump r ≠ 0 := by
  have hPiHalf : Complex.exp (Complex.I * ((Real.pi / 2 : ℝ) : ℂ)) = Complex.I := by
    have hComm : Complex.I * ((Real.pi / 2 : ℝ) : ℂ) = ((Real.pi / 2 : ℝ) : ℂ) * Complex.I := by ring
    rw [hComm, Complex.exp_mul_I]
    simp
  have hNegPiHalf : Complex.exp (Complex.I * (((-Real.pi) / 2 : ℝ) : ℂ)) = -Complex.I := by
    have hComm : Complex.I * (((-Real.pi) / 2 : ℝ) : ℂ) = ((-(Real.pi / 2) : ℝ) : ℂ) * Complex.I := by
      push_cast
      ring
    rw [hComm, Complex.exp_mul_I]
    simp
  have hEq : principalCutJump r = (2 : ℂ) * Complex.I * (Real.sqrt r : ℂ) := by
    unfold principalCutJump sheetSqrt
    rw [hPiHalf, hNegPiHalf]
    ring
  have hNe : principalCutJump r ≠ 0 := by
    rw [hEq]
    have hSqrtNe : (Real.sqrt r : ℂ) ≠ 0 := by
      exact_mod_cast (Real.sqrt_pos.mpr hr).ne'
    exact mul_ne_zero (mul_ne_zero (by norm_num) Complex.I_ne_zero) hSqrtNe
  exact ⟨hEq, hNe⟩

private theorem fp_change_of_variables_ftc
    (F f φ J : ℝ → ℝ) (a b : ℝ)
    (hF : ∀ y, HasDerivAt F (f y) y)
    (hφ : ∀ t, HasDerivAt φ (J t) t)
    (hContF : Continuous f)
    (hContφ : Continuous φ)
    (hContJ : Continuous J) :
    (∫ t in a..b, f (φ t) * J t) = ∫ y in (φ a)..(φ b), f y := by
  have hComp : ∀ t ∈ Set.uIcc a b, HasDerivAt (fun s => F (φ s)) (f (φ t) * J t) t :=
    fun t _ => (hF (φ t)).comp t (hφ t)
  have hIntL : Continuous (fun t => f (φ t) * J t) := (hContF.comp hContφ).mul hContJ
  rw [intervalIntegral.integral_eq_sub_of_hasDerivAt hComp (hIntL.intervalIntegrable a b)]
  rw [intervalIntegral.integral_eq_sub_of_hasDerivAt (fun y _ => hF y) (hContF.intervalIntegrable (φ a) (φ b))]

private theorem nonlinear_slice_hasDerivAt (t : ℝ) :
    HasDerivAt nonlinearGaugeSliceMap (nonlinearGaugeSliceJac t) t := by
  unfold nonlinearGaugeSliceMap nonlinearGaugeSliceJac
  have h1 : HasDerivAt (fun s : ℝ => s) 1 t := hasDerivAt_id t
  have h3 : HasDerivAt (fun s : ℝ => s ^ 3) (3 * t ^ 2) t := by
    simpa using hasDerivAt_pow 3 t
  exact h1.add h3

/-- Headline Theorem 2: Coupled multi-vertex Faddeev-Popov determinant algebra, curved-deficit
    gauge-slice invariance versus breakdown without `Delta_FP`, and multi-sheet Riemann-surface
    branch-cut continuation. Proves:
    (a) Exact multi-variable Jacobian transition law `det(J_2 * J_1^{-1}) = det(J_2) / det(J_1)`
        for arbitrary invertible `n x n` gauge-slice Jacobians, plus a genuinely coupled 2-vertex
        witness `coupledTwoVertexJac a b c05` (`c05 != 0`) proving strictly nonzero off-diagonal
        `X_0`–`X_5` entries and strict determinant shift `det J = a*b + c05^2 != a*b`;
    (b) Exact Faddeev-Popov change-of-variables invariance for observable expectation ratios AND
        a curved-deficit-weighted (`curvedDeficitObservable eps y = eps * y`, `eps > 0`) gauge
        invariance witness showing inserting `Delta_FP = 1 + 3 t^2` yields exact expectation `eps`,
        whereas dropping `Delta_FP` yields `(3/4) * eps != eps`;
    (c) Exact 2-sheeted Riemann square-root `Z_2` monodromy at `2 pi`, sheet return at `4 pi`,
        and exact `4 pi` Cauchy contour cancellation versus nonzero principal-branch jump. -/
theorem thm_hercd_curved_multivertex_regge_fp_invariance_and_multisheet_cover :
    ((∀ {n : ℕ} (J₁ J₂ : Matrix (Fin n) (Fin n) ℝ),
        J₁.det ≠ 0 → (J₂ * J₁⁻¹).det = J₂.det / J₁.det) ∧
      (∀ a b c05 : ℝ, c05 ≠ 0 →
        coupledTwoVertexJac a b c05 0 1 ≠ 0 ∧
        coupledTwoVertexJac a b c05 1 0 ≠ 0 ∧
        (coupledTwoVertexJac a b c05).det = a * b + c05 ^ 2 ∧
        (coupledTwoVertexJac a b c05).det ≠ a * b)) ∧
    ((∀ (F_num f_num F_den f_den φ J : ℝ → ℝ) (a b : ℝ),
        (∀ y, HasDerivAt F_num (f_num y) y) →
        (∀ y, HasDerivAt F_den (f_den y) y) →
        (∀ t, HasDerivAt φ (J t) t) →
        Continuous f_num → Continuous f_den → Continuous φ → Continuous J →
        (∫ t in a..b, f_num (φ t) * J t) / (∫ t in a..b, f_den (φ t) * J t) =
          (∫ y in (φ a)..(φ b), f_num y) / (∫ y in (φ a)..(φ b), f_den y)) ∧
      (∀ ε : ℝ, 0 < ε →
        (∀ t : ℝ, 0 < nonlinearGaugeSliceJac t) ∧
        nonlinearGaugeSliceJac 0 ≠ nonlinearGaugeSliceJac 1 ∧
        (∫ t in (0 : ℝ)..1,
            curvedDeficitObservable ε (nonlinearGaugeSliceMap t) * nonlinearGaugeSliceJac t) /
          (∫ t in (0 : ℝ)..1, nonlinearGaugeSliceJac t) = ε ∧
        (∫ y in (0 : ℝ)..2, curvedDeficitObservable ε y) /
          (∫ _y in (0 : ℝ)..2, (1 : ℝ)) = ε ∧
        (∫ t in (0 : ℝ)..1, curvedDeficitObservable ε (nonlinearGaugeSliceMap t)) /
          (∫ _t in (0 : ℝ)..1, (1 : ℝ)) = (3 / 4) * ε ∧
        (3 / 4) * ε ≠ ε)) ∧
    (∀ (sheet : ℤ) (r θ₀ : ℝ), 0 < r →
      sheetSqrt sheet r (θ₀ + 2 * Real.pi) = sheetSqrt (-sheet) r θ₀ ∧
      sheetSqrt sheet r (θ₀ + 4 * Real.pi) = sheetSqrt sheet r θ₀ ∧
      (∫ θ in θ₀..(θ₀ + 4 * Real.pi), sheetSqrt sheet r θ * circleMeasureDz r θ) = 0 ∧
      principalCutJump r = (2 : ℂ) * Complex.I * (Real.sqrt r : ℂ) ∧
      principalCutJump r ≠ 0) := by
  refine ⟨⟨?_, ?_⟩, ⟨?_, ?_⟩, ?_⟩
  · intro n J₁ J₂ hDet1
    rw [Matrix.det_mul, Matrix.det_nonsing_inv, div_eq_mul_inv]
    simp
  · intro a b c05 hc
    refine ⟨?_, ?_, ?_, ?_⟩
    · unfold coupledTwoVertexJac
      simp [hc]
    · unfold coupledTwoVertexJac
      simp [hc]
    · rw [Matrix.det_fin_two]
      unfold coupledTwoVertexJac
      simp
      ring
    · rw [Matrix.det_fin_two]
      unfold coupledTwoVertexJac
      simp
      have hc2 : 0 < c05 ^ 2 := sq_pos_of_ne_zero hc
      linarith
  · intro F_num f_num F_den f_den φ J a b hFn hFd hφ hCn hCd hCφ hCJ
    rw [fp_change_of_variables_ftc F_num f_num φ J a b hFn hφ hCn hCφ hCJ,
      fp_change_of_variables_ftc F_den f_den φ J a b hFd hφ hCd hCφ hCJ]
  · intro ε hε
    have hJacPos : ∀ t : ℝ, 0 < nonlinearGaugeSliceJac t := fun t => by
      unfold nonlinearGaugeSliceJac
      nlinarith [sq_nonneg t]
    have hJacNe : nonlinearGaugeSliceJac 0 ≠ nonlinearGaugeSliceJac 1 := by
      unfold nonlinearGaugeSliceJac
      norm_num
    have hPhi0 : nonlinearGaugeSliceMap 0 = 0 := by
      unfold nonlinearGaugeSliceMap
      norm_num
    have hPhi1 : nonlinearGaugeSliceMap 1 = 2 := by
      unfold nonlinearGaugeSliceMap
      norm_num
    have hIntObsY : (∫ y in (0 : ℝ)..2, curvedDeficitObservable ε y) = 2 * ε := by
      have hD : ∀ y ∈ Set.uIcc (0 : ℝ) 2,
          HasDerivAt (fun s : ℝ => ε * (s ^ 2 / 2)) (curvedDeficitObservable ε y) y := by
        intro y _
        unfold curvedDeficitObservable
        have h2 : HasDerivAt (fun s : ℝ => s ^ 2) (2 * y) y := by simpa using hasDerivAt_pow 2 y
        have hHalf : HasDerivAt (fun s : ℝ => s ^ 2 / 2) y y := by simpa using h2.div_const (2 : ℝ)
        exact hHalf.const_mul ε
      have hCont : Continuous (fun y : ℝ => curvedDeficitObservable ε y) := by
        unfold curvedDeficitObservable
        fun_prop
      rw [intervalIntegral.integral_eq_sub_of_hasDerivAt hD (hCont.intervalIntegrable 0 2)]
      ring
    have hInt1_02 : (∫ _y in (0 : ℝ)..2, (1 : ℝ)) = 2 := by simp
    have hInt1_01 : (∫ _t in (0 : ℝ)..1, (1 : ℝ)) = 1 := by simp
    have hIntNumFP :
        (∫ t in (0 : ℝ)..1,
          curvedDeficitObservable ε (nonlinearGaugeSliceMap t) * nonlinearGaugeSliceJac t) = 2 * ε := by
      have hFn : ∀ y : ℝ, HasDerivAt (fun s : ℝ => ε * (s ^ 2 / 2)) (curvedDeficitObservable ε y) y := by
        intro y
        unfold curvedDeficitObservable
        have h2 : HasDerivAt (fun s : ℝ => s ^ 2) (2 * y) y := by simpa using hasDerivAt_pow 2 y
        have hHalf : HasDerivAt (fun s : ℝ => s ^ 2 / 2) y y := by simpa using h2.div_const (2 : ℝ)
        exact hHalf.const_mul ε
      have hEq := fp_change_of_variables_ftc (fun s => ε * (s ^ 2 / 2))
        (fun y => curvedDeficitObservable ε y) nonlinearGaugeSliceMap
        nonlinearGaugeSliceJac 0 1 hFn nonlinear_slice_hasDerivAt
        (by unfold curvedDeficitObservable; fun_prop)
        (by unfold nonlinearGaugeSliceMap; fun_prop)
        (by unfold nonlinearGaugeSliceJac; fun_prop)
      simpa [hPhi0, hPhi1, hIntObsY] using hEq
    have hIntDenFP : (∫ t in (0 : ℝ)..1, nonlinearGaugeSliceJac t) = 2 := by
      have hFd : ∀ y : ℝ, HasDerivAt (fun s : ℝ => s) 1 y := fun y => hasDerivAt_id y
      have hEq := fp_change_of_variables_ftc id (fun _ => (1 : ℝ)) nonlinearGaugeSliceMap
        nonlinearGaugeSliceJac 0 1 hFd nonlinear_slice_hasDerivAt continuous_const
        (by unfold nonlinearGaugeSliceMap; fun_prop) (by unfold nonlinearGaugeSliceJac; fun_prop)
      simpa [hPhi0, hPhi1, hInt1_02] using hEq
    have hIntNoFP :
        (∫ t in (0 : ℝ)..1, curvedDeficitObservable ε (nonlinearGaugeSliceMap t)) = (3 / 4) * ε := by
      have hD : ∀ t ∈ Set.uIcc (0 : ℝ) 1,
          HasDerivAt (fun s : ℝ => ε * (s ^ 2 / 2 + s ^ 4 / 4))
            (curvedDeficitObservable ε (nonlinearGaugeSliceMap t)) t := by
        intro t _
        unfold curvedDeficitObservable nonlinearGaugeSliceMap
        have h2 : HasDerivAt (fun s : ℝ => s ^ 2 / 2) t t := by
          have hp : HasDerivAt (fun s : ℝ => s ^ 2) (2 * t) t := by simpa using hasDerivAt_pow 2 t
          simpa using hp.div_const (2 : ℝ)
        have h4 : HasDerivAt (fun s : ℝ => s ^ 4 / 4) (t ^ 3) t := by
          have hp : HasDerivAt (fun s : ℝ => s ^ 4) (4 * t ^ 3) t := by simpa using hasDerivAt_pow 4 t
          simpa using hp.div_const (4 : ℝ)
        exact (h2.add h4).const_mul ε
      have hCont : Continuous (fun t : ℝ => curvedDeficitObservable ε (nonlinearGaugeSliceMap t)) := by
        unfold curvedDeficitObservable nonlinearGaugeSliceMap
        fun_prop
      rw [intervalIntegral.integral_eq_sub_of_hasDerivAt hD (hCont.intervalIntegrable 0 1)]
      ring
    refine ⟨hJacPos, hJacNe, ?_, ?_, ?_, by linarith⟩
    · rw [hIntNumFP, hIntDenFP]
      ring
    · rw [hIntObsY, hInt1_02]
      ring
    · rw [hIntNoFP, hInt1_01]
      ring
  · intro sheet r θ₀ hr
    have hJump := principalCutJump_nonzero r hr
    exact ⟨(sheetSqrt_shift_two_pi sheet r θ₀).1, sheetSqrt_shift_four_pi sheet r θ₀,
      sheetSqrt_four_pi_cauchy_zero sheet r θ₀, hJump.1, hJump.2⟩

/-! ## Section 3: Einstein-Frame 5D Casimir de Sitter Uplift and Second-Derivative Coupled Hessian -/

/-- Einstein-frame rescaled 2-modulus warped `{3,3,3,4,3}` effective potential with Tier-2 uplift
    `U_up * exp(-2*(phi - phi_0))` (vanishing as `phi -> infinity`), Goldberger-Wise wall
    `B * exp(-6*(phi - phi_0))`, Tier-1 brane/flux/curvature term `1/(4 sigma^4) - 1/(2 sigma^2) + 1/4`,
    and 5D negative bulk Casimir term with explicit off-diagonal warp-shape cross-coupling
    `alphaW * (sigma - 1) * (phi - phi_0)`. An optional constant UV shift `Lambda_uv` is included
    to formalize the exact UV-residual scope boundary. -/
def warpedCasimirPotential (Λuv Uup B cCas αW φ₀ φ σ : ℝ) : ℝ :=
  Λuv + Uup * Real.exp (-2 * (φ - φ₀)) +
    Real.exp (-4 * (φ - φ₀)) *
      (B * Real.exp (-2 * (φ - φ₀)) +
        ((1 / 4 : ℝ) / σ ^ 4 - (1 / 2 : ℝ) / σ ^ 2 + (1 / 4 : ℝ)) -
        cCas * (1 + αW * (σ - 1) * (φ - φ₀)) / φ ^ 4)

/-- Exact Goldberger-Wise benchmark coefficient at `phi_0 = 16`, `beta = 2`, `eps_ds = 1/50`, `c_Cas = 1`:
    `B = ((2 - 1/25 + 4/16) / 4) / 16^4 = 221 / (400 * 16^4) = 221 / 26214400`. -/
def benchmarkBGW : ℝ := 221 / 26214400

/-- Exact Tier-2 Einstein-frame uplift coefficient at `phi_0 = 16`, `beta = 2`, `eps_ds = 1/50`, `c_Cas = 1`:
    `U_up = (1 + 1/50 - 221/400) / 16^4 = 187 / (400 * 16^4) = 187 / 26214400`. -/
def benchmarkUup : ℝ := 187 / 26214400

/-- Nonzero off-diagonal warp-shape mixing coefficient `alpha_W = 1/4`. -/
def benchmarkAlphaW : ℝ := 1 / 4

/-- Analytic first partial derivative `dV / dphi(phi, 1)` of `warpedCasimirPotential` along `sigma = 1`. -/
def benchmarkGradPhiAtSigma1 (Uup B cCas φ : ℝ) : ℝ :=
  -2 * Uup * Real.exp (-2 * (φ - 16)) - 6 * B * Real.exp (-6 * (φ - 16)) +
    cCas * Real.exp (-4 * (φ - 16)) * (4 / φ ^ 4 + 4 / φ ^ 5)

/-- Analytic first partial derivative `dV / dsigma(phi, sigma)` of `warpedCasimirPotential`. -/
def benchmarkGradSigma (cCas αW φ σ : ℝ) : ℝ :=
  Real.exp (-4 * (φ - 16)) *
    (-1 / σ ^ 5 + 1 / σ ^ 3 - cCas * αW * (φ - 16) / φ ^ 4)

/-- Exact coupled `2 x 2` bare Hessian of `warpedCasimirPotential` at `(phi = 16, sigma = 1)`,
    proven below via `HasDerivAt` of all three second partial derivatives:
    - `H_11 = d^2 V / dphi^2 = 15291 / (25600 * 16^4)`? Checked exactly:
      `4 * U_up + 36 * B - (16 + 32/16 + 20/256) / 16^4 = (748/400 + 7956/400 - 18 - 5/64) / 16^4 = 11783 / (3200 * 16^4) = 11783 / 209715200`
    - `H_12 = d^2 V / (dphi dsigma) = -alpha_W / 16^4 = -1 / 262144 != 0`
    - `H_22 = d^2 V / dsigma^2 = 5 - 3 = 2`. -/
def benchmarkBareHessian : Matrix (Fin 2) (Fin 2) ℝ :=
  ![ ![11783 / 209715200, -1 / 262144],
     ![-1 / 262144, 2] ]

/-- Non-circular rank-2 PSD KK-Hessian Schur-complement matrix `S_kk` with nonzero off-diagonal
    coupling `S_kk = ![![1/20000, 1/500000], ![1/500000, 1/5]]`. -/
def benchmarkKkRelaxMatrix : Matrix (Fin 2) (Fin 2) ℝ :=
  ![ ![1 / 20000, 1 / 500000],
     ![1 / 500000, 1 / 5] ]

/-- Relaxed `2 x 2` effective Hessian `H_relaxed(delta) = H_bare - delta • S_kk` constructed
    directly by matrix subtraction from `benchmarkBareHessian` and `benchmarkKkRelaxMatrix`. -/
def benchmarkRelaxedHessian (δ : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  benchmarkBareHessian - δ • benchmarkKkRelaxMatrix

private theorem sylvester_2x2_pos_def (H : Matrix (Fin 2) (Fin 2) ℝ)
    (hSym : H 0 1 = H 1 0) (h00 : 0 < H 0 0) (hDet : 0 < H.det)
    (v : Fin 2 → ℝ) (hv : v ≠ 0) :
    0 < dotProduct v (H *ᵥ v) := by
  have hDetExp : H.det = H 0 0 * H 1 1 - H 0 1 * H 1 0 := Matrix.det_fin_two H
  have hQuad :
      dotProduct v (H *ᵥ v) =
        H 0 0 * (v 0) ^ 2 + 2 * H 0 1 * v 0 * v 1 + H 1 1 * (v 1) ^ 2 := by
    simp [dotProduct, Matrix.mulVec, Fin.sum_univ_two, hSym]
    ring
  have hIdentity :
      H 0 0 * dotProduct v (H *ᵥ v) =
        (H 0 0 * v 0 + H 0 1 * v 1) ^ 2 + H.det * (v 1) ^ 2 := by
    rw [hQuad, hDetExp, hSym]
    ring
  have hNe : v 0 ≠ 0 ∨ v 1 ≠ 0 := by
    by_contra hAll
    push Not at hAll
    apply hv
    ext i
    fin_cases i
    · exact hAll.1
    · exact hAll.2
  have hProdPos : 0 < H 0 0 * dotProduct v (H *ᵥ v) := by
    rw [hIdentity]
    rcases hNe with hv0 | hv1
    · by_cases h1 : v 1 = 0
      · have hTerm : 0 < (H 0 0 * v 0 + H 0 1 * v 1) ^ 2 := by
          rw [h1]
          have hNz : H 0 0 * v 0 + H 0 1 * 0 ≠ 0 := by
            simpa using mul_ne_zero h00.ne' hv0
          exact sq_pos_of_ne_zero hNz
        nlinarith [sq_nonneg (v 1)]
      · have h2 : 0 < H.det * (v 1) ^ 2 := mul_pos hDet (sq_pos_of_ne_zero h1)
        nlinarith [sq_nonneg (H 0 0 * v 0 + H 0 1 * v 1)]
    · have h2 : 0 < H.det * (v 1) ^ 2 := mul_pos hDet (sq_pos_of_ne_zero hv1)
      nlinarith [sq_nonneg (H 0 0 * v 0 + H 0 1 * v 1)]
  nlinarith

private theorem benchmark_dphi_hasDerivAt (Λuv Uup B cCas αW φ : ℝ) (hφ : φ ≠ 0) :
    HasDerivAt
      (fun x : ℝ => warpedCasimirPotential Λuv Uup B cCas αW 16 x 1)
      (benchmarkGradPhiAtSigma1 Uup B cCas φ) φ := by
  unfold warpedCasimirPotential benchmarkGradPhiAtSigma1
  have hFunEq :
      (fun x : ℝ =>
        Λuv + Uup * Real.exp (-2 * (x - 16)) +
          Real.exp (-4 * (x - 16)) *
            (B * Real.exp (-2 * (x - 16)) +
              ((1 / 4 : ℝ) / (1 : ℝ) ^ 4 - (1 / 2 : ℝ) / (1 : ℝ) ^ 2 + (1 / 4 : ℝ)) -
              cCas * (1 + αW * (1 - 1) * (x - 16)) / x ^ 4)) =
      (fun x : ℝ =>
        Λuv + Uup * Real.exp (-2 * (x - 16)) + B * Real.exp (-6 * (x - 16)) -
          cCas * (Real.exp (-4 * (x - 16)) * (x ^ 4)⁻¹)) := by
    funext x
    have hExp6 : Real.exp (-4 * (x - 16)) * Real.exp (-2 * (x - 16)) = Real.exp (-6 * (x - 16)) := by
      rw [← Real.exp_add]
      congr 1
      ring
    have hT : ((1 / 4 : ℝ) / (1 : ℝ) ^ 4 - (1 / 2 : ℝ) / (1 : ℝ) ^ 2 + (1 / 4 : ℝ)) = 0 := by norm_num
    rw [hT, sub_self, mul_zero, zero_mul, add_zero, mul_one, div_eq_mul_inv]
    calc
      Λuv + Uup * Real.exp (-2 * (x - 16)) +
          Real.exp (-4 * (x - 16)) * (B * Real.exp (-2 * (x - 16)) + 0 - cCas * (x ^ 4)⁻¹) =
          Λuv + Uup * Real.exp (-2 * (x - 16)) +
            B * (Real.exp (-4 * (x - 16)) * Real.exp (-2 * (x - 16))) -
            cCas * (Real.exp (-4 * (x - 16)) * (x ^ 4)⁻¹) := by ring
      _ = Λuv + Uup * Real.exp (-2 * (x - 16)) + B * Real.exp (-6 * (x - 16)) -
            cCas * (Real.exp (-4 * (x - 16)) * (x ^ 4)⁻¹) := by rw [hExp6]
  rw [hFunEq]
  have hE2 : HasDerivAt (fun x : ℝ => Real.exp (-2 * (x - 16))) (Real.exp (-2 * (φ - 16)) * (-2)) φ := by
    have hL : HasDerivAt (fun x : ℝ => -2 * (x - 16)) (-2) φ := by
      simpa using ((hasDerivAt_id φ).sub_const (16 : ℝ)).const_mul (-2 : ℝ)
    exact hL.exp
  have hE6 : HasDerivAt (fun x : ℝ => Real.exp (-6 * (x - 16))) (Real.exp (-6 * (φ - 16)) * (-6)) φ := by
    have hL : HasDerivAt (fun x : ℝ => -6 * (x - 16)) (-6) φ := by
      simpa using ((hasDerivAt_id φ).sub_const (16 : ℝ)).const_mul (-6 : ℝ)
    exact hL.exp
  have hE4 : HasDerivAt (fun x : ℝ => Real.exp (-4 * (x - 16))) (Real.exp (-4 * (φ - 16)) * (-4)) φ := by
    have hL : HasDerivAt (fun x : ℝ => -4 * (x - 16)) (-4) φ := by
      simpa using ((hasDerivAt_id φ).sub_const (16 : ℝ)).const_mul (-4 : ℝ)
    exact hL.exp
  have hP4 : HasDerivAt (fun x : ℝ => x ^ 4) (4 * φ ^ 3) φ := by simpa using hasDerivAt_pow 4 φ
  have hInv4 : HasDerivAt (fun x : ℝ => (x ^ 4)⁻¹) (-(4 * φ ^ 3) / (φ ^ 4) ^ 2) φ :=
    hP4.inv (pow_ne_zero 4 hφ)
  have hFull := (((hasDerivAt_const φ Λuv).add (hE2.const_mul Uup)).add (hE6.const_mul B)).sub
    ((hE4.mul hInv4).const_mul cCas)
  have hEq :
      0 + Uup * (Real.exp (-2 * (φ - 16)) * (-2)) + B * (Real.exp (-6 * (φ - 16)) * (-6)) -
        cCas * (Real.exp (-4 * (φ - 16)) * (-4) * (φ ^ 4)⁻¹ +
          Real.exp (-4 * (φ - 16)) * (-(4 * φ ^ 3) / (φ ^ 4) ^ 2)) =
      -2 * Uup * Real.exp (-2 * (φ - 16)) - 6 * B * Real.exp (-6 * (φ - 16)) +
        cCas * Real.exp (-4 * (φ - 16)) * (4 / φ ^ 4 + 4 / φ ^ 5) := by
    field_simp [hφ]
    ring
  rw [hEq] at hFull
  exact hFull

private theorem benchmark_d2phi_hasDerivAt :
    HasDerivAt
      (fun x : ℝ => benchmarkGradPhiAtSigma1 benchmarkUup benchmarkBGW 1 x)
      (benchmarkBareHessian 0 0) 16 := by
  unfold benchmarkGradPhiAtSigma1 benchmarkBareHessian benchmarkUup benchmarkBGW
  have hE2 : HasDerivAt (fun x : ℝ => Real.exp (-2 * (x - 16))) (Real.exp (-2 * ((16 : ℝ) - 16)) * (-2)) 16 := by
    have hL : HasDerivAt (fun x : ℝ => -2 * (x - 16)) (-2) 16 := by
      simpa using ((hasDerivAt_id (16 : ℝ)).sub_const (16 : ℝ)).const_mul (-2 : ℝ)
    exact hL.exp
  have hE6 : HasDerivAt (fun x : ℝ => Real.exp (-6 * (x - 16))) (Real.exp (-6 * ((16 : ℝ) - 16)) * (-6)) 16 := by
    have hL : HasDerivAt (fun x : ℝ => -6 * (x - 16)) (-6) 16 := by
      simpa using ((hasDerivAt_id (16 : ℝ)).sub_const (16 : ℝ)).const_mul (-6 : ℝ)
    exact hL.exp
  have hE4 : HasDerivAt (fun x : ℝ => Real.exp (-4 * (x - 16))) (Real.exp (-4 * ((16 : ℝ) - 16)) * (-4)) 16 := by
    have hL : HasDerivAt (fun x : ℝ => -4 * (x - 16)) (-4) 16 := by
      simpa using ((hasDerivAt_id (16 : ℝ)).sub_const (16 : ℝ)).const_mul (-4 : ℝ)
    exact hL.exp
  have hP4 : HasDerivAt (fun x : ℝ => x ^ 4) (4 * (16 : ℝ) ^ 3) 16 := by simpa using hasDerivAt_pow 4 (16 : ℝ)
  have hInv4 : HasDerivAt (fun x : ℝ => (x ^ 4)⁻¹) (-(4 * (16 : ℝ) ^ 3) / ((16 : ℝ) ^ 4) ^ 2) 16 :=
    hP4.inv (by norm_num)
  have hP5 : HasDerivAt (fun x : ℝ => x ^ 5) (5 * (16 : ℝ) ^ 4) 16 := by simpa using hasDerivAt_pow 5 (16 : ℝ)
  have hInv5 : HasDerivAt (fun x : ℝ => (x ^ 5)⁻¹) (-(5 * (16 : ℝ) ^ 4) / ((16 : ℝ) ^ 5) ^ 2) 16 :=
    hP5.inv (by norm_num)
  have hTerm := (hInv4.const_mul (4 : ℝ)).add (hInv5.const_mul (4 : ℝ))
  have hFunEq :
      (fun x : ℝ =>
        -2 * (187 / 26214400 : ℝ) * Real.exp (-2 * (x - 16)) -
          6 * (221 / 26214400 : ℝ) * Real.exp (-6 * (x - 16)) +
          1 * Real.exp (-4 * (x - 16)) * (4 / x ^ 4 + 4 / x ^ 5)) =
      (fun x : ℝ =>
        (-2 * (187 / 26214400 : ℝ)) * Real.exp (-2 * (x - 16)) -
          (6 * (221 / 26214400 : ℝ)) * Real.exp (-6 * (x - 16)) +
          Real.exp (-4 * (x - 16)) * (4 * (x ^ 4)⁻¹ + 4 * (x ^ 5)⁻¹)) := by
    funext x
    simp [div_eq_mul_inv]
  rw [hFunEq]
  have hFull := ((hE2.const_mul (-2 * (187 / 26214400 : ℝ))).sub
    (hE6.const_mul (6 * (221 / 26214400 : ℝ)))).add (hE4.mul hTerm)
  have hVal :
      -2 * (187 / 26214400 : ℝ) * (Real.exp (-2 * ((16 : ℝ) - 16)) * (-2)) -
        6 * (221 / 26214400 : ℝ) * (Real.exp (-6 * ((16 : ℝ) - 16)) * (-6)) +
        (Real.exp (-4 * ((16 : ℝ) - 16)) * (-4) * (4 * ((16 : ℝ) ^ 4)⁻¹ + 4 * ((16 : ℝ) ^ 5)⁻¹) +
          Real.exp (-4 * ((16 : ℝ) - 16)) *
            (4 * (-(4 * (16 : ℝ) ^ 3) / ((16 : ℝ) ^ 4) ^ 2) +
              4 * (-(5 * (16 : ℝ) ^ 4) / ((16 : ℝ) ^ 5) ^ 2))) =
      (![![(11783 / 209715200 : ℝ), -1 / 262144], ![-1 / 262144, 2]] : Matrix (Fin 2) (Fin 2) ℝ) 0 0 := by
    simp only [Matrix.cons_val_zero]
    norm_num
  rw [hVal] at hFull
  exact hFull

private theorem benchmark_dsigma_hasDerivAt (Λuv Uup B cCas αW φ σ : ℝ) (hσ : σ ≠ 0) :
    HasDerivAt
      (fun s : ℝ => warpedCasimirPotential Λuv Uup B cCas αW 16 φ s)
      (benchmarkGradSigma cCas αW φ σ) σ := by
  unfold warpedCasimirPotential benchmarkGradSigma
  have hFunEq :
      (fun s : ℝ =>
        Λuv + Uup * Real.exp (-2 * (φ - 16)) +
          Real.exp (-4 * (φ - 16)) *
            (B * Real.exp (-2 * (φ - 16)) +
              ((1 / 4 : ℝ) / s ^ 4 - (1 / 2 : ℝ) / s ^ 2 + (1 / 4 : ℝ)) -
              cCas * (1 + αW * (s - 1) * (φ - 16)) / φ ^ 4)) =
      (fun s : ℝ =>
        (Λuv + Uup * Real.exp (-2 * (φ - 16))) +
          Real.exp (-4 * (φ - 16)) *
            (((B * Real.exp (-2 * (φ - 16)) + (1 / 4 : ℝ) - cCas / φ ^ 4) +
              ((1 / 4 : ℝ) * (s ^ 4)⁻¹ - (1 / 2 : ℝ) * (s ^ 2)⁻¹)) -
              (cCas * αW * (φ - 16) / φ ^ 4) * (s - 1))) := by
    funext s
    simp [div_eq_mul_inv]
    ring
  rw [hFunEq]
  have hP4 : HasDerivAt (fun s : ℝ => s ^ 4) (4 * σ ^ 3) σ := by simpa using hasDerivAt_pow 4 σ
  have hInv4 : HasDerivAt (fun s : ℝ => (s ^ 4)⁻¹) (-(4 * σ ^ 3) / (σ ^ 4) ^ 2) σ :=
    hP4.inv (pow_ne_zero 4 hσ)
  have hP2 : HasDerivAt (fun s : ℝ => s ^ 2) (2 * σ ^ 1) σ := by simpa using hasDerivAt_pow 2 σ
  have hInv2 : HasDerivAt (fun s : ℝ => (s ^ 2)⁻¹) (-(2 * σ ^ 1) / (σ ^ 2) ^ 2) σ :=
    hP2.inv (pow_ne_zero 2 hσ)
  have hLin : HasDerivAt (fun s : ℝ => s - 1) 1 σ := (hasDerivAt_id σ).sub_const (1 : ℝ)
  have hInner := ((hasDerivAt_const σ (B * Real.exp (-2 * (φ - 16)) + (1 / 4 : ℝ) - cCas / φ ^ 4)).add
    ((hInv4.const_mul (1 / 4 : ℝ)).sub (hInv2.const_mul (1 / 2 : ℝ)))).sub
    (hLin.const_mul (cCas * αW * (φ - 16) / φ ^ 4))
  have hFull := (hasDerivAt_const σ (Λuv + Uup * Real.exp (-2 * (φ - 16)))).add
    (hInner.const_mul (Real.exp (-4 * (φ - 16))))
  have hEq :
      0 + Real.exp (-4 * (φ - 16)) *
        (0 + ((1 / 4 : ℝ) * (-(4 * σ ^ 3) / (σ ^ 4) ^ 2) -
          (1 / 2 : ℝ) * (-(2 * σ ^ 1) / (σ ^ 2) ^ 2)) -
          cCas * αW * (φ - 16) / φ ^ 4 * 1) =
      Real.exp (-4 * (φ - 16)) * (-1 / σ ^ 5 + 1 / σ ^ 3 - cCas * αW * (φ - 16) / φ ^ 4) := by
    field_simp [hσ]
    ring
  rw [hEq] at hFull
  exact hFull

private theorem benchmark_d2sigma_hasDerivAt :
    HasDerivAt
      (fun s : ℝ => benchmarkGradSigma 1 benchmarkAlphaW 16 s)
      (benchmarkBareHessian 1 1) 1 := by
  unfold benchmarkGradSigma benchmarkBareHessian benchmarkAlphaW
  have hFunEq :
      (fun s : ℝ =>
        Real.exp (-4 * ((16 : ℝ) - 16)) *
          (-1 / s ^ 5 + 1 / s ^ 3 - 1 * (1 / 4 : ℝ) * ((16 : ℝ) - 16) / (16 : ℝ) ^ 4)) =
      (fun s : ℝ => -(s ^ 5)⁻¹ + (s ^ 3)⁻¹) := by
    funext s
    simp [div_eq_mul_inv]
  rw [hFunEq]
  have hP5 : HasDerivAt (fun s : ℝ => s ^ 5) (5 * (1 : ℝ) ^ 4) 1 := by simpa using hasDerivAt_pow 5 (1 : ℝ)
  have hInv5 : HasDerivAt (fun s : ℝ => (s ^ 5)⁻¹) (-(5 * (1 : ℝ) ^ 4) / ((1 : ℝ) ^ 5) ^ 2) 1 :=
    hP5.inv (by norm_num)
  have hP3 : HasDerivAt (fun s : ℝ => s ^ 3) (3 * (1 : ℝ) ^ 2) 1 := by simpa using hasDerivAt_pow 3 (1 : ℝ)
  have hInv3 : HasDerivAt (fun s : ℝ => (s ^ 3)⁻¹) (-(3 * (1 : ℝ) ^ 2) / ((1 : ℝ) ^ 3) ^ 2) 1 :=
    hP3.inv (by norm_num)
  have hFull := hInv5.neg.add hInv3
  have hVal :
      -(-(5 * (1 : ℝ) ^ 4) / ((1 : ℝ) ^ 5) ^ 2) + -(3 * (1 : ℝ) ^ 2) / ((1 : ℝ) ^ 3) ^ 2 =
      (![![(11783 / 209715200 : ℝ), -1 / 262144], ![-1 / 262144, 2]] : Matrix (Fin 2) (Fin 2) ℝ) 1 1 := by
    simp only [Matrix.cons_val_one, Matrix.cons_val_fin_one]
    norm_num
  rw [hVal] at hFull
  exact hFull

private theorem benchmark_dmixed_hasDerivAt :
    HasDerivAt
      (fun x : ℝ => benchmarkGradSigma 1 benchmarkAlphaW x 1)
      (benchmarkBareHessian 0 1) 16 := by
  unfold benchmarkGradSigma benchmarkBareHessian benchmarkAlphaW
  have hFunEq :
      (fun x : ℝ =>
        Real.exp (-4 * (x - 16)) *
          (-1 / (1 : ℝ) ^ 5 + 1 / (1 : ℝ) ^ 3 - 1 * (1 / 4 : ℝ) * (x - 16) / x ^ 4)) =
      (fun x : ℝ => -(1 / 4 : ℝ) * (Real.exp (-4 * (x - 16)) * ((x - 16) * (x ^ 4)⁻¹))) := by
    funext x
    simp [div_eq_mul_inv]
    ring
  rw [hFunEq]
  have hE4 : HasDerivAt (fun x : ℝ => Real.exp (-4 * (x - 16))) (Real.exp (-4 * ((16 : ℝ) - 16)) * (-4)) 16 := by
    have hL : HasDerivAt (fun x : ℝ => -4 * (x - 16)) (-4) 16 := by
      simpa using ((hasDerivAt_id (16 : ℝ)).sub_const (16 : ℝ)).const_mul (-4 : ℝ)
    exact hL.exp
  have hSub : HasDerivAt (fun x : ℝ => x - 16) 1 16 := (hasDerivAt_id (16 : ℝ)).sub_const (16 : ℝ)
  have hP4 : HasDerivAt (fun x : ℝ => x ^ 4) (4 * (16 : ℝ) ^ 3) 16 := by simpa using hasDerivAt_pow 4 (16 : ℝ)
  have hInv4 : HasDerivAt (fun x : ℝ => (x ^ 4)⁻¹) (-(4 * (16 : ℝ) ^ 3) / ((16 : ℝ) ^ 4) ^ 2) 16 :=
    hP4.inv (by norm_num)
  have hFull := (hE4.mul (hSub.mul hInv4)).const_mul (-(1 / 4 : ℝ))
  have hVal :
      -(1 / 4 : ℝ) *
        (Real.exp (-4 * ((16 : ℝ) - 16)) * (-4) * (((16 : ℝ) - 16) * ((16 : ℝ) ^ 4)⁻¹) +
          Real.exp (-4 * ((16 : ℝ) - 16)) *
            (1 * ((16 : ℝ) ^ 4)⁻¹ + ((16 : ℝ) - 16) * (-(4 * (16 : ℝ) ^ 3) / ((16 : ℝ) ^ 4) ^ 2))) =
      (![![(11783 / 209715200 : ℝ), -1 / 262144], ![-1 / 262144, 2]] : Matrix (Fin 2) (Fin 2) ℝ) 0 1 := by
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_fin_one]
    norm_num
  rw [hVal] at hFull
  exact hFull

/-- Headline Theorem 3: Two-tiered near-cancellation plus negative 5D bulk Casimir de Sitter
    uplift, exact second-derivative `HasDerivAt` link to the coupled `2 x 2` Hessian (with
    strictly nonzero off-diagonal `H_12 = -1 / 262144`), non-circular KK-Hessian matrix
    relaxation `H_relaxed(delta) = H_bare - delta • S_kk`, paired negative controls, and explicit
    cosmological-constant UV-residual scope boundary. -/
theorem thm_hercd_casimir_desitter_uplift_and_warp_constraint_stability :
    (0 < warpedCasimirPotential 0 benchmarkUup benchmarkBGW 1 benchmarkAlphaW 16 16 1 ∧
      HasDerivAt (fun φ : ℝ => warpedCasimirPotential 0 benchmarkUup benchmarkBGW 1 benchmarkAlphaW 16 φ 1) 0 16 ∧
      HasDerivAt (fun σ : ℝ => warpedCasimirPotential 0 benchmarkUup benchmarkBGW 1 benchmarkAlphaW 16 16 σ) 0 1 ∧
      HasDerivAt (fun φ : ℝ => benchmarkGradPhiAtSigma1 benchmarkUup benchmarkBGW 1 φ) (benchmarkBareHessian 0 0) 16 ∧
      HasDerivAt (fun σ : ℝ => benchmarkGradSigma 1 benchmarkAlphaW 16 σ) (benchmarkBareHessian 1 1) 1 ∧
      HasDerivAt (fun φ : ℝ => benchmarkGradSigma 1 benchmarkAlphaW φ 1) (benchmarkBareHessian 0 1) 16 ∧
      benchmarkBareHessian 0 1 ≠ 0) ∧
    (∀ δ : ℝ, 0 ≤ δ → δ ≤ 1 →
      0 < benchmarkRelaxedHessian δ 0 0 ∧
      0 < (benchmarkRelaxedHessian δ).det ∧
      (∀ v : Fin 2 → ℝ, v ≠ 0 → 0 < dotProduct v ((benchmarkRelaxedHessian δ) *ᵥ v))) ∧
    (∀ φ : ℝ, φ ≠ 0 →
      deriv (fun x : ℝ => warpedCasimirPotential 0 benchmarkUup benchmarkBGW 0 benchmarkAlphaW 16 x 1) φ < 0) ∧
    (∀ δ : ℝ, 2 ≤ δ →
      (![(1 : ℝ), 0] ≠ (0 : Fin 2 → ℝ)) ∧
      dotProduct ![(1 : ℝ), 0] ((benchmarkRelaxedHessian δ) *ᵥ ![(1 : ℝ), 0]) < 0) ∧
    (∀ Λ_a Λ_b : ℝ, Λ_a ≠ Λ_b →
      HasDerivAt (fun φ : ℝ => warpedCasimirPotential Λ_a benchmarkUup benchmarkBGW 1 benchmarkAlphaW 16 φ 1) 0 16 ∧
      HasDerivAt (fun φ : ℝ => warpedCasimirPotential Λ_b benchmarkUup benchmarkBGW 1 benchmarkAlphaW 16 φ 1) 0 16 ∧
      warpedCasimirPotential Λ_a benchmarkUup benchmarkBGW 1 benchmarkAlphaW 16 16 1 ≠
        warpedCasimirPotential Λ_b benchmarkUup benchmarkBGW 1 benchmarkAlphaW 16 16 1) := by
  have hGradPhiZero : benchmarkGradPhiAtSigma1 benchmarkUup benchmarkBGW 1 16 = 0 := by
    unfold benchmarkGradPhiAtSigma1 benchmarkUup benchmarkBGW
    norm_num
  have hGradSigZero : benchmarkGradSigma 1 benchmarkAlphaW 16 1 = 0 := by
    unfold benchmarkGradSigma benchmarkAlphaW
    norm_num
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_, benchmark_d2phi_hasDerivAt, benchmark_d2sigma_hasDerivAt,
      benchmark_dmixed_hasDerivAt, ?_⟩
    · unfold warpedCasimirPotential benchmarkUup benchmarkBGW benchmarkAlphaW
      norm_num
    · have hD := benchmark_dphi_hasDerivAt 0 benchmarkUup benchmarkBGW 1 benchmarkAlphaW 16 (by norm_num)
      rwa [hGradPhiZero] at hD
    · have hD := benchmark_dsigma_hasDerivAt 0 benchmarkUup benchmarkBGW 1 benchmarkAlphaW 16 1 (by norm_num)
      rwa [hGradSigZero] at hD
    · unfold benchmarkBareHessian
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_fin_one]
      norm_num
  · intro δ hGe hLe
    have h00 : 0 < benchmarkRelaxedHessian δ 0 0 := by
      unfold benchmarkRelaxedHessian benchmarkBareHessian benchmarkKkRelaxMatrix
      simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, Matrix.cons_val_zero]
      nlinarith
    have hDet : 0 < (benchmarkRelaxedHessian δ).det := by
      rw [Matrix.det_fin_two]
      unfold benchmarkRelaxedHessian benchmarkBareHessian benchmarkKkRelaxMatrix
      simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul,
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_fin_one]
      nlinarith
    have hSym : benchmarkRelaxedHessian δ 0 1 = benchmarkRelaxedHessian δ 1 0 := by
      unfold benchmarkRelaxedHessian benchmarkBareHessian benchmarkKkRelaxMatrix
      simp
    refine ⟨h00, hDet, fun v hv => sylvester_2x2_pos_def (benchmarkRelaxedHessian δ) hSym h00 hDet v hv⟩
  · intro φ hφ
    have hD := benchmark_dphi_hasDerivAt 0 benchmarkUup benchmarkBGW 0 benchmarkAlphaW φ hφ
    rw [hD.deriv]
    unfold benchmarkGradPhiAtSigma1 benchmarkUup benchmarkBGW
    have hE2 : 0 < Real.exp (-2 * (φ - 16)) := Real.exp_pos _
    have hE6 : 0 < Real.exp (-6 * (φ - 16)) := Real.exp_pos _
    nlinarith
  · intro δ hGe2
    refine ⟨?_, ?_⟩
    · intro hEq
      have h0 : (![(1 : ℝ), 0] : Fin 2 → ℝ) 0 = (0 : Fin 2 → ℝ) 0 := congrFun hEq 0
      norm_num at h0
    · unfold benchmarkRelaxedHessian benchmarkBareHessian benchmarkKkRelaxMatrix
      simp [dotProduct, Matrix.mulVec, Fin.sum_univ_two]
      nlinarith
  · intro Λ_a Λ_b hNe
    have hDa := benchmark_dphi_hasDerivAt Λ_a benchmarkUup benchmarkBGW 1 benchmarkAlphaW 16 (by norm_num)
    have hDb := benchmark_dphi_hasDerivAt Λ_b benchmarkUup benchmarkBGW 1 benchmarkAlphaW 16 (by norm_num)
    rw [hGradPhiZero] at hDa hDb
    refine ⟨hDa, hDb, ?_⟩
    unfold warpedCasimirPotential
    intro hEq
    apply hNe
    linarith

end HyperboloidalExcisionRingdownAndCasimirDeSitterUplift
end Vibe

end