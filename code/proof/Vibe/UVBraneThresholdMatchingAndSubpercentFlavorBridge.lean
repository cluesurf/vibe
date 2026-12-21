module

public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Rat.Defs
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Order.ConditionallyCompleteLattice.Basic

import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Non-Universal 5D UV-Brane Threshold Matching, Flavor-Mixed 5D Proton Decay, and Discrete-to-Continuous Flavor Pareto Bounds

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing: (1) the exact Chebyshev midpoint minimization of the `L_∞` universal-shift radius `r_∞ = Δδ_UV / 2 = (max_i Δ_i - min_i Δ_i) / 2` over all universal shifts `s ∈ ℝ` (where `Δδ_UV := tripleSpread Δ = max_i Δ_i - min_i Δ_i` is the three-coupling spread seminorm), the exact unit dual norm of the unification invariant `I(δ) = δ_2 - (5/12) δ_1 - (7/12) δ_3` under `Δδ_UV` (attained uniquely among traceless vectors `δ_1 + δ_2 + δ_3 = 0`, modulo universal shifts `(s, s, s)`, by `(-1/3, +2/3, -1/3) ΔI`), strict 5D NDA ordering `Δδ_M1(M_5) < 1/(4π) < 5/(4π) < Δδ_direct(k)` (with `M4` negative-control violations), and the exact golden-warp LHC Run-3 KK-mass dichotomy `L_5 ≤ 31` pass vs `L_5 ≥ 32` fail at `k = M_GUT` (plus `L_5 ≤ 34` vs `L_5 ≥ 35` at fixed `k`) across `r_1 ∈ [2.44, 2.47]`; (2) the exact warped `(-,+)` IR overlap `I_{X,Y}(0, 0; ε) = (1 - ε)(1 + 3ε) / 12`, third-generation four-fermion flavor-mixing dominance `A_mix(θ) = θ⁴ I₃₃ > I₁₁ ↔ θ > R^{-1/4}`, exact quartic critical-angle proton-lifetime crossover `τ_p(θ) = τ_0 / (1 + θ⁴ R)² < τ_SK ↔ θ > θ_crit = ((√(τ_0 / τ_SK) - 1) / R)^{1/4}`, and the exact trigonometric four-fermion overlap bound proving Super-K violation across `θ ∈ [10^{-3}, π/2]` given `R ≥ 10^{27}` and `τ_0 ≤ 10^6 τ_SK` (algebraic lifetime crossover, not a classification of UV completions); and (3) exact divisibility characterization `M_1 ∣ M_2 ↔ fluxGrid M_1 ⊆ fluxGrid M_2` and objective-infimum monotonicity for embedded rational flux lattices (`ℤ/24 ⊂ ℤ/48, ℤ/72 ⊂ ℤ/144` vs non-divisor `ℤ/17` and non-nested `ℤ/48 ⊄ ℤ/72`), exact Šidák and Bonferroni look-elsewhere inflation inequalities contrasting in-sample search-volume saturation against zero-penalty held-out CV (`N_eff = 1`), and certified `N = 18` `BIC` algebra separating `SM_18` (`52.02 < 18 log 18 < 52.06`) from rigid unitary UV-texture floors (`χ² > 400`) and over-parameterized controls (`k ≥ 18`).

Does not prove: A microscopic quantum-gravity derivation of bare ultraviolet-brane kinetic counterterms or a construction of an anomaly-free discrete baryon-number parity (`ℤ_3^B`) or bulk-split `10` embedding compatible with the `M1` unification spectrum; numerical two-loop Machacek-Vaughn RK4 gauge running, Bessel eigenfunction mode summation, or Nelder-Mead flavor optimization; closure of all 18 PDG 2024 and NuFIT normal-ordering observables to sub-percent precision (`χ²/dof ~ 1`) or beating `SM_18` under exact PDG `BIC_χ²` without relaxing rigid flat-modulus `F_3 / F_3†` UV Yukawa textures; or a topological derivation of discrete bulk-flux integers from an underlying action principle.

Headline theorems:
1. `Vibe.UVBraneThresholdMatchingAndSubpercentFlavorBridge.thm_uvtm_nonuniversal_uv_matching_nda_and_lhc_corridor`
2. `Vibe.UVBraneThresholdMatchingAndSubpercentFlavorBridge.thm_uvtm_flavor_mixed_5d_proton_decay_wall`
3. `Vibe.UVBraneThresholdMatchingAndSubpercentFlavorBridge.thm_uvtm_discrete_flavor_refinement_and_search_volume_pareto`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

noncomputable section

namespace Vibe
namespace UVBraneThresholdMatchingAndSubpercentFlavorBridge

/-! ## Section 1: Minimal Non-Universal UV-Brane Kinetic Splitting, NDA Ordering, and LHC Corridor -/

/-- Three-coupling maximum `max(Δ₁, Δ₂, Δ₃)`. -/
def tripleMax (a b c : ℝ) : ℝ :=
  max a (max b c)

/-- Three-coupling minimum `min(Δ₁, Δ₂, Δ₃)`. -/
def tripleMin (a b c : ℝ) : ℝ :=
  min a (min b c)

/-- Exact three-coupling spread seminorm `Δδ_UV := max_i Δ_i - min_i Δ_i`. -/
def tripleSpread (a b c : ℝ) : ℝ :=
  tripleMax a b c - tripleMin a b c

/-- Exact Chebyshev universal-shift radius `r_∞ := Δδ_UV / 2 = (max_i Δ_i - min_i Δ_i) / 2`. -/
def chebyshevHalfSpread (a b c : ℝ) : ℝ :=
  tripleSpread a b c / 2

/-- Exact Chebyshev midpoint `(max_i Δ_i + min_i Δ_i) / 2` minimizing `max_i |Δ_i - s|`. -/
def chebyshevMidpoint (a b c : ℝ) : ℝ :=
  (tripleMax a b c + tripleMin a b c) / 2

/-- Maximum `L_∞` deviation `max_i |Δ_i - s|` after subtracting a universal shift `s ∈ ℝ`. -/
def maxUniversalShiftDev (a b c s : ℝ) : ℝ :=
  max |a - s| (max |b - s| |c - s|)

/-- Exact one-loop gauge unification invariant `I(δ) = δ₂ - (5/12) δ₁ - (7/12) δ₃`. -/
def unificationInvariantR (d₁ d₂ d₃ : ℝ) : ℝ :=
  d₂ - (5 / 12 : ℝ) * d₁ - (7 / 12 : ℝ) * d₃

/-- Unique traceless minimum-spread UV-brane shift achieving unification invariant `ΔI`:
    `δ_opt(ΔI) = (-1/3, +2/3, -1/3) ΔI`. -/
def optimalTracelessUvShift (ΔI : ℝ) : ℝ × ℝ × ℝ :=
  (-(1 / 3 : ℝ) * ΔI, (2 / 3 : ℝ) * ΔI, -(1 / 3 : ℝ) * ΔI)

/-- Single-mode one-loop 5D NDA benchmark `1 / (4 π)` in `α^{-1}`. -/
def ndaOneLoopSingleMode : ℝ :=
  1 / (4 * Real.pi)

/-- `SU(5)` group-enhanced one-loop 5D NDA benchmark `5 / (4 π)` in `α^{-1}`. -/
def ndaOneLoopSu5 : ℝ :=
  5 / (4 * Real.pi)

/-- Golden-ratio warp step `w = φ^{-2} = (3 - √5) / 2` of the 5D `{3,3,3,4,3}` orthoplex geometry. -/
def goldenWarpStep : ℝ :=
  (3 - Real.sqrt 5) / 2

/-- First `(+,+)` Kaluza-Klein gauge boson mass `m_1^{(+,+)}(L_5) = r_1 k_UV w^{L_5}`. -/
def kkFirstMass (kUv r₁ w : ℝ) (L : ℕ) : ℝ :=
  r₁ * kUv * w ^ L

private lemma chebyshev_midpoint_attains_and_minimizes (a b c : ℝ) :
    maxUniversalShiftDev a b c (chebyshevMidpoint a b c) = chebyshevHalfSpread a b c ∧
    (∀ s : ℝ, chebyshevHalfSpread a b c ≤ maxUniversalShiftDev a b c s) ∧
    (∀ s : ℝ, maxUniversalShiftDev a b c s = chebyshevHalfSpread a b c →
      s = chebyshevMidpoint a b c) := by
  have haLe : a ≤ tripleMax a b c := le_max_left _ _
  have hbLe : b ≤ tripleMax a b c := le_trans (le_max_left _ _) (le_max_right _ _)
  have hcLe : c ≤ tripleMax a b c := le_trans (le_max_right _ _) (le_max_right _ _)
  have haGe : tripleMin a b c ≤ a := min_le_left _ _
  have hbGe : tripleMin a b c ≤ b := le_trans (min_le_right _ _) (min_le_left _ _)
  have hcGe : tripleMin a b c ≤ c := le_trans (min_le_right _ _) (min_le_right _ _)
  have hMidLe : maxUniversalShiftDev a b c (chebyshevMidpoint a b c) ≤ chebyshevHalfSpread a b c := by
    unfold maxUniversalShiftDev chebyshevMidpoint chebyshevHalfSpread tripleSpread
    refine max_le (abs_le.mpr ⟨by linarith, by linarith⟩)
      (max_le (abs_le.mpr ⟨by linarith, by linarith⟩) (abs_le.mpr ⟨by linarith, by linarith⟩))
  have hLower : ∀ s : ℝ, chebyshevHalfSpread a b c ≤ maxUniversalShiftDev a b c s := by
    intro s
    have hMaxBound : tripleMax a b c - s ≤ maxUniversalShiftDev a b c s := by
      unfold tripleMax maxUniversalShiftDev
      rcases le_total b c with hbc | hcb
      · rw [max_eq_right hbc]
        rcases le_total a c with hac | hca
        · rw [max_eq_right hac]
          exact le_trans (le_abs_self (c - s)) (le_trans (le_max_right _ _) (le_max_right _ _))
        · rw [max_eq_left hca]
          exact le_trans (le_abs_self (a - s)) (le_max_left _ _)
      · rw [max_eq_left hcb]
        rcases le_total a b with hab | hba
        · rw [max_eq_right hab]
          exact le_trans (le_abs_self (b - s)) (le_trans (le_max_left _ _) (le_max_right _ _))
        · rw [max_eq_left hba]
          exact le_trans (le_abs_self (a - s)) (le_max_left _ _)
    have hMinBound : s - tripleMin a b c ≤ maxUniversalShiftDev a b c s := by
      unfold tripleMin maxUniversalShiftDev
      rcases le_total b c with hbc | hcb
      · rw [min_eq_left hbc]
        rcases le_total a b with hab | hba
        · rw [min_eq_left hab]
          have h1 : s - a ≤ |a - s| := by rw [abs_sub_comm]; exact le_abs_self (s - a)
          exact le_trans h1 (le_max_left _ _)
        · rw [min_eq_right hba]
          have h1 : s - b ≤ |b - s| := by rw [abs_sub_comm]; exact le_abs_self (s - b)
          exact le_trans h1 (le_trans (le_max_left _ _) (le_max_right _ _))
      · rw [min_eq_right hcb]
        rcases le_total a c with hac | hca
        · rw [min_eq_left hac]
          have h1 : s - a ≤ |a - s| := by rw [abs_sub_comm]; exact le_abs_self (s - a)
          exact le_trans h1 (le_max_left _ _)
        · rw [min_eq_right hca]
          have h1 : s - c ≤ |c - s| := by rw [abs_sub_comm]; exact le_abs_self (s - c)
          exact le_trans h1 (le_trans (le_max_right _ _) (le_max_right _ _))
    unfold chebyshevHalfSpread tripleSpread
    linarith
  have hEq : maxUniversalShiftDev a b c (chebyshevMidpoint a b c) = chebyshevHalfSpread a b c :=
    le_antisymm hMidLe (hLower (chebyshevMidpoint a b c))
  refine ⟨hEq, hLower, ?_⟩
  intro s hs
  have hMaxBound : tripleMax a b c - s ≤ chebyshevHalfSpread a b c := by
    rw [← hs]
    unfold tripleMax maxUniversalShiftDev
    rcases le_total b c with hbc | hcb
    · rw [max_eq_right hbc]
      rcases le_total a c with hac | hca
      · rw [max_eq_right hac]
        exact le_trans (le_abs_self (c - s)) (le_trans (le_max_right _ _) (le_max_right _ _))
      · rw [max_eq_left hca]
        exact le_trans (le_abs_self (a - s)) (le_max_left _ _)
    · rw [max_eq_left hcb]
      rcases le_total a b with hab | hba
      · rw [max_eq_right hab]
        exact le_trans (le_abs_self (b - s)) (le_trans (le_max_left _ _) (le_max_right _ _))
      · rw [max_eq_left hba]
        exact le_trans (le_abs_self (a - s)) (le_max_left _ _)
  have hMinBound : s - tripleMin a b c ≤ chebyshevHalfSpread a b c := by
    rw [← hs]
    unfold tripleMin maxUniversalShiftDev
    rcases le_total b c with hbc | hcb
    · rw [min_eq_left hbc]
      rcases le_total a b with hab | hba
      · rw [min_eq_left hab]
        have h1 : s - a ≤ |a - s| := by rw [abs_sub_comm]; exact le_abs_self (s - a)
        exact le_trans h1 (le_max_left _ _)
      · rw [min_eq_right hba]
        have h1 : s - b ≤ |b - s| := by rw [abs_sub_comm]; exact le_abs_self (s - b)
        exact le_trans h1 (le_trans (le_max_left _ _) (le_max_right _ _))
    · rw [min_eq_right hcb]
      rcases le_total a c with hac | hca
      · rw [min_eq_left hac]
        have h1 : s - a ≤ |a - s| := by rw [abs_sub_comm]; exact le_abs_self (s - a)
        exact le_trans h1 (le_max_left _ _)
      · rw [min_eq_right hca]
        have h1 : s - c ≤ |c - s| := by rw [abs_sub_comm]; exact le_abs_self (s - c)
        exact le_trans h1 (le_trans (le_max_right _ _) (le_max_right _ _))
  unfold chebyshevHalfSpread chebyshevMidpoint tripleSpread at *
  linarith

