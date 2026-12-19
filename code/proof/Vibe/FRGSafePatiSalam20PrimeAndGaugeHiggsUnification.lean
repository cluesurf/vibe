module

public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Inverse

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Functional Renormalization Group Pati-Salam 20'-plet Unification and Gauge-Higgs Unification

Scope: Three constructive, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact 4D Type-II Litim functional renormalization group integer scalar ceilings
    `N_S^{div}(N_D, N_V) = 14 - 2 N_D + 4 N_V` and `N_S^{screen}(N_D, N_V) = 22 - 2 N_D + 4 N_V`,
    the flat-space graviton anomalous dimension numerator `B_num(N_S, N_D, N_V) = N_S + 2 N_D - 4 N_V - 22`
    with exact identity `B_1(0) = B_num / (6 π)`, the negative-`λ` asymptotic denominator
    `(N_S - N_S^{div}) / (6 π)`, exact `N_D = 24` evaluations across the Standard Model (`N_V = 12`),
    `SO(5) × SU(3) × U(1)_X` (`N_V = 19`), Pati-Salam `G_{422}` (`N_V = 21`), and `Spin(10)` (`N_V = 45`),
    flat-space anti-screening failure of the superseded `(\overline{10}, 1, 3)` spectra (`N_S = 68, 64 > 58`),
    strict clearance of `CAND_A14` (`N_S = 44 < 50 < 58`), `CAND_A12` (`N_S = 46 < 50 < 58`), and `N_S = 0`
    gauge-Higgs unification, plus the universal `SU(4)_C` Dynkin-index-per-real-scalar efficiency identity
    `Δ b_4 / N_S = C_2(R_4) / 90` (`T_4^{eff} / N_S = C_2(R_4) / 30`) proving `(20', 1, 1)_R` (`T_4 = 8`,
    `C_2 = 6`, `N_S = 20`, `T_4^{eff} = 4`, `Δ b_4 = 4 / 3`, `Δ b_4 / N_S = 1 / 15`) beats `(\overline{4}, 1, 2)_C`
    by `16 / 5`, `(6, 1, 1)_R` by `12 / 5`, `(15, 1, 1)_R` by `3 / 2`, and `(\overline{10}, 1, 3)_C` by `4 / 3`,
(2) exact 1-loop Machacek-Vaughn Pati-Salam `G_{422}` gauge beta function coefficients `(b_4, b_{2L}, b_{2R})`
    derived from gauge bosons (`C_2(G) = (4, 2, 2)`), three chiral fermion generations, and scalar
    multiplets across zero-scalar Pati-Salam, the superseded `68`- and `64`-scalar baselines, bare `H_R`
    (`20` scalars), `CAND_A11` (`40` scalars), `CAND_A12` (`46` scalars), and `CAND_A14` (`44` scalars),
    proving `b_4(CAND_A14) = -8 > -53 / 6 = b_4(CAND_A12) > -31 / 3 = b_4(bare H_R)`, exact `1`-loop
    unification lever-arm expansion `ln(M_GUT / M_PS)` by `43 / 29` (`CAND_A14`) and `43 / 34` (`CAND_A12`),
    simultaneous asymptotic freedom of all three gauge factors in `CAND_A14` (versus `b_{2R} = 11 / 3 > 0`
    in the `68`-scalar baseline), and exact left-right symmetry `b_{2L} = b_{2R} = -19 / 6` on `CAND_A14`,
(3) exact holographic 5D `SO(5) / SO(4)` gauge-Higgs unification UV-brane ghost-freedom equivalence
    `1 / g_2^2 - (k L) / g_*^2 ≥ 0 ↔ g_*^2 ≥ g_2^2 (k L) ↔ g_* ≥ g_2 √(k L)` with induced decay-constant
    upper bound and misalignment lower bound, exact `SO(5)` Goldstone shift-symmetry protection
    (`F_1 = F_2 = 0` at `M_1 = M_4`), and exact Mathlib `HasDerivAt` first- and second-derivative
    minimization of the `MCHM_5` 1-loop Coleman-Weinberg potential `V(h) = α sin²(h / f) + β sin⁴(h / f)`
    proving unique interior stationary point `s_* = -α / (2 β) ∈ (0, 1)`, global minimum attainment at
    `h_* = f arcsin(√s_*) ∈ (0, (π / 2) f)`, tachyonic curvature `V''(0) = 2 α / f² < 0`, and strictly
    positive physical Higgs mass-squared curvature `V''(h_*) = (8 β / f²) s_* (1 - s_*) > 0`.

Does not prove: Numerical 2-loop Machacek-Vaughn gauge-Yukawa RGE integration with `6 → 5 → 4 → 3`
quark threshold matching, numerical root-finding of `(M_PS, M_GUT, α_GUT^{-1})` or Super-Kamiokande /
JLQCD proton lifetimes, numerical 4D Type-II Litim FRG fixed-point trajectories `(g_*, λ_*, θ_1, θ_2)`
away from flat space and `λ → -∞`, 64-point Gauss-Legendre numerical integration of the warped `AdS_5`
modified-Bessel form factors, numerical Barbieri-Giudice fine-tuning `Δ_BG`, or LHC / electroweak
precision `(S, T)` phenomenological fits (all verified numerically in the companion deterministic
TypeScript laboratory).

Headline theorems:
1. `Vibe.FRGSafePatiSalam20PrimeAndGaugeHiggsUnification.thm_patisalam_frg_anti_screening_window_and_20prime_index_efficiency`
2. `Vibe.FRGSafePatiSalam20PrimeAndGaugeHiggsUnification.thm_patisalam_one_loop_beta_shift_20prime_vs_10bar`
3. `Vibe.FRGSafePatiSalam20PrimeAndGaugeHiggsUnification.thm_gauge_higgs_unification_uv_unitarity_bound_and_ew_minimum`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace FRGSafePatiSalam20PrimeAndGaugeHiggsUnification

/-! ## Section 1: 4D Type-II Litim Functional Renormalization Group Ceilings and `SU(4)_C` Efficiency -/

/-- Exact 4D Type-II Litim functional renormalization group divergence scalar ceiling
    `N_S^{div}(N_D, N_V) = 14 - 2 N_D + 4 N_V` governing the asymptotic `λ → -∞` denominator. -/
def litimDivergenceScalarCeiling (diracCount vectorCount : ℤ) : ℤ :=
  14 - 2 * diracCount + 4 * vectorCount

/-- Exact 4D Type-II Litim functional renormalization group flat-space anti-screening scalar
    ceiling `N_S^{screen}(N_D, N_V) = 22 - 2 N_D + 4 N_V`. -/
def litimScreeningScalarCeiling (diracCount vectorCount : ℤ) : ℤ :=
  22 - 2 * diracCount + 4 * vectorCount

/-- Exact integer numerator `B_num(N_S, N_D, N_V) = N_S + 2 N_D - 4 N_V - 22` of the 4D
    Type-II Litim flat-space graviton anomalous dimension `B_1(0) = B_num / (6 π)`. -/
def flatSpaceAnomalousDimensionNumerator (scalarCount diracCount vectorCount : ℤ) : ℤ :=
  scalarCount + 2 * diracCount - 4 * vectorCount - 22

/-- Exact 4D Type-II Litim flat-space (`λ = 0`) graviton anomalous dimension coefficient
    `B_1(0) = (1 / (2 π)) (10/3 - 6 - 14/3) + (N_S + 2 N_D - 4 N_V) / (6 π)`. -/
def flatSpaceGravitonAnomalousDimension (scalarCount diracCount vectorCount : ℤ) : ℝ :=
  (1 / (2 * Real.pi)) * (10 / 3 - 6 - 14 / 3) +
    ((scalarCount + 2 * diracCount - 4 * vectorCount : ℤ) : ℝ) / (6 * Real.pi)

/-- Exact 4D Type-II Litim asymptotic (`λ → -∞`) combined denominator
    `B_1(-∞) - 2 B_2(-∞) = (1 / (2 π)) (-14 / 3) + (N_S + 2 N_D - 4 N_V) / (6 π)`. -/
def asymptoticNegativeLambdaDenominator (scalarCount diracCount vectorCount : ℤ) : ℝ :=
  (1 / (2 * Real.pi)) * (-(14 / 3)) +
    ((scalarCount + 2 * diracCount - 4 * vectorCount : ℤ) : ℝ) / (6 * Real.pi)

/-- Representation-theoretic specification of a Pati-Salam `SU(4)_C × SU(2)_L × SU(2)_R`
    scalar multiplet (`realityFactor = 1 / 2` for a real representation, `1` for complex). -/
structure PatiSalamScalarMultiplet where
  colorDimension : ℚ
  leftDimension : ℚ
  rightDimension : ℚ
  colorDynkinIndex : ℚ
  leftDynkinIndex : ℚ
  rightDynkinIndex : ℚ
  realityFactor : ℚ

/-- Exact number of real scalar degrees of freedom `2 * realityFactor * d_4 * d_{2L} * d_{2R}`. -/
def PatiSalamScalarMultiplet.realScalarCount (multiplet : PatiSalamScalarMultiplet) : ℚ :=
  2 * multiplet.realityFactor * multiplet.colorDimension *
    multiplet.leftDimension * multiplet.rightDimension

/-- Exact effective complex-normalized `SU(4)_C` Dynkin index
    `T_4^{eff} = realityFactor * d_{2L} * d_{2R} * T_4(R_4)` entering `Δ b_4 = (1/3) T_4^{eff}`. -/
def PatiSalamScalarMultiplet.effectiveColorDynkinIndex
    (multiplet : PatiSalamScalarMultiplet) : ℚ :=
  multiplet.realityFactor * multiplet.leftDimension *
    multiplet.rightDimension * multiplet.colorDynkinIndex

/-- Exact effective complex-normalized `SU(2)_L` Dynkin index
    `T_{2L}^{eff} = realityFactor * d_4 * d_{2R} * T_{2L}(R_{2L})`. -/
def PatiSalamScalarMultiplet.effectiveLeftDynkinIndex
    (multiplet : PatiSalamScalarMultiplet) : ℚ :=
  multiplet.realityFactor * multiplet.colorDimension *
    multiplet.rightDimension * multiplet.leftDynkinIndex

/-- Exact effective complex-normalized `SU(2)_R` Dynkin index
    `T_{2R}^{eff} = realityFactor * d_4 * d_{2L} * T_{2R}(R_{2R})`. -/
def PatiSalamScalarMultiplet.effectiveRightDynkinIndex
    (multiplet : PatiSalamScalarMultiplet) : ℚ :=
  multiplet.realityFactor * multiplet.colorDimension *
    multiplet.leftDimension * multiplet.rightDynkinIndex

/-- Exact 1-loop `SU(4)_C` gauge beta shift `Δ b_4 = (1 / 3) T_4^{eff}`. -/
def PatiSalamScalarMultiplet.oneLoopColorBetaShift (multiplet : PatiSalamScalarMultiplet) : ℚ :=
  (1 / 3 : ℚ) * multiplet.effectiveColorDynkinIndex

/-- Exact 1-loop `SU(2)_L` gauge beta shift `Δ b_{2L} = (1 / 3) T_{2L}^{eff}`. -/
def PatiSalamScalarMultiplet.oneLoopLeftBetaShift (multiplet : PatiSalamScalarMultiplet) : ℚ :=
  (1 / 3 : ℚ) * multiplet.effectiveLeftDynkinIndex

/-- Exact 1-loop `SU(2)_R` gauge beta shift `Δ b_{2R} = (1 / 3) T_{2R}^{eff}`. -/
def PatiSalamScalarMultiplet.oneLoopRightBetaShift (multiplet : PatiSalamScalarMultiplet) : ℚ :=
  (1 / 3 : ℚ) * multiplet.effectiveRightDynkinIndex

/-- Exact `SU(4)_C` quadratic Casimir `C_2(R_4) = 15 * T_4(R_4) / d_4` (`dim(SU(4)) = 15`). -/
def PatiSalamScalarMultiplet.colorQuadraticCasimir (multiplet : PatiSalamScalarMultiplet) : ℚ :=
  15 * multiplet.colorDynkinIndex / multiplet.colorDimension

/-- Exact effective complex-normalized `SU(4)_C` Dynkin index per real scalar `T_4^{eff} / N_S`. -/
def PatiSalamScalarMultiplet.effectiveColorDynkinPerRealScalar
    (multiplet : PatiSalamScalarMultiplet) : ℚ :=
  multiplet.effectiveColorDynkinIndex / multiplet.realScalarCount

/-- Exact 1-loop `SU(4)_C` beta shift per real scalar `Δ b_4 / N_S`. -/
def PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar
    (multiplet : PatiSalamScalarMultiplet) : ℚ :=
  multiplet.oneLoopColorBetaShift / multiplet.realScalarCount

/-- Real electroweak bidoublet `(1, 2, 2)_R` (`4` real scalars). -/
def multipletRealBidoublet : PatiSalamScalarMultiplet :=
  { colorDimension := 1
    leftDimension := 2
    rightDimension := 2
    colorDynkinIndex := 0
    leftDynkinIndex := 1 / 2
    rightDynkinIndex := 1 / 2
    realityFactor := 1 / 2 }

/-- Complex electroweak bidoublet `(1, 2, 2)_C` (`8` real scalars). -/
def multipletComplexBidoublet : PatiSalamScalarMultiplet :=
  { colorDimension := 1
    leftDimension := 2
    rightDimension := 2
    colorDynkinIndex := 0
    leftDynkinIndex := 1 / 2
    rightDynkinIndex := 1 / 2
    realityFactor := 1 }

/-- Complex Pati-Salam breaking multiplet `(\overline{10}, 1, 3)_C` (`60` real scalars). -/
def multipletComplexTenBarTriplet : PatiSalamScalarMultiplet :=
  { colorDimension := 10
    leftDimension := 1
    rightDimension := 3
    colorDynkinIndex := 3
    leftDynkinIndex := 0
    rightDynkinIndex := 2
    realityFactor := 1 }

