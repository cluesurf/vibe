module

public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Inverse

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Functional Renormalization Group Pati-Salam 20'-plet Unification and Gauge-Higgs Unification

Scope: Three explicit-witness, custom-axiom-free (standard Lean/Mathlib axioms only) Lean 4.35.0
public headline theorems formalizing:
(1) exact `λ`-dependent 4D Type-II Litim FRG coefficients `B_1(N_S, N_D, N_V, λ)` and `B_2(λ)` for
    `λ < 1 / 2`, `η_N = -2 ↔ g (B_1 - 2 B_2) = -2`, completing-the-square sharp uniform all-`λ < 1 / 2`
    pole-free ceiling `373 / 32 - 2 N_D + 4 N_V` (`1525 / 32 = 47.65625` for Pati-Salam `N_D = 24,
    N_V = 21`), `N_S = 48` sign flip at `λ = -11 / 10` with two real poles, `N_D = 24` (`Standard Model
    + 3 ν_R`) ceilings across `N_V ∈ {12, 19, 21, 45}`, `PatiSalamScalarSpectrum.totalRealScalarCount`
    bridge on `N_S ∈ {68, 64, 44, 46}`, `so(6) ≅ su(4)` Cartan trace derivation of `T_4(4, 6, 10, 15,
    20') = (1/2, 1, 3, 4, 8)`, and efficiency law `Δ b_4 / N_S = C_2(R_4) / 90`,
(2) exact 1-loop Machacek-Vaughn Pati-Salam `(b_4, b_{2L}, b_{2R})` across seven scalar spectra
    (zero-scalar, `68`, `64`, bare `H_R`, `CAND_A11`, `CAND_A12`, `CAND_A14`), `CAND_A14` simultaneous
    asymptotic freedom and `b_{2L} = b_{2R} = -19 / 6`, fixed-intermediate-gap 2-coupling ratios
    `43 / 29` (`CAND_A14`) and `43 / 34` (`CAND_A12`), and exact 1-loop 3-coupling `(t_PS, t_GUT)`
    solution proving `t_PS` decouples from `b_4` when `b_{2R} = b_{2L}`,
(3) exact holographic 5D `SO(5) / SO(4)` gauge-Higgs unification UV ghost-freedom equivalence
    `1 / g_2^2 - (k L) / g_*^2 ≥ 0 ↔ g_* ≥ g_2 √(k L)`, unfactored `MCHM_5` holographic form factors
    and Wronskians `W = F_{++} F_{--} - F_{+-} F_{-+}` yielding normalized `2 × 2` determinant
    `1 + F_1 s + F_2 s^2` and `SO(5)` protection (`M_1 = M_4 → F_1 = F_2 = 0`), general Mathlib
    `HasDerivAt` curvature theorem `V''(h_*) = (4 / f^2) s_* (1 - s_*) W''(s_*)`, and its instantiation
    on the leading two-term trigonometric truncation `V_trunc(h) = α sin²(h / f) + β sin⁴(h / f)`.

Does not prove: Standard QFT and EFT structural input formulas taken as fixed definitions rather than
derived from a continuum path integral or 5D bulk action, namely the Machacek-Vaughn 1-loop gauge beta
coefficients `(-11 / 3, 2 / 3, 1 / 3)`, the Pati-Salam multiplet representation assignments, the 4D
Type-II Litim FRG regulator ansatz `B_1(λ), B_2(λ)`, the warped `AdS_5` holographic matching relations
`1 / g_2^2 = (k L) / g_*^2 + r_UV` and `f = 2 M_IR / g_*`, and the `MCHM_5` `5_q + 5_u` `2 × 2`
top-sector holographic determinant structure. Also does not prove numerical 2-loop Machacek-Vaughn
gauge-Yukawa RGE integration with `6 → 5 → 4 → 3` quark threshold matching, numerical root-finding of
`(M_PS, M_GUT, α_GUT^{-1})` or Super-Kamiokande / JLQCD proton lifetimes, that fixed-intermediate-gap
2-coupling ratios `43 / 29` or `43 / 34` equal full self-consistent 3-coupling unification shifts (since
self-consistent 3-coupling unification shifts `M_PS` whenever `b_{2R} - b_{2L}` or `ln(M_GUT / M_PS)`
changes), numerical 4D Type-II Litim FRG fixed-point trajectories `(g_*, λ_*, θ_1, θ_2)` for the full
coupled `(β_g, β_λ)` system, 64-point Gauss-Legendre numerical integration of the warped `AdS_5`
modified-Bessel form factors, the full logarithmic 1-loop Coleman-Weinberg integral (which contains
non-analytic `s^2 ln s` infrared logarithms and higher `sin^{2 n}(h / f)` harmonics beyond the leading
two-term trigonometric truncation `α sin^2(h / f) + β sin^4(h / f)`), numerical Barbieri-Giudice
fine-tuning `Δ_BG`, or LHC / electroweak precision `(S, T)` phenomenological fits (all verified
numerically in the companion deterministic TypeScript laboratory).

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

/-- Exact uniform all-`λ < 1 / 2` pole-free scalar ceiling
    `N_S^{unif}(N_D, N_V) = 373 / 32 - 2 N_D + 4 N_V = N_S^{div}(N_D, N_V) - 75 / 32`. -/
def litimUniformPoleFreeScalarCeiling (diracCount vectorCount : ℤ) : ℚ :=
  373 / 32 - 2 * (diracCount : ℚ) + 4 * (vectorCount : ℚ)

/-- Exact integer numerator `B_num(N_S, N_D, N_V) = N_S + 2 N_D - 4 N_V - 22` of the 4D
    Type-II Litim flat-space graviton anomalous dimension `B_1(0) = B_num / (6 π)`. -/
def flatSpaceAnomalousDimensionNumerator (scalarCount diracCount vectorCount : ℤ) : ℤ :=
  scalarCount + 2 * diracCount - 4 * vectorCount - 22

/-- Exact `λ`-dependent 4D Type-II Litim graviton anomalous dimension numerator coefficient
    `B_1(N_S, N_D, N_V, λ)` for `λ < 1 / 2`:
    `B_1(λ) = (1 / (2 π)) (10 / (3 (1 - 2 λ)) - 6 / (1 - 2 λ)^2 - 14 / 3)
              + (N_S + 2 N_D - 4 N_V) / (6 π)`. -/
def litimB1 (scalarCount diracCount vectorCount : ℤ) (cosmologicalConstant : ℝ) : ℝ :=
  let denominator := 1 - 2 * cosmologicalConstant
  (1 / (2 * Real.pi)) * (10 / (3 * denominator) - 6 / denominator ^ 2 - 14 / 3) +
    ((scalarCount + 2 * diracCount - 4 * vectorCount : ℤ) : ℝ) / (6 * Real.pi)

/-- Exact `λ`-dependent 4D Type-II Litim graviton anomalous dimension denominator coefficient
    `B_2(λ)` for `λ < 1 / 2`:
    `B_2(λ) = (1 / (2 π)) (-5 / (6 (1 - 2 λ)) + 1 / (1 - 2 λ)^2)`. -/
def litimB2 (cosmologicalConstant : ℝ) : ℝ :=
  let denominator := 1 - 2 * cosmologicalConstant
  (1 / (2 * Real.pi)) * (-(5 / (6 * denominator)) + 1 / denominator ^ 2)

/-- Exact 4D Type-II Litim graviton anomalous dimension
    `η_N(g, λ) = g B_1(N_S, N_D, N_V, λ) / (1 - g B_2(λ))`. -/
def litimGravitonAnomalousDimension
    (scalarCount diracCount vectorCount : ℤ) (newtonCoupling cosmologicalConstant : ℝ) : ℝ :=
  newtonCoupling * litimB1 scalarCount diracCount vectorCount cosmologicalConstant /
    (1 - newtonCoupling * litimB2 cosmologicalConstant)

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

/-- Explicit traceless Cartan generator eigenvalues of `H = diag(1/2, 1/2, -1/2, -1/2)` acting on
    the fundamental `4` of `su(4)`, calibrating `T_4(4) = (1 / 2) Tr_4(H^2) = 1 / 2`. -/
def su4FundamentalCartanWeights : List ℚ :=
  [1 / 2, 1 / 2, -(1 / 2), -(1 / 2)]

/-- Explicit traceless Cartan generator eigenvalues of `H = diag(1, -1, 0, 0, 0, 0)` acting on
    the vector representation `6 ≅ Λ^2(4)` of `so(6) ≅ su(4)`. -/
def so6VectorCartanWeights : List ℚ :=
  [1, -1, 0, 0, 0, 0]

/-- Sum of squared Cartan eigenvalues `Tr_R(H^2)` over a finite weight list. -/
def cartanWeightSquareSum (weights : List ℚ) : ℚ :=
  (weights.map (fun weight => weight ^ 2)).sum

/-- Normalized `su(4) ≅ so(6)` Dynkin index `T_4(R) = (1 / 2) Tr_R(H^2)` calibrated by
    `T_4(4) = 1 / 2` on `H = diag(1/2, 1/2, -1/2, -1/2)`. -/
def cartanDynkinIndex (weights : List ℚ) : ℚ :=
  (1 / 2 : ℚ) * cartanWeightSquareSum weights

/-- Cartan eigenvalues `w_i + w_j` (`i < j`) on the exterior square `Λ^2(V)`. -/
def exteriorSquareWeights : List ℚ → List ℚ
  | [] => []
  | head :: tail => tail.map (fun entry => head + entry) ++ exteriorSquareWeights tail

/-- Cartan eigenvalues `w_i + w_j` (`i ≤ j`) on the symmetric square `Sym^2(V)`. -/
def symmetricSquareWeights : List ℚ → List ℚ
  | [] => []
  | head :: tail =>
      (head + head) :: (tail.map (fun entry => head + entry) ++ symmetricSquareWeights tail)

/-- Cartan eigenvalues `w_i + w_j` (all ordered pairs `(i, j)`) on the tensor square `V ⊗ V`. -/
def tensorSquareWeights (weights : List ℚ) : List ℚ :=
  weights.flatMap (fun firstWeight => weights.map (fun secondWeight => firstWeight + secondWeight))

/-- Removes a single zero weight corresponding to quotienting out a 1-dimensional Cartan weight-`0`
    invariant singlet (such as the `so(6)` metric singlet `δ = e_+ ⊙ e_- + (1/2) ∑_{k=2}^5 e_k ⊙ e_k`
    inside `Sym^2(6)`, where `(+1) + (-1) = 0` and `0 + 0 = 0`). -/
def removeFirstZeroWeight : List ℚ → List ℚ
  | [] => []
  | head :: tail => if head = 0 then tail else head :: removeFirstZeroWeight tail

/-- Cartan eigenvalues on the trace-free symmetric square `Sym^2_0(6)` (`20'`-plet of `so(6) ≅ su(4)`),
    obtained from `Sym^2(6)` by quotienting out the 1-dimensional Cartan weight-`0` metric singlet. -/
def so6TracelessSymmetricSquareWeights : List ℚ :=
  removeFirstZeroWeight (symmetricSquareWeights so6VectorCartanWeights)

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

/-- Complex Pati-Salam breaking multiplet `(\overline{10}, 1, 3)_C` (`60` real scalars),
    with `SU(4)_C` Dynkin index `T_4(Sym^2(4)) = 3` derived from Cartan traces. -/
def multipletComplexTenBarTriplet : PatiSalamScalarMultiplet :=
  { colorDimension := (symmetricSquareWeights su4FundamentalCartanWeights).length
    leftDimension := 1
    rightDimension := 3
    colorDynkinIndex := cartanDynkinIndex (symmetricSquareWeights su4FundamentalCartanWeights)
    leftDynkinIndex := 0
    rightDynkinIndex := 2
    realityFactor := 1 }

/-- Complex fundamental right-handed doublet `(\overline{4}, 1, 2)_C` (`16` real scalars),
    with `SU(4)_C` Dynkin index `T_4(4) = 1 / 2` derived from Cartan traces. -/
def multipletComplexRightDoublet : PatiSalamScalarMultiplet :=
  { colorDimension := su4FundamentalCartanWeights.length
    leftDimension := 1
    rightDimension := 2
    colorDynkinIndex := cartanDynkinIndex su4FundamentalCartanWeights
    leftDynkinIndex := 0
    rightDynkinIndex := 1 / 2
    realityFactor := 1 }

/-- Real `SU(4)_C` adjoint `(15, 1, 1)_R` from `45_H` (`15` real scalars),
    with `SU(4)_C` Dynkin index `T_4(Λ^2(6)) = 4` derived from `so(6)` Cartan traces. -/
def multipletRealAdjointFifteen : PatiSalamScalarMultiplet :=
  { colorDimension := (exteriorSquareWeights so6VectorCartanWeights).length
    leftDimension := 1
    rightDimension := 1
    colorDynkinIndex := cartanDynkinIndex (exteriorSquareWeights so6VectorCartanWeights)
    leftDynkinIndex := 0
    rightDynkinIndex := 0
    realityFactor := 1 / 2 }

/-- Real `SU(4)_C` antisymmetric sextet `(6, 1, 1)_R` from `10_H` (`6` real scalars),
    with `SU(4)_C` Dynkin index `T_4(6) = 1` derived from `so(6)` Cartan traces. -/
def multipletRealSextetSix : PatiSalamScalarMultiplet :=
  { colorDimension := so6VectorCartanWeights.length
    leftDimension := 1
    rightDimension := 1
    colorDynkinIndex := cartanDynkinIndex so6VectorCartanWeights
    leftDynkinIndex := 0
    rightDynkinIndex := 0
    realityFactor := 1 / 2 }

/-- Real symmetric traceless `SO(6) ≅ SU(4)_C` `20'`-plet `(20', 1, 1)_R` from `54_H`
    (`20` real scalars), with `T_4(Sym^2_0(6)) = 8` derived from `so(6)` Cartan traces. -/
def multipletRealSymmetricTwentyPrime : PatiSalamScalarMultiplet :=
  { colorDimension := so6TracelessSymmetricSquareWeights.length
    leftDimension := 1
    rightDimension := 1
    colorDynkinIndex := cartanDynkinIndex so6TracelessSymmetricSquareWeights
    leftDynkinIndex := 0
    rightDynkinIndex := 0
    realityFactor := 1 / 2 }

/-- Multiplicity counts of scalar multiplets in a Pati-Salam `G_{422}` spectrum. -/
structure PatiSalamScalarSpectrum where
  realBidoubletCount : ℕ
  complexBidoubletCount : ℕ
  complexTenBarTripletCount : ℕ
  complexRightDoubletCount : ℕ
  realAdjointFifteenCount : ℕ
  realSextetSixCount : ℕ
  realSymmetricTwentyPrimeCount : ℕ

/-- Total real scalar degrees of freedom in a Pati-Salam scalar spectrum (rational multiplet sum). -/
def PatiSalamScalarSpectrum.totalRealScalarCount (spectrum : PatiSalamScalarSpectrum) : ℚ :=
  (spectrum.realBidoubletCount : ℚ) * multipletRealBidoublet.realScalarCount +
  (spectrum.complexBidoubletCount : ℚ) * multipletComplexBidoublet.realScalarCount +
  (spectrum.complexTenBarTripletCount : ℚ) * multipletComplexTenBarTriplet.realScalarCount +
  (spectrum.complexRightDoubletCount : ℚ) * multipletComplexRightDoublet.realScalarCount +
  (spectrum.realAdjointFifteenCount : ℚ) * multipletRealAdjointFifteen.realScalarCount +
  (spectrum.realSextetSixCount : ℚ) * multipletRealSextetSix.realScalarCount +
  (spectrum.realSymmetricTwentyPrimeCount : ℚ) * multipletRealSymmetricTwentyPrime.realScalarCount

/-- Exact integer real scalar count of a Pati-Salam scalar spectrum, bridging directly to the
    integer FRG scalar ceilings. -/
