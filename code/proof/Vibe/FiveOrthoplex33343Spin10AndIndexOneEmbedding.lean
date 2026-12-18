module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Arcosh
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.GroupTheory.Perm.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit
public import Vibe.SpectralActionNoGoAndDualCuspModularFlavor
public import Vibe.WarpedSpectralActionBipartitePolarAndSeesawFlavor

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Five-Orthoplex `{3, 3, 3, 4, 3}` Honeycomb, `Spin(10)` / `Cl(10)` on `32` Facets, Global `[3, 4, 3, 4]` Embedding, and Canonical `S₃` 3-Coloring

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing the exact
`GL(6, ℤ)` Coxeter representation of `[3, 3, 3, 4, 3]` (signature `(5, 1)`, `det G_v = -4`,
exact integer reflection laws, non-degeneracy order bounds, adjacent-cell golden-ratio warp
`e^{d_cell} = φ² = (3 + √5) / 2`, and arithmetic scale brackets evaluated at discrete benchmark
depths `ΔD = 5`, `ΔD = 16`, and `D_Λ = 146`), the exact global `[3, 4, 3, 4] ⊂ [3, 3, 3, 4, 3]`
embedding on `ℍ⁴ = v₀^⊥ ∩ ℍ⁵` with reflection laws, order bounds, and `2 ∣ r₁` / `4 ∣ r₁` parity
bounds, the exact `W(B₅)`-equivariant `32`-facet `Cl(10)` spinor algebra and `sin² θ_W = 3 / 8`
on ONE 5-orthoplex cell, and the canonical global `S₃` 3-coloring `φ : Γ_{33343} ↠ S₃` with
explicit 3-cell ridge triad, 24-cell `8 + 8 + 8` `W(F₄)` edge-figure orbit, arbitrary-word
chirality-to-color locking, `W(D₅)`-commuting / `s₄`-anticommuting chiral operators, and
unprojected `32`-port Grover bulk leakage.

Does not prove: (1) Vinberg maximality `W_⊥(v₀) = Stab_Γ(v₀)` at index `1` across all infinitely
many group elements (proves the explicit `[3, 4, 3, 4]` embedding and `2 ∣ r₁` / `4 ∣ r₁` parity
bounds; 4,000-root BFS is in the companion TS lab) or faithfulness of the `GL(6, ℤ)` geometric
representation (`φ : Γ_{33343} ↠ S₃` is proved on the abstract Coxeter presentation via all 15
braid relations; faithfulness is standard Tits theory); (2) the warped-brane scale-separation
ansatz (`Λ_UV = φ^{10} M_GUT` in flat-4D `spectralPlanckMass` with unchanged `α_GUT⁻¹ = 45.13`,
`f₂ / f₀ = 1`, zero bulk/KK gauge running) or dynamical selection of discrete benchmark depths
`ΔD = 5`, `ΔD = 16`, `D_Λ = 146`; (3) IR chiral localization turning `3` cell-color tastes
(`3 × 32 = 96`) into `3` chiral `16_L` generations without mirror doubling; (4) a 5D warped-bulk
Seeley-DeWitt heat kernel, brane projection suppressing isotropic 5D Grover bulk leakage, or
Euclidean `𝔼⁴` to Lorentzian `ℝ^{3,1}` Wick continuation.

Headline theorems:
1. `Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding.thm_fose_integer_gl6z_33343_golden_warp_and_index_one_3434_embedding`:
   Exact `GL(6, ℤ)` Coxeter representation of `[3, 3, 3, 4, 3]` (`det G_v = -4`, diagonalizing
   congruence proving Lorentzian signature `(5, 1)`, exact integer reflection laws, all `15`
   Coxeter braid relations with non-degeneracy order lower bounds, base cell `c₀`, ideal cusp
   `v_cusp`, adjacent cell `c₁ = c₀ + n₀` with `c₁ᵀ G_v c₁ = -4`, `cosh(d_cell) = 3 / 2`, and
   `exp(arcosh(3 / 2)) = φ²`), arithmetic scale brackets for the geometric single-step warp
   `e^{d_cell} = φ²` evaluated at discrete benchmark depths `ΔD = 5` (`< 1.16×` `G_N` mismatch
   under the unproved warped-brane ansatz), `ΔD = 16` (Pati-Salam IR brane in
   `(10^{11}, 3 × 10^{11}) GeV`), and `D_Λ = 146` (`φ^{292} ∈ (10^{61}, 1.1 × 10^{61})`, within
   `5%` of `1.028 × 10^{61}`), and exact global `[3, 4, 3, 4] ⊂ [3, 3, 3, 4, 3]` embedding on
   `v₀^⊥` matching `gramV` entry-for-entry with `det = -1`, exact reflection laws, order lower
   bounds, embedded 24-cell `c₂₄`, and exact `2 ∣ r₁` / `4 ∣ r₁` arithmetic parity bounds.
2. `Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding.thm_fose_five_orthoplex_32_facets_spin10_cl10_and_sin2_theta_w`:
   Exact `W(B₅)`-equivariant bijection between the `32` `GL(6, ℤ)` facet normals of `c₀` and
   `{±1}⁵` spinor weights obeying `n_aᵀ G_v n_b = ε_a · ε_b - 1` on all `1,024` pairs, exact
   bipartite `Q₅` facet-ridge graph (degree `5`, `80` ridges, `16_L ⊔ 16_R`), `10_v` vertices and
   `40` `D₅` root edges (`40 + 5 = 45`), explicit `32 × 32` Hermitian `Cl(10)` matrices with
   exact chirality `Γ_χ = (-i)⁵ ∏ Γ_A`, exact SM gauge anomaly cancellation
   (`Tr Y = Tr Y³ = Tr(T_{3L}² Y) = Tr(T_{3C}² Y) = 0`), and `sin² θ_W = 3 / 8` on `16_L`.
3. `Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding.thm_fose_global_s3_three_coloring_m96_and_chiral_parity_scope`:
   Canonical global surjective Coxeter homomorphism `φ : Γ_{33343} ↠ S₃` (all `15` relations,
   surjectivity of both `Γ_{33343}` and embedded `[3, 4, 3, 4]`, `W(D₅) ↦ {1}`, `W(B₅)` fixing
   Color `0`, universal proper 3-coloring across all adjacent cells of the infinite honeycomb,
   arbitrary-word chirality-to-color locking `16_L → Color 1` and `16_R → Color 2`, explicit
   3-cell tetrahedral-ridge triad with `3 × 32 = 96` facet ports, and explicit 24-cell `W(F₄)`
   edge-figure orbit around `c₂₄` partitioned `8 + 8 + 8` by color), exact `32`-port `W(D₅)`-chiral
   unitarity, reversibility, `W(D₅)` generator commutation (`s₀..s₃` and `s₄ s₃ s₄`), and
   odd-reflection parity conjugation `P_odd U_chiral(m) P_oddᴴ = U_chiral(-m)` instantiated on
   `s₄`, plus the exact `100%` in-plane-to-bulk leakage witness for the unprojected `32`-port
   Grover coin on `v₀^⊥`.
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace FiveOrthoplex33343Spin10AndIndexOneEmbedding

open scoped BigOperators Matrix ComplexConjugate
open Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit (gramV)
open Vibe.SpectralActionNoGoAndDualCuspModularFlavor
  (spectralPlanckMass spectralPlanckMassSq observedPlanckMassGeV patiSalamGutScaleGeV)
open Vibe.WarpedSpectralActionBipartitePolarAndSeesawFlavor
  (observedHubbleOverPlanckRatio)

/-! ## Section 1: Exact `GL(6, ℤ)` Representation of `[3, 3, 3, 4, 3]`, Native `φ²` Warp, and Global `[3, 4, 3, 4]` Embedding -/

/-- Exact integer signature-`(5, 1)` Gram matrix `G_v = 2 D B D` of `[3, 3, 3, 4, 3]` in the
    rescaled root basis `D = diag(1, 1, 1, 1, √2, √2)` (`det G_v = -4`). -/
def gramV6 : Matrix (Fin 6) (Fin 6) ℤ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 2
    | 0, 1 => -1
    | 1, 0 => -1
    | 1, 1 => 2
    | 1, 2 => -1
    | 2, 1 => -1
    | 2, 2 => 2
    | 2, 3 => -1
    | 3, 2 => -1
    | 3, 3 => 2
    | 3, 4 => -2
    | 4, 3 => -2
    | 4, 4 => 4
    | 4, 5 => -2
    | 5, 4 => -2
    | 5, 5 => 4
    | _, _ => 0

/-- Rational lift `G_v ∈ Matrix (Fin 6) (Fin 6) ℚ` used for exact congruence diagonalization. -/
def gramV6Q : Matrix (Fin 6) (Fin 6) ℚ :=
  gramV6.map (Int.cast : ℤ → ℚ)

/-- Exact integer quadratic pairing `xᵀ G_v y = 2 ⟨x, y⟩_{unit-root}` on `ℤ⁶` (`G_v = 2 D B D`
    with `D = diag(1, 1, 1, 1, √2, √2)`, matching `PolarDeSitter3434CausalSetAndDTheoryQutrit.gramV`:
    `embCell24` has `gram6 = -2` and `baseCell5 / √2` lies on the unit hyperboloid
    `⟨x, x⟩_{unit-root} = -1`, equivalently `xᵀ G_v y = 4 ⟨x, y⟩` under `D' = D / √2`). -/
def gram6 (x y : Fin 6 → ℤ) : ℤ :=
  x ⬝ᵥ gramV6.mulVec y

/-- Explicit integer-scaled (`60 × P`) upper-triangular congruence matrix diagonalizing `gramV6`. -/
def congruenceP6Int : Matrix (Fin 6) (Fin 6) ℤ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 60
    | 0, 1 => 30
    | 0, 2 => 20
    | 0, 3 => 15
    | 0, 4 => 24
    | 0, 5 => 60
    | 1, 1 => 60
    | 1, 2 => 40
    | 1, 3 => 30
    | 1, 4 => 48
    | 1, 5 => 120
    | 2, 2 => 60
    | 2, 3 => 45
    | 2, 4 => 72
    | 2, 5 => 180
    | 3, 3 => 60
    | 3, 4 => 96
    | 3, 5 => 240
    | 4, 4 => 60
    | 4, 5 => 150
    | 5, 5 => 60
    | _, _ => 0

/-- Explicit unit-determinant upper-triangular rational congruence matrix `P = (1 / 60) P_int`
    diagonalizing `gramV6Q` to `diag(2, 3/2, 4/3, 5/4, 4/5, -1)`. -/
def congruenceP6 : Matrix (Fin 6) (Fin 6) ℚ :=
  ((1 : ℚ) / 60) • congruenceP6Int.map (Int.cast : ℤ → ℚ)

/-- Exact diagonal entries `(2, 3/2, 4/3, 5/4, 4/5, -1)` of `congruenceP6ᵀ * gramV6Q * congruenceP6`,
    exhibiting Lorentzian signature `(5, 1)` unconditionally. -/
def diagSig51 : Fin 6 → ℚ :=
  ![(2 : ℚ), 3 / 2, 4 / 3, 5 / 4, 4 / 5, -1]

/-- Standard simple-root basis vectors `v₀..v₅ ∈ ℤ⁶` of `[3, 3, 3, 4, 3]`. -/
def simpleRoot5 (k : Fin 6) : Fin 6 → ℤ :=
  fun i => if i = k then 1 else 0

/-- All six exact integer Coxeter reflection generators `s₀..s₅ ∈ GL(6, ℤ)` of `[3, 3, 3, 4, 3]`. -/
def coxeter33343Gen : Fin 6 → Matrix (Fin 6) (Fin 6) ℤ
  | 0 => Matrix.of fun i j =>
      match i.val, j.val with
      | 0, 0 => -1
      | 0, 1 => 1
      | 1, 1 => 1
      | 2, 2 => 1
      | 3, 3 => 1
      | 4, 4 => 1
      | 5, 5 => 1
      | _, _ => 0
  | 1 => Matrix.of fun i j =>
      match i.val, j.val with
      | 0, 0 => 1
      | 1, 0 => 1
      | 1, 1 => -1
      | 1, 2 => 1
      | 2, 2 => 1
      | 3, 3 => 1
      | 4, 4 => 1
      | 5, 5 => 1
      | _, _ => 0
  | 2 => Matrix.of fun i j =>
      match i.val, j.val with
      | 0, 0 => 1
      | 1, 1 => 1
      | 2, 1 => 1
      | 2, 2 => -1
      | 2, 3 => 1
      | 3, 3 => 1
      | 4, 4 => 1
      | 5, 5 => 1
      | _, _ => 0
  | 3 => Matrix.of fun i j =>
      match i.val, j.val with
      | 0, 0 => 1
      | 1, 1 => 1
      | 2, 2 => 1
      | 3, 2 => 1
      | 3, 3 => -1
      | 3, 4 => 2
      | 4, 4 => 1
      | 5, 5 => 1
      | _, _ => 0
  | 4 => Matrix.of fun i j =>
      match i.val, j.val with
      | 0, 0 => 1
      | 1, 1 => 1
      | 2, 2 => 1
      | 3, 3 => 1
      | 4, 3 => 1
      | 4, 4 => -1
      | 4, 5 => 1
      | 5, 5 => 1
      | _, _ => 0
  | 5 => Matrix.of fun i j =>
      match i.val, j.val with
      | 0, 0 => 1
      | 1, 1 => 1
      | 2, 2 => 1
      | 3, 3 => 1
      | 4, 4 => 1
      | 5, 4 => 1
      | 5, 5 => -1
      | _, _ => 0

/-- Evaluate a finite `[3, 3, 3, 4, 3]` Coxeter word as a matrix product in `GL(6, ℤ)`. -/
def evalWord6 : List (Fin 6) → Matrix (Fin 6) (Fin 6) ℤ
  | [] => 1
  | k :: rest => coxeter33343Gen k * evalWord6 rest

/-- Base 5-orthoplex cell center `c₀ = (2, 4, 6, 8, 5, 2) ∈ ℤ⁶` (`c₀ᵀ G_v c₀ = -4`). -/
def baseCell5 : Fin 6 → ℤ :=
  ![2, 4, 6, 8, 5, 2]

/-- Ideal cusp null vertex `v_cusp = (0, 1, 2, 3, 2, 1) ∈ ℤ⁶` (`v_cuspᵀ G_v v_cusp = 0`). -/
def cuspNull5 : Fin 6 → ℤ :=
  ![0, 1, 2, 3, 2, 1]

/-- Base 5-orthoplex facet normal `n₀ = v₅ = (0, 0, 0, 0, 0, 1) ∈ ℤ⁶` (`n₀ᵀ G_v n₀ = +4`). -/
def baseFacet5 : Fin 6 → ℤ :=
  ![0, 0, 0, 0, 0, 1]

/-- Adjacent 5-orthoplex cell center `c₁ = s₅ c₀ = (2, 4, 6, 8, 5, 3) = c₀ + n₀`. -/
def adjCell5 : Fin 6 → ℤ :=
  (coxeter33343Gen 5).mulVec baseCell5

/-- Exact golden ratio `φ = (1 + √5) / 2`. -/
def goldenRatio : ℝ :=
  (1 + Real.sqrt 5) / 2

/-- Fifth embedded `[3, 4, 3, 4]` reflection root `r_* = (1, 2, 2, 2, 1, 0) ∈ v₀^⊥`
    (`r_* = (s₁ s₀ s₂ s₃ s₄ s₃ s₂)(v₁)`). -/
def emb3434FifthRoot : Fin 6 → ℤ :=
  ![1, 2, 2, 2, 1, 0]

/-- All five embedded `[3, 4, 3, 4]` simple reflection roots `(v₂, v₃, v₄, v₅, r_*)` inside `v₀^⊥`. -/
def emb3434Root : Fin 5 → (Fin 6 → ℤ)
  | 0 => simpleRoot5 2
  | 1 => simpleRoot5 3
  | 2 => simpleRoot5 4
  | 3 => simpleRoot5 5
  | 4 => emb3434FifthRoot

/-- Explicit `Γ_{33343}` Coxeter words realizing all five embedded `[3, 4, 3, 4]` reflections
    `(s₂, s₃, s₄, s₅, w s₁ w⁻¹)` with `w = s₁ s₀ s₂ s₃ s₄ s₃ s₂`. -/
def emb3434Word : Fin 5 → List (Fin 6)
  | 0 => [2]
  | 1 => [3]
  | 2 => [4]
  | 3 => [5]
  | 4 => [1, 0, 2, 3, 4, 3, 2, 1, 2, 3, 4, 3, 2, 0, 1]

/-- Explicit `GL(6, ℤ)` reflection matrix `R_{r_*}` across `r_* = (1, 2, 2, 2, 1, 0)`. -/
def emb3434FifthGen : Matrix (Fin 6) (Fin 6) ℤ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 0, 1 => -1
    | 0, 5 => 2
    | 1, 1 => -1
    | 1, 5 => 4
    | 2, 1 => -2
    | 2, 2 => 1
    | 2, 5 => 4
    | 3, 1 => -2
    | 3, 3 => 1
    | 3, 5 => 4
    | 4, 1 => -1
    | 4, 4 => 1
    | 4, 5 => 2
    | 5, 5 => 1
    | _, _ => 0

/-- All five embedded `[3, 4, 3, 4]` reflection matrices `(s₂, s₃, s₄, s₅, R_{r_*}) ∈ GL(6, ℤ)`. -/
def emb3434Gen : Fin 5 → Matrix (Fin 6) (Fin 6) ℤ
  | 0 => coxeter33343Gen 2
  | 1 => coxeter33343Gen 3
  | 2 => coxeter33343Gen 4
  | 3 => coxeter33343Gen 5
  | 4 => emb3434FifthGen

/-- Embedded 24-cell center `c₂₄ = (1, 2, 4, 6, 4, 2) ∈ v₀^⊥` (`c₂₄ᵀ G_v c₂₄ = -2`,
    midpoint of an edge of `{3, 3, 3, 4, 3}`). -/
def embCell24 : Fin 6 → ℤ :=
  ![1, 2, 4, 6, 4, 2]

/-- Embedded `[3, 4, 3, 4]` ideal cusp `u_cusp = (1, 2, 2, 3, 2, 1) = s₁ s₀ v_cusp ∈ v₀^⊥`. -/
def embCusp3434 : Fin 6 → ℤ :=
  ![1, 2, 2, 3, 2, 1]

private lemma fin6_val0 : (0 : Fin 6).val = 0 := rfl
private lemma fin6_val1 : (1 : Fin 6).val = 1 := rfl
private lemma fin6_val2 : (2 : Fin 6).val = 2 := rfl
private lemma fin6_val3 : (3 : Fin 6).val = 3 := rfl
private lemma fin6_val4 : (4 : Fin 6).val = 4 := rfl
private lemma fin6_val5 : (5 : Fin 6).val = 5 := rfl

private lemma fin6_fun_ext {u v : Fin 6 → ℤ}
    (h0 : u 0 = v 0) (h1 : u 1 = v 1) (h2 : u 2 = v 2)
    (h3 : u 3 = v 3) (h4 : u 4 = v 4) (h5 : u 5 = v 5) : u = v := by
  ext r
  fin_cases r
  · exact h0
  · exact h1
  · exact h2
  · exact h3
  · exact h4
  · exact h5

private lemma coxeter33343_mulVec_0 (x : Fin 6 → ℤ) :
    (coxeter33343Gen 0).mulVec x = ![-x 0 + x 1, x 1, x 2, x 3, x 4, x 5] := by
  refine fin6_fun_ext ?_ ?_ ?_ ?_ ?_ ?_ <;>
    (simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_six, coxeter33343Gen, Matrix.of_apply,
      fin6_val0, fin6_val1, fin6_val2, fin6_val3, fin6_val4, fin6_val5,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; ring)

private lemma coxeter33343_mulVec_1 (x : Fin 6 → ℤ) :
    (coxeter33343Gen 1).mulVec x = ![x 0, x 0 - x 1 + x 2, x 2, x 3, x 4, x 5] := by
  refine fin6_fun_ext ?_ ?_ ?_ ?_ ?_ ?_ <;>
    (simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_six, coxeter33343Gen, Matrix.of_apply,
      fin6_val0, fin6_val1, fin6_val2, fin6_val3, fin6_val4, fin6_val5,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; ring)

private lemma coxeter33343_mulVec_2 (x : Fin 6 → ℤ) :
    (coxeter33343Gen 2).mulVec x = ![x 0, x 1, x 1 - x 2 + x 3, x 3, x 4, x 5] := by
  refine fin6_fun_ext ?_ ?_ ?_ ?_ ?_ ?_ <;>
    (simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_six, coxeter33343Gen, Matrix.of_apply,
      fin6_val0, fin6_val1, fin6_val2, fin6_val3, fin6_val4, fin6_val5,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; ring)

private lemma coxeter33343_mulVec_3 (x : Fin 6 → ℤ) :
    (coxeter33343Gen 3).mulVec x = ![x 0, x 1, x 2, x 2 - x 3 + 2 * x 4, x 4, x 5] := by
  refine fin6_fun_ext ?_ ?_ ?_ ?_ ?_ ?_ <;>
    (simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_six, coxeter33343Gen, Matrix.of_apply,
      fin6_val0, fin6_val1, fin6_val2, fin6_val3, fin6_val4, fin6_val5,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; ring)

private lemma coxeter33343_mulVec_4 (x : Fin 6 → ℤ) :
    (coxeter33343Gen 4).mulVec x = ![x 0, x 1, x 2, x 3, x 3 - x 4 + x 5, x 5] := by
  refine fin6_fun_ext ?_ ?_ ?_ ?_ ?_ ?_ <;>
    (simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_six, coxeter33343Gen, Matrix.of_apply,
      fin6_val0, fin6_val1, fin6_val2, fin6_val3, fin6_val4, fin6_val5,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; ring)

private lemma coxeter33343_mulVec_5 (x : Fin 6 → ℤ) :
    (coxeter33343Gen 5).mulVec x = ![x 0, x 1, x 2, x 3, x 4, x 4 - x 5] := by
  refine fin6_fun_ext ?_ ?_ ?_ ?_ ?_ ?_ <;>
    (simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_six, coxeter33343Gen, Matrix.of_apply,
      fin6_val0, fin6_val1, fin6_val2, fin6_val3, fin6_val4, fin6_val5,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; ring)

/-- Fast sparse single-reflection action matching `(coxeter33343Gen k).mulVec x`. -/
def coxeter33343Step (k : Fin 6) (x : Fin 6 → ℤ) : Fin 6 → ℤ :=
  match k.val with
  | 0 => ![-x 0 + x 1, x 1, x 2, x 3, x 4, x 5]
  | 1 => ![x 0, x 0 - x 1 + x 2, x 2, x 3, x 4, x 5]
  | 2 => ![x 0, x 1, x 1 - x 2 + x 3, x 3, x 4, x 5]
  | 3 => ![x 0, x 1, x 2, x 2 - x 3 + 2 * x 4, x 4, x 5]
  | 4 => ![x 0, x 1, x 2, x 3, x 3 - x 4 + x 5, x 5]
  | _ => ![x 0, x 1, x 2, x 3, x 4, x 4 - x 5]

/-- Fast sparse word action on `ℤ⁶`, equal to `(evalWord6 w).mulVec v`. -/
def applyWord6 : List (Fin 6) → (Fin 6 → ℤ) → (Fin 6 → ℤ)
  | [], v => v
  | k :: rest, v => coxeter33343Step k (applyWord6 rest v)

private lemma coxeter33343Step_eq_mulVec (k : Fin 6) (x : Fin 6 → ℤ) :
    coxeter33343Step k x = (coxeter33343Gen k).mulVec x := by
  fin_cases k
  · exact (coxeter33343_mulVec_0 x).symm
  · exact (coxeter33343_mulVec_1 x).symm
  · exact (coxeter33343_mulVec_2 x).symm
  · exact (coxeter33343_mulVec_3 x).symm
  · exact (coxeter33343_mulVec_4 x).symm
  · exact (coxeter33343_mulVec_5 x).symm

private lemma applyWord6_eq_evalWord6_mulVec (w : List (Fin 6)) (v : Fin 6 → ℤ) :
    applyWord6 w v = (evalWord6 w).mulVec v := by
  induction w with
  | nil => simp [applyWord6, evalWord6]
  | cons k rest ih =>
      simp only [applyWord6, evalWord6, coxeter33343Step_eq_mulVec, ih, Matrix.mulVec_mulVec]

private lemma gram6_expand (x y : Fin 6 → ℤ) :
    gram6 x y =
      2 * x 0 * y 0 - x 0 * y 1 - x 1 * y 0 + 2 * x 1 * y 1
        - x 1 * y 2 - x 2 * y 1 + 2 * x 2 * y 2
        - x 2 * y 3 - x 3 * y 2 + 2 * x 3 * y 3
        - 2 * x 3 * y 4 - 2 * x 4 * y 3 + 4 * x 4 * y 4
        - 2 * x 4 * y 5 - 2 * x 5 * y 4 + 4 * x 5 * y 5 := by
  simp only [gram6, dotProduct, Matrix.mulVec, Fin.sum_univ_six, gramV6, Matrix.of_apply,
    fin6_val0, fin6_val1, fin6_val2, fin6_val3, fin6_val4, fin6_val5]
  ring

private lemma gram6_quad_sos (x : Fin 6 → ℤ) :
    60 * gram6 x x =
      30 * (2 * x 0 - x 1) ^ 2 +
      10 * (3 * x 1 - 2 * x 2) ^ 2 +
      5 * (4 * x 2 - 3 * x 3) ^ 2 +
      3 * (5 * x 3 - 8 * x 4) ^ 2 +
      12 * (2 * x 4 - 5 * x 5) ^ 2 -
      60 * (x 5) ^ 2 := by
  rw [gram6_expand]
  ring

private lemma perm_exists_lt_of_ne_one {n : ℕ} {σ : Equiv.Perm (Fin n)} (hσ : σ ≠ 1) :
    ∃ i : Fin n, σ i < i := by
  by_contra hAll
  push Not at hAll
  have hLe : ∀ i : Fin n, i.val ≤ (σ i).val := fun i => hAll i
  have hSum : ∑ i : Fin n, (σ i).val = ∑ i : Fin n, i.val :=
    Equiv.sum_comp σ (fun i : Fin n => i.val)
  have hEqAll : ∀ i : Fin n, (σ i).val = i.val := by
    by_contra hNot
    push Not at hNot
    rcases hNot with ⟨i₀, hi₀⟩
    have hStrict : i₀.val < (σ i₀).val := lt_of_le_of_ne (hLe i₀) (Ne.symm hi₀)
    have hLt : ∑ i : Fin n, i.val < ∑ i : Fin n, (σ i).val :=
      Finset.sum_lt_sum (fun i _ => hLe i) ⟨i₀, Finset.mem_univ i₀, hStrict⟩
    omega
  apply hσ
  exact Equiv.ext fun i => Fin.ext (hEqAll i)

private lemma det_upperTriangular_eq_prod_diag {n : ℕ} {R : Type*} [CommRing R]
    (M : Matrix (Fin n) (Fin n) R) (hU : ∀ i j : Fin n, j < i → M i j = 0) :
    M.det = ∏ i : Fin n, M i i := by
  rw [Matrix.det_apply]
  rw [Finset.sum_eq_single (1 : Equiv.Perm (Fin n))]
  · simp
  · intro σ _ hσ
    have hInvNe : σ⁻¹ ≠ 1 := by
      intro h
      exact hσ (inv_eq_one.mp h)
    rcases perm_exists_lt_of_ne_one hInvNe with ⟨k, hk⟩
    have hZero : ∏ j : Fin n, M (σ j) j = 0 := by
      have hTerm : M (σ (σ⁻¹ k)) (σ⁻¹ k) = 0 := by
        have hInvApp : σ (σ⁻¹ k) = k := σ.apply_symm_apply k
        rw [hInvApp]
        exact hU k (σ⁻¹ k) hk
      exact Finset.prod_eq_zero (Finset.mem_univ (σ⁻¹ k)) hTerm
    simp [hZero]
  · intro hMem
    exact absurd (Finset.mem_univ _) hMem

private lemma det_single_row_diff_eq_diag {n : ℕ} {R : Type*} [CommRing R]
    (M : Matrix (Fin n) (Fin n) R) (k : Fin n)
    (hRows : ∀ i : Fin n, i ≠ k → ∀ j : Fin n, M i j = if i = j then 1 else 0) :
    M.det = M k k := by
  rw [Matrix.det_apply]
  rw [Finset.sum_eq_single (1 : Equiv.Perm (Fin n))]
  · simp only [Equiv.Perm.sign_one, Equiv.Perm.coe_one, id_eq, one_smul]
    rw [Finset.prod_eq_single k]
    · intro i _ hi
      rw [hRows i hi i]
      simp
    · intro hk
      exact absurd (Finset.mem_univ k) hk
  · intro σ _ hσ
    have hExists : ∃ j : Fin n, σ j ≠ k ∧ σ j ≠ j := by
      by_contra hNo
      push Not at hNo
      have hFixNonK : ∀ j : Fin n, σ j ≠ k → σ j = j := hNo
      apply hσ
      apply Equiv.ext
      intro j
      change σ j = j
      by_cases hjk : σ j = k
      · by_cases hEq : j = k
        · rw [hjk, hEq]
        · have hFixK : σ k = k := by
            by_contra hne
            exact hne (hFixNonK k hne)
          exact absurd (σ.injective (hjk.trans hFixK.symm)) hEq
      · exact hFixNonK j hjk
    rcases hExists with ⟨j, hNeK, hNeJ⟩
    have hZero : ∏ i : Fin n, M (σ i) i = 0 := by
      have hTerm : M (σ j) j = 0 := by
        rw [hRows (σ j) hNeK j, ite_eq_right_iff.mpr (fun h => absurd h hNeJ)]
      exact Finset.prod_eq_zero (Finset.mem_univ j) hTerm
    simp [hZero]
  · intro hMem
    exact absurd (Finset.mem_univ _) hMem

