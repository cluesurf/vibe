module

public import Mathlib.Analysis.Complex.ExponentialBounds
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Vibe.Base.D4Roots

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Weak-Coupling Polyakov-Loop Hawking-Page Trichotomy, Lichnerowicz/Yamabe Sign Boundary, Induced-Gravity Sign Map, and Spinless Modular Bootstrap Ceiling

Scope: Exact Gaussian elimination of the double-winding Polyakov mode `u_2`, first-order
Hawking-Page three-saddle theorem for `b < 0, c > 0` (`a_c = b^2/(4c)`, degenerate global minima
`r = 0` and `r_large = sqrt(-b/(2c))`, strict interior barrier `r_small = sqrt(-b/(6c))` with exact
height `(-b)^3/(54 c^2)` and exact curvature signs), and continuous second-order contrast for
`b > 0` (`Theorem 1`); 4D Lichnerowicz positivity for `R > 0`, hyperbolic `{3,4,3,4}` vs `S^4`
scalar curvature contrast, 4D Sobolev Yamabe-sign obstruction against positive scalar curvature
(applied to the classical 4D `PL = DIFF` context), and exact `Y(S^4) = 8 sqrt(6) pi` bounds
(`Theorem 2`); continuum Sakharov one-loop spin-sum `N_S(1 - 6 xi_H) + N_W - 4 N_V` sign flips
across `xi_H in [0, 1/6]` and curved `D_4` overlap induced-gravity UV-regulator sign dichotomy
(`Theorem 3`); exact rational bounds on the spinless modular bootstrap ceiling
`Lambda_V = 12 pi^2 / (pi^2 + 4 arcsinh(1)^2)` proving `9.12 < Lambda_V < 9.13` and `> 31%` gap
excess above `c/12` (`Theorem 4`); and verified rational certificates, odd-divisor `D_4` shell
multiplicities, qutrit `SU(3)` operator-basis combinatorics, and explicit 4D Einstein Ricci/Weyl
curvature tensor witnesses (`Theorem 5`).

Does not prove: Full background-independent nonlinear 4D quantum gravity, dynamical `Diff(M)`
emergence from bare unitary QCA beats, Cerf's 4D `PL = DIFF` theorem or existence/non-existence of
exotic smooth structures on `S^4`, or a pure-gravity black-hole spectral gap `Delta = c/12` from
spinless modular invariance.

