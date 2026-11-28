module

public import Vibe.Geometry
public import Vibe.CoxeterTransport
public import Vibe.Chirality
import Mathlib.Data.Finset.Basic
import Mathlib.Data.Finset.Card
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Trackless Emergent Universality on 4D `{3,4,3,4}` (Open Problem 3)

Lean `4.35.0` + Mathlib `v4.35.0` formalization of Trackless Emergent Universality on the infinite
four-dimensional hyperbolic honeycomb `{3,4,3,4}`:

1. **Theorem 1 (`thm_trackless_2body_collision_threshold`):**
   - **Single-species 2-body chirality impossibility (all `552` ordered distinct pairs):**
     For EVERY distinct pair `(a, b)` on the 24-cell:
     - If `b ≠ oppSlot a` (all `528` pairs across the orthogonal `144`, adjacent `60°` `192`, and
       obtuse `120°` `192` orbits), there exists an explicit proper rotation `g ∈ W(F_4)^+`
       (`wf4Det g = 1`) swapping `a ↔ b`, fixing any identical-species 2-body collision `{P@a, P@b}`
       while reversing 4D orientation (`det4(a, b, g u, g v) = -det4(a, b, u, v)`, and reversing
       both `rotQ` and `rotP` on all `144` orthogonal pairs).
     - If `b = oppSlot a` (all `24` antipodal pairs), for every orthogonal `(p, q)` perpendicular
       to `a`, there exists an explicit `g ∈ W(F_4)^+` fixing `a` and `oppSlot a` pointwise while
       swapping `p ↔ q` and reversing 2D orientation.
   - **2-species ordered orthogonal sufficiency & canonical outer synthesis maps:**
     All `144` ordered orthogonal pairs form one transitive `W(F_4)^+`-orbit with cyclic order-`4`
     stabilizer `C_4` (`stab01Elems`), and `rotQ`, `rotP`, `isPerpQ`, `uPlusOfP`, `dOfP`, `pOfD`
     are globally `W(F_4)^+`-equivariant (with exported helpers `rotQ_pow4`, `rotP_pow4` certifying
     order `4`).
   - **1-species 3-body asymmetric Gram-triangle regular orbit:**
     All `576` asymmetric triples `(a, b, c)` with `(dot4 a b = 0, dot4 a c = 1, dot4 b c = -1)`
     form ONE transitive `W(F_4)^+`-orbit, and every such triple has **trivial stabilizer `{wf4Id}`**
     in `W(F_4)^+` (even as an UNORDERED set `{a, b, c}`!).

2. **Theorem 2 (`thm_reversible_nucleation_body_bound`):**
   For ANY bijection `L` conserving occupied-port count `countOcc5` and ANY stationary static motif
   `m` (`L m = m`), NO distinct precursor `x ≠ m` can map directly to `m`; any precursor producing
   `m` on `supp(m)` MUST emit at least one non-empty exhaust port outside `supp(m)`, forcing
   `countOcc5 x ≥ countOcc5 m + 1`. Combined with the `k = 1` chirality obstruction (`w ≥ 2`),
   every single-step single-cell reversible `N_occ`-conserving chiral anchor nucleation (and any
   single-species multi-step nucleation, since Theorem 1 rules out 1-species 2-body chiral symmetry
   breaking across all `552` facet pairs) MUST satisfy `k_body ≥ 3`, saturated sharply by our
   single-species `3`-body collision `{P@a, P@b, P@c} ↔ {A@a, B@b, P@opp(c)}`.
   (By contrast, multi-species staged 2-cell assembly via separate weight-1 catalysts can achieve
   `k_body = 2` if multiple mobile species are permitted, whereas 1-species nucleation strictly
   requires `k_body ≥ 3` even across multiple steps or cells.)

3. **Theorem 3 (`thm_trackless5_bijective_equivariant_conservative`):**
   Full formalization of the **5-symbol strictly homogeneous trackless self-assembling local rule**
   `localTrackless5` and explicit closed-form inverse `localTrackless5Inv` over
   `Sym5 = {empty, pulse, ancA, ancB, rotR}` (ZERO extra symbols beyond `U_univ^(5)`!), unifying:
   - `N+ ↔ N-`: 3-body pure-`P` chiral anchor nucleation `{P@a, P@b, P@c} ↔ {A@a, B@b, P@opp(c)}`,
   - `D+ ↔ D-`: 2-body pure-`P` `R`-token deposition `{P@p, P@u^+(p)} ↔ {R@p, P@d(p)}`,
   - `G`: active horosphere gates (`0-R` wire/crossover, `4-R` `90°` turner, `1-R` Morita RE),
   - `A_rest`: anchored identity fallback,
   - `BG`: unanchored empty-space geodesic flight & catalyst bounce,
   proved universally across ALL `5^24` local states (`∀ cell : Fin 24 → Sym5`) to be bijective
   (`LInv ∘ L = id`, `L ∘ LInv = id`), `576`-rotation `W(F_4)^+`-equivariant, `N_occ`-conserving,
   and quiescent-fixing.

4. **Theorem 4 (`thm_trackless5_synthesis_witnesses_and_global_bijection`):**
   Concrete certified local synthesis witnesses (pure `P`-only anchor nucleation, `R`-deposition,
   live Morita RE bar flip, and improper-reflection breaking under `wf4Parity`), plus global
   bijectivity `Function.Bijective (globalPCA coxeterStep localTrackless5)` on the infinite
   `{3,4,3,4}` Coxeter honeycomb (`Mat5 → Fin 24 → Sym5`) with exact radius-1 local inverse.

Zero `sorry`, zero `axiom`, zero `native_decide`, machine-checked by Lean `4.35.0` + Mathlib `v4.35.0`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Trackless

/-! ## Section 0: Shared `W(F_4)` Group-Action & `Fin 24` Helpers -/

abbrev det4 := det4Vecs
abbrev facetRefl := faceReflection

private theorem te_det4_wf4 (g : WF4Elem) (a b c d : Fin 24) :
    det4 (d4RootOf (wf4Perm g a)) (d4RootOf (wf4Perm g b))
         (d4RootOf (wf4Perm g c)) (d4RootOf (wf4Perm g d)) =
      wf4Det g * det4 (d4RootOf a) (d4RootOf b) (d4RootOf c) (d4RootOf d) :=
  thm_wf4_det4_transformation g a b c d

private theorem te_vec4_cancel_scale2 (u v : Vec4) (h : scaleVec4 2 u = scaleVec4 2 v) : u = v := by
  rcases u with ⟨u0, u1, u2, u3⟩; rcases v with ⟨v0, v1, v2, v3⟩
  simp only [scaleVec4, Prod.mk.injEq] at h
  rcases h with ⟨h0, h1, h2, h3⟩
  have e0 : u0 = v0 := by omega
  have e1 : u1 = v1 := by omega
  have e2 : u2 = v2 := by omega
  have e3 : u3 = v3 := by omega
  subst e0; subst e1; subst e2; subst e3; rfl

private theorem te_mat4Vec_scale2 (M : Mat4) (v : Vec4) :
    mat4Vec M (scaleVec4 2 v) = scaleVec4 2 (mat4Vec M v) := by
  rcases v with ⟨v0, v1, v2, v3⟩
  simp only [mat4Vec, scaleVec4, sum4, coord4, Prod.mk.injEq]
  refine ⟨?_, ?_, ?_, ?_⟩ <;> ring

private theorem te_mat4Vec_scale_mat (s : Int) (M : Mat4) (v : Vec4) :
    mat4Vec (fun i j => s * M i j) v = scaleVec4 s (mat4Vec M v) := by
  rcases v with ⟨v0, v1, v2, v3⟩
  simp only [mat4Vec, scaleVec4, sum4, coord4, Prod.mk.injEq]
  refine ⟨?_, ?_, ?_, ?_⟩ <;> ring

private theorem te_mat4Vec_mul (A B : Mat4) (v : Vec4) :
    mat4Vec (mat4Mul A B) v = mat4Vec A (mat4Vec B v) := by
  rcases v with ⟨v0, v1, v2, v3⟩
  simp only [mat4Vec, mat4Mul, sum4, coord4, Prod.mk.injEq]
  refine ⟨?_, ?_, ?_, ?_⟩ <;> ring

private theorem te_d4RootOf_inj : ∀ x y : Fin 24, d4RootOf x = d4RootOf y → x = y := by
  decide

private theorem te_wf4Perm_mul (g1 g2 : WF4Elem) (a : Fin 24) :
    wf4Perm (wf4Mul g1 g2) a = wf4Perm g1 (wf4Perm g2 a) := by
  have hV : mat4Vec (mat4Mul (wf4Mat2 g1) (wf4Mat2 g2)) (d4RootOf a) =
      scaleVec4 2 (mat4Vec (wf4Mat2 (wf4Mul g1 g2)) (d4RootOf a)) := by
    rw [thm_wf4_semidirect_order_1152.1 g1 g2, te_mat4Vec_scale_mat]
  rw [te_mat4Vec_mul,
      (thm_wf4_action_orthogonal_and_bijective g2).2.2.2.1 a,
      te_mat4Vec_scale2,
      (thm_wf4_action_orthogonal_and_bijective g1).2.2.2.1 _,
      (thm_wf4_action_orthogonal_and_bijective (wf4Mul g1 g2)).2.2.2.1 a] at hV
  exact te_d4RootOf_inj _ _ (te_vec4_cancel_scale2 _ _ (te_vec4_cancel_scale2 _ _ hV.symm))

private theorem te_wf4Perm_id : ∀ a : Fin 24, wf4Perm wf4Id a = a := by
  decide

private theorem te_wf4Mul_assoc (g1 g2 g3 : WF4Elem) :
    wf4Mul (wf4Mul g1 g2) g3 = wf4Mul g1 (wf4Mul g2 g3) := by
  apply thm_wf4_semidirect_order_1152.2.2.2.1
  intro a
  rw [te_wf4Perm_mul, te_wf4Perm_mul, te_wf4Perm_mul, te_wf4Perm_mul]

private theorem te_wf4Mul_id_left (g : WF4Elem) : wf4Mul wf4Id g = g := by
  apply thm_wf4_semidirect_order_1152.2.2.2.1
  intro a; rw [te_wf4Perm_mul, te_wf4Perm_id]

private theorem te_wf4Mul_inv_left (g : WF4Elem) : wf4Mul (wf4Inv g) g = wf4Id := by
  have hS3Inv : ∀ c : Fin 6, s3Mul (s3Inv c) c = ⟨0, by decide⟩ ∧ s3Mul (s3Inv c) ⟨0, by decide⟩ = s3Inv c ∧
      s3Mul ⟨0, by decide⟩ c = c := by decide
  have hWDIdL : ∀ (p : Fin 24) (e : Fin 8), wd4Mul (⟨0, by decide⟩, ⟨0, by decide⟩) (p, e) = (p, e) := by decide
  have hWDIdR : ∀ (p : Fin 24) (e : Fin 8), wd4Mul (p, e) (⟨0, by decide⟩, ⟨0, by decide⟩) = (p, e) := by decide
  have hWDInv : ∀ (p : Fin 24) (e : Fin 8), wd4Mul (wd4Inv (p, e)) (p, e) = (⟨0, by decide⟩, ⟨0, by decide⟩) := by decide
  have hConj0 : ∀ (p : Fin 24) (e : Fin 8), conjS3WD4 ⟨0, by decide⟩ (p, e) = (p, e) := by decide
  have hConjId : ∀ c : Fin 6, conjS3WD4 c (⟨0, by decide⟩, ⟨0, by decide⟩) = (⟨0, by decide⟩, ⟨0, by decide⟩) := by decide
  rcases g with ⟨p, e, c⟩
  let uS : WF4Elem := (⟨0, by decide⟩, ⟨0, by decide⟩, s3Inv c)
  let uD : WF4Elem := ((wd4Inv (p, e)).1, (wd4Inv (p, e)).2, ⟨0, by decide⟩)
  let vD : WF4Elem := (p, e, ⟨0, by decide⟩)
  let vS : WF4Elem := (⟨0, by decide⟩, ⟨0, by decide⟩, c)
  have hInvFac : wf4Inv (p, e, c) = wf4Mul uS uD := by
    unfold wf4Inv wf4Mul uS uD; dsimp only; rw [hWDIdL, (hS3Inv c).2.1]
  have hGFac : (p, e, c) = wf4Mul vD vS := by
    unfold wf4Mul vD vS; dsimp only; rw [hConj0, hWDIdR, (hS3Inv c).2.2]
  have hMid : wf4Mul uD vD = wf4Id := by
    unfold wf4Mul wf4Id uD vD; dsimp only; rw [hConj0, hWDInv]; rfl
  have hEnd : wf4Mul uS vS = wf4Id := by
    unfold wf4Mul wf4Id uS vS; dsimp only; rw [hConjId, hWDIdL, (hS3Inv c).1]
  rw [hInvFac, hGFac, te_wf4Mul_assoc, ← te_wf4Mul_assoc uD vD vS, hMid, te_wf4Mul_id_left, hEnd]

private theorem te_wf4Perm_wf4Inv (g : WF4Elem) (a : Fin 24) :
    wf4Perm (wf4Inv g) a = wf4PermInv g a := by
  have h := te_wf4Perm_mul (wf4Inv g) g (wf4PermInv g a)
  rw [te_wf4Mul_inv_left, te_wf4Perm_id, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).2] at h
  exact h.symm

private theorem te_wf4Det_pm_one (g : WF4Elem) : wf4Det g = 1 ∨ wf4Det g = -1 := by
  unfold wf4Det perm4Det s3Det; split_ifs <;> decide

private theorem te_wf4Det_inv (g : WF4Elem) : wf4Det (wf4Inv g) = wf4Det g := by
  have h : wf4Det (wf4Mul (wf4Inv g) g) = 1 := by rw [te_wf4Mul_inv_left]; decide
  rw [thm_wf4_semidirect_order_1152.2.1] at h
  rcases te_wf4Det_pm_one (wf4Inv g) with h1 | h1 <;> rcases te_wf4Det_pm_one g with h2 | h2 <;>
    rw [h1, h2] at h ⊢ <;> omega

private theorem te_wf4PermInv_opp (g : WF4Elem) (a : Fin 24) :
    wf4PermInv g (oppSlot a) = oppSlot (wf4PermInv g a) := by
  have h := (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.2 (wf4PermInv g a)
  rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).2] at h
  have h2 := congrArg (wf4PermInv g) h
  rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).1] at h2
  exact h2.symm

private theorem te_det4_swap12 (a b c d : Vec4) : det4 b a c d = -det4 a b c d := by
  rcases a with ⟨a0, a1, a2, a3⟩; rcases b with ⟨b0, b1, b2, b3⟩
  rcases c with ⟨c0, c1, c2, c3⟩; rcases d with ⟨d0, d1, d2, d3⟩
  simp only [det4, det4Vecs, det2Int]; ring

def wf4Equiv (g : WF4Elem) : Fin 24 ≃ Fin 24 where
  toFun := wf4Perm g
  invFun := wf4PermInv g
  left_inv := fun a => ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).1
  right_inv := fun a => ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).2

private theorem wf4Perm_injective (g : WF4Elem) {x y : Fin 24} (h : wf4Perm g x = wf4Perm g y) : x = y := by
  have h' := congrArg (wf4PermInv g) h
  rwa [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).1,
       ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 y).1] at h'

private theorem oppSlot_invol (a : Fin 24) : oppSlot (oppSlot a) = a :=
  (thm_24_facets_geometry.2.1 a).1

private theorem dot4_opp_left : ∀ a b : Fin 24, dot4 (d4RootOf (oppSlot a)) (d4RootOf b) = -dot4 (d4RootOf a) (d4RootOf b) := by
  decide

private theorem dot4_opp_both : ∀ a b : Fin 24, dot4 (d4RootOf (oppSlot a)) (d4RootOf (oppSlot b)) = dot4 (d4RootOf a) (d4RootOf b) := by
  decide


/-! ## Section 1: Canonical Orthogonal Pairs, Shells (`Q`, `P`, `R+`, `R-`, `QOpp`), `rotQ`, `rotP`, `uPlusOfP`, `dOfP`, `pOfD` -/

def canonA : Fin 24 := ⟨0, by decide⟩
def canonB : Fin 24 := ⟨1, by decide⟩
def canonC : Fin 24 := ⟨12, by decide⟩

def isOrthPair (a b : Fin 24) : Bool := dot4 (d4RootOf a) (d4RootOf b) == 0

private theorem isOrthPair_self_false : ∀ x : Fin 24, isOrthPair x x = false := by
  decide
def isInQ (a b q : Fin 24) : Bool := dot4 (d4RootOf q) (d4RootOf a) == 1 && dot4 (d4RootOf q) (d4RootOf b) == 1
def isInP (a b p : Fin 24) : Bool := dot4 (d4RootOf p) (d4RootOf a) == 0 && dot4 (d4RootOf p) (d4RootOf b) == 0
def isInRPlus (a b c : Fin 24) : Bool := dot4 (d4RootOf c) (d4RootOf a) == 1 && dot4 (d4RootOf c) (d4RootOf b) == -1
def isInRMinus (a b c : Fin 24) : Bool := dot4 (d4RootOf c) (d4RootOf a) == -1 && dot4 (d4RootOf c) (d4RootOf b) == 1
def isInQOpp (a b d : Fin 24) : Bool := dot4 (d4RootOf d) (d4RootOf a) == -1 && dot4 (d4RootOf d) (d4RootOf b) == -1
def isOuter (a b i : Fin 24) : Bool := !(i == a) && !(i == b) && !isInQ a b i && !isInP a b i

private theorem isInQ_comm (a b q : Fin 24) : isInQ b a q = isInQ a b q := by
  unfold isInQ; exact Bool.and_comm _ _

private theorem isInP_comm (a b p : Fin 24) : isInP b a p = isInP a b p := by
  unfold isInP; exact Bool.and_comm _ _

/-- Explicit proper rotation `u ∈ W(F_4)^+` mapping any slot `a : Fin 24` to `canonA`. -/
def mapTo0Proper : Fin 24 → WF4Elem
  | ⟨0, _⟩  => (⟨0, by decide⟩,  ⟨0, by decide⟩, ⟨0, by decide⟩)
  | ⟨1, _⟩  => (⟨0, by decide⟩,  ⟨2, by decide⟩, ⟨0, by decide⟩)
  | ⟨2, _⟩  => (⟨0, by decide⟩,  ⟨4, by decide⟩, ⟨0, by decide⟩)
  | ⟨3, _⟩  => (⟨0, by decide⟩,  ⟨6, by decide⟩, ⟨0, by decide⟩)
  | ⟨4, _⟩  => (⟨3, by decide⟩,  ⟨0, by decide⟩, ⟨0, by decide⟩)
  | ⟨5, _⟩  => (⟨3, by decide⟩,  ⟨2, by decide⟩, ⟨0, by decide⟩)
  | ⟨6, _⟩  => (⟨3, by decide⟩,  ⟨4, by decide⟩, ⟨0, by decide⟩)
  | ⟨7, _⟩  => (⟨3, by decide⟩,  ⟨6, by decide⟩, ⟨0, by decide⟩)
  | ⟨8, _⟩  => (⟨4, by decide⟩,  ⟨0, by decide⟩, ⟨0, by decide⟩)
  | ⟨9, _⟩  => (⟨4, by decide⟩,  ⟨2, by decide⟩, ⟨0, by decide⟩)
  | ⟨10, _⟩ => (⟨4, by decide⟩,  ⟨4, by decide⟩, ⟨0, by decide⟩)
  | ⟨11, _⟩ => (⟨4, by decide⟩,  ⟨6, by decide⟩, ⟨0, by decide⟩)
  | ⟨12, _⟩ => (⟨8, by decide⟩,  ⟨0, by decide⟩, ⟨0, by decide⟩)
  | ⟨13, _⟩ => (⟨8, by decide⟩,  ⟨2, by decide⟩, ⟨0, by decide⟩)
  | ⟨14, _⟩ => (⟨8, by decide⟩,  ⟨4, by decide⟩, ⟨0, by decide⟩)
  | ⟨15, _⟩ => (⟨8, by decide⟩,  ⟨6, by decide⟩, ⟨0, by decide⟩)
  | ⟨16, _⟩ => (⟨11, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | ⟨17, _⟩ => (⟨11, by decide⟩, ⟨2, by decide⟩, ⟨0, by decide⟩)
  | ⟨18, _⟩ => (⟨11, by decide⟩, ⟨4, by decide⟩, ⟨0, by decide⟩)
  | ⟨19, _⟩ => (⟨11, by decide⟩, ⟨6, by decide⟩, ⟨0, by decide⟩)
  | ⟨20, _⟩ => (⟨16, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | ⟨21, _⟩ => (⟨16, by decide⟩, ⟨2, by decide⟩, ⟨0, by decide⟩)
  | ⟨22, _⟩ => (⟨16, by decide⟩, ⟨4, by decide⟩, ⟨0, by decide⟩)
  | ⟨23, _⟩ => (⟨16, by decide⟩, ⟨6, by decide⟩, ⟨0, by decide⟩)
  | _ => wf4Id

/-- Proper rotation fixing `canonA` and mapping any orthogonal `b` to `canonB`. -/
def mapOrth0To1 (b : Fin 24) : WF4Elem :=
  match b.val with
  | 1  => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 2  => (⟨7, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 20 => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨1, by decide⟩)
  | 21 => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨2, by decide⟩)
  | 22 => (⟨7, by decide⟩, ⟨0, by decide⟩, ⟨2, by decide⟩)
  | 23 => (⟨7, by decide⟩, ⟨0, by decide⟩, ⟨1, by decide⟩)
  | _  => wf4Id

def mapOrthPairToCanon (a b : Fin 24) : WF4Elem :=
  let u := mapTo0Proper a
  wf4Mul (mapOrth0To1 (wf4Perm u b)) u

def stab01Elems : List WF4Elem :=
  [ (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩),
    (⟨1, by decide⟩, ⟨0, by decide⟩, ⟨3, by decide⟩),
    (⟨0, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩),
    (⟨1, by decide⟩, ⟨1, by decide⟩, ⟨3, by decide⟩) ]

/-- Proper rotation in `Stab_{W(F_4)^+}(canonA, canonB)` mapping any `c ∈ R^+(canonA, canonB)` to `canonC = 12`. -/
def mapRPlus01ToCanonC (c : Fin 24) : WF4Elem :=
  match c.val with
  | 12 => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 13 => (⟨0, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩)
  | 16 => (⟨1, by decide⟩, ⟨1, by decide⟩, ⟨3, by decide⟩)
  | 17 => (⟨1, by decide⟩, ⟨0, by decide⟩, ⟨3, by decide⟩)
  | _ => wf4Id

/-- Explicit `W(F_4)^+` witness mapping ANY asymmetric `(0, +1, -1)` triple `(a, b, c)` to `(0, 1, 12)`. -/
def mapAsymTripleToCanon (a b c : Fin 24) : WF4Elem :=
  let g := mapOrthPairToCanon a b
  wf4Mul (mapRPlus01ToCanonC (wf4Perm g c)) g

/-- Explicit proper rotation in `W(F_4)^+` swapping `canonA ↔ b` for ALL 22 non-antipodal `b ∉ {0, 3}`. -/
def swap0With (b : Fin 24) : WF4Elem :=
  match b.val with
  | 1  => (⟨0, by decide⟩, ⟨3, by decide⟩, ⟨0, by decide⟩)
  | 2  | 20 | 21 | 22 | 23 =>
    let v := mapOrth0To1 b
    wf4Mul (wf4Inv v) (wf4Mul (⟨0, by decide⟩, ⟨3, by decide⟩, ⟨0, by decide⟩) v)
  | 4  => (⟨2, by decide⟩,  ⟨0, by decide⟩, ⟨3, by decide⟩)
  | 5  => (⟨2, by decide⟩,  ⟨3, by decide⟩, ⟨3, by decide⟩)
  | 8  => (⟨5, by decide⟩,  ⟨3, by decide⟩, ⟨3, by decide⟩)
  | 9  => (⟨5, by decide⟩,  ⟨1, by decide⟩, ⟨3, by decide⟩)
  | 12 => (⟨14, by decide⟩, ⟨0, by decide⟩, ⟨3, by decide⟩)
  | 13 => (⟨14, by decide⟩, ⟨5, by decide⟩, ⟨3, by decide⟩)
  | 16 => (⟨21, by decide⟩, ⟨5, by decide⟩, ⟨3, by decide⟩)
  | 17 => (⟨21, by decide⟩, ⟨1, by decide⟩, ⟨3, by decide⟩)
  | 6  => (⟨2, by decide⟩,  ⟨4, by decide⟩, ⟨3, by decide⟩)
  | 7  => (⟨2, by decide⟩,  ⟨7, by decide⟩, ⟨3, by decide⟩)
  | 10 => (⟨5, by decide⟩,  ⟨6, by decide⟩, ⟨3, by decide⟩)
  | 11 => (⟨5, by decide⟩,  ⟨4, by decide⟩, ⟨3, by decide⟩)
  | 14 => (⟨14, by decide⟩, ⟨2, by decide⟩, ⟨3, by decide⟩)
  | 15 => (⟨14, by decide⟩, ⟨7, by decide⟩, ⟨3, by decide⟩)
  | 18 => (⟨21, by decide⟩, ⟨6, by decide⟩, ⟨3, by decide⟩)
  | 19 => (⟨21, by decide⟩, ⟨2, by decide⟩, ⟨3, by decide⟩)
  | _  => wf4Id

/-- Proper rotation fixing `canonA` (and `oppSlot canonA`) while swapping orthogonal `(p, q)` perp to `canonA`. -/
def swapAt0 (p q : Fin 24) : WF4Elem :=
  match p.val, q.val with
  | 1, 20 | 20, 1 | 2, 23 | 23, 2 => (⟨1, by decide⟩, ⟨0, by decide⟩, ⟨4, by decide⟩)
  | 1, 21 | 21, 1 | 2, 22 | 22, 2 => (⟨1, by decide⟩, ⟨1, by decide⟩, ⟨5, by decide⟩)
  | 1, 22 | 22, 1 | 2, 21 | 21, 2 => (⟨6, by decide⟩, ⟨1, by decide⟩, ⟨5, by decide⟩)
  | 1, 23 | 23, 1 | 2, 20 | 20, 2 => (⟨6, by decide⟩, ⟨1, by decide⟩, ⟨4, by decide⟩)
  | 20, 21 | 21, 20 | 22, 23 | 23, 22 => (⟨6, by decide⟩, ⟨0, by decide⟩, ⟨3, by decide⟩)
  | 20, 22 | 22, 20 | 21, 23 | 23, 21 => (⟨6, by decide⟩, ⟨1, by decide⟩, ⟨3, by decide⟩)
  | _, _ => wf4Id

private theorem mapTo0Proper_spec :
    (∀ a : Fin 24, wf4Det (mapTo0Proper a) = 1) ∧
    (∀ a : Fin 24, wf4Perm (mapTo0Proper a) a = canonA) := by
  decide

private theorem mapOrth0To1_spec :
    ∀ b : Fin 24, isOrthPair canonA b = true →
      wf4Det (mapOrth0To1 b) = 1 ∧
      wf4Perm (mapOrth0To1 b) canonA = canonA ∧
      wf4Perm (mapOrth0To1 b) b = canonB := by
  decide

private theorem swap0With_spec :
    ∀ b : Fin 24, b ≠ canonA → b ≠ oppSlot canonA →
      wf4Det (swap0With b) = 1 ∧
      wf4Perm (swap0With b) canonA = b ∧
      wf4Perm (swap0With b) b = canonA := by
  decide

private theorem swapAt0_spec :
    ∀ p q : Fin 24,
      dot4 (d4RootOf canonA) (d4RootOf p) = 0 →
      dot4 (d4RootOf canonA) (d4RootOf q) = 0 →
      dot4 (d4RootOf p) (d4RootOf q) = 0 →
      wf4Det (swapAt0 p q) = 1 ∧
      wf4Perm (swapAt0 p q) canonA = canonA ∧
      wf4Perm (swapAt0 p q) p = q ∧
      wf4Perm (swapAt0 p q) q = p := by
  decide

private theorem mapRPlus01ToCanonC_spec :
    ∀ c : Fin 24, isInRPlus canonA canonB c = true →
      wf4Det (mapRPlus01ToCanonC c) = 1 ∧
      wf4Perm (mapRPlus01ToCanonC c) canonA = canonA ∧
      wf4Perm (mapRPlus01ToCanonC c) canonB = canonB ∧
      wf4Perm (mapRPlus01ToCanonC c) c = canonC := by
  decide

private theorem isOrthPair_wf4 (g : WF4Elem) (a b : Fin 24) :
    isOrthPair (wf4Perm g a) (wf4Perm g b) = isOrthPair a b := by
  unfold isOrthPair; rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]

private theorem isInQ_wf4 (g : WF4Elem) (a b q : Fin 24) :
    isInQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) = isInQ a b q := by
  unfold isInQ
  rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1,
      (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]