private lemma congruenceP6Int_det : congruenceP6Int.det = 60 ^ 6 := by
  rw [det_upperTriangular_eq_prod_diag congruenceP6Int]
  · rw [Fin.prod_univ_six]
    decide
  · intro i j hji
    fin_cases i <;> fin_cases j <;> simp_all [congruenceP6Int]

private lemma congruenceP6_det : congruenceP6.det = 1 := by
  unfold congruenceP6
  rw [Matrix.det_smul, Fintype.card_fin]
  have hCast : (congruenceP6Int.map (Int.cast : ℤ → ℚ)).det = (congruenceP6Int.det : ℚ) :=
    (RingHom.map_det (Int.castRingHom ℚ) congruenceP6Int).symm
  rw [hCast, congruenceP6Int_det]
  norm_num

private lemma congruenceP6Int_diag_gramV6 :
    congruenceP6Intᵀ * gramV6 * congruenceP6Int =
      Matrix.diagonal ![(7200 : ℤ), 5400, 4800, 4500, 2880, -3600] := by
  ext i j
  fin_cases i <;> fin_cases j <;> decide

private lemma congruenceP6_diag_gramV6Q :
    congruenceP6ᵀ * gramV6Q * congruenceP6 = Matrix.diagonal diagSig51 := by
  unfold congruenceP6 gramV6Q
  have hMap :
      (congruenceP6Int.map (Int.cast : ℤ → ℚ))ᵀ * gramV6.map (Int.cast : ℤ → ℚ) *
        congruenceP6Int.map (Int.cast : ℤ → ℚ) =
      (congruenceP6Intᵀ * gramV6 * congruenceP6Int).map (Int.cast : ℤ → ℚ) := by
    ext i j
    simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.map_apply, Int.cast_sum,
      Int.cast_mul]
  rw [Matrix.transpose_smul, Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul, smul_smul,
    hMap, congruenceP6Int_diag_gramV6]
  ext i j
  fin_cases i <;> fin_cases j <;>
    (simp only [Matrix.smul_apply, Matrix.map_apply, Matrix.diagonal_apply, diagSig51, smul_eq_mul];
     norm_num)

private lemma gramV6_det : gramV6.det = -4 := by
  have hDetQ : gramV6Q.det = -4 := by
    have hCong := congrArg Matrix.det congruenceP6_diag_gramV6Q
    rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_transpose, congruenceP6_det,
      Matrix.det_diagonal, Fin.prod_univ_six] at hCong
    have hProd : (∏ i : Fin 6, diagSig51 i) = -4 := by
      rw [Fin.prod_univ_six]
      simp only [diagSig51]
      norm_num
    rw [Fin.prod_univ_six] at hProd
    linarith
  have hCast : (gramV6.det : ℚ) = gramV6Q.det := by
    simpa [gramV6Q] using (RingHom.map_det (Int.castRingHom ℚ) gramV6)
  have hQEq : (gramV6.det : ℚ) = (-4 : ℤ) := by
    rw [hCast, hDetQ]
    norm_num
  exact Int.cast_injective hQEq

private lemma gramV6_symm : gramV6ᵀ = gramV6 := by
  ext i j
  fin_cases i <;> fin_cases j <;> rfl

private lemma diagSig51_signature :
    (∀ i : Fin 5, 0 < diagSig51 i.castSucc) ∧ diagSig51 5 < 0 := by
  refine ⟨?_, ?_⟩
  · intro i
    fin_cases i <;> (simp only [diagSig51, Fin.castSucc]; norm_num)
  · simp only [diagSig51]
    norm_num

private lemma coxeter33343Gen_props (k : Fin 6) :
    coxeter33343Gen k ^ 2 = 1 ∧
    (coxeter33343Gen k).det = -1 ∧
    (coxeter33343Gen k)ᵀ * gramV6 * coxeter33343Gen k = gramV6 := by
  refine ⟨?_, ?_, ?_⟩
  · rw [sq]
    fin_cases k <;> (ext r c; fin_cases r <;> fin_cases c <;> decide)
  · fin_cases k
    · rw [det_single_row_diff_eq_diag _ 0]
      · decide
      · intro i hi j; fin_cases i <;> fin_cases j <;> simp_all [coxeter33343Gen]
    · rw [det_single_row_diff_eq_diag _ 1]
      · decide
      · intro i hi j; fin_cases i <;> fin_cases j <;> simp_all [coxeter33343Gen]
    · rw [det_single_row_diff_eq_diag _ 2]
      · decide
      · intro i hi j; fin_cases i <;> fin_cases j <;> simp_all [coxeter33343Gen]
    · rw [det_single_row_diff_eq_diag _ 3]
      · decide
      · intro i hi j; fin_cases i <;> fin_cases j <;> simp_all [coxeter33343Gen]
    · rw [det_single_row_diff_eq_diag _ 4]
      · decide
      · intro i hi j; fin_cases i <;> fin_cases j <;> simp_all [coxeter33343Gen]
    · rw [det_single_row_diff_eq_diag _ 5]
      · decide
      · intro i hi j; fin_cases i <;> fin_cases j <;> simp_all [coxeter33343Gen]
  · fin_cases k <;> (ext r c; fin_cases r <;> fin_cases c <;> decide)

private lemma coxeter33343_braid_relations :
    (coxeter33343Gen 0 * coxeter33343Gen 1) ^ 3 = 1 ∧
    (coxeter33343Gen 1 * coxeter33343Gen 2) ^ 3 = 1 ∧
    (coxeter33343Gen 2 * coxeter33343Gen 3) ^ 3 = 1 ∧
    (coxeter33343Gen 3 * coxeter33343Gen 4) ^ 4 = 1 ∧
    (coxeter33343Gen 4 * coxeter33343Gen 5) ^ 3 = 1 ∧
    (coxeter33343Gen 0 * coxeter33343Gen 2) ^ 2 = 1 ∧
    (coxeter33343Gen 0 * coxeter33343Gen 3) ^ 2 = 1 ∧
    (coxeter33343Gen 0 * coxeter33343Gen 4) ^ 2 = 1 ∧
    (coxeter33343Gen 0 * coxeter33343Gen 5) ^ 2 = 1 ∧
    (coxeter33343Gen 1 * coxeter33343Gen 3) ^ 2 = 1 ∧
    (coxeter33343Gen 1 * coxeter33343Gen 4) ^ 2 = 1 ∧
    (coxeter33343Gen 1 * coxeter33343Gen 5) ^ 2 = 1 ∧
    (coxeter33343Gen 2 * coxeter33343Gen 4) ^ 2 = 1 ∧
    (coxeter33343Gen 2 * coxeter33343Gen 5) ^ 2 = 1 ∧
    (coxeter33343Gen 3 * coxeter33343Gen 5) ^ 2 = 1 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
    (ext r c; fin_cases r <;> fin_cases c <;> decide)

private lemma coxeter33343_order_witnesses :
    coxeter33343Gen 0 * coxeter33343Gen 1 ≠ 1 ∧
    coxeter33343Gen 1 * coxeter33343Gen 2 ≠ 1 ∧
    coxeter33343Gen 2 * coxeter33343Gen 3 ≠ 1 ∧
    (coxeter33343Gen 3 * coxeter33343Gen 4) ^ 2 ≠ 1 ∧
    coxeter33343Gen 4 * coxeter33343Gen 5 ≠ 1 := by
  exact ⟨by decide, by decide, by decide, by decide, by decide⟩

private lemma coxeter33343Gen_reflection_law (k : Fin 6) (x : Fin 6 → ℤ) :
    gram6 (simpleRoot5 k) (simpleRoot5 k) • (coxeter33343Gen k).mulVec x =
      gram6 (simpleRoot5 k) (simpleRoot5 k) • x -
        (2 * gram6 (simpleRoot5 k) x) • simpleRoot5 k := by
  fin_cases k
  · have hN : gram6 (simpleRoot5 0) (simpleRoot5 0) = 2 := by decide
    have hD : gram6 (simpleRoot5 0) x = 2 * x 0 - x 1 := by
      rw [gram6_expand]; simp only [simpleRoot5]; norm_num
    change gram6 (simpleRoot5 0) (simpleRoot5 0) • (coxeter33343Gen 0).mulVec x =
      gram6 (simpleRoot5 0) (simpleRoot5 0) • x - (2 * gram6 (simpleRoot5 0) x) • simpleRoot5 0
    rw [hN, hD, coxeter33343_mulVec_0]
    refine fin6_fun_ext
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val_zero];
          norm_num; ring)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val_one,
            Matrix.cons_val_zero]; norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
  · have hN : gram6 (simpleRoot5 1) (simpleRoot5 1) = 2 := by decide
    have hD : gram6 (simpleRoot5 1) x = -x 0 + 2 * x 1 - x 2 := by
      rw [gram6_expand]; simp only [simpleRoot5]; norm_num
    change gram6 (simpleRoot5 1) (simpleRoot5 1) • (coxeter33343Gen 1).mulVec x =
      gram6 (simpleRoot5 1) (simpleRoot5 1) • x - (2 * gram6 (simpleRoot5 1) x) • simpleRoot5 1
    rw [hN, hD, coxeter33343_mulVec_1]
    refine fin6_fun_ext
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val_zero];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val_one,
            Matrix.cons_val_zero]; norm_num; ring)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
  · have hN : gram6 (simpleRoot5 2) (simpleRoot5 2) = 2 := by decide
    have hD : gram6 (simpleRoot5 2) x = -x 1 + 2 * x 2 - x 3 := by
      rw [gram6_expand]; simp only [simpleRoot5]; norm_num
    change gram6 (simpleRoot5 2) (simpleRoot5 2) • (coxeter33343Gen 2).mulVec x =
      gram6 (simpleRoot5 2) (simpleRoot5 2) • x - (2 * gram6 (simpleRoot5 2) x) • simpleRoot5 2
    rw [hN, hD, coxeter33343_mulVec_2]
    refine fin6_fun_ext
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val_zero];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val_one,
            Matrix.cons_val_zero]; norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num; ring)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
  · have hN : gram6 (simpleRoot5 3) (simpleRoot5 3) = 2 := by decide
    have hD : gram6 (simpleRoot5 3) x = -x 2 + 2 * x 3 - 2 * x 4 := by
      rw [gram6_expand]; simp only [simpleRoot5]; norm_num
    change gram6 (simpleRoot5 3) (simpleRoot5 3) • (coxeter33343Gen 3).mulVec x =
      gram6 (simpleRoot5 3) (simpleRoot5 3) • x - (2 * gram6 (simpleRoot5 3) x) • simpleRoot5 3
    rw [hN, hD, coxeter33343_mulVec_3]
    refine fin6_fun_ext
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val_zero];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val_one,
            Matrix.cons_val_zero]; norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num; ring)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
  · have hN : gram6 (simpleRoot5 4) (simpleRoot5 4) = 4 := by decide
    have hD : gram6 (simpleRoot5 4) x = -2 * x 3 + 4 * x 4 - 2 * x 5 := by
      rw [gram6_expand]; simp only [simpleRoot5]; norm_num
    change gram6 (simpleRoot5 4) (simpleRoot5 4) • (coxeter33343Gen 4).mulVec x =
      gram6 (simpleRoot5 4) (simpleRoot5 4) • x - (2 * gram6 (simpleRoot5 4) x) • simpleRoot5 4
    rw [hN, hD, coxeter33343_mulVec_4]
    refine fin6_fun_ext
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val_zero];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val_one,
            Matrix.cons_val_zero]; norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num; ring)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
  · have hN : gram6 (simpleRoot5 5) (simpleRoot5 5) = 4 := by decide
    have hD : gram6 (simpleRoot5 5) x = -2 * x 4 + 4 * x 5 := by
      rw [gram6_expand]; simp only [simpleRoot5]; norm_num
    change gram6 (simpleRoot5 5) (simpleRoot5 5) • (coxeter33343Gen 5).mulVec x =
      gram6 (simpleRoot5 5) (simpleRoot5 5) • x - (2 * gram6 (simpleRoot5 5) x) • simpleRoot5 5
    rw [hN, hD, coxeter33343_mulVec_5]
    refine fin6_fun_ext
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val_zero];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val_one,
            Matrix.cons_val_zero]; norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num)
      (by simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, simpleRoot5, Matrix.cons_val];
          norm_num; ring)

private lemma evalWord6_det (w : List (Fin 6)) :
    (evalWord6 w).det = (-1 : ℤ) ^ w.length := by
  induction w with
  | nil => simp [evalWord6]
  | cons k rest ih =>
      simp only [evalWord6, Matrix.det_mul, (coxeter33343Gen_props k).2.1, ih,
        List.length_cons, pow_succ']

private lemma evalWord6_append (w₁ w₂ : List (Fin 6)) :
    evalWord6 (w₁ ++ w₂) = evalWord6 w₁ * evalWord6 w₂ := by
  induction w₁ with
  | nil => simp [evalWord6]
  | cons k rest ih =>
      simp only [List.cons_append, evalWord6, ih, Matrix.mul_assoc]

private lemma evalWord6_preserves_gramV6 (w : List (Fin 6)) :
    (evalWord6 w)ᵀ * gramV6 * evalWord6 w = gramV6 := by
  induction w with
  | nil => simp [evalWord6]
  | cons k rest ih =>
      simp only [evalWord6, Matrix.transpose_mul]
      calc
        (evalWord6 rest)ᵀ * (coxeter33343Gen k)ᵀ * gramV6 * (coxeter33343Gen k * evalWord6 rest)
            = (evalWord6 rest)ᵀ * ((coxeter33343Gen k)ᵀ * gramV6 * coxeter33343Gen k) *
                evalWord6 rest := by simp only [Matrix.mul_assoc]
        _ = (evalWord6 rest)ᵀ * gramV6 * evalWord6 rest := by rw [(coxeter33343Gen_props k).2.2]
        _ = gramV6 := ih

private lemma gram6_mulVec_of_preserves {M : Matrix (Fin 6) (Fin 6) ℤ}
    (hM : Mᵀ * gramV6 * M = gramV6) (x y : Fin 6 → ℤ) :
    gram6 (M.mulVec x) (M.mulVec y) = gram6 x y := by
  unfold gram6
  calc
    (M.mulVec x) ⬝ᵥ gramV6.mulVec (M.mulVec y)
        = (gramV6.mulVec (M.mulVec y)) ⬝ᵥ (M.mulVec x) := dotProduct_comm _ _
    _ = ((gramV6.mulVec (M.mulVec y)) ᵥ* M) ⬝ᵥ x := Matrix.dotProduct_mulVec _ _ _
    _ = (Mᵀ.mulVec (gramV6.mulVec (M.mulVec y))) ⬝ᵥ x := by rw [← Matrix.mulVec_transpose]
    _ = ((Mᵀ * gramV6 * M).mulVec y) ⬝ᵥ x := by
          rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, Matrix.mul_assoc]
    _ = (gramV6.mulVec y) ⬝ᵥ x := by rw [hM]
    _ = x ⬝ᵥ gramV6.mulVec y := dotProduct_comm _ _

private lemma goldenRatio_algebra_and_bounds :
    goldenRatio ^ 2 = goldenRatio + 1 ∧
    goldenRatio ^ 2 = (3 + Real.sqrt 5) / 2 ∧
    (2618 : ℝ) / 1000 < goldenRatio ^ 2 ∧
    goldenRatio ^ 2 < (2619 : ℝ) / 1000 ∧
    Real.cosh (Real.arcosh (3 / 2)) = 3 / 2 ∧
    Real.exp (Real.arcosh (3 / 2)) = (3 + Real.sqrt 5) / 2 ∧
    Real.exp (Real.arcosh (3 / 2)) = goldenRatio ^ 2 := by
  have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hPhiSqAdd : goldenRatio ^ 2 = goldenRatio + 1 := by
    unfold goldenRatio
    nlinarith [hSq5]
  have hPhiSqExact : goldenRatio ^ 2 = (3 + Real.sqrt 5) / 2 := by
    unfold goldenRatio
    nlinarith [hSq5]
  have hSqrt5Lo : (2236067 : ℝ) / 1000000 < Real.sqrt 5 := by
    have hPos : 0 ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
    nlinarith [hSq5]
  have hSqrt5Hi : Real.sqrt 5 < (2236068 : ℝ) / 1000000 := by
    have hPos : 0 ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
    nlinarith [hSq5]
  have hPhi2Lo : (2618 : ℝ) / 1000 < goldenRatio ^ 2 := by linarith
  have hPhi2Hi : goldenRatio ^ 2 < (2619 : ℝ) / 1000 := by linarith
  have hCosh : Real.cosh (Real.arcosh (3 / 2)) = 3 / 2 :=
    Real.cosh_arcosh (by norm_num)
  have hExp : Real.exp (Real.arcosh (3 / 2)) = (3 + Real.sqrt 5) / 2 := by
    rw [Real.exp_arcosh (by norm_num : (1 : ℝ) ≤ 3 / 2)]
    have hRad : ((3 / 2 : ℝ) ^ 2 - 1) = 5 / 4 := by norm_num
    rw [hRad, Real.sqrt_div (by norm_num : (0 : ℝ) ≤ 5),
      show Real.sqrt 4 = 2 from by
        have : (4 : ℝ) = 2 ^ 2 := by norm_num
        rw [this, Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 2)]]
    ring
  have hExpPhi : Real.exp (Real.arcosh (3 / 2)) = goldenRatio ^ 2 := by
    rw [hExp, hPhiSqExact]
  exact ⟨hPhiSqAdd, hPhiSqExact, hPhi2Lo, hPhi2Hi, hCosh, hExp, hExpPhi⟩

private lemma native_golden_warp_scale_brackets :
    goldenRatio ^ 10 = 55 * goldenRatio + 34 ∧
    goldenRatio ^ 10 = (123 + 55 * Real.sqrt 5) / 2 ∧
    (12299 : ℝ) / 100 < goldenRatio ^ 10 ∧
    goldenRatio ^ 10 < (12300 : ℝ) / 100 ∧
    (let mPlPred := spectralPlanckMass (4513 / 100) 1 (goldenRatio ^ 10 * patiSalamGutScaleGeV)
     1 < (mPlPred / observedPlanckMassGeV) ^ 2 ∧
     (mPlPred / observedPlanckMassGeV) ^ 2 < (116 : ℝ) / 100) ∧
    ((10 : ℝ) ^ 11 <
      (observedPlanckMassGeV / Real.sqrt (4 * (4513 / 100))) / goldenRatio ^ 32 ∧
     (observedPlanckMassGeV / Real.sqrt (4 * (4513 / 100))) / goldenRatio ^ 32 <
      3 * (10 : ℝ) ^ 11) ∧
    ((10 : ℝ) ^ 61 < goldenRatio ^ 292 ∧
     goldenRatio ^ 292 < (11 : ℝ) / 10 * (10 : ℝ) ^ 61 ∧
     |goldenRatio ^ 292 / observedHubbleOverPlanckRatio - 1| < (5 : ℝ) / 100) := by
  have hPhi2 : goldenRatio ^ 2 = goldenRatio + 1 := goldenRatio_algebra_and_bounds.1
  have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSqrt5Lo : (2236067 : ℝ) / 1000000 < Real.sqrt 5 := by
    have hPos : 0 ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
    nlinarith [hSq5]
  have hSqrt5Hi : Real.sqrt 5 < (2236068 : ℝ) / 1000000 := by
    have hPos : 0 ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
    nlinarith [hSq5]
  have hPhiLo : (16180335 : ℝ) / 10000000 < goldenRatio := by
    unfold goldenRatio; linarith
  have hPhiHi : goldenRatio < (16180340 : ℝ) / 10000000 := by
    unfold goldenRatio; linarith
  have hPhi4 : goldenRatio ^ 4 = 3 * goldenRatio + 2 := by
    calc
      goldenRatio ^ 4 = (goldenRatio ^ 2) ^ 2 := by ring
      _ = (goldenRatio + 1) ^ 2 := by rw [hPhi2]
      _ = goldenRatio ^ 2 + 2 * goldenRatio + 1 := by ring
      _ = (goldenRatio + 1) + 2 * goldenRatio + 1 := by rw [hPhi2]
      _ = 3 * goldenRatio + 2 := by ring
  have hPhi5 : goldenRatio ^ 5 = 5 * goldenRatio + 3 := by
    calc
      goldenRatio ^ 5 = goldenRatio ^ 4 * goldenRatio := by ring
      _ = (3 * goldenRatio + 2) * goldenRatio := by rw [hPhi4]
      _ = 3 * goldenRatio ^ 2 + 2 * goldenRatio := by ring
      _ = 3 * (goldenRatio + 1) + 2 * goldenRatio := by rw [hPhi2]
      _ = 5 * goldenRatio + 3 := by ring
  have hPhi10 : goldenRatio ^ 10 = 55 * goldenRatio + 34 := by
    calc
      goldenRatio ^ 10 = (goldenRatio ^ 5) ^ 2 := by ring
      _ = (5 * goldenRatio + 3) ^ 2 := by rw [hPhi5]
      _ = 25 * goldenRatio ^ 2 + 30 * goldenRatio + 9 := by ring
      _ = 25 * (goldenRatio + 1) + 30 * goldenRatio + 9 := by rw [hPhi2]
      _ = 55 * goldenRatio + 34 := by ring
  have hPhi10Sqrt : goldenRatio ^ 10 = (123 + 55 * Real.sqrt 5) / 2 := by
    rw [hPhi10]
    unfold goldenRatio
    ring
  have hPhi10Lo : (12299 : ℝ) / 100 < goldenRatio ^ 10 := by linarith
  have hPhi10Hi : goldenRatio ^ 10 < (12300 : ℝ) / 100 := by linarith
  have hPhi8 : goldenRatio ^ 8 = 21 * goldenRatio + 13 := by
    calc
      goldenRatio ^ 8 = (goldenRatio ^ 4) ^ 2 := by ring
      _ = (3 * goldenRatio + 2) ^ 2 := by rw [hPhi4]
      _ = 9 * goldenRatio ^ 2 + 12 * goldenRatio + 4 := by ring
      _ = 9 * (goldenRatio + 1) + 12 * goldenRatio + 4 := by rw [hPhi2]
      _ = 21 * goldenRatio + 13 := by ring
  have hPhi16 : goldenRatio ^ 16 = 987 * goldenRatio + 610 := by
    calc
      goldenRatio ^ 16 = (goldenRatio ^ 8) ^ 2 := by ring
      _ = (21 * goldenRatio + 13) ^ 2 := by rw [hPhi8]
      _ = 441 * goldenRatio ^ 2 + 546 * goldenRatio + 169 := by ring
      _ = 441 * (goldenRatio + 1) + 546 * goldenRatio + 169 := by rw [hPhi2]
      _ = 987 * goldenRatio + 610 := by ring
  have hPhi32 : goldenRatio ^ 32 = 2178309 * goldenRatio + 1346269 := by
    calc
      goldenRatio ^ 32 = (goldenRatio ^ 16) ^ 2 := by ring
      _ = (987 * goldenRatio + 610) ^ 2 := by rw [hPhi16]
      _ = 974169 * goldenRatio ^ 2 + 1204140 * goldenRatio + 372100 := by ring
      _ = 974169 * (goldenRatio + 1) + 1204140 * goldenRatio + 372100 := by rw [hPhi2]
      _ = 2178309 * goldenRatio + 1346269 := by ring
  have hPhi32Lo : (4870845 : ℝ) < goldenRatio ^ 32 := by linarith
  have hPhi32Hi : goldenRatio ^ 32 < (4870849 : ℝ) := by linarith
  -- ΔD = 5 spectral action G_N mismatch < 1.16x
  have hDelta5 :
      let mPlPred := spectralPlanckMass (4513 / 100) 1 (goldenRatio ^ 10 * patiSalamGutScaleGeV)
      1 < (mPlPred / observedPlanckMassGeV) ^ 2 ∧
      (mPlPred / observedPlanckMassGeV) ^ 2 < (116 : ℝ) / 100 := by
    dsimp only
    have hMPlObsPos : 0 < observedPlanckMassGeV := by unfold observedPlanckMassGeV; positivity
    have hPhi10Pos : 0 < goldenRatio ^ 10 := by linarith
    have hMGutPos : 0 < patiSalamGutScaleGeV := by unfold patiSalamGutScaleGeV; positivity
    have hPredSq :
        (spectralPlanckMass (4513 / 100) 1 (goldenRatio ^ 10 * patiSalamGutScaleGeV)) ^ 2 =
          4 * ((4513 : ℝ) / 100) * (goldenRatio ^ 10 * patiSalamGutScaleGeV) ^ 2 := by
      unfold spectralPlanckMass spectralPlanckMassSq
      rw [Real.sq_sqrt (by positivity)]
      ring
    have hRatSq :
        (spectralPlanckMass (4513 / 100) 1 (goldenRatio ^ 10 * patiSalamGutScaleGeV) /
            observedPlanckMassGeV) ^ 2 =
          (goldenRatio ^ 10) ^ 2 *
            (4 * ((4513 : ℝ) / 100) * (patiSalamGutScaleGeV / observedPlanckMassGeV) ^ 2) := by
      rw [div_pow, hPredSq]
      have hNe : observedPlanckMassGeV ≠ 0 := ne_of_gt hMPlObsPos
      field_simp [hNe]
    have hW2Lo : ((12299 : ℝ) / 100) ^ 2 < (goldenRatio ^ 10) ^ 2 :=
      pow_lt_pow_left₀ hPhi10Lo (by norm_num) (by norm_num)
    have hW2Hi : (goldenRatio ^ 10) ^ 2 < ((12300 : ℝ) / 100) ^ 2 :=
      pow_lt_pow_left₀ hPhi10Hi (le_of_lt hPhi10Pos) (by norm_num)
    have hCoeffPos : 0 < 4 * ((4513 : ℝ) / 100) * (patiSalamGutScaleGeV / observedPlanckMassGeV) ^ 2 := by
      positivity
    have hNumLo : (1 : ℝ) < ((12299 : ℝ) / 100) ^ 2 *
        (4 * ((4513 : ℝ) / 100) * (patiSalamGutScaleGeV / observedPlanckMassGeV) ^ 2) := by
      unfold patiSalamGutScaleGeV observedPlanckMassGeV
      norm_num
    have hNumHi : ((12300 : ℝ) / 100) ^ 2 *
        (4 * ((4513 : ℝ) / 100) * (patiSalamGutScaleGeV / observedPlanckMassGeV) ^ 2) <
        (116 : ℝ) / 100 := by
      unfold patiSalamGutScaleGeV observedPlanckMassGeV
      norm_num
    rw [hRatSq]
    exact ⟨by nlinarith, by nlinarith⟩
  -- ΔD = 16 Pati-Salam IR brane inside (10^11, 3 * 10^11) GeV
  have hDelta16 :
      (10 : ℝ) ^ 11 <
        (observedPlanckMassGeV / Real.sqrt (4 * (4513 / 100))) / goldenRatio ^ 32 ∧
      (observedPlanckMassGeV / Real.sqrt (4 * (4513 / 100))) / goldenRatio ^ 32 <
        3 * (10 : ℝ) ^ 11 := by
    have hRadPos : (0 : ℝ) < 4 * (4513 / 100) := by norm_num
    have hSqrtPos : 0 < Real.sqrt (4 * (4513 / 100)) := Real.sqrt_pos.mpr hRadPos
    have hPhi32Pos : 0 < goldenRatio ^ 32 := by linarith
    have hDenPos : 0 < Real.sqrt (4 * (4513 / 100)) * goldenRatio ^ 32 := by positivity
    have hRewrite :
        (observedPlanckMassGeV / Real.sqrt (4 * (4513 / 100))) / goldenRatio ^ 32 =
          observedPlanckMassGeV / (Real.sqrt (4 * (4513 / 100)) * goldenRatio ^ 32) :=
      div_div _ _ _
    rw [hRewrite]
    have hSqRad : Real.sqrt (4 * (4513 / 100)) ^ 2 = 4 * (4513 / 100) :=
      Real.sq_sqrt (le_of_lt hRadPos)
    constructor
    · rw [lt_div_iff₀ hDenPos]
      have hSqLt : ((10 : ℝ) ^ 11 * (Real.sqrt (4 * (4513 / 100)) * goldenRatio ^ 32)) ^ 2 <
          observedPlanckMassGeV ^ 2 := by
        have hLHS :
            ((10 : ℝ) ^ 11 * (Real.sqrt (4 * (4513 / 100)) * goldenRatio ^ 32)) ^ 2 =
              (10 : ℝ) ^ 22 * (4 * (4513 / 100)) * (goldenRatio ^ 32) ^ 2 := by
          calc
            ((10 : ℝ) ^ 11 * (Real.sqrt (4 * (4513 / 100)) * goldenRatio ^ 32)) ^ 2
                = (10 : ℝ) ^ 22 * Real.sqrt (4 * (4513 / 100)) ^ 2 * (goldenRatio ^ 32) ^ 2 := by ring
            _ = (10 : ℝ) ^ 22 * (4 * (4513 / 100)) * (goldenRatio ^ 32) ^ 2 := by rw [hSqRad]
        rw [hLHS]
        have hP2 : (goldenRatio ^ 32) ^ 2 < (4870849 : ℝ) ^ 2 :=
          pow_lt_pow_left₀ hPhi32Hi (le_of_lt hPhi32Pos) (by norm_num)
        have hNum : (10 : ℝ) ^ 22 * (4 * ((4513 : ℝ) / 100)) * (4870849 : ℝ) ^ 2 <
            observedPlanckMassGeV ^ 2 := by
          unfold observedPlanckMassGeV; norm_num
        nlinarith
      have hPosL : 0 ≤ (10 : ℝ) ^ 11 * (Real.sqrt (4 * (4513 / 100)) * goldenRatio ^ 32) := by
        positivity
      have hPosR : 0 ≤ observedPlanckMassGeV := by unfold observedPlanckMassGeV; positivity
      nlinarith
    · rw [div_lt_iff₀ hDenPos]
      have hSqLt : observedPlanckMassGeV ^ 2 <
          (3 * (10 : ℝ) ^ 11 * (Real.sqrt (4 * (4513 / 100)) * goldenRatio ^ 32)) ^ 2 := by
        have hRHS :
            (3 * (10 : ℝ) ^ 11 * (Real.sqrt (4 * (4513 / 100)) * goldenRatio ^ 32)) ^ 2 =
              9 * (10 : ℝ) ^ 22 * (4 * (4513 / 100)) * (goldenRatio ^ 32) ^ 2 := by
          calc
            (3 * (10 : ℝ) ^ 11 * (Real.sqrt (4 * (4513 / 100)) * goldenRatio ^ 32)) ^ 2
                = 9 * (10 : ℝ) ^ 22 * Real.sqrt (4 * (4513 / 100)) ^ 2 * (goldenRatio ^ 32) ^ 2 := by ring
            _ = 9 * (10 : ℝ) ^ 22 * (4 * (4513 / 100)) * (goldenRatio ^ 32) ^ 2 := by rw [hSqRad]
        rw [hRHS]
        have hP2 : (4870845 : ℝ) ^ 2 < (goldenRatio ^ 32) ^ 2 :=
          pow_lt_pow_left₀ hPhi32Lo (by norm_num) (by norm_num)
        have hNum : observedPlanckMassGeV ^ 2 <
            9 * (10 : ℝ) ^ 22 * (4 * ((4513 : ℝ) / 100)) * (4870845 : ℝ) ^ 2 := by
          unfold observedPlanckMassGeV; norm_num
        nlinarith
      have hPosL : 0 ≤ observedPlanckMassGeV := by unfold observedPlanckMassGeV; positivity
      have hPosR : 0 ≤ 3 * (10 : ℝ) ^ 11 * (Real.sqrt (4 * (4513 / 100)) * goldenRatio ^ 32) := by
        positivity
      nlinarith
  -- D_Λ = 146 (φ^292 = (φ^32)^9 * φ^4) within 5% of 1.028 * 10^61 and inside (10^61, 1.1 * 10^61)
  have hPhi292 :
      (10 : ℝ) ^ 61 < goldenRatio ^ 292 ∧
      goldenRatio ^ 292 < (11 : ℝ) / 10 * (10 : ℝ) ^ 61 ∧
      |goldenRatio ^ 292 / observedHubbleOverPlanckRatio - 1| < (5 : ℝ) / 100 := by
    have hSplit : goldenRatio ^ 292 = (goldenRatio ^ 32) ^ 9 * goldenRatio ^ 4 := by ring
    have hPhi4Lo : (685 : ℝ) / 100 < goldenRatio ^ 4 := by linarith
    have hPhi4Hi : goldenRatio ^ 4 < (686 : ℝ) / 100 := by linarith
    have hP32Lo' : (487 : ℝ) * 10 ^ 4 < goldenRatio ^ 32 := by linarith
    have hP32Hi' : goldenRatio ^ 32 < (4871 : ℝ) * 10 ^ 3 := by linarith
    have hPow9Lo : ((487 : ℝ) * 10 ^ 4) ^ 9 < (goldenRatio ^ 32) ^ 9 :=
      pow_lt_pow_left₀ hP32Lo' (by norm_num) (by norm_num)
    have hPow9Hi : (goldenRatio ^ 32) ^ 9 < ((4871 : ℝ) * 10 ^ 3) ^ 9 :=
      pow_lt_pow_left₀ hP32Hi' (by linarith) (by norm_num)
    have hPhi292Lo : ((487 : ℝ) * 10 ^ 4) ^ 9 * ((685 : ℝ) / 100) < goldenRatio ^ 292 := by
      rw [hSplit]
      exact mul_lt_mul'' hPow9Lo hPhi4Lo (by positivity) (by positivity)
    have hPhi292Hi : goldenRatio ^ 292 < ((4871 : ℝ) * 10 ^ 3) ^ 9 * ((686 : ℝ) / 100) := by
      rw [hSplit]
      exact mul_lt_mul'' hPow9Hi hPhi4Hi (by linarith) (by linarith)
    have hLoBound : (10 : ℝ) ^ 61 < ((487 : ℝ) * 10 ^ 4) ^ 9 * ((685 : ℝ) / 100) := by norm_num
    have hHiBound : ((4871 : ℝ) * 10 ^ 3) ^ 9 * ((686 : ℝ) / 100) <
        (11 : ℝ) / 10 * (10 : ℝ) ^ 61 := by norm_num
    have hLo5 : (95 : ℝ) / 100 * observedHubbleOverPlanckRatio <
        ((487 : ℝ) * 10 ^ 4) ^ 9 * ((685 : ℝ) / 100) := by
      unfold observedHubbleOverPlanckRatio; norm_num
    have hHi5 : ((4871 : ℝ) * 10 ^ 3) ^ 9 * ((686 : ℝ) / 100) <
        (105 : ℝ) / 100 * observedHubbleOverPlanckRatio := by
      unfold observedHubbleOverPlanckRatio; norm_num
    have hObsPos : 0 < observedHubbleOverPlanckRatio := by
      unfold observedHubbleOverPlanckRatio; positivity
    have hAbs5 : |goldenRatio ^ 292 / observedHubbleOverPlanckRatio - 1| < (5 : ℝ) / 100 := by
      rw [abs_lt]
      constructor
      · have : (95 : ℝ) / 100 < goldenRatio ^ 292 / observedHubbleOverPlanckRatio := by
          rw [lt_div_iff₀ hObsPos]; linarith
        linarith
      · have : goldenRatio ^ 292 / observedHubbleOverPlanckRatio < (105 : ℝ) / 100 := by
          rw [div_lt_iff₀ hObsPos]; linarith
        linarith
    exact ⟨lt_trans hLoBound hPhi292Lo, lt_trans hPhi292Hi hHiBound, hAbs5⟩
  exact ⟨hPhi10, hPhi10Sqrt, hPhi10Lo, hPhi10Hi, hDelta5, hDelta16, hPhi292⟩

