module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.LinearAlgebra.Matrix.Block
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
    under `SO(4)` (`14` explicit orthonormal basis matrices spanning `Sym²₀(ℂ⁵)`, `O(4)` projector
    equivariance), exact Goldstone rotation `U(θ) M U(θ)ᵀ` projection weights and Yukawa overlaps
    for `(t_L, b_L, t_R)`, exact `SO(5)` shift symmetry at `M₁ = M₄ = M₉`, exact custodial parity
    `P_{LR} = diag(-1, -1, -1, 1, 1)` commutation `[P_{LR}, U(θ)] = 0` and `-1` eigenvalue on rotated
    `b_L`, and exact `MCHM₁₄` two-harmonic `O(s), O(s²)` determinant polynomials,
(3) exact `GL(6, ℤ)` unimodular Smith Normal Form `diag(1, 1, 1, 1, 1, 3)` and `ℤ / 3 ℤ` cokernel
    classification (`det = 3`, one order-3 Wilson line, zero order-2 Wilson lines) for `T⁶ / ℤ₁₂-I`
    on `F₄ × A₂` and `E₆`, first-principles `240` `E₈` roots (norm² `= 8`, `E₈` lattice membership)
    and `72` `E₆` roots with affine `E₆⁽¹⁾` Gram and positive/negative simple-root certification,
    Kac's order-3 root-count set `{40, 30, 24, 22, 18}` (never `8` or `16`), all five `E₈` witnesses,
    `WL9` orthogonal `6 + 2` `A₂ × A₁` root split, `su(N)` `A(Λ²(N)) = N - 4`, `WL7` / `WL9` anomaly
    cancellation, and exact multiplicative modular-invariance level matching plus `E₈` quantization.

Does not prove: Numerical 2-loop Machacek-Vaughn gauge-Yukawa RGE integration, `α_s(M_Z)` fits,
Super-Kamiokande / JLQCD proton lifetimes, 5D NDA loop cutoffs, 64-point Gauss-Legendre holographic
Coleman-Weinberg integrals, Barbieri-Giudice fine-tuning `Δ_{BG}` scans, LHC top-partner bounds, or
4D Green-Schwarz universality ratios (verified in the companion TypeScript laboratory). Also does
not enumerate twisted-sector heterotic orbifold partition functions across `k = 1..11` fixed points:
the concrete `WL7` chiral multiplicities `(3 × 15̄ + 6 × 6)` and `WL9` chiral multiplicities
`(3 × (3̄, 2) + 1 × (3, 2) + 28 × (3, 1) + 24 × (3̄, 1) + 30 × (1, 2))` are imported from the
companion TypeScript twisted-sector spectrum audit rather than derived from partition functions in
Lean. Full Dynkin-type isomorphism classification of the five proper `E₆` Kac root subsystems
(`SO(10)`, `SU(6)`, `SO(8)`, `SU(5) × SU(2)`, `SU(3)³`) is verified in the companion TypeScript
laboratory. Finally, the following 5D bulk-action and Lie-theoretic inputs are stipulated rather
than derived from first principles: the two-throat Einstein-Hilbert 4D Planck-mass integral formula,
the `{3, 3, 3, 4, 3}` warp ansatz `M_UV / (φ²)ᵈ`, the holographic `MCHM₁₄` determinant form
`(p_L, p_b, p_R)` and `δ g_{b_L} = 0` coupling extraction, and Kac's Lie-theoretic alcove-conjugacy
theorem reducing arbitrary order-3 inner automorphisms and `E₈` Wilson lines to the `20` Kac
mark-sum tuples.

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
open scoped Matrix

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
    have hLe : massSingle / curvature ≤ massTwo / curvature := not_lt.mp hNotLt
    have hRatioPos : 0 < massSingle / curvature := div_pos hMassSingle hCurvature
    have hCubeLe : (massSingle / curvature) ^ 3 ≤ (massTwo / curvature) ^ 3 :=
      pow_le_pow_left₀ (le_of_lt hRatioPos) hLe 3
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
  exact ⟨hCubeEq, hRatioEq, hStrict⟩