private theorem isInP_wf4 (g : WF4Elem) (a b p : Fin 24) :
    isInP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) = isInP a b p := by
  unfold isInP
  rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1,
      (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]

private theorem isInRPlus_wf4 (g : WF4Elem) (a b c : Fin 24) :
    isInRPlus (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) = isInRPlus a b c := by
  unfold isInRPlus
  rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1,
      (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]

private theorem isInRMinus_wf4 (g : WF4Elem) (a b c : Fin 24) :
    isInRMinus (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) = isInRMinus a b c := by
  unfold isInRMinus
  rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1,
      (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]

private theorem isInQOpp_wf4 (g : WF4Elem) (a b d : Fin 24) :
    isInQOpp (wf4Perm g a) (wf4Perm g b) (wf4Perm g d) = isInQOpp a b d := by
  unfold isInQOpp
  rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1,
      (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]

private theorem isOuter_wf4 (g : WF4Elem) (a b i : Fin 24) :
    isOuter (wf4Perm g a) (wf4Perm g b) (wf4Perm g i) = isOuter a b i := by
  unfold isOuter
  have hInj : ∀ x y : Fin 24, (wf4Perm g x == wf4Perm g y) = (x == y) := fun x y =>
    Bool.eq_iff_iff.mpr (by simp only [beq_iff_eq]; exact (wf4Equiv g).injective.eq_iff)
  rw [hInj, hInj, isInQ_wf4, isInP_wf4]

private theorem isInQ_wf4_symm (g : WF4Elem) (a b i : Fin 24) :
    isInQ (wf4Perm g a) (wf4Perm g b) i = isInQ a b (wf4PermInv g i) := by
  have h := isInQ_wf4 g a b (wf4PermInv g i)
  rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2] at h; exact h

private theorem isInP_wf4_symm (g : WF4Elem) (a b i : Fin 24) :
    isInP (wf4Perm g a) (wf4Perm g b) i = isInP a b (wf4PermInv g i) := by
  have h := isInP_wf4 g a b (wf4PermInv g i)
  rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2] at h; exact h

private theorem isOuter_wf4_symm (g : WF4Elem) (a b i : Fin 24) :
    isOuter (wf4Perm g a) (wf4Perm g b) i = isOuter a b (wf4PermInv g i) := by
  have h := isOuter_wf4 g a b (wf4PermInv g i)
  rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2] at h; exact h

private theorem mapOrthPairToCanon_spec (a b : Fin 24) (h : isOrthPair a b = true) :
    wf4Det (mapOrthPairToCanon a b) = 1 ∧
    wf4Perm (mapOrthPairToCanon a b) a = canonA ∧
    wf4Perm (mapOrthPairToCanon a b) b = canonB := by
  unfold mapOrthPairToCanon
  set u := mapTo0Proper a
  have hOrth : isOrthPair canonA (wf4Perm u b) = true := by
    unfold isOrthPair at h ⊢
    rw [← mapTo0Proper_spec.2 a, (thm_wf4_action_orthogonal_and_bijective u).2.2.2.2.1]; exact h
  obtain ⟨hDetV, hV0, hVb⟩ := mapOrth0To1_spec (wf4Perm u b) hOrth
  refine ⟨?_, ?_, ?_⟩
  · rw [thm_wf4_semidirect_order_1152.2.1, hDetV, mapTo0Proper_spec.1 a]; decide
  · rw [te_wf4Perm_mul, mapTo0Proper_spec.2 a, hV0]
  · rw [te_wf4Perm_mul, hVb]

private theorem mapAsymTripleToCanon_spec (a b c : Fin 24)
    (hab : isOrthPair a b = true) (hc : isInRPlus a b c = true) :
    wf4Det (mapAsymTripleToCanon a b c) = 1 ∧
    wf4Perm (mapAsymTripleToCanon a b c) a = canonA ∧
    wf4Perm (mapAsymTripleToCanon a b c) b = canonB ∧
    wf4Perm (mapAsymTripleToCanon a b c) c = canonC := by
  unfold mapAsymTripleToCanon
  set g := mapOrthPairToCanon a b
  obtain ⟨hDetG, hGa, hGb⟩ := mapOrthPairToCanon_spec a b hab
  have hc0 : isInRPlus canonA canonB (wf4Perm g c) = true := by
    rw [← hGa, ← hGb, isInRPlus_wf4]; exact hc
  obtain ⟨hDetS, hSa, hSb, hSc⟩ := mapRPlus01ToCanonC_spec (wf4Perm g c) hc0
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [thm_wf4_semidirect_order_1152.2.1, hDetS, hDetG]; decide
  · rw [te_wf4Perm_mul, hGa, hSa]
  · rw [te_wf4Perm_mul, hGb, hSb]
  · rw [te_wf4Perm_mul, hSc]

private theorem stab01_c4_characterization (g : WF4Elem) :
    (wf4Det g = 1 ∧ wf4Perm g canonA = canonA ∧ wf4Perm g canonB = canonB) ↔ g ∈ stab01Elems := by
  have hPairEven : ∀ (e : Fin 8) (x : Fin 24), (evenSignSlot e x).val / 4 = x.val / 4 := by decide
  have hPermDisj : ∀ p : Fin 24,
      (perm4Slot p ⟨0, by decide⟩).val / 4 ≠ (perm4Slot p ⟨20, by decide⟩).val / 4 ∧
      (perm4Slot p ⟨0, by decide⟩).val / 4 ≠ (perm4Slot p ⟨21, by decide⟩).val / 4 := by decide
  have hS3Vals :
      (s3Slot ⟨1, by decide⟩ canonA = ⟨0, by decide⟩ ∧ s3Slot ⟨1, by decide⟩ canonB = ⟨21, by decide⟩) ∧
      (s3Slot ⟨2, by decide⟩ canonA = ⟨0, by decide⟩ ∧ s3Slot ⟨2, by decide⟩ canonB = ⟨20, by decide⟩) ∧
      (s3Slot ⟨4, by decide⟩ canonA = ⟨0, by decide⟩ ∧ s3Slot ⟨4, by decide⟩ canonB = ⟨20, by decide⟩) ∧
      (s3Slot ⟨5, by decide⟩ canonA = ⟨0, by decide⟩ ∧ s3Slot ⟨5, by decide⟩ canonB = ⟨21, by decide⟩) := by
    decide
  have hStabC : ∀ x ∈ stab01Elems, x.2.2 = ⟨0, by decide⟩ ∨ x.2.2 = ⟨3, by decide⟩ := by
    intro x hx
    simp only [stab01Elems, List.mem_cons, List.not_mem_nil, or_false] at hx
    rcases hx with rfl | rfl | rfl | rfl <;> simp
  have hC0 : ∀ (p : Fin 24) (e : Fin 8),
      (wf4Det (p, e, ⟨0, by decide⟩) = 1 ∧
       wf4Perm (p, e, ⟨0, by decide⟩) canonA = canonA ∧
       wf4Perm (p, e, ⟨0, by decide⟩) canonB = canonB) ↔
      (p, e, (⟨0, by decide⟩ : Fin 6)) ∈ stab01Elems := by decide
  have hC3 : ∀ (p : Fin 24) (e : Fin 8),
      (wf4Det (p, e, ⟨3, by decide⟩) = 1 ∧
       wf4Perm (p, e, ⟨3, by decide⟩) canonA = canonA ∧
       wf4Perm (p, e, ⟨3, by decide⟩) canonB = canonB) ↔
      (p, e, (⟨3, by decide⟩ : Fin 6)) ∈ stab01Elems := by decide
  rcases g with ⟨p, e, c⟩
  match c with
  | ⟨0, _⟩ => exact hC0 p e
  | ⟨3, _⟩ => exact hC3 p e
  | ⟨1, _⟩ =>
    constructor
    · rintro ⟨_, h0, h1⟩
      have d0 := congrArg (fun x : Fin 24 => x.val / 4) h0
      have d1 := congrArg (fun x : Fin 24 => x.val / 4) h1
      simp only [wf4Perm, hS3Vals.1.1, hS3Vals.1.2, hPairEven] at d0 d1
      exact absurd (d0.trans d1.symm) (hPermDisj p).2
    · intro hMem; rcases hStabC _ hMem with h | h <;> cases h
  | ⟨2, _⟩ =>
    constructor
    · rintro ⟨_, h0, h1⟩
      have d0 := congrArg (fun x : Fin 24 => x.val / 4) h0
      have d1 := congrArg (fun x : Fin 24 => x.val / 4) h1
      simp only [wf4Perm, hS3Vals.2.1.1, hS3Vals.2.1.2, hPairEven] at d0 d1
      exact absurd (d0.trans d1.symm) (hPermDisj p).1
    · intro hMem; rcases hStabC _ hMem with h | h <;> cases h
  | ⟨4, _⟩ =>
    constructor
    · rintro ⟨_, h0, h1⟩
      have d0 := congrArg (fun x : Fin 24 => x.val / 4) h0
      have d1 := congrArg (fun x : Fin 24 => x.val / 4) h1
      simp only [wf4Perm, hS3Vals.2.2.1.1, hS3Vals.2.2.1.2, hPairEven] at d0 d1
      exact absurd (d0.trans d1.symm) (hPermDisj p).1
    · intro hMem; rcases hStabC _ hMem with h | h <;> cases h
  | ⟨5, _⟩ =>
    constructor
    · rintro ⟨_, h0, h1⟩
      have d0 := congrArg (fun x : Fin 24 => x.val / 4) h0
      have d1 := congrArg (fun x : Fin 24 => x.val / 4) h1
      simp only [wf4Perm, hS3Vals.2.2.2.1, hS3Vals.2.2.2.2, hPairEven] at d0 d1
      exact absurd (d0.trans d1.symm) (hPermDisj p).2
    · intro hMem; rcases hStabC _ hMem with h | h <;> cases h

/-! ### Canonical `rotQ`, `rotP`, `qNorth`, `isPerpQ`, `uPlusOfP`, `dOfP`, `pOfD` -/

def findFirst24 (pred : Fin 24 → Bool) (fallback : Fin 24) : Fin 24 :=
  ((List.finRange 24).find? pred).getD fallback

private theorem findFirst24_unique (pred : Fin 24 → Bool) (fallback x0 : Fin 24)
    (hx : pred x0 = true) (huniq : ∀ y : Fin 24, pred y = true → y = x0) :
    findFirst24 pred fallback = x0 := by
  unfold findFirst24
  cases hf : (List.finRange 24).find? pred with
  | none => exact absurd hx (List.find?_eq_none.mp hf x0 (List.mem_finRange x0))
  | some y => simp only [Option.getD_some]; exact huniq y (List.find?_some hf)

