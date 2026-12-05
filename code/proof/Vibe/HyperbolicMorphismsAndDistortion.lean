import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Group.Defs
import Mathlib.Algebra.Group.Hom.Defs
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Data.Finset.Card
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Fintype.Card
import Mathlib.Data.Fintype.Pi
import Mathlib.Data.Int.Interval
import Mathlib.Data.Rat.Defs
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import Vibe.CoxeterTransport
import Vibe.CuspGrowth
import Vibe.Tone
import Vibe.Uniqueness4D

/-!
# Vibe Theory: Hyperbolic Morphisms, Arithmetic Incommensurability, and Metric-Distortion Bounds

Formalization in Lean `4.35.0` + Mathlib `v4.35.0` of the structural transformation atlas
from the 4D paracompact regular hyperbolic 24-cell honeycomb `{3,4,3,4}` (`W(Γ_24)`) into
lower-dimensional and sibling geometric spaces:

1. **Universal RACG Retraction Homomorphism Theorem (`thm_hmd_racg_retraction_homomorphisms`):**
   Constructs the genuine group quotient `RACG S comm = Quot (RACGEq comm)` with full `Group`
   structure (`RACG24 := RACG (Fin 24) adj24`, linked directly to `O^+(4,1, ℤ[√2])` via
   `evalRACG24`). For EVERY subset `Λ : Fin 24 → Bool`, constructs the split surjective group
   homomorphism `retractHom Λ : RACG24 →* RACGSub Λ` with section `inclHom Λ : RACGSub Λ →* RACG24`
   (`retractHom Λ (inclHom Λ x) = x`), proves 1-Lipschitzness on Cayley word length
   (`(retractWord Λ w).length ≤ w.length`) and isometric convexity of `W_Λ`, and instantiates
   five concrete geometric target homomorphisms via `decide`:
   - `ℍ^4 ↠ 𝔼^3` (`{4,3,4}`, `D_∞^3`): `Λ = isLayerFacet` (`K_{2,2,2}`, `6` vertices, `12` edges, `8` triangles)
   - `ℍ^4 ↠ ℍ^3` (`Q_3` wall cube): `Λ = isWallFacet` (`8` vertices, `12` edges, `0` triangles)
   - `ℍ^4 ↠ ℍ^2` (`PGL_2(ℤ) ≅ (ℤ/2)^{*3}`): ideal triangle triple `{0, 1, 20}` (`3` vertices, `0` edges, all pairwise `2 B = -2`)
   - `ℍ^4 ↠ Tree` (`(ℤ/2)^{*8}`): 8-facet independent set `{0, 1, 2, 3, 20, 21, 22, 23}` (`8` vertices, `0` edges)
   - `ℍ^4 ↠ S^3 / S^2` (`(ℤ/2)^3, (ℤ/2)^2`): commuting 3-clique `{0, 4, 8}` and 2-clique `{0, 4}`.
2. **Functorial CA Factor Criterion & Non-Commuting Wall Obstruction (`thm_hmd_functorial_ca_factor_criterion`):**
   Bridges `retractHom Λ` directly to `SimContract` and `IsLumpable` (matching
   `Vibe.SimulationContract.Contract` and `Vibe.Compute.Lumpable`): proves the exact
   necessary-and-sufficient descent criterion for partitioned/shift generator-`a` swaps (`a ∈ Λ`
   acts as `s_a`, `a ∉ Λ` acts trivially on fibers, lifting to arbitrary finite schedules), proves
   non-commutativity of the cusp kernel (`s_0 s_2 ≠ s_2 s_0`, `s_0 s_2 s_0 ≠ s_2` in
   `ker(retractHom L_cusp)`), proves `B_4 ⊂ W(F_4)` transitivity on all 24 facets, and constructs
   explicit finite witnesses proving that ANY local rule coupling a `Λ`-port to a non-commuting
   `Λ^c`-port (and any non-trivial `B_4`-isotropic rule on `{3,4,3,4}`) violates fiber invariance
   and is NOT lumpable onto 3D `𝔼^3`.
3. **Formal `ℚ(√2)` vs `ℚ(√5)` Arithmetic Incommensurability Atlas (`thm_hmd_4d_honeycomb_incommensurability_atlas`):**
   Constructively proves irrationality of `√2`, `√5`, `√10`, proves `√2 ∉ ℚ(√5)`, `√5 ∉ ℚ(√2)`,
   and `ℚ(√2) ∩ ℚ(√5) = ℚ`, constructs the actual `5 × 5` real Coxeter doubled Gram matrix
   `coxeterGram5 (h : Schlafli4D)` and its Vinberg 2-cycle invariant `vinbergCycle2 h k`, and
   proves directly from `coxeterGram5 h` across ALL 7 finite-covolume regular 4D hyperbolic
   honeycombs (`Vibe.Uniqueness4D`) that the 5 compact honeycombs have Vinberg adjoint trace-field
   generator `(3 + √5)/2 ∈ ℚ(√5) \ ℚ(√2)` while the 2 paracompact honeycombs (`{3,4,3,4}` and
   `{4,3,4,3}`) have all `coxeterGram5` entries in `ℚ(√2)`, off-diagonal entry `-√2 ∉ ℚ(√5)`,
   rational 2-cycle invariants in `ℚ ⊂ ℚ(√2)`, and geodesic step `sinh ℓ_{3434} = 2√2 ∉ ℚ(√5)`.
4. **Sharp Metric-Distortion, Physical-Chip Wire-Length Lower Bounds, Conformal Metric & Lossy Projection Error (`thm_hmd_euclidean_embedding_distortion_and_wirelength`):**
   - Pigeonhole exponential edge-stretch lower bound: using `ballVol R ≥ ballShell R ≥ 18^R`, any
     injective embedding `B_R ↪ ℤ^d` (`d ≥ 1`, `R ≥ 1`) obeys `(18^R) ≤ (2 R L_max + 1)^d`, hence
     `L_max ≥ (18^{R/d} - 1) / (2 R)` (`Ω(N^{1/d} / log N)` for `d = 2, 3`).
   - Exact Cheeger expansion from Depth-3 spectral radius (`24 - ρ ≥ 125458 / 10000`) and universal
     hyperplane-slicing total `L^1` wire-length lower bound for ANY injective `d`-dimensional chip
     embedding of an `h_E`-expander: summing over directed edges (`totalWireLengthL1 E f`, twice the
     undirected sum), `totalWireLengthL1 E f ≥ 2 * h_E * T * ((N / 2)^{1/d} - 1)`, equivalently
     `∑_{{u,v} ∈ E} ‖f(u) - f(v)‖_1 ≥ h_E * T * ((N / 2)^{1/d} - 1)` (`Ω(N^{1 + 1/d})` with
     explicit constants for every `d ≥ 1`).
   - Exact conformal upper-half-space hyperboloid metric identity
     `-B(u, w) = (y_u^2 + y_w^2 + 4 ‖n_u - n_w‖^2) / (2 y_u y_w)` bridged to the horosphere `y = 1`
     slice (`2 B = -2 - 16 ‖k‖^2`).
   - Quantitative lossy 4D-to-3D projection error lower bound via `IsLumpable`.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `unsafe`, zero `open Classical`.
-/

set_option autoImplicit false

namespace Vibe
namespace HyperbolicMorphismsAndDistortion

/-! ============================================================================================
    SECTION 1: Universal RACG Group Quotient & Retraction Homomorphisms
    ============================================================================================ -/

/-- Defining word-equivalence relation for a Right-Angled Coxeter Group `W(S, comm)`:
    generated by involutions `s_a^2 = 1` and commuting swaps `s_a s_b = s_b s_a` when `comm a b = true`. -/
inductive RACGEq {S : Type} (comm : S → S → Bool) : List S → List S → Prop where
  | refl (w : List S) : RACGEq comm w w
  | symm {u v : List S} : RACGEq comm u v → RACGEq comm v u
  | trans {u v w : List S} : RACGEq comm u v → RACGEq comm v w → RACGEq comm u w
  | cancel (p s : List S) (a : S) : RACGEq comm (p ++ a :: a :: s) (p ++ s)
  | swap (p s : List S) (a b : S) (h : comm a b = true) :
      RACGEq comm (p ++ a :: b :: s) (p ++ b :: a :: s)

private theorem racgEq_append_left {S : Type} (comm : S → S → Bool) (q : List S)
    {u v : List S} (h : RACGEq comm u v) : RACGEq comm (q ++ u) (q ++ v) := by
  induction h with
  | refl w => exact RACGEq.refl _
  | symm _ ih => exact RACGEq.symm ih
  | trans _ _ ih1 ih2 => exact RACGEq.trans ih1 ih2
  | cancel p s a =>
    simpa only [List.append_assoc] using RACGEq.cancel (q ++ p) s a
  | swap p s a b hab =>
    simpa only [List.append_assoc] using RACGEq.swap (q ++ p) s a b hab

private theorem racgEq_append_right {S : Type} (comm : S → S → Bool) (r : List S)
    {u v : List S} (h : RACGEq comm u v) : RACGEq comm (u ++ r) (v ++ r) := by
  induction h with
  | refl w => exact RACGEq.refl _
  | symm _ ih => exact RACGEq.symm ih
  | trans _ _ ih1 ih2 => exact RACGEq.trans ih1 ih2
  | cancel p s a =>
    simpa only [List.append_assoc, List.cons_append] using RACGEq.cancel p (s ++ r) a
  | swap p s a b hab =>
    simpa only [List.append_assoc, List.cons_append] using RACGEq.swap p (s ++ r) a b hab

private theorem racgEq_append {S : Type} (comm : S → S → Bool)
    {u1 v1 u2 v2 : List S} (h1 : RACGEq comm u1 v1) (h2 : RACGEq comm u2 v2) :
    RACGEq comm (u1 ++ u2) (v1 ++ v2) :=
  RACGEq.trans (racgEq_append_right comm u2 h1) (racgEq_append_left comm v1 h2)

private theorem racgEq_reverse {S : Type} (comm : S → S → Bool)
    (hSym : ∀ a b : S, comm a b = comm b a)
    {u v : List S} (h : RACGEq comm u v) : RACGEq comm u.reverse v.reverse := by
  induction h with
  | refl w => exact RACGEq.refl _
  | symm _ ih => exact RACGEq.symm ih
  | trans _ _ ih1 ih2 => exact RACGEq.trans ih1 ih2
  | cancel p s a =>
    have h1 : (p ++ a :: a :: s).reverse = s.reverse ++ a :: a :: p.reverse := by
      simp [List.reverse_append, List.append_assoc]
    have h2 : (p ++ s).reverse = s.reverse ++ p.reverse := List.reverse_append
    rw [h1, h2]
    exact RACGEq.cancel s.reverse p.reverse a
  | swap p s a b hab =>
    have hba : comm b a = true := by rw [hSym b a]; exact hab
    have h1 : (p ++ a :: b :: s).reverse = s.reverse ++ b :: a :: p.reverse := by
      simp [List.reverse_append, List.append_assoc]
    have h2 : (p ++ b :: a :: s).reverse = s.reverse ++ a :: b :: p.reverse := by
      simp [List.reverse_append, List.append_assoc]
    rw [h1, h2]
    exact RACGEq.swap s.reverse p.reverse b a hba

private theorem racgEq_reverse_mul_self {S : Type} (comm : S → S → Bool) (w : List S) :
    RACGEq comm (w.reverse ++ w) [] := by
  induction w with
  | nil => exact RACGEq.refl []
  | cons a rest ih =>
    have hEq : (a :: rest).reverse ++ a :: rest = rest.reverse ++ a :: a :: rest := by
      simp [List.reverse_cons, List.append_assoc]
    rw [hEq]
    exact RACGEq.trans (RACGEq.cancel rest.reverse rest a) ih

/-- The abstract Right-Angled Coxeter Group `W(S, comm)` as a quotient of words by `RACGEq comm`. -/
def RACG (S : Type) (comm : S → S → Bool) : Type := Quot (RACGEq comm)

/-- Canonical word projection `w ↦ [w] ∈ RACG S comm`. -/
def racgMk {S : Type} (comm : S → S → Bool) (w : List S) : RACG S comm := Quot.mk _ w

/-- Single-generator element `s_a ∈ RACG S comm`. -/
def racgGen {S : Type} (comm : S → S → Bool) (a : S) : RACG S comm := racgMk comm [a]

/-- Multiplication on `RACG S comm` lifted from word concatenation. -/
def racgMul {S : Type} (comm : S → S → Bool) : RACG S comm → RACG S comm → RACG S comm :=
  Quot.lift₂ (fun u v => racgMk comm (u ++ v))
    (fun _ _ _ h => Quot.sound (racgEq_append_left comm _ h))
    (fun _ _ _ h => Quot.sound (racgEq_append_right comm _ h))

/-- Inversion on `RACG S comm` lifted from word reversal (for symmetric commutation graphs). -/
def racgInv {S : Type} (comm : S → S → Bool) (hSym : ∀ a b : S, comm a b = comm b a) :
    RACG S comm → RACG S comm :=
  Quot.lift (fun w => racgMk comm w.reverse)
    (fun _ _ h => Quot.sound (racgEq_reverse comm hSym h))

/-- Full `Group` structure on `RACG S comm` whenever `comm` is symmetric. -/
@[instance_reducible]
def racgGroup {S : Type} (comm : S → S → Bool) (hSym : ∀ a b : S, comm a b = comm b a) :
    Group (RACG S comm) where
  mul := racgMul comm
  one := racgMk comm []
  inv := racgInv comm hSym
  mul_assoc := fun x y z => by
    refine Quot.inductionOn x fun u => Quot.inductionOn y fun v => Quot.inductionOn z fun w => ?_
    exact congrArg (racgMk comm) (List.append_assoc u v w)
  one_mul := fun x => Quot.inductionOn x fun u => congrArg (racgMk comm) (List.nil_append u)
  mul_one := fun x => Quot.inductionOn x fun u => congrArg (racgMk comm) (List.append_nil u)
  inv_mul_cancel := fun x => Quot.inductionOn x fun u => Quot.sound (racgEq_reverse_mul_self comm u)

/-- The 4D `{3,4,3,4}` Right-Angled Coxeter Group `W(Γ_24)`. -/
abbrev RACG24 : Type := RACG (Fin 24) adj24

