module

public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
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
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.LinearAlgebra.Matrix.NonsingularInverse
import Mathlib.MeasureTheory.Integral.IntervalIntegral.FundThmCalculus
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Backreacting `D_4` Horizon Evaporation, Off-Center Curved Gribov Horizon, and Multi-Sheet Continuation

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) Fixed-dimension unitary bipartite conservation (`N_H(k) + N_R(k) = N_0`), unitary Page
    envelope turnover (`min(k, N_0 - k)`) vs thermal Hawking growth (`k`), the discrete
    negative-specific-heat emission clock `backreactingClock N_0 gamma k = sum_{j < k} sqrt(1 - gamma * j / N_0)`
    with strict backreacting Page-time advance and rational enclosure for `(N_0 = 10, k = 5)`, plus
    Sen's 4D Schwarzschild 1-loop logarithmic trace coefficients (`1/90`, `7/360`, `-13/90`,
    `106/45`, `77/90`) derived directly from the 4D Seeley-DeWitt `a_4` heat-kernel trace formula;
(2) An orthogonally rotated `2 x 2` symmetric Faddeev-Popov pencil `Q^T * diag(lambda_0 - s * kappa, lambda_1) * Q`
    coupled directly via `mu(s) = -fpLowestEig lambda_0 kappa s = s * kappa - lambda_0` to a 1D
    supercritical pitchfork Gribov-copy bifurcation, proving determinant sign flip, Sylvester
    inertia transition, exact 3-copy branching past `s_G`, and Poincare-Hopf index sum `+1` vs
    unsigned overcount `3` instantiated directly on the 3 pitchfork Jacobian values `![-mu, 2*mu, 2*mu]`;
(3) The 2-sheeted Riemann square-root cover `Z_2` monodromy with half-period Riemann-sum and
    continuous `4 pi` Cauchy cancellation vs nonzero `2 pi` integral and principal-branch jump.

Does not prove: Continuum (`a -> 0`) 4D diffeomorphism-invariant quantum gravity path-integral
measure, microscopic automaton derivation of continuum 4D dynamical Schwarzschild metric
backreaction, 10-qubit statevector SVD or Hayden-Preskill/remnant-echo numerics, curved 4D `S^4`
nonlinear Hessian derivation of the Faddeev-Popov operator (Theorem 2 formalizes an orthogonally
rotated `2 x 2` symmetric pencil coupled to a 1D supercritical pitchfork model), 4D
Kuhn-Freudenthal simplicial refinement or multi-vertex global Gribov-copy elimination, or
non-perturbative multi-modulus complexified Regge Stokes-phenomenon continuation.

Headline theorems:
1. `Vibe.BackreactingD4HorizonAndLevel3ReggeGribov.thm_backreacting_page_time_advance_and_unitary_turnover`
2. `Vibe.BackreactingD4HorizonAndLevel3ReggeGribov.thm_curved_offcenter_faddeev_popov_gribov_horizon_and_sign_flip`
3. `Vibe.BackreactingD4HorizonAndLevel3ReggeGribov.thm_multisheet_sqrt_monodromy_and_cauchy_branch_preservation`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace BackreactingD4HorizonAndLevel3ReggeGribov

open scoped BigOperators Matrix

/-! ## Section 1: Fixed-Dimension Unitary Evaporation, Backreacting Clock, and Seeley-DeWitt `a_4` Sen Traces -/

/-- Remaining horizon register capacity `N_H(k) = N_0 - k` at emission step `k <= N_0`. -/
def horizonRegisterCount (N₀ k : ℕ) : ℕ :=
  N₀ - k

/-- Emitted radiation register count `N_R(k) = k`. -/
def radiationRegisterCount (k : ℕ) : ℕ :=
  k

/-- Unitary bipartite Page capacity envelope `min(k, N_0 - k)` on fixed total register `N_0`. -/
def unitaryPageEnvelope (N₀ k : ℕ) : ℕ :=
  min (radiationRegisterCount k) (horizonRegisterCount N₀ k)

/-- Paired non-unitary thermal Hawking entropy growth `k` (never turns over). -/
def thermalHawkingCount (k : ℕ) : ℕ :=
  k

/-- Exact discrete negative-specific-heat Schwarzschild emission clock matching Lab 1A:
    `t(N_0, gamma, k) = sum_{j < k} sqrt(1 - gamma * j / N_0)`. -/
def backreactingClock (N₀ : ℕ) (γ : ℝ) (k : ℕ) : ℝ :=
  ∑ j ∈ Finset.range k, Real.sqrt (1 - γ * (j : ℝ) / (N₀ : ℝ))

/-- 4D Ricci-flat Schwarzschild 1-loop Seeley-DeWitt `a_4` local logarithmic trace formula:
    `C_local = sign * chi * (2 * rank + 180 * tr(E^2)/E_4 + 30 * tr(Omega^2)/E_4) / 360`,
    where `chi = 2` gives `(1 / (16 * pi^2)) * int E_4 = 4` and local prefactor `2`. -/
def seeleyDeWittA4Schwarzschild (spinSign rank endomorphismRatio omegaRatio : ℝ) : ℝ :=
  spinSign * 2 * ((2 * rank + 180 * endomorphismRatio + 30 * omegaRatio) / 360)

/-- Real scalar 4D Schwarzschild trace coefficient (`rank = 1`, `tr(E^2)/E_4 = 0`, `tr(Omega^2)/E_4 = 0`). -/
def senRealScalar : ℝ :=
  seeleyDeWittA4Schwarzschild 1 1 0 0

/-- Dirac fermion 4D Schwarzschild trace coefficient (`sign = -1`, `rank = 4`, `tr(Omega_Dirac^2)/E_4 = -1/2`). -/
def senDiracFermion : ℝ :=
  seeleyDeWittA4Schwarzschild (-1) 4 0 (-(1 / 2))

/-- Weyl fermion 4D Schwarzschild trace coefficient (`(1/2) * Dirac`). -/
def senWeylFermion : ℝ :=
  (1 / 2 : ℝ) * senDiracFermion

/-- 1-form vector 4D Schwarzschild trace coefficient (`rank = 4`, `tr(Omega_vec^2)/E_4 = -1`). -/
def senOneFormVector : ℝ :=
  seeleyDeWittA4Schwarzschild 1 4 0 (-1)

/-- Maxwell vector 4D Schwarzschild trace coefficient (`1-form - 2 * scalar ghosts`). -/
def senMaxwellVector : ℝ :=
  senOneFormVector - 2 * senRealScalar

/-- Symmetric 2-tensor Lichnerowicz 4D Schwarzschild trace coefficient
    (`rank = 10`, `tr(E_Lich^2)/E_4 = 3`, `tr(Omega_{Sym^2}^2)/E_4 = -6`). -/
def senLichnerowiczSymTwo : ℝ :=
  seeleyDeWittA4Schwarzschild 1 10 3 (-6)

/-- Einstein graviton local 4D Schwarzschild trace coefficient (`Sym^2 - 2 * 1-form diffeomorphism ghosts`). -/
def senEinsteinGraviton : ℝ :=
  senLichnerowiczSymTwo - 2 * senOneFormVector

/-- 4D Schwarzschild microcanonical `SO(3)` rotational zero-mode shift (`-3 / 2`). -/
def senMicrocanonicalShift : ℝ :=
  -(3 / 2)

/-- 4D Schwarzschild microcanonical graviton coefficient `senEinsteinGraviton + senMicrocanonicalShift`. -/
def senGravitonMicrocanonical : ℝ :=
  senEinsteinGraviton + senMicrocanonicalShift

private lemma unitary_bipartite_conservation_and_turnover (N₀ : ℕ) (hN₀ : 2 ≤ N₀) :
    (∀ k : ℕ, k ≤ N₀ → horizonRegisterCount N₀ k + radiationRegisterCount k = N₀) ∧
    unitaryPageEnvelope N₀ 0 = 0 ∧
    unitaryPageEnvelope N₀ (N₀ / 2) = N₀ / 2 ∧
    unitaryPageEnvelope N₀ N₀ = 0 ∧
    (∀ k : ℕ, k ≤ N₀ → unitaryPageEnvelope N₀ k ≤ N₀ / 2) ∧
    (∀ k : ℕ, N₀ / 2 < k → k ≤ N₀ → unitaryPageEnvelope N₀ k < thermalHawkingCount k) ∧
    thermalHawkingCount N₀ = N₀ ∧
    0 < thermalHawkingCount N₀ ∧
    unitaryPageEnvelope N₀ N₀ ≠ thermalHawkingCount N₀ := by
  have hCons : ∀ k : ℕ, k ≤ N₀ → horizonRegisterCount N₀ k + radiationRegisterCount k = N₀ := by
    intro k hk
    unfold horizonRegisterCount radiationRegisterCount
    omega
  have hZero : unitaryPageEnvelope N₀ 0 = 0 := by
    unfold unitaryPageEnvelope radiationRegisterCount horizonRegisterCount
    simp
  have hPeak : unitaryPageEnvelope N₀ (N₀ / 2) = N₀ / 2 := by
    unfold unitaryPageEnvelope radiationRegisterCount horizonRegisterCount
    apply min_eq_left
    omega
  have hEnd : unitaryPageEnvelope N₀ N₀ = 0 := by
    unfold unitaryPageEnvelope radiationRegisterCount horizonRegisterCount
    simp
  have hBound : ∀ k : ℕ, k ≤ N₀ → unitaryPageEnvelope N₀ k ≤ N₀ / 2 := by
    intro k hk
    unfold unitaryPageEnvelope radiationRegisterCount horizonRegisterCount
    by_cases hHalf : k ≤ N₀ / 2
    · exact le_trans (min_le_left _ _) hHalf
    · exact le_trans (min_le_right _ _) (by omega)
  have hStrict : ∀ k : ℕ, N₀ / 2 < k → k ≤ N₀ → unitaryPageEnvelope N₀ k < thermalHawkingCount k := by
    intro k hkGt hkLe
    unfold unitaryPageEnvelope radiationRegisterCount horizonRegisterCount thermalHawkingCount
    have hMinRight : min k (N₀ - k) = N₀ - k := min_eq_right (by omega)
    rw [hMinRight]
    omega
  have hHawkEnd : thermalHawkingCount N₀ = N₀ := rfl
  have hHawkPos : 0 < thermalHawkingCount N₀ := by unfold thermalHawkingCount; omega
  have hNe : unitaryPageEnvelope N₀ N₀ ≠ thermalHawkingCount N₀ := by
    rw [hEnd]
    exact ne_of_lt hHawkPos
  exact ⟨hCons, hZero, hPeak, hEnd, hBound, hStrict, hHawkEnd, hHawkPos, hNe⟩

