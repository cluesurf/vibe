module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Two-Throat Planck-Mass Matching, Custodial `MCHM₁₄`, and `T⁶ / ℤ₁₂-I` Wilson-Line Classification

Scope: Three explicit-witness, custom-axiom-free (standard Lean/Mathlib axioms only) Lean 4.35.0
public headline theorems formalizing:
(1) exact two-throat vs single-throat 4D reduced Planck-mass matching
    `M_{Pl,red}² = (M₅³ / k) (2 - e^{-2 k L₁} - e^{-2 k L₂})`, volume bounds `(0, 2)`, strict
    monotonicity in `(L₁, L₂)`, finite-throat matching identities, exact asymptotic scaling laws
    `((M₅ / k)₂ / (M₅ / k)₁)³ = 1 / 2` and `(k / M_{Pl,red})₂ = (1 / √2) (k / M_{Pl,red})₁`,
    strict 5D curvature ceiling `k / M₅ ≤ 1 ↔ k / M_{Pl,red} ≤ 1 / √2`, and `{3, 3, 3, 4, 3}`
    golden-ratio warp identities (`φ⁶ = 8 φ + 5`, `φ¹² = 144 φ + 89`) with exact `1 / √2` scale
    ratio preservation,
(2) exact `5 × 5` complex symmetric traceless `14 = Sym²₀(5) = 1 ⊕ 4 ⊕ 9` decomposition of `SO(5)`
    under `SO(4)` (`14` explicit orthonormal basis matrices spanning `Sym²₀(ℂ⁵)`, `SO(4)` projector
    equivariance), exact Goldstone rotation `U(θ) M U(θ)ᵀ` projection weights and Yukawa overlaps
    for `(t_L, b_L, t_R)`, exact `SO(5)` shift symmetry at `M₁ = M₄ = M₉`, exact custodial parity
    `P_{LR} = diag(-1, -1, -1, 1, 1)` commutation `[P_{LR}, U(θ)] = 0` and `-1` eigenvalue on rotated
    `b_L`, and exact `MCHM₁₄` two-harmonic `O(s), O(s²)` determinant polynomials,
(3) exact `GL(6, ℤ)` unimodular Smith Normal Form `diag(1, 1, 1, 1, 1, 3)` and `ℤ / 3 ℤ` cokernel
    classification (`det = 3`, strictly one order-3 Wilson line, zero order-2 Wilson lines) for
    `T⁶ / ℤ₁₂-I` on both `F₄ × A₂` and `E₆` root lattices, first-principles generation of all `240`
    `E₈` roots and `72` `E₆` roots with exact `E₆` simple-root decomposition proving Kac's order-3
    classification `{40, 30, 24, 22, 18}` (never `8` or `16`) plus all five concrete `E₈` witnesses
    and `WL9` direct `G_{SM}` (`8` roots), and exact `SU(N)` `Λ²(N)` Cartan cubic anomaly
    `A(Λ²(N)) = N - 4`, `WL7` `SU(6)` cancellation `3 × 15̄ + 6 × 6` and `SU(5)` three-family
    branching, and `WL9` `SU(3)³` and Witten `SU(2)` parity cancellation.

Does not prove: Numerical 2-loop Machacek-Vaughn gauge-Yukawa RGE integration, `α_s(M_Z)` fits,
Super-Kamiokande / JLQCD proton lifetimes, 5D NDA loop cutoffs, 64-point Gauss-Legendre holographic
Coleman-Weinberg integrals, Barbieri-Giudice fine-tuning `Δ_{BG}` scans, LHC top-partner bounds, or
full twisted-sector heterotic orbifold partition-function enumeration across `k = 1..11` fixed points
and 4D Green-Schwarz universality ratios (all verified deterministically in exact arithmetic or
high-precision quadrature in the companion TypeScript laboratory).

Headline theorems:
1. `Vibe.TwoThroatMCHM14CustodialAndZ12WilsonLineKacClassification.thm_two_throat_planck_mass_matching_and_discrete_depth_ratios`
2. `Vibe.TwoThroatMCHM14CustodialAndZ12WilsonLineKacClassification.thm_mchm14_symmetric_traceless_so5_decomposition_and_custodial_protection`
3. `Vibe.TwoThroatMCHM14CustodialAndZ12WilsonLineKacClassification.thm_t6_z12_wilson_line_z3_torsion_e6_kac_five_subgroups_and_su6_three_family_anomaly`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace TwoThroatMCHM14CustodialAndZ12WilsonLineKacClassification

open scoped BigOperators
open Matrix

/-! ## Section 1: Exact Two-Throat 4D Planck-Mass Matching and Discrete Golden-Ratio Warp Depths -/

/-- Exact single-throat `AdS₅` warped volume factor `V₁(k L₁) = 1 - e^{-2 k L₁}`. -/
def singleThroatVolumeFactor (curvature lengthFirst : ℝ) : ℝ :=
  1 - Real.exp (-(2 * curvature * lengthFirst))

/-- Exact two-throat `AdS₅` warped volume factor
    `V_{1+2}(k L₁, k L₂) = 2 - e^{-2 k L₁} - e^{-2 k L₂}`. -/
def twoThroatVolumeFactor (curvature lengthFirst lengthSecond : ℝ) : ℝ :=
  2 - Real.exp (-(2 * curvature * lengthFirst)) - Real.exp (-(2 * curvature * lengthSecond))

/-- Exact single-throat 4D reduced Planck mass squared
    `M_{Pl,red,1}² = (M₅³ / k) (1 - e^{-2 k L₁})`. -/
def singleThroatPlanckMassSquared (fiveDimensionalMass curvature lengthFirst : ℝ) : ℝ :=
  (fiveDimensionalMass ^ 3 / curvature) * singleThroatVolumeFactor curvature lengthFirst

/-- Exact two-throat 4D reduced Planck mass squared
    `M_{Pl,red,2}² = (M₅³ / k) (2 - e^{-2 k L₁} - e^{-2 k L₂})`. -/
def twoThroatPlanckMassSquared
    (fiveDimensionalMass curvature lengthFirst lengthSecond : ℝ) : ℝ :=
  (fiveDimensionalMass ^ 3 / curvature) *
    twoThroatVolumeFactor curvature lengthFirst lengthSecond

/-- Exact golden ratio `φ = (1 + √5) / 2`. -/
def goldenRatioPhi : ℝ :=
  (1 + Real.sqrt 5) / 2

/-- Exact `{3, 3, 3, 4, 3}` single-step warp factor `q = φ²`. -/
def goldenWarpFactorSquared : ℝ :=
  goldenRatioPhi ^ 2

/-- Discrete `{3, 3, 3, 4, 3}` warped scale at depth `d` using the step `w = φ⁻²`:
    `M(M_UV, d) = M_UV / (φ²)ᵈ`. -/
def discreteQuadraticWarpScale (ultravioletAnchor : ℝ) (depth : ℕ) : ℝ :=
  ultravioletAnchor / goldenWarpFactorSquared ^ depth

/-- Single-power golden warp scale at depth `d`: `M_φ(M_UV, d) = M_UV / φᵈ`. -/
def discreteLinearGoldenScale (ultravioletAnchor : ℝ) (depth : ℕ) : ℝ :=
  ultravioletAnchor / goldenRatioPhi ^ depth

private theorem singleThroatVolumeFactor_bounds
    (curvature lengthFirst : ℝ) (hCurvature : 0 < curvature) (hFirst : 0 < lengthFirst) :
    0 < singleThroatVolumeFactor curvature lengthFirst ∧
      singleThroatVolumeFactor curvature lengthFirst < 1 := by
  unfold singleThroatVolumeFactor
  have hNegative : -(2 * curvature * lengthFirst) < 0 := by nlinarith
  have hExpPos : 0 < Real.exp (-(2 * curvature * lengthFirst)) := Real.exp_pos _
  have hExpLtOne : Real.exp (-(2 * curvature * lengthFirst)) < 1 := by
    simpa [Real.exp_zero] using Real.exp_lt_exp.mpr hNegative
  constructor <;> linarith

private theorem twoThroatVolumeFactor_bounds_and_decomposition
    (curvature lengthFirst lengthSecond : ℝ)
    (hCurvature : 0 < curvature) (hFirst : 0 < lengthFirst) (hSecond : 0 < lengthSecond) :
    twoThroatVolumeFactor curvature lengthFirst lengthSecond =
        singleThroatVolumeFactor curvature lengthFirst +
          singleThroatVolumeFactor curvature lengthSecond ∧
      0 < twoThroatVolumeFactor curvature lengthFirst lengthSecond ∧
      twoThroatVolumeFactor curvature lengthFirst lengthSecond < 2 ∧
      singleThroatVolumeFactor curvature lengthFirst <
        twoThroatVolumeFactor curvature lengthFirst lengthSecond ∧
      2 - twoThroatVolumeFactor curvature lengthFirst lengthSecond =
        Real.exp (-(2 * curvature * lengthFirst)) +
          Real.exp (-(2 * curvature * lengthSecond)) := by
  have h1 := singleThroatVolumeFactor_bounds curvature lengthFirst hCurvature hFirst
  have h2 := singleThroatVolumeFactor_bounds curvature lengthSecond hCurvature hSecond
  have hDecomp :
      twoThroatVolumeFactor curvature lengthFirst lengthSecond =
        singleThroatVolumeFactor curvature lengthFirst +
          singleThroatVolumeFactor curvature lengthSecond := by
    unfold twoThroatVolumeFactor singleThroatVolumeFactor
    ring
  have hDefect :
      2 - twoThroatVolumeFactor curvature lengthFirst lengthSecond =
        Real.exp (-(2 * curvature * lengthFirst)) +
          Real.exp (-(2 * curvature * lengthSecond)) := by
    unfold twoThroatVolumeFactor
    ring
  refine ⟨hDecomp, ?_, ?_, ?_, hDefect⟩ <;> linarith

private theorem twoThroatVolumeFactor_strictMono
    (curvature lengthFirst lengthFirstPrime lengthSecond lengthSecondPrime : ℝ)
    (hCurvature : 0 < curvature)
    (hFirstLt : lengthFirst < lengthFirstPrime)
    (hSecondLt : lengthSecond < lengthSecondPrime) :
    twoThroatVolumeFactor curvature lengthFirst lengthSecond <
        twoThroatVolumeFactor curvature lengthFirstPrime lengthSecond ∧
      twoThroatVolumeFactor curvature lengthFirst lengthSecond <
        twoThroatVolumeFactor curvature lengthFirst lengthSecondPrime := by
  unfold twoThroatVolumeFactor
  have hExp1 :
      Real.exp (-(2 * curvature * lengthFirstPrime)) <
        Real.exp (-(2 * curvature * lengthFirst)) :=
    Real.exp_lt_exp.mpr (by nlinarith)
  have hExp2 :
      Real.exp (-(2 * curvature * lengthSecondPrime)) <
        Real.exp (-(2 * curvature * lengthSecond)) :=
    Real.exp_lt_exp.mpr (by nlinarith)
  constructor <;> linarith

private theorem twoThroatPlanckMassSquared_strictMono
    (fiveDimensionalMass curvature lengthFirst lengthFirstPrime lengthSecond lengthSecondPrime : ℝ)
    (hMass : 0 < fiveDimensionalMass)
    (hCurvature : 0 < curvature)
    (hFirstLt : lengthFirst < lengthFirstPrime)
    (hSecondLt : lengthSecond < lengthSecondPrime) :
    twoThroatPlanckMassSquared fiveDimensionalMass curvature lengthFirst lengthSecond <
        twoThroatPlanckMassSquared fiveDimensionalMass curvature lengthFirstPrime lengthSecond ∧
      twoThroatPlanckMassSquared fiveDimensionalMass curvature lengthFirst lengthSecond <
        twoThroatPlanckMassSquared fiveDimensionalMass curvature lengthFirst lengthSecondPrime := by
  have hMono :=
    twoThroatVolumeFactor_strictMono curvature lengthFirst lengthFirstPrime
      lengthSecond lengthSecondPrime hCurvature hFirstLt hSecondLt
  have hPrefPos : 0 < fiveDimensionalMass ^ 3 / curvature := by positivity
  unfold twoThroatPlanckMassSquared
  exact ⟨mul_lt_mul_of_pos_left hMono.1 hPrefPos, mul_lt_mul_of_pos_left hMono.2 hPrefPos⟩

private theorem finiteThroat_fixed_curvature_exact_matching
    (massSingle massTwo curvature planckMass lengthFirst lengthSecond : ℝ)
    (hMassSingle : 0 < massSingle) (hMassTwo : 0 < massTwo)
    (hCurvature : 0 < curvature) (hFirst : 0 < lengthFirst) (hSecond : 0 < lengthSecond)
    (hSingleMatch : singleThroatPlanckMassSquared massSingle curvature lengthFirst = planckMass ^ 2)
    (hTwoMatch :
      twoThroatPlanckMassSquared massTwo curvature lengthFirst lengthSecond = planckMass ^ 2) :
    (massTwo / curvature) ^ 3 * twoThroatVolumeFactor curvature lengthFirst lengthSecond =
        (massSingle / curvature) ^ 3 * singleThroatVolumeFactor curvature lengthFirst ∧
      ((massTwo / curvature) / (massSingle / curvature)) ^ 3 =
        singleThroatVolumeFactor curvature lengthFirst /
          twoThroatVolumeFactor curvature lengthFirst lengthSecond ∧
      massTwo / curvature < massSingle / curvature := by
  have hEq :
      twoThroatPlanckMassSquared massTwo curvature lengthFirst lengthSecond =
        singleThroatPlanckMassSquared massSingle curvature lengthFirst := by
    linarith
  unfold twoThroatPlanckMassSquared singleThroatPlanckMassSquared at hEq
  have hCurvNe : curvature ≠ 0 := ne_of_gt hCurvature
  have hMassSingleNe : massSingle ≠ 0 := ne_of_gt hMassSingle
  have hVol1 := singleThroatVolumeFactor_bounds curvature lengthFirst hCurvature hFirst
  have hVol2 := twoThroatVolumeFactor_bounds_and_decomposition
    curvature lengthFirst lengthSecond hCurvature hFirst hSecond
  have hVol2Ne : twoThroatVolumeFactor curvature lengthFirst lengthSecond ≠ 0 := ne_of_gt hVol2.2.1
  have hCubeEq :
      (massTwo / curvature) ^ 3 * twoThroatVolumeFactor curvature lengthFirst lengthSecond =
        (massSingle / curvature) ^ 3 * singleThroatVolumeFactor curvature lengthFirst := by
    have hScaled :
        (massTwo ^ 3 / curvature * twoThroatVolumeFactor curvature lengthFirst lengthSecond) /
            curvature ^ 2 =
          (massSingle ^ 3 / curvature * singleThroatVolumeFactor curvature lengthFirst) /
            curvature ^ 2 := by
      rw [hEq]
    have hLeft :
        (massTwo ^ 3 / curvature * twoThroatVolumeFactor curvature lengthFirst lengthSecond) /
            curvature ^ 2 =
          (massTwo / curvature) ^ 3 * twoThroatVolumeFactor curvature lengthFirst lengthSecond := by
      field_simp [hCurvNe]
    have hRight :
        (massSingle ^ 3 / curvature * singleThroatVolumeFactor curvature lengthFirst) /
            curvature ^ 2 =
          (massSingle / curvature) ^ 3 * singleThroatVolumeFactor curvature lengthFirst := by
      field_simp [hCurvNe]
    linarith
  have hRatioEq :
      ((massTwo / curvature) / (massSingle / curvature)) ^ 3 =
        singleThroatVolumeFactor curvature lengthFirst /
          twoThroatVolumeFactor curvature lengthFirst lengthSecond := by
    have hRatioSingleNe : massSingle / curvature ≠ 0 := div_ne_zero hMassSingleNe hCurvNe
    rw [div_pow, div_eq_div_iff (pow_ne_zero 3 hRatioSingleNe) hVol2Ne]
    linarith
  have hStrict : massTwo / curvature < massSingle / curvature := by
    by_contra hNotLt
    push_neg at hNotLt
    have hRatioPos : 0 < massSingle / curvature := div_pos hMassSingle hCurvature
    have hCubeLe : (massSingle / curvature) ^ 3 ≤ (massTwo / curvature) ^ 3 := by
      nlinarith [sq_nonneg (massSingle / curvature), sq_nonneg (massTwo / curvature)]
    have hProdLt :
        (massSingle / curvature) ^ 3 * singleThroatVolumeFactor curvature lengthFirst <
          (massTwo / curvature) ^ 3 * twoThroatVolumeFactor curvature lengthFirst lengthSecond := by
      have hStep1 :
          (massSingle / curvature) ^ 3 * singleThroatVolumeFactor curvature lengthFirst <
            (massSingle / curvature) ^ 3 *
              twoThroatVolumeFactor curvature lengthFirst lengthSecond :=
        mul_lt_mul_of_pos_left hVol2.2.2.2.1 (by positivity)
      have hStep2 :
          (massSingle / curvature) ^ 3 * twoThroatVolumeFactor curvature lengthFirst lengthSecond ≤
            (massTwo / curvature) ^ 3 * twoThroatVolumeFactor curvature lengthFirst lengthSecond :=
        mul_le_mul_of_nonneg_right hCubeLe (le_of_lt hVol2.2.1)
      linarith
    linarith
  exact ⟨hCubeEq, hRatioEq, hStrict⟩

private theorem asymptotic_two_throat_scaling_and_curvature_ceiling
    (massSingle massTwo curvatureSingle curvatureTwo planckMass : ℝ)
    (hMassSingle : 0 < massSingle) (hMassTwo : 0 < massTwo)
    (hCurvSingle : 0 < curvatureSingle) (hCurvTwo : 0 < curvatureTwo)
    (hPlanck : 0 < planckMass) :
    -- Fixed curvature k = curvatureSingle: M_5^3 / k = M_Pl^2 (1-throat) vs 2 M_5^3 / k = M_Pl^2 (2-throat)
    ((massSingle ^ 3 / curvatureSingle = planckMass ^ 2 →
      2 * (massTwo ^ 3 / curvatureSingle) = planckMass ^ 2 →
      ((massTwo / curvatureSingle) / (massSingle / curvatureSingle)) ^ 3 = 1 / 2) ∧
     -- Fixed bulk ratio k / M_5: M_5,2 / k_2 = M_5,1 / k_1
     (massSingle ^ 3 / curvatureSingle = planckMass ^ 2 →
      2 * (massTwo ^ 3 / curvatureTwo) = planckMass ^ 2 →
      massTwo / curvatureTwo = massSingle / curvatureSingle →
      ((curvatureTwo / planckMass) / (curvatureSingle / planckMass)) ^ 2 = 1 / 2 ∧
        curvatureTwo / planckMass = (1 / Real.sqrt 2) * (curvatureSingle / planckMass)) ∧
     -- Strict 5D curvature ceilings k / M_5 <= 1 in asymptotic 1-throat vs 2-throat
     (massSingle ^ 3 / curvatureSingle = planckMass ^ 2 →
      (curvatureSingle / massSingle ≤ 1 ↔ curvatureSingle / planckMass ≤ 1)) ∧
     (2 * (massTwo ^ 3 / curvatureTwo) = planckMass ^ 2 →
      (curvatureTwo / massTwo ≤ 1 ↔ curvatureTwo / planckMass ≤ 1 / Real.sqrt 2))) := by
  have hCurvSingleNe : curvatureSingle ≠ 0 := ne_of_gt hCurvSingle
  have hCurvTwoNe : curvatureTwo ≠ 0 := ne_of_gt hCurvTwo
  have hMassSingleNe : massSingle ≠ 0 := ne_of_gt hMassSingle
  have hMassTwoNe : massTwo ≠ 0 := ne_of_gt hMassTwo
  have hPlanckNe : planckMass ≠ 0 := ne_of_gt hPlanck
  have hSqrt2Pos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrt2Sq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro h1 h2
    have hMassCube : 2 * massTwo ^ 3 = massSingle ^ 3 := by
      have hMul1 : massSingle ^ 3 = planckMass ^ 2 * curvatureSingle := by
        exact (div_eq_iff hCurvSingleNe).mp h1
      have hMul2 : 2 * massTwo ^ 3 = planckMass ^ 2 * curvatureSingle := by
        have hTmp : massTwo ^ 3 / curvatureSingle = planckMass ^ 2 / 2 := by linarith
        have hTmp2 : massTwo ^ 3 = (planckMass ^ 2 / 2) * curvatureSingle :=
          (div_eq_iff hCurvSingleNe).mp hTmp
        linarith
      linarith
    field_simp [hCurvSingleNe, hMassSingleNe]
    linarith
  · intro h1 h2 hFixedRatio
    have hMassTwoEq : massTwo = (massSingle / curvatureSingle) * curvatureTwo := by
      exact (div_eq_iff hCurvTwoNe).mp hFixedRatio
    have hSqEq : 2 * curvatureTwo ^ 2 = curvatureSingle ^ 2 := by
      have h1Rewrite :
          (massSingle / curvatureSingle) ^ 3 * curvatureSingle ^ 2 = planckMass ^ 2 := by
        have hTmp : (massSingle / curvatureSingle) ^ 3 * curvatureSingle ^ 2 =
            massSingle ^ 3 / curvatureSingle := by
          field_simp [hCurvSingleNe]
        linarith
      have h2Rewrite :
          2 * (massTwo / curvatureTwo) ^ 3 * curvatureTwo ^ 2 = planckMass ^ 2 := by
        have hTmp : 2 * (massTwo / curvatureTwo) ^ 3 * curvatureTwo ^ 2 =
            2 * (massTwo ^ 3 / curvatureTwo) := by
          field_simp [hCurvTwoNe]
        linarith
      rw [hFixedRatio] at h2Rewrite
      have hRatioCubePos : 0 < (massSingle / curvatureSingle) ^ 3 := by positivity
      have hEqProd :
          (massSingle / curvatureSingle) ^ 3 * (2 * curvatureTwo ^ 2) =
            (massSingle / curvatureSingle) ^ 3 * curvatureSingle ^ 2 := by
        linarith
      exact mul_left_cancel₀ (ne_of_gt hRatioCubePos) hEqProd
    have hSqRatio : ((curvatureTwo / planckMass) / (curvatureSingle / planckMass)) ^ 2 = 1 / 2 := by
      field_simp [hPlanckNe, hCurvSingleNe]
      linarith
    have hLinearRatio :
        curvatureTwo / planckMass = (1 / Real.sqrt 2) * (curvatureSingle / planckMass) := by
      have hLhsNonneg : 0 ≤ curvatureTwo / planckMass := by positivity
      have hRhsNonneg : 0 ≤ (1 / Real.sqrt 2) * (curvatureSingle / planckMass) := by positivity
      have hSqBoth :
          (curvatureTwo / planckMass) ^ 2 =
            ((1 / Real.sqrt 2) * (curvatureSingle / planckMass)) ^ 2 := by
        rw [mul_pow, one_div, inv_pow, hSqrt2Sq]
        field_simp [hPlanckNe]
        linarith
      nlinarith
    exact ⟨hSqRatio, hLinearRatio⟩
  · intro h1
    have hRel : (curvatureSingle / massSingle) ^ 3 = (curvatureSingle / planckMass) ^ 2 := by
      have hMassCube : massSingle ^ 3 = planckMass ^ 2 * curvatureSingle :=
        (div_eq_iff hCurvSingleNe).mp h1
      rw [div_pow, div_pow, div_eq_div_iff (pow_ne_zero 3 hMassSingleNe) (pow_ne_zero 2 hPlanckNe)]
      rw [hMassCube]
      ring
    have hA : 0 < curvatureSingle / massSingle := div_pos hCurvSingle hMassSingle
    have hB : 0 < curvatureSingle / planckMass := div_pos hCurvSingle hPlanck
    constructor
    · intro hLe
      have hCubeLe : (curvatureSingle / massSingle) ^ 3 ≤ 1 := by
        nlinarith [sq_nonneg (curvatureSingle / massSingle)]
      have hSqLe : (curvatureSingle / planckMass) ^ 2 ≤ 1 := by linarith
      nlinarith
    · intro hLe
      have hSqLe : (curvatureSingle / planckMass) ^ 2 ≤ 1 := by nlinarith
      have hCubeLe : (curvatureSingle / massSingle) ^ 3 ≤ 1 := by linarith
      by_contra hNot
      push_neg at hNot
      nlinarith [sq_nonneg (curvatureSingle / massSingle)]
  · intro h2
    have hRel : (curvatureTwo / massTwo) ^ 3 = 2 * (curvatureTwo / planckMass) ^ 2 := by
      have hMassCube : 2 * massTwo ^ 3 = planckMass ^ 2 * curvatureTwo := by
        have hTmp : massTwo ^ 3 / curvatureTwo = planckMass ^ 2 / 2 := by linarith
        have hTmp2 : massTwo ^ 3 = (planckMass ^ 2 / 2) * curvatureTwo :=
          (div_eq_iff hCurvTwoNe).mp hTmp
        linarith
      have hStep :
          (curvatureTwo / massTwo) ^ 3 = curvatureTwo ^ 3 / massTwo ^ 3 := div_pow _ _ _
      rw [hStep]
      field_simp [hMassTwoNe, hPlanckNe]
      nlinarith
    have hA : 0 < curvatureTwo / massTwo := div_pos hCurvTwo hMassTwo
    have hB : 0 < curvatureTwo / planckMass := div_pos hCurvTwo hPlanck
    have hInvSqrt2Pos : 0 < 1 / Real.sqrt 2 := by positivity
    have hInvSqrt2Sq : (1 / Real.sqrt 2) ^ 2 = 1 / 2 := by
      rw [one_div, inv_pow, hSqrt2Sq]
    constructor
    · intro hLe
      have hCubeLe : (curvatureTwo / massTwo) ^ 3 ≤ 1 := by
        nlinarith [sq_nonneg (curvatureTwo / massTwo)]
      have hSqLe : (curvatureTwo / planckMass) ^ 2 ≤ (1 / Real.sqrt 2) ^ 2 := by linarith
      nlinarith
    · intro hLe
      have hSqLe : (curvatureTwo / planckMass) ^ 2 ≤ (1 / Real.sqrt 2) ^ 2 := by nlinarith
      have hCubeLe : (curvatureTwo / massTwo) ^ 3 ≤ 1 := by linarith
      by_contra hNot
      push_neg at hNot
      nlinarith [sq_nonneg (curvatureTwo / massTwo)]