def rotQ (a b q : Fin 24) : Fin 24 :=
  if isOrthPair a b && isInQ a b q then
    findFirst24 (fun q' => isInQ a b q' && decide (det4 (d4RootOf a) (d4RootOf b) (d4RootOf q) (d4RootOf q') = 2)) q
  else q

def rotQInv (a b q : Fin 24) : Fin 24 := rotQ a b (rotQ a b (rotQ a b q))

def rotP (a b p : Fin 24) : Fin 24 :=
  if isOrthPair a b && isInP a b p then
    findFirst24 (fun p' => isInP a b p' && decide (det4 (d4RootOf a) (d4RootOf b) (d4RootOf p) (d4RootOf p') = 4)) p
  else p

def rotPInv (a b p : Fin 24) : Fin 24 := rotP a b (rotP a b (rotP a b p))

def qNorth (a b p : Fin 24) : Fin 24 :=
  if isOrthPair a b && isInP a b p then
    findFirst24 (fun q => isInQ a b q &&
      decide (dot4 (d4RootOf p) (d4RootOf q) = 1 ∧ dot4 (d4RootOf p) (d4RootOf (rotQ a b q)) = 1)) p
  else p

def isPerpQ (a b p q : Fin 24) : Bool :=
  isOrthPair a b && isInP a b p && isInQ a b q &&
    (q == qNorth a b p || q == rotQ a b (rotQ a b (qNorth a b p)))

/-- Canonical `W(F_4)^+`-equivariant bijection `u^+ : P(a, b) → R^+(a, b)`, defined as `qNorth a (oppSlot b) p`. -/
def uPlusOfP (a b p : Fin 24) : Fin 24 := qNorth a (oppSlot b) p

/-- Canonical `W(F_4)^+`-equivariant bijection `d : P(a, b) → opp(Q(a, b))`, defined as `oppSlot (qNorth a b p)`. -/
def dOfP (a b p : Fin 24) : Fin 24 := oppSlot (qNorth a b p)

/-- Explicit `W(F_4)^+`-equivariant inverse `pOfD : opp(Q(a, b)) → P(a, b)` of `dOfP`. -/
def pOfD (a b d : Fin 24) : Fin 24 :=
  if isOrthPair a b && isInQOpp a b d then
    findFirst24 (fun p => isInP a b p && (dOfP a b p == d)) d
  else d

private theorem canon_rotQ_unique :
    ∀ q : Fin 24, isInQ canonA canonB q = true →
      isInQ canonA canonB (rotQ canonA canonB q) = true ∧
      det4 (d4RootOf canonA) (d4RootOf canonB) (d4RootOf q) (d4RootOf (rotQ canonA canonB q)) = 2 ∧
      (∀ q' : Fin 24, isInQ canonA canonB q' = true →
        det4 (d4RootOf canonA) (d4RootOf canonB) (d4RootOf q) (d4RootOf q') = 2 →
        q' = rotQ canonA canonB q) := by
  decide

private theorem canon_rotP_unique :
    ∀ p : Fin 24, isInP canonA canonB p = true →
      isInP canonA canonB (rotP canonA canonB p) = true ∧
      det4 (d4RootOf canonA) (d4RootOf canonB) (d4RootOf p) (d4RootOf (rotP canonA canonB p)) = 4 ∧
      (∀ p' : Fin 24, isInP canonA canonB p' = true →
        det4 (d4RootOf canonA) (d4RootOf canonB) (d4RootOf p) (d4RootOf p') = 4 →
        p' = rotP canonA canonB p) := by
  decide

private theorem rotQ_spec (a b q : Fin 24) (hab : isOrthPair a b = true) (hq : isInQ a b q = true) :
    isInQ a b (rotQ a b q) = true ∧
    det4 (d4RootOf a) (d4RootOf b) (d4RootOf q) (d4RootOf (rotQ a b q)) = 2 ∧
    (∀ q' : Fin 24, isInQ a b q' = true →
      det4 (d4RootOf a) (d4RootOf b) (d4RootOf q) (d4RootOf q') = 2 → q' = rotQ a b q) := by
  set g := mapOrthPairToCanon a b
  obtain ⟨hDet, hA, hB⟩ := mapOrthPairToCanon_spec a b hab
  have hq0 : isInQ canonA canonB (wf4Perm g q) = true := by rw [← hA, ← hB, isInQ_wf4]; exact hq
  obtain ⟨hIn0, hDet0, hUniq0⟩ := canon_rotQ_unique (wf4Perm g q) hq0
  set x0 := wf4PermInv g (rotQ canonA canonB (wf4Perm g q))
  have hx0_in : isInQ a b x0 = true := by
    have := isInQ_wf4 g a b x0; rw [hA, hB, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2] at this
    exact this.symm.trans hIn0
  have hx0_det : det4 (d4RootOf a) (d4RootOf b) (d4RootOf q) (d4RootOf x0) = 2 := by
    have hd := te_det4_wf4 g a b q x0
    rw [hA, hB, hDet, one_mul, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2] at hd
    exact hd.symm.trans hDet0
  have hx0_uniq : ∀ q' : Fin 24, isInQ a b q' = true →
      det4 (d4RootOf a) (d4RootOf b) (d4RootOf q) (d4RootOf q') = 2 → q' = x0 := by
    intro q' hq' hd'
    have hq'0 : isInQ canonA canonB (wf4Perm g q') = true := by rw [← hA, ← hB, isInQ_wf4]; exact hq'
    have hd'0 : det4 (d4RootOf canonA) (d4RootOf canonB) (d4RootOf (wf4Perm g q)) (d4RootOf (wf4Perm g q')) = 2 := by
      rw [← hA, ← hB, te_det4_wf4 g, hDet, one_mul]; exact hd'
    have hInv := congrArg (wf4PermInv g) (hUniq0 (wf4Perm g q') hq'0 hd'0)
    rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 q').1] at hInv; exact hInv
  have hRotEq : rotQ a b q = x0 := by
    unfold rotQ; rw [hab, hq]; simp only [Bool.and_self, ↓reduceIte]
    exact findFirst24_unique _ q x0 (by simp only [hx0_in, hx0_det, decide_true, Bool.and_self])
      (fun y hy => by simp only [Bool.and_eq_true, decide_eq_true_eq] at hy; exact hx0_uniq y hy.1 hy.2)
  rw [hRotEq]; exact ⟨hx0_in, hx0_det, hx0_uniq⟩

private theorem rotP_spec (a b p : Fin 24) (hab : isOrthPair a b = true) (hp : isInP a b p = true) :
    isInP a b (rotP a b p) = true ∧
    det4 (d4RootOf a) (d4RootOf b) (d4RootOf p) (d4RootOf (rotP a b p)) = 4 ∧
    (∀ p' : Fin 24, isInP a b p' = true →
      det4 (d4RootOf a) (d4RootOf b) (d4RootOf p) (d4RootOf p') = 4 → p' = rotP a b p) := by
  set g := mapOrthPairToCanon a b
  obtain ⟨hDet, hA, hB⟩ := mapOrthPairToCanon_spec a b hab
  have hp0 : isInP canonA canonB (wf4Perm g p) = true := by rw [← hA, ← hB, isInP_wf4]; exact hp
  obtain ⟨hIn0, hDet0, hUniq0⟩ := canon_rotP_unique (wf4Perm g p) hp0
  set x0 := wf4PermInv g (rotP canonA canonB (wf4Perm g p))
  have hx0_in : isInP a b x0 = true := by
    have := isInP_wf4 g a b x0; rw [hA, hB, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2] at this
    exact this.symm.trans hIn0
  have hx0_det : det4 (d4RootOf a) (d4RootOf b) (d4RootOf p) (d4RootOf x0) = 4 := by
    have hd := te_det4_wf4 g a b p x0
    rw [hA, hB, hDet, one_mul, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2] at hd
    exact hd.symm.trans hDet0
  have hx0_uniq : ∀ p' : Fin 24, isInP a b p' = true →
      det4 (d4RootOf a) (d4RootOf b) (d4RootOf p) (d4RootOf p') = 4 → p' = x0 := by
    intro p' hp' hd'
    have hp'0 : isInP canonA canonB (wf4Perm g p') = true := by rw [← hA, ← hB, isInP_wf4]; exact hp'
    have hd'0 : det4 (d4RootOf canonA) (d4RootOf canonB) (d4RootOf (wf4Perm g p)) (d4RootOf (wf4Perm g p')) = 4 := by
      rw [← hA, ← hB, te_det4_wf4 g, hDet, one_mul]; exact hd'
    have hInv := congrArg (wf4PermInv g) (hUniq0 (wf4Perm g p') hp'0 hd'0)
    rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 p').1] at hInv; exact hInv
  have hRotEq : rotP a b p = x0 := by
    unfold rotP; rw [hab, hp]; simp only [Bool.and_self, ↓reduceIte]
    exact findFirst24_unique _ p x0 (by simp only [hx0_in, hx0_det, decide_true, Bool.and_self])
      (fun y hy => by simp only [Bool.and_eq_true, decide_eq_true_eq] at hy; exact hx0_uniq y hy.1 hy.2)
  rw [hRotEq]; exact ⟨hx0_in, hx0_det, hx0_uniq⟩

private theorem rotQ_equivariant (g : WF4Elem) (hg : wf4Det g = 1) (a b q : Fin 24) :
    wf4Perm g (rotQ a b q) = rotQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) := by
  by_cases hCond : isOrthPair a b = true ∧ isInQ a b q = true
  · obtain ⟨hab, hq⟩ := hCond
    obtain ⟨hIn, hDet, _⟩ := rotQ_spec a b q hab hq
    have hab' : isOrthPair (wf4Perm g a) (wf4Perm g b) = true := by rw [isOrthPair_wf4]; exact hab
    have hq' : isInQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) = true := by rw [isInQ_wf4]; exact hq
    have hIn' : isInQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g (rotQ a b q)) = true := by rw [isInQ_wf4]; exact hIn
    have hDet' : det4 (d4RootOf (wf4Perm g a)) (d4RootOf (wf4Perm g b))
        (d4RootOf (wf4Perm g q)) (d4RootOf (wf4Perm g (rotQ a b q))) = 2 := by
      rw [te_det4_wf4 g, hg, one_mul]; exact hDet
    exact (rotQ_spec (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) hab' hq').2.2 _ hIn' hDet'
  · have hFalse : (isOrthPair a b && isInQ a b q) = false := by
      cases h1 : isOrthPair a b <;> cases h2 : isInQ a b q <;> simp_all
    have hFalse' : (isOrthPair (wf4Perm g a) (wf4Perm g b) && isInQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g q)) = false := by
      rw [isOrthPair_wf4, isInQ_wf4]; exact hFalse
    unfold rotQ; rw [hFalse, hFalse']; rfl

private theorem rotP_equivariant (g : WF4Elem) (hg : wf4Det g = 1) (a b p : Fin 24) :
    wf4Perm g (rotP a b p) = rotP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) := by
  by_cases hCond : isOrthPair a b = true ∧ isInP a b p = true
  · obtain ⟨hab, hp⟩ := hCond
    obtain ⟨hIn, hDet, _⟩ := rotP_spec a b p hab hp
    have hab' : isOrthPair (wf4Perm g a) (wf4Perm g b) = true := by rw [isOrthPair_wf4]; exact hab
    have hp' : isInP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) = true := by rw [isInP_wf4]; exact hp
    have hIn' : isInP (wf4Perm g a) (wf4Perm g b) (wf4Perm g (rotP a b p)) = true := by rw [isInP_wf4]; exact hIn
    have hDet' : det4 (d4RootOf (wf4Perm g a)) (d4RootOf (wf4Perm g b))
        (d4RootOf (wf4Perm g p)) (d4RootOf (wf4Perm g (rotP a b p))) = 4 := by
      rw [te_det4_wf4 g, hg, one_mul]; exact hDet
    exact (rotP_spec (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) hab' hp').2.2 _ hIn' hDet'
  · have hFalse : (isOrthPair a b && isInP a b p) = false := by
      cases h1 : isOrthPair a b <;> cases h2 : isInP a b p <;> simp_all
    have hFalse' : (isOrthPair (wf4Perm g a) (wf4Perm g b) && isInP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p)) = false := by
      rw [isOrthPair_wf4, isInP_wf4]; exact hFalse
    unfold rotP; rw [hFalse, hFalse']; rfl

private theorem rotQInv_equivariant (g : WF4Elem) (hg : wf4Det g = 1) (a b q : Fin 24) :
    wf4Perm g (rotQInv a b q) = rotQInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) := by
  unfold rotQInv; rw [rotQ_equivariant g hg, rotQ_equivariant g hg, rotQ_equivariant g hg]

private theorem rotPInv_equivariant (g : WF4Elem) (hg : wf4Det g = 1) (a b p : Fin 24) :
    wf4Perm g (rotPInv a b p) = rotPInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) := by
  unfold rotPInv; rw [rotP_equivariant g hg, rotP_equivariant g hg, rotP_equivariant g hg]

private theorem canon_qNorth_unique :
    ∀ p : Fin 24, isInP canonA canonB p = true →
      isInQ canonA canonB (qNorth canonA canonB p) = true ∧
      dot4 (d4RootOf p) (d4RootOf (qNorth canonA canonB p)) = 1 ∧
      dot4 (d4RootOf p) (d4RootOf (rotQ canonA canonB (qNorth canonA canonB p))) = 1 ∧
      (∀ q : Fin 24, isInQ canonA canonB q = true →
        dot4 (d4RootOf p) (d4RootOf q) = 1 →
        dot4 (d4RootOf p) (d4RootOf (rotQ canonA canonB q)) = 1 →
        q = qNorth canonA canonB p) := by
  decide

private theorem qNorth_spec (a b p : Fin 24) (hab : isOrthPair a b = true) (hp : isInP a b p = true) :
    isInQ a b (qNorth a b p) = true ∧
    dot4 (d4RootOf p) (d4RootOf (qNorth a b p)) = 1 ∧
    dot4 (d4RootOf p) (d4RootOf (rotQ a b (qNorth a b p))) = 1 ∧
    (∀ q : Fin 24, isInQ a b q = true →
      dot4 (d4RootOf p) (d4RootOf q) = 1 →
      dot4 (d4RootOf p) (d4RootOf (rotQ a b q)) = 1 → q = qNorth a b p) := by
  set g := mapOrthPairToCanon a b
  obtain ⟨hDet, hA, hB⟩ := mapOrthPairToCanon_spec a b hab
  have hp0 : isInP canonA canonB (wf4Perm g p) = true := by rw [← hA, ← hB, isInP_wf4]; exact hp
  obtain ⟨hIn0, hD10, hD20, hUniq0⟩ := canon_qNorth_unique (wf4Perm g p) hp0
  set x0 := wf4PermInv g (qNorth canonA canonB (wf4Perm g p))
  have hgx0 : wf4Perm g x0 = qNorth canonA canonB (wf4Perm g p) :=
    ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2
  have hx0_in : isInQ a b x0 = true := by
    have := isInQ_wf4 g a b x0; rw [hA, hB, hgx0] at this; exact this.symm.trans hIn0
  have hx0_d1 : dot4 (d4RootOf p) (d4RootOf x0) = 1 := by
    rw [← (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1 p x0, hgx0]; exact hD10
  have hx0_d2 : dot4 (d4RootOf p) (d4RootOf (rotQ a b x0)) = 1 := by
    rw [← (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1 p (rotQ a b x0),
        rotQ_equivariant g hDet, hA, hB, hgx0]; exact hD20
  have hx0_uniq : ∀ q : Fin 24, isInQ a b q = true →
      dot4 (d4RootOf p) (d4RootOf q) = 1 →
      dot4 (d4RootOf p) (d4RootOf (rotQ a b q)) = 1 → q = x0 := by
    intro q hq hd1 hd2
    have hq0 : isInQ canonA canonB (wf4Perm g q) = true := by rw [← hA, ← hB, isInQ_wf4]; exact hq
    have hd10 : dot4 (d4RootOf (wf4Perm g p)) (d4RootOf (wf4Perm g q)) = 1 := by
      rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]; exact hd1
    have hd20 : dot4 (d4RootOf (wf4Perm g p)) (d4RootOf (rotQ canonA canonB (wf4Perm g q))) = 1 := by
      rw [← hA, ← hB, ← rotQ_equivariant g hDet, (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]; exact hd2
    have hInv := congrArg (wf4PermInv g) (hUniq0 (wf4Perm g q) hq0 hd10 hd20)
    rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 q).1] at hInv; exact hInv
  have hEqQN : qNorth a b p = x0 := by
    unfold qNorth; rw [hab, hp]; simp only [Bool.and_self, ↓reduceIte]
    exact findFirst24_unique _ p x0
      (by simp only [hx0_in, hx0_d1, hx0_d2, and_self, decide_true, Bool.and_self])
      (fun y hy => by simp only [Bool.and_eq_true, decide_eq_true_eq] at hy; exact hx0_uniq y hy.1 hy.2.1 hy.2.2)
  rw [hEqQN]; exact ⟨hx0_in, hx0_d1, hx0_d2, hx0_uniq⟩

private theorem qNorth_equivariant (g : WF4Elem) (hg : wf4Det g = 1) (a b p : Fin 24) :
    wf4Perm g (qNorth a b p) = qNorth (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) := by
  by_cases hCond : isOrthPair a b = true ∧ isInP a b p = true
  · obtain ⟨hab, hp⟩ := hCond
    obtain ⟨hIn, hd1, hd2, _⟩ := qNorth_spec a b p hab hp
    have hab' : isOrthPair (wf4Perm g a) (wf4Perm g b) = true := by rw [isOrthPair_wf4]; exact hab
    have hp' : isInP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) = true := by rw [isInP_wf4]; exact hp
    have hIn' : isInQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g (qNorth a b p)) = true := by rw [isInQ_wf4]; exact hIn
    have hd1' : dot4 (d4RootOf (wf4Perm g p)) (d4RootOf (wf4Perm g (qNorth a b p))) = 1 := by
      rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]; exact hd1
    have hd2' : dot4 (d4RootOf (wf4Perm g p)) (d4RootOf (rotQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g (qNorth a b p)))) = 1 := by
      rw [← rotQ_equivariant g hg, (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]; exact hd2
    exact (qNorth_spec (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) hab' hp').2.2.2 _ hIn' hd1' hd2'
  · have hFalse : (isOrthPair a b && isInP a b p) = false := by
      cases h1 : isOrthPair a b <;> cases h2 : isInP a b p <;> simp_all
    have hFalse' : (isOrthPair (wf4Perm g a) (wf4Perm g b) && isInP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p)) = false := by
      rw [isOrthPair_wf4, isInP_wf4]; exact hFalse
    unfold qNorth; rw [hFalse, hFalse']; rfl

private theorem isPerpQ_equivariant (g : WF4Elem) (hg : wf4Det g = 1) (a b p q : Fin 24) :
    isPerpQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) (wf4Perm g q) = isPerpQ a b p q := by
  unfold isPerpQ
  rw [isOrthPair_wf4, isInP_wf4, isInQ_wf4, ← qNorth_equivariant g hg,
      ← rotQ_equivariant g hg, ← rotQ_equivariant g hg]
  have hInj : ∀ x y : Fin 24, (wf4Perm g x == wf4Perm g y) = (x == y) := fun x y =>
    Bool.eq_iff_iff.mpr (by simp only [beq_iff_eq]; exact (wf4Equiv g).injective.eq_iff)
  rw [hInj, hInj]

private theorem uPlusOfP_equivariant (g : WF4Elem) (hg : wf4Det g = 1) (a b p : Fin 24) :
    wf4Perm g (uPlusOfP a b p) = uPlusOfP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) := by
  unfold uPlusOfP
  rw [qNorth_equivariant g hg, (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.2]

private theorem dOfP_equivariant (g : WF4Elem) (hg : wf4Det g = 1) (a b p : Fin 24) :
    wf4Perm g (dOfP a b p) = dOfP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) := by
  unfold dOfP
  rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.2, qNorth_equivariant g hg]

-- Split canonical finite checks into small `decide` lemmas (keeps `maxSynthPendingDepth = 3` happy!)
private theorem canon_uPlus_dOfP_props :
    ∀ p : Fin 24, isInP canonA canonB p = true →
      isInRPlus canonA canonB (uPlusOfP canonA canonB p) = true ∧
      isInQOpp canonA canonB (dOfP canonA canonB p) = true ∧
      isOuter canonA canonB (uPlusOfP canonA canonB p) = true ∧
      isOuter canonA canonB (dOfP canonA canonB p) = true := by
  decide

private theorem canon_uPlus_dOfP_distinct :
    ∀ p : Fin 24, isInP canonA canonB p = true →
      pOfD canonA canonB (dOfP canonA canonB p) = p ∧
      uPlusOfP canonA canonB p ≠ p ∧
      dOfP canonA canonB p ≠ p ∧
      uPlusOfP canonA canonB p ≠ dOfP canonA canonB p := by
  decide

private theorem canon_pOfD_unique :
    ∀ d : Fin 24, isInQOpp canonA canonB d = true →
      isInP canonA canonB (pOfD canonA canonB d) = true ∧
      dOfP canonA canonB (pOfD canonA canonB d) = d ∧
      (∀ p' : Fin 24, isInP canonA canonB p' = true → dOfP canonA canonB p' = d → p' = pOfD canonA canonB d) := by
  decide

private theorem canon_rot_laws :
    (∀ q : Fin 24, rotQ canonA canonB (rotQ canonA canonB (rotQ canonA canonB (rotQ canonA canonB q))) = q) ∧
    (∀ p : Fin 24, rotP canonA canonB (rotP canonA canonB (rotP canonA canonB (rotP canonA canonB p))) = p) ∧
    (∀ q : Fin 24, isInQ canonA canonB q = true → rotQ canonB canonA q = rotQInv canonA canonB q) ∧
    (∀ p : Fin 24, isInP canonA canonB p = true → rotP canonB canonA p = rotPInv canonA canonB p) := by
  decide

private theorem canon_perp_laws :
    (∀ p q : Fin 24, isPerpQ canonA canonB (rotP canonA canonB p) (rotQ canonA canonB q) = isPerpQ canonA canonB p q) ∧
    (∀ p q : Fin 24, isPerpQ canonA canonB p (rotQ canonA canonB (rotQ canonA canonB q)) = isPerpQ canonA canonB p q) := by
  decide

private theorem canon_shell_disjoint_1 :
    ∀ x : Fin 24,
      ¬ ((x = canonA ∨ x = canonB) ∧ isInQ canonA canonB x = true) ∧
      ¬ ((x = canonA ∨ x = canonB) ∧ isInP canonA canonB x = true) ∧
      ¬ (isInQ canonA canonB x = true ∧ isInP canonA canonB x = true) := by
  decide

private theorem canon_shell_disjoint_2 :
    ∀ x : Fin 24,
      ¬ (isInRPlus canonA canonB x = true ∧ isInRMinus canonA canonB x = true) ∧
      ¬ (isInRPlus canonA canonB x = true ∧ isInQOpp canonA canonB x = true) ∧
      ¬ (isInRMinus canonA canonB x = true ∧ isInQOpp canonA canonB x = true) := by
  decide

private theorem canon_shell_outer :
    ∀ x : Fin 24,
      (isInRPlus canonA canonB x = true → isOuter canonA canonB x = true) ∧
      (isInRMinus canonA canonB x = true → isOuter canonA canonB x = true) ∧
      (isInQOpp canonA canonB x = true → isOuter canonA canonB x = true) := by
  decide

private theorem pOfD_spec (a b d : Fin 24) (hab : isOrthPair a b = true) (hd : isInQOpp a b d = true) :
    isInP a b (pOfD a b d) = true ∧
    dOfP a b (pOfD a b d) = d ∧
    (∀ p' : Fin 24, isInP a b p' = true → dOfP a b p' = d → p' = pOfD a b d) := by
  set g := mapOrthPairToCanon a b
  obtain ⟨hDet, hA, hB⟩ := mapOrthPairToCanon_spec a b hab
  have hd0 : isInQOpp canonA canonB (wf4Perm g d) = true := by rw [← hA, ← hB, isInQOpp_wf4]; exact hd
  obtain ⟨hIn0, hD0, hU0⟩ := canon_pOfD_unique (wf4Perm g d) hd0
  set p0 := wf4PermInv g (pOfD canonA canonB (wf4Perm g d))
  have hgp0 : wf4Perm g p0 = pOfD canonA canonB (wf4Perm g d) :=
    ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2
  have hp0_in : isInP a b p0 = true := by
    have := isInP_wf4 g a b p0; rw [hA, hB, hgp0] at this; exact this.symm.trans hIn0
  have hp0_d : dOfP a b p0 = d := by
    apply (wf4Equiv g).injective
    change wf4Perm g (dOfP a b p0) = wf4Perm g d
    rw [dOfP_equivariant g hDet, hA, hB, hgp0]; exact hD0
  have hp0_uniq : ∀ p' : Fin 24, isInP a b p' = true → dOfP a b p' = d → p' = p0 := by
    intro p' hp' hdp'
    have hp'0 : isInP canonA canonB (wf4Perm g p') = true := by rw [← hA, ← hB, isInP_wf4]; exact hp'
    have hdp'0 : dOfP canonA canonB (wf4Perm g p') = wf4Perm g d := by
      rw [← hA, ← hB, ← dOfP_equivariant g hDet, hdp']
    have hEq := congrArg (wf4PermInv g) (hU0 (wf4Perm g p') hp'0 hdp'0)
    rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 p').1] at hEq; exact hEq
  have hEq : pOfD a b d = p0 := by
    unfold pOfD; rw [hab, hd]; simp only [Bool.and_self, ↓reduceIte]
    exact findFirst24_unique _ d p0 (by simp only [hp0_in, hp0_d, beq_self_eq_true, Bool.and_self])
      (fun y hy => by simp only [Bool.and_eq_true, beq_iff_eq] at hy; exact hp0_uniq y hy.1 hy.2)
  rw [hEq]; exact ⟨hp0_in, hp0_d, hp0_uniq⟩

private theorem pOfD_equivariant (g : WF4Elem) (hg : wf4Det g = 1) (a b d : Fin 24) :
    wf4Perm g (pOfD a b d) = pOfD (wf4Perm g a) (wf4Perm g b) (wf4Perm g d) := by
  by_cases hCond : isOrthPair a b = true ∧ isInQOpp a b d = true
  · obtain ⟨hab, hd⟩ := hCond
    obtain ⟨hIn, hD, _⟩ := pOfD_spec a b d hab hd
    have hab' : isOrthPair (wf4Perm g a) (wf4Perm g b) = true := by rw [isOrthPair_wf4]; exact hab
    have hd' : isInQOpp (wf4Perm g a) (wf4Perm g b) (wf4Perm g d) = true := by rw [isInQOpp_wf4]; exact hd
    have hIn' : isInP (wf4Perm g a) (wf4Perm g b) (wf4Perm g (pOfD a b d)) = true := by rw [isInP_wf4]; exact hIn
    have hD' : dOfP (wf4Perm g a) (wf4Perm g b) (wf4Perm g (pOfD a b d)) = wf4Perm g d := by
      rw [← dOfP_equivariant g hg, hD]
    exact (pOfD_spec (wf4Perm g a) (wf4Perm g b) (wf4Perm g d) hab' hd').2.2 _ hIn' hD'
  · have hFalse : (isOrthPair a b && isInQOpp a b d) = false := by
      cases h1 : isOrthPair a b <;> cases h2 : isInQOpp a b d <;> simp_all
    have hFalse' : (isOrthPair (wf4Perm g a) (wf4Perm g b) && isInQOpp (wf4Perm g a) (wf4Perm g b) (wf4Perm g d)) = false := by
      rw [isOrthPair_wf4, isInQOpp_wf4]; exact hFalse
    unfold pOfD; rw [hFalse, hFalse']; rfl

private theorem synthesis_maps_props (a b p : Fin 24) (hab : isOrthPair a b = true) (hp : isInP a b p = true) :
    isInRPlus a b (uPlusOfP a b p) = true ∧
    isInQOpp a b (dOfP a b p) = true ∧
    isOuter a b (uPlusOfP a b p) = true ∧
    isOuter a b (dOfP a b p) = true ∧
    pOfD a b (dOfP a b p) = p ∧
    uPlusOfP a b p ≠ p ∧
    dOfP a b p ≠ p ∧
    uPlusOfP a b p ≠ dOfP a b p := by
  set g := mapOrthPairToCanon a b
  obtain ⟨hDet, hA, hB⟩ := mapOrthPairToCanon_spec a b hab
  have hp0 : isInP canonA canonB (wf4Perm g p) = true := by rw [← hA, ← hB, isInP_wf4]; exact hp
  obtain ⟨h1, h2, h3, h4⟩ := canon_uPlus_dOfP_props (wf4Perm g p) hp0
  obtain ⟨h5, h6, h7, h8⟩ := canon_uPlus_dOfP_distinct (wf4Perm g p) hp0
  have hU : wf4Perm g (uPlusOfP a b p) = uPlusOfP canonA canonB (wf4Perm g p) := by
    rw [uPlusOfP_equivariant g hDet, hA, hB]
  have hD : wf4Perm g (dOfP a b p) = dOfP canonA canonB (wf4Perm g p) := by
    rw [dOfP_equivariant g hDet, hA, hB]
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · rw [← isInRPlus_wf4 g, hA, hB, hU]; exact h1
  · rw [← isInQOpp_wf4 g, hA, hB, hD]; exact h2
  · rw [← isOuter_wf4 g, hA, hB, hU]; exact h3
  · rw [← isOuter_wf4 g, hA, hB, hD]; exact h4
  · apply (wf4Equiv g).injective
    change wf4Perm g (pOfD a b (dOfP a b p)) = wf4Perm g p
    rw [pOfD_equivariant g hDet, hA, hB, hD]; exact h5
  · intro heq; exact h6 (by rw [← hU, heq])
  · intro heq; exact h7 (by rw [← hD, heq])
  · intro heq; exact h8 (by rw [← hU, ← hD, heq])

private theorem shell_disjoint_props (a b x : Fin 24) (hab : isOrthPair a b = true) :
    ¬ ((x = a ∨ x = b) ∧ isInQ a b x = true) ∧
    ¬ ((x = a ∨ x = b) ∧ isInP a b x = true) ∧
    ¬ (isInQ a b x = true ∧ isInP a b x = true) ∧
    ¬ (isInRPlus a b x = true ∧ isInRMinus a b x = true) ∧
    ¬ (isInRPlus a b x = true ∧ isInQOpp a b x = true) ∧
    ¬ (isInRMinus a b x = true ∧ isInQOpp a b x = true) ∧
    (isInRPlus a b x = true → isOuter a b x = true) ∧
    (isInRMinus a b x = true → isOuter a b x = true) ∧
    (isInQOpp a b x = true → isOuter a b x = true) := by
  set g := mapOrthPairToCanon a b
  obtain ⟨_, hA, hB⟩ := mapOrthPairToCanon_spec a b hab
  have hC1 := canon_shell_disjoint_1 (wf4Perm g x)
  have hC2 := canon_shell_disjoint_2 (wf4Perm g x)
  have hO := canon_shell_outer (wf4Perm g x)
  rw [← hA, ← hB, isInQ_wf4, isInP_wf4] at hC1
  rw [← hA, ← hB, isInRPlus_wf4, isInRMinus_wf4, isInQOpp_wf4] at hC2
  rw [← hA, ← hB, isInRPlus_wf4, isInRMinus_wf4, isInQOpp_wf4, isOuter_wf4] at hO
  have hEqA : wf4Perm g x = wf4Perm g a ↔ x = a := (wf4Equiv g).injective.eq_iff
  have hEqB : wf4Perm g x = wf4Perm g b ↔ x = b := (wf4Equiv g).injective.eq_iff
  rw [hEqA, hEqB] at hC1
  exact ⟨hC1.1, hC1.2.1, hC1.2.2, hC2.1, hC2.2.1, hC2.2.2, hO.1, hO.2.1, hO.2.2⟩

-- [helper]
theorem rotQ_pow4 (a b q : Fin 24) :
    rotQ a b (rotQ a b (rotQ a b (rotQ a b q))) = q := by
  by_cases hab : isOrthPair a b = true
  · set g := mapOrthPairToCanon a b
    obtain ⟨hDet, hA, hB⟩ := mapOrthPairToCanon_spec a b hab
    apply (wf4Equiv g).injective
    change wf4Perm g (rotQ a b (rotQ a b (rotQ a b (rotQ a b q)))) = wf4Perm g q
    rw [rotQ_equivariant g hDet, rotQ_equivariant g hDet, rotQ_equivariant g hDet, rotQ_equivariant g hDet, hA, hB]
    exact canon_rot_laws.1 (wf4Perm g q)
  · simp [rotQ, Bool.eq_false_iff.mpr hab]

-- [helper]
theorem rotP_pow4 (a b p : Fin 24) :
    rotP a b (rotP a b (rotP a b (rotP a b p))) = p := by
  by_cases hab : isOrthPair a b = true
  · set g := mapOrthPairToCanon a b
    obtain ⟨hDet, hA, hB⟩ := mapOrthPairToCanon_spec a b hab
    apply (wf4Equiv g).injective
    change wf4Perm g (rotP a b (rotP a b (rotP a b (rotP a b p)))) = wf4Perm g p
    rw [rotP_equivariant g hDet, rotP_equivariant g hDet, rotP_equivariant g hDet, rotP_equivariant g hDet, hA, hB]
    exact canon_rot_laws.2.1 (wf4Perm g p)
  · simp [rotP, Bool.eq_false_iff.mpr hab]

private theorem rotQ_swap_eq_inv (a b q : Fin 24) (hab : isOrthPair a b = true) (hq : isInQ a b q = true) :
    rotQ b a q = rotQInv a b q := by
  set g := mapOrthPairToCanon a b
  obtain ⟨hDet, hA, hB⟩ := mapOrthPairToCanon_spec a b hab
  have hq0 : isInQ canonA canonB (wf4Perm g q) = true := by rw [← hA, ← hB, isInQ_wf4]; exact hq
  apply (wf4Equiv g).injective
  change wf4Perm g (rotQ b a q) = wf4Perm g (rotQInv a b q)
  rw [rotQ_equivariant g hDet, rotQInv_equivariant g hDet, hA, hB]
  exact canon_rot_laws.2.2.1 (wf4Perm g q) hq0

private theorem rotP_swap_eq_inv (a b p : Fin 24) (hab : isOrthPair a b = true) (hp : isInP a b p = true) :
    rotP b a p = rotPInv a b p := by
  set g := mapOrthPairToCanon a b
  obtain ⟨hDet, hA, hB⟩ := mapOrthPairToCanon_spec a b hab
  have hp0 : isInP canonA canonB (wf4Perm g p) = true := by rw [← hA, ← hB, isInP_wf4]; exact hp
  apply (wf4Equiv g).injective
  change wf4Perm g (rotP b a p) = wf4Perm g (rotPInv a b p)
  rw [rotP_equivariant g hDet, rotPInv_equivariant g hDet, hA, hB]
  exact canon_rot_laws.2.2.2 (wf4Perm g p) hp0


/-! ## Section 2: Headline Theorem 1 — Sharp Trackless Collision-Symmetry Threshold -/

private theorem finset_card_pred_equiv {α : Type} [Fintype α] [DecidableEq α]
    (e : α ≃ α) (p q : α → Prop) [DecidablePred p] [DecidablePred q] (h : ∀ x : α, p x ↔ q (e x)) :
    (Finset.univ.filter p).card = (Finset.univ.filter q).card := by
  refine Finset.card_bij (fun x _ => e x) ?_ ?_ ?_
  · intro x hx; simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hx ⊢; exact (h x).mp hx
  · intro x _ y _ hxy; exact e.injective hxy
  · intro y hy
    refine ⟨e.symm y, ?_, e.apply_symm_apply y⟩
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hy ⊢
    exact (h (e.symm y)).mpr (by simpa using hy)

/-- **Headline Theorem 1 (Sharp Trackless Collision-Symmetry Threshold under `W(F_4)^+`):**
    1. **1-species 2-body chirality impossibility (all `528` non-antipodal pairs):**
       For every `a ≠ b` with `b ≠ oppSlot a`, there exists an explicit `g ∈ W(F_4)^+` (`wf4Det g = 1`)
       swapping `a ↔ b`, fixing any identical-species 2-body collision `{X@a, X@b}` while negating
       `det4(a, b, g u, g v) = -det4(a, b, u, v)` for all `u, v`, and reversing both `rotQ` and `rotP`
       on all `144` orthogonal pairs.
    2. **1-species 2-body antipodal impossibility (all `24` antipodal pairs):**
       For every `a` and every orthogonal `(p, q)` perpendicular to `a`, there exists `g ∈ W(F_4)^+`
       fixing `a` and `oppSlot a` pointwise while swapping `p ↔ q` and reversing 2D orientation.
    3. **2-species ordered orthogonal sufficiency:**
       All `144` ordered orthogonal pairs form one transitive `W(F_4)^+`-orbit with cyclic order-`4`
       stabilizer `C_4` (`stab01Elems`), and `rotQ`, `rotP`, `isPerpQ`, `uPlusOfP`, `dOfP`, `pOfD`
       are globally `W(F_4)^+`-equivariant.
    4. **1-species 3-body asymmetric Gram-triangle regular orbit (size `576`, trivial stabilizer `{wf4Id}`):**
       There are exactly `576` asymmetric triples `(a, b, c)` with `isOrthPair a b` and `isInRPlus a b c`,
       and for every such triple:
       (a) there exists `g ∈ W(F_4)^+` mapping `(a, b, c) ↦ (0, 1, 12)`,
       (b) ANY `h ∈ W(F_4)^+` preserving the UNORDERED set `{a, b, c}` equals `wf4Id`! -/
theorem thm_trackless_2body_collision_threshold :
    (∀ a b : Fin 24, a ≠ b → b ≠ oppSlot a →
      ∃ g : WF4Elem,
        wf4Det g = 1 ∧ wf4Perm g a = b ∧ wf4Perm g b = a ∧
        (∀ u v : Fin 24,
          det4 (d4RootOf a) (d4RootOf b) (d4RootOf (wf4Perm g u)) (d4RootOf (wf4Perm g v)) =
            -det4 (d4RootOf a) (d4RootOf b) (d4RootOf u) (d4RootOf v)) ∧
        (isOrthPair a b = true →
          (∀ q : Fin 24, isInQ a b q = true → wf4Perm g (rotQ a b q) = rotQInv a b (wf4Perm g q)) ∧
          (∀ p : Fin 24, isInP a b p = true → wf4Perm g (rotP a b p) = rotPInv a b (wf4Perm g p)))) ∧
    (∀ a p q : Fin 24,
      dot4 (d4RootOf a) (d4RootOf p) = 0 →
      dot4 (d4RootOf a) (d4RootOf q) = 0 →
      dot4 (d4RootOf p) (d4RootOf q) = 0 →
      ∃ g : WF4Elem,
        wf4Det g = 1 ∧ wf4Perm g a = a ∧ wf4Perm g (oppSlot a) = oppSlot a ∧
        wf4Perm g p = q ∧ wf4Perm g q = p) ∧
    ((Finset.univ.filter (fun ab : Fin 24 × Fin 24 => isOrthPair ab.1 ab.2 = true)).card = 144 ∧
     (∀ a b : Fin 24, isOrthPair a b = true →
       ∃ g : WF4Elem, wf4Det g = 1 ∧ wf4Perm g a = canonA ∧ wf4Perm g b = canonB) ∧
     ((∀ g : WF4Elem,
        (wf4Det g = 1 ∧ wf4Perm g canonA = canonA ∧ wf4Perm g canonB = canonB) ↔ g ∈ stab01Elems) ∧
      stab01Elems.length = 4 ∧ stab01Elems.Nodup ∧
      (∃ gen : WF4Elem,
        stab01Elems = [wf4Id, gen, wf4Mul gen gen, wf4Mul (wf4Mul gen gen) gen] ∧
        wf4Mul (wf4Mul (wf4Mul gen gen) gen) gen = wf4Id)) ∧
     (∀ (g : WF4Elem), wf4Det g = 1 → ∀ a b x : Fin 24,
       wf4Perm g (rotQ a b x) = rotQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g x) ∧
       wf4Perm g (rotP a b x) = rotP (wf4Perm g a) (wf4Perm g b) (wf4Perm g x) ∧
       (∀ y : Fin 24, isPerpQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g x) (wf4Perm g y) = isPerpQ a b x y) ∧
       wf4Perm g (uPlusOfP a b x) = uPlusOfP (wf4Perm g a) (wf4Perm g b) (wf4Perm g x) ∧
       wf4Perm g (dOfP a b x) = dOfP (wf4Perm g a) (wf4Perm g b) (wf4Perm g x) ∧
       wf4Perm g (pOfD a b x) = pOfD (wf4Perm g a) (wf4Perm g b) (wf4Perm g x))) ∧
    ((Finset.univ.filter (fun abc : Fin 24 × Fin 24 × Fin 24 =>
        isOrthPair abc.1 abc.2.1 = true ∧ isInRPlus abc.1 abc.2.1 abc.2.2 = true)).card = 576 ∧
     (∀ a b c : Fin 24, isOrthPair a b = true → isInRPlus a b c = true →
       (∃ g : WF4Elem, wf4Det g = 1 ∧ wf4Perm g a = canonA ∧ wf4Perm g b = canonB ∧ wf4Perm g c = canonC) ∧
       (∀ h : WF4Elem, wf4Det h = 1 →
         (wf4Perm h a = a ∨ wf4Perm h a = b ∨ wf4Perm h a = c) →
         (wf4Perm h b = a ∨ wf4Perm h b = b ∨ wf4Perm h b = c) →
         (wf4Perm h c = a ∨ wf4Perm h c = b ∨ wf4Perm h c = c) →
         h = wf4Id))) := by
  have hCount144 : (Finset.univ.filter (fun ab : Fin 24 × Fin 24 => isOrthPair ab.1 ab.2 = true)).card = 144 := by
    have hRow : ∀ a : Fin 24, (Finset.univ.filter (fun b : Fin 24 => isOrthPair a b = true)).card = 6 := by
      intro a; set u := mapTo0Proper a
      have h0 : (Finset.univ.filter (fun b : Fin 24 => isOrthPair canonA b = true)).card = 6 := by decide
      rw [← h0]
      exact finset_card_pred_equiv (wf4Equiv u) _ _ fun b => by
        change isOrthPair a b = true ↔ isOrthPair canonA (wf4Perm u b) = true
        rw [← mapTo0Proper_spec.2 a, isOrthPair_wf4]
    have hSum : (Finset.univ.filter (fun ab : Fin 24 × Fin 24 => isOrthPair ab.1 ab.2 = true)).card =
        ∑ a : Fin 24, (Finset.univ.filter (fun b : Fin 24 => isOrthPair a b = true)).card := by
      rw [Finset.card_eq_sum_ones, Finset.sum_filter,
          show (Finset.univ : Finset (Fin 24 × Fin 24)) = Finset.univ ×ˢ Finset.univ from rfl,
          Finset.sum_product]
      exact Finset.sum_congr rfl fun a _ => by rw [Finset.card_eq_sum_ones, Finset.sum_filter]
    rw [hSum]; simp [hRow]
  have hStabC4 :
      (∀ g : WF4Elem,
        (wf4Det g = 1 ∧ wf4Perm g canonA = canonA ∧ wf4Perm g canonB = canonB) ↔ g ∈ stab01Elems) ∧
      stab01Elems.length = 4 ∧ stab01Elems.Nodup ∧
      (∃ gen : WF4Elem,
        stab01Elems = [wf4Id, gen, wf4Mul gen gen, wf4Mul (wf4Mul gen gen) gen] ∧
        wf4Mul (wf4Mul (wf4Mul gen gen) gen) gen = wf4Id) :=
    ⟨stab01_c4_characterization, rfl, by decide,
      ⟨(⟨1, by decide⟩, ⟨0, by decide⟩, ⟨3, by decide⟩), by decide⟩⟩
  have hCount576 : (Finset.univ.filter (fun abc : Fin 24 × Fin 24 × Fin 24 =>
      isOrthPair abc.1 abc.2.1 = true ∧ isInRPlus abc.1 abc.2.1 abc.2.2 = true)).card = 576 := by
    have hFiber : ∀ a b : Fin 24, isOrthPair a b = true →
        (Finset.univ.filter (fun c : Fin 24 => isInRPlus a b c = true)).card = 4 := by
      intro a b hab
      set g := mapOrthPairToCanon a b
      obtain ⟨_, hA, hB⟩ := mapOrthPairToCanon_spec a b hab
      have h0 : (Finset.univ.filter (fun c : Fin 24 => isInRPlus canonA canonB c = true)).card = 4 := by decide
      rw [← h0]
      exact finset_card_pred_equiv (wf4Equiv g) _ _ fun c => by
        change isInRPlus a b c = true ↔ isInRPlus canonA canonB (wf4Perm g c) = true
        rw [← hA, ← hB, isInRPlus_wf4]
    have hSum : (Finset.univ.filter (fun abc : Fin 24 × Fin 24 × Fin 24 =>
        isOrthPair abc.1 abc.2.1 = true ∧ isInRPlus abc.1 abc.2.1 abc.2.2 = true)).card =
        ∑ ab ∈ Finset.univ.filter (fun ab : Fin 24 × Fin 24 => isOrthPair ab.1 ab.2 = true),
          (Finset.univ.filter (fun c : Fin 24 => isInRPlus ab.1 ab.2 c = true)).card := by
      rw [Finset.card_eq_sum_ones, Finset.sum_filter,
          show (Finset.univ : Finset (Fin 24 × Fin 24 × Fin 24)) =
            Finset.univ ×ˢ (Finset.univ ×ˢ Finset.univ) from rfl,
          Finset.sum_product]
      simp_rw [Finset.sum_product]
      rw [Finset.sum_filter,
          show (Finset.univ : Finset (Fin 24 × Fin 24)) = Finset.univ ×ˢ Finset.univ from rfl,
          Finset.sum_product]
      refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
      by_cases hab : isOrthPair a b = true
      · simp only [hab, true_and, ↓reduceIte]
        rw [Finset.card_eq_sum_ones, Finset.sum_filter]
      · simp [hab]
    rw [hSum, Finset.sum_congr rfl fun ab hab => hFiber ab.1 ab.2 (Finset.mem_filter.mp hab).2]
    simp [hCount144]
  refine ⟨?_, ?_, ⟨hCount144, fun a b h => ⟨mapOrthPairToCanon a b, mapOrthPairToCanon_spec a b h⟩,
    hStabC4,
    fun g hg a b x => ⟨rotQ_equivariant g hg a b x, rotP_equivariant g hg a b x,
      fun y => isPerpQ_equivariant g hg a b x y,
      uPlusOfP_equivariant g hg a b x, dOfP_equivariant g hg a b x, pOfD_equivariant g hg a b x⟩⟩,
    ⟨hCount576, ?_⟩⟩
  · -- Part 1: non-antipodal 2-body swappers
    intro a b hab hOpp
    set u := mapTo0Proper a
    set b' := wf4Perm u b
    have hb'0 : b' ≠ canonA := by
      intro hEq; apply hab
      exact (wf4Equiv u).injective (by change wf4Perm u a = wf4Perm u b; rw [mapTo0Proper_spec.2 a, ← hEq])
    have hb'Opp : b' ≠ oppSlot canonA := by
      intro hEq; apply hOpp
      apply (wf4Equiv u).injective
      change wf4Perm u b = wf4Perm u (oppSlot a)
      rw [(thm_wf4_action_orthogonal_and_bijective u).2.2.2.2.2, mapTo0Proper_spec.2 a]; exact hEq
    obtain ⟨hDetS, hS0, hSb'⟩ := swap0With_spec b' hb'0 hb'Opp
    let g0 := wf4Mul (wf4Inv u) (wf4Mul (swap0With b') u)
    have hDetG0 : wf4Det g0 = 1 := by
      change wf4Det (wf4Mul (wf4Inv u) (wf4Mul (swap0With b') u)) = 1
      rw [thm_wf4_semidirect_order_1152.2.1, thm_wf4_semidirect_order_1152.2.1,
          te_wf4Det_inv, mapTo0Proper_spec.1 a, hDetS]; decide
    have hGa0 : wf4Perm g0 a = b := by
      change wf4Perm (wf4Mul (wf4Inv u) (wf4Mul (swap0With b') u)) a = b
      rw [te_wf4Perm_mul, te_wf4Perm_mul, te_wf4Perm_wf4Inv, mapTo0Proper_spec.2 a, hS0,
          ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 b).1]
    have hGb0 : wf4Perm g0 b = a := by
      change wf4Perm (wf4Mul (wf4Inv u) (wf4Mul (swap0With b') u)) b = a
      rw [te_wf4Perm_mul, te_wf4Perm_mul, te_wf4Perm_wf4Inv, hSb', ← mapTo0Proper_spec.2 a,
          ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 a).1]
    refine ⟨g0, hDetG0, hGa0, hGb0, ?_, ?_⟩
    · intro u0 v0
      have hT := te_det4_wf4 g0 a b u0 v0
      rw [hGa0, hGb0, hDetG0, one_mul, te_det4_swap12] at hT
      omega
    · intro hOrth
      refine ⟨fun q hq => ?_, fun p hp => ?_⟩
      · rw [rotQ_equivariant g0 hDetG0, hGa0, hGb0]
        have hq' : isInQ a b (wf4Perm g0 q) = true := by
          have h1 := isInQ_wf4 g0 a b q
          rw [hGa0, hGb0, isInQ_comm] at h1
          exact h1.trans hq
        exact rotQ_swap_eq_inv a b (wf4Perm g0 q) hOrth hq'
      · rw [rotP_equivariant g0 hDetG0, hGa0, hGb0]
        have hp' : isInP a b (wf4Perm g0 p) = true := by
          have h1 := isInP_wf4 g0 a b p
          rw [hGa0, hGb0, isInP_comm] at h1
          exact h1.trans hp
        exact rotP_swap_eq_inv a b (wf4Perm g0 p) hOrth hp'
  · -- Part 2: antipodal 2-body orientation reverser
    intro a p q hap haq hpq
    set u := mapTo0Proper a
    set p' := wf4Perm u p
    set q' := wf4Perm u q
    have hDot := (thm_wf4_action_orthogonal_and_bijective u).2.2.2.2.1
    have hu0 := mapTo0Proper_spec.2 a
    obtain ⟨hDetH, hH0, hHp, hHq⟩ := swapAt0_spec p' q'
      (by rw [← hu0]; exact (hDot a p).trans hap)
      (by rw [← hu0]; exact (hDot a q).trans haq)
      ((hDot p q).trans hpq)
    set g := wf4Mul (wf4Inv u) (wf4Mul (swapAt0 p' q') u)
    have hDetG : wf4Det g = 1 := by
      rw [thm_wf4_semidirect_order_1152.2.1, thm_wf4_semidirect_order_1152.2.1,
          te_wf4Det_inv, mapTo0Proper_spec.1 a, hDetH]; decide
    have hGa : wf4Perm g a = a := by
      rw [te_wf4Perm_mul, te_wf4Perm_mul, te_wf4Perm_wf4Inv, hu0, hH0, ← hu0,
          ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 a).1]
    refine ⟨g, hDetG, hGa,
      by rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.2, hGa],
      by rw [te_wf4Perm_mul, te_wf4Perm_mul, te_wf4Perm_wf4Inv, hHp, ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 q).1],
      by rw [te_wf4Perm_mul, te_wf4Perm_mul, te_wf4Perm_wf4Inv, hHq, ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 p).1]⟩
  · -- Part 4: 3-body asymmetric Gram-triangle regular orbit & trivial stabilizer {wf4Id}
    intro a b c hab hc
    refine ⟨⟨mapAsymTripleToCanon a b c, mapAsymTripleToCanon_spec a b c hab hc⟩, ?_⟩
    intro h hDetH hHa hHb hHc
    let g := mapAsymTripleToCanon a b c
    have hGSpec : wf4Det g = 1 ∧ wf4Perm g a = canonA ∧ wf4Perm g b = canonB ∧ wf4Perm g c = canonC :=
      mapAsymTripleToCanon_spec a b c hab hc
    obtain ⟨hDetG, hGa, hGb, hGc⟩ := hGSpec
    let k := wf4Mul g (wf4Mul h (wf4Inv g))
    have hDetK : wf4Det k = 1 := by
      change wf4Det (wf4Mul g (wf4Mul h (wf4Inv g))) = 1
      rw [thm_wf4_semidirect_order_1152.2.1, thm_wf4_semidirect_order_1152.2.1,
          hDetG, hDetH, te_wf4Det_inv, hDetG]; decide
    have hKSet : ∀ x ∈ ([canonA, canonB, canonC] : List (Fin 24)),
        wf4Perm k x ∈ ([canonA, canonB, canonC] : List (Fin 24)) := by
      have hInvA : wf4Perm (wf4Inv g) canonA = a := by
        rw [← hGa, te_wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).1]
      have hInvB : wf4Perm (wf4Inv g) canonB = b := by
        rw [← hGb, te_wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 b).1]
      have hInvC : wf4Perm (wf4Inv g) canonC = c := by
        rw [← hGc, te_wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 c).1]
      intro x hx
      simp only [List.mem_cons, List.not_mem_nil, or_false] at hx ⊢
      rcases hx with rfl | rfl | rfl
      · change wf4Perm (wf4Mul g (wf4Mul h (wf4Inv g))) canonA = canonA ∨
          wf4Perm (wf4Mul g (wf4Mul h (wf4Inv g))) canonA = canonB ∨
          wf4Perm (wf4Mul g (wf4Mul h (wf4Inv g))) canonA = canonC
        rw [te_wf4Perm_mul, te_wf4Perm_mul, hInvA]
        rcases hHa with e | e | e <;> rw [e] <;> simp [hGa, hGb, hGc]
      · change wf4Perm (wf4Mul g (wf4Mul h (wf4Inv g))) canonB = canonA ∨
          wf4Perm (wf4Mul g (wf4Mul h (wf4Inv g))) canonB = canonB ∨
          wf4Perm (wf4Mul g (wf4Mul h (wf4Inv g))) canonB = canonC
        rw [te_wf4Perm_mul, te_wf4Perm_mul, hInvB]
        rcases hHb with e | e | e <;> rw [e] <;> simp [hGa, hGb, hGc]
      · change wf4Perm (wf4Mul g (wf4Mul h (wf4Inv g))) canonC = canonA ∨
          wf4Perm (wf4Mul g (wf4Mul h (wf4Inv g))) canonC = canonB ∨
          wf4Perm (wf4Mul g (wf4Mul h (wf4Inv g))) canonC = canonC
        rw [te_wf4Perm_mul, te_wf4Perm_mul, hInvC]
        rcases hHc with e | e | e <;> rw [e] <;> simp [hGa, hGb, hGc]
    have hDotK := (thm_wf4_action_orthogonal_and_bijective k).2.2.2.2.1
    have hKaIn := hKSet canonA (by simp)
    have hKbIn := hKSet canonB (by simp)
    have hKcIn := hKSet canonC (by simp)
    have hD01 : dot4 (d4RootOf canonA) (d4RootOf canonB) = 0 := by decide
    have hD0C : dot4 (d4RootOf canonA) (d4RootOf canonC) = 1 := by decide
    have hD1C : dot4 (d4RootOf canonB) (d4RootOf canonC) = -1 := by decide
    have hTriUniq : ∀ x y z : Fin 24,
        (x = canonA ∨ x = canonB ∨ x = canonC) →
        (y = canonA ∨ y = canonB ∨ y = canonC) →
        (z = canonA ∨ z = canonB ∨ z = canonC) →
        dot4 (d4RootOf x) (d4RootOf y) = 0 →
        dot4 (d4RootOf x) (d4RootOf z) = 1 →
        dot4 (d4RootOf y) (d4RootOf z) = -1 →
        x = canonA ∧ y = canonB ∧ z = canonC := by decide
    have hKFix : wf4Perm k canonA = canonA ∧ wf4Perm k canonB = canonB ∧ wf4Perm k canonC = canonC := by
      simp only [List.mem_cons, List.not_mem_nil, or_false] at hKaIn hKbIn hKcIn
      exact hTriUniq _ _ _ hKaIn hKbIn hKcIn
        ((hDotK canonA canonB).trans hD01)
        ((hDotK canonA canonC).trans hD0C)
        ((hDotK canonB canonC).trans hD1C)
    have hKMem : k ∈ stab01Elems := (stab01_c4_characterization k).mp ⟨hDetK, hKFix.1, hKFix.2.1⟩
    have hKId : k = wf4Id := by
      have hStabFixC : ∀ x ∈ stab01Elems, wf4Perm x canonC = canonC → x = wf4Id := by
        intro x hx hfx
        simp only [stab01Elems, List.mem_cons, List.not_mem_nil, or_false] at hx
        rcases hx with rfl | rfl | rfl | rfl
        · rfl
        · exact absurd hfx (by decide)
        · exact absurd hfx (by decide)
        · exact absurd hfx (by decide)
      exact hStabFixC k hKMem hKFix.2.2
    apply thm_wf4_semidirect_order_1152.2.2.2.1
    intro x
    have hKAct : wf4Perm (wf4Mul g (wf4Mul h (wf4Inv g))) (wf4Perm g x) = wf4Perm wf4Id (wf4Perm g x) :=
      congrArg (fun e => wf4Perm e (wf4Perm g x)) hKId
    rw [te_wf4Perm_mul, te_wf4Perm_mul, te_wf4Perm_wf4Inv,
        ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).1, te_wf4Perm_id] at hKAct
    rw [te_wf4Perm_id]
    exact wf4Perm_injective g hKAct


/-! ## Section 3: 5-Symbol Trackless Self-Assembling Local Rule `localTrackless5` & Body-Count Bound -/

def countPred24 (p : Fin 24 → Bool) : Nat := ((List.finRange 24).filter p).length
def allPred24 (p : Fin 24 → Bool) : Bool := (List.finRange 24).all p
def uniquePred24 (p : Fin 24 → Bool) : Option (Fin 24) :=
  if countPred24 p = 1 then (List.finRange 24).find? p else none

private theorem countPred24_eq_card (p : Fin 24 → Bool) :
    countPred24 p = (Finset.univ.filter (fun i : Fin 24 => p i = true)).card := by
  unfold countPred24
  have hnd : ((List.finRange 24).filter p).Nodup := (List.nodup_finRange 24).filter p
  rw [← List.toFinset_card_of_nodup hnd]; congr 1; ext i; simp

private theorem countPred24_eq_sum (p : Fin 24 → Bool) :
    countPred24 p = ∑ i : Fin 24, if p i = true then 1 else 0 := by
  rw [countPred24_eq_card, Finset.card_eq_sum_ones, Finset.sum_filter]

private theorem allPred24_eq_true_iff (p : Fin 24 → Bool) :
    allPred24 p = true ↔ ∀ i : Fin 24, p i = true := by
  simp [allPred24, List.all_eq_true]

private theorem countPred24_comp_equiv (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    countPred24 (fun i => p (e i)) = countPred24 p := by
  rw [countPred24_eq_sum, countPred24_eq_sum]
  exact Equiv.sum_comp e (fun i => if p i = true then 1 else 0)

private theorem allPred24_comp_equiv (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    allPred24 (fun i => p (e i)) = allPred24 p := by
  cases h : allPred24 p with
  | true => rw [allPred24_eq_true_iff] at h ⊢; intro i; exact h (e i)
  | false =>
    cases h' : allPred24 (fun i => p (e i)) with
    | false => rfl
    | true =>
      rw [allPred24_eq_true_iff] at h'
      have ht : allPred24 p = true := (allPred24_eq_true_iff p).mpr fun i => by simpa using h' (e.symm i)
      rw [ht] at h; exact Bool.noConfusion h

private theorem countPred24_eq_one_iff (p : Fin 24 → Bool) :
    countPred24 p = 1 ↔ ∃ a : Fin 24, p a = true ∧ ∀ i : Fin 24, p i = true → i = a := by
  rw [countPred24_eq_card, Finset.card_eq_one]
  constructor
  · rintro ⟨a, ha⟩
    refine ⟨a, ?_, fun i hi => ?_⟩
    · have : a ∈ Finset.univ.filter (fun i : Fin 24 => p i = true) := by rw [ha]; simp
      simpa using this
    · have : i ∈ ({a} : Finset (Fin 24)) := by rw [← ha]; simp [hi]
      simpa using this
  · rintro ⟨a, ha, huniq⟩
    refine ⟨a, ?_⟩; ext i
    simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_singleton]
    exact ⟨huniq i, fun h => h ▸ ha⟩

private theorem uniquePred24_eq_some_iff (p : Fin 24 → Bool) (a : Fin 24) :
    uniquePred24 p = some a ↔ p a = true ∧ ∀ i : Fin 24, p i = true → i = a := by
  unfold uniquePred24
  constructor
  · intro h
    split_ifs at h with hc
    · obtain ⟨a0, ha0, huniq0⟩ := (countPred24_eq_one_iff p).mp hc
      have hFind : (List.finRange 24).find? p = some a0 := by
        cases hf : (List.finRange 24).find? p with
        | none => exact absurd ha0 (List.find?_eq_none.mp hf a0 (List.mem_finRange a0))
        | some y => rw [huniq0 y (List.find?_some hf)]
      rw [hFind] at h; cases h; exact ⟨ha0, huniq0⟩
  · rintro ⟨ha, huniq⟩
    have hc : countPred24 p = 1 := (countPred24_eq_one_iff p).mpr ⟨a, ha, huniq⟩
    rw [ite_eq_left hc]
    cases hf : (List.finRange 24).find? p with
    | none => exact absurd ha (List.find?_eq_none.mp hf a (List.mem_finRange a))
    | some y => rw [huniq y (List.find?_some hf)]

private theorem uniquePred24_comp_equiv (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    uniquePred24 (fun i => p (e.symm i)) = (uniquePred24 p).map e := by
  cases hu : uniquePred24 p with
  | some a =>
    obtain ⟨ha, huniq⟩ := (uniquePred24_eq_some_iff p a).mp hu
    simp only [Option.map_some]
    exact (uniquePred24_eq_some_iff _ (e a)).mpr
      ⟨by simpa using ha, fun i hi => by have h2 := congrArg e (huniq (e.symm i) hi); simpa using h2⟩
  | none =>
    simp only [Option.map_none]
    cases hu' : uniquePred24 (fun i => p (e.symm i)) with
    | none => rfl
    | some b =>
      obtain ⟨hb, huniq⟩ := (uniquePred24_eq_some_iff _ b).mp hu'
      have hSome : uniquePred24 p = some (e.symm b) :=
        (uniquePred24_eq_some_iff p (e.symm b)).mpr ⟨hb, fun i hi => by
          have h2 := congrArg e.symm (huniq (e i) (by simpa using hi)); simpa using h2⟩
      rw [hSome] at hu; cases hu

private theorem uniquePred24_wf4 (g : WF4Elem) (p : Fin 24 → Bool) :
    uniquePred24 (fun i => p (wf4PermInv g i)) = (uniquePred24 p).map (wf4Perm g) :=
  uniquePred24_comp_equiv (wf4Equiv g) p

private theorem countPred24_wf4 (g : WF4Elem) (p : Fin 24 → Bool) :
    countPred24 (fun i => p (wf4PermInv g i)) = countPred24 p :=
  countPred24_comp_equiv (wf4Equiv g).symm p

private theorem allPred24_wf4 (g : WF4Elem) (p : Fin 24 → Bool) :
    allPred24 (fun i => p (wf4PermInv g i)) = allPred24 p :=
  allPred24_comp_equiv (wf4Equiv g).symm p

private theorem uniquePred24_comp_equiv_fwd (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    uniquePred24 (fun i => p (e i)) = (uniquePred24 p).map e.symm :=
  uniquePred24_comp_equiv e.symm p

private theorem uniquePred24_congr (p q : Fin 24 → Bool) (h : ∀ i : Fin 24, p i = q i) :
    uniquePred24 p = uniquePred24 q := by rw [funext h]

private theorem countPred24_congr (p q : Fin 24 → Bool) (h : ∀ i : Fin 24, p i = q i) :
    countPred24 p = countPred24 q := by rw [funext h]

private theorem allPred24_congr (p q : Fin 24 → Bool) (h : ∀ i : Fin 24, p i = q i) :
    allPred24 p = allPred24 q := by rw [funext h]

/-- 5-symbol port alphabet `{empty, pulse, ancA, ancB, rotR}` (ZERO extra symbols beyond `U_univ^(5)`!). -/
inductive Sym5 where
  | empty
  | pulse
  | ancA
  | ancB
  | rotR
  deriving DecidableEq, Repr

def isCat5 : Sym5 → Bool
  | .ancA | .ancB | .rotR => true
  | .empty | .pulse => false

def occ5 : Sym5 → Nat
  | .empty => 0
  | _ => 1

def countOcc5 (cell : Fin 24 → Sym5) : Nat :=
  ∑ i : Fin 24, occ5 (cell i)

def actSym5 (g : WF4Elem) (cell : Fin 24 → Sym5) : Fin 24 → Sym5 :=
  fun i => cell (wf4PermInv g i)

/-! ### Headline Theorem 2 — Reversible Trackless Nucleation Body-Count Lower Bound (`k_body ≥ w + 1`) -/

/-- **Headline Theorem 2 (Reversible Trackless Nucleation Body-Count Lower Bound):**
    For ANY `N_occ`-conserving local bijection `L : (Fin 24 → Sym5) → (Fin 24 → Sym5)` and ANY
    isolated stationary static motif `m` (`L m = m`):
    1. No distinct precursor `x ≠ m` can map directly to `m` (`L x ≠ m`).
    2. If a distinct precursor `x ≠ m` produces `m` on all occupied ports of `m`
       (`∀ i, m i ≠ .empty → L x i = m i`), then `L x` MUST emit at least one non-empty exhaust port
       outside `supp(m)`, forcing the exact body-count lower bound `countOcc5 x ≥ countOcc5 m + 1`.
    3. For any chiral anchor motif of weight `countOcc5 m = 2` (forced by the `k = 1` obstruction),
       every single-step single-cell reversible `N_occ`-conserving chiral anchor nucleation (and any
       single-species multi-step nucleation) MUST satisfy `countOcc5 x ≥ 3`. (Multi-species staged
       2-cell assembly via separate weight-1 catalysts can achieve `k_body = 2` if multiple mobile
       species are permitted, whereas 1-species nucleation strictly requires `k_body ≥ 3` even across
       multiple steps or cells.) -/
theorem thm_reversible_nucleation_body_bound
    (L : (Fin 24 → Sym5) → (Fin 24 → Sym5))
    (hInj : Function.Injective L)
    (hCons : ∀ c, countOcc5 (L c) = countOcc5 c)
    (m : Fin 24 → Sym5) (hStat : L m = m) :
    (∀ x, x ≠ m → L x ≠ m) ∧
    (∀ x, x ≠ m → (∀ i : Fin 24, m i ≠ .empty → L x i = m i) →
      (∃ j : Fin 24, m j = .empty ∧ L x j ≠ .empty) ∧
      countOcc5 x ≥ countOcc5 m + 1) ∧
    (countOcc5 m = 2 →
      ∀ x, x ≠ m → (∀ i : Fin 24, m i ≠ .empty → L x i = m i) → countOcc5 x ≥ 3) := by
  have hNe : ∀ x, x ≠ m → L x ≠ m := fun x hxm hEq => hxm (hInj (hEq.trans hStat.symm))
  have hBound : ∀ x, x ≠ m → (∀ i : Fin 24, m i ≠ .empty → L x i = m i) →
      (∃ j : Fin 24, m j = .empty ∧ L x j ≠ .empty) ∧ countOcc5 x ≥ countOcc5 m + 1 := by
    intro x hxm hAgree
    have hLNe : L x ≠ m := hNe x hxm
    have hEx : ∃ j : Fin 24, L x j ≠ m j := by
      by_contra hAll; push Not at hAll; exact hLNe (funext hAll)
    obtain ⟨j, hj⟩ := hEx
    have hmj : m j = .empty := by by_contra hne; exact hj (hAgree j hne)
    have hLxj : L x j ≠ .empty := by rw [← hmj]; exact hj
    refine ⟨⟨j, hmj, hLxj⟩, ?_⟩
    rw [← hCons x]
    have hLe : ∀ i : Fin 24, occ5 (m i) ≤ occ5 (L x i) := fun i => by
      cases hm : m i with
      | empty => simp [occ5]
      | pulse | ancA | ancB | rotR =>
        have hEq := hAgree i (by rw [hm]; decide)
        rw [hEq, hm]
    have hLt : occ5 (m j) < occ5 (L x j) := by
      rw [hmj]; cases hL : L x j with
      | empty => exact absurd hL hLxj
      | pulse | ancA | ancB | rotR => decide
    have hSum : countOcc5 m < countOcc5 (L x) :=
      Finset.sum_lt_sum (fun i _ => hLe i) ⟨j, Finset.mem_univ j, hLt⟩
    omega
  exact ⟨hNe, hBound, fun hm2 x hxm hA => by have := (hBound x hxm hA).2; omega⟩


/-! ### Clean Two-Level Sector Classifier (`anchoredPair5` + `classifyAnchored5`) & `localTrackless5` -/

inductive Trackless5Sector where
  | nucPlus (a b c : Fin 24)
  | nucMinus (a b c : Fin 24)
  | depPlus (a b p : Fin 24)
  | depMinus (a b p : Fin 24)
  | gateWire (a b : Fin 24)
  | gateTurn (a b : Fin 24)
  | gateRE (a b pBar qIn : Fin 24) (perp : Bool)
  | anchoredId
  | bgSwap
  deriving DecidableEq

def mapSector5 (g : WF4Elem) : Trackless5Sector → Trackless5Sector
  | .nucPlus a b c => .nucPlus (wf4Perm g a) (wf4Perm g b) (wf4Perm g c)
  | .nucMinus a b c => .nucMinus (wf4Perm g a) (wf4Perm g b) (wf4Perm g c)
  | .depPlus a b p => .depPlus (wf4Perm g a) (wf4Perm g b) (wf4Perm g p)
  | .depMinus a b p => .depMinus (wf4Perm g a) (wf4Perm g b) (wf4Perm g p)
  | .gateWire a b => .gateWire (wf4Perm g a) (wf4Perm g b)
  | .gateTurn a b => .gateTurn (wf4Perm g a) (wf4Perm g b)
  | .gateRE a b pBar qIn perp => .gateRE (wf4Perm g a) (wf4Perm g b) (wf4Perm g pBar) (wf4Perm g qIn) perp
  | .anchoredId => .anchoredId
  | .bgSwap => .bgSwap

/-- Detect pure-`PULSE` 3-body asymmetric Gram-triangle `(0, +1, -1)` nucleation precursor `(a, b, c)`. -/
def detectNucPlus5 (cell : Fin 24 → Sym5) : Option (Fin 24 × Fin 24 × Fin 24) :=
  if allPred24 (fun i => cell i == .empty || cell i == .pulse) &&
     (countPred24 (fun i => cell i == .pulse) == 3) then
    let pa := uniquePred24 (fun i => cell i == .pulse &&
      (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == 0)) == 1) &&
      (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == 1)) == 1))
    let pb := uniquePred24 (fun i => cell i == .pulse &&
      (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == 0)) == 1) &&
      (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == -1)) == 1))
    let pc := uniquePred24 (fun i => cell i == .pulse &&
      (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == 1)) == 1) &&
      (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == -1)) == 1))
    match pa, pb, pc with
    | some a, some b, some c =>
      if isOrthPair a b && isInRPlus a b c then some (a, b, c) else none
    | _, _, _ => none
  else none

