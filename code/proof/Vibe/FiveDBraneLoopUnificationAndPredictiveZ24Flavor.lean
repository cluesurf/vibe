module

public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Rat.Defs

import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Five-Dimensional Warped Orbifold Brane-Loop Unification and Predictive `ℤ/24` Flavor Bounds

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing: (1) exact rational one-loop 5D orbifold brane-log and warped Bessel KK unification invariants `I_UV` and `I_KK` across `SU(5)` `24` gauge, `5_H` scalar, bulk conformal `24_F + 5_F + 5bar_F + 3×16_i`, and `Spin(10)` `45` Pati-Salam plus `10_H` multiplets (proving exact zero differential shift for any uniform `(+,+)` `SU(5)`-complete multiplet, exact sign reversal under `(+,+) ↔ (-,+)` parity flipping, exact values `I_UV = -5/12 < 0 < 3/8 = I_KK` for `M1`, `(-17/48, 5/16)` for `M2`, `(-23/48, 7/16)` for `M3`, `(-17/48, -17/48)` for `M4`, `(3, 0)` for `M5`, and `(-5/12, 0)` for `M6`); (2) strict monotonicity, existence, uniqueness, and exact sign-flip classification of the linearized one-loop brane-loop plus warped KK unification residual `Δ_eff(r) = Δ_0 - (c_KK + c_UV * log r)` at `r_* = exp ((Δ_0 - c_KK) / c_UV)`, proving the exact `M1` exponent identity and tight certified bracket `4 < 4.52 < r_* < 4.54 < 5` (`4.52 < r_* < 4.53` at the warped brane-loop laboratory midpoint) across the `L_5 = 34` box together with unbounded-`r` obstructions for negative/zero `c_KK` (`M4`/`M6`) and the full `(+,+) ↔ (-,+)` parity-flip obstruction across `0 < r < exp(-(c_KK / c_UV))` (covering `0 < r ≤ 20`); and (3) exact `N = 18` flavor `BIC(χ², k) = χ² + k * log 18` crossover thresholds against `SM_18`, proving `dof = 18 - k ≥ 6` for `k ∈ {6, 9, 12}` vs over-parameterized `k ∈ {19, 25}`, `5/2 < log 18 < 3`, strict PDG `BIC` obstruction `BIC(χ², k) > BIC_SM` for every `k ≥ 6` and `χ² ≥ 36`, coarse `2×`-texture win for `χ² ≤ (5/2) (18 - k)`, `N_train = 10` cross-validation capacity bounds (`k_train ∈ {5, 8} < 10 < 11`), and exact vanishing of every Jarlskog quartet imaginary part on real `3 × 3` matrices contrasted with a concrete `ℤ[ζ_9]` non-vanishing witness.

Does not prove: A derivation of the bare finite ultraviolet-brane kinetic matching constant `r_i^{UV,bare}` or cutoff ratio `Λ_UV / k` from a microscopic quantum-gravity UV completion; direct gauge unification at the ultraviolet brane curvature scale `μ = k = 5.6256e17 GeV` (the effective 4D matching point `M_GUT = 3.6440e16 GeV` sits `15.44×` below `k`, leaving an `O(4.18)` coupling spread at `μ = k` unless `k` is lowered to `~3.64e16 GeV` with `L_5 ~ 31` or non-universal `O(4.2)` UV-brane shifts are added); five-dimensional proton-decay suppression from `m_1(-,+) = 8.32 TeV` `X, Y` Kaluza-Klein bosons (the quoted `τ_p = 3.72e37 yr` uses standard 4D dimension-6 exchange at `M_GUT`, so 5D proton stability relies on UV-localized first- and second-generation fermion wavefunctions `c > 1/2` and absence of flavor-mixing decay through `c(10_3) = 0`); numerical two-loop Machacek-Vaughn RK4 gauge running or Bessel KK-tower root finding and spectral-determinant summation; closure of all 18 PDG 2024 and NuFIT 6.0 flavor observables to sub-percent precision or beating `SM_18` under PDG `BIC_chi2`; or a unique topological derivation of discrete `ℤ/24` bulk-flux integers from an underlying action principle.

Headline theorems:
1. `Vibe.FiveDBraneLoopUnificationAndPredictiveZ24Flavor.thm_orbifold_su5_differential_index_and_unbroken_vanishing`
2. `Vibe.FiveDBraneLoopUnificationAndPredictiveZ24Flavor.thm_warped_brane_loop_cutoff_window_and_wrong_sign_obstruction`
3. `Vibe.FiveDBraneLoopUnificationAndPredictiveZ24Flavor.thm_z24_predictive_bic_crossover_and_real_jarlskog_vanishing`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

noncomputable section

namespace Vibe
namespace FiveDBraneLoopUnificationAndPredictiveZ24Flavor

/-! ## Section 1: Exact Rational 5D Orbifold `SU(5)` / `Spin(10)` Beta Contributions and Invariants -/

/-- Bulk 5D field spin classes audited in the warped orbifold one-loop matching calculation. -/
inductive BulkFieldSpin
  | gaugeVector
  | complexScalar
  | realScalar
  | diracFermion
  deriving DecidableEq, Repr

/-- Orbifold boundary conditions `(UV, IR)` on the warped `AdS_5` interval. -/
inductive OrbifoldBC
  | plusPlus
  | minusPlus
  | plusMinus
  | minusMinus
  deriving DecidableEq, Repr

/-- A single bulk multiplet component with exact `SU(3)_C × SU(2)_L × U(1)_Y` Dynkin indices
    `(T_1, T_2, T_3)` (GUT-normalized `k_1 = 5/3`) and orbifold boundary condition. -/
structure BulkOrbifoldComponent where
  spin : BulkFieldSpin
  dynkin1 : ℚ
  dynkin2 : ℚ
  dynkin3 : ℚ
  boundaryCondition : OrbifoldBC

/-- UV-brane parity sign (`+1` for `(+,*)`, `-1` for `(-,*)`). -/
def uvParitySign : OrbifoldBC → ℚ
  | .plusPlus => 1
  | .plusMinus => 1
  | .minusPlus => -1
  | .minusMinus => -1

/-- IR-brane parity sign (`+1` for `(*,+)`, `-1` for `(*,-)`). -/
def irParitySign : OrbifoldBC → ℚ
  | .plusPlus => 1
  | .minusPlus => 1
  | .plusMinus => -1
  | .minusMinus => -1

/-- Unit one-loop brane-localized logarithmic coefficient `b_UV(+)` per unit Dynkin index
    (Randall-Schwartz / Goldberger-Rothstein / Carena-Delgado-Ponton-Tait-Wagner):
    `-23/24` for gauge vector, `+1/12` for complex scalar, `+1/24` for real scalar,
    and `0` for conformal `c = 1/2` Dirac fermion (`b_0 - (1/2) b_KK = 2/3 - 2/3 = 0`). -/
def bulkUvUnitBeta : BulkFieldSpin → ℚ
  | .gaugeVector => -(23 / 24 : ℚ)
  | .complexScalar => (1 / 12 : ℚ)
  | .realScalar => (1 / 24 : ℚ)
  | .diracFermion => 0

/-- Unit Kaluza-Klein tower beta coefficient `b_KK` per unit Dynkin index:
    `-7/2` for gauge vector, `+1/3` for complex scalar, `+1/6` for real scalar,
    and `+4/3` for Dirac fermion. -/
def bulkKkUnitBeta : BulkFieldSpin → ℚ
  | .gaugeVector => -(7 / 2 : ℚ)
  | .complexScalar => (1 / 3 : ℚ)
  | .realScalar => (1 / 6 : ℚ)
  | .diracFermion => (4 / 3 : ℚ)

/-- Total one-loop brane-log coefficient vector `b_UV + b_IR` for one bulk component.
    For `(+,+)`, `uvParitySign + irParitySign = 2`, giving `2 * b_UV(+) * T_i`;
    for `(-,+)`, `uvParitySign + irParitySign = 0`, giving `(0, 0, 0)`. -/
def componentTotalBraneLog (c : BulkOrbifoldComponent) : ℚ × ℚ × ℚ :=
  let factor := (uvParitySign c.boundaryCondition + irParitySign c.boundaryCondition) *
    bulkUvUnitBeta c.spin
  (factor * c.dynkin1, factor * c.dynkin2, factor * c.dynkin3)

/-- Exact warped Bessel KK-tower differential coefficient `-(1/2) b_KK T_i` for `(+,+)`
    relative to `(-,+)` (`0` for non-`(+,+)` boundary conditions). -/
def componentWarpedKkCoeff (c : BulkOrbifoldComponent) : ℚ × ℚ × ℚ :=
  let factor :=
    match c.boundaryCondition with
    | .plusPlus => -(1 / 2 : ℚ) * bulkKkUnitBeta c.spin
    | _ => 0
  (factor * c.dynkin1, factor * c.dynkin2, factor * c.dynkin3)

/-- Componentwise sum of rational gauge triples. -/
def sumTriples : List (ℚ × ℚ × ℚ) → ℚ × ℚ × ℚ
  | [] => (0, 0, 0)
  | (a, b, c) :: rest =>
    let (r1, r2, r3) := sumTriples rest
    (a + r1, b + r2, c + r3)

/-- Subtract the universal `SU(5)`-singlet mean `(v_1 + v_2 + v_3) / 3` to obtain the
    traceless differential threshold vector. -/
def makeTracelessQ (v : ℚ × ℚ × ℚ) : ℚ × ℚ × ℚ :=
  let mean := (v.1 + v.2.1 + v.2.2) / 3
  (v.1 - mean, v.2.1 - mean, v.2.2 - mean)

/-- Exact unification invariant projection `I(v) = v_2 - (5/12) v_1 - (7/12) v_3`
    orthogonal to `(1, 1, 1)` and to the above-`M_KK` one-loop split-adjoint slope vector
    `(4.6, -1.0, -5.0)`. -/
def unificationInvariantQ (v : ℚ × ℚ × ℚ) : ℚ :=
  v.2.1 - (5 / 12 : ℚ) * v.1 - (7 / 12 : ℚ) * v.2.2

/-- Traceless differential UV-brane orbifold beta vector of a bulk multiplet list. -/
def modelDiffUvBeta (components : List BulkOrbifoldComponent) : ℚ × ℚ × ℚ :=
  makeTracelessQ (sumTriples (components.map componentTotalBraneLog))