private theorem goldenRatio_warp_algebraic_identities :
    goldenRatioPhi ^ 2 = goldenRatioPhi + 1 ∧
      0 < goldenRatioPhi ∧
      1 < goldenWarpFactorSquared ∧
      goldenRatioPhi ^ 6 = 8 * goldenRatioPhi + 5 ∧
      goldenWarpFactorSquared ^ 6 = goldenRatioPhi ^ 12 ∧
      goldenRatioPhi ^ 12 = 144 * goldenRatioPhi + 89 := by
  have hSqrt5Sq : (Real.sqrt 5) ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSqrt5Pos : 0 < Real.sqrt 5 := Real.sqrt_pos.mpr (by norm_num)
  have hPhiPos : 0 < goldenRatioPhi := by
    unfold goldenRatioPhi
    linarith
  have hPhiSq : goldenRatioPhi ^ 2 = goldenRatioPhi + 1 := by
    unfold goldenRatioPhi
    nlinarith [hSqrt5Sq]
  have hQGtOne : 1 < goldenWarpFactorSquared := by
    unfold goldenWarpFactorSquared
    linarith
  have hPhi6 : goldenRatioPhi ^ 6 = 8 * goldenRatioPhi + 5 := by
    have h3 : goldenRatioPhi ^ 3 = 2 * goldenRatioPhi + 1 := by
      calc goldenRatioPhi ^ 3 = goldenRatioPhi * goldenRatioPhi ^ 2 := by ring
        _ = goldenRatioPhi * (goldenRatioPhi + 1) := by rw [hPhiSq]
        _ = goldenRatioPhi ^ 2 + goldenRatioPhi := by ring
        _ = (goldenRatioPhi + 1) + goldenRatioPhi := by rw [hPhiSq]
        _ = 2 * goldenRatioPhi + 1 := by ring
    calc goldenRatioPhi ^ 6 = (goldenRatioPhi ^ 3) ^ 2 := by ring
      _ = (2 * goldenRatioPhi + 1) ^ 2 := by rw [h3]
      _ = 4 * goldenRatioPhi ^ 2 + 4 * goldenRatioPhi + 1 := by ring
      _ = 4 * (goldenRatioPhi + 1) + 4 * goldenRatioPhi + 1 := by rw [hPhiSq]
      _ = 8 * goldenRatioPhi + 5 := by ring
  have hQ6 : goldenWarpFactorSquared ^ 6 = goldenRatioPhi ^ 12 := by
    unfold goldenWarpFactorSquared
    ring
  have hPhi12 : goldenRatioPhi ^ 12 = 144 * goldenRatioPhi + 89 := by
    calc goldenRatioPhi ^ 12 = (goldenRatioPhi ^ 6) ^ 2 := by ring
      _ = (8 * goldenRatioPhi + 5) ^ 2 := by rw [hPhi6]
      _ = 64 * goldenRatioPhi ^ 2 + 80 * goldenRatioPhi + 25 := by ring
      _ = 64 * (goldenRatioPhi + 1) + 80 * goldenRatioPhi + 25 := by rw [hPhiSq]
      _ = 144 * goldenRatioPhi + 89 := by ring
  exact ⟨hPhiSq, hPhiPos, hQGtOne, hPhi6, hQ6, hPhi12⟩

private theorem discrete_warp_depth_ratio_invariance
    (ultravioletAnchor : ℝ) (hAnchor : 0 < ultravioletAnchor)
    (shallowDepth deepDepth : ℕ) (hDepthLe : shallowDepth ≤ deepDepth) :
    discreteQuadraticWarpScale ultravioletAnchor shallowDepth /
        discreteQuadraticWarpScale ultravioletAnchor deepDepth =
      goldenWarpFactorSquared ^ (deepDepth - shallowDepth) ∧
      discreteQuadraticWarpScale (ultravioletAnchor / Real.sqrt 2) shallowDepth /
        discreteQuadraticWarpScale (ultravioletAnchor / Real.sqrt 2) deepDepth =
      goldenWarpFactorSquared ^ (deepDepth - shallowDepth) ∧
      discreteLinearGoldenScale (ultravioletAnchor / Real.sqrt 2) shallowDepth /
        discreteLinearGoldenScale (ultravioletAnchor / Real.sqrt 2) deepDepth =
      goldenRatioPhi ^ (deepDepth - shallowDepth) ∧
      discreteQuadraticWarpScale (ultravioletAnchor / Real.sqrt 2) 34 =
        discreteQuadraticWarpScale ultravioletAnchor 34 / Real.sqrt 2 := by
  have hGolden := goldenRatio_warp_algebraic_identities
  have hPhiNe : goldenRatioPhi ≠ 0 := ne_of_gt hGolden.2.1
  have hQNe : goldenWarpFactorSquared ≠ 0 := by linarith [hGolden.2.2.1]
  have hAnchorNe : ultravioletAnchor ≠ 0 := ne_of_gt hAnchor
  have hSqrt2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hShiftedNe : ultravioletAnchor / Real.sqrt 2 ≠ 0 := div_ne_zero hAnchorNe hSqrt2Ne
  have hAdd : shallowDepth + (deepDepth - shallowDepth) = deepDepth :=
    Nat.add_sub_of_le hDepthLe
  have hQSplit :
      goldenWarpFactorSquared ^ deepDepth =
        goldenWarpFactorSquared ^ shallowDepth *
          goldenWarpFactorSquared ^ (deepDepth - shallowDepth) := by
    rw [← pow_add, hAdd]
  have hPhiSplit :
      goldenRatioPhi ^ deepDepth =
        goldenRatioPhi ^ shallowDepth * goldenRatioPhi ^ (deepDepth - shallowDepth) := by
    rw [← pow_add, hAdd]
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold discreteQuadraticWarpScale
    rw [hQSplit]
    field_simp [hAnchorNe, hQNe]
  · unfold discreteQuadraticWarpScale
    rw [hQSplit]
    field_simp [hShiftedNe, hQNe]
  · unfold discreteLinearGoldenScale
    rw [hPhiSplit]
    field_simp [hShiftedNe, hPhiNe]
  · unfold discreteQuadraticWarpScale
    field_simp [hSqrt2Ne, hQNe]

/-- **Headline Theorem 1 (Two-Throat 4D Planck-Mass Matching and Discrete Golden-Ratio Warp Depths):**
    Formalizes the exact two-throat `AdS₅` Planck-mass integral matching formula
    `M_{Pl,red}² = (M₅³ / k) (2 - e^{-2 k L₁} - e^{-2 k L₂})` against single-throat matching:
    (1) exact volume bounds `0 < V₁ < V_{1+2} < 2` and strict monotonicity in both `(L₁, L₂)`,
    (2) exact finite-throat matching identity at fixed `k / M_{Pl,red}` proving strictly smaller
        `M₅ / k` in two throats with exact ratio `((M₅/k)₂ / (M₅/k)₁)³ = V₁ / V_{1+2}`,
    (3) exact asymptotic scaling laws `((M₅/k)₂ / (M₅/k)₁)³ = 1 / 2` (fixed `k / M_{Pl,red}`) and
        `(k / M_{Pl,red})₂ = (1 / √2) (k / M_{Pl,red})₁` (fixed `k / M₅`), together with the strict
        5D curvature ceiling shift `k / M₅ ≤ 1 ↔ k / M_{Pl,red} ≤ 1` (single throat) vs
        `k / M_{Pl,red} ≤ 1 / √2` (two throats),
    (4) exact `{3, 3, 3, 4, 3}` golden-ratio depth scaling (`φ² = φ + 1`, `φ⁶ = 8 φ + 5`,
        `(φ²)⁶ = φ¹² = 144 φ + 89`) at `(ΔD_GUT, ΔD_PS) = (4, 10)` and exact invariance of the
        `M_GUT / M_PS` ratio under the two-throat `1 / √2` UV anchor shift while Throat 2's
        `ΔD = 34` infrared scale shifts linearly by `1 / √2`. -/
theorem thm_two_throat_planck_mass_matching_and_discrete_depth_ratios :
    -- (1) Volume bounds and strict monotonicity in both throat lengths
    ((∀ curvature lengthFirst lengthSecond : ℝ,
        0 < curvature → 0 < lengthFirst → 0 < lengthSecond →
        twoThroatVolumeFactor curvature lengthFirst lengthSecond =
            singleThroatVolumeFactor curvature lengthFirst +
              singleThroatVolumeFactor curvature lengthSecond ∧
          0 < singleThroatVolumeFactor curvature lengthFirst ∧
          singleThroatVolumeFactor curvature lengthFirst < 1 ∧
          0 < twoThroatVolumeFactor curvature lengthFirst lengthSecond ∧
          twoThroatVolumeFactor curvature lengthFirst lengthSecond < 2 ∧
          singleThroatVolumeFactor curvature lengthFirst <
            twoThroatVolumeFactor curvature lengthFirst lengthSecond) ∧
     (∀ fiveDimensionalMass curvature lengthFirst lengthFirstPrime lengthSecond lengthSecondPrime : ℝ,
        0 < fiveDimensionalMass → 0 < curvature →
        lengthFirst < lengthFirstPrime → lengthSecond < lengthSecondPrime →
        twoThroatPlanckMassSquared fiveDimensionalMass curvature lengthFirst lengthSecond <
            twoThroatPlanckMassSquared fiveDimensionalMass curvature lengthFirstPrime lengthSecond ∧
          twoThroatPlanckMassSquared fiveDimensionalMass curvature lengthFirst lengthSecond <
            twoThroatPlanckMassSquared fiveDimensionalMass curvature lengthFirst lengthSecondPrime)) ∧
    -- (2) Finite-throat exact matching at fixed curvature
    (∀ massSingle massTwo curvature planckMass lengthFirst lengthSecond : ℝ,
      0 < massSingle → 0 < massTwo → 0 < curvature → 0 < lengthFirst → 0 < lengthSecond →
      singleThroatPlanckMassSquared massSingle curvature lengthFirst = planckMass ^ 2 →
      twoThroatPlanckMassSquared massTwo curvature lengthFirst lengthSecond = planckMass ^ 2 →
      (massTwo / curvature) ^ 3 * twoThroatVolumeFactor curvature lengthFirst lengthSecond =
          (massSingle / curvature) ^ 3 * singleThroatVolumeFactor curvature lengthFirst ∧
        ((massTwo / curvature) / (massSingle / curvature)) ^ 3 =
          singleThroatVolumeFactor curvature lengthFirst /
            twoThroatVolumeFactor curvature lengthFirst lengthSecond ∧
        massTwo / curvature < massSingle / curvature) ∧
    -- (3) Exact asymptotic two-throat scaling laws and strict 5D curvature ceiling shift
    (∀ massSingle massTwo curvatureSingle curvatureTwo planckMass : ℝ,
      0 < massSingle → 0 < massTwo → 0 < curvatureSingle → 0 < curvatureTwo → 0 < planckMass →
      (massSingle ^ 3 / curvatureSingle = planckMass ^ 2 →
        2 * (massTwo ^ 3 / curvatureSingle) = planckMass ^ 2 →
        ((massTwo / curvatureSingle) / (massSingle / curvatureSingle)) ^ 3 = 1 / 2) ∧
      (massSingle ^ 3 / curvatureSingle = planckMass ^ 2 →
        2 * (massTwo ^ 3 / curvatureTwo) = planckMass ^ 2 →
        massTwo / curvatureTwo = massSingle / curvatureSingle →
        ((curvatureTwo / planckMass) / (curvatureSingle / planckMass)) ^ 2 = 1 / 2 ∧
          curvatureTwo / planckMass = (1 / Real.sqrt 2) * (curvatureSingle / planckMass)) ∧
      (massSingle ^ 3 / curvatureSingle = planckMass ^ 2 →
        (curvatureSingle / massSingle ≤ 1 ↔ curvatureSingle / planckMass ≤ 1)) ∧
      (2 * (massTwo ^ 3 / curvatureTwo) = planckMass ^ 2 →
        (curvatureTwo / massTwo ≤ 1 ↔ curvatureTwo / planckMass ≤ 1 / Real.sqrt 2))) ∧
    -- (4) Exact discrete {3,3,3,4,3} golden-ratio warp identities and (4, 10) scale-ratio invariance
    ((goldenRatioPhi ^ 2 = goldenRatioPhi + 1 ∧
      goldenRatioPhi ^ 6 = 8 * goldenRatioPhi + 5 ∧
      goldenWarpFactorSquared ^ 6 = goldenRatioPhi ^ 12 ∧
      goldenRatioPhi ^ 12 = 144 * goldenRatioPhi + 89) ∧
     (∀ ultravioletAnchor : ℝ, 0 < ultravioletAnchor →
      discreteQuadraticWarpScale ultravioletAnchor 4 /
          discreteQuadraticWarpScale ultravioletAnchor 10 =
        144 * goldenRatioPhi + 89 ∧
      discreteQuadraticWarpScale (ultravioletAnchor / Real.sqrt 2) 4 /
          discreteQuadraticWarpScale (ultravioletAnchor / Real.sqrt 2) 10 =
        144 * goldenRatioPhi + 89 ∧
      discreteLinearGoldenScale (ultravioletAnchor / Real.sqrt 2) 4 /
          discreteLinearGoldenScale (ultravioletAnchor / Real.sqrt 2) 10 =
        8 * goldenRatioPhi + 5 ∧
      discreteQuadraticWarpScale (ultravioletAnchor / Real.sqrt 2) 34 =
        discreteQuadraticWarpScale ultravioletAnchor 34 / Real.sqrt 2)) := by
  refine ⟨⟨?_, ?_⟩, ?_, ?_, ⟨?_, ?_⟩⟩
  · intro curvature lengthFirst lengthSecond hCurv hFirst hSecond
    have h1 := singleThroatVolumeFactor_bounds curvature lengthFirst hCurv hFirst
    have h2 := twoThroatVolumeFactor_bounds_and_decomposition
      curvature lengthFirst lengthSecond hCurv hFirst hSecond
    exact ⟨h2.1, h1.1, h1.2, h2.2.1, h2.2.2.1, h2.2.2.2.1⟩
  · intro fiveDimensionalMass curvature lengthFirst lengthFirstPrime lengthSecond lengthSecondPrime
      hMass hCurv hFirstLt hSecondLt
    exact twoThroatPlanckMassSquared_strictMono
      fiveDimensionalMass curvature lengthFirst lengthFirstPrime lengthSecond lengthSecondPrime
      hMass hCurv hFirstLt hSecondLt
  · intro massSingle massTwo curvature planckMass lengthFirst lengthSecond
      hM1 hM2 hCurv hL1 hL2 hMatch1 hMatch2
    exact finiteThroat_fixed_curvature_exact_matching
      massSingle massTwo curvature planckMass lengthFirst lengthSecond
      hM1 hM2 hCurv hL1 hL2 hMatch1 hMatch2
  · intro massSingle massTwo curvatureSingle curvatureTwo planckMass hM1 hM2 hC1 hC2 hP
    exact asymptotic_two_throat_scaling_and_curvature_ceiling
      massSingle massTwo curvatureSingle curvatureTwo planckMass hM1 hM2 hC1 hC2 hP
  · have hG := goldenRatio_warp_algebraic_identities
    exact ⟨hG.1, hG.2.2.2.1, hG.2.2.2.2.1, hG.2.2.2.2.2⟩
  · intro ultravioletAnchor hAnchor
    have hG := goldenRatio_warp_algebraic_identities
    have hInv := discrete_warp_depth_ratio_invariance ultravioletAnchor hAnchor 4 10 (by decide)
    have hDiff : (10 : ℕ) - 4 = 6 := by decide
    refine ⟨?_, ?_, ?_, hInv.2.2.2⟩
    · rw [hInv.1, hDiff, hG.2.2.2.2.1, hG.2.2.2.2.2]
    · rw [hInv.2.1, hDiff, hG.2.2.2.2.1, hG.2.2.2.2.2]
    · rw [hInv.2.2.1, hDiff, hG.2.2.2.1]

/-! ## Section 2: `MCHM₁₄` Symmetric Traceless `SO(5)` Representation `14 = 1 ⊕ 4 ⊕ 9` and Custodial Protection -/

/-- Complex Hilbert-Schmidt inner product `⟨A, B⟩ = ∑_{i,j} conj(A_{ij}) B_{ij}` on `5 × 5`
    complex matrices (matching the laboratory Frobenius inner product). -/
def hilbertSchmidtInner (left right : Matrix (Fin 5) (Fin 5) ℂ) : ℂ :=
  ∑ row : Fin 5, ∑ column : Fin 5, star (left row column) * right row column

/-- Real squared Frobenius norm `‖M‖_F² = ∑_{i,j} (Re(M_{ij})² + Im(M_{ij})²)`. -/
def frobeniusNormSquared (matrix : Matrix (Fin 5) (Fin 5) ℂ) : ℝ :=
  ∑ row : Fin 5, ∑ column : Fin 5,
    (matrix row column).re ^ 2 + (matrix row column).im ^ 2

/-- Predicate selecting the `14`-dimensional symmetric traceless representation `Sym²₀(ℂ⁵)` of
    `SO(5)`. -/
def isSymmetricTracelessFive (matrix : Matrix (Fin 5) (Fin 5) ℂ) : Prop :=
  matrixᵀ = matrix ∧ Matrix.trace matrix = 0

/-- Exact `SO(4)` singlet coordinate `a(M) = (-M₀₀ - M₁₁ - M₂₂ - M₃₃ + 4 M₄₄) / 20`. -/
def singletProjectionScale (matrix : Matrix (Fin 5) (Fin 5) ℂ) : ℂ :=
  (-matrix 0 0 - matrix 1 1 - matrix 2 2 - matrix 3 3 + 4 * matrix 4 4) / 20

/-- Orthogonal projector `Π₁ : Sym²₀(ℂ⁵) → 1` onto the `SO(4)` singlet line
    `span{diag(-1, -1, -1, -1, 4)}`. -/
def projectSingletFourteen (matrix : Matrix (Fin 5) (Fin 5) ℂ) : Matrix (Fin 5) (Fin 5) ℂ :=
  let scale := singletProjectionScale matrix
  Matrix.diagonal ![-scale, -scale, -scale, -scale, 4 * scale]

/-- Orthogonal projector `Π₄ : Sym²₀(ℂ⁵) → 4` onto the `SO(4)` vector fourplet block `(i, 4)` and
    `(4, i)` (`i < 4`). -/
def projectFourpletFourteen (matrix : Matrix (Fin 5) (Fin 5) ℂ) : Matrix (Fin 5) (Fin 5) ℂ :=
  fun row column =>
    if (row.val < 4 ∧ column = 4) ∨ (row = 4 ∧ column.val < 4) then matrix row column else 0

/-- Orthogonal projector `Π₉ : Sym²₀(ℂ⁵) → 9` onto the `SO(4)` symmetric traceless `4 × 4` block. -/
def projectNinepletFourteen (matrix : Matrix (Fin 5) (Fin 5) ℂ) : Matrix (Fin 5) (Fin 5) ℂ :=
  fun row column =>
    if row.val < 4 ∧ column.val < 4 then
      matrix row column - projectSingletFourteen matrix row column
    else
      0

/-- Elementary symmetric off-diagonal basis matrix `(e_i e_jᵀ + e_j e_iᵀ) / √2` (`i ≠ j`). -/
def symmetricOffDiagonalBasis (first second : Fin 5) : Matrix (Fin 5) (Fin 5) ℂ :=
  fun row column =>
    if (row = first ∧ column = second) ∨ (row = second ∧ column = first) then
      ((1 / Real.sqrt 2 : ℝ) : ℂ)
    else
      0

/-- Explicit `14`-element orthonormal basis of `Sym²₀(ℂ⁵)` partitioned as `1` (index `0`),
    `4` (indices `1..4`), and `9` (indices `5..13`: `6` off-diagonals and `3` traceless
    diagonals). -/