Lean `4.35.0` + Mathlib `v4.35.0` module (`Vibe.D4HawkingPagePLRigidityAndModularScaling`):
1. `thm_dhpm_polyakov_quartic_sign_hawking_page_trichotomy`
2. `thm_dhpm_4d_pl_diff_rigidity_and_yamabe_sign_boundary`
3. `thm_dhpm_induced_gravity_regulator_sign_map`
4. `thm_dhpm_spinless_modular_bootstrap_ceiling`
5. `thm_dhpm_verified_certificates_and_tier_c_gravity_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4HawkingPagePLRigidityAndModularScaling

open Vibe.Base.D4

/-! ## Section 1: Weak-Coupling Polyakov-Loop Quartic Sign & Hawking-Page Three-Saddle Theorem -/

/-- Two-mode weak-coupling Polyakov-loop potential `V(r, u_2)`. -/
def polyakovTwoMode (a b0 alpha2 gamma c r u2 : ℝ) : ℝ :=
  a * r ^ 2 + b0 * r ^ 4 + alpha2 * u2 ^ 2 + 2 * gamma * r ^ 2 * u2 + c * r ^ 6

/-- Reduced effective single-mode potential `V_eff(r) = a r^2 + b r^4 + c r^6`. -/
def polyakovEff (a b c r : ℝ) : ℝ :=
  a * r ^ 2 + b * r ^ 4 + c * r ^ 6

/-- Second derivative `V_eff''(r) = 2 a + 12 b r^2 + 30 c r^4` of `polyakovEff`. -/
def polyakovEffSecondDeriv (a b c r : ℝ) : ℝ :=
  2 * a + 12 * b * r ^ 2 + 30 * c * r ^ 4

/-- Theorem 1 (Weak-Coupling Polyakov-Loop Quartic Sign & Hawking-Page Three-Saddle Trichotomy:
    exact Gaussian elimination of `u_2` shifting `b = b_0 - gamma^2 / alpha_2` downward,
    exact critical temperature `a_c = b^2 / (4 c)` with degenerate confined/large-horizon minima
    `r = 0` and `r_large = sqrt(-b / (2 c))`, strict interior small-horizon maximum
    `r_small = sqrt(-b / (6 c))` with exact barrier height `(-b)^3 / (54 c^2)` and exact
    second-derivative signs, contrasted against the continuous second-order `b > 0` branch). -/
theorem thm_dhpm_polyakov_quartic_sign_hawking_page_trichotomy :
    -- 1. Exact Gaussian elimination over u_2 always shifts b downward by gamma^2 / alpha_2
    (∀ (a b0 alpha2 gamma c r u2 : ℝ), 0 < alpha2 →
      let bEff := b0 - gamma ^ 2 / alpha2
      let u2Star := -(gamma / alpha2) * r ^ 2
      polyakovTwoMode a b0 alpha2 gamma c r u2 =
        polyakovEff a bEff c r + alpha2 * (u2 - u2Star) ^ 2 ∧
      polyakovEff a bEff c r ≤ polyakovTwoMode a b0 alpha2 gamma c r u2 ∧
      polyakovTwoMode a b0 alpha2 gamma c r u2Star = polyakovEff a bEff c r ∧
      (gamma ≠ 0 → bEff < b0)) ∧
    -- 2. First-order Hawking-Page three-saddle theorem for b < 0, c > 0
    (∀ (b c : ℝ), b < 0 → 0 < c →
      let ac := b ^ 2 / (4 * c)
      let rLarge := Real.sqrt (-b / (2 * c))
      let rSmall := Real.sqrt (-b / (6 * c))
      0 < ac ∧
      0 < rSmall ∧ rSmall < rLarge ∧
      (∀ r : ℝ, polyakovEff ac b c r = c * r ^ 2 * (r ^ 2 + b / (2 * c)) ^ 2) ∧
      (∀ r : ℝ, 0 ≤ polyakovEff ac b c r) ∧
      polyakovEff ac b c 0 = 0 ∧
      polyakovEff ac b c rLarge = 0 ∧
      (∀ r : ℝ, 0 < r → r ≠ rLarge → 0 < polyakovEff ac b c r) ∧
      polyakovEff ac b c rSmall = (-b) ^ 3 / (54 * c ^ 2) ∧
      0 < polyakovEff ac b c rSmall ∧
      (∀ r : ℝ, 0 ≤ r → r ≤ rLarge → r ≠ rSmall →
        polyakovEff ac b c r < polyakovEff ac b c rSmall) ∧
      polyakovEffSecondDeriv ac b c 0 = b ^ 2 / (2 * c) ∧
      0 < polyakovEffSecondDeriv ac b c 0 ∧
      polyakovEffSecondDeriv ac b c rSmall = -(2 * b ^ 2) / (3 * c) ∧
      polyakovEffSecondDeriv ac b c rSmall < 0 ∧
      polyakovEffSecondDeriv ac b c rLarge = 2 * b ^ 2 / c ∧
      0 < polyakovEffSecondDeriv ac b c rLarge) ∧
    -- 3. Continuous second-order contrast for b > 0, c > 0: unique minimum at r = 0 for all a >= 0
    (∀ (a b c r : ℝ), 0 ≤ a → 0 < b → 0 < c → 0 < r →
      polyakovEff a b c 0 = 0 ∧ 0 < polyakovEff a b c r) := by
  refine ⟨?_, ?_, ?_⟩
  · -- Part 1: Exact Gaussian elimination over u_2
    intro a b0 alpha2 gamma c r u2 ha2
    have ha2_ne : alpha2 ≠ 0 := ne_of_gt ha2
    dsimp only
    have hid : polyakovTwoMode a b0 alpha2 gamma c r u2 =
        polyakovEff a (b0 - gamma ^ 2 / alpha2) c r +
          alpha2 * (u2 - -(gamma / alpha2) * r ^ 2) ^ 2 := by
      unfold polyakovTwoMode polyakovEff
      field_simp [ha2_ne]
      ring
    refine ⟨hid, ?_, ?_, ?_⟩
    · have hsq : 0 ≤ alpha2 * (u2 - -(gamma / alpha2) * r ^ 2) ^ 2 := by positivity
      linarith
    · unfold polyakovTwoMode polyakovEff
      field_simp [ha2_ne]
      ring
    · intro hgamma
      have hpos : 0 < gamma ^ 2 / alpha2 := div_pos (sq_pos_of_ne_zero hgamma) ha2
      linarith
  · -- Part 2: First-order Hawking-Page three-saddle theorem
    intro b c hb hc
    dsimp only
    set ac : ℝ := b ^ 2 / (4 * c)
    set rLarge : ℝ := Real.sqrt (-b / (2 * c))
    set rSmall : ℝ := Real.sqrt (-b / (6 * c))
    have hc_ne : c ≠ 0 := ne_of_gt hc
    have hnb : 0 < -b := by linarith
    have hb2_pos : 0 < b ^ 2 := sq_pos_of_ne_zero (ne_of_lt hb)
    have hac_pos : 0 < ac := by dsimp only [ac]; positivity
    have hrl_arg : 0 < -b / (2 * c) := by positivity
    have hrs_arg : 0 < -b / (6 * c) := by positivity
    have hrl_sq : rLarge ^ 2 = -b / (2 * c) := Real.sq_sqrt (le_of_lt hrl_arg)
    have hrs_sq : rSmall ^ 2 = -b / (6 * c) := Real.sq_sqrt (le_of_lt hrs_arg)
    have hrl_pos : 0 < rLarge := Real.sqrt_pos.mpr hrl_arg
    have hrs_pos : 0 < rSmall := Real.sqrt_pos.mpr hrs_arg
    have hrs_lt_rl : rSmall < rLarge := by
      apply Real.sqrt_lt_sqrt (le_of_lt hrs_arg)
      rw [div_lt_div_iff₀ (by positivity) (by positivity)]
      nlinarith
    have hfac : ∀ r : ℝ, polyakovEff ac b c r = c * r ^ 2 * (r ^ 2 + b / (2 * c)) ^ 2 := by
      intro r
      unfold polyakovEff
      dsimp only [ac]
      field_simp [hc_ne]
      ring
    have hbar : polyakovEff ac b c rSmall = (-b) ^ 3 / (54 * c ^ 2) := by
      rw [hfac rSmall, hrs_sq]
      field_simp [hc_ne]
      ring
    have hbar_pos : 0 < (-b) ^ 3 / (54 * c ^ 2) := by positivity
    refine ⟨hac_pos, hrs_pos, hrs_lt_rl, hfac, ?_, ?_, ?_, ?_, hbar, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · intro r
      rw [hfac r]
      positivity
    · rw [hfac 0]; ring
    · rw [hfac rLarge, hrl_sq]
      have hzero : -b / (2 * c) + b / (2 * c) = 0 := by ring
      rw [hzero]; ring
    · intro r hr hne
      rw [hfac r]
      have hne_sq : r ^ 2 + b / (2 * c) ≠ 0 := by
        intro h0
        have hneg : -b / (2 * c) = -(b / (2 * c)) := neg_div (2 * c) b
        have hr2 : r ^ 2 = rLarge ^ 2 := by
          rw [hrl_sq, hneg]
          linarith
        have hdiff : (r - rLarge) * (r + rLarge) = 0 := by nlinarith
        rcases mul_eq_zero.mp hdiff with h1 | h2
        · exact hne (by linarith)
        · linarith
      have hsq_pos : 0 < (r ^ 2 + b / (2 * c)) ^ 2 := sq_pos_of_ne_zero hne_sq
      have hr2_pos : 0 < r ^ 2 := sq_pos_of_pos hr
      positivity
    · linarith
    · -- Exact algebraic strict maximum on [0, rLarge]:
      -- V(rSmall) - V(r) = c * (-2 b / (3 c) - r^2) * (r^2 + b / (6 c))^2 > 0
      intro r hr0 hr_le hne
      have hdiff_id : polyakovEff ac b c rSmall - polyakovEff ac b c r =
          c * (-2 * b / (3 * c) - r ^ 2) * (r ^ 2 + b / (6 * c)) ^ 2 := by
        rw [hbar, hfac r]
        field_simp [hc_ne]
        ring
      have hr2_le : r ^ 2 ≤ -b / (2 * c) := by
        rw [← hrl_sq]
        nlinarith
      have hgap_pos : 0 < -2 * b / (3 * c) - r ^ 2 := by
        have hlt : -b / (2 * c) < -2 * b / (3 * c) := by
          rw [div_lt_div_iff₀ (by positivity) (by positivity)]
          nlinarith
        linarith
      have hne_sq : r ^ 2 + b / (6 * c) ≠ 0 := by
        intro h0
        have hneg : -b / (6 * c) = -(b / (6 * c)) := neg_div (6 * c) b
        have hr2 : r ^ 2 = rSmall ^ 2 := by
          rw [hrs_sq, hneg]
          linarith
        have hprod : (r - rSmall) * (r + rSmall) = 0 := by nlinarith
        rcases mul_eq_zero.mp hprod with h1 | h2
        · exact hne (by linarith)
        · linarith
      have hpos : 0 < c * (-2 * b / (3 * c) - r ^ 2) * (r ^ 2 + b / (6 * c)) ^ 2 := by
        have hsq : 0 < (r ^ 2 + b / (6 * c)) ^ 2 := sq_pos_of_ne_zero hne_sq
        positivity
      linarith
    · unfold polyakovEffSecondDeriv; dsimp only [ac]; field_simp [hc_ne]; ring
    · unfold polyakovEffSecondDeriv; dsimp only [ac]
      have : 2 * (b ^ 2 / (4 * c)) + 12 * b * 0 ^ 2 + 30 * c * 0 ^ 4 = b ^ 2 / (2 * c) := by
        field_simp [hc_ne]; ring
      rw [this]
      positivity
    · unfold polyakovEffSecondDeriv
      have hrs4 : rSmall ^ 4 = (-b / (6 * c)) ^ 2 := by
        calc rSmall ^ 4 = (rSmall ^ 2) ^ 2 := by ring
          _ = (-b / (6 * c)) ^ 2 := by rw [hrs_sq]
      rw [hrs_sq, hrs4]; dsimp only [ac]; field_simp [hc_ne]; ring
    · unfold polyakovEffSecondDeriv
      have hrs4 : rSmall ^ 4 = (-b / (6 * c)) ^ 2 := by
        calc rSmall ^ 4 = (rSmall ^ 2) ^ 2 := by ring
          _ = (-b / (6 * c)) ^ 2 := by rw [hrs_sq]
      rw [hrs_sq, hrs4]; dsimp only [ac]
      have hid : 2 * (b ^ 2 / (4 * c)) + 12 * b * (-b / (6 * c)) + 30 * c * (-b / (6 * c)) ^ 2 =
          -(2 * b ^ 2 / (3 * c)) := by field_simp [hc_ne]; ring
      rw [hid]
      have hpos : 0 < (2 * b ^ 2) / (3 * c) := by positivity
      linarith
    · unfold polyakovEffSecondDeriv
      have hrl4 : rLarge ^ 4 = (-b / (2 * c)) ^ 2 := by
        calc rLarge ^ 4 = (rLarge ^ 2) ^ 2 := by ring
          _ = (-b / (2 * c)) ^ 2 := by rw [hrl_sq]
      rw [hrl_sq, hrl4]; dsimp only [ac]; field_simp [hc_ne]; ring
    · unfold polyakovEffSecondDeriv
      have hrl4 : rLarge ^ 4 = (-b / (2 * c)) ^ 2 := by
        calc rLarge ^ 4 = (rLarge ^ 2) ^ 2 := by ring
          _ = (-b / (2 * c)) ^ 2 := by rw [hrl_sq]
      rw [hrl_sq, hrl4]; dsimp only [ac]
      have hid : 2 * (b ^ 2 / (4 * c)) + 12 * b * (-b / (2 * c)) + 30 * c * (-b / (2 * c)) ^ 2 =
          2 * b ^ 2 / c := by field_simp [hc_ne]; ring
      rw [hid]
      positivity
  · -- Part 3: Continuous second-order contrast for b > 0, c > 0
    intro a b c r ha hb hc hr
    unfold polyakovEff
    refine ⟨by ring, ?_⟩
    have h1 : 0 ≤ a * r ^ 2 := by positivity
    have h2 : 0 < b * r ^ 4 := by positivity
    have h3 : 0 < c * r ^ 6 := by positivity
    linarith

/-! ## Section 2: Lichnerowicz Positivity & 4D Yamabe-Sign Obstruction Boundary -/

/-- Constant sectional-curvature scalar curvature `R(d, K) = d (d - 1) K`. -/
def constantCurvatureScalar (d : ℕ) (K : ℝ) : ℝ :=
  (d : ℝ) * ((d : ℝ) - 1) * K

/-- Lichnerowicz quadratic energy `E_D2 = E_grad + (R_min / 4) * normSq`. -/
noncomputable def lichnerowiczEnergy (eGrad rMin normSq : ℝ) : ℝ :=
  eGrad + (rMin / 4) * normSq

/-- Standard 4-sphere Yamabe invariant `Y(S^4) = 8 sqrt(6) pi`. -/
noncomputable def yamabeS4 : ℝ :=
  8 * Real.sqrt 6 * Real.pi

/-- Negative Yamabe reference scale `-8 sqrt(2) pi`. -/
noncomputable def negativeYamabeRef : ℝ :=
  -(8 * Real.sqrt 2 * Real.pi)

/-- Theorem 2 (Lichnerowicz Spinor-Kernel Vanishing for `R > 0`, Hyperbolic `{3,4,3,4}` vs `S^4`
    Scalar Curvature Sign Contrast, Non-Vacuous 4D Yamabe-Sign Sobolev Obstruction, and Rational
    Brackets on `Y(S^4) = 8 sqrt(6) pi` vs Negative Yamabe Classes; classical 4D `PL = DIFF`
    rigidity is external context, not formalized here). -/
theorem thm_dhpm_4d_pl_diff_rigidity_and_yamabe_sign_boundary :
    -- 1. Lichnerowicz positivity: R_min > 0 forces strict spectral gap (R_min / 4) and ker D = 0
    (∀ (eGrad rMin normSq : ℝ), 0 ≤ eGrad → 0 < rMin → 0 ≤ normSq →
      (rMin / 4) * normSq ≤ lichnerowiczEnergy eGrad rMin normSq ∧
      (0 < normSq → 0 < lichnerowiczEnergy eGrad rMin normSq) ∧
      (lichnerowiczEnergy eGrad rMin normSq = 0 → normSq = 0)) ∧
    -- 2. Constant-curvature 4D contrast: H^4 / {3,4,3,4} has R = -12 < 0 vs S^4 has R = +12 > 0
    (constantCurvatureScalar 4 (-1) = -12 ∧
     constantCurvatureScalar 4 1 = 12 ∧
     constantCurvatureScalar 4 (-1) / 4 = -3 ∧
     constantCurvatureScalar 4 1 / 4 = 3) ∧
    -- 3. Non-vacuous 4D Yamabe-sign Sobolev obstruction: over any test-function family (eGrad, l2, l4)
    --    on a positive-scalar-curvature metric (rMin > 0) obeying the 4D Sobolev bound
    --    sqrt(l4 u) <= cSob * (6 * eGrad u + rMin * l2 u), every Yamabe quotient is strictly bounded
    --    below by max(1 / cSob, rMin * l2 u / sqrt(l4 u)) > 0 (obstructing Y <= 0), paired with a
    --    concrete satisfiable unit-volume constant-mode witness proving non-vacuity
    ((∀ {α : Type} (cSob rMin : ℝ) (eGrad l2 l4 : α → ℝ),
        0 < cSob → 0 < rMin →
        (∀ u, 0 ≤ eGrad u) → (∀ u, 0 < l2 u) → (∀ u, 0 < l4 u) →
        (∀ u, Real.sqrt (l4 u) ≤ cSob * (6 * eGrad u + rMin * l2 u)) →
        ∀ u,
          1 / cSob ≤ (6 * eGrad u + rMin * l2 u) / Real.sqrt (l4 u) ∧
          (rMin * l2 u) / Real.sqrt (l4 u) ≤ (6 * eGrad u + rMin * l2 u) / Real.sqrt (l4 u) ∧
          0 < (rMin * l2 u) / Real.sqrt (l4 u) ∧
          0 < (6 * eGrad u + rMin * l2 u) / Real.sqrt (l4 u) ∧
          ¬ ((6 * eGrad u + rMin * l2 u) / Real.sqrt (l4 u) ≤ 0)) ∧
     ((0 : ℝ) < (1 / 12 : ℝ) ∧ (0 : ℝ) < 12 ∧
      Real.sqrt 1 ≤ (1 / 12 : ℝ) * (6 * 0 + 12 * 1) ∧
      (6 * (0 : ℝ) + 12 * 1) / Real.sqrt 1 = 12)) ∧
    -- 4. Exact S^4 Yamabe identity Y(S^4) = 12 sqrt(8 pi^2 / 3) = 8 sqrt(6) pi and tight bounds
    (12 * Real.sqrt ((8 / 3 : ℝ) * Real.pi ^ 2) = yamabeS4 ∧
     (6156 : ℝ) / 100 < yamabeS4 ∧ yamabeS4 < (6157 : ℝ) / 100 ∧
     (-(3555 : ℝ) / 100) < negativeYamabeRef ∧ negativeYamabeRef < (-(3554 : ℝ) / 100) ∧
     negativeYamabeRef < 0 ∧ 0 < yamabeS4) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · -- Part 1: Lichnerowicz positivity
    intro eGrad rMin normSq he hr hn
    unfold lichnerowiczEnergy
    refine ⟨by linarith, ?_, ?_⟩
    · intro hnpos
      have hprod : 0 < (rMin / 4) * normSq := by positivity
      linarith
    · intro hzero
      have hprod_le : (rMin / 4) * normSq ≤ 0 := by linarith
      have hprod_ge : 0 ≤ (rMin / 4) * normSq := by positivity
      have hprod_eq : (rMin / 4) * normSq = 0 := le_antisymm hprod_le hprod_ge
      rcases mul_eq_zero.mp hprod_eq with h1 | h2
      · linarith
      · exact h2
  · -- Part 2: Constant-curvature 4D contrast
    unfold constantCurvatureScalar
    norm_num
  · -- Part 3: Non-vacuous 4D Yamabe-sign Sobolev obstruction + satisfiable constant-mode witness
    refine ⟨?_, ?_⟩
    · intro α cSob rMin eGrad l2 l4 hcSob hrMin heGrad hl2 hl4 hSob u
      have hsq_pos : 0 < Real.sqrt (l4 u) := Real.sqrt_pos.mpr (hl4 u)
      have hbound : Real.sqrt (l4 u) ≤ cSob * (6 * eGrad u + rMin * l2 u) := hSob u
      have hge_sob : 1 / cSob ≤ (6 * eGrad u + rMin * l2 u) / Real.sqrt (l4 u) := by
        rw [div_le_div_iff₀ hcSob hsq_pos]
        linarith
      have hge_rmin : (rMin * l2 u) / Real.sqrt (l4 u) ≤ (6 * eGrad u + rMin * l2 u) / Real.sqrt (l4 u) := by
        have hnum : rMin * l2 u ≤ 6 * eGrad u + rMin * l2 u := by linarith [heGrad u]
        exact div_le_div_of_nonneg_right hnum (le_of_lt hsq_pos)
      have hrmin_pos : 0 < (rMin * l2 u) / Real.sqrt (l4 u) := by
        have hl2u : 0 < l2 u := hl2 u
        positivity
      have hpos : 0 < (6 * eGrad u + rMin * l2 u) / Real.sqrt (l4 u) :=
        lt_of_lt_of_le hrmin_pos hge_rmin
      exact ⟨hge_sob, hge_rmin, hrmin_pos, hpos, not_le_of_gt hpos⟩
    · norm_num
  · -- Part 4: Exact Y(S^4) identity & rational brackets
    have hpi_lo : (3.141592 : ℝ) < Real.pi := Real.pi_gt_d6
    have hpi_hi : Real.pi < (3.141593 : ℝ) := Real.pi_lt_d6
    have hpi_pos : 0 < Real.pi := Real.pi_pos
    have hid : 12 * Real.sqrt ((8 / 3 : ℝ) * Real.pi ^ 2) = yamabeS4 := by
      unfold yamabeS4
      rw [Real.sqrt_mul (by norm_num), Real.sqrt_sq (le_of_lt hpi_pos)]
      have h83 : (12 : ℝ) * Real.sqrt (8 / 3) = 8 * Real.sqrt 6 := by
        have hsq_lhs : ((12 : ℝ) * Real.sqrt (8 / 3)) ^ 2 = 384 := by
          rw [mul_pow, Real.sq_sqrt (by norm_num)]; norm_num
        have hsq_rhs : ((8 : ℝ) * Real.sqrt 6) ^ 2 = 384 := by
          rw [mul_pow, Real.sq_sqrt (by norm_num)]; norm_num
        have hpos_l : 0 ≤ (12 : ℝ) * Real.sqrt (8 / 3) := by positivity
        have hpos_r : 0 ≤ (8 : ℝ) * Real.sqrt 6 := by positivity
        nlinarith
      calc
        12 * (Real.sqrt (8 / 3) * Real.pi) = (12 * Real.sqrt (8 / 3)) * Real.pi := by ring
        _ = (8 * Real.sqrt 6) * Real.pi := by rw [h83]
        _ = 8 * Real.sqrt 6 * Real.pi := by ring
    have hs6_lo : (2.44948 : ℝ) < Real.sqrt 6 := by
      have hsq : Real.sqrt 6 ^ 2 = 6 := Real.sq_sqrt (by norm_num)
      have hnn : 0 ≤ Real.sqrt 6 := Real.sqrt_nonneg 6
      nlinarith
    have hs6_hi : Real.sqrt 6 < (2.44950 : ℝ) := by
      have hsq : Real.sqrt 6 ^ 2 = 6 := Real.sq_sqrt (by norm_num)
      have hnn : 0 ≤ Real.sqrt 6 := Real.sqrt_nonneg 6
      nlinarith
    have hs2_lo : (1.41421 : ℝ) < Real.sqrt 2 := by
      have hsq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
      have hnn : 0 ≤ Real.sqrt 2 := Real.sqrt_nonneg 2
      nlinarith
    have hs2_hi : Real.sqrt 2 < (1.41422 : ℝ) := by
      have hsq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
      have hnn : 0 ≤ Real.sqrt 2 := Real.sqrt_nonneg 2
      nlinarith
    unfold yamabeS4 negativeYamabeRef at *
    refine ⟨hid, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · nlinarith
    · nlinarith
    · nlinarith
    · nlinarith
    · nlinarith
    · nlinarith

/-! ## Section 3: Continuum Sakharov & Curved `D_4` Overlap Induced-Gravity Regulator Sign Map -/

/-- Continuum Sakharov one-loop Seeley-DeWitt `a_1` spin-sum:
    `W_spin(N_S, N_W, N_V, xi_H) = N_S (1 - 6 xi_H) + N_W - 4 N_V`. -/
def sakharovSpinSum (nS nW nV xiH : ℝ) : ℝ :=
  nS * (1 - 6 * xiH) + nW - 4 * nV

/-- Curved `D_4` overlap induced-gravity linear weight functional
    `N_eff(N_S, N_W, N_V; w_S, w_W, w_V) = N_S w_S + N_W w_W + N_V w_V`. -/
def overlapInducedGravityCount (nS nW nV wS wW wV : ℝ) : ℝ :=
  nS * wS + nW * wW + nV * wV

/-- Theorem 3 (Exact Continuum Sakharov One-Loop Spin-Sum Sign Crossover Across `xi_H in [0, 1/6]`
    on 3-Generation Standard Model Content, Matched with Curved `D_4` Overlap Induced-Gravity
    UV-Regulator Weight Sign Dichotomy). -/
theorem thm_dhpm_induced_gravity_regulator_sign_map :
    -- 1. Exact 3-generation SM Sakharov values at minimal (xi=0) vs conformal (xi=1/6) Higgs
    (sakharovSpinSum 4 45 12 0 = 1 ∧
     sakharovSpinSum 4 45 12 (1 / 6) = -3 ∧
     sakharovSpinSum 4 48 12 0 = 4 ∧
     sakharovSpinSum 4 48 12 (1 / 6) = 0) ∧
    -- 2. Exact zero-crossing thresholds (xi* = 1/24 without nu_R; xi* = 1/6 with 3 nu_R)
    (∀ xi : ℝ, (sakharovSpinSum 4 45 12 xi > 0 ↔ xi < 1 / 24) ∧
               (sakharovSpinSum 4 45 12 xi = 0 ↔ xi = 1 / 24) ∧
               (sakharovSpinSum 4 48 12 xi > 0 ↔ xi < 1 / 6) ∧
               (sakharovSpinSum 4 48 12 xi = 0 ↔ xi = 1 / 6)) ∧
    -- 3. Curved D_4 overlap induced-gravity weight functional matches continuum Sakharov at
    --    (1 - 6 xi_H, 1, -4) and flips strictly negative under bare-lattice UV weight shifts
    ((∀ nS nW nV xi : ℝ,
        overlapInducedGravityCount nS nW nV (1 - 6 * xi) 1 (-4) =
          sakharovSpinSum nS nW nV xi) ∧
     overlapInducedGravityCount 4 45 12 1 1 (-4) = 1 ∧
     overlapInducedGravityCount 4 48 12 1 1 (-4) = 4 ∧
     overlapInducedGravityCount 4 45 12 1 1 (-9 / 2) = -5 ∧
     overlapInducedGravityCount 4 48 12 1 1 (-9 / 2) = -2 ∧
     overlapInducedGravityCount 4 45 12 1 (17 / 20) (-4) = -(23 / 4) ∧
     overlapInducedGravityCount 4 48 12 1 (17 / 20) (-4) = -(16 / 5)) := by
  refine ⟨?_, ?_, ?_⟩
  · unfold sakharovSpinSum; norm_num
  · intro xi
    unfold sakharovSpinSum
    refine ⟨⟨by intro h; linarith, by intro h; linarith⟩,
            ⟨by intro h; linarith, by intro h; linarith⟩,
            ⟨by intro h; linarith, by intro h; linarith⟩,
            ⟨by intro h; linarith, by intro h; linarith⟩⟩
  · refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · intro nS nW nV xi; unfold overlapInducedGravityCount sakharovSpinSum; ring
    · unfold overlapInducedGravityCount; norm_num
    · unfold overlapInducedGravityCount; norm_num
    · unfold overlapInducedGravityCount; norm_num
    · unfold overlapInducedGravityCount; norm_num
    · unfold overlapInducedGravityCount; norm_num
    · unfold overlapInducedGravityCount; norm_num

/-! ## Section 4: Spinless Modular Bootstrap Ceiling (`Lambda_V ~= 9.1266 < 12`) -/

/-- Exact value `arcsinh(1) = log(1 + sqrt(2))`. -/
noncomputable def arcsinhOne : ℝ :=
  Real.log (1 + Real.sqrt 2)

/-- Exact asymptotic spinless modular bootstrap constant `Lambda_V = 12 pi^2 / (pi^2 + 4 arcsinh(1)^2)`. -/
noncomputable def lambdaV : ℝ :=
  12 * Real.pi ^ 2 / (Real.pi ^ 2 + 4 * arcsinhOne ^ 2)

/-- Tight rational bracket `881 / 1000 < arcsinh(1) < 882 / 1000`. -/
-- [helper]
private theorem arcsinhOne_bounds :
    (881 : ℝ) / 1000 < arcsinhOne ∧ arcsinhOne < (882 : ℝ) / 1000 := by
  have hs2_lo : (1.41421 : ℝ) < Real.sqrt 2 := by
    have hsq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hnn : 0 ≤ Real.sqrt 2 := Real.sqrt_nonneg 2
    nlinarith
  have hs2_hi : Real.sqrt 2 < (1.41422 : ℝ) := by
    have hsq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hnn : 0 ≤ Real.sqrt 2 := Real.sqrt_nonneg 2
    nlinarith
  have h1s2_pos : 0 < 1 + Real.sqrt 2 := by linarith
  unfold arcsinhOne
  constructor
  · -- Lower bound: exp(881/1000) < 1 + sqrt 2 via Mathlib's Real.exp_bound (n = 8)
    rw [Real.lt_log_iff_exp_lt h1s2_pos]
    have hbd := Real.exp_bound (x := (881 : ℝ) / 1000) (n := 8)
      (by norm_num) (by norm_num)
    have hle : Real.exp ((881 : ℝ) / 1000) ≤
        (∑ m ∈ Finset.range 8, ((881 : ℝ) / 1000) ^ m / (Nat.factorial m : ℝ)) +
          |(881 : ℝ) / 1000| ^ 8 * ((8 + 1 : ℕ) / ((Nat.factorial 8 : ℝ) * (8 : ℕ))) := by
      have h1 := (abs_le.mp hbd).2
      linarith
    have hnum :
        (∑ m ∈ Finset.range 8, ((881 : ℝ) / 1000) ^ m / (Nat.factorial m : ℝ)) +
          |(881 : ℝ) / 1000| ^ 8 * ((8 + 1 : ℕ) / ((Nat.factorial 8 : ℝ) * (8 : ℕ))) <
          (2.41421 : ℝ) := by
      norm_num [Finset.sum_range_succ, Nat.factorial]
    linarith
  · -- Upper bound: 1 + sqrt 2 < exp(882/1000) via 6-term Taylor lower bound on exp(882/1000)
    rw [Real.log_lt_iff_lt_exp h1s2_pos]
    have hsum := Real.sum_le_exp_of_nonneg (x := (882 : ℝ) / 1000) (by norm_num) 6
    have hnum : (2.41422 : ℝ) <
        ∑ i ∈ Finset.range 6, ((882 : ℝ) / 1000) ^ i / (Nat.factorial i : ℝ) := by
      norm_num [Finset.sum_range_succ, Nat.factorial]
    linarith

/-- Theorem 4 (Exact Spinless Modular Bootstrap Ceiling `Lambda_V = 12 pi^2 / (pi^2 + 4 arcsinh(1)^2)`:
    proving `881/1000 < arcsinh(1) < 882/1000`, `912/100 < Lambda_V < 913/100 < 12`, exact excess
    identity `(12 - Lambda_V) / Lambda_V = 4 arcsinh(1)^2 / pi^2`, and strict `> 31%` excess of the
    spinless modular gap ceiling `c / Lambda_V` over the pure-gravity threshold `c / 12` for all `c > 0`). -/
theorem thm_dhpm_spinless_modular_bootstrap_ceiling :
    ((881 : ℝ) / 1000 < arcsinhOne ∧ arcsinhOne < (882 : ℝ) / 1000) ∧
    ((912 : ℝ) / 100 < lambdaV ∧ lambdaV < (913 : ℝ) / 100 ∧ lambdaV < 12) ∧
    ((12 - lambdaV) / lambdaV = 4 * arcsinhOne ^ 2 / Real.pi ^ 2) ∧
    ((31 : ℝ) / 100 < (12 - lambdaV) / lambdaV ∧ (12 - lambdaV) / lambdaV < (32 : ℝ) / 100) ∧
    (∀ c : ℝ, 0 < c →
      (c / lambdaV - c / 12) / (c / 12) = (12 - lambdaV) / lambdaV ∧
      (31 : ℝ) / 100 < (c / lambdaV - c / 12) / (c / 12)) := by
  have ⟨ha_lo, ha_hi⟩ := arcsinhOne_bounds
  have hpi_lo : (3.141592 : ℝ) < Real.pi := Real.pi_gt_d6
  have hpi_hi : Real.pi < (3.141593 : ℝ) := Real.pi_lt_d6
  have hpi2_lo : (3.141592 : ℝ) ^ 2 < Real.pi ^ 2 := by nlinarith
  have hpi2_hi : Real.pi ^ 2 < (3.141593 : ℝ) ^ 2 := by nlinarith
  have ha2_lo : ((881 : ℝ) / 1000) ^ 2 < arcsinhOne ^ 2 := by nlinarith
  have ha2_hi : arcsinhOne ^ 2 < ((882 : ℝ) / 1000) ^ 2 := by nlinarith
  have hpi2_pos : 0 < Real.pi ^ 2 := by positivity
  have hden_pos : 0 < Real.pi ^ 2 + 4 * arcsinhOne ^ 2 := by positivity
  have hlam_lo : (912 : ℝ) / 100 < lambdaV := by
    unfold lambdaV
    rw [div_lt_div_iff₀ (by norm_num) hden_pos]
    nlinarith
  have hlam_hi : lambdaV < (913 : ℝ) / 100 := by
    unfold lambdaV
    rw [div_lt_div_iff₀ hden_pos (by norm_num)]
    nlinarith
  have hlam_pos : 0 < lambdaV := by linarith
  have hlam_ne : lambdaV ≠ 0 := ne_of_gt hlam_pos
  have hpi2_ne : Real.pi ^ 2 ≠ 0 := ne_of_gt hpi2_pos
  have hden_ne : Real.pi ^ 2 + 4 * arcsinhOne ^ 2 ≠ 0 := ne_of_gt hden_pos
  have hexcess_id : (12 - lambdaV) / lambdaV = 4 * arcsinhOne ^ 2 / Real.pi ^ 2 := by
    unfold lambdaV
    field_simp [hpi2_ne, hden_ne]
    ring
  have hexcess_lo : (31 : ℝ) / 100 < (12 - lambdaV) / lambdaV := by
    rw [hexcess_id, div_lt_div_iff₀ (by norm_num) hpi2_pos]
    nlinarith
  have hexcess_hi : (12 - lambdaV) / lambdaV < (32 : ℝ) / 100 := by
    rw [hexcess_id, div_lt_div_iff₀ hpi2_pos (by norm_num)]
    nlinarith
  refine ⟨⟨ha_lo, ha_hi⟩, ⟨hlam_lo, hlam_hi, by linarith⟩, hexcess_id,
    ⟨hexcess_lo, hexcess_hi⟩, ?_⟩
  intro c hc
  have hc_ne : c ≠ 0 := ne_of_gt hc
  have hrel : (c / lambdaV - c / 12) / (c / 12) = (12 - lambdaV) / lambdaV := by
    field_simp [hc_ne, hlam_ne]
  exact ⟨hrel, by linarith⟩

/-! ## Section 5: Verified Certificates, Qutrit `SU(3)` Operator Combinatorics, & Tier C Gravity Boundary -/

/-- Exact `D_4` theta-series shell multiplicity computed directly via the odd-divisor sum
    `d_k = 24 * sigma_1^{odd}(k)` (Jacobi four-square theorem on `D_4`). -/
def d4ThetaShellCount (k : ℕ) : ℕ :=
  24 * ((Finset.Icc 1 k).filter (fun d => d ∣ k ∧ d % 2 = 1)).sum id

/-- Number of traceless `k`-body operators in the orthonormal `SU(3)` Gell-Mann basis on `la` qutrits:
    `C(la, k) * 8^k`. -/
def qutritBodyOperatorCount (la k : ℕ) : ℕ :=
  Nat.choose la k * 8 ^ k

/-- Explicit 4D constant-curvature Einstein Ricci eigenvalues `Ric = -3 g` (`R = -12`). -/
def ricciHyperbolic4D : Fin 4 → ℝ := fun _ => -3

/-- Explicit 4D conformally flat (`H^4`) electric Weyl eigenvalues `E_W = diag(0, 0, 0, 0)`. -/
def weylConformallyFlat4D : Fin 4 → ℝ := fun _ => 0

/-- Explicit 4D Petrov-type-D anisotropic electric Weyl eigenvalues `E_W = diag(1, 1, -2, 0)`
    (strictly traceless `Tr E_W = 0` with strictly positive Weyl-squared norm `Tr E_W^2 = 6`). -/
def weylPetrovD4D : Fin 4 → ℝ
  | 0 => 1
  | 1 => 1
  | 2 => -2
  | 3 => 0

/-- Trace of a 4D diagonal curvature block. -/
def diagTrace4 (v : Fin 4 → ℝ) : ℝ :=
  ∑ i : Fin 4, v i

/-- Squared Frobenius norm of a 4D diagonal Weyl curvature block. -/
def diagNormSq4 (v : Fin 4 → ℝ) : ℝ :=
  ∑ i : Fin 4, (v i) ^ 2

/-- Theorem 5 (Representative Rational & Combinatorial Certificates, Exact `D_4` 24-Port Odd-Divisor
    Shell Multiplicities and `O(4)` Isotropy Bridge, Exact `SU(3)` Qutrit Multi-Body Operator-Basis
    Combinatorics Explaining Haar-Random `>= 3`-Body Dominance at `L = 6, 8, 10`, and Explicit 4D
    Ricci/Weyl Curvature Tensor Tier C Witness). -/
theorem thm_dhpm_verified_certificates_and_tier_c_gravity_boundary :
    -- 1. Exact D_4 24-cell shell multiplicity sequence via odd-divisor sum & rank-2/rank-4 O(4) isotropy
    ((d4ThetaShellCount 1 = 24 ∧ d4ThetaShellCount 2 = 24 ∧ d4ThetaShellCount 3 = 96 ∧
      d4ThetaShellCount 4 = 24 ∧ d4ThetaShellCount 5 = 144 ∧ d4ThetaShellCount 6 = 96) ∧
     (∀ μ ν : Fin 4, (∑ k : Fin 12, posRoot k μ * posRoot k ν) = 6 * deltaZ μ ν) ∧
     (∀ μ ν ρ σ : Fin 4, (∑ k : Fin 12, posRoot k μ * posRoot k ν * posRoot k ρ * posRoot k σ) =
       2 * (deltaZ μ ν * deltaZ ρ σ + deltaZ μ ρ * deltaZ ν σ + deltaZ μ σ * deltaZ ν ρ))) ∧
    -- 2. Exact SU(3) qutrit operator-basis counts for L_A = 2, 3, 4, 5 (N = 4, 6, 8, 10)
    --    explaining Haar-random >= 3-body nonlocal dominance (>70% at N=6, >93% at N=8, >98% at N=10)
    ((qutritBodyOperatorCount 2 1 + qutritBodyOperatorCount 2 2 = 80 ∧ 9 ^ 2 - 1 = 80) ∧
     (qutritBodyOperatorCount 3 1 = 24 ∧ qutritBodyOperatorCount 3 2 = 192 ∧
      qutritBodyOperatorCount 3 3 = 512 ∧ 24 + 192 + 512 = 728 ∧ 9 ^ 3 - 1 = 728 ∧
      (70 : ℝ) / 100 < (512 : ℝ) / 728) ∧
     (qutritBodyOperatorCount 4 1 = 32 ∧ qutritBodyOperatorCount 4 2 = 384 ∧
      qutritBodyOperatorCount 4 3 + qutritBodyOperatorCount 4 4 = 6144 ∧
      32 + 384 + 6144 = 6560 ∧ 9 ^ 4 - 1 = 6560 ∧
      (93 : ℝ) / 100 < (6144 : ℝ) / 6560) ∧
     (qutritBodyOperatorCount 5 1 = 40 ∧ qutritBodyOperatorCount 5 2 = 640 ∧
      qutritBodyOperatorCount 5 3 + qutritBodyOperatorCount 5 4 + qutritBodyOperatorCount 5 5 = 58368 ∧
      40 + 640 + 58368 = 59048 ∧ 9 ^ 5 - 1 = 59048 ∧
      (98 : ℝ) / 100 < (58368 : ℝ) / 59048)) ∧
    -- 3. Exact rational Polyakov benchmark certificate at representative (b_0 = 1/4, gamma = 13/20, alpha_2 = 1/2, c = 1)
    (let bBench : ℝ := (1 / 4 : ℝ) - (13 / 20 : ℝ) ^ 2 / (1 / 2 : ℝ)
     bBench = -(119 : ℝ) / 200 ∧
     bBench < 0 ∧
     bBench ^ 2 / 4 = (14161 : ℝ) / 160000 ∧
     (-bBench) ^ 3 / 54 = (1685159 : ℝ) / 432000000) ∧
    -- 4. Explicit 4D Ricci/Weyl curvature tensor witness: both Einstein geometries have R = -12
    --    and traceless Weyl blocks (Tr E_W = 0), yet conformally flat H^4 has Tr E_W^2 = 0 while
    --    Petrov-D anisotropic 4D curvature has Tr E_W^2 = 6 > 0
    (diagTrace4 ricciHyperbolic4D = -12 ∧
     diagTrace4 weylConformallyFlat4D = 0 ∧
     diagTrace4 weylPetrovD4D = 0 ∧
     diagNormSq4 weylConformallyFlat4D = 0 ∧
     diagNormSq4 weylPetrovD4D = 6 ∧
     diagNormSq4 weylConformallyFlat4D ≠ diagNormSq4 weylPetrovD4D) := by
  refine ⟨⟨⟨by decide, by decide, by decide, by decide, by decide, by decide⟩,
           posRoot_moment2, posRoot_moment4⟩, ?_, ?_, ?_⟩
  · unfold qutritBodyOperatorCount
    norm_num [Nat.choose]
  · dsimp only
    norm_num
  · unfold diagTrace4 diagNormSq4 ricciHyperbolic4D weylConformallyFlat4D weylPetrovD4D
    simp [Fin.sum_univ_four]
    norm_num

end D4HawkingPagePLRigidityAndModularScaling
end Vibe