/-- Traceless differential warped Bessel KK coefficient vector of a bulk multiplet list
    (`(0, 0, 0)` when `includeWarpedKk = false`). -/
def modelDiffKkCoeff (includeWarpedKk : Bool) (components : List BulkOrbifoldComponent) :
    ℚ × ℚ × ℚ :=
  if includeWarpedKk then
    makeTracelessQ (sumTriples (components.map componentWarpedKkCoeff))
  else
    (0, 0, 0)

/-- Exact rational UV-brane unification invariant `I_UV` of a bulk orbifold model. -/
def modelUvInvariant (components : List BulkOrbifoldComponent) : ℚ :=
  unificationInvariantQ (modelDiffUvBeta components)

/-- Exact rational warped Bessel KK unification invariant `I_KK` of a bulk orbifold model. -/
def modelKkInvariant (includeWarpedKk : Bool) (components : List BulkOrbifoldComponent) : ℚ :=
  unificationInvariantQ (modelDiffKkCoeff includeWarpedKk components)

/-- Bulk `SU(5)` `24` SM gauge component `(0, 2, 3)`. -/
def compGauge24Sm (bc : OrbifoldBC) : BulkOrbifoldComponent :=
  ⟨.gaugeVector, 0, 2, 3, bc⟩

/-- Bulk `SU(5)` `24` broken `X, Y` gauge coset component `(5, 3, 2)`. -/
def compGauge24Xy (bc : OrbifoldBC) : BulkOrbifoldComponent :=
  ⟨.gaugeVector, 5, 3, 2, bc⟩

/-- Bulk `5_H` Higgs doublet component `(3/10, 1/2, 0)`. -/
def compHiggs5Doublet (bc : OrbifoldBC) : BulkOrbifoldComponent :=
  ⟨.complexScalar, 3 / 10, 1 / 2, 0, bc⟩

/-- Bulk `5_H` color-triplet Higgs component `(1/5, 0, 1/2)`. -/
def compHiggs5Triplet (bc : OrbifoldBC) : BulkOrbifoldComponent :=
  ⟨.complexScalar, 1 / 5, 0, 1 / 2, bc⟩

/-- Bulk conformal `24_F` SM fermion component `(0, 2, 3)`. -/
def compFermion24Sm (bc : OrbifoldBC) : BulkOrbifoldComponent :=
  ⟨.diracFermion, 0, 2, 3, bc⟩

/-- Bulk conformal `24_F` coset fermion component `(5, 3, 2)`. -/
def compFermion24Xy (bc : OrbifoldBC) : BulkOrbifoldComponent :=
  ⟨.diracFermion, 5, 3, 2, bc⟩

/-- Bulk conformal `5_F + 5bar_F` doublet component `(3/5, 1, 0)`. -/
def compFermion5Doublet (bc : OrbifoldBC) : BulkOrbifoldComponent :=
  ⟨.diracFermion, 3 / 5, 1, 0, bc⟩

/-- Bulk conformal `5_F + 5bar_F` triplet component `(2/5, 0, 1)`. -/
def compFermion5Triplet (bc : OrbifoldBC) : BulkOrbifoldComponent :=
  ⟨.diracFermion, 2 / 5, 0, 1, bc⟩

/-- Three complete `Spin(10)` `16_i` matter generations `(6, 6, 6)`. -/
def compMatter3x16 (bc : OrbifoldBC) : BulkOrbifoldComponent :=
  ⟨.diracFermion, 6, 6, 6, bc⟩

/-- Bulk `Spin(10)` `45` Pati-Salam UV-even subgroup `(14/5, 2, 4)`. -/
def compSpin10PsPlus (bc : OrbifoldBC) : BulkOrbifoldComponent :=
  ⟨.gaugeVector, 14 / 5, 2, 4, bc⟩

/-- Bulk `Spin(10)` `45` Pati-Salam UV-odd coset `(26/5, 6, 4)`. -/
def compSpin10PsMinus (bc : OrbifoldBC) : BulkOrbifoldComponent :=
  ⟨.gaugeVector, 26 / 5, 6, 4, bc⟩

/-- Bulk `Spin(10)` `10_H` doublet pair `(3/5, 1, 0)`. -/
def compSpin10HiggsDoublets (bc : OrbifoldBC) : BulkOrbifoldComponent :=
  ⟨.complexScalar, 3 / 5, 1, 0, bc⟩

/-- Bulk `Spin(10)` `10_H` triplet pair `(2/5, 0, 1)`. -/
def compSpin10HiggsTriplets (bc : OrbifoldBC) : BulkOrbifoldComponent :=
  ⟨.complexScalar, 2 / 5, 0, 1, bc⟩

/-- Model `M1`: Bulk `SU(5)` `24` gauge + `1× 5_H` (`SM, H_2 = (+,+)`, `X,Y, H_3 = (-,+)`). -/
def modelM1Components : List BulkOrbifoldComponent :=
  [compGauge24Sm .plusPlus, compGauge24Xy .minusPlus,
   compHiggs5Doublet .plusPlus, compHiggs5Triplet .minusPlus]

/-- Model `M2`: Bulk `SU(5)` `24` gauge + `2× 5_H`. -/
def modelM2Components : List BulkOrbifoldComponent :=
  [compGauge24Sm .plusPlus, compGauge24Xy .minusPlus,
   compHiggs5Doublet .plusPlus, compHiggs5Triplet .minusPlus,
   compHiggs5Doublet .plusPlus, compHiggs5Triplet .minusPlus]

/-- Model `M3`: Bulk `SU(5)` `24` gauge only (IR-localized Higgs). -/
def modelM3Components : List BulkOrbifoldComponent :=
  [compGauge24Sm .plusPlus, compGauge24Xy .minusPlus]

/-- Bulk `5_H` scalar multiplet alone (`H_2 = (+,+)`, `H_3 = (-,+)`). -/
def modelHiggs5OnlyComponents : List BulkOrbifoldComponent :=
  [compHiggs5Doublet .plusPlus, compHiggs5Triplet .minusPlus]

/-- Model `M4`: Full bulk `24` + `2× 5_H` + `24_F` + `5_F + 5bar_F` + `3× 16_i` at `c = 1/2`. -/
def modelM4Components : List BulkOrbifoldComponent :=
  [compGauge24Sm .plusPlus, compGauge24Xy .minusPlus,
   compHiggs5Doublet .plusPlus, compHiggs5Triplet .minusPlus,
   compHiggs5Doublet .plusPlus, compHiggs5Triplet .minusPlus,
   compFermion24Sm .plusPlus, compFermion24Xy .minusPlus,
   compFermion5Doublet .plusPlus, compFermion5Triplet .minusPlus,
   compMatter3x16 .plusPlus]

/-- Model `M5`: Bulk `Spin(10)` `45` (UV Pati-Salam) + `10_H` (pure UV-brane log counterterm). -/
def modelM5Components : List BulkOrbifoldComponent :=
  [compSpin10PsPlus .plusPlus, compSpin10PsMinus .minusPlus,
   compSpin10HiggsDoublets .plusPlus, compSpin10HiggsTriplets .minusPlus]

/-- Negative Control A1: Unbroken `SU(5)` `(+,+)` everywhere on `24` gauge + `5_H`. -/
def unbrokenSu5Components : List BulkOrbifoldComponent :=
  [compGauge24Sm .plusPlus, compGauge24Xy .plusPlus,
   compHiggs5Doublet .plusPlus, compHiggs5Triplet .plusPlus]

/-- Unbroken `Spin(10)` `(+,+)` everywhere on `45` gauge + `10_H`. -/
def unbrokenSpin10Components : List BulkOrbifoldComponent :=
  [compSpin10PsPlus .plusPlus, compSpin10PsMinus .plusPlus,
   compSpin10HiggsDoublets .plusPlus, compSpin10HiggsTriplets .plusPlus]

/-- Negative Control A2: Wrong-sign orbifold parity on bulk `24` gauge (`SM = (-,+)`, `X,Y = (+,+)`). -/
def wrongSignGauge24Components : List BulkOrbifoldComponent :=
  [compGauge24Sm .minusPlus, compGauge24Xy .plusPlus]

/-- Wrong-sign orbifold parity on `M1` (`SM, H_2 = (-,+)`, `X,Y, H_3 = (+,+)`). -/
def wrongSignM1Components : List BulkOrbifoldComponent :=
  [compGauge24Sm .minusPlus, compGauge24Xy .plusPlus,
   compHiggs5Doublet .minusPlus, compHiggs5Triplet .plusPlus]

private lemma unificationInvariantQ_makeTracelessQ (v : ℚ × ℚ × ℚ) :
    unificationInvariantQ (makeTracelessQ v) = unificationInvariantQ v := by
  unfold unificationInvariantQ makeTracelessQ
  ring

private lemma uniform_triple_zero_differential (b₁ b₂ b₃ : ℚ) (h12 : b₁ = b₂) (h23 : b₂ = b₃) :
    makeTracelessQ (b₁, b₂, b₃) = (0, 0, 0) ∧ unificationInvariantQ (b₁, b₂, b₃) = 0 := by
  subst h12
  subst h23
  unfold makeTracelessQ unificationInvariantQ
  constructor
  · apply Prod.ext
    · ring
    · apply Prod.ext <;> ring
  · ring