def PatiSalamScalarSpectrum.totalRealScalarInteger (spectrum : PatiSalamScalarSpectrum) : ℤ :=
  4 * (spectrum.realBidoubletCount : ℤ) +
  8 * (spectrum.complexBidoubletCount : ℤ) +
  60 * (spectrum.complexTenBarTripletCount : ℤ) +
  16 * (spectrum.complexRightDoubletCount : ℤ) +
  15 * (spectrum.realAdjointFifteenCount : ℤ) +
  6 * (spectrum.realSextetSixCount : ℤ) +
  20 * (spectrum.realSymmetricTwentyPrimeCount : ℤ)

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

private theorem cartanWeightSquareSum_nil :
    cartanWeightSquareSum [] = 0 := rfl

private theorem cartanWeightSquareSum_cons (head : ℚ) (tail : List ℚ) :
    cartanWeightSquareSum (head :: tail) = head ^ 2 + cartanWeightSquareSum tail := rfl

private theorem cartanWeightSquareSum_append (first second : List ℚ) :
    cartanWeightSquareSum (first ++ second) =
      cartanWeightSquareSum first + cartanWeightSquareSum second := by
  unfold cartanWeightSquareSum
  rw [List.map_append, List.sum_append]

private theorem cartanWeightSquareSum_map_add (shift : ℚ) (weights : List ℚ) :
    cartanWeightSquareSum (weights.map (fun entry => shift + entry)) =
      (weights.length : ℚ) * shift ^ 2 + 2 * shift * weights.sum + cartanWeightSquareSum weights := by
  induction weights with
  | nil =>
      simp [cartanWeightSquareSum]
  | cons head tail ih =>
      rw [List.map_cons, cartanWeightSquareSum_cons, ih,
        List.length_cons, List.sum_cons, cartanWeightSquareSum_cons]
      push_cast
      ring

private theorem cartanWeightSquareSum_exteriorSquare (weights : List ℚ) :
    cartanWeightSquareSum (exteriorSquareWeights weights) =
      ((weights.length : ℚ) - 2) * cartanWeightSquareSum weights + weights.sum ^ 2 := by
  induction weights with
  | nil =>
      simp [exteriorSquareWeights, cartanWeightSquareSum]
  | cons head tail ih =>
      unfold exteriorSquareWeights
      rw [cartanWeightSquareSum_append, cartanWeightSquareSum_map_add, ih,
        List.length_cons, List.sum_cons, cartanWeightSquareSum_cons]
      push_cast
      ring

private theorem cartanWeightSquareSum_symmetricSquare (weights : List ℚ) :
    cartanWeightSquareSum (symmetricSquareWeights weights) =
      ((weights.length : ℚ) + 2) * cartanWeightSquareSum weights + weights.sum ^ 2 := by
  induction weights with
  | nil =>
      simp [symmetricSquareWeights, cartanWeightSquareSum]
  | cons head tail ih =>
      unfold symmetricSquareWeights
      rw [cartanWeightSquareSum_cons, cartanWeightSquareSum_append,
        cartanWeightSquareSum_map_add, ih,
        List.length_cons, List.sum_cons, cartanWeightSquareSum_cons]
      push_cast
      ring

private theorem cartanWeightSquareSum_flatMap_add (first second : List ℚ) :
    cartanWeightSquareSum
        (first.flatMap (fun firstWeight => second.map (fun secondWeight => firstWeight + secondWeight))) =
      (second.length : ℚ) * cartanWeightSquareSum first +
      2 * first.sum * second.sum +
      (first.length : ℚ) * cartanWeightSquareSum second := by
  induction first with
  | nil =>
      simp [cartanWeightSquareSum]
  | cons head tail ih =>
      rw [List.flatMap_cons, cartanWeightSquareSum_append, cartanWeightSquareSum_map_add, ih,
        List.length_cons, List.sum_cons, cartanWeightSquareSum_cons]
      push_cast
      ring

private theorem cartanWeightSquareSum_tensorSquare (weights : List ℚ) :
    cartanWeightSquareSum (tensorSquareWeights weights) =
      2 * (weights.length : ℚ) * cartanWeightSquareSum weights + 2 * weights.sum ^ 2 := by
  unfold tensorSquareWeights
  rw [cartanWeightSquareSum_flatMap_add]
  ring

private theorem cartanWeightSquareSum_removeFirstZeroWeight (weights : List ℚ) :
    cartanWeightSquareSum (removeFirstZeroWeight weights) = cartanWeightSquareSum weights := by
  induction weights with
  | nil => rfl
  | cons head tail ih =>
      unfold removeFirstZeroWeight
      by_cases hZero : head = 0
      · simp only [hZero, ite_true]
        rw [cartanWeightSquareSum_cons]
        norm_num
      · simp only [hZero, ite_false]
        rw [cartanWeightSquareSum_cons, cartanWeightSquareSum_cons, ih]

private theorem cartanDynkinIndex_traceless_square_rules
    (weights : List ℚ) (hTraceless : weights.sum = 0) :
    cartanDynkinIndex (exteriorSquareWeights weights) =
      ((weights.length : ℚ) - 2) * cartanDynkinIndex weights ∧
    cartanDynkinIndex (symmetricSquareWeights weights) =
      ((weights.length : ℚ) + 2) * cartanDynkinIndex weights ∧
    cartanDynkinIndex (tensorSquareWeights weights) =
      2 * (weights.length : ℚ) * cartanDynkinIndex weights ∧
    cartanDynkinIndex (tensorSquareWeights weights) =
      cartanDynkinIndex (exteriorSquareWeights weights) +
        cartanDynkinIndex (symmetricSquareWeights weights) := by
  unfold cartanDynkinIndex
  rw [cartanWeightSquareSum_exteriorSquare, cartanWeightSquareSum_symmetricSquare,
    cartanWeightSquareSum_tensorSquare, hTraceless]
  refine ⟨by ring, by ring, by ring, by ring⟩

private theorem su4_cartan_trace_evaluations :
    (su4FundamentalCartanWeights.length = 4 ∧
      su4FundamentalCartanWeights.sum = 0 ∧
      cartanDynkinIndex su4FundamentalCartanWeights = 1 / 2) ∧
    ((exteriorSquareWeights su4FundamentalCartanWeights).length = 6 ∧
      (exteriorSquareWeights su4FundamentalCartanWeights).sum = 0 ∧
      cartanDynkinIndex (exteriorSquareWeights su4FundamentalCartanWeights) = 1) ∧
    ((symmetricSquareWeights su4FundamentalCartanWeights).length = 10 ∧
      (symmetricSquareWeights su4FundamentalCartanWeights).sum = 0 ∧
      cartanDynkinIndex (symmetricSquareWeights su4FundamentalCartanWeights) = 3) ∧
    (so6VectorCartanWeights.length = 6 ∧
      so6VectorCartanWeights.sum = 0 ∧
      cartanDynkinIndex so6VectorCartanWeights = 1) ∧
    ((exteriorSquareWeights so6VectorCartanWeights).length = 15 ∧
      (exteriorSquareWeights so6VectorCartanWeights).sum = 0 ∧
      cartanDynkinIndex (exteriorSquareWeights so6VectorCartanWeights) = 4) ∧
    ((symmetricSquareWeights so6VectorCartanWeights).length = 21 ∧
      so6TracelessSymmetricSquareWeights.length = 20 ∧
      so6TracelessSymmetricSquareWeights.sum = 0 ∧
      cartanDynkinIndex so6TracelessSymmetricSquareWeights = 8) ∧
    ((tensorSquareWeights so6VectorCartanWeights).length = 36 ∧
      cartanDynkinIndex (tensorSquareWeights so6VectorCartanWeights) = 12) := by
  have hFundamentalSum : su4FundamentalCartanWeights.sum = 0 := by
    norm_num [su4FundamentalCartanWeights]
  have hFundamentalIndex : cartanDynkinIndex su4FundamentalCartanWeights = 1 / 2 := by
    norm_num [su4FundamentalCartanWeights, cartanDynkinIndex, cartanWeightSquareSum]
  have hVectorSum : so6VectorCartanWeights.sum = 0 := by
    norm_num [so6VectorCartanWeights]
  have hVectorIndex : cartanDynkinIndex so6VectorCartanWeights = 1 := by
    norm_num [so6VectorCartanWeights, cartanDynkinIndex, cartanWeightSquareSum]
  have hFundamentalRules :=
    cartanDynkinIndex_traceless_square_rules su4FundamentalCartanWeights hFundamentalSum
  have hVectorRules :=
    cartanDynkinIndex_traceless_square_rules so6VectorCartanWeights hVectorSum
  have hFundamentalLength : su4FundamentalCartanWeights.length = 4 := rfl
  have hVectorLength : so6VectorCartanWeights.length = 6 := rfl
  have hTracelessIndex :
      cartanDynkinIndex so6TracelessSymmetricSquareWeights =
        cartanDynkinIndex (symmetricSquareWeights so6VectorCartanWeights) := by
    unfold so6TracelessSymmetricSquareWeights cartanDynkinIndex
    rw [cartanWeightSquareSum_removeFirstZeroWeight]
  refine ⟨⟨hFundamentalLength, hFundamentalSum, hFundamentalIndex⟩,
    ⟨by decide, by norm_num [exteriorSquareWeights, su4FundamentalCartanWeights], ?_⟩,
    ⟨by decide, by norm_num [symmetricSquareWeights, su4FundamentalCartanWeights], ?_⟩,
    ⟨hVectorLength, hVectorSum, hVectorIndex⟩,
    ⟨by decide, by norm_num [exteriorSquareWeights, so6VectorCartanWeights], ?_⟩,
    ⟨by decide,
      by norm_num [so6TracelessSymmetricSquareWeights, removeFirstZeroWeight,
        symmetricSquareWeights, so6VectorCartanWeights],
      by norm_num [so6TracelessSymmetricSquareWeights, removeFirstZeroWeight,
        symmetricSquareWeights, so6VectorCartanWeights],
      ?_⟩,
    ⟨by decide, ?_⟩⟩
  · rw [hFundamentalRules.1, hFundamentalLength, hFundamentalIndex]; norm_num
  · rw [hFundamentalRules.2.1, hFundamentalLength, hFundamentalIndex]; norm_num
  · rw [hVectorRules.1, hVectorLength, hVectorIndex]; norm_num
  · rw [hTracelessIndex, hVectorRules.2.1, hVectorLength, hVectorIndex]; norm_num
  · rw [hVectorRules.2.2.1, hVectorLength, hVectorIndex]; norm_num

private theorem multiplet_color_dimensions_and_indices :
    (multipletComplexRightDoublet.colorDimension = 4 ∧
      multipletComplexRightDoublet.colorDynkinIndex = 1 / 2) ∧
    (multipletComplexTenBarTriplet.colorDimension = 10 ∧
      multipletComplexTenBarTriplet.colorDynkinIndex = 3) ∧
    (multipletRealSextetSix.colorDimension = 6 ∧
      multipletRealSextetSix.colorDynkinIndex = 1) ∧
    (multipletRealAdjointFifteen.colorDimension = 15 ∧
      multipletRealAdjointFifteen.colorDynkinIndex = 4) ∧
    (multipletRealSymmetricTwentyPrime.colorDimension = 20 ∧
      multipletRealSymmetricTwentyPrime.colorDynkinIndex = 8) := by
  have hTraces := su4_cartan_trace_evaluations
  refine ⟨⟨?_, ?_⟩, ⟨?_, ?_⟩, ⟨?_, ?_⟩, ⟨?_, ?_⟩, ⟨?_, ?_⟩⟩
  · unfold multipletComplexRightDoublet; simp [hTraces.1.1]
  · exact hTraces.1.2.2
  · unfold multipletComplexTenBarTriplet; simp [hTraces.2.2.1.1]
  · exact hTraces.2.2.1.2.2
  · unfold multipletRealSextetSix; simp [hTraces.2.2.2.1.1]
  · exact hTraces.2.2.2.1.2.2
  · unfold multipletRealAdjointFifteen; simp [hTraces.2.2.2.2.1.1]
  · exact hTraces.2.2.2.2.1.2.2
  · unfold multipletRealSymmetricTwentyPrime; simp [hTraces.2.2.2.2.2.1.2.1]
  · exact hTraces.2.2.2.2.2.1.2.2.2

private theorem patiSalamScalarSpectrum_totalRealScalarCount_eq_integer
    (spectrum : PatiSalamScalarSpectrum) :
    spectrum.totalRealScalarCount = (spectrum.totalRealScalarInteger : ℚ) := by
  have hMultiplets := multiplet_color_dimensions_and_indices
  unfold PatiSalamScalarSpectrum.totalRealScalarCount
    PatiSalamScalarSpectrum.totalRealScalarInteger
    PatiSalamScalarMultiplet.realScalarCount
  rw [hMultiplets.1.1, hMultiplets.2.1.1, hMultiplets.2.2.1.1,
    hMultiplets.2.2.2.1.1, hMultiplets.2.2.2.2.1]
  unfold multipletRealBidoublet multipletComplexBidoublet multipletComplexTenBarTriplet
    multipletComplexRightDoublet multipletRealAdjointFifteen multipletRealSextetSix
    multipletRealSymmetricTwentyPrime
  push_cast
  ring

private theorem litimB1_at_zero_eq_flatSpace
    (scalarCount diracCount vectorCount : ℤ) :
    litimB1 scalarCount diracCount vectorCount 0 =
      flatSpaceGravitonAnomalousDimension scalarCount diracCount vectorCount := by
  unfold litimB1 flatSpaceGravitonAnomalousDimension
  norm_num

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

private theorem litimGravitonAnomalousDimension_eq_neg_two_iff
    (scalarCount diracCount vectorCount : ℤ)
    (newtonCoupling cosmologicalConstant : ℝ)
    (hDenominatorNonzero : 1 - newtonCoupling * litimB2 cosmologicalConstant ≠ 0) :
    litimGravitonAnomalousDimension scalarCount diracCount vectorCount
        newtonCoupling cosmologicalConstant = -2 ↔
      newtonCoupling *
        (litimB1 scalarCount diracCount vectorCount cosmologicalConstant -
          2 * litimB2 cosmologicalConstant) = -2 := by
  unfold litimGravitonAnomalousDimension
  rw [div_eq_iff hDenominatorNonzero]
  constructor <;> intro hEq <;> linarith

private theorem litimB1_sub_two_litimB2_square_completion
    (scalarCount diracCount vectorCount : ℤ)
    (cosmologicalConstant : ℝ)
    (hLambdaNotHalf : 1 - 2 * cosmologicalConstant ≠ 0) :
    let inverseDenominator := 1 / (1 - 2 * cosmologicalConstant)
    litimB1 scalarCount diracCount vectorCount cosmologicalConstant -
        2 * litimB2 cosmologicalConstant =
      (1 / (6 * Real.pi)) *
        (-24 * (inverseDenominator - 5 / 16) ^ 2 +
          ((scalarCount - litimDivergenceScalarCeiling diracCount vectorCount : ℤ) : ℝ) +
          75 / 32) := by
  intro inverseDenominator
  dsimp only [inverseDenominator]
  unfold litimB1 litimB2 litimDivergenceScalarCeiling
  have hPi : Real.pi ≠ 0 := Real.pi_ne_zero
  push_cast
  field_simp [hLambdaNotHalf, hPi]
  ring

private theorem litimUniformPoleFreeScalarCeiling_formula
    (diracCount vectorCount : ℤ) :
    litimUniformPoleFreeScalarCeiling diracCount vectorCount =
      (litimDivergenceScalarCeiling diracCount vectorCount : ℚ) - 75 / 32 := by
  unfold litimUniformPoleFreeScalarCeiling litimDivergenceScalarCeiling
  push_cast
  ring