private theorem asymptotic_two_throat_scaling_and_curvature_ceiling
    (massSingle massTwo curvatureSingle curvatureTwo planckMass : ℝ)
    (hMassSingle : 0 < massSingle) (hMassTwo : 0 < massTwo)
    (hCurvSingle : 0 < curvatureSingle) (hCurvTwo : 0 < curvatureTwo)
    (hPlanck : 0 < planckMass) :
    ((massSingle ^ 3 / curvatureSingle = planckMass ^ 2 →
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
      have hMul1 : massSingle ^ 3 = planckMass ^ 2 * curvatureSingle :=
        (div_eq_iff hCurvSingleNe).mp h1
      have hTmp : massTwo ^ 3 / curvatureSingle = planckMass ^ 2 / 2 := by linarith
      have hTmp2 : massTwo ^ 3 = (planckMass ^ 2 / 2) * curvatureSingle :=
        (div_eq_iff hCurvSingleNe).mp hTmp
      linarith
    field_simp [hCurvSingleNe, hMassSingleNe]
    linarith
  · intro h1 h2 hFixedRatio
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
        simpa using pow_le_pow_left₀ (le_of_lt hA) hLe 3
      have hSqLe : (curvatureSingle / planckMass) ^ 2 ≤ 1 := by linarith
      nlinarith
    · intro hLe
      have hSqLe : (curvatureSingle / planckMass) ^ 2 ≤ 1 := by nlinarith
      have hCubeLe : (curvatureSingle / massSingle) ^ 3 ≤ 1 := by linarith
      by_contra hNot
      have hGt : 1 < curvatureSingle / massSingle := not_le.mp hNot
      have hCubeGt : 1 < (curvatureSingle / massSingle) ^ 3 := by
        simpa using pow_lt_pow_left₀ hGt (by norm_num : (0 : ℝ) ≤ 1) (by decide : 3 ≠ 0)
      linarith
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
      rw [one_div, inv_pow, hSqrt2Sq, one_div]
    constructor
    · intro hLe
      have hCubeLe : (curvatureTwo / massTwo) ^ 3 ≤ 1 := by
        simpa using pow_le_pow_left₀ (le_of_lt hA) hLe 3
      have hSqLe : (curvatureTwo / planckMass) ^ 2 ≤ (1 / Real.sqrt 2) ^ 2 := by linarith
      nlinarith
    · intro hLe
      have hSqLe : (curvatureTwo / planckMass) ^ 2 ≤ (1 / Real.sqrt 2) ^ 2 := by nlinarith
      have hCubeLe : (curvatureTwo / massTwo) ^ 3 ≤ 1 := by linarith
      by_contra hNot
      have hGt : 1 < curvatureTwo / massTwo := not_le.mp hNot
      have hCubeGt : 1 < (curvatureTwo / massTwo) ^ 3 := by
        simpa using pow_lt_pow_left₀ hGt (by norm_num : (0 : ℝ) ≤ 1) (by decide : 3 ≠ 0)
      linarith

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
  ∑ rowIndex : Fin 5, ∑ columnIndex : Fin 5,
    star (left rowIndex columnIndex) * right rowIndex columnIndex

/-- Real squared Frobenius norm `‖M‖_F² = ∑_{i,j} (Re(M_{ij})² + Im(M_{ij})²)`. -/
def frobeniusNormSquared (matrix : Matrix (Fin 5) (Fin 5) ℂ) : ℝ :=
  ∑ rowIndex : Fin 5, ∑ columnIndex : Fin 5,
    ((matrix rowIndex columnIndex).re ^ 2 + (matrix rowIndex columnIndex).im ^ 2)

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
  fun rowIndex columnIndex =>
    if (rowIndex.val < 4 ∧ columnIndex = 4) ∨ (rowIndex = 4 ∧ columnIndex.val < 4) then
      matrix rowIndex columnIndex
    else
      0

/-- Orthogonal projector `Π₉ : Sym²₀(ℂ⁵) → 9` onto the `SO(4)` symmetric traceless `4 × 4` block. -/
def projectNinepletFourteen (matrix : Matrix (Fin 5) (Fin 5) ℂ) : Matrix (Fin 5) (Fin 5) ℂ :=
  fun rowIndex columnIndex =>
    if rowIndex.val < 4 ∧ columnIndex.val < 4 then
      matrix rowIndex columnIndex - projectSingletFourteen matrix rowIndex columnIndex
    else
      0

/-- Elementary symmetric off-diagonal basis matrix `(e_i e_jᵀ + e_j e_iᵀ) / √2` (`i ≠ j`). -/
def symmetricOffDiagonalBasis (first second : Fin 5) : Matrix (Fin 5) (Fin 5) ℂ :=
  fun rowIndex columnIndex =>
    if (rowIndex = first ∧ columnIndex = second) ∨ (rowIndex = second ∧ columnIndex = first) then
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
  fun rowIndex columnIndex =>
    if hRow : rowIndex.val < 4 then
      if hCol : columnIndex.val < 4 then
        (block ⟨rowIndex.val, hRow⟩ ⟨columnIndex.val, hCol⟩ : ℂ)
      else
        0
    else if columnIndex = 4 then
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
  rw [Complex.ofReal_sum]
  refine Finset.sum_congr rfl (fun rowIndex _ => ?_)
  rw [Complex.ofReal_sum]
  refine Finset.sum_congr rfl (fun columnIndex _ => ?_)
  apply Complex.ext
  · simp only [Complex.mul_re, Complex.star_def, Complex.conj_re, Complex.conj_im,
      Complex.ofReal_re, sq]
    ring
  · simp only [Complex.mul_im, Complex.star_def, Complex.conj_re, Complex.conj_im,
      Complex.ofReal_im]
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
    ext rowIndex columnIndex
    fin_cases rowIndex <;> fin_cases columnIndex <;>
      simp [projectSingletFourteen, projectFourpletFourteen, projectNinepletFourteen,
        hScaleLeft]
    ring
  have hSym1 : isSymmetricTracelessFive (projectSingletFourteen left) := by
    constructor
    · ext rowIndex columnIndex
      fin_cases rowIndex <;> fin_cases columnIndex <;> simp [projectSingletFourteen]
    · simp [Matrix.trace, Matrix.diag, Fin.sum_univ_five, projectSingletFourteen]
      ring
  have hSym4 : isSymmetricTracelessFive (projectFourpletFourteen left) := by
    constructor
    · ext rowIndex columnIndex
      fin_cases rowIndex <;> fin_cases columnIndex <;>
        simp [projectFourpletFourteen, hLeftSym]
    · simp [Matrix.trace, Matrix.diag, Fin.sum_univ_five, projectFourpletFourteen]
  have hSym9 : isSymmetricTracelessFive (projectNinepletFourteen left) := by
    constructor
    · ext rowIndex columnIndex
      fin_cases rowIndex <;> fin_cases columnIndex <;>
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
    linear_combination -(starRingEnd ℂ (singletProjectionScale left)) * hRightTr
  have hOrth49 :
      hilbertSchmidtInner (projectFourpletFourteen left) (projectNinepletFourteen right) = 0 := by
    simp [hilbertSchmidtInner, Fin.sum_univ_five, projectFourpletFourteen, projectNinepletFourteen]
  have hPythag :
      hilbertSchmidtInner left right =
        hilbertSchmidtInner (projectSingletFourteen left) (projectSingletFourteen right) +
          hilbertSchmidtInner (projectFourpletFourteen left) (projectFourpletFourteen right) +
          hilbertSchmidtInner (projectNinepletFourteen left) (projectNinepletFourteen right) := by
    have hLeftStarTr :
        starRingEnd ℂ (left 0 0) + starRingEnd ℂ (left 1 1) + starRingEnd ℂ (left 2 2) +
          starRingEnd ℂ (left 3 3) + starRingEnd ℂ (left 4 4) = 0 := by
      have h := congrArg (starRingEnd ℂ) hLeftTr
      simpa [map_add, map_zero, add_assoc] using h
    simp [hilbertSchmidtInner, Fin.sum_univ_five, projectSingletFourteen, projectFourpletFourteen,
      projectNinepletFourteen, hScaleLeft, hScaleRight, map_ofNat]
    linear_combination
      -(1 / 4 : ℂ) * starRingEnd ℂ (left 4 4) * hRightTr -
        (1 / 4 : ℂ) * right 4 4 * hLeftStarTr
  exact ⟨hSumEq, hSym1, hSym4, hSym9, hOrth14, hOrth19, hOrth49, hPythag⟩

private theorem symmetricOffDiagonalBasis_symmetric_traceless
    (first second : Fin 5) (hNe : first ≠ second) :
    isSymmetricTracelessFive (symmetricOffDiagonalBasis first second) := by
  constructor
  · ext rowIndex columnIndex
    simp only [Matrix.transpose_apply, symmetricOffDiagonalBasis]
    by_cases h1 : (columnIndex = first ∧ rowIndex = second) ∨ (columnIndex = second ∧ rowIndex = first)
    · have h2 : (rowIndex = first ∧ columnIndex = second) ∨ (rowIndex = second ∧ columnIndex = first) := by
        tauto
      simp [h1, h2]
    · have h2 : ¬ ((rowIndex = first ∧ columnIndex = second) ∨ (rowIndex = second ∧ columnIndex = first)) := by
        tauto
      simp [h1, h2]
  · simp only [Matrix.trace, Matrix.diag, symmetricOffDiagonalBasis]
    refine Finset.sum_eq_zero (fun index _ => ?_)
    have hFalse : ¬ ((index = first ∧ index = second) ∨ (index = second ∧ index = first)) := by
      rintro (⟨rfl, h⟩ | ⟨rfl, h⟩)
      · exact hNe h
      · exact hNe h.symm
    simp [hFalse]

private theorem hilbertSchmidtInner_symmetricOffDiagonal_left
    (first second : Fin 5) (hLt : first < second) (matrix : Matrix (Fin 5) (Fin 5) ℂ) :
    hilbertSchmidtInner (symmetricOffDiagonalBasis first second) matrix =
      ((1 / Real.sqrt 2 : ℝ) : ℂ) * (matrix first second + matrix second first) := by
  have hNe : first ≠ second := ne_of_lt hLt
  unfold hilbertSchmidtInner
  have hRow : ∀ rowIndex : Fin 5,
      (∑ columnIndex : Fin 5,
        star (symmetricOffDiagonalBasis first second rowIndex columnIndex) *
          matrix rowIndex columnIndex) =
      (if rowIndex = first then ((1 / Real.sqrt 2 : ℝ) : ℂ) * matrix first second else 0) +
      (if rowIndex = second then ((1 / Real.sqrt 2 : ℝ) : ℂ) * matrix second first else 0) := by
    intro rowIndex
    by_cases hF : rowIndex = first
    · rw [hF]
      rw [Finset.sum_eq_single second]
      · simp [symmetricOffDiagonalBasis, hNe]
      · intro col _ hColNe
        simp [symmetricOffDiagonalBasis, hColNe, hNe]
      · intro hAbs; exact absurd (Finset.mem_univ second) hAbs
    · by_cases hS : rowIndex = second
      · rw [hS]
        rw [Finset.sum_eq_single first]
        · simp [symmetricOffDiagonalBasis, hNe.symm]
        · intro col _ hColNe
          simp [symmetricOffDiagonalBasis, hColNe, hNe.symm]
        · intro hAbs; exact absurd (Finset.mem_univ first) hAbs
      · simp only [hF, hS, ↓reduceIte, add_zero]
        refine Finset.sum_eq_zero (fun col _ => ?_)
        have hNot : ¬ ((rowIndex = first ∧ col = second) ∨ (rowIndex = second ∧ col = first)) := by
          rintro (⟨h, _⟩ | ⟨h, _⟩)
          · exact hF h
          · exact hS h
        simp [symmetricOffDiagonalBasis, hNot]
  simp_rw [hRow]
  rw [Finset.sum_add_distrib]
  simp only [Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]
  ring

private theorem hilbertSchmidtInner_diagonal_left
    (diagVec : Fin 5 → ℂ) (matrix : Matrix (Fin 5) (Fin 5) ℂ) :
    hilbertSchmidtInner (Matrix.diagonal diagVec) matrix =
      ∑ index : Fin 5, star (diagVec index) * matrix index index := by
  unfold hilbertSchmidtInner
  refine Finset.sum_congr rfl (fun rowIndex _ => ?_)
  rw [Finset.sum_eq_single rowIndex]
  · simp
  · intro col _ hNe
    simp [Matrix.diagonal, hNe.symm]
  · intro hAbs; exact absurd (Finset.mem_univ rowIndex) hAbs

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
  have hDiagSym : ∀ v : Fin 5 → ℂ, (v 0 + v 1 + v 2 + v 3 + v 4 = 0) →
      isSymmetricTracelessFive (Matrix.diagonal v) := by
    intro v hTr
    refine ⟨Matrix.diagonal_transpose v, ?_⟩
    simpa [Matrix.trace, Matrix.diag, Fin.sum_univ_five, add_assoc] using hTr
  have hSymTr : ∀ index : Fin 14, isSymmetricTracelessFive (fourteenPletOrthonormalBasis index) := by
    intro index
    fin_cases index
    · exact hDiagSym _ (by simp; ring)
    · exact symmetricOffDiagonalBasis_symmetric_traceless 0 4 (by decide)
    · exact symmetricOffDiagonalBasis_symmetric_traceless 1 4 (by decide)
    · exact symmetricOffDiagonalBasis_symmetric_traceless 2 4 (by decide)
    · exact symmetricOffDiagonalBasis_symmetric_traceless 3 4 (by decide)
    · exact symmetricOffDiagonalBasis_symmetric_traceless 0 1 (by decide)
    · exact symmetricOffDiagonalBasis_symmetric_traceless 0 2 (by decide)
    · exact symmetricOffDiagonalBasis_symmetric_traceless 0 3 (by decide)
    · exact symmetricOffDiagonalBasis_symmetric_traceless 1 2 (by decide)
    · exact symmetricOffDiagonalBasis_symmetric_traceless 1 3 (by decide)
    · exact symmetricOffDiagonalBasis_symmetric_traceless 2 3 (by decide)
    · exact hDiagSym _ (by simp)
    · exact hDiagSym _ (by simp; ring)
    · exact hDiagSym _ (by simp; ring)
  have hInnerOffOff :
      ∀ (a b c d : Fin 5), a < b → c < d →
        hilbertSchmidtInner (symmetricOffDiagonalBasis a b) (symmetricOffDiagonalBasis c d) =
          if a = c ∧ b = d then 1 else 0 := by
    intro a b c d hab hcd
    rw [hilbertSchmidtInner_symmetricOffDiagonal_left a b hab]
    by_cases hEq : a = c ∧ b = d
    · rcases hEq with ⟨rfl, rfl⟩
      simp only [symmetricOffDiagonalBasis, and_self, true_or, or_true, ↓reduceIte]
      push_cast
      field_simp [hNe2]
      rw [hSq2]
      norm_num
    · have hNotAD : ¬ (a = d ∧ b = c) := by
        rintro ⟨rfl, rfl⟩
        omega
      have hNotBC : ¬ (b = c ∧ a = d) := by
        rintro ⟨rfl, rfl⟩
        omega
      have hNotBA : ¬ (b = d ∧ a = c) := by
        rintro ⟨rfl, rfl⟩
        exact hEq ⟨rfl, rfl⟩
      simp only [symmetricOffDiagonalBasis, hEq, hNotAD, hNotBC, hNotBA, or_self, ↓reduceIte,
        add_zero, mul_zero]
  have hInnerOffDiag :
      ∀ (a b : Fin 5) (v : Fin 5 → ℂ), a < b →
        hilbertSchmidtInner (symmetricOffDiagonalBasis a b) (Matrix.diagonal v) = 0 := by
    intro a b v hab
    rw [hilbertSchmidtInner_symmetricOffDiagonal_left a b hab]
    have hNe : a ≠ b := ne_of_lt hab
    simp [Matrix.diagonal, hNe, hNe.symm]
  have hInnerDiagOff :
      ∀ (v : Fin 5 → ℂ) (a b : Fin 5), a < b →
        hilbertSchmidtInner (Matrix.diagonal v) (symmetricOffDiagonalBasis a b) = 0 := by
    intro v a b hab
    rw [hilbertSchmidtInner_diagonal_left]
    refine Finset.sum_eq_zero (fun idx _ => ?_)
    have hNe : a ≠ b := ne_of_lt hab
    have hNot : ¬ ((idx = a ∧ idx = b) ∨ (idx = b ∧ idx = a)) := by
      rintro (⟨rfl, h⟩ | ⟨rfl, h⟩)
      · exact hNe h
      · exact hNe h.symm
    simp [symmetricOffDiagonalBasis, hNot]
  have hOffIndexPair :
      ∀ (idx : Fin 14), 1 ≤ idx.val → idx.val ≤ 10 →
        let pair : Fin 5 × Fin 5 :=
          match idx.val with
          | 1 => (0, 4) | 2 => (1, 4) | 3 => (2, 4) | 4 => (3, 4)
          | 5 => (0, 1) | 6 => (0, 2) | 7 => (0, 3) | 8 => (1, 2)
          | 9 => (1, 3) | _ => (2, 3)
        pair.1 < pair.2 ∧
          fourteenPletOrthonormalBasis idx = symmetricOffDiagonalBasis pair.1 pair.2 := by
    intro idx hGe hLe
    fin_cases idx <;> dsimp only at * <;> first | omega | exact ⟨by decide, rfl⟩
  have hOffPairInj :
      ∀ (first second : Fin 14), 1 ≤ first.val → first.val ≤ 10 → 1 ≤ second.val → second.val ≤ 10 →
        let pairOf : Fin 14 → Fin 5 × Fin 5 := fun idx =>
          match idx.val with
          | 1 => (0, 4) | 2 => (1, 4) | 3 => (2, 4) | 4 => (3, 4)
          | 5 => (0, 1) | 6 => (0, 2) | 7 => (0, 3) | 8 => (1, 2)
          | 9 => (1, 3) | _ => (2, 3)
        ((pairOf first).1 = (pairOf second).1 ∧ (pairOf first).2 = (pairOf second).2) ↔
          first = second := by
    intro first second h1a h1b h2a h2b
    fin_cases first <;> dsimp only at * <;>
      first | omega | (fin_cases second <;> dsimp only at * <;> first | omega | decide)
  have hB0 : fourteenPletOrthonormalBasis 0 =
      Matrix.diagonal ![-((1 / Real.sqrt 20 : ℝ) : ℂ), -((1 / Real.sqrt 20 : ℝ) : ℂ),
        -((1 / Real.sqrt 20 : ℝ) : ℂ), -((1 / Real.sqrt 20 : ℝ) : ℂ),
        4 * ((1 / Real.sqrt 20 : ℝ) : ℂ)] := rfl
  have hB11 : fourteenPletOrthonormalBasis 11 =
      Matrix.diagonal ![((1 / Real.sqrt 2 : ℝ) : ℂ), -((1 / Real.sqrt 2 : ℝ) : ℂ), 0, 0, 0] := rfl
  have hB12 : fourteenPletOrthonormalBasis 12 =
      Matrix.diagonal ![((1 / Real.sqrt 6 : ℝ) : ℂ), ((1 / Real.sqrt 6 : ℝ) : ℂ),
        -(2 * ((1 / Real.sqrt 6 : ℝ) : ℂ)), 0, 0] := rfl
  have hB13 : fourteenPletOrthonormalBasis 13 =
      Matrix.diagonal ![((1 / Real.sqrt 12 : ℝ) : ℂ), ((1 / Real.sqrt 12 : ℝ) : ℂ),
        ((1 / Real.sqrt 12 : ℝ) : ℂ), -(3 * ((1 / Real.sqrt 12 : ℝ) : ℂ)), 0] := rfl
  have hDiagCases : ∀ idx : Fin 14, ¬ (1 ≤ idx.val ∧ idx.val ≤ 10) →
      idx = 0 ∨ idx = 11 ∨ idx = 12 ∨ idx = 13 := by
    intro idx hNot
    fin_cases idx <;> dsimp only at * <;> first | omega | decide
  have hOrtho :
      ∀ first second : Fin 14,
        hilbertSchmidtInner (fourteenPletOrthonormalBasis first)
            (fourteenPletOrthonormalBasis second) =
          if first = second then 1 else 0 := by
    intro first second
    by_cases hF : 1 ≤ first.val ∧ first.val ≤ 10
    · by_cases hS : 1 ≤ second.val ∧ second.val ≤ 10
      · have hP1 := hOffIndexPair first hF.1 hF.2
        have hP2 := hOffIndexPair second hS.1 hS.2
        rw [hP1.2, hP2.2, hInnerOffOff _ _ _ _ hP1.1 hP2.1]
        have hIff := hOffPairInj first second hF.1 hF.2 hS.1 hS.2
        by_cases hEq : first = second
        · simp [hEq]
        · simp [hEq, mt hIff.mp hEq]
      · have hP1 := hOffIndexPair first hF.1 hF.2
        have hDiag2 : ∃ v : Fin 5 → ℂ, fourteenPletOrthonormalBasis second = Matrix.diagonal v := by
          fin_cases second <;> dsimp only at * <;> first | exact ⟨_, rfl⟩ | omega
        rcases hDiag2 with ⟨v, hv⟩
        have hNe : first ≠ second := by intro h; subst h; exact hS hF
        rw [hP1.2, hv, hInnerOffDiag _ _ _ hP1.1]
        simp [hNe]
    · have hDiag1 : ∃ v : Fin 5 → ℂ, fourteenPletOrthonormalBasis first = Matrix.diagonal v := by
        fin_cases first <;> dsimp only at * <;> first | exact ⟨_, rfl⟩ | omega
      by_cases hS : 1 ≤ second.val ∧ second.val ≤ 10
      · have hP2 := hOffIndexPair second hS.1 hS.2
        rcases hDiag1 with ⟨v, hv⟩
        have hNe : first ≠ second := by intro h; subst h; exact hF hS
        rw [hv, hP2.2, hInnerDiagOff _ _ _ hP2.1]
        simp [hNe]
      · rcases hDiagCases first hF with rfl | rfl | rfl | rfl <;>
          rcases hDiagCases second hS with rfl | rfl | rfl | rfl <;>
          (simp only [hB0, hB11, hB12, hB13]
           rw [hilbertSchmidtInner_diagonal_left]
           simp [Fin.sum_univ_five, map_ofNat]
           first
           | done
           | ring1
           | (ring_nf; rw [inv_pow, hSq2]; norm_num)
           | (ring_nf; rw [inv_pow, hSq6]; norm_num)
           | (ring_nf; rw [inv_pow, hSq12]; norm_num)
           | (ring_nf; rw [inv_pow, hSq20]; norm_num))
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
      simpa [Matrix.trace, Matrix.diag, Fin.sum_univ_five, add_assoc] using hSym.2
    have hCoeff0 :
        hilbertSchmidtInner (fourteenPletOrthonormalBasis 0) matrix =
          ((1 / Real.sqrt 20 : ℝ) : ℂ) * (5 * matrix 4 4) := by
      rw [hB0, hilbertSchmidtInner_diagonal_left]
      simp [Fin.sum_univ_five, map_ofNat]
      linear_combination -(((Real.sqrt 20 : ℝ) : ℂ)⁻¹) * hTr
    have hCoeff11 :
        hilbertSchmidtInner (fourteenPletOrthonormalBasis 11) matrix =
          ((1 / Real.sqrt 2 : ℝ) : ℂ) * (matrix 0 0 - matrix 1 1) := by
      rw [hB11, hilbertSchmidtInner_diagonal_left]
      simp [Fin.sum_univ_five]; ring
    have hCoeff12 :
        hilbertSchmidtInner (fourteenPletOrthonormalBasis 12) matrix =
          ((1 / Real.sqrt 6 : ℝ) : ℂ) * (matrix 0 0 + matrix 1 1 - 2 * matrix 2 2) := by
      rw [hB12, hilbertSchmidtInner_diagonal_left]
      simp [Fin.sum_univ_five, map_ofNat]; ring
    have hCoeff13 :
        hilbertSchmidtInner (fourteenPletOrthonormalBasis 13) matrix =
          ((1 / Real.sqrt 12 : ℝ) : ℂ) *
            (matrix 0 0 + matrix 1 1 + matrix 2 2 - 3 * matrix 3 3) := by
      rw [hB13, hilbertSchmidtInner_diagonal_left]
      simp [Fin.sum_univ_five, map_ofNat]; ring
    have hCoeffOff : ∀ (idx : Fin 14) (a b : Fin 5),
        fourteenPletOrthonormalBasis idx = symmetricOffDiagonalBasis a b → a < b →
        hilbertSchmidtInner (fourteenPletOrthonormalBasis idx) matrix =
          ((1 / Real.sqrt 2 : ℝ) : ℂ) * (2 * matrix a b) := by
      intro idx a b hEq hab
      rw [hEq, hilbertSchmidtInner_symmetricOffDiagonal_left a b hab, hM a b]
      ring
    have hC1 := hCoeffOff 1 0 4 rfl (by decide)
    have hC2 := hCoeffOff 2 1 4 rfl (by decide)
    have hC3 := hCoeffOff 3 2 4 rfl (by decide)
    have hC4 := hCoeffOff 4 3 4 rfl (by decide)
    have hC5 := hCoeffOff 5 0 1 rfl (by decide)
    have hC6 := hCoeffOff 6 0 2 rfl (by decide)
    have hC7 := hCoeffOff 7 0 3 rfl (by decide)
    have hC8 := hCoeffOff 8 1 2 rfl (by decide)
    have hC9 := hCoeffOff 9 1 3 rfl (by decide)
    have hC10 := hCoeffOff 10 2 3 rfl (by decide)
    have hOff1 : fourteenPletOrthonormalBasis 1 = symmetricOffDiagonalBasis 0 4 := rfl
    have hOff2 : fourteenPletOrthonormalBasis 2 = symmetricOffDiagonalBasis 1 4 := rfl
    have hOff3 : fourteenPletOrthonormalBasis 3 = symmetricOffDiagonalBasis 2 4 := rfl
    have hOff4 : fourteenPletOrthonormalBasis 4 = symmetricOffDiagonalBasis 3 4 := rfl
    have hOff5 : fourteenPletOrthonormalBasis 5 = symmetricOffDiagonalBasis 0 1 := rfl
    have hOff6 : fourteenPletOrthonormalBasis 6 = symmetricOffDiagonalBasis 0 2 := rfl
    have hOff7 : fourteenPletOrthonormalBasis 7 = symmetricOffDiagonalBasis 0 3 := rfl
    have hOff8 : fourteenPletOrthonormalBasis 8 = symmetricOffDiagonalBasis 1 2 := rfl
    have hOff9 : fourteenPletOrthonormalBasis 9 = symmetricOffDiagonalBasis 1 3 := rfl
    have hOff10 : fourteenPletOrthonormalBasis 10 = symmetricOffDiagonalBasis 2 3 := rfl
    have hInv2 : (((Real.sqrt 2 : ℝ) : ℂ)⁻¹) ^ 2 = 1 / 2 := by rw [inv_pow, hSq2]; norm_num
    have hInv6 : (((Real.sqrt 6 : ℝ) : ℂ)⁻¹) ^ 2 = 1 / 6 := by rw [inv_pow, hSq6]; norm_num
    have hInv12 : (((Real.sqrt 12 : ℝ) : ℂ)⁻¹) ^ 2 = 1 / 12 := by rw [inv_pow, hSq12]; norm_num
    have hInv20 : (((Real.sqrt 20 : ℝ) : ℂ)⁻¹) ^ 2 = 1 / 20 := by rw [inv_pow, hSq20]; norm_num
    have hSum14 : ∀ f : Fin 14 → ℂ,
        (∑ index : Fin 14, f index) =
          f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + (f 6 +
            (f 7 + (f 8 + (f 9 + (f 10 + (f 11 + (f 12 + f 13)))))))))))) := by
      intro f
      rw [Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ,
        Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ,
        Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ,
        Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_one]
      rfl
    ext rowIndex columnIndex
    rw [Matrix.sum_apply, hSum14]
    simp only [Matrix.smul_apply, smul_eq_mul]
    rw [hCoeff0, hC1, hC2, hC3, hC4, hC5, hC6, hC7, hC8, hC9, hC10, hCoeff11, hCoeff12, hCoeff13,
      hB0, hOff1, hOff2, hOff3, hOff4, hOff5, hOff6, hOff7, hOff8, hOff9, hOff10, hB11, hB12, hB13]
    fin_cases rowIndex <;> fin_cases columnIndex <;>
      simp [symmetricOffDiagonalBasis]
    all_goals
      first
      | linear_combination -(2 * matrix _ _) * hInv2
      | (rw [hM]; linear_combination -(2 * matrix _ _) * hInv2)
      | linear_combination -(20 * matrix 4 4) * hInv20
      | linear_combination
          (1 / 4 : ℂ) * hTr +
            (5 * matrix 4 4) * hInv20 -
            (matrix 0 0 - matrix 1 1) * hInv2 -
            (matrix 0 0 + matrix 1 1 - 2 * matrix 2 2) * hInv6 -
            (matrix 0 0 + matrix 1 1 + matrix 2 2 - 3 * matrix 3 3) * hInv12
      | linear_combination
          (1 / 4 : ℂ) * hTr +
            (5 * matrix 4 4) * hInv20 +
            (matrix 0 0 - matrix 1 1) * hInv2 -
            (matrix 0 0 + matrix 1 1 - 2 * matrix 2 2) * hInv6 -
            (matrix 0 0 + matrix 1 1 + matrix 2 2 - 3 * matrix 3 3) * hInv12
      | linear_combination
          (1 / 4 : ℂ) * hTr +
            (5 * matrix 4 4) * hInv20 +
            2 * (matrix 0 0 + matrix 1 1 - 2 * matrix 2 2) * hInv6 -
            (matrix 0 0 + matrix 1 1 + matrix 2 2 - 3 * matrix 3 3) * hInv12
      | linear_combination
          (1 / 4 : ℂ) * hTr +
            (5 * matrix 4 4) * hInv20 +
            3 * (matrix 0 0 + matrix 1 1 + matrix 2 2 - 3 * matrix 3 3) * hInv12
  exact ⟨hSymTr, hOrtho, hSpan⟩