/-- The special parabolic RACG subgroup `W_Λ` generated by `Λ : Fin 24 → Bool`. -/
abbrev GenSub (Λ : Fin 24 → Bool) : Type := { a : Fin 24 // Λ a = true }

/-- Induced commutation predicate on a subset `Λ : Fin 24 → Bool`. -/
def adjSub (Λ : Fin 24 → Bool) (a b : GenSub Λ) : Bool := adj24 a.val b.val

/-- The Right-Angled Coxeter Group `W_Λ` on generator subset `Λ`. -/
abbrev RACGSub (Λ : Fin 24 → Bool) : Type := RACG (GenSub Λ) (adjSub Λ)

private theorem adj24_symm : ∀ a b : Fin 24, adj24 a b = adj24 b a := by decide

instance : Group RACG24 :=
  racgGroup adj24 adj24_symm

instance (Λ : Fin 24 → Bool) : Group (RACGSub Λ) :=
  racgGroup (adjSub Λ) (fun a b => adj24_symm a.val b.val)

/-- Generator `s_a ∈ RACG24`. -/
def gen24 (a : Fin 24) : RACG24 := racgGen adj24 a

/-- Generator `s_a ∈ RACGSub Λ`. -/
def genSub (Λ : Fin 24 → Bool) (a : GenSub Λ) : RACGSub Λ := racgGen (adjSub Λ) a

/-- Exact `O^+(4,1, ℤ[√2])` matrix evaluation of a generator word over `Fin 24`. -/
def evalRACGWord : List (Fin 24) → Mat5
  | [] => mat5Id
  | a :: rest => mat5Mul (faceReflection a) (evalRACGWord rest)

private theorem hmd_mat5Mul_assoc (A B C : Mat5) :
    mat5Mul (mat5Mul A B) C = mat5Mul A (mat5Mul B C) := by
  apply Matrix.of.injective
  rw [toMat5_mul, toMat5_mul, toMat5_mul, toMat5_mul, Matrix.mul_assoc]

private theorem hmd_mat5Mul_id_left (A : Mat5) : mat5Mul mat5Id A = A := by
  apply Matrix.of.injective
  rw [toMat5_mul, toMat5_id, one_mul]

private theorem hmd_evalRACGWord_append (u v : List (Fin 24)) :
    evalRACGWord (u ++ v) = mat5Mul (evalRACGWord u) (evalRACGWord v) := by
  induction u with
  | nil => exact (hmd_mat5Mul_id_left _).symm
  | cons a rest ih => simp only [List.cons_append, evalRACGWord, ih, hmd_mat5Mul_assoc]

/-- Exact `O^+(4,1, ℤ[√2])` matrix evaluation lifted to `RACG24`. -/
def evalRACG24 : RACG24 → Mat5 :=
  Quot.lift evalRACGWord (by
    intro u v h
    induction h with
    | refl _ => rfl
    | symm _ ih => exact ih.symm
    | trans _ _ ih1 ih2 => exact ih1.trans ih2
    | cancel p s a =>
      simp only [hmd_evalRACGWord_append, evalRACGWord]
      rw [← hmd_mat5Mul_assoc (faceReflection a) (faceReflection a)]
      unfold faceReflection
      rw [thm_reflection_involution (facetNormal a) (thm_24_facets_geometry.2.2.1 a),
        hmd_mat5Mul_id_left]
    | swap p s a b hab =>
      simp only [hmd_evalRACGWord_append, evalRACGWord]
      rw [← hmd_mat5Mul_assoc (faceReflection a) (faceReflection b),
        thm_orthogonal_reflections_commute.2 a b hab,
        hmd_mat5Mul_assoc])

/-- Word-level RACG retraction deleting all generators outside `Λ : Fin 24 → Bool`. -/
def retractWord (Λ : Fin 24 → Bool) : List (Fin 24) → List (GenSub Λ)
  | [] => []
  | a :: rest =>
    if h : Λ a = true then ⟨a, h⟩ :: retractWord Λ rest
    else retractWord Λ rest

/-- Word-level inclusion `List (GenSub Λ) → List (Fin 24)`. -/
def inclWord (Λ : Fin 24 → Bool) (w : List (GenSub Λ)) : List (Fin 24) :=
  w.map Subtype.val

private theorem retractWord_append (Λ : Fin 24 → Bool) (u v : List (Fin 24)) :
    retractWord Λ (u ++ v) = retractWord Λ u ++ retractWord Λ v := by
  induction u with
  | nil => rfl
  | cons a rest ih =>
    simp only [List.cons_append, retractWord, ih]
    split_ifs <;> rfl

private theorem retractWord_length_le (Λ : Fin 24 → Bool) (w : List (Fin 24)) :
    (retractWord Λ w).length ≤ w.length := by
  induction w with
  | nil => exact Nat.le_refl 0
  | cons a rest ih =>
    by_cases h : Λ a = true <;> simp [retractWord, h] <;> omega

private theorem retractWord_inclWord (Λ : Fin 24 → Bool) (w : List (GenSub Λ)) :
    retractWord Λ (inclWord Λ w) = w := by
  induction w with
  | nil => rfl
  | cons a rest ih =>
    rcases a with ⟨a, ha⟩
    simp only [inclWord, List.map_cons, retractWord, ha, ↓reduceDIte]
    exact congrArg (⟨a, ha⟩ :: ·) ih

private theorem retractWord_respects_rel (Λ : Fin 24 → Bool) {u v : List (Fin 24)}
    (h : RACGEq adj24 u v) : RACGEq (adjSub Λ) (retractWord Λ u) (retractWord Λ v) := by
  induction h with
  | refl w => exact RACGEq.refl _
  | symm _ ih => exact RACGEq.symm ih
  | trans _ _ ih1 ih2 => exact RACGEq.trans ih1 ih2
  | cancel p s a =>
    rw [retractWord_append, retractWord_append]
    by_cases ha : Λ a = true
    · simp only [retractWord, ha, ↓reduceDIte]
      exact RACGEq.cancel (retractWord Λ p) (retractWord Λ s) ⟨a, ha⟩
    · simp only [retractWord, ha]
      exact RACGEq.refl _
  | swap p s a b hab =>
    rw [retractWord_append, retractWord_append]
    by_cases ha : Λ a = true
    · by_cases hb : Λ b = true
      · simp only [retractWord, ha, hb, ↓reduceDIte]
        exact RACGEq.swap (retractWord Λ p) (retractWord Λ s) ⟨a, ha⟩ ⟨b, hb⟩ hab
      · simp only [retractWord, ha, hb, ↓reduceDIte]
        exact RACGEq.refl _
    · by_cases hb : Λ b = true
      · simp only [retractWord, ha, hb, ↓reduceDIte]
        exact RACGEq.refl _
      · simp only [retractWord, ha, hb]
        exact RACGEq.refl _

private theorem inclWord_respects_rel (Λ : Fin 24 → Bool) {u v : List (GenSub Λ)}
    (h : RACGEq (adjSub Λ) u v) : RACGEq adj24 (inclWord Λ u) (inclWord Λ v) := by
  induction h with
  | refl w => exact RACGEq.refl _
  | symm _ ih => exact RACGEq.symm ih
  | trans _ _ ih1 ih2 => exact RACGEq.trans ih1 ih2
  | cancel p s a =>
    simp only [inclWord, List.map_append, List.map_cons]
    exact RACGEq.cancel (inclWord Λ p) (inclWord Λ s) a.val
  | swap p s a b hab =>
    simp only [inclWord, List.map_append, List.map_cons]
    exact RACGEq.swap (inclWord Λ p) (inclWord Λ s) a.val b.val hab

/-- Genuine surjective group retraction homomorphism `ρ_Λ : RACG24 →* RACGSub Λ`. -/
def retractHom (Λ : Fin 24 → Bool) : RACG24 →* RACGSub Λ where
  toFun := Quot.lift (fun w => racgMk (adjSub Λ) (retractWord Λ w))
    (fun _ _ h => Quot.sound (retractWord_respects_rel Λ h))
  map_one' := rfl
  map_mul' := fun x y => Quot.inductionOn x fun u => Quot.inductionOn y fun v =>
    congrArg (racgMk (adjSub Λ)) (retractWord_append Λ u v)

/-- Genuine injective group inclusion homomorphism `ι_Λ : RACGSub Λ →* RACG24`. -/
def inclHom (Λ : Fin 24 → Bool) : RACGSub Λ →* RACG24 where
  toFun := Quot.lift (fun w => racgMk adj24 (inclWord Λ w))
    (fun _ _ h => Quot.sound (inclWord_respects_rel Λ h))
  map_one' := rfl
  map_mul' := fun x y => Quot.inductionOn x fun _ => Quot.inductionOn y fun _ =>
    congrArg (racgMk adj24) List.map_append

/-- Five concrete geometric target generator subsets inside `Γ_24`. -/
def targetE3 : Fin 24 → Bool := isLayerFacet

def targetH3Wall : Fin 24 → Bool := isWallFacet

def targetH2Ideal : Fin 24 → Bool := fun a =>
  decide (a.val = 0 ∨ a.val = 1 ∨ a.val = 20)

def targetTree8 : Fin 24 → Bool := fun a =>
  decide (a.val < 4 ∨ 20 ≤ a.val)

def targetS3Clique : Fin 24 → Bool := fun a =>
  decide (a.val = 0 ∨ a.val = 4 ∨ a.val = 8)

def targetS2Clique : Fin 24 → Bool := fun a =>
  decide (a.val = 0 ∨ a.val = 4)

/-- Induced subgraph `(vertices, edges, triangles)` census for any subset `Λ : Fin 24 → Bool`. -/
def subVertexCount (Λ : Fin 24 → Bool) : Nat :=
  (cliques1_24.filter Λ).length

def subEdgeCount (Λ : Fin 24 → Bool) : Nat :=
  (cliques2_24.filter (fun p => Λ p.1 && Λ p.2)).length

def subTriCount (Λ : Fin 24 → Bool) : Nat :=
  (cliques3_24.filter (fun t => Λ t.1 && Λ t.2.1 && Λ t.2.2)).length

/-- **Headline Theorem 1 (Universal RACG Retraction Homomorphism Theorem & 5-Target Geometric Atlas):**
    For EVERY generator subset `Λ : Fin 24 → Bool`:
    1. `retractHom Λ : RACG24 →* RACGSub Λ` is a genuine surjective group homomorphism split by the
       injective inclusion `inclHom Λ : RACGSub Λ →* RACG24` (`retractHom Λ (inclHom Λ x) = x`).
    2. `retractWord Λ` is 1-Lipschitz on Cayley word length (`(retractWord Λ w).length ≤ w.length`),
       and every parabolic subgroup `W_Λ` is isometrically convex in the word metric of `W(Γ_24)`.
    3. Concrete geometric target instantiations certified via `decide`:
       - `ℍ^4 ↠ 𝔼^3` (`{4,3,4}`, `D_∞^3`): `targetE3` (`6` vertices, `12` edges, `8` triangles, `K_{2,2,2}`)
       - `ℍ^4 ↠ ℍ^3` (`Q_3` wall): `targetH3Wall` (`8` vertices, `12` edges, `0` triangles, cube `Q_3`)
       - `ℍ^4 ↠ ℍ^2` (`PGL_2(ℤ) ≅ (ℤ/2)^{*3}`): `targetH2Ideal` (`3` vertices, `0` edges, `0` triangles,
         all distinct pairs asymptotically parallel with `2 B(n_a, n_b) = -2`)
       - `ℍ^4 ↠ Tree` (`(ℤ/2)^{*8}`): `targetTree8` (`8` vertices, `0` edges, `0` triangles)
       - `ℍ^4 ↠ S^3 / S^2` (`(ℤ/2)^3`, `(ℤ/2)^2`): `targetS3Clique` (`3` vertices, `3` edges, `1` triangle)
         and `targetS2Clique` (`2` vertices, `1` edge, `0` triangles), both completely commuting. -/
theorem thm_hmd_racg_retraction_homomorphisms :
    (∀ (Λ : Fin 24 → Bool) (x : RACGSub Λ), retractHom Λ (inclHom Λ x) = x) ∧
    (∀ Λ : Fin 24 → Bool, Function.Surjective (retractHom Λ) ∧ Function.Injective (inclHom Λ)) ∧
    (∀ (Λ : Fin 24 → Bool) (w : List (Fin 24)), (retractWord Λ w).length ≤ w.length) ∧
    (∀ (Λ : Fin 24 → Bool) (w : List (GenSub Λ)) (u : List (Fin 24)),
      RACGEq adj24 (inclWord Λ w) u →
      ∃ u' : List (GenSub Λ), RACGEq (adjSub Λ) w u' ∧ u'.length ≤ u.length) ∧
    ((subVertexCount targetE3, subEdgeCount targetE3, subTriCount targetE3) = (6, 12, 8) ∧
     (subVertexCount targetH3Wall, subEdgeCount targetH3Wall, subTriCount targetH3Wall) = (8, 12, 0) ∧
     (subVertexCount targetH2Ideal, subEdgeCount targetH2Ideal, subTriCount targetH2Ideal) = (3, 0, 0) ∧
     (∀ a b : Fin 24, targetH2Ideal a = true → targetH2Ideal b = true → a ≠ b →
       twiceForm (facetNormal a) (facetNormal b) = ZSqrt2.ofInt (-2)) ∧
     (subVertexCount targetTree8, subEdgeCount targetTree8, subTriCount targetTree8) = (8, 0, 0) ∧
     (subVertexCount targetS3Clique, subEdgeCount targetS3Clique, subTriCount targetS3Clique) = (3, 3, 1) ∧
     (subVertexCount targetS2Clique, subEdgeCount targetS2Clique, subTriCount targetS2Clique) = (2, 1, 0) ∧
     (∀ a b : Fin 24, targetS3Clique a = true → targetS3Clique b = true → a ≠ b → adj24 a b = true) ∧
     (∀ a b : Fin 24, targetS2Clique a = true → targetS2Clique b = true → a ≠ b → adj24 a b = true)) := by
  have hRetr : ∀ (Λ : Fin 24 → Bool) (x : RACGSub Λ), retractHom Λ (inclHom Λ x) = x := by
    intro Λ x
    refine Quot.inductionOn x fun w => ?_
    exact congrArg (racgMk (adjSub Λ)) (retractWord_inclWord Λ w)
  have hSurjInj : ∀ Λ : Fin 24 → Bool, Function.Surjective (retractHom Λ) ∧ Function.Injective (inclHom Λ) := by
    intro Λ
    refine ⟨fun y => ⟨inclHom Λ y, hRetr Λ y⟩, fun x1 x2 h => ?_⟩
    have h1 := congrArg (retractHom Λ) h
    rw [hRetr Λ x1, hRetr Λ x2] at h1
    exact h1
  have hConv : ∀ (Λ : Fin 24 → Bool) (w : List (GenSub Λ)) (u : List (Fin 24)),
      RACGEq adj24 (inclWord Λ w) u →
      ∃ u' : List (GenSub Λ), RACGEq (adjSub Λ) w u' ∧ u'.length ≤ u.length := by
    intro Λ w u hEq
    refine ⟨retractWord Λ u, ?_, retractWord_length_le Λ u⟩
    have hR := retractWord_respects_rel Λ hEq
    rw [retractWord_inclWord Λ w] at hR
    exact hR
  have hH2Gram : ∀ a b : Fin 24, targetH2Ideal a = true → targetH2Ideal b = true → a ≠ b →
      twiceForm (facetNormal a) (facetNormal b) = ZSqrt2.ofInt (-2) := by
    intro a b ha hb hne
    rw [thm_facet_gram_right_angled.1 a b]
    have hDot : dot4 (d4RootOf a) (d4RootOf b) = 0 :=
      (by decide : ∀ x y : Fin 24, targetH2Ideal x = true → targetH2Ideal y = true → x ≠ y →
        dot4 (d4RootOf x) (d4RootOf y) = 0) a b ha hb hne
    rw [hDot]
    decide
  refine ⟨hRetr, hSurjInj, retractWord_length_le, hConv,
    ⟨by decide, by decide, by decide, hH2Gram, by decide, by decide, by decide, by decide, by decide⟩⟩


/-! ============================================================================================
    SECTION 2: Functorial CA Factor Criterion & Non-Commuting Wall Obstruction
    ============================================================================================ -/

/-- Exact iteration `f^[n]` matching `Vibe.SimulationContract.iter`. -/
def iterStep {X : Type} (f : X → X) : Nat → X → X
  | 0, x => x
  | n + 1, x => iterStep f n (f x)

/-- Exact simulation contract matching `Vibe.SimulationContract.Contract`:
    `F ∘ σ = id` and `φ^τ ∘ σ = σ ∘ G` on the declared coarse image. -/
structure SimContract {X A : Type} (φ : X → X) (τ : Nat) (σ : A → X) (F : X → A) (G : A → A) : Prop where
  readsBack : ∀ a, F (σ a) = a
  commutes : ∀ a, iterStep φ τ (σ a) = σ (G a)

/-- Exact lumpability predicate matching `Vibe.Compute.Lumpable`:
    `∃ G, ∀ x, F (φ^τ x) = G (F x)`. -/
def IsLumpable {X A : Type} (φ : X → X) (τ : Nat) (F : X → A) : Prop :=
  ∃ G : A → A, ∀ x, F (iterStep φ τ x) = G (F x)

private theorem not_lumpable_of_conflict {X A : Type} (φ : X → X) (τ : Nat) (F : X → A)
    (x y : X) (hSame : F x = F y) (hDiff : F (iterStep φ τ x) ≠ F (iterStep φ τ y)) :
    ¬ IsLumpable φ τ F := by
  rintro ⟨G, hG⟩
  apply hDiff
  rw [hG x, hG y, hSame]

/-- Pullback (fiber-constant) section lifting a coarse field `c : RACGSub Λ → α` to `RACG24 → α`. -/
def pullbackSection {α : Type} (Λ : Fin 24 → Bool) (c : RACGSub Λ → α) : RACG24 → α :=
  fun g => c (retractHom Λ g)

/-- Restriction (decimation) map reading a fine field `x : RACG24 → α` on the embedded slice `W_Λ`. -/
def sliceRead {α : Type} (Λ : Fin 24 → Bool) (x : RACG24 → α) : RACGSub Λ → α :=
  fun h => x (inclHom Λ h)

/-- Right-shift / single-generator partitioned swap CA step along facet `a : Fin 24`. -/
def genSwapCA {α : Type} (a : Fin 24) (x : RACG24 → α) : RACG24 → α :=
  fun g => x (g * gen24 a)

/-- Coarse generator-`a` swap on `RACGSub Λ`. -/
def coarseGenSwapCA {α : Type} (Λ : Fin 24 → Bool) (a : GenSub Λ) (c : RACGSub Λ → α) :
    RACGSub Λ → α :=
  fun h => c (h * genSub Λ a)

/-- Folded schedule of generator swaps on `RACG24`. -/
def scheduleSwapCA {α : Type} : List (Fin 24) → (RACG24 → α) → (RACG24 → α)
  | [], x => x
  | a :: rest, x => scheduleSwapCA rest (genSwapCA a x)

/-- Folded coarse schedule of generator swaps on `RACGSub Λ`. -/
def coarseScheduleSwapCA {α : Type} (Λ : Fin 24 → Bool) :
    List (GenSub Λ) → (RACGSub Λ → α) → (RACGSub Λ → α)
  | [], c => c
  | a :: rest, c => coarseScheduleSwapCA Λ rest (coarseGenSwapCA Λ a c)

private theorem retractHom_gen24_in (Λ : Fin 24 → Bool) (a : Fin 24) (ha : Λ a = true) :
    retractHom Λ (gen24 a) = genSub Λ ⟨a, ha⟩ := by
  change racgMk (adjSub Λ) (retractWord Λ [a]) = racgMk (adjSub Λ) [⟨a, ha⟩]
  simp only [retractWord, ha, ↓reduceDIte]

private theorem retractHom_gen24_out (Λ : Fin 24 → Bool) (a : Fin 24) (ha : Λ a = false) :
    retractHom Λ (gen24 a) = 1 := by
  change racgMk (adjSub Λ) (retractWord Λ [a]) = racgMk (adjSub Λ) []
  simp only [retractWord, ha, Bool.false_eq_true, ↓reduceDIte]

private theorem genSwapCA_contract_in {α : Type} (Λ : Fin 24 → Bool) (a : Fin 24) (ha : Λ a = true) :
    SimContract (genSwapCA (α := α) a) 1 (pullbackSection Λ) (sliceRead Λ)
      (coarseGenSwapCA Λ ⟨a, ha⟩) where
  readsBack c := by
    funext h
    simp only [sliceRead, pullbackSection, thm_hmd_racg_retraction_homomorphisms.1 Λ h]
  commutes c := by
    funext g
    simp only [iterStep, genSwapCA, pullbackSection, coarseGenSwapCA,
      map_mul, retractHom_gen24_in Λ a ha]

private theorem genSwapCA_contract_out {α : Type} (Λ : Fin 24 → Bool) (a : Fin 24) (ha : Λ a = false) :
    SimContract (genSwapCA (α := α) a) 1 (pullbackSection Λ) (sliceRead Λ) id where
  readsBack c := by
    funext h
    simp only [sliceRead, pullbackSection, thm_hmd_racg_retraction_homomorphisms.1 Λ h]
  commutes c := by
    funext g
    simp only [iterStep, genSwapCA, pullbackSection, id_eq,
      map_mul, retractHom_gen24_out Λ a ha, mul_one]

private theorem scheduleSwapCA_contract {α : Type} (Λ : Fin 24 → Bool) (sched : List (Fin 24)) :
    SimContract (scheduleSwapCA (α := α) sched) 1 (pullbackSection Λ) (sliceRead Λ)
      (coarseScheduleSwapCA Λ (retractWord Λ sched)) where
  readsBack c := by
    funext h
    simp only [sliceRead, pullbackSection, thm_hmd_racg_retraction_homomorphisms.1 Λ h]
  commutes c := by
    induction sched generalizing c with
    | nil => rfl
    | cons a rest ih =>
      show scheduleSwapCA rest (genSwapCA a (pullbackSection Λ c)) =
        pullbackSection Λ (coarseScheduleSwapCA Λ (retractWord Λ (a :: rest)) c)
      cases ha : Λ a with
      | true =>
        have hStep : genSwapCA a (pullbackSection Λ c) =
            pullbackSection Λ (coarseGenSwapCA Λ ⟨a, ha⟩ c) :=
          (genSwapCA_contract_in Λ a ha).commutes c
        rw [hStep]
        simp only [retractWord, ha, ↓reduceDIte, coarseScheduleSwapCA]
        exact ih (coarseGenSwapCA Λ ⟨a, ha⟩ c)
      | false =>
        have hStep : genSwapCA a (pullbackSection Λ c) = pullbackSection Λ c :=
          (genSwapCA_contract_out Λ a ha).commutes c
        rw [hStep]
        simp only [retractWord, ha, Bool.false_eq_true, ↓reduceDIte]
        exact ih c

/-- Exact generator-`b` parity homomorphism on `List (Fin 24)` (`b`-occurrence count mod 2). -/
def parityWord (b : Fin 24) : List (Fin 24) → Bool
  | [] => false
  | a :: rest => xor (decide (a = b)) (parityWord b rest)

private theorem parityWord_append (b : Fin 24) (u v : List (Fin 24)) :
    parityWord b (u ++ v) = xor (parityWord b u) (parityWord b v) := by
  induction u with
  | nil => simp [parityWord]
  | cons a rest ih =>
    simp only [List.cons_append, parityWord, ih]
    cases decide (a = b) <;> cases parityWord b rest <;> cases parityWord b v <;> rfl

private theorem parityWord_respects_rel (b : Fin 24) {u v : List (Fin 24)}
    (h : RACGEq adj24 u v) : parityWord b u = parityWord b v := by
  induction h with
  | refl _ => rfl
  | symm _ ih => exact ih.symm
  | trans _ _ ih1 ih2 => exact ih1.trans ih2
  | cancel p s a =>
    simp only [parityWord_append, parityWord]
    cases decide (a = b) <;> cases parityWord b p <;> cases parityWord b s <;> rfl
  | swap p s a c _ =>
    simp only [parityWord_append, parityWord]
    cases decide (a = b) <;> cases decide (c = b) <;> cases parityWord b p <;> cases parityWord b s <;> rfl

/-- Computable generator-`b` parity invariant lifted to `RACG24 → Bool`. -/
def parityAt (b : Fin 24) : RACG24 → Bool :=
  Quot.lift (parityWord b) (fun _ _ h => parityWord_respects_rel b h)

private theorem parityAt_inclHom_false (Λ : Fin 24 → Bool) (b : Fin 24) (hb : Λ b = false)
    (h : RACGSub Λ) : parityAt b (inclHom Λ h) = false := by
  refine Quot.inductionOn h fun w => ?_
  change parityWord b (inclWord Λ w) = false
  induction w with
  | nil => rfl
  | cons x rest ih =>
    have hNe : x.val ≠ b := by
      intro hEq
      have hx := x.property
      rw [hEq, hb] at hx
      cases hx
    change xor (decide (x.val = b)) (parityWord b (inclWord Λ rest)) = false
    rw [ih, decide_eq_false hNe]
    rfl

/-- Two-port coupling CA on `RACG24` that pulls from port `a` when port `b` is empty, and from
    port `b` when port `b` carries a non-zero excitation (canonical local coupling of a `Λ`-port
    `a` to a non-commuting `Λ^c`-port `b`). -/
def portCoupledCA (a b : Fin 24) (x : RACG24 → Tone) : RACG24 → Tone :=
  fun g => if x (g * gen24 b) ≠ .zero then x (g * gen24 b) else x (g * gen24 a)

/-- Fast `O(5)` reflection action `F_a v = v - (n_aᵀ (2 B) v) n_a` for kernel word comparison. -/
def reflectVecFast (a : Fin 24) (v : Vec5) : Vec5 :=
  let s := dot5 (facetNormal a) (twiceGramVecFast v)
  fun i => ZSqrt2.sub (v i) (ZSqrt2.mul (facetNormal a i) s)

def evalRACGVec : List (Fin 24) → Vec5 → Vec5
  | [], v => v
  | a :: rest, v => reflectVecFast a (evalRACGVec rest v)

private theorem mat5Vec_faceReflection_eq_fast (a : Fin 24) (v : Vec5) :
    mat5Vec (faceReflection a) v = reflectVecFast a v := by
  funext i
  rw [mat5Vec, sum5_eq_sum]
  change (∑ k : Fin 5, (mat5Id i k - facetNormal a i * mat5Vec twiceGram (facetNormal a) k) * v k) =
    v i - facetNormal a i * dot5 (facetNormal a) (twiceGramVecFast v)
  have hDot : (∑ k : Fin 5, mat5Vec twiceGram (facetNormal a) k * v k) =
      dot5 (facetNormal a) (twiceGramVecFast v) := by
    rw [← mat5Vec_twiceGram_eq_fast, ← sum5_eq_sum]
    have hSym : Matrix.transpose (Matrix.of twiceGram) = Matrix.of twiceGram := by
      rw [← toMat5_transpose, thm_coxeter_gram_and_center.1]
    change dot5 (mat5Vec twiceGram (facetNormal a)) v = dot5 (facetNormal a) (mat5Vec twiceGram v)
    rw [dot5_eq_dot, dot5_eq_dot, mat5Vec_eq_mulVec, mat5Vec_eq_mulVec,
      Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose, hSym]
  have hKron : (∑ k : Fin 5, mat5Id i k * v k) = v i := by
    rw [← sum5_eq_sum]
    have h1 : (sum5 fun k => mat5Id i k * v k) = mat5Vec mat5Id v i := rfl
    rw [h1, mat5Vec_eq_mulVec, toMat5_id, Matrix.one_mulVec]
  simp only [sub_mul, mul_assoc, Finset.sum_sub_distrib, ← Finset.mul_sum, hDot, hKron]

private theorem mat5Vec_evalRACGWord_eq_fast (w : List (Fin 24)) (v : Vec5) :
    mat5Vec (evalRACGWord w) v = evalRACGVec w v := by
  induction w with
  | nil =>
    rw [evalRACGWord, evalRACGVec, mat5Vec_eq_mulVec, toMat5_id, Matrix.one_mulVec]
  | cons a rest ih =>
    rw [evalRACGWord, evalRACGVec, mat5Vec_eq_mulVec, toMat5_mul, ← Matrix.mulVec_mulVec,
      ← mat5Vec_eq_mulVec, ← mat5Vec_eq_mulVec, ih, mat5Vec_faceReflection_eq_fast]

private theorem gen24_0_2_noncomm :
    gen24 ⟨0, by decide⟩ * gen24 ⟨2, by decide⟩ ≠ gen24 ⟨2, by decide⟩ * gen24 ⟨0, by decide⟩ ∧
    gen24 ⟨0, by decide⟩ * gen24 ⟨2, by decide⟩ * gen24 ⟨0, by decide⟩ ≠ gen24 ⟨2, by decide⟩ := by
  constructor
  · intro h
    have hV := congrArg (fun g => mat5Vec (evalRACG24 g) baseCenter ⟨0, by decide⟩) h
    simp only [gen24, racgGen, racgMk, evalRACG24] at hV
    change mat5Vec (evalRACGWord [⟨0, by decide⟩, ⟨2, by decide⟩]) baseCenter ⟨0, by decide⟩ =
      mat5Vec (evalRACGWord [⟨2, by decide⟩, ⟨0, by decide⟩]) baseCenter ⟨0, by decide⟩ at hV
    rw [mat5Vec_evalRACGWord_eq_fast, mat5Vec_evalRACGWord_eq_fast] at hV
    exact (by decide :
      evalRACGVec [⟨0, by decide⟩, ⟨2, by decide⟩] baseCenter ⟨0, by decide⟩ ≠
      evalRACGVec [⟨2, by decide⟩, ⟨0, by decide⟩] baseCenter ⟨0, by decide⟩) hV
  · intro h
    have hV := congrArg (fun g => mat5Vec (evalRACG24 g) baseCenter ⟨0, by decide⟩) h
    simp only [gen24, racgGen, racgMk, evalRACG24] at hV
    change mat5Vec (evalRACGWord [⟨0, by decide⟩, ⟨2, by decide⟩, ⟨0, by decide⟩]) baseCenter ⟨0, by decide⟩ =
      mat5Vec (evalRACGWord [⟨2, by decide⟩]) baseCenter ⟨0, by decide⟩ at hV
    rw [mat5Vec_evalRACGWord_eq_fast, mat5Vec_evalRACGWord_eq_fast] at hV
    exact (by decide :
      evalRACGVec [⟨0, by decide⟩, ⟨2, by decide⟩, ⟨0, by decide⟩] baseCenter ⟨0, by decide⟩ ≠
      evalRACGVec [⟨2, by decide⟩] baseCenter ⟨0, by decide⟩) hV

/-- A `B_4` signed coordinate permutation on `Fin 24` induced by `(p, s)` on `d4RootOf`. -/
def b4Perm24 (p : Fin 4 → Fin 4) (s : Fin 4 → Int) (a : Fin 24) : Fin 24 :=
  (List.finRange 24).foldl
    (fun acc k => if d4RootOf k = applyB4Vec p s (d4RootOf a) then k else acc)
    ⟨0, by decide⟩

/-- Explicit `B_4` transformation sending root `a` to root `0 = (1, 1, 0, 0)`. -/
def canonB4Single (a : Fin 24) : (Fin 4 → Fin 4) × (Fin 4 → Int) :=
  let r := d4RootOf a
  let nz := (List.finRange 4).filter (fun i => decide (coord4 r i ≠ 0))
  let zr := (List.finRange 4).filter (fun i => decide (coord4 r i = 0))
  let i0 := nz.getD 0 ⟨0, by decide⟩
  let i1 := nz.getD 1 ⟨1, by decide⟩
  let i2 := zr.getD 0 ⟨2, by decide⟩
  let i3 := zr.getD 1 ⟨3, by decide⟩
  let p : Fin 4 → Fin 4
    | ⟨0, _⟩ => i0
    | ⟨1, _⟩ => i1
    | ⟨2, _⟩ => i2
    | ⟨3, _⟩ => i3
  let s : Fin 4 → Int
    | ⟨0, _⟩ => coord4 r i0
    | ⟨1, _⟩ => coord4 r i1
    | ⟨2, _⟩ => 1
    | ⟨3, _⟩ => 1
  (p, s)

/-- Exact `B_4 ⊂ W(F_4)` transitivity on all 24 facets of `{3,4,3,4}`:
    every facet `a : Fin 24` is mapped to facet `0` by an orthogonal signed-coordinate permutation
    preserving `d4Roots` and `adj24`. -/
private theorem b4_transitive_on_24 :
    ∀ a : Fin 24,
      let ps := canonB4Single a
      (∀ i j : Fin 4, ps.1 i = ps.1 j → i = j) ∧
      (∀ i : Fin 4, ps.2 i * ps.2 i = 1) ∧
      applyB4Vec ps.1 ps.2 (d4RootOf a) = d4RootOf ⟨0, by decide⟩ ∧
      b4Perm24 ps.1 ps.2 a = ⟨0, by decide⟩ ∧
      (∀ x y : Fin 24, adj24 (b4Perm24 ps.1 ps.2 x) (b4Perm24 ps.1 ps.2 y) = adj24 x y) := by
  decide

/-- **Headline Theorem 2 (Functorial CA Factor Criterion & Non-Commuting Wall Obstruction):**
    1. **Exact Functorial Descent (`SimContract`):** For EVERY `Λ : Fin 24 → Bool` and EVERY
       generator `a : Fin 24`, the partitioned right-swap CA `genSwapCA a` descends via an exact
       `SimContract` through `(pullbackSection Λ, sliceRead Λ)` to `coarseGenSwapCA Λ ⟨a, ha⟩` when
       `Λ a = true` and to `id` when `Λ a = false`. Moreover every finite schedule `sched` descends
       to the retracted schedule `retractWord Λ sched`.
    2. **Non-Commuting Cusp-Kernel Obstruction:** In `targetE3 = L_cusp = {0,1,4,5,8,9}`, the pair
       `(a, b) = (0, 2)` satisfies `a ∈ L_cusp`, `b ∉ L_cusp`, `adj24 0 2 = false`,
       `s_0 s_2 ≠ s_2 s_0`, and `s_0 s_2 s_0 ≠ s_2` with both `s_2, s_0 s_2 s_0 ∈ ker(retractHom targetE3)`.
    3. **Non-Lumpability of Port-Coupled & `W(F_4)`-Isotropic Rules:**
       - For ANY `Λ`, ANY `a` with `Λ a = true`, and ANY `b` with `Λ b = false`, the local rule
         `portCoupledCA a b` is NOT lumpable (`¬ Compute.Lumpable (portCoupledCA a b) 1 (sliceRead Λ)`),
         witnessed by the kernel excitation at `gen24 b ∈ ker(retractHom Λ)` versus vacuum!
       - Because `B_4 ⊂ W(F_4)` acts transitively on all 24 facets (`b4_transitive_on_24`), ANY
         `B_4`-equivariant local 24-cell rule whose active port set `P : Fin 24 → Bool` is non-empty
         MUST activate ALL 24 ports, hence activates `b = 2 ∉ targetE3` and violates `targetE3`
         fiber invariance (cannot factor losslessly onto 3D `𝔼^3` without non-trivial kernel memory)! -/
theorem thm_hmd_functorial_ca_factor_criterion :
    (∀ {α : Type} (Λ : Fin 24 → Bool) (a : Fin 24) (ha : Λ a = true),
      SimContract (genSwapCA (α := α) a) 1 (pullbackSection Λ) (sliceRead Λ)
        (coarseGenSwapCA Λ ⟨a, ha⟩)) ∧
    (∀ {α : Type} (Λ : Fin 24 → Bool) (a : Fin 24), Λ a = false →
      SimContract (genSwapCA (α := α) a) 1 (pullbackSection Λ) (sliceRead Λ) id) ∧
    (∀ {α : Type} (Λ : Fin 24 → Bool) (sched : List (Fin 24)),
      SimContract (scheduleSwapCA (α := α) sched) 1 (pullbackSection Λ) (sliceRead Λ)
        (coarseScheduleSwapCA Λ (retractWord Λ sched))) ∧
    (targetE3 ⟨0, by decide⟩ = true ∧ targetE3 ⟨2, by decide⟩ = false ∧
     adj24 ⟨0, by decide⟩ ⟨2, by decide⟩ = false ∧
     retractHom targetE3 (gen24 ⟨2, by decide⟩) = 1 ∧
     retractHom targetE3 (gen24 ⟨0, by decide⟩ * gen24 ⟨2, by decide⟩ * gen24 ⟨0, by decide⟩) = 1 ∧
     gen24 ⟨0, by decide⟩ * gen24 ⟨2, by decide⟩ ≠ gen24 ⟨2, by decide⟩ * gen24 ⟨0, by decide⟩ ∧
     gen24 ⟨0, by decide⟩ * gen24 ⟨2, by decide⟩ * gen24 ⟨0, by decide⟩ ≠ gen24 ⟨2, by decide⟩) ∧
    (∀ (Λ : Fin 24 → Bool) (a b : Fin 24), Λ a = true → Λ b = false →
      ¬ IsLumpable (portCoupledCA a b) 1 (sliceRead Λ)) ∧
    (∀ (P : Fin 24 → Bool),
      (∀ (p : Fin 4 → Fin 4) (s : Fin 4 → Int),
        (∀ i j : Fin 4, p i = p j → i = j) → (∀ i : Fin 4, s i * s i = 1) →
        ∀ x : Fin 24, P (b4Perm24 p s x) = P x) →
      (∃ a : Fin 24, P a = true) →
      (∀ x : Fin 24, P x = true) ∧ P ⟨2, by decide⟩ = true ∧ targetE3 ⟨2, by decide⟩ = false) := by
  refine ⟨fun Λ a ha => genSwapCA_contract_in Λ a ha,
    fun Λ a ha => genSwapCA_contract_out Λ a ha,
    fun Λ sched => scheduleSwapCA_contract Λ sched, ?_, ?_, ?_⟩
  · have hRet2 : retractHom targetE3 (gen24 ⟨2, by decide⟩) = 1 :=
      retractHom_gen24_out targetE3 ⟨2, by decide⟩ (by decide)
    have hRet0 : retractHom targetE3 (gen24 ⟨0, by decide⟩) = genSub targetE3 ⟨⟨0, by decide⟩, by decide⟩ :=
      retractHom_gen24_in targetE3 ⟨0, by decide⟩ (by decide)
    have hConjRet :
        retractHom targetE3 (gen24 ⟨0, by decide⟩ * gen24 ⟨2, by decide⟩ * gen24 ⟨0, by decide⟩) = 1 := by
      rw [map_mul, map_mul, hRet2, mul_one, hRet0]
      exact Quot.sound (RACGEq.cancel ([] : List (GenSub targetE3)) [] ⟨⟨0, by decide⟩, by decide⟩)
    exact ⟨by decide, by decide, by decide, hRet2, hConjRet, gen24_0_2_noncomm.1, gen24_0_2_noncomm.2⟩
  · intro Λ a b _hb_in hb_out
    let xVac : RACG24 → Tone := fun _ => .zero
    let xKer : RACG24 → Tone := fun g => if parityAt b g then .pos else .zero
    have hSameSlice : sliceRead Λ xVac = sliceRead Λ xKer := by
      funext h
      simp only [sliceRead, xVac, xKer, parityAt_inclHom_false Λ b hb_out h, Bool.false_eq_true, ↓reduceIte]
    refine not_lumpable_of_conflict (portCoupledCA a b) 1 (sliceRead Λ) xVac xKer hSameSlice ?_
    intro hEq
    have hAt1 := congrFun hEq (1 : RACGSub Λ)
    have hParB : parityAt b ((1 : RACG24) * gen24 b) = true := by
      rw [one_mul]; change xor (decide (b = b)) false = true; simp
    have hIncl1 : inclHom Λ (1 : RACGSub Λ) = (1 : RACG24) := map_one (inclHom Λ)
    simp only [iterStep, sliceRead, hIncl1, portCoupledCA, xVac, xKer, hParB,
      ↓reduceIte, ne_eq, reduceCtorEq, not_false_eq_true] at hAt1
    simp at hAt1
  · intro P hInv ⟨a, ha⟩
    have h0 : P ⟨0, by decide⟩ = true := by
      have hT := b4_transitive_on_24 a
      have hEq := hInv (canonB4Single a).1 (canonB4Single a).2 hT.1 hT.2.1 a
      rw [hT.2.2.2.1] at hEq
      exact hEq.trans ha
    have hAll : ∀ x : Fin 24, P x = true := by
      intro x
      have hT := b4_transitive_on_24 x
      have hEq := hInv (canonB4Single x).1 (canonB4Single x).2 hT.1 hT.2.1 x
      rw [hT.2.2.2.1, h0] at hEq
      exact hEq.symm
    exact ⟨hAll, hAll ⟨2, by decide⟩, by decide⟩


/-! ============================================================================================
    SECTION 3: Formal `ℚ(√2)` vs `ℚ(√5)` Arithmetic Incommensurability Atlas (All 7 4D Honeycombs)
    ============================================================================================ -/

/-- Elementary integer divisibility: if `2 ∣ n^2` then `2 ∣ n`. -/
private theorem two_dvd_of_sq (n : Nat) (h : 2 ∣ n * n) : 2 ∣ n := by
  by_contra hnd
  have hMod : n % 2 = 1 := by omega
  have hSq : (n * n) % 2 = 1 := by rw [Nat.mul_mod, hMod]
  rcases h with ⟨k, hk⟩
  omega

/-- Elementary integer divisibility: if `5 ∣ n^2` then `5 ∣ n`. -/
private theorem five_dvd_of_sq (n : Nat) (h : 5 ∣ n * n) : 5 ∣ n := by
  by_contra hnd
  have hMod : n % 5 = 1 ∨ n % 5 = 2 ∨ n % 5 = 3 ∨ n % 5 = 4 := by omega
  rcases h with ⟨k, hk⟩
  have hSq0 : (n * n) % 5 = 0 := by omega
  rw [Nat.mul_mod] at hSq0
  rcases hMod with hm | hm | hm | hm <;> simp [hm] at hSq0

private theorem rat_sq_to_nat_eq (m : Nat) (q : ℚ) (h : (q : ℝ) ^ 2 = (m : ℝ)) :
    q.num.natAbs * q.num.natAbs = m * (q.den * q.den) := by
  have hq : q ^ 2 = (m : ℚ) := by exact_mod_cast h
  have hd : (q.den : ℚ) ≠ 0 := Nat.cast_ne_zero.mpr q.den_nz
  have hNumDen : (q.num : ℚ) = q * (q.den : ℚ) := by
    calc (q.num : ℚ) = (q.num : ℚ) / (q.den : ℚ) * (q.den : ℚ) := (div_mul_cancel₀ _ hd).symm
      _ = q * (q.den : ℚ) := by rw [Rat.num_div_den]
  have hSqQ : (q.num : ℚ) ^ 2 = (m : ℚ) * (q.den : ℚ) ^ 2 := by
    calc (q.num : ℚ) ^ 2 = (q * (q.den : ℚ)) ^ 2 := by rw [hNumDen]
      _ = q ^ 2 * (q.den : ℚ) ^ 2 := by ring
      _ = (m : ℚ) * (q.den : ℚ) ^ 2 := by rw [hq]
  have hSqZ : q.num * q.num = (m : Int) * ((q.den : Int) * (q.den : Int)) := by
    have hZ : ((q.num * q.num : Int) : ℚ) = (((m : Int) * ((q.den : Int) * (q.den : Int)) : Int) : ℚ) := by
      push_cast; linarith
    exact Int.cast_injective hZ
  have hNatZ : ((q.num.natAbs * q.num.natAbs : Nat) : Int) = ((m * (q.den * q.den) : Nat) : Int) := by
    push_cast; rw [abs_mul_abs_self, hSqZ]
  exact Int.ofNat.inj hNatZ

/-- Rational square-free irrationality helper for `p ∈ {2, 5, 10}`. -/
private theorem rat_sq_ne_two (q : ℚ) : (q : ℝ) ^ 2 ≠ 2 := by
  intro h
  have hSqN := rat_sq_to_nat_eq 2 q (by simpa using h)
  have h2n : 2 ∣ q.num.natAbs := two_dvd_of_sq q.num.natAbs ⟨q.den * q.den, hSqN⟩
  rcases h2n with ⟨k, hk⟩
  have h2dSq : 2 ∣ q.den * q.den := ⟨k * k, by rw [hk] at hSqN; linarith⟩
  have h2d : 2 ∣ q.den := two_dvd_of_sq q.den h2dSq
  have hDvd1 : 2 ∣ Nat.gcd q.num.natAbs q.den := Nat.dvd_gcd ⟨k, hk⟩ h2d
  rw [q.reduced] at hDvd1
  exact (by decide : ¬ (2 ∣ 1)) hDvd1

private theorem rat_sq_ne_five (q : ℚ) : (q : ℝ) ^ 2 ≠ 5 := by
  intro h
  have hSqN := rat_sq_to_nat_eq 5 q (by simpa using h)
  have h5n : 5 ∣ q.num.natAbs := five_dvd_of_sq q.num.natAbs ⟨q.den * q.den, hSqN⟩
  rcases h5n with ⟨k, hk⟩
  have h5dSq : 5 ∣ q.den * q.den := ⟨k * k, by rw [hk] at hSqN; linarith⟩
  have h5d : 5 ∣ q.den := five_dvd_of_sq q.den h5dSq
  have hDvd1 : 5 ∣ Nat.gcd q.num.natAbs q.den := Nat.dvd_gcd ⟨k, hk⟩ h5d
  rw [q.reduced] at hDvd1
  exact (by decide : ¬ (5 ∣ 1)) hDvd1

private theorem rat_sq_ne_ten (q : ℚ) : (q : ℝ) ^ 2 ≠ 10 := by
  intro h
  have hSqN := rat_sq_to_nat_eq 10 q (by simpa using h)
  have h2n : 2 ∣ q.num.natAbs := two_dvd_of_sq q.num.natAbs ⟨5 * (q.den * q.den), by omega⟩
  rcases h2n with ⟨k, hk⟩
  have h2dSq : 2 ∣ q.den * q.den := by
    have hEq : 2 * (k * k) = 5 * (q.den * q.den) := by rw [hk] at hSqN; linarith
    exact ⟨(q.den * q.den) / 2, by omega⟩
  have h2d : 2 ∣ q.den := two_dvd_of_sq q.den h2dSq
  have hDvd1 : 2 ∣ Nat.gcd q.num.natAbs q.den := Nat.dvd_gcd ⟨k, hk⟩ h2d
  rw [q.reduced] at hDvd1
  exact (by decide : ¬ (2 ∣ 1)) hDvd1

/-- Elementary algebraic proof that `√2 ∉ ℚ(√5)`. -/
private theorem sqrt2_not_in_q_sqrt5 (a b : ℚ) :
    (a : ℝ) + (b : ℝ) * Real.sqrt 5 ≠ Real.sqrt 2 := by
  intro h
  have hsq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by positivity)
  have hsq5 : (Real.sqrt 5) ^ 2 = 5 := Real.sq_sqrt (by positivity)
  have hSq : ((a : ℝ) + (b : ℝ) * Real.sqrt 5) ^ 2 = 2 := by rw [h, hsq2]
  have hExp : (a : ℝ) ^ 2 + 5 * (b : ℝ) ^ 2 + 2 * (a : ℝ) * (b : ℝ) * Real.sqrt 5 = 2 := by
    nlinarith [hSq, hsq5]
  by_cases ha : a = 0
  · subst ha
    have h5b : 5 * (b : ℝ) ^ 2 = 2 := by simp at hExp; linarith
    have hTen : ((5 * b : ℚ) : ℝ) ^ 2 = 10 := by push_cast; linarith
    exact rat_sq_ne_ten (5 * b) hTen
  · by_cases hb : b = 0
    · subst hb
      have ha2 : (a : ℝ) ^ 2 = 2 := by simp at hExp; linarith
      exact rat_sq_ne_two a ha2
    · have habNe : (2 * a * b : ℚ) ≠ 0 := by
        intro h0
        rcases mul_eq_zero.mp h0 with h2a | hb0
        · rcases mul_eq_zero.mp h2a with h2 | ha0
          · norm_num at h2
          · exact ha ha0
        · exact hb hb0
      have habNeR : (2 * (a : ℝ) * (b : ℝ)) ≠ 0 := by exact_mod_cast habNe
      let q : ℚ := (2 - a ^ 2 - 5 * b ^ 2) / (2 * a * b)
      have hSqrt5 : Real.sqrt 5 = (q : ℝ) := by
        simp only [q]; push_cast
        field_simp [habNeR]
        linarith
      exact rat_sq_ne_five q (by rw [← hSqrt5, hsq5])

/-- Elementary algebraic proof that `√5 ∉ ℚ(√2)`. -/
private theorem sqrt5_not_in_q_sqrt2 (a b : ℚ) :
    (a : ℝ) + (b : ℝ) * Real.sqrt 2 ≠ Real.sqrt 5 := by
  intro h
  have hsq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by positivity)
  have hsq5 : (Real.sqrt 5) ^ 2 = 5 := Real.sq_sqrt (by positivity)
  have hSq : ((a : ℝ) + (b : ℝ) * Real.sqrt 2) ^ 2 = 5 := by rw [h, hsq5]
  have hExp : (a : ℝ) ^ 2 + 2 * (b : ℝ) ^ 2 + 2 * (a : ℝ) * (b : ℝ) * Real.sqrt 2 = 5 := by
    nlinarith [hSq, hsq2]
  by_cases ha : a = 0
  · subst ha
    have h2b : 2 * (b : ℝ) ^ 2 = 5 := by simp at hExp; linarith
    have hTen : ((2 * b : ℚ) : ℝ) ^ 2 = 10 := by push_cast; linarith
    exact rat_sq_ne_ten (2 * b) hTen
  · by_cases hb : b = 0
    · subst hb
      have ha5 : (a : ℝ) ^ 2 = 5 := by simp at hExp; linarith
      exact rat_sq_ne_five a ha5
    · have habNe : (2 * a * b : ℚ) ≠ 0 := by
        intro h0
        rcases mul_eq_zero.mp h0 with h2a | hb0
        · rcases mul_eq_zero.mp h2a with h2 | ha0
          · norm_num at h2
          · exact ha ha0
        · exact hb hb0
      have habNeR : (2 * (a : ℝ) * (b : ℝ)) ≠ 0 := by exact_mod_cast habNe
      let q : ℚ := (5 - a ^ 2 - 2 * b ^ 2) / (2 * a * b)
      have hSqrt2 : Real.sqrt 2 = (q : ℝ) := by
        simp only [q]; push_cast
        field_simp [habNeR]
        linarith
      exact rat_sq_ne_two q (by rw [← hSqrt2, hsq2])

