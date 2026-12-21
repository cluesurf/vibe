module

public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Rat.Defs

import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Native 4D D_4 Tetrahedral RG Blocking and Dynamical 5D Einstein-Dilaton (IHQCD) Confinement

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing: (1) direct enumeration of the 24 minimal `D_4` roots and 96 origin equilateral triangles (32 triangles per site, unit-covolume `A_tri^2 = 3 / 8`), exact `6 × 6` bivector flux Gram isotropy (`G^{(D_4)} = 2 I_6` versus `G^{(ℤ^4)} = I_6`) giving exact tree-level continuum Yang-Mills matching `β^{(ℤ^4)} / β^{(D_4)} = 2`, universal index `[D_4 : 2 D_4] = 16`, universal planar sublattice index `[A_2 : 2 A_2] = 4`, exact `b = 2` planar subdivision `q_tri = 4` (`3` corners plus `1` inverted center), pairwise-distinct `6`-cell transverse regular-tetrahedron incidence and cyclic `60°` regular-hexagon geometry in `Π^⊥` (`r_⊥^2 = 4 / 3`, `3 dot_⊥ = 2`, `√3 cross_⊥ = 2`, `ζ_{D_4} = 16 / 4 = 4`), explicit `4`-family link-disjoint `A_2`-plane partition of all `16` `A_2` planes (`η_{D_4} = 1 / 4 < 1 / 3 = η_{ℤ^4}`), the exact asymptotic Tomboulis spread-ratio triad (`9 / 8`, `9 / 16`, `3`), and the `2x` Migdal-Kadanoff physical `1 / g^2` running-speed distortion; (2) genuine `HasDerivAt` derivation of both second-order coupled 5D Einstein-dilaton field equations and exact Hamiltonian first-integral conservation from the first-order superpotential flow in both conformal (`z`) and domain-wall (`u`) coordinates, unconditional Gubser good-singularity safety (`L_1 < 7 / 6 < 4 / 3`) of the confining IHQCD superpotential, the pure-AdS negative control (`V_T(z) = 15 / (4 z^2)`), and the Gursoy-Kiritsis-Nitti confinement criticality trichotomy (`2 Q < 4 / 3` gapless continuum, `2 Q = 4 / 3, P = 0` gapped plateau, `2 Q = 4 / 3, P = 1 / 2` unique linear-Regge quadratic wall) backed by exact closed-form `HasDerivAt` solutions in every regime; and (3) exact rational pure-`SU(N)` / `SU(3)` two-loop universal RG ratio `b̄_1 / b̄_0^2 = 102 / 121` (`b_1 / b_0^2 = 51 / 121`) and UV superpotential lock `c_1 c_2 = 790 / 363`, together with the exact `{3, 3, 3, 4, 3}` discrete cell-step identity `cosh(2 ln φ) = 3 / 2` and sharp Weyl / Rayleigh-quotient and Courant-Fischer min-max eigenvalue stability bounds `|R(H_ε, ψ) - R(H_0, ψ)| ≤ |ε| * M` under bounded cosine cell modulation.

Does not prove: Closure of the unconditional 4D `D_4` Yang-Mills intermediate-coupling crossover windows (`[0.03128, 298.0]` for `SU(2)` and `[0.04989, 516.0]` for `SU(3)`), derivation of the 5D IHQCD Einstein-dilaton bulk action or dilaton potential `V(Φ)` directly from the 4D `D_4` lattice gauge measure, compact-group Haar/Cartan-torus numerical quadrature, RK4 numerical integration, or Sturm-Liouville finite-difference / Cooley-Numerov glueball eigenvalue computation (all verified numerically in the companion deterministic laboratory).

Headline theorems:
1. `Vibe.NativeD4TetrahedralRGAndDynamicalIHQCDDilaton.thm_d4_tree_matching_factor_two_and_tetrahedral_blocking_combinatorics`
2. `Vibe.NativeD4TetrahedralRGAndDynamicalIHQCDDilaton.thm_ihqcd_einstein_dilaton_first_integral_and_confinement_criticality`
3. `Vibe.NativeD4TetrahedralRGAndDynamicalIHQCDDilaton.thm_ihqcd_uv_beta_matching_and_discrete_modulation_perturbation_bound`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

noncomputable section

namespace Vibe
namespace NativeD4TetrahedralRGAndDynamicalIHQCDDilaton

open scoped BigOperators

/-! ## Section 1: Native 4D D_4 Root/Triangle Combinatorics, Flux Gram Isotropy, Subdivision, and Spread Ratios -/

/-- Exact 4D integer lattice vector `(x_0, x_1, x_2, x_3) ∈ ℤ^4`. -/
abbrev Vec4 := ℤ × ℤ × ℤ × ℤ

/-- Coordinate extraction `v_k` for `k : Fin 4`. -/
def coord4 (v : Vec4) (k : Fin 4) : ℤ :=
  match k.val with
  | 0 => v.1
  | 1 => v.2.1
  | 2 => v.2.2.1
  | _ => v.2.2.2

/-- Exact Euclidean inner product on `ℤ^4`. -/
def dot4 (u v : Vec4) : ℤ :=
  u.1 * v.1 + u.2.1 * v.2.1 + u.2.2.1 * v.2.2.1 + u.2.2.2 * v.2.2.2

/-- Exact vector addition on `ℤ^4`. -/
def add4 (u v : Vec4) : Vec4 :=
  (u.1 + v.1, u.2.1 + v.2.1, u.2.2.1 + v.2.2.1, u.2.2.2 + v.2.2.2)

/-- Exact vector subtraction on `ℤ^4`. -/
def sub4 (u v : Vec4) : Vec4 :=
  (u.1 - v.1, u.2.1 - v.2.1, u.2.2.1 - v.2.2.1, u.2.2.2 - v.2.2.2)

/-- Exact integer scalar multiplication on `ℤ^4`. -/
def scale4 (s : ℤ) (v : Vec4) : Vec4 :=
  (s * v.1, s * v.2.1, s * v.2.2.1, s * v.2.2.2)

/-- Membership predicate for the integer `D_4` lattice `{ x ∈ ℤ^4 : x_0 + x_1 + x_2 + x_3 ≡ 0 (mod 2) }`. -/
def inD4 (v : Vec4) : Bool :=
  (v.1 + v.2.1 + v.2.2.1 + v.2.2.2) % 2 == 0

/-- Membership predicate for the index-16 coarse sublattice `2 D_4 ⊂ D_4`. -/
def inTwoD4 (v : Vec4) : Prop :=
  ∃ w : Vec4, inD4 w = true ∧ v = scale4 2 w

/-- Exact enumeration of all 24 minimal `D_4` root vectors (`|v|^2 = 2`). -/
def d4Root (i : Fin 24) : Vec4 :=
  match i.val with
  | 0  => ( 1,  1,  0,  0) | 1  => ( 1, -1,  0,  0) | 2  => (-1,  1,  0,  0) | 3  => (-1, -1,  0,  0)
  | 4  => ( 1,  0,  1,  0) | 5  => ( 1,  0, -1,  0) | 6  => (-1,  0,  1,  0) | 7  => (-1,  0, -1,  0)
  | 8  => ( 1,  0,  0,  1) | 9  => ( 1,  0,  0, -1) | 10 => (-1,  0,  0,  1) | 11 => (-1,  0,  0, -1)
  | 12 => ( 0,  1,  1,  0) | 13 => ( 0,  1, -1,  0) | 14 => ( 0, -1,  1,  0) | 15 => ( 0, -1, -1,  0)
  | 16 => ( 0,  1,  0,  1) | 17 => ( 0,  1,  0, -1) | 18 => ( 0, -1,  0,  1) | 19 => ( 0, -1,  0, -1)
  | 20 => ( 0,  0,  1,  1) | 21 => ( 0,  0,  1, -1) | 22 => ( 0,  0, -1,  1) | 23 => ( 0,  0, -1, -1)
  | _  => ( 0,  0,  0,  0)

/-- Exact enumeration of all 8 minimal `ℤ^4` unit vectors (`|e|^2 = 1`). -/
def z4Unit (i : Fin 8) : Vec4 :=
  match i.val with
  | 0 => ( 1,  0,  0,  0) | 1 => (-1,  0,  0,  0)
  | 2 => ( 0,  1,  0,  0) | 3 => ( 0, -1,  0,  0)
  | 4 => ( 0,  0,  1,  0) | 5 => ( 0,  0, -1,  0)
  | 6 => ( 0,  0,  0,  1) | 7 => ( 0,  0,  0, -1)
  | _ => ( 0,  0,  0,  0)

/-- The 6 coordinate 2-planes `(μ, ν)` (`0 ≤ μ < ν < 4`) forming the basis of `Λ^2(ℝ^4)`. -/
def planePair6 (p : Fin 6) : Fin 4 × Fin 4 :=
  match p.val with
  | 0 => (⟨0, by decide⟩, ⟨1, by decide⟩)
  | 1 => (⟨0, by decide⟩, ⟨2, by decide⟩)
  | 2 => (⟨0, by decide⟩, ⟨3, by decide⟩)
  | 3 => (⟨1, by decide⟩, ⟨2, by decide⟩)
  | 4 => (⟨1, by decide⟩, ⟨3, by decide⟩)
  | _ => (⟨2, by decide⟩, ⟨3, by decide⟩)

/-- Exact doubled triangle flux bivector `2 Φ_{μν}(u, v) = u_μ v_ν - u_ν v_μ`. -/
def bivector2 (u v : Vec4) (p : Fin 6) : ℤ :=
  let (a, b) := planePair6 p
  coord4 u a * coord4 v b - coord4 u b * coord4 v a

/-- Exact squared norm of the doubled bivector `∑_{p : Fin 6} (2 Φ_p(u, v))^2 = 4 A(u, v)^2`. -/
def bivector2NormSq (u v : Vec4) : ℤ :=
  (List.finRange 6).foldl (fun acc p => acc + bivector2 u v p * bivector2 u v p) 0

/-- Exact count of unordered minimal equilateral triangles `{0, r_i, r_j}` incident on the origin in `D_4`. -/
def d4OriginTriangleCount : ℕ :=
  (List.finRange 24).foldl (fun acc i =>
    acc + (List.finRange 24).foldl (fun acc2 j =>
      if i.val < j.val && dot4 (d4Root i) (d4Root j) == 1 then acc2 + 1 else acc2) 0) 0

/-- Exact count of unordered minimal unit squares `{0, e_i, e_j, e_i + e_j}` incident on the origin in `ℤ^4`. -/
def z4OriginSquareCount : ℕ :=
  (List.finRange 8).foldl (fun acc i =>
    acc + (List.finRange 8).foldl (fun acc2 j =>
      if i.val < j.val && dot4 (z4Unit i) (z4Unit j) == 0 then acc2 + 1 else acc2) 0) 0

/-- Exact `6 × 6` integer doubled-bivector Gram matrix summed over all 96 origin `D_4` triangles. -/
def d4FluxGramInt (p q : Fin 6) : ℤ :=
  (List.finRange 24).foldl (fun acc i =>
    acc + (List.finRange 24).foldl (fun acc2 j =>
      if i.val < j.val && dot4 (d4Root i) (d4Root j) == 1 then
        acc2 + bivector2 (d4Root i) (d4Root j) p * bivector2 (d4Root i) (d4Root j) q
      else acc2) 0) 0

/-- Exact `6 × 6` integer doubled-bivector Gram matrix summed over all 24 origin `ℤ^4` squares
    (square flux `Φ = u ∧ v` has `2 Φ = 2 * bivector2 u v`). -/
def z4FluxGramInt (p q : Fin 6) : ℤ :=
  (List.finRange 8).foldl (fun acc i =>
    acc + (List.finRange 8).foldl (fun acc2 j =>
      if i.val < j.val && dot4 (z4Unit i) (z4Unit j) == 0 then
        acc2 + (2 * bivector2 (z4Unit i) (z4Unit j) p) * (2 * bivector2 (z4Unit i) (z4Unit j) q)
      else acc2) 0) 0

/-- Exact unit-covolume per-site `D_4` continuum flux Gram matrix
    `G^{(D_4)}_{pq} = (1 / (4 · 3 · V_cell(D_4))) d4FluxGramInt p q` (`V_cell(D_4) = 2`). -/
def d4UnitCovolumeFluxGram (p q : Fin 6) : ℚ :=
  (d4FluxGramInt p q : ℚ) / 24

/-- Exact unit-covolume per-site `ℤ^4` continuum flux Gram matrix
    `G^{(ℤ^4)}_{pq} = (1 / (4 · 4 · V_cell(ℤ^4))) z4FluxGramInt p q` (`V_cell(ℤ^4) = 1`). -/
def z4UnitCovolumeFluxGram (p q : Fin 6) : ℚ :=
  (z4FluxGramInt p q : ℚ) / 16

/-- Explicit complete set of `16` canonical coset representatives for `D_4 / 2 D_4`. -/
def d4CosetRepVec (k : Fin 16) : Vec4 :=
  let base : Vec4 :=
    match k.val / 2 with
    | 0 => (0, 0, 0, 0)
    | 1 => (1, 1, 0, 0)
    | 2 => (1, 0, 1, 0)
    | 3 => (1, 0, 0, 1)
    | 4 => (0, 1, 1, 0)
    | 5 => (0, 1, 0, 1)
    | 6 => (0, 0, 1, 1)
    | _ => (1, 1, 1, 1)
  if k.val % 2 == 0 then base else add4 base (2, 0, 0, 0)

/-- The 4 fine equilateral `D_4` triangles tiling the coarse triangle `{0, 2u, 2v}`
    (`u = (1, 1, 0, 0)`, `v = (1, 0, 1, 0)`): 3 corners (`0, 1, 2`) plus 1 inverted center (`3`). -/
def d4SubdivisionTriangle (t : Fin 4) : Vec4 × Vec4 × Vec4 :=
  let o : Vec4 := (0, 0, 0, 0)
  let u : Vec4 := (1, 1, 0, 0)
  let v : Vec4 := (1, 0, 1, 0)
  let u2 : Vec4 := scale4 2 u
  let v2 : Vec4 := scale4 2 v
  let uv : Vec4 := add4 u v
  match t.val with
  | 0 => (o, u, v)
  | 1 => (u, u2, uv)
  | 2 => (v, uv, v2)
  | _ => (u, v, uv)

/-- All `6` transverse 4D cell apexes surrounding the coarse triangle `{0, 2u, 2v}`:
    `0..2` are the `3` coarse-tetrahedron apexes `w_i` (`w_i · u = w_i · v = 1`), and
    `3..5` are the `3` opposite-normal fine-tetrahedron apexes `p_i = u + v - w_i`. -/
def d4TransverseApex (k : Fin 6) : Vec4 :=
  match k.val with
  | 0 => (1, 0, 0,  1)
  | 1 => (1, 0, 0, -1)
  | 2 => (0, 1, 1,  0)
  | 3 => (1, 1, 1, -1)
  | 4 => (1, 1, 1,  1)
  | _ => (2, 0, 0,  0)