private theorem so4_block_equivariance_of_projectors
    (block : Matrix (Fin 4) (Fin 4) ℝ)
    (hOrthR : block * blockᵀ = 1) (hOrthL : blockᵀ * block = 1)
    (matrix : Matrix (Fin 5) (Fin 5) ℂ) (hSym : isSymmetricTracelessFive matrix) :
    let lift := blockEmbedFourOrthogonal block
    projectSingletFourteen (lift * matrix * liftᵀ) =
        lift * projectSingletFourteen matrix * liftᵀ ∧
      projectFourpletFourteen (lift * matrix * liftᵀ) =
        lift * projectFourpletFourteen matrix * liftᵀ ∧
      projectNinepletFourteen (lift * matrix * liftᵀ) =
        lift * projectNinepletFourteen matrix * liftᵀ := by
  intro lift
  have hOrthRC : ∀ i j : Fin 4,
      ∑ k : Fin 4, (block i k : ℂ) * (block j k : ℂ) = if i = j then 1 else 0 := by
    intro i j
    have h := congrFun (congrFun hOrthR i) j
    have hReal : (∑ k : Fin 4, block i k * block j k : ℝ) = if i = j then 1 else 0 := by
      simpa [Matrix.mul_apply, Matrix.transpose_apply, Matrix.one_apply] using h
    have hCast := congrArg (fun r : ℝ => (r : ℂ)) hReal
    simpa [Complex.ofReal_sum, Complex.ofReal_mul, apply_ite] using hCast
  have hOrthLC : ∀ i j : Fin 4,
      ∑ k : Fin 4, (block k i : ℂ) * (block k j : ℂ) = if i = j then 1 else 0 := by
    intro i j
    have h := congrFun (congrFun hOrthL i) j
    have hReal : (∑ k : Fin 4, block k i * block k j : ℝ) = if i = j then 1 else 0 := by
      simpa [Matrix.mul_apply, Matrix.transpose_apply, Matrix.one_apply] using h
    have hCast := congrArg (fun r : ℝ => (r : ℂ)) hReal
    simpa [Complex.ofReal_sum, Complex.ofReal_mul, apply_ite] using hCast
  have hTraceLift : Matrix.trace (lift * matrix * liftᵀ) = 0 := by
    have hLiftOrth : liftᵀ * lift = 1 := by
      ext rowIndex columnIndex
      by_cases hR : rowIndex.val < 4
      · by_cases hC : columnIndex.val < 4
        · have hR4 : rowIndex ≠ 4 := by intro h; subst h; omega
          have hC4 : columnIndex ≠ 4 := by intro h; subst h; omega
          have hSum :
              (liftᵀ * lift) rowIndex columnIndex =
                ∑ k : Fin 4,
                  (block k ⟨rowIndex.val, hR⟩ : ℂ) * (block k ⟨columnIndex.val, hC⟩ : ℂ) := by
            simp [lift, blockEmbedFourOrthogonal, Matrix.mul_apply, Fin.sum_univ_five,
              Fin.sum_univ_four, hR, hC, hR4, hC4]
          rw [hSum, hOrthLC ⟨rowIndex.val, hR⟩ ⟨columnIndex.val, hC⟩]
          by_cases hEq : rowIndex = columnIndex
          · subst hEq; simp
          · have hFinNe : (⟨rowIndex.val, hR⟩ : Fin 4) ≠ ⟨columnIndex.val, hC⟩ := by
              intro h; apply hEq; exact Fin.ext (congrArg (Fin.val : Fin 4 → ℕ) h)
            simp [hEq, hFinNe]
        · have hCol4 : columnIndex = 4 := by omega
          subst hCol4
          fin_cases rowIndex <;>
            simp_all [lift, blockEmbedFourOrthogonal, Matrix.mul_apply]
      · have hRow4 : rowIndex = 4 := by omega
        subst hRow4
        fin_cases columnIndex <;>
          simp [lift, blockEmbedFourOrthogonal, Matrix.mul_apply, Fin.sum_univ_five,
            Matrix.one_apply]
    rw [Matrix.trace_mul_cycle, hLiftOrth, one_mul, hSym.2]
  have hCorner44 : (lift * matrix * liftᵀ) 4 4 = matrix 4 4 := by
    simp [lift, blockEmbedFourOrthogonal, Matrix.mul_apply]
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
    ext rowIndex columnIndex
    by_cases hR : rowIndex.val < 4
    · by_cases hC : columnIndex.val < 4
      · have hLhs :
            projectSingletFourteen (lift * matrix * liftᵀ) rowIndex columnIndex =
              if rowIndex = columnIndex then -(matrix 4 4 / 4) else 0 := by
          unfold projectSingletFourteen
          rw [hScaleRot]
          fin_cases rowIndex <;> fin_cases columnIndex <;> simp_all
        have hRhs :
            (lift * projectSingletFourteen matrix * liftᵀ) rowIndex columnIndex =
              -(matrix 4 4 / 4) *
                ∑ k : Fin 4,
                  (block ⟨rowIndex.val, hR⟩ k : ℂ) * (block ⟨columnIndex.val, hC⟩ k : ℂ) := by
          simp [lift, blockEmbedFourOrthogonal, projectSingletFourteen, hScaleOrig,
            Matrix.mul_apply, Fin.sum_univ_five, Fin.sum_univ_four, hR, hC]
          ring
        rw [hLhs, hRhs, hOrthRC ⟨rowIndex.val, hR⟩ ⟨columnIndex.val, hC⟩]
        by_cases hEq : rowIndex = columnIndex
        · subst hEq; simp
        · have hFinNe : (⟨rowIndex.val, hR⟩ : Fin 4) ≠ ⟨columnIndex.val, hC⟩ := by
            intro h
            have hVal : rowIndex.val = columnIndex.val := congrArg (Fin.val : Fin 4 → ℕ) h
            exact hEq (Fin.ext hVal)
          simp [hEq, hFinNe]
      · have hCol4 : columnIndex = 4 := by omega
        subst hCol4
        fin_cases rowIndex <;>
          simp_all [lift, blockEmbedFourOrthogonal, projectSingletFourteen, Matrix.mul_apply,
            Fin.sum_univ_five]
    · have hRow4 : rowIndex = 4 := by omega
      subst hRow4
      fin_cases columnIndex <;>
        simp [lift, blockEmbedFourOrthogonal, projectSingletFourteen, hScaleOrig, hScaleRot,
          Matrix.mul_apply, Fin.sum_univ_five]
  have hEq4 :
      projectFourpletFourteen (lift * matrix * liftᵀ) =
        lift * projectFourpletFourteen matrix * liftᵀ := by
    ext rowIndex columnIndex
    fin_cases rowIndex <;> fin_cases columnIndex <;>
      simp [lift, blockEmbedFourOrthogonal, projectFourpletFourteen, Matrix.mul_apply,
        Fin.sum_univ_five]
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
    ext rowIndex columnIndex
    have hA := congrFun (congrFun hDec1 rowIndex) columnIndex
    have hB := congrFun (congrFun hMulDec rowIndex) columnIndex
    simp only [Matrix.add_apply] at hA hB
    linear_combination hA - hB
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
    ext rowIndex columnIndex
    fin_cases rowIndex <;> fin_cases columnIndex <;>
      simp [goldstoneRotationMatrix, Matrix.mul_apply, Fin.sum_univ_five,
        -Complex.ofReal_cos, -Complex.ofReal_sin]
    · linear_combination hTrig
    · ring
    · ring
    · linear_combination hTrig
  have hOrthL : (goldstoneRotationMatrix angle)ᵀ * goldstoneRotationMatrix angle = 1 := by
    ext rowIndex columnIndex
    fin_cases rowIndex <;> fin_cases columnIndex <;>
      simp [goldstoneRotationMatrix, Matrix.mul_apply, Fin.sum_univ_five,
        -Complex.ofReal_cos, -Complex.ofReal_sin]
    · linear_combination hTrig
    · ring
    · ring
    · linear_combination hTrig
  have hDet : (goldstoneRotationMatrix angle).det = 1 := by
    rw [Matrix.det_succ_row_zero]
    simp [goldstoneRotationMatrix, Fin.sum_univ_five, Fin.sum_univ_four, Fin.sum_univ_three,
      Matrix.det_succ_row_zero, Matrix.submatrix,
      -Complex.ofReal_cos, -Complex.ofReal_sin]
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
        simp [goldstoneRotationMatrix, -Complex.ofReal_cos, -Complex.ofReal_sin]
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
          (goldstoneRotationMatrix angle * (leftᴴ * (goldstoneRotationMatrix angle)ᵀ) *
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

private theorem goldstoneRotateFourteen_topLeft_closedForm (angle : ℝ) :
    let c : ℂ := (Real.cos angle : ℂ)
    let s : ℂ := (Real.sin angle : ℂ)
    goldstoneRotateFourteen angle embeddedTopLeftFourplet =
      !![0, 0, 0, 0, 0;
         0, 0, 0, 0, 0;
         0, 0, 0, (1 / 2 : ℂ) * Complex.I * s, (1 / 2 : ℂ) * Complex.I * c;
         0, 0, (1 / 2 : ℂ) * Complex.I * s, s * c, (1 / 2 : ℂ) * (c ^ 2 - s ^ 2);
         0, 0, (1 / 2 : ℂ) * Complex.I * c, (1 / 2 : ℂ) * (c ^ 2 - s ^ 2), -(s * c)] := by
  intro c s
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [goldstoneRotateFourteen, goldstoneRotationMatrix, embeddedTopLeftFourplet,
      Matrix.mul_apply, Fin.sum_univ_five, c, s, -Complex.ofReal_cos, -Complex.ofReal_sin] <;>
    ring

private theorem goldstoneRotateFourteen_bottomLeft_closedForm (angle : ℝ) :
    let c : ℂ := (Real.cos angle : ℂ)
    let s : ℂ := (Real.sin angle : ℂ)
    goldstoneRotateFourteen angle embeddedBottomLeftFourplet =
      !![0, 0, 0, (1 / 2 : ℂ) * s, (1 / 2 : ℂ) * c;
         0, 0, 0, (1 / 2 : ℂ) * Complex.I * s, (1 / 2 : ℂ) * Complex.I * c;
         0, 0, 0, 0, 0;
         (1 / 2 : ℂ) * s, (1 / 2 : ℂ) * Complex.I * s, 0, 0, 0;
         (1 / 2 : ℂ) * c, (1 / 2 : ℂ) * Complex.I * c, 0, 0, 0] := by
  intro c s
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [goldstoneRotateFourteen, goldstoneRotationMatrix, embeddedBottomLeftFourplet,
      Matrix.mul_apply, Fin.sum_univ_five, c, s, -Complex.ofReal_cos, -Complex.ofReal_sin] <;>
    ring

private theorem complex_ofReal_sq_re (value : ℝ) : (((value : ℂ) ^ 2).re) = value ^ 2 := by
  rw [← Complex.ofReal_pow, Complex.ofReal_re]

private theorem complex_ofReal_sq_im (value : ℝ) : (((value : ℂ) ^ 2).im) = 0 := by
  rw [← Complex.ofReal_pow, Complex.ofReal_im]

private theorem goldstoneRotateFourteen_topRight_closedForm (angle : ℝ) :
    let c : ℂ := (Real.cos angle : ℂ)
    let s : ℂ := (Real.sin angle : ℂ)
    let invSqrt20 : ℂ := ((1 / Real.sqrt 20 : ℝ) : ℂ)
    goldstoneRotateFourteen angle embeddedTopRightSinglet =
      !![-invSqrt20, 0, 0, 0, 0;
         0, -invSqrt20, 0, 0, 0;
         0, 0, -invSqrt20, 0, 0;
         0, 0, 0, invSqrt20 * (-1 + 5 * s ^ 2), invSqrt20 * (5 * s * c);
         0, 0, 0, invSqrt20 * (5 * s * c), invSqrt20 * (4 - 5 * s ^ 2)] := by
  intro c s invSqrt20
  have hCosSq : ((Real.cos angle : ℂ) ^ 2) = 1 - ((Real.sin angle : ℂ) ^ 2) := by
    have hTrig : ((Real.cos angle : ℂ) ^ 2 + (Real.sin angle : ℂ) ^ 2) = 1 := by
      exact_mod_cast Real.cos_sq_add_sin_sq angle
    linear_combination hTrig
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [goldstoneRotateFourteen, goldstoneRotationMatrix, embeddedTopRightSinglet,
      fourteenPletOrthonormalBasis, Matrix.mul_apply, Matrix.vecMul_diagonal, Fin.sum_univ_five,
      c, s, invSqrt20, -Complex.ofReal_cos, -Complex.ofReal_sin]
  all_goals
    first
    | ring1
    | linear_combination -(((Real.sqrt 20 : ℝ) : ℂ)⁻¹) * hCosSq
    | linear_combination 4 * (((Real.sqrt 20 : ℝ) : ℂ)⁻¹) * hCosSq

private theorem mchm14_exact_projection_weights_and_yukawa_overlaps (angle : ℝ) :
    let sineSq := Real.sin angle ^ 2
    let rotTopLeft := goldstoneRotateFourteen angle embeddedTopLeftFourplet
    let rotBottomLeft := goldstoneRotateFourteen angle embeddedBottomLeftFourplet
    let rotTopRight := goldstoneRotateFourteen angle embeddedTopRightSinglet
    (frobeniusNormSquared (projectSingletFourteen rotTopLeft) =
        (5 / 4 : ℝ) * sineSq * (1 - sineSq) ∧
      frobeniusNormSquared (projectSingletFourteen rotTopLeft) =
        (5 / 16 : ℝ) * Real.sin (2 * angle) ^ 2 ∧
      frobeniusNormSquared (projectFourpletFourteen rotTopLeft) =
        1 - (5 / 2 : ℝ) * sineSq + 2 * sineSq ^ 2 ∧
      frobeniusNormSquared (projectNinepletFourteen rotTopLeft) =
        (5 / 4 : ℝ) * sineSq - (3 / 4 : ℝ) * sineSq ^ 2) ∧
    (frobeniusNormSquared (projectSingletFourteen rotBottomLeft) = 0 ∧
      frobeniusNormSquared (projectFourpletFourteen rotBottomLeft) = 1 - sineSq ∧
      frobeniusNormSquared (projectNinepletFourteen rotBottomLeft) = sineSq) ∧
    (frobeniusNormSquared (projectSingletFourteen rotTopRight) =
        (1 - (5 / 4 : ℝ) * sineSq) ^ 2 ∧
      frobeniusNormSquared (projectFourpletFourteen rotTopRight) =
        (5 / 2 : ℝ) * sineSq * (1 - sineSq) ∧
      frobeniusNormSquared (projectFourpletFourteen rotTopRight) =
        (5 / 8 : ℝ) * Real.sin (2 * angle) ^ 2 ∧
      frobeniusNormSquared (projectNinepletFourteen rotTopRight) =
        (15 / 16 : ℝ) * sineSq ^ 2) ∧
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
  have hTL := goldstoneRotateFourteen_topLeft_closedForm angle
  have hBL := goldstoneRotateFourteen_bottomLeft_closedForm angle
  have hTR := goldstoneRotateFourteen_topRight_closedForm angle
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
  have hSqrt5SqC : ((Real.sqrt 5 : ℝ) : ℂ) ^ 2 = 5 := by exact_mod_cast hSqrt5Sq
  have hSqrt5NeC : ((Real.sqrt 5 : ℝ) : ℂ) ≠ 0 := by exact_mod_cast hSqrt5Ne
  have hSqrt20C : ((Real.sqrt 20 : ℝ) : ℂ) = 2 * ((Real.sqrt 5 : ℝ) : ℂ) := by
    exact_mod_cast hSqrt20
  have hCosSqC : ((Real.cos angle : ℂ) ^ 2) = 1 - ((Real.sin angle : ℂ) ^ 2) := by
    exact_mod_cast hCosSq
  have hO1 :
      hilbertSchmidtInner (projectSingletFourteen rotTopLeft) (projectSingletFourteen rotTopRight) =
        ((-(Real.sqrt 5 / 2) * Real.sin angle * Real.cos angle * (1 - (5 / 4) * sineSq) : ℝ) : ℂ) := by
    dsimp only [rotTopLeft, rotTopRight, sineSq]
    rw [hTL, hTR]
    simp [hilbertSchmidtInner, Fin.sum_univ_five, projectSingletFourteen, singletProjectionScale,
      hSqrt20C, map_ofNat, -Complex.ofReal_cos, -Complex.ofReal_sin]
    field_simp [hSqrt5NeC]
    rw [hSqrt5SqC]
    ring
  have hO4 :
      hilbertSchmidtInner (projectFourpletFourteen rotTopLeft) (projectFourpletFourteen rotTopRight) =
        (((Real.sqrt 5 / 2) * Real.sin angle * Real.cos angle * (1 - 2 * sineSq) : ℝ) : ℂ) := by
    dsimp only [rotTopLeft, rotTopRight, sineSq]
    rw [hTL, hTR]
    simp [hilbertSchmidtInner, Fin.sum_univ_five, projectFourpletFourteen,
      hSqrt20C, map_ofNat, -Complex.ofReal_cos, -Complex.ofReal_sin]
    field_simp [hSqrt5NeC]
    rw [hSqrt5SqC, hCosSqC]
    ring
  have hO9 :
      hilbertSchmidtInner (projectNinepletFourteen rotTopLeft) (projectNinepletFourteen rotTopRight) =
        (((3 / 4) * (Real.sqrt 5 / 2) * Real.sin angle * Real.cos angle * sineSq : ℝ) : ℂ) := by
    dsimp only [rotTopLeft, rotTopRight, sineSq]
    rw [hTL, hTR]
    simp [hilbertSchmidtInner, Fin.sum_univ_five, projectNinepletFourteen, projectSingletFourteen,
      singletProjectionScale, hSqrt20C, map_ofNat, -Complex.ofReal_cos, -Complex.ofReal_sin]
    field_simp [hSqrt5NeC]
    rw [hSqrt5SqC]
    ring
  have hOSum :
      hilbertSchmidtInner (projectSingletFourteen rotTopLeft) (projectSingletFourteen rotTopRight) +
        hilbertSchmidtInner (projectFourpletFourteen rotTopLeft) (projectFourpletFourteen rotTopRight) +
        hilbertSchmidtInner (projectNinepletFourteen rotTopLeft) (projectNinepletFourteen rotTopRight) =
        0 := by
    rw [hO1, hO4, hO9]
    push_cast
    ring
  refine ⟨⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨hO1, hO4, hO9, hOSum⟩⟩
  · dsimp only [rotTopLeft, sineSq]
    rw [hTL]
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectSingletFourteen, singletProjectionScale,
      -Complex.ofReal_cos, -Complex.ofReal_sin]
    linear_combination (5 / 4 : ℝ) * Real.sin angle ^ 2 * hCosSq
  · dsimp only [rotTopLeft]
    rw [hTL]
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectSingletFourteen, singletProjectionScale,
      hSin2, -Complex.ofReal_cos, -Complex.ofReal_sin]
    ring
  · dsimp only [rotTopLeft, sineSq]
    rw [hTL]
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectFourpletFourteen,
      complex_ofReal_sq_re, complex_ofReal_sq_im, -Complex.ofReal_cos, -Complex.ofReal_sin]
    linear_combination ((1 / 2 : ℝ) * (Real.cos angle ^ 2 + 2 - 3 * Real.sin angle ^ 2)) * hCosSq
  · dsimp only [rotTopLeft, sineSq]
    rw [hTL]
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectNinepletFourteen, projectSingletFourteen,
      singletProjectionScale, -Complex.ofReal_cos, -Complex.ofReal_sin]
    linear_combination (3 / 4 : ℝ) * Real.sin angle ^ 2 * hCosSq
  · dsimp only [rotBottomLeft]
    rw [hBL]
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectSingletFourteen, singletProjectionScale,
      -Complex.ofReal_cos, -Complex.ofReal_sin]
  · dsimp only [rotBottomLeft, sineSq]
    rw [hBL]
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectFourpletFourteen,
      -Complex.ofReal_cos, -Complex.ofReal_sin]
    linear_combination (1 : ℝ) * hCosSq
  · dsimp only [rotBottomLeft, sineSq]
    rw [hBL]
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectNinepletFourteen, projectSingletFourteen,
      singletProjectionScale, -Complex.ofReal_cos, -Complex.ofReal_sin]
    ring
  · dsimp only [rotTopRight, sineSq]
    rw [hTR]
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectSingletFourteen, singletProjectionScale,
      hSqrt20, complex_ofReal_sq_re, complex_ofReal_sq_im, -Complex.ofReal_cos, -Complex.ofReal_sin]
    field_simp [hSqrt5Ne]
    rw [hSqrt5Sq]
    ring
  · dsimp only [rotTopRight, sineSq]
    rw [hTR]
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectFourpletFourteen,
      hSqrt20, -Complex.ofReal_cos, -Complex.ofReal_sin]
    field_simp [hSqrt5Ne]
    rw [hSqrt5Sq]
    linear_combination (10 : ℝ) * Real.sin angle ^ 2 * hCosSq
  · dsimp only [rotTopRight]
    rw [hTR]
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectFourpletFourteen,
      hSqrt20, hSin2, -Complex.ofReal_cos, -Complex.ofReal_sin]
    field_simp [hSqrt5Ne]
    rw [hSqrt5Sq]
    ring
  · dsimp only [rotTopRight, sineSq]
    rw [hTR]
    simp [frobeniusNormSquared, Fin.sum_univ_five, projectNinepletFourteen, projectSingletFourteen,
      singletProjectionScale, hSqrt20, complex_ofReal_sq_re, complex_ofReal_sq_im,
      -Complex.ofReal_cos, -Complex.ofReal_sin]
    field_simp [hSqrt5Ne]
    rw [hSqrt5Sq]
    ring