def fourteenPletOrthonormalBasis (index : Fin 14) : Matrix (Fin 5) (Fin 5) ℂ :=
  match index.val with
  | 0 =>
      let scale : ℂ := ((1 / Real.sqrt 20 : ℝ) : ℂ)
      Matrix.diagonal ![-scale, -scale, -scale, -scale, 4 * scale]
  | 1 => symmetricOffDiagonalBasis 0 4
  | 2 => symmetricOffDiagonalBasis 1 4
  | 3 => symmetricOffDiagonalBasis 2 4
  | 4 => symmetricOffDiagonalBasis 3 4
  | 5 => symmetricOffDiagonalBasis 0 1
  | 6 => symmetricOffDiagonalBasis 0 2
  | 7 => symmetricOffDiagonalBasis 0 3
  | 8 => symmetricOffDiagonalBasis 1 2
  | 9 => symmetricOffDiagonalBasis 1 3
  | 10 => symmetricOffDiagonalBasis 2 3
  | 11 =>
      let scale : ℂ := ((1 / Real.sqrt 2 : ℝ) : ℂ)
      Matrix.diagonal ![scale, -scale, 0, 0, 0]
  | 12 =>
      let scale : ℂ := ((1 / Real.sqrt 6 : ℝ) : ℂ)
      Matrix.diagonal ![scale, scale, -(2 * scale), 0, 0]
  | _ =>
      let scale : ℂ := ((1 / Real.sqrt 12 : ℝ) : ℂ)
      Matrix.diagonal ![scale, scale, scale, -(3 * scale), 0]

/-- Canonical embedded `SO(5)` `14`-plet right-handed top singlet `T₁ = diag(-1,-1,-1,-1,4) / √20`. -/
def embeddedTopRightSinglet : Matrix (Fin 5) (Fin 5) ℂ :=
  fourteenPletOrthonormalBasis 0

/-- Canonical embedded `SO(5)` `14`-plet left-handed top quark `Q_{t_L}` inside `4 ⊂ 14`. -/
def embeddedTopLeftFourplet : Matrix (Fin 5) (Fin 5) ℂ :=
  !![0, 0, 0, 0, 0;
     0, 0, 0, 0, 0;
     0, 0, 0, 0, (1 / 2 : ℂ) * Complex.I;
     0, 0, 0, 0, (1 / 2 : ℂ);
     0, 0, (1 / 2 : ℂ) * Complex.I, (1 / 2 : ℂ), 0]

/-- Canonical embedded `SO(5)` `14`-plet left-handed bottom quark `Q_{b_L}` inside `4 ⊂ 14`. -/
def embeddedBottomLeftFourplet : Matrix (Fin 5) (Fin 5) ℂ :=
  !![0, 0, 0, 0, (1 / 2 : ℂ);
     0, 0, 0, 0, (1 / 2 : ℂ) * Complex.I;
     0, 0, 0, 0, 0;
     0, 0, 0, 0, 0;
     (1 / 2 : ℂ), (1 / 2 : ℂ) * Complex.I, 0, 0, 0]

/-- Exact `SO(5)` Higgs Goldstone rotation `U(θ)` in the `(3, 4)` (`0`-indexed) plane, where
    `θ = h / f`. -/
def goldstoneRotationMatrix (angle : ℝ) : Matrix (Fin 5) (Fin 5) ℂ :=
  !![1, 0, 0, 0, 0;
     0, 1, 0, 0, 0;
     0, 0, 1, 0, 0;
     0, 0, 0, (Real.cos angle : ℂ), (Real.sin angle : ℂ);
     0, 0, 0, -(Real.sin angle : ℂ), (Real.cos angle : ℂ)]

/-- `SO(5)` adjoint-symmetric conjugation `M ↦ U(θ) M U(θ)ᵀ` on `Sym²₀(ℂ⁵)`. -/
def goldstoneRotateFourteen (angle : ℝ) (matrix : Matrix (Fin 5) (Fin 5) ℂ) :
    Matrix (Fin 5) (Fin 5) ℂ :=
  goldstoneRotationMatrix angle * matrix * (goldstoneRotationMatrix angle)ᵀ

/-- Exact custodial `P_{LR} = diag(-1, -1, -1, +1, +1) ∈ O(5)` parity matrix protecting
    `Z b_L b̄_L` against tree-level shifts. -/
def custodialParityMatrix : Matrix (Fin 5) (Fin 5) ℂ :=
  Matrix.diagonal ![-1, -1, -1, 1, 1]

/-- Action `M ↦ P_{LR} M P_{LR}ᵀ` of custodial parity `P_{LR}` on `Sym²₀(ℂ⁵)`. -/
def custodialParityAction (matrix : Matrix (Fin 5) (Fin 5) ℂ) : Matrix (Fin 5) (Fin 5) ℂ :=
  custodialParityMatrix * matrix * custodialParityMatrixᵀ

/-- Embedding of any `4 × 4` real orthogonal matrix `Q ∈ O(4)` into `O(4) × {1} ⊂ O(5)`. -/
def blockEmbedFourOrthogonal (block : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 5) (Fin 5) ℂ :=
  fun row column =>
    if hRow : row.val < 4 then
      if hCol : column.val < 4 then
        (block ⟨row.val, hRow⟩ ⟨column.val, hCol⟩ : ℂ)
      else
        0
    else if column = 4 then
      1
    else
      0

/-- `SO(4)`-dressed bilinear form `∑_{r ∈ {1, 4, 9}} m_r ⟨Π_r(U(θ) A U(θ)ᵀ), Π_r(U(θ) B U(θ)ᵀ)⟩`. -/
def dressedFourteenBilinear
    (massSinglet massFourplet massNineplet : ℂ) (angle : ℝ)
    (left right : Matrix (Fin 5) (Fin 5) ℂ) : ℂ :=
  let rotatedLeft := goldstoneRotateFourteen angle left
  let rotatedRight := goldstoneRotateFourteen angle right
  massSinglet *
      hilbertSchmidtInner (projectSingletFourteen rotatedLeft) (projectSingletFourteen rotatedRight) +
    massFourplet *
      hilbertSchmidtInner (projectFourpletFourteen rotatedLeft) (projectFourpletFourteen rotatedRight) +
    massNineplet *
      hilbertSchmidtInner (projectNinepletFourteen rotatedLeft) (projectNinepletFourteen rotatedRight)

private theorem hilbertSchmidtInner_self_eq_frobeniusNormSquared
    (matrix : Matrix (Fin 5) (Fin 5) ℂ) :
    hilbertSchmidtInner matrix matrix = (frobeniusNormSquared matrix : ℂ) := by
  unfold hilbertSchmidtInner frobeniusNormSquared
  push_cast
  refine Finset.sum_congr rfl (fun row _ => Finset.sum_congr rfl (fun column _ => ?_))
  apply Complex.ext
  · simp
    ring
  · simp
    ring

private theorem symmetricTraceless_projector_decomposition_and_orthogonality
    (left right : Matrix (Fin 5) (Fin 5) ℂ)
    (hLeft : isSymmetricTracelessFive left) (hRight : isSymmetricTracelessFive right) :
    (projectSingletFourteen left + projectFourpletFourteen left + projectNinepletFourteen left =
        left) ∧
      isSymmetricTracelessFive (projectSingletFourteen left) ∧
      isSymmetricTracelessFive (projectFourpletFourteen left) ∧
      isSymmetricTracelessFive (projectNinepletFourteen left) ∧
      hilbertSchmidtInner (projectSingletFourteen left) (projectFourpletFourteen right) = 0 ∧
      hilbertSchmidtInner (projectSingletFourteen left) (projectNinepletFourteen right) = 0 ∧
      hilbertSchmidtInner (projectFourpletFourteen left) (projectNinepletFourteen right) = 0 ∧
      hilbertSchmidtInner left right =
        hilbertSchmidtInner (projectSingletFourteen left) (projectSingletFourteen right) +
          hilbertSchmidtInner (projectFourpletFourteen left) (projectFourpletFourteen right) +
          hilbertSchmidtInner (projectNinepletFourteen left) (projectNinepletFourteen right) := by
  have hLeftSym : ∀ i j : Fin 5, left j i = left i j := fun i j =>
    congrFun (congrFun hLeft.1 i) j
  have hLeftTr : left 0 0 + left 1 1 + left 2 2 + left 3 3 + left 4 4 = 0 := by
    have h := hLeft.2
    simpa [Matrix.trace, Matrix.diag, Fin.sum_univ_five, add_assoc] using h
  have hRightTr : right 0 0 + right 1 1 + right 2 2 + right 3 3 + right 4 4 = 0 := by
    have h := hRight.2
    simpa [Matrix.trace, Matrix.diag, Fin.sum_univ_five, add_assoc] using h
  have hScaleLeft : singletProjectionScale left = left 4 4 / 4 := by
    unfold singletProjectionScale
    have hSum : -left 0 0 - left 1 1 - left 2 2 - left 3 3 = left 4 4 := by
      linear_combination -hLeftTr
    rw [hSum]
    ring
  have hScaleRight : singletProjectionScale right = right 4 4 / 4 := by
    unfold singletProjectionScale
    have hSum : -right 0 0 - right 1 1 - right 2 2 - right 3 3 = right 4 4 := by
      linear_combination -hRightTr
    rw [hSum]
    ring
  have hSumEq :
      projectSingletFourteen left + projectFourpletFourteen left + projectNinepletFourteen left =
        left := by
    ext row column
    fin_cases row <;> fin_cases column <;>
      simp [projectSingletFourteen, projectFourpletFourteen, projectNinepletFourteen,
        hScaleLeft] <;> ring
  have hSym1 : isSymmetricTracelessFive (projectSingletFourteen left) := by
    constructor
    · ext row column
      fin_cases row <;> fin_cases column <;> simp [projectSingletFourteen]
    · simp [Matrix.trace, Matrix.diag, Fin.sum_univ_five, projectSingletFourteen]
      ring
  have hSym4 : isSymmetricTracelessFive (projectFourpletFourteen left) := by
    constructor
    · ext row column
      fin_cases row <;> fin_cases column <;>
        simp [projectFourpletFourteen, hLeftSym]
    · simp [Matrix.trace, Matrix.diag, Fin.sum_univ_five, projectFourpletFourteen]
  have hSym9 : isSymmetricTracelessFive (projectNinepletFourteen left) := by
    constructor
    · ext row column
      fin_cases row <;> fin_cases column <;>
        simp [projectNinepletFourteen, projectSingletFourteen, hLeftSym]
    · simp [Matrix.trace, Matrix.diag, Fin.sum_univ_five, projectNinepletFourteen,
        projectSingletFourteen, hScaleLeft]
      linear_combination hLeftTr
  have hOrth14 :
      hilbertSchmidtInner (projectSingletFourteen left) (projectFourpletFourteen right) = 0 := by
    simp [hilbertSchmidtInner, Fin.sum_univ_five, projectSingletFourteen, projectFourpletFourteen]
  have hOrth19 :
      hilbertSchmidtInner (projectSingletFourteen left) (projectNinepletFourteen right) = 0 := by
    simp [hilbertSchmidtInner, Fin.sum_univ_five, projectSingletFourteen, projectNinepletFourteen,
      hScaleRight]
    have hFactor :
        -(star (singletProjectionScale left) * (right 0 0 + right 4 4 / 4)) +
          -(star (singletProjectionScale left) * (right 1 1 + right 4 4 / 4)) +
          -(star (singletProjectionScale left) * (right 2 2 + right 4 4 / 4)) +
          -(star (singletProjectionScale left) * (right 3 3 + right 4 4 / 4)) =
        -star (singletProjectionScale left) *
          (right 0 0 + right 1 1 + right 2 2 + right 3 3 + right 4 4) := by
      ring
    rw [hFactor, hRightTr, mul_zero]
  have hOrth49 :
      hilbertSchmidtInner (projectFourpletFourteen left) (projectNinepletFourteen right) = 0 := by
    simp [hilbertSchmidtInner, Fin.sum_univ_five, projectFourpletFourteen, projectNinepletFourteen]
  have hPythag :
      hilbertSchmidtInner left right =
        hilbertSchmidtInner (projectSingletFourteen left) (projectSingletFourteen right) +
          hilbertSchmidtInner (projectFourpletFourteen left) (projectFourpletFourteen right) +
          hilbertSchmidtInner (projectNinepletFourteen left) (projectNinepletFourteen right) := by
    simp [hilbertSchmidtInner, Fin.sum_univ_five, projectSingletFourteen, projectFourpletFourteen,
      projectNinepletFourteen, hScaleLeft, hScaleRight]
    have hLeft4 : left 4 4 = -(left 0 0 + left 1 1 + left 2 2 + left 3 3) := by
      linear_combination hLeftTr
    have hRight4 : right 4 4 = -(right 0 0 + right 1 1 + right 2 2 + right 3 3) := by
      linear_combination hRightTr
    have hStarLeft4 :
        star (left 4 4) =
          -(star (left 0 0) + star (left 1 1) + star (left 2 2) + star (left 3 3)) := by
      rw [hLeft4]
      simp [add_assoc]
    rw [hRight4, hStarLeft4]
    ring
  exact ⟨hSumEq, hSym1, hSym4, hSym9, hOrth14, hOrth19, hOrth49, hPythag⟩

private theorem fourteenPletOrthonormalBasis_properties :
    (∀ index : Fin 14, isSymmetricTracelessFive (fourteenPletOrthonormalBasis index)) ∧
      (∀ first second : Fin 14,
        hilbertSchmidtInner (fourteenPletOrthonormalBasis first)
            (fourteenPletOrthonormalBasis second) =
          if first = second then 1 else 0) ∧
      (∀ matrix : Matrix (Fin 5) (Fin 5) ℂ,
        isSymmetricTracelessFive matrix →
        matrix =
          ∑ index : Fin 14,
            hilbertSchmidtInner (fourteenPletOrthonormalBasis index) matrix •
              fourteenPletOrthonormalBasis index) := by
  have hSq2 : ((Real.sqrt 2 : ℝ) : ℂ) ^ 2 = 2 := by
    exact_mod_cast Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)
  have hSq6 : ((Real.sqrt 6 : ℝ) : ℂ) ^ 2 = 6 := by
    exact_mod_cast Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 6)
  have hSq12 : ((Real.sqrt 12 : ℝ) : ℂ) ^ 2 = 12 := by
    exact_mod_cast Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 12)
  have hSq20 : ((Real.sqrt 20 : ℝ) : ℂ) ^ 2 = 20 := by
    exact_mod_cast Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 20)
  have hNe2 : ((Real.sqrt 2 : ℝ) : ℂ) ≠ 0 := by
    exact_mod_cast ne_of_gt (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 2))
  have hNe6 : ((Real.sqrt 6 : ℝ) : ℂ) ≠ 0 := by
    exact_mod_cast ne_of_gt (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 6))
  have hNe12 : ((Real.sqrt 12 : ℝ) : ℂ) ≠ 0 := by
    exact_mod_cast ne_of_gt (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 12))
  have hNe20 : ((Real.sqrt 20 : ℝ) : ℂ) ≠ 0 := by
    exact_mod_cast ne_of_gt (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 20))
  have hSymTr : ∀ index : Fin 14, isSymmetricTracelessFive (fourteenPletOrthonormalBasis index) := by
    intro index
    fin_cases index <;> constructor
    all_goals
      first
      | (ext row column
         fin_cases row <;> fin_cases column <;>
           simp [fourteenPletOrthonormalBasis, symmetricOffDiagonalBasis])
      | (simp [Matrix.trace, Matrix.diag, Fin.sum_univ_five, fourteenPletOrthonormalBasis,
           symmetricOffDiagonalBasis]
         try ring)
  have hOrtho :
      ∀ first second : Fin 14,
        hilbertSchmidtInner (fourteenPletOrthonormalBasis first)
            (fourteenPletOrthonormalBasis second) =
          if first = second then 1 else 0 := by
    intro first second
    have hInv2 : (((1 / Real.sqrt 2 : ℝ) : ℂ) * ((1 / Real.sqrt 2 : ℝ) : ℂ)) = 1 / 2 := by
      push_cast
      field_simp [hNe2]
      exact hSq2.symm
    have hInv6 : (((1 / Real.sqrt 6 : ℝ) : ℂ) * ((1 / Real.sqrt 6 : ℝ) : ℂ)) = 1 / 6 := by
      push_cast
      field_simp [hNe6]
      exact hSq6.symm
    have hInv12 : (((1 / Real.sqrt 12 : ℝ) : ℂ) * ((1 / Real.sqrt 12 : ℝ) : ℂ)) = 1 / 12 := by
      push_cast
      field_simp [hNe12]
      exact hSq12.symm
    have hInv20 : (((1 / Real.sqrt 20 : ℝ) : ℂ) * ((1 / Real.sqrt 20 : ℝ) : ℂ)) = 1 / 20 := by
      push_cast
      field_simp [hNe20]
      exact hSq20.symm
    fin_cases first <;> fin_cases second <;>
      simp [hilbertSchmidtInner, Fin.sum_univ_five, fourteenPletOrthonormalBasis,
        symmetricOffDiagonalBasis, Complex.star_def] <;>
      first
      | ring
      | (have h1 := hInv2; have h2 := hInv6; have h3 := hInv12; have h4 := hInv20
         push_cast at h1 h2 h3 h4 ⊢
         linear_combination (2 : ℂ) * h1)
      | (have h2 := hInv6; push_cast at h2 ⊢; linear_combination (6 : ℂ) * h2)
      | (have h3 := hInv12; push_cast at h3 ⊢; linear_combination (12 : ℂ) * h3)
      | (have h4 := hInv20; push_cast at h4 ⊢; linear_combination (20 : ℂ) * h4)
  have hSpan :
      ∀ matrix : Matrix (Fin 5) (Fin 5) ℂ,
        isSymmetricTracelessFive matrix →
        matrix =
          ∑ index : Fin 14,
            hilbertSchmidtInner (fourteenPletOrthonormalBasis index) matrix •
              fourteenPletOrthonormalBasis index := by
    intro matrix hSym
    have hM : ∀ i j : Fin 5, matrix j i = matrix i j := fun i j =>
      congrFun (congrFun hSym.1 i) j
    have hTr : matrix 0 0 + matrix 1 1 + matrix 2 2 + matrix 3 3 + matrix 4 4 = 0 := by
      have h := hSym.2
      simpa [Matrix.trace, Matrix.diag, Fin.sum_univ_five, add_assoc] using h
    have hInv2 : (((Real.sqrt 2 : ℝ) : ℂ)⁻¹) ^ 2 = 1 / 2 := by
      field_simp [hNe2]; exact hSq2.symm
    have hInv6 : (((Real.sqrt 6 : ℝ) : ℂ)⁻¹) ^ 2 = 1 / 6 := by
      field_simp [hNe6]; exact hSq6.symm
    have hInv12 : (((Real.sqrt 12 : ℝ) : ℂ)⁻¹) ^ 2 = 1 / 12 := by
      field_simp [hNe12]; exact hSq12.symm
    have hInv20 : (((Real.sqrt 20 : ℝ) : ℂ)⁻¹) ^ 2 = 1 / 20 := by
      field_simp [hNe20]; exact hSq20.symm
    ext row column
    rw [Matrix.sum_apply]
    fin_cases row <;> fin_cases column <;>
      simp [Fin.sum_univ_succ, Fin.sum_univ_zero, hilbertSchmidtInner, Fin.sum_univ_five,
        fourteenPletOrthonormalBasis, symmetricOffDiagonalBasis, Complex.star_def, hM] <;>
      field_simp [hNe2, hNe6, hNe12, hNe20] <;>
      linear_combination
        (by
          first
          | (ring)
          | (rw [hSq2]; ring)
          | (rw [hSq2, hSq6, hSq12, hSq20]; linear_combination (36 : ℂ) * hTr)
          | (rw [hSq20]; linear_combination (4 : ℂ) * hTr))
  exact ⟨hSymTr, hOrtho, hSpan⟩