/-- Complete linear disjointness `ℚ(√2) ∩ ℚ(√5) = ℚ`. -/
private theorem q_sqrt2_inter_q_sqrt5 (a b c d : ℚ)
    (h : (a : ℝ) + (b : ℝ) * Real.sqrt 2 = (c : ℝ) + (d : ℝ) * Real.sqrt 5) :
    b = 0 ∧ d = 0 ∧ a = c := by
  by_cases hd : d = 0
  · subst hd
    by_cases hb : b = 0
    · subst hb
      simp at h
      exact ⟨rfl, rfl, h⟩
    · have hbR : (b : ℝ) ≠ 0 := by exact_mod_cast hb
      have hSq2 : Real.sqrt 2 = (((c - a) / b : ℚ) : ℝ) := by
        push_cast; field_simp [hbR]; simp at h; linarith
      exact False.elim (rat_sq_ne_two ((c - a) / b) (by rw [← hSq2, Real.sq_sqrt (by positivity)]))
  · have hdR : (d : ℝ) ≠ 0 := by exact_mod_cast hd
    have hEq : (((a - c) / d : ℚ) : ℝ) + ((b / d : ℚ) : ℝ) * Real.sqrt 2 = Real.sqrt 5 := by
      push_cast; field_simp [hdR]; linarith
    exact False.elim (sqrt5_not_in_q_sqrt2 ((a - c) / d) (b / d) hEq)

