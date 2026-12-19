module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Finset.Powerset
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Pi
public import Mathlib.Data.Set.Finite.Basic
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Dimension.Constructions
public import Mathlib.LinearAlgebra.Dimension.DivisionRing
public import Mathlib.LinearAlgebra.Dimension.Finrank
public import Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Data.Finset.Lattice.Fold
import Mathlib.Data.Set.Finite.Range
import Mathlib.LinearAlgebra.Dimension.RankNullity
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import Mathlib.Topology.Algebra.Field

/-!
# Five-Dimensional `{3, 3, 3, 4, 3}` Orthoplex Dual Incidence, Algebraic 5D Hodge Star, Orthoplex Cohomology, `D_{3, 1}` Non-Compactness, and Negative-Adjoint `SU(2)` Classical Stability

Scope: Four exact, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact `{3, 3, 3, 4, 3}` facet Gram-pairing combinatorics bridged directly to
    `Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding` (`gram6`, `baseCell5`, `orthoplexFacet32`,
    `coxeter33343Gen`, `evalWord6`, `wb5WordForFacet`), Part 2 dual link coordination, per-cell
    incidence, and Bianchi redundancy (`z_3 = 5`, `z_4 = 10`, `ρ_4 / ρ_3 = 3/2`, `V = 48, 96`)
    derived from Part 1 `Finset.card` counts, and exact `GL(6, ℤ)` facet reflections deriving
    `cosh(d_cell) = 3/2`, `cosh(d_diagonal) = 2`, and `cos(θ_3) = 3/5`, `cos(θ_4) = 1/5`,
(2) exact `W(B₅)` `10 × 10` bivector isotropy `M_{IJ} = (1/10) δ_{IJ}` on both `80` dual triangles
    and `160` dual octahedral 4-cycles, exact algebraic 5D Hodge-star continuum Yang-Mills matching
    `⋆_2^{vol} = 10 Vol_5 / (n_p A_p²)` and ratio `(3/2)(A_4/A_3)²`, exact rank-nullity and
    Euler-Poincaré identities, concrete 5-orthoplex `β₅` cohomology (`OrthoplexVertexIndex`,
    `D5EdgeIndex`, `b₁ = 0` on 80 triangles vs `b₁ = 21` on 10 equatorial 4-cycles), and the
    general `ℤ₂` / `{-1, +1}` odd-cycle flat-mode obstruction,
(3) exact `D_{3, 1}` and Minkowski form preservation under the integer `γ = 3` boost `Λ_{xy}`,
    linear recurrence `t_{n+2} = 6 t_{n+1} - t_n`, exponential lower bound `t_n ≥ 3^n t_0`,
    `Set.Infinite` on every nonempty future-causal `D_{3, 1}` shell (`0 ≤ s`), and the finite-degree
    local QCA no-go,
(4) exact single-plaquette classical-limit `SU(2)` fundamental-adjoint stability boundary
    `3 β_F + 8 β_A = 0`, global minimum `x = 1` vs unstable interior minimum `x_* = -3 β_F / (8 β_A)`
    with exact `Filter.Tendsto` wall limit `x_* → 1`, and benchmark coordinates at `β_A = -2, -12/5`.

Does not prove: Construction of the concrete periodic quotient 2-complexes `Q_2` (`48` cells) or
`V_4` (`96` cells) as finite group quotients of `Γ_{33343}` inside Lean (the formulas evaluated at
`cellCount = 48` and `cellCount = 96` follow algebraically from local cell-incidence ratios for any
closed connected quotient of that cell count), transcendental Klein-ball hyperbolic 5-volume
integration `Vol_5 = (7/12) ζ(3)` or Gauss-Bonnet hyperbolic areas `π - 3 arccos(3/5)` and
`2 π - 4 arccos(1/5)`, sparse modular `F_p` boundary-rank `b_1` computation on `Q_2` / `V_4`,
multi-plaquette coupled-link or thermal Haar-measure fluctuations beyond the single-plaquette
classical (`β → ∞`) variational limit, non-perturbative `SU(2)` or `SU(3)` lattice Monte Carlo
phase diagrams, susceptibility or Creutz-ratio hysteresis curves on `Q_2` / `V_4`, numerical
Brillouin-zone 1-loop electron-photon speed splitting `|c_e - c_γ|`, or continuum-limit existence
of 5D non-Abelian Yang-Mills theory (all periodic quotient enumeration, quadrature, modular
quotient cohomology, Monte Carlo, and 1-loop audits live in the companion deterministic TypeScript
laboratory).