private theorem litimB1_sub_two_litimB2_uniform_negative_iff
    (scalarCount diracCount vectorCount : ℤ) :
    (∀ cosmologicalConstant : ℝ, cosmologicalConstant < 1 / 2 →
      litimB1 scalarCount diracCount vectorCount cosmologicalConstant -
        2 * litimB2 cosmologicalConstant < 0) ↔
    (scalarCount : ℝ) < (litimUniformPoleFreeScalarCeiling diracCount vectorCount : ℝ) := by
  have hCeilingCast :
      (litimUniformPoleFreeScalarCeiling diracCount vectorCount : ℝ) =
        (litimDivergenceScalarCeiling diracCount vectorCount : ℝ) - 75 / 32 := by
    rw [litimUniformPoleFreeScalarCeiling_formula]
    push_cast
    ring
  have hSixPiPositive : 0 < 6 * Real.pi := by positivity
  constructor
  · intro hAllNegative
    have hAtPeak := hAllNegative (-(11 / 10)) (by norm_num)
    have hCompletion :=
      litimB1_sub_two_litimB2_square_completion scalarCount diracCount vectorCount (-(11 / 10))
        (by norm_num)
    dsimp only at hCompletion
    rw [hCompletion] at hAtPeak
    have hPeakTerm : (1 / (1 - 2 * (-(11 / 10 : ℝ))) - 5 / 16) ^ 2 = 0 := by norm_num
    rw [hPeakTerm] at hAtPeak
    have hFactorPositive : 0 < 1 / (6 * Real.pi) := one_div_pos.2 hSixPiPositive
    have hInnerNegative :
        ((scalarCount - litimDivergenceScalarCeiling diracCount vectorCount : ℤ) : ℝ) +
          75 / 32 < 0 := by
      nlinarith
    push_cast at hInnerNegative
    linarith
  · intro hBelowCeiling cosmologicalConstant hLambdaLessHalf
    have hDenomNonzero : 1 - 2 * cosmologicalConstant ≠ 0 := by linarith
    have hCompletion :=
      litimB1_sub_two_litimB2_square_completion scalarCount diracCount vectorCount
        cosmologicalConstant hDenomNonzero
    dsimp only at hCompletion
    rw [hCompletion]
    have hSquareNonnegative : 0 ≤ (1 / (1 - 2 * cosmologicalConstant) - 5 / 16) ^ 2 := by
      positivity
    have hInnerNegative :
        -24 * (1 / (1 - 2 * cosmologicalConstant) - 5 / 16) ^ 2 +
          ((scalarCount - litimDivergenceScalarCeiling diracCount vectorCount : ℤ) : ℝ) +
          75 / 32 < 0 := by
      push_cast
      linarith
    have hFactorPositive : 0 < 1 / (6 * Real.pi) := one_div_pos.2 hSixPiPositive
    exact mul_neg_of_pos_of_neg hFactorPositive hInnerNegative

private theorem patisalam_48_scalar_finite_lambda_sign_flip_and_poles :
    48 < litimDivergenceScalarCeiling 24 21 ∧
    (litimUniformPoleFreeScalarCeiling 24 21 : ℝ) < 48 ∧
    litimB1 48 24 21 (-(11 / 10)) - 2 * litimB2 (-(11 / 10)) = 11 / (192 * Real.pi) ∧
    0 < litimB1 48 24 21 (-(11 / 10)) - 2 * litimB2 (-(11 / 10)) ∧
    ∃ lambdaLower lambdaUpper : ℝ,
      lambdaLower < -(11 / 10) ∧
      -(11 / 10) < lambdaUpper ∧
      lambdaUpper < 1 / 2 ∧
      litimB1 48 24 21 lambdaLower - 2 * litimB2 lambdaLower = 0 ∧
      litimB1 48 24 21 lambdaUpper - 2 * litimB2 lambdaUpper = 0 := by
  have hPeakValue :
      litimB1 48 24 21 (-(11 / 10)) - 2 * litimB2 (-(11 / 10)) = 11 / (192 * Real.pi) := by
    have hCompletion :=
      litimB1_sub_two_litimB2_square_completion 48 24 21 (-(11 / 10)) (by norm_num)
    dsimp only at hCompletion
    rw [hCompletion]
    have hDiv : litimDivergenceScalarCeiling 24 21 = 50 := by
      norm_num [litimDivergenceScalarCeiling]
    rw [hDiv]
    have hPi : Real.pi ≠ 0 := Real.pi_ne_zero
    push_cast
    field_simp [hPi]
    ring
  have hPeakPositive : 0 < litimB1 48 24 21 (-(11 / 10)) - 2 * litimB2 (-(11 / 10)) := by
    rw [hPeakValue]
    positivity
  refine ⟨by norm_num [litimDivergenceScalarCeiling],
    by norm_num [litimUniformPoleFreeScalarCeiling],
    hPeakValue, hPeakPositive, ?_⟩
  let uLower : ℝ := 5 / 16 - Real.sqrt (11 / 768)
  let uUpper : ℝ := 5 / 16 + Real.sqrt (11 / 768)
  let lambdaLower : ℝ := (1 - 1 / uLower) / 2
  let lambdaUpper : ℝ := (1 - 1 / uUpper) / 2
  have hSqrtPos : 0 < Real.sqrt (11 / 768) := Real.sqrt_pos.2 (by norm_num)
  have hSqrtLt : Real.sqrt (11 / 768) < 5 / 16 := by
    have hSq : Real.sqrt (11 / 768) < Real.sqrt ((5 / 16 : ℝ) ^ 2) :=
      Real.sqrt_lt_sqrt (by norm_num) (by norm_num)
    rwa [Real.sqrt_sq (by norm_num)] at hSq
  have hULowerPos : 0 < uLower := by dsimp only [uLower]; linarith
  have hUUpperPos : 0 < uUpper := by dsimp only [uUpper]; linarith
  have hULowerLtMid : uLower < 5 / 16 := by dsimp only [uLower]; linarith
  have hMidLtUUpper : 5 / 16 < uUpper := by dsimp only [uUpper]; linarith
  have hDenomLower : 1 - 2 * lambdaLower = 1 / uLower := by
    dsimp only [lambdaLower]
    ring
  have hDenomUpper : 1 - 2 * lambdaUpper = 1 / uUpper := by
    dsimp only [lambdaUpper]
    ring
  have hDenomLowerPos : 0 < 1 - 2 * lambdaLower := by
    rw [hDenomLower]
    exact one_div_pos.2 hULowerPos
  have hDenomUpperPos : 0 < 1 - 2 * lambdaUpper := by
    rw [hDenomUpper]
    exact one_div_pos.2 hUUpperPos
  have hInvLower : 1 / (1 - 2 * lambdaLower) = uLower := by
    rw [hDenomLower]
    field_simp [ne_of_gt hULowerPos]
  have hInvUpper : 1 / (1 - 2 * lambdaUpper) = uUpper := by
    rw [hDenomUpper]
    field_simp [ne_of_gt hUUpperPos]
  have hRecipLower : (16 / 5 : ℝ) < 1 / uLower := by
    have hStep := one_div_lt_one_div_of_lt hULowerPos hULowerLtMid
    linarith [show (1 : ℝ) / (5 / 16 : ℝ) = 16 / 5 by norm_num]
  have hRecipUpper : 1 / uUpper < (16 / 5 : ℝ) := by
    have hStep := one_div_lt_one_div_of_lt (by norm_num : (0 : ℝ) < 5 / 16) hMidLtUUpper
    linarith [show (1 : ℝ) / (5 / 16 : ℝ) = 16 / 5 by norm_num]
  have hDiv : litimDivergenceScalarCeiling 24 21 = 50 := by
    norm_num [litimDivergenceScalarCeiling]
  have hSqSqrt : Real.sqrt (11 / 768) ^ 2 = 11 / 768 := Real.sq_sqrt (by norm_num)
  refine ⟨lambdaLower, lambdaUpper, ?_, ?_, ?_, ?_, ?_⟩
  · dsimp only [lambdaLower]; linarith
  · dsimp only [lambdaUpper]; linarith
  · linarith
  · have hCompletion :=
      litimB1_sub_two_litimB2_square_completion 48 24 21 lambdaLower (ne_of_gt hDenomLowerPos)
    dsimp only at hCompletion
    rw [hCompletion, hInvLower, hDiv]
    have hDiff : uLower - 5 / 16 = -Real.sqrt (11 / 768) := by dsimp only [uLower]; ring
    rw [hDiff, neg_sq, hSqSqrt]
    norm_num
  · have hCompletion :=
      litimB1_sub_two_litimB2_square_completion 48 24 21 lambdaUpper (ne_of_gt hDenomUpperPos)
    dsimp only at hCompletion
    rw [hCompletion, hInvUpper, hDiv]
    have hDiff : uUpper - 5 / 16 = Real.sqrt (11 / 768) := by dsimp only [uUpper]; ring
    rw [hDiff, hSqSqrt]
    norm_num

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
Headline Theorem 1: `λ`-dependent 4D Type-II Litim functional renormalization group anti-screening
and uniform all-`λ < 1 / 2` pole-free window bridged to `PatiSalamScalarSpectrum`, together with
`so(6) ≅ su(4)` Cartan generator trace derivations of `T_4(6) = 1, T_4(15) = 4, T_4(20') = 8` and
the `SU(4)_C` Dynkin-index-per-real-scalar efficiency of `(20', 1, 1)_R`.

Scope: Proves:
(1) the exact `λ`-dependent `η_N = -2` fixed-point identity `g (B_1(λ) - 2 B_2(λ)) = -2`, the
    flat-space evaluation `B_1(0) = B_num / (6 π)` and negative-`λ` asymptotic denominator
    `(N_S - N_S^{div}) / (6 π)`, the exact completing-the-square identity
    `B_1(λ) - 2 B_2(λ) = (1 / (6 π)) (-24 (u - 5 / 16)^2 + (N_S - N_S^{div}) + 75 / 32)` with
    `u = 1 / (1 - 2 λ)`, and the sharp uniform all-`λ < 1 / 2` pole-free characterization
    `(∀ λ < 1 / 2, B_1(λ) - 2 B_2(λ) < 0) ↔ N_S < 373 / 32 - 2 N_D + 4 N_V`,
(2) exact `N_D = 24` (`Standard Model + 3 ν_R`) ceilings across the Standard Model + 3 ν_R
    (`N_V = 12`), `SO(5) × SU(3) × U(1)_X` (`N_V = 19`), Pati-Salam `G_{422}` (`N_V = 21`,
    uniform ceiling `1525 / 32 = 47.65625`), and `Spin(10)` (`N_V = 45`),
(3) direct bridge from `PatiSalamScalarSpectrum.totalRealScalarCount` to the FRG ceilings across
    the superseded `(\overline{10}, 1, 3)` spectra (`N_S = 68, 64` failing flat-space anti-screening),
    `CAND_A14` (`N_S = 44`) and `CAND_A12` (`N_S = 46`) strictly clearing BOTH `N_S^{div} = 50` and
    the sharper uniform ceiling `1525 / 32 = 47.65625` (hence `B_1(λ) - 2 B_2(λ) < 0` for all
    `λ < 1 / 2`), and the concrete finite-`λ` sign flip at `λ = -11 / 10` (`u = 5 / 16`) with two
    explicit real poles `λ_- < λ_+ < 1 / 2` for `N_S = 48`,
(4) explicit `so(6) ≅ su(4)` Cartan generator trace derivations of `T_4(4) = 1 / 2`,
    `T_4(6) = T_4(Λ^2(4)) = 1`, `T_4(10) = T_4(Sym^2(4)) = 3`, `T_4(15) = T_4(Λ^2(6)) = 4`, and
    `T_4(20') = T_4(Sym^2_0(6)) = 8` (alongside the general traceless `d - 2`, `d + 2`, `2 d` square
    rules and `6 ⊗ 6 = 1 ⊕ 15 ⊕ 20'`), the universal efficiency law `Δ b_4 / N_S = C_2(R_4) / 90`
    (`T_4^{eff} / N_S = C_2(R_4) / 30`), and the strict efficiency hierarchy proving `(20', 1, 1)_R`
    beats `(\overline{4}, 1, 2)_C` by `16 / 5`, `(6, 1, 1)_R` by `12 / 5`, `(15, 1, 1)_R` by `3 / 2`,
    and `(\overline{10}, 1, 3)_C` by `4 / 3`.