private lemma complete_multiplet_uniform_plusPlus_vanishes
    (s : BulkFieldSpin) (t₁ t₂ t₃ u₁ u₂ u₃ : ℚ)
    (h12 : t₁ + u₁ = t₂ + u₂) (h23 : t₂ + u₂ = t₃ + u₃) :
    let cs : List BulkOrbifoldComponent :=
      [⟨s, t₁, t₂, t₃, .plusPlus⟩, ⟨s, u₁, u₂, u₃, .plusPlus⟩]
    modelDiffUvBeta cs = (0, 0, 0) ∧
    modelDiffKkCoeff true cs = (0, 0, 0) ∧
    modelUvInvariant cs = 0 ∧
    modelKkInvariant true cs = 0 := by
  simp only [modelDiffUvBeta, modelDiffKkCoeff, modelUvInvariant, modelKkInvariant,
    List.map, sumTriples, componentTotalBraneLog, componentWarpedKkCoeff,
    uvParitySign, irParitySign, ite_true]
  have hUvEq12 :
      (1 + 1) * bulkUvUnitBeta s * t₁ + ((1 + 1) * bulkUvUnitBeta s * u₁ + 0) =
      (1 + 1) * bulkUvUnitBeta s * t₂ + ((1 + 1) * bulkUvUnitBeta s * u₂ + 0) := by
    linear_combination (2 * bulkUvUnitBeta s) * h12
  have hUvEq23 :
      (1 + 1) * bulkUvUnitBeta s * t₂ + ((1 + 1) * bulkUvUnitBeta s * u₂ + 0) =
      (1 + 1) * bulkUvUnitBeta s * t₃ + ((1 + 1) * bulkUvUnitBeta s * u₃ + 0) := by
    linear_combination (2 * bulkUvUnitBeta s) * h23
  have hKkEq12 :
      -(1 / 2 : ℚ) * bulkKkUnitBeta s * t₁ + (-(1 / 2 : ℚ) * bulkKkUnitBeta s * u₁ + 0) =
      -(1 / 2 : ℚ) * bulkKkUnitBeta s * t₂ + (-(1 / 2 : ℚ) * bulkKkUnitBeta s * u₂ + 0) := by
    linear_combination (-(1 / 2 : ℚ) * bulkKkUnitBeta s) * h12
  have hKkEq23 :
      -(1 / 2 : ℚ) * bulkKkUnitBeta s * t₂ + (-(1 / 2 : ℚ) * bulkKkUnitBeta s * u₂ + 0) =
      -(1 / 2 : ℚ) * bulkKkUnitBeta s * t₃ + (-(1 / 2 : ℚ) * bulkKkUnitBeta s * u₃ + 0) := by
    linear_combination (-(1 / 2 : ℚ) * bulkKkUnitBeta s) * h23
  have hUv := uniform_triple_zero_differential _ _ _ hUvEq12 hUvEq23
  have hKk := uniform_triple_zero_differential _ _ _ hKkEq12 hKkEq23
  refine ⟨hUv.1, hKk.1, ?_, ?_⟩
  · rw [unificationInvariantQ_makeTracelessQ]
    exact hUv.2
  · rw [unificationInvariantQ_makeTracelessQ]
    exact hKk.2

private lemma complete_multiplet_parity_flip_negates_invariants
    (s : BulkFieldSpin) (t₁ t₂ t₃ u₁ u₂ u₃ : ℚ)
    (h12 : t₁ + u₁ = t₂ + u₂) (h23 : t₂ + u₂ = t₃ + u₃) :
    let csNormal : List BulkOrbifoldComponent :=
      [⟨s, t₁, t₂, t₃, .plusPlus⟩, ⟨s, u₁, u₂, u₃, .minusPlus⟩]
    let csFlipped : List BulkOrbifoldComponent :=
      [⟨s, t₁, t₂, t₃, .minusPlus⟩, ⟨s, u₁, u₂, u₃, .plusPlus⟩]
    modelUvInvariant csFlipped = -modelUvInvariant csNormal ∧
    modelKkInvariant true csFlipped = -modelKkInvariant true csNormal := by
  simp only [modelUvInvariant, modelKkInvariant, modelDiffUvBeta, modelDiffKkCoeff,
    List.map, sumTriples, componentTotalBraneLog, componentWarpedKkCoeff,
    uvParitySign, irParitySign, ite_true]
  rw [unificationInvariantQ_makeTracelessQ, unificationInvariantQ_makeTracelessQ,
    unificationInvariantQ_makeTracelessQ, unificationInvariantQ_makeTracelessQ]
  unfold unificationInvariantQ
  constructor
  · linear_combination
      (-(5 / 6 : ℚ) * bulkUvUnitBeta s) * h12 + ((7 / 6 : ℚ) * bulkUvUnitBeta s) * h23
  · linear_combination
      ((5 / 24 : ℚ) * bulkKkUnitBeta s) * h12 + (-(7 / 24 : ℚ) * bulkKkUnitBeta s) * h23

private lemma orbifold_concrete_model_invariants :
    (modelDiffUvBeta unbrokenSu5Components = (0, 0, 0) ∧
      modelDiffKkCoeff true unbrokenSu5Components = (0, 0, 0) ∧
      modelUvInvariant unbrokenSu5Components = 0 ∧
      modelKkInvariant true unbrokenSu5Components = 0) ∧
    (modelDiffUvBeta unbrokenSpin10Components = (0, 0, 0) ∧
      modelDiffKkCoeff true unbrokenSpin10Components = (0, 0, 0) ∧
      modelUvInvariant unbrokenSpin10Components = 0 ∧
      modelKkInvariant true unbrokenSpin10Components = 0) ∧
    (modelUvInvariant modelM1Components = -(5 / 12 : ℚ) ∧
      modelKkInvariant true modelM1Components = (3 / 8 : ℚ) ∧
      modelUvInvariant modelM1Components < 0 ∧
      0 < modelKkInvariant true modelM1Components) ∧
    (modelUvInvariant modelM2Components = -(17 / 48 : ℚ) ∧
      modelKkInvariant true modelM2Components = (5 / 16 : ℚ) ∧
      modelUvInvariant modelM2Components < 0 ∧
      0 < modelKkInvariant true modelM2Components) ∧
    (modelUvInvariant modelM3Components = -(23 / 48 : ℚ) ∧
      modelKkInvariant true modelM3Components = (7 / 16 : ℚ) ∧
      modelDiffUvBeta modelM3Components = (115 / 36, -(23 / 36), -(23 / 9)) ∧
      modelDiffUvBeta modelHiggs5OnlyComponents = (1 / 180, 7 / 180, -(2 / 45)) ∧
      modelUvInvariant modelM3Components < 0 ∧
      0 < modelKkInvariant true modelM3Components) ∧
    (modelUvInvariant modelM4Components = -(17 / 48 : ℚ) ∧
      modelKkInvariant true modelM4Components = -(17 / 48 : ℚ) ∧
      modelUvInvariant modelM4Components < 0 ∧
      modelKkInvariant true modelM4Components < 0) ∧
    (modelUvInvariant modelM5Components = 3 ∧
      modelKkInvariant false modelM5Components = 0) ∧
    (modelUvInvariant modelM1Components = -(5 / 12 : ℚ) ∧
      modelKkInvariant false modelM1Components = 0) ∧
    (modelUvInvariant wrongSignGauge24Components = (23 / 48 : ℚ) ∧
      modelKkInvariant true wrongSignGauge24Components = -(7 / 16 : ℚ) ∧
      modelUvInvariant wrongSignM1Components = (5 / 12 : ℚ) ∧
      modelKkInvariant true wrongSignM1Components = -(3 / 8 : ℚ)) := by
  dsimp only [modelDiffUvBeta, modelDiffKkCoeff, modelUvInvariant, modelKkInvariant,
    unbrokenSu5Components, unbrokenSpin10Components,
    modelM1Components, modelM2Components, modelM3Components, modelHiggs5OnlyComponents,
    modelM4Components, modelM5Components,
    wrongSignGauge24Components, wrongSignM1Components,
    compGauge24Sm, compGauge24Xy, compHiggs5Doublet, compHiggs5Triplet,
    compFermion24Sm, compFermion24Xy, compFermion5Doublet, compFermion5Triplet,
    compMatter3x16, compSpin10PsPlus, compSpin10PsMinus,
    compSpin10HiggsDoublets, compSpin10HiggsTriplets,
    List.map, sumTriples, componentTotalBraneLog, componentWarpedKkCoeff,
    uvParitySign, irParitySign, bulkUvUnitBeta, bulkKkUnitBeta,
    makeTracelessQ, unificationInvariantQ]
  norm_num

/-- **Headline Theorem 1 (Exact Rational 5D Orbifold `SU(5)`/`Spin(10)` Differential Invariants
    and Unbroken-Multiplet Vanishing):**
    The unification invariant `I(v) = v_2 - (5/12) v_1 - (7/12) v_3` is invariant under
    traceless projection and vanishes identically on every uniform vector `b_1 = b_2 = b_3`.
    Consequently, ANY `SU(5)`-complete bulk multiplet assigned uniform `(+,+)` boundary
    conditions yields exact zero differential UV-brane and warped-KK shifts (verified both
    universally and concretely on unbroken `SU(5)` `24 + 5_H` and `Spin(10)` `45 + 10_H`),
    while swapping `(+,+) ↔ (-,+)` negates both `I_UV` and `I_KK` identically. On the concrete
    orbifold models of the warped brane-loop laboratory, `M1` (`24` gauge + `5_H`) yields exact `I_UV = -5/12 < 0 < 3/8 = I_KK`
    (proving exact sign opposition between pure UV-brane log and warped Bessel KK splitting),
    `M2` yields `(-17/48, 5/16)`, `M3` (`24` gauge only) yields `(-23/48, 7/16)` with exact
    traceless `Δb_UV = (115/36, -23/36, -23/9)` (and `5_H` alone `(1/180, 7/180, -2/45)`),
    bulk-conformal `M4` flips `I_KK` negative (`-17/48, -17/48`), `Spin(10)` Pati-Salam `M5`
    yields `(3, 0)`, diagnostic `M6` yields `(-5/12, 0)`, and wrong-sign parities yield exact
    negated invariants `(+23/48, -7/16)` (`24` gauge) and `(+5/12, -3/8)` (`M1`). -/