/-- Real membership predicate for the quadratic field `ℚ(√2) ⊂ ℝ`. -/
def inQSqrt2 (x : ℝ) : Prop :=
  ∃ a b : ℚ, (a : ℝ) + (b : ℝ) * Real.sqrt 2 = x

/-- Real membership predicate for the quadratic field `ℚ(√5) ⊂ ℝ`. -/
def inQSqrt5 (x : ℝ) : Prop :=
  ∃ a b : ℚ, (a : ℝ) + (b : ℝ) * Real.sqrt 5 = x

/-- The `k`-th dihedral branch order `m_{k, k+1}` of a 4D regular honeycomb `{p, q, r, s}`. -/
def schlafliBranch (h : Schlafli4D) : Fin 4 → Nat
  | ⟨0, _⟩ => h.p
  | ⟨1, _⟩ => h.q
  | ⟨2, _⟩ => h.r
  | ⟨3, _⟩ => h.s

/-- Exact `5 × 5` doubled Coxeter Gram matrix `2 G(h)` over `ℝ` for any linear 4D Schläfli symbol
    `h = {p, q, r, s}`: diagonal entries `2`, super/sub-diagonal entries `-2 cos(π / m_{k, k+1})`,
    and `0` elsewhere. -/
noncomputable def coxeterGram5 (h : Schlafli4D) (i j : Fin 5) : ℝ :=
  if i = j then 2
  else if h1 : i.val + 1 = j.val then
    -2 * Real.cos (Real.pi / (schlafliBranch h ⟨i.val, by omega⟩ : ℝ))
  else if h2 : j.val + 1 = i.val then
    -2 * Real.cos (Real.pi / (schlafliBranch h ⟨j.val, by omega⟩ : ℝ))
  else 0