Does not prove: Derivation of the 4D Type-II Litim FRG regulator ansatz `B_1(λ), B_2(λ)` or the
Machacek-Vaughn 1-loop scalar coefficient `1 / 3` from a continuum functional integral, numerical
fixed-point trajectories `(g_*, λ_*, θ_1, θ_2)` of the coupled `(β_g, β_λ)` flow, or numerical 2-loop
RG integration of `M_GUT` and proton lifetime `τ_p`.
-/
theorem thm_patisalam_frg_anti_screening_window_and_20prime_index_efficiency :
    -- (1) Exact lambda-dependent Litim B_1(lambda), B_2(lambda), eta_N = -2, square completion, and sharp uniform ceiling
    ((∀ scalarCount diracCount vectorCount : ℤ,
        litimB1 scalarCount diracCount vectorCount 0 =
          flatSpaceGravitonAnomalousDimension scalarCount diracCount vectorCount ∧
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
          litimDivergenceScalarCeiling diracCount vectorCount + 8 ∧
        litimUniformPoleFreeScalarCeiling diracCount vectorCount =
          (litimDivergenceScalarCeiling diracCount vectorCount : ℚ) - 75 / 32 ∧
        ((∀ cosmologicalConstant : ℝ, cosmologicalConstant < 1 / 2 →
            litimB1 scalarCount diracCount vectorCount cosmologicalConstant -
              2 * litimB2 cosmologicalConstant < 0) ↔
          (scalarCount : ℝ) < (litimUniformPoleFreeScalarCeiling diracCount vectorCount : ℝ))) ∧
     (∀ scalarCount diracCount vectorCount : ℤ,
        ∀ newtonCoupling cosmologicalConstant : ℝ,
        1 - newtonCoupling * litimB2 cosmologicalConstant ≠ 0 →
        (litimGravitonAnomalousDimension scalarCount diracCount vectorCount
            newtonCoupling cosmologicalConstant = -2 ↔
          newtonCoupling *
            (litimB1 scalarCount diracCount vectorCount cosmologicalConstant -
              2 * litimB2 cosmologicalConstant) = -2)) ∧
     (∀ scalarCount diracCount vectorCount : ℤ,
        ∀ cosmologicalConstant : ℝ,
        1 - 2 * cosmologicalConstant ≠ 0 →
        let inverseDenominator := 1 / (1 - 2 * cosmologicalConstant)
        litimB1 scalarCount diracCount vectorCount cosmologicalConstant -
            2 * litimB2 cosmologicalConstant =
          (1 / (6 * Real.pi)) *
            (-24 * (inverseDenominator - 5 / 16) ^ 2 +
              ((scalarCount - litimDivergenceScalarCeiling diracCount vectorCount : ℤ) : ℝ) +
              75 / 32))) ∧
    -- (2) Exact N_D = 24 (Standard Model + 3 nu_R) ceilings across SM + 3 nu_R, SO(5)xSU(3)xU(1)_X, Pati-Salam G_422, and Spin(10)
    ((litimDivergenceScalarCeiling 24 12 = 14 ∧
      litimScreeningScalarCeiling 24 12 = 22 ∧
      litimUniformPoleFreeScalarCeiling 24 12 = 373 / 32 ∧
      flatSpaceAnomalousDimensionNumerator 0 24 12 = -22 ∧
      flatSpaceGravitonAnomalousDimension 0 24 12 < 0) ∧
     (litimDivergenceScalarCeiling 24 19 = 42 ∧
      litimScreeningScalarCeiling 24 19 = 50 ∧
      litimUniformPoleFreeScalarCeiling 24 19 = 1269 / 32 ∧
      flatSpaceAnomalousDimensionNumerator 0 24 19 = -50 ∧
      flatSpaceGravitonAnomalousDimension 0 24 19 < 0) ∧
     (litimDivergenceScalarCeiling 24 21 = 50 ∧
      litimScreeningScalarCeiling 24 21 = 58 ∧
      litimUniformPoleFreeScalarCeiling 24 21 = 1525 / 32 ∧
      flatSpaceAnomalousDimensionNumerator 0 24 21 = -58 ∧
      flatSpaceGravitonAnomalousDimension 0 24 21 < 0) ∧
     (litimDivergenceScalarCeiling 24 45 = 146 ∧
      litimScreeningScalarCeiling 24 45 = 154 ∧
      litimUniformPoleFreeScalarCeiling 24 45 = 4597 / 32 ∧
      flatSpaceAnomalousDimensionNumerator 0 24 45 = -154 ∧
      flatSpaceGravitonAnomalousDimension 0 24 45 < 0)) ∧
    -- (3) Direct bridge from PatiSalamScalarSpectrum.totalRealScalarCount to FRG ceilings plus N_S = 48 finite-lambda sign flip and poles
    ((∀ spectrum : PatiSalamScalarSpectrum,
        spectrum.totalRealScalarCount = (spectrum.totalRealScalarInteger : ℚ)) ∧
     (spectrumSupersededComplexBidoublet.totalRealScalarInteger = 68 ∧
      litimScreeningScalarCeiling 24 21 < spectrumSupersededComplexBidoublet.totalRealScalarInteger ∧
      flatSpaceAnomalousDimensionNumerator
        spectrumSupersededComplexBidoublet.totalRealScalarInteger 24 21 = 10 ∧
      0 < flatSpaceGravitonAnomalousDimension
        spectrumSupersededComplexBidoublet.totalRealScalarInteger 24 21) ∧
     (spectrumSupersededRealBidoublet.totalRealScalarInteger = 64 ∧
      litimScreeningScalarCeiling 24 21 < spectrumSupersededRealBidoublet.totalRealScalarInteger ∧
      flatSpaceAnomalousDimensionNumerator
        spectrumSupersededRealBidoublet.totalRealScalarInteger 24 21 = 6 ∧
      0 < flatSpaceGravitonAnomalousDimension
        spectrumSupersededRealBidoublet.totalRealScalarInteger 24 21) ∧
     (spectrumHybridOrbifoldDoubleTwentyPrime.totalRealScalarInteger = 44 ∧
      (spectrumHybridOrbifoldDoubleTwentyPrime.totalRealScalarInteger : ℝ) <
        (litimUniformPoleFreeScalarCeiling 24 21 : ℝ) ∧
      spectrumHybridOrbifoldDoubleTwentyPrime.totalRealScalarInteger <
        litimDivergenceScalarCeiling 24 21 ∧
      litimDivergenceScalarCeiling 24 21 < litimScreeningScalarCeiling 24 21 ∧
      flatSpaceAnomalousDimensionNumerator
        spectrumHybridOrbifoldDoubleTwentyPrime.totalRealScalarInteger 24 21 = -14 ∧
      flatSpaceGravitonAnomalousDimension
        spectrumHybridOrbifoldDoubleTwentyPrime.totalRealScalarInteger 24 21 < 0 ∧
      asymptoticNegativeLambdaDenominator
        spectrumHybridOrbifoldDoubleTwentyPrime.totalRealScalarInteger 24 21 < 0 ∧
      (∀ cosmologicalConstant : ℝ, cosmologicalConstant < 1 / 2 →
        litimB1 spectrumHybridOrbifoldDoubleTwentyPrime.totalRealScalarInteger
          24 21 cosmologicalConstant - 2 * litimB2 cosmologicalConstant < 0)) ∧
     (spectrumRightDoubletWithTwentyPrimeAndSextet.totalRealScalarInteger = 46 ∧
      (spectrumRightDoubletWithTwentyPrimeAndSextet.totalRealScalarInteger : ℝ) <
        (litimUniformPoleFreeScalarCeiling 24 21 : ℝ) ∧
      spectrumRightDoubletWithTwentyPrimeAndSextet.totalRealScalarInteger <
        litimDivergenceScalarCeiling 24 21 ∧
      flatSpaceAnomalousDimensionNumerator
        spectrumRightDoubletWithTwentyPrimeAndSextet.totalRealScalarInteger 24 21 = -12 ∧
      flatSpaceGravitonAnomalousDimension
        spectrumRightDoubletWithTwentyPrimeAndSextet.totalRealScalarInteger 24 21 < 0 ∧
      asymptoticNegativeLambdaDenominator
        spectrumRightDoubletWithTwentyPrimeAndSextet.totalRealScalarInteger 24 21 < 0 ∧
      (∀ cosmologicalConstant : ℝ, cosmologicalConstant < 1 / 2 →
        litimB1 spectrumRightDoubletWithTwentyPrimeAndSextet.totalRealScalarInteger
          24 21 cosmologicalConstant - 2 * litimB2 cosmologicalConstant < 0)) ∧
     (48 < litimDivergenceScalarCeiling 24 21 ∧
      (litimUniformPoleFreeScalarCeiling 24 21 : ℝ) < 48 ∧
      litimB1 48 24 21 (-(11 / 10)) - 2 * litimB2 (-(11 / 10)) = 11 / (192 * Real.pi) ∧
      0 < litimB1 48 24 21 (-(11 / 10)) - 2 * litimB2 (-(11 / 10)) ∧
      ∃ lambdaLower lambdaUpper : ℝ,
        lambdaLower < -(11 / 10) ∧
        -(11 / 10) < lambdaUpper ∧
        lambdaUpper < 1 / 2 ∧
        litimB1 48 24 21 lambdaLower - 2 * litimB2 lambdaLower = 0 ∧
        litimB1 48 24 21 lambdaUpper - 2 * litimB2 lambdaUpper = 0)) ∧
    -- (4) Exact so(6) = su(4) Cartan generator trace derivation of T_4 and universal SU(4)_C efficiency law
    ((∀ weights : List ℚ, weights.sum = 0 →
        cartanDynkinIndex (exteriorSquareWeights weights) =
          ((weights.length : ℚ) - 2) * cartanDynkinIndex weights ∧
        cartanDynkinIndex (symmetricSquareWeights weights) =
          ((weights.length : ℚ) + 2) * cartanDynkinIndex weights ∧
        cartanDynkinIndex (tensorSquareWeights weights) =
          2 * (weights.length : ℚ) * cartanDynkinIndex weights ∧
        cartanDynkinIndex (tensorSquareWeights weights) =
          cartanDynkinIndex (exteriorSquareWeights weights) +
            cartanDynkinIndex (symmetricSquareWeights weights)) ∧
     ((su4FundamentalCartanWeights.length = 4 ∧
       su4FundamentalCartanWeights.sum = 0 ∧
       cartanDynkinIndex su4FundamentalCartanWeights = 1 / 2) ∧
      ((exteriorSquareWeights su4FundamentalCartanWeights).length = 6 ∧
       cartanDynkinIndex (exteriorSquareWeights su4FundamentalCartanWeights) = 1 ∧
       so6VectorCartanWeights.length = 6 ∧
       so6VectorCartanWeights.sum = 0 ∧
       cartanDynkinIndex so6VectorCartanWeights = 1) ∧
      ((symmetricSquareWeights su4FundamentalCartanWeights).length = 10 ∧
       cartanDynkinIndex (symmetricSquareWeights su4FundamentalCartanWeights) = 3) ∧
      ((exteriorSquareWeights so6VectorCartanWeights).length = 15 ∧
       cartanDynkinIndex (exteriorSquareWeights so6VectorCartanWeights) = 4) ∧
      ((symmetricSquareWeights so6VectorCartanWeights).length = 21 ∧
       so6TracelessSymmetricSquareWeights.length = 20 ∧
       cartanDynkinIndex so6TracelessSymmetricSquareWeights = 8) ∧
      ((tensorSquareWeights so6VectorCartanWeights).length = 36 ∧
       cartanDynkinIndex (tensorSquareWeights so6VectorCartanWeights) = 12)) ∧
     (∀ multiplet : PatiSalamScalarMultiplet,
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
  have hTraces := su4_cartan_trace_evaluations
  have hMultiplets := multiplet_color_dimensions_and_indices
  have hSixtyEight : spectrumSupersededComplexBidoublet.totalRealScalarInteger = 68 := by
    norm_num [spectrumSupersededComplexBidoublet, PatiSalamScalarSpectrum.totalRealScalarInteger]
  have hSixtyFour : spectrumSupersededRealBidoublet.totalRealScalarInteger = 64 := by
    norm_num [spectrumSupersededRealBidoublet, PatiSalamScalarSpectrum.totalRealScalarInteger]
  have hFortyFour : spectrumHybridOrbifoldDoubleTwentyPrime.totalRealScalarInteger = 44 := by
    norm_num [spectrumHybridOrbifoldDoubleTwentyPrime, PatiSalamScalarSpectrum.totalRealScalarInteger]
  have hFortySix : spectrumRightDoubletWithTwentyPrimeAndSextet.totalRealScalarInteger = 46 := by
    norm_num [spectrumRightDoubletWithTwentyPrimeAndSextet,
      PatiSalamScalarSpectrum.totalRealScalarInteger]
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_⟩
    · intro scalarCount diracCount vectorCount
      refine ⟨litimB1_at_zero_eq_flatSpace scalarCount diracCount vectorCount,
        flatSpaceGravitonAnomalousDimension_formula scalarCount diracCount vectorCount,
        flatSpaceGravitonAnomalousDimension_negative_equivalence scalarCount diracCount vectorCount,
        asymptoticNegativeLambdaDenominator_formula scalarCount diracCount vectorCount,
        asymptoticNegativeLambdaDenominator_negative_equivalence scalarCount diracCount vectorCount,
        ?_,
        litimUniformPoleFreeScalarCeiling_formula diracCount vectorCount,
        litimB1_sub_two_litimB2_uniform_negative_iff scalarCount diracCount vectorCount⟩
      unfold litimScreeningScalarCeiling litimDivergenceScalarCeiling
      omega
    · intro scalarCount diracCount vectorCount newtonCoupling cosmologicalConstant hDenom
      exact litimGravitonAnomalousDimension_eq_neg_two_iff
        scalarCount diracCount vectorCount newtonCoupling cosmologicalConstant hDenom
    · intro scalarCount diracCount vectorCount cosmologicalConstant hDenom
      exact litimB1_sub_two_litimB2_square_completion
        scalarCount diracCount vectorCount cosmologicalConstant hDenom
  · refine ⟨⟨?_, ?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_, ?_⟩,
      ⟨?_, ?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_, ?_⟩⟩
    · norm_num [litimDivergenceScalarCeiling]
    · norm_num [litimScreeningScalarCeiling]
    · norm_num [litimUniformPoleFreeScalarCeiling]
    · norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [flatSpaceGravitonAnomalousDimension_negative_equivalence]
      norm_num [litimScreeningScalarCeiling]
    · norm_num [litimDivergenceScalarCeiling]
    · norm_num [litimScreeningScalarCeiling]
    · norm_num [litimUniformPoleFreeScalarCeiling]
    · norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [flatSpaceGravitonAnomalousDimension_negative_equivalence]
      norm_num [litimScreeningScalarCeiling]
    · norm_num [litimDivergenceScalarCeiling]
    · norm_num [litimScreeningScalarCeiling]
    · norm_num [litimUniformPoleFreeScalarCeiling]
    · norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [flatSpaceGravitonAnomalousDimension_negative_equivalence]
      norm_num [litimScreeningScalarCeiling]
    · norm_num [litimDivergenceScalarCeiling]
    · norm_num [litimScreeningScalarCeiling]
    · norm_num [litimUniformPoleFreeScalarCeiling]
    · norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [flatSpaceGravitonAnomalousDimension_negative_equivalence]
      norm_num [litimScreeningScalarCeiling]
  · refine ⟨patiSalamScalarSpectrum_totalRealScalarCount_eq_integer,
      ⟨hSixtyEight, ?_, ?_, ?_⟩, ⟨hSixtyFour, ?_, ?_, ?_⟩,
      ⟨hFortyFour, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩,
      ⟨hFortySix, ?_, ?_, ?_, ?_, ?_, ?_⟩,
      patisalam_48_scalar_finite_lambda_sign_flip_and_poles⟩
    · rw [hSixtyEight]; norm_num [litimScreeningScalarCeiling]
    · rw [hSixtyEight]; norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [hSixtyEight, flatSpaceGravitonAnomalousDimension_formula]
      have hSixPiPositive : 0 < 6 * Real.pi := by positivity
      have hNumeratorPositive : (0 : ℝ) < (flatSpaceAnomalousDimensionNumerator 68 24 21 : ℝ) := by
        norm_num [flatSpaceAnomalousDimensionNumerator]
      exact div_pos hNumeratorPositive hSixPiPositive
    · rw [hSixtyFour]; norm_num [litimScreeningScalarCeiling]
    · rw [hSixtyFour]; norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [hSixtyFour, flatSpaceGravitonAnomalousDimension_formula]
      have hSixPiPositive : 0 < 6 * Real.pi := by positivity
      have hNumeratorPositive : (0 : ℝ) < (flatSpaceAnomalousDimensionNumerator 64 24 21 : ℝ) := by
        norm_num [flatSpaceAnomalousDimensionNumerator]
      exact div_pos hNumeratorPositive hSixPiPositive
    · rw [hFortyFour]; norm_num [litimUniformPoleFreeScalarCeiling]
    · rw [hFortyFour]; norm_num [litimDivergenceScalarCeiling]
    · norm_num [litimDivergenceScalarCeiling, litimScreeningScalarCeiling]
    · rw [hFortyFour]; norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [hFortyFour, flatSpaceGravitonAnomalousDimension_negative_equivalence]
      norm_num [litimScreeningScalarCeiling]
    · rw [hFortyFour, asymptoticNegativeLambdaDenominator_negative_equivalence]
      norm_num [litimDivergenceScalarCeiling]
    · rw [hFortyFour]
      exact (litimB1_sub_two_litimB2_uniform_negative_iff 44 24 21).2
        (by norm_num [litimUniformPoleFreeScalarCeiling])
    · rw [hFortySix]; norm_num [litimUniformPoleFreeScalarCeiling]
    · rw [hFortySix]; norm_num [litimDivergenceScalarCeiling]
    · rw [hFortySix]; norm_num [flatSpaceAnomalousDimensionNumerator]
    · rw [hFortySix, flatSpaceGravitonAnomalousDimension_negative_equivalence]
      norm_num [litimScreeningScalarCeiling]
    · rw [hFortySix, asymptoticNegativeLambdaDenominator_negative_equivalence]
      norm_num [litimDivergenceScalarCeiling]
    · rw [hFortySix]
      exact (litimB1_sub_two_litimB2_uniform_negative_iff 46 24 21).2
        (by norm_num [litimUniformPoleFreeScalarCeiling])
  · refine ⟨cartanDynkinIndex_traceless_square_rules,
      ⟨hTraces.1,
        ⟨hTraces.2.1.1, hTraces.2.1.2.2, hTraces.2.2.2.1.1, hTraces.2.2.2.1.2.1,
          hTraces.2.2.2.1.2.2⟩,
        ⟨hTraces.2.2.1.1, hTraces.2.2.1.2.2⟩,
        ⟨hTraces.2.2.2.2.1.1, hTraces.2.2.2.2.1.2.2⟩,
        ⟨hTraces.2.2.2.2.2.1.1, hTraces.2.2.2.2.2.1.2.1, hTraces.2.2.2.2.2.1.2.2.2⟩,
        hTraces.2.2.2.2.2.2⟩,
      fun multiplet hColor hLeft hRight hReality =>
        universal_color_efficiency_equals_casimir_ratio multiplet hColor hLeft hRight hReality,
      ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · rw [hMultiplets.2.2.1.1, hMultiplets.2.2.2.1.1, hMultiplets.2.2.2.2.1,
        hMultiplets.2.2.1.2, hMultiplets.2.2.2.1.2, hMultiplets.2.2.2.2.2]
      norm_num
    · simp only [PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar,
        PatiSalamScalarMultiplet.effectiveColorDynkinPerRealScalar,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.realScalarCount,
        PatiSalamScalarMultiplet.colorQuadraticCasimir,
        hMultiplets.2.2.2.2.1, hMultiplets.2.2.2.2.2]
      norm_num [multipletRealSymmetricTwentyPrime]
    · simp only [PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar,
        PatiSalamScalarMultiplet.effectiveColorDynkinPerRealScalar,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.realScalarCount,
        hMultiplets.1.1, hMultiplets.1.2]
      norm_num [multipletComplexRightDoublet]
    · simp only [PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar,
        PatiSalamScalarMultiplet.effectiveColorDynkinPerRealScalar,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.realScalarCount,
        hMultiplets.2.1.1, hMultiplets.2.1.2]
      norm_num [multipletComplexTenBarTriplet]
    · simp only [PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar,
        PatiSalamScalarMultiplet.effectiveColorDynkinPerRealScalar,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.realScalarCount,
        hMultiplets.2.2.2.1.1, hMultiplets.2.2.2.1.2]
      norm_num [multipletRealAdjointFifteen]
    · simp only [PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar,
        PatiSalamScalarMultiplet.effectiveColorDynkinPerRealScalar,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.realScalarCount,
        hMultiplets.2.2.1.1, hMultiplets.2.2.1.2]
      norm_num [multipletRealSextetSix]
    · simp only [PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.realScalarCount,
        hMultiplets.1.1, hMultiplets.1.2, hMultiplets.2.1.1, hMultiplets.2.1.2,
        hMultiplets.2.2.1.1, hMultiplets.2.2.1.2, hMultiplets.2.2.2.1.1, hMultiplets.2.2.2.1.2,
        hMultiplets.2.2.2.2.1, hMultiplets.2.2.2.2.2]
      norm_num [multipletRealSymmetricTwentyPrime, multipletComplexRightDoublet,
        multipletRealSextetSix, multipletRealAdjointFifteen, multipletComplexTenBarTriplet]
    · simp only [PatiSalamScalarMultiplet.colorBetaShiftPerRealScalar,
        PatiSalamScalarMultiplet.oneLoopColorBetaShift,
        PatiSalamScalarMultiplet.effectiveColorDynkinIndex,
        PatiSalamScalarMultiplet.realScalarCount,
        hMultiplets.1.1, hMultiplets.1.2, hMultiplets.2.1.1, hMultiplets.2.1.2,
        hMultiplets.2.2.1.1, hMultiplets.2.2.1.2, hMultiplets.2.2.2.1.1, hMultiplets.2.2.2.1.2,
        hMultiplets.2.2.2.2.1, hMultiplets.2.2.2.2.2]
      norm_num [multipletRealSymmetricTwentyPrime, multipletComplexRightDoublet,
        multipletRealSextetSix, multipletRealAdjointFifteen, multipletComplexTenBarTriplet]

/-! ## Section 2: Exact 1-Loop Pati-Salam Gauge Beta Coefficients and Unification Lever Arm -/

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

/-- Exact 1-loop fixed-intermediate-gap 2-coupling (`α_{2L} = α_4`) logarithmic unification span
    `ln(M_GUT / M_PS) = 2 π Δ α^{-1} / (b_{2L} - b_4)` from a held-fixed initial gap
    `Δ α^{-1} = α_{2L}^{-1}(M_PS) - α_4^{-1}(M_PS)`. -/
def oneLoopUnificationLogarithmicSpan
    (couplingGapAtIntermediate betaLeft betaColor : ℝ) : ℝ :=
  2 * Real.pi * couplingGapAtIntermediate / (betaLeft - betaColor)

/-- Determinant `(b_2 - b_3)(b_{2R} - b_{2L}) - (b_{2L} - b_4)((5/3) b_1 - b_2 - (2/3) b_3)` of
    the 1-loop 3-coupling Pati-Salam unification linear system in `(t_PS, t_GUT)`. -/
def oneLoopThreeCouplingDeterminant
    (betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight : ℝ) : ℝ :=
  (betaWeak - betaStrong) * (betaRight - betaLeft) -
    (betaLeft - betaColor) * ((5 / 3 : ℝ) * betaHypercharge - betaWeak - (2 / 3 : ℝ) * betaStrong)

/-- Exact 1-loop 3-coupling self-consistent intermediate logarithmic span `t_PS = ln(M_PS / M_Z)`
    solved from tree-level Pati-Salam matching `α_4^{-1} = α_3^{-1}`, `α_{2L}^{-1} = α_2^{-1}`,
    `α_{2R}^{-1} = (5/3) α_1^{-1} - (2/3) α_3^{-1}`. -/
def oneLoopThreeCouplingIntermediateSpan
    (inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
      betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight : ℝ) : ℝ :=
  let gapWeakStrong := inverseAlphaWeak - inverseAlphaStrong
  let gapRightLeft :=
    (5 / 3 : ℝ) * inverseAlphaHypercharge - inverseAlphaWeak - (2 / 3 : ℝ) * inverseAlphaStrong
  let determinant :=
    oneLoopThreeCouplingDeterminant
      betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight
  2 * Real.pi * ((betaRight - betaLeft) * gapWeakStrong - (betaLeft - betaColor) * gapRightLeft) /
    determinant

/-- Exact 1-loop 3-coupling self-consistent upper logarithmic span `t_GUT = ln(M_GUT / M_PS)`
    solved simultaneously with `t_PS` so all three couplings meet at `M_GUT`. -/
def oneLoopThreeCouplingUnificationSpan
    (inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
      betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight : ℝ) : ℝ :=
  let gapWeakStrong := inverseAlphaWeak - inverseAlphaStrong
  let gapRightLeft :=
    (5 / 3 : ℝ) * inverseAlphaHypercharge - inverseAlphaWeak - (2 / 3 : ℝ) * inverseAlphaStrong
  let slopeRightLeftStandardModel :=
    (5 / 3 : ℝ) * betaHypercharge - betaWeak - (2 / 3 : ℝ) * betaStrong
  let determinant :=
    oneLoopThreeCouplingDeterminant
      betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight
  2 * Real.pi * ((betaWeak - betaStrong) * gapRightLeft -
      slopeRightLeftStandardModel * gapWeakStrong) / determinant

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

private theorem oneLoopThreeCoupling_matches_all_three_couplings
    (inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
      betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight : ℝ)
    (hDeterminantNonzero :
      oneLoopThreeCouplingDeterminant
        betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight ≠ 0) :
    let intermediateSpan :=
      oneLoopThreeCouplingIntermediateSpan
        inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
        betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight
    let unificationSpan :=
      oneLoopThreeCouplingUnificationSpan
        inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
        betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight
    let alphaColorAtUnification :=
      inverseAlphaStrong - (betaStrong / (2 * Real.pi)) * intermediateSpan -
        (betaColor / (2 * Real.pi)) * unificationSpan
    let alphaLeftAtUnification :=
      inverseAlphaWeak - (betaWeak / (2 * Real.pi)) * intermediateSpan -
        (betaLeft / (2 * Real.pi)) * unificationSpan
    let alphaRightAtUnification :=
      ((5 / 3 : ℝ) * inverseAlphaHypercharge - (2 / 3 : ℝ) * inverseAlphaStrong) -
        (((5 / 3 : ℝ) * betaHypercharge - (2 / 3 : ℝ) * betaStrong) / (2 * Real.pi)) *
          intermediateSpan -
        (betaRight / (2 * Real.pi)) * unificationSpan
    alphaLeftAtUnification = alphaColorAtUnification ∧
    alphaRightAtUnification = alphaLeftAtUnification := by
  intro intermediateSpan unificationSpan
    alphaColorAtUnification alphaLeftAtUnification alphaRightAtUnification
  dsimp only [alphaColorAtUnification, alphaLeftAtUnification, alphaRightAtUnification,
    intermediateSpan, unificationSpan,
    oneLoopThreeCouplingIntermediateSpan, oneLoopThreeCouplingUnificationSpan]
  have hPi : Real.pi ≠ 0 := Real.pi_ne_zero
  constructor
  · field_simp [hPi, hDeterminantNonzero]
    unfold oneLoopThreeCouplingDeterminant
    ring
  · field_simp [hPi, hDeterminantNonzero]
    unfold oneLoopThreeCouplingDeterminant
    ring

private theorem oneLoopThreeCouplingIntermediateSpan_decouples_when_left_right_symmetric
    (inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
      betaHypercharge betaWeak betaStrong betaColor betaLeft : ℝ)
    (hSlopeColorNonzero : betaLeft - betaColor ≠ 0)
    (hSlopeStandardModelNonzero :
      (5 / 3 : ℝ) * betaHypercharge - betaWeak - (2 / 3 : ℝ) * betaStrong ≠ 0) :
    oneLoopThreeCouplingIntermediateSpan
        inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
        betaHypercharge betaWeak betaStrong betaColor betaLeft betaLeft =
      2 * Real.pi *
        ((5 / 3 : ℝ) * inverseAlphaHypercharge - inverseAlphaWeak - (2 / 3 : ℝ) * inverseAlphaStrong) /
        ((5 / 3 : ℝ) * betaHypercharge - betaWeak - (2 / 3 : ℝ) * betaStrong) := by
  unfold oneLoopThreeCouplingIntermediateSpan
  dsimp only
  have hDetFactor :
      oneLoopThreeCouplingDeterminant
          betaHypercharge betaWeak betaStrong betaColor betaLeft betaLeft =
        -(betaLeft - betaColor) *
          ((5 / 3 : ℝ) * betaHypercharge - betaWeak - (2 / 3 : ℝ) * betaStrong) := by
    unfold oneLoopThreeCouplingDeterminant
    ring
  rw [hDetFactor]
  set slopeStandardModel :=
    (5 / 3 : ℝ) * betaHypercharge - betaWeak - (2 / 3 : ℝ) * betaStrong
  have hSlopeStandardModel : slopeStandardModel ≠ 0 := hSlopeStandardModelNonzero
  field_simp [hSlopeColorNonzero, hSlopeStandardModel]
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

Scope: Derives from the general 1-loop Pati-Salam gauge-fermion-scalar beta function (with
Cartan-trace-derived `SU(4)_C` Dynkin indices) the exact rational triplets `(b_4, b_{2L}, b_{2R})`
for zero-scalar Pati-Salam (`(-32/3, -10/3, -10/3)`), the superseded `68`-scalar baseline
(`(-23/3, -3, 11/3)`), the `64`-scalar real-bidoublet baseline (`(-23/3, -19/6, 7/2)`), bare `H_R`
(`(-31/3, -19/6, -5/2)`), `CAND_A11` (`(-9, -19/6, -5/2)`), `CAND_A12` (`(-53/6, -19/6, -5/2)`),
and `CAND_A14` (`(-8, -19/6, -19/6)`), proving strict `SU(4)_C` slowdown
`b_4(CAND_A14) > b_4(CAND_A12) > b_4(bare H_R)`, asymptotic freedom in all three factors and exact
left-right symmetry `b_{2L} = b_{2R} = -19/6` on `CAND_A14` (versus loss of `SU(2)_R` asymptotic
freedom `b_{2R} = 11/3 > 0` in the `68`-scalar baseline), the exact 1-loop fixed-intermediate-gap
(`fixed Δ α^{-1}(M_PS)`, 2-coupling `α_{2L} = α_4` matching) span ratios `43 / 29` (`CAND_A14`) and
`43 / 34` (`CAND_A12`), and the exact 1-loop 3-coupling linear algebraic solution `(t_PS, t_GUT)`
showing both simultaneous 3-coupling unification and exact decoupling of `t_PS` from `b_4` when
`b_{2R} = b_{2L}`.

Does not prove: Derivation of the standard Machacek-Vaughn 1-loop coefficients `(-11/3, 2/3, 1/3)`
or multiplet assignments from a continuum path integral, that the fixed-intermediate-gap 2-coupling
span ratios `43 / 29` or `43 / 34` equal full self-consistent 3-coupling unification ratios (since
full self-consistent 3-coupling unification shifts `M_PS` whenever `b_{2R} - b_{2L}` or
`ln(M_GUT / M_PS)` changes), two-loop Machacek-Vaughn matrix contributions, running Yukawa feedback,
or numerical 2-loop `(M_PS, M_GUT, τ_p)` extraction.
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
    -- (3) Exact 1-loop fixed-intermediate-gap 2-coupling (alpha_2L = alpha_4) span ratios (43/29 and 43/34)
    --     and exact 1-loop 3-coupling linear algebraic (t_PS, t_GUT) shift and L-R decoupling formula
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
            (spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaColor : ℝ)) ∧
     (∀ inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
        betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight : ℝ,
        oneLoopThreeCouplingDeterminant
          betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight ≠ 0 →
        let intermediateSpan :=
          oneLoopThreeCouplingIntermediateSpan
            inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
            betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight
        let unificationSpan :=
          oneLoopThreeCouplingUnificationSpan
            inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
            betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight
        inverseAlphaWeak - (betaWeak / (2 * Real.pi)) * intermediateSpan -
            (betaLeft / (2 * Real.pi)) * unificationSpan =
          inverseAlphaStrong - (betaStrong / (2 * Real.pi)) * intermediateSpan -
            (betaColor / (2 * Real.pi)) * unificationSpan ∧
        ((5 / 3 : ℝ) * inverseAlphaHypercharge - (2 / 3 : ℝ) * inverseAlphaStrong) -
            (((5 / 3 : ℝ) * betaHypercharge - (2 / 3 : ℝ) * betaStrong) / (2 * Real.pi)) *
              intermediateSpan -
            (betaRight / (2 * Real.pi)) * unificationSpan =
          inverseAlphaWeak - (betaWeak / (2 * Real.pi)) * intermediateSpan -
            (betaLeft / (2 * Real.pi)) * unificationSpan) ∧
     (∀ inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
        betaHypercharge betaWeak betaStrong betaColor betaLeft : ℝ,
        betaLeft - betaColor ≠ 0 →
        (5 / 3 : ℝ) * betaHypercharge - betaWeak - (2 / 3 : ℝ) * betaStrong ≠ 0 →
        oneLoopThreeCouplingIntermediateSpan
            inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
            betaHypercharge betaWeak betaStrong betaColor betaLeft betaLeft =
          2 * Real.pi *
            ((5 / 3 : ℝ) * inverseAlphaHypercharge - inverseAlphaWeak -
              (2 / 3 : ℝ) * inverseAlphaStrong) /
            ((5 / 3 : ℝ) * betaHypercharge - betaWeak - (2 / 3 : ℝ) * betaStrong))) := by
  have hMultiplets := multiplet_color_dimensions_and_indices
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
    unfold spectrumSupersededComplexBidoublet
      PatiSalamScalarSpectrum.totalRealScalarCount
      PatiSalamScalarSpectrum.oneLoopBetaTriple
      PatiSalamScalarSpectrum.oneLoopBetaColor
      PatiSalamScalarSpectrum.oneLoopBetaLeft
      PatiSalamScalarSpectrum.oneLoopBetaRight
      PatiSalamScalarMultiplet.realScalarCount
      PatiSalamScalarMultiplet.oneLoopColorBetaShift
      PatiSalamScalarMultiplet.oneLoopLeftBetaShift
      PatiSalamScalarMultiplet.oneLoopRightBetaShift
      PatiSalamScalarMultiplet.effectiveColorDynkinIndex
      PatiSalamScalarMultiplet.effectiveLeftDynkinIndex
      PatiSalamScalarMultiplet.effectiveRightDynkinIndex
    rw [hMultiplets.2.1.1, hMultiplets.2.1.2]
    norm_num [multipletComplexBidoublet, multipletComplexTenBarTriplet]
  have hSupersededReal :
      spectrumSupersededRealBidoublet.totalRealScalarCount = 64 ∧
      spectrumSupersededRealBidoublet.oneLoopBetaTriple = (-23 / 3, -19 / 6, 7 / 2) := by
    unfold spectrumSupersededRealBidoublet
      PatiSalamScalarSpectrum.totalRealScalarCount
      PatiSalamScalarSpectrum.oneLoopBetaTriple
      PatiSalamScalarSpectrum.oneLoopBetaColor
      PatiSalamScalarSpectrum.oneLoopBetaLeft
      PatiSalamScalarSpectrum.oneLoopBetaRight
      PatiSalamScalarMultiplet.realScalarCount
      PatiSalamScalarMultiplet.oneLoopColorBetaShift
      PatiSalamScalarMultiplet.oneLoopLeftBetaShift
      PatiSalamScalarMultiplet.oneLoopRightBetaShift
      PatiSalamScalarMultiplet.effectiveColorDynkinIndex
      PatiSalamScalarMultiplet.effectiveLeftDynkinIndex
      PatiSalamScalarMultiplet.effectiveRightDynkinIndex
    rw [hMultiplets.2.1.1, hMultiplets.2.1.2]
    norm_num [multipletRealBidoublet, multipletComplexTenBarTriplet]
  have hBareDoublet :
      spectrumBareRightDoublet.totalRealScalarCount = 20 ∧
      spectrumBareRightDoublet.oneLoopBetaTriple = (-31 / 3, -19 / 6, -5 / 2) := by
    unfold spectrumBareRightDoublet
      PatiSalamScalarSpectrum.totalRealScalarCount
      PatiSalamScalarSpectrum.oneLoopBetaTriple
      PatiSalamScalarSpectrum.oneLoopBetaColor
      PatiSalamScalarSpectrum.oneLoopBetaLeft
      PatiSalamScalarSpectrum.oneLoopBetaRight
      PatiSalamScalarMultiplet.realScalarCount
      PatiSalamScalarMultiplet.oneLoopColorBetaShift
      PatiSalamScalarMultiplet.oneLoopLeftBetaShift
      PatiSalamScalarMultiplet.oneLoopRightBetaShift
      PatiSalamScalarMultiplet.effectiveColorDynkinIndex
      PatiSalamScalarMultiplet.effectiveLeftDynkinIndex
      PatiSalamScalarMultiplet.effectiveRightDynkinIndex
    rw [hMultiplets.1.1, hMultiplets.1.2]
    norm_num [multipletRealBidoublet, multipletComplexRightDoublet]
  have hCandidateEleven :
      spectrumRightDoubletWithTwentyPrime.totalRealScalarCount = 40 ∧
      spectrumRightDoubletWithTwentyPrime.oneLoopBetaTriple = (-9, -19 / 6, -5 / 2) := by
    unfold spectrumRightDoubletWithTwentyPrime
      PatiSalamScalarSpectrum.totalRealScalarCount
      PatiSalamScalarSpectrum.oneLoopBetaTriple
      PatiSalamScalarSpectrum.oneLoopBetaColor
      PatiSalamScalarSpectrum.oneLoopBetaLeft
      PatiSalamScalarSpectrum.oneLoopBetaRight
      PatiSalamScalarMultiplet.realScalarCount
      PatiSalamScalarMultiplet.oneLoopColorBetaShift
      PatiSalamScalarMultiplet.oneLoopLeftBetaShift
      PatiSalamScalarMultiplet.oneLoopRightBetaShift
      PatiSalamScalarMultiplet.effectiveColorDynkinIndex
      PatiSalamScalarMultiplet.effectiveLeftDynkinIndex
      PatiSalamScalarMultiplet.effectiveRightDynkinIndex
    rw [hMultiplets.1.1, hMultiplets.1.2, hMultiplets.2.2.2.2.1, hMultiplets.2.2.2.2.2]
    norm_num [multipletRealBidoublet, multipletComplexRightDoublet,
      multipletRealSymmetricTwentyPrime]
  have hCandidateTwelve :
      spectrumRightDoubletWithTwentyPrimeAndSextet.totalRealScalarCount = 46 ∧
      spectrumRightDoubletWithTwentyPrimeAndSextet.oneLoopBetaTriple = (-53 / 6, -19 / 6, -5 / 2) := by
    unfold spectrumRightDoubletWithTwentyPrimeAndSextet
      PatiSalamScalarSpectrum.totalRealScalarCount
      PatiSalamScalarSpectrum.oneLoopBetaTriple
      PatiSalamScalarSpectrum.oneLoopBetaColor
      PatiSalamScalarSpectrum.oneLoopBetaLeft
      PatiSalamScalarSpectrum.oneLoopBetaRight
      PatiSalamScalarMultiplet.realScalarCount
      PatiSalamScalarMultiplet.oneLoopColorBetaShift
      PatiSalamScalarMultiplet.oneLoopLeftBetaShift
      PatiSalamScalarMultiplet.oneLoopRightBetaShift
      PatiSalamScalarMultiplet.effectiveColorDynkinIndex
      PatiSalamScalarMultiplet.effectiveLeftDynkinIndex
      PatiSalamScalarMultiplet.effectiveRightDynkinIndex
    rw [hMultiplets.1.1, hMultiplets.1.2, hMultiplets.2.2.1.1, hMultiplets.2.2.1.2,
      hMultiplets.2.2.2.2.1, hMultiplets.2.2.2.2.2]
    norm_num [multipletRealBidoublet, multipletComplexRightDoublet,
      multipletRealSextetSix, multipletRealSymmetricTwentyPrime]
  have hCandidateFourteen :
      spectrumHybridOrbifoldDoubleTwentyPrime.totalRealScalarCount = 44 ∧
      spectrumHybridOrbifoldDoubleTwentyPrime.oneLoopBetaTriple = (-8, -19 / 6, -19 / 6) := by
    unfold spectrumHybridOrbifoldDoubleTwentyPrime
      PatiSalamScalarSpectrum.totalRealScalarCount
      PatiSalamScalarSpectrum.oneLoopBetaTriple
      PatiSalamScalarSpectrum.oneLoopBetaColor
      PatiSalamScalarSpectrum.oneLoopBetaLeft
      PatiSalamScalarSpectrum.oneLoopBetaRight
      PatiSalamScalarMultiplet.realScalarCount
      PatiSalamScalarMultiplet.oneLoopColorBetaShift
      PatiSalamScalarMultiplet.oneLoopLeftBetaShift
      PatiSalamScalarMultiplet.oneLoopRightBetaShift
      PatiSalamScalarMultiplet.effectiveColorDynkinIndex
      PatiSalamScalarMultiplet.effectiveLeftDynkinIndex
      PatiSalamScalarMultiplet.effectiveRightDynkinIndex
    rw [hMultiplets.2.2.2.2.1, hMultiplets.2.2.2.2.2]
    norm_num [multipletRealBidoublet, multipletRealSymmetricTwentyPrime]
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
      ?_,
      fun inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
          betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight hDet =>
        oneLoopThreeCoupling_matches_all_three_couplings
          inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
          betaHypercharge betaWeak betaStrong betaColor betaLeft betaRight hDet,
      fun inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
          betaHypercharge betaWeak betaStrong betaColor betaLeft hSlopeColor hSlopeSm =>
        oneLoopThreeCouplingIntermediateSpan_decouples_when_left_right_symmetric
          inverseAlphaHypercharge inverseAlphaWeak inverseAlphaStrong
          betaHypercharge betaWeak betaStrong betaColor betaLeft hSlopeColor hSlopeSm⟩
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