private lemma emb3434Gen_eq_evalWord6 (i : Fin 5) :
    emb3434Gen i = evalWord6 (emb3434Word i) := by
  fin_cases i
  · ext r c; fin_cases r <;> fin_cases c <;> decide
  · ext r c; fin_cases r <;> fin_cases c <;> decide
  · ext r c; fin_cases r <;> fin_cases c <;> decide
  · ext r c; fin_cases r <;> fin_cases c <;> decide
  · ext r c; fin_cases r <;> fin_cases c <;> decide

private lemma emb3434_props_and_gram_eq :
    (∀ i : Fin 5,
      gram6 (simpleRoot5 0) (emb3434Root i) = 0 ∧
      (emb3434Gen i).mulVec (simpleRoot5 0) = simpleRoot5 0 ∧
      (emb3434Gen i)ᵀ * gramV6 * emb3434Gen i = gramV6 ∧
      emb3434Gen i ^ 2 = 1) ∧
    Matrix.of (fun i j : Fin 5 => gram6 (emb3434Root i) (emb3434Root j)) = gramV ∧
    ((emb3434Gen 0 * emb3434Gen 1) ^ 3 = 1 ∧
     (emb3434Gen 1 * emb3434Gen 2) ^ 4 = 1 ∧
     (emb3434Gen 2 * emb3434Gen 3) ^ 3 = 1 ∧
     (emb3434Gen 3 * emb3434Gen 4) ^ 4 = 1 ∧
     (emb3434Gen 0 * emb3434Gen 2) ^ 2 = 1 ∧
     (emb3434Gen 0 * emb3434Gen 3) ^ 2 = 1 ∧
     (emb3434Gen 0 * emb3434Gen 4) ^ 2 = 1 ∧
     (emb3434Gen 1 * emb3434Gen 3) ^ 2 = 1 ∧
     (emb3434Gen 1 * emb3434Gen 4) ^ 2 = 1 ∧
     (emb3434Gen 2 * emb3434Gen 4) ^ 2 = 1) := by
  refine ⟨?_, ?_, ?_⟩
  · intro i
    refine ⟨?_, ?_, ?_, ?_⟩
    · fin_cases i <;> decide
    · fin_cases i <;> (ext r; fin_cases r <;> decide)
    · rw [emb3434Gen_eq_evalWord6 i]
      exact evalWord6_preserves_gramV6 (emb3434Word i)
    · rw [sq]
      fin_cases i <;> (ext r c; fin_cases r <;> fin_cases c <;> decide)
  · ext i j
    fin_cases i <;> fin_cases j <;> decide
  · refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
      (ext r c; fin_cases r <;> fin_cases c <;> decide)

private lemma emb3434Gen_det (i : Fin 5) :
    (emb3434Gen i).det = -1 := by
  rw [emb3434Gen_eq_evalWord6 i, evalWord6_det]
  fin_cases i <;> decide

private lemma emb3434FifthGen_mulVec (x : Fin 6 → ℤ) :
    emb3434FifthGen.mulVec x =
      ![x 0 - x 1 + 2 * x 5, -x 1 + 4 * x 5, -2 * x 1 + x 2 + 4 * x 5,
        -2 * x 1 + x 3 + 4 * x 5, -x 1 + x 4 + 2 * x 5, x 5] := by
  refine fin6_fun_ext ?_ ?_ ?_ ?_ ?_ ?_ <;>
    (simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_six, emb3434FifthGen, Matrix.of_apply,
      fin6_val0, fin6_val1, fin6_val2, fin6_val3, fin6_val4, fin6_val5,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; ring)

private lemma emb3434Gen_reflection_law (i : Fin 5) (x : Fin 6 → ℤ) :
    gram6 (emb3434Root i) (emb3434Root i) • (emb3434Gen i).mulVec x =
      gram6 (emb3434Root i) (emb3434Root i) • x -
        (2 * gram6 (emb3434Root i) x) • emb3434Root i := by
  fin_cases i
  · exact coxeter33343Gen_reflection_law 2 x
  · exact coxeter33343Gen_reflection_law 3 x
  · exact coxeter33343Gen_reflection_law 4 x
  · exact coxeter33343Gen_reflection_law 5 x
  · change gram6 emb3434FifthRoot emb3434FifthRoot • emb3434FifthGen.mulVec x =
      gram6 emb3434FifthRoot emb3434FifthRoot • x -
        (2 * gram6 emb3434FifthRoot x) • emb3434FifthRoot
    have hN : gram6 emb3434FifthRoot emb3434FifthRoot = 2 := by decide
    have hD : gram6 emb3434FifthRoot x = x 1 - 2 * x 5 := by
      rw [gram6_expand]
      simp only [emb3434FifthRoot, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      ring
    rw [hN, hD, emb3434FifthGen_mulVec]
    refine fin6_fun_ext ?_ ?_ ?_ ?_ ?_ ?_ <;>
      (simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul, emb3434FifthRoot,
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; ring)

private lemma emb3434_order_witnesses :
    emb3434Gen 0 * emb3434Gen 1 ≠ 1 ∧
    (emb3434Gen 1 * emb3434Gen 2) ^ 2 ≠ 1 ∧
    emb3434Gen 2 * emb3434Gen 3 ≠ 1 ∧
    (emb3434Gen 3 * emb3434Gen 4) ^ 2 ≠ 1 := by
  exact ⟨by decide, by decide, by decide, by decide⟩

private lemma gramV6_mulVec_coxeter_even (k : Fin 6) {r : Fin 6 → ℤ}
    (hr : ∀ i : Fin 6, (2 : ℤ) ∣ (gramV6.mulVec r) i) :
    ∀ i : Fin 6, (2 : ℤ) ∣ (gramV6.mulVec ((coxeter33343Gen k).mulVec r)) i := by
  have hRel : gramV6 * coxeter33343Gen k = (coxeter33343Gen k)ᵀ * gramV6 := by
    have hPres := (coxeter33343Gen_props k).2.2
    have hSq : (coxeter33343Gen k)ᵀ * (coxeter33343Gen k)ᵀ = 1 := by
      rw [← Matrix.transpose_mul, ← sq, (coxeter33343Gen_props k).1, Matrix.transpose_one]
    calc
      gramV6 * coxeter33343Gen k
          = 1 * (gramV6 * coxeter33343Gen k) := by rw [Matrix.one_mul]
      _ = ((coxeter33343Gen k)ᵀ * (coxeter33343Gen k)ᵀ) * (gramV6 * coxeter33343Gen k) := by
            rw [hSq]
      _ = (coxeter33343Gen k)ᵀ * ((coxeter33343Gen k)ᵀ * gramV6 * coxeter33343Gen k) := by
            simp only [Matrix.mul_assoc]
      _ = (coxeter33343Gen k)ᵀ * gramV6 := by rw [hPres]
  intro i
  rw [Matrix.mulVec_mulVec, hRel, ← Matrix.mulVec_mulVec]
  unfold Matrix.mulVec dotProduct
  exact Finset.dvd_sum fun j _ => dvd_mul_of_dvd_right (hr j) _

private lemma evalWord6_longRoot_even_covector (w : List (Fin 6)) :
    ∀ i : Fin 6, (2 : ℤ) ∣ (gramV6.mulVec ((evalWord6 w).mulVec baseFacet5)) i := by
  induction w with
  | nil =>
      intro i
      fin_cases i <;> decide
  | cons k rest ih =>
      simp only [evalWord6, ← Matrix.mulVec_mulVec]
      exact gramV6_mulVec_coxeter_even k ih

private lemma orthogonal_v0_parity_maximality :
    (∀ r : Fin 6 → ℤ, gram6 (simpleRoot5 0) r = 0 →
      2 * r 0 = r 1 ∧ (2 : ℤ) ∣ r 1 ∧ gram6 embCell24 r = -r 1) ∧
    (∀ r : Fin 6 → ℤ, gram6 (simpleRoot5 0) r = 0 →
      (∀ i : Fin 6, (2 : ℤ) ∣ (gramV6.mulVec r) i) → (4 : ℤ) ∣ r 1) := by
  have hRow0 : ∀ r : Fin 6 → ℤ, gram6 (simpleRoot5 0) r = 2 * r 0 - r 1 := by
    intro r
    rw [gram6_expand]
    simp only [simpleRoot5]
    norm_num
  have hCell24 : ∀ r : Fin 6 → ℤ, gram6 embCell24 r = -r 1 := by
    intro r
    rw [gram6_expand]
    simp only [embCell24, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring
  refine ⟨?_, ?_⟩
  · intro r hOrth
    have hEq : 2 * r 0 - r 1 = 0 := by rw [← hRow0 r]; exact hOrth
    refine ⟨by omega, ⟨r 0, by omega⟩, hCell24 r⟩
  · intro r hOrth hEven
    have hEq : 2 * r 0 - r 1 = 0 := by rw [← hRow0 r]; exact hOrth
    have hRow3 : (gramV6.mulVec r) 3 = -r 2 + 2 * r 3 - 2 * r 4 := by
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_six, gramV6, Matrix.of_apply,
        fin6_val0, fin6_val1, fin6_val2, fin6_val3, fin6_val4, fin6_val5]
      ring
    have hRow1 : (gramV6.mulVec r) 1 = -r 0 + 2 * r 1 - r 2 := by
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_six, gramV6, Matrix.of_apply,
        fin6_val0, fin6_val1, fin6_val2, fin6_val3, fin6_val4, fin6_val5]
      ring
    rcases hEven 3 with ⟨w3, hw3⟩
    rcases hEven 1 with ⟨w1, hw1⟩
    rw [hRow3] at hw3
    rw [hRow1] at hw1
    refine ⟨r 1 - r 3 + r 4 + w3 - w1, ?_⟩
    linarith

/--
Scope: Formalizes the exact `GL(6, ℤ)` Coxeter representation of the 5D hyperbolic honeycomb
`[3, 3, 3, 4, 3]` (`det G_v = -4`, exact signature `(5, 1)` via unit-determinant upper-triangular
rational congruence `Pᵀ G_v P = diag(2, 3/2, 4/3, 5/4, 4/5, -1)` and integer quadratic form,
all `6` reflection involutions with `det = -1`, `G_v`-preservation, and exact integer reflection
laws across `simpleRoot5 k`, all `15` Coxeter braid relations plus exact non-degeneracy order
lower bounds, base cell `c₀`, ideal cusp `v_cusp`, adjacent cell `c₁ = c₀ + n₀` with
`c₁ᵀ G_v c₁ = -4`, `cosh(d_cell) = 3 / 2`, and `exp(arcosh(3 / 2)) = φ²`), proves exact arithmetic
scale brackets for the geometric single-step warp `e^{d_cell} = φ²` evaluated at discrete
benchmark depths `ΔD = 5` (`G_N` mismatch strictly in `(1, 1.16)` under the unproved warped-brane
ansatz), `ΔD = 16` (Pati-Salam IR brane in `(10^{11}, 3 × 10^{11}) GeV`), and `D_Λ = 146`
(`φ^{292} ∈ (10^{61}, 1.1 × 10^{61})`, within `5%` of `1.028 × 10^{61}`), and proves the exact
global `[3, 4, 3, 4] ⊂ [3, 3, 3, 4, 3]` embedding on `v₀^⊥` matching
`PolarDeSitter3434CausalSetAndDTheoryQutrit.gramV` entry-for-entry with explicit Coxeter words
inside `Γ_{33343}`, `det = -1`, exact integer reflection laws across `emb3434Root i`, exact
non-degeneracy order lower bounds, embedded 24-cell `c₂₄`, and exact `2 ∣ r₁` / `4 ∣ r₁`
arithmetic parity bounds on short and long roots orthogonal to `v₀`.

Does not prove: Exhaustive Vinberg maximality proving `W_⊥(v₀) = Stab_Γ(v₀)` at index `1` across
all infinitely many elements of `Γ_{33343}`, a 5D warped-bulk Seeley-DeWitt heat-kernel derivation
of the warped spectral action, the warped-brane scale-separation ansatz itself (plugging
`w(5)⁻¹ = φ^{10}` into flat-4D `spectralPlanckMass` takes `Λ_UV = φ^{10} M_GUT` with unchanged
`α_GUT⁻¹ = 45.13`, `f₂ / f₀ = 1`, and zero bulk/KK logarithmic gauge running as an unproved
input), or dynamical selection of the discrete benchmark depths `ΔD = 5`, `ΔD = 16`, and
`D_Λ = 146`.
-/
theorem thm_fose_integer_gl6z_33343_golden_warp_and_index_one_3434_embedding :
    -- (1) Exact GL(6, Z) representation of [3, 3, 3, 4, 3] and signature (5, 1)
    (gramV6.det = -4 ∧
     gramV6ᵀ = gramV6 ∧
     congruenceP6.det = 1 ∧
     congruenceP6ᵀ * gramV6Q * congruenceP6 = Matrix.diagonal diagSig51 ∧
     (∀ i : Fin 5, 0 < diagSig51 i.castSucc) ∧
     diagSig51 5 < 0 ∧
     (∀ x : Fin 6 → ℤ,
       60 * gram6 x x =
         30 * (2 * x 0 - x 1) ^ 2 + 10 * (3 * x 1 - 2 * x 2) ^ 2 +
         5 * (4 * x 2 - 3 * x 3) ^ 2 + 3 * (5 * x 3 - 8 * x 4) ^ 2 +
         12 * (2 * x 4 - 5 * x 5) ^ 2 - 60 * (x 5) ^ 2) ∧
     (∀ k : Fin 6,
       coxeter33343Gen k ^ 2 = 1 ∧
       (coxeter33343Gen k).det = -1 ∧
       (coxeter33343Gen k)ᵀ * gramV6 * coxeter33343Gen k = gramV6) ∧
     (∀ (k : Fin 6) (x : Fin 6 → ℤ),
       gram6 (simpleRoot5 k) (simpleRoot5 k) • (coxeter33343Gen k).mulVec x =
         gram6 (simpleRoot5 k) (simpleRoot5 k) • x -
           (2 * gram6 (simpleRoot5 k) x) • simpleRoot5 k) ∧
     ((coxeter33343Gen 0 * coxeter33343Gen 1) ^ 3 = 1 ∧
      (coxeter33343Gen 1 * coxeter33343Gen 2) ^ 3 = 1 ∧
      (coxeter33343Gen 2 * coxeter33343Gen 3) ^ 3 = 1 ∧
      (coxeter33343Gen 3 * coxeter33343Gen 4) ^ 4 = 1 ∧
      (coxeter33343Gen 4 * coxeter33343Gen 5) ^ 3 = 1 ∧
      (coxeter33343Gen 0 * coxeter33343Gen 2) ^ 2 = 1 ∧
      (coxeter33343Gen 0 * coxeter33343Gen 3) ^ 2 = 1 ∧
      (coxeter33343Gen 0 * coxeter33343Gen 4) ^ 2 = 1 ∧
      (coxeter33343Gen 0 * coxeter33343Gen 5) ^ 2 = 1 ∧
      (coxeter33343Gen 1 * coxeter33343Gen 3) ^ 2 = 1 ∧
      (coxeter33343Gen 1 * coxeter33343Gen 4) ^ 2 = 1 ∧
      (coxeter33343Gen 1 * coxeter33343Gen 5) ^ 2 = 1 ∧
      (coxeter33343Gen 2 * coxeter33343Gen 4) ^ 2 = 1 ∧
      (coxeter33343Gen 2 * coxeter33343Gen 5) ^ 2 = 1 ∧
      (coxeter33343Gen 3 * coxeter33343Gen 5) ^ 2 = 1) ∧
     (coxeter33343Gen 0 * coxeter33343Gen 1 ≠ 1 ∧
      coxeter33343Gen 1 * coxeter33343Gen 2 ≠ 1 ∧
      coxeter33343Gen 2 * coxeter33343Gen 3 ≠ 1 ∧
      (coxeter33343Gen 3 * coxeter33343Gen 4) ^ 2 ≠ 1 ∧
      coxeter33343Gen 4 * coxeter33343Gen 5 ≠ 1) ∧
     (gram6 baseCell5 baseCell5 = -4 ∧
      (∀ k : Fin 5, (coxeter33343Gen k.castSucc).mulVec baseCell5 = baseCell5) ∧
      gram6 cuspNull5 cuspNull5 = 0 ∧
      (∀ k : Fin 5, (coxeter33343Gen k.succ).mulVec cuspNull5 = cuspNull5) ∧
      (coxeter33343Gen 0).mulVec cuspNull5 ≠ cuspNull5 ∧
      gram6 baseFacet5 baseFacet5 = 4 ∧
      gram6 baseCell5 adjCell5 = -6 ∧
      gram6 adjCell5 adjCell5 = -4 ∧
      adjCell5 - baseCell5 = baseFacet5 ∧
      -(gram6 baseCell5 adjCell5 : ℝ) / 4 = 3 / 2 ∧
      Real.cosh (Real.arcosh (3 / 2)) = 3 / 2 ∧
      Real.exp (Real.arcosh (3 / 2)) = (3 + Real.sqrt 5) / 2 ∧
      Real.exp (Real.arcosh (3 / 2)) = goldenRatio ^ 2)) ∧
    -- (2) Arithmetic scale brackets for the geometric single-step warp e^{d_cell} = φ²
    --     evaluated at discrete benchmark depths ΔD = 5, ΔD = 16, and D_Λ = 146
    (goldenRatio ^ 2 = goldenRatio + 1 ∧
     goldenRatio ^ 2 = (3 + Real.sqrt 5) / 2 ∧
     (2618 : ℝ) / 1000 < goldenRatio ^ 2 ∧
     goldenRatio ^ 2 < (2619 : ℝ) / 1000 ∧
     goldenRatio ^ 10 = 55 * goldenRatio + 34 ∧
     goldenRatio ^ 10 = (123 + 55 * Real.sqrt 5) / 2 ∧
     (12299 : ℝ) / 100 < goldenRatio ^ 10 ∧
     goldenRatio ^ 10 < (12300 : ℝ) / 100 ∧
     (let mPlPred := spectralPlanckMass (4513 / 100) 1 (goldenRatio ^ 10 * patiSalamGutScaleGeV)
      1 < (mPlPred / observedPlanckMassGeV) ^ 2 ∧
      (mPlPred / observedPlanckMassGeV) ^ 2 < (116 : ℝ) / 100) ∧
     ((10 : ℝ) ^ 11 <
       (observedPlanckMassGeV / Real.sqrt (4 * (4513 / 100))) / goldenRatio ^ 32 ∧
      (observedPlanckMassGeV / Real.sqrt (4 * (4513 / 100))) / goldenRatio ^ 32 <
       3 * (10 : ℝ) ^ 11) ∧
     ((10 : ℝ) ^ 61 < goldenRatio ^ 292 ∧
      goldenRatio ^ 292 < (11 : ℝ) / 10 * (10 : ℝ) ^ 61 ∧
      |goldenRatio ^ 292 / observedHubbleOverPlanckRatio - 1| < (5 : ℝ) / 100)) ∧
    -- (3) Exact global [3, 4, 3, 4] subset [3, 3, 3, 4, 3] embedding on v₀^⊥ and parity maximality
    ((∀ i : Fin 5,
      emb3434Gen i = evalWord6 (emb3434Word i) ∧
      gram6 (simpleRoot5 0) (emb3434Root i) = 0 ∧
      (emb3434Gen i).mulVec (simpleRoot5 0) = simpleRoot5 0 ∧
      (emb3434Gen i)ᵀ * gramV6 * emb3434Gen i = gramV6 ∧
      emb3434Gen i ^ 2 = 1 ∧
      (emb3434Gen i).det = -1) ∧
     (∀ (i : Fin 5) (x : Fin 6 → ℤ),
       gram6 (emb3434Root i) (emb3434Root i) • (emb3434Gen i).mulVec x =
         gram6 (emb3434Root i) (emb3434Root i) • x -
           (2 * gram6 (emb3434Root i) x) • emb3434Root i) ∧
     Matrix.of (fun i j : Fin 5 => gram6 (emb3434Root i) (emb3434Root j)) = gramV ∧
     ((emb3434Gen 0 * emb3434Gen 1) ^ 3 = 1 ∧
      (emb3434Gen 1 * emb3434Gen 2) ^ 4 = 1 ∧
      (emb3434Gen 2 * emb3434Gen 3) ^ 3 = 1 ∧
      (emb3434Gen 3 * emb3434Gen 4) ^ 4 = 1 ∧
      (emb3434Gen 0 * emb3434Gen 2) ^ 2 = 1 ∧
      (emb3434Gen 0 * emb3434Gen 3) ^ 2 = 1 ∧
      (emb3434Gen 0 * emb3434Gen 4) ^ 2 = 1 ∧
      (emb3434Gen 1 * emb3434Gen 3) ^ 2 = 1 ∧
      (emb3434Gen 1 * emb3434Gen 4) ^ 2 = 1 ∧
      (emb3434Gen 2 * emb3434Gen 4) ^ 2 = 1) ∧
     (emb3434Gen 0 * emb3434Gen 1 ≠ 1 ∧
      (emb3434Gen 1 * emb3434Gen 2) ^ 2 ≠ 1 ∧
      emb3434Gen 2 * emb3434Gen 3 ≠ 1 ∧
      (emb3434Gen 3 * emb3434Gen 4) ^ 2 ≠ 1) ∧
     (gram6 (simpleRoot5 0) embCell24 = 0 ∧
      gram6 embCell24 embCell24 = -2 ∧
      (∀ i : Fin 4, (emb3434Gen i.castSucc).mulVec embCell24 = embCell24) ∧
      gram6 embCell24 ((emb3434Gen 4).mulVec embCell24) = -6 ∧
      gram6 (simpleRoot5 0) embCusp3434 = 0 ∧
      gram6 embCusp3434 embCusp3434 = 0 ∧
      (∀ i : Fin 4, (emb3434Gen i.succ).mulVec embCusp3434 = embCusp3434)) ∧
     (∀ r : Fin 6 → ℤ, gram6 (simpleRoot5 0) r = 0 →
       2 * r 0 = r 1 ∧ (2 : ℤ) ∣ r 1 ∧ gram6 embCell24 r = -r 1) ∧
     (∀ r : Fin 6 → ℤ, gram6 (simpleRoot5 0) r = 0 →
       (∀ i : Fin 6, (2 : ℤ) ∣ (gramV6.mulVec r) i) → (4 : ℤ) ∣ r 1) ∧
     (∀ w : List (Fin 6), ∀ i : Fin 6,
       (2 : ℤ) ∣ (gramV6.mulVec ((evalWord6 w).mulVec baseFacet5)) i)) := by
  have hAnchors :
      gram6 baseCell5 baseCell5 = -4 ∧
      (∀ k : Fin 5, (coxeter33343Gen k.castSucc).mulVec baseCell5 = baseCell5) ∧
      gram6 cuspNull5 cuspNull5 = 0 ∧
      (∀ k : Fin 5, (coxeter33343Gen k.succ).mulVec cuspNull5 = cuspNull5) ∧
      (coxeter33343Gen 0).mulVec cuspNull5 ≠ cuspNull5 ∧
      gram6 baseFacet5 baseFacet5 = 4 ∧
      gram6 baseCell5 adjCell5 = -6 ∧
      gram6 adjCell5 adjCell5 = -4 ∧
      adjCell5 - baseCell5 = baseFacet5 ∧
      -(gram6 baseCell5 adjCell5 : ℝ) / 4 = 3 / 2 ∧
      Real.cosh (Real.arcosh (3 / 2)) = 3 / 2 ∧
      Real.exp (Real.arcosh (3 / 2)) = (3 + Real.sqrt 5) / 2 ∧
      Real.exp (Real.arcosh (3 / 2)) = goldenRatio ^ 2 := by
    have hPair : gram6 baseCell5 adjCell5 = -6 := by decide
    refine ⟨by decide, ?_, by decide, ?_, ?_, by decide, hPair, by decide, ?_, ?_,
      goldenRatio_algebra_and_bounds.2.2.2.2.1,
      goldenRatio_algebra_and_bounds.2.2.2.2.2.1,
      goldenRatio_algebra_and_bounds.2.2.2.2.2.2⟩
    · intro k; fin_cases k <;> (ext r; fin_cases r <;> decide)
    · intro k; fin_cases k <;> (ext r; fin_cases r <;> decide)
    · intro hEq
      have h0 := congrFun hEq 0
      revert h0; decide
    · ext r; fin_cases r <;> decide
    · rw [hPair]; norm_num
  have hEmb24 :
      gram6 (simpleRoot5 0) embCell24 = 0 ∧
      gram6 embCell24 embCell24 = -2 ∧
      (∀ i : Fin 4, (emb3434Gen i.castSucc).mulVec embCell24 = embCell24) ∧
      gram6 embCell24 ((emb3434Gen 4).mulVec embCell24) = -6 ∧
      gram6 (simpleRoot5 0) embCusp3434 = 0 ∧
      gram6 embCusp3434 embCusp3434 = 0 ∧
      (∀ i : Fin 4, (emb3434Gen i.succ).mulVec embCusp3434 = embCusp3434) := by
    refine ⟨by decide, by decide, ?_, by decide, by decide, by decide, ?_⟩
    · intro i; fin_cases i <;> (ext r; fin_cases r <;> decide)
    · intro i; fin_cases i <;> (ext r; fin_cases r <;> decide)
  exact ⟨⟨gramV6_det, gramV6_symm, congruenceP6_det, congruenceP6_diag_gramV6Q,
      diagSig51_signature.1, diagSig51_signature.2, gram6_quad_sos, coxeter33343Gen_props,
      coxeter33343Gen_reflection_law, coxeter33343_braid_relations,
      coxeter33343_order_witnesses, hAnchors⟩,
    ⟨goldenRatio_algebra_and_bounds.1, goldenRatio_algebra_and_bounds.2.1,
      goldenRatio_algebra_and_bounds.2.2.1, goldenRatio_algebra_and_bounds.2.2.2.1,
      native_golden_warp_scale_brackets.1, native_golden_warp_scale_brackets.2.1,
      native_golden_warp_scale_brackets.2.2.1, native_golden_warp_scale_brackets.2.2.2.1,
      native_golden_warp_scale_brackets.2.2.2.2.1,
      native_golden_warp_scale_brackets.2.2.2.2.2.1,
      native_golden_warp_scale_brackets.2.2.2.2.2.2⟩,
    ⟨fun i => ⟨emb3434Gen_eq_evalWord6 i, (emb3434_props_and_gram_eq.1 i).1,
        (emb3434_props_and_gram_eq.1 i).2.1, (emb3434_props_and_gram_eq.1 i).2.2.1,
        (emb3434_props_and_gram_eq.1 i).2.2.2, emb3434Gen_det i⟩,
      emb3434Gen_reflection_law, emb3434_props_and_gram_eq.2.1,
      emb3434_props_and_gram_eq.2.2, emb3434_order_witnesses, hEmb24,
      orthogonal_v0_parity_maximality.1, orthogonal_v0_parity_maximality.2,
      evalWord6_longRoot_even_covector⟩⟩