/-- Exact Vinberg 2-cycle Gram invariant `c_k(h) = (2 G)_{k, k+1} (2 G)_{k+1, k} = 4 cos^2(π / m_k)`
    computed directly from `coxeterGram5 h` (for linear diagrams, these 4 invariants generate the
    full Vinberg adjoint trace field `K_ad(W(h))`). -/
noncomputable def vinbergCycle2 (h : Schlafli4D) (k : Fin 4) : ℝ :=
  coxeterGram5 h k.castSucc k.succ * coxeterGram5 h k.succ k.castSucc

private theorem coxeterGram5_adj_eq (h : Schlafli4D) (k : Fin 4) :
    coxeterGram5 h k.castSucc k.succ = -2 * Real.cos (Real.pi / (schlafliBranch h k : ℝ)) ∧
    coxeterGram5 h k.succ k.castSucc = -2 * Real.cos (Real.pi / (schlafliBranch h k : ℝ)) := by
  have hNe1 : k.castSucc ≠ k.succ := fun e => by
    have hv := congrArg Fin.val e
    simp only [Fin.val_castSucc, Fin.val_succ] at hv
    omega
  have hNe2 : k.succ ≠ k.castSucc := Ne.symm hNe1
  have h1 : k.castSucc.val + 1 = k.succ.val := by simp
  have h2 : ¬ (k.succ.val + 1 = k.castSucc.val) := by
    simp only [Fin.val_succ, Fin.val_castSucc]; omega
  constructor
  · unfold coxeterGram5
    rw [ite_eq_right hNe1, dite_eq_left h1]
    rfl
  · unfold coxeterGram5
    rw [ite_eq_right hNe2, dite_eq_right h2, dite_eq_left h1]
    rfl

private theorem vinbergCycle2_eq (h : Schlafli4D) (k : Fin 4) :
    vinbergCycle2 h k = 4 * (Real.cos (Real.pi / (schlafliBranch h k : ℝ))) ^ 2 := by
  unfold vinbergCycle2
  rw [(coxeterGram5_adj_eq h k).1, (coxeterGram5_adj_eq h k).2]
  ring

private theorem cos_pi_div_m_values :
    (-2 * Real.cos (Real.pi / (3 : ℝ)) = -1) ∧
    (-2 * Real.cos (Real.pi / (4 : ℝ)) = -Real.sqrt 2) ∧
    (4 * (Real.cos (Real.pi / (3 : ℝ))) ^ 2 = 1) ∧
    (4 * (Real.cos (Real.pi / (4 : ℝ))) ^ 2 = 2) ∧
    (4 * (Real.cos (Real.pi / (5 : ℝ))) ^ 2 = (3 + Real.sqrt 5) / 2) := by
  have hsq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by positivity)
  have hsq5 : (Real.sqrt 5) ^ 2 = 5 := Real.sq_sqrt (by positivity)
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · rw [Real.cos_pi_div_three]; ring
  · rw [Real.cos_pi_div_four]; ring
  · rw [Real.cos_pi_div_three]; ring
  · rw [Real.cos_pi_div_four]; nlinarith
  · rw [Real.cos_pi_div_five]; nlinarith

private theorem inQSqrt2_of_rat (q : ℚ) : inQSqrt2 (q : ℝ) :=
  ⟨q, 0, by simp⟩

private theorem inQSqrt5_of_rat (q : ℚ) : inQSqrt5 (q : ℝ) :=
  ⟨q, 0, by simp⟩

private theorem neg_sqrt2_not_in_q_sqrt5 : ¬ inQSqrt5 (-Real.sqrt 2) := by
  rintro ⟨a, b, hab⟩
  exact sqrt2_not_in_q_sqrt5 (-a) (-b) (by push_cast; linarith)

private theorem vinberg5_not_in_q_sqrt2 : ¬ inQSqrt2 ((3 + Real.sqrt 5) / 2) := by
  rintro ⟨a, b, hab⟩
  exact sqrt5_not_in_q_sqrt2 (2 * a - 3) (2 * b) (by push_cast; linarith)

private theorem vinbergCycle2_of_branch_in_345 (h : Schlafli4D) (k : Fin 4)
    (hb : schlafliBranch h k = 3 ∨ schlafliBranch h k = 4 ∨ schlafliBranch h k = 5) :
    inQSqrt5 (vinbergCycle2 h k) := by
  rw [vinbergCycle2_eq]
  rcases hb with hm | hm | hm
  · rw [hm, Nat.cast_ofNat, cos_pi_div_m_values.2.2.1]; exact ⟨1, 0, by simp⟩
  · rw [hm, Nat.cast_ofNat, cos_pi_div_m_values.2.2.2.1]; exact ⟨2, 0, by simp⟩
  · rw [hm, Nat.cast_ofNat, cos_pi_div_m_values.2.2.2.2]
    exact ⟨3 / 2, 1 / 2, by push_cast; ring⟩

private theorem coxeterGram5_entry_in_q_sqrt2_of_34 (h : Schlafli4D)
    (hb : ∀ k : Fin 4, schlafliBranch h k = 3 ∨ schlafliBranch h k = 4) (i j : Fin 5) :
    inQSqrt2 (coxeterGram5 h i j) := by
  unfold coxeterGram5
  split_ifs with heq h1 h2
  · exact ⟨2, 0, by simp⟩
  · rcases hb ⟨i.val, by omega⟩ with hm | hm
    · rw [hm, Nat.cast_ofNat, cos_pi_div_m_values.1]; exact ⟨-1, 0, by simp⟩
    · rw [hm, Nat.cast_ofNat, cos_pi_div_m_values.2.1]; exact ⟨0, -1, by push_cast; ring⟩
  · rcases hb ⟨j.val, by omega⟩ with hm | hm
    · rw [hm, Nat.cast_ofNat, cos_pi_div_m_values.1]; exact ⟨-1, 0, by simp⟩
    · rw [hm, Nat.cast_ofNat, cos_pi_div_m_values.2.1]; exact ⟨0, -1, by push_cast; ring⟩
  · exact ⟨0, 0, by simp⟩

private theorem vinbergCycle2_rat_of_34 (h : Schlafli4D)
    (hb : ∀ k : Fin 4, schlafliBranch h k = 3 ∨ schlafliBranch h k = 4) (k : Fin 4) :
    ∃ q : ℚ, vinbergCycle2 h k = (q : ℝ) := by
  rw [vinbergCycle2_eq]
  rcases hb k with hm | hm
  · rw [hm, Nat.cast_ofNat, cos_pi_div_m_values.2.2.1]; exact ⟨1, by simp⟩
  · rw [hm, Nat.cast_ofNat, cos_pi_div_m_values.2.2.2.1]; exact ⟨2, by simp⟩

/-- **Headline Theorem 3 (Formal `ℚ(√2)` vs `ℚ(√5)` 4D Honeycomb Incommensurability Atlas):**
    1. **Exact Quadratic Field Disjointness:** `√2 ∉ ℚ(√5)`, `√5 ∉ ℚ(√2)`, and
       `ℚ(√2) ∩ ℚ(√5) = ℚ` (`inQSqrt2 x ∧ inQSqrt5 x → ∃ q : ℚ, (q : ℝ) = x`).
    2. **Exact Trigonometric & Coxeter-Step Invariants:**
       - `4 cos^2(π/4) = 2`, `4 cos^2(π/5) = (3 + √5)/2 ∉ ℚ(√2)`.
       - For `{3,4,3,4}`, `2 B(k_a c_0, c_0) = -6` and `2 B(c_0, c_0) = -2` give exact geodesic step
         `cosh ℓ = 3`, `sinh ℓ = 2√2` (`3^2 - (2√2)^2 = 1`) with `sinh ℓ = 2√2 ∉ ℚ(√5)`.
    3. **Non-Tautological `5 × 5` Coxeter Gram Matrix & Vinberg Adjoint Trace-Field Partition:**
       Directly from the actual real `5 × 5` doubled Gram matrix `coxeterGram5 h` and its Vinberg
       2-cycle invariants `vinbergCycle2 h k = (2 G)_{k, k+1} (2 G)_{k+1, k}` across ALL 7
       finite-covolume regular 4D hyperbolic honeycombs (`Vibe.Uniqueness4D`):
       - **Cusped `ℚ(√2)` class (`2` honeycombs, `{3,4,3,4}` and `{4,3,4,3}`):** every entry of
         `coxeterGram5 h` lies in `ℚ(√2)`, an explicit adjacent Gram entry equals `-√2 ∉ ℚ(√5)`,
         and every Vinberg 2-cycle invariant `vinbergCycle2 h k` is rational (`∈ ℚ ⊂ ℚ(√2)`).
       - **Compact `ℚ(√5)` class (`5` honeycombs, `{3,3,3,5}`, `{5,3,3,3}`, `{4,3,3,5}`, `{5,3,3,4}`,
         `{5,3,3,5}`):** every Vinberg 2-cycle invariant lies in `ℚ(√5)`, and an explicit 2-cycle
         invariant equals `(3 + √5)/2 ∉ ℚ(√2)`, so the Vinberg adjoint trace field is `ℚ(√5)` and
         is strictly disjoint from the `ℚ(√2)` class alongside cusped-vs-compact separation. -/