/-- Four warped `AdS_5` bulk fermion transfer-matrix entries `(F_{++}, F_{-+}, F_{+-}, F_{--})`
    at a Euclidean momentum point `Q`. -/
structure FermionTransferEntries where
  plusPlus : ℝ
  minusPlus : ℝ
  plusMinus : ℝ
  minusMinus : ℝ

/-- Exact transfer-matrix Wronskian determinant `W = F_{++} F_{--} - F_{+-} F_{-+}` defined
    directly from the four transfer entries. -/
def FermionTransferEntries.wronskian (entries : FermionTransferEntries) : ℝ :=
  entries.plusPlus * entries.minusMinus - entries.plusMinus * entries.minusPlus

/-- Exact `SO(4)` holographic denominator `Δ_r = q_{++} u_{++} + M_r^2 q_{-+} u_{-+}` for
    infrared-brane mixing mass `M_r`. -/
def holographicSectorDenominator
    (quarkTransfer upTransfer : FermionTransferEntries) (mixingMass : ℝ) : ℝ :=
  quarkTransfer.plusPlus * upTransfer.plusPlus +
    mixingMass ^ 2 * quarkTransfer.minusPlus * upTransfer.minusPlus

/-- Unfactored `SO(4)` holographic left-handed quark kinetic form factor
    `Π_{qr} = (q_{+-} u_{++} + M_r^2 q_{--} u_{-+}) / Δ_r`. -/