/-- Complex fundamental right-handed doublet `(\overline{4}, 1, 2)_C` (`16` real scalars). -/
def multipletComplexRightDoublet : PatiSalamScalarMultiplet :=
  { colorDimension := 4
    leftDimension := 1
    rightDimension := 2
    colorDynkinIndex := 1 / 2
    leftDynkinIndex := 0
    rightDynkinIndex := 1 / 2
    realityFactor := 1 }

/-- Real `SU(4)_C` adjoint `(15, 1, 1)_R` from `45_H` (`15` real scalars). -/
def multipletRealAdjointFifteen : PatiSalamScalarMultiplet :=
  { colorDimension := 15
    leftDimension := 1
    rightDimension := 1
    colorDynkinIndex := 4
    leftDynkinIndex := 0
    rightDynkinIndex := 0
    realityFactor := 1 / 2 }

/-- Real `SU(4)_C` antisymmetric sextet `(6, 1, 1)_R` from `10_H` (`6` real scalars). -/
def multipletRealSextetSix : PatiSalamScalarMultiplet :=
  { colorDimension := 6
    leftDimension := 1
    rightDimension := 1
    colorDynkinIndex := 1
    leftDynkinIndex := 0
    rightDynkinIndex := 0
    realityFactor := 1 / 2 }

/-- Real symmetric traceless `SO(6) ≅ SU(4)_C` `20'`-plet `(20', 1, 1)_R` from `54_H`
    (`20` real scalars, `T_4(20') = 8`, `C_2(20') = 6`). -/
def multipletRealSymmetricTwentyPrime : PatiSalamScalarMultiplet :=
  { colorDimension := 20
    leftDimension := 1
    rightDimension := 1
    colorDynkinIndex := 8
    leftDynkinIndex := 0
    rightDynkinIndex := 0
    realityFactor := 1 / 2 }

private theorem flatSpaceGravitonAnomalousDimension_formula
    (scalarCount diracCount vectorCount : ℤ) :
    flatSpaceGravitonAnomalousDimension scalarCount diracCount vectorCount =
      (flatSpaceAnomalousDimensionNumerator scalarCount diracCount vectorCount : ℝ) /
        (6 * Real.pi) := by
  unfold flatSpaceGravitonAnomalousDimension flatSpaceAnomalousDimensionNumerator
  have hPi : Real.pi ≠ 0 := Real.pi_ne_zero
  push_cast
  field_simp [hPi]
  ring

private theorem flatSpaceGravitonAnomalousDimension_negative_equivalence
    (scalarCount diracCount vectorCount : ℤ) :
    flatSpaceGravitonAnomalousDimension scalarCount diracCount vectorCount < 0 ↔
      scalarCount < litimScreeningScalarCeiling diracCount vectorCount := by
  rw [flatSpaceGravitonAnomalousDimension_formula]
  have hSixPiPositive : 0 < 6 * Real.pi := by positivity
  rw [div_lt_iff₀ hSixPiPositive, zero_mul]
  constructor
  · intro hNumerator
    have hInteger : flatSpaceAnomalousDimensionNumerator scalarCount diracCount vectorCount < 0 := by
      exact_mod_cast hNumerator
    unfold flatSpaceAnomalousDimensionNumerator at hInteger
    unfold litimScreeningScalarCeiling
    omega
  · intro hBelow
    have hInteger : flatSpaceAnomalousDimensionNumerator scalarCount diracCount vectorCount < 0 := by
      unfold flatSpaceAnomalousDimensionNumerator
      unfold litimScreeningScalarCeiling at hBelow
      omega
    exact_mod_cast hInteger

private theorem asymptoticNegativeLambdaDenominator_formula
    (scalarCount diracCount vectorCount : ℤ) :
    asymptoticNegativeLambdaDenominator scalarCount diracCount vectorCount =
      ((scalarCount - litimDivergenceScalarCeiling diracCount vectorCount : ℤ) : ℝ) /
        (6 * Real.pi) := by
  unfold asymptoticNegativeLambdaDenominator litimDivergenceScalarCeiling
  have hPi : Real.pi ≠ 0 := Real.pi_ne_zero
  push_cast
  field_simp [hPi]
  ring

private theorem asymptoticNegativeLambdaDenominator_negative_equivalence
    (scalarCount diracCount vectorCount : ℤ) :
    asymptoticNegativeLambdaDenominator scalarCount diracCount vectorCount < 0 ↔
      scalarCount < litimDivergenceScalarCeiling diracCount vectorCount := by
  rw [asymptoticNegativeLambdaDenominator_formula]
  have hSixPiPositive : 0 < 6 * Real.pi := by positivity
  rw [div_lt_iff₀ hSixPiPositive, zero_mul]
  constructor
  · intro hNumerator
    have hInteger : scalarCount - litimDivergenceScalarCeiling diracCount vectorCount < 0 := by
      exact_mod_cast hNumerator
    omega
  · intro hBelow
    have hInteger : scalarCount - litimDivergenceScalarCeiling diracCount vectorCount < 0 := by
      omega
    exact_mod_cast hInteger

private theorem universal_color_efficiency_equals_casimir_ratio
    (multiplet : PatiSalamScalarMultiplet)
    (hColor : multiplet.colorDimension ≠ 0)
    (hLeft : multiplet.leftDimension ≠ 0)
    (hRight : multiplet.rightDimension ≠ 0)
    (hReality : multiplet.realityFactor ≠ 0) :
    multiplet.effectiveColorDynkinPerRealScalar = multiplet.colorQuadraticCasimir / 30 ∧
    multiplet.colorBetaShiftPerRealScalar = multiplet.colorQuadraticCasimir / 90 := by
  unfold PatiSalamScalarMultiplet.effectiveColorDynkinPerRealScalar
    PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar
    PatiSalamScalarMultiplet.oneLoopColorBetaShift
    PatiSalamScalarMultiplet.effectiveColorDynkinIndex
    PatiSalamScalarMultiplet.realScalarCount
    PatiSalamScalarMultiplet.colorQuadraticCasimir
  constructor <;> (field_simp [hColor, hLeft, hRight, hReality]; ring)

/--
Headline Theorem 1: 4D Type-II Litim functional renormalization group anti-screening window and
exact `SU(4)_C` Dynkin-index-per-real-scalar efficiency of the real symmetric `20'`-plet.

Scope: Proves the exact algebraic identities `B_1(0) = B_num / (6 π)` and
`B_1(-∞) - 2 B_2(-∞) = (N_S - N_S^{div}) / (6 π)`, exact `N_D = 24` ceilings and signs across
the Standard Model (`N_V = 12`), `SO(5) × SU(3) × U(1)_X` (`N_V = 19`), Pati-Salam `G_{422}`
(`N_V = 21`), and `Spin(10)` (`N_V = 45`), flat-space anti-screening failure of the superseded
`(\overline{10}, 1, 3)` spectra (`N_S = 68, 64`), strict interior clearance of `CAND_A14`
(`N_S = 44 < 50 < 58`) and `CAND_A12` (`N_S = 46 < 50 < 58`), the `SU(4)` tensor-product sum rule
`6 ⊗ 6 = 1 ⊕ 15 ⊕ 20'` fixing `T_4(20') = 8` and `C_2(20') = 6`, the universal efficiency law
`Δ b_4 / N_S = C_2(R_4) / 90` (`T_4^{eff} / N_S = C_2(R_4) / 30`), and the exact strict hierarchy
proving `(20', 1, 1)_R` has `16 / 5` times the efficiency of `(\overline{4}, 1, 2)_C`,
`12 / 5` times `(6, 1, 1)_R`, `3 / 2` times `(15, 1, 1)_R`, and `4 / 3` times `(\overline{10}, 1, 3)_C`.