theorem thm_orbifold_su5_differential_index_and_unbroken_vanishing :
    (∀ v : ℚ × ℚ × ℚ, unificationInvariantQ (makeTracelessQ v) = unificationInvariantQ v) ∧
    (∀ b₁ b₂ b₃ : ℚ, b₁ = b₂ → b₂ = b₃ →
      makeTracelessQ (b₁, b₂, b₃) = (0, 0, 0) ∧ unificationInvariantQ (b₁, b₂, b₃) = 0) ∧
    (∀ (s : BulkFieldSpin) (t₁ t₂ t₃ u₁ u₂ u₃ : ℚ),
      t₁ + u₁ = t₂ + u₂ → t₂ + u₂ = t₃ + u₃ →
      let cs : List BulkOrbifoldComponent :=
        [⟨s, t₁, t₂, t₃, .plusPlus⟩, ⟨s, u₁, u₂, u₃, .plusPlus⟩]
      modelDiffUvBeta cs = (0, 0, 0) ∧
      modelDiffKkCoeff true cs = (0, 0, 0) ∧
      modelUvInvariant cs = 0 ∧
      modelKkInvariant true cs = 0) ∧
    (∀ (s : BulkFieldSpin) (t₁ t₂ t₃ u₁ u₂ u₃ : ℚ),
      t₁ + u₁ = t₂ + u₂ → t₂ + u₂ = t₃ + u₃ →
      let csNormal : List BulkOrbifoldComponent :=
        [⟨s, t₁, t₂, t₃, .plusPlus⟩, ⟨s, u₁, u₂, u₃, .minusPlus⟩]
      let csFlipped : List BulkOrbifoldComponent :=
        [⟨s, t₁, t₂, t₃, .minusPlus⟩, ⟨s, u₁, u₂, u₃, .plusPlus⟩]
      modelUvInvariant csFlipped = -modelUvInvariant csNormal ∧
      modelKkInvariant true csFlipped = -modelKkInvariant true csNormal) ∧
    ((modelDiffUvBeta unbrokenSu5Components = (0, 0, 0) ∧
        modelDiffKkCoeff true unbrokenSu5Components = (0, 0, 0) ∧
        modelUvInvariant unbrokenSu5Components = 0 ∧
        modelKkInvariant true unbrokenSu5Components = 0) ∧
      (modelDiffUvBeta unbrokenSpin10Components = (0, 0, 0) ∧
        modelDiffKkCoeff true unbrokenSpin10Components = (0, 0, 0) ∧
        modelUvInvariant unbrokenSpin10Components = 0 ∧
        modelKkInvariant true unbrokenSpin10Components = 0) ∧
      (modelUvInvariant modelM1Components = -(5 / 12 : ℚ) ∧
        modelKkInvariant true modelM1Components = (3 / 8 : ℚ) ∧
        modelUvInvariant modelM1Components < 0 ∧
        0 < modelKkInvariant true modelM1Components) ∧
      (modelUvInvariant modelM2Components = -(17 / 48 : ℚ) ∧
        modelKkInvariant true modelM2Components = (5 / 16 : ℚ) ∧
        modelUvInvariant modelM2Components < 0 ∧
        0 < modelKkInvariant true modelM2Components) ∧
      (modelUvInvariant modelM3Components = -(23 / 48 : ℚ) ∧
        modelKkInvariant true modelM3Components = (7 / 16 : ℚ) ∧
        modelDiffUvBeta modelM3Components = (115 / 36, -(23 / 36), -(23 / 9)) ∧
        modelDiffUvBeta modelHiggs5OnlyComponents = (1 / 180, 7 / 180, -(2 / 45)) ∧
        modelUvInvariant modelM3Components < 0 ∧
        0 < modelKkInvariant true modelM3Components) ∧
      (modelUvInvariant modelM4Components = -(17 / 48 : ℚ) ∧
        modelKkInvariant true modelM4Components = -(17 / 48 : ℚ) ∧
        modelUvInvariant modelM4Components < 0 ∧
        modelKkInvariant true modelM4Components < 0) ∧
      (modelUvInvariant modelM5Components = 3 ∧
        modelKkInvariant false modelM5Components = 0) ∧
      (modelUvInvariant modelM1Components = -(5 / 12 : ℚ) ∧
        modelKkInvariant false modelM1Components = 0) ∧
      (modelUvInvariant wrongSignGauge24Components = (23 / 48 : ℚ) ∧
        modelKkInvariant true wrongSignGauge24Components = -(7 / 16 : ℚ) ∧
        modelUvInvariant wrongSignM1Components = (5 / 12 : ℚ) ∧
        modelKkInvariant true wrongSignM1Components = -(3 / 8 : ℚ))) := by
  exact ⟨unificationInvariantQ_makeTracelessQ,
    uniform_triple_zero_differential,
    complete_multiplet_uniform_plusPlus_vanishes,
    complete_multiplet_parity_flip_negates_invariants,
    orbifold_concrete_model_invariants⟩

/-! ## Section 2: Linearized One-Loop Brane-Loop Cutoff Window and Wrong-Sign Obstruction -/

/-- Linearized one-loop brane-loop plus warped Bessel KK unification invariant residual
    `Δ_eff(r) = Δ_0 - (c_KK + c_UV * log r)` as a function of `r = Λ_UV / k > 0`.
    Matches the warped brane-loop laboratory sign convention: `c_KK = (I_KK / (2 π)) * L_warp` (`> 0` for `M1`) and
    `c_UV = I_UV / (2 π)` (`< 0` for `M1`, since `I_UV = -5/12`). -/
def linearizedUnifResidual (Δ_0 c_KK c_UV r : ℝ) : ℝ :=
  Δ_0 - (c_KK + c_UV * Real.log r)

/-- Exact closed-form closure cutoff ratio `r_* = exp ((Δ_0 - c_KK) / c_UV)` where
    `linearizedUnifResidual Δ_0 c_KK c_UV r_* = 0`. -/
def closureCutoffRatio (Δ_0 c_KK c_UV : ℝ) : ℝ :=
  Real.exp ((Δ_0 - c_KK) / c_UV)

/-- Full orbifold parity-flipped residual `(+,+) ↔ (-,+)` negating both `c_KK` and `c_UV`,
    matching wrong-sign parity Control A2 (`Δ_wrong(r) = Δ_0 + c_KK + c_UV * log r`). -/
def parityFlippedUnifResidual (Δ_0 c_KK c_UV r : ℝ) : ℝ :=
  linearizedUnifResidual Δ_0 (-c_KK) (-c_UV) r

/-- Exact Model `M1` warped Bessel KK shift coefficient `c_KK(M1, L_warp) = (I_KK(M1) / (2 π)) * L_warp`,
    directly bridged to Section 1's `modelKkInvariant true modelM1Components = 3/8`. -/
def m1WarpedKkCoeff (L_warp : ℝ) : ℝ :=
  ((modelKkInvariant true modelM1Components : ℚ) : ℝ) / (2 * Real.pi) * L_warp

/-- Exact Model `M1` UV-brane logarithmic slope `c_UV(M1) = I_UV(M1) / (2 π)`,
    directly bridged to Section 1's `modelUvInvariant modelM1Components = -5/12`. -/
def m1UvLogCoeff : ℝ :=
  ((modelUvInvariant modelM1Components : ℚ) : ℝ) / (2 * Real.pi)

private lemma exp_three_halves_bracket :
    (44816 / 10000 : ℝ) < Real.exp (3 / 2 : ℝ) ∧ Real.exp (3 / 2 : ℝ) < (44817 / 10000 : ℝ) := by
  have hELo : (2.7182818283 : ℝ) < Real.exp 1 := Real.exp_one_gt_d9
  have hEHi : Real.exp 1 < (2.7182818286 : ℝ) := Real.exp_one_lt_d9
  have hSqEq : (Real.exp (3 / 2 : ℝ)) ^ 2 = (Real.exp 1) ^ 3 := by
    rw [sq, ← Real.exp_add, ← Real.exp_nat_mul]
    congr 1
    norm_num
  have hPos : 0 < Real.exp (3 / 2 : ℝ) := Real.exp_pos _
  have hPow3Lo : (2.7182818283 : ℝ) ^ 3 < (Real.exp 1) ^ 3 :=
    pow_lt_pow_left₀ hELo (by norm_num) (by norm_num)
  have hPow3Hi : (Real.exp 1) ^ 3 < (2.7182818286 : ℝ) ^ 3 :=
    pow_lt_pow_left₀ hEHi (Real.exp_pos 1).le (by norm_num)
  have hLoSq : (44816 / 10000 : ℝ) ^ 2 < (Real.exp (3 / 2 : ℝ)) ^ 2 := by
    rw [hSqEq]
    have hNum : (44816 / 10000 : ℝ) ^ 2 < (2.7182818283 : ℝ) ^ 3 := by norm_num
    linarith
  have hHiSq : (Real.exp (3 / 2 : ℝ)) ^ 2 < (44817 / 10000 : ℝ) ^ 2 := by
    rw [hSqEq]
    have hNum : (2.7182818286 : ℝ) ^ 3 < (44817 / 10000 : ℝ) ^ 2 := by norm_num
    linarith
  constructor
  · nlinarith
  · nlinarith

private lemma exp_three_gt_twenty : (20 : ℝ) < Real.exp 3 := by
  have hELo : (2.7182818283 : ℝ) < Real.exp 1 := Real.exp_one_gt_d9
  have hExp3 : Real.exp 3 = (Real.exp 1) ^ 3 := by
    rw [← Real.exp_nat_mul]
    congr 1
    norm_num
  have hPow3 : (2.7182818283 : ℝ) ^ 3 < (Real.exp 1) ^ 3 :=
    pow_lt_pow_left₀ hELo (by norm_num) (by norm_num)
  have hNum : (20 : ℝ) < (2.7182818283 : ℝ) ^ 3 := by norm_num
  linarith

private lemma exp_upper_of_small (δ : ℝ) (hLt : δ < 1) :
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