private theorem so4_block_equivariance_of_projectors
    (block : Matrix (Fin 4) (Fin 4) ℝ) (hOrth : block * blockᵀ = 1)
    (matrix : Matrix (Fin 5) (Fin 5) ℂ) (hSym : isSymmetricTracelessFive matrix) :
    let lift := blockEmbedFourOrthogonal block
    projectSingletFourteen (lift * matrix * liftᵀ) =
        lift * projectSingletFourteen matrix * liftᵀ ∧
      projectFourpletFourteen (lift * matrix * liftᵀ) =
        lift * projectFourpletFourteen matrix * liftᵀ ∧
      projectNinepletFourteen (lift * matrix * liftᵀ) =
        lift * projectNinepletFourteen matrix * liftᵀ := by
  intro lift
  have hOrthC : ∀ i j : Fin 4,
      ∑ k : Fin 4, (block i k : ℂ) * (block j k : ℂ) = if i = j then 1 else 0 := by
    intro i j
    have h := congrFun (congrFun hOrth i) j
    have hReal : ∑ k : Fin 4, block i k * block j k = if i = j then 1 else 0 := by
      simpa [Matrix.mul_apply, Matrix.transpose_apply, Matrix.one_apply] using h
    exact_mod_cast hReal
  have hOrthT : blockᵀ * block = 1 := by
    have hDet := Matrix.mul_eq_one_comm.mp hOrth
    exact hDet
  have hTraceLift : Matrix.trace (lift * matrix * liftᵀ) = 0 := by
    have hLiftOrth : liftᵀ * lift = 1 := by
      ext row column
      fin_cases row <;> fin_cases column <;>
        simp [lift, blockEmbedFourOrthogonal, Matrix.mul_apply, Fin.sum_univ_five,
          Matrix.one_apply]
      all_goals
        first
        | rfl
        | (have h := congrFun (congrFun hOrthT _) _
           have hR : ∑ k : Fin 4, block k _ * block k _ = _ := by
             simpa [Matrix.mul_apply, Matrix.transpose_apply, Matrix.one_apply,
               Fin.sum_univ_four] using h
           exact_mod_cast hR)
    rw [Matrix.trace_mul_cycle, hLiftOrth, one_mul, hSym.2]
  have hCorner44 : (lift * matrix * liftᵀ) 4 4 = matrix 4 4 := by
    simp [lift, blockEmbedFourOrthogonal, Matrix.mul_apply, Fin.sum_univ_five]
  have hScaleOrig : singletProjectionScale matrix = matrix 4 4 / 4 := by
    unfold singletProjectionScale
    have hTr : matrix 0 0 + matrix 1 1 + matrix 2 2 + matrix 3 3 + matrix 4 4 = 0 := by
      simpa [Matrix.trace, Matrix.diag, Fin.sum_univ_five, add_assoc] using hSym.2
    have hSum : -matrix 0 0 - matrix 1 1 - matrix 2 2 - matrix 3 3 = matrix 4 4 := by
      linear_combination -hTr
    rw [hSum]; ring
  have hScaleRot : singletProjectionScale (lift * matrix * liftᵀ) = matrix 4 4 / 4 := by
    unfold singletProjectionScale
    have hTr :
        (lift * matrix * liftᵀ) 0 0 + (lift * matrix * liftᵀ) 1 1 +
          (lift * matrix * liftᵀ) 2 2 + (lift * matrix * liftᵀ) 3 3 +
          (lift * matrix * liftᵀ) 4 4 = 0 := by
      simpa [Matrix.trace, Matrix.diag, Fin.sum_univ_five, add_assoc] using hTraceLift
    have hSum :
        -(lift * matrix * liftᵀ) 0 0 - (lift * matrix * liftᵀ) 1 1 -
          (lift * matrix * liftᵀ) 2 2 - (lift * matrix * liftᵀ) 3 3 =
          (lift * matrix * liftᵀ) 4 4 := by
      linear_combination -hTr
    rw [hSum, hCorner44]; ring
  have hEq1 :
      projectSingletFourteen (lift * matrix * liftᵀ) =
        lift * projectSingletFourteen matrix * liftᵀ := by
    ext row column
    by_cases hR : row.val < 4
    · by_cases hC : column.val < 4
      · have hLhs :
            projectSingletFourteen (lift * matrix * liftᵀ) row column =
              if row = column then -(matrix 4 4 / 4) else 0 := by
          fin_cases row <;> fin_cases column <;>
            simp_all [projectSingletFourteen, hScaleRot]
        have hRhs :
            (lift * projectSingletFourteen matrix * liftᵀ) row column =
              -(matrix 4 4 / 4) *
                ∑ k : Fin 4, (block ⟨row.val, hR⟩ k : ℂ) * (block ⟨column.val, hC⟩ k : ℂ) := by
          simp [lift, blockEmbedFourOrthogonal, projectSingletFourteen, hScaleOrig,
            Matrix.mul_apply, Fin.sum_univ_five, Fin.sum_univ_four, hR, hC]
          ring
        rw [hLhs, hRhs, hOrthC ⟨row.val, hR⟩ ⟨column.val, hC⟩]
        by_cases hEq : row = column
        · subst hEq; simp
        · have hFinNe : (⟨row.val, hR⟩ : Fin 4) ≠ ⟨column.val, hC⟩ := by
            intro h; apply hEq; exact Fin.ext (congrArg Fin.val h)
          simp [hEq, hFinNe]
      · have hCol4 : column = 4 := by omega
        subst hCol4
        fin_cases row <;> simp_all [lift, blockEmbedFourOrthogonal, projectSingletFourteen,
          Matrix.mul_apply, Fin.sum_univ_five]
    · have hRow4 : row = 4 := by omega
      subst hRow4
      fin_cases column <;>
        simp [lift, blockEmbedFourOrthogonal, projectSingletFourteen, hScaleOrig, hScaleRot,
          Matrix.mul_apply, Fin.sum_univ_five]
  have hEq4 :
      projectFourpletFourteen (lift * matrix * liftᵀ) =
        lift * projectFourpletFourteen matrix * liftᵀ := by
    ext row column
    fin_cases row <;> fin_cases column <;>
      simp [lift, blockEmbedFourOrthogonal, projectFourpletFourteen, Matrix.mul_apply,
        Fin.sum_univ_five] <;> ring
  have hEq9 :
      projectNinepletFourteen (lift * matrix * liftᵀ) =
        lift * projectNinepletFourteen matrix * liftᵀ := by
    have hLiftSym : isSymmetricTracelessFive (lift * matrix * liftᵀ) := by
      refine ⟨?_, hTraceLift⟩
      rw [Matrix.transpose_mul, Matrix.transpose_mul, Matrix.transpose_transpose, hSym.1,
        Matrix.mul_assoc]
    have hDec1 :=
      (symmetricTraceless_projector_decomposition_and_orthogonality
        (lift * matrix * liftᵀ) (lift * matrix * liftᵀ) hLiftSym hLiftSym).1
    have hDec2 :=
      (symmetricTraceless_projector_decomposition_and_orthogonality matrix matrix hSym hSym).1
    have hMulDec :
        lift * projectSingletFourteen matrix * liftᵀ +
          lift * projectFourpletFourteen matrix * liftᵀ +
          lift * projectNinepletFourteen matrix * liftᵀ =
        lift * matrix * liftᵀ := by
      calc lift * projectSingletFourteen matrix * liftᵀ +
            lift * projectFourpletFourteen matrix * liftᵀ +
            lift * projectNinepletFourteen matrix * liftᵀ
          = lift * (projectSingletFourteen matrix + projectFourpletFourteen matrix +
              projectNinepletFourteen matrix) * liftᵀ := by
            simp [Matrix.mul_add, Matrix.add_mul]
        _ = lift * matrix * liftᵀ := by rw [hDec2]
    rw [← hEq1, ← hEq4] at hMulDec
    have hFinal :
        projectNinepletFourteen (lift * matrix * liftᵀ) =
          lift * projectNinepletFourteen matrix * liftᵀ := by
      ext row column
      have hA := congrFun (congrFun hDec1 row) column
      have hB := congrFun (congrFun hMulDec row) column
      simp only [Matrix.add_apply] at hA hB
      linear_combination hA - hB
    exact hFinal
  exact ⟨hEq1, hEq4, hEq9⟩

private theorem goldstoneRotationMatrix_orthogonal_and_inner_invariant (angle : ℝ) :
    goldstoneRotationMatrix angle * (goldstoneRotationMatrix angle)ᵀ = 1 ∧
      (goldstoneRotationMatrix angle)ᵀ * goldstoneRotationMatrix angle = 1 ∧
      (goldstoneRotationMatrix angle).det = 1 ∧
      (∀ matrix : Matrix (Fin 5) (Fin 5) ℂ,
        isSymmetricTracelessFive matrix →
        isSymmetricTracelessFive (goldstoneRotateFourteen angle matrix)) ∧
      (∀ left right : Matrix (Fin 5) (Fin 5) ℂ,
        hilbertSchmidtInner (goldstoneRotateFourteen angle left)
            (goldstoneRotateFourteen angle right) =
          hilbertSchmidtInner left right) := by
  have hTrig : ((Real.cos angle : ℂ) ^ 2 + (Real.sin angle : ℂ) ^ 2) = 1 := by
    exact_mod_cast Real.cos_sq_add_sin_sq angle
  have hOrthR : goldstoneRotationMatrix angle * (goldstoneRotationMatrix angle)ᵀ = 1 := by
    ext row column
    fin_cases row <;> fin_cases column <;>
      simp [goldstoneRotationMatrix, Matrix.mul_apply, Fin.sum_univ_five] <;>
      linear_combination (by first | ring | exact hTrig)
  have hOrthL : (goldstoneRotationMatrix angle)ᵀ * goldstoneRotationMatrix angle = 1 :=
    Matrix.mul_eq_one_comm.mp hOrthR
  have hDet : (goldstoneRotationMatrix angle).det = 1 := by
    rw [Matrix.det_succ_row_zero]
    simp [goldstoneRotationMatrix, Fin.sum_univ_five, Fin.sum_univ_four,
      Matrix.det_succ_row_zero, Matrix.det_fin_three, Matrix.det_fin_two,
      Matrix.submatrix]
    linear_combination hTrig
  have hPresSym :
      ∀ matrix : Matrix (Fin 5) (Fin 5) ℂ,
        isSymmetricTracelessFive matrix →
        isSymmetricTracelessFive (goldstoneRotateFourteen angle matrix) := by
    intro matrix hSym
    constructor
    · unfold goldstoneRotateFourteen
      rw [Matrix.transpose_mul, Matrix.transpose_mul, Matrix.transpose_transpose, hSym.1,
        Matrix.mul_assoc]
    · unfold goldstoneRotateFourteen
      rw [Matrix.trace_mul_cycle, hOrthL, one_mul, hSym.2]
  have hInner :
      ∀ left right : Matrix (Fin 5) (Fin 5) ℂ,
        hilbertSchmidtInner (goldstoneRotateFourteen angle left)
            (goldstoneRotateFourteen angle right) =
          hilbertSchmidtInner left right := by
    intro left right
    have hStarU :
        ∀ i j : Fin 5,
          star (goldstoneRotationMatrix angle i j) = goldstoneRotationMatrix angle i j := by
      intro i j
      fin_cases i <;> fin_cases j <;>
        simp [goldstoneRotationMatrix, Complex.star_def]
    have hRewrite :
        ∀ A B : Matrix (Fin 5) (Fin 5) ℂ,
          hilbertSchmidtInner A B = Matrix.trace (Aᴴ * B) := by
      intro A B
      simp [hilbertSchmidtInner, Matrix.trace, Matrix.diag, Matrix.mul_apply,
        Matrix.conjTranspose_apply]
      rw [Finset.sum_comm]
    have hConjU : (goldstoneRotationMatrix angle)ᴴ = (goldstoneRotationMatrix angle)ᵀ := by
      ext i j
      simp [Matrix.conjTranspose_apply, hStarU]
    have hConjUT : ((goldstoneRotationMatrix angle)ᵀ)ᴴ = goldstoneRotationMatrix angle := by
      ext i j
      simp [Matrix.conjTranspose_apply, hStarU]
    rw [hRewrite, hRewrite]
    unfold goldstoneRotateFourteen
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, hConjU, hConjUT]
    calc Matrix.trace
          (goldstoneRotationMatrix angle * leftᴴ * (goldstoneRotationMatrix angle)ᵀ *
            (goldstoneRotationMatrix angle * right * (goldstoneRotationMatrix angle)ᵀ))
        = Matrix.trace
            (goldstoneRotationMatrix angle * leftᴴ *
              ((goldstoneRotationMatrix angle)ᵀ * goldstoneRotationMatrix angle) *
              right * (goldstoneRotationMatrix angle)ᵀ) := by
          simp [Matrix.mul_assoc]
      _ = Matrix.trace
            (goldstoneRotationMatrix angle * leftᴴ * right * (goldstoneRotationMatrix angle)ᵀ) := by
          rw [hOrthL, Matrix.mul_one]
      _ = Matrix.trace
            ((goldstoneRotationMatrix angle)ᵀ * goldstoneRotationMatrix angle * (leftᴴ * right)) := by
          rw [Matrix.trace_mul_cycle]
          simp [Matrix.mul_assoc]
      _ = Matrix.trace (leftᴴ * right) := by
          rw [hOrthL, one_mul]
  exact ⟨hOrthR, hOrthL, hDet, hPresSym, hInner⟩

private theorem goldstone_shift_protection_equal_masses
    (commonMass : ℂ) (angle : ℝ) (left right : Matrix (Fin 5) (Fin 5) ℂ)
    (hLeft : isSymmetricTracelessFive left) (hRight : isSymmetricTracelessFive right) :
    dressedFourteenBilinear commonMass commonMass commonMass angle left right =
      commonMass * hilbertSchmidtInner left right := by
  have hRot := goldstoneRotationMatrix_orthogonal_and_inner_invariant angle
  have hRotLeft := hRot.2.2.2.1 left hLeft
  have hRotRight := hRot.2.2.2.1 right hRight
  have hPythag :=
    (symmetricTraceless_projector_decomposition_and_orthogonality
      (goldstoneRotateFourteen angle left) (goldstoneRotateFourteen angle right)
      hRotLeft hRotRight).2.2.2.2.2.2.2
  unfold dressedFourteenBilinear
  dsimp only
  rw [← mul_add, ← mul_add, ← hPythag, hRot.2.2.2.2 left right]

private theorem mchm14_exact_projection_weights_and_yukawa_overlaps (angle : ℝ) :
    let sineSq := Real.sin angle ^ 2
    let rotTopLeft := goldstoneRotateFourteen angle embeddedTopLeftFourplet
    let rotBottomLeft := goldstoneRotateFourteen angle embeddedBottomLeftFourplet
    let rotTopRight := goldstoneRotateFourteen angle embeddedTopRightSinglet
    -- Exact t_L projection weights (sum to 1)
    (frobeniusNormSquared (projectSingletFourteen rotTopLeft) =
        (5 / 4 : ℝ) * sineSq * (1 - sineSq) ∧
      frobeniusNormSquared (projectSingletFourteen rotTopLeft) =
        (5 / 16 : ℝ) * Real.sin (2 * angle) ^ 2 ∧
      frobeniusNormSquared (projectFourpletFourteen rotTopLeft) =
        1 - (5 / 2 : ℝ) * sineSq + 2 * sineSq ^ 2 ∧
      frobeniusNormSquared (projectNinepletFourteen rotTopLeft) =
        (5 / 4 : ℝ) * sineSq - (3 / 4 : ℝ) * sineSq ^ 2) ∧
    -- Exact b_L projection weights (w_1 = 0, w_4 = 1 - s, w_9 = s)
    (frobeniusNormSquared (projectSingletFourteen rotBottomLeft) = 0 ∧
      frobeniusNormSquared (projectFourpletFourteen rotBottomLeft) = 1 - sineSq ∧
      frobeniusNormSquared (projectNinepletFourteen rotBottomLeft) = sineSq) ∧
    -- Exact t_R projection weights (sum to 1)
    (frobeniusNormSquared (projectSingletFourteen rotTopRight) =
        (1 - (5 / 4 : ℝ) * sineSq) ^ 2 ∧
      frobeniusNormSquared (projectFourpletFourteen rotTopRight) =
        (5 / 2 : ℝ) * sineSq * (1 - sineSq) ∧
      frobeniusNormSquared (projectFourpletFourteen rotTopRight) =
        (5 / 8 : ℝ) * Real.sin (2 * angle) ^ 2 ∧
      frobeniusNormSquared (projectNinepletFourteen rotTopRight) =
        (15 / 16 : ℝ) * sineSq ^ 2) ∧
    -- Exact Yukawa overlaps in 1, 4, 9 (summing identically to 0)
    (hilbertSchmidtInner (projectSingletFourteen rotTopLeft) (projectSingletFourteen rotTopRight) =
        ((-(Real.sqrt 5 / 2) * Real.sin angle * Real.cos angle * (1 - (5 / 4) * sineSq) : ℝ) : ℂ) ∧
      hilbertSchmidtInner (projectFourpletFourteen rotTopLeft) (projectFourpletFourteen rotTopRight) =
        (((Real.sqrt 5 / 2) * Real.sin angle * Real.cos angle * (1 - 2 * sineSq) : ℝ) : ℂ) ∧
      hilbertSchmidtInner (projectNinepletFourteen rotTopLeft) (projectNinepletFourteen rotTopRight) =
        (((3 / 4) * (Real.sqrt 5 / 2) * Real.sin angle * Real.cos angle * sineSq : ℝ) : ℂ) ∧
      hilbertSchmidtInner (projectSingletFourteen rotTopLeft) (projectSingletFourteen rotTopRight) +
        hilbertSchmidtInner (projectFourpletFourteen rotTopLeft) (projectFourpletFourteen rotTopRight) +
        hilbertSchmidtInner (projectNinepletFourteen rotTopLeft) (projectNinepletFourteen rotTopRight) =
        0) := by
  intro sineSq rotTopLeft rotBottomLeft rotTopRight
  have hCosSq : Real.cos angle ^ 2 = 1 - sineSq := by
    have h := Real.sin_sq_add_cos_sq angle
    dsimp only [sineSq]
    linarith
  have hSin2 : Real.sin (2 * angle) = 2 * Real.sin angle * Real.cos angle := Real.sin_two_mul angle
  have hSqrt20 : Real.sqrt 20 = 2 * Real.sqrt 5 := by
    have h1 : (20 : ℝ) = 2 ^ 2 * 5 := by norm_num
    rw [h1, Real.sqrt_mul (by norm_num : (0 : ℝ) ≤ 2 ^ 2), Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 2)]
  have hSqrt5Sq : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSqrt5Ne : Real.sqrt 5 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hSqrt20Ne : Real.sqrt 20 ≠ 0 := by rw [hSqrt20]; positivity
  have hSqrt5SqC : ((Real.sqrt 5 : ℝ) : ℂ) ^ 2 = 5 := by exact_mod_cast hSqrt5Sq
  have hSqrt5NeC : ((Real.sqrt 5 : ℝ) : ℂ) ≠ 0 := by exact_mod_cast hSqrt5Ne
  have hSqrt20C : ((Real.sqrt 20 : ℝ) : ℂ) = 2 * ((Real.sqrt 5 : ℝ) : ℂ) := by
    exact_mod_cast hSqrt20
  have hCosSqC : ((Real.cos angle : ℂ) ^ 2) = 1 - ((Real.sin angle : ℂ) ^ 2) := by
    exact_mod_cast hCosSq
  refine ⟨⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩⟩
  · -- w_{t_L}^{(1)}
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectSingletFourteen, singletProjectionScale,
      rotTopLeft, goldstoneRotateFourteen, goldstoneRotationMatrix, embeddedTopLeftFourplet,
      Matrix.mul_apply]
    have hExpand :
        (Real.sin angle * Real.cos angle) ^ 2 = sineSq * (1 - sineSq) := by
      rw [mul_pow, hCosSq]
    nlinarith [hExpand, hCosSq]
  · -- w_{t_L}^{(1)} in terms of sin^2(2 angle)
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectSingletFourteen, singletProjectionScale,
      rotTopLeft, goldstoneRotateFourteen, goldstoneRotationMatrix, embeddedTopLeftFourplet,
      Matrix.mul_apply, hSin2]
    ring
  · -- w_{t_L}^{(4)}
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectFourpletFourteen,
      rotTopLeft, goldstoneRotateFourteen, goldstoneRotationMatrix, embeddedTopLeftFourplet,
      Matrix.mul_apply]
    dsimp only [sineSq] at hCosSq ⊢
    nlinarith [hCosSq, sq_nonneg (Real.sin angle)]
  · -- w_{t_L}^{(9)}
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectNinepletFourteen, projectSingletFourteen,
      singletProjectionScale, rotTopLeft, goldstoneRotateFourteen, goldstoneRotationMatrix,
      embeddedTopLeftFourplet, Matrix.mul_apply]
    dsimp only [sineSq] at hCosSq ⊢
    nlinarith [hCosSq, sq_nonneg (Real.sin angle)]
  · -- w_{b_L}^{(1)} = 0
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectSingletFourteen, singletProjectionScale,
      rotBottomLeft, goldstoneRotateFourteen, goldstoneRotationMatrix, embeddedBottomLeftFourplet,
      Matrix.mul_apply]
  · -- w_{b_L}^{(4)} = 1 - s
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectFourpletFourteen,
      rotBottomLeft, goldstoneRotateFourteen, goldstoneRotationMatrix, embeddedBottomLeftFourplet,
      Matrix.mul_apply]
    dsimp only [sineSq] at hCosSq ⊢
    linarith
  · -- w_{b_L}^{(9)} = s
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectNinepletFourteen, projectSingletFourteen,
      singletProjectionScale, rotBottomLeft, goldstoneRotateFourteen, goldstoneRotationMatrix,
      embeddedBottomLeftFourplet, Matrix.mul_apply]
    dsimp only [sineSq]
    ring
  · -- w_{t_R}^{(1)}
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectSingletFourteen, singletProjectionScale,
      rotTopRight, goldstoneRotateFourteen, goldstoneRotationMatrix, embeddedTopRightSinglet,
      fourteenPletOrthonormalBasis, Matrix.mul_apply, hSqrt20]
    field_simp [hSqrt5Ne]
    rw [hSqrt5Sq]
    dsimp only [sineSq] at hCosSq ⊢
    nlinarith [hCosSq, sq_nonneg (Real.sin angle)]
  · -- w_{t_R}^{(4)}
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectFourpletFourteen,
      rotTopRight, goldstoneRotateFourteen, goldstoneRotationMatrix, embeddedTopRightSinglet,
      fourteenPletOrthonormalBasis, Matrix.mul_apply, hSqrt20]
    field_simp [hSqrt5Ne]
    rw [hSqrt5Sq]
    dsimp only [sineSq] at hCosSq ⊢
    nlinarith [hCosSq]
  · -- w_{t_R}^{(4)} in terms of sin^2(2 angle)
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectFourpletFourteen,
      rotTopRight, goldstoneRotateFourteen, goldstoneRotationMatrix, embeddedTopRightSinglet,
      fourteenPletOrthonormalBasis, Matrix.mul_apply, hSqrt20, hSin2]
    field_simp [hSqrt5Ne]
    rw [hSqrt5Sq]
    ring
  · -- w_{t_R}^{(9)}
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectNinepletFourteen, projectSingletFourteen,
      singletProjectionScale, rotTopRight, goldstoneRotateFourteen, goldstoneRotationMatrix,
      embeddedTopRightSinglet, fourteenPletOrthonormalBasis, Matrix.mul_apply, hSqrt20]
    field_simp [hSqrt5Ne]
    rw [hSqrt5Sq]
    dsimp only [sineSq] at hCosSq ⊢
    nlinarith [hCosSq, sq_nonneg (Real.sin angle)]
  · -- Yukawa overlap in channel 1
    simp [hilbertSchmidtInner, Fin.sum_univ_five, projectSingletFourteen, singletProjectionScale,
      rotTopLeft, rotTopRight, goldstoneRotateFourteen, goldstoneRotationMatrix,
      embeddedTopLeftFourplet, embeddedTopRightSinglet, fourteenPletOrthonormalBasis,
      Matrix.mul_apply, Complex.star_def, hSqrt20C]
    push_cast
    field_simp [hSqrt5NeC]
    rw [hSqrt5SqC]
    linear_combination
      (20 : ℂ) * (Real.sin angle : ℂ) * (Real.cos angle : ℂ) * hCosSqC
  · -- Yukawa overlap in channel 4
    simp [hilbertSchmidtInner, Fin.sum_univ_five, projectFourpletFourteen,
      rotTopLeft, rotTopRight, goldstoneRotateFourteen, goldstoneRotationMatrix,
      embeddedTopLeftFourplet, embeddedTopRightSinglet, fourteenPletOrthonormalBasis,
      Matrix.mul_apply, Complex.star_def, hSqrt20C]
    push_cast
    field_simp [hSqrt5NeC]
    rw [hSqrt5SqC]
    linear_combination
      (5 : ℂ) * (Real.sin angle : ℂ) * (Real.cos angle : ℂ) * hCosSqC
  · -- Yukawa overlap in channel 9
    simp [hilbertSchmidtInner, Fin.sum_univ_five, projectNinepletFourteen, projectSingletFourteen,
      singletProjectionScale, rotTopLeft, rotTopRight, goldstoneRotateFourteen,
      goldstoneRotationMatrix, embeddedTopLeftFourplet, embeddedTopRightSinglet,
      fourteenPletOrthonormalBasis, Matrix.mul_apply, Complex.star_def, hSqrt20C]
    push_cast
    field_simp [hSqrt5NeC]
    rw [hSqrt5SqC]
    linear_combination
      -(15 : ℂ) * (Real.sin angle : ℂ) * (Real.cos angle : ℂ) * hCosSqC
  · -- Sum of Yukawa overlaps = 0
    simp [hilbertSchmidtInner, Fin.sum_univ_five, projectSingletFourteen, projectFourpletFourteen,
      projectNinepletFourteen, singletProjectionScale, rotTopLeft, rotTopRight,
      goldstoneRotateFourteen, goldstoneRotationMatrix, embeddedTopLeftFourplet,
      embeddedTopRightSinglet, fourteenPletOrthonormalBasis, Matrix.mul_apply, Complex.star_def,
      hSqrt20C]
    field_simp [hSqrt5NeC]
    ring

