module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.Field.ZMod
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Complex.Exponential
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Inverse
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Mul
public import Mathlib.GroupTheory.Perm.Basic
public import Mathlib.LinearAlgebra.Dimension.Finrank
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Kronecker
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Mathlib.Logic.Relation

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Inverse
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Data.Fintype.Perm
import Mathlib.LinearAlgebra.Dimension.Constructions
import Mathlib.LinearAlgebra.Dimension.DivisionRing
import Mathlib.LinearAlgebra.Dimension.RankNullity
import Mathlib.LinearAlgebra.Matrix.Block
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Five-Dimensional Congruence Quotient Cohomology, Curved `AdS₅` Hodge Calibration, and Gauged Chiral Orbifold Mirror Gapping

Scope: Three exact, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) linear `b₁⁽⁴⁾ - b₁⁽³⁾ ≥ V - 2` bounds on gallery-connected 3-colored complexes with
    `HasOctahedralPyramids`, 5-orthoplex incidence (`E = 16 V`, `3 F₃ = 80 V`, `F₄ = 40 V`),
    and `flatZMod2DoubleCover` degree preservation plus 3-edge/6-edge killer-cocycle walks,
(2) `cosh(2 log φ) = 3 / 2` geodesic triangle area `A₃^{tan} = (2 / 5) d²`, `W(B₅)` bivector
    isotropy on `kleinBivectorMetric`, curved `AdS₅` Maxwell ODE with `z → 0⁺` series convergence
    and positivity, and two-sided warped `AdS₅` funnel gauge brackets,
(3) `8 × 8` `Cl(0, 7)` matrices, `16 × 16` `spin7Majorana16` `SU(2)_L × U(1)` invariance,
    codimension-1 (`ψ(0) = 0`) mixed `P_R`-only `Spin(7)` mirror gap (`g ≥ 1` and all `g > 0`),
    whole-slice GSP mirror resurgence on the same subspace, and Shamir overlap residual decay.

Does not prove: Monte Carlo heatbath and over-relaxation plaquette coexistence (`SU(2)` `β_c ≈ 2.954`,
`SU(3)` `β_c ≈ 7.471`), numerical quadrature for `Vol₅ = (7 / 12) ζ(3)` or Möbius-shifted Stokes fluxes,
concrete `Q₃⁽¹⁹²⁾` and `Q₃⁽³⁸⁴⁾` congruence-quotient BFS or `GF(2)` cocycle searches, or dynamical 4D
`SU(2)_L × U(1)` gauge-ensemble chiral fermion spectra (all verified numerically in the companion
TypeScript laboratory). Continuum 4D chiral gauge theory and nonperturbative `a → 0` existence remain open.

Headline theorems:
- `thm_s3_three_colored_four_cycle_linear_betti_gap_and_q3_quotient_invariants`
- `thm_ads5_geodesic_triangle_area_wb5_bivector_isotropy_and_harmonic_maxwell_calibration`
- `thm_spin7_cl07_clifford_su2l_u1_invariance_and_chiral_orbifold_mirror_gap`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace FiveDQ3QuotientCurvedHodgeStarAndGaugedChiralOrbifold

open scoped BigOperators Matrix

instance instFactPrimeTwo : Fact (Nat.Prime 2) := ⟨Nat.prime_two⟩

/-! ## Section 1: `S₃` 3-Colored Linear `b₁⁽⁴⁾` Bound, 5-Orthoplex Incidence, and Flat `ZMod 2` Double Covers -/

/-- Outward spinor sign `±1` on axis `axis` for each of the `32` 5-orthoplex facets indexed by
    its 5-bit binary mask `facet : Fin 32`. -/
def orthoplexFacetSign (facet : Fin 32) (axis : Fin 5) : ℤ :=
  if (facet.val >>> axis.val) % 2 = 0 then 1 else -1

/-- Exact `ℝ^{5, 1}` Lorentzian Gram pairing `⟨n_a, n_b⟩ = (∑_i σ_{a,i} σ_{b,i}) - 1` between two
    5-orthoplex facet normals (`+4` self, `+2` ridge triangle, `0` orthogonal octahedral 4-cycle). -/
def orthoplexFacetGram (first second : Fin 32) : ℤ :=
  (∑ axis : Fin 5, orthoplexFacetSign first axis * orthoplexFacetSign second axis) - 1

/-- Neighbors of `anchor` with exact Lorentzian Gram pairing `targetGram`. -/
def orthoplexNeighborsWithGram (anchor : Fin 32) (targetGram : ℤ) : Finset (Fin 32) :=
  Finset.univ.filter fun candidate => orthoplexFacetGram anchor candidate = targetGram

/-- Canonically ordered unordered facet pairs `(a, b)` (`a < b`) with exact Gram pairing `targetGram`. -/
def orthoplexUnorderedPairsWithGram (targetGram : ℤ) : Finset (Fin 32 × Fin 32) :=
  Finset.univ.filter fun pair =>
    pair.1.val < pair.2.val ∧ orthoplexFacetGram pair.1 pair.2 = targetGram

private def facetXor (a b : Fin 32) : Fin 32 :=
  ⟨a.val ^^^ b.val, by
    have ha : a.val < 2 ^ 5 := a.isLt
    have hb : b.val < 2 ^ 5 := b.isLt
    exact Nat.xor_lt_two_pow ha hb⟩

private lemma orthoplexFacetSign_mul_eq_xor (a b : Fin 32) (axis : Fin 5) :
    orthoplexFacetSign a axis * orthoplexFacetSign b axis =
      orthoplexFacetSign 0 axis * orthoplexFacetSign (facetXor a b) axis := by
  have hBit : ((a.val ^^^ b.val) >>> axis.val) % 2 =
      ((a.val >>> axis.val) % 2) ^^^ ((b.val >>> axis.val) % 2) := by
    rw [Nat.shiftRight_xor_distrib]
    have hMod : ∀ x : ℕ, x % 2 = x &&& 1 := fun x => by
      rw [Nat.and_one_is_mod]
    rw [hMod, hMod, hMod, Nat.and_xor_distrib_right]
  unfold orthoplexFacetSign facetXor
  simp only [Fin.val_zero, Nat.zero_shiftRight, Nat.zero_mod, ↓reduceIte, one_mul, hBit]
  have ha2 : (a.val >>> axis.val) % 2 = 0 ∨ (a.val >>> axis.val) % 2 = 1 := Nat.mod_two_eq_zero_or_one _
  have hb2 : (b.val >>> axis.val) % 2 = 0 ∨ (b.val >>> axis.val) % 2 = 1 := Nat.mod_two_eq_zero_or_one _
  rcases ha2 with ha0 | ha1 <;> rcases hb2 with hb0 | hb1 <;> simp [*]

private lemma orthoplexFacetGram_eq_zero_xor (a b : Fin 32) :
    orthoplexFacetGram a b = orthoplexFacetGram 0 (facetXor a b) := by
  unfold orthoplexFacetGram
  congr 1
  refine Finset.sum_congr rfl fun axis _ => orthoplexFacetSign_mul_eq_xor a b axis

private lemma orthoplexFacetGram_comm (a b : Fin 32) :
    orthoplexFacetGram a b = orthoplexFacetGram b a := by
  unfold orthoplexFacetGram
  congr 1
  refine Finset.sum_congr rfl fun axis _ => mul_comm _ _

private lemma orthoplexFacetGram_self (a : Fin 32) :
    orthoplexFacetGram a a = 4 := by
  unfold orthoplexFacetGram
  have hSq : ∀ axis : Fin 5, orthoplexFacetSign a axis * orthoplexFacetSign a axis = 1 := by
    intro axis
    unfold orthoplexFacetSign
    split_ifs <;> norm_num
  simp [hSq]

private lemma orthoplexNeighborsWithGram_card_eq_zero (facet : Fin 32) (targetGram : ℤ) :
    (orthoplexNeighborsWithGram facet targetGram).card =
      (orthoplexNeighborsWithGram 0 targetGram).card := by
  unfold orthoplexNeighborsWithGram
  refine Finset.card_bij (fun b _ => facetXor facet b) ?_ ?_ ?_
  · intro b hb
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hb ⊢
    rwa [← orthoplexFacetGram_eq_zero_xor]
  · intro b₁ _ b₂ _ heq
    apply Fin.ext
    have hVal : facet.val ^^^ b₁.val = facet.val ^^^ b₂.val := congrArg Fin.val heq
    have h1 : facet.val ^^^ (facet.val ^^^ b₁.val) = facet.val ^^^ (facet.val ^^^ b₂.val) :=
      congrArg (facet.val ^^^ ·) hVal
    rw [← Nat.xor_assoc, Nat.xor_self, Nat.zero_xor,
      ← Nat.xor_assoc, Nat.xor_self, Nat.zero_xor] at h1
    exact h1
  · intro c hc
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hc
    refine ⟨facetXor facet c, ?_, ?_⟩
    · simp only [Finset.mem_filter, Finset.mem_univ, true_and]
      rw [orthoplexFacetGram_eq_zero_xor]
      have hInv : facetXor facet (facetXor facet c) = c := by
        apply Fin.ext
        change facet.val ^^^ (facet.val ^^^ c.val) = c.val
        rw [← Nat.xor_assoc, Nat.xor_self, Nat.zero_xor]
      rwa [hInv]
    · apply Fin.ext
      change facet.val ^^^ (facet.val ^^^ c.val) = c.val
      rw [← Nat.xor_assoc, Nat.xor_self, Nat.zero_xor]

private lemma orthoplexNeighborsWithGram_zero_counts :
    (orthoplexNeighborsWithGram 0 2).card = 5 ∧
    (orthoplexNeighborsWithGram 0 0).card = 10 := by
  have hUnfold : ∀ b : Fin 32,
      orthoplexFacetGram 0 b =
        orthoplexFacetSign 0 0 * orthoplexFacetSign b 0 +
        orthoplexFacetSign 0 1 * orthoplexFacetSign b 1 +
        orthoplexFacetSign 0 2 * orthoplexFacetSign b 2 +
        orthoplexFacetSign 0 3 * orthoplexFacetSign b 3 +
        orthoplexFacetSign 0 4 * orthoplexFacetSign b 4 - 1 := by
    intro b
    unfold orthoplexFacetGram
    simp [Fin.sum_univ_five]
  unfold orthoplexNeighborsWithGram
  simp_rw [hUnfold]
  decide

private lemma orthoplexUnorderedPairs_card_of_regular (targetGram : ℤ) (d : ℕ)
    (hNotFour : targetGram ≠ 4)
    (hReg : ∀ facet : Fin 32, (orthoplexNeighborsWithGram facet targetGram).card = d) :
    2 * (orthoplexUnorderedPairsWithGram targetGram).card = 32 * d := by
  let ordered : Finset (Fin 32 × Fin 32) :=
    Finset.univ.filter fun p => orthoplexFacetGram p.1 p.2 = targetGram
  let upper : Finset (Fin 32 × Fin 32) :=
    Finset.univ.filter fun p => p.2.val < p.1.val ∧ orthoplexFacetGram p.1 p.2 = targetGram
  have hDisj : Disjoint (orthoplexUnorderedPairsWithGram targetGram) upper := by
    rw [Finset.disjoint_left]
    intro p hp1 hp2
    simp only [orthoplexUnorderedPairsWithGram, upper, Finset.mem_filter, Finset.mem_univ,
      true_and] at hp1 hp2
    omega
  have hUnion : orthoplexUnorderedPairsWithGram targetGram ∪ upper = ordered := by
    ext p
    simp only [orthoplexUnorderedPairsWithGram, upper, ordered, Finset.mem_union,
      Finset.mem_filter, Finset.mem_univ, true_and]
    constructor
    · rintro (⟨_, h⟩ | ⟨_, h⟩) <;> exact h
    · intro h
      have hNe : p.1 ≠ p.2 := by
        intro hEq
        rw [hEq, orthoplexFacetGram_self] at h
        exact hNotFour h.symm
      have hValNe : p.1.val ≠ p.2.val := fun hv => hNe (Fin.ext hv)
      rcases lt_or_gt_of_ne hValNe with hlt | hgt
      · exact Or.inl ⟨hlt, h⟩
      · exact Or.inr ⟨hgt, h⟩
  have hSwapCard : upper.card = (orthoplexUnorderedPairsWithGram targetGram).card := by
    refine Finset.card_bij (fun p _ => (p.2, p.1)) ?_ ?_ ?_
    · intro p hp
      simp only [upper, orthoplexUnorderedPairsWithGram, Finset.mem_filter, Finset.mem_univ,
        true_and] at hp ⊢
      exact ⟨hp.1, by rw [orthoplexFacetGram_comm]; exact hp.2⟩
    · intro p₁ _ p₂ _ heq
      rcases Prod.ext_iff.mp heq with ⟨h1, h2⟩
      exact Prod.ext h2 h1
    · intro q hq
      simp only [orthoplexUnorderedPairsWithGram, Finset.mem_filter, Finset.mem_univ,
        true_and] at hq
      refine ⟨(q.2, q.1), ?_, rfl⟩
      simp only [upper, Finset.mem_filter, Finset.mem_univ, true_and]
      exact ⟨hq.1, by rw [orthoplexFacetGram_comm]; exact hq.2⟩
  have hOrdCard : ordered.card = 32 * d := by
    let emb : Sigma (fun _ : Fin 32 => Fin 32) ↪ Fin 32 × Fin 32 :=
      ⟨fun x => (x.1, x.2), fun x y h => by
        cases x
        cases y
        rcases Prod.ext_iff.mp h with ⟨rfl, rfl⟩
        rfl⟩
    have hFib : ordered =
        Finset.map emb (Finset.univ.sigma fun a : Fin 32 => orthoplexNeighborsWithGram a targetGram) := by
      ext p
      simp only [ordered, orthoplexNeighborsWithGram, Finset.mem_filter, Finset.mem_univ,
        true_and, Finset.mem_map, Finset.mem_sigma, emb]
      constructor
      · intro h
        exact ⟨⟨p.1, p.2⟩, h, rfl⟩
      · rintro ⟨⟨a, b⟩, h, heq⟩
        rcases Prod.ext_iff.mp heq with ⟨rfl, rfl⟩
        exact h
    rw [hFib, Finset.card_map, Finset.card_sigma]
    simp_rw [hReg]
    simp
  have hSum : (orthoplexUnorderedPairsWithGram targetGram).card + upper.card = ordered.card := by
    rw [← Finset.card_union_of_disjoint hDisj, hUnion]
  omega

private lemma orthoplexFacetGram_counts :
    (∀ facet : Fin 32, (orthoplexNeighborsWithGram facet 2).card = 5) ∧
    (∀ facet : Fin 32, (orthoplexNeighborsWithGram facet 0).card = 10) ∧
    (orthoplexUnorderedPairsWithGram 2).card = 80 ∧
    (orthoplexUnorderedPairsWithGram 0).card = 160 := by
  have h5 : ∀ facet : Fin 32, (orthoplexNeighborsWithGram facet 2).card = 5 := fun f => by
    rw [orthoplexNeighborsWithGram_card_eq_zero, orthoplexNeighborsWithGram_zero_counts.1]
  have h10 : ∀ facet : Fin 32, (orthoplexNeighborsWithGram facet 0).card = 10 := fun f => by
    rw [orthoplexNeighborsWithGram_card_eq_zero, orthoplexNeighborsWithGram_zero_counts.2]
  have h80 := orthoplexUnorderedPairs_card_of_regular 2 5 (by norm_num) h5
  have h160 := orthoplexUnorderedPairs_card_of_regular 0 10 (by norm_num) h10
  exact ⟨h5, h10, by omega, by omega⟩

/-- Cyclic color step sign in `ℤ`: `+1` on `0 → 1 → 2 → 0`, `-1` on `0 → 2 → 1 → 0`, `0` on equal colors. -/
def cyclicColorSignInt (source target : Fin 3) : ℤ :=
  if target = source + 1 then 1 else if source = target + 1 then -1 else 0

/-- Forward cyclic color indicator in `Bool` (`true` iff `target = source + 1` in `Fin 3`). -/
def isForwardColorStep (source target : Fin 3) : Bool :=
  decide (target = source + 1)

private lemma cyclicColorSignInt_antisymm (a b : Fin 3) :
    cyclicColorSignInt b a = -cyclicColorSignInt a b := by
  fin_cases a <;> fin_cases b <;> decide

private lemma cyclicColorSignInt_step_succ (a : Fin 3) :
    cyclicColorSignInt a (a + 1) = 1 := by
  fin_cases a <;> decide

private lemma cyclicColorSignInt_step_pred (a : Fin 3) :
    cyclicColorSignInt (a + 1) a = -1 := by
  fin_cases a <;> decide

private lemma isForwardColorStep_xor {a b : Fin 3} (hne : a ≠ b) :
    isForwardColorStep b a = !isForwardColorStep a b := by
  fin_cases a <;> fin_cases b <;> simp_all [isForwardColorStep]

private lemma isForwardColorStep_succ (a : Fin 3) :
    isForwardColorStep a (a + 1) = true := by
  fin_cases a <;> decide

private lemma isForwardColorStep_pred (a : Fin 3) :
    isForwardColorStep (a + 1) a = false := by
  fin_cases a <;> decide

/-- Oriented edge incidence data matching `(u → w)` on an undirected edge table. -/
def edgeMatchesDirected {V edgeCount : ℕ}
    (endpoints : Fin edgeCount → Fin V × Fin V)
    (edge : Fin edgeCount) (reversed : Bool) (source target : Fin V) : Prop :=
  if reversed then endpoints edge = (target, source) else endpoints edge = (source, target)

/-- A finite 3-colored cell 2-complex with properly 3-colored edges, color-indexed triangles, and
    strictly 2-colored 4-cycles. -/
structure ThreeColoredTwoComplex (V : ℕ) where
  color : Fin V → Fin 3
  edgeCount : ℕ
  edgeEndpoints : Fin edgeCount → Fin V × Fin V
  properEdgeColoring : ∀ e, color (edgeEndpoints e).1 ≠ color (edgeEndpoints e).2
  triangleCount : ℕ
  triVertex : Fin triangleCount → Fin 3 → Fin V
  triVertexColor : ∀ t k, color (triVertex t k) = k
  triEdge : Fin triangleCount → Fin 3 → Fin edgeCount
  triEdgeRev : Fin triangleCount → Fin 3 → Bool
  triEdgeValid : ∀ t k,
    edgeMatchesDirected edgeEndpoints (triEdge t k) (triEdgeRev t k)
      (triVertex t k) (triVertex t (k + 1))
  squareCount : ℕ
  sqVertex : Fin squareCount → Fin 4 → Fin V
  sqEdge : Fin squareCount → Fin 4 → Fin edgeCount
  sqEdgeRev : Fin squareCount → Fin 4 → Bool
  sqEdgeValid : ∀ q k,
    edgeMatchesDirected edgeEndpoints (sqEdge q k) (sqEdgeRev q k)
      (sqVertex q k) (sqVertex q (k + 1))
  sqStrictlyTwoColored : ∀ q,
    color (sqVertex q 0) = color (sqVertex q 2) ∧
    color (sqVertex q 1) = color (sqVertex q 3) ∧
    color (sqVertex q 0) ≠ color (sqVertex q 1)

/-- Signed evaluation of a 1-cochain `ω` along an edge with orientation flag `reversed`. -/
def evalSignedEdge {edgeCount : ℕ} {K : Type*} [Ring K]
    (ω : Fin edgeCount → K) (edge : Fin edgeCount) (reversed : Bool) : K :=
  if reversed then -ω edge else ω edge

/-- Discrete 0-to-1 coboundary operator `(d₀ g)(e) = g(target) - g(source)`. -/
def coboundaryD0 {V : ℕ} (X : ThreeColoredTwoComplex V) (K : Type*) [Field K] :
    (Fin V → K) →ₗ[K] (Fin X.edgeCount → K) where
  toFun g e := g (X.edgeEndpoints e).2 - g (X.edgeEndpoints e).1
  map_add' g h := by
    ext e
    simp only [Pi.add_apply]
    ring
  map_smul' c g := by
    ext e
    simp only [Pi.smul_apply, smul_eq_mul, RingHom.id_apply]
    ring

