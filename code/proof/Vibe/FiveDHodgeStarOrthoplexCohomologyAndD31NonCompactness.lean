module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Finset.Powerset
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Pi
public import Mathlib.Data.Set.Finite.Basic

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Data.Finset.Lattice.Fold
import Mathlib.Data.Set.Finite.Range
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Five-Dimensional `{3, 3, 3, 4, 3}` Orthoplex Dual Incidence, `D_{3, 1}` Lorentz Boost Non-Compactness, and Negative-Adjoint `SU(2)` Classical Stability

Scope: Three constructive, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact facet Gram-pairing combinatorics across all `32 × 32 = 1,024` ordered pairs of sign
    vectors `ε ∈ {±1}⁵` representing the `32` facets of one 5-orthoplex cell in `{3, 3, 3, 4, 3}`
    with `G(ε, η) = ε · η - 1` (`32` self-pairs `G = 4`, `160` ordered / `80` unordered ridge pairs
    `G = 2`, `320` ordered / `160` unordered orthogonal pairs `G = 0` forming `40` equatorial
    octahedral 4-cycles per cell, `320` pairs `G = -2`, `160` pairs `G = -4`, `32` antipodal pairs
    `G = -6`), exact dual link coordination (`z_3 = 5`, `z_4 = 10`, `z_{3+4} = 15`), exact per-cell
    dual incidence ratios (`16` dual links/cell, `80/3` dual triangles/cell, `40` dual octahedral
    squares/cell, `200/3` combined plaquettes/cell), exact finite-quotient Bianchi redundancy
    algebra (`ρ_3(V) < 16/9`, `ρ_4(V) < 8/3`, `ρ_{3+4}(V) < 40/9`, `ρ_4(V) / ρ_3(V) = 3/2`,
    plus exact `Q_2` and `V_4` closed-quotient counts), and exact rational dual interior cosines
    `cos(θ_3) = 3/5` and `cos(θ_4) = 1/5` proved both from the tangent-frame inner product
    `(G + 1) / 5` and from the hyperbolic law of cosines at `cosh(d_cell) = 3/2` and
    `cosh(d_diagonal) = 2`.
(2) exact preservation of the even Lorentzian checkerboard lattice `D_{3, 1}` and Minkowski
    quadratic form `Q(v) = v₀² - v₁² - v₂² - v₃²` by the integer `γ = 3` Lorentz boost `Λ_{xy}`,
    exact integer invertibility, preservation of the future causal cone, the exact linear
    recurrence `t_{n+2} = 6 t_{n+1} - t_n` (and `(x+y)_{n+2} = 6 (x+y)_{n+1} - (x+y)_n`),
    strict exponential growth `t_{n+1} ≥ 3 t_n > t_n` on `{t > 0, x + y ≥ 0}`, unconditional
    `Set.Infinite` proofs for the null `(1, 1, 0, 0)` (`s = 0`), timelike `(2, 1, 1, 0)` (`s = 2`),
    and timelike `(2, 0, 0, 0)` (`s = 4`) hyperboloid shells (and every nonempty future-causal
    shell), and the finite-degree local QCA no-go corollary proving no finite `S : Finset (Fin 4 → ℤ)`
    containing any future-causal vector (in particular any of `(1, 1, 0, 0)`, `(2, 1, 1, 0)`,
    `(2, 0, 0, 0)`) can be closed under `Λ_{xy}`.
(3) exact algebraic and variational analysis of the `SU(2)` fundamental-adjoint single-plaquette
    action `S_p(β_F, β_A; x) = β_F (1 - x) + β_A (1 - (4 x² - 1) / 3)`, proving exact `ℤ_2`
    center-flip invariance of the adjoint term, exact Taylor expansion `S_p(1 - δ) = β_eff δ - (4/3) β_A δ²`
    and derivative `S_p'(1) = -β_eff` with `β_eff = β_F + (8/3) β_A`, exact vanishing along
    `3 β_F + 8 β_A = 0` (`β_A = -(3/8) β_F`), unique global classical minimum at `x = 1` on `[-1, 1]`
    for all `β_F > 0` and `β_A ≥ -(3/8) β_F`, strict classical instability for `β_A < -(3/8) β_F`
    (`β_F ≥ 0`) with exact interior global minimum `x_* = -3 β_F / (8 β_A) ∈ [0, 1)` at strictly
    negative action `3 β_eff² / (16 β_A) < 0`, and exact boundary coordinates at `β_A = -2` and
    `β_A = -12/5`.

Does not prove: Non-perturbative `SU(2)` or `SU(3)` lattice Monte Carlo phase diagrams, finite-size
hysteresis curves or Creutz ratios on `Q_2` / `V_4`, numerical Gauss-Bonnet hyperbolic areas
`π - 3 arccos(3/5)` or `2 π - 4 arccos(1/5)` and Klein-ball 5-volume `(7/12) ζ(3)` quadrature,
sparse modular `F_p` boundary-rank `b_1` computation on `Q_2` / `V_4`, numerical Brillouin-zone
1-loop electron-photon speed splitting `|c_e - c_γ|`, or continuum-limit existence of 5D
non-Abelian Yang-Mills theory (all numerical Monte Carlo, quadrature, cohomology, and 1-loop
audits are verified in the companion deterministic TypeScript laboratory).