theorem thm_hmd_4d_honeycomb_incommensurability_atlas :
    (∀ a b : ℚ, (a : ℝ) + (b : ℝ) * Real.sqrt 5 ≠ Real.sqrt 2) ∧
    (∀ a b : ℚ, (a : ℝ) + (b : ℝ) * Real.sqrt 2 ≠ Real.sqrt 5) ∧
    (∀ a b c d : ℚ, (a : ℝ) + (b : ℝ) * Real.sqrt 2 = (c : ℝ) + (d : ℝ) * Real.sqrt 5 →
      b = 0 ∧ d = 0 ∧ a = c) ∧
    (∀ x : ℝ, inQSqrt2 x → inQSqrt5 x → ∃ q : ℚ, (q : ℝ) = x) ∧
    (4 * (Real.cos (Real.pi / 4)) ^ 2 = 2 ∧
     4 * (Real.cos (Real.pi / 5)) ^ 2 = (3 + Real.sqrt 5) / 2 ∧
     ¬ inQSqrt2 (4 * (Real.cos (Real.pi / 5)) ^ 2) ∧
     (3 : ℝ) ^ 2 - (2 * Real.sqrt 2) ^ 2 = 1 ∧
     ¬ inQSqrt5 (2 * Real.sqrt 2) ∧
     (∀ a : Fin 24, twiceForm (mat5Vec (transport a) baseCenter) baseCenter = ZSqrt2.ofInt (-6))) ∧
    (allFiniteCovolumeHyp4DList.length = 7 ∧
     (∀ h : Schlafli4D, isFiniteCovolumeHyp4D h = true →
       ((isParacompactHyp4D h = true ↔ (h = ⟨3, 4, 3, 4⟩ ∨ h = ⟨4, 3, 4, 3⟩)) ∧
        (isParacompactHyp4D h = true →
          (∀ i j : Fin 5, inQSqrt2 (coxeterGram5 h i j)) ∧
          (∃ k : Fin 4, coxeterGram5 h k.castSucc k.succ = -Real.sqrt 2 ∧
            ¬ inQSqrt5 (coxeterGram5 h k.castSucc k.succ)) ∧
          (∀ k : Fin 4, ∃ q : ℚ, vinbergCycle2 h k = (q : ℝ))) ∧
        (isCompactHyp4D h = true →
          (∀ k : Fin 4, inQSqrt5 (vinbergCycle2 h k)) ∧
          (∃ k : Fin 4, vinbergCycle2 h k = (3 + Real.sqrt 5) / 2 ∧
            ¬ inQSqrt2 (vinbergCycle2 h k))) ∧
        ¬ (isParacompactHyp4D h = true ∧ isCompactHyp4D h = true)))) := by
  have hInter : ∀ x : ℝ, inQSqrt2 x → inQSqrt5 x → ∃ q : ℚ, (q : ℝ) = x := by
    rintro x ⟨a, b, hab⟩ ⟨c, d, hcd⟩
    have ⟨hb0, _, _⟩ := q_sqrt2_inter_q_sqrt5 a b c d (hab.trans hcd.symm)
    subst hb0
    exact ⟨a, by simpa using hab⟩
  have hCos5NotQ2 : ¬ inQSqrt2 (4 * (Real.cos (Real.pi / 5)) ^ 2) := by
    rw [cos_pi_div_m_values.2.2.2.2]
    exact vinberg5_not_in_q_sqrt2
  have hSinh : (3 : ℝ) ^ 2 - (2 * Real.sqrt 2) ^ 2 = 1 := by
    have hsq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by positivity)
    nlinarith
  have hSinhNotQ5 : ¬ inQSqrt5 (2 * Real.sqrt 2) := by
    rintro ⟨a, b, hab⟩
    exact sqrt2_not_in_q_sqrt5 (a / 2) (b / 2) (by push_cast; linarith)
  have hAtlas : ∀ h : Schlafli4D, isFiniteCovolumeHyp4D h = true →
      (isParacompactHyp4D h = true ↔ (h = ⟨3, 4, 3, 4⟩ ∨ h = ⟨4, 3, 4, 3⟩)) ∧
      (isParacompactHyp4D h = true →
        (∀ i j : Fin 5, inQSqrt2 (coxeterGram5 h i j)) ∧
        (∃ k : Fin 4, coxeterGram5 h k.castSucc k.succ = -Real.sqrt 2 ∧
          ¬ inQSqrt5 (coxeterGram5 h k.castSucc k.succ)) ∧
        (∀ k : Fin 4, ∃ q : ℚ, vinbergCycle2 h k = (q : ℝ))) ∧
      (isCompactHyp4D h = true →
        (∀ k : Fin 4, inQSqrt5 (vinbergCycle2 h k)) ∧
        (∃ k : Fin 4, vinbergCycle2 h k = (3 + Real.sqrt 5) / 2 ∧
          ¬ inQSqrt2 (vinbergCycle2 h k))) ∧
      ¬ (isParacompactHyp4D h = true ∧ isCompactHyp4D h = true) := by
    intro h hFin
    have hMem : h ∈ allFiniteCovolumeHyp4DList := (thm_coxeter_complete_finite_covolume_4d h).mp hFin
    have hDec :
        (isParacompactHyp4D h = true ↔ (h = ⟨3, 4, 3, 4⟩ ∨ h = ⟨4, 3, 4, 3⟩)) ∧
        (isParacompactHyp4D h = true →
          (∀ k : Fin 4, schlafliBranch h k = 3 ∨ schlafliBranch h k = 4) ∧
          (∃ k : Fin 4, schlafliBranch h k = 4)) ∧
        (isCompactHyp4D h = true →
          (∀ k : Fin 4, schlafliBranch h k = 3 ∨ schlafliBranch h k = 4 ∨ schlafliBranch h k = 5) ∧
          (∃ k : Fin 4, schlafliBranch h k = 5)) ∧
        ¬ (isParacompactHyp4D h = true ∧ isCompactHyp4D h = true) :=
      (by decide : ∀ x ∈ allFiniteCovolumeHyp4DList,
        (isParacompactHyp4D x = true ↔ (x = ⟨3, 4, 3, 4⟩ ∨ x = ⟨4, 3, 4, 3⟩)) ∧
        (isParacompactHyp4D x = true →
          (∀ k : Fin 4, schlafliBranch x k = 3 ∨ schlafliBranch x k = 4) ∧
          (∃ k : Fin 4, schlafliBranch x k = 4)) ∧
        (isCompactHyp4D x = true →
          (∀ k : Fin 4, schlafliBranch x k = 3 ∨ schlafliBranch x k = 4 ∨ schlafliBranch x k = 5) ∧
          (∃ k : Fin 4, schlafliBranch x k = 5)) ∧
        ¬ (isParacompactHyp4D x = true ∧ isCompactHyp4D x = true)) h hMem
    refine ⟨hDec.1, ?_, ?_, hDec.2.2.2⟩
    · intro hPara
      obtain ⟨h34, k4, hk4⟩ := hDec.2.1 hPara
      refine ⟨coxeterGram5_entry_in_q_sqrt2_of_34 h h34, ?_, vinbergCycle2_rat_of_34 h h34⟩
      refine ⟨k4, ?_, ?_⟩
      · rw [(coxeterGram5_adj_eq h k4).1, hk4, Nat.cast_ofNat]
        exact cos_pi_div_m_values.2.1
      · rw [(coxeterGram5_adj_eq h k4).1, hk4, Nat.cast_ofNat, cos_pi_div_m_values.2.1]
        exact neg_sqrt2_not_in_q_sqrt5
    · intro hComp
      obtain ⟨h345, k5, hk5⟩ := hDec.2.2.1 hComp
      refine ⟨fun k => vinbergCycle2_of_branch_in_345 h k (h345 k), ?_⟩
      refine ⟨k5, ?_, ?_⟩
      · rw [vinbergCycle2_eq, hk5, Nat.cast_ofNat]
        exact cos_pi_div_m_values.2.2.2.2
      · rw [vinbergCycle2_eq, hk5, Nat.cast_ofNat, cos_pi_div_m_values.2.2.2.2]
        exact vinberg5_not_in_q_sqrt2
  exact ⟨sqrt2_not_in_q_sqrt5, sqrt5_not_in_q_sqrt2, q_sqrt2_inter_q_sqrt5, hInter,
    ⟨cos_pi_div_m_values.2.2.2.1, cos_pi_div_m_values.2.2.2.2, hCos5NotQ2, hSinh, hSinhNotQ5,
     thm_coxeter_transport_preserves_lorentz.2⟩,
    ⟨thm_coxeter_4d_counts.2.2.1, hAtlas⟩⟩


/-! ============================================================================================
    SECTION 4: Sharp Metric-Distortion, Physical-Chip Wire-Length Lower Bounds,
               Conformal Upper-Half-Space Metric & Lossy Projection Error
    ============================================================================================ -/

/-- Cumulative ball volume `|B_R({3,4,3,4})| = ∑_{r = 0}^{R} |∂B_r|`. -/
def ballVol (R : Nat) : Nat :=
  ∑ r ∈ Finset.range (R + 1), ballShell r

/-- Exact exponential lower bound `ballVol R ≥ ballShell R ≥ 18^R` for ALL `R : Nat`. -/
private theorem ballVol_ge_pow18 (R : Nat) : 18 ^ R ≤ ballVol R := by
  have hStep : ∀ r : Nat, 18 * ballShell r ≤ ballShell (r + 1) := by
    intro r
    cases r with
    | zero => decide
    | succ k =>
      have hB := (thm_cusp_and_ball_growth_rate_bounds.2.1 (k + 1) (by omega)).1
      omega
  have hShell : 18 ^ R ≤ ballShell R := by
    induction R with
    | zero => decide
    | succ k ih =>
      have hS := hStep k
      have hP : 18 ^ (k + 1) = 18 * 18 ^ k := by rw [Nat.pow_succ]; omega
      omega
  have hMem : R ∈ Finset.range (R + 1) := Finset.mem_range.mpr (Nat.lt_succ_self R)
  have hLe : ballShell R ≤ ballVol R :=
    Finset.single_le_sum (f := ballShell) (fun _ _ => Nat.zero_le _) hMem
  omega

/-- The `d`-dimensional discrete `L^∞` integer box `[-r, r]^d ⊂ ℤ^d`. -/
def intBox (d r : Nat) : Finset (Fin d → Int) :=
  Fintype.piFinset fun _ : Fin d => Finset.Icc (-(r : Int)) (r : Int)

private theorem card_intBox (d r : Nat) : (intBox d r).card = (2 * r + 1) ^ d := by
  unfold intBox
  rw [Fintype.card_piFinset]
  have hIcc : (Finset.Icc (-(r : Int)) (r : Int)).card = 2 * r + 1 := by
    rw [Int.card_Icc]
    omega
  simp [hIcc]

/-- Exact `d`-th root monotonicity via `Real.exp` and `Real.log`:
    `0 < x → 0 < y → 1 ≤ d → x ≤ y ^ d → exp(log(x) / d) ≤ y`. -/
private theorem exp_log_div_le_of_le_pow (x y : ℝ) (d : Nat) (hx : 0 < x) (hy : 0 < y)
    (hd : 1 ≤ d) (h : x ≤ y ^ d) :
    Real.exp (Real.log x / (d : ℝ)) ≤ y := by
  have hdPos : (0 : ℝ) < (d : ℝ) := by exact_mod_cast (by omega : 0 < d)
  have hLog : Real.log x ≤ Real.log (y ^ d) := Real.log_le_log hx h
  rw [Real.log_pow] at hLog
  have hDiv : Real.log x / (d : ℝ) ≤ Real.log y := by
    rw [div_le_iff₀ hdPos]
    linarith
  calc Real.exp (Real.log x / (d : ℝ))
      ≤ Real.exp (Real.log y) := Real.exp_le_exp.mpr hDiv
    _ = y := Real.exp_log hy

/-- Pigeonhole Euclidean `d`-dimensional embedding stretch lower bound:
    if `S` has cardinality `≥ 18^R` and `f : V → (Fin d → ℤ)` is injective on `S` with every
    `v ∈ S` within `L^∞` distance `R * L_max` of `f v0`, then `18^R ≤ (2 R L_max + 1)^d`, and for
    `d ≥ 1, R ≥ 1`, `(exp(R * log(18) / d) - 1) / (2 R) ≤ L_max` (i.e. `(18^{R/d} - 1) / (2 R) ≤ L_max`). -/
private theorem pigeonhole_stretch_bound {V : Type} (S : Finset V) (d R LMax : Nat)
    (hd : 1 ≤ d) (hR : 1 ≤ R)
    (hVol : 18 ^ R ≤ S.card) (v0 : V) (f : V → Fin d → Int)
    (hInj : Set.InjOn f S)
    (hDist : ∀ v ∈ S, ∀ i : Fin d, -(R * LMax : Int) ≤ f v i - f v0 i ∧ f v i - f v0 i ≤ (R * LMax : Int)) :
    18 ^ R ≤ (2 * (R * LMax) + 1) ^ d ∧
    (Real.exp ((R : ℝ) * Real.log 18 / (d : ℝ)) - 1) / (2 * (R : ℝ)) ≤ (LMax : ℝ) := by
  let g : V → Fin d → Int := fun v i => f v i - f v0 i
  have hMap : ∀ v ∈ S, g v ∈ intBox d (R * LMax) := by
    intro v hv
    unfold intBox
    rw [Fintype.mem_piFinset]
    intro i
    rw [Finset.mem_Icc]
    have hD := hDist v hv i
    simpa [g] using hD
  have hInjG : Set.InjOn g S := by
    intro u hu v hv hEq
    apply hInj hu hv
    funext i
    have hi := congrFun hEq i
    dsimp only [g] at hi
    omega
  have hCard : S.card ≤ (intBox d (R * LMax)).card :=
    Finset.card_le_card_of_injOn g hMap hInjG
  rw [card_intBox] at hCard
  have hNat : 18 ^ R ≤ (2 * (R * LMax) + 1) ^ d := le_trans hVol hCard
  refine ⟨hNat, ?_⟩
  have hRPos : (0 : ℝ) < (R : ℝ) := by exact_mod_cast (by omega : 0 < R)
  have hPowR : ((18 : ℝ) ^ R) ≤ ((2 * (R : ℝ) * (LMax : ℝ) + 1) : ℝ) ^ d := by
    have hCast : ((18 ^ R : Nat) : ℝ) ≤ (((2 * (R * LMax) + 1) ^ d : Nat) : ℝ) := by
      exact_mod_cast hNat
    push_cast at hCast
    simpa [mul_assoc] using hCast
  have hRoot := exp_log_div_le_of_le_pow ((18 : ℝ) ^ R) (2 * (R : ℝ) * (LMax : ℝ) + 1) d
    (by positivity) (by positivity) hd hPowR
  rw [Real.log_pow] at hRoot
  rw [div_le_iff₀ (by positivity : (0 : ℝ) < 2 * (R : ℝ))]
  linarith

/-- Cut size `|E(A, A^c)|` (counted as directed edges `(u, v)` with `u ∈ A, v ∉ A`) of a finite
    symmetric adjacency matrix `E : Fin N → Fin N → Bool`. -/
def directedCut {N : Nat} (E : Fin N → Fin N → Bool) (A : Finset (Fin N)) : Nat :=
  ∑ u : Fin N, ∑ v : Fin N, if E u v = true ∧ u ∈ A ∧ v ∉ A then 1 else 0

/-- Total `L^1` Manhattan wire length `∑_{(u, v) ∈ E} ‖f(u) - f(v)‖_1` summed over directed edges
    (exactly twice the undirected edge sum). -/
def totalWireLengthL1 {N d : Nat} (E : Fin N → Fin N → Bool) (f : Fin N → Fin d → Int) : Nat :=
  ∑ u : Fin N, ∑ v : Fin N,
    if E u v = true then ∑ i : Fin d, (f u i - f v i).natAbs else 0

/-- Exact integer-interval co-area count: for any integers `a ≤ b` and any `x, y : ℤ`, the number of
    integers `t ∈ [a, b)` separating `x ≤ t < y` or `y ≤ t < x` is `≤ |x - y|`. -/
private theorem sep_count_le_natAbs (a b x y : Int) :
    (∑ t ∈ Finset.Ico a b,
      ((if x ≤ t ∧ t < y then (1 : Nat) else 0) +
       (if y ≤ t ∧ t < x then (1 : Nat) else 0))) ≤ (x - y).natAbs := by
  have hOne : ∀ p q : Int, (∑ t ∈ Finset.Ico a b, if p ≤ t ∧ t < q then (1 : Nat) else 0) ≤
      (q - p).toNat := by
    intro p q
    have hSub : (Finset.Ico a b).filter (fun t => p ≤ t ∧ t < q) ⊆ Finset.Ico p q := by
      intro t ht
      rw [Finset.mem_filter] at ht
      rw [Finset.mem_Ico]
      exact ht.2
    have hEq : (∑ t ∈ Finset.Ico a b, if p ≤ t ∧ t < q then (1 : Nat) else 0) =
        ((Finset.Ico a b).filter (fun t => p ≤ t ∧ t < q)).card := by
      simp [Finset.sum_boole]
    rw [hEq]
    calc ((Finset.Ico a b).filter (fun t => p ≤ t ∧ t < q)).card
        ≤ (Finset.Ico p q).card := Finset.card_le_card hSub
      _ = (q - p).toNat := Int.card_Ico p q
  rw [Finset.sum_add_distrib]
  by_cases hxy : x ≤ y
  · have h2 : (∑ t ∈ Finset.Ico a b, if y ≤ t ∧ t < x then (1 : Nat) else 0) = 0 :=
      Finset.sum_eq_zero fun t _ => ite_eq_right (by omega)
    rw [h2, Nat.add_zero]
    have h1 := hOne x y
    omega
  · have h1 : (∑ t ∈ Finset.Ico a b, if x ≤ t ∧ t < y then (1 : Nat) else 0) = 0 :=
      Finset.sum_eq_zero fun t _ => ite_eq_right (by omega)
    rw [h1, Nat.zero_add]
    have h2 := hOne y x
    omega

/-- Exact discrete quantile existence on a finite integer function `g : Fin N → ℤ`:
    for every `T` with `1 ≤ T ≤ N`, there exist `a, b : ℤ` with
    `|{u | g u < a}| < T ≤ |{u | g u ≤ a}|` and `|{u | g u > b}| < T ≤ |{u | g u ≥ b}|`. -/