/-! ## Section 2: `32` Facets of ONE 5-Orthoplex Cell, `Cl(10)` Spinor Algebra, SM Anomalies, and `sin² θ_W = 3 / 8` -/

/-- Binary bit `k ∈ {0..4}` of a 5-bit facet mask `a : Fin 32`, in `{0, 1}`. -/
def spinorBitNat (a : Fin 32) (k : Fin 5) : ℕ :=
  (a.val / 2 ^ k.val) % 2

/-- Integer bit `b_k ∈ {0, 1}` of facet mask `a : Fin 32`. -/
def spinorBit (a : Fin 32) (k : Fin 5) : ℤ :=
  (spinorBitNat a k : ℤ)

/-- Spinor weight sign vector `ε_a(k) = 1 - 2 b_k ∈ {+1, -1}` (`0 ↦ +1`, `1 ↦ -1`). -/
def spinorSigns (a : Fin 32) (k : Fin 5) : ℤ :=
  1 - 2 * spinorBit a k

/-- Hamming weight `popcount(a) = ∑_{k=0}^4 b_k ∈ {0..5}`. -/
def spinorPopcount (a : Fin 32) : ℕ :=
  ∑ k : Fin 5, spinorBitNat a k

/-- Even-parity predicate distinguishing `16_L` (`true`) from `16_R` (`false`). -/
def isEvenSpinor (a : Fin 32) : Bool :=
  spinorPopcount a % 2 == 0

/-- Exact chirality eigenvalue `χ_a = (-1)^{popcount(a)} ∈ {+1, -1}`. -/
def chiralitySign (a : Fin 32) : ℤ :=
  if isEvenSpinor a then 1 else -1

/-- The `16` even-parity facets (`16_L`) of the base 5-orthoplex cell `c₀`. -/
def evenSpinor16L : Finset (Fin 32) :=
  Finset.univ.filter fun a => isEvenSpinor a = true

/-- The `16` odd-parity facets (`16_R`) of the base 5-orthoplex cell `c₀`. -/
def oddSpinor16R : Finset (Fin 32) :=
  Finset.univ.filter fun a => isEvenSpinor a = false

/-- Explicit `W(B₅)`-equivariant bijection mapping each 5-bit spinor mask `a : Fin 32` to its
    exact `GL(6, ℤ)` facet normal `n_a ∈ W(B₅) · n₀` of the base 5-orthoplex cell `c₀`. -/
def orthoplexFacet32 (a : Fin 32) : Fin 6 → ℤ :=
  let b0 := spinorBit a 0
  let b1 := spinorBit a 1
  let b2 := spinorBit a 2
  let b3 := spinorBit a 3
  let b4 := spinorBit a 4
  ![2 * b0,
    2 * (b0 + b1),
    2 * (b0 + b1 + b2),
    2 * (b0 + b1 + b2 + b3),
    b0 + b1 + b2 + b3 + b4,
    1]

/-- Flip bit `k : Fin 5` of a 5-bit mask `a : Fin 32` (`a ↦ a ⊕ 2^k`). -/
def bitFlip (k : Fin 5) (a : Fin 32) : Fin 32 :=
  if h : spinorBitNat a k = 0 then
    ⟨a.val + 2 ^ k.val, by
      have ha : a.val < 32 := a.isLt
      unfold spinorBitNat at h
      fin_cases k <;> dsimp only at h ⊢ <;> omega⟩
  else
    ⟨a.val - 2 ^ k.val, lt_of_le_of_lt (Nat.sub_le _ _) a.isLt⟩

/-- Simple `W(B₅)` reflection action on 5-bit facet masks `Fin 32`:
    `k = 0..3` swaps bits `k` and `k + 1`, and `k = 4` flips bit `4`. -/
def wb5BitAction (k : Fin 5) (a : Fin 32) : Fin 32 :=
  if h4 : k.val = 4 then
    bitFlip 4 a
  else
    let kA : Fin 5 := k
    let kB : Fin 5 := ⟨k.val + 1, by have := k.isLt; omega⟩
    if spinorBitNat a kA = spinorBitNat a kB then a else bitFlip kA (bitFlip kB a)

/-- Explicit `W(B₅)` Coxeter word flipping bit `k ∈ {0..4}` (each contains `s₄` exactly once). -/
def wb5FlipBitWord : Fin 5 → List (Fin 5)
  | 0 => [0, 1, 2, 3, 4, 3, 2, 1, 0]
  | 1 => [1, 2, 3, 4, 3, 2, 1]
  | 2 => [2, 3, 4, 3, 2]
  | 3 => [3, 4, 3]
  | 4 => [4]

/-- Explicit `W(B₅)` Coxeter word mapping `baseFacet5` to `orthoplexFacet32 a`. -/
def wb5WordForFacet (a : Fin 32) : List (Fin 5) :=
  (if spinorBitNat a 0 = 1 then wb5FlipBitWord 0 else []) ++
  (if spinorBitNat a 1 = 1 then wb5FlipBitWord 1 else []) ++
  (if spinorBitNat a 2 = 1 then wb5FlipBitWord 2 else []) ++
  (if spinorBitNat a 3 = 1 then wb5FlipBitWord 3 else []) ++
  (if spinorBitNat a 4 = 1 then wb5FlipBitWord 4 else [])

/-- The `10` vertices (`±e_k`) of the 5-orthoplex realizing the `10_v` vector weights of `Spin(10)`. -/
def orthoplexVertex10 (v : Fin 5 × Bool) : Fin 5 → ℤ :=
  fun i => if i = v.1 then (if v.2 then 1 else -1) else 0

/-- Index type for the `40` nonzero `D₅` root edges `(±e_a ± e_b, a < b)` of the 5-orthoplex. -/
abbrev D5EdgeIndex := { p : Fin 5 × Fin 5 // p.1 < p.2 } × Bool × Bool

/-- The `40` `D₅ = so(10)` root edges `±e_a ± e_b` (`a < b`) connecting non-antipodal `10_v` vertices. -/
def d5EdgeRoot40 (e : D5EdgeIndex) : Fin 5 → ℤ :=
  fun i =>
    orthoplexVertex10 (e.1.1.1, e.2.1) i + orthoplexVertex10 (e.1.1.2, e.2.2) i

/-- Jordan-Wigner parity string `∏_{j < k} ε_a(j) ∈ {+1, -1}` for Clifford generators at site `k`. -/
def jwSign (k : Fin 5) (a : Fin 32) : ℤ :=
  ∏ j : Fin 5, if j < k then spinorSigns a j else 1

/-- Nonzero monomial-matrix coefficient of `Γ_{2k}` (`isY = false`) or `Γ_{2k+1}` (`isY = true`)
    in column `col : Fin 32`. -/
def gammaCoeff (k : Fin 5) (isY : Bool) (col : Fin 32) : ℂ :=
  if isY then
    Complex.I * ((jwSign k col * spinorSigns col k : ℤ) : ℂ)
  else
    (jwSign k col : ℂ)

/-- Explicit `10` Hermitian `32 × 32` `Cl(10)` Jordan-Wigner Clifford matrices `Γ₀..Γ₉` on `ℂ³²`:
    `Γ_{2k} = Z^{⊗k} ⊗ X ⊗ I^{⊗(4-k)}` and `Γ_{2k+1} = Z^{⊗k} ⊗ Y ⊗ I^{⊗(4-k)}`. -/
def cliffordGamma (A : Fin 10) : Matrix (Fin 32) (Fin 32) ℂ :=
  let k : Fin 5 := ⟨A.val / 2, by omega⟩
  let isY : Bool := A.val % 2 == 1
  Matrix.of fun row col =>
    if row = bitFlip k col then gammaCoeff k isY col else 0

/-- Diagonal chirality operator `Γ_χ = diag((-1)^{popcount(a)})` (`+1` on `16_L`, `-1` on `16_R`). -/
def cliffordChirality : Matrix (Fin 32) (Fin 32) ℂ :=
  Matrix.diagonal fun a : Fin 32 => (chiralitySign a : ℂ)

/-- Cartan subalgebra generator `H_k = (1 / (4 i)) [Γ_{2k}, Γ_{2k+1}] ∈ so(10) ⊂ Cl(10)`. -/
def cartanHMat (k : Fin 5) : Matrix (Fin 32) (Fin 32) ℂ :=
  let gX := cliffordGamma ⟨2 * k.val, by omega⟩
  let gY := cliffordGamma ⟨2 * k.val + 1, by omega⟩
  (-Complex.I / 4) • (gX * gY - gY * gX)

/-- Weak isospin eigenvalue `T_{3L}(a) = (H₃ - H₄) / 2 = (ε₃ - ε₄) / 4` on facet `a : Fin 32`. -/
def cartanT3L (a : Fin 32) : ℚ :=
  (spinorSigns a 3 - spinorSigns a 4 : ℚ) / 4

/-- Right-handed weak isospin `T_{3R}(a) = (H₃ + H₄) / 2 = (ε₃ + ε₄) / 4` on facet `a : Fin 32`. -/
def cartanT3R (a : Fin 32) : ℚ :=
  (spinorSigns a 3 + spinorSigns a 4 : ℚ) / 4

/-- Baryon minus lepton charge `(B - L)(a) = (2 / 3) (H₀ + H₁ + H₂) = (ε₀ + ε₁ + ε₂) / 3`. -/
def cartanBL (a : Fin 32) : ℚ :=
  (spinorSigns a 0 + spinorSigns a 1 + spinorSigns a 2 : ℚ) / 3

/-- Standard Model hypercharge `Y(a) = T_{3R}(a) + (B - L)(a) / 2`. -/
def cartanY (a : Fin 32) : ℚ :=
  cartanT3R a + cartanBL a / 2

/-- Electric charge `Q(a) = T_{3L}(a) + Y(a)`. -/
def cartanQ (a : Fin 32) : ℚ :=
  cartanT3L a + cartanY a

/-- Color Cartan generator `T_{3C}(a) = (H₁ - H₀) / 2 = (ε₁ - ε₀) / 4` inside `SU(3)_C`. -/
def cartanT3C (a : Fin 32) : ℚ :=
  (spinorSigns a 1 - spinorSigns a 0 : ℚ) / 4

private lemma spinorBitNat_lt_two (a : Fin 32) (k : Fin 5) : spinorBitNat a k < 2 :=
  Nat.mod_lt _ (by decide)

private lemma spinorSigns_eq_one_or_neg_one (a : Fin 32) (k : Fin 5) :
    spinorSigns a k = 1 ∨ spinorSigns a k = -1 := by
  have hlt := spinorBitNat_lt_two a k
  have h01 : spinorBitNat a k = 0 ∨ spinorBitNat a k = 1 := by omega
  rcases h01 with h | h <;> simp [spinorSigns, spinorBit, h]

private lemma spinorSigns_sq (a : Fin 32) (k : Fin 5) : spinorSigns a k * spinorSigns a k = 1 := by
  rcases spinorSigns_eq_one_or_neg_one a k with h | h <;> simp [h]

private lemma bitFlip_invol (k : Fin 5) (a : Fin 32) : bitFlip k (bitFlip k a) = a := by
  revert k a; decide

private lemma bitFlip_comm (k₁ k₂ : Fin 5) (a : Fin 32) :
    bitFlip k₁ (bitFlip k₂ a) = bitFlip k₂ (bitFlip k₁ a) := by
  revert k₁ k₂ a; decide

private lemma spinorSigns_bitFlip (m k : Fin 5) (a : Fin 32) :
    spinorSigns (bitFlip m a) k = if m = k then -spinorSigns a k else spinorSigns a k := by
  revert m k a; decide

private lemma jwSign_sq (k : Fin 5) (a : Fin 32) : jwSign k a * jwSign k a = 1 := by
  unfold jwSign
  rw [← Finset.prod_mul_distrib]
  apply Finset.prod_eq_one
  intro j _
  split_ifs
  · exact spinorSigns_sq a j
  · ring

private lemma jwSign_bitFlip (m k : Fin 5) (a : Fin 32) :
    jwSign k (bitFlip m a) = if m < k then -jwSign k a else jwSign k a := by
  revert m k a; decide

private lemma chiralitySign_eq_prod (a : Fin 32) :
    chiralitySign a = ∏ k : Fin 5, spinorSigns a k := by
  revert a; decide

private lemma chiralitySign_sq (a : Fin 32) : chiralitySign a * chiralitySign a = 1 := by
  unfold chiralitySign
  cases isEvenSpinor a <;> decide

private lemma chiralitySign_bitFlip (k : Fin 5) (a : Fin 32) :
    chiralitySign (bitFlip k a) = -chiralitySign a := by
  revert k a; decide

private lemma orthoplexFacet32_gram_formula (a b : Fin 32) :
    gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) =
      (∑ k : Fin 5, spinorSigns a k * spinorSigns b k) - 1 := by
  rw [gram6_expand, Fin.sum_univ_five]
  simp only [orthoplexFacet32, spinorSigns, Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.cons_val]
  ring

private lemma orthoplexFacet32_norm_and_cell_pair (a : Fin 32) :
    gram6 (orthoplexFacet32 a) (orthoplexFacet32 a) = 4 ∧
    gram6 baseCell5 (orthoplexFacet32 a) = -2 := by
  constructor
  · rw [orthoplexFacet32_gram_formula, Fin.sum_univ_five]
    simp only [spinorSigns_sq]
    norm_num
  · rw [gram6_expand]
    simp only [baseCell5, orthoplexFacet32, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val]
    ring

private lemma orthoplexFacet32_injective : Function.Injective orthoplexFacet32 := by
  intro a b hEq
  have h0 := congrFun hEq 0
  have h1 := congrFun hEq 1
  have h2 := congrFun hEq 2
  have h3 := congrFun hEq 3
  have h4 := congrFun hEq 4
  simp only [orthoplexFacet32, spinorBit, Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.cons_val] at h0 h1 h2 h3 h4
  have hb0 : a.val % 2 = b.val % 2 := by
    have : spinorBitNat a 0 = spinorBitNat b 0 := by omega
    simpa [spinorBitNat] using this
  have hb1 : (a.val / 2) % 2 = (b.val / 2) % 2 := by
    have : spinorBitNat a 1 = spinorBitNat b 1 := by omega
    simpa [spinorBitNat] using this
  have hb2 : (a.val / 4) % 2 = (b.val / 4) % 2 := by
    have : spinorBitNat a 2 = spinorBitNat b 2 := by omega
    simpa [spinorBitNat] using this
  have hb3 : (a.val / 8) % 2 = (b.val / 8) % 2 := by
    have : spinorBitNat a 3 = spinorBitNat b 3 := by omega
    simpa [spinorBitNat] using this
  have hb4 : (a.val / 16) % 2 = (b.val / 16) % 2 := by
    have : spinorBitNat a 4 = spinorBitNat b 4 := by omega
    simpa [spinorBitNat] using this
  apply Fin.ext
  have ha : a.val < 32 := a.isLt
  have hb : b.val < 32 := b.isLt
  omega

private lemma spinorBit_wb5BitAction :
    (∀ a : Fin 32,
      spinorBit (wb5BitAction 0 a) 0 = spinorBit a 1 ∧
      spinorBit (wb5BitAction 0 a) 1 = spinorBit a 0 ∧
      spinorBit (wb5BitAction 0 a) 2 = spinorBit a 2 ∧
      spinorBit (wb5BitAction 0 a) 3 = spinorBit a 3 ∧
      spinorBit (wb5BitAction 0 a) 4 = spinorBit a 4) ∧
    (∀ a : Fin 32,
      spinorBit (wb5BitAction 1 a) 0 = spinorBit a 0 ∧
      spinorBit (wb5BitAction 1 a) 1 = spinorBit a 2 ∧
      spinorBit (wb5BitAction 1 a) 2 = spinorBit a 1 ∧
      spinorBit (wb5BitAction 1 a) 3 = spinorBit a 3 ∧
      spinorBit (wb5BitAction 1 a) 4 = spinorBit a 4) ∧
    (∀ a : Fin 32,
      spinorBit (wb5BitAction 2 a) 0 = spinorBit a 0 ∧
      spinorBit (wb5BitAction 2 a) 1 = spinorBit a 1 ∧
      spinorBit (wb5BitAction 2 a) 2 = spinorBit a 3 ∧
      spinorBit (wb5BitAction 2 a) 3 = spinorBit a 2 ∧
      spinorBit (wb5BitAction 2 a) 4 = spinorBit a 4) ∧
    (∀ a : Fin 32,
      spinorBit (wb5BitAction 3 a) 0 = spinorBit a 0 ∧
      spinorBit (wb5BitAction 3 a) 1 = spinorBit a 1 ∧
      spinorBit (wb5BitAction 3 a) 2 = spinorBit a 2 ∧
      spinorBit (wb5BitAction 3 a) 3 = spinorBit a 4 ∧
      spinorBit (wb5BitAction 3 a) 4 = spinorBit a 3) ∧
    (∀ a : Fin 32,
      spinorBit (wb5BitAction 4 a) 0 = spinorBit a 0 ∧
      spinorBit (wb5BitAction 4 a) 1 = spinorBit a 1 ∧
      spinorBit (wb5BitAction 4 a) 2 = spinorBit a 2 ∧
      spinorBit (wb5BitAction 4 a) 3 = spinorBit a 3 ∧
      spinorBit (wb5BitAction 4 a) 4 = 1 - spinorBit a 4) := by
  exact ⟨by decide, by decide, by decide, by decide, by decide⟩

private lemma orthoplexFacet32_wb5_equivariant (k : Fin 5) (a : Fin 32) :
    (coxeter33343Gen k.castSucc).mulVec (orthoplexFacet32 a) =
      orthoplexFacet32 (wb5BitAction k a) := by
  fin_cases k
  · rcases spinorBit_wb5BitAction.1 a with ⟨h0, h1, h2, h3, h4⟩
    change (coxeter33343Gen 0).mulVec (orthoplexFacet32 a) = orthoplexFacet32 (wb5BitAction 0 a)
    rw [coxeter33343_mulVec_0]
    refine fin6_fun_ext ?_ ?_ ?_ ?_ ?_ (by simp only [orthoplexFacet32, Matrix.cons_val])
    all_goals
      simp only [orthoplexFacet32, h0, h1, h2, h3, h4, Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.cons_val]
      ring
  · rcases spinorBit_wb5BitAction.2.1 a with ⟨h0, h1, h2, h3, h4⟩
    change (coxeter33343Gen 1).mulVec (orthoplexFacet32 a) = orthoplexFacet32 (wb5BitAction 1 a)
    rw [coxeter33343_mulVec_1]
    refine fin6_fun_ext
      (by simp only [orthoplexFacet32, h0, Matrix.cons_val_zero])
      ?_ ?_ ?_ ?_
      (by simp only [orthoplexFacet32, Matrix.cons_val])
    all_goals
      simp only [orthoplexFacet32, h0, h1, h2, h3, h4, Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.cons_val]
      ring
  · rcases spinorBit_wb5BitAction.2.2.1 a with ⟨h0, h1, h2, h3, h4⟩
    change (coxeter33343Gen 2).mulVec (orthoplexFacet32 a) = orthoplexFacet32 (wb5BitAction 2 a)
    rw [coxeter33343_mulVec_2]
    refine fin6_fun_ext
      (by simp only [orthoplexFacet32, h0, Matrix.cons_val_zero])
      (by simp only [orthoplexFacet32, h0, h1, Matrix.cons_val_one, Matrix.cons_val_zero])
      ?_ ?_ ?_
      (by simp only [orthoplexFacet32, Matrix.cons_val])
    all_goals
      simp only [orthoplexFacet32, h0, h1, h2, h3, h4, Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.cons_val]
      ring
  · rcases spinorBit_wb5BitAction.2.2.2.1 a with ⟨h0, h1, h2, h3, h4⟩
    change (coxeter33343Gen 3).mulVec (orthoplexFacet32 a) = orthoplexFacet32 (wb5BitAction 3 a)
    rw [coxeter33343_mulVec_3]
    refine fin6_fun_ext
      (by simp only [orthoplexFacet32, h0, Matrix.cons_val_zero])
      (by simp only [orthoplexFacet32, h0, h1, Matrix.cons_val_one, Matrix.cons_val_zero])
      (by simp only [orthoplexFacet32, h0, h1, h2, Matrix.cons_val])
      ?_ ?_
      (by simp only [orthoplexFacet32, Matrix.cons_val])
    all_goals
      simp only [orthoplexFacet32, h0, h1, h2, h3, h4, Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.cons_val]
      ring
  · rcases spinorBit_wb5BitAction.2.2.2.2 a with ⟨h0, h1, h2, h3, h4⟩
    change (coxeter33343Gen 4).mulVec (orthoplexFacet32 a) = orthoplexFacet32 (wb5BitAction 4 a)
    rw [coxeter33343_mulVec_4]
    refine fin6_fun_ext
      (by simp only [orthoplexFacet32, h0, Matrix.cons_val_zero])
      (by simp only [orthoplexFacet32, h0, h1, Matrix.cons_val_one, Matrix.cons_val_zero])
      (by simp only [orthoplexFacet32, h0, h1, h2, Matrix.cons_val])
      (by simp only [orthoplexFacet32, h0, h1, h2, h3, Matrix.cons_val])
      ?_
      (by simp only [orthoplexFacet32, Matrix.cons_val])
    simp only [orthoplexFacet32, h0, h1, h2, h3, h4, Matrix.cons_val]
    ring

private lemma evalWord6_wb5FlipBitWord (k : Fin 5) (a : Fin 32) :
    (evalWord6 ((wb5FlipBitWord k).map Fin.castSucc)).mulVec (orthoplexFacet32 a) =
      orthoplexFacet32 (bitFlip k a) := by
  fin_cases k
  · simp only [wb5FlipBitWord, List.map_cons, List.map_nil, evalWord6, Matrix.mul_one,
      ← Matrix.mulVec_mulVec, orthoplexFacet32_wb5_equivariant]
    fin_cases a <;> rfl
  · simp only [wb5FlipBitWord, List.map_cons, List.map_nil, evalWord6, Matrix.mul_one,
      ← Matrix.mulVec_mulVec, orthoplexFacet32_wb5_equivariant]
    fin_cases a <;> rfl
  · simp only [wb5FlipBitWord, List.map_cons, List.map_nil, evalWord6, Matrix.mul_one,
      ← Matrix.mulVec_mulVec, orthoplexFacet32_wb5_equivariant]
    fin_cases a <;> rfl
  · simp only [wb5FlipBitWord, List.map_cons, List.map_nil, evalWord6, Matrix.mul_one,
      ← Matrix.mulVec_mulVec, orthoplexFacet32_wb5_equivariant]
    fin_cases a <;> rfl
  · simp only [wb5FlipBitWord, List.map_cons, List.map_nil, evalWord6, Matrix.mul_one,
      orthoplexFacet32_wb5_equivariant]
    rfl

private lemma orthoplexFacet32_in_wb5_orbit (a : Fin 32) :
    (evalWord6 ((wb5WordForFacet a).map Fin.castSucc)).mulVec baseFacet5 = orthoplexFacet32 a := by
  have hBase : baseFacet5 = orthoplexFacet32 0 := by ext r; fin_cases r <;> decide
  rw [hBase]
  unfold wb5WordForFacet
  simp only [List.map_append, evalWord6_append, ← Matrix.mulVec_mulVec]
  have hStep : ∀ (k : Fin 5) (b : Fin 32),
      (evalWord6 ((if spinorBitNat a k = 1 then wb5FlipBitWord k else []).map Fin.castSucc)).mulVec
        (orthoplexFacet32 b) =
      orthoplexFacet32 (if spinorBitNat a k = 1 then bitFlip k b else b) := by
    intro k b
    split_ifs
    · exact evalWord6_wb5FlipBitWord k b
    · simp [evalWord6]
  rw [hStep 4 0, hStep 3, hStep 2, hStep 1, hStep 0]
  congr 1
  fin_cases a <;> decide