private theorem custodial_parity_commutation_and_eigenvalues (angle : ℝ) :
    custodialParityMatrix * custodialParityMatrixᵀ = 1 ∧
      custodialParityMatrix ^ 2 = 1 ∧
      custodialParityMatrix.det = -1 ∧
      custodialParityMatrix * goldstoneRotationMatrix angle =
        goldstoneRotationMatrix angle * custodialParityMatrix ∧
      custodialParityAction (goldstoneRotateFourteen angle embeddedBottomLeftFourplet) =
        -goldstoneRotateFourteen angle embeddedBottomLeftFourplet ∧
      custodialParityAction
          (projectFourpletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet)) =
        -projectFourpletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet) ∧
      custodialParityAction
          (projectNinepletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet)) =
        -projectNinepletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet) ∧
      custodialParityAction (goldstoneRotateFourteen angle embeddedTopRightSinglet) =
        goldstoneRotateFourteen angle embeddedTopRightSinglet ∧
      (∀ index : Fin 3,
        custodialParityAction (fourteenPletOrthonormalBasis ⟨index.val + 11, by omega⟩) =
          fourteenPletOrthonormalBasis ⟨index.val + 11, by omega⟩) ∧
      hilbertSchmidtInner (goldstoneRotateFourteen angle embeddedBottomLeftFourplet)
        embeddedTopRightSinglet = 0 := by
  have hOrth : custodialParityMatrix * custodialParityMatrixᵀ = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [custodialParityMatrix, Matrix.mul_apply, Fin.sum_univ_five]
  have hSq : custodialParityMatrix ^ 2 = 1 := by
    rw [sq]
    ext i j
    fin_cases i <;> fin_cases j <;> simp [custodialParityMatrix, Matrix.mul_apply, Fin.sum_univ_five]
  have hDet : custodialParityMatrix.det = -1 := by
    unfold custodialParityMatrix
    rw [Matrix.det_diagonal]
    simp [Fin.prod_univ_five]
  have hComm :
      custodialParityMatrix * goldstoneRotationMatrix angle =
        goldstoneRotationMatrix angle * custodialParityMatrix := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [custodialParityMatrix, goldstoneRotationMatrix, Matrix.mul_apply, Fin.sum_univ_five]
  have hB :
      custodialParityAction (goldstoneRotateFourteen angle embeddedBottomLeftFourplet) =
        -goldstoneRotateFourteen angle embeddedBottomLeftFourplet := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [custodialParityAction, custodialParityMatrix, goldstoneRotateFourteen,
        goldstoneRotationMatrix, embeddedBottomLeftFourplet, Matrix.mul_apply, Fin.sum_univ_five] <;>
      ring
  have hB4 :
      custodialParityAction
          (projectFourpletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet)) =
        -projectFourpletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet) := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [custodialParityAction, custodialParityMatrix, projectFourpletFourteen,
        goldstoneRotateFourteen, goldstoneRotationMatrix, embeddedBottomLeftFourplet,
        Matrix.mul_apply, Fin.sum_univ_five] <;>
      ring
  have hB9 :
      custodialParityAction
          (projectNinepletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet)) =
        -projectNinepletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet) := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [custodialParityAction, custodialParityMatrix, projectNinepletFourteen,
        projectSingletFourteen, singletProjectionScale, goldstoneRotateFourteen,
        goldstoneRotationMatrix, embeddedBottomLeftFourplet, Matrix.mul_apply, Fin.sum_univ_five] <;>
      ring
  have hT1 :
      custodialParityAction (goldstoneRotateFourteen angle embeddedTopRightSinglet) =
        goldstoneRotateFourteen angle embeddedTopRightSinglet := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [custodialParityAction, custodialParityMatrix, goldstoneRotateFourteen,
        goldstoneRotationMatrix, embeddedTopRightSinglet, fourteenPletOrthonormalBasis,
        Matrix.mul_apply, Fin.sum_univ_five]
  have hNineDiag :
      ∀ index : Fin 3,
        custodialParityAction (fourteenPletOrthonormalBasis ⟨index.val + 11, by omega⟩) =
          fourteenPletOrthonormalBasis ⟨index.val + 11, by omega⟩ := by
    intro index
    fin_cases index <;>
      (ext i j; fin_cases i <;> fin_cases j <;>
        simp [custodialParityAction, custodialParityMatrix, fourteenPletOrthonormalBasis,
          Matrix.mul_apply, Fin.sum_univ_five])
  have hZeroMix :
      hilbertSchmidtInner (goldstoneRotateFourteen angle embeddedBottomLeftFourplet)
        embeddedTopRightSinglet = 0 := by
    simp [hilbertSchmidtInner, Fin.sum_univ_five, goldstoneRotateFourteen,
      goldstoneRotationMatrix, embeddedBottomLeftFourplet, embeddedTopRightSinglet,
      fourteenPletOrthonormalBasis, Matrix.mul_apply]
  exact ⟨hOrth, hSq, hDet, hComm, hB, hB4, hB9, hT1, hNineDiag, hZeroMix⟩

private theorem mchm14_two_harmonic_determinant_polynomials
    (deltaQuarkSinglet deltaQuarkNineplet deltaUpFourplet deltaUpNineplet angle : ℝ) :
    let sineSq := Real.sin angle ^ 2
    let rotTopLeft := goldstoneRotateFourteen angle embeddedTopLeftFourplet
    let rotBottomLeft := goldstoneRotateFourteen angle embeddedBottomLeftFourplet
    let rotTopRight := goldstoneRotateFourteen angle embeddedTopRightSinglet
    frobeniusNormSquared (projectFourpletFourteen rotTopLeft) +
        (1 + deltaQuarkSinglet) * frobeniusNormSquared (projectSingletFourteen rotTopLeft) +
        (1 + deltaQuarkNineplet) * frobeniusNormSquared (projectNinepletFourteen rotTopLeft) =
      1 + (5 / 4 : ℝ) * (deltaQuarkSinglet + deltaQuarkNineplet) * sineSq +
        (-(5 / 4 : ℝ) * deltaQuarkSinglet - (3 / 4 : ℝ) * deltaQuarkNineplet) * sineSq ^ 2 ∧
      frobeniusNormSquared (projectFourpletFourteen rotBottomLeft) +
        (1 + deltaQuarkNineplet) * frobeniusNormSquared (projectNinepletFourteen rotBottomLeft) =
      1 + deltaQuarkNineplet * sineSq ∧
      frobeniusNormSquared (projectSingletFourteen rotTopRight) +
        (1 + deltaUpFourplet) * frobeniusNormSquared (projectFourpletFourteen rotTopRight) +
        (1 + deltaUpNineplet) * frobeniusNormSquared (projectNinepletFourteen rotTopRight) =
      1 + (5 / 2 : ℝ) * deltaUpFourplet * sineSq +
        (-(5 / 2 : ℝ) * deltaUpFourplet + (15 / 16 : ℝ) * deltaUpNineplet) * sineSq ^ 2 := by
  intro sineSq rotTopLeft rotBottomLeft rotTopRight
  have hW := mchm14_exact_projection_weights_and_yukawa_overlaps angle
  refine ⟨?_, ?_, ?_⟩
  · rw [hW.1.1, hW.1.2.2.1, hW.1.2.2.2]
    ring
  · rw [hW.2.1.2.1, hW.2.1.2.2]
    ring
  · rw [hW.2.2.1.1, hW.2.2.1.2.1, hW.2.2.1.2.2.2]
    ring

/-- **Headline Theorem 2 (`MCHM₁₄` `5 × 5` Symmetric Traceless `14 = 1 ⊕ 4 ⊕ 9` Decomposition,
    Goldstone Shift Protection, Custodial `P_{LR}`, and Two-Harmonic Invariants):**
    Constructs the `5 × 5` complex symmetric traceless `14`-plet of `SO(5)` from first principles:
    (1) explicit `14`-element orthonormal basis of `Sym²₀(ℂ⁵)` spanning `1 ⊕ 4 ⊕ 9` with exact
        projector orthogonality, Pythagorean identity, and `O(4)` equivariance,
    (2) exact `SO(5)` Goldstone rotation `U(θ) ∈ SO(5)` (`U Uᵀ = I₅`, `det U = 1`, inner-product
        invariance) and exact `SO(5)` Goldstone shift protection when `M₁ = M₄ = M₉`,
    (3) exact projection weights and Yukawa overlaps for `(Q_{t_L}, Q_{b_L}, T₁)` across all angles
        `θ ∈ ℝ` (including `b_L → 9` mixing `w_{b_L}^{(9)} = sin² θ`, `w_{b_L}^{(1)} = 0`, and
        exact `O₁ + O₄ + O₉ = 0`),
    (4) exact custodial parity `P_{LR} = diag(-1, -1, -1, 1, 1) ∈ O(5)` commuting with `U(θ)` and
        preserving eigenvalue `-1` on rotated `b_L` (and both its `4` and `9` components) vs `+1`
        on `T₁` and the `9₀` traceless diagonal subspace,
    (5) exact `MCHM₁₄` two-harmonic `O(s), O(s²)` determinant polynomials `(p_L, p_b, p_R)`
        exhibiting the linear-in-`Δ_Q` `O(s²)` quartic term. -/
theorem thm_mchm14_symmetric_traceless_so5_decomposition_and_custodial_protection :
    -- (1) Explicit 14 = 1 + 4 + 9 orthonormal basis, projector decomposition, and O(4) equivariance
    ((∀ index : Fin 14, isSymmetricTracelessFive (fourteenPletOrthonormalBasis index)) ∧
     (∀ first second : Fin 14,
        hilbertSchmidtInner (fourteenPletOrthonormalBasis first)
            (fourteenPletOrthonormalBasis second) =
          if first = second then 1 else 0) ∧
     (∀ matrix : Matrix (Fin 5) (Fin 5) ℂ,
        isSymmetricTracelessFive matrix →
        matrix =
          ∑ index : Fin 14,
            hilbertSchmidtInner (fourteenPletOrthonormalBasis index) matrix •
              fourteenPletOrthonormalBasis index) ∧
     (∀ left right : Matrix (Fin 5) (Fin 5) ℂ,
        isSymmetricTracelessFive left → isSymmetricTracelessFive right →
        projectSingletFourteen left + projectFourpletFourteen left + projectNinepletFourteen left =
            left ∧
          hilbertSchmidtInner (projectSingletFourteen left) (projectFourpletFourteen right) = 0 ∧
          hilbertSchmidtInner (projectSingletFourteen left) (projectNinepletFourteen right) = 0 ∧
          hilbertSchmidtInner (projectFourpletFourteen left) (projectNinepletFourteen right) = 0 ∧
          hilbertSchmidtInner left right =
            hilbertSchmidtInner (projectSingletFourteen left) (projectSingletFourteen right) +
              hilbertSchmidtInner (projectFourpletFourteen left) (projectFourpletFourteen right) +
              hilbertSchmidtInner (projectNinepletFourteen left) (projectNinepletFourteen right)) ∧
     (∀ block : Matrix (Fin 4) (Fin 4) ℝ, block * blockᵀ = 1 →
        ∀ matrix : Matrix (Fin 5) (Fin 5) ℂ, isSymmetricTracelessFive matrix →
        let lift := blockEmbedFourOrthogonal block
        projectSingletFourteen (lift * matrix * liftᵀ) =
            lift * projectSingletFourteen matrix * liftᵀ ∧
          projectFourpletFourteen (lift * matrix * liftᵀ) =
            lift * projectFourpletFourteen matrix * liftᵀ ∧
          projectNinepletFourteen (lift * matrix * liftᵀ) =
            lift * projectNinepletFourteen matrix * liftᵀ)) ∧
    -- (2) Goldstone rotation in SO(5) and exact SO(5) shift symmetry when M_1 = M_4 = M_9
    (∀ angle : ℝ,
      goldstoneRotationMatrix angle * (goldstoneRotationMatrix angle)ᵀ = 1 ∧
        (goldstoneRotationMatrix angle).det = 1 ∧
        ∀ commonMass : ℂ, ∀ left right : Matrix (Fin 5) (Fin 5) ℂ,
          isSymmetricTracelessFive left → isSymmetricTracelessFive right →
          dressedFourteenBilinear commonMass commonMass commonMass angle left right =
            commonMass * hilbertSchmidtInner left right) ∧
    -- (3) Exact projection weights and Yukawa overlaps for t_L, b_L, t_R for all real angles
    (∀ angle : ℝ,
      let sineSq := Real.sin angle ^ 2
      let rotTopLeft := goldstoneRotateFourteen angle embeddedTopLeftFourplet
      let rotBottomLeft := goldstoneRotateFourteen angle embeddedBottomLeftFourplet
      let rotTopRight := goldstoneRotateFourteen angle embeddedTopRightSinglet
      frobeniusNormSquared (projectSingletFourteen rotTopLeft) =
          (5 / 4 : ℝ) * sineSq * (1 - sineSq) ∧
        frobeniusNormSquared (projectSingletFourteen rotTopLeft) =
          (5 / 16 : ℝ) * Real.sin (2 * angle) ^ 2 ∧
        frobeniusNormSquared (projectFourpletFourteen rotTopLeft) =
          1 - (5 / 2 : ℝ) * sineSq + 2 * sineSq ^ 2 ∧
        frobeniusNormSquared (projectNinepletFourteen rotTopLeft) =
          (5 / 4 : ℝ) * sineSq - (3 / 4 : ℝ) * sineSq ^ 2 ∧
        frobeniusNormSquared (projectSingletFourteen rotBottomLeft) = 0 ∧
        frobeniusNormSquared (projectFourpletFourteen rotBottomLeft) = 1 - sineSq ∧
        frobeniusNormSquared (projectNinepletFourteen rotBottomLeft) = sineSq ∧
        frobeniusNormSquared (projectSingletFourteen rotTopRight) =
          (1 - (5 / 4 : ℝ) * sineSq) ^ 2 ∧
        frobeniusNormSquared (projectFourpletFourteen rotTopRight) =
          (5 / 2 : ℝ) * sineSq * (1 - sineSq) ∧
        frobeniusNormSquared (projectFourpletFourteen rotTopRight) =
          (5 / 8 : ℝ) * Real.sin (2 * angle) ^ 2 ∧
        frobeniusNormSquared (projectNinepletFourteen rotTopRight) =
          (15 / 16 : ℝ) * sineSq ^ 2 ∧
        hilbertSchmidtInner (projectSingletFourteen rotTopLeft) (projectSingletFourteen rotTopRight) =
          ((-(Real.sqrt 5 / 2) * Real.sin angle * Real.cos angle * (1 - (5 / 4) * sineSq) : ℝ) : ℂ) ∧
        hilbertSchmidtInner (projectFourpletFourteen rotTopLeft) (projectFourpletFourteen rotTopRight) =
          (((Real.sqrt 5 / 2) * Real.sin angle * Real.cos angle * (1 - 2 * sineSq) : ℝ) : ℂ) ∧
        hilbertSchmidtInner (projectNinepletFourteen rotTopLeft) (projectNinepletFourteen rotTopRight) =
          (((3 / 4) * (Real.sqrt 5 / 2) * Real.sin angle * Real.cos angle * sineSq : ℝ) : ℂ) ∧
        hilbertSchmidtInner (projectSingletFourteen rotTopLeft) (projectSingletFourteen rotTopRight) +
          hilbertSchmidtInner (projectFourpletFourteen rotTopLeft) (projectFourpletFourteen rotTopRight) +
          hilbertSchmidtInner (projectNinepletFourteen rotTopLeft) (projectNinepletFourteen rotTopRight) =
          0) ∧
    -- (4) Exact custodial P_LR parity commutation and eigenvalue protection
    (∀ angle : ℝ,
      custodialParityMatrix * custodialParityMatrixᵀ = 1 ∧
        custodialParityMatrix.det = -1 ∧
        custodialParityMatrix * goldstoneRotationMatrix angle =
          goldstoneRotationMatrix angle * custodialParityMatrix ∧
        custodialParityAction (goldstoneRotateFourteen angle embeddedBottomLeftFourplet) =
          -goldstoneRotateFourteen angle embeddedBottomLeftFourplet ∧
        custodialParityAction
            (projectFourpletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet)) =
          -projectFourpletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet) ∧
        custodialParityAction
            (projectNinepletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet)) =
          -projectNinepletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet) ∧
        custodialParityAction (goldstoneRotateFourteen angle embeddedTopRightSinglet) =
          goldstoneRotateFourteen angle embeddedTopRightSinglet ∧
        (∀ index : Fin 3,
          custodialParityAction (fourteenPletOrthonormalBasis ⟨index.val + 11, by omega⟩) =
            fourteenPletOrthonormalBasis ⟨index.val + 11, by omega⟩) ∧
        hilbertSchmidtInner (goldstoneRotateFourteen angle embeddedBottomLeftFourplet)
          embeddedTopRightSinglet = 0) ∧
    -- (5) Exact MCHM_14 two-harmonic O(s), O(s^2) determinant polynomials
    (∀ deltaQuarkSinglet deltaQuarkNineplet deltaUpFourplet deltaUpNineplet angle : ℝ,
      let sineSq := Real.sin angle ^ 2
      let rotTopLeft := goldstoneRotateFourteen angle embeddedTopLeftFourplet
      let rotBottomLeft := goldstoneRotateFourteen angle embeddedBottomLeftFourplet
      let rotTopRight := goldstoneRotateFourteen angle embeddedTopRightSinglet
      frobeniusNormSquared (projectFourpletFourteen rotTopLeft) +
          (1 + deltaQuarkSinglet) * frobeniusNormSquared (projectSingletFourteen rotTopLeft) +
          (1 + deltaQuarkNineplet) * frobeniusNormSquared (projectNinepletFourteen rotTopLeft) =
        1 + (5 / 4 : ℝ) * (deltaQuarkSinglet + deltaQuarkNineplet) * sineSq +
          (-(5 / 4 : ℝ) * deltaQuarkSinglet - (3 / 4 : ℝ) * deltaQuarkNineplet) * sineSq ^ 2 ∧
        frobeniusNormSquared (projectFourpletFourteen rotBottomLeft) +
          (1 + deltaQuarkNineplet) * frobeniusNormSquared (projectNinepletFourteen rotBottomLeft) =
        1 + deltaQuarkNineplet * sineSq ∧
        frobeniusNormSquared (projectSingletFourteen rotTopRight) +
          (1 + deltaUpFourplet) * frobeniusNormSquared (projectFourpletFourteen rotTopRight) +
          (1 + deltaUpNineplet) * frobeniusNormSquared (projectNinepletFourteen rotTopRight) =
        1 + (5 / 2 : ℝ) * deltaUpFourplet * sineSq +
          (-(5 / 2 : ℝ) * deltaUpFourplet + (15 / 16 : ℝ) * deltaUpNineplet) * sineSq ^ 2) := by
  have hBasis := fourteenPletOrthonormalBasis_properties
  refine ⟨⟨hBasis.1, hBasis.2.1, hBasis.2.2, ?_, ?_⟩, ?_, ?_, ?_, ?_⟩
  · intro left right hLeft hRight
    have hD := symmetricTraceless_projector_decomposition_and_orthogonality left right hLeft hRight
    exact ⟨hD.1, hD.2.2.2.2.1, hD.2.2.2.2.2.1, hD.2.2.2.2.2.2.1, hD.2.2.2.2.2.2.2⟩
  · intro block hOrth matrix hSym
    exact so4_block_equivariance_of_projectors block hOrth matrix hSym
  · intro angle
    have hRot := goldstoneRotationMatrix_orthogonal_and_inner_invariant angle
    refine ⟨hRot.1, hRot.2.2.1, ?_⟩
    intro commonMass left right hLeft hRight
    exact goldstone_shift_protection_equal_masses commonMass angle left right hLeft hRight
  · intro angle
    have hW := mchm14_exact_projection_weights_and_yukawa_overlaps angle
    exact ⟨hW.1.1, hW.1.2.1, hW.1.2.2.1, hW.1.2.2.2,
      hW.2.1.1, hW.2.1.2.1, hW.2.1.2.2,
      hW.2.2.1.1, hW.2.2.1.2.1, hW.2.2.1.2.2.1, hW.2.2.1.2.2.2,
      hW.2.2.2.1, hW.2.2.2.2.1, hW.2.2.2.2.2.1, hW.2.2.2.2.2.2⟩
  · intro angle
    have hP := custodial_parity_commutation_and_eigenvalues angle
    exact ⟨hP.1, hP.2.2.1, hP.2.2.2.1, hP.2.2.2.2.1, hP.2.2.2.2.2.1, hP.2.2.2.2.2.2.1,
      hP.2.2.2.2.2.2.2.1, hP.2.2.2.2.2.2.2.2.1, hP.2.2.2.2.2.2.2.2.2⟩
  · intro deltaQuarkSinglet deltaQuarkNineplet deltaUpFourplet deltaUpNineplet angle
    exact mchm14_two_harmonic_determinant_polynomials
      deltaQuarkSinglet deltaQuarkNineplet deltaUpFourplet deltaUpNineplet angle

/-! ## Section 3: `T⁶ / ℤ₁₂-I` `ℤ₃` Wilson-Line Torsion, `E₆` Kac Classification, and `SU(6)` / `G_{SM}` Anomalies -/

/-- Exact `6 × 6` integer Coxeter twist matrix `Θ_{F₄ × A₂}` for `T⁶ / ℤ₁₂-I` on the `F₄ × A₂`
    root lattice. -/
def coxeterTwistMatrixF4TimesA2 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![0, 0, 0, -1, 0, 0;
     1, 0, 0,  0, 0, 0;
     0, 1, 0,  1, 0, 0;
     0, 0, 1,  0, 0, 0;
     0, 0, 0,  0, 0, -1;
     0, 0, 0,  0, 1, -1]

/-- Exact `6 × 6` `E₆` Cartan matrix (node `2` is the trivalent branch node connected to `1, 3, 5`). -/
def cartanMatrixE6 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![ 2, -1,  0,  0,  0,  0;
     -1,  2, -1,  0,  0,  0;
      0, -1,  2, -1,  0, -1;
      0,  0, -1,  2, -1,  0;
      0,  0,  0, -1,  2,  0;
      0,  0, -1,  0,  0,  2]

/-- Simple root reflection `s_k = I₆ - e_k (row_k C_{E₆})` on the `E₆` root lattice. -/
def simpleReflectionE6 (rootIndex : Fin 6) : Matrix (Fin 6) (Fin 6) ℤ :=
  fun row column =>
    if row = rootIndex then
      (if row = column then 1 else 0) - cartanMatrixE6 rootIndex column
    else
      if row = column then 1 else 0

/-- Exact `6 × 6` integer Coxeter twist matrix `Θ_{E₆} = s₀ s₁ s₂ s₃ s₄ s₅` for `T⁶ / ℤ₁₂-I`
    on the `E₆` root lattice. -/
def coxeterTwistMatrixE6 : Matrix (Fin 6) (Fin 6) ℤ :=
  simpleReflectionE6 0 * simpleReflectionE6 1 * simpleReflectionE6 2 *
    simpleReflectionE6 3 * simpleReflectionE6 4 * simpleReflectionE6 5

/-- Target Smith Normal Form diagonal matrix `diag(1, 1, 1, 1, 1, 3)` certifying strictly `ℤ / 3 ℤ`
    torsion. -/