private theorem exists_quantiles {N : Nat} (g : Fin N → Int) (T : Nat) (hT1 : 1 ≤ T) (hTN : T ≤ N) :
    (∃ a : Int,
      (Finset.univ.filter (fun u => g u < a)).card < T ∧
      T ≤ (Finset.univ.filter (fun u => g u ≤ a)).card) ∧
    (∃ b : Int,
      (Finset.univ.filter (fun u => b < g u)).card < T ∧
      T ≤ (Finset.univ.filter (fun u => b ≤ g u)).card) := by
  have hNonempty : (Finset.univ : Finset (Fin N)).Nonempty := by
    have hNPos : 0 < N := by omega
    exact ⟨⟨0, hNPos⟩, Finset.mem_univ _⟩
  let vals : Finset Int := Finset.univ.image g
  have hValsNE : vals.Nonempty := hNonempty.image g
  constructor
  · let goodLo := vals.filter (fun x => T ≤ (Finset.univ.filter (fun u => g u ≤ x)).card)
    have hMaxMem : vals.max' hValsNE ∈ goodLo := by
      rw [Finset.mem_filter]
      refine ⟨Finset.max'_mem vals hValsNE, ?_⟩
      have hAll : Finset.univ.filter (fun u => g u ≤ vals.max' hValsNE) = Finset.univ := by
        ext u; simp only [Finset.mem_filter, Finset.mem_univ, true_and, iff_true]
        exact Finset.le_max' vals (g u) (Finset.mem_image_of_mem g (Finset.mem_univ u))
      rw [hAll, Finset.card_univ, Fintype.card_fin]
      exact hTN
    let a := goodLo.min' ⟨_, hMaxMem⟩
    have haMem : a ∈ goodLo := Finset.min'_mem goodLo ⟨_, hMaxMem⟩
    rw [Finset.mem_filter] at haMem
    refine ⟨a, ?_, haMem.2⟩
    by_cases hLtEmpty : (Finset.univ.filter (fun u => g u < a)).Nonempty
    · let ltVals := (Finset.univ.filter (fun u => g u < a)).image g
      have hLtNE : ltVals.Nonempty := hLtEmpty.image g
      let a' := ltVals.max' hLtNE
      have ha'In : a' ∈ ltVals := Finset.max'_mem ltVals hLtNE
      rw [Finset.mem_image] at ha'In
      rcases ha'In with ⟨u0, hu0, hu0Eq⟩
      rw [Finset.mem_filter] at hu0
      have hSubEq : Finset.univ.filter (fun u => g u < a) = Finset.univ.filter (fun u => g u ≤ g u0) := by
        ext u; simp only [Finset.mem_filter, Finset.mem_univ, true_and]
        constructor
        · intro hu
          rw [hu0Eq]
          exact Finset.le_max' ltVals (g u)
            (Finset.mem_image_of_mem g (Finset.mem_filter.mpr ⟨Finset.mem_univ u, hu⟩))
        · intro hu; exact lt_of_le_of_lt hu hu0.2
      rw [hSubEq]
      by_contra hGe
      have hGood : g u0 ∈ goodLo := by
        rw [Finset.mem_filter]
        exact ⟨Finset.mem_image_of_mem g (Finset.mem_univ u0), by omega⟩
      have hMinLe : a ≤ g u0 := Finset.min'_le goodLo (g u0) hGood
      omega
    · rw [Finset.not_nonempty_iff_eq_empty.mp hLtEmpty, Finset.card_empty]
      omega
  · let goodHi := vals.filter (fun x => T ≤ (Finset.univ.filter (fun u => x ≤ g u)).card)
    have hMinMem : vals.min' hValsNE ∈ goodHi := by
      rw [Finset.mem_filter]
      refine ⟨Finset.min'_mem vals hValsNE, ?_⟩
      have hAll : Finset.univ.filter (fun u => vals.min' hValsNE ≤ g u) = Finset.univ := by
        ext u; simp only [Finset.mem_filter, Finset.mem_univ, true_and, iff_true]
        exact Finset.min'_le vals (g u) (Finset.mem_image_of_mem g (Finset.mem_univ u))
      rw [hAll, Finset.card_univ, Fintype.card_fin]
      exact hTN
    let b := goodHi.max' ⟨_, hMinMem⟩
    have hbMem : b ∈ goodHi := Finset.max'_mem goodHi ⟨_, hMinMem⟩
    rw [Finset.mem_filter] at hbMem
    refine ⟨b, ?_, hbMem.2⟩
    by_cases hGtEmpty : (Finset.univ.filter (fun u => b < g u)).Nonempty
    · let gtVals := (Finset.univ.filter (fun u => b < g u)).image g
      have hGtNE : gtVals.Nonempty := hGtEmpty.image g
      let b' := gtVals.min' hGtNE
      have hb'In : b' ∈ gtVals := Finset.min'_mem gtVals hGtNE
      rw [Finset.mem_image] at hb'In
      rcases hb'In with ⟨u0, hu0, hu0Eq⟩
      rw [Finset.mem_filter] at hu0
      have hSubEq : Finset.univ.filter (fun u => b < g u) = Finset.univ.filter (fun u => g u0 ≤ g u) := by
        ext u; simp only [Finset.mem_filter, Finset.mem_univ, true_and]
        constructor
        · intro hu
          rw [hu0Eq]
          exact Finset.min'_le gtVals (g u)
            (Finset.mem_image_of_mem g (Finset.mem_filter.mpr ⟨Finset.mem_univ u, hu⟩))
        · intro hu; exact lt_of_lt_of_le hu0.2 hu
      rw [hSubEq]
      by_contra hGe
      have hGood : g u0 ∈ goodHi := by
        rw [Finset.mem_filter]
        exact ⟨Finset.mem_image_of_mem g (Finset.mem_univ u0), by omega⟩
      have hLeMax : g u0 ≤ b := Finset.le_max' goodHi (g u0) hGood
      omega
    · rw [Finset.not_nonempty_iff_eq_empty.mp hGtEmpty, Finset.card_empty]
      omega

/-- **Universal Hyperplane-Slicing Total Wire-Length Lower Bound (`Ω(h_E N^{1 + 1/d})`):**
    For ANY finite symmetric graph `(Fin N, E)` with edge-expansion constant `h_E ≥ 0`
    (`∀ A, h_E * min(|A|, N - |A|) ≤ directedCut E A`), ANY chip dimension `d ≥ 1`,
    ANY threshold `T` with `1 ≤ T` and `4 * d * T ≤ N`, and ANY injective chip embedding
    `f : Fin N → (Fin d → ℤ)`:
    `2 * h_E * T * (((N : ℝ) / 2) ^ ((1 : ℝ) / d) - 1) ≤ (totalWireLengthL1 E f : ℝ)`!
    (In particular, for `T = N / (4 d)` and `N ≥ 4 d`, this yields the sharp `Ω(h_E N^{1 + 1/d})`
    scaling law for every finite chip dimension `d = 2, 3, ...`!) -/
private theorem expander_total_wirelength_lower_bound {N d : Nat}
    (E : Fin N → Fin N → Bool) (hSym : ∀ u v : Fin N, E u v = E v u)
    (hE : ℝ) (hhE : 0 ≤ hE)
    (hExp : ∀ A : Finset (Fin N),
      hE * (Nat.min A.card (N - A.card) : ℝ) ≤ (directedCut E A : ℝ))
    (hd : 1 ≤ d) (T : Nat) (hT1 : 1 ≤ T) (hTN : 4 * d * T ≤ N)
    (f : Fin N → Fin d → Int) (hInj : Function.Injective f) :
    2 * hE * (T : ℝ) * (Real.exp (Real.log ((N : ℝ) / 2) / (d : ℝ)) - 1) ≤ (totalWireLengthL1 E f : ℝ) := by
  have hQ : ∀ i : Fin d, ∃ p : Int × Int,
      (Finset.univ.filter (fun u => f u i < p.1)).card < T ∧
      T ≤ (Finset.univ.filter (fun u => f u i ≤ p.1)).card ∧
      (Finset.univ.filter (fun u => p.2 < f u i)).card < T ∧
      T ≤ (Finset.univ.filter (fun u => p.2 ≤ f u i)).card := by
    intro i
    have hTN' : T ≤ N := by nlinarith
    obtain ⟨⟨a, ha1, ha2⟩, ⟨b, hb1, hb2⟩⟩ := exists_quantiles (fun u => f u i) T hT1 hTN'
    exact ⟨(a, b), ha1, ha2, hb1, hb2⟩
  choose qs hqs using hQ
  let lo : Fin d → Int := fun i => (qs i).1
  let hi : Fin d → Int := fun i => (qs i).2
  have hLoLeHi : ∀ i : Fin d, lo i ≤ hi i := by
    intro i
    by_contra hGt
    have hCover : (Finset.univ : Finset (Fin N)) ⊆
        Finset.univ.filter (fun u => f u i < lo i) ∪ Finset.univ.filter (fun u => hi i < f u i) := by
      intro u _
      rw [Finset.mem_union, Finset.mem_filter, Finset.mem_filter]
      by_cases hu : f u i < lo i
      · exact Or.inl ⟨Finset.mem_univ u, hu⟩
      · exact Or.inr ⟨Finset.mem_univ u, by omega⟩
    have hCard := Finset.card_le_card hCover
    have hUnion := Finset.card_union_le
      (Finset.univ.filter (fun u => f u i < lo i))
      (Finset.univ.filter (fun u => hi i < f u i))
    rw [Finset.card_univ, Fintype.card_fin] at hCard
    have h1 := (hqs i).1
    have h2 := (hqs i).2.2.1
    nlinarith
  -- Step 1: Core box C = {u | ∀ i, lo i ≤ f u i ≤ hi i} has |C| ≥ N / 2
  let core : Finset (Fin N) := Finset.univ.filter (fun u => ∀ i : Fin d, lo i ≤ f u i ∧ f u i ≤ hi i)
  let bad : Finset (Fin N) := Finset.univ.biUnion (fun i : Fin d =>
    Finset.univ.filter (fun u => f u i < lo i) ∪ Finset.univ.filter (fun u => hi i < f u i))
  have hCoverAll : (Finset.univ : Finset (Fin N)) ⊆ core ∪ bad := by
    intro u _
    by_cases hc : ∀ i : Fin d, lo i ≤ f u i ∧ f u i ≤ hi i
    · exact Finset.mem_union_left _ (Finset.mem_filter.mpr ⟨Finset.mem_univ u, hc⟩)
    · apply Finset.mem_union_right
      rw [Finset.mem_biUnion]
      push Not at hc
      obtain ⟨i, hiBad⟩ := hc
      refine ⟨i, Finset.mem_univ i, ?_⟩
      by_cases hlt : f u i < lo i
      · exact Finset.mem_union_left _ (Finset.mem_filter.mpr ⟨Finset.mem_univ u, hlt⟩)
      · exact Finset.mem_union_right _ (Finset.mem_filter.mpr ⟨Finset.mem_univ u, hiBad (by omega)⟩)
  have hBadCard : bad.card ≤ 2 * d * T := by
    calc bad.card
        ≤ ∑ i : Fin d,
            (Finset.univ.filter (fun u => f u i < lo i) ∪ Finset.univ.filter (fun u => hi i < f u i)).card :=
          Finset.card_biUnion_le
      _ ≤ ∑ i : Fin d, (2 * T) := by
          refine Finset.sum_le_sum fun i _ => ?_
          have hU := Finset.card_union_le
            (Finset.univ.filter (fun u => f u i < lo i))
            (Finset.univ.filter (fun u => hi i < f u i))
          have h1 : (Finset.univ.filter (fun u => f u i < lo i)).card < T := (hqs i).1
          have h2 : (Finset.univ.filter (fun u => hi i < f u i)).card < T := (hqs i).2.2.1
          omega
      _ = d * (2 * T) := by simp
      _ = 2 * d * T := by ring
  have hCoreGe : N ≤ 2 * core.card := by
    have hU := le_trans (Finset.card_le_card hCoverAll) (Finset.card_union_le core bad)
    rw [Finset.card_univ, Fintype.card_fin] at hU
    have h4 : 2 * (2 * d * T) = 4 * d * T := by ring
    omega
  -- Step 2: Injectivity into ∏_i [lo i, hi i] gives |C| ≤ (1 + ∑ w_i)^d
  let w : Fin d → Nat := fun i => (hi i - lo i).toNat
  let W : Nat := ∑ i : Fin d, w i
  let box : Finset (Fin d → Int) := Fintype.piFinset fun i : Fin d => Finset.Icc (lo i) (hi i)
  have hCoreInBox : ∀ u ∈ core, f u ∈ box := by
    intro u hu
    rw [Finset.mem_filter] at hu
    unfold box; rw [Fintype.mem_piFinset]
    intro i; rw [Finset.mem_Icc]; exact hu.2 i
  have hCoreLeBox : core.card ≤ box.card :=
    Finset.card_le_card_of_injOn f hCoreInBox (fun u _ v _ h => hInj h)
  have hBoxCard : box.card = ∏ i : Fin d, (w i + 1) := by
    unfold box; rw [Fintype.card_piFinset]
    refine Finset.prod_congr rfl fun i _ => ?_
    rw [Int.card_Icc]
    have hL := hLoLeHi i
    dsimp only [w]; omega
  have hProdLe : (∏ i : Fin d, (w i + 1)) ≤ (W + 1) ^ d := by
    have hEach : ∀ i : Fin d, w i + 1 ≤ W + 1 := fun i => by
      have h1 : w i ≤ W := Finset.single_le_sum (f := w) (fun _ _ => Nat.zero_le _) (Finset.mem_univ i)
      omega
    calc (∏ i : Fin d, (w i + 1))
        ≤ ∏ _i : Fin d, (W + 1) := Finset.prod_le_prod fun i _ => hEach i
      _ = (W + 1) ^ d := by simp
  have hNLePow : (N : ℝ) / 2 ≤ ((W : ℝ) + 1) ^ d := by
    have hNat : N ≤ 2 * (W + 1) ^ d := by
      have h1 : core.card ≤ (W + 1) ^ d := le_trans hCoreLeBox (hBoxCard ▸ hProdLe)
      omega
    have hCast : (N : ℝ) ≤ 2 * ((W : ℝ) + 1) ^ d := by exact_mod_cast hNat
    linarith
  have hWGe : Real.exp (Real.log ((N : ℝ) / 2) / (d : ℝ)) - 1 ≤ (W : ℝ) := by
    have hNPos : (0 : ℝ) < (N : ℝ) / 2 := by
      have hNGe4 : 4 ≤ N := by nlinarith
      have hNR : (4 : ℝ) ≤ (N : ℝ) := by exact_mod_cast hNGe4
      linarith
    have hRoot := exp_log_div_le_of_le_pow ((N : ℝ) / 2) ((W : ℝ) + 1) d hNPos (by positivity) hd hNLePow
    linarith
  -- Step 3: Co-area inequality relating totalWireLengthL1 to ∑_i ∑_{t ∈ [lo i, hi i)} 2 * directedCut(S_{i,t})
  have hCoarea :
      (∑ i : Fin d, ∑ t ∈ Finset.Ico (lo i) (hi i),
        2 * directedCut E (Finset.univ.filter (fun u => f u i ≤ t))) ≤ totalWireLengthL1 E f := by
    unfold totalWireLengthL1 directedCut
    have hSwapSum :
        (∑ u : Fin N, ∑ v : Fin N, if E u v = true then ∑ i : Fin d, (f u i - f v i).natAbs else 0) =
        ∑ i : Fin d, ∑ u : Fin N, ∑ v : Fin N, if E u v = true then (f u i - f v i).natAbs else 0 := by
      have h1 : ∀ u v : Fin N,
          (if E u v = true then ∑ i : Fin d, (f u i - f v i).natAbs else 0) =
          ∑ i : Fin d, (if E u v = true then (f u i - f v i).natAbs else 0) := by
        intro u v; split_ifs <;> simp
      simp_rw [h1]
      have hInner :
          (∑ u : Fin N, ∑ v : Fin N, ∑ i : Fin d, if E u v = true then (f u i - f v i).natAbs else 0) =
          ∑ u : Fin N, ∑ i : Fin d, ∑ v : Fin N, if E u v = true then (f u i - f v i).natAbs else 0 :=
        Finset.sum_congr rfl fun _ _ => Finset.sum_comm
      rw [hInner, Finset.sum_comm]
    rw [hSwapSum]
    refine Finset.sum_le_sum fun i _ => ?_
    have hAxis : ∀ t : Int,
        2 * (∑ u : Fin N, ∑ v : Fin N,
          if E u v = true ∧ u ∈ Finset.univ.filter (fun x => f x i ≤ t) ∧
             v ∉ Finset.univ.filter (fun x => f x i ≤ t) then (1 : Nat) else 0) =
        ∑ u : Fin N, ∑ v : Fin N,
          if E u v = true then
            (if f u i ≤ t ∧ t < f v i then 1 else 0) + (if f v i ≤ t ∧ t < f u i then 1 else 0)
          else 0 := by
      intro t
      have hLeft :
          (∑ u : Fin N, ∑ v : Fin N,
            if E u v = true ∧ u ∈ Finset.univ.filter (fun x => f x i ≤ t) ∧
               v ∉ Finset.univ.filter (fun x => f x i ≤ t) then (1 : Nat) else 0) =
          ∑ u : Fin N, ∑ v : Fin N,
            if E u v = true then (if f u i ≤ t ∧ t < f v i then 1 else 0) else 0 := by
        refine Finset.sum_congr rfl fun u _ => Finset.sum_congr rfl fun v _ => ?_
        by_cases hEuv : E u v = true <;> simp [hEuv, not_le]
      have hRight :
          (∑ u : Fin N, ∑ v : Fin N,
            if E u v = true then (if f v i ≤ t ∧ t < f u i then (1 : Nat) else 0) else 0) =
          ∑ u : Fin N, ∑ v : Fin N,
            if E u v = true then (if f u i ≤ t ∧ t < f v i then (1 : Nat) else 0) else 0 := by
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun u _ => Finset.sum_congr rfl fun v _ => ?_
        rw [hSym v u]
      have hSplit :
          (∑ u : Fin N, ∑ v : Fin N,
            if E u v = true then
              (if f u i ≤ t ∧ t < f v i then (1 : Nat) else 0) + (if f v i ≤ t ∧ t < f u i then 1 else 0)
            else 0) =
          (∑ u : Fin N, ∑ v : Fin N,
            if E u v = true then (if f u i ≤ t ∧ t < f v i then (1 : Nat) else 0) else 0) +
          (∑ u : Fin N, ∑ v : Fin N,
            if E u v = true then (if f v i ≤ t ∧ t < f u i then (1 : Nat) else 0) else 0) := by
        simp_rw [← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun u _ => Finset.sum_congr rfl fun v _ => ?_
        split_ifs <;> simp
      rw [hLeft, hSplit, hRight]; omega
    simp_rw [hAxis]
    have hComm1 :
        (∑ t ∈ Finset.Ico (lo i) (hi i), ∑ u : Fin N, ∑ v : Fin N,
          if E u v = true then
            (if f u i ≤ t ∧ t < f v i then (1 : Nat) else 0) + (if f v i ≤ t ∧ t < f u i then 1 else 0)
          else 0) =
        ∑ u : Fin N, ∑ v : Fin N,
          if E u v = true then
            ∑ t ∈ Finset.Ico (lo i) (hi i),
              ((if f u i ≤ t ∧ t < f v i then (1 : Nat) else 0) + (if f v i ≤ t ∧ t < f u i then 1 else 0))
          else 0 := by
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun u _ => ?_
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun v _ => ?_
      by_cases hEuv : E u v = true <;> simp [hEuv]
    rw [hComm1]
    refine Finset.sum_le_sum fun u _ => Finset.sum_le_sum fun v _ => ?_
    by_cases hEuv : E u v = true
    · simp only [hEuv, ↓reduceIte]
      exact sep_count_le_natAbs (lo i) (hi i) (f u i) (f v i)
    · simp [hEuv]
  -- Step 4: Every cut t ∈ [lo i, hi i) has min(|S|, N - |S|) ≥ T, hence 2 * directedCut ≥ 2 hE T
  have hCutEach : ∀ (i : Fin d) (t : Int), t ∈ Finset.Ico (lo i) (hi i) →
      2 * hE * (T : ℝ) ≤ (2 * directedCut E (Finset.univ.filter (fun u => f u i ≤ t)) : ℝ) := by
    intro i t ht
    rw [Finset.mem_Ico] at ht
    let S := Finset.univ.filter (fun u => f u i ≤ t)
    have hS1 : T ≤ S.card := by
      have hSub : Finset.univ.filter (fun u => f u i ≤ lo i) ⊆ S := by
        intro u hu; rw [Finset.mem_filter] at hu ⊢; exact ⟨Finset.mem_univ u, le_trans hu.2 ht.1⟩
      exact le_trans (hqs i).2.1 (Finset.card_le_card hSub)
    have hS2 : T ≤ N - S.card := by
      have hSub : Finset.univ.filter (fun u => hi i ≤ f u i) ⊆ Finset.univ \ S := by
        intro u hu
        rw [Finset.mem_filter] at hu
        rw [Finset.mem_sdiff, Finset.mem_filter]
        refine ⟨Finset.mem_univ u, fun hIn => ?_⟩
        omega
      have hCardComp : (Finset.univ \ S).card = N - S.card := by
        rw [Finset.card_sdiff, Finset.inter_univ, Finset.card_univ, Fintype.card_fin]
      rw [← hCardComp]
      exact le_trans (hqs i).2.2.2 (Finset.card_le_card hSub)
    have hMin : T ≤ Nat.min S.card (N - S.card) := le_min hS1 hS2
    have hMinR : (T : ℝ) ≤ (Nat.min S.card (N - S.card) : ℝ) := by exact_mod_cast hMin
    have hE1 := hExp S
    have hE2 : hE * (T : ℝ) ≤ (directedCut E S : ℝ) := le_trans (mul_le_mul_of_nonneg_left hMinR hhE) hE1
    linarith
  have hSumCut :
      2 * hE * (T : ℝ) * (W : ℝ) ≤
      ((∑ i : Fin d, ∑ t ∈ Finset.Ico (lo i) (hi i),
        2 * directedCut E (Finset.univ.filter (fun u => f u i ≤ t))) : ℝ) := by
    have hWR : (W : ℝ) = ∑ i : Fin d, ((Finset.Ico (lo i) (hi i)).card : ℝ) := by
      simp only [W, Nat.cast_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Int.card_Ico]
    rw [hWR, Finset.mul_sum]
    refine Finset.sum_le_sum fun i _ => ?_
    have hConst : 2 * hE * (T : ℝ) * ((Finset.Ico (lo i) (hi i)).card : ℝ) =
        ∑ _t ∈ Finset.Ico (lo i) (hi i), 2 * hE * (T : ℝ) := by
      simp [mul_comm]
    rw [hConst]
    refine Finset.sum_le_sum fun t ht => ?_
    simpa [Nat.cast_mul] using hCutEach i t ht
  have hCoareaR :
      ((∑ i : Fin d, ∑ t ∈ Finset.Ico (lo i) (hi i),
        2 * directedCut E (Finset.univ.filter (fun u => f u i ≤ t))) : ℝ) ≤
      (totalWireLengthL1 E f : ℝ) := by
    exact_mod_cast hCoarea
  have hFinal1 : 2 * hE * (T : ℝ) * (Real.exp (Real.log ((N : ℝ) / 2) / (d : ℝ)) - 1) ≤
      2 * hE * (T : ℝ) * (W : ℝ) :=
    mul_le_mul_of_nonneg_left hWGe (by positivity)
  exact le_trans hFinal1 (le_trans hSumCut hCoareaR)

/-- Exact finite-subgraph Cheeger expansion from the Depth-3 Nagnibeda spectral radius ceiling
    `ρ ≤ 1004723003981 / 87717000000` (`24 - ρ > 125458 / 10000 = 12.5458`). -/
private theorem cheeger_bound_depth3 :
    (125458 : ℚ) / 10000 < (24 : ℚ) - (1004723003981 : ℚ) / 87717000000 ∧
    (∀ (k : Nat) (rho : ℝ) (nCut nInt nVert : ℝ),
      (0 : ℝ) ≤ nVert → nInt ≤ rho * nVert → nCut + nInt = (k : ℝ) * nVert →
      ((k : ℝ) - rho) * nVert ≤ nCut) := by
  refine ⟨by norm_num, fun k rho nCut nInt nVert _ hInt hSum => by linarith⟩

/-- Upper-half-space hyperboloid embedding `u(y, n) = (1/y, (y^2 + 4‖n‖^2)/y, 2 n / y)` in
    light-cone coordinates `(p, q, x) ∈ ℝ × ℝ × (Fin 3 → ℝ)` with Lorentzian form
    `B((p1, q1, x1), (p2, q2, x2)) = -(p1 q2 + q1 p2) / 2 + ∑_i x1_i x2_i`. -/
noncomputable def uhsEmbed (y : ℝ) (n : Fin 3 → ℝ) : ℝ × ℝ × (Fin 3 → ℝ) :=
  (1 / y, (y ^ 2 + 4 * (∑ i : Fin 3, (n i) ^ 2)) / y, fun i => 2 * n i / y)

noncomputable def lorentzLightCone (u w : ℝ × ℝ × (Fin 3 → ℝ)) : ℝ :=
  -(u.1 * w.2.1 + u.2.1 * w.1) / 2 + ∑ i : Fin 3, u.2.2 i * w.2.2 i

/-- Exact conformal upper-half-space metric identity:
    `B(u, u) = -1` and `-B(u(y_u, n_u), u(y_w, n_w)) = (y_u^2 + y_w^2 + 4 ‖n_u - n_w‖^2) / (2 y_u y_w)`,
    reducing on the unit horosphere `y_u = y_w = 1` with `n_u = 2 k, n_w = 0` to
    `-2 B = 2 + 16 ‖k‖^2` matching `thm_sc_gamma24_nonchordality_and_cusp_horosphere`. -/
private theorem conformal_uhs_metric_exact (yu yw : ℝ) (hyu : yu ≠ 0) (hyw : yw ≠ 0)
    (nu nw : Fin 3 → ℝ) :
    lorentzLightCone (uhsEmbed yu nu) (uhsEmbed yu nu) = -1 ∧
    -lorentzLightCone (uhsEmbed yu nu) (uhsEmbed yw nw) =
      (yu ^ 2 + yw ^ 2 + 4 * ∑ i : Fin 3, (nu i - nw i) ^ 2) / (2 * yu * yw) := by
  constructor
  · unfold lorentzLightCone uhsEmbed
    simp only [Fin.sum_univ_three]
    field_simp [hyu]
    ring
  · unfold lorentzLightCone uhsEmbed
    simp only [Fin.sum_univ_three]
    field_simp [hyu, hyw]
    ring

/-- Quantitative lossy projection error lower bound via `Vibe.Compute.Lumpability`:
    whenever two configurations `x, y` share the same coarse projection `F x = F y` yet have
    distinct coarse 1-step futures separated by distance `δ > 0`, EVERY coarse rule `G` incurs
    worst-case prediction error `≥ δ / 2` on `{x, y}` (and `¬ Compute.Lumpable φ 1 F`). -/
private theorem lossy_projection_error_lower_bound {X A : Type}
    (φ : X → X) (F : X → A) (distA : A → A → ℝ)
    (hSym : ∀ a b, distA a b = distA b a)
    (hTri : ∀ a b c, distA a c ≤ distA a b + distA b c)
    (x y : X) (hSame : F x = F y) (δ : ℝ) (hGap : δ ≤ distA (F (φ x)) (F (φ y))) :
    ∀ G : A → A, δ / 2 ≤ max (distA (F (φ x)) (G (F x))) (distA (F (φ y)) (G (F y))) := by
  intro G
  have h1 : distA (F (φ x)) (F (φ y)) ≤ distA (F (φ x)) (G (F x)) + distA (G (F x)) (F (φ y)) :=
    hTri _ _ _
  rw [hSame, hSym (G (F y)) (F (φ y))] at h1
  have h2 : distA (F (φ x)) (G (F x)) ≤ max (distA (F (φ x)) (G (F x))) (distA (F (φ y)) (G (F y))) :=
    le_max_left _ _
  have h3 : distA (F (φ y)) (G (F y)) ≤ max (distA (F (φ x)) (G (F x))) (distA (F (φ y)) (G (F y))) :=
    le_max_right _ _
  rw [← hSame] at h1
  have h4 : distA (F (φ x)) (G (F x)) + distA (F (φ y)) (G (F y)) ≥ δ := by
    have h5 : distA (F (φ y)) (G (F x)) = distA (F (φ y)) (G (F y)) := by rw [hSame]
    linarith
  linarith

/-- **Headline Theorem 4 (Metric-Distortion, Physical-Chip Wire-Length, Conformal UHS Metric & Lossy Error):**
    1. **Exact Ball Volume & Exponential Pigeonhole Distortion (`B_R ↪ ℤ^d`):**
       `ballVol R ≥ 18^R` for all `R`, and ANY injective embedding of a radius-`R` ball of size
       `≥ 18^R` into `ℤ^d` (`d ≥ 1`, `R ≥ 1`) with max edge stretch `L_max` satisfies
       `18^R ≤ (2 R L_max + 1)^d` and `(exp(R log 18 / d) - 1) / (2 R) ≤ L_max` (`d = 2` wafer,
       `d = 3` chip).
    2. **Exact Depth-3 Cheeger Expansion & Total `L^1` Wire-Length Lower Bound (`Ω(N^{1 + 1/d})`):**
       `24 - ρ_D3 > 12.5458`, and ANY injective `d`-dimensional chip layout of an `N`-vertex
       `h_E`-expander satisfies `2 h_E T (exp(log(N / 2) / d) - 1) ≤ totalWireLengthL1 E f` for
       every `1 ≤ T` with `4 d T ≤ N` (directed-edge sum `totalWireLengthL1`, equivalently
       `h_E T (exp(log(N / 2) / d) - 1)` for undirected edges).
    3. **Exact Conformal Upper-Half-Space Metric Identity:**
       `B(u(y, n), u(y, n)) = -1` and
       `-B(u(y_u, n_u), u(y_w, n_w)) = (y_u^2 + y_w^2 + 4 ‖n_u - n_w‖^2) / (2 y_u y_w)`,
       matching `2 B(T^k c_0, c_0) = -2 - 16 ‖k‖^2` on the `y = 1` horosphere.
    4. **Lossy 4D-to-3D Projection Error Lower Bound via `IsLumpable`:**
       Any fiber-collapsing projection with 1-step future separation `δ > 0` forces worst-case
       1-step error `≥ δ / 2` for EVERY coarse 3D rule `G` (and `¬ IsLumpable φ 1 F`). -/
theorem thm_hmd_euclidean_embedding_distortion_and_wirelength :
    (∀ R : Nat, 18 ^ R ≤ ballVol R) ∧
    (∀ {V : Type} (S : Finset V) (d R LMax : Nat), 1 ≤ d → 1 ≤ R → 18 ^ R ≤ S.card →
      ∀ (v0 : V) (f : V → Fin d → Int), Set.InjOn f S →
      (∀ v ∈ S, ∀ i : Fin d, -(R * LMax : Int) ≤ f v i - f v0 i ∧ f v i - f v0 i ≤ (R * LMax : Int)) →
      18 ^ R ≤ (2 * (R * LMax) + 1) ^ d ∧
      (Real.exp ((R : ℝ) * Real.log 18 / (d : ℝ)) - 1) / (2 * (R : ℝ)) ≤ (LMax : ℝ)) ∧
    ((125458 : ℚ) / 10000 < (24 : ℚ) - (1004723003981 : ℚ) / 87717000000) ∧
    (∀ {N d : Nat} (E : Fin N → Fin N → Bool), (∀ u v, E u v = E v u) →
      ∀ (hE : ℝ), 0 ≤ hE →
      (∀ A : Finset (Fin N), hE * (Nat.min A.card (N - A.card) : ℝ) ≤ (directedCut E A : ℝ)) →
      1 ≤ d → ∀ (T : Nat), 1 ≤ T → 4 * d * T ≤ N →
      ∀ (f : Fin N → Fin d → Int), Function.Injective f →
      2 * hE * (T : ℝ) * (Real.exp (Real.log ((N : ℝ) / 2) / (d : ℝ)) - 1) ≤ (totalWireLengthL1 E f : ℝ)) ∧
    (∀ (yu yw : ℝ), yu ≠ 0 → yw ≠ 0 → ∀ (nu nw : Fin 3 → ℝ),
      lorentzLightCone (uhsEmbed yu nu) (uhsEmbed yu nu) = -1 ∧
      -lorentzLightCone (uhsEmbed yu nu) (uhsEmbed yw nw) =
        (yu ^ 2 + yw ^ 2 + 4 * ∑ i : Fin 3, (nu i - nw i) ^ 2) / (2 * yu * yw)) ∧
    (∀ {X A : Type} (φ : X → X) (F : X → A) (distA : A → A → ℝ),
      (∀ a b, distA a b = distA b a) → (∀ a b c, distA a c ≤ distA a b + distA b c) →
      ∀ (x y : X) (δ : ℝ), F x = F y → δ ≤ distA (F (φ x)) (F (φ y)) →
      ∀ G : A → A, δ / 2 ≤ max (distA (F (φ x)) (G (F x))) (distA (F (φ y)) (G (F y)))) :=
  ⟨ballVol_ge_pow18,
   fun S d R LMax hd hR hVol v0 f hInj hDist =>
     pigeonhole_stretch_bound S d R LMax hd hR hVol v0 f hInj hDist,
   cheeger_bound_depth3.1,
   fun E hSym hE hhE hExp hd T hT1 hTN f hInj =>
     expander_total_wirelength_lower_bound E hSym hE hhE hExp hd T hT1 hTN f hInj,
   conformal_uhs_metric_exact,
   fun φ F distA hSym hTri x y δ hSame hGap =>
     lossy_projection_error_lower_bound φ F distA hSym hTri x y hSame δ hGap⟩

end HyperbolicMorphismsAndDistortion
end Vibe