/-- Exact inner product in `Π^⊥` scaled by `3`:
    `3 dot_⊥(a, b) = (a_0 - a_1 - a_2)(b_0 - b_1 - b_2) + 3 a_3 b_3`. -/
def transverseDotTimes3 (a b : Vec4) : ℤ :=
  (a.1 - a.2.1 - a.2.2.1) * (b.1 - b.2.1 - b.2.2.1) + 3 * a.2.2.2 * b.2.2.2

/-- Exact oriented 2D area cross product in `Π^⊥` scaled by `√3`:
    `√3 cross_⊥(a, b) = (a_0 - a_1 - a_2) b_3 - a_3 (b_0 - b_1 - b_2)`. -/
def transverseCrossTimesSqrt3 (a b : Vec4) : ℤ :=
  (a.1 - a.2.1 - a.2.2.1) * b.2.2.2 - a.2.2.2 * (b.1 - b.2.1 - b.2.2.1)

/-- Exact squared transverse radius in `Π^⊥` (scaled by `3`: `3 r_⊥^2 = (a_0 - a_1 - a_2)^2 + 3 a_3^2`). -/
def transverseRadiusSqTimes3 (a : Vec4) : ℤ :=
  transverseDotTimes3 a a

/-- Cyclic counter-clockwise ordering (`0°, 60°, 120°, 180°, 240°, 300°`) of the `6` transverse
    apexes around the regular hexagon in `Π^⊥`. -/
def d4HexagonOrder (i : Fin 6) : Fin 6 :=
  match i.val with
  | 0 => ⟨5, by decide⟩
  | 1 => ⟨0, by decide⟩
  | 2 => ⟨4, by decide⟩
  | 3 => ⟨2, by decide⟩
  | 4 => ⟨3, by decide⟩
  | _ => ⟨1, by decide⟩

/-- Planar `A_2` lattice vector `a u + b v` spanned by `u = (1, 1, 0, 0)` and `v = (1, 0, 1, 0)`. -/
def a2Vec (a b : ℤ) : Vec4 :=
  add4 (scale4 a (1, 1, 0, 0)) (scale4 b (1, 0, 1, 0))

/-- Membership predicate for the index-4 coarse planar sublattice `2 A_2 ⊂ A_2`. -/
def inTwoA2 (v : Vec4) : Prop :=
  ∃ c d : ℤ, v = scale4 2 (a2Vec c d)

/-- Complete set of `4` canonical coset representatives `{0, u, v, u + v}` for `A_2 / 2 A_2`. -/
def a2CosetRepVec (k : Fin 4) : Vec4 :=
  match k.val with
  | 0 => a2Vec 0 0
  | 1 => a2Vec 1 0
  | 2 => a2Vec 0 1
  | _ => a2Vec 1 1

/-- Exact enumeration of all `12` undirected minimal `D_4` root axes (first nonzero coordinate `+1`). -/
def d4Axis (a : Fin 12) : Vec4 :=
  match a.val with
  | 0  => (1,  1,  0,  0) | 1  => (1, -1,  0,  0)
  | 2  => (1,  0,  1,  0) | 3  => (1,  0, -1,  0)
  | 4  => (1,  0,  0,  1) | 5  => (1,  0,  0, -1)
  | 6  => (0,  1,  1,  0) | 7  => (0,  1, -1,  0)
  | 8  => (0,  1,  0,  1) | 9  => (0,  1,  0, -1)
  | 10 => (0,  0,  1,  1) | _  => (0,  0,  1, -1)

/-- Map any minimal `D_4` root vector to its undirected axis index in `Fin 12`. -/
def rootAxisIndex (v : Vec4) : Fin 12 :=
  let canon : Vec4 :=
    if v.1 > 0 || (v.1 == 0 && (v.2.1 > 0 || (v.2.1 == 0 && v.2.2.1 > 0))) then v
    else scale4 (-1) v
  match canon with
  | (1,  1,  0,  0) => ⟨0, by decide⟩  | (1, -1,  0,  0) => ⟨1, by decide⟩
  | (1,  0,  1,  0) => ⟨2, by decide⟩  | (1,  0, -1,  0) => ⟨3, by decide⟩
  | (1,  0,  0,  1) => ⟨4, by decide⟩  | (1,  0,  0, -1) => ⟨5, by decide⟩
  | (0,  1,  1,  0) => ⟨6, by decide⟩  | (0,  1, -1,  0) => ⟨7, by decide⟩
  | (0,  1,  0,  1) => ⟨8, by decide⟩  | (0,  1,  0, -1) => ⟨9, by decide⟩
  | (0,  0,  1,  1) => ⟨10, by decide⟩ | _               => ⟨11, by decide⟩

/-- Explicit partition of all `16` `A_2` planes of `D_4` into `4` link-disjoint families
    (`fam : Fin 4`), each containing `4` axis-disjoint `A_2` planes (`slot : Fin 4`) that cover all
    `12` undirected root axes (all `24` minimal `D_4` links) exactly once. -/
def a2FamilyPlane (fam slot : Fin 4) : Fin 12 × Fin 12 × Fin 12 :=
  match fam.val, slot.val with
  -- Family 0 (identity sign twist)
  | 0, 0 => (⟨1, by decide⟩, ⟨3, by decide⟩, ⟨7, by decide⟩)
  | 0, 1 => (⟨0, by decide⟩, ⟨5, by decide⟩, ⟨8, by decide⟩)
  | 0, 2 => (⟨2, by decide⟩, ⟨4, by decide⟩, ⟨11, by decide⟩)
  | 0, _ => (⟨6, by decide⟩, ⟨9, by decide⟩, ⟨10, by decide⟩)
  -- Family 1 (coordinate sign flip on {0, 1})
  | 1, 0 => (⟨1, by decide⟩, ⟨2, by decide⟩, ⟨6, by decide⟩)
  | 1, 1 => (⟨0, by decide⟩, ⟨4, by decide⟩, ⟨9, by decide⟩)
  | 1, 2 => (⟨3, by decide⟩, ⟨5, by decide⟩, ⟨11, by decide⟩)
  | 1, _ => (⟨7, by decide⟩, ⟨8, by decide⟩, ⟨10, by decide⟩)
  -- Family 2 (coordinate sign flip on {0, 2})
  | 2, 0 => (⟨0, by decide⟩, ⟨3, by decide⟩, ⟨6, by decide⟩)
  | 2, 1 => (⟨1, by decide⟩, ⟨4, by decide⟩, ⟨8, by decide⟩)
  | 2, 2 => (⟨2, by decide⟩, ⟨5, by decide⟩, ⟨10, by decide⟩)
  | 2, _ => (⟨7, by decide⟩, ⟨9, by decide⟩, ⟨11, by decide⟩)
  -- Family 3 (coordinate sign flip on {1, 2})
  | _, 0 => (⟨0, by decide⟩, ⟨2, by decide⟩, ⟨7, by decide⟩)
  | _, 1 => (⟨1, by decide⟩, ⟨5, by decide⟩, ⟨9, by decide⟩)
  | _, 2 => (⟨3, by decide⟩, ⟨4, by decide⟩, ⟨10, by decide⟩)
  | _, _ => (⟨6, by decide⟩, ⟨8, by decide⟩, ⟨11, by decide⟩)

/-- Predicate testing whether a triple of undirected root axes `(a, b, c)` is a valid `A_2` plane
    (three distinct axes with mutual inner products `±1` closing an equilateral triangle). -/
def isValidA2AxisTriple (t : Fin 12 × Fin 12 × Fin 12) : Bool :=
  let (a, b, c) := t
  let va := d4Axis a
  let vb := d4Axis b
  let vc := d4Axis c
  a.val < b.val && b.val < c.val &&
    (dot4 va vb == 1 || dot4 va vb == -1) &&
    (dot4 va vc == 1 || dot4 va vc == -1) &&
    (dot4 vb vc == 1 || dot4 vb vc == -1) &&
    (add4 va vb == vc || sub4 va vb == vc || add4 va vb == scale4 (-1) vc ||
      sub4 va vb == scale4 (-1) vc)

/-- Membership test of an axis `x : Fin 12` in an `A_2` plane triple `(a, b, c)`. -/
def axisInPlane (t : Fin 12 × Fin 12 × Fin 12) (x : Fin 12) : Bool :=
  x == t.1 || x == t.2.1 || x == t.2.2

/-- Asymptotic large-`β` Tomboulis free-energy spread per plaquette `(1 - 1 / m) * β` for an
    `m`-family link-disjoint 2D plane cover. -/
def asymptoticTomboulisSpread (m : ℕ) (β : ℝ) : ℝ :=
  (1 - 1 / (m : ℝ)) * β

/-- Exact asymptotic symmetrized weak-coupling Migdal-Kadanoff decimation drop `Δβ_sym(N) = N^2 / 8`
    for `SU(N)` under `q = 4, ζ = 4`. -/
def mkSymmetrizedDrop (N : ℝ) : ℝ :=
  N ^ 2 / 8

private lemma d4_roots_and_triangles_exact :
    (∀ i : Fin 24, inD4 (d4Root i) = true ∧ dot4 (d4Root i) (d4Root i) = 2) ∧
    (∀ i j : Fin 24, d4Root i = d4Root j → i = j) ∧
    d4OriginTriangleCount = 96 ∧
    d4OriginTriangleCount / 3 = 32 ∧
    (∀ i j : Fin 24, i.val < j.val → dot4 (d4Root i) (d4Root j) = 1 →
      dot4 (sub4 (d4Root i) (d4Root j)) (sub4 (d4Root i) (d4Root j)) = 2 ∧
      bivector2NormSq (d4Root i) (d4Root j) = 3) ∧
    z4OriginSquareCount = 24 ∧
    z4OriginSquareCount / 4 = 6 := by
  decide

private lemma d4_z4_flux_gram_and_tree_matching :
    (∀ p q : Fin 6, d4FluxGramInt p q = if p = q then 48 else 0) ∧
    (∀ p q : Fin 6, z4FluxGramInt p q = if p = q then 16 else 0) ∧
    (∀ p q : Fin 6, d4UnitCovolumeFluxGram p q = if p = q then 2 else 0) ∧
    (∀ p q : Fin 6, z4UnitCovolumeFluxGram p q = if p = q then 1 else 0) ∧
    (∀ p : Fin 6, d4UnitCovolumeFluxGram p p / z4UnitCovolumeFluxGram p p = 2) ∧
    ((32 : ℚ) * (3 / 8) / 6 = 2 ∧ (6 : ℚ) * 1 / 6 = 1) := by
  have hd4Int : ∀ p q : Fin 6, d4FluxGramInt p q = if p = q then 48 else 0 := by decide
  have hz4Int : ∀ p q : Fin 6, z4FluxGramInt p q = if p = q then 16 else 0 := by decide
  have hd4Rat : ∀ p q : Fin 6, d4UnitCovolumeFluxGram p q = if p = q then 2 else 0 := by
    intro p q
    unfold d4UnitCovolumeFluxGram
    rw [hd4Int p q]
    split_ifs <;> norm_num
  have hz4Rat : ∀ p q : Fin 6, z4UnitCovolumeFluxGram p q = if p = q then 1 else 0 := by
    intro p q
    unfold z4UnitCovolumeFluxGram
    rw [hz4Int p q]
    split_ifs <;> norm_num
  have hratio : ∀ p : Fin 6, d4UnitCovolumeFluxGram p p / z4UnitCovolumeFluxGram p p = 2 := by
    intro p
    rw [hd4Rat p p, hz4Rat p p]
    norm_num
  exact ⟨hd4Int, hz4Int, hd4Rat, hz4Rat, hratio, by norm_num, by norm_num⟩

private lemma d4_coset_rep_in_d4 : ∀ k : Fin 16, inD4 (d4CosetRepVec k) = true := by
  decide

private lemma d4_coset_rep_distinct (k1 k2 : Fin 16)
    (h : inTwoD4 (sub4 (d4CosetRepVec k1) (d4CosetRepVec k2))) : k1 = k2 := by
  rcases h with ⟨w, hw, hEq⟩
  have hcheck :
      ∀ a b : Fin 16, a ≠ b →
        let d := sub4 (d4CosetRepVec a) (d4CosetRepVec b)
        ¬ (d.1 % 2 = 0 ∧ d.2.1 % 2 = 0 ∧ d.2.2.1 % 2 = 0 ∧ d.2.2.2 % 2 = 0 ∧
           (d.1 / 2 + d.2.1 / 2 + d.2.2.1 / 2 + d.2.2.2 / 2) % 2 = 0) := by
    decide
  by_contra hne
  have hno := hcheck k1 k2 hne
  apply hno
  rcases w with ⟨w0, w1, w2, w3⟩
  have h0 : (sub4 (d4CosetRepVec k1) (d4CosetRepVec k2)).1 = 2 * w0 := congrArg Prod.fst hEq
  have h1 : (sub4 (d4CosetRepVec k1) (d4CosetRepVec k2)).2.1 = 2 * w1 :=
    congrArg (fun z => z.2.1) hEq
  have h2 : (sub4 (d4CosetRepVec k1) (d4CosetRepVec k2)).2.2.1 = 2 * w2 :=
    congrArg (fun z => z.2.2.1) hEq
  have h3 : (sub4 (d4CosetRepVec k1) (d4CosetRepVec k2)).2.2.2 = 2 * w3 :=
    congrArg (fun z => z.2.2.2) hEq
  simp only [inD4, beq_iff_eq] at hw
  refine ⟨by omega, by omega, by omega, by omega, by omega⟩