private lemma orthoplexFacet32_q5_structure :
    evenSpinor16L.card = 16 ∧
    oddSpinor16R.card = 16 ∧
    (∀ a b : Fin 32,
      gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) = 2 ↔
        (Finset.univ.filter fun k : Fin 5 => spinorSigns a k ≠ spinorSigns b k).card = 1) ∧
    (∀ a : Fin 32,
      (Finset.univ.filter fun b : Fin 32 =>
        gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) = 2).card = 5) ∧
    (Finset.univ.filter fun p : Fin 32 × Fin 32 =>
      p.1.val < p.2.val ∧ gram6 (orthoplexFacet32 p.1) (orthoplexFacet32 p.2) = 2).card = 80 ∧
    (∀ a b : Fin 32,
      gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) = 2 →
        chiralitySign a = -chiralitySign b) := by
  have hEvenCard : evenSpinor16L.card = 16 := by decide
  have hOddCard : oddSpinor16R.card = 16 := by decide
  have hHamming : ∀ a b : Fin 32,
      gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) = 2 ↔
        (Finset.univ.filter fun k : Fin 5 => spinorSigns a k ≠ spinorSigns b k).card = 1 := by
    intro a b
    rw [orthoplexFacet32_gram_formula]
    have hTerm : ∀ k : Fin 5,
        spinorSigns a k * spinorSigns b k =
          1 - 2 * (if spinorSigns a k ≠ spinorSigns b k then (1 : ℤ) else 0) := by
      intro k
      have ha := spinorSigns_eq_one_or_neg_one a k
      have hb := spinorSigns_eq_one_or_neg_one b k
      rcases ha with ha | ha <;> rcases hb with hb | hb <;> simp [ha, hb]
    have hSum : (∑ k : Fin 5, spinorSigns a k * spinorSigns b k) =
        5 - 2 * ((Finset.univ.filter fun k : Fin 5 => spinorSigns a k ≠ spinorSigns b k).card : ℤ) := by
      simp_rw [hTerm]
      rw [Finset.sum_sub_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
        ← Finset.mul_sum, Finset.sum_boole]
      norm_num
    rw [hSum]
    omega
  have hAdjBitFlip : ∀ a b : Fin 32,
      gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) = 2 ↔ ∃ k : Fin 5, b = bitFlip k a := by
    intro a b
    rw [hHamming]
    constructor
    · intro hCard
      rcases Finset.card_eq_one.mp hCard with ⟨k, hk⟩
      refine ⟨k, ?_⟩
      have hBits : ∀ j : Fin 5, spinorSigns b j = spinorSigns (bitFlip k a) j := by
        intro j
        rw [spinorSigns_bitFlip]
        by_cases hjk : k = j
        · subst hjk
          have hMem : k ∈ Finset.univ.filter (fun j : Fin 5 => spinorSigns a j ≠ spinorSigns b j) := by
            rw [hk]; exact Finset.mem_singleton_self k
          have hNe : spinorSigns a k ≠ spinorSigns b k := (Finset.mem_filter.mp hMem).2
          have ha := spinorSigns_eq_one_or_neg_one a k
          have hb := spinorSigns_eq_one_or_neg_one b k
          rcases ha with ha | ha <;> rcases hb with hb | hb <;> simp_all
        · have hNotMem :
              j ∉ Finset.univ.filter (fun j : Fin 5 => spinorSigns a j ≠ spinorSigns b j) := by
            rw [hk]; simp [Ne.symm hjk]
          have hEq : spinorSigns a j = spinorSigns b j := by
            by_contra hNe
            exact hNotMem (Finset.mem_filter.mpr ⟨Finset.mem_univ j, hNe⟩)
          simp [hjk, hEq]
      apply orthoplexFacet32_injective
      have hBitEq : ∀ j : Fin 5, spinorBit b j = spinorBit (bitFlip k a) j := by
        intro j
        have := hBits j
        unfold spinorSigns at this
        omega
      simp only [orthoplexFacet32, hBitEq 0, hBitEq 1, hBitEq 2, hBitEq 3, hBitEq 4]
    · rintro ⟨k, rfl⟩
      have hFilt :
          (Finset.univ.filter fun j : Fin 5 => spinorSigns a j ≠ spinorSigns (bitFlip k a) j) = {k} := by
        ext j
        simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_singleton,
          spinorSigns_bitFlip]
        by_cases hkj : k = j
        · subst hkj
          have ha := spinorSigns_eq_one_or_neg_one a k
          rcases ha with ha | ha <;> simp [ha]
        · simp [hkj, Ne.symm hkj]
      rw [hFilt, Finset.card_singleton]
  have hDeg5 : ∀ a : Fin 32,
      (Finset.univ.filter fun b : Fin 32 =>
        gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) = 2).card = 5 := by
    intro a
    have hEqImg :
        (Finset.univ.filter fun b : Fin 32 =>
          gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) = 2) =
          Finset.univ.image (fun k : Fin 5 => bitFlip k a) := by
      ext b
      simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_image, hAdjBitFlip,
        eq_comm]
    rw [hEqImg, Finset.card_image_of_injective]
    · simp
    · intro k₁ k₂ hEq
      have hS := congrArg (fun x => spinorSigns x k₁) hEq
      rw [spinorSigns_bitFlip, spinorSigns_bitFlip] at hS
      simp only [↓reduceIte] at hS
      by_contra hNe
      have hNe' : k₂ ≠ k₁ := Ne.symm hNe
      simp only [hNe', ↓reduceIte] at hS
      rcases spinorSigns_eq_one_or_neg_one a k₁ with ha | ha <;> omega
  have hRidges80 :
      (Finset.univ.filter fun p : Fin 32 × Fin 32 =>
        p.1.val < p.2.val ∧ gram6 (orthoplexFacet32 p.1) (orthoplexFacet32 p.2) = 2).card = 80 := by
    let S := Finset.univ.filter fun p : Fin 32 × Fin 32 =>
      gram6 (orthoplexFacet32 p.1) (orthoplexFacet32 p.2) = 2
    let Slt := Finset.univ.filter fun p : Fin 32 × Fin 32 =>
      p.1.val < p.2.val ∧ gram6 (orthoplexFacet32 p.1) (orthoplexFacet32 p.2) = 2
    let Sgt := Finset.univ.filter fun p : Fin 32 × Fin 32 =>
      p.2.val < p.1.val ∧ gram6 (orthoplexFacet32 p.1) (orthoplexFacet32 p.2) = 2
    have hSymm : ∀ a b : Fin 32,
        gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) =
          gram6 (orthoplexFacet32 b) (orthoplexFacet32 a) := by
      intro a b
      rw [orthoplexFacet32_gram_formula, orthoplexFacet32_gram_formula]
      congr 1
      apply Finset.sum_congr rfl
      intro k _; ring
    have hSCard : S.card = 160 := by
      have hSigma : S.card = ∑ a : Fin 32,
          (Finset.univ.filter fun b : Fin 32 =>
            gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) = 2).card := by
        simp only [S, Finset.card_filter]
        rw [Fintype.sum_prod_type]
      rw [hSigma]
      simp [hDeg5]
    have hUnion : S = Slt ∪ Sgt := by
      ext ⟨a, b⟩
      simp only [S, Slt, Sgt, Finset.mem_union, Finset.mem_filter, Finset.mem_univ, true_and]
      constructor
      · intro h2
        have hNe : a ≠ b := by
          rintro rfl
          have h4 := (orthoplexFacet32_norm_and_cell_pair a).1
          omega
        have hValNe : a.val ≠ b.val := fun h => hNe (Fin.ext h)
        rcases lt_or_gt_of_ne hValNe with hLt | hGt
        · exact Or.inl ⟨hLt, h2⟩
        · exact Or.inr ⟨hGt, h2⟩
      · rintro (⟨_, h2⟩ | ⟨_, h2⟩) <;> exact h2
    have hDisj : Disjoint Slt Sgt := by
      rw [Finset.disjoint_left]
      intro ⟨a, b⟩ h1 h2
      simp only [Slt, Sgt, Finset.mem_filter, Finset.mem_univ, true_and] at h1 h2
      omega
    have hSwapCard : Sgt.card = Slt.card := by
      have hImg : Sgt = Slt.image Prod.swap := by
        ext ⟨a, b⟩
        simp only [Slt, Sgt, Finset.mem_image, Finset.mem_filter, Finset.mem_univ, true_and,
          Prod.exists, Prod.swap_prod_mk, Prod.mk.injEq]
        constructor
        · intro ⟨hLt, h2⟩
          exact ⟨b, a, ⟨hLt, by rwa [hSymm]⟩, rfl, rfl⟩
        · rintro ⟨x, y, ⟨hLt, h2⟩, rfl, rfl⟩
          exact ⟨hLt, by rwa [hSymm]⟩
      rw [hImg, Finset.card_image_of_injective _ Prod.swap_injective]
    have hSumCard : S.card = Slt.card + Sgt.card := by
      rw [hUnion, Finset.card_union_of_disjoint hDisj]
    change Slt.card = 80
    omega
  have hBipartite : ∀ a b : Fin 32,
      gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) = 2 →
        chiralitySign a = -chiralitySign b := by
    intro a b h2
    rcases (hAdjBitFlip a b).mp h2 with ⟨k, rfl⟩
    rw [chiralitySign_bitFlip, neg_neg]
  exact ⟨hEvenCard, hOddCard, hHamming, hDeg5, hRidges80, hBipartite⟩

private lemma orthoplex_vertices_and_d5_edges :
    Function.Injective orthoplexVertex10 ∧
    Fintype.card (Fin 5 × Bool) = 10 ∧
    (∀ v : Fin 5 × Bool, orthoplexVertex10 v ⬝ᵥ orthoplexVertex10 v = 1) ∧
    Function.Injective d5EdgeRoot40 ∧
    Fintype.card D5EdgeIndex = 40 ∧
    (∀ e : D5EdgeIndex, d5EdgeRoot40 e ⬝ᵥ d5EdgeRoot40 e = 2) ∧
    40 + 5 = 45 := by
  refine ⟨?_, by decide, ?_, ?_, by decide, ?_, rfl⟩
  · intro ⟨i₁, s₁⟩ ⟨i₂, s₂⟩ hEq
    have hAt := congrFun hEq i₁
    simp only [orthoplexVertex10, ↓reduceIte] at hAt
    by_cases hij : i₁ = i₂
    · subst hij
      simp only [↓reduceIte] at hAt
      cases s₁ <;> cases s₂ <;> simp_all
    · simp only [hij, ↓reduceIte] at hAt
      cases s₁ <;> simp_all
  · intro ⟨i, s⟩
    simp only [dotProduct, orthoplexVertex10]
    rw [Finset.sum_eq_single i]
    · simp only [↓reduceIte]
      cases s <;> norm_num
    · intro j _ hj; simp [hj]
    · intro hi; exact absurd (Finset.mem_univ i) hi
  · intro ⟨⟨⟨a₁, b₁⟩, h₁⟩, s₁, t₁⟩ ⟨⟨⟨a₂, b₂⟩, h₂⟩, s₂, t₂⟩ hEq
    have hEval : ∀ (a b : Fin 5) (hab : a < b) (s t : Bool) (i : Fin 5),
        d5EdgeRoot40 (⟨(a, b), hab⟩, s, t) i =
          (if i = a then (if s then 1 else -1) else 0) +
          (if i = b then (if t then 1 else -1) else 0) := fun _ _ _ _ _ _ => rfl
    have hNz1 : ∀ i : Fin 5, d5EdgeRoot40 (⟨(a₁, b₁), h₁⟩, s₁, t₁) i ≠ 0 ↔ i = a₁ ∨ i = b₁ := by
      intro i
      rw [hEval]
      have hab : a₁ ≠ b₁ := ne_of_lt h₁
      by_cases hia : i = a₁
      · subst hia; simp [hab]; cases s₁ <;> decide
      · by_cases hib : i = b₁
        · subst hib; simp [hia]; cases t₁ <;> decide
        · simp [hia, hib]
    have hNz2 : ∀ i : Fin 5, d5EdgeRoot40 (⟨(a₂, b₂), h₂⟩, s₂, t₂) i ≠ 0 ↔ i = a₂ ∨ i = b₂ := by
      intro i
      rw [hEval]
      have hab : a₂ ≠ b₂ := ne_of_lt h₂
      by_cases hia : i = a₂
      · subst hia; simp [hab]; cases s₂ <;> decide
      · by_cases hib : i = b₂
        · subst hib; simp [hia]; cases t₂ <;> decide
        · simp [hia, hib]
    have hPairEq : a₁ = a₂ ∧ b₁ = b₂ := by
      have ha1 : a₁ = a₂ ∨ a₁ = b₂ := (hNz2 a₁).mp (by rw [← hEq]; exact (hNz1 a₁).mpr (Or.inl rfl))
      have hb1 : b₁ = a₂ ∨ b₁ = b₂ := (hNz2 b₁).mp (by rw [← hEq]; exact (hNz1 b₁).mpr (Or.inr rfl))
      have hlt1 : a₁.val < b₁.val := h₁
      have hlt2 : a₂.val < b₂.val := h₂
      rcases ha1 with rfl | rfl <;> rcases hb1 with rfl | rfl
      · exact absurd rfl (ne_of_lt h₁)
      · exact ⟨rfl, rfl⟩
      · omega
      · exact absurd rfl (ne_of_lt h₁)
    rcases hPairEq with ⟨rfl, rfl⟩
    have hAtA := congrFun hEq a₁
    have hAtB := congrFun hEq b₁
    have hab : a₁ ≠ b₁ := ne_of_lt h₁
    simp only [d5EdgeRoot40, orthoplexVertex10, ↓reduceIte, hab, Ne.symm hab,
      add_zero, zero_add] at hAtA hAtB
    have hs : s₁ = s₂ := by cases s₁ <;> cases s₂ <;> simp_all
    have ht : t₁ = t₂ := by cases t₁ <;> cases t₂ <;> simp_all
    subst hs; subst ht; rfl
  · intro ⟨⟨⟨a, b⟩, hab⟩, s, t⟩
    have hne : a ≠ b := ne_of_lt hab
    simp only [dotProduct, d5EdgeRoot40, orthoplexVertex10]
    rw [Finset.sum_eq_add a b hne]
    · simp only [↓reduceIte, hne, Ne.symm hne, add_zero, zero_add]
      cases s <;> cases t <;> norm_num
    · intro i _ hia
      simp [hia.1, hia.2]
    · intro ha; exact absurd (Finset.mem_univ a) ha
    · intro hb; exact absurd (Finset.mem_univ b) hb

private lemma monomial_mul_apply {f g : Fin 32 → Fin 32} {α β : Fin 32 → ℂ} (r c : Fin 32) :
    ((Matrix.of fun i j => if i = f j then α j else 0) *
     (Matrix.of fun i j => if i = g j then β j else 0)) r c =
      if r = f (g c) then α (g c) * β c else 0 := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (g c)]
  · simp only [Matrix.of_apply, ↓reduceIte]
    split_ifs <;> ring
  · intro m _ hm
    simp only [Matrix.of_apply, hm, ↓reduceIte, mul_zero]
  · intro hc
    exact absurd (Finset.mem_univ (g c)) hc

private lemma cliffordGamma_hermitian (A : Fin 10) :
    (cliffordGamma A)ᴴ = cliffordGamma A := by
  ext r c
  simp only [Matrix.conjTranspose_apply, cliffordGamma, Matrix.of_apply]
  set k : Fin 5 := ⟨A.val / 2, by omega⟩
  set isY : Bool := A.val % 2 == 1
  have hIff : c = bitFlip k r ↔ r = bitFlip k c := by
    constructor <;> (intro h; rw [h, bitFlip_invol])
  by_cases hrc : r = bitFlip k c
  · rw [hrc]
    simp only [bitFlip_invol, ↓reduceIte]
    unfold gammaCoeff
    cases isY
    · simp only [Bool.false_eq_true, ↓reduceIte, Complex.star_def, map_intCast,
        jwSign_bitFlip, lt_irrefl]
    · simp only [↓reduceIte, Complex.star_def, map_mul, Complex.conj_I, map_intCast,
        jwSign_bitFlip, lt_irrefl, spinorSigns_bitFlip]
      push_cast
      ring
  · have hcr : c ≠ bitFlip k r := mt hIff.mp hrc
    simp only [hcr, hrc, ↓reduceIte, star_zero]

private lemma cliffordGamma_anticomm (A B : Fin 10) :
    cliffordGamma A * cliffordGamma B + cliffordGamma B * cliffordGamma A =
      if A = B then (2 : ℂ) • (1 : Matrix (Fin 32) (Fin 32) ℂ) else 0 := by
  ext r c
  simp only [Matrix.add_apply, cliffordGamma]
  set kA : Fin 5 := ⟨A.val / 2, by omega⟩
  set yA : Bool := A.val % 2 == 1
  set kB : Fin 5 := ⟨B.val / 2, by omega⟩
  set yB : Bool := B.val % 2 == 1
  rw [monomial_mul_apply, monomial_mul_apply, bitFlip_comm kB kA c]
  have hCoeffFlip : ∀ (k₁ k₂ : Fin 5) (y₁ : Bool),
      gammaCoeff k₁ y₁ (bitFlip k₂ c) =
        if k₂ < k₁ then -gammaCoeff k₁ y₁ c
        else if k₂ = k₁ then (if y₁ then -gammaCoeff k₁ y₁ c else gammaCoeff k₁ y₁ c)
        else gammaCoeff k₁ y₁ c := by
    intro k₁ k₂ y₁
    unfold gammaCoeff
    by_cases hLt : k₂ < k₁
    · have hNe : k₂ ≠ k₁ := ne_of_lt hLt
      simp only [hLt, ↓reduceIte]
      cases y₁ <;> simp [jwSign_bitFlip, spinorSigns_bitFlip, hLt, hNe]
    · by_cases hEq : k₂ = k₁
      · subst hEq
        simp only [lt_irrefl, ↓reduceIte]
        cases y₁ <;> simp [jwSign_bitFlip, spinorSigns_bitFlip]
      · simp only [hLt, hEq, ↓reduceIte]
        cases y₁ <;> simp [jwSign_bitFlip, spinorSigns_bitFlip, hLt, hEq]
  by_cases hK : kA = kB
  · have hAVal : A.val / 2 = B.val / 2 := congrArg Fin.val hK
    rw [hK, bitFlip_invol]
    by_cases hY : yA = yB
    · have hAB : A = B := by
        apply Fin.ext
        have hMod : A.val % 2 = B.val % 2 := by
          have hA2 : A.val % 2 < 2 := Nat.mod_lt _ (by decide)
          have hB2 : B.val % 2 < 2 := Nat.mod_lt _ (by decide)
          have hY' : (A.val % 2 == 1) = (B.val % 2 == 1) := hY
          by_cases h1 : A.val % 2 = 1 <;> by_cases h2 : B.val % 2 = 1 <;> simp_all
        omega
      simp only [hAB, ↓reduceIte, Matrix.smul_apply, Matrix.one_apply, smul_eq_mul, hY]
      by_cases hrc : r = c
      · simp only [hrc, ↓reduceIte, hCoeffFlip kB kB yB, lt_irrefl]
        cases yB
        · simp only [gammaCoeff, Bool.false_eq_true, ↓reduceIte]
          have hz : ((jwSign kB c : ℤ) : ℂ) * ((jwSign kB c : ℤ) : ℂ) = 1 := by
            exact_mod_cast jwSign_sq kB c
          linear_combination 2 * hz
        · simp only [gammaCoeff, ↓reduceIte]
          have hz : ((jwSign kB c : ℤ) : ℂ) * ((jwSign kB c : ℤ) : ℂ) = 1 := by
            exact_mod_cast jwSign_sq kB c
          have hs : ((spinorSigns c kB : ℤ) : ℂ) * ((spinorSigns c kB : ℤ) : ℂ) = 1 := by
            exact_mod_cast spinorSigns_sq c kB
          have hI : Complex.I ^ 2 = -1 := Complex.I_sq
          push_cast
          calc
            -(Complex.I * ((jwSign kB c : ℂ) * (spinorSigns c kB : ℂ))) *
                (Complex.I * ((jwSign kB c : ℂ) * (spinorSigns c kB : ℂ))) +
              -(Complex.I * ((jwSign kB c : ℂ) * (spinorSigns c kB : ℂ))) *
                (Complex.I * ((jwSign kB c : ℂ) * (spinorSigns c kB : ℂ)))
                = -2 * Complex.I ^ 2 *
                    (((jwSign kB c : ℂ) * (jwSign kB c : ℂ)) *
                     ((spinorSigns c kB : ℂ) * (spinorSigns c kB : ℂ))) := by ring
            _ = 2 * 1 := by rw [hI, hz, hs]; ring
      · simp [hrc]
    · have hAB : A ≠ B := by
        intro hEq
        apply hY
        simp only [yA, yB, hEq]
      simp only [hAB, ↓reduceIte, Matrix.zero_apply]
      by_cases hrc : r = c
      · simp only [hrc, ↓reduceIte, hCoeffFlip kB kB yA, hCoeffFlip kB kB yB, lt_irrefl]
        rcases Bool.eq_false_or_eq_true yA with hA | hA <;>
          rcases Bool.eq_false_or_eq_true yB with hB | hB
        · exact absurd (hA.trans hB.symm) hY
        · simp only [hA, hB, Bool.false_eq_true, ↓reduceIte]; ring
        · simp only [hA, hB, Bool.false_eq_true, ↓reduceIte]; ring
        · exact absurd (hA.trans hB.symm) hY
      · simp [hrc]
  · have hAB : A ≠ B := by
      intro hEq
      apply hK
      apply Fin.ext
      simp [kA, kB, hEq]
    simp only [hAB, ↓reduceIte, Matrix.zero_apply]
    by_cases hrc : r = bitFlip kA (bitFlip kB c)
    · simp only [hrc, ↓reduceIte, hCoeffFlip kA kB yA, hCoeffFlip kB kA yB]
      rcases lt_or_gt_of_ne hK with hLt | hGt
      · have hNotGt : ¬ kB < kA := not_lt.mpr (le_of_lt hLt)
        simp only [hNotGt, Ne.symm hK, hLt, ↓reduceIte]
        ring
      · have hNotLt : ¬ kA < kB := not_lt.mpr (le_of_lt hGt)
        simp only [hGt, hNotLt, hK, ↓reduceIte]
        ring
    · simp [hrc]

private lemma cliffordGamma_pair_prod (k : Fin 5) :
    cliffordGamma ⟨2 * k.val, by omega⟩ * cliffordGamma ⟨2 * k.val + 1, by omega⟩ =
      Matrix.diagonal (fun c : Fin 32 => Complex.I * (spinorSigns c k : ℂ)) := by
  ext r c
  simp only [cliffordGamma, Matrix.diagonal_apply]
  have hDiv0 : (2 * k.val) / 2 = k.val := by omega
  have hDiv1 : (2 * k.val + 1) / 2 = k.val := by omega
  have hMod0 : ((2 * k.val) % 2 == 1) = false := by
    have : (2 * k.val) % 2 = 0 := by omega
    simp [this]
  have hMod1 : ((2 * k.val + 1) % 2 == 1) = true := by
    have : (2 * k.val + 1) % 2 = 1 := by omega
    simp [this]
  have hK0 : (⟨(2 * k.val) / 2, by omega⟩ : Fin 5) = k := Fin.ext hDiv0
  have hK1 : (⟨(2 * k.val + 1) / 2, by omega⟩ : Fin 5) = k := Fin.ext hDiv1
  simp only [hK0, hK1, hMod0, hMod1]
  rw [monomial_mul_apply, bitFlip_invol]
  by_cases hrc : r = c
  · simp only [hrc, ↓reduceIte]
    unfold gammaCoeff
    simp only [Bool.false_eq_true, ↓reduceIte, jwSign_bitFlip, lt_irrefl]
    have hz : ((jwSign k c : ℤ) : ℂ) * ((jwSign k c : ℤ) : ℂ) = 1 := by
      exact_mod_cast jwSign_sq k c
    push_cast
    calc
      (jwSign k c : ℂ) * (Complex.I * ((jwSign k c : ℂ) * (spinorSigns c k : ℂ)))
          = Complex.I * ((jwSign k c : ℂ) * (jwSign k c : ℂ)) * (spinorSigns c k : ℂ) := by ring
      _ = Complex.I * (spinorSigns c k : ℂ) := by rw [hz]; ring
  · simp only [hrc, ↓reduceIte]

private lemma cliffordChirality_props :
    cliffordChirality =
      (-Complex.I) ^ 5 •
        (cliffordGamma 0 * cliffordGamma 1 * cliffordGamma 2 * cliffordGamma 3 *
         cliffordGamma 4 * cliffordGamma 5 * cliffordGamma 6 * cliffordGamma 7 *
         cliffordGamma 8 * cliffordGamma 9) ∧
    (∀ a : Fin 32,
      (a ∈ evenSpinor16L → cliffordChirality a a = 1) ∧
      (a ∈ oddSpinor16R → cliffordChirality a a = -1)) ∧
    cliffordChirality ^ 2 = 1 ∧
    (∀ A : Fin 10, cliffordChirality * cliffordGamma A = -(cliffordGamma A * cliffordChirality)) ∧
    (∀ k : Fin 5,
      cartanHMat k = Matrix.diagonal (fun a : Fin 32 => ((spinorSigns a k : ℝ) / 2 : ℂ))) := by
  have hProd :
      cliffordChirality =
        (-Complex.I) ^ 5 •
          (cliffordGamma 0 * cliffordGamma 1 * cliffordGamma 2 * cliffordGamma 3 *
           cliffordGamma 4 * cliffordGamma 5 * cliffordGamma 6 * cliffordGamma 7 *
           cliffordGamma 8 * cliffordGamma 9) := by
    have hAssoc :
        cliffordGamma 0 * cliffordGamma 1 * cliffordGamma 2 * cliffordGamma 3 *
        cliffordGamma 4 * cliffordGamma 5 * cliffordGamma 6 * cliffordGamma 7 *
        cliffordGamma 8 * cliffordGamma 9 =
        (cliffordGamma 0 * cliffordGamma 1) * (cliffordGamma 2 * cliffordGamma 3) *
        (cliffordGamma 4 * cliffordGamma 5) * (cliffordGamma 6 * cliffordGamma 7) *
        (cliffordGamma 8 * cliffordGamma 9) := by
      simp only [Matrix.mul_assoc]
    rw [hAssoc,
      show cliffordGamma 0 * cliffordGamma 1 =
        Matrix.diagonal (fun c : Fin 32 => Complex.I * (spinorSigns c 0 : ℂ)) from
        cliffordGamma_pair_prod 0,
      show cliffordGamma 2 * cliffordGamma 3 =
        Matrix.diagonal (fun c : Fin 32 => Complex.I * (spinorSigns c 1 : ℂ)) from
        cliffordGamma_pair_prod 1,
      show cliffordGamma 4 * cliffordGamma 5 =
        Matrix.diagonal (fun c : Fin 32 => Complex.I * (spinorSigns c 2 : ℂ)) from
        cliffordGamma_pair_prod 2,
      show cliffordGamma 6 * cliffordGamma 7 =
        Matrix.diagonal (fun c : Fin 32 => Complex.I * (spinorSigns c 3 : ℂ)) from
        cliffordGamma_pair_prod 3,
      show cliffordGamma 8 * cliffordGamma 9 =
        Matrix.diagonal (fun c : Fin 32 => Complex.I * (spinorSigns c 4 : ℂ)) from
        cliffordGamma_pair_prod 4]
    simp only [Matrix.diagonal_mul_diagonal]
    ext r c
    simp only [cliffordChirality, Matrix.smul_apply, Matrix.diagonal_apply, smul_eq_mul]
    by_cases hrc : r = c
    · subst hrc
      simp only [↓reduceIte, chiralitySign_eq_prod, Fin.prod_univ_five]
      have hI5 : (-Complex.I) ^ 5 * Complex.I ^ 5 = 1 := by
        have hI : Complex.I ^ 2 = -1 := Complex.I_sq
        calc
          (-Complex.I) ^ 5 * Complex.I ^ 5 = -(Complex.I ^ 2) ^ 5 := by ring
          _ = -((-1 : ℂ) ^ 5) := by rw [hI]
          _ = 1 := by norm_num
      push_cast
      linear_combination (spinorSigns r 0 : ℂ) * (spinorSigns r 1 : ℂ) * (spinorSigns r 2 : ℂ) *
        (spinorSigns r 3 : ℂ) * (spinorSigns r 4 : ℂ) * hI5.symm
    · simp only [hrc, ↓reduceIte, mul_zero]
  have hDiag : ∀ a : Fin 32,
      (a ∈ evenSpinor16L → cliffordChirality a a = 1) ∧
      (a ∈ oddSpinor16R → cliffordChirality a a = -1) := by
    intro a
    constructor
    · intro ha
      have hT : isEvenSpinor a = true := (Finset.mem_filter.mp ha).2
      simp [cliffordChirality, chiralitySign, hT]
    · intro ha
      have hF : isEvenSpinor a = false := (Finset.mem_filter.mp ha).2
      simp [cliffordChirality, chiralitySign, hF]
  have hSq : cliffordChirality ^ 2 = 1 := by
    rw [sq, cliffordChirality, Matrix.diagonal_mul_diagonal]
    ext r c
    simp only [Matrix.diagonal_apply, Matrix.one_apply]
    by_cases hrc : r = c
    · subst hrc
      simp only [↓reduceIte]
      exact_mod_cast chiralitySign_sq r
    · simp only [hrc, ↓reduceIte]
  have hAnti : ∀ A : Fin 10,
      cliffordChirality * cliffordGamma A = -(cliffordGamma A * cliffordChirality) := by
    intro A
    ext r c
    simp only [cliffordChirality, Matrix.diagonal_mul, Matrix.mul_diagonal, Matrix.neg_apply,
      cliffordGamma, Matrix.of_apply]
    set k : Fin 5 := ⟨A.val / 2, by omega⟩
    by_cases hrc : r = bitFlip k c
    · simp only [hrc, ↓reduceIte, chiralitySign_bitFlip]
      push_cast
      ring
    · simp only [hrc, ↓reduceIte]
      ring
  have hCartan : ∀ k : Fin 5,
      cartanHMat k = Matrix.diagonal (fun a : Fin 32 => ((spinorSigns a k : ℝ) / 2 : ℂ)) := by
    intro k
    unfold cartanHMat
    dsimp only
    have hNe : (⟨2 * k.val, by omega⟩ : Fin 10) ≠ ⟨2 * k.val + 1, by omega⟩ := by
      intro h
      have hv := congrArg Fin.val h
      dsimp only at hv
      omega
    have hAntiK := cliffordGamma_anticomm ⟨2 * k.val, by omega⟩ ⟨2 * k.val + 1, by omega⟩
    simp only [hNe, ↓reduceIte] at hAntiK
    have hSwap :
        cliffordGamma ⟨2 * k.val + 1, by omega⟩ * cliffordGamma ⟨2 * k.val, by omega⟩ =
          -(cliffordGamma ⟨2 * k.val, by omega⟩ * cliffordGamma ⟨2 * k.val + 1, by omega⟩) :=
      eq_neg_of_add_eq_zero_right hAntiK
    rw [hSwap, sub_neg_eq_add, cliffordGamma_pair_prod k]
    ext r c
    simp only [Matrix.smul_apply, Matrix.add_apply, Matrix.diagonal_apply, smul_eq_mul]
    by_cases hrc : r = c
    · subst hrc
      simp only [↓reduceIte]
      have hI : Complex.I ^ 2 = -1 := Complex.I_sq
      push_cast
      linear_combination -((spinorSigns r k : ℂ) / 2) * hI
    · simp only [hrc, ↓reduceIte]
      ring
  exact ⟨hProd, hDiag, hSq, hAnti, hCartan⟩