Headline theorems:
1. `Vibe.FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness.thm_five_orthoplex_dual_incidence_and_octahedral_plaquettes`
2. `Vibe.FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness.thm_d31_integer_lorentz_boost_infinite_hyperboloid_orbit`
3. `Vibe.FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness.thm_five_d_negative_adjoint_classical_stability_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness

open scoped BigOperators

/-! ## Section 1: Five-Orthoplex Facet Gram-Pairing Combinatorics, Dual Coordination, Bianchi Algebra, and Exact Cosines -/

/-- Sign value in `{-1, +1} ⊂ ℤ` assigned to a Boolean coordinate (`true ↦ 1`, `false ↦ -1`). -/
def facetSignInteger (bit : Bool) : ℤ :=
  if bit then 1 else -1

/-- Type of the `32` facet sign vectors `ε ∈ {±1}⁵` of one 5-orthoplex cell in `{3, 3, 3, 4, 3}`. -/
abbrev FiveOrthoplexFacetSign := Fin 5 → Bool

/-- Euclidean dot product `ε · η = ∑_{i=0}^4 ε_i η_i` of two 5-orthoplex facet sign vectors. -/
def facetSignDotProduct (first second : FiveOrthoplexFacetSign) : ℤ :=
  ∑ index : Fin 5, facetSignInteger (first index) * facetSignInteger (second index)

/-- Exact `{3, 3, 3, 4, 3}` facet-normal Gram pairing `G(ε, η) = ε · η - 1`. -/
def facetGramPairing (first second : FiveOrthoplexFacetSign) : ℤ :=
  facetSignDotProduct first second - 1

/-- Hamming distance counting coordinates where two 5-orthoplex facet sign vectors disagree. -/
def facetHammingDistance (first second : FiveOrthoplexFacetSign) : ℕ :=
  (Finset.univ.filter fun index : Fin 5 => first index ≠ second index).card

/-- Canonical binary index `ε ↦ ∑_{i=0}^4 (if ε_i then 2^i else 0) ∈ {0, ..., 31}` giving a strict
    total order on facet sign vectors for unordered pair counting. -/
def facetSignBinaryIndex (facetSign : FiveOrthoplexFacetSign) : ℕ :=
  ∑ index : Fin 5, if facetSign index then 2 ^ index.val else 0

/-- All ordered facet pairs `(ε, η)` with exact Gram pairing `gramValue`. -/
def orderedFacetPairsWithGram (gramValue : ℤ) :
    Finset (FiveOrthoplexFacetSign × FiveOrthoplexFacetSign) :=
  Finset.univ.filter fun pair => facetGramPairing pair.1 pair.2 = gramValue

/-- Canonically oriented unordered facet pairs `{ε, η}` (`index ε < index η`) with exact Gram
    pairing `gramValue`. -/
def unorderedFacetPairsWithGram (gramValue : ℤ) :
    Finset (FiveOrthoplexFacetSign × FiveOrthoplexFacetSign) :=
  Finset.univ.filter fun pair =>
    facetSignBinaryIndex pair.1 < facetSignBinaryIndex pair.2 ∧
    facetGramPairing pair.1 pair.2 = gramValue

/-- Dual triangular plaquette coordination per link (`z_3 = 5`, one per ridge-adjacent facet). -/
def dualTriangleCoordinationPerLink : ℕ := 5

/-- Dual octahedral 4-cycle coordination per link (`z_4 = 10`, one per orthogonal facet pair). -/
def dualOctahedralSquareCoordinationPerLink : ℕ := 10

/-- Combined dual `3 + 4`-cycle coordination per link (`z_{3+4} = 15`). -/
def dualCombinedCoordinationPerLink : ℕ :=
  dualTriangleCoordinationPerLink + dualOctahedralSquareCoordinationPerLink

/-- Number of dual links per 5-orthoplex cell (`32 / 2 = 16`). -/
def dualLinksPerOrthoplexCell : ℚ := (32 : ℚ) / 2

/-- Number of dual ridge triangles per 5-orthoplex cell (`80 / 3`). -/
def dualTrianglesPerOrthoplexCell : ℚ := (80 : ℚ) / 3

/-- Number of dual equatorial octahedral 4-cycles per 5-orthoplex cell (`160 / 4 = 40`). -/
def dualOctahedralSquaresPerOrthoplexCell : ℚ := (160 : ℚ) / 4

/-- Combined number of dual `3 + 4`-cycle plaquettes per 5-orthoplex cell (`80 / 3 + 40 = 200 / 3`). -/
def dualCombinedPlaquettesPerOrthoplexCell : ℚ :=
  dualTrianglesPerOrthoplexCell + dualOctahedralSquaresPerOrthoplexCell

/-- Number of independent link degrees of freedom `|E| - |V| + 1 = 15 V + 1` on a connected
    closed `{3, 3, 3, 4, 3}` quotient with `cellCount` cells and `16 * cellCount` dual links. -/
def quotientPhysicalLinkDegrees (cellCount : ℕ) : ℕ :=
  15 * cellCount + 1

/-- Finite-quotient triangular 3-cycle Bianchi redundancy ratio `F_3(V) / (|E| - |V| + 1)`. -/
def quotientTriangleBianchiRedundancy (cellCount : ℕ) : ℚ :=
  (80 * (cellCount : ℚ)) / (3 * (quotientPhysicalLinkDegrees cellCount : ℚ))

/-- Finite-quotient octahedral 4-cycle Bianchi redundancy ratio `F_4(V) / (|E| - |V| + 1)`. -/
def quotientOctahedralSquareBianchiRedundancy (cellCount : ℕ) : ℚ :=
  (40 * (cellCount : ℚ)) / (quotientPhysicalLinkDegrees cellCount : ℚ)

/-- Finite-quotient combined `3 + 4`-cycle Bianchi redundancy ratio `F_{3+4}(V) / (|E| - |V| + 1)`. -/
def quotientCombinedBianchiRedundancy (cellCount : ℕ) : ℚ :=
  (200 * (cellCount : ℚ)) / (3 * (quotientPhysicalLinkDegrees cellCount : ℚ))

/-- Exact hyperbolic cosine `cosh(d_cell) = 3 / 2` of the adjacent 5-orthoplex center-to-center
    geodesic step in `ℍ⁵` (`L_AdS = 1`). -/
def cellCenterHyperbolicCosine : ℚ := 3 / 2

/-- Exact hyperbolic cosine `cosh(d_diagonal) = 2` of the diagonal of an equatorial octahedral
    dual 4-cycle (`⟨c₀, c₀ + n_a + n_b⟩ = -8` on the `⟨c, c⟩ = -4` hyperboloid). -/
def octahedralDiagonalHyperbolicCosine : ℚ := 2

/-- Exact hyperbolic law of cosines formula `cos(θ) = (cosh² a - cosh c) / (cosh² a - 1)` for
    the angle between two equal geodesic sides of hyperbolic cosine `sideHyperbolicCosine`
    subtending an opposite geodesic segment of hyperbolic cosine `oppositeHyperbolicCosine`. -/
def hyperbolicLawOfCosinesAngleCosine (sideHyperbolicCosine oppositeHyperbolicCosine : ℚ) : ℚ :=
  (sideHyperbolicCosine ^ 2 - oppositeHyperbolicCosine) / (sideHyperbolicCosine ^ 2 - 1)

/-- Exact tangent-frame angle cosine `(ε · η) / 5 = (G(ε, η) + 1) / 5` between two outward facet
    geodesic rays at a 5-orthoplex center in `T_{c₀} ℍ⁵`. -/
def tangentFrameFacetAngleCosine (first second : FiveOrthoplexFacetSign) : ℚ :=
  (facetSignDotProduct first second : ℚ) / 5

private theorem facetSignInteger_product_by_equality (first second : Bool) :
    facetSignInteger first * facetSignInteger second =
    1 - 2 * (if first ≠ second then (1 : ℤ) else 0) := by
  cases first <;> cases second <;> decide

private theorem facetSignDotProduct_equals_five_minus_twice_hammingDistance
    (first second : FiveOrthoplexFacetSign) :
    facetSignDotProduct first second = 5 - 2 * (facetHammingDistance first second : ℤ) := by
  unfold facetSignDotProduct facetHammingDistance
  have hPointwise :
      ∀ index : Fin 5,
        facetSignInteger (first index) * facetSignInteger (second index) =
        1 - 2 * (if first index ≠ second index then (1 : ℤ) else 0) :=
    fun index => facetSignInteger_product_by_equality (first index) (second index)
  simp_rw [hPointwise, Finset.sum_sub_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
    ← Finset.mul_sum, Finset.sum_boole]
  norm_num

private theorem facetGramPairing_equals_four_minus_twice_hammingDistance
    (first second : FiveOrthoplexFacetSign) :
    facetGramPairing first second = 4 - 2 * (facetHammingDistance first second : ℤ) := by
  unfold facetGramPairing
  rw [facetSignDotProduct_equals_five_minus_twice_hammingDistance]
  ring

private theorem facetGramPairing_symmetric (first second : FiveOrthoplexFacetSign) :
    facetGramPairing first second = facetGramPairing second first := by
  unfold facetGramPairing facetSignDotProduct
  congr 1
  apply Finset.sum_congr rfl
  intro index _
  ring

private theorem facetGramPairing_self (facetSign : FiveOrthoplexFacetSign) :
    facetGramPairing facetSign facetSign = 4 := by
  rw [facetGramPairing_equals_four_minus_twice_hammingDistance]
  unfold facetHammingDistance
  simp

private def facetSignDifferenceEquivalence (anchor : FiveOrthoplexFacetSign) :
    FiveOrthoplexFacetSign ≃ Finset (Fin 5) where
  toFun candidate := Finset.univ.filter fun index : Fin 5 => anchor index ≠ candidate index
  invFun differenceSet := fun index => if index ∈ differenceSet then !(anchor index) else anchor index
  left_inv candidate := by
    funext index
    simp only [Finset.mem_filter, Finset.mem_univ, true_and]
    cases hA : anchor index <;> cases hC : candidate index <;> simp
  right_inv differenceSet := by
    ext index
    simp only [Finset.mem_filter, Finset.mem_univ, true_and]
    by_cases hMem : index ∈ differenceSet
    · simp only [hMem, ↓reduceIte, iff_true]
      cases anchor index <;> decide
    · simp [hMem]

private theorem facetGramPairing_fiber_cardinality (anchor : FiveOrthoplexFacetSign) (distance : ℕ) :
    (Finset.univ.filter fun candidate : FiveOrthoplexFacetSign =>
      facetGramPairing anchor candidate = 4 - 2 * (distance : ℤ)).card =
    Nat.choose 5 distance := by
  have hSubsetEquiv :
      (Finset.univ.filter fun candidate : FiveOrthoplexFacetSign =>
        facetGramPairing anchor candidate = 4 - 2 * (distance : ℤ)).card =
      (Finset.powersetCard distance (Finset.univ : Finset (Fin 5))).card := by
    refine Finset.card_bij (fun candidate _ => facetSignDifferenceEquivalence anchor candidate) ?_ ?_ ?_
    · intro candidate hMember
      simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hMember
      rw [facetGramPairing_equals_four_minus_twice_hammingDistance] at hMember
      have hCard : (facetSignDifferenceEquivalence anchor candidate).card = distance := by
        change facetHammingDistance anchor candidate = distance
        omega
      exact Finset.mem_powersetCard.mpr ⟨Finset.subset_univ _, hCard⟩
    · intro first _ second _ hEqual
      exact (facetSignDifferenceEquivalence anchor).injective hEqual
    · intro subset hSubset
      refine ⟨(facetSignDifferenceEquivalence anchor).symm subset, ?_,
        (facetSignDifferenceEquivalence anchor).apply_symm_apply subset⟩
      simp only [Finset.mem_filter, Finset.mem_univ, true_and]
      rw [facetGramPairing_equals_four_minus_twice_hammingDistance]
      have hCard : facetHammingDistance anchor ((facetSignDifferenceEquivalence anchor).symm subset) =
          distance := by
        have hApplied := (facetSignDifferenceEquivalence anchor).apply_symm_apply subset
        change (facetSignDifferenceEquivalence anchor
          ((facetSignDifferenceEquivalence anchor).symm subset)).card = distance
        rw [hApplied]
        exact (Finset.mem_powersetCard.mp hSubset).2
      rw [hCard]
  rw [hSubsetEquiv, Finset.card_powersetCard, Finset.card_univ, Fintype.card_fin]

private theorem fiveOrthoplexFacetSign_cardinality :
    Fintype.card FiveOrthoplexFacetSign = 32 := by
  simp [FiveOrthoplexFacetSign]

private theorem orderedFacetPairsWithGram_cardinality (distance : ℕ) :
    (orderedFacetPairsWithGram (4 - 2 * (distance : ℤ))).card = 32 * Nat.choose 5 distance := by
  unfold orderedFacetPairsWithGram
  rw [Finset.card_filter, Fintype.sum_prod_type]
  have hRow :
      ∀ anchor : FiveOrthoplexFacetSign,
        (∑ candidate : FiveOrthoplexFacetSign,
          if facetGramPairing anchor candidate = 4 - 2 * (distance : ℤ) then 1 else 0) =
        Nat.choose 5 distance := by
    intro anchor
    rw [← Finset.card_filter]
    exact facetGramPairing_fiber_cardinality anchor distance
  simp_rw [hRow, Finset.sum_const, Finset.card_univ, fiveOrthoplexFacetSign_cardinality]
  ring

private theorem facetSignBinaryIndex_injective :
    Function.Injective facetSignBinaryIndex := by
  intro first second hEqual
  unfold facetSignBinaryIndex at hEqual
  rw [Fin.sum_univ_five, Fin.sum_univ_five] at hEqual
  simp only [Fin.val_zero, Fin.val_one, Fin.val_two, pow_zero, pow_one] at hEqual
  have hPow2 : (2 : ℕ) ^ (2 : ℕ) = 4 := by norm_num
  have hPow3 : (2 : ℕ) ^ (3 : ℕ) = 8 := by norm_num
  have hPow4 : (2 : ℕ) ^ (4 : ℕ) = 16 := by norm_num
  have hVal3 : ((3 : Fin 5) : ℕ) = 3 := rfl
  have hVal4 : ((4 : Fin 5) : ℕ) = 4 := rfl
  rw [hVal3, hVal4, hPow2, hPow3, hPow4] at hEqual
  set a0 : ℕ := if first 0 then 1 else 0
  set a1 : ℕ := if first 1 then 1 else 0
  set a2 : ℕ := if first 2 then 1 else 0
  set a3 : ℕ := if first 3 then 1 else 0
  set a4 : ℕ := if first 4 then 1 else 0
  set b0 : ℕ := if second 0 then 1 else 0
  set b1 : ℕ := if second 1 then 1 else 0
  set b2 : ℕ := if second 2 then 1 else 0
  set b3 : ℕ := if second 3 then 1 else 0
  set b4 : ℕ := if second 4 then 1 else 0
  have ha0 : a0 ≤ 1 := by simp only [a0]; split_ifs <;> omega
  have ha1 : a1 ≤ 1 := by simp only [a1]; split_ifs <;> omega
  have ha2 : a2 ≤ 1 := by simp only [a2]; split_ifs <;> omega
  have ha3 : a3 ≤ 1 := by simp only [a3]; split_ifs <;> omega
  have ha4 : a4 ≤ 1 := by simp only [a4]; split_ifs <;> omega
  have hb0 : b0 ≤ 1 := by simp only [b0]; split_ifs <;> omega
  have hb1 : b1 ≤ 1 := by simp only [b1]; split_ifs <;> omega
  have hb2 : b2 ≤ 1 := by simp only [b2]; split_ifs <;> omega
  have hb3 : b3 ≤ 1 := by simp only [b3]; split_ifs <;> omega
  have hb4 : b4 ≤ 1 := by simp only [b4]; split_ifs <;> omega
  have hScaled :
      a0 + 2 * a1 + 4 * a2 + 8 * a3 + 16 * a4 =
      b0 + 2 * b1 + 4 * b2 + 8 * b3 + 16 * b4 := by
    have hRewrite :
        ∀ flag : Bool, ∀ weight : ℕ,
          (if flag then weight else 0) = weight * (if flag then 1 else 0) := by
      intro flag weight; cases flag <;> simp
    have h1 := hRewrite (first 1) 2
    have h2 := hRewrite (first 2) 4
    have h3 := hRewrite (first 3) 8
    have h4 := hRewrite (first 4) 16
    have g1 := hRewrite (second 1) 2
    have g2 := hRewrite (second 2) 4
    have g3 := hRewrite (second 3) 8
    have g4 := hRewrite (second 4) 16
    omega
  have hBits : a0 = b0 ∧ a1 = b1 ∧ a2 = b2 ∧ a3 = b3 ∧ a4 = b4 := by omega
  funext index
  fin_cases index
  · have hBit := hBits.1
    simp only [a0, b0] at hBit
    cases hF : first 0 <;> cases hS : second 0 <;> simp_all
  · have hBit := hBits.2.1
    simp only [a1, b1] at hBit
    cases hF : first 1 <;> cases hS : second 1 <;> simp_all
  · have hBit := hBits.2.2.1
    simp only [a2, b2] at hBit
    cases hF : first 2 <;> cases hS : second 2 <;> simp_all
  · have hBit := hBits.2.2.2.1
    simp only [a3, b3] at hBit
    cases hF : first 3 <;> cases hS : second 3 <;> simp_all
  · have hBit := hBits.2.2.2.2
    simp only [a4, b4] at hBit
    cases hF : first 4 <;> cases hS : second 4 <;> simp_all

private theorem double_unorderedFacetPairsWithGram_cardinality (gramValue : ℤ)
    (hNotSelf : gramValue ≠ 4) :
    2 * (unorderedFacetPairsWithGram gramValue).card =
    (orderedFacetPairsWithGram gramValue).card := by
  set lower := unorderedFacetPairsWithGram gramValue
  set upper : Finset (FiveOrthoplexFacetSign × FiveOrthoplexFacetSign) :=
    Finset.univ.filter fun pair =>
      facetSignBinaryIndex pair.2 < facetSignBinaryIndex pair.1 ∧
      facetGramPairing pair.1 pair.2 = gramValue
  have hDisjoint : Disjoint lower upper := by
    rw [Finset.disjoint_left]
    intro pair hLower hUpper
    simp only [lower, upper, unorderedFacetPairsWithGram, Finset.mem_filter, Finset.mem_univ,
      true_and] at hLower hUpper
    omega
  have hUnion : lower ∪ upper = orderedFacetPairsWithGram gramValue := by
    ext pair
    simp only [lower, upper, unorderedFacetPairsWithGram, orderedFacetPairsWithGram,
      Finset.mem_union, Finset.mem_filter, Finset.mem_univ, true_and]
    constructor
    · rintro (⟨_, hGram⟩ | ⟨_, hGram⟩) <;> exact hGram
    · intro hGram
      have hNeq : pair.1 ≠ pair.2 := by
        intro hEq
        rw [hEq, facetGramPairing_self] at hGram
        exact hNotSelf hGram.symm
      have hIdxNeq : facetSignBinaryIndex pair.1 ≠ facetSignBinaryIndex pair.2 :=
        fun hIdx => hNeq (facetSignBinaryIndex_injective hIdx)
      rcases lt_or_gt_of_ne hIdxNeq with hLt | hGt
      · exact Or.inl ⟨hLt, hGram⟩
      · exact Or.inr ⟨hGt, hGram⟩
  have hSwapCard : lower.card = upper.card := by
    refine Finset.card_bij (fun pair _ => (pair.2, pair.1)) ?_ ?_ ?_
    · intro pair hMember
      simp only [lower, upper, unorderedFacetPairsWithGram, Finset.mem_filter, Finset.mem_univ,
        true_and] at hMember ⊢
      exact ⟨hMember.1, by rw [facetGramPairing_symmetric]; exact hMember.2⟩
    · intro first _ second _ hSwap
      exact Prod.ext (congrArg Prod.snd hSwap) (congrArg Prod.fst hSwap)
    · intro pair hMember
      refine ⟨(pair.2, pair.1), ?_, rfl⟩
      simp only [lower, upper, unorderedFacetPairsWithGram, Finset.mem_filter, Finset.mem_univ,
        true_and] at hMember ⊢
      exact ⟨hMember.1, by rw [facetGramPairing_symmetric]; exact hMember.2⟩
  rw [← hUnion, Finset.card_union_of_disjoint hDisjoint, hSwapCard]
  ring

private theorem facetGramPairing_exhaustive_values (first second : FiveOrthoplexFacetSign) :
    facetGramPairing first second = 4 ∨
    facetGramPairing first second = 2 ∨
    facetGramPairing first second = 0 ∨
    facetGramPairing first second = -2 ∨
    facetGramPairing first second = -4 ∨
    facetGramPairing first second = -6 := by
  rw [facetGramPairing_equals_four_minus_twice_hammingDistance]
  have hBound : facetHammingDistance first second ≤ 5 := by
    unfold facetHammingDistance
    calc
      (Finset.univ.filter fun index : Fin 5 => first index ≠ second index).card
          ≤ (Finset.univ : Finset (Fin 5)).card := Finset.card_filter_le _ _
      _ = 5 := by simp
  omega

/--
Scope: Formalizes the exact `5`-orthoplex `{3, 3, 3, 4, 3}` dual incidence combinatorics,
equatorial octahedral 4-cycle geometry, finite-quotient Bianchi redundancy algebra, and exact
rational hyperbolic cosines:
1. Over all `32 × 32 = 1,024` ordered pairs `(ε, η)` of 5-orthoplex facet signs `ε, η ∈ {±1}⁵`
   with Gram pairing `G(ε, η) = ε · η - 1`: every pair takes one of the six values
   `{4, 2, 0, -2, -4, -6}` with exact ordered counts `32, 160, 320, 320, 160, 32` (summing to
   `1,024`), exact unordered counts `80` tetrahedral ridges (`G = 2`), `160` orthogonal facet
   pairs (`G = 0`, forming `160 / 4 = 40` equatorial octahedral 4-cycles per cell), `160` pairs
   (`G = -2`), `80` pairs (`G = -4`), and `16` antipodal pairs (`G = -6`).
2. Exact dual coordination per link (`z_3 = 5`, `z_4 = 10`, `z_{3+4} = 15`), exact per-cell dual
   incidence ratios (`16` dual links/cell, `80/3` dual triangles/cell, `40` dual octahedral
   squares/cell, `200/3` combined plaquettes/cell) with exact link-plaquette handshake identities
   (`3 * (80/3) = 5 * 16`, `4 * 40 = 10 * 16`, `3 * (80/3) + 4 * 40 = 15 * 16`), and exact
   finite-quotient Bianchi redundancy algebra for every `V ≥ 1` (`ρ_3(V) < 16/9`, `ρ_4(V) < 8/3`,
   `ρ_{3+4}(V) < 40/9`, `ρ_3(V) + ρ_4(V) = ρ_{3+4}(V)`, `ρ_4(V) / ρ_3(V) = 3/2`, plus exact
   `Q_2` (`V = 48`) and `V_4` (`V = 96`) counts).
3. Exact rational interior angle cosines `cos(θ_3) = 3/5` (dual ridge triangle) and
   `cos(θ_4) = 1/5` (dual octahedral 4-cycle), proved identically both from the tangent-frame
   inner product `(ε · η) / 5 = (G(ε, η) + 1) / 5` on every ridge and orthogonal pair and from
   the hyperbolic law of cosines at `cosh(d_cell) = 3/2` and `cosh(d_diagonal) = 2`.

Does not prove: Numerical Gauss-Bonnet hyperbolic areas `π - 3 arccos(3/5)` or
`2 π - 4 arccos(1/5)`, ideal 5-orthoplex volume `(7/12) ζ(3)`, modular `F_p` boundary-operator
rank `b_1` on `Q_2` / `V_4`, or `SU(2)` / `SU(3)` Monte Carlo critical couplings.
-/
theorem thm_five_orthoplex_dual_incidence_and_octahedral_plaquettes :
    -- (1) Exact 32 x 32 = 1024 ordered and unordered Gram-pairing pair counts
    (Fintype.card FiveOrthoplexFacetSign = 32 ∧
     Fintype.card (FiveOrthoplexFacetSign × FiveOrthoplexFacetSign) = 1024 ∧
     (∀ first second : FiveOrthoplexFacetSign,
       facetGramPairing first second = 4 ∨ facetGramPairing first second = 2 ∨
       facetGramPairing first second = 0 ∨ facetGramPairing first second = -2 ∨
       facetGramPairing first second = -4 ∨ facetGramPairing first second = -6) ∧
     (orderedFacetPairsWithGram 4).card = 32 ∧
     (orderedFacetPairsWithGram 2).card = 160 ∧
     (orderedFacetPairsWithGram 0).card = 320 ∧
     (orderedFacetPairsWithGram (-2)).card = 320 ∧
     (orderedFacetPairsWithGram (-4)).card = 160 ∧
     (orderedFacetPairsWithGram (-6)).card = 32 ∧
     (unorderedFacetPairsWithGram 2).card = 80 ∧
     (unorderedFacetPairsWithGram 0).card = 160 ∧
     (unorderedFacetPairsWithGram (-2)).card = 160 ∧
     (unorderedFacetPairsWithGram (-4)).card = 80 ∧
     (unorderedFacetPairsWithGram (-6)).card = 16 ∧
     (orderedFacetPairsWithGram 4).card + (orderedFacetPairsWithGram 2).card +
       (orderedFacetPairsWithGram 0).card + (orderedFacetPairsWithGram (-2)).card +
       (orderedFacetPairsWithGram (-4)).card + (orderedFacetPairsWithGram (-6)).card = 1024) ∧
    -- (2) Exact dual coordination, per-cell incidence ratios, and Bianchi redundancy algebra
    ((∀ anchor : FiveOrthoplexFacetSign,
        (Finset.univ.filter fun candidate => facetGramPairing anchor candidate = 2).card =
          dualTriangleCoordinationPerLink ∧
        (Finset.univ.filter fun candidate => facetGramPairing anchor candidate = 0).card =
          dualOctahedralSquareCoordinationPerLink) ∧
     dualTriangleCoordinationPerLink = 5 ∧
     dualOctahedralSquareCoordinationPerLink = 10 ∧
     dualCombinedCoordinationPerLink = 15 ∧
     dualLinksPerOrthoplexCell = 16 ∧
     dualTrianglesPerOrthoplexCell = (80 : ℚ) / 3 ∧
     dualOctahedralSquaresPerOrthoplexCell = 40 ∧
     dualCombinedPlaquettesPerOrthoplexCell = (200 : ℚ) / 3 ∧
     3 * dualTrianglesPerOrthoplexCell = (dualTriangleCoordinationPerLink : ℚ) * dualLinksPerOrthoplexCell ∧
     4 * dualOctahedralSquaresPerOrthoplexCell =
       (dualOctahedralSquareCoordinationPerLink : ℚ) * dualLinksPerOrthoplexCell ∧
     3 * dualTrianglesPerOrthoplexCell + 4 * dualOctahedralSquaresPerOrthoplexCell =
       (dualCombinedCoordinationPerLink : ℚ) * dualLinksPerOrthoplexCell ∧
     (∀ cellCount : ℕ, 1 ≤ cellCount →
       quotientTriangleBianchiRedundancy cellCount +
         quotientOctahedralSquareBianchiRedundancy cellCount =
         quotientCombinedBianchiRedundancy cellCount ∧
       quotientOctahedralSquareBianchiRedundancy cellCount /
         quotientTriangleBianchiRedundancy cellCount = (3 : ℚ) / 2 ∧
       quotientTriangleBianchiRedundancy cellCount < (16 : ℚ) / 9 ∧
       quotientOctahedralSquareBianchiRedundancy cellCount < (8 : ℚ) / 3 ∧
       quotientCombinedBianchiRedundancy cellCount < (40 : ℚ) / 9) ∧
     (quotientPhysicalLinkDegrees 48 = 721 ∧
      quotientTriangleBianchiRedundancy 48 = (1280 : ℚ) / 721 ∧
      quotientOctahedralSquareBianchiRedundancy 48 = (1920 : ℚ) / 721 ∧
      quotientPhysicalLinkDegrees 96 = 1441 ∧
      quotientTriangleBianchiRedundancy 96 = (2560 : ℚ) / 1441 ∧
      quotientOctahedralSquareBianchiRedundancy 96 = (3840 : ℚ) / 1441)) ∧
    -- (3) Exact rational interior cosines cos(theta_3) = 3/5 and cos(theta_4) = 1/5
    (hyperbolicLawOfCosinesAngleCosine cellCenterHyperbolicCosine cellCenterHyperbolicCosine =
       (3 : ℚ) / 5 ∧
     hyperbolicLawOfCosinesAngleCosine cellCenterHyperbolicCosine octahedralDiagonalHyperbolicCosine =
       (1 : ℚ) / 5 ∧
     (∀ first second : FiveOrthoplexFacetSign,
       facetGramPairing first second = 2 → tangentFrameFacetAngleCosine first second = (3 : ℚ) / 5) ∧
     (∀ first second : FiveOrthoplexFacetSign,
       facetGramPairing first second = 0 → tangentFrameFacetAngleCosine first second = (1 : ℚ) / 5)) := by
  have hOrd4 : (orderedFacetPairsWithGram 4).card = 32 := by
    simpa using orderedFacetPairsWithGram_cardinality 0
  have hOrd2 : (orderedFacetPairsWithGram 2).card = 160 := by
    simpa using orderedFacetPairsWithGram_cardinality 1
  have hOrd0 : (orderedFacetPairsWithGram 0).card = 320 := by
    have hCard := orderedFacetPairsWithGram_cardinality 2
    rw [show (4 - 2 * ((2 : ℕ) : ℤ)) = 0 by norm_num, show Nat.choose 5 2 = 10 from rfl] at hCard
    exact hCard
  have hOrdM2 : (orderedFacetPairsWithGram (-2)).card = 320 := by
    have hCard := orderedFacetPairsWithGram_cardinality 3
    rw [show (4 - 2 * ((3 : ℕ) : ℤ)) = -2 by norm_num, show Nat.choose 5 3 = 10 from rfl] at hCard
    exact hCard
  have hOrdM4 : (orderedFacetPairsWithGram (-4)).card = 160 := by
    simpa using orderedFacetPairsWithGram_cardinality 4
  have hOrdM6 : (orderedFacetPairsWithGram (-6)).card = 32 := by
    simpa using orderedFacetPairsWithGram_cardinality 5
  have hUnord2 : (unorderedFacetPairsWithGram 2).card = 80 := by
    have hDbl := double_unorderedFacetPairsWithGram_cardinality 2 (by omega)
    omega
  have hUnord0 : (unorderedFacetPairsWithGram 0).card = 160 := by
    have hDbl := double_unorderedFacetPairsWithGram_cardinality 0 (by omega)
    omega
  have hUnordM2 : (unorderedFacetPairsWithGram (-2)).card = 160 := by
    have hDbl := double_unorderedFacetPairsWithGram_cardinality (-2) (by omega)
    omega
  have hUnordM4 : (unorderedFacetPairsWithGram (-4)).card = 80 := by
    have hDbl := double_unorderedFacetPairsWithGram_cardinality (-4) (by omega)
    omega
  have hUnordM6 : (unorderedFacetPairsWithGram (-6)).card = 16 := by
    have hDbl := double_unorderedFacetPairsWithGram_cardinality (-6) (by omega)
    omega
  refine ⟨?_, ?_, ?_⟩
  · refine ⟨fiveOrthoplexFacetSign_cardinality, ?_, facetGramPairing_exhaustive_values,
      hOrd4, hOrd2, hOrd0, hOrdM2, hOrdM4, hOrdM6,
      hUnord2, hUnord0, hUnordM2, hUnordM4, hUnordM6, ?_⟩
    · rw [Fintype.card_prod, fiveOrthoplexFacetSign_cardinality]
    · omega
  · refine ⟨?_, rfl, rfl, rfl, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · intro anchor
      refine ⟨?_, ?_⟩
      · simpa [dualTriangleCoordinationPerLink] using facetGramPairing_fiber_cardinality anchor 1
      · have hCard := facetGramPairing_fiber_cardinality anchor 2
        rw [show (4 - 2 * ((2 : ℕ) : ℤ)) = 0 by norm_num,
          show Nat.choose 5 2 = dualOctahedralSquareCoordinationPerLink from rfl] at hCard
        exact hCard
    · norm_num [dualLinksPerOrthoplexCell]
    · norm_num [dualTrianglesPerOrthoplexCell]
    · norm_num [dualOctahedralSquaresPerOrthoplexCell]
    · norm_num [dualCombinedPlaquettesPerOrthoplexCell, dualTrianglesPerOrthoplexCell,
        dualOctahedralSquaresPerOrthoplexCell]
    · norm_num [dualTrianglesPerOrthoplexCell, dualTriangleCoordinationPerLink,
        dualLinksPerOrthoplexCell]
    · norm_num [dualOctahedralSquaresPerOrthoplexCell, dualOctahedralSquareCoordinationPerLink,
        dualLinksPerOrthoplexCell]
    · norm_num [dualTrianglesPerOrthoplexCell, dualOctahedralSquaresPerOrthoplexCell,
        dualCombinedCoordinationPerLink, dualTriangleCoordinationPerLink,
        dualOctahedralSquareCoordinationPerLink, dualLinksPerOrthoplexCell]
    · intro cellCount hCellPos
      have hCountPos : (0 : ℚ) < (cellCount : ℚ) := by exact_mod_cast (by omega : 0 < cellCount)
      have hDenPos : (0 : ℚ) < (quotientPhysicalLinkDegrees cellCount : ℚ) := by
        unfold quotientPhysicalLinkDegrees
        push_cast
        linarith
      have hDenNeZero : (quotientPhysicalLinkDegrees cellCount : ℚ) ≠ 0 := ne_of_gt hDenPos
      have hCountNeZero : (cellCount : ℚ) ≠ 0 := ne_of_gt hCountPos
      refine ⟨?_, ?_, ?_, ?_, ?_⟩
      · unfold quotientTriangleBianchiRedundancy quotientOctahedralSquareBianchiRedundancy
          quotientCombinedBianchiRedundancy
        field_simp [hDenNeZero]
        ring
      · unfold quotientTriangleBianchiRedundancy quotientOctahedralSquareBianchiRedundancy
        field_simp [hDenNeZero, hCountNeZero]
        ring
      · unfold quotientTriangleBianchiRedundancy quotientPhysicalLinkDegrees
        rw [div_lt_div_iff₀ (by positivity) (by norm_num)]
        push_cast
        linarith
      · unfold quotientOctahedralSquareBianchiRedundancy quotientPhysicalLinkDegrees
        rw [div_lt_div_iff₀ (by positivity) (by norm_num)]
        push_cast
        linarith
      · unfold quotientCombinedBianchiRedundancy quotientPhysicalLinkDegrees
        rw [div_lt_div_iff₀ (by positivity) (by norm_num)]
        push_cast
        linarith
    · norm_num [quotientPhysicalLinkDegrees, quotientTriangleBianchiRedundancy,
        quotientOctahedralSquareBianchiRedundancy]
  · refine ⟨?_, ?_, ?_, ?_⟩
    · norm_num [hyperbolicLawOfCosinesAngleCosine, cellCenterHyperbolicCosine]
    · norm_num [hyperbolicLawOfCosinesAngleCosine, cellCenterHyperbolicCosine,
        octahedralDiagonalHyperbolicCosine]
    · intro first second hGram
      unfold tangentFrameFacetAngleCosine
      unfold facetGramPairing at hGram
      have hDot : facetSignDotProduct first second = 3 := by omega
      rw [hDot]
      norm_num
    · intro first second hGram
      unfold tangentFrameFacetAngleCosine
      unfold facetGramPairing at hGram
      have hDot : facetSignDotProduct first second = 1 := by omega
      rw [hDot]
      norm_num

/-! ## Section 2: Exact `D_{3, 1}` Integer Lorentz Boost, Infinite Hyperboloid Orbits, and Finite-Degree QCA No-Go -/

/-- Even 4D Lorentzian checkerboard lattice `D_{3, 1} = {v ∈ ℤ⁴ | Even (v₀ + v₁ + v₂ + v₃)}`. -/
def inEvenLorentzianLattice (vector : Fin 4 → ℤ) : Prop :=
  Even (vector 0 + vector 1 + vector 2 + vector 3)

/-- Exact integer Minkowski quadratic form `Q(v) = v₀² - v₁² - v₂² - v₃²` on `ℤ⁴`. -/
def minkowskiQuadraticForm (vector : Fin 4 → ℤ) : ℤ :=
  (vector 0) ^ 2 - (vector 1) ^ 2 - (vector 2) ^ 2 - (vector 3) ^ 2

/-- Exact integer orthochronous `γ = 3` Lorentz boost `Λ_{xy}` acting on `ℤ⁴`:
    `(t, x, y, z) ↦ (3 t + 2 x + 2 y, 2 t + 2 x + y, 2 t + x + 2 y, z)`. -/
def integerLorentzBoostFirstSecondPlane (vector : Fin 4 → ℤ) : Fin 4 → ℤ :=
  ![3 * vector 0 + 2 * vector 1 + 2 * vector 2,
    2 * vector 0 + 2 * vector 1 + vector 2,
    2 * vector 0 + vector 1 + 2 * vector 2,
    vector 3]

/-- Exact integer inverse boost `Λ_{xy}⁻¹` acting on `ℤ⁴`:
    `(t, x, y, z) ↦ (3 t - 2 x - 2 y, -2 t + 2 x + y, -2 t + x + 2 y, z)`. -/
def integerLorentzBoostFirstSecondPlaneInverse (vector : Fin 4 → ℤ) : Fin 4 → ℤ :=
  ![3 * vector 0 - 2 * vector 1 - 2 * vector 2,
    -2 * vector 0 + 2 * vector 1 + vector 2,
    -2 * vector 0 + vector 1 + 2 * vector 2,
    vector 3]

/-- Iterated integer Lorentz boost orbit `n ↦ Λ_{xy}^[n](v)` starting from `initialVector`. -/
def integerLorentzBoostOrbit (initialVector : Fin 4 → ℤ) (stepCount : ℕ) : Fin 4 → ℤ :=
  integerLorentzBoostFirstSecondPlane^[stepCount] initialVector

/-- Future-directed integer hyperboloid shell of fixed Minkowski interval `intervalValue`
    inside the even Lorentzian lattice `D_{3, 1}`. -/
def evenLorentzianHyperboloidShell (intervalValue : ℤ) : Set (Fin 4 → ℤ) :=
  {vector | inEvenLorentzianLattice vector ∧
    minkowskiQuadraticForm vector = intervalValue ∧ 0 < vector 0}

/-- Minimal null (`s = 0`) witness vector `(1, 1, 0, 0) ∈ D_{3, 1}`. -/
def seedNullShellVector : Fin 4 → ℤ := ![1, 1, 0, 0]

/-- Minimal timelike (`s = 2`) witness vector `(2, 1, 1, 0) ∈ D_{3, 1}`. -/
def seedTimelikeIntervalTwoVector : Fin 4 → ℤ := ![2, 1, 1, 0]

/-- Minimal timelike (`s = 4`) witness vector `(2, 0, 0, 0) ∈ D_{3, 1}`. -/
def seedTimelikeIntervalFourVector : Fin 4 → ℤ := ![2, 0, 0, 0]

private theorem integerLorentzBoostFirstSecondPlane_preserves_evenLorentzianLattice
    (vector : Fin 4 → ℤ) :
    inEvenLorentzianLattice (integerLorentzBoostFirstSecondPlane vector) ↔
    inEvenLorentzianLattice vector := by
  unfold inEvenLorentzianLattice integerLorentzBoostFirstSecondPlane
  simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
  constructor
  · rintro ⟨half, hHalf⟩
    refine ⟨half - (3 * vector 0 + 2 * vector 1 + 2 * vector 2), ?_⟩
    omega
  · rintro ⟨half, hHalf⟩
    refine ⟨half + (3 * vector 0 + 2 * vector 1 + 2 * vector 2), ?_⟩
    omega

private theorem integerLorentzBoostFirstSecondPlane_preserves_minkowskiQuadraticForm
    (vector : Fin 4 → ℤ) :
    minkowskiQuadraticForm (integerLorentzBoostFirstSecondPlane vector) =
    minkowskiQuadraticForm vector := by
  unfold minkowskiQuadraticForm integerLorentzBoostFirstSecondPlane
  simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
  ring

private theorem integerLorentzBoostFirstSecondPlane_left_inverse (vector : Fin 4 → ℤ) :
    integerLorentzBoostFirstSecondPlaneInverse (integerLorentzBoostFirstSecondPlane vector) =
    vector := by
  funext index
  fin_cases index <;>
    simp [integerLorentzBoostFirstSecondPlane, integerLorentzBoostFirstSecondPlaneInverse] <;>
    ring

private theorem integerLorentzBoostFirstSecondPlane_right_inverse (vector : Fin 4 → ℤ) :
    integerLorentzBoostFirstSecondPlane (integerLorentzBoostFirstSecondPlaneInverse vector) =
    vector := by
  funext index
  fin_cases index <;>
    simp [integerLorentzBoostFirstSecondPlane, integerLorentzBoostFirstSecondPlaneInverse] <;>
    ring

private theorem integerLorentzBoostFirstSecondPlane_injective :
    Function.Injective integerLorentzBoostFirstSecondPlane := by
  intro first second hEqual
  have hApplied := congrArg integerLorentzBoostFirstSecondPlaneInverse hEqual
  rwa [integerLorentzBoostFirstSecondPlane_left_inverse,
    integerLorentzBoostFirstSecondPlane_left_inverse] at hApplied

private theorem integerLorentzBoostFirstSecondPlane_preserves_future_causal_cone
    (vector : Fin 4 → ℤ) (hTimePositive : 0 < vector 0)
    (hCausal : 0 ≤ minkowskiQuadraticForm vector) :
    0 < integerLorentzBoostFirstSecondPlane vector 0 := by
  unfold integerLorentzBoostFirstSecondPlane
  simp only [Matrix.cons_val_zero]
  unfold minkowskiQuadraticForm at hCausal
  have hDiffSq :
      (3 * vector 0 + 2 * vector 1 + 2 * vector 2) *
      (3 * vector 0 - 2 * vector 1 - 2 * vector 2) =
      8 * ((vector 0) ^ 2 - (vector 1) ^ 2 - (vector 2) ^ 2 - (vector 3) ^ 2) +
      (vector 0) ^ 2 + 4 * (vector 1 - vector 2) ^ 2 + 8 * (vector 3) ^ 2 := by
    ring
  have hProdPos :
      0 < (3 * vector 0 + 2 * vector 1 + 2 * vector 2) *
          (3 * vector 0 - 2 * vector 1 - 2 * vector 2) := by
    rw [hDiffSq]
    nlinarith [sq_nonneg (vector 1 - vector 2), sq_nonneg (vector 3)]
  nlinarith

private theorem integerLorentzBoostFirstSecondPlane_double_time_recurrence
    (vector : Fin 4 → ℤ) :
    integerLorentzBoostFirstSecondPlane (integerLorentzBoostFirstSecondPlane vector) 0 =
    6 * integerLorentzBoostFirstSecondPlane vector 0 - vector 0 := by
  unfold integerLorentzBoostFirstSecondPlane
  simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
  ring

private theorem integerLorentzBoostFirstSecondPlane_double_firstSecondSum_recurrence
    (vector : Fin 4 → ℤ) :
    integerLorentzBoostFirstSecondPlane (integerLorentzBoostFirstSecondPlane vector) 1 +
      integerLorentzBoostFirstSecondPlane (integerLorentzBoostFirstSecondPlane vector) 2 =
    6 * (integerLorentzBoostFirstSecondPlane vector 1 +
      integerLorentzBoostFirstSecondPlane vector 2) - (vector 1 + vector 2) := by
  unfold integerLorentzBoostFirstSecondPlane
  simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
  ring

private theorem integerLorentzBoostFirstSecondPlane_firstSecondDifference_invariant
    (vector : Fin 4 → ℤ) :
    integerLorentzBoostFirstSecondPlane vector 1 - integerLorentzBoostFirstSecondPlane vector 2 =
    vector 1 - vector 2 := by
  unfold integerLorentzBoostFirstSecondPlane
  simp only [Matrix.cons_val_one, Matrix.cons_val]
  ring

private theorem integerLorentzBoostFirstSecondPlane_thirdCoordinate_invariant
    (vector : Fin 4 → ℤ) :
    integerLorentzBoostFirstSecondPlane vector 3 = vector 3 := by
  unfold integerLorentzBoostFirstSecondPlane
  simp

private theorem integerLorentzBoostOrbit_step (initialVector : Fin 4 → ℤ) (stepCount : ℕ) :
    integerLorentzBoostOrbit initialVector (stepCount + 1) =
    integerLorentzBoostFirstSecondPlane (integerLorentzBoostOrbit initialVector stepCount) :=
  Function.iterate_succ_apply' integerLorentzBoostFirstSecondPlane stepCount initialVector

private theorem integerLorentzBoostOrbit_preserves_evenLorentzianLattice
    (initialVector : Fin 4 → ℤ) (hLattice : inEvenLorentzianLattice initialVector)
    (stepCount : ℕ) :
    inEvenLorentzianLattice (integerLorentzBoostOrbit initialVector stepCount) := by
  induction stepCount with
  | zero => exact hLattice
  | succ previous hInductive =>
    rw [integerLorentzBoostOrbit_step]
    exact (integerLorentzBoostFirstSecondPlane_preserves_evenLorentzianLattice _).mpr hInductive

private theorem integerLorentzBoostOrbit_preserves_minkowskiQuadraticForm
    (initialVector : Fin 4 → ℤ) (stepCount : ℕ) :
    minkowskiQuadraticForm (integerLorentzBoostOrbit initialVector stepCount) =
    minkowskiQuadraticForm initialVector := by
  induction stepCount with
  | zero => rfl
  | succ previous hInductive =>
    rw [integerLorentzBoostOrbit_step,
      integerLorentzBoostFirstSecondPlane_preserves_minkowskiQuadraticForm, hInductive]

private theorem integerLorentzBoostOrbit_time_recurrence
    (initialVector : Fin 4 → ℤ) (stepCount : ℕ) :
    integerLorentzBoostOrbit initialVector (stepCount + 2) 0 =
    6 * integerLorentzBoostOrbit initialVector (stepCount + 1) 0 -
      integerLorentzBoostOrbit initialVector stepCount 0 := by
  rw [integerLorentzBoostOrbit_step initialVector (stepCount + 1),
    integerLorentzBoostOrbit_step initialVector stepCount]
  exact integerLorentzBoostFirstSecondPlane_double_time_recurrence _

private theorem integerLorentzBoostOrbit_firstSecondSum_recurrence
    (initialVector : Fin 4 → ℤ) (stepCount : ℕ) :
    integerLorentzBoostOrbit initialVector (stepCount + 2) 1 +
      integerLorentzBoostOrbit initialVector (stepCount + 2) 2 =
    6 * (integerLorentzBoostOrbit initialVector (stepCount + 1) 1 +
      integerLorentzBoostOrbit initialVector (stepCount + 1) 2) -
      (integerLorentzBoostOrbit initialVector stepCount 1 +
        integerLorentzBoostOrbit initialVector stepCount 2) := by
  rw [integerLorentzBoostOrbit_step initialVector (stepCount + 1),
    integerLorentzBoostOrbit_step initialVector stepCount]
  exact integerLorentzBoostFirstSecondPlane_double_firstSecondSum_recurrence _

private theorem integerLorentzBoostOrbit_positive_cone_invariants
    (initialVector : Fin 4 → ℤ) (hTimePositive : 0 < initialVector 0)
    (hSpatialSumNonnegative : 0 ≤ initialVector 1 + initialVector 2) (stepCount : ℕ) :
    0 < integerLorentzBoostOrbit initialVector stepCount 0 ∧
    0 ≤ integerLorentzBoostOrbit initialVector stepCount 1 +
      integerLorentzBoostOrbit initialVector stepCount 2 := by
  induction stepCount with
  | zero => exact ⟨hTimePositive, hSpatialSumNonnegative⟩
  | succ previous hInductive =>
    rw [integerLorentzBoostOrbit_step]
    unfold integerLorentzBoostFirstSecondPlane
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    omega

private theorem integerLorentzBoostOrbit_positive_cone_step_growth
    (initialVector : Fin 4 → ℤ) (hTimePositive : 0 < initialVector 0)
    (hSpatialSumNonnegative : 0 ≤ initialVector 1 + initialVector 2) (stepCount : ℕ) :
    3 * integerLorentzBoostOrbit initialVector stepCount 0 ≤
      integerLorentzBoostOrbit initialVector (stepCount + 1) 0 ∧
    integerLorentzBoostOrbit initialVector stepCount 0 <
      integerLorentzBoostOrbit initialVector (stepCount + 1) 0 := by
  have hInvariants :=
    integerLorentzBoostOrbit_positive_cone_invariants initialVector hTimePositive
      hSpatialSumNonnegative stepCount
  rw [integerLorentzBoostOrbit_step]
  unfold integerLorentzBoostFirstSecondPlane
  simp only [Matrix.cons_val_zero]
  omega

private theorem integerLorentzBoostOrbit_strictly_increasing_time
    (initialVector : Fin 4 → ℤ) (hTimePositive : 0 < initialVector 0)
    (hSpatialSumNonnegative : 0 ≤ initialVector 1 + initialVector 2) :
    StrictMono (fun stepCount : ℕ => integerLorentzBoostOrbit initialVector stepCount 0) :=
  strictMono_nat_of_lt_succ fun stepCount =>
    (integerLorentzBoostOrbit_positive_cone_step_growth initialVector hTimePositive
      hSpatialSumNonnegative stepCount).2

private theorem integerLorentzBoostOrbit_injective_of_positive_cone
    (initialVector : Fin 4 → ℤ) (hTimePositive : 0 < initialVector 0)
    (hSpatialSumNonnegative : 0 ≤ initialVector 1 + initialVector 2) :
    Function.Injective (integerLorentzBoostOrbit initialVector) := by
  intro first second hEqual
  have hTimeEqual :
      integerLorentzBoostOrbit initialVector first 0 =
      integerLorentzBoostOrbit initialVector second 0 :=
    congrArg (fun vector => vector 0) hEqual
  exact (integerLorentzBoostOrbit_strictly_increasing_time initialVector hTimePositive
    hSpatialSumNonnegative).injective hTimeEqual

private theorem evenLorentzianHyperboloidShell_infinite_of_positive_cone
    (initialVector : Fin 4 → ℤ) (intervalValue : ℤ)
    (hLattice : inEvenLorentzianLattice initialVector)
    (hInterval : minkowskiQuadraticForm initialVector = intervalValue)
    (hTimePositive : 0 < initialVector 0)
    (hSpatialSumNonnegative : 0 ≤ initialVector 1 + initialVector 2) :
    (evenLorentzianHyperboloidShell intervalValue).Infinite := by
  have hRangeInfinite : (Set.range (integerLorentzBoostOrbit initialVector)).Infinite :=
    Set.infinite_range_of_injective
      (integerLorentzBoostOrbit_injective_of_positive_cone initialVector hTimePositive
        hSpatialSumNonnegative)
  refine hRangeInfinite.mono ?_
  rintro _ ⟨stepCount, rfl⟩
  refine ⟨integerLorentzBoostOrbit_preserves_evenLorentzianLattice initialVector hLattice stepCount,
    ?_, (integerLorentzBoostOrbit_positive_cone_invariants initialVector hTimePositive
      hSpatialSumNonnegative stepCount).1⟩
  rw [integerLorentzBoostOrbit_preserves_minkowskiQuadraticForm, hInterval]

private theorem finite_subset_not_boost_closed_of_future_causal
    (initialVector : Fin 4 → ℤ) (stencil : Finset (Fin 4 → ℤ))
    (hTimePositive : 0 < initialVector 0)
    (hCausal : 0 ≤ minkowskiQuadraticForm initialVector)
    (hMember : initialVector ∈ stencil) :
    ¬ (∀ element ∈ stencil, integerLorentzBoostFirstSecondPlane element ∈ stencil) := by
  intro hClosed
  set causalSubset : Finset (Fin 4 → ℤ) :=
    stencil.filter fun element => 0 < element 0 ∧ 0 ≤ minkowskiQuadraticForm element
  have hSeedInCausal : initialVector ∈ causalSubset :=
    Finset.mem_filter.mpr ⟨hMember, hTimePositive, hCausal⟩
  have hNonempty : causalSubset.Nonempty := ⟨initialVector, hSeedInCausal⟩
  have hImageSubset :
      causalSubset.image integerLorentzBoostFirstSecondPlane ⊆ causalSubset := by
    intro target hTarget
    rcases Finset.mem_image.mp hTarget with ⟨source, hSource, rfl⟩
    rcases Finset.mem_filter.mp hSource with ⟨hSourceStencil, hSourceTime, hSourceCausal⟩
    refine Finset.mem_filter.mpr ⟨hClosed source hSourceStencil,
      integerLorentzBoostFirstSecondPlane_preserves_future_causal_cone source hSourceTime
        hSourceCausal, ?_⟩
    rw [integerLorentzBoostFirstSecondPlane_preserves_minkowskiQuadraticForm]
    exact hSourceCausal
  have hImageEqual :
      causalSubset.image integerLorentzBoostFirstSecondPlane = causalSubset := by
    apply Finset.eq_of_subset_of_card_le hImageSubset
    rw [Finset.card_image_of_injective causalSubset integerLorentzBoostFirstSecondPlane_injective]
  obtain ⟨maximumElement, hMaxMember, hMaxBound⟩ :=
    Finset.exists_max_image causalSubset (fun element => element 0) hNonempty
  have hMaxInImage : maximumElement ∈ causalSubset.image integerLorentzBoostFirstSecondPlane := by
    rw [hImageEqual]
    exact hMaxMember
  rcases Finset.mem_image.mp hMaxInImage with ⟨previousElement, hPreviousMember, hPreviousBoost⟩
  have hNextMember : integerLorentzBoostFirstSecondPlane maximumElement ∈ causalSubset :=
    hImageSubset (Finset.mem_image_of_mem integerLorentzBoostFirstSecondPlane hMaxMember)
  have hRecurrence :
      integerLorentzBoostFirstSecondPlane maximumElement 0 =
      6 * maximumElement 0 - previousElement 0 := by
    rw [← hPreviousBoost]
    exact integerLorentzBoostFirstSecondPlane_double_time_recurrence previousElement
  have hNextLeMax : integerLorentzBoostFirstSecondPlane maximumElement 0 ≤ maximumElement 0 :=
    hMaxBound _ hNextMember
  have hPreviousLeMax : previousElement 0 ≤ maximumElement 0 :=
    hMaxBound _ hPreviousMember
  have hMaxTimePositive : 0 < maximumElement 0 :=
    (Finset.mem_filter.mp hMaxMember).2.1
  omega

/--
Scope: Formalizes the exact `D_{3, 1}` integer Lorentz boost action, hyperboloid-orbit growth,
infinite shell cardinality, and finite-degree local QCA no-go theorem:
1. `Λ_{xy}` maps `D_{3, 1}` onto `D_{3, 1}` (`inEvenLorentzianLattice (Λ_{xy} v) ↔ inEvenLorentzianLattice v`),
   preserves `Q(v) = v₀² - v₁² - v₂² - v₃²` identically for all `v : Fin 4 → ℤ`, is invertible
   over `ℤ` with explicit inverse `Λ_{xy}⁻¹`, preserves `v₁ - v₂` and `v₃`, and preserves the
   future causal cone `{v | 0 < v₀ ∧ 0 ≤ Q(v)}`.
2. Along every iterated orbit `orbit_n = Λ_{xy}^[n](v)`, the exact linear recurrences
   `t_{n+2} = 6 t_{n+1} - t_n` and `(x + y)_{n+2} = 6 (x + y)_{n+1} - (x + y)_n` hold for all
   `n : ℕ`. Whenever `0 < v₀` and `0 ≤ v₁ + v₂`, every step obeys `3 t_n ≤ t_{n+1}` and
   `t_n < t_{n+1}`, making `n ↦ (orbit_n) 0` strictly increasing and `n ↦ orbit_n` injective.
3. Proves via `Set.Infinite` that the null shell `s = 0` (witnessed by `(1, 1, 0, 0)`), the
   timelike shell `s = 2` (witnessed by `(2, 1, 1, 0)`), and the timelike shell `s = 4` (witnessed
   by `(2, 0, 0, 0)`) in `D_{3, 1}` are all infinite, and more generally every nonempty future-causal
   `D_{3, 1}` shell is infinite.
4. Finite-degree local QCA no-go corollary: no finite subset `S : Finset (Fin 4 → ℤ)` containing
   any future-causal integer vector (`0 < v₀ ∧ 0 ≤ Q(v)`), in particular any of `(1, 1, 0, 0)`,
   `(2, 1, 1, 0)`, or `(2, 0, 0, 0)`, can be closed under `Λ_{xy}`. Consequently, any
   finite-degree local causal-link stencil on `D_{3, 1}` strictly breaks `O⁺(3, 1; ℤ)` boost
   invariance.

Does not prove: Asymptotic `N(s, 1 ≤ t ≤ T) ~ C_s T²` lattice-point counting formulas up to `T = 64`,
numerical hyperboloid-sum convergence rates, or 1-loop QED Pauli-Villars / Brillouin-zone
electron-photon speed-splitting integrals.
-/
theorem thm_d31_integer_lorentz_boost_infinite_hyperboloid_orbit :
    -- (1) Exact D_{3, 1} preservation, Q(v) invariance, invertibility, and future-cone preservation
    ((∀ vector : Fin 4 → ℤ,
        (inEvenLorentzianLattice (integerLorentzBoostFirstSecondPlane vector) ↔
          inEvenLorentzianLattice vector) ∧
        minkowskiQuadraticForm (integerLorentzBoostFirstSecondPlane vector) =
          minkowskiQuadraticForm vector ∧
        integerLorentzBoostFirstSecondPlaneInverse (integerLorentzBoostFirstSecondPlane vector) =
          vector ∧
        integerLorentzBoostFirstSecondPlane (integerLorentzBoostFirstSecondPlaneInverse vector) =
          vector ∧
        integerLorentzBoostFirstSecondPlane vector 1 - integerLorentzBoostFirstSecondPlane vector 2 =
          vector 1 - vector 2 ∧
        integerLorentzBoostFirstSecondPlane vector 3 = vector 3) ∧
     (∀ vector : Fin 4 → ℤ, 0 < vector 0 → 0 ≤ minkowskiQuadraticForm vector →
        0 < integerLorentzBoostFirstSecondPlane vector 0)) ∧
    -- (2) Exact linear recurrence and strict exponential time growth on iterated orbits
    ((∀ (initialVector : Fin 4 → ℤ) (stepCount : ℕ),
        integerLorentzBoostOrbit initialVector (stepCount + 2) 0 =
          6 * integerLorentzBoostOrbit initialVector (stepCount + 1) 0 -
            integerLorentzBoostOrbit initialVector stepCount 0 ∧
        integerLorentzBoostOrbit initialVector (stepCount + 2) 1 +
          integerLorentzBoostOrbit initialVector (stepCount + 2) 2 =
          6 * (integerLorentzBoostOrbit initialVector (stepCount + 1) 1 +
            integerLorentzBoostOrbit initialVector (stepCount + 1) 2) -
          (integerLorentzBoostOrbit initialVector stepCount 1 +
            integerLorentzBoostOrbit initialVector stepCount 2)) ∧
     (∀ initialVector : Fin 4 → ℤ,
        0 < initialVector 0 → 0 ≤ initialVector 1 + initialVector 2 →
        StrictMono (fun stepCount : ℕ => integerLorentzBoostOrbit initialVector stepCount 0) ∧
        (∀ stepCount : ℕ,
          3 * integerLorentzBoostOrbit initialVector stepCount 0 ≤
            integerLorentzBoostOrbit initialVector (stepCount + 1) 0 ∧
          integerLorentzBoostOrbit initialVector stepCount 0 <
            integerLorentzBoostOrbit initialVector (stepCount + 1) 0))) ∧
    -- (3) Exact Set.Infinite hyperboloid shells (null s = 0, timelike s = 2, timelike s = 4, and general)
    ((seedNullShellVector ∈ evenLorentzianHyperboloidShell 0 ∧
      seedTimelikeIntervalTwoVector ∈ evenLorentzianHyperboloidShell 2 ∧
      seedTimelikeIntervalFourVector ∈ evenLorentzianHyperboloidShell 4) ∧
     (evenLorentzianHyperboloidShell 0).Infinite ∧
     (evenLorentzianHyperboloidShell 2).Infinite ∧
     (evenLorentzianHyperboloidShell 4).Infinite ∧
     (∀ (intervalValue : ℤ), 0 ≤ intervalValue →
        (evenLorentzianHyperboloidShell intervalValue).Nonempty →
        (evenLorentzianHyperboloidShell intervalValue).Infinite)) ∧
    -- (4) Finite-degree local QCA no-go corollary
    ((∀ (initialVector : Fin 4 → ℤ) (stencil : Finset (Fin 4 → ℤ)),
        0 < initialVector 0 → 0 ≤ minkowskiQuadraticForm initialVector →
        initialVector ∈ stencil →
        ¬ (∀ element ∈ stencil, integerLorentzBoostFirstSecondPlane element ∈ stencil)) ∧
     (∀ (stencil : Finset (Fin 4 → ℤ)),
        (seedNullShellVector ∈ stencil ∨
         seedTimelikeIntervalTwoVector ∈ stencil ∨
         seedTimelikeIntervalFourVector ∈ stencil) →
        ¬ (∀ element ∈ stencil, integerLorentzBoostFirstSecondPlane element ∈ stencil))) := by
  have hNullMem : seedNullShellVector ∈ evenLorentzianHyperboloidShell 0 := by
    refine ⟨⟨1, ?_⟩, ?_, ?_⟩ <;>
      simp [seedNullShellVector, minkowskiQuadraticForm]
  have hTwoMem : seedTimelikeIntervalTwoVector ∈ evenLorentzianHyperboloidShell 2 := by
    refine ⟨⟨2, ?_⟩, ?_, ?_⟩ <;>
      simp [seedTimelikeIntervalTwoVector, minkowskiQuadraticForm]
  have hFourMem : seedTimelikeIntervalFourVector ∈ evenLorentzianHyperboloidShell 4 := by
    refine ⟨⟨1, ?_⟩, ?_, ?_⟩ <;>
      simp [seedTimelikeIntervalFourVector, minkowskiQuadraticForm]
  have hNullInf : (evenLorentzianHyperboloidShell 0).Infinite :=
    evenLorentzianHyperboloidShell_infinite_of_positive_cone seedNullShellVector 0
      hNullMem.1 hNullMem.2.1 (by simp [seedNullShellVector]) (by simp [seedNullShellVector])
  have hTwoInf : (evenLorentzianHyperboloidShell 2).Infinite :=
    evenLorentzianHyperboloidShell_infinite_of_positive_cone seedTimelikeIntervalTwoVector 2
      hTwoMem.1 hTwoMem.2.1 (by simp [seedTimelikeIntervalTwoVector])
      (by simp [seedTimelikeIntervalTwoVector])
  have hFourInf : (evenLorentzianHyperboloidShell 4).Infinite :=
    evenLorentzianHyperboloidShell_infinite_of_positive_cone seedTimelikeIntervalFourVector 4
      hFourMem.1 hFourMem.2.1 (by simp [seedTimelikeIntervalFourVector])
      (by simp [seedTimelikeIntervalFourVector])
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨fun vector =>
      ⟨integerLorentzBoostFirstSecondPlane_preserves_evenLorentzianLattice vector,
       integerLorentzBoostFirstSecondPlane_preserves_minkowskiQuadraticForm vector,
       integerLorentzBoostFirstSecondPlane_left_inverse vector,
       integerLorentzBoostFirstSecondPlane_right_inverse vector,
       integerLorentzBoostFirstSecondPlane_firstSecondDifference_invariant vector,
       integerLorentzBoostFirstSecondPlane_thirdCoordinate_invariant vector⟩,
      integerLorentzBoostFirstSecondPlane_preserves_future_causal_cone⟩
  · refine ⟨fun initialVector stepCount =>
      ⟨integerLorentzBoostOrbit_time_recurrence initialVector stepCount,
       integerLorentzBoostOrbit_firstSecondSum_recurrence initialVector stepCount⟩,
      fun initialVector hTimePos hSumNonneg =>
      ⟨integerLorentzBoostOrbit_strictly_increasing_time initialVector hTimePos hSumNonneg,
       integerLorentzBoostOrbit_positive_cone_step_growth initialVector hTimePos hSumNonneg⟩⟩
  · refine ⟨⟨hNullMem, hTwoMem, hFourMem⟩, hNullInf, hTwoInf, hFourInf, ?_⟩
    intro intervalValue hIntervalNonneg ⟨seedVector, hSeedLattice, hSeedInterval, hSeedTime⟩ hFinite
    let shellFinset : Finset (Fin 4 → ℤ) := hFinite.toFinset
    have hSeedInFinset : seedVector ∈ shellFinset :=
      hFinite.mem_toFinset.mpr ⟨hSeedLattice, hSeedInterval, hSeedTime⟩
    have hSeedCausal : 0 ≤ minkowskiQuadraticForm seedVector := by omega
    apply finite_subset_not_boost_closed_of_future_causal seedVector shellFinset
      hSeedTime hSeedCausal hSeedInFinset
    intro element hElement
    rcases hFinite.mem_toFinset.mp hElement with ⟨hElemLattice, hElemInterval, hElemTime⟩
    refine hFinite.mem_toFinset.mpr ⟨?_, ?_, ?_⟩
    · exact (integerLorentzBoostFirstSecondPlane_preserves_evenLorentzianLattice element).mpr
        hElemLattice
    · rw [integerLorentzBoostFirstSecondPlane_preserves_minkowskiQuadraticForm]
      exact hElemInterval
    · exact integerLorentzBoostFirstSecondPlane_preserves_future_causal_cone element
        hElemTime (by omega)
  · refine ⟨finite_subset_not_boost_closed_of_future_causal, ?_⟩
    intro stencil hSeedDisj
    rcases hSeedDisj with hNull | hTwo | hFour
    · exact finite_subset_not_boost_closed_of_future_causal seedNullShellVector stencil
        hNullMem.2.2 (by rw [hNullMem.2.1]) hNull
    · exact finite_subset_not_boost_closed_of_future_causal seedTimelikeIntervalTwoVector stencil
        hTwoMem.2.2 (by rw [hTwoMem.2.1]; norm_num) hTwo
    · exact finite_subset_not_boost_closed_of_future_causal seedTimelikeIntervalFourVector stencil
        hFourMem.2.2 (by rw [hFourMem.2.1]; norm_num) hFour

/-! ## Section 3: Exact `SU(2)` Negative-Adjoint Weak-Coupling Effective Action and Classical Stability Boundary -/

/-- Normalized `SU(2)` fundamental character `χ_F(x) = (1/2) Tr_F(U_p) = x` on `x ∈ [-1, 1]`. -/
def specialUnitaryTwoFundamentalCharacter (traceHalf : ℝ) : ℝ :=
  traceHalf

/-- Normalized `SU(2)` adjoint character `χ_A(x) = (1/3) Tr_A(U_p) = (4 x² - 1) / 3`. -/
def specialUnitaryTwoAdjointCharacter (traceHalf : ℝ) : ℝ :=
  (4 * traceHalf ^ 2 - 1) / 3

/-- Single-plaquette `SU(2)` fundamental-adjoint Wilson action
    `S_p(β_F, β_A; x) = β_F (1 - χ_F(x)) + β_A (1 - χ_A(x))`. -/
def specialUnitaryTwoFundamentalAdjointAction
    (betaFundamental betaAdjoint traceHalf : ℝ) : ℝ :=
  betaFundamental * (1 - specialUnitaryTwoFundamentalCharacter traceHalf) +
  betaAdjoint * (1 - specialUnitaryTwoAdjointCharacter traceHalf)

/-- Effective weak-coupling continuum coefficient `β_eff = β_F + (8 / 3) β_A` governing the
    linearized small-fluctuation stiffness around the classical identity vacuum `x = 1`. -/
def specialUnitaryTwoEffectiveWeakCoupling (betaFundamental betaAdjoint : ℝ) : ℝ :=
  betaFundamental + (8 / 3 : ℝ) * betaAdjoint

/-- Exact interior stationary point `x_* = -3 β_F / (8 β_A)` of `S_p(β_F, β_A; x)` in the
    classically unstable negative-adjoint regime `β_A < -(3 / 8) β_F`. -/
def specialUnitaryTwoClassicalInstabilityMinimum (betaFundamental betaAdjoint : ℝ) : ℝ :=
  -(3 * betaFundamental) / (8 * betaAdjoint)

private theorem specialUnitaryTwoFundamentalAdjointAction_taylor_expansion
    (betaFundamental betaAdjoint fluctuation : ℝ) :
    specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint (1 - fluctuation) =
    specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint * fluctuation -
      (4 / 3 : ℝ) * betaAdjoint * fluctuation ^ 2 := by
  unfold specialUnitaryTwoFundamentalAdjointAction specialUnitaryTwoFundamentalCharacter
    specialUnitaryTwoAdjointCharacter specialUnitaryTwoEffectiveWeakCoupling
  ring

private theorem specialUnitaryTwoFundamentalAdjointAction_derivative_at_identity
    (betaFundamental betaAdjoint : ℝ) :
    HasDerivAt
      (fun traceHalf => specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint traceHalf)
      (-specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint) 1 := by
  have hFun :
      (fun traceHalf : ℝ =>
        specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint traceHalf) =
      (fun traceHalf : ℝ =>
        (-(4 / 3 : ℝ) * betaAdjoint) * traceHalf ^ 2 +
        (-betaFundamental) * id traceHalf +
        (betaFundamental + (4 / 3 : ℝ) * betaAdjoint)) := by
    funext traceHalf
    unfold specialUnitaryTwoFundamentalAdjointAction specialUnitaryTwoFundamentalCharacter
      specialUnitaryTwoAdjointCharacter
    simp only [id_eq]
    ring
  rw [hFun]
  have hQuad := (hasDerivAt_pow 2 (1 : ℝ)).const_mul (-(4 / 3 : ℝ) * betaAdjoint)
  have hLin := (hasDerivAt_id (1 : ℝ)).const_mul (-betaFundamental)
  have hConst := hasDerivAt_const (1 : ℝ) (betaFundamental + (4 / 3 : ℝ) * betaAdjoint)
  convert (hQuad.add hLin).add hConst using 1
  unfold specialUnitaryTwoEffectiveWeakCoupling
  norm_num
  ring

private theorem specialUnitaryTwoEffectiveWeakCoupling_sign_characterization
    (betaFundamental betaAdjoint : ℝ) :
    (specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint = 0 ↔
      3 * betaFundamental + 8 * betaAdjoint = 0) ∧
    (specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint = 0 ↔
      betaAdjoint = -(3 / 8 : ℝ) * betaFundamental) ∧
    (0 < specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint ↔
      -(3 / 8 : ℝ) * betaFundamental < betaAdjoint) ∧
    (specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint < 0 ↔
      betaAdjoint < -(3 / 8 : ℝ) * betaFundamental) := by
  unfold specialUnitaryTwoEffectiveWeakCoupling
  refine ⟨?_, ?_, ?_, ?_⟩ <;> constructor <;> intro h <;> linarith

private theorem specialUnitaryTwoFundamentalAdjointAction_identity_global_minimum_in_stable_regime
    (betaFundamental betaAdjoint traceHalf : ℝ)
    (hFundamentalPos : 0 < betaFundamental)
    (hStable : -(3 / 8 : ℝ) * betaFundamental ≤ betaAdjoint)
    (hLowerBound : -1 ≤ traceHalf) (hStrictUpper : traceHalf < 1) :
    specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint 1 <
    specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint traceHalf := by
  have hAtOne :
      specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint 1 = 0 := by
    unfold specialUnitaryTwoFundamentalAdjointAction specialUnitaryTwoFundamentalCharacter
      specialUnitaryTwoAdjointCharacter
    ring
  rw [hAtOne]
  by_cases hAdjointNonpos : betaAdjoint ≤ 0
  · set fluctuation := 1 - traceHalf
    have hFluctPos : 0 < fluctuation := by linarith
    have hTraceEq : traceHalf = 1 - fluctuation := by ring
    rw [hTraceEq, specialUnitaryTwoFundamentalAdjointAction_taylor_expansion]
    have hEffNonneg :
        0 ≤ specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint := by
      unfold specialUnitaryTwoEffectiveWeakCoupling
      linarith
    by_cases hAdjointZero : betaAdjoint = 0
    · rw [hAdjointZero]
      have hEffPos :
          0 < specialUnitaryTwoEffectiveWeakCoupling betaFundamental 0 := by
        unfold specialUnitaryTwoEffectiveWeakCoupling
        linarith
      nlinarith
    · have hAdjointNeg : betaAdjoint < 0 := lt_of_le_of_ne hAdjointNonpos hAdjointZero
      nlinarith [sq_pos_of_pos hFluctPos]
  · have hAdjointPos : 0 < betaAdjoint := lt_of_not_ge hAdjointNonpos
    have hFactor :
        specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint traceHalf =
        (1 - traceHalf) * (betaFundamental + (4 / 3 : ℝ) * betaAdjoint * (1 + traceHalf)) := by
      unfold specialUnitaryTwoFundamentalAdjointAction specialUnitaryTwoFundamentalCharacter
        specialUnitaryTwoAdjointCharacter
      ring
    rw [hFactor]
    have hOneMinusPos : 0 < 1 - traceHalf := by linarith
    have hBracketPos : 0 < betaFundamental + (4 / 3 : ℝ) * betaAdjoint * (1 + traceHalf) := by
      nlinarith
    exact mul_pos hOneMinusPos hBracketPos

private theorem specialUnitaryTwoFundamentalAdjointAction_interior_global_minimum_in_unstable_regime
    (betaFundamental betaAdjoint : ℝ)
    (hFundamentalNonneg : 0 ≤ betaFundamental)
    (hUnstable : betaAdjoint < -(3 / 8 : ℝ) * betaFundamental) :
    let minimumTrace := specialUnitaryTwoClassicalInstabilityMinimum betaFundamental betaAdjoint
    betaAdjoint < 0 ∧
    0 ≤ minimumTrace ∧ minimumTrace < 1 ∧
    specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint minimumTrace =
      3 * (specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint) ^ 2 /
        (16 * betaAdjoint) ∧
    specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint minimumTrace <
      specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint 1 ∧
    (∀ traceHalf : ℝ,
      specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint traceHalf =
      specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint minimumTrace +
        (-(4 / 3 : ℝ) * betaAdjoint) * (traceHalf - minimumTrace) ^ 2) := by
  intro minimumTrace
  have hAdjointNeg : betaAdjoint < 0 := by linarith
  have hAdjointNeZero : betaAdjoint ≠ 0 := ne_of_lt hAdjointNeg
  have hEightAdjointNeg : 8 * betaAdjoint < 0 := by linarith
  have hMinNonneg : 0 ≤ minimumTrace := by
    change 0 ≤ -(3 * betaFundamental) / (8 * betaAdjoint)
    exact div_nonneg_of_nonpos (by linarith) (le_of_lt hEightAdjointNeg)
  have hMinLtOne : minimumTrace < 1 := by
    change -(3 * betaFundamental) / (8 * betaAdjoint) < 1
    rw [div_lt_one_of_neg hEightAdjointNeg]
    linarith
  have hValueAtMin :
      specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint minimumTrace =
      3 * (specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint) ^ 2 /
        (16 * betaAdjoint) := by
    change specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint
        (-(3 * betaFundamental) / (8 * betaAdjoint)) =
      3 * (specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint) ^ 2 /
        (16 * betaAdjoint)
    unfold specialUnitaryTwoFundamentalAdjointAction specialUnitaryTwoFundamentalCharacter
      specialUnitaryTwoAdjointCharacter specialUnitaryTwoEffectiveWeakCoupling
    field_simp [hAdjointNeZero]
    ring
  have hAtOne :
      specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint 1 = 0 := by
    unfold specialUnitaryTwoFundamentalAdjointAction specialUnitaryTwoFundamentalCharacter
      specialUnitaryTwoAdjointCharacter
    ring
  have hEffNeg : specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint < 0 := by
    unfold specialUnitaryTwoEffectiveWeakCoupling
    linarith
  have hStrictlyLower :
      specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint minimumTrace <
      specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint 1 := by
    rw [hValueAtMin, hAtOne]
    have hNumPos : 0 < 3 * (specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint) ^ 2 := by
      nlinarith
    exact div_neg_of_pos_of_neg hNumPos (by linarith)
  have hCompletedSquare :
      ∀ traceHalf : ℝ,
        specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint traceHalf =
        specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint minimumTrace +
          (-(4 / 3 : ℝ) * betaAdjoint) * (traceHalf - minimumTrace) ^ 2 := by
    intro traceHalf
    change specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint traceHalf =
      specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint
        (-(3 * betaFundamental) / (8 * betaAdjoint)) +
      (-(4 / 3 : ℝ) * betaAdjoint) * (traceHalf - -(3 * betaFundamental) / (8 * betaAdjoint)) ^ 2
    unfold specialUnitaryTwoFundamentalAdjointAction specialUnitaryTwoFundamentalCharacter
      specialUnitaryTwoAdjointCharacter
    field_simp [hAdjointNeZero]
    ring
  exact ⟨hAdjointNeg, hMinNonneg, hMinLtOne, hValueAtMin, hStrictlyLower, hCompletedSquare⟩

/--
Scope: Formalizes the exact `SU(2)` fundamental-adjoint weak-coupling coefficient
`β_eff = β_F + (8 / 3) β_A` and the exact classical vacuum stability boundary in the
`(β_F, β_A)` plane:
1. Exact `ℤ_2` center-flip symmetry (`χ_A(-x) = χ_A(x)`, `χ_F(-x) = -χ_F(x)`), exact action
   normalization `S_p(β_F, β_A; 1) = 0`, exact polynomial Taylor expansion around the identity
   plaquette `S_p(β_F, β_A; 1 - δ) = β_eff δ - (4 / 3) β_A δ²`, and exact derivative
   `S_p'(1) = -β_eff`.