private theorem custodialParityMatrix_transpose :
    custodialParityMatrixᵀ = custodialParityMatrix := by
  ext rowIndex columnIndex
  fin_cases rowIndex <;> fin_cases columnIndex <;> simp [custodialParityMatrix]

private theorem custodialParityAction_apply (matrix : Matrix (Fin 5) (Fin 5) ℂ)
    (rowIndex columnIndex : Fin 5) :
    custodialParityAction matrix rowIndex columnIndex =
      (if rowIndex.val < 3 then (-1 : ℂ) else 1) *
        matrix rowIndex columnIndex *
        (if columnIndex.val < 3 then (-1 : ℂ) else 1) := by
  unfold custodialParityAction
  rw [custodialParityMatrix_transpose]
  unfold custodialParityMatrix
  simp only [Matrix.diagonal_mul, Matrix.mul_diagonal]
  fin_cases rowIndex <;> fin_cases columnIndex <;> simp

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
  have hBL := goldstoneRotateFourteen_bottomLeft_closedForm angle
  have hTR := goldstoneRotateFourteen_topRight_closedForm angle
  have hOrth : custodialParityMatrix * custodialParityMatrixᵀ = 1 := by
    rw [custodialParityMatrix_transpose]
    unfold custodialParityMatrix
    rw [Matrix.diagonal_mul_diagonal]
    ext i j
    fin_cases i <;> fin_cases j <;> simp [Matrix.diagonal]
  have hSq : custodialParityMatrix ^ 2 = 1 := by
    rw [sq]
    unfold custodialParityMatrix
    rw [Matrix.diagonal_mul_diagonal]
    ext i j
    fin_cases i <;> fin_cases j <;> simp [Matrix.diagonal]
  have hDet : custodialParityMatrix.det = -1 := by
    unfold custodialParityMatrix
    rw [Matrix.det_diagonal]
    simp [Fin.prod_univ_five]
  have hComm :
      custodialParityMatrix * goldstoneRotationMatrix angle =
        goldstoneRotationMatrix angle * custodialParityMatrix := by
    unfold custodialParityMatrix
    ext i j
    simp only [Matrix.diagonal_mul, Matrix.mul_diagonal]
    fin_cases i <;> fin_cases j <;>
      simp [goldstoneRotationMatrix, -Complex.ofReal_cos, -Complex.ofReal_sin]
  have hB :
      custodialParityAction (goldstoneRotateFourteen angle embeddedBottomLeftFourplet) =
        -goldstoneRotateFourteen angle embeddedBottomLeftFourplet := by
    rw [hBL]
    ext i j
    rw [custodialParityAction_apply, Matrix.neg_apply]
    fin_cases i <;> fin_cases j <;> simp [-Complex.ofReal_cos, -Complex.ofReal_sin]
  have hB4 :
      custodialParityAction
          (projectFourpletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet)) =
        -projectFourpletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet) := by
    rw [hBL]
    ext i j
    rw [custodialParityAction_apply, Matrix.neg_apply]
    fin_cases i <;> fin_cases j <;>
      simp [projectFourpletFourteen, -Complex.ofReal_cos, -Complex.ofReal_sin]
  have hB9 :
      custodialParityAction
          (projectNinepletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet)) =
        -projectNinepletFourteen (goldstoneRotateFourteen angle embeddedBottomLeftFourplet) := by
    rw [hBL]
    ext i j
    rw [custodialParityAction_apply, Matrix.neg_apply]
    fin_cases i <;> fin_cases j <;>
      simp [projectNinepletFourteen, projectSingletFourteen, singletProjectionScale,
        -Complex.ofReal_cos, -Complex.ofReal_sin]
  have hT1 :
      custodialParityAction (goldstoneRotateFourteen angle embeddedTopRightSinglet) =
        goldstoneRotateFourteen angle embeddedTopRightSinglet := by
    rw [hTR]
    ext i j
    rw [custodialParityAction_apply]
    fin_cases i <;> fin_cases j <;> simp [-Complex.ofReal_cos, -Complex.ofReal_sin]
  have hNineDiag :
      ∀ index : Fin 3,
        custodialParityAction (fourteenPletOrthonormalBasis ⟨index.val + 11, by omega⟩) =
          fourteenPletOrthonormalBasis ⟨index.val + 11, by omega⟩ := by
    intro index
    ext i j
    rw [custodialParityAction_apply]
    fin_cases index <;> (fin_cases i <;> fin_cases j <;> simp [fourteenPletOrthonormalBasis])
  have hZeroMix :
      hilbertSchmidtInner (goldstoneRotateFourteen angle embeddedBottomLeftFourplet)
        embeddedTopRightSinglet = 0 := by
    rw [hBL]
    simp [hilbertSchmidtInner, Fin.sum_univ_five, embeddedTopRightSinglet,
      fourteenPletOrthonormalBasis, -Complex.ofReal_cos, -Complex.ofReal_sin]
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
     (∀ block : Matrix (Fin 4) (Fin 4) ℝ, block * blockᵀ = 1 → blockᵀ * block = 1 →
        ∀ matrix : Matrix (Fin 5) (Fin 5) ℂ, isSymmetricTracelessFive matrix →
        let lift := blockEmbedFourOrthogonal block
        projectSingletFourteen (lift * matrix * liftᵀ) =
            lift * projectSingletFourteen matrix * liftᵀ ∧
          projectFourpletFourteen (lift * matrix * liftᵀ) =
            lift * projectFourpletFourteen matrix * liftᵀ ∧
          projectNinepletFourteen (lift * matrix * liftᵀ) =
            lift * projectNinepletFourteen matrix * liftᵀ)) ∧
    (∀ angle : ℝ,
      goldstoneRotationMatrix angle * (goldstoneRotationMatrix angle)ᵀ = 1 ∧
        (goldstoneRotationMatrix angle).det = 1 ∧
        ∀ commonMass : ℂ, ∀ left right : Matrix (Fin 5) (Fin 5) ℂ,
          isSymmetricTracelessFive left → isSymmetricTracelessFive right →
          dressedFourteenBilinear commonMass commonMass commonMass angle left right =
            commonMass * hilbertSchmidtInner left right) ∧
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
  · intro block hOrthR hOrthL matrix hSym
    exact so4_block_equivariance_of_projectors block hOrthR hOrthL matrix hSym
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
  fun rowIndex columnIndex =>
    if rowIndex = rootIndex then
      (if rowIndex = columnIndex then 1 else 0) - cartanMatrixE6 rootIndex columnIndex
    else
      if rowIndex = columnIndex then 1 else 0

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
  fun rowIndex columnIndex =>
    if rowIndex = first then (if columnIndex = second then 1 else 0)
    else if rowIndex = second then (if columnIndex = first then 1 else 0)
    else if rowIndex = columnIndex then 1 else 0

/-- Elementary `6 × 6` row-negation matrix. -/
def elementaryNegate6 (target : Fin 6) : Matrix (Fin 6) (Fin 6) ℤ :=
  fun rowIndex columnIndex =>
    if rowIndex = columnIndex then (if rowIndex = target then -1 else 1) else 0

/-- Elementary `6 × 6` transvection adding `factor` times row `source` to row `destination`. -/
def elementaryRowAdd6 (destination source : Fin 6) (factor : ℤ) : Matrix (Fin 6) (Fin 6) ℤ :=
  fun rowIndex columnIndex =>
    (if rowIndex = columnIndex then 1 else 0) +
      (if rowIndex = destination ∧ columnIndex = source then factor else 0)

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

private theorem det_elementaryRowAdd6 (destination source : Fin 6) (hNe : destination ≠ source)
    (factor : ℤ) :
    (elementaryRowAdd6 destination source factor).det = 1 := by
  by_cases hLt : destination < source
  · have hUpper : (elementaryRowAdd6 destination source factor).BlockTriangular id := by
      intro i j hij
      have hNotEq : i ≠ j := ne_of_gt hij
      have hNotPair : ¬ (i = destination ∧ j = source) := by
        rintro ⟨rfl, rfl⟩
        exact absurd hij (not_lt.mpr (le_of_lt hLt))
      simp [elementaryRowAdd6, hNotEq, hNotPair]
    rw [Matrix.det_of_isUpperTriangular hUpper]
    refine Finset.prod_eq_one (fun idx _ => ?_)
    have hNotPair : ¬ (idx = destination ∧ idx = source) := by
      rintro ⟨rfl, h⟩; exact hNe h
    simp [elementaryRowAdd6, hNotPair]
  · have hGt : source < destination := lt_of_le_of_ne (not_lt.mp hLt) hNe.symm
    have hUpperT : (elementaryRowAdd6 destination source factor)ᵀ.BlockTriangular id := by
      intro i j hij
      have hNotEq : j ≠ i := ne_of_lt hij
      have hNotPair : ¬ (j = destination ∧ i = source) := by
        rintro ⟨rfl, rfl⟩
        exact absurd hij (not_lt.mpr (le_of_lt hGt))
      simp [elementaryRowAdd6, hNotEq, hNotPair]
    rw [← Matrix.det_transpose, Matrix.det_of_isUpperTriangular hUpperT]
    refine Finset.prod_eq_one (fun idx _ => ?_)
    have hNotPair : ¬ (idx = destination ∧ idx = source) := by
      rintro ⟨rfl, h⟩; exact hNe h
    simp [elementaryRowAdd6, hNotPair]

private theorem det_elementaryNegate6 (target : Fin 6) :
    (elementaryNegate6 target).det = -1 := by
  have hDiag :
      elementaryNegate6 target = Matrix.diagonal (fun idx : Fin 6 => if idx = target then (-1 : ℤ) else 1) := by
    ext i j
    by_cases h : i = j
    · subst h; simp [elementaryNegate6]
    · simp [elementaryNegate6, Matrix.diagonal, h]
  rw [hDiag, Matrix.det_diagonal]
  fin_cases target <;> decide

private theorem det_elementarySwap6 (first second : Fin 6) (hNe : first ≠ second) :
    (elementarySwap6 first second).det = -1 := by
  have hFactor :
      elementarySwap6 first second =
        elementaryNegate6 second * elementaryRowAdd6 first second 1 *
          elementaryRowAdd6 second first (-1) * elementaryRowAdd6 first second 1 := by
    ext i j
    simp only [Matrix.mul_apply, elementarySwap6, elementaryNegate6, elementaryRowAdd6]
    fin_cases first <;> fin_cases second <;>
      first
      | exact absurd rfl hNe
      | (fin_cases i <;> fin_cases j <;> decide)
  rw [hFactor, Matrix.det_mul, Matrix.det_mul, Matrix.det_mul,
    det_elementaryNegate6, det_elementaryRowAdd6 first second hNe,
    det_elementaryRowAdd6 second first hNe.symm]
  norm_num