private lemma linearizedUnifResidual_monotone_and_unique_root :
    (∀ Δ_0 c_KK c_UV r₁ r₂ : ℝ,
      c_UV < 0 → 0 < r₁ → r₁ < r₂ →
      linearizedUnifResidual Δ_0 c_KK c_UV r₁ < linearizedUnifResidual Δ_0 c_KK c_UV r₂) ∧
    (∀ Δ_0 c_KK c_UV : ℝ,
      c_UV < 0 →
      0 < closureCutoffRatio Δ_0 c_KK c_UV ∧
      linearizedUnifResidual Δ_0 c_KK c_UV (closureCutoffRatio Δ_0 c_KK c_UV) = 0 ∧
      (∀ r : ℝ, 0 < r →
        (linearizedUnifResidual Δ_0 c_KK c_UV r = 0 ↔ r = closureCutoffRatio Δ_0 c_KK c_UV)) ∧
      (∀ r : ℝ, 0 < r →
        (r < closureCutoffRatio Δ_0 c_KK c_UV ↔ linearizedUnifResidual Δ_0 c_KK c_UV r < 0)) ∧
      (∀ r : ℝ, 0 < r →
        (closureCutoffRatio Δ_0 c_KK c_UV < r ↔ 0 < linearizedUnifResidual Δ_0 c_KK c_UV r))) ∧
    (∀ Δ_0 c_KK c_UV : ℝ,
      0 < Δ_0 → Δ_0 < c_KK → c_UV < 0 →
      1 < closureCutoffRatio Δ_0 c_KK c_UV) := by
  have hMono :
      ∀ Δ_0 c_KK c_UV r₁ r₂ : ℝ,
        c_UV < 0 → 0 < r₁ → r₁ < r₂ →
        linearizedUnifResidual Δ_0 c_KK c_UV r₁ < linearizedUnifResidual Δ_0 c_KK c_UV r₂ := by
    intro Δ_0 c_KK c_UV r₁ r₂ hUv hr₁ hLt
    unfold linearizedUnifResidual
    have hLogLt : Real.log r₁ < Real.log r₂ := Real.log_lt_log hr₁ hLt
    have hMulLt : c_UV * Real.log r₂ < c_UV * Real.log r₁ :=
      mul_lt_mul_of_neg_left hLogLt hUv
    linarith
  refine ⟨hMono, ?_, ?_⟩
  · intro Δ_0 c_KK c_UV hUv
    have hPosStar : 0 < closureCutoffRatio Δ_0 c_KK c_UV := Real.exp_pos _
    have hUvNe : c_UV ≠ 0 := ne_of_lt hUv
    have hZero : linearizedUnifResidual Δ_0 c_KK c_UV (closureCutoffRatio Δ_0 c_KK c_UV) = 0 := by
      unfold linearizedUnifResidual closureCutoffRatio
      rw [Real.log_exp, mul_div_cancel₀ _ hUvNe]
      ring
    have hLtIff :
        ∀ r : ℝ, 0 < r →
          (r < closureCutoffRatio Δ_0 c_KK c_UV ↔ linearizedUnifResidual Δ_0 c_KK c_UV r < 0) := by
      intro r hr
      constructor
      · intro hLt
        have hStep := hMono Δ_0 c_KK c_UV r (closureCutoffRatio Δ_0 c_KK c_UV) hUv hr hLt
        linarith
      · intro hNeg
        by_contra hNotLt
        have hGe : closureCutoffRatio Δ_0 c_KK c_UV ≤ r := le_of_not_gt hNotLt
        rcases eq_or_lt_of_le hGe with hEq | hGt
        · rw [← hEq, hZero] at hNeg
          exact lt_irrefl 0 hNeg
        · have hStep := hMono Δ_0 c_KK c_UV (closureCutoffRatio Δ_0 c_KK c_UV) r hUv hPosStar hGt
          linarith
    have hGtIff :
        ∀ r : ℝ, 0 < r →
          (closureCutoffRatio Δ_0 c_KK c_UV < r ↔ 0 < linearizedUnifResidual Δ_0 c_KK c_UV r) := by
      intro r hr
      constructor
      · intro hGt
        have hStep := hMono Δ_0 c_KK c_UV (closureCutoffRatio Δ_0 c_KK c_UV) r hUv hPosStar hGt
        linarith
      · intro hPos
        by_contra hNotGt
        have hLe : r ≤ closureCutoffRatio Δ_0 c_KK c_UV := le_of_not_gt hNotGt
        rcases eq_or_lt_of_le hLe with hEq | hLt
        · rw [hEq, hZero] at hPos
          exact lt_irrefl 0 hPos
        · have hStep := hMono Δ_0 c_KK c_UV r (closureCutoffRatio Δ_0 c_KK c_UV) hUv hr hLt
          linarith
    have hEqIff :
        ∀ r : ℝ, 0 < r →
          (linearizedUnifResidual Δ_0 c_KK c_UV r = 0 ↔ r = closureCutoffRatio Δ_0 c_KK c_UV) := by
      intro r hr
      constructor
      · intro hRZero
        rcases lt_trichotomy r (closureCutoffRatio Δ_0 c_KK c_UV) with hLt | hEq | hGt
        · have hNeg := (hLtIff r hr).mp hLt
          linarith
        · exact hEq
        · have hPos := (hGtIff r hr).mp hGt
          linarith
      · intro hEq
        rw [hEq]
        exact hZero
    exact ⟨hPosStar, hZero, hEqIff, hLtIff, hGtIff⟩
  · intro Δ_0 c_KK c_UV _ hGap hUv
    unfold closureCutoffRatio
    have hExpPos : 0 < (Δ_0 - c_KK) / c_UV := div_pos_of_neg_of_neg (by linarith) hUv
    exact Real.one_lt_exp_iff.mpr hExpPos

private lemma m1_exponent_identity (Δ_0 L_warp : ℝ) :
    m1UvLogCoeff < 0 ∧
    (Δ_0 - m1WarpedKkCoeff L_warp) / m1UvLogCoeff =
      (9 / 10 : ℝ) * L_warp - (24 * Real.pi / 5) * Δ_0 := by
  have hM1Uv : modelUvInvariant modelM1Components = -(5 / 12 : ℚ) :=
    orbifold_concrete_model_invariants.2.2.1.1
  have hM1Kk : modelKkInvariant true modelM1Components = (3 / 8 : ℚ) :=
    orbifold_concrete_model_invariants.2.2.1.2.1
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have hPiNe : Real.pi ≠ 0 := ne_of_gt hPiPos
  have hUvEq : m1UvLogCoeff = -(5 / (24 * Real.pi)) := by
    unfold m1UvLogCoeff
    rw [hM1Uv]
    push_cast
    ring
  have hKkEq : m1WarpedKkCoeff L_warp = (3 / (16 * Real.pi)) * L_warp := by
    unfold m1WarpedKkCoeff
    rw [hM1Kk]
    push_cast
    ring
  refine ⟨?_, ?_⟩
  · rw [hUvEq]
    have hPos : 0 < 5 / (24 * Real.pi) := by positivity
    linarith
  · rw [hUvEq, hKkEq]
    field_simp [hPiNe]
    ring

private lemma m1_l34_cutoff_window_bracket :
    (∀ Δ_0 L_warp : ℝ,
      (3588 / 1000 : ℝ) ≤ L_warp → L_warp ≤ (3589 / 1000 : ℝ) →
      (1140 / 10000 : ℝ) ≤ Δ_0 → Δ_0 ≤ (1141 / 10000 : ℝ) →
      (4 : ℝ) < (113 / 25 : ℝ) ∧
      (113 / 25 : ℝ) < closureCutoffRatio Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff ∧
      closureCutoffRatio Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff < (227 / 50 : ℝ) ∧
      (227 / 50 : ℝ) < (5 : ℝ) ∧
      linearizedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff 4 < 0 ∧
      linearizedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff (1000 / 231 : ℝ) < 0 ∧
      0 < linearizedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff 5) ∧
    ((452 / 100 : ℝ) <
        closureCutoffRatio (11406 / 100000 : ℝ) (m1WarpedKkCoeff (35883 / 10000 : ℝ)) m1UvLogCoeff ∧
      closureCutoffRatio (11406 / 100000 : ℝ) (m1WarpedKkCoeff (35883 / 10000 : ℝ)) m1UvLogCoeff <
        (453 / 100 : ℝ)) := by
  have hPiLo : (3.14159 : ℝ) < Real.pi := by
    linarith [Real.pi_gt_d6]
  have hPiHi : Real.pi < (3.14160 : ℝ) := by
    linarith [Real.pi_lt_d6]
  have hExpHalf := exp_three_halves_bracket
  have hGeneral :
      ∀ Δ_0 L_warp : ℝ,
        (3588 / 1000 : ℝ) ≤ L_warp → L_warp ≤ (3589 / 1000 : ℝ) →
        (1140 / 10000 : ℝ) ≤ Δ_0 → Δ_0 ≤ (1141 / 10000 : ℝ) →
        (4 : ℝ) < (113 / 25 : ℝ) ∧
        (113 / 25 : ℝ) < closureCutoffRatio Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff ∧
        closureCutoffRatio Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff < (227 / 50 : ℝ) ∧
        (227 / 50 : ℝ) < (5 : ℝ) ∧
        linearizedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff 4 < 0 ∧
        linearizedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff (1000 / 231 : ℝ) < 0 ∧
        0 < linearizedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff 5 := by
    intro Δ_0 L_warp hLwLo hLwHi hD0Lo hD0Hi
    have hM1 := m1_exponent_identity Δ_0 L_warp
    have hUvNeg : m1UvLogCoeff < 0 := hM1.1
    have hExpEq :
        (Δ_0 - m1WarpedKkCoeff L_warp) / m1UvLogCoeff =
          (9 / 10 : ℝ) * L_warp - (24 * Real.pi / 5) * Δ_0 := hM1.2
    have hArgLo : (3 / 2 : ℝ) + (86 / 10000 : ℝ) < (Δ_0 - m1WarpedKkCoeff L_warp) / m1UvLogCoeff := by
      rw [hExpEq]
      nlinarith
    have hArgHi : (Δ_0 - m1WarpedKkCoeff L_warp) / m1UvLogCoeff < (3 / 2 : ℝ) + (111 / 10000 : ℝ) := by
      rw [hExpEq]
      nlinarith
    have hRStarLo : (113 / 25 : ℝ) < closureCutoffRatio Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff := by
      unfold closureCutoffRatio
      have hStep1 : Real.exp ((3 / 2 : ℝ) + (86 / 10000 : ℝ)) <
          Real.exp ((Δ_0 - m1WarpedKkCoeff L_warp) / m1UvLogCoeff) :=
        Real.exp_lt_exp.mpr hArgLo
      have hAdd : Real.exp ((3 / 2 : ℝ) + (86 / 10000 : ℝ)) =
          Real.exp (3 / 2 : ℝ) * Real.exp (86 / 10000 : ℝ) := Real.exp_add _ _
      have hTailLo : (1 : ℝ) + (86 / 10000 : ℝ) ≤ Real.exp (86 / 10000 : ℝ) := by
        linarith [Real.add_one_le_exp (86 / 10000 : ℝ)]
      have hProd : (113 / 25 : ℝ) < Real.exp (3 / 2 : ℝ) * Real.exp (86 / 10000 : ℝ) := by
        nlinarith [hExpHalf.1, hTailLo]
      linarith
    have hRStarHi : closureCutoffRatio Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff < (227 / 50 : ℝ) := by
      unfold closureCutoffRatio
      have hStep1 : Real.exp ((Δ_0 - m1WarpedKkCoeff L_warp) / m1UvLogCoeff) <
          Real.exp ((3 / 2 : ℝ) + (111 / 10000 : ℝ)) :=
        Real.exp_lt_exp.mpr hArgHi
      have hAdd : Real.exp ((3 / 2 : ℝ) + (111 / 10000 : ℝ)) =
          Real.exp (3 / 2 : ℝ) * Real.exp (111 / 10000 : ℝ) := Real.exp_add _ _
      have hTailHi : Real.exp (111 / 10000 : ℝ) ≤ 1 / (1 - (111 / 10000 : ℝ)) :=
        exp_upper_of_small (111 / 10000 : ℝ) (by norm_num)
      have hProd : Real.exp (3 / 2 : ℝ) * Real.exp (111 / 10000 : ℝ) < (227 / 50 : ℝ) := by
        nlinarith [hExpHalf.2, hTailHi, Real.exp_pos (3 / 2 : ℝ)]
      linarith
    have hSign := linearizedUnifResidual_monotone_and_unique_root.2.1 Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff hUvNeg
    have hNeg4 : linearizedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff 4 < 0 :=
      (hSign.2.2.2.1 4 (by norm_num)).mp (by linarith)
    have hNegMPl : linearizedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff (1000 / 231 : ℝ) < 0 :=
      (hSign.2.2.2.1 (1000 / 231 : ℝ) (by norm_num)).mp (by linarith)
    have hPos5 : 0 < linearizedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff 5 :=
      (hSign.2.2.2.2 5 (by norm_num)).mp (by linarith)
    exact ⟨by norm_num, hRStarLo, hRStarHi, by norm_num, hNeg4, hNegMPl, hPos5⟩
  refine ⟨hGeneral, ?_⟩
  have hMid := m1_exponent_identity (11406 / 100000 : ℝ) (35883 / 10000 : ℝ)
  have hMidLo : (3 / 2 : ℝ) + (94 / 10000 : ℝ) <
      ((11406 / 100000 : ℝ) - m1WarpedKkCoeff (35883 / 10000 : ℝ)) / m1UvLogCoeff := by
    rw [hMid.2]
    nlinarith
  have hMidHi :
      ((11406 / 100000 : ℝ) - m1WarpedKkCoeff (35883 / 10000 : ℝ)) / m1UvLogCoeff <
      (3 / 2 : ℝ) + (95 / 10000 : ℝ) := by
    rw [hMid.2]
    nlinarith
  constructor
  · unfold closureCutoffRatio
    have hStep1 : Real.exp ((3 / 2 : ℝ) + (94 / 10000 : ℝ)) <
        Real.exp (((11406 / 100000 : ℝ) - m1WarpedKkCoeff (35883 / 10000 : ℝ)) / m1UvLogCoeff) :=
      Real.exp_lt_exp.mpr hMidLo
    have hAdd : Real.exp ((3 / 2 : ℝ) + (94 / 10000 : ℝ)) =
        Real.exp (3 / 2 : ℝ) * Real.exp (94 / 10000 : ℝ) := Real.exp_add _ _
    have hTailLo : (1 : ℝ) + (94 / 10000 : ℝ) ≤ Real.exp (94 / 10000 : ℝ) := by
      linarith [Real.add_one_le_exp (94 / 10000 : ℝ)]
    have hProd : (452 / 100 : ℝ) < Real.exp (3 / 2 : ℝ) * Real.exp (94 / 10000 : ℝ) := by
      nlinarith [hExpHalf.1, hTailLo]
    linarith
  · unfold closureCutoffRatio
    have hStep1 :
        Real.exp (((11406 / 100000 : ℝ) - m1WarpedKkCoeff (35883 / 10000 : ℝ)) / m1UvLogCoeff) <
        Real.exp ((3 / 2 : ℝ) + (95 / 10000 : ℝ)) :=
      Real.exp_lt_exp.mpr hMidHi
    have hAdd : Real.exp ((3 / 2 : ℝ) + (95 / 10000 : ℝ)) =
        Real.exp (3 / 2 : ℝ) * Real.exp (95 / 10000 : ℝ) := Real.exp_add _ _
    have hTailHi : Real.exp (95 / 10000 : ℝ) ≤ 1 / (1 - (95 / 10000 : ℝ)) :=
      exp_upper_of_small (95 / 10000 : ℝ) (by norm_num)
    have hProd : Real.exp (3 / 2 : ℝ) * Real.exp (95 / 10000 : ℝ) < (453 / 100 : ℝ) := by
      nlinarith [hExpHalf.2, hTailHi, Real.exp_pos (3 / 2 : ℝ)]
    linarith