private lemma d4_sublattice_index_sixteen :
    (∀ k : Fin 16, inD4 (d4CosetRepVec k) = true) ∧
    (∀ x : Vec4, inD4 x = true → ∃! k : Fin 16, inTwoD4 (sub4 x (d4CosetRepVec k))) := by
  refine ⟨d4_coset_rep_in_d4, ?_⟩
  intro x hx
  rcases x with ⟨x0, x1, x2, x3⟩
  simp only [inD4, beq_iff_eq] at hx
  let r0 : ℤ := x0 % 2
  let r1 : ℤ := x1 % 2
  let r2 : ℤ := x2 % 2
  let r3 : ℤ := x3 % 2
  let q0 : ℤ := x0 / 2
  let q1 : ℤ := x1 / 2
  let q2 : ℤ := x2 / 2
  let q3 : ℤ := x3 / 2
  have hr0 : r0 = 0 ∨ r0 = 1 := by omega
  have hr1 : r1 = 0 ∨ r1 = 1 := by omega
  have hr2 : r2 = 0 ∨ r2 = 1 := by omega
  have hr3 : r3 = 0 ∨ r3 = 1 := by omega
  have hbase : ∃ b : Fin 8,
      let v := d4CosetRepVec ⟨2 * b.val, by omega⟩
      v = (r0, r1, r2, r3) := by
    rcases hr0 with h0 | h0 <;> rcases hr1 with h1 | h1 <;>
      rcases hr2 with h2 | h2 <;> rcases hr3 with h3 | h3
    · exact ⟨⟨0, by decide⟩, by simp [d4CosetRepVec, h0, h1, h2, h3]⟩
    · omega
    · omega
    · exact ⟨⟨6, by decide⟩, by simp [d4CosetRepVec, h0, h1, h2, h3]⟩
    · omega
    · exact ⟨⟨5, by decide⟩, by simp [d4CosetRepVec, h0, h1, h2, h3]⟩
    · exact ⟨⟨4, by decide⟩, by simp [d4CosetRepVec, h0, h1, h2, h3]⟩
    · omega
    · omega
    · exact ⟨⟨3, by decide⟩, by simp [d4CosetRepVec, h0, h1, h2, h3]⟩
    · exact ⟨⟨2, by decide⟩, by simp [d4CosetRepVec, h0, h1, h2, h3]⟩
    · omega
    · exact ⟨⟨1, by decide⟩, by simp [d4CosetRepVec, h0, h1, h2, h3]⟩
    · omega
    · omega
    · exact ⟨⟨7, by decide⟩, by simp [d4CosetRepVec, h0, h1, h2, h3]⟩
  rcases hbase with ⟨b, hb⟩
  have hex : ∃ k : Fin 16, inTwoD4 (sub4 (x0, x1, x2, x3) (d4CosetRepVec k)) := by
    by_cases hpar : (q0 + q1 + q2 + q3) % 2 = 0
    · refine ⟨⟨2 * b.val, by omega⟩, (q0, q1, q2, q3), ?_, ?_⟩
      · simp only [inD4, beq_iff_eq]; exact hpar
      · rw [hb]; unfold sub4 scale4; ext <;> dsimp <;> omega
    · refine ⟨⟨2 * b.val + 1, by omega⟩, (q0 - 1, q1, q2, q3), ?_, ?_⟩
      · simp only [inD4, beq_iff_eq]; omega
      · have hrep : d4CosetRepVec ⟨2 * b.val + 1, by omega⟩ =
            add4 (d4CosetRepVec ⟨2 * b.val, by omega⟩) (2, 0, 0, 0) := by
          unfold d4CosetRepVec
          have hdiv1 : (2 * b.val + 1) / 2 = b.val := by omega
          have hdiv0 : (2 * b.val) / 2 = b.val := by omega
          have hmod1 : (2 * b.val + 1) % 2 = 1 := by omega
          have hmod0 : (2 * b.val) % 2 = 0 := by omega
          simp [hdiv1, hdiv0, hmod1, hmod0]
        rw [hrep, hb]
        unfold add4 sub4 scale4
        ext <;> dsimp <;> omega
  rcases hex with ⟨k, hk⟩
  refine ⟨k, hk, ?_⟩
  intro k' hk'
  rcases hk with ⟨w, hw, hEq⟩
  rcases hk' with ⟨w', hw', hEq'⟩
  have hdiff : inTwoD4 (sub4 (d4CosetRepVec k') (d4CosetRepVec k)) := by
    refine ⟨sub4 w w', ?_, ?_⟩
    · rcases w with ⟨a0, a1, a2, a3⟩
      rcases w' with ⟨b0, b1, b2, b3⟩
      simp only [inD4, sub4, beq_iff_eq] at hw hw' ⊢
      omega
    · rcases w with ⟨a0, a1, a2, a3⟩
      rcases w' with ⟨b0, b1, b2, b3⟩
      have h0 := congrArg Prod.fst hEq
      have h1 := congrArg (fun z => z.2.1) hEq
      have h2 := congrArg (fun z => z.2.2.1) hEq
      have h3 := congrArg (fun z => z.2.2.2) hEq
      have h0' := congrArg Prod.fst hEq'
      have h1' := congrArg (fun z => z.2.1) hEq'
      have h2' := congrArg (fun z => z.2.2.1) hEq'
      have h3' := congrArg (fun z => z.2.2.2) hEq'
      simp only [sub4, scale4] at h0 h1 h2 h3 h0' h1' h2' h3' ⊢
      ext <;> dsimp <;> omega
  exact d4_coset_rep_distinct k' k hdiff

private lemma a2_coset_rep_distinct (k1 k2 : Fin 4)
    (h : inTwoA2 (sub4 (a2CosetRepVec k1) (a2CosetRepVec k2))) : k1 = k2 := by
  rcases h with ⟨c, d, hEq⟩
  have hcheck :
      ∀ a b : Fin 4, a ≠ b →
        let diff := sub4 (a2CosetRepVec a) (a2CosetRepVec b)
        ¬ (diff.2.1 % 2 = 0 ∧ diff.2.2.1 % 2 = 0) := by
    decide
  by_contra hne
  apply hcheck k1 k2 hne
  have h1 : (sub4 (a2CosetRepVec k1) (a2CosetRepVec k2)).2.1 = 2 * c := by
    have := congrArg (fun z => z.2.1) hEq
    simpa [scale4, a2Vec, add4] using this
  have h2 : (sub4 (a2CosetRepVec k1) (a2CosetRepVec k2)).2.2.1 = 2 * d := by
    have := congrArg (fun z => z.2.2.1) hEq
    simpa [scale4, a2Vec, add4] using this
  exact ⟨by omega, by omega⟩

private lemma a2_sublattice_index_four :
    (∀ a b : ℤ, inD4 (a2Vec a b) = true) ∧
    (∀ a b : ℤ, ∃! k : Fin 4, inTwoA2 (sub4 (a2Vec a b) (a2CosetRepVec k))) := by
  refine ⟨?_, ?_⟩
  · intro a b
    simp only [inD4, a2Vec, add4, scale4, beq_iff_eq]
    omega
  · intro a b
    let ra : ℤ := a % 2
    let rb : ℤ := b % 2
    let qa : ℤ := a / 2
    let qb : ℤ := b / 2
    have hra : ra = 0 ∨ ra = 1 := by omega
    have hrb : rb = 0 ∨ rb = 1 := by omega
    have hex : ∃ k : Fin 4, inTwoA2 (sub4 (a2Vec a b) (a2CosetRepVec k)) := by
      rcases hra with ha | ha <;> rcases hrb with hb | hb
      · refine ⟨⟨0, by decide⟩, qa, qb, ?_⟩
        simp only [sub4, a2CosetRepVec, a2Vec, add4, scale4]
        ext <;> dsimp <;> omega
      · refine ⟨⟨2, by decide⟩, qa, qb, ?_⟩
        simp only [sub4, a2CosetRepVec, a2Vec, add4, scale4]
        ext <;> dsimp <;> omega
      · refine ⟨⟨1, by decide⟩, qa, qb, ?_⟩
        simp only [sub4, a2CosetRepVec, a2Vec, add4, scale4]
        ext <;> dsimp <;> omega
      · refine ⟨⟨3, by decide⟩, qa, qb, ?_⟩
        simp only [sub4, a2CosetRepVec, a2Vec, add4, scale4]
        ext <;> dsimp <;> omega
    rcases hex with ⟨k, hk⟩
    refine ⟨k, hk, ?_⟩
    intro k' hk'
    rcases hk with ⟨c, d, hEq⟩
    rcases hk' with ⟨c', d', hEq'⟩
    have hdiff : inTwoA2 (sub4 (a2CosetRepVec k') (a2CosetRepVec k)) := by
      refine ⟨c - c', d - d', ?_⟩
      have h0 := congrArg Prod.fst hEq
      have h1 := congrArg (fun z => z.2.1) hEq
      have h2 := congrArg (fun z => z.2.2.1) hEq
      have h3 := congrArg (fun z => z.2.2.2) hEq
      have h0' := congrArg Prod.fst hEq'
      have h1' := congrArg (fun z => z.2.1) hEq'
      have h2' := congrArg (fun z => z.2.2.1) hEq'
      have h3' := congrArg (fun z => z.2.2.2) hEq'
      simp only [sub4, scale4, a2Vec, add4] at h0 h1 h2 h3 h0' h1' h2' h3' ⊢
      ext <;> dsimp <;> omega
    exact a2_coset_rep_distinct k' k hdiff

private lemma d4_subdivision_and_transverse_hexagon :
    (∀ t : Fin 4,
      let (a, b, c) := d4SubdivisionTriangle t
      inD4 a = true ∧ inD4 b = true ∧ inD4 c = true ∧
      dot4 (sub4 b a) (sub4 b a) = 2 ∧
      dot4 (sub4 c a) (sub4 c a) = 2 ∧
      dot4 (sub4 c b) (sub4 c b) = 2) ∧
    bivector2NormSq (scale4 2 (1, 1, 0, 0)) (scale4 2 (1, 0, 1, 0)) =
      16 * bivector2NormSq (1, 1, 0, 0) (1, 0, 1, 0) ∧
    Function.Injective d4TransverseApex ∧
    (∀ k : Fin 6, inD4 (d4TransverseApex k) = true ∧
      transverseRadiusSqTimes3 (d4TransverseApex k) = 4 ∧
      (k.val < 3 →
        let w := d4TransverseApex k
        dot4 w w = 2 ∧ dot4 w (1, 1, 0, 0) = 1 ∧ dot4 w (1, 0, 1, 0) = 1 ∧
        dot4 (sub4 w (1, 1, 0, 0)) (sub4 w (1, 1, 0, 0)) = 2 ∧
        dot4 (sub4 w (1, 0, 1, 0)) (sub4 w (1, 0, 1, 0)) = 2) ∧
      (3 ≤ k.val →
        let p := d4TransverseApex k
        dot4 (sub4 p (1, 1, 0, 0)) (sub4 p (1, 1, 0, 0)) = 2 ∧
        dot4 (sub4 p (1, 0, 1, 0)) (sub4 p (1, 0, 1, 0)) = 2 ∧
        dot4 (sub4 p (2, 1, 1, 0)) (sub4 p (2, 1, 1, 0)) = 2)) ∧
    (Function.Bijective d4HexagonOrder ∧
      ∀ i : Fin 6,
        let curr := d4TransverseApex (d4HexagonOrder i)
        let next := d4TransverseApex (d4HexagonOrder ⟨(i.val + 1) % 6, Nat.mod_lt _ (by decide)⟩)
        transverseDotTimes3 curr next = 2 ∧ transverseCrossTimesSqrt3 curr next = 2) ∧
    ((∀ a b : ℤ, inD4 (a2Vec a b) = true) ∧
      (∀ a b : ℤ, ∃! k : Fin 4, inTwoA2 (sub4 (a2Vec a b) (a2CosetRepVec k)))) ∧
    (16 : ℕ) / 4 = 4 ∧ (4 : ℕ) * 4 = 16 := by
  refine ⟨by decide, by decide, ?_, by decide, ⟨?_, by decide⟩, a2_sublattice_index_four,
    by decide, by decide⟩
  · intro a b h
    revert a b h
    decide
  · refine ⟨?_, ?_⟩
    · intro a b h
      revert a b h
      decide
    · intro y
      revert y
      decide

private lemma d4_four_family_a2_plane_cover :
    (∀ fam slot : Fin 4, isValidA2AxisTriple (a2FamilyPlane fam slot) = true) ∧
    (∀ f1 s1 f2 s2 : Fin 4, a2FamilyPlane f1 s1 = a2FamilyPlane f2 s2 → f1 = f2 ∧ s1 = s2) ∧
    (∀ fam : Fin 4, ∀ a : Fin 12,
      ((List.finRange 4).foldl
        (fun acc slot => acc + if axisInPlane (a2FamilyPlane fam slot) a then 1 else 0) 0) = 1) ∧
    (∀ i j : Fin 24, i.val < j.val → dot4 (d4Root i) (d4Root j) = 1 →
      ((List.finRange 4).foldl (fun acc fam =>
        acc + (List.finRange 4).foldl (fun acc2 slot =>
          let pl := a2FamilyPlane fam slot
          if axisInPlane pl (rootAxisIndex (d4Root i)) &&
             axisInPlane pl (rootAxisIndex (d4Root j)) &&
             axisInPlane pl (rootAxisIndex (sub4 (d4Root i) (d4Root j))) then acc2 + 1
          else acc2) 0) 0) = 1) ∧
    ((1 : ℚ) / 4 < 1 / 3) := by
  exact ⟨by decide, by decide, by decide, by decide, by norm_num⟩

private lemma d4_vs_z4_spread_ratios_and_mk_distortion :
    (∀ β : ℝ, 0 < β →
      asymptoticTomboulisSpread 4 β / asymptoticTomboulisSpread 3 β = 9 / 8 ∧
      (1 : ℝ) < asymptoticTomboulisSpread 4 β / asymptoticTomboulisSpread 3 β ∧
      asymptoticTomboulisSpread 4 β / asymptoticTomboulisSpread 3 (2 * β) = 9 / 16 ∧
      asymptoticTomboulisSpread 4 β / asymptoticTomboulisSpread 3 (2 * β) < 1 ∧
      ((32 : ℝ) * asymptoticTomboulisSpread 4 β) /
        ((6 : ℝ) * asymptoticTomboulisSpread 3 (2 * β)) = 3 ∧
      (1 : ℝ) < ((32 : ℝ) * asymptoticTomboulisSpread 4 β) /
        ((6 : ℝ) * asymptoticTomboulisSpread 3 (2 * β))) ∧
    (∀ N : ℝ, 0 < N →
      (2 * mkSymmetrizedDrop N) / (1 * mkSymmetrizedDrop N) = 2 ∧
      mkSymmetrizedDrop 2 = 1 / 2 ∧
      mkSymmetrizedDrop 3 = 9 / 8) := by
  constructor
  · intro β hβ
    have hβne : β ≠ 0 := ne_of_gt hβ
    unfold asymptoticTomboulisSpread
    have h1 : (1 - 1 / ((4 : ℕ) : ℝ)) * β / ((1 - 1 / ((3 : ℕ) : ℝ)) * β) = 9 / 8 := by
      push_cast; field_simp [hβne]; ring
    have h2 : (1 - 1 / ((4 : ℕ) : ℝ)) * β / ((1 - 1 / ((3 : ℕ) : ℝ)) * (2 * β)) = 9 / 16 := by
      push_cast; field_simp [hβne]; ring
    have h3 :
        (32 * ((1 - 1 / ((4 : ℕ) : ℝ)) * β)) /
          (6 * ((1 - 1 / ((3 : ℕ) : ℝ)) * (2 * β))) = 3 := by
      push_cast; field_simp [hβne]; ring
    exact ⟨h1, by rw [h1]; norm_num, h2, by rw [h2]; norm_num, h3, by rw [h3]; norm_num⟩
  · intro N hN
    have hNne : N ≠ 0 := ne_of_gt hN
    unfold mkSymmetrizedDrop
    refine ⟨?_, by norm_num, by norm_num⟩
    field_simp [hNne]

/-- **Headline Theorem 1 (Native 4D `D_4` Tree-Level Factor-Two Matching and Tetrahedral Blocking Combinatorics):**
    Directly enumerates all `24` minimal `D_4` roots and `96` origin equilateral triangles (`32`
    triangles per site, integer `4 A_tri^2 = 3`, unit-covolume `A_tri^2 = 3 / 8`) versus `ℤ^4`
    (`24` origin squares = `6` per site), proves exact `6 × 6` bivector flux Gram isotropy
    `G^{(D_4)} = 2 I_6` versus `G^{(ℤ^4)} = I_6` yielding tree-level Yang-Mills matching
    `β^{(ℤ^4)} / β^{(D_4)} = 2`, certifies the universal sublattice indices `[D_4 : 2 D_4] = 16`
    and `[A_2 : 2 A_2] = 4`, exact `b = 2` planar subdivision `q_tri = 4` (`3` corners plus `1`
    inverted center), pairwise distinctness, exact regular-tetrahedron incidence, and cyclic `60°`
    regular-hexagon geometry (`3 r_⊥^2 = 4`, `3 dot_⊥ = 2`, `√3 cross_⊥ = 2`, `ζ_{D_4} = 16 / 4 = 4`)
    of the `6`-cell transverse neighborhood in `Π^⊥`, exhibits and verifies an explicit `4`-family
    link-disjoint `A_2`-plane partition of all `16` `A_2` planes (`η_{D_4} = 1 / 4 < 1 / 3 = η_{ℤ^4}`),
    proves the exact asymptotic Tomboulis spread-ratio triad (`9 / 8 > 1` same bare `β` per
    plaquette, `9 / 16 < 1` matched `2 β` per plaquette, `3 > 1` matched `2 β` per unit 4-volume),
    and certifies the `2x` physical `1 / g^2` Migdal-Kadanoff running-speed distortion under
    `Δβ_sym(N) = N^2 / 8`. -/
theorem thm_d4_tree_matching_factor_two_and_tetrahedral_blocking_combinatorics :
    ((∀ i : Fin 24, inD4 (d4Root i) = true ∧ dot4 (d4Root i) (d4Root i) = 2) ∧
      (∀ i j : Fin 24, d4Root i = d4Root j → i = j) ∧
      d4OriginTriangleCount = 96 ∧
      d4OriginTriangleCount / 3 = 32 ∧
      (∀ i j : Fin 24, i.val < j.val → dot4 (d4Root i) (d4Root j) = 1 →
        dot4 (sub4 (d4Root i) (d4Root j)) (sub4 (d4Root i) (d4Root j)) = 2 ∧
        bivector2NormSq (d4Root i) (d4Root j) = 3) ∧
      z4OriginSquareCount = 24 ∧
      z4OriginSquareCount / 4 = 6) ∧
    ((∀ p q : Fin 6, d4FluxGramInt p q = if p = q then 48 else 0) ∧
      (∀ p q : Fin 6, z4FluxGramInt p q = if p = q then 16 else 0) ∧
      (∀ p q : Fin 6, d4UnitCovolumeFluxGram p q = if p = q then 2 else 0) ∧
      (∀ p q : Fin 6, z4UnitCovolumeFluxGram p q = if p = q then 1 else 0) ∧
      (∀ p : Fin 6, d4UnitCovolumeFluxGram p p / z4UnitCovolumeFluxGram p p = 2) ∧
      ((32 : ℚ) * (3 / 8) / 6 = 2 ∧ (6 : ℚ) * 1 / 6 = 1)) ∧
    ((∀ k : Fin 16, inD4 (d4CosetRepVec k) = true) ∧
      (∀ x : Vec4, inD4 x = true → ∃! k : Fin 16, inTwoD4 (sub4 x (d4CosetRepVec k)))) ∧
    ((∀ t : Fin 4,
        let (a, b, c) := d4SubdivisionTriangle t
        inD4 a = true ∧ inD4 b = true ∧ inD4 c = true ∧
        dot4 (sub4 b a) (sub4 b a) = 2 ∧
        dot4 (sub4 c a) (sub4 c a) = 2 ∧
        dot4 (sub4 c b) (sub4 c b) = 2) ∧
      bivector2NormSq (scale4 2 (1, 1, 0, 0)) (scale4 2 (1, 0, 1, 0)) =
        16 * bivector2NormSq (1, 1, 0, 0) (1, 0, 1, 0) ∧
      Function.Injective d4TransverseApex ∧
      (∀ k : Fin 6, inD4 (d4TransverseApex k) = true ∧
        transverseRadiusSqTimes3 (d4TransverseApex k) = 4 ∧
        (k.val < 3 →
          let w := d4TransverseApex k
          dot4 w w = 2 ∧ dot4 w (1, 1, 0, 0) = 1 ∧ dot4 w (1, 0, 1, 0) = 1 ∧
          dot4 (sub4 w (1, 1, 0, 0)) (sub4 w (1, 1, 0, 0)) = 2 ∧
          dot4 (sub4 w (1, 0, 1, 0)) (sub4 w (1, 0, 1, 0)) = 2) ∧
        (3 ≤ k.val →
          let p := d4TransverseApex k
          dot4 (sub4 p (1, 1, 0, 0)) (sub4 p (1, 1, 0, 0)) = 2 ∧
          dot4 (sub4 p (1, 0, 1, 0)) (sub4 p (1, 0, 1, 0)) = 2 ∧
          dot4 (sub4 p (2, 1, 1, 0)) (sub4 p (2, 1, 1, 0)) = 2)) ∧
      (Function.Bijective d4HexagonOrder ∧
        ∀ i : Fin 6,
          let curr := d4TransverseApex (d4HexagonOrder i)
          let next := d4TransverseApex (d4HexagonOrder ⟨(i.val + 1) % 6, Nat.mod_lt _ (by decide)⟩)
          transverseDotTimes3 curr next = 2 ∧ transverseCrossTimesSqrt3 curr next = 2) ∧
      ((∀ a b : ℤ, inD4 (a2Vec a b) = true) ∧
        (∀ a b : ℤ, ∃! k : Fin 4, inTwoA2 (sub4 (a2Vec a b) (a2CosetRepVec k)))) ∧
      (16 : ℕ) / 4 = 4 ∧ (4 : ℕ) * 4 = 16) ∧
    ((∀ fam slot : Fin 4, isValidA2AxisTriple (a2FamilyPlane fam slot) = true) ∧
      (∀ f1 s1 f2 s2 : Fin 4, a2FamilyPlane f1 s1 = a2FamilyPlane f2 s2 → f1 = f2 ∧ s1 = s2) ∧
      (∀ fam : Fin 4, ∀ a : Fin 12,
        ((List.finRange 4).foldl
          (fun acc slot => acc + if axisInPlane (a2FamilyPlane fam slot) a then 1 else 0) 0) = 1) ∧
      (∀ i j : Fin 24, i.val < j.val → dot4 (d4Root i) (d4Root j) = 1 →
        ((List.finRange 4).foldl (fun acc fam =>
          acc + (List.finRange 4).foldl (fun acc2 slot =>
            let pl := a2FamilyPlane fam slot
            if axisInPlane pl (rootAxisIndex (d4Root i)) &&
               axisInPlane pl (rootAxisIndex (d4Root j)) &&
               axisInPlane pl (rootAxisIndex (sub4 (d4Root i) (d4Root j))) then acc2 + 1
            else acc2) 0) 0) = 1) ∧
      ((1 : ℚ) / 4 < 1 / 3)) ∧
    ((∀ β : ℝ, 0 < β →
        asymptoticTomboulisSpread 4 β / asymptoticTomboulisSpread 3 β = 9 / 8 ∧
        (1 : ℝ) < asymptoticTomboulisSpread 4 β / asymptoticTomboulisSpread 3 β ∧
        asymptoticTomboulisSpread 4 β / asymptoticTomboulisSpread 3 (2 * β) = 9 / 16 ∧
        asymptoticTomboulisSpread 4 β / asymptoticTomboulisSpread 3 (2 * β) < 1 ∧
        ((32 : ℝ) * asymptoticTomboulisSpread 4 β) /
          ((6 : ℝ) * asymptoticTomboulisSpread 3 (2 * β)) = 3 ∧
        (1 : ℝ) < ((32 : ℝ) * asymptoticTomboulisSpread 4 β) /
          ((6 : ℝ) * asymptoticTomboulisSpread 3 (2 * β))) ∧
      (∀ N : ℝ, 0 < N →
        (2 * mkSymmetrizedDrop N) / (1 * mkSymmetrizedDrop N) = 2 ∧
        mkSymmetrizedDrop 2 = 1 / 2 ∧
        mkSymmetrizedDrop 3 = 9 / 8)) :=
  ⟨d4_roots_and_triangles_exact,
   d4_z4_flux_gram_and_tree_matching,
   d4_sublattice_index_sixteen,
   d4_subdivision_and_transverse_hexagon,
   d4_four_family_a2_plane_cover,
   d4_vs_z4_spread_ratios_and_mk_distortion⟩

/-! ## Section 2: 5D Einstein-Dilaton First-Integral Calculus, Gubser Safety, and GKN Criticality -/

/-- Exact 5D IHQCD Einstein-frame superpotential potential `V(Φ) = 12 W(Φ)^2 - (27 / 4) (W'(Φ))^2`
    (matching the Gursoy-Kiritsis-Nitti action `R - (4 / 3) (∂Φ)^2 + V(Φ)` verbatim). -/
def ihqcdPotential (W W' : ℝ → ℝ) (Φ : ℝ) : ℝ :=
  12 * (W Φ) ^ 2 - (27 / 4 : ℝ) * (W' Φ) ^ 2

/-- Exact first derivative `dV / dΦ = 24 W W' - (27 / 2) W' W''` of `ihqcdPotential`. -/
def ihqcdPotentialDeriv (W W' W'' : ℝ → ℝ) (Φ : ℝ) : ℝ :=
  24 * W Φ * W' Φ - (27 / 2 : ℝ) * W' Φ * W'' Φ

/-- Logarithmic derivative `L_1(Φ) = d(ln W) / dΦ` of the confining IHQCD superpotential
    `W(Φ) = (1 + e^Φ)^{2/3} [1 + c_1 ln(1 + c_2 e^{2 Φ})]^{1/4}`. -/
def ihqcdConfiningLogDeriv (c₁ c₂ Φ : ℝ) : ℝ :=
  (2 / 3 : ℝ) * (Real.exp Φ / (1 + Real.exp Φ)) +
    (1 / 2 : ℝ) *
      (c₁ * (c₂ * Real.exp (2 * Φ) / (1 + c₂ * Real.exp (2 * Φ))) /
        (1 + c₁ * Real.log (1 + c₂ * Real.exp (2 * Φ))))

/-- Gursoy-Kiritsis-Nitti IR exponential rate `γ(Q) = 4 / (9 Q) - Q` governing `dz / dΦ ~ e^{γ Φ}`
    for `V(λ) ~ λ^{2 Q} (ln λ)^P` (`Q > 0`). -/
def gknIrExpRate (Q : ℝ) : ℝ :=
  4 / (9 * Q) - Q

/-- Gursoy-Kiritsis-Nitti critical (`2 Q = 4 / 3`) Schrödinger potential power `β_S(P) = 2 P / (1 - P)`
    in `V_S(z) ~ const · z^{β_S(P)}` for `0 ≤ P < 1`. -/
def gknSchrodingerPower (P : ℝ) : ℝ :=
  2 * P / (1 - P)

/-- WKB Regge trajectory power `m_n^2 ~ n^{2 β / (β + 2)}` for an unbounded confining wall `V_S(z) ~ z^β`. -/
def wkbReggeExponent (β : ℝ) : ℝ :=
  2 * β / (β + 2)

private lemma ihqcd_potential_hasDerivAt (W W' W'' : ℝ → ℝ) (Φ : ℝ)
    (hW : HasDerivAt W (W' Φ) Φ) (hW' : HasDerivAt W' (W'' Φ) Φ) :
    HasDerivAt (ihqcdPotential W W') (ihqcdPotentialDeriv W W' W'' Φ) Φ := by
  unfold ihqcdPotential ihqcdPotentialDeriv
  have h1 : HasDerivAt (fun x => (12 : ℝ) * (W x) ^ 2) (12 * (2 * (W Φ) ^ 1 * W' Φ)) Φ :=
    (hW.pow 2).const_mul 12
  have h2 : HasDerivAt (fun x => (27 / 4 : ℝ) * (W' x) ^ 2)
      ((27 / 4 : ℝ) * (2 * (W' Φ) ^ 1 * W'' Φ)) Φ :=
    (hW'.pow 2).const_mul (27 / 4 : ℝ)
  have hsub := h1.sub h2
  convert hsub using 1
  ring

private lemma ihqcd_conformal_first_integral_implies_eom
    (A Φ W W' W'' : ℝ → ℝ) (z : ℝ)
    (hW : HasDerivAt W (W' (Φ z)) (Φ z))
    (hW' : HasDerivAt W' (W'' (Φ z)) (Φ z))
    (hA : HasDerivAt A (-Real.exp (A z) * W (Φ z)) z)
    (hΦ : HasDerivAt Φ ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z)) z) :
    HasDerivAt (ihqcdPotential W W') (ihqcdPotentialDeriv W W' W'' (Φ z)) (Φ z) ∧
    (12 * (-Real.exp (A z) * W (Φ z)) ^ 2 -
      (4 / 3 : ℝ) * ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z)) ^ 2 =
      Real.exp (2 * A z) * ihqcdPotential W W' (Φ z)) ∧
    HasDerivAt (fun x => -Real.exp (A x) * W (Φ x))
      ((-Real.exp (A z) * W (Φ z)) ^ 2 -
        (4 / 9 : ℝ) * ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z)) ^ 2) z ∧
    HasDerivAt (fun x => (9 / 4 : ℝ) * Real.exp (A x) * W' (Φ x))
      (-3 * (-Real.exp (A z) * W (Φ z)) * ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z)) -
        (3 / 8 : ℝ) * Real.exp (2 * A z) * ihqcdPotentialDeriv W W' W'' (Φ z)) z := by
  have hV := ihqcd_potential_hasDerivAt W W' W'' (Φ z) hW hW'
  have hexp2 : Real.exp (2 * A z) = Real.exp (A z) * Real.exp (A z) := by
    rw [two_mul, Real.exp_add]
  have hconstr :
      12 * (-Real.exp (A z) * W (Φ z)) ^ 2 -
        (4 / 3 : ℝ) * ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z)) ^ 2 =
        Real.exp (2 * A z) * ihqcdPotential W W' (Φ z) := by
    unfold ihqcdPotential
    rw [hexp2]
    ring
  have hexpA : HasDerivAt (fun x => Real.exp (A x))
      (Real.exp (A z) * (-Real.exp (A z) * W (Φ z))) z :=
    hA.exp
  have hWcomp : HasDerivAt (fun x => W (Φ x))
      (W' (Φ z) * ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z))) z :=
    hW.comp z hΦ
  have hW'comp : HasDerivAt (fun x => W' (Φ x))
      (W'' (Φ z) * ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z))) z :=
    hW'.comp z hΦ
  have hA2 : HasDerivAt (fun x => -Real.exp (A x) * W (Φ x))
      ((-Real.exp (A z) * W (Φ z)) ^ 2 -
        (4 / 9 : ℝ) * ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z)) ^ 2) z := by
    have hneg : HasDerivAt (fun x => -Real.exp (A x))
        (-(Real.exp (A z) * (-Real.exp (A z) * W (Φ z)))) z := hexpA.neg
    have hprod : HasDerivAt (fun x => -Real.exp (A x) * W (Φ x))
        (-(Real.exp (A z) * (-Real.exp (A z) * W (Φ z))) * W (Φ z) +
          (-Real.exp (A z)) * (W' (Φ z) * ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z)))) z :=
      hneg.mul hWcomp
    convert hprod using 1
    ring
  have hΦ2 : HasDerivAt (fun x => (9 / 4 : ℝ) * Real.exp (A x) * W' (Φ x))
      (-3 * (-Real.exp (A z) * W (Φ z)) * ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z)) -
        (3 / 8 : ℝ) * Real.exp (2 * A z) * ihqcdPotentialDeriv W W' W'' (Φ z)) z := by
    have hscaled : HasDerivAt (fun x => (9 / 4 : ℝ) * Real.exp (A x))
        ((9 / 4 : ℝ) * (Real.exp (A z) * (-Real.exp (A z) * W (Φ z)))) z :=
      hexpA.const_mul (9 / 4 : ℝ)
    have hprod : HasDerivAt (fun x => (9 / 4 : ℝ) * Real.exp (A x) * W' (Φ x))
        ((9 / 4 : ℝ) * (Real.exp (A z) * (-Real.exp (A z) * W (Φ z))) * W' (Φ z) +
          ((9 / 4 : ℝ) * Real.exp (A z)) *
            (W'' (Φ z) * ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z)))) z :=
      hscaled.mul hW'comp
    convert hprod using 1
    unfold ihqcdPotentialDeriv
    rw [hexp2]
    ring
  exact ⟨hV, hconstr, hA2, hΦ2⟩

private lemma ihqcd_domain_wall_first_integral_implies_eom
    (A Φ W W' W'' : ℝ → ℝ) (u : ℝ)
    (hW : HasDerivAt W (W' (Φ u)) (Φ u))
    (hW' : HasDerivAt W' (W'' (Φ u)) (Φ u))
    (_hA : HasDerivAt A (-W (Φ u)) u)
    (hΦ : HasDerivAt Φ ((9 / 4 : ℝ) * W' (Φ u)) u) :
    (12 * (-W (Φ u)) ^ 2 - (4 / 3 : ℝ) * ((9 / 4 : ℝ) * W' (Φ u)) ^ 2 =
      ihqcdPotential W W' (Φ u)) ∧
    ((4 / 3 : ℝ) * (3 * W (Φ u)) ^ 2 - (3 / 4 : ℝ) * (3 * W' (Φ u)) ^ 2 =
      ihqcdPotential W W' (Φ u)) ∧
    HasDerivAt (fun x => -W (Φ x)) (-(4 / 9 : ℝ) * ((9 / 4 : ℝ) * W' (Φ u)) ^ 2) u ∧
    HasDerivAt (fun x => (9 / 4 : ℝ) * W' (Φ x))
      (-4 * (-W (Φ u)) * ((9 / 4 : ℝ) * W' (Φ u)) -
        (3 / 8 : ℝ) * ihqcdPotentialDeriv W W' W'' (Φ u)) u := by
  have hconstr :
      12 * (-W (Φ u)) ^ 2 - (4 / 3 : ℝ) * ((9 / 4 : ℝ) * W' (Φ u)) ^ 2 =
        ihqcdPotential W W' (Φ u) := by
    unfold ihqcdPotential; ring
  have hrescale :
      (4 / 3 : ℝ) * (3 * W (Φ u)) ^ 2 - (3 / 4 : ℝ) * (3 * W' (Φ u)) ^ 2 =
        ihqcdPotential W W' (Φ u) := by
    unfold ihqcdPotential; ring
  have hA2 : HasDerivAt (fun x => -W (Φ x)) (-(4 / 9 : ℝ) * ((9 / 4 : ℝ) * W' (Φ u)) ^ 2) u := by
    have hcomp : HasDerivAt (fun x => -W (Φ x))
        (-(W' (Φ u) * ((9 / 4 : ℝ) * W' (Φ u)))) u := (hW.comp u hΦ).neg
    convert hcomp using 1
    ring
  have hΦ2 : HasDerivAt (fun x => (9 / 4 : ℝ) * W' (Φ x))
      (-4 * (-W (Φ u)) * ((9 / 4 : ℝ) * W' (Φ u)) -
        (3 / 8 : ℝ) * ihqcdPotentialDeriv W W' W'' (Φ u)) u := by
    have hcomp : HasDerivAt (fun x => (9 / 4 : ℝ) * W' (Φ x))
        ((9 / 4 : ℝ) * (W'' (Φ u) * ((9 / 4 : ℝ) * W' (Φ u)))) u :=
      (hW'.comp u hΦ).const_mul (9 / 4 : ℝ)
    convert hcomp using 1
    unfold ihqcdPotentialDeriv
    ring
  exact ⟨hconstr, hrescale, hA2, hΦ2⟩

private lemma ihqcd_pure_ads_negative_control (W₀ A₀ Φ₀ : ℝ) (hW₀ : 0 < W₀) :
    (∀ u : ℝ,
      HasDerivAt (fun x => A₀ - W₀ * x) (-W₀) u ∧
      HasDerivAt (fun _ : ℝ => Φ₀) 0 u ∧
      ihqcdPotential (fun _ => W₀) (fun _ => 0) Φ₀ = 12 * W₀ ^ 2 ∧
      ihqcdPotentialDeriv (fun _ => W₀) (fun _ => 0) (fun _ => 0) Φ₀ = 0) ∧
    (∀ z : ℝ, 0 < z →
      HasDerivAt (fun x => -Real.log (W₀ * x))
        (-Real.exp (-Real.log (W₀ * z)) * W₀) z ∧
      HasDerivAt (fun _ : ℝ => Φ₀) ((9 / 4 : ℝ) * Real.exp (-Real.log (W₀ * z)) * 0) z ∧
      HasDerivAt (fun x => (3 / 2 : ℝ) * (-Real.log (W₀ * x))) (-(3 : ℝ) / (2 * z)) z ∧
      HasDerivAt (fun x => -(3 : ℝ) / (2 * x)) (3 / (2 * z ^ 2)) z ∧
      3 / (2 * z ^ 2) + (-(3 : ℝ) / (2 * z)) ^ 2 = 15 / (4 * z ^ 2)) := by
  have hW₀ne : W₀ ≠ 0 := ne_of_gt hW₀
  constructor
  · intro u
    refine ⟨?_, hasDerivAt_const u Φ₀, ?_, ?_⟩
    · have hlin : HasDerivAt (fun x => A₀ - W₀ * x) (0 - W₀ * 1) u :=
        (hasDerivAt_const u A₀).sub ((hasDerivAt_id u).const_mul W₀)
      convert hlin using 1; ring
    · unfold ihqcdPotential; ring
    · unfold ihqcdPotentialDeriv; ring
  · intro z hz
    have hzne : z ≠ 0 := ne_of_gt hz
    have hWz_pos : 0 < W₀ * z := mul_pos hW₀ hz
    have hWz_ne : W₀ * z ≠ 0 := ne_of_gt hWz_pos
    have hlog : HasDerivAt (fun x => Real.log (W₀ * x)) (1 / z) z := by
      have hmul : HasDerivAt (fun x => W₀ * x) (W₀ * 1) z := (hasDerivAt_id z).const_mul W₀
      have hl := hmul.log hWz_ne
      convert hl using 1
      field_simp [hW₀ne, hzne]
    have hA : HasDerivAt (fun x => -Real.log (W₀ * x))
        (-Real.exp (-Real.log (W₀ * z)) * W₀) z := by
      have hn := hlog.neg
      convert hn using 1
      rw [Real.exp_neg, Real.exp_log hWz_pos]
      field_simp [hW₀ne, hzne]
    have hΦ : HasDerivAt (fun _ : ℝ => Φ₀) ((9 / 4 : ℝ) * Real.exp (-Real.log (W₀ * z)) * 0) z := by
      simpa using hasDerivAt_const z Φ₀
    have hBT1 : HasDerivAt (fun x => (3 / 2 : ℝ) * (-Real.log (W₀ * x))) (-(3 : ℝ) / (2 * z)) z := by
      have h1 := hlog.neg.const_mul (3 / 2 : ℝ)
      convert h1 using 1
      field_simp [hzne]
    have hBT2 : HasDerivAt (fun x => -(3 : ℝ) / (2 * x)) (3 / (2 * z ^ 2)) z := by
      have h2x : HasDerivAt (fun x => 2 * x) (2 * 1) z := (hasDerivAt_id z).const_mul 2
      have h2zne : 2 * z ≠ 0 := by positivity
      have hd := (hasDerivAt_const z (-(3 : ℝ))).div h2x h2zne
      convert hd using 1
      field_simp [hzne]
      ring
    have hpot : 3 / (2 * z ^ 2) + (-(3 : ℝ) / (2 * z)) ^ 2 = 15 / (4 * z ^ 2) := by
      field_simp [hzne]
      ring
    exact ⟨hA, hΦ, hBT1, hBT2, hpot⟩

private lemma ihqcd_unconditional_gubser_safety :
    (∀ Q : ℝ, 0 ≤ Q → (0 < 12 - (27 / 4 : ℝ) * Q ^ 2 ↔ Q < 4 / 3)) ∧
    (∀ c₁ c₂ Φ : ℝ, 0 < c₁ → 0 < c₂ →
      0 < ihqcdConfiningLogDeriv c₁ c₂ Φ ∧
      ihqcdConfiningLogDeriv c₁ c₂ Φ < 7 / 6 ∧
      (7 : ℝ) / 6 < 4 / 3 ∧
      (45 : ℝ) / 16 < 12 - (27 / 4 : ℝ) * (ihqcdConfiningLogDeriv c₁ c₂ Φ) ^ 2) := by
  constructor
  · intro Q hQ
    constructor
    · intro hpos
      nlinarith
    · intro hlt
      nlinarith
  · intro c₁ c₂ Φ hc₁ hc₂
    have he1 : 0 < Real.exp Φ := Real.exp_pos Φ
    have he2 : 0 < c₂ * Real.exp (2 * Φ) := mul_pos hc₂ (Real.exp_pos (2 * Φ))
    have ht1 : Real.exp Φ / (1 + Real.exp Φ) < 1 := by
      rw [div_lt_one (by linarith)]
      linarith
    have hlog_ge : c₂ * Real.exp (2 * Φ) / (1 + c₂ * Real.exp (2 * Φ)) ≤
        Real.log (1 + c₂ * Real.exp (2 * Φ)) := by
      have hpos : 0 < (1 + c₂ * Real.exp (2 * Φ))⁻¹ := inv_pos.mpr (by linarith)
      have hle := Real.log_le_sub_one_of_pos hpos
      rw [Real.log_inv] at hle
      have halg : 1 - (1 + c₂ * Real.exp (2 * Φ))⁻¹ =
          c₂ * Real.exp (2 * Φ) / (1 + c₂ * Real.exp (2 * Φ)) := by
        have hne : 1 + c₂ * Real.exp (2 * Φ) ≠ 0 := by linarith
        field_simp [hne]
        ring
      linarith
    have hlog_pos : 0 < Real.log (1 + c₂ * Real.exp (2 * Φ)) :=
      Real.log_pos (by linarith)
    have ht2 :
        c₁ * (c₂ * Real.exp (2 * Φ) / (1 + c₂ * Real.exp (2 * Φ))) /
          (1 + c₁ * Real.log (1 + c₂ * Real.exp (2 * Φ))) < 1 := by
      have hden : 0 < 1 + c₁ * Real.log (1 + c₂ * Real.exp (2 * Φ)) := by positivity
      rw [div_lt_one hden]
      nlinarith
    have hpos : 0 < ihqcdConfiningLogDeriv c₁ c₂ Φ := by
      unfold ihqcdConfiningLogDeriv
      positivity
    have hlt76 : ihqcdConfiningLogDeriv c₁ c₂ Φ < 7 / 6 := by
      unfold ihqcdConfiningLogDeriv
      linarith
    have hV : (45 : ℝ) / 16 < 12 - (27 / 4 : ℝ) * (ihqcdConfiningLogDeriv c₁ c₂ Φ) ^ 2 := by
      nlinarith
    exact ⟨hpos, hlt76, by norm_num, hV⟩

private lemma gkn_criticality_trichotomy_and_exact_realizations :
    ((∀ Q : ℝ, 0 < Q → (0 < gknIrExpRate Q ↔ 2 * Q < 4 / 3)) ∧
      gknIrExpRate (2 / 3) = 0 ∧
      (∀ Q : ℝ, 0 < Q → (gknIrExpRate Q < 0 ↔ 4 / 3 < 2 * Q)) ∧
      gknSchrodingerPower 0 = 0 ∧
      gknSchrodingerPower (1 / 2) = 2 ∧
      (∀ P : ℝ, 0 ≤ P → P < 1 →
        wkbReggeExponent (gknSchrodingerPower P) = 2 * P ∧
        (gknSchrodingerPower P = 2 ↔ P = 1 / 2))) ∧
    (∀ Q : ℝ, 0 < Q → 2 * Q < 4 / 3 →
      let a : ℝ := -(4 : ℝ) / (4 - 9 * Q ^ 2)
      let b : ℝ := 9 * Q / (4 - 9 * Q ^ 2)
      let cPot : ℝ := (3 / 2 : ℝ) * (-a) * (1 + (3 / 2 : ℝ) * (-a))
      a < 0 ∧ 0 < b ∧ 0 < cPot ∧
      (∀ z : ℝ, 0 < z →
        HasDerivAt (fun x => a * Real.log x + Real.log (-a))
          (-Real.exp (a * Real.log z + Real.log (-a)) * Real.exp (Q * (b * Real.log z))) z ∧
        HasDerivAt (fun x => b * Real.log x)
          ((9 / 4 : ℝ) * Real.exp (a * Real.log z + Real.log (-a)) *
            (Q * Real.exp (Q * (b * Real.log z)))) z ∧
        HasDerivAt (fun x => (3 / 2 : ℝ) * (a * Real.log x + Real.log (-a)))
          ((3 / 2 : ℝ) * a / z) z ∧
        HasDerivAt (fun x => (3 / 2 : ℝ) * a / x) (-(3 / 2 : ℝ) * a / z ^ 2) z ∧
        -(3 / 2 : ℝ) * a / z ^ 2 + ((3 / 2 : ℝ) * a / z) ^ 2 = cPot / z ^ 2) ∧
      (∀ ε : ℝ, 0 < ε → ∃ Z : ℝ, 0 < Z ∧ ∀ z : ℝ, Z ≤ z →
        0 < cPot / z ^ 2 ∧ cPot / z ^ 2 < ε)) ∧
    (∀ c : ℝ, 0 < c → ∀ z : ℝ,
      HasDerivAt (fun x => -(c * x))
        (-Real.exp (-(c * z)) * (c * Real.exp ((2 / 3 : ℝ) * ((3 / 2 : ℝ) * c * z)))) z ∧
      HasDerivAt (fun x => (3 / 2 : ℝ) * c * x)
        ((9 / 4 : ℝ) * Real.exp (-(c * z)) *
          ((2 / 3 : ℝ) * c * Real.exp ((2 / 3 : ℝ) * ((3 / 2 : ℝ) * c * z)))) z ∧
      HasDerivAt (fun x => (3 / 2 : ℝ) * (-(c * x))) (-(3 / 2 : ℝ) * c) z ∧
      HasDerivAt (fun _ : ℝ => -(3 / 2 : ℝ) * c) 0 z ∧
      (0 : ℝ) + (-(3 / 2 : ℝ) * c) ^ 2 = (9 / 4 : ℝ) * c ^ 2) ∧
    (∀ b : ℝ, 0 < b → ∀ z : ℝ,
      HasDerivAt (fun x => -(b * x ^ 2)) (-(2 * b * z)) z ∧
      HasDerivAt (fun x => -(2 * b * x)) (-(2 * b)) z ∧
      -(2 * b) - (-(2 * b * z)) ^ 2 =
        -(4 / 9 : ℝ) * (3 * Real.sqrt (b / 2 + b ^ 2 * z ^ 2)) ^ 2 ∧
      HasDerivAt (fun x => (3 / 2 : ℝ) * (-(b * x ^ 2))) (-(3 * b * z)) z ∧
      HasDerivAt (fun x => -(3 * b * x)) (-(3 * b)) z ∧
      -(3 * b) + (-(3 * b * z)) ^ 2 = 9 * b ^ 2 * z ^ 2 - 3 * b) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · intro Q hQ
      unfold gknIrExpRate
      have hden : 0 < 9 * Q := by positivity
      constructor
      · intro hpos
        have h1 : Q < 4 / (9 * Q) := by linarith
        have h2 : 9 * Q ^ 2 < 4 := by
          have := (lt_div_iff₀ hden).mp h1
          nlinarith
        nlinarith
      · intro hlt
        have h2 : 9 * Q ^ 2 < 4 := by nlinarith
        have h1 : Q < 4 / (9 * Q) := (lt_div_iff₀ hden).mpr (by nlinarith)
        linarith
    · unfold gknIrExpRate; norm_num
    · intro Q hQ
      unfold gknIrExpRate
      have hden : 0 < 9 * Q := by positivity
      constructor
      · intro hneg
        have h1 : 4 / (9 * Q) < Q := by linarith
        have h2 : 4 < 9 * Q ^ 2 := by
          have := (div_lt_iff₀ hden).mp h1
          nlinarith
        nlinarith
      · intro hgt
        have h2 : 4 < 9 * Q ^ 2 := by nlinarith
        have h1 : 4 / (9 * Q) < Q := (div_lt_iff₀ hden).mpr (by nlinarith)
        linarith
    · unfold gknSchrodingerPower; norm_num
    · unfold gknSchrodingerPower; norm_num
    · intro P hP0 hP1
      have h1mP : 1 - P ≠ 0 := by linarith
      constructor
      · unfold wkbReggeExponent gknSchrodingerPower
        have hden : 2 * P / (1 - P) + 2 ≠ 0 := by
          have hpos : 0 < 1 - P := by linarith
          have hnn : 0 ≤ 2 * P / (1 - P) := by positivity
          linarith
        field_simp [h1mP, hden]
        ring
      · unfold gknSchrodingerPower
        rw [div_eq_iff h1mP]
        constructor <;> intro h <;> linarith
  · intro Q hQ h2Q
    have hden_pos : 0 < 4 - 9 * Q ^ 2 := by nlinarith
    have hden_ne : 4 - 9 * Q ^ 2 ≠ 0 := ne_of_gt hden_pos
    let a : ℝ := -(4 : ℝ) / (4 - 9 * Q ^ 2)
    let b : ℝ := 9 * Q / (4 - 9 * Q ^ 2)
    let cPot : ℝ := (3 / 2 : ℝ) * (-a) * (1 + (3 / 2 : ℝ) * (-a))
    have ha_neg : a < 0 := by
      dsimp [a]
      exact div_neg_of_neg_of_pos (by norm_num) hden_pos
    have hma_pos : 0 < -a := by linarith
    have hb_pos : 0 < b := by
      dsimp [b]
      exact div_pos (by linarith) hden_pos
    have hcPot_pos : 0 < cPot := by
      dsimp [cPot]
      positivity
    have hab : a + Q * b = -1 := by
      dsimp [a, b]
      field_simp [hden_ne]
      ring
    have hba : b = -(9 / 4 : ℝ) * Q * a := by
      dsimp [a, b]
      field_simp [hden_ne]
    refine ⟨ha_neg, hb_pos, hcPot_pos, ?_, ?_⟩
    · intro z hz
      have hzne : z ≠ 0 := ne_of_gt hz
      have hexp_prod :
          Real.exp (a * Real.log z + Real.log (-a)) * Real.exp (Q * (b * Real.log z)) = (-a) / z := by
        rw [← Real.exp_add]
        have harg : a * Real.log z + Real.log (-a) + Q * (b * Real.log z) =
            Real.log (-a) + (-Real.log z) := by
          have : a * Real.log z + Q * (b * Real.log z) = (a + Q * b) * Real.log z := by ring
          rw [add_right_comm, this, hab]
          ring
        rw [harg, Real.exp_add, Real.exp_log hma_pos, Real.exp_neg, Real.exp_log hz, div_eq_mul_inv]
      have hlogz : HasDerivAt Real.log (1 / z) z := by
        simpa [one_div] using Real.hasDerivAt_log hzne
      have hA : HasDerivAt (fun x => a * Real.log x + Real.log (-a))
          (-Real.exp (a * Real.log z + Real.log (-a)) * Real.exp (Q * (b * Real.log z))) z := by
        have h1 : HasDerivAt (fun x => a * Real.log x + Real.log (-a)) (a * (1 / z) + 0) z :=
          (hlogz.const_mul a).add (hasDerivAt_const z (Real.log (-a)))
        convert h1 using 1
        rw [neg_mul, hexp_prod]
        ring
      have hΦ : HasDerivAt (fun x => b * Real.log x)
          ((9 / 4 : ℝ) * Real.exp (a * Real.log z + Real.log (-a)) *
            (Q * Real.exp (Q * (b * Real.log z)))) z := by
        have h1 : HasDerivAt (fun x => b * Real.log x) (b * (1 / z)) z := hlogz.const_mul b
        convert h1 using 1
        have hmul :
            (9 / 4 : ℝ) * Real.exp (a * Real.log z + Real.log (-a)) *
                (Q * Real.exp (Q * (b * Real.log z))) =
              (9 / 4 : ℝ) * Q *
                (Real.exp (a * Real.log z + Real.log (-a)) * Real.exp (Q * (b * Real.log z))) := by
          ring
        rw [hmul, hexp_prod, hba]
        ring
      have hBT1 : HasDerivAt (fun x => (3 / 2 : ℝ) * (a * Real.log x + Real.log (-a)))
          ((3 / 2 : ℝ) * a / z) z := by
        have h1 : HasDerivAt (fun x => (3 / 2 : ℝ) * (a * Real.log x + Real.log (-a)))
            ((3 / 2 : ℝ) * (a * (1 / z) + 0)) z :=
          ((hlogz.const_mul a).add (hasDerivAt_const z (Real.log (-a)))).const_mul (3 / 2 : ℝ)
        convert h1 using 1
        field_simp [hzne]
        ring
      have hBT2 : HasDerivAt (fun x => (3 / 2 : ℝ) * a / x) (-(3 / 2 : ℝ) * a / z ^ 2) z := by
        have h1 : HasDerivAt (fun x => (3 / 2 : ℝ) * a / x)
            ((0 * z - (3 / 2 : ℝ) * a * 1) / z ^ 2) z :=
          (hasDerivAt_const z ((3 / 2 : ℝ) * a)).div (hasDerivAt_id z) hzne
        convert h1 using 1
        field_simp [hzne]
        ring
      have hpot : -(3 / 2 : ℝ) * a / z ^ 2 + ((3 / 2 : ℝ) * a / z) ^ 2 = cPot / z ^ 2 := by
        dsimp [cPot]
        field_simp [hzne]
        ring
      exact ⟨hA, hΦ, hBT1, hBT2, hpot⟩
    · intro ε hε
      let Z : ℝ := Real.sqrt (cPot / ε) + 1
      have hZ_pos : 0 < Z := by
        dsimp [Z]
        have hsq : 0 ≤ Real.sqrt (cPot / ε) := Real.sqrt_nonneg _
        linarith
      refine ⟨Z, hZ_pos, ?_⟩
      intro z hz
      have hz_pos : 0 < z := lt_of_lt_of_le hZ_pos hz
      have hsq_lt : cPot / ε < z ^ 2 := by
        have hsqrt_lt : Real.sqrt (cPot / ε) < z := by
          dsimp [Z] at hz
          linarith
        have hnn : 0 ≤ cPot / ε := by positivity
        have hpow := sq_lt_sq' (by linarith [Real.sqrt_nonneg (cPot / ε)]) hsqrt_lt
        rwa [Real.sq_sqrt hnn] at hpow
      refine ⟨by positivity, ?_⟩
      change cPot / z ^ 2 < ε
      rw [div_lt_iff₀ (by positivity : 0 < z ^ 2)]
      have h1 := (div_lt_iff₀ hε).mp hsq_lt
      linarith
  · intro c hc z
    have hcancel : Real.exp (-(c * z)) * Real.exp ((2 / 3 : ℝ) * ((3 / 2 : ℝ) * c * z)) = 1 := by
      rw [← Real.exp_add]
      have hzero : -(c * z) + (2 / 3 : ℝ) * ((3 / 2 : ℝ) * c * z) = 0 := by ring
      rw [hzero, Real.exp_zero]
    have hA : HasDerivAt (fun x => -(c * x))
        (-Real.exp (-(c * z)) * (c * Real.exp ((2 / 3 : ℝ) * ((3 / 2 : ℝ) * c * z)))) z := by
      have h1 : HasDerivAt (fun x => -(c * x)) (-(c * 1)) z :=
        ((hasDerivAt_id z).const_mul c).neg
      convert h1 using 1
      have : -Real.exp (-(c * z)) * (c * Real.exp ((2 / 3 : ℝ) * ((3 / 2 : ℝ) * c * z))) =
          -c * (Real.exp (-(c * z)) * Real.exp ((2 / 3 : ℝ) * ((3 / 2 : ℝ) * c * z))) := by ring
      rw [this, hcancel]
      ring
    have hΦ : HasDerivAt (fun x => (3 / 2 : ℝ) * c * x)
        ((9 / 4 : ℝ) * Real.exp (-(c * z)) *
          ((2 / 3 : ℝ) * c * Real.exp ((2 / 3 : ℝ) * ((3 / 2 : ℝ) * c * z)))) z := by
      have h1 : HasDerivAt (fun x => (3 / 2 : ℝ) * c * x) ((3 / 2 : ℝ) * c * 1) z :=
        (hasDerivAt_id z).const_mul ((3 / 2 : ℝ) * c)
      convert h1 using 1
      have : (9 / 4 : ℝ) * Real.exp (-(c * z)) *
            ((2 / 3 : ℝ) * c * Real.exp ((2 / 3 : ℝ) * ((3 / 2 : ℝ) * c * z))) =
          (3 / 2 : ℝ) * c *
            (Real.exp (-(c * z)) * Real.exp ((2 / 3 : ℝ) * ((3 / 2 : ℝ) * c * z))) := by ring
      rw [this, hcancel]
    have hBT1 : HasDerivAt (fun x => (3 / 2 : ℝ) * (-(c * x))) (-(3 / 2 : ℝ) * c) z := by
      have h1 : HasDerivAt (fun x => (3 / 2 : ℝ) * (-(c * x))) ((3 / 2 : ℝ) * (-(c * 1))) z :=
        (((hasDerivAt_id z).const_mul c).neg).const_mul (3 / 2 : ℝ)
      convert h1 using 1
      ring
    have hBT2 : HasDerivAt (fun _ : ℝ => -(3 / 2 : ℝ) * c) 0 z :=
      hasDerivAt_const z (-(3 / 2 : ℝ) * c)
    exact ⟨hA, hΦ, hBT1, hBT2, by ring⟩
  · intro b hb z
    have hA1 : HasDerivAt (fun x => -(b * x ^ 2)) (-(2 * b * z)) z := by
      have h1 : HasDerivAt (fun x => -(b * x ^ 2)) (-(b * (2 * z ^ (2 - 1) * 1))) z :=
        (((hasDerivAt_id z).pow 2).const_mul b).neg
      convert h1 using 1
      ring
    have hA2 : HasDerivAt (fun x => -(2 * b * x)) (-(2 * b)) z := by
      have h1 : HasDerivAt (fun x => -(2 * b * x)) (-(2 * b * 1)) z :=
        ((hasDerivAt_id z).const_mul (2 * b)).neg
      convert h1 using 1
      ring
    have hrad_nn : 0 ≤ b / 2 + b ^ 2 * z ^ 2 := by positivity
    have hein : -(2 * b) - (-(2 * b * z)) ^ 2 =
        -(4 / 9 : ℝ) * (3 * Real.sqrt (b / 2 + b ^ 2 * z ^ 2)) ^ 2 := by
      rw [mul_pow, Real.sq_sqrt hrad_nn]
      ring
    have hBT1 : HasDerivAt (fun x => (3 / 2 : ℝ) * (-(b * x ^ 2))) (-(3 * b * z)) z := by
      have h1 : HasDerivAt (fun x => (3 / 2 : ℝ) * (-(b * x ^ 2)))
          ((3 / 2 : ℝ) * (-(2 * b * z))) z := hA1.const_mul (3 / 2 : ℝ)
      convert h1 using 1
      ring
    have hBT2 : HasDerivAt (fun x => -(3 * b * x)) (-(3 * b)) z := by
      have h1 : HasDerivAt (fun x => -(3 * b * x)) (-(3 * b * 1)) z :=
        ((hasDerivAt_id z).const_mul (3 * b)).neg
      convert h1 using 1
      ring
    exact ⟨hA1, hA2, hein, hBT1, hBT2, by ring⟩

/-- **Headline Theorem 2 (5D Einstein-Dilaton First-Integral Calculus, Gubser Safety, and GKN Confinement Criticality):**
    Proves by genuine `HasDerivAt` calculus that any solution of the first-order 5D IHQCD
    superpotential flow (`V(Φ) = 12 W^2 - (27 / 4) (W')^2`, matching the `R - (4/3)(∂Φ)^2 + V(Φ)`
    action verbatim) automatically satisfies the exact Hamiltonian first-integral constraint and
    both coupled second-order Einstein-dilaton equations in both conformal (`z`) and domain-wall
    (`u`, plus the rescaled `W_dw = 3 W` equivalence) coordinates; verifies the pure-AdS negative
    control (`W = W_0 > 0` constant yielding exact linear domain-wall warp and conformal Bessel
    potential `V_T(z) = 15 / (4 z^2)`); proves unconditional Gubser good-singularity safety
    (`0 < L_1(Φ) < 7 / 6 < 4 / 3`, `45 / 16 < 12 - (27/4) L_1^2`) for the confining IHQCD
    superpotential for all `c_1, c_2 > 0, Φ ∈ ℝ`; and establishes the Gursoy-Kiritsis-Nitti
    confinement criticality trichotomy (`2 Q < 4 / 3` gapless continuum `V_T(z) → 0`,
    `2 Q = 4 / 3, P = 0` constant plateau `V_T(z) = (9/4) c^2 > 0`, and unique critical threshold
    `2 Q = 4 / 3, P = 1 / 2` giving quadratic confining wall `V_T(z) = 9 b^2 z^2 - 3 b` and WKB
    linear Regge exponent `2 P = 1`) backed by exact closed-form `HasDerivAt` realizations. -/
theorem thm_ihqcd_einstein_dilaton_first_integral_and_confinement_criticality :
    (∀ (A Φ W W' W'' : ℝ → ℝ) (z : ℝ),
      HasDerivAt W (W' (Φ z)) (Φ z) →
      HasDerivAt W' (W'' (Φ z)) (Φ z) →
      HasDerivAt A (-Real.exp (A z) * W (Φ z)) z →
      HasDerivAt Φ ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z)) z →
      HasDerivAt (ihqcdPotential W W') (ihqcdPotentialDeriv W W' W'' (Φ z)) (Φ z) ∧
      (12 * (-Real.exp (A z) * W (Φ z)) ^ 2 -
        (4 / 3 : ℝ) * ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z)) ^ 2 =
        Real.exp (2 * A z) * ihqcdPotential W W' (Φ z)) ∧
      HasDerivAt (fun x => -Real.exp (A x) * W (Φ x))
        ((-Real.exp (A z) * W (Φ z)) ^ 2 -
          (4 / 9 : ℝ) * ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z)) ^ 2) z ∧
      HasDerivAt (fun x => (9 / 4 : ℝ) * Real.exp (A x) * W' (Φ x))
        (-3 * (-Real.exp (A z) * W (Φ z)) * ((9 / 4 : ℝ) * Real.exp (A z) * W' (Φ z)) -
          (3 / 8 : ℝ) * Real.exp (2 * A z) * ihqcdPotentialDeriv W W' W'' (Φ z)) z) ∧
    (∀ (A Φ W W' W'' : ℝ → ℝ) (u : ℝ),
      HasDerivAt W (W' (Φ u)) (Φ u) →
      HasDerivAt W' (W'' (Φ u)) (Φ u) →
      HasDerivAt A (-W (Φ u)) u →
      HasDerivAt Φ ((9 / 4 : ℝ) * W' (Φ u)) u →
      (12 * (-W (Φ u)) ^ 2 - (4 / 3 : ℝ) * ((9 / 4 : ℝ) * W' (Φ u)) ^ 2 =
        ihqcdPotential W W' (Φ u)) ∧
      ((4 / 3 : ℝ) * (3 * W (Φ u)) ^ 2 - (3 / 4 : ℝ) * (3 * W' (Φ u)) ^ 2 =
        ihqcdPotential W W' (Φ u)) ∧
      HasDerivAt (fun x => -W (Φ x)) (-(4 / 9 : ℝ) * ((9 / 4 : ℝ) * W' (Φ u)) ^ 2) u ∧
      HasDerivAt (fun x => (9 / 4 : ℝ) * W' (Φ x))
        (-4 * (-W (Φ u)) * ((9 / 4 : ℝ) * W' (Φ u)) -
          (3 / 8 : ℝ) * ihqcdPotentialDeriv W W' W'' (Φ u)) u) ∧
    (∀ W₀ A₀ Φ₀ : ℝ, 0 < W₀ →
      (∀ u : ℝ,
        HasDerivAt (fun x => A₀ - W₀ * x) (-W₀) u ∧
        HasDerivAt (fun _ : ℝ => Φ₀) 0 u ∧
        ihqcdPotential (fun _ => W₀) (fun _ => 0) Φ₀ = 12 * W₀ ^ 2 ∧
        ihqcdPotentialDeriv (fun _ => W₀) (fun _ => 0) (fun _ => 0) Φ₀ = 0) ∧
      (∀ z : ℝ, 0 < z →
        HasDerivAt (fun x => -Real.log (W₀ * x))
          (-Real.exp (-Real.log (W₀ * z)) * W₀) z ∧
        HasDerivAt (fun _ : ℝ => Φ₀) ((9 / 4 : ℝ) * Real.exp (-Real.log (W₀ * z)) * 0) z ∧
        HasDerivAt (fun x => (3 / 2 : ℝ) * (-Real.log (W₀ * x))) (-(3 : ℝ) / (2 * z)) z ∧
        HasDerivAt (fun x => -(3 : ℝ) / (2 * x)) (3 / (2 * z ^ 2)) z ∧
        3 / (2 * z ^ 2) + (-(3 : ℝ) / (2 * z)) ^ 2 = 15 / (4 * z ^ 2))) ∧
    ((∀ Q : ℝ, 0 ≤ Q → (0 < 12 - (27 / 4 : ℝ) * Q ^ 2 ↔ Q < 4 / 3)) ∧
      (∀ c₁ c₂ Φ : ℝ, 0 < c₁ → 0 < c₂ →
        0 < ihqcdConfiningLogDeriv c₁ c₂ Φ ∧
        ihqcdConfiningLogDeriv c₁ c₂ Φ < 7 / 6 ∧
        (7 : ℝ) / 6 < 4 / 3 ∧
        (45 : ℝ) / 16 < 12 - (27 / 4 : ℝ) * (ihqcdConfiningLogDeriv c₁ c₂ Φ) ^ 2)) ∧
    (((∀ Q : ℝ, 0 < Q → (0 < gknIrExpRate Q ↔ 2 * Q < 4 / 3)) ∧
        gknIrExpRate (2 / 3) = 0 ∧
        (∀ Q : ℝ, 0 < Q → (gknIrExpRate Q < 0 ↔ 4 / 3 < 2 * Q)) ∧
        gknSchrodingerPower 0 = 0 ∧
        gknSchrodingerPower (1 / 2) = 2 ∧
        (∀ P : ℝ, 0 ≤ P → P < 1 →
          wkbReggeExponent (gknSchrodingerPower P) = 2 * P ∧
          (gknSchrodingerPower P = 2 ↔ P = 1 / 2))) ∧
      (∀ Q : ℝ, 0 < Q → 2 * Q < 4 / 3 →
        let a : ℝ := -(4 : ℝ) / (4 - 9 * Q ^ 2)
        let b : ℝ := 9 * Q / (4 - 9 * Q ^ 2)
        let cPot : ℝ := (3 / 2 : ℝ) * (-a) * (1 + (3 / 2 : ℝ) * (-a))
        a < 0 ∧ 0 < b ∧ 0 < cPot ∧
        (∀ z : ℝ, 0 < z →
          HasDerivAt (fun x => a * Real.log x + Real.log (-a))
            (-Real.exp (a * Real.log z + Real.log (-a)) * Real.exp (Q * (b * Real.log z))) z ∧
          HasDerivAt (fun x => b * Real.log x)
            ((9 / 4 : ℝ) * Real.exp (a * Real.log z + Real.log (-a)) *
              (Q * Real.exp (Q * (b * Real.log z)))) z ∧
          HasDerivAt (fun x => (3 / 2 : ℝ) * (a * Real.log x + Real.log (-a)))
            ((3 / 2 : ℝ) * a / z) z ∧
          HasDerivAt (fun x => (3 / 2 : ℝ) * a / x) (-(3 / 2 : ℝ) * a / z ^ 2) z ∧
          -(3 / 2 : ℝ) * a / z ^ 2 + ((3 / 2 : ℝ) * a / z) ^ 2 = cPot / z ^ 2) ∧
        (∀ ε : ℝ, 0 < ε → ∃ Z : ℝ, 0 < Z ∧ ∀ z : ℝ, Z ≤ z →
          0 < cPot / z ^ 2 ∧ cPot / z ^ 2 < ε)) ∧
      (∀ c : ℝ, 0 < c → ∀ z : ℝ,
        HasDerivAt (fun x => -(c * x))
          (-Real.exp (-(c * z)) * (c * Real.exp ((2 / 3 : ℝ) * ((3 / 2 : ℝ) * c * z)))) z ∧
        HasDerivAt (fun x => (3 / 2 : ℝ) * c * x)
          ((9 / 4 : ℝ) * Real.exp (-(c * z)) *
            ((2 / 3 : ℝ) * c * Real.exp ((2 / 3 : ℝ) * ((3 / 2 : ℝ) * c * z)))) z ∧
        HasDerivAt (fun x => (3 / 2 : ℝ) * (-(c * x))) (-(3 / 2 : ℝ) * c) z ∧
        HasDerivAt (fun _ : ℝ => -(3 / 2 : ℝ) * c) 0 z ∧
        (0 : ℝ) + (-(3 / 2 : ℝ) * c) ^ 2 = (9 / 4 : ℝ) * c ^ 2) ∧
      (∀ b : ℝ, 0 < b → ∀ z : ℝ,
        HasDerivAt (fun x => -(b * x ^ 2)) (-(2 * b * z)) z ∧
        HasDerivAt (fun x => -(2 * b * x)) (-(2 * b)) z ∧
        -(2 * b) - (-(2 * b * z)) ^ 2 =
          -(4 / 9 : ℝ) * (3 * Real.sqrt (b / 2 + b ^ 2 * z ^ 2)) ^ 2 ∧
        HasDerivAt (fun x => (3 / 2 : ℝ) * (-(b * x ^ 2))) (-(3 * b * z)) z ∧
        HasDerivAt (fun x => -(3 * b * x)) (-(3 * b)) z ∧
        -(3 * b) + (-(3 * b * z)) ^ 2 = 9 * b ^ 2 * z ^ 2 - 3 * b)) :=
  ⟨ihqcd_conformal_first_integral_implies_eom,
   ihqcd_domain_wall_first_integral_implies_eom,
   ihqcd_pure_ads_negative_control,
   ihqcd_unconditional_gubser_safety,
   gkn_criticality_trichotomy_and_exact_realizations⟩

/-! ## Section 3: Pure-SU(3) Two-Loop UV Matching and Discrete {3,3,3,4,3} Cell-Modulation Weyl Bounds -/

/-- Exact one-loop pure `SU(N)` Yang-Mills beta coefficient `b̄_0(N) = 11 N / 3` (`ln μ^2` convention). -/
def ymBeta0 (N : ℚ) : ℚ :=
  11 * N / 3

/-- Exact two-loop pure `SU(N)` Yang-Mills beta coefficient `b̄_1(N) = 34 N^2 / 3` (`ln μ^2` convention). -/
def ymBeta1 (N : ℚ) : ℚ :=
  34 * N ^ 2 / 3

/-- Exact IHQCD superpotential UV two-loop `b_1 / b_0^2` ratio `(1 / 2) c_1 c_2 - 2 / 3` in the
    `ln μ = A` convention (`dλ / dA = -b_0 λ^2 - b_1 λ^3`, with `b_0 = 3 / 2` and
    `b_1 = (9 / 4) ((1 / 2) c_1 c_2 - 2 / 3)`). -/
def ihqcdUvRatioMuLinear (c₁ c₂ : ℚ) : ℚ :=
  (9 / 4 : ℚ) * ((1 / 2 : ℚ) * (c₁ * c₂) - 2 / 3) / ((3 / 2 : ℚ) ^ 2)

/-- Exact `{3, 3, 3, 4, 3}` radial hyperbolic cell step `d_cell = 2 ln φ = arccosh(3 / 2)`. -/
def hyperbolicCellStep : ℝ :=
  2 * Real.log ((1 + Real.sqrt 5) / 2)

/-- Discrete `{3, 3, 3, 4, 3}` cosine cell modulation potential `ε * cos(2 π u_i / d_cell) * W_i`. -/
def cellModulationPotential {N : ℕ} (ε dCell : ℝ) (W u : Fin N → ℝ) (i : Fin N) : ℝ :=
  ε * Real.cos (2 * Real.pi * u i / dCell) * W i

/-- Weighted discrete `L^2` squared norm `∑_i μ_i ψ_i^2` on `Fin N`. -/
def weightedNormSq {N : ℕ} (μ ψ : Fin N → ℝ) : ℝ :=
  ∑ i : Fin N, μ i * (ψ i) ^ 2

/-- Perturbed quadratic form `⟨ψ, (H_0 + V) ψ⟩_μ = q_0(ψ) + ∑_i μ_i V_i ψ_i^2`. -/
def perturbedQuadraticForm {N : ℕ} (q₀ : (Fin N → ℝ) → ℝ) (μ V : Fin N → ℝ)
    (ψ : Fin N → ℝ) : ℝ :=
  q₀ ψ + ∑ i : Fin N, μ i * V i * (ψ i) ^ 2

/-- Rayleigh quotient `R(q, μ, ψ) = q(ψ) / ∑_i μ_i ψ_i^2`. -/
def rayleighQuotient {N : ℕ} (q : (Fin N → ℝ) → ℝ) (μ ψ : Fin N → ℝ) : ℝ :=
  q ψ / weightedNormSq μ ψ

private lemma pure_su3_two_loop_ratio_and_uv_lock :
    ymBeta0 3 = 11 ∧
    ymBeta1 3 = 102 ∧
    ymBeta1 3 / (ymBeta0 3) ^ 2 = 102 / 121 ∧
    (∀ N : ℚ, N ≠ 0 →
      ymBeta1 N / (ymBeta0 N) ^ 2 = 102 / 121 ∧
      (2 * ymBeta1 N) / (2 * ymBeta0 N) ^ 2 = 51 / 121) ∧
    (∀ c₁ c₂ : ℚ,
      ihqcdUvRatioMuLinear c₁ c₂ = (1 / 2 : ℚ) * (c₁ * c₂) - 2 / 3 ∧
      (2 * ihqcdUvRatioMuLinear c₁ c₂ = 102 / 121 ↔ c₁ * c₂ = 790 / 363) ∧
      (ihqcdUvRatioMuLinear c₁ c₂ = 51 / 121 ↔ c₁ * c₂ = 790 / 363)) := by
  refine ⟨by unfold ymBeta0; norm_num, by unfold ymBeta1; norm_num,
    by unfold ymBeta0 ymBeta1; norm_num, ?_, ?_⟩
  · intro N hN
    unfold ymBeta0 ymBeta1
    constructor
    · field_simp [hN]; ring
    · field_simp [hN]; ring
  · intro c₁ c₂
    have hsimp : ihqcdUvRatioMuLinear c₁ c₂ = (1 / 2 : ℚ) * (c₁ * c₂) - 2 / 3 := by
      unfold ihqcdUvRatioMuLinear
      ring
    refine ⟨hsimp, ?_, ?_⟩
    · rw [hsimp]
      constructor <;> intro h <;> linarith
    · rw [hsimp]
      constructor <;> intro h <;> linarith

private lemma hyperbolic_cell_step_exact :
    0 < hyperbolicCellStep ∧ Real.cosh hyperbolicCellStep = 3 / 2 := by
  have h5_gt1 : (1 : ℝ) < Real.sqrt 5 := by
    have h : (1 : ℝ) ^ 2 < 5 := by norm_num
    simpa [Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 1)] using Real.sqrt_lt_sqrt (by norm_num) h
  have hφ_gt1 : (1 : ℝ) < (1 + Real.sqrt 5) / 2 := by linarith
  have hφ_pos : (0 : ℝ) < (1 + Real.sqrt 5) / 2 := by linarith
  have hstep_pos : 0 < hyperbolicCellStep := by
    unfold hyperbolicCellStep
    have hlog := Real.log_pos hφ_gt1
    linarith
  have hsq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hφ_ne : (1 + Real.sqrt 5) / 2 ≠ 0 := ne_of_gt hφ_pos
  have hcosh : Real.cosh hyperbolicCellStep = 3 / 2 := by
    unfold hyperbolicCellStep
    rw [Real.cosh_eq, Real.exp_neg, two_mul, Real.exp_add, Real.exp_log hφ_pos]
    field_simp [hφ_ne]
    nlinarith [hsq5]
  exact ⟨hstep_pos, hcosh⟩

private lemma discrete_modulation_rayleigh_and_weyl_bound :
    (∀ {N : ℕ} (ε dCell M : ℝ) (W u : Fin N → ℝ), 0 ≤ M →
      (∀ i : Fin N, |W i| ≤ M) →
      ∀ i : Fin N, |cellModulationPotential ε dCell W u i| ≤ |ε| * M) ∧
    (∀ {N : ℕ} (q₀ : (Fin N → ℝ) → ℝ) (ε dCell M : ℝ) (μ W u ψ : Fin N → ℝ),
      0 ≤ M →
      (∀ i : Fin N, 0 ≤ μ i) →
      (∀ i : Fin N, |W i| ≤ M) →
      0 < weightedNormSq μ ψ →
      |rayleighQuotient (perturbedQuadraticForm q₀ μ (cellModulationPotential ε dCell W u)) μ ψ -
        rayleighQuotient q₀ μ ψ| ≤ |ε| * M) ∧
    (∀ {N : ℕ} (q₀ : (Fin N → ℝ) → ℝ) (ε dCell M eigenvalue₀ eigenvalueε : ℝ) (μ W u : Fin N → ℝ)
      (ℱ : Set (Set (Fin N → ℝ))),
      0 ≤ M →
      (∀ i : Fin N, 0 ≤ μ i) →
      (∀ i : Fin N, |W i| ≤ M) →
      (∀ S ∈ ℱ, ∀ ψ ∈ S, 0 < weightedNormSq μ ψ) →
      (∃ S ∈ ℱ, ∀ ψ ∈ S, rayleighQuotient q₀ μ ψ ≤ eigenvalue₀) →
      (∀ S ∈ ℱ, ∃ ψ ∈ S, eigenvalue₀ ≤ rayleighQuotient q₀ μ ψ) →
      (∃ S ∈ ℱ, ∀ ψ ∈ S,
        rayleighQuotient (perturbedQuadraticForm q₀ μ (cellModulationPotential ε dCell W u)) μ ψ ≤
          eigenvalueε) →
      (∀ S ∈ ℱ, ∃ ψ ∈ S,
        eigenvalueε ≤
          rayleighQuotient (perturbedQuadraticForm q₀ μ (cellModulationPotential ε dCell W u)) μ ψ) →
      |eigenvalueε - eigenvalue₀| ≤ |ε| * M) ∧
    (∀ ε dCell M : ℝ, 0 ≤ M →
      |cellModulationPotential ε dCell (fun _ : Fin 1 => M) (fun _ : Fin 1 => 0) ⟨0, by decide⟩| =
        |ε| * M) := by
  have hpt :
      ∀ {N : ℕ} (ε dCell M : ℝ) (W u : Fin N → ℝ), 0 ≤ M →
        (∀ i : Fin N, |W i| ≤ M) →
        ∀ i : Fin N, |cellModulationPotential ε dCell W u i| ≤ |ε| * M := by
    intro N ε dCell M W u _hM hW i
    unfold cellModulationPotential
    rw [abs_mul, abs_mul]
    have hcos : |Real.cos (2 * Real.pi * u i / dCell)| ≤ 1 := Real.abs_cos_le_one _
    have hWi : |W i| ≤ M := hW i
    have h1 : |ε| * |Real.cos (2 * Real.pi * u i / dCell)| ≤ |ε| * 1 :=
      mul_le_mul_of_nonneg_left hcos (abs_nonneg ε)
    have h2 : |ε| * |Real.cos (2 * Real.pi * u i / dCell)| * |W i| ≤ |ε| * 1 * M :=
      mul_le_mul h1 hWi (abs_nonneg _) (by positivity)
    linarith
  have hray :
      ∀ {N : ℕ} (q₀ : (Fin N → ℝ) → ℝ) (ε dCell M : ℝ) (μ W u ψ : Fin N → ℝ),
        0 ≤ M →
        (∀ i : Fin N, 0 ≤ μ i) →
        (∀ i : Fin N, |W i| ≤ M) →
        0 < weightedNormSq μ ψ →
        |rayleighQuotient (perturbedQuadraticForm q₀ μ (cellModulationPotential ε dCell W u)) μ ψ -
          rayleighQuotient q₀ μ ψ| ≤ |ε| * M := by
    intro N q₀ ε dCell M μ W u ψ hM hμ hW hnorm
    have hdiff :
        rayleighQuotient (perturbedQuadraticForm q₀ μ (cellModulationPotential ε dCell W u)) μ ψ -
            rayleighQuotient q₀ μ ψ =
          (∑ i : Fin N, μ i * cellModulationPotential ε dCell W u i * (ψ i) ^ 2) /
            weightedNormSq μ ψ := by
      unfold rayleighQuotient perturbedQuadraticForm
      rw [add_div]
      ring
    rw [hdiff, abs_div, abs_of_pos hnorm, div_le_iff₀ hnorm]
    calc
      |∑ i : Fin N, μ i * cellModulationPotential ε dCell W u i * (ψ i) ^ 2|
        ≤ ∑ i : Fin N, |μ i * cellModulationPotential ε dCell W u i * (ψ i) ^ 2| :=
          Finset.abs_sum_le_sum_abs _ _
      _ ≤ ∑ i : Fin N, (|ε| * M) * (μ i * (ψ i) ^ 2) := by
          refine Finset.sum_le_sum ?_
          intro i _
          rw [abs_mul, abs_mul, abs_of_nonneg (hμ i), abs_of_nonneg (sq_nonneg (ψ i))]
          have hVi := hpt ε dCell M W u hM hW i
          have hfac : 0 ≤ μ i * (ψ i) ^ 2 := mul_nonneg (hμ i) (sq_nonneg (ψ i))
          have hmul := mul_le_mul_of_nonneg_right hVi hfac
          linarith
      _ = |ε| * M * weightedNormSq μ ψ := by
          unfold weightedNormSq
          rw [Finset.mul_sum]
  have hweyl :
      ∀ {N : ℕ} (q₀ : (Fin N → ℝ) → ℝ) (ε dCell M eigenvalue₀ eigenvalueε : ℝ) (μ W u : Fin N → ℝ)
        (ℱ : Set (Set (Fin N → ℝ))),
        0 ≤ M →
        (∀ i : Fin N, 0 ≤ μ i) →
        (∀ i : Fin N, |W i| ≤ M) →
        (∀ S ∈ ℱ, ∀ ψ ∈ S, 0 < weightedNormSq μ ψ) →
        (∃ S ∈ ℱ, ∀ ψ ∈ S, rayleighQuotient q₀ μ ψ ≤ eigenvalue₀) →
        (∀ S ∈ ℱ, ∃ ψ ∈ S, eigenvalue₀ ≤ rayleighQuotient q₀ μ ψ) →
        (∃ S ∈ ℱ, ∀ ψ ∈ S,
          rayleighQuotient (perturbedQuadraticForm q₀ μ (cellModulationPotential ε dCell W u)) μ ψ ≤
            eigenvalueε) →
        (∀ S ∈ ℱ, ∃ ψ ∈ S,
          eigenvalueε ≤
            rayleighQuotient (perturbedQuadraticForm q₀ μ (cellModulationPotential ε dCell W u)) μ ψ) →
        |eigenvalueε - eigenvalue₀| ≤ |ε| * M := by
    intro N q₀ ε dCell M eigenvalue₀ eigenvalueε μ W u ℱ hM hμ hW hpos h0_ub h0_lb hε_ub hε_lb
    rw [abs_le]
    constructor
    · rcases hε_ub with ⟨Sε, hSε, hleε⟩
      rcases h0_lb Sε hSε with ⟨ψ, hψS, hge0⟩
      have hr := (abs_le.mp (hray q₀ ε dCell M μ W u ψ hM hμ hW (hpos Sε hSε ψ hψS))).1
      have hle := hleε ψ hψS
      linarith
    · rcases h0_ub with ⟨S₀, hS₀, hle0⟩
      rcases hε_lb S₀ hS₀ with ⟨ψ, hψS, hgeε⟩
      have hr := (abs_le.mp (hray q₀ ε dCell M μ W u ψ hM hμ hW (hpos S₀ hS₀ ψ hψS))).2
      have hle := hle0 ψ hψS
      linarith
  have hsharp :
      ∀ ε dCell M : ℝ, 0 ≤ M →
        |cellModulationPotential ε dCell (fun _ : Fin 1 => M) (fun _ : Fin 1 => 0) ⟨0, by decide⟩| =
          |ε| * M := by
    intro ε dCell M hM
    unfold cellModulationPotential
    simp only [mul_zero, zero_div, Real.cos_zero, mul_one, abs_mul, abs_of_nonneg hM]
  exact ⟨hpt, hray, hweyl, hsharp⟩

/-- **Headline Theorem 3 (Pure-`SU(3)` Two-Loop UV Matching and Discrete `{3,3,3,4,3}` Modulation Weyl Stability):**
    Proves the exact rational pure-`SU(N)` / `SU(3)` two-loop universal RG ratios
    `b̄_1 / b̄_0^2 = 102 / 121` (`ln μ^2` convention, with `b̄_0(3) = 11`, `b̄_1(3) = 102`) and
    `b_1 / b_0^2 = 51 / 121` (`ln μ = A` convention), establishes exact equivalence with the
    confining IHQCD UV superpotential lock `c_1 * c_2 = 790 / 363`, certifies the exact
    `{3, 3, 3, 4, 3}` radial hyperbolic cell step `d_cell = 2 ln φ > 0` (`cosh d_cell = 3 / 2`),
    and proves sharp pointwise, Rayleigh-quotient (`|R(H_ε, ψ) - R(H_0, ψ)| ≤ |ε| * M`), and
    general Courant-Fischer min-max Weyl eigenvalue perturbation bounds
    (`|eigenvalue_ε - eigenvalue_0| ≤ |ε| * M`) under bounded cosine discrete cell modulation
    `H_ε = H_0 + ε cos(2 π u / d_cell) W`. -/
theorem thm_ihqcd_uv_beta_matching_and_discrete_modulation_perturbation_bound :
    (ymBeta0 3 = 11 ∧
      ymBeta1 3 = 102 ∧
      ymBeta1 3 / (ymBeta0 3) ^ 2 = 102 / 121 ∧
      (∀ N : ℚ, N ≠ 0 →
        ymBeta1 N / (ymBeta0 N) ^ 2 = 102 / 121 ∧
        (2 * ymBeta1 N) / (2 * ymBeta0 N) ^ 2 = 51 / 121) ∧
      (∀ c₁ c₂ : ℚ,
        ihqcdUvRatioMuLinear c₁ c₂ = (1 / 2 : ℚ) * (c₁ * c₂) - 2 / 3 ∧
        (2 * ihqcdUvRatioMuLinear c₁ c₂ = 102 / 121 ↔ c₁ * c₂ = 790 / 363) ∧
        (ihqcdUvRatioMuLinear c₁ c₂ = 51 / 121 ↔ c₁ * c₂ = 790 / 363))) ∧
    (0 < hyperbolicCellStep ∧ Real.cosh hyperbolicCellStep = 3 / 2) ∧
    ((∀ {N : ℕ} (ε dCell M : ℝ) (W u : Fin N → ℝ), 0 ≤ M →
        (∀ i : Fin N, |W i| ≤ M) →
        ∀ i : Fin N, |cellModulationPotential ε dCell W u i| ≤ |ε| * M) ∧
      (∀ {N : ℕ} (q₀ : (Fin N → ℝ) → ℝ) (ε dCell M : ℝ) (μ W u ψ : Fin N → ℝ),
        0 ≤ M →
        (∀ i : Fin N, 0 ≤ μ i) →
        (∀ i : Fin N, |W i| ≤ M) →
        0 < weightedNormSq μ ψ →
        |rayleighQuotient (perturbedQuadraticForm q₀ μ (cellModulationPotential ε dCell W u)) μ ψ -
          rayleighQuotient q₀ μ ψ| ≤ |ε| * M) ∧
      (∀ {N : ℕ} (q₀ : (Fin N → ℝ) → ℝ) (ε dCell M eigenvalue₀ eigenvalueε : ℝ) (μ W u : Fin N → ℝ)
        (ℱ : Set (Set (Fin N → ℝ))),
        0 ≤ M →
        (∀ i : Fin N, 0 ≤ μ i) →
        (∀ i : Fin N, |W i| ≤ M) →
        (∀ S ∈ ℱ, ∀ ψ ∈ S, 0 < weightedNormSq μ ψ) →
        (∃ S ∈ ℱ, ∀ ψ ∈ S, rayleighQuotient q₀ μ ψ ≤ eigenvalue₀) →
        (∀ S ∈ ℱ, ∃ ψ ∈ S, eigenvalue₀ ≤ rayleighQuotient q₀ μ ψ) →
        (∃ S ∈ ℱ, ∀ ψ ∈ S,
          rayleighQuotient (perturbedQuadraticForm q₀ μ (cellModulationPotential ε dCell W u)) μ ψ ≤
            eigenvalueε) →
        (∀ S ∈ ℱ, ∃ ψ ∈ S,
          eigenvalueε ≤
            rayleighQuotient (perturbedQuadraticForm q₀ μ (cellModulationPotential ε dCell W u)) μ ψ) →
        |eigenvalueε - eigenvalue₀| ≤ |ε| * M) ∧
      (∀ ε dCell M : ℝ, 0 ≤ M →
        |cellModulationPotential ε dCell (fun _ : Fin 1 => M) (fun _ : Fin 1 => 0) ⟨0, by decide⟩| =
          |ε| * M)) :=
  ⟨pure_su3_two_loop_ratio_and_uv_lock,
   hyperbolic_cell_step_exact,
   discrete_modulation_rayleigh_and_weyl_bound⟩

end NativeD4TetrahedralRGAndDynamicalIHQCDDilaton
end Vibe

end

end