private theorem smithNormalForm_implies_z3_cokernel
    (operator leftMultiplier leftInverse rightMultiplier rightInverse : Matrix (Fin 6) (Fin 6) ℤ)
    (hLeftInv1 : leftMultiplier * leftInverse = 1)
    (hLeftInv2 : leftInverse * leftMultiplier = 1)
    (hRightInv1 : rightMultiplier * rightInverse = 1)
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
        rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, hSnf]
        ext index
        fin_cases index <;>
          simp [smithNormalFormTargetZ3, Matrix.mulVec_diagonal, coords, hQuot]
      have hStep1 :
          leftInverse *ᵥ (leftMultiplier *ᵥ (operator *ᵥ (rightMultiplier *ᵥ coords))) =
            operator *ᵥ (rightMultiplier *ᵥ coords) := by
        rw [Matrix.mulVec_mulVec, hLeftInv2, Matrix.one_mulVec]
      have hStep2 : leftInverse *ᵥ (leftMultiplier *ᵥ vector) = vector := by
        rw [Matrix.mulVec_mulVec, hLeftInv2, Matrix.one_mulVec]
      rw [← hStep1, hMulLeft, hStep2]
    · rintro ⟨preimage, rfl⟩
      unfold wilsonLineTorsionHomomorphism
      change ((leftMultiplier *ᵥ (operator *ᵥ preimage)) 5 : ZMod 3) = 0
      have hRewrite :
          leftMultiplier *ᵥ (operator *ᵥ preimage) =
            smithNormalFormTargetZ3 *ᵥ (rightInverse *ᵥ preimage) := by
        rw [← hSnf, Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, Matrix.mul_assoc,
          hRightInv1, Matrix.mul_one]
      rw [hRewrite]
      have hEntry5 : (smithNormalFormTargetZ3 *ᵥ (rightInverse *ᵥ preimage)) 5 =
          3 * (rightInverse *ᵥ preimage) 5 := by
        simp [smithNormalFormTargetZ3, Matrix.mulVec_diagonal]
      rw [hEntry5]
      push_cast
      have hThreeZero : (3 : ZMod 3) = 0 := by decide
      rw [hThreeZero, zero_mul]
  have hOrder3 :
      ∀ vector : Fin 6 → ℤ, ∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = (3 : ℤ) • vector := by
    intro vector
    rw [← hKerEqRange, map_zsmul, zsmul_eq_mul]
    have hThreeZero : ((3 : ℤ) : ZMod 3) = 0 := by decide
    rw [hThreeZero, zero_mul]
  have hNoOrder2 :
      ∀ vector : Fin 6 → ℤ,
        (∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = (2 : ℤ) • vector) →
        ∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector := by
    intro vector hTwo
    rw [← hKerEqRange] at hTwo ⊢
    rw [map_zsmul, zsmul_eq_mul] at hTwo
    have hTwoInv : ((2 : ℤ) : ZMod 3) * ((2 : ℤ) : ZMod 3) = 1 := by decide
    calc wilsonLineTorsionHomomorphism leftMultiplier vector
        = 1 * wilsonLineTorsionHomomorphism leftMultiplier vector := (one_mul _).symm
      _ = (((2 : ℤ) : ZMod 3) * ((2 : ℤ) : ZMod 3)) *
            wilsonLineTorsionHomomorphism leftMultiplier vector := by rw [hTwoInv]
      _ = ((2 : ℤ) : ZMod 3) *
            (((2 : ℤ) : ZMod 3) * wilsonLineTorsionHomomorphism leftMultiplier vector) := by
            rw [mul_assoc]
      _ = ((2 : ℤ) : ZMod 3) * 0 := by rw [hTwo]
      _ = 0 := mul_zero _
  have hGenNonTriv : ¬ ∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = generator := by
    rw [← hKerEqRange, hGenMap]
    decide
  have hGenOrder3 : ∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = (3 : ℤ) • generator :=
    hOrder3 generator
  have hZMod3Cases : ∀ residue : ZMod 3, residue = 0 ∨ residue = 1 ∨ residue = 2 := by decide
  have hSpanZ3 :
      ∀ vector : Fin 6 → ℤ,
        (∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector) ∨
        (∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector - generator) ∨
        (∃ preimage : Fin 6 → ℤ, operator *ᵥ preimage = vector - (2 : ℤ) • generator) := by
    intro vector
    rcases hZMod3Cases (wilsonLineTorsionHomomorphism leftMultiplier vector) with h0 | h1 | h2
    · left
      exact (hKerEqRange vector).mp h0
    · right; left
      rw [← hKerEqRange, map_sub, h1, hGenMap, sub_self]
    · right; right
      rw [← hKerEqRange, map_sub, map_zsmul, h2, hGenMap]
      decide
  exact ⟨hSurj, hKerEqRange, hOrder3, hNoOrder2, ⟨hGenNonTriv, hGenOrder3, hSpanZ3⟩⟩

private theorem gl6z_f4_times_a2_and_e6_torsion_certificates :
    (coxeterTwistMatrixF4TimesA2 ^ 12 = 1 ∧
      (1 - coxeterTwistMatrixF4TimesA2).det = 3 ∧
      unimodularLeftF4TimesA2 * unimodularLeftInverseF4TimesA2 = 1 ∧
      unimodularLeftInverseF4TimesA2 * unimodularLeftF4TimesA2 = 1 ∧
      unimodularRightF4TimesA2 * unimodularRightInverseF4TimesA2 = 1 ∧
      unimodularLeftF4TimesA2.det = 1 ∧
      unimodularRightF4TimesA2.det = 1 ∧
      unimodularLeftF4TimesA2 * (1 - coxeterTwistMatrixF4TimesA2) * unimodularRightF4TimesA2 =
        smithNormalFormTargetZ3) ∧
    (coxeterTwistMatrixE6 ^ 12 = 1 ∧
      upperTriangularCartanFactorE6 * (1 - coxeterTwistMatrixE6) = cartanMatrixE6 ∧
      (1 - coxeterTwistMatrixE6).det = 3 ∧
      unimodularLeftE6 * unimodularLeftInverseE6 = 1 ∧
      unimodularLeftInverseE6 * unimodularLeftE6 = 1 ∧
      unimodularRightE6 * unimodularRightInverseE6 = 1 ∧
      unimodularLeftE6.det = -1 ∧
      unimodularRightE6.det = -1 ∧
      unimodularLeftE6 * (1 - coxeterTwistMatrixE6) * unimodularRightE6 =
        smithNormalFormTargetZ3) := by
  have hDetFromSnf :
      ∀ U M V : Matrix (Fin 6) (Fin 6) ℤ,
        U * M * V = smithNormalFormTargetZ3 →
        U.det * V.det = 1 →
        M.det = 3 := by
    intro U M V hSnf hProd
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
  have hF4R1 : unimodularRightF4TimesA2 * unimodularRightInverseF4TimesA2 = 1 := by decide
  have hF4Snf :
      unimodularLeftF4TimesA2 * (1 - coxeterTwistMatrixF4TimesA2) * unimodularRightF4TimesA2 =
        smithNormalFormTargetZ3 := by decide
  have hF4DetR : unimodularRightF4TimesA2.det = 1 := by
    have hUpper : unimodularRightF4TimesA2.BlockTriangular id := by
      intro i j hij
      fin_cases i <;> fin_cases j <;> first | exact absurd hij (by decide) | decide
    rw [Matrix.det_of_isUpperTriangular hUpper]
    decide
  have hF4DetL : unimodularLeftF4TimesA2.det = 1 := by
    let upperF4 : Matrix (Fin 6) (Fin 6) ℤ :=
      !![1, 0, 0, 1, 0, 0;
         0, 1, 0, 1, 0, 0;
         0, 0, 1, 0, 0, 0;
         0, 0, 0, 1, 0, 0;
         0, 0, 0, 0, 1, 0;
         0, 0, 0, 0, 0, 1]
    have hProd :
        elementaryRowAdd6 5 4 1 * elementaryRowAdd6 3 2 1 *
          elementaryRowAdd6 2 1 1 * elementaryRowAdd6 1 0 1 *
          unimodularLeftInverseF4TimesA2 = upperF4 := by decide
    have hUpperDet : upperF4.det = 1 := by
      have hTri : upperF4.BlockTriangular id := by
        intro i j hij
        fin_cases i <;> fin_cases j <;> first | exact absurd hij (by decide) | decide
      rw [Matrix.det_of_isUpperTriangular hTri]
      decide
    have hInvDet : unimodularLeftInverseF4TimesA2.det = 1 := by
      have hDetEq := congrArg Matrix.det hProd
      simp only [Matrix.det_mul, det_elementaryRowAdd6 5 4 (by decide),
        det_elementaryRowAdd6 3 2 (by decide), det_elementaryRowAdd6 2 1 (by decide),
        det_elementaryRowAdd6 1 0 (by decide), one_mul, hUpperDet] at hDetEq
      exact hDetEq
    have hMul : unimodularLeftF4TimesA2.det * unimodularLeftInverseF4TimesA2.det = 1 := by
      rw [← Matrix.det_mul, hF4L1, Matrix.det_one]
    rw [hInvDet, mul_one] at hMul
    exact hMul
  have hF4DetM : (1 - coxeterTwistMatrixF4TimesA2).det = 3 :=
    hDetFromSnf _ _ _ hF4Snf (by rw [hF4DetL, hF4DetR]; norm_num)
  have hE6Pow : coxeterTwistMatrixE6 ^ 12 = 1 := by decide
  have hE6Cartan : upperTriangularCartanFactorE6 * (1 - coxeterTwistMatrixE6) = cartanMatrixE6 := by
    decide
  have hE6L1 : unimodularLeftE6 * unimodularLeftInverseE6 = 1 := by decide
  have hE6L2 : unimodularLeftInverseE6 * unimodularLeftE6 = 1 := by decide
  have hE6R1 : unimodularRightE6 * unimodularRightInverseE6 = 1 := by decide
  have hE6Snf :
      unimodularLeftE6 * (1 - coxeterTwistMatrixE6) * unimodularRightE6 =
        smithNormalFormTargetZ3 := by decide
  have hUpperE6Det : upperTriangularCartanFactorE6.det = 1 := by
    have hTri : upperTriangularCartanFactorE6.BlockTriangular id := by
      intro i j hij
      fin_cases i <;> fin_cases j <;> first | exact absurd hij (by decide) | decide
    rw [Matrix.det_of_isUpperTriangular hTri]
    decide
  have hE6DetL : unimodularLeftE6.det = -1 := by
    unfold unimodularLeftE6 unimodularLeftCartanE6
    simp only [Matrix.det_mul, hUpperE6Det,
      det_elementarySwap6 4 5 (by decide), det_elementarySwap6 3 4 (by decide),
      det_elementarySwap6 2 5 (by decide), det_elementarySwap6 1 2 (by decide),
      det_elementarySwap6 0 1 (by decide),
      det_elementaryNegate6,
      det_elementaryRowAdd6 4 5 (by decide), det_elementaryRowAdd6 5 4 (by decide),
      det_elementaryRowAdd6 5 3 (by decide), det_elementaryRowAdd6 4 3 (by decide),
      det_elementaryRowAdd6 5 2 (by decide), det_elementaryRowAdd6 3 2 (by decide),
      det_elementaryRowAdd6 2 1 (by decide), det_elementaryRowAdd6 1 0 (by decide)]
    norm_num
  have hE6DetR : unimodularRightE6.det = -1 := by
    unfold unimodularRightE6
    simp only [Matrix.det_mul, Matrix.det_transpose,
      det_elementarySwap6 4 5 (by decide),
      det_elementaryRowAdd6 1 0 (by decide), det_elementaryRowAdd6 2 0 (by decide),
      det_elementaryRowAdd6 2 1 (by decide), det_elementaryRowAdd6 3 1 (by decide),
      det_elementaryRowAdd6 5 1 (by decide), det_elementaryRowAdd6 5 2 (by decide),
      det_elementaryRowAdd6 4 3 (by decide)]
    norm_num
  have hE6DetM : (1 - coxeterTwistMatrixE6).det = 3 :=
    hDetFromSnf _ _ _ hE6Snf (by rw [hE6DetL, hE6DetR]; norm_num)
  exact ⟨⟨hF4Pow, hF4DetM, hF4L1, hF4L2, hF4R1, hF4DetL, hF4DetR, hF4Snf⟩,
    ⟨hE6Pow, hE6Cartan, hE6DetM, hE6L1, hE6L2, hE6R1, hE6DetL, hE6DetR, hE6Snf⟩⟩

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

/-- Exact componentwise integer addition on `LatticeVector8`. -/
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

/-- Exact coordinate sum `∑_{k=0}^7 v_k` on `LatticeVector8`. -/
def latticeCoordinateSum8 (vector : LatticeVector8) : ℤ :=
  vector.coordinate0 + vector.coordinate1 + vector.coordinate2 + vector.coordinate3 +
    vector.coordinate4 + vector.coordinate5 + vector.coordinate6 + vector.coordinate7

/-- Exact `E₈` lattice membership predicate for a doubled vector `v = 2 x ∈ ℤ⁸`:
    `x ∈ Λ_{E₈} = D₈ ∪ (D₈ + (1/2)⁸)` iff either all 8 coordinates of `2 x` are even or all 8
    coordinates of `2 x` are odd, and their coordinate sum is divisible by `4` (so `∑ x_k ∈ 2 ℤ`). -/
def isDoubledVectorInE8Lattice (doubledVector : LatticeVector8) : Prop :=
  ((doubledVector.coordinate0 % 2 = 0 ∧
      doubledVector.coordinate1 % 2 = 0 ∧
      doubledVector.coordinate2 % 2 = 0 ∧
      doubledVector.coordinate3 % 2 = 0 ∧
      doubledVector.coordinate4 % 2 = 0 ∧
      doubledVector.coordinate5 % 2 = 0 ∧
      doubledVector.coordinate6 % 2 = 0 ∧
      doubledVector.coordinate7 % 2 = 0) ∨
    (doubledVector.coordinate0 % 2 = 1 ∧
      doubledVector.coordinate1 % 2 = 1 ∧
      doubledVector.coordinate2 % 2 = 1 ∧
      doubledVector.coordinate3 % 2 = 1 ∧
      doubledVector.coordinate4 % 2 = 1 ∧
      doubledVector.coordinate5 % 2 = 1 ∧
      doubledVector.coordinate6 % 2 = 1 ∧
      doubledVector.coordinate7 % 2 = 1)) ∧
    latticeCoordinateSum8 doubledVector % 4 = 0

/-- Coordinatewise basis vector `2 e_k` in `ℤ⁸`. -/
def doubledStandardBasis8 (index : ℕ) : LatticeVector8 :=
  match index with
  | 0 => ⟨2, 0, 0, 0, 0, 0, 0, 0⟩
  | 1 => ⟨0, 2, 0, 0, 0, 0, 0, 0⟩
  | 2 => ⟨0, 0, 2, 0, 0, 0, 0, 0⟩
  | 3 => ⟨0, 0, 0, 2, 0, 0, 0, 0⟩
  | 4 => ⟨0, 0, 0, 0, 2, 0, 0, 0⟩
  | 5 => ⟨0, 0, 0, 0, 0, 2, 0, 0⟩
  | 6 => ⟨0, 0, 0, 0, 0, 0, 2, 0⟩
  | _ => ⟨0, 0, 0, 0, 0, 0, 0, 2⟩

/-- All `28` strictly increasing pairs `(i, j)` with `0 ≤ i < j < 8`. -/
def pairsUpToEight : List (ℕ × ℕ) :=
  [(0,1), (0,2), (0,3), (0,4), (0,5), (0,6), (0,7),
   (1,2), (1,3), (1,4), (1,5), (1,6), (1,7),
   (2,3), (2,4), (2,5), (2,6), (2,7),
   (3,4), (3,5), (3,6), (3,7),
   (4,5), (4,6), (4,7),
   (5,6), (5,7),
   (6,7)]

/-- Coordinate lookup on `LatticeVector8`. -/
def latticeCoordinate8 (vector : LatticeVector8) (index : ℕ) : ℤ :=
  match index with
  | 0 => vector.coordinate0
  | 1 => vector.coordinate1
  | 2 => vector.coordinate2
  | 3 => vector.coordinate3
  | 4 => vector.coordinate4
  | 5 => vector.coordinate5
  | 6 => vector.coordinate6
  | _ => vector.coordinate7

/-- The four doubled `D₈` roots `(±2 e_first ± 2 e_second)` attached to a pair `(first, second)`. -/
def d8RootsForPair (pair : ℕ × ℕ) : List LatticeVector8 :=
  let vectorA := doubledStandardBasis8 pair.1
  let vectorB := doubledStandardBasis8 pair.2
  [latticeAdd8 vectorA vectorB,
   latticeAdd8 vectorA (latticeScale8 (-1) vectorB),
   latticeAdd8 (latticeScale8 (-1) vectorA) vectorB,
   latticeAdd8 (latticeScale8 (-1) vectorA) (latticeScale8 (-1) vectorB)]

/-- Generates all `112` doubled `D₈` roots (`(±2, ±2, 0⁶)`) in `E₈`. -/
def doubledD8RootList : List LatticeVector8 :=
  pairsUpToEight.flatMap d8RootsForPair

/-- Generates all `2^k` sign lists of length `k` by balanced recursion (depth `k`, zero large
    `List.range` expansion). -/
def signTuplesOfLength : ℕ → List (List ℤ)
  | 0 => [[]]
  | k + 1 =>
      let sub := signTuplesOfLength k
      sub.map (fun tail => 1 :: tail) ++ sub.map (fun tail => (-1) :: tail)

/-- Generates all `128` doubled spinor roots (`(±1)⁸` with even minus-sign count, i.e., product of
    all 8 coordinates equal to `+1`) in `E₈`. -/
def doubledSpinorRootList : List LatticeVector8 :=
  (signTuplesOfLength 7).map fun signs =>
    match signs with
    | [s0, s1, s2, s3, s4, s5, s6] =>
        let s7 := s0 * s1 * s2 * s3 * s4 * s5 * s6
        ⟨s0, s1, s2, s3, s4, s5, s6, s7⟩
    | _ => latticeZero8

/-- Complete list of all `240` doubled `E₈` roots (`112` `D₈` + `128` spinor roots). -/
def allDoubledE8Roots : List LatticeVector8 :=
  doubledD8RootList ++ doubledSpinorRootList

/-- Canonical `E₆`-preserving `T⁶ / ℤ₁₂-I` observable shift `24 V = (0⁵, 2, 8, 38)`. -/
def canonicalShiftScaledBy24 : LatticeVector8 :=
  ⟨0, 0, 0, 0, 0, 2, 8, 38⟩