/-- Extract the unique orthogonal anchor pair `(a, b)` iff `cell` sits in the Anchored Universe `A`. -/
def anchoredPair5 (cell : Fin 24 → Sym5) : Option (Fin 24 × Fin 24) :=
  match uniquePred24 (fun i => cell i == .ancA), uniquePred24 (fun i => cell i == .ancB) with
  | some a, some b => if isOrthPair a b then some (a, b) else none
  | _, _ => none

/-- Clean anchored-cell dispatch split by a SINGLE outer-emptiness bit `oEmpty`:
    - `oEmpty = true`: active horosphere gates (`gateWire`, `gateTurn`, `gateRE`) or `anchoredId`.
    - `oEmpty = false`: outer synthesis/disassembly (`nucMinus`, `depPlus`, `depMinus`) or `anchoredId`. -/
def classifyAnchored5 (cell : Fin 24 → Sym5) (a b : Fin 24) : Trackless5Sector :=
  let oEmpty := allPred24 (fun i => !isOuter a b i || (cell i == .empty))
  let pOnlyR := allPred24 (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR))
  if oEmpty then
    if pOnlyR && allPred24 (fun i => !isInQ a b i || !isCat5 (cell i)) then
      let r := countPred24 (fun i => isInP a b i && (cell i == .rotR))
      if r == 0 then .gateWire a b
      else if r == 4 then .gateTurn a b
      else if r == 1 then
        match uniquePred24 (fun i => isInP a b i && (cell i == .rotR)),
              uniquePred24 (fun i => isInQ a b i && (cell i == .pulse)) with
        | some pBar, some qIn => .gateRE a b pBar qIn (isPerpQ a b pBar qIn)
        | _, _ => .anchoredId
      else .anchoredId
    else .anchoredId
  else
    let qEmpty := allPred24 (fun i => !isInQ a b i || (cell i == .empty))
    if qEmpty then
      match uniquePred24 (fun i => isOuter a b i && !(cell i == .empty)) with
      | none => .anchoredId
      | some x =>
        if cell x == .pulse then
          if allPred24 (fun i => !isInP a b i || (cell i == .empty)) && isInRMinus a b x then
            .nucMinus a b (oppSlot x)
          else if allPred24 (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR || cell i == .pulse)) then
            match uniquePred24 (fun i => isInP a b i && (cell i == .pulse)) with
            | some p => if x == uPlusOfP a b p then .depPlus a b p else .anchoredId
            | none =>
              if pOnlyR && isInQOpp a b x && (cell (pOfD a b x) == .rotR) then .depMinus a b (pOfD a b x)
              else .anchoredId
          else .anchoredId
        else .anchoredId
    else .anchoredId

/-- Total sector classifier partitioning all `5^24` states of `Fin 24 → Sym5`. -/
def classify5 (cell : Fin 24 → Sym5) : Trackless5Sector :=
  match anchoredPair5 cell with
  | some (a, b) => classifyAnchored5 cell a b
  | none =>
    match detectNucPlus5 cell with
    | some (a, b, c) => .nucPlus a b c
    | none => .bgSwap

def bgStep5 (cell : Fin 24 → Sym5) : Fin 24 → Sym5 :=
  fun s => if isCat5 (cell s) || isCat5 (cell (oppSlot s)) then cell s else cell (oppSlot s)

def mkNucIn5 (a b c : Fin 24) : Fin 24 → Sym5 :=
  fun i => if i = a then .pulse else if i = b then .pulse else if i = c then .pulse else .empty

def mkNucOut5 (a b c : Fin 24) : Fin 24 → Sym5 :=
  fun i => if i = a then .ancA else if i = b then .ancB else if i = oppSlot c then .pulse else .empty

def applyDepFwd5 (a b p : Fin 24) (cell : Fin 24 → Sym5) : Fin 24 → Sym5 :=
  fun i => if i = p then .rotR else if i = uPlusOfP a b p then .empty else if i = dOfP a b p then .pulse else cell i

def applyDepBwd5 (a b p : Fin 24) (cell : Fin 24 → Sym5) : Fin 24 → Sym5 :=
  fun i => if i = p then .pulse else if i = dOfP a b p then .empty else if i = uPlusOfP a b p then .pulse else cell i

def rotQEquiv (a b : Fin 24) : Fin 24 ≃ Fin 24 where
  toFun := rotQ a b
  invFun := rotQInv a b
  left_inv := rotQ_pow4 a b
  right_inv := rotQ_pow4 a b

def rotQ2Equiv (a b : Fin 24) : Fin 24 ≃ Fin 24 where
  toFun := fun x => rotQ a b (rotQ a b x)
  invFun := fun x => rotQ a b (rotQ a b x)
  left_inv := rotQ_pow4 a b
  right_inv := rotQ_pow4 a b