private lemma unification_invariant_dual_norm_and_optimal_shift :
    (∀ d₁ d₂ d₃ : ℝ, |unificationInvariantR d₁ d₂ d₃| ≤ tripleSpread d₁ d₂ d₃) ∧
    (∀ ΔI : ℝ,
      let v := optimalTracelessUvShift ΔI
      v.1 + v.2.1 + v.2.2 = 0 ∧
      unificationInvariantR v.1 v.2.1 v.2.2 = ΔI ∧
      tripleSpread v.1 v.2.1 v.2.2 = |ΔI| ∧
      chebyshevHalfSpread v.1 v.2.1 v.2.2 = |ΔI| / 2 ∧
      (∀ d₁ d₂ d₃ : ℝ, unificationInvariantR d₁ d₂ d₃ = ΔI →
        tripleSpread v.1 v.2.1 v.2.2 ≤ tripleSpread d₁ d₂ d₃) ∧
      (∀ d₁ d₂ d₃ : ℝ,
        d₁ + d₂ + d₃ = 0 →
        unificationInvariantR d₁ d₂ d₃ = ΔI →
        tripleSpread d₁ d₂ d₃ = |ΔI| →
        d₁ = v.1 ∧ d₂ = v.2.1 ∧ d₃ = v.2.2)) := by
  have hDual : ∀ d₁ d₂ d₃ : ℝ, |unificationInvariantR d₁ d₂ d₃| ≤ tripleSpread d₁ d₂ d₃ := by
    intro d₁ d₂ d₃
    have h1Le : d₁ ≤ tripleMax d₁ d₂ d₃ := le_max_left _ _
    have h2Le : d₂ ≤ tripleMax d₁ d₂ d₃ := le_trans (le_max_left _ _) (le_max_right _ _)
    have h3Le : d₃ ≤ tripleMax d₁ d₂ d₃ := le_trans (le_max_right _ _) (le_max_right _ _)
    have h1Ge : tripleMin d₁ d₂ d₃ ≤ d₁ := min_le_left _ _
    have h2Ge : tripleMin d₁ d₂ d₃ ≤ d₂ := le_trans (min_le_right _ _) (min_le_left _ _)
    have h3Ge : tripleMin d₁ d₂ d₃ ≤ d₃ := le_trans (min_le_right _ _) (min_le_right _ _)
    unfold unificationInvariantR tripleSpread
    rw [abs_le]
    constructor <;> linarith
  refine ⟨hDual, ?_⟩
  intro ΔI
  have hSum : (optimalTracelessUvShift ΔI).1 + (optimalTracelessUvShift ΔI).2.1 +
      (optimalTracelessUvShift ΔI).2.2 = 0 := by
    unfold optimalTracelessUvShift
    ring
  have hInv : unificationInvariantR (optimalTracelessUvShift ΔI).1
      (optimalTracelessUvShift ΔI).2.1 (optimalTracelessUvShift ΔI).2.2 = ΔI := by
    unfold optimalTracelessUvShift unificationInvariantR
    ring
  have hSpread : tripleSpread (optimalTracelessUvShift ΔI).1
      (optimalTracelessUvShift ΔI).2.1 (optimalTracelessUvShift ΔI).2.2 = |ΔI| := by
    unfold optimalTracelessUvShift tripleSpread tripleMax tripleMin
    rcases le_total 0 ΔI with hNonneg | hNonpos
    · have hMax1 : max ((2 / 3 : ℝ) * ΔI) (-(1 / 3 : ℝ) * ΔI) = (2 / 3 : ℝ) * ΔI :=
        max_eq_left (by linarith)
      have hMax2 : max (-(1 / 3 : ℝ) * ΔI) ((2 / 3 : ℝ) * ΔI) = (2 / 3 : ℝ) * ΔI :=
        max_eq_right (by linarith)
      have hMin1 : min ((2 / 3 : ℝ) * ΔI) (-(1 / 3 : ℝ) * ΔI) = -(1 / 3 : ℝ) * ΔI :=
        min_eq_right (by linarith)
      have hMin2 : min (-(1 / 3 : ℝ) * ΔI) (-(1 / 3 : ℝ) * ΔI) = -(1 / 3 : ℝ) * ΔI :=
        min_self _
      rw [hMax1, hMax2, hMin1, hMin2, abs_of_nonneg hNonneg]
      ring
    · have hMax1 : max ((2 / 3 : ℝ) * ΔI) (-(1 / 3 : ℝ) * ΔI) = -(1 / 3 : ℝ) * ΔI :=
        max_eq_right (by linarith)
      have hMax2 : max (-(1 / 3 : ℝ) * ΔI) (-(1 / 3 : ℝ) * ΔI) = -(1 / 3 : ℝ) * ΔI :=
        max_self _
      have hMin1 : min ((2 / 3 : ℝ) * ΔI) (-(1 / 3 : ℝ) * ΔI) = (2 / 3 : ℝ) * ΔI :=
        min_eq_left (by linarith)
      have hMin2 : min (-(1 / 3 : ℝ) * ΔI) ((2 / 3 : ℝ) * ΔI) = (2 / 3 : ℝ) * ΔI :=
        min_eq_right (by linarith)
      rw [hMax1, hMax2, hMin1, hMin2, abs_of_nonpos hNonpos]
      ring
  refine ⟨hSum, hInv, hSpread, ?_, ?_, ?_⟩
  · unfold chebyshevHalfSpread
    rw [hSpread]
  · intro d₁ d₂ d₃ hEq
    rw [hSpread, ← hEq]
    exact hDual d₁ d₂ d₃
  · intro d₁ d₂ d₃ hTr hEq hSp
    have h1Le : d₁ ≤ tripleMax d₁ d₂ d₃ := le_max_left _ _
    have h2Le : d₂ ≤ tripleMax d₁ d₂ d₃ := le_trans (le_max_left _ _) (le_max_right _ _)
    have h3Le : d₃ ≤ tripleMax d₁ d₂ d₃ := le_trans (le_max_right _ _) (le_max_right _ _)
    have h1Ge : tripleMin d₁ d₂ d₃ ≤ d₁ := min_le_left _ _
    have h2Ge : tripleMin d₁ d₂ d₃ ≤ d₂ := le_trans (min_le_right _ _) (min_le_left _ _)
    have h3Ge : tripleMin d₁ d₂ d₃ ≤ d₃ := le_trans (min_le_right _ _) (min_le_right _ _)
    unfold unificationInvariantR tripleSpread optimalTracelessUvShift at *
    rcases le_total 0 ΔI with hNonneg | hNonpos
    · rw [abs_of_nonneg hNonneg] at hSp
      refine ⟨by linarith, by linarith, by linarith⟩
    · rw [abs_of_nonpos hNonpos] at hSp
      refine ⟨by linarith, by linarith, by linarith⟩

private lemma nda_strict_ordering_and_controls :
    (795 / 10000 : ℝ) < ndaOneLoopSingleMode ∧
    ndaOneLoopSingleMode < (796 / 10000 : ℝ) ∧
    (3978 / 10000 : ℝ) < ndaOneLoopSu5 ∧
    ndaOneLoopSu5 < (3980 / 10000 : ℝ) ∧
    (425 / 10000 : ℝ) < ndaOneLoopSingleMode ∧
    ndaOneLoopSingleMode < ndaOneLoopSu5 ∧
    ndaOneLoopSu5 < (3674 / 1000 : ℝ) ∧
    9 * ndaOneLoopSu5 < (3674 / 1000 : ℝ) ∧
    ndaOneLoopSingleMode < (3772 / 10000 : ℝ) ∧
    ndaOneLoopSu5 < (4047 / 10000 : ℝ) := by
  have hPiLo : (3.14159 : ℝ) < Real.pi := by linarith [Real.pi_gt_d6]
  have hPiHi : Real.pi < (3.14160 : ℝ) := by linarith [Real.pi_lt_d6]
  have hFourPiPos : 0 < 4 * Real.pi := by linarith
  have hSingleLo : (795 / 10000 : ℝ) < ndaOneLoopSingleMode := by
    unfold ndaOneLoopSingleMode
    rw [lt_div_iff₀ hFourPiPos]
    nlinarith
  have hSingleHi : ndaOneLoopSingleMode < (796 / 10000 : ℝ) := by
    unfold ndaOneLoopSingleMode
    rw [div_lt_iff₀ hFourPiPos]
    nlinarith
  have hSu5Eq : ndaOneLoopSu5 = 5 * ndaOneLoopSingleMode := by
    unfold ndaOneLoopSu5 ndaOneLoopSingleMode
    ring
  have hSu5Lo : (3978 / 10000 : ℝ) < ndaOneLoopSu5 := by
    unfold ndaOneLoopSu5
    rw [lt_div_iff₀ hFourPiPos]
    nlinarith
  have hSu5Hi : ndaOneLoopSu5 < (3980 / 10000 : ℝ) := by
    unfold ndaOneLoopSu5
    rw [div_lt_iff₀ hFourPiPos]
    nlinarith
  refine ⟨hSingleLo, hSingleHi, hSu5Lo, hSu5Hi, by linarith, by linarith, by linarith,
    by linarith, by linarith, by linarith⟩

private lemma golden_warp_step_bracket :
    (3819 / 10000 : ℝ) < goldenWarpStep ∧ goldenWarpStep < (3820 / 10000 : ℝ) := by
  have hSqrtNonneg : 0 ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
  have hSqrtSq : (Real.sqrt 5) ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSqrtLo : (22360 / 10000 : ℝ) < Real.sqrt 5 := by
    have hSq : (22360 / 10000 : ℝ) ^ 2 < (Real.sqrt 5) ^ 2 := by
      rw [hSqrtSq]
      norm_num
    nlinarith
  have hSqrtHi : Real.sqrt 5 < (22361 / 10000 : ℝ) := by
    have hSq : (Real.sqrt 5) ^ 2 < (22361 / 10000 : ℝ) ^ 2 := by
      rw [hSqrtSq]
      norm_num
    nlinarith
  unfold goldenWarpStep
  constructor <;> linarith