2. Exact characterization of the classical stability wall: `β_eff = 0 ↔ 3 β_F + 8 β_A = 0`
   (`↔ β_A = -(3 / 8) β_F`), `β_eff > 0 ↔ -(3 / 8) β_F < β_A`, and `β_eff < 0 ↔ β_A < -(3 / 8) β_F`.
3. Variational dichotomy on `x = (1 / 2) Tr_F(U_p) ∈ [-1, 1]`:
   - In the classically stable regime (`β_F > 0`, `β_A ≥ -(3 / 8) β_F`), `x = 1` is the unique
     global minimum of `S_p` on `[-1, 1]`.
   - Beyond the classical instability wall (`β_F ≥ 0`, `β_A < -(3 / 8) β_F`), `x = 1` becomes
     unstable and the unique global minimum on `[-1, 1]` shifts continuously to the interior
     point `x_* = -3 β_F / (8 β_A) ∈ [0, 1)` with strictly negative action
     `S_p(x_*) = 3 β_eff² / (16 β_A) < 0`.
4. Exact benchmark wall coordinates matching the deep negative-adjoint `SU(2)` scans:
   at `β_A = -2`, the classical boundary sits at `β_F = 16 / 3` (`β_eff = 0`, negative for
   `β_F < 16 / 3`), and at `β_A = -12 / 5` (`-2.4`), the boundary sits at `β_F = 32 / 5` (`6.4`,
   negative for `β_F < 32 / 5`).