def holographicQuarkFormFactor
    (quarkTransfer upTransfer : FermionTransferEntries) (mixingMass : ℝ) : ℝ :=
  (quarkTransfer.plusMinus * upTransfer.plusPlus +
      mixingMass ^ 2 * quarkTransfer.minusMinus * upTransfer.minusPlus) /
    holographicSectorDenominator quarkTransfer upTransfer mixingMass

/-- Unfactored `SO(4)` holographic right-handed up-quark kinetic form factor
    `Π_{ur} = (u_{+-} q_{++} + M_r^2 u_{--} q_{-+}) / Δ_r`. -/
def holographicUpFormFactor
    (quarkTransfer upTransfer : FermionTransferEntries) (mixingMass : ℝ) : ℝ :=
  (upTransfer.plusMinus * quarkTransfer.plusPlus +
      mixingMass ^ 2 * upTransfer.minusMinus * quarkTransfer.minusPlus) /
    holographicSectorDenominator quarkTransfer upTransfer mixingMass

/-- Unfactored `SO(4)` holographic chiral Yukawa form factor
    `M_r^{holo} = M_r √(W_q W_u) / Δ_r` built directly from the transfer Wronskians `W_q, W_u`. -/
def holographicYukawaFormFactor
    (quarkTransfer upTransfer : FermionTransferEntries) (mixingMass : ℝ) : ℝ :=
  mixingMass * Real.sqrt (quarkTransfer.wronskian * upTransfer.wronskian) /
    holographicSectorDenominator quarkTransfer upTransfer mixingMass

/-- Unfactored `MCHM_5` left-handed quark form-factor splitting `Π_1^q = Π_{q1} - Π_{q4}`. -/
def topQuarkSplitting
    (quarkTransfer upTransfer : FermionTransferEntries)
    (mixingMassSinglet mixingMassFourplet : ℝ) : ℝ :=
  holographicQuarkFormFactor quarkTransfer upTransfer mixingMassSinglet -
    holographicQuarkFormFactor quarkTransfer upTransfer mixingMassFourplet

/-- Unfactored `MCHM_5` right-handed up-quark form-factor splitting `Π_1^u = Π_{u1} - Π_{u4}`. -/
def topUpSplitting
    (quarkTransfer upTransfer : FermionTransferEntries)
    (mixingMassSinglet mixingMassFourplet : ℝ) : ℝ :=
  holographicUpFormFactor quarkTransfer upTransfer mixingMassSinglet -
    holographicUpFormFactor quarkTransfer upTransfer mixingMassFourplet

/-- Unfactored `MCHM_5` chiral Yukawa form-factor splitting `M_1^u = M_1^{holo} - M_4^{holo}`. -/
def topYukawaSplitting
    (quarkTransfer upTransfer : FermionTransferEntries)
    (mixingMassSinglet mixingMassFourplet : ℝ) : ℝ :=
  holographicYukawaFormFactor quarkTransfer upTransfer mixingMassSinglet -
    holographicYukawaFormFactor quarkTransfer upTransfer mixingMassFourplet

/-- Exact `2 × 2` `MCHM_5` (`5_q + 5_u`) top-sector Euclidean Dirac-operator determinant
    `det_2(s) = (Π_{q4} + (1 / 2) Π_1^q s)(Π_{u1} - Π_1^u s) + (1 / 2) (M_1^u)^2 s (1 - s)`
    assembled from the unfactored `SO(4)` holographic form factors. -/
def topSectorTwoByTwoDeterminant
    (quarkTransfer upTransfer : FermionTransferEntries)
    (mixingMassSinglet mixingMassFourplet sineSquare : ℝ) : ℝ :=
  let kineticQuarkFourplet :=
    holographicQuarkFormFactor quarkTransfer upTransfer mixingMassFourplet
  let kineticUpSinglet :=
    holographicUpFormFactor quarkTransfer upTransfer mixingMassSinglet
  let splittingQuark :=
    topQuarkSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet
  let splittingUp :=
    topUpSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet
  let yukawaSplitting :=
    topYukawaSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet
  (kineticQuarkFourplet + (1 / 2 : ℝ) * splittingQuark * sineSquare) *
      (kineticUpSinglet - splittingUp * sineSquare) +
    (1 / 2 : ℝ) * yukawaSplitting ^ 2 * sineSquare * (1 - sineSquare)

/-- Normalized `2 × 2` top-sector determinant `det_2(s) / (Π_{q4} Π_{u1})`. -/
def normalizedTopSectorDeterminant
    (quarkTransfer upTransfer : FermionTransferEntries)
    (mixingMassSinglet mixingMassFourplet sineSquare : ℝ) : ℝ :=
  topSectorTwoByTwoDeterminant quarkTransfer upTransfer
      mixingMassSinglet mixingMassFourplet sineSquare /
    (holographicQuarkFormFactor quarkTransfer upTransfer mixingMassFourplet *
      holographicUpFormFactor quarkTransfer upTransfer mixingMassSinglet)

/-- Exact `MCHM_5` top-sector form-factor polynomial coefficients `(F_1, F_2)` derived directly
    from the unfactored `SO(4)` holographic form factors `(Π_{q1}, Π_{q4}, Π_{u1}, Π_{u4},
    M_1^{holo}, M_4^{holo})`. -/
def topFormFactorPolynomialPair
    (quarkTransfer upTransfer : FermionTransferEntries)
    (mixingMassSinglet mixingMassFourplet : ℝ) : ℝ × ℝ :=
  let kineticQuarkFourplet :=
    holographicQuarkFormFactor quarkTransfer upTransfer mixingMassFourplet
  let kineticUpSinglet :=
    holographicUpFormFactor quarkTransfer upTransfer mixingMassSinglet
  let splittingQuark :=
    topQuarkSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet
  let splittingUp :=
    topUpSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet
  let yukawaSplitting :=
    topYukawaSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet
  let zeroPointDeterminant := kineticQuarkFourplet * kineticUpSinglet
  let firstCoefficient :=
    ((1 / 2 : ℝ) * splittingQuark * kineticUpSinglet -
      kineticQuarkFourplet * splittingUp +
      (1 / 2 : ℝ) * yukawaSplitting ^ 2) / zeroPointDeterminant
  let secondCoefficient :=
    (-(1 / 2 : ℝ) * splittingQuark * splittingUp -
      (1 / 2 : ℝ) * yukawaSplitting ^ 2) / zeroPointDeterminant
  (firstCoefficient, secondCoefficient)

/-- Leading two-term trigonometric truncation polynomial `W_trunc(s) = α s + β s^2` in
    `s = sin^2(h / f)` approximating the `MCHM_5` 1-loop Higgs potential. -/
def minimalCompositeHiggsPolynomial
    (linearCoefficient quarticCoefficient sineSquared : ℝ) : ℝ :=
  linearCoefficient * sineSquared + quarticCoefficient * sineSquared ^ 2

/-- Leading two-term trigonometric truncation (effective quartic-in-`sin` potential)
    `V_trunc(h) = α sin^2(h / f) + β sin^4(h / f)` of the `MCHM_5` 1-loop Higgs potential. -/
def minimalCompositeHiggsPotential
    (linearCoefficient quarticCoefficient decayConstant higgsField : ℝ) : ℝ :=
  minimalCompositeHiggsPolynomial linearCoefficient quarticCoefficient
    (Real.sin (higgsField / decayConstant) ^ 2)