private lemma kk_mass_strict_antitone_and_lhc_dichotomy :
    (∀ (kUv r₁ w : ℝ) (L₁ L₂ : ℕ),
      0 < kUv → 0 < r₁ → 0 < w → w < 1 → L₁ < L₂ →
      kkFirstMass kUv r₁ w L₂ < kkFirstMass kUv r₁ w L₁) ∧
    (∀ (kUv r₁ w mLhc : ℝ) (Lcut : ℕ),
      0 < kUv → 0 < r₁ → 0 < w → w < 1 →
      mLhc ≤ kkFirstMass kUv r₁ w Lcut →
      kkFirstMass kUv r₁ w (Lcut + 1) < mLhc →
      (∀ L : ℕ, L ≤ Lcut → mLhc ≤ kkFirstMass kUv r₁ w L) ∧
      (∀ L : ℕ, Lcut + 1 ≤ L → kkFirstMass kUv r₁ w L < mLhc)) ∧
    (∀ r₁ : ℝ, (244 / 100 : ℝ) ≤ r₁ → r₁ ≤ (247 / 100 : ℝ) →
      (∀ L : ℕ, L ≤ 31 → (4500 : ℝ) ≤ kkFirstMass (3644 / 1000 * (10 : ℝ) ^ 16) r₁ goldenWarpStep L) ∧
      (∀ L : ℕ, 32 ≤ L → kkFirstMass (3644 / 1000 * (10 : ℝ) ^ 16) r₁ goldenWarpStep L < (4500 : ℝ)) ∧
      (∀ L : ℕ, L ≤ 34 → (4500 : ℝ) ≤ kkFirstMass (56256 / 10000 * (10 : ℝ) ^ 17) r₁ goldenWarpStep L) ∧
      (∀ L : ℕ, 35 ≤ L → kkFirstMass (56256 / 10000 * (10 : ℝ) ^ 17) r₁ goldenWarpStep L < (4500 : ℝ))) := by
  have hAnti :
      ∀ (kUv r₁ w : ℝ) (L₁ L₂ : ℕ),
        0 < kUv → 0 < r₁ → 0 < w → w < 1 → L₁ < L₂ →
        kkFirstMass kUv r₁ w L₂ < kkFirstMass kUv r₁ w L₁ := by
    intro kUv r₁ w L₁ L₂ hk hr hw0 hw1 hLt
    unfold kkFirstMass
    have hPow : w ^ L₂ < w ^ L₁ := pow_lt_pow_right_of_lt_one₀ hw0 hw1 hLt
    have hPre : 0 < r₁ * kUv := mul_pos hr hk
    exact mul_lt_mul_of_pos_left hPow hPre
  have hDich :
      ∀ (kUv r₁ w mLhc : ℝ) (Lcut : ℕ),
        0 < kUv → 0 < r₁ → 0 < w → w < 1 →
        mLhc ≤ kkFirstMass kUv r₁ w Lcut →
        kkFirstMass kUv r₁ w (Lcut + 1) < mLhc →
        (∀ L : ℕ, L ≤ Lcut → mLhc ≤ kkFirstMass kUv r₁ w L) ∧
        (∀ L : ℕ, Lcut + 1 ≤ L → kkFirstMass kUv r₁ w L < mLhc) := by
    intro kUv r₁ w mLhc Lcut hk hr hw0 hw1 hPass hFail
    constructor
    · intro L hLe
      rcases eq_or_lt_of_le hLe with rfl | hLt
      · exact hPass
      · exact le_trans hPass (hAnti kUv r₁ w L Lcut hk hr hw0 hw1 hLt).le
    · intro L hGe
      rcases eq_or_lt_of_le hGe with rfl | hLt
      · exact hFail
      · exact lt_trans (hAnti kUv r₁ w (Lcut + 1) L hk hr hw0 hw1 hLt) hFail
  refine ⟨hAnti, hDich, ?_⟩
  have hW := golden_warp_step_bracket
  have hWPos : 0 < goldenWarpStep := by linarith [hW.1]
  have hWLt1 : goldenWarpStep < 1 := by linarith [hW.2]
  intro r₁ hrLo hrHi
  have hrPos : 0 < r₁ := by linarith
  have hGut31 : (4500 : ℝ) ≤ kkFirstMass (3644 / 1000 * (10 : ℝ) ^ 16) r₁ goldenWarpStep 31 := by
    unfold kkFirstMass
    have hPow : (3819 / 10000 : ℝ) ^ 31 ≤ goldenWarpStep ^ 31 :=
      pow_le_pow_left₀ (by norm_num) hW.1.le 31
    have hNum : (4500 : ℝ) ≤ (244 / 100 : ℝ) * (3644 / 1000 * (10 : ℝ) ^ 16) * (3819 / 10000 : ℝ) ^ 31 := by
      norm_num
    have hStep : (244 / 100 : ℝ) * (3644 / 1000 * (10 : ℝ) ^ 16) * (3819 / 10000 : ℝ) ^ 31 ≤
        r₁ * (3644 / 1000 * (10 : ℝ) ^ 16) * goldenWarpStep ^ 31 := by
      gcongr
    exact le_trans hNum hStep
  have hGut32 : kkFirstMass (3644 / 1000 * (10 : ℝ) ^ 16) r₁ goldenWarpStep 32 < (4500 : ℝ) := by
    unfold kkFirstMass
    have hPow : goldenWarpStep ^ 32 ≤ (3820 / 10000 : ℝ) ^ 32 :=
      pow_le_pow_left₀ hWPos.le hW.2.le 32
    have hNum : (247 / 100 : ℝ) * (3644 / 1000 * (10 : ℝ) ^ 16) * (3820 / 10000 : ℝ) ^ 32 < (4500 : ℝ) := by
      norm_num
    have hStep : r₁ * (3644 / 1000 * (10 : ℝ) ^ 16) * goldenWarpStep ^ 32 ≤
        (247 / 100 : ℝ) * (3644 / 1000 * (10 : ℝ) ^ 16) * (3820 / 10000 : ℝ) ^ 32 := by
      gcongr
    exact lt_of_le_of_lt hStep hNum
  have hFix34 : (4500 : ℝ) ≤ kkFirstMass (56256 / 10000 * (10 : ℝ) ^ 17) r₁ goldenWarpStep 34 := by
    unfold kkFirstMass
    have hPow : (3819 / 10000 : ℝ) ^ 34 ≤ goldenWarpStep ^ 34 :=
      pow_le_pow_left₀ (by norm_num) hW.1.le 34
    have hNum : (4500 : ℝ) ≤ (244 / 100 : ℝ) * (56256 / 10000 * (10 : ℝ) ^ 17) * (3819 / 10000 : ℝ) ^ 34 := by
      norm_num
    have hStep : (244 / 100 : ℝ) * (56256 / 10000 * (10 : ℝ) ^ 17) * (3819 / 10000 : ℝ) ^ 34 ≤
        r₁ * (56256 / 10000 * (10 : ℝ) ^ 17) * goldenWarpStep ^ 34 := by
      gcongr
    exact le_trans hNum hStep
  have hFix35 : kkFirstMass (56256 / 10000 * (10 : ℝ) ^ 17) r₁ goldenWarpStep 35 < (4500 : ℝ) := by
    unfold kkFirstMass
    have hPow : goldenWarpStep ^ 35 ≤ (3820 / 10000 : ℝ) ^ 35 :=
      pow_le_pow_left₀ hWPos.le hW.2.le 35
    have hNum : (247 / 100 : ℝ) * (56256 / 10000 * (10 : ℝ) ^ 17) * (3820 / 10000 : ℝ) ^ 35 < (4500 : ℝ) := by
      norm_num
    have hStep : r₁ * (56256 / 10000 * (10 : ℝ) ^ 17) * goldenWarpStep ^ 35 ≤
        (247 / 100 : ℝ) * (56256 / 10000 * (10 : ℝ) ^ 17) * (3820 / 10000 : ℝ) ^ 35 := by
      gcongr
    exact lt_of_le_of_lt hStep hNum
  have hGut := hDich (3644 / 1000 * (10 : ℝ) ^ 16) r₁ goldenWarpStep 4500 31
    (by norm_num) hrPos hWPos hWLt1 hGut31 hGut32
  have hFix := hDich (56256 / 10000 * (10 : ℝ) ^ 17) r₁ goldenWarpStep 4500 34
    (by norm_num) hrPos hWPos hWLt1 hFix34 hFix35
  exact ⟨hGut.1, hGut.2, hFix.1, hFix.2⟩

/-- **Headline Theorem 1 (Minimal Non-Universal UV-Brane Kinetic Matching, 5D NDA Ordering, and
    Golden-Warp LHC Mass-Bound Dichotomy):**
    (1) For any three-coupling shift vector `(Δ₁, Δ₂, Δ₃) ∈ ℝ³`, the Chebyshev midpoint
    `s_* = (max_i Δ_i + min_i Δ_i) / 2` uniquely minimizes the `L_∞` deviation
    `max_i |Δ_i - s|` over all universal shifts `s ∈ ℝ`, attaining exact Chebyshev radius
    `r_∞ = Δδ_UV / 2 = (max_i Δ_i - min_i Δ_i) / 2` where `Δδ_UV := tripleSpread Δ = max_i Δ_i - min_i Δ_i`.
    Independently, the unification invariant `I(δ) = δ₂ - (5/12) δ₁ - (7/12) δ₃` has exact unit
    dual norm under the spread seminorm `Δδ_UV` (`|I(δ)| ≤ tripleSpread δ`), attained uniquely
    among traceless vectors (`δ₁ + δ₂ + δ₃ = 0`, modulo universal shifts `(s, s, s)`) by
    `(-1/3, +2/3, -1/3) ΔI` with exact spread `Δδ_UV = |ΔI|` and Chebyshev radius `r_∞ = |ΔI| / 2`.
    (2) Exact 5D NDA counterterm scales satisfy `0.0795 < 1/(4π) < 0.0796` and
    `0.3978 < 5/(4π) < 0.3980`, establishing the strict ordering
    `Δδ_M1(M_5) = 0.0425 < 1/(4π) < 5/(4π) < 9 · 5/(4π) < 3.674 = Δδ_direct(k)` (with the
    `M4` conformal control exceeding `1/(4π)` at `M_5` and exceeding `5/(4π)` at `M_Pl`).
    (3) For any warp step `w ∈ (0, 1)`, the first KK mass `m_1^{(+,+)}(L) = r₁ k_UV w^L` is
    strictly decreasing in `L`, forcing an exact threshold dichotomy. Instantiated at the
    golden warp step `w = (3 - √5)/2` and LHC Run-3 bound `4500 GeV`, the lowered-`k`
    matched corridor (`k = 3.644 × 10^16 GeV`, `r₁ ∈ [2.44, 2.47]`) passes LHC for every
    `L_5 ≤ 31` (specifically `L_5 = 30, 31`) and violates LHC for every `L_5 ≥ 32`, while
    fixed `k = 5.6256 × 10^17 GeV` passes for every `L_5 ≤ 34` and violates LHC for every
    `L_5 ≥ 35`. -/