def rotPEquiv (a b : Fin 24) : Fin 24 ≃ Fin 24 where
  toFun := rotP a b
  invFun := rotPInv a b
  left_inv := rotP_pow4 a b
  right_inv := rotP_pow4 a b

def rotQPEquiv (a b : Fin 24) : Fin 24 ≃ Fin 24 :=
  (rotPEquiv a b).trans (rotQEquiv a b)

/-- **5-Symbol Strictly Homogeneous Trackless Self-Assembling Local Rule `localTrackless5`.** -/
def localTrackless5 (cell : Fin 24 → Sym5) : Fin 24 → Sym5 :=
  match classify5 cell with
  | .nucPlus a b c => mkNucOut5 a b c
  | .nucMinus a b c => mkNucIn5 a b c
  | .depPlus a b p => applyDepFwd5 a b p cell
  | .depMinus a b p => applyDepBwd5 a b p cell
  | .gateWire a b => fun i => cell ((rotQ2Equiv a b).symm i)
  | .gateTurn a b => fun i => cell ((rotQEquiv a b).symm i)
  | .gateRE a b _ _ perp =>
    if perp then fun i => cell ((rotQPEquiv a b).symm i) else fun i => cell ((rotQ2Equiv a b).symm i)
  | .anchoredId => cell
  | .bgSwap => bgStep5 cell

/-- **Explicit Closed-Form Local Inverse `localTrackless5Inv` of `localTrackless5`.** -/
def localTrackless5Inv (cell : Fin 24 → Sym5) : Fin 24 → Sym5 :=
  match classify5 cell with
  | .nucPlus a b c => mkNucOut5 a b c
  | .nucMinus a b c => mkNucIn5 a b c
  | .depPlus a b p => applyDepFwd5 a b p cell
  | .depMinus a b p => applyDepBwd5 a b p cell
  | .gateWire a b => fun i => cell (rotQ2Equiv a b i)
  | .gateTurn a b => fun i => cell (rotQEquiv a b i)
  | .gateRE a b _ _ perp =>
    if perp then fun i => cell (rotQPEquiv a b i) else fun i => cell (rotQ2Equiv a b i)
  | .anchoredId => cell
  | .bgSwap => bgStep5 cell


/-! ## Section 4: Equivariance, Bijectivity & `N_occ` Conservation Proofs for `localTrackless5` -/

private theorem classifyAnchored5_ne_unanchored (cell : Fin 24 → Sym5) (a b : Fin 24) :
    (∀ x y z, classifyAnchored5 cell a b ≠ .nucPlus x y z) ∧
    (classifyAnchored5 cell a b ≠ .bgSwap) := by
  unfold classifyAnchored5; dsimp only
  by_cases hOE : allPred24 (fun i => !isOuter a b i || (cell i == .empty)) = true
  · rw [ite_eq_left hOE]
    split_ifs
    · exact ⟨fun _ _ _ h => (by cases h), fun h => (by cases h)⟩
    · exact ⟨fun _ _ _ h => (by cases h), fun h => (by cases h)⟩
    · cases uniquePred24 (fun i => isInP a b i && (cell i == .rotR)) <;>
      cases uniquePred24 (fun i => isInQ a b i && (cell i == .pulse)) <;>
      exact ⟨fun _ _ _ h => (by cases h), fun h => (by cases h)⟩
    · exact ⟨fun _ _ _ h => (by cases h), fun h => (by cases h)⟩
    · exact ⟨fun _ _ _ h => (by cases h), fun h => (by cases h)⟩
  · rw [ite_eq_right hOE]
    by_cases hQE : allPred24 (fun i => !isInQ a b i || (cell i == .empty)) = true
    · rw [ite_eq_left hQE]
      cases uniquePred24 (fun i => isOuter a b i && !(cell i == .empty)) with
      | none => exact ⟨fun _ _ _ h => (by cases h), fun h => (by cases h)⟩
      | some x =>
        dsimp only
        by_cases hPx : (cell x == .pulse) = true
        · rw [ite_eq_left hPx]
          by_cases hNuc : (allPred24 (fun i => !isInP a b i || (cell i == .empty)) && isInRMinus a b x) = true
          · rw [ite_eq_left hNuc]; exact ⟨fun _ _ _ h => (by cases h), fun h => (by cases h)⟩
          · rw [ite_eq_right hNuc]
            by_cases hPRP : allPred24 (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR || cell i == .pulse)) = true
            · rw [ite_eq_left hPRP]
              cases uniquePred24 (fun i => isInP a b i && (cell i == .pulse)) with
              | some p => dsimp only; split_ifs <;> exact ⟨fun _ _ _ h => (by cases h), fun h => (by cases h)⟩
              | none => dsimp only; split_ifs <;> exact ⟨fun _ _ _ h => (by cases h), fun h => (by cases h)⟩
            · rw [ite_eq_right hPRP]; exact ⟨fun _ _ _ h => (by cases h), fun h => (by cases h)⟩
        · rw [ite_eq_right hPx]; exact ⟨fun _ _ _ h => (by cases h), fun h => (by cases h)⟩
    · rw [ite_eq_right hQE]; exact ⟨fun _ _ _ h => (by cases h), fun h => (by cases h)⟩

private theorem detectNucPlus5_equivariant (g : WF4Elem) (cell : Fin 24 → Sym5) :
    detectNucPlus5 (actSym5 g cell) =
      (detectNucPlus5 cell).map (fun t => (wf4Perm g t.1, wf4Perm g t.2.1, wf4Perm g t.2.2)) := by
  unfold detectNucPlus5 actSym5
  have hAll : allPred24 (fun i => cell (wf4PermInv g i) == .empty || cell (wf4PermInv g i) == .pulse) =
      allPred24 (fun i => cell i == .empty || cell i == .pulse) :=
    allPred24_wf4 g (fun i => cell i == .empty || cell i == .pulse)
  have hCnt : countPred24 (fun i => cell (wf4PermInv g i) == .pulse) =
      countPred24 (fun i => cell i == .pulse) :=
    countPred24_wf4 g (fun i => cell i == .pulse)
  have hDotCnt : ∀ (d : Int) (i : Fin 24),
      countPred24 (fun j => cell (wf4PermInv g j) == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == d)) =
      countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf (wf4PermInv g i)) (d4RootOf j) == d)) := by
    intro d i
    rw [countPred24_congr _ (fun j => cell (wf4PermInv g j) == .pulse &&
          (dot4 (d4RootOf (wf4PermInv g i)) (d4RootOf (wf4PermInv g j)) == d))
          (fun j => by
            have hD := (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1 (wf4PermInv g i) (wf4PermInv g j)
            rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2,
                ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 j).2] at hD
            rw [hD])]
    exact countPred24_wf4 g (fun j => cell j == .pulse && (dot4 (d4RootOf (wf4PermInv g i)) (d4RootOf j) == d))
  have hU : ∀ d1 d2 : Int,
      uniquePred24 (fun i => cell (wf4PermInv g i) == .pulse &&
        (countPred24 (fun j => cell (wf4PermInv g j) == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == d1)) == 1) &&
        (countPred24 (fun j => cell (wf4PermInv g j) == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == d2)) == 1)) =
      (uniquePred24 (fun i => cell i == .pulse &&
        (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == d1)) == 1) &&
        (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == d2)) == 1))).map (wf4Perm g) := by
    intro d1 d2
    rw [uniquePred24_congr _ (fun i => cell (wf4PermInv g i) == .pulse &&
          (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf (wf4PermInv g i)) (d4RootOf j) == d1)) == 1) &&
          (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf (wf4PermInv g i)) (d4RootOf j) == d2)) == 1))
          (fun i => by rw [hDotCnt d1 i, hDotCnt d2 i])]
    exact uniquePred24_wf4 g (fun i => cell i == .pulse &&
      (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == d1)) == 1) &&
      (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == d2)) == 1))
  rw [hAll, hCnt]
  split_ifs
  · dsimp only
    rw [hU 0 1, hU 0 (-1), hU 1 (-1)]
    cases uniquePred24 (fun i => cell i == .pulse &&
        (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == 0)) == 1) &&
        (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == 1)) == 1)) with
    | none => rfl
    | some a =>
      cases uniquePred24 (fun i => cell i == .pulse &&
          (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == 0)) == 1) &&
          (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == -1)) == 1)) with
      | none => rfl
      | some b =>
        cases uniquePred24 (fun i => cell i == .pulse &&
            (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == 1)) == 1) &&
            (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == -1)) == 1)) with
        | none => rfl
        | some c =>
          simp only [Option.map_some, isOrthPair_wf4, isInRPlus_wf4]
          split_ifs <;> rfl
  · rfl

private theorem anchoredPair5_equivariant (g : WF4Elem) (cell : Fin 24 → Sym5) :
    anchoredPair5 (actSym5 g cell) = (anchoredPair5 cell).map (fun ab => (wf4Perm g ab.1, wf4Perm g ab.2)) := by
  unfold anchoredPair5 actSym5
  rw [uniquePred24_wf4 g (fun i => cell i == .ancA), uniquePred24_wf4 g (fun i => cell i == .ancB)]
  cases uniquePred24 (fun i => cell i == .ancA) with
  | none => rfl
  | some a =>
    cases uniquePred24 (fun i => cell i == .ancB) with
    | none => rfl
    | some b =>
      simp only [Option.map_some, isOrthPair_wf4]
      split_ifs <;> rfl

private theorem classifyAnchored5_equivariant (g : WF4Elem) (hg : wf4Det g = 1)
    (cell : Fin 24 → Sym5) (a b : Fin 24) :
    classifyAnchored5 (actSym5 g cell) (wf4Perm g a) (wf4Perm g b) =
      mapSector5 g (classifyAnchored5 cell a b) := by
  unfold classifyAnchored5
  have hOE : allPred24 (fun i => !isOuter (wf4Perm g a) (wf4Perm g b) i || (actSym5 g cell i == .empty)) =
      allPred24 (fun i => !isOuter a b i || (cell i == .empty)) := by
    rw [allPred24_congr _ (fun i => !isOuter a b (wf4PermInv g i) || (cell (wf4PermInv g i) == .empty))
          (fun i => by rw [isOuter_wf4_symm]; rfl)]
    exact allPred24_wf4 g (fun i => !isOuter a b i || (cell i == .empty))
  have hPR : allPred24 (fun i => !isInP (wf4Perm g a) (wf4Perm g b) i || (actSym5 g cell i == .empty || actSym5 g cell i == .rotR)) =
      allPred24 (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR)) := by
    rw [allPred24_congr _ (fun i => !isInP a b (wf4PermInv g i) || (cell (wf4PermInv g i) == .empty || cell (wf4PermInv g i) == .rotR))
          (fun i => by rw [isInP_wf4_symm]; rfl)]
    exact allPred24_wf4 g (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR))
  have hQNC : allPred24 (fun i => !isInQ (wf4Perm g a) (wf4Perm g b) i || !isCat5 (actSym5 g cell i)) =
      allPred24 (fun i => !isInQ a b i || !isCat5 (cell i)) := by
    rw [allPred24_congr _ (fun i => !isInQ a b (wf4PermInv g i) || !isCat5 (cell (wf4PermInv g i)))
          (fun i => by rw [isInQ_wf4_symm]; rfl)]
    exact allPred24_wf4 g (fun i => !isInQ a b i || !isCat5 (cell i))
  have hQE : allPred24 (fun i => !isInQ (wf4Perm g a) (wf4Perm g b) i || (actSym5 g cell i == .empty)) =
      allPred24 (fun i => !isInQ a b i || (cell i == .empty)) := by
    rw [allPred24_congr _ (fun i => !isInQ a b (wf4PermInv g i) || (cell (wf4PermInv g i) == .empty))
          (fun i => by rw [isInQ_wf4_symm]; rfl)]
    exact allPred24_wf4 g (fun i => !isInQ a b i || (cell i == .empty))
  have hPE : allPred24 (fun i => !isInP (wf4Perm g a) (wf4Perm g b) i || (actSym5 g cell i == .empty)) =
      allPred24 (fun i => !isInP a b i || (cell i == .empty)) := by
    rw [allPred24_congr _ (fun i => !isInP a b (wf4PermInv g i) || (cell (wf4PermInv g i) == .empty))
          (fun i => by rw [isInP_wf4_symm]; rfl)]
    exact allPred24_wf4 g (fun i => !isInP a b i || (cell i == .empty))
  have hPRP : allPred24 (fun i => !isInP (wf4Perm g a) (wf4Perm g b) i ||
        (actSym5 g cell i == .empty || actSym5 g cell i == .rotR || actSym5 g cell i == .pulse)) =
      allPred24 (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR || cell i == .pulse)) := by
    rw [allPred24_congr _ (fun i => !isInP a b (wf4PermInv g i) ||
          (cell (wf4PermInv g i) == .empty || cell (wf4PermInv g i) == .rotR || cell (wf4PermInv g i) == .pulse))
          (fun i => by rw [isInP_wf4_symm]; rfl)]
    exact allPred24_wf4 g (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR || cell i == .pulse))
  have hOU : uniquePred24 (fun i => isOuter (wf4Perm g a) (wf4Perm g b) i && !(actSym5 g cell i == .empty)) =
      (uniquePred24 (fun i => isOuter a b i && !(cell i == .empty))).map (wf4Perm g) := by
    rw [uniquePred24_congr _ (fun i => isOuter a b (wf4PermInv g i) && !(cell (wf4PermInv g i) == .empty))
          (fun i => by rw [isOuter_wf4_symm]; rfl)]
    exact uniquePred24_wf4 g (fun i => isOuter a b i && !(cell i == .empty))
  have hPP : uniquePred24 (fun i => isInP (wf4Perm g a) (wf4Perm g b) i && (actSym5 g cell i == .pulse)) =
      (uniquePred24 (fun i => isInP a b i && (cell i == .pulse))).map (wf4Perm g) := by
    rw [uniquePred24_congr _ (fun i => isInP a b (wf4PermInv g i) && (cell (wf4PermInv g i) == .pulse))
          (fun i => by rw [isInP_wf4_symm]; rfl)]
    exact uniquePred24_wf4 g (fun i => isInP a b i && (cell i == .pulse))
  have hRC : countPred24 (fun i => isInP (wf4Perm g a) (wf4Perm g b) i && (actSym5 g cell i == .rotR)) =
      countPred24 (fun i => isInP a b i && (cell i == .rotR)) := by
    rw [countPred24_congr _ (fun i => isInP a b (wf4PermInv g i) && (cell (wf4PermInv g i) == .rotR))
          (fun i => by rw [isInP_wf4_symm]; rfl)]
    exact countPred24_wf4 g (fun i => isInP a b i && (cell i == .rotR))
  have hPRU : uniquePred24 (fun i => isInP (wf4Perm g a) (wf4Perm g b) i && (actSym5 g cell i == .rotR)) =
      (uniquePred24 (fun i => isInP a b i && (cell i == .rotR))).map (wf4Perm g) := by
    rw [uniquePred24_congr _ (fun i => isInP a b (wf4PermInv g i) && (cell (wf4PermInv g i) == .rotR))
          (fun i => by rw [isInP_wf4_symm]; rfl)]
    exact uniquePred24_wf4 g (fun i => isInP a b i && (cell i == .rotR))
  have hQPU : uniquePred24 (fun i => isInQ (wf4Perm g a) (wf4Perm g b) i && (actSym5 g cell i == .pulse)) =
      (uniquePred24 (fun i => isInQ a b i && (cell i == .pulse))).map (wf4Perm g) := by
    rw [uniquePred24_congr _ (fun i => isInQ a b (wf4PermInv g i) && (cell (wf4PermInv g i) == .pulse))
          (fun i => by rw [isInQ_wf4_symm]; rfl)]
    exact uniquePred24_wf4 g (fun i => isInQ a b i && (cell i == .pulse))
  have hAct : ∀ x : Fin 24, actSym5 g cell (wf4Perm g x) = cell x := fun x => by
    unfold actSym5; rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).1]
  have hInj : ∀ x y : Fin 24, (wf4Perm g x == wf4Perm g y) = (x == y) := fun x y =>
    Bool.eq_iff_iff.mpr (by simp only [beq_iff_eq]; exact (wf4Equiv g).injective.eq_iff)
  dsimp only
  rw [hOE, hPR, hQNC, hQE, hPE, hPRP, hOU, hPP, hRC, hPRU, hQPU]
  by_cases hOEc : allPred24 (fun i => !isOuter a b i || (cell i == .empty)) = true
  · rw [ite_eq_left hOEc, ite_eq_left hOEc]
    split_ifs
    · rfl
    · rfl
    · cases uniquePred24 (fun i => isInP a b i && (cell i == .rotR)) with
      | none => rfl
      | some pBar =>
        cases uniquePred24 (fun i => isInQ a b i && (cell i == .pulse)) with
        | none => rfl
        | some qIn => simp only [Option.map_some, isPerpQ_equivariant g hg]; rfl
    · rfl
    · rfl
  · rw [ite_eq_right hOEc, ite_eq_right hOEc]
    by_cases hQEc : allPred24 (fun i => !isInQ a b i || (cell i == .empty)) = true
    · rw [ite_eq_left hQEc, ite_eq_left hQEc]
      cases uniquePred24 (fun i => isOuter a b i && !(cell i == .empty)) with
      | none => rfl
      | some x =>
        simp only [Option.map_some, hAct, isInRMinus_wf4, isInQOpp_wf4, ← pOfD_equivariant g hg]
        by_cases hPx : (cell x == .pulse) = true
        · rw [ite_eq_left hPx, ite_eq_left hPx]
          by_cases hNuc : (allPred24 (fun i => !isInP a b i || (cell i == .empty)) && isInRMinus a b x) = true
          · rw [ite_eq_left hNuc, ite_eq_left hNuc]
            simp only [mapSector5, (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.2]
          · rw [ite_eq_right hNuc, ite_eq_right hNuc]
            by_cases hPRPc : allPred24 (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR || cell i == .pulse)) = true
            · rw [ite_eq_left hPRPc, ite_eq_left hPRPc]
              cases uniquePred24 (fun i => isInP a b i && (cell i == .pulse)) with
              | some p =>
                simp only [Option.map_some, ← uPlusOfP_equivariant g hg, hInj]
                split_ifs <;> rfl
              | none =>
                simp only [Option.map_none]
                split_ifs <;> rfl
            · rw [ite_eq_right hPRPc, ite_eq_right hPRPc]; rfl
        · rw [ite_eq_right hPx, ite_eq_right hPx]; rfl
    · rw [ite_eq_right hQEc, ite_eq_right hQEc]; rfl

private theorem classify5_equivariant (g : WF4Elem) (hg : wf4Det g = 1) (cell : Fin 24 → Sym5) :
    classify5 (actSym5 g cell) = mapSector5 g (classify5 cell) := by
  unfold classify5
  rw [anchoredPair5_equivariant g cell, detectNucPlus5_equivariant g cell]
  cases anchoredPair5 cell with
  | some ab =>
    simp only [Option.map_some]
    exact classifyAnchored5_equivariant g hg cell ab.1 ab.2
  | none =>
    simp only [Option.map_none]
    cases detectNucPlus5 cell with
    | none => rfl
    | some t => rfl

private theorem mkNucIn5_act (g : WF4Elem) (a b c : Fin 24) :
    actSym5 g (mkNucIn5 a b c) = mkNucIn5 (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) := by
  funext i; unfold actSym5 mkNucIn5
  have hEq : ∀ x : Fin 24, wf4PermInv g i = x ↔ i = wf4Perm g x := fun x =>
    ⟨fun h => by rw [← h, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2],
     fun h => by rw [h, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).1]⟩
  simp only [hEq]

private theorem mkNucOut5_act (g : WF4Elem) (a b c : Fin 24) :
    actSym5 g (mkNucOut5 a b c) = mkNucOut5 (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) := by
  funext i; unfold actSym5 mkNucOut5
  have hEq : ∀ x : Fin 24, wf4PermInv g i = x ↔ i = wf4Perm g x := fun x =>
    ⟨fun h => by rw [← h, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2],
     fun h => by rw [h, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).1]⟩
  simp only [hEq, (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.2]

private theorem canon_nuc_classify :
    classify5 (mkNucIn5 canonA canonB canonC) = .nucPlus canonA canonB canonC ∧
    classify5 (mkNucOut5 canonA canonB canonC) = .nucMinus canonA canonB canonC ∧
    countOcc5 (mkNucIn5 canonA canonB canonC) = 3 ∧
    countOcc5 (mkNucOut5 canonA canonB canonC) = 3 := by
  decide

private theorem countOcc5_act (g : WF4Elem) (cell : Fin 24 → Sym5) :
    countOcc5 (actSym5 g cell) = countOcc5 cell := by
  unfold countOcc5 actSym5
  exact Equiv.sum_comp (wf4Equiv g).symm (fun i => occ5 (cell i))

private theorem nuc_classify_general (a b c : Fin 24) (hab : isOrthPair a b = true) (hc : isInRPlus a b c = true) :
    classify5 (mkNucIn5 a b c) = .nucPlus a b c ∧
    classify5 (mkNucOut5 a b c) = .nucMinus a b c ∧
    countOcc5 (mkNucIn5 a b c) = 3 ∧
    countOcc5 (mkNucOut5 a b c) = 3 := by
  let g := mapAsymTripleToCanon a b c
  have hGSpec : wf4Det g = 1 ∧ wf4Perm g a = canonA ∧ wf4Perm g b = canonB ∧ wf4Perm g c = canonC :=
    mapAsymTripleToCanon_spec a b c hab hc
  obtain ⟨hDet, hGa, hGb, hGc⟩ := hGSpec
  have hgiDet : wf4Det (wf4Inv g) = 1 := by rw [te_wf4Det_inv, hDet]
  have hgiA : wf4Perm (wf4Inv g) canonA = a := by
    rw [← hGa, te_wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).1]
  have hgiB : wf4Perm (wf4Inv g) canonB = b := by
    rw [← hGb, te_wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 b).1]
  have hgiC : wf4Perm (wf4Inv g) canonC = c := by
    rw [← hGc, te_wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 c).1]
  have hInAct : mkNucIn5 a b c = actSym5 (wf4Inv g) (mkNucIn5 canonA canonB canonC) := by
    rw [mkNucIn5_act, hgiA, hgiB, hgiC]
  have hOutAct : mkNucOut5 a b c = actSym5 (wf4Inv g) (mkNucOut5 canonA canonB canonC) := by
    rw [mkNucOut5_act, hgiA, hgiB, hgiC]
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [hInAct, classify5_equivariant (wf4Inv g) hgiDet, canon_nuc_classify.1]; simp [mapSector5, hgiA, hgiB, hgiC]
  · rw [hOutAct, classify5_equivariant (wf4Inv g) hgiDet, canon_nuc_classify.2.1]; simp [mapSector5, hgiA, hgiB, hgiC]
  · rw [hInAct, countOcc5_act]; exact canon_nuc_classify.2.2.1
  · rw [hOutAct, countOcc5_act]; exact canon_nuc_classify.2.2.2

private theorem detectNucPlus5_eq_mkNucIn5 (cell : Fin 24 → Sym5) (a b c : Fin 24)
    (h : detectNucPlus5 cell = some (a, b, c)) :
    isOrthPair a b = true ∧ isInRPlus a b c = true ∧ cell = mkNucIn5 a b c := by
  unfold detectNucPlus5 at h
  split_ifs at h with hCond
  · simp only [Bool.and_eq_true, beq_iff_eq] at hCond
    obtain ⟨hOnlyP, hCnt3⟩ := hCond
    cases hpa : uniquePred24 (fun i => cell i == .pulse &&
        (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == 0)) == 1) &&
        (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == 1)) == 1)) with
    | none => simp [hpa] at h
    | some a0 =>
      cases hpb : uniquePred24 (fun i => cell i == .pulse &&
          (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == 0)) == 1) &&
          (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == -1)) == 1)) with
      | none => simp [hpa, hpb] at h
      | some b0 =>
        cases hpc : uniquePred24 (fun i => cell i == .pulse &&
            (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == 1)) == 1) &&
            (countPred24 (fun j => cell j == .pulse && (dot4 (d4RootOf i) (d4RootOf j) == -1)) == 1)) with
        | none => simp [hpa, hpb, hpc] at h
        | some c0 =>
          simp only [hpa, hpb, hpc] at h
          split_ifs at h with hTri
          simp only [Option.some.injEq, Prod.mk.injEq] at h
          obtain ⟨ha0, hb0, hc0⟩ := h
          subst a0; subst b0; subst c0
          simp only [Bool.and_eq_true] at hTri
          obtain ⟨hab, hc⟩ := hTri
          have haP : cell a = .pulse := by
            have h1 := ((uniquePred24_eq_some_iff _ a).mp hpa).1
            simp only [Bool.and_eq_true, beq_iff_eq] at h1; exact h1.1.1
          have hbP : cell b = .pulse := by
            have h1 := ((uniquePred24_eq_some_iff _ b).mp hpb).1
            simp only [Bool.and_eq_true, beq_iff_eq] at h1; exact h1.1.1
          have hcP : cell c = .pulse := by
            have h1 := ((uniquePred24_eq_some_iff _ c).mp hpc).1
            simp only [Bool.and_eq_true, beq_iff_eq] at h1; exact h1.1.1
          have hDisj := shell_disjoint_props a b c hab
          have habNe : a ≠ b := by
            intro hEq; rw [hEq, isOrthPair_self_false] at hab; cases hab
          have hcaNe : c ≠ a := fun hEq => by
            have hOut := hDisj.2.2.2.2.2.2.1 hc; rw [hEq] at hOut; simp [isOuter] at hOut
          have hcbNe : c ≠ b := fun hEq => by
            have hOut := hDisj.2.2.2.2.2.2.1 hc; rw [hEq] at hOut; simp [isOuter] at hOut
          let Pset := Finset.univ.filter (fun i : Fin 24 => (cell i == .pulse) = true)
          have hSub : ({a, b, c} : Finset (Fin 24)) ⊆ Pset := by
            intro x hx
            simp only [Finset.mem_insert, Finset.mem_singleton] at hx
            simp only [Pset, Finset.mem_filter, Finset.mem_univ, true_and, beq_iff_eq]
            rcases hx with rfl | rfl | rfl <;> assumption
          have hCard3 : ({a, b, c} : Finset (Fin 24)).card = 3 := by
            rw [Finset.card_insert_of_notMem (by simp [habNe, hcaNe.symm]),
                Finset.card_insert_of_notMem (by simp [hcbNe.symm]), Finset.card_singleton]
          have hPsetCard : Pset.card = 3 := by rw [← countPred24_eq_card]; exact hCnt3
          have hEqSet : ({a, b, c} : Finset (Fin 24)) = Pset := Finset.eq_of_subset_of_card_le hSub (by omega)
          refine ⟨hab, hc, funext fun i => ?_⟩
          unfold mkNucIn5
          by_cases hia : i = a
          · subst hia; simp [haP]
          · by_cases hib : i = b
            · subst hib; simp [hia, hbP]
            · by_cases hic : i = c
              · subst hic; simp [hia, hib, hcP]
              · simp only [hia, hib, hic, ↓reduceIte]
                have hNotP : i ∉ Pset := by rw [← hEqSet]; simp [hia, hib, hic]
                simp only [Pset, Finset.mem_filter, Finset.mem_univ, true_and, beq_iff_eq] at hNotP
                have hAll := (allPred24_eq_true_iff _).mp hOnlyP i
                simp only [Bool.or_eq_true, beq_iff_eq] at hAll
                rcases hAll with hE | hP
                · exact hE
                · exact absurd hP hNotP

private theorem classify5_nucPlus_spec (cell : Fin 24 → Sym5) (a b c : Fin 24)
    (h : classify5 cell = .nucPlus a b c) :
    isOrthPair a b = true ∧ isInRPlus a b c = true ∧ cell = mkNucIn5 a b c := by
  unfold classify5 at h
  cases hAP : anchoredPair5 cell with
  | some ab =>
    rw [hAP] at h; exact absurd h ((classifyAnchored5_ne_unanchored cell ab.1 ab.2).1 a b c)
  | none =>
    rw [hAP] at h; dsimp only at h
    cases hd : detectNucPlus5 cell with
    | none => rw [hd] at h; cases h
    | some t =>
      rcases t with ⟨a0, b0, c0⟩
      rw [hd] at h; simp only [Trackless5Sector.nucPlus.injEq] at h
      obtain ⟨ha0, hb0, hc0⟩ := h; subst a0; subst b0; subst c0
      exact detectNucPlus5_eq_mkNucIn5 cell a b c hd