/-- Exact list of `72` doubled `E₆` roots surviving `P · V ∈ ℤ` (`(24 V) · (2 P) ≡ 0 mod 48`). -/
def survivingDoubledE6Roots : List LatticeVector8 :=
  (doubledD8RootList.filter fun root => latticeDot8 canonicalShiftScaledBy24 root % 48 == 0) ++
    (doubledSpinorRootList.filter fun root => latticeDot8 canonicalShiftScaledBy24 root % 48 == 0)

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

/-- Exact `7 × 7` extended affine `E₆⁽¹⁾` Cartan matrix ordered by `(α₀, α₁, α₂, α₃, α₄, α₅, α₆)`
    with trivalent central node `α₂` connected to `(α₁, α₃, α₅)` and outer legs
    `(α₀, α₁)`, `(α₃, α₄)`, and `(α₅, α₆)`. -/
def affineE6CartanMatrix : Matrix (Fin 7) (Fin 7) ℤ :=
  !![ 2, -1,  0,  0,  0,  0,  0;
     -1,  2, -1,  0,  0,  0,  0;
      0, -1,  2, -1,  0, -1,  0;
      0,  0, -1,  2, -1,  0,  0;
      0,  0,  0, -1,  2,  0,  0;
      0,  0, -1,  0,  0,  2, -1;
      0,  0,  0,  0,  0, -1,  2]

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
  (doubledD8RootList.filter fun root =>
    latticeDot8 shiftScaledBy24 root % 48 == 0 &&
      latticeDot8 threeTimesWilsonLine root % 6 == 0).length +
  (doubledSpinorRootList.filter fun root =>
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

/-- Exact list of doubled `E₈` roots surviving a given shift `24 V` and order-3 Wilson line `3 W₃`
    (`(24 V) · (2 r) ≡ 0 mod 48` and `(3 W₃) · (2 r) ≡ 0 mod 6`). -/
def shiftAndWilsonSurvivingE8Roots
    (shiftScaledBy24 threeTimesWilsonLine : LatticeVector8) : List LatticeVector8 :=
  (doubledD8RootList.filter fun root =>
    latticeDot8 shiftScaledBy24 root % 48 == 0 &&
      latticeDot8 threeTimesWilsonLine root % 6 == 0) ++
  (doubledSpinorRootList.filter fun root =>
    latticeDot8 shiftScaledBy24 root % 48 == 0 &&
      latticeDot8 threeTimesWilsonLine root % 6 == 0)

/-- The `8` doubled `E₈` roots surviving the `WL9` direct Standard Model shift and order-3 Wilson line. -/
def directStandardModelSurvivingE8Roots : List LatticeVector8 :=
  shiftAndWilsonSurvivingE8Roots
    directStandardModelShiftScaledBy24 directStandardModelWilsonLineScaledBy3

/-- The `6` `A₂ = SU(3)_C` roots in `directStandardModelSurvivingE8Roots` supported on coordinates `0..2`. -/
def directStandardModelColorA2Roots : List LatticeVector8 :=
  directStandardModelSurvivingE8Roots.filter fun root =>
    root.coordinate3 == 0 && root.coordinate4 == 0 &&
      root.coordinate5 == 0 && root.coordinate6 == 0 && root.coordinate7 == 0

/-- The `2` `A₁ = SU(2)_L` roots in `directStandardModelSurvivingE8Roots` supported on coordinates `3..4`. -/
def directStandardModelWeakA1Roots : List LatticeVector8 :=
  directStandardModelSurvivingE8Roots.filter fun root =>
    root.coordinate0 == 0 && root.coordinate1 == 0 && root.coordinate2 == 0 &&
      root.coordinate5 == 0 && root.coordinate6 == 0 && root.coordinate7 == 0

/-- Complete explicit list of all `20` non-negative integer solutions to the affine `E₆⁽¹⁾` order-3
    Kac equation `n₀ + 2 n₁ + 3 n₂ + 2 n₃ + n₄ + 2 n₅ + n₆ = 3`. -/
def allKacOrderThreeTuplesE6 : List (Fin 7 → ℕ) :=
  [![0, 0, 1, 0, 0, 0, 0],
   ![1, 1, 0, 0, 0, 0, 0], ![0, 1, 0, 0, 1, 0, 0], ![0, 1, 0, 0, 0, 0, 1],
   ![1, 0, 0, 1, 0, 0, 0], ![0, 0, 0, 1, 1, 0, 0], ![0, 0, 0, 1, 0, 0, 1],
   ![1, 0, 0, 0, 0, 1, 0], ![0, 0, 0, 0, 1, 1, 0], ![0, 0, 0, 0, 0, 1, 1],
   ![3, 0, 0, 0, 0, 0, 0], ![0, 0, 0, 0, 3, 0, 0], ![0, 0, 0, 0, 0, 0, 3],
   ![2, 0, 0, 0, 1, 0, 0], ![2, 0, 0, 0, 0, 0, 1], ![1, 0, 0, 0, 2, 0, 0],
   ![0, 0, 0, 0, 2, 0, 1], ![1, 0, 0, 0, 0, 0, 2], ![0, 0, 0, 0, 1, 0, 2],
   ![1, 0, 0, 0, 1, 0, 1]]

private theorem kacOrderSumE6_eq_three_mem_list (tuple : Fin 7 → ℕ) (hSum : kacOrderSumE6 tuple = 3) :
    tuple ∈ allKacOrderThreeTuplesE6 := by
  have hS :
      tuple 0 + 2 * tuple 1 + 3 * tuple 2 + 2 * tuple 3 + tuple 4 + 2 * tuple 5 + tuple 6 = 3 :=
    hSum
  have hEq :
      tuple = ![tuple 0, tuple 1, tuple 2, tuple 3, tuple 4, tuple 5, tuple 6] := by
    ext idx; fin_cases idx <;> rfl
  rw [hEq]
  generalize tuple 0 = a0 at hS ⊢
  generalize tuple 1 = a1 at hS ⊢
  generalize tuple 2 = a2 at hS ⊢
  generalize tuple 3 = a3 at hS ⊢
  generalize tuple 4 = a4 at hS ⊢
  generalize tuple 5 = a5 at hS ⊢
  generalize tuple 6 = a6 at hS ⊢
  have hA2 : a2 = 1 ∨ a2 = 0 := by omega
  rcases hA2 with rfl | rfl
  · have hRest : a0 = 0 ∧ a1 = 0 ∧ a3 = 0 ∧ a4 = 0 ∧ a5 = 0 ∧ a6 = 0 := by omega
    rcases hRest with ⟨rfl, rfl, rfl, rfl, rfl, rfl⟩
    simp [allKacOrderThreeTuplesE6]
  · have hW2 :
        (a1 = 1 ∧ a3 = 0 ∧ a5 = 0) ∨
        (a1 = 0 ∧ a3 = 1 ∧ a5 = 0) ∨
        (a1 = 0 ∧ a3 = 0 ∧ a5 = 1) ∨
        (a1 = 0 ∧ a3 = 0 ∧ a5 = 0) := by omega
    rcases hW2 with ⟨rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl⟩
    · have hOne : (a0 = 1 ∧ a4 = 0 ∧ a6 = 0) ∨ (a0 = 0 ∧ a4 = 1 ∧ a6 = 0) ∨
          (a0 = 0 ∧ a4 = 0 ∧ a6 = 1) := by omega
      rcases hOne with ⟨rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl⟩ <;>
        simp [allKacOrderThreeTuplesE6]
    · have hOne : (a0 = 1 ∧ a4 = 0 ∧ a6 = 0) ∨ (a0 = 0 ∧ a4 = 1 ∧ a6 = 0) ∨
          (a0 = 0 ∧ a4 = 0 ∧ a6 = 1) := by omega
      rcases hOne with ⟨rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl⟩ <;>
        simp [allKacOrderThreeTuplesE6]
    · have hOne : (a0 = 1 ∧ a4 = 0 ∧ a6 = 0) ∨ (a0 = 0 ∧ a4 = 1 ∧ a6 = 0) ∨
          (a0 = 0 ∧ a4 = 0 ∧ a6 = 1) := by omega
      rcases hOne with ⟨rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl⟩ <;>
        simp [allKacOrderThreeTuplesE6]
    · have hA0 : a0 = 3 ∨ a0 = 2 ∨ a0 = 1 ∨ a0 = 0 := by omega
      rcases hA0 with rfl | rfl | rfl | rfl
      · have hZ : a4 = 0 ∧ a6 = 0 := by omega
        rcases hZ with ⟨rfl, rfl⟩
        simp [allKacOrderThreeTuplesE6]
      · have hZ : (a4 = 1 ∧ a6 = 0) ∨ (a4 = 0 ∧ a6 = 1) := by omega
        rcases hZ with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩ <;> simp [allKacOrderThreeTuplesE6]
      · have hZ : (a4 = 2 ∧ a6 = 0) ∨ (a4 = 1 ∧ a6 = 1) ∨ (a4 = 0 ∧ a6 = 2) := by omega
        rcases hZ with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩ <;> simp [allKacOrderThreeTuplesE6]
      · have hZ : (a4 = 3 ∧ a6 = 0) ∨ (a4 = 2 ∧ a6 = 1) ∨
            (a4 = 1 ∧ a6 = 2) ∨ (a4 = 0 ∧ a6 = 3) := by omega
        rcases hZ with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩ <;>
          simp [allKacOrderThreeTuplesE6]

private theorem signTuplesOfLength_len_nodup (length : ℕ) :
    (signTuplesOfLength length).length = 2 ^ length ∧
      (signTuplesOfLength length).Nodup ∧
      (∀ entry ∈ signTuplesOfLength length,
        entry.length = length ∧ ∀ value ∈ entry, value = 1 ∨ value = -1) := by
  induction length with
  | zero =>
      refine ⟨rfl, by simp [signTuplesOfLength], ?_⟩
      intro entry hMem
      simp [signTuplesOfLength] at hMem
      subst hMem
      simp
  | succ k ih =>
      rcases ih with ⟨hLen, hNodup, hMemProp⟩
      have hLenSucc : (signTuplesOfLength (k + 1)).length = 2 ^ (k + 1) := by
        simp [signTuplesOfLength, hLen, pow_succ]
        ring
      have hNodup1 : ((signTuplesOfLength k).map (fun tail => (1 : ℤ) :: tail)).Nodup :=
        hNodup.map (fun _ _ h => List.cons.inj h |>.2)
      have hNodup2 : ((signTuplesOfLength k).map (fun tail => (-1 : ℤ) :: tail)).Nodup :=
        hNodup.map (fun _ _ h => List.cons.inj h |>.2)
      have hDisj :
          ∀ a ∈ (signTuplesOfLength k).map (fun tail => (1 : ℤ) :: tail),
          ∀ b ∈ (signTuplesOfLength k).map (fun tail => (-1 : ℤ) :: tail),
            a ≠ b := by
        intro a ha b hb hEq
        rw [List.mem_map] at ha hb
        rcases ha with ⟨_, _, rfl⟩
        rcases hb with ⟨_, _, rfl⟩
        have hHead : (1 : ℤ) = -1 := (List.cons.inj hEq).1
        omega
      have hNodupSucc : (signTuplesOfLength (k + 1)).Nodup :=
        List.nodup_append.mpr ⟨hNodup1, hNodup2, hDisj⟩
      have hPropSucc :
          ∀ entry ∈ signTuplesOfLength (k + 1),
            entry.length = k + 1 ∧ ∀ value ∈ entry, value = 1 ∨ value = -1 := by
        intro entry hMem
        simp only [signTuplesOfLength, List.mem_append, List.mem_map] at hMem
        rcases hMem with ⟨tail, hTail, rfl⟩ | ⟨tail, hTail, rfl⟩
        · rcases hMemProp tail hTail with ⟨hTLen, hTVal⟩
          refine ⟨by simp [hTLen], ?_⟩
          intro value hV
          simp only [List.mem_cons] at hV
          rcases hV with rfl | hIn
          · exact Or.inl rfl
          · exact hTVal value hIn
        · rcases hMemProp tail hTail with ⟨hTLen, hTVal⟩
          refine ⟨by simp [hTLen], ?_⟩
          intro value hV
          simp only [List.mem_cons] at hV
          rcases hV with rfl | hIn
          · exact Or.inr rfl
          · exact hTVal value hIn
      exact ⟨hLenSucc, hNodupSucc, hPropSucc⟩

private theorem e6_root_system_and_kac_order3_classification :
    allDoubledE8Roots.length = 240 ∧
      allDoubledE8Roots.Nodup ∧
      (∀ root ∈ allDoubledE8Roots, latticeDot8 root root = 8) ∧
      survivingDoubledE6Roots.length = 72 ∧
      (∀ root ∈ allDoubledE8Roots,
        latticeDot8 canonicalShiftScaledBy24 root % 48 = 0 ↔ root ∈ survivingDoubledE6Roots) ∧
      (latticeAdd8 (affineE6SimpleRootDoubled 0)
        (reconstructFromE6SimpleCoordinates ![2, 3, 2, 1, 2, 1]) = latticeZero8) ∧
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
        directStandardModelShiftScaledBy24 directStandardModelWilsonLineScaledBy3 = 8 := by
  have hD8Len : doubledD8RootList.length = 112 := by decide
  have hD8Nodup : doubledD8RootList.Nodup := by
    have hPairsNodup : pairsUpToEight.Nodup := by decide
    have hEachNodup : ∀ pair ∈ pairsUpToEight, (d8RootsForPair pair).Nodup := by decide
    have hPairOrder : ∀ pair ∈ pairsUpToEight, pair.1 < pair.2 ∧ pair.2 < 8 := by decide
    have hSupportNonzero :
        ∀ pair ∈ pairsUpToEight, ∀ root ∈ d8RootsForPair pair,
          latticeCoordinate8 root pair.1 ≠ 0 ∧ latticeCoordinate8 root pair.2 ≠ 0 := by decide
    have hSupportZero :
        ∀ pair ∈ pairsUpToEight, ∀ root ∈ d8RootsForPair pair,
          ∀ idx : Fin 8, idx.val ≠ pair.1 → idx.val ≠ pair.2 → latticeCoordinate8 root idx.val = 0 := by
      decide
    unfold doubledD8RootList
    refine List.nodup_flatMap.mpr ⟨hEachNodup, ?_⟩
    refine List.Pairwise.imp_of_mem (fun {left} {right} hL hR hNe => ?_) hPairsNodup
    intro root hRootL hRootR
    have hOrdL := hPairOrder left hL
    have hOrdR := hPairOrder right hR
    have hNzL := hSupportNonzero left hL root hRootL
    have hA1 : left.1 = right.1 ∨ left.1 = right.2 := by
      by_contra hNot
      have hZ := hSupportZero right hR root hRootR ⟨left.1, by omega⟩
        (fun h => hNot (Or.inl h)) (fun h => hNot (Or.inr h))
      exact hNzL.1 hZ
    have hA2 : left.2 = right.1 ∨ left.2 = right.2 := by
      by_contra hNot
      have hZ := hSupportZero right hR root hRootR ⟨left.2, by omega⟩
        (fun h => hNot (Or.inl h)) (fun h => hNot (Or.inr h))
      exact hNzL.2 hZ
    apply hNe
    cases left with
    | mk l1 l2 =>
        cases right with
        | mk r1 r2 =>
            dsimp only at hOrdL hOrdR hA1 hA2
            have hEq1 : l1 = r1 := by omega
            have hEq2 : l2 = r2 := by omega
            rw [hEq1, hEq2]
  have hD8Norm : ∀ root ∈ doubledD8RootList, latticeDot8 root root = 8 := by
    have hBlock :
        ∀ pair ∈ pairsUpToEight, ∀ root ∈ d8RootsForPair pair, latticeDot8 root root = 8 := by
      decide
    intro root hMem
    rcases List.mem_flatMap.mp hMem with ⟨pair, hPair, hRoot⟩
    exact hBlock pair hPair root hRoot
  have hD8Even : ∀ root ∈ doubledD8RootList, root.coordinate0 % 2 = 0 := by
    have hBlock :
        ∀ pair ∈ pairsUpToEight, ∀ root ∈ d8RootsForPair pair, root.coordinate0 % 2 = 0 := by
      decide
    intro root hMem
    rcases List.mem_flatMap.mp hMem with ⟨pair, hPair, hRoot⟩
    exact hBlock pair hPair root hRoot
  have hSign7 := signTuplesOfLength_len_nodup 7
  have hSpinLen : doubledSpinorRootList.length = 128 := by
    unfold doubledSpinorRootList
    rw [List.length_map, hSign7.1]
    norm_num
  have hSpinNodup : doubledSpinorRootList.Nodup := by
    unfold doubledSpinorRootList
    refine List.Nodup.map_on ?_ hSign7.2.1
    intro left hLeft right hRight hEq
    rcases hSign7.2.2 left hLeft with ⟨hLLen, _⟩
    rcases hSign7.2.2 right hRight with ⟨hRLen, _⟩
    match left, right, hLLen, hRLen with
    | [a0, a1, a2, a3, a4, a5, a6], [b0, b1, b2, b3, b4, b5, b6], _, _ =>
        injection hEq with h0 h1 h2 h3 h4 h5 h6 _
        simp [h0, h1, h2, h3, h4, h5, h6]
  have hSpinNormAndOdd :
      ∀ root ∈ doubledSpinorRootList, latticeDot8 root root = 8 ∧ root.coordinate0 % 2 ≠ 0 := by
    intro root hMem
    unfold doubledSpinorRootList at hMem
    rw [List.mem_map] at hMem
    rcases hMem with ⟨signs, hSigns, rfl⟩
    rcases hSign7.2.2 signs hSigns with ⟨hLen, hVals⟩
    match signs, hLen with
    | [s0, s1, s2, s3, s4, s5, s6], _ =>
        have hSq : ∀ x : ℤ, (x = 1 ∨ x = -1) → x * x = 1 := by
          rintro x (rfl | rfl) <;> norm_num
        have h0 := hVals s0 (by simp)
        have h1 := hVals s1 (by simp)
        have h2 := hVals s2 (by simp)
        have h3 := hVals s3 (by simp)
        have h4 := hVals s4 (by simp)
        have h5 := hVals s5 (by simp)
        have h6 := hVals s6 (by simp)
        have hSq7 : (s0 * s1 * s2 * s3 * s4 * s5 * s6) * (s0 * s1 * s2 * s3 * s4 * s5 * s6) = 1 := by
          calc (s0 * s1 * s2 * s3 * s4 * s5 * s6) * (s0 * s1 * s2 * s3 * s4 * s5 * s6)
              = (s0 * s0) * (s1 * s1) * (s2 * s2) * (s3 * s3) * (s4 * s4) * (s5 * s5) * (s6 * s6) := by
                ring
            _ = 1 := by
                rw [hSq s0 h0, hSq s1 h1, hSq s2 h2, hSq s3 h3, hSq s4 h4, hSq s5 h5, hSq s6 h6]
                norm_num
        refine ⟨?_, ?_⟩
        · simp only [latticeDot8]
          rw [hSq s0 h0, hSq s1 h1, hSq s2 h2, hSq s3 h3, hSq s4 h4, hSq s5 h5, hSq s6 h6, hSq7]
          norm_num
        · rcases h0 with rfl | rfl <;> simp
  have hE8Len : allDoubledE8Roots.length = 240 := by
    unfold allDoubledE8Roots
    rw [List.length_append, hD8Len, hSpinLen]
  have hE8Nodup : allDoubledE8Roots.Nodup := by
    unfold allDoubledE8Roots
    refine List.nodup_append.mpr ⟨hD8Nodup, hSpinNodup, ?_⟩
    intro left h1 right h2 hEq
    subst hEq
    exact (hSpinNormAndOdd left h2).2 (hD8Even left h1)
  have hE8Norm : ∀ root ∈ allDoubledE8Roots, latticeDot8 root root = 8 := by
    intro root hMem
    unfold allDoubledE8Roots at hMem
    rw [List.mem_append] at hMem
    rcases hMem with h1 | h2
    · exact hD8Norm root h1
    · exact (hSpinNormAndOdd root h2).1
  have hE6MemIff :
      ∀ root ∈ allDoubledE8Roots,
        latticeDot8 canonicalShiftScaledBy24 root % 48 = 0 ↔ root ∈ survivingDoubledE6Roots := by
    intro root hMem
    unfold allDoubledE8Roots at hMem
    unfold survivingDoubledE6Roots
    rw [List.mem_append, List.mem_filter, List.mem_filter]
    rw [List.mem_append] at hMem
    constructor
    · intro hMod
      have hBeq : (latticeDot8 canonicalShiftScaledBy24 root % 48 == 0) = true := by
        simp [hMod]
      rcases hMem with h1 | h2
      · exact Or.inl ⟨h1, hBeq⟩
      · exact Or.inr ⟨h2, hBeq⟩
    · rintro (⟨_, hBeq⟩ | ⟨_, hBeq⟩) <;> simpa using hBeq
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
    have hMem := kacOrderSumE6_eq_three_mem_list tuple hSum
    simp only [allKacOrderThreeTuplesE6, List.mem_cons, List.not_mem_nil, or_false] at hMem
    rcases hMem with rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl |
      rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl <;>
      decide
  exact ⟨hE8Len, hE8Nodup, hE8Norm, hE6Len, hE6MemIff, hNull, hDecomp, hKacAll,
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

private theorem cubicCartanTrace_replicate_const (value : ℤ) (count : ℕ) :
    cubicCartanTrace (List.replicate count value) = (count : ℤ) * value ^ 3 := by
  unfold cubicCartanTrace
  simp [List.map_replicate, List.sum_replicate]

private theorem exteriorSquare_replicate_zero_trace (count : ℕ) :
    cubicCartanTrace (exteriorSquareIntegerWeights (List.replicate count 0)) = 0 := by
  induction count with
  | zero => rfl
  | succ k ih =>
      simp only [List.replicate_succ, exteriorSquareIntegerWeights]
      rw [cubicCartanTrace_append, ih, add_zero]
      have hMap : (List.replicate k (0 : ℤ)).map (fun entry => 0 + entry) = List.replicate k 0 := by
        simp [List.map_replicate]
      rw [hMap, cubicCartanTrace_replicate_const]
      norm_num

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
    simp
  have hFundCube : cubicCartanTrace (suNFundamentalCubicCartanWeights rankPlusOne) = -6 := by
    rw [hDef]
    unfold cubicCartanTrace
    simp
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
    have h1 : cubicCartanTrace ((1 + 1) :: (1 + -2) :: List.replicate (rankPlusOne - 3) (1 + 0)) =
        7 + ((rankPlusOne - 3 : ℕ) : ℤ) := by
      unfold cubicCartanTrace
      simp [List.map_cons, List.map_replicate, List.sum_replicate]
      ring
    have h2 : cubicCartanTrace ((1 + -2) :: List.replicate (rankPlusOne - 3) (1 + 0)) =
        -1 + ((rankPlusOne - 3 : ℕ) : ℤ) := by
      unfold cubicCartanTrace
      simp [List.map_cons, List.map_replicate, List.sum_replicate]
    have h3 : cubicCartanTrace (List.replicate (rankPlusOne - 3) (-2 + 0)) =
        -8 * ((rankPlusOne - 3 : ℕ) : ℤ) := by
      rw [cubicCartanTrace_replicate_const]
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
        simp only [List.map_cons, List.sum_cons, ih]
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

private theorem affine_e6_simple_roots_and_positive_negative_decomposition :
    (∀ index : Fin 7, affineE6SimpleRootDoubled index ∈ survivingDoubledE6Roots) ∧
      (∀ leftIndex rightIndex : Fin 7,
        latticeDot8 (affineE6SimpleRootDoubled leftIndex) (affineE6SimpleRootDoubled rightIndex) =
          4 * affineE6CartanMatrix leftIndex rightIndex) ∧
      (∀ root ∈ survivingDoubledE6Roots,
        (∀ index : Fin 6, 0 ≤ e6RootSimpleCoordinates root index) ∨
        (∀ index : Fin 6, e6RootSimpleCoordinates root index ≤ 0)) := by
  refine ⟨by decide, by decide, by decide⟩

private theorem direct_standard_model_surviving_roots_a2_times_a1_split :
    (∀ root ∈ allDoubledE8Roots,
      (latticeDot8 directStandardModelShiftScaledBy24 root % 48 = 0 ∧
        latticeDot8 directStandardModelWilsonLineScaledBy3 root % 6 = 0) ↔
        root ∈ directStandardModelSurvivingE8Roots) ∧
      directStandardModelSurvivingE8Roots.length = 8 ∧
      directStandardModelSurvivingE8Roots.Nodup ∧
      directStandardModelColorA2Roots.length = 6 ∧
      directStandardModelWeakA1Roots.length = 2 ∧
      (∀ root ∈ directStandardModelSurvivingE8Roots,
        root ∈ directStandardModelColorA2Roots ∨ root ∈ directStandardModelWeakA1Roots) ∧
      (∀ root ∈ directStandardModelColorA2Roots,
        root ∈ directStandardModelSurvivingE8Roots ∧
        root.coordinate3 = 0 ∧ root.coordinate4 = 0 ∧ root.coordinate5 = 0 ∧
        root.coordinate6 = 0 ∧ root.coordinate7 = 0) ∧
      (∀ root ∈ directStandardModelWeakA1Roots,
        root ∈ directStandardModelSurvivingE8Roots ∧
        root.coordinate0 = 0 ∧ root.coordinate1 = 0 ∧ root.coordinate2 = 0 ∧
        root.coordinate5 = 0 ∧ root.coordinate6 = 0 ∧ root.coordinate7 = 0) ∧
      (∀ colorRoot ∈ directStandardModelColorA2Roots, ∀ weakRoot ∈ directStandardModelWeakA1Roots,
        colorRoot ≠ weakRoot ∧ latticeDot8 colorRoot weakRoot = 0) ∧
      (∀ leftRoot ∈ directStandardModelColorA2Roots, ∀ rightRoot ∈ directStandardModelColorA2Roots,
        latticeDot8 leftRoot rightRoot = -8 ∨
        latticeDot8 leftRoot rightRoot = -4 ∨
        latticeDot8 leftRoot rightRoot = 4 ∨
        latticeDot8 leftRoot rightRoot = 8) ∧
      (∀ leftRoot ∈ directStandardModelWeakA1Roots, ∀ rightRoot ∈ directStandardModelWeakA1Roots,
        leftRoot = rightRoot ∨ latticeAdd8 leftRoot rightRoot = latticeZero8) := by
  have hMemIff :
      ∀ root ∈ allDoubledE8Roots,
        (latticeDot8 directStandardModelShiftScaledBy24 root % 48 = 0 ∧
          latticeDot8 directStandardModelWilsonLineScaledBy3 root % 6 = 0) ↔
          root ∈ directStandardModelSurvivingE8Roots := by
    intro root hMem
    unfold allDoubledE8Roots at hMem
    unfold directStandardModelSurvivingE8Roots shiftAndWilsonSurvivingE8Roots
    rw [List.mem_append, List.mem_filter, List.mem_filter]
    rw [List.mem_append] at hMem
    constructor
    · rintro ⟨hShift, hWilson⟩
      have hPredicate :
          (latticeDot8 directStandardModelShiftScaledBy24 root % 48 == 0 &&
            latticeDot8 directStandardModelWilsonLineScaledBy3 root % 6 == 0) = true := by
        simp [hShift, hWilson]
      rcases hMem with hD8 | hSpin
      · exact Or.inl ⟨hD8, hPredicate⟩
      · exact Or.inr ⟨hSpin, hPredicate⟩
    · rintro (⟨_, hPredicate⟩ | ⟨_, hPredicate⟩) <;> simpa using hPredicate
  have hExactList :
      directStandardModelSurvivingE8Roots =
        [⟨ 2, -2,  0,  0,  0, 0, 0, 0⟩, ⟨-2,  2,  0,  0,  0, 0, 0, 0⟩,
         ⟨ 2,  0, -2,  0,  0, 0, 0, 0⟩, ⟨-2,  0,  2,  0,  0, 0, 0, 0⟩,
         ⟨ 0,  2, -2,  0,  0, 0, 0, 0⟩, ⟨ 0, -2,  2,  0,  0, 0, 0, 0⟩,
         ⟨ 0,  0,  0,  2, -2, 0, 0, 0⟩, ⟨ 0,  0,  0, -2,  2, 0, 0, 0⟩] := by
    decide
  have hColorList :
      directStandardModelColorA2Roots =
        [⟨ 2, -2,  0,  0,  0, 0, 0, 0⟩, ⟨-2,  2,  0,  0,  0, 0, 0, 0⟩,
         ⟨ 2,  0, -2,  0,  0, 0, 0, 0⟩, ⟨-2,  0,  2,  0,  0, 0, 0, 0⟩,
         ⟨ 0,  2, -2,  0,  0, 0, 0, 0⟩, ⟨ 0, -2,  2,  0,  0, 0, 0, 0⟩] := by
    unfold directStandardModelColorA2Roots
    rw [hExactList]
    decide
  have hWeakList :
      directStandardModelWeakA1Roots =
        [⟨ 0,  0,  0,  2, -2, 0, 0, 0⟩, ⟨ 0,  0,  0, -2,  2, 0, 0, 0⟩] := by
    unfold directStandardModelWeakA1Roots
    rw [hExactList]
    decide
  refine ⟨hMemIff, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · rw [hExactList]; decide
  · rw [hExactList]; decide
  · rw [hColorList]; decide
  · rw [hWeakList]; decide
  · rw [hExactList, hColorList, hWeakList]; decide
  · rw [hExactList, hColorList]; decide
  · rw [hExactList, hWeakList]; decide
  · rw [hColorList, hWeakList]; decide
  · rw [hColorList]; decide
  · rw [hWeakList]; decide

private theorem e8_lattice_membership_for_roots_shifts_and_wilson_lines :
    (∀ root ∈ allDoubledE8Roots, isDoubledVectorInE8Lattice root) ∧
      isDoubledVectorInE8Lattice canonicalShiftScaledBy24 ∧
      isDoubledVectorInE8Lattice modelBHiddenShiftScaledBy24 ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 kacWitnessSU6ModelSeven) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 modelSevenHiddenWilsonLineScaledBy3) ∧
      isDoubledVectorInE8Lattice directStandardModelShiftScaledBy24 ∧
      isDoubledVectorInE8Lattice directStandardModelHiddenShiftScaledBy24 ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 directStandardModelWilsonLineScaledBy3) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 directStandardModelHiddenWilsonLineScaledBy3) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 kacWitnessSO10) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 kacWitnessSU6) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 kacWitnessSO8) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 kacWitnessSU5SU2) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 kacWitnessSU3Cubed) := by
  have hD8Lattice : ∀ root ∈ doubledD8RootList, isDoubledVectorInE8Lattice root := by
    have hBlock :
        ∀ pair ∈ pairsUpToEight, ∀ root ∈ d8RootsForPair pair,
          ((root.coordinate0 % 2 = 0 ∧ root.coordinate1 % 2 = 0 ∧
            root.coordinate2 % 2 = 0 ∧ root.coordinate3 % 2 = 0 ∧
            root.coordinate4 % 2 = 0 ∧ root.coordinate5 % 2 = 0 ∧
            root.coordinate6 % 2 = 0 ∧ root.coordinate7 % 2 = 0) ∧
            latticeCoordinateSum8 root % 4 = 0) := by
      decide
    intro root hMem
    rcases List.mem_flatMap.mp hMem with ⟨pair, hPair, hRoot⟩
    have hRes := hBlock pair hPair root hRoot
    exact ⟨Or.inl hRes.1, hRes.2⟩
  have hSign7 := signTuplesOfLength_len_nodup 7
  have hSpinLattice : ∀ root ∈ doubledSpinorRootList, isDoubledVectorInE8Lattice root := by
    intro root hMem
    unfold doubledSpinorRootList at hMem
    rw [List.mem_map] at hMem
    rcases hMem with ⟨signs, hSigns, rfl⟩
    rcases hSign7.2.2 signs hSigns with ⟨hLen, hVals⟩
    match signs, hLen with
    | [s0, s1, s2, s3, s4, s5, s6], _ =>
        have hSignOdd : ∀ x : ℤ, (x = 1 ∨ x = -1) → x % 2 = 1 := by
          rintro x (rfl | rfl) <;> decide
        have hSignProd : ∀ a b : ℤ, (a = 1 ∨ a = -1) → (b = 1 ∨ b = -1) →
            a * b = 1 ∨ a * b = -1 := by
          rintro a b (rfl | rfl) (rfl | rfl) <;> decide
        have hSignSumStep : ∀ a b : ℤ, (a = 1 ∨ a = -1) → (b = 1 ∨ b = -1) →
            ∃ factor : ℤ, a + b = 1 + a * b + 4 * factor := by
          rintro a b (rfl | rfl) (rfl | rfl)
          · exact ⟨0, by norm_num⟩
          · exact ⟨0, by norm_num⟩
          · exact ⟨0, by norm_num⟩
          · exact ⟨-1, by norm_num⟩
        have h0 := hVals s0 (by simp)
        have h1 := hVals s1 (by simp)
        have h2 := hVals s2 (by simp)
        have h3 := hVals s3 (by simp)
        have h4 := hVals s4 (by simp)
        have h5 := hVals s5 (by simp)
        have h6 := hVals s6 (by simp)
        have hp1 := hSignProd s0 s1 h0 h1
        have hp2 := hSignProd (s0 * s1) s2 hp1 h2
        have hp3 := hSignProd (s0 * s1 * s2) s3 hp2 h3
        have hp4 := hSignProd (s0 * s1 * s2 * s3) s4 hp3 h4
        have hp5 := hSignProd (s0 * s1 * s2 * s3 * s4) s5 hp4 h5
        have hp6 := hSignProd (s0 * s1 * s2 * s3 * s4 * s5) s6 hp5 h6
        rcases hSignSumStep s0 s1 h0 h1 with ⟨k1, hk1⟩
        rcases hSignSumStep (s0 * s1) s2 hp1 h2 with ⟨k2, hk2⟩
        rcases hSignSumStep (s0 * s1 * s2) s3 hp2 h3 with ⟨k3, hk3⟩
        rcases hSignSumStep (s0 * s1 * s2 * s3) s4 hp3 h4 with ⟨k4, hk4⟩
        rcases hSignSumStep (s0 * s1 * s2 * s3 * s4) s5 hp4 h5 with ⟨k5, hk5⟩
        rcases hSignSumStep (s0 * s1 * s2 * s3 * s4 * s5) s6 hp5 h6 with ⟨k6, hk6⟩
        refine ⟨Or.inr ⟨hSignOdd s0 h0, hSignOdd s1 h1, hSignOdd s2 h2, hSignOdd s3 h3,
          hSignOdd s4 h4, hSignOdd s5 h5, hSignOdd s6 h6, hSignOdd _ hp6⟩, ?_⟩
        unfold latticeCoordinateSum8
        dsimp only
        have hTotal :
            s0 + s1 + s2 + s3 + s4 + s5 + s6 + s0 * s1 * s2 * s3 * s4 * s5 * s6 =
              6 + 2 * (s0 * s1 * s2 * s3 * s4 * s5 * s6) + 4 * (k1 + k2 + k3 + k4 + k5 + k6) := by
          linarith
        rw [hTotal]
        rcases hp6 with hPos | hNeg
        · rw [hPos]; omega
        · rw [hNeg]; omega
  have hAllRoots : ∀ root ∈ allDoubledE8Roots, isDoubledVectorInE8Lattice root := by
    intro root hMem
    unfold allDoubledE8Roots at hMem
    rw [List.mem_append] at hMem
    rcases hMem with hD8 | hSpin
    · exact hD8Lattice root hD8
    · exact hSpinLattice root hSpin
  refine ⟨hAllRoots, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
    (unfold isDoubledVectorInE8Lattice; decide)