private lemma backreactingClock_static_recovery (N₀ k : ℕ) :
    backreactingClock N₀ 0 k = (k : ℝ) := by
  unfold backreactingClock
  simp

private lemma backreactingClock_strict_advance (N₀ k : ℕ) (γ₁ γ₂ : ℝ)
    (hN₀ : 2 ≤ N₀) (hkLow : 2 ≤ k) (hkHigh : k ≤ N₀)
    (hγ₁ : 0 ≤ γ₁) (hLt : γ₁ < γ₂) (hγ₂ : γ₂ ≤ 1) :
    (∀ j : ℕ, j < k → 0 ≤ 1 - γ₂ * (j : ℝ) / (N₀ : ℝ)) ∧
    backreactingClock N₀ γ₂ k < backreactingClock N₀ γ₁ k ∧
    backreactingClock N₀ γ₁ k ≤ (k : ℝ) := by
  have hN₀Pos : (0 : ℝ) < (N₀ : ℝ) := by
    exact_mod_cast (show 0 < N₀ by omega)
  have hAllNonneg : ∀ j : ℕ, j < k → 0 ≤ 1 - γ₂ * (j : ℝ) / (N₀ : ℝ) := by
    intro j hj
    have hjLeN : (j : ℝ) ≤ (N₀ : ℝ) := by exact_mod_cast (show j ≤ N₀ by omega)
    have hFracLe : γ₂ * (j : ℝ) / (N₀ : ℝ) ≤ 1 := by
      rw [div_le_one hN₀Pos]
      have hγ₂Nonneg : 0 ≤ γ₂ := le_trans hγ₁ hLt.le
      nlinarith
    linarith
  have hTermLe : ∀ j ∈ Finset.range k,
      Real.sqrt (1 - γ₂ * (j : ℝ) / (N₀ : ℝ)) ≤ Real.sqrt (1 - γ₁ * (j : ℝ) / (N₀ : ℝ)) := by
    intro j _
    apply Real.sqrt_le_sqrt
    have hjNonneg : (0 : ℝ) ≤ (j : ℝ) := Nat.cast_nonneg j
    have hMulLe : γ₁ * (j : ℝ) ≤ γ₂ * (j : ℝ) := mul_le_mul_of_nonneg_right hLt.le hjNonneg
    have hDivLe : γ₁ * (j : ℝ) / (N₀ : ℝ) ≤ γ₂ * (j : ℝ) / (N₀ : ℝ) :=
      div_le_div_of_nonneg_right hMulLe hN₀Pos.le
    linarith
  have hMemOne : (1 : ℕ) ∈ Finset.range k := Finset.mem_range.mpr (by omega)
  have hTermStrictOne :
      Real.sqrt (1 - γ₂ * ((1 : ℕ) : ℝ) / (N₀ : ℝ)) <
        Real.sqrt (1 - γ₁ * ((1 : ℕ) : ℝ) / (N₀ : ℝ)) := by
    have hRadNonneg : 0 ≤ 1 - γ₂ * ((1 : ℕ) : ℝ) / (N₀ : ℝ) := hAllNonneg 1 (by omega)
    have hRadLt :
        1 - γ₂ * ((1 : ℕ) : ℝ) / (N₀ : ℝ) < 1 - γ₁ * ((1 : ℕ) : ℝ) / (N₀ : ℝ) := by
      have hDivLt : γ₁ * (1 : ℝ) / (N₀ : ℝ) < γ₂ * (1 : ℝ) / (N₀ : ℝ) :=
        div_lt_div_of_pos_right (by linarith) hN₀Pos
      simpa using hDivLt
    exact Real.sqrt_lt_sqrt hRadNonneg hRadLt
  have hStrict : backreactingClock N₀ γ₂ k < backreactingClock N₀ γ₁ k := by
    unfold backreactingClock
    exact Finset.sum_lt_sum hTermLe ⟨1, hMemOne, hTermStrictOne⟩
  have hUpper : backreactingClock N₀ γ₁ k ≤ (k : ℝ) := by
    have hLeStatic : backreactingClock N₀ γ₁ k ≤ backreactingClock N₀ 0 k := by
      unfold backreactingClock
      refine Finset.sum_le_sum fun j _ => ?_
      apply Real.sqrt_le_sqrt
      have hNonneg : 0 ≤ γ₁ * (j : ℝ) / (N₀ : ℝ) :=
        div_nonneg (mul_nonneg hγ₁ (Nat.cast_nonneg j)) hN₀Pos.le
      simp only [zero_mul, zero_div, sub_zero]
      linarith
    rwa [backreactingClock_static_recovery] at hLeStatic
  exact ⟨hAllNonneg, hStrict, hUpper⟩