private def cartanT3LInt (a : Fin 32) : ℤ :=
  spinorSigns a 3 - spinorSigns a 4

private def cartanT3CInt (a : Fin 32) : ℤ :=
  spinorSigns a 1 - spinorSigns a 0

private def cartanYInt (a : Fin 32) : ℤ :=
  3 * (spinorSigns a 3 + spinorSigns a 4) +
    2 * (spinorSigns a 0 + spinorSigns a 1 + spinorSigns a 2)

private def cartanQInt (a : Fin 32) : ℤ :=
  3 * cartanT3LInt a + cartanYInt a

private lemma standard_model_anomalies_and_sin2_theta_w :
    (∑ a ∈ evenSpinor16L, cartanY a) = 0 ∧
    (∑ a ∈ evenSpinor16L, cartanY a ^ 3) = 0 ∧
    (∑ a ∈ evenSpinor16L, cartanT3L a ^ 2 * cartanY a) = 0 ∧
    (∑ a ∈ evenSpinor16L, cartanT3C a ^ 2 * cartanY a) = 0 ∧
    (∑ a ∈ evenSpinor16L, cartanT3L a ^ 2) = 2 ∧
    (∑ a ∈ evenSpinor16L, cartanQ a ^ 2) = 16 / 3 ∧
    (∑ a ∈ evenSpinor16L, cartanT3L a ^ 2) / (∑ a ∈ evenSpinor16L, cartanQ a ^ 2) = 3 / 8 ∧
    (∑ a ∈ evenSpinor16L, (cartanT3L a : ℝ) ^ 2) /
      (∑ a ∈ evenSpinor16L, (cartanQ a : ℝ) ^ 2) = (3 : ℝ) / 8 := by
  have hYInt : (∑ a ∈ evenSpinor16L, cartanYInt a) = 0 := by decide
  have hY3Int : (∑ a ∈ evenSpinor16L, cartanYInt a ^ 3) = 0 := by decide
  have hT3LYInt : (∑ a ∈ evenSpinor16L, cartanT3LInt a ^ 2 * cartanYInt a) = 0 := by decide
  have hT3CYInt : (∑ a ∈ evenSpinor16L, cartanT3CInt a ^ 2 * cartanYInt a) = 0 := by decide
  have hT3L2Int : (∑ a ∈ evenSpinor16L, cartanT3LInt a ^ 2) = 32 := by decide
  have hQ2Int : (∑ a ∈ evenSpinor16L, cartanQInt a ^ 2) = 768 := by decide
  have hEqY : ∀ a : Fin 32, cartanY a = (cartanYInt a : ℚ) / 12 := by
    intro a; unfold cartanY cartanT3R cartanBL cartanYInt; push_cast; ring
  have hEqT3L : ∀ a : Fin 32, cartanT3L a = (cartanT3LInt a : ℚ) / 4 := by
    intro a; unfold cartanT3L cartanT3LInt; push_cast; ring
  have hEqT3C : ∀ a : Fin 32, cartanT3C a = (cartanT3CInt a : ℚ) / 4 := by
    intro a; unfold cartanT3C cartanT3CInt; push_cast; ring
  have hEqQ : ∀ a : Fin 32, cartanQ a = (cartanQInt a : ℚ) / 12 := by
    intro a; unfold cartanQ cartanQInt; rw [hEqT3L, hEqY]; push_cast; ring
  have hY : (∑ a ∈ evenSpinor16L, cartanY a) = 0 := by
    simp_rw [hEqY, ← Finset.sum_div]
    have hCast : (∑ a ∈ evenSpinor16L, (cartanYInt a : ℚ)) = 0 := by exact_mod_cast hYInt
    rw [hCast]; norm_num
  have hY3 : (∑ a ∈ evenSpinor16L, cartanY a ^ 3) = 0 := by
    have hPow : ∀ a : Fin 32, cartanY a ^ 3 = ((cartanYInt a ^ 3 : ℤ) : ℚ) / 1728 := by
      intro a; rw [hEqY]; push_cast; ring
    simp_rw [hPow, ← Finset.sum_div]
    have hCast : (∑ a ∈ evenSpinor16L, ((cartanYInt a ^ 3 : ℤ) : ℚ)) = 0 := by
      exact_mod_cast hY3Int
    rw [hCast]; norm_num
  have hT3LY : (∑ a ∈ evenSpinor16L, cartanT3L a ^ 2 * cartanY a) = 0 := by
    have hTerm : ∀ a : Fin 32,
        cartanT3L a ^ 2 * cartanY a = ((cartanT3LInt a ^ 2 * cartanYInt a : ℤ) : ℚ) / 192 := by
      intro a; rw [hEqT3L, hEqY]; push_cast; ring
    simp_rw [hTerm, ← Finset.sum_div]
    have hCast : (∑ a ∈ evenSpinor16L, ((cartanT3LInt a ^ 2 * cartanYInt a : ℤ) : ℚ)) = 0 := by
      exact_mod_cast hT3LYInt
    rw [hCast]; norm_num
  have hT3CY : (∑ a ∈ evenSpinor16L, cartanT3C a ^ 2 * cartanY a) = 0 := by
    have hTerm : ∀ a : Fin 32,
        cartanT3C a ^ 2 * cartanY a = ((cartanT3CInt a ^ 2 * cartanYInt a : ℤ) : ℚ) / 192 := by
      intro a; rw [hEqT3C, hEqY]; push_cast; ring
    simp_rw [hTerm, ← Finset.sum_div]
    have hCast : (∑ a ∈ evenSpinor16L, ((cartanT3CInt a ^ 2 * cartanYInt a : ℤ) : ℚ)) = 0 := by
      exact_mod_cast hT3CYInt
    rw [hCast]; norm_num
  have hT3L2 : (∑ a ∈ evenSpinor16L, cartanT3L a ^ 2) = 2 := by
    have hTerm : ∀ a : Fin 32, cartanT3L a ^ 2 = ((cartanT3LInt a ^ 2 : ℤ) : ℚ) / 16 := by
      intro a; rw [hEqT3L]; push_cast; ring
    simp_rw [hTerm, ← Finset.sum_div]
    have hCast : (∑ a ∈ evenSpinor16L, ((cartanT3LInt a ^ 2 : ℤ) : ℚ)) = 32 := by
      exact_mod_cast hT3L2Int
    rw [hCast]; norm_num
  have hQ2 : (∑ a ∈ evenSpinor16L, cartanQ a ^ 2) = 16 / 3 := by
    have hTerm : ∀ a : Fin 32, cartanQ a ^ 2 = ((cartanQInt a ^ 2 : ℤ) : ℚ) / 144 := by
      intro a; rw [hEqQ]; push_cast; ring
    simp_rw [hTerm, ← Finset.sum_div]
    have hCast : (∑ a ∈ evenSpinor16L, ((cartanQInt a ^ 2 : ℤ) : ℚ)) = 768 := by
      exact_mod_cast hQ2Int
    rw [hCast]; norm_num
  have hSinQ :
      (∑ a ∈ evenSpinor16L, cartanT3L a ^ 2) / (∑ a ∈ evenSpinor16L, cartanQ a ^ 2) = 3 / 8 := by
    rw [hT3L2, hQ2]; norm_num
  have hSinR :
      (∑ a ∈ evenSpinor16L, (cartanT3L a : ℝ) ^ 2) /
        (∑ a ∈ evenSpinor16L, (cartanQ a : ℝ) ^ 2) = (3 : ℝ) / 8 := by
    have h1 : (∑ a ∈ evenSpinor16L, (cartanT3L a : ℝ) ^ 2) = (2 : ℝ) := by
      have := congrArg (Rat.cast : ℚ → ℝ) hT3L2
      simpa using this
    have h2 : (∑ a ∈ evenSpinor16L, (cartanQ a : ℝ) ^ 2) = (16 : ℝ) / 3 := by
      have := congrArg (Rat.cast : ℚ → ℝ) hQ2
      simpa using this
    rw [h1, h2]
    norm_num
  exact ⟨hY, hY3, hT3LY, hT3CY, hT3L2, hQ2, hSinQ, hSinR⟩

/--
Scope: Establishes the exact `W(B₅)`-equivariant bijection `orthoplexFacet32` between the `32`
`GL(6, ℤ)` facet normals of ONE 5-orthoplex cell `c₀` and the `32` `{±1}⁵` spinor weights, proving
`n_aᵀ G_v n_b = ε_a · ε_b - 1` on all `1,024` pairs, exact bipartite `Q₅` facet-ridge graph
structure (degree `5`, `80` unordered tetrahedral ridges, `16_L ⊔ 16_R`), exact `10_v` vertices
and `40` `D₅` root edges (`40 + 5 = 45 = dim so(10)`), explicit `32 × 32` Hermitian `Cl(10)`
Clifford matrices `{Γ_A, Γ_B} = 2 δ_{AB} I₃₂` with exact chirality `Γ_χ = (-i)⁵ ∏ Γ_A`, exact
Cartan subalgebra identification `H_k = diag(ε_k / 2)`, exact Standard Model gauge anomaly
cancellation (`Tr Y = Tr Y³ = Tr(T_{3L}² Y) = Tr(T_{3C}² Y) = 0`), and `sin² θ_W = 3 / 8`
directly on the `16` even `16_L` facets of one 5-orthoplex cell.

Does not prove: Three generations inside a single 5-orthoplex cell (one cell carries `16_L ⊕ 16_R`,
i.e., a single generation plus antifermions), non-Abelian `SU(3)_C × SU(2)_L` off-diagonal
structure constants beyond the Cartan subalgebra, or dynamical Yukawa mass generation.
-/
theorem thm_fose_five_orthoplex_32_facets_spin10_cl10_and_sin2_theta_w :
    -- (1) Exact 32-facet bijection to {±1}^5 spinor weights, Q_5 ridges, 10_v, and 40 D_5 edges
    (orthoplexFacet32 0 = baseFacet5 ∧
     (∀ a : Fin 32,
       (evalWord6 ((wb5WordForFacet a).map Fin.castSucc)).mulVec baseFacet5 = orthoplexFacet32 a) ∧
     (∀ k : Fin 5, ∀ a : Fin 32,
       (coxeter33343Gen k.castSucc).mulVec (orthoplexFacet32 a) =
         orthoplexFacet32 (wb5BitAction k a)) ∧
     (∀ a : Fin 32,
       gram6 (orthoplexFacet32 a) (orthoplexFacet32 a) = 4 ∧
       gram6 baseCell5 (orthoplexFacet32 a) = -2) ∧
     Function.Injective orthoplexFacet32 ∧
     (∀ a b : Fin 32,
       gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) =
         (∑ k : Fin 5, spinorSigns a k * spinorSigns b k) - 1) ∧
     evenSpinor16L.card = 16 ∧
     oddSpinor16R.card = 16 ∧
     (∀ a b : Fin 32,
       gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) = 2 ↔
         (Finset.univ.filter fun k : Fin 5 => spinorSigns a k ≠ spinorSigns b k).card = 1) ∧
     (∀ a : Fin 32,
       (Finset.univ.filter fun b : Fin 32 =>
         gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) = 2).card = 5) ∧
     (Finset.univ.filter fun p : Fin 32 × Fin 32 =>
       p.1.val < p.2.val ∧ gram6 (orthoplexFacet32 p.1) (orthoplexFacet32 p.2) = 2).card = 80 ∧
     (∀ a b : Fin 32,
       gram6 (orthoplexFacet32 a) (orthoplexFacet32 b) = 2 →
         chiralitySign a = -chiralitySign b) ∧
     (Function.Injective orthoplexVertex10 ∧
      Fintype.card (Fin 5 × Bool) = 10 ∧
      (∀ v : Fin 5 × Bool, orthoplexVertex10 v ⬝ᵥ orthoplexVertex10 v = 1) ∧
      Function.Injective d5EdgeRoot40 ∧
      Fintype.card D5EdgeIndex = 40 ∧
      (∀ e : D5EdgeIndex, d5EdgeRoot40 e ⬝ᵥ d5EdgeRoot40 e = 2) ∧
      40 + 5 = 45)) ∧
    -- (2) Exact 32x32 Cl(10) Clifford algebra, chirality Γ_χ, SM anomalies, and sin² θ_W = 3/8
    ((∀ A : Fin 10, (cliffordGamma A)ᴴ = cliffordGamma A) ∧
     (∀ A B : Fin 10,
       cliffordGamma A * cliffordGamma B + cliffordGamma B * cliffordGamma A =
         if A = B then (2 : ℂ) • (1 : Matrix (Fin 32) (Fin 32) ℂ) else 0) ∧
     cliffordChirality =
       (-Complex.I) ^ 5 •
         (cliffordGamma 0 * cliffordGamma 1 * cliffordGamma 2 * cliffordGamma 3 *
          cliffordGamma 4 * cliffordGamma 5 * cliffordGamma 6 * cliffordGamma 7 *
          cliffordGamma 8 * cliffordGamma 9) ∧
     (∀ a : Fin 32,
       (a ∈ evenSpinor16L → cliffordChirality a a = 1) ∧
       (a ∈ oddSpinor16R → cliffordChirality a a = -1)) ∧
     cliffordChirality ^ 2 = 1 ∧
     (∀ A : Fin 10, cliffordChirality * cliffordGamma A = -(cliffordGamma A * cliffordChirality)) ∧
     (∀ k : Fin 5,
       cartanHMat k = Matrix.diagonal (fun a : Fin 32 => ((spinorSigns a k : ℝ) / 2 : ℂ))) ∧
     (∑ a ∈ evenSpinor16L, cartanY a) = 0 ∧
     (∑ a ∈ evenSpinor16L, cartanY a ^ 3) = 0 ∧
     (∑ a ∈ evenSpinor16L, cartanT3L a ^ 2 * cartanY a) = 0 ∧
     (∑ a ∈ evenSpinor16L, cartanT3C a ^ 2 * cartanY a) = 0 ∧
     (∑ a ∈ evenSpinor16L, cartanT3L a ^ 2) = 2 ∧
     (∑ a ∈ evenSpinor16L, cartanQ a ^ 2) = 16 / 3 ∧
     (∑ a ∈ evenSpinor16L, cartanT3L a ^ 2) / (∑ a ∈ evenSpinor16L, cartanQ a ^ 2) = 3 / 8 ∧
     (∑ a ∈ evenSpinor16L, (cartanT3L a : ℝ) ^ 2) /
       (∑ a ∈ evenSpinor16L, (cartanQ a : ℝ) ^ 2) = (3 : ℝ) / 8) := by
  have hBase0 : orthoplexFacet32 0 = baseFacet5 := by ext r; fin_cases r <;> decide
  exact ⟨⟨hBase0, orthoplexFacet32_in_wb5_orbit, orthoplexFacet32_wb5_equivariant,
      orthoplexFacet32_norm_and_cell_pair, orthoplexFacet32_injective,
      orthoplexFacet32_gram_formula, orthoplexFacet32_q5_structure.1,
      orthoplexFacet32_q5_structure.2.1, orthoplexFacet32_q5_structure.2.2.1,
      orthoplexFacet32_q5_structure.2.2.2.1, orthoplexFacet32_q5_structure.2.2.2.2.1,
      orthoplexFacet32_q5_structure.2.2.2.2.2, orthoplex_vertices_and_d5_edges⟩,
    ⟨cliffordGamma_hermitian, cliffordGamma_anticomm, cliffordChirality_props.1,
      cliffordChirality_props.2.1, cliffordChirality_props.2.2.1,
      cliffordChirality_props.2.2.2.1, cliffordChirality_props.2.2.2.2,
      standard_model_anomalies_and_sin2_theta_w.1,
      standard_model_anomalies_and_sin2_theta_w.2.1,
      standard_model_anomalies_and_sin2_theta_w.2.2.1,
      standard_model_anomalies_and_sin2_theta_w.2.2.2.1,
      standard_model_anomalies_and_sin2_theta_w.2.2.2.2.1,
      standard_model_anomalies_and_sin2_theta_w.2.2.2.2.2.1,
      standard_model_anomalies_and_sin2_theta_w.2.2.2.2.2.2.1,
      standard_model_anomalies_and_sin2_theta_w.2.2.2.2.2.2.2⟩⟩

/-! ## Section 3: Canonical Global `S₃` 3-Coloring (`3 × 32 = 96`), `W(D₅)`-Chiral Parity Conjugation, and Honest Scope -/

/-- Canonical generator images `φ(s₀..s₃) = 1`, `φ(s₄) = (1 2)`, `φ(s₅) = (0 1)` in `S₃`. -/
def s3Gen : Fin 6 → Equiv.Perm (Fin 3)
  | 0 => 1
  | 1 => 1
  | 2 => 1
  | 3 => 1
  | 4 => Equiv.swap (1 : Fin 3) 2
  | 5 => Equiv.swap (0 : Fin 3) 1

/-- Evaluation of any `[3, 3, 3, 4, 3]` Coxeter word under the global 3-coloring homomorphism
    `φ : Γ_{33343} → S₃`. -/
def evalS3Word : List (Fin 6) → Equiv.Perm (Fin 3)
  | [] => 1
  | k :: rest => s3Gen k * evalS3Word rest

/-- Action of an arbitrary `W(B₅)` Coxeter word `w : List (Fin 5)` on `5`-bit spinor facet
    masks `Fin 32`. -/
def evalWB5Mask : List (Fin 5) → Fin 32 → Fin 32
  | [], a => a
  | k :: rest, a => wb5BitAction k (evalWB5Mask rest a)

/-- Explicit 3-cell tetrahedral-ridge triad `{c₀, s₅ c₀, s₄ s₅ c₀}` sharing the tetrahedral
    3-face stabilized by `⟨s₀, s₁, s₂⟩`. -/
def ridgeTriad3 : Fin 3 → List (Fin 6)
  | 0 => []
  | 1 => [5]
  | 2 => [4, 5]

/-- The three distinct 5-orthoplex cell centers meeting around the base tetrahedral 3-ridge. -/
def ridgeTriadCell (k : Fin 3) : Fin 6 → ℤ :=
  (evalWord6 (ridgeTriad3 k)).mulVec baseCell5

/-- Explicit 24 `W(F₄) = ⟨s₂, s₃, s₄, s₅⟩` Coxeter words generating the 24-cell edge-figure orbit
    of 5-orthoplex cells around the embedded 24-cell center `embCell24`. -/
def edgeFigure24Word (k : Fin 24) : List (Fin 6) :=
  match k.val with
  | 0 => []
  | 1 => [5]
  | 2 => [4, 5]
  | 3 => [3, 4, 5]
  | 4 => [2, 3, 4, 5]
  | 5 => [4, 3, 4, 5]
  | 6 => [4, 2, 3, 4, 5]
  | 7 => [5, 4, 3, 4, 5]
  | 8 => [3, 4, 2, 3, 4, 5]
  | 9 => [5, 4, 2, 3, 4, 5]
  | 10 => [4, 3, 4, 2, 3, 4, 5]
  | 11 => [5, 3, 4, 2, 3, 4, 5]
  | 12 => [5, 4, 3, 4, 2, 3, 4, 5]
  | 13 => [4, 5, 3, 4, 2, 3, 4, 5]
  | 14 => [4, 5, 4, 3, 4, 2, 3, 4, 5]
  | 15 => [3, 4, 5, 3, 4, 2, 3, 4, 5]
  | 16 => [3, 4, 5, 4, 3, 4, 2, 3, 4, 5]
  | 17 => [2, 3, 4, 5, 3, 4, 2, 3, 4, 5]
  | 18 => [2, 3, 4, 5, 4, 3, 4, 2, 3, 4, 5]
  | 19 => [4, 3, 4, 5, 4, 3, 4, 2, 3, 4, 5]
  | 20 => [4, 2, 3, 4, 5, 4, 3, 4, 2, 3, 4, 5]
  | 21 => [3, 4, 2, 3, 4, 5, 4, 3, 4, 2, 3, 4, 5]
  | 22 => [4, 3, 4, 2, 3, 4, 5, 4, 3, 4, 2, 3, 4, 5]
  | _ => [5, 4, 3, 4, 2, 3, 4, 5, 4, 3, 4, 2, 3, 4, 5]

/-- Exact `ℤ⁶` coordinates of the 24 5-orthoplex cell centers in the `W(F₄)` edge-figure orbit
    around `embCell24`. -/
def edgeFigure24Vec (k : Fin 24) : Fin 6 → ℤ :=
  match k.val with
  | 0 => ![2, 4, 6, 8, 5, 2]
  | 1 => ![2, 4, 6, 8, 5, 3]
  | 2 => ![2, 4, 6, 8, 6, 3]
  | 3 => ![2, 4, 6, 10, 6, 3]
  | 4 => ![2, 4, 8, 10, 6, 3]
  | 5 => ![2, 4, 6, 10, 7, 3]
  | 6 => ![2, 4, 8, 10, 7, 3]
  | 7 => ![2, 4, 6, 10, 7, 4]
  | 8 => ![2, 4, 8, 12, 7, 3]
  | 9 => ![2, 4, 8, 10, 7, 4]
  | 10 => ![2, 4, 8, 12, 8, 3]
  | 11 => ![2, 4, 8, 12, 7, 4]
  | 12 => ![2, 4, 8, 12, 8, 5]
  | 13 => ![2, 4, 8, 12, 9, 4]
  | 14 => ![2, 4, 8, 12, 9, 5]
  | 15 => ![2, 4, 8, 14, 9, 4]
  | 16 => ![2, 4, 8, 14, 9, 5]
  | 17 => ![2, 4, 10, 14, 9, 4]
  | 18 => ![2, 4, 10, 14, 9, 5]
  | 19 => ![2, 4, 8, 14, 10, 5]
  | 20 => ![2, 4, 10, 14, 10, 5]
  | 21 => ![2, 4, 10, 16, 10, 5]
  | 22 => ![2, 4, 10, 16, 11, 5]
  | _ => ![2, 4, 10, 16, 11, 6]

/-- The 24 5-orthoplex cell centers forming the `W(F₄)` edge-figure orbit around `embCell24`. -/
def edgeFigure24Cell (k : Fin 24) : Fin 6 → ℤ :=
  (evalWord6 (edgeFigure24Word k)).mulVec baseCell5

/-- Exact `32 × 32` diagonal `W(D₅)`-chiral phase operator `U_chiral(m) = diag(exp(-i m χ_a))`. -/
def chiralPhaseMat (m : ℝ) : Matrix (Fin 32) (Fin 32) ℂ :=
  Matrix.diagonal fun a : Fin 32 =>
    Complex.exp (-(Complex.I * (m : ℂ) * (chiralitySign a : ℂ)))

/-- Concrete unitary `32 × 32` permutation matrix on `ℂ³²` induced by simple `W(B₅)` reflection
    `wb5BitAction k` (`k = 0..3` generate `S₅ ⊂ W(D₅)` and commute with `cliffordChirality`;
    `k = 4` equals `oddParityPermMat4` and anticommutes with `cliffordChirality`). -/
def wb5PermMat (k : Fin 5) : Matrix (Fin 32) (Fin 32) ℂ :=
  Matrix.of fun r c => if r = wb5BitAction k c then 1 else 0

/-- Fifth simple `W(D₅)` permutation matrix `P_{s₄ s₃ s₄} = P_{s₄} P_{s₃} P_{s₄}` on `ℂ³²`,
    completing all five `W(D₅)` generators commuting with `cliffordChirality` and `chiralPhaseMat`. -/
def wd5FifthPermMat : Matrix (Fin 32) (Fin 32) ℂ :=
  wb5PermMat 4 * wb5PermMat 3 * wb5PermMat 4

/-- Concrete unitary odd reflection matrix `P_{s₄}` on `ℂ³²` induced by `bitFlip 4` (`ε₅ ↦ -ε₅`),
    anticommuting with `cliffordChirality`. -/
def oddParityPermMat4 : Matrix (Fin 32) (Fin 32) ℂ :=
  Matrix.of fun r c => if r = bitFlip 4 c then 1 else 0

/-- Unprojected isotropic `32 × 32` Grover cell coin `(1 / 16) J₃₂ - I₃₂` on `ℂ³²`. -/
def grover32Mat : Matrix (Fin 32) (Fin 32) ℂ :=
  Matrix.of fun r c => (1 / 16 : ℂ) - if r = c then 1 else 0

/-- Normalized uniform `16`-port in-plane state on `c₀ ∈ v₀^⊥` (`1 / 4` on the `16` facets
    orthogonal to `v₀`, `0` on the `16` transverse bulk facets). -/
def uniformInPlaneState : Fin 32 → ℂ :=
  fun a => if gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0 then (1 / 4 : ℂ) else 0

private lemma evalS3Word_append (w₁ w₂ : List (Fin 6)) :
    evalS3Word (w₁ ++ w₂) = evalS3Word w₁ * evalS3Word w₂ := by
  induction w₁ with
  | nil => simp [evalS3Word]
  | cons k rest ih =>
      simp only [List.cons_append, evalS3Word, ih, mul_assoc]

private lemma s3Gen_relations :
    (∀ k : Fin 6, s3Gen k ^ 2 = 1) ∧
    (s3Gen 0 * s3Gen 1) ^ 3 = 1 ∧
    (s3Gen 1 * s3Gen 2) ^ 3 = 1 ∧
    (s3Gen 2 * s3Gen 3) ^ 3 = 1 ∧
    (s3Gen 3 * s3Gen 4) ^ 4 = 1 ∧
    (s3Gen 4 * s3Gen 5) ^ 3 = 1 ∧
    (s3Gen 0 * s3Gen 2) ^ 2 = 1 ∧
    (s3Gen 0 * s3Gen 3) ^ 2 = 1 ∧
    (s3Gen 0 * s3Gen 4) ^ 2 = 1 ∧
    (s3Gen 0 * s3Gen 5) ^ 2 = 1 ∧
    (s3Gen 1 * s3Gen 3) ^ 2 = 1 ∧
    (s3Gen 1 * s3Gen 4) ^ 2 = 1 ∧
    (s3Gen 1 * s3Gen 5) ^ 2 = 1 ∧
    (s3Gen 2 * s3Gen 4) ^ 2 = 1 ∧
    (s3Gen 2 * s3Gen 5) ^ 2 = 1 ∧
    (s3Gen 3 * s3Gen 5) ^ 2 = 1 := by
  refine ⟨?_, by decide, by decide, by decide, by decide, by decide,
    by decide, by decide, by decide, by decide, by decide,
    by decide, by decide, by decide, by decide, by decide⟩
  intro k
  fin_cases k <;> decide