/-- First derivative `V_trunc'(h)` of the leading two-term trigonometric truncation
    `V_trunc(h) = α sin^2(h / f) + β sin^4(h / f)`. -/
def minimalCompositeHiggsFirstDerivative
    (linearCoefficient quarticCoefficient decayConstant higgsField : ℝ) : ℝ :=
  (linearCoefficient + 2 * quarticCoefficient * Real.sin (higgsField / decayConstant) ^ 2) *
    (2 * Real.sin (higgsField / decayConstant) *
      Real.cos (higgsField / decayConstant) / decayConstant)

/-- Second derivative `V_trunc''(h)` of the leading two-term trigonometric truncation
    `V_trunc(h) = α sin^2(h / f) + β sin^4(h / f)`. -/
def minimalCompositeHiggsSecondDerivative
    (linearCoefficient quarticCoefficient decayConstant higgsField : ℝ) : ℝ :=
  (2 * quarticCoefficient) *
      (2 * Real.sin (higgsField / decayConstant) *
        Real.cos (higgsField / decayConstant) / decayConstant) ^ 2 +
    (linearCoefficient + 2 * quarticCoefficient * Real.sin (higgsField / decayConstant) ^ 2) *
      (2 * (Real.cos (higgsField / decayConstant) ^ 2 -
        Real.sin (higgsField / decayConstant) ^ 2) / decayConstant ^ 2)

/-- Exact interior stationary sine-squared coordinate `s_* = -α / (2 β)` of the leading
    two-term trigonometric truncation `V_trunc(h) = α sin^2(h / f) + β sin^4(h / f)`. -/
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

private theorem holographic_top_wronskian_factorizations_and_determinant
    (quarkTransfer upTransfer : FermionTransferEntries)
    (mixingMassSinglet mixingMassFourplet : ℝ)
    (hDeltaSinglet :
      holographicSectorDenominator quarkTransfer upTransfer mixingMassSinglet ≠ 0)
    (hDeltaFourplet :
      holographicSectorDenominator quarkTransfer upTransfer mixingMassFourplet ≠ 0)
    (hKineticQuarkFourplet :
      holographicQuarkFormFactor quarkTransfer upTransfer mixingMassFourplet ≠ 0)
    (hKineticUpSinglet :
      holographicUpFormFactor quarkTransfer upTransfer mixingMassSinglet ≠ 0)
    (hQuarkWronskianNonnegative : 0 ≤ quarkTransfer.wronskian)
    (hUpWronskianNonnegative : 0 ≤ upTransfer.wronskian) :
    let deltaSinglet := holographicSectorDenominator quarkTransfer upTransfer mixingMassSinglet
    let deltaFourplet := holographicSectorDenominator quarkTransfer upTransfer mixingMassFourplet
    let polynomialPair :=
      topFormFactorPolynomialPair quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet
    topQuarkSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet =
      (mixingMassSinglet ^ 2 - mixingMassFourplet ^ 2) * quarkTransfer.wronskian *
        upTransfer.minusPlus * upTransfer.plusPlus / (deltaSinglet * deltaFourplet) ∧
    topUpSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet =
      (mixingMassSinglet ^ 2 - mixingMassFourplet ^ 2) * upTransfer.wronskian *
        quarkTransfer.minusPlus * quarkTransfer.plusPlus / (deltaSinglet * deltaFourplet) ∧
    topYukawaSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet =
      (mixingMassSinglet - mixingMassFourplet) *
        (quarkTransfer.plusPlus * upTransfer.plusPlus -
          mixingMassSinglet * mixingMassFourplet * quarkTransfer.minusPlus * upTransfer.minusPlus) *
        Real.sqrt (quarkTransfer.wronskian * upTransfer.wronskian) /
        (deltaSinglet * deltaFourplet) ∧
    topYukawaSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet ^ 2 =
      ((mixingMassSinglet - mixingMassFourplet) *
        (quarkTransfer.plusPlus * upTransfer.plusPlus -
          mixingMassSinglet * mixingMassFourplet * quarkTransfer.minusPlus * upTransfer.minusPlus)) ^ 2 *
        (quarkTransfer.wronskian * upTransfer.wronskian) /
        (deltaSinglet * deltaFourplet) ^ 2 ∧
    (∀ sineSquare : ℝ,
      normalizedTopSectorDeterminant quarkTransfer upTransfer
          mixingMassSinglet mixingMassFourplet sineSquare =
        1 + polynomialPair.1 * sineSquare + polynomialPair.2 * sineSquare ^ 2) ∧
    (mixingMassSinglet = mixingMassFourplet →
      polynomialPair.1 = 0 ∧
      polynomialPair.2 = 0 ∧
      ∀ sineSquare : ℝ,
        normalizedTopSectorDeterminant quarkTransfer upTransfer
          mixingMassSinglet mixingMassFourplet sineSquare = 1) := by
  intro deltaSinglet deltaFourplet polynomialPair
  have hQuarkSplit :
      topQuarkSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet =
        (mixingMassSinglet ^ 2 - mixingMassFourplet ^ 2) * quarkTransfer.wronskian *
          upTransfer.minusPlus * upTransfer.plusPlus / (deltaSinglet * deltaFourplet) := by
    dsimp only [deltaSinglet, deltaFourplet]
    unfold topQuarkSplitting holographicQuarkFormFactor
    field_simp [hDeltaSinglet, hDeltaFourplet]
    unfold holographicSectorDenominator FermionTransferEntries.wronskian
    ring
  have hUpSplit :
      topUpSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet =
        (mixingMassSinglet ^ 2 - mixingMassFourplet ^ 2) * upTransfer.wronskian *
          quarkTransfer.minusPlus * quarkTransfer.plusPlus / (deltaSinglet * deltaFourplet) := by
    dsimp only [deltaSinglet, deltaFourplet]
    unfold topUpSplitting holographicUpFormFactor
    field_simp [hDeltaSinglet, hDeltaFourplet]
    unfold holographicSectorDenominator FermionTransferEntries.wronskian
    ring
  have hYukawaSplit :
      topYukawaSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet =
        (mixingMassSinglet - mixingMassFourplet) *
          (quarkTransfer.plusPlus * upTransfer.plusPlus -
            mixingMassSinglet * mixingMassFourplet * quarkTransfer.minusPlus * upTransfer.minusPlus) *
          Real.sqrt (quarkTransfer.wronskian * upTransfer.wronskian) /
          (deltaSinglet * deltaFourplet) := by
    dsimp only [deltaSinglet, deltaFourplet]
    unfold topYukawaSplitting holographicYukawaFormFactor
    field_simp [hDeltaSinglet, hDeltaFourplet]
    unfold holographicSectorDenominator
    ring
  have hYukawaSquare :
      topYukawaSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet ^ 2 =
        ((mixingMassSinglet - mixingMassFourplet) *
          (quarkTransfer.plusPlus * upTransfer.plusPlus -
            mixingMassSinglet * mixingMassFourplet * quarkTransfer.minusPlus * upTransfer.minusPlus)) ^ 2 *
          (quarkTransfer.wronskian * upTransfer.wronskian) /
          (deltaSinglet * deltaFourplet) ^ 2 := by
    rw [hYukawaSplit, div_pow, mul_pow,
      Real.sq_sqrt (mul_nonneg hQuarkWronskianNonnegative hUpWronskianNonnegative)]
  have hDeterminantExpansion :
      ∀ sineSquare : ℝ,
        normalizedTopSectorDeterminant quarkTransfer upTransfer
            mixingMassSinglet mixingMassFourplet sineSquare =
          1 + polynomialPair.1 * sineSquare + polynomialPair.2 * sineSquare ^ 2 := by
    intro sineSquare
    dsimp only [polynomialPair]
    unfold normalizedTopSectorDeterminant topSectorTwoByTwoDeterminant topFormFactorPolynomialPair
    dsimp only
    field_simp [hKineticQuarkFourplet, hKineticUpSinglet]
    ring
  refine ⟨hQuarkSplit, hUpSplit, hYukawaSplit, hYukawaSquare, hDeterminantExpansion, ?_⟩
  intro hEqualMass
  have hQuarkZero :
      topQuarkSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet = 0 := by
    rw [hQuarkSplit, hEqualMass]
    simp
  have hUpZero :
      topUpSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet = 0 := by
    rw [hUpSplit, hEqualMass]
    simp
  have hYukawaZero :
      topYukawaSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet = 0 := by
    rw [hYukawaSplit, hEqualMass]
    simp
  have hFirstZero : polynomialPair.1 = 0 := by
    dsimp only [polynomialPair]
    unfold topFormFactorPolynomialPair
    dsimp only
    rw [hQuarkZero, hUpZero, hYukawaZero]
    field_simp [hKineticQuarkFourplet, hKineticUpSinglet]
    ring
  have hSecondZero : polynomialPair.2 = 0 := by
    dsimp only [polynomialPair]
    unfold topFormFactorPolynomialPair
    dsimp only
    rw [hQuarkZero, hUpZero, hYukawaZero]
    field_simp [hKineticQuarkFourplet, hKineticUpSinglet]
    ring
  refine ⟨hFirstZero, hSecondZero, ?_⟩
  intro sineSquare
  rw [hDeterminantExpansion sineSquare, hFirstZero, hSecondZero]
  ring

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

private theorem hasDerivativeAt_sine_squared_jacobian_over_decayConstant
    (decayConstant higgsField : ℝ)
    (hDecayNonzero : decayConstant ≠ 0) :
    HasDerivAt
      (fun value =>
        2 * Real.sin (value / decayConstant) *
          Real.cos (value / decayConstant) / decayConstant)
      (2 * (Real.cos (higgsField / decayConstant) ^ 2 -
        Real.sin (higgsField / decayConstant) ^ 2) / decayConstant ^ 2)
      higgsField := by
  have hSine := hasDerivativeAt_sine_over_decayConstant decayConstant higgsField
  have hCosine := hasDerivativeAt_cosine_over_decayConstant decayConstant higgsField
  have hProduct := ((hSine.const_mul 2).mul hCosine).div_const decayConstant
  refine hProduct.congr_deriv ?_
  field_simp [hDecayNonzero]
  ring

private theorem general_composite_sine_squared_potential_curvature
    (potentialOfSineSquare potentialFirstDerivative : ℝ → ℝ)
    (secondDerivativeAtMinimum decayConstant higgsField neighborhoodRadius : ℝ)
    (hDecayNonzero : decayConstant ≠ 0)
    (hRadiusPositive : 0 < neighborhoodRadius)
    (hLocalFirstDerivative :
      ∀ coordinate : ℝ,
        |coordinate - Real.sin (higgsField / decayConstant) ^ 2| < neighborhoodRadius →
        HasDerivAt potentialOfSineSquare (potentialFirstDerivative coordinate) coordinate)
    (hStationary :
      potentialFirstDerivative (Real.sin (higgsField / decayConstant) ^ 2) = 0)
    (hSecondDerivative :
      HasDerivAt potentialFirstDerivative secondDerivativeAtMinimum
        (Real.sin (higgsField / decayConstant) ^ 2)) :
    let stationarySquare := Real.sin (higgsField / decayConstant) ^ 2
    HasDerivAt
      (fun field => potentialOfSineSquare (Real.sin (field / decayConstant) ^ 2))
      0 higgsField ∧
    (∀ field : ℝ,
      |Real.sin (field / decayConstant) ^ 2 - stationarySquare| < neighborhoodRadius →
      HasDerivAt
        (fun value => potentialOfSineSquare (Real.sin (value / decayConstant) ^ 2))
        (potentialFirstDerivative (Real.sin (field / decayConstant) ^ 2) *
          (2 * Real.sin (field / decayConstant) *
            Real.cos (field / decayConstant) / decayConstant))
        field) ∧
    HasDerivAt
      (fun field =>
        potentialFirstDerivative (Real.sin (field / decayConstant) ^ 2) *
          (2 * Real.sin (field / decayConstant) *
            Real.cos (field / decayConstant) / decayConstant))
      ((4 / decayConstant ^ 2) * stationarySquare * (1 - stationarySquare) *
        secondDerivativeAtMinimum)
      higgsField := by
  intro stationarySquare
  have hLocalChain :
      ∀ field : ℝ,
        |Real.sin (field / decayConstant) ^ 2 - stationarySquare| < neighborhoodRadius →
        HasDerivAt
          (fun value => potentialOfSineSquare (Real.sin (value / decayConstant) ^ 2))
          (potentialFirstDerivative (Real.sin (field / decayConstant) ^ 2) *
            (2 * Real.sin (field / decayConstant) *
              Real.cos (field / decayConstant) / decayConstant))
          field := by
    intro field hInBall
    have hOuter := hLocalFirstDerivative (Real.sin (field / decayConstant) ^ 2) hInBall
    have hInner := hasDerivativeAt_sine_squared_over_decayConstant decayConstant field
    exact hOuter.comp field hInner
  have hAtMinimum :
      HasDerivAt
        (fun field => potentialOfSineSquare (Real.sin (field / decayConstant) ^ 2))
        0 higgsField := by
    have hBallZero : |Real.sin (higgsField / decayConstant) ^ 2 - stationarySquare| <
        neighborhoodRadius := by
      dsimp only [stationarySquare]
      simpa using hRadiusPositive
    have hRaw := hLocalChain higgsField hBallZero
    exact hRaw.congr_deriv (by rw [hStationary, zero_mul])
  have hLeft :
      HasDerivAt
        (fun field => potentialFirstDerivative (Real.sin (field / decayConstant) ^ 2))
        (secondDerivativeAtMinimum *
          (2 * Real.sin (higgsField / decayConstant) *
            Real.cos (higgsField / decayConstant) / decayConstant))
        higgsField :=
    hSecondDerivative.comp higgsField
      (hasDerivativeAt_sine_squared_over_decayConstant decayConstant higgsField)
  have hRight :=
    hasDerivativeAt_sine_squared_jacobian_over_decayConstant decayConstant higgsField hDecayNonzero
  have hProduct := hLeft.mul hRight
  have hFunctionEqual :
      ((fun field => potentialFirstDerivative (Real.sin (field / decayConstant) ^ 2)) *
        fun field =>
          2 * Real.sin (field / decayConstant) *
            Real.cos (field / decayConstant) / decayConstant) =
      (fun field =>
        potentialFirstDerivative (Real.sin (field / decayConstant) ^ 2) *
          (2 * Real.sin (field / decayConstant) *
            Real.cos (field / decayConstant) / decayConstant)) := by
    funext value
    rfl
  rw [hFunctionEqual] at hProduct
  have hCosineSquare :
      Real.cos (higgsField / decayConstant) ^ 2 = 1 - stationarySquare := by
    dsimp only [stationarySquare]
    have hPythagorean := Real.sin_sq_add_cos_sq (higgsField / decayConstant)
    linarith
  have hSecondAtMinimum :
      HasDerivAt
        (fun field =>
          potentialFirstDerivative (Real.sin (field / decayConstant) ^ 2) *
            (2 * Real.sin (field / decayConstant) *
              Real.cos (field / decayConstant) / decayConstant))
        ((4 / decayConstant ^ 2) * stationarySquare * (1 - stationarySquare) *
          secondDerivativeAtMinimum)
        higgsField := by
    refine hProduct.congr_deriv ?_
    rw [hStationary, zero_mul, add_zero]
    have hSquareFactor :
        secondDerivativeAtMinimum *
            (2 * Real.sin (higgsField / decayConstant) *
              Real.cos (higgsField / decayConstant) / decayConstant) *
            (2 * Real.sin (higgsField / decayConstant) *
              Real.cos (higgsField / decayConstant) / decayConstant) =
          (4 / decayConstant ^ 2) *
            (Real.sin (higgsField / decayConstant) ^ 2 *
              Real.cos (higgsField / decayConstant) ^ 2) *
            secondDerivativeAtMinimum := by
      field_simp [hDecayNonzero]
      ring
    rw [hSquareFactor, hCosineSquare]
    dsimp only [stationarySquare]
    ring
  exact ⟨hAtMinimum, hLocalChain, hSecondAtMinimum⟩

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
  have hSineSquare :=
    hasDerivativeAt_sine_squared_over_decayConstant decayConstant higgsField
  have hLeftFactor :
      HasDerivAt
        (fun value =>
          linearCoefficient + 2 * quarticCoefficient * Real.sin (value / decayConstant) ^ 2)
        ((2 * quarticCoefficient) *
          (2 * Real.sin (higgsField / decayConstant) *
            Real.cos (higgsField / decayConstant) / decayConstant))
        higgsField :=
    (hSineSquare.const_mul (2 * quarticCoefficient)).const_add linearCoefficient
  have hRightFactor :=
    hasDerivativeAt_sine_squared_jacobian_over_decayConstant decayConstant higgsField hDecayNonzero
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
  have hLinearCancel :
      linearCoefficient + 2 * quarticCoefficient * Real.sin (higgsField / decayConstant) ^ 2 = 0 := by
    rw [hAtStationary]
    unfold minimalCompositeHiggsStationarySquare
    field_simp [ne_of_gt hQuarticPositive]
    ring
  have hPolynomialFirst :
      ∀ coordinate : ℝ,
        |coordinate - Real.sin (higgsField / decayConstant) ^ 2| < 1 →
        HasDerivAt
          (minimalCompositeHiggsPolynomial linearCoefficient quarticCoefficient)
          (linearCoefficient + 2 * quarticCoefficient * coordinate)
          coordinate := by
    intro coordinate _
    have hTermOne := (hasDerivAt_id coordinate).const_mul linearCoefficient
    have hTermTwo := ((hasDerivAt_id coordinate).pow 2).const_mul quarticCoefficient
    have hSum := hTermOne.add hTermTwo
    have hFunEq :
        ((fun y => linearCoefficient * id y) + fun y => quarticCoefficient * (id ^ 2) y) =
        minimalCompositeHiggsPolynomial linearCoefficient quarticCoefficient := by
      funext value
      rfl
    rw [hFunEq] at hSum
    exact hSum.congr_deriv (by simp [id]; ring)
  have hPolynomialSecond :
      HasDerivAt
        (fun coordinate => linearCoefficient + 2 * quarticCoefficient * coordinate)
        (2 * quarticCoefficient)
        (Real.sin (higgsField / decayConstant) ^ 2) := by
    have hRaw :=
      ((hasDerivAt_id (Real.sin (higgsField / decayConstant) ^ 2)).const_mul
        (2 * quarticCoefficient)).const_add linearCoefficient
    exact hRaw.congr_deriv (by ring)
  have hGeneral :=
    general_composite_sine_squared_potential_curvature
      (minimalCompositeHiggsPolynomial linearCoefficient quarticCoefficient)
      (fun coordinate => linearCoefficient + 2 * quarticCoefficient * coordinate)
      (2 * quarticCoefficient) decayConstant higgsField 1
      hDecayNonzero (by norm_num) hPolynomialFirst hLinearCancel hPolynomialSecond
  have hDirect :=
    hasDerivativeAt_minimalCompositeHiggsFirstDerivative
      linearCoefficient quarticCoefficient decayConstant higgsField hDecayNonzero
  have hEqualDeriv :
      minimalCompositeHiggsSecondDerivative
          linearCoefficient quarticCoefficient decayConstant higgsField =
        (4 / decayConstant ^ 2) * Real.sin (higgsField / decayConstant) ^ 2 *
          (1 - Real.sin (higgsField / decayConstant) ^ 2) * (2 * quarticCoefficient) :=
    hDirect.unique hGeneral.2.2
  have hCurvatureFormula :
      minimalCompositeHiggsSecondDerivative
          linearCoefficient quarticCoefficient decayConstant higgsField =
        (8 * quarticCoefficient / decayConstant ^ 2) *
          stationarySquare * (1 - stationarySquare) := by
    rw [hEqualDeriv, hAtStationary]
    dsimp only [stationarySquare]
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
Headline Theorem 3: Holographic `SO(5) / SO(4)` gauge-Higgs unification UV-brane unitarity bound,
unfactored holographic `SO(5)` Goldstone protection, general composite-Higgs curvature theorem, and
leading two-term trigonometric truncation electroweak minimum.