private lemma wrong_sign_and_negative_splitting_obstructions :
    (∀ Δ_0 c_KK c_UV r : ℝ,
      0 < Δ_0 → c_KK < 0 → c_UV < 0 → 1 ≤ r →
      Δ_0 < linearizedUnifResidual Δ_0 c_KK c_UV r) ∧
    (∀ Δ_0 c_UV r : ℝ,
      0 < Δ_0 → c_UV < 0 → 1 < r →
      Δ_0 < linearizedUnifResidual Δ_0 0 c_UV r) ∧
    (∀ Δ_0 c_KK c_UV r : ℝ,
      linearizedUnifResidual Δ_0 c_KK c_UV r + parityFlippedUnifResidual Δ_0 c_KK c_UV r = 2 * Δ_0) ∧
    (∀ Δ_0 c_KK c_UV r : ℝ,
      0 < Δ_0 → 0 < c_KK → c_UV < 0 → 0 < r → r < Real.exp (-(c_KK / c_UV)) →
      Δ_0 < parityFlippedUnifResidual Δ_0 c_KK c_UV r) ∧
    (∀ Δ_0 c_KK c_UV r : ℝ,
      0 < Δ_0 → c_UV < 0 → 0 < r → r < closureCutoffRatio Δ_0 c_KK c_UV →
      2 * Δ_0 < parityFlippedUnifResidual Δ_0 c_KK c_UV r) ∧
    (∀ Δ_0 L_warp r : ℝ,
      0 < Δ_0 → (3588 / 1000 : ℝ) ≤ L_warp → 0 < r → r ≤ 20 →
      20 < Real.exp (-(m1WarpedKkCoeff L_warp / m1UvLogCoeff)) ∧
      Δ_0 < parityFlippedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff r) := by
  have hSum :
      ∀ Δ_0 c_KK c_UV r : ℝ,
        linearizedUnifResidual Δ_0 c_KK c_UV r + parityFlippedUnifResidual Δ_0 c_KK c_UV r = 2 * Δ_0 := by
    intro Δ_0 c_KK c_UV r
    unfold parityFlippedUnifResidual linearizedUnifResidual
    ring
  have hFlipPosWindow :
      ∀ Δ_0 c_KK c_UV r : ℝ,
        0 < Δ_0 → 0 < c_KK → c_UV < 0 → 0 < r → r < Real.exp (-(c_KK / c_UV)) →
        Δ_0 < parityFlippedUnifResidual Δ_0 c_KK c_UV r := by
    intro Δ_0 c_KK c_UV r _ _ hUv hr hRLt
    have hLogLt : Real.log r < -(c_KK / c_UV) := (Real.log_lt_iff_lt_exp hr).mpr hRLt
    have hUvNe : c_UV ≠ 0 := ne_of_lt hUv
    have hNegProd : -(c_KK / c_UV) * c_UV = -c_KK := by
      field_simp [hUvNe]
    have hMulGt : -c_KK < c_UV * Real.log r := by
      have h := mul_lt_mul_of_neg_left hLogLt hUv
      linarith
    unfold parityFlippedUnifResidual linearizedUnifResidual
    linarith
  refine ⟨?_, ?_, hSum, hFlipPosWindow, ?_, ?_⟩
  · intro Δ_0 c_KK c_UV r _ hKk hUv hRGe
    have hLogNonneg : 0 ≤ Real.log r := Real.log_nonneg hRGe
    unfold linearizedUnifResidual
    nlinarith
  · intro Δ_0 c_UV r _ hUv hRGt
    have hLogPos : 0 < Real.log r := Real.log_pos hRGt
    unfold linearizedUnifResidual
    nlinarith
  · intro Δ_0 c_KK c_UV r _ hUv hr hRLt
    have hNeg := (linearizedUnifResidual_monotone_and_unique_root.2.1 Δ_0 c_KK c_UV hUv).2.2.2.1 r hr |>.mp hRLt
    have hDuality := hSum Δ_0 c_KK c_UV r
    linarith
  · intro Δ_0 L_warp r hD0 hLwLo hr hRLe20
    have hM1 := m1_exponent_identity 0 L_warp
    have hUvNeg : m1UvLogCoeff < 0 := hM1.1
    have hRatioEq : -(m1WarpedKkCoeff L_warp / m1UvLogCoeff) = (9 / 10 : ℝ) * L_warp := by
      have h := hM1.2
      simp only [zero_sub, mul_zero, sub_zero] at h
      rw [← neg_div]
      exact h
    have hRatioGt3 : (3 : ℝ) < -(m1WarpedKkCoeff L_warp / m1UvLogCoeff) := by
      rw [hRatioEq]
      linarith
    have hExpGt20 : (20 : ℝ) < Real.exp (-(m1WarpedKkCoeff L_warp / m1UvLogCoeff)) := by
      have hStep := Real.exp_lt_exp.mpr hRatioGt3
      linarith [exp_three_gt_twenty]
    have hKkPos : 0 < m1WarpedKkCoeff L_warp := by
      have hM1Kk : modelKkInvariant true modelM1Components = (3 / 8 : ℚ) :=
        orbifold_concrete_model_invariants.2.2.1.2.1
      unfold m1WarpedKkCoeff
      rw [hM1Kk]
      push_cast
      have hPiPos := Real.pi_pos
      have hLwPos : 0 < L_warp := by linarith
      positivity
    refine ⟨hExpGt20, hFlipPosWindow Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff r hD0 hKkPos hUvNeg hr (by linarith)⟩

/-- **Headline Theorem 2 (Warped Brane-Loop Cutoff Window, Certified `M1` Closure Bracket,
    and Wrong-Sign Orbifold Obstructions):**
    For `c_UV < 0`, `linearizedUnifResidual Δ_0 c_KK c_UV r = Δ_0 - (c_KK + c_UV * log r)` is
    strictly increasing for `r > 0` and admits a unique positive root
    `r_* = exp ((Δ_0 - c_KK) / c_UV)` separating overshoot (`r < r_*`, residual `< 0`) from
    undershoot (`r > r_*`, residual `> 0`), with `r_* > 1` whenever `0 < Δ_0 < c_KK`. Bridging
    directly to Section 1's Model `M1` invariants (`I_KK = 3/8`, `I_UV = -5/12`), the closure
    exponent simplifies identically to `(9/10) L_warp - (24 π / 5) Δ_0`, certifying the tight
    bracket `4 < 4.52 < r_* < 4.54 < 5` across the entire `L_5 = 34` numerical box
    (`L_warp ∈ [3.588, 3.589]`, `Δ_0 ∈ [0.1140, 0.1141]`) and `4.52 < r_* < 4.53` at the warped
    brane-loop laboratory midpoint (with `r = 4` and canonical `M_Pl_red / k = 1000 / 231` on the overshoot side and
    `r = 5` on the undershoot side). Conversely: (a) negative KK splitting (`c_KK < 0, c_UV < 0`,
    as in `M4`) strictly worsens unification (`Δ_eff(r) > Δ_0`) for all `r ≥ 1`, and pure UV
    log (`c_KK = 0, c_UV < 0`, as in `M6`) strictly worsens unification for all `r > 1`; and
    (b) full `(+,+) ↔ (-,+)` parity flipping satisfies `Δ_eff + Δ_wrong = 2 Δ_0`, strictly
    exceeds `Δ_0` across `0 < r < exp(-(c_KK / c_UV))` (which exceeds `20` on `M1` at `L_5 = 34`,
    covering the full perturbative NDA regime), and exceeds `2 Δ_0` for all `0 < r < r_*`. -/