private theorem wl7_su6_and_wl9_gsm_anomaly_and_modular_invariance :
    let weights6 := suNFundamentalCubicCartanWeights 6
    let weights15Bar := conjugateIntegerWeights (exteriorSquareIntegerWeights weights6)
    let weights5 := suNFundamentalCubicCartanWeights 5
    let weights5Bar := conjugateIntegerWeights weights5
    let weights10Bar := conjugateIntegerWeights (exteriorSquareIntegerWeights weights5)
    let weights3 := suNFundamentalCubicCartanWeights 3
    let weights3Bar := conjugateIntegerWeights weights3
    (weights6.length = 6 ∧
      weights15Bar.length = 15 ∧
      suNCubicAnomalyCoefficient weights6 = 1 ∧
      suNCubicAnomalyCoefficient weights15Bar = -2 ∧
      3 * suNCubicAnomalyCoefficient weights15Bar + 6 * suNCubicAnomalyCoefficient weights6 = 0 ∧
      3 * weights15Bar.length + 6 * weights6.length = 3 * 27 ∧
      weights10Bar.length + weights5Bar.length = weights15Bar.length ∧
      weights5.length + 1 = weights6.length ∧
      suNCubicAnomalyCoefficient weights10Bar + suNCubicAnomalyCoefficient weights5Bar =
        suNCubicAnomalyCoefficient weights15Bar ∧
      suNCubicAnomalyCoefficient weights10Bar + suNCubicAnomalyCoefficient weights5 = 0 ∧
      suNCubicAnomalyCoefficient weights5 + suNCubicAnomalyCoefficient weights5Bar = 0 ∧
      3 * (weights10Bar.length + weights5.length) +
          3 * (weights5.length + weights5Bar.length) + 6 * 1 =
        3 * weights15Bar.length + 6 * weights6.length) ∧
    (suNCubicAnomalyCoefficient weights3 = 1 ∧
      suNCubicAnomalyCoefficient weights3Bar = -1 ∧
      3 * 2 * suNCubicAnomalyCoefficient weights3Bar +
        1 * 2 * suNCubicAnomalyCoefficient weights3 +
        28 * 1 * suNCubicAnomalyCoefficient weights3 +
        24 * 1 * suNCubicAnomalyCoefficient weights3Bar = 0 ∧
      (3 * 3 + 1 * 3 + 30 * 1 : ℕ) = 42 ∧
      Even (3 * 3 + 1 * 3 + 30 * 1 : ℕ)) ∧
    (((latticeDot8 canonicalShiftScaledBy24 canonicalShiftScaledBy24 +
        latticeDot8 modelBHiddenShiftScaledBy24 modelBHiddenShiftScaledBy24 - 168 = 48 * 30) ∧
      (latticeDot8 kacWitnessSU6ModelSeven kacWitnessSU6ModelSeven +
        latticeDot8 modelSevenHiddenWilsonLineScaledBy3 modelSevenHiddenWilsonLineScaledBy3 = 3 * 2) ∧
      (latticeDot8 canonicalShiftScaledBy24 kacWitnessSU6ModelSeven +
        latticeDot8 modelBHiddenShiftScaledBy24 modelSevenHiddenWilsonLineScaledBy3 = 0)) ∧
     ((latticeDot8 directStandardModelShiftScaledBy24 directStandardModelShiftScaledBy24 +
        latticeDot8 directStandardModelHiddenShiftScaledBy24
          directStandardModelHiddenShiftScaledBy24 - 168 = 48 * 2) ∧
      (latticeDot8 directStandardModelWilsonLineScaledBy3 directStandardModelWilsonLineScaledBy3 +
        latticeDot8 directStandardModelHiddenWilsonLineScaledBy3
          directStandardModelHiddenWilsonLineScaledBy3 = 3 * 2) ∧
      (latticeDot8 directStandardModelShiftScaledBy24 directStandardModelWilsonLineScaledBy3 +
        latticeDot8 directStandardModelHiddenShiftScaledBy24
          directStandardModelHiddenWilsonLineScaledBy3 = 0))) := by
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
    (2) first-principles generation of all `240` doubled `E₈` roots (each certified with squared norm
        `8` and `E₈` lattice membership) and `72` surviving `E₆` roots orthogonal to
        `V = (0⁵, 1, 4, 19) / 12`, together with direct certification that all `7` extended affine
        `E₆⁽¹⁾` simple roots lie in `survivingDoubledE6Roots`, satisfy the exact affine `E₆⁽¹⁾` Gram
        matrix `latticeDot8 α_i α_j = 4 C_{ij}` and Kac null relation, and decompose every `E₆` root
        into purely non-negative or purely non-positive simple-root coordinates, proving universally
        across all non-negative integer solutions of `n₀ + 2 n₁ + 3 n₂ + 2 n₃ + n₄ + 2 n₅ + n₆ = 3`
        that proper order-3 breaking yields surviving root count strictly in `{40, 30, 24, 22, 18}`
        (never `8` for `G_{SM}` and never `16` for Pati-Salam `G_{422}`), together with all five
        concrete `E₈` witnesses, `WL7` (`30` roots), and `WL9` direct `G_{SM}` (`8` surviving roots
        certified to split into two mutually orthogonal root sets of sizes `6` on coordinates `0..2`
        with `A₂` Gram spectrum `{-8, -4, 4, 8}` and `2` opposite roots on coordinates `3..4` for
        `A₁`),
    (3) first-principles `su(N)` Cartan derivation `A(Λ²(N)) = N - 4` for all `N ≥ 3`, exact `WL7`
        `SU(6)` cubic anomaly cancellation `3 (-2) + 6 (+1) = 0`, chiral dimension `81 = 3 × 27`,
        and `SU(6) → SU(5)` three-family branching `3 × (10̄ ⊕ 5) + 3 × (5 ⊕ 5̄) + 6 × 1`, exact
        `WL9` `SU(3)³` cubic anomaly cancellation and even `SU(2)` Witten doublet count (`42`),
        exact multiplicative modular-invariance level matching (zero remainder) for both `WL7` and
        `WL9`, and explicit `E₈` lattice membership (`12 V, 12 V', 3 W₃, 3 W'₃ ∈ Λ_{E₈}`) for `WL7`,
        `WL9`, and all five concrete Kac Wilson-line witnesses.

    Boundary disclosure: the concrete `WL7` chiral multiplicities `(3 × 15̄ + 6 × 6)` and `WL9` chiral
    multiplicities `(3 × (3̄, 2) + 1 × (3, 2) + 28 × (3, 1) + 24 × (3̄, 1) + 30 × (1, 2))` are
    imported from the companion TypeScript twisted-sector spectrum audit rather than enumerated from
    partition functions in Lean. Full Dynkin-type isomorphism classification of the five proper `E₆`
    Kac root subsystems (`SO(10)`, `SU(6)`, `SO(8)`, `SU(5) × SU(2)`, `SU(3)³`) is verified in the
    companion TypeScript laboratory. Kac's Lie-theoretic alcove-conjugacy theorem reducing arbitrary
    order-3 inner automorphisms and `E₈` Wilson lines to the `20` Kac mark-sum tuples is stipulated
    as a Lie-theoretic input. -/