private theorem anchoredPair5_eq_some_iff (cell : Fin 24 → Sym5) (a b : Fin 24) :
    anchoredPair5 cell = some (a, b) ↔
      uniquePred24 (fun i => cell i == .ancA) = some a ∧
      uniquePred24 (fun i => cell i == .ancB) = some b ∧
      isOrthPair a b = true := by
  unfold anchoredPair5
  constructor
  · intro h
    cases hA : uniquePred24 (fun i => cell i == .ancA) with
    | none => simp [hA] at h
    | some a0 =>
      cases hB : uniquePred24 (fun i => cell i == .ancB) with
      | none => simp [hA, hB] at h
      | some b0 =>
        rw [hA, hB] at h; dsimp only at h
        split_ifs at h with hOrth
        simp only [Option.some.injEq, Prod.mk.injEq] at h
        obtain ⟨ha0, hb0⟩ := h; subst a0; subst b0
        exact ⟨rfl, rfl, hOrth⟩
  · rintro ⟨hA, hB, hOrth⟩
    rw [hA, hB]; dsimp only; rw [ite_eq_left hOrth]

private theorem classify5_nucMinus_spec (cell : Fin 24 → Sym5) (a b c : Fin 24)
    (h : classify5 cell = .nucMinus a b c) :
    isOrthPair a b = true ∧ isInRPlus a b c = true ∧ cell = mkNucOut5 a b c := by
  unfold classify5 at h
  cases hAP : anchoredPair5 cell with
  | none =>
    rw [hAP] at h; dsimp only at h
    cases hd : detectNucPlus5 cell with
    | none => rw [hd] at h; cases h
    | some t => rw [hd] at h; cases h
  | some ab =>
    rcases ab with ⟨a0, b0⟩
    rw [hAP] at h; dsimp only at h
    obtain ⟨hA, hB, hOrth⟩ := (anchoredPair5_eq_some_iff cell a0 b0).mp hAP
    unfold classifyAnchored5 at h; dsimp only at h
    by_cases hOE : allPred24 (fun i => !isOuter a0 b0 i || (cell i == .empty)) = true
    · rw [ite_eq_left hOE] at h
      split_ifs at h
      cases h1 : uniquePred24 (fun i => isInP a0 b0 i && (cell i == .rotR)) <;>
      cases h2 : uniquePred24 (fun i => isInQ a0 b0 i && (cell i == .pulse)) <;> (rw [h1, h2] at h; cases h)
    · rw [ite_eq_right hOE] at h
      by_cases hQE : allPred24 (fun i => !isInQ a0 b0 i || (cell i == .empty)) = true
      · rw [ite_eq_left hQE] at h
        cases hO : uniquePred24 (fun i => isOuter a0 b0 i && !(cell i == .empty)) with
        | none => rw [hO] at h; cases h
        | some cbar =>
          rw [hO] at h; dsimp only at h
          by_cases hCbarP : (cell cbar == .pulse) = true
          · rw [ite_eq_left hCbarP] at h
            by_cases hPerm : (allPred24 (fun i => !isInP a0 b0 i || (cell i == .empty)) && isInRMinus a0 b0 cbar) = true
            · rw [ite_eq_left hPerm] at h
              simp only [Trackless5Sector.nucMinus.injEq] at h
              obtain ⟨ha0, hb0, hc0⟩ := h; subst a0; subst b0; subst hc0
              simp only [beq_iff_eq, Bool.and_eq_true] at hCbarP hPerm
              obtain ⟨hPE, hCbarRM⟩ := hPerm
              have hcRP : isInRPlus a b (oppSlot cbar) = true := by
                unfold isInRPlus; unfold isInRMinus at hCbarRM
                rw [dot4_opp_left, dot4_opp_left]
                simp only [Bool.and_eq_true, beq_iff_eq] at hCbarRM ⊢; omega
              have hAeq : cell a = .ancA := by have := ((uniquePred24_eq_some_iff _ a).mp hA).1; simpa using this
              have hBeq : cell b = .ancB := by have := ((uniquePred24_eq_some_iff _ b).mp hB).1; simpa using this
              refine ⟨hOrth, hcRP, funext fun i => ?_⟩
              unfold mkNucOut5; rw [oppSlot_invol]
              by_cases hia : i = a
              · subst hia; simp [hAeq]
              · by_cases hib : i = b
                · subst hib; simp [hia, hBeq]
                · by_cases hic : i = cbar
                  · subst hic; simp [hia, hib, hCbarP]
                  · simp only [hia, hib, hic, ↓reduceIte]
                    by_cases hq : isInQ a b i = true
                    · have := (allPred24_eq_true_iff _).mp hQE i; simp [hq] at this; exact this
                    · by_cases hp : isInP a b i = true
                      · have := (allPred24_eq_true_iff _).mp hPE i; simp [hp] at this; exact this
                      · have hOutI : isOuter a b i = true := by
                          unfold isOuter; simp [hia, hib, Bool.eq_false_iff.mpr hq, Bool.eq_false_iff.mpr hp]
                        by_contra hNeE
                        have hUniq := ((uniquePred24_eq_some_iff _ cbar).mp hO).2 i (by simp [hOutI, hNeE])
                        exact hic hUniq
            · rw [ite_eq_right hPerm] at h
              by_cases hPRP : allPred24 (fun i => !isInP a0 b0 i || (cell i == .empty || cell i == .rotR || cell i == .pulse)) = true
              · rw [ite_eq_left hPRP] at h
                cases hPP : uniquePred24 (fun i => isInP a0 b0 i && (cell i == .pulse)) with
                | some p => rw [hPP] at h; dsimp only at h; split_ifs at h
                | none => rw [hPP] at h; dsimp only at h; split_ifs at h
              · rw [ite_eq_right hPRP] at h; cases h
          · rw [ite_eq_right hCbarP] at h; cases h
      · rw [ite_eq_right hQE] at h; cases h

private theorem bgStep5_invol (cell : Fin 24 → Sym5) : bgStep5 (bgStep5 cell) = cell := by
  funext s; unfold bgStep5
  cases h1 : isCat5 (cell s) <;> cases h2 : isCat5 (cell (oppSlot s)) <;> simp [h1, h2, oppSlot_invol]

private theorem bgStep5_equivariant (g : WF4Elem) (cell : Fin 24 → Sym5) :
    actSym5 g (bgStep5 cell) = bgStep5 (actSym5 g cell) := by
  funext i; simp only [actSym5, bgStep5, te_wf4PermInv_opp]

private theorem bgStep5_countOcc5 (cell : Fin 24 → Sym5) : countOcc5 (bgStep5 cell) = countOcc5 cell := by
  let π : Fin 24 → Fin 24 := fun i => if isCat5 (cell i) || isCat5 (cell (oppSlot i)) then i else oppSlot i
  have hInvol : ∀ i : Fin 24, π (π i) = i := fun i => by
    dsimp only [π]
    cases h1 : isCat5 (cell i) <;> cases h2 : isCat5 (cell (oppSlot i)) <;> simp [h1, h2, oppSlot_invol]
  let e : Fin 24 ≃ Fin 24 := ⟨π, π, hInvol, hInvol⟩
  have hEq : bgStep5 cell = fun i => cell (e i) := funext fun i => by
    change (if isCat5 (cell i) || isCat5 (cell (oppSlot i)) then cell i else cell (oppSlot i)) =
      cell (if isCat5 (cell i) || isCat5 (cell (oppSlot i)) then i else oppSlot i)
    split_ifs <;> rfl
  unfold countOcc5; rw [hEq]; exact Equiv.sum_comp e (fun i => occ5 (cell i))

private theorem bgStep5_preserves_ancAB (cell : Fin 24 → Sym5) (s : Fin 24) :
    (bgStep5 cell s == .ancA) = (cell s == .ancA) ∧ (bgStep5 cell s == .ancB) = (cell s == .ancB) := by
  unfold bgStep5; cases cell s <;> cases cell (oppSlot s) <;> decide

private theorem bgStep5_preserves_anchoredPair5 (cell : Fin 24 → Sym5) :
    anchoredPair5 (bgStep5 cell) = anchoredPair5 cell := by
  unfold anchoredPair5
  rw [uniquePred24_congr _ _ (fun i => (bgStep5_preserves_ancAB cell i).1),
      uniquePred24_congr _ _ (fun i => (bgStep5_preserves_ancAB cell i).2)]

private theorem bgStep5_preserves_detectNucPlus_none (cell : Fin 24 → Sym5)
    (h : detectNucPlus5 cell = none) : detectNucPlus5 (bgStep5 cell) = none := by
  cases h2 : detectNucPlus5 (bgStep5 cell) with
  | none => rfl
  | some t =>
    rcases t with ⟨a, b, c⟩
    obtain ⟨hab, hc, hEq⟩ := detectNucPlus5_eq_mkNucIn5 (bgStep5 cell) a b c h2
    have hCell : cell = bgStep5 (mkNucIn5 a b c) := by rw [← hEq, bgStep5_invol]
    have hBgNuc : bgStep5 (mkNucIn5 a b c) = mkNucIn5 (oppSlot a) (oppSlot b) (oppSlot c) := by
      funext i; unfold bgStep5 mkNucIn5
      have hCat : ∀ x : Fin 24, isCat5 (if x = a then .pulse else if x = b then .pulse else if x = c then .pulse else .empty) = false := by
        intro x; split_ifs <;> rfl
      rw [hCat i, hCat (oppSlot i)]; simp only [Bool.or_self, Bool.false_eq_true, ↓reduceIte]
      have hOppIff : ∀ x : Fin 24, oppSlot i = x ↔ i = oppSlot x := fun x =>
        ⟨fun h => by rw [← h, oppSlot_invol], fun h => by rw [h, oppSlot_invol]⟩
      simp only [hOppIff]
    have hOrth' : isOrthPair (oppSlot a) (oppSlot b) = true := by
      unfold isOrthPair at hab ⊢; rw [dot4_opp_both]; exact hab
    have hc' : isInRPlus (oppSlot a) (oppSlot b) (oppSlot c) = true := by
      unfold isInRPlus at hc ⊢; rw [dot4_opp_both, dot4_opp_both]; exact hc
    have hCls := (nuc_classify_general (oppSlot a) (oppSlot b) (oppSlot c) hOrth' hc').1
    rw [← hBgNuc, ← hCell] at hCls
    unfold classify5 at hCls
    cases hAP : anchoredPair5 cell with
    | some ab => rw [hAP] at hCls; exact absurd hCls ((classifyAnchored5_ne_unanchored cell ab.1 ab.2).1 _ _ _)
    | none => rw [hAP, h] at hCls; cases hCls

private theorem classify5_bgSwap_preserved (cell : Fin 24 → Sym5) (h : classify5 cell = .bgSwap) :
    classify5 (bgStep5 cell) = .bgSwap := by
  unfold classify5 at h ⊢
  rw [bgStep5_preserves_anchoredPair5]
  cases hAP : anchoredPair5 cell with
  | some ab => rw [hAP] at h; exact absurd h (classifyAnchored5_ne_unanchored cell ab.1 ab.2).2
  | none =>
    rw [hAP] at h; dsimp only at h ⊢
    cases hd : detectNucPlus5 cell with
    | some t => rw [hd] at h; cases h
    | none => rw [bgStep5_preserves_detectNucPlus_none cell hd]

/-! ### `depPlus ↔ depMinus` Round-Trip & `countOcc5` Lemmas -/