def smithNormalFormTargetZ3 : Matrix (Fin 6) (Fin 6) ℤ :=
  Matrix.diagonal ![1, 1, 1, 1, 1, 3]

/-- Unimodular left multiplier `U_{F₄ × A₂} ∈ GL(6, ℤ)` reducing `I₆ - Θ_{F₄ × A₂}` to
    `diag(1, 1, 1, 1, 1, 3)`. -/
def unimodularLeftF4TimesA2 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![ 0, -1, -1, -1, 0, 0;
      0,  0, -1, -1, 0, 0;
      1,  1,  1,  0, 0, 0;
      1,  1,  1,  1, 0, 0;
      0,  0,  0,  0, 1, 0;
      0,  0,  0,  0, 1, 1]

/-- Exact integer inverse of `U_{F₄ × A₂}`. -/
def unimodularLeftInverseF4TimesA2 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![ 1,  0,  0,  1,  0, 0;
     -1,  1,  0,  0,  0, 0;
      0, -1,  1, -1,  0, 0;
      0,  0, -1,  1,  0, 0;
      0,  0,  0,  0,  1, 0;
      0,  0,  0,  0, -1, 1]

/-- Unimodular right multiplier `V_{F₄ × A₂} ∈ GL(6, ℤ)` reducing `I₆ - Θ_{F₄ × A₂}` to
    `diag(1, 1, 1, 1, 1, 3)`. -/
def unimodularRightF4TimesA2 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![1, 0, 0, 0, 0,  0;
     0, 1, 0, 0, 0,  0;
     0, 0, 1, 0, 0,  0;
     0, 0, 0, 1, 0,  0;
     0, 0, 0, 0, 1, -1;
     0, 0, 0, 0, 0,  1]

/-- Exact integer inverse of `V_{F₄ × A₂}`. -/
def unimodularRightInverseF4TimesA2 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![1, 0, 0, 0, 0, 0;
     0, 1, 0, 0, 0, 0;
     0, 0, 1, 0, 0, 0;
     0, 0, 0, 1, 0, 0;
     0, 0, 0, 0, 1, 1;
     0, 0, 0, 0, 0, 1]

/-- Elementary `6 × 6` row-swap matrix. -/
def elementarySwap6 (first second : Fin 6) : Matrix (Fin 6) (Fin 6) ℤ :=
  fun row column =>
    if row = first then (if column = second then 1 else 0)
    else if row = second then (if column = first then 1 else 0)
    else if row = column then 1 else 0

/-- Elementary `6 × 6` row-negation matrix. -/
def elementaryNegate6 (target : Fin 6) : Matrix (Fin 6) (Fin 6) ℤ :=
  fun row column =>
    if row = column then (if row = target then -1 else 1) else 0

/-- Elementary `6 × 6` transvection adding `factor` times row `source` to row `destination`. -/
def elementaryRowAdd6 (destination source : Fin 6) (factor : ℤ) : Matrix (Fin 6) (Fin 6) ℤ :=
  fun row column =>
    (if row = column then 1 else 0) + (if row = destination ∧ column = source then factor else 0)

/-- Unit upper-triangular matrix `I₆ + U_{E₆}` satisfying `(I₆ + U_{E₆}) (I₆ - Θ_{E₆}) = C_{E₆}`. -/
def upperTriangularCartanFactorE6 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![1, -1,  0,  0,  0,  0;
     0,  1, -1,  0,  0,  0;
     0,  0,  1, -1,  0, -1;
     0,  0,  0,  1, -1,  0;
     0,  0,  0,  0,  1,  0;
     0,  0,  0,  0,  0,  1]

/-- Exact integer inverse of `I₆ + U_{E₆}`. -/
def upperTriangularCartanFactorInverseE6 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![1, 1, 1, 1, 1, 1;
     0, 1, 1, 1, 1, 1;
     0, 0, 1, 1, 1, 1;
     0, 0, 0, 1, 1, 0;
     0, 0, 0, 0, 1, 0;
     0, 0, 0, 0, 0, 1]

/-- Left unimodular reduction of `C_{E₆}` to `diag(1, 1, 1, 1, 1, 3)`. -/
def unimodularLeftCartanE6 : Matrix (Fin 6) (Fin 6) ℤ :=
  elementarySwap6 4 5 *
    elementaryRowAdd6 4 5 2 *
    elementaryRowAdd6 5 4 2 *
    elementaryRowAdd6 5 3 3 *
    elementaryRowAdd6 4 3 (-2) *
    elementaryNegate6 3 *
    elementarySwap6 3 4 *
    elementaryRowAdd6 5 2 (-4) *
    elementaryRowAdd6 3 2 1 *
    elementaryNegate6 2 *
    elementarySwap6 2 5 *
    elementaryRowAdd6 2 1 (-3) *
    elementaryNegate6 1 *
    elementarySwap6 1 2 *
    elementaryRowAdd6 1 0 (-2) *
    elementaryNegate6 0 *
    elementarySwap6 0 1

/-- Exact integer inverse of `unimodularLeftCartanE6`. -/
def unimodularLeftCartanInverseE6 : Matrix (Fin 6) (Fin 6) ℤ :=
  elementarySwap6 0 1 *
    elementaryNegate6 0 *
    elementaryRowAdd6 1 0 2 *
    elementarySwap6 1 2 *
    elementaryNegate6 1 *
    elementaryRowAdd6 2 1 3 *
    elementarySwap6 2 5 *
    elementaryNegate6 2 *
    elementaryRowAdd6 3 2 (-1) *
    elementaryRowAdd6 5 2 4 *
    elementarySwap6 3 4 *
    elementaryNegate6 3 *
    elementaryRowAdd6 4 3 2 *
    elementaryRowAdd6 5 3 (-3) *
    elementaryRowAdd6 5 4 (-2) *
    elementaryRowAdd6 4 5 (-2) *
    elementarySwap6 4 5

/-- Unimodular left multiplier `U_{E₆} = U_C (I₆ + U_{E₆}) ∈ GL(6, ℤ)` reducing `I₆ - Θ_{E₆}` to
    `diag(1, 1, 1, 1, 1, 3)`. -/
def unimodularLeftE6 : Matrix (Fin 6) (Fin 6) ℤ :=
  unimodularLeftCartanE6 * upperTriangularCartanFactorE6

/-- Exact integer inverse of `U_{E₆}`. -/
def unimodularLeftInverseE6 : Matrix (Fin 6) (Fin 6) ℤ :=
  upperTriangularCartanFactorInverseE6 * unimodularLeftCartanInverseE6

/-- Unimodular right multiplier `V_{E₆} ∈ GL(6, ℤ)` reducing `I₆ - Θ_{E₆}` to
    `diag(1, 1, 1, 1, 1, 3)`. -/
def unimodularRightE6 : Matrix (Fin 6) (Fin 6) ℤ :=
  (elementaryRowAdd6 1 0 2)ᵀ *
    (elementaryRowAdd6 2 0 (-1))ᵀ *
    (elementaryRowAdd6 2 1 2)ᵀ *
    (elementaryRowAdd6 3 1 (-1))ᵀ *
    (elementaryRowAdd6 5 1 (-1))ᵀ *
    (elementaryRowAdd6 5 2 2)ᵀ *
    (elementaryRowAdd6 4 3 2)ᵀ *
    elementarySwap6 4 5

/-- Exact integer inverse of `V_{E₆}`. -/
def unimodularRightInverseE6 : Matrix (Fin 6) (Fin 6) ℤ :=
  elementarySwap6 4 5 *
    (elementaryRowAdd6 4 3 (-2))ᵀ *
    (elementaryRowAdd6 5 2 (-2))ᵀ *
    (elementaryRowAdd6 5 1 1)ᵀ *
    (elementaryRowAdd6 3 1 1)ᵀ *
    (elementaryRowAdd6 2 1 (-2))ᵀ *
    (elementaryRowAdd6 2 0 1)ᵀ *
    (elementaryRowAdd6 1 0 (-2))ᵀ

/-- Surjective additive torsion projection `(Fin 6 → ℤ) →+ ZMod 3` attached to a unimodular left
    multiplier `U`: `x ↦ ((U *ᵥ x) 5 : ZMod 3)`. -/
def wilsonLineTorsionHomomorphism (leftMultiplier : Matrix (Fin 6) (Fin 6) ℤ) :
    (Fin 6 → ℤ) →+ ZMod 3 where
  toFun vector := ((leftMultiplier *ᵥ vector) 5 : ZMod 3)
  map_zero' := by simp
  map_add' left right := by
    simp [Matrix.mulVec_add]

private theorem smithNormalForm_implies_z3_cokernel
    (operator leftMultiplier leftInverse rightMultiplier rightInverse : Matrix (Fin 6) (Fin 6) ℤ)
    (hLeftInv1 : leftMultiplier * leftInverse = 1)
    (hLeftInv2 : leftInverse * leftMultiplier = 1)
    (hRightInv2 : rightInverse * rightMultiplier = 1)
    (hSnf : leftMultiplier * operator * rightMultiplier = smithNormalFormTargetZ3) :
    (∀ residue : ZMod 3,
      ∃ vector : Fin 6 → ℤ, wilsonLineTorsionHomomorphism leftMultiplier vector = residue) ∧
      (∀ vector : Fin 6 → ℤ,
        wilsonLineTorsionHomomorphism leftMultiplier vector = 0 ↔
          ∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector) ∧
      (∀ vector : Fin 6 → ℤ, ∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = (3 : ℤ) • vector) ∧
      (∀ vector : Fin 6 → ℤ,
        (∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = (2 : ℤ) • vector) →
        ∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector) ∧
      (let generator : Fin 6 → ℤ := leftInverse *ᵥ (fun index => if index = 5 then 1 else 0)
       (¬ ∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = generator) ∧
       (∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = (3 : ℤ) • generator) ∧
       (∀ vector : Fin 6 → ℤ,
         (∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector) ∨
         (∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector - generator) ∨
         (∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector - (2 : ℤ) • generator))) := by
  let unitFive : Fin 6 → ℤ := fun index => if index = 5 then 1 else 0
  let generator : Fin 6 → ℤ := leftInverse *ᵥ unitFive
  have hGenMap : wilsonLineTorsionHomomorphism leftMultiplier generator = 1 := by
    unfold wilsonLineTorsionHomomorphism
    change ((leftMultiplier *ᵥ (leftInverse *ᵥ unitFive)) 5 : ZMod 3) = 1
    rw [Matrix.mulVec_mulVec, hLeftInv1, Matrix.one_mulVec]
    simp [unitFive]
  have hSurj :
      ∀ residue : ZMod 3,
        ∃ vector : Fin 6 → ℤ, wilsonLineTorsionHomomorphism leftMultiplier vector = residue := by
    intro residue
    refine ⟨(residue.val : ℤ) • generator, ?_⟩
    rw [map_zsmul, hGenMap]
    simp
  have hKerEqRange :
      ∀ vector : Fin 6 → ℤ,
        wilsonLineTorsionHomomorphism leftMultiplier vector = 0 ↔
          ∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector := by
    intro vector
    constructor
    · intro hZero
      have hDiv : (3 : ℤ) ∣ (leftMultiplier *ᵥ vector) 5 := by
        have hCast : (((leftMultiplier *ᵥ vector) 5 : ℤ) : ZMod 3) = 0 := hZero
        exact (ZMod.intCast_zmod_eq_zero_iff_dvd _ 3).mp hCast
      rcases hDiv with ⟨quotient, hQuot⟩
      let coords : Fin 6 → ℤ := fun index =>
        if index = 5 then quotient else (leftMultiplier *ᵥ vector) index
      refine ⟨rightMultiplier *ᵥ coords, ?_⟩
      have hMulLeft : leftMultiplier *ᵥ (operator *ᵥ (rightMultiplier *ᵥ coords)) =
          leftMultiplier *ᵥ vector := by
        rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, ← Matrix.mul_assoc, hSnf]
        ext index
        fin_cases index <;>
          simp [smithNormalFormTargetZ3, coords, hQuot]
      calc operator *ᵥ (rightMultiplier *ᵥ coords)
          = (leftInverse * leftMultiplier) *ᵥ (operator *ᵥ (rightMultiplier *ᵥ coords)) := by
            rw [hLeftInv2, Matrix.one_mulVec]
        _ = leftInverse *ᵥ (leftMultiplier *ᵥ (operator *ᵥ (rightMultiplier *ᵥ coords))) := by
            rw [Matrix.mulVec_mulVec]
        _ = leftInverse *ᵥ (leftMultiplier *ᵥ vector) := by rw [hMulLeft]
        _ = (leftInverse * leftMultiplier) *ᵥ vector := by rw [← Matrix.mulVec_mulVec]
        _ = vector := by rw [hLeftInv2, Matrix.one_mulVec]
    · rintro ⟨preimage, rfl⟩
      unfold wilsonLineTorsionHomomorphism
      change ((leftMultiplier *ᵥ (operator *ᵥ preimage)) 5 : ZMod 3) = 0
      have hRewrite :
          leftMultiplier *ᵥ (operator *ᵥ preimage) =
            smithNormalFormTargetZ3 *ᵥ (rightInverse *ᵥ preimage) := by
        calc leftMultiplier *ᵥ (operator *ᵥ preimage)
            = (leftMultiplier * operator) *ᵥ preimage := by rw [Matrix.mulVec_mulVec]
          _ = (leftMultiplier * operator) *ᵥ ((rightMultiplier * rightInverse) *ᵥ preimage) := by
              have hRightInv1 : rightMultiplier * rightInverse = 1 :=
                Matrix.mul_eq_one_comm.mp hRightInv2
              rw [hRightInv1, Matrix.one_mulVec]
          _ = (leftMultiplier * operator * rightMultiplier) *ᵥ (rightInverse *ᵥ preimage) := by
              rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, Matrix.mul_assoc]
          _ = smithNormalFormTargetZ3 *ᵥ (rightInverse *ᵥ preimage) := by rw [hSnf]
      rw [hRewrite]
      simp [smithNormalFormTargetZ3]
  have hOrder3 :
      ∀ vector : Fin 6 → ℤ, ∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = (3 : ℤ) • vector := by
    intro vector
    rw [← hKerEqRange]
    rw [map_zsmul]
    simp
  have hNoOrder2 :
      ∀ vector : Fin 6 → ℤ,
        (∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = (2 : ℤ) • vector) →
        ∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector := by
    intro vector hTwo
    rw [← hKerEqRange] at hTwo ⊢
    rw [map_zsmul] at hTwo
    have hVal := wilsonLineTorsionHomomorphism leftMultiplier vector
    fin_cases hVal
    · rfl
    · exact absurd hTwo (by decide)
    · exact absurd hTwo (by decide)
  have hGenNonTriv : ¬ ∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = generator := by
    rw [← hKerEqRange, hGenMap]
    decide
  have hGenOrder3 : ∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = (3 : ℤ) • generator :=
    hOrder3 generator
  have hSpanZ3 :
      ∀ vector : Fin 6 → ℤ,
        (∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector) ∨
        (∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector - generator) ∨
        (∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector - (2 : ℤ) • generator) := by
    intro vector
    generalize hRes : wilsonLineTorsionHomomorphism leftMultiplier vector = residue
    fin_cases residue
    · left
      exact (hKerEqRange vector).mp hRes
    · right; left
      rw [← hKerEqRange, map_sub, hRes, hGenMap, sub_self]
    · right; right
      rw [← hKerEqRange, map_sub, map_zsmul, hRes, hGenMap]
      decide
  exact ⟨hSurj, hKerEqRange, hOrder3, hNoOrder2, ⟨hGenNonTriv, hGenOrder3, hSpanZ3⟩⟩

private theorem gl6z_f4_times_a2_and_e6_torsion_certificates :
    -- F_4 x A_2 Coxeter twist
    (coxeterTwistMatrixF4TimesA2 ^ 12 = 1 ∧
      (1 - coxeterTwistMatrixF4TimesA2).det = 3 ∧
      unimodularLeftF4TimesA2 * unimodularLeftInverseF4TimesA2 = 1 ∧
      unimodularLeftInverseF4TimesA2 * unimodularLeftF4TimesA2 = 1 ∧
      unimodularRightInverseF4TimesA2 * unimodularRightF4TimesA2 = 1 ∧
      unimodularLeftF4TimesA2.det = 1 ∧
      unimodularRightF4TimesA2.det = 1 ∧
      unimodularLeftF4TimesA2 * (1 - coxeterTwistMatrixF4TimesA2) * unimodularRightF4TimesA2 =
        smithNormalFormTargetZ3) ∧
    -- E_6 Coxeter twist
    (coxeterTwistMatrixE6 ^ 12 = 1 ∧
      upperTriangularCartanFactorE6 * (1 - coxeterTwistMatrixE6) = cartanMatrixE6 ∧
      (1 - coxeterTwistMatrixE6).det = 3 ∧
      unimodularLeftE6 * unimodularLeftInverseE6 = 1 ∧
      unimodularLeftInverseE6 * unimodularLeftE6 = 1 ∧
      unimodularRightInverseE6 * unimodularRightE6 = 1 ∧
      (unimodularLeftE6.det = 1 ∨ unimodularLeftE6.det = -1) ∧
      (unimodularRightE6.det = 1 ∨ unimodularRightE6.det = -1) ∧
      unimodularLeftE6 * (1 - coxeterTwistMatrixE6) * unimodularRightE6 =
        smithNormalFormTargetZ3) := by
  have hDetFromSnf :
      ∀ U M V : Matrix (Fin 6) (Fin 6) ℤ,
        U * M * V = smithNormalFormTargetZ3 →
        (U.det = 1 ∨ U.det = -1) →
        (V.det = 1 ∨ V.det = -1) →
        U.det * V.det = 1 →
        M.det = 3 := by
    intro U M V hSnf _ _ hProd
    have hTargetDet : smithNormalFormTargetZ3.det = 3 := by
      unfold smithNormalFormTargetZ3
      rw [Matrix.det_diagonal]
      decide
    have hMulDet : U.det * M.det * V.det = 3 := by
      rw [← Matrix.det_mul, ← Matrix.det_mul, hSnf, hTargetDet]
    nlinarith
  have hF4Pow : coxeterTwistMatrixF4TimesA2 ^ 12 = 1 := by decide
  have hF4L1 : unimodularLeftF4TimesA2 * unimodularLeftInverseF4TimesA2 = 1 := by decide
  have hF4L2 : unimodularLeftInverseF4TimesA2 * unimodularLeftF4TimesA2 = 1 := by decide
  have hF4R2 : unimodularRightInverseF4TimesA2 * unimodularRightF4TimesA2 = 1 := by decide
  have hF4Snf :
      unimodularLeftF4TimesA2 * (1 - coxeterTwistMatrixF4TimesA2) * unimodularRightF4TimesA2 =
        smithNormalFormTargetZ3 := by decide
  have hF4DetL : unimodularLeftF4TimesA2.det = 1 := by
    decide
  have hF4DetR : unimodularRightF4TimesA2.det = 1 := by
    decide
  have hF4DetM : (1 - coxeterTwistMatrixF4TimesA2).det = 3 :=
    hDetFromSnf _ _ _ hF4Snf (Or.inl hF4DetL) (Or.inl hF4DetR) (by rw [hF4DetL, hF4DetR]; norm_num)
  have hE6Pow : coxeterTwistMatrixE6 ^ 12 = 1 := by decide
  have hE6Cartan : upperTriangularCartanFactorE6 * (1 - coxeterTwistMatrixE6) = cartanMatrixE6 := by
    decide
  have hE6L1 : unimodularLeftE6 * unimodularLeftInverseE6 = 1 := by decide
  have hE6L2 : unimodularLeftInverseE6 * unimodularLeftE6 = 1 := by decide
  have hE6R2 : unimodularRightInverseE6 * unimodularRightE6 = 1 := by decide
  have hE6Snf :
      unimodularLeftE6 * (1 - coxeterTwistMatrixE6) * unimodularRightE6 =
        smithNormalFormTargetZ3 := by decide
  have hE6DetL : unimodularLeftE6.det = -1 := by decide
  have hE6DetR : unimodularRightE6.det = -1 := by decide
  have hE6DetM : (1 - coxeterTwistMatrixE6).det = 3 :=
    hDetFromSnf _ _ _ hE6Snf (Or.inr hE6DetL) (Or.inr hE6DetR) (by rw [hE6DetL, hE6DetR]; norm_num)
  exact ⟨⟨hF4Pow, hF4DetM, hF4L1, hF4L2, hF4R2, hF4DetL, hF4DetR, hF4Snf⟩,
    ⟨hE6Pow, hE6Cartan, hE6DetM, hE6L1, hE6L2, hE6R2, Or.inr hE6DetL, Or.inr hE6DetR, hE6Snf⟩⟩

/-- Compact 8-component integer lattice vector for fast, zero-Fintype-sum kernel verification on
    all `240` doubled `E₈` roots and `72` doubled `E₆` roots. -/
structure LatticeVector8 where
  coordinate0 : ℤ
  coordinate1 : ℤ
  coordinate2 : ℤ
  coordinate3 : ℤ
  coordinate4 : ℤ
  coordinate5 : ℤ
  coordinate6 : ℤ
  coordinate7 : ℤ
  deriving DecidableEq

/-- Exact Euclidean dot product on `LatticeVector8`. -/
def latticeDot8 (left right : LatticeVector8) : ℤ :=
  left.coordinate0 * right.coordinate0 +
    left.coordinate1 * right.coordinate1 +
    left.coordinate2 * right.coordinate2 +
    left.coordinate3 * right.coordinate3 +
    left.coordinate4 * right.coordinate4 +
    left.coordinate5 * right.coordinate5 +
    left.coordinate6 * right.coordinate6 +
    left.coordinate7 * right.coordinate7

/-- Exact componentwise integer linear combination on `LatticeVector8`. -/
def latticeAdd8 (left right : LatticeVector8) : LatticeVector8 :=
  ⟨left.coordinate0 + right.coordinate0, left.coordinate1 + right.coordinate1,
    left.coordinate2 + right.coordinate2, left.coordinate3 + right.coordinate3,
    left.coordinate4 + right.coordinate4, left.coordinate5 + right.coordinate5,
    left.coordinate6 + right.coordinate6, left.coordinate7 + right.coordinate7⟩

/-- Exact scalar multiplication on `LatticeVector8`. -/
def latticeScale8 (factor : ℤ) (vector : LatticeVector8) : LatticeVector8 :=
  ⟨factor * vector.coordinate0, factor * vector.coordinate1,
    factor * vector.coordinate2, factor * vector.coordinate3,
    factor * vector.coordinate4, factor * vector.coordinate5,
    factor * vector.coordinate6, factor * vector.coordinate7⟩

/-- Zero vector in `ℤ⁸`. -/
def latticeZero8 : LatticeVector8 := ⟨0, 0, 0, 0, 0, 0, 0, 0⟩