/-- Triangle 1-to-2 coboundary operator `(δ₃ ω)(t) = ∑_{k : Fin 3} ± ω(e_{t, k})`. -/
def coboundaryDelta3 {V : ℕ} (X : ThreeColoredTwoComplex V) (K : Type*) [Field K] :
    (Fin X.edgeCount → K) →ₗ[K] (Fin X.triangleCount → K) where
  toFun ω t := ∑ k : Fin 3, evalSignedEdge ω (X.triEdge t k) (X.triEdgeRev t k)
  map_add' ω η := by
    ext t
    simp only [Pi.add_apply, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun k _ => ?_
    unfold evalSignedEdge
    cases X.triEdgeRev t k
    · simp
    · simp only [↓reduceIte, Pi.add_apply]; ring
  map_smul' c ω := by
    ext t
    simp only [Pi.smul_apply, smul_eq_mul, RingHom.id_apply, Finset.mul_sum]
    refine Finset.sum_congr rfl fun k _ => ?_
    unfold evalSignedEdge
    cases X.triEdgeRev t k <;> simp

/-- Four-cycle 1-to-2 coboundary operator `(δ₄ ω)(q) = ∑_{k : Fin 4} ± ω(e_{q, k})`. -/
def coboundaryDelta4 {V : ℕ} (X : ThreeColoredTwoComplex V) (K : Type*) [Field K] :
    (Fin X.edgeCount → K) →ₗ[K] (Fin X.squareCount → K) where
  toFun ω q := ∑ k : Fin 4, evalSignedEdge ω (X.sqEdge q k) (X.sqEdgeRev q k)
  map_add' ω η := by
    ext q
    simp only [Pi.add_apply, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun k _ => ?_
    unfold evalSignedEdge
    cases X.sqEdgeRev q k
    · simp
    · simp only [↓reduceIte, Pi.add_apply]; ring
  map_smul' c ω := by
    ext q
    simp only [Pi.smul_apply, smul_eq_mul, RingHom.id_apply, Finset.mul_sum]
    refine Finset.sum_congr rfl fun k _ => ?_
    unfold evalSignedEdge
    cases X.sqEdgeRev q k <;> simp

/-- Subspace of 1-cocycles flat on all triangles: `Z¹₃(X, K) = ker δ₃`. -/
def cocycleSubspaceTri {V : ℕ} (X : ThreeColoredTwoComplex V) (K : Type*) [Field K] :
    Submodule K (Fin X.edgeCount → K) :=
  LinearMap.ker (coboundaryDelta3 X K)

/-- Subspace of 1-cocycles flat on all 4-cycles: `Z¹₄(X, K) = ker δ₄`. -/
def cocycleSubspaceSq {V : ℕ} (X : ThreeColoredTwoComplex V) (K : Type*) [Field K] :
    Submodule K (Fin X.edgeCount → K) :=
  LinearMap.ker (coboundaryDelta4 X K)

/-- Subspace of 1-coboundaries: `B¹(X, K) = range d₀`. -/
def coboundarySubspace {V : ℕ} (X : ThreeColoredTwoComplex V) (K : Type*) [Field K] :
    Submodule K (Fin X.edgeCount → K) :=
  LinearMap.range (coboundaryD0 X K)

/-- First Betti number `b₁⁽³⁾(X, K) = dim Z¹₃ - dim B¹`. -/
def firstBettiTri {V : ℕ} (X : ThreeColoredTwoComplex V) (K : Type*) [Field K] : ℕ :=
  Module.finrank K (cocycleSubspaceTri X K) - Module.finrank K (coboundarySubspace X K)

/-- First Betti number `b₁⁽⁴⁾(X, K) = dim Z¹₄ - dim B¹`. -/
def firstBettiSq {V : ℕ} (X : ThreeColoredTwoComplex V) (K : Type*) [Field K] : ℕ :=
  Module.finrank K (cocycleSubspaceSq X K) - Module.finrank K (coboundarySubspace X K)

private lemma evalSignedEdge_coboundaryD0 {V : ℕ} (X : ThreeColoredTwoComplex V)
    (K : Type*) [Field K] (g : Fin V → K) (e : Fin X.edgeCount) (rev : Bool) (u w : Fin V)
    (hmatch : edgeMatchesDirected X.edgeEndpoints e rev u w) :
    evalSignedEdge (coboundaryD0 X K g) e rev = g w - g u := by
  unfold evalSignedEdge coboundaryD0 edgeMatchesDirected at *
  cases rev
  · simp only [Bool.false_eq_true, ↓reduceIte, LinearMap.coe_mk, AddHom.coe_mk] at hmatch ⊢
    rw [hmatch]
  · simp only [↓reduceIte, LinearMap.coe_mk, AddHom.coe_mk] at hmatch ⊢
    rw [hmatch]
    ring

private lemma coboundarySubspace_le_tri {V : ℕ} (X : ThreeColoredTwoComplex V)
    (K : Type*) [Field K] :
    coboundarySubspace X K ≤ cocycleSubspaceTri X K := by
  rintro ω ⟨g, rfl⟩
  rw [cocycleSubspaceTri, LinearMap.mem_ker]
  ext t
  simp only [coboundaryDelta3, LinearMap.coe_mk, AddHom.coe_mk, Pi.zero_apply, Fin.sum_univ_three]
  rw [evalSignedEdge_coboundaryD0 X K g _ _ _ _ (X.triEdgeValid t 0),
    evalSignedEdge_coboundaryD0 X K g _ _ _ _ (X.triEdgeValid t 1),
    evalSignedEdge_coboundaryD0 X K g _ _ _ _ (X.triEdgeValid t 2)]
  change (g (X.triVertex t 1) - g (X.triVertex t 0)) +
    (g (X.triVertex t 2) - g (X.triVertex t 1)) +
    (g (X.triVertex t 0) - g (X.triVertex t 2)) = 0
  ring

private lemma coboundarySubspace_le_sq {V : ℕ} (X : ThreeColoredTwoComplex V)
    (K : Type*) [Field K] :
    coboundarySubspace X K ≤ cocycleSubspaceSq X K := by
  rintro ω ⟨g, rfl⟩
  rw [cocycleSubspaceSq, LinearMap.mem_ker]
  ext q
  simp only [coboundaryDelta4, LinearMap.coe_mk, AddHom.coe_mk, Pi.zero_apply, Fin.sum_univ_four]
  rw [evalSignedEdge_coboundaryD0 X K g _ _ _ _ (X.sqEdgeValid q 0),
    evalSignedEdge_coboundaryD0 X K g _ _ _ _ (X.sqEdgeValid q 1),
    evalSignedEdge_coboundaryD0 X K g _ _ _ _ (X.sqEdgeValid q 2),
    evalSignedEdge_coboundaryD0 X K g _ _ _ _ (X.sqEdgeValid q 3)]
  change (g (X.sqVertex q 1) - g (X.sqVertex q 0)) +
    (g (X.sqVertex q 2) - g (X.sqVertex q 1)) +
    (g (X.sqVertex q 3) - g (X.sqVertex q 2)) +
    (g (X.sqVertex q 0) - g (X.sqVertex q 3)) = 0
  ring

/-- Two color-indexed triangles are edge-adjacent when they share at least two color slots. -/
def TriangleEdgeAdjacent {V : ℕ} (X : ThreeColoredTwoComplex V)
    (t₁ t₂ : Fin X.triangleCount) : Prop :=
  ∃ k : Fin 3, ∀ j : Fin 3, j ≠ k → X.triVertex t₁ j = X.triVertex t₂ j

/-- A 3-colored 2-complex is triangle gallery-connected when all triangles are linked by shared
    edges from a base triangle and every vertex belongs to at least one triangle. -/
def IsTriangleGalleryConnected {V : ℕ} (X : ThreeColoredTwoComplex V) : Prop :=
  ∃ t₀ : Fin X.triangleCount,
    (∀ t : Fin X.triangleCount, Relation.ReflTransGen (TriangleEdgeAdjacent X) t₀ t) ∧
    (∀ v : Fin V, ∃ t : Fin X.triangleCount, X.triVertex t (X.color v) = v)

/-- Subspace of scalar potentials whose sum vanishes on every triangle of `X`. -/
def triangleZeroSumPotentials {V : ℕ} (X : ThreeColoredTwoComplex V) (K : Type*) [Field K] :
    Submodule K (Fin V → K) where
  carrier := {f | ∀ t : Fin X.triangleCount,
    f (X.triVertex t 0) + f (X.triVertex t 1) + f (X.triVertex t 2) = 0}
  add_mem' {f g} hf hg t := by
    simp only [Pi.add_apply]
    linear_combination hf t + hg t
  zero_mem' t := by simp
  smul_mem' c {f} hf t := by
    simp only [Pi.smul_apply, smul_eq_mul]
    linear_combination c * hf t

private lemma triangleZeroSum_step {V : ℕ} {X : ThreeColoredTwoComplex V}
    {K : Type*} [Field K] {f : Fin V → K}
    (hf : f ∈ triangleZeroSumPotentials X K)
    {t₁ t₂ : Fin X.triangleCount} (hadj : TriangleEdgeAdjacent X t₁ t₂) :
    ∀ c : Fin 3, f (X.triVertex t₁ c) = f (X.triVertex t₂ c) := by
  rcases hadj with ⟨k, hk⟩
  have h1 := hf t₁
  have h2 := hf t₂
  fin_cases k
  · have h1eq : X.triVertex t₁ 1 = X.triVertex t₂ 1 := hk 1 (by decide)
    have h2eq : X.triVertex t₁ 2 = X.triVertex t₂ 2 := hk 2 (by decide)
    have h0eq : f (X.triVertex t₁ 0) = f (X.triVertex t₂ 0) := by
      rw [h1eq, h2eq] at h1
      linear_combination h1 - h2
    intro c
    fin_cases c
    · exact h0eq
    · exact congrArg f h1eq
    · exact congrArg f h2eq
  · have h0eq : X.triVertex t₁ 0 = X.triVertex t₂ 0 := hk 0 (by decide)
    have h2eq : X.triVertex t₁ 2 = X.triVertex t₂ 2 := hk 2 (by decide)
    have h1eq : f (X.triVertex t₁ 1) = f (X.triVertex t₂ 1) := by
      rw [h0eq, h2eq] at h1
      linear_combination h1 - h2
    intro c
    fin_cases c
    · exact congrArg f h0eq
    · exact h1eq
    · exact congrArg f h2eq
  · have h0eq : X.triVertex t₁ 0 = X.triVertex t₂ 0 := hk 0 (by decide)
    have h1eq : X.triVertex t₁ 1 = X.triVertex t₂ 1 := hk 1 (by decide)
    have h2eq : f (X.triVertex t₁ 2) = f (X.triVertex t₂ 2) := by
      rw [h0eq, h1eq] at h1
      linear_combination h1 - h2
    intro c
    fin_cases c
    · exact congrArg f h0eq
    · exact congrArg f h1eq
    · exact h2eq

private lemma finrank_triangleZeroSumPotentials_le_two {V : ℕ} (X : ThreeColoredTwoComplex V)
    (K : Type*) [Field K] (hconn : IsTriangleGalleryConnected X) :
    Module.finrank K (triangleZeroSumPotentials X K) ≤ 2 := by
  rcases hconn with ⟨t₀, hreach, hcover⟩
  let eval01 : triangleZeroSumPotentials X K →ₗ[K] (Fin 2 → K) :=
    { toFun := fun f => ![f.1 (X.triVertex t₀ 0), f.1 (X.triVertex t₀ 1)]
      map_add' := fun f g => by
        ext i
        fin_cases i <;> rfl
      map_smul' := fun c f => by
        ext i
        fin_cases i <;> rfl }
  have hinj : Function.Injective eval01 := by
    intro f g hfg
    apply Subtype.ext
    have h0 : f.1 (X.triVertex t₀ 0) = g.1 (X.triVertex t₀ 0) :=
      congrFun hfg 0
    have h1 : f.1 (X.triVertex t₀ 1) = g.1 (X.triVertex t₀ 1) :=
      congrFun hfg 1
    have h2 : f.1 (X.triVertex t₀ 2) = g.1 (X.triVertex t₀ 2) := by
      have hf0 := f.2 t₀
      have hg0 := g.2 t₀
      linear_combination hf0 - hg0 - h0 - h1
    have hbase : ∀ c : Fin 3, f.1 (X.triVertex t₀ c) = g.1 (X.triVertex t₀ c) := by
      intro c
      fin_cases c
      · exact h0
      · exact h1
      · exact h2
    have hconst : ∀ (h : triangleZeroSumPotentials X K) (t : Fin X.triangleCount) (c : Fin 3),
        h.1 (X.triVertex t c) = h.1 (X.triVertex t₀ c) := by
      intro h t
      induction hreach t with
      | refl => intro c; rfl
      | tail _ hadj ih =>
        intro c
        rw [← triangleZeroSum_step h.2 hadj c, ih c]
    ext v
    rcases hcover v with ⟨t, ht⟩
    rw [← ht, hconst f t (X.color v), hconst g t (X.color v)]
    exact hbase (X.color v)
  have hle := LinearMap.finrank_le_finrank_of_injective hinj
  simpa [Module.finrank_fin_fun] using hle

/-- Canonical `ZMod 2` 1-cochain `Φ₂(f)` assigning `f(u)` when `c(w) = c(u) + 1` and `f(w)` when
    `c(u) = c(w) + 1`, symmetric on every properly 3-colored undirected edge. -/
def zmod2CyclicCochain {V : ℕ} (X : ThreeColoredTwoComplex V) :
    (Fin V → ZMod 2) →ₗ[ZMod 2] (Fin X.edgeCount → ZMod 2) where
  toFun f e :=
    if isForwardColorStep (X.color (X.edgeEndpoints e).1) (X.color (X.edgeEndpoints e).2) then
      f (X.edgeEndpoints e).1
    else
      f (X.edgeEndpoints e).2
  map_add' f g := by
    ext e
    simp only [Pi.add_apply]
    split_ifs <;> rfl
  map_smul' c f := by
    ext e
    simp only [Pi.smul_apply, smul_eq_mul, RingHom.id_apply]
    split_ifs <;> rfl

private lemma zmod2CyclicCochain_eval_directed {V : ℕ} (X : ThreeColoredTwoComplex V)
    (f : Fin V → ZMod 2) (e : Fin X.edgeCount) (rev : Bool) (u w : Fin V)
    (hmatch : edgeMatchesDirected X.edgeEndpoints e rev u w) :
    evalSignedEdge (zmod2CyclicCochain X f) e rev =
      if isForwardColorStep (X.color u) (X.color w) then f u else f w := by
  have hneg : ∀ x : ZMod 2, -x = x := by decide
  have heval : evalSignedEdge (zmod2CyclicCochain X f) e rev = zmod2CyclicCochain X f e := by
    unfold evalSignedEdge
    cases rev
    · rfl
    · exact hneg _
  rw [heval]
  unfold zmod2CyclicCochain edgeMatchesDirected at *
  cases rev
  · simp only [Bool.false_eq_true, ↓reduceIte, LinearMap.coe_mk, AddHom.coe_mk] at hmatch ⊢
    rw [hmatch]
  · simp only [↓reduceIte, LinearMap.coe_mk, AddHom.coe_mk] at hmatch ⊢
    have hne : X.color w ≠ X.color u := by
      have hprop := X.properEdgeColoring e
      rw [hmatch] at hprop
      exact hprop
    rw [hmatch, isForwardColorStep_xor hne.symm]
    cases isForwardColorStep (X.color u) (X.color w) <;> rfl

private lemma zmod2CyclicCochain_mem_sq {V : ℕ} (X : ThreeColoredTwoComplex V)
    (f : Fin V → ZMod 2) :
    zmod2CyclicCochain X f ∈ cocycleSubspaceSq X (ZMod 2) := by
  rw [cocycleSubspaceSq, LinearMap.mem_ker]
  ext q
  simp only [coboundaryDelta4, LinearMap.coe_mk, AddHom.coe_mk, Pi.zero_apply, Fin.sum_univ_four]
  rw [zmod2CyclicCochain_eval_directed X f _ _ _ _ (X.sqEdgeValid q 0),
    zmod2CyclicCochain_eval_directed X f _ _ _ _ (X.sqEdgeValid q 1),
    zmod2CyclicCochain_eval_directed X f _ _ _ _ (X.sqEdgeValid q 2),
    zmod2CyclicCochain_eval_directed X f _ _ _ _ (X.sqEdgeValid q 3)]
  rcases X.sqStrictlyTwoColored q with ⟨hc02, hc13, hc01⟩
  have h21 : isForwardColorStep (X.color (X.sqVertex q 1)) (X.color (X.sqVertex q 2)) =
      !isForwardColorStep (X.color (X.sqVertex q 0)) (X.color (X.sqVertex q 1)) := by
    rw [← hc02]
    exact isForwardColorStep_xor hc01
  have h23 : isForwardColorStep (X.color (X.sqVertex q 2)) (X.color (X.sqVertex q 3)) =
      isForwardColorStep (X.color (X.sqVertex q 0)) (X.color (X.sqVertex q 1)) := by
    rw [← hc02, ← hc13]
  have h30 : isForwardColorStep (X.color (X.sqVertex q 3)) (X.color (X.sqVertex q 0)) =
      !isForwardColorStep (X.color (X.sqVertex q 0)) (X.color (X.sqVertex q 1)) := by
    rw [← hc13]
    exact isForwardColorStep_xor hc01
  change (if isForwardColorStep (X.color (X.sqVertex q 0)) (X.color (X.sqVertex q 1)) then
      f (X.sqVertex q 0) else f (X.sqVertex q 1)) +
    (if isForwardColorStep (X.color (X.sqVertex q 1)) (X.color (X.sqVertex q 2)) then
      f (X.sqVertex q 1) else f (X.sqVertex q 2)) +
    (if isForwardColorStep (X.color (X.sqVertex q 2)) (X.color (X.sqVertex q 3)) then
      f (X.sqVertex q 2) else f (X.sqVertex q 3)) +
    (if isForwardColorStep (X.color (X.sqVertex q 3)) (X.color (X.sqVertex q 0)) then
      f (X.sqVertex q 3) else f (X.sqVertex q 0)) = 0
  rw [h21, h23, h30]
  have htwice : ∀ a b : ZMod 2, a + b + b + a = 0 := by decide
  have htwice2 : ∀ a b : ZMod 2, a + a + b + b = 0 := by decide
  cases isForwardColorStep (X.color (X.sqVertex q 0)) (X.color (X.sqVertex q 1))
  · simp only [Bool.false_eq_true, ↓reduceIte, Bool.not_false]
    exact htwice2 _ _
  · simp only [↓reduceIte, Bool.not_true, Bool.false_eq_true]
    exact htwice _ _

private lemma coboundaryDelta3_zmod2CyclicCochain {V : ℕ} (X : ThreeColoredTwoComplex V)
    (f : Fin V → ZMod 2) (t : Fin X.triangleCount) :
    coboundaryDelta3 X (ZMod 2) (zmod2CyclicCochain X f) t =
      f (X.triVertex t 0) + f (X.triVertex t 1) + f (X.triVertex t 2) := by
  simp only [coboundaryDelta3, LinearMap.coe_mk, AddHom.coe_mk, Fin.sum_univ_three]
  rw [zmod2CyclicCochain_eval_directed X f _ _ _ _ (X.triEdgeValid t 0),
    zmod2CyclicCochain_eval_directed X f _ _ _ _ (X.triEdgeValid t 1),
    zmod2CyclicCochain_eval_directed X f _ _ _ _ (X.triEdgeValid t 2)]
  change (if isForwardColorStep (X.color (X.triVertex t 0)) (X.color (X.triVertex t 1)) then
      f (X.triVertex t 0) else f (X.triVertex t 1)) +
    (if isForwardColorStep (X.color (X.triVertex t 1)) (X.color (X.triVertex t 2)) then
      f (X.triVertex t 1) else f (X.triVertex t 2)) +
    (if isForwardColorStep (X.color (X.triVertex t 2)) (X.color (X.triVertex t 0)) then
      f (X.triVertex t 2) else f (X.triVertex t 0)) =
    f (X.triVertex t 0) + f (X.triVertex t 1) + f (X.triVertex t 2)
  rw [X.triVertexColor t 0, X.triVertexColor t 1, X.triVertexColor t 2]
  simp [isForwardColorStep]

/-- Alternating color-signed 1-cochain `A_f(u → w) = s(c(u), c(w)) (f(u) + f(w))` over any field
    `K`, matching the exact extensive `b₁⁽⁴⁾` construction in the companion TypeScript laboratory. -/
def alternatingColorCochain {V : ℕ} (X : ThreeColoredTwoComplex V) (K : Type*) [Field K] :
    (Fin V → K) →ₗ[K] (Fin X.edgeCount → K) where
  toFun f e :=
    (cyclicColorSignInt (X.color (X.edgeEndpoints e).1) (X.color (X.edgeEndpoints e).2) : K) *
      (f (X.edgeEndpoints e).1 + f (X.edgeEndpoints e).2)
  map_add' f g := by
    ext e
    simp only [Pi.add_apply]
    ring
  map_smul' c f := by
    ext e
    simp only [Pi.smul_apply, smul_eq_mul, RingHom.id_apply]
    ring

private lemma alternatingColorCochain_eval_directed {V : ℕ} (X : ThreeColoredTwoComplex V)
    (K : Type*) [Field K] (f : Fin V → K) (e : Fin X.edgeCount) (rev : Bool) (u w : Fin V)
    (hmatch : edgeMatchesDirected X.edgeEndpoints e rev u w) :
    evalSignedEdge (alternatingColorCochain X K f) e rev =
      (cyclicColorSignInt (X.color u) (X.color w) : K) * (f u + f w) := by
  unfold evalSignedEdge alternatingColorCochain edgeMatchesDirected at *
  cases rev
  · simp only [Bool.false_eq_true, ↓reduceIte, LinearMap.coe_mk, AddHom.coe_mk] at hmatch ⊢
    rw [hmatch]
  · simp only [↓reduceIte, LinearMap.coe_mk, AddHom.coe_mk] at hmatch ⊢
    rw [hmatch, cyclicColorSignInt_antisymm (X.color u) (X.color w)]
    push_cast
    ring

private lemma alternatingColorCochain_mem_sq {V : ℕ} (X : ThreeColoredTwoComplex V)
    (K : Type*) [Field K] (f : Fin V → K) :
    alternatingColorCochain X K f ∈ cocycleSubspaceSq X K := by
  rw [cocycleSubspaceSq, LinearMap.mem_ker]
  ext q
  simp only [coboundaryDelta4, LinearMap.coe_mk, AddHom.coe_mk, Pi.zero_apply, Fin.sum_univ_four]
  rw [alternatingColorCochain_eval_directed X K f _ _ _ _ (X.sqEdgeValid q 0),
    alternatingColorCochain_eval_directed X K f _ _ _ _ (X.sqEdgeValid q 1),
    alternatingColorCochain_eval_directed X K f _ _ _ _ (X.sqEdgeValid q 2),
    alternatingColorCochain_eval_directed X K f _ _ _ _ (X.sqEdgeValid q 3)]
  rcases X.sqStrictlyTwoColored q with ⟨hc02, hc13, _⟩
  change (cyclicColorSignInt (X.color (X.sqVertex q 0)) (X.color (X.sqVertex q 1)) : K) *
      (f (X.sqVertex q 0) + f (X.sqVertex q 1)) +
    (cyclicColorSignInt (X.color (X.sqVertex q 1)) (X.color (X.sqVertex q 2)) : K) *
      (f (X.sqVertex q 1) + f (X.sqVertex q 2)) +
    (cyclicColorSignInt (X.color (X.sqVertex q 2)) (X.color (X.sqVertex q 3)) : K) *
      (f (X.sqVertex q 2) + f (X.sqVertex q 3)) +
    (cyclicColorSignInt (X.color (X.sqVertex q 3)) (X.color (X.sqVertex q 0)) : K) *
      (f (X.sqVertex q 3) + f (X.sqVertex q 0)) = 0
  rw [← hc02, ← hc13,
    cyclicColorSignInt_antisymm (X.color (X.sqVertex q 0)) (X.color (X.sqVertex q 1))]
  push_cast
  ring

private lemma coboundaryDelta3_alternatingColorCochain {V : ℕ} (X : ThreeColoredTwoComplex V)
    (K : Type*) [Field K] (f : Fin V → K) (t : Fin X.triangleCount) :
    coboundaryDelta3 X K (alternatingColorCochain X K f) t =
      2 * (f (X.triVertex t 0) + f (X.triVertex t 1) + f (X.triVertex t 2)) := by
  simp only [coboundaryDelta3, LinearMap.coe_mk, AddHom.coe_mk, Fin.sum_univ_three]
  rw [alternatingColorCochain_eval_directed X K f _ _ _ _ (X.triEdgeValid t 0),
    alternatingColorCochain_eval_directed X K f _ _ _ _ (X.triEdgeValid t 1),
    alternatingColorCochain_eval_directed X K f _ _ _ _ (X.triEdgeValid t 2)]
  change (cyclicColorSignInt (X.color (X.triVertex t 0)) (X.color (X.triVertex t 1)) : K) *
      (f (X.triVertex t 0) + f (X.triVertex t 1)) +
    (cyclicColorSignInt (X.color (X.triVertex t 1)) (X.color (X.triVertex t 2)) : K) *
      (f (X.triVertex t 1) + f (X.triVertex t 2)) +
    (cyclicColorSignInt (X.color (X.triVertex t 2)) (X.color (X.triVertex t 0)) : K) *
      (f (X.triVertex t 2) + f (X.triVertex t 0)) =
    2 * (f (X.triVertex t 0) + f (X.triVertex t 1) + f (X.triVertex t 2))
  rw [X.triVertexColor t 0, X.triVertexColor t 1, X.triVertexColor t 2]
  have hs01 : cyclicColorSignInt 0 1 = 1 := by decide
  have hs12 : cyclicColorSignInt 1 2 = 1 := by decide
  have hs20 : cyclicColorSignInt 2 0 = 1 := by decide
  rw [hs01, hs12, hs20]
  push_cast
  ring

private lemma finrank_range_add_finrank_ker_aux {K M N : Type*} [Field K]
    [AddCommGroup M] [Module K M] [Module.Finite K M]
    [AddCommGroup N] [Module K N] (f : M →ₗ[K] N) :
    Module.finrank K (LinearMap.range f) + Module.finrank K (LinearMap.ker f) =
      Module.finrank K M := by
  have h := Submodule.finrank_quotient_add_finrank (LinearMap.ker f)
  rwa [LinearEquiv.finrank_eq f.quotKerEquivRange] at h

private lemma linear_betti_gap_of_cochain_lift {V : ℕ} (X : ThreeColoredTwoComplex V)
    (K : Type*) [Field K]
    (Φ : (Fin V → K) →ₗ[K] (Fin X.edgeCount → K))
    (hRangeSq : ∀ f, Φ f ∈ cocycleSubspaceSq X K)
    (hKerBound : Module.finrank K (LinearMap.ker ((coboundaryDelta3 X K).comp Φ)) ≤ 2) :
    V + Module.finrank K (cocycleSubspaceSq X K ⊓ cocycleSubspaceTri X K :
        Submodule K (Fin X.edgeCount → K)) ≤
      Module.finrank K (cocycleSubspaceSq X K) + 2 := by
  let Z4 := cocycleSubspaceSq X K
  let Z3 := cocycleSubspaceTri X K
  let delta3OnZ4 : Z4 →ₗ[K] (Fin X.triangleCount → K) := (coboundaryDelta3 X K).comp Z4.subtype
  have hRankNullZ4 :
      Module.finrank K (LinearMap.range delta3OnZ4) +
        Module.finrank K (LinearMap.ker delta3OnZ4) =
      Module.finrank K Z4 :=
    finrank_range_add_finrank_ker_aux delta3OnZ4
  have hRankNullComp :
      Module.finrank K (LinearMap.range ((coboundaryDelta3 X K).comp Φ)) +
        Module.finrank K (LinearMap.ker ((coboundaryDelta3 X K).comp Φ)) = V := by
    have h := finrank_range_add_finrank_ker_aux ((coboundaryDelta3 X K).comp Φ)
    simpa [Module.finrank_fin_fun] using h
  have hRangeLe :
      LinearMap.range ((coboundaryDelta3 X K).comp Φ) ≤ LinearMap.range delta3OnZ4 := by
    rintro y ⟨f, rfl⟩
    exact ⟨⟨Φ f, hRangeSq f⟩, rfl⟩
  have hRangeMono :
      Module.finrank K (LinearMap.range ((coboundaryDelta3 X K).comp Φ)) ≤
        Module.finrank K (LinearMap.range delta3OnZ4) :=
    Submodule.finrank_mono hRangeLe
  let kerEquiv : LinearMap.ker delta3OnZ4 ≃ₗ[K] (Z4 ⊓ Z3 : Submodule K (Fin X.edgeCount → K)) :=
    { toFun := fun x => ⟨x.1.1, x.1.2, x.2⟩
      invFun := fun y => ⟨⟨y.1, y.2.1⟩, y.2.2⟩
      left_inv := fun _ => rfl
      right_inv := fun _ => rfl
      map_add' := fun _ _ => rfl
      map_smul' := fun _ _ => rfl }
  have hKerEq :
      Module.finrank K (LinearMap.ker delta3OnZ4) =
        Module.finrank K (Z4 ⊓ Z3 : Submodule K (Fin X.edgeCount → K)) :=
    kerEquiv.finrank_eq
  dsimp only [Z4, Z3] at hRankNullZ4 hKerEq
  omega

private lemma zmod2_linear_betti_gap {V : ℕ} (X : ThreeColoredTwoComplex V)
    (hconn : IsTriangleGalleryConnected X) :
    (V + Module.finrank (ZMod 2)
        (cocycleSubspaceSq X (ZMod 2) ⊓ cocycleSubspaceTri X (ZMod 2) :
          Submodule (ZMod 2) (Fin X.edgeCount → ZMod 2)) ≤
      Module.finrank (ZMod 2) (cocycleSubspaceSq X (ZMod 2)) + 2) ∧
    (cocycleSubspaceTri X (ZMod 2) ≤ cocycleSubspaceSq X (ZMod 2) →
      firstBettiTri X (ZMod 2) + V ≤ firstBettiSq X (ZMod 2) + 2) := by
  have hKerEq :
      LinearMap.ker ((coboundaryDelta3 X (ZMod 2)).comp (zmod2CyclicCochain X)) =
        triangleZeroSumPotentials X (ZMod 2) := by
    ext f
    simp only [LinearMap.mem_ker, LinearMap.comp_apply, funext_iff, Pi.zero_apply,
      coboundaryDelta3_zmod2CyclicCochain]
    rfl
  have hKerBound :
      Module.finrank (ZMod 2)
          (LinearMap.ker ((coboundaryDelta3 X (ZMod 2)).comp (zmod2CyclicCochain X))) ≤ 2 := by
    rw [hKerEq]
    exact finrank_triangleZeroSumPotentials_le_two X (ZMod 2) hconn
  have hMain := linear_betti_gap_of_cochain_lift X (ZMod 2) (zmod2CyclicCochain X)
    (zmod2CyclicCochain_mem_sq X) hKerBound
  refine ⟨hMain, ?_⟩
  intro hSub
  have hInf : cocycleSubspaceSq X (ZMod 2) ⊓ cocycleSubspaceTri X (ZMod 2) =
      cocycleSubspaceTri X (ZMod 2) := inf_eq_right.mpr hSub
  rw [hInf] at hMain
  have hB1LeTri :
      Module.finrank (ZMod 2) (coboundarySubspace X (ZMod 2)) ≤
        Module.finrank (ZMod 2) (cocycleSubspaceTri X (ZMod 2)) :=
    Submodule.finrank_mono (coboundarySubspace_le_tri X (ZMod 2))
  have hB1LeSq :
      Module.finrank (ZMod 2) (coboundarySubspace X (ZMod 2)) ≤
        Module.finrank (ZMod 2) (cocycleSubspaceSq X (ZMod 2)) :=
    Submodule.finrank_mono (coboundarySubspace_le_sq X (ZMod 2))
  unfold firstBettiTri firstBettiSq
  omega

private lemma odd_char_linear_betti_gap {V : ℕ} (X : ThreeColoredTwoComplex V)
    (K : Type*) [Field K] (hTwo : (2 : K) ≠ 0) (hconn : IsTriangleGalleryConnected X) :
    (V + Module.finrank K
        (cocycleSubspaceSq X K ⊓ cocycleSubspaceTri X K :
          Submodule K (Fin X.edgeCount → K)) ≤
      Module.finrank K (cocycleSubspaceSq X K) + 2) ∧
    (cocycleSubspaceTri X K ≤ cocycleSubspaceSq X K →
      firstBettiTri X K + V ≤ firstBettiSq X K + 2) := by
  have hKerEq :
      LinearMap.ker ((coboundaryDelta3 X K).comp (alternatingColorCochain X K)) =
        triangleZeroSumPotentials X K := by
    ext f
    simp only [LinearMap.mem_ker, LinearMap.comp_apply, funext_iff, Pi.zero_apply,
      coboundaryDelta3_alternatingColorCochain, mul_eq_zero, hTwo, false_or]
    rfl
  have hKerBound :
      Module.finrank K
          (LinearMap.ker ((coboundaryDelta3 X K).comp (alternatingColorCochain X K))) ≤ 2 := by
    rw [hKerEq]
    exact finrank_triangleZeroSumPotentials_le_two X K hconn
  have hMain := linear_betti_gap_of_cochain_lift X K (alternatingColorCochain X K)
    (alternatingColorCochain_mem_sq X K) hKerBound
  refine ⟨hMain, ?_⟩
  intro hSub
  have hInf : cocycleSubspaceSq X K ⊓ cocycleSubspaceTri X K =
      cocycleSubspaceTri X K := inf_eq_right.mpr hSub
  rw [hInf] at hMain
  have hB1LeTri :
      Module.finrank K (coboundarySubspace X K) ≤
        Module.finrank K (cocycleSubspaceTri X K) :=
    Submodule.finrank_mono (coboundarySubspace_le_tri X K)
  have hB1LeSq :
      Module.finrank K (coboundarySubspace X K) ≤
        Module.finrank K (cocycleSubspaceSq X K) :=
    Submodule.finrank_mono (coboundarySubspace_le_sq X K)
  unfold firstBettiTri firstBettiSq
  omega

/-- Octahedral pyramid derivation: if a 4-cycle `(v₀, v₁, v₂, v₃)` is coned by a pole `z` into
    four properly 3-colored triangles `(v_k, v_{k+1}, z)`, then the 4-cycle is automatically
    strictly 2-colored AND every 1-cochain vanishing on the four pyramid triangles vanishes on
    the 4-cycle. -/
private lemma octahedral_pyramid_two_coloring_and_flatness {K : Type*} [Ring K]
    (c : Fin 4 → Fin 3) (cz : Fin 3)
    (hEdgeProper : ∀ k : Fin 4, c k ≠ c (k + 1))
    (hSpokeProper : ∀ k : Fin 4, c k ≠ cz)
    (eEdge eSpoke : Fin 4 → K)
    (hPyramids : ∀ k : Fin 4, eEdge k + eSpoke (k + 1) - eSpoke k = 0) :
    (c 0 = c 2 ∧ c 1 = c 3 ∧ c 0 ≠ c 1) ∧
    (eEdge 0 + eEdge 1 + eEdge 2 + eEdge 3 = 0) := by
  have hOther : ∀ a b d : Fin 3, a ≠ b → a ≠ d → b ≠ d → ∀ x : Fin 3, x ≠ b → x ≠ d → x = a := by
    decide
  have h01 : c 0 ≠ c 1 := hEdgeProper 0
  have h12 : c 1 ≠ c 2 := hEdgeProper 1
  have h23 : c 2 ≠ c 3 := hEdgeProper 2
  have hc2 : c 2 = c 0 := hOther (c 0) (c 1) cz h01 (hSpokeProper 0) (hSpokeProper 1)
    (c 2) h12.symm (hSpokeProper 2)
  have hc3 : c 3 = c 1 := hOther (c 1) (c 0) cz h01.symm (hSpokeProper 1) (hSpokeProper 0)
    (c 3) (by rw [← hc2]; exact h23.symm) (hSpokeProper 3)
  refine ⟨⟨hc2.symm, hc3.symm, h01⟩, ?_⟩
  have hEqOf : ∀ a b d : K, a + b - d = 0 → a = d - b := fun a b d h => by
    have h1 : a + b = d := sub_eq_zero.mp h
    exact eq_sub_of_add_eq h1
  have hp0 : eEdge 0 = eSpoke 0 - eSpoke 1 := hEqOf _ _ _ (hPyramids 0)
  have hp1 : eEdge 1 = eSpoke 1 - eSpoke 2 := hEqOf _ _ _ (hPyramids 1)
  have hp2 : eEdge 2 = eSpoke 2 - eSpoke 3 := hEqOf _ _ _ (hPyramids 2)
  have hp3 : eEdge 3 = eSpoke 3 - eSpoke 0 := hEqOf _ _ _ (hPyramids 3)
  rw [hp0, hp1, hp2, hp3, sub_add_sub_cancel, sub_add_sub_cancel, sub_add_sub_cancel, sub_self]

/-- Every 4-cycle `q` of `X` is coned by a pole vertex `p` via four spoke edges `(p → sqVertex q k)`
    and four triangles `tri k` in `X` whose oriented boundary edges are `sqEdge q k` and the two
    incident spokes. -/
def HasOctahedralPyramids {V : ℕ} (X : ThreeColoredTwoComplex V) : Prop :=
  ∀ q : Fin X.squareCount,
    ∃ (p : Fin V) (spokeEdge : Fin 4 → Fin X.edgeCount) (spokeRev : Fin 4 → Bool)
      (tri : Fin 4 → Fin X.triangleCount),
      (∀ k : Fin 4,
        edgeMatchesDirected X.edgeEndpoints (spokeEdge k) (spokeRev k) p (X.sqVertex q k)) ∧
      (∀ k : Fin 4,
        let cu := X.color (X.sqVertex q k)
        let cw := X.color (X.sqVertex q (k + 1))
        let cp := X.color p
        X.triVertex (tri k) cu = X.sqVertex q k ∧
        X.triVertex (tri k) cw = X.sqVertex q (k + 1) ∧
        X.triVertex (tri k) cp = p ∧
        if cw = cu + 1 then
          (X.triEdge (tri k) cu, X.triEdgeRev (tri k) cu) = (X.sqEdge q k, X.sqEdgeRev q k) ∧
          (X.triEdge (tri k) cw, X.triEdgeRev (tri k) cw) = (spokeEdge (k + 1), !spokeRev (k + 1)) ∧
          (X.triEdge (tri k) cp, X.triEdgeRev (tri k) cp) = (spokeEdge k, spokeRev k)
        else
          (X.triEdge (tri k) cw, X.triEdgeRev (tri k) cw) = (X.sqEdge q k, !X.sqEdgeRev q k) ∧
          (X.triEdge (tri k) cu, X.triEdgeRev (tri k) cu) = (spokeEdge k, !spokeRev k) ∧
          (X.triEdge (tri k) cp, X.triEdgeRev (tri k) cp) = (spokeEdge (k + 1), spokeRev (k + 1)))

private lemma evalSignedEdge_not {edgeCount : ℕ} {K : Type*} [Ring K]
    (ω : Fin edgeCount → K) (e : Fin edgeCount) (rev : Bool) :
    evalSignedEdge ω e (!rev) = -evalSignedEdge ω e rev := by
  unfold evalSignedEdge
  cases rev <;> simp

private lemma edgeMatchesDirected_proper_color {V : ℕ} (X : ThreeColoredTwoComplex V)
    {e : Fin X.edgeCount} {rev : Bool} {u w : Fin V}
    (hmatch : edgeMatchesDirected X.edgeEndpoints e rev u w) :
    X.color u ≠ X.color w := by
  have hprop := X.properEdgeColoring e
  unfold edgeMatchesDirected at hmatch
  cases rev
  · simp only [Bool.false_eq_true, ↓reduceIte] at hmatch
    rw [hmatch] at hprop
    exact hprop
  · simp only [↓reduceIte] at hmatch
    rw [hmatch] at hprop
    exact hprop.symm

private lemma sum_fin3_of_distinct {K : Type*} [Field K] (f : Fin 3 → K)
    {a b c : Fin 3} (hab : a ≠ b) (hac : a ≠ c) (hbc : b ≠ c) :
    (∑ j : Fin 3, f j) = f a + f b + f c := by
  have hCases : ∀ x : Fin 3, x = 0 ∨ x = 1 ∨ x = 2 := by decide
  rcases hCases a with rfl | rfl | rfl <;>
    rcases hCases b with rfl | rfl | rfl <;>
    rcases hCases c with rfl | rfl | rfl <;>
    first | contradiction | (rw [Fin.sum_univ_three]; done) | (rw [Fin.sum_univ_three]; ring)

private lemma hasOctahedralPyramids_strict_two_coloring_and_cocycle_le {V : ℕ}
    (X : ThreeColoredTwoComplex V) (K : Type*) [Field K] (hPyr : HasOctahedralPyramids X) :
    (∀ q : Fin X.squareCount,
      X.color (X.sqVertex q 0) = X.color (X.sqVertex q 2) ∧
      X.color (X.sqVertex q 1) = X.color (X.sqVertex q 3) ∧
      X.color (X.sqVertex q 0) ≠ X.color (X.sqVertex q 1)) ∧
    cocycleSubspaceTri X K ≤ cocycleSubspaceSq X K := by
  constructor
  · intro q
    rcases hPyr q with ⟨p, spokeEdge, spokeRev, _, hSpoke, _⟩
    have hEdgeProper : ∀ k : Fin 4,
        X.color (X.sqVertex q k) ≠ X.color (X.sqVertex q (k + 1)) :=
      fun k => edgeMatchesDirected_proper_color X (X.sqEdgeValid q k)
    have hSpokeProper : ∀ k : Fin 4, X.color (X.sqVertex q k) ≠ X.color p :=
      fun k => (edgeMatchesDirected_proper_color X (hSpoke k)).symm
    exact (octahedral_pyramid_two_coloring_and_flatness (K := ℤ)
      (fun k => X.color (X.sqVertex q k)) (X.color p) hEdgeProper hSpokeProper
      (fun _ => 0) (fun _ => 0) (fun _ => by ring)).1
  · intro ω hω
    rw [cocycleSubspaceTri, LinearMap.mem_ker] at hω
    rw [cocycleSubspaceSq, LinearMap.mem_ker]
    ext q
    simp only [coboundaryDelta4, LinearMap.coe_mk, AddHom.coe_mk, Pi.zero_apply, Fin.sum_univ_four]
    rcases hPyr q with ⟨p, spokeEdge, spokeRev, tri, hSpoke, hTri⟩
    let eEdge : Fin 4 → K := fun k => evalSignedEdge ω (X.sqEdge q k) (X.sqEdgeRev q k)
    let eSpoke : Fin 4 → K := fun k => evalSignedEdge ω (spokeEdge k) (spokeRev k)
    have hEach : ∀ k : Fin 4, eEdge k = eSpoke (k + 1) - eSpoke k := by
      intro k
      set cu := X.color (X.sqVertex q k)
      set cw := X.color (X.sqVertex q (k + 1))
      set cp := X.color p
      have hcuw : cu ≠ cw := edgeMatchesDirected_proper_color X (X.sqEdgeValid q k)
      have hcup : cu ≠ cp := (edgeMatchesDirected_proper_color X (hSpoke k)).symm
      have hcwp : cw ≠ cp := (edgeMatchesDirected_proper_color X (hSpoke (k + 1))).symm
      have hTriZero :
          (∑ c : Fin 3, evalSignedEdge ω (X.triEdge (tri k) c) (X.triEdgeRev (tri k) c)) = 0 :=
        congrFun hω (tri k)
      rw [sum_fin3_of_distinct (fun c => evalSignedEdge ω (X.triEdge (tri k) c)
        (X.triEdgeRev (tri k) c)) hcuw hcup hcwp] at hTriZero
      dsimp only [cu, cw, cp] at hTriZero
      have hInc := (hTri k).2.2.2
      split_ifs at hInc with hfwd
      · rcases hInc with ⟨h1, h2, h3⟩
        rcases Prod.mk.inj h1 with ⟨he1, hr1⟩
        rcases Prod.mk.inj h2 with ⟨he2, hr2⟩
        rcases Prod.mk.inj h3 with ⟨he3, hr3⟩
        rw [he1, hr1, he2, hr2, he3, hr3, evalSignedEdge_not] at hTriZero
        change eEdge k + -eSpoke (k + 1) + eSpoke k = 0 at hTriZero
        linear_combination hTriZero
      · rcases hInc with ⟨h1, h2, h3⟩
        rcases Prod.mk.inj h1 with ⟨he1, hr1⟩
        rcases Prod.mk.inj h2 with ⟨he2, hr2⟩
        rcases Prod.mk.inj h3 with ⟨he3, hr3⟩
        rw [he1, hr1, he2, hr2, he3, hr3, evalSignedEdge_not, evalSignedEdge_not] at hTriZero
        change -eSpoke k + -eEdge k + eSpoke (k + 1) = 0 at hTriZero
        linear_combination -hTriZero
    change eEdge 0 + eEdge 1 + eEdge 2 + eEdge 3 = 0
    rw [hEach 0, hEach 1, hEach 2, hEach 3]
    change (eSpoke 1 - eSpoke 0) + (eSpoke 2 - eSpoke 1) +
      (eSpoke 3 - eSpoke 2) + (eSpoke 0 - eSpoke 3) = 0
    ring

/-- Encode a pair `(vertex, sheet) : Fin V × Fin 2` into `Fin (2 * V)` (`2 * v + sheet`). -/
def liftPairIndex {n : ℕ} (base : Fin n) (sheet : ZMod 2) : Fin (2 * n) :=
  ⟨2 * base.val + sheet.val, by
    have hs : sheet.val < 2 := ZMod.val_lt sheet
    omega⟩

/-- Decode `Fin (2 * n)` back to `(base : Fin n, sheet : ZMod 2)`. -/
def unliftBase {n : ℕ} (idx : Fin (2 * n)) : Fin n :=
  ⟨idx.val / 2, by omega⟩

/-- Sheet bit in `ZMod 2` of an index in `Fin (2 * n)`. -/
def unliftSheet {n : ℕ} (idx : Fin (2 * n)) : ZMod 2 :=
  (idx.val % 2 : ℕ)

private lemma unliftBase_liftPairIndex {n : ℕ} (base : Fin n) (sheet : ZMod 2) :
    unliftBase (liftPairIndex base sheet) = base := by
  apply Fin.ext
  have hs : sheet.val < 2 := ZMod.val_lt sheet
  simp [unliftBase, liftPairIndex]
  omega

private lemma unliftSheet_liftPairIndex {n : ℕ} (base : Fin n) (sheet : ZMod 2) :
    unliftSheet (liftPairIndex base sheet) = sheet := by
  have hs : sheet.val < 2 := ZMod.val_lt sheet
  have hmod : (2 * base.val + sheet.val) % 2 = sheet.val := by omega
  change (((2 * base.val + sheet.val) % 2 : ℕ) : ZMod 2) = sheet
  rw [hmod, ZMod.natCast_zmod_val]

private lemma liftPairIndex_unlift {n : ℕ} (idx : Fin (2 * n)) :
    liftPairIndex (unliftBase idx) (unliftSheet idx) = idx := by
  apply Fin.ext
  have hmod : ((idx.val % 2 : ℕ) : ZMod 2).val = idx.val % 2 := by
    rw [ZMod.val_natCast, Nat.mod_mod]
  change 2 * (idx.val / 2) + ((idx.val % 2 : ℕ) : ZMod 2).val = idx.val
  rw [hmod]
  omega

/-- Incidence degree of vertex `v` counting endpoint occurrences across all edges of `X`. -/
def vertexIncidenceDegree {V : ℕ} (X : ThreeColoredTwoComplex V) (v : Fin V) : ℕ :=
  (Finset.univ.filter fun p : Fin X.edgeCount × Bool =>
    (if p.2 then (X.edgeEndpoints p.1).2 else (X.edgeEndpoints p.1).1) = v).card

/-- Explicit flat `ZMod 2` cocycle double cover `X̃` doubling `V, E, F₃, F₄` while preserving
    `S₃` 3-coloring, strict 2-coloring of 4-cycles, and exact per-vertex degree. -/
def flatZMod2DoubleCover {V : ℕ} (X : ThreeColoredTwoComplex V)
    (α : Fin X.edgeCount → ZMod 2)
    (hFlatTri : α ∈ cocycleSubspaceTri X (ZMod 2))
    (hFlatSq : α ∈ cocycleSubspaceSq X (ZMod 2)) :
    ThreeColoredTwoComplex (2 * V) where
  color idx := X.color (unliftBase idx)
  edgeCount := 2 * X.edgeCount
  edgeEndpoints eIdx :=
    let e := unliftBase eIdx
    let s := unliftSheet eIdx
    (liftPairIndex (X.edgeEndpoints e).1 s, liftPairIndex (X.edgeEndpoints e).2 (s + α e))
  properEdgeColoring eIdx := by
    dsimp only
    rw [unliftBase_liftPairIndex, unliftBase_liftPairIndex]
    exact X.properEdgeColoring (unliftBase eIdx)
  triangleCount := 2 * X.triangleCount
  triVertex tIdx k :=
    let t := unliftBase tIdx
    let s := unliftSheet tIdx
    let shift : ZMod 2 :=
      match k with
      | ⟨0, _⟩ => 0
      | ⟨1, _⟩ => α (X.triEdge t 0)
      | ⟨2, _⟩ => α (X.triEdge t 0) + α (X.triEdge t 1)
    liftPairIndex (X.triVertex t k) (s + shift)
  triVertexColor tIdx k := by
    dsimp only
    rw [unliftBase_liftPairIndex]
    exact X.triVertexColor (unliftBase tIdx) k
  triEdge tIdx k :=
    let t := unliftBase tIdx
    let s := unliftSheet tIdx
    let baseShift : ZMod 2 :=
      match k with
      | ⟨0, _⟩ => 0
      | ⟨1, _⟩ => α (X.triEdge t 0)
      | ⟨2, _⟩ => α (X.triEdge t 0) + α (X.triEdge t 1)
    let eShift : ZMod 2 :=
      if X.triEdgeRev t k then baseShift + α (X.triEdge t k) else baseShift
    liftPairIndex (X.triEdge t k) (s + eShift)
  triEdgeRev tIdx k := X.triEdgeRev (unliftBase tIdx) k
  triEdgeValid tIdx k := by
    set t := unliftBase tIdx
    set s := unliftSheet tIdx
    have hZ2 : ∀ x : ZMod 2, x + x = 0 := by decide
    have hNegZ2 : ∀ x : ZMod 2, -x = x := by decide
    have hCancel : ∀ a b : ZMod 2, s + (a + b) + b = s + a := fun a b => by
      rw [add_assoc s, add_assoc a, hZ2, add_zero]
    have hTriSum : α (X.triEdge t 0) + α (X.triEdge t 1) + α (X.triEdge t 2) = 0 := by
      have h0 : coboundaryDelta3 X (ZMod 2) α t = 0 := congrFun hFlatTri t
      simp only [coboundaryDelta3, LinearMap.coe_mk, AddHom.coe_mk, Fin.sum_univ_three] at h0
      have hEval : ∀ j : Fin 3, evalSignedEdge α (X.triEdge t j) (X.triEdgeRev t j) =
          α (X.triEdge t j) := by
        intro j
        unfold evalSignedEdge
        cases X.triEdgeRev t j
        · rfl
        · exact hNegZ2 _
      rw [hEval 0, hEval 1, hEval 2] at h0
      exact h0
    have hF0 : (⟨0, by decide⟩ : Fin 3) = 0 := rfl
    have hF1 : (⟨1, by decide⟩ : Fin 3) = 1 := rfl
    have hF2 : (⟨2, by decide⟩ : Fin 3) = 2 := rfl
    have hAdd0 : ((0 : Fin 3) + 1) = 1 := by decide
    have hAdd1 : ((1 : Fin 3) + 1) = 2 := by decide
    have hAdd2 : ((2 : Fin 3) + 1) = 0 := by decide
    unfold edgeMatchesDirected
    dsimp only
    rw [unliftBase_liftPairIndex, unliftSheet_liftPairIndex]
    fin_cases k
    · dsimp only
      rw [hF0]
      have hBaseValid := X.triEdgeValid t 0
      unfold edgeMatchesDirected at hBaseValid
      rw [hAdd0] at hBaseValid ⊢
      cases hrev : X.triEdgeRev t 0
      · simp only [hrev, Bool.false_eq_true, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · rfl
        · congr 1; ring
      · simp only [hrev, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · congr 1; ring
        · congr 1; exact hCancel 0 (α (X.triEdge t 0))
    · dsimp only
      rw [hF1]
      have hBaseValid := X.triEdgeValid t 1
      unfold edgeMatchesDirected at hBaseValid
      rw [hAdd1] at hBaseValid ⊢
      cases hrev : X.triEdgeRev t 1
      · simp only [hrev, Bool.false_eq_true, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · rfl
        · congr 1; ring
      · simp only [hrev, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · rfl
        · congr 1; exact hCancel (α (X.triEdge t 0)) (α (X.triEdge t 1))
    · dsimp only
      rw [hF2]
      have hBaseValid := X.triEdgeValid t 2
      unfold edgeMatchesDirected at hBaseValid
      rw [hAdd2] at hBaseValid ⊢
      cases hrev : X.triEdgeRev t 2
      · simp only [hrev, Bool.false_eq_true, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · rfl
        · congr 1
          rw [add_assoc, hTriSum]
      · simp only [hrev, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · congr 1
          rw [hTriSum]
        · congr 1; exact hCancel (α (X.triEdge t 0) + α (X.triEdge t 1)) (α (X.triEdge t 2))
  squareCount := 2 * X.squareCount
  sqVertex qIdx k :=
    let q := unliftBase qIdx
    let s := unliftSheet qIdx
    let shift : ZMod 2 :=
      match k with
      | ⟨0, _⟩ => 0
      | ⟨1, _⟩ => α (X.sqEdge q 0)
      | ⟨2, _⟩ => α (X.sqEdge q 0) + α (X.sqEdge q 1)
      | ⟨3, _⟩ => α (X.sqEdge q 0) + α (X.sqEdge q 1) + α (X.sqEdge q 2)
    liftPairIndex (X.sqVertex q k) (s + shift)
  sqEdge qIdx k :=
    let q := unliftBase qIdx
    let s := unliftSheet qIdx
    let baseShift : ZMod 2 :=
      match k with
      | ⟨0, _⟩ => 0
      | ⟨1, _⟩ => α (X.sqEdge q 0)
      | ⟨2, _⟩ => α (X.sqEdge q 0) + α (X.sqEdge q 1)
      | ⟨3, _⟩ => α (X.sqEdge q 0) + α (X.sqEdge q 1) + α (X.sqEdge q 2)
    let eShift : ZMod 2 :=
      if X.sqEdgeRev q k then baseShift + α (X.sqEdge q k) else baseShift
    liftPairIndex (X.sqEdge q k) (s + eShift)
  sqEdgeRev qIdx k := X.sqEdgeRev (unliftBase qIdx) k
  sqEdgeValid qIdx k := by
    set q := unliftBase qIdx
    set s := unliftSheet qIdx
    have hZ2 : ∀ x : ZMod 2, x + x = 0 := by decide
    have hNegZ2 : ∀ x : ZMod 2, -x = x := by decide
    have hCancel : ∀ a b : ZMod 2, s + (a + b) + b = s + a := fun a b => by
      rw [add_assoc s, add_assoc a, hZ2, add_zero]
    have hSqSum : α (X.sqEdge q 0) + α (X.sqEdge q 1) + α (X.sqEdge q 2) +
        α (X.sqEdge q 3) = 0 := by
      have h0 : coboundaryDelta4 X (ZMod 2) α q = 0 := congrFun hFlatSq q
      simp only [coboundaryDelta4, LinearMap.coe_mk, AddHom.coe_mk, Fin.sum_univ_four] at h0
      have hEval : ∀ j : Fin 4, evalSignedEdge α (X.sqEdge q j) (X.sqEdgeRev q j) =
          α (X.sqEdge q j) := by
        intro j
        unfold evalSignedEdge
        cases X.sqEdgeRev q j
        · rfl
        · exact hNegZ2 _
      rw [hEval 0, hEval 1, hEval 2, hEval 3] at h0
      exact h0
    have hF0 : (⟨0, by decide⟩ : Fin 4) = 0 := rfl
    have hF1 : (⟨1, by decide⟩ : Fin 4) = 1 := rfl
    have hF2 : (⟨2, by decide⟩ : Fin 4) = 2 := rfl
    have hF3 : (⟨3, by decide⟩ : Fin 4) = 3 := rfl
    have hAdd0 : ((0 : Fin 4) + 1) = 1 := by decide
    have hAdd1 : ((1 : Fin 4) + 1) = 2 := by decide
    have hAdd2 : ((2 : Fin 4) + 1) = 3 := by decide
    have hAdd3 : ((3 : Fin 4) + 1) = 0 := by decide
    unfold edgeMatchesDirected
    dsimp only
    rw [unliftBase_liftPairIndex, unliftSheet_liftPairIndex]
    fin_cases k
    · dsimp only
      rw [hF0]
      have hBaseValid := X.sqEdgeValid q 0
      unfold edgeMatchesDirected at hBaseValid
      rw [hAdd0] at hBaseValid ⊢
      cases hrev : X.sqEdgeRev q 0
      · simp only [hrev, Bool.false_eq_true, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · rfl
        · congr 1; ring
      · simp only [hrev, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · congr 1; ring
        · congr 1; exact hCancel 0 (α (X.sqEdge q 0))
    · dsimp only
      rw [hF1]
      have hBaseValid := X.sqEdgeValid q 1
      unfold edgeMatchesDirected at hBaseValid
      rw [hAdd1] at hBaseValid ⊢
      cases hrev : X.sqEdgeRev q 1
      · simp only [hrev, Bool.false_eq_true, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · rfl
        · congr 1; ring
      · simp only [hrev, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · rfl
        · congr 1; exact hCancel (α (X.sqEdge q 0)) (α (X.sqEdge q 1))
    · dsimp only
      rw [hF2]
      have hBaseValid := X.sqEdgeValid q 2
      unfold edgeMatchesDirected at hBaseValid
      rw [hAdd2] at hBaseValid ⊢
      cases hrev : X.sqEdgeRev q 2
      · simp only [hrev, Bool.false_eq_true, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · rfl
        · congr 1; ring
      · simp only [hrev, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · rfl
        · congr 1; exact hCancel (α (X.sqEdge q 0) + α (X.sqEdge q 1)) (α (X.sqEdge q 2))
    · dsimp only
      rw [hF3]
      have hBaseValid := X.sqEdgeValid q 3
      unfold edgeMatchesDirected at hBaseValid
      rw [hAdd3] at hBaseValid ⊢
      cases hrev : X.sqEdgeRev q 3
      · simp only [hrev, Bool.false_eq_true, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · rfl
        · congr 1
          rw [add_assoc, hSqSum]
      · simp only [hrev, ↓reduceIte] at hBaseValid ⊢
        rw [hBaseValid]
        dsimp only
        apply congrArg₂ Prod.mk
        · congr 1
          rw [hSqSum]
        · congr 1; exact hCancel (α (X.sqEdge q 0) + α (X.sqEdge q 1) + α (X.sqEdge q 2)) (α (X.sqEdge q 3))
  sqStrictlyTwoColored qIdx := by
    dsimp only
    rw [unliftBase_liftPairIndex, unliftBase_liftPairIndex,
      unliftBase_liftPairIndex, unliftBase_liftPairIndex]
    exact X.sqStrictlyTwoColored (unliftBase qIdx)

private lemma flatZMod2DoubleCover_preserves_degree {V : ℕ} (X : ThreeColoredTwoComplex V)
    (α : Fin X.edgeCount → ZMod 2)
    (hFlatTri : α ∈ cocycleSubspaceTri X (ZMod 2))
    (hFlatSq : α ∈ cocycleSubspaceSq X (ZMod 2))
    (v : Fin V) (s : ZMod 2) :
    vertexIncidenceDegree (flatZMod2DoubleCover X α hFlatTri hFlatSq) (liftPairIndex v s) =
      vertexIncidenceDegree X v := by
  unfold vertexIncidenceDegree
  have hZ2 : ∀ x : ZMod 2, x + x = 0 := by decide
  refine Finset.card_bij
    (fun (p : Fin (2 * X.edgeCount) × Bool) _ => (unliftBase p.1, p.2))
    ?_ ?_ ?_
  · intro p hp
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hp ⊢
    cases hb : p.2 <;> simp only [hb, Bool.false_eq_true, ↓reduceIte, flatZMod2DoubleCover] at hp ⊢
    · have := congrArg unliftBase hp
      simpa only [unliftBase_liftPairIndex] using this
    · have := congrArg unliftBase hp
      simpa only [unliftBase_liftPairIndex] using this
  · intro p₁ hp₁ p₂ hp₂ heq
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hp₁ hp₂
    rcases Prod.ext_iff.mp heq with ⟨hBase, hBool⟩
    dsimp only at hBase hBool
    have hSheet : unliftSheet p₁.1 = unliftSheet p₂.1 := by
      cases hb : p₁.2
      · have hb2 : p₂.2 = false := by rw [← hBool, hb]
        simp only [hb, hb2, Bool.false_eq_true, ↓reduceIte, flatZMod2DoubleCover] at hp₁ hp₂
        have hs1 := congrArg unliftSheet hp₁
        have hs2 := congrArg unliftSheet hp₂
        simp only [unliftSheet_liftPairIndex] at hs1 hs2
        rw [hs1, hs2]
      · have hb2 : p₂.2 = true := by rw [← hBool, hb]
        simp only [hb, hb2, ↓reduceIte, flatZMod2DoubleCover] at hp₁ hp₂
        have hs1 := congrArg unliftSheet hp₁
        have hs2 := congrArg unliftSheet hp₂
        simp only [unliftSheet_liftPairIndex] at hs1 hs2
        rw [hBase] at hs1
        have h1 : unliftSheet p₁.1 = s + α (unliftBase p₂.1) := by
          calc unliftSheet p₁.1
              = unliftSheet p₁.1 + (α (unliftBase p₂.1) + α (unliftBase p₂.1)) := by
                rw [hZ2, add_zero]
            _ = (unliftSheet p₁.1 + α (unliftBase p₂.1)) + α (unliftBase p₂.1) := by ring
            _ = s + α (unliftBase p₂.1) := by rw [hs1]
        have h2 : unliftSheet p₂.1 = s + α (unliftBase p₂.1) := by
          calc unliftSheet p₂.1
              = unliftSheet p₂.1 + (α (unliftBase p₂.1) + α (unliftBase p₂.1)) := by
                rw [hZ2, add_zero]
            _ = (unliftSheet p₂.1 + α (unliftBase p₂.1)) + α (unliftBase p₂.1) := by ring
            _ = s + α (unliftBase p₂.1) := by rw [hs2]
        rw [h1, h2]
    refine Prod.ext ?_ hBool
    let e₁ : Fin (2 * X.edgeCount) := p₁.1
    let e₂ : Fin (2 * X.edgeCount) := p₂.1
    change e₁ = e₂
    rw [← liftPairIndex_unlift e₁, ← liftPairIndex_unlift e₂, hBase, hSheet]
  · intro q hq
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hq
    let sEdge : ZMod 2 := if q.2 then s + α q.1 else s
    refine ⟨(liftPairIndex q.1 sEdge, q.2), ?_, ?_⟩
    · simp only [Finset.mem_filter, Finset.mem_univ, true_and]
      cases hb : q.2 <;> simp only [hb, Bool.false_eq_true, ↓reduceIte, flatZMod2DoubleCover,
        unliftBase_liftPairIndex, unliftSheet_liftPairIndex, sEdge] at hq ⊢
      · rw [hq]
      · rw [hq, add_assoc, hZ2, add_zero]
    · exact Prod.ext (unliftBase_liftPairIndex q.1 sEdge) rfl

/-- Lifted edge index in `flatZMod2DoubleCover` traversing directed base edge `(e, rev)` starting
    from sheet `s`. -/
def liftDirectedEdge {edgeCount : ℕ} (α : Fin edgeCount → ZMod 2)
    (e : Fin edgeCount) (rev : Bool) (s : ZMod 2) : Fin (2 * edgeCount) :=
  liftPairIndex e (if rev then s + α e else s)

private lemma flatZMod2DoubleCover_liftDirectedEdge_valid {V : ℕ} (X : ThreeColoredTwoComplex V)
    (α : Fin X.edgeCount → ZMod 2)
    (hTri : α ∈ cocycleSubspaceTri X (ZMod 2)) (hSq : α ∈ cocycleSubspaceSq X (ZMod 2))
    (e : Fin X.edgeCount) (rev : Bool) (u w : Fin V) (s : ZMod 2)
    (hEdge : edgeMatchesDirected X.edgeEndpoints e rev u w) :
    edgeMatchesDirected (flatZMod2DoubleCover X α hTri hSq).edgeEndpoints
      (liftDirectedEdge α e rev s) rev (liftPairIndex u s) (liftPairIndex w (s + α e)) := by
  have hZ2 : ∀ x : ZMod 2, x + x = 0 := by decide
  unfold edgeMatchesDirected at hEdge ⊢
  unfold liftDirectedEdge flatZMod2DoubleCover
  dsimp only
  cases rev
  · simp only [Bool.false_eq_true, ↓reduceIte, unliftBase_liftPairIndex,
      unliftSheet_liftPairIndex] at hEdge ⊢
    rw [hEdge]
  · simp only [↓reduceIte, unliftBase_liftPairIndex, unliftSheet_liftPairIndex] at hEdge ⊢
    rw [hEdge]
    dsimp only
    congr 2
    rw [add_assoc, hZ2, add_zero]

private lemma flatZMod2DoubleCover_killer_cocycle_walks {V : ℕ} (X : ThreeColoredTwoComplex V)
    (α : Fin X.edgeCount → ZMod 2)
    (hTri : α ∈ cocycleSubspaceTri X (ZMod 2)) (hSq : α ∈ cocycleSubspaceSq X (ZMod 2))
    (v0 v1 v2 : Fin V) (e0 e1 e2 : Fin X.edgeCount) (r0 r1 r2 : Bool)
    (he0 : edgeMatchesDirected X.edgeEndpoints e0 r0 v0 v1)
    (he1 : edgeMatchesDirected X.edgeEndpoints e1 r1 v1 v2)
    (he2 : edgeMatchesDirected X.edgeEndpoints e2 r2 v2 v0)
    (hkiller : α e0 + α e1 + α e2 = 1) (s : ZMod 2) :
    let cov := flatZMod2DoubleCover X α hTri hSq
    let s1 := s + α e0
    let s2 := s1 + α e1
    let s4 := (s + 1) + α e0
    let s5 := s4 + α e1
    edgeMatchesDirected cov.edgeEndpoints (liftDirectedEdge α e0 r0 s) r0
      (liftPairIndex v0 s) (liftPairIndex v1 s1) ∧
    edgeMatchesDirected cov.edgeEndpoints (liftDirectedEdge α e1 r1 s1) r1
      (liftPairIndex v1 s1) (liftPairIndex v2 s2) ∧
    edgeMatchesDirected cov.edgeEndpoints (liftDirectedEdge α e2 r2 s2) r2
      (liftPairIndex v2 s2) (liftPairIndex v0 (s + 1)) ∧
    liftPairIndex v0 (s + 1) ≠ liftPairIndex v0 s ∧
    edgeMatchesDirected cov.edgeEndpoints (liftDirectedEdge α e0 r0 (s + 1)) r0
      (liftPairIndex v0 (s + 1)) (liftPairIndex v1 s4) ∧
    edgeMatchesDirected cov.edgeEndpoints (liftDirectedEdge α e1 r1 s4) r1
      (liftPairIndex v1 s4) (liftPairIndex v2 s5) ∧
    edgeMatchesDirected cov.edgeEndpoints (liftDirectedEdge α e2 r2 s5) r2
      (liftPairIndex v2 s5) (liftPairIndex v0 s) := by
  have hZ2 : ∀ x : ZMod 2, x + x = 0 := by decide
  have h10 : (1 : ZMod 2) ≠ 0 := by decide
  set s1 := s + α e0
  set s2 := s1 + α e1
  set s4 := (s + 1) + α e0
  set s5 := s4 + α e1
  have hs3 : s2 + α e2 = s + 1 := by
    calc s2 + α e2 = s + (α e0 + α e1 + α e2) := by ring
      _ = s + 1 := by rw [hkiller]
  have hs6 : s5 + α e2 = s := by
    calc s5 + α e2 = s + 1 + (α e0 + α e1 + α e2) := by ring
      _ = s + (1 + 1) := by rw [hkiller]; ring
      _ = s := by rw [hZ2, add_zero]
  have hNe : liftPairIndex v0 (s + 1) ≠ liftPairIndex v0 s := by
    intro hEq
    have hSh := congrArg unliftSheet hEq
    rw [unliftSheet_liftPairIndex, unliftSheet_liftPairIndex] at hSh
    have h1Eq0 : (1 : ZMod 2) = 0 := by
      have : s + 1 = s + 0 := by simpa only [add_zero] using hSh
      exact add_left_cancel this
    exact h10 h1Eq0
  refine ⟨flatZMod2DoubleCover_liftDirectedEdge_valid X α hTri hSq e0 r0 v0 v1 s he0,
    flatZMod2DoubleCover_liftDirectedEdge_valid X α hTri hSq e1 r1 v1 v2 s1 he1, ?_, hNe,
    flatZMod2DoubleCover_liftDirectedEdge_valid X α hTri hSq e0 r0 v0 v1 (s + 1) he0,
    flatZMod2DoubleCover_liftDirectedEdge_valid X α hTri hSq e1 r1 v1 v2 s4 he1, ?_⟩
  · simpa only [hs3] using
      flatZMod2DoubleCover_liftDirectedEdge_valid X α hTri hSq e2 r2 v2 v0 s2 he2
  · simpa only [hs6] using
      flatZMod2DoubleCover_liftDirectedEdge_valid X α hTri hSq e2 r2 v2 v0 s5 he2

/-- **Headline Theorem 1:** Exact linear `b₁⁽⁴⁾ - b₁⁽³⁾ ≥ V - 2` obstruction over both `ZMod 2`
    and every field of characteristic `≠ 2`, `HasOctahedralPyramids` derivation of strict
    2-coloring and `Z¹₃ ≤ Z¹₄` directly on `ThreeColoredTwoComplex`, exact 5-orthoplex 32-regular
    incidence across the `V ∈ {48, 96, 192, 384}` congruence-quotient tower, and flat `ZMod 2`
    double-cover degree/coloring preservation plus lifted 3-edge/6-edge killer-cocycle walks. -/
theorem thm_s3_three_colored_four_cycle_linear_betti_gap_and_q3_quotient_invariants :
    ((∀ facet : Fin 32, (orthoplexNeighborsWithGram facet 2).card = 5) ∧
      (∀ facet : Fin 32, (orthoplexNeighborsWithGram facet 0).card = 10) ∧
      (orthoplexUnorderedPairsWithGram 2).card = 80 ∧
      (orthoplexUnorderedPairsWithGram 0).card = 160) ∧
    (∀ V E F3 F4 : ℕ,
      (2 * E = 32 * V ↔ E = 16 * V) ∧
      (3 * F3 = 80 * V → 3 ∣ V ∧ F3 = 80 * (V / 3)) ∧
      (4 * F4 = 160 * V ↔ F4 = 40 * V)) ∧
    ((16 * 48 = 768 ∧ 80 * (48 / 3) = 1280 ∧ 40 * 48 = 1920) ∧
      (16 * 96 = 1536 ∧ 80 * (96 / 3) = 2560 ∧ 40 * 96 = 3840) ∧
      (16 * 192 = 3072 ∧ 80 * (192 / 3) = 5120 ∧ 40 * 192 = 7680) ∧
      (16 * 384 = 6144 ∧ 80 * (384 / 3) = 10240 ∧ 40 * 384 = 15360)) ∧
    (∀ (K : Type) [Field K] {V : ℕ} (X : ThreeColoredTwoComplex V),
      HasOctahedralPyramids X →
      (∀ q : Fin X.squareCount,
        X.color (X.sqVertex q 0) = X.color (X.sqVertex q 2) ∧
        X.color (X.sqVertex q 1) = X.color (X.sqVertex q 3) ∧
        X.color (X.sqVertex q 0) ≠ X.color (X.sqVertex q 1)) ∧
      cocycleSubspaceTri X K ≤ cocycleSubspaceSq X K) ∧
    (∀ {V : ℕ} (X : ThreeColoredTwoComplex V), IsTriangleGalleryConnected X →
      (V + Module.finrank (ZMod 2)
          (cocycleSubspaceSq X (ZMod 2) ⊓ cocycleSubspaceTri X (ZMod 2) :
            Submodule (ZMod 2) (Fin X.edgeCount → ZMod 2)) ≤
        Module.finrank (ZMod 2) (cocycleSubspaceSq X (ZMod 2)) + 2) ∧
      (HasOctahedralPyramids X →
        firstBettiTri X (ZMod 2) + V ≤ firstBettiSq X (ZMod 2) + 2)) ∧
    (∀ (K : Type) [Field K], (2 : K) ≠ 0 →
      ∀ {V : ℕ} (X : ThreeColoredTwoComplex V), IsTriangleGalleryConnected X →
        (V + Module.finrank K
            (cocycleSubspaceSq X K ⊓ cocycleSubspaceTri X K :
              Submodule K (Fin X.edgeCount → K)) ≤
          Module.finrank K (cocycleSubspaceSq X K) + 2) ∧
        (HasOctahedralPyramids X →
          firstBettiTri X K + V ≤ firstBettiSq X K + 2)) ∧
    (∀ {V : ℕ} (X : ThreeColoredTwoComplex V) (α : Fin X.edgeCount → ZMod 2)
      (hTri : α ∈ cocycleSubspaceTri X (ZMod 2)) (hSq : α ∈ cocycleSubspaceSq X (ZMod 2)),
      let cov := flatZMod2DoubleCover X α hTri hSq
      cov.edgeCount = 2 * X.edgeCount ∧
      cov.triangleCount = 2 * X.triangleCount ∧
      cov.squareCount = 2 * X.squareCount ∧
      (∀ v : Fin V, ∀ s : ZMod 2, vertexIncidenceDegree cov (liftPairIndex v s) =
        vertexIncidenceDegree X v) ∧
      (∀ (v0 v1 v2 : Fin V) (e0 e1 e2 : Fin X.edgeCount) (r0 r1 r2 : Bool),
        edgeMatchesDirected X.edgeEndpoints e0 r0 v0 v1 →
        edgeMatchesDirected X.edgeEndpoints e1 r1 v1 v2 →
        edgeMatchesDirected X.edgeEndpoints e2 r2 v2 v0 →
        α e0 + α e1 + α e2 = 1 →
        ∀ s : ZMod 2,
          let s1 := s + α e0
          let s2 := s1 + α e1
          let s4 := (s + 1) + α e0
          let s5 := s4 + α e1
          edgeMatchesDirected cov.edgeEndpoints (liftDirectedEdge α e0 r0 s) r0
            (liftPairIndex v0 s) (liftPairIndex v1 s1) ∧
          edgeMatchesDirected cov.edgeEndpoints (liftDirectedEdge α e1 r1 s1) r1
            (liftPairIndex v1 s1) (liftPairIndex v2 s2) ∧
          edgeMatchesDirected cov.edgeEndpoints (liftDirectedEdge α e2 r2 s2) r2
            (liftPairIndex v2 s2) (liftPairIndex v0 (s + 1)) ∧
          liftPairIndex v0 (s + 1) ≠ liftPairIndex v0 s ∧
          edgeMatchesDirected cov.edgeEndpoints (liftDirectedEdge α e0 r0 (s + 1)) r0
            (liftPairIndex v0 (s + 1)) (liftPairIndex v1 s4) ∧
          edgeMatchesDirected cov.edgeEndpoints (liftDirectedEdge α e1 r1 s4) r1
            (liftPairIndex v1 s4) (liftPairIndex v2 s5) ∧
          edgeMatchesDirected cov.edgeEndpoints (liftDirectedEdge α e2 r2 s5) r2
            (liftPairIndex v2 s5) (liftPairIndex v0 s))) := by
  refine ⟨orthoplexFacetGram_counts, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro V E F3 F4
    refine ⟨by omega, ?_, by omega⟩
    intro hF3
    have hDiv : 3 ∣ V := by omega
    refine ⟨hDiv, ?_⟩
    omega
  · norm_num
  · intro K _ V X hPyr
    exact hasOctahedralPyramids_strict_two_coloring_and_cocycle_le X K hPyr
  · intro V X hconn
    have hZ2 := zmod2_linear_betti_gap X hconn
    exact ⟨hZ2.1, fun hPyr =>
      hZ2.2 (hasOctahedralPyramids_strict_two_coloring_and_cocycle_le X (ZMod 2) hPyr).2⟩
  · intro K _ hTwo V X hconn
    have hOdd := odd_char_linear_betti_gap X K hTwo hconn
    exact ⟨hOdd.1, fun hPyr =>
      hOdd.2 (hasOctahedralPyramids_strict_two_coloring_and_cocycle_le X K hPyr).2⟩
  · intro V X α hTri hSq
    refine ⟨rfl, rfl, rfl,
      fun v s => flatZMod2DoubleCover_preserves_degree X α hTri hSq v s,
      fun v0 v1 v2 e0 e1 e2 r0 r1 r2 he0 he1 he2 hkiller s =>
        flatZMod2DoubleCover_killer_cocycle_walks X α hTri hSq v0 v1 v2 e0 e1 e2 r0 r1 r2
          he0 he1 he2 hkiller s⟩

/-! ## Section 2: `AdS₅` Geodesic Triangle Area, `W(B₅)` Bivector Isotropy, Curved Klein Metric, and `HasDerivAt` Maxwell ODE -/

/-- Exact 5-orthoplex geodesic step length `d = 2 log φ` where `φ = (1 + √5) / 2` satisfies
    `cosh d = 3 / 2`. -/
def orthoplexCellStep : ℝ := 2 * Real.log ((1 + Real.sqrt 5) / 2)

/-- Exact 5-orthoplex geodesic ridge-triangle interior angle `θ₃ = arccos(3 / 5)`. -/
def orthoplexTriangleAngle : ℝ := Real.arccos (3 / 5)

/-- True geodesic-tangent triangle area `A₃^{tan}(d) = (1 / 2) d² sin θ₃`. -/
def geodesicTangentTriangleArea (cellStep : ℝ) : ℝ :=
  (1 / 2) * cellStep ^ 2 * Real.sin orthoplexTriangleAngle

/-- Flat 60-degree Euclidean equilateral chord area `A₃^{flat}(d) = (√3 / 4) d²`. -/
def flatEquilateralTriangleArea (cellStep : ℝ) : ℝ :=
  (Real.sqrt 3 / 4) * cellStep ^ 2

private lemma orthoplexCellStep_cosh_and_angle :
    0 < orthoplexCellStep ∧
    Real.cosh orthoplexCellStep = 3 / 2 ∧
    (Real.cosh orthoplexCellStep ^ 2 - Real.cosh orthoplexCellStep) /
      Real.sinh orthoplexCellStep ^ 2 =
      Real.cosh orthoplexCellStep / (Real.cosh orthoplexCellStep + 1) ∧
    Real.cosh orthoplexCellStep / (Real.cosh orthoplexCellStep + 1) =
      Real.cos orthoplexTriangleAngle := by
  set φ : ℝ := (1 + Real.sqrt 5) / 2
  have hSqrt5Sq : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSqrt5Pos : 0 < Real.sqrt 5 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrt5Gt1 : 1 < Real.sqrt 5 := by nlinarith
  have hPhiGt1 : 1 < φ := by dsimp only [φ]; linarith
  have hPhiPos : 0 < φ := by linarith
  have hStepPos : 0 < orthoplexCellStep := by
    unfold orthoplexCellStep
    have hLogPos : 0 < Real.log φ := Real.log_pos hPhiGt1
    linarith
  have hExpPos : Real.exp orthoplexCellStep = (3 + Real.sqrt 5) / 2 := by
    unfold orthoplexCellStep
    have hTwo : 2 * Real.log φ = Real.log φ + Real.log φ := by ring
    rw [hTwo, Real.exp_add, Real.exp_log hPhiPos]
    dsimp only [φ]
    nlinarith [hSqrt5Sq]
  have hExpNeg : Real.exp (-orthoplexCellStep) = (3 - Real.sqrt 5) / 2 := by
    rw [Real.exp_neg, hExpPos]
    apply inv_eq_of_mul_eq_one_right
    nlinarith [hSqrt5Sq]
  have hCosh : Real.cosh orthoplexCellStep = 3 / 2 := by
    rw [Real.cosh_eq, hExpPos, hExpNeg]
    ring
  have hSinhSq : Real.sinh orthoplexCellStep ^ 2 = 5 / 4 := by
    have hId : Real.cosh orthoplexCellStep ^ 2 - Real.sinh orthoplexCellStep ^ 2 = 1 :=
      Real.cosh_sq_sub_sinh_sq orthoplexCellStep
    rw [hCosh] at hId
    linarith
  have hLaw :
      (Real.cosh orthoplexCellStep ^ 2 - Real.cosh orthoplexCellStep) /
        Real.sinh orthoplexCellStep ^ 2 =
        Real.cosh orthoplexCellStep / (Real.cosh orthoplexCellStep + 1) := by
    rw [hCosh, hSinhSq]
    norm_num
  have hCosEq :
      Real.cosh orthoplexCellStep / (Real.cosh orthoplexCellStep + 1) =
        Real.cos orthoplexTriangleAngle := by
    rw [hCosh]
    unfold orthoplexTriangleAngle
    rw [Real.cos_arccos (by norm_num) (by norm_num)]
    norm_num
  exact ⟨hStepPos, hCosh, hLaw, hCosEq⟩

private lemma orthoplexTriangle_angle_and_area (cellStep : ℝ) (hStep : 0 < cellStep) :
    Real.cos orthoplexTriangleAngle = 3 / 5 ∧
    Real.sin orthoplexTriangleAngle = 4 / 5 ∧
    geodesicTangentTriangleArea cellStep = (2 / 5) * cellStep ^ 2 ∧
    geodesicTangentTriangleArea cellStep < flatEquilateralTriangleArea cellStep ∧
    geodesicTangentTriangleArea cellStep / flatEquilateralTriangleArea cellStep =
      8 / (5 * Real.sqrt 3) ∧
    (flatEquilateralTriangleArea cellStep / geodesicTangentTriangleArea cellStep) ^ 2 = 75 / 64 := by
  have hCos : Real.cos orthoplexTriangleAngle = 3 / 5 := by
    unfold orthoplexTriangleAngle
    exact Real.cos_arccos (by norm_num) (by norm_num)
  have hSin : Real.sin orthoplexTriangleAngle = 4 / 5 := by
    unfold orthoplexTriangleAngle
    rw [Real.sin_arccos]
    have hEq : (1 : ℝ) - (3 / 5) ^ 2 = (4 / 5) ^ 2 := by norm_num
    rw [hEq, Real.sqrt_sq (by norm_num)]
  have hTan : geodesicTangentTriangleArea cellStep = (2 / 5) * cellStep ^ 2 := by
    unfold geodesicTangentTriangleArea
    rw [hSin]
    ring
  have hSqrt3Pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hStepSqPos : 0 < cellStep ^ 2 := sq_pos_of_pos hStep
  have hTwoFifthLt : (2 / 5 : ℝ) < Real.sqrt 3 / 4 := by
    have h64 : (8 : ℝ) < 5 * Real.sqrt 3 := by
      have hSq : (8 : ℝ) ^ 2 < (5 * Real.sqrt 3) ^ 2 := by
        rw [mul_pow, Real.sq_sqrt (by norm_num)]
        norm_num
      nlinarith
    linarith
  have hAreaLt : geodesicTangentTriangleArea cellStep < flatEquilateralTriangleArea cellStep := by
    rw [hTan, flatEquilateralTriangleArea]
    exact mul_lt_mul_of_pos_right hTwoFifthLt hStepSqPos
  have hRatio :
      geodesicTangentTriangleArea cellStep / flatEquilateralTriangleArea cellStep =
        8 / (5 * Real.sqrt 3) := by
    rw [hTan, flatEquilateralTriangleArea]
    field_simp [ne_of_gt hStepSqPos, ne_of_gt hSqrt3Pos]
    ring
  have hInvSq :
      (flatEquilateralTriangleArea cellStep / geodesicTangentTriangleArea cellStep) ^ 2 =
        75 / 64 := by
    rw [hTan, flatEquilateralTriangleArea]
    have hStepSqNe : cellStep ^ 2 ≠ 0 := ne_of_gt hStepSqPos
    field_simp [hStepSqNe]
    rw [Real.sq_sqrt (by norm_num)]
    ring
  exact ⟨hCos, hSin, hTan, hAreaLt, hRatio, hInvSq⟩

/-- Explicit enumeration of the `10` unordered coordinate 2-planes `{(i, j) : i < j}` of `Fin 5`. -/
def bivectorPair : Fin 10 → Fin 5 × Fin 5
  | ⟨0, _⟩ => (0, 1)
  | ⟨1, _⟩ => (0, 2)
  | ⟨2, _⟩ => (0, 3)
  | ⟨3, _⟩ => (0, 4)
  | ⟨4, _⟩ => (1, 2)
  | ⟨5, _⟩ => (1, 3)
  | ⟨6, _⟩ => (1, 4)
  | ⟨7, _⟩ => (2, 3)
  | ⟨8, _⟩ => (2, 4)
  | ⟨9, _⟩ => (3, 4)

/-- Index of an ordered pair `i < j` in `Fin 10`, with fallback `9` for `i ≥ j`. -/
def bivectorIndexOfOrdered (i j : Fin 5) : Fin 10 :=
  if i = 0 ∧ j = 1 then 0
  else if i = 0 ∧ j = 2 then 1
  else if i = 0 ∧ j = 3 then 2
  else if i = 0 ∧ j = 4 then 3
  else if i = 1 ∧ j = 2 then 4
  else if i = 1 ∧ j = 3 then 5
  else if i = 1 ∧ j = 4 then 6
  else if i = 2 ∧ j = 3 then 7
  else if i = 2 ∧ j = 4 then 8
  else 9

/-- Induced action of a coordinate permutation `σ ∈ S₅` on the `10` unordered coordinate 2-planes. -/
def permActBivector (σ : Equiv.Perm (Fin 5)) (p : Fin 10) : Fin 10 :=
  let a := σ (bivectorPair p).1
  let b := σ (bivectorPair p).2
  if a.val < b.val then bivectorIndexOfOrdered a b else bivectorIndexOfOrdered b a

/-- Orientation sign `±1` induced by `σ ∈ S₅` on basis bivector `e_i ∧ e_j` (`i < j`). -/
def permBivectorSign (σ : Equiv.Perm (Fin 5)) (p : Fin 10) : ℝ :=
  if (σ (bivectorPair p).1).val < (σ (bivectorPair p).2).val then 1 else -1

/-- Sign factor `±1` of a coordinate reflection `ε : Fin 5 → Bool` on axis `axis`. -/
def axisSignReal (ε : Fin 5 → Bool) (axis : Fin 5) : ℝ :=
  if ε axis then -1 else 1

/-- Sign factor `ε_i ε_j ∈ {±1}` of a coordinate sign flip `ε : Fin 5 → Bool` on bivector `p = (i, j)`. -/
def bivectorSignReal (ε : Fin 5 → Bool) (p : Fin 10) : ℝ :=
  axisSignReal ε (bivectorPair p).1 * axisSignReal ε (bivectorPair p).2

/-- Sign-flip average of a `10 × 10` bivector tensor over all `32` sign flips `ε : Fin 5 → Bool`. -/
def signFlipAverageBivector (T : Matrix (Fin 10) (Fin 10) ℝ) : Matrix (Fin 10) (Fin 10) ℝ :=
  fun p q =>
    (1 / 32 : ℝ) * ∑ ε : Fin 5 → Bool,
      bivectorSignReal ε p * bivectorSignReal ε q * T p q

/-- Full `W(B₅)` (`2⁵ · 5! = 3,840`) signed-permutation average of a `10 × 10` bivector tensor. -/
def wb5AverageBivector (T : Matrix (Fin 10) (Fin 10) ℝ) : Matrix (Fin 10) (Fin 10) ℝ :=
  fun p q =>
    (1 / 3840 : ℝ) *
      ∑ g : (Fin 5 → Bool) × Equiv.Perm (Fin 5),
        (bivectorSignReal g.1 (permActBivector g.2 p) * permBivectorSign g.2 p) *
        (bivectorSignReal g.1 (permActBivector g.2 q) * permBivectorSign g.2 q) *
        T (permActBivector g.2 p) (permActBivector g.2 q)

private lemma axisSignReal_sq (ε : Fin 5 → Bool) (i : Fin 5) :
    axisSignReal ε i * axisSignReal ε i = 1 := by
  unfold axisSignReal
  cases ε i <;> norm_num

private lemma bivectorSignReal_sq (ε : Fin 5 → Bool) (p : Fin 10) :
    bivectorSignReal ε p * bivectorSignReal ε p = 1 := by
  unfold bivectorSignReal
  calc axisSignReal ε (bivectorPair p).1 * axisSignReal ε (bivectorPair p).2 *
        (axisSignReal ε (bivectorPair p).1 * axisSignReal ε (bivectorPair p).2)
      = (axisSignReal ε (bivectorPair p).1 * axisSignReal ε (bivectorPair p).1) *
        (axisSignReal ε (bivectorPair p).2 * axisSignReal ε (bivectorPair p).2) := by ring
    _ = 1 := by rw [axisSignReal_sq, axisSignReal_sq, mul_one]

private lemma bivectorPair_distinct_axis {p q : Fin 10} (hne : p ≠ q) :
    ∃ m : Fin 5,
      ((m = (bivectorPair p).1 ∨ m = (bivectorPair p).2) ∧
        m ≠ (bivectorPair q).1 ∧ m ≠ (bivectorPair q).2) ∨
      ((m = (bivectorPair q).1 ∨ m = (bivectorPair q).2) ∧
        m ≠ (bivectorPair p).1 ∧ m ≠ (bivectorPair p).2) := by
  fin_cases p <;> fin_cases q <;> first | contradiction | decide

private lemma axisSignReal_update_eq (ε : Fin 5 → Bool) (m : Fin 5) :
    axisSignReal (Function.update ε m (!ε m)) m = -axisSignReal ε m := by
  unfold axisSignReal
  simp only [Function.update_self]
  cases ε m <;> norm_num

private lemma axisSignReal_update_ne (ε : Fin 5 → Bool) {m i : Fin 5} (hne : i ≠ m) :
    axisSignReal (Function.update ε m (!ε m)) i = axisSignReal ε i := by
  unfold axisSignReal
  rw [Function.update_of_ne hne]

private lemma bivectorPair_lt (p : Fin 10) : (bivectorPair p).1 ≠ (bivectorPair p).2 := by
  fin_cases p <;> decide

private lemma sum_bivectorSignReal_mul (p q : Fin 10) :
    (∑ ε : Fin 5 → Bool, bivectorSignReal ε p * bivectorSignReal ε q) =
      if p = q then 32 else 0 := by
  by_cases hpq : p = q
  · subst hpq
    simp only [↓reduceIte, bivectorSignReal_sq, Finset.sum_const, Finset.card_univ,
      Fintype.card_fun, Fintype.card_bool, Fintype.card_fin]
    norm_num
  · simp only [hpq, ↓reduceIte]
    rcases bivectorPair_distinct_axis hpq with ⟨m, hLeft | hRight⟩
    · let flipEquiv : (Fin 5 → Bool) ≃ (Fin 5 → Bool) :=
        { toFun := fun ε => Function.update ε m (!ε m)
          invFun := fun ε => Function.update ε m (!ε m)
          left_inv := fun ε => by
            ext i
            by_cases hi : i = m
            · subst hi; simp
            · simp [hi]
          right_inv := fun ε => by
            ext i
            by_cases hi : i = m
            · subst hi; simp
            · simp [hi] }
      have hNeg : ∀ ε : Fin 5 → Bool,
          bivectorSignReal (flipEquiv ε) p * bivectorSignReal (flipEquiv ε) q =
            -(bivectorSignReal ε p * bivectorSignReal ε q) := by
        intro ε
        unfold bivectorSignReal
        have hq1 : axisSignReal (flipEquiv ε) (bivectorPair q).1 =
            axisSignReal ε (bivectorPair q).1 :=
          axisSignReal_update_ne ε hLeft.2.1.symm
        have hq2 : axisSignReal (flipEquiv ε) (bivectorPair q).2 =
            axisSignReal ε (bivectorPair q).2 :=
          axisSignReal_update_ne ε hLeft.2.2.symm
        rcases hLeft.1 with hm1 | hm2
        · have hp2 : (bivectorPair p).2 ≠ m := by
            rw [hm1]; exact (bivectorPair_lt p).symm
          rw [← hm1, hq1, hq2]
          simp only [flipEquiv, Equiv.coe_fn_mk]
          rw [axisSignReal_update_eq, axisSignReal_update_ne ε hp2]
          ring
        · have hp1 : (bivectorPair p).1 ≠ m := by
            rw [hm2]; exact bivectorPair_lt p
          rw [← hm2, hq1, hq2]
          simp only [flipEquiv, Equiv.coe_fn_mk]
          rw [axisSignReal_update_ne ε hp1, axisSignReal_update_eq]
          ring
      have hEq :
          (∑ ε : Fin 5 → Bool, bivectorSignReal ε p * bivectorSignReal ε q) =
            -(∑ ε : Fin 5 → Bool, bivectorSignReal ε p * bivectorSignReal ε q) := by
        calc (∑ ε : Fin 5 → Bool, bivectorSignReal ε p * bivectorSignReal ε q)
            = ∑ ε : Fin 5 → Bool,
                bivectorSignReal (flipEquiv ε) p * bivectorSignReal (flipEquiv ε) q :=
              (Fintype.sum_equiv flipEquiv _ _ (fun _ => rfl)).symm
          _ = ∑ ε : Fin 5 → Bool, -(bivectorSignReal ε p * bivectorSignReal ε q) := by
              refine Finset.sum_congr rfl fun ε _ => hNeg ε
          _ = -(∑ ε : Fin 5 → Bool, bivectorSignReal ε p * bivectorSignReal ε q) := by
              rw [Finset.sum_neg_distrib]
      linarith
    · let flipEquiv : (Fin 5 → Bool) ≃ (Fin 5 → Bool) :=
        { toFun := fun ε => Function.update ε m (!ε m)
          invFun := fun ε => Function.update ε m (!ε m)
          left_inv := fun ε => by
            ext i
            by_cases hi : i = m
            · subst hi; simp
            · simp [hi]
          right_inv := fun ε => by
            ext i
            by_cases hi : i = m
            · subst hi; simp
            · simp [hi] }
      have hNeg : ∀ ε : Fin 5 → Bool,
          bivectorSignReal (flipEquiv ε) p * bivectorSignReal (flipEquiv ε) q =
            -(bivectorSignReal ε p * bivectorSignReal ε q) := by
        intro ε
        unfold bivectorSignReal
        have hp1 : axisSignReal (flipEquiv ε) (bivectorPair p).1 =
            axisSignReal ε (bivectorPair p).1 :=
          axisSignReal_update_ne ε hRight.2.1.symm
        have hp2 : axisSignReal (flipEquiv ε) (bivectorPair p).2 =
            axisSignReal ε (bivectorPair p).2 :=
          axisSignReal_update_ne ε hRight.2.2.symm
        rcases hRight.1 with hm1 | hm2
        · have hq2 : (bivectorPair q).2 ≠ m := by
            rw [hm1]; exact (bivectorPair_lt q).symm
          rw [hp1, hp2, ← hm1]
          simp only [flipEquiv, Equiv.coe_fn_mk]
          rw [axisSignReal_update_eq, axisSignReal_update_ne ε hq2]
          ring
        · have hq1 : (bivectorPair q).1 ≠ m := by
            rw [hm2]; exact bivectorPair_lt q
          rw [hp1, hp2, ← hm2]
          simp only [flipEquiv, Equiv.coe_fn_mk]
          rw [axisSignReal_update_ne ε hq1, axisSignReal_update_eq]
          ring
      have hEq :
          (∑ ε : Fin 5 → Bool, bivectorSignReal ε p * bivectorSignReal ε q) =
            -(∑ ε : Fin 5 → Bool, bivectorSignReal ε p * bivectorSignReal ε q) := by
        calc (∑ ε : Fin 5 → Bool, bivectorSignReal ε p * bivectorSignReal ε q)
            = ∑ ε : Fin 5 → Bool,
                bivectorSignReal (flipEquiv ε) p * bivectorSignReal (flipEquiv ε) q :=
              (Fintype.sum_equiv flipEquiv _ _ (fun _ => rfl)).symm
          _ = ∑ ε : Fin 5 → Bool, -(bivectorSignReal ε p * bivectorSignReal ε q) := by
              refine Finset.sum_congr rfl fun ε _ => hNeg ε
          _ = -(∑ ε : Fin 5 → Bool, bivectorSignReal ε p * bivectorSignReal ε q) := by
              rw [Finset.sum_neg_distrib]
      linarith

private lemma signFlipAverageBivector_eq (T : Matrix (Fin 10) (Fin 10) ℝ) (p q : Fin 10) :
    signFlipAverageBivector T p q = if p = q then T p p else 0 := by
  unfold signFlipAverageBivector
  rw [← Finset.sum_mul, sum_bivectorSignReal_mul]
  split_ifs with h
  · subst h; ring
  · ring

private lemma bivectorPair_indexOfOrdered {i j : Fin 5} (hij : i.val < j.val) :
    bivectorPair (bivectorIndexOfOrdered i j) = (i, j) := by
  fin_cases i <;> fin_cases j <;> simp_all [bivectorIndexOfOrdered, bivectorPair]

private lemma bivectorIndexOfOrdered_pair (p : Fin 10) :
    bivectorIndexOfOrdered (bivectorPair p).1 (bivectorPair p).2 = p := by
  fin_cases p <;> decide

private lemma permActBivector_set (σ : Equiv.Perm (Fin 5)) (p : Fin 10) :
    ({(bivectorPair (permActBivector σ p)).1, (bivectorPair (permActBivector σ p)).2} :
        Finset (Fin 5)) =
      {σ (bivectorPair p).1, σ (bivectorPair p).2} := by
  unfold permActBivector
  have hne : σ (bivectorPair p).1 ≠ σ (bivectorPair p).2 :=
    σ.injective.ne (bivectorPair_lt p)
  by_cases hlt : (σ (bivectorPair p).1).val < (σ (bivectorPair p).2).val
  · simp only [hlt, ↓reduceIte, bivectorPair_indexOfOrdered hlt]
  · have hgt : (σ (bivectorPair p).2).val < (σ (bivectorPair p).1).val := by
      have hval : (σ (bivectorPair p).1).val ≠ (σ (bivectorPair p).2).val :=
        fun h => hne (Fin.ext h)
      omega
    simp only [hlt, ↓reduceIte, bivectorPair_indexOfOrdered hgt]
    exact Finset.pair_comm _ _

private lemma bivectorPair_ext_set {p q : Fin 10}
    (hset : ({(bivectorPair p).1, (bivectorPair p).2} : Finset (Fin 5)) =
      {(bivectorPair q).1, (bivectorPair q).2}) : p = q := by
  fin_cases p <;> fin_cases q <;> first | rfl | (exfalso; revert hset; decide)

private lemma permActBivector_mul (σ τ : Equiv.Perm (Fin 5)) (p : Fin 10) :
    permActBivector (σ * τ) p = permActBivector σ (permActBivector τ p) := by
  apply bivectorPair_ext_set
  rw [permActBivector_set, permActBivector_set]
  have hτ := permActBivector_set τ p
  have hImg : ({σ (bivectorPair (permActBivector τ p)).1,
      σ (bivectorPair (permActBivector τ p)).2} : Finset (Fin 5)) =
      Finset.image σ {(bivectorPair (permActBivector τ p)).1,
        (bivectorPair (permActBivector τ p)).2} := by
    simp
  rw [hImg, hτ]
  simp [Equiv.Perm.mul_apply]

private lemma permActBivector_one (p : Fin 10) : permActBivector 1 p = p := by
  apply bivectorPair_ext_set
  simpa using permActBivector_set 1 p

private lemma permActBivector_bijective (σ : Equiv.Perm (Fin 5)) :
    Function.Bijective (permActBivector σ) := by
  refine Function.bijective_iff_has_inverse.mpr ⟨permActBivector σ⁻¹, ?_, ?_⟩
  · intro p
    rw [← permActBivector_mul, inv_mul_cancel, permActBivector_one]
  · intro p
    rw [← permActBivector_mul, mul_inv_cancel, permActBivector_one]

private lemma permActBivector_transitive (p q : Fin 10) :
    ∃ τ : Equiv.Perm (Fin 5), permActBivector τ p = q := by
  let swap01 : ∀ r : Fin 10, ∃ τ : Equiv.Perm (Fin 5), permActBivector τ 0 = r := by
    intro r
    have hPair : ∃ τ : Equiv.Perm (Fin 5),
        τ 0 = (bivectorPair r).1 ∧ τ 1 = (bivectorPair r).2 := by
      let a := (bivectorPair r).1
      let b := (bivectorPair r).2
      have hab : a ≠ b := bivectorPair_lt r
      let τ₁ := Equiv.swap (0 : Fin 5) a
      let τ₂ := Equiv.swap (τ₁ 1) b
      refine ⟨τ₂ * τ₁, ?_, ?_⟩
      · simp only [Equiv.Perm.mul_apply, τ₁, τ₂, Equiv.swap_apply_left]
        have ha1 : a ≠ τ₁ 1 := by
          have : τ₁ 0 ≠ τ₁ 1 := τ₁.injective.ne (by decide)
          simpa [τ₁] using this
        exact Equiv.swap_apply_of_ne_of_ne ha1 hab
      · simp [τ₂, b]
    rcases hPair with ⟨τ, h0, h1⟩
    refine ⟨τ, bivectorPair_ext_set ?_⟩
    rw [permActBivector_set]
    change ({τ 0, τ 1} : Finset (Fin 5)) = _
    rw [h0, h1]
  rcases swap01 p with ⟨τp, hτp⟩
  rcases swap01 q with ⟨τq, hτq⟩
  refine ⟨τq * τp⁻¹, ?_⟩
  rw [permActBivector_mul]
  have hinv : permActBivector τp⁻¹ p = 0 := by
    rw [← hτp, ← permActBivector_mul, inv_mul_cancel, permActBivector_one]
  rw [hinv, hτq]

private lemma wb5AverageBivector_eq (T : Matrix (Fin 10) (Fin 10) ℝ) :
    wb5AverageBivector T = ((1 / 10 : ℝ) * Matrix.trace T) • (1 : Matrix (Fin 10) (Fin 10) ℝ) := by
  ext p q
  unfold wb5AverageBivector
  rw [Fintype.sum_prod_type_right]
  have hInner : ∀ σ : Equiv.Perm (Fin 5),
      (∑ ε : Fin 5 → Bool,
        (bivectorSignReal ε (permActBivector σ p) * permBivectorSign σ p) *
        (bivectorSignReal ε (permActBivector σ q) * permBivectorSign σ q) *
        T (permActBivector σ p) (permActBivector σ q)) =
      if p = q then 32 * T (permActBivector σ p) (permActBivector σ p) else 0 := by
    intro σ
    have hFactor :
        (∑ ε : Fin 5 → Bool,
          (bivectorSignReal ε (permActBivector σ p) * permBivectorSign σ p) *
          (bivectorSignReal ε (permActBivector σ q) * permBivectorSign σ q) *
          T (permActBivector σ p) (permActBivector σ q)) =
        (∑ ε : Fin 5 → Bool,
          bivectorSignReal ε (permActBivector σ p) * bivectorSignReal ε (permActBivector σ q)) *
          (permBivectorSign σ p * permBivectorSign σ q *
            T (permActBivector σ p) (permActBivector σ q)) := by
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun ε _ => by ring
    rw [hFactor, sum_bivectorSignReal_mul]
    have hIff : permActBivector σ p = permActBivector σ q ↔ p = q :=
      (permActBivector_bijective σ).1.eq_iff
    by_cases hpq : p = q
    · subst hpq
      simp only [↓reduceIte]
      have hSignSq : permBivectorSign σ p * permBivectorSign σ p = 1 := by
        unfold permBivectorSign
        split_ifs <;> norm_num
      rw [hSignSq, one_mul]
    · have hne : permActBivector σ p ≠ permActBivector σ q := fun h => hpq (hIff.mp h)
      simp [hpq, hne]
  simp_rw [hInner]
  by_cases hpq : p = q
  · subst hpq
    simp only [↓reduceIte, Matrix.smul_apply, Matrix.one_apply_eq, smul_eq_mul, mul_one]
    have hOrbitConst : ∀ r : Fin 10,
        (∑ σ : Equiv.Perm (Fin 5), T (permActBivector σ r) (permActBivector σ r)) =
          ∑ σ : Equiv.Perm (Fin 5), T (permActBivector σ p) (permActBivector σ p) := by
      intro r
      rcases permActBivector_transitive p r with ⟨τ, hτ⟩
      refine Fintype.sum_equiv (Equiv.mulRight τ) _ _ fun σ => ?_
      change T (permActBivector σ r) (permActBivector σ r) =
        T (permActBivector (σ * τ) p) (permActBivector (σ * τ) p)
      rw [permActBivector_mul, hτ]
    have hTenTimes :
        10 * (∑ σ : Equiv.Perm (Fin 5), T (permActBivector σ p) (permActBivector σ p)) =
          120 * Matrix.trace T := by
      calc 10 * (∑ σ : Equiv.Perm (Fin 5), T (permActBivector σ p) (permActBivector σ p))
          = ∑ r : Fin 10,
              ∑ σ : Equiv.Perm (Fin 5), T (permActBivector σ p) (permActBivector σ p) := by
            simp [Finset.sum_const, Finset.card_univ]
        _ = ∑ r : Fin 10,
              ∑ σ : Equiv.Perm (Fin 5), T (permActBivector σ r) (permActBivector σ r) := by
            refine Finset.sum_congr rfl fun r _ => (hOrbitConst r).symm
        _ = ∑ σ : Equiv.Perm (Fin 5),
              ∑ r : Fin 10, T (permActBivector σ r) (permActBivector σ r) :=
            Finset.sum_comm
        _ = ∑ σ : Equiv.Perm (Fin 5), Matrix.trace T := by
            refine Finset.sum_congr rfl fun σ _ => ?_
            have hBij := permActBivector_bijective σ
            let ePerm : Fin 10 ≃ Fin 10 := Equiv.ofBijective (permActBivector σ) hBij
            simpa [Matrix.trace, Matrix.diag, ePerm] using
              Fintype.sum_equiv ePerm (fun r => T (ePerm r) (ePerm r)) (fun r => T r r)
                (fun _ => rfl)
        _ = 120 * Matrix.trace T := by
            have hCard : Fintype.card (Equiv.Perm (Fin 5)) = 120 := by
              rw [Fintype.card_perm, Fintype.card_fin]
              decide
            simp [Finset.sum_const, Finset.card_univ, hCard]
    rw [← Finset.mul_sum]
    linarith
  · simp [hpq]

/-- Euclidean radius squared `r² = ∑_i x_i²` in the 5D Klein ball. -/
def kleinRadiusSq (x : Fin 5 → ℝ) : ℝ :=
  ∑ i : Fin 5, (x i) ^ 2

/-- Exact 5D curved Klein-ball hyperbolic metric `g_{ij}(x) = δ_{ij}/(1 - r²) + x_i x_j/(1 - r²)²`. -/
def kleinMetric (x : Fin 5 → ℝ) : Matrix (Fin 5) (Fin 5) ℝ :=
  let u := 1 - kleinRadiusSq x
  fun i j => (if i = j then (1 : ℝ) / u else 0) + (x i * x j) / u ^ 2

/-- Exact 5D curved Klein-ball inverse metric `g^{ij}(x) = (1 - r²)(δ_{ij} - x_i x_j)`. -/
def kleinInvMetric (x : Fin 5 → ℝ) : Matrix (Fin 5) (Fin 5) ℝ :=
  let u := 1 - kleinRadiusSq x
  fun i j => u * ((if i = j then (1 : ℝ) else 0) - x i * x j)

/-- Exact `10 × 10` induced 2-form Riemannian inner product `G^{(2)}_{(ab),(cd)} = g^{ac} g^{bd} - g^{ad} g^{bc}`. -/
def kleinBivectorMetric (x : Fin 5 → ℝ) : Matrix (Fin 10) (Fin 10) ℝ :=
  fun p q =>
    let a := (bivectorPair p).1
    let b := (bivectorPair p).2
    let c := (bivectorPair q).1
    let d := (bivectorPair q).2
    kleinInvMetric x a c * kleinInvMetric x b d - kleinInvMetric x a d * kleinInvMetric x b c

private lemma kleinMetric_mul_inv (x : Fin 5 → ℝ) (hu : 1 - kleinRadiusSq x ≠ 0) :
    kleinMetric x * kleinInvMetric x = 1 ∧ kleinInvMetric x * kleinMetric x = 1 := by
  have hSymG : (kleinMetric x)ᵀ = kleinMetric x := by
    ext i j
    simp only [Matrix.transpose_apply]
    unfold kleinMetric
    by_cases h : i = j
    · subst h; rfl
    · simp only [h, Ne.symm h, ↓reduceIte]; ring
  have hSymInv : (kleinInvMetric x)ᵀ = kleinInvMetric x := by
    ext i j
    simp only [Matrix.transpose_apply]
    unfold kleinInvMetric
    by_cases h : i = j
    · subst h; rfl
    · simp only [h, Ne.symm h, ↓reduceIte]; ring
  have hLeft : kleinMetric x * kleinInvMetric x = 1 := by
    set u := 1 - kleinRadiusSq x
    ext i j
    simp only [Matrix.mul_apply, Matrix.one_apply]
    have hSplit :
        (∑ k : Fin 5,
          ((if i = k then (1 : ℝ) / u else 0) + x i * x k / u ^ 2) *
            (u * ((if k = j then 1 else 0) - x k * x j))) =
        (∑ k : Fin 5,
          (if i = k then (1 : ℝ) / u else 0) * (u * ((if k = j then 1 else 0) - x k * x j))) +
        (∑ k : Fin 5,
          (x i * x k / u ^ 2) * (u * (if k = j then (1 : ℝ) else 0))) -
        (∑ k : Fin 5, (x i * x k / u ^ 2) * (u * (x k * x j))) := by
      rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun k _ => by ring
    change (∑ k : Fin 5,
      ((if i = k then (1 : ℝ) / u else 0) + x i * x k / u ^ 2) *
        (u * ((if k = j then 1 else 0) - x k * x j))) = _
    rw [hSplit]
    have hS1 :
        (∑ k : Fin 5,
          (if i = k then (1 : ℝ) / u else 0) * (u * ((if k = j then 1 else 0) - x k * x j))) =
        (1 / u) * (u * ((if i = j then (1 : ℝ) else 0) - x i * x j)) := by
      rw [Finset.sum_eq_single i]
      · simp
      · intro k _ hki
        have : i ≠ k := Ne.symm hki
        simp [this]
      · intro hi; exact (hi (Finset.mem_univ i)).elim
    have hS2 :
        (∑ k : Fin 5, (x i * x k / u ^ 2) * (u * (if k = j then (1 : ℝ) else 0))) =
          (x i * x j / u ^ 2) * u := by
      rw [Finset.sum_eq_single j]
      · simp
      · intro k _ hkj; simp [hkj]
      · intro hj; exact (hj (Finset.mem_univ j)).elim
    have hS3 :
        (∑ k : Fin 5, (x i * x k / u ^ 2) * (u * (x k * x j))) =
          (x i * x j / u) * kleinRadiusSq x := by
      unfold kleinRadiusSq
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun k _ => ?_
      field_simp [hu]
    rw [hS1, hS2, hS3]
    have hR : kleinRadiusSq x = 1 - u := by
      change kleinRadiusSq x = 1 - (1 - kleinRadiusSq x)
      ring
    rw [hR]
    split_ifs <;> (field_simp [hu]; ring)
  refine ⟨hLeft, ?_⟩
  have hT := congrArg Matrix.transpose hLeft
  rw [Matrix.transpose_mul, hSymG, hSymInv, Matrix.transpose_one] at hT
  exact hT

private lemma det_one_sub_outer_product (x : Fin 5 → ℝ) :
    Matrix.det (fun i j : Fin 5 => (if i = j then (1 : ℝ) else 0) - x i * x j) =
      1 - kleinRadiusSq x := by
  let colX : Matrix (Fin 5) (Fin 1) ℝ := fun i _ => x i
  let rowX : Matrix (Fin 1) (Fin 5) ℝ := fun _ j => x j
  let M : Matrix (Fin 5 ⊕ Fin 1) (Fin 5 ⊕ Fin 1) ℝ :=
    Matrix.fromBlocks (1 : Matrix (Fin 5) (Fin 5) ℝ) colX rowX (1 : Matrix (Fin 1) (Fin 1) ℝ)
  let L1 : Matrix (Fin 5 ⊕ Fin 1) (Fin 5 ⊕ Fin 1) ℝ :=
    Matrix.fromBlocks (1 : Matrix (Fin 5) (Fin 5) ℝ) (-colX) 0 (1 : Matrix (Fin 1) (Fin 1) ℝ)
  let L2 : Matrix (Fin 5 ⊕ Fin 1) (Fin 5 ⊕ Fin 1) ℝ :=
    Matrix.fromBlocks (1 : Matrix (Fin 5) (Fin 5) ℝ) 0 (-rowX) (1 : Matrix (Fin 1) (Fin 1) ℝ)
  have hProd1 :
      L1 * M = Matrix.fromBlocks (1 - colX * rowX) 0 rowX (1 : Matrix (Fin 1) (Fin 1) ℝ) := by
    simp only [L1, M, Matrix.fromBlocks_multiply, Matrix.one_mul, Matrix.mul_one,
      Matrix.zero_mul, Matrix.neg_mul, zero_add, sub_eq_add_neg]
    congr 1
    simp
  have hProd2 :
      L2 * M = Matrix.fromBlocks (1 : Matrix (Fin 5) (Fin 5) ℝ) colX 0 (1 - rowX * colX) := by
    simp only [L2, M, Matrix.fromBlocks_multiply, Matrix.one_mul, Matrix.mul_one,
      Matrix.zero_mul, Matrix.neg_mul, add_zero, sub_eq_add_neg]
    congr 1
    · simp
    · rw [add_comm]
  have hDetL1 : Matrix.det L1 = 1 := by
    simp [L1, Matrix.det_fromBlocks_zero₂₁]
  have hDetL2 : Matrix.det L2 = 1 := by
    simp [L2, Matrix.det_fromBlocks_zero₁₂]
  have hDet1 : Matrix.det M = Matrix.det (1 - colX * rowX) := by
    have h := congrArg Matrix.det hProd1
    rw [Matrix.det_mul, hDetL1, one_mul, Matrix.det_fromBlocks_zero₁₂, Matrix.det_one, mul_one] at h
    exact h
  have hDet2 : Matrix.det M = Matrix.det (1 - rowX * colX) := by
    have h := congrArg Matrix.det hProd2
    rw [Matrix.det_mul, hDetL2, one_mul, Matrix.det_fromBlocks_zero₂₁, Matrix.det_one, one_mul] at h
    exact h
  let B : Matrix (Fin 5) (Fin 5) ℝ := fun i j => (if i = j then (1 : ℝ) else 0) - x i * x j
  have hMatEq : B = 1 - colX * rowX := by
    ext i j
    simp only [Matrix.sub_apply, Matrix.one_apply, Matrix.mul_apply, Fin.sum_univ_one]
    rfl
  have hScalar : Matrix.det (1 - rowX * colX) = 1 - kleinRadiusSq x := by
    rw [Matrix.det_unique]
    simp only [Matrix.sub_apply, Matrix.one_apply_eq, Matrix.mul_apply]
    unfold kleinRadiusSq
    congr 1
    refine Finset.sum_congr rfl fun i _ => by dsimp only [rowX, colX]; ring
  change Matrix.det B = 1 - kleinRadiusSq x
  rw [hMatEq, ← hDet1, hDet2, hScalar]

private lemma kleinMetric_det_and_bivector_spectrum (x : Fin 5 → ℝ)
    (hBall : kleinRadiusSq x < 1) :
    let u := 1 - kleinRadiusSq x
    Matrix.det (kleinInvMetric x) = u ^ 6 ∧
    Matrix.det (kleinMetric x) = u⁻¹ ^ 6 ∧
    Real.sqrt (Matrix.det (kleinMetric x)) = u⁻¹ ^ 3 ∧
    (∀ v : Fin 5 → ℝ, (∑ i : Fin 5, x i * v i) = 0 →
      let A : Matrix (Fin 5) (Fin 5) ℝ := fun i j => x i * v j - v i * x j
      kleinInvMetric x * A * kleinInvMetric x = u ^ 3 • A) ∧
    (∀ A : Matrix (Fin 5) (Fin 5) ℝ, Aᵀ = -A → A.mulVec x = 0 →
      kleinInvMetric x * A * kleinInvMetric x = u ^ 2 • A) ∧
    Matrix.trace (kleinBivectorMetric x) = 4 * u ^ 3 + 6 * u ^ 2 ∧
    ((1 / 10 : ℝ) * Matrix.trace (kleinBivectorMetric x)) *
        Real.sqrt (Matrix.det (kleinMetric x)) =
      (1 - (2 / 5 : ℝ) * kleinRadiusSq x) / u := by
  set u := 1 - kleinRadiusSq x
  have huPos : 0 < u := sub_pos.mpr hBall
  have huNe : u ≠ 0 := ne_of_gt huPos
  have hInvDet : Matrix.det (kleinInvMetric x) = u ^ 6 := by
    let B : Matrix (Fin 5) (Fin 5) ℝ :=
      fun i j => (if i = j then (1 : ℝ) else 0) - x i * x j
    have hSmul : kleinInvMetric x = u • B := by
      ext i j; rfl
    rw [hSmul, Matrix.det_smul, Fintype.card_fin, det_one_sub_outer_product x]
    change u ^ 5 * u = u ^ 6
    ring
  have hDet : Matrix.det (kleinMetric x) = u⁻¹ ^ 6 := by
    have hMul := congrArg Matrix.det (kleinMetric_mul_inv x huNe).1
    rw [Matrix.det_mul, Matrix.det_one, hInvDet] at hMul
    have hPowNe : u ^ 6 ≠ 0 := pow_ne_zero 6 huNe
    have hEq : Matrix.det (kleinMetric x) * u ^ 6 = u⁻¹ ^ 6 * u ^ 6 := by
      rw [hMul, ← mul_pow, inv_mul_cancel₀ huNe, one_pow]
    exact mul_right_cancel₀ hPowNe hEq
  have hSqrtDet : Real.sqrt (Matrix.det (kleinMetric x)) = u⁻¹ ^ 3 := by
    rw [hDet]
    have hSq : u⁻¹ ^ 6 = (u⁻¹ ^ 3) ^ 2 := by ring
    rw [hSq, Real.sqrt_sq (pow_nonneg (inv_nonneg.mpr (le_of_lt huPos)) 3)]
  have hInvX : (kleinInvMetric x).mulVec x = u ^ 2 • x := by
    ext i
    simp only [Matrix.mulVec, dotProduct, kleinInvMetric, Pi.smul_apply, smul_eq_mul]
    have hSum :
        (∑ j : Fin 5, u * ((if i = j then (1 : ℝ) else 0) - x i * x j) * x j) =
        u * (∑ j : Fin 5, (if i = j then (1 : ℝ) else 0) * x j) -
        u * x i * kleinRadiusSq x := by
      unfold kleinRadiusSq
      rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun j _ => by ring
    rw [hSum]
    have hDelta : (∑ j : Fin 5, (if i = j then (1 : ℝ) else 0) * x j) = x i := by
      rw [Finset.sum_eq_single i]
      · simp
      · intro j _ hji; simp [Ne.symm hji]
      · intro hi; exact (hi (Finset.mem_univ i)).elim
    rw [hDelta]
    have hR : kleinRadiusSq x = 1 - u := by
      change kleinRadiusSq x = 1 - (1 - kleinRadiusSq x)
      ring
    rw [hR]
    ring
  have hInvPerp : ∀ v : Fin 5 → ℝ, (∑ i : Fin 5, x i * v i) = 0 →
      (kleinInvMetric x).mulVec v = u • v := by
    intro v hv
    ext i
    simp only [Matrix.mulVec, dotProduct, kleinInvMetric, Pi.smul_apply, smul_eq_mul]
    have hSum :
        (∑ j : Fin 5, u * ((if i = j then (1 : ℝ) else 0) - x i * x j) * v j) =
        u * (∑ j : Fin 5, (if i = j then (1 : ℝ) else 0) * v j) -
        u * x i * (∑ j : Fin 5, x j * v j) := by
      rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun j _ => by ring
    rw [hSum, hv, mul_zero, sub_zero]
    have hDelta : (∑ j : Fin 5, (if i = j then (1 : ℝ) else 0) * v j) = v i := by
      rw [Finset.sum_eq_single i]
      · simp
      · intro j _ hji; simp [Ne.symm hji]
      · intro hi; exact (hi (Finset.mem_univ i)).elim
    rw [hDelta]
  have hRadial : ∀ v : Fin 5 → ℝ, (∑ i : Fin 5, x i * v i) = 0 →
      let A : Matrix (Fin 5) (Fin 5) ℝ := fun i j => x i * v j - v i * x j
      kleinInvMetric x * A * kleinInvMetric x = u ^ 3 • A := by
    intro v hv
    set A : Matrix (Fin 5) (Fin 5) ℝ := fun i j => x i * v j - v i * x j
    change kleinInvMetric x * A * kleinInvMetric x = u ^ 3 • A
    have hSymInv : ∀ i j, kleinInvMetric x i j = kleinInvMetric x j i := by
      intro i j
      unfold kleinInvMetric
      by_cases h : i = j
      · subst h; rfl
      · simp only [h, Ne.symm h, ↓reduceIte]; ring
    ext i j
    simp only [Matrix.mul_apply, Matrix.smul_apply, smul_eq_mul]
    have hStep1 : ∀ k : Fin 5,
        (∑ l : Fin 5, kleinInvMetric x i l * A l k) =
          u ^ 2 * x i * v k - u * v i * x k := by
      intro k
      have hDist :
          (∑ l : Fin 5, kleinInvMetric x i l * A l k) =
          (kleinInvMetric x).mulVec x i * v k - (kleinInvMetric x).mulVec v i * x k := by
        simp only [A, Matrix.mulVec, dotProduct, Finset.sum_mul, ← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl fun l _ => by ring
      rw [hDist, hInvX, hInvPerp v hv]
      simp only [Pi.smul_apply, smul_eq_mul]
    have hStep1' :
        (∑ k : Fin 5, (∑ l : Fin 5, kleinInvMetric x i l * A l k) *
            kleinInvMetric x k j) =
          ∑ k : Fin 5, (u ^ 2 * x i * v k - u * v i * x k) * kleinInvMetric x k j :=
      Finset.sum_congr rfl fun k _ => by rw [hStep1 k]
    rw [hStep1']
    have hStep2 :
        (∑ k : Fin 5, (u ^ 2 * x i * v k - u * v i * x k) * kleinInvMetric x k j) =
        u ^ 2 * x i * ((kleinInvMetric x).mulVec v j) -
        u * v i * ((kleinInvMetric x).mulVec x j) := by
      simp only [Matrix.mulVec, dotProduct, Finset.mul_sum, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun k _ => by
        rw [hSymInv k j]
        ring
    rw [hStep2, hInvX, hInvPerp v hv]
    simp only [A, Pi.smul_apply, smul_eq_mul]
    ring
  have hTransverse : ∀ A : Matrix (Fin 5) (Fin 5) ℝ, Aᵀ = -A → A.mulVec x = 0 →
      kleinInvMetric x * A * kleinInvMetric x = u ^ 2 • A := by
    intro A hSkew hAx
    have hXA : ∀ j : Fin 5, (∑ k : Fin 5, x k * A k j) = 0 := by
      intro j
      have h0 : A.mulVec x j = 0 := congrFun hAx j
      simp only [Matrix.mulVec, dotProduct] at h0
      have hAnt : ∀ k, A k j = -A j k := by
        intro k
        have := congrFun (congrFun hSkew j) k
        simpa [Matrix.transpose_apply, Matrix.neg_apply] using this
      calc (∑ k : Fin 5, x k * A k j)
          = -(∑ k : Fin 5, A j k * x k) := by
            rw [← Finset.sum_neg_distrib]
            refine Finset.sum_congr rfl fun k _ => by rw [hAnt k]; ring
        _ = 0 := by rw [h0, neg_zero]
    have hLeftA : kleinInvMetric x * A = u • A := by
      ext i j
      simp only [Matrix.mul_apply, Matrix.smul_apply, smul_eq_mul]
      have hSplit :
          (∑ k : Fin 5, u * ((if i = k then (1 : ℝ) else 0) - x i * x k) * A k j) =
          u * (∑ k : Fin 5, (if i = k then (1 : ℝ) else 0) * A k j) -
          u * x i * (∑ k : Fin 5, x k * A k j) := by
        rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl fun k _ => by ring
      change (∑ k : Fin 5, u * ((if i = k then (1 : ℝ) else 0) - x i * x k) * A k j) = _
      rw [hSplit, hXA j, mul_zero, sub_zero]
      rw [Finset.sum_eq_single i]
      · simp
      · intro k _ hki; simp [Ne.symm hki]
      · intro hi; exact (hi (Finset.mem_univ i)).elim
    rw [hLeftA, Matrix.smul_mul]
    ext i j
    simp only [Matrix.mul_apply, Matrix.smul_apply, smul_eq_mul]
    have hSplit :
        (∑ k : Fin 5, A i k * (u * ((if k = j then (1 : ℝ) else 0) - x k * x j))) =
        u * (∑ k : Fin 5, A i k * (if k = j then (1 : ℝ) else 0)) -
        u * x j * (A.mulVec x i) := by
      simp only [Matrix.mulVec, dotProduct, Finset.mul_sum, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun k _ => by ring
    change u * (∑ k : Fin 5, A i k * (u * ((if k = j then (1 : ℝ) else 0) - x k * x j))) = _
    rw [hSplit, hAx, Pi.zero_apply, mul_zero, sub_zero]
    rw [Finset.sum_eq_single j]
    · simp; ring
    · intro k _ hkj; simp [hkj]
    · intro hj; exact (hj (Finset.mem_univ j)).elim
  have hTrace : Matrix.trace (kleinBivectorMetric x) = 4 * u ^ 3 + 6 * u ^ 2 := by
    have hDiag : ∀ p : Fin 10,
        kleinBivectorMetric x p p =
          u ^ 2 * (1 - (x (bivectorPair p).1) ^ 2 - (x (bivectorPair p).2) ^ 2) := by
      intro p
      unfold kleinBivectorMetric kleinInvMetric
      have hne := bivectorPair_lt p
      simp only [↓reduceIte, hne, hne.symm]
      ring
    simp only [Matrix.trace, Matrix.diag, hDiag, Fin.sum_univ_succ, Fin.sum_univ_zero,
      bivectorPair]
    change u ^ 2 * (1 - x 0 ^ 2 - x 1 ^ 2) +
      (u ^ 2 * (1 - x 0 ^ 2 - x 2 ^ 2) +
      (u ^ 2 * (1 - x 0 ^ 2 - x 3 ^ 2) +
      (u ^ 2 * (1 - x 0 ^ 2 - x 4 ^ 2) +
      (u ^ 2 * (1 - x 1 ^ 2 - x 2 ^ 2) +
      (u ^ 2 * (1 - x 1 ^ 2 - x 3 ^ 2) +
      (u ^ 2 * (1 - x 1 ^ 2 - x 4 ^ 2) +
      (u ^ 2 * (1 - x 2 ^ 2 - x 3 ^ 2) +
      (u ^ 2 * (1 - x 2 ^ 2 - x 4 ^ 2) +
      (u ^ 2 * (1 - x 3 ^ 2 - x 4 ^ 2) + 0))))))))) =
      4 * u ^ 3 + 6 * u ^ 2
    have hU : u = 1 - (x 0 ^ 2 + x 1 ^ 2 + x 2 ^ 2 + x 3 ^ 2 + x 4 ^ 2) := by
      change 1 - (∑ i : Fin 5, (x i) ^ 2) = _
      simp [Fin.sum_univ_five]
    rw [hU]
    ring
  have hVolWeighted :
      ((1 / 10 : ℝ) * Matrix.trace (kleinBivectorMetric x)) *
          Real.sqrt (Matrix.det (kleinMetric x)) =
        (1 - (2 / 5 : ℝ) * kleinRadiusSq x) / u := by
    rw [hTrace, hSqrtDet]
    have hR : kleinRadiusSq x = 1 - u := by
      change kleinRadiusSq x = 1 - (1 - kleinRadiusSq x)
      ring
    rw [hR]
    field_simp [huNe]
    ring
  exact ⟨hInvDet, hDet, hSqrtDet, hRadial, hTransverse, hTrace, hVolWeighted⟩

/-- Exact elementary closed-form curved `AdS₅` on-shell harmonic Maxwell 2-form radial profile
    `f(y) = g(y²)` in the conformal coordinate `y = tanh(ρ / 2) ∈ (0, 1)`. -/
def maxwellProfileY (y : ℝ) : ℝ :=
  (5 / 16 : ℝ) * (3 * y ^ 2 - 2 + 3 / y ^ 2) -
    (15 / 16 : ℝ) * (y ^ 3 - y - 1 / y + 1 / y ^ 3) * ((1 / 2 : ℝ) * Real.log ((1 + y) / (1 - y)))

/-- Exact first derivative `f'(y)` of `maxwellProfileY`. -/
def maxwellProfileYDeriv (y : ℝ) : ℝ :=
  (45 / 16 : ℝ) * (y - 1 / y ^ 3) -
    (15 / 16 : ℝ) * (3 * y ^ 2 - 1 + 1 / y ^ 2 - 3 / y ^ 4) *
      ((1 / 2 : ℝ) * Real.log ((1 + y) / (1 - y)))

/-- Exact second derivative `f''(y)` of `maxwellProfileY`. -/
def maxwellProfileYDeriv2 (y : ℝ) : ℝ :=
  (5 / 16 : ℝ) * (18 + 6 / y ^ 2 + 36 / y ^ 4) -
    (15 / 8 : ℝ) * (3 * y - 1 / y ^ 3 + 6 / y ^ 5) *
      ((1 / 2 : ℝ) * Real.log ((1 + y) / (1 - y)))

/-- Exact curved `AdS₅` on-shell harmonic Maxwell radial profile `g(z) = f(√z)` for `z = y² ∈ (0, 1)`. -/
def maxwellProfileZ (z : ℝ) : ℝ :=
  maxwellProfileY (Real.sqrt z)

/-- Exact first derivative `g'(z) = f'(√z) / (2 √z)`. -/
def maxwellProfileZDeriv (z : ℝ) : ℝ :=
  maxwellProfileYDeriv (Real.sqrt z) / (2 * Real.sqrt z)

/-- Exact second derivative `g''(z) = (√z f''(√z) - f'(√z)) / (4 z √z)`. -/
def maxwellProfileZDeriv2 (z : ℝ) : ℝ :=
  (Real.sqrt z * maxwellProfileYDeriv2 (Real.sqrt z) - maxwellProfileYDeriv (Real.sqrt z)) /
    (4 * z * Real.sqrt z)

/-- Exact rational hypergeometric power-series coefficients `c_n` (`g(z) = ∑_{n ≥ 1} c_n z^n`)
    matching the recurrence `c_1 = 2`, `c_n / c_{n-1} = n (2 n - 5) / ((2 n + 3)(n - 1))`
    in the companion TypeScript laboratory. -/
def maxwellSeriesCoeff (n : ℕ) : ℚ :=
  if n = 0 then 0
  else (-30 * (n : ℚ)) /
    ((2 * (n : ℚ) - 3) * (2 * (n : ℚ) - 1) * (2 * (n : ℚ) + 1) * (2 * (n : ℚ) + 3))

private lemma hasDerivAt_atanh_half_log {y : ℝ} (hy0 : 0 ≤ y) (hyLt : y < 1) :
    HasDerivAt (fun t : ℝ => (1 / 2 : ℝ) * Real.log ((1 + t) / (1 - t))) (1 / (1 - y ^ 2)) y := by
  have h1p : 0 < 1 + y := by linarith
  have h1m : 0 < 1 - y := by linarith
  have hFracPos : 0 < (1 + y) / (1 - y) := div_pos h1p h1m
  have hNum : HasDerivAt (fun t : ℝ => 1 + t) 1 y := (hasDerivAt_const y (1 : ℝ)).add (hasDerivAt_id y) |>.congr_deriv (by ring)
  have hDen : HasDerivAt (fun t : ℝ => 1 - t) (-1) y := (hasDerivAt_const y (1 : ℝ)).sub (hasDerivAt_id y) |>.congr_deriv (by ring)
  have hQuot : HasDerivAt (fun t : ℝ => (1 + t) / (1 - t))
      ((1 * (1 - y) - (1 + y) * (-1)) / (1 - y) ^ 2) y :=
    hNum.div hDen (ne_of_gt h1m)
  have hLog : HasDerivAt (fun t : ℝ => Real.log ((1 + t) / (1 - t)))
      (((1 * (1 - y) - (1 + y) * (-1)) / (1 - y) ^ 2) / ((1 + y) / (1 - y))) y :=
    hQuot.log (ne_of_gt hFracPos)
  have hScaled := hLog.const_mul (1 / 2 : ℝ)
  have hDerivEq :
      (1 / 2 : ℝ) * (((1 * (1 - y) - (1 + y) * (-1)) / (1 - y) ^ 2) / ((1 + y) / (1 - y))) =
        1 / (1 - y ^ 2) := by
    have h1mNe : 1 - y ≠ 0 := ne_of_gt h1m
    have h1pNe : 1 + y ≠ 0 := ne_of_gt h1p
    have h1m2Ne : 1 - y ^ 2 ≠ 0 := by nlinarith
    field_simp [h1mNe, h1pNe, h1m2Ne]
    ring
  exact hScaled.congr_deriv hDerivEq

private lemma atanh_half_log_bracket {y : ℝ} (hy0 : 0 ≤ y) (hyLt : y < 1) :
    y + y ^ 3 / 3 + y ^ 5 / 5 + y ^ 7 / 7 ≤ (1 / 2 : ℝ) * Real.log ((1 + y) / (1 - y)) ∧
    (1 / 2 : ℝ) * Real.log ((1 + y) / (1 - y)) ≤
      y + y ^ 3 / 3 + y ^ 5 / 5 + y ^ 7 / 7 + y ^ 9 / (9 * (1 - y ^ 2)) := by
  let p : ℝ → ℝ := fun t => t + t ^ 3 / 3 + t ^ 5 / 5 + t ^ 7 / 7
  let p' : ℝ → ℝ := fun t => 1 + t ^ 2 + t ^ 4 + t ^ 6
  let L : ℝ → ℝ := fun t => (1 / 2 : ℝ) * Real.log ((1 + t) / (1 - t))
  let L' : ℝ → ℝ := fun t => 1 / (1 - t ^ 2)
  let q : ℝ → ℝ := fun t => p t + t ^ 9 / (9 * (1 - t ^ 2))
  let q' : ℝ → ℝ := fun t => p' t + (9 * t ^ 8 - 7 * t ^ 10) / (9 * (1 - t ^ 2) ^ 2)
  have hpDeriv : ∀ t : ℝ, HasDerivAt p (p' t) t := by
    intro t
    have h1 : HasDerivAt (fun s : ℝ => s) 1 t := hasDerivAt_id t
    have h3 : HasDerivAt (fun s : ℝ => s ^ 3 / 3) (t ^ 2) t := by
      simpa using ((hasDerivAt_pow 3 t).div_const (3 : ℝ)).congr_deriv (by ring)
    have h5 : HasDerivAt (fun s : ℝ => s ^ 5 / 5) (t ^ 4) t := by
      simpa using ((hasDerivAt_pow 5 t).div_const (5 : ℝ)).congr_deriv (by ring)
    have h7 : HasDerivAt (fun s : ℝ => s ^ 7 / 7) (t ^ 6) t := by
      simpa using ((hasDerivAt_pow 7 t).div_const (7 : ℝ)).congr_deriv (by ring)
    exact ((h1.add h3).add h5).add h7
  have hLDeriv : ∀ t ∈ Set.Icc (0 : ℝ) y, HasDerivAt L (L' t) t := by
    intro t ht
    exact hasDerivAt_atanh_half_log ht.1 (lt_of_le_of_lt ht.2 hyLt)
  have hqDeriv : ∀ t ∈ Set.Icc (0 : ℝ) y, HasDerivAt q (q' t) t := by
    intro t ht
    have htLt : t < 1 := lt_of_le_of_lt ht.2 hyLt
    have h1m2Pos : 0 < 1 - t ^ 2 := by nlinarith [ht.1]
    have h1m2Ne : 1 - t ^ 2 ≠ 0 := ne_of_gt h1m2Pos
    have hNum : HasDerivAt (fun s : ℝ => s ^ 9) (9 * t ^ 8) t := by
      simpa using hasDerivAt_pow 9 t
    have hDen : HasDerivAt (fun s : ℝ => 9 * (1 - s ^ 2)) (-18 * t) t := by
      have hSq : HasDerivAt (fun s : ℝ => s ^ 2) (2 * t) t := by
        simpa using hasDerivAt_pow 2 t
      exact ((hasDerivAt_const t (1 : ℝ)).sub hSq).const_mul (9 : ℝ) |>.congr_deriv (by ring)
    have hFrac := hNum.div hDen (by positivity)
    have hFrac' : HasDerivAt (fun s : ℝ => s ^ 9 / (9 * (1 - s ^ 2)))
        ((9 * t ^ 8 - 7 * t ^ 10) / (9 * (1 - t ^ 2) ^ 2)) t := by
      refine hFrac.congr_deriv ?_
      field_simp [h1m2Ne]
      ring
    exact (hpDeriv t).add hFrac'
  have hp0 : p 0 = 0 := by norm_num [p]
  have hL0 : L 0 = 0 := by norm_num [L]
  have hq0 : q 0 = 0 := by norm_num [q, p]
  have hLow : p y ≤ L y := by
    have hFence := image_le_of_deriv_right_le_deriv_boundary
      (f := p) (f' := p') (B := L) (B' := L') (a := 0) (b := y)
      (fun t _ => (hpDeriv t).continuousAt.continuousWithinAt)
      (fun t _ => (hpDeriv t).hasDerivWithinAt)
      (by rw [hp0, hL0])
      (fun t ht => (hLDeriv t ht).continuousAt.continuousWithinAt)
      (fun t ht => (hLDeriv t (Set.Ico_subset_Icc_self ht)).hasDerivWithinAt)
      (fun t ht => by
        have htLt : t < 1 := lt_of_le_of_lt (le_of_lt ht.2) hyLt
        have h1m2Pos : 0 < 1 - t ^ 2 := by nlinarith [ht.1]
        have hDiff : L' t - p' t = t ^ 8 / (1 - t ^ 2) := by
          dsimp only [L', p']
          field_simp [ne_of_gt h1m2Pos]
          ring
        have hNonneg : 0 ≤ t ^ 8 / (1 - t ^ 2) := by positivity
        linarith)
    exact hFence (Set.right_mem_Icc.mpr hy0)
  have hHigh : L y ≤ q y := by
    have hFence := image_le_of_deriv_right_le_deriv_boundary
      (f := L) (f' := L') (B := q) (B' := q') (a := 0) (b := y)
      (fun t ht => (hLDeriv t ht).continuousAt.continuousWithinAt)
      (fun t ht => (hLDeriv t (Set.Ico_subset_Icc_self ht)).hasDerivWithinAt)
      (by rw [hL0, hq0])
      (fun t ht => (hqDeriv t ht).continuousAt.continuousWithinAt)
      (fun t ht => (hqDeriv t (Set.Ico_subset_Icc_self ht)).hasDerivWithinAt)
      (fun t ht => by
        have htLt : t < 1 := lt_of_le_of_lt (le_of_lt ht.2) hyLt
        have h1m2Pos : 0 < 1 - t ^ 2 := by nlinarith [ht.1]
        have hDiff : q' t - L' t = 2 * t ^ 10 / (9 * (1 - t ^ 2) ^ 2) := by
          dsimp only [q', p', L']
          field_simp [ne_of_gt h1m2Pos]
          ring
        have hNonneg : 0 ≤ 2 * t ^ 10 / (9 * (1 - t ^ 2) ^ 2) := by positivity
        linarith)
    exact hFence (Set.right_mem_Icc.mpr hy0)
  exact ⟨hLow, hHigh⟩

private lemma hasDerivAt_inv_pow {y : ℝ} (hy : y ≠ 0) (k : ℕ) :
    HasDerivAt (fun t : ℝ => 1 / t ^ k) (-(k : ℝ) / y ^ (k + 1)) y := by
  have hPow : HasDerivAt (fun t : ℝ => t ^ k) ((k : ℝ) * y ^ (k - 1)) y := hasDerivAt_pow k y
  have hDiv := (hasDerivAt_const y (1 : ℝ)).div hPow (pow_ne_zero k hy)
  refine hDiv.congr_deriv ?_
  cases k with
  | zero =>
    simp
  | succ m =>
    push_cast
    field_simp [hy]
    ring

private lemma hasDerivAt_maxwellProfileY_and_ode {y : ℝ} (hyPos : 0 < y) (hyLt : y < 1) :
    HasDerivAt maxwellProfileY (maxwellProfileYDeriv y) y ∧
    HasDerivAt maxwellProfileYDeriv (maxwellProfileYDeriv2 y) y ∧
    y ^ 2 * (1 - y ^ 2) * maxwellProfileYDeriv2 y +
      2 * y * maxwellProfileYDeriv y -
      6 * (1 - y ^ 2) * maxwellProfileY y = 0 := by
  have hyNe : y ≠ 0 := ne_of_gt hyPos
  have h1m2Ne : 1 - y ^ 2 ≠ 0 := by nlinarith
  have hL := hasDerivAt_atanh_half_log (le_of_lt hyPos) hyLt
  set L : ℝ := (1 / 2 : ℝ) * Real.log ((1 + y) / (1 - y))
  have hP1 : HasDerivAt (fun t : ℝ => 3 * t ^ 2 - 2 + 3 / t ^ 2) (6 * y - 6 / y ^ 3) y := by
    have h1 : HasDerivAt (fun t : ℝ => 3 * t ^ 2) (3 * (2 * y ^ 1)) y :=
      (hasDerivAt_pow 2 y).const_mul 3
    have h2 : HasDerivAt (fun t : ℝ => 3 / t ^ 2) (3 * (-(2 : ℝ) / y ^ 3)) y := by
      have hBase := (hasDerivAt_inv_pow hyNe 2).const_mul 3
      have hFun : (fun t : ℝ => 3 * (1 / t ^ 2)) = (fun t : ℝ => 3 / t ^ 2) := by
        funext t; ring
      rw [hFun] at hBase
      exact hBase.congr_deriv (by norm_num)
    exact ((h1.sub (hasDerivAt_const y (2 : ℝ))).add h2).congr_deriv (by
      field_simp [hyNe]
      ring)
  have hQ1 : HasDerivAt (fun t : ℝ => t ^ 3 - t - 1 / t + 1 / t ^ 3)
      (3 * y ^ 2 - 1 + 1 / y ^ 2 - 3 / y ^ 4) y := by
    have ha : HasDerivAt (fun t : ℝ => t ^ 3) (3 * y ^ 2) y := by
      simpa using hasDerivAt_pow 3 y
    have hb : HasDerivAt (fun t : ℝ => t) 1 y := hasDerivAt_id y
    have hc : HasDerivAt (fun t : ℝ => 1 / t) (-1 / y ^ 2) y := by
      simpa using hasDerivAt_inv_pow hyNe 1
    have hd : HasDerivAt (fun t : ℝ => 1 / t ^ 3) (-3 / y ^ 4) y := by
      simpa using hasDerivAt_inv_pow hyNe 3
    exact (((ha.sub hb).sub hc).add hd).congr_deriv (by
      field_simp [hyNe]
      ring)
  have hD1 : HasDerivAt maxwellProfileY (maxwellProfileYDeriv y) y := by
    unfold maxwellProfileY
    have hLeft := hP1.const_mul (5 / 16 : ℝ)
    have hRight := (hQ1.const_mul (15 / 16 : ℝ)).mul hL
    refine (hLeft.sub hRight).congr_deriv ?_
    unfold maxwellProfileYDeriv
    change (5 / 16 : ℝ) * (6 * y - 6 / y ^ 3) -
      (((15 / 16 : ℝ) * (3 * y ^ 2 - 1 + 1 / y ^ 2 - 3 / y ^ 4)) * L +
        ((15 / 16 : ℝ) * (y ^ 3 - y - 1 / y + 1 / y ^ 3)) * (1 / (1 - y ^ 2))) =
      (45 / 16 : ℝ) * (y - 1 / y ^ 3) -
        (15 / 16 : ℝ) * (3 * y ^ 2 - 1 + 1 / y ^ 2 - 3 / y ^ 4) * L
    field_simp [hyNe, h1m2Ne]
    ring
  have hP2 : HasDerivAt (fun t : ℝ => t - 1 / t ^ 3) (1 + 3 / y ^ 4) y := by
    have hd : HasDerivAt (fun t : ℝ => 1 / t ^ 3) (-3 / y ^ 4) y := by
      simpa using hasDerivAt_inv_pow hyNe 3
    exact ((hasDerivAt_id y).sub hd).congr_deriv (by
      field_simp [hyNe]
      ring)
  have hQ2 : HasDerivAt (fun t : ℝ => 3 * t ^ 2 - 1 + 1 / t ^ 2 - 3 / t ^ 4)
      (6 * y - 2 / y ^ 3 + 12 / y ^ 5) y := by
    have ha : HasDerivAt (fun t : ℝ => 3 * t ^ 2) (3 * (2 * y ^ 1)) y :=
      (hasDerivAt_pow 2 y).const_mul 3
    have hc : HasDerivAt (fun t : ℝ => 1 / t ^ 2) (-2 / y ^ 3) y := by
      simpa using hasDerivAt_inv_pow hyNe 2
    have hd : HasDerivAt (fun t : ℝ => 3 / t ^ 4) (3 * (-4 / y ^ 5)) y := by
      have hBase := (hasDerivAt_inv_pow hyNe 4).const_mul 3
      have hFun : (fun t : ℝ => 3 * (1 / t ^ 4)) = (fun t : ℝ => 3 / t ^ 4) := by
        funext t; ring
      rw [hFun] at hBase
      exact hBase.congr_deriv (by norm_num)
    exact (((ha.sub (hasDerivAt_const y (1 : ℝ))).add hc).sub hd).congr_deriv (by
      field_simp [hyNe]
      ring)
  have hD2 : HasDerivAt maxwellProfileYDeriv (maxwellProfileYDeriv2 y) y := by
    unfold maxwellProfileYDeriv
    have hLeft := hP2.const_mul (45 / 16 : ℝ)
    have hRight : HasDerivAt
        (fun t : ℝ => (15 / 16 : ℝ) * (3 * t ^ 2 - 1 + 1 / t ^ 2 - 3 / t ^ 4) *
          ((1 / 2 : ℝ) * Real.log ((1 + t) / (1 - t))))
        (((15 / 16 : ℝ) * (6 * y - 2 / y ^ 3 + 12 / y ^ 5)) * L +
          ((15 / 16 : ℝ) * (3 * y ^ 2 - 1 + 1 / y ^ 2 - 3 / y ^ 4)) * (1 / (1 - y ^ 2))) y :=
      (hQ2.const_mul (15 / 16 : ℝ)).mul hL
    refine (hLeft.sub hRight).congr_deriv ?_
    unfold maxwellProfileYDeriv2
    change (45 / 16 : ℝ) * (1 + 3 / y ^ 4) -
      (((15 / 16 : ℝ) * (6 * y - 2 / y ^ 3 + 12 / y ^ 5)) * L +
        ((15 / 16 : ℝ) * (3 * y ^ 2 - 1 + 1 / y ^ 2 - 3 / y ^ 4)) * (1 / (1 - y ^ 2))) =
      (5 / 16 : ℝ) * (18 + 6 / y ^ 2 + 36 / y ^ 4) -
        (15 / 8 : ℝ) * (3 * y - 1 / y ^ 3 + 6 / y ^ 5) * L
    field_simp [hyNe, h1m2Ne]
    ring
  have hODE :
      y ^ 2 * (1 - y ^ 2) * maxwellProfileYDeriv2 y +
        2 * y * maxwellProfileYDeriv y -
        6 * (1 - y ^ 2) * maxwellProfileY y = 0 := by
    unfold maxwellProfileY maxwellProfileYDeriv maxwellProfileYDeriv2
    change y ^ 2 * (1 - y ^ 2) *
        ((5 / 16 : ℝ) * (18 + 6 / y ^ 2 + 36 / y ^ 4) -
          (15 / 8 : ℝ) * (3 * y - 1 / y ^ 3 + 6 / y ^ 5) * L) +
      2 * y *
        ((45 / 16 : ℝ) * (y - 1 / y ^ 3) -
          (15 / 16 : ℝ) * (3 * y ^ 2 - 1 + 1 / y ^ 2 - 3 / y ^ 4) * L) -
      6 * (1 - y ^ 2) *
        ((5 / 16 : ℝ) * (3 * y ^ 2 - 2 + 3 / y ^ 2) -
          (15 / 16 : ℝ) * (y ^ 3 - y - 1 / y + 1 / y ^ 3) * L) = 0
    field_simp [hyNe]
    ring
  exact ⟨hD1, hD2, hODE⟩

private lemma hasDerivAt_real_sqrt {z : ℝ} (hz : 0 < z) :
    HasDerivAt Real.sqrt (1 / (2 * Real.sqrt z)) z := by
  have hSqPos : 0 < Real.sqrt z := Real.sqrt_pos.mpr hz
  have hSqDeriv : HasDerivAt (fun y : ℝ => y ^ 2) (2 * Real.sqrt z) (Real.sqrt z) := by
    simpa using hasDerivAt_pow 2 (Real.sqrt z)
  have hInv : HasDerivAt Real.sqrt (2 * Real.sqrt z)⁻¹ z := by
    refine HasDerivAt.of_local_left_inverse Real.continuous_sqrt.continuousAt hSqDeriv
      (by positivity) ?_
    filter_upwards [isOpen_Ioi.mem_nhds hz] with t ht
    exact Real.sq_sqrt (le_of_lt ht)
  simpa [one_div] using hInv

private lemma hasDerivAt_maxwellProfileZ_and_ode {z : ℝ} (hzPos : 0 < z) (hzLt : z < 1) :
    HasDerivAt maxwellProfileZ (maxwellProfileZDeriv z) z ∧
    HasDerivAt maxwellProfileZDeriv (maxwellProfileZDeriv2 z) z ∧
    4 * z ^ 2 * (1 - z) * maxwellProfileZDeriv2 z +
      (6 * z - 2 * z ^ 2) * maxwellProfileZDeriv z -
      6 * (1 - z) * maxwellProfileZ z = 0 := by
  set y := Real.sqrt z
  have hyPos : 0 < y := Real.sqrt_pos.mpr hzPos
  have hySq : y ^ 2 = z := Real.sq_sqrt (le_of_lt hzPos)
  have hyLt : y < 1 := by
    have : y ^ 2 < 1 ^ 2 := by rw [hySq]; linarith
    nlinarith
  have hyNe : y ≠ 0 := ne_of_gt hyPos
  have hzNe : z ≠ 0 := ne_of_gt hzPos
  have hY := hasDerivAt_maxwellProfileY_and_ode hyPos hyLt
  have hSqrt := hasDerivAt_real_sqrt hzPos
  have hD1 : HasDerivAt maxwellProfileZ (maxwellProfileZDeriv z) z := by
    have hComp : HasDerivAt (fun t : ℝ => maxwellProfileY (Real.sqrt t))
        (maxwellProfileYDeriv y * (1 / (2 * y))) z :=
      hY.1.comp z hSqrt
    refine hComp.congr_deriv ?_
    unfold maxwellProfileZDeriv
    have hSqrtZ : Real.sqrt z = y := rfl
    rw [hSqrtZ]
    field_simp [hyNe]
  have hD2 : HasDerivAt maxwellProfileZDeriv (maxwellProfileZDeriv2 z) z := by
    unfold maxwellProfileZDeriv
    have hNum : HasDerivAt (fun t : ℝ => maxwellProfileYDeriv (Real.sqrt t))
        (maxwellProfileYDeriv2 y * (1 / (2 * y))) z :=
      hY.2.1.comp z hSqrt
    have hDen : HasDerivAt (fun t : ℝ => 2 * Real.sqrt t) (2 * (1 / (2 * y))) z :=
      hSqrt.const_mul 2
    have hQuot := hNum.div hDen (by positivity)
    refine hQuot.congr_deriv ?_
    unfold maxwellProfileZDeriv2
    have hSqrtZ : Real.sqrt z = y := rfl
    rw [hSqrtZ]
    field_simp [hyNe, hzNe]
    rw [← hySq]
    ring
  have hODE :
      4 * z ^ 2 * (1 - z) * maxwellProfileZDeriv2 z +
        (6 * z - 2 * z ^ 2) * maxwellProfileZDeriv z -
        6 * (1 - z) * maxwellProfileZ z = 0 := by
    unfold maxwellProfileZ maxwellProfileZDeriv maxwellProfileZDeriv2
    have hYODE := hY.2.2
    have hEq :
        4 * z ^ 2 * (1 - z) *
            ((y * maxwellProfileYDeriv2 y - maxwellProfileYDeriv y) / (4 * z * y)) +
          (6 * z - 2 * z ^ 2) * (maxwellProfileYDeriv y / (2 * y)) -
          6 * (1 - z) * maxwellProfileY y =
        y ^ 2 * (1 - y ^ 2) * maxwellProfileYDeriv2 y +
          2 * y * maxwellProfileYDeriv y -
          6 * (1 - y ^ 2) * maxwellProfileY y := by
      field_simp [hyNe, hzNe]
      rw [← hySq]
      ring
    rw [hEq, hYODE]
  exact ⟨hD1, hD2, hODE⟩

private lemma maxwellSeriesCoeff_recurrence_and_values :
    maxwellSeriesCoeff 1 = 2 ∧
    maxwellSeriesCoeff 2 = -4 / 7 ∧
    maxwellSeriesCoeff 3 = -2 / 21 ∧
    maxwellSeriesCoeff 4 = -8 / 231 ∧
    (∀ n : ℕ, 2 ≤ n →
      maxwellSeriesCoeff n =
        maxwellSeriesCoeff (n - 1) * ((n : ℚ) * (2 * (n : ℚ) - 5)) /
          ((2 * (n : ℚ) + 3) * ((n : ℚ) - 1)) ∧
      2 * (2 * (n : ℚ) + 3) * ((n : ℚ) - 1) * maxwellSeriesCoeff n -
        2 * (n : ℚ) * (2 * (n : ℚ) - 5) * maxwellSeriesCoeff (n - 1) = 0) := by
  refine ⟨by norm_num [maxwellSeriesCoeff], by norm_num [maxwellSeriesCoeff],
    by norm_num [maxwellSeriesCoeff], by norm_num [maxwellSeriesCoeff], ?_⟩
  intro n hn
  cases n with
  | zero => omega
  | succ m =>
    cases m with
    | zero => omega
    | succ k =>
      have hkCast : ((k + 1 + 1 : ℕ) : ℚ) = (k : ℚ) + 2 := by push_cast; ring
      have hkPrevCast : ((k + 1 : ℕ) : ℚ) = (k : ℚ) + 1 := by push_cast; ring
      have h1 : (2 * ((k : ℚ) + 1) - 3) ≠ 0 := by
        intro hEq
        have h2 : (2 * (k : ℚ)) = 1 := by linarith
        have hInt : ((2 * k : ℕ) : ℚ) = 1 := by push_cast; exact h2
        have hNat : 2 * k = 1 := by exact_mod_cast hInt
        omega
      have hkNonneg : (0 : ℚ) ≤ (k : ℚ) := Nat.cast_nonneg k
      have h2 : (2 * ((k : ℚ) + 1) - 1) ≠ 0 := by linarith
      have h3 : (2 * ((k : ℚ) + 1) + 1) ≠ 0 := by positivity
      have h4 : (2 * ((k : ℚ) + 1) + 3) ≠ 0 := by positivity
      have h5 : (2 * ((k : ℚ) + 2) - 3) ≠ 0 := by linarith
      have h6 : (2 * ((k : ℚ) + 2) - 1) ≠ 0 := by linarith
      have h7 : (2 * ((k : ℚ) + 2) + 1) ≠ 0 := by linarith
      have h8 : (2 * ((k : ℚ) + 2) + 3) ≠ 0 := by linarith
      have h9 : (((k : ℚ) + 2) - 1) ≠ 0 := by linarith
      simp only [Nat.add_sub_cancel, maxwellSeriesCoeff, Nat.add_eq_zero_iff, one_ne_zero,
        and_false, ↓reduceIte, hkCast, hkPrevCast]
      constructor
      · field_simp [h1, h2, h3, h4, h5, h6, h7, h8, h9]
        ring
      · field_simp [h1, h2, h3, h4, h5, h6, h7, h8, h9]
        ring

private lemma maxwellProfileZ_series_error_positivity_and_limits :
    (∃ C : ℝ, 0 < C ∧
      ∀ z ∈ Set.Ioc (0 : ℝ) (1 / 2),
        |maxwellProfileZ z -
          ((maxwellSeriesCoeff 1 : ℝ) * z + (maxwellSeriesCoeff 2 : ℝ) * z ^ 2)| ≤ C * z ^ 3) ∧
    0 < maxwellProfileZ (1 / 4) ∧
    (∀ z ∈ Set.Ioc (0 : ℝ) (1 / 2), 0 < maxwellProfileZ z) ∧
    Filter.Tendsto (fun z : ℝ => maxwellProfileZ z / z) (nhdsWithin 0 (Set.Ioi 0))
      (nhds (maxwellSeriesCoeff 1 : ℝ)) ∧
    Filter.Tendsto maxwellProfileZ (nhdsWithin 0 (Set.Ioi 0)) (nhds 0) := by
  have hc1 : (maxwellSeriesCoeff 1 : ℝ) = 2 := by
    rw [maxwellSeriesCoeff_recurrence_and_values.1]
    norm_num
  have hc2 : (maxwellSeriesCoeff 2 : ℝ) = -4 / 7 := by
    rw [maxwellSeriesCoeff_recurrence_and_values.2.1]
    norm_num
  have hErr :
      ∀ z ∈ Set.Ioc (0 : ℝ) (1 / 2),
        |maxwellProfileZ z -
          ((maxwellSeriesCoeff 1 : ℝ) * z + (maxwellSeriesCoeff 2 : ℝ) * z ^ 2)| ≤ 1 * z ^ 3 := by
    intro z hz
    have hzPos : 0 < z := hz.1
    have hzLeHalf : z ≤ 1 / 2 := hz.2
    have hzLt1 : z < 1 := by linarith
    set y : ℝ := Real.sqrt z
    have hyPos : 0 < y := Real.sqrt_pos.mpr hzPos
    have hyNe : y ≠ 0 := ne_of_gt hyPos
    have hySq : y ^ 2 = z := Real.sq_sqrt (le_of_lt hzPos)
    have hyLt1 : y < 1 := by
      have : y ^ 2 < 1 ^ 2 := by rw [hySq]; linarith
      nlinarith
    have h1m2Pos : 0 < 1 - y ^ 2 := by rw [hySq]; linarith
    have hBracket := atanh_half_log_bracket (le_of_lt hyPos) hyLt1
    set R : ℝ :=
      (1 / 2 : ℝ) * Real.log ((1 + y) / (1 - y)) - (y + y ^ 3 / 3 + y ^ 5 / 5 + y ^ 7 / 7)
    have hRNonneg : 0 ≤ R := sub_nonneg.mpr hBracket.1
    have hRUpper : R ≤ y ^ 9 / (9 * (1 - y ^ 2)) := sub_le_iff_le_add'.mpr hBracket.2
    have hDecomp :
        maxwellProfileZ z -
          ((maxwellSeriesCoeff 1 : ℝ) * z + (maxwellSeriesCoeff 2 : ℝ) * z ^ 2) =
        z ^ 3 * (1 / 112 - (3 / 56) * z - (15 / 112) * z ^ 2) -
          (15 / 16 : ℝ) * ((1 - y ^ 2) * (1 - y ^ 4) / y ^ 3) * R := by
      rw [hc1, hc2]
      unfold maxwellProfileZ maxwellProfileY
      have hSqrtZ : Real.sqrt z = y := rfl
      rw [hSqrtZ, ← hySq]
      have hLogEq :
          (1 / 2 : ℝ) * Real.log ((1 + y) / (1 - y)) =
            R + (y + y ^ 3 / 3 + y ^ 5 / 5 + y ^ 7 / 7) := by
        dsimp only [R]; ring
      rw [hLogEq]
      field_simp [hyNe]
      ring
    have hFactorPos : 0 ≤ (15 / 16 : ℝ) * ((1 - y ^ 2) * (1 - y ^ 4) / y ^ 3) := by
      have h1m4Pos : 0 ≤ 1 - y ^ 4 := by
        have : y ^ 4 = z ^ 2 := by rw [show y ^ 4 = (y ^ 2) ^ 2 by ring, hySq]
        rw [this]; nlinarith
      positivity
    have hBNonneg : 0 ≤ (15 / 16 : ℝ) * ((1 - y ^ 2) * (1 - y ^ 4) / y ^ 3) * R :=
      mul_nonneg hFactorPos hRNonneg
    have hBUpper :
        (15 / 16 : ℝ) * ((1 - y ^ 2) * (1 - y ^ 4) / y ^ 3) * R ≤ (5 / 48 : ℝ) * z ^ 3 := by
      have hStep := mul_le_mul_of_nonneg_left hRUpper hFactorPos
      have hSimp :
          (15 / 16 : ℝ) * ((1 - y ^ 2) * (1 - y ^ 4) / y ^ 3) * (y ^ 9 / (9 * (1 - y ^ 2))) =
            (5 / 48 : ℝ) * (1 - z ^ 2) * z ^ 3 := by
        have hy4 : y ^ 4 = z ^ 2 := by rw [show y ^ 4 = (y ^ 2) ^ 2 by ring, hySq]
        have hy6 : y ^ 6 = z ^ 3 := by rw [show y ^ 6 = (y ^ 2) ^ 3 by ring, hySq]
        field_simp [hyNe, ne_of_gt h1m2Pos]
        rw [hy4, hy6]
        ring
      rw [hSimp] at hStep
      have hz3Pos : 0 < z ^ 3 := pow_pos hzPos 3
      have hz2Pos : 0 ≤ z ^ 2 := sq_nonneg z
      nlinarith
    have hALower : -(5 / 28 : ℝ) * z ^ 3 ≤ z ^ 3 * (1 / 112 - (3 / 56) * z - (15 / 112) * z ^ 2) := by
      have hz3Pos : 0 < z ^ 3 := pow_pos hzPos 3
      have hCoeff : -(5 / 28 : ℝ) ≤ 1 / 112 - (3 / 56) * z - (15 / 112) * z ^ 2 := by nlinarith
      nlinarith
    have hAUpper : z ^ 3 * (1 / 112 - (3 / 56) * z - (15 / 112) * z ^ 2) ≤ (1 / 112 : ℝ) * z ^ 3 := by
      have hz3Pos : 0 < z ^ 3 := pow_pos hzPos 3
      have hCoeff : 1 / 112 - (3 / 56) * z - (15 / 112) * z ^ 2 ≤ 1 / 112 := by nlinarith
      nlinarith
    rw [hDecomp, abs_le]
    have hz3Pos : 0 < z ^ 3 := pow_pos hzPos 3
    constructor <;> nlinarith
  have hPosIoc : ∀ z ∈ Set.Ioc (0 : ℝ) (1 / 2), 0 < maxwellProfileZ z := by
    intro z hz
    have hB := (abs_le.mp (hErr z hz)).1
    rw [hc1, hc2] at hB
    have hzPos : 0 < z := hz.1
    have hzLe : z ≤ 1 / 2 := hz.2
    have hPoly : (41 / 28 : ℝ) * z ≤ 2 * z + (-4 / 7) * z ^ 2 - 1 * z ^ 3 := by
      have hFact : 2 * z + (-4 / 7) * z ^ 2 - 1 * z ^ 3 - (41 / 28 : ℝ) * z =
          z * (15 / 28 - (4 / 7) * z - z ^ 2) := by ring
      have hInner : 0 ≤ 15 / 28 - (4 / 7) * z - z ^ 2 := by nlinarith
      nlinarith
    linarith
  have hPosQuarter : 0 < maxwellProfileZ (1 / 4) :=
    hPosIoc (1 / 4) ⟨by norm_num, by norm_num⟩
  have hTendstoDiv :
      Filter.Tendsto (fun z : ℝ => maxwellProfileZ z / z) (nhdsWithin 0 (Set.Ioi 0))
        (nhds (maxwellSeriesCoeff 1 : ℝ)) := by
    rw [Metric.tendsto_nhdsWithin_nhds]
    intro ε hε
    refine ⟨min (1 / 2) (ε / 2), lt_min (by norm_num) (by linarith), ?_⟩
    intro z hzIoi hDist
    have hzPos : 0 < z := hzIoi
    rw [Real.dist_eq, sub_zero, abs_of_pos hzPos] at hDist
    have hzLeHalf : z ≤ 1 / 2 := le_of_lt (lt_of_lt_of_le hDist (min_le_left _ _))
    have hzLtEps : z < ε / 2 := lt_of_lt_of_le hDist (min_le_right _ _)
    have hE := hErr z ⟨hzPos, hzLeHalf⟩
    rw [hc1, hc2] at hE
    rw [Real.dist_eq, hc1]
    have hSplit :
        maxwellProfileZ z / z - 2 =
          (maxwellProfileZ z - (2 * z + (-4 / 7 : ℝ) * z ^ 2)) / z - (4 / 7 : ℝ) * z := by
      field_simp [ne_of_gt hzPos]
      ring
    have hDivErr :
        |(maxwellProfileZ z - (2 * z + (-4 / 7 : ℝ) * z ^ 2)) / z| ≤ z ^ 2 := by
      rw [abs_div, abs_of_pos hzPos, div_le_iff₀ hzPos]
      nlinarith
    have hTri := abs_sub ((maxwellProfileZ z - (2 * z + (-4 / 7 : ℝ) * z ^ 2)) / z) ((4 / 7 : ℝ) * z)
    have hAbsTerm : |(4 / 7 : ℝ) * z| = (4 / 7 : ℝ) * z := abs_of_pos (by linarith)
    rw [hSplit]
    nlinarith
  have hTendstoZero :
      Filter.Tendsto maxwellProfileZ (nhdsWithin 0 (Set.Ioi 0)) (nhds 0) := by
    rw [Metric.tendsto_nhdsWithin_nhds]
    intro ε hε
    refine ⟨min (1 / 2) (ε / 4), lt_min (by norm_num) (by linarith), ?_⟩
    intro z hzIoi hDist
    have hzPos : 0 < z := hzIoi
    rw [Real.dist_eq, sub_zero, abs_of_pos hzPos] at hDist
    have hzLeHalf : z ≤ 1 / 2 := le_of_lt (lt_of_lt_of_le hDist (min_le_left _ _))
    have hzLtEps : z < ε / 4 := lt_of_lt_of_le hDist (min_le_right _ _)
    have hE := abs_le.mp (hErr z ⟨hzPos, hzLeHalf⟩)
    rw [hc1, hc2] at hE
    have hPosZ : 0 < maxwellProfileZ z := hPosIoc z ⟨hzPos, hzLeHalf⟩
    rw [Real.dist_eq, sub_zero, abs_of_pos hPosZ]
    nlinarith
  exact ⟨⟨1, zero_lt_one, hErr⟩, hPosQuarter, hPosIoc, hTendstoDiv, hTendstoZero⟩

/-- Warped `AdS₅` funnel `SU(3)` lattice coupling `β_{SU(3)} = 6 ⋆₂ / g₅²`. -/
def funnelBetaSU3 (star2 g5Sq : ℝ) : ℝ := 6 * star2 / g5Sq

/-- Warped `AdS₅` funnel `SU(2)` lattice coupling `β_{SU(2)} = 4 ⋆₂ / g₅²`. -/
def funnelBetaSU2 (star2 g5Sq : ℝ) : ℝ := 4 * star2 / g5Sq

private lemma gauge_calibration_identities_and_safety_brackets (star2 g5Sq : ℝ)
    (hStarPos : 0 < star2) (hG5Pos : 0 < g5Sq) :
    funnelBetaSU3 star2 g5Sq / funnelBetaSU2 star2 g5Sq = 3 / 2 ∧
    ((205 / 100 : ℝ) < star2 ∧ star2 < 207 / 100 ∧
      (139 / 100 : ℝ) < g5Sq ∧ g5Sq < 140 / 100 →
      (878 / 100 : ℝ) < funnelBetaSU3 star2 g5Sq ∧
      funnelBetaSU3 star2 g5Sq < 894 / 100 ∧
      (7471 / 1000 : ℝ) < funnelBetaSU3 star2 g5Sq ∧
      (585 / 100 : ℝ) < funnelBetaSU2 star2 g5Sq ∧
      funnelBetaSU2 star2 g5Sq < 596 / 100 ∧
      (2954 / 1000 : ℝ) < funnelBetaSU2 star2 g5Sq ∧
      g5Sq < 6 * star2 / (7471 / 1000 : ℝ)) := by
  refine ⟨?_, ?_⟩
  · unfold funnelBetaSU3 funnelBetaSU2
    field_simp [ne_of_gt hStarPos, ne_of_gt hG5Pos]
    ring
  · rintro ⟨hSL, hSU, hGL, hGU⟩
    have hBeta3Low : (878 / 100 : ℝ) < funnelBetaSU3 star2 g5Sq := by
      unfold funnelBetaSU3
      rw [lt_div_iff₀ hG5Pos]
      nlinarith
    have hBeta3High : funnelBetaSU3 star2 g5Sq < 894 / 100 := by
      unfold funnelBetaSU3
      rw [div_lt_iff₀ hG5Pos]
      nlinarith
    have hBeta2Low : (585 / 100 : ℝ) < funnelBetaSU2 star2 g5Sq := by
      unfold funnelBetaSU2
      rw [lt_div_iff₀ hG5Pos]
      nlinarith
    have hBeta2High : funnelBetaSU2 star2 g5Sq < 596 / 100 := by
      unfold funnelBetaSU2
      rw [div_lt_iff₀ hG5Pos]
      nlinarith
    have hG5Crit : g5Sq < 6 * star2 / (7471 / 1000 : ℝ) := by
      rw [lt_div_iff₀ (by norm_num)]
      nlinarith
    exact ⟨hBeta3Low, hBeta3High, by linarith, hBeta2Low, hBeta2High, by linarith, hG5Crit⟩

/-- **Headline Theorem 2:** Exact 5-orthoplex geodesic step `d = 2 log φ` (`cosh d = 3 / 2`)
    and ridge-triangle angle `cos θ₃ = cosh d / (cosh d + 1) = 3 / 5` giving area ratio
    `A₃^{tan} / A₃^{flat} = 8 / (5 √3)`, full `W(B₅)` (`3,840`-element) bivector isotropy
    instantiated directly on `kleinBivectorMetric x`, curved Klein-ball inverse metric, determinant
    `(1 - r²)⁻⁶`, and `Λ²` radial/transverse eigenvalues, Mathlib `HasDerivAt` curved `AdS₅`
    harmonic Maxwell ODE with positivity, `z → 0⁺` series convergence to `maxwellSeriesCoeff 1 = 2`
    and `maxwellSeriesCoeff 2 = -4 / 7`, and two-sided warped `AdS₅` funnel gauge calibration
    brackets. -/
theorem thm_ads5_geodesic_triangle_area_wb5_bivector_isotropy_and_harmonic_maxwell_calibration :
    ((0 < orthoplexCellStep ∧
        Real.cosh orthoplexCellStep = 3 / 2 ∧
        (Real.cosh orthoplexCellStep ^ 2 - Real.cosh orthoplexCellStep) /
          Real.sinh orthoplexCellStep ^ 2 =
          Real.cosh orthoplexCellStep / (Real.cosh orthoplexCellStep + 1) ∧
        Real.cosh orthoplexCellStep / (Real.cosh orthoplexCellStep + 1) =
          Real.cos orthoplexTriangleAngle) ∧
      ∀ d : ℝ, 0 < d →
        Real.cos orthoplexTriangleAngle = 3 / 5 ∧
        Real.sin orthoplexTriangleAngle = 4 / 5 ∧
        geodesicTangentTriangleArea d = (2 / 5) * d ^ 2 ∧
        geodesicTangentTriangleArea d < flatEquilateralTriangleArea d ∧
        geodesicTangentTriangleArea d / flatEquilateralTriangleArea d = 8 / (5 * Real.sqrt 3) ∧
        (flatEquilateralTriangleArea d / geodesicTangentTriangleArea d) ^ 2 = 75 / 64) ∧
    (Fintype.card ((Fin 5 → Bool) × Equiv.Perm (Fin 5)) = 3840 ∧
      (∀ T : Matrix (Fin 10) (Fin 10) ℝ, ∀ p q : Fin 10,
        signFlipAverageBivector T p q = if p = q then T p p else 0) ∧
      (∀ T : Matrix (Fin 10) (Fin 10) ℝ,
        wb5AverageBivector T =
          ((1 / 10 : ℝ) * Matrix.trace T) • (1 : Matrix (Fin 10) (Fin 10) ℝ))) ∧
    (∀ x : Fin 5 → ℝ, kleinRadiusSq x < 1 →
      let u := 1 - kleinRadiusSq x
      kleinMetric x * kleinInvMetric x = 1 ∧
      kleinInvMetric x * kleinMetric x = 1 ∧
      Matrix.det (kleinInvMetric x) = u ^ 6 ∧
      Matrix.det (kleinMetric x) = u⁻¹ ^ 6 ∧
      Real.sqrt (Matrix.det (kleinMetric x)) = u⁻¹ ^ 3 ∧
      (∀ v : Fin 5 → ℝ, (∑ i : Fin 5, x i * v i) = 0 →
        let A : Matrix (Fin 5) (Fin 5) ℝ := fun i j => x i * v j - v i * x j
        kleinInvMetric x * A * kleinInvMetric x = u ^ 3 • A) ∧
      (∀ A : Matrix (Fin 5) (Fin 5) ℝ, Aᵀ = -A → A.mulVec x = 0 →
        kleinInvMetric x * A * kleinInvMetric x = u ^ 2 • A) ∧
      Matrix.trace (kleinBivectorMetric x) = 4 * u ^ 3 + 6 * u ^ 2 ∧
      wb5AverageBivector (kleinBivectorMetric x) =
        ((1 / 10 : ℝ) * (4 * u ^ 3 + 6 * u ^ 2)) • (1 : Matrix (Fin 10) (Fin 10) ℝ) ∧
      ((1 / 10 : ℝ) * Matrix.trace (kleinBivectorMetric x)) *
          Real.sqrt (Matrix.det (kleinMetric x)) =
        (1 - (2 / 5 : ℝ) * kleinRadiusSq x) / u) ∧
    ((∀ z : ℝ, 0 < z → z < 1 →
        HasDerivAt maxwellProfileZ (maxwellProfileZDeriv z) z ∧
        HasDerivAt maxwellProfileZDeriv (maxwellProfileZDeriv2 z) z ∧
        4 * z ^ 2 * (1 - z) * maxwellProfileZDeriv2 z +
          (6 * z - 2 * z ^ 2) * maxwellProfileZDeriv z -
          6 * (1 - z) * maxwellProfileZ z = 0) ∧
      (∃ C : ℝ, 0 < C ∧
        ∀ z ∈ Set.Ioc (0 : ℝ) (1 / 2),
          |maxwellProfileZ z -
            ((maxwellSeriesCoeff 1 : ℝ) * z + (maxwellSeriesCoeff 2 : ℝ) * z ^ 2)| ≤ C * z ^ 3) ∧
      0 < maxwellProfileZ (1 / 4) ∧
      (∀ z ∈ Set.Ioc (0 : ℝ) (1 / 2), 0 < maxwellProfileZ z) ∧
      Filter.Tendsto (fun z : ℝ => maxwellProfileZ z / z) (nhdsWithin 0 (Set.Ioi 0))
        (nhds (maxwellSeriesCoeff 1 : ℝ)) ∧
      Filter.Tendsto maxwellProfileZ (nhdsWithin 0 (Set.Ioi 0)) (nhds 0)) ∧
    (maxwellSeriesCoeff 1 = 2 ∧
      maxwellSeriesCoeff 2 = -4 / 7 ∧
      maxwellSeriesCoeff 3 = -2 / 21 ∧
      maxwellSeriesCoeff 4 = -8 / 231 ∧
      ∀ n : ℕ, 2 ≤ n →
        maxwellSeriesCoeff n =
          maxwellSeriesCoeff (n - 1) * ((n : ℚ) * (2 * (n : ℚ) - 5)) /
            ((2 * (n : ℚ) + 3) * ((n : ℚ) - 1)) ∧
        2 * (2 * (n : ℚ) + 3) * ((n : ℚ) - 1) * maxwellSeriesCoeff n -
          2 * (n : ℚ) * (2 * (n : ℚ) - 5) * maxwellSeriesCoeff (n - 1) = 0) ∧
    (∀ star2 g5Sq : ℝ, 0 < star2 → 0 < g5Sq →
      funnelBetaSU3 star2 g5Sq / funnelBetaSU2 star2 g5Sq = 3 / 2 ∧
      ((205 / 100 : ℝ) < star2 ∧ star2 < 207 / 100 ∧
        (139 / 100 : ℝ) < g5Sq ∧ g5Sq < 140 / 100 →
        (878 / 100 : ℝ) < funnelBetaSU3 star2 g5Sq ∧
        funnelBetaSU3 star2 g5Sq < 894 / 100 ∧
        (7471 / 1000 : ℝ) < funnelBetaSU3 star2 g5Sq ∧
        (585 / 100 : ℝ) < funnelBetaSU2 star2 g5Sq ∧
        funnelBetaSU2 star2 g5Sq < 596 / 100 ∧
        (2954 / 1000 : ℝ) < funnelBetaSU2 star2 g5Sq ∧
        g5Sq < 6 * star2 / (7471 / 1000 : ℝ))) := by
  have hCardWB5 : Fintype.card ((Fin 5 → Bool) × Equiv.Perm (Fin 5)) = 3840 := by
    rw [Fintype.card_prod, Fintype.card_fun, Fintype.card_bool, Fintype.card_perm,
      Fintype.card_fin]
    decide
  refine ⟨⟨orthoplexCellStep_cosh_and_angle, fun d hd => orthoplexTriangle_angle_and_area d hd⟩,
    ⟨hCardWB5, signFlipAverageBivector_eq, wb5AverageBivector_eq⟩, ?_,
    ⟨fun z hz0 hz1 => hasDerivAt_maxwellProfileZ_and_ode hz0 hz1,
      maxwellProfileZ_series_error_positivity_and_limits⟩,
    maxwellSeriesCoeff_recurrence_and_values,
    fun s g hs hg => gauge_calibration_identities_and_safety_brackets s g hs hg⟩
  intro x hBall
  have huNe : 1 - kleinRadiusSq x ≠ 0 := ne_of_gt (sub_pos.mpr hBall)
  have hInv := kleinMetric_mul_inv x huNe
  have hSpec := kleinMetric_det_and_bivector_spectrum x hBall
  have hWB5Klein :
      wb5AverageBivector (kleinBivectorMetric x) =
        ((1 / 10 : ℝ) * (4 * (1 - kleinRadiusSq x) ^ 3 + 6 * (1 - kleinRadiusSq x) ^ 2)) •
          (1 : Matrix (Fin 10) (Fin 10) ℝ) := by
    rw [wb5AverageBivector_eq, hSpec.2.2.2.2.2.1]
  exact ⟨hInv.1, hInv.2, hSpec.1, hSpec.2.1, hSpec.2.2.1, hSpec.2.2.2.1,
    hSpec.2.2.2.2.1, hSpec.2.2.2.2.2.1, hWB5Klein, hSpec.2.2.2.2.2.2⟩

/-! ## Section 3: Explicit `Cl(0, 7)` `Spin(7)` Matrices, `SU(2)_L × U(1)` Invariance, and Chiral Orbifold Mirror Gap -/

/-- Helper building an `8 × 8` skew-symmetric signed permutation matrix from four oriented index pairs
    `(r, c)` (`+1` at `(r, c)`, `-1` at `(c, r)`), matching `OCTONION_CLIFFORD_PAIRS` in the
    companion TypeScript laboratory. -/
def skewMatrixOfFourPairs (pairs : List (Fin 8 × Fin 8)) : Matrix (Fin 8) (Fin 8) ℤ :=
  fun i j =>
    pairs.foldl
      (fun acc p =>
        acc + (if i = p.1 ∧ j = p.2 then 1 else 0) - (if i = p.2 ∧ j = p.1 then 1 else 0))
      0

/-- Explicit `8 × 8` integer octonionic `Cl(0, 7)` gamma matrices `Γ₀..Γ₆`, matching the companion
    TypeScript laboratory entry-for-entry. -/
def cl07Gamma : Fin 7 → Matrix (Fin 8) (Fin 8) ℤ
  | ⟨0, _⟩ => skewMatrixOfFourPairs [(1, 0), (3, 2), (5, 4), (6, 7)]
  | ⟨1, _⟩ => skewMatrixOfFourPairs [(2, 0), (1, 3), (6, 4), (7, 5)]
  | ⟨2, _⟩ => skewMatrixOfFourPairs [(3, 0), (2, 1), (7, 4), (5, 6)]
  | ⟨3, _⟩ => skewMatrixOfFourPairs [(4, 0), (1, 5), (2, 6), (3, 7)]
  | ⟨4, _⟩ => skewMatrixOfFourPairs [(5, 0), (4, 1), (2, 7), (6, 3)]
  | ⟨5, _⟩ => skewMatrixOfFourPairs [(6, 0), (7, 1), (4, 2), (3, 5)]
  | ⟨6, _⟩ => skewMatrixOfFourPairs [(7, 0), (1, 6), (5, 2), (4, 3)]

/-- Real `Spin(7)` Yukawa matrix `A(ϕ) = ∑_{a : Fin 7} ϕ_a Γ_a` on `ℝ⁸`. -/
def spin7YukawaReal (ϕ : Fin 7 → ℝ) : Matrix (Fin 8) (Fin 8) ℝ :=
  ∑ a : Fin 7, ϕ a • (cl07Gamma a).map (Int.cast : ℤ → ℝ)

/-- Complex `Spin(7)` Yukawa matrix `A_ℂ(ϕ) = ∑_{a : Fin 7} ϕ_a Γ_a` on `ℂ⁸`. -/
def spin7YukawaComplex (ϕ : Fin 7 → ℝ) : Matrix (Fin 8) (Fin 8) ℂ :=
  ∑ a : Fin 7, (ϕ a : ℂ) • (cl07Gamma a).map (Int.cast : ℤ → ℂ)

/-- `SU(2)_L` invariant antisymmetric singlet tensor `ε = [[0, 1], [-1, 0]]`. -/
def su2SingletEpsilon : Matrix (Fin 2) (Fin 2) ℂ := !![0, 1; -1, 0]

/-- `SU(2)` matrix parameterized by a unit quaternion `(q₀, q₁, q₂, q₃)` matching the companion
    TypeScript laboratory. -/
def su2MatrixOfQuaternion (q0 q1 q2 q3 : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(q0 : ℂ) + Complex.I * (q3 : ℂ), (q2 : ℂ) + Complex.I * (q1 : ℂ);
     -(q2 : ℂ) + Complex.I * (q1 : ℂ), (q0 : ℂ) - Complex.I * (q3 : ℂ)]

/-- `U(1)` charge vector `q = (+1, +1, +1, +1, -1, -1, -1, -1)` on `8_s → 4_+ ⊕ 4̄_-`. -/
def u1ChargeVector : Fin 8 → ℤ := ![1, 1, 1, 1, -1, -1, -1, -1]

/-- Diagonal integer `U(1)` charge generator `Q = diag(1, 1, 1, 1, -1, -1, -1, -1)`. -/
def u1ChargeMatrix : Matrix (Fin 8) (Fin 8) ℤ := Matrix.diagonal u1ChargeVector

/-- Diagonal complex `U(1)` gauge transformation `exp(i θ Q)`. -/
def u1PhaseMatrix (θ : ℝ) : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.diagonal fun i => Complex.exp (Complex.I * (θ : ℂ) * (u1ChargeVector i : ℂ))

/-- Full `16 × 16` `Spin(7)` Majorana Yukawa matrix `ε ⊗ A_ℂ(ϕ)` on `16_L = (2, 8_s)`. -/
def spin7Majorana16 (ϕ : Fin 7 → ℝ) : Matrix (Fin 2 × Fin 8) (Fin 2 × Fin 8) ℂ :=
  Matrix.kroneckerMap (· * ·) su2SingletEpsilon (spin7YukawaComplex ϕ)

/-- Full `16 × 16` `SU(2)_L × U(1)` gauge transformation `U(q) ⊗ exp(i θ Q)` on `16_L = (2, 8_s)`. -/
def su2U1Gauge16 (q0 q1 q2 q3 θ : ℝ) : Matrix (Fin 2 × Fin 8) (Fin 2 × Fin 8) ℂ :=
  Matrix.kroneckerMap (· * ·) (su2MatrixOfQuaternion q0 q1 q2 q3) (u1PhaseMatrix θ)

private lemma cl07Gamma_skew (a : Fin 7) : (cl07Gamma a)ᵀ = -cl07Gamma a := by
  fin_cases a <;> decide

private lemma cl07Gamma_clifford (a b : Fin 7) :
    cl07Gamma a * cl07Gamma b + cl07Gamma b * cl07Gamma a =
      if a = b then (-2 : ℤ) • (1 : Matrix (Fin 8) (Fin 8) ℤ) else 0 := by
  fin_cases a <;> fin_cases b <;> decide

private lemma cl07Gamma_u1_neutral (a : Fin 7) :
    (3 ≤ a.val → u1ChargeMatrixᵀ * cl07Gamma a + cl07Gamma a * u1ChargeMatrix = 0) ∧
    (a.val < 3 → u1ChargeMatrixᵀ * cl07Gamma a + cl07Gamma a * u1ChargeMatrix ≠ 0) := by
  fin_cases a <;> dsimp only <;> constructor <;> intro h <;> first | omega | decide

private lemma cl07Gamma_real_clifford (a b : Fin 7) :
    (cl07Gamma a).map (Int.cast : ℤ → ℝ) * (cl07Gamma b).map (Int.cast : ℤ → ℝ) +
      (cl07Gamma b).map (Int.cast : ℤ → ℝ) * (cl07Gamma a).map (Int.cast : ℤ → ℝ) =
      if a = b then (-2 : ℝ) • (1 : Matrix (Fin 8) (Fin 8) ℝ) else 0 := by
  have hZ := cl07Gamma_clifford a b
  have hMap := congrArg (Matrix.map · (Int.cast : ℤ → ℝ)) hZ
  have hRing : ∀ A B : Matrix (Fin 8) (Fin 8) ℤ,
      (A * B).map (Int.cast : ℤ → ℝ) =
        A.map (Int.cast : ℤ → ℝ) * B.map (Int.cast : ℤ → ℝ) := by
    intro A B
    ext i j
    simp [Matrix.mul_apply]
  have hAdd : ∀ A B : Matrix (Fin 8) (Fin 8) ℤ,
      (A + B).map (Int.cast : ℤ → ℝ) =
        A.map (Int.cast : ℤ → ℝ) + B.map (Int.cast : ℤ → ℝ) := by
    intro A B
    ext i j
    simp
  rw [hAdd, hRing, hRing] at hMap
  rw [hMap]
  by_cases hab : a = b
  · simp only [hab, ↓reduceIte]
    ext i j
    simp only [Matrix.map_apply, Matrix.smul_apply, Matrix.one_apply, smul_eq_mul]
    split_ifs <;> norm_num
  · simp only [hab, ↓reduceIte]
    ext i j
    simp

private lemma spin7YukawaReal_skew_and_isotropy (ϕ : Fin 7 → ℝ) :
    (spin7YukawaReal ϕ)ᵀ = -spin7YukawaReal ϕ ∧
    spin7YukawaReal ϕ * spin7YukawaReal ϕ = -(∑ a : Fin 7, (ϕ a) ^ 2) • 1 ∧
    (spin7YukawaReal ϕ)ᵀ * spin7YukawaReal ϕ = (∑ a : Fin 7, (ϕ a) ^ 2) • 1 := by
  have hSkew : (spin7YukawaReal ϕ)ᵀ = -spin7YukawaReal ϕ := by
    unfold spin7YukawaReal
    ext i j
    simp only [Matrix.transpose_apply, Matrix.neg_apply, Matrix.sum_apply, Matrix.smul_apply,
      Matrix.map_apply, smul_eq_mul, ← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun a _ => ?_
    have hT := congrFun (congrFun (cl07Gamma_skew a) i) j
    simp only [Matrix.transpose_apply, Matrix.neg_apply] at hT
    rw [hT]
    push_cast
    ring
  have hTwice :
      (2 : ℝ) • (spin7YukawaReal ϕ * spin7YukawaReal ϕ) =
        ((-2 : ℝ) * ∑ a : Fin 7, (ϕ a) ^ 2) • (1 : Matrix (Fin 8) (Fin 8) ℝ) := by
    let Γ : Fin 7 → Matrix (Fin 8) (Fin 8) ℝ := fun a => (cl07Gamma a).map Int.cast
    have hExpand :
        spin7YukawaReal ϕ * spin7YukawaReal ϕ =
          ∑ a : Fin 7, ∑ b : Fin 7, (ϕ a * ϕ b) • (Γ a * Γ b) := by
      unfold spin7YukawaReal
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun a _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun b _ => ?_
      rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
    have hSwap :
        spin7YukawaReal ϕ * spin7YukawaReal ϕ =
          ∑ a : Fin 7, ∑ b : Fin 7, (ϕ a * ϕ b) • (Γ b * Γ a) := by
      rw [hExpand, Finset.sum_comm]
      refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
      rw [mul_comm (ϕ b) (ϕ a)]
    calc (2 : ℝ) • (spin7YukawaReal ϕ * spin7YukawaReal ϕ)
        = spin7YukawaReal ϕ * spin7YukawaReal ϕ + spin7YukawaReal ϕ * spin7YukawaReal ϕ := by
          ext i j; simp; ring
      _ = (∑ a : Fin 7, ∑ b : Fin 7, (ϕ a * ϕ b) • (Γ a * Γ b)) +
          (∑ a : Fin 7, ∑ b : Fin 7, (ϕ a * ϕ b) • (Γ b * Γ a)) :=
          congrArg₂ (· + ·) hExpand hSwap
      _ = ∑ a : Fin 7, ∑ b : Fin 7, (ϕ a * ϕ b) • (Γ a * Γ b + Γ b * Γ a) := by
          rw [← Finset.sum_add_distrib]
          refine Finset.sum_congr rfl fun a _ => ?_
          rw [← Finset.sum_add_distrib]
          refine Finset.sum_congr rfl fun b _ => by rw [smul_add]
      _ = ∑ a : Fin 7, ∑ b : Fin 7,
            (ϕ a * ϕ b) • (if a = b then (-2 : ℝ) • (1 : Matrix (Fin 8) (Fin 8) ℝ) else 0) := by
          refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
          rw [cl07Gamma_real_clifford a b]
      _ = ∑ a : Fin 7, ((-2 : ℝ) * (ϕ a) ^ 2) • (1 : Matrix (Fin 8) (Fin 8) ℝ) := by
          refine Finset.sum_congr rfl fun a _ => ?_
          rw [Finset.sum_eq_single a]
          · simp only [↓reduceIte, smul_smul]
            congr 1; ring
          · intro b _ hba; simp [Ne.symm hba]
          · intro ha; exact (ha (Finset.mem_univ a)).elim
      _ = ((-2 : ℝ) * ∑ a : Fin 7, (ϕ a) ^ 2) • (1 : Matrix (Fin 8) (Fin 8) ℝ) := by
          rw [← Finset.sum_smul, Finset.mul_sum]
  have hSq : spin7YukawaReal ϕ * spin7YukawaReal ϕ = -(∑ a : Fin 7, (ϕ a) ^ 2) • 1 := by
    ext i j
    have hEntry := congrFun (congrFun hTwice i) j
    simp only [Matrix.smul_apply, smul_eq_mul] at hEntry ⊢
    linarith
  have hOrth : (spin7YukawaReal ϕ)ᵀ * spin7YukawaReal ϕ = (∑ a : Fin 7, (ϕ a) ^ 2) • 1 := by
    rw [hSkew, Matrix.neg_mul, hSq, neg_smul, neg_neg]
  exact ⟨hSkew, hSq, hOrth⟩

private lemma su2_singlet_and_quaternion_invariance (U : Matrix (Fin 2) (Fin 2) ℂ)
    (q0 q1 q2 q3 : ℝ) (hUnit : q0 ^ 2 + q1 ^ 2 + q2 ^ 2 + q3 ^ 2 = 1) :
    Uᵀ * su2SingletEpsilon * U = Matrix.det U • su2SingletEpsilon ∧
    (su2MatrixOfQuaternion q0 q1 q2 q3)ᴴ * su2MatrixOfQuaternion q0 q1 q2 q3 = 1 ∧
    Matrix.det (su2MatrixOfQuaternion q0 q1 q2 q3) = 1 ∧
    (su2MatrixOfQuaternion q0 q1 q2 q3)ᵀ * su2SingletEpsilon *
      su2MatrixOfQuaternion q0 q1 q2 q3 = su2SingletEpsilon := by
  have hGen : Uᵀ * su2SingletEpsilon * U = Matrix.det U • su2SingletEpsilon := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Matrix.transpose_apply, su2SingletEpsilon, Matrix.det_fin_two,
        Fin.sum_univ_two] <;> ring
  have hUnitC : (q0 : ℂ) ^ 2 + (q1 : ℂ) ^ 2 + (q2 : ℂ) ^ 2 + (q3 : ℂ) ^ 2 = 1 := by
    exact_mod_cast hUnit
  have hDetQ : Matrix.det (su2MatrixOfQuaternion q0 q1 q2 q3) = 1 := by
    simp only [su2MatrixOfQuaternion, Matrix.det_fin_two, Matrix.of_apply, Matrix.cons_val',
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_fin_one]
    calc ((q0 : ℂ) + Complex.I * (q3 : ℂ)) * ((q0 : ℂ) - Complex.I * (q3 : ℂ)) -
          ((q2 : ℂ) + Complex.I * (q1 : ℂ)) * (-(q2 : ℂ) + Complex.I * (q1 : ℂ))
        = (q0 : ℂ) ^ 2 - Complex.I ^ 2 * (q3 : ℂ) ^ 2 +
          ((q2 : ℂ) ^ 2 - Complex.I ^ 2 * (q1 : ℂ) ^ 2) := by ring
      _ = (q0 : ℂ) ^ 2 + (q1 : ℂ) ^ 2 + (q2 : ℂ) ^ 2 + (q3 : ℂ) ^ 2 := by
          rw [Complex.I_sq]; ring
      _ = 1 := hUnitC
  have hUnitaryQ :
      (su2MatrixOfQuaternion q0 q1 q2 q3)ᴴ * su2MatrixOfQuaternion q0 q1 q2 q3 = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, su2MatrixOfQuaternion,
        Matrix.of_apply, Fin.zero_eta, Fin.mk_one, Matrix.cons_val', Matrix.cons_val_zero,
        Matrix.cons_val_one, Matrix.cons_val_fin_one, Matrix.one_apply, Fin.sum_univ_two,
        Complex.star_def, map_add, map_sub, map_mul, map_neg, Complex.conj_ofReal,
        Complex.conj_I, Fin.reduceEq, ↓reduceIte]
    · calc ((q0 : ℂ) + -Complex.I * (q3 : ℂ)) * ((q0 : ℂ) + Complex.I * (q3 : ℂ)) +
            (-(q2 : ℂ) + -Complex.I * (q1 : ℂ)) * (-(q2 : ℂ) + Complex.I * (q1 : ℂ))
          = (q0 : ℂ) ^ 2 - Complex.I ^ 2 * (q3 : ℂ) ^ 2 +
            (q2 : ℂ) ^ 2 - Complex.I ^ 2 * (q1 : ℂ) ^ 2 := by ring
        _ = (q0 : ℂ) ^ 2 + (q1 : ℂ) ^ 2 + (q2 : ℂ) ^ 2 + (q3 : ℂ) ^ 2 := by
            rw [Complex.I_sq]; ring
        _ = 1 := hUnitC
    · ring
    · ring
    · calc ((q2 : ℂ) + -Complex.I * (q1 : ℂ)) * ((q2 : ℂ) + Complex.I * (q1 : ℂ)) +
            ((q0 : ℂ) - -Complex.I * (q3 : ℂ)) * ((q0 : ℂ) - Complex.I * (q3 : ℂ))
          = (q0 : ℂ) ^ 2 - Complex.I ^ 2 * (q3 : ℂ) ^ 2 +
            (q2 : ℂ) ^ 2 - Complex.I ^ 2 * (q1 : ℂ) ^ 2 := by ring
        _ = (q0 : ℂ) ^ 2 + (q1 : ℂ) ^ 2 + (q2 : ℂ) ^ 2 + (q3 : ℂ) ^ 2 := by
            rw [Complex.I_sq]; ring
        _ = 1 := hUnitC
  have hInvQ :
      (su2MatrixOfQuaternion q0 q1 q2 q3)ᵀ * su2SingletEpsilon *
        su2MatrixOfQuaternion q0 q1 q2 q3 = su2SingletEpsilon := by
    have hSpec :
        (su2MatrixOfQuaternion q0 q1 q2 q3)ᵀ * su2SingletEpsilon *
          su2MatrixOfQuaternion q0 q1 q2 q3 =
        Matrix.det (su2MatrixOfQuaternion q0 q1 q2 q3) • su2SingletEpsilon := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [Matrix.mul_apply, Matrix.transpose_apply, su2SingletEpsilon, Matrix.det_fin_two,
          Fin.sum_univ_two] <;> ring
    rw [hSpec, hDetQ, one_smul]
  exact ⟨hGen, hUnitaryQ, hDetQ, hInvQ⟩

private lemma u1PhaseMatrix_invariance_s3 (a : Fin 7) (ha : 3 ≤ a.val) (θ : ℝ) :
    (u1PhaseMatrix θ)ᵀ * (cl07Gamma a).map (Int.cast : ℤ → ℂ) * u1PhaseMatrix θ =
      (cl07Gamma a).map (Int.cast : ℤ → ℂ) := by
  have hNeutral := (cl07Gamma_u1_neutral a).1 ha
  ext i j
  have hEntry := congrFun (congrFun hNeutral i) j
  simp only [Matrix.add_apply, Matrix.mul_apply, Matrix.transpose_apply, u1ChargeMatrix,
    Matrix.diagonal_apply, Matrix.zero_apply] at hEntry
  have hChargeZero : (u1ChargeVector i + u1ChargeVector j) * cl07Gamma a i j = 0 := by
    have hL : (∑ x : Fin 8, (if x = i then u1ChargeVector x else 0) * cl07Gamma a x j) =
        u1ChargeVector i * cl07Gamma a i j := by
      rw [Finset.sum_eq_single i]
      · simp
      · intro x _ hxi; simp [hxi]
      · intro hi; exact (hi (Finset.mem_univ i)).elim
    have hR : (∑ x : Fin 8, cl07Gamma a i x * (if x = j then u1ChargeVector x else 0)) =
        cl07Gamma a i j * u1ChargeVector j := by
      rw [Finset.sum_eq_single j]
      · simp
      · intro x _ hxj; simp [hxj]
      · intro hj; exact (hj (Finset.mem_univ j)).elim
    rw [hL, hR] at hEntry
    linarith
  have hLHS :
      ((u1PhaseMatrix θ)ᵀ * (cl07Gamma a).map (Int.cast : ℤ → ℂ) * u1PhaseMatrix θ) i j =
        Complex.exp (Complex.I * (θ : ℂ) * ((u1ChargeVector i + u1ChargeVector j : ℤ) : ℂ)) *
          ((cl07Gamma a i j : ℤ) : ℂ) := by
    unfold u1PhaseMatrix
    simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.diagonal_apply, Matrix.map_apply]
    rw [Finset.sum_eq_single j]
    · simp only [↓reduceIte]
      rw [Finset.sum_eq_single i]
      · simp only [↓reduceIte]
        have hExpMul :
            Complex.exp (Complex.I * (θ : ℂ) * (u1ChargeVector i : ℂ)) *
              Complex.exp (Complex.I * (θ : ℂ) * (u1ChargeVector j : ℂ)) =
            Complex.exp (Complex.I * (θ : ℂ) * ((u1ChargeVector i + u1ChargeVector j : ℤ) : ℂ)) := by
          rw [← Complex.exp_add]
          congr 1
          push_cast
          ring
        calc Complex.exp (Complex.I * (θ : ℂ) * (u1ChargeVector i : ℂ)) *
              ((cl07Gamma a i j : ℤ) : ℂ) *
              Complex.exp (Complex.I * (θ : ℂ) * (u1ChargeVector j : ℂ))
            = (Complex.exp (Complex.I * (θ : ℂ) * (u1ChargeVector i : ℂ)) *
                Complex.exp (Complex.I * (θ : ℂ) * (u1ChargeVector j : ℂ))) *
                ((cl07Gamma a i j : ℤ) : ℂ) := by ring
          _ = _ := by rw [hExpMul]
      · intro x _ hxi; simp [hxi]
      · intro hi; exact (hi (Finset.mem_univ i)).elim
    · intro x _ hxj; simp [hxj]
    · intro hj; exact (hj (Finset.mem_univ j)).elim
  rw [hLHS, Matrix.map_apply]
  rcases mul_eq_zero.mp hChargeZero with hSum0 | hZero
  · rw [hSum0]
    simp
  · rw [hZero]
    simp

private lemma spin7YukawaComplex_u1_invariant_s3 (ϕ : Fin 7 → ℝ)
    (hS3 : ϕ 0 = 0 ∧ ϕ 1 = 0 ∧ ϕ 2 = 0) (θ : ℝ) :
    (u1PhaseMatrix θ)ᵀ * spin7YukawaComplex ϕ * u1PhaseMatrix θ = spin7YukawaComplex ϕ := by
  unfold spin7YukawaComplex
  rw [Finset.mul_sum, Finset.sum_mul]
  refine Finset.sum_congr rfl fun a _ => ?_
  by_cases ha : 3 ≤ a.val
  · rw [Matrix.mul_smul, Matrix.smul_mul, u1PhaseMatrix_invariance_s3 a ha θ]
  · have hZero : ϕ a = 0 := by
      fin_cases a <;> dsimp only at ha ⊢
      · exact hS3.1
      · exact hS3.2.1
      · exact hS3.2.2
      · omega
      · omega
      · omega
      · omega
    simp [hZero]

private lemma spin7Majorana16_symmetry_isotropy_and_gauge_invariance (ϕ : Fin 7 → ℝ) :
    (spin7Majorana16 ϕ)ᵀ = spin7Majorana16 ϕ ∧
    (spin7Majorana16 ϕ)ᴴ * spin7Majorana16 ϕ =
      ((∑ a : Fin 7, (ϕ a) ^ 2 : ℝ) : ℂ) • (1 : Matrix (Fin 2 × Fin 8) (Fin 2 × Fin 8) ℂ) ∧
    (∀ q0 q1 q2 q3 : ℝ, q0 ^ 2 + q1 ^ 2 + q2 ^ 2 + q3 ^ 2 = 1 →
      (su2U1Gauge16 q0 q1 q2 q3 0)ᵀ * spin7Majorana16 ϕ * su2U1Gauge16 q0 q1 q2 q3 0 =
        spin7Majorana16 ϕ) ∧
    ((ϕ 0 = 0 ∧ ϕ 1 = 0 ∧ ϕ 2 = 0) →
      ∀ q0 q1 q2 q3 θ : ℝ, q0 ^ 2 + q1 ^ 2 + q2 ^ 2 + q3 ^ 2 = 1 →
        (su2U1Gauge16 q0 q1 q2 q3 θ)ᵀ * spin7Majorana16 ϕ * su2U1Gauge16 q0 q1 q2 q3 θ =
          spin7Majorana16 ϕ) := by
  have hEpsT : su2SingletEpsilonᵀ = -su2SingletEpsilon := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [su2SingletEpsilon]
  have hEpsUnit : su2SingletEpsilonᴴ * su2SingletEpsilon = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [su2SingletEpsilon, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two]
  have hYukMap : spin7YukawaComplex ϕ = (spin7YukawaReal ϕ).map Complex.ofReal := by
    ext i j
    simp [spin7YukawaComplex, spin7YukawaReal, Matrix.sum_apply, Complex.ofReal_sum]
  have hYukT : (spin7YukawaComplex ϕ)ᵀ = -spin7YukawaComplex ϕ := by
    ext i j
    have hRealT := congrFun (congrFun (spin7YukawaReal_skew_and_isotropy ϕ).1 i) j
    simp only [hYukMap, Matrix.transpose_apply, Matrix.neg_apply, Matrix.map_apply]
    simp only [Matrix.transpose_apply, Matrix.neg_apply] at hRealT
    rw [hRealT, Complex.ofReal_neg]
  have hYukConjT : (spin7YukawaComplex ϕ)ᴴ = ((spin7YukawaReal ϕ)ᵀ).map Complex.ofReal := by
    ext i j
    simp [hYukMap, Matrix.conjTranspose_apply, Matrix.transpose_apply, Matrix.map_apply]
  have hYukIso :
      (spin7YukawaComplex ϕ)ᴴ * spin7YukawaComplex ϕ =
        ((∑ a : Fin 7, (ϕ a) ^ 2 : ℝ) : ℂ) • (1 : Matrix (Fin 8) (Fin 8) ℂ) := by
    rw [hYukConjT, hYukMap]
    have hMulMap :
        ((spin7YukawaReal ϕ)ᵀ).map Complex.ofReal * (spin7YukawaReal ϕ).map Complex.ofReal =
          ((spin7YukawaReal ϕ)ᵀ * spin7YukawaReal ϕ).map Complex.ofReal := by
      ext i j
      simp [Matrix.mul_apply, Complex.ofReal_sum]
    rw [hMulMap, (spin7YukawaReal_skew_and_isotropy ϕ).2.2]
    ext i j
    by_cases hij : i = j <;> simp [hij, Complex.ofReal_sum]
  have hU1Zero : u1PhaseMatrix 0 = 1 := by
    ext i j
    unfold u1PhaseMatrix
    simp [Matrix.diagonal_apply, Matrix.one_apply]
  have hSym16 : (spin7Majorana16 ϕ)ᵀ = spin7Majorana16 ϕ := by
    unfold spin7Majorana16
    rw [← Matrix.kroneckerMap_transpose, hEpsT, hYukT]
    ext ⟨i1, i2⟩ ⟨j1, j2⟩
    simp [Matrix.kroneckerMap_apply]
  have hIso16 :
      (spin7Majorana16 ϕ)ᴴ * spin7Majorana16 ϕ =
        ((∑ a : Fin 7, (ϕ a) ^ 2 : ℝ) : ℂ) • (1 : Matrix (Fin 2 × Fin 8) (Fin 2 × Fin 8) ℂ) := by
    unfold spin7Majorana16
    rw [Matrix.conjTranspose_kronecker, ← Matrix.mul_kronecker_mul, hEpsUnit, hYukIso,
      Matrix.kronecker_smul, Matrix.one_kronecker_one]
  have hSU2_16 :
      ∀ q0 q1 q2 q3 : ℝ, q0 ^ 2 + q1 ^ 2 + q2 ^ 2 + q3 ^ 2 = 1 →
        (su2U1Gauge16 q0 q1 q2 q3 0)ᵀ * spin7Majorana16 ϕ * su2U1Gauge16 q0 q1 q2 q3 0 =
          spin7Majorana16 ϕ := by
    intro q0 q1 q2 q3 hUnit
    have hInvQ := (su2_singlet_and_quaternion_invariance 1 q0 q1 q2 q3 hUnit).2.2.2
    unfold su2U1Gauge16 spin7Majorana16
    rw [← Matrix.kroneckerMap_transpose, ← Matrix.mul_kronecker_mul, ← Matrix.mul_kronecker_mul,
      hInvQ, hU1Zero, Matrix.transpose_one, Matrix.one_mul, Matrix.mul_one]
  have hSU2U1_16 :
      (ϕ 0 = 0 ∧ ϕ 1 = 0 ∧ ϕ 2 = 0) →
        ∀ q0 q1 q2 q3 θ : ℝ, q0 ^ 2 + q1 ^ 2 + q2 ^ 2 + q3 ^ 2 = 1 →
          (su2U1Gauge16 q0 q1 q2 q3 θ)ᵀ * spin7Majorana16 ϕ * su2U1Gauge16 q0 q1 q2 q3 θ =
            spin7Majorana16 ϕ := by
    intro hS3 q0 q1 q2 q3 θ hUnit
    have hInvQ := (su2_singlet_and_quaternion_invariance 1 q0 q1 q2 q3 hUnit).2.2.2
    have hInvU1 := spin7YukawaComplex_u1_invariant_s3 ϕ hS3 θ
    unfold su2U1Gauge16 spin7Majorana16
    rw [← Matrix.kroneckerMap_transpose, ← Matrix.mul_kronecker_mul, ← Matrix.mul_kronecker_mul,
      hInvQ, hInvU1]
  exact ⟨hSym16, hIso16, hSU2_16, hSU2U1_16⟩

/-- Zero-momentum 5D Shamir radial operator `D_L` on the `(L₅ + 1)`-slice orbifold slab
    (`r = 1 - M₅`): `(D_L ψ)(y) = r ψ(y) - ψ(y + 1)` for `y < L₅`, `r ψ(L₅)` at `y = L₅`. -/
def shamirSlabLeft (L5 : ℕ) (r : ℝ) (ψ : Fin (L5 + 1) → ℝ) : Fin (L5 + 1) → ℝ :=
  fun y =>
    if h : y.val < L5 then
      r * ψ y - ψ ⟨y.val + 1, by omega⟩
    else
      r * ψ y

/-- Transpose 5D Shamir radial operator `D_Lᵀ`: `(D_Lᵀ ψ̄)(0) = r ψ̄(0)` and
    `(D_Lᵀ ψ̄)(y) = r ψ̄(y) - ψ̄(y - 1)` for `y > 0`. -/
def shamirSlabLeftTranspose (L5 : ℕ) (r : ℝ) (ψBar : Fin (L5 + 1) → ℝ) : Fin (L5 + 1) → ℝ :=
  fun y =>
    if h : 0 < y.val then
      r * ψBar y - ψBar ⟨y.val - 1, by omega⟩
    else
      r * ψBar y

/-- Far-wall projector `(E_{L₅} v)(y) = v(L₅)` if `y = L₅` else `0`. -/
def mirrorWallProj (L5 : ℕ) (v : Fin (L5 + 1) → ℝ) : Fin (L5 + 1) → ℝ :=
  fun y => if y.val = L5 then v y else 0

/-- Chiral `P_R`-only `Spin(7)` Majorana slab operator `M_L^{chiral}` on `(ψ, ψ̄)`:
    top row `-D_Lᵀ ψ̄`, bottom row `D_L ψ + g E_{L₅} ψ̄` (matching `topSpinors = [2]`,
    `bottomSpinors = [0]` on the `P_L` block in the companion TypeScript laboratory). -/
def chiralSpin7SlabOp (L5 : ℕ) (r g : ℝ)
    (state : (Fin (L5 + 1) → ℝ) × (Fin (L5 + 1) → ℝ)) :
    (Fin (L5 + 1) → ℝ) × (Fin (L5 + 1) → ℝ) :=
  (fun y => -shamirSlabLeftTranspose L5 r state.2 y,
   fun y => shamirSlabLeft L5 r state.1 y + g * mirrorWallProj L5 state.2 y)

/-- Whole-slice Golterman-Shamir-Pletcher trap slab operator `M_L^{GSP}` coupling BOTH `ψ` and `ψ̄`
    at `y = L₅`: top row `g E_{L₅} ψ - D_Lᵀ ψ̄`, bottom row `D_L ψ + g E_{L₅} ψ̄`. -/
def wholeSliceGSPSlabOp (L5 : ℕ) (r g : ℝ)
    (state : (Fin (L5 + 1) → ℝ) × (Fin (L5 + 1) → ℝ)) :
    (Fin (L5 + 1) → ℝ) × (Fin (L5 + 1) → ℝ) :=
  (fun y => g * mirrorWallProj L5 state.1 y - shamirSlabLeftTranspose L5 r state.2 y,
   fun y => shamirSlabLeft L5 r state.1 y + g * mirrorWallProj L5 state.2 y)

/-- Squared `ℓ²` norm of a slab slice profile `v : Fin (L₅ + 1) → ℝ`. -/
def sliceNormSq (L5 : ℕ) (v : Fin (L5 + 1) → ℝ) : ℝ :=
  ∑ y : Fin (L5 + 1), (v y) ^ 2

/-- Squared `ℓ²` norm of a two-component Majorana slab state `(ψ, ψ̄)`. -/
def slabStateNormSq (L5 : ℕ) (state : (Fin (L5 + 1) → ℝ) × (Fin (L5 + 1) → ℝ)) : ℝ :=
  sliceNormSq L5 state.1 + sliceNormSq L5 state.2

/-- Exact exponential chiral wall profile `ψ_L(y) = r^y` on `y = 0..L₅`. -/
def chiralWallProfile (L5 : ℕ) (r : ℝ) : Fin (L5 + 1) → ℝ :=
  fun y => r ^ y.val

/-- Exact mirror wall profile `ψ̄_L(y) = r^{L₅ - y}` on `y = 0..L₅`. -/
def mirrorWallProfile (L5 : ℕ) (r : ℝ) : Fin (L5 + 1) → ℝ :=
  fun y => r ^ (L5 - y.val)

/-- Normalized chiral-wall weight `w₀ = ψ_L(0)² / ‖ψ_L‖²`. -/
def chiralWallWeight (L5 : ℕ) (r : ℝ) : ℝ :=
  (chiralWallProfile L5 r ⟨0, Nat.zero_lt_succ L5⟩) ^ 2 / sliceNormSq L5 (chiralWallProfile L5 r)

/-- Normalized mirror-wall leakage `leak(L₅) = ψ_L(L₅)² / ‖ψ_L‖²`. -/
def mirrorWallLeakage (L5 : ℕ) (r : ℝ) : ℝ :=
  (chiralWallProfile L5 r ⟨L5, Nat.lt_succ_self L5⟩) ^ 2 / sliceNormSq L5 (chiralWallProfile L5 r)

/-- Exact finite-`L₅` Shamir overlap sign-function residual `δ_GW(Δ, L₅)` at 4D Wilson mobility
    gap `Δ > 0`, where `λ_T = Δ / (2 + Δ)`. -/
def shamirOverlapResidual (gap : ℝ) (L5 : ℕ) : ℝ :=
  let lamT := gap / (2 + gap)
  2 / (((1 + lamT) / (1 - lamT)) ^ (L5 + 1) + 1)

private lemma sum_fin_zero_succ {α : Type*} [AddCommMonoid α] (f : Fin (0 + 1) → α) :
    ∑ y : Fin (0 + 1), f y = f ⟨0, Nat.zero_lt_succ 0⟩ := by
  exact Fin.sum_univ_one f

private lemma sliceNormSq_split_endpoints (k : ℕ) (ψBar : Fin (k + 1 + 1) → ℝ) :
    sliceNormSq (k + 1) ψBar =
      (ψBar ⟨0, Nat.zero_lt_succ (k + 1)⟩) ^ 2 +
      (∑ y : Fin (k + 2), if 0 < y.val ∧ y.val < k + 1 then (ψBar y) ^ 2 else 0) +
      (ψBar ⟨k + 1, Nat.lt_succ_self (k + 1)⟩) ^ 2 := by
  have hL :
      sliceNormSq (k + 1) ψBar =
        (ψBar 0) ^ 2 + (∑ i : Fin k, (ψBar i.castSucc.succ) ^ 2) +
          (ψBar (Fin.last (k + 1))) ^ 2 := by
    unfold sliceNormSq
    rw [Fin.sum_univ_succ, Fin.sum_univ_castSucc]
    have hLast : (Fin.last k).succ = Fin.last (k + 1) := Fin.succ_last k
    rw [hLast]
    ring
  have hR :
      (∑ y : Fin (k + 2), if 0 < y.val ∧ y.val < k + 1 then (ψBar y) ^ 2 else 0) =
        ∑ i : Fin k, (ψBar i.castSucc.succ) ^ 2 := by
    rw [Fin.sum_univ_succ]
    simp only [Fin.val_zero, lt_self_iff_false, false_and, ↓reduceIte, zero_add]
    rw [Fin.sum_univ_castSucc]
    simp only [Fin.val_succ, Fin.val_last, lt_self_iff_false, and_false, ↓reduceIte, add_zero]
    refine Finset.sum_congr rfl fun i _ => ?_
    have hi : i.val < k := i.isLt
    have hc : 0 < i.castSucc.succ.val ∧ i.castSucc.succ.val < k + 1 := by
      simp only [Fin.val_succ, Fin.val_castSucc]; omega
    split_ifs with h
    · rfl
    · exact (h hc).elim
  rw [hL, hR]
  have hZeroEq : (0 : Fin (k + 2)) = ⟨0, Nat.zero_lt_succ (k + 1)⟩ := rfl
  have hLastEq : (Fin.last (k + 1) : Fin (k + 2)) = ⟨k + 1, Nat.lt_succ_self (k + 1)⟩ := rfl
  rw [hZeroEq, hLastEq]

private lemma geometric_slice_norm_sq (L5 : ℕ) (r : ℝ) :
    (1 - r ^ 2) * sliceNormSq L5 (chiralWallProfile L5 r) = 1 - r ^ (2 * (L5 + 1)) := by
  induction L5 with
  | zero =>
    unfold sliceNormSq chiralWallProfile
    rw [sum_fin_zero_succ]
    simp only [pow_zero]
    ring
  | succ k ih =>
    have hSplit :
        sliceNormSq (k + 1) (chiralWallProfile (k + 1) r) =
          sliceNormSq k (chiralWallProfile k r) + (r ^ (k + 1)) ^ 2 := by
      unfold sliceNormSq chiralWallProfile
      rw [Fin.sum_univ_castSucc]
      rfl
    rw [hSplit, mul_add, ih]
    ring

private lemma chiral_wall_localization_and_leakage (L5 : ℕ) (r : ℝ)
    (hr0 : 0 < r) (hr1 : r < 1) :
    0 < sliceNormSq L5 (chiralWallProfile L5 r) ∧
    chiralWallWeight L5 r = (1 - r ^ 2) / (1 - r ^ (2 * (L5 + 1))) ∧
    1 - r ^ 2 < chiralWallWeight L5 r ∧
    mirrorWallLeakage L5 r = r ^ (2 * L5) * (1 - r ^ 2) / (1 - r ^ (2 * (L5 + 1))) ∧
    mirrorWallLeakage L5 r ≤ r ^ (2 * L5) ∧
    (∀ k : ℕ, mirrorWallLeakage (L5 + k) r ≤ r ^ (2 * k) * mirrorWallLeakage L5 r) := by
  have h1mr2Pos : 0 < 1 - r ^ 2 := by nlinarith
  have hPowLt1 : ∀ m : ℕ, 0 < m → r ^ m < 1 := fun m hm => pow_lt_one₀ (le_of_lt hr0) hr1 (by omega)
  have hDenPos : 0 < 1 - r ^ (2 * (L5 + 1)) := by
    have := hPowLt1 (2 * (L5 + 1)) (by omega)
    linarith
  have hGeom := geometric_slice_norm_sq L5 r
  have hNormEq : sliceNormSq L5 (chiralWallProfile L5 r) =
      (1 - r ^ (2 * (L5 + 1))) / (1 - r ^ 2) := by
    rw [eq_div_iff (ne_of_gt h1mr2Pos)]
    linarith
  have hNormPos : 0 < sliceNormSq L5 (chiralWallProfile L5 r) := by
    rw [hNormEq]
    exact div_pos hDenPos h1mr2Pos
  have hNormGe1 : 1 ≤ sliceNormSq L5 (chiralWallProfile L5 r) := by
    rw [hNormEq, one_le_div h1mr2Pos]
    have hPowLe : r ^ (2 * (L5 + 1)) ≤ r ^ 2 := by
      have hMul : r ^ (2 * (L5 + 1)) = r ^ 2 * r ^ (2 * L5) := by
        rw [← pow_add]
        congr 1; omega
      rw [hMul]
      have hLe1 : r ^ (2 * L5) ≤ 1 := pow_le_one₀ (le_of_lt hr0) (le_of_lt hr1)
      nlinarith [sq_nonneg r]
    linarith
  have hW0 : chiralWallWeight L5 r = (1 - r ^ 2) / (1 - r ^ (2 * (L5 + 1))) := by
    unfold chiralWallWeight
    rw [hNormEq]
    change (r ^ 0) ^ 2 / ((1 - r ^ (2 * (L5 + 1))) / (1 - r ^ 2)) = _
    simp only [pow_zero, one_pow]
    field_simp [ne_of_gt h1mr2Pos, ne_of_gt hDenPos]
  have hW0Gt : 1 - r ^ 2 < chiralWallWeight L5 r := by
    rw [hW0, lt_div_iff₀ hDenPos]
    have hPosPow : 0 < r ^ (2 * (L5 + 1)) := pow_pos hr0 _
    nlinarith
  have hLeakEq :
      mirrorWallLeakage L5 r = r ^ (2 * L5) * (1 - r ^ 2) / (1 - r ^ (2 * (L5 + 1))) := by
    unfold mirrorWallLeakage
    rw [hNormEq]
    change (r ^ L5) ^ 2 / ((1 - r ^ (2 * (L5 + 1))) / (1 - r ^ 2)) = _
    have hSq : (r ^ L5) ^ 2 = r ^ (2 * L5) := by rw [← pow_mul]; congr 1; omega
    rw [hSq]
    field_simp [ne_of_gt h1mr2Pos, ne_of_gt hDenPos]
  have hLeakLe : mirrorWallLeakage L5 r ≤ r ^ (2 * L5) := by
    unfold mirrorWallLeakage
    have hVal : (chiralWallProfile L5 r ⟨L5, Nat.lt_succ_self L5⟩) ^ 2 = r ^ (2 * L5) := by
      change (r ^ L5) ^ 2 = r ^ (2 * L5)
      rw [← pow_mul]; congr 1; omega
    rw [hVal, div_le_iff₀ hNormPos]
    have hPowPos : 0 ≤ r ^ (2 * L5) := pow_nonneg (le_of_lt hr0) _
    nlinarith
  have hDecay : ∀ k : ℕ, mirrorWallLeakage (L5 + k) r ≤ r ^ (2 * k) * mirrorWallLeakage L5 r := by
    intro k
    have hDenKPos : 0 < 1 - r ^ (2 * (L5 + k + 1)) := by
      have := hPowLt1 (2 * (L5 + k + 1)) (by omega)
      linarith
    have hGeomK := geometric_slice_norm_sq (L5 + k) r
    have hNormKEq : sliceNormSq (L5 + k) (chiralWallProfile (L5 + k) r) =
        (1 - r ^ (2 * (L5 + k + 1))) / (1 - r ^ 2) := by
      rw [eq_div_iff (ne_of_gt h1mr2Pos)]
      linarith
    have hLeakK :
        mirrorWallLeakage (L5 + k) r =
          r ^ (2 * (L5 + k)) * (1 - r ^ 2) / (1 - r ^ (2 * (L5 + k + 1))) := by
      unfold mirrorWallLeakage
      rw [hNormKEq]
      change (r ^ (L5 + k)) ^ 2 / ((1 - r ^ (2 * (L5 + k + 1))) / (1 - r ^ 2)) = _
      have hSq : (r ^ (L5 + k)) ^ 2 = r ^ (2 * (L5 + k)) := by rw [← pow_mul]; congr 1; omega
      rw [hSq]
      field_simp [ne_of_gt h1mr2Pos, ne_of_gt hDenKPos]
    rw [hLeakK, hLeakEq]
    have hDenMono : 1 - r ^ (2 * (L5 + 1)) ≤ 1 - r ^ (2 * (L5 + k + 1)) := by
      have hMul : r ^ (2 * (L5 + k + 1)) = r ^ (2 * (L5 + 1)) * r ^ (2 * k) := by
        rw [← pow_add]; congr 1; omega
      rw [hMul]
      have hLe1 : r ^ (2 * k) ≤ 1 := pow_le_one₀ (le_of_lt hr0) (le_of_lt hr1)
      have hPos : 0 ≤ r ^ (2 * (L5 + 1)) := pow_nonneg (le_of_lt hr0) _
      nlinarith
    have hPowSplit : r ^ (2 * (L5 + k)) = r ^ (2 * k) * r ^ (2 * L5) := by
      rw [← pow_add]; congr 1; omega
    rw [hPowSplit]
    have hNumNonneg : 0 ≤ r ^ (2 * k) * r ^ (2 * L5) * (1 - r ^ 2) := by
      positivity
    calc r ^ (2 * k) * r ^ (2 * L5) * (1 - r ^ 2) / (1 - r ^ (2 * (L5 + k + 1)))
        ≤ r ^ (2 * k) * r ^ (2 * L5) * (1 - r ^ 2) / (1 - r ^ (2 * (L5 + 1))) :=
          div_le_div_of_nonneg_left hNumNonneg hDenPos hDenMono
      _ = r ^ (2 * k) * (r ^ (2 * L5) * (1 - r ^ 2) / (1 - r ^ (2 * (L5 + 1)))) := by ring
  exact ⟨hNormPos, hW0, hW0Gt, hLeakEq, hLeakLe, hDecay⟩

private lemma chiral_seesaw_rayleigh_bound (L5 : ℕ) (r g : ℝ)
    (hr0 : 0 < r) (hr1 : r < 1) (hg : 0 < g) :
    let vChiral : (Fin (L5 + 1) → ℝ) × (Fin (L5 + 1) → ℝ) :=
      (chiralWallProfile L5 r, fun y => -(r ^ (L5 + 1) / g) * mirrorWallProfile L5 r y)
    slabStateNormSq L5 (chiralSpin7SlabOp L5 r g vChiral) = r ^ (4 * (L5 + 1)) / g ^ 2 ∧
    1 ≤ slabStateNormSq L5 vChiral ∧
    slabStateNormSq L5 (chiralSpin7SlabOp L5 r g vChiral) / slabStateNormSq L5 vChiral ≤
      r ^ (4 * (L5 + 1)) / g ^ 2 ∧
    r ^ (4 * (L5 + 2)) / g ^ 2 < r ^ (4 * (L5 + 1)) / g ^ 2 := by
  set vChiral : (Fin (L5 + 1) → ℝ) × (Fin (L5 + 1) → ℝ) :=
    (chiralWallProfile L5 r, fun y => -(r ^ (L5 + 1) / g) * mirrorWallProfile L5 r y)
  have hTop : ∀ y : Fin (L5 + 1),
      (chiralSpin7SlabOp L5 r g vChiral).1 y =
        if y.val = 0 then r ^ (2 * (L5 + 1)) / g else 0 := by
    intro y
    unfold chiralSpin7SlabOp shamirSlabLeftTranspose
    dsimp only [vChiral]
    unfold mirrorWallProfile
    by_cases hy0 : 0 < y.val
    · have hne0 : y.val ≠ 0 := by omega
      simp only [hy0, ↓reduceDIte, hne0, ↓reduceIte]
      have hExp : L5 - (y.val - 1) = (L5 - y.val) + 1 := by omega
      rw [hExp, pow_succ]
      ring
    · have hyEq0 : y.val = 0 := by omega
      have hNotPos0 : ¬ (0 : ℕ) < 0 := lt_irrefl 0
      simp only [hyEq0, hNotPos0, ↓reduceDIte, ↓reduceIte, Nat.sub_zero]
      have hMul : r * (r ^ (L5 + 1) * r ^ L5) = r ^ (2 * (L5 + 1)) := by
        calc r * (r ^ (L5 + 1) * r ^ L5) = r ^ (1 + (L5 + 1) + L5) := by
              rw [pow_add, pow_add, pow_one]; ring
          _ = r ^ (2 * (L5 + 1)) := by congr 1; omega
      field_simp [ne_of_gt hg]
      linarith
  have hBot : ∀ y : Fin (L5 + 1), (chiralSpin7SlabOp L5 r g vChiral).2 y = 0 := by
    intro y
    unfold chiralSpin7SlabOp shamirSlabLeft mirrorWallProj
    dsimp only [vChiral]
    unfold chiralWallProfile mirrorWallProfile
    by_cases hyLt : y.val < L5
    · have hneL : y.val ≠ L5 := by omega
      simp only [hyLt, ↓reduceDIte, hneL, ↓reduceIte, mul_zero, add_zero]
      rw [pow_succ]
      ring
    · have hyEqL : y.val = L5 := by omega
      have hNotLtL : ¬ L5 < L5 := lt_irrefl L5
      simp only [hyEqL, hNotLtL, ↓reduceDIte, ↓reduceIte, Nat.sub_self, pow_zero, mul_one]
      have hPow : r * r ^ L5 = r ^ (L5 + 1) := by rw [pow_succ]; ring
      rw [hPow]
      field_simp [ne_of_gt hg]
      ring
  have hOutNorm :
      slabStateNormSq L5 (chiralSpin7SlabOp L5 r g vChiral) = r ^ (4 * (L5 + 1)) / g ^ 2 := by
    unfold slabStateNormSq sliceNormSq
    simp_rw [hTop, hBot]
    simp only [ne_eq, OfNat.ofNat_ne_zero, not_false_eq_true, zero_pow, Finset.sum_const_zero,
      add_zero]
    rw [Finset.sum_eq_single ⟨0, Nat.zero_lt_succ L5⟩]
    · simp only [↓reduceIte]
      rw [div_pow, ← pow_mul]
      congr 2
      omega
    · intro y _ hyNe
      have hValNe : y.val ≠ 0 := fun h => hyNe (Fin.ext h)
      simp [hValNe]
    · intro h0; exact (h0 (Finset.mem_univ _)).elim
  have hInNormGe1 : 1 ≤ slabStateNormSq L5 vChiral := by
    unfold slabStateNormSq sliceNormSq
    have hNonneg2 : 0 ≤ ∑ y : Fin (L5 + 1), (vChiral.2 y) ^ 2 :=
      Finset.sum_nonneg fun _ _ => sq_nonneg _
    have hTerm0 : (1 : ℝ) ≤ ∑ y : Fin (L5 + 1), (vChiral.1 y) ^ 2 := by
      have hMem : (⟨0, Nat.zero_lt_succ L5⟩ : Fin (L5 + 1)) ∈ Finset.univ := Finset.mem_univ _
      have hLe := Finset.single_le_sum (f := fun y : Fin (L5 + 1) => (vChiral.1 y) ^ 2)
        (fun _ _ => sq_nonneg _) hMem
      simpa [vChiral, chiralWallProfile] using hLe
    linarith
  have hRayleigh :
      slabStateNormSq L5 (chiralSpin7SlabOp L5 r g vChiral) / slabStateNormSq L5 vChiral ≤
        r ^ (4 * (L5 + 1)) / g ^ 2 := by
    rw [hOutNorm]
    have hNumNonneg : 0 ≤ r ^ (4 * (L5 + 1)) / g ^ 2 := by positivity
    exact div_le_self hNumNonneg hInNormGe1
  have hStrictDecay : r ^ (4 * (L5 + 2)) / g ^ 2 < r ^ (4 * (L5 + 1)) / g ^ 2 := by
    have hPowStep : r ^ (4 * (L5 + 2)) = r ^ (4 * (L5 + 1)) * r ^ 4 := by
      rw [← pow_add]
      congr 1
    have hPowPos : 0 < r ^ (4 * (L5 + 1)) := pow_pos hr0 _
    have hr4Lt1 : r ^ 4 < 1 := pow_lt_one₀ (le_of_lt hr0) hr1 (by omega)
    have hNumLt : r ^ (4 * (L5 + 2)) < r ^ (4 * (L5 + 1)) := by
      rw [hPowStep]
      nlinarith
    exact div_lt_div_of_pos_right hNumLt (sq_pos_of_pos hg)
  exact ⟨hOutNorm, hInNormGe1, hRayleigh, hStrictDecay⟩

/-- Weighted AM-GM lower bound on the pure-`ψ̄` boundary functional `‖D_Lᵀ ψ̄‖² + g² ψ̄(L₅)²`
    for ALL slab depths `L₅` and ALL `g > 0`. Combined with the codimension-1 decoupling lemma
    below (with effective wall coupling `g_eff² = g² (1 - r)`), this yields the full mixed
    codimension-1 (`ψ(0) = 0`) bulk gap `(1 - r)²` whenever `g ≥ 1` and a uniform positive gap
    for all `g > 0`. -/
private lemma chiral_mirror_weighted_lower_bound (L5 : ℕ) (r g lam : ℝ)
    (hr0 : 0 < r) (hlam0 : 0 < lam) (ψBar : Fin (L5 + 1) → ℝ) :
    (r ^ 2 + 1 - r * lam) * (ψBar ⟨0, Nat.zero_lt_succ L5⟩) ^ 2 +
      (r ^ 2 + 1 - r * (lam + 1 / lam)) *
        (∑ y : Fin (L5 + 1), if 0 < y.val ∧ y.val < L5 then (ψBar y) ^ 2 else 0) +
      (if L5 = 0 then (g ^ 2 - 1 + r * lam) * (ψBar ⟨0, Nat.zero_lt_succ L5⟩) ^ 2
        else (g ^ 2 + r ^ 2 - r / lam) * (ψBar ⟨L5, Nat.lt_succ_self L5⟩) ^ 2) ≤
      slabStateNormSq L5 (chiralSpin7SlabOp L5 r g (0, ψBar)) := by
  have hOpNorm :
      slabStateNormSq L5 (chiralSpin7SlabOp L5 r g (0, ψBar)) =
        sliceNormSq L5 (shamirSlabLeftTranspose L5 r ψBar) +
          g ^ 2 * (ψBar ⟨L5, Nat.lt_succ_self L5⟩) ^ 2 := by
    unfold slabStateNormSq sliceNormSq chiralSpin7SlabOp shamirSlabLeft mirrorWallProj
    dsimp only
    have hLeftEq :
        (∑ y : Fin (L5 + 1), (-shamirSlabLeftTranspose L5 r ψBar y) ^ 2) =
          ∑ y : Fin (L5 + 1), (shamirSlabLeftTranspose L5 r ψBar y) ^ 2 :=
      Finset.sum_congr rfl fun y _ => by ring
    have hRightEq :
        (∑ y : Fin (L5 + 1), ((if y.val < L5 then r * 0 - 0 else r * 0) +
          g * (if y.val = L5 then ψBar y else 0)) ^ 2) =
        g ^ 2 * (ψBar ⟨L5, Nat.lt_succ_self L5⟩) ^ 2 := by
      rw [Finset.sum_eq_single ⟨L5, Nat.lt_succ_self L5⟩]
      · simp [mul_pow]
      · intro y _ hyNe
        have hValNe : y.val ≠ L5 := fun h => hyNe (Fin.ext h)
        simp [hValNe]
      · intro hL; exact (hL (Finset.mem_univ _)).elim
    change (∑ y : Fin (L5 + 1), (-shamirSlabLeftTranspose L5 r ψBar y) ^ 2) +
        (∑ y : Fin (L5 + 1), ((if y.val < L5 then r * 0 - 0 else r * 0) +
          g * (if y.val = L5 then ψBar y else 0)) ^ 2) = _
    rw [hLeftEq, hRightEq]
  rw [hOpNorm]
  cases L5 with
  | zero =>
    unfold sliceNormSq shamirSlabLeftTranspose
    rw [sum_fin_zero_succ, sum_fin_zero_succ]
    simp only [↓reduceIte, lt_self_iff_false, ↓reduceDIte, and_false]
    have hEq :
        (r ^ 2 + 1 - r * lam) * (ψBar ⟨0, Nat.zero_lt_succ 0⟩) ^ 2 +
          (r ^ 2 + 1 - r * (lam + 1 / lam)) * 0 +
          (g ^ 2 - 1 + r * lam) * (ψBar ⟨0, Nat.zero_lt_succ 0⟩) ^ 2 =
        (r * ψBar ⟨0, Nat.zero_lt_succ 0⟩) ^ 2 + g ^ 2 * (ψBar ⟨0, Nat.zero_lt_succ 0⟩) ^ 2 := by
      ring
    linarith
  | succ k =>
    simp only [Nat.add_eq_zero_iff, one_ne_zero, and_false, ↓reduceIte]
    have hStepBound : ∀ j : Fin (k + 1),
        (r ^ 2 - r / lam) * (ψBar j.succ) ^ 2 + (1 - r * lam) * (ψBar j.castSucc) ^ 2 ≤
          (r * ψBar j.succ - ψBar j.castSucc) ^ 2 := by
      intro j
      have hSqNonneg : 0 ≤ r * (ψBar j.succ / Real.sqrt lam - Real.sqrt lam * ψBar j.castSucc) ^ 2 :=
        mul_nonneg (le_of_lt hr0) (sq_nonneg _)
      have hSqrtNe : Real.sqrt lam ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr hlam0)
      have hSqrtSq : Real.sqrt lam ^ 2 = lam := Real.sq_sqrt (le_of_lt hlam0)
      have hId :
          (r * ψBar j.succ - ψBar j.castSucc) ^ 2 -
            ((r ^ 2 - r / lam) * (ψBar j.succ) ^ 2 + (1 - r * lam) * (ψBar j.castSucc) ^ 2) =
          r * (ψBar j.succ / Real.sqrt lam - Real.sqrt lam * ψBar j.castSucc) ^ 2 := by
        field_simp [hSqrtNe, ne_of_gt hlam0]
        rw [hSqrtSq]
        ring
      linarith
    have hSumStep :
        (∑ j : Fin (k + 1),
          ((r ^ 2 - r / lam) * (ψBar j.succ) ^ 2 + (1 - r * lam) * (ψBar j.castSucc) ^ 2)) ≤
        ∑ j : Fin (k + 1), (r * ψBar j.succ - ψBar j.castSucc) ^ 2 :=
      Finset.sum_le_sum fun j _ => hStepBound j
    have hSplitNorm :
        sliceNormSq (k + 1) (shamirSlabLeftTranspose (k + 1) r ψBar) =
          r ^ 2 * (ψBar 0) ^ 2 +
            ∑ j : Fin (k + 1), (r * ψBar j.succ - ψBar j.castSucc) ^ 2 := by
      unfold sliceNormSq shamirSlabLeftTranspose
      rw [Fin.sum_univ_succ]
      refine congrArg₂ (· + ·) (by simp [mul_pow]) (Finset.sum_congr rfl fun j _ => ?_)
      have hPos : 0 < j.succ.val := Nat.succ_pos j.val
      simp only [hPos, ↓reduceDIte]
      have hPred : (⟨j.succ.val - 1, by omega⟩ : Fin (k + 2)) = j.castSucc := by
        apply Fin.ext
        simp
      rw [hPred]
    have hInterior :
        (∑ y : Fin (k + 2), if 0 < y.val ∧ y.val < k + 1 then (ψBar y) ^ 2 else 0) =
          ∑ j : Fin k, (ψBar j.castSucc.succ) ^ 2 := by
      rw [Fin.sum_univ_succ]
      simp only [Fin.val_zero, lt_self_iff_false, false_and, ↓reduceIte, zero_add]
      rw [Fin.sum_univ_castSucc]
      simp only [Fin.val_succ, Fin.val_last, lt_self_iff_false, and_false, ↓reduceIte, add_zero]
      refine Finset.sum_congr rfl fun j _ => ?_
      have hjLt : j.val < k := j.isLt
      have hCond : 0 < j.castSucc.succ.val ∧ j.castSucc.succ.val < k + 1 := by
        simp only [Fin.val_succ, Fin.val_castSucc]; omega
      split_ifs with h
      · rfl
      · exact (h hCond).elim
    have hSuccSplit :
        (∑ j : Fin (k + 1), (ψBar j.succ) ^ 2) =
          (∑ j : Fin k, (ψBar j.castSucc.succ) ^ 2) + (ψBar ⟨k + 1, Nat.lt_succ_self (k + 1)⟩) ^ 2 := by
      rw [Fin.sum_univ_castSucc]
      rfl
    have hCastSplit :
        (∑ j : Fin (k + 1), (ψBar j.castSucc) ^ 2) =
          (ψBar 0) ^ 2 + ∑ j : Fin k, (ψBar j.castSucc.succ) ^ 2 := by
      rw [Fin.sum_univ_succ]
      rfl
    rw [hSplitNorm, hInterior]
    rw [Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.mul_sum, hSuccSplit, hCastSplit] at hSumStep
    have hZeroEq : (⟨0, Nat.zero_lt_succ (k + 1)⟩ : Fin (k + 2)) = 0 := rfl
    have hDistr : r * (lam + 1 / lam) = r * lam + r / lam := by ring
    rw [hZeroEq, hDistr]
    linarith

private lemma chiral_mirror_uniform_gap_strong (L5 : ℕ) (r g : ℝ)
    (hr0 : 0 < r) (_hr1 : r < 1) (hgStrong : 1 - r ≤ g ^ 2) (ψBar : Fin (L5 + 1) → ℝ) :
    (1 - r) ^ 2 * slabStateNormSq L5 (0, ψBar) ≤
      slabStateNormSq L5 (chiralSpin7SlabOp L5 r g (0, ψBar)) := by
  have hBound := chiral_mirror_weighted_lower_bound L5 r g 1 hr0 zero_lt_one ψBar
  have hNormZero : slabStateNormSq L5 (0, ψBar) = sliceNormSq L5 ψBar := by
    unfold slabStateNormSq sliceNormSq
    simp
  rw [hNormZero]
  cases L5 with
  | zero =>
    unfold sliceNormSq
    rw [sum_fin_zero_succ] at hBound ⊢
    simp only [↓reduceIte, lt_self_iff_false, and_false, mul_one, div_one] at hBound ⊢
    have hCoeff : (1 - r) ^ 2 ≤ r ^ 2 + g ^ 2 := by nlinarith
    nlinarith [sq_nonneg (ψBar ⟨0, Nat.zero_lt_succ 0⟩)]
  | succ k =>
    simp only [Nat.add_eq_zero_iff, one_ne_zero, and_false, ↓reduceIte, mul_one, div_one] at hBound
    have hMidNonneg :
        0 ≤ ∑ y : Fin (k + 2), if 0 < y.val ∧ y.val < k + 1 then (ψBar y) ^ 2 else 0 :=
      Finset.sum_nonneg fun y _ => by split_ifs <;> positivity
    have hC0 : (1 - r) ^ 2 ≤ r ^ 2 + 1 - r := by nlinarith
    have hCMid : (1 - r) ^ 2 = r ^ 2 + 1 - r * (1 + 1) := by ring
    have hCL : (1 - r) ^ 2 ≤ g ^ 2 + r ^ 2 - r := by nlinarith
    rw [sliceNormSq_split_endpoints k ψBar]
    nlinarith [sq_nonneg (ψBar ⟨0, Nat.zero_lt_succ (k + 1)⟩),
      sq_nonneg (ψBar ⟨k + 1, Nat.lt_succ_self (k + 1)⟩)]

private lemma chiral_mirror_uniform_gap_all_positive (r g : ℝ)
    (hr0 : 0 < r) (hr1 : r < 1) (hg : 0 < g) :
    ∃ cGap : ℝ, 0 < cGap ∧
      ∀ (L5 : ℕ) (ψBar : Fin (L5 + 1) → ℝ),
        cGap * slabStateNormSq L5 (0, ψBar) ≤
          slabStateNormSq L5 (chiralSpin7SlabOp L5 r g (0, ψBar)) := by
  by_cases hgStrong : 1 - r ≤ g ^ 2
  · refine ⟨(1 - r) ^ 2, by nlinarith, fun L5 ψBar =>
      chiral_mirror_uniform_gap_strong L5 r g hr0 hr1 hgStrong ψBar⟩
  · have hgLt : g ^ 2 < 1 - r := lt_of_not_ge hgStrong
    let lam : ℝ := (r / (r ^ 2 + g ^ 2) + 1 / r) / 2
    have hDenPos : 0 < r ^ 2 + g ^ 2 := by positivity
    have hLowGtR : r < r / (r ^ 2 + g ^ 2) := by
      rw [lt_div_iff₀ hDenPos]
      nlinarith [sq_pos_of_pos hr0]
    have hLowLtHigh : r / (r ^ 2 + g ^ 2) < 1 / r := by
      rw [div_lt_div_iff₀ hDenPos hr0]
      nlinarith [sq_pos_of_pos hg]
    have hlamGtLow : r / (r ^ 2 + g ^ 2) < lam := by dsimp only [lam]; linarith
    have hlamGtR : r < lam := lt_trans hLowGtR hlamGtLow
    have hlamLtInvR : lam < 1 / r := by dsimp only [lam]; linarith
    have hlamPos : 0 < lam := lt_trans hr0 hlamGtR
    have hrLamLt1 : r * lam < 1 := by
      have := mul_lt_mul_of_pos_left hlamLtInvR hr0
      rwa [mul_one_div_cancel (ne_of_gt hr0)] at this
    have hrDivLamLt1 : r / lam < 1 := (div_lt_one hlamPos).mpr hlamGtR
    have hC0Pos : 0 < r ^ 2 + 1 - r * lam := by nlinarith
    have hCMidPos : 0 < r ^ 2 + 1 - r * (lam + 1 / lam) := by
      have hFact : r ^ 2 + 1 - r * (lam + 1 / lam) = (1 - r * lam) * (1 - r / lam) := by
        field_simp [ne_of_gt hlamPos]
        ring
      rw [hFact]
      nlinarith
    have hCLPos : 0 < g ^ 2 + r ^ 2 - r / lam := by
      have hLt : r / lam < r ^ 2 + g ^ 2 := by
        rw [div_lt_iff₀ hlamPos]
        have := mul_lt_mul_of_pos_right hlamGtLow hDenPos
        rw [div_mul_cancel₀ _ (ne_of_gt hDenPos)] at this
        linarith
      linarith
    have hZeroSlicePos : 0 < r ^ 2 + g ^ 2 := hDenPos
    let cGap : ℝ := min (min (r ^ 2 + 1 - r * lam) (r ^ 2 + 1 - r * (lam + 1 / lam)))
      (min (g ^ 2 + r ^ 2 - r / lam) (r ^ 2 + g ^ 2))
    have hcPos : 0 < cGap := by
      dsimp only [cGap]
      exact lt_min (lt_min hC0Pos hCMidPos) (lt_min hCLPos hZeroSlicePos)
    refine ⟨cGap, hcPos, fun L5 ψBar => ?_⟩
    have hBound := chiral_mirror_weighted_lower_bound L5 r g lam hr0 hlamPos ψBar
    have hNormZero : slabStateNormSq L5 (0, ψBar) = sliceNormSq L5 ψBar := by
      unfold slabStateNormSq sliceNormSq
      simp
    rw [hNormZero]
    have hLe0 : cGap ≤ r ^ 2 + 1 - r * lam :=
      le_trans (min_le_left _ _) (min_le_left _ _)
    have hLeMid : cGap ≤ r ^ 2 + 1 - r * (lam + 1 / lam) :=
      le_trans (min_le_left _ _) (min_le_right _ _)
    have hLeL : cGap ≤ g ^ 2 + r ^ 2 - r / lam :=
      le_trans (min_le_right _ _) (min_le_left _ _)
    have hLeZero : cGap ≤ r ^ 2 + g ^ 2 :=
      le_trans (min_le_right _ _) (min_le_right _ _)
    cases L5 with
    | zero =>
      unfold sliceNormSq
      rw [sum_fin_zero_succ] at hBound ⊢
      simp only [↓reduceIte, lt_self_iff_false, and_false] at hBound ⊢
      nlinarith [sq_nonneg (ψBar ⟨0, Nat.zero_lt_succ 0⟩)]
    | succ k =>
      simp only [Nat.add_eq_zero_iff, one_ne_zero, and_false, ↓reduceIte] at hBound
      have hMidNonneg :
          0 ≤ ∑ y : Fin (k + 2), if 0 < y.val ∧ y.val < k + 1 then (ψBar y) ^ 2 else 0 :=
        Finset.sum_nonneg fun y _ => by split_ifs <;> positivity
      rw [sliceNormSq_split_endpoints k ψBar]
      nlinarith [sq_nonneg (ψBar ⟨0, Nat.zero_lt_succ (k + 1)⟩),
        sq_nonneg (ψBar ⟨k + 1, Nat.lt_succ_self (k + 1)⟩)]

/-- Exact codimension-1 (`ψ(0) = 0`) decoupling inequality on the full mixed slab space:
    telescoping `∑_{y < L₅} (D_L ψ y)²` yields `(1 - r)² ‖ψ‖² + r (1 - r) ψ(L₅)²`, and the
    exact algebraic identity `r (1 - r) ψ(L₅)² + (r ψ(L₅) + g ψ̄(L₅))² = r (ψ(L₅) + g ψ̄(L₅))² +
    g² (1 - r) ψ̄(L₅)²` reduces the remaining mirror block to `g_eff = g √(1 - r)`. -/
private lemma chiral_codim1_decoupling_lower_bound (L5 : ℕ) (r g : ℝ)
    (hr0 : 0 < r) (hr1 : r < 1)
    (ψ ψBar : Fin (L5 + 1) → ℝ) (hPsi0 : ψ ⟨0, Nat.zero_lt_succ L5⟩ = 0) :
    (1 - r) ^ 2 * sliceNormSq L5 ψ +
      slabStateNormSq L5 (chiralSpin7SlabOp L5 r (g * Real.sqrt (1 - r)) (0, ψBar)) ≤
      slabStateNormSq L5 (chiralSpin7SlabOp L5 r g (ψ, ψBar)) := by
  set gEff : ℝ := g * Real.sqrt (1 - r)
  have h1mrPos : 0 < 1 - r := by linarith
  have hgEffSq : gEff ^ 2 = g ^ 2 * (1 - r) := by
    dsimp only [gEff]
    rw [mul_pow, Real.sq_sqrt (le_of_lt h1mrPos)]
  have hZeroOp :
      slabStateNormSq L5 (chiralSpin7SlabOp L5 r gEff (0, ψBar)) =
        sliceNormSq L5 (shamirSlabLeftTranspose L5 r ψBar) +
          g ^ 2 * (1 - r) * (ψBar ⟨L5, Nat.lt_succ_self L5⟩) ^ 2 := by
    unfold slabStateNormSq sliceNormSq chiralSpin7SlabOp shamirSlabLeft mirrorWallProj
    dsimp only
    have hLeftEq :
        (∑ y : Fin (L5 + 1), (-shamirSlabLeftTranspose L5 r ψBar y) ^ 2) =
          ∑ y : Fin (L5 + 1), (shamirSlabLeftTranspose L5 r ψBar y) ^ 2 :=
      Finset.sum_congr rfl fun y _ => by ring
    have hRightEq :
        (∑ y : Fin (L5 + 1), ((if y.val < L5 then r * 0 - 0 else r * 0) +
          gEff * (if y.val = L5 then ψBar y else 0)) ^ 2) =
        g ^ 2 * (1 - r) * (ψBar ⟨L5, Nat.lt_succ_self L5⟩) ^ 2 := by
      rw [Finset.sum_eq_single ⟨L5, Nat.lt_succ_self L5⟩]
      · simp only [lt_self_iff_false, ↓reduceIte, mul_zero, zero_add, mul_pow, hgEffSq]
      · intro y _ hyNe
        have hValNe : y.val ≠ L5 := fun h => hyNe (Fin.ext h)
        simp [hValNe]
      · intro hL; exact (hL (Finset.mem_univ _)).elim
    change (∑ y : Fin (L5 + 1), (-shamirSlabLeftTranspose L5 r ψBar y) ^ 2) +
        (∑ y : Fin (L5 + 1), ((if y.val < L5 then r * 0 - 0 else r * 0) +
          gEff * (if y.val = L5 then ψBar y else 0)) ^ 2) = _
    rw [hLeftEq, hRightEq]
  rw [hZeroOp]
  cases L5 with
  | zero =>
    unfold slabStateNormSq sliceNormSq chiralSpin7SlabOp shamirSlabLeft shamirSlabLeftTranspose
      mirrorWallProj
    dsimp only
    rw [sum_fin_zero_succ, sum_fin_zero_succ, sum_fin_zero_succ, sum_fin_zero_succ, hPsi0]
    simp only [lt_self_iff_false, ↓reduceDIte, ↓reduceIte, mul_zero, zero_add, neg_sq, zero_pow
      (by norm_num : 2 ≠ 0), mul_pow]
    have hNonneg : 0 ≤ r * (g * ψBar ⟨0, Nat.zero_lt_succ 0⟩) ^ 2 :=
      mul_nonneg (le_of_lt hr0) (sq_nonneg _)
    nlinarith
  | succ k =>
    have hTopEq :
        sliceNormSq (k + 1) (chiralSpin7SlabOp (k + 1) r g (ψ, ψBar)).1 =
          sliceNormSq (k + 1) (shamirSlabLeftTranspose (k + 1) r ψBar) := by
      unfold sliceNormSq chiralSpin7SlabOp
      exact Finset.sum_congr rfl fun y _ => by ring
    have hBotSplit :
        sliceNormSq (k + 1) (chiralSpin7SlabOp (k + 1) r g (ψ, ψBar)).2 =
          (∑ j : Fin (k + 1), (r * ψ j.castSucc - ψ j.succ) ^ 2) +
            (r * ψ ⟨k + 1, Nat.lt_succ_self (k + 1)⟩ +
              g * ψBar ⟨k + 1, Nat.lt_succ_self (k + 1)⟩) ^ 2 := by
      unfold sliceNormSq chiralSpin7SlabOp shamirSlabLeft mirrorWallProj
      dsimp only
      rw [Fin.sum_univ_castSucc]
      refine congrArg₂ (· + ·) (Finset.sum_congr rfl fun j _ => ?_) ?_
      · have hjLt : j.castSucc.val < k + 1 := j.isLt
        have hjNe : j.castSucc.val ≠ k + 1 := ne_of_lt hjLt
        have hNext : (⟨j.castSucc.val + 1, by omega⟩ : Fin (k + 2)) = j.succ := by
          apply Fin.ext; rfl
        simp only [hjLt, ↓reduceDIte, hjNe, ↓reduceIte, mul_zero, add_zero, hNext]
      · have hLastEq : (Fin.last (k + 1) : Fin (k + 2)) = ⟨k + 1, Nat.lt_succ_self (k + 1)⟩ := rfl
        have hNotLt : ¬ (k + 1) < k + 1 := lt_irrefl _
        simp only [hLastEq, hNotLt, ↓reduceDIte, ↓reduceIte]
    have hStepBound : ∀ j : Fin (k + 1),
        (1 - r) * (ψ j.succ) ^ 2 - r * (1 - r) * (ψ j.castSucc) ^ 2 ≤
          (r * ψ j.castSucc - ψ j.succ) ^ 2 := by
      intro j
      have hDiff :
          (r * ψ j.castSucc - ψ j.succ) ^ 2 -
            ((1 - r) * (ψ j.succ) ^ 2 - r * (1 - r) * (ψ j.castSucc) ^ 2) =
          r * (ψ j.succ - ψ j.castSucc) ^ 2 := by ring
      have hNonneg : 0 ≤ r * (ψ j.succ - ψ j.castSucc) ^ 2 :=
        mul_nonneg (le_of_lt hr0) (sq_nonneg _)
      linarith
    have hBulkSum :
        (1 - r) ^ 2 * sliceNormSq (k + 1) ψ +
          r * (1 - r) * (ψ ⟨k + 1, Nat.lt_succ_self (k + 1)⟩) ^ 2 ≤
        ∑ j : Fin (k + 1), (r * ψ j.castSucc - ψ j.succ) ^ 2 := by
      have hSum := Finset.sum_le_sum (s := Finset.univ) fun j _ => hStepBound j
      rw [Finset.sum_sub_distrib, ← Finset.mul_sum, ← Finset.mul_sum] at hSum
      have hSuccSum : (∑ j : Fin (k + 1), (ψ j.succ) ^ 2) = sliceNormSq (k + 1) ψ := by
        have hExp : sliceNormSq (k + 1) ψ = (ψ 0) ^ 2 + ∑ j : Fin (k + 1), (ψ j.succ) ^ 2 := by
          unfold sliceNormSq
          exact Fin.sum_univ_succ (fun y : Fin (k + 2) => (ψ y) ^ 2)
        have hZeroEq : (0 : Fin (k + 2)) = ⟨0, Nat.zero_lt_succ (k + 1)⟩ := rfl
        rw [hZeroEq, hPsi0] at hExp
        linarith
      have hCastSum :
          (∑ j : Fin (k + 1), (ψ j.castSucc) ^ 2) =
            sliceNormSq (k + 1) ψ - (ψ ⟨k + 1, Nat.lt_succ_self (k + 1)⟩) ^ 2 := by
        have hExp : sliceNormSq (k + 1) ψ =
            (∑ j : Fin (k + 1), (ψ j.castSucc) ^ 2) + (ψ (Fin.last (k + 1))) ^ 2 := by
          unfold sliceNormSq
          exact Fin.sum_univ_castSucc (fun y : Fin (k + 2) => (ψ y) ^ 2)
        have hLastEq : (Fin.last (k + 1) : Fin (k + 2)) = ⟨k + 1, Nat.lt_succ_self (k + 1)⟩ := rfl
        rw [hLastEq] at hExp
        linarith
      rw [hSuccSum, hCastSum] at hSum
      linarith
    have hBoundaryId :
        r * (1 - r) * (ψ ⟨k + 1, Nat.lt_succ_self (k + 1)⟩) ^ 2 +
          (r * ψ ⟨k + 1, Nat.lt_succ_self (k + 1)⟩ +
            g * ψBar ⟨k + 1, Nat.lt_succ_self (k + 1)⟩) ^ 2 =
        r * (ψ ⟨k + 1, Nat.lt_succ_self (k + 1)⟩ +
          g * ψBar ⟨k + 1, Nat.lt_succ_self (k + 1)⟩) ^ 2 +
          g ^ 2 * (1 - r) * (ψBar ⟨k + 1, Nat.lt_succ_self (k + 1)⟩) ^ 2 := by
      ring
    have hBoundarySqNonneg :
        0 ≤ r * (ψ ⟨k + 1, Nat.lt_succ_self (k + 1)⟩ +
          g * ψBar ⟨k + 1, Nat.lt_succ_self (k + 1)⟩) ^ 2 :=
      mul_nonneg (le_of_lt hr0) (sq_nonneg _)
    unfold slabStateNormSq
    rw [hTopEq, hBotSplit]
    linarith

/-- Full-space codimension-1 (`ψ(0) = 0`) uniform bulk gap `(1 - r)²` for ALL mixed states
    `(ψ, ψ̄)`, ALL slab depths `L₅ : ℕ`, and ALL strong `Spin(7)` couplings `g ≥ 1`. -/
private lemma chiral_codim1_uniform_gap_strong (L5 : ℕ) (r g : ℝ)
    (hr0 : 0 < r) (hr1 : r < 1) (hg1 : 1 ≤ g)
    (ψ ψBar : Fin (L5 + 1) → ℝ) (hPsi0 : ψ ⟨0, Nat.zero_lt_succ L5⟩ = 0) :
    (1 - r) ^ 2 * slabStateNormSq L5 (ψ, ψBar) ≤
      slabStateNormSq L5 (chiralSpin7SlabOp L5 r g (ψ, ψBar)) := by
  set gEff : ℝ := g * Real.sqrt (1 - r)
  have h1mrPos : 0 < 1 - r := by linarith
  have hgSq : 1 ≤ g ^ 2 := by nlinarith
  have hgEffStrong : 1 - r ≤ gEff ^ 2 := by
    dsimp only [gEff]
    rw [mul_pow, Real.sq_sqrt (le_of_lt h1mrPos)]
    nlinarith [hgSq, h1mrPos]
  have hDec :
      (1 - r) ^ 2 * sliceNormSq L5 ψ +
        slabStateNormSq L5 (chiralSpin7SlabOp L5 r gEff (0, ψBar)) ≤
        slabStateNormSq L5 (chiralSpin7SlabOp L5 r g (ψ, ψBar)) :=
    chiral_codim1_decoupling_lower_bound L5 r g hr0 hr1 ψ ψBar hPsi0
  have hMir := chiral_mirror_uniform_gap_strong L5 r gEff hr0 hr1 hgEffStrong ψBar
  have hNormZero : slabStateNormSq L5 (0, ψBar) = sliceNormSq L5 ψBar := by
    unfold slabStateNormSq sliceNormSq
    simp
  rw [hNormZero] at hMir
  have hInNorm : slabStateNormSq L5 (ψ, ψBar) = sliceNormSq L5 ψ + sliceNormSq L5 ψBar := rfl
  rw [hInNorm]
  linarith

/-- Full-space codimension-1 (`ψ(0) = 0`) uniform positive `L₅`-independent gap for ALL mixed
    states `(ψ, ψ̄)` and EVERY positive `Spin(7)` coupling `g > 0`. -/
private lemma chiral_codim1_uniform_gap_all_positive (r g : ℝ)
    (hr0 : 0 < r) (hr1 : r < 1) (hg : 0 < g) :
    ∃ cGap : ℝ, 0 < cGap ∧
      ∀ (L5 : ℕ) (ψ ψBar : Fin (L5 + 1) → ℝ), ψ ⟨0, Nat.zero_lt_succ L5⟩ = 0 →
        cGap * slabStateNormSq L5 (ψ, ψBar) ≤
          slabStateNormSq L5 (chiralSpin7SlabOp L5 r g (ψ, ψBar)) := by
  set gEff : ℝ := g * Real.sqrt (1 - r)
  have h1mrPos : 0 < 1 - r := by linarith
  have hgEffPos : 0 < gEff := mul_pos hg (Real.sqrt_pos.mpr h1mrPos)
  rcases chiral_mirror_uniform_gap_all_positive r gEff hr0 hr1 hgEffPos with ⟨cBar, hcBarPos, hBar⟩
  refine ⟨min ((1 - r) ^ 2) cBar, lt_min (sq_pos_of_pos h1mrPos) hcBarPos, ?_⟩
  intro L5 ψ ψBar hPsi0
  have hDec :
      (1 - r) ^ 2 * sliceNormSq L5 ψ +
        slabStateNormSq L5 (chiralSpin7SlabOp L5 r gEff (0, ψBar)) ≤
        slabStateNormSq L5 (chiralSpin7SlabOp L5 r g (ψ, ψBar)) :=
    chiral_codim1_decoupling_lower_bound L5 r g hr0 hr1 ψ ψBar hPsi0
  have hMir := hBar L5 ψBar
  have hNormZero : slabStateNormSq L5 (0, ψBar) = sliceNormSq L5 ψBar := by
    unfold slabStateNormSq sliceNormSq
    simp
  rw [hNormZero] at hMir
  have hPsiNonneg : 0 ≤ sliceNormSq L5 ψ := Finset.sum_nonneg fun _ _ => sq_nonneg _
  have hBarNonneg : 0 ≤ sliceNormSq L5 ψBar := Finset.sum_nonneg fun _ _ => sq_nonneg _
  have hLe1 : min ((1 - r) ^ 2) cBar ≤ (1 - r) ^ 2 := min_le_left _ _
  have hLe2 : min ((1 - r) ^ 2) cBar ≤ cBar := min_le_right _ _
  have hInNorm : slabStateNormSq L5 (ψ, ψBar) = sliceNormSq L5 ψ + sliceNormSq L5 ψBar := rfl
  rw [hInNorm]
  nlinarith

/-- Whole-slice Golterman-Shamir-Pletcher mirror resurgence theorem: coupling BOTH `ψ` and `ψ̄` at
    `y = L₅` decouples slice `y = L₅` and resurrects a light mirror mode `vGSP` inside the exact
    same codimension-1 hyperplane `vGSP.1(0) = 0` whose Rayleigh quotient collapses to
    `r^{2 L₅} + (1 + r²) / g² → 0` as `g, L₅ → ∞`. -/
private lemma whole_slice_gsp_mirror_resurgence (L5 : ℕ) (hL5 : 1 ≤ L5) (r g : ℝ)
    (hg : 0 < g) :
    let vGSP : (Fin (L5 + 1) → ℝ) × (Fin (L5 + 1) → ℝ) :=
      (fun y => if y.val = L5 then -(1 / g) else 0,
       fun y => if y.val = L5 then 0 else r ^ (L5 - 1 - y.val))
    vGSP.1 ⟨0, Nat.zero_lt_succ L5⟩ = 0 ∧
    slabStateNormSq L5 (wholeSliceGSPSlabOp L5 r g vGSP) =
      r ^ (2 * L5) + (1 + r ^ 2) / g ^ 2 ∧
    1 ≤ slabStateNormSq L5 vGSP ∧
    slabStateNormSq L5 (wholeSliceGSPSlabOp L5 r g vGSP) / slabStateNormSq L5 vGSP ≤
      r ^ (2 * L5) + (1 + r ^ 2) / g ^ 2 := by
  set vGSP : (Fin (L5 + 1) → ℝ) × (Fin (L5 + 1) → ℝ) :=
    (fun y => if y.val = L5 then -(1 / g) else 0,
     fun y => if y.val = L5 then 0 else r ^ (L5 - 1 - y.val))
  have hV0 : vGSP.1 ⟨0, Nat.zero_lt_succ L5⟩ = 0 := by
    have h0NeL : (0 : ℕ) ≠ L5 := by omega
    simp [vGSP, h0NeL]
  have hgNe : g ≠ 0 := ne_of_gt hg
  have hTop : ∀ y : Fin (L5 + 1),
      (wholeSliceGSPSlabOp L5 r g vGSP).1 y = if y.val = 0 then -(r ^ L5) else 0 := by
    intro y
    unfold wholeSliceGSPSlabOp mirrorWallProj shamirSlabLeftTranspose
    dsimp only [vGSP]
    by_cases hyL : y.val = L5
    · have hLPos : 0 < L5 := by omega
      have hLNe0 : L5 ≠ 0 := by omega
      have hPrevNeL : L5 - 1 ≠ L5 := by omega
      have hExp0 : L5 - 1 - (L5 - 1) = 0 := by omega
      simp only [hyL, ↓reduceIte, hLPos, ↓reduceDIte, hPrevNeL, hExp0, pow_zero, mul_zero,
        zero_sub, sub_neg_eq_add, hLNe0]
      field_simp [hgNe]
      ring
    · by_cases hyPos : 0 < y.val
      · have hyNe0 : y.val ≠ 0 := by omega
        have hPrevNeL : y.val - 1 ≠ L5 := by omega
        have hExp : L5 - 1 - (y.val - 1) = (L5 - 1 - y.val) + 1 := by omega
        simp only [hyL, ↓reduceIte, hyPos, ↓reduceDIte, hPrevNeL, hyNe0, mul_zero, zero_sub]
        rw [hExp, pow_succ]
        ring
      · have hyEq0 : y.val = 0 := by omega
        have hZeroNeL : (0 : ℕ) ≠ L5 := by omega
        have hNotPos0 : ¬ (0 : ℕ) < 0 := lt_irrefl 0
        have hExp : L5 - 1 - 0 + 1 = L5 := by omega
        simp only [hyEq0, hZeroNeL, ↓reduceIte, hNotPos0, ↓reduceDIte, mul_zero, zero_sub]
        have hPow : r * r ^ (L5 - 1 - 0) = r ^ L5 := by
          rw [← pow_succ', hExp]
        rw [hPow]
  have hBot : ∀ y : Fin (L5 + 1),
      (wholeSliceGSPSlabOp L5 r g vGSP).2 y =
        if y.val = L5 then -(r / g)
        else if y.val = L5 - 1 then 1 / g
        else 0 := by
    intro y
    unfold wholeSliceGSPSlabOp shamirSlabLeft mirrorWallProj
    dsimp only [vGSP]
    by_cases hyL : y.val = L5
    · have hLNotLt : ¬ L5 < L5 := lt_irrefl L5
      simp only [hyL, ↓reduceIte, hLNotLt, ↓reduceDIte, mul_zero, add_zero]
      ring
    · have hyLt : y.val < L5 := by omega
      by_cases hyPrev : y.val = L5 - 1
      · have hPrevNeL : L5 - 1 ≠ L5 := by omega
        have hPrevLt : L5 - 1 < L5 := by omega
        have hPrevNext : L5 - 1 + 1 = L5 := by omega
        simp only [hyPrev, hPrevNeL, ↓reduceIte, hPrevLt, ↓reduceDIte, hPrevNext, mul_zero,
          zero_sub, neg_neg, add_zero]
      · have hNextNeL : y.val + 1 ≠ L5 := by omega
        simp only [hyL, ↓reduceIte, hyLt, ↓reduceDIte, hyPrev, hNextNeL, mul_zero, sub_self,
          add_zero]
  have hOutTop : sliceNormSq L5 (wholeSliceGSPSlabOp L5 r g vGSP).1 = r ^ (2 * L5) := by
    unfold sliceNormSq
    simp_rw [hTop]
    rw [Finset.sum_eq_single ⟨0, Nat.zero_lt_succ L5⟩]
    · simp only [↓reduceIte, neg_sq, ← pow_mul]
      congr 1; omega
    · intro y _ hyNe
      have hValNe : y.val ≠ 0 := fun h => hyNe (Fin.ext h)
      simp [hValNe]
    · intro h0; exact (h0 (Finset.mem_univ _)).elim
  have hOutBot : sliceNormSq L5 (wholeSliceGSPSlabOp L5 r g vGSP).2 = (1 + r ^ 2) / g ^ 2 := by
    unfold sliceNormSq
    simp_rw [hBot]
    let yL : Fin (L5 + 1) := ⟨L5, Nat.lt_succ_self L5⟩
    let yP : Fin (L5 + 1) := ⟨L5 - 1, by omega⟩
    have hNe : yP ≠ yL := by
      intro h
      have hVal : yP.val = yL.val := congrArg Fin.val h
      dsimp only [yP, yL] at hVal
      omega
    have hPair :
        (∑ y : Fin (L5 + 1),
          (if y.val = L5 then -(r / g) else if y.val = L5 - 1 then 1 / g else 0) ^ 2) =
        (-(r / g)) ^ 2 + (1 / g) ^ 2 := by
      have hSub : ({yL, yP} : Finset (Fin (L5 + 1))) ⊆ Finset.univ := Finset.subset_univ _
      rw [← Finset.sum_subset hSub]
      · rw [Finset.sum_pair hNe.symm]
        have hPNeL : yP.val ≠ L5 := by dsimp only [yP]; omega
        simp only [yL, yP, ↓reduceIte, hPNeL]
      · intro y _ hyNot
        simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at hyNot
        have h1 : y.val ≠ L5 := fun h => hyNot.1 (Fin.ext h)
        have h2 : y.val ≠ L5 - 1 := fun h => hyNot.2 (Fin.ext h)
        simp [h1, h2]
    rw [hPair]
    field_simp [hgNe]
    ring
  have hOutNorm :
      slabStateNormSq L5 (wholeSliceGSPSlabOp L5 r g vGSP) =
        r ^ (2 * L5) + (1 + r ^ 2) / g ^ 2 := by
    unfold slabStateNormSq
    rw [hOutTop, hOutBot]
  have hInNormGe1 : 1 ≤ slabStateNormSq L5 vGSP := by
    unfold slabStateNormSq sliceNormSq
    have hNonneg1 : 0 ≤ ∑ y : Fin (L5 + 1), (vGSP.1 y) ^ 2 :=
      Finset.sum_nonneg fun _ _ => sq_nonneg _
    have hTermP : (1 : ℝ) ≤ ∑ y : Fin (L5 + 1), (vGSP.2 y) ^ 2 := by
      let yP : Fin (L5 + 1) := ⟨L5 - 1, by omega⟩
      have hLe := Finset.single_le_sum (f := fun y : Fin (L5 + 1) => (vGSP.2 y) ^ 2)
        (fun _ _ => sq_nonneg _) (Finset.mem_univ yP)
      have hPNeL : yP.val ≠ L5 := by dsimp only [yP]; omega
      have hExp : L5 - 1 - yP.val = 0 := by dsimp only [yP]; omega
      simpa [vGSP, hPNeL, hExp] using hLe
    linarith
  have hRayleigh :
      slabStateNormSq L5 (wholeSliceGSPSlabOp L5 r g vGSP) / slabStateNormSq L5 vGSP ≤
        r ^ (2 * L5) + (1 + r ^ 2) / g ^ 2 := by
    rw [hOutNorm]
    have hNumNonneg : 0 ≤ r ^ (2 * L5) + (1 + r ^ 2) / g ^ 2 := by
      have hSq : r ^ (2 * L5) = (r ^ L5) ^ 2 := by rw [← pow_mul]; congr 1; omega
      rw [hSq]
      positivity
    exact div_le_self hNumNonneg hInNormGe1
  exact ⟨hV0, hOutNorm, hInNormGe1, hRayleigh⟩

private lemma shamirOverlapResidual_closed_form_and_decay (gap : ℝ) (hGap : 0 < gap) (L5 : ℕ) :
    let lamT := gap / (2 + gap)
    1 - ((1 + lamT) ^ (L5 + 1) - (1 - lamT) ^ (L5 + 1)) /
      ((1 + lamT) ^ (L5 + 1) + (1 - lamT) ^ (L5 + 1)) =
      shamirOverlapResidual gap L5 ∧
    shamirOverlapResidual gap L5 = 2 / ((1 + gap) ^ (L5 + 1) + 1) ∧
    0 < shamirOverlapResidual gap L5 ∧
    shamirOverlapResidual gap L5 < 2 / (1 + gap) ^ (L5 + 1) ∧
    shamirOverlapResidual gap (L5 + 1) < shamirOverlapResidual gap L5 := by
  set lamT : ℝ := gap / (2 + gap)
  have h2pPos : 0 < 2 + gap := by linarith
  have h2p : 2 + gap ≠ 0 := ne_of_gt h2pPos
  have h1mLamT : 1 - lamT = 2 / (2 + gap) := by
    dsimp only [lamT]
    field_simp [h2p]
    ring
  have h1pLamT : 1 + lamT = (2 + 2 * gap) / (2 + gap) := by
    dsimp only [lamT]
    field_simp [h2p]
    ring
  have h1mPos : 0 < 1 - lamT := by rw [h1mLamT]; positivity
  have h1pPos : 0 < 1 + lamT := by rw [h1pLamT]; positivity
  have hRatio : (1 + lamT) / (1 - lamT) = 1 + gap := by
    rw [h1pLamT, h1mLamT]
    field_simp [h2p]
  have hTanhId :
      1 - ((1 + lamT) ^ (L5 + 1) - (1 - lamT) ^ (L5 + 1)) /
        ((1 + lamT) ^ (L5 + 1) + (1 - lamT) ^ (L5 + 1)) =
        shamirOverlapResidual gap L5 := by
    unfold shamirOverlapResidual
    change 1 - ((1 + lamT) ^ (L5 + 1) - (1 - lamT) ^ (L5 + 1)) /
        ((1 + lamT) ^ (L5 + 1) + (1 - lamT) ^ (L5 + 1)) =
      2 / (((1 + lamT) / (1 - lamT)) ^ (L5 + 1) + 1)
    have hDen1 : (1 + lamT) ^ (L5 + 1) + (1 - lamT) ^ (L5 + 1) ≠ 0 := by positivity
    have h1mPowNe : (1 - lamT) ^ (L5 + 1) ≠ 0 := ne_of_gt (pow_pos h1mPos _)
    have hDen2 : ((1 + lamT) / (1 - lamT)) ^ (L5 + 1) + 1 ≠ 0 := by positivity
    rw [div_pow]
    field_simp [hDen1, h1mPowNe, hDen2]
    ring
  have hClosed : shamirOverlapResidual gap L5 = 2 / ((1 + gap) ^ (L5 + 1) + 1) := by
    unfold shamirOverlapResidual
    change 2 / (((1 + lamT) / (1 - lamT)) ^ (L5 + 1) + 1) = _
    rw [hRatio]
  have hClosedNext : shamirOverlapResidual gap (L5 + 1) = 2 / ((1 + gap) ^ (L5 + 2) + 1) := by
    unfold shamirOverlapResidual
    change 2 / (((1 + lamT) / (1 - lamT)) ^ (L5 + 2) + 1) = _
    rw [hRatio]
  have hPowPos : 0 < (1 + gap) ^ (L5 + 1) := by positivity
  have hDenPos : 0 < (1 + gap) ^ (L5 + 1) + 1 := by linarith
  have hPos : 0 < shamirOverlapResidual gap L5 := by
    rw [hClosed]
    exact div_pos (by norm_num) hDenPos
  have hBound : shamirOverlapResidual gap L5 < 2 / (1 + gap) ^ (L5 + 1) := by
    rw [hClosed]
    exact div_lt_div_of_pos_left (by norm_num) hPowPos (by linarith)
  have hStep : shamirOverlapResidual gap (L5 + 1) < shamirOverlapResidual gap L5 := by
    rw [hClosedNext, hClosed]
    refine div_lt_div_of_pos_left (by norm_num) hDenPos ?_
    have hGrow : (1 + gap) ^ (L5 + 1) < (1 + gap) ^ (L5 + 2) := by
      have hStepPow : (1 + gap) ^ (L5 + 2) = (1 + gap) ^ (L5 + 1) * (1 + gap) := by
        rw [show L5 + 2 = (L5 + 1) + 1 by omega, pow_succ]
      nlinarith
    linarith
  exact ⟨hTanhId, hClosed, hPos, hBound, hStep⟩

/-- **Headline Theorem 3:** Explicit `8 × 8` integer skew-symmetric `Cl(0, 7)` gamma matrices
    satisfying exact Clifford anticommutators and `S⁶` Yukawa mass-squared isotropy, full `16 × 16`
    `spin7Majorana16 = ε ⊗ A_ℂ(ϕ)` transpose symmetry, mass-squared isotropy, full `S⁶` `SU(2)_L`
    invariance, and simultaneous `SU(2)_L × U(1)` invariance on `S³ ⊂ S⁶`, exact `(L₅ + 1)`-slice
    chiral orbifold localization and exponential leakage decay, `P_R`-only `Spin(7)` chiral seesaw
    suppression with strict `L₅` decay paired with a genuine codimension-1 (`ψ(0) = 0`) full-space
    mixed mirror mass gap `m_mirror ≥ M₅ = 1 - r` for `g ≥ 1` (and strictly positive uniformly in
    `L₅` for all `g > 0`), exact contrast on the same `ψ(0) = 0` hyperplane against whole-slice
    Golterman-Shamir-Pletcher mirror resurgence (`≤ r^{2 L₅} + (1 + r²) / g²`), and exact finite-`L₅`
    Shamir tanh overlap residual decay `2 / ((1 + Δ)^{L₅ + 1} + 1)`. -/
theorem thm_spin7_cl07_clifford_su2l_u1_invariance_and_chiral_orbifold_mirror_gap :
    ((∀ a : Fin 7, (cl07Gamma a)ᵀ = -cl07Gamma a) ∧
      (∀ a b : Fin 7,
        cl07Gamma a * cl07Gamma b + cl07Gamma b * cl07Gamma a =
          if a = b then (-2 : ℤ) • (1 : Matrix (Fin 8) (Fin 8) ℤ) else 0) ∧
      (∀ ϕ : Fin 7 → ℝ,
        (spin7YukawaReal ϕ)ᵀ = -spin7YukawaReal ϕ ∧
        spin7YukawaReal ϕ * spin7YukawaReal ϕ = -(∑ a : Fin 7, (ϕ a) ^ 2) • 1 ∧
        (spin7YukawaReal ϕ)ᵀ * spin7YukawaReal ϕ = (∑ a : Fin 7, (ϕ a) ^ 2) • 1)) ∧
    ((∀ (U : Matrix (Fin 2) (Fin 2) ℂ) (q0 q1 q2 q3 : ℝ),
        q0 ^ 2 + q1 ^ 2 + q2 ^ 2 + q3 ^ 2 = 1 →
        Uᵀ * su2SingletEpsilon * U = Matrix.det U • su2SingletEpsilon ∧
        (su2MatrixOfQuaternion q0 q1 q2 q3)ᴴ * su2MatrixOfQuaternion q0 q1 q2 q3 = 1 ∧
        Matrix.det (su2MatrixOfQuaternion q0 q1 q2 q3) = 1 ∧
        (su2MatrixOfQuaternion q0 q1 q2 q3)ᵀ * su2SingletEpsilon *
          su2MatrixOfQuaternion q0 q1 q2 q3 = su2SingletEpsilon) ∧
      (∀ a : Fin 7,
        (3 ≤ a.val → u1ChargeMatrixᵀ * cl07Gamma a + cl07Gamma a * u1ChargeMatrix = 0) ∧
        (a.val < 3 → u1ChargeMatrixᵀ * cl07Gamma a + cl07Gamma a * u1ChargeMatrix ≠ 0)) ∧
      (∀ (ϕ : Fin 7 → ℝ), ϕ 0 = 0 ∧ ϕ 1 = 0 ∧ ϕ 2 = 0 → ∀ θ : ℝ,
        (u1PhaseMatrix θ)ᵀ * spin7YukawaComplex ϕ * u1PhaseMatrix θ = spin7YukawaComplex ϕ) ∧
      (∀ ϕ : Fin 7 → ℝ,
        (spin7Majorana16 ϕ)ᵀ = spin7Majorana16 ϕ ∧
        (spin7Majorana16 ϕ)ᴴ * spin7Majorana16 ϕ =
          ((∑ a : Fin 7, (ϕ a) ^ 2 : ℝ) : ℂ) • (1 : Matrix (Fin 2 × Fin 8) (Fin 2 × Fin 8) ℂ) ∧
        (∀ q0 q1 q2 q3 : ℝ, q0 ^ 2 + q1 ^ 2 + q2 ^ 2 + q3 ^ 2 = 1 →
          (su2U1Gauge16 q0 q1 q2 q3 0)ᵀ * spin7Majorana16 ϕ * su2U1Gauge16 q0 q1 q2 q3 0 =
            spin7Majorana16 ϕ) ∧
        ((ϕ 0 = 0 ∧ ϕ 1 = 0 ∧ ϕ 2 = 0) →
          ∀ q0 q1 q2 q3 θ : ℝ, q0 ^ 2 + q1 ^ 2 + q2 ^ 2 + q3 ^ 2 = 1 →
            (su2U1Gauge16 q0 q1 q2 q3 θ)ᵀ * spin7Majorana16 ϕ * su2U1Gauge16 q0 q1 q2 q3 θ =
              spin7Majorana16 ϕ))) ∧
    (∀ (L5 : ℕ) (r : ℝ), 0 < r → r < 1 →
      0 < sliceNormSq L5 (chiralWallProfile L5 r) ∧
      chiralWallWeight L5 r = (1 - r ^ 2) / (1 - r ^ (2 * (L5 + 1))) ∧
      1 - r ^ 2 < chiralWallWeight L5 r ∧
      mirrorWallLeakage L5 r = r ^ (2 * L5) * (1 - r ^ 2) / (1 - r ^ (2 * (L5 + 1))) ∧
      mirrorWallLeakage L5 r ≤ r ^ (2 * L5) ∧
      (∀ k : ℕ, mirrorWallLeakage (L5 + k) r ≤ r ^ (2 * k) * mirrorWallLeakage L5 r)) ∧
    ((∀ (L5 : ℕ) (r g : ℝ), 0 < r → r < 1 → 0 < g →
        let vChiral : (Fin (L5 + 1) → ℝ) × (Fin (L5 + 1) → ℝ) :=
          (chiralWallProfile L5 r, fun y => -(r ^ (L5 + 1) / g) * mirrorWallProfile L5 r y)
        slabStateNormSq L5 (chiralSpin7SlabOp L5 r g vChiral) = r ^ (4 * (L5 + 1)) / g ^ 2 ∧
        1 ≤ slabStateNormSq L5 vChiral ∧
        slabStateNormSq L5 (chiralSpin7SlabOp L5 r g vChiral) / slabStateNormSq L5 vChiral ≤
          r ^ (4 * (L5 + 1)) / g ^ 2 ∧
        r ^ (4 * (L5 + 2)) / g ^ 2 < r ^ (4 * (L5 + 1)) / g ^ 2) ∧
      (∀ (L5 : ℕ) (r g : ℝ), 0 < r → r < 1 → 1 ≤ g →
        ∀ (ψ ψBar : Fin (L5 + 1) → ℝ), ψ ⟨0, Nat.zero_lt_succ L5⟩ = 0 →
          (1 - r) ^ 2 * slabStateNormSq L5 (ψ, ψBar) ≤
            slabStateNormSq L5 (chiralSpin7SlabOp L5 r g (ψ, ψBar))) ∧
      (∀ (r g : ℝ), 0 < r → r < 1 → 0 < g →
        ∃ cGap : ℝ, 0 < cGap ∧
          ∀ (L5 : ℕ) (ψ ψBar : Fin (L5 + 1) → ℝ), ψ ⟨0, Nat.zero_lt_succ L5⟩ = 0 →
            cGap * slabStateNormSq L5 (ψ, ψBar) ≤
              slabStateNormSq L5 (chiralSpin7SlabOp L5 r g (ψ, ψBar))) ∧
      (∀ (L5 : ℕ), 1 ≤ L5 → ∀ (r g : ℝ), 0 < g →
        let vGSP : (Fin (L5 + 1) → ℝ) × (Fin (L5 + 1) → ℝ) :=
          (fun y => if y.val = L5 then -(1 / g) else 0,
           fun y => if y.val = L5 then 0 else r ^ (L5 - 1 - y.val))
        vGSP.1 ⟨0, Nat.zero_lt_succ L5⟩ = 0 ∧
        slabStateNormSq L5 (wholeSliceGSPSlabOp L5 r g vGSP) =
          r ^ (2 * L5) + (1 + r ^ 2) / g ^ 2 ∧
        1 ≤ slabStateNormSq L5 vGSP ∧
        slabStateNormSq L5 (wholeSliceGSPSlabOp L5 r g vGSP) / slabStateNormSq L5 vGSP ≤
          r ^ (2 * L5) + (1 + r ^ 2) / g ^ 2) ∧
      ((1 / 4 : ℝ) ^ (2 * 6) + (1 + (1 / 4 : ℝ) ^ 2) / (2 : ℝ) ^ 2 < (1 - 1 / 4 : ℝ) ^ 2)) ∧
    (∀ (gap : ℝ), 0 < gap → ∀ L5 : ℕ,
      let lamT := gap / (2 + gap)
      1 - ((1 + lamT) ^ (L5 + 1) - (1 - lamT) ^ (L5 + 1)) /
        ((1 + lamT) ^ (L5 + 1) + (1 - lamT) ^ (L5 + 1)) =
        shamirOverlapResidual gap L5 ∧
      shamirOverlapResidual gap L5 = 2 / ((1 + gap) ^ (L5 + 1) + 1) ∧
      0 < shamirOverlapResidual gap L5 ∧
      shamirOverlapResidual gap L5 < 2 / (1 + gap) ^ (L5 + 1) ∧
      shamirOverlapResidual gap (L5 + 1) < shamirOverlapResidual gap L5) := by
  refine ⟨⟨cl07Gamma_skew, cl07Gamma_clifford, spin7YukawaReal_skew_and_isotropy⟩,
    ⟨fun U q0 q1 q2 q3 hU => su2_singlet_and_quaternion_invariance U q0 q1 q2 q3 hU,
      cl07Gamma_u1_neutral,
      fun ϕ hS3 θ => spin7YukawaComplex_u1_invariant_s3 ϕ hS3 θ,
      spin7Majorana16_symmetry_isotropy_and_gauge_invariance⟩,
    fun L5 r hr0 hr1 => chiral_wall_localization_and_leakage L5 r hr0 hr1,
    ⟨fun L5 r g hr0 hr1 hg => chiral_seesaw_rayleigh_bound L5 r g hr0 hr1 hg,
      fun L5 r g hr0 hr1 hg1 ψ ψBar hPsi0 =>
        chiral_codim1_uniform_gap_strong L5 r g hr0 hr1 hg1 ψ ψBar hPsi0,
      fun r g hr0 hr1 hg => chiral_codim1_uniform_gap_all_positive r g hr0 hr1 hg,
      fun L5 hL5 r g hg => whole_slice_gsp_mirror_resurgence L5 hL5 r g hg,
      by norm_num⟩,
    fun gap hGap L5 => shamirOverlapResidual_closed_form_and_decay gap hGap L5⟩

end FiveDQ3QuotientCurvedHodgeStarAndGaugedChiralOrbifold
end Vibe

end
end