private lemma s3_surjectivity :
    Fintype.card (Equiv.Perm (Fin 3)) = 6 ∧
    (∀ σ : Equiv.Perm (Fin 3), ∃ w : List (Fin 6), evalS3Word w = σ) ∧
    (∀ σ : Equiv.Perm (Fin 3), ∃ ws : List (Fin 5), evalS3Word (ws.flatMap emb3434Word) = σ) := by
  have hSubSurj :
      ∀ σ : Equiv.Perm (Fin 3), ∃ ws : List (Fin 5), evalS3Word (ws.flatMap emb3434Word) = σ := by
    intro σ
    have hCases :
        σ = 1 ∨ σ = Equiv.swap 1 2 ∨ σ = Equiv.swap 0 1 ∨
        σ = Equiv.swap 1 2 * Equiv.swap 0 1 ∨ σ = Equiv.swap 0 1 * Equiv.swap 1 2 ∨
        σ = Equiv.swap 0 1 * Equiv.swap 1 2 * Equiv.swap 0 1 := by
      revert σ; decide
    rcases hCases with rfl | rfl | rfl | rfl | rfl | rfl
    · exact ⟨[], by decide⟩
    · exact ⟨[2], by decide⟩
    · exact ⟨[3], by decide⟩
    · exact ⟨[2, 3], by decide⟩
    · exact ⟨[3, 2], by decide⟩
    · exact ⟨[3, 2, 3], by decide⟩
  refine ⟨by decide, ?_, hSubSurj⟩
  intro σ
  rcases hSubSurj σ with ⟨ws, hws⟩
  exact ⟨ws.flatMap emb3434Word, hws⟩

private lemma evalS3Word_wb5_image (w : List (Fin 5)) :
    evalS3Word (w.map Fin.castSucc) = 1 ∨
      evalS3Word (w.map Fin.castSucc) = Equiv.swap (1 : Fin 3) 2 := by
  induction w with
  | nil => exact Or.inl rfl
  | cons k rest ih =>
      simp only [List.map_cons, evalS3Word]
      have hk : s3Gen k.castSucc = 1 ∨ s3Gen k.castSucc = Equiv.swap (1 : Fin 3) 2 := by
        fin_cases k
        · exact Or.inl rfl
        · exact Or.inl rfl
        · exact Or.inl rfl
        · exact Or.inl rfl
        · exact Or.inr rfl
      rcases hk with h1 | h1 <;> rcases ih with h2 | h2
      · exact Or.inl (by rw [h1, h2, mul_one])
      · exact Or.inr (by rw [h1, h2, one_mul])
      · exact Or.inr (by rw [h1, h2, mul_one])
      · exact Or.inl (by rw [h1, h2]; decide)

private lemma evalS3Word_wb5_fixes_zero (w : List (Fin 5)) :
    evalS3Word (w.map Fin.castSucc) 0 = 0 := by
  rcases evalS3Word_wb5_image w with h | h <;> (rw [h]; decide)

private lemma evalS3Word_reverse_eq_inv (w : List (Fin 6)) :
    evalS3Word w.reverse = (evalS3Word w)⁻¹ := by
  induction w with
  | nil => simp [evalS3Word]
  | cons k rest ih =>
      simp only [List.reverse_cons, evalS3Word_append, evalS3Word, mul_one, ih, mul_inv_rev]
      have hkInv : s3Gen k = (s3Gen k)⁻¹ := by
        have hSq := s3Gen_relations.1 k
        rw [sq] at hSq
        exact eq_inv_of_mul_eq_one_left hSq
      rw [← hkInv]