Scope: Proves:
(1) the exact holographic UV-brane ghost-freedom equivalence
    `1 / g_2^2 - (k L) / g_*^2 ≥ 0 ↔ g_*^2 ≥ g_2^2 (k L) ↔ g_* ≥ g_2 √(k L)` (and exact equality
    at the tree-matched boundary `g_* = g_2 √(k L)`), together with the induced decay-constant
    ceiling `f = 2 M_IR / g_* ≤ 2 M_IR / (g_2 √(k L))` and electroweak misalignment lower bound
    `ξ = (v / f)^2 ≥ g_2^2 (k L) v^2 / (4 M_IR^2)`,
(2) exact Wronskian factorizations of the unfactored `SO(4)` holographic form-factor splittings
    `Π_1^q = Π_{q1} - Π_{q4}`, `Π_1^u = Π_{u1} - Π_{u4}`, and `M_1^u = M_1^{holo} - M_4^{holo}`
    (with `W := F_{++} F_{--} - F_{+-} F_{-+}`), the exact normalized `2 × 2` top-sector determinant
    polynomial identity `((Π_{q4} + (1 / 2) Π_1^q s)(Π_{u1} - Π_1^u s) + (1 / 2) (M_1^u)^2 s (1 - s)) /
    (Π_{q4} Π_{u1}) = 1 + F_1 s + F_2 s^2` for all `s : ℝ`, and the resulting `SO(5)` Goldstone
    shift-symmetry protection `M_1 = M_4 → F_1 = 0 ∧ F_2 = 0 ∧ det_2(s) / (Π_{q4} Π_{u1}) = 1`
    under explicit nonvanishing denominator hypotheses (`Δ_1 ≠ 0, Δ_4 ≠ 0, Π_{q4} ≠ 0, Π_{u1} ≠ 0,
    0 ≤ W_q, 0 ≤ W_u`),
(3) the general Mathlib `HasDerivAt` chain-rule curvature theorem: for any `W : ℝ → ℝ`
    differentiable near `s_* = sin^2(h_* / f)` with `W'(s_*) = 0` and `HasDerivAt W' w_2 s_*`, the
    composite potential `h ↦ W(sin^2(h / f))` has first derivative `0` and second derivative
    `(4 / f^2) s_* (1 - s_*) w_2` at `h_*` (applying directly to the full logarithmic 1-loop
    Coleman-Weinberg potential as well as polynomial truncations),
(4) instantiation on the leading two-term trigonometric truncation (effective quartic-in-`sin`
    potential) `V_trunc(h) = α sin²(h / f) + β sin⁴(h / f)`, proving Mathlib `HasDerivAt` first and
    second derivatives, tachyonic curvature `V_trunc''(0) = 2 α / f² < 0` at the symmetric origin,
    global square-completion lower bound `V_trunc(h) - (-α² / (4 β)) = β (sin²(h / f) - s_*)² ≥ 0`,
    uniqueness of the interior stationary value `s_* = -α / (2 β) ∈ (0, 1)`, existence of an
    interior electroweak vacuum `h_* = f arcsin(√s_*) ∈ (0, (π / 2) f)`, and strictly positive
    curvature `V_trunc''(h_*) = (8 β / f²) s_* (1 - s_*) > 0` recovered via the general curvature
    theorem.

Does not prove: Derivation of the warped `AdS_5` holographic matching relations
`1 / g_2^2 = (k L) / g_*^2 + r_UV`, `f = 2 M_IR / g_*`, or the `MCHM_5` `5_q + 5_u` `2 × 2`
top-sector determinant structure from a 5D bulk action. Also does not prove that the leading
two-term trigonometric truncation `V_trunc(h) = α sin^2(h / f) + β sin^4(h / f)` equals the full
logarithmic 1-loop Coleman-Weinberg integral (which contains non-analytic `s^2 ln s` infrared
logarithms and higher `sin^{2 n}(h / f)` harmonics), numerical 64-point Gauss-Legendre integration
of the warped `AdS_5` modified-Bessel form factors, numerical top-partner Bessel roots `m_{T'}`, or
numerical Barbieri-Giudice fine-tuning `Δ_BG`.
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
    -- (2) Unfactored holographic Wronskian factorizations, 2x2 determinant polynomial, and SO(5) Goldstone protection
    (∀ quarkTransfer upTransfer : FermionTransferEntries,
        ∀ mixingMassSinglet mixingMassFourplet : ℝ,
        holographicSectorDenominator quarkTransfer upTransfer mixingMassSinglet ≠ 0 →
        holographicSectorDenominator quarkTransfer upTransfer mixingMassFourplet ≠ 0 →
        holographicQuarkFormFactor quarkTransfer upTransfer mixingMassFourplet ≠ 0 →
        holographicUpFormFactor quarkTransfer upTransfer mixingMassSinglet ≠ 0 →
        0 ≤ quarkTransfer.wronskian →
        0 ≤ upTransfer.wronskian →
        let deltaSinglet := holographicSectorDenominator quarkTransfer upTransfer mixingMassSinglet
        let deltaFourplet := holographicSectorDenominator quarkTransfer upTransfer mixingMassFourplet
        let polynomialPair :=
          topFormFactorPolynomialPair quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet
        topQuarkSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet =
          (mixingMassSinglet ^ 2 - mixingMassFourplet ^ 2) * quarkTransfer.wronskian *
            upTransfer.minusPlus * upTransfer.plusPlus / (deltaSinglet * deltaFourplet) ∧
        topUpSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet =
          (mixingMassSinglet ^ 2 - mixingMassFourplet ^ 2) * upTransfer.wronskian *
            quarkTransfer.minusPlus * quarkTransfer.plusPlus / (deltaSinglet * deltaFourplet) ∧
        topYukawaSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet =
          (mixingMassSinglet - mixingMassFourplet) *
            (quarkTransfer.plusPlus * upTransfer.plusPlus -
              mixingMassSinglet * mixingMassFourplet * quarkTransfer.minusPlus * upTransfer.minusPlus) *
            Real.sqrt (quarkTransfer.wronskian * upTransfer.wronskian) /
            (deltaSinglet * deltaFourplet) ∧
        topYukawaSplitting quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet ^ 2 =
          ((mixingMassSinglet - mixingMassFourplet) *
            (quarkTransfer.plusPlus * upTransfer.plusPlus -
              mixingMassSinglet * mixingMassFourplet * quarkTransfer.minusPlus * upTransfer.minusPlus)) ^ 2 *
            (quarkTransfer.wronskian * upTransfer.wronskian) /
            (deltaSinglet * deltaFourplet) ^ 2 ∧
        (∀ sineSquare : ℝ,
          normalizedTopSectorDeterminant quarkTransfer upTransfer
              mixingMassSinglet mixingMassFourplet sineSquare =
            1 + polynomialPair.1 * sineSquare + polynomialPair.2 * sineSquare ^ 2) ∧
        (mixingMassSinglet = mixingMassFourplet →
          polynomialPair.1 = 0 ∧
          polynomialPair.2 = 0 ∧
          ∀ sineSquare : ℝ,
            normalizedTopSectorDeterminant quarkTransfer upTransfer
              mixingMassSinglet mixingMassFourplet sineSquare = 1)) ∧
    -- (3) General Mathlib HasDerivAt chain-rule curvature theorem for any W(sin^2(h / f))
    (∀ potentialOfSineSquare potentialFirstDerivative : ℝ → ℝ,
        ∀ secondDerivativeAtMinimum decayConstant higgsField neighborhoodRadius : ℝ,
        decayConstant ≠ 0 →
        0 < neighborhoodRadius →
        (∀ coordinate : ℝ,
          |coordinate - Real.sin (higgsField / decayConstant) ^ 2| < neighborhoodRadius →
          HasDerivAt potentialOfSineSquare (potentialFirstDerivative coordinate) coordinate) →
        potentialFirstDerivative (Real.sin (higgsField / decayConstant) ^ 2) = 0 →
        HasDerivAt potentialFirstDerivative secondDerivativeAtMinimum
          (Real.sin (higgsField / decayConstant) ^ 2) →
        let stationarySquare := Real.sin (higgsField / decayConstant) ^ 2
        HasDerivAt
          (fun field => potentialOfSineSquare (Real.sin (field / decayConstant) ^ 2))
          0 higgsField ∧
        (∀ field : ℝ,
          |Real.sin (field / decayConstant) ^ 2 - stationarySquare| < neighborhoodRadius →
          HasDerivAt
            (fun value => potentialOfSineSquare (Real.sin (value / decayConstant) ^ 2))
            (potentialFirstDerivative (Real.sin (field / decayConstant) ^ 2) *
              (2 * Real.sin (field / decayConstant) *
                Real.cos (field / decayConstant) / decayConstant))
            field) ∧
        HasDerivAt
          (fun field =>
            potentialFirstDerivative (Real.sin (field / decayConstant) ^ 2) *
              (2 * Real.sin (field / decayConstant) *
                Real.cos (field / decayConstant) / decayConstant))
          ((4 / decayConstant ^ 2) * stationarySquare * (1 - stationarySquare) *
            secondDerivativeAtMinimum)
          higgsField) ∧
    -- (4) Leading two-term trigonometric truncation calculus, unique interior stationary point, and curvature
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
        -- (4a) Origin is an unstable tachyonic stationary point
        minimalCompositeHiggsFirstDerivative
            linearCoefficient quarticCoefficient decayConstant 0 = 0 ∧
        minimalCompositeHiggsSecondDerivative
            linearCoefficient quarticCoefficient decayConstant 0 =
          2 * linearCoefficient / decayConstant ^ 2 ∧
        minimalCompositeHiggsSecondDerivative
            linearCoefficient quarticCoefficient decayConstant 0 < 0 ∧
        -- (4b) Global square-completion lower bound for every real Higgs field value
        (∀ higgsField : ℝ,
          minimalCompositeHiggsPotential
              linearCoefficient quarticCoefficient decayConstant higgsField -
            (-(linearCoefficient ^ 2) / (4 * quarticCoefficient)) =
          quarticCoefficient *
            (Real.sin (higgsField / decayConstant) ^ 2 - stationarySquare) ^ 2 ∧
          -(linearCoefficient ^ 2) / (4 * quarticCoefficient) ≤
            minimalCompositeHiggsPotential
              linearCoefficient quarticCoefficient decayConstant higgsField) ∧
        -- (4c) Unique interior stationary sine-squared coordinate and exact positive curvature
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
        -- (4d) Explicit interior electroweak vacuum h_* = f arcsin(sqrt(s_*)) in (0, (pi/2) f)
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
  refine ⟨⟨?_, ?_⟩, ?_, ?_, ⟨?_, ?_⟩⟩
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
  · intro quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet
      hDeltaSinglet hDeltaFourplet hKineticQuarkFourplet hKineticUpSinglet
      hQuarkWronskianNonnegative hUpWronskianNonnegative
    exact holographic_top_wronskian_factorizations_and_determinant
      quarkTransfer upTransfer mixingMassSinglet mixingMassFourplet
      hDeltaSinglet hDeltaFourplet hKineticQuarkFourplet hKineticUpSinglet
      hQuarkWronskianNonnegative hUpWronskianNonnegative
  · intro potentialOfSineSquare potentialFirstDerivative
      secondDerivativeAtMinimum decayConstant higgsField neighborhoodRadius
      hDecayNonzero hRadiusPositive hLocalFirstDerivative hStationary hSecondDerivative
    exact general_composite_sine_squared_potential_curvature
      potentialOfSineSquare potentialFirstDerivative
      secondDerivativeAtMinimum decayConstant higgsField neighborhoodRadius
      hDecayNonzero hRadiusPositive hLocalFirstDerivative hStationary hSecondDerivative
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