/-- Generates all `112` doubled `D₈` roots (`(±2, ±2, 0⁶)` permutations) in `E₈`. -/
def doubledD8RootList : List LatticeVector8 :=
  let basis : List LatticeVector8 :=
    [⟨2, 0, 0, 0, 0, 0, 0, 0⟩, ⟨0, 2, 0, 0, 0, 0, 0, 0⟩,
     ⟨0, 0, 2, 0, 0, 0, 0, 0⟩, ⟨0, 0, 0, 2, 0, 0, 0, 0⟩,
     ⟨0, 0, 0, 0, 2, 0, 0, 0⟩, ⟨0, 0, 0, 0, 0, 2, 0, 0⟩,
     ⟨0, 0, 0, 0, 0, 0, 2, 0⟩, ⟨0, 0, 0, 0, 0, 0, 0, 2⟩]
  let pairs :=
    (List.range 8).flatMap fun first =>
      ((List.range 8).filter (fun second => first < second)).map fun second => (first, second)
  pairs.flatMap fun (first, second) =>
    let vectorA := basis.getD first latticeZero8
    let vectorB := basis.getD second latticeZero8
    [latticeAdd8 vectorA vectorB,
     latticeAdd8 vectorA (latticeScale8 (-1) vectorB),
     latticeAdd8 (latticeScale8 (-1) vectorA) vectorB,
     latticeAdd8 (latticeScale8 (-1) vectorA) (latticeScale8 (-1) vectorB)]

/-- Generates all `128` doubled spinor roots (`(±1)⁸` with even minus-sign count) in `E₈`. -/
def doubledSpinorRootList : List LatticeVector8 :=
  let bitSign (mask position : ℕ) : ℤ := if (mask / 2 ^ position) % 2 = 1 then -1 else 1
  let minusCount (mask : ℕ) : ℕ :=
    ((List.range 8).filter (fun position => (mask / 2 ^ position) % 2 = 1)).length
  ((List.range 256).filter (fun mask => minusCount mask % 2 = 0)).map fun mask =>
    ⟨bitSign mask 0, bitSign mask 1, bitSign mask 2, bitSign mask 3,
     bitSign mask 4, bitSign mask 5, bitSign mask 6, bitSign mask 7⟩

/-- Complete list of all `240` doubled `E₈` roots (`112` `D₈` + `128` spinor roots). -/
def allDoubledE8Roots : List LatticeVector8 :=
  doubledD8RootList ++ doubledSpinorRootList

/-- Canonical `E₆`-preserving `T⁶ / ℤ₁₂-I` observable shift `24 V = (0⁵, 2, 8, 38)`. -/
def canonicalShiftScaledBy24 : LatticeVector8 :=
  ⟨0, 0, 0, 0, 0, 2, 8, 38⟩

/-- Exact list of `72` doubled `E₆` roots surviving `P · V ∈ ℤ` (`(24 V) · (2 P) ≡ 0 mod 48`). -/
def survivingDoubledE6Roots : List LatticeVector8 :=
  allDoubledE8Roots.filter (fun root => latticeDot8 canonicalShiftScaledBy24 root % 48 == 0)

/-- The `7` extended affine `E₆⁽¹⁾` simple roots `α₀, α₁, α₂, α₃, α₄, α₅, α₆` in doubled `E₈`
    coordinates, with Kac marks `(1, 2, 3, 2, 1, 2, 1)` and `α₀ + 2 α₁ + 3 α₂ + 2 α₃ + α₄ + 2 α₅ + α₆ = 0`. -/
def affineE6SimpleRootDoubled (index : Fin 7) : LatticeVector8 :=
  match index.val with
  | 0 => ⟨-1, -1, -1, -1, -1, -1, -1, -1⟩
  | 1 => ⟨ 0,  0,  0,  2,  2,  0,  0,  0⟩
  | 2 => ⟨ 0,  0,  2, -2,  0,  0,  0,  0⟩
  | 3 => ⟨ 0,  2, -2,  0,  0,  0,  0,  0⟩
  | 4 => ⟨ 2, -2,  0,  0,  0,  0,  0,  0⟩
  | 5 => ⟨ 0,  0,  0,  2, -2,  0,  0,  0⟩
  | _ => ⟨-1, -1, -1, -1,  1,  1,  1,  1⟩

/-- Exact simple-root integer coordinates `(c₁, c₂, c₃, c₄, c₅, c₆)` of a doubled `E₆` root `2 r`
    in the finite `E₆` simple-root basis `{α₁, α₂, α₃, α₄, α₅, α₆}`. -/
def e6RootSimpleCoordinates (root : LatticeVector8) : Fin 6 → ℤ :=
  ![(root.coordinate0 + root.coordinate1 + root.coordinate2 + root.coordinate3 +
      root.coordinate4 + 3 * root.coordinate5) / 4,
    (root.coordinate0 + root.coordinate1 + root.coordinate2 + 3 * root.coordinate5) / 2,
    (root.coordinate0 + root.coordinate1 + 2 * root.coordinate5) / 2,
    (root.coordinate0 + root.coordinate5) / 2,
    (root.coordinate0 + root.coordinate1 + root.coordinate2 + root.coordinate3 -
      root.coordinate4 + 5 * root.coordinate5) / 4,
    root.coordinate5]

/-- Reconstructs `∑_{i=1}^6 c_i α_i` in doubled `E₈` coordinates from simple-root coordinates. -/
def reconstructFromE6SimpleCoordinates (coordinates : Fin 6 → ℤ) : LatticeVector8 :=
  latticeAdd8
    (latticeAdd8
      (latticeScale8 (coordinates 0) (affineE6SimpleRootDoubled 1))
      (latticeScale8 (coordinates 1) (affineE6SimpleRootDoubled 2)))
    (latticeAdd8
      (latticeAdd8
        (latticeScale8 (coordinates 2) (affineE6SimpleRootDoubled 3))
        (latticeScale8 (coordinates 3) (affineE6SimpleRootDoubled 4)))
      (latticeAdd8
        (latticeScale8 (coordinates 4) (affineE6SimpleRootDoubled 5))
        (latticeScale8 (coordinates 5) (affineE6SimpleRootDoubled 6))))

/-- Kac mark sum `n₀ + 2 n₁ + 3 n₂ + 2 n₃ + n₄ + 2 n₅ + n₆` for an affine `E₆⁽¹⁾` Kac tuple. -/
def kacOrderSumE6 (tuple : Fin 7 → ℕ) : ℕ :=
  tuple 0 + 2 * tuple 1 + 3 * tuple 2 + 2 * tuple 3 + tuple 4 + 2 * tuple 5 + tuple 6

/-- Exact number of `E₆` roots surviving the inner order-3 Kac automorphism specified by `tuple`:
    `∑_{i=1}^6 c_i(r) n_i ≡ 0 (mod 3)`. -/
def kacSurvivingE6RootCount (tuple : Fin 7 → ℕ) : ℕ :=
  (survivingDoubledE6Roots.filter fun root =>
    let coordinates := e6RootSimpleCoordinates root
    let grade : ℤ :=
      coordinates 0 * (tuple 1 : ℤ) +
        coordinates 1 * (tuple 2 : ℤ) +
        coordinates 2 * (tuple 3 : ℤ) +
        coordinates 3 * (tuple 4 : ℤ) +
        coordinates 4 * (tuple 5 : ℤ) +
        coordinates 5 * (tuple 6 : ℤ)
    grade % 3 == 0).length

/-- Exact count of surviving `E₆` roots under a concrete `E₈` order-3 Wilson line `3 W₃`
    (`(3 W₃) · (2 r) ≡ 0 mod 6`). -/
def wilsonLineSurvivingE6RootCount (threeTimesWilsonLine : LatticeVector8) : ℕ :=
  (survivingDoubledE6Roots.filter fun root =>
    latticeDot8 threeTimesWilsonLine root % 6 == 0).length

/-- Exact count of surviving `E₈` roots under an arbitrary `(24 V, 3 W₃)` shift and order-3
    Wilson line (`(24 V) · (2 r) ≡ 0 mod 48` and `(3 W₃) · (2 r) ≡ 0 mod 6`). -/
def shiftAndWilsonSurvivingE8RootCount
    (shiftScaledBy24 threeTimesWilsonLine : LatticeVector8) : ℕ :=
  (allDoubledE8Roots.filter fun root =>
    latticeDot8 shiftScaledBy24 root % 48 == 0 &&
      latticeDot8 threeTimesWilsonLine root % 6 == 0).length

/-- Concrete `E₈` order-3 Wilson-line witnesses `3 W₃` hitting all five proper Kac subgroups of
    `E₆` (`SO(10) × U(1)`, `SU(6) × U(1)`, `SO(8) × U(1)²`, `SU(5) × SU(2) × U(1)`, `SU(3)³`),
    plus the `WL7` witness `(1, 1, 0⁶)` (`SU(6) × U(1)`). -/
def kacWitnessSO10 : LatticeVector8 := ⟨1, 1, 1, 1, 1, -1, 0, 0⟩
def kacWitnessSU6 : LatticeVector8 := ⟨1, 1, 1, 1, 1, 1, 1, 1⟩
def kacWitnessSU6ModelSeven : LatticeVector8 := ⟨1, 1, 0, 0, 0, 0, 0, 0⟩
def kacWitnessSO8 : LatticeVector8 := ⟨1, 1, 1, 1, 0, 0, 0, 0⟩
def kacWitnessSU5SU2 : LatticeVector8 := ⟨1, 1, 1, 1, 0, 1, 1, 0⟩
def kacWitnessSU3Cubed : LatticeVector8 := ⟨2, 1, 1, 0, 0, 0, 0, 0⟩

/-- `WL9` non-`E₆` direct `G_{SM}` observable shift `24 V_{SM}` and order-3 Wilson line `3 W₃`. -/
def directStandardModelShiftScaledBy24 : LatticeVector8 := ⟨2, 2, 2, 8, 8, 4, 6, 0⟩
def directStandardModelHiddenShiftScaledBy24 : LatticeVector8 := ⟨6, 6, 0, 0, 0, 0, 0, 0⟩
def directStandardModelWilsonLineScaledBy3 : LatticeVector8 := ⟨0, 0, 0, 0, 0, 0, 0, 2⟩
def directStandardModelHiddenWilsonLineScaledBy3 : LatticeVector8 := ⟨0, 0, 0, 0, 0, 0, 1, 1⟩

/-- `WL7` `SU(6) × U(1)` hidden shift `24 V'_B` and hidden order-3 Wilson line `3 W'_3`. -/
def modelBHiddenShiftScaledBy24 : LatticeVector8 := ⟨2, 2, 2, 2, 8, 4, 0, 0⟩
def modelSevenHiddenWilsonLineScaledBy3 : LatticeVector8 := ⟨0, 0, 0, 0, 0, 0, 2, 0⟩

private theorem e6_root_system_and_kac_order3_classification :
    allDoubledE8Roots.length = 240 ∧
      allDoubledE8Roots.Nodup ∧
      (∀ root ∈ allDoubledE8Roots, latticeDot8 root root = 8) ∧
      survivingDoubledE6Roots.length = 72 ∧
      -- Affine E_6^(1) Kac null relation: alpha_0 + 2 alpha_1 + 3 alpha_2 + 2 alpha_3 + alpha_4 + 2 alpha_5 + alpha_6 = 0
      (latticeAdd8 (affineE6SimpleRootDoubled 0)
        (reconstructFromE6SimpleCoordinates ![2, 3, 2, 1, 2, 1]) = latticeZero8) ∧
      -- Every surviving E_6 root decomposes with exact integer simple-root coordinates
      (∀ root ∈ survivingDoubledE6Roots,
        reconstructFromE6SimpleCoordinates (e6RootSimpleCoordinates root) = root) ∧
      -- Universal Kac order-3 theorem over ALL non-negative integer tuples with Kac mark sum = 3
      (∀ tuple : Fin 7 → ℕ, kacOrderSumE6 tuple = 3 →
        let count := kacSurvivingE6RootCount tuple
        (count = 72 ∨ count = 40 ∨ count = 30 ∨ count = 24 ∨ count = 22 ∨ count = 18) ∧
        (count = 72 ↔
          tuple = ![3, 0, 0, 0, 0, 0, 0] ∨
          tuple = ![0, 0, 0, 0, 3, 0, 0] ∨
          tuple = ![0, 0, 0, 0, 0, 0, 3]) ∧
        count ≠ 8 ∧
        count ≠ 16) ∧
      -- Concrete E_8 Wilson-line witnesses hitting all 5 proper Kac subgroups + WL7 + WL9 direct G_SM
      wilsonLineSurvivingE6RootCount kacWitnessSO10 = 40 ∧
      wilsonLineSurvivingE6RootCount kacWitnessSU6 = 30 ∧
      wilsonLineSurvivingE6RootCount kacWitnessSU6ModelSeven = 30 ∧
      wilsonLineSurvivingE6RootCount kacWitnessSO8 = 24 ∧
      wilsonLineSurvivingE6RootCount kacWitnessSU5SU2 = 22 ∧
      wilsonLineSurvivingE6RootCount kacWitnessSU3Cubed = 18 ∧
      shiftAndWilsonSurvivingE8RootCount
        directStandardModelShiftScaledBy24 directStandardModelWilsonLineScaledBy3 = 8 := by
  have hE8Len : allDoubledE8Roots.length = 240 := by decide
  have hE8Nodup : allDoubledE8Roots.Nodup := by decide
  have hE8Norm : ∀ root ∈ allDoubledE8Roots, latticeDot8 root root = 8 := by decide
  have hE6Len : survivingDoubledE6Roots.length = 72 := by decide
  have hNull :
      latticeAdd8 (affineE6SimpleRootDoubled 0)
        (reconstructFromE6SimpleCoordinates ![2, 3, 2, 1, 2, 1]) = latticeZero8 := by decide
  have hDecomp :
      ∀ root ∈ survivingDoubledE6Roots,
        reconstructFromE6SimpleCoordinates (e6RootSimpleCoordinates root) = root := by decide
  have hW40 : wilsonLineSurvivingE6RootCount kacWitnessSO10 = 40 := by decide
  have hW30 : wilsonLineSurvivingE6RootCount kacWitnessSU6 = 30 := by decide
  have hW30m7 : wilsonLineSurvivingE6RootCount kacWitnessSU6ModelSeven = 30 := by decide
  have hW24 : wilsonLineSurvivingE6RootCount kacWitnessSO8 = 24 := by decide
  have hW22 : wilsonLineSurvivingE6RootCount kacWitnessSU5SU2 = 22 := by decide
  have hW18 : wilsonLineSurvivingE6RootCount kacWitnessSU3Cubed = 18 := by decide
  have hW8 :
      shiftAndWilsonSurvivingE8RootCount
        directStandardModelShiftScaledBy24 directStandardModelWilsonLineScaledBy3 = 8 := by decide
  have hKacAll :
      ∀ tuple : Fin 7 → ℕ, kacOrderSumE6 tuple = 3 →
        let count := kacSurvivingE6RootCount tuple
        (count = 72 ∨ count = 40 ∨ count = 30 ∨ count = 24 ∨ count = 22 ∨ count = 18) ∧
        (count = 72 ↔
          tuple = ![3, 0, 0, 0, 0, 0, 0] ∨
          tuple = ![0, 0, 0, 0, 3, 0, 0] ∨
          tuple = ![0, 0, 0, 0, 0, 0, 3]) ∧
        count ≠ 8 ∧
        count ≠ 16 := by
    intro tuple hSum
    have hSumExpand :
        tuple 0 + 2 * tuple 1 + 3 * tuple 2 + 2 * tuple 3 + tuple 4 + 2 * tuple 5 + tuple 6 = 3 :=
      hSum
    have h0 : tuple 0 ≤ 3 := by omega
    have h1 : tuple 1 ≤ 1 := by omega
    have h2 : tuple 2 ≤ 1 := by omega
    have h3 : tuple 3 ≤ 1 := by omega
    have h4 : tuple 4 ≤ 3 := by omega
    have h5 : tuple 5 ≤ 1 := by omega
    have h6 : tuple 6 ≤ 3 := by omega
    have hTupleEq :
        tuple = ![tuple 0, tuple 1, tuple 2, tuple 3, tuple 4, tuple 5, tuple 6] := by
      ext index
      fin_cases index <;> rfl
    rw [hTupleEq]
    generalize hA0 : tuple 0 = a0 at h0 hSumExpand
    generalize hA1 : tuple 1 = a1 at h1 hSumExpand
    generalize hA2 : tuple 2 = a2 at h2 hSumExpand
    generalize hA3 : tuple 3 = a3 at h3 hSumExpand
    generalize hA4 : tuple 4 = a4 at h4 hSumExpand
    generalize hA5 : tuple 5 = a5 at h5 hSumExpand
    generalize hA6 : tuple 6 = a6 at h6 hSumExpand
    interval_cases a2 <;> interval_cases a1 <;> interval_cases a3 <;> interval_cases a5 <;>
      interval_cases a0 <;> interval_cases a4 <;> interval_cases a6 <;>
      first
      | omega
      | decide
  exact ⟨hE8Len, hE8Nodup, hE8Norm, hE6Len, hNull, hDecomp, hKacAll,
    hW40, hW30, hW30m7, hW24, hW22, hW18, hW8⟩

/-- Traceless `su(N)` Cartan generator `H = diag(1, 1, -2, 0, ..., 0)` (`N ≥ 3`) with
    `Tr_N(H) = 0` and `Tr_N(H³) = -6`. -/
def suNFundamentalCubicCartanWeights (rankPlusOne : ℕ) : List ℤ :=
  if rankPlusOne < 3 then []
  else [1, 1, -2] ++ List.replicate (rankPlusOne - 3) 0

/-- Exterior-square Cartan weights `w_i + w_j` (`i < j`) on `Λ²(V)`. -/
def exteriorSquareIntegerWeights : List ℤ → List ℤ
  | [] => []
  | head :: tail => tail.map (fun entry => head + entry) ++ exteriorSquareIntegerWeights tail

/-- Cubic Cartan trace `Tr_R(H³) = ∑_{w ∈ R} w³` over a finite weight list. -/
def cubicCartanTrace (weights : List ℤ) : ℤ :=
  (weights.map (fun weight => weight ^ 3)).sum

/-- Normalized `SU(N)` cubic anomaly coefficient `A(R) = Tr_R(H³) / (-6)` calibrated by `A(N) = 1`
    on `H = diag(1, 1, -2, 0, ..., 0)`. -/
def suNCubicAnomalyCoefficient (weights : List ℤ) : ℤ :=
  cubicCartanTrace weights / (-6)

/-- Conjugate representation weights `-w` for `R̄`. -/
def conjugateIntegerWeights (weights : List ℤ) : List ℤ :=
  weights.map (fun weight => -weight)

private theorem cubicCartanTrace_append (left right : List ℤ) :
    cubicCartanTrace (left ++ right) = cubicCartanTrace left + cubicCartanTrace right := by
  unfold cubicCartanTrace
  rw [List.map_append, List.sum_append]

private theorem cubicCartanTrace_replicate_zero (count : ℕ) :
    cubicCartanTrace (List.replicate count 0) = 0 := by
  induction count with
  | zero => rfl
  | succ k ih =>
      unfold cubicCartanTrace at ih ⊢
      simp [List.replicate_succ, ih]

private theorem exteriorSquare_replicate_zero_trace (count : ℕ) :
    cubicCartanTrace (exteriorSquareIntegerWeights (List.replicate count 0)) = 0 := by
  induction count with
  | zero => rfl
  | succ k ih =>
      simp only [List.replicate_succ, exteriorSquareIntegerWeights]
      rw [cubicCartanTrace_append, ih, add_zero]
      have hMap : (List.replicate k (0 : ℤ)).map (fun entry => 0 + entry) = List.replicate k 0 := by
        simp [List.map_replicate]
      rw [hMap, cubicCartanTrace_replicate_zero]

private theorem suN_fundamental_and_antisymmetric_cubic_anomaly (rankPlusOne : ℕ)
    (hGe3 : 3 ≤ rankPlusOne) :
    (suNFundamentalCubicCartanWeights rankPlusOne).sum = 0 ∧
      cubicCartanTrace (suNFundamentalCubicCartanWeights rankPlusOne) = -6 ∧
      suNCubicAnomalyCoefficient (suNFundamentalCubicCartanWeights rankPlusOne) = 1 ∧
      cubicCartanTrace
          (exteriorSquareIntegerWeights (suNFundamentalCubicCartanWeights rankPlusOne)) =
        -6 * ((rankPlusOne : ℤ) - 4) ∧
      suNCubicAnomalyCoefficient
          (exteriorSquareIntegerWeights (suNFundamentalCubicCartanWeights rankPlusOne)) =
        (rankPlusOne : ℤ) - 4 ∧
      suNCubicAnomalyCoefficient
          (conjugateIntegerWeights
            (exteriorSquareIntegerWeights (suNFundamentalCubicCartanWeights rankPlusOne))) =
        -((rankPlusOne : ℤ) - 4) := by
  have hNotLt : ¬ rankPlusOne < 3 := by omega
  have hDef :
      suNFundamentalCubicCartanWeights rankPlusOne =
        1 :: 1 :: (-2) :: List.replicate (rankPlusOne - 3) 0 := by
    unfold suNFundamentalCubicCartanWeights
    simp [hNotLt]
  have hTraceZero : (suNFundamentalCubicCartanWeights rankPlusOne).sum = 0 := by
    rw [hDef]
    have hRepSum : (List.replicate (rankPlusOne - 3) (0 : ℤ)).sum = 0 := by
      simp
    simp [hRepSum]
  have hFundCube : cubicCartanTrace (suNFundamentalCubicCartanWeights rankPlusOne) = -6 := by
    rw [hDef]
    unfold cubicCartanTrace
    have hRepCube :
        ((List.replicate (rankPlusOne - 3) (0 : ℤ)).map (fun w => w ^ 3)).sum = 0 := by
      simpa [cubicCartanTrace] using cubicCartanTrace_replicate_zero (rankPlusOne - 3)
    simp [hRepCube]
  have hFundCoeff : suNCubicAnomalyCoefficient (suNFundamentalCubicCartanWeights rankPlusOne) = 1 := by
    unfold suNCubicAnomalyCoefficient
    rw [hFundCube]
    decide
  have hExtCube :
      cubicCartanTrace
          (exteriorSquareIntegerWeights (suNFundamentalCubicCartanWeights rankPlusOne)) =
        -6 * ((rankPlusOne : ℤ) - 4) := by
    rw [hDef]
    simp only [exteriorSquareIntegerWeights, List.map_cons, List.map_replicate]
    repeat rw [cubicCartanTrace_append]
    rw [exteriorSquare_replicate_zero_trace]
    have hConstCube : ∀ (value : ℤ) (count : ℕ),
        cubicCartanTrace (List.replicate count value) = (count : ℤ) * value ^ 3 := by
      intro value count
      induction count with
      | zero => simp [cubicCartanTrace]
      | succ k ih =>
          unfold cubicCartanTrace at ih ⊢
          simp [List.replicate_succ, ih]
          ring
    unfold cubicCartanTrace at hConstCube
    have h1 : cubicCartanTrace ((1 + 1) :: (1 + -2) :: List.replicate (rankPlusOne - 3) (1 + 0)) =
        7 + ((rankPlusOne - 3 : ℕ) : ℤ) := by
      unfold cubicCartanTrace
      simp [List.map_cons, hConstCube]
      ring
    have h2 : cubicCartanTrace ((1 + -2) :: List.replicate (rankPlusOne - 3) (1 + 0)) =
        -1 + ((rankPlusOne - 3 : ℕ) : ℤ) := by
      unfold cubicCartanTrace
      simp [List.map_cons, hConstCube]
      ring
    have h3 : cubicCartanTrace (List.replicate (rankPlusOne - 3) (-2 + 0)) =
        -8 * ((rankPlusOne - 3 : ℕ) : ℤ) := by
      unfold cubicCartanTrace
      simp [hConstCube]
      ring
    rw [h1, h2, h3]
    have hCast : ((rankPlusOne - 3 : ℕ) : ℤ) = (rankPlusOne : ℤ) - 3 := by omega
    rw [hCast]
    ring
  have hExtCoeff :
      suNCubicAnomalyCoefficient
          (exteriorSquareIntegerWeights (suNFundamentalCubicCartanWeights rankPlusOne)) =
        (rankPlusOne : ℤ) - 4 := by
    unfold suNCubicAnomalyCoefficient
    rw [hExtCube]
    exact Int.mul_ediv_cancel_left ((rankPlusOne : ℤ) - 4) (by decide)
  have hConjCube :
      ∀ weights : List ℤ, cubicCartanTrace (conjugateIntegerWeights weights) = -cubicCartanTrace weights := by
    intro weights
    induction weights with
    | nil => rfl
    | cons head tail ih =>
        unfold cubicCartanTrace conjugateIntegerWeights at ih ⊢
        simp [ih]
        ring
  have hConjCoeff :
      suNCubicAnomalyCoefficient
          (conjugateIntegerWeights
            (exteriorSquareIntegerWeights (suNFundamentalCubicCartanWeights rankPlusOne))) =
        -((rankPlusOne : ℤ) - 4) := by
    unfold suNCubicAnomalyCoefficient
    rw [hConjCube, hExtCube]
    have hNeg : -(-6 * ((rankPlusOne : ℤ) - 4)) = (-6) * -((rankPlusOne : ℤ) - 4) := by ring
    rw [hNeg]
    exact Int.mul_ediv_cancel_left (-((rankPlusOne : ℤ) - 4)) (by decide)
  exact ⟨hTraceZero, hFundCube, hFundCoeff, hExtCube, hExtCoeff, hConjCoeff⟩