Headline theorems:
1. `Vibe.FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness.thm_five_orthoplex_dual_incidence_and_octahedral_plaquettes`
2. `Vibe.FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness.thm_five_d_hodge_star_bivector_isotropy_and_orthoplex_cohomology`
3. `Vibe.FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness.thm_d31_integer_lorentz_boost_infinite_hyperboloid_orbit`
4. `Vibe.FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness.thm_five_d_negative_adjoint_classical_stability_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness

open scoped BigOperators Matrix
open Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding
  (gramV6 gram6 simpleRoot5 coxeter33343Gen evalWord6 baseCell5 baseFacet5 adjCell5
   spinorBitNat spinorBit spinorSigns orthoplexFacet32 bitFlip wb5WordForFacet
   D5EdgeIndex
   thm_fose_integer_gl6z_33343_golden_warp_and_index_one_3434_embedding
   thm_fose_five_orthoplex_32_facets_spin10_cl10_and_sin2_theta_w)

/-! ## Section 1: Five-Orthoplex Facet Gram-Pairing Combinatorics, Dual Coordination, Bianchi Algebra, and `GL(6, ℤ)` Reflection Geometry -/

/-- Exact `{3, 3, 3, 4, 3}` Lorentzian Gram pairing `gram6 (orthoplexFacet32 first) (orthoplexFacet32 second)`
    between two of the `32` `GL(6, ℤ)` facet normals of `baseCell5`. -/
def facetGramPairing (first second : Fin 32) : ℤ :=
  gram6 (orthoplexFacet32 first) (orthoplexFacet32 second)

/-- Hamming distance counting coordinates where two 5-orthoplex spinor sign vectors disagree. -/
def facetHammingDistance (first second : Fin 32) : ℕ :=
  (Finset.univ.filter fun coordinate : Fin 5 =>
    spinorSigns first coordinate ≠ spinorSigns second coordinate).card

/-- All facets `candidate : Fin 32` having exact Lorentzian Gram pairing `gramValue` with `anchor`. -/
def facetNeighborsWithGram (anchor : Fin 32) (gramValue : ℤ) : Finset (Fin 32) :=
  Finset.univ.filter fun candidate => facetGramPairing anchor candidate = gramValue

/-- All ordered facet pairs `(first, second)` with exact Lorentzian Gram pairing `gramValue`. -/
def orderedFacetPairsWithGram (gramValue : ℤ) : Finset (Fin 32 × Fin 32) :=
  Finset.univ.filter fun pair => facetGramPairing pair.1 pair.2 = gramValue

/-- Canonically oriented unordered facet pairs `{first, second}` (`first.val < second.val`) with
    exact Lorentzian Gram pairing `gramValue`. -/
def unorderedFacetPairsWithGram (gramValue : ℤ) : Finset (Fin 32 × Fin 32) :=
  Finset.univ.filter fun pair =>
    pair.1.val < pair.2.val ∧ facetGramPairing pair.1 pair.2 = gramValue

/-- Dual triangular plaquette coordination per link derived directly from the `G = 2` neighbor
    count of `baseFacet5 = orthoplexFacet32 0`. -/
def dualTriangleCoordinationPerLink : ℕ :=
  (facetNeighborsWithGram 0 2).card

/-- Dual octahedral 4-cycle coordination per link derived directly from the `G = 0` neighbor
    count of `baseFacet5 = orthoplexFacet32 0`. -/
def dualOctahedralSquareCoordinationPerLink : ℕ :=
  (facetNeighborsWithGram 0 0).card

/-- Combined dual `3 + 4`-cycle coordination per link derived from the `G = 2` and `G = 0`
    neighbor counts. -/
def dualCombinedCoordinationPerLink : ℕ :=
  dualTriangleCoordinationPerLink + dualOctahedralSquareCoordinationPerLink

/-- Number of dual links per 5-orthoplex cell (`|Facets| / 2 = 32 / 2 = 16`). -/
def dualLinksPerOrthoplexCell : ℚ :=
  ((Finset.univ : Finset (Fin 32)).card : ℚ) / 2

/-- Number of dual ridge triangles per 5-orthoplex cell (`|Unordered(G = 2)| / 3 = 80 / 3`). -/
def dualTrianglesPerOrthoplexCell : ℚ :=
  ((unorderedFacetPairsWithGram 2).card : ℚ) / 3

/-- Number of dual equatorial octahedral 4-cycles per 5-orthoplex cell
    (`|Unordered(G = 0)| / 4 = 160 / 4 = 40`). -/
def dualOctahedralSquaresPerOrthoplexCell : ℚ :=
  ((unorderedFacetPairsWithGram 0).card : ℚ) / 4

/-- Combined number of dual `3 + 4`-cycle plaquettes per 5-orthoplex cell. -/
def dualCombinedPlaquettesPerOrthoplexCell : ℚ :=
  dualTrianglesPerOrthoplexCell + dualOctahedralSquaresPerOrthoplexCell

/-- Total number of dual links on any closed quotient with `cellCount` 5-orthoplex cells,
    derived directly from `(Finset.univ : Finset (Fin 32)).card / 2`. -/
def quotientDualLinkCount (cellCount : ℕ) : ℕ :=
  ((Finset.univ : Finset (Fin 32)).card / 2) * cellCount

/-- Number of independent link degrees of freedom `|E| - |V| + 1` on any connected closed
    `{3, 3, 3, 4, 3}` quotient with `cellCount` cells, derived directly from the per-cell dual
    link cardinality. -/
def quotientPhysicalLinkDegrees (cellCount : ℕ) : ℕ :=
  ((Finset.univ : Finset (Fin 32)).card / 2 - 1) * cellCount + 1

/-- Finite-quotient triangular 3-cycle Bianchi redundancy ratio `F_3(V) / (|E| - |V| + 1)`
    derived directly from `dualTrianglesPerOrthoplexCell` and `quotientPhysicalLinkDegrees`. -/
def quotientTriangleBianchiRedundancy (cellCount : ℕ) : ℚ :=
  (dualTrianglesPerOrthoplexCell * (cellCount : ℚ)) / (quotientPhysicalLinkDegrees cellCount : ℚ)

/-- Finite-quotient octahedral 4-cycle Bianchi redundancy ratio `F_4(V) / (|E| - |V| + 1)`
    derived directly from `dualOctahedralSquaresPerOrthoplexCell` and `quotientPhysicalLinkDegrees`. -/
def quotientOctahedralSquareBianchiRedundancy (cellCount : ℕ) : ℚ :=
  (dualOctahedralSquaresPerOrthoplexCell * (cellCount : ℚ)) /
    (quotientPhysicalLinkDegrees cellCount : ℚ)

/-- Finite-quotient combined `3 + 4`-cycle Bianchi redundancy ratio `F_{3+4}(V) / (|E| - |V| + 1)`
    derived directly from `dualCombinedPlaquettesPerOrthoplexCell` and `quotientPhysicalLinkDegrees`. -/
def quotientCombinedBianchiRedundancy (cellCount : ℕ) : ℚ :=
  (dualCombinedPlaquettesPerOrthoplexCell * (cellCount : ℚ)) /
    (quotientPhysicalLinkDegrees cellCount : ℚ)

/-- Exact `[3, 3, 3, 4, 3]` Coxeter word `w s₅ w⁻¹` realizing the reflection across facet normal
    `orthoplexFacet32 facet`, where `w = (wb5WordForFacet facet).map Fin.castSucc`. -/
def facetReflectionWord (facet : Fin 32) : List (Fin 6) :=
  (wb5WordForFacet facet).map Fin.castSucc ++ [5] ++ (wb5WordForFacet facet).reverse.map Fin.castSucc

/-- Exact `GL(6, ℤ)` reflection across `orthoplexFacet32 facet` built directly from
    `Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding.evalWord6`. -/
def facetReflection32 (facet : Fin 32) (vector : Fin 6 → ℤ) : Fin 6 → ℤ :=
  (evalWord6 (facetReflectionWord facet)).mulVec vector

/-- Adjacent 5-orthoplex cell center obtained by reflecting `baseCell5` across facet `facet`. -/
def adjacentCell5 (facet : Fin 32) : Fin 6 → ℤ :=
  facetReflection32 facet baseCell5

/-- Opposite diagonal cell center across an equatorial octahedral 4-cycle obtained by composing
    reflections across `first` and `second`. -/
def octahedralDiagonalCell5 (first second : Fin 32) : Fin 6 → ℤ :=
  facetReflection32 first (adjacentCell5 second)

/-- Exact rational hyperbolic cosine `-⟨c_1, c_2⟩ / (-⟨c_0, c_0⟩)` computed directly from
    `Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding.gram6` on the `gram6 c c = -4` hyperboloid. -/
def hyperbolicCosineFromGram6 (firstCell secondCell : Fin 6 → ℤ) : ℚ :=
  -(gram6 firstCell secondCell : ℚ) / (-(gram6 baseCell5 baseCell5 : ℚ))

/-- Exact adjacent cell-center hyperbolic cosine `cosh(d_cell)` derived directly from `gram6`,
    `baseCell5`, and `facetReflection32`. -/
def cellCenterHyperbolicCosine (facet : Fin 32) : ℚ :=
  hyperbolicCosineFromGram6 baseCell5 (adjacentCell5 facet)

/-- Exact octahedral 4-cycle diagonal hyperbolic cosine `cosh(d_diagonal)` derived directly from
    `gram6`, `baseCell5`, and `octahedralDiagonalCell5`. -/
def octahedralDiagonalHyperbolicCosine (first second : Fin 32) : ℚ :=
  hyperbolicCosineFromGram6 baseCell5 (octahedralDiagonalCell5 first second)

/-- Exact hyperbolic law of cosines formula `cos(θ) = (cosh² a - cosh c) / (cosh² a - 1)` for
    the angle between two equal geodesic sides of hyperbolic cosine `sideHyperbolicCosine`
    subtending an opposite geodesic segment of hyperbolic cosine `oppositeHyperbolicCosine`. -/
def hyperbolicLawOfCosinesAngleCosine (sideHyperbolicCosine oppositeHyperbolicCosine : ℚ) : ℚ :=
  (sideHyperbolicCosine ^ 2 - oppositeHyperbolicCosine) / (sideHyperbolicCosine ^ 2 - 1)

/-- Exact integer outward tangent vector `w_a = 2 • orthoplexFacet32 a - baseCell5 ∈ baseCell5^⊥`
    representing the projection of `adjacentCell5 a` into the tangent space `T_{c₀} ℍ⁵`. -/
def facetTangentVector (facet : Fin 32) : Fin 6 → ℤ :=
  (2 : ℤ) • orthoplexFacet32 facet - baseCell5

/-- Exact rational tangent-frame angle cosine `⟨w_a, w_b⟩ / ⟨w_a, w_a⟩` computed directly from
    `gram6` on `facetTangentVector`. -/
def tangentFrameFacetAngleCosine (first second : Fin 32) : ℚ :=
  (gram6 (facetTangentVector first) (facetTangentVector second) : ℚ) /
    (gram6 (facetTangentVector first) (facetTangentVector first) : ℚ)

private theorem imported_gramV6_symmetric : gramV6ᵀ = gramV6 :=
  thm_fose_integer_gl6z_33343_golden_warp_and_index_one_3434_embedding.1.2.1

private theorem imported_coxeter33343Gen_properties (generator : Fin 6) :
    coxeter33343Gen generator ^ 2 = 1 ∧
    (coxeter33343Gen generator).det = -1 ∧
    (coxeter33343Gen generator)ᵀ * gramV6 * coxeter33343Gen generator = gramV6 :=
  thm_fose_integer_gl6z_33343_golden_warp_and_index_one_3434_embedding.1.2.2.2.2.2.2.2.1 generator

private theorem imported_coxeter33343Gen_reflection_law (generator : Fin 6) (vector : Fin 6 → ℤ) :
    gram6 (simpleRoot5 generator) (simpleRoot5 generator) •
        (coxeter33343Gen generator).mulVec vector =
      gram6 (simpleRoot5 generator) (simpleRoot5 generator) • vector -
        (2 * gram6 (simpleRoot5 generator) vector) • simpleRoot5 generator :=
  thm_fose_integer_gl6z_33343_golden_warp_and_index_one_3434_embedding.1.2.2.2.2.2.2.2.2.1
    generator vector

private theorem imported_baseCell5_norm : gram6 baseCell5 baseCell5 = -4 :=
  thm_fose_integer_gl6z_33343_golden_warp_and_index_one_3434_embedding.1.2.2.2.2.2.2.2.2.2.2.2.1

private theorem imported_baseFacet5_norm : gram6 baseFacet5 baseFacet5 = 4 :=
  thm_fose_integer_gl6z_33343_golden_warp_and_index_one_3434_embedding.1.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1

private theorem imported_orthoplexFacet32_in_wb5_orbit (facet : Fin 32) :
    (evalWord6 ((wb5WordForFacet facet).map Fin.castSucc)).mulVec baseFacet5 =
      orthoplexFacet32 facet :=
  thm_fose_five_orthoplex_32_facets_spin10_cl10_and_sin2_theta_w.1.2.1 facet

private theorem imported_orthoplexFacet32_norm_and_cell_pair (facet : Fin 32) :
    gram6 (orthoplexFacet32 facet) (orthoplexFacet32 facet) = 4 ∧
    gram6 baseCell5 (orthoplexFacet32 facet) = -2 :=
  thm_fose_five_orthoplex_32_facets_spin10_cl10_and_sin2_theta_w.1.2.2.2.1 facet

private theorem imported_orthoplexFacet32_gram_formula (first second : Fin 32) :
    facetGramPairing first second =
      (∑ coordinate : Fin 5, spinorSigns first coordinate * spinorSigns second coordinate) - 1 :=
  thm_fose_five_orthoplex_32_facets_spin10_cl10_and_sin2_theta_w.1.2.2.2.2.2.1 first second

private theorem gram6_symmetric (first second : Fin 6 → ℤ) :
    gram6 first second = gram6 second first := by
  unfold gram6
  calc
    first ⬝ᵥ gramV6.mulVec second
        = (gramV6.mulVec second) ⬝ᵥ first := dotProduct_comm _ _
    _ = (gramV6ᵀ.mulVec second) ⬝ᵥ first := by rw [imported_gramV6_symmetric]
    _ = (second ᵥ* gramV6) ⬝ᵥ first := by rw [Matrix.mulVec_transpose]
    _ = second ⬝ᵥ gramV6.mulVec first := (Matrix.dotProduct_mulVec second gramV6 first).symm

private theorem gram6_add_left (first second third : Fin 6 → ℤ) :
    gram6 (first + second) third = gram6 first third + gram6 second third := by
  unfold gram6
  exact add_dotProduct first second (gramV6.mulVec third)

private theorem gram6_add_right (first second third : Fin 6 → ℤ) :
    gram6 first (second + third) = gram6 first second + gram6 first third := by
  rw [gram6_symmetric, gram6_add_left, gram6_symmetric second first, gram6_symmetric third first]

private theorem gram6_sub_left (first second third : Fin 6 → ℤ) :
    gram6 (first - second) third = gram6 first third - gram6 second third := by
  unfold gram6
  exact sub_dotProduct first second (gramV6.mulVec third)

private theorem gram6_sub_right (first second third : Fin 6 → ℤ) :
    gram6 first (second - third) = gram6 first second - gram6 first third := by
  rw [gram6_symmetric, gram6_sub_left, gram6_symmetric second first, gram6_symmetric third first]

private theorem gram6_smul_left (scalar : ℤ) (first second : Fin 6 → ℤ) :
    gram6 (scalar • first) second = scalar * gram6 first second := by
  unfold gram6
  exact smul_dotProduct scalar first (gramV6.mulVec second)

private theorem gram6_smul_right (scalar : ℤ) (first second : Fin 6 → ℤ) :
    gram6 first (scalar • second) = scalar * gram6 first second := by
  rw [gram6_symmetric, gram6_smul_left, gram6_symmetric second first]

private theorem evalWord6_append_product (firstWord secondWord : List (Fin 6)) :
    evalWord6 (firstWord ++ secondWord) = evalWord6 firstWord * evalWord6 secondWord := by
  induction firstWord with
  | nil => simp [evalWord6]
  | cons head tail hInductive =>
    simp only [List.cons_append, evalWord6, hInductive, Matrix.mul_assoc]

private theorem evalWord6_reverse_mul_self (word : List (Fin 6)) :
    evalWord6 word.reverse * evalWord6 word = 1 := by
  induction word with
  | nil => simp [evalWord6]
  | cons head tail hInductive =>
    simp only [List.reverse_cons, evalWord6_append_product, evalWord6, Matrix.mul_one]
    have hSquare : coxeter33343Gen head * coxeter33343Gen head = 1 := by
      simpa [sq] using (imported_coxeter33343Gen_properties head).1
    calc
      evalWord6 tail.reverse * coxeter33343Gen head * (coxeter33343Gen head * evalWord6 tail)
          = evalWord6 tail.reverse * (coxeter33343Gen head * coxeter33343Gen head) *
              evalWord6 tail := by simp only [Matrix.mul_assoc]
      _ = evalWord6 tail.reverse * evalWord6 tail := by rw [hSquare, Matrix.mul_one]
      _ = 1 := hInductive

private theorem evalWord6_mul_reverse (word : List (Fin 6)) :
    evalWord6 word * evalWord6 word.reverse = 1 := by
  simpa using evalWord6_reverse_mul_self word.reverse

private theorem evalWord6_preserves_gramV6_local (word : List (Fin 6)) :
    (evalWord6 word)ᵀ * gramV6 * evalWord6 word = gramV6 := by
  induction word with
  | nil => simp [evalWord6]
  | cons head tail hInductive =>
    simp only [evalWord6, Matrix.transpose_mul]
    calc
      (evalWord6 tail)ᵀ * (coxeter33343Gen head)ᵀ * gramV6 *
          (coxeter33343Gen head * evalWord6 tail)
          = (evalWord6 tail)ᵀ * ((coxeter33343Gen head)ᵀ * gramV6 * coxeter33343Gen head) *
              evalWord6 tail := by simp only [Matrix.mul_assoc]
      _ = (evalWord6 tail)ᵀ * gramV6 * evalWord6 tail := by
            rw [(imported_coxeter33343Gen_properties head).2.2]
      _ = gramV6 := hInductive

private theorem gram6_evalWord6_invariant (word : List (Fin 6)) (first second : Fin 6 → ℤ) :
    gram6 ((evalWord6 word).mulVec first) ((evalWord6 word).mulVec second) =
      gram6 first second := by
  unfold gram6
  have hPres := evalWord6_preserves_gramV6_local word
  calc
    ((evalWord6 word).mulVec first) ⬝ᵥ gramV6.mulVec ((evalWord6 word).mulVec second)
        = (gramV6.mulVec ((evalWord6 word).mulVec second)) ⬝ᵥ (evalWord6 word).mulVec first :=
          dotProduct_comm _ _
    _ = ((gramV6.mulVec ((evalWord6 word).mulVec second)) ᵥ* evalWord6 word) ⬝ᵥ first :=
          Matrix.dotProduct_mulVec _ _ _
    _ = ((evalWord6 word)ᵀ.mulVec (gramV6.mulVec ((evalWord6 word).mulVec second))) ⬝ᵥ first := by
          rw [← Matrix.mulVec_transpose]
    _ = (((evalWord6 word)ᵀ * gramV6 * evalWord6 word).mulVec second) ⬝ᵥ first := by
          rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, Matrix.mul_assoc]
    _ = (gramV6.mulVec second) ⬝ᵥ first := by rw [hPres]
    _ = first ⬝ᵥ gramV6.mulVec second := dotProduct_comm _ _

private theorem facetReflection32_preserves_gram6 (facet : Fin 32) (first second : Fin 6 → ℤ) :
    gram6 (facetReflection32 facet first) (facetReflection32 facet second) = gram6 first second :=
  gram6_evalWord6_invariant (facetReflectionWord facet) first second

private theorem facetReflection32_involutive (facet : Fin 32) (vector : Fin 6 → ℤ) :
    facetReflection32 facet (facetReflection32 facet vector) = vector := by
  unfold facetReflection32 facetReflectionWord
  rw [Matrix.mulVec_mulVec]
  set word : List (Fin 6) := (wb5WordForFacet facet).map Fin.castSucc
  have hRev : (wb5WordForFacet facet).reverse.map Fin.castSucc = word.reverse := by
    change (wb5WordForFacet facet).reverse.map Fin.castSucc =
      ((wb5WordForFacet facet).map Fin.castSucc).reverse
    rw [List.map_reverse]
  rw [hRev]
  have hWordEval :
      evalWord6 (word ++ [5] ++ word.reverse) =
        evalWord6 word * coxeter33343Gen 5 * evalWord6 word.reverse := by
    rw [evalWord6_append_product, evalWord6_append_product]
    change evalWord6 word * (coxeter33343Gen 5 * 1) * evalWord6 word.reverse = _
    rw [Matrix.mul_one]
  rw [hWordEval]
  have hFiveSq : coxeter33343Gen 5 * coxeter33343Gen 5 = 1 := by
    simpa [sq] using (imported_coxeter33343Gen_properties 5).1
  have hProd :
      evalWord6 word * coxeter33343Gen 5 * evalWord6 word.reverse *
        (evalWord6 word * coxeter33343Gen 5 * evalWord6 word.reverse) = 1 := by
    calc
      evalWord6 word * coxeter33343Gen 5 * evalWord6 word.reverse *
          (evalWord6 word * coxeter33343Gen 5 * evalWord6 word.reverse)
          = evalWord6 word * coxeter33343Gen 5 *
              (evalWord6 word.reverse * evalWord6 word) *
              coxeter33343Gen 5 * evalWord6 word.reverse := by simp only [Matrix.mul_assoc]
      _ = evalWord6 word * (coxeter33343Gen 5 * coxeter33343Gen 5) * evalWord6 word.reverse := by
            rw [evalWord6_reverse_mul_self, Matrix.mul_one]; simp only [Matrix.mul_assoc]
      _ = evalWord6 word * evalWord6 word.reverse := by rw [hFiveSq, Matrix.mul_one]
      _ = 1 := evalWord6_mul_reverse word
  rw [hProd, Matrix.one_mulVec]

private theorem facetReflection32_exact_reflection_law (facet : Fin 32) (vector : Fin 6 → ℤ) :
    (4 : ℤ) • facetReflection32 facet vector =
      (4 : ℤ) • vector - (2 * gram6 (orthoplexFacet32 facet) vector) • orthoplexFacet32 facet := by
  unfold facetReflection32 facetReflectionWord
  set word : List (Fin 6) := (wb5WordForFacet facet).map Fin.castSucc
  have hRev : (wb5WordForFacet facet).reverse.map Fin.castSucc = word.reverse := by
    change (wb5WordForFacet facet).reverse.map Fin.castSucc =
      ((wb5WordForFacet facet).map Fin.castSucc).reverse
    rw [List.map_reverse]
  rw [hRev]
  have hWordEval :
      evalWord6 (word ++ [5] ++ word.reverse) =
        evalWord6 word * coxeter33343Gen 5 * evalWord6 word.reverse := by
    rw [evalWord6_append_product, evalWord6_append_product]
    change evalWord6 word * (coxeter33343Gen 5 * 1) * evalWord6 word.reverse = _
    rw [Matrix.mul_one]
  rw [hWordEval]
  have hSimpleFive : simpleRoot5 5 = baseFacet5 := by
    ext coordinate
    fin_cases coordinate <;> decide
  have hLaw5 := imported_coxeter33343Gen_reflection_law 5 ((evalWord6 word.reverse).mulVec vector)
  rw [hSimpleFive, imported_baseFacet5_norm] at hLaw5
  have hFacetImg : (evalWord6 word).mulVec baseFacet5 = orthoplexFacet32 facet :=
    imported_orthoplexFacet32_in_wb5_orbit facet
  have hCancel : (evalWord6 word).mulVec ((evalWord6 word.reverse).mulVec vector) = vector := by
    rw [Matrix.mulVec_mulVec, evalWord6_mul_reverse, Matrix.one_mulVec]
  have hGramPull :
      gram6 baseFacet5 ((evalWord6 word.reverse).mulVec vector) =
        gram6 (orthoplexFacet32 facet) vector := by
    rw [← gram6_evalWord6_invariant word baseFacet5 ((evalWord6 word.reverse).mulVec vector),
      hFacetImg, hCancel]
  have hApplied := congrArg (evalWord6 word).mulVec hLaw5
  simp only [Matrix.mulVec_smul, Matrix.mulVec_sub, hCancel, hFacetImg, hGramPull] at hApplied
  simpa [Matrix.mul_assoc] using hApplied

private theorem integer_vector_six_cancel_four {first second : Fin 6 → ℤ}
    (hFour : (4 : ℤ) • first = (4 : ℤ) • second) : first = second := by
  funext coordinate
  have hEntry := congrFun hFour coordinate
  simp only [Pi.smul_apply, smul_eq_mul] at hEntry
  omega

private theorem adjacentCell5_eq_baseCell5_add_facet (facet : Fin 32) :
    adjacentCell5 facet = baseCell5 + orthoplexFacet32 facet := by
  apply integer_vector_six_cancel_four
  unfold adjacentCell5
  rw [facetReflection32_exact_reflection_law, gram6_symmetric,
    (imported_orthoplexFacet32_norm_and_cell_pair facet).2]
  funext coordinate
  simp only [Pi.smul_apply, Pi.sub_apply, Pi.add_apply, smul_eq_mul]
  ring

private theorem adjacentCell5_zero_eq_adjCell5 : adjacentCell5 0 = adjCell5 := by
  unfold adjacentCell5 facetReflection32 facetReflectionWord adjCell5
  have hWordZero : wb5WordForFacet 0 = [] := by decide
  simp [hWordZero, evalWord6]

private theorem adjacentCell5_norm_and_base_pairing (facet : Fin 32) :
    gram6 (adjacentCell5 facet) (adjacentCell5 facet) = -4 ∧
    gram6 baseCell5 (adjacentCell5 facet) = -6 ∧
    cellCenterHyperbolicCosine facet = 3 / 2 := by
  have hEq := adjacentCell5_eq_baseCell5_add_facet facet
  have hBaseNorm := imported_baseCell5_norm
  have hFacetNorm := (imported_orthoplexFacet32_norm_and_cell_pair facet).1
  have hBaseFacet := (imported_orthoplexFacet32_norm_and_cell_pair facet).2
  have hNorm : gram6 (adjacentCell5 facet) (adjacentCell5 facet) = -4 := by
    rw [hEq, gram6_add_left, gram6_add_right, gram6_add_right, gram6_symmetric (orthoplexFacet32 facet),
      hBaseNorm, hFacetNorm, hBaseFacet]
    ring
  have hPair : gram6 baseCell5 (adjacentCell5 facet) = -6 := by
    rw [hEq, gram6_add_right, hBaseNorm, hBaseFacet]
    ring
  have hCosh : cellCenterHyperbolicCosine facet = 3 / 2 := by
    unfold cellCenterHyperbolicCosine hyperbolicCosineFromGram6
    rw [hPair, hBaseNorm]
    norm_num
  exact ⟨hNorm, hPair, hCosh⟩

private theorem ridge_triangle_three_cell_geometry (first second : Fin 32)
    (hRidge : facetGramPairing first second = 2) :
    gram6 (adjacentCell5 first) (adjacentCell5 second) = -6 ∧
    hyperbolicCosineFromGram6 (adjacentCell5 first) (adjacentCell5 second) = 3 / 2 ∧
    facetReflection32 first (adjacentCell5 second) = adjacentCell5 second := by
  have hFirstEq := adjacentCell5_eq_baseCell5_add_facet first
  have hSecondEq := adjacentCell5_eq_baseCell5_add_facet second
  have hBaseNorm := imported_baseCell5_norm
  have hFirstBase := (imported_orthoplexFacet32_norm_and_cell_pair first).2
  have hSecondBase := (imported_orthoplexFacet32_norm_and_cell_pair second).2
  have hPair : gram6 (adjacentCell5 first) (adjacentCell5 second) = -6 := by
    rw [hFirstEq, hSecondEq, gram6_add_left, gram6_add_right, gram6_add_right,
      gram6_symmetric (orthoplexFacet32 first) baseCell5, hBaseNorm, hFirstBase, hSecondBase]
    change -4 + -2 + (-2 + facetGramPairing first second) = -6
    rw [hRidge]
    ring
  have hCosh : hyperbolicCosineFromGram6 (adjacentCell5 first) (adjacentCell5 second) = 3 / 2 := by
    unfold hyperbolicCosineFromGram6
    rw [hPair, hBaseNorm]
    norm_num
  have hFixed : facetReflection32 first (adjacentCell5 second) = adjacentCell5 second := by
    apply integer_vector_six_cancel_four
    rw [facetReflection32_exact_reflection_law, hSecondEq, gram6_add_right,
      gram6_symmetric (orthoplexFacet32 first) baseCell5, hFirstBase]
    change (4 : ℤ) • (baseCell5 + orthoplexFacet32 second) -
      (2 * (-2 + facetGramPairing first second)) • orthoplexFacet32 first =
      (4 : ℤ) • (baseCell5 + orthoplexFacet32 second)
    rw [hRidge]
    funext coordinate
    simp only [Pi.smul_apply, Pi.sub_apply, Pi.add_apply, smul_eq_mul]
    ring
  exact ⟨hPair, hCosh, hFixed⟩

private theorem octahedral_four_cycle_cell_geometry (first second : Fin 32)
    (hOrthogonal : facetGramPairing first second = 0) :
    (∀ vector : Fin 6 → ℤ,
      facetReflection32 first (facetReflection32 second vector) =
        facetReflection32 second (facetReflection32 first vector)) ∧
    octahedralDiagonalCell5 first second =
      baseCell5 + orthoplexFacet32 first + orthoplexFacet32 second ∧
    octahedralDiagonalCell5 first second = octahedralDiagonalCell5 second first ∧
    gram6 (octahedralDiagonalCell5 first second) (octahedralDiagonalCell5 first second) = -4 ∧
    gram6 (adjacentCell5 first) (octahedralDiagonalCell5 first second) = -6 ∧
    gram6 (adjacentCell5 second) (octahedralDiagonalCell5 first second) = -6 ∧
    gram6 baseCell5 (octahedralDiagonalCell5 first second) = -8 ∧
    gram6 (adjacentCell5 first) (adjacentCell5 second) = -8 ∧
    octahedralDiagonalHyperbolicCosine first second = 2 ∧
    hyperbolicCosineFromGram6 (adjacentCell5 first) (adjacentCell5 second) = 2 := by
  have hBaseNorm := imported_baseCell5_norm
  have hFirstNorm := (imported_orthoplexFacet32_norm_and_cell_pair first).1
  have hSecondNorm := (imported_orthoplexFacet32_norm_and_cell_pair second).1
  have hFirstBase := (imported_orthoplexFacet32_norm_and_cell_pair first).2
  have hSecondBase := (imported_orthoplexFacet32_norm_and_cell_pair second).2
  have hPairZero : gram6 (orthoplexFacet32 first) (orthoplexFacet32 second) = 0 := hOrthogonal
  have hPairZeroSymm : gram6 (orthoplexFacet32 second) (orthoplexFacet32 first) = 0 := by
    rw [gram6_symmetric]; exact hPairZero
  have hComm : ∀ vector : Fin 6 → ℤ,
      facetReflection32 first (facetReflection32 second vector) =
        facetReflection32 second (facetReflection32 first vector) := by
    intro vector
    apply integer_vector_six_cancel_four
    apply integer_vector_six_cancel_four
    have hFirstSide :
        (4 : ℤ) • ((4 : ℤ) • facetReflection32 first (facetReflection32 second vector)) =
          (16 : ℤ) • vector -
            (8 * gram6 (orthoplexFacet32 second) vector) • orthoplexFacet32 second -
            (8 * gram6 (orthoplexFacet32 first) vector) • orthoplexFacet32 first := by
      have hStep1 := facetReflection32_exact_reflection_law first (facetReflection32 second vector)
      have hStep2 := facetReflection32_exact_reflection_law second vector
      have hDot :
          4 * gram6 (orthoplexFacet32 first) (facetReflection32 second vector) =
            4 * gram6 (orthoplexFacet32 first) vector := by
        rw [← gram6_smul_right 4, hStep2, gram6_sub_right, gram6_smul_right, gram6_smul_right,
          hPairZero]
        ring
      have hDotCancel :
          gram6 (orthoplexFacet32 first) (facetReflection32 second vector) =
            gram6 (orthoplexFacet32 first) vector := by omega
      rw [hStep1, smul_sub, hStep2, hDotCancel]
      funext coordinate
      simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul]
      ring
    have hSecondSide :
        (4 : ℤ) • ((4 : ℤ) • facetReflection32 second (facetReflection32 first vector)) =
          (16 : ℤ) • vector -
            (8 * gram6 (orthoplexFacet32 first) vector) • orthoplexFacet32 first -
            (8 * gram6 (orthoplexFacet32 second) vector) • orthoplexFacet32 second := by
      have hStep1 := facetReflection32_exact_reflection_law second (facetReflection32 first vector)
      have hStep2 := facetReflection32_exact_reflection_law first vector
      have hDot :
          4 * gram6 (orthoplexFacet32 second) (facetReflection32 first vector) =
            4 * gram6 (orthoplexFacet32 second) vector := by
        rw [← gram6_smul_right 4, hStep2, gram6_sub_right, gram6_smul_right, gram6_smul_right,
          hPairZeroSymm]
        ring
      have hDotCancel :
          gram6 (orthoplexFacet32 second) (facetReflection32 first vector) =
            gram6 (orthoplexFacet32 second) vector := by omega
      rw [hStep1, smul_sub, hStep2, hDotCancel]
      funext coordinate
      simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul]
      ring
    rw [hFirstSide, hSecondSide]
    funext coordinate
    simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul]
    ring
  have hDiagEq :
      octahedralDiagonalCell5 first second =
        baseCell5 + orthoplexFacet32 first + orthoplexFacet32 second := by
    apply integer_vector_six_cancel_four
    unfold octahedralDiagonalCell5
    rw [facetReflection32_exact_reflection_law, adjacentCell5_eq_baseCell5_add_facet second,
      gram6_add_right, gram6_symmetric (orthoplexFacet32 first) baseCell5, hFirstBase, hPairZero]
    funext coordinate
    simp only [Pi.smul_apply, Pi.sub_apply, Pi.add_apply, smul_eq_mul]
    ring
  have hDiagSymm :
      octahedralDiagonalCell5 first second = octahedralDiagonalCell5 second first := by
    unfold octahedralDiagonalCell5 adjacentCell5
    exact hComm baseCell5
  have hDiagNorm :
      gram6 (octahedralDiagonalCell5 first second) (octahedralDiagonalCell5 first second) = -4 := by
    unfold octahedralDiagonalCell5 adjacentCell5
    rw [facetReflection32_preserves_gram6, facetReflection32_preserves_gram6, hBaseNorm]
  have hFirstDiag : gram6 (adjacentCell5 first) (octahedralDiagonalCell5 first second) = -6 := by
    rw [adjacentCell5_eq_baseCell5_add_facet first, hDiagEq, gram6_add_left, gram6_add_right,
      gram6_add_right, gram6_add_right, gram6_add_right,
      gram6_symmetric (orthoplexFacet32 first) baseCell5, hBaseNorm, hFirstNorm, hFirstBase,
      hSecondBase, hPairZero]
    ring
  have hSecondDiag : gram6 (adjacentCell5 second) (octahedralDiagonalCell5 first second) = -6 := by
    rw [adjacentCell5_eq_baseCell5_add_facet second, hDiagEq, gram6_add_left, gram6_add_right,
      gram6_add_right, gram6_add_right, gram6_add_right,
      gram6_symmetric (orthoplexFacet32 second) baseCell5, hBaseNorm, hSecondNorm, hFirstBase,
      hSecondBase, hPairZeroSymm]
    ring
  have hBaseDiag : gram6 baseCell5 (octahedralDiagonalCell5 first second) = -8 := by
    rw [hDiagEq, gram6_add_right, gram6_add_right, hBaseNorm, hFirstBase, hSecondBase]
    ring
  have hAdjPair : gram6 (adjacentCell5 first) (adjacentCell5 second) = -8 := by
    rw [adjacentCell5_eq_baseCell5_add_facet first, adjacentCell5_eq_baseCell5_add_facet second,
      gram6_add_left, gram6_add_right, gram6_add_right,
      gram6_symmetric (orthoplexFacet32 first) baseCell5,
      hBaseNorm, hFirstBase, hSecondBase, hPairZero]
    ring
  have hCoshDiag : octahedralDiagonalHyperbolicCosine first second = 2 := by
    unfold octahedralDiagonalHyperbolicCosine hyperbolicCosineFromGram6
    rw [hBaseDiag, hBaseNorm]
    norm_num
  have hCoshAdj : hyperbolicCosineFromGram6 (adjacentCell5 first) (adjacentCell5 second) = 2 := by
    unfold hyperbolicCosineFromGram6
    rw [hAdjPair, hBaseNorm]
    norm_num
  exact ⟨hComm, hDiagEq, hDiagSymm, hDiagNorm, hFirstDiag, hSecondDiag, hBaseDiag, hAdjPair,
    hCoshDiag, hCoshAdj⟩

private theorem facetTangentVector_orthogonality_and_gram (first second : Fin 32) :
    gram6 baseCell5 (facetTangentVector first) = 0 ∧
    facetTangentVector first = (2 : ℤ) • adjacentCell5 first - (3 : ℤ) • baseCell5 ∧
    gram6 (facetTangentVector first) (facetTangentVector second) =
      4 * (facetGramPairing first second + 1) ∧
    gram6 (facetTangentVector first) (facetTangentVector first) = 20 := by
  have hBaseNorm := imported_baseCell5_norm
  have hFirstNorm := (imported_orthoplexFacet32_norm_and_cell_pair first).1
  have hFirstBase := (imported_orthoplexFacet32_norm_and_cell_pair first).2
  have hSecondBase := (imported_orthoplexFacet32_norm_and_cell_pair second).2
  have hOrth : gram6 baseCell5 (facetTangentVector first) = 0 := by
    unfold facetTangentVector
    rw [gram6_sub_right, gram6_smul_right, hFirstBase, hBaseNorm]
    ring
  have hProj : facetTangentVector first = (2 : ℤ) • adjacentCell5 first - (3 : ℤ) • baseCell5 := by
    unfold facetTangentVector
    rw [adjacentCell5_eq_baseCell5_add_facet first]
    funext coordinate
    simp only [Pi.smul_apply, Pi.sub_apply, Pi.add_apply, smul_eq_mul]
    ring
  have hGramPair :
      gram6 (facetTangentVector first) (facetTangentVector second) =
        4 * (facetGramPairing first second + 1) := by
    unfold facetTangentVector facetGramPairing
    rw [gram6_sub_left, gram6_sub_right, gram6_sub_right, gram6_smul_left, gram6_smul_right,
      gram6_smul_left, gram6_smul_right, gram6_symmetric (orthoplexFacet32 first) baseCell5,
      hFirstBase, hSecondBase, hBaseNorm]
    ring
  have hNorm20 : gram6 (facetTangentVector first) (facetTangentVector first) = 20 := by
    unfold facetTangentVector
    rw [gram6_sub_left, gram6_sub_right, gram6_sub_right, gram6_smul_left, gram6_smul_right,
      gram6_smul_left, gram6_smul_right, gram6_symmetric (orthoplexFacet32 first) baseCell5,
      hFirstNorm, hFirstBase, hBaseNorm]
    ring
  exact ⟨hOrth, hProj, hGramPair, hNorm20⟩

private theorem spinorSigns_eq_one_or_neg_one_local (facet : Fin 32) (coordinate : Fin 5) :
    spinorSigns facet coordinate = 1 ∨ spinorSigns facet coordinate = -1 := by
  have hModLt : spinorBitNat facet coordinate < 2 := Nat.mod_lt _ (by decide)
  have hZeroOrOne : spinorBitNat facet coordinate = 0 ∨ spinorBitNat facet coordinate = 1 := by omega
  rcases hZeroOrOne with hVal | hVal <;> simp [spinorSigns, spinorBit, hVal]

private theorem spinorSigns_product_by_equality (first second : Fin 32) (coordinate : Fin 5) :
    spinorSigns first coordinate * spinorSigns second coordinate =
      1 - 2 * (if spinorSigns first coordinate ≠ spinorSigns second coordinate then (1 : ℤ) else 0) := by
  rcases spinorSigns_eq_one_or_neg_one_local first coordinate with hFirst | hFirst <;>
    rcases spinorSigns_eq_one_or_neg_one_local second coordinate with hSecond | hSecond <;>
    simp [hFirst, hSecond]

private theorem facetGramPairing_equals_four_minus_twice_hammingDistance (first second : Fin 32) :
    facetGramPairing first second = 4 - 2 * (facetHammingDistance first second : ℤ) := by
  rw [imported_orthoplexFacet32_gram_formula]
  unfold facetHammingDistance
  simp_rw [spinorSigns_product_by_equality first second, Finset.sum_sub_distrib, Finset.sum_const,
    Finset.card_univ, Fintype.card_fin, ← Finset.mul_sum, Finset.sum_boole]
  norm_num
  ring

private theorem facetGramPairing_symmetric (first second : Fin 32) :
    facetGramPairing first second = facetGramPairing second first :=
  gram6_symmetric (orthoplexFacet32 first) (orthoplexFacet32 second)

private theorem facetGramPairing_self (facet : Fin 32) :
    facetGramPairing facet facet = 4 :=
  (imported_orthoplexFacet32_norm_and_cell_pair facet).1

private def bitSubsetToMask (differenceSet : Finset (Fin 5)) : Fin 32 :=
  ⟨∑ coordinate ∈ differenceSet, 2 ^ coordinate.val, by
    have hLe :
        ∑ coordinate ∈ differenceSet, 2 ^ coordinate.val ≤
          ∑ coordinate : Fin 5, 2 ^ coordinate.val :=
      Finset.sum_le_univ_sum_of_nonneg fun _ => Nat.zero_le _
    have hUniv : (∑ coordinate : Fin 5, 2 ^ coordinate.val) = 31 := by decide
    omega⟩

private def flipMaskBySubset (anchor : Fin 32) (differenceSet : Finset (Fin 5)) : Fin 32 :=
  ⟨anchor.val ^^^ (bitSubsetToMask differenceSet).val, by
    have hAnchor : anchor.val < 2 ^ 5 := anchor.isLt
    have hMask : (bitSubsetToMask differenceSet).val < 2 ^ 5 := (bitSubsetToMask differenceSet).isLt
    exact Nat.xor_lt_two_pow hAnchor hMask⟩

private theorem spinorBitNat_bitFlip_local (coordinate target : Fin 5) (facet : Fin 32) :
    spinorSigns (bitFlip coordinate facet) target =
      if coordinate = target then -spinorSigns facet target else spinorSigns facet target := by
  revert coordinate target facet
  decide

private theorem facetSignDifference_bijection_helper (anchor : Fin 32) (coordinate : Fin 5)
    (differenceSet : Finset (Fin 5)) :
    spinorSigns anchor coordinate ≠ spinorSigns (flipMaskBySubset anchor differenceSet) coordinate ↔
      coordinate ∈ differenceSet := by
  have hXorBit :
      ∀ (left right : Fin 32) (index : Fin 5),
        spinorBitNat ⟨left.val ^^^ right.val,
            Nat.xor_lt_two_pow (n := 5) left.isLt right.isLt⟩ index =
          (spinorBitNat left index + spinorBitNat right index) % 2 := by
    revert coordinate differenceSet anchor
    decide
  have hMaskBit :
      ∀ (subset : Finset (Fin 5)) (index : Fin 5),
        spinorBitNat (bitSubsetToMask subset) index = if index ∈ subset then 1 else 0 := by
    intro subset index
    set b0 : ℕ := if (0 : Fin 5) ∈ subset then 1 else 0
    set b1 : ℕ := if (1 : Fin 5) ∈ subset then 1 else 0
    set b2 : ℕ := if (2 : Fin 5) ∈ subset then 1 else 0
    set b3 : ℕ := if (3 : Fin 5) ∈ subset then 1 else 0
    set b4 : ℕ := if (4 : Fin 5) ∈ subset then 1 else 0
    have hb0 : b0 ≤ 1 := by simp only [b0]; split_ifs <;> omega
    have hb1 : b1 ≤ 1 := by simp only [b1]; split_ifs <;> omega
    have hb2 : b2 ≤ 1 := by simp only [b2]; split_ifs <;> omega
    have hb3 : b3 ≤ 1 := by simp only [b3]; split_ifs <;> omega
    have hb4 : b4 ≤ 1 := by simp only [b4]; split_ifs <;> omega
    have hVal : (bitSubsetToMask subset).val = b0 + 2 * b1 + 4 * b2 + 8 * b3 + 16 * b4 := by
      unfold bitSubsetToMask
      dsimp only
      have hEq :
          (∑ coordinate ∈ subset, 2 ^ coordinate.val) =
            ∑ coordinate : Fin 5, if coordinate ∈ subset then 2 ^ coordinate.val else 0 := by
        rw [← Finset.sum_filter]
        congr 1
        ext coordinate
        simp
      rw [hEq, Fin.sum_univ_five]
      have hPow : ∀ (flag : Prop) [Decidable flag] (weight : ℕ),
          (if flag then weight else 0) = weight * (if flag then 1 else 0) := by
        intro flag _ weight
        split_ifs <;> omega
      simp only [Fin.val_zero, Fin.val_one, Fin.val_two, show ((3 : Fin 5) : ℕ) = 3 from rfl,
        show ((4 : Fin 5) : ℕ) = 4 from rfl, pow_zero, pow_one]
      have h2 : (2 : ℕ) ^ 2 = 4 := rfl
      have h3 : (2 : ℕ) ^ 3 = 8 := rfl
      have h4 : (2 : ℕ) ^ 4 = 16 := rfl
      rw [h2, h3, h4, hPow _ 2, hPow _ 4, hPow _ 8, hPow _ 16]
    unfold spinorBitNat
    rw [hVal]
    fin_cases index
    · change (b0 + 2 * b1 + 4 * b2 + 8 * b3 + 16 * b4) / 2 ^ 0 % 2 = b0
      omega
    · change (b0 + 2 * b1 + 4 * b2 + 8 * b3 + 16 * b4) / 2 ^ 1 % 2 = b1
      omega
    · change (b0 + 2 * b1 + 4 * b2 + 8 * b3 + 16 * b4) / 2 ^ 2 % 2 = b2
      omega
    · change (b0 + 2 * b1 + 4 * b2 + 8 * b3 + 16 * b4) / 2 ^ 3 % 2 = b3
      omega
    · change (b0 + 2 * b1 + 4 * b2 + 8 * b3 + 16 * b4) / 2 ^ 4 % 2 = b4
      omega
  have hBitEq := hXorBit anchor (bitSubsetToMask differenceSet) coordinate
  have hFlipBit :
      spinorBitNat (flipMaskBySubset anchor differenceSet) coordinate =
        (spinorBitNat anchor coordinate + if coordinate ∈ differenceSet then 1 else 0) % 2 := by
    change spinorBitNat ⟨anchor.val ^^^ (bitSubsetToMask differenceSet).val, _⟩ coordinate = _
    rw [hBitEq, hMaskBit differenceSet coordinate]
  unfold spinorSigns spinorBit
  rw [hFlipBit]
  have hAnchorLt : spinorBitNat anchor coordinate < 2 := Nat.mod_lt _ (by decide)
  by_cases hMem : coordinate ∈ differenceSet <;> simp [hMem] <;> omega

private theorem fin32_eq_of_spinorSigns_eq {first second : Fin 32}
    (hSigns : ∀ coordinate : Fin 5, spinorSigns first coordinate = spinorSigns second coordinate) :
    first = second := by
  have hBits : ∀ coordinate : Fin 5, spinorBitNat first coordinate = spinorBitNat second coordinate := by
    intro coordinate
    have hCoord := hSigns coordinate
    unfold spinorSigns spinorBit at hCoord
    omega
  have h0 : first.val % 2 = second.val % 2 := by simpa [spinorBitNat] using hBits 0
  have h1 : (first.val / 2) % 2 = (second.val / 2) % 2 := by simpa [spinorBitNat] using hBits 1
  have h2 : (first.val / 4) % 2 = (second.val / 4) % 2 := by simpa [spinorBitNat] using hBits 2
  have h3 : (first.val / 8) % 2 = (second.val / 8) % 2 := by simpa [spinorBitNat] using hBits 3
  have h4 : (first.val / 16) % 2 = (second.val / 16) % 2 := by simpa [spinorBitNat] using hBits 4
  apply Fin.ext
  have hFirstLt : first.val < 32 := first.isLt
  have hSecondLt : second.val < 32 := second.isLt
  omega

private def facetSignDifferenceEquivalence (anchor : Fin 32) :
    Fin 32 ≃ Finset (Fin 5) where
  toFun candidate :=
    Finset.univ.filter fun coordinate : Fin 5 =>
      spinorSigns anchor coordinate ≠ spinorSigns candidate coordinate
  invFun differenceSet := flipMaskBySubset anchor differenceSet
  left_inv candidate := by
    apply fin32_eq_of_spinorSigns_eq
    intro coordinate
    have hIff := facetSignDifference_bijection_helper anchor coordinate
      (Finset.univ.filter fun index : Fin 5 =>
        spinorSigns anchor index ≠ spinorSigns candidate index)
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hIff
    rcases spinorSigns_eq_one_or_neg_one_local anchor coordinate with hA | hA <;>
      rcases spinorSigns_eq_one_or_neg_one_local candidate coordinate with hC | hC <;>
      rcases spinorSigns_eq_one_or_neg_one_local
        (flipMaskBySubset anchor (Finset.univ.filter fun index : Fin 5 =>
          spinorSigns anchor index ≠ spinorSigns candidate index)) coordinate with hF | hF <;>
      simp_all
  right_inv differenceSet := by
    ext coordinate
    simp only [Finset.mem_filter, Finset.mem_univ, true_and]
    exact facetSignDifference_bijection_helper anchor coordinate differenceSet

private theorem facetNeighborsWithGram_cardinality (anchor : Fin 32) (distance : ℕ) :
    (facetNeighborsWithGram anchor (4 - 2 * (distance : ℤ))).card = Nat.choose 5 distance := by
  have hSubsetEquiv :
      (facetNeighborsWithGram anchor (4 - 2 * (distance : ℤ))).card =
        (Finset.powersetCard distance (Finset.univ : Finset (Fin 5))).card := by
    refine Finset.card_bij (fun candidate _ => facetSignDifferenceEquivalence anchor candidate)
      ?_ ?_ ?_
    · intro candidate hMember
      simp only [facetNeighborsWithGram, Finset.mem_filter, Finset.mem_univ, true_and] at hMember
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
      simp only [facetNeighborsWithGram, Finset.mem_filter, Finset.mem_univ, true_and]
      rw [facetGramPairing_equals_four_minus_twice_hammingDistance]
      have hCard :
          facetHammingDistance anchor ((facetSignDifferenceEquivalence anchor).symm subset) =
            distance := by
        have hApplied := (facetSignDifferenceEquivalence anchor).apply_symm_apply subset
        change (facetSignDifferenceEquivalence anchor
          ((facetSignDifferenceEquivalence anchor).symm subset)).card = distance
        rw [hApplied]
        exact (Finset.mem_powersetCard.mp hSubset).2
      rw [hCard]
  rw [hSubsetEquiv, Finset.card_powersetCard, Finset.card_univ, Fintype.card_fin]

private theorem orderedFacetPairsWithGram_cardinality (distance : ℕ) :
    (orderedFacetPairsWithGram (4 - 2 * (distance : ℤ))).card = 32 * Nat.choose 5 distance := by
  unfold orderedFacetPairsWithGram
  rw [Finset.card_filter, Fintype.sum_prod_type]
  have hRow :
      ∀ anchor : Fin 32,
        (∑ candidate : Fin 32,
          if facetGramPairing anchor candidate = 4 - 2 * (distance : ℤ) then 1 else 0) =
        Nat.choose 5 distance := by
    intro anchor
    rw [← Finset.card_filter]
    exact facetNeighborsWithGram_cardinality anchor distance
  simp_rw [hRow, Finset.sum_const, Finset.card_univ, Fintype.card_fin]
  ring

private theorem double_unorderedFacetPairsWithGram_cardinality (gramValue : ℤ)
    (hNotSelf : gramValue ≠ 4) :
    2 * (unorderedFacetPairsWithGram gramValue).card =
      (orderedFacetPairsWithGram gramValue).card := by
  set lower := unorderedFacetPairsWithGram gramValue
  set upper : Finset (Fin 32 × Fin 32) :=
    Finset.univ.filter fun pair =>
      pair.2.val < pair.1.val ∧ facetGramPairing pair.1 pair.2 = gramValue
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
      have hValNeq : pair.1.val ≠ pair.2.val := fun hVal => hNeq (Fin.ext hVal)
      rcases lt_or_gt_of_ne hValNeq with hLt | hGt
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

private theorem facetGramPairing_exhaustive_values (first second : Fin 32) :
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
      (Finset.univ.filter fun coordinate : Fin 5 =>
          spinorSigns first coordinate ≠ spinorSigns second coordinate).card
          ≤ (Finset.univ : Finset (Fin 5)).card := Finset.card_filter_le _ _
      _ = 5 := by simp
  omega

private theorem facet_pair_counts_exact :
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
    (unorderedFacetPairsWithGram (-6)).card = 16 := by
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
  exact ⟨hOrd4, hOrd2, hOrd0, hOrdM2, hOrdM4, hOrdM6, hUnord2, hUnord0, hUnordM2, hUnordM4, hUnordM6⟩

private theorem part_two_incidence_values :
    dualTriangleCoordinationPerLink = 5 ∧
    dualOctahedralSquareCoordinationPerLink = 10 ∧
    dualCombinedCoordinationPerLink = 15 ∧
    dualLinksPerOrthoplexCell = 16 ∧
    dualTrianglesPerOrthoplexCell = (80 : ℚ) / 3 ∧
    dualOctahedralSquaresPerOrthoplexCell = 40 ∧
    dualCombinedPlaquettesPerOrthoplexCell = (200 : ℚ) / 3 := by
  have hTriCoord : dualTriangleCoordinationPerLink = 5 := by
    unfold dualTriangleCoordinationPerLink
    simpa using facetNeighborsWithGram_cardinality 0 1
  have hSqCoord : dualOctahedralSquareCoordinationPerLink = 10 := by
    unfold dualOctahedralSquareCoordinationPerLink
    have hCard := facetNeighborsWithGram_cardinality 0 2
    rw [show (4 - 2 * ((2 : ℕ) : ℤ)) = 0 by norm_num, show Nat.choose 5 2 = 10 from rfl] at hCard
    exact hCard
  have hCombCoord : dualCombinedCoordinationPerLink = 15 := by
    unfold dualCombinedCoordinationPerLink
    omega
  have hLinks : dualLinksPerOrthoplexCell = 16 := by
    unfold dualLinksPerOrthoplexCell
    simp only [Finset.card_univ, Fintype.card_fin]
    norm_num
  have hTriCell : dualTrianglesPerOrthoplexCell = (80 : ℚ) / 3 := by
    unfold dualTrianglesPerOrthoplexCell
    rw [facet_pair_counts_exact.2.2.2.2.2.2.1]
    norm_num
  have hSqCell : dualOctahedralSquaresPerOrthoplexCell = 40 := by
    unfold dualOctahedralSquaresPerOrthoplexCell
    rw [facet_pair_counts_exact.2.2.2.2.2.2.2.1]
    norm_num
  have hCombCell : dualCombinedPlaquettesPerOrthoplexCell = (200 : ℚ) / 3 := by
    unfold dualCombinedPlaquettesPerOrthoplexCell
    rw [hTriCell, hSqCell]
    norm_num
  exact ⟨hTriCoord, hSqCoord, hCombCoord, hLinks, hTriCell, hSqCell, hCombCell⟩

/--
Scope: Formalizes the exact `5`-orthoplex `{3, 3, 3, 4, 3}` dual incidence combinatorics,
equatorial octahedral 4-cycle geometry, finite-quotient Bianchi redundancy algebra, and `GL(6, ℤ)`
reflection geometry bridged directly to `Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding`:
1. Over all `32 × 32 = 1,024` ordered pairs `(a, b)` of `GL(6, ℤ)` facet normals
   `orthoplexFacet32 a` of `baseCell5` with Lorentzian Gram pairing
   `facetGramPairing a b = gram6 (orthoplexFacet32 a) (orthoplexFacet32 b)`: every pair takes one
   of the six values `{4, 2, 0, -2, -4, -6}` with exact ordered counts `32, 160, 320, 320, 160, 32`
   (summing to `1,024`), exact unordered counts `80` tetrahedral ridges (`G = 2`), `160` orthogonal
   facet pairs (`G = 0`, forming `160 / 4 = 40` equatorial octahedral 4-cycles per cell), `160`
   pairs (`G = -2`), `80` pairs (`G = -4`), and `16` antipodal pairs (`G = -6`).
2. Exact dual coordination per link (`z_3 = 5`, `z_4 = 10`, `z_{3+4} = 15`), per-cell dual
   incidence ratios (`16` dual links/cell, `80/3` dual triangles/cell, `40` dual octahedral
   squares/cell, `200/3` combined plaquettes/cell), link-plaquette handshake identities, and
   finite-quotient Bianchi redundancy algebra (`ρ_3(V) < 16/9`, `ρ_4(V) < 8/3`,
   `ρ_{3+4}(V) < 40/9`, `ρ_3(V) + ρ_4(V) = ρ_{3+4}(V)`, `ρ_4(V) / ρ_3(V) = 3/2`, plus algebraic
   evaluations at `V = 48` and `V = 96`), all defined directly from Part (1)'s `Finset.card`
   expressions.
3. Exact `GL(6, ℤ)` facet reflections `facetReflection32 a` built from `evalWord6`, proving
   `gram6` invariance, involution, `adjacentCell5 0 = adjCell5`, `adjacentCell5 a = baseCell5 + orthoplexFacet32 a`,
   all cell norms `-4`, all adjacent-cell pairings `-6` (`cellCenterHyperbolicCosine a = 3/2`),
   closed 3-cell ridge triangles on `G = 2` pairs, commuting reflections and closed 4-cell
   equatorial octahedral cycles on `G = 0` pairs with diagonal pairings `-8`
   (`octahedralDiagonalHyperbolicCosine a b = 2`), exact tangent-frame vectors
   `facetTangentVector a = 2 • orthoplexFacet32 a - baseCell5 ∈ baseCell5^⊥` of uniform norm `20`,
   and exact rational interior angle cosines `cos(θ_3) = 3/5` and `cos(θ_4) = 1/5` proved both
   from `gram6 (facetTangentVector a) (facetTangentVector b) / gram6 (facetTangentVector a) (facetTangentVector a)`
   and from the hyperbolic law of cosines evaluated on the `gram6`-derived `cosh` values.

Does not prove: Construction of the concrete periodic quotient 2-complexes `Q_2` (`48` cells) or
`V_4` (`96` cells) as finite group quotients of `Γ_{33343}` inside Lean (evaluations at
`cellCount = 48` and `cellCount = 96` are algebraic consequences of the local cell-incidence ratios
for any closed connected quotient of those cell counts), numerical Gauss-Bonnet hyperbolic areas
`π - 3 arccos(3/5)` or `2 π - 4 arccos(1/5)`, transcendental Klein-ball volume `(7/12) ζ(3)`,
modular `F_p` boundary-operator rank `b_1` on `Q_2` / `V_4`, or `SU(2)` / `SU(3)` Monte Carlo
phase diagrams (verified numerically in the companion deterministic TypeScript laboratory).
-/
theorem thm_five_orthoplex_dual_incidence_and_octahedral_plaquettes :
    -- (1) Exact 32 x 32 = 1024 ordered and unordered Lorentzian Gram-pairing pair counts
    (Fintype.card (Fin 32) = 32 ∧
     Fintype.card (Fin 32 × Fin 32) = 1024 ∧
     (∀ first second : Fin 32,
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
    ((∀ anchor : Fin 32,
        (facetNeighborsWithGram anchor 2).card = dualTriangleCoordinationPerLink ∧
        (facetNeighborsWithGram anchor 0).card = dualOctahedralSquareCoordinationPerLink) ∧
     dualTriangleCoordinationPerLink = 5 ∧
     dualOctahedralSquareCoordinationPerLink = 10 ∧
     dualCombinedCoordinationPerLink = 15 ∧
     dualLinksPerOrthoplexCell = 16 ∧
     dualTrianglesPerOrthoplexCell = (80 : ℚ) / 3 ∧
     dualOctahedralSquaresPerOrthoplexCell = 40 ∧
     dualCombinedPlaquettesPerOrthoplexCell = (200 : ℚ) / 3 ∧
     3 * dualTrianglesPerOrthoplexCell =
       (dualTriangleCoordinationPerLink : ℚ) * dualLinksPerOrthoplexCell ∧
     4 * dualOctahedralSquaresPerOrthoplexCell =
       (dualOctahedralSquareCoordinationPerLink : ℚ) * dualLinksPerOrthoplexCell ∧
     3 * dualTrianglesPerOrthoplexCell + 4 * dualOctahedralSquaresPerOrthoplexCell =
       (dualCombinedCoordinationPerLink : ℚ) * dualLinksPerOrthoplexCell ∧
     (∀ cellCount : ℕ, 1 ≤ cellCount →
       quotientPhysicalLinkDegrees cellCount = quotientDualLinkCount cellCount - cellCount + 1 ∧
       quotientTriangleBianchiRedundancy cellCount +
         quotientOctahedralSquareBianchiRedundancy cellCount =
         quotientCombinedBianchiRedundancy cellCount ∧
       quotientOctahedralSquareBianchiRedundancy cellCount /
         quotientTriangleBianchiRedundancy cellCount = (3 : ℚ) / 2 ∧
       quotientTriangleBianchiRedundancy cellCount < (16 : ℚ) / 9 ∧
       quotientOctahedralSquareBianchiRedundancy cellCount < (8 : ℚ) / 3 ∧
       quotientCombinedBianchiRedundancy cellCount < (40 : ℚ) / 9) ∧
     (quotientDualLinkCount 48 = 768 ∧
      quotientPhysicalLinkDegrees 48 = 721 ∧
      quotientTriangleBianchiRedundancy 48 = (1280 : ℚ) / 721 ∧
      quotientOctahedralSquareBianchiRedundancy 48 = (1920 : ℚ) / 721 ∧
      quotientDualLinkCount 96 = 1536 ∧
      quotientPhysicalLinkDegrees 96 = 1441 ∧
      quotientTriangleBianchiRedundancy 96 = (2560 : ℚ) / 1441 ∧
      quotientOctahedralSquareBianchiRedundancy 96 = (3840 : ℚ) / 1441)) ∧
    -- (3) Exact GL(6, Z) reflection geometry, 3-cell/4-cell norms, tangent projections, and cosines
    (adjacentCell5 0 = adjCell5 ∧
     (∀ facet : Fin 32,
       (∀ vector : Fin 6 → ℤ, facetReflection32 facet (facetReflection32 facet vector) = vector) ∧
       (∀ firstVector secondVector : Fin 6 → ℤ,
         gram6 (facetReflection32 facet firstVector) (facetReflection32 facet secondVector) =
           gram6 firstVector secondVector) ∧
       adjacentCell5 facet = baseCell5 + orthoplexFacet32 facet ∧
       gram6 (adjacentCell5 facet) (adjacentCell5 facet) = -4 ∧
       gram6 baseCell5 (adjacentCell5 facet) = -6 ∧
       cellCenterHyperbolicCosine facet = (3 : ℚ) / 2 ∧
       gram6 baseCell5 (facetTangentVector facet) = 0 ∧
       facetTangentVector facet = (2 : ℤ) • adjacentCell5 facet - (3 : ℤ) • baseCell5 ∧
       gram6 (facetTangentVector facet) (facetTangentVector facet) = 20) ∧
     (∀ first second : Fin 32,
       gram6 (facetTangentVector first) (facetTangentVector second) =
         4 * (facetGramPairing first second + 1)) ∧
     (∀ first second : Fin 32, facetGramPairing first second = 2 →
       gram6 (adjacentCell5 first) (adjacentCell5 second) = -6 ∧
       hyperbolicCosineFromGram6 (adjacentCell5 first) (adjacentCell5 second) = (3 : ℚ) / 2 ∧
       facetReflection32 first (adjacentCell5 second) = adjacentCell5 second ∧
       tangentFrameFacetAngleCosine first second = (3 : ℚ) / 5 ∧
       hyperbolicLawOfCosinesAngleCosine (cellCenterHyperbolicCosine first)
         (hyperbolicCosineFromGram6 (adjacentCell5 first) (adjacentCell5 second)) = (3 : ℚ) / 5) ∧
     (∀ first second : Fin 32, facetGramPairing first second = 0 →
       (∀ vector : Fin 6 → ℤ,
         facetReflection32 first (facetReflection32 second vector) =
           facetReflection32 second (facetReflection32 first vector)) ∧
       octahedralDiagonalCell5 first second =
         baseCell5 + orthoplexFacet32 first + orthoplexFacet32 second ∧
       gram6 (octahedralDiagonalCell5 first second) (octahedralDiagonalCell5 first second) = -4 ∧
       gram6 (adjacentCell5 first) (octahedralDiagonalCell5 first second) = -6 ∧
       gram6 (adjacentCell5 second) (octahedralDiagonalCell5 first second) = -6 ∧
       gram6 baseCell5 (octahedralDiagonalCell5 first second) = -8 ∧
       gram6 (adjacentCell5 first) (adjacentCell5 second) = -8 ∧
       octahedralDiagonalHyperbolicCosine first second = 2 ∧
       hyperbolicCosineFromGram6 (adjacentCell5 first) (adjacentCell5 second) = 2 ∧
       tangentFrameFacetAngleCosine first second = (1 : ℚ) / 5 ∧
       hyperbolicLawOfCosinesAngleCosine (cellCenterHyperbolicCosine first)
         (octahedralDiagonalHyperbolicCosine first second) = (1 : ℚ) / 5)) := by
  rcases facet_pair_counts_exact with
    ⟨hOrd4, hOrd2, hOrd0, hOrdM2, hOrdM4, hOrdM6, hUnord2, hUnord0, hUnordM2, hUnordM4, hUnordM6⟩
  rcases part_two_incidence_values with
    ⟨hTriCoord, hSqCoord, hCombCoord, hLinks, hTriCell, hSqCell, hCombCell⟩
  refine ⟨?_, ?_, ?_⟩
  · refine ⟨by rw [Fintype.card_fin], by rw [Fintype.card_prod, Fintype.card_fin],
      facetGramPairing_exhaustive_values,
      hOrd4, hOrd2, hOrd0, hOrdM2, hOrdM4, hOrdM6,
      hUnord2, hUnord0, hUnordM2, hUnordM4, hUnordM6, ?_⟩
    omega
  · refine ⟨?_, hTriCoord, hSqCoord, hCombCoord, hLinks, hTriCell, hSqCell, hCombCell,
      ?_, ?_, ?_, ?_, ?_⟩
    · intro anchor
      refine ⟨?_, ?_⟩
      · rw [hTriCoord]
        simpa using facetNeighborsWithGram_cardinality anchor 1
      · rw [hSqCoord]
        have hCard := facetNeighborsWithGram_cardinality anchor 2
        rw [show (4 - 2 * ((2 : ℕ) : ℤ)) = 0 by norm_num, show Nat.choose 5 2 = 10 from rfl] at hCard
        exact hCard
    · rw [hTriCell, hTriCoord, hLinks]; norm_num
    · rw [hSqCell, hSqCoord, hLinks]; norm_num
    · rw [hTriCell, hSqCell, hCombCoord, hLinks]; norm_num
    · intro cellCount hCellPos
      have hDegEq : quotientPhysicalLinkDegrees cellCount = 15 * cellCount + 1 := by
        unfold quotientPhysicalLinkDegrees
        simp only [Finset.card_univ, Fintype.card_fin]
      have hLinkEq : quotientDualLinkCount cellCount = 16 * cellCount := by
        unfold quotientDualLinkCount
        simp only [Finset.card_univ, Fintype.card_fin]
      have hCountPos : (0 : ℚ) < (cellCount : ℚ) := by exact_mod_cast (by omega : 0 < cellCount)
      have hDenPos : (0 : ℚ) < (quotientPhysicalLinkDegrees cellCount : ℚ) := by
        rw [hDegEq]; push_cast; linarith
      have hDenNeZero : (quotientPhysicalLinkDegrees cellCount : ℚ) ≠ 0 := ne_of_gt hDenPos
      have hCountNeZero : (cellCount : ℚ) ≠ 0 := ne_of_gt hCountPos
      refine ⟨by omega, ?_, ?_, ?_, ?_, ?_⟩
      · unfold quotientTriangleBianchiRedundancy quotientOctahedralSquareBianchiRedundancy
          quotientCombinedBianchiRedundancy
        rw [hTriCell, hSqCell, hCombCell]
        field_simp [hDenNeZero]
        ring
      · unfold quotientTriangleBianchiRedundancy quotientOctahedralSquareBianchiRedundancy
        rw [hTriCell, hSqCell]
        field_simp [hDenNeZero, hCountNeZero]
        ring
      · unfold quotientTriangleBianchiRedundancy
        rw [hTriCell, hDegEq]
        rw [div_lt_div_iff₀ (by positivity) (by norm_num)]
        push_cast
        linarith
      · unfold quotientOctahedralSquareBianchiRedundancy
        rw [hSqCell, hDegEq]
        rw [div_lt_div_iff₀ (by positivity) (by norm_num)]
        push_cast
        linarith
      · unfold quotientCombinedBianchiRedundancy
        rw [hCombCell, hDegEq]
        rw [div_lt_div_iff₀ (by positivity) (by norm_num)]
        push_cast
        linarith
    · have hDeg48 : quotientPhysicalLinkDegrees 48 = 721 := by
        unfold quotientPhysicalLinkDegrees; simp only [Finset.card_univ, Fintype.card_fin]
      have hDeg96 : quotientPhysicalLinkDegrees 96 = 1441 := by
        unfold quotientPhysicalLinkDegrees; simp only [Finset.card_univ, Fintype.card_fin]
      have hLink48 : quotientDualLinkCount 48 = 768 := by
        unfold quotientDualLinkCount; simp only [Finset.card_univ, Fintype.card_fin]
      have hLink96 : quotientDualLinkCount 96 = 1536 := by
        unfold quotientDualLinkCount; simp only [Finset.card_univ, Fintype.card_fin]
      refine ⟨hLink48, hDeg48, ?_, ?_, hLink96, hDeg96, ?_, ?_⟩
      · unfold quotientTriangleBianchiRedundancy; rw [hTriCell, hDeg48]; norm_num
      · unfold quotientOctahedralSquareBianchiRedundancy; rw [hSqCell, hDeg48]; norm_num
      · unfold quotientTriangleBianchiRedundancy; rw [hTriCell, hDeg96]; norm_num
      · unfold quotientOctahedralSquareBianchiRedundancy; rw [hSqCell, hDeg96]; norm_num
  · refine ⟨adjacentCell5_zero_eq_adjCell5, ?_, ?_, ?_, ?_⟩
    · intro facet
      have hAdj := adjacentCell5_norm_and_base_pairing facet
      have hTan := facetTangentVector_orthogonality_and_gram facet facet
      exact ⟨facetReflection32_involutive facet, facetReflection32_preserves_gram6 facet,
        adjacentCell5_eq_baseCell5_add_facet facet, hAdj.1, hAdj.2.1, hAdj.2.2,
        hTan.1, hTan.2.1, hTan.2.2.2⟩
    · intro first second
      exact (facetTangentVector_orthogonality_and_gram first second).2.2.1
    · intro first second hRidge
      have hTri := ridge_triangle_three_cell_geometry first second hRidge
      have hCosh1 := (adjacentCell5_norm_and_base_pairing first).2.2
      have hTan := facetTangentVector_orthogonality_and_gram first second
      refine ⟨hTri.1, hTri.2.1, hTri.2.2, ?_, ?_⟩
      · unfold tangentFrameFacetAngleCosine
        rw [hTan.2.2.1, hTan.2.2.2, hRidge]
        norm_num
      · rw [hCosh1, hTri.2.1]
        norm_num [hyperbolicLawOfCosinesAngleCosine]
    · intro first second hOrthogonal
      have hOct := octahedral_four_cycle_cell_geometry first second hOrthogonal
      have hCosh1 := (adjacentCell5_norm_and_base_pairing first).2.2
      have hTan := facetTangentVector_orthogonality_and_gram first second
      refine ⟨hOct.1, hOct.2.1, hOct.2.2.2.1, hOct.2.2.2.2.1, hOct.2.2.2.2.2.1,
        hOct.2.2.2.2.2.2.1, hOct.2.2.2.2.2.2.2.1, hOct.2.2.2.2.2.2.2.2.1,
        hOct.2.2.2.2.2.2.2.2.2, ?_, ?_⟩
      · unfold tangentFrameFacetAngleCosine
        rw [hTan.2.2.1, hTan.2.2.2, hOrthogonal]
        norm_num
      · rw [hCosh1, hOct.2.2.2.2.2.2.2.2.1]
        norm_num [hyperbolicLawOfCosinesAngleCosine]

/-! ## Section 2: Exact `W(B₅)` `10 × 10` Bivector Isotropy, Algebraic 5D Hodge-Star Coupling Matching, and 5-Orthoplex Cohomology -/

/-- Index type for the `10` oriented coordinate 2-planes `(μ, ν)` (`μ < ν`) spanning `Λ²(ℝ⁵)`. -/
abbrev FiveDimensionalBivectorPlane := { pair : Fin 5 × Fin 5 // pair.1 < pair.2 }

/-- Unnormalized integer bivector component `(ε_a(μ) ε_b(ν) - ε_a(ν) ε_b(μ))` of the oriented
    2-plane spanned by outward facet sign vectors `first` and `second` in `Λ²(ℝ⁵)`. -/
def rawFacetPairBivector (first second : Fin 32) (plane : FiveDimensionalBivectorPlane) : ℤ :=
  spinorSigns first plane.1.1 * spinorSigns second plane.1.2 -
    spinorSigns first plane.1.2 * spinorSigns second plane.1.1

/-- Exact squared Euclidean norm `‖B_{a, b}‖² = ∑_{μ < ν} B_{a, b}(μ, ν)²` in `Λ²(ℝ⁵)`. -/
def rawFacetPairBivectorNormSquared (first second : Fin 32) : ℤ :=
  ∑ plane : FiveDimensionalBivectorPlane, (rawFacetPairBivector first second plane) ^ 2

/-- Exact rational unit bivector `B̂_{a, b} = B_{a, b} / 4` on every dual ridge triangle (`G = 2`,
    where `‖B_{a, b}‖² = 16 = 4²`). -/
def unitTriangleBivector (first second : Fin 32) (plane : FiveDimensionalBivectorPlane) : ℚ :=
  (rawFacetPairBivector first second plane : ℚ) / 4

/-- Normalized `10 × 10` bivector isotropy tensor `M^(3)_{IJ}` averaged over all `80` unordered
    dual ridge triangles (`G = 2`) incident to one 5-orthoplex cell. -/
def triangleBivectorIsotropyTensor
    (firstPlane secondPlane : FiveDimensionalBivectorPlane) : ℚ :=
  (∑ pair ∈ unorderedFacetPairsWithGram 2,
      unitTriangleBivector pair.1 pair.2 firstPlane *
        unitTriangleBivector pair.1 pair.2 secondPlane) /
    ((unorderedFacetPairsWithGram 2).card : ℚ)

/-- Normalized `10 × 10` bivector isotropy tensor `M^(4)_{IJ}` averaged over all `160` unordered
    orthogonal facet pairs (`G = 0`, equatorial octahedral 4-cycles) incident to one cell. -/
def octahedralSquareBivectorIsotropyTensor
    (firstPlane secondPlane : FiveDimensionalBivectorPlane) : ℚ :=
  (∑ pair ∈ unorderedFacetPairsWithGram 0,
      ((rawFacetPairBivector pair.1 pair.2 firstPlane : ℚ) *
        (rawFacetPairBivector pair.1 pair.2 secondPlane : ℚ)) /
        (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℚ)) /
    ((unorderedFacetPairsWithGram 0).card : ℚ)

/-- Exact volume-matched 5D Hodge star `⋆_2^{vol} = 10 Vol_5 / (n_p A_p²)` converting continuum
    5D Yang-Mills coupling into lattice plaquette normalization via the `1 / 10` bivector isotropy
    constant. -/
def volumeMatchedFiveDHodgeStar (cellVolumeFive plaquettesPerCell plaquetteArea : ℝ) : ℝ :=
  10 * cellVolumeFive / (plaquettesPerCell * plaquetteArea ^ 2)

/-- Exact physical lattice gauge coupling `β_phys = (2 N_c / g_5²) · ⋆_2^{vol}`. -/
def physicalLatticeCouplingFromHodgeStar
    (colorCount fiveDCouplingSquared hodgeStar : ℝ) : ℝ :=
  (2 * colorCount / fiveDCouplingSquared) * hodgeStar

/-- Leading quadratic `SU(N_c)` Wilson action per 5-orthoplex cell summed over all `80` dual ridge
    triangles (sharing weight `1 / 3`) for an arbitrary constant 2-form field strength `F ∈ Λ²(ℝ⁵)`. -/
def triangleLatticeQuadraticActionPerCell
    (latticeCoupling plaquetteArea colorCount : ℝ)
    (field : FiveDimensionalBivectorPlane → ℝ) : ℝ :=
  latticeCoupling * (1 / 3 : ℝ) *
    ∑ pair ∈ unorderedFacetPairsWithGram 2,
      (1 / (4 * colorCount)) *
        (plaquetteArea *
          ∑ plane : FiveDimensionalBivectorPlane,
            (unitTriangleBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2

/-- Leading quadratic `SU(N_c)` Wilson action per 5-orthoplex cell summed over all `160` dual
    octahedral 4-cycle pairs (sharing weight `1 / 4`) for an arbitrary constant 2-form field
    strength `F ∈ Λ²(ℝ⁵)`. -/
def octahedralSquareLatticeQuadraticActionPerCell
    (latticeCoupling plaquetteArea colorCount : ℝ)
    (field : FiveDimensionalBivectorPlane → ℝ) : ℝ :=
  latticeCoupling * (1 / 4 : ℝ) *
    ∑ pair ∈ unorderedFacetPairsWithGram 0,
      (1 / (4 * colorCount)) *
        (plaquetteArea ^ 2 *
          (∑ plane : FiveDimensionalBivectorPlane,
            (rawFacetPairBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2 /
          (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℝ))

/-- Continuum 5D Yang-Mills action per 5-orthoplex cell `(Vol_5 / (2 g_5²)) ∑_{μ < ν} F_{μν}²`. -/
def continuumFiveDYangMillsActionPerCell
    (cellVolumeFive fiveDCouplingSquared : ℝ)
    (field : FiveDimensionalBivectorPlane → ℝ) : ℝ :=
  (cellVolumeFive / (2 * fiveDCouplingSquared)) *
    ∑ plane : FiveDimensionalBivectorPlane, (field plane) ^ 2

/-- Vertex index type (`10` vertices `±e_k`) of the concrete 5-orthoplex `β₅`, matching
    `Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding.orthoplexVertex10`. -/
abbrev OrthoplexVertexIndex := Fin 5 × Bool

/-- Oriented triangular 2-face index type (`C(5, 3) × 2³ = 80` triangles) of the concrete
    5-orthoplex `β₅`. -/
abbrev OrthoplexTriangleIndex :=
  { triple : Fin 5 × Fin 5 × Fin 5 // triple.1 < triple.2.1 ∧ triple.2.1 < triple.2.2 } ×
    Bool × Bool × Bool

/-- Source vertex `(a, s_a)` of an oriented 5-orthoplex edge `((a, b), s_a, s_b)` (`a < b`). -/
def orthoplexEdgeSource (edge : D5EdgeIndex) : OrthoplexVertexIndex :=
  (edge.1.1.1, edge.2.1)

/-- Target vertex `(b, s_b)` of an oriented 5-orthoplex edge `((a, b), s_a, s_b)` (`a < b`). -/
def orthoplexEdgeTarget (edge : D5EdgeIndex) : OrthoplexVertexIndex :=
  (edge.1.1.2, edge.2.2)

/-- First oriented boundary edge `(a, s_a) → (b, s_b)` of a 5-orthoplex triangle `(a < b < c)`. -/
def orthoplexTriangleFirstEdge (triangle : OrthoplexTriangleIndex) : D5EdgeIndex :=
  (⟨(triangle.1.1.1, triangle.1.1.2.1), triangle.1.2.1⟩, triangle.2.1, triangle.2.2.1)

/-- Second oriented boundary edge `(b, s_b) → (c, s_c)` of a 5-orthoplex triangle `(a < b < c)`. -/
def orthoplexTriangleSecondEdge (triangle : OrthoplexTriangleIndex) : D5EdgeIndex :=
  (⟨(triangle.1.1.2.1, triangle.1.1.2.2), triangle.1.2.2⟩, triangle.2.2.1, triangle.2.2.2)

/-- Third oriented boundary edge `(a, s_a) → (c, s_c)` of a 5-orthoplex triangle `(a < b < c)`. -/
def orthoplexTriangleThirdEdge (triangle : OrthoplexTriangleIndex) : D5EdgeIndex :=
  (⟨(triangle.1.1.1, triangle.1.1.2.2), lt_trans triangle.1.2.1 triangle.1.2.2⟩,
    triangle.2.1, triangle.2.2.2)

/-- Concrete simplicial chain boundary operator `∂₁ : C₁(β₅; ℚ) → C₀(β₅; ℚ)` mapping each oriented
    edge `e` to `target(e) - source(e)`. -/
def orthoplexBoundaryOne : (D5EdgeIndex → ℚ) →ₗ[ℚ] (OrthoplexVertexIndex → ℚ) where
  toFun chain vertex :=
    ∑ edge : D5EdgeIndex,
      ((if orthoplexEdgeTarget edge = vertex then chain edge else 0) -
        (if orthoplexEdgeSource edge = vertex then chain edge else 0))
  map_add' firstChain secondChain := by
    funext vertex
    simp only [Pi.add_apply]
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun edge _ => ?_
    split_ifs <;> ring
  map_smul' scalar chain := by
    funext vertex
    simp only [Pi.smul_apply, smul_eq_mul, RingHom.id_apply, Finset.mul_sum]
    refine Finset.sum_congr rfl fun edge _ => ?_
    split_ifs <;> ring

/-- Concrete simplicial 2-chain boundary operator `∂₂^(3) : C₂^(3)(β₅; ℚ) → C₁(β₅; ℚ)` on all
    `80` oriented triangular 2-faces of the 5-orthoplex `β₅`. -/
def orthoplexTriangleBoundaryTwo : (OrthoplexTriangleIndex → ℚ) →ₗ[ℚ] (D5EdgeIndex → ℚ) where
  toFun chain edge :=
    ∑ triangle : OrthoplexTriangleIndex,
      ((if orthoplexTriangleFirstEdge triangle = edge then chain triangle else 0) +
        (if orthoplexTriangleSecondEdge triangle = edge then chain triangle else 0) -
        (if orthoplexTriangleThirdEdge triangle = edge then chain triangle else 0))
  map_add' firstChain secondChain := by
    funext edge
    simp only [Pi.add_apply]
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun triangle _ => ?_
    split_ifs <;> ring
  map_smul' scalar chain := by
    funext edge
    simp only [Pi.smul_apply, smul_eq_mul, RingHom.id_apply, Finset.mul_sum]
    refine Finset.sum_congr rfl fun triangle _ => ?_
    split_ifs <;> ring

/-- Concrete equatorial 4-cycle 2-chain boundary operator
    `∂₂^(4,eq) : C₂^(4,eq)(β₅; ℚ) → C₁(β₅; ℚ)` on the `10` coordinate-plane equatorial 4-cycles
    `(+e_a) → (+e_b) → (-e_a) → (-e_b) → (+e_a)` of the 5-orthoplex `β₅`. -/
def orthoplexEquatorialFourCycleBoundaryTwo :
    (FiveDimensionalBivectorPlane → ℚ) →ₗ[ℚ] (D5EdgeIndex → ℚ) where
  toFun chain edge :=
    ∑ plane : FiveDimensionalBivectorPlane,
      ((if (plane, true, true) = edge then chain plane else 0) -
        (if (plane, false, true) = edge then chain plane else 0) +
        (if (plane, false, false) = edge then chain plane else 0) -
        (if (plane, true, false) = edge then chain plane else 0))
  map_add' firstChain secondChain := by
    funext edge
    simp only [Pi.add_apply]
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun plane _ => ?_
    split_ifs <;> ring
  map_smul' scalar chain := by
    funext edge
    simp only [Pi.smul_apply, smul_eq_mul, RingHom.id_apply, Finset.mul_sum]
    refine Finset.sum_congr rfl fun plane _ => ?_
    split_ifs <;> ring

/-- Concrete 0-coboundary (discrete gauge exterior derivative) `d₀ : C⁰(β₅; ℚ) → C¹(β₅; ℚ)`. -/
def orthoplexCoboundaryZero : (OrthoplexVertexIndex → ℚ) →ₗ[ℚ] (D5EdgeIndex → ℚ) where
  toFun potential edge := potential (orthoplexEdgeTarget edge) - potential (orthoplexEdgeSource edge)
  map_add' firstPotential secondPotential := by
    funext edge
    simp only [Pi.add_apply]
    ring
  map_smul' scalar potential := by
    funext edge
    simp only [Pi.smul_apply, smul_eq_mul, RingHom.id_apply]
    ring

/-- Concrete triangular 1-coboundary (curvature operator) `d₁^(3) : C¹(β₅; ℚ) → C²^(3)(β₅; ℚ)`. -/
def orthoplexTriangleCoboundaryOne : (D5EdgeIndex → ℚ) →ₗ[ℚ] (OrthoplexTriangleIndex → ℚ) where
  toFun cochain triangle :=
    cochain (orthoplexTriangleFirstEdge triangle) +
      cochain (orthoplexTriangleSecondEdge triangle) -
      cochain (orthoplexTriangleThirdEdge triangle)
  map_add' firstCochain secondCochain := by
    funext triangle
    simp only [Pi.add_apply]
    ring
  map_smul' scalar cochain := by
    funext triangle
    simp only [Pi.smul_apply, smul_eq_mul, RingHom.id_apply]
    ring

/-- Concrete equatorial 4-cycle 1-coboundary (curvature operator)
    `d₁^(4,eq) : C¹(β₅; ℚ) → C²^(4,eq)(β₅; ℚ)`. -/
def orthoplexEquatorialFourCycleCoboundaryOne :
    (D5EdgeIndex → ℚ) →ₗ[ℚ] (FiveDimensionalBivectorPlane → ℚ) where
  toFun cochain plane :=
    cochain (plane, true, true) - cochain (plane, false, true) +
      cochain (plane, false, false) - cochain (plane, true, false)
  map_add' firstCochain secondCochain := by
    funext plane
    simp only [Pi.add_apply]
    ring
  map_smul' scalar cochain := by
    funext plane
    simp only [Pi.smul_apply, smul_eq_mul, RingHom.id_apply]
    ring

/-- Constant rational 1-cochain `A_odd(e) = 1` on every oriented edge of the 5-orthoplex `β₅`,
    providing an explicit flat mode for equatorial 4-cycles that is non-pure-gauge and pinned by
    every triangular 2-face. -/
def orthoplexUniformEdgeCochain : D5EdgeIndex → ℚ :=
  fun _ => 1

/-- Discrete `ZMod 2` 0-coboundary `(d₀ φ)(e) = φ(target e) - φ(source e)` on any directed graph
    `(V, E, source, target)`. -/
def zmodTwoGraphCoboundaryZero {Vertex Edge : Type*} (source target : Edge → Vertex)
    (potential : Vertex → ZMod 2) (edge : Edge) : ZMod 2 :=
  potential (target edge) - potential (source edge)

/-- Constant `ZMod 2` 1-cochain assigning `1` to every edge (corresponding to the `SU(2)` center
    assignment `U_e = -I` on every link). -/
def uniformZModTwoEdgeCochain {Edge : Type*} : Edge → ZMod 2 :=
  fun _ => 1

private theorem bitFlip_involutive_local (coordinate : Fin 5) (facet : Fin 32) :
    bitFlip coordinate (bitFlip coordinate facet) = facet := by
  revert coordinate facet
  decide

private theorem spinorSigns_square_local (facet : Fin 32) (coordinate : Fin 5) :
    spinorSigns facet coordinate * spinorSigns facet coordinate = 1 := by
  rcases spinorSigns_eq_one_or_neg_one_local facet coordinate with hVal | hVal <;> simp [hVal]

private theorem walsh_product_sum_over_fin32 (subset : Finset (Fin 5)) :
    (∑ facet : Fin 32, ∏ coordinate ∈ subset, spinorSigns facet coordinate) =
      if subset = ∅ then 32 else 0 := by
  by_cases hEmpty : subset = ∅
  · subst hEmpty
    simp
  · simp only [hEmpty, ↓reduceIte]
    obtain ⟨pivot, hPivotMem⟩ := Finset.nonempty_iff_ne_empty.mpr hEmpty
    have hFlipNeg :
        ∀ facet : Fin 32,
          (∏ coordinate ∈ subset, spinorSigns (bitFlip pivot facet) coordinate) =
            -(∏ coordinate ∈ subset, spinorSigns facet coordinate) := by
      intro facet
      rw [← Finset.mul_prod_erase subset (fun c => spinorSigns (bitFlip pivot facet) c) hPivotMem,
        ← Finset.mul_prod_erase subset (fun c => spinorSigns facet c) hPivotMem,
        spinorBitNat_bitFlip_local]
      simp only [↓reduceIte, neg_mul]
      congr 2
      refine Finset.prod_congr rfl fun coordinate hCoord => ?_
      have hNe : pivot ≠ coordinate := Ne.symm (Finset.mem_erase.mp hCoord).1
      rw [spinorBitNat_bitFlip_local]
      simp [hNe]
    have hReindex :
        (∑ facet : Fin 32, ∏ coordinate ∈ subset, spinorSigns facet coordinate) =
          ∑ facet : Fin 32, ∏ coordinate ∈ subset, spinorSigns (bitFlip pivot facet) coordinate := by
      refine (Fintype.sum_equiv
        ⟨bitFlip pivot, bitFlip pivot, bitFlip_involutive_local pivot,
          bitFlip_involutive_local pivot⟩ _ _ fun facet => rfl).symm
    have hNegSum :
        (∑ facet : Fin 32, ∏ coordinate ∈ subset, spinorSigns facet coordinate) =
          -(∑ facet : Fin 32, ∏ coordinate ∈ subset, spinorSigns facet coordinate) := by
      calc
        (∑ facet : Fin 32, ∏ coordinate ∈ subset, spinorSigns facet coordinate)
            = ∑ facet : Fin 32, ∏ coordinate ∈ subset, spinorSigns (bitFlip pivot facet) coordinate :=
              hReindex
        _ = ∑ facet : Fin 32, -(∏ coordinate ∈ subset, spinorSigns facet coordinate) := by
              refine Finset.sum_congr rfl fun facet _ => hFlipNeg facet
        _ = -(∑ facet : Fin 32, ∏ coordinate ∈ subset, spinorSigns facet coordinate) := by
              rw [Finset.sum_neg_distrib]
    omega

private theorem walsh_pair_orthogonality (firstPlane secondPlane : FiveDimensionalBivectorPlane) :
    (∑ facet : Fin 32,
      (spinorSigns facet firstPlane.1.1 * spinorSigns facet firstPlane.1.2) *
        (spinorSigns facet secondPlane.1.1 * spinorSigns facet secondPlane.1.2)) =
      if firstPlane = secondPlane then 32 else 0 := by
  rcases firstPlane with ⟨⟨a, b⟩, hab⟩
  rcases secondPlane with ⟨⟨c, d⟩, hcd⟩
  let firstSet : Finset (Fin 5) := {a, b}
  let secondSet : Finset (Fin 5) := {c, d}
  have hPointwise :
      ∀ facet : Fin 32,
        (spinorSigns facet a * spinorSigns facet b) *
          (spinorSigns facet c * spinorSigns facet d) =
          ∏ coordinate ∈ symmDiff firstSet secondSet, spinorSigns facet coordinate := by
    intro facet
    have hFirstProd :
        spinorSigns facet a * spinorSigns facet b =
          ∏ coordinate ∈ firstSet, spinorSigns facet coordinate := by
      simp [firstSet, ne_of_lt hab]
    have hSecondProd :
        spinorSigns facet c * spinorSigns facet d =
          ∏ coordinate ∈ secondSet, spinorSigns facet coordinate := by
      simp [secondSet, ne_of_lt hcd]
    rw [hFirstProd, hSecondProd]
    have hSplitFirst :
        (∏ coordinate ∈ firstSet, spinorSigns facet coordinate) =
          (∏ coordinate ∈ firstSet \ secondSet, spinorSigns facet coordinate) *
            (∏ coordinate ∈ firstSet ∩ secondSet, spinorSigns facet coordinate) := by
      have hDisj1 : Disjoint (firstSet \ secondSet) (firstSet ∩ secondSet) :=
        Finset.disjoint_sdiff_inter firstSet secondSet
      rw [← Finset.prod_union hDisj1, Finset.sdiff_union_inter]
    have hSplitSecond :
        (∏ coordinate ∈ secondSet, spinorSigns facet coordinate) =
          (∏ coordinate ∈ secondSet \ firstSet, spinorSigns facet coordinate) *
            (∏ coordinate ∈ firstSet ∩ secondSet, spinorSigns facet coordinate) := by
      rw [Finset.inter_comm]
      have hDisj2 : Disjoint (secondSet \ firstSet) (secondSet ∩ firstSet) :=
        Finset.disjoint_sdiff_inter secondSet firstSet
      rw [← Finset.prod_union hDisj2, Finset.sdiff_union_inter]
    have hInterSq :
        (∏ coordinate ∈ firstSet ∩ secondSet, spinorSigns facet coordinate) *
          (∏ coordinate ∈ firstSet ∩ secondSet, spinorSigns facet coordinate) = 1 := by
      rw [← Finset.prod_mul_distrib]
      exact Finset.prod_eq_one fun coordinate _ => spinorSigns_square_local facet coordinate
    rw [hSplitFirst, hSplitSecond]
    have hDisj : Disjoint (firstSet \ secondSet) (secondSet \ firstSet) :=
      disjoint_sdiff_sdiff
    have hSymmEq : symmDiff firstSet secondSet = (firstSet \ secondSet) ∪ (secondSet \ firstSet) :=
      symmDiff_def firstSet secondSet
    rw [hSymmEq, Finset.prod_union hDisj]
    calc
      (∏ coordinate ∈ firstSet \ secondSet, spinorSigns facet coordinate) *
          (∏ coordinate ∈ firstSet ∩ secondSet, spinorSigns facet coordinate) *
          ((∏ coordinate ∈ secondSet \ firstSet, spinorSigns facet coordinate) *
            (∏ coordinate ∈ firstSet ∩ secondSet, spinorSigns facet coordinate))
          = (∏ coordinate ∈ firstSet \ secondSet, spinorSigns facet coordinate) *
              (∏ coordinate ∈ secondSet \ firstSet, spinorSigns facet coordinate) *
              ((∏ coordinate ∈ firstSet ∩ secondSet, spinorSigns facet coordinate) *
                (∏ coordinate ∈ firstSet ∩ secondSet, spinorSigns facet coordinate)) := by ring
      _ = (∏ coordinate ∈ firstSet \ secondSet, spinorSigns facet coordinate) *
            (∏ coordinate ∈ secondSet \ firstSet, spinorSigns facet coordinate) := by
            rw [hInterSq, mul_one]
  simp_rw [hPointwise, walsh_product_sum_over_fin32]
  have hIff :
      symmDiff firstSet secondSet = ∅ ↔
        (⟨(a, b), hab⟩ : FiveDimensionalBivectorPlane) = ⟨(c, d), hcd⟩ := by
    rw [← Finset.bot_eq_empty, symmDiff_eq_bot]
    constructor
    · intro hSetEq
      have haMem : a ∈ secondSet := by rw [← hSetEq]; simp [firstSet]
      have hbMem : b ∈ secondSet := by rw [← hSetEq]; simp [firstSet]
      simp only [secondSet, Finset.mem_insert, Finset.mem_singleton] at haMem hbMem
      rcases haMem with rfl | rfl <;> rcases hbMem with rfl | rfl
      · exact absurd hab (lt_irrefl _)
      · rfl
      · exact absurd (lt_trans hab hcd) (lt_irrefl _)
      · exact absurd hab (lt_irrefl _)
    · intro hEq
      have hPair : (a, b) = (c, d) := congrArg Subtype.val hEq
      have hac : a = c := congrArg Prod.fst hPair
      have hbd : b = d := congrArg Prod.snd hPair
      subst hac; subst hbd; rfl
  by_cases hPlane : (⟨(a, b), hab⟩ : FiveDimensionalBivectorPlane) = ⟨(c, d), hcd⟩
  · have hSymmEmpty : symmDiff firstSet secondSet = ∅ := hIff.mpr hPlane
    simp [hPlane, hSymmEmpty]
  · have hSymmNonempty : symmDiff firstSet secondSet ≠ ∅ := fun hEmpty => hPlane (hIff.mp hEmpty)
    simp [hPlane, hSymmNonempty]

private theorem rawFacetPairBivectorNormSquared_lagrange (first second : Fin 32) :
    rawFacetPairBivectorNormSquared first second =
      25 - (∑ coordinate : Fin 5, spinorSigns first coordinate * spinorSigns second coordinate) ^ 2 := by
  have hSumExpand :
      rawFacetPairBivectorNormSquared first second =
        (rawFacetPairBivector first second ⟨(0, 1), by decide⟩) ^ 2 +
        (rawFacetPairBivector first second ⟨(0, 2), by decide⟩) ^ 2 +
        (rawFacetPairBivector first second ⟨(0, 3), by decide⟩) ^ 2 +
        (rawFacetPairBivector first second ⟨(0, 4), by decide⟩) ^ 2 +
        (rawFacetPairBivector first second ⟨(1, 2), by decide⟩) ^ 2 +
        (rawFacetPairBivector first second ⟨(1, 3), by decide⟩) ^ 2 +
        (rawFacetPairBivector first second ⟨(1, 4), by decide⟩) ^ 2 +
        (rawFacetPairBivector first second ⟨(2, 3), by decide⟩) ^ 2 +
        (rawFacetPairBivector first second ⟨(2, 4), by decide⟩) ^ 2 +
        (rawFacetPairBivector first second ⟨(3, 4), by decide⟩) ^ 2 := by
    unfold rawFacetPairBivectorNormSquared
    have hUniv :
        (Finset.univ : Finset FiveDimensionalBivectorPlane) =
          {⟨(0, 1), by decide⟩, ⟨(0, 2), by decide⟩, ⟨(0, 3), by decide⟩,
           ⟨(0, 4), by decide⟩, ⟨(1, 2), by decide⟩, ⟨(1, 3), by decide⟩,
           ⟨(1, 4), by decide⟩, ⟨(2, 3), by decide⟩, ⟨(2, 4), by decide⟩,
           ⟨(3, 4), by decide⟩} := by
      ext ⟨⟨i, j⟩, hij⟩
      fin_cases i <;> fin_cases j <;> first | exact absurd hij (by decide +revert) | simp
    rw [hUniv]
    simp only [Finset.sum_insert, Finset.mem_insert, Finset.mem_singleton, Finset.sum_singleton,
      Subtype.mk.injEq, Prod.mk.injEq, Fin.reduceEq, and_self, or_self, not_false_eq_true,
      and_false, false_and]
    ring
  rw [hSumExpand, Fin.sum_univ_five]
  unfold rawFacetPairBivector
  have ha0 : spinorSigns first 0 ^ 2 = 1 := by rw [sq]; exact spinorSigns_square_local first 0
  have ha1 : spinorSigns first 1 ^ 2 = 1 := by rw [sq]; exact spinorSigns_square_local first 1
  have ha2 : spinorSigns first 2 ^ 2 = 1 := by rw [sq]; exact spinorSigns_square_local first 2
  have ha3 : spinorSigns first 3 ^ 2 = 1 := by rw [sq]; exact spinorSigns_square_local first 3
  have ha4 : spinorSigns first 4 ^ 2 = 1 := by rw [sq]; exact spinorSigns_square_local first 4
  have hb0 : spinorSigns second 0 ^ 2 = 1 := by rw [sq]; exact spinorSigns_square_local second 0
  have hb1 : spinorSigns second 1 ^ 2 = 1 := by rw [sq]; exact spinorSigns_square_local second 1
  have hb2 : spinorSigns second 2 ^ 2 = 1 := by rw [sq]; exact spinorSigns_square_local second 2
  have hb3 : spinorSigns second 3 ^ 2 = 1 := by rw [sq]; exact spinorSigns_square_local second 3
  have hb4 : spinorSigns second 4 ^ 2 = 1 := by rw [sq]; exact spinorSigns_square_local second 4
  have hLagrange :
      (spinorSigns first 0 * spinorSigns second 1 - spinorSigns first 1 * spinorSigns second 0) ^ 2 +
      (spinorSigns first 0 * spinorSigns second 2 - spinorSigns first 2 * spinorSigns second 0) ^ 2 +
      (spinorSigns first 0 * spinorSigns second 3 - spinorSigns first 3 * spinorSigns second 0) ^ 2 +
      (spinorSigns first 0 * spinorSigns second 4 - spinorSigns first 4 * spinorSigns second 0) ^ 2 +
      (spinorSigns first 1 * spinorSigns second 2 - spinorSigns first 2 * spinorSigns second 1) ^ 2 +
      (spinorSigns first 1 * spinorSigns second 3 - spinorSigns first 3 * spinorSigns second 1) ^ 2 +
      (spinorSigns first 1 * spinorSigns second 4 - spinorSigns first 4 * spinorSigns second 1) ^ 2 +
      (spinorSigns first 2 * spinorSigns second 3 - spinorSigns first 3 * spinorSigns second 2) ^ 2 +
      (spinorSigns first 2 * spinorSigns second 4 - spinorSigns first 4 * spinorSigns second 2) ^ 2 +
      (spinorSigns first 3 * spinorSigns second 4 - spinorSigns first 4 * spinorSigns second 3) ^ 2 =
      (spinorSigns first 0 ^ 2 + spinorSigns first 1 ^ 2 + spinorSigns first 2 ^ 2 +
          spinorSigns first 3 ^ 2 + spinorSigns first 4 ^ 2) *
        (spinorSigns second 0 ^ 2 + spinorSigns second 1 ^ 2 + spinorSigns second 2 ^ 2 +
          spinorSigns second 3 ^ 2 + spinorSigns second 4 ^ 2) -
      (spinorSigns first 0 * spinorSigns second 0 + spinorSigns first 1 * spinorSigns second 1 +
        spinorSigns first 2 * spinorSigns second 2 + spinorSigns first 3 * spinorSigns second 3 +
        spinorSigns first 4 * spinorSigns second 4) ^ 2 := by ring
  dsimp only
  rw [hLagrange, ha0, ha1, ha2, ha3, ha4, hb0, hb1, hb2, hb3, hb4]
  ring

private theorem rawFacetPairBivectorNormSquared_on_ridge_and_orthogonal (first second : Fin 32) :
    (facetGramPairing first second = 2 →
      rawFacetPairBivectorNormSquared first second = 16 ∧
      (∑ plane : FiveDimensionalBivectorPlane, (unitTriangleBivector first second plane) ^ 2) = 1) ∧
    (facetGramPairing first second = 0 →
      rawFacetPairBivectorNormSquared first second = 24) := by
  have hGram := imported_orthoplexFacet32_gram_formula first second
  have hLag := rawFacetPairBivectorNormSquared_lagrange first second
  refine ⟨?_, ?_⟩
  · intro hRidge
    have hDot : (∑ k : Fin 5, spinorSigns first k * spinorSigns second k) = 3 := by omega
    have hNorm16 : rawFacetPairBivectorNormSquared first second = 16 := by
      rw [hLag, hDot]; norm_num
    refine ⟨hNorm16, ?_⟩
    have hRewrite :
        (∑ plane : FiveDimensionalBivectorPlane, (unitTriangleBivector first second plane) ^ 2) =
          (rawFacetPairBivectorNormSquared first second : ℚ) / 16 := by
      unfold unitTriangleBivector rawFacetPairBivectorNormSquared
      push_cast
      rw [Finset.sum_div]
      refine Finset.sum_congr rfl fun plane _ => ?_
      ring
    rw [hRewrite, hNorm16]
    norm_num
  · intro hOrth
    have hDot : (∑ k : Fin 5, spinorSigns first k * spinorSigns second k) = 1 := by omega
    rw [hLag, hDot]
    norm_num

private def triangleFlipCoefficient (coordinate : Fin 5)
    (plane : FiveDimensionalBivectorPlane) : ℤ :=
  if plane.1.1 = coordinate then 2 else if plane.1.2 = coordinate then -2 else 0

private def squareFlipCoefficient (flipPlane plane : FiveDimensionalBivectorPlane) : ℤ :=
  if (plane.1.1 = flipPlane.1.1 ∨ plane.1.1 = flipPlane.1.2) ∧
      ¬ (plane.1.2 = flipPlane.1.1 ∨ plane.1.2 = flipPlane.1.2) then 2
  else if (plane.1.2 = flipPlane.1.1 ∨ plane.1.2 = flipPlane.1.2) ∧
      ¬ (plane.1.1 = flipPlane.1.1 ∨ plane.1.1 = flipPlane.1.2) then -2
  else 0

private theorem rawFacetPairBivector_bitFlip_factor (facet : Fin 32) (coordinate : Fin 5)
    (plane : FiveDimensionalBivectorPlane) :
    rawFacetPairBivector facet (bitFlip coordinate facet) plane =
      triangleFlipCoefficient coordinate plane *
        (spinorSigns facet plane.1.1 * spinorSigns facet plane.1.2) := by
  unfold rawFacetPairBivector triangleFlipCoefficient
  rw [spinorBitNat_bitFlip_local, spinorBitNat_bitFlip_local]
  have hNe : plane.1.1 ≠ plane.1.2 := ne_of_lt plane.2
  by_cases hFirst : coordinate = plane.1.1
  · subst hFirst
    simp only [↓reduceIte, hNe]
    ring
  · by_cases hSecond : coordinate = plane.1.2
    · subst hSecond
      simp only [hFirst, Ne.symm hFirst, ↓reduceIte]
      ring
    · simp only [hFirst, hSecond, Ne.symm hFirst, Ne.symm hSecond, ↓reduceIte]
      ring

private theorem rawFacetPairBivector_doubleBitFlip_factor (facet : Fin 32)
    (flipPlane plane : FiveDimensionalBivectorPlane) :
    rawFacetPairBivector facet (bitFlip flipPlane.1.1 (bitFlip flipPlane.1.2 facet)) plane =
      squareFlipCoefficient flipPlane plane *
        (spinorSigns facet plane.1.1 * spinorSigns facet plane.1.2) := by
  rcases flipPlane with ⟨⟨k1, k2⟩, hk⟩
  rcases plane with ⟨⟨p1, p2⟩, hp⟩
  unfold rawFacetPairBivector squareFlipCoefficient
  dsimp only
  rw [spinorBitNat_bitFlip_local, spinorBitNat_bitFlip_local,
    spinorBitNat_bitFlip_local, spinorBitNat_bitFlip_local]
  have hkNe : k1 ≠ k2 := ne_of_lt hk
  have hpNe : p1 ≠ p2 := ne_of_lt hp
  by_cases h11 : k1 = p1
  · subst h11
    have h21 : k2 ≠ k1 := Ne.symm hkNe
    have h12 : k1 ≠ p2 := hpNe
    by_cases h22 : k2 = p2
    · subst h22
      simp only [↓reduceIte, hkNe, Ne.symm hkNe, true_or, or_true, not_true_eq_false, and_false]
      ring
    · simp only [↓reduceIte, h21, h12, h22, Ne.symm h12, Ne.symm h22, true_or, or_self,
        not_false_eq_true, and_self]
      ring
  · by_cases h21 : k2 = p1
    · subst h21
      have h22 : k2 ≠ p2 := hpNe
      by_cases h12 : k1 = p2
      · subst h12
        simp only [↓reduceIte, hkNe, Ne.symm hkNe, true_or, or_true, not_true_eq_false, and_false]
        ring
      · simp only [↓reduceIte, h11, h12, h22, Ne.symm h12, Ne.symm h22, or_true, or_self,
          not_false_eq_true, and_self]
        ring
    · by_cases h12 : k1 = p2
      · subst h12
        have h22 : k2 ≠ k1 := Ne.symm hkNe
        simp only [↓reduceIte, h11, h21, h22, Ne.symm h11, Ne.symm h21, true_or, or_self,
          false_and, not_false_eq_true, and_self]
        ring
      · by_cases h22 : k2 = p2
        · subst h22
          simp only [↓reduceIte, h11, h21, h12, Ne.symm h11, Ne.symm h21, or_true, or_self,
            false_and, not_false_eq_true, and_self]
          ring
        · simp only [↓reduceIte, h11, h21, h12, h22, Ne.symm h11, Ne.symm h21, Ne.symm h12,
            Ne.symm h22, or_self, false_and]
          ring

private theorem double_unordered_bivector_sum (gramValue : ℤ) (hNotSelf : gramValue ≠ 4)
    (firstPlane secondPlane : FiveDimensionalBivectorPlane) :
    2 * (∑ pair ∈ unorderedFacetPairsWithGram gramValue,
          rawFacetPairBivector pair.1 pair.2 firstPlane *
            rawFacetPairBivector pair.1 pair.2 secondPlane) =
      ∑ pair ∈ orderedFacetPairsWithGram gramValue,
        rawFacetPairBivector pair.1 pair.2 firstPlane *
          rawFacetPairBivector pair.1 pair.2 secondPlane := by
  set lower := unorderedFacetPairsWithGram gramValue
  set upper : Finset (Fin 32 × Fin 32) :=
    Finset.univ.filter fun pair =>
      pair.2.val < pair.1.val ∧ facetGramPairing pair.1 pair.2 = gramValue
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
      have hValNeq : pair.1.val ≠ pair.2.val := fun hVal => hNeq (Fin.ext hVal)
      rcases lt_or_gt_of_ne hValNeq with hLt | hGt
      · exact Or.inl ⟨hLt, hGram⟩
      · exact Or.inr ⟨hGt, hGram⟩
  have hSwapEq :
      (∑ pair ∈ upper,
          rawFacetPairBivector pair.1 pair.2 firstPlane *
            rawFacetPairBivector pair.1 pair.2 secondPlane) =
        ∑ pair ∈ lower,
          rawFacetPairBivector pair.1 pair.2 firstPlane *
            rawFacetPairBivector pair.1 pair.2 secondPlane := by
    refine Finset.sum_bij (fun pair _ => (pair.2, pair.1)) ?_ ?_ ?_ ?_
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
    · intro pair _
      unfold rawFacetPairBivector
      ring
  rw [← hUnion, Finset.sum_union hDisjoint, hSwapEq]
  ring

private theorem orderedFacetPairsWithGram_two_sum
    (summand : Fin 32 → Fin 32 → ℤ) :
    (∑ pair ∈ orderedFacetPairsWithGram 2, summand pair.1 pair.2) =
      ∑ facet : Fin 32, ∑ coordinate : Fin 5, summand facet (bitFlip coordinate facet) := by
  rw [← Fintype.sum_prod_type']
  refine (Finset.sum_bij (fun (item : Fin 32 × Fin 5) _ => (item.1, bitFlip item.2 item.1))
    ?_ ?_ ?_ ?_).symm
  · intro ⟨facet, coordinate⟩ _
    simp only [orderedFacetPairsWithGram, Finset.mem_filter, Finset.mem_univ, true_and]
    rw [facetGramPairing_equals_four_minus_twice_hammingDistance]
    have hDiff : facetHammingDistance facet (bitFlip coordinate facet) = 1 := by
      unfold facetHammingDistance
      have hFilt :
          (Finset.univ.filter fun index : Fin 5 =>
            spinorSigns facet index ≠ spinorSigns (bitFlip coordinate facet) index) = {coordinate} := by
        ext index
        simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_singleton,
          spinorBitNat_bitFlip_local]
        by_cases hEq : coordinate = index
        · subst hEq
          simp only [↓reduceIte, iff_true]
          rcases spinorSigns_eq_one_or_neg_one_local facet coordinate with hVal | hVal <;> simp [hVal]
        · simp [hEq, Ne.symm hEq]
      rw [hFilt, Finset.card_singleton]
    rw [hDiff]
    norm_num
  · intro ⟨firstFacet, firstCoordinate⟩ _ ⟨secondFacet, secondCoordinate⟩ _ hPairEq
    have hFacetEq : firstFacet = secondFacet := congrArg Prod.fst hPairEq
    subst hFacetEq
    have hFlipEq : bitFlip firstCoordinate firstFacet = bitFlip secondCoordinate firstFacet :=
      congrArg Prod.snd hPairEq
    have hCoordEq : firstCoordinate = secondCoordinate := by
      by_contra hNe
      have hSign := congrArg (fun x => spinorSigns x firstCoordinate) hFlipEq
      rw [spinorBitNat_bitFlip_local, spinorBitNat_bitFlip_local] at hSign
      simp only [↓reduceIte, Ne.symm hNe] at hSign
      rcases spinorSigns_eq_one_or_neg_one_local firstFacet firstCoordinate with hVal | hVal <;> omega
    subst hCoordEq
    rfl
  · intro ⟨first, second⟩ hMember
    simp only [orderedFacetPairsWithGram, Finset.mem_filter, Finset.mem_univ, true_and] at hMember
    rw [facetGramPairing_equals_four_minus_twice_hammingDistance] at hMember
    have hDistOne : facetHammingDistance first second = 1 := by omega
    rcases Finset.card_eq_one.mp hDistOne with ⟨coordinate, hCoordSet⟩
    refine ⟨(first, coordinate), Finset.mem_univ _, ?_⟩
    dsimp only
    refine Prod.ext rfl ?_
    apply fin32_eq_of_spinorSigns_eq
    intro index
    rw [spinorBitNat_bitFlip_local]
    by_cases hEq : coordinate = index
    · subst hEq
      have hMem : coordinate ∈ Finset.univ.filter
          (fun i : Fin 5 => spinorSigns first i ≠ spinorSigns second i) := by
        rw [hCoordSet]; exact Finset.mem_singleton_self coordinate
      have hNe := (Finset.mem_filter.mp hMem).2
      rcases spinorSigns_eq_one_or_neg_one_local first coordinate with hF | hF <;>
        rcases spinorSigns_eq_one_or_neg_one_local second coordinate with hS | hS <;>
        simp_all
    · have hNotMem : index ∉ Finset.univ.filter
          (fun i : Fin 5 => spinorSigns first i ≠ spinorSigns second i) := by
        rw [hCoordSet]; simp [Ne.symm hEq]
      simp only [Finset.mem_filter, Finset.mem_univ, true_and, not_not] at hNotMem
      simp [hEq, hNotMem]
  · intro _ _
    rfl

private theorem orderedFacetPairsWithGram_zero_sum
    (summand : Fin 32 → Fin 32 → ℤ) :
    (∑ pair ∈ orderedFacetPairsWithGram 0, summand pair.1 pair.2) =
      ∑ facet : Fin 32, ∑ flipPlane : FiveDimensionalBivectorPlane,
        summand facet (bitFlip flipPlane.1.1 (bitFlip flipPlane.1.2 facet)) := by
  rw [← Fintype.sum_prod_type']
  refine (Finset.sum_bij
    (fun (item : Fin 32 × FiveDimensionalBivectorPlane) _ =>
      (item.1, bitFlip item.2.1.1 (bitFlip item.2.1.2 item.1)))
    ?_ ?_ ?_ ?_).symm
  · intro ⟨facet, ⟨⟨firstCoordinate, secondCoordinate⟩, hLt⟩⟩ _
    simp only [orderedFacetPairsWithGram, Finset.mem_filter, Finset.mem_univ, true_and]
    rw [facetGramPairing_equals_four_minus_twice_hammingDistance]
    have hDiff : facetHammingDistance facet (bitFlip firstCoordinate (bitFlip secondCoordinate facet)) = 2 := by
      unfold facetHammingDistance
      have hFilt :
          (Finset.univ.filter fun index : Fin 5 =>
            spinorSigns facet index ≠
              spinorSigns (bitFlip firstCoordinate (bitFlip secondCoordinate facet)) index) =
            {firstCoordinate, secondCoordinate} := by
        ext index
        simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_insert,
          Finset.mem_singleton, spinorBitNat_bitFlip_local]
        have hNe12 : firstCoordinate ≠ secondCoordinate := ne_of_lt hLt
        by_cases h1 : firstCoordinate = index
        · subst h1
          simp only [↓reduceIte, hNe12, Ne.symm hNe12, true_or, iff_true]
          rcases spinorSigns_eq_one_or_neg_one_local facet firstCoordinate with hVal | hVal <;> simp [hVal]
        · by_cases h2 : secondCoordinate = index
          · subst h2
            simp only [h1, ↓reduceIte, or_true, iff_true]
            rcases spinorSigns_eq_one_or_neg_one_local facet secondCoordinate with hVal | hVal <;>
              simp [hVal]
          · simp [h1, h2, Ne.symm h1, Ne.symm h2]
      rw [hFilt, Finset.card_pair (ne_of_lt hLt)]
    rw [hDiff]
    norm_num
  · intro ⟨firstFacet, ⟨⟨a1, b1⟩, h1⟩⟩ _ ⟨secondFacet, ⟨⟨a2, b2⟩, h2⟩⟩ _ hPairEq
    have hFacetEq : firstFacet = secondFacet := congrArg Prod.fst hPairEq
    subst hFacetEq
    have hFlipEq :
        bitFlip a1 (bitFlip b1 firstFacet) = bitFlip a2 (bitFlip b2 firstFacet) :=
      congrArg Prod.snd hPairEq
    have hDiffSetEq : ({a1, b1} : Finset (Fin 5)) = {a2, b2} := by
      ext index
      have hCheck : ∀ (u v : Fin 5), u < v →
          (spinorSigns firstFacet index ≠ spinorSigns (bitFlip u (bitFlip v firstFacet)) index ↔
            index ∈ ({u, v} : Finset (Fin 5))) := by
        intro u v huv
        have huvNe : u ≠ v := ne_of_lt huv
        simp only [spinorBitNat_bitFlip_local, Finset.mem_insert, Finset.mem_singleton]
        by_cases hu : u = index
        · subst hu
          simp only [↓reduceIte, huvNe, Ne.symm huvNe, true_or, iff_true]
          rcases spinorSigns_eq_one_or_neg_one_local firstFacet u with hVal | hVal <;> simp [hVal]
        · by_cases hv : v = index
          · subst hv
            simp only [hu, ↓reduceIte, or_true, iff_true]
            rcases spinorSigns_eq_one_or_neg_one_local firstFacet v with hVal | hVal <;> simp [hVal]
          · simp [hu, hv, Ne.symm hu, Ne.symm hv]
      rw [← hCheck a1 b1 h1, ← hCheck a2 b2 h2, hFlipEq]
    have ha1Mem : a1 ∈ ({a2, b2} : Finset (Fin 5)) := by rw [← hDiffSetEq]; simp
    have hb1Mem : b1 ∈ ({a2, b2} : Finset (Fin 5)) := by rw [← hDiffSetEq]; simp
    simp only [Finset.mem_insert, Finset.mem_singleton] at ha1Mem hb1Mem
    rcases ha1Mem with rfl | rfl <;> rcases hb1Mem with rfl | rfl
    · exact absurd h1 (lt_irrefl _)
    · rfl
    · exact absurd (lt_trans h1 h2) (lt_irrefl _)
    · exact absurd h1 (lt_irrefl _)
  · intro ⟨first, second⟩ hMember
    simp only [orderedFacetPairsWithGram, Finset.mem_filter, Finset.mem_univ, true_and] at hMember
    rw [facetGramPairing_equals_four_minus_twice_hammingDistance] at hMember
    have hDistTwo : facetHammingDistance first second = 2 := by omega
    rcases Finset.card_eq_two.mp hDistTwo with ⟨u, v, huv, hDiffSet⟩
    have hExistsOrdered :
        ∃ (firstCoordinate secondCoordinate : Fin 5) (hLt : firstCoordinate < secondCoordinate),
          (Finset.univ.filter fun index : Fin 5 =>
            spinorSigns first index ≠ spinorSigns second index) = {firstCoordinate, secondCoordinate} := by
      rcases lt_or_gt_of_ne huv with hLt | hGt
      · exact ⟨u, v, hLt, hDiffSet⟩
      · exact ⟨v, u, hGt, by rw [hDiffSet, Finset.pair_comm]⟩
    rcases hExistsOrdered with ⟨firstCoordinate, secondCoordinate, hLt, hSet⟩
    refine ⟨(first, ⟨(firstCoordinate, secondCoordinate), hLt⟩), Finset.mem_univ _, ?_⟩
    dsimp only
    refine Prod.ext rfl ?_
    apply fin32_eq_of_spinorSigns_eq
    intro index
    rw [spinorBitNat_bitFlip_local, spinorBitNat_bitFlip_local]
    have hNe12 : firstCoordinate ≠ secondCoordinate := ne_of_lt hLt
    by_cases h1 : firstCoordinate = index
    · subst h1
      have hMem : firstCoordinate ∈ Finset.univ.filter
          (fun i : Fin 5 => spinorSigns first i ≠ spinorSigns second i) := by
        rw [hSet]; simp
      have hNe := (Finset.mem_filter.mp hMem).2
      simp only [↓reduceIte, Ne.symm hNe12]
      rcases spinorSigns_eq_one_or_neg_one_local first firstCoordinate with hF | hF <;>
        rcases spinorSigns_eq_one_or_neg_one_local second firstCoordinate with hS | hS <;>
        simp_all
    · by_cases h2 : secondCoordinate = index
      · subst h2
        have hMem : secondCoordinate ∈ Finset.univ.filter
            (fun i : Fin 5 => spinorSigns first i ≠ spinorSigns second i) := by
          rw [hSet]; simp
        have hNe := (Finset.mem_filter.mp hMem).2
        simp only [h1, ↓reduceIte]
        rcases spinorSigns_eq_one_or_neg_one_local first secondCoordinate with hF | hF <;>
          rcases spinorSigns_eq_one_or_neg_one_local second secondCoordinate with hS | hS <;>
          simp_all
      · have hNotMem : index ∉ Finset.univ.filter
            (fun i : Fin 5 => spinorSigns first i ≠ spinorSigns second i) := by
          rw [hSet]; simp [Ne.symm h1, Ne.symm h2]
        simp only [Finset.mem_filter, Finset.mem_univ, true_and, not_not] at hNotMem
        simp [h1, h2, hNotMem]
  · intro _ _
    rfl

private theorem triangleFlipCoefficient_square_sum (plane : FiveDimensionalBivectorPlane) :
    (∑ coordinate : Fin 5, (triangleFlipCoefficient coordinate plane) ^ 2) = 8 := by
  revert plane
  decide

private theorem squareFlipCoefficient_square_sum (plane : FiveDimensionalBivectorPlane) :
    (∑ flipPlane : FiveDimensionalBivectorPlane, (squareFlipCoefficient flipPlane plane) ^ 2) = 24 := by
  revert plane
  decide

private theorem triangleBivectorIsotropyTensor_exact
    (firstPlane secondPlane : FiveDimensionalBivectorPlane) :
    triangleBivectorIsotropyTensor firstPlane secondPlane =
      if firstPlane = secondPlane then (1 : ℚ) / 10 else 0 := by
  have hOrderedSum :
      (∑ pair ∈ orderedFacetPairsWithGram 2,
        rawFacetPairBivector pair.1 pair.2 firstPlane *
          rawFacetPairBivector pair.1 pair.2 secondPlane) =
        if firstPlane = secondPlane then 256 else 0 := by
    rw [orderedFacetPairsWithGram_two_sum
      (fun first second =>
        rawFacetPairBivector first second firstPlane *
          rawFacetPairBivector first second secondPlane), Finset.sum_comm]
    have hInner :
        ∀ coordinate : Fin 5,
          (∑ facet : Fin 32,
            rawFacetPairBivector facet (bitFlip coordinate facet) firstPlane *
              rawFacetPairBivector facet (bitFlip coordinate facet) secondPlane) =
            triangleFlipCoefficient coordinate firstPlane *
              triangleFlipCoefficient coordinate secondPlane *
              (if firstPlane = secondPlane then 32 else 0) := by
      intro coordinate
      simp_rw [rawFacetPairBivector_bitFlip_factor]
      have hFactor :
          ∀ facet : Fin 32,
            triangleFlipCoefficient coordinate firstPlane *
                (spinorSigns facet firstPlane.1.1 * spinorSigns facet firstPlane.1.2) *
              (triangleFlipCoefficient coordinate secondPlane *
                (spinorSigns facet secondPlane.1.1 * spinorSigns facet secondPlane.1.2)) =
              (triangleFlipCoefficient coordinate firstPlane *
                triangleFlipCoefficient coordinate secondPlane) *
                ((spinorSigns facet firstPlane.1.1 * spinorSigns facet firstPlane.1.2) *
                  (spinorSigns facet secondPlane.1.1 * spinorSigns facet secondPlane.1.2)) := by
        intro facet; ring
      simp_rw [hFactor, ← Finset.mul_sum, walsh_pair_orthogonality]
    simp_rw [hInner]
    by_cases hEq : firstPlane = secondPlane
    · subst hEq
      simp only [↓reduceIte, ← sq, ← Finset.sum_mul, triangleFlipCoefficient_square_sum]
      norm_num
    · simp [hEq]
  have hUnorderedSum :
      (∑ pair ∈ unorderedFacetPairsWithGram 2,
        rawFacetPairBivector pair.1 pair.2 firstPlane *
          rawFacetPairBivector pair.1 pair.2 secondPlane) =
        if firstPlane = secondPlane then 128 else 0 := by
    have hDbl := double_unordered_bivector_sum 2 (by omega) firstPlane secondPlane
    rw [hOrderedSum] at hDbl
    split_ifs at hDbl ⊢ <;> omega
  unfold triangleBivectorIsotropyTensor unitTriangleBivector
  rw [facet_pair_counts_exact.2.2.2.2.2.2.1]
  have hCastSum :
      (∑ pair ∈ unorderedFacetPairsWithGram 2,
          ((rawFacetPairBivector pair.1 pair.2 firstPlane : ℚ) / 4) *
            ((rawFacetPairBivector pair.1 pair.2 secondPlane : ℚ) / 4)) =
        ((∑ pair ∈ unorderedFacetPairsWithGram 2,
            rawFacetPairBivector pair.1 pair.2 firstPlane *
              rawFacetPairBivector pair.1 pair.2 secondPlane : ℤ) : ℚ) / 16 := by
    push_cast
    rw [Finset.sum_div]
    refine Finset.sum_congr rfl fun pair _ => ?_
    ring
  rw [hCastSum, hUnorderedSum]
  split_ifs <;> norm_num

private theorem octahedralSquareBivectorIsotropyTensor_exact
    (firstPlane secondPlane : FiveDimensionalBivectorPlane) :
    octahedralSquareBivectorIsotropyTensor firstPlane secondPlane =
      if firstPlane = secondPlane then (1 : ℚ) / 10 else 0 := by
  have hOrderedSum :
      (∑ pair ∈ orderedFacetPairsWithGram 0,
        rawFacetPairBivector pair.1 pair.2 firstPlane *
          rawFacetPairBivector pair.1 pair.2 secondPlane) =
        if firstPlane = secondPlane then 768 else 0 := by
    rw [orderedFacetPairsWithGram_zero_sum
      (fun first second =>
        rawFacetPairBivector first second firstPlane *
          rawFacetPairBivector first second secondPlane), Finset.sum_comm]
    have hInner :
        ∀ flipPlane : FiveDimensionalBivectorPlane,
          (∑ facet : Fin 32,
            rawFacetPairBivector facet (bitFlip flipPlane.1.1 (bitFlip flipPlane.1.2 facet)) firstPlane *
              rawFacetPairBivector facet (bitFlip flipPlane.1.1 (bitFlip flipPlane.1.2 facet)) secondPlane) =
            squareFlipCoefficient flipPlane firstPlane *
              squareFlipCoefficient flipPlane secondPlane *
              (if firstPlane = secondPlane then 32 else 0) := by
      intro flipPlane
      simp_rw [rawFacetPairBivector_doubleBitFlip_factor]
      have hFactor :
          ∀ facet : Fin 32,
            squareFlipCoefficient flipPlane firstPlane *
                (spinorSigns facet firstPlane.1.1 * spinorSigns facet firstPlane.1.2) *
              (squareFlipCoefficient flipPlane secondPlane *
                (spinorSigns facet secondPlane.1.1 * spinorSigns facet secondPlane.1.2)) =
              (squareFlipCoefficient flipPlane firstPlane *
                squareFlipCoefficient flipPlane secondPlane) *
                ((spinorSigns facet firstPlane.1.1 * spinorSigns facet firstPlane.1.2) *
                  (spinorSigns facet secondPlane.1.1 * spinorSigns facet secondPlane.1.2)) := by
        intro facet; ring
      simp_rw [hFactor, ← Finset.mul_sum, walsh_pair_orthogonality]
    simp_rw [hInner]
    by_cases hEq : firstPlane = secondPlane
    · subst hEq
      simp only [↓reduceIte, ← sq, ← Finset.sum_mul, squareFlipCoefficient_square_sum]
      norm_num
    · simp [hEq]
  have hUnorderedSum :
      (∑ pair ∈ unorderedFacetPairsWithGram 0,
        rawFacetPairBivector pair.1 pair.2 firstPlane *
          rawFacetPairBivector pair.1 pair.2 secondPlane) =
        if firstPlane = secondPlane then 384 else 0 := by
    have hDbl := double_unordered_bivector_sum 0 (by omega) firstPlane secondPlane
    rw [hOrderedSum] at hDbl
    split_ifs at hDbl ⊢ <;> omega
  unfold octahedralSquareBivectorIsotropyTensor
  rw [facet_pair_counts_exact.2.2.2.2.2.2.2.1]
  have hNorm24 :
      ∀ pair ∈ unorderedFacetPairsWithGram 0,
        (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℚ) = 24 := by
    intro pair hMem
    have hOrth : facetGramPairing pair.1 pair.2 = 0 :=
      (Finset.mem_filter.mp hMem).2.2
    exact_mod_cast (rawFacetPairBivectorNormSquared_on_ridge_and_orthogonal pair.1 pair.2).2 hOrth
  have hCastSum :
      (∑ pair ∈ unorderedFacetPairsWithGram 0,
          ((rawFacetPairBivector pair.1 pair.2 firstPlane : ℚ) *
            (rawFacetPairBivector pair.1 pair.2 secondPlane : ℚ)) /
            (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℚ)) =
        ((∑ pair ∈ unorderedFacetPairsWithGram 0,
            rawFacetPairBivector pair.1 pair.2 firstPlane *
              rawFacetPairBivector pair.1 pair.2 secondPlane : ℤ) : ℚ) / 24 := by
    have hEqSum :
        (∑ pair ∈ unorderedFacetPairsWithGram 0,
          ((rawFacetPairBivector pair.1 pair.2 firstPlane : ℚ) *
            (rawFacetPairBivector pair.1 pair.2 secondPlane : ℚ)) /
            (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℚ)) =
          ∑ pair ∈ unorderedFacetPairsWithGram 0,
            ((rawFacetPairBivector pair.1 pair.2 firstPlane : ℚ) *
              (rawFacetPairBivector pair.1 pair.2 secondPlane : ℚ)) / 24 :=
      Finset.sum_congr rfl fun pair hMem => by rw [hNorm24 pair hMem]
    rw [hEqSum, ← Finset.sum_div]
    push_cast
    rfl
  rw [hCastSum, hUnorderedSum]
  split_ifs <;> norm_num

private theorem triangle_bivector_field_contraction_real
    (field : FiveDimensionalBivectorPlane → ℝ) :
    (∑ pair ∈ unorderedFacetPairsWithGram 2,
      (∑ plane : FiveDimensionalBivectorPlane,
        (unitTriangleBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2) =
      (((unorderedFacetPairsWithGram 2).card : ℝ) / 10) *
        ∑ plane : FiveDimensionalBivectorPlane, (field plane) ^ 2 := by
  have hExpand :
      (∑ pair ∈ unorderedFacetPairsWithGram 2,
        (∑ plane : FiveDimensionalBivectorPlane,
          (unitTriangleBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2) =
        ∑ firstPlane : FiveDimensionalBivectorPlane,
          ∑ secondPlane : FiveDimensionalBivectorPlane,
            field firstPlane * field secondPlane *
              (∑ pair ∈ unorderedFacetPairsWithGram 2,
                (unitTriangleBivector pair.1 pair.2 firstPlane : ℝ) *
                  (unitTriangleBivector pair.1 pair.2 secondPlane : ℝ)) := by
    have hSq :
        ∀ pair : Fin 32 × Fin 32,
          (∑ plane : FiveDimensionalBivectorPlane,
            (unitTriangleBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2 =
            ∑ firstPlane : FiveDimensionalBivectorPlane,
              ∑ secondPlane : FiveDimensionalBivectorPlane,
                field firstPlane * field secondPlane *
                  ((unitTriangleBivector pair.1 pair.2 firstPlane : ℝ) *
                    (unitTriangleBivector pair.1 pair.2 secondPlane : ℝ)) := by
      intro pair
      rw [sq, Finset.sum_mul_sum]
      refine Finset.sum_congr rfl fun firstPlane _ => Finset.sum_congr rfl fun secondPlane _ => ?_
      ring
    simp_rw [hSq]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun firstPlane _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun secondPlane _ => ?_
    rw [Finset.mul_sum]
  have hTensorReal :
      ∀ firstPlane secondPlane : FiveDimensionalBivectorPlane,
        (∑ pair ∈ unorderedFacetPairsWithGram 2,
          (unitTriangleBivector pair.1 pair.2 firstPlane : ℝ) *
            (unitTriangleBivector pair.1 pair.2 secondPlane : ℝ)) =
          ((unorderedFacetPairsWithGram 2).card : ℝ) *
            (if firstPlane = secondPlane then (1 : ℝ) / 10 else 0) := by
    intro firstPlane secondPlane
    have hQ := triangleBivectorIsotropyTensor_exact firstPlane secondPlane
    unfold triangleBivectorIsotropyTensor at hQ
    have hCardPos : ((unorderedFacetPairsWithGram 2).card : ℚ) ≠ 0 := by
      rw [facet_pair_counts_exact.2.2.2.2.2.2.1]; norm_num
    have hSumQ :
        (∑ pair ∈ unorderedFacetPairsWithGram 2,
          unitTriangleBivector pair.1 pair.2 firstPlane *
            unitTriangleBivector pair.1 pair.2 secondPlane) =
          ((unorderedFacetPairsWithGram 2).card : ℚ) *
            (if firstPlane = secondPlane then (1 : ℚ) / 10 else 0) := by
      rw [← hQ]
      field_simp [hCardPos]
    have hCast := congrArg (Rat.cast : ℚ → ℝ) hSumQ
    push_cast at hCast
    split_ifs at hCast ⊢ <;> simpa using hCast
  rw [hExpand]
  simp_rw [hTensorReal]
  have hInner :
      ∀ firstPlane : FiveDimensionalBivectorPlane,
        (∑ secondPlane : FiveDimensionalBivectorPlane,
          field firstPlane * field secondPlane *
            (((unorderedFacetPairsWithGram 2).card : ℝ) *
              if firstPlane = secondPlane then (1 : ℝ) / 10 else 0)) =
          (((unorderedFacetPairsWithGram 2).card : ℝ) / 10) * (field firstPlane) ^ 2 := by
    intro firstPlane
    rw [Finset.sum_eq_single firstPlane]
    · simp only [↓reduceIte]; ring
    · intro secondPlane _ hNe
      simp [Ne.symm hNe]
    · intro hMem
      exact absurd (Finset.mem_univ firstPlane) hMem
  simp_rw [hInner, ← Finset.mul_sum]

private theorem octahedralSquare_bivector_field_contraction_real
    (field : FiveDimensionalBivectorPlane → ℝ) :
    (∑ pair ∈ unorderedFacetPairsWithGram 0,
      (∑ plane : FiveDimensionalBivectorPlane,
        (rawFacetPairBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2 /
        (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℝ)) =
      (((unorderedFacetPairsWithGram 0).card : ℝ) / 10) *
        ∑ plane : FiveDimensionalBivectorPlane, (field plane) ^ 2 := by
  have hExpand :
      (∑ pair ∈ unorderedFacetPairsWithGram 0,
        (∑ plane : FiveDimensionalBivectorPlane,
          (rawFacetPairBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2 /
          (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℝ)) =
        ∑ firstPlane : FiveDimensionalBivectorPlane,
          ∑ secondPlane : FiveDimensionalBivectorPlane,
            field firstPlane * field secondPlane *
              (∑ pair ∈ unorderedFacetPairsWithGram 0,
                ((rawFacetPairBivector pair.1 pair.2 firstPlane : ℝ) *
                  (rawFacetPairBivector pair.1 pair.2 secondPlane : ℝ)) /
                  (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℝ)) := by
    have hSq :
        ∀ pair : Fin 32 × Fin 32,
          (∑ plane : FiveDimensionalBivectorPlane,
            (rawFacetPairBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2 /
            (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℝ) =
            ∑ firstPlane : FiveDimensionalBivectorPlane,
              ∑ secondPlane : FiveDimensionalBivectorPlane,
                field firstPlane * field secondPlane *
                  (((rawFacetPairBivector pair.1 pair.2 firstPlane : ℝ) *
                    (rawFacetPairBivector pair.1 pair.2 secondPlane : ℝ)) /
                    (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℝ)) := by
      intro pair
      rw [sq, Finset.sum_mul_sum, Finset.sum_div]
      refine Finset.sum_congr rfl fun firstPlane _ => ?_
      rw [Finset.sum_div]
      refine Finset.sum_congr rfl fun secondPlane _ => ?_
      ring
    simp_rw [hSq]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun firstPlane _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun secondPlane _ => ?_
    rw [Finset.mul_sum]
  have hTensorReal :
      ∀ firstPlane secondPlane : FiveDimensionalBivectorPlane,
        (∑ pair ∈ unorderedFacetPairsWithGram 0,
          ((rawFacetPairBivector pair.1 pair.2 firstPlane : ℝ) *
            (rawFacetPairBivector pair.1 pair.2 secondPlane : ℝ)) /
            (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℝ)) =
          ((unorderedFacetPairsWithGram 0).card : ℝ) *
            (if firstPlane = secondPlane then (1 : ℝ) / 10 else 0) := by
    intro firstPlane secondPlane
    have hQ := octahedralSquareBivectorIsotropyTensor_exact firstPlane secondPlane
    unfold octahedralSquareBivectorIsotropyTensor at hQ
    have hCardPos : ((unorderedFacetPairsWithGram 0).card : ℚ) ≠ 0 := by
      rw [facet_pair_counts_exact.2.2.2.2.2.2.2.1]; norm_num
    have hSumQ :
        (∑ pair ∈ unorderedFacetPairsWithGram 0,
          ((rawFacetPairBivector pair.1 pair.2 firstPlane : ℚ) *
            (rawFacetPairBivector pair.1 pair.2 secondPlane : ℚ)) /
            (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℚ)) =
          ((unorderedFacetPairsWithGram 0).card : ℚ) *
            (if firstPlane = secondPlane then (1 : ℚ) / 10 else 0) := by
      rw [← hQ]
      field_simp [hCardPos]
    have hCast := congrArg (Rat.cast : ℚ → ℝ) hSumQ
    push_cast at hCast
    split_ifs at hCast ⊢ <;> simpa using hCast
  rw [hExpand]
  simp_rw [hTensorReal]
  have hInner :
      ∀ firstPlane : FiveDimensionalBivectorPlane,
        (∑ secondPlane : FiveDimensionalBivectorPlane,
          field firstPlane * field secondPlane *
            (((unorderedFacetPairsWithGram 0).card : ℝ) *
              if firstPlane = secondPlane then (1 : ℝ) / 10 else 0)) =
          (((unorderedFacetPairsWithGram 0).card : ℝ) / 10) * (field firstPlane) ^ 2 := by
    intro firstPlane
    rw [Finset.sum_eq_single firstPlane]
    · simp only [↓reduceIte]; ring
    · intro secondPlane _ hNe
      simp [Ne.symm hNe]
    · intro hMem
      exact absurd (Finset.mem_univ firstPlane) hMem
  simp_rw [hInner, ← Finset.mul_sum]

private theorem hodge_star_continuum_matching_and_algebra :
    (∀ (cellVolumeFive plaquetteArea colorCount fiveDCouplingSquared : ℝ)
        (field : FiveDimensionalBivectorPlane → ℝ),
        plaquetteArea ≠ 0 → colorCount ≠ 0 → fiveDCouplingSquared ≠ 0 →
        triangleLatticeQuadraticActionPerCell
          (physicalLatticeCouplingFromHodgeStar colorCount fiveDCouplingSquared
            (volumeMatchedFiveDHodgeStar cellVolumeFive (dualTrianglesPerOrthoplexCell : ℝ)
              plaquetteArea))
          plaquetteArea colorCount field =
          continuumFiveDYangMillsActionPerCell cellVolumeFive fiveDCouplingSquared field ∧
        octahedralSquareLatticeQuadraticActionPerCell
          (physicalLatticeCouplingFromHodgeStar colorCount fiveDCouplingSquared
            (volumeMatchedFiveDHodgeStar cellVolumeFive
              (dualOctahedralSquaresPerOrthoplexCell : ℝ) plaquetteArea))
          plaquetteArea colorCount field =
          continuumFiveDYangMillsActionPerCell cellVolumeFive fiveDCouplingSquared field) ∧
    (∀ (cellVolumeFive plaquettesPerCell plaquetteArea colorCount fiveDCouplingSquared : ℝ),
        0 < cellVolumeFive → 0 < plaquettesPerCell → 0 < plaquetteArea →
        0 < colorCount → 0 < fiveDCouplingSquared →
        0 < volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell plaquetteArea ∧
        0 < physicalLatticeCouplingFromHodgeStar colorCount fiveDCouplingSquared
              (volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell plaquetteArea) ∧
        fiveDCouplingSquared =
          2 * colorCount *
            volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell plaquetteArea /
            physicalLatticeCouplingFromHodgeStar colorCount fiveDCouplingSquared
              (volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell plaquetteArea)) ∧
    (∀ (firstVolume secondVolume plaquettesPerCell plaquetteArea : ℝ),
        firstVolume < secondVolume → 0 < plaquettesPerCell → 0 < plaquetteArea →
        volumeMatchedFiveDHodgeStar firstVolume plaquettesPerCell plaquetteArea <
          volumeMatchedFiveDHodgeStar secondVolume plaquettesPerCell plaquetteArea) ∧
    (∀ (cellVolumeFive plaquettesPerCell firstArea secondArea : ℝ),
        0 < cellVolumeFive → 0 < plaquettesPerCell → 0 < firstArea → firstArea < secondArea →
        volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell secondArea <
          volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell firstArea) ∧
    (∀ (colorCount firstCouplingSquared secondCouplingSquared hodgeStar : ℝ),
        0 < colorCount → 0 < hodgeStar →
        0 < firstCouplingSquared → firstCouplingSquared < secondCouplingSquared →
        physicalLatticeCouplingFromHodgeStar colorCount secondCouplingSquared hodgeStar <
          physicalLatticeCouplingFromHodgeStar colorCount firstCouplingSquared hodgeStar) ∧
    (∀ (cellVolumeFive triangleArea squareArea : ℝ),
        cellVolumeFive ≠ 0 → triangleArea ≠ 0 → squareArea ≠ 0 →
        volumeMatchedFiveDHodgeStar cellVolumeFive (dualTrianglesPerOrthoplexCell : ℝ) triangleArea /
          volumeMatchedFiveDHodgeStar cellVolumeFive (dualOctahedralSquaresPerOrthoplexCell : ℝ)
            squareArea =
          (3 / 2 : ℝ) * (squareArea / triangleArea) ^ 2) := by
  have hTriCount : ((unorderedFacetPairsWithGram 2).card : ℝ) = 80 := by
    exact_mod_cast facet_pair_counts_exact.2.2.2.2.2.2.1
  have hSqCount : ((unorderedFacetPairsWithGram 0).card : ℝ) = 160 := by
    exact_mod_cast facet_pair_counts_exact.2.2.2.2.2.2.2.1
  have hTriCell : (dualTrianglesPerOrthoplexCell : ℝ) = (80 : ℝ) / 3 := by
    have hCast := congrArg (Rat.cast : ℚ → ℝ) part_two_incidence_values.2.2.2.2.1
    simpa using hCast
  have hSqCell : (dualOctahedralSquaresPerOrthoplexCell : ℝ) = 40 := by
    have hCast := congrArg (Rat.cast : ℚ → ℝ) part_two_incidence_values.2.2.2.2.2.1
    simpa using hCast
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro cellVolumeFive plaquetteArea colorCount fiveDCouplingSquared field hArea hColor hCoupling
    constructor
    · unfold triangleLatticeQuadraticActionPerCell physicalLatticeCouplingFromHodgeStar
        volumeMatchedFiveDHodgeStar continuumFiveDYangMillsActionPerCell
      have hPull :
          (∑ pair ∈ unorderedFacetPairsWithGram 2,
            (1 / (4 * colorCount)) *
              (plaquetteArea *
                ∑ plane : FiveDimensionalBivectorPlane,
                  (unitTriangleBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2) =
            (plaquetteArea ^ 2 / (4 * colorCount)) *
              ∑ pair ∈ unorderedFacetPairsWithGram 2,
                (∑ plane : FiveDimensionalBivectorPlane,
                  (unitTriangleBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2 := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun pair _ => ?_
        ring
      rw [hPull, triangle_bivector_field_contraction_real, hTriCount, hTriCell]
      field_simp [hArea, hColor, hCoupling]
      ring
    · unfold octahedralSquareLatticeQuadraticActionPerCell physicalLatticeCouplingFromHodgeStar
        volumeMatchedFiveDHodgeStar continuumFiveDYangMillsActionPerCell
      have hPull :
          (∑ pair ∈ unorderedFacetPairsWithGram 0,
            (1 / (4 * colorCount)) *
              (plaquetteArea ^ 2 *
                (∑ plane : FiveDimensionalBivectorPlane,
                  (rawFacetPairBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2 /
                (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℝ))) =
            (plaquetteArea ^ 2 / (4 * colorCount)) *
              ∑ pair ∈ unorderedFacetPairsWithGram 0,
                (∑ plane : FiveDimensionalBivectorPlane,
                  (rawFacetPairBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2 /
                  (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℝ) := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun pair _ => ?_
        ring
      rw [hPull, octahedralSquare_bivector_field_contraction_real, hSqCount, hSqCell]
      field_simp [hArea, hColor, hCoupling]
      ring
  · intro cellVolumeFive plaquettesPerCell plaquetteArea colorCount fiveDCouplingSquared
      hVol hPlaq hArea hColor hCoupling
    have hStarPos : 0 < volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell plaquetteArea := by
      unfold volumeMatchedFiveDHodgeStar
      positivity
    have hBetaPos :
        0 < physicalLatticeCouplingFromHodgeStar colorCount fiveDCouplingSquared
              (volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell plaquetteArea) := by
      unfold physicalLatticeCouplingFromHodgeStar
      positivity
    refine ⟨hStarPos, hBetaPos, ?_⟩
    unfold physicalLatticeCouplingFromHodgeStar
    have hStarNe : volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell plaquetteArea ≠ 0 :=
      ne_of_gt hStarPos
    have hColorNe : colorCount ≠ 0 := ne_of_gt hColor
    have hCouplingNe : fiveDCouplingSquared ≠ 0 := ne_of_gt hCoupling
    field_simp [hStarNe, hColorNe, hCouplingNe]
  · intro firstVolume secondVolume plaquettesPerCell plaquetteArea hVolLt hPlaq hArea
    unfold volumeMatchedFiveDHodgeStar
    have hDenPos : 0 < plaquettesPerCell * plaquetteArea ^ 2 := by positivity
    exact div_lt_div_of_pos_right (by linarith) hDenPos
  · intro cellVolumeFive plaquettesPerCell firstArea secondArea hVol hPlaq hAreaPos hAreaLt
    unfold volumeMatchedFiveDHodgeStar
    have hNumPos : 0 < 10 * cellVolumeFive := by positivity
    have hDen1Pos : 0 < plaquettesPerCell * firstArea ^ 2 := by positivity
    have hSqLt : firstArea ^ 2 < secondArea ^ 2 := by nlinarith
    have hDenLt : plaquettesPerCell * firstArea ^ 2 < plaquettesPerCell * secondArea ^ 2 :=
      mul_lt_mul_of_pos_left hSqLt hPlaq
    exact div_lt_div_of_pos_left hNumPos hDen1Pos hDenLt
  · intro colorCount firstCouplingSquared secondCouplingSquared hodgeStar hColor hStar hFirstPos hLt
    unfold physicalLatticeCouplingFromHodgeStar
    have hNumPos : 0 < 2 * colorCount := by positivity
    have hDivLt : 2 * colorCount / secondCouplingSquared < 2 * colorCount / firstCouplingSquared :=
      div_lt_div_of_pos_left hNumPos hFirstPos hLt
    exact mul_lt_mul_of_pos_right hDivLt hStar
  · intro cellVolumeFive triangleArea squareArea hVol hTriArea hSqArea
    unfold volumeMatchedFiveDHodgeStar
    rw [hTriCell, hSqCell]
    field_simp [hVol, hTriArea, hSqArea]
    ring

private theorem abstract_two_cochain_rank_nullity_and_euler_poincare
    {FieldType C0 C1 C2 : Type*} [Field FieldType]
    [AddCommGroup C0] [Module FieldType C0] [FiniteDimensional FieldType C0]
    [AddCommGroup C1] [Module FieldType C1] [FiniteDimensional FieldType C1]
    [AddCommGroup C2] [Module FieldType C2] [FiniteDimensional FieldType C2]
    (coboundaryZero : C0 →ₗ[FieldType] C1) (coboundaryOne : C1 →ₗ[FieldType] C2)
    (hComplex : coboundaryOne.comp coboundaryZero = 0) :
    let bettiZero := Module.finrank FieldType (LinearMap.ker coboundaryZero)
    let bettiOne :=
      Module.finrank FieldType (LinearMap.ker coboundaryOne) -
        Module.finrank FieldType (LinearMap.range coboundaryZero)
    let bettiTwo :=
      Module.finrank FieldType C2 - Module.finrank FieldType (LinearMap.range coboundaryOne)
    LinearMap.range coboundaryZero ≤ LinearMap.ker coboundaryOne ∧
    Module.finrank FieldType (LinearMap.range coboundaryZero) ≤
      Module.finrank FieldType (LinearMap.ker coboundaryOne) ∧
    (Module.finrank FieldType (LinearMap.range coboundaryOne) : ℤ) + (bettiOne : ℤ) =
      (Module.finrank FieldType C1 : ℤ) - (Module.finrank FieldType C0 : ℤ) + (bettiZero : ℤ) ∧
    (bettiZero : ℤ) - (bettiOne : ℤ) + (bettiTwo : ℤ) =
      (Module.finrank FieldType C0 : ℤ) - (Module.finrank FieldType C1 : ℤ) +
        (Module.finrank FieldType C2 : ℤ) := by
  intro bettiZero bettiOne bettiTwo
  have hSub : LinearMap.range coboundaryZero ≤ LinearMap.ker coboundaryOne := by
    intro element hMem
    rcases hMem with ⟨preimage, rfl⟩
    change coboundaryOne (coboundaryZero preimage) = 0
    have hComp := LinearMap.congr_fun hComplex preimage
    simpa [LinearMap.comp_apply] using hComp
  have hRankLeKer :
      Module.finrank FieldType (LinearMap.range coboundaryZero) ≤
        Module.finrank FieldType (LinearMap.ker coboundaryOne) :=
    Submodule.finrank_mono hSub
  have hRN0 := LinearMap.finrank_range_add_finrank_ker coboundaryZero
  have hRN1 := LinearMap.finrank_range_add_finrank_ker coboundaryOne
  have hRange1Le : Module.finrank FieldType (LinearMap.range coboundaryOne) ≤
      Module.finrank FieldType C2 :=
    Submodule.finrank_le (LinearMap.range coboundaryOne)
  refine ⟨hSub, hRankLeKer, ?_, ?_⟩
  · change (Module.finrank FieldType (LinearMap.range coboundaryOne) : ℤ) +
        ((Module.finrank FieldType (LinearMap.ker coboundaryOne) -
          Module.finrank FieldType (LinearMap.range coboundaryZero) : ℕ) : ℤ) =
      (Module.finrank FieldType C1 : ℤ) - (Module.finrank FieldType C0 : ℤ) +
        (Module.finrank FieldType (LinearMap.ker coboundaryZero) : ℤ)
    omega
  · change (Module.finrank FieldType (LinearMap.ker coboundaryZero) : ℤ) -
        ((Module.finrank FieldType (LinearMap.ker coboundaryOne) -
          Module.finrank FieldType (LinearMap.range coboundaryZero) : ℕ) : ℤ) +
        ((Module.finrank FieldType C2 -
          Module.finrank FieldType (LinearMap.range coboundaryOne) : ℕ) : ℤ) =
      (Module.finrank FieldType C0 : ℤ) - (Module.finrank FieldType C1 : ℤ) +
        (Module.finrank FieldType C2 : ℤ)
    omega

private theorem orthoplex_boundary_and_coboundary_complex_identities :
    orthoplexBoundaryOne.comp orthoplexTriangleBoundaryTwo = 0 ∧
    orthoplexBoundaryOne.comp orthoplexEquatorialFourCycleBoundaryTwo = 0 ∧
    orthoplexTriangleCoboundaryOne.comp orthoplexCoboundaryZero = 0 ∧
    orthoplexEquatorialFourCycleCoboundaryOne.comp orthoplexCoboundaryZero = 0 := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · apply LinearMap.ext
    intro chain
    funext vertex
    simp only [LinearMap.comp_apply, LinearMap.zero_apply, Pi.zero_apply,
      orthoplexBoundaryOne, orthoplexTriangleBoundaryTwo, LinearMap.coe_mk, AddHom.coe_mk]
    have hRewrite :
        ∀ edge : D5EdgeIndex,
          (if orthoplexEdgeTarget edge = vertex then
              ∑ triangle : OrthoplexTriangleIndex,
                ((if orthoplexTriangleFirstEdge triangle = edge then chain triangle else 0) +
                (if orthoplexTriangleSecondEdge triangle = edge then chain triangle else 0) -
                (if orthoplexTriangleThirdEdge triangle = edge then chain triangle else 0))
            else 0) -
          (if orthoplexEdgeSource edge = vertex then
              ∑ triangle : OrthoplexTriangleIndex,
                ((if orthoplexTriangleFirstEdge triangle = edge then chain triangle else 0) +
                (if orthoplexTriangleSecondEdge triangle = edge then chain triangle else 0) -
                (if orthoplexTriangleThirdEdge triangle = edge then chain triangle else 0))
            else 0) =
          ∑ triangle : OrthoplexTriangleIndex,
            ((if orthoplexEdgeTarget edge = vertex then (1 : ℚ) else 0) -
              (if orthoplexEdgeSource edge = vertex then (1 : ℚ) else 0)) *
            ((if orthoplexTriangleFirstEdge triangle = edge then chain triangle else 0) +
              (if orthoplexTriangleSecondEdge triangle = edge then chain triangle else 0) -
              (if orthoplexTriangleThirdEdge triangle = edge then chain triangle else 0)) := by
      intro edge
      rw [← Finset.mul_sum]
      split_ifs <;> ring
    simp_rw [hRewrite]
    rw [Finset.sum_comm]
    refine Finset.sum_eq_zero fun triangle _ => ?_
    have hSplit :
        (∑ edge : D5EdgeIndex,
          ((if orthoplexEdgeTarget edge = vertex then (1 : ℚ) else 0) -
            (if orthoplexEdgeSource edge = vertex then (1 : ℚ) else 0)) *
          ((if orthoplexTriangleFirstEdge triangle = edge then chain triangle else 0) +
            (if orthoplexTriangleSecondEdge triangle = edge then chain triangle else 0) -
            (if orthoplexTriangleThirdEdge triangle = edge then chain triangle else 0))) =
        (∑ edge : D5EdgeIndex,
          if orthoplexTriangleFirstEdge triangle = edge then
            ((if orthoplexEdgeTarget edge = vertex then (1 : ℚ) else 0) -
              (if orthoplexEdgeSource edge = vertex then (1 : ℚ) else 0)) * chain triangle
          else 0) +
        (∑ edge : D5EdgeIndex,
          if orthoplexTriangleSecondEdge triangle = edge then
            ((if orthoplexEdgeTarget edge = vertex then (1 : ℚ) else 0) -
              (if orthoplexEdgeSource edge = vertex then (1 : ℚ) else 0)) * chain triangle
          else 0) -
        (∑ edge : D5EdgeIndex,
          if orthoplexTriangleThirdEdge triangle = edge then
            ((if orthoplexEdgeTarget edge = vertex then (1 : ℚ) else 0) -
              (if orthoplexEdgeSource edge = vertex then (1 : ℚ) else 0)) * chain triangle
          else 0) := by
      rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun edge _ => ?_
      split_ifs <;> ring
    rw [hSplit, Finset.sum_ite_eq, Finset.sum_ite_eq, Finset.sum_ite_eq]
    simp only [Finset.mem_univ, ↓reduceIte, orthoplexEdgeTarget, orthoplexEdgeSource,
      orthoplexTriangleFirstEdge, orthoplexTriangleSecondEdge, orthoplexTriangleThirdEdge]
    by_cases h1 : (triangle.1.1.1, triangle.2.1) = vertex <;>
      by_cases h2 : (triangle.1.1.2.1, triangle.2.2.1) = vertex <;>
      by_cases h3 : (triangle.1.1.2.2, triangle.2.2.2) = vertex <;>
      simp [h1, h2, h3]
  · apply LinearMap.ext
    intro chain
    funext vertex
    simp only [LinearMap.comp_apply, LinearMap.zero_apply, Pi.zero_apply,
      orthoplexBoundaryOne, orthoplexEquatorialFourCycleBoundaryTwo,
      LinearMap.coe_mk, AddHom.coe_mk]
    have hRewrite :
        ∀ edge : D5EdgeIndex,
          (if orthoplexEdgeTarget edge = vertex then
              ∑ plane : FiveDimensionalBivectorPlane,
                ((if (plane, true, true) = edge then chain plane else 0) -
                (if (plane, false, true) = edge then chain plane else 0) +
                (if (plane, false, false) = edge then chain plane else 0) -
                (if (plane, true, false) = edge then chain plane else 0))
            else 0) -
          (if orthoplexEdgeSource edge = vertex then
              ∑ plane : FiveDimensionalBivectorPlane,
                ((if (plane, true, true) = edge then chain plane else 0) -
                (if (plane, false, true) = edge then chain plane else 0) +
                (if (plane, false, false) = edge then chain plane else 0) -
                (if (plane, true, false) = edge then chain plane else 0))
            else 0) =
          ∑ plane : FiveDimensionalBivectorPlane,
            ((if orthoplexEdgeTarget edge = vertex then (1 : ℚ) else 0) -
              (if orthoplexEdgeSource edge = vertex then (1 : ℚ) else 0)) *
            ((if (plane, true, true) = edge then chain plane else 0) -
              (if (plane, false, true) = edge then chain plane else 0) +
              (if (plane, false, false) = edge then chain plane else 0) -
              (if (plane, true, false) = edge then chain plane else 0)) := by
      intro edge
      rw [← Finset.mul_sum]
      split_ifs <;> ring
    simp_rw [hRewrite]
    rw [Finset.sum_comm]
    refine Finset.sum_eq_zero fun plane _ => ?_
    have hSplit :
        (∑ edge : D5EdgeIndex,
          ((if orthoplexEdgeTarget edge = vertex then (1 : ℚ) else 0) -
            (if orthoplexEdgeSource edge = vertex then (1 : ℚ) else 0)) *
          ((if (plane, true, true) = edge then chain plane else 0) -
            (if (plane, false, true) = edge then chain plane else 0) +
            (if (plane, false, false) = edge then chain plane else 0) -
            (if (plane, true, false) = edge then chain plane else 0))) =
        (∑ edge : D5EdgeIndex,
          if (plane, true, true) = edge then
            ((if orthoplexEdgeTarget edge = vertex then (1 : ℚ) else 0) -
              (if orthoplexEdgeSource edge = vertex then (1 : ℚ) else 0)) * chain plane
          else 0) -
        (∑ edge : D5EdgeIndex,
          if (plane, false, true) = edge then
            ((if orthoplexEdgeTarget edge = vertex then (1 : ℚ) else 0) -
              (if orthoplexEdgeSource edge = vertex then (1 : ℚ) else 0)) * chain plane
          else 0) +
        (∑ edge : D5EdgeIndex,
          if (plane, false, false) = edge then
            ((if orthoplexEdgeTarget edge = vertex then (1 : ℚ) else 0) -
              (if orthoplexEdgeSource edge = vertex then (1 : ℚ) else 0)) * chain plane
          else 0) -
        (∑ edge : D5EdgeIndex,
          if (plane, true, false) = edge then
            ((if orthoplexEdgeTarget edge = vertex then (1 : ℚ) else 0) -
              (if orthoplexEdgeSource edge = vertex then (1 : ℚ) else 0)) * chain plane
          else 0) := by
      rw [← Finset.sum_sub_distrib, ← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun edge _ => ?_
      split_ifs <;> ring
    rw [hSplit, Finset.sum_ite_eq, Finset.sum_ite_eq, Finset.sum_ite_eq, Finset.sum_ite_eq]
    simp only [Finset.mem_univ, ↓reduceIte, orthoplexEdgeTarget, orthoplexEdgeSource]
    by_cases h1 : (plane.1.1, true) = vertex <;>
      by_cases h2 : (plane.1.2, true) = vertex <;>
      by_cases h3 : (plane.1.1, false) = vertex <;>
      by_cases h4 : (plane.1.2, false) = vertex <;>
      simp [h1, h2, h3, h4]
  · apply LinearMap.ext
    intro potential
    funext triangle
    simp only [LinearMap.comp_apply, LinearMap.zero_apply, Pi.zero_apply,
      orthoplexTriangleCoboundaryOne, orthoplexCoboundaryZero, LinearMap.coe_mk, AddHom.coe_mk,
      orthoplexEdgeTarget, orthoplexEdgeSource, orthoplexTriangleFirstEdge,
      orthoplexTriangleSecondEdge, orthoplexTriangleThirdEdge]
    ring
  · apply LinearMap.ext
    intro potential
    funext plane
    simp only [LinearMap.comp_apply, LinearMap.zero_apply, Pi.zero_apply,
      orthoplexEquatorialFourCycleCoboundaryOne, orthoplexCoboundaryZero,
      LinearMap.coe_mk, AddHom.coe_mk, orthoplexEdgeTarget, orthoplexEdgeSource]
    ring

private theorem orthoplex_cohomology_three_cycle_versus_equatorial_four_cycle :
    Fintype.card OrthoplexVertexIndex = 10 ∧
    Fintype.card D5EdgeIndex = 40 ∧
    Fintype.card OrthoplexTriangleIndex = 80 ∧
    Fintype.card FiveDimensionalBivectorPlane = 10 ∧
    Module.finrank ℚ (LinearMap.ker orthoplexCoboundaryZero) = 1 ∧
    Module.finrank ℚ (LinearMap.range orthoplexCoboundaryZero) = 9 ∧
    LinearMap.ker orthoplexTriangleCoboundaryOne = LinearMap.range orthoplexCoboundaryZero ∧
    Module.finrank ℚ (LinearMap.range orthoplexTriangleCoboundaryOne) = 31 ∧
    Module.finrank ℚ (LinearMap.ker orthoplexTriangleCoboundaryOne) -
      Module.finrank ℚ (LinearMap.range orthoplexCoboundaryZero) = 0 ∧
    Module.finrank ℚ (OrthoplexTriangleIndex → ℚ) -
      Module.finrank ℚ (LinearMap.range orthoplexTriangleCoboundaryOne) = 49 ∧
    Module.finrank ℚ (LinearMap.range orthoplexEquatorialFourCycleCoboundaryOne) = 10 ∧
    Module.finrank ℚ (LinearMap.ker orthoplexEquatorialFourCycleCoboundaryOne) -
      Module.finrank ℚ (LinearMap.range orthoplexCoboundaryZero) = 21 ∧
    Module.finrank ℚ (FiveDimensionalBivectorPlane → ℚ) -
      Module.finrank ℚ (LinearMap.range orthoplexEquatorialFourCycleCoboundaryOne) = 0 ∧
    orthoplexEquatorialFourCycleCoboundaryOne orthoplexUniformEdgeCochain = 0 ∧
    orthoplexUniformEdgeCochain ∉ LinearMap.range orthoplexCoboundaryZero ∧
    (∀ triangle : OrthoplexTriangleIndex,
      orthoplexTriangleCoboundaryOne orthoplexUniformEdgeCochain triangle = 1) := by
  have hCardV : Fintype.card OrthoplexVertexIndex = 10 := by decide
  have hCardE : Fintype.card D5EdgeIndex = 40 := by decide
  have hCardT : Fintype.card OrthoplexTriangleIndex = 80 := by decide
  have hCardP : Fintype.card FiveDimensionalBivectorPlane = 10 := by decide
  have hDimV : Module.finrank ℚ (OrthoplexVertexIndex → ℚ) = 10 := by
    rw [Module.finrank_pi ℚ, hCardV]
  have hDimE : Module.finrank ℚ (D5EdgeIndex → ℚ) = 40 := by
    rw [Module.finrank_pi ℚ, hCardE]
  have hDimT : Module.finrank ℚ (OrthoplexTriangleIndex → ℚ) = 80 := by
    rw [Module.finrank_pi ℚ, hCardT]
  have hDimP : Module.finrank ℚ (FiveDimensionalBivectorPlane → ℚ) = 10 := by
    rw [Module.finrank_pi ℚ, hCardP]
  have hKerD0Eq :
      LinearMap.ker orthoplexCoboundaryZero =
        Submodule.span ℚ ({(fun _ : OrthoplexVertexIndex => (1 : ℚ))} :
          Set (OrthoplexVertexIndex → ℚ)) := by
    ext potential
    simp only [LinearMap.mem_ker, Submodule.mem_span_singleton]
    constructor
    · intro hZero
      refine ⟨potential (0, true), ?_⟩
      funext ⟨coordinate, sign⟩
      simp only [Pi.smul_apply, smul_eq_mul, mul_one]
      by_cases hCoordZero : coordinate = 0
      · subst hCoordZero
        cases sign
        · have hEdge1 := congrFun hZero (⟨(0, 1), by decide⟩, true, true)
          have hEdge2 := congrFun hZero (⟨(0, 1), by decide⟩, false, true)
          simp only [orthoplexCoboundaryZero, LinearMap.coe_mk, AddHom.coe_mk,
            orthoplexEdgeTarget, orthoplexEdgeSource, Pi.zero_apply] at hEdge1 hEdge2
          linarith
        · rfl
      · have hPos : (0 : Fin 5) < coordinate := Fin.pos_of_ne_zero hCoordZero
        have hEdge := congrFun hZero (⟨(0, coordinate), hPos⟩, true, sign)
        simp only [orthoplexCoboundaryZero, LinearMap.coe_mk, AddHom.coe_mk,
          orthoplexEdgeTarget, orthoplexEdgeSource, Pi.zero_apply] at hEdge
        linarith
    · rintro ⟨scalar, rfl⟩
      funext edge
      simp only [orthoplexCoboundaryZero, LinearMap.coe_mk, AddHom.coe_mk,
        Pi.smul_apply, smul_eq_mul, mul_one, Pi.zero_apply]
      ring
  have hOneNeZero : (fun _ : OrthoplexVertexIndex => (1 : ℚ)) ≠ 0 := by
    intro hEq
    have hAt := congrFun hEq (0, true)
    norm_num at hAt
  have hBettiZero : Module.finrank ℚ (LinearMap.ker orthoplexCoboundaryZero) = 1 := by
    rw [hKerD0Eq, finrank_span_singleton hOneNeZero]
  have hRankD0 : Module.finrank ℚ (LinearMap.range orthoplexCoboundaryZero) = 9 := by
    have hRN0 := LinearMap.finrank_range_add_finrank_ker orthoplexCoboundaryZero
    rw [hDimV, hBettiZero] at hRN0
    omega
  have hKerTriEqRange :
      LinearMap.ker orthoplexTriangleCoboundaryOne = LinearMap.range orthoplexCoboundaryZero := by
    apply le_antisymm
    · intro cochain hClosed
      rw [LinearMap.mem_ker] at hClosed
      let potential : OrthoplexVertexIndex → ℚ := fun vertex =>
        if hZero : vertex.1 = 0 then
          if vertex.2 then 0
          else cochain (⟨(0, 1), by decide⟩, true, true) -
            cochain (⟨(0, 1), by decide⟩, false, true)
        else
          cochain (⟨(0, vertex.1), Fin.pos_of_ne_zero hZero⟩, true, vertex.2)
      refine ⟨potential, ?_⟩
      funext ⟨⟨⟨a, b⟩, hab⟩, sa, sb⟩
      simp only [orthoplexCoboundaryZero, LinearMap.coe_mk, AddHom.coe_mk,
        orthoplexEdgeTarget, orthoplexEdgeSource]
      have hbNeZero : b ≠ 0 := by
        intro hb0
        subst hb0
        exact absurd hab (Fin.not_lt_zero _)
      have hbPos : (0 : Fin 5) < b := Fin.pos_of_ne_zero hbNeZero
      by_cases haZero : a = 0
      · subst haZero
        cases sa
        · by_cases hbOne : b = 1
          · subst hbOne
            cases sb
            · have hTri1 :=
                congrFun hClosed (⟨(0, 1, 2), by decide, by decide⟩, true, false, true)
              have hTri2 :=
                congrFun hClosed (⟨(0, 1, 2), by decide, by decide⟩, false, false, true)
              have hTri3 :=
                congrFun hClosed (⟨(0, 1, 2), by decide, by decide⟩, true, true, true)
              have hTri4 :=
                congrFun hClosed (⟨(0, 1, 2), by decide, by decide⟩, false, true, true)
              simp only [orthoplexTriangleCoboundaryOne, LinearMap.coe_mk, AddHom.coe_mk,
                orthoplexTriangleFirstEdge, orthoplexTriangleSecondEdge,
                orthoplexTriangleThirdEdge, Pi.zero_apply] at hTri1 hTri2 hTri3 hTri4
              simp only [potential, hbNeZero, ↓reduceDIte, Bool.false_eq_true, ↓reduceIte]
              linarith
            · simp only [potential, hbNeZero, ↓reduceDIte, Bool.false_eq_true, ↓reduceIte]
              ring
          · have hOneLtB : (1 : Fin 5) < b := by
              have hbVal : 0 < b.val := hbPos
              have hbNe1 : b.val ≠ 1 := fun h => hbOne (Fin.ext h)
              exact show (1 : ℕ) < b.val by omega
            have hTri1 :=
              congrFun hClosed (⟨(0, 1, b), show (0 : Fin 5) < 1 by decide, hOneLtB⟩, true, true, sb)
            have hTri2 :=
              congrFun hClosed (⟨(0, 1, b), show (0 : Fin 5) < 1 by decide, hOneLtB⟩, false, true, sb)
            simp only [orthoplexTriangleCoboundaryOne, LinearMap.coe_mk, AddHom.coe_mk,
              orthoplexTriangleFirstEdge, orthoplexTriangleSecondEdge,
              orthoplexTriangleThirdEdge, Pi.zero_apply] at hTri1 hTri2
            simp only [potential, hbNeZero, ↓reduceDIte, Bool.false_eq_true, ↓reduceIte]
            linarith
        · simp only [potential, hbNeZero, ↓reduceDIte, ↓reduceIte]
          ring
      · have haPos : (0 : Fin 5) < a := Fin.pos_of_ne_zero haZero
        have hTri := congrFun hClosed (⟨(0, a, b), haPos, hab⟩, true, sa, sb)
        simp only [orthoplexTriangleCoboundaryOne, LinearMap.coe_mk, AddHom.coe_mk,
          orthoplexTriangleFirstEdge, orthoplexTriangleSecondEdge,
          orthoplexTriangleThirdEdge, Pi.zero_apply] at hTri
        simp only [potential, haZero, hbNeZero, ↓reduceDIte]
        linarith
    · exact (abstract_two_cochain_rank_nullity_and_euler_poincare
        orthoplexCoboundaryZero orthoplexTriangleCoboundaryOne
        orthoplex_boundary_and_coboundary_complex_identities.2.2.1).1
  have hRankTri : Module.finrank ℚ (LinearMap.range orthoplexTriangleCoboundaryOne) = 31 := by
    have hRN := LinearMap.finrank_range_add_finrank_ker orthoplexTriangleCoboundaryOne
    rw [hKerTriEqRange, hRankD0, hDimE] at hRN
    omega
  have hBetti1Tri :
      Module.finrank ℚ (LinearMap.ker orthoplexTriangleCoboundaryOne) -
        Module.finrank ℚ (LinearMap.range orthoplexCoboundaryZero) = 0 := by
    rw [hKerTriEqRange]
    omega
  have hBetti2Tri :
      Module.finrank ℚ (OrthoplexTriangleIndex → ℚ) -
        Module.finrank ℚ (LinearMap.range orthoplexTriangleCoboundaryOne) = 49 := by
    rw [hDimT, hRankTri]
  have hEquatSurjective :
      LinearMap.range orthoplexEquatorialFourCycleCoboundaryOne = ⊤ := by
    rw [eq_top_iff]
    intro target _
    let sectionCochain : D5EdgeIndex → ℚ := fun edge =>
      if edge.2.1 = true ∧ edge.2.2 = true then target edge.1 else 0
    refine ⟨sectionCochain, ?_⟩
    funext plane
    simp [orthoplexEquatorialFourCycleCoboundaryOne, sectionCochain]
  have hRankEquat :
      Module.finrank ℚ (LinearMap.range orthoplexEquatorialFourCycleCoboundaryOne) = 10 := by
    rw [hEquatSurjective, finrank_top, hDimP]
  have hKerEquat :
      Module.finrank ℚ (LinearMap.ker orthoplexEquatorialFourCycleCoboundaryOne) = 30 := by
    have hRN := LinearMap.finrank_range_add_finrank_ker orthoplexEquatorialFourCycleCoboundaryOne
    rw [hRankEquat, hDimE] at hRN
    omega
  have hBetti1Equat :
      Module.finrank ℚ (LinearMap.ker orthoplexEquatorialFourCycleCoboundaryOne) -
        Module.finrank ℚ (LinearMap.range orthoplexCoboundaryZero) = 21 := by
    rw [hKerEquat, hRankD0]
  have hBetti2Equat :
      Module.finrank ℚ (FiveDimensionalBivectorPlane → ℚ) -
        Module.finrank ℚ (LinearMap.range orthoplexEquatorialFourCycleCoboundaryOne) = 0 := by
    rw [hDimP, hRankEquat]
  have hUniformFlatEquat :
      orthoplexEquatorialFourCycleCoboundaryOne orthoplexUniformEdgeCochain = 0 := by
    funext plane
    simp only [orthoplexEquatorialFourCycleCoboundaryOne, orthoplexUniformEdgeCochain,
      LinearMap.coe_mk, AddHom.coe_mk, Pi.zero_apply]
    ring
  have hUniformPinnedTri :
      ∀ triangle : OrthoplexTriangleIndex,
        orthoplexTriangleCoboundaryOne orthoplexUniformEdgeCochain triangle = 1 := by
    intro triangle
    simp only [orthoplexTriangleCoboundaryOne, orthoplexUniformEdgeCochain,
      LinearMap.coe_mk, AddHom.coe_mk]
    ring
  have hUniformNotPureGauge :
      orthoplexUniformEdgeCochain ∉ LinearMap.range orthoplexCoboundaryZero := by
    intro hInRange
    have hInKer : orthoplexUniformEdgeCochain ∈ LinearMap.ker orthoplexTriangleCoboundaryOne := by
      rw [hKerTriEqRange]; exact hInRange
    have hZeroAt := congrFun (LinearMap.mem_ker.mp hInKer)
      (⟨(0, 1, 2), by decide, by decide⟩, true, true, true)
    have hOneAt := hUniformPinnedTri (⟨(0, 1, 2), by decide, by decide⟩, true, true, true)
    rw [hOneAt] at hZeroAt
    norm_num at hZeroAt
  exact ⟨hCardV, hCardE, hCardT, hCardP, hBettiZero, hRankD0, hKerTriEqRange, hRankTri,
    hBetti1Tri, hBetti2Tri, hRankEquat, hBetti1Equat, hBetti2Equat,
    hUniformFlatEquat, hUniformNotPureGauge, hUniformPinnedTri⟩

private theorem zmod_two_odd_cycle_flat_mode_obstruction
    {Vertex Edge : Type*} (source target : Edge → Vertex)
    (firstVertex secondVertex thirdVertex : Vertex)
    (firstEdge secondEdge thirdEdge : Edge)
    (hFirstEdge :
      (source firstEdge = firstVertex ∧ target firstEdge = secondVertex) ∨
      (source firstEdge = secondVertex ∧ target firstEdge = firstVertex))
    (hSecondEdge :
      (source secondEdge = secondVertex ∧ target secondEdge = thirdVertex) ∨
      (source secondEdge = thirdVertex ∧ target secondEdge = secondVertex))
    (hThirdEdge :
      (source thirdEdge = thirdVertex ∧ target thirdEdge = firstVertex) ∨
      (source thirdEdge = firstVertex ∧ target thirdEdge = thirdVertex)) :
    (∀ edge0 edge1 edge2 edge3 : Edge,
      uniformZModTwoEdgeCochain edge0 + uniformZModTwoEdgeCochain edge1 +
        uniformZModTwoEdgeCochain edge2 + uniformZModTwoEdgeCochain edge3 = (0 : ZMod 2)) ∧
    uniformZModTwoEdgeCochain firstEdge + uniformZModTwoEdgeCochain secondEdge +
      uniformZModTwoEdgeCochain thirdEdge = (1 : ZMod 2) ∧
    (∀ potential : Vertex → ZMod 2,
      zmodTwoGraphCoboundaryZero source target potential firstEdge +
        zmodTwoGraphCoboundaryZero source target potential secondEdge +
        zmodTwoGraphCoboundaryZero source target potential thirdEdge = (0 : ZMod 2) ∧
      uniformZModTwoEdgeCochain ≠ zmodTwoGraphCoboundaryZero source target potential) ∧
    (∀ gaugeSign : Vertex → ℤ, (∀ vertex : Vertex, (gaugeSign vertex) ^ 2 = 1) →
      (∀ edge0 edge1 edge2 edge3 : Edge, ((-1 : ℤ) * (-1) * (-1) * (-1)) = 1 ∧
        edge0 = edge0 ∧ edge1 = edge1 ∧ edge2 = edge2 ∧ edge3 = edge3) ∧
      ((-1 : ℤ) * (-1) * (-1) = -1) ∧
      ¬ (∀ edge : Edge, gaugeSign (target edge) * gaugeSign (source edge) = -1)) := by
  have hFourFlat :
      ∀ edge0 edge1 edge2 edge3 : Edge,
        uniformZModTwoEdgeCochain edge0 + uniformZModTwoEdgeCochain edge1 +
          uniformZModTwoEdgeCochain edge2 + uniformZModTwoEdgeCochain edge3 = (0 : ZMod 2) := by
    intro _ _ _ _
    unfold uniformZModTwoEdgeCochain
    decide
  have hThreeCurved :
      uniformZModTwoEdgeCochain firstEdge + uniformZModTwoEdgeCochain secondEdge +
        uniformZModTwoEdgeCochain thirdEdge = (1 : ZMod 2) := by
    unfold uniformZModTwoEdgeCochain
    decide
  have hCharTwoSub : ∀ x y : ZMod 2, x - y = y - x := by decide
  have hPotentialCycle :
      ∀ potential : Vertex → ZMod 2,
        zmodTwoGraphCoboundaryZero source target potential firstEdge +
          zmodTwoGraphCoboundaryZero source target potential secondEdge +
          zmodTwoGraphCoboundaryZero source target potential thirdEdge = (0 : ZMod 2) := by
    intro potential
    unfold zmodTwoGraphCoboundaryZero
    have hE1 :
        potential (target firstEdge) - potential (source firstEdge) =
          potential secondVertex - potential firstVertex := by
      rcases hFirstEdge with ⟨hS, hT⟩ | ⟨hS, hT⟩
      · rw [hS, hT]
      · rw [hS, hT]; exact hCharTwoSub _ _
    have hE2 :
        potential (target secondEdge) - potential (source secondEdge) =
          potential thirdVertex - potential secondVertex := by
      rcases hSecondEdge with ⟨hS, hT⟩ | ⟨hS, hT⟩
      · rw [hS, hT]
      · rw [hS, hT]; exact hCharTwoSub _ _
    have hE3 :
        potential (target thirdEdge) - potential (source thirdEdge) =
          potential firstVertex - potential thirdVertex := by
      rcases hThirdEdge with ⟨hS, hT⟩ | ⟨hS, hT⟩
      · rw [hS, hT]
      · rw [hS, hT]; exact hCharTwoSub _ _
    rw [hE1, hE2, hE3]
    ring
  refine ⟨hFourFlat, hThreeCurved, ?_, ?_⟩
  · intro potential
    refine ⟨hPotentialCycle potential, ?_⟩
    intro hEq
    have hSumEq :
        uniformZModTwoEdgeCochain firstEdge + uniformZModTwoEdgeCochain secondEdge +
          uniformZModTwoEdgeCochain thirdEdge =
          zmodTwoGraphCoboundaryZero source target potential firstEdge +
            zmodTwoGraphCoboundaryZero source target potential secondEdge +
            zmodTwoGraphCoboundaryZero source target potential thirdEdge := by
      rw [hEq]
    rw [hThreeCurved, hPotentialCycle potential] at hSumEq
    exact absurd hSumEq (by decide)
  · intro gaugeSign hUnit
    refine ⟨fun _ _ _ _ => ⟨by norm_num, rfl, rfl, rfl, rfl⟩, by norm_num, ?_⟩
    intro hAllNegOne
    have hProd1 : gaugeSign firstVertex * gaugeSign secondVertex = -1 := by
      have hAt := hAllNegOne firstEdge
      rcases hFirstEdge with ⟨hS, hT⟩ | ⟨hS, hT⟩
      · rw [hS, hT] at hAt; linarith
      · rw [hS, hT] at hAt; linarith
    have hProd2 : gaugeSign secondVertex * gaugeSign thirdVertex = -1 := by
      have hAt := hAllNegOne secondEdge
      rcases hSecondEdge with ⟨hS, hT⟩ | ⟨hS, hT⟩
      · rw [hS, hT] at hAt; linarith
      · rw [hS, hT] at hAt; linarith
    have hProd3 : gaugeSign thirdVertex * gaugeSign firstVertex = -1 := by
      have hAt := hAllNegOne thirdEdge
      rcases hThirdEdge with ⟨hS, hT⟩ | ⟨hS, hT⟩
      · rw [hS, hT] at hAt; linarith
      · rw [hS, hT] at hAt; linarith
    have hProdAll :
        (gaugeSign firstVertex * gaugeSign secondVertex) *
          (gaugeSign secondVertex * gaugeSign thirdVertex) *
          (gaugeSign thirdVertex * gaugeSign firstVertex) = -1 := by
      rw [hProd1, hProd2, hProd3]; norm_num
    have hSqProd :
        (gaugeSign firstVertex * gaugeSign secondVertex) *
          (gaugeSign secondVertex * gaugeSign thirdVertex) *
          (gaugeSign thirdVertex * gaugeSign firstVertex) =
          (gaugeSign firstVertex) ^ 2 * (gaugeSign secondVertex) ^ 2 *
            (gaugeSign thirdVertex) ^ 2 := by ring
    rw [hSqProd, hUnit firstVertex, hUnit secondVertex, hUnit thirdVertex] at hProdAll
    norm_num at hProdAll

/--
Scope: Formalizes the exact rational `W(B₅)` `10 × 10` bivector isotropy, the algebraic 5D
Hodge-star coupling-matching law, and the exact boundary/cohomology identities of the 5-orthoplex:
1. Exact rational `W(B₅)` `10 × 10` bivector isotropy on BOTH the `80` dual ridge triangles
   (`G = 2`, squared bivector norm `16 = 4²`, exact rational unit bivectors `unitTriangleBivector`)
   and the `160` dual octahedral 4-cycles (`G = 0`, squared bivector norm `24`): proves
   `triangleBivectorIsotropyTensor I J = (1 / 10) δ_{IJ}`,
   `octahedralSquareBivectorIsotropyTensor I J = (1 / 10) δ_{IJ}`, and the exact arbitrary 2-form
   quadratic contraction identity `∑_p (B̂_p · F)² = (N_p / 10) ∑_{μ < ν} F_{μν}²` for every
   `F : FiveDimensionalBivectorPlane → ℝ`.
2. Exact algebraic 5D Hodge-star coupling-matching theorem: proves that
   `⋆_2^{vol} = 10 Vol_5 / (n_p A_p²)` and `β_phys = (2 N_c / g_5²) · ⋆_2^{vol}` match the
   continuum 5D Yang-Mills quadratic action `(Vol_5 / (2 g_5²)) ∑_{μ < ν} F_{μν}²` identically on
   both 3-cycles (`s_3 = 3, n_3 = 80/3`) and 4-cycles (`s_4 = 4, n_4 = 40`), together with exact
   positivity, strict monotonicity in `Vol_5`, `A_p`, and `g_5²`, inverse `g_5²` recovery, and the
   volume-independent triangle-to-square ratio `(3 / 2) (A_4 / A_3)²`.
3. Exact algebraic boundary/coboundary and cohomology identities:
   - Abstract finite-dimensional 2-cochain complex (`d₁ ∘ d₀ = 0`): proves exact rank-nullity mode
     counting `rank(d₁) + b₁ = dim(C¹) - dim(C⁰) + b₀` and Euler-Poincaré
     `b₀ - b₁ + b₂ = dim(C⁰) - dim(C¹) + dim(C²)`.
   - Concrete 5-orthoplex `β₅` complex built on `OrthoplexVertexIndex` (`10` vertices) and
     `D5EdgeIndex` (`40` edges): proves `∂₁ ∘ ∂₂^(3) = 0`, `∂₁ ∘ ∂₂^(4,eq) = 0`,
     `d₁^(3) ∘ d₀ = 0`, `d₁^(4,eq) ∘ d₀ = 0`, full 4-sphere boundary Euler characteristic
     `10 - 40 + 80 - 80 + 32 = 2`, exact `b₁(β₅; 80 triangles) = 0` (`rank d₁^(3) = 31`,
     `b₂ = 49`) versus `b₁(β₅; 10 equatorial 4-cycles) = 21` (`rank d₁^(4,eq) = 10`, `b₂ = 0`),
     and exhibits `orthoplexUniformEdgeCochain` (`A ≡ 1 ∈ ker d₁^(4,eq) \ im d₀`) with nonzero
     curvature `1` on every triangle.
   - General `ℤ₂` / `{-1, +1}` odd-cycle flat-mode obstruction: proves on any graph containing a
     3-cycle that the constant `1 ∈ ZMod 2` 1-cochain (equivalently the `SU(2)` center assignment
     `U_e = -1`) is flat on every 4-cycle, non-pure-gauge (`∉ im d₀`), and pinned by every 3-cycle.

Does not prove: Transcendental Klein-ball 5-volume integration `Vol_5 = (7 / 12) ζ(3)`, numerical
Gauss-Bonnet hyperbolic areas `π - 3 arccos(3 / 5)` or `2 π - 4 arccos(1 / 5)`, finite periodic
quotient construction `Q_2` / `V_4` or their sparse modular `F_p` boundary ranks `b_1` (`0` vs `46`
on `Q_2`, `16` vs `142` on `V_4`), or Monte Carlo susceptibility and Creutz-ratio runs (all
transcendental quadrature, periodic quotient cohomology, and Monte Carlo measurements live in the
companion deterministic TypeScript laboratory).
-/
theorem thm_five_d_hodge_star_bivector_isotropy_and_orthoplex_cohomology :
    -- (1) Exact rational W(B_5) 10 x 10 bivector isotropy and arbitrary 2-form contraction
    (Fintype.card FiveDimensionalBivectorPlane = 10 ∧
     (∀ first second : Fin 32,
       (facetGramPairing first second = 2 →
         rawFacetPairBivectorNormSquared first second = 16 ∧
         (∑ plane : FiveDimensionalBivectorPlane,
           (unitTriangleBivector first second plane) ^ 2) = 1) ∧
       (facetGramPairing first second = 0 →
         rawFacetPairBivectorNormSquared first second = 24)) ∧
     (∀ firstPlane secondPlane : FiveDimensionalBivectorPlane,
       triangleBivectorIsotropyTensor firstPlane secondPlane =
         (if firstPlane = secondPlane then (1 : ℚ) / 10 else 0) ∧
       octahedralSquareBivectorIsotropyTensor firstPlane secondPlane =
         (if firstPlane = secondPlane then (1 : ℚ) / 10 else 0)) ∧
     (∀ field : FiveDimensionalBivectorPlane → ℝ,
       (∑ pair ∈ unorderedFacetPairsWithGram 2,
         (∑ plane : FiveDimensionalBivectorPlane,
           (unitTriangleBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2) =
         (((unorderedFacetPairsWithGram 2).card : ℝ) / 10) *
           ∑ plane : FiveDimensionalBivectorPlane, (field plane) ^ 2 ∧
       (∑ pair ∈ unorderedFacetPairsWithGram 0,
         (∑ plane : FiveDimensionalBivectorPlane,
           (rawFacetPairBivector pair.1 pair.2 plane : ℝ) * field plane) ^ 2 /
           (rawFacetPairBivectorNormSquared pair.1 pair.2 : ℝ)) =
         (((unorderedFacetPairsWithGram 0).card : ℝ) / 10) *
           ∑ plane : FiveDimensionalBivectorPlane, (field plane) ^ 2)) ∧
    -- (2) Exact algebraic 5D Hodge-star coupling-matching identity, positivity, and monotonicity
    ((∀ (cellVolumeFive plaquetteArea colorCount fiveDCouplingSquared : ℝ)
        (field : FiveDimensionalBivectorPlane → ℝ),
        plaquetteArea ≠ 0 → colorCount ≠ 0 → fiveDCouplingSquared ≠ 0 →
        triangleLatticeQuadraticActionPerCell
          (physicalLatticeCouplingFromHodgeStar colorCount fiveDCouplingSquared
            (volumeMatchedFiveDHodgeStar cellVolumeFive (dualTrianglesPerOrthoplexCell : ℝ)
              plaquetteArea))
          plaquetteArea colorCount field =
          continuumFiveDYangMillsActionPerCell cellVolumeFive fiveDCouplingSquared field ∧
        octahedralSquareLatticeQuadraticActionPerCell
          (physicalLatticeCouplingFromHodgeStar colorCount fiveDCouplingSquared
            (volumeMatchedFiveDHodgeStar cellVolumeFive
              (dualOctahedralSquaresPerOrthoplexCell : ℝ) plaquetteArea))
          plaquetteArea colorCount field =
          continuumFiveDYangMillsActionPerCell cellVolumeFive fiveDCouplingSquared field) ∧
     (∀ (cellVolumeFive plaquettesPerCell plaquetteArea colorCount fiveDCouplingSquared : ℝ),
        0 < cellVolumeFive → 0 < plaquettesPerCell → 0 < plaquetteArea →
        0 < colorCount → 0 < fiveDCouplingSquared →
        0 < volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell plaquetteArea ∧
        0 < physicalLatticeCouplingFromHodgeStar colorCount fiveDCouplingSquared
              (volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell plaquetteArea) ∧
        fiveDCouplingSquared =
          2 * colorCount *
            volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell plaquetteArea /
            physicalLatticeCouplingFromHodgeStar colorCount fiveDCouplingSquared
              (volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell plaquetteArea)) ∧
     (∀ (firstVolume secondVolume plaquettesPerCell plaquetteArea : ℝ),
        firstVolume < secondVolume → 0 < plaquettesPerCell → 0 < plaquetteArea →
        volumeMatchedFiveDHodgeStar firstVolume plaquettesPerCell plaquetteArea <
          volumeMatchedFiveDHodgeStar secondVolume plaquettesPerCell plaquetteArea) ∧
     (∀ (cellVolumeFive plaquettesPerCell firstArea secondArea : ℝ),
        0 < cellVolumeFive → 0 < plaquettesPerCell → 0 < firstArea → firstArea < secondArea →
        volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell secondArea <
          volumeMatchedFiveDHodgeStar cellVolumeFive plaquettesPerCell firstArea) ∧
     (∀ (colorCount firstCouplingSquared secondCouplingSquared hodgeStar : ℝ),
        0 < colorCount → 0 < hodgeStar →
        0 < firstCouplingSquared → firstCouplingSquared < secondCouplingSquared →
        physicalLatticeCouplingFromHodgeStar colorCount secondCouplingSquared hodgeStar <
          physicalLatticeCouplingFromHodgeStar colorCount firstCouplingSquared hodgeStar) ∧
     (∀ (cellVolumeFive triangleArea squareArea : ℝ),
        cellVolumeFive ≠ 0 → triangleArea ≠ 0 → squareArea ≠ 0 →
        volumeMatchedFiveDHodgeStar cellVolumeFive (dualTrianglesPerOrthoplexCell : ℝ) triangleArea /
          volumeMatchedFiveDHodgeStar cellVolumeFive (dualOctahedralSquaresPerOrthoplexCell : ℝ)
            squareArea =
          (3 / 2 : ℝ) * (squareArea / triangleArea) ^ 2)) ∧
    -- (3) Exact boundary/coboundary identities, Euler-Poincare cohomology, and odd-cycle flat modes
    ((∀ (C0 C1 C2 : Type) [AddCommGroup C0] [Module ℚ C0] [FiniteDimensional ℚ C0]
        [AddCommGroup C1] [Module ℚ C1] [FiniteDimensional ℚ C1]
        [AddCommGroup C2] [Module ℚ C2] [FiniteDimensional ℚ C2]
        (coboundaryZero : C0 →ₗ[ℚ] C1) (coboundaryOne : C1 →ₗ[ℚ] C2),
        coboundaryOne.comp coboundaryZero = 0 →
        let bettiZero := Module.finrank ℚ (LinearMap.ker coboundaryZero)
        let bettiOne :=
          Module.finrank ℚ (LinearMap.ker coboundaryOne) -
            Module.finrank ℚ (LinearMap.range coboundaryZero)
        let bettiTwo :=
          Module.finrank ℚ C2 - Module.finrank ℚ (LinearMap.range coboundaryOne)
        (Module.finrank ℚ (LinearMap.range coboundaryOne) : ℤ) + (bettiOne : ℤ) =
          (Module.finrank ℚ C1 : ℤ) - (Module.finrank ℚ C0 : ℤ) + (bettiZero : ℤ) ∧
        (bettiZero : ℤ) - (bettiOne : ℤ) + (bettiTwo : ℤ) =
          (Module.finrank ℚ C0 : ℤ) - (Module.finrank ℚ C1 : ℤ) +
            (Module.finrank ℚ C2 : ℤ)) ∧
     (orthoplexBoundaryOne.comp orthoplexTriangleBoundaryTwo = 0 ∧
      orthoplexBoundaryOne.comp orthoplexEquatorialFourCycleBoundaryTwo = 0 ∧
      orthoplexTriangleCoboundaryOne.comp orthoplexCoboundaryZero = 0 ∧
      orthoplexEquatorialFourCycleCoboundaryOne.comp orthoplexCoboundaryZero = 0 ∧
      ((Fintype.card OrthoplexVertexIndex : ℤ) - (Fintype.card D5EdgeIndex : ℤ) +
        (Fintype.card OrthoplexTriangleIndex : ℤ) -
        ((unorderedFacetPairsWithGram 2).card : ℤ) + (Fintype.card (Fin 32) : ℤ) = 2) ∧
      Module.finrank ℚ (LinearMap.ker orthoplexCoboundaryZero) = 1 ∧
      Module.finrank ℚ (LinearMap.range orthoplexCoboundaryZero) = 9 ∧
      LinearMap.ker orthoplexTriangleCoboundaryOne = LinearMap.range orthoplexCoboundaryZero ∧
      Module.finrank ℚ (LinearMap.range orthoplexTriangleCoboundaryOne) = 31 ∧
      Module.finrank ℚ (LinearMap.ker orthoplexTriangleCoboundaryOne) -
        Module.finrank ℚ (LinearMap.range orthoplexCoboundaryZero) = 0 ∧
      Module.finrank ℚ (OrthoplexTriangleIndex → ℚ) -
        Module.finrank ℚ (LinearMap.range orthoplexTriangleCoboundaryOne) = 49 ∧
      Module.finrank ℚ (LinearMap.range orthoplexEquatorialFourCycleCoboundaryOne) = 10 ∧
      Module.finrank ℚ (LinearMap.ker orthoplexEquatorialFourCycleCoboundaryOne) -
        Module.finrank ℚ (LinearMap.range orthoplexCoboundaryZero) = 21 ∧
      Module.finrank ℚ (FiveDimensionalBivectorPlane → ℚ) -
        Module.finrank ℚ (LinearMap.range orthoplexEquatorialFourCycleCoboundaryOne) = 0 ∧
      orthoplexEquatorialFourCycleCoboundaryOne orthoplexUniformEdgeCochain = 0 ∧
      orthoplexUniformEdgeCochain ∉ LinearMap.range orthoplexCoboundaryZero ∧
      (∀ triangle : OrthoplexTriangleIndex,
        orthoplexTriangleCoboundaryOne orthoplexUniformEdgeCochain triangle = 1)) ∧
     (∀ (Vertex Edge : Type) (source target : Edge → Vertex)
        (firstVertex secondVertex thirdVertex : Vertex)
        (firstEdge secondEdge thirdEdge : Edge),
        ((source firstEdge = firstVertex ∧ target firstEdge = secondVertex) ∨
         (source firstEdge = secondVertex ∧ target firstEdge = firstVertex)) →
        ((source secondEdge = secondVertex ∧ target secondEdge = thirdVertex) ∨
         (source secondEdge = thirdVertex ∧ target secondEdge = secondVertex)) →
        ((source thirdEdge = thirdVertex ∧ target thirdEdge = firstVertex) ∨
         (source thirdEdge = firstVertex ∧ target thirdEdge = thirdVertex)) →
        (∀ edge0 edge1 edge2 edge3 : Edge,
          uniformZModTwoEdgeCochain edge0 + uniformZModTwoEdgeCochain edge1 +
            uniformZModTwoEdgeCochain edge2 + uniformZModTwoEdgeCochain edge3 = (0 : ZMod 2)) ∧
        uniformZModTwoEdgeCochain firstEdge + uniformZModTwoEdgeCochain secondEdge +
          uniformZModTwoEdgeCochain thirdEdge = (1 : ZMod 2) ∧
        (∀ potential : Vertex → ZMod 2,
          zmodTwoGraphCoboundaryZero source target potential firstEdge +
            zmodTwoGraphCoboundaryZero source target potential secondEdge +
            zmodTwoGraphCoboundaryZero source target potential thirdEdge = (0 : ZMod 2) ∧
          uniformZModTwoEdgeCochain ≠ zmodTwoGraphCoboundaryZero source target potential) ∧
        (∀ gaugeSign : Vertex → ℤ, (∀ vertex : Vertex, (gaugeSign vertex) ^ 2 = 1) →
          ¬ (∀ edge : Edge, gaugeSign (target edge) * gaugeSign (source edge) = -1)))) := by
  rcases orthoplex_cohomology_three_cycle_versus_equatorial_four_cycle with
    ⟨hCardV, hCardE, hCardT, hCardP, hB0, hRD0, hKerTri, hRTri, hB1Tri, hB2Tri,
      hREquat, hB1Equat, hB2Equat, hUniFlat, hUniNotGauge, hUniPinned⟩
  refine ⟨?_, hodge_star_continuum_matching_and_algebra, ?_⟩
  · refine ⟨hCardP, rawFacetPairBivectorNormSquared_on_ridge_and_orthogonal,
      fun firstPlane secondPlane =>
        ⟨triangleBivectorIsotropyTensor_exact firstPlane secondPlane,
         octahedralSquareBivectorIsotropyTensor_exact firstPlane secondPlane⟩,
      fun field =>
        ⟨triangle_bivector_field_contraction_real field,
         octahedralSquare_bivector_field_contraction_real field⟩⟩
  · refine ⟨?_, ?_, ?_⟩
    · intro C0 C1 C2 _ _ _ _ _ _ _ _ _ coboundaryZero coboundaryOne hComplex
      have hRes := abstract_two_cochain_rank_nullity_and_euler_poincare
        coboundaryZero coboundaryOne hComplex
      exact ⟨hRes.2.2.1, hRes.2.2.2⟩
    · have hEulerS4 :
          (Fintype.card OrthoplexVertexIndex : ℤ) - (Fintype.card D5EdgeIndex : ℤ) +
            (Fintype.card OrthoplexTriangleIndex : ℤ) -
            ((unorderedFacetPairsWithGram 2).card : ℤ) + (Fintype.card (Fin 32) : ℤ) = 2 := by
        rw [hCardV, hCardE, hCardT, facet_pair_counts_exact.2.2.2.2.2.2.1, Fintype.card_fin]
        norm_num
      exact ⟨orthoplex_boundary_and_coboundary_complex_identities.1,
        orthoplex_boundary_and_coboundary_complex_identities.2.1,
        orthoplex_boundary_and_coboundary_complex_identities.2.2.1,
        orthoplex_boundary_and_coboundary_complex_identities.2.2.2,
        hEulerS4, hB0, hRD0, hKerTri, hRTri, hB1Tri, hB2Tri,
        hREquat, hB1Equat, hB2Equat, hUniFlat, hUniNotGauge, hUniPinned⟩
    · intro Vertex Edge source target firstVertex secondVertex thirdVertex
        firstEdge secondEdge thirdEdge hE1 hE2 hE3
      have hObs := zmod_two_odd_cycle_flat_mode_obstruction source target
        firstVertex secondVertex thirdVertex firstEdge secondEdge thirdEdge hE1 hE2 hE3
      exact ⟨hObs.1, hObs.2.1, hObs.2.2.1, fun gaugeSign hUnit => (hObs.2.2.2 gaugeSign hUnit).2.2⟩

/-! ## Section 3: Exact `D_{3, 1}` Integer Lorentz Boost, Infinite Hyperboloid Orbits, and Finite-Degree QCA No-Go -/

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

private theorem integerLorentzBoostOrbit_positive_cone_exponential_lower_bound
    (initialVector : Fin 4 → ℤ) (hTimePositive : 0 < initialVector 0)
    (hSpatialSumNonnegative : 0 ≤ initialVector 1 + initialVector 2) (stepCount : ℕ) :
    (3 : ℤ) ^ stepCount * initialVector 0 ≤
      integerLorentzBoostOrbit initialVector stepCount 0 := by
  induction stepCount with
  | zero =>
    simp [integerLorentzBoostOrbit]
  | succ previous hInductive =>
    have hStep :=
      (integerLorentzBoostOrbit_positive_cone_step_growth initialVector hTimePositive
        hSpatialSumNonnegative previous).1
    calc
      (3 : ℤ) ^ (previous + 1) * initialVector 0
          = 3 * ((3 : ℤ) ^ previous * initialVector 0) := by ring
      _ ≤ 3 * integerLorentzBoostOrbit initialVector previous 0 := by linarith
      _ ≤ integerLorentzBoostOrbit initialVector (previous + 1) 0 := hStep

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
   `n : ℕ`. Whenever `0 < v₀` and `0 ≤ v₁ + v₂`, every step obeys `3 t_n ≤ t_{n+1}`,
   `t_n < t_{n+1}`, and the explicit exponential lower bound `3^n t_0 ≤ t_n`, making
   `n ↦ (orbit_n) 0` strictly increasing and `n ↦ orbit_n` injective.
3. Proves via `Set.Infinite` that the null shell `s = 0` (witnessed by `(1, 1, 0, 0)`), the
   timelike shell `s = 2` (witnessed by `(2, 1, 1, 0)`), and the timelike shell `s = 4` (witnessed
   by `(2, 0, 0, 0)`) in `D_{3, 1}` are all infinite, and more generally every nonempty
   future-causal `D_{3, 1}` hyperboloid shell (`0 ≤ s`) is infinite.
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
    -- (2) Exact linear recurrence and strict 3^n exponential time growth on iterated orbits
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
            integerLorentzBoostOrbit initialVector (stepCount + 1) 0 ∧
          (3 : ℤ) ^ stepCount * initialVector 0 ≤
            integerLorentzBoostOrbit initialVector stepCount 0))) ∧
    -- (3) Exact Set.Infinite hyperboloid shells (null s = 0, timelike s = 2, timelike s = 4, and every nonempty future-causal shell)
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
       fun stepCount =>
         ⟨(integerLorentzBoostOrbit_positive_cone_step_growth initialVector hTimePos
            hSumNonneg stepCount).1,
          (integerLorentzBoostOrbit_positive_cone_step_growth initialVector hTimePos
            hSumNonneg stepCount).2,
          integerLorentzBoostOrbit_positive_cone_exponential_lower_bound initialVector hTimePos
            hSumNonneg stepCount⟩⟩⟩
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

/-! ## Section 4: Exact `SU(2)` Negative-Adjoint Weak-Coupling Effective Action and Classical Stability Boundary -/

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

private theorem specialUnitaryTwoClassicalInstabilityMinimum_wall_limit
    (betaFundamental : ℝ) (hFundamentalPos : 0 < betaFundamental) :
    specialUnitaryTwoClassicalInstabilityMinimum betaFundamental
      (-(3 / 8 : ℝ) * betaFundamental) = 1 ∧
    Filter.Tendsto
      (fun betaAdjoint : ℝ =>
        specialUnitaryTwoClassicalInstabilityMinimum betaFundamental betaAdjoint)
      (nhds (-(3 / 8 : ℝ) * betaFundamental))
      (nhds (1 : ℝ)) := by
  have hAtWall :
      specialUnitaryTwoClassicalInstabilityMinimum betaFundamental
        (-(3 / 8 : ℝ) * betaFundamental) = 1 := by
    unfold specialUnitaryTwoClassicalInstabilityMinimum
    have hNe : betaFundamental ≠ 0 := ne_of_gt hFundamentalPos
    field_simp [hNe]
  refine ⟨hAtWall, ?_⟩
  have hDenNe : 8 * (-(3 / 8 : ℝ) * betaFundamental) ≠ 0 := by linarith
  have hCont :
      ContinuousAt
        (fun betaAdjoint : ℝ => -(3 * betaFundamental) / (8 * betaAdjoint))
        (-(3 / 8 : ℝ) * betaFundamental) :=
    continuousAt_const.div (continuousAt_const.mul continuousAt_id) hDenNe
  have hTendsto := hCont.tendsto
  have hValEq : -(3 * betaFundamental) / (8 * (-(3 / 8 : ℝ) * betaFundamental)) = 1 := hAtWall
  rw [hValEq] at hTendsto
  exact hTendsto

/--
Scope: Formalizes the exact single-plaquette classical-limit `SU(2)` fundamental-adjoint
weak-coupling coefficient `β_eff = β_F + (8 / 3) β_A` and classical vacuum stability boundary in
the `(β_F, β_A)` plane:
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
     unstable and the unique global minimum on `[-1, 1]` moves to the interior point
     `x_* = -3 β_F / (8 β_A) ∈ [0, 1)` with strictly negative action
     `S_p(x_*) = 3 β_eff² / (16 β_A) < 0`.
   - At the wall `β_A = -(3 / 8) β_F` (`β_F > 0`), `x_*(β_F, -(3 / 8) β_F) = 1` and
     `Filter.Tendsto (x_* β_F) (nhds (-(3 / 8) β_F)) (nhds 1)`, proving continuous bifurcation
     of the single-plaquette classical minimum at the stability wall.
4. Exact benchmark wall coordinates matching the deep negative-adjoint `SU(2)` scans:
   at `β_A = -2`, the classical boundary sits at `β_F = 16 / 3` (`β_eff = 0`, negative for
   `β_F < 16 / 3`), and at `β_A = -12 / 5` (`-2.4`), the boundary sits at `β_F = 32 / 5` (`6.4`,
   negative for `β_F < 32 / 5`).

Does not prove: Multi-plaquette coupled-link lattice interactions beyond the single-plaquette
classical (`β → ∞` / zero-temperature) variational limit, non-perturbative thermal or
Haar-measure fluctuation shifts of the first-order phase transition on finite `{3, 3, 3, 4, 3}`
quotients (`Q_2`, `V_4`), ergodic Metropolis autocorrelation times, or existence of a
second-order critical endpoint in 5D `SU(2)` lattice gauge theory.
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
    -- (3) Exact classical variational stability, interior bifurcation, and wall continuity limit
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
            (-(4 / 3 : ℝ) * betaAdjoint) * (traceHalf - minimumTrace) ^ 2)) ∧
     (∀ betaFundamental : ℝ, 0 < betaFundamental →
        specialUnitaryTwoClassicalInstabilityMinimum betaFundamental
          (-(3 / 8 : ℝ) * betaFundamental) = 1 ∧
        Filter.Tendsto
          (fun betaAdjoint : ℝ =>
            specialUnitaryTwoClassicalInstabilityMinimum betaFundamental betaAdjoint)
          (nhds (-(3 / 8 : ℝ) * betaFundamental))
          (nhds (1 : ℝ)))) ∧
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
      specialUnitaryTwoFundamentalAdjointAction_interior_global_minimum_in_unstable_regime,
      specialUnitaryTwoClassicalInstabilityMinimum_wall_limit⟩
  · unfold specialUnitaryTwoEffectiveWeakCoupling
    norm_num

end FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness
end Vibe

end
end