Does not prove: Numerical 4D Type-II Litim fixed-point trajectories `(g_*, λ_*)` or numerical
2-loop RG integration of `M_GUT` and proton lifetime `τ_p`.
-/
theorem thm_patisalam_frg_anti_screening_window_and_20prime_index_efficiency :
    -- (1) Exact flat-space B_1(0) and negative-lambda asymptotic identities and ceiling gap
    ((∀ scalarCount diracCount vectorCount : ℤ,
        flatSpaceGravitonAnomalousDimension scalarCount diracCount vectorCount =
          (flatSpaceAnomalousDimensionNumerator scalarCount diracCount vectorCount : ℝ) /
            (6 * Real.pi) ∧
        (flatSpaceGravitonAnomalousDimension scalarCount diracCount vectorCount < 0 ↔
          scalarCount < litimScreeningScalarCeiling diracCount vectorCount) ∧
        asymptoticNegativeLambdaDenominator scalarCount diracCount vectorCount =
          ((scalarCount - litimDivergenceScalarCeiling diracCount vectorCount : ℤ) : ℝ) /
            (6 * Real.pi) ∧
        (asymptoticNegativeLambdaDenominator scalarCount diracCount vectorCount < 0 ↔
          scalarCount < litimDivergenceScalarCeiling diracCount vectorCount) ∧
        litimScreeningScalarCeiling diracCount vectorCount =
          litimDivergenceScalarCeiling diracCount vectorCount + 8)) ∧
    -- (2) Exact N_D = 24 ceilings across SM, SO(5)xSU(3)xU(1)_X, Pati-Salam G_422, and Spin(10)
    ((litimDivergenceScalarCeiling 24 12 = 14 ∧
      litimScreeningScalarCeiling 24 12 = 22 ∧
      flatSpaceAnomalousDimensionNumerator 0 24 12 = -22 ∧
      flatSpaceGravitonAnomalousDimension 0 24 12 < 0) ∧
     (litimDivergenceScalarCeiling 24 19 = 42 ∧
      litimScreeningScalarCeiling 24 19 = 50 ∧
      flatSpaceAnomalousDimensionNumerator 0 24 19 = -50 ∧
      flatSpaceGravitonAnomalousDimension 0 24 19 < 0) ∧
     (litimDivergenceScalarCeiling 24 21 = 50 ∧
      litimScreeningScalarCeiling 24 21 = 58 ∧
      flatSpaceAnomalousDimensionNumerator 0 24 21 = -58 ∧
      flatSpaceGravitonAnomalousDimension 0 24 21 < 0) ∧
     (litimDivergenceScalarCeiling 24 45 = 146 ∧
      litimScreeningScalarCeiling 24 45 = 154 ∧
      flatSpaceAnomalousDimensionNumerator 0 24 45 = -154 ∧
      flatSpaceGravitonAnomalousDimension 0 24 45 < 0)) ∧
    -- (3) Superseded 68- and 64-scalar baselines fail anti-screening; CAND_A14 (44) & CAND_A12 (46) clear < 50 < 58
    ((60 + 8 = (68 : ℤ) ∧
      litimScreeningScalarCeiling 24 21 < 68 ∧
      flatSpaceAnomalousDimensionNumerator 68 24 21 = 10 ∧
      0 < flatSpaceGravitonAnomalousDimension 68 24 21) ∧
     (60 + 4 = (64 : ℤ) ∧
      litimScreeningScalarCeiling 24 21 < 64 ∧
      flatSpaceAnomalousDimensionNumerator 64 24 21 = 6 ∧
      0 < flatSpaceGravitonAnomalousDimension 64 24 21) ∧
     (4 + 2 * 20 = (44 : ℤ) ∧
      44 < litimDivergenceScalarCeiling 24 21 ∧
      litimDivergenceScalarCeiling 24 21 < litimScreeningScalarCeiling 24 21 ∧
      flatSpaceAnomalousDimensionNumerator 44 24 21 = -14 ∧
      flatSpaceGravitonAnomalousDimension 44 24 21 < 0 ∧
      asymptoticNegativeLambdaDenominator 44 24 21 < 0) ∧
     (16 + 4 + 20 + 6 = (46 : ℤ) ∧
      46 < litimDivergenceScalarCeiling 24 21 ∧
      flatSpaceAnomalousDimensionNumerator 46 24 21 = -12 ∧
      flatSpaceGravitonAnomalousDimension 46 24 21 < 0 ∧
      asymptoticNegativeLambdaDenominator 46 24 21 < 0)) ∧
    -- (4) Exact SU(4)_C Dynkin-index-per-real-scalar efficiency law and 20'-plet dominance
    ((∀ multiplet : PatiSalamScalarMultiplet,
        multiplet.colorDimension ≠ 0 →
        multiplet.leftDimension ≠ 0 →
        multiplet.rightDimension ≠ 0 →
        multiplet.realityFactor ≠ 0 →
        multiplet.effectiveColorDynkinPerRealScalar = multiplet.colorQuadraticCasimir / 30 ∧
        multiplet.colorBetaShiftPerRealScalar = multiplet.colorQuadraticCasimir / 90) ∧
     (multipletRealSextetSix.colorDimension * multipletRealSextetSix.colorDimension =
        1 + multipletRealAdjointFifteen.colorDimension +
          multipletRealSymmetricTwentyPrime.colorDimension ∧
      2 * multipletRealSextetSix.colorDimension * multipletRealSextetSix.colorDynkinIndex =
        0 + multipletRealAdjointFifteen.colorDynkinIndex +
          multipletRealSymmetricTwentyPrime.colorDynkinIndex) ∧
     (multipletRealSymmetricTwentyPrime.colorDynkinIndex = 8 ∧
      multipletRealSymmetricTwentyPrime.colorQuadraticCasimir = 6 ∧
      multipletRealSymmetricTwentyPrime.realScalarCount = 20 ∧
      multipletRealSymmetricTwentyPrime.effectiveColorDynkinIndex = 4 ∧
      multipletRealSymmetricTwentyPrime.oneLoopColorBetaShift = 4 / 3 ∧
      multipletRealSymmetricTwentyPrime.effectiveColorDynkinPerRealScalar = 1 / 5 ∧
      multipletRealSymmetricTwentyPrime.colorBetaShiftPerRealScalar = 1 / 15) ∧
     (multipletComplexRightDoublet.realScalarCount = 16 ∧
      multipletComplexRightDoublet.effectiveColorDynkinIndex = 1 ∧
      multipletComplexRightDoublet.effectiveColorDynkinPerRealScalar = 1 / 16 ∧
      multipletComplexRightDoublet.colorBetaShiftPerRealScalar = 1 / 48) ∧
     (multipletComplexTenBarTriplet.realScalarCount = 60 ∧
      multipletComplexTenBarTriplet.effectiveColorDynkinIndex = 9 ∧
      multipletComplexTenBarTriplet.effectiveColorDynkinPerRealScalar = 3 / 20 ∧
      multipletComplexTenBarTriplet.colorBetaShiftPerRealScalar = 1 / 20) ∧
     (multipletRealAdjointFifteen.realScalarCount = 15 ∧
      multipletRealAdjointFifteen.effectiveColorDynkinIndex = 2 ∧
      multipletRealAdjointFifteen.effectiveColorDynkinPerRealScalar = 2 / 15 ∧
      multipletRealAdjointFifteen.colorBetaShiftPerRealScalar = 2 / 45) ∧
     (multipletRealSextetSix.realScalarCount = 6 ∧
      multipletRealSextetSix.effectiveColorDynkinIndex = 1 / 2 ∧
      multipletRealSextetSix.effectiveColorDynkinPerRealScalar = 1 / 12 ∧
      multipletRealSextetSix.colorBetaShiftPerRealScalar = 1 / 36) ∧
     (multipletRealSymmetricTwentyPrime.colorBetaShiftPerRealScalar /
        multipletComplexRightDoublet.colorBetaShiftPerRealScalar = 16 / 5 ∧
      multipletRealSymmetricTwentyPrime.colorBetaShiftPerRealScalar /
        multipletRealSextetSix.colorBetaShiftPerRealScalar = 12 / 5 ∧
      multipletRealSymmetricTwentyPrime.colorBetaShiftPerRealScalar /
        multipletRealAdjointFifteen.colorBetaShiftPerRealScalar = 3 / 2 ∧
      multipletRealSymmetricTwentyPrime.colorBetaShiftPerRealScalar /
        multipletComplexTenBarTriplet.colorBetaShiftPerRealScalar = 4 / 3) ∧
     (multipletComplexRightDoublet.colorBetaShiftPerRealScalar <
        multipletRealSextetSix.colorBetaShiftPerRealScalar ∧
      multipletRealSextetSix.colorBetaShiftPerRealScalar <
        multipletRealAdjointFifteen.colorBetaShiftPerRealScalar ∧
      multipletRealAdjointFifteen.colorBetaShiftPerRealScalar <
        multipletComplexTenBarTriplet.colorBetaShiftPerRealScalar ∧
      multipletComplexTenBarTriplet.colorBetaShiftPerRealScalar <
        multipletRealSymmetricTwentyPrime.colorBetaShiftPerRealScalar)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro scalarCount diracCount vectorCount
    refine ⟨flatSpaceGravitonAnomalousDimension_formula scalarCount diracCount vectorCount,
      flatSpaceGravitonAnomalousDimension_negative_equivalence scalarCount diracCount vectorCount,
      asymptoticNegativeLambdaDenominator_formula scalarCount diracCount vectorCount,
      asymptoticNegativeLambdaDenominator_negative_equivalence scalarCount diracCount vectorCount, ?_⟩
    unfold litimScreeningScalarCeiling litimDivergenceScalarCeiling
    omega
  · refine ⟨⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩⟩
    · norm_num [litimDivergenceScalarCeiling]
    · norm_num [litimScreeningScalarCeiling]
    · norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [flatSpaceGravitonAnomalousDimension_negative_equivalence]
      norm_num [litimScreeningScalarCeiling]
    · norm_num [litimDivergenceScalarCeiling]
    · norm_num [litimScreeningScalarCeiling]
    · norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [flatSpaceGravitonAnomalousDimension_negative_equivalence]
      norm_num [litimScreeningScalarCeiling]
    · norm_num [litimDivergenceScalarCeiling]
    · norm_num [litimScreeningScalarCeiling]
    · norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [flatSpaceGravitonAnomalousDimension_negative_equivalence]
      norm_num [litimScreeningScalarCeiling]
    · norm_num [litimDivergenceScalarCeiling]
    · norm_num [litimScreeningScalarCeiling]
    · norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [flatSpaceGravitonAnomalousDimension_negative_equivalence]
      norm_num [litimScreeningScalarCeiling]
  · refine ⟨⟨by norm_num, ?_, ?_, ?_⟩, ⟨by norm_num, ?_, ?_, ?_⟩,
      ⟨by norm_num, ?_, ?_, ?_, ?_, ?_⟩, ⟨by norm_num, ?_, ?_, ?_, ?_⟩⟩
    · norm_num [litimScreeningScalarCeiling]
    · norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [flatSpaceGravitonAnomalousDimension_formula]
      have hSixPiPositive : 0 < 6 * Real.pi := by positivity
      have hNumeratorPositive : (0 : ℝ) < (flatSpaceAnomalousDimensionNumerator 68 24 21 : ℝ) := by
        norm_num [flatSpaceAnomalousDimensionNumerator]
      exact div_pos hNumeratorPositive hSixPiPositive
    · norm_num [litimScreeningScalarCeiling]
    · norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [flatSpaceGravitonAnomalousDimension_formula]
      have hSixPiPositive : 0 < 6 * Real.pi := by positivity
      have hNumeratorPositive : (0 : ℝ) < (flatSpaceAnomalousDimensionNumerator 64 24 21 : ℝ) := by
        norm_num [flatSpaceAnomalousDimensionNumerator]
      exact div_pos hNumeratorPositive hSixPiPositive
    · norm_num [litimDivergenceScalarCeiling]
    · norm_num [litimDivergenceScalarCeiling, litimScreeningScalarCeiling]
    · norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [flatSpaceGravitonAnomalousDimension_negative_equivalence]
      norm_num [litimScreeningScalarCeiling]
    · rw [asymptoticNegativeLambdaDenominator_negative_equivalence]
      norm_num [litimDivergenceScalarCeiling]
    · norm_num [litimDivergenceScalarCeiling]
    · norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [flatSpaceGravitonAnomalousDimension_negative_equivalence]
      norm_num [litimScreeningScalarCeiling]
    · rw [asymptoticNegativeLambdaDenominator_negative_equivalence]
      norm_num [litimDivergenceScalarCeiling]
  · refine ⟨fun multiplet hColor hLeft hRight hReality =>
        universal_color_efficiency_equals_casimir_ratio multiplet hColor hLeft hRight hReality,
      ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · norm_num [multipletRealSextetSix, multipletRealAdjointFifteen,
        multipletRealSymmetricTwentyPrime]
    · norm_num [multipletRealSymmetricTwentyPrime,
        PatiSalamScalarMultiplet.colorQuadraticCasimir,
        PatiSalamScalarMultiplet.realScalarCount,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.effectiveColorDynkinPerRealScalar,
        PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar]
    · norm_num [multipletComplexRightDoublet,
        PatiSalamScalarMultiplet.realScalarCount,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.effectiveColorDynkinPerRealScalar,
        PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar]
    · norm_num [multipletComplexTenBarTriplet,
        PatiSalamScalarMultiplet.realScalarCount,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.effectiveColorDynkinPerRealScalar,
        PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar]
    · norm_num [multipletRealAdjointFifteen,
        PatiSalamScalarMultiplet.realScalarCount,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.effectiveColorDynkinPerRealScalar,
        PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar]
    · norm_num [multipletRealSextetSix,
        PatiSalamScalarMultiplet.realScalarCount,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.effectiveColorDynkinPerRealScalar,
        PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar]
    · norm_num [multipletRealSymmetricTwentyPrime, multipletComplexRightDoublet,
        multipletRealSextetSix, multipletRealAdjointFifteen, multipletComplexTenBarTriplet,
        PatiSalamScalarMultiplet.realScalarCount,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar]
    · norm_num [multipletRealSymmetricTwentyPrime, multipletComplexRightDoublet,
        multipletRealSextetSix, multipletRealAdjointFifteen, multipletComplexTenBarTriplet,
        PatiSalamScalarMultiplet.realScalarCount,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar]

/-! ## Section 2: Exact 1-Loop Pati-Salam Gauge Beta Coefficients and Unification Lever Arm -/

/-- Multiplicity counts of scalar multiplets in a Pati-Salam `G_{422}` spectrum. -/
structure PatiSalamScalarSpectrum where
  realBidoubletCount : ℕ
  complexBidoubletCount : ℕ
  complexTenBarTripletCount : ℕ
  complexRightDoubletCount : ℕ
  realAdjointFifteenCount : ℕ
  realSextetSixCount : ℕ
  realSymmetricTwentyPrimeCount : ℕ

/-- Total real scalar degrees of freedom in a Pati-Salam scalar spectrum. -/
def PatiSalamScalarSpectrum.totalRealScalarCount (spectrum : PatiSalamScalarSpectrum) : ℚ :=
  (spectrum.realBidoubletCount : ℚ) * multipletRealBidoublet.realScalarCount +
  (spectrum.complexBidoubletCount : ℚ) * multipletComplexBidoublet.realScalarCount +
  (spectrum.complexTenBarTripletCount : ℚ) * multipletComplexTenBarTriplet.realScalarCount +
  (spectrum.complexRightDoubletCount : ℚ) * multipletComplexRightDoublet.realScalarCount +
  (spectrum.realAdjointFifteenCount : ℚ) * multipletRealAdjointFifteen.realScalarCount +
  (spectrum.realSextetSixCount : ℚ) * multipletRealSextetSix.realScalarCount +
  (spectrum.realSymmetricTwentyPrimeCount : ℚ) * multipletRealSymmetricTwentyPrime.realScalarCount

/-- Exact 1-loop `SU(4)_C` gauge beta coefficient `b_4` with gauge bosons (`C_2 = 4`),
    three chiral fermion generations `3 × ((4, 2, 1) ⊕ (\overline{4}, 1, 2))`, and scalars. -/
def PatiSalamScalarSpectrum.oneLoopBetaColor (spectrum : PatiSalamScalarSpectrum) : ℚ :=
  -(11 / 3 : ℚ) * 4 + (2 / 3 : ℚ) * (3 * 2 * (1 / 2 : ℚ) + 3 * 2 * (1 / 2 : ℚ)) +
  (spectrum.realBidoubletCount : ℚ) * multipletRealBidoublet.oneLoopColorBetaShift +
  (spectrum.complexBidoubletCount : ℚ) * multipletComplexBidoublet.oneLoopColorBetaShift +
  (spectrum.complexTenBarTripletCount : ℚ) * multipletComplexTenBarTriplet.oneLoopColorBetaShift +
  (spectrum.complexRightDoubletCount : ℚ) * multipletComplexRightDoublet.oneLoopColorBetaShift +
  (spectrum.realAdjointFifteenCount : ℚ) * multipletRealAdjointFifteen.oneLoopColorBetaShift +
  (spectrum.realSextetSixCount : ℚ) * multipletRealSextetSix.oneLoopColorBetaShift +
  (spectrum.realSymmetricTwentyPrimeCount : ℚ) *
    multipletRealSymmetricTwentyPrime.oneLoopColorBetaShift

/-- Exact 1-loop `SU(2)_L` gauge beta coefficient `b_{2L}` with gauge bosons (`C_2 = 2`),
    three chiral fermion generations `3 × (4, 2, 1)`, and scalars. -/
def PatiSalamScalarSpectrum.oneLoopBetaLeft (spectrum : PatiSalamScalarSpectrum) : ℚ :=
  -(11 / 3 : ℚ) * 2 + (2 / 3 : ℚ) * (3 * 4 * (1 / 2 : ℚ)) +
  (spectrum.realBidoubletCount : ℚ) * multipletRealBidoublet.oneLoopLeftBetaShift +
  (spectrum.complexBidoubletCount : ℚ) * multipletComplexBidoublet.oneLoopLeftBetaShift +
  (spectrum.complexTenBarTripletCount : ℚ) * multipletComplexTenBarTriplet.oneLoopLeftBetaShift +
  (spectrum.complexRightDoubletCount : ℚ) * multipletComplexRightDoublet.oneLoopLeftBetaShift +
  (spectrum.realAdjointFifteenCount : ℚ) * multipletRealAdjointFifteen.oneLoopLeftBetaShift +
  (spectrum.realSextetSixCount : ℚ) * multipletRealSextetSix.oneLoopLeftBetaShift +
  (spectrum.realSymmetricTwentyPrimeCount : ℚ) *
    multipletRealSymmetricTwentyPrime.oneLoopLeftBetaShift

/-- Exact 1-loop `SU(2)_R` gauge beta coefficient `b_{2R}` with gauge bosons (`C_2 = 2`),
    three chiral fermion generations `3 × (\overline{4}, 1, 2)`, and scalars. -/
def PatiSalamScalarSpectrum.oneLoopBetaRight (spectrum : PatiSalamScalarSpectrum) : ℚ :=
  -(11 / 3 : ℚ) * 2 + (2 / 3 : ℚ) * (3 * 4 * (1 / 2 : ℚ)) +
  (spectrum.realBidoubletCount : ℚ) * multipletRealBidoublet.oneLoopRightBetaShift +
  (spectrum.complexBidoubletCount : ℚ) * multipletComplexBidoublet.oneLoopRightBetaShift +
  (spectrum.complexTenBarTripletCount : ℚ) * multipletComplexTenBarTriplet.oneLoopRightBetaShift +
  (spectrum.complexRightDoubletCount : ℚ) * multipletComplexRightDoublet.oneLoopRightBetaShift +
  (spectrum.realAdjointFifteenCount : ℚ) * multipletRealAdjointFifteen.oneLoopRightBetaShift +
  (spectrum.realSextetSixCount : ℚ) * multipletRealSextetSix.oneLoopRightBetaShift +
  (spectrum.realSymmetricTwentyPrimeCount : ℚ) *
    multipletRealSymmetricTwentyPrime.oneLoopRightBetaShift

/-- Ordered 1-loop Pati-Salam gauge beta triplet `(b_4, b_{2L}, b_{2R})`. -/
def PatiSalamScalarSpectrum.oneLoopBetaTriple (spectrum : PatiSalamScalarSpectrum) : ℚ × ℚ × ℚ :=
  (spectrum.oneLoopBetaColor, spectrum.oneLoopBetaLeft, spectrum.oneLoopBetaRight)

/-- Zero-scalar Pati-Salam `G_{422}` reference spectrum (`N_S = 0`). -/
def spectrumZeroScalarPatiSalam : PatiSalamScalarSpectrum :=
  { realBidoubletCount := 0
    complexBidoubletCount := 0
    complexTenBarTripletCount := 0
    complexRightDoubletCount := 0
    realAdjointFifteenCount := 0
    realSextetSixCount := 0
    realSymmetricTwentyPrimeCount := 0 }

/-- Superseded `68`-scalar baseline `(\overline{10}, 1, 3)_C + (1, 2, 2)_C`. -/
def spectrumSupersededComplexBidoublet : PatiSalamScalarSpectrum :=
  { realBidoubletCount := 0
    complexBidoubletCount := 1
    complexTenBarTripletCount := 1
    complexRightDoubletCount := 0
    realAdjointFifteenCount := 0
    realSextetSixCount := 0
    realSymmetricTwentyPrimeCount := 0 }

/-- Superseded `64`-scalar real-bidoublet baseline `(\overline{10}, 1, 3)_C + (1, 2, 2)_R`. -/
def spectrumSupersededRealBidoublet : PatiSalamScalarSpectrum :=
  { realBidoubletCount := 1
    complexBidoubletCount := 0
    complexTenBarTripletCount := 1
    complexRightDoubletCount := 0
    realAdjointFifteenCount := 0
    realSextetSixCount := 0
    realSymmetricTwentyPrimeCount := 0 }

/-- Minimal `20`-scalar fundamental right-handed doublet spectrum `H_R + (1, 2, 2)_R` (`CAND_A1`). -/
def spectrumBareRightDoublet : PatiSalamScalarSpectrum :=
  { realBidoubletCount := 1
    complexBidoubletCount := 0
    complexTenBarTripletCount := 0
    complexRightDoubletCount := 1
    realAdjointFifteenCount := 0
    realSextetSixCount := 0
    realSymmetricTwentyPrimeCount := 0 }

/-- `40`-scalar `54_H` spectrum `H_R + (1, 2, 2)_R + (20', 1, 1)_R` (`CAND_A11`). -/
def spectrumRightDoubletWithTwentyPrime : PatiSalamScalarSpectrum :=
  { realBidoubletCount := 1
    complexBidoubletCount := 0
    complexTenBarTripletCount := 0
    complexRightDoubletCount := 1
    realAdjointFifteenCount := 0
    realSextetSixCount := 0
    realSymmetricTwentyPrimeCount := 1 }

/-- `46`-scalar spectrum `H_R + (1, 2, 2)_R + (20', 1, 1)_R + (6, 1, 1)_R` (`CAND_A12`). -/
def spectrumRightDoubletWithTwentyPrimeAndSextet : PatiSalamScalarSpectrum :=
  { realBidoubletCount := 1
    complexBidoubletCount := 0
    complexTenBarTripletCount := 0
    complexRightDoubletCount := 1
    realAdjointFifteenCount := 0
    realSextetSixCount := 1
    realSymmetricTwentyPrimeCount := 1 }

/-- `44`-scalar hybrid-orbifold spectrum `(1, 2, 2)_R + 2 × (20', 1, 1)_R` (`CAND_A14`). -/
def spectrumHybridOrbifoldDoubleTwentyPrime : PatiSalamScalarSpectrum :=
  { realBidoubletCount := 1
    complexBidoubletCount := 0
    complexTenBarTripletCount := 0
    complexRightDoubletCount := 0
    realAdjointFifteenCount := 0
    realSextetSixCount := 0
    realSymmetricTwentyPrimeCount := 2 }

/-- Exact 1-loop logarithmic unification span `ln(M_GUT / M_PS) = 2 π Δ α^{-1} / (b_{2L} - b_4)`
    required for `α_{2L}^{-1}` and `α_4^{-1}` to meet from initial gap `Δ α^{-1}` at `M_PS`. -/
def oneLoopUnificationLogarithmicSpan
    (couplingGapAtIntermediate betaLeft betaColor : ℝ) : ℝ :=
  2 * Real.pi * couplingGapAtIntermediate / (betaLeft - betaColor)

private theorem oneLoopUnificationLogarithmicSpan_matches_couplings
    (inverseAlphaLeft inverseAlphaColor betaLeft betaColor : ℝ)
    (hSlopeNonzero : betaLeft - betaColor ≠ 0) :
    let span :=
      oneLoopUnificationLogarithmicSpan (inverseAlphaLeft - inverseAlphaColor) betaLeft betaColor
    inverseAlphaLeft - (betaLeft / (2 * Real.pi)) * span =
      inverseAlphaColor - (betaColor / (2 * Real.pi)) * span := by
  intro span
  dsimp only [span, oneLoopUnificationLogarithmicSpan]
  have hPi : Real.pi ≠ 0 := Real.pi_ne_zero
  field_simp [hPi, hSlopeNonzero]
  ring

private theorem oneLoopUnificationLogarithmicSpan_strict_antitone_in_slope
    (couplingGap slopeSmall slopeLarge : ℝ)
    (hGapPositive : 0 < couplingGap)
    (hSmallPositive : 0 < slopeSmall)
    (hStrictOrder : slopeSmall < slopeLarge) :
    2 * Real.pi * couplingGap / slopeLarge < 2 * Real.pi * couplingGap / slopeSmall := by
  have hNumeratorPositive : 0 < 2 * Real.pi * couplingGap := by positivity
  exact div_lt_div_of_pos_left hNumeratorPositive hSmallPositive hStrictOrder

/--
Headline Theorem 2: Exact 1-loop Pati-Salam `(b_4, b_{2L}, b_{2R})` beta shift from the real
symmetric `20'`-plet versus `(\overline{10}, 1, 3)_C` and bare `H_R`.

Scope: Derives from the general 1-loop Pati-Salam gauge-fermion-scalar beta function the exact
rational triplets `(b_4, b_{2L}, b_{2R})` for zero-scalar Pati-Salam (`(-32/3, -10/3, -10/3)`),
the superseded `68`-scalar baseline (`(-23/3, -3, 11/3)`), the `64`-scalar real-bidoublet
baseline (`(-23/3, -19/6, 7/2)`), bare `H_R` (`(-31/3, -19/6, -5/2)`), `CAND_A11`
(`(-9, -19/6, -5/2)`), `CAND_A12` (`(-53/6, -19/6, -5/2)`), and `CAND_A14` (`(-8, -19/6, -19/6)`),
proving strict `SU(4)_C` slowdown `b_4(CAND_A14) > b_4(CAND_A12) > b_4(bare H_R)`, exact
1-loop unification lever-arm expansion `ln(M_GUT / M_PS)` by `43 / 29` (`CAND_A14`) and
`43 / 34` (`CAND_A12`), asymptotic freedom in all three factors on `CAND_A14` (versus loss of
`SU(2)_R` asymptotic freedom `b_{2R} = 11/3 > 0` in the `68`-scalar baseline), and exact
left-right symmetry `b_{2L} = b_{2R} = -19/6` on `CAND_A14`.

Does not prove: Two-loop Machacek-Vaughn matrix contributions, running Yukawa feedback, or
numerical 2-loop `(M_PS, M_GUT, τ_p)` extraction.
-/
theorem thm_patisalam_one_loop_beta_shift_20prime_vs_10bar :
    -- (1) Exact scalar counts and rational 1-loop beta triplets (b_4, b_2L, b_2R)
    ((spectrumZeroScalarPatiSalam.totalRealScalarCount = 0 ∧
      spectrumZeroScalarPatiSalam.oneLoopBetaTriple = (-32 / 3, -10 / 3, -10 / 3)) ∧
     (spectrumSupersededComplexBidoublet.totalRealScalarCount = 68 ∧
      spectrumSupersededComplexBidoublet.oneLoopBetaTriple = (-23 / 3, -3, 11 / 3)) ∧
     (spectrumSupersededRealBidoublet.totalRealScalarCount = 64 ∧
      spectrumSupersededRealBidoublet.oneLoopBetaTriple = (-23 / 3, -19 / 6, 7 / 2)) ∧
     (spectrumBareRightDoublet.totalRealScalarCount = 20 ∧
      spectrumBareRightDoublet.oneLoopBetaTriple = (-31 / 3, -19 / 6, -5 / 2)) ∧
     (spectrumRightDoubletWithTwentyPrime.totalRealScalarCount = 40 ∧
      spectrumRightDoubletWithTwentyPrime.oneLoopBetaTriple = (-9, -19 / 6, -5 / 2)) ∧
     (spectrumRightDoubletWithTwentyPrimeAndSextet.totalRealScalarCount = 46 ∧
      spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaTriple = (-53 / 6, -19 / 6, -5 / 2)) ∧
     (spectrumHybridOrbifoldDoubleTwentyPrime.totalRealScalarCount = 44 ∧
      spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaTriple = (-8, -19 / 6, -19 / 6))) ∧
    -- (2) Strict SU(4)_C slowdown, exact L-R symmetry, and 3-factor asymptotic freedom on CAND_A14
    ((spectrumBareRightDoublet.oneLoopBetaColor <
        spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaColor ∧
      spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaColor <
        spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaColor ∧
      spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaColor -
        spectrumBareRightDoublet.oneLoopBetaColor = 7 / 3) ∧
     (spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaLeft =
        spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaRight ∧
      spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaColor < 0 ∧
      spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaLeft < 0 ∧
      spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaRight < 0) ∧
     (0 < spectrumSupersededComplexBidoublet.oneLoopBetaRight ∧
      spectrumSupersededComplexBidoublet.oneLoopBetaRight -
        spectrumSupersededComplexBidoublet.oneLoopBetaLeft = 20 / 3) ∧
     (spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaLeft -
        spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaColor = 29 / 6 ∧
      spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaLeft -
        spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaColor = 17 / 3 ∧
      spectrumBareRightDoublet.oneLoopBetaLeft -
        spectrumBareRightDoublet.oneLoopBetaColor = 43 / 6)) ∧
    -- (3) Exact 1-loop unification matching and lever-arm expansion ratios (43/29 and 43/34)
    ((∀ inverseAlphaLeft inverseAlphaColor betaLeft betaColor : ℝ,
        betaLeft - betaColor ≠ 0 →
        let span :=
          oneLoopUnificationLogarithmicSpan
            (inverseAlphaLeft - inverseAlphaColor) betaLeft betaColor
        inverseAlphaLeft - (betaLeft / (2 * Real.pi)) * span =
          inverseAlphaColor - (betaColor / (2 * Real.pi)) * span) ∧
     (∀ couplingGap : ℝ, 0 < couplingGap →
        oneLoopUnificationLogarithmicSpan couplingGap
            (spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaLeft : ℝ)
            (spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaColor : ℝ) =
          (43 / 29 : ℝ) *
            oneLoopUnificationLogarithmicSpan couplingGap
              (spectrumBareRightDoublet.oneLoopBetaLeft : ℝ)
              (spectrumBareRightDoublet.oneLoopBetaColor : ℝ) ∧
        oneLoopUnificationLogarithmicSpan couplingGap
            (spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaLeft : ℝ)
            (spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaColor : ℝ) =
          (43 / 34 : ℝ) *
            oneLoopUnificationLogarithmicSpan couplingGap
              (spectrumBareRightDoublet.oneLoopBetaLeft : ℝ)
              (spectrumBareRightDoublet.oneLoopBetaColor : ℝ) ∧
        oneLoopUnificationLogarithmicSpan couplingGap
            (spectrumBareRightDoublet.oneLoopBetaLeft : ℝ)
            (spectrumBareRightDoublet.oneLoopBetaColor : ℝ) <
          oneLoopUnificationLogarithmicSpan couplingGap
            (spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaLeft : ℝ)
            (spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaColor : ℝ) ∧
        oneLoopUnificationLogarithmicSpan couplingGap
            (spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaLeft : ℝ)
            (spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaColor : ℝ) <
          oneLoopUnificationLogarithmicSpan couplingGap
            (spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaLeft : ℝ)
            (spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaColor : ℝ))) := by
  have hZero :
      spectrumZeroScalarPatiSalam.totalRealScalarCount = 0 ∧
      spectrumZeroScalarPatiSalam.oneLoopBetaTriple = (-32 / 3, -10 / 3, -10 / 3) := by
    norm_num [spectrumZeroScalarPatiSalam,
      PatiSalamScalarSpectrum.totalRealScalarCount,
      PatiSalamScalarSpectrum.oneLoopBetaTriple,
      PatiSalamScalarSpectrum.oneLoopBetaColor,
      PatiSalamScalarSpectrum.oneLoopBetaLeft,
      PatiSalamScalarSpectrum.oneLoopBetaRight]
  have hSupersededComplex :
      spectrumSupersededComplexBidoublet.totalRealScalarCount = 68 ∧
      spectrumSupersededComplexBidoublet.oneLoopBetaTriple = (-23 / 3, -3, 11 / 3) := by
    norm_num [spectrumSupersededComplexBidoublet,
      PatiSalamScalarSpectrum.totalRealScalarCount,
      PatiSalamScalarSpectrum.oneLoopBetaTriple,
      PatiSalamScalarSpectrum.oneLoopBetaColor,
      PatiSalamScalarSpectrum.oneLoopBetaLeft,
      PatiSalamScalarSpectrum.oneLoopBetaRight,
      multipletComplexBidoublet, multipletComplexTenBarTriplet,
      PatiSalamScalarMultiplet.realScalarCount,
      PatiSalamScalarMultiplet.oneLoopColorBetaShift,
      PatiSalamScalarMultiplet.oneLoopLeftBetaShift,
      PatiSalamScalarMultiplet.oneLoopRightBetaShift,
      PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
      PatiSalamScalarMultiplet.effectiveLeftDynkinIndex,
      PatiSalamScalarMultiplet.effectiveRightDynkinIndex]
  have hSupersededReal :
      spectrumSupersededRealBidoublet.totalRealScalarCount = 64 ∧
      spectrumSupersededRealBidoublet.oneLoopBetaTriple = (-23 / 3, -19 / 6, 7 / 2) := by
    norm_num [spectrumSupersededRealBidoublet,
      PatiSalamScalarSpectrum.totalRealScalarCount,
      PatiSalamScalarSpectrum.oneLoopBetaTriple,
      PatiSalamScalarSpectrum.oneLoopBetaColor,
      PatiSalamScalarSpectrum.oneLoopBetaLeft,
      PatiSalamScalarSpectrum.oneLoopBetaRight,
      multipletRealBidoublet, multipletComplexTenBarTriplet,
      PatiSalamScalarMultiplet.realScalarCount,
      PatiSalamScalarMultiplet.oneLoopColorBetaShift,
      PatiSalamScalarMultiplet.oneLoopLeftBetaShift,
      PatiSalamScalarMultiplet.oneLoopRightBetaShift,
      PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
      PatiSalamScalarMultiplet.effectiveLeftDynkinIndex,
      PatiSalamScalarMultiplet.effectiveRightDynkinIndex]
  have hBareDoublet :
      spectrumBareRightDoublet.totalRealScalarCount = 20 ∧
      spectrumBareRightDoublet.oneLoopBetaTriple = (-31 / 3, -19 / 6, -5 / 2) := by
    norm_num [spectrumBareRightDoublet,
      PatiSalamScalarSpectrum.totalRealScalarCount,
      PatiSalamScalarSpectrum.oneLoopBetaTriple,
      PatiSalamScalarSpectrum.oneLoopBetaColor,
      PatiSalamScalarSpectrum.oneLoopBetaLeft,
      PatiSalamScalarSpectrum.oneLoopBetaRight,
      multipletRealBidoublet, multipletComplexRightDoublet,
      PatiSalamScalarMultiplet.realScalarCount,
      PatiSalamScalarMultiplet.oneLoopColorBetaShift,
      PatiSalamScalarMultiplet.oneLoopLeftBetaShift,
      PatiSalamScalarMultiplet.oneLoopRightBetaShift,
      PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
      PatiSalamScalarMultiplet.effectiveLeftDynkinIndex,
      PatiSalamScalarMultiplet.effectiveRightDynkinIndex]
  have hCandidateEleven :
      spectrumRightDoubletWithTwentyPrime.totalRealScalarCount = 40 ∧
      spectrumRightDoubletWithTwentyPrime.oneLoopBetaTriple = (-9, -19 / 6, -5 / 2) := by
    norm_num [spectrumRightDoubletWithTwentyPrime,
      PatiSalamScalarSpectrum.totalRealScalarCount,
      PatiSalamScalarSpectrum.oneLoopBetaTriple,
      PatiSalamScalarSpectrum.oneLoopBetaColor,
      PatiSalamScalarSpectrum.oneLoopBetaLeft,
      PatiSalamScalarSpectrum.oneLoopBetaRight,
      multipletRealBidoublet, multipletComplexRightDoublet, multipletRealSymmetricTwentyPrime,
      PatiSalamScalarMultiplet.realScalarCount,
      PatiSalamScalarMultiplet.oneLoopColorBetaShift,
      PatiSalamScalarMultiplet.oneLoopLeftBetaShift,
      PatiSalamScalarMultiplet.oneLoopRightBetaShift,
      PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
      PatiSalamScalarMultiplet.effectiveLeftDynkinIndex,
      PatiSalamScalarMultiplet.effectiveRightDynkinIndex]
  have hCandidateTwelve :
      spectrumRightDoubletWithTwentyPrimeAndSextet.totalRealScalarCount = 46 ∧
      spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaTriple = (-53 / 6, -19 / 6, -5 / 2) := by
    norm_num [spectrumRightDoubletWithTwentyPrimeAndSextet,
      PatiSalamScalarSpectrum.totalRealScalarCount,
      PatiSalamScalarSpectrum.oneLoopBetaTriple,
      PatiSalamScalarSpectrum.oneLoopBetaColor,
      PatiSalamScalarSpectrum.oneLoopBetaLeft,
      PatiSalamScalarSpectrum.oneLoopBetaRight,
      multipletRealBidoublet, multipletComplexRightDoublet,
      multipletRealSextetSix, multipletRealSymmetricTwentyPrime,
      PatiSalamScalarMultiplet.realScalarCount,
      PatiSalamScalarMultiplet.oneLoopColorBetaShift,
      PatiSalamScalarMultiplet.oneLoopLeftBetaShift,
      PatiSalamScalarMultiplet.oneLoopRightBetaShift,
      PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
      PatiSalamScalarMultiplet.effectiveLeftDynkinIndex,
      PatiSalamScalarMultiplet.effectiveRightDynkinIndex]
  have hCandidateFourteen :
      spectrumHybridOrbifoldDoubleTwentyPrime.totalRealScalarCount = 44 ∧
      spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaTriple = (-8, -19 / 6, -19 / 6) := by
    norm_num [spectrumHybridOrbifoldDoubleTwentyPrime,
      PatiSalamScalarSpectrum.totalRealScalarCount,
      PatiSalamScalarSpectrum.oneLoopBetaTriple,
      PatiSalamScalarSpectrum.oneLoopBetaColor,
      PatiSalamScalarSpectrum.oneLoopBetaLeft,
      PatiSalamScalarSpectrum.oneLoopBetaRight,
      multipletRealBidoublet, multipletRealSymmetricTwentyPrime,
      PatiSalamScalarMultiplet.realScalarCount,
      PatiSalamScalarMultiplet.oneLoopColorBetaShift,
      PatiSalamScalarMultiplet.oneLoopLeftBetaShift,
      PatiSalamScalarMultiplet.oneLoopRightBetaShift,
      PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
      PatiSalamScalarMultiplet.effectiveLeftDynkinIndex,
      PatiSalamScalarMultiplet.effectiveRightDynkinIndex]
  have hBareColor : spectrumBareRightDoublet.oneLoopBetaColor = -31 / 3 :=
    congrArg Prod.fst hBareDoublet.2
  have hBareLeft : spectrumBareRightDoublet.oneLoopBetaLeft = -19 / 6 :=
    congrArg (fun triple => triple.2.1) hBareDoublet.2
  have hTwelveColor : spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaColor = -53 / 6 :=
    congrArg Prod.fst hCandidateTwelve.2
  have hTwelveLeft : spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaLeft = -19 / 6 :=
    congrArg (fun triple => triple.2.1) hCandidateTwelve.2
  have hFourteenColor : spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaColor = -8 :=
    congrArg Prod.fst hCandidateFourteen.2
  have hFourteenLeft : spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaLeft = -19 / 6 :=
    congrArg (fun triple => triple.2.1) hCandidateFourteen.2
  have hFourteenRight : spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaRight = -19 / 6 :=
    congrArg (fun triple => triple.2.2) hCandidateFourteen.2
  have hSupersededLeft : spectrumSupersededComplexBidoublet.oneLoopBetaLeft = -3 :=
    congrArg (fun triple => triple.2.1) hSupersededComplex.2
  have hSupersededRight : spectrumSupersededComplexBidoublet.oneLoopBetaRight = 11 / 3 :=
    congrArg (fun triple => triple.2.2) hSupersededComplex.2
  refine ⟨⟨hZero, hSupersededComplex, hSupersededReal, hBareDoublet,
      hCandidateEleven, hCandidateTwelve, hCandidateFourteen⟩, ?_, ?_⟩
  · refine ⟨⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_⟩, ⟨?_, ?_, ?_⟩⟩
    · rw [hBareColor, hTwelveColor]; norm_num
    · rw [hTwelveColor, hFourteenColor]; norm_num
    · rw [hFourteenColor, hBareColor]; norm_num
    · rw [hFourteenLeft, hFourteenRight]
    · rw [hFourteenColor]; norm_num
    · rw [hFourteenLeft]; norm_num
    · rw [hFourteenRight]; norm_num
    · rw [hSupersededRight]; norm_num
    · rw [hSupersededRight, hSupersededLeft]; norm_num
    · rw [hFourteenLeft, hFourteenColor]; norm_num
    · rw [hTwelveLeft, hTwelveColor]; norm_num
    · rw [hBareLeft, hBareColor]; norm_num
  · refine ⟨fun inverseAlphaLeft inverseAlphaColor betaLeft betaColor hSlope =>
        oneLoopUnificationLogarithmicSpan_matches_couplings
          inverseAlphaLeft inverseAlphaColor betaLeft betaColor hSlope,
      ?_⟩
    intro couplingGap hGapPositive
    rw [hBareColor, hBareLeft, hTwelveColor, hTwelveLeft, hFourteenColor, hFourteenLeft]
    push_cast
    unfold oneLoopUnificationLogarithmicSpan
    refine ⟨?_, ?_, ?_, ?_⟩
    · ring
    · ring
    · have hRewriteOne : (-19 / 6 : ℝ) - -31 / 3 = 43 / 6 := by norm_num
      have hRewriteTwo : (-19 / 6 : ℝ) - -53 / 6 = 17 / 3 := by norm_num
      rw [hRewriteOne, hRewriteTwo]
      exact oneLoopUnificationLogarithmicSpan_strict_antitone_in_slope
        couplingGap (17 / 3) (43 / 6) hGapPositive (by norm_num) (by norm_num)
    · have hRewriteOne : (-19 / 6 : ℝ) - -53 / 6 = 17 / 3 := by norm_num
      have hRewriteTwo : (-19 / 6 : ℝ) - -8 = 29 / 6 := by norm_num
      rw [hRewriteOne, hRewriteTwo]
      exact oneLoopUnificationLogarithmicSpan_strict_antitone_in_slope
        couplingGap (29 / 6) (17 / 3) hGapPositive (by norm_num) (by norm_num)

/-! ## Section 3: Holographic Gauge-Higgs Unification Unitarity Bound and `MCHM_5` Minimum -/

/-- Exact holographic ultraviolet-brane gauge kinetic term `r_UV = 1 / g_2^2 - (k L) / g_*^2`. -/
def ultravioletBraneKineticTerm (weakCoupling bulkCoupling warpLogarithm : ℝ) : ℝ :=
  1 / weakCoupling ^ 2 - warpLogarithm / bulkCoupling ^ 2

/-- Exact warped `AdS_5` Goldstone decay constant `f = 2 M_IR / g_*`. -/
def holographicDecayConstant (infraredScale bulkCoupling : ℝ) : ℝ :=
  2 * infraredScale / bulkCoupling

/-- Exact electroweak misalignment parameter `ξ = (v / f)^2`. -/
def electroweakMisalignment (electroweakExpectationValue decayConstant : ℝ) : ℝ :=
  (electroweakExpectationValue / decayConstant) ^ 2

/-- Exact `MCHM_5` 1-loop top-sector form-factor polynomial coefficients `(F_1, F_2)` in terms of
    warped transfer entries and infrared-brane mixing masses `(M_1, M_4)` (`SO(5)` singlet and
    fourplet). -/
def topFormFactorPolynomialPair
    (transferQuarkPlusPlus transferQuarkMinusPlus transferQuarkPlusMinus transferQuarkMinusMinus
      transferQuarkWronskian
      transferUpPlusPlus transferUpMinusPlus transferUpPlusMinus transferUpMinusMinus
      transferUpWronskian
      mixingMassSinglet mixingMassFourplet : ℝ) : ℝ × ℝ :=
  let denominatorSinglet :=
    transferQuarkPlusPlus * transferUpPlusPlus +
      mixingMassSinglet ^ 2 * transferQuarkMinusPlus * transferUpMinusPlus
  let denominatorFourplet :=
    transferQuarkPlusPlus * transferUpPlusPlus +
      mixingMassFourplet ^ 2 * transferQuarkMinusPlus * transferUpMinusPlus
  let denominatorProduct := denominatorSinglet * denominatorFourplet
  let kineticQuarkFourplet :=
    (transferQuarkPlusMinus * transferUpPlusPlus +
      mixingMassFourplet ^ 2 * transferQuarkMinusMinus * transferUpMinusPlus) /
      denominatorFourplet
  let kineticUpSinglet :=
    (transferUpPlusMinus * transferQuarkPlusPlus +
      mixingMassSinglet ^ 2 * transferUpMinusMinus * transferQuarkMinusPlus) /
      denominatorSinglet
  let massSquaredDifference := mixingMassSinglet ^ 2 - mixingMassFourplet ^ 2
  let splittingQuark :=
    (massSquaredDifference * transferQuarkWronskian * transferUpMinusPlus * transferUpPlusPlus) /
      denominatorProduct
  let splittingUp :=
    (massSquaredDifference * transferUpWronskian * transferQuarkMinusPlus * transferQuarkPlusPlus) /
      denominatorProduct
  let yukawaMixing :=
    ((mixingMassSinglet - mixingMassFourplet) *
      (transferQuarkPlusPlus * transferUpPlusPlus -
        mixingMassSinglet * mixingMassFourplet * transferQuarkMinusPlus * transferUpMinusPlus) *
      Real.sqrt (transferQuarkWronskian * transferUpWronskian)) /
      denominatorProduct
  let zeroPointDeterminant := kineticQuarkFourplet * kineticUpSinglet
  let firstCoefficient :=
    ((1 / 2 : ℝ) * splittingQuark * kineticUpSinglet -
      kineticQuarkFourplet * splittingUp +
      (1 / 2 : ℝ) * yukawaMixing ^ 2) / zeroPointDeterminant
  let secondCoefficient :=
    (-(1 / 2 : ℝ) * splittingQuark * splittingUp -
      (1 / 2 : ℝ) * yukawaMixing ^ 2) / zeroPointDeterminant
  (firstCoefficient, secondCoefficient)

/-- Exact `MCHM_5` 1-loop Coleman-Weinberg potential in `s = sin^2(h / f)`:
    `V_poly(s) = α s + β s^2`. -/
def minimalCompositeHiggsPolynomial
    (linearCoefficient quarticCoefficient sineSquared : ℝ) : ℝ :=
  linearCoefficient * sineSquared + quarticCoefficient * sineSquared ^ 2

/-- Exact `MCHM_5` 1-loop Coleman-Weinberg Higgs potential
    `V(h) = α sin^2(h / f) + β sin^4(h / f)`. -/
def minimalCompositeHiggsPotential
    (linearCoefficient quarticCoefficient decayConstant higgsField : ℝ) : ℝ :=
  minimalCompositeHiggsPolynomial linearCoefficient quarticCoefficient
    (Real.sin (higgsField / decayConstant) ^ 2)

/-- Exact first derivative `V'(h)` of the `MCHM_5` 1-loop Coleman-Weinberg Higgs potential. -/
def minimalCompositeHiggsFirstDerivative
    (linearCoefficient quarticCoefficient decayConstant higgsField : ℝ) : ℝ :=
  (linearCoefficient + 2 * quarticCoefficient * Real.sin (higgsField / decayConstant) ^ 2) *
    (2 * Real.sin (higgsField / decayConstant) *
      Real.cos (higgsField / decayConstant) / decayConstant)

/-- Exact second derivative `V''(h)` of the `MCHM_5` 1-loop Coleman-Weinberg Higgs potential. -/
def minimalCompositeHiggsSecondDerivative
    (linearCoefficient quarticCoefficient decayConstant higgsField : ℝ) : ℝ :=
  (2 * quarticCoefficient) *
      (2 * Real.sin (higgsField / decayConstant) *
        Real.cos (higgsField / decayConstant) / decayConstant) ^ 2 +
    (linearCoefficient + 2 * quarticCoefficient * Real.sin (higgsField / decayConstant) ^ 2) *
      (2 * (Real.cos (higgsField / decayConstant) ^ 2 -
        Real.sin (higgsField / decayConstant) ^ 2) / decayConstant ^ 2)

/-- Exact interior stationary sine-squared coordinate `s_* = -α / (2 β)`. -/
def minimalCompositeHiggsStationarySquare (linearCoefficient quarticCoefficient : ℝ) : ℝ :=
  -linearCoefficient / (2 * quarticCoefficient)

private theorem ultravioletBraneKineticTerm_nonnegative_equivalence_square
    (weakCoupling bulkCoupling warpLogarithm : ℝ)
    (hWeakPositive : 0 < weakCoupling)
    (hBulkPositive : 0 < bulkCoupling) :
    0 ≤ ultravioletBraneKineticTerm weakCoupling bulkCoupling warpLogarithm ↔
      weakCoupling ^ 2 * warpLogarithm ≤ bulkCoupling ^ 2 := by
  unfold ultravioletBraneKineticTerm
  have hWeakSquarePositive : 0 < weakCoupling ^ 2 := by positivity
  have hBulkSquarePositive : 0 < bulkCoupling ^ 2 := by positivity
  have hProductPositive : 0 < weakCoupling ^ 2 * bulkCoupling ^ 2 := by positivity
  have hIdentity :
      1 / weakCoupling ^ 2 - warpLogarithm / bulkCoupling ^ 2 =
        (bulkCoupling ^ 2 - weakCoupling ^ 2 * warpLogarithm) /
          (weakCoupling ^ 2 * bulkCoupling ^ 2) := by
    field_simp [ne_of_gt hWeakPositive, ne_of_gt hBulkPositive]
  rw [hIdentity, div_nonneg_iff]
  constructor
  · intro hCases
    rcases hCases with ⟨hNumerator, _⟩ | ⟨_, hDenominator⟩
    · linarith
    · linarith
  · intro hBound
    left
    exact ⟨by linarith, le_of_lt hProductPositive⟩

private theorem ultravioletBraneKineticTerm_nonnegative_equivalence_square_root
    (weakCoupling bulkCoupling warpLogarithm : ℝ)
    (hWeakPositive : 0 < weakCoupling)
    (hBulkPositive : 0 < bulkCoupling)
    (hWarpPositive : 0 < warpLogarithm) :
    0 ≤ ultravioletBraneKineticTerm weakCoupling bulkCoupling warpLogarithm ↔
      weakCoupling * Real.sqrt warpLogarithm ≤ bulkCoupling := by
  rw [ultravioletBraneKineticTerm_nonnegative_equivalence_square weakCoupling bulkCoupling warpLogarithm
    hWeakPositive hBulkPositive]
  have hRightSquare :
      (weakCoupling * Real.sqrt warpLogarithm) ^ 2 = weakCoupling ^ 2 * warpLogarithm := by
    rw [mul_pow, Real.sq_sqrt (le_of_lt hWarpPositive)]
  have hProductNonnegative : 0 ≤ weakCoupling * Real.sqrt warpLogarithm := by positivity
  constructor
  · intro hSquareBound
    have hPower : (weakCoupling * Real.sqrt warpLogarithm) ^ 2 ≤ bulkCoupling ^ 2 := by
      linarith
    nlinarith
  · intro hLinearBound
    have hPower : (weakCoupling * Real.sqrt warpLogarithm) ^ 2 ≤ bulkCoupling ^ 2 := by
      nlinarith
    linarith

private theorem ultravioletBraneKineticTerm_zero_equivalence_square_root
    (weakCoupling bulkCoupling warpLogarithm : ℝ)
    (hWeakPositive : 0 < weakCoupling)
    (hBulkPositive : 0 < bulkCoupling)
    (hWarpPositive : 0 < warpLogarithm) :
    ultravioletBraneKineticTerm weakCoupling bulkCoupling warpLogarithm = 0 ↔
      bulkCoupling = weakCoupling * Real.sqrt warpLogarithm := by
  unfold ultravioletBraneKineticTerm
  have hRightSquare :
      (weakCoupling * Real.sqrt warpLogarithm) ^ 2 = weakCoupling ^ 2 * warpLogarithm := by
    rw [mul_pow, Real.sq_sqrt (le_of_lt hWarpPositive)]
  have hIdentity :
      1 / weakCoupling ^ 2 - warpLogarithm / bulkCoupling ^ 2 =
        (bulkCoupling ^ 2 - weakCoupling ^ 2 * warpLogarithm) /
          (weakCoupling ^ 2 * bulkCoupling ^ 2) := by
    field_simp [ne_of_gt hWeakPositive, ne_of_gt hBulkPositive]
  rw [hIdentity, div_eq_zero_iff]
  have hDenominatorNonzero : weakCoupling ^ 2 * bulkCoupling ^ 2 ≠ 0 := by positivity
  simp only [hDenominatorNonzero, or_false]
  constructor
  · intro hDifferenceZero
    have hSquareEqual : bulkCoupling ^ 2 = (weakCoupling * Real.sqrt warpLogarithm) ^ 2 := by
      linarith
    have hProductPositive : 0 < weakCoupling * Real.sqrt warpLogarithm := by positivity
    nlinarith
  · intro hEqual
    rw [hEqual, hRightSquare]
    ring

private theorem ultravioletBraneKineticTerm_bounds_decay_and_misalignment
    (weakCoupling bulkCoupling warpLogarithm infraredScale electroweakExpectationValue : ℝ)
    (hWeakPositive : 0 < weakCoupling)
    (hBulkPositive : 0 < bulkCoupling)
    (hWarpPositive : 0 < warpLogarithm)
    (hInfraredPositive : 0 < infraredScale)
    (hExpectationPositive : 0 < electroweakExpectationValue)
    (hGhostFree : 0 ≤ ultravioletBraneKineticTerm weakCoupling bulkCoupling warpLogarithm) :
    holographicDecayConstant infraredScale bulkCoupling ≤
      holographicDecayConstant infraredScale (weakCoupling * Real.sqrt warpLogarithm) ∧
    weakCoupling ^ 2 * warpLogarithm * electroweakExpectationValue ^ 2 /
        (4 * infraredScale ^ 2) ≤
      electroweakMisalignment electroweakExpectationValue
        (holographicDecayConstant infraredScale bulkCoupling) := by
  have hLinearBound : weakCoupling * Real.sqrt warpLogarithm ≤ bulkCoupling :=
    (ultravioletBraneKineticTerm_nonnegative_equivalence_square_root
      weakCoupling bulkCoupling warpLogarithm hWeakPositive hBulkPositive hWarpPositive).1 hGhostFree
  have hSquareBound : weakCoupling ^ 2 * warpLogarithm ≤ bulkCoupling ^ 2 :=
    (ultravioletBraneKineticTerm_nonnegative_equivalence_square
      weakCoupling bulkCoupling warpLogarithm hWeakPositive hBulkPositive).1 hGhostFree
  constructor
  · unfold holographicDecayConstant
    have hMatchedPositive : 0 < weakCoupling * Real.sqrt warpLogarithm := by positivity
    have hNumeratorNonnegative : 0 ≤ 2 * infraredScale := by positivity
    exact div_le_div_of_nonneg_left hNumeratorNonnegative hMatchedPositive hLinearBound
  · unfold electroweakMisalignment holographicDecayConstant
    have hIdentity :
        (electroweakExpectationValue / (2 * infraredScale / bulkCoupling)) ^ 2 =
          bulkCoupling ^ 2 * electroweakExpectationValue ^ 2 / (4 * infraredScale ^ 2) := by
      field_simp [ne_of_gt hBulkPositive, ne_of_gt hInfraredPositive]
      ring
    rw [hIdentity]
    have hDenominatorPositive : 0 < 4 * infraredScale ^ 2 := by positivity
    have hExpectationSquareNonnegative : 0 ≤ electroweakExpectationValue ^ 2 := by positivity
    exact div_le_div_of_nonneg_right
      (mul_le_mul_of_nonneg_right hSquareBound hExpectationSquareNonnegative)
      (le_of_lt hDenominatorPositive)

private theorem topFormFactorPolynomialPair_vanishes_at_equal_masses
    (transferQuarkPlusPlus transferQuarkMinusPlus transferQuarkPlusMinus transferQuarkMinusMinus
      transferQuarkWronskian
      transferUpPlusPlus transferUpMinusPlus transferUpPlusMinus transferUpMinusMinus
      transferUpWronskian
      commonMixingMass : ℝ) :
    topFormFactorPolynomialPair
      transferQuarkPlusPlus transferQuarkMinusPlus transferQuarkPlusMinus transferQuarkMinusMinus
      transferQuarkWronskian
      transferUpPlusPlus transferUpMinusPlus transferUpPlusMinus transferUpMinusMinus
      transferUpWronskian
      commonMixingMass commonMixingMass = (0, 0) := by
  unfold topFormFactorPolynomialPair
  simp only [sub_self, zero_mul, zero_div, ne_eq, OfNat.ofNat_ne_zero, not_false_eq_true,
    zero_pow, mul_zero, add_zero]

private theorem hasDerivativeAt_sine_over_decayConstant
    (decayConstant higgsField : ℝ) :
    HasDerivAt (fun value => Real.sin (value / decayConstant))
      (Real.cos (higgsField / decayConstant) / decayConstant) higgsField := by
  have hQuotient : HasDerivAt (fun value => value / decayConstant) (1 / decayConstant) higgsField :=
    (hasDerivAt_id higgsField).div_const decayConstant
  exact hQuotient.sin.congr_deriv (by ring)

private theorem hasDerivativeAt_cosine_over_decayConstant
    (decayConstant higgsField : ℝ) :
    HasDerivAt (fun value => Real.cos (value / decayConstant))
      (-(Real.sin (higgsField / decayConstant) / decayConstant)) higgsField := by
  have hQuotient : HasDerivAt (fun value => value / decayConstant) (1 / decayConstant) higgsField :=
    (hasDerivAt_id higgsField).div_const decayConstant
  exact hQuotient.cos.congr_deriv (by ring)

private theorem hasDerivativeAt_sine_squared_over_decayConstant
    (decayConstant higgsField : ℝ) :
    HasDerivAt (fun value => Real.sin (value / decayConstant) ^ 2)
      (2 * Real.sin (higgsField / decayConstant) *
        Real.cos (higgsField / decayConstant) / decayConstant) higgsField := by
  have hSine := hasDerivativeAt_sine_over_decayConstant decayConstant higgsField
  have hPower := hSine.pow 2
  exact hPower.congr_deriv (by ring)

private theorem hasDerivativeAt_minimalCompositeHiggsPotential
    (linearCoefficient quarticCoefficient decayConstant higgsField : ℝ) :
    HasDerivAt
      (minimalCompositeHiggsPotential linearCoefficient quarticCoefficient decayConstant)
      (minimalCompositeHiggsFirstDerivative
        linearCoefficient quarticCoefficient decayConstant higgsField)
      higgsField := by
  have hSineSquare :=
    hasDerivativeAt_sine_squared_over_decayConstant decayConstant higgsField
  have hTermOne := hSineSquare.const_mul linearCoefficient
  have hTermTwo := (hSineSquare.pow 2).const_mul quarticCoefficient
  have hSum :
      HasDerivAt
        (fun value =>
          linearCoefficient * Real.sin (value / decayConstant) ^ 2 +
            quarticCoefficient * (Real.sin (value / decayConstant) ^ 2) ^ 2)
        (linearCoefficient *
            (2 * Real.sin (higgsField / decayConstant) *
              Real.cos (higgsField / decayConstant) / decayConstant) +
          quarticCoefficient *
            (2 * (Real.sin (higgsField / decayConstant) ^ 2) ^ (2 - 1) *
              (2 * Real.sin (higgsField / decayConstant) *
                Real.cos (higgsField / decayConstant) / decayConstant)))
        higgsField :=
    hTermOne.add hTermTwo
  have hFunctionEqual :
      (fun value =>
        linearCoefficient * Real.sin (value / decayConstant) ^ 2 +
          quarticCoefficient * (Real.sin (value / decayConstant) ^ 2) ^ 2) =
      minimalCompositeHiggsPotential linearCoefficient quarticCoefficient decayConstant := by
    funext value
    rfl
  rw [hFunctionEqual] at hSum
  refine hSum.congr_deriv ?_
  unfold minimalCompositeHiggsFirstDerivative
  ring

private theorem hasDerivativeAt_minimalCompositeHiggsFirstDerivative
    (linearCoefficient quarticCoefficient decayConstant higgsField : ℝ)
    (hDecayNonzero : decayConstant ≠ 0) :
    HasDerivAt
      (minimalCompositeHiggsFirstDerivative linearCoefficient quarticCoefficient decayConstant)
      (minimalCompositeHiggsSecondDerivative
        linearCoefficient quarticCoefficient decayConstant higgsField)
      higgsField := by
  have hSine := hasDerivativeAt_sine_over_decayConstant decayConstant higgsField
  have hCosine := hasDerivativeAt_cosine_over_decayConstant decayConstant higgsField
  have hSineSquare :=
    hasDerivativeAt_sine_squared_over_decayConstant decayConstant higgsField
  have hLeftFactor :
      HasDerivAt
        (fun value =>
          linearCoefficient + 2 * quarticCoefficient * Real.sin (value / decayConstant) ^ 2)
        ((2 * quarticCoefficient) *
          (2 * Real.sin (higgsField / decayConstant) *
            Real.cos (higgsField / decayConstant) / decayConstant))
        higgsField := by
    have hRaw := (hSineSquare.const_mul (2 * quarticCoefficient)).const_add linearCoefficient
    exact hRaw
  have hRightFactor :
      HasDerivAt
        (fun value =>
          2 * Real.sin (value / decayConstant) *
            Real.cos (value / decayConstant) / decayConstant)
        (2 * (Real.cos (higgsField / decayConstant) ^ 2 -
          Real.sin (higgsField / decayConstant) ^ 2) / decayConstant ^ 2)
        higgsField := by
    have hProduct := ((hSine.const_mul 2).mul hCosine).div_const decayConstant
    refine hProduct.congr_deriv ?_
    field_simp [hDecayNonzero]
    ring
  have hFull := hLeftFactor.mul hRightFactor
  have hFunctionEqual :
      ((fun value =>
          linearCoefficient + 2 * quarticCoefficient * Real.sin (value / decayConstant) ^ 2) *
        fun value =>
          2 * Real.sin (value / decayConstant) *
            Real.cos (value / decayConstant) / decayConstant) =
      minimalCompositeHiggsFirstDerivative linearCoefficient quarticCoefficient decayConstant := by
    funext value
    rfl
  rw [hFunctionEqual] at hFull
  refine hFull.congr_deriv ?_
  unfold minimalCompositeHiggsSecondDerivative
  ring

private theorem minimalCompositeHiggsPotential_square_completion
    (linearCoefficient quarticCoefficient decayConstant higgsField : ℝ)
    (hQuarticNonzero : quarticCoefficient ≠ 0) :
    minimalCompositeHiggsPotential linearCoefficient quarticCoefficient decayConstant higgsField -
      (-(linearCoefficient ^ 2) / (4 * quarticCoefficient)) =
    quarticCoefficient *
      (Real.sin (higgsField / decayConstant) ^ 2 -
        minimalCompositeHiggsStationarySquare linearCoefficient quarticCoefficient) ^ 2 := by
  unfold minimalCompositeHiggsPotential minimalCompositeHiggsPolynomial
    minimalCompositeHiggsStationarySquare
  field_simp [hQuarticNonzero]
  ring

private theorem minimalCompositeHiggs_interior_stationary_equivalence
    (linearCoefficient quarticCoefficient decayConstant higgsField : ℝ)
    (hDecayNonzero : decayConstant ≠ 0)
    (hQuarticPositive : 0 < quarticCoefficient)
    (hSineSquarePositive : 0 < Real.sin (higgsField / decayConstant) ^ 2)
    (hSineSquareLessOne : Real.sin (higgsField / decayConstant) ^ 2 < 1) :
    minimalCompositeHiggsFirstDerivative
        linearCoefficient quarticCoefficient decayConstant higgsField = 0 ↔
      Real.sin (higgsField / decayConstant) ^ 2 =
        minimalCompositeHiggsStationarySquare linearCoefficient quarticCoefficient := by
  unfold minimalCompositeHiggsFirstDerivative minimalCompositeHiggsStationarySquare
  have hSineNonzero : Real.sin (higgsField / decayConstant) ≠ 0 := by
    intro hZero
    rw [hZero] at hSineSquarePositive
    norm_num at hSineSquarePositive
  have hCosineSquarePositive : 0 < Real.cos (higgsField / decayConstant) ^ 2 := by
    have hPythagorean := Real.sin_sq_add_cos_sq (higgsField / decayConstant)
    linarith
  have hCosineNonzero : Real.cos (higgsField / decayConstant) ≠ 0 := by
    intro hZero
    rw [hZero] at hCosineSquarePositive
    norm_num at hCosineSquarePositive
  have hJacobianNonzero :
      2 * Real.sin (higgsField / decayConstant) *
        Real.cos (higgsField / decayConstant) / decayConstant ≠ 0 :=
    div_ne_zero (mul_ne_zero (mul_ne_zero two_ne_zero hSineNonzero) hCosineNonzero) hDecayNonzero
  rw [mul_eq_zero]
  simp only [hJacobianNonzero, or_false]
  constructor
  · intro hSlopeZero
    field_simp [ne_of_gt hQuarticPositive]
    linarith
  · intro hAtStationary
    rw [hAtStationary]
    field_simp [ne_of_gt hQuarticPositive]
    ring

private theorem minimalCompositeHiggs_second_derivative_at_stationary
    (linearCoefficient quarticCoefficient decayConstant higgsField : ℝ)
    (hDecayNonzero : decayConstant ≠ 0)
    (hQuarticPositive : 0 < quarticCoefficient)
    (hLinearNegative : linearCoefficient < 0)
    (hInteriorCondition : -linearCoefficient < 2 * quarticCoefficient)
    (hAtStationary :
      Real.sin (higgsField / decayConstant) ^ 2 =
        minimalCompositeHiggsStationarySquare linearCoefficient quarticCoefficient) :
    let stationarySquare :=
      minimalCompositeHiggsStationarySquare linearCoefficient quarticCoefficient
    minimalCompositeHiggsSecondDerivative
        linearCoefficient quarticCoefficient decayConstant higgsField =
      (8 * quarticCoefficient / decayConstant ^ 2) *
        stationarySquare * (1 - stationarySquare) ∧
    0 < minimalCompositeHiggsSecondDerivative
        linearCoefficient quarticCoefficient decayConstant higgsField := by
  intro stationarySquare
  have hStationaryPositive : 0 < stationarySquare := by
    unfold stationarySquare minimalCompositeHiggsStationarySquare
    exact div_pos (by linarith) (by linarith)
  have hStationaryLessOne : stationarySquare < 1 := by
    unfold stationarySquare minimalCompositeHiggsStationarySquare
    exact (div_lt_one (by linarith)).2 hInteriorCondition
  have hCosineSquare :
      Real.cos (higgsField / decayConstant) ^ 2 = 1 - stationarySquare := by
    have hPythagorean := Real.sin_sq_add_cos_sq (higgsField / decayConstant)
    linarith
  have hLinearCancel : linearCoefficient + 2 * quarticCoefficient * stationarySquare = 0 := by
    unfold stationarySquare minimalCompositeHiggsStationarySquare
    field_simp [ne_of_gt hQuarticPositive]
    ring
  have hCurvatureFormula :
      minimalCompositeHiggsSecondDerivative
          linearCoefficient quarticCoefficient decayConstant higgsField =
        (8 * quarticCoefficient / decayConstant ^ 2) *
          stationarySquare * (1 - stationarySquare) := by
    unfold minimalCompositeHiggsSecondDerivative
    rw [hAtStationary, hLinearCancel, zero_mul, add_zero]
    have hFactor :
        (2 * Real.sin (higgsField / decayConstant) *
          Real.cos (higgsField / decayConstant) / decayConstant) ^ 2 =
        (4 / decayConstant ^ 2) *
          (Real.sin (higgsField / decayConstant) ^ 2 *
            Real.cos (higgsField / decayConstant) ^ 2) := by
      field_simp [hDecayNonzero]
      ring
    rw [hFactor, hAtStationary, hCosineSquare]
    ring
  refine ⟨hCurvatureFormula, ?_⟩
  rw [hCurvatureFormula]
  have hOneMinusPositive : 0 < 1 - stationarySquare := by linarith
  have hDecaySquarePositive : 0 < decayConstant ^ 2 := sq_pos_of_ne_zero hDecayNonzero
  positivity

private theorem minimalCompositeHiggs_vacuum_existence
    (linearCoefficient quarticCoefficient decayConstant : ℝ)
    (hDecayPositive : 0 < decayConstant)
    (hQuarticPositive : 0 < quarticCoefficient)
    (hLinearNegative : linearCoefficient < 0)
    (hInteriorCondition : -linearCoefficient < 2 * quarticCoefficient) :
    let stationarySquare :=
      minimalCompositeHiggsStationarySquare linearCoefficient quarticCoefficient
    let vacuumField := decayConstant * Real.arcsin (Real.sqrt stationarySquare)
    0 < stationarySquare ∧
    stationarySquare < 1 ∧
    0 < vacuumField ∧
    vacuumField < (Real.pi / 2) * decayConstant ∧
    Real.sin (vacuumField / decayConstant) ^ 2 = stationarySquare ∧
    minimalCompositeHiggsFirstDerivative
        linearCoefficient quarticCoefficient decayConstant vacuumField = 0 ∧
    minimalCompositeHiggsPotential
        linearCoefficient quarticCoefficient decayConstant vacuumField =
      -(linearCoefficient ^ 2) / (4 * quarticCoefficient) ∧
    minimalCompositeHiggsSecondDerivative
        linearCoefficient quarticCoefficient decayConstant vacuumField =
      (8 * quarticCoefficient / decayConstant ^ 2) *
        stationarySquare * (1 - stationarySquare) ∧
    0 < minimalCompositeHiggsSecondDerivative
        linearCoefficient quarticCoefficient decayConstant vacuumField := by
  intro stationarySquare vacuumField
  have hStationaryPositive : 0 < stationarySquare := by
    unfold stationarySquare minimalCompositeHiggsStationarySquare
    exact div_pos (by linarith) (by linarith)
  have hStationaryLessOne : stationarySquare < 1 := by
    unfold stationarySquare minimalCompositeHiggsStationarySquare
    exact (div_lt_one (by linarith)).2 hInteriorCondition
  have hSqrtPositive : 0 < Real.sqrt stationarySquare := Real.sqrt_pos.2 hStationaryPositive
  have hSqrtLessOne : Real.sqrt stationarySquare < 1 := by
    rw [← Real.sqrt_one]
    exact Real.sqrt_lt_sqrt (le_of_lt hStationaryPositive) hStationaryLessOne
  have hArcsinPositive : 0 < Real.arcsin (Real.sqrt stationarySquare) :=
    Real.arcsin_pos.2 hSqrtPositive
  have hArcsinLessHalfPi : Real.arcsin (Real.sqrt stationarySquare) < Real.pi / 2 :=
    Real.arcsin_lt_pi_div_two.2 hSqrtLessOne
  have hAngle : vacuumField / decayConstant = Real.arcsin (Real.sqrt stationarySquare) := by
    dsimp only [vacuumField]
    field_simp [ne_of_gt hDecayPositive]
  have hSineSquareAtVacuum : Real.sin (vacuumField / decayConstant) ^ 2 = stationarySquare := by
    rw [hAngle, Real.sin_arcsin (by linarith) (by linarith),
      Real.sq_sqrt (le_of_lt hStationaryPositive)]
  have hFirstDerivativeZero :
      minimalCompositeHiggsFirstDerivative
        linearCoefficient quarticCoefficient decayConstant vacuumField = 0 :=
    (minimalCompositeHiggs_interior_stationary_equivalence linearCoefficient quarticCoefficient
      decayConstant vacuumField (ne_of_gt hDecayPositive) hQuarticPositive
      (by rwa [hSineSquareAtVacuum]) (by rwa [hSineSquareAtVacuum])).2 hSineSquareAtVacuum
  have hValueAtVacuum :
      minimalCompositeHiggsPotential
        linearCoefficient quarticCoefficient decayConstant vacuumField =
      -(linearCoefficient ^ 2) / (4 * quarticCoefficient) := by
    have hSquareDifference :=
      minimalCompositeHiggsPotential_square_completion
        linearCoefficient quarticCoefficient decayConstant vacuumField (ne_of_gt hQuarticPositive)
    rw [hSineSquareAtVacuum, sub_self, zero_pow two_ne_zero, mul_zero] at hSquareDifference
    linarith
  have hSecondDerivative :=
    minimalCompositeHiggs_second_derivative_at_stationary
      linearCoefficient quarticCoefficient decayConstant vacuumField
      (ne_of_gt hDecayPositive) hQuarticPositive hLinearNegative hInteriorCondition
      hSineSquareAtVacuum
  refine ⟨hStationaryPositive, hStationaryLessOne,
    mul_pos hDecayPositive hArcsinPositive, ?_,
    hSineSquareAtVacuum, hFirstDerivativeZero, hValueAtVacuum,
    hSecondDerivative.1, hSecondDerivative.2⟩
  dsimp only [vacuumField]
  nlinarith

/--
Headline Theorem 3: Holographic `SO(5) / SO(4)` gauge-Higgs unification UV-brane unitarity bound
and exact `MCHM_5` 1-loop Coleman-Weinberg electroweak minimum.

Scope: Proves:
(1) the exact holographic UV-brane ghost-freedom equivalence
    `1 / g_2^2 - (k L) / g_*^2 ≥ 0 ↔ g_*^2 ≥ g_2^2 (k L) ↔ g_* ≥ g_2 √(k L)` (and exact equality
    at the tree-matched boundary `g_* = g_2 √(k L)`), together with the induced decay-constant
    ceiling `f = 2 M_IR / g_* ≤ 2 M_IR / (g_2 √(k L))` and electroweak misalignment lower bound
    `ξ = (v / f)^2 ≥ g_2^2 (k L) v^2 / (4 M_IR^2)`,
(2) exact `SO(5)` Goldstone shift-symmetry protection: at equal infrared mixing masses `M_1 = M_4`,
    the top-sector holographic form-factor polynomial `(F_1, F_2)` vanishes identically,
(3) exact Mathlib `HasDerivAt` first and second derivatives of the `MCHM_5` 1-loop potential
    `V(h) = α sin²(h / f) + β sin⁴(h / f)`, tachyonic curvature `V''(0) = 2 α / f² < 0` at the
    symmetric origin, global square-completion lower bound `V(h) - (-α² / (4 β)) = β (sin²(h / f) - s_*)² ≥ 0`,
    uniqueness of the interior stationary value `s_* = -α / (2 β) ∈ (0, 1)`, existence of an
    interior electroweak vacuum `h_* = f arcsin(√s_*) ∈ (0, (π / 2) f)`, and strictly positive
    physical Higgs mass-squared curvature `V''(h_*) = (8 β / f²) s_* (1 - s_*) > 0`.

Does not prove: Numerical 64-point Gauss-Legendre integration of the warped `AdS_5` modified-Bessel
form factors, numerical top-partner Bessel roots `m_{T'}`, or numerical Barbieri-Giudice tuning `Δ_BG`.
-/
theorem thm_gauge_higgs_unification_uv_unitarity_bound_and_ew_minimum :
    -- (1) Exact holographic UV-brane ghost-freedom bound and induced (f, xi) bounds
    ((∀ weakCoupling bulkCoupling warpLogarithm : ℝ,
        0 < weakCoupling → 0 < bulkCoupling → 0 < warpLogarithm →
        (0 ≤ ultravioletBraneKineticTerm weakCoupling bulkCoupling warpLogarithm ↔
          weakCoupling ^ 2 * warpLogarithm ≤ bulkCoupling ^ 2) ∧
        (0 ≤ ultravioletBraneKineticTerm weakCoupling bulkCoupling warpLogarithm ↔
          weakCoupling * Real.sqrt warpLogarithm ≤ bulkCoupling) ∧
        (ultravioletBraneKineticTerm weakCoupling bulkCoupling warpLogarithm = 0 ↔
          bulkCoupling = weakCoupling * Real.sqrt warpLogarithm)) ∧
     (∀ weakCoupling bulkCoupling warpLogarithm infraredScale electroweakExpectationValue : ℝ,
        0 < weakCoupling → 0 < bulkCoupling → 0 < warpLogarithm →
        0 < infraredScale → 0 < electroweakExpectationValue →
        0 ≤ ultravioletBraneKineticTerm weakCoupling bulkCoupling warpLogarithm →
        holographicDecayConstant infraredScale bulkCoupling ≤
          holographicDecayConstant infraredScale (weakCoupling * Real.sqrt warpLogarithm) ∧
        weakCoupling ^ 2 * warpLogarithm * electroweakExpectationValue ^ 2 /
            (4 * infraredScale ^ 2) ≤
          electroweakMisalignment electroweakExpectationValue
            (holographicDecayConstant infraredScale bulkCoupling))) ∧
    -- (2) Exact SO(5) Goldstone shift-symmetry vanishing of (F_1, F_2) at M_1 = M_4
    (∀ transferQuarkPlusPlus transferQuarkMinusPlus transferQuarkPlusMinus transferQuarkMinusMinus
        transferQuarkWronskian
        transferUpPlusPlus transferUpMinusPlus transferUpPlusMinus transferUpMinusMinus
        transferUpWronskian commonMixingMass : ℝ,
      topFormFactorPolynomialPair
        transferQuarkPlusPlus transferQuarkMinusPlus transferQuarkPlusMinus transferQuarkMinusMinus
        transferQuarkWronskian
        transferUpPlusPlus transferUpMinusPlus transferUpPlusMinus transferUpMinusMinus
        transferUpWronskian
        commonMixingMass commonMixingMass = (0, 0)) ∧
    -- (3) Exact MCHM_5 1-loop Coleman-Weinberg calculus, unique interior stationary point, and Higgs curvature
    ((∀ linearCoefficient quarticCoefficient decayConstant higgsField : ℝ,
        decayConstant ≠ 0 →
        HasDerivAt
          (minimalCompositeHiggsPotential linearCoefficient quarticCoefficient decayConstant)
          (minimalCompositeHiggsFirstDerivative
            linearCoefficient quarticCoefficient decayConstant higgsField)
          higgsField ∧
        HasDerivAt
          (minimalCompositeHiggsFirstDerivative linearCoefficient quarticCoefficient decayConstant)
          (minimalCompositeHiggsSecondDerivative
            linearCoefficient quarticCoefficient decayConstant higgsField)
          higgsField) ∧
     (∀ linearCoefficient quarticCoefficient decayConstant : ℝ,
        0 < decayConstant →
        0 < quarticCoefficient →
        linearCoefficient < 0 →
        -linearCoefficient < 2 * quarticCoefficient →
        let stationarySquare :=
          minimalCompositeHiggsStationarySquare linearCoefficient quarticCoefficient
        -- (3a) Origin is an unstable tachyonic stationary point
        minimalCompositeHiggsFirstDerivative
            linearCoefficient quarticCoefficient decayConstant 0 = 0 ∧
        minimalCompositeHiggsSecondDerivative
            linearCoefficient quarticCoefficient decayConstant 0 =
          2 * linearCoefficient / decayConstant ^ 2 ∧
        minimalCompositeHiggsSecondDerivative
            linearCoefficient quarticCoefficient decayConstant 0 < 0 ∧
        -- (3b) Global square-completion lower bound for every real Higgs field value
        (∀ higgsField : ℝ,
          minimalCompositeHiggsPotential
              linearCoefficient quarticCoefficient decayConstant higgsField -
            (-(linearCoefficient ^ 2) / (4 * quarticCoefficient)) =
          quarticCoefficient *
            (Real.sin (higgsField / decayConstant) ^ 2 - stationarySquare) ^ 2 ∧
          -(linearCoefficient ^ 2) / (4 * quarticCoefficient) ≤
            minimalCompositeHiggsPotential
              linearCoefficient quarticCoefficient decayConstant higgsField) ∧
        -- (3c) Unique interior stationary sine-squared coordinate and exact positive curvature
        (∀ higgsField : ℝ,
          0 < Real.sin (higgsField / decayConstant) ^ 2 →
          Real.sin (higgsField / decayConstant) ^ 2 < 1 →
          (minimalCompositeHiggsFirstDerivative
              linearCoefficient quarticCoefficient decayConstant higgsField = 0 ↔
            Real.sin (higgsField / decayConstant) ^ 2 = stationarySquare)) ∧
        (∀ higgsField : ℝ,
          Real.sin (higgsField / decayConstant) ^ 2 = stationarySquare →
          minimalCompositeHiggsSecondDerivative
              linearCoefficient quarticCoefficient decayConstant higgsField =
            (8 * quarticCoefficient / decayConstant ^ 2) *
              stationarySquare * (1 - stationarySquare) ∧
          0 < minimalCompositeHiggsSecondDerivative
              linearCoefficient quarticCoefficient decayConstant higgsField) ∧
        -- (3d) Explicit interior electroweak vacuum h_* = f arcsin(sqrt(s_*)) in (0, (pi/2) f)
        (let vacuumField := decayConstant * Real.arcsin (Real.sqrt stationarySquare)
         0 < stationarySquare ∧
         stationarySquare < 1 ∧
         0 < vacuumField ∧
         vacuumField < (Real.pi / 2) * decayConstant ∧
         Real.sin (vacuumField / decayConstant) ^ 2 = stationarySquare ∧
         minimalCompositeHiggsFirstDerivative
             linearCoefficient quarticCoefficient decayConstant vacuumField = 0 ∧
         minimalCompositeHiggsPotential
             linearCoefficient quarticCoefficient decayConstant vacuumField =
           -(linearCoefficient ^ 2) / (4 * quarticCoefficient) ∧
         minimalCompositeHiggsPotential
             linearCoefficient quarticCoefficient decayConstant vacuumField <
           minimalCompositeHiggsPotential
             linearCoefficient quarticCoefficient decayConstant 0 ∧
         minimalCompositeHiggsSecondDerivative
             linearCoefficient quarticCoefficient decayConstant vacuumField =
           (8 * quarticCoefficient / decayConstant ^ 2) *
             stationarySquare * (1 - stationarySquare) ∧
         0 < minimalCompositeHiggsSecondDerivative
             linearCoefficient quarticCoefficient decayConstant vacuumField))) := by
  refine ⟨⟨?_, ?_⟩, ?_, ⟨?_, ?_⟩⟩
  · intro weakCoupling bulkCoupling warpLogarithm hWeak hBulk hWarp
    exact ⟨ultravioletBraneKineticTerm_nonnegative_equivalence_square
        weakCoupling bulkCoupling warpLogarithm hWeak hBulk,
      ultravioletBraneKineticTerm_nonnegative_equivalence_square_root
        weakCoupling bulkCoupling warpLogarithm hWeak hBulk hWarp,
      ultravioletBraneKineticTerm_zero_equivalence_square_root
        weakCoupling bulkCoupling warpLogarithm hWeak hBulk hWarp⟩
  · intro weakCoupling bulkCoupling warpLogarithm infraredScale electroweakExpectationValue
      hWeak hBulk hWarp hInfrared hExpectation hGhostFree
    exact ultravioletBraneKineticTerm_bounds_decay_and_misalignment
      weakCoupling bulkCoupling warpLogarithm infraredScale electroweakExpectationValue
      hWeak hBulk hWarp hInfrared hExpectation hGhostFree
  · intro transferQuarkPlusPlus transferQuarkMinusPlus transferQuarkPlusMinus
      transferQuarkMinusMinus transferQuarkWronskian
      transferUpPlusPlus transferUpMinusPlus transferUpPlusMinus transferUpMinusMinus
      transferUpWronskian commonMixingMass
    exact topFormFactorPolynomialPair_vanishes_at_equal_masses
      transferQuarkPlusPlus transferQuarkMinusPlus transferQuarkPlusMinus transferQuarkMinusMinus
      transferQuarkWronskian
      transferUpPlusPlus transferUpMinusPlus transferUpPlusMinus transferUpMinusMinus
      transferUpWronskian commonMixingMass
  · intro linearCoefficient quarticCoefficient decayConstant higgsField hDecayNonzero
    exact ⟨hasDerivativeAt_minimalCompositeHiggsPotential
        linearCoefficient quarticCoefficient decayConstant higgsField,
      hasDerivativeAt_minimalCompositeHiggsFirstDerivative
        linearCoefficient quarticCoefficient decayConstant higgsField hDecayNonzero⟩
  · intro linearCoefficient quarticCoefficient decayConstant
      hDecayPositive hQuarticPositive hLinearNegative hInteriorCondition stationarySquare
    have hDecayNonzero : decayConstant ≠ 0 := ne_of_gt hDecayPositive
    have hOriginFirstDerivative :
        minimalCompositeHiggsFirstDerivative
          linearCoefficient quarticCoefficient decayConstant 0 = 0 := by
      unfold minimalCompositeHiggsFirstDerivative
      simp
    have hOriginSecondDerivative :
        minimalCompositeHiggsSecondDerivative
          linearCoefficient quarticCoefficient decayConstant 0 =
        2 * linearCoefficient / decayConstant ^ 2 := by
      unfold minimalCompositeHiggsSecondDerivative
      simp
      ring
    have hOriginSecondDerivativeNegative :
        minimalCompositeHiggsSecondDerivative
          linearCoefficient quarticCoefficient decayConstant 0 < 0 := by
      rw [hOriginSecondDerivative]
      exact div_neg_of_neg_of_pos (by linarith) (by positivity)
    have hVacuum :=
      minimalCompositeHiggs_vacuum_existence
        linearCoefficient quarticCoefficient decayConstant
        hDecayPositive hQuarticPositive hLinearNegative hInteriorCondition
    have hOriginValue :
        minimalCompositeHiggsPotential
          linearCoefficient quarticCoefficient decayConstant 0 = 0 := by
      unfold minimalCompositeHiggsPotential minimalCompositeHiggsPolynomial
      simp
    refine ⟨hOriginFirstDerivative, hOriginSecondDerivative, hOriginSecondDerivativeNegative,
      ?_, ?_, ?_, ?_⟩
    · intro higgsField
      have hCompletion :=
        minimalCompositeHiggsPotential_square_completion
          linearCoefficient quarticCoefficient decayConstant higgsField
          (ne_of_gt hQuarticPositive)
      refine ⟨hCompletion, ?_⟩
      have hNonnegative :
          0 ≤ quarticCoefficient *
            (Real.sin (higgsField / decayConstant) ^ 2 - stationarySquare) ^ 2 := by
        positivity
      linarith
    · intro higgsField hPositive hLessOne
      exact minimalCompositeHiggs_interior_stationary_equivalence
        linearCoefficient quarticCoefficient decayConstant higgsField
        hDecayNonzero hQuarticPositive hPositive hLessOne
    · intro higgsField hAtStationary
      exact minimalCompositeHiggs_second_derivative_at_stationary
        linearCoefficient quarticCoefficient decayConstant higgsField
        hDecayNonzero hQuarticPositive hLinearNegative hInteriorCondition hAtStationary
    · dsimp only
      refine ⟨hVacuum.1, hVacuum.2.1, hVacuum.2.2.1, hVacuum.2.2.2.1,
        hVacuum.2.2.2.2.1, hVacuum.2.2.2.2.2.1, hVacuum.2.2.2.2.2.2.1, ?_,
        hVacuum.2.2.2.2.2.2.2.1, hVacuum.2.2.2.2.2.2.2.2⟩
      rw [hVacuum.2.2.2.2.2.2.1, hOriginValue]
      have hLinearSquarePositive : 0 < linearCoefficient ^ 2 :=
        sq_pos_of_ne_zero (ne_of_lt hLinearNegative)
      have hFourQuarticPositive : 0 < 4 * quarticCoefficient := by linarith
      have hPositive : 0 < linearCoefficient ^ 2 / (4 * quarticCoefficient) :=
        div_pos hLinearSquarePositive hFourQuarticPositive
      linarith [neg_div (4 * quarticCoefficient) (linearCoefficient ^ 2)]

end FRGSafePatiSalam20PrimeAndGaugeHiggsUnification
end Vibe

end
end