private theorem wl7_su6_and_wl9_gsm_anomaly_and_modular_invariance :
    let weights6 := suNFundamentalCubicCartanWeights 6
    let weights15Bar := conjugateIntegerWeights (exteriorSquareIntegerWeights weights6)
    let weights5 := suNFundamentalCubicCartanWeights 5
    let weights5Bar := conjugateIntegerWeights weights5
    let weights10Bar := conjugateIntegerWeights (exteriorSquareIntegerWeights weights5)
    let weights3 := suNFundamentalCubicCartanWeights 3
    let weights3Bar := conjugateIntegerWeights weights3
    -- WL7 SU(6) x U(1): 3 x 15bar + 6 x 6 anomaly cancellation, dimension 81 = 3 * 27, and SU(5) branching
    (weights6.length = 6 ∧
      weights15Bar.length = 15 ∧
      suNCubicAnomalyCoefficient weights6 = 1 ∧
      suNCubicAnomalyCoefficient weights15Bar = -2 ∧
      3 * suNCubicAnomalyCoefficient weights15Bar + 6 * suNCubicAnomalyCoefficient weights6 = 0 ∧
      3 * weights15Bar.length + 6 * weights6.length = 3 * 27 ∧
      -- Exact SU(6) -> SU(5) branching: 15bar = 10bar + 5bar, 6 = 5 + 1
      weights10Bar.length + weights5Bar.length = weights15Bar.length ∧
      weights5.length + 1 = weights6.length ∧
      suNCubicAnomalyCoefficient weights10Bar + suNCubicAnomalyCoefficient weights5Bar =
        suNCubicAnomalyCoefficient weights15Bar ∧
      suNCubicAnomalyCoefficient weights10Bar + suNCubicAnomalyCoefficient weights5 = 0 ∧
      suNCubicAnomalyCoefficient weights5 + suNCubicAnomalyCoefficient weights5Bar = 0 ∧
      3 * (weights10Bar.length + weights5.length) +
          3 * (weights5.length + weights5Bar.length) + 6 * 1 =
        3 * weights15Bar.length + 6 * weights6.length) ∧
    -- WL9 direct G_SM: 3 x (3bar, 2) + 1 x (3, 2) + 28 x (3, 1) + 24 x (3bar, 1) + 30 x (1, 2)
    (suNCubicAnomalyCoefficient weights3 = 1 ∧
      suNCubicAnomalyCoefficient weights3Bar = -1 ∧
      3 * 2 * suNCubicAnomalyCoefficient weights3Bar +
        1 * 2 * suNCubicAnomalyCoefficient weights3 +
        28 * 1 * suNCubicAnomalyCoefficient weights3 +
        24 * 1 * suNCubicAnomalyCoefficient weights3Bar = 0 ∧
      (3 * 3 + 1 * 3 + 30 * 1 : ℕ) = 42 ∧
      Even (3 * 3 + 1 * 3 + 30 * 1 : ℕ)) ∧
    -- Exact modular-invariance level matching for WL7 and WL9 in integer arithmetic
    -- 12(V^2 + V'^2 - v^2) = ((24 V)^2 + (24 V')^2 - 168) / 48 in 2Z
    -- 3(W^2 + W'^2) = ((3 W)^2 + (3 W')^2) / 3 in 2Z
    -- 3(V.W + V'.W') = ((24 V).(3 W) + (24 V').(3 W')) / 24 in 2Z
    (((latticeDot8 canonicalShiftScaledBy24 canonicalShiftScaledBy24 +
        latticeDot8 modelBHiddenShiftScaledBy24 modelBHiddenShiftScaledBy24 - 168) / 48 = 30 ∧
      (latticeDot8 kacWitnessSU6ModelSeven kacWitnessSU6ModelSeven +
        latticeDot8 modelSevenHiddenWilsonLineScaledBy3 modelSevenHiddenWilsonLineScaledBy3) / 3 = 2 ∧
      (latticeDot8 canonicalShiftScaledBy24 kacWitnessSU6ModelSeven +
        latticeDot8 modelBHiddenShiftScaledBy24 modelSevenHiddenWilsonLineScaledBy3) = 0) ∧
     ((latticeDot8 directStandardModelShiftScaledBy24 directStandardModelShiftScaledBy24 +
        latticeDot8 directStandardModelHiddenShiftScaledBy24
          directStandardModelHiddenShiftScaledBy24 - 168) / 48 = 2 ∧
      (latticeDot8 directStandardModelWilsonLineScaledBy3 directStandardModelWilsonLineScaledBy3 +
        latticeDot8 directStandardModelHiddenWilsonLineScaledBy3
          directStandardModelHiddenWilsonLineScaledBy3) / 3 = 2 ∧
      (latticeDot8 directStandardModelShiftScaledBy24 directStandardModelWilsonLineScaledBy3 +
        latticeDot8 directStandardModelHiddenShiftScaledBy24
          directStandardModelHiddenWilsonLineScaledBy3) = 0)) := by
  have h6 := suN_fundamental_and_antisymmetric_cubic_anomaly 6 (by decide)
  have h5 := suN_fundamental_and_antisymmetric_cubic_anomaly 5 (by decide)
  have h3 := suN_fundamental_and_antisymmetric_cubic_anomaly 3 (by decide)
  have h5Bar :
      suNCubicAnomalyCoefficient (conjugateIntegerWeights (suNFundamentalCubicCartanWeights 5)) = -1 := by
    decide
  have h3Bar :
      suNCubicAnomalyCoefficient (conjugateIntegerWeights (suNFundamentalCubicCartanWeights 3)) = -1 := by
    decide
  refine ⟨?_, ?_, ⟨?_, ?_⟩⟩
  · refine ⟨by decide, by decide, h6.2.2.1, ?_, ?_, by decide, by decide, by decide, ?_, ?_, ?_,
      by decide⟩
    · simpa using h6.2.2.2.2.2
    · rw [h6.2.2.2.2.2, h6.2.2.1]; norm_num
    · rw [h5.2.2.2.2.2, h5Bar, h6.2.2.2.2.2]; norm_num
    · rw [h5.2.2.2.2.2, h5.2.2.1]; norm_num
    · rw [h5.2.2.1, h5Bar]; norm_num
  · refine ⟨h3.2.2.1, h3Bar, ?_, by decide, ⟨21, by decide⟩⟩
    rw [h3.2.2.1, h3Bar]; norm_num
  · decide
  · decide

/-- **Headline Theorem 3 (`T⁶ / ℤ₁₂-I` Exact `ℤ₃` Wilson-Line Torsion, `E₆` Kac Order-3 Five-Subgroup
    Classification, and `WL7` `SU(6)` / `WL9` `G_{SM}` Anomaly Cancellation):**
    Formalizes all three algebraic theorems of the `T⁶ / ℤ₁₂-I` order-3 Wilson-line classification:
    (1) exact `GL(6, ℤ)` unimodular Smith Normal Form `U (I₆ - Θ) V = diag(1, 1, 1, 1, 1, 3)` and
        `det(I₆ - Θ) = 3` on both `F₄ × A₂` and `E₆` root lattices, proving the discrete Wilson-line
        cokernel `ℤ⁶ / (I₆ - Θ) ℤ⁶` is strictly `ℤ / 3 ℤ` (exact surjective homomorphism onto
        `ZMod 3` with kernel equal to `range(I₆ - Θ)`, strictly one independent order-3 Wilson line,
        and zero order-2 Wilson lines),
    (2) first-principles generation of all `240` doubled `E₈` roots and `72` surviving `E₆` roots
        orthogonal to `V = (0⁵, 1, 4, 19) / 12` with exact affine `E₆⁽¹⁾` Kac null relation and
        simple-root decomposition, proving universally across all non-negative integer solutions of
        `n₀ + 2 n₁ + 3 n₂ + 2 n₃ + n₄ + 2 n₅ + n₆ = 3` that proper order-3 breaking yields surviving
        root count strictly in `{40, 30, 24, 22, 18}` (never `8` for `G_{SM}` and never `16` for
        Pati-Salam `G_{422}`), together with all five concrete `E₈` witnesses, `WL7` (`30` roots),
        and `WL9` direct `G_{SM}` (`8` roots from a non-`E₆` shift),
    (3) first-principles `su(N)` Cartan derivation `A(Λ²(N)) = N - 4` for all `N ≥ 3`, exact `WL7`
        `SU(6)` cubic anomaly cancellation `3 (-2) + 6 (+1) = 0`, chiral dimension `81 = 3 × 27`,
        and `SU(6) → SU(5)` three-family branching `3 × (10̄ ⊕ 5) + 3 × (5 ⊕ 5̄) + 6 × 1`, exact
        `WL9` `SU(3)³` cubic anomaly cancellation and even `SU(2)` Witten doublet count (`42`),
        and exact modular-invariance level matching for both `WL7` and `WL9`. -/
theorem thm_t6_z12_wilson_line_z3_torsion_e6_kac_five_subgroups_and_su6_three_family_anomaly :
    -- (1) Exact GL(6, Z) Z_3 Wilson-line torsion on BOTH F_4 x A_2 and E_6 root lattices
    ((coxeterTwistMatrixF4TimesA2 ^ 12 = 1 ∧
      (1 - coxeterTwistMatrixF4TimesA2).det = 3 ∧
      unimodularLeftF4TimesA2.det = 1 ∧
      unimodularRightF4TimesA2.det = 1 ∧
      unimodularLeftF4TimesA2 * (1 - coxeterTwistMatrixF4TimesA2) * unimodularRightF4TimesA2 =
        smithNormalFormTargetZ3 ∧
      (∀ residue : ZMod 3,
        ∃ vector : Fin 6 → ℤ,
          wilsonLineTorsionHomomorphism unimodularLeftF4TimesA2 vector = residue) ∧
      (∀ vector : Fin 6 → ℤ,
        wilsonLineTorsionHomomorphism unimodularLeftF4TimesA2 vector = 0 ↔
          ∃ preimage : Fin 6 → ℤ, (1 - coxeterTwistMatrixF4TimesA2) *ᵥ preimage = vector) ∧
      (∀ vector : Fin 6 → ℤ,
        (∃ preimage : Fin 6 → ℤ,
          (1 - coxeterTwistMatrixF4TimesA2) *ᵥ preimage = (2 : ℤ) • vector) →
        ∃ preimage : Fin 6 → ℤ, (1 - coxeterTwistMatrixF4TimesA2) *ᵥ preimage = vector)) ∧
     (coxeterTwistMatrixE6 ^ 12 = 1 ∧
      upperTriangularCartanFactorE6 * (1 - coxeterTwistMatrixE6) = cartanMatrixE6 ∧
      (1 - coxeterTwistMatrixE6).det = 3 ∧
      (unimodularLeftE6.det = 1 ∨ unimodularLeftE6.det = -1) ∧
      (unimodularRightE6.det = 1 ∨ unimodularRightE6.det = -1) ∧
      unimodularLeftE6 * (1 - coxeterTwistMatrixE6) * unimodularRightE6 =
        smithNormalFormTargetZ3 ∧
      (∀ residue : ZMod 3,
        ∃ vector : Fin 6 → ℤ, wilsonLineTorsionHomomorphism unimodularLeftE6 vector = residue) ∧
      (∀ vector : Fin 6 → ℤ,
        wilsonLineTorsionHomomorphism unimodularLeftE6 vector = 0 ↔
          ∃ preimage : Fin 6 → ℤ, (1 - coxeterTwistMatrixE6) *ᵥ preimage = vector) ∧
      (∀ vector : Fin 6 → ℤ,
        (∃ preimage : Fin 6 → ℤ, (1 - coxeterTwistMatrixE6) *ᵥ preimage = (2 : ℤ) • vector) →
        ∃ preimage : Fin 6 → ℤ, (1 - coxeterTwistMatrixE6) *ᵥ preimage = vector))) ∧
    -- (2) Exact E_6 Kac order-3 breaking classification on all 72 E_6 roots + concrete witnesses
    (allDoubledE8Roots.length = 240 ∧
      survivingDoubledE6Roots.length = 72 ∧
      latticeAdd8 (affineE6SimpleRootDoubled 0)
        (reconstructFromE6SimpleCoordinates ![2, 3, 2, 1, 2, 1]) = latticeZero8 ∧
      (∀ root ∈ survivingDoubledE6Roots,
        reconstructFromE6SimpleCoordinates (e6RootSimpleCoordinates root) = root) ∧
      (∀ tuple : Fin 7 → ℕ, kacOrderSumE6 tuple = 3 →
        let count := kacSurvivingE6RootCount tuple
        (count = 72 ∨ count = 40 ∨ count = 30 ∨ count = 24 ∨ count = 22 ∨ count = 18) ∧
        (count = 72 ↔
          tuple = ![3, 0, 0, 0, 0, 0, 0] ∨
          tuple = ![0, 0, 0, 0, 3, 0, 0] ∨
          tuple = ![0, 0, 0, 0, 0, 0, 3]) ∧
        count ≠ 8 ∧
        count ≠ 16) ∧
      wilsonLineSurvivingE6RootCount kacWitnessSO10 = 40 ∧
      wilsonLineSurvivingE6RootCount kacWitnessSU6 = 30 ∧
      wilsonLineSurvivingE6RootCount kacWitnessSU6ModelSeven = 30 ∧
      wilsonLineSurvivingE6RootCount kacWitnessSO8 = 24 ∧
      wilsonLineSurvivingE6RootCount kacWitnessSU5SU2 = 22 ∧
      wilsonLineSurvivingE6RootCount kacWitnessSU3Cubed = 18 ∧
      shiftAndWilsonSurvivingE8RootCount
        directStandardModelShiftScaledBy24 directStandardModelWilsonLineScaledBy3 = 8) ∧
    -- (3) Exact SU(N) antisymmetric anomaly A(Lambda^2(N)) = N - 4, WL7 SU(6) -> SU(5), and WL9 G_SM
    ((∀ rankPlusOne : ℕ, 3 ≤ rankPlusOne →
        suNCubicAnomalyCoefficient (suNFundamentalCubicCartanWeights rankPlusOne) = 1 ∧
        suNCubicAnomalyCoefficient
            (exteriorSquareIntegerWeights (suNFundamentalCubicCartanWeights rankPlusOne)) =
          (rankPlusOne : ℤ) - 4 ∧
        suNCubicAnomalyCoefficient
            (conjugateIntegerWeights
              (exteriorSquareIntegerWeights (suNFundamentalCubicCartanWeights rankPlusOne))) =
          -((rankPlusOne : ℤ) - 4)) ∧
     (let weights6 := suNFundamentalCubicCartanWeights 6
      let weights15Bar := conjugateIntegerWeights (exteriorSquareIntegerWeights weights6)
      let weights5 := suNFundamentalCubicCartanWeights 5
      let weights5Bar := conjugateIntegerWeights weights5
      let weights10Bar := conjugateIntegerWeights (exteriorSquareIntegerWeights weights5)
      let weights3 := suNFundamentalCubicCartanWeights 3
      let weights3Bar := conjugateIntegerWeights weights3
      3 * suNCubicAnomalyCoefficient weights15Bar + 6 * suNCubicAnomalyCoefficient weights6 = 0 ∧
        3 * weights15Bar.length + 6 * weights6.length = 3 * 27 ∧
        weights10Bar.length + weights5Bar.length = weights15Bar.length ∧
        weights5.length + 1 = weights6.length ∧
        suNCubicAnomalyCoefficient weights10Bar + suNCubicAnomalyCoefficient weights5 = 0 ∧
        3 * (weights10Bar.length + weights5.length) +
            3 * (weights5.length + weights5Bar.length) + 6 * 1 = 81 ∧
        3 * 2 * suNCubicAnomalyCoefficient weights3Bar +
          1 * 2 * suNCubicAnomalyCoefficient weights3 +
          28 * 1 * suNCubicAnomalyCoefficient weights3 +
          24 * 1 * suNCubicAnomalyCoefficient weights3Bar = 0 ∧
        Even (3 * 3 + 1 * 3 + 30 * 1 : ℕ)) ∧
     ((latticeDot8 canonicalShiftScaledBy24 canonicalShiftScaledBy24 +
        latticeDot8 modelBHiddenShiftScaledBy24 modelBHiddenShiftScaledBy24 - 168) / 48 = 30 ∧
      (latticeDot8 kacWitnessSU6ModelSeven kacWitnessSU6ModelSeven +
        latticeDot8 modelSevenHiddenWilsonLineScaledBy3 modelSevenHiddenWilsonLineScaledBy3) / 3 = 2 ∧
      (latticeDot8 canonicalShiftScaledBy24 kacWitnessSU6ModelSeven +
        latticeDot8 modelBHiddenShiftScaledBy24 modelSevenHiddenWilsonLineScaledBy3) = 0 ∧
      (latticeDot8 directStandardModelShiftScaledBy24 directStandardModelShiftScaledBy24 +
        latticeDot8 directStandardModelHiddenShiftScaledBy24
          directStandardModelHiddenShiftScaledBy24 - 168) / 48 = 2 ∧
      (latticeDot8 directStandardModelWilsonLineScaledBy3 directStandardModelWilsonLineScaledBy3 +
        latticeDot8 directStandardModelHiddenWilsonLineScaledBy3
          directStandardModelHiddenWilsonLineScaledBy3) / 3 = 2 ∧
      (latticeDot8 directStandardModelShiftScaledBy24 directStandardModelWilsonLineScaledBy3 +
        latticeDot8 directStandardModelHiddenShiftScaledBy24
          directStandardModelHiddenWilsonLineScaledBy3) = 0)) := by
  have hCert := gl6z_f4_times_a2_and_e6_torsion_certificates
  have hCokF4 :=
    smithNormalForm_implies_z3_cokernel
      (1 - coxeterTwistMatrixF4TimesA2)
      unimodularLeftF4TimesA2 unimodularLeftInverseF4TimesA2
      unimodularRightF4TimesA2 unimodularRightInverseF4TimesA2
      hCert.1.2.2.1 hCert.1.2.2.2.1 hCert.1.2.2.2.2.1 hCert.1.2.2.2.2.2.2.2
  have hCokE6 :=
    smithNormalForm_implies_z3_cokernel
      (1 - coxeterTwistMatrixE6)
      unimodularLeftE6 unimodularLeftInverseE6
      unimodularRightE6 unimodularRightInverseE6
      hCert.2.2.2.2.1 hCert.2.2.2.2.2.1 hCert.2.2.2.2.2.2.1 hCert.2.2.2.2.2.2.2.2.2
  have hKac := e6_root_system_and_kac_order3_classification
  have hAnom := wl7_su6_and_wl9_gsm_anomaly_and_modular_invariance
  refine ⟨⟨?_, ?_⟩, ?_, ⟨?_, ?_, ?_⟩⟩
  · exact ⟨hCert.1.1, hCert.1.2.1, hCert.1.2.2.2.2.2.1, hCert.1.2.2.2.2.2.2.1,
      hCert.1.2.2.2.2.2.2.2, hCokF4.1, hCokF4.2.1, hCokF4.2.2.2.1⟩
  · exact ⟨hCert.2.1, hCert.2.2.1, hCert.2.2.2.1, hCert.2.2.2.2.2.2.2.1,
      hCert.2.2.2.2.2.2.2.2.1, hCert.2.2.2.2.2.2.2.2.2, hCokE6.1, hCokE6.2.1, hCokE6.2.2.2.1⟩
  · exact ⟨hKac.1, hKac.2.2.2.1, hKac.2.2.2.2.1, hKac.2.2.2.2.2.1, hKac.2.2.2.2.2.2.1,
      hKac.2.2.2.2.2.2.2.1, hKac.2.2.2.2.2.2.2.2.1, hKac.2.2.2.2.2.2.2.2.2.1,
      hKac.2.2.2.2.2.2.2.2.2.2.1, hKac.2.2.2.2.2.2.2.2.2.2.2.1,
      hKac.2.2.2.2.2.2.2.2.2.2.2.2.1, hKac.2.2.2.2.2.2.2.2.2.2.2.2.2⟩
  · intro rankPlusOne hGe3
    have hN := suN_fundamental_and_antisymmetric_cubic_anomaly rankPlusOne hGe3
    exact ⟨hN.2.2.1, hN.2.2.2.2.1, hN.2.2.2.2.2⟩
  · exact ⟨hAnom.1.2.2.2.2.1, hAnom.1.2.2.2.2.2.1, hAnom.1.2.2.2.2.2.2.1,
      hAnom.1.2.2.2.2.2.2.2.1, hAnom.1.2.2.2.2.2.2.2.2.2.1, hAnom.1.2.2.2.2.2.2.2.2.2.2.2,
      hAnom.2.1.2.2.1, hAnom.2.1.2.2.2.2⟩
  · exact ⟨hAnom.2.2.1.1, hAnom.2.2.1.2.1, hAnom.2.2.1.2.2,
      hAnom.2.2.2.1, hAnom.2.2.2.2.1, hAnom.2.2.2.2.2⟩

end TwoThroatMCHM14CustodialAndZ12WilsonLineKacClassification
end Vibe

end
end