Does not prove: Non-perturbative thermal fluctuation shifts of the first-order phase transition on
finite `{3, 3, 3, 4, 3}` quotients (`Q_2`, `V_4`), ergodic Metropolis autocorrelation times, or
existence of a second-order critical endpoint in 5D `SU(2)` lattice gauge theory.
-/
theorem thm_five_d_negative_adjoint_classical_stability_boundary :
    -- (1) Exact Z_2 center symmetry, Taylor expansion, and derivative at the identity plaquette
    ((∀ traceHalf : ℝ,
        specialUnitaryTwoFundamentalCharacter (-traceHalf) =
          -specialUnitaryTwoFundamentalCharacter traceHalf ∧
        specialUnitaryTwoAdjointCharacter (-traceHalf) =
          specialUnitaryTwoAdjointCharacter traceHalf) ∧
     (∀ betaFundamental betaAdjoint : ℝ,
        specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint 1 = 0 ∧
        (∀ fluctuation : ℝ,
          specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint (1 - fluctuation) =
          specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint * fluctuation -
            (4 / 3 : ℝ) * betaAdjoint * fluctuation ^ 2) ∧
        HasDerivAt
          (fun traceHalf =>
            specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint traceHalf)
          (-specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint) 1)) ∧
    -- (2) Exact vanishing along 3 beta_F + 8 beta_A = 0 and sign characterization
    (∀ betaFundamental betaAdjoint : ℝ,
      (specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint = 0 ↔
        3 * betaFundamental + 8 * betaAdjoint = 0) ∧
      (specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint = 0 ↔
        betaAdjoint = -(3 / 8 : ℝ) * betaFundamental) ∧
      (0 < specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint ↔
        -(3 / 8 : ℝ) * betaFundamental < betaAdjoint) ∧
      (specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint < 0 ↔
        betaAdjoint < -(3 / 8 : ℝ) * betaFundamental)) ∧
    -- (3) Exact classical variational stability vs interior instability bifurcation
    ((∀ betaFundamental betaAdjoint traceHalf : ℝ,
        0 < betaFundamental → -(3 / 8 : ℝ) * betaFundamental ≤ betaAdjoint →
        -1 ≤ traceHalf → traceHalf < 1 →
        specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint 1 <
        specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint traceHalf) ∧
     (∀ betaFundamental betaAdjoint : ℝ,
        0 ≤ betaFundamental → betaAdjoint < -(3 / 8 : ℝ) * betaFundamental →
        let minimumTrace := specialUnitaryTwoClassicalInstabilityMinimum betaFundamental betaAdjoint
        betaAdjoint < 0 ∧
        0 ≤ minimumTrace ∧ minimumTrace < 1 ∧
        specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint minimumTrace =
          3 * (specialUnitaryTwoEffectiveWeakCoupling betaFundamental betaAdjoint) ^ 2 /
            (16 * betaAdjoint) ∧
        specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint minimumTrace <
          specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint 1 ∧
        (∀ traceHalf : ℝ,
          specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint traceHalf =
          specialUnitaryTwoFundamentalAdjointAction betaFundamental betaAdjoint minimumTrace +
            (-(4 / 3 : ℝ) * betaAdjoint) * (traceHalf - minimumTrace) ^ 2))) ∧
    -- (4) Exact negative-adjoint benchmark boundary points at beta_A = -2 and beta_A = -12/5
    (specialUnitaryTwoEffectiveWeakCoupling (16 / 3 : ℝ) (-2 : ℝ) = 0 ∧
     specialUnitaryTwoEffectiveWeakCoupling (5 : ℝ) (-2 : ℝ) < 0 ∧
     specialUnitaryTwoEffectiveWeakCoupling (32 / 5 : ℝ) (-(12 / 5 : ℝ)) = 0 ∧
     specialUnitaryTwoEffectiveWeakCoupling (6 : ℝ) (-(12 / 5 : ℝ)) < 0) := by
  refine ⟨?_, specialUnitaryTwoEffectiveWeakCoupling_sign_characterization, ?_, ?_⟩
  · refine ⟨?_, ?_⟩
    · intro traceHalf
      unfold specialUnitaryTwoFundamentalCharacter specialUnitaryTwoAdjointCharacter
      constructor <;> ring
    · intro betaFundamental betaAdjoint
      refine ⟨?_, specialUnitaryTwoFundamentalAdjointAction_taylor_expansion betaFundamental
          betaAdjoint,
        specialUnitaryTwoFundamentalAdjointAction_derivative_at_identity betaFundamental
          betaAdjoint⟩
      unfold specialUnitaryTwoFundamentalAdjointAction specialUnitaryTwoFundamentalCharacter
        specialUnitaryTwoAdjointCharacter
      ring
  · exact ⟨specialUnitaryTwoFundamentalAdjointAction_identity_global_minimum_in_stable_regime,
      specialUnitaryTwoFundamentalAdjointAction_interior_global_minimum_in_unstable_regime⟩
  · unfold specialUnitaryTwoEffectiveWeakCoupling
    norm_num

end FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness
end Vibe

end
end