private theorem classify5_depPlus_to_depMinus (cell : Fin 24 → Sym5) (a b p : Fin 24)
    (h : classify5 cell = .depPlus a b p) :
    classify5 (applyDepFwd5 a b p cell) = .depMinus a b p ∧
    applyDepBwd5 a b p (applyDepFwd5 a b p cell) = cell ∧
    countOcc5 (applyDepFwd5 a b p cell) = countOcc5 cell := by
  unfold classify5 at h
  cases hAP : anchoredPair5 cell with
  | none =>
    rw [hAP] at h; dsimp only at h
    cases hd : detectNucPlus5 cell with
    | none => rw [hd] at h; cases h
    | some t => rw [hd] at h; cases h
  | some ab =>
    rcases ab with ⟨a0, b0⟩
    rw [hAP] at h; dsimp only at h
    obtain ⟨hA, hB, hOrth⟩ := (anchoredPair5_eq_some_iff cell a0 b0).mp hAP
    unfold classifyAnchored5 at h; dsimp only at h
    by_cases hOE : allPred24 (fun i => !isOuter a0 b0 i || (cell i == .empty)) = true
    · rw [ite_eq_left hOE] at h
      split_ifs at h
      cases h1 : uniquePred24 (fun i => isInP a0 b0 i && (cell i == .rotR)) <;>
      cases h2 : uniquePred24 (fun i => isInQ a0 b0 i && (cell i == .pulse)) <;> (rw [h1, h2] at h; cases h)
    · rw [ite_eq_right hOE] at h
      by_cases hQE : allPred24 (fun i => !isInQ a0 b0 i || (cell i == .empty)) = true
      · rw [ite_eq_left hQE] at h
        cases hOU : uniquePred24 (fun i => isOuter a0 b0 i && !(cell i == .empty)) with
        | none => rw [hOU] at h; cases h
        | some u0 =>
          rw [hOU] at h; dsimp only at h
          by_cases hCellU : (cell u0 == .pulse) = true
          · rw [ite_eq_left hCellU] at h
            by_cases hNuc : (allPred24 (fun i => !isInP a0 b0 i || (cell i == .empty)) && isInRMinus a0 b0 u0) = true
            · rw [ite_eq_left hNuc] at h; cases h
            · rw [ite_eq_right hNuc] at h
              by_cases hPAllowed : allPred24 (fun i => !isInP a0 b0 i || (cell i == .empty || cell i == .rotR || cell i == .pulse)) = true
              · rw [ite_eq_left hPAllowed] at h
                cases hPP : uniquePred24 (fun i => isInP a0 b0 i && (cell i == .pulse)) with
                | none => rw [hPP] at h; dsimp only at h; split_ifs at h
                | some p0 =>
                  rw [hPP] at h; dsimp only at h
                  by_cases hUeq : (u0 == uPlusOfP a0 b0 p0) = true
                  · rw [ite_eq_left hUeq] at h
                    simp only [Trackless5Sector.depPlus.injEq] at h
                    obtain ⟨ha0, hb0, hp0⟩ := h; subst a0; subst b0; subst p0
                    simp only [beq_iff_eq] at hCellU hUeq; subst u0
                    have hPinP : isInP a b p = true := by
                      have := ((uniquePred24_eq_some_iff _ p).mp hPP).1; simp only [Bool.and_eq_true] at this; exact this.1
                    have hCellP : cell p = .pulse := by
                      have := ((uniquePred24_eq_some_iff _ p).mp hPP).1; simp only [Bool.and_eq_true, beq_iff_eq] at this; exact this.2
                    obtain ⟨_, hD_QO, hU_Out, hD_Out, hPofD, hUneP, hDneP, hUneD⟩ := synthesis_maps_props a b p hOrth hPinP
                    have hCellD : cell (dOfP a b p) = .empty := by
                      by_contra hNe
                      have hEqU := ((uniquePred24_eq_some_iff _ (uPlusOfP a b p)).mp hOU).2 (dOfP a b p) (by simp [hD_Out, hNe])
                      exact hUneD hEqU.symm
                    have hDisj := shell_disjoint_props a b
                    let out := applyDepFwd5 a b p cell
                    have hOutBwd : applyDepBwd5 a b p out = cell := by
                      funext i; unfold applyDepBwd5 out applyDepFwd5
                      by_cases hip : i = p
                      · subst hip; simp [hCellP]
                      · by_cases hid : i = dOfP a b p
                        · subst hid; simp [hDneP, hCellD]
                        · by_cases hiu : i = uPlusOfP a b p
                          · subst hiu; simp [hUneP, hUneD, hCellU]
                          · simp [hip, hid, hiu]
                    have hOutOcc : countOcc5 out = countOcc5 cell := by
                      unfold countOcc5
                      have hDiff : ∀ i : Fin 24,
                          occ5 (out i) + (if i = uPlusOfP a b p then 1 else 0) =
                          occ5 (cell i) + (if i = dOfP a b p then 1 else 0) := fun i => by
                        unfold out applyDepFwd5
                        by_cases hip : i = p
                        · subst hip; simp [hCellP, hUneP.symm, hDneP.symm, occ5]
                        · by_cases hiu : i = uPlusOfP a b p
                          · subst hiu; simp [hUneP, hUneD, hCellU, occ5]
                          · by_cases hid : i = dOfP a b p
                            · subst hid; simp [hDneP, hUneD.symm, hCellD, occ5]
                            · simp [hip, hiu, hid]
                      have hSum := Finset.sum_congr (Eq.refl (Finset.univ : Finset (Fin 24))) fun i _ => hDiff i
                      simp only [Finset.sum_add_distrib, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte] at hSum
                      omega
                    have hOutA : uniquePred24 (fun i => out i == .ancA) = some a := by
                      rw [uniquePred24_congr _ (fun i => cell i == .ancA)]
                      · exact hA
                      · intro i; unfold out applyDepFwd5
                        by_cases hip : i = p
                        · subst hip; simp [hCellP]
                        · by_cases hiu : i = uPlusOfP a b p
                          · subst hiu; simp [hip, hCellU]
                          · by_cases hid : i = dOfP a b p
                            · subst hid; simp [hip, hiu, hCellD]
                            · simp [hip, hiu, hid]
                    have hOutB : uniquePred24 (fun i => out i == .ancB) = some b := by
                      rw [uniquePred24_congr _ (fun i => cell i == .ancB)]
                      · exact hB
                      · intro i; unfold out applyDepFwd5
                        by_cases hip : i = p
                        · subst hip; simp [hCellP]
                        · by_cases hiu : i = uPlusOfP a b p
                          · subst hiu; simp [hip, hCellU]
                          · by_cases hid : i = dOfP a b p
                            · subst hid; simp [hip, hiu, hCellD]
                            · simp [hip, hiu, hid]
                    have hOutOE : allPred24 (fun i => !isOuter a b i || (out i == .empty)) = false := by
                      cases hoe : allPred24 (fun i => !isOuter a b i || (out i == .empty)) with
                      | false => rfl
                      | true =>
                        have hdE := (allPred24_eq_true_iff _).mp hoe (dOfP a b p)
                        simp [hD_Out, out, applyDepFwd5, hDneP, hUneD.symm] at hdE
                    have hOutQE : allPred24 (fun i => !isInQ a b i || (out i == .empty)) = true := by
                      rw [allPred24_eq_true_iff]; intro i
                      by_cases hq : isInQ a b i = true
                      · have hCE : cell i = .empty := by have := (allPred24_eq_true_iff _).mp hQE i; simp [hq] at this; exact this
                        have hip : i ≠ p := fun e => (hDisj i hOrth).2.2.1 ⟨hq, e ▸ hPinP⟩
                        have hiu : i ≠ uPlusOfP a b p := fun e => by rw [← e] at hU_Out; simp [isOuter, hq] at hU_Out
                        have hid : i ≠ dOfP a b p := fun e => by rw [← e] at hD_Out; simp [isOuter, hq] at hD_Out
                        simp [out, applyDepFwd5, hip, hiu, hid, hCE]
                      · simp [Bool.eq_false_iff.mpr hq]
                    have hOutPE : allPred24 (fun i => !isInP a b i || (out i == .empty)) = false := by
                      cases hpe : allPred24 (fun i => !isInP a b i || (out i == .empty)) with
                      | false => rfl
                      | true =>
                        have hpE := (allPred24_eq_true_iff _).mp hpe p
                        simp [hPinP, out, applyDepFwd5] at hpE
                    have hOutPR : allPred24 (fun i => !isInP a b i || (out i == .empty || out i == .rotR)) = true := by
                      rw [allPred24_eq_true_iff]; intro i
                      by_cases hp : isInP a b i = true
                      · by_cases hip : i = p
                        · subst hip; simp [out, applyDepFwd5]
                        · have hiu : i ≠ uPlusOfP a b p := fun e => by rw [← e] at hU_Out; simp [isOuter, hp] at hU_Out
                          have hid : i ≠ dOfP a b p := fun e => by rw [← e] at hD_Out; simp [isOuter, hp] at hD_Out
                          have hNotP : cell i ≠ .pulse := fun hci => hip (((uniquePred24_eq_some_iff _ p).mp hPP).2 i (by simp [hp, hci]))
                          have hAll := (allPred24_eq_true_iff _).mp hPAllowed i
                          simp only [hp, Bool.not_true, Bool.false_or, Bool.or_eq_true, beq_iff_eq] at hAll
                          rcases hAll with (hE | hR) | hP
                          · simp [out, applyDepFwd5, hip, hiu, hid, hE]
                          · simp [out, applyDepFwd5, hip, hiu, hid, hR]
                          · exact absurd hP hNotP
                      · simp [Bool.eq_false_iff.mpr hp]
                    have hOutPRP : allPred24 (fun i => !isInP a b i || (out i == .empty || out i == .rotR || out i == .pulse)) = true := by
                      rw [allPred24_eq_true_iff]; intro i
                      have := (allPred24_eq_true_iff _).mp hOutPR i
                      simp only [Bool.or_eq_true] at this ⊢
                      rcases this with h1 | (h2 | h3)
                      · simp [h1]
                      · simp [h2]
                      · simp [h3]
                    have hOutPP : uniquePred24 (fun i => isInP a b i && (out i == .pulse)) = none := by
                      unfold uniquePred24
                      have hz : countPred24 (fun i => isInP a b i && (out i == .pulse)) = 0 := by
                        rw [countPred24_eq_card, Finset.card_eq_zero, Finset.filter_eq_empty_iff]
                        intro i _; simp only [Bool.and_eq_true, beq_iff_eq, not_and]
                        intro hp hOp
                        have := (allPred24_eq_true_iff _).mp hOutPR i; simp [hp, hOp] at this
                      rw [hz]; simp
                    have hOutOU : uniquePred24 (fun i => isOuter a b i && !(out i == .empty)) = some (dOfP a b p) := by
                      rw [uniquePred24_eq_some_iff]
                      refine ⟨by simp [hD_Out, out, applyDepFwd5, hDneP, hUneD.symm], fun i hi => ?_⟩
                      simp only [Bool.and_eq_true, Bool.not_eq_true', beq_eq_false_iff_ne] at hi
                      obtain ⟨hOutI, hNeE⟩ := hi
                      by_cases hid : i = dOfP a b p
                      · exact hid
                      · have hip : i ≠ p := fun e => by rw [e] at hOutI; simp [isOuter, hPinP] at hOutI
                        by_cases hiu : i = uPlusOfP a b p
                        · subst hiu; simp [out, applyDepFwd5, hUneP] at hNeE
                        · have hCi : cell i ≠ .empty := by simpa [out, applyDepFwd5, hip, hiu, hid] using hNeE
                          have hEqU := ((uniquePred24_eq_some_iff _ (uPlusOfP a b p)).mp hOU).2 i (by simp [hOutI, hCi])
                          exact absurd hEqU hiu
                    have hOutCls : classify5 out = .depMinus a b p := by
                      unfold classify5
                      rw [(anchoredPair5_eq_some_iff out a b).mpr ⟨hOutA, hOutB, hOrth⟩]; dsimp only
                      unfold classifyAnchored5; dsimp only
                      rw [hOutOE, hOutQE, hOutOU, hOutPE, hOutPRP, hOutPP, hOutPR]
                      have hOutD : out (dOfP a b p) = .pulse := by simp [out, applyDepFwd5, hDneP, hUneD.symm]
                      have hOutP : out p = .rotR := by simp [out, applyDepFwd5]
                      simp [hOutD, hD_QO, hPofD, hOutP]
                    exact ⟨hOutCls, hOutBwd, hOutOcc⟩
                  · rw [ite_eq_right hUeq] at h; cases h
              · rw [ite_eq_right hPAllowed] at h; cases h
          · rw [ite_eq_right hCellU] at h; cases h
      · rw [ite_eq_right hQE] at h; cases h

private theorem classify5_depMinus_to_depPlus (cell : Fin 24 → Sym5) (a b p : Fin 24)
    (h : classify5 cell = .depMinus a b p) :
    classify5 (applyDepBwd5 a b p cell) = .depPlus a b p ∧
    applyDepFwd5 a b p (applyDepBwd5 a b p cell) = cell ∧
    countOcc5 (applyDepBwd5 a b p cell) = countOcc5 cell := by
  unfold classify5 at h
  cases hAP : anchoredPair5 cell with
  | none =>
    rw [hAP] at h; dsimp only at h
    cases hd : detectNucPlus5 cell with
    | none => rw [hd] at h; cases h
    | some t => rw [hd] at h; cases h
  | some ab =>
    rcases ab with ⟨a0, b0⟩
    rw [hAP] at h; dsimp only at h
    obtain ⟨hA, hB, hOrth⟩ := (anchoredPair5_eq_some_iff cell a0 b0).mp hAP
    unfold classifyAnchored5 at h; dsimp only at h
    by_cases hOE : allPred24 (fun i => !isOuter a0 b0 i || (cell i == .empty)) = true
    · rw [ite_eq_left hOE] at h
      split_ifs at h
      cases h1 : uniquePred24 (fun i => isInP a0 b0 i && (cell i == .rotR)) <;>
      cases h2 : uniquePred24 (fun i => isInQ a0 b0 i && (cell i == .pulse)) <;> (rw [h1, h2] at h; cases h)
    · rw [ite_eq_right hOE] at h
      by_cases hQE : allPred24 (fun i => !isInQ a0 b0 i || (cell i == .empty)) = true
      · rw [ite_eq_left hQE] at h
        cases hOU : uniquePred24 (fun i => isOuter a0 b0 i && !(cell i == .empty)) with
        | none => rw [hOU] at h; cases h
        | some d0 =>
          rw [hOU] at h; dsimp only at h
          by_cases hCellD : (cell d0 == .pulse) = true
          · rw [ite_eq_left hCellD] at h
            by_cases hNuc : (allPred24 (fun i => !isInP a0 b0 i || (cell i == .empty)) && isInRMinus a0 b0 d0) = true
            · rw [ite_eq_left hNuc] at h; cases h
            · rw [ite_eq_right hNuc] at h
              by_cases hPRP : allPred24 (fun i => !isInP a0 b0 i || (cell i == .empty || cell i == .rotR || cell i == .pulse)) = true
              · rw [ite_eq_left hPRP] at h
                cases hPP : uniquePred24 (fun i => isInP a0 b0 i && (cell i == .pulse)) with
                | some p0 => rw [hPP] at h; dsimp only at h; split_ifs at h
                | none =>
                  rw [hPP] at h; dsimp only at h
                  by_cases hCond : (allPred24 (fun i => !isInP a0 b0 i || (cell i == .empty || cell i == .rotR)) && isInQOpp a0 b0 d0 && (cell (pOfD a0 b0 d0) == .rotR)) = true
                  · rw [ite_eq_left hCond] at h
                    simp only [Trackless5Sector.depMinus.injEq] at h
                    obtain ⟨ha0, hb0, hp0⟩ := h; subst a0; subst b0; subst hp0
                    simp only [Bool.and_eq_true, beq_iff_eq] at hCellD hCond
                    obtain ⟨⟨hPR, hDQO⟩, hCellP⟩ := hCond
                    obtain ⟨hPinP, hDofP, _⟩ := pOfD_spec a b d0 hOrth hDQO
                    set p := pOfD a b d0
                    obtain ⟨_, _, hU_Out, hD_Out, _, hUneP, hDneP, hUneD⟩ := synthesis_maps_props a b p hOrth hPinP
                    rw [hDofP] at hD_Out hDneP hUneD
                    have hCellU : cell (uPlusOfP a b p) = .empty := by
                      by_contra hNe
                      have hEqD := ((uniquePred24_eq_some_iff _ d0).mp hOU).2 (uPlusOfP a b p) (by simp [hU_Out, hNe])
                      exact hUneD hEqD
                    have hDisj := shell_disjoint_props a b
                    let out := applyDepBwd5 a b p cell
                    have hOutFwd : applyDepFwd5 a b p out = cell := by
                      funext i; unfold applyDepFwd5 out applyDepBwd5; rw [hDofP]
                      by_cases hip : i = p
                      · subst hip; simp [hCellP]
                      · by_cases hiu : i = uPlusOfP a b p
                        · subst hiu; simp [hUneP, hCellU]
                        · by_cases hid : i = d0
                          · subst hid; simp [hDneP, hUneD.symm, hCellD]
                          · simp [hip, hiu, hid]
                    have hOutOcc : countOcc5 out = countOcc5 cell := by
                      unfold countOcc5
                      have hDiff : ∀ i : Fin 24,
                          occ5 (out i) + (if i = d0 then 1 else 0) =
                          occ5 (cell i) + (if i = uPlusOfP a b p then 1 else 0) := fun i => by
                        unfold out applyDepBwd5; rw [hDofP]
                        by_cases hip : i = p
                        · subst hip; simp [hCellP, hUneP.symm, hDneP.symm, occ5]
                        · by_cases hid : i = d0
                          · subst hid; simp [hDneP, hUneD.symm, hCellD, occ5]
                          · by_cases hiu : i = uPlusOfP a b p
                            · subst hiu; simp [hUneP, hUneD, hCellU, occ5]
                            · simp [hip, hid, hiu]
                      have hSum := Finset.sum_congr (Eq.refl (Finset.univ : Finset (Fin 24))) fun i _ => hDiff i
                      simp only [Finset.sum_add_distrib, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte] at hSum
                      omega
                    have hOutA : uniquePred24 (fun i => out i == .ancA) = some a := by
                      rw [uniquePred24_congr _ (fun i => cell i == .ancA)]
                      · exact hA
                      · intro i; unfold out applyDepBwd5; rw [hDofP]
                        by_cases hip : i = p
                        · subst hip; simp [hCellP]
                        · by_cases hid : i = d0
                          · subst hid; simp [hip, hCellD]
                          · by_cases hiu : i = uPlusOfP a b p
                            · subst hiu; simp [hip, hid, hCellU]
                            · simp [hip, hid, hiu]
                    have hOutB : uniquePred24 (fun i => out i == .ancB) = some b := by
                      rw [uniquePred24_congr _ (fun i => cell i == .ancB)]
                      · exact hB
                      · intro i; unfold out applyDepBwd5; rw [hDofP]
                        by_cases hip : i = p
                        · subst hip; simp [hCellP]
                        · by_cases hid : i = d0
                          · subst hid; simp [hip, hCellD]
                          · by_cases hiu : i = uPlusOfP a b p
                            · subst hiu; simp [hip, hid, hCellU]
                            · simp [hip, hid, hiu]
                    have hOutOE : allPred24 (fun i => !isOuter a b i || (out i == .empty)) = false := by
                      cases hoe : allPred24 (fun i => !isOuter a b i || (out i == .empty)) with
                      | false => rfl
                      | true =>
                        have huE := (allPred24_eq_true_iff _).mp hoe (uPlusOfP a b p)
                        simp [hU_Out, out, applyDepBwd5, hDofP, hUneP, hUneD] at huE
                    have hOutQE : allPred24 (fun i => !isInQ a b i || (out i == .empty)) = true := by
                      rw [allPred24_eq_true_iff]; intro i
                      by_cases hq : isInQ a b i = true
                      · have hCE : cell i = .empty := by have := (allPred24_eq_true_iff _).mp hQE i; simp [hq] at this; exact this
                        have hip : i ≠ p := fun e => (hDisj i hOrth).2.2.1 ⟨hq, e ▸ hPinP⟩
                        have hid : i ≠ d0 := fun e => by rw [← e] at hD_Out; simp [isOuter, hq] at hD_Out
                        have hiu : i ≠ uPlusOfP a b p := fun e => by rw [← e] at hU_Out; simp [isOuter, hq] at hU_Out
                        simp [out, applyDepBwd5, hDofP, hip, hid, hiu, hCE]
                      · simp [Bool.eq_false_iff.mpr hq]
                    have hOutPE : allPred24 (fun i => !isInP a b i || (out i == .empty)) = false := by
                      cases hpe : allPred24 (fun i => !isInP a b i || (out i == .empty)) with
                      | false => rfl
                      | true =>
                        have hpE := (allPred24_eq_true_iff _).mp hpe p
                        simp [hPinP, out, applyDepBwd5] at hpE
                    have hOutPRP : allPred24 (fun i => !isInP a b i || (out i == .empty || out i == .rotR || out i == .pulse)) = true := by
                      rw [allPred24_eq_true_iff]; intro i
                      by_cases hp : isInP a b i = true
                      · by_cases hip : i = p
                        · subst hip; simp [out, applyDepBwd5]
                        · have hid : i ≠ d0 := fun e => by rw [← e] at hD_Out; simp [isOuter, hp] at hD_Out
                          have hiu : i ≠ uPlusOfP a b p := fun e => by rw [← e] at hU_Out; simp [isOuter, hp] at hU_Out
                          have hR := (allPred24_eq_true_iff _).mp hPR i
                          simp only [hp, Bool.not_true, Bool.false_or, Bool.or_eq_true, beq_iff_eq] at hR
                          rcases hR with hE | hR'
                          · simp [out, applyDepBwd5, hDofP, hip, hid, hiu, hE]
                          · simp [out, applyDepBwd5, hDofP, hip, hid, hiu, hR']
                      · simp [Bool.eq_false_iff.mpr hp]
                    have hOutPP : uniquePred24 (fun i => isInP a b i && (out i == .pulse)) = some p := by
                      rw [uniquePred24_eq_some_iff]
                      refine ⟨by simp [hPinP, out, applyDepBwd5], fun i hi => ?_⟩
                      simp only [Bool.and_eq_true, beq_iff_eq] at hi
                      obtain ⟨hp, hOp⟩ := hi
                      by_cases hip : i = p
                      · exact hip
                      · have hid : i ≠ d0 := fun e => by rw [← e] at hD_Out; simp [isOuter, hp] at hD_Out
                        have hiu : i ≠ uPlusOfP a b p := fun e => by rw [← e] at hU_Out; simp [isOuter, hp] at hU_Out
                        have hCi : cell i = .pulse := by simpa [out, applyDepBwd5, hDofP, hip, hid, hiu] using hOp
                        have hR := (allPred24_eq_true_iff _).mp hPR i; simp [hp, hCi] at hR
                    have hOutOU : uniquePred24 (fun i => isOuter a b i && !(out i == .empty)) = some (uPlusOfP a b p) := by
                      rw [uniquePred24_eq_some_iff]
                      refine ⟨by simp [hU_Out, out, applyDepBwd5, hDofP, hUneP, hUneD], fun i hi => ?_⟩
                      simp only [Bool.and_eq_true, Bool.not_eq_true', beq_eq_false_iff_ne] at hi
                      obtain ⟨hOutI, hNeE⟩ := hi
                      by_cases hiu : i = uPlusOfP a b p
                      · exact hiu
                      · have hip : i ≠ p := fun e => by rw [e] at hOutI; simp [isOuter, hPinP] at hOutI
                        by_cases hid : i = d0
                        · subst hid; simp [out, applyDepBwd5, hDofP, hDneP] at hNeE
                        · have hCi : cell i ≠ .empty := by simpa [out, applyDepBwd5, hDofP, hip, hid, hiu] using hNeE
                          have hEqD := ((uniquePred24_eq_some_iff _ d0).mp hOU).2 i (by simp [hOutI, hCi])
                          exact absurd hEqD hid
                    have hOutCls : classify5 out = .depPlus a b p := by
                      unfold classify5
                      rw [(anchoredPair5_eq_some_iff out a b).mpr ⟨hOutA, hOutB, hOrth⟩]; dsimp only
                      unfold classifyAnchored5; dsimp only
                      rw [hOutOE, hOutQE, hOutOU, hOutPE, hOutPRP, hOutPP]
                      have hOutU : out (uPlusOfP a b p) = .pulse := by simp [out, applyDepBwd5, hDofP, hUneP, hUneD]
                      simp [hOutU]
                    exact ⟨hOutCls, hOutFwd, hOutOcc⟩
                  · rw [ite_eq_right hCond] at h; cases h
              · rw [ite_eq_right hPRP] at h; cases h
          · rw [ite_eq_right hCellD] at h; cases h
      · rw [ite_eq_right hQE] at h; cases h

/-! ### `Q/P`-Equiv Gate-Sector Preservation (Only Branch 1: `oEmpty = true`!) -/

private theorem isInQ_rotQ (a b q : Fin 24) : isInQ a b (rotQ a b q) = isInQ a b q := by
  by_cases h : isOrthPair a b = true ∧ isInQ a b q = true
  · rw [h.2]; exact (rotQ_spec a b q h.1 h.2).1
  · have hf : (isOrthPair a b && isInQ a b q) = false := by
      cases h1 : isOrthPair a b <;> cases h2 : isInQ a b q <;> simp_all
    unfold rotQ; rw [hf]; rfl

private theorem isInP_rotP (a b p : Fin 24) : isInP a b (rotP a b p) = isInP a b p := by
  by_cases h : isOrthPair a b = true ∧ isInP a b p = true
  · rw [h.2]; exact (rotP_spec a b p h.1 h.2).1
  · have hf : (isOrthPair a b && isInP a b p) = false := by
      cases h1 : isOrthPair a b <;> cases h2 : isInP a b p <;> simp_all
    unfold rotP; rw [hf]; rfl

private theorem rotQ_outside (a b x : Fin 24) (h : isInQ a b x = false) : rotQ a b x = x := by
  unfold rotQ; simp [h]

private theorem rotP_outside (a b x : Fin 24) (h : isInP a b x = false) : rotP a b x = x := by
  unfold rotP; simp [h]

private theorem rotQP_invariants (a b : Fin 24) :
    (∀ i, isInQ a b (rotQ a b i) = isInQ a b i) ∧
    (∀ i, isInP a b (rotQ a b i) = isInP a b i) ∧
    (∀ i, isInQ a b (rotP a b i) = isInQ a b i) ∧
    (∀ i, isInP a b (rotP a b i) = isInP a b i) ∧
    (∀ i, isInQ a b i = false → isInP a b i = false → rotQ a b i = i ∧ rotP a b i = i) := by
  have hQP : ∀ i, isInP a b (rotQ a b i) = isInP a b i := fun i => by
    by_cases hq : isInQ a b i = true
    · by_cases hab : isOrthPair a b = true
      · have hD := shell_disjoint_props a b
        have h1 : isInP a b i = false := by cases h : isInP a b i <;> [rfl; exact absurd ⟨hq, h⟩ (hD i hab).2.2.1]
        have h2 : isInP a b (rotQ a b i) = false := by
          cases h : isInP a b (rotQ a b i) <;> [rfl; exact absurd ⟨(isInQ_rotQ a b i).trans hq, h⟩ (hD _ hab).2.2.1]
        rw [h1, h2]
      · simp [rotQ, Bool.eq_false_iff.mpr hab]
    · rw [rotQ_outside a b i (Bool.eq_false_iff.mpr hq)]
  have hPQ : ∀ i, isInQ a b (rotP a b i) = isInQ a b i := fun i => by
    by_cases hp : isInP a b i = true
    · by_cases hab : isOrthPair a b = true
      · have hD := shell_disjoint_props a b
        have h1 : isInQ a b i = false := by cases h : isInQ a b i <;> [rfl; exact absurd ⟨h, hp⟩ (hD i hab).2.2.1]
        have h2 : isInQ a b (rotP a b i) = false := by
          cases h : isInQ a b (rotP a b i) <;> [rfl; exact absurd ⟨h, (isInP_rotP a b i).trans hp⟩ (hD _ hab).2.2.1]
        rw [h1, h2]
      · simp [rotP, Bool.eq_false_iff.mpr hab]
    · rw [rotP_outside a b i (Bool.eq_false_iff.mpr hp)]
  exact ⟨isInQ_rotQ a b, hQP, hPQ, isInP_rotP a b,
    fun i hqf hpf => ⟨rotQ_outside a b i hqf, rotP_outside a b i hpf⟩⟩

private theorem isPerpQ_rot_preserved (a b p q : Fin 24) :
    isPerpQ a b (rotP a b p) (rotQ a b q) = isPerpQ a b p q := by
  by_cases hab : isOrthPair a b = true
  · set g := mapOrthPairToCanon a b
    obtain ⟨hDet, hA, hB⟩ := mapOrthPairToCanon_spec a b hab
    rw [← isPerpQ_equivariant g hDet a b (rotP a b p) (rotQ a b q),
        ← isPerpQ_equivariant g hDet a b p q,
        rotP_equivariant g hDet, rotQ_equivariant g hDet, hA, hB]
    exact canon_perp_laws.1 (wf4Perm g p) (wf4Perm g q)
  · unfold isPerpQ; rw [Bool.eq_false_iff.mpr hab]; rfl

private theorem isPerpQ_rotQ2_preserved (a b p q : Fin 24) :
    isPerpQ a b p (rotQ a b (rotQ a b q)) = isPerpQ a b p q := by
  by_cases hab : isOrthPair a b = true
  · set g := mapOrthPairToCanon a b
    obtain ⟨hDet, hA, hB⟩ := mapOrthPairToCanon_spec a b hab
    rw [← isPerpQ_equivariant g hDet a b p (rotQ a b (rotQ a b q)),
        ← isPerpQ_equivariant g hDet a b p q,
        rotQ_equivariant g hDet, rotQ_equivariant g hDet, hA, hB]
    exact canon_perp_laws.2 (wf4Perm g p) (wf4Perm g q)
  · unfold isPerpQ; rw [Bool.eq_false_iff.mpr hab]; rfl

private theorem isPerpQ_rotInv_preserved (a b p q : Fin 24) :
    isPerpQ a b (rotPInv a b p) (rotQInv a b q) = isPerpQ a b p q := by
  unfold rotPInv rotQInv
  rw [isPerpQ_rot_preserved, isPerpQ_rot_preserved, isPerpQ_rot_preserved]

private theorem qp_equiv_helpers (a b : Fin 24) :
    (∀ i, isInQ a b (rotQ2Equiv a b i) = isInQ a b i) ∧
    (∀ i, isInP a b (rotQ2Equiv a b i) = isInP a b i) ∧
    (∀ i, isInQ a b i = false → isInP a b i = false → rotQ2Equiv a b i = i) ∧
    (∀ i, isInQ a b (rotQEquiv a b i) = isInQ a b i) ∧
    (∀ i, isInP a b (rotQEquiv a b i) = isInP a b i) ∧
    (∀ i, isInQ a b i = false → isInP a b i = false → rotQEquiv a b i = i) ∧
    (∀ i, isInQ a b ((rotQEquiv a b).symm i) = isInQ a b i) ∧
    (∀ i, isInP a b ((rotQEquiv a b).symm i) = isInP a b i) ∧
    (∀ i, isInQ a b i = false → isInP a b i = false → (rotQEquiv a b).symm i = i) ∧
    (∀ i, isInQ a b (rotQPEquiv a b i) = isInQ a b i) ∧
    (∀ i, isInP a b (rotQPEquiv a b i) = isInP a b i) ∧
    (∀ i, isInQ a b i = false → isInP a b i = false → rotQPEquiv a b i = i) ∧
    (∀ i, isInQ a b ((rotQPEquiv a b).symm i) = isInQ a b i) ∧
    (∀ i, isInP a b ((rotQPEquiv a b).symm i) = isInP a b i) ∧
    (∀ i, isInQ a b i = false → isInP a b i = false → (rotQPEquiv a b).symm i = i) := by
  obtain ⟨hQQ, hQP, hPQ, hPP, hOut⟩ := rotQP_invariants a b
  have hQInvQ : ∀ i, isInQ a b (rotQInv a b i) = isInQ a b i := fun i => by unfold rotQInv; rw [hQQ, hQQ, hQQ]
  have hQInvP : ∀ i, isInP a b (rotQInv a b i) = isInP a b i := fun i => by unfold rotQInv; rw [hQP, hQP, hQP]
  have hPInvQ : ∀ i, isInQ a b (rotPInv a b i) = isInQ a b i := fun i => by unfold rotPInv; rw [hPQ, hPQ, hPQ]
  have hPInvP : ∀ i, isInP a b (rotPInv a b i) = isInP a b i := fun i => by unfold rotPInv; rw [hPP, hPP, hPP]
  have hQInvOut : ∀ i, isInQ a b i = false → isInP a b i = false → rotQInv a b i = i := fun i hq hp => by
    unfold rotQInv; rw [(hOut i hq hp).1, (hOut i hq hp).1, (hOut i hq hp).1]
  have hPInvOut : ∀ i, isInQ a b i = false → isInP a b i = false → rotPInv a b i = i := fun i hq hp => by
    unfold rotPInv; rw [(hOut i hq hp).2, (hOut i hq hp).2, (hOut i hq hp).2]
  refine ⟨fun i => by change isInQ a b (rotQ a b (rotQ a b i)) = _; rw [hQQ, hQQ],
    fun i => by change isInP a b (rotQ a b (rotQ a b i)) = _; rw [hQP, hQP],
    fun i hq hp => by change rotQ a b (rotQ a b i) = i; rw [(hOut i hq hp).1, (hOut i hq hp).1],
    hQQ, hQP, fun i hq hp => (hOut i hq hp).1,
    hQInvQ, hQInvP, hQInvOut,
    fun i => by change isInQ a b (rotQ a b (rotP a b i)) = _; rw [hQQ, hPQ],
    fun i => by change isInP a b (rotQ a b (rotP a b i)) = _; rw [hQP, hPP],
    fun i hq hp => by change rotQ a b (rotP a b i) = i; rw [(hOut i hq hp).2, (hOut i hq hp).1],
    fun i => by change isInQ a b (rotPInv a b (rotQInv a b i)) = _; rw [hPInvQ, hQInvQ],
    fun i => by change isInP a b (rotPInv a b (rotQInv a b i)) = _; rw [hPInvP, hQInvP],
    fun i hq hp => by change rotPInv a b (rotQInv a b i) = i; rw [hQInvOut i hq hp, hPInvOut i hq hp]⟩

private theorem rotQPEquiv_act_P_Q (a b pBar qIn : Fin 24)
    (hpInP : isInP a b pBar = true) (hqInQ : isInQ a b qIn = true) :
    rotQPEquiv a b pBar = rotP a b pBar ∧
    rotQPEquiv a b qIn = rotQ a b qIn ∧
    (rotQPEquiv a b).symm pBar = rotPInv a b pBar ∧
    (rotQPEquiv a b).symm qIn = rotQInv a b qIn ∧
    rotQ2Equiv a b pBar = pBar := by
  by_cases hab : isOrthPair a b = true
  · have hD := shell_disjoint_props a b
    have hqfP : isInQ a b pBar = false := by cases h : isInQ a b pBar <;> [rfl; exact absurd ⟨h, hpInP⟩ (hD pBar hab).2.2.1]
    have hpfQ : isInP a b qIn = false := by cases h : isInP a b qIn <;> [rfl; exact absurd ⟨hqInQ, h⟩ (hD qIn hab).2.2.1]
    have hqfP' : isInQ a b (rotP a b pBar) = false := by
      cases h : isInQ a b (rotP a b pBar) <;> [rfl; exact absurd ⟨h, (isInP_rotP a b pBar).trans hpInP⟩ (hD _ hab).2.2.1]
    have hpfQ' : isInP a b (rotQInv a b qIn) = false := by
      cases h : isInP a b (rotQInv a b qIn) <;> [rfl; exact absurd ⟨(qp_equiv_helpers a b).2.2.2.2.2.2.1 qIn ▸ hqInQ, h⟩ (hD _ hab).2.2.1]
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · change rotQ a b (rotP a b pBar) = rotP a b pBar; exact rotQ_outside a b _ hqfP'
    · change rotQ a b (rotP a b qIn) = rotQ a b qIn; rw [rotP_outside a b qIn hpfQ]
    · change rotPInv a b (rotQInv a b pBar) = rotPInv a b pBar
      unfold rotQInv; rw [rotQ_outside a b pBar hqfP, rotQ_outside a b pBar hqfP, rotQ_outside a b pBar hqfP]
    · change rotPInv a b (rotQInv a b qIn) = rotQInv a b qIn
      unfold rotPInv; rw [rotP_outside a b _ hpfQ', rotP_outside a b _ hpfQ', rotP_outside a b _ hpfQ']
    · change rotQ a b (rotQ a b pBar) = pBar; rw [rotQ_outside a b pBar hqfP, rotQ_outside a b pBar hqfP]
  · have hf : isOrthPair a b = false := Bool.eq_false_iff.mpr hab
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · change rotQ a b (rotP a b pBar) = rotP a b pBar; simp [rotQ, rotP, hf]
    · change rotQ a b (rotP a b qIn) = rotQ a b qIn; simp [rotQ, rotP, hf]
    · change rotPInv a b (rotQInv a b pBar) = rotPInv a b pBar; simp [rotQInv, rotPInv, rotQ, rotP, hf]
    · change rotPInv a b (rotQInv a b qIn) = rotQInv a b qIn; simp [rotQInv, rotPInv, rotQ, rotP, hf]
    · change rotQ a b (rotQ a b pBar) = pBar; simp [rotQ, hf]

private theorem qp_equiv_preserves_gate (cell : Fin 24 → Sym5) (a b : Fin 24) (e : Fin 24 ≃ Fin 24)
    (heQ : ∀ i, isInQ a b (e i) = isInQ a b i)
    (heP : ∀ i, isInP a b (e i) = isInP a b i)
    (heOut : ∀ i, isInQ a b i = false → isInP a b i = false → e i = i) :
    (classify5 cell = .gateWire a b → classify5 (fun i => cell (e i)) = .gateWire a b) ∧
    (classify5 cell = .gateTurn a b → classify5 (fun i => cell (e i)) = .gateTurn a b) ∧
    (∀ pBar qIn perp, classify5 cell = .gateRE a b pBar qIn perp →
      (isInP a b pBar = true → isInQ a b qIn = true → isPerpQ a b (e.symm pBar) (e.symm qIn) = isPerpQ a b pBar qIn) →
      classify5 (fun i => cell (e i)) = .gateRE a b (e.symm pBar) (e.symm qIn) perp) := by
  have hMain : ∀ s : Trackless5Sector, classify5 cell = s →
      (s = .gateWire a b → classify5 (fun i => cell (e i)) = .gateWire a b) ∧
      (s = .gateTurn a b → classify5 (fun i => cell (e i)) = .gateTurn a b) ∧
      (∀ pBar qIn perp, s = .gateRE a b pBar qIn perp →
        (isInP a b pBar = true → isInQ a b qIn = true → isPerpQ a b (e.symm pBar) (e.symm qIn) = isPerpQ a b pBar qIn) →
        classify5 (fun i => cell (e i)) = .gateRE a b (e.symm pBar) (e.symm qIn) perp) := by
    intro s hCls
    unfold classify5 at hCls
    cases hAP : anchoredPair5 cell with
    | none =>
      rw [hAP] at hCls; dsimp only at hCls
      cases hd : detectNucPlus5 cell with
      | none =>
        rw [hd] at hCls
        exact ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
      | some t =>
        rw [hd] at hCls
        exact ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
    | some ab =>
      rcases ab with ⟨a0, b0⟩
      rw [hAP] at hCls; dsimp only at hCls
      obtain ⟨hA, hB, hOrth⟩ := (anchoredPair5_eq_some_iff cell a0 b0).mp hAP
      -- Check if classifyAnchored5 cell a0 b0 is in Branch 1 (oEmpty = true)
      unfold classifyAnchored5 at hCls; dsimp only at hCls
      by_cases hOE : allPred24 (fun i => !isOuter a0 b0 i || (cell i == .empty)) = true
      · -- Branch 1: only gateWire/gateTurn/gateRE/anchoredId; extract a0 = a, b0 = b in each positive case
        have hLift : ∀ (hEqA : a0 = a) (hEqB : b0 = b),
            anchoredPair5 (fun i => cell (e i)) = some (a, b) ∧
            allPred24 (fun i => !isOuter a b i || (cell (e i) == .empty)) = true ∧
            allPred24 (fun i => !isInP a b i || (cell (e i) == .empty || cell (e i) == .rotR)) =
              allPred24 (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR)) ∧
            allPred24 (fun i => !isInQ a b i || !isCat5 (cell (e i))) =
              allPred24 (fun i => !isInQ a b i || !isCat5 (cell i)) ∧
            countPred24 (fun i => isInP a b i && (cell (e i) == .rotR)) =
              countPred24 (fun i => isInP a b i && (cell i == .rotR)) ∧
            uniquePred24 (fun i => isInP a b i && (cell (e i) == .rotR)) =
              (uniquePred24 (fun i => isInP a b i && (cell i == .rotR))).map e.symm ∧
            uniquePred24 (fun i => isInQ a b i && (cell (e i) == .pulse)) =
              (uniquePred24 (fun i => isInQ a b i && (cell i == .pulse))).map e.symm := by
          intro hEqA hEqB; subst hEqA; subst hEqB
          have hDisj := shell_disjoint_props a0 b0
          have hea : e a0 = a0 := heOut a0
            (by cases h : isInQ a0 b0 a0 <;> [rfl; exact absurd ⟨Or.inl rfl, h⟩ (hDisj a0 hOrth).1])
            (by cases h : isInP a0 b0 a0 <;> [rfl; exact absurd ⟨Or.inl rfl, h⟩ (hDisj a0 hOrth).2.1])
          have heb : e b0 = b0 := heOut b0
            (by cases h : isInQ a0 b0 b0 <;> [rfl; exact absurd ⟨Or.inr rfl, h⟩ (hDisj b0 hOrth).1])
            (by cases h : isInP a0 b0 b0 <;> [rfl; exact absurd ⟨Or.inr rfl, h⟩ (hDisj b0 hOrth).2.1])
          have heOuter : ∀ i, isOuter a0 b0 (e i) = isOuter a0 b0 i := fun i => by
            unfold isOuter
            have h1 : (e i == a0) = (i == a0) := Bool.eq_iff_iff.mpr (by simp only [beq_iff_eq]; (conv_lhs => rw [← hea]); exact e.injective.eq_iff)
            have h2 : (e i == b0) = (i == b0) := Bool.eq_iff_iff.mpr (by simp only [beq_iff_eq]; (conv_lhs => rw [← heb]); exact e.injective.eq_iff)
            rw [h1, h2, heQ, heP]
          have hA' : uniquePred24 (fun i => cell (e i) == .ancA) = some a0 := by
            simpa [hA, show e.symm a0 = a0 from by simpa [hea] using e.symm_apply_apply a0] using
              uniquePred24_comp_equiv_fwd e (fun i => cell i == .ancA)
          have hB' : uniquePred24 (fun i => cell (e i) == .ancB) = some b0 := by
            simpa [hB, show e.symm b0 = b0 from by simpa [heb] using e.symm_apply_apply b0] using
              uniquePred24_comp_equiv_fwd e (fun i => cell i == .ancB)
          refine ⟨(anchoredPair5_eq_some_iff _ a0 b0).mpr ⟨hA', hB', hOrth⟩, ?_, ?_, ?_, ?_, ?_, ?_⟩
          · rw [allPred24_congr _ (fun i => !isOuter a0 b0 (e i) || (cell (e i) == .empty)) (fun i => by rw [heOuter]),
                allPred24_comp_equiv e (fun i => !isOuter a0 b0 i || (cell i == .empty))]; exact hOE
          · rw [allPred24_congr _ (fun i => !isInP a0 b0 (e i) || (cell (e i) == .empty || cell (e i) == .rotR)) (fun i => by rw [heP])]
            exact allPred24_comp_equiv e (fun i => !isInP a0 b0 i || (cell i == .empty || cell i == .rotR))
          · rw [allPred24_congr _ (fun i => !isInQ a0 b0 (e i) || !isCat5 (cell (e i))) (fun i => by rw [heQ])]
            exact allPred24_comp_equiv e (fun i => !isInQ a0 b0 i || !isCat5 (cell i))
          · rw [countPred24_congr _ (fun i => isInP a0 b0 (e i) && (cell (e i) == .rotR)) (fun i => by rw [heP])]
            exact countPred24_comp_equiv e (fun i => isInP a0 b0 i && (cell i == .rotR))
          · rw [uniquePred24_congr _ (fun i => isInP a0 b0 (e i) && (cell (e i) == .rotR)) (fun i => by rw [heP])]
            exact uniquePred24_comp_equiv_fwd e (fun i => isInP a0 b0 i && (cell i == .rotR))
          · rw [uniquePred24_congr _ (fun i => isInQ a0 b0 (e i) && (cell (e i) == .pulse)) (fun i => by rw [heQ])]
            exact uniquePred24_comp_equiv_fwd e (fun i => isInQ a0 b0 i && (cell i == .pulse))
        rw [ite_eq_left hOE] at hCls
        split_ifs at hCls with hCond hR0 hR4 hR1
        · refine ⟨fun h => ?_, fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
          rw [h] at hCls; simp only [Trackless5Sector.gateWire.injEq] at hCls
          obtain ⟨hEqA, hEqB⟩ := hCls
          obtain ⟨hAP', hOE', hPR', hQNC', hRC', _, _⟩ := hLift hEqA hEqB
          subst hEqA; subst hEqB
          unfold classify5; rw [hAP']; dsimp only; unfold classifyAnchored5; dsimp only
          rw [hOE', hPR', hQNC', hRC']; simp [hCond, hR0]
        · refine ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => ?_, fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
          rw [h] at hCls; simp only [Trackless5Sector.gateTurn.injEq] at hCls
          obtain ⟨hEqA, hEqB⟩ := hCls
          obtain ⟨hAP', hOE', hPR', hQNC', hRC', _, _⟩ := hLift hEqA hEqB
          subst hEqA; subst hEqB
          unfold classify5; rw [hAP']; dsimp only; unfold classifyAnchored5; dsimp only
          rw [hOE', hPR', hQNC', hRC']; simp [hCond, hR0, hR4]
        · cases hP2 : uniquePred24 (fun i => isInP a0 b0 i && (cell i == .rotR)) with
          | none =>
            rw [hP2] at hCls
            exact ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
          | some pBar0 =>
            cases hQ2 : uniquePred24 (fun i => isInQ a0 b0 i && (cell i == .pulse)) with
            | none =>
              rw [hP2, hQ2] at hCls
              exact ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
            | some qIn0 =>
              rw [hP2, hQ2] at hCls; dsimp only at hCls
              refine ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun pBar qIn perp h hFix => ?_⟩
              rw [h] at hCls; simp only [Trackless5Sector.gateRE.injEq] at hCls
              obtain ⟨hEqA, hEqB, hEqP, hEqQ, hEqPerp⟩ := hCls
              obtain ⟨hAP', hOE', hPR', hQNC', hRC', hPRU', hQPU'⟩ := hLift hEqA hEqB
              subst hEqA; subst hEqB; subst hEqP; subst hEqQ; subst hEqPerp
              have hpInP : isInP a0 b0 pBar0 = true := ((Bool.and_eq_true _ _).mp ((uniquePred24_eq_some_iff _ pBar0).mp hP2).1).1
              have hqInQ : isInQ a0 b0 qIn0 = true := ((Bool.and_eq_true _ _).mp ((uniquePred24_eq_some_iff _ qIn0).mp hQ2).1).1
              unfold classify5; rw [hAP']; dsimp only; unfold classifyAnchored5; dsimp only
              rw [hOE', hPR', hQNC', hRC', hPRU', hQPU', hP2, hQ2]
              rw [ite_eq_left rfl, ite_eq_left hCond, ite_eq_right hR0, ite_eq_right hR4, ite_eq_left hR1]
              simp only [Option.map_some]
              rw [hFix hpInP hqInQ]
        · exact ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
        · exact ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
      · -- Branch 2 (oEmpty = false): NEVER produces gateWire / gateTurn / gateRE!
        rw [ite_eq_right hOE] at hCls
        by_cases hQE : allPred24 (fun i => !isInQ a0 b0 i || (cell i == .empty)) = true
        · rw [ite_eq_left hQE] at hCls
          cases hOU : uniquePred24 (fun i => isOuter a0 b0 i && !(cell i == .empty)) with
          | none =>
            rw [hOU] at hCls
            exact ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
          | some x =>
            rw [hOU] at hCls; dsimp only at hCls
            by_cases hPx : (cell x == .pulse) = true
            · rw [ite_eq_left hPx] at hCls
              by_cases hNuc : (allPred24 (fun i => !isInP a0 b0 i || (cell i == .empty)) && isInRMinus a0 b0 x) = true
              · rw [ite_eq_left hNuc] at hCls
                exact ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
              · rw [ite_eq_right hNuc] at hCls
                by_cases hPRP : allPred24 (fun i => !isInP a0 b0 i || (cell i == .empty || cell i == .rotR || cell i == .pulse)) = true
                · rw [ite_eq_left hPRP] at hCls
                  cases hPP : uniquePred24 (fun i => isInP a0 b0 i && (cell i == .pulse)) with
                  | some p =>
                    rw [hPP] at hCls; dsimp only at hCls; split_ifs at hCls <;>
                    exact ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
                  | none =>
                    rw [hPP] at hCls; dsimp only at hCls; split_ifs at hCls <;>
                    exact ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
                · rw [ite_eq_right hPRP] at hCls
                  exact ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
            · rw [ite_eq_right hPx] at hCls
              exact ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
        · rw [ite_eq_right hQE] at hCls
          exact ⟨fun h => (by rw [h] at hCls; cases hCls), fun h => (by rw [h] at hCls; cases hCls), fun _ _ _ h _ => (by rw [h] at hCls; cases hCls)⟩
  exact hMain (classify5 cell) rfl

private theorem trackless5_inv_left (cell : Fin 24 → Sym5) :
    localTrackless5Inv (localTrackless5 cell) = cell := by
  cases hCls : classify5 cell with
  | nucPlus a b c =>
    obtain ⟨hab, hc, hEq⟩ := classify5_nucPlus_spec cell a b c hCls
    have hOut := (nuc_classify_general a b c hab hc).2.1
    simp only [localTrackless5, localTrackless5Inv, hCls, hOut]; exact hEq.symm
  | nucMinus a b c =>
    obtain ⟨hab, hc, hEq⟩ := classify5_nucMinus_spec cell a b c hCls
    have hIn := (nuc_classify_general a b c hab hc).1
    simp only [localTrackless5, localTrackless5Inv, hCls, hIn]; exact hEq.symm
  | depPlus a b p =>
    obtain ⟨hCls', hBwd, _⟩ := classify5_depPlus_to_depMinus cell a b p hCls
    simp only [localTrackless5, localTrackless5Inv, hCls, hCls']; exact hBwd
  | depMinus a b p =>
    obtain ⟨hCls', hFwd, _⟩ := classify5_depMinus_to_depPlus cell a b p hCls
    simp only [localTrackless5, localTrackless5Inv, hCls, hCls']; exact hFwd
  | gateWire a b =>
    obtain ⟨hQ, hP, hOut, _⟩ := qp_equiv_helpers a b
    have hCls' := (qp_equiv_preserves_gate cell a b (rotQ2Equiv a b).symm hQ hP hOut).1 hCls
    simp only [localTrackless5, localTrackless5Inv, hCls, hCls']
    funext i; exact congrArg cell (rotQ_pow4 a b i)
  | gateTurn a b =>
    obtain ⟨_, _, _, _, _, _, hQI, hPI, hOutI, _⟩ := qp_equiv_helpers a b
    have hCls' := (qp_equiv_preserves_gate cell a b (rotQEquiv a b).symm hQI hPI hOutI).2.1 hCls
    simp only [localTrackless5, localTrackless5Inv, hCls, hCls']
    funext i; exact congrArg cell ((rotQEquiv a b).symm_apply_apply i)
  | gateRE a b pBar qIn perp =>
    cases perp with
    | true =>
      obtain ⟨_, _, _, _, _, _, _, _, _, _, _, _, hQPI, hPPI, hOutPI⟩ := qp_equiv_helpers a b
      have hCls' := (qp_equiv_preserves_gate cell a b (rotQPEquiv a b).symm hQPI hPPI hOutPI).2.2 pBar qIn true hCls
        (fun hp hq => by
          have hA := rotQPEquiv_act_P_Q a b pBar qIn hp hq
          change isPerpQ a b (rotQPEquiv a b pBar) (rotQPEquiv a b qIn) = isPerpQ a b pBar qIn
          rw [hA.1, hA.2.1, isPerpQ_rot_preserved])
      simp only [localTrackless5, localTrackless5Inv, hCls, hCls', ↓reduceIte]
      funext i; exact congrArg cell ((rotQPEquiv a b).symm_apply_apply i)
    | false =>
      obtain ⟨hQ, hP, hOut, _⟩ := qp_equiv_helpers a b
      have hCls' := (qp_equiv_preserves_gate cell a b (rotQ2Equiv a b).symm hQ hP hOut).2.2 pBar qIn false hCls
        (fun hp hq => by
          have hPFix := (rotQPEquiv_act_P_Q a b pBar qIn hp hq).2.2.2.2
          change isPerpQ a b (rotQ2Equiv a b pBar) (rotQ a b (rotQ a b qIn)) = isPerpQ a b pBar qIn
          rw [hPFix, isPerpQ_rotQ2_preserved])
      simp only [localTrackless5, localTrackless5Inv, hCls, hCls', Bool.false_eq_true, ↓reduceIte]
      funext i; exact congrArg cell (rotQ_pow4 a b i)
  | anchoredId => simp only [localTrackless5, localTrackless5Inv, hCls]
  | bgSwap =>
    have hCls' := classify5_bgSwap_preserved cell hCls
    simp only [localTrackless5, localTrackless5Inv, hCls, hCls']; exact bgStep5_invol cell

private theorem trackless5_inv_right (cell : Fin 24 → Sym5) :
    localTrackless5 (localTrackless5Inv cell) = cell := by
  cases hCls : classify5 cell with
  | nucPlus a b c =>
    obtain ⟨hab, hc, hEq⟩ := classify5_nucPlus_spec cell a b c hCls
    have hOut := (nuc_classify_general a b c hab hc).2.1
    simp only [localTrackless5, localTrackless5Inv, hCls, hOut]; exact hEq.symm
  | nucMinus a b c =>
    obtain ⟨hab, hc, hEq⟩ := classify5_nucMinus_spec cell a b c hCls
    have hIn := (nuc_classify_general a b c hab hc).1
    simp only [localTrackless5, localTrackless5Inv, hCls, hIn]; exact hEq.symm
  | depPlus a b p =>
    obtain ⟨hCls', hBwd, _⟩ := classify5_depPlus_to_depMinus cell a b p hCls
    simp only [localTrackless5, localTrackless5Inv, hCls, hCls']; exact hBwd
  | depMinus a b p =>
    obtain ⟨hCls', hFwd, _⟩ := classify5_depMinus_to_depPlus cell a b p hCls
    simp only [localTrackless5, localTrackless5Inv, hCls, hCls']; exact hFwd
  | gateWire a b =>
    obtain ⟨hQ, hP, hOut, _⟩ := qp_equiv_helpers a b
    have hCls' := (qp_equiv_preserves_gate cell a b (rotQ2Equiv a b) hQ hP hOut).1 hCls
    simp only [localTrackless5, localTrackless5Inv, hCls, hCls']
    funext i; exact congrArg cell (rotQ_pow4 a b i)
  | gateTurn a b =>
    obtain ⟨_, _, _, hQ, hP, hOut, _⟩ := qp_equiv_helpers a b
    have hCls' := (qp_equiv_preserves_gate cell a b (rotQEquiv a b) hQ hP hOut).2.1 hCls
    simp only [localTrackless5, localTrackless5Inv, hCls, hCls']
    funext i; exact congrArg cell ((rotQEquiv a b).apply_symm_apply i)
  | gateRE a b pBar qIn perp =>
    cases perp with
    | true =>
      obtain ⟨_, _, _, _, _, _, _, _, _, hQP, hPP, hOutP, _⟩ := qp_equiv_helpers a b
      have hCls' := (qp_equiv_preserves_gate cell a b (rotQPEquiv a b) hQP hPP hOutP).2.2 pBar qIn true hCls
        (fun hp hq => by
          have hA := rotQPEquiv_act_P_Q a b pBar qIn hp hq
          rw [hA.2.2.1, hA.2.2.2.1, isPerpQ_rotInv_preserved])
      simp only [localTrackless5, localTrackless5Inv, hCls, hCls', ↓reduceIte]
      funext i; exact congrArg cell ((rotQPEquiv a b).apply_symm_apply i)
    | false =>
      obtain ⟨hQ, hP, hOut, _⟩ := qp_equiv_helpers a b
      have hCls' := (qp_equiv_preserves_gate cell a b (rotQ2Equiv a b) hQ hP hOut).2.2 pBar qIn false hCls
        (fun hp hq => by
          have hPFix := (rotQPEquiv_act_P_Q a b pBar qIn hp hq).2.2.2.2
          change isPerpQ a b (rotQ2Equiv a b pBar) (rotQ a b (rotQ a b qIn)) = isPerpQ a b pBar qIn
          rw [hPFix, isPerpQ_rotQ2_preserved])
      simp only [localTrackless5, localTrackless5Inv, hCls, hCls', Bool.false_eq_true, ↓reduceIte]
      funext i; exact congrArg cell (rotQ_pow4 a b i)
  | anchoredId => simp only [localTrackless5, localTrackless5Inv, hCls]
  | bgSwap =>
    have hCls' := classify5_bgSwap_preserved cell hCls
    simp only [localTrackless5, localTrackless5Inv, hCls, hCls']; exact bgStep5_invol cell

private theorem trackless5_equivariant (g : WF4Elem) (hg : wf4Det g = 1) (cell : Fin 24 → Sym5) :
    actSym5 g (localTrackless5 cell) = localTrackless5 (actSym5 g cell) := by
  have hClsEq := classify5_equivariant g hg cell
  have hEqI : ∀ x i : Fin 24, wf4PermInv g i = x ↔ i = wf4Perm g x := fun x i =>
    ⟨fun h => by rw [← h, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2],
     fun h => by rw [h, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).1]⟩
  have hRotQ2Inv : ∀ a b i : Fin 24, wf4PermInv g (rotQ (wf4Perm g a) (wf4Perm g b) (rotQ (wf4Perm g a) (wf4Perm g b) i)) =
      rotQ a b (rotQ a b (wf4PermInv g i)) := fun a b i => by
    apply wf4Perm_injective g
    rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2,
        rotQ_equivariant g hg, rotQ_equivariant g hg, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2]
  have hRotQInv : ∀ a b i : Fin 24, wf4PermInv g (rotQInv (wf4Perm g a) (wf4Perm g b) i) =
      rotQInv a b (wf4PermInv g i) := fun a b i => by
    apply wf4Perm_injective g
    rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2,
        rotQInv_equivariant g hg, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2]
  have hRotPInv : ∀ a b i : Fin 24, wf4PermInv g (rotPInv (wf4Perm g a) (wf4Perm g b) i) =
      rotPInv a b (wf4PermInv g i) := fun a b i => by
    apply wf4Perm_injective g
    rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2,
        rotPInv_equivariant g hg, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2]
  cases hCls : classify5 cell with
  | nucPlus a b c =>
    rw [hCls] at hClsEq; simp only [localTrackless5, hCls, hClsEq, mapSector5]
    exact mkNucOut5_act g a b c
  | nucMinus a b c =>
    rw [hCls] at hClsEq; simp only [localTrackless5, hCls, hClsEq, mapSector5]
    exact mkNucIn5_act g a b c
  | depPlus a b p =>
    rw [hCls] at hClsEq; simp only [localTrackless5, hCls, hClsEq, mapSector5]
    funext i; unfold actSym5 applyDepFwd5
    rw [← uPlusOfP_equivariant g hg, ← dOfP_equivariant g hg]
    simp only [hEqI]
  | depMinus a b p =>
    rw [hCls] at hClsEq; simp only [localTrackless5, hCls, hClsEq, mapSector5]
    funext i; unfold actSym5 applyDepBwd5
    rw [← uPlusOfP_equivariant g hg, ← dOfP_equivariant g hg]
    simp only [hEqI]
  | gateWire a b =>
    rw [hCls] at hClsEq; simp only [localTrackless5, hCls, hClsEq, mapSector5]
    funext i
    change cell (rotQ a b (rotQ a b (wf4PermInv g i))) =
      cell (wf4PermInv g (rotQ (wf4Perm g a) (wf4Perm g b) (rotQ (wf4Perm g a) (wf4Perm g b) i)))
    rw [hRotQ2Inv]
  | gateTurn a b =>
    rw [hCls] at hClsEq; simp only [localTrackless5, hCls, hClsEq, mapSector5]
    funext i
    change cell (rotQInv a b (wf4PermInv g i)) = cell (wf4PermInv g (rotQInv (wf4Perm g a) (wf4Perm g b) i))
    rw [hRotQInv]
  | gateRE a b pBar qIn perp =>
    rw [hCls] at hClsEq; simp only [localTrackless5, hCls, hClsEq, mapSector5]
    cases perp with
    | true =>
      simp only [↓reduceIte]; funext i
      change cell (rotPInv a b (rotQInv a b (wf4PermInv g i))) =
        cell (wf4PermInv g (rotPInv (wf4Perm g a) (wf4Perm g b) (rotQInv (wf4Perm g a) (wf4Perm g b) i)))
      rw [hRotPInv, hRotQInv]
    | false =>
      simp only [Bool.false_eq_true, ↓reduceIte]; funext i
      change cell (rotQ a b (rotQ a b (wf4PermInv g i))) =
        cell (wf4PermInv g (rotQ (wf4Perm g a) (wf4Perm g b) (rotQ (wf4Perm g a) (wf4Perm g b) i)))
      rw [hRotQ2Inv]
  | anchoredId => rw [hCls] at hClsEq; simp only [localTrackless5, hCls, hClsEq, mapSector5]
  | bgSwap =>
    rw [hCls] at hClsEq; simp only [localTrackless5, hCls, hClsEq, mapSector5]
    exact bgStep5_equivariant g cell

private theorem trackless5_countOcc5 (cell : Fin 24 → Sym5) :
    countOcc5 (localTrackless5 cell) = countOcc5 cell := by
  cases hCls : classify5 cell with
  | nucPlus a b c =>
    obtain ⟨hab, hc, hEq⟩ := classify5_nucPlus_spec cell a b c hCls
    have hC := nuc_classify_general a b c hab hc
    simp only [localTrackless5, hCls]; rw [hEq, hC.2.2.1, hC.2.2.2]
  | nucMinus a b c =>
    obtain ⟨hab, hc, hEq⟩ := classify5_nucMinus_spec cell a b c hCls
    have hC := nuc_classify_general a b c hab hc
    simp only [localTrackless5, hCls]; rw [hEq, hC.2.2.1, hC.2.2.2]
  | depPlus a b p =>
    simp only [localTrackless5, hCls]; exact (classify5_depPlus_to_depMinus cell a b p hCls).2.2
  | depMinus a b p =>
    simp only [localTrackless5, hCls]; exact (classify5_depMinus_to_depPlus cell a b p hCls).2.2
  | gateWire a b =>
    simp only [localTrackless5, hCls]; unfold countOcc5
    exact Equiv.sum_comp (rotQ2Equiv a b).symm (fun i => occ5 (cell i))
  | gateTurn a b =>
    simp only [localTrackless5, hCls]; unfold countOcc5
    exact Equiv.sum_comp (rotQEquiv a b).symm (fun i => occ5 (cell i))
  | gateRE a b pBar qIn perp =>
    simp only [localTrackless5, hCls]; unfold countOcc5
    cases perp with
    | true => simp only [↓reduceIte]; exact Equiv.sum_comp (rotQPEquiv a b).symm (fun i => occ5 (cell i))
    | false => simp only [Bool.false_eq_true, ↓reduceIte]; exact Equiv.sum_comp (rotQ2Equiv a b).symm (fun i => occ5 (cell i))
  | anchoredId => simp only [localTrackless5, hCls]
  | bgSwap => simp only [localTrackless5, hCls]; exact bgStep5_countOcc5 cell

/-- **Headline Theorem 3 (5-Symbol Trackless Local Bijection, `W(F_4)^+`-Equivariance & Conservation):**
    Across ALL `5^24` local states (`∀ cell : Fin 24 → Sym5`), `localTrackless5` is:
    1. Exactly left-invertible (`localTrackless5Inv (localTrackless5 cell) = cell`),
    2. Exactly right-invertible (`localTrackless5 (localTrackless5Inv cell) = cell`),
    3. Unconditionally `W(F_4)^+`-equivariant across all `576` proper rotations (`wf4Det g = 1`),
    4. Exactly `N_occ`-conserving (`countOcc5 (localTrackless5 cell) = countOcc5 cell`), and
    5. Quiescent-fixing (`localTrackless5 (fun _ => .empty) = fun _ => .empty`). -/
theorem thm_trackless5_bijective_equivariant_conservative :
    (∀ cell : Fin 24 → Sym5, localTrackless5Inv (localTrackless5 cell) = cell) ∧
    (∀ cell : Fin 24 → Sym5, localTrackless5 (localTrackless5Inv cell) = cell) ∧
    (∀ (g : WF4Elem), wf4Det g = 1 → ∀ cell : Fin 24 → Sym5,
      actSym5 g (localTrackless5 cell) = localTrackless5 (actSym5 g cell)) ∧
    (∀ cell : Fin 24 → Sym5, countOcc5 (localTrackless5 cell) = countOcc5 cell) ∧
    (localTrackless5 (fun _ => .empty) = fun _ => .empty) := by
  refine ⟨trackless5_inv_left, trackless5_inv_right, trackless5_equivariant, trackless5_countOcc5, ?_⟩
  have hBg : classify5 (fun _ => .empty) = .bgSwap := by decide
  funext s; simp [localTrackless5, hBg, bgStep5]


/-! ## Section 5: Headline Theorem 4 — Synthesis Witnesses & Global Bijection on Infinite `{3,4,3,4}` -/

def streamExch {W α : Type} (step : W → Fin 24 → W) (cfg : W → Fin 24 → α) : W → Fin 24 → α :=
  fun w s => cfg (step w s) s

def liftLocal {W α : Type} (L : (Fin 24 → α) → (Fin 24 → α)) (cfg : W → Fin 24 → α) : W → Fin 24 → α :=
  fun w => L (cfg w)

def globalPCA {W α : Type} (step : W → Fin 24 → W) (L : (Fin 24 → α) → (Fin 24 → α)) :
    (W → Fin 24 → α) → (W → Fin 24 → α) :=
  fun cfg => streamExch step (liftLocal L cfg)

def globalPCAInv {W α : Type} (step : W → Fin 24 → W) (LInv : (Fin 24 → α) → (Fin 24 → α)) :
    (W → Fin 24 → α) → (W → Fin 24 → α) :=
  fun cfg => liftLocal LInv (streamExch step cfg)

def coxeterStep (w : Mat5) (s : Fin 24) : Mat5 := mat5Mul w (facetRefl s)

private theorem coxeterStep_invol (w : Mat5) (s : Fin 24) :
    coxeterStep (coxeterStep w s) s = w := by
  unfold coxeterStep
  apply Matrix.of.injective
  have hRefl : mat5Mul (facetRefl s) (facetRefl s) = mat5Id :=
    thm_reflection_involution (facetNormal s) (thm_24_facets_geometry.2.2.1 s)
  rw [toMat5_mul, toMat5_mul, Matrix.mul_assoc, ← toMat5_mul, hRefl, toMat5_id, mul_one]

def witnessNucSeed : Fin 24 → Sym5 := mkNucIn5 canonA canonB canonC

def witnessDepSeed : Fin 24 → Sym5 :=
  fun i => if i = canonA then .ancA else if i = canonB then .ancB
    else if i = ⟨20, by decide⟩ then .pulse
    else if i = uPlusOfP canonA canonB ⟨20, by decide⟩ then .pulse else .empty

def witnessRESeed : Fin 24 → Sym5 :=
  fun i => if i = canonA then .ancA else if i = canonB then .ancB
    else if i = ⟨20, by decide⟩ then .rotR
    else if i = qNorth canonA canonB ⟨20, by decide⟩ then .pulse else .empty

/-- **Headline Theorem 4 (Trackless Synthesis Witnesses, Reflection Breaking & Global `{3,4,3,4}` Bijection):**
    1. **Pure `P`-only chiral anchor nucleation:** `localTrackless5 witnessNucSeed = mkNucOut5 0 1 12`.
    2. **Pure `P`-driven `R`-deposition:** `localTrackless5 witnessDepSeed` places `rotR@20` and bulk
       exhaust `pulse@dOfP(0,1,20)`, upgrading a `0-R` wire to a `1-R` Morita RE gate.
    3. **Live Morita RE bar rotation on synthesized gate:** `localTrackless5 witnessRESeed` rotates the
       `rotR` bar from `20` to `rotP 0 1 20` and turns the signal pulse by `90°` (`rotQ`).
    4. **Improper reflection breaking:** `wf4Parity` (`wf4Det = -1`) strictly breaks `localTrackless5`
       equivariance on `witnessRESeed`.
    5. **Unconditional global bijectivity on infinite 4D `{3,4,3,4}`:**
       `U_trackless5 = globalPCA coxeterStep localTrackless5` is globally bijective on
       `Mat5 → Fin 24 → Sym5` with exact radius-1 local inverse
       `globalPCAInv coxeterStep localTrackless5Inv`. -/
theorem thm_trackless5_synthesis_witnesses_and_global_bijection :
    (localTrackless5 witnessNucSeed = mkNucOut5 canonA canonB canonC) ∧
    (localTrackless5 witnessDepSeed ⟨20, by decide⟩ = .rotR ∧
     localTrackless5 witnessDepSeed (dOfP canonA canonB ⟨20, by decide⟩) = .pulse ∧
     localTrackless5 witnessDepSeed (uPlusOfP canonA canonB ⟨20, by decide⟩) = .empty) ∧
    (localTrackless5 witnessRESeed (rotP canonA canonB ⟨20, by decide⟩) = .rotR ∧
     localTrackless5 witnessRESeed (rotQ canonA canonB (qNorth canonA canonB ⟨20, by decide⟩)) = .pulse) ∧
    (wf4Det wf4Parity = -1 ∧
     actSym5 wf4Parity (localTrackless5 witnessRESeed) ≠ localTrackless5 (actSym5 wf4Parity witnessRESeed)) ∧
    ((∀ cfg : Mat5 → Fin 24 → Sym5,
        globalPCAInv coxeterStep localTrackless5Inv (globalPCA coxeterStep localTrackless5 cfg) = cfg ∧
        globalPCA coxeterStep localTrackless5 (globalPCAInv coxeterStep localTrackless5Inv cfg) = cfg) ∧
     Function.Bijective (globalPCA coxeterStep localTrackless5)) := by
  have hNuc : localTrackless5 witnessNucSeed = mkNucOut5 canonA canonB canonC := by
    funext i; exact (by decide : ∀ x : Fin 24, localTrackless5 witnessNucSeed x = mkNucOut5 canonA canonB canonC x) i
  have hDep : localTrackless5 witnessDepSeed ⟨20, by decide⟩ = .rotR ∧
      localTrackless5 witnessDepSeed (dOfP canonA canonB ⟨20, by decide⟩) = .pulse ∧
      localTrackless5 witnessDepSeed (uPlusOfP canonA canonB ⟨20, by decide⟩) = .empty := by
    decide
  have hRE : localTrackless5 witnessRESeed (rotP canonA canonB ⟨20, by decide⟩) = .rotR ∧
      localTrackless5 witnessRESeed (rotQ canonA canonB (qNorth canonA canonB ⟨20, by decide⟩)) = .pulse := by
    decide
  have hParCell : actSym5 wf4Parity witnessRESeed =
      fun i => if i = canonA then .ancA else if i = canonB then .ancB
        else if i = ⟨21, by decide⟩ then .rotR
        else if i = ⟨9, by decide⟩ then .pulse else .empty := by
    funext i; unfold actSym5 witnessRESeed
    have hEqI : ∀ x : Fin 24, wf4PermInv wf4Parity i = x ↔ i = wf4Perm wf4Parity x := fun x =>
      ⟨fun h => by rw [← h, ((thm_wf4_action_orthogonal_and_bijective wf4Parity).2.2.1 i).2],
       fun h => by rw [h, ((thm_wf4_action_orthogonal_and_bijective wf4Parity).2.2.1 x).1]⟩
    simp only [hEqI,
      show wf4Perm wf4Parity canonA = canonA by decide,
      show wf4Perm wf4Parity canonB = canonB by decide,
      show wf4Perm wf4Parity ⟨20, by decide⟩ = ⟨21, by decide⟩ by decide,
      show wf4Perm wf4Parity (qNorth canonA canonB ⟨20, by decide⟩) = ⟨9, by decide⟩ by decide]
  have hParBreak : actSym5 wf4Parity (localTrackless5 witnessRESeed) ≠
      localTrackless5 (actSym5 wf4Parity witnessRESeed) := by
    intro hEq
    have hSlot20 : wf4Perm wf4Parity (rotP canonA canonB ⟨20, by decide⟩) = ⟨20, by decide⟩ := by decide
    have hLHS : actSym5 wf4Parity (localTrackless5 witnessRESeed) ⟨20, by decide⟩ = .rotR := by
      rw [← hSlot20]; unfold actSym5
      rw [((thm_wf4_action_orthogonal_and_bijective wf4Parity).2.2.1 _).1]
      exact hRE.1
    have hRHS : localTrackless5 (actSym5 wf4Parity witnessRESeed) ⟨20, by decide⟩ = .empty := by
      rw [hParCell]; decide
    have hAt := congrFun hEq ⟨20, by decide⟩
    rw [hLHS, hRHS] at hAt; cases hAt
  have hStream : ∀ cfg : Mat5 → Fin 24 → Sym5,
      streamExch coxeterStep (streamExch coxeterStep cfg) = cfg := fun cfg => by
    funext w s; unfold streamExch; rw [coxeterStep_invol w s]
  have hLeft : ∀ cfg : Mat5 → Fin 24 → Sym5,
      globalPCAInv coxeterStep localTrackless5Inv (globalPCA coxeterStep localTrackless5 cfg) = cfg := fun cfg => by
    unfold globalPCAInv globalPCA; rw [hStream]; funext w; exact trackless5_inv_left (cfg w)
  have hRight : ∀ cfg : Mat5 → Fin 24 → Sym5,
      globalPCA coxeterStep localTrackless5 (globalPCAInv coxeterStep localTrackless5Inv cfg) = cfg := fun cfg => by
    unfold globalPCAInv globalPCA
    have hLift : liftLocal localTrackless5 (liftLocal localTrackless5Inv (streamExch coxeterStep cfg)) =
        streamExch coxeterStep cfg := funext fun w => trackless5_inv_right (streamExch coxeterStep cfg w)
    rw [hLift, hStream]
  exact ⟨hNuc, hDep, hRE, ⟨by decide, hParBreak⟩,
    ⟨fun cfg => ⟨hLeft cfg, hRight cfg⟩,
     ⟨Function.LeftInverse.injective hLeft, Function.RightInverse.surjective hRight⟩⟩⟩

end Trackless
end Vibe

end