private lemma global_proper_three_coloring :
    (∀ k : Fin 4, s3Gen ⟨k.val, by omega⟩ = 1) ∧
    evalS3Word [4, 3, 4] = 1 ∧
    (∀ w : List (Fin 5), evalS3Word (w.map Fin.castSucc) 0 = 0) ∧
    (s3Gen 4 1 = 2 ∧ s3Gen 4 2 = 1) ∧
    s3Gen 5 0 = 1 ∧
    (∀ (g : List (Fin 6)) (w : List (Fin 5)),
      evalS3Word (g ++ w.map Fin.castSucc ++ [5] ++ w.reverse.map Fin.castSucc) 0 ≠
        evalS3Word g 0) ∧
    (∀ a : Fin 32,
      (a ∈ evenSpinor16L → evalS3Word ((wb5WordForFacet a).map Fin.castSucc ++ [5]) 0 = 1) ∧
      (a ∈ oddSpinor16R → evalS3Word ((wb5WordForFacet a).map Fin.castSucc ++ [5]) 0 = 2)) := by
  have hProper : ∀ (g : List (Fin 6)) (w : List (Fin 5)),
      evalS3Word (g ++ w.map Fin.castSucc ++ [5] ++ w.reverse.map Fin.castSucc) 0 ≠
        evalS3Word g 0 := by
    intro g w
    have hAssoc :
        g ++ w.map Fin.castSucc ++ [5] ++ w.reverse.map Fin.castSucc =
          g ++ (w.map Fin.castSucc ++ [5] ++ w.reverse.map Fin.castSucc) := by
      simp [List.append_assoc]
    rw [hAssoc, evalS3Word_append, Equiv.Perm.mul_apply]
    intro hEq
    have hZero := (evalS3Word g).injective hEq
    rw [evalS3Word_append, evalS3Word_append, Equiv.Perm.mul_apply, Equiv.Perm.mul_apply,
      evalS3Word_wb5_fixes_zero w.reverse] at hZero
    have h50 : evalS3Word [5] 0 = 1 := by decide
    rw [h50] at hZero
    rcases evalS3Word_wb5_image w with h1 | h2
    · rw [h1] at hZero; revert hZero; decide
    · rw [h2] at hZero; revert hZero; decide
  have hLock : ∀ a : Fin 32,
      (a ∈ evenSpinor16L → evalS3Word ((wb5WordForFacet a).map Fin.castSucc ++ [5]) 0 = 1) ∧
      (a ∈ oddSpinor16R → evalS3Word ((wb5WordForFacet a).map Fin.castSucc ++ [5]) 0 = 2) := by
    have hFlipS3 : ∀ k : Fin 5,
        evalS3Word ((wb5FlipBitWord k).map Fin.castSucc) = Equiv.swap (1 : Fin 3) 2 := by
      intro k; fin_cases k <;> decide
    have hWordS3 : ∀ a : Fin 32,
        evalS3Word ((wb5WordForFacet a).map Fin.castSucc) =
          (Equiv.swap (1 : Fin 3) 2) ^ (spinorPopcount a) := by
      intro a
      unfold wb5WordForFacet spinorPopcount
      rw [Fin.sum_univ_five]
      simp only [List.map_append, evalS3Word_append]
      have hTerm : ∀ k : Fin 5,
          evalS3Word ((if spinorBitNat a k = 1 then wb5FlipBitWord k else []).map Fin.castSucc) =
            (Equiv.swap (1 : Fin 3) 2) ^ (spinorBitNat a k) := by
        intro k
        have hlt := spinorBitNat_lt_two a k
        have h01 : spinorBitNat a k = 0 ∨ spinorBitNat a k = 1 := by omega
        rcases h01 with h0 | h1
        · simp [h0, evalS3Word]
        · simp [h1, hFlipS3 k]
      rw [hTerm 0, hTerm 1, hTerm 2, hTerm 3, hTerm 4]
      simp only [← pow_add]
    intro a
    rw [evalS3Word_append, Equiv.Perm.mul_apply, hWordS3 a,
      show evalS3Word [5] 0 = 1 from by decide]
    have hPow2 : ∀ n : ℕ, (Equiv.swap (1 : Fin 3) 2) ^ n =
        if n % 2 = 0 then 1 else Equiv.swap (1 : Fin 3) 2 := by
      intro n
      induction n with
      | zero => simp
      | succ n ih =>
          rw [pow_succ, ih]
          by_cases hEven : n % 2 = 0
          · have hOdd : (n + 1) % 2 ≠ 0 := by omega
            simp [hEven, hOdd]
          · have hEven' : (n + 1) % 2 = 0 := by omega
            simp only [hEven, hEven', ↓reduceIte]
            decide
    rw [hPow2]
    constructor
    · intro ha
      have hT : spinorPopcount a % 2 = 0 := by
        have := (Finset.mem_filter.mp ha).2
        unfold isEvenSpinor at this
        simpa using this
      simp [hT]
    · intro ha
      have hF : spinorPopcount a % 2 ≠ 0 := by
        have := (Finset.mem_filter.mp ha).2
        unfold isEvenSpinor at this
        simpa using this
      simp only [hF, ↓reduceIte]
      decide
  refine ⟨?_, by decide, evalS3Word_wb5_fixes_zero, ⟨by decide, by decide⟩, by decide,
    hProper, hLock⟩
  intro k
  fin_cases k <;> decide

private lemma wb5BitAction_invol (k : Fin 5) (a : Fin 32) :
    wb5BitAction k (wb5BitAction k a) = a := by
  revert k a; decide

private lemma chiralitySign_wb5BitAction (k : Fin 5) (a : Fin 32) :
    chiralitySign (wb5BitAction k a) =
      if k = 4 then -chiralitySign a else chiralitySign a := by
  revert k a; decide

private lemma evalWord6_wb5_mulVec_facet (w : List (Fin 5)) (a : Fin 32) :
    (evalWord6 (w.map Fin.castSucc)).mulVec (orthoplexFacet32 a) =
      orthoplexFacet32 (evalWB5Mask w a) := by
  induction w with
  | nil => simp [evalWord6, evalWB5Mask]
  | cons k rest ih =>
      simp only [List.map_cons, evalWord6, evalWB5Mask, ← Matrix.mulVec_mulVec, ih,
        orthoplexFacet32_wb5_equivariant]

private lemma evalS3Word_wb5_eq_of_chirality (w : List (Fin 5)) (a : Fin 32) :
    evalS3Word (w.map Fin.castSucc) =
      if chiralitySign (evalWB5Mask w a) = chiralitySign a then 1
      else Equiv.swap (1 : Fin 3) 2 := by
  induction w with
  | nil => simp [evalS3Word, evalWB5Mask]
  | cons k rest ih =>
      simp only [List.map_cons, evalS3Word, evalWB5Mask, ih, chiralitySign_wb5BitAction]
      set b := evalWB5Mask rest a
      have hb : chiralitySign b = 1 ∨ chiralitySign b = -1 := by
        unfold chiralitySign; cases isEvenSpinor b <;> simp
      have ha : chiralitySign a = 1 ∨ chiralitySign a = -1 := by
        unfold chiralitySign; cases isEvenSpinor a <;> simp
      by_cases hk : k = 4
      · subst hk
        have hGen : s3Gen (4 : Fin 5).castSucc = Equiv.swap (1 : Fin 3) 2 := rfl
        rw [hGen]
        simp only [↓reduceIte]
        by_cases hEq : chiralitySign b = chiralitySign a
        · have hNe : -chiralitySign a ≠ chiralitySign a := by omega
          simp only [hEq, hNe, ↓reduceIte, mul_one]
        · have hNegEq : -chiralitySign b = chiralitySign a := by omega
          simp only [hEq, hNegEq, ↓reduceIte]
          decide
      · have hGen : s3Gen k.castSucc = 1 := by
          fin_cases k
          · rfl
          · rfl
          · rfl
          · rfl
          · exact absurd rfl hk
        rw [hGen, one_mul]
        simp only [hk, ↓reduceIte]

private lemma arbitrary_word_chirality_color_locking (w : List (Fin 5)) (a : Fin 32)
    (hFacet : (evalWord6 (w.map Fin.castSucc)).mulVec baseFacet5 = orthoplexFacet32 a) :
    (a ∈ evenSpinor16L →
      evalS3Word (w.map Fin.castSucc ++ [5] ++ w.reverse.map Fin.castSucc) 0 = 1) ∧
    (a ∈ oddSpinor16R →
      evalS3Word (w.map Fin.castSucc ++ [5] ++ w.reverse.map Fin.castSucc) 0 = 2) := by
  have hBase0 : baseFacet5 = orthoplexFacet32 0 := by
    ext r; fin_cases r <;> decide
  have hMask : evalWB5Mask w 0 = a := by
    apply orthoplexFacet32_injective
    rw [← evalWord6_wb5_mulVec_facet w 0, ← hBase0]
    exact hFacet
  have hS3 := evalS3Word_wb5_eq_of_chirality w 0
  rw [hMask, show chiralitySign 0 = 1 from by decide] at hS3
  have hEval : evalS3Word (w.map Fin.castSucc ++ [5] ++ w.reverse.map Fin.castSucc) 0 =
      evalS3Word (w.map Fin.castSucc) 1 := by
    rw [evalS3Word_append, evalS3Word_append, Equiv.Perm.mul_apply, Equiv.Perm.mul_apply,
      evalS3Word_wb5_fixes_zero w.reverse, show evalS3Word [5] 0 = 1 from by decide]
  rw [hEval, hS3]
  constructor
  · intro ha
    have hEven : isEvenSpinor a = true := (Finset.mem_filter.mp ha).2
    have hChi : chiralitySign a = 1 := by simp [chiralitySign, hEven]
    simp [hChi]
  · intro ha
    have hOdd : isEvenSpinor a = false := (Finset.mem_filter.mp ha).2
    have hChi : chiralitySign a = -1 := by simp [chiralitySign, hOdd]
    rw [hChi]
    decide

private lemma ridgeTriad3_props :
    Function.Injective ridgeTriadCell ∧
    (∀ k : Fin 3, gram6 (ridgeTriadCell k) (ridgeTriadCell k) = -4) ∧
    (∀ i j : Fin 3, i ≠ j → gram6 (ridgeTriadCell i) (ridgeTriadCell j) = -6) ∧
    (∀ k : Fin 3, ∀ j : Fin 3,
      (coxeter33343Gen ⟨j.val, by omega⟩).mulVec (ridgeTriadCell k) = ridgeTriadCell k) ∧
    (∀ k : Fin 3, evalS3Word (ridgeTriad3 k) 0 = k) ∧
    Fintype.card (Fin 3 × Fin 32) = 96 := by
  refine ⟨?_, ?_, by decide, ?_, ?_, by decide⟩
  · intro i j hEq
    fin_cases i <;> fin_cases j
    · rfl
    · have h5 := congrFun hEq 5; revert h5; decide
    · have h5 := congrFun hEq 5; revert h5; decide
    · have h5 := congrFun hEq 5; revert h5; decide
    · rfl
    · have h4 := congrFun hEq 4; revert h4; decide
    · have h5 := congrFun hEq 5; revert h5; decide
    · have h4 := congrFun hEq 4; revert h4; decide
    · rfl
  · intro k
    rw [ridgeTriadCell, gram6_mulVec_of_preserves (evalWord6_preserves_gramV6 _)]
    decide
  · intro k j
    fin_cases k <;> fin_cases j <;> (ext r; fin_cases r <;> decide)
  · intro k
    fin_cases k <;> decide

private lemma evalWord6_wf4_stabilizes (w : List (Fin 6)) (hw : ∀ g ∈ w, 2 ≤ g.val) :
    (evalWord6 w).mulVec embCell24 = embCell24 ∧
    (evalWord6 w).mulVec (simpleRoot5 0) = simpleRoot5 0 := by
  induction w with
  | nil => simp [evalWord6]
  | cons k rest ih =>
      have hk : 2 ≤ k.val := hw k List.mem_cons_self
      have hRest := ih (fun g hg => hw g (List.mem_cons_of_mem k hg))
      have hkFix24 : (coxeter33343Gen k).mulVec embCell24 = embCell24 := by
        fin_cases k
        · dsimp at hk; omega
        · dsimp at hk; omega
        · ext r; fin_cases r <;> decide
        · ext r; fin_cases r <;> decide
        · ext r; fin_cases r <;> decide
        · ext r; fin_cases r <;> decide
      have hkFixV0 : (coxeter33343Gen k).mulVec (simpleRoot5 0) = simpleRoot5 0 := by
        fin_cases k
        · dsimp at hk; omega
        · dsimp at hk; omega
        · ext r; fin_cases r <;> decide
        · ext r; fin_cases r <;> decide
        · ext r; fin_cases r <;> decide
        · ext r; fin_cases r <;> decide
      simp only [evalWord6, ← Matrix.mulVec_mulVec, hRest.1, hRest.2, hkFix24, hkFixV0,
        and_self]

private lemma edgeFigure24Word_wf4 (k : Fin 24) :
    ∀ g ∈ edgeFigure24Word k, 2 ≤ g.val := by
  fin_cases k <;> decide

private lemma edgeFigure24Cell_eq_vec (k : Fin 24) :
    edgeFigure24Cell k = edgeFigure24Vec k := by
  rw [edgeFigure24Cell, ← applyWord6_eq_evalWord6_mulVec]
  fin_cases k <;> (ext r; fin_cases r <;> decide)

private lemma edgeFigure24_orbit_props :
    (∀ k : Fin 24, ∀ g ∈ edgeFigure24Word k, 2 ≤ g.val) ∧
    (∀ k : Fin 24,
      (evalWord6 (edgeFigure24Word k)).mulVec embCell24 = embCell24 ∧
      (evalWord6 (edgeFigure24Word k)).mulVec (simpleRoot5 0) = simpleRoot5 0) ∧
    Function.Injective edgeFigure24Cell ∧
    (∀ k : Fin 24,
      gram6 embCell24 (edgeFigure24Cell k) = -4 ∧
      (gram6 embCell24 (edgeFigure24Cell k) : ℝ) / 2 = -2 ∧
      gram6 (edgeFigure24Cell k) (edgeFigure24Cell k) = -4) ∧
    (Finset.univ.filter fun k : Fin 24 => evalS3Word (edgeFigure24Word k) 0 = 0).card = 8 ∧
    (Finset.univ.filter fun k : Fin 24 => evalS3Word (edgeFigure24Word k) 0 = 1).card = 8 ∧
    (Finset.univ.filter fun k : Fin 24 => evalS3Word (edgeFigure24Word k) 0 = 2).card = 8 ∧
    Fintype.card (Fin 24) = 24 := by
  have hInj : Function.Injective edgeFigure24Cell := by
    have hVecInj :
        ∀ i j : Fin 24, (∀ r : Fin 6, edgeFigure24Vec i r = edgeFigure24Vec j r) → i = j := by
      decide
    intro i j hEq
    apply hVecInj i j
    intro r
    rw [← edgeFigure24Cell_eq_vec i, ← edgeFigure24Cell_eq_vec j, hEq]
  refine ⟨edgeFigure24Word_wf4,
    fun k => evalWord6_wf4_stabilizes (edgeFigure24Word k) (edgeFigure24Word_wf4 k),
    hInj, ?_, by decide, by decide, by decide, by decide⟩
  intro k
  have hStab := evalWord6_wf4_stabilizes (edgeFigure24Word k) (edgeFigure24Word_wf4 k)
  have hPres := evalWord6_preserves_gramV6 (edgeFigure24Word k)
  have hPair : gram6 embCell24 (edgeFigure24Cell k) = -4 := by
    rw [edgeFigure24Cell, ← hStab.1, gram6_mulVec_of_preserves hPres]
    decide
  have hPairHalf : (gram6 embCell24 (edgeFigure24Cell k) : ℝ) / 2 = -2 := by
    rw [hPair]; norm_num
  have hNorm : gram6 (edgeFigure24Cell k) (edgeFigure24Cell k) = -4 := by
    rw [edgeFigure24Cell, gram6_mulVec_of_preserves hPres]
    decide
  exact ⟨hPair, hPairHalf, hNorm⟩

private lemma chiralPhaseMat_eq_cos_sin (m : ℝ) :
    chiralPhaseMat m =
      (Real.cos m : ℂ) • (1 : Matrix (Fin 32) (Fin 32) ℂ) -
        (Complex.I * (Real.sin m : ℂ)) • cliffordChirality := by
  ext r c
  simp only [chiralPhaseMat, cliffordChirality, Matrix.sub_apply, Matrix.smul_apply,
    Matrix.diagonal_apply, Matrix.one_apply, smul_eq_mul]
  by_cases hrc : r = c
  · subst hrc
    simp only [↓reduceIte]
    unfold chiralitySign
    cases isEvenSpinor r
    · simp only [Bool.false_eq_true, ↓reduceIte, Int.cast_neg, Int.cast_one]
      have hArg : -(Complex.I * (m : ℂ) * (-1 : ℂ)) = (m : ℂ) * Complex.I := by ring
      rw [hArg, Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin]
      ring
    · simp only [↓reduceIte, Int.cast_one]
      have hArg : -(Complex.I * (m : ℂ) * (1 : ℂ)) = ((-m : ℝ) : ℂ) * Complex.I := by
        push_cast; ring
      rw [hArg, Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin,
        Real.cos_neg, Real.sin_neg]
      push_cast
      ring
  · simp only [hrc, ↓reduceIte]
    ring

private lemma chiralPhaseMat_conjTranspose (m : ℝ) :
    (chiralPhaseMat m)ᴴ = chiralPhaseMat (-m) := by
  rw [chiralPhaseMat_eq_cos_sin m, chiralPhaseMat_eq_cos_sin (-m),
    Matrix.conjTranspose_sub, Matrix.conjTranspose_smul, Matrix.conjTranspose_smul,
    Matrix.conjTranspose_one]
  have hChiH : cliffordChiralityᴴ = cliffordChirality := by
    ext r c
    simp only [Matrix.conjTranspose_apply, cliffordChirality, Matrix.diagonal_apply]
    by_cases hrc : r = c
    · subst hrc; simp
    · simp only [Ne.symm hrc, hrc, ↓reduceIte, star_zero]
  rw [hChiH, Real.cos_neg, Real.sin_neg]
  simp only [Complex.star_def, Complex.conj_ofReal, map_mul, Complex.conj_I]
  ext r c
  simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
  push_cast
  ring

private lemma chiralPhaseMat_unitary_and_parity :
    (∀ m : ℝ,
      (chiralPhaseMat m)ᴴ * chiralPhaseMat m = 1 ∧
      chiralPhaseMat m * (chiralPhaseMat m)ᴴ = 1 ∧
      chiralPhaseMat (-m) * chiralPhaseMat m = 1 ∧
      chiralPhaseMat m * chiralPhaseMat (-m) = 1) ∧
    (∀ (m : ℝ) (U_hop : Matrix (Fin 32) (Fin 32) ℂ),
      U_hopᴴ * U_hop = 1 → U_hop * U_hopᴴ = 1 →
      (chiralPhaseMat m * U_hop)ᴴ * (chiralPhaseMat m * U_hop) = 1 ∧
      (chiralPhaseMat m * U_hop) * (chiralPhaseMat m * U_hop)ᴴ = 1 ∧
      (U_hopᴴ * chiralPhaseMat (-m)) * (chiralPhaseMat m * U_hop) = 1) ∧
    (∀ (m : ℝ) (P_odd : Matrix (Fin 32) (Fin 32) ℂ),
      P_oddᴴ * P_odd = 1 → P_odd * P_oddᴴ = 1 →
      P_odd * cliffordChirality * P_oddᴴ = -cliffordChirality →
      P_odd * chiralPhaseMat m * P_oddᴴ = chiralPhaseMat (-m)) ∧
    (∀ (m : ℝ) (P_odd U_hop : Matrix (Fin 32) (Fin 32) ℂ),
      P_oddᴴ * P_odd = 1 → P_odd * P_oddᴴ = 1 →
      P_odd * cliffordChirality * P_oddᴴ = -cliffordChirality →
      P_odd * U_hop * P_oddᴴ = U_hop →
      P_odd * (chiralPhaseMat m * U_hop) * P_oddᴴ = chiralPhaseMat (-m) * U_hop) ∧
    (oddParityPermMat4ᴴ * oddParityPermMat4 = 1 ∧
     oddParityPermMat4 * oddParityPermMat4ᴴ = 1 ∧
     oddParityPermMat4 * cliffordChirality * oddParityPermMat4ᴴ = -cliffordChirality) := by
  have hInv : ∀ m : ℝ, chiralPhaseMat (-m) * chiralPhaseMat m = 1 := by
    intro m
    rw [chiralPhaseMat_eq_cos_sin (-m), chiralPhaseMat_eq_cos_sin m, Real.cos_neg, Real.sin_neg,
      Complex.ofReal_neg]
    have hChiSq : cliffordChirality * cliffordChirality = 1 := by
      rw [← sq]; exact cliffordChirality_props.2.2.1
    have hCS : (Real.cos m : ℂ) ^ 2 + (Real.sin m : ℂ) ^ 2 = 1 := by
      exact_mod_cast Real.cos_sq_add_sin_sq m
    have hI : Complex.I ^ 2 = -1 := Complex.I_sq
    calc
      ((Real.cos m : ℂ) • (1 : Matrix (Fin 32) (Fin 32) ℂ) -
          (Complex.I * (-(Real.sin m : ℂ))) • cliffordChirality) *
        ((Real.cos m : ℂ) • (1 : Matrix (Fin 32) (Fin 32) ℂ) -
          (Complex.I * (Real.sin m : ℂ)) • cliffordChirality)
          = ((Real.cos m : ℂ) ^ 2) • (1 : Matrix (Fin 32) (Fin 32) ℂ) -
              ((Complex.I * (Real.sin m : ℂ)) ^ 2) • (cliffordChirality * cliffordChirality) := by
            simp only [mul_sub, sub_mul, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul,
              Matrix.mul_one, smul_smul]
            ext r c
            simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
            ring
      _ = ((Real.cos m : ℂ) ^ 2 - (Complex.I * (Real.sin m : ℂ)) ^ 2) •
            (1 : Matrix (Fin 32) (Fin 32) ℂ) := by
            rw [hChiSq, ← sub_smul]
      _ = 1 := by
            have hOne : (Real.cos m : ℂ) ^ 2 - (Complex.I * (Real.sin m : ℂ)) ^ 2 = 1 := by
              linear_combination hCS - (Real.sin m : ℂ) ^ 2 * hI
            rw [hOne, one_smul]
  have hUnit : ∀ m : ℝ,
      (chiralPhaseMat m)ᴴ * chiralPhaseMat m = 1 ∧
      chiralPhaseMat m * (chiralPhaseMat m)ᴴ = 1 ∧
      chiralPhaseMat (-m) * chiralPhaseMat m = 1 ∧
      chiralPhaseMat m * chiralPhaseMat (-m) = 1 := by
    intro m
    have hR : chiralPhaseMat m * chiralPhaseMat (-m) = 1 := by
      simpa using hInv (-m)
    rw [chiralPhaseMat_conjTranspose]
    exact ⟨hInv m, hR, hInv m, hR⟩
  have hComp : ∀ (m : ℝ) (U_hop : Matrix (Fin 32) (Fin 32) ℂ),
      U_hopᴴ * U_hop = 1 → U_hop * U_hopᴴ = 1 →
      (chiralPhaseMat m * U_hop)ᴴ * (chiralPhaseMat m * U_hop) = 1 ∧
      (chiralPhaseMat m * U_hop) * (chiralPhaseMat m * U_hop)ᴴ = 1 ∧
      (U_hopᴴ * chiralPhaseMat (-m)) * (chiralPhaseMat m * U_hop) = 1 := by
    intro m U hUL hUR
    have hCL := (hUnit m).1
    have hCR := (hUnit m).2.1
    have hCInv := (hUnit m).2.2.1
    refine ⟨?_, ?_, ?_⟩
    · rw [Matrix.conjTranspose_mul]
      calc
        Uᴴ * (chiralPhaseMat m)ᴴ * (chiralPhaseMat m * U)
            = Uᴴ * ((chiralPhaseMat m)ᴴ * chiralPhaseMat m) * U := by simp only [Matrix.mul_assoc]
        _ = Uᴴ * 1 * U := by rw [hCL]
        _ = 1 := by rw [Matrix.mul_one, hUL]
    · rw [Matrix.conjTranspose_mul]
      calc
        chiralPhaseMat m * U * (Uᴴ * (chiralPhaseMat m)ᴴ)
            = chiralPhaseMat m * (U * Uᴴ) * (chiralPhaseMat m)ᴴ := by simp only [Matrix.mul_assoc]
        _ = chiralPhaseMat m * 1 * (chiralPhaseMat m)ᴴ := by rw [hUR]
        _ = 1 := by rw [Matrix.mul_one, hCR]
    · calc
        Uᴴ * chiralPhaseMat (-m) * (chiralPhaseMat m * U)
            = Uᴴ * (chiralPhaseMat (-m) * chiralPhaseMat m) * U := by simp only [Matrix.mul_assoc]
        _ = Uᴴ * 1 * U := by rw [hCInv]
        _ = 1 := by rw [Matrix.mul_one, hUL]
  have hParity : ∀ (m : ℝ) (P_odd : Matrix (Fin 32) (Fin 32) ℂ),
      P_oddᴴ * P_odd = 1 → P_odd * P_oddᴴ = 1 →
      P_odd * cliffordChirality * P_oddᴴ = -cliffordChirality →
      P_odd * chiralPhaseMat m * P_oddᴴ = chiralPhaseMat (-m) := by
    intro m P _ hPR hAnti
    rw [chiralPhaseMat_eq_cos_sin m, chiralPhaseMat_eq_cos_sin (-m), Real.cos_neg, Real.sin_neg,
      Complex.ofReal_neg]
    calc
      P * ((Real.cos m : ℂ) • (1 : Matrix (Fin 32) (Fin 32) ℂ) -
            (Complex.I * (Real.sin m : ℂ)) • cliffordChirality) * Pᴴ
          = (Real.cos m : ℂ) • (P * 1 * Pᴴ) -
              (Complex.I * (Real.sin m : ℂ)) • (P * cliffordChirality * Pᴴ) := by
            simp only [mul_sub, sub_mul, Matrix.mul_smul, Matrix.smul_mul]
      _ = (Real.cos m : ℂ) • (1 : Matrix (Fin 32) (Fin 32) ℂ) -
            (Complex.I * (Real.sin m : ℂ)) • (-cliffordChirality) := by
            rw [Matrix.mul_one, hPR, hAnti]
      _ = (Real.cos m : ℂ) • (1 : Matrix (Fin 32) (Fin 32) ℂ) -
            (Complex.I * (-(Real.sin m : ℂ))) • cliffordChirality := by
            ext r c
            simp only [Matrix.sub_apply, Matrix.smul_apply, Matrix.neg_apply, smul_eq_mul]
            ring
  have hParityComp : ∀ (m : ℝ) (P_odd U_hop : Matrix (Fin 32) (Fin 32) ℂ),
      P_oddᴴ * P_odd = 1 → P_odd * P_oddᴴ = 1 →
      P_odd * cliffordChirality * P_oddᴴ = -cliffordChirality →
      P_odd * U_hop * P_oddᴴ = U_hop →
      P_odd * (chiralPhaseMat m * U_hop) * P_oddᴴ = chiralPhaseMat (-m) * U_hop := by
    intro m P U hPL hPR hAnti hComm
    calc
      P * (chiralPhaseMat m * U) * Pᴴ
          = P * chiralPhaseMat m * (1 * U) * Pᴴ := by rw [Matrix.one_mul]; simp only [Matrix.mul_assoc]
      _ = P * chiralPhaseMat m * ((Pᴴ * P) * U) * Pᴴ := by rw [hPL]
      _ = (P * chiralPhaseMat m * Pᴴ) * (P * U * Pᴴ) := by simp only [Matrix.mul_assoc]
      _ = chiralPhaseMat (-m) * U := by rw [hParity m P hPL hPR hAnti, hComm]
  have hOdd4H : oddParityPermMat4ᴴ = oddParityPermMat4 := by
    ext r c
    simp only [Matrix.conjTranspose_apply, oddParityPermMat4, Matrix.of_apply]
    have hIff : c = bitFlip 4 r ↔ r = bitFlip 4 c := by
      constructor <;> (intro h; rw [h, bitFlip_invol])
    by_cases hrc : r = bitFlip 4 c
    · rw [hrc]
      simp only [bitFlip_invol, ↓reduceIte, star_one]
    · have hcr : c ≠ bitFlip 4 r := mt hIff.mp hrc
      simp only [hcr, hrc, ↓reduceIte, star_zero]
  have hOdd4Sq : oddParityPermMat4 * oddParityPermMat4 = 1 := by
    ext r c
    unfold oddParityPermMat4
    rw [monomial_mul_apply, bitFlip_invol]
    simp [Matrix.one_apply]
  have hOdd4Anti :
      oddParityPermMat4 * cliffordChirality * oddParityPermMat4ᴴ = -cliffordChirality := by
    rw [hOdd4H]
    have hStep : oddParityPermMat4 * cliffordChirality = -(cliffordChirality * oddParityPermMat4) := by
      ext r c
      simp only [cliffordChirality, Matrix.mul_diagonal, Matrix.diagonal_mul, Matrix.neg_apply,
        oddParityPermMat4, Matrix.of_apply]
      by_cases hrc : r = bitFlip 4 c
      · simp only [hrc, ↓reduceIte, chiralitySign_bitFlip]
        push_cast; ring
      · simp only [hrc, ↓reduceIte]; ring
    rw [hStep, neg_mul, Matrix.mul_assoc, hOdd4Sq, Matrix.mul_one]
  exact ⟨hUnit, hComp, hParity, hParityComp,
    ⟨by rw [hOdd4H]; exact hOdd4Sq, by rw [hOdd4H]; exact hOdd4Sq, hOdd4Anti⟩⟩

private lemma wb5PermMat_herm (k : Fin 5) : (wb5PermMat k)ᴴ = wb5PermMat k := by
  ext r c
  simp only [Matrix.conjTranspose_apply, wb5PermMat, Matrix.of_apply]
  have hIff : c = wb5BitAction k r ↔ r = wb5BitAction k c := by
    constructor <;> (intro h; rw [h, wb5BitAction_invol])
  by_cases hrc : r = wb5BitAction k c
  · rw [hrc]
    simp only [wb5BitAction_invol, ↓reduceIte, star_one]
  · have hcr : c ≠ wb5BitAction k r := mt hIff.mp hrc
    simp only [hcr, hrc, ↓reduceIte, star_zero]

private lemma wb5PermMat_sq (k : Fin 5) : wb5PermMat k * wb5PermMat k = 1 := by
  ext r c
  unfold wb5PermMat
  rw [monomial_mul_apply, wb5BitAction_invol]
  simp [Matrix.one_apply]

private lemma wb5PermMat_four_eq : wb5PermMat 4 = oddParityPermMat4 := by
  ext r c
  simp [wb5PermMat, oddParityPermMat4, wb5BitAction]

private lemma wd5PermMat_commutation :
    (∀ k : Fin 4,
      (wb5PermMat k.castSucc)ᴴ * wb5PermMat k.castSucc = 1 ∧
      wb5PermMat k.castSucc * (wb5PermMat k.castSucc)ᴴ = 1 ∧
      wb5PermMat k.castSucc * cliffordChirality * (wb5PermMat k.castSucc)ᴴ = cliffordChirality ∧
      ∀ m : ℝ, wb5PermMat k.castSucc * chiralPhaseMat m * (wb5PermMat k.castSucc)ᴴ =
        chiralPhaseMat m) ∧
    (wd5FifthPermMatᴴ * wd5FifthPermMat = 1 ∧
     wd5FifthPermMat * wd5FifthPermMatᴴ = 1 ∧
     wd5FifthPermMat * cliffordChirality * wd5FifthPermMatᴴ = cliffordChirality ∧
     ∀ m : ℝ, wd5FifthPermMat * chiralPhaseMat m * wd5FifthPermMatᴴ = chiralPhaseMat m) ∧
    wb5PermMat 4 = oddParityPermMat4 := by
  have hCommPhase : ∀ (P : Matrix (Fin 32) (Fin 32) ℂ),
      P * Pᴴ = 1 → P * cliffordChirality * Pᴴ = cliffordChirality →
      ∀ m : ℝ, P * chiralPhaseMat m * Pᴴ = chiralPhaseMat m := by
    intro P hPR hChi m
    rw [chiralPhaseMat_eq_cos_sin m]
    calc
      P * ((Real.cos m : ℂ) • (1 : Matrix (Fin 32) (Fin 32) ℂ) -
            (Complex.I * (Real.sin m : ℂ)) • cliffordChirality) * Pᴴ
          = (Real.cos m : ℂ) • (P * 1 * Pᴴ) -
              (Complex.I * (Real.sin m : ℂ)) • (P * cliffordChirality * Pᴴ) := by
            simp only [mul_sub, sub_mul, Matrix.mul_smul, Matrix.smul_mul]
      _ = (Real.cos m : ℂ) • (1 : Matrix (Fin 32) (Fin 32) ℂ) -
            (Complex.I * (Real.sin m : ℂ)) • cliffordChirality := by
            rw [Matrix.mul_one, hPR, hChi]
  have hS5 : ∀ k : Fin 4,
      (wb5PermMat k.castSucc)ᴴ * wb5PermMat k.castSucc = 1 ∧
      wb5PermMat k.castSucc * (wb5PermMat k.castSucc)ᴴ = 1 ∧
      wb5PermMat k.castSucc * cliffordChirality * (wb5PermMat k.castSucc)ᴴ = cliffordChirality ∧
      ∀ m : ℝ, wb5PermMat k.castSucc * chiralPhaseMat m * (wb5PermMat k.castSucc)ᴴ =
        chiralPhaseMat m := by
    intro k
    have hL : (wb5PermMat k.castSucc)ᴴ * wb5PermMat k.castSucc = 1 := by
      rw [wb5PermMat_herm]; exact wb5PermMat_sq k.castSucc
    have hR : wb5PermMat k.castSucc * (wb5PermMat k.castSucc)ᴴ = 1 := by
      rw [wb5PermMat_herm]; exact wb5PermMat_sq k.castSucc
    have hNe4 : k.castSucc ≠ (4 : Fin 5) := by
      intro h; have := congrArg Fin.val h; dsimp at this; omega
    have hStep : wb5PermMat k.castSucc * cliffordChirality =
        cliffordChirality * wb5PermMat k.castSucc := by
      ext r c
      simp only [cliffordChirality, Matrix.mul_diagonal, Matrix.diagonal_mul, wb5PermMat,
        Matrix.of_apply]
      by_cases hrc : r = wb5BitAction k.castSucc c
      · simp only [hrc, ↓reduceIte, chiralitySign_wb5BitAction, hNe4]; ring
      · simp only [hrc, ↓reduceIte]; ring
    have hChi :
        wb5PermMat k.castSucc * cliffordChirality * (wb5PermMat k.castSucc)ᴴ =
          cliffordChirality := by
      rw [wb5PermMat_herm, hStep, Matrix.mul_assoc, wb5PermMat_sq, Matrix.mul_one]
    exact ⟨hL, hR, hChi, hCommPhase _ hR hChi⟩
  have h5H : wd5FifthPermMatᴴ = wd5FifthPermMat := by
    unfold wd5FifthPermMat
    simp only [Matrix.conjTranspose_mul, wb5PermMat_herm, Matrix.mul_assoc]
  have h5Sq : wd5FifthPermMat * wd5FifthPermMat = 1 := by
    unfold wd5FifthPermMat
    calc
      wb5PermMat 4 * wb5PermMat 3 * wb5PermMat 4 * (wb5PermMat 4 * wb5PermMat 3 * wb5PermMat 4)
          = wb5PermMat 4 * wb5PermMat 3 * (wb5PermMat 4 * wb5PermMat 4) *
              wb5PermMat 3 * wb5PermMat 4 := by simp only [Matrix.mul_assoc]
      _ = wb5PermMat 4 * (wb5PermMat 3 * wb5PermMat 3) * wb5PermMat 4 := by
            rw [wb5PermMat_sq 4, Matrix.mul_one]; simp only [Matrix.mul_assoc]
      _ = wb5PermMat 4 * wb5PermMat 4 := by rw [wb5PermMat_sq 3, Matrix.mul_one]
      _ = 1 := wb5PermMat_sq 4
  have h5L : wd5FifthPermMatᴴ * wd5FifthPermMat = 1 := by rw [h5H]; exact h5Sq
  have h5R : wd5FifthPermMat * wd5FifthPermMatᴴ = 1 := by rw [h5H]; exact h5Sq
  have h5Chi : wd5FifthPermMat * cliffordChirality * wd5FifthPermMatᴴ = cliffordChirality := by
    have h4Anti : wb5PermMat 4 * cliffordChirality * (wb5PermMat 4)ᴴ = -cliffordChirality := by
      rw [wb5PermMat_four_eq]; exact chiralPhaseMat_unitary_and_parity.2.2.2.2.2.2
    have h3Comm : wb5PermMat 3 * cliffordChirality * (wb5PermMat 3)ᴴ = cliffordChirality :=
      (hS5 3).2.2.1
    rw [h5H]
    unfold wd5FifthPermMat
    calc
      wb5PermMat 4 * wb5PermMat 3 * wb5PermMat 4 * cliffordChirality *
          (wb5PermMat 4 * wb5PermMat 3 * wb5PermMat 4)
          = wb5PermMat 4 * (wb5PermMat 3 * (wb5PermMat 4 * cliffordChirality * (wb5PermMat 4)ᴴ) *
              (wb5PermMat 3)ᴴ) * (wb5PermMat 4)ᴴ := by
            simp only [wb5PermMat_herm, Matrix.mul_assoc]
      _ = wb5PermMat 4 * (wb5PermMat 3 * (-cliffordChirality) * (wb5PermMat 3)ᴴ) *
            (wb5PermMat 4)ᴴ := by rw [h4Anti]
      _ = wb5PermMat 4 * (-(wb5PermMat 3 * cliffordChirality * (wb5PermMat 3)ᴴ)) *
            (wb5PermMat 4)ᴴ := by simp only [Matrix.mul_neg, Matrix.neg_mul]
      _ = -(wb5PermMat 4 * cliffordChirality * (wb5PermMat 4)ᴴ) := by
            rw [h3Comm]; simp only [Matrix.mul_neg, Matrix.neg_mul]
      _ = cliffordChirality := by rw [h4Anti, neg_neg]
  exact ⟨hS5, ⟨h5L, h5R, h5Chi, hCommPhase _ h5R h5Chi⟩, wb5PermMat_four_eq⟩

private lemma grover32_in_plane_bulk_leakage :
    (Finset.univ.filter fun a : Fin 32 => gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0).card = 16 ∧
    (Finset.univ.filter fun a : Fin 32 => gram6 (simpleRoot5 0) (orthoplexFacet32 a) ≠ 0).card = 16 ∧
    (∀ a : Fin 32,
      gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0 →
        (grover32Mat.mulVec uniformInPlaneState) a = 0) ∧
    (∀ a : Fin 32,
      gram6 (simpleRoot5 0) (orthoplexFacet32 a) ≠ 0 →
        (grover32Mat.mulVec uniformInPlaneState) a = (1 / 4 : ℂ)) := by
  have hInCard :
      (Finset.univ.filter fun a : Fin 32 =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0).card = 16 := by decide
  have hOutCard :
      (Finset.univ.filter fun a : Fin 32 =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) ≠ 0).card = 16 := by decide
  have hSumState : (∑ b : Fin 32, uniformInPlaneState b) = 4 := by
    unfold uniformInPlaneState
    rw [← Finset.sum_filter, Finset.sum_const, hInCard]
    norm_num
  have hMulVec : ∀ a : Fin 32,
      (grover32Mat.mulVec uniformInPlaneState) a = (1 / 4 : ℂ) - uniformInPlaneState a := by
    intro a
    simp only [Matrix.mulVec, dotProduct, grover32Mat, Matrix.of_apply, sub_mul,
      Finset.sum_sub_distrib, ← Finset.mul_sum, hSumState, ite_mul, one_mul, zero_mul,
      Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
    ring
  refine ⟨hInCard, hOutCard, ?_, ?_⟩
  · intro a hIn
    rw [hMulVec a, uniformInPlaneState]
    simp only [hIn, ↓reduceIte]
    ring
  · intro a hOut
    rw [hMulVec a, uniformInPlaneState]
    simp only [hOut, ↓reduceIte]
    ring

/--
Scope: Constructs the canonical global surjective Coxeter homomorphism `φ : Γ_{33343} ↠ S₃`
(`φ(s₀..s₃) = 1`, `φ(s₄) = (1 2)`, `φ(s₅) = (0 1)`), proving all `15` Coxeter braid relations,
surjectivity of both `Γ_{33343}` and the embedded `[3, 4, 3, 4]` subgroup onto all `6` elements of
`S₃`, triviality on `W(D₅)`, Color-`0` stabilization by `W(B₅)`, universal proper 3-coloring
across all adjacent cells of the infinite 5D honeycomb, arbitrary-word chirality-to-color locking
(`16_L → Color 1`, `16_R → Color 2`) for every `W(B₅)` word `w` mapping `baseFacet5` to
`orthoplexFacet32 a` (plus the canonical `wb5WordForFacet a` corollary), the explicit 3-cell
tetrahedral-ridge triad (`ridgeTriadCell`, mutually adjacent with `gram6 = -6`, fixed by
`⟨s₀, s₁, s₂⟩`, colored `0, 1, 2`, with `3 × 32 = 96` facet ports), and the explicit 24-cell
`W(F₄) = ⟨s₂, s₃, s₄, s₅⟩` edge-figure orbit around `embCell24` (`edgeFigure24Cell`, 24 pairwise
distinct 5-orthoplex cells with `gram6 embCell24 c = -4`, i.e. `⟨c₂₄, c⟩_{unit-root} = -2`,
partitioned exactly `8 + 8 + 8` by `S₃` color). Also proves exact unitarity, memoryless
reversibility, `W(D₅)` permutation commutation on all five simple `W(D₅)` generators (`s₀..s₃` via
`wb5PermMat` and `s₄ s₃ s₄` via `wd5FifthPermMat`), and odd-reflection parity conjugation
`P_odd U_chiral(m) P_oddᴴ = U_chiral(-m)` for `chiralPhaseMat m` (and composite
`chiralPhaseMat m * U_hop`) instantiated on `s₄` (`oddParityPermMat4 = wb5PermMat 4`), alongside
the exact `100%` single-beat in-plane-to-bulk leakage witness for the unprojected `32`-port Grover
coin on `v₀^⊥`.

Does not prove:
1. Exhaustive BFS maximality proof that `W_⊥(v₀)` has index `1` in `Stab_Γ(v₀)` across all
   infinitely many group elements (proves the explicit `[3, 4, 3, 4]` embedding plus exact
   arithmetic `2 ∣ r₁` and `4 ∣ r₁` parity bounds; full Vinberg maximality of the infinite
   reflection lattice is verified across `4,000` BFS roots in the companion TypeScript lab);
2. Faithfulness of the `GL(6, ℤ)` geometric representation of `[3, 3, 3, 4, 3]` (`φ` is proved on
   the abstract Coxeter presentation via all `15` braid relations; faithfulness of the geometric
   Tits representation is standard Coxeter theory and not re-proved in Lean);
3. IR chiral domain-wall or orbifold localization turning the `3` spatial cell-color tastes
   (`3 × 32 = 96`) into `3` chiral `16_L` generations without mirror doubling;
4. 5D warped-bulk Seeley-DeWitt heat-kernel derivation, brane projection suppressing bulk leakage
   of isotropic 5D Grover coins, and Euclidean `𝔼⁴` horosphere to Lorentzian `ℝ^{3,1}` Wick
   continuation.
-/
theorem thm_fose_global_s3_three_coloring_m96_and_chiral_parity_scope :
    -- (1) Canonical global S₃ 3-coloring homomorphism φ : Γ_{33343} ↠ S₃ (3 x 32 = 96, 8 + 8 + 8 = 24)
    ((∀ k : Fin 6, s3Gen k ^ 2 = 1) ∧
     ((s3Gen 0 * s3Gen 1) ^ 3 = 1 ∧
      (s3Gen 1 * s3Gen 2) ^ 3 = 1 ∧
      (s3Gen 2 * s3Gen 3) ^ 3 = 1 ∧
      (s3Gen 3 * s3Gen 4) ^ 4 = 1 ∧
      (s3Gen 4 * s3Gen 5) ^ 3 = 1 ∧
      (s3Gen 0 * s3Gen 2) ^ 2 = 1 ∧
      (s3Gen 0 * s3Gen 3) ^ 2 = 1 ∧
      (s3Gen 0 * s3Gen 4) ^ 2 = 1 ∧
      (s3Gen 0 * s3Gen 5) ^ 2 = 1 ∧
      (s3Gen 1 * s3Gen 3) ^ 2 = 1 ∧
      (s3Gen 1 * s3Gen 4) ^ 2 = 1 ∧
      (s3Gen 1 * s3Gen 5) ^ 2 = 1 ∧
      (s3Gen 2 * s3Gen 4) ^ 2 = 1 ∧
      (s3Gen 2 * s3Gen 5) ^ 2 = 1 ∧
      (s3Gen 3 * s3Gen 5) ^ 2 = 1) ∧
     Fintype.card (Equiv.Perm (Fin 3)) = 6 ∧
     (∀ σ : Equiv.Perm (Fin 3), ∃ w : List (Fin 6), evalS3Word w = σ) ∧
     (∀ σ : Equiv.Perm (Fin 3), ∃ ws : List (Fin 5), evalS3Word (ws.flatMap emb3434Word) = σ) ∧
     (∀ k : Fin 4, s3Gen ⟨k.val, by omega⟩ = 1) ∧
     evalS3Word [4, 3, 4] = 1 ∧
     (∀ w : List (Fin 5), evalS3Word (w.map Fin.castSucc) 0 = 0) ∧
     (s3Gen 4 1 = 2 ∧ s3Gen 4 2 = 1) ∧
     s3Gen 5 0 = 1 ∧
     (∀ (g : List (Fin 6)) (w : List (Fin 5)),
       evalS3Word (g ++ w.map Fin.castSucc ++ [5] ++ w.reverse.map Fin.castSucc) 0 ≠
         evalS3Word g 0) ∧
     (∀ (w : List (Fin 5)) (a : Fin 32),
       (evalWord6 (w.map Fin.castSucc)).mulVec baseFacet5 = orthoplexFacet32 a →
       (a ∈ evenSpinor16L →
         evalS3Word (w.map Fin.castSucc ++ [5] ++ w.reverse.map Fin.castSucc) 0 = 1) ∧
       (a ∈ oddSpinor16R →
         evalS3Word (w.map Fin.castSucc ++ [5] ++ w.reverse.map Fin.castSucc) 0 = 2)) ∧
     (∀ a : Fin 32,
       (a ∈ evenSpinor16L → evalS3Word ((wb5WordForFacet a).map Fin.castSucc ++ [5]) 0 = 1) ∧
       (a ∈ oddSpinor16R → evalS3Word ((wb5WordForFacet a).map Fin.castSucc ++ [5]) 0 = 2)) ∧
     (Function.Injective ridgeTriadCell ∧
      (∀ k : Fin 3, gram6 (ridgeTriadCell k) (ridgeTriadCell k) = -4) ∧
      (∀ i j : Fin 3, i ≠ j → gram6 (ridgeTriadCell i) (ridgeTriadCell j) = -6) ∧
      (∀ k : Fin 3, ∀ j : Fin 3,
        (coxeter33343Gen ⟨j.val, by omega⟩).mulVec (ridgeTriadCell k) = ridgeTriadCell k) ∧
      (∀ k : Fin 3, evalS3Word (ridgeTriad3 k) 0 = k) ∧
      Fintype.card (Fin 3 × Fin 32) = 96) ∧
     ((∀ k : Fin 24, ∀ g ∈ edgeFigure24Word k, 2 ≤ g.val) ∧
      (∀ k : Fin 24,
        (evalWord6 (edgeFigure24Word k)).mulVec embCell24 = embCell24 ∧
        (evalWord6 (edgeFigure24Word k)).mulVec (simpleRoot5 0) = simpleRoot5 0) ∧
      Function.Injective edgeFigure24Cell ∧
      (∀ k : Fin 24,
        gram6 embCell24 (edgeFigure24Cell k) = -4 ∧
        (gram6 embCell24 (edgeFigure24Cell k) : ℝ) / 2 = -2 ∧
        gram6 (edgeFigure24Cell k) (edgeFigure24Cell k) = -4) ∧
      (Finset.univ.filter fun k : Fin 24 => evalS3Word (edgeFigure24Word k) 0 = 0).card = 8 ∧
      (Finset.univ.filter fun k : Fin 24 => evalS3Word (edgeFigure24Word k) 0 = 1).card = 8 ∧
      (Finset.univ.filter fun k : Fin 24 => evalS3Word (edgeFigure24Word k) 0 = 2).card = 8 ∧
      Fintype.card (Fin 24) = 24)) ∧
    -- (2) Exact 32-port W(D₅)-chiral parity conjugation and unprojected Grover bulk-leakage witness
    ((∀ m : ℝ,
      (chiralPhaseMat m)ᴴ * chiralPhaseMat m = 1 ∧
      chiralPhaseMat m * (chiralPhaseMat m)ᴴ = 1 ∧
      chiralPhaseMat (-m) * chiralPhaseMat m = 1 ∧
      chiralPhaseMat m * chiralPhaseMat (-m) = 1) ∧
     (∀ (m : ℝ) (U_hop : Matrix (Fin 32) (Fin 32) ℂ),
      U_hopᴴ * U_hop = 1 → U_hop * U_hopᴴ = 1 →
      (chiralPhaseMat m * U_hop)ᴴ * (chiralPhaseMat m * U_hop) = 1 ∧
      (chiralPhaseMat m * U_hop) * (chiralPhaseMat m * U_hop)ᴴ = 1 ∧
      (U_hopᴴ * chiralPhaseMat (-m)) * (chiralPhaseMat m * U_hop) = 1) ∧
     (∀ (m : ℝ) (P_odd : Matrix (Fin 32) (Fin 32) ℂ),
      P_oddᴴ * P_odd = 1 → P_odd * P_oddᴴ = 1 →
      P_odd * cliffordChirality * P_oddᴴ = -cliffordChirality →
      P_odd * chiralPhaseMat m * P_oddᴴ = chiralPhaseMat (-m)) ∧
     (∀ (m : ℝ) (P_odd U_hop : Matrix (Fin 32) (Fin 32) ℂ),
      P_oddᴴ * P_odd = 1 → P_odd * P_oddᴴ = 1 →
      P_odd * cliffordChirality * P_oddᴴ = -cliffordChirality →
      P_odd * U_hop * P_oddᴴ = U_hop →
      P_odd * (chiralPhaseMat m * U_hop) * P_oddᴴ = chiralPhaseMat (-m) * U_hop) ∧
     (∀ k : Fin 4,
      (wb5PermMat k.castSucc)ᴴ * wb5PermMat k.castSucc = 1 ∧
      wb5PermMat k.castSucc * (wb5PermMat k.castSucc)ᴴ = 1 ∧
      wb5PermMat k.castSucc * cliffordChirality * (wb5PermMat k.castSucc)ᴴ = cliffordChirality ∧
      ∀ m : ℝ, wb5PermMat k.castSucc * chiralPhaseMat m * (wb5PermMat k.castSucc)ᴴ =
        chiralPhaseMat m) ∧
     (wd5FifthPermMatᴴ * wd5FifthPermMat = 1 ∧
      wd5FifthPermMat * wd5FifthPermMatᴴ = 1 ∧
      wd5FifthPermMat * cliffordChirality * wd5FifthPermMatᴴ = cliffordChirality ∧
      ∀ m : ℝ, wd5FifthPermMat * chiralPhaseMat m * wd5FifthPermMatᴴ = chiralPhaseMat m) ∧
     (wb5PermMat 4 = oddParityPermMat4 ∧
      oddParityPermMat4ᴴ * oddParityPermMat4 = 1 ∧
      oddParityPermMat4 * oddParityPermMat4ᴴ = 1 ∧
      oddParityPermMat4 * cliffordChirality * oddParityPermMat4ᴴ = -cliffordChirality) ∧
     ((Finset.univ.filter fun a : Fin 32 =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0).card = 16 ∧
      (Finset.univ.filter fun a : Fin 32 =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) ≠ 0).card = 16 ∧
      (∀ a : Fin 32,
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0 →
          (grover32Mat.mulVec uniformInPlaneState) a = 0) ∧
      (∀ a : Fin 32,
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) ≠ 0 →
          (grover32Mat.mulVec uniformInPlaneState) a = (1 / 4 : ℂ)))) := by
  exact ⟨⟨s3Gen_relations.1, s3Gen_relations.2, s3_surjectivity.1, s3_surjectivity.2.1,
      s3_surjectivity.2.2, global_proper_three_coloring.1, global_proper_three_coloring.2.1,
      global_proper_three_coloring.2.2.1, global_proper_three_coloring.2.2.2.1,
      global_proper_three_coloring.2.2.2.2.1, global_proper_three_coloring.2.2.2.2.2.1,
      arbitrary_word_chirality_color_locking, global_proper_three_coloring.2.2.2.2.2.2,
      ridgeTriad3_props, edgeFigure24_orbit_props⟩,
    ⟨chiralPhaseMat_unitary_and_parity.1, chiralPhaseMat_unitary_and_parity.2.1,
      chiralPhaseMat_unitary_and_parity.2.2.1, chiralPhaseMat_unitary_and_parity.2.2.2.1,
      wd5PermMat_commutation.1, wd5PermMat_commutation.2.1,
      ⟨wd5PermMat_commutation.2.2, chiralPhaseMat_unitary_and_parity.2.2.2.2.1,
        chiralPhaseMat_unitary_and_parity.2.2.2.2.2.1,
        chiralPhaseMat_unitary_and_parity.2.2.2.2.2.2⟩,
      grover32_in_plane_bulk_leakage⟩⟩

end FiveOrthoplex33343Spin10AndIndexOneEmbedding
end Vibe