private lemma backreactingClock_ten_five_enclosure :
    backreactingClock 10 1 5 < backreactingClock 10 (1 / 2) 5 ∧
    backreactingClock 10 (1 / 2) 5 < backreactingClock 10 0 5 ∧
    backreactingClock 10 0 5 = 5 ∧
    (445 / 100 : ℝ) < backreactingClock 10 1 5 ∧
    backreactingClock 10 1 5 < (446 / 100 : ℝ) := by
  have h12 := (backreactingClock_strict_advance 10 5 (1 / 2) 1 (by omega) (by omega) (by omega)
    (by norm_num) (by norm_num) (by norm_num)).2.1
  have h01 := (backreactingClock_strict_advance 10 5 0 (1 / 2) (by omega) (by omega) (by omega)
    le_rfl (by norm_num) (by norm_num)).2.1
  have hStatic : backreactingClock 10 0 5 = 5 := by
    simpa using backreactingClock_static_recovery 10 5
  have hExpand :
      backreactingClock 10 1 5 =
        1 + Real.sqrt (9 / 10 : ℝ) + Real.sqrt (8 / 10 : ℝ) +
          Real.sqrt (7 / 10 : ℝ) + Real.sqrt (6 / 10 : ℝ) := by
    unfold backreactingClock
    simp only [Finset.sum_range_succ, Finset.range_zero, Finset.sum_empty, zero_add]
    norm_num
  have h9Low : (9486 / 10000 : ℝ) < Real.sqrt (9 / 10 : ℝ) :=
    Real.lt_sqrt_of_sq_lt (by norm_num)
  have h9High : Real.sqrt (9 / 10 : ℝ) < (9487 / 10000 : ℝ) :=
    (Real.sqrt_lt' (by norm_num)).mpr (by norm_num)
  have h8Low : (8944 / 10000 : ℝ) < Real.sqrt (8 / 10 : ℝ) :=
    Real.lt_sqrt_of_sq_lt (by norm_num)
  have h8High : Real.sqrt (8 / 10 : ℝ) < (8945 / 10000 : ℝ) :=
    (Real.sqrt_lt' (by norm_num)).mpr (by norm_num)
  have h7Low : (8366 / 10000 : ℝ) < Real.sqrt (7 / 10 : ℝ) :=
    Real.lt_sqrt_of_sq_lt (by norm_num)
  have h7High : Real.sqrt (7 / 10 : ℝ) < (8367 / 10000 : ℝ) :=
    (Real.sqrt_lt' (by norm_num)).mpr (by norm_num)
  have h6Low : (7745 / 10000 : ℝ) < Real.sqrt (6 / 10 : ℝ) :=
    Real.lt_sqrt_of_sq_lt (by norm_num)
  have h6High : Real.sqrt (6 / 10 : ℝ) < (7746 / 10000 : ℝ) :=
    (Real.sqrt_lt' (by norm_num)).mpr (by norm_num)
  refine ⟨h12, h01, hStatic, ?_, ?_⟩
  · rw [hExpand]
    linarith
  · rw [hExpand]
    linarith

private lemma sen_4d_schwarzschild_coefficients :
    senRealScalar = 1 / 90 ∧
    senWeylFermion = 7 / 360 ∧
    senMaxwellVector = -(13 / 90) ∧
    senEinsteinGraviton = 106 / 45 ∧
    senGravitonMicrocanonical = 77 / 90 ∧
    senEinsteinGraviton - (3 / 2 : ℝ) = 77 / 90 ∧
    senMaxwellVector < 0 ∧
    0 < senRealScalar ∧
    senRealScalar < senWeylFermion ∧
    senWeylFermion < senGravitonMicrocanonical ∧
    senGravitonMicrocanonical < senEinsteinGraviton ∧
    -(senRealScalar) = -(1 / 90 : ℝ) := by
  unfold senGravitonMicrocanonical senEinsteinGraviton senMicrocanonicalShift
    senLichnerowiczSymTwo senMaxwellVector senOneFormVector senWeylFermion
    senDiracFermion senRealScalar seeleyDeWittA4Schwarzschild
  norm_num

/-- Headline Theorem 1: Fixed-dimension unitary bipartite conservation (`N_H(k) + N_R(k) = N_0`),
    unitary Page turnover (`min(k, N_0 - k)`) returning to `0` at `k = N_0` versus monotonic
    thermal Hawking growth (`k`), exact discrete negative-specific-heat backreacting emission
    clock `backreactingClock N_0 gamma k = sum_{j < k} sqrt(1 - gamma * j / N_0)` with static
    recovery, strict Page-time advance, and concrete `(N_0 = 10, k = 5)` rational enclosure
    `(4.45, 4.46)` matching Lab 1A's `4.454367`, plus Sen's 4D Schwarzschild 1-loop logarithmic
    trace coefficients derived directly from the 4D Seeley-DeWitt `a_4` trace formula. -/
theorem thm_backreacting_page_time_advance_and_unitary_turnover :
    (∀ N₀ : ℕ, 2 ≤ N₀ →
      (∀ k : ℕ, k ≤ N₀ → horizonRegisterCount N₀ k + radiationRegisterCount k = N₀) ∧
      unitaryPageEnvelope N₀ 0 = 0 ∧
      unitaryPageEnvelope N₀ (N₀ / 2) = N₀ / 2 ∧
      unitaryPageEnvelope N₀ N₀ = 0 ∧
      (∀ k : ℕ, k ≤ N₀ → unitaryPageEnvelope N₀ k ≤ N₀ / 2) ∧
      (∀ k : ℕ, N₀ / 2 < k → k ≤ N₀ → unitaryPageEnvelope N₀ k < thermalHawkingCount k) ∧
      thermalHawkingCount N₀ = N₀ ∧
      0 < thermalHawkingCount N₀ ∧
      unitaryPageEnvelope N₀ N₀ ≠ thermalHawkingCount N₀) ∧
    (∀ N₀ k : ℕ, backreactingClock N₀ 0 k = (k : ℝ)) ∧
    (∀ N₀ k : ℕ, ∀ γ₁ γ₂ : ℝ, 2 ≤ N₀ → 2 ≤ k → k ≤ N₀ →
      0 ≤ γ₁ → γ₁ < γ₂ → γ₂ ≤ 1 →
      (∀ j : ℕ, j < k → 0 ≤ 1 - γ₂ * (j : ℝ) / (N₀ : ℝ)) ∧
      backreactingClock N₀ γ₂ k < backreactingClock N₀ γ₁ k ∧
      backreactingClock N₀ γ₁ k ≤ (k : ℝ)) ∧
    (backreactingClock 10 1 5 < backreactingClock 10 (1 / 2) 5 ∧
      backreactingClock 10 (1 / 2) 5 < backreactingClock 10 0 5 ∧
      backreactingClock 10 0 5 = 5 ∧
      (445 / 100 : ℝ) < backreactingClock 10 1 5 ∧
      backreactingClock 10 1 5 < (446 / 100 : ℝ)) ∧
    (senRealScalar = 1 / 90 ∧
      senWeylFermion = 7 / 360 ∧
      senMaxwellVector = -(13 / 90) ∧
      senEinsteinGraviton = 106 / 45 ∧
      senGravitonMicrocanonical = 77 / 90 ∧
      senEinsteinGraviton - (3 / 2 : ℝ) = 77 / 90 ∧
      senMaxwellVector < 0 ∧
      0 < senRealScalar ∧
      senRealScalar < senWeylFermion ∧
      senWeylFermion < senGravitonMicrocanonical ∧
      senGravitonMicrocanonical < senEinsteinGraviton ∧
      -(senRealScalar) = -(1 / 90 : ℝ)) := by
  refine ⟨?_, backreactingClock_static_recovery, ?_, backreactingClock_ten_five_enclosure,
    sen_4d_schwarzschild_coefficients⟩
  · intro N₀ hN₀
    exact unitary_bipartite_conservation_and_turnover N₀ hN₀
  · intro N₀ k γ₁ γ₂ hN₀ hkLow hkHigh hγ₁ hLt hγ₂
    exact backreactingClock_strict_advance N₀ k γ₁ γ₂ hN₀ hkLow hkHigh hγ₁ hLt hγ₂

/-! ## Section 2: Orthogonally Rotated `2 x 2` Faddeev-Popov Pencil Coupled to Supercritical Pitchfork Gribov Bifurcation -/

/-- Lowest Faddeev-Popov eigenvalue pencil `lambda_min(s) = lambda_0 - s * kappa` across curvature
    parameter `s` with flat-space positive floor `lambda_0 > 0` and curvature slope `kappa > 0`. -/
def fpLowestEig (lambdaZero κ s : ℝ) : ℝ :=
  lambdaZero - s * κ

/-- Coupled bifurcation control parameter `mu(s) = -fpLowestEig lambda_0 kappa s = s * kappa - lambda_0`,
    coupling the `2 x 2` Faddeev-Popov pencil crossing directly to the supercritical pitchfork constraint. -/
def gribovBifurcationParam (lambdaZero κ s : ℝ) : ℝ :=
  -(fpLowestEig lambdaZero κ s)

/-- Exact first discrete Gribov horizon `s_G = lambda_0 / kappa`. -/
def gribovHorizon (lambdaZero κ : ℝ) : ℝ :=
  lambdaZero / κ

/-- Diagonal `2 x 2` Faddeev-Popov operator pencil `diag(lambda_0 - s * kappa, lambda_1)`. -/
def fpPencilDiag2x2 (lambdaZero lambdaOne κ s : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![fpLowestEig lambdaZero κ s, 0;
     0, lambdaOne]

/-- Orthogonally rotated `2 x 2` symmetric Faddeev-Popov operator pencil
    `Q^T * diag(lambda_0 - s * kappa, lambda_1) * Q`. -/
def fpPencil2x2 (Q : Matrix (Fin 2) (Fin 2) ℝ) (lambdaZero lambdaOne κ s : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  Qᵀ * fpPencilDiag2x2 lambdaZero lambdaOne κ s * Q

/-- Supercritical pitchfork gauge-slice constraint `chi(x) = x * (kappa_4 * x^2 - mu)` coupled to
    the Faddeev-Popov pencil via `mu = gribovBifurcationParam lambda_0 kappa s = s * kappa - lambda_0`. -/
def pitchforkConstraint (μ κ₄ x : ℝ) : ℝ :=
  x * (κ₄ * x ^ 2 - μ)

/-- Analytical Faddeev-Popov Jacobian `Delta_FP(x) = 3 * kappa_4 * x^2 - mu = chi'(x)` of the
    supercritical pitchfork gauge constraint. -/
def pitchforkJacobian (μ κ₄ x : ℝ) : ℝ :=
  3 * κ₄ * x ^ 2 - μ

/-- Actual Jacobian derivative vector evaluated at the three supercritical pitchfork roots
    `0`, `+sqrt(mu / kappa_4)`, and `-sqrt(mu / kappa_4)`. -/
def pitchforkCopyJacobians (μ κ₄ : ℝ) : Fin 3 → ℝ :=
  ![pitchforkJacobian μ κ₄ 0,
    pitchforkJacobian μ κ₄ (Real.sqrt (μ / κ₄)),
    pitchforkJacobian μ κ₄ (-(Real.sqrt (μ / κ₄)))]

/-- Signed Poincare-Hopf index sum over 3 Gribov copies. -/
def poincareHopfSignedSum (signs : Fin 3 → ℤ) : ℤ :=
  ∑ i : Fin 3, signs i

/-- Naive unsigned count sum over 3 Gribov copies (overcounting negative-determinant saddles). -/
def poincareHopfUnsignedSum (signs : Fin 3 → ℤ) : ℤ :=
  ∑ i : Fin 3, |signs i|

private lemma fpLowestEig_gribov_horizon_signs (lambdaZero κ : ℝ) (hlambdaZero : 0 < lambdaZero) (hκ : 0 < κ) :
    0 < gribovHorizon lambdaZero κ ∧
    fpLowestEig lambdaZero κ (gribovHorizon lambdaZero κ) = 0 ∧
    (∀ s : ℝ, 0 < fpLowestEig lambdaZero κ s ↔ s < gribovHorizon lambdaZero κ) ∧
    (∀ s : ℝ, fpLowestEig lambdaZero κ s < 0 ↔ gribovHorizon lambdaZero κ < s) := by
  have hSGPos : 0 < gribovHorizon lambdaZero κ := div_pos hlambdaZero hκ
  have hZero : fpLowestEig lambdaZero κ (gribovHorizon lambdaZero κ) = 0 := by
    unfold fpLowestEig gribovHorizon
    field_simp [hκ.ne']
    ring
  have hFactor : ∀ s : ℝ, fpLowestEig lambdaZero κ s = (gribovHorizon lambdaZero κ - s) * κ := by
    intro s
    unfold fpLowestEig gribovHorizon
    field_simp [hκ.ne']
  have hPosIff : ∀ s : ℝ, 0 < fpLowestEig lambdaZero κ s ↔ s < gribovHorizon lambdaZero κ := by
    intro s
    rw [hFactor s]
    constructor
    · intro h
      have hSub : 0 < gribovHorizon lambdaZero κ - s := by nlinarith
      linarith
    · intro h
      have hSub : 0 < gribovHorizon lambdaZero κ - s := by linarith
      exact mul_pos hSub hκ
  have hNegIff : ∀ s : ℝ, fpLowestEig lambdaZero κ s < 0 ↔ gribovHorizon lambdaZero κ < s := by
    intro s
    rw [hFactor s]
    constructor
    · intro h
      have hSub : gribovHorizon lambdaZero κ - s < 0 := by nlinarith
      linarith
    · intro h
      have hSub : gribovHorizon lambdaZero κ - s < 0 := by linarith
      nlinarith
  exact ⟨hSGPos, hZero, hPosIff, hNegIff⟩

private lemma fpPencilDiag2x2_symm (lambdaZero lambdaOne κ s : ℝ) :
    (fpPencilDiag2x2 lambdaZero lambdaOne κ s)ᵀ = fpPencilDiag2x2 lambdaZero lambdaOne κ s := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [fpPencilDiag2x2]

private lemma fpPencilDiag2x2_det (lambdaZero lambdaOne κ s : ℝ) :
    (fpPencilDiag2x2 lambdaZero lambdaOne κ s).det = fpLowestEig lambdaZero κ s * lambdaOne := by
  simp [fpPencilDiag2x2, Matrix.det_fin_two]

private lemma fpPencilDiag2x2_mulVec_e0 (lambdaZero lambdaOne κ s : ℝ) :
    fpPencilDiag2x2 lambdaZero lambdaOne κ s *ᵥ ![1, 0] = fpLowestEig lambdaZero κ s • ![1, 0] := by
  ext i
  fin_cases i <;> simp [fpPencilDiag2x2, Matrix.mulVec, dotProduct]

private lemma fpPencilDiag2x2_mulVec_e1 (lambdaZero lambdaOne κ s : ℝ) :
    fpPencilDiag2x2 lambdaZero lambdaOne κ s *ᵥ ![0, 1] = lambdaOne • ![0, 1] := by
  ext i
  fin_cases i <;> simp [fpPencilDiag2x2, Matrix.mulVec, dotProduct]

private lemma fpPencil2x2_symm_det_and_eigenpairs
    (Q : Matrix (Fin 2) (Fin 2) ℝ) (hQ : Qᵀ * Q = 1) (lambdaZero lambdaOne κ s : ℝ) :
    (fpPencil2x2 Q lambdaZero lambdaOne κ s)ᵀ = fpPencil2x2 Q lambdaZero lambdaOne κ s ∧
    (fpPencil2x2 Q lambdaZero lambdaOne κ s).det = fpLowestEig lambdaZero κ s * lambdaOne ∧
    fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ (Qᵀ *ᵥ ![1, 0]) = fpLowestEig lambdaZero κ s • (Qᵀ *ᵥ ![1, 0]) ∧
    fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ (Qᵀ *ᵥ ![0, 1]) = lambdaOne • (Qᵀ *ᵥ ![0, 1]) ∧
    dotProduct (Qᵀ *ᵥ ![1, 0]) (Qᵀ *ᵥ ![1, 0]) = 1 ∧
    dotProduct (Qᵀ *ᵥ ![0, 1]) (Qᵀ *ᵥ ![0, 1]) = 1 ∧
    dotProduct (Qᵀ *ᵥ ![1, 0]) (Qᵀ *ᵥ ![0, 1]) = 0 ∧
    (∀ v : Fin 2 → ℝ,
      dotProduct v (fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ v) =
        fpLowestEig lambdaZero κ s * (Q *ᵥ v) 0 ^ 2 + lambdaOne * (Q *ᵥ v) 1 ^ 2) := by
  have hQDetSq : Q.det * Q.det = 1 := by
    have h := congrArg Matrix.det hQ
    simpa [Matrix.det_mul, Matrix.det_transpose, Matrix.det_one] using h
  have hQUnit : IsUnit Q.det := isUnit_iff_exists_inv.mpr ⟨Q.det, hQDetSq⟩
  have hQInv : Q⁻¹ = Qᵀ := by
    calc
      Q⁻¹ = (1 : Matrix (Fin 2) (Fin 2) ℝ) * Q⁻¹ := (Matrix.one_mul _).symm
      _ = (Qᵀ * Q) * Q⁻¹ := by rw [hQ]
      _ = Qᵀ * (Q * Q⁻¹) := Matrix.mul_assoc _ _ _
      _ = Qᵀ * (1 : Matrix (Fin 2) (Fin 2) ℝ) := by rw [Matrix.mul_nonsing_inv Q hQUnit]
      _ = Qᵀ := Matrix.mul_one _
  have hQRight : Q * Qᵀ = 1 := by
    rw [← hQInv, Matrix.mul_nonsing_inv Q hQUnit]
  have hSymm : (fpPencil2x2 Q lambdaZero lambdaOne κ s)ᵀ = fpPencil2x2 Q lambdaZero lambdaOne κ s := by
    unfold fpPencil2x2
    rw [Matrix.transpose_mul, Matrix.transpose_mul, Matrix.transpose_transpose,
      fpPencilDiag2x2_symm, Matrix.mul_assoc]
  have hDet : (fpPencil2x2 Q lambdaZero lambdaOne κ s).det = fpLowestEig lambdaZero κ s * lambdaOne := by
    unfold fpPencil2x2
    rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_transpose, fpPencilDiag2x2_det]
    calc
      Q.det * (fpLowestEig lambdaZero κ s * lambdaOne) * Q.det =
          (Q.det * Q.det) * (fpLowestEig lambdaZero κ s * lambdaOne) := by ring
      _ = fpLowestEig lambdaZero κ s * lambdaOne := by rw [hQDetSq, one_mul]
  have hEig0 :
      fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ (Qᵀ *ᵥ ![1, 0]) = fpLowestEig lambdaZero κ s • (Qᵀ *ᵥ ![1, 0]) := by
    unfold fpPencil2x2
    rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, Matrix.mulVec_mulVec _ Q Qᵀ, hQRight,
      Matrix.one_mulVec, fpPencilDiag2x2_mulVec_e0, Matrix.mulVec_smul]
  have hEig1 :
      fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ (Qᵀ *ᵥ ![0, 1]) = lambdaOne • (Qᵀ *ᵥ ![0, 1]) := by
    unfold fpPencil2x2
    rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, Matrix.mulVec_mulVec _ Q Qᵀ, hQRight,
      Matrix.one_mulVec, fpPencilDiag2x2_mulVec_e1, Matrix.mulVec_smul]
  have hOrthDot : ∀ u v : Fin 2 → ℝ, dotProduct (Qᵀ *ᵥ u) (Qᵀ *ᵥ v) = dotProduct u v := by
    intro u v
    rw [Matrix.dotProduct_mulVec, Matrix.vecMul_transpose, Matrix.mulVec_mulVec, hQRight,
      Matrix.one_mulVec]
  have hN0 : dotProduct (Qᵀ *ᵥ ![1, 0]) (Qᵀ *ᵥ ![1, 0]) = 1 := by
    rw [hOrthDot]
    simp [dotProduct]
  have hN1 : dotProduct (Qᵀ *ᵥ ![0, 1]) (Qᵀ *ᵥ ![0, 1]) = 1 := by
    rw [hOrthDot]
    simp [dotProduct]
  have hN01 : dotProduct (Qᵀ *ᵥ ![1, 0]) (Qᵀ *ᵥ ![0, 1]) = 0 := by
    rw [hOrthDot]
    simp [dotProduct]
  have hQuad : ∀ v : Fin 2 → ℝ,
      dotProduct v (fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ v) =
        fpLowestEig lambdaZero κ s * (Q *ᵥ v) 0 ^ 2 + lambdaOne * (Q *ᵥ v) 1 ^ 2 := by
    intro v
    unfold fpPencil2x2
    rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, Matrix.dotProduct_mulVec,
      Matrix.vecMul_transpose]
    simp only [dotProduct, Matrix.mulVec, fpPencilDiag2x2, Fin.sum_univ_two, Matrix.of_apply,
      Matrix.cons_val_zero, Matrix.cons_val_one]
    ring
  exact ⟨hSymm, hDet, hEig0, hEig1, hN0, hN1, hN01, hQuad⟩

private lemma fpPencil2x2_det_sign_and_inertia
    (Q : Matrix (Fin 2) (Fin 2) ℝ) (hQ : Qᵀ * Q = 1)
    (lambdaZero lambdaOne κ : ℝ) (hlambdaZero : 0 < lambdaZero) (hlambdaOne : 0 < lambdaOne) (hκ : 0 < κ) :
    (∀ s : ℝ, 0 < (fpPencil2x2 Q lambdaZero lambdaOne κ s).det ↔ s < gribovHorizon lambdaZero κ) ∧
    (fpPencil2x2 Q lambdaZero lambdaOne κ (gribovHorizon lambdaZero κ)).det = 0 ∧
    (∀ s : ℝ, (fpPencil2x2 Q lambdaZero lambdaOne κ s).det < 0 ↔ gribovHorizon lambdaZero κ < s) ∧
    (∀ s : ℝ, s < gribovHorizon lambdaZero κ →
      ∀ v : Fin 2 → ℝ, v ≠ 0 → 0 < dotProduct v (fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ v)) ∧
    (Qᵀ *ᵥ ![1, 0] ≠ 0 ∧
      fpPencil2x2 Q lambdaZero lambdaOne κ (gribovHorizon lambdaZero κ) *ᵥ (Qᵀ *ᵥ ![1, 0]) = 0) ∧
    (∀ s : ℝ, gribovHorizon lambdaZero κ < s →
      dotProduct (Qᵀ *ᵥ ![1, 0]) (fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ (Qᵀ *ᵥ ![1, 0])) < 0 ∧
      0 < dotProduct (Qᵀ *ᵥ ![0, 1]) (fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ (Qᵀ *ᵥ ![0, 1]))) := by
  obtain ⟨_, hZero, hPosIff, hNegIff⟩ := fpLowestEig_gribov_horizon_signs lambdaZero κ hlambdaZero hκ
  have hDetPosIff : ∀ s : ℝ, 0 < (fpPencil2x2 Q lambdaZero lambdaOne κ s).det ↔ s < gribovHorizon lambdaZero κ := by
    intro s
    have hDet := (fpPencil2x2_symm_det_and_eigenpairs Q hQ lambdaZero lambdaOne κ s).2.1
    rw [hDet, ← hPosIff s]
    exact mul_pos_iff_of_pos_right hlambdaOne
  have hDetZero : (fpPencil2x2 Q lambdaZero lambdaOne κ (gribovHorizon lambdaZero κ)).det = 0 := by
    have hDet := (fpPencil2x2_symm_det_and_eigenpairs Q hQ lambdaZero lambdaOne κ (gribovHorizon lambdaZero κ)).2.1
    rw [hDet, hZero, zero_mul]
  have hDetNegIff : ∀ s : ℝ, (fpPencil2x2 Q lambdaZero lambdaOne κ s).det < 0 ↔ gribovHorizon lambdaZero κ < s := by
    intro s
    have hDet := (fpPencil2x2_symm_det_and_eigenpairs Q hQ lambdaZero lambdaOne κ s).2.1
    rw [hDet, ← hNegIff s]
    constructor
    · intro h
      nlinarith
    · intro h
      nlinarith
  have hPosDef : ∀ s : ℝ, s < gribovHorizon lambdaZero κ →
      ∀ v : Fin 2 → ℝ, v ≠ 0 → 0 < dotProduct v (fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ v) := by
    intro s hs v hv
    have hEigPos : 0 < fpLowestEig lambdaZero κ s := (hPosIff s).mpr hs
    have hQuad := (fpPencil2x2_symm_det_and_eigenpairs Q hQ lambdaZero lambdaOne κ s).2.2.2.2.2.2.2 v
    rw [hQuad]
    have hQvNe : Q *ᵥ v ≠ 0 := by
      intro h0
      apply hv
      calc
        v = (1 : Matrix (Fin 2) (Fin 2) ℝ) *ᵥ v := (Matrix.one_mulVec v).symm
        _ = (Qᵀ * Q) *ᵥ v := by rw [hQ]
        _ = Qᵀ *ᵥ (Q *ᵥ v) := (Matrix.mulVec_mulVec v Qᵀ Q).symm
        _ = Qᵀ *ᵥ 0 := by rw [h0]
        _ = 0 := Matrix.mulVec_zero _
    have hCoordNe : (Q *ᵥ v) 0 ≠ 0 ∨ (Q *ᵥ v) 1 ≠ 0 := by
      by_cases h0 : (Q *ᵥ v) 0 = 0
      · right
        intro h1
        apply hQvNe
        ext i
        fin_cases i
        · exact h0
        · exact h1
      · exact Or.inl h0
    rcases hCoordNe with h0 | h1
    · have hSq0 : 0 < (Q *ᵥ v) 0 ^ 2 := sq_pos_of_ne_zero h0
      have hSq1 : 0 ≤ (Q *ᵥ v) 1 ^ 2 := sq_nonneg _
      nlinarith
    · have hSq0 : 0 ≤ (Q *ᵥ v) 0 ^ 2 := sq_nonneg _
      have hSq1 : 0 < (Q *ᵥ v) 1 ^ 2 := sq_pos_of_ne_zero h1
      nlinarith
  have hZeroMode : Qᵀ *ᵥ ![1, 0] ≠ 0 ∧
      fpPencil2x2 Q lambdaZero lambdaOne κ (gribovHorizon lambdaZero κ) *ᵥ (Qᵀ *ᵥ ![1, 0]) = 0 := by
    have hInfo := fpPencil2x2_symm_det_and_eigenpairs Q hQ lambdaZero lambdaOne κ (gribovHorizon lambdaZero κ)
    refine ⟨?_, ?_⟩
    · intro h0
      have hN0 := hInfo.2.2.2.2.1
      rw [h0, dotProduct_zero] at hN0
      norm_num at hN0
    · rw [hInfo.2.2.1, hZero, zero_smul]
  have hIndef : ∀ s : ℝ, gribovHorizon lambdaZero κ < s →
      dotProduct (Qᵀ *ᵥ ![1, 0]) (fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ (Qᵀ *ᵥ ![1, 0])) < 0 ∧
      0 < dotProduct (Qᵀ *ᵥ ![0, 1]) (fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ (Qᵀ *ᵥ ![0, 1])) := by
    intro s hs
    have hInfo := fpPencil2x2_symm_det_and_eigenpairs Q hQ lambdaZero lambdaOne κ s
    have hEigNeg : fpLowestEig lambdaZero κ s < 0 := (hNegIff s).mpr hs
    refine ⟨?_, ?_⟩
    · rw [hInfo.2.2.1, dotProduct_smul, hInfo.2.2.2.2.1, smul_eq_mul, mul_one]
      exact hEigNeg
    · rw [hInfo.2.2.2.1, dotProduct_smul, hInfo.2.2.2.2.2.1, smul_eq_mul, mul_one]
      exact hlambdaOne
  exact ⟨hDetPosIff, hDetZero, hDetNegIff, hPosDef, hZeroMode, hIndef⟩

private lemma hasDerivAt_pitchforkConstraint (μ κ₄ x : ℝ) :
    HasDerivAt (pitchforkConstraint μ κ₄) (pitchforkJacobian μ κ₄ x) x := by
  unfold pitchforkConstraint pitchforkJacobian
  have hId : HasDerivAt (fun y : ℝ => y) 1 x := hasDerivAt_id x
  have hSq : HasDerivAt (fun y : ℝ => κ₄ * y ^ 2 - μ) (κ₄ * (2 * x ^ (2 - 1)) - 0) x :=
    ((hasDerivAt_pow 2 x).const_mul κ₄).sub (hasDerivAt_const x μ)
  convert hId.mul hSq using 1
  ring

private lemma coupled_pitchfork_gribov_copies_and_poincare_hopf
    (lambdaZero κ κ₄ : ℝ) (hlambdaZero : 0 < lambdaZero) (hκ : 0 < κ) (hκ₄ : 0 < κ₄) :
    (∀ s : ℝ, gribovBifurcationParam lambdaZero κ s = s * κ - lambdaZero) ∧
    (∀ s : ℝ, gribovBifurcationParam lambdaZero κ s < 0 ↔ s < gribovHorizon lambdaZero κ) ∧
    (gribovBifurcationParam lambdaZero κ (gribovHorizon lambdaZero κ) = 0) ∧
    (∀ s : ℝ, 0 < gribovBifurcationParam lambdaZero κ s ↔ gribovHorizon lambdaZero κ < s) ∧
    (∀ s x : ℝ,
      HasDerivAt (pitchforkConstraint (gribovBifurcationParam lambdaZero κ s) κ₄)
        (pitchforkJacobian (gribovBifurcationParam lambdaZero κ s) κ₄ x) x) ∧
    (∀ s : ℝ, s < gribovHorizon lambdaZero κ →
      (∀ x : ℝ, pitchforkConstraint (gribovBifurcationParam lambdaZero κ s) κ₄ x = 0 ↔ x = 0) ∧
      pitchforkJacobian (gribovBifurcationParam lambdaZero κ s) κ₄ 0 = fpLowestEig lambdaZero κ s ∧
      0 < pitchforkJacobian (gribovBifurcationParam lambdaZero κ s) κ₄ 0) ∧
    (∀ s : ℝ, gribovHorizon lambdaZero κ < s →
      let μ := gribovBifurcationParam lambdaZero κ s;
      -(Real.sqrt (μ / κ₄)) < 0 ∧
      0 < Real.sqrt (μ / κ₄) ∧
      (∀ x : ℝ, pitchforkConstraint μ κ₄ x = 0 ↔
        x = 0 ∨ x = Real.sqrt (μ / κ₄) ∨ x = -(Real.sqrt (μ / κ₄))) ∧
      pitchforkCopyJacobians μ κ₄ = ![-μ, 2 * μ, 2 * μ] ∧
      pitchforkCopyJacobians μ κ₄ 0 < 0 ∧
      0 < pitchforkCopyJacobians μ κ₄ 1 ∧
      0 < pitchforkCopyJacobians μ κ₄ 2 ∧
      (∀ sgn : Fin 3 → ℤ,
        (∀ i : Fin 3,
          (sgn i = 1 ∧ 0 < pitchforkCopyJacobians μ κ₄ i) ∨
          (sgn i = -1 ∧ pitchforkCopyJacobians μ κ₄ i < 0)) →
        sgn = ![-1, 1, 1] ∧
        poincareHopfSignedSum sgn = 1 ∧
        poincareHopfUnsignedSum sgn = 3 ∧
        poincareHopfUnsignedSum sgn ≠ 1)) := by
  obtain ⟨_, hEigZero, hEigPosIff, hEigNegIff⟩ :=
    fpLowestEig_gribov_horizon_signs lambdaZero κ hlambdaZero hκ
  have hMuEq : ∀ s : ℝ, gribovBifurcationParam lambdaZero κ s = s * κ - lambdaZero := by
    intro s
    unfold gribovBifurcationParam fpLowestEig
    ring
  have hMuNegIff : ∀ s : ℝ, gribovBifurcationParam lambdaZero κ s < 0 ↔ s < gribovHorizon lambdaZero κ := by
    intro s
    unfold gribovBifurcationParam
    rw [neg_lt_zero]
    exact hEigPosIff s
  have hMuZero : gribovBifurcationParam lambdaZero κ (gribovHorizon lambdaZero κ) = 0 := by
    unfold gribovBifurcationParam
    rw [hEigZero, neg_zero]
  have hMuPosIff : ∀ s : ℝ, 0 < gribovBifurcationParam lambdaZero κ s ↔ gribovHorizon lambdaZero κ < s := by
    intro s
    unfold gribovBifurcationParam
    rw [neg_pos]
    exact hEigNegIff s
  refine ⟨hMuEq, hMuNegIff, hMuZero, hMuPosIff, ?_, ?_, ?_⟩
  · intro s x
    exact hasDerivAt_pitchforkConstraint (gribovBifurcationParam lambdaZero κ s) κ₄ x
  · intro s hs
    have hμ : gribovBifurcationParam lambdaZero κ s < 0 := (hMuNegIff s).mpr hs
    have hEigPos : 0 < fpLowestEig lambdaZero κ s := (hEigPosIff s).mpr hs
    refine ⟨?_, ?_, ?_⟩
    · intro x
      unfold pitchforkConstraint
      constructor
      · intro hx
        rcases mul_eq_zero.mp hx with h0 | hQuad
        · exact h0
        · have hSq : 0 ≤ x ^ 2 := sq_nonneg x
          nlinarith
      · intro h0
        rw [h0, zero_mul]
    · unfold pitchforkJacobian gribovBifurcationParam
      ring
    · unfold pitchforkJacobian gribovBifurcationParam
      linarith
  · intro s hs
    dsimp only
    set μ := gribovBifurcationParam lambdaZero κ s
    have hμ : 0 < μ := (hMuPosIff s).mpr hs
    have hRatPos : 0 < μ / κ₄ := div_pos hμ hκ₄
    have hSqrtPos : 0 < Real.sqrt (μ / κ₄) := Real.sqrt_pos.mpr hRatPos
    have hSqrtSq : (Real.sqrt (μ / κ₄)) ^ 2 = μ / κ₄ := Real.sq_sqrt hRatPos.le
    have hFactor : ∀ x : ℝ,
        κ₄ * x ^ 2 - μ = κ₄ * (x - Real.sqrt (μ / κ₄)) * (x + Real.sqrt (μ / κ₄)) := by
      intro x
      have hSub : κ₄ * (x - Real.sqrt (μ / κ₄)) * (x + Real.sqrt (μ / κ₄)) =
          κ₄ * (x ^ 2 - (Real.sqrt (μ / κ₄)) ^ 2) := by ring
      rw [hSub, hSqrtSq]
      field_simp [hκ₄.ne']
    have hRoots : ∀ x : ℝ, pitchforkConstraint μ κ₄ x = 0 ↔
        x = 0 ∨ x = Real.sqrt (μ / κ₄) ∨ x = -(Real.sqrt (μ / κ₄)) := by
      intro x
      unfold pitchforkConstraint
      rw [hFactor x]
      constructor
      · intro hx
        rcases mul_eq_zero.mp hx with h0 | hProd
        · exact Or.inl h0
        · rcases mul_eq_zero.mp hProd with hL | hPlus
          · rcases mul_eq_zero.mp hL with hK | hMinus
            · exact absurd hK hκ₄.ne'
            · exact Or.inr (Or.inl (sub_eq_zero.mp hMinus))
          · exact Or.inr (Or.inr (eq_neg_of_add_eq_zero_left hPlus))
      · intro hCases
        rcases hCases with rfl | rfl | rfl
        · ring
        · ring
        · ring
    have hJ0 : pitchforkJacobian μ κ₄ 0 = -μ := by
      unfold pitchforkJacobian
      ring
    have hJPlus : pitchforkJacobian μ κ₄ (Real.sqrt (μ / κ₄)) = 2 * μ := by
      unfold pitchforkJacobian
      rw [hSqrtSq]
      field_simp [hκ₄.ne']
      ring
    have hJMinus : pitchforkJacobian μ κ₄ (-(Real.sqrt (μ / κ₄))) = 2 * μ := by
      unfold pitchforkJacobian
      rw [neg_sq, hSqrtSq]
      field_simp [hκ₄.ne']
      ring
    have hJacVec : pitchforkCopyJacobians μ κ₄ = ![-μ, 2 * μ, 2 * μ] := by
      ext i
      fin_cases i
      · simpa [pitchforkCopyJacobians] using hJ0
      · simpa [pitchforkCopyJacobians] using hJPlus
      · simpa [pitchforkCopyJacobians] using hJMinus
    have hJ0Neg : pitchforkCopyJacobians μ κ₄ 0 < 0 := by
      have hEq : pitchforkCopyJacobians μ κ₄ 0 = -μ := by
        simpa [pitchforkCopyJacobians] using hJ0
      linarith
    have hJ1Pos : 0 < pitchforkCopyJacobians μ κ₄ 1 := by
      have hEq : pitchforkCopyJacobians μ κ₄ 1 = 2 * μ := by
        simpa [pitchforkCopyJacobians] using hJPlus
      linarith
    have hJ2Pos : 0 < pitchforkCopyJacobians μ κ₄ 2 := by
      have hEq : pitchforkCopyJacobians μ κ₄ 2 = 2 * μ := by
        simpa [pitchforkCopyJacobians] using hJMinus
      linarith
    refine ⟨by linarith, hSqrtPos, hRoots, hJacVec, hJ0Neg, hJ1Pos, hJ2Pos, ?_⟩
    intro sgn hMatch
    have hS0 : sgn 0 = -1 := by
      rcases hMatch 0 with ⟨_, hPos⟩ | ⟨hEq, _⟩
      · linarith
      · exact hEq
    have hS1 : sgn 1 = 1 := by
      rcases hMatch 1 with ⟨hEq, _⟩ | ⟨_, hNeg⟩
      · exact hEq
      · linarith
    have hS2 : sgn 2 = 1 := by
      rcases hMatch 2 with ⟨hEq, _⟩ | ⟨_, hNeg⟩
      · exact hEq
      · linarith
    have hEqVec : sgn = ![-1, 1, 1] := by
      ext i
      fin_cases i
      · exact hS0
      · exact hS1
      · exact hS2
    have hSigned : poincareHopfSignedSum sgn = 1 := by
      rw [hEqVec]
      unfold poincareHopfSignedSum
      simp [Fin.sum_univ_three]
    have hUnsigned : poincareHopfUnsignedSum sgn = 3 := by
      rw [hEqVec]
      unfold poincareHopfUnsignedSum
      simp [Fin.sum_univ_three]
    exact ⟨hEqVec, hSigned, hUnsigned, by omega⟩

/-- Headline Theorem 2: Orthogonally rotated `2 x 2` symmetric Faddeev-Popov pencil
    `Q^T * diag(lambda_0 - s * kappa, lambda_1) * Q` across the first Gribov horizon
    `s_G = lambda_0 / kappa` (positive definite inside `s < s_G`, zero mode at `s = s_G`,
    indefinite with determinant sign flip past `s > s_G`), coupled directly via
    `mu(s) = -fpLowestEig lambda_0 kappa s = s * kappa - lambda_0` to the supercritical
    pitchfork Gribov-copy bifurcation (`HasDerivAt` Jacobian, unique root for `s < s_G`,
    exact 3 roots `{0, +sqrt(mu/kappa_4), -sqrt(mu/kappa_4)}` for `s > s_G`) and the
    Poincare-Hopf index sum (`(-1) + 1 + 1 = 1` vs unsigned `3 != 1`) instantiated directly
    on the three actual pitchfork Jacobian values `![-mu, 2 * mu, 2 * mu]`. -/
theorem thm_curved_offcenter_faddeev_popov_gribov_horizon_and_sign_flip :
    (∀ lambdaZero κ : ℝ, 0 < lambdaZero → 0 < κ →
      0 < gribovHorizon lambdaZero κ ∧
      fpLowestEig lambdaZero κ (gribovHorizon lambdaZero κ) = 0 ∧
      (∀ s : ℝ, 0 < fpLowestEig lambdaZero κ s ↔ s < gribovHorizon lambdaZero κ) ∧
      (∀ s : ℝ, fpLowestEig lambdaZero κ s < 0 ↔ gribovHorizon lambdaZero κ < s)) ∧
    (∀ (Q : Matrix (Fin 2) (Fin 2) ℝ) (lambdaZero lambdaOne κ κ₄ : ℝ),
      Qᵀ * Q = 1 → 0 < lambdaZero → 0 < lambdaOne → 0 < κ → 0 < κ₄ →
      (∀ s : ℝ,
        (fpPencil2x2 Q lambdaZero lambdaOne κ s)ᵀ = fpPencil2x2 Q lambdaZero lambdaOne κ s ∧
        (fpPencil2x2 Q lambdaZero lambdaOne κ s).det = fpLowestEig lambdaZero κ s * lambdaOne ∧
        fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ (Qᵀ *ᵥ ![1, 0]) = fpLowestEig lambdaZero κ s • (Qᵀ *ᵥ ![1, 0]) ∧
        fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ (Qᵀ *ᵥ ![0, 1]) = lambdaOne • (Qᵀ *ᵥ ![0, 1])) ∧
      (∀ s : ℝ, 0 < (fpPencil2x2 Q lambdaZero lambdaOne κ s).det ↔ s < gribovHorizon lambdaZero κ) ∧
      (fpPencil2x2 Q lambdaZero lambdaOne κ (gribovHorizon lambdaZero κ)).det = 0 ∧
      (∀ s : ℝ, (fpPencil2x2 Q lambdaZero lambdaOne κ s).det < 0 ↔ gribovHorizon lambdaZero κ < s) ∧
      (∀ s : ℝ, s < gribovHorizon lambdaZero κ →
        ∀ v : Fin 2 → ℝ, v ≠ 0 → 0 < dotProduct v (fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ v)) ∧
      (Qᵀ *ᵥ ![1, 0] ≠ 0 ∧
        fpPencil2x2 Q lambdaZero lambdaOne κ (gribovHorizon lambdaZero κ) *ᵥ (Qᵀ *ᵥ ![1, 0]) = 0) ∧
      (∀ s : ℝ, gribovHorizon lambdaZero κ < s →
        dotProduct (Qᵀ *ᵥ ![1, 0]) (fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ (Qᵀ *ᵥ ![1, 0])) < 0 ∧
        0 < dotProduct (Qᵀ *ᵥ ![0, 1]) (fpPencil2x2 Q lambdaZero lambdaOne κ s *ᵥ (Qᵀ *ᵥ ![0, 1]))) ∧
      (∀ s : ℝ, gribovBifurcationParam lambdaZero κ s = s * κ - lambdaZero) ∧
      (∀ s : ℝ, gribovBifurcationParam lambdaZero κ s < 0 ↔ s < gribovHorizon lambdaZero κ) ∧
      (gribovBifurcationParam lambdaZero κ (gribovHorizon lambdaZero κ) = 0) ∧
      (∀ s : ℝ, 0 < gribovBifurcationParam lambdaZero κ s ↔ gribovHorizon lambdaZero κ < s) ∧
      (∀ s x : ℝ,
        HasDerivAt (pitchforkConstraint (gribovBifurcationParam lambdaZero κ s) κ₄)
          (pitchforkJacobian (gribovBifurcationParam lambdaZero κ s) κ₄ x) x) ∧
      (∀ s : ℝ, s < gribovHorizon lambdaZero κ →
        (∀ x : ℝ, pitchforkConstraint (gribovBifurcationParam lambdaZero κ s) κ₄ x = 0 ↔ x = 0) ∧
        pitchforkJacobian (gribovBifurcationParam lambdaZero κ s) κ₄ 0 = fpLowestEig lambdaZero κ s ∧
        0 < pitchforkJacobian (gribovBifurcationParam lambdaZero κ s) κ₄ 0) ∧
      (∀ s : ℝ, gribovHorizon lambdaZero κ < s →
        let μ := gribovBifurcationParam lambdaZero κ s;
        -(Real.sqrt (μ / κ₄)) < 0 ∧
        0 < Real.sqrt (μ / κ₄) ∧
        (∀ x : ℝ, pitchforkConstraint μ κ₄ x = 0 ↔
          x = 0 ∨ x = Real.sqrt (μ / κ₄) ∨ x = -(Real.sqrt (μ / κ₄))) ∧
        pitchforkCopyJacobians μ κ₄ = ![-μ, 2 * μ, 2 * μ] ∧
        pitchforkCopyJacobians μ κ₄ 0 < 0 ∧
        0 < pitchforkCopyJacobians μ κ₄ 1 ∧
        0 < pitchforkCopyJacobians μ κ₄ 2 ∧
        (∀ sgn : Fin 3 → ℤ,
          (∀ i : Fin 3,
            (sgn i = 1 ∧ 0 < pitchforkCopyJacobians μ κ₄ i) ∨
            (sgn i = -1 ∧ pitchforkCopyJacobians μ κ₄ i < 0)) →
          sgn = ![-1, 1, 1] ∧
          poincareHopfSignedSum sgn = 1 ∧
          poincareHopfUnsignedSum sgn = 3 ∧
          poincareHopfUnsignedSum sgn ≠ 1))) := by
  refine ⟨?_, ?_⟩
  · intro lambdaZero κ hlambdaZero hκ
    exact fpLowestEig_gribov_horizon_signs lambdaZero κ hlambdaZero hκ
  · intro Q lambdaZero lambdaOne κ κ₄ hQ hlambdaZero hlambdaOne hκ hκ₄
    have hInertia := fpPencil2x2_det_sign_and_inertia Q hQ lambdaZero lambdaOne κ hlambdaZero hlambdaOne hκ
    have hPitch := coupled_pitchfork_gribov_copies_and_poincare_hopf lambdaZero κ κ₄ hlambdaZero hκ hκ₄
    refine ⟨?_, hInertia.1, hInertia.2.1, hInertia.2.2.1, hInertia.2.2.2.1,
      hInertia.2.2.2.2.1, hInertia.2.2.2.2.2,
      hPitch.1, hPitch.2.1, hPitch.2.2.1, hPitch.2.2.2.1, hPitch.2.2.2.2.1,
      hPitch.2.2.2.2.2.1, hPitch.2.2.2.2.2.2⟩
    intro s
    have hE := fpPencil2x2_symm_det_and_eigenpairs Q hQ lambdaZero lambdaOne κ s
    exact ⟨hE.1, hE.2.1, hE.2.2.1, hE.2.2.2.1⟩

/-! ## Section 3: 2-Sheeted Riemann Square-Root Cover, `Z_2` Monodromy, and Cauchy Cancellation -/

/-- Exact 2-sheeted Riemann square-root cover `sheet * sqrt(r) * exp(i * theta / 2)` for
    `sheet in {1, -1}`, loop radius `r >= 0`, and unwrapped phase angle `theta : R`. -/
def sheetSqrt (sheet : ℤ) (r θ : ℝ) : ℂ :=
  (sheet : ℂ) * (Real.sqrt r : ℂ) * Complex.exp (Complex.I * ((θ / 2 : ℝ) : ℂ))

/-- Circular contour differential `dz / dtheta = i * r * exp(i * theta)` around a branch point. -/
def circleMeasureDz (r θ : ℝ) : ℂ :=
  Complex.I * (r : ℂ) * Complex.exp (Complex.I * (θ : ℂ))

/-- Exact continuous antiderivative `(2 / 3) * sheet * sqrt(r) * r * exp(i * 3 * theta / 2)` of
    `sheetSqrt sheet r theta * circleMeasureDz r theta` on the 2-sheeted covering surface. -/
def sheetSqrtContourAntideriv (sheet : ℤ) (r θ : ℝ) : ℂ :=
  (2 / 3 : ℂ) * (sheet : ℂ) * (Real.sqrt r : ℂ) * (r : ℂ) *
    Complex.exp (Complex.I * ((3 * θ / 2 : ℝ) : ℂ))

private lemma sheetSqrt_sq (sheet : ℤ) (r θ : ℝ)
    (hSheet : sheet = 1 ∨ sheet = -1) (hr : 0 ≤ r) :
    (sheetSqrt sheet r θ) ^ 2 = (r : ℂ) * Complex.exp (Complex.I * (θ : ℂ)) := by
  have hSheetSq : (sheet : ℂ) ^ 2 = 1 := by
    rcases hSheet with rfl | rfl <;> norm_num
  have hSqrtSq : (Real.sqrt r : ℂ) ^ 2 = (r : ℂ) := by
    exact_mod_cast Real.sq_sqrt hr
  have hExpSq :
      (Complex.exp (Complex.I * ((θ / 2 : ℝ) : ℂ))) ^ 2 =
        Complex.exp (Complex.I * (θ : ℂ)) := by
    rw [sq, ← Complex.exp_add]
    congr 1
    push_cast
    ring
  unfold sheetSqrt
  calc
    ((sheet : ℂ) * (Real.sqrt r : ℂ) * Complex.exp (Complex.I * ((θ / 2 : ℝ) : ℂ))) ^ 2 =
        (sheet : ℂ) ^ 2 * (Real.sqrt r : ℂ) ^ 2 *
          (Complex.exp (Complex.I * ((θ / 2 : ℝ) : ℂ))) ^ 2 := by ring
    _ = 1 * (r : ℂ) * Complex.exp (Complex.I * (θ : ℂ)) := by rw [hSheetSq, hSqrtSq, hExpSq]
    _ = (r : ℂ) * Complex.exp (Complex.I * (θ : ℂ)) := by ring

private lemma sheetSqrt_shift_two_pi (sheet : ℤ) (r θ : ℝ) :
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

private lemma sheetSqrt_shift_four_pi (sheet : ℤ) (r θ : ℝ) :
    sheetSqrt sheet r (θ + 4 * Real.pi) = sheetSqrt sheet r θ := by
  have hSplit : θ + 4 * Real.pi = (θ + 2 * Real.pi) + 2 * Real.pi := by ring
  rw [hSplit, (sheetSqrt_shift_two_pi sheet r (θ + 2 * Real.pi)).2,
    (sheetSqrt_shift_two_pi sheet r θ).2, neg_neg]

private lemma sheetSqrt_half_period_cancellation (sheet : ℤ) (r : ℝ) :
    (∀ θ : ℝ, sheetSqrt sheet r θ + sheetSqrt sheet r (θ + 2 * Real.pi) = 0) ∧
    (∀ (w : ℝ → ℂ), (∀ θ : ℝ, w (θ + 2 * Real.pi) = w θ) →
      ∀ (N : ℕ) (θ : Fin N → ℝ),
        ∑ k : Fin N,
          (sheetSqrt sheet r (θ k) * w (θ k) +
            sheetSqrt sheet r (θ k + 2 * Real.pi) * w (θ k + 2 * Real.pi)) = 0) ∧
    (∀ (w : ℝ → ℂ), (∀ θ : ℝ, w (θ + 2 * Real.pi) = w θ) →
      ∀ (N : ℕ), 0 < N → ∀ θ₀ : ℝ,
        ∑ k ∈ Finset.range (2 * N),
          sheetSqrt sheet r (θ₀ + 2 * Real.pi * (k : ℝ) / (N : ℝ)) *
            w (θ₀ + 2 * Real.pi * (k : ℝ) / (N : ℝ)) = 0) := by
  have hPointwise : ∀ θ : ℝ, sheetSqrt sheet r θ + sheetSqrt sheet r (θ + 2 * Real.pi) = 0 := by
    intro θ
    rw [(sheetSqrt_shift_two_pi sheet r θ).2, add_neg_cancel]
  have hPaired : ∀ (w : ℝ → ℂ), (∀ θ : ℝ, w (θ + 2 * Real.pi) = w θ) →
      ∀ (N : ℕ) (θ : Fin N → ℝ),
        ∑ k : Fin N,
          (sheetSqrt sheet r (θ k) * w (θ k) +
            sheetSqrt sheet r (θ k + 2 * Real.pi) * w (θ k + 2 * Real.pi)) = 0 := by
    intro w hw N θ
    refine Finset.sum_eq_zero fun k _ => ?_
    rw [(sheetSqrt_shift_two_pi sheet r (θ k)).2, hw (θ k)]
    ring
  have hUniform : ∀ (w : ℝ → ℂ), (∀ θ : ℝ, w (θ + 2 * Real.pi) = w θ) →
      ∀ (N : ℕ), 0 < N → ∀ θ₀ : ℝ,
        ∑ k ∈ Finset.range (2 * N),
          sheetSqrt sheet r (θ₀ + 2 * Real.pi * (k : ℝ) / (N : ℝ)) *
            w (θ₀ + 2 * Real.pi * (k : ℝ) / (N : ℝ)) = 0 := by
    intro w hw N hN θ₀
    have hNNe : (N : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr hN.ne'
    rw [two_mul, Finset.sum_range_add, ← Finset.sum_add_distrib]
    refine Finset.sum_eq_zero fun k _ => ?_
    have hAngle :
        θ₀ + 2 * Real.pi * ((N + k : ℕ) : ℝ) / (N : ℝ) =
          (θ₀ + 2 * Real.pi * (k : ℝ) / (N : ℝ)) + 2 * Real.pi := by
      push_cast
      field_simp [hNNe]
      ring
    rw [hAngle, (sheetSqrt_shift_two_pi sheet r _).2, hw _]
    ring
  exact ⟨hPointwise, hPaired, hUniform⟩

private lemma hasDerivAt_sheetSqrtContourAntideriv (sheet : ℤ) (r θ : ℝ) :
    HasDerivAt (sheetSqrtContourAntideriv sheet r)
      (sheetSqrt sheet r θ * circleMeasureDz r θ) θ := by
  have hOfReal : HasDerivAt (fun t : ℝ => (t : ℂ)) (1 : ℂ) θ :=
    (hasDerivAt_id θ).ofReal_comp
  have hArg :
      HasDerivAt (fun t : ℝ => Complex.I * ((3 * t / 2 : ℝ) : ℂ))
        (Complex.I * (3 / 2 : ℂ)) θ := by
    have hFun : (fun t : ℝ => Complex.I * ((3 * t / 2 : ℝ) : ℂ)) =
        fun t : ℝ => (Complex.I * (3 / 2 : ℂ)) * (t : ℂ) := by
      funext t
      push_cast
      ring
    rw [hFun]
    have hMul := hOfReal.const_mul (Complex.I * (3 / 2 : ℂ))
    simpa [mul_one] using hMul
  have hExp :
      HasDerivAt (fun t : ℝ => Complex.exp (Complex.I * ((3 * t / 2 : ℝ) : ℂ)))
        (Complex.exp (Complex.I * ((3 * θ / 2 : ℝ) : ℂ)) * (Complex.I * (3 / 2 : ℂ))) θ :=
    hArg.cexp
  have hScaled := hExp.const_mul ((2 / 3 : ℂ) * (sheet : ℂ) * (Real.sqrt r : ℂ) * (r : ℂ))
  have hExpSplit :
      Complex.exp (Complex.I * ((3 * θ / 2 : ℝ) : ℂ)) =
        Complex.exp (Complex.I * ((θ / 2 : ℝ) : ℂ)) * Complex.exp (Complex.I * (θ : ℂ)) := by
    rw [← Complex.exp_add]
    congr 1
    push_cast
    ring
  have hEqDeriv :
      ((2 / 3 : ℂ) * (sheet : ℂ) * (Real.sqrt r : ℂ) * (r : ℂ)) *
          (Complex.exp (Complex.I * ((3 * θ / 2 : ℝ) : ℂ)) * (Complex.I * (3 / 2 : ℂ))) =
        sheetSqrt sheet r θ * circleMeasureDz r θ := by
    unfold sheetSqrt circleMeasureDz
    rw [hExpSplit]
    ring
  rw [hEqDeriv] at hScaled
  exact hScaled

private lemma sheetSqrt_cauchy_contour_four_pi_vs_two_pi (sheet : ℤ) (r : ℝ) :
    (∀ θ : ℝ, circleMeasureDz r (θ + 2 * Real.pi) = circleMeasureDz r θ) ∧
    (∫ θ in (0 : ℝ)..(4 * Real.pi), sheetSqrt sheet r θ * circleMeasureDz r θ) = 0 ∧
    (∫ θ in (0 : ℝ)..(2 * Real.pi), sheetSqrt 1 r θ * circleMeasureDz r θ) =
      -(4 / 3 : ℂ) * (Real.sqrt r : ℂ) * (r : ℂ) ∧
    (0 < r → (∫ θ in (0 : ℝ)..(2 * Real.pi), sheetSqrt 1 r θ * circleMeasureDz r θ) ≠ 0) := by
  have hPerDz : ∀ θ : ℝ, circleMeasureDz r (θ + 2 * Real.pi) = circleMeasureDz r θ := by
    intro θ
    unfold circleMeasureDz
    have hArg : Complex.I * ((θ + 2 * Real.pi : ℝ) : ℂ) =
        Complex.I * (θ : ℂ) + 2 * (Real.pi : ℂ) * Complex.I := by
      push_cast
      ring
    rw [hArg, Complex.exp_add, Complex.exp_two_pi_mul_I, mul_one]
  have hCont : ∀ sh : ℤ, Continuous (fun θ : ℝ => sheetSqrt sh r θ * circleMeasureDz r θ) := by
    intro sh
    unfold sheetSqrt circleMeasureDz
    fun_prop
  have hFourPi :
      (∫ θ in (0 : ℝ)..(4 * Real.pi), sheetSqrt sheet r θ * circleMeasureDz r θ) = 0 := by
    have hFTC := intervalIntegral.integral_eq_sub_of_hasDerivAt
      (f := sheetSqrtContourAntideriv sheet r)
      (f' := fun θ : ℝ => sheetSqrt sheet r θ * circleMeasureDz r θ)
      (a := (0 : ℝ)) (b := 4 * Real.pi)
      (fun θ _ => hasDerivAt_sheetSqrtContourAntideriv sheet r θ)
      ((hCont sheet).intervalIntegrable 0 (4 * Real.pi))
    rw [hFTC]
    unfold sheetSqrtContourAntideriv
    have hExp6 : Complex.exp (Complex.I * ((3 * (4 * Real.pi) / 2 : ℝ) : ℂ)) = 1 := by
      have hArg : Complex.I * ((3 * (4 * Real.pi) / 2 : ℝ) : ℂ) =
          (3 : ℕ) * (2 * (Real.pi : ℂ) * Complex.I) := by
        push_cast
        ring
      rw [hArg, Complex.exp_nat_mul, Complex.exp_two_pi_mul_I, one_pow]
    have hExp0 : Complex.exp (Complex.I * ((3 * (0 : ℝ) / 2 : ℝ) : ℂ)) = 1 := by
      simp
    rw [hExp6, hExp0]
    ring
  have hTwoPi :
      (∫ θ in (0 : ℝ)..(2 * Real.pi), sheetSqrt 1 r θ * circleMeasureDz r θ) =
        -(4 / 3 : ℂ) * (Real.sqrt r : ℂ) * (r : ℂ) := by
    have hFTC := intervalIntegral.integral_eq_sub_of_hasDerivAt
      (f := sheetSqrtContourAntideriv 1 r)
      (f' := fun θ : ℝ => sheetSqrt 1 r θ * circleMeasureDz r θ)
      (a := (0 : ℝ)) (b := 2 * Real.pi)
      (fun θ _ => hasDerivAt_sheetSqrtContourAntideriv 1 r θ)
      ((hCont 1).intervalIntegrable 0 (2 * Real.pi))
    rw [hFTC]
    unfold sheetSqrtContourAntideriv
    have hExp3 : Complex.exp (Complex.I * ((3 * (2 * Real.pi) / 2 : ℝ) : ℂ)) = -1 := by
      have hArg : Complex.I * ((3 * (2 * Real.pi) / 2 : ℝ) : ℂ) =
          (3 : ℕ) * ((Real.pi : ℂ) * Complex.I) := by
        push_cast
        ring
      rw [hArg, Complex.exp_nat_mul, Complex.exp_pi_mul_I]
      norm_num
    have hExp0 : Complex.exp (Complex.I * ((3 * (0 : ℝ) / 2 : ℝ) : ℂ)) = 1 := by
      simp
    rw [hExp3, hExp0]
    push_cast
    ring
  have hTwoPiNe :
      0 < r → (∫ θ in (0 : ℝ)..(2 * Real.pi), sheetSqrt 1 r θ * circleMeasureDz r θ) ≠ 0 := by
    intro hr
    rw [hTwoPi]
    have hSqrtNe : (Real.sqrt r : ℂ) ≠ 0 := by
      exact_mod_cast (Real.sqrt_pos.mpr hr).ne'
    have hrNe : (r : ℂ) ≠ 0 := by
      exact_mod_cast hr.ne'
    have hCoeffNe : (-(4 / 3 : ℂ)) ≠ 0 := by norm_num
    exact mul_ne_zero (mul_ne_zero hCoeffNe hSqrtNe) hrNe
  exact ⟨hPerDz, hFourPi, hTwoPi, hTwoPiNe⟩

private lemma principal_branch_jump_negative_control (r : ℝ) :
    (0 ≤ r → Complex.normSq (sheetSqrt 1 r (2 * Real.pi) - sheetSqrt 1 r 0) = 4 * r) ∧
    (0 < r →
      0 < Complex.normSq (sheetSqrt 1 r (2 * Real.pi) - sheetSqrt 1 r 0) ∧
      sheetSqrt 1 r (2 * Real.pi) ≠ sheetSqrt 1 r 0) := by
  have hAtZero : sheetSqrt 1 r 0 = (Real.sqrt r : ℂ) := by
    unfold sheetSqrt
    simp
  have hAtTwoPi : sheetSqrt 1 r (2 * Real.pi) = -(Real.sqrt r : ℂ) := by
    have h0 := (sheetSqrt_shift_two_pi 1 r 0).2
    rw [zero_add, hAtZero] at h0
    exact h0
  have hDiff : sheetSqrt 1 r (2 * Real.pi) - sheetSqrt 1 r 0 = (((-(2 * Real.sqrt r) : ℝ)) : ℂ) := by
    rw [hAtTwoPi, hAtZero]
    push_cast
    ring
  have hNormSq : 0 ≤ r → Complex.normSq (sheetSqrt 1 r (2 * Real.pi) - sheetSqrt 1 r 0) = 4 * r := by
    intro hr
    rw [hDiff, Complex.normSq_ofReal]
    have hSq : (Real.sqrt r) ^ 2 = r := Real.sq_sqrt hr
    calc
      -(2 * Real.sqrt r) * -(2 * Real.sqrt r) = 4 * (Real.sqrt r) ^ 2 := by ring
      _ = 4 * r := by rw [hSq]
  refine ⟨hNormSq, ?_⟩
  intro hr
  have hVal := hNormSq hr.le
  have hPos : 0 < Complex.normSq (sheetSqrt 1 r (2 * Real.pi) - sheetSqrt 1 r 0) := by linarith
  have hNe : sheetSqrt 1 r (2 * Real.pi) ≠ sheetSqrt 1 r 0 := by
    intro hEq
    rw [hEq, sub_self, map_zero] at hPos
    linarith
  exact ⟨hPos, hNe⟩

/-- Headline Theorem 3: Exact 2-sheeted Riemann square-root cover `sheetSqrt`, exact `Z_2`
    monodromy (`2 pi` sheet switch and negation, `4 pi` return), exact pointwise and Riemann-sum
    half-period cancellation plus continuous `4 pi` Cauchy contour vanishing, contrasted against
    the paired naive principal-branch cut-discontinuity negative control (`normSq = 4 * r > 0`
    and nonzero single-loop `2 pi` integral `-(4 / 3) * sqrt r * r != 0`). -/
theorem thm_multisheet_sqrt_monodromy_and_cauchy_branch_preservation :
    (∀ (sheet : ℤ) (r θ : ℝ), (sheet = 1 ∨ sheet = -1) → 0 ≤ r →
      (sheetSqrt sheet r θ) ^ 2 = (r : ℂ) * Complex.exp (Complex.I * (θ : ℂ))) ∧
    (∀ (sheet : ℤ) (r θ : ℝ),
      sheetSqrt sheet r (θ + 2 * Real.pi) = sheetSqrt (-sheet) r θ ∧
      sheetSqrt sheet r (θ + 2 * Real.pi) = -(sheetSqrt sheet r θ) ∧
      sheetSqrt sheet r (θ + 4 * Real.pi) = sheetSqrt sheet r θ) ∧
    (∀ (sheet : ℤ) (r : ℝ),
      (∀ θ : ℝ, sheetSqrt sheet r θ + sheetSqrt sheet r (θ + 2 * Real.pi) = 0) ∧
      (∀ (w : ℝ → ℂ), (∀ θ : ℝ, w (θ + 2 * Real.pi) = w θ) →
        ∀ (N : ℕ) (θ : Fin N → ℝ),
          ∑ k : Fin N,
            (sheetSqrt sheet r (θ k) * w (θ k) +
              sheetSqrt sheet r (θ k + 2 * Real.pi) * w (θ k + 2 * Real.pi)) = 0) ∧
      (∀ (w : ℝ → ℂ), (∀ θ : ℝ, w (θ + 2 * Real.pi) = w θ) →
        ∀ (N : ℕ), 0 < N → ∀ θ₀ : ℝ,
          ∑ k ∈ Finset.range (2 * N),
            sheetSqrt sheet r (θ₀ + 2 * Real.pi * (k : ℝ) / (N : ℝ)) *
              w (θ₀ + 2 * Real.pi * (k : ℝ) / (N : ℝ)) = 0) ∧
      (∫ θ in (0 : ℝ)..(4 * Real.pi), sheetSqrt sheet r θ * circleMeasureDz r θ) = 0) ∧
    (∀ r : ℝ,
      (0 ≤ r → Complex.normSq (sheetSqrt 1 r (2 * Real.pi) - sheetSqrt 1 r 0) = 4 * r) ∧
      (0 < r →
        0 < Complex.normSq (sheetSqrt 1 r (2 * Real.pi) - sheetSqrt 1 r 0) ∧
        sheetSqrt 1 r (2 * Real.pi) ≠ sheetSqrt 1 r 0) ∧
      (∫ θ in (0 : ℝ)..(2 * Real.pi), sheetSqrt 1 r θ * circleMeasureDz r θ) =
        -(4 / 3 : ℂ) * (Real.sqrt r : ℂ) * (r : ℂ) ∧
      (0 < r → (∫ θ in (0 : ℝ)..(2 * Real.pi), sheetSqrt 1 r θ * circleMeasureDz r θ) ≠ 0)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro sheet r θ hSheet hr
    exact sheetSqrt_sq sheet r θ hSheet hr
  · intro sheet r θ
    have h2 := sheetSqrt_shift_two_pi sheet r θ
    exact ⟨h2.1, h2.2, sheetSqrt_shift_four_pi sheet r θ⟩
  · intro sheet r
    have hCanc := sheetSqrt_half_period_cancellation sheet r
    have hCauchy := sheetSqrt_cauchy_contour_four_pi_vs_two_pi sheet r
    exact ⟨hCanc.1, hCanc.2.1, hCanc.2.2, hCauchy.2.1⟩
  · intro r
    have hJump := principal_branch_jump_negative_control r
    have hCauchy := sheetSqrt_cauchy_contour_four_pi_vs_two_pi 1 r
    exact ⟨hJump.1, hJump.2, hCauchy.2.2.1, hCauchy.2.2.2⟩

end BackreactingD4HorizonAndLevel3ReggeGribov
end Vibe
end