theorem thm_t6_z12_wilson_line_z3_torsion_e6_kac_five_subgroups_and_su6_three_family_anomaly :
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
      unimodularLeftE6.det = -1 ∧
      unimodularRightE6.det = -1 ∧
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
    (allDoubledE8Roots.length = 240 ∧
      allDoubledE8Roots.Nodup ∧
      (∀ root ∈ allDoubledE8Roots, latticeDot8 root root = 8) ∧
      survivingDoubledE6Roots.length = 72 ∧
      (∀ root ∈ allDoubledE8Roots,
        latticeDot8 canonicalShiftScaledBy24 root % 48 = 0 ↔ root ∈ survivingDoubledE6Roots) ∧
      (∀ index : Fin 7, affineE6SimpleRootDoubled index ∈ survivingDoubledE6Roots) ∧
      (∀ leftIndex rightIndex : Fin 7,
        latticeDot8 (affineE6SimpleRootDoubled leftIndex) (affineE6SimpleRootDoubled rightIndex) =
          4 * affineE6CartanMatrix leftIndex rightIndex) ∧
      latticeAdd8 (affineE6SimpleRootDoubled 0)
        (reconstructFromE6SimpleCoordinates ![2, 3, 2, 1, 2, 1]) = latticeZero8 ∧
      (∀ root ∈ survivingDoubledE6Roots,
        reconstructFromE6SimpleCoordinates (e6RootSimpleCoordinates root) = root) ∧
      (∀ root ∈ survivingDoubledE6Roots,
        (∀ index : Fin 6, 0 ≤ e6RootSimpleCoordinates root index) ∨
        (∀ index : Fin 6, e6RootSimpleCoordinates root index ≤ 0)) ∧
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
        directStandardModelShiftScaledBy24 directStandardModelWilsonLineScaledBy3 = 8 ∧
      ((∀ root ∈ allDoubledE8Roots,
        (latticeDot8 directStandardModelShiftScaledBy24 root % 48 = 0 ∧
          latticeDot8 directStandardModelWilsonLineScaledBy3 root % 6 = 0) ↔
          root ∈ directStandardModelSurvivingE8Roots) ∧
        directStandardModelSurvivingE8Roots.length = 8 ∧
        directStandardModelSurvivingE8Roots.Nodup ∧
        directStandardModelColorA2Roots.length = 6 ∧
        directStandardModelWeakA1Roots.length = 2 ∧
        (∀ root ∈ directStandardModelSurvivingE8Roots,
          root ∈ directStandardModelColorA2Roots ∨ root ∈ directStandardModelWeakA1Roots) ∧
        (∀ root ∈ directStandardModelColorA2Roots,
          root ∈ directStandardModelSurvivingE8Roots ∧
          root.coordinate3 = 0 ∧ root.coordinate4 = 0 ∧ root.coordinate5 = 0 ∧
          root.coordinate6 = 0 ∧ root.coordinate7 = 0) ∧
        (∀ root ∈ directStandardModelWeakA1Roots,
          root ∈ directStandardModelSurvivingE8Roots ∧
          root.coordinate0 = 0 ∧ root.coordinate1 = 0 ∧ root.coordinate2 = 0 ∧
          root.coordinate5 = 0 ∧ root.coordinate6 = 0 ∧ root.coordinate7 = 0) ∧
        (∀ colorRoot ∈ directStandardModelColorA2Roots, ∀ weakRoot ∈ directStandardModelWeakA1Roots,
          colorRoot ≠ weakRoot ∧ latticeDot8 colorRoot weakRoot = 0) ∧
        (∀ leftRoot ∈ directStandardModelColorA2Roots, ∀ rightRoot ∈ directStandardModelColorA2Roots,
          latticeDot8 leftRoot rightRoot = -8 ∨
          latticeDot8 leftRoot rightRoot = -4 ∨
          latticeDot8 leftRoot rightRoot = 4 ∨
          latticeDot8 leftRoot rightRoot = 8) ∧
        (∀ leftRoot ∈ directStandardModelWeakA1Roots, ∀ rightRoot ∈ directStandardModelWeakA1Roots,
          leftRoot = rightRoot ∨ latticeAdd8 leftRoot rightRoot = latticeZero8))) ∧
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
        latticeDot8 modelBHiddenShiftScaledBy24 modelBHiddenShiftScaledBy24 - 168 = 48 * 30) ∧
      (latticeDot8 kacWitnessSU6ModelSeven kacWitnessSU6ModelSeven +
        latticeDot8 modelSevenHiddenWilsonLineScaledBy3 modelSevenHiddenWilsonLineScaledBy3 = 3 * 2) ∧
      (latticeDot8 canonicalShiftScaledBy24 kacWitnessSU6ModelSeven +
        latticeDot8 modelBHiddenShiftScaledBy24 modelSevenHiddenWilsonLineScaledBy3 = 0) ∧
      (latticeDot8 directStandardModelShiftScaledBy24 directStandardModelShiftScaledBy24 +
        latticeDot8 directStandardModelHiddenShiftScaledBy24
          directStandardModelHiddenShiftScaledBy24 - 168 = 48 * 2) ∧
      (latticeDot8 directStandardModelWilsonLineScaledBy3 directStandardModelWilsonLineScaledBy3 +
        latticeDot8 directStandardModelHiddenWilsonLineScaledBy3
          directStandardModelHiddenWilsonLineScaledBy3 = 3 * 2) ∧
      (latticeDot8 directStandardModelShiftScaledBy24 directStandardModelWilsonLineScaledBy3 +
        latticeDot8 directStandardModelHiddenShiftScaledBy24
          directStandardModelHiddenWilsonLineScaledBy3 = 0)) ∧
     ((∀ root ∈ allDoubledE8Roots, isDoubledVectorInE8Lattice root) ∧
      isDoubledVectorInE8Lattice canonicalShiftScaledBy24 ∧
      isDoubledVectorInE8Lattice modelBHiddenShiftScaledBy24 ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 kacWitnessSU6ModelSeven) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 modelSevenHiddenWilsonLineScaledBy3) ∧
      isDoubledVectorInE8Lattice directStandardModelShiftScaledBy24 ∧
      isDoubledVectorInE8Lattice directStandardModelHiddenShiftScaledBy24 ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 directStandardModelWilsonLineScaledBy3) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 directStandardModelHiddenWilsonLineScaledBy3) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 kacWitnessSO10) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 kacWitnessSU6) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 kacWitnessSO8) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 kacWitnessSU5SU2) ∧
      isDoubledVectorInE8Lattice (latticeScale8 2 kacWitnessSU3Cubed))) := by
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
  have hAffine := affine_e6_simple_roots_and_positive_negative_decomposition
  have hSplit := direct_standard_model_surviving_roots_a2_times_a1_split
  have hLattice := e8_lattice_membership_for_roots_shifts_and_wilson_lines
  have hAnom := wl7_su6_and_wl9_gsm_anomaly_and_modular_invariance
  refine ⟨⟨?_, ?_⟩, ?_, ⟨?_, ?_, ?_, hLattice⟩⟩
  · exact ⟨hCert.1.1, hCert.1.2.1, hCert.1.2.2.2.2.2.1, hCert.1.2.2.2.2.2.2.1,
      hCert.1.2.2.2.2.2.2.2, hCokF4.1, hCokF4.2.1, hCokF4.2.2.2.1⟩
  · exact ⟨hCert.2.1, hCert.2.2.1, hCert.2.2.2.1, hCert.2.2.2.2.2.2.2.1,
      hCert.2.2.2.2.2.2.2.2.1, hCert.2.2.2.2.2.2.2.2.2, hCokE6.1, hCokE6.2.1, hCokE6.2.2.2.1⟩
  · exact ⟨hKac.1, hKac.2.1, hKac.2.2.1, hKac.2.2.2.1, hKac.2.2.2.2.1,
      hAffine.1, hAffine.2.1, hKac.2.2.2.2.2.1,
      hKac.2.2.2.2.2.2.1, hAffine.2.2, hKac.2.2.2.2.2.2.2.1,
      hKac.2.2.2.2.2.2.2.2.1, hKac.2.2.2.2.2.2.2.2.2.1,
      hKac.2.2.2.2.2.2.2.2.2.2.1, hKac.2.2.2.2.2.2.2.2.2.2.2.1,
      hKac.2.2.2.2.2.2.2.2.2.2.2.2.1, hKac.2.2.2.2.2.2.2.2.2.2.2.2.2.1,
      hKac.2.2.2.2.2.2.2.2.2.2.2.2.2.2, hSplit⟩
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
