module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.LinearAlgebra.Matrix.NonsingularInverse
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# `L_{5, 2}` Signature Sieve, Conformal Dilaton Decoupling, and First-Order Cartan-Palatini / Holst Gauge and Bianchi Identities

Scope: Three constructive, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) the algebraic Cauchy-Schwarz `Sp(2, ℝ)` null 2-plane collinearity obstruction (`q ≤ 1` or
    `p ≤ 1`), the `2 ≤ p ∧ 2 ≤ q` existence equivalence, explicit integer `D₄ ⊕ U ⊕ ⟨-2⟩` null
    2-plane witnesses with exact diagonal `(5, 2)` and `v_+^⊥` `(4, 2)` signatures, the rational
    `Sp(2, ℝ)` projective lift `(p, 2) → (p - 1, 1)` with `HasDerivAt` tangent link and induced
    `(p - 1, 1)` metric, and the `HasDerivAt` Ehrenfest criterion plus Weyl/graviton counts
    uniquely selecting `d = 3`,
(2) exact `(α, β)` composite-functional Weyl decoupling (`u = α + β`, `w = α - β`), `HasDerivAt`
    second derivatives and `2 × 2` / `N`-vertex block Hessians (retaining Euclidean GHP `2 c < 0`
    on `α + β`), and exact 4D curved-coordinate Yamabe covariance, first-order kinetic + `ξ = 1 / 6`
    Weyl invariance (up to an explicit covariant divergence vanishing for constant `Ω`), `ξ = 1 / 6`
    uniqueness, and Einstein-frame reduction at `Ω = φ / √6`,
(3) exact 4D bivector algebra, `GL(4)` wedge covariance and 4-column determinant congruence,
    `O(4)` orientation sign flip and local `SO(4)` gauge and simplex-cup invariance for Palatini
    and Holst pairings, exact single- and two-edge shift identities (`ξ ∧ ξ = 0`), flat `F = 0`
    vanishing, and the finite-lattice non-Abelian `SO(4)` tetrahedron Bianchi identity.

Does not prove: BigInt primitive-sublattice minor searches across all 8 sublattices of `L_{5, 2}`,
Hadamard leapfrog sweeps, radial RK4 Huygens wake integration, 2000-step Velocity-Verlet orbits,
periodic `D₄` triangulation `64 × 64` Regge-dilaton numerical Hessians, `O(a²)` additive discrete
Weyl slopes, curved `S⁴(K)` torsion residuals, Weyl-curved `T⁴` translational residual slopes,
Lorentzian `SO^+(3, 1)` or 8-face dual 24-cell octahedron Bianchi products, or Bahr-Dittrich
curved `S⁴` simplex deficit restoration (all verified in the companion TypeScript laboratory).
The 4D Ricci scalar Weyl law `R̃ = Ω⁻² (R - 6 Ω⁻¹ □ Ω)` and 4D coordinate partial-derivative
expansions are taken as algebraic 2-jet definitions (not derived from Christoffel symbols or
smooth-manifold `fderiv`), and `weylTensorComponentCount`, `ricciTensorComponentCount`,
`riemannTensorComponentCount`, and `gravitonPolarizationCount` are stipulated textbook dimension
formulas (not derived from algebraic Bianchi identities or Wigner little-group representations).

Headline theorems:
1. `Vibe.L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi.thm_l52_sp2_null_two_plane_collinearity_obstruction_and_sieve`
2. `Vibe.L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi.thm_conformal_dilaton_weyl_compensator_decoupling_and_einstein_frame_invariant`
3. `Vibe.L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi.thm_first_order_cartan_palatini_bivector_gauge_and_quadratic_shift_identity`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi

open scoped BigOperators Matrix

/-! ## Section 1: `Sp(2, ℝ)` Null 2-Plane Collinearity Obstruction, `L_{5, 2}` / `L_{4, 2}` Reduction, and Ehrenfest-Weyl Uniqueness -/

/-- Metric sign entry `-1` on the first `timelikeCount` indices and `+1` on the remaining
    `spacelikeCount` indices. -/
def signatureSign (timelikeCount : ℕ) {totalDimension : ℕ} (index : Fin totalDimension) : ℝ :=
  if index.val < timelikeCount then -1 else 1

/-- Non-degenerate real bilinear inner product of signature `(spacelikeCount, timelikeCount)`. -/
def signatureInnerProduct (spacelikeCount timelikeCount : ℕ)
    (left right : Fin (spacelikeCount + timelikeCount) → ℝ) : ℝ :=
  ∑ index : Fin (spacelikeCount + timelikeCount),
    signatureSign timelikeCount index * left index * right index

/-- Antisymmetric angular-momentum bivector component `(x ∧ p)_{i j} = x_i p_j - x_j p_i`. -/
def angularMomentumComponent {dimension : ℕ}
    (position momentum : Fin dimension → ℝ) (first second : Fin dimension) : ℝ :=
  position first * momentum second - position second * momentum first

/-- Ambient Gram bilinear form on `L_{5, 2} = D₄ ⊕ U ⊕ ⟨-2⟩` over `ℝ⁷`:
    `u₀ v₀ + u₁ v₁ + u₂ v₂ + u₃ v₃ + u₄ v₅ + u₅ v₄ - 2 u₆ v₆`. -/
def ambientL52GramInnerProduct (left right : Fin 7 → ℝ) : ℝ :=
  left 0 * right 0 + left 1 * right 1 + left 2 * right 2 + left 3 * right 3 +
    left 4 * right 5 + left 5 * right 4 - 2 * left 6 * right 6

/-- Norm-`+2` spacelike root `v_+ = (2, 0, 0, 0, 0, 0, 1) ∈ L_{5, 2}` whose orthogonal
    complement defines the Lorentzian conformal parent sublattice `L_{4, 2} = v_+^⊥`. -/
def ambientL52SpacelikeNormalVector : Fin 7 → ℝ :=
  ![2, 0, 0, 0, 0, 0, 1]

/-- First explicit integer null vector `x = (1, -1, 0, 0, 0, 0, 1) ∈ L_{4, 2} ⊂ L_{5, 2}`. -/
def ambientL52NullVectorOne : Fin 7 → ℝ :=
  ![1, -1, 0, 0, 0, 0, 1]

/-- Second explicit integer null vector `p = (0, 0, 0, 0, 1, 0, 0) ∈ L_{4, 2} ⊂ L_{5, 2}`. -/
def ambientL52NullVectorTwo : Fin 7 → ℝ :=
  ![0, 0, 0, 0, 1, 0, 0]

/-- Even integer `D₄` parity membership predicate for `L_{5, 2} = D₄ ⊕ U ⊕ ⟨-2⟩`:
    an integer vector `z ∈ ℤ⁷` lies in `L_{5, 2}` iff `z₀ + z₁ + z₂ + z₃ ∈ 2 ℤ`. -/
def isAmbientL52IntegerLatticeVector (coordinates : Fin 7 → ℤ) : Prop :=
  (2 : ℤ) ∣ (coordinates 0 + coordinates 1 + coordinates 2 + coordinates 3)

/-- Explicit integer coordinates of the norm-`+2` spacelike root `v_+ = (2, 0, 0, 0, 0, 0, 1)`. -/
def ambientL52SpacelikeNormalIntegerVector : Fin 7 → ℤ :=
  ![2, 0, 0, 0, 0, 0, 1]

/-- Explicit integer coordinates of the first null vector `x = (1, -1, 0, 0, 0, 0, 1)`. -/
def ambientL52NullIntegerVectorOne : Fin 7 → ℤ :=
  ![1, -1, 0, 0, 0, 0, 1]

/-- Explicit integer coordinates of the second null vector `p = (0, 0, 0, 0, 1, 0, 0)`. -/
def ambientL52NullIntegerVectorTwo : Fin 7 → ℤ :=
  ![0, 0, 0, 0, 1, 0, 0]

/-- Explicit real linear diagonalization map `ℝ⁷ → ℝ^{5, 2}` exhibiting exact diagonal signature
    `(5, 2)` on `ambientL52GramInnerProduct`, with final spacelike coordinate proportional to
    `⟨u, v_+⟩ / √2` so `v_+^⊥` is the coordinate hyperplane where index `6` vanishes. -/
def ambientL52ToSignatureFiveTwo (vector : Fin 7 → ℝ) : Fin (5 + 2) → ℝ :=
  ![2 * vector 6 - vector 0,
    (vector 4 - vector 5) / Real.sqrt 2,
    vector 1,
    vector 2,
    vector 3,
    (vector 4 + vector 5) / Real.sqrt 2,
    Real.sqrt 2 * (vector 0 - vector 6)]

/-- Explicit inverse real linear map `ℝ^{5, 2} → ℝ⁷` of `ambientL52ToSignatureFiveTwo`. -/
def signatureFiveTwoToAmbientL52 (coordinates : Fin (5 + 2) → ℝ) : Fin 7 → ℝ :=
  ![coordinates 0 + Real.sqrt 2 * coordinates 6,
    coordinates 2,
    coordinates 3,
    coordinates 4,
    (coordinates 1 + coordinates 5) / Real.sqrt 2,
    (coordinates 5 - coordinates 1) / Real.sqrt 2,
    coordinates 0 + coordinates 6 / Real.sqrt 2]

/-- Explicit real linear diagonalization map `v_+^⊥ → ℝ^{4, 2}` exhibiting exact diagonal
    signature `(4, 2)` on the orthogonal complement `v_+^⊥` of `v_+ = (2, 0, 0, 0, 0, 0, 1)`. -/
def ambientL52ToSignatureFourTwo (vector : Fin 7 → ℝ) : Fin (4 + 2) → ℝ :=
  ![2 * vector 6 - vector 0,
    (vector 4 - vector 5) / Real.sqrt 2,
    vector 1,
    vector 2,
    vector 3,
    (vector 4 + vector 5) / Real.sqrt 2]

/-- Explicit inverse real linear embedding `ℝ^{4, 2} → v_+^⊥ ⊂ ℝ⁷` of
    `ambientL52ToSignatureFourTwo`. -/
def signatureFourTwoToAmbientL52 (coordinates : Fin (4 + 2) → ℝ) : Fin 7 → ℝ :=
  ![coordinates 0,
    coordinates 2,
    coordinates 3,
    coordinates 4,
    (coordinates 1 + coordinates 5) / Real.sqrt 2,
    (coordinates 5 - coordinates 1) / Real.sqrt 2,
    coordinates 0]

/-- Exact rational Bars `Sp(2, ℝ)` projective lift of a shadow position vector
    `x ∈ ℝ^{p, 1}` into ambient signature `(p + 1, 2)` (with extra timelike index `0` and
    extra spacelike index `p + 2`). -/
def symplecticNullConePositionLift (shadowSpacelike : ℕ)
    (shadowPosition : Fin (shadowSpacelike + 1) → ℝ) :
    Fin ((shadowSpacelike + 1) + 2) → ℝ :=
  fun index =>
    let normSquared := signatureInnerProduct shadowSpacelike 1 shadowPosition shadowPosition
    if hZero : index.val = 0 then
      (1 + normSquared) / 2
    else if hMiddle : index.val < shadowSpacelike + 2 then
      shadowPosition ⟨index.val - 1, by omega⟩
    else
      (1 - normSquared) / 2

/-- Exact rational Bars `Sp(2, ℝ)` projective lift of a massless shadow momentum vector
    `p ∈ ℝ^{p, 1}` into ambient signature `(p + 1, 2)`. -/
def symplecticNullConeMomentumLift (shadowSpacelike : ℕ)
    (shadowPosition shadowMomentum : Fin (shadowSpacelike + 1) → ℝ) :
    Fin ((shadowSpacelike + 1) + 2) → ℝ :=
  fun index =>
    let pairing := signatureInnerProduct shadowSpacelike 1 shadowPosition shadowMomentum
    if hZero : index.val = 0 then
      pairing
    else if hMiddle : index.val < shadowSpacelike + 2 then
      shadowMomentum ⟨index.val - 1, by omega⟩
    else
      -pairing

/-- Coordinate tangent vector `∂X / ∂x^μ` of the `Sp(2, ℝ)` null-cone embedding
    `ℝ^{p, 1} ↪ ℝ^{p + 1, 2}`. -/
def symplecticNullConeTangentVector (shadowSpacelike : ℕ)
    (shadowPosition : Fin (shadowSpacelike + 1) → ℝ)
    (axis : Fin (shadowSpacelike + 1)) :
    Fin ((shadowSpacelike + 1) + 2) → ℝ :=
  fun index =>
    let signedCoordinate := signatureSign 1 axis * shadowPosition axis
    if index.val = 0 then
      signedCoordinate
    else if index.val < shadowSpacelike + 2 then
      if index.val - 1 = axis.val then 1 else 0
    else
      -signedCoordinate

/-- Central-force Kepler effective potential in `d ≥ 3` spatial dimensions:
    `V_eff(r) = L² / (2 r²) - μ / ((d - 2) r^{d - 2})`. -/
def ehrenfestEffectivePotentialHigherDimension (spatialDimension : ℕ)
    (angularMomentum gravitationalStrength radius : ℝ) : ℝ :=
  angularMomentum ^ 2 / (2 * radius ^ 2) -
    gravitationalStrength / (((spatialDimension : ℝ) - 2) * radius ^ (spatialDimension - 2))

/-- Central-force Kepler effective potential in `d = 2` spatial dimensions:
    `V_eff(r) = L² / (2 r²) + μ ln(r)`. -/
def ehrenfestEffectivePotentialTwoDimension
    (angularMomentum gravitationalStrength radius : ℝ) : ℝ :=
  angularMomentum ^ 2 / (2 * radius ^ 2) + gravitationalStrength * Real.log radius

/-- Exact radial first derivative `V_eff'(r) = -L² / r³ + μ / r^{d - 1}` for `d ≥ 2`. -/
def ehrenfestEffectivePotentialFirstDerivative (spatialDimension : ℕ)
    (angularMomentum gravitationalStrength radius : ℝ) : ℝ :=
  -(angularMomentum ^ 2) / radius ^ 3 +
    gravitationalStrength / radius ^ (spatialDimension - 1)

/-- Exact radial second derivative `V_eff''(r) = 3 L² / r⁴ - (d - 1) μ / r^d` for `d ≥ 2`. -/
def ehrenfestEffectivePotentialSecondDerivative (spatialDimension : ℕ)
    (angularMomentum gravitationalStrength radius : ℝ) : ℝ :=
  3 * angularMomentum ^ 2 / radius ^ 4 -
    ((spatialDimension : ℝ) - 1) * gravitationalStrength / radius ^ spatialDimension

/-- Exact circular-orbit second derivative `V_eff''(r₀) = (4 - d) L² / r₀⁴`. -/
def ehrenfestCircularOrbitStabilityValue (spatialDimension : ℕ)
    (angularMomentum equilibriumRadius : ℝ) : ℝ :=
  ((4 : ℝ) - (spatialDimension : ℝ)) * angularMomentum ^ 2 / equilibriumRadius ^ 4

/-- Independent algebraic components of the Riemann tensor in `n` spacetime dimensions:
    `n² (n² - 1) / 12`. -/
def riemannTensorComponentCount (spacetimeDimension : ℕ) : ℕ :=
  spacetimeDimension ^ 2 * (spacetimeDimension ^ 2 - 1) / 12

/-- Independent algebraic components of the symmetric Ricci tensor in `n` spacetime dimensions:
    `n (n + 1) / 2`. -/
def ricciTensorComponentCount (spacetimeDimension : ℕ) : ℕ :=
  spacetimeDimension * (spacetimeDimension + 1) / 2

/-- Independent algebraic components of the traceless Weyl curvature tensor in `n` spacetime
    dimensions: `n (n + 1) (n + 2) (n - 3) / 12` (giving `0` for `n ≤ 3`, `10` for `n = 4`). -/
def weylTensorComponentCount (spacetimeDimension : ℕ) : ℕ :=
  spacetimeDimension * (spacetimeDimension + 1) * (spacetimeDimension + 2) *
    (spacetimeDimension - 3) / 12

/-- Propagating massless spin-2 graviton helicity polarizations `n (n - 3) / 2` in `n`
    spacetime dimensions (`0` for `n ≤ 3`, `2` for `n = 4`). -/
def gravitonPolarizationCount (spacetimeDimension : ℕ) : ℕ :=
  spacetimeDimension * (spacetimeDimension - 3) / 2