theorem thm_warped_brane_loop_cutoff_window_and_wrong_sign_obstruction :
    ((∀ Δ_0 c_KK c_UV r₁ r₂ : ℝ,
        c_UV < 0 → 0 < r₁ → r₁ < r₂ →
        linearizedUnifResidual Δ_0 c_KK c_UV r₁ < linearizedUnifResidual Δ_0 c_KK c_UV r₂) ∧
      (∀ Δ_0 c_KK c_UV : ℝ,
        c_UV < 0 →
        0 < closureCutoffRatio Δ_0 c_KK c_UV ∧
        linearizedUnifResidual Δ_0 c_KK c_UV (closureCutoffRatio Δ_0 c_KK c_UV) = 0 ∧
        (∀ r : ℝ, 0 < r →
          (linearizedUnifResidual Δ_0 c_KK c_UV r = 0 ↔ r = closureCutoffRatio Δ_0 c_KK c_UV)) ∧
        (∀ r : ℝ, 0 < r →
          (r < closureCutoffRatio Δ_0 c_KK c_UV ↔ linearizedUnifResidual Δ_0 c_KK c_UV r < 0)) ∧
        (∀ r : ℝ, 0 < r →
          (closureCutoffRatio Δ_0 c_KK c_UV < r ↔ 0 < linearizedUnifResidual Δ_0 c_KK c_UV r))) ∧
      (∀ Δ_0 c_KK c_UV : ℝ,
        0 < Δ_0 → Δ_0 < c_KK → c_UV < 0 →
        1 < closureCutoffRatio Δ_0 c_KK c_UV)) ∧
    (∀ Δ_0 L_warp : ℝ,
      m1UvLogCoeff < 0 ∧
      (Δ_0 - m1WarpedKkCoeff L_warp) / m1UvLogCoeff =
        (9 / 10 : ℝ) * L_warp - (24 * Real.pi / 5) * Δ_0) ∧
    ((∀ Δ_0 L_warp : ℝ,
        (3588 / 1000 : ℝ) ≤ L_warp → L_warp ≤ (3589 / 1000 : ℝ) →
        (1140 / 10000 : ℝ) ≤ Δ_0 → Δ_0 ≤ (1141 / 10000 : ℝ) →
        (4 : ℝ) < (113 / 25 : ℝ) ∧
        (113 / 25 : ℝ) < closureCutoffRatio Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff ∧
        closureCutoffRatio Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff < (227 / 50 : ℝ) ∧
        (227 / 50 : ℝ) < (5 : ℝ) ∧
        linearizedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff 4 < 0 ∧
        linearizedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff (1000 / 231 : ℝ) < 0 ∧
        0 < linearizedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff 5) ∧
      ((452 / 100 : ℝ) <
          closureCutoffRatio (11406 / 100000 : ℝ) (m1WarpedKkCoeff (35883 / 10000 : ℝ)) m1UvLogCoeff ∧
        closureCutoffRatio (11406 / 100000 : ℝ) (m1WarpedKkCoeff (35883 / 10000 : ℝ)) m1UvLogCoeff <
          (453 / 100 : ℝ))) ∧
    ((∀ Δ_0 c_KK c_UV r : ℝ,
        0 < Δ_0 → c_KK < 0 → c_UV < 0 → 1 ≤ r →
        Δ_0 < linearizedUnifResidual Δ_0 c_KK c_UV r) ∧
      (∀ Δ_0 c_UV r : ℝ,
        0 < Δ_0 → c_UV < 0 → 1 < r →
        Δ_0 < linearizedUnifResidual Δ_0 0 c_UV r) ∧
      (∀ Δ_0 c_KK c_UV r : ℝ,
        linearizedUnifResidual Δ_0 c_KK c_UV r + parityFlippedUnifResidual Δ_0 c_KK c_UV r = 2 * Δ_0) ∧
      (∀ Δ_0 c_KK c_UV r : ℝ,
        0 < Δ_0 → 0 < c_KK → c_UV < 0 → 0 < r → r < Real.exp (-(c_KK / c_UV)) →
        Δ_0 < parityFlippedUnifResidual Δ_0 c_KK c_UV r) ∧
      (∀ Δ_0 c_KK c_UV r : ℝ,
        0 < Δ_0 → c_UV < 0 → 0 < r → r < closureCutoffRatio Δ_0 c_KK c_UV →
        2 * Δ_0 < parityFlippedUnifResidual Δ_0 c_KK c_UV r) ∧
      (∀ Δ_0 L_warp r : ℝ,
        0 < Δ_0 → (3588 / 1000 : ℝ) ≤ L_warp → 0 < r → r ≤ 20 →
        20 < Real.exp (-(m1WarpedKkCoeff L_warp / m1UvLogCoeff)) ∧
        Δ_0 < parityFlippedUnifResidual Δ_0 (m1WarpedKkCoeff L_warp) m1UvLogCoeff r)) := by
  exact ⟨linearizedUnifResidual_monotone_and_unique_root,
    m1_exponent_identity,
    m1_l34_cutoff_window_bracket,
    wrong_sign_and_negative_splitting_obstructions⟩

/-! ## Section 3: Predictive `ℤ/24` Flavor `BIC` Crossover, CV Capacity, and Real Jarlskog Control -/

/-- Bayesian Information Criterion `BIC(χ², k) = χ² + k * log 18` for `N = 18` flavor observables. -/
def flavorBic18 (chi2 : ℝ) (k : ℤ) : ℝ :=
  chi2 + (k : ℝ) * Real.log 18

/-- Standard Model `18`-parameter baseline `BIC_SM = 18 * log 18` (`χ²_SM = 0`, `k = 18`). -/
def sm18Bic : ℝ :=
  flavorBic18 0 18

/-- Predictive degrees of freedom `dof = 18 - k` on the full `18`-observable flavor dataset. -/
def flavorDof18 (k : ℤ) : ℤ :=
  18 - k

/-- Training degrees of freedom `dof_train = 10 - k_train` on the `10`-observable charged-sector
    split (`9` charged-fermion masses + `|V_us|`). -/
def cvTrainDof10 (k_train : ℤ) : ℤ :=
  10 - k_train

/-- Rephasing-invariant Jarlskog quartet imaginary part
    `Im(V_{i₁ j₁} V_{i₂ j₂} V_{i₁ j₂}^* V_{i₂ j₁}^*)` on a `3 × 3` complex mixing matrix `V`. -/
def matrixJarlskogQuartet (V : Matrix (Fin 3) (Fin 3) ℂ) (i₁ j₁ i₂ j₂ : Fin 3) : ℝ :=
  (V i₁ j₁ * V i₂ j₂ * starRingEnd ℂ (V i₁ j₂) * starRingEnd ℂ (V i₂ j₁)).im

/-- Concrete non-vacuity witness carrying the native `ℤ[ζ_9]` triality phase `exp(2 π i / 9)`
    at entry `(0, 1)` and `1` elsewhere. -/
def z9JarlskogWitnessMatrix : Matrix (Fin 3) (Fin 3) ℂ :=
  fun i j =>
    if i = 0 ∧ j = 1 then Complex.exp (2 * Real.pi * Complex.I / 9) else 1

private lemma log_eighteen_bounds :
    (5 / 2 : ℝ) < Real.log 18 ∧ Real.log 18 < 3 := by
  have hEHi : Real.exp 1 < (2.7182818286 : ℝ) := Real.exp_one_lt_d9
  constructor
  · rw [Real.lt_log_iff_exp_lt (by norm_num)]
    have hSqEq : (Real.exp (5 / 2 : ℝ)) ^ 2 = (Real.exp 1) ^ 5 := by
      rw [sq, ← Real.exp_add, ← Real.exp_nat_mul]
      congr 1
      norm_num
    have hPow5 : (Real.exp 1) ^ 5 < (2.7182818286 : ℝ) ^ 5 :=
      pow_lt_pow_left₀ hEHi (Real.exp_pos 1).le (by norm_num)
    have hNum : (2.7182818286 : ℝ) ^ 5 < (18 : ℝ) ^ 2 := by norm_num
    have hPos : 0 < Real.exp (5 / 2 : ℝ) := Real.exp_pos _
    nlinarith
  · rw [Real.log_lt_iff_lt_exp (by norm_num)]
    linarith [exp_three_gt_twenty]

private lemma flavor_dof_and_cv_capacity :
    (flavorDof18 6 = 12 ∧ flavorDof18 9 = 9 ∧ flavorDof18 12 = 6 ∧
      (∀ k : ℤ, k ≤ 12 → 6 ≤ flavorDof18 k ∧ 0 < flavorDof18 k)) ∧
    ((18 : ℤ) < 19 ∧ flavorDof18 19 = -1 ∧
      (18 : ℤ) < 25 ∧ flavorDof18 25 = -7 ∧
      (∀ k : ℤ, 18 < k → flavorDof18 k < 0)) ∧
    ((5 : ℤ) < 10 ∧ cvTrainDof10 5 = 5 ∧ 2 ≤ cvTrainDof10 5 ∧
      (8 : ℤ) < 10 ∧ cvTrainDof10 8 = 2 ∧ 2 ≤ cvTrainDof10 8 ∧
      (10 : ℤ) < 11 ∧ cvTrainDof10 11 = -1 ∧ cvTrainDof10 11 < 0) := by
  unfold flavorDof18 cvTrainDof10
  refine ⟨⟨by omega, by omega, by omega, by intro k hk; omega⟩,
    ⟨by omega, by omega, by omega, by omega, by intro k hk; omega⟩,
    ⟨by omega, by omega, by omega, by omega, by omega, by omega, by omega, by omega, by omega⟩⟩