theorem thm_uvtm_nonuniversal_uv_matching_nda_and_lhc_corridor :
    (∀ a b c : ℝ,
      maxUniversalShiftDev a b c (chebyshevMidpoint a b c) = chebyshevHalfSpread a b c ∧
      (∀ s : ℝ, chebyshevHalfSpread a b c ≤ maxUniversalShiftDev a b c s) ∧
      (∀ s : ℝ, maxUniversalShiftDev a b c s = chebyshevHalfSpread a b c →
        s = chebyshevMidpoint a b c)) ∧
    ((∀ d₁ d₂ d₃ : ℝ, |unificationInvariantR d₁ d₂ d₃| ≤ tripleSpread d₁ d₂ d₃) ∧
      (∀ ΔI : ℝ,
        let v := optimalTracelessUvShift ΔI
        v.1 + v.2.1 + v.2.2 = 0 ∧
        unificationInvariantR v.1 v.2.1 v.2.2 = ΔI ∧
        tripleSpread v.1 v.2.1 v.2.2 = |ΔI| ∧
        chebyshevHalfSpread v.1 v.2.1 v.2.2 = |ΔI| / 2 ∧
        (∀ d₁ d₂ d₃ : ℝ, unificationInvariantR d₁ d₂ d₃ = ΔI →
          tripleSpread v.1 v.2.1 v.2.2 ≤ tripleSpread d₁ d₂ d₃) ∧
        (∀ d₁ d₂ d₃ : ℝ,
          d₁ + d₂ + d₃ = 0 →
          unificationInvariantR d₁ d₂ d₃ = ΔI →
          tripleSpread d₁ d₂ d₃ = |ΔI| →
          d₁ = v.1 ∧ d₂ = v.2.1 ∧ d₃ = v.2.2))) ∧
    ((795 / 10000 : ℝ) < ndaOneLoopSingleMode ∧
      ndaOneLoopSingleMode < (796 / 10000 : ℝ) ∧
      (3978 / 10000 : ℝ) < ndaOneLoopSu5 ∧
      ndaOneLoopSu5 < (3980 / 10000 : ℝ) ∧
      (425 / 10000 : ℝ) < ndaOneLoopSingleMode ∧
      ndaOneLoopSingleMode < ndaOneLoopSu5 ∧
      ndaOneLoopSu5 < (3674 / 1000 : ℝ) ∧
      9 * ndaOneLoopSu5 < (3674 / 1000 : ℝ) ∧
      ndaOneLoopSingleMode < (3772 / 10000 : ℝ) ∧
      ndaOneLoopSu5 < (4047 / 10000 : ℝ)) ∧
    ((∀ (kUv r₁ w : ℝ) (L₁ L₂ : ℕ),
        0 < kUv → 0 < r₁ → 0 < w → w < 1 → L₁ < L₂ →
        kkFirstMass kUv r₁ w L₂ < kkFirstMass kUv r₁ w L₁) ∧
      (∀ (kUv r₁ w mLhc : ℝ) (Lcut : ℕ),
        0 < kUv → 0 < r₁ → 0 < w → w < 1 →
        mLhc ≤ kkFirstMass kUv r₁ w Lcut →
        kkFirstMass kUv r₁ w (Lcut + 1) < mLhc →
        (∀ L : ℕ, L ≤ Lcut → mLhc ≤ kkFirstMass kUv r₁ w L) ∧
        (∀ L : ℕ, Lcut + 1 ≤ L → kkFirstMass kUv r₁ w L < mLhc)) ∧
      (∀ r₁ : ℝ, (244 / 100 : ℝ) ≤ r₁ → r₁ ≤ (247 / 100 : ℝ) →
        (∀ L : ℕ, L ≤ 31 → (4500 : ℝ) ≤ kkFirstMass (3644 / 1000 * (10 : ℝ) ^ 16) r₁ goldenWarpStep L) ∧
        (∀ L : ℕ, 32 ≤ L → kkFirstMass (3644 / 1000 * (10 : ℝ) ^ 16) r₁ goldenWarpStep L < (4500 : ℝ)) ∧
        (∀ L : ℕ, L ≤ 34 → (4500 : ℝ) ≤ kkFirstMass (56256 / 10000 * (10 : ℝ) ^ 17) r₁ goldenWarpStep L) ∧
        (∀ L : ℕ, 35 ≤ L → kkFirstMass (56256 / 10000 * (10 : ℝ) ^ 17) r₁ goldenWarpStep L < (4500 : ℝ)))) := by
  exact ⟨chebyshev_midpoint_attains_and_minimizes,
    unification_invariant_dual_norm_and_optimal_shift,
    nda_strict_ordering_and_controls,
    kk_mass_strict_antitone_and_lhc_dichotomy⟩

/-! ## Section 2: Flavor-Mixed 5D `(-,+)` `X, Y` Kaluza-Klein Proton-Decay Wall -/

/-- Exact closed-form warped `(-,+)` four-fermion overlap integral at IR localization `c = 0`:
    `I_{X,Y}(0, 0; ε) = ∫_ε^1 t ((1 - t) / (1 - ε))^2 dt = (1 - ε)(1 + 3ε) / 12`. -/
def warpedIrOverlap00 (ε : ℝ) : ℝ :=
  (1 - ε) * (1 + 3 * ε) / 12

/-- Flavor-mixed third-generation four-fermion KK amplitude `A_mix(θ) = θ⁴ I(0, 0)`. -/
def flavorMixedAmplitude (I₃₃ θ : ℝ) : ℝ :=
  θ ^ 4 * I₃₃

/-- Dimension-6 proton lifetime under additive four-fermion flavor-mixed overlap scaling
    `τ_p(θ) = τ_0 / (1 + θ⁴ R)²` where `R = I(0, 0) / I(c₁, c₁) > 1`. -/
def protonLifetimeQuartic (τ₀ R θ : ℝ) : ℝ :=
  τ₀ / (1 + θ ^ 4 * R) ^ 2

/-- Exact critical mixing threshold `θ_crit = ((√(τ_0 / τ_SK) - 1) / R)^{1/4}` where
    `protonLifetimeQuartic τ₀ R θ_crit = τ_SK`. -/
def criticalMixingAngle (τ₀ τSk R : ℝ) : ℝ :=
  Real.sqrt (Real.sqrt ((Real.sqrt (τ₀ / τSk) - 1) / R))

/-- Exact trigonometric four-fermion warped overlap
    `I_eff(θ) = cos⁴θ I₁₁ + 2 cos²θ sin²θ I₁₃ + sin⁴θ I₃₃`. -/
def warpedEffectiveOverlapTrig (I₁₁ I₁₃ I₃₃ θ : ℝ) : ℝ :=
  (Real.cos θ) ^ 4 * I₁₁ + 2 * (Real.cos θ) ^ 2 * (Real.sin θ) ^ 2 * I₁₃ + (Real.sin θ) ^ 4 * I₃₃

/-- Exact trigonometric 5D proton lifetime `τ_p(θ) = τ_0 (I₁₁ / I_eff(θ))²`. -/
def protonLifetimeTrig (τ₀ I₁₁ I₁₃ I₃₃ θ : ℝ) : ℝ :=
  τ₀ * (I₁₁ / warpedEffectiveOverlapTrig I₁₁ I₁₃ I₃₃ θ) ^ 2

private lemma warped_ir_overlap00_exact :
    warpedIrOverlap00 0 = (1 / 12 : ℝ) ∧
    (∀ ε : ℝ, (1 - ε) ^ 2 * warpedIrOverlap00 ε =
      (1 / 12 : ℝ) - ε ^ 2 / 2 + (2 / 3 : ℝ) * ε ^ 3 - ε ^ 4 / 4) ∧
    (∀ ε : ℝ, 0 < ε → ε < (2 / 3 : ℝ) → (1 / 12 : ℝ) < warpedIrOverlap00 ε) := by
  refine ⟨by unfold warpedIrOverlap00; norm_num, ?_, ?_⟩
  · intro ε
    unfold warpedIrOverlap00
    ring
  · intro ε hPos hLt
    unfold warpedIrOverlap00
    have hQuad : 0 < ε * (2 - 3 * ε) := mul_pos hPos (by linarith)
    linarith