private theorem lagrange_identity_finite_sum {indexType : Type*}
    (domain : Finset indexType) (left right : indexType → ℝ) :
    ∑ first ∈ domain, ∑ second ∈ domain,
      (left first * right second - left second * right first) ^ 2 =
    2 * ((∑ first ∈ domain, left first ^ 2) * (∑ second ∈ domain, right second ^ 2) -
      (∑ first ∈ domain, left first * right first) ^ 2) := by
  have hExpand :
      ∑ first ∈ domain, ∑ second ∈ domain,
        (left first * right second - left second * right first) ^ 2 =
      (∑ first ∈ domain, ∑ second ∈ domain, left first ^ 2 * right second ^ 2) -
      2 * (∑ first ∈ domain, ∑ second ∈ domain,
        (left first * right first) * (left second * right second)) +
      (∑ first ∈ domain, ∑ second ∈ domain, left second ^ 2 * right first ^ 2) := by
    have hStep :
        ∑ first ∈ domain, ∑ second ∈ domain,
          (left first * right second - left second * right first) ^ 2 =
        ∑ first ∈ domain, ∑ second ∈ domain,
          ((left first ^ 2 * right second ^ 2 -
            2 * ((left first * right first) * (left second * right second))) +
            left second ^ 2 * right first ^ 2) := by
      refine Finset.sum_congr rfl fun first _ => Finset.sum_congr rfl fun second _ => ?_
      ring
    rw [hStep]
    simp only [Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.mul_sum]
  rw [hExpand]
  have hFirst :
      (∑ first ∈ domain, ∑ second ∈ domain, left first ^ 2 * right second ^ 2) =
      (∑ first ∈ domain, left first ^ 2) * (∑ second ∈ domain, right second ^ 2) := by
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun first _ => ?_
    rw [Finset.mul_sum]
  have hThird :
      (∑ first ∈ domain, ∑ second ∈ domain, left second ^ 2 * right first ^ 2) =
      (∑ first ∈ domain, left first ^ 2) * (∑ second ∈ domain, right second ^ 2) := by
    rw [Finset.sum_comm]
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun second _ => ?_
    rw [Finset.mul_sum]
  have hMiddle :
      (∑ first ∈ domain, ∑ second ∈ domain,
        (left first * right first) * (left second * right second)) =
      (∑ first ∈ domain, left first * right first) ^ 2 := by
    rw [sq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun first _ => ?_
    rw [Finset.mul_sum]
  rw [hFirst, hThird, hMiddle]
  ring

private theorem signature_euclidean_null_vectors_collinear (spacelikeCount : ℕ)
    (position momentum : Fin (spacelikeCount + 0) → ℝ)
    (hPositionNull : signatureInnerProduct spacelikeCount 0 position position = 0) :
    ∀ first second : Fin (spacelikeCount + 0),
      angularMomentumComponent position momentum first second = 0 := by
  have hSumZero : ∑ index : Fin (spacelikeCount + 0), position index ^ 2 = 0 := by
    have hRewrite :
        signatureInnerProduct spacelikeCount 0 position position =
        ∑ index : Fin (spacelikeCount + 0), position index ^ 2 := by
      unfold signatureInnerProduct signatureSign
      refine Finset.sum_congr rfl fun index _ => ?_
      simp [sq]
    linarith
  have hZero : ∀ index : Fin (spacelikeCount + 0), position index = 0 := by
    intro index
    have hSqZero : position index ^ 2 = 0 :=
      (Finset.sum_eq_zero_iff_of_nonneg (fun k _ => sq_nonneg (position k))).mp
        hSumZero index (Finset.mem_univ index)
    exact sq_eq_zero_iff.mp hSqZero
  intro first second
  unfold angularMomentumComponent
  rw [hZero first, hZero second]
  ring

private theorem signature_lorentzian_null_vectors_collinear (spacelikeCount : ℕ)
    (position momentum : Fin (spacelikeCount + 1) → ℝ)
    (hPositionNull : signatureInnerProduct spacelikeCount 1 position position = 0)
    (hMomentumNull : signatureInnerProduct spacelikeCount 1 momentum momentum = 0)
    (hOrthogonal : signatureInnerProduct spacelikeCount 1 position momentum = 0) :
    ∀ first second : Fin (spacelikeCount + 1),
      angularMomentumComponent position momentum first second = 0 := by
  let timeIndex : Fin (spacelikeCount + 1) := ⟨0, by omega⟩
  let spatialSet : Finset (Fin (spacelikeCount + 1)) := Finset.univ.erase timeIndex
  have hSplit : ∀ left right : Fin (spacelikeCount + 1) → ℝ,
      signatureInnerProduct spacelikeCount 1 left right =
      -(left timeIndex * right timeIndex) +
        ∑ index ∈ spatialSet, left index * right index := by
    intro left right
    unfold signatureInnerProduct
    rw [← Finset.add_sum_erase Finset.univ _ (Finset.mem_univ timeIndex)]
    have hTime :
        signatureSign 1 timeIndex * left timeIndex * right timeIndex =
        -(left timeIndex * right timeIndex) := by
      unfold signatureSign
      simp [timeIndex]
    have hSpace :
        ∑ index ∈ spatialSet, signatureSign 1 index * left index * right index =
        ∑ index ∈ spatialSet, left index * right index := by
      refine Finset.sum_congr rfl fun index hMem => ?_
      have hNotZero : index ≠ timeIndex := Finset.ne_of_mem_erase hMem
      have hValGe : ¬ (index.val < 1) := by
        intro hLt
        apply hNotZero
        apply Fin.ext
        change index.val = 0
        omega
      unfold signatureSign
      simp [hValGe]
    rw [hTime, hSpace]
  have hPosSpace : ∑ index ∈ spatialSet, position index ^ 2 = position timeIndex ^ 2 := by
    have hEq := hSplit position position
    rw [hPositionNull] at hEq
    have hSq : ∑ index ∈ spatialSet, position index ^ 2 =
        ∑ index ∈ spatialSet, position index * position index :=
      Finset.sum_congr rfl fun index _ => by ring
    linarith
  have hMomSpace : ∑ index ∈ spatialSet, momentum index ^ 2 = momentum timeIndex ^ 2 := by
    have hEq := hSplit momentum momentum
    rw [hMomentumNull] at hEq
    have hSq : ∑ index ∈ spatialSet, momentum index ^ 2 =
        ∑ index ∈ spatialSet, momentum index * momentum index :=
      Finset.sum_congr rfl fun index _ => by ring
    linarith
  have hDotSpace :
      ∑ index ∈ spatialSet, position index * momentum index =
      position timeIndex * momentum timeIndex := by
    have hEq := hSplit position momentum
    rw [hOrthogonal] at hEq
    linarith
  have hLagrangeZero :
      ∑ first ∈ spatialSet, ∑ second ∈ spatialSet,
        (position first * momentum second - position second * momentum first) ^ 2 = 0 := by
    rw [lagrange_identity_finite_sum spatialSet position momentum,
      hPosSpace, hMomSpace, hDotSpace]
    ring
  have hSpaceSpaceZero :
      ∀ first ∈ spatialSet, ∀ second ∈ spatialSet,
        position first * momentum second - position second * momentum first = 0 := by
    intro first hFirst second hSecond
    have hRowZero :
        ∑ inner ∈ spatialSet,
          (position first * momentum inner - position inner * momentum first) ^ 2 = 0 :=
      (Finset.sum_eq_zero_iff_of_nonneg (fun k _ =>
        Finset.sum_nonneg fun l _ => sq_nonneg _)).mp hLagrangeZero first hFirst
    have hEntryZero :
        (position first * momentum second - position second * momentum first) ^ 2 = 0 :=
      (Finset.sum_eq_zero_iff_of_nonneg (fun l _ => sq_nonneg _)).mp hRowZero second hSecond
    exact sq_eq_zero_iff.mp hEntryZero
  have hTimeSpaceSumZero :
      ∑ index ∈ spatialSet,
        (position timeIndex * momentum index - position index * momentum timeIndex) ^ 2 = 0 := by
    have hExpand :
        ∑ index ∈ spatialSet,
          (position timeIndex * momentum index - position index * momentum timeIndex) ^ 2 =
        position timeIndex ^ 2 * (∑ index ∈ spatialSet, momentum index ^ 2) -
        2 * (position timeIndex * momentum timeIndex) *
          (∑ index ∈ spatialSet, position index * momentum index) +
        momentum timeIndex ^ 2 * (∑ index ∈ spatialSet, position index ^ 2) := by
      have hRewrite :
          ∑ index ∈ spatialSet,
            (position timeIndex * momentum index - position index * momentum timeIndex) ^ 2 =
          ∑ index ∈ spatialSet,
            ((position timeIndex ^ 2 * momentum index ^ 2 -
              2 * (position timeIndex * momentum timeIndex) * (position index * momentum index)) +
              momentum timeIndex ^ 2 * position index ^ 2) := by
        refine Finset.sum_congr rfl fun index _ => ?_
        ring
      rw [hRewrite]
      simp only [Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.mul_sum]
    rw [hExpand, hPosSpace, hMomSpace, hDotSpace]
    ring
  have hTimeSpaceZero :
      ∀ index ∈ spatialSet,
        position timeIndex * momentum index - position index * momentum timeIndex = 0 := by
    intro index hMem
    have hEntryZero :
        (position timeIndex * momentum index - position index * momentum timeIndex) ^ 2 = 0 :=
      (Finset.sum_eq_zero_iff_of_nonneg (fun k _ => sq_nonneg _)).mp
        hTimeSpaceSumZero index hMem
    exact sq_eq_zero_iff.mp hEntryZero
  intro first second
  unfold angularMomentumComponent
  by_cases hFirst : first = timeIndex
  · by_cases hSecond : second = timeIndex
    · rw [hFirst, hSecond]; ring
    · rw [hFirst]
      exact hTimeSpaceZero second (Finset.mem_erase.mpr ⟨hSecond, Finset.mem_univ second⟩)
  · by_cases hSecond : second = timeIndex
    · rw [hSecond]
      have hNeg := hTimeSpaceZero first (Finset.mem_erase.mpr ⟨hFirst, Finset.mem_univ first⟩)
      linarith
    · exact hSpaceSpaceZero first (Finset.mem_erase.mpr ⟨hFirst, Finset.mem_univ first⟩)
        second (Finset.mem_erase.mpr ⟨hSecond, Finset.mem_univ second⟩)

private theorem signature_collinear_of_at_most_one_timelike
    (spacelikeCount timelikeCount : ℕ) (hTimelike : timelikeCount ≤ 1)
    (position momentum : Fin (spacelikeCount + timelikeCount) → ℝ)
    (hPositionNull : signatureInnerProduct spacelikeCount timelikeCount position position = 0)
    (hMomentumNull : signatureInnerProduct spacelikeCount timelikeCount momentum momentum = 0)
    (hOrthogonal : signatureInnerProduct spacelikeCount timelikeCount position momentum = 0) :
    ∀ first second : Fin (spacelikeCount + timelikeCount),
      angularMomentumComponent position momentum first second = 0 := by
  have hCases : timelikeCount = 0 ∨ timelikeCount = 1 := by omega
  rcases hCases with rfl | rfl
  · exact signature_euclidean_null_vectors_collinear spacelikeCount position momentum hPositionNull
  · exact signature_lorentzian_null_vectors_collinear spacelikeCount position momentum
      hPositionNull hMomentumNull hOrthogonal

private theorem signature_collinear_of_at_most_one_spacelike
    (spacelikeCount timelikeCount : ℕ) (hSpacelike : spacelikeCount ≤ 1)
    (position momentum : Fin (spacelikeCount + timelikeCount) → ℝ)
    (hPositionNull : signatureInnerProduct spacelikeCount timelikeCount position position = 0)
    (hMomentumNull : signatureInnerProduct spacelikeCount timelikeCount momentum momentum = 0)
    (hOrthogonal : signatureInnerProduct spacelikeCount timelikeCount position momentum = 0) :
    ∀ first second : Fin (spacelikeCount + timelikeCount),
      angularMomentumComponent position momentum first second = 0 := by
  let reindex : Fin (timelikeCount + spacelikeCount) ≃ Fin (spacelikeCount + timelikeCount) :=
    { toFun := fun i => ⟨(spacelikeCount + timelikeCount - 1) - i.val, by omega⟩
      invFun := fun i => ⟨(spacelikeCount + timelikeCount - 1) - i.val, by omega⟩
      left_inv := fun i => by apply Fin.ext; dsimp; omega
      right_inv := fun i => by apply Fin.ext; dsimp; omega }
  let flippedPosition : Fin (timelikeCount + spacelikeCount) → ℝ := fun i => position (reindex i)
  let flippedMomentum : Fin (timelikeCount + spacelikeCount) → ℝ := fun i => momentum (reindex i)
  have hInnerNeg : ∀ left right : Fin (spacelikeCount + timelikeCount) → ℝ,
      signatureInnerProduct timelikeCount spacelikeCount
        (fun i => left (reindex i)) (fun i => right (reindex i)) =
      -(signatureInnerProduct spacelikeCount timelikeCount left right) := by
    intro left right
    unfold signatureInnerProduct
    rw [← Finset.sum_neg_distrib]
    refine Fintype.sum_equiv reindex _ _ fun i => ?_
    unfold signatureSign
    by_cases hLt : i.val < spacelikeCount
    · have hNotLt : ¬ ((reindex i).val < timelikeCount) := by
        dsimp [reindex]; omega
      simp [hLt, hNotLt]
    · have hGe : (reindex i).val < timelikeCount := by
        dsimp [reindex]; omega
      simp [hLt, hGe]
  have hPosFlip : signatureInnerProduct timelikeCount spacelikeCount
      flippedPosition flippedPosition = 0 := by
    rw [hInnerNeg, hPositionNull]; ring
  have hMomFlip : signatureInnerProduct timelikeCount spacelikeCount
      flippedMomentum flippedMomentum = 0 := by
    rw [hInnerNeg, hMomentumNull]; ring
  have hOrthFlip : signatureInnerProduct timelikeCount spacelikeCount
      flippedPosition flippedMomentum = 0 := by
    rw [hInnerNeg, hOrthogonal]; ring
  have hFlipCollinear :=
    signature_collinear_of_at_most_one_timelike timelikeCount spacelikeCount hSpacelike
      flippedPosition flippedMomentum hPosFlip hMomFlip hOrthFlip
  intro first second
  have hApplied := hFlipCollinear (reindex.symm first) (reindex.symm second)
  simpa [angularMomentumComponent, flippedPosition, flippedMomentum] using hApplied

private theorem signature_collinear_implies_linearly_dependent {dimension : ℕ}
    (position momentum : Fin dimension → ℝ)
    (hCollinear : ∀ first second : Fin dimension,
      angularMomentumComponent position momentum first second = 0) :
    ∃ coefficientPosition coefficientMomentum : ℝ,
      (coefficientPosition ≠ 0 ∨ coefficientMomentum ≠ 0) ∧
      ∀ index : Fin dimension,
        coefficientPosition * position index + coefficientMomentum * momentum index = 0 := by
  by_cases hAllZero : ∀ index : Fin dimension, position index = 0
  · refine ⟨1, 0, Or.inl one_ne_zero, fun index => ?_⟩
    rw [hAllZero index]; ring
  · have hExists : ∃ pivot : Fin dimension, position pivot ≠ 0 := by
      by_contra hNone
      apply hAllZero
      intro index
      by_contra hNe
      exact hNone ⟨index, hNe⟩
    rcases hExists with ⟨pivot, hPivot⟩
    refine ⟨momentum pivot, -position pivot, Or.inr (neg_ne_zero.mpr hPivot), fun index => ?_⟩
    have hComp := hCollinear pivot index
    unfold angularMomentumComponent at hComp
    linarith

private theorem signature_noncollinear_null_two_plane_witness
    (spacelikeCount timelikeCount : ℕ)
    (hSpacelike : 2 ≤ spacelikeCount) (hTimelike : 2 ≤ timelikeCount) :
    ∃ position momentum : Fin (spacelikeCount + timelikeCount) → ℝ,
      signatureInnerProduct spacelikeCount timelikeCount position position = 0 ∧
      signatureInnerProduct spacelikeCount timelikeCount momentum momentum = 0 ∧
      signatureInnerProduct spacelikeCount timelikeCount position momentum = 0 ∧
      ∃ first second : Fin (spacelikeCount + timelikeCount),
        angularMomentumComponent position momentum first second ≠ 0 := by
  let timeZero : Fin (spacelikeCount + timelikeCount) := ⟨0, by omega⟩
  let timeOne : Fin (spacelikeCount + timelikeCount) := ⟨1, by omega⟩
  let spaceZero : Fin (spacelikeCount + timelikeCount) := ⟨timelikeCount, by omega⟩
  let spaceOne : Fin (spacelikeCount + timelikeCount) := ⟨timelikeCount + 1, by omega⟩
  let position : Fin (spacelikeCount + timelikeCount) → ℝ :=
    fun index => if index = timeZero ∨ index = spaceZero then 1 else 0
  let momentum : Fin (spacelikeCount + timelikeCount) → ℝ :=
    fun index => if index = timeOne ∨ index = spaceOne then 1 else 0
  have hTimeZeroNeSpaceZero : timeZero ≠ spaceZero := by
    intro hEq
    have := congrArg Fin.val hEq
    dsimp [timeZero, spaceZero] at this
    omega
  have hTimeOneNeSpaceOne : timeOne ≠ spaceOne := by
    intro hEq
    have := congrArg Fin.val hEq
    dsimp [timeOne, spaceOne] at this
    omega
  refine ⟨position, momentum, ?_, ?_, ?_, timeZero, timeOne, ?_⟩
  · unfold signatureInnerProduct
    rw [← Finset.add_sum_erase Finset.univ _ (Finset.mem_univ timeZero)]
    rw [← Finset.add_sum_erase _ _
      (Finset.mem_erase.mpr ⟨hTimeZeroNeSpaceZero.symm, Finset.mem_univ spaceZero⟩)]
    have hRestZero :
        ∑ index ∈ (Finset.univ.erase timeZero).erase spaceZero,
          signatureSign timelikeCount index * position index * position index = 0 := by
      refine Finset.sum_eq_zero fun index hMem => ?_
      have hNeSpace : index ≠ spaceZero := Finset.ne_of_mem_erase hMem
      have hNeTime : index ≠ timeZero := Finset.ne_of_mem_erase (Finset.mem_of_mem_erase hMem)
      simp [position, hNeTime, hNeSpace]
    rw [hRestZero]
    have hSignTime : signatureSign timelikeCount timeZero = -1 := by
      unfold signatureSign; dsimp [timeZero]; simp [show 0 < timelikeCount by omega]
    have hSignSpace : signatureSign timelikeCount spaceZero = 1 := by
      unfold signatureSign; dsimp [spaceZero]; simp
    simp [position, hSignTime, hSignSpace]
  · unfold signatureInnerProduct
    rw [← Finset.add_sum_erase Finset.univ _ (Finset.mem_univ timeOne)]
    rw [← Finset.add_sum_erase _ _
      (Finset.mem_erase.mpr ⟨hTimeOneNeSpaceOne.symm, Finset.mem_univ spaceOne⟩)]
    have hRestZero :
        ∑ index ∈ (Finset.univ.erase timeOne).erase spaceOne,
          signatureSign timelikeCount index * momentum index * momentum index = 0 := by
      refine Finset.sum_eq_zero fun index hMem => ?_
      have hNeSpace : index ≠ spaceOne := Finset.ne_of_mem_erase hMem
      have hNeTime : index ≠ timeOne := Finset.ne_of_mem_erase (Finset.mem_of_mem_erase hMem)
      simp [momentum, hNeTime, hNeSpace]
    rw [hRestZero]
    have hSignTime : signatureSign timelikeCount timeOne = -1 := by
      unfold signatureSign; dsimp [timeOne]; simp [show 1 < timelikeCount by omega]
    have hSignSpace : signatureSign timelikeCount spaceOne = 1 := by
      unfold signatureSign; dsimp [spaceOne]; simp [show ¬ (timelikeCount + 1 < timelikeCount) by omega]
    simp [momentum, hSignTime, hSignSpace]
  · unfold signatureInnerProduct
    refine Finset.sum_eq_zero fun index _ => ?_
    by_cases hPos : index = timeZero ∨ index = spaceZero
    · have hMomZero : momentum index = 0 := by
        have hNot : ¬ (index = timeOne ∨ index = spaceOne) := by
          rcases hPos with rfl | rfl <;>
          · rintro (hEq | hEq) <;>
            · have := congrArg Fin.val hEq
              dsimp [timeZero, timeOne, spaceZero, spaceOne] at this
              omega
        simp [momentum, hNot]
      simp [hMomZero]
    · simp [position, hPos]
  · unfold angularMomentumComponent
    have hPosAtZero : position timeZero = 1 := by simp [position]
    have hMomAtOne : momentum timeOne = 1 := by simp [momentum]
    have hPosAtOne : position timeOne = 0 := by
      have hNot : ¬ (timeOne = timeZero ∨ timeOne = spaceZero) := by
        rintro (hEq | hEq) <;>
        · have := congrArg Fin.val hEq
          dsimp [timeZero, timeOne, spaceZero] at this
          omega
      simp [position, hNot]
    have hMomAtZero : momentum timeZero = 0 := by
      have hNot : ¬ (timeZero = timeOne ∨ timeZero = spaceOne) := by
        rintro (hEq | hEq) <;>
        · have := congrArg Fin.val hEq
          dsimp [timeZero, timeOne, spaceOne] at this
          omega
      simp [momentum, hNot]
    rw [hPosAtZero, hMomAtOne, hPosAtOne, hMomAtZero]
    norm_num

private theorem signature_noncollinear_null_two_plane_equivalence
    (spacelikeCount timelikeCount : ℕ) :
    (∃ position momentum : Fin (spacelikeCount + timelikeCount) → ℝ,
      signatureInnerProduct spacelikeCount timelikeCount position position = 0 ∧
      signatureInnerProduct spacelikeCount timelikeCount momentum momentum = 0 ∧
      signatureInnerProduct spacelikeCount timelikeCount position momentum = 0 ∧
      ∃ first second : Fin (spacelikeCount + timelikeCount),
        angularMomentumComponent position momentum first second ≠ 0) ↔
    (2 ≤ spacelikeCount ∧ 2 ≤ timelikeCount) := by
  constructor
  · rintro ⟨position, momentum, hPos, hMom, hOrth, first, second, hNonzero⟩
    constructor
    · by_contra hLt
      exact hNonzero (signature_collinear_of_at_most_one_spacelike spacelikeCount timelikeCount
        (by omega) position momentum hPos hMom hOrth first second)
    · by_contra hLt
      exact hNonzero (signature_collinear_of_at_most_one_timelike spacelikeCount timelikeCount
        (by omega) position momentum hPos hMom hOrth first second)
  · rintro ⟨hSpacelike, hTimelike⟩
    exact signature_noncollinear_null_two_plane_witness spacelikeCount timelikeCount
      hSpacelike hTimelike

private theorem ambient_l52_integer_lattice_and_signature_diagonalization :
    isAmbientL52IntegerLatticeVector ambientL52SpacelikeNormalIntegerVector ∧
    isAmbientL52IntegerLatticeVector ambientL52NullIntegerVectorOne ∧
    isAmbientL52IntegerLatticeVector ambientL52NullIntegerVectorTwo ∧
    (fun index => (ambientL52SpacelikeNormalIntegerVector index : ℝ)) =
      ambientL52SpacelikeNormalVector ∧
    (fun index => (ambientL52NullIntegerVectorOne index : ℝ)) =
      ambientL52NullVectorOne ∧
    (fun index => (ambientL52NullIntegerVectorTwo index : ℝ)) =
      ambientL52NullVectorTwo ∧
    (∀ left right : Fin 7 → ℝ,
      ambientL52GramInnerProduct left right =
      signatureInnerProduct 5 2
        (ambientL52ToSignatureFiveTwo left)
        (ambientL52ToSignatureFiveTwo right)) ∧
    (∀ vector : Fin 7 → ℝ,
      signatureFiveTwoToAmbientL52 (ambientL52ToSignatureFiveTwo vector) = vector) ∧
    (∀ coordinates : Fin (5 + 2) → ℝ,
      ambientL52ToSignatureFiveTwo (signatureFiveTwoToAmbientL52 coordinates) = coordinates) ∧
    (∀ coordinates : Fin (4 + 2) → ℝ,
      ambientL52GramInnerProduct (signatureFourTwoToAmbientL52 coordinates)
        ambientL52SpacelikeNormalVector = 0) ∧
    (∀ left right : Fin 7 → ℝ,
      ambientL52GramInnerProduct left ambientL52SpacelikeNormalVector = 0 →
      ambientL52GramInnerProduct right ambientL52SpacelikeNormalVector = 0 →
      ambientL52GramInnerProduct left right =
      signatureInnerProduct 4 2
        (ambientL52ToSignatureFourTwo left)
        (ambientL52ToSignatureFourTwo right)) ∧
    (∀ vector : Fin 7 → ℝ,
      ambientL52GramInnerProduct vector ambientL52SpacelikeNormalVector = 0 →
      signatureFourTwoToAmbientL52 (ambientL52ToSignatureFourTwo vector) = vector) ∧
    (∀ coordinates : Fin (4 + 2) → ℝ,
      ambientL52ToSignatureFourTwo (signatureFourTwoToAmbientL52 coordinates) = coordinates) := by
  have hSqrt2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hSqrt2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSqrt2Pow4 : Real.sqrt 2 ^ 4 = 4 := by
    rw [show (4 : ℕ) = 2 * 2 by rfl, pow_mul, hSqrt2Sq]
    norm_num
  refine ⟨⟨1, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · funext index
    fin_cases index <;>
      simp [ambientL52SpacelikeNormalIntegerVector, ambientL52SpacelikeNormalVector]
  · funext index
    fin_cases index <;>
      simp [ambientL52NullIntegerVectorOne, ambientL52NullVectorOne]
  · funext index
    fin_cases index <;>
      simp [ambientL52NullIntegerVectorTwo, ambientL52NullVectorTwo]
  · intro left right
    unfold ambientL52GramInnerProduct signatureInnerProduct ambientL52ToSignatureFiveTwo
    rw [Fin.sum_univ_seven]
    simp [signatureSign]
    field_simp [hSqrt2Ne]
    rw [hSqrt2Sq, hSqrt2Pow4]
    ring
  · intro vector
    funext index
    fin_cases index <;>
      simp [signatureFiveTwoToAmbientL52, ambientL52ToSignatureFiveTwo]
    · field_simp [hSqrt2Ne]; ring_nf; rw [hSqrt2Sq]; ring
    · field_simp [hSqrt2Ne]; ring_nf; rw [hSqrt2Sq]
    · field_simp [hSqrt2Ne]; ring_nf; rw [hSqrt2Sq]
    · ring
  · intro coordinates
    funext index
    fin_cases index <;>
      simp [ambientL52ToSignatureFiveTwo, signatureFiveTwoToAmbientL52]
    · field_simp [hSqrt2Ne]; ring_nf; rw [hSqrt2Sq]; ring
    · field_simp [hSqrt2Ne]; ring_nf; rw [hSqrt2Sq]
    · field_simp [hSqrt2Ne]; ring_nf; rw [hSqrt2Sq]
    · field_simp [hSqrt2Ne]; ring_nf; rw [hSqrt2Sq]; ring
  · intro coordinates
    simp [ambientL52GramInnerProduct, signatureFourTwoToAmbientL52,
      ambientL52SpacelikeNormalVector]
    ring
  · intro left right hLeftOrth hRightOrth
    have hLeftEq : left 0 = left 6 := by
      simp [ambientL52GramInnerProduct, ambientL52SpacelikeNormalVector] at hLeftOrth
      linarith
    have hRightEq : right 0 = right 6 := by
      simp [ambientL52GramInnerProduct, ambientL52SpacelikeNormalVector] at hRightOrth
      linarith
    unfold ambientL52GramInnerProduct signatureInnerProduct ambientL52ToSignatureFourTwo
    rw [Fin.sum_univ_six]
    simp [signatureSign, hLeftEq, hRightEq]
    field_simp [hSqrt2Ne]
    rw [hSqrt2Sq]
    ring
  · intro vector hOrth
    have hEq : vector 0 = vector 6 := by
      simp [ambientL52GramInnerProduct, ambientL52SpacelikeNormalVector] at hOrth
      linarith
    funext index
    fin_cases index <;>
      simp [signatureFourTwoToAmbientL52, ambientL52ToSignatureFourTwo, hEq]
    · ring
    · field_simp [hSqrt2Ne]; rw [hSqrt2Sq]; ring
    · field_simp [hSqrt2Ne]; rw [hSqrt2Sq]; ring
    · ring
  · intro coordinates
    funext index
    fin_cases index <;>
      simp [ambientL52ToSignatureFourTwo, signatureFourTwoToAmbientL52]
    · ring
    · field_simp [hSqrt2Ne]; rw [hSqrt2Sq]; ring
    · field_simp [hSqrt2Ne]; rw [hSqrt2Sq]; ring

private theorem ambient_l52_and_l42_null_two_plane_witness :
    ambientL52GramInnerProduct ambientL52SpacelikeNormalVector ambientL52SpacelikeNormalVector = 2 ∧
    ambientL52GramInnerProduct ambientL52NullVectorOne ambientL52SpacelikeNormalVector = 0 ∧
    ambientL52GramInnerProduct ambientL52NullVectorTwo ambientL52SpacelikeNormalVector = 0 ∧
    ambientL52GramInnerProduct ambientL52NullVectorOne ambientL52NullVectorOne = 0 ∧
    ambientL52GramInnerProduct ambientL52NullVectorTwo ambientL52NullVectorTwo = 0 ∧
    ambientL52GramInnerProduct ambientL52NullVectorOne ambientL52NullVectorTwo = 0 ∧
    angularMomentumComponent ambientL52NullVectorOne ambientL52NullVectorTwo 0 4 = 1 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
    simp [ambientL52GramInnerProduct, ambientL52SpacelikeNormalVector,
      ambientL52NullVectorOne, ambientL52NullVectorTwo, angularMomentumComponent] <;>
    norm_num

private theorem symplectic_null_cone_position_lift_has_deriv_at
    (shadowSpacelike : ℕ)
    (shadowPosition : Fin (shadowSpacelike + 1) → ℝ)
    (axis : Fin (shadowSpacelike + 1))
    (index : Fin ((shadowSpacelike + 1) + 2)) :
    HasDerivAt
      (fun coordinate : ℝ =>
        symplecticNullConePositionLift shadowSpacelike
          (Function.update shadowPosition axis coordinate) index)
      (symplecticNullConeTangentVector shadowSpacelike shadowPosition axis index)
      (shadowPosition axis) := by
  let restNormSquared : ℝ :=
    ∑ other ∈ Finset.univ.erase axis,
      signatureSign 1 other * shadowPosition other * shadowPosition other
  have hNormEq : ∀ coordinate : ℝ,
      signatureInnerProduct shadowSpacelike 1
        (Function.update shadowPosition axis coordinate)
        (Function.update shadowPosition axis coordinate) =
      signatureSign 1 axis * coordinate ^ 2 + restNormSquared := by
    intro coordinate
    unfold signatureInnerProduct
    rw [← Finset.add_sum_erase Finset.univ _ (Finset.mem_univ axis)]
    have hRest :
        ∑ other ∈ Finset.univ.erase axis,
          signatureSign 1 other *
            Function.update shadowPosition axis coordinate other *
            Function.update shadowPosition axis coordinate other =
        restNormSquared := by
      refine Finset.sum_congr rfl fun other hMem => ?_
      have hNe : other ≠ axis := Finset.ne_of_mem_erase hMem
      simp [Function.update_of_ne hNe]
    rw [hRest, Function.update_self]
    ring
  have hNormDeriv :
      HasDerivAt
        (fun coordinate : ℝ =>
          signatureInnerProduct shadowSpacelike 1
            (Function.update shadowPosition axis coordinate)
            (Function.update shadowPosition axis coordinate))
        (2 * (signatureSign 1 axis * shadowPosition axis))
        (shadowPosition axis) := by
    have hFun :
        (fun coordinate : ℝ =>
          signatureInnerProduct shadowSpacelike 1
            (Function.update shadowPosition axis coordinate)
            (Function.update shadowPosition axis coordinate)) =
        (fun coordinate : ℝ => signatureSign 1 axis * coordinate ^ 2 + restNormSquared) := by
      funext coordinate
      exact hNormEq coordinate
    rw [hFun]
    have hBase :
        HasDerivAt
          (fun coordinate : ℝ => signatureSign 1 axis * coordinate ^ 2 + restNormSquared)
          (signatureSign 1 axis * ((2 : ℕ) * shadowPosition axis ^ (2 - 1)))
          (shadowPosition axis) :=
      ((hasDerivAt_pow 2 (shadowPosition axis)).const_mul (signatureSign 1 axis)).add_const
        restNormSquared
    convert hBase using 1
    ring
  unfold symplecticNullConePositionLift symplecticNullConeTangentVector
  by_cases hZero : index.val = 0
  · simp only [hZero, ↓reduceDIte, ↓reduceIte]
    have hStep := (hNormDeriv.const_add (1 : ℝ)).div_const (2 : ℝ)
    convert hStep using 1
    ring
  · by_cases hMiddle : index.val < shadowSpacelike + 2
    · simp only [hZero, ↓reduceDIte, ↓reduceIte, hMiddle]
      by_cases hEqVal : index.val - 1 = axis.val
      · simp only [hEqVal, ↓reduceIte, Function.update_self]
        exact hasDerivAt_id' (shadowPosition axis)
      · have hIdxNe : (⟨index.val - 1, by omega⟩ : Fin (shadowSpacelike + 1)) ≠ axis :=
          fun hEq => hEqVal (congrArg Fin.val hEq)
        simp only [hEqVal, ↓reduceIte, Function.update_of_ne hIdxNe]
        exact hasDerivAt_const (shadowPosition axis) _
    · simp only [hZero, ↓reduceDIte, ↓reduceIte, hMiddle]
      have hStep := ((hasDerivAt_const (shadowPosition axis) (1 : ℝ)).sub hNormDeriv).div_const (2 : ℝ)
      convert hStep using 1
      ring

private theorem signature_inner_product_split_outer_pair (shadowSpacelike : ℕ)
    (left right : Fin ((shadowSpacelike + 1) + 2) → ℝ) :
    signatureInnerProduct (shadowSpacelike + 1) 2 left right =
    -(left ⟨0, by omega⟩ * right ⟨0, by omega⟩) +
      left ⟨shadowSpacelike + 2, by omega⟩ * right ⟨shadowSpacelike + 2, by omega⟩ +
      signatureInnerProduct shadowSpacelike 1
        (fun i => left ⟨i.val + 1, by omega⟩)
        (fun i => right ⟨i.val + 1, by omega⟩) := by
  let zeroIndex : Fin ((shadowSpacelike + 1) + 2) := ⟨0, by omega⟩
  let lastIndex : Fin ((shadowSpacelike + 1) + 2) := ⟨shadowSpacelike + 2, by omega⟩
  have hNe : lastIndex ≠ zeroIndex := by
    intro hEq
    have := congrArg Fin.val hEq
    dsimp [zeroIndex, lastIndex] at this
    omega
  unfold signatureInnerProduct
  rw [← Finset.add_sum_erase Finset.univ _ (Finset.mem_univ zeroIndex)]
  rw [← Finset.add_sum_erase _ _
    (Finset.mem_erase.mpr ⟨hNe, Finset.mem_univ lastIndex⟩)]
  have hZeroTerm :
      signatureSign 2 zeroIndex * left zeroIndex * right zeroIndex =
      -(left zeroIndex * right zeroIndex) := by
    unfold signatureSign
    simp [zeroIndex]
  have hLastTerm :
      signatureSign 2 lastIndex * left lastIndex * right lastIndex =
      left lastIndex * right lastIndex := by
    unfold signatureSign
    have hGe : ¬ (lastIndex.val < 2) := by dsimp [lastIndex]; omega
    simp [hGe]
  have hMiddleSum :
      ∑ index ∈ (Finset.univ.erase zeroIndex).erase lastIndex,
        signatureSign 2 index * left index * right index =
      ∑ inner : Fin (shadowSpacelike + 1),
        signatureSign 1 inner * left ⟨inner.val + 1, by omega⟩ *
          right ⟨inner.val + 1, by omega⟩ := by
    refine Finset.sum_bij (fun (index : Fin ((shadowSpacelike + 1) + 2)) hMem =>
        (⟨index.val - 1, by
          have h1 : index ≠ lastIndex := Finset.ne_of_mem_erase hMem
          have h2 : index ≠ zeroIndex := Finset.ne_of_mem_erase (Finset.mem_of_mem_erase hMem)
          have h1v : index.val ≠ shadowSpacelike + 2 := fun hv => h1 (Fin.ext hv)
          have h2v : index.val ≠ 0 := fun hv => h2 (Fin.ext hv)
          omega⟩ : Fin (shadowSpacelike + 1))) ?_ ?_ ?_ ?_
    · intro _ _; exact Finset.mem_univ _
    · intro a ha b hb hEq
      have ha2 : a ≠ zeroIndex := Finset.ne_of_mem_erase (Finset.mem_of_mem_erase ha)
      have hb2 : b ≠ zeroIndex := Finset.ne_of_mem_erase (Finset.mem_of_mem_erase hb)
      have hav : a.val ≠ 0 := fun hv => ha2 (Fin.ext hv)
      have hbv : b.val ≠ 0 := fun hv => hb2 (Fin.ext hv)
      have hVal := congrArg Fin.val hEq
      dsimp at hVal
      exact Fin.ext (by omega)
    · intro inner _
      refine ⟨⟨inner.val + 1, by omega⟩, ?_, ?_⟩
      · refine Finset.mem_erase.mpr ⟨?_, Finset.mem_erase.mpr ⟨?_, Finset.mem_univ _⟩⟩
        · intro hEq; have := congrArg Fin.val hEq; dsimp [lastIndex] at this; omega
        · intro hEq; have := congrArg Fin.val hEq; dsimp [zeroIndex] at this; omega
      · exact Fin.ext (Nat.add_sub_cancel inner.val 1)
    · intro index hMem
      have h2 : index ≠ zeroIndex := Finset.ne_of_mem_erase (Finset.mem_of_mem_erase hMem)
      have h2v : index.val ≠ 0 := fun hv => h2 (Fin.ext hv)
      have hIdx : (⟨index.val - 1 + 1, by omega⟩ : Fin ((shadowSpacelike + 1) + 2)) = index := by
        apply Fin.ext; dsimp; omega
      rw [hIdx]
      unfold signatureSign
      have hCmp : (index.val < 2) ↔ (index.val - 1 < 1) := by omega
      simp [hCmp]
  rw [hZeroTerm, hLastTerm, hMiddleSum]
  ring

private theorem symplectic_null_cone_lift_satisfies_constraints_and_metric
    (shadowSpacelike : ℕ)
    (shadowPosition shadowMomentum : Fin (shadowSpacelike + 1) → ℝ)
    (hShadowMassless : signatureInnerProduct shadowSpacelike 1 shadowMomentum shadowMomentum = 0) :
    let liftedPosition := symplecticNullConePositionLift shadowSpacelike shadowPosition
    let liftedMomentum := symplecticNullConeMomentumLift shadowSpacelike shadowPosition shadowMomentum
    signatureInnerProduct (shadowSpacelike + 1) 2 liftedPosition liftedPosition = 0 ∧
    signatureInnerProduct (shadowSpacelike + 1) 2 liftedMomentum liftedMomentum = 0 ∧
    signatureInnerProduct (shadowSpacelike + 1) 2 liftedPosition liftedMomentum = 0 ∧
    (∀ (axis : Fin (shadowSpacelike + 1)) (index : Fin ((shadowSpacelike + 1) + 2)),
      HasDerivAt
        (fun coordinate : ℝ =>
          symplecticNullConePositionLift shadowSpacelike
            (Function.update shadowPosition axis coordinate) index)
        (symplecticNullConeTangentVector shadowSpacelike shadowPosition axis index)
        (shadowPosition axis)) ∧
    (∀ axisFirst axisSecond : Fin (shadowSpacelike + 1),
      signatureInnerProduct (shadowSpacelike + 1) 2
        (symplecticNullConeTangentVector shadowSpacelike shadowPosition axisFirst)
        (symplecticNullConeTangentVector shadowSpacelike shadowPosition axisSecond) =
      if axisFirst = axisSecond then signatureSign 1 axisFirst else 0) ∧
    (∀ axis : Fin (shadowSpacelike + 1),
      angularMomentumComponent liftedPosition liftedMomentum
        ⟨0, by omega⟩ ⟨axis.val + 1, by omega⟩ +
      angularMomentumComponent liftedPosition liftedMomentum
        ⟨shadowSpacelike + 2, by omega⟩ ⟨axis.val + 1, by omega⟩ =
      shadowMomentum axis) ∧
    (∀ axis : Fin (shadowSpacelike + 1),
      shadowMomentum axis ≠ 0 →
      ∃ first second : Fin ((shadowSpacelike + 1) + 2),
        angularMomentumComponent liftedPosition liftedMomentum first second ≠ 0) := by
  intro liftedPosition liftedMomentum
  have hPosZero :
      liftedPosition ⟨0, by omega⟩ =
      (1 + signatureInnerProduct shadowSpacelike 1 shadowPosition shadowPosition) / 2 := by
    simp [liftedPosition, symplecticNullConePositionLift]
  have hPosLast :
      liftedPosition ⟨shadowSpacelike + 2, by omega⟩ =
      (1 - signatureInnerProduct shadowSpacelike 1 shadowPosition shadowPosition) / 2 := by
    simp [liftedPosition, symplecticNullConePositionLift]
  have hPosMid : ∀ i : Fin (shadowSpacelike + 1),
      liftedPosition ⟨i.val + 1, by omega⟩ = shadowPosition i := by
    intro i
    simp [liftedPosition, symplecticNullConePositionLift, show i.val + 1 < shadowSpacelike + 2 by omega]
  have hMomZero :
      liftedMomentum ⟨0, by omega⟩ =
      signatureInnerProduct shadowSpacelike 1 shadowPosition shadowMomentum := by
    simp [liftedMomentum, symplecticNullConeMomentumLift]
  have hMomLast :
      liftedMomentum ⟨shadowSpacelike + 2, by omega⟩ =
      -(signatureInnerProduct shadowSpacelike 1 shadowPosition shadowMomentum) := by
    simp [liftedMomentum, symplecticNullConeMomentumLift]
  have hMomMid : ∀ i : Fin (shadowSpacelike + 1),
      liftedMomentum ⟨i.val + 1, by omega⟩ = shadowMomentum i := by
    intro i
    simp [liftedMomentum, symplecticNullConeMomentumLift, show i.val + 1 < shadowSpacelike + 2 by omega]
  have hBivectorSum : ∀ axis : Fin (shadowSpacelike + 1),
      angularMomentumComponent liftedPosition liftedMomentum
        ⟨0, by omega⟩ ⟨axis.val + 1, by omega⟩ +
      angularMomentumComponent liftedPosition liftedMomentum
        ⟨shadowSpacelike + 2, by omega⟩ ⟨axis.val + 1, by omega⟩ =
      shadowMomentum axis := by
    intro axis
    unfold angularMomentumComponent
    rw [hPosZero, hPosLast, hPosMid axis, hMomZero, hMomLast, hMomMid axis]
    ring
  refine ⟨?_, ?_, ?_,
    symplectic_null_cone_position_lift_has_deriv_at shadowSpacelike shadowPosition,
    ?_, hBivectorSum, ?_⟩
  · rw [signature_inner_product_split_outer_pair]
    simp only [hPosZero, hPosLast, hPosMid]
    ring
  · rw [signature_inner_product_split_outer_pair]
    simp only [hMomZero, hMomLast, hMomMid, hShadowMassless]
    ring
  · rw [signature_inner_product_split_outer_pair]
    simp only [hPosZero, hPosLast, hPosMid, hMomZero, hMomLast, hMomMid]
    ring
  · intro axisFirst axisSecond
    rw [signature_inner_product_split_outer_pair]
    have hTanZero : ∀ axis : Fin (shadowSpacelike + 1),
        symplecticNullConeTangentVector shadowSpacelike shadowPosition axis ⟨0, by omega⟩ =
        signatureSign 1 axis * shadowPosition axis := by
      intro axis
      simp [symplecticNullConeTangentVector]
    have hTanLast : ∀ axis : Fin (shadowSpacelike + 1),
        symplecticNullConeTangentVector shadowSpacelike shadowPosition axis
          ⟨shadowSpacelike + 2, by omega⟩ =
        -(signatureSign 1 axis * shadowPosition axis) := by
      intro axis
      simp [symplecticNullConeTangentVector]
    have hTanMid : ∀ (axis i : Fin (shadowSpacelike + 1)),
        symplecticNullConeTangentVector shadowSpacelike shadowPosition axis ⟨i.val + 1, by omega⟩ =
        if i = axis then 1 else 0 := by
      intro axis i
      unfold symplecticNullConeTangentVector
      have hNotZero : ¬ (i.val + 1 = 0) := by omega
      have hLt : i.val + 1 < shadowSpacelike + 2 := by omega
      simp only [hNotZero, ↓reduceIte, hLt, Nat.add_sub_cancel]
      by_cases hEq : i = axis
      · subst hEq; simp
      · have hValNe : i.val ≠ axis.val := fun hv => hEq (Fin.ext hv)
        simp [hEq, hValNe]
    rw [hTanZero axisFirst, hTanZero axisSecond, hTanLast axisFirst, hTanLast axisSecond]
    have hInnerDiag :
        signatureInnerProduct shadowSpacelike 1
          (fun i => symplecticNullConeTangentVector shadowSpacelike shadowPosition axisFirst
            ⟨i.val + 1, by omega⟩)
          (fun i => symplecticNullConeTangentVector shadowSpacelike shadowPosition axisSecond
            ⟨i.val + 1, by omega⟩) =
        if axisFirst = axisSecond then signatureSign 1 axisFirst else 0 := by
      unfold signatureInnerProduct
      simp_rw [hTanMid]
      rw [Finset.sum_eq_single axisFirst]
      · by_cases hEq : axisFirst = axisSecond
        · simp [hEq]
        · simp [hEq]
      · intro i _ hNe
        simp [hNe]
      · intro hAbs
        exact False.elim (hAbs (Finset.mem_univ axisFirst))
    rw [hInnerDiag]
    ring
  · intro axis hNonzero
    by_cases hZero0 :
        angularMomentumComponent liftedPosition liftedMomentum
          ⟨0, by omega⟩ ⟨axis.val + 1, by omega⟩ = 0
    · refine ⟨⟨shadowSpacelike + 2, by omega⟩, ⟨axis.val + 1, by omega⟩, ?_⟩
      have hSum := hBivectorSum axis
      rw [hZero0, zero_add] at hSum
      rw [hSum]
      exact hNonzero
    · exact ⟨⟨0, by omega⟩, ⟨axis.val + 1, by omega⟩, hZero0⟩

private theorem ehrenfest_higher_dimension_derivatives (spatialDimension : ℕ)
    (hDim : 3 ≤ spatialDimension)
    (angularMomentum gravitationalStrength radius : ℝ) (hRadius : radius ≠ 0) :
    HasDerivAt
      (ehrenfestEffectivePotentialHigherDimension spatialDimension
        angularMomentum gravitationalStrength)
      (ehrenfestEffectivePotentialFirstDerivative spatialDimension
        angularMomentum gravitationalStrength radius)
      radius ∧
    HasDerivAt
      (ehrenfestEffectivePotentialFirstDerivative spatialDimension
        angularMomentum gravitationalStrength)
      (ehrenfestEffectivePotentialSecondDerivative spatialDimension
        angularMomentum gravitationalStrength radius)
      radius ∧
    (ehrenfestEffectivePotentialFirstDerivative spatialDimension
        angularMomentum gravitationalStrength radius = 0 →
      ehrenfestEffectivePotentialSecondDerivative spatialDimension
        angularMomentum gravitationalStrength radius =
      ehrenfestCircularOrbitStabilityValue spatialDimension angularMomentum radius) := by
  have hDimSubNe : (spatialDimension : ℝ) - 2 ≠ 0 := by
    have : (3 : ℝ) ≤ (spatialDimension : ℝ) := by exact_mod_cast hDim
    linarith
  have hDimCastSub2 : ((spatialDimension - 2 : ℕ) : ℝ) = (spatialDimension : ℝ) - 2 := by
    rw [Nat.cast_sub (by omega)]; norm_num
  have hDimCastSub1 : ((spatialDimension - 1 : ℕ) : ℝ) = (spatialDimension : ℝ) - 1 := by
    rw [Nat.cast_sub (by omega)]; norm_num
  have hPow2Ne : radius ^ 2 ≠ 0 := pow_ne_zero 2 hRadius
  have hPow3Ne : radius ^ 3 ≠ 0 := pow_ne_zero 3 hRadius
  have hPow4Ne : radius ^ 4 ≠ 0 := pow_ne_zero 4 hRadius
  have hPowSub2Ne : radius ^ (spatialDimension - 2) ≠ 0 := pow_ne_zero _ hRadius
  have hPowSub1Ne : radius ^ (spatialDimension - 1) ≠ 0 := pow_ne_zero _ hRadius
  have hPowDimNe : radius ^ spatialDimension ≠ 0 := pow_ne_zero _ hRadius
  have hPowSub1Split : radius ^ (spatialDimension - 1) = radius ^ (spatialDimension - 2) * radius := by
    rw [← pow_succ, show spatialDimension - 2 + 1 = spatialDimension - 1 by omega]
  have hPowDimSplit : radius ^ spatialDimension = radius ^ (spatialDimension - 1) * radius := by
    rw [← pow_succ, show spatialDimension - 1 + 1 = spatialDimension by omega]
  refine ⟨?_, ?_, ?_⟩
  · have hTerm1 :
        HasDerivAt (fun r : ℝ => angularMomentum ^ 2 / (2 * r ^ 2))
          (-(angularMomentum ^ 2) / radius ^ 3) radius := by
      have hDen : HasDerivAt (fun r : ℝ => 2 * r ^ 2) (2 * ((2 : ℕ) * radius ^ (2 - 1))) radius :=
        (hasDerivAt_pow 2 radius).const_mul 2
      have hQuot := (hasDerivAt_const radius (angularMomentum ^ 2)).div hDen
        (mul_ne_zero (by norm_num) hPow2Ne)
      convert hQuot using 1
      field_simp [hRadius]
      ring
    have hTerm2 :
        HasDerivAt
          (fun r : ℝ =>
            gravitationalStrength / (((spatialDimension : ℝ) - 2) * r ^ (spatialDimension - 2)))
          (-(gravitationalStrength / radius ^ (spatialDimension - 1))) radius := by
      have hDen :
          HasDerivAt
            (fun r : ℝ => ((spatialDimension : ℝ) - 2) * r ^ (spatialDimension - 2))
            (((spatialDimension : ℝ) - 2) *
              (((spatialDimension - 2 : ℕ) : ℝ) * radius ^ (spatialDimension - 2 - 1))) radius :=
        (hasDerivAt_pow (spatialDimension - 2) radius).const_mul ((spatialDimension : ℝ) - 2)
      have hQuot := (hasDerivAt_const radius gravitationalStrength).div hDen
        (mul_ne_zero hDimSubNe hPowSub2Ne)
      convert hQuot using 1
      have hPowRel : radius ^ (spatialDimension - 2) = radius ^ (spatialDimension - 2 - 1) * radius := by
        rw [← pow_succ, show spatialDimension - 2 - 1 + 1 = spatialDimension - 2 by omega]
      rw [hDimCastSub2, hPowSub1Split]
      have hSub3Ne : radius ^ (spatialDimension - 2 - 1) ≠ 0 := pow_ne_zero _ hRadius
      rw [hPowRel]
      field_simp [hDimSubNe, hSub3Ne, hRadius]
      ring
    have hDiff := hTerm1.sub hTerm2
    have hFun :
        ehrenfestEffectivePotentialHigherDimension spatialDimension
          angularMomentum gravitationalStrength =
        (fun r : ℝ => angularMomentum ^ 2 / (2 * r ^ 2)) -
          (fun r : ℝ =>
            gravitationalStrength /
              (((spatialDimension : ℝ) - 2) * r ^ (spatialDimension - 2))) := by
      funext r; rfl
    rw [hFun]
    convert hDiff using 1
    unfold ehrenfestEffectivePotentialFirstDerivative
    ring
  · have hTerm1 :
        HasDerivAt (fun r : ℝ => -(angularMomentum ^ 2) / r ^ 3)
          (3 * angularMomentum ^ 2 / radius ^ 4) radius := by
      have hDen := hasDerivAt_pow 3 radius
      have hQuot := (hasDerivAt_const radius (-(angularMomentum ^ 2))).div hDen hPow3Ne
      convert hQuot using 1
      field_simp [hRadius]
      ring
    have hTerm2 :
        HasDerivAt (fun r : ℝ => gravitationalStrength / r ^ (spatialDimension - 1))
          (-(((spatialDimension : ℝ) - 1) * gravitationalStrength / radius ^ spatialDimension))
          radius := by
      have hDen := hasDerivAt_pow (spatialDimension - 1) radius
      have hQuot := (hasDerivAt_const radius gravitationalStrength).div hDen hPowSub1Ne
      convert hQuot using 1
      have hSubEq : spatialDimension - 1 - 1 = spatialDimension - 2 := by omega
      rw [hSubEq, hDimCastSub1, hPowDimSplit, hPowSub1Split]
      field_simp [hPowSub2Ne, hRadius]
      ring
    have hSum := hTerm1.add hTerm2
    have hFun :
        ehrenfestEffectivePotentialFirstDerivative spatialDimension
          angularMomentum gravitationalStrength =
        (fun r : ℝ => -(angularMomentum ^ 2) / r ^ 3) +
          (fun r : ℝ => gravitationalStrength / r ^ (spatialDimension - 1)) := by
      funext r; rfl
    rw [hFun]
    convert hSum using 1
    unfold ehrenfestEffectivePotentialSecondDerivative
    ring
  · intro hEquilibrium
    unfold ehrenfestEffectivePotentialFirstDerivative at hEquilibrium
    unfold ehrenfestEffectivePotentialSecondDerivative ehrenfestCircularOrbitStabilityValue
    rw [neg_div] at hEquilibrium
    have hBalance : gravitationalStrength / radius ^ (spatialDimension - 1) =
        angularMomentum ^ 2 / radius ^ 3 := by
      linarith
    have hDivStep :
        gravitationalStrength / radius ^ spatialDimension =
        angularMomentum ^ 2 / radius ^ 4 := by
      rw [hPowDimSplit, ← div_div, hBalance]
      field_simp [hRadius]
    have hMul :
        ((spatialDimension : ℝ) - 1) * gravitationalStrength / radius ^ spatialDimension =
        ((spatialDimension : ℝ) - 1) * (gravitationalStrength / radius ^ spatialDimension) := by
      ring
    rw [hMul, hDivStep]
    field_simp [hPow4Ne]
    ring

private theorem ehrenfest_two_dimension_derivatives
    (angularMomentum gravitationalStrength radius : ℝ) (hRadiusPos : 0 < radius) :
    HasDerivAt
      (ehrenfestEffectivePotentialTwoDimension angularMomentum gravitationalStrength)
      (ehrenfestEffectivePotentialFirstDerivative 2 angularMomentum gravitationalStrength radius)
      radius ∧
    HasDerivAt
      (ehrenfestEffectivePotentialFirstDerivative 2 angularMomentum gravitationalStrength)
      (ehrenfestEffectivePotentialSecondDerivative 2 angularMomentum gravitationalStrength radius)
      radius ∧
    (ehrenfestEffectivePotentialFirstDerivative 2 angularMomentum gravitationalStrength radius = 0 →
      ehrenfestEffectivePotentialSecondDerivative 2 angularMomentum gravitationalStrength radius =
      ehrenfestCircularOrbitStabilityValue 2 angularMomentum radius) := by
  have hRadius : radius ≠ 0 := ne_of_gt hRadiusPos
  have hPow2Ne : radius ^ 2 ≠ 0 := pow_ne_zero 2 hRadius
  have hPow3Ne : radius ^ 3 ≠ 0 := pow_ne_zero 3 hRadius
  have hPow4Ne : radius ^ 4 ≠ 0 := pow_ne_zero 4 hRadius
  refine ⟨?_, ?_, ?_⟩
  · have hTerm1 :
        HasDerivAt (fun r : ℝ => angularMomentum ^ 2 / (2 * r ^ 2))
          (-(angularMomentum ^ 2) / radius ^ 3) radius := by
      have hDen : HasDerivAt (fun r : ℝ => 2 * r ^ 2) (2 * ((2 : ℕ) * radius ^ (2 - 1))) radius :=
        (hasDerivAt_pow 2 radius).const_mul 2
      have hQuot := (hasDerivAt_const radius (angularMomentum ^ 2)).div hDen
        (mul_ne_zero (by norm_num) hPow2Ne)
      convert hQuot using 1
      field_simp [hRadius]
      ring
    have hTerm2 :
        HasDerivAt (fun r : ℝ => gravitationalStrength * Real.log r)
          (gravitationalStrength / radius) radius := by
      have hLog := (Real.hasDerivAt_log hRadius).const_mul gravitationalStrength
      convert hLog using 1
      ring
    have hSum := hTerm1.add hTerm2
    have hFun :
        ehrenfestEffectivePotentialTwoDimension angularMomentum gravitationalStrength =
        (fun r : ℝ => angularMomentum ^ 2 / (2 * r ^ 2)) +
          (fun r : ℝ => gravitationalStrength * Real.log r) := by
      funext r; rfl
    rw [hFun]
    convert hSum using 1
    unfold ehrenfestEffectivePotentialFirstDerivative
    simp
  · have hTerm1 :
        HasDerivAt (fun r : ℝ => -(angularMomentum ^ 2) / r ^ 3)
          (3 * angularMomentum ^ 2 / radius ^ 4) radius := by
      have hDen := hasDerivAt_pow 3 radius
      have hQuot := (hasDerivAt_const radius (-(angularMomentum ^ 2))).div hDen hPow3Ne
      convert hQuot using 1
      field_simp [hRadius]
      ring
    have hTerm2 :
        HasDerivAt (fun r : ℝ => gravitationalStrength / r ^ (2 - 1))
          (-(gravitationalStrength / radius ^ 2)) radius := by
      have hDen := hasDerivAt_pow 1 radius
      have hQuot := (hasDerivAt_const radius gravitationalStrength).div hDen (by simpa using hRadius)
      convert hQuot using 1
      field_simp [hRadius]
      ring
    have hSum := hTerm1.add hTerm2
    have hFun :
        ehrenfestEffectivePotentialFirstDerivative 2 angularMomentum gravitationalStrength =
        (fun r : ℝ => -(angularMomentum ^ 2) / r ^ 3) +
          (fun r : ℝ => gravitationalStrength / r ^ (2 - 1)) := by
      funext r; rfl
    rw [hFun]
    convert hSum using 1
    unfold ehrenfestEffectivePotentialSecondDerivative
    norm_num
    ring
  · intro hEquilibrium
    unfold ehrenfestEffectivePotentialFirstDerivative at hEquilibrium
    unfold ehrenfestEffectivePotentialSecondDerivative ehrenfestCircularOrbitStabilityValue
    norm_num at hEquilibrium ⊢
    rw [neg_div] at hEquilibrium
    have hBalance : gravitationalStrength / radius = angularMomentum ^ 2 / radius ^ 3 := by
      linarith
    have hDivStep : gravitationalStrength / radius ^ 2 = angularMomentum ^ 2 / radius ^ 4 := by
      calc
        gravitationalStrength / radius ^ 2 = (gravitationalStrength / radius) / radius := by
          field_simp [hRadius]
        _ = (angularMomentum ^ 2 / radius ^ 3) / radius := by rw [hBalance]
        _ = angularMomentum ^ 2 / radius ^ 4 := by field_simp [hRadius]
    rw [hDivStep]
    field_simp [hPow4Ne]
    ring

private theorem ehrenfest_circular_orbit_stability_signs
    (angularMomentum equilibriumRadius : ℝ)
    (hAngular : angularMomentum ≠ 0) (hRadiusPos : 0 < equilibriumRadius) :
    ehrenfestCircularOrbitStabilityValue 3 angularMomentum equilibriumRadius =
      angularMomentum ^ 2 / equilibriumRadius ^ 4 ∧
    0 < ehrenfestCircularOrbitStabilityValue 3 angularMomentum equilibriumRadius ∧
    ehrenfestCircularOrbitStabilityValue 4 angularMomentum equilibriumRadius = 0 ∧
    (∀ spatialDimension : ℕ, 5 ≤ spatialDimension →
      ehrenfestCircularOrbitStabilityValue spatialDimension angularMomentum equilibriumRadius < 0) := by
  have hFactorPos : 0 < angularMomentum ^ 2 / equilibriumRadius ^ 4 :=
    div_pos (sq_pos_of_ne_zero hAngular) (pow_pos hRadiusPos 4)
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold ehrenfestCircularOrbitStabilityValue; norm_num
  · unfold ehrenfestCircularOrbitStabilityValue; norm_num; exact hFactorPos
  · unfold ehrenfestCircularOrbitStabilityValue; norm_num
  · intro spatialDimension hGe5
    unfold ehrenfestCircularOrbitStabilityValue
    have hCast : (5 : ℝ) ≤ (spatialDimension : ℝ) := by exact_mod_cast hGe5
    have hCoeffNeg : (4 : ℝ) - (spatialDimension : ℝ) < 0 := by linarith
    have hRewrite :
        ((4 : ℝ) - (spatialDimension : ℝ)) * angularMomentum ^ 2 / equilibriumRadius ^ 4 =
        ((4 : ℝ) - (spatialDimension : ℝ)) * (angularMomentum ^ 2 / equilibriumRadius ^ 4) := by
      ring
    rw [hRewrite]
    exact mul_neg_of_neg_of_pos hCoeffNeg hFactorPos

private theorem weyl_and_graviton_component_counts :
    weylTensorComponentCount 3 = 0 ∧
    weylTensorComponentCount 4 = 10 ∧
    weylTensorComponentCount 5 = 35 ∧
    gravitonPolarizationCount 3 = 0 ∧
    gravitonPolarizationCount 4 = 2 ∧
    gravitonPolarizationCount 5 = 5 ∧
    (∀ spacetimeDimension : ℕ, 3 ≤ spacetimeDimension →
      weylTensorComponentCount spacetimeDimension +
        ricciTensorComponentCount spacetimeDimension =
      riemannTensorComponentCount spacetimeDimension) ∧
    (∀ spatialDimension : ℕ,
      0 < weylTensorComponentCount (spatialDimension + 1) ↔ 3 ≤ spatialDimension) ∧
    (∀ spatialDimension : ℕ,
      0 < gravitonPolarizationCount (spatialDimension + 1) ↔ 3 ≤ spatialDimension) := by
  have hDiv12Weyl : ∀ n : ℕ, 12 ∣ n * (n + 1) * (n + 2) * (n - 3) := by
    intro n
    have h3 : 3 ∣ n * (n + 1) * (n + 2) * (n - 3) := by
      have hMod3 : n % 3 = 0 ∨ n % 3 = 1 ∨ n % 3 = 2 := by omega
      rcases hMod3 with h0 | h1 | h2
      · refine ⟨(n / 3) * (n + 1) * (n + 2) * (n - 3), ?_⟩
        have hn : n = 3 * (n / 3) := by omega
        calc
          n * (n + 1) * (n + 2) * (n - 3)
              = (3 * (n / 3)) * (n + 1) * (n + 2) * (n - 3) := by rw [← hn]
          _ = 3 * (n / 3 * (n + 1) * (n + 2) * (n - 3)) := by ring
      · refine ⟨n * (n + 1) * ((n + 2) / 3) * (n - 3), ?_⟩
        have hn : n + 2 = 3 * ((n + 2) / 3) := by omega
        calc
          n * (n + 1) * (n + 2) * (n - 3)
              = n * (n + 1) * (3 * ((n + 2) / 3)) * (n - 3) := by rw [← hn]
          _ = 3 * (n * (n + 1) * ((n + 2) / 3) * (n - 3)) := by ring
      · refine ⟨n * ((n + 1) / 3) * (n + 2) * (n - 3), ?_⟩
        have hn : n + 1 = 3 * ((n + 1) / 3) := by omega
        calc
          n * (n + 1) * (n + 2) * (n - 3)
              = n * (3 * ((n + 1) / 3)) * (n + 2) * (n - 3) := by rw [← hn]
          _ = 3 * (n * ((n + 1) / 3) * (n + 2) * (n - 3)) := by ring
    have h4 : 4 ∣ n * (n + 1) * (n + 2) * (n - 3) := by
      by_cases hSmall : n < 3
      · have hZero : n - 3 = 0 := by omega
        rw [hZero, mul_zero]
        exact dvd_zero 4
      · have hMod4 : n % 4 = 0 ∨ n % 4 = 1 ∨ n % 4 = 2 ∨ n % 4 = 3 := by omega
        rcases hMod4 with h0 | h1 | h2 | h3'
        · refine ⟨(n / 4) * (n + 1) * (n + 2) * (n - 3), ?_⟩
          have hn : n = 4 * (n / 4) := by omega
          calc
            n * (n + 1) * (n + 2) * (n - 3)
                = (4 * (n / 4)) * (n + 1) * (n + 2) * (n - 3) := by rw [← hn]
            _ = 4 * (n / 4 * (n + 1) * (n + 2) * (n - 3)) := by ring
        · refine ⟨n * ((n + 1) / 2) * (n + 2) * ((n - 3) / 2), ?_⟩
          have ha : n + 1 = 2 * ((n + 1) / 2) := by omega
          have hb : n - 3 = 2 * ((n - 3) / 2) := by omega
          calc
            n * (n + 1) * (n + 2) * (n - 3)
                = n * (2 * ((n + 1) / 2)) * (n + 2) * (2 * ((n - 3) / 2)) := by rw [← ha, ← hb]
            _ = 4 * (n * ((n + 1) / 2) * (n + 2) * ((n - 3) / 2)) := by ring
        · refine ⟨n * (n + 1) * ((n + 2) / 4) * (n - 3), ?_⟩
          have hn : n + 2 = 4 * ((n + 2) / 4) := by omega
          calc
            n * (n + 1) * (n + 2) * (n - 3)
                = n * (n + 1) * (4 * ((n + 2) / 4)) * (n - 3) := by rw [← hn]
            _ = 4 * (n * (n + 1) * ((n + 2) / 4) * (n - 3)) := by ring
        · refine ⟨n * ((n + 1) / 4) * (n + 2) * (n - 3), ?_⟩
          have hn : n + 1 = 4 * ((n + 1) / 4) := by omega
          calc
            n * (n + 1) * (n + 2) * (n - 3)
                = n * (4 * ((n + 1) / 4)) * (n + 2) * (n - 3) := by rw [← hn]
            _ = 4 * (n * ((n + 1) / 4) * (n + 2) * (n - 3)) := by ring
    exact Nat.Coprime.mul_dvd_of_dvd_of_dvd (by decide : Nat.Coprime 3 4) h3 h4
  have hDiv2Ricci : ∀ n : ℕ, 2 ∣ n * (n + 1) := by
    intro n
    have hMod2 : n % 2 = 0 ∨ n % 2 = 1 := by omega
    rcases hMod2 with h0 | h1
    · refine ⟨(n / 2) * (n + 1), ?_⟩
      have hn : n = 2 * (n / 2) := by omega
      calc n * (n + 1) = (2 * (n / 2)) * (n + 1) := by rw [← hn]
        _ = 2 * (n / 2 * (n + 1)) := by ring
    · refine ⟨n * ((n + 1) / 2), ?_⟩
      have hn : n + 1 = 2 * ((n + 1) / 2) := by omega
      calc n * (n + 1) = n * (2 * ((n + 1) / 2)) := by rw [← hn]
        _ = 2 * (n * ((n + 1) / 2)) := by ring
  refine ⟨by decide, by decide, by decide, by decide, by decide, by decide, ?_, ?_, ?_⟩
  · intro n hGe3
    unfold weylTensorComponentCount ricciTensorComponentCount riemannTensorComponentCount
    rcases hDiv12Weyl n with ⟨w, hw⟩
    rcases hDiv2Ricci n with ⟨r, hr⟩
    have hIdentity :
        n * (n + 1) * (n + 2) * (n - 3) + 6 * (n * (n + 1)) = n ^ 2 * (n ^ 2 - 1) := by
      zify [show 3 ≤ n by omega, show 1 ≤ n ^ 2 by nlinarith]
      ring
    have hRiemEq : n ^ 2 * (n ^ 2 - 1) = 12 * (w + r) := by
      calc
        n ^ 2 * (n ^ 2 - 1)
            = n * (n + 1) * (n + 2) * (n - 3) + 6 * (n * (n + 1)) := hIdentity.symm
        _ = 12 * w + 6 * (2 * r) := by rw [hw, hr]
        _ = 12 * (w + r) := by ring
    rw [hw, hr, hRiemEq]
    omega
  · intro spatialDimension
    unfold weylTensorComponentCount
    constructor
    · intro hPos
      by_contra hLt
      have hSubZero : spatialDimension + 1 - 3 = 0 := by omega
      rw [hSubZero] at hPos
      simp at hPos
    · intro hGe3
      have hGe120 :
          120 ≤ (spatialDimension + 1) * (spatialDimension + 1 + 1) *
            (spatialDimension + 1 + 2) * (spatialDimension + 1 - 3) := by
        have hA : 4 ≤ spatialDimension + 1 := by omega
        have hB : 5 ≤ spatialDimension + 1 + 1 := by omega
        have hC : 6 ≤ spatialDimension + 1 + 2 := by omega
        have hD : 1 ≤ spatialDimension + 1 - 3 := by omega
        have hAB : 4 * 5 ≤ (spatialDimension + 1) * (spatialDimension + 1 + 1) :=
          Nat.mul_le_mul hA hB
        have hABC : 4 * 5 * 6 ≤
            (spatialDimension + 1) * (spatialDimension + 1 + 1) * (spatialDimension + 1 + 2) :=
          Nat.mul_le_mul hAB hC
        have hABCD := Nat.mul_le_mul hABC hD
        omega
      omega
  · intro spatialDimension
    unfold gravitonPolarizationCount
    constructor
    · intro hPos
      by_contra hLt
      have hSubZero : spatialDimension + 1 - 3 = 0 := by omega
      rw [hSubZero] at hPos
      simp at hPos
    · intro hGe3
      have hGe4 : 4 ≤ (spatialDimension + 1) * (spatialDimension + 1 - 3) := by
        have hA : 4 ≤ spatialDimension + 1 := by omega
        have hB : 1 ≤ spatialDimension + 1 - 3 := by omega
        exact Nat.mul_le_mul hA hB
      omega

private theorem unique_spatial_dimension_three_from_ehrenfest_and_weyl
    (spatialDimension : ℕ) (angularMomentum equilibriumRadius : ℝ)
    (hAngular : angularMomentum ≠ 0) (hRadiusPos : 0 < equilibriumRadius) :
    (0 < ehrenfestCircularOrbitStabilityValue spatialDimension angularMomentum equilibriumRadius ∧
      0 < weylTensorComponentCount (spatialDimension + 1)) ↔
    spatialDimension = 3 := by
  have hFactorPos : 0 < angularMomentum ^ 2 / equilibriumRadius ^ 4 :=
    div_pos (sq_pos_of_ne_zero hAngular) (pow_pos hRadiusPos 4)
  have hWeylIff := weyl_and_graviton_component_counts.2.2.2.2.2.2.2.1 spatialDimension
  constructor
  · rintro ⟨hStable, hWeyl⟩
    have hGe3 : 3 ≤ spatialDimension := hWeylIff.mp hWeyl
    unfold ehrenfestCircularOrbitStabilityValue at hStable
    have hRewrite :
        ((4 : ℝ) - (spatialDimension : ℝ)) * angularMomentum ^ 2 / equilibriumRadius ^ 4 =
        ((4 : ℝ) - (spatialDimension : ℝ)) * (angularMomentum ^ 2 / equilibriumRadius ^ 4) := by
      ring
    rw [hRewrite] at hStable
    have hCoeffPos : 0 < (4 : ℝ) - (spatialDimension : ℝ) := by
      by_contra hNotPos
      have hLe : (4 : ℝ) - (spatialDimension : ℝ) ≤ 0 := le_of_not_gt hNotPos
      have hLeZero :
          ((4 : ℝ) - (spatialDimension : ℝ)) * (angularMomentum ^ 2 / equilibriumRadius ^ 4) ≤ 0 :=
        mul_nonpos_of_nonpos_of_nonneg hLe (le_of_lt hFactorPos)
      linarith
    have hLt4 : spatialDimension < 4 := by
      have : (spatialDimension : ℝ) < (4 : ℝ) := by linarith
      exact_mod_cast this
    omega
  · rintro rfl
    refine ⟨(ehrenfest_circular_orbit_stability_signs angularMomentum equilibriumRadius
      hAngular hRadiusPos).2.1, hWeylIff.mpr (le_refl 3)⟩

/--
Scope: Formalizes the algebraic `Sp(2, ℝ)` null 2-plane collinearity obstruction, explicit
`L_{5, 2}` / `L_{4, 2}` witnesses with integer `D₄` membership and exact diagonal `(5, 2)` / `(4, 2)`
signatures, the exact rational `Sp(2, ℝ)` projective phase-space reduction with `HasDerivAt`
tangent link, and the Ehrenfest-Weyl dimensional sieve uniquely selecting `(3, 1)`:
1. For any non-degenerate signature `(p, q)` with `q ≤ 1` (Euclidean `q = 0` or Lorentzian `q = 1`),
   any two real vectors `x, p` satisfying `⟨x, x⟩ = ⟨p, p⟩ = ⟨x, p⟩ = 0` must have vanishing
   angular-momentum bivector `x_i p_j - x_j p_i = 0` and be linearly dependent (and symmetrically
   for `p ≤ 1`), yielding the exact equivalence: a non-collinear null 2-plane exists in `(p, q)`
   iff `2 ≤ p ∧ 2 ≤ q`.
2. Explicit integer `D₄` lattice membership (`z₀ + z₁ + z₂ + z₃ ∈ 2 ℤ`) for `v_+`, `x`, and `p`,
   explicit real linear diagonalizations establishing exact signature `(5, 2)` on
   `ambientL52GramInnerProduct` and `(4, 2)` on `v_+^⊥`, explicit non-collinear null 2-plane
   witnesses in `L_{4, 2} ⊂ L_{5, 2}`, and the exact rational `Sp(2, ℝ)` projective null-cone lift
   from any massless `(p, 1)` phase-space point to `(p + 1, 2)` satisfying all three `Sp(2, ℝ)`
   constraints identically, proving `HasDerivAt` `∂X / ∂x^μ = symplecticNullConeTangentVector`,
   inducing the exact `(p, 1)` shadow metric, satisfying the unconditional linear bivector sum
   `L_{0, μ+1} + L_{p+2, μ+1} = p_μ`, and carrying a nonzero bivector whenever `p_μ ≠ 0`.
3. Exact `HasDerivAt` derivation of the Ehrenfest Kepler circular-orbit stability criterion
   `V_eff''(r₀) = (4 - d) L² / r₀⁴` for `d = 2` and all `d ≥ 3` (`d = 3` strictly stable `> 0`,
   `d = 4` marginal `= 0`, `d ≥ 5` unstable `< 0`), exact Weyl component identity `W(n) + Ric(n) =
   R(n)` (`n ≥ 3`, `W(3) = 0`, `W(4) = 10`, `W(5) = 35`) and graviton polarization counts (`0`, `2`,
   `5`), proving `d = 3` (`(3, 1)`) is the unique spatial dimension combining stable Newtonian bound
   orbits with propagating Weyl curvature.

Does not prove: Discrete Hadamard Cauchy leapfrog spectral sweeps across all 8 sublattices of
`L_{5, 2}`, radial Huygens wake propagation in `2+1D` / `3+1D` / `4+1D`, numerical Velocity-Verlet
orbit integration, or a non-perturbative dynamical symmetry-breaking potential selecting the
`L_{4, 2} → (3, 1)` shadow over the `L_{5, 2} → (4, 1)` bulk shadow (all audited numerically in
the companion TypeScript laboratory). The component counts `weylTensorComponentCount`,
`ricciTensorComponentCount`, `riemannTensorComponentCount`, and `gravitonPolarizationCount` are
taken as stipulated textbook dimension formulas rather than derived from algebraic Bianchi
identities or Wigner little-group representations.
-/
theorem thm_l52_sp2_null_two_plane_collinearity_obstruction_and_sieve :
    -- (1) Exact Cauchy-Schwarz collinearity obstruction for q <= 1 and iff characterization 2 <= p /\ 2 <= q
    ((∀ (spacelikeCount timelikeCount : ℕ), timelikeCount ≤ 1 →
        ∀ (position momentum : Fin (spacelikeCount + timelikeCount) → ℝ),
          signatureInnerProduct spacelikeCount timelikeCount position position = 0 →
          signatureInnerProduct spacelikeCount timelikeCount momentum momentum = 0 →
          signatureInnerProduct spacelikeCount timelikeCount position momentum = 0 →
          (∀ first second : Fin (spacelikeCount + timelikeCount),
            angularMomentumComponent position momentum first second = 0) ∧
          (∃ coefficientPosition coefficientMomentum : ℝ,
            (coefficientPosition ≠ 0 ∨ coefficientMomentum ≠ 0) ∧
            ∀ index : Fin (spacelikeCount + timelikeCount),
              coefficientPosition * position index + coefficientMomentum * momentum index = 0)) ∧
     (∀ spacelikeCount timelikeCount : ℕ,
        (∃ position momentum : Fin (spacelikeCount + timelikeCount) → ℝ,
          signatureInnerProduct spacelikeCount timelikeCount position position = 0 ∧
          signatureInnerProduct spacelikeCount timelikeCount momentum momentum = 0 ∧
          signatureInnerProduct spacelikeCount timelikeCount position momentum = 0 ∧
          ∃ first second : Fin (spacelikeCount + timelikeCount),
            angularMomentumComponent position momentum first second ≠ 0) ↔
        (2 ≤ spacelikeCount ∧ 2 ≤ timelikeCount))) ∧
    -- (2) Integer D4 membership, exact (5, 2) / (4, 2) diagonalization, null 2-planes, and Sp(2, R) reduction
    ((isAmbientL52IntegerLatticeVector ambientL52SpacelikeNormalIntegerVector ∧
      isAmbientL52IntegerLatticeVector ambientL52NullIntegerVectorOne ∧
      isAmbientL52IntegerLatticeVector ambientL52NullIntegerVectorTwo ∧
      (fun index => (ambientL52SpacelikeNormalIntegerVector index : ℝ)) =
        ambientL52SpacelikeNormalVector ∧
      (fun index => (ambientL52NullIntegerVectorOne index : ℝ)) =
        ambientL52NullVectorOne ∧
      (fun index => (ambientL52NullIntegerVectorTwo index : ℝ)) =
        ambientL52NullVectorTwo ∧
      (∀ left right : Fin 7 → ℝ,
        ambientL52GramInnerProduct left right =
        signatureInnerProduct 5 2
          (ambientL52ToSignatureFiveTwo left)
          (ambientL52ToSignatureFiveTwo right)) ∧
      (∀ vector : Fin 7 → ℝ,
        signatureFiveTwoToAmbientL52 (ambientL52ToSignatureFiveTwo vector) = vector) ∧
      (∀ coordinates : Fin (5 + 2) → ℝ,
        ambientL52ToSignatureFiveTwo (signatureFiveTwoToAmbientL52 coordinates) = coordinates) ∧
      (∀ coordinates : Fin (4 + 2) → ℝ,
        ambientL52GramInnerProduct (signatureFourTwoToAmbientL52 coordinates)
          ambientL52SpacelikeNormalVector = 0) ∧
      (∀ left right : Fin 7 → ℝ,
        ambientL52GramInnerProduct left ambientL52SpacelikeNormalVector = 0 →
        ambientL52GramInnerProduct right ambientL52SpacelikeNormalVector = 0 →
        ambientL52GramInnerProduct left right =
        signatureInnerProduct 4 2
          (ambientL52ToSignatureFourTwo left)
          (ambientL52ToSignatureFourTwo right)) ∧
      (∀ vector : Fin 7 → ℝ,
        ambientL52GramInnerProduct vector ambientL52SpacelikeNormalVector = 0 →
        signatureFourTwoToAmbientL52 (ambientL52ToSignatureFourTwo vector) = vector) ∧
      (∀ coordinates : Fin (4 + 2) → ℝ,
        ambientL52ToSignatureFourTwo (signatureFourTwoToAmbientL52 coordinates) = coordinates)) ∧
     (ambientL52GramInnerProduct ambientL52SpacelikeNormalVector ambientL52SpacelikeNormalVector = 2 ∧
      ambientL52GramInnerProduct ambientL52NullVectorOne ambientL52SpacelikeNormalVector = 0 ∧
      ambientL52GramInnerProduct ambientL52NullVectorTwo ambientL52SpacelikeNormalVector = 0 ∧
      ambientL52GramInnerProduct ambientL52NullVectorOne ambientL52NullVectorOne = 0 ∧
      ambientL52GramInnerProduct ambientL52NullVectorTwo ambientL52NullVectorTwo = 0 ∧
      ambientL52GramInnerProduct ambientL52NullVectorOne ambientL52NullVectorTwo = 0 ∧
      angularMomentumComponent ambientL52NullVectorOne ambientL52NullVectorTwo 0 4 = 1) ∧
     (∀ (shadowSpacelike : ℕ) (shadowPosition shadowMomentum : Fin (shadowSpacelike + 1) → ℝ),
        signatureInnerProduct shadowSpacelike 1 shadowMomentum shadowMomentum = 0 →
        let liftedPosition := symplecticNullConePositionLift shadowSpacelike shadowPosition
        let liftedMomentum := symplecticNullConeMomentumLift shadowSpacelike shadowPosition shadowMomentum
        signatureInnerProduct (shadowSpacelike + 1) 2 liftedPosition liftedPosition = 0 ∧
        signatureInnerProduct (shadowSpacelike + 1) 2 liftedMomentum liftedMomentum = 0 ∧
        signatureInnerProduct (shadowSpacelike + 1) 2 liftedPosition liftedMomentum = 0 ∧
        (∀ (axis : Fin (shadowSpacelike + 1)) (index : Fin ((shadowSpacelike + 1) + 2)),
          HasDerivAt
            (fun coordinate : ℝ =>
              symplecticNullConePositionLift shadowSpacelike
                (Function.update shadowPosition axis coordinate) index)
            (symplecticNullConeTangentVector shadowSpacelike shadowPosition axis index)
            (shadowPosition axis)) ∧
        (∀ axisFirst axisSecond : Fin (shadowSpacelike + 1),
          signatureInnerProduct (shadowSpacelike + 1) 2
            (symplecticNullConeTangentVector shadowSpacelike shadowPosition axisFirst)
            (symplecticNullConeTangentVector shadowSpacelike shadowPosition axisSecond) =
          if axisFirst = axisSecond then signatureSign 1 axisFirst else 0) ∧
        (∀ axis : Fin (shadowSpacelike + 1),
          angularMomentumComponent liftedPosition liftedMomentum
            ⟨0, by omega⟩ ⟨axis.val + 1, by omega⟩ +
          angularMomentumComponent liftedPosition liftedMomentum
            ⟨shadowSpacelike + 2, by omega⟩ ⟨axis.val + 1, by omega⟩ =
          shadowMomentum axis) ∧
        (∀ axis : Fin (shadowSpacelike + 1),
          shadowMomentum axis ≠ 0 →
          ∃ first second : Fin ((shadowSpacelike + 1) + 2),
            angularMomentumComponent liftedPosition liftedMomentum first second ≠ 0))) ∧
    -- (3) Ehrenfest Kepler stability, Weyl tensor & graviton counts, and uniqueness of d = 3 ((3, 1))
    ((∀ (spatialDimension : ℕ), 3 ≤ spatialDimension →
        ∀ (angularMomentum gravitationalStrength radius : ℝ), radius ≠ 0 →
          HasDerivAt
            (ehrenfestEffectivePotentialHigherDimension spatialDimension
              angularMomentum gravitationalStrength)
            (ehrenfestEffectivePotentialFirstDerivative spatialDimension
              angularMomentum gravitationalStrength radius)
            radius ∧
          HasDerivAt
            (ehrenfestEffectivePotentialFirstDerivative spatialDimension
              angularMomentum gravitationalStrength)
            (ehrenfestEffectivePotentialSecondDerivative spatialDimension
              angularMomentum gravitationalStrength radius)
            radius ∧
          (ehrenfestEffectivePotentialFirstDerivative spatialDimension
              angularMomentum gravitationalStrength radius = 0 →
            ehrenfestEffectivePotentialSecondDerivative spatialDimension
              angularMomentum gravitationalStrength radius =
            ehrenfestCircularOrbitStabilityValue spatialDimension angularMomentum radius)) ∧
     (∀ (angularMomentum gravitationalStrength radius : ℝ), 0 < radius →
        HasDerivAt
          (ehrenfestEffectivePotentialTwoDimension angularMomentum gravitationalStrength)
          (ehrenfestEffectivePotentialFirstDerivative 2 angularMomentum gravitationalStrength radius)
          radius ∧
        HasDerivAt
          (ehrenfestEffectivePotentialFirstDerivative 2 angularMomentum gravitationalStrength)
          (ehrenfestEffectivePotentialSecondDerivative 2 angularMomentum gravitationalStrength radius)
          radius ∧
        (ehrenfestEffectivePotentialFirstDerivative 2 angularMomentum gravitationalStrength radius = 0 →
          ehrenfestEffectivePotentialSecondDerivative 2 angularMomentum gravitationalStrength radius =
          ehrenfestCircularOrbitStabilityValue 2 angularMomentum radius)) ∧
     (∀ (angularMomentum equilibriumRadius : ℝ),
        angularMomentum ≠ 0 → 0 < equilibriumRadius →
        ehrenfestCircularOrbitStabilityValue 3 angularMomentum equilibriumRadius =
          angularMomentum ^ 2 / equilibriumRadius ^ 4 ∧
        0 < ehrenfestCircularOrbitStabilityValue 3 angularMomentum equilibriumRadius ∧
        ehrenfestCircularOrbitStabilityValue 4 angularMomentum equilibriumRadius = 0 ∧
        (∀ spatialDimension : ℕ, 5 ≤ spatialDimension →
          ehrenfestCircularOrbitStabilityValue spatialDimension angularMomentum equilibriumRadius < 0)) ∧
     (weylTensorComponentCount 3 = 0 ∧
      weylTensorComponentCount 4 = 10 ∧
      weylTensorComponentCount 5 = 35 ∧
      gravitonPolarizationCount 3 = 0 ∧
      gravitonPolarizationCount 4 = 2 ∧
      gravitonPolarizationCount 5 = 5 ∧
      (∀ spacetimeDimension : ℕ, 3 ≤ spacetimeDimension →
        weylTensorComponentCount spacetimeDimension +
          ricciTensorComponentCount spacetimeDimension =
        riemannTensorComponentCount spacetimeDimension)) ∧
     (∀ (spatialDimension : ℕ) (angularMomentum equilibriumRadius : ℝ),
        angularMomentum ≠ 0 → 0 < equilibriumRadius →
        ((0 < ehrenfestCircularOrbitStabilityValue spatialDimension
            angularMomentum equilibriumRadius ∧
          0 < weylTensorComponentCount (spatialDimension + 1)) ↔
         spatialDimension = 3))) := by
  refine ⟨⟨?_, signature_noncollinear_null_two_plane_equivalence⟩,
          ⟨ambient_l52_integer_lattice_and_signature_diagonalization,
           ambient_l52_and_l42_null_two_plane_witness,
           symplectic_null_cone_lift_satisfies_constraints_and_metric⟩,
          ⟨ehrenfest_higher_dimension_derivatives,
           ehrenfest_two_dimension_derivatives,
           ehrenfest_circular_orbit_stability_signs,
           ⟨weyl_and_graviton_component_counts.1,
            weyl_and_graviton_component_counts.2.1,
            weyl_and_graviton_component_counts.2.2.1,
            weyl_and_graviton_component_counts.2.2.2.1,
            weyl_and_graviton_component_counts.2.2.2.2.1,
            weyl_and_graviton_component_counts.2.2.2.2.2.1,
            weyl_and_graviton_component_counts.2.2.2.2.2.2.1⟩,
           unique_spatial_dimension_three_from_ehrenfest_and_weyl⟩⟩
  intro spacelikeCount timelikeCount hTimelike position momentum hPos hMom hOrth
  have hCol := signature_collinear_of_at_most_one_timelike spacelikeCount timelikeCount hTimelike
    position momentum hPos hMom hOrth
  exact ⟨hCol, signature_collinear_implies_linearly_dependent position momentum hCol⟩

/-! ## Section 2: Conformal Dilaton Weyl Compensator Decoupling, Hessian Spectrum, and 4D Scalar-Tensor Invariance -/

/-- Gauge-invariant Einstein-frame logarithmic conformal factor `u(α, β) = α + β`, where
    `α = ln Ω` and `β = ln(φ / √6)`. -/
def einsteinFrameLogarithmicCoordinate (alpha beta : ℝ) : ℝ :=
  alpha + beta

/-- Pure-gauge Weyl logarithmic coordinate `w(α, β) = α - β`. -/
def weylGaugeLogarithmicCoordinate (alpha beta : ℝ) : ℝ :=
  alpha - beta

/-- Composite Weyl-invariant conformal-dilaton functional `F(α, β) = f(α + β)`. -/
def compositeDilatonFunctional (reducedAction : ℝ → ℝ) (alpha beta : ℝ) : ℝ :=
  reducedAction (einsteinFrameLogarithmicCoordinate alpha beta)

/-- Exact `2 × 2` Hessian matrix `H(c) = !![c, c; c, c]` of a composite functional `f(α + β)`
    with second derivative `c = f''(α₀ + β₀)`. -/
def compositeDilatonHessianMatrix (curvature : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![curvature, curvature; curvature, curvature]

/-- Pure-gauge Weyl direction vector `(1, -1)` in `(α, β)` space. -/
def weylGaugeDirectionVector : Fin 2 → ℝ :=
  ![1, -1]

/-- Gauge-invariant Einstein-frame direction vector `(1, 1)` in `(α, β)` space. -/
def einsteinFrameDirectionVector : Fin 2 → ℝ :=
  ![1, 1]

/-- Arbitrary `N`-vertex composite block Hessian `[[K, K], [K, K]]` on `Fin N ⊕ Fin N` for any
    Einstein-frame conformal Hessian `K : Matrix (Fin N) (Fin N) ℝ`. -/
def compositeBlockHessianMatrix {vertexCount : ℕ}
    (einsteinHessian : Matrix (Fin vertexCount) (Fin vertexCount) ℝ) :
    Matrix (Fin vertexCount ⊕ Fin vertexCount) (Fin vertexCount ⊕ Fin vertexCount) ℝ :=
  Matrix.of fun row column =>
    match row, column with
    | Sum.inl rowIndex, Sum.inl columnIndex => einsteinHessian rowIndex columnIndex
    | Sum.inl rowIndex, Sum.inr columnIndex => einsteinHessian rowIndex columnIndex
    | Sum.inr rowIndex, Sum.inl columnIndex => einsteinHessian rowIndex columnIndex
    | Sum.inr rowIndex, Sum.inr columnIndex => einsteinHessian rowIndex columnIndex

/-- Multi-vertex Weyl gauge vector `(v, -v)` on `Fin N ⊕ Fin N`. -/
def weylBlockGaugeVector {vertexCount : ℕ} (profile : Fin vertexCount → ℝ) :
    Fin vertexCount ⊕ Fin vertexCount → ℝ :=
  Sum.elim profile (fun vertex => -profile vertex)

/-- Multi-vertex Einstein-frame invariant vector `(v, v)` on `Fin N ⊕ Fin N`. -/
def einsteinBlockInvariantVector {vertexCount : ℕ} (profile : Fin vertexCount → ℝ) :
    Fin vertexCount ⊕ Fin vertexCount → ℝ :=
  Sum.elim profile profile

/-- Curved 4D covariant scalar Laplacian
    `□ φ = ∑_{μ, ν} (g^{μν} ∂_μ ∂_ν φ + (∂_μ g^{μν} + γ_μ g^{μν}) ∂_ν φ)`
    where `γ_μ = (∂_μ √|g|) / √|g|`. -/
def curvedScalarLaplacianFourDimension
    (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ)
    (inverseMetricDerivative : Fin 4 → Matrix (Fin 4) (Fin 4) ℝ)
    (volumeLogarithmicDerivative : Fin 4 → ℝ)
    (fieldFirstDerivative : Fin 4 → ℝ)
    (fieldSecondDerivative : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  ∑ mu : Fin 4, ∑ nu : Fin 4,
    (inverseMetric mu nu * fieldSecondDerivative mu nu +
      (inverseMetricDerivative mu mu nu + volumeLogarithmicDerivative mu * inverseMetric mu nu) *
        fieldFirstDerivative nu)

/-- Curved 4D covariant vector divergence `∇_μ V^μ = ∑_μ (∂_μ V^μ + γ_μ V^μ)`. -/
def curvedVectorDivergenceFourDimension
    (volumeLogarithmicDerivative : Fin 4 → ℝ)
    (vectorField : Fin 4 → ℝ)
    (vectorFieldDerivative : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  ∑ mu : Fin 4, (vectorFieldDerivative mu mu + volumeLogarithmicDerivative mu * vectorField mu)

/-- Curved 4D gradient inner product `g^{μν} ∂_μ φ ∂_ν ψ`. -/
def curvedGradientInnerProductFourDimension
    (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ)
    (leftDerivative rightDerivative : Fin 4 → ℝ) : ℝ :=
  ∑ mu : Fin 4, ∑ nu : Fin 4, inverseMetric mu nu * leftDerivative mu * rightDerivative nu

/-- Weyl-rescaled 4D inverse metric `g̃^{μν} = Ω⁻² g^{μν}` for `g̃_{μν} = Ω² g_{μν}`. -/
def conformalScaledInverseMetric (omega : ℝ)
    (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun mu nu => omega⁻¹ ^ 2 * inverseMetric mu nu

/-- Exact partial derivative `∂_λ (Ω⁻² g^{μν}) = Ω⁻² ∂_λ g^{μν} - 2 Ω⁻³ (∂_λ Ω) g^{μν}`. -/
def conformalScaledInverseMetricDerivative
    (omega : ℝ) (omegaFirstDerivative : Fin 4 → ℝ)
    (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ)
    (inverseMetricDerivative : Fin 4 → Matrix (Fin 4) (Fin 4) ℝ) :
    Fin 4 → Matrix (Fin 4) (Fin 4) ℝ :=
  fun coordinateLambda => Matrix.of fun mu nu =>
    omega⁻¹ ^ 2 * inverseMetricDerivative coordinateLambda mu nu -
      2 * omega⁻¹ ^ 3 * omegaFirstDerivative coordinateLambda * inverseMetric mu nu

/-- Exact 4D volume logarithmic derivative `γ̃_μ = ∂_μ (ln (Ω⁴ √|g|)) = γ_μ + 4 Ω⁻¹ ∂_μ Ω`. -/
def conformalScaledVolumeLogarithmicDerivative
    (omega : ℝ) (omegaFirstDerivative volumeLogarithmicDerivative : Fin 4 → ℝ) : Fin 4 → ℝ :=
  fun mu => volumeLogarithmicDerivative mu + 4 * omega⁻¹ * omegaFirstDerivative mu

/-- Exact first derivative `∂_μ (Ω⁻¹ φ) = Ω⁻¹ ∂_μ φ - Ω⁻² φ ∂_μ Ω`. -/
def conformalScaledFieldDerivative
    (omega : ℝ) (omegaFirstDerivative : Fin 4 → ℝ)
    (field : ℝ) (fieldFirstDerivative : Fin 4 → ℝ) : Fin 4 → ℝ :=
  fun mu => omega⁻¹ * fieldFirstDerivative mu - omega⁻¹ ^ 2 * field * omegaFirstDerivative mu

/-- Exact second derivative `∂_μ ∂_ν (Ω⁻¹ φ)` in 4D coordinates. -/
def conformalScaledFieldSecondDerivative
    (omega : ℝ) (omegaFirstDerivative : Fin 4 → ℝ) (omegaSecondDerivative : Matrix (Fin 4) (Fin 4) ℝ)
    (field : ℝ) (fieldFirstDerivative : Fin 4 → ℝ) (fieldSecondDerivative : Matrix (Fin 4) (Fin 4) ℝ) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun mu nu =>
    omega⁻¹ * fieldSecondDerivative mu nu -
      omega⁻¹ ^ 2 * (omegaFirstDerivative mu * fieldFirstDerivative nu +
        omegaFirstDerivative nu * fieldFirstDerivative mu) +
      2 * omega⁻¹ ^ 3 * field * omegaFirstDerivative mu * omegaFirstDerivative nu -
      omega⁻¹ ^ 2 * field * omegaSecondDerivative mu nu

/-- Exact 4D Ricci scalar Weyl transformation `R̃ = Ω⁻² (R - 6 Ω⁻¹ □ Ω)`. -/
def conformalScaledRicciScalar
    (omega : ℝ) (ricciScalar omegaLaplacian : ℝ) : ℝ :=
  omega⁻¹ ^ 2 * (ricciScalar - 6 * omega⁻¹ * omegaLaplacian)

/-- Single-field 4D self-adjoint conformal scalar Lagrangian density with non-minimal coupling `ξ`:
    `√|g| * (1 / 2) * φ * (-□ φ + ξ R φ)` (conformal at `ξ = 1 / 6`). -/
def conformalScalarSingleOperatorDensity
    (couplingXi volumeElement ricciScalar field fieldLaplacian : ℝ) : ℝ :=
  volumeElement * ((1 / 2 : ℝ) * field * (-fieldLaplacian + couplingXi * ricciScalar * field))

/-- Single-field 4D first-order kinetic + curvature scalar Lagrangian density with coupling `ξ`:
    `√|g| * ((1 / 2) g^{μν} ∂_μ φ ∂_ν φ + (1 / 2) ξ R φ²)` (conformal at `ξ = 1 / 6`). -/
def conformalScalarSingleKineticDensity
    (couplingXi volumeElement ricciScalar field gradientSquared : ℝ) : ℝ :=
  volumeElement * ((1 / 2 : ℝ) * gradientSquared + (1 / 2 : ℝ) * couplingXi * ricciScalar * field ^ 2)

/-- Two-field 4D conformal-dilaton (`φ` compensator, `s` matter scalar) self-adjoint operator
    Lagrangian density at `ξ = 1 / 6`: `-ℒ_op(φ) + ℒ_op(s)`. -/
def conformalDilatonOperatorLagrangian
    (volumeElement ricciScalar dilaton dilatonLaplacian matterScalar matterLaplacian : ℝ) : ℝ :=
  -conformalScalarSingleOperatorDensity (1 / 6) volumeElement ricciScalar dilaton dilatonLaplacian +
    conformalScalarSingleOperatorDensity (1 / 6) volumeElement ricciScalar matterScalar matterLaplacian

/-- Two-field 4D conformal-dilaton (`φ` compensator, `s` matter scalar) first-order kinetic +
    `ξ = 1 / 6` curvature Lagrangian density:
    `√|g| [ -(1 / 2) (∇φ)² - (1 / 12) R φ² + (1 / 2) (∇s)² + (1 / 12) R s² ]`. -/
def conformalDilatonKineticLagrangian
    (volumeElement ricciScalar dilaton dilatonGradientSquared
      matterScalar matterGradientSquared : ℝ) : ℝ :=
  -conformalScalarSingleKineticDensity (1 / 6) volumeElement ricciScalar dilaton dilatonGradientSquared +
    conformalScalarSingleKineticDensity (1 / 6) volumeElement ricciScalar matterScalar matterGradientSquared

/-- Boundary current `J^μ = -(1 / 2) Ω⁻¹ φ² g^{μν} ∂_ν Ω` whose covariant divergence accounts
    for the exact Weyl variation of the first-order kinetic + `ξ = 1 / 6` curvature density. -/
def conformalWeylBoundaryCurrent
    (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ)
    (omega : ℝ) (omegaFirstDerivative : Fin 4 → ℝ) (field : ℝ) : Fin 4 → ℝ :=
  fun mu =>
    -(1 / 2 : ℝ) * omega⁻¹ * field ^ 2 * ∑ nu : Fin 4, inverseMetric mu nu * omegaFirstDerivative nu

/-- Exact coordinate derivative `∂_λ J^μ` of the Weyl boundary current `J^μ`. -/
def conformalWeylBoundaryCurrentDerivative
    (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ)
    (inverseMetricDerivative : Fin 4 → Matrix (Fin 4) (Fin 4) ℝ)
    (omega : ℝ) (omegaFirstDerivative : Fin 4 → ℝ) (omegaSecondDerivative : Matrix (Fin 4) (Fin 4) ℝ)
    (field : ℝ) (fieldFirstDerivative : Fin 4 → ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun coordinateLambda mu =>
    ((1 / 2 : ℝ) * omega⁻¹ ^ 2 * omegaFirstDerivative coordinateLambda * field ^ 2 -
        omega⁻¹ * field * fieldFirstDerivative coordinateLambda) *
      (∑ nu : Fin 4, inverseMetric mu nu * omegaFirstDerivative nu) -
    (1 / 2 : ℝ) * omega⁻¹ * field ^ 2 *
      (∑ nu : Fin 4,
        (inverseMetricDerivative coordinateLambda mu nu * omegaFirstDerivative nu +
          inverseMetric mu nu * omegaSecondDerivative coordinateLambda nu))

private theorem composite_dilaton_weyl_invariance_and_derivatives
    (reducedAction reducedFirstDerivative : ℝ → ℝ)
    (alphaZero betaZero curvature : ℝ)
    (hFirst : ∀ u : ℝ, HasDerivAt reducedAction (reducedFirstDerivative u) u)
    (hSecond : HasDerivAt reducedFirstDerivative curvature (alphaZero + betaZero)) :
    (∀ alpha beta shift : ℝ,
      einsteinFrameLogarithmicCoordinate (alpha + shift) (beta - shift) =
        einsteinFrameLogarithmicCoordinate alpha beta ∧
      weylGaugeLogarithmicCoordinate (alpha + shift) (beta - shift) =
        weylGaugeLogarithmicCoordinate alpha beta + 2 * shift ∧
      compositeDilatonFunctional reducedAction (alpha + shift) (beta - shift) =
        compositeDilatonFunctional reducedAction alpha beta) ∧
    (∀ alpha beta : ℝ,
      HasDerivAt (fun a => compositeDilatonFunctional reducedAction a beta)
        (reducedFirstDerivative (alpha + beta)) alpha ∧
      HasDerivAt (fun b => compositeDilatonFunctional reducedAction alpha b)
        (reducedFirstDerivative (alpha + beta)) beta) ∧
    HasDerivAt (fun a => reducedFirstDerivative (a + betaZero)) curvature alphaZero ∧
    HasDerivAt (fun b => reducedFirstDerivative (alphaZero + b)) curvature betaZero ∧
    HasDerivAt (fun t => compositeDilatonFunctional reducedAction (alphaZero + t) (betaZero - t)) 0 0 ∧
    HasDerivAt (fun t => compositeDilatonFunctional reducedAction (alphaZero + t) (betaZero + t))
      (2 * reducedFirstDerivative (alphaZero + betaZero)) 0 ∧
    HasDerivAt (fun t => 2 * reducedFirstDerivative ((alphaZero + t) + (betaZero + t)))
      (4 * curvature) 0 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro alpha beta shift
    refine ⟨?_, ?_, ?_⟩
    · unfold einsteinFrameLogarithmicCoordinate; ring
    · unfold weylGaugeLogarithmicCoordinate; ring
    · unfold compositeDilatonFunctional einsteinFrameLogarithmicCoordinate
      congr 1; ring
  · intro alpha beta
    constructor
    · have hArg : HasDerivAt (fun a : ℝ => a + beta) 1 alpha :=
        (hasDerivAt_id' alpha).add_const beta
      have hComp : HasDerivAt (fun a : ℝ => reducedAction (a + beta))
          (reducedFirstDerivative (alpha + beta) * 1) alpha :=
        (hFirst (alpha + beta)).comp alpha hArg
      rw [mul_one] at hComp
      exact hComp
    · have hArg : HasDerivAt (fun b : ℝ => alpha + b) 1 beta :=
        (hasDerivAt_id' beta).const_add alpha
      have hComp : HasDerivAt (fun b : ℝ => reducedAction (alpha + b))
          (reducedFirstDerivative (alpha + beta) * 1) beta :=
        (hFirst (alpha + beta)).comp beta hArg
      rw [mul_one] at hComp
      exact hComp
  · have hArg : HasDerivAt (fun a : ℝ => a + betaZero) 1 alphaZero :=
      (hasDerivAt_id' alphaZero).add_const betaZero
    have hComp : HasDerivAt (fun a : ℝ => reducedFirstDerivative (a + betaZero))
        (curvature * 1) alphaZero :=
      hSecond.comp alphaZero hArg
    rw [mul_one] at hComp
    exact hComp
  · have hArg : HasDerivAt (fun b : ℝ => alphaZero + b) 1 betaZero :=
      (hasDerivAt_id' betaZero).const_add alphaZero
    have hComp : HasDerivAt (fun b : ℝ => reducedFirstDerivative (alphaZero + b))
        (curvature * 1) betaZero :=
      hSecond.comp betaZero hArg
    rw [mul_one] at hComp
    exact hComp
  · have hConst :
        (fun t : ℝ => compositeDilatonFunctional reducedAction (alphaZero + t) (betaZero - t)) =
        fun _ : ℝ => reducedAction (alphaZero + betaZero) := by
      funext t
      unfold compositeDilatonFunctional einsteinFrameLogarithmicCoordinate
      congr 1; ring
    rw [hConst]
    exact hasDerivAt_const 0 _
  · have h1 : HasDerivAt (fun t : ℝ => alphaZero + t) 1 0 :=
      (hasDerivAt_id' (0 : ℝ)).const_add alphaZero
    have h2 : HasDerivAt (fun t : ℝ => betaZero + t) 1 0 :=
      (hasDerivAt_id' (0 : ℝ)).const_add betaZero
    have hArg : HasDerivAt (fun t : ℝ => (alphaZero + t) + (betaZero + t)) (1 + 1) 0 :=
      h1.add h2
    have hAtZero : HasDerivAt reducedAction (reducedFirstDerivative (alphaZero + betaZero))
        ((alphaZero + 0) + (betaZero + 0)) := by
      have hSimp : (alphaZero + 0) + (betaZero + 0) = alphaZero + betaZero := by ring
      rw [hSimp]
      exact hFirst (alphaZero + betaZero)
    have hComp :
        HasDerivAt (fun t : ℝ => reducedAction ((alphaZero + t) + (betaZero + t)))
          (reducedFirstDerivative (alphaZero + betaZero) * (1 + 1)) 0 :=
      hAtZero.comp 0 hArg
    rw [show reducedFirstDerivative (alphaZero + betaZero) * (1 + 1) =
        2 * reducedFirstDerivative (alphaZero + betaZero) by ring] at hComp
    exact hComp
  · have h1 : HasDerivAt (fun t : ℝ => alphaZero + t) 1 0 :=
      (hasDerivAt_id' (0 : ℝ)).const_add alphaZero
    have h2 : HasDerivAt (fun t : ℝ => betaZero + t) 1 0 :=
      (hasDerivAt_id' (0 : ℝ)).const_add betaZero
    have hArg : HasDerivAt (fun t : ℝ => (alphaZero + t) + (betaZero + t)) (1 + 1) 0 :=
      h1.add h2
    have hAtZero : HasDerivAt reducedFirstDerivative curvature
        ((alphaZero + 0) + (betaZero + 0)) := by
      have hSimp : (alphaZero + 0) + (betaZero + 0) = alphaZero + betaZero := by ring
      rw [hSimp]
      exact hSecond
    have hComp :
        HasDerivAt (fun t : ℝ => reducedFirstDerivative ((alphaZero + t) + (betaZero + t)))
          (curvature * (1 + 1)) 0 :=
      hAtZero.comp 0 hArg
    have hScaled :
        HasDerivAt (fun t : ℝ => 2 * reducedFirstDerivative ((alphaZero + t) + (betaZero + t)))
          (2 * (curvature * (1 + 1))) 0 :=
      hComp.const_mul 2
    rw [show (2 : ℝ) * (curvature * (1 + 1)) = 4 * curvature by ring] at hScaled
    exact hScaled

private theorem composite_dilaton_hessian_spectrum_and_gibbons_hawking_perry_persistence (curvature : ℝ) :
    (compositeDilatonHessianMatrix curvature)ᵀ = compositeDilatonHessianMatrix curvature ∧
    (compositeDilatonHessianMatrix curvature).det = 0 ∧
    Matrix.trace (compositeDilatonHessianMatrix curvature) = 2 * curvature ∧
    (compositeDilatonHessianMatrix curvature).mulVec weylGaugeDirectionVector = 0 ∧
    (compositeDilatonHessianMatrix curvature).mulVec einsteinFrameDirectionVector =
      (2 * curvature) • einsteinFrameDirectionVector ∧
    (∀ eigenvalue : ℝ,
      (compositeDilatonHessianMatrix curvature - eigenvalue • (1 : Matrix (Fin 2) (Fin 2) ℝ)).det = 0 ↔
      eigenvalue = 0 ∨ eigenvalue = 2 * curvature) ∧
    (∀ deltaAlpha deltaBeta : ℝ,
      dotProduct ![deltaAlpha, deltaBeta]
        ((compositeDilatonHessianMatrix curvature).mulVec ![deltaAlpha, deltaBeta]) =
      curvature * (deltaAlpha + deltaBeta) ^ 2) ∧
    (curvature < 0 →
      2 * curvature < 0 ∧
      (∀ deltaAlpha deltaBeta : ℝ,
        dotProduct ![deltaAlpha, deltaBeta]
          ((compositeDilatonHessianMatrix curvature).mulVec ![deltaAlpha, deltaBeta]) ≤ 0) ∧
      (∀ deltaAlpha deltaBeta : ℝ,
        dotProduct ![deltaAlpha, deltaBeta]
          ((compositeDilatonHessianMatrix curvature).mulVec ![deltaAlpha, deltaBeta]) < 0 ↔
        deltaAlpha + deltaBeta ≠ 0)) := by
  have hQuad : ∀ deltaAlpha deltaBeta : ℝ,
      dotProduct ![deltaAlpha, deltaBeta]
        ((compositeDilatonHessianMatrix curvature).mulVec ![deltaAlpha, deltaBeta]) =
      curvature * (deltaAlpha + deltaBeta) ^ 2 := by
    intro deltaAlpha deltaBeta
    simp [compositeDilatonHessianMatrix, Matrix.mulVec, dotProduct, Fin.sum_univ_two]
    ring
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, hQuad, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;> simp [compositeDilatonHessianMatrix]
  · simp [compositeDilatonHessianMatrix, Matrix.det_fin_two]
  · simp [compositeDilatonHessianMatrix, Matrix.trace, Matrix.diag, Fin.sum_univ_two]
    ring
  · ext i
    fin_cases i <;>
      simp [compositeDilatonHessianMatrix, weylGaugeDirectionVector, Matrix.mulVec,
        dotProduct, Fin.sum_univ_two]
  · ext i
    fin_cases i <;>
      simp [compositeDilatonHessianMatrix, einsteinFrameDirectionVector, Matrix.mulVec,
        dotProduct, Fin.sum_univ_two] <;> ring
  · intro eigenvalue
    have hChar :
        (compositeDilatonHessianMatrix curvature - eigenvalue • (1 : Matrix (Fin 2) (Fin 2) ℝ)).det =
        eigenvalue * (eigenvalue - 2 * curvature) := by
      simp [compositeDilatonHessianMatrix, Matrix.det_fin_two]
      ring
    rw [hChar, mul_eq_zero, sub_eq_zero]
  · intro hCurvNeg
    refine ⟨by linarith, ?_, ?_⟩
    · intro deltaAlpha deltaBeta
      rw [hQuad]
      exact mul_nonpos_of_nonpos_of_nonneg (le_of_lt hCurvNeg) (sq_nonneg _)
    · intro deltaAlpha deltaBeta
      rw [hQuad]
      constructor
      · intro hLt hZero
        rw [hZero] at hLt
        linarith
      · intro hNe
        exact mul_neg_of_neg_of_pos hCurvNeg (sq_pos_of_ne_zero hNe)

private theorem composite_block_hessian_nullspace_and_doubling {vertexCount : ℕ}
    (einsteinHessian : Matrix (Fin vertexCount) (Fin vertexCount) ℝ)
    (profile : Fin vertexCount → ℝ) :
    (compositeBlockHessianMatrix einsteinHessian).mulVec (weylBlockGaugeVector profile) = 0 ∧
    (compositeBlockHessianMatrix einsteinHessian).mulVec (einsteinBlockInvariantVector profile) =
      (2 : ℝ) • einsteinBlockInvariantVector (einsteinHessian.mulVec profile) ∧
    dotProduct (einsteinBlockInvariantVector profile)
      ((compositeBlockHessianMatrix einsteinHessian).mulVec
        (einsteinBlockInvariantVector profile)) =
    4 * dotProduct profile (einsteinHessian.mulVec profile) := by
  have hNull :
      (compositeBlockHessianMatrix einsteinHessian).mulVec (weylBlockGaugeVector profile) = 0 := by
    funext row
    cases row with
    | inl i =>
      simp [compositeBlockHessianMatrix, weylBlockGaugeVector, Matrix.mulVec, dotProduct,
        Fintype.sum_sum_type]
    | inr i =>
      simp [compositeBlockHessianMatrix, weylBlockGaugeVector, Matrix.mulVec, dotProduct,
        Fintype.sum_sum_type]
  have hDouble :
      (compositeBlockHessianMatrix einsteinHessian).mulVec (einsteinBlockInvariantVector profile) =
      (2 : ℝ) • einsteinBlockInvariantVector (einsteinHessian.mulVec profile) := by
    funext row
    cases row with
    | inl i =>
      simp [compositeBlockHessianMatrix, einsteinBlockInvariantVector, Matrix.mulVec, dotProduct,
        Fintype.sum_sum_type]
      ring
    | inr i =>
      simp [compositeBlockHessianMatrix, einsteinBlockInvariantVector, Matrix.mulVec, dotProduct,
        Fintype.sum_sum_type]
      ring
  refine ⟨hNull, hDouble, ?_⟩
  rw [hDouble]
  simp only [dotProduct, Pi.smul_apply, smul_eq_mul, Fintype.sum_sum_type,
    einsteinBlockInvariantVector, Sum.elim_inl, Sum.elim_inr]
  have hPull :
      (∑ x : Fin vertexCount, profile x * (2 * (einsteinHessian.mulVec profile) x)) =
      2 * (∑ x : Fin vertexCount, profile x * (einsteinHessian.mulVec profile) x) := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun x _ => by ring
  rw [hPull]
  ring

private theorem conformal_laplacian_covariance_four_dimension
    (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ)
    (hMetricSymmetric : ∀ mu nu : Fin 4, inverseMetric mu nu = inverseMetric nu mu)
    (inverseMetricDerivative : Fin 4 → Matrix (Fin 4) (Fin 4) ℝ)
    (volumeLogarithmicDerivative : Fin 4 → ℝ)
    (omega : ℝ) (hOmegaNeZero : omega ≠ 0)
    (omegaFirstDerivative : Fin 4 → ℝ)
    (omegaSecondDerivative : Matrix (Fin 4) (Fin 4) ℝ)
    (field : ℝ) (fieldFirstDerivative : Fin 4 → ℝ)
    (fieldSecondDerivative : Matrix (Fin 4) (Fin 4) ℝ) :
    curvedScalarLaplacianFourDimension
      (conformalScaledInverseMetric omega inverseMetric)
      (conformalScaledInverseMetricDerivative omega omegaFirstDerivative
        inverseMetric inverseMetricDerivative)
      (conformalScaledVolumeLogarithmicDerivative omega omegaFirstDerivative volumeLogarithmicDerivative)
      (conformalScaledFieldDerivative omega omegaFirstDerivative field fieldFirstDerivative)
      (conformalScaledFieldSecondDerivative omega omegaFirstDerivative omegaSecondDerivative
        field fieldFirstDerivative fieldSecondDerivative) =
    omega⁻¹ ^ 3 *
      curvedScalarLaplacianFourDimension inverseMetric inverseMetricDerivative
        volumeLogarithmicDerivative fieldFirstDerivative fieldSecondDerivative -
    omega⁻¹ ^ 4 * field *
      curvedScalarLaplacianFourDimension inverseMetric inverseMetricDerivative
        volumeLogarithmicDerivative omegaFirstDerivative omegaSecondDerivative := by
  have hSwapCross :
      ∑ mu : Fin 4, ∑ nu : Fin 4,
        inverseMetric mu nu * omegaFirstDerivative nu * fieldFirstDerivative mu =
      ∑ mu : Fin 4, ∑ nu : Fin 4,
        inverseMetric mu nu * omegaFirstDerivative mu * fieldFirstDerivative nu := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun mu _ => Finset.sum_congr rfl fun nu _ => ?_
    rw [hMetricSymmetric nu mu]
  have hCombined :
      curvedScalarLaplacianFourDimension
        (conformalScaledInverseMetric omega inverseMetric)
        (conformalScaledInverseMetricDerivative omega omegaFirstDerivative
          inverseMetric inverseMetricDerivative)
        (conformalScaledVolumeLogarithmicDerivative omega omegaFirstDerivative volumeLogarithmicDerivative)
        (conformalScaledFieldDerivative omega omegaFirstDerivative field fieldFirstDerivative)
        (conformalScaledFieldSecondDerivative omega omegaFirstDerivative omegaSecondDerivative
          field fieldFirstDerivative fieldSecondDerivative) =
      (∑ mu : Fin 4, ∑ nu : Fin 4,
        (omega⁻¹ ^ 3 *
          (inverseMetric mu nu * fieldSecondDerivative mu nu +
            (inverseMetricDerivative mu mu nu + volumeLogarithmicDerivative mu * inverseMetric mu nu) *
              fieldFirstDerivative nu) -
         omega⁻¹ ^ 4 * field *
          (inverseMetric mu nu * omegaSecondDerivative mu nu +
            (inverseMetricDerivative mu mu nu + volumeLogarithmicDerivative mu * inverseMetric mu nu) *
              omegaFirstDerivative nu))) +
      omega⁻¹ ^ 4 *
        ((∑ mu : Fin 4, ∑ nu : Fin 4,
            inverseMetric mu nu * omegaFirstDerivative mu * fieldFirstDerivative nu) -
         (∑ mu : Fin 4, ∑ nu : Fin 4,
            inverseMetric mu nu * omegaFirstDerivative nu * fieldFirstDerivative mu)) := by
    unfold curvedScalarLaplacianFourDimension conformalScaledInverseMetric
      conformalScaledInverseMetricDerivative conformalScaledVolumeLogarithmicDerivative
      conformalScaledFieldDerivative conformalScaledFieldSecondDerivative
    simp only [Matrix.of_apply, ← Finset.sum_sub_distrib, Finset.mul_sum, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun mu _ => Finset.sum_congr rfl fun nu _ => ?_
    have _ := hOmegaNeZero
    ring
  rw [hCombined, hSwapCross, sub_self, mul_zero, add_zero]
  unfold curvedScalarLaplacianFourDimension
  simp only [Finset.sum_sub_distrib, ← Finset.mul_sum]

private theorem conformal_yamabe_operator_covariance_and_invariance
    (volumeElement ricciScalar omega omegaLaplacian
      dilaton dilatonLaplacian matterScalar matterLaplacian : ℝ)
    (hOmegaNeZero : omega ≠ 0) :
    let scaledVolume := omega ^ 4 * volumeElement
    let scaledRicci := conformalScaledRicciScalar omega ricciScalar omegaLaplacian
    let scaledDilaton := omega⁻¹ * dilaton
    let scaledMatter := omega⁻¹ * matterScalar
    let scaledDilatonLaplacian :=
      omega⁻¹ ^ 3 * dilatonLaplacian - omega⁻¹ ^ 4 * dilaton * omegaLaplacian
    let scaledMatterLaplacian :=
      omega⁻¹ ^ 3 * matterLaplacian - omega⁻¹ ^ 4 * matterScalar * omegaLaplacian
    (-scaledDilatonLaplacian + (1 / 6 : ℝ) * scaledRicci * scaledDilaton =
      omega⁻¹ ^ 3 * (-dilatonLaplacian + (1 / 6 : ℝ) * ricciScalar * dilaton)) ∧
    conformalScalarSingleOperatorDensity (1 / 6)
      scaledVolume scaledRicci scaledDilaton scaledDilatonLaplacian =
      conformalScalarSingleOperatorDensity (1 / 6)
        volumeElement ricciScalar dilaton dilatonLaplacian ∧
    conformalDilatonOperatorLagrangian
      scaledVolume scaledRicci scaledDilaton scaledDilatonLaplacian
      scaledMatter scaledMatterLaplacian =
      conformalDilatonOperatorLagrangian
        volumeElement ricciScalar dilaton dilatonLaplacian matterScalar matterLaplacian := by
  dsimp only
  refine ⟨?_, ?_, ?_⟩
  · unfold conformalScaledRicciScalar
    ring
  · unfold conformalScalarSingleOperatorDensity conformalScaledRicciScalar
    field_simp [hOmegaNeZero]
    ring
  · unfold conformalDilatonOperatorLagrangian conformalScalarSingleOperatorDensity
      conformalScaledRicciScalar
    field_simp [hOmegaNeZero]
    ring

private theorem conformal_single_kinetic_weyl_identity
    (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ)
    (hMetricSymmetric : ∀ mu nu : Fin 4, inverseMetric mu nu = inverseMetric nu mu)
    (inverseMetricDerivative : Fin 4 → Matrix (Fin 4) (Fin 4) ℝ)
    (volumeElement : ℝ) (volumeLogarithmicDerivative : Fin 4 → ℝ) (ricciScalar : ℝ)
    (omega : ℝ) (hOmegaNeZero : omega ≠ 0)
    (omegaFirstDerivative : Fin 4 → ℝ) (omegaSecondDerivative : Matrix (Fin 4) (Fin 4) ℝ)
    (field : ℝ) (fieldFirstDerivative : Fin 4 → ℝ) :
    let omegaLaplacian :=
      curvedScalarLaplacianFourDimension inverseMetric inverseMetricDerivative
        volumeLogarithmicDerivative omegaFirstDerivative omegaSecondDerivative
    let scaledVolume := omega ^ 4 * volumeElement
    let scaledInverseMetric := conformalScaledInverseMetric omega inverseMetric
    let scaledRicci := conformalScaledRicciScalar omega ricciScalar omegaLaplacian
    let scaledField := omega⁻¹ * field
    let scaledFieldDerivative :=
      conformalScaledFieldDerivative omega omegaFirstDerivative field fieldFirstDerivative
    conformalScalarSingleKineticDensity (1 / 6) scaledVolume scaledRicci scaledField
      (curvedGradientInnerProductFourDimension scaledInverseMetric
        scaledFieldDerivative scaledFieldDerivative) =
    conformalScalarSingleKineticDensity (1 / 6) volumeElement ricciScalar field
      (curvedGradientInnerProductFourDimension inverseMetric
        fieldFirstDerivative fieldFirstDerivative) +
    volumeElement *
      curvedVectorDivergenceFourDimension volumeLogarithmicDerivative
        (conformalWeylBoundaryCurrent inverseMetric omega omegaFirstDerivative field)
        (conformalWeylBoundaryCurrentDerivative inverseMetric inverseMetricDerivative
          omega omegaFirstDerivative omegaSecondDerivative field fieldFirstDerivative) := by
  dsimp only
  have hSymGrad :
      ∑ mu : Fin 4, ∑ nu : Fin 4,
        inverseMetric mu nu * omegaFirstDerivative mu * fieldFirstDerivative nu =
      ∑ mu : Fin 4, ∑ nu : Fin 4,
        inverseMetric mu nu * fieldFirstDerivative mu * omegaFirstDerivative nu := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun mu _ => Finset.sum_congr rfl fun nu _ => ?_
    rw [hMetricSymmetric nu mu]
    ring
  have hGradExpand :
      omega ^ 4 * curvedGradientInnerProductFourDimension
        (conformalScaledInverseMetric omega inverseMetric)
        (conformalScaledFieldDerivative omega omegaFirstDerivative field fieldFirstDerivative)
        (conformalScaledFieldDerivative omega omegaFirstDerivative field fieldFirstDerivative) =
      curvedGradientInnerProductFourDimension inverseMetric
        fieldFirstDerivative fieldFirstDerivative -
      2 * omega⁻¹ * field *
        curvedGradientInnerProductFourDimension inverseMetric
          fieldFirstDerivative omegaFirstDerivative +
      omega⁻¹ ^ 2 * field ^ 2 *
        curvedGradientInnerProductFourDimension inverseMetric
          omegaFirstDerivative omegaFirstDerivative := by
    unfold curvedGradientInnerProductFourDimension conformalScaledInverseMetric
      conformalScaledFieldDerivative
    have hCrossTerm :
        ∑ mu : Fin 4, ∑ nu : Fin 4,
          omega ^ 4 *
            (omega⁻¹ ^ 2 * inverseMetric mu nu *
              (omega⁻¹ * fieldFirstDerivative mu - omega⁻¹ ^ 2 * field * omegaFirstDerivative mu) *
              (omega⁻¹ * fieldFirstDerivative nu - omega⁻¹ ^ 2 * field * omegaFirstDerivative nu)) =
        (∑ mu : Fin 4, ∑ nu : Fin 4,
            inverseMetric mu nu * fieldFirstDerivative mu * fieldFirstDerivative nu) -
        omega⁻¹ * field *
          (∑ mu : Fin 4, ∑ nu : Fin 4,
            inverseMetric mu nu * fieldFirstDerivative mu * omegaFirstDerivative nu) -
        omega⁻¹ * field *
          (∑ mu : Fin 4, ∑ nu : Fin 4,
            inverseMetric mu nu * omegaFirstDerivative mu * fieldFirstDerivative nu) +
        omega⁻¹ ^ 2 * field ^ 2 *
          (∑ mu : Fin 4, ∑ nu : Fin 4,
            inverseMetric mu nu * omegaFirstDerivative mu * omegaFirstDerivative nu) := by
      simp only [Finset.mul_sum, ← Finset.sum_sub_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun mu _ => Finset.sum_congr rfl fun nu _ => ?_
      field_simp [hOmegaNeZero]
      ring
    rw [Finset.mul_sum]
    have hPull :
        ∑ x : Fin 4, omega ^ 4 * ∑ nu : Fin 4,
          (Matrix.of fun mu nu => omega⁻¹ ^ 2 * inverseMetric mu nu) x nu *
            (omega⁻¹ * fieldFirstDerivative x - omega⁻¹ ^ 2 * field * omegaFirstDerivative x) *
            (omega⁻¹ * fieldFirstDerivative nu - omega⁻¹ ^ 2 * field * omegaFirstDerivative nu) =
        ∑ mu : Fin 4, ∑ nu : Fin 4, omega ^ 4 *
          (omega⁻¹ ^ 2 * inverseMetric mu nu *
            (omega⁻¹ * fieldFirstDerivative mu - omega⁻¹ ^ 2 * field * omegaFirstDerivative mu) *
            (omega⁻¹ * fieldFirstDerivative nu - omega⁻¹ ^ 2 * field * omegaFirstDerivative nu)) := by
      refine Finset.sum_congr rfl fun mu _ => ?_
      rw [Finset.mul_sum]
      simp [Matrix.of_apply]
    rw [hPull, hCrossTerm, hSymGrad]
    ring
  have hDivExpand :
      curvedVectorDivergenceFourDimension volumeLogarithmicDerivative
        (conformalWeylBoundaryCurrent inverseMetric omega omegaFirstDerivative field)
        (conformalWeylBoundaryCurrentDerivative inverseMetric inverseMetricDerivative
          omega omegaFirstDerivative omegaSecondDerivative field fieldFirstDerivative) =
      (1 / 2 : ℝ) * omega⁻¹ ^ 2 * field ^ 2 *
        curvedGradientInnerProductFourDimension inverseMetric
          omegaFirstDerivative omegaFirstDerivative -
      omega⁻¹ * field *
        curvedGradientInnerProductFourDimension inverseMetric
          fieldFirstDerivative omegaFirstDerivative -
      (1 / 2 : ℝ) * omega⁻¹ * field ^ 2 *
        curvedScalarLaplacianFourDimension inverseMetric inverseMetricDerivative
          volumeLogarithmicDerivative omegaFirstDerivative omegaSecondDerivative := by
    unfold curvedVectorDivergenceFourDimension conformalWeylBoundaryCurrent
      conformalWeylBoundaryCurrentDerivative curvedGradientInnerProductFourDimension
      curvedScalarLaplacianFourDimension
    simp only [Matrix.of_apply, Finset.mul_sum, ← Finset.sum_sub_distrib, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun mu _ => Finset.sum_congr rfl fun nu _ => ?_
    ring
  unfold conformalScalarSingleKineticDensity conformalScaledRicciScalar
  have hScalFactor :
      omega ^ 4 * volumeElement *
        ((1 / 2 : ℝ) *
            curvedGradientInnerProductFourDimension
              (conformalScaledInverseMetric omega inverseMetric)
              (conformalScaledFieldDerivative omega omegaFirstDerivative field fieldFirstDerivative)
              (conformalScaledFieldDerivative omega omegaFirstDerivative field fieldFirstDerivative) +
          (1 / 2 : ℝ) * (1 / 6 : ℝ) *
            (omega⁻¹ ^ 2 *
              (ricciScalar -
                6 * omega⁻¹ *
                  curvedScalarLaplacianFourDimension inverseMetric inverseMetricDerivative
                    volumeLogarithmicDerivative omegaFirstDerivative omegaSecondDerivative)) *
            (omega⁻¹ * field) ^ 2) =
      volumeElement *
        ((1 / 2 : ℝ) *
            (omega ^ 4 *
              curvedGradientInnerProductFourDimension
                (conformalScaledInverseMetric omega inverseMetric)
                (conformalScaledFieldDerivative omega omegaFirstDerivative field fieldFirstDerivative)
                (conformalScaledFieldDerivative omega omegaFirstDerivative field fieldFirstDerivative)) +
          (1 / 12 : ℝ) * ricciScalar * field ^ 2 -
          (1 / 2 : ℝ) * omega⁻¹ * field ^ 2 *
            curvedScalarLaplacianFourDimension inverseMetric inverseMetricDerivative
              volumeLogarithmicDerivative omegaFirstDerivative omegaSecondDerivative) := by
    field_simp [hOmegaNeZero]
    ring
  rw [hScalFactor, hGradExpand, hDivExpand]
  ring

private theorem conformal_kinetic_lagrangian_weyl_identity
    (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ)
    (hMetricSymmetric : ∀ mu nu : Fin 4, inverseMetric mu nu = inverseMetric nu mu)
    (inverseMetricDerivative : Fin 4 → Matrix (Fin 4) (Fin 4) ℝ)
    (volumeElement : ℝ) (volumeLogarithmicDerivative : Fin 4 → ℝ) (ricciScalar : ℝ)
    (omega : ℝ) (hOmegaNeZero : omega ≠ 0)
    (omegaFirstDerivative : Fin 4 → ℝ) (omegaSecondDerivative : Matrix (Fin 4) (Fin 4) ℝ)
    (dilaton : ℝ) (dilatonFirstDerivative : Fin 4 → ℝ)
    (matterScalar : ℝ) (matterFirstDerivative : Fin 4 → ℝ) :
    let omegaLaplacian :=
      curvedScalarLaplacianFourDimension inverseMetric inverseMetricDerivative
        volumeLogarithmicDerivative omegaFirstDerivative omegaSecondDerivative
    let scaledVolume := omega ^ 4 * volumeElement
    let scaledInverseMetric := conformalScaledInverseMetric omega inverseMetric
    let scaledRicci := conformalScaledRicciScalar omega ricciScalar omegaLaplacian
    let scaledDilaton := omega⁻¹ * dilaton
    let scaledMatter := omega⁻¹ * matterScalar
    let scaledDilatonDerivative :=
      conformalScaledFieldDerivative omega omegaFirstDerivative dilaton dilatonFirstDerivative
    let scaledMatterDerivative :=
      conformalScaledFieldDerivative omega omegaFirstDerivative matterScalar matterFirstDerivative
    conformalDilatonKineticLagrangian scaledVolume scaledRicci
      scaledDilaton
      (curvedGradientInnerProductFourDimension scaledInverseMetric
        scaledDilatonDerivative scaledDilatonDerivative)
      scaledMatter
      (curvedGradientInnerProductFourDimension scaledInverseMetric
        scaledMatterDerivative scaledMatterDerivative) =
    conformalDilatonKineticLagrangian volumeElement ricciScalar
      dilaton
      (curvedGradientInnerProductFourDimension inverseMetric
        dilatonFirstDerivative dilatonFirstDerivative)
      matterScalar
      (curvedGradientInnerProductFourDimension inverseMetric
        matterFirstDerivative matterFirstDerivative) +
    volumeElement *
      (curvedVectorDivergenceFourDimension volumeLogarithmicDerivative
          (conformalWeylBoundaryCurrent inverseMetric omega omegaFirstDerivative matterScalar)
          (conformalWeylBoundaryCurrentDerivative inverseMetric inverseMetricDerivative
            omega omegaFirstDerivative omegaSecondDerivative matterScalar matterFirstDerivative) -
       curvedVectorDivergenceFourDimension volumeLogarithmicDerivative
          (conformalWeylBoundaryCurrent inverseMetric omega omegaFirstDerivative dilaton)
          (conformalWeylBoundaryCurrentDerivative inverseMetric inverseMetricDerivative
            omega omegaFirstDerivative omegaSecondDerivative dilaton dilatonFirstDerivative)) := by
  dsimp only
  unfold conformalDilatonKineticLagrangian
  rw [conformal_single_kinetic_weyl_identity inverseMetric hMetricSymmetric inverseMetricDerivative
        volumeElement volumeLogarithmicDerivative ricciScalar omega hOmegaNeZero
        omegaFirstDerivative omegaSecondDerivative dilaton dilatonFirstDerivative,
      conformal_single_kinetic_weyl_identity inverseMetric hMetricSymmetric inverseMetricDerivative
        volumeElement volumeLogarithmicDerivative ricciScalar omega hOmegaNeZero
        omegaFirstDerivative omegaSecondDerivative matterScalar matterFirstDerivative]
  ring

private theorem conformal_coupling_one_sixth_uniqueness
    (couplingXi : ℝ) :
    (∀ (volumeElement ricciScalar omega omegaLaplacian field fieldLaplacian : ℝ),
      omega ≠ 0 →
      conformalScalarSingleOperatorDensity couplingXi
        (omega ^ 4 * volumeElement)
        (conformalScaledRicciScalar omega ricciScalar omegaLaplacian)
        (omega⁻¹ * field)
        (omega⁻¹ ^ 3 * fieldLaplacian - omega⁻¹ ^ 4 * field * omegaLaplacian) =
      conformalScalarSingleOperatorDensity couplingXi
        volumeElement ricciScalar field fieldLaplacian) ↔
    couplingXi = 1 / 6 := by
  constructor
  · intro hAll
    have hInst := hAll 1 0 1 1 1 0 one_ne_zero
    unfold conformalScalarSingleOperatorDensity conformalScaledRicciScalar at hInst
    norm_num at hInst
    linarith
  · rintro rfl volumeElement ricciScalar omega omegaLaplacian field fieldLaplacian hOmegaNeZero
    unfold conformalScalarSingleOperatorDensity conformalScaledRicciScalar
    field_simp [hOmegaNeZero]
    ring

private theorem conformal_kinetic_lagrangian_constant_weyl_invariance
    (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ)
    (hMetricSymmetric : ∀ mu nu : Fin 4, inverseMetric mu nu = inverseMetric nu mu)
    (inverseMetricDerivative : Fin 4 → Matrix (Fin 4) (Fin 4) ℝ)
    (volumeElement : ℝ) (volumeLogarithmicDerivative : Fin 4 → ℝ) (ricciScalar : ℝ)
    (omega : ℝ) (hOmegaNeZero : omega ≠ 0)
    (dilaton : ℝ) (dilatonFirstDerivative : Fin 4 → ℝ)
    (matterScalar : ℝ) (matterFirstDerivative : Fin 4 → ℝ) :
    let zeroFirst : Fin 4 → ℝ := fun _ => 0
    let zeroSecond : Matrix (Fin 4) (Fin 4) ℝ := 0
    curvedScalarLaplacianFourDimension inverseMetric inverseMetricDerivative
      volumeLogarithmicDerivative zeroFirst zeroSecond = 0 ∧
    (∀ (field : ℝ) (fieldFirstDerivative : Fin 4 → ℝ),
      curvedVectorDivergenceFourDimension volumeLogarithmicDerivative
        (conformalWeylBoundaryCurrent inverseMetric omega zeroFirst field)
        (conformalWeylBoundaryCurrentDerivative inverseMetric inverseMetricDerivative
          omega zeroFirst zeroSecond field fieldFirstDerivative) = 0) ∧
    conformalDilatonKineticLagrangian (omega ^ 4 * volumeElement)
      (conformalScaledRicciScalar omega ricciScalar 0)
      (omega⁻¹ * dilaton)
      (curvedGradientInnerProductFourDimension (conformalScaledInverseMetric omega inverseMetric)
        (conformalScaledFieldDerivative omega zeroFirst dilaton dilatonFirstDerivative)
        (conformalScaledFieldDerivative omega zeroFirst dilaton dilatonFirstDerivative))
      (omega⁻¹ * matterScalar)
      (curvedGradientInnerProductFourDimension (conformalScaledInverseMetric omega inverseMetric)
        (conformalScaledFieldDerivative omega zeroFirst matterScalar matterFirstDerivative)
        (conformalScaledFieldDerivative omega zeroFirst matterScalar matterFirstDerivative)) =
    conformalDilatonKineticLagrangian volumeElement ricciScalar
      dilaton
      (curvedGradientInnerProductFourDimension inverseMetric
        dilatonFirstDerivative dilatonFirstDerivative)
      matterScalar
      (curvedGradientInnerProductFourDimension inverseMetric
        matterFirstDerivative matterFirstDerivative) := by
  intro zeroFirst zeroSecond
  have hLapZero :
      curvedScalarLaplacianFourDimension inverseMetric inverseMetricDerivative
        volumeLogarithmicDerivative zeroFirst zeroSecond = 0 := by
    simp [curvedScalarLaplacianFourDimension, zeroFirst, zeroSecond]
  have hDivZero : ∀ (field : ℝ) (fieldFirstDerivative : Fin 4 → ℝ),
      curvedVectorDivergenceFourDimension volumeLogarithmicDerivative
        (conformalWeylBoundaryCurrent inverseMetric omega zeroFirst field)
        (conformalWeylBoundaryCurrentDerivative inverseMetric inverseMetricDerivative
          omega zeroFirst zeroSecond field fieldFirstDerivative) = 0 := by
    intro field fieldFirstDerivative
    simp [curvedVectorDivergenceFourDimension, conformalWeylBoundaryCurrent,
      conformalWeylBoundaryCurrentDerivative, zeroFirst, zeroSecond]
  refine ⟨hLapZero, hDivZero, ?_⟩
  have hFull := conformal_kinetic_lagrangian_weyl_identity inverseMetric hMetricSymmetric
    inverseMetricDerivative volumeElement volumeLogarithmicDerivative ricciScalar omega hOmegaNeZero
    zeroFirst zeroSecond dilaton dilatonFirstDerivative matterScalar matterFirstDerivative
  dsimp only at hFull
  rw [hLapZero, hDivZero matterScalar matterFirstDerivative,
    hDivZero dilaton dilatonFirstDerivative, sub_self, mul_zero, add_zero] at hFull
  exact hFull

private theorem conformal_einstein_frame_gauge_fixing
    (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ)
    (volumeElement ricciScalar dilaton : ℝ)
    (dilatonFirstDerivative : Fin 4 → ℝ)
    (matterScalar matterGradientSquared : ℝ)
    (hDilatonPos : 0 < dilaton) :
    let omegaEinstein := dilaton / Real.sqrt 6
    let omegaEinsteinDerivative : Fin 4 → ℝ := fun mu => dilatonFirstDerivative mu / Real.sqrt 6
    let scaledDilatonDerivative :=
      conformalScaledFieldDerivative omegaEinstein omegaEinsteinDerivative
        dilaton dilatonFirstDerivative
    omegaEinstein ≠ 0 ∧
    omegaEinstein⁻¹ * dilaton = Real.sqrt 6 ∧
    scaledDilatonDerivative = 0 ∧
    curvedGradientInnerProductFourDimension
      (conformalScaledInverseMetric omegaEinstein inverseMetric)
      scaledDilatonDerivative scaledDilatonDerivative = 0 ∧
    conformalDilatonKineticLagrangian volumeElement ricciScalar
      (omegaEinstein⁻¹ * dilaton)
      (curvedGradientInnerProductFourDimension
        (conformalScaledInverseMetric omegaEinstein inverseMetric)
        scaledDilatonDerivative scaledDilatonDerivative)
      (omegaEinstein⁻¹ * matterScalar) matterGradientSquared =
    volumeElement *
      (-(1 / 2 : ℝ) * ricciScalar +
        (1 / 2 : ℝ) * matterGradientSquared +
        (1 / 12 : ℝ) * ricciScalar * (omegaEinstein⁻¹ * matterScalar) ^ 2) := by
  intro omegaEinstein omegaEinsteinDerivative scaledDilatonDerivative
  have hSqrt6Pos : 0 < Real.sqrt 6 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrt6Ne : Real.sqrt 6 ≠ 0 := ne_of_gt hSqrt6Pos
  have hDilatonNe : dilaton ≠ 0 := ne_of_gt hDilatonPos
  have hSq6 : Real.sqrt 6 ^ 2 = 6 := Real.sq_sqrt (by norm_num)
  have hOmegaNe : omegaEinstein ≠ 0 := div_ne_zero hDilatonNe hSqrt6Ne
  have hGaugeFixed : omegaEinstein⁻¹ * dilaton = Real.sqrt 6 := by
    dsimp [omegaEinstein]
    field_simp [hDilatonNe, hSqrt6Ne]
  have hDerivZero : scaledDilatonDerivative = 0 := by
    funext mu
    simp only [scaledDilatonDerivative, conformalScaledFieldDerivative,
      omegaEinstein, omegaEinsteinDerivative, Pi.zero_apply]
    field_simp [hDilatonNe, hSqrt6Ne]
    ring
  have hGradZero :
      curvedGradientInnerProductFourDimension
        (conformalScaledInverseMetric omegaEinstein inverseMetric)
        scaledDilatonDerivative scaledDilatonDerivative = 0 := by
    rw [hDerivZero]
    simp [curvedGradientInnerProductFourDimension]
  refine ⟨hOmegaNe, hGaugeFixed, hDerivZero, hGradZero, ?_⟩
  rw [hGaugeFixed, hGradZero]
  unfold conformalDilatonKineticLagrangian conformalScalarSingleKineticDensity
  rw [hSq6]
  ring

/--
Scope: Formalizes exact conformal-dilaton local Weyl compensator decoupling and Einstein-frame
Gibbons-Hawking-Perry persistence together with exact 4D curved-coordinate conformal scalar-tensor
invariance:
1. For any `C²` composite functional `F(α, β) = f(α + β)` (`α = ln Ω`, `β = ln(φ / √6)`),
   `u = α + β` is strictly invariant and `w = α - β` shifts by `+2 δ` under local Weyl shifts
   `(α, β) ↦ (α + δ, β - δ)`, all four `HasDerivAt` second partial derivatives equal
   `c = f''(α₀ + β₀)`, the `2 × 2` Hessian `H(c)` has `det H = 0`, `trace H = 2 c`, exact Weyl
   null vector `(1, -1)` (`H (1, -1) = 0`), exact Einstein-frame eigenvector `(1, 1)` with
   eigenvalue `2 c`, eigenvalues `{0, 2 c}`, and quadratic form `c (v_α + v_β)²`. For `c < 0`,
   the Euclidean Gibbons-Hawking-Perry negative sign persists strictly on `v_α + v_β ≠ 0` while
   `v_α - v_β` decouples as pure gauge. Extends to arbitrary `N`-vertex block Hessians
   `[[K, K], [K, K]]`.
2. In curved 4D coordinates with arbitrary symmetric inverse metric `g^{μν}`, metric derivatives,
   and volume logarithmic derivative `γ_μ = (∂_μ √|g|) / √|g|`, proves the exact Yamabe covariance
   `□̃ (Ω⁻¹ φ) = Ω⁻³ □ φ - Ω⁻⁴ φ □ Ω` and `(-□̃ + (1 / 6) R̃)(Ω⁻¹ φ) = Ω⁻³ (-□ + (1 / 6) R) φ`,
   exact pointwise invariance `L_conf_op(Ω² g, Ω⁻¹ φ, Ω⁻¹ s) = L_conf_op(g, φ, s)`, exact
   first-order kinetic + `ξ = 1 / 6` curvature coupling invariance up to the explicit covariant
   boundary divergence `√|g| ∇_μ (J_s^μ - J_φ^μ)`, explicit vanishing of `□ Ω` and `∇_μ J^μ` with
   pointwise invariance for constant global Weyl scalings (`∇Ω = 0, □Ω = 0`), uniqueness of
   `ξ = 1 / 6`, and exact Einstein-frame gauge fixing at `Ω = φ / √6` (explicitly proving
   `∂_μ (Ω⁻¹ φ) = 0` and vanishing rescaled dilaton kinetic term).

Does not prove: Periodic `D₄` triangulation `64 × 64` Regge-dilaton numerical eigenspectra,
`O(a²)` convergence slopes of the additive discrete Regge-dilaton action, or Lorentzian contour
/ CDT resolution of the Euclidean Gibbons-Hawking-Perry negative mode on `α + β` (all verified
deterministically in the companion TypeScript laboratory). The 4D Ricci scalar Weyl transformation
law `R̃ = Ω⁻² (R - 6 Ω⁻¹ □ Ω)` and the 4D coordinate partial-derivative expansions
(`conformalScaledInverseMetricDerivative`, `conformalScaledVolumeLogarithmicDerivative`,
`conformalScaledFieldDerivative`, `conformalScaledFieldSecondDerivative`, and
`conformalWeylBoundaryCurrentDerivative`) are taken as algebraic 2-jet definitions rather than
derived from Christoffel symbols or smooth-manifold `fderiv`.
-/
theorem thm_conformal_dilaton_weyl_compensator_decoupling_and_einstein_frame_invariant :
    -- (1) Exact (alpha, beta) composite functional, 2x2 Hessian spectrum, GHP persistence, and N-vertex block lift
    ((∀ (reducedAction reducedFirstDerivative : ℝ → ℝ) (alphaZero betaZero curvature : ℝ),
        (∀ u : ℝ, HasDerivAt reducedAction (reducedFirstDerivative u) u) →
        HasDerivAt reducedFirstDerivative curvature (alphaZero + betaZero) →
        (∀ alpha beta shift : ℝ,
          einsteinFrameLogarithmicCoordinate (alpha + shift) (beta - shift) =
            einsteinFrameLogarithmicCoordinate alpha beta ∧
          weylGaugeLogarithmicCoordinate (alpha + shift) (beta - shift) =
            weylGaugeLogarithmicCoordinate alpha beta + 2 * shift ∧
          compositeDilatonFunctional reducedAction (alpha + shift) (beta - shift) =
            compositeDilatonFunctional reducedAction alpha beta) ∧
        (∀ alpha beta : ℝ,
          HasDerivAt (fun a => compositeDilatonFunctional reducedAction a beta)
            (reducedFirstDerivative (alpha + beta)) alpha ∧
          HasDerivAt (fun b => compositeDilatonFunctional reducedAction alpha b)
            (reducedFirstDerivative (alpha + beta)) beta) ∧
        HasDerivAt (fun a => reducedFirstDerivative (a + betaZero)) curvature alphaZero ∧
        HasDerivAt (fun b => reducedFirstDerivative (alphaZero + b)) curvature betaZero ∧
        HasDerivAt
          (fun t => compositeDilatonFunctional reducedAction (alphaZero + t) (betaZero - t)) 0 0 ∧
        HasDerivAt
          (fun t => compositeDilatonFunctional reducedAction (alphaZero + t) (betaZero + t))
          (2 * reducedFirstDerivative (alphaZero + betaZero)) 0 ∧
        HasDerivAt (fun t => 2 * reducedFirstDerivative ((alphaZero + t) + (betaZero + t)))
          (4 * curvature) 0) ∧
     (∀ curvature : ℝ,
        (compositeDilatonHessianMatrix curvature)ᵀ = compositeDilatonHessianMatrix curvature ∧
        (compositeDilatonHessianMatrix curvature).det = 0 ∧
        Matrix.trace (compositeDilatonHessianMatrix curvature) = 2 * curvature ∧
        (compositeDilatonHessianMatrix curvature).mulVec weylGaugeDirectionVector = 0 ∧
        (compositeDilatonHessianMatrix curvature).mulVec einsteinFrameDirectionVector =
          (2 * curvature) • einsteinFrameDirectionVector ∧
        (∀ eigenvalue : ℝ,
          (compositeDilatonHessianMatrix curvature -
              eigenvalue • (1 : Matrix (Fin 2) (Fin 2) ℝ)).det = 0 ↔
          eigenvalue = 0 ∨ eigenvalue = 2 * curvature) ∧
        (∀ deltaAlpha deltaBeta : ℝ,
          dotProduct ![deltaAlpha, deltaBeta]
            ((compositeDilatonHessianMatrix curvature).mulVec ![deltaAlpha, deltaBeta]) =
          curvature * (deltaAlpha + deltaBeta) ^ 2) ∧
        (curvature < 0 →
          2 * curvature < 0 ∧
          (∀ deltaAlpha deltaBeta : ℝ,
            dotProduct ![deltaAlpha, deltaBeta]
              ((compositeDilatonHessianMatrix curvature).mulVec ![deltaAlpha, deltaBeta]) ≤ 0) ∧
          (∀ deltaAlpha deltaBeta : ℝ,
            dotProduct ![deltaAlpha, deltaBeta]
              ((compositeDilatonHessianMatrix curvature).mulVec ![deltaAlpha, deltaBeta]) < 0 ↔
            deltaAlpha + deltaBeta ≠ 0))) ∧
     (∀ (vertexCount : ℕ)
        (einsteinHessian : Matrix (Fin vertexCount) (Fin vertexCount) ℝ)
        (profile : Fin vertexCount → ℝ),
        (compositeBlockHessianMatrix einsteinHessian).mulVec (weylBlockGaugeVector profile) = 0 ∧
        (compositeBlockHessianMatrix einsteinHessian).mulVec
            (einsteinBlockInvariantVector profile) =
          (2 : ℝ) • einsteinBlockInvariantVector (einsteinHessian.mulVec profile) ∧
        dotProduct (einsteinBlockInvariantVector profile)
          ((compositeBlockHessianMatrix einsteinHessian).mulVec
            (einsteinBlockInvariantVector profile)) =
        4 * dotProduct profile (einsteinHessian.mulVec profile))) ∧
    -- (2) Exact 4D curved-coordinate conformal Laplacian, Yamabe invariance, first-order kinetic + xi=1/6 identity, and Einstein frame
    ((∀ (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ),
        (∀ mu nu : Fin 4, inverseMetric mu nu = inverseMetric nu mu) →
        ∀ (inverseMetricDerivative : Fin 4 → Matrix (Fin 4) (Fin 4) ℝ)
          (volumeLogarithmicDerivative : Fin 4 → ℝ) (omega : ℝ), omega ≠ 0 →
        ∀ (omegaFirstDerivative : Fin 4 → ℝ) (omegaSecondDerivative : Matrix (Fin 4) (Fin 4) ℝ)
          (field : ℝ) (fieldFirstDerivative : Fin 4 → ℝ)
          (fieldSecondDerivative : Matrix (Fin 4) (Fin 4) ℝ),
          curvedScalarLaplacianFourDimension
            (conformalScaledInverseMetric omega inverseMetric)
            (conformalScaledInverseMetricDerivative omega omegaFirstDerivative
              inverseMetric inverseMetricDerivative)
            (conformalScaledVolumeLogarithmicDerivative omega omegaFirstDerivative volumeLogarithmicDerivative)
            (conformalScaledFieldDerivative omega omegaFirstDerivative field fieldFirstDerivative)
            (conformalScaledFieldSecondDerivative omega omegaFirstDerivative omegaSecondDerivative
              field fieldFirstDerivative fieldSecondDerivative) =
          omega⁻¹ ^ 3 *
            curvedScalarLaplacianFourDimension inverseMetric inverseMetricDerivative
              volumeLogarithmicDerivative fieldFirstDerivative fieldSecondDerivative -
          omega⁻¹ ^ 4 * field *
            curvedScalarLaplacianFourDimension inverseMetric inverseMetricDerivative
              volumeLogarithmicDerivative omegaFirstDerivative omegaSecondDerivative) ∧
     (∀ (volumeElement ricciScalar omega omegaLaplacian
          dilaton dilatonLaplacian matterScalar matterLaplacian : ℝ),
        omega ≠ 0 →
        let scaledVolume := omega ^ 4 * volumeElement
        let scaledRicci := conformalScaledRicciScalar omega ricciScalar omegaLaplacian
        let scaledDilaton := omega⁻¹ * dilaton
        let scaledMatter := omega⁻¹ * matterScalar
        let scaledDilatonLaplacian :=
          omega⁻¹ ^ 3 * dilatonLaplacian - omega⁻¹ ^ 4 * dilaton * omegaLaplacian
        let scaledMatterLaplacian :=
          omega⁻¹ ^ 3 * matterLaplacian - omega⁻¹ ^ 4 * matterScalar * omegaLaplacian
        (-scaledDilatonLaplacian + (1 / 6 : ℝ) * scaledRicci * scaledDilaton =
          omega⁻¹ ^ 3 * (-dilatonLaplacian + (1 / 6 : ℝ) * ricciScalar * dilaton)) ∧
        conformalScalarSingleOperatorDensity (1 / 6)
          scaledVolume scaledRicci scaledDilaton scaledDilatonLaplacian =
          conformalScalarSingleOperatorDensity (1 / 6)
            volumeElement ricciScalar dilaton dilatonLaplacian ∧
        conformalDilatonOperatorLagrangian
          scaledVolume scaledRicci scaledDilaton scaledDilatonLaplacian
          scaledMatter scaledMatterLaplacian =
          conformalDilatonOperatorLagrangian
            volumeElement ricciScalar dilaton dilatonLaplacian matterScalar matterLaplacian) ∧
     (∀ (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ),
        (∀ mu nu : Fin 4, inverseMetric mu nu = inverseMetric nu mu) →
        ∀ (inverseMetricDerivative : Fin 4 → Matrix (Fin 4) (Fin 4) ℝ)
          (volumeElement : ℝ) (volumeLogarithmicDerivative : Fin 4 → ℝ) (ricciScalar : ℝ)
          (omega : ℝ), omega ≠ 0 →
        ∀ (omegaFirstDerivative : Fin 4 → ℝ) (omegaSecondDerivative : Matrix (Fin 4) (Fin 4) ℝ)
          (dilaton : ℝ) (dilatonFirstDerivative : Fin 4 → ℝ)
          (matterScalar : ℝ) (matterFirstDerivative : Fin 4 → ℝ),
          let omegaLaplacian :=
            curvedScalarLaplacianFourDimension inverseMetric inverseMetricDerivative
              volumeLogarithmicDerivative omegaFirstDerivative omegaSecondDerivative
          let scaledVolume := omega ^ 4 * volumeElement
          let scaledInverseMetric := conformalScaledInverseMetric omega inverseMetric
          let scaledRicci := conformalScaledRicciScalar omega ricciScalar omegaLaplacian
          let scaledDilaton := omega⁻¹ * dilaton
          let scaledMatter := omega⁻¹ * matterScalar
          let scaledDilatonDerivative :=
            conformalScaledFieldDerivative omega omegaFirstDerivative dilaton dilatonFirstDerivative
          let scaledMatterDerivative :=
            conformalScaledFieldDerivative omega omegaFirstDerivative
              matterScalar matterFirstDerivative
          conformalDilatonKineticLagrangian scaledVolume scaledRicci
            scaledDilaton
            (curvedGradientInnerProductFourDimension scaledInverseMetric
              scaledDilatonDerivative scaledDilatonDerivative)
            scaledMatter
            (curvedGradientInnerProductFourDimension scaledInverseMetric
              scaledMatterDerivative scaledMatterDerivative) =
          conformalDilatonKineticLagrangian volumeElement ricciScalar
            dilaton
            (curvedGradientInnerProductFourDimension inverseMetric
              dilatonFirstDerivative dilatonFirstDerivative)
            matterScalar
            (curvedGradientInnerProductFourDimension inverseMetric
              matterFirstDerivative matterFirstDerivative) +
          volumeElement *
            (curvedVectorDivergenceFourDimension volumeLogarithmicDerivative
                (conformalWeylBoundaryCurrent inverseMetric omega omegaFirstDerivative matterScalar)
                (conformalWeylBoundaryCurrentDerivative inverseMetric inverseMetricDerivative
                  omega omegaFirstDerivative omegaSecondDerivative
                  matterScalar matterFirstDerivative) -
             curvedVectorDivergenceFourDimension volumeLogarithmicDerivative
                (conformalWeylBoundaryCurrent inverseMetric omega omegaFirstDerivative dilaton)
                (conformalWeylBoundaryCurrentDerivative inverseMetric inverseMetricDerivative
                  omega omegaFirstDerivative omegaSecondDerivative
                  dilaton dilatonFirstDerivative))) ∧
     (∀ (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ),
        (∀ mu nu : Fin 4, inverseMetric mu nu = inverseMetric nu mu) →
        ∀ (inverseMetricDerivative : Fin 4 → Matrix (Fin 4) (Fin 4) ℝ)
          (volumeElement : ℝ) (volumeLogarithmicDerivative : Fin 4 → ℝ) (ricciScalar : ℝ)
          (omega : ℝ), omega ≠ 0 →
        ∀ (dilaton : ℝ) (dilatonFirstDerivative : Fin 4 → ℝ)
          (matterScalar : ℝ) (matterFirstDerivative : Fin 4 → ℝ),
          let zeroFirst : Fin 4 → ℝ := fun _ => 0
          let zeroSecond : Matrix (Fin 4) (Fin 4) ℝ := 0
          curvedScalarLaplacianFourDimension inverseMetric inverseMetricDerivative
            volumeLogarithmicDerivative zeroFirst zeroSecond = 0 ∧
          (∀ (field : ℝ) (fieldFirstDerivative : Fin 4 → ℝ),
            curvedVectorDivergenceFourDimension volumeLogarithmicDerivative
              (conformalWeylBoundaryCurrent inverseMetric omega zeroFirst field)
              (conformalWeylBoundaryCurrentDerivative inverseMetric inverseMetricDerivative
                omega zeroFirst zeroSecond field fieldFirstDerivative) = 0) ∧
          conformalDilatonKineticLagrangian (omega ^ 4 * volumeElement)
            (conformalScaledRicciScalar omega ricciScalar 0)
            (omega⁻¹ * dilaton)
            (curvedGradientInnerProductFourDimension
              (conformalScaledInverseMetric omega inverseMetric)
              (conformalScaledFieldDerivative omega zeroFirst dilaton dilatonFirstDerivative)
              (conformalScaledFieldDerivative omega zeroFirst dilaton dilatonFirstDerivative))
            (omega⁻¹ * matterScalar)
            (curvedGradientInnerProductFourDimension
              (conformalScaledInverseMetric omega inverseMetric)
              (conformalScaledFieldDerivative omega zeroFirst matterScalar matterFirstDerivative)
              (conformalScaledFieldDerivative omega zeroFirst matterScalar matterFirstDerivative)) =
          conformalDilatonKineticLagrangian volumeElement ricciScalar
            dilaton
            (curvedGradientInnerProductFourDimension inverseMetric
              dilatonFirstDerivative dilatonFirstDerivative)
            matterScalar
            (curvedGradientInnerProductFourDimension inverseMetric
              matterFirstDerivative matterFirstDerivative)) ∧
     (∀ couplingXi : ℝ,
        (∀ (volumeElement ricciScalar omega omegaLaplacian field fieldLaplacian : ℝ),
          omega ≠ 0 →
          conformalScalarSingleOperatorDensity couplingXi
            (omega ^ 4 * volumeElement)
            (conformalScaledRicciScalar omega ricciScalar omegaLaplacian)
            (omega⁻¹ * field)
            (omega⁻¹ ^ 3 * fieldLaplacian - omega⁻¹ ^ 4 * field * omegaLaplacian) =
          conformalScalarSingleOperatorDensity couplingXi
            volumeElement ricciScalar field fieldLaplacian) ↔
        couplingXi = 1 / 6) ∧
     (∀ (inverseMetric : Matrix (Fin 4) (Fin 4) ℝ)
        (volumeElement ricciScalar dilaton : ℝ)
        (dilatonFirstDerivative : Fin 4 → ℝ)
        (matterScalar matterGradientSquared : ℝ),
        0 < dilaton →
        let omegaEinstein := dilaton / Real.sqrt 6
        let omegaEinsteinDerivative : Fin 4 → ℝ := fun mu => dilatonFirstDerivative mu / Real.sqrt 6
        let scaledDilatonDerivative :=
          conformalScaledFieldDerivative omegaEinstein omegaEinsteinDerivative
            dilaton dilatonFirstDerivative
        omegaEinstein ≠ 0 ∧
        omegaEinstein⁻¹ * dilaton = Real.sqrt 6 ∧
        scaledDilatonDerivative = 0 ∧
        curvedGradientInnerProductFourDimension
          (conformalScaledInverseMetric omegaEinstein inverseMetric)
          scaledDilatonDerivative scaledDilatonDerivative = 0 ∧
        conformalDilatonKineticLagrangian volumeElement ricciScalar
          (omegaEinstein⁻¹ * dilaton)
          (curvedGradientInnerProductFourDimension
            (conformalScaledInverseMetric omegaEinstein inverseMetric)
            scaledDilatonDerivative scaledDilatonDerivative)
          (omegaEinstein⁻¹ * matterScalar) matterGradientSquared =
        volumeElement *
          (-(1 / 2 : ℝ) * ricciScalar +
            (1 / 2 : ℝ) * matterGradientSquared +
            (1 / 12 : ℝ) * ricciScalar * (omegaEinstein⁻¹ * matterScalar) ^ 2))) := by
  refine ⟨⟨composite_dilaton_weyl_invariance_and_derivatives,
           composite_dilaton_hessian_spectrum_and_gibbons_hawking_perry_persistence,
           fun _ K v => composite_block_hessian_nullspace_and_doubling K v⟩,
          ⟨conformal_laplacian_covariance_four_dimension,
           conformal_yamabe_operator_covariance_and_invariance,
           conformal_kinetic_lagrangian_weyl_identity,
           conformal_kinetic_lagrangian_constant_weyl_invariance,
           conformal_coupling_one_sixth_uniqueness,
           conformal_einstein_frame_gauge_fixing⟩⟩

/-! ## Section 3: First-Order 4D `SO(4)` Cartan-Palatini / Holst Bivector Gauge Invariance, Quadratic Shift Identity, and Non-Abelian Bianchi -/

/-- Exact `SO(4)` membership predicate: `Rᵀ R = I₄` and `det R = 1`. -/
def isSpecialOrthogonalFour (rotation : Matrix (Fin 4) (Fin 4) ℝ) : Prop :=
  rotationᵀ * rotation = 1 ∧ rotation.det = 1

/-- 4D wedge-product bivector matrix `(e₁ ∧ e₂)_{i j} = e₁ i * e₂ j - e₁ j * e₂ i`. -/
def wedgeBivectorMatrix (first second : Fin 4 → ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun row column => first row * second column - first column * second row

/-- 4D Euclidean Hodge dual `(*B)_{i j}` of an antisymmetric `4 × 4` bivector matrix `B`,
    matching the canonical Levi-Civita convention `(*B)_{0 1} = B_{2 3}`,
    `(*B)_{0 2} = -B_{1 3}`, `(*B)_{0 3} = B_{1 2}`, `(*B)_{1 2} = B_{0 3}`,
    `(*B)_{1 3} = -B_{0 2}`, `(*B)_{2 3} = B_{0 1}`. -/
def hodgeDualBivectorMatrix (bivector : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  !![0, bivector 2 3, -bivector 1 3, bivector 1 2;
    -bivector 2 3, 0, bivector 0 3, -bivector 0 2;
     bivector 1 3, -bivector 0 3, 0, bivector 0 1;
    -bivector 1 2, bivector 0 2, -bivector 0 1, 0]

/-- 4D Cartan-Palatini / Holst bivector matrix `*(e₁ ∧ e₂) + β (e₁ ∧ e₂)` with inverse
    Barbero-Immirzi parameter `β = 1 / γ` (`β = 0` recovers pure Cartan-Palatini). -/
def holstBivectorMatrix (inverseBarberoImmirzi : ℝ) (first second : Fin 4 → ℝ) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) +
    inverseBarberoImmirzi • wedgeBivectorMatrix first second

/-- Pure 4D Cartan-Palatini curvature pairing `Tr(*(e₁ ∧ e₂) F)`. -/
def palatiniCurvaturePairing (first second : Fin 4 → ℝ)
    (curvature : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  Matrix.trace (hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) * curvature)

/-- Full 4D Cartan-Palatini / Holst curvature pairing `Tr((*(e₁ ∧ e₂) + β (e₁ ∧ e₂)) F)`. -/
def holstCurvaturePairing (inverseBarberoImmirzi : ℝ) (first second : Fin 4 → ℝ)
    (curvature : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  Matrix.trace (holstBivectorMatrix inverseBarberoImmirzi first second * curvature)

/-- `4 × 4` matrix assembled from four column vectors `(u, v, w, z)`. -/
def fourColumnMatrix (column0 column1 column2 column3 : Fin 4 → ℝ) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun row column =>
    match column with
    | ⟨0, _⟩ => column0 row
    | ⟨1, _⟩ => column1 row
    | ⟨2, _⟩ => column2 row
    | ⟨3, _⟩ => column3 row

/-- Antisymmetric discrete curvature matrix `F(U) = (1 / 2) (U - Uᵀ)` extracted from an `SO(4)`
    plaquette holonomy `U`. -/
def holonomyCurvatureMatrix (holonomy : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  ((1 / 2 : ℝ)) • (holonomy - holonomyᵀ)

/-- Ordered 4-face non-Abelian Bianchi holonomy product around a 3-simplex (tetrahedron) with
    oriented `SO(4)` edge transports `(U₀₁, U₀₂, U₀₃, U₁₂, U₁₃, U₂₃)` (using `Uᵀ = U⁻¹` on
    reversed edges). -/
def tetrahedronBianchiHolonomyProduct
    (edge01 edge02 edge03 edge12 edge13 edge23 : Matrix (Fin 4) (Fin 4) ℝ) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  let face1 := edge01 * edge12 * edge02ᵀ
  let face2 := edge02 * edge23 * edge03ᵀ
  let face3 := edge03 * edge13ᵀ * edge01ᵀ
  let face4 := edge01 * (edge13 * edge23ᵀ * edge12ᵀ) * edge01ᵀ
  face1 * face2 * face3 * face4

private theorem special_orthogonal_four_right_inverse {rotation : Matrix (Fin 4) (Fin 4) ℝ}
    (hOrth : rotationᵀ * rotation = 1) :
    rotation * rotationᵀ = 1 := by
  have hDetSq : rotation.det * rotation.det = 1 := by
    have h := congrArg Matrix.det hOrth
    rw [Matrix.det_mul, Matrix.det_transpose, Matrix.det_one] at h
    exact h
  have hDetUnit : IsUnit rotation.det :=
    isUnit_iff_ne_zero.mpr fun hZero => by
      rw [hZero, mul_zero] at hDetSq
      norm_num at hDetSq
  have hEqInv : rotationᵀ = rotation⁻¹ := by
    calc
      rotationᵀ = rotationᵀ * 1 := (Matrix.mul_one _).symm
      _ = rotationᵀ * (rotation * rotation⁻¹) := by rw [Matrix.mul_nonsing_inv rotation hDetUnit]
      _ = (rotationᵀ * rotation) * rotation⁻¹ := (Matrix.mul_assoc _ _ _).symm
      _ = 1 * rotation⁻¹ := by rw [hOrth]
      _ = rotation⁻¹ := Matrix.one_mul _
  rw [hEqInv]
  exact Matrix.mul_nonsing_inv rotation hDetUnit

private theorem wedge_bivector_antisymmetric_and_alternating (first second : Fin 4 → ℝ) :
    (wedgeBivectorMatrix first second)ᵀ = -wedgeBivectorMatrix first second ∧
    wedgeBivectorMatrix second first = -wedgeBivectorMatrix first second ∧
    wedgeBivectorMatrix first first = 0 ∧
    hodgeDualBivectorMatrix (wedgeBivectorMatrix first first) = 0 ∧
    (∀ inverseBarberoImmirzi : ℝ,
      holstBivectorMatrix inverseBarberoImmirzi first first = 0) := by
  have hSelfZero : wedgeBivectorMatrix first first = 0 := by
    ext i j
    simp [wedgeBivectorMatrix]
    ring
  have hDualSelfZero : hodgeDualBivectorMatrix (wedgeBivectorMatrix first first) = 0 := by
    rw [hSelfZero]
    ext i j
    fin_cases i <;> fin_cases j <;> simp [hodgeDualBivectorMatrix]
  refine ⟨?_, ?_, hSelfZero, hDualSelfZero, ?_⟩
  · ext i j; simp [wedgeBivectorMatrix]
  · ext i j; simp [wedgeBivectorMatrix]; ring
  · intro inverseBarberoImmirzi
    unfold holstBivectorMatrix
    rw [hDualSelfZero, hSelfZero, smul_zero, add_zero]

private theorem wedge_bivector_matrix_covariance
    (matrix : Matrix (Fin 4) (Fin 4) ℝ) (first second : Fin 4 → ℝ) :
    wedgeBivectorMatrix (matrix.mulVec first) (matrix.mulVec second) =
    matrix * wedgeBivectorMatrix first second * matrixᵀ := by
  ext row column
  simp only [wedgeBivectorMatrix, Matrix.of_apply, Matrix.mul_apply, Matrix.transpose_apply,
    Matrix.mulVec, dotProduct]
  have hExpand :
      ∑ k : Fin 4, (∑ l : Fin 4, matrix row l * (first l * second k - first k * second l)) *
        matrix column k =
      (∑ l : Fin 4, matrix row l * first l) * (∑ k : Fin 4, matrix column k * second k) -
      (∑ l : Fin 4, matrix row l * second l) * (∑ k : Fin 4, matrix column k * first k) := by
    simp only [Fin.sum_univ_four]
    ring
  rw [hExpand]
  ring

private theorem wedge_bivector_quadratic_shift_identity
    (first second shift : Fin 4 → ℝ) (amplitude : ℝ) :
    wedgeBivectorMatrix (first + amplitude • shift) (second + amplitude • shift) =
      wedgeBivectorMatrix first second +
        amplitude • wedgeBivectorMatrix shift (second - first) ∧
    wedgeBivectorMatrix (first + shift) (second + shift) -
        wedgeBivectorMatrix first second =
      wedgeBivectorMatrix shift (second - first) := by
  have hGeneral :
      wedgeBivectorMatrix (first + amplitude • shift) (second + amplitude • shift) =
      wedgeBivectorMatrix first second +
        amplitude • wedgeBivectorMatrix shift (second - first) := by
    ext row column
    simp only [wedgeBivectorMatrix, Matrix.of_apply, Matrix.add_apply, Matrix.smul_apply,
      Pi.add_apply, Pi.sub_apply, Pi.smul_apply, smul_eq_mul]
    ring
  refine ⟨hGeneral, ?_⟩
  ext row column
  simp only [wedgeBivectorMatrix, Matrix.of_apply, Matrix.sub_apply, Pi.add_apply, Pi.sub_apply]
  ring

private theorem hodge_dual_bivector_add (left right : Matrix (Fin 4) (Fin 4) ℝ) :
    hodgeDualBivectorMatrix (left + right) =
      hodgeDualBivectorMatrix left + hodgeDualBivectorMatrix right := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [hodgeDualBivectorMatrix] <;> ring

private theorem hodge_dual_bivector_scalar_multiply (scalar : ℝ) (matrix : Matrix (Fin 4) (Fin 4) ℝ) :
    hodgeDualBivectorMatrix (scalar • matrix) = scalar • hodgeDualBivectorMatrix matrix := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [hodgeDualBivectorMatrix]

private theorem four_column_determinant_equals_hodge_bilinear
    (column0 column1 column2 column3 : Fin 4 → ℝ) :
    (fourColumnMatrix column0 column1 column2 column3).det =
    dotProduct column0
      ((hodgeDualBivectorMatrix (wedgeBivectorMatrix column2 column3)).mulVec column1) := by
  rw [Matrix.det_succ_row_zero]
  simp [Fin.sum_univ_four, Matrix.det_fin_three, Fin.succAbove, fourColumnMatrix,
    hodgeDualBivectorMatrix, wedgeBivectorMatrix, Matrix.mulVec, dotProduct]
  ring

private theorem matrix_multiply_four_column_matrix
    (matrix : Matrix (Fin 4) (Fin 4) ℝ)
    (column0 column1 column2 column3 : Fin 4 → ℝ) :
    matrix * fourColumnMatrix column0 column1 column2 column3 =
    fourColumnMatrix (matrix.mulVec column0) (matrix.mulVec column1)
      (matrix.mulVec column2) (matrix.mulVec column3) := by
  ext row column
  fin_cases column <;>
    simp [fourColumnMatrix, Matrix.mul_apply, Matrix.mulVec, dotProduct]

private theorem hodge_dual_bivector_matrix_congruence
    (matrix : Matrix (Fin 4) (Fin 4) ℝ) (first second : Fin 4 → ℝ) :
    matrixᵀ * hodgeDualBivectorMatrix (wedgeBivectorMatrix (matrix.mulVec first) (matrix.mulVec second)) *
      matrix =
    matrix.det • hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) := by
  ext row column
  let basisRow : Fin 4 → ℝ := Pi.single row (1 : ℝ)
  let basisCol : Fin 4 → ℝ := Pi.single column (1 : ℝ)
  have hDotBasis : ∀ M : Matrix (Fin 4) (Fin 4) ℝ,
      dotProduct basisRow (M.mulVec basisCol) = M row column := by
    intro M
    simp [basisRow, basisCol, dotProduct, Matrix.mulVec, Pi.single_apply]
  have hDotCongruence : ∀ M : Matrix (Fin 4) (Fin 4) ℝ,
      dotProduct (matrix.mulVec basisRow) (M.mulVec (matrix.mulVec basisCol)) =
      (matrixᵀ * M * matrix) row column := by
    intro M
    have hColRow : matrix.mulVec basisRow = fun i => matrix i row := by
      funext i; simp [basisRow, Matrix.mulVec, dotProduct, Pi.single_apply]
    have hColCol : matrix.mulVec basisCol = fun i => matrix i column := by
      funext i; simp [basisCol, Matrix.mulVec, dotProduct, Pi.single_apply]
    rw [hColRow, hColCol]
    simp only [dotProduct, Matrix.mulVec, Matrix.mul_apply, Matrix.transpose_apply,
      Fin.sum_univ_four]
    ring
  calc
    (matrixᵀ *
        hodgeDualBivectorMatrix (wedgeBivectorMatrix (matrix.mulVec first) (matrix.mulVec second)) *
        matrix) row column
        = dotProduct (matrix.mulVec basisRow)
            ((hodgeDualBivectorMatrix
              (wedgeBivectorMatrix (matrix.mulVec first) (matrix.mulVec second))).mulVec
              (matrix.mulVec basisCol)) := (hDotCongruence _).symm
    _ = (fourColumnMatrix (matrix.mulVec basisRow) (matrix.mulVec basisCol)
          (matrix.mulVec first) (matrix.mulVec second)).det :=
        (four_column_determinant_equals_hodge_bilinear _ _ _ _).symm
    _ = (matrix * fourColumnMatrix basisRow basisCol first second).det := by
        rw [matrix_multiply_four_column_matrix]
    _ = matrix.det * (fourColumnMatrix basisRow basisCol first second).det :=
        Matrix.det_mul matrix _
    _ = matrix.det *
          dotProduct basisRow
            ((hodgeDualBivectorMatrix (wedgeBivectorMatrix first second)).mulVec basisCol) := by
        rw [four_column_determinant_equals_hodge_bilinear]
    _ = (matrix.det • hodgeDualBivectorMatrix (wedgeBivectorMatrix first second)) row column := by
        rw [hDotBasis]
        simp

private theorem hodge_dual_bivector_special_orthogonal_covariance
    (rotation : Matrix (Fin 4) (Fin 4) ℝ)
    (hOrth : rotationᵀ * rotation = 1)
    (first second : Fin 4 → ℝ) :
    hodgeDualBivectorMatrix (wedgeBivectorMatrix (rotation.mulVec first) (rotation.mulVec second)) =
    rotation.det • (rotation * hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) * rotationᵀ) := by
  have hRight : rotation * rotationᵀ = 1 := special_orthogonal_four_right_inverse hOrth
  have hCong := hodge_dual_bivector_matrix_congruence rotation first second
  calc
    hodgeDualBivectorMatrix (wedgeBivectorMatrix (rotation.mulVec first) (rotation.mulVec second))
        = (rotation * rotationᵀ) *
            hodgeDualBivectorMatrix
              (wedgeBivectorMatrix (rotation.mulVec first) (rotation.mulVec second)) *
            (rotation * rotationᵀ) := by
          rw [hRight, Matrix.one_mul, Matrix.mul_one]
    _ = rotation *
          (rotationᵀ *
            hodgeDualBivectorMatrix
              (wedgeBivectorMatrix (rotation.mulVec first) (rotation.mulVec second)) *
            rotation) * rotationᵀ := by
          simp only [Matrix.mul_assoc]
    _ = rotation *
          (rotation.det • hodgeDualBivectorMatrix (wedgeBivectorMatrix first second)) *
          rotationᵀ := by
          rw [hCong]
    _ = rotation.det •
          (rotation * hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) * rotationᵀ) := by
          rw [Matrix.mul_smul, Matrix.smul_mul]

private theorem holst_bivector_special_orthogonal_covariance
    (rotation : Matrix (Fin 4) (Fin 4) ℝ)
    (hSO4 : isSpecialOrthogonalFour rotation)
    (inverseBarberoImmirzi : ℝ) (first second : Fin 4 → ℝ) :
    holstBivectorMatrix inverseBarberoImmirzi (rotation.mulVec first) (rotation.mulVec second) =
    rotation * holstBivectorMatrix inverseBarberoImmirzi first second * rotationᵀ := by
  unfold holstBivectorMatrix
  rw [hodge_dual_bivector_special_orthogonal_covariance rotation hSO4.1 first second,
    hSO4.2, one_smul, wedge_bivector_matrix_covariance rotation first second]
  simp only [Matrix.mul_add, Matrix.add_mul, Matrix.mul_smul, Matrix.smul_mul]

private theorem holst_and_palatini_pairing_gauge_invariance
    (rotation : Matrix (Fin 4) (Fin 4) ℝ)
    (hSO4 : isSpecialOrthogonalFour rotation)
    (inverseBarberoImmirzi : ℝ) (first second : Fin 4 → ℝ)
    (curvature : Matrix (Fin 4) (Fin 4) ℝ) :
    palatiniCurvaturePairing (rotation.mulVec first) (rotation.mulVec second)
      (rotation * curvature * rotationᵀ) =
    palatiniCurvaturePairing first second curvature ∧
    holstCurvaturePairing inverseBarberoImmirzi (rotation.mulVec first) (rotation.mulVec second)
      (rotation * curvature * rotationᵀ) =
    holstCurvaturePairing inverseBarberoImmirzi first second curvature := by
  have hTraceConj : ∀ M : Matrix (Fin 4) (Fin 4) ℝ,
      Matrix.trace ((rotation * M * rotationᵀ) * (rotation * curvature * rotationᵀ)) =
      Matrix.trace (M * curvature) := by
    intro M
    have hCancel :
        (rotation * M * rotationᵀ) * (rotation * curvature * rotationᵀ) =
        rotation * (M * curvature) * rotationᵀ := by
      calc
        (rotation * M * rotationᵀ) * (rotation * curvature * rotationᵀ)
            = rotation * M * (rotationᵀ * rotation) * curvature * rotationᵀ := by
              simp only [Matrix.mul_assoc]
        _ = rotation * M * 1 * curvature * rotationᵀ := by rw [hSO4.1]
        _ = rotation * (M * curvature) * rotationᵀ := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
    rw [hCancel, Matrix.trace_mul_comm, ← Matrix.mul_assoc, hSO4.1, Matrix.one_mul]
  refine ⟨?_, ?_⟩
  · unfold palatiniCurvaturePairing
    rw [hodge_dual_bivector_special_orthogonal_covariance rotation hSO4.1 first second,
      hSO4.2, one_smul]
    exact hTraceConj (hodgeDualBivectorMatrix (wedgeBivectorMatrix first second))
  · unfold holstCurvaturePairing
    rw [holst_bivector_special_orthogonal_covariance rotation hSO4 inverseBarberoImmirzi first second]
    exact hTraceConj (holstBivectorMatrix inverseBarberoImmirzi first second)

private theorem simplex_cup_term_local_gauge_invariance
    (gauge0 gauge1 gauge2 : Matrix (Fin 4) (Fin 4) ℝ)
    (hGauge0 : isSpecialOrthogonalFour gauge0)
    (hGauge1 : isSpecialOrthogonalFour gauge1)
    (hGauge2 : isSpecialOrthogonalFour gauge2)
    (transport01 transport12 transport20 : Matrix (Fin 4) (Fin 4) ℝ)
    (frame01 frame02 : Fin 4 → ℝ) (inverseBarberoImmirzi : ℝ) :
    let gaugedLoop :=
      (gauge0 * transport01 * gauge1ᵀ) *
      (gauge1 * transport12 * gauge2ᵀ) *
      (gauge2 * transport20 * gauge0ᵀ)
    let baseLoop := transport01 * transport12 * transport20
    gaugedLoop = gauge0 * baseLoop * gauge0ᵀ ∧
    holonomyCurvatureMatrix gaugedLoop = gauge0 * holonomyCurvatureMatrix baseLoop * gauge0ᵀ ∧
    holstCurvaturePairing inverseBarberoImmirzi
      (gauge0.mulVec frame01) (gauge0.mulVec frame02)
      (holonomyCurvatureMatrix gaugedLoop) =
    holstCurvaturePairing inverseBarberoImmirzi
      frame01 frame02 (holonomyCurvatureMatrix baseLoop) := by
  intro gaugedLoop baseLoop
  have hLoop : gaugedLoop = gauge0 * baseLoop * gauge0ᵀ := by
    dsimp only [gaugedLoop, baseLoop]
    calc
      (gauge0 * transport01 * gauge1ᵀ) *
          (gauge1 * transport12 * gauge2ᵀ) *
          (gauge2 * transport20 * gauge0ᵀ)
          = gauge0 * transport01 * (gauge1ᵀ * gauge1) * transport12 *
              (gauge2ᵀ * gauge2) * transport20 * gauge0ᵀ := by
            simp only [Matrix.mul_assoc]
      _ = gauge0 * transport01 * 1 * transport12 * 1 * transport20 * gauge0ᵀ := by
            rw [hGauge1.1, hGauge2.1]
      _ = gauge0 * (transport01 * transport12 * transport20) * gauge0ᵀ := by
            simp only [Matrix.mul_one, Matrix.mul_assoc]
  have hCurv : holonomyCurvatureMatrix gaugedLoop =
      gauge0 * holonomyCurvatureMatrix baseLoop * gauge0ᵀ := by
    rw [hLoop]
    unfold holonomyCurvatureMatrix
    have hTrans : (gauge0 * baseLoop * gauge0ᵀ)ᵀ = gauge0 * baseLoopᵀ * gauge0ᵀ := by
      simp [Matrix.transpose_mul, Matrix.mul_assoc]
    rw [hTrans]
    simp only [Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_sub, Matrix.sub_mul]
  refine ⟨hLoop, hCurv, ?_⟩
  rw [hCurv]
  exact (holst_and_palatini_pairing_gauge_invariance gauge0 hGauge0 inverseBarberoImmirzi
    frame01 frame02 (holonomyCurvatureMatrix baseLoop)).2

private theorem holst_pairing_single_vertex_shift_affine_identity
    (inverseBarberoImmirzi : ℝ) (first second shift : Fin 4 → ℝ)
    (curvature : Matrix (Fin 4) (Fin 4) ℝ) (amplitude : ℝ) :
    holstCurvaturePairing inverseBarberoImmirzi
        (first + amplitude • shift) (second + amplitude • shift) curvature =
      holstCurvaturePairing inverseBarberoImmirzi first second curvature +
        amplitude * holstCurvaturePairing inverseBarberoImmirzi shift (second - first) curvature ∧
    holstCurvaturePairing inverseBarberoImmirzi
        (first + amplitude • shift) (second + amplitude • shift) curvature -
      2 * holstCurvaturePairing inverseBarberoImmirzi first second curvature +
      holstCurvaturePairing inverseBarberoImmirzi
        (first + (-amplitude) • shift) (second + (-amplitude) • shift) curvature = 0 := by
  have hAffine : ∀ h : ℝ,
      holstCurvaturePairing inverseBarberoImmirzi
        (first + h • shift) (second + h • shift) curvature =
      holstCurvaturePairing inverseBarberoImmirzi first second curvature +
        h * holstCurvaturePairing inverseBarberoImmirzi shift (second - first) curvature := by
    intro h
    unfold holstCurvaturePairing holstBivectorMatrix
    rw [(wedge_bivector_quadratic_shift_identity first second shift h).1]
    rw [hodge_dual_bivector_add, hodge_dual_bivector_scalar_multiply]
    have hRearrange :
        (hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) +
            h • hodgeDualBivectorMatrix (wedgeBivectorMatrix shift (second - first)) +
            inverseBarberoImmirzi •
              (wedgeBivectorMatrix first second +
                h • wedgeBivectorMatrix shift (second - first))) * curvature =
        (hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) +
            inverseBarberoImmirzi • wedgeBivectorMatrix first second) * curvature +
        h • ((hodgeDualBivectorMatrix (wedgeBivectorMatrix shift (second - first)) +
            inverseBarberoImmirzi • wedgeBivectorMatrix shift (second - first)) * curvature) := by
      simp only [smul_add, smul_smul, Matrix.add_mul, Matrix.smul_mul]
      ext i j
      simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
      ring
    rw [hRearrange, Matrix.trace_add, Matrix.trace_smul, smul_eq_mul]
  refine ⟨hAffine amplitude, ?_⟩
  rw [hAffine amplitude, hAffine (-amplitude)]
  ring

private theorem holst_pairing_general_shift_quadratic_expansion
    (inverseBarberoImmirzi : ℝ) (first second shiftFirst shiftSecond : Fin 4 → ℝ)
    (curvature : Matrix (Fin 4) (Fin 4) ℝ) (amplitude : ℝ) :
    holstCurvaturePairing inverseBarberoImmirzi
        (first + amplitude • shiftFirst) (second + amplitude • shiftSecond) curvature =
      holstCurvaturePairing inverseBarberoImmirzi first second curvature +
      amplitude * (holstCurvaturePairing inverseBarberoImmirzi shiftFirst second curvature +
        holstCurvaturePairing inverseBarberoImmirzi first shiftSecond curvature) +
      amplitude ^ 2 *
        holstCurvaturePairing inverseBarberoImmirzi shiftFirst shiftSecond curvature ∧
    (holstCurvaturePairing inverseBarberoImmirzi
        (first + (1 : ℝ) • shiftFirst) (second + (1 : ℝ) • shiftSecond) curvature -
      holstCurvaturePairing inverseBarberoImmirzi
        (first + (-1 : ℝ) • shiftFirst) (second + (-1 : ℝ) • shiftSecond) curvature) / 2 =
      holstCurvaturePairing inverseBarberoImmirzi shiftFirst second curvature +
      holstCurvaturePairing inverseBarberoImmirzi first shiftSecond curvature := by
  have hQuad : ∀ h : ℝ,
      holstCurvaturePairing inverseBarberoImmirzi
        (first + h • shiftFirst) (second + h • shiftSecond) curvature =
      holstCurvaturePairing inverseBarberoImmirzi first second curvature +
      h * (holstCurvaturePairing inverseBarberoImmirzi shiftFirst second curvature +
        holstCurvaturePairing inverseBarberoImmirzi first shiftSecond curvature) +
      h ^ 2 * holstCurvaturePairing inverseBarberoImmirzi shiftFirst shiftSecond curvature := by
    intro h
    have hWedgeSplit :
        wedgeBivectorMatrix (first + h • shiftFirst) (second + h • shiftSecond) =
        wedgeBivectorMatrix first second +
        h • (wedgeBivectorMatrix shiftFirst second + wedgeBivectorMatrix first shiftSecond) +
        h ^ 2 • wedgeBivectorMatrix shiftFirst shiftSecond := by
      ext row column
      simp only [wedgeBivectorMatrix, Matrix.of_apply, Matrix.add_apply, Matrix.smul_apply,
        Pi.add_apply, Pi.smul_apply, smul_eq_mul]
      ring
    unfold holstCurvaturePairing holstBivectorMatrix
    rw [hWedgeSplit]
    rw [hodge_dual_bivector_add, hodge_dual_bivector_scalar_multiply,
      hodge_dual_bivector_add, hodge_dual_bivector_scalar_multiply, hodge_dual_bivector_add]
    have hExpand :
        (hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) +
          h • (hodgeDualBivectorMatrix (wedgeBivectorMatrix shiftFirst second) +
            hodgeDualBivectorMatrix (wedgeBivectorMatrix first shiftSecond)) +
          h ^ 2 • hodgeDualBivectorMatrix (wedgeBivectorMatrix shiftFirst shiftSecond) +
          inverseBarberoImmirzi •
            (wedgeBivectorMatrix first second +
              h • (wedgeBivectorMatrix shiftFirst second + wedgeBivectorMatrix first shiftSecond) +
              h ^ 2 • wedgeBivectorMatrix shiftFirst shiftSecond)) * curvature =
        (hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) +
          inverseBarberoImmirzi • wedgeBivectorMatrix first second) * curvature +
        h • ((hodgeDualBivectorMatrix (wedgeBivectorMatrix shiftFirst second) +
          inverseBarberoImmirzi • wedgeBivectorMatrix shiftFirst second) * curvature +
          (hodgeDualBivectorMatrix (wedgeBivectorMatrix first shiftSecond) +
            inverseBarberoImmirzi • wedgeBivectorMatrix first shiftSecond) * curvature) +
        h ^ 2 • ((hodgeDualBivectorMatrix (wedgeBivectorMatrix shiftFirst shiftSecond) +
          inverseBarberoImmirzi • wedgeBivectorMatrix shiftFirst shiftSecond) * curvature) := by
      simp only [smul_add, smul_smul, Matrix.add_mul, Matrix.smul_mul]
      ext i j
      simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
      ring
    rw [hExpand, Matrix.trace_add, Matrix.trace_add, Matrix.trace_smul, Matrix.trace_smul,
      Matrix.trace_add, smul_eq_mul, smul_eq_mul]
  refine ⟨hQuad amplitude, ?_⟩
  rw [hQuad 1, hQuad (-1)]
  ring

private theorem holst_pairing_flat_curvature_translational_vanishing
    (inverseBarberoImmirzi : ℝ) (first second shiftFirst shiftSecond : Fin 4 → ℝ)
    (amplitude : ℝ) :
    holstCurvaturePairing inverseBarberoImmirzi
        (first + amplitude • shiftFirst) (second + amplitude • shiftSecond) 0 = 0 ∧
    palatiniCurvaturePairing (first + amplitude • shiftFirst) (second + amplitude • shiftSecond) 0 = 0 ∧
    (∀ (gauge0 gauge1 gauge2 : Matrix (Fin 4) (Fin 4) ℝ),
      isSpecialOrthogonalFour gauge0 →
      isSpecialOrthogonalFour gauge1 →
      isSpecialOrthogonalFour gauge2 →
      let flatLoop := (gauge0 * gauge1ᵀ) * (gauge1 * gauge2ᵀ) * (gauge2 * gauge0ᵀ)
      flatLoop = 1 ∧
      holonomyCurvatureMatrix flatLoop = 0 ∧
      holstCurvaturePairing inverseBarberoImmirzi
        (first + amplitude • shiftFirst) (second + amplitude • shiftSecond)
        (holonomyCurvatureMatrix flatLoop) = 0) := by
  refine ⟨by simp [holstCurvaturePairing], by simp [palatiniCurvaturePairing], ?_⟩
  intro gauge0 gauge1 gauge2 hGauge0 hGauge1 hGauge2 flatLoop
  have hRight0 : gauge0 * gauge0ᵀ = 1 := special_orthogonal_four_right_inverse hGauge0.1
  have hFlat : flatLoop = 1 := by
    dsimp only [flatLoop]
    calc
      (gauge0 * gauge1ᵀ) * (gauge1 * gauge2ᵀ) * (gauge2 * gauge0ᵀ)
          = gauge0 * (gauge1ᵀ * gauge1) * (gauge2ᵀ * gauge2) * gauge0ᵀ := by
            simp only [Matrix.mul_assoc]
      _ = gauge0 * 1 * 1 * gauge0ᵀ := by rw [hGauge1.1, hGauge2.1]
      _ = gauge0 * gauge0ᵀ := by simp only [Matrix.mul_one]
      _ = 1 := hRight0
  have hCurvZero : holonomyCurvatureMatrix flatLoop = 0 := by
    rw [hFlat]
    unfold holonomyCurvatureMatrix
    simp
  refine ⟨hFlat, hCurvZero, ?_⟩
  rw [hCurvZero]
  simp [holstCurvaturePairing]

private theorem tetrahedron_nonabelian_bianchi_identity_special_orthogonal
    (edge01 edge02 edge03 edge12 edge13 edge23 : Matrix (Fin 4) (Fin 4) ℝ)
    (h01 : edge01ᵀ * edge01 = 1) (h02 : edge02ᵀ * edge02 = 1) (h03 : edge03ᵀ * edge03 = 1)
    (h12 : edge12ᵀ * edge12 = 1) (h13 : edge13ᵀ * edge13 = 1) (h23 : edge23ᵀ * edge23 = 1) :
    tetrahedronBianchiHolonomyProduct edge01 edge02 edge03 edge12 edge13 edge23 = 1 := by
  have r01 : edge01 * edge01ᵀ = 1 := special_orthogonal_four_right_inverse h01
  have r12 : edge12 * edge12ᵀ = 1 := special_orthogonal_four_right_inverse h12
  have r23 : edge23 * edge23ᵀ = 1 := special_orthogonal_four_right_inverse h23
  unfold tetrahedronBianchiHolonomyProduct
  dsimp only
  calc
    edge01 * edge12 * edge02ᵀ * (edge02 * edge23 * edge03ᵀ) *
        (edge03 * edge13ᵀ * edge01ᵀ) *
        (edge01 * (edge13 * edge23ᵀ * edge12ᵀ) * edge01ᵀ)
        = edge01 * edge12 * (edge02ᵀ * edge02) * edge23 * (edge03ᵀ * edge03) *
            edge13ᵀ * (edge01ᵀ * edge01) * edge13 * edge23ᵀ * edge12ᵀ * edge01ᵀ := by
          simp only [Matrix.mul_assoc]
    _ = edge01 * edge12 * 1 * edge23 * 1 * edge13ᵀ * 1 * edge13 * edge23ᵀ * edge12ᵀ * edge01ᵀ := by
          rw [h02, h03, h01]
    _ = edge01 * edge12 * edge23 * (edge13ᵀ * edge13) * edge23ᵀ * edge12ᵀ * edge01ᵀ := by
          simp only [Matrix.mul_one, Matrix.mul_assoc]
    _ = edge01 * edge12 * edge23 * 1 * edge23ᵀ * edge12ᵀ * edge01ᵀ := by rw [h13]
    _ = edge01 * edge12 * (edge23 * edge23ᵀ) * edge12ᵀ * edge01ᵀ := by
          simp only [Matrix.mul_one, Matrix.mul_assoc]
    _ = edge01 * edge12 * 1 * edge12ᵀ * edge01ᵀ := by rw [r23]
    _ = edge01 * (edge12 * edge12ᵀ) * edge01ᵀ := by
          simp only [Matrix.mul_one, Matrix.mul_assoc]
    _ = edge01 * 1 * edge01ᵀ := by rw [r12]
    _ = edge01 * edge01ᵀ := by simp only [Matrix.mul_one]
    _ = 1 := r01

private theorem palatini_pairing_orthogonal_orientation_law
    (rotation : Matrix (Fin 4) (Fin 4) ℝ)
    (hOrth : rotationᵀ * rotation = 1)
    (first second : Fin 4 → ℝ)
    (curvature : Matrix (Fin 4) (Fin 4) ℝ) :
    hodgeDualBivectorMatrix
        (wedgeBivectorMatrix (rotation.mulVec first) (rotation.mulVec second)) =
      rotation.det •
        (rotation * hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) * rotationᵀ) ∧
    palatiniCurvaturePairing (rotation.mulVec first) (rotation.mulVec second)
        (rotation * curvature * rotationᵀ) =
      rotation.det * palatiniCurvaturePairing first second curvature ∧
    (rotation.det = -1 →
      hodgeDualBivectorMatrix
          (wedgeBivectorMatrix (rotation.mulVec first) (rotation.mulVec second)) =
        -(rotation * hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) * rotationᵀ) ∧
      palatiniCurvaturePairing (rotation.mulVec first) (rotation.mulVec second)
          (rotation * curvature * rotationᵀ) =
        -palatiniCurvaturePairing first second curvature) := by
  have hHodge := hodge_dual_bivector_special_orthogonal_covariance rotation hOrth first second
  have hPairing :
      palatiniCurvaturePairing (rotation.mulVec first) (rotation.mulVec second)
          (rotation * curvature * rotationᵀ) =
        rotation.det * palatiniCurvaturePairing first second curvature := by
    unfold palatiniCurvaturePairing
    rw [hHodge, Matrix.smul_mul, Matrix.trace_smul, smul_eq_mul]
    have hCancel :
        (rotation * hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) * rotationᵀ) *
          (rotation * curvature * rotationᵀ) =
        rotation * (hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) * curvature) *
          rotationᵀ := by
      calc
        (rotation * hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) * rotationᵀ) *
            (rotation * curvature * rotationᵀ)
            = rotation * hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) *
                (rotationᵀ * rotation) * curvature * rotationᵀ := by
              simp only [Matrix.mul_assoc]
        _ = rotation * hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) *
              1 * curvature * rotationᵀ := by rw [hOrth]
        _ = rotation * (hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) * curvature) *
              rotationᵀ := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
    rw [hCancel, Matrix.trace_mul_comm, ← Matrix.mul_assoc, hOrth, Matrix.one_mul]
  refine ⟨hHodge, hPairing, ?_⟩
  intro hDetNeg
  refine ⟨?_, ?_⟩
  · rw [hHodge, hDetNeg, neg_one_smul]
  · rw [hPairing, hDetNeg]
    ring

/--
Scope: Formalizes exact 4D first-order Cartan-Palatini and Holst bivector algebra, general `GL(4)`
and `O(4)` / `SO(4)` covariance and gauge invariance, exact single-vertex and multi-vertex shift
identities, exact `F = 0` vanishing, and the finite-lattice non-Abelian Euclidean `SO(4)`
tetrahedron Bianchi identity:
1. Antisymmetry and alternating property of `B(e₁, e₂) = e₁ ∧ e₂` (`ξ ∧ ξ = 0`, `*(ξ ∧ ξ) = 0`),
   exact general `GL(4)` (arbitrary `4 × 4` matrix) wedge covariance
   `B(M e₁, M e₂) = M B(e₁, e₂) Mᵀ` and 4-column determinant congruence
   `Mᵀ *(M e₁ ∧ M e₂) M = (det M) *(e₁ ∧ e₂)`, exact `O(4)` orientation covariance
   `*(R e₁ ∧ R e₂) = (det R) R *(e₁ ∧ e₂) Rᵀ` and Palatini pairing sign flip for `det R = -1`,
   exact `SO(4)` covariance `*(R e₁ ∧ R e₂) = R *(e₁ ∧ e₂) Rᵀ` and
   `holst(R e₁, R e₂) = R holst(e₁, e₂) Rᵀ`, exact simultaneous local `SO(4)` gauge invariance of
   both `Tr(*(e₁ ∧ e₂) F)` and `Tr((*(e₁ ∧ e₂) + β (e₁ ∧ e₂)) F)` under `e_i ↦ R e_i`,
   `F ↦ R F Rᵀ`, and exact local 3-vertex-gauged simplex-cup term invariance for plaquette
   holonomies `U₀₁ U₁₂ U₂₀`.
2. Exact single-vertex quadratic shift identity `(e₁ + h ξ) ∧ (e₂ + h ξ) = e₁ ∧ e₂ + h ξ ∧ (e₂ - e₁)`
   (`(e₁ + ξ) ∧ (e₂ + ξ) - e₁ ∧ e₂ = ξ ∧ (e₂ - e₁)` with `ξ ∧ ξ = 0` identically), proving the
   Holst/Palatini pairing is strictly affine along any single-vertex shift `h` with identically
   vanishing discrete second variation `P(h) - 2 P(0) + P(-h) = 0`, plus the exact quadratic
   expansion and central-difference first-variation polarization `(Q(1) - Q(-1)) / 2` for general
   distinct edge shifts `(δ₁, δ₂)`.
3. Exact vanishing of the Holst and Palatini pairings for arbitrary shifted frames
   `(e₁ + h δ₁, e₂ + h δ₂)` whenever `F = 0`, and for pure-gauge flat holonomies `U_{ij} = g_i g_jᵀ`
   where `U₀₁ U₁₂ U₂₀ = I₄` forces `F = 0` identically (so both flat and pure-gauge pairings vanish
   because `F = 0` identically for arbitrary shifted frames), together with the exact non-Abelian
   discrete Euclidean `SO(4)` tetrahedron Bianchi identity `F₁ F₂ F₃ F₄ = I₄`.

Does not prove: Lorentzian `SO^+(3, 1)` gauge transformations or Bianchi identities, the 8-face
dual 24-cell octahedron Bianchi product, numerical first-order discrete torsion residuals across
periodic `D₄` tori or curved `S⁴(K)` stars, linearized Abelian closed-curvature `δF = d(δω)`
cancellation summed over full simplicial complexes, `O(F ξ)` translational residuals on strongly
curved non-Abelian `F ≠ 0` backgrounds, or Bahr-Dittrich curved `S⁴` simplex deficit restoration
(Lean formalizes Euclidean `SO(4)` tetrahedra only, while Lorentzian `SO^+(3, 1)`, dual 24-cell
octahedra, and curved simplicial complexes are audited deterministically in the companion
TypeScript laboratory).
-/
theorem thm_first_order_cartan_palatini_bivector_gauge_and_quadratic_shift_identity :
    -- (1) Exact bivector properties, GL(4) / O(4) / SO(4) determinant covariance, gauge invariance, and simplex-cup invariance
    ((∀ first second : Fin 4 → ℝ,
        (wedgeBivectorMatrix first second)ᵀ = -wedgeBivectorMatrix first second ∧
        wedgeBivectorMatrix second first = -wedgeBivectorMatrix first second ∧
        wedgeBivectorMatrix first first = 0 ∧
        hodgeDualBivectorMatrix (wedgeBivectorMatrix first first) = 0 ∧
        (∀ inverseBarberoImmirzi : ℝ,
          holstBivectorMatrix inverseBarberoImmirzi first first = 0)) ∧
     (∀ (matrix : Matrix (Fin 4) (Fin 4) ℝ) (first second : Fin 4 → ℝ),
        wedgeBivectorMatrix (matrix.mulVec first) (matrix.mulVec second) =
          matrix * wedgeBivectorMatrix first second * matrixᵀ ∧
        matrixᵀ *
            hodgeDualBivectorMatrix
              (wedgeBivectorMatrix (matrix.mulVec first) (matrix.mulVec second)) *
            matrix =
          matrix.det • hodgeDualBivectorMatrix (wedgeBivectorMatrix first second)) ∧
     (∀ (rotation : Matrix (Fin 4) (Fin 4) ℝ), rotationᵀ * rotation = 1 →
        ∀ (first second : Fin 4 → ℝ) (curvature : Matrix (Fin 4) (Fin 4) ℝ),
          hodgeDualBivectorMatrix
              (wedgeBivectorMatrix (rotation.mulVec first) (rotation.mulVec second)) =
            rotation.det •
              (rotation * hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) * rotationᵀ) ∧
          palatiniCurvaturePairing (rotation.mulVec first) (rotation.mulVec second)
              (rotation * curvature * rotationᵀ) =
            rotation.det * palatiniCurvaturePairing first second curvature ∧
          (rotation.det = -1 →
            hodgeDualBivectorMatrix
                (wedgeBivectorMatrix (rotation.mulVec first) (rotation.mulVec second)) =
              -(rotation * hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) * rotationᵀ) ∧
            palatiniCurvaturePairing (rotation.mulVec first) (rotation.mulVec second)
                (rotation * curvature * rotationᵀ) =
              -palatiniCurvaturePairing first second curvature)) ∧
     (∀ (rotation : Matrix (Fin 4) (Fin 4) ℝ), isSpecialOrthogonalFour rotation →
        ∀ (inverseBarberoImmirzi : ℝ) (first second : Fin 4 → ℝ)
          (curvature : Matrix (Fin 4) (Fin 4) ℝ),
          wedgeBivectorMatrix (rotation.mulVec first) (rotation.mulVec second) =
            rotation * wedgeBivectorMatrix first second * rotationᵀ ∧
          hodgeDualBivectorMatrix
              (wedgeBivectorMatrix (rotation.mulVec first) (rotation.mulVec second)) =
            rotation * hodgeDualBivectorMatrix (wedgeBivectorMatrix first second) * rotationᵀ ∧
          holstBivectorMatrix inverseBarberoImmirzi
              (rotation.mulVec first) (rotation.mulVec second) =
            rotation * holstBivectorMatrix inverseBarberoImmirzi first second * rotationᵀ ∧
          palatiniCurvaturePairing (rotation.mulVec first) (rotation.mulVec second)
            (rotation * curvature * rotationᵀ) =
            palatiniCurvaturePairing first second curvature ∧
          holstCurvaturePairing inverseBarberoImmirzi
            (rotation.mulVec first) (rotation.mulVec second)
            (rotation * curvature * rotationᵀ) =
            holstCurvaturePairing inverseBarberoImmirzi first second curvature) ∧
     (∀ (gauge0 gauge1 gauge2 : Matrix (Fin 4) (Fin 4) ℝ),
        isSpecialOrthogonalFour gauge0 →
        isSpecialOrthogonalFour gauge1 →
        isSpecialOrthogonalFour gauge2 →
        ∀ (transport01 transport12 transport20 : Matrix (Fin 4) (Fin 4) ℝ)
          (frame01 frame02 : Fin 4 → ℝ) (inverseBarberoImmirzi : ℝ),
          let gaugedLoop :=
            (gauge0 * transport01 * gauge1ᵀ) *
            (gauge1 * transport12 * gauge2ᵀ) *
            (gauge2 * transport20 * gauge0ᵀ)
          let baseLoop := transport01 * transport12 * transport20
          gaugedLoop = gauge0 * baseLoop * gauge0ᵀ ∧
          holonomyCurvatureMatrix gaugedLoop = gauge0 * holonomyCurvatureMatrix baseLoop * gauge0ᵀ ∧
          holstCurvaturePairing inverseBarberoImmirzi
            (gauge0.mulVec frame01) (gauge0.mulVec frame02)
            (holonomyCurvatureMatrix gaugedLoop) =
          holstCurvaturePairing inverseBarberoImmirzi
            frame01 frame02 (holonomyCurvatureMatrix baseLoop))) ∧
    -- (2) Exact quadratic shift identity (e1 + xi) ^ (e2 + xi) - e1 ^ e2 = xi ^ (e2 - e1) and affine / quadratic pairing identities
    ((∀ (first second shift : Fin 4 → ℝ) (amplitude : ℝ),
        wedgeBivectorMatrix (first + amplitude • shift) (second + amplitude • shift) =
          wedgeBivectorMatrix first second +
            amplitude • wedgeBivectorMatrix shift (second - first) ∧
        wedgeBivectorMatrix (first + shift) (second + shift) -
            wedgeBivectorMatrix first second =
          wedgeBivectorMatrix shift (second - first)) ∧
     (∀ (inverseBarberoImmirzi : ℝ) (first second shift : Fin 4 → ℝ)
        (curvature : Matrix (Fin 4) (Fin 4) ℝ) (amplitude : ℝ),
        holstCurvaturePairing inverseBarberoImmirzi
            (first + amplitude • shift) (second + amplitude • shift) curvature =
          holstCurvaturePairing inverseBarberoImmirzi first second curvature +
            amplitude * holstCurvaturePairing inverseBarberoImmirzi shift (second - first) curvature ∧
        holstCurvaturePairing inverseBarberoImmirzi
            (first + amplitude • shift) (second + amplitude • shift) curvature -
          2 * holstCurvaturePairing inverseBarberoImmirzi first second curvature +
          holstCurvaturePairing inverseBarberoImmirzi
            (first + (-amplitude) • shift) (second + (-amplitude) • shift) curvature = 0) ∧
     (∀ (inverseBarberoImmirzi : ℝ) (first second shiftFirst shiftSecond : Fin 4 → ℝ)
        (curvature : Matrix (Fin 4) (Fin 4) ℝ) (amplitude : ℝ),
        holstCurvaturePairing inverseBarberoImmirzi
            (first + amplitude • shiftFirst) (second + amplitude • shiftSecond) curvature =
          holstCurvaturePairing inverseBarberoImmirzi first second curvature +
          amplitude * (holstCurvaturePairing inverseBarberoImmirzi shiftFirst second curvature +
            holstCurvaturePairing inverseBarberoImmirzi first shiftSecond curvature) +
          amplitude ^ 2 *
            holstCurvaturePairing inverseBarberoImmirzi shiftFirst shiftSecond curvature ∧
        (holstCurvaturePairing inverseBarberoImmirzi
            (first + (1 : ℝ) • shiftFirst) (second + (1 : ℝ) • shiftSecond) curvature -
          holstCurvaturePairing inverseBarberoImmirzi
            (first + (-1 : ℝ) • shiftFirst) (second + (-1 : ℝ) • shiftSecond) curvature) / 2 =
          holstCurvaturePairing inverseBarberoImmirzi shiftFirst second curvature +
          holstCurvaturePairing inverseBarberoImmirzi first shiftSecond curvature)) ∧
    -- (3) Exact F = 0 and flat pure-gauge vanishing plus non-Abelian Euclidean SO(4) tetrahedron Bianchi identity
    ((∀ (inverseBarberoImmirzi : ℝ) (first second shiftFirst shiftSecond : Fin 4 → ℝ)
        (amplitude : ℝ),
        holstCurvaturePairing inverseBarberoImmirzi
            (first + amplitude • shiftFirst) (second + amplitude • shiftSecond) 0 = 0 ∧
        palatiniCurvaturePairing
            (first + amplitude • shiftFirst) (second + amplitude • shiftSecond) 0 = 0 ∧
        (∀ (gauge0 gauge1 gauge2 : Matrix (Fin 4) (Fin 4) ℝ),
          isSpecialOrthogonalFour gauge0 →
          isSpecialOrthogonalFour gauge1 →
          isSpecialOrthogonalFour gauge2 →
          let flatLoop := (gauge0 * gauge1ᵀ) * (gauge1 * gauge2ᵀ) * (gauge2 * gauge0ᵀ)
          flatLoop = 1 ∧
          holonomyCurvatureMatrix flatLoop = 0 ∧
          holstCurvaturePairing inverseBarberoImmirzi
            (first + amplitude • shiftFirst) (second + amplitude • shiftSecond)
            (holonomyCurvatureMatrix flatLoop) = 0)) ∧
     (∀ (edge01 edge02 edge03 edge12 edge13 edge23 : Matrix (Fin 4) (Fin 4) ℝ),
        edge01ᵀ * edge01 = 1 → edge02ᵀ * edge02 = 1 → edge03ᵀ * edge03 = 1 →
        edge12ᵀ * edge12 = 1 → edge13ᵀ * edge13 = 1 → edge23ᵀ * edge23 = 1 →
        tetrahedronBianchiHolonomyProduct edge01 edge02 edge03 edge12 edge13 edge23 = 1)) := by
  refine ⟨⟨wedge_bivector_antisymmetric_and_alternating,
           fun matrix first second =>
             ⟨wedge_bivector_matrix_covariance matrix first second,
              hodge_dual_bivector_matrix_congruence matrix first second⟩,
           palatini_pairing_orthogonal_orientation_law,
           ?_,
           simplex_cup_term_local_gauge_invariance⟩,
          ⟨wedge_bivector_quadratic_shift_identity,
           holst_pairing_single_vertex_shift_affine_identity,
           holst_pairing_general_shift_quadratic_expansion⟩,
          ⟨holst_pairing_flat_curvature_translational_vanishing,
           tetrahedron_nonabelian_bianchi_identity_special_orthogonal⟩⟩
  intro rotation hSO4 inverseBarberoImmirzi first second curvature
  have hPair := holst_and_palatini_pairing_gauge_invariance rotation hSO4 inverseBarberoImmirzi
    first second curvature
  refine ⟨wedge_bivector_matrix_covariance rotation first second, ?_,
    holst_bivector_special_orthogonal_covariance rotation hSO4 inverseBarberoImmirzi first second,
    hPair.1, hPair.2⟩
  rw [hodge_dual_bivector_special_orthogonal_covariance rotation hSO4.1 first second,
    hSO4.2, one_smul]

end L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi
end Vibe

end
end