private lemma flavor_bic_threshold_and_crossover :
    (∀ (chi2 : ℝ) (k : ℤ),
      flavorBic18 chi2 k < sm18Bic ↔ chi2 < (18 - (k : ℝ)) * Real.log 18) ∧
    ((5 / 2 : ℝ) < Real.log 18 ∧ Real.log 18 < 3) ∧
    (∀ (k : ℤ) (chi2 : ℝ), 6 ≤ k → 36 ≤ chi2 → sm18Bic < flavorBic18 chi2 k) ∧
    (∀ (k : ℤ) (chi2 : ℝ), k < 18 → chi2 ≤ (5 / 2 : ℝ) * (18 - (k : ℝ)) →
      flavorBic18 chi2 k < sm18Bic) := by
  have hLog := log_eighteen_bounds
  have hIff :
      ∀ (chi2 : ℝ) (k : ℤ),
        flavorBic18 chi2 k < sm18Bic ↔ chi2 < (18 - (k : ℝ)) * Real.log 18 := by
    intro chi2 k
    unfold sm18Bic flavorBic18
    push_cast
    constructor <;> intro h <;> linarith
  refine ⟨hIff, hLog, ?_, ?_⟩
  · intro k chi2 hk hChi2
    have hkR : (6 : ℝ) ≤ (k : ℝ) := by exact_mod_cast hk
    have hLogPos : 0 < Real.log 18 := by linarith [hLog.1]
    have hBound : (18 - (k : ℝ)) * Real.log 18 < 36 := by
      have hStep1 : (18 - (k : ℝ)) * Real.log 18 ≤ 12 * Real.log 18 :=
        mul_le_mul_of_nonneg_right (by linarith) hLogPos.le
      linarith [hLog.2]
    unfold sm18Bic flavorBic18
    push_cast
    linarith
  · intro k chi2 hk hChi2
    have hkR : (k : ℝ) < 18 := by exact_mod_cast hk
    have hDofPos : 0 < 18 - (k : ℝ) := by linarith
    have hStrict : (5 / 2 : ℝ) * (18 - (k : ℝ)) < (18 - (k : ℝ)) * Real.log 18 := by
      nlinarith [hLog.1]
    exact (hIff chi2 k).mpr (by linarith)

private lemma real_matrix_jarlskog_vanishing_and_z9_witness :
    (∀ (V : Matrix (Fin 3) (Fin 3) ℂ),
      (∀ i j : Fin 3, (V i j).im = 0) →
      ∀ i₁ j₁ i₂ j₂ : Fin 3, matrixJarlskogQuartet V i₁ j₁ i₂ j₂ = 0) ∧
    (∀ (V : Matrix (Fin 3) (Fin 3) ℂ),
      (∀ i j : Fin 3, (V i j).im = 0) →
      (V 0 1 * V 1 2 * starRingEnd ℂ (V 0 2) * starRingEnd ℂ (V 1 1)).im = 0 ∧
      (V 0 0 * V 1 1 * starRingEnd ℂ (V 0 1) * starRingEnd ℂ (V 1 0)).im = 0) ∧
    0 < (z9JarlskogWitnessMatrix 0 1 * z9JarlskogWitnessMatrix 1 2 *
      starRingEnd ℂ (z9JarlskogWitnessMatrix 0 2) *
      starRingEnd ℂ (z9JarlskogWitnessMatrix 1 1)).im := by
  have hGeneral :
      ∀ (V : Matrix (Fin 3) (Fin 3) ℂ),
        (∀ i j : Fin 3, (V i j).im = 0) →
        ∀ i₁ j₁ i₂ j₂ : Fin 3, matrixJarlskogQuartet V i₁ j₁ i₂ j₂ = 0 := by
    intro V hReal i₁ j₁ i₂ j₂
    unfold matrixJarlskogQuartet
    simp only [Complex.mul_im, Complex.mul_re, Complex.conj_re, Complex.conj_im, hReal]
    ring
  refine ⟨hGeneral, ?_, ?_⟩
  · intro V hReal
    exact ⟨hGeneral V hReal 0 1 1 2, hGeneral V hReal 0 0 1 1⟩
  · have hEntries :
        z9JarlskogWitnessMatrix 0 1 = Complex.exp (2 * Real.pi * Complex.I / 9) ∧
        z9JarlskogWitnessMatrix 1 2 = 1 ∧
        z9JarlskogWitnessMatrix 0 2 = 1 ∧
        z9JarlskogWitnessMatrix 1 1 = 1 := by
      unfold z9JarlskogWitnessMatrix
      simp
    rw [hEntries.1, hEntries.2.1, hEntries.2.2.1, hEntries.2.2.2,
      map_one, mul_one, mul_one, mul_one]
    have hArg : 2 * ↑Real.pi * Complex.I / 9 = ((2 * Real.pi / 9 : ℝ) : ℂ) * Complex.I := by
      push_cast
      ring
    rw [hArg, Complex.exp_mul_I]
    simp only [Complex.add_im, Complex.mul_im, Complex.I_re, Complex.I_im,
      ← Complex.ofReal_cos, ← Complex.ofReal_sin, Complex.ofReal_re, Complex.ofReal_im]
    ring_nf
    exact Real.sin_pos_of_pos_of_lt_pi (by positivity) (by linarith [Real.pi_pos])

/-- **Headline Theorem 3 (Predictive `ℤ/24` Flavor Degrees of Freedom, Exact `N = 18` `BIC`
    Crossover Obstruction, `N_train = 10` CV Capacity, and Real `k = 0` Jarlskog Vanishing):**
    On the `N = 18` PDG/NuFIT flavor observable set, strictly predictive tiers `k ∈ {6, 9, 12}`
    retain `dof = 18 - k ∈ {12, 9, 6}` (`≥ 6 > 0`), whereas over-parameterized tiers
    `k ∈ {19, 25}` satisfy `k > 18` (`dof < 0`). Exact `BIC` comparison satisfies
    `BIC(χ², k) < BIC_SM ↔ χ² < (18 - k) log 18`, with certified logarithmic bracket
    `5/2 < log 18 < 3`. Consequently, EVERY model with `k ≥ 6` and `χ² ≥ 36` satisfies
    `BIC(χ², k) > BIC_SM` strictly (algebraically proving why `P6`/`P9`/`P12` at PDG
    `χ² ≥ 11,554` cannot beat `SM_18`), whereas any `k < 18` model with coarse `2×`-texture
    `χ² ≤ (5/2) (18 - k)` beats `SM_18` strictly. On the `N_train = 10` charged-sector CV split,
    `k_train ∈ {5, 8}` leave `5` and `2` (`≥ 2`) residual degrees of freedom while `k_train = 11`
    strictly exceeds training capacity (`dof_train = -1`). Independently, EVERY `3 × 3` complex
    matrix `V` with vanishing entrywise imaginary parts (`k = 0` real negative control) obeys
    `Im(V_{i₁ j₁} V_{i₂ j₂} V_{i₁ j₂}^* V_{i₂ j₁}^*) = 0` identically (explicitly including both
    the `(0,1)-(1,2)` and `(0,0)-(1,1)` quartets), contrasted with a concrete `ℤ[ζ_9]` witness
    having strictly positive Jarlskog imaginary part `sin(2 π / 9) > 0`. -/
theorem thm_z24_predictive_bic_crossover_and_real_jarlskog_vanishing :
    ((flavorDof18 6 = 12 ∧ flavorDof18 9 = 9 ∧ flavorDof18 12 = 6 ∧
        (∀ k : ℤ, k ≤ 12 → 6 ≤ flavorDof18 k ∧ 0 < flavorDof18 k)) ∧
      ((18 : ℤ) < 19 ∧ flavorDof18 19 = -1 ∧
        (18 : ℤ) < 25 ∧ flavorDof18 25 = -7 ∧
        (∀ k : ℤ, 18 < k → flavorDof18 k < 0)) ∧
      ((5 : ℤ) < 10 ∧ cvTrainDof10 5 = 5 ∧ 2 ≤ cvTrainDof10 5 ∧
        (8 : ℤ) < 10 ∧ cvTrainDof10 8 = 2 ∧ 2 ≤ cvTrainDof10 8 ∧
        (10 : ℤ) < 11 ∧ cvTrainDof10 11 = -1 ∧ cvTrainDof10 11 < 0)) ∧
    ((∀ (chi2 : ℝ) (k : ℤ),
        flavorBic18 chi2 k < sm18Bic ↔ chi2 < (18 - (k : ℝ)) * Real.log 18) ∧
      ((5 / 2 : ℝ) < Real.log 18 ∧ Real.log 18 < 3) ∧
      (∀ (k : ℤ) (chi2 : ℝ), 6 ≤ k → 36 ≤ chi2 → sm18Bic < flavorBic18 chi2 k) ∧
      (∀ (k : ℤ) (chi2 : ℝ), k < 18 → chi2 ≤ (5 / 2 : ℝ) * (18 - (k : ℝ)) →
        flavorBic18 chi2 k < sm18Bic)) ∧
    ((∀ (V : Matrix (Fin 3) (Fin 3) ℂ),
        (∀ i j : Fin 3, (V i j).im = 0) →
        ∀ i₁ j₁ i₂ j₂ : Fin 3, matrixJarlskogQuartet V i₁ j₁ i₂ j₂ = 0) ∧
      (∀ (V : Matrix (Fin 3) (Fin 3) ℂ),
        (∀ i j : Fin 3, (V i j).im = 0) →
        (V 0 1 * V 1 2 * starRingEnd ℂ (V 0 2) * starRingEnd ℂ (V 1 1)).im = 0 ∧
        (V 0 0 * V 1 1 * starRingEnd ℂ (V 0 1) * starRingEnd ℂ (V 1 0)).im = 0) ∧
      0 < (z9JarlskogWitnessMatrix 0 1 * z9JarlskogWitnessMatrix 1 2 *
        starRingEnd ℂ (z9JarlskogWitnessMatrix 0 2) *
        starRingEnd ℂ (z9JarlskogWitnessMatrix 1 1)).im) := by
  exact ⟨flavor_dof_and_cv_capacity,
    flavor_bic_threshold_and_crossover,
    real_matrix_jarlskog_vanishing_and_z9_witness⟩

end FiveDBraneLoopUnificationAndPredictiveZ24Flavor
end Vibe

end

end