private lemma flavor_mixed_amplitude_dominance_and_critical_threshold :
    (∀ I₁₁ I₃₃ θ : ℝ, 0 < I₁₁ → I₁₁ < I₃₃ → 0 < θ →
      (I₁₁ < flavorMixedAmplitude I₃₃ θ ↔ 1 / Real.sqrt (Real.sqrt (I₃₃ / I₁₁)) < θ)) ∧
    (∀ τ₀ R θ₁ θ₂ : ℝ, 0 < τ₀ → 0 < R → 0 ≤ θ₁ → θ₁ < θ₂ →
      protonLifetimeQuartic τ₀ R θ₂ < protonLifetimeQuartic τ₀ R θ₁) ∧
    (∀ τ₀ τSk R : ℝ, 0 < τSk → τSk < τ₀ → 1 < R →
      0 < criticalMixingAngle τ₀ τSk R ∧
      protonLifetimeQuartic τ₀ R (criticalMixingAngle τ₀ τSk R) = τSk ∧
      (∀ θ : ℝ, 0 ≤ θ →
        (protonLifetimeQuartic τ₀ R θ < τSk ↔ criticalMixingAngle τ₀ τSk R < θ)) ∧
      (∀ θ : ℝ, 0 ≤ θ →
        (τSk ≤ protonLifetimeQuartic τ₀ R θ ↔ θ ≤ criticalMixingAngle τ₀ τSk R))) := by
  have hDom :
      ∀ I₁₁ I₃₃ θ : ℝ, 0 < I₁₁ → I₁₁ < I₃₃ → 0 < θ →
        (I₁₁ < flavorMixedAmplitude I₃₃ θ ↔ 1 / Real.sqrt (Real.sqrt (I₃₃ / I₁₁)) < θ) := by
    intro I₁₁ I₃₃ θ hI₁₁ hLt hθ
    have hRPos : 0 < I₃₃ / I₁₁ := div_pos (by linarith) hI₁₁
    have hSqrtRPos : 0 < Real.sqrt (I₃₃ / I₁₁) := Real.sqrt_pos.mpr hRPos
    have hFourthPos : 0 < Real.sqrt (Real.sqrt (I₃₃ / I₁₁)) := Real.sqrt_pos.mpr hSqrtRPos
    have hFourthPow : (Real.sqrt (Real.sqrt (I₃₃ / I₁₁))) ^ 4 = I₃₃ / I₁₁ := by
      have hSq1 : (Real.sqrt (Real.sqrt (I₃₃ / I₁₁))) ^ 2 = Real.sqrt (I₃₃ / I₁₁) :=
        Real.sq_sqrt hSqrtRPos.le
      have hSq2 : (Real.sqrt (I₃₃ / I₁₁)) ^ 2 = I₃₃ / I₁₁ := Real.sq_sqrt hRPos.le
      have hPow4 : (Real.sqrt (Real.sqrt (I₃₃ / I₁₁))) ^ 4 =
          ((Real.sqrt (Real.sqrt (I₃₃ / I₁₁))) ^ 2) ^ 2 := by ring
      rw [hPow4, hSq1, hSq2]
    unfold flavorMixedAmplitude
    constructor
    · intro hAmp
      rw [div_lt_iff₀ hFourthPos]
      have hMul : 1 < θ ^ 4 * (I₃₃ / I₁₁) := by
        rw [mul_div_assoc', one_lt_div hI₁₁]
        exact hAmp
      have hPow4 : (1 : ℝ) ^ 4 < (θ * Real.sqrt (Real.sqrt (I₃₃ / I₁₁))) ^ 4 := by
        rw [mul_pow, hFourthPow, one_pow]
        exact hMul
      have hProdPos : 0 < θ * Real.sqrt (Real.sqrt (I₃₃ / I₁₁)) := mul_pos hθ hFourthPos
      by_contra hNotLt
      have hLe : θ * Real.sqrt (Real.sqrt (I₃₃ / I₁₁)) ≤ 1 := le_of_not_gt hNotLt
      have hPowLe : (θ * Real.sqrt (Real.sqrt (I₃₃ / I₁₁))) ^ 4 ≤ (1 : ℝ) ^ 4 :=
        pow_le_pow_left₀ hProdPos.le hLe 4
      linarith
    · intro hGt
      have hProd : 1 < θ * Real.sqrt (Real.sqrt (I₃₃ / I₁₁)) := (div_lt_iff₀ hFourthPos).mp hGt
      have hPow4 : (1 : ℝ) ^ 4 < (θ * Real.sqrt (Real.sqrt (I₃₃ / I₁₁))) ^ 4 :=
        pow_lt_pow_left₀ hProd (by norm_num) (by norm_num)
      rw [one_pow, mul_pow, hFourthPow, mul_div_assoc', one_lt_div hI₁₁] at hPow4
      exact hPow4
  have hAnti :
      ∀ τ₀ R θ₁ θ₂ : ℝ, 0 < τ₀ → 0 < R → 0 ≤ θ₁ → θ₁ < θ₂ →
        protonLifetimeQuartic τ₀ R θ₂ < protonLifetimeQuartic τ₀ R θ₁ := by
    intro τ₀ R θ₁ θ₂ hτ₀ hR hθ₁ hLt
    unfold protonLifetimeQuartic
    have hPowLt : θ₁ ^ 4 < θ₂ ^ 4 := pow_lt_pow_left₀ hLt hθ₁ (by norm_num)
    have hBase1 : 0 < 1 + θ₁ ^ 4 * R := by positivity
    have hBaseLt : 1 + θ₁ ^ 4 * R < 1 + θ₂ ^ 4 * R := by nlinarith
    have hDenLt : (1 + θ₁ ^ 4 * R) ^ 2 < (1 + θ₂ ^ 4 * R) ^ 2 := by nlinarith
    have hDen1Pos : 0 < (1 + θ₁ ^ 4 * R) ^ 2 := by positivity
    exact div_lt_div_of_pos_left hτ₀ hDen1Pos hDenLt
  refine ⟨hDom, hAnti, ?_⟩
  intro τ₀ τSk R hSk hτGt hRGt
  have hτ₀Pos : 0 < τ₀ := by linarith
  have hRPos : 0 < R := by linarith
  have hRatioGt1 : 1 < τ₀ / τSk := (one_lt_div hSk).mpr hτGt
  have hSqrtRatioGt1 : 1 < Real.sqrt (τ₀ / τSk) := by
    have hSq : (1 : ℝ) ^ 2 < (Real.sqrt (τ₀ / τSk)) ^ 2 := by
      rw [Real.sq_sqrt (by linarith), one_pow]
      exact hRatioGt1
    have hNonneg : 0 ≤ Real.sqrt (τ₀ / τSk) := Real.sqrt_nonneg _
    nlinarith
  have hArgPos : 0 < (Real.sqrt (τ₀ / τSk) - 1) / R := div_pos (by linarith) hRPos
  have hSqrtArgPos : 0 < Real.sqrt ((Real.sqrt (τ₀ / τSk) - 1) / R) := Real.sqrt_pos.mpr hArgPos
  have hCritPos : 0 < criticalMixingAngle τ₀ τSk R := Real.sqrt_pos.mpr hSqrtArgPos
  have hCritPow4 : (criticalMixingAngle τ₀ τSk R) ^ 4 = (Real.sqrt (τ₀ / τSk) - 1) / R := by
    unfold criticalMixingAngle
    have hPow4 : (Real.sqrt (Real.sqrt ((Real.sqrt (τ₀ / τSk) - 1) / R))) ^ 4 =
        ((Real.sqrt (Real.sqrt ((Real.sqrt (τ₀ / τSk) - 1) / R))) ^ 2) ^ 2 := by ring
    rw [hPow4, Real.sq_sqrt hSqrtArgPos.le, Real.sq_sqrt hArgPos.le]
  have hAtCrit : protonLifetimeQuartic τ₀ R (criticalMixingAngle τ₀ τSk R) = τSk := by
    unfold protonLifetimeQuartic
    rw [hCritPow4, div_mul_cancel₀ _ (ne_of_gt hRPos)]
    have hSub : 1 + (Real.sqrt (τ₀ / τSk) - 1) = Real.sqrt (τ₀ / τSk) := by ring
    rw [hSub, Real.sq_sqrt (by linarith)]
    field_simp [ne_of_gt hSk]
  have hLtIff :
      ∀ θ : ℝ, 0 ≤ θ →
        (protonLifetimeQuartic τ₀ R θ < τSk ↔ criticalMixingAngle τ₀ τSk R < θ) := by
    intro θ hθ
    constructor
    · intro hLt
      by_contra hNotGt
      have hLe : θ ≤ criticalMixingAngle τ₀ τSk R := le_of_not_gt hNotGt
      rcases eq_or_lt_of_le hLe with rfl | hSmall
      · linarith [hAtCrit]
      · have hBig := hAnti τ₀ R θ (criticalMixingAngle τ₀ τSk R) hτ₀Pos hRPos hθ hSmall
        linarith [hAtCrit]
    · intro hGt
      have hDrop := hAnti τ₀ R (criticalMixingAngle τ₀ τSk R) θ hτ₀Pos hRPos hCritPos.le hGt
      linarith [hAtCrit]
  have hLeIff :
      ∀ θ : ℝ, 0 ≤ θ →
        (τSk ≤ protonLifetimeQuartic τ₀ R θ ↔ θ ≤ criticalMixingAngle τ₀ τSk R) := by
    intro θ hθ
    rw [← not_lt, ← not_lt]
    exact not_congr (hLtIff θ hθ)
  exact ⟨hCritPos, hAtCrit, hLtIff, hLeIff⟩

private lemma trigonometric_overlap_bound_and_uv_pinned_superk_wall :
    (∀ I₁₁ I₁₃ I₃₃ θ : ℝ, 0 < I₁₁ → 0 ≤ I₁₃ → 0 < I₃₃ →
      (Real.sin θ) ^ 4 * I₃₃ ≤ warpedEffectiveOverlapTrig I₁₁ I₁₃ I₃₃ θ ∧
      (Real.sin θ ≠ 0 →
        ∀ τ₀ : ℝ, 0 < τ₀ →
          protonLifetimeTrig τ₀ I₁₁ I₁₃ I₃₃ θ ≤
            τ₀ / ((Real.sin θ) ^ 4 * (I₃₃ / I₁₁)) ^ 2)) ∧
    (∀ τ₀ τSk I₁₁ I₁₃ I₃₃ θ : ℝ,
      0 < τSk → τSk < τ₀ → τ₀ ≤ 10 ^ 6 * τSk →
      0 < I₁₁ → 0 ≤ I₁₃ → (10 : ℝ) ^ 27 * I₁₁ ≤ I₃₃ →
      (1 / 1000 : ℝ) ≤ θ → θ ≤ Real.pi / 2 →
      protonLifetimeQuartic τ₀ (I₃₃ / I₁₁) θ < τSk ∧
      protonLifetimeTrig τ₀ I₁₁ I₁₃ I₃₃ θ < τSk) := by
  have hTrig :
      ∀ I₁₁ I₁₃ I₃₃ θ : ℝ, 0 < I₁₁ → 0 ≤ I₁₃ → 0 < I₃₃ →
        (Real.sin θ) ^ 4 * I₃₃ ≤ warpedEffectiveOverlapTrig I₁₁ I₁₃ I₃₃ θ ∧
        (Real.sin θ ≠ 0 →
          ∀ τ₀ : ℝ, 0 < τ₀ →
            protonLifetimeTrig τ₀ I₁₁ I₁₃ I₃₃ θ ≤
              τ₀ / ((Real.sin θ) ^ 4 * (I₃₃ / I₁₁)) ^ 2) := by
    intro I₁₁ I₁₃ I₃₃ θ hI₁₁ hI₁₃ hI₃₃
    have hTerm1 : 0 ≤ (Real.cos θ) ^ 4 * I₁₁ := by positivity
    have hTerm2 : 0 ≤ 2 * (Real.cos θ) ^ 2 * (Real.sin θ) ^ 2 * I₁₃ := by positivity
    have hLower : (Real.sin θ) ^ 4 * I₃₃ ≤ warpedEffectiveOverlapTrig I₁₁ I₁₃ I₃₃ θ := by
      unfold warpedEffectiveOverlapTrig
      linarith
    refine ⟨hLower, ?_⟩
    intro hSinNe τ₀ hτ₀
    have hSin4Pos : 0 < (Real.sin θ) ^ 4 := by
      have hSqPos : 0 < (Real.sin θ) ^ 2 := sq_pos_of_ne_zero hSinNe
      have hPow : (Real.sin θ) ^ 4 = ((Real.sin θ) ^ 2) ^ 2 := by ring
      rw [hPow]
      exact sq_pos_of_pos hSqPos
    have hSinTermPos : 0 < (Real.sin θ) ^ 4 * I₃₃ := mul_pos hSin4Pos hI₃₃
    have hEffPos : 0 < warpedEffectiveOverlapTrig I₁₁ I₁₃ I₃₃ θ := lt_of_lt_of_le hSinTermPos hLower
    have hFracLe : I₁₁ / warpedEffectiveOverlapTrig I₁₁ I₁₃ I₃₃ θ ≤
        I₁₁ / ((Real.sin θ) ^ 4 * I₃₃) :=
      div_le_div_of_nonneg_left hI₁₁.le hSinTermPos hLower
    have hFracNonneg : 0 ≤ I₁₁ / warpedEffectiveOverlapTrig I₁₁ I₁₃ I₃₃ θ := by positivity
    have hSqLe : (I₁₁ / warpedEffectiveOverlapTrig I₁₁ I₁₃ I₃₃ θ) ^ 2 ≤
        (I₁₁ / ((Real.sin θ) ^ 4 * I₃₃)) ^ 2 :=
      pow_le_pow_left₀ hFracNonneg hFracLe 2
    have hRewrite : τ₀ * (I₁₁ / ((Real.sin θ) ^ 4 * I₃₃)) ^ 2 =
        τ₀ / ((Real.sin θ) ^ 4 * (I₃₃ / I₁₁)) ^ 2 := by
      field_simp [ne_of_gt hI₁₁, ne_of_gt hI₃₃, ne_of_gt hSin4Pos]
    unfold protonLifetimeTrig
    rw [← hRewrite]
    exact mul_le_mul_of_nonneg_left hSqLe hτ₀.le
  refine ⟨hTrig, ?_⟩
  intro τ₀ τSk I₁₁ I₁₃ I₃₃ θ hSk hτGt hτCap hI₁₁ hI₁₃ hRBig hθLo hθHi
  have hτ₀Pos : 0 < τ₀ := by linarith
  have hI₃₃Pos : 0 < I₃₃ := by
    have h0 : 0 < (10 : ℝ) ^ 27 * I₁₁ := by positivity
    linarith
  have hRGe : (10 : ℝ) ^ 27 ≤ I₃₃ / I₁₁ := by
    rw [le_div_iff₀ hI₁₁]
    exact hRBig
  have hPiHi : Real.pi < 4 := by linarith [Real.pi_lt_d6]
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have hSinGe : (5 / 10000 : ℝ) ≤ Real.sin θ := by
    have h1 : 2 / Real.pi * θ ≤ Real.sin θ := Real.mul_le_sin (by linarith) hθHi
    have h2 : (1 / 2 : ℝ) ≤ 2 / Real.pi := by
      rw [le_div_iff₀ hPiPos]
      linarith
    have h3 : (1 / 2 : ℝ) * (1 / 1000 : ℝ) ≤ 2 / Real.pi * θ := by nlinarith
    linarith
  have hSinPos : 0 < Real.sin θ := by linarith
  have hSin4Ge : (5 / 10000 : ℝ) ^ 4 ≤ (Real.sin θ) ^ 4 :=
    pow_le_pow_left₀ (by norm_num) hSinGe 4
  have hProdGe : (10 : ℝ) ^ 10 ≤ (Real.sin θ) ^ 4 * (I₃₃ / I₁₁) := by
    have hNum : (10 : ℝ) ^ 10 ≤ (5 / 10000 : ℝ) ^ 4 * (10 : ℝ) ^ 27 := by norm_num
    have hStep : (5 / 10000 : ℝ) ^ 4 * (10 : ℝ) ^ 27 ≤ (Real.sin θ) ^ 4 * (I₃₃ / I₁₁) :=
      mul_le_mul hSin4Ge hRGe (by positivity) (by positivity)
    exact le_trans hNum hStep
  have hDenTrigGt : (10 : ℝ) ^ 6 < ((Real.sin θ) ^ 4 * (I₃₃ / I₁₁)) ^ 2 := by
    have hNum : (10 : ℝ) ^ 6 < ((10 : ℝ) ^ 10) ^ 2 := by norm_num
    have hSq : ((10 : ℝ) ^ 10) ^ 2 ≤ ((Real.sin θ) ^ 4 * (I₃₃ / I₁₁)) ^ 2 :=
      pow_le_pow_left₀ (by positivity) hProdGe 2
    exact lt_of_lt_of_le hNum hSq
  have hQuartBaseGe : (10 : ℝ) ^ 14 ≤ 1 + θ ^ 4 * (I₃₃ / I₁₁) := by
    have hθ4 : (1 / 1000 : ℝ) ^ 4 ≤ θ ^ 4 := pow_le_pow_left₀ (by norm_num) hθLo 4
    have hNum : (10 : ℝ) ^ 14 ≤ (1 / 1000 : ℝ) ^ 4 * (10 : ℝ) ^ 27 := by norm_num
    have hStep : (1 / 1000 : ℝ) ^ 4 * (10 : ℝ) ^ 27 ≤ θ ^ 4 * (I₃₃ / I₁₁) :=
      mul_le_mul hθ4 hRGe (by positivity) (by positivity)
    linarith
  have hDenQuartGt : (10 : ℝ) ^ 6 < (1 + θ ^ 4 * (I₃₃ / I₁₁)) ^ 2 := by
    have hNum : (10 : ℝ) ^ 6 < ((10 : ℝ) ^ 14) ^ 2 := by norm_num
    have hSq : ((10 : ℝ) ^ 14) ^ 2 ≤ (1 + θ ^ 4 * (I₃₃ / I₁₁)) ^ 2 :=
      pow_le_pow_left₀ (by positivity) hQuartBaseGe 2
    exact lt_of_lt_of_le hNum hSq
  constructor
  · unfold protonLifetimeQuartic
    have hDenPos : 0 < (1 + θ ^ 4 * (I₃₃ / I₁₁)) ^ 2 := by positivity
    rw [div_lt_iff₀ hDenPos]
    nlinarith
  · have hUpper := (hTrig I₁₁ I₁₃ I₃₃ θ hI₁₁ hI₁₃ hI₃₃Pos).2 (ne_of_gt hSinPos) τ₀ hτ₀Pos
    have hDenPos : 0 < ((Real.sin θ) ^ 4 * (I₃₃ / I₁₁)) ^ 2 := by positivity
    have hStrict : τ₀ / ((Real.sin θ) ^ 4 * (I₃₃ / I₁₁)) ^ 2 < τSk := by
      rw [div_lt_iff₀ hDenPos]
      nlinarith
    exact lt_of_le_of_lt hUpper hStrict

/-- **Headline Theorem 2 (Flavor-Mixed 5D `(-,+)` `X, Y` Kaluza-Klein Proton-Decay Wall):**
    (1) The exact warped `(-,+)` IR overlap integral satisfies
    `I_{X,Y}(0, 0; ε) = (1 - ε)(1 + 3ε) / 12` (equaling `1/12` at `ε = 0` and exceeding
    `1/12` across `0 < ε < 2/3`).
    (2) For any UV-pinned light fermion (`I₁₁ > 0`) mixed by angle `θ > 0` into an IR-localized
    third generation (`I₃₃ > I₁₁`, enhancement ratio `R = I₃₃ / I₁₁ > 1`), the four-fermion
    flavor-mixed amplitude `A_mix(θ) = θ⁴ I₃₃` dominates over `I₁₁` if and only if
    `θ > R^{-1/4}`. Under the additive four-fermion dimension-6 lifetime scaling
    `τ_p(θ) = τ_0 / (1 + θ⁴ R)²`, `τ_p` is strictly decreasing on `[0, ∞)` and crosses
    Super-Kamiokande `τ_SK` at the unique exact critical threshold
    `θ_crit = ((√(τ_0 / τ_SK) - 1) / R)^{1/4}`, satisfying `τ_p(θ) < τ_SK ↔ θ > θ_crit`.
    (3) Under the exact trigonometric four-fermion overlap
    `I_eff(θ) = cos⁴θ I₁₁ + 2 cos²θ sin²θ I₁₃ + sin⁴θ I₃₃`, `I_eff(θ) ≥ sin⁴θ I₃₃` yields
    `τ_p^trig(θ) ≤ τ_0 / (sin⁴θ · R)²`. Consequently, for any overlap hierarchy `R ≥ 10^{27}`
    and unmixed lifetime `τ_0 ≤ 10^6 τ_SK` (covering both conservative and JLQCD evaluations in
    the UV-pinned `c(10_1) = 1.15` regime), EVERY misalignment angle `θ ∈ [10^{-3}, π/2]`
    (covering `10^{-3}`, `λ³`, `λ²`, and `λ`) drives BOTH `τ_p(θ)` and `τ_p^trig(θ)` strictly
    below `τ_SK`. This establishes the exact algebraic lifetime crossover given `R ≥ 10^{27}`;
    it does not classify UV completions (such as baryon-number parities or bulk-split embeddings)
    that forbid or modify the four-fermion operator itself. -/
theorem thm_uvtm_flavor_mixed_5d_proton_decay_wall :
    (warpedIrOverlap00 0 = (1 / 12 : ℝ) ∧
      (∀ ε : ℝ, (1 - ε) ^ 2 * warpedIrOverlap00 ε =
        (1 / 12 : ℝ) - ε ^ 2 / 2 + (2 / 3 : ℝ) * ε ^ 3 - ε ^ 4 / 4) ∧
      (∀ ε : ℝ, 0 < ε → ε < (2 / 3 : ℝ) → (1 / 12 : ℝ) < warpedIrOverlap00 ε)) ∧
    ((∀ I₁₁ I₃₃ θ : ℝ, 0 < I₁₁ → I₁₁ < I₃₃ → 0 < θ →
        (I₁₁ < flavorMixedAmplitude I₃₃ θ ↔ 1 / Real.sqrt (Real.sqrt (I₃₃ / I₁₁)) < θ)) ∧
      (∀ τ₀ R θ₁ θ₂ : ℝ, 0 < τ₀ → 0 < R → 0 ≤ θ₁ → θ₁ < θ₂ →
        protonLifetimeQuartic τ₀ R θ₂ < protonLifetimeQuartic τ₀ R θ₁) ∧
      (∀ τ₀ τSk R : ℝ, 0 < τSk → τSk < τ₀ → 1 < R →
        0 < criticalMixingAngle τ₀ τSk R ∧
        protonLifetimeQuartic τ₀ R (criticalMixingAngle τ₀ τSk R) = τSk ∧
        (∀ θ : ℝ, 0 ≤ θ →
          (protonLifetimeQuartic τ₀ R θ < τSk ↔ criticalMixingAngle τ₀ τSk R < θ)) ∧
        (∀ θ : ℝ, 0 ≤ θ →
          (τSk ≤ protonLifetimeQuartic τ₀ R θ ↔ θ ≤ criticalMixingAngle τ₀ τSk R)))) ∧
    ((∀ I₁₁ I₁₃ I₃₃ θ : ℝ, 0 < I₁₁ → 0 ≤ I₁₃ → 0 < I₃₃ →
        (Real.sin θ) ^ 4 * I₃₃ ≤ warpedEffectiveOverlapTrig I₁₁ I₁₃ I₃₃ θ ∧
        (Real.sin θ ≠ 0 →
          ∀ τ₀ : ℝ, 0 < τ₀ →
            protonLifetimeTrig τ₀ I₁₁ I₁₃ I₃₃ θ ≤
              τ₀ / ((Real.sin θ) ^ 4 * (I₃₃ / I₁₁)) ^ 2)) ∧
      (∀ τ₀ τSk I₁₁ I₁₃ I₃₃ θ : ℝ,
        0 < τSk → τSk < τ₀ → τ₀ ≤ 10 ^ 6 * τSk →
        0 < I₁₁ → 0 ≤ I₁₃ → (10 : ℝ) ^ 27 * I₁₁ ≤ I₃₃ →
        (1 / 1000 : ℝ) ≤ θ → θ ≤ Real.pi / 2 →
        protonLifetimeQuartic τ₀ (I₃₃ / I₁₁) θ < τSk ∧
        protonLifetimeTrig τ₀ I₁₁ I₁₃ I₃₃ θ < τSk)) := by
  exact ⟨warped_ir_overlap00_exact,
    flavor_mixed_amplitude_dominance_and_critical_threshold,
    trigonometric_overlap_bound_and_uv_pinned_superk_wall⟩

/-! ## Section 3: Discrete Flux Lattice Refinement, Look-Elsewhere Inflation, and `BIC` Pareto Algebra -/

/-- Embedded rational bulk-flux grid `(1/M) ℤ ⊂ ℚ` for denominator `M : ℕ`. -/
def fluxGrid (M : ℕ) : Set ℚ :=
  { q : ℚ | ∃ n : ℤ, q = (n : ℚ) / (M : ℚ) }

/-- Product flux grid `((1/M) ℤ)^d ⊂ ℚ^d` for `d` discrete bulk-flux coordinates. -/
def fluxGridTuple (d M : ℕ) : Set (Fin d → ℚ) :=
  { x : Fin d → ℚ | ∀ i : Fin d, x i ∈ fluxGrid M }

/-- Šidák look-elsewhere-adjusted `p`-value `1 - (1 - p)^N` over `N` effective trials. -/
def sidakAdjustedP (p : ℝ) (N : ℕ) : ℝ :=
  1 - (1 - p) ^ N

/-- Bonferroni look-elsewhere-adjusted `p`-value `min(1, N · p)` over `N` effective trials. -/
def bonferroniAdjustedP (p : ℝ) (N : ℕ) : ℝ :=
  min 1 ((N : ℝ) * p)

/-- Bayesian Information Criterion `BIC(χ², k) = χ² + k · log 18` on the `18`-observable flavor set. -/
def flavorBic18 (chi2 : ℝ) (k : ℤ) : ℝ :=
  chi2 + (k : ℝ) * Real.log 18

/-- Standard Model `18`-parameter baseline `BIC_SM = 18 · log 18`. -/
def sm18Bic : ℝ :=
  flavorBic18 0 18

private lemma flux_grid_divisibility_and_infimum_monotonicity :
    (∀ M₁ M₂ : ℕ, 0 < M₁ → 0 < M₂ → (M₁ ∣ M₂ ↔ fluxGrid M₁ ⊆ fluxGrid M₂)) ∧
    (∀ (d M₁ M₂ : ℕ) (f : (Fin d → ℚ) → ℝ),
      0 < M₁ → 0 < M₂ → M₁ ∣ M₂ →
      BddBelow (f '' fluxGridTuple d M₂) →
      sInf (f '' fluxGridTuple d M₂) ≤ sInf (f '' fluxGridTuple d M₁)) ∧
    (24 ∣ 48 ∧ 24 ∣ 72 ∧ 48 ∣ 144 ∧ 72 ∣ 144 ∧ ¬ (24 ∣ 17) ∧ ¬ (48 ∣ 72) ∧
      fluxGrid 24 ⊆ fluxGrid 48 ∧ fluxGrid 24 ⊆ fluxGrid 72 ∧
      fluxGrid 48 ⊆ fluxGrid 144 ∧ fluxGrid 72 ⊆ fluxGrid 144 ∧
      ¬ (fluxGrid 24 ⊆ fluxGrid 17) ∧ ¬ (fluxGrid 48 ⊆ fluxGrid 72)) := by
  have hDivIff : ∀ M₁ M₂ : ℕ, 0 < M₁ → 0 < M₂ → (M₁ ∣ M₂ ↔ fluxGrid M₁ ⊆ fluxGrid M₂) := by
    intro M₁ M₂ hM₁ hM₂
    have hM₁Ne : (M₁ : ℚ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.ne_of_gt hM₁)
    have hM₂Ne : (M₂ : ℚ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.ne_of_gt hM₂)
    constructor
    · rintro ⟨k, hk⟩ q ⟨n, rfl⟩
      refine ⟨n * (k : ℤ), ?_⟩
      have hkQ : (M₂ : ℚ) = (M₁ : ℚ) * (k : ℚ) := by exact_mod_cast hk
      have hkNe : (k : ℚ) ≠ 0 := by
        intro hk0
        rw [hk0, mul_zero] at hkQ
        exact hM₂Ne hkQ
      push_cast
      rw [hkQ]
      field_simp [hM₁Ne, hkNe]
    · intro hSub
      have hMem : ((1 : ℤ) : ℚ) / (M₁ : ℚ) ∈ fluxGrid M₂ := hSub ⟨1, rfl⟩
      rcases hMem with ⟨n, hn⟩
      have hMul : ((M₂ : ℤ) : ℚ) = (n : ℚ) * ((M₁ : ℤ) : ℚ) := by
        have h1 : (1 : ℚ) * (M₂ : ℚ) = (n : ℚ) * (M₁ : ℚ) := by
          have hStep := congrArg (fun x => x * (M₁ : ℚ) * (M₂ : ℚ)) hn
          have hL : ((1 : ℤ) : ℚ) / (M₁ : ℚ) * (M₁ : ℚ) * (M₂ : ℚ) = (1 : ℚ) * (M₂ : ℚ) := by
            push_cast
            field_simp [hM₁Ne]
          have hR : (n : ℚ) / (M₂ : ℚ) * (M₁ : ℚ) * (M₂ : ℚ) = (n : ℚ) * (M₁ : ℚ) := by
            field_simp [hM₂Ne]
          linarith
        push_cast
        linarith
      have hInt : (M₂ : ℤ) = n * (M₁ : ℤ) := by exact_mod_cast hMul
      have hNonneg : 0 ≤ n := by
        by_contra hNeg
        have hNLt : n < 0 := lt_of_not_ge hNeg
        have hM₁PosZ : (0 : ℤ) < (M₁ : ℤ) := by omega
        have hProdNeg : n * (M₁ : ℤ) < 0 := mul_neg_of_neg_of_pos hNLt hM₁PosZ
        have hM₂PosZ : (0 : ℤ) < (M₂ : ℤ) := by omega
        omega
      refine ⟨n.toNat, ?_⟩
      have hnCast : (n.toNat : ℤ) = n := Int.toNat_of_nonneg hNonneg
      have hInt2 : (M₂ : ℤ) = (M₁ : ℤ) * (n.toNat : ℤ) := by
        rw [hnCast, mul_comm]
        exact hInt
      exact_mod_cast hInt2
  have hInf :
      ∀ (d M₁ M₂ : ℕ) (f : (Fin d → ℚ) → ℝ),
        0 < M₁ → 0 < M₂ → M₁ ∣ M₂ →
        BddBelow (f '' fluxGridTuple d M₂) →
        sInf (f '' fluxGridTuple d M₂) ≤ sInf (f '' fluxGridTuple d M₁) := by
    intro d M₁ M₂ f hM₁ hM₂ hDiv hBdd
    have hGridSub : fluxGrid M₁ ⊆ fluxGrid M₂ := (hDivIff M₁ M₂ hM₁ hM₂).mp hDiv
    have hTupleSub : fluxGridTuple d M₁ ⊆ fluxGridTuple d M₂ := fun x hx i => hGridSub (hx i)
    have hNonempty : (f '' fluxGridTuple d M₁).Nonempty := by
      refine ⟨f (fun _ => 0), fun _ => 0, ?_, rfl⟩
      intro _
      exact ⟨0, by simp⟩
    exact csInf_le_csInf hBdd hNonempty (Set.image_mono hTupleSub)
  refine ⟨hDivIff, hInf, ?_⟩
  have h24_48 : 24 ∣ 48 := by decide
  have h24_72 : 24 ∣ 72 := by decide
  have h48_144 : 48 ∣ 144 := by decide
  have h72_144 : 72 ∣ 144 := by decide
  have hNot24_17 : ¬ (24 ∣ 17) := by decide
  have hNot48_72 : ¬ (48 ∣ 72) := by decide
  refine ⟨h24_48, h24_72, h48_144, h72_144, hNot24_17, hNot48_72,
    (hDivIff 24 48 (by omega) (by omega)).mp h24_48,
    (hDivIff 24 72 (by omega) (by omega)).mp h24_72,
    (hDivIff 48 144 (by omega) (by omega)).mp h48_144,
    (hDivIff 72 144 (by omega) (by omega)).mp h72_144,
    mt (hDivIff 24 17 (by omega) (by omega)).mpr hNot24_17,
    mt (hDivIff 48 72 (by omega) (by omega)).mpr hNot48_72⟩

private lemma one_add_mul_le_pow_nonneg (x : ℝ) (hx : 0 ≤ x) (N : ℕ) :
    1 + (N : ℝ) * x ≤ (1 + x) ^ N := by
  induction N with
  | zero => simp
  | succ k ih =>
    push_cast
    rw [pow_succ]
    have hStep : (1 + (k : ℝ) * x) * (1 + x) ≤ (1 + x) ^ k * (1 + x) :=
      mul_le_mul_of_nonneg_right ih (by linarith)
    have hQuad : 0 ≤ (k : ℝ) * x ^ 2 := by positivity
    nlinarith

private lemma one_sub_mul_le_pow_unit (p : ℝ) (hp1 : p ≤ 1) (N : ℕ) :
    1 - (N : ℝ) * p ≤ (1 - p) ^ N := by
  induction N with
  | zero => simp
  | succ k ih =>
    push_cast
    rw [pow_succ]
    have hStep : (1 - (k : ℝ) * p) * (1 - p) ≤ (1 - p) ^ k * (1 - p) :=
      mul_le_mul_of_nonneg_right ih (by linarith)
    have hQuad : 0 ≤ (k : ℝ) * p ^ 2 := by positivity
    nlinarith

private lemma sidak_bonferroni_inflation_and_heldout_cv :
    (∀ p : ℝ, 0 ≤ p → p ≤ 1 → sidakAdjustedP p 1 = p ∧ bonferroniAdjustedP p 1 = p) ∧
    (∀ (p : ℝ) (N : ℕ), 0 ≤ p → p ≤ 1 →
      0 ≤ sidakAdjustedP p N ∧
      sidakAdjustedP p N ≤ bonferroniAdjustedP p N ∧
      bonferroniAdjustedP p N ≤ 1 ∧
      1 - Real.exp (-(N : ℝ) * p) ≤ sidakAdjustedP p N ∧
      ((N : ℝ) * p) / (1 + (N : ℝ) * p) ≤ sidakAdjustedP p N) ∧
    (∀ (p : ℝ) (N₁ N₂ : ℕ), 0 ≤ p → p ≤ 1 → N₁ ≤ N₂ →
      sidakAdjustedP p N₁ ≤ sidakAdjustedP p N₂ ∧
      bonferroniAdjustedP p N₁ ≤ bonferroniAdjustedP p N₂) ∧
    (∀ (p : ℝ) (N : ℕ), (1 / 2001 : ℝ) ≤ p → p ≤ 1 → 10 ^ 11 ≤ N →
      bonferroniAdjustedP p N = 1 ∧ 1 - (1 / (10 : ℝ) ^ 6) < sidakAdjustedP p N) := by
  have hCv : ∀ p : ℝ, 0 ≤ p → p ≤ 1 → sidakAdjustedP p 1 = p ∧ bonferroniAdjustedP p 1 = p := by
    intro p _ hp1
    unfold sidakAdjustedP bonferroniAdjustedP
    constructor
    · ring
    · simp only [Nat.cast_one, one_mul]
      exact min_eq_right hp1
  have hBounds :
      ∀ (p : ℝ) (N : ℕ), 0 ≤ p → p ≤ 1 →
        0 ≤ sidakAdjustedP p N ∧
        sidakAdjustedP p N ≤ bonferroniAdjustedP p N ∧
        bonferroniAdjustedP p N ≤ 1 ∧
        1 - Real.exp (-(N : ℝ) * p) ≤ sidakAdjustedP p N ∧
        ((N : ℝ) * p) / (1 + (N : ℝ) * p) ≤ sidakAdjustedP p N := by
    intro p N hp0 hp1
    have hOneSubNonneg : 0 ≤ 1 - p := by linarith
    have hOneSubLe1 : 1 - p ≤ 1 := by linarith
    have hPowNonneg : 0 ≤ (1 - p) ^ N := pow_nonneg hOneSubNonneg N
    have hPowLe1 : (1 - p) ^ N ≤ 1 := pow_le_one₀ hOneSubNonneg hOneSubLe1
    have hBern := one_sub_mul_le_pow_unit p hp1 N
    have hExpStep : 1 - p ≤ Real.exp (-p) := by
      have h := Real.add_one_le_exp (-p)
      linarith
    have hExpPow : (1 - p) ^ N ≤ Real.exp (-(N : ℝ) * p) := by
      have h1 : (1 - p) ^ N ≤ (Real.exp (-p)) ^ N := pow_le_pow_left₀ hOneSubNonneg hExpStep N
      rw [← Real.exp_nat_mul] at h1
      have hArg : (N : ℝ) * (-p) = -(N : ℝ) * p := by ring
      rw [hArg] at h1
      exact h1
    have hRatPow : (1 - p) ^ N ≤ 1 / (1 + (N : ℝ) * p) := by
      have hDenPos : 0 < 1 + (N : ℝ) * p := by positivity
      have hProdLe : (1 - p) * (1 + p) ≤ 1 := by nlinarith
      have hPowProd : (1 - p) ^ N * (1 + p) ^ N ≤ 1 := by
        rw [← mul_pow]
        exact pow_le_one₀ (by positivity) hProdLe
      have hBernPlus := one_add_mul_le_pow_nonneg p hp0 N
      have hProd2 : (1 - p) ^ N * (1 + (N : ℝ) * p) ≤ 1 := by
        exact le_trans (mul_le_mul_of_nonneg_left hBernPlus hPowNonneg) hPowProd
      rw [le_div_iff₀ hDenPos]
      exact hProd2
    unfold sidakAdjustedP bonferroniAdjustedP
    refine ⟨by linarith, le_min (by linarith) (by linarith), min_le_left _ _, by linarith, ?_⟩
    have hDenPos : 0 < 1 + (N : ℝ) * p := by positivity
    have hSubId : 1 - 1 / (1 + (N : ℝ) * p) = ((N : ℝ) * p) / (1 + (N : ℝ) * p) := by
      field_simp [ne_of_gt hDenPos]
      ring
    linarith
  have hMono :
      ∀ (p : ℝ) (N₁ N₂ : ℕ), 0 ≤ p → p ≤ 1 → N₁ ≤ N₂ →
        sidakAdjustedP p N₁ ≤ sidakAdjustedP p N₂ ∧
        bonferroniAdjustedP p N₁ ≤ bonferroniAdjustedP p N₂ := by
    intro p N₁ N₂ hp0 hp1 hLe
    unfold sidakAdjustedP bonferroniAdjustedP
    have hPowAnti : (1 - p) ^ N₂ ≤ (1 - p) ^ N₁ :=
      pow_le_pow_of_le_one (by linarith) (by linarith) hLe
    have hCastLe : (N₁ : ℝ) ≤ (N₂ : ℝ) := by exact_mod_cast hLe
    constructor
    · linarith
    · exact min_le_min_left 1 (mul_le_mul_of_nonneg_right hCastLe hp0)
  refine ⟨hCv, hBounds, hMono, ?_⟩
  intro p N hpLo hpHi hNGe
  have hp0 : 0 ≤ p := by linarith
  have hNCast : ((10 : ℝ) ^ 11) ≤ (N : ℝ) := by exact_mod_cast hNGe
  have hNpGe : (4 * (10 : ℝ) ^ 7) ≤ (N : ℝ) * p := by nlinarith
  have hBonf : bonferroniAdjustedP p N = 1 := by
    unfold bonferroniAdjustedP
    exact min_eq_left (by linarith)
  have hRatBound := (hBounds p N hp0 hpHi).2.2.2.2
  have hDenPos : 0 < 1 + (N : ℝ) * p := by linarith
  have hSat : 1 - (1 / (10 : ℝ) ^ 6) < ((N : ℝ) * p) / (1 + (N : ℝ) * p) := by
    rw [lt_div_iff₀ hDenPos]
    nlinarith
  exact ⟨hBonf, lt_of_lt_of_le hSat hRatBound⟩

private lemma exp_upper_of_small_unit (δ : ℝ) (hLt : δ < 1) :
    Real.exp δ ≤ 1 / (1 - δ) := by
  have hPosSub : 0 < 1 - δ := by linarith
  have hNeg : 1 - δ ≤ Real.exp (-δ) := by
    have h := Real.add_one_le_exp (-δ)
    linarith
  have hProd : (1 - δ) * Real.exp δ ≤ 1 := by
    calc
      (1 - δ) * Real.exp δ ≤ Real.exp (-δ) * Real.exp δ :=
        mul_le_mul_of_nonneg_right hNeg (Real.exp_pos δ).le
      _ = Real.exp (-δ + δ) := (Real.exp_add (-δ) δ).symm
      _ = 1 := by simp
  rw [le_div_iff₀ hPosSub]
  linarith

private lemma sm18_bic_bracket_and_separation :
    ((5202 / 100 : ℝ) < sm18Bic ∧ sm18Bic < (5206 / 100 : ℝ)) ∧
    (∀ (chi2 : ℝ) (k : ℤ),
      flavorBic18 chi2 k < sm18Bic ↔ chi2 < (18 - (k : ℝ)) * Real.log 18) ∧
    (∀ (k : ℤ) (chi2 : ℝ), 0 ≤ k → 400 < chi2 →
      sm18Bic + 347 < flavorBic18 chi2 k ∧ sm18Bic < flavorBic18 chi2 k) ∧
    (∀ (k : ℤ) (chi2 : ℝ), 18 ≤ k → 0 < chi2 →
      sm18Bic < flavorBic18 chi2 k) := by
  have hELo : (2.7182818283 : ℝ) < Real.exp 1 := Real.exp_one_gt_d9
  have hEHi : Real.exp 1 < (2.7182818286 : ℝ) := Real.exp_one_lt_d9
  have hExp3Eq : Real.exp 3 = (Real.exp 1) ^ 3 := by
    rw [← Real.exp_nat_mul]
    congr 1
    norm_num
  have hExp3Lo : (20085536 / 1000000 : ℝ) < Real.exp 3 := by
    rw [hExp3Eq]
    have hPow : (2.7182818283 : ℝ) ^ 3 < (Real.exp 1) ^ 3 :=
      pow_lt_pow_left₀ hELo (by norm_num) (by norm_num)
    have hNum : (20085536 / 1000000 : ℝ) < (2.7182818283 : ℝ) ^ 3 := by norm_num
    linarith
  have hExp3Hi : Real.exp 3 < (20085537 / 1000000 : ℝ) := by
    rw [hExp3Eq]
    have hPow : (Real.exp 1) ^ 3 < (2.7182818286 : ℝ) ^ 3 :=
      pow_lt_pow_left₀ hEHi (Real.exp_pos 1).le (by norm_num)
    have hNum : (2.7182818286 : ℝ) ^ 3 < (20085537 / 1000000 : ℝ) := by norm_num
    linarith
  have hLogLo : (289 / 100 : ℝ) < Real.log 18 := by
    rw [Real.lt_log_iff_exp_lt (by norm_num)]
    have hSplit : Real.exp (289 / 100 : ℝ) * Real.exp (11 / 100 : ℝ) = Real.exp 3 := by
      rw [← Real.exp_add]
      congr 1
      norm_num
    have hHalf : (1 + (11 / 2000 : ℝ)) ≤ Real.exp (11 / 2000 : ℝ) := by
      linarith [Real.add_one_le_exp (11 / 2000 : ℝ)]
    have hPow20 : (1 + (11 / 2000 : ℝ)) ^ 20 ≤ Real.exp (11 / 100 : ℝ) := by
      have h1 := pow_le_pow_left₀ (by norm_num) hHalf 20
      rw [← Real.exp_nat_mul] at h1
      have hArg : (20 : ℕ) * (11 / 2000 : ℝ) = (11 / 100 : ℝ) := by norm_num
      rw [hArg] at h1
      exact h1
    have hExp11Pos : 0 < Real.exp (11 / 100 : ℝ) := Real.exp_pos _
    have hNum : (20085537 / 1000000 : ℝ) < 18 * (1 + (11 / 2000 : ℝ)) ^ 20 := by norm_num
    nlinarith
  have hLogHi : Real.log 18 < (2892 / 1000 : ℝ) := by
    rw [Real.log_lt_iff_lt_exp (by norm_num)]
    have hSplit : Real.exp (2892 / 1000 : ℝ) * Real.exp (108 / 1000 : ℝ) = Real.exp 3 := by
      rw [← Real.exp_add]
      congr 1
      norm_num
    have hStep8 : Real.exp (108 / 8000 : ℝ) ≤ 1 / (1 - (108 / 8000 : ℝ)) :=
      exp_upper_of_small_unit (108 / 8000 : ℝ) (by norm_num)
    have hPow8 : Real.exp (108 / 1000 : ℝ) ≤ (1 / (1 - (108 / 8000 : ℝ))) ^ 8 := by
      have h1 := pow_le_pow_left₀ (Real.exp_pos _).le hStep8 8
      rw [← Real.exp_nat_mul] at h1
      have hArg : (8 : ℕ) * (108 / 8000 : ℝ) = (108 / 1000 : ℝ) := by norm_num
      rw [hArg] at h1
      exact h1
    have hExp108Pos : 0 < Real.exp (108 / 1000 : ℝ) := Real.exp_pos _
    have hNum : 18 * (1 / (1 - (108 / 8000 : ℝ))) ^ 8 < (20085536 / 1000000 : ℝ) := by norm_num
    nlinarith
  have hSmLo : (5202 / 100 : ℝ) < sm18Bic := by
    unfold sm18Bic flavorBic18
    push_cast
    linarith
  have hSmHi : sm18Bic < (5206 / 100 : ℝ) := by
    unfold sm18Bic flavorBic18
    push_cast
    linarith
  have hIff :
      ∀ (chi2 : ℝ) (k : ℤ),
        flavorBic18 chi2 k < sm18Bic ↔ chi2 < (18 - (k : ℝ)) * Real.log 18 := by
    intro chi2 k
    unfold sm18Bic flavorBic18
    push_cast
    constructor <;> intro h <;> linarith
  refine ⟨⟨hSmLo, hSmHi⟩, hIff, ?_, ?_⟩
  · intro k chi2 hk hChi2
    have hkR : (0 : ℝ) ≤ (k : ℝ) := by exact_mod_cast hk
    have hLogPos : 0 < Real.log 18 := by linarith
    have hPenNonneg : 0 ≤ (k : ℝ) * Real.log 18 := mul_nonneg hkR hLogPos.le
    unfold flavorBic18
    constructor <;> linarith
  · intro k chi2 hk hChi2
    have hkR : (18 : ℝ) ≤ (k : ℝ) := by exact_mod_cast hk
    have hLogPos : 0 < Real.log 18 := by linarith
    unfold sm18Bic flavorBic18
    push_cast
    nlinarith

/-- **Headline Theorem 3 (Discrete Bulk-Flux Lattice Refinement, Look-Elsewhere Inflation, and
    `N = 18` `BIC` Pareto Separation):**
    (1) For positive denominators `M₁, M₂ : ℕ`, the rational bulk-flux grids satisfy
    `fluxGrid M₁ ⊆ fluxGrid M₂ ↔ M₁ ∣ M₂`, forcing infimum monotonicity
    `sInf (f '' fluxGridTuple d M₂) ≤ sInf (f '' fluxGridTuple d M₁)` for every bounded-below
    objective `f` whenever `M₁ ∣ M₂`. On the rational flux lattices studied here, `24 ∣ 48`, `24 ∣ 72`, `48 ∣ 144`,
    and `72 ∣ 144` yield `ℤ/24 ⊂ ℤ/48 ⊂ ℤ/144` and `ℤ/24 ⊂ ℤ/72 ⊂ ℤ/144`, whereas the prime
    non-divisor control fails inclusion (`24 ∤ 17`, `ℤ/24 ⊄ ℤ/17`) and `ℤ/48`, `ℤ/72` are
    distinct non-nested refinements of `ℤ/24` (`48 ∤ 72`).
    (2) Under look-elsewhere inflation, held-out cross-validation (`N_eff = 1`) preserves
    `p_adj = p_raw` identically under both Šidák and Bonferroni adjustment. For every
    `p ∈ [0, 1]` and `N : ℕ`, `0 ≤ 1 - (1 - p)^N ≤ min(1, N p) ≤ 1`,
    `1 - exp(-N p) ≤ 1 - (1 - p)^N`, and `(N p) / (1 + N p) ≤ 1 - (1 - p)^N` (monotone in `N`),
    forcing complete saturation (`bonferroniAdjustedP = 1`, `sidakAdjustedP > 1 - 10^{-6}`)
    throughout the in-sample search-volume regime `p ≥ 1/2001`, `N ≥ 10^{11}`.
    (3) On `N = 18` observables, the Standard Model baseline obeys the certified bracket
    `52.02 < BIC_SM = 18 log 18 < 52.06`, with exact crossover
    `BIC(χ², k) < BIC_SM ↔ χ² < (18 - k) log 18`. Every non-negative parameter tier `k ≥ 0`
    trapped above a rigid unitary UV-texture floor `χ² > 400` exceeds `BIC_SM` by strictly more
    than `347`, and every over-parameterized control `k ≥ 18` with `χ² > 0` fails `BIC_SM`
    strictly. -/
theorem thm_uvtm_discrete_flavor_refinement_and_search_volume_pareto :
    ((∀ M₁ M₂ : ℕ, 0 < M₁ → 0 < M₂ → (M₁ ∣ M₂ ↔ fluxGrid M₁ ⊆ fluxGrid M₂)) ∧
      (∀ (d M₁ M₂ : ℕ) (f : (Fin d → ℚ) → ℝ),
        0 < M₁ → 0 < M₂ → M₁ ∣ M₂ →
        BddBelow (f '' fluxGridTuple d M₂) →
        sInf (f '' fluxGridTuple d M₂) ≤ sInf (f '' fluxGridTuple d M₁)) ∧
      (24 ∣ 48 ∧ 24 ∣ 72 ∧ 48 ∣ 144 ∧ 72 ∣ 144 ∧ ¬ (24 ∣ 17) ∧ ¬ (48 ∣ 72) ∧
        fluxGrid 24 ⊆ fluxGrid 48 ∧ fluxGrid 24 ⊆ fluxGrid 72 ∧
        fluxGrid 48 ⊆ fluxGrid 144 ∧ fluxGrid 72 ⊆ fluxGrid 144 ∧
        ¬ (fluxGrid 24 ⊆ fluxGrid 17) ∧ ¬ (fluxGrid 48 ⊆ fluxGrid 72))) ∧
    ((∀ p : ℝ, 0 ≤ p → p ≤ 1 → sidakAdjustedP p 1 = p ∧ bonferroniAdjustedP p 1 = p) ∧
      (∀ (p : ℝ) (N : ℕ), 0 ≤ p → p ≤ 1 →
        0 ≤ sidakAdjustedP p N ∧
        sidakAdjustedP p N ≤ bonferroniAdjustedP p N ∧
        bonferroniAdjustedP p N ≤ 1 ∧
        1 - Real.exp (-(N : ℝ) * p) ≤ sidakAdjustedP p N ∧
        ((N : ℝ) * p) / (1 + (N : ℝ) * p) ≤ sidakAdjustedP p N) ∧
      (∀ (p : ℝ) (N₁ N₂ : ℕ), 0 ≤ p → p ≤ 1 → N₁ ≤ N₂ →
        sidakAdjustedP p N₁ ≤ sidakAdjustedP p N₂ ∧
        bonferroniAdjustedP p N₁ ≤ bonferroniAdjustedP p N₂) ∧
      (∀ (p : ℝ) (N : ℕ), (1 / 2001 : ℝ) ≤ p → p ≤ 1 → 10 ^ 11 ≤ N →
        bonferroniAdjustedP p N = 1 ∧ 1 - (1 / (10 : ℝ) ^ 6) < sidakAdjustedP p N)) ∧
    (((5202 / 100 : ℝ) < sm18Bic ∧ sm18Bic < (5206 / 100 : ℝ)) ∧
      (∀ (chi2 : ℝ) (k : ℤ),
        flavorBic18 chi2 k < sm18Bic ↔ chi2 < (18 - (k : ℝ)) * Real.log 18) ∧
      (∀ (k : ℤ) (chi2 : ℝ), 0 ≤ k → 400 < chi2 →
        sm18Bic + 347 < flavorBic18 chi2 k ∧ sm18Bic < flavorBic18 chi2 k) ∧
      (∀ (k : ℤ) (chi2 : ℝ), 18 ≤ k → 0 < chi2 →
        sm18Bic < flavorBic18 chi2 k)) := by
  exact ⟨flux_grid_divisibility_and_infimum_monotonicity,
    sidak_bonferroni_inflation_and_heldout_cv,
    sm18_bic_bracket_and_separation⟩

end UVBraneThresholdMatchingAndSubpercentFlavorBridge
end Vibe

end

end
