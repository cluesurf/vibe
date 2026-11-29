import Vibe.Geometry
import Vibe.CoxeterTransport
import Vibe.Chirality
import Vibe.BallisticDoublon
import Mathlib.Data.Finset.Basic
import Mathlib.Data.Finset.Card
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.FinCases

/-!
# Vibe Theory: Full `W(F_4)` Symmetry, Pure Binary `|Σ| = 2` Min-State, Curved Rails & Isotropic Kari Undecidability

Lean `4.35.0` + Mathlib formalization of the structural theorems for Paper 0020 Open Problems 1, 2,
and 5 on the infinite four-dimensional hyperbolic honeycomb `{3,4,3,4}`:

**Scope Note:**
- **Open Problems 1 & 2a:** Lean proves local and global infinite-`{3,4,3,4}` Coxeter PCA
  bijectivity, full `1,152`-element `W(F_4)` equivariance, conservation, quiescence, and single-cell
  gate witnesses (`0-R`, `4-R`, `1-R` Morita RE, and mirror-twin turners). Multi-step
  horosphere/curved circuit simulation, bulk-neighbor dimer disjointness, and Morita-RE universality
  compilation are demonstrated in `test/verify/paper0020-open-problems-1-2-5.ts` (not proved as a
  simulation theorem inside Lean).
- **Open Problem 5:** Lean proves the exact structural reduction properties of `globalKari T`
  (`1,152`-element `W(F_4)` isotropy, `horoMat` injectivity, `ValidZ2Tiling T → ¬ Injective`,
  `ValidFiniteSnakeCycle T → ¬ Injective ∧ ¬ Surjective`, and `NoInfiniteValidChain T → Bijective`
  without Moore-Myhill). Kari's (1990/1994) / Gurevich-Koryakov's (1972) 2D plane-filling
  directed-snake undecidability theorem and the pullback from arbitrary infinite valid `Mat5` chains
  to `ℤ^2` tilings are external published premises reduced from, not formalized inside Lean.

1. **Open Problem 1 — Full Reflection-Including `W(F_4)` (`1,152`-Element) Homogeneous Bijective CA:**
   - **Theorem 1 (`thm_op1_k4_handed_motif_regular_wf4_orbit`):**
     Sharp `k ≤ 3` improper-reflection obstruction (`Vibe.thm_k3_pointwise_improper_stabilizer`),
     exact `1,152`-element regular full-`W(F_4)` orbit with trivial stabilizer `{wf4Id}` for the
     canonical handed `k = 4` anchor quad `(0, 1, 12, 11)` (with the `576` right-handed `det4 = +2`
     / `576` left-handed `det4 = -2` sign split and order-`4` cyclicity proved in private lemmas),
     and orientation-covariant maps `rotQFull`, `rotPFull`, `qNorthFull`, `isPerpQFull` proved
     unconditionally equivariant under ALL `1,152` elements of full `W(F_4)` (proper AND improper
     reflections).
   - **Theorem 2 (`thm_op1_full_wf4_rule_bijective_equivariant_conservative`):**
     The `5`-symbol homogeneous reversible local rule `localFullWF4` (and explicit inverse
     `localFullWF4Inv`) over `Sym5 = {empty, pulse, ancA, ancB, rotR}` (ZERO extra symbols beyond
     `localUniv5`!) using the handed `k = 4` anchor `{A@a, B@b, B@c, B@d}`, unifying `0-R`
     wire/crossover, `4-R` handed `90°` turner, `1-R` handed Morita Rotary Element, and empty-space
     ballistic flight + catalyst bounce `bgStep5`; proved bijective on ALL `5^24` local states,
     **unconditionally `1,152`-element `W(F_4)`-equivariant** (proper AND improper!), per-species
     conservative, quiescent-stationary, globally bijective on infinite `{3,4,3,4}`, and certified
     with a live `wf4Parity` mirror-twin chirality witness.

2. **Open Problem 2 — Minimal State Count `|Σ| = 2` (Pure Binary `Bool`) & Purely Curved Hyperbolic Rails:**
   - **Theorem 3 (`thm_op2_binary_small_weight_obstructions`):**
     Exact small-weight obstructions for pure binary `|Σ| = 2` (`Bool`):
     - `N_occ = 1`: every `W(F_4)^+`-equivariant `N_occ`-conserving binary rule acts on 1-occupied
       cells as EITHER identity (`bounce`) OR straight geodesic (`oppSlot`), ruling out 1-body turns
       and showing simultaneous lone-pulse empty-space flight + lone-facet static bounce dimers
       requires `|Σ| ≥ 3`.
     - `N_occ = 2`: every distinct binary 2-port cell `{a, b}` (`552` ordered pairs) admits an
       orientation-reversing `W(F_4)^+` symmetry fixing `{a, b}` setwise.
   - **Theorem 4 (`thm_op2_binary_min_state_full_wf4_rule`):**
     At the **absolute information-theoretic minimum `|Σ| = 2` (`Bool`)**, the 6-port binary anchor
     `A_bin = {2, 6, 7, 10, 12, 14} ⊂ Fin 24 \ (Q(0,1) ∪ P(0,1))` has trivial full-`W(F_4)`
     stabilizer `{wf4Id}` and is **uniquely recoverable across ALL `96` canonical gate states**
     (`S_Q ⊆ Q(0,1)`, `|S_P| ∈ {0, 1, 4}`), yielding the pure-binary homogeneous local rule
     `localBin2 : (Fin 24 → Bool) → (Fin 24 → Bool)` (and closed-form inverse `localBin2Inv`)
     unifying `0-R` wire/crossover, `4-R` turner, and `1-R` Morita RE — proved unconditionally
     bijective across ALL `2^24` binary states, **full `1,152`-element `W(F_4)`-equivariant**,
     `N_occ`-conserving, quiescent-stationary, certified on concrete `0-R`/`4-R`/`1-R`/mirror
     witnesses, and globally bijective on infinite `{3,4,3,4}`.
   - **Theorem 5 (`thm_op2_purely_curved_hyperbolic_rails`):**
     Exact hyperbolic rail recurrence `H_2(antiRail a (n+2)) + H_2(antiRail a n) = 6 H_2(antiRail a (n+1))`
     and exponential growth `H_2(antiRail a (n+1)) ≥ 6 * 5^n` for all `a : Fin 24` and `n : Nat`,
     exact obtuse `dot4 = -1` curved rail `(F_0, F_6)` Cayley-Hamilton recurrence, unconditional
     **No-Horosphere Theorem** over every ordered commutative ring `K` containing `√2` (including
     `ℝ` and `ℚ(√2)`: `(F_0 F_3) v = v ∧ 2 B_K(v, v) = 0 → v = 0`, proving NO horosphere centered at
     ANY ideal boundary point `ξ ∈ ∂ℍ^4` is invariant under the hyperbolic rail!), and an exact
     non-horosphere closed curved loop `(F_4 F_20)^2 = I_5`.

3. **Open Problem 5 — Strict `1,152`-Element `W(F_4)`-Isotropic Kari / Wang-Tile Undecidability:**
   - **Theorem 6 (`thm_op5_wf4_isotropic_kari_reduction`):**
     For ANY directed 2D Wang tile set `T`, construction of the strictly **`1,152`-element
     `W(F_4)`-isotropic** radius-1 cellular automaton `globalKari T` on infinite `{3,4,3,4}`
     (using exact dot-product-defined compass ports `(qE, qW, qN, qS)` from the handed `k = 4`
     frame), exact injective `ℤ^2` horosphere embedding `horoMat : Int → Int → Mat5` with linear
     coordinate recovery `(8 x, 8 y)` and 4-parity frame compatibility, and direct proof WITHOUT
     Moore-Myhill that:
     - `ValidZ2Tiling T → ¬ Function.Injective (globalKari T)` (explicit `c_0 ≠ c_1` on `H ⊂ {3,4,3,4}`),
     - `ValidFiniteSnakeCycle T → ¬ Function.Injective (globalKari T) ∧ ¬ Function.Surjective (globalKari T)`
       (explicit finite-support non-injectivity AND Garden-of-Eden parity-sum non-surjectivity),
     - `NoInfiniteValidChain T → Function.Bijective (globalKari T)` (explicit peeling inverse),
     - Concrete certified Lean witnesses `tileSetCycle4` (`¬ Injective ∧ ¬ Surjective`) and
       `tileSetEmpty1` (`Bijective`).

Zero `sorry`, zero `axiom`, zero `native_decide`, machine-checked by Lean `4.35.0` + Mathlib.
-/

set_option autoImplicit false

namespace Vibe
namespace FullSymmetry

/-! ## Section 0: Shared `W(F_4)` Group-Action & `Fin 24` Predicate Infrastructure -/

/-- Exact `4 × 4` determinant of four `Vec4` rows (alias for `Vibe.det4Vecs`). -/
abbrev det4 := det4Vecs

/-- Exact `5 × 5` Coxeter facet reflection over `ℤ[√2]` (alias for `Vibe.faceReflection`). -/
abbrev facetRefl := faceReflection

/-- `Fin 24` bijection `wf4Perm g` packaged as an `Equiv`. -/
def wf4Equiv (g : WF4Elem) : Fin 24 ≃ Fin 24 where
  toFun := wf4Perm g
  invFun := wf4PermInv g
  left_inv := fun a => ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).1
  right_inv := fun a => ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).2

private theorem fs_det4_wf4 (g : WF4Elem) (a b c d : Fin 24) :
    det4 (d4RootOf (wf4Perm g a)) (d4RootOf (wf4Perm g b))
         (d4RootOf (wf4Perm g c)) (d4RootOf (wf4Perm g d)) =
      wf4Det g * det4 (d4RootOf a) (d4RootOf b) (d4RootOf c) (d4RootOf d) :=
  thm_wf4_det4_transformation g a b c d

private theorem fs_vec4_cancel_scale2 (u v : Vec4) (h : scaleVec4 2 u = scaleVec4 2 v) : u = v := by
  rcases u with ⟨u0, u1, u2, u3⟩; rcases v with ⟨v0, v1, v2, v3⟩
  simp only [scaleVec4, Prod.mk.injEq] at h
  rcases h with ⟨h0, h1, h2, h3⟩
  have e0 : u0 = v0 := by omega
  have e1 : u1 = v1 := by omega
  have e2 : u2 = v2 := by omega
  have e3 : u3 = v3 := by omega
  subst e0; subst e1; subst e2; subst e3; rfl

private theorem fs_mat4Vec_scale2 (M : Mat4) (v : Vec4) :
    mat4Vec M (scaleVec4 2 v) = scaleVec4 2 (mat4Vec M v) := by
  rcases v with ⟨v0, v1, v2, v3⟩
  simp only [mat4Vec, scaleVec4, sum4, coord4, Prod.mk.injEq]
  refine ⟨?_, ?_, ?_, ?_⟩ <;> ring

private theorem fs_mat4Vec_scale_mat (s : Int) (M : Mat4) (v : Vec4) :
    mat4Vec (fun i j => s * M i j) v = scaleVec4 s (mat4Vec M v) := by
  rcases v with ⟨v0, v1, v2, v3⟩
  simp only [mat4Vec, scaleVec4, sum4, coord4, Prod.mk.injEq]
  refine ⟨?_, ?_, ?_, ?_⟩ <;> ring

private theorem fs_mat4Vec_mul (A B : Mat4) (v : Vec4) :
    mat4Vec (mat4Mul A B) v = mat4Vec A (mat4Vec B v) := by
  rcases v with ⟨v0, v1, v2, v3⟩
  simp only [mat4Vec, mat4Mul, sum4, coord4, Prod.mk.injEq]
  refine ⟨?_, ?_, ?_, ?_⟩ <;> ring

private theorem fs_d4RootOf_inj : ∀ x y : Fin 24, d4RootOf x = d4RootOf y → x = y := by
  decide

private theorem fs_wf4Perm_mul (g1 g2 : WF4Elem) (a : Fin 24) :
    wf4Perm (wf4Mul g1 g2) a = wf4Perm g1 (wf4Perm g2 a) := by
  have hV : mat4Vec (mat4Mul (wf4Mat2 g1) (wf4Mat2 g2)) (d4RootOf a) =
      scaleVec4 2 (mat4Vec (wf4Mat2 (wf4Mul g1 g2)) (d4RootOf a)) := by
    rw [thm_wf4_semidirect_order_1152.1 g1 g2, fs_mat4Vec_scale_mat]
  rw [fs_mat4Vec_mul,
      (thm_wf4_action_orthogonal_and_bijective g2).2.2.2.1 a,
      fs_mat4Vec_scale2,
      (thm_wf4_action_orthogonal_and_bijective g1).2.2.2.1 _,
      (thm_wf4_action_orthogonal_and_bijective (wf4Mul g1 g2)).2.2.2.1 a] at hV
  exact fs_d4RootOf_inj _ _ (fs_vec4_cancel_scale2 _ _ (fs_vec4_cancel_scale2 _ _ hV.symm))

private theorem fs_wf4Perm_id : ∀ a : Fin 24, wf4Perm wf4Id a = a := by
  decide

private theorem fs_wf4Mul_assoc (g1 g2 g3 : WF4Elem) :
    wf4Mul (wf4Mul g1 g2) g3 = wf4Mul g1 (wf4Mul g2 g3) := by
  apply thm_wf4_semidirect_order_1152.2.2.2.1
  intro a
  rw [fs_wf4Perm_mul, fs_wf4Perm_mul, fs_wf4Perm_mul, fs_wf4Perm_mul]

private theorem fs_wf4Mul_id_left (g : WF4Elem) : wf4Mul wf4Id g = g := by
  apply thm_wf4_semidirect_order_1152.2.2.2.1
  intro a; rw [fs_wf4Perm_mul, fs_wf4Perm_id]

private theorem fs_wf4Mul_id_right (g : WF4Elem) : wf4Mul g wf4Id = g := by
  apply thm_wf4_semidirect_order_1152.2.2.2.1
  intro a; rw [fs_wf4Perm_mul, fs_wf4Perm_id]

private theorem fs_wf4Mul_inv_left (g : WF4Elem) : wf4Mul (wf4Inv g) g = wf4Id := by
  have hS3Inv : ∀ c : Fin 6, s3Mul (s3Inv c) c = ⟨0, by decide⟩ ∧
      s3Mul (s3Inv c) ⟨0, by decide⟩ = s3Inv c ∧ s3Mul ⟨0, by decide⟩ c = c := by decide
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
  rw [hInvFac, hGFac, fs_wf4Mul_assoc, ← fs_wf4Mul_assoc uD vD vS, hMid, fs_wf4Mul_id_left, hEnd]

private theorem fs_wf4Perm_wf4Inv (g : WF4Elem) (a : Fin 24) :
    wf4Perm (wf4Inv g) a = wf4PermInv g a := by
  have h := fs_wf4Perm_mul (wf4Inv g) g (wf4PermInv g a)
  rw [fs_wf4Mul_inv_left, fs_wf4Perm_id, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).2] at h
  exact h.symm

private theorem fs_wf4Mul_inv_right (g : WF4Elem) : wf4Mul g (wf4Inv g) = wf4Id := by
  apply thm_wf4_semidirect_order_1152.2.2.2.1
  intro a
  rw [fs_wf4Perm_mul, fs_wf4Perm_wf4Inv, fs_wf4Perm_id,
      ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).2]

private theorem fs_wf4Inv_mul (g1 g2 : WF4Elem) :
    wf4Inv (wf4Mul g1 g2) = wf4Mul (wf4Inv g2) (wf4Inv g1) := by
  apply thm_wf4_semidirect_order_1152.2.2.2.1
  intro a
  apply (wf4Equiv (wf4Mul g1 g2)).injective
  change wf4Perm (wf4Mul g1 g2) (wf4Perm (wf4Inv (wf4Mul g1 g2)) a) =
    wf4Perm (wf4Mul g1 g2) (wf4Perm (wf4Mul (wf4Inv g2) (wf4Inv g1)) a)
  rw [← fs_wf4Perm_mul, fs_wf4Mul_inv_right,
      ← fs_wf4Perm_mul, fs_wf4Mul_assoc, ← fs_wf4Mul_assoc g2,
      fs_wf4Mul_inv_right, fs_wf4Mul_id_left, fs_wf4Mul_inv_right]

private theorem fs_wf4Inv_inv (g : WF4Elem) : wf4Inv (wf4Inv g) = g := by
  apply thm_wf4_semidirect_order_1152.2.2.2.1
  intro a
  rw [fs_wf4Perm_wf4Inv]
  apply (wf4Equiv (wf4Inv g)).injective
  change wf4Perm (wf4Inv g) (wf4PermInv (wf4Inv g) a) = wf4Perm (wf4Inv g) (wf4Perm g a)
  rw [((thm_wf4_action_orthogonal_and_bijective (wf4Inv g)).2.2.1 a).2,
      ← fs_wf4Perm_mul, fs_wf4Mul_inv_left, fs_wf4Perm_id]

private theorem fs_wf4PermInv_mul (g1 g2 : WF4Elem) (a : Fin 24) :
    wf4PermInv (wf4Mul g1 g2) a = wf4PermInv g2 (wf4PermInv g1 a) := by
  rw [← fs_wf4Perm_wf4Inv, fs_wf4Inv_mul, fs_wf4Perm_mul, fs_wf4Perm_wf4Inv, fs_wf4Perm_wf4Inv]

private theorem fs_wf4Det_pm_one (g : WF4Elem) : wf4Det g = 1 ∨ wf4Det g = -1 := by
  unfold wf4Det perm4Det s3Det; split_ifs <;> decide

private theorem fs_wf4Det_inv (g : WF4Elem) : wf4Det (wf4Inv g) = wf4Det g := by
  have h : wf4Det (wf4Mul (wf4Inv g) g) = 1 := by rw [fs_wf4Mul_inv_left]; decide
  rw [thm_wf4_semidirect_order_1152.2.1] at h
  rcases fs_wf4Det_pm_one (wf4Inv g) with h1 | h1 <;> rcases fs_wf4Det_pm_one g with h2 | h2 <;>
    rw [h1, h2] at h ⊢ <;> omega

private theorem fs_wf4PermInv_opp (g : WF4Elem) (a : Fin 24) :
    wf4PermInv g (oppSlot a) = oppSlot (wf4PermInv g a) := by
  have h := (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.2 (wf4PermInv g a)
  rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).2] at h
  have h2 := congrArg (wf4PermInv g) h
  rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).1] at h2
  exact h2.symm

private theorem fs_det4_swap34 (a b c d : Vec4) : det4 a b d c = -det4 a b c d := by
  rcases a with ⟨a0, a1, a2, a3⟩; rcases b with ⟨b0, b1, b2, b3⟩
  rcases c with ⟨c0, c1, c2, c3⟩; rcases d with ⟨d0, d1, d2, d3⟩
  simp only [det4, det4Vecs, det2Int]; ring

/-- Canonical ordered orthogonal anchor pair `(0, 1)`. -/
def canonA : Fin 24 := ⟨0, by decide⟩
def canonB : Fin 24 := ⟨1, by decide⟩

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

/-- Proper rotation in `Stab_{W(F_4)^+}(canonA)` swapping an orthogonal pair `(p, q)` perp to `canonA`. -/
def swapAt0 (p q : Fin 24) : WF4Elem :=
  match p.val, q.val with
  | 1, 20 | 20, 1 | 2, 23 | 23, 2 => (⟨1, by decide⟩, ⟨0, by decide⟩, ⟨4, by decide⟩)
  | 1, 21 | 21, 1 | 2, 22 | 22, 2 => (⟨1, by decide⟩, ⟨1, by decide⟩, ⟨5, by decide⟩)
  | 1, 22 | 22, 1 | 2, 21 | 21, 2 => (⟨6, by decide⟩, ⟨1, by decide⟩, ⟨5, by decide⟩)
  | 1, 23 | 23, 1 | 2, 20 | 20, 2 => (⟨6, by decide⟩, ⟨1, by decide⟩, ⟨4, by decide⟩)
  | 20, 21 | 21, 20 | 22, 23 | 23, 22 => (⟨6, by decide⟩, ⟨0, by decide⟩, ⟨3, by decide⟩)
  | 20, 22 | 22, 20 | 21, 23 | 23, 21 => (⟨6, by decide⟩, ⟨1, by decide⟩, ⟨3, by decide⟩)
  | _, _ => wf4Id

/-- Orthogonal ordered facet pair predicate `r_a · r_b = 0`. -/
def isOrthPair (a b : Fin 24) : Bool :=
  dot4 (d4RootOf a) (d4RootOf b) == 0

/-- Horosphere 4-port plane `Q(a, b) = {q | r_q · r_a = 1 ∧ r_q · r_b = 1}`. -/
def isInQ (a b q : Fin 24) : Bool :=
  dot4 (d4RootOf q) (d4RootOf a) == 1 && dot4 (d4RootOf q) (d4RootOf b) == 1

/-- Orthogonal bulk 4-port plane `P(a, b) = {p | r_p · r_a = 0 ∧ r_p · r_b = 0}`. -/
def isInP (a b p : Fin 24) : Bool :=
  dot4 (d4RootOf p) (d4RootOf a) == 0 && dot4 (d4RootOf p) (d4RootOf b) == 0

/-- Proper rotation fixing `canonA` and mapping `b ⊥ canonA` to `canonB`. -/
def mapOrth0To1 (b : Fin 24) : WF4Elem :=
  match b.val with
  | 1  => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 2  => (⟨7, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 20 => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨1, by decide⟩)
  | 21 => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨2, by decide⟩)
  | 22 => (⟨7, by decide⟩, ⟨0, by decide⟩, ⟨2, by decide⟩)
  | 23 => (⟨7, by decide⟩, ⟨0, by decide⟩, ⟨1, by decide⟩)
  | _  => wf4Id

/-- Witness mapping any ordered orthogonal pair `(a, b)` to `(canonA, canonB)` inside `W(F_4)^+`. -/
def mapOrthPairToCanon (a b : Fin 24) : WF4Elem :=
  let u := mapTo0Proper a
  wf4Mul (mapOrth0To1 (wf4Perm u b)) u

/-- Explicit 4-element list of the `C_4` pointwise stabilizer of `(0, 1)` in `W(F_4)^+`. -/
def stab01Elems : List WF4Elem :=
  [ (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩),
    (⟨1, by decide⟩, ⟨0, by decide⟩, ⟨3, by decide⟩),
    (⟨0, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩),
    (⟨1, by decide⟩, ⟨1, by decide⟩, ⟨3, by decide⟩) ]

/-- First `x : Fin 24` satisfying `pred`, or `fallback` if none exists. -/
def findFirst24 (pred : Fin 24 → Bool) (fallback : Fin 24) : Fin 24 :=
  ((List.finRange 24).find? pred).getD fallback

/-- Canonical `90°` clockwise rotation on `Q(a, b)` defined by `det4(r_a, r_b, r_q, r_{q'}) = 2`. -/
def rotQ (a b q : Fin 24) : Fin 24 :=
  if isOrthPair a b && isInQ a b q then
    findFirst24 (fun q' => isInQ a b q' && decide (det4 (d4RootOf a) (d4RootOf b) (d4RootOf q) (d4RootOf q') = 2)) q
  else q

/-- Inverse `90°` rotation `rotQInv = rotQ^3` on `Q(a, b)`. -/
def rotQInv (a b q : Fin 24) : Fin 24 :=
  rotQ a b (rotQ a b (rotQ a b q))

/-- Canonical `90°` clockwise rotation on `P(a, b)` defined by `det4(r_a, r_b, r_p, r_{p'}) = 4`. -/
def rotP (a b p : Fin 24) : Fin 24 :=
  if isOrthPair a b && isInP a b p then
    findFirst24 (fun p' => isInP a b p' && decide (det4 (d4RootOf a) (d4RootOf b) (d4RootOf p) (d4RootOf p') = 4)) p
  else p

/-- Inverse `90°` rotation `rotPInv = rotP^3` on `P(a, b)`. -/
def rotPInv (a b p : Fin 24) : Fin 24 :=
  rotP a b (rotP a b (rotP a b p))

/-- Canonical north port `qN ∈ Q(a, b)` determined by `p ∈ P(a, b)`. -/
def qNorth (a b p : Fin 24) : Fin 24 :=
  if isOrthPair a b && isInP a b p then
    findFirst24 (fun q => isInQ a b q &&
      decide (dot4 (d4RootOf p) (d4RootOf q) = 1 ∧ dot4 (d4RootOf p) (d4RootOf (rotQ a b q)) = 1)) p
  else p

/-- Perpendicular-axis predicate `isPerpQ a b p q`. -/
def isPerpQ (a b p q : Fin 24) : Bool :=
  isOrthPair a b && isInP a b p && isInQ a b q &&
    (q == qNorth a b p || q == rotQ a b (rotQ a b (qNorth a b p)))

/-- Exact fast list-based count of slots `i : Fin 24` satisfying Boolean predicate `p`. -/
def countPred24 (p : Fin 24 → Bool) : Nat :=
  ((List.finRange 24).filter p).length

/-- Boolean universal check across all `24` slots. -/
def allPred24 (p : Fin 24 → Bool) : Bool :=
  (List.finRange 24).all p

/-- Extract the unique slot `a : Fin 24` satisfying `p` iff `countPred24 p = 1`. -/
def uniquePred24 (p : Fin 24 → Bool) : Option (Fin 24) :=
  if countPred24 p = 1 then (List.finRange 24).find? p else none

/-- 5-symbol port alphabet `{empty, pulse, ancA, ancB, rotR}`. -/
inductive Sym5 where
  | empty
  | pulse
  | ancA
  | ancB
  | rotR
  deriving DecidableEq, Repr

/-- Catalyst predicate on `Sym5` (`ancA`, `ancB`, `rotR`). -/
def isCat5 : Sym5 → Bool
  | .ancA | .ancB | .rotR => true
  | .empty | .pulse => false

/-- `W(F_4)` action on a `Sym5` cell configuration: `(g · cell)(i) = cell(g⁻¹ i)`. -/
def actSym5 (g : WF4Elem) (cell : Fin 24 → Sym5) : Fin 24 → Sym5 :=
  fun i => cell (wf4PermInv g i)

/-- Per-species slot count in a `Sym5` cell. -/
def countSym5 (s : Sym5) (cell : Fin 24 → Sym5) : Nat :=
  countPred24 (fun i => cell i == s)

/-- Background antipodal-line swap on `Sym5`, leaving catalyst lines untouched. -/
def bgStep5 (cell : Fin 24 → Sym5) : Fin 24 → Sym5 :=
  fun s => if isCat5 (cell s) || isCat5 (cell (oppSlot s)) then cell s else cell (oppSlot s)

/-- The 4 horosphere plane facets `{E+, E-, N+, N-} = Q(0, 1) = {4, 5, 8, 9}`. -/
def slotEPos : Fin 24 := ⟨4, by decide⟩
def slotENeg : Fin 24 := ⟨5, by decide⟩
def slotNPos : Fin 24 := ⟨8, by decide⟩
def slotNNeg : Fin 24 := ⟨9, by decide⟩

/-- Universal one-hop exchange stream `S_exch`. -/
def streamExch {W α : Type} (step : W → Fin 24 → W) (cfg : W → Fin 24 → α) : W → Fin 24 → α :=
  fun w s => cfg (step w s) s

/-- Pointwise lift of a local cell transition `L`. -/
def liftLocal {W α : Type} (L : (Fin 24 → α) → (Fin 24 → α)) (cfg : W → Fin 24 → α) : W → Fin 24 → α :=
  fun w => L (cfg w)

/-- Global Coxeter partitioned cellular automaton `U = S_exch ∘ L`. -/
def globalPCA {W α : Type} (step : W → Fin 24 → W) (L : (Fin 24 → α) → (Fin 24 → α)) :
    (W → Fin 24 → α) → (W → Fin 24 → α) :=
  fun cfg => streamExch step (liftLocal L cfg)

/-- Exact local radius-1 inverse `U_inv = L_inv ∘ S_exch` of `globalPCA`. -/
def globalPCAInv {W α : Type} (step : W → Fin 24 → W) (LInv : (Fin 24 → α) → (Fin 24 → α)) :
    (W → Fin 24 → α) → (W → Fin 24 → α) :=
  fun cfg => liftLocal LInv (streamExch step cfg)

/-- Concrete `{3,4,3,4}` Coxeter neighbor step `step w s = w * F_s` on `Mat5`. -/
def coxeterStep (w : Mat5) (s : Fin 24) : Mat5 :=
  mat5Mul w (facetRefl s)

private theorem fs_isOrthPair_wf4 (g : WF4Elem) (a b : Fin 24) :
    isOrthPair (wf4Perm g a) (wf4Perm g b) = isOrthPair a b := by
  unfold isOrthPair; rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]

private theorem fs_isInQ_wf4 (g : WF4Elem) (a b q : Fin 24) :
    isInQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) = isInQ a b q := by
  unfold isInQ
  rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1,
      (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]

private theorem fs_isInP_wf4 (g : WF4Elem) (a b p : Fin 24) :
    isInP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) = isInP a b p := by
  unfold isInP
  rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1,
      (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]

private theorem fs_isInQ_wf4_symm (g : WF4Elem) (a b i : Fin 24) :
    isInQ (wf4Perm g a) (wf4Perm g b) i = isInQ a b ((wf4Equiv g).symm i) := by
  have h := fs_isInQ_wf4 g a b (wf4PermInv g i)
  rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2] at h; exact h

private theorem fs_isInP_wf4_symm (g : WF4Elem) (a b i : Fin 24) :
    isInP (wf4Perm g a) (wf4Perm g b) i = isInP a b ((wf4Equiv g).symm i) := by
  have h := fs_isInP_wf4 g a b (wf4PermInv g i)
  rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2] at h; exact h

private theorem fs_findFirst24_unique (pred : Fin 24 → Bool) (fallback x0 : Fin 24)
    (hx : pred x0 = true) (huniq : ∀ y : Fin 24, pred y = true → y = x0) :
    findFirst24 pred fallback = x0 := by
  unfold findFirst24
  cases hf : (List.finRange 24).find? pred with
  | none => exact absurd hx (List.find?_eq_none.mp hf x0 (List.mem_finRange x0))
  | some y => simp only [Option.getD_some]; exact huniq y (List.find?_some hf)

private theorem fs_countPred24_eq_card (p : Fin 24 → Bool) :
    countPred24 p = (Finset.univ.filter (fun i : Fin 24 => p i = true)).card := by
  unfold countPred24
  have hnd : ((List.finRange 24).filter p).Nodup := (List.nodup_finRange 24).filter p
  rw [← List.toFinset_card_of_nodup hnd]
  congr 1; ext i; simp

private theorem fs_countPred24_eq_sum (p : Fin 24 → Bool) :
    countPred24 p = ∑ i : Fin 24, if p i = true then 1 else 0 := by
  rw [fs_countPred24_eq_card, Finset.card_eq_sum_ones, Finset.sum_filter]

private theorem fs_allPred24_eq_true_iff (p : Fin 24 → Bool) :
    allPred24 p = true ↔ ∀ i : Fin 24, p i = true := by
  simp [allPred24, List.all_eq_true]

private theorem fs_countPred24_comp_equiv (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    countPred24 (fun i => p (e i)) = countPred24 p := by
  rw [fs_countPred24_eq_sum, fs_countPred24_eq_sum]
  exact Equiv.sum_comp e (fun i => if p i = true then 1 else 0)

private theorem fs_allPred24_comp_equiv (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    allPred24 (fun i => p (e i)) = allPred24 p := by
  cases h : allPred24 p with
  | true => rw [fs_allPred24_eq_true_iff] at h ⊢; intro i; exact h (e i)
  | false =>
    cases h' : allPred24 (fun i => p (e i)) with
    | false => rfl
    | true =>
      rw [fs_allPred24_eq_true_iff] at h'
      have ht : allPred24 p = true := (fs_allPred24_eq_true_iff p).mpr fun i => by simpa using h' (e.symm i)
      rw [ht] at h; exact Bool.noConfusion h

private theorem fs_countPred24_eq_one_iff (p : Fin 24 → Bool) :
    countPred24 p = 1 ↔ ∃ a : Fin 24, p a = true ∧ ∀ i : Fin 24, p i = true → i = a := by
  rw [fs_countPred24_eq_card, Finset.card_eq_one]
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

private theorem fs_uniquePred24_eq_some_iff (p : Fin 24 → Bool) (a : Fin 24) :
    uniquePred24 p = some a ↔ p a = true ∧ ∀ i : Fin 24, p i = true → i = a := by
  unfold uniquePred24
  constructor
  · intro h
    split_ifs at h with hc
    · obtain ⟨a0, ha0, huniq0⟩ := (fs_countPred24_eq_one_iff p).mp hc
      have hFind : (List.finRange 24).find? p = some a0 := by
        cases hf : (List.finRange 24).find? p with
        | none => exact absurd ha0 (List.find?_eq_none.mp hf a0 (List.mem_finRange a0))
        | some y => rw [huniq0 y (List.find?_some hf)]
      rw [hFind] at h; cases h; exact ⟨ha0, huniq0⟩
  · rintro ⟨ha, huniq⟩
    have hc : countPred24 p = 1 := (fs_countPred24_eq_one_iff p).mpr ⟨a, ha, huniq⟩
    rw [ite_eq_left hc]
    cases hf : (List.finRange 24).find? p with
    | none => exact absurd ha (List.find?_eq_none.mp hf a (List.mem_finRange a))
    | some y => rw [huniq y (List.find?_some hf)]

private theorem fs_uniquePred24_comp_equiv (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    uniquePred24 (fun i => p (e.symm i)) = (uniquePred24 p).map e := by
  cases hu : uniquePred24 p with
  | some a =>
    obtain ⟨ha, huniq⟩ := (fs_uniquePred24_eq_some_iff p a).mp hu
    simp only [Option.map_some]
    exact (fs_uniquePred24_eq_some_iff _ (e a)).mpr
      ⟨by simpa using ha, fun i hi => by
        have h1 := huniq (e.symm i) hi; simpa using congrArg e h1⟩
  | none =>
    simp only [Option.map_none]
    cases hu' : uniquePred24 (fun i => p (e.symm i)) with
    | none => rfl
    | some b =>
      obtain ⟨hb, huniq⟩ := (fs_uniquePred24_eq_some_iff _ b).mp hu'
      have hSome : uniquePred24 p = some (e.symm b) :=
        (fs_uniquePred24_eq_some_iff p (e.symm b)).mpr ⟨hb, fun i hi => by
          have h1 := huniq (e i) (by simpa using hi); simpa using congrArg e.symm h1⟩
      rw [hSome] at hu; cases hu

private theorem fs_uniquePred24_comp_equiv_fwd (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    uniquePred24 (fun i => p (e i)) = (uniquePred24 p).map e.symm :=
  fs_uniquePred24_comp_equiv e.symm p

private theorem fs_uniquePred24_congr (p q : Fin 24 → Bool) (h : ∀ i : Fin 24, p i = q i) :
    uniquePred24 p = uniquePred24 q := by rw [funext h]

private theorem fs_countPred24_congr (p q : Fin 24 → Bool) (h : ∀ i : Fin 24, p i = q i) :
    countPred24 p = countPred24 q := by rw [funext h]

private theorem fs_allPred24_congr (p q : Fin 24 → Bool) (h : ∀ i : Fin 24, p i = q i) :
    allPred24 p = allPred24 q := by rw [funext h]

private theorem fs_mapOrthPairToCanon_spec (a b : Fin 24) (h : isOrthPair a b = true) :
    wf4Det (mapOrthPairToCanon a b) = 1 ∧
    wf4Perm (mapOrthPairToCanon a b) a = canonA ∧
    wf4Perm (mapOrthPairToCanon a b) b = canonB := by
  have hM0 : (∀ x : Fin 24, wf4Det (mapTo0Proper x) = 1) ∧
             (∀ x : Fin 24, wf4Perm (mapTo0Proper x) x = canonA) := by decide
  have hM1 : ∀ y : Fin 24, isOrthPair canonA y = true →
      wf4Det (mapOrth0To1 y) = 1 ∧ wf4Perm (mapOrth0To1 y) canonA = canonA ∧
      wf4Perm (mapOrth0To1 y) y = canonB := by decide
  unfold mapOrthPairToCanon
  set u := mapTo0Proper a
  have hOrth : isOrthPair canonA (wf4Perm u b) = true := by
    rw [← hM0.2 a, fs_isOrthPair_wf4]; exact h
  obtain ⟨hDetV, hV0, hVb⟩ := hM1 (wf4Perm u b) hOrth
  refine ⟨?_, ?_, ?_⟩
  · rw [thm_wf4_semidirect_order_1152.2.1, hDetV, hM0.1 a]; decide
  · rw [fs_wf4Perm_mul, hM0.2 a, hV0]
  · rw [fs_wf4Perm_mul, hVb]

private theorem fs_k1_swap_orth (a p q : Fin 24)
    (hap : dot4 (d4RootOf a) (d4RootOf p) = 0)
    (haq : dot4 (d4RootOf a) (d4RootOf q) = 0)
    (hpq : dot4 (d4RootOf p) (d4RootOf q) = 0) :
    ∃ g : WF4Elem, wf4Det g = 1 ∧ wf4Perm g a = a ∧ wf4Perm g p = q ∧ wf4Perm g q = p := by
  have hM0 : (∀ x : Fin 24, wf4Det (mapTo0Proper x) = 1) ∧
             (∀ x : Fin 24, wf4Perm (mapTo0Proper x) x = canonA) := by decide
  have hSw : ∀ p' q' : Fin 24,
      dot4 (d4RootOf canonA) (d4RootOf p') = 0 →
      dot4 (d4RootOf canonA) (d4RootOf q') = 0 →
      dot4 (d4RootOf p') (d4RootOf q') = 0 →
      wf4Det (swapAt0 p' q') = 1 ∧ wf4Perm (swapAt0 p' q') canonA = canonA ∧
      wf4Perm (swapAt0 p' q') p' = q' ∧ wf4Perm (swapAt0 p' q') q' = p' := by decide
  set u := mapTo0Proper a
  set p' := wf4Perm u p
  set q' := wf4Perm u q
  have hDot := (thm_wf4_action_orthogonal_and_bijective u).2.2.2.2.1
  have hu0 : wf4Perm u a = canonA := hM0.2 a
  obtain ⟨hDetH, hH0, hHp, hHq⟩ := hSw p' q'
    (by rw [← hu0]; exact (hDot a p).trans hap)
    (by rw [← hu0]; exact (hDot a q).trans haq)
    ((hDot p q).trans hpq)
  set g := wf4Mul (wf4Inv u) (wf4Mul (swapAt0 p' q') u)
  refine ⟨g, ?_, ?_, ?_, ?_⟩
  · rw [thm_wf4_semidirect_order_1152.2.1, thm_wf4_semidirect_order_1152.2.1,
        fs_wf4Det_inv, hM0.1 a, hDetH]; decide
  · rw [fs_wf4Perm_mul, fs_wf4Perm_mul, fs_wf4Perm_wf4Inv, hu0, hH0, ← hu0,
        ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 a).1]
  · rw [fs_wf4Perm_mul, fs_wf4Perm_mul, fs_wf4Perm_wf4Inv, hHp,
        ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 q).1]
  · rw [fs_wf4Perm_mul, fs_wf4Perm_mul, fs_wf4Perm_wf4Inv, hHq,
        ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 p).1]

private theorem fs_stab01_c4_characterization (g : WF4Elem) :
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

private theorem fs_orth_QP_disjoint (a b : Fin 24) (hab : isOrthPair a b = true) :
    ∀ x : Fin 24,
      ¬ ((x = a ∨ x = b) ∧ isInQ a b x = true) ∧
      ¬ ((x = a ∨ x = b) ∧ isInP a b x = true) ∧
      ¬ (isInQ a b x = true ∧ isInP a b x = true) := by
  have hCanon : ∀ x : Fin 24,
      ¬ ((x = canonA ∨ x = canonB) ∧ isInQ canonA canonB x = true) ∧
      ¬ ((x = canonA ∨ x = canonB) ∧ isInP canonA canonB x = true) ∧
      ¬ (isInQ canonA canonB x = true ∧ isInP canonA canonB x = true) := by decide
  set g := mapOrthPairToCanon a b
  obtain ⟨_, hA, hB⟩ := fs_mapOrthPairToCanon_spec a b hab
  intro x
  have hC := hCanon (wf4Perm g x)
  rw [← hA, ← hB, fs_isInQ_wf4, fs_isInP_wf4] at hC
  have hEqA : wf4Perm g x = wf4Perm g a ↔ x = a := (wf4Equiv g).injective.eq_iff
  have hEqB : wf4Perm g x = wf4Perm g b ↔ x = b := (wf4Equiv g).injective.eq_iff
  rw [hEqA, hEqB] at hC
  exact hC

private theorem fs_rotQ_spec (a b q : Fin 24) (hab : isOrthPair a b = true) (hq : isInQ a b q = true) :
    isInQ a b (rotQ a b q) = true ∧
    det4 (d4RootOf a) (d4RootOf b) (d4RootOf q) (d4RootOf (rotQ a b q)) = 2 ∧
    (∀ q' : Fin 24, isInQ a b q' = true →
      det4 (d4RootOf a) (d4RootOf b) (d4RootOf q) (d4RootOf q') = 2 → q' = rotQ a b q) := by
  have hCanon : ∀ q0 : Fin 24, isInQ canonA canonB q0 = true →
      isInQ canonA canonB (rotQ canonA canonB q0) = true ∧
      det4 (d4RootOf canonA) (d4RootOf canonB) (d4RootOf q0) (d4RootOf (rotQ canonA canonB q0)) = 2 ∧
      (∀ q' : Fin 24, isInQ canonA canonB q' = true →
        det4 (d4RootOf canonA) (d4RootOf canonB) (d4RootOf q0) (d4RootOf q') = 2 →
        q' = rotQ canonA canonB q0) := by decide
  set g := mapOrthPairToCanon a b
  obtain ⟨hDet, hA, hB⟩ := fs_mapOrthPairToCanon_spec a b hab
  have hq0 : isInQ canonA canonB (wf4Perm g q) = true := by rw [← hA, ← hB, fs_isInQ_wf4]; exact hq
  obtain ⟨hIn0, hDet0, hUniq0⟩ := hCanon (wf4Perm g q) hq0
  set x0 := wf4PermInv g (rotQ canonA canonB (wf4Perm g q))
  have hx0_in : isInQ a b x0 = true := by
    have := fs_isInQ_wf4 g a b x0
    rw [hA, hB, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2] at this
    exact this.symm.trans hIn0
  have hx0_det : det4 (d4RootOf a) (d4RootOf b) (d4RootOf q) (d4RootOf x0) = 2 := by
    have hd := fs_det4_wf4 g a b q x0
    rw [hA, hB, hDet, one_mul, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2] at hd
    exact hd.symm.trans hDet0
  have hx0_uniq : ∀ q' : Fin 24, isInQ a b q' = true →
      det4 (d4RootOf a) (d4RootOf b) (d4RootOf q) (d4RootOf q') = 2 → q' = x0 := by
    intro q' hq' hd'
    have hq'0 : isInQ canonA canonB (wf4Perm g q') = true := by rw [← hA, ← hB, fs_isInQ_wf4]; exact hq'
    have hd'0 : det4 (d4RootOf canonA) (d4RootOf canonB) (d4RootOf (wf4Perm g q)) (d4RootOf (wf4Perm g q')) = 2 := by
      rw [← hA, ← hB, fs_det4_wf4 g, hDet, one_mul]; exact hd'
    have hInv := congrArg (wf4PermInv g) (hUniq0 (wf4Perm g q') hq'0 hd'0)
    rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 q').1] at hInv
    exact hInv
  have hRotEq : rotQ a b q = x0 := by
    unfold rotQ; rw [hab, hq]; simp only [Bool.and_self, ↓reduceIte]
    exact fs_findFirst24_unique _ q x0
      (by simp only [hx0_in, hx0_det, decide_true, Bool.and_self])
      (fun y hy => by simp only [Bool.and_eq_true, decide_eq_true_eq] at hy; exact hx0_uniq y hy.1 hy.2)
  rw [hRotEq]; exact ⟨hx0_in, hx0_det, hx0_uniq⟩

private theorem fs_rotP_spec (a b p : Fin 24) (hab : isOrthPair a b = true) (hp : isInP a b p = true) :
    isInP a b (rotP a b p) = true ∧
    det4 (d4RootOf a) (d4RootOf b) (d4RootOf p) (d4RootOf (rotP a b p)) = 4 ∧
    (∀ p' : Fin 24, isInP a b p' = true →
      det4 (d4RootOf a) (d4RootOf b) (d4RootOf p) (d4RootOf p') = 4 → p' = rotP a b p) := by
  have hCanon : ∀ p0 : Fin 24, isInP canonA canonB p0 = true →
      isInP canonA canonB (rotP canonA canonB p0) = true ∧
      det4 (d4RootOf canonA) (d4RootOf canonB) (d4RootOf p0) (d4RootOf (rotP canonA canonB p0)) = 4 ∧
      (∀ p' : Fin 24, isInP canonA canonB p' = true →
        det4 (d4RootOf canonA) (d4RootOf canonB) (d4RootOf p0) (d4RootOf p') = 4 →
        p' = rotP canonA canonB p0) := by decide
  set g := mapOrthPairToCanon a b
  obtain ⟨hDet, hA, hB⟩ := fs_mapOrthPairToCanon_spec a b hab
  have hp0 : isInP canonA canonB (wf4Perm g p) = true := by rw [← hA, ← hB, fs_isInP_wf4]; exact hp
  obtain ⟨hIn0, hDet0, hUniq0⟩ := hCanon (wf4Perm g p) hp0
  set x0 := wf4PermInv g (rotP canonA canonB (wf4Perm g p))
  have hx0_in : isInP a b x0 = true := by
    have := fs_isInP_wf4 g a b x0
    rw [hA, hB, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2] at this
    exact this.symm.trans hIn0
  have hx0_det : det4 (d4RootOf a) (d4RootOf b) (d4RootOf p) (d4RootOf x0) = 4 := by
    have hd := fs_det4_wf4 g a b p x0
    rw [hA, hB, hDet, one_mul, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2] at hd
    exact hd.symm.trans hDet0
  have hx0_uniq : ∀ p' : Fin 24, isInP a b p' = true →
      det4 (d4RootOf a) (d4RootOf b) (d4RootOf p) (d4RootOf p') = 4 → p' = x0 := by
    intro p' hp' hd'
    have hp'0 : isInP canonA canonB (wf4Perm g p') = true := by rw [← hA, ← hB, fs_isInP_wf4]; exact hp'
    have hd'0 : det4 (d4RootOf canonA) (d4RootOf canonB) (d4RootOf (wf4Perm g p)) (d4RootOf (wf4Perm g p')) = 4 := by
      rw [← hA, ← hB, fs_det4_wf4 g, hDet, one_mul]; exact hd'
    have hInv := congrArg (wf4PermInv g) (hUniq0 (wf4Perm g p') hp'0 hd'0)
    rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 p').1] at hInv
    exact hInv
  have hRotEq : rotP a b p = x0 := by
    unfold rotP; rw [hab, hp]; simp only [Bool.and_self, ↓reduceIte]
    exact fs_findFirst24_unique _ p x0
      (by simp only [hx0_in, hx0_det, decide_true, Bool.and_self])
      (fun y hy => by simp only [Bool.and_eq_true, decide_eq_true_eq] at hy; exact hx0_uniq y hy.1 hy.2)
  rw [hRotEq]; exact ⟨hx0_in, hx0_det, hx0_uniq⟩

private theorem fs_rotQ_equivariant (g : WF4Elem) (hg : wf4Det g = 1) (a b q : Fin 24) :
    wf4Perm g (rotQ a b q) = rotQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) := by
  by_cases hCond : isOrthPair a b = true ∧ isInQ a b q = true
  · obtain ⟨hab, hq⟩ := hCond
    obtain ⟨hIn, hDet, _⟩ := fs_rotQ_spec a b q hab hq
    have hab' : isOrthPair (wf4Perm g a) (wf4Perm g b) = true := by rw [fs_isOrthPair_wf4]; exact hab
    have hq' : isInQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) = true := by rw [fs_isInQ_wf4]; exact hq
    have hIn' : isInQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g (rotQ a b q)) = true := by rw [fs_isInQ_wf4]; exact hIn
    have hDet' : det4 (d4RootOf (wf4Perm g a)) (d4RootOf (wf4Perm g b))
        (d4RootOf (wf4Perm g q)) (d4RootOf (wf4Perm g (rotQ a b q))) = 2 := by
      rw [fs_det4_wf4 g, hg, one_mul]; exact hDet
    exact (fs_rotQ_spec (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) hab' hq').2.2 _ hIn' hDet'
  · have hFalse : (isOrthPair a b && isInQ a b q) = false := by
      cases h1 : isOrthPair a b <;> cases h2 : isInQ a b q <;> simp_all
    have hFalse' : (isOrthPair (wf4Perm g a) (wf4Perm g b) && isInQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g q)) = false := by
      rw [fs_isOrthPair_wf4, fs_isInQ_wf4]; exact hFalse
    unfold rotQ; rw [hFalse, hFalse']; rfl

private theorem fs_rotP_equivariant (g : WF4Elem) (hg : wf4Det g = 1) (a b p : Fin 24) :
    wf4Perm g (rotP a b p) = rotP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) := by
  by_cases hCond : isOrthPair a b = true ∧ isInP a b p = true
  · obtain ⟨hab, hp⟩ := hCond
    obtain ⟨hIn, hDet, _⟩ := fs_rotP_spec a b p hab hp
    have hab' : isOrthPair (wf4Perm g a) (wf4Perm g b) = true := by rw [fs_isOrthPair_wf4]; exact hab
    have hp' : isInP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) = true := by rw [fs_isInP_wf4]; exact hp
    have hIn' : isInP (wf4Perm g a) (wf4Perm g b) (wf4Perm g (rotP a b p)) = true := by rw [fs_isInP_wf4]; exact hIn
    have hDet' : det4 (d4RootOf (wf4Perm g a)) (d4RootOf (wf4Perm g b))
        (d4RootOf (wf4Perm g p)) (d4RootOf (wf4Perm g (rotP a b p))) = 4 := by
      rw [fs_det4_wf4 g, hg, one_mul]; exact hDet
    exact (fs_rotP_spec (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) hab' hp').2.2 _ hIn' hDet'
  · have hFalse : (isOrthPair a b && isInP a b p) = false := by
      cases h1 : isOrthPair a b <;> cases h2 : isInP a b p <;> simp_all
    have hFalse' : (isOrthPair (wf4Perm g a) (wf4Perm g b) && isInP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p)) = false := by
      rw [fs_isOrthPair_wf4, fs_isInP_wf4]; exact hFalse
    unfold rotP; rw [hFalse, hFalse']; rfl

private theorem rotQ_pow4 (a b q : Fin 24) :
    rotQ a b (rotQ a b (rotQ a b (rotQ a b q))) = q := by
  have hC : ∀ x : Fin 24, rotQ canonA canonB (rotQ canonA canonB (rotQ canonA canonB (rotQ canonA canonB x))) = x := by decide
  by_cases hab : isOrthPair a b = true
  · set g := mapOrthPairToCanon a b
    obtain ⟨hDet, hA, hB⟩ := fs_mapOrthPairToCanon_spec a b hab
    apply (wf4Equiv g).injective
    change wf4Perm g (rotQ a b (rotQ a b (rotQ a b (rotQ a b q)))) = wf4Perm g q
    rw [fs_rotQ_equivariant g hDet, fs_rotQ_equivariant g hDet, fs_rotQ_equivariant g hDet, fs_rotQ_equivariant g hDet, hA, hB]
    exact hC (wf4Perm g q)
  · simp [rotQ, Bool.eq_false_iff.mpr hab]

private theorem rotP_pow4 (a b p : Fin 24) :
    rotP a b (rotP a b (rotP a b (rotP a b p))) = p := by
  have hC : ∀ x : Fin 24, rotP canonA canonB (rotP canonA canonB (rotP canonA canonB (rotP canonA canonB x))) = x := by decide
  by_cases hab : isOrthPair a b = true
  · set g := mapOrthPairToCanon a b
    obtain ⟨hDet, hA, hB⟩ := fs_mapOrthPairToCanon_spec a b hab
    apply (wf4Equiv g).injective
    change wf4Perm g (rotP a b (rotP a b (rotP a b (rotP a b p)))) = wf4Perm g p
    rw [fs_rotP_equivariant g hDet, fs_rotP_equivariant g hDet, fs_rotP_equivariant g hDet, fs_rotP_equivariant g hDet, hA, hB]
    exact hC (wf4Perm g p)
  · simp [rotP, Bool.eq_false_iff.mpr hab]

private theorem rotQ_inv_left (a b q : Fin 24) : rotQInv a b (rotQ a b q) = q := rotQ_pow4 a b q
private theorem rotQ_inv_right (a b q : Fin 24) : rotQ a b (rotQInv a b q) = q := rotQ_pow4 a b q
private theorem rotP_inv_left (a b p : Fin 24) : rotPInv a b (rotP a b p) = p := rotP_pow4 a b p
private theorem rotP_inv_right (a b p : Fin 24) : rotP a b (rotPInv a b p) = p := rotP_pow4 a b p

/-- `Equiv` packaging `rotQ a b` on `Fin 24`. -/
def rotQEquiv (a b : Fin 24) : Fin 24 ≃ Fin 24 where
  toFun := rotQ a b
  invFun := rotQInv a b
  left_inv := rotQ_inv_left a b
  right_inv := rotQ_inv_right a b

/-- `Equiv` packaging `rotQ^2 a b` on `Fin 24`. -/
def rotQ2Equiv (a b : Fin 24) : Fin 24 ≃ Fin 24 where
  toFun := fun x => rotQ a b (rotQ a b x)
  invFun := fun x => rotQ a b (rotQ a b x)
  left_inv := rotQ_pow4 a b
  right_inv := rotQ_pow4 a b

/-- `Equiv` packaging `rotP a b` on `Fin 24`. -/
def rotPEquiv (a b : Fin 24) : Fin 24 ≃ Fin 24 where
  toFun := rotP a b
  invFun := rotPInv a b
  left_inv := rotP_inv_left a b
  right_inv := rotP_inv_right a b

/-- `Equiv` packaging simultaneous `rotQ` on `Q(a, b)` and `rotP` on `P(a, b)`. -/
def rotQPEquiv (a b : Fin 24) : Fin 24 ≃ Fin 24 :=
  (rotPEquiv a b).trans (rotQEquiv a b)

private theorem fs_z2_ext {x y : ZSqrt2} (ha : x.a = y.a) (hb : x.b = y.b) : x = y := by
  cases x; cases y; cases ha; cases hb; rfl

private theorem fs_mat5Mul_assoc (A B C : Mat5) :
    mat5Mul (mat5Mul A B) C = mat5Mul A (mat5Mul B C) := by
  funext i j
  apply fs_z2_ext <;> (simp only [mat5Mul, sum5, ZSqrt2.add, ZSqrt2.mul]; ring)

private theorem fs_sum5_id_left (i : Fin 5) (f : Fin 5 → ZSqrt2) :
    sum5 (fun k => ZSqrt2.mul (mat5Id i k) (f k)) = f i := by
  fin_cases i <;>
    (apply fs_z2_ext <;>
      simp [mat5Id, sum5, ZSqrt2.add, ZSqrt2.mul, ZSqrt2.one, ZSqrt2.zero])

private theorem fs_sum5_id_right (j : Fin 5) (f : Fin 5 → ZSqrt2) :
    sum5 (fun k => ZSqrt2.mul (f k) (mat5Id k j)) = f j := by
  fin_cases j <;>
    (apply fs_z2_ext <;>
      simp [mat5Id, sum5, ZSqrt2.add, ZSqrt2.mul, ZSqrt2.one, ZSqrt2.zero])

private theorem fs_mat5Mul_id_left (A : Mat5) : mat5Mul mat5Id A = A := by
  funext i j; exact fs_sum5_id_left i (fun k => A k j)

private theorem fs_mat5Mul_id_right (A : Mat5) : mat5Mul A mat5Id = A := by
  funext i j; exact fs_sum5_id_right j (fun k => A i k)

private theorem fs_mat5Vec_mul (A B : Mat5) (v : Vec5) :
    mat5Vec (mat5Mul A B) v = mat5Vec A (mat5Vec B v) := by
  funext i
  apply fs_z2_ext <;> (simp only [mat5Vec, mat5Mul, sum5, ZSqrt2.add, ZSqrt2.mul]; ring)

private theorem fs_mat5Vec_id (v : Vec5) : mat5Vec mat5Id v = v := by
  funext i; exact fs_sum5_id_left i v

private theorem fs_facetRefl_invol (a : Fin 24) :
    mat5Mul (facetRefl a) (facetRefl a) = mat5Id :=
  thm_reflection_involution (facetNormal a) (thm_24_facets_geometry.2.2.1 a)

private theorem fs_reflectionIn_comm_of_orth (u v : Vec5) (huv : twiceForm u v = ZSqrt2.zero) :
    mat5Mul (reflectionIn u) (reflectionIn v) = mat5Mul (reflectionIn v) (reflectionIn u) := by
  have hGsym : ∀ r c : Fin 5, twiceGram r c = twiceGram c r := by decide
  have hDotUV : dot5 (mat5Vec twiceGram u) v = ZSqrt2.zero := by
    have hEq : dot5 (mat5Vec twiceGram u) v = twiceForm u v := by
      apply fs_z2_ext <;>
        (simp only [dot5, twiceForm, mat5Vec, sum5, ZSqrt2.add, ZSqrt2.mul]
         rw [hGsym ⟨1, by decide⟩ ⟨0, by decide⟩, hGsym ⟨2, by decide⟩ ⟨0, by decide⟩,
             hGsym ⟨2, by decide⟩ ⟨1, by decide⟩, hGsym ⟨3, by decide⟩ ⟨0, by decide⟩,
             hGsym ⟨3, by decide⟩ ⟨1, by decide⟩, hGsym ⟨3, by decide⟩ ⟨2, by decide⟩,
             hGsym ⟨4, by decide⟩ ⟨0, by decide⟩, hGsym ⟨4, by decide⟩ ⟨1, by decide⟩,
             hGsym ⟨4, by decide⟩ ⟨2, by decide⟩, hGsym ⟨4, by decide⟩ ⟨3, by decide⟩]
         ring)
    exact hEq.trans huv
  have hDotVU : dot5 (mat5Vec twiceGram v) u = ZSqrt2.zero := by
    have hEq : dot5 (mat5Vec twiceGram v) u = twiceForm u v := by
      apply fs_z2_ext <;>
        (simp only [dot5, twiceForm, mat5Vec, sum5, ZSqrt2.add, ZSqrt2.mul]; ring)
    exact hEq.trans huv
  have hExpand : ∀ (a b ga gb : Vec5) (i j : Fin 5),
      dot5 ga b = ZSqrt2.zero →
      mat5Mul (fun r c => ZSqrt2.sub (mat5Id r c) (ZSqrt2.mul (a r) (ga c)))
              (fun r c => ZSqrt2.sub (mat5Id r c) (ZSqrt2.mul (b r) (gb c))) i j =
      ZSqrt2.sub (ZSqrt2.sub (mat5Id i j) (ZSqrt2.mul (a i) (ga j))) (ZSqrt2.mul (b i) (gb j)) := by
    intro a b ga gb i j hZero
    have hLin :
        mat5Mul (fun r c => ZSqrt2.sub (mat5Id r c) (ZSqrt2.mul (a r) (ga c)))
                (fun r c => ZSqrt2.sub (mat5Id r c) (ZSqrt2.mul (b r) (gb c))) i j =
        ZSqrt2.add
          (ZSqrt2.sub
            (ZSqrt2.sub (sum5 fun k => ZSqrt2.mul (mat5Id i k) (mat5Id k j))
                        (sum5 fun k => ZSqrt2.mul (mat5Id i k) (ZSqrt2.mul (b k) (gb j))))
            (sum5 fun k => ZSqrt2.mul (ZSqrt2.mul (a i) (ga k)) (mat5Id k j)))
          (ZSqrt2.mul (ZSqrt2.mul (a i) (dot5 ga b)) (gb j)) := by
      apply fs_z2_ext <;> (simp only [mat5Mul, dot5, sum5, ZSqrt2.add, ZSqrt2.sub, ZSqrt2.mul]; ring)
    rw [hLin, fs_sum5_id_left i (fun k => mat5Id k j),
        fs_sum5_id_left i (fun k => ZSqrt2.mul (b k) (gb j)),
        fs_sum5_id_right j (fun k => ZSqrt2.mul (a i) (ga k)),
        hZero]
    apply fs_z2_ext <;> (simp only [ZSqrt2.add, ZSqrt2.sub, ZSqrt2.mul, ZSqrt2.zero]; ring)
  funext i j
  unfold reflectionIn
  rw [hExpand u v (mat5Vec twiceGram u) (mat5Vec twiceGram v) i j hDotUV,
      hExpand v u (mat5Vec twiceGram v) (mat5Vec twiceGram u) i j hDotVU]
  apply fs_z2_ext <;> (simp only [ZSqrt2.sub]; ring)

private theorem fs_horo_refls_comm :
    mat5Mul (facetRefl slotEPos) (facetRefl slotNPos) = mat5Mul (facetRefl slotNPos) (facetRefl slotEPos) ∧
    mat5Mul (facetRefl slotEPos) (facetRefl slotNNeg) = mat5Mul (facetRefl slotNNeg) (facetRefl slotEPos) ∧
    mat5Mul (facetRefl slotENeg) (facetRefl slotNPos) = mat5Mul (facetRefl slotNPos) (facetRefl slotENeg) ∧
    mat5Mul (facetRefl slotENeg) (facetRefl slotNNeg) = mat5Mul (facetRefl slotNNeg) (facetRefl slotENeg) :=
  ⟨fs_reflectionIn_comm_of_orth _ _ (by decide),
   fs_reflectionIn_comm_of_orth _ _ (by decide),
   fs_reflectionIn_comm_of_orth _ _ (by decide),
   fs_reflectionIn_comm_of_orth _ _ (by decide)⟩

private theorem fs_global_pca_bijection {W α : Type}
    (step : W → Fin 24 → W) (L LInv : (Fin 24 → α) → (Fin 24 → α))
    (hStep : ∀ w s, step (step w s) s = w)
    (hL : ∀ c, LInv (L c) = c)
    (hR : ∀ c, L (LInv c) = c) :
    (∀ cfg : W → Fin 24 → α, streamExch step (streamExch step cfg) = cfg) ∧
    (∀ cfg : W → Fin 24 → α, globalPCAInv step LInv (globalPCA step L cfg) = cfg) ∧
    (∀ cfg : W → Fin 24 → α, globalPCA step L (globalPCAInv step LInv cfg) = cfg) ∧
    Function.Bijective (globalPCA step L) := by
  have hS : ∀ cfg : W → Fin 24 → α, streamExch step (streamExch step cfg) = cfg := fun cfg => by
    funext w s; unfold streamExch; rw [hStep w s]
  have hLeft : ∀ cfg, globalPCAInv step LInv (globalPCA step L cfg) = cfg := fun cfg => by
    unfold globalPCAInv globalPCA; rw [hS]; funext w; exact hL (cfg w)
  have hRight : ∀ cfg, globalPCA step L (globalPCAInv step LInv cfg) = cfg := fun cfg => by
    unfold globalPCAInv globalPCA
    have hLift : liftLocal L (liftLocal LInv (streamExch step cfg)) = streamExch step cfg := by
      funext w; exact hR (streamExch step cfg w)
    rw [hLift, hS]
  exact ⟨hS, hLeft, hRight, ⟨Function.LeftInverse.injective hLeft, Function.RightInverse.surjective hRight⟩⟩

private theorem fs_isInQ_rotQ (a b q : Fin 24) : isInQ a b (rotQ a b q) = isInQ a b q := by
  by_cases h : isOrthPair a b = true ∧ isInQ a b q = true
  · rw [h.2]; exact (fs_rotQ_spec a b q h.1 h.2).1
  · have hf : (isOrthPair a b && isInQ a b q) = false := by
      cases h1 : isOrthPair a b <;> cases h2 : isInQ a b q <;> simp_all
    unfold rotQ; rw [hf]; rfl

private theorem fs_isInQ_rotQInv (a b q : Fin 24) : isInQ a b (rotQInv a b q) = isInQ a b q := by
  unfold rotQInv; rw [fs_isInQ_rotQ, fs_isInQ_rotQ, fs_isInQ_rotQ]

private theorem fs_isInP_rotP (a b p : Fin 24) : isInP a b (rotP a b p) = isInP a b p := by
  by_cases h : isOrthPair a b = true ∧ isInP a b p = true
  · rw [h.2]; exact (fs_rotP_spec a b p h.1 h.2).1
  · have hf : (isOrthPair a b && isInP a b p) = false := by
      cases h1 : isOrthPair a b <;> cases h2 : isInP a b p <;> simp_all
    unfold rotP; rw [hf]; rfl

private theorem fs_isInP_rotPInv (a b p : Fin 24) : isInP a b (rotPInv a b p) = isInP a b p := by
  unfold rotPInv; rw [fs_isInP_rotP, fs_isInP_rotP, fs_isInP_rotP]

private theorem fs_rotQ_outside (a b x : Fin 24) (h : isInQ a b x = false) : rotQ a b x = x := by
  unfold rotQ; simp [h]

private theorem fs_rotP_outside (a b x : Fin 24) (h : isInP a b x = false) : rotP a b x = x := by
  unfold rotP; simp [h]

private theorem fs_rotQ_invariants (a b : Fin 24) :
    (∀ i, isInQ a b (rotQ a b i) = isInQ a b i) ∧
    (∀ i, isInQ a b (rotQInv a b i) = isInQ a b i) ∧
    (∀ i, isInP a b (rotQ a b i) = isInP a b i) ∧
    (∀ i, isInP a b (rotQInv a b i) = isInP a b i) ∧
    (∀ i, isInQ a b i = false → isInP a b i = false → rotQ a b i = i) ∧
    (∀ i, isInQ a b i = false → isInP a b i = false → rotQInv a b i = i) := by
  have hP : ∀ i, isInP a b (rotQ a b i) = isInP a b i := fun i => by
    by_cases hq : isInQ a b i = true
    · by_cases hab : isOrthPair a b = true
      · have hD := fs_orth_QP_disjoint a b hab
        have h1 : isInP a b i = false := by cases h : isInP a b i <;> [rfl; exact absurd ⟨hq, h⟩ (hD i).2.2]
        have h2 : isInP a b (rotQ a b i) = false := by
          cases h : isInP a b (rotQ a b i) with
          | false => rfl
          | true => exact absurd ⟨(fs_isInQ_rotQ a b i).trans hq, h⟩ (hD _).2.2
        rw [h1, h2]
      · simp [rotQ, Bool.eq_false_iff.mpr hab]
    · rw [fs_rotQ_outside a b i (Bool.eq_false_iff.mpr hq)]
  have hPInv : ∀ i, isInP a b (rotQInv a b i) = isInP a b i := fun i => by
    unfold rotQInv; rw [hP, hP, hP]
  refine ⟨fs_isInQ_rotQ a b, fs_isInQ_rotQInv a b, hP, hPInv,
    fun i hqf _ => fs_rotQ_outside a b i hqf,
    fun i hqf _ => by unfold rotQInv; rw [fs_rotQ_outside a b i hqf, fs_rotQ_outside a b i hqf, fs_rotQ_outside a b i hqf]⟩

private theorem fs_rotP_Q_inv (a b i : Fin 24) : isInQ a b (rotP a b i) = isInQ a b i := by
  by_cases hp : isInP a b i = true
  · by_cases hab : isOrthPair a b = true
    · have hD := fs_orth_QP_disjoint a b hab
      have h1 : isInQ a b i = false := by cases h : isInQ a b i <;> [rfl; exact absurd ⟨h, hp⟩ (hD i).2.2]
      have h2 : isInQ a b (rotP a b i) = false := by
        cases h : isInQ a b (rotP a b i) with
        | false => rfl
        | true => exact absurd ⟨h, (fs_isInP_rotP a b i).trans hp⟩ (hD _).2.2
      rw [h1, h2]
    · simp [rotP, Bool.eq_false_iff.mpr hab]
  · rw [fs_rotP_outside a b i (Bool.eq_false_iff.mpr hp)]

private theorem fs_rotPInv_Q_inv (a b i : Fin 24) : isInQ a b (rotPInv a b i) = isInQ a b i := by
  unfold rotPInv; rw [fs_rotP_Q_inv, fs_rotP_Q_inv, fs_rotP_Q_inv]

private theorem fs_rotQ_anti_equivariant (g : WF4Elem) (hg : wf4Det g = -1) (a b q : Fin 24) :
    wf4Perm g (rotQ a b q) = rotQInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) := by
  have hCanon : ∀ q0 : Fin 24,
      wf4Perm wf4Parity (rotQ canonA canonB q0) =
        rotQInv (wf4Perm wf4Parity canonA) (wf4Perm wf4Parity canonB) (wf4Perm wf4Parity q0) := by
    decide
  by_cases hab : isOrthPair a b = true
  · set u := mapOrthPairToCanon a b
    obtain ⟨hDetU, hUa, hUb⟩ := fs_mapOrthPairToCanon_spec a b hab
    set h := wf4Mul g (wf4Mul (wf4Inv u) wf4Parity)
    have hDetH : wf4Det h = 1 := by
      rw [thm_wf4_semidirect_order_1152.2.1, thm_wf4_semidirect_order_1152.2.1,
          hg, fs_wf4Det_inv, hDetU, show wf4Det wf4Parity = -1 by decide]
      decide
    have hPar2 : wf4Mul wf4Parity wf4Parity = wf4Id := by decide
    have hGeq : g = wf4Mul h (wf4Mul wf4Parity u) := by
      dsimp only [h]
      rw [fs_wf4Mul_assoc, fs_wf4Mul_assoc, ← fs_wf4Mul_assoc wf4Parity wf4Parity,
          hPar2, fs_wf4Mul_id_left, fs_wf4Mul_inv_left, fs_wf4Mul_id_right]
    have hRotU := fs_rotQ_equivariant u hDetU a b q
    have hRotH := fun x y z => fs_rotQ_equivariant h hDetH x y z
    have hRotInvH : ∀ x y z, wf4Perm h (rotQInv x y z) = rotQInv (wf4Perm h x) (wf4Perm h y) (wf4Perm h z) :=
      fun x y z => by unfold rotQInv; rw [hRotH, hRotH, hRotH]
    calc wf4Perm g (rotQ a b q)
        = wf4Perm (wf4Mul h (wf4Mul wf4Parity u)) (rotQ a b q) := by rw [hGeq]
      _ = wf4Perm h (wf4Perm wf4Parity (wf4Perm u (rotQ a b q))) := by rw [fs_wf4Perm_mul h, fs_wf4Perm_mul wf4Parity]
      _ = wf4Perm h (wf4Perm wf4Parity (rotQ canonA canonB (wf4Perm u q))) := by rw [hRotU, hUa, hUb]
      _ = wf4Perm h (rotQInv (wf4Perm wf4Parity canonA) (wf4Perm wf4Parity canonB) (wf4Perm wf4Parity (wf4Perm u q))) := by rw [hCanon]
      _ = rotQInv (wf4Perm h (wf4Perm wf4Parity (wf4Perm u a))) (wf4Perm h (wf4Perm wf4Parity (wf4Perm u b))) (wf4Perm h (wf4Perm wf4Parity (wf4Perm u q))) := by
            rw [hRotInvH, ← hUa, ← hUb]
      _ = rotQInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) := by
            simp only [← fs_wf4Perm_mul, ← hGeq]
  · have hf : isOrthPair a b = false := Bool.eq_false_iff.mpr hab
    have hf' : isOrthPair (wf4Perm g a) (wf4Perm g b) = false := by rw [fs_isOrthPair_wf4]; exact hf
    simp [rotQInv, rotQ, hf, hf']

private theorem fs_rotP_anti_equivariant (g : WF4Elem) (hg : wf4Det g = -1) (a b p : Fin 24) :
    wf4Perm g (rotP a b p) = rotPInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) := by
  have hCanon : ∀ p0 : Fin 24,
      wf4Perm wf4Parity (rotP canonA canonB p0) =
        rotPInv (wf4Perm wf4Parity canonA) (wf4Perm wf4Parity canonB) (wf4Perm wf4Parity p0) := by
    decide
  by_cases hab : isOrthPair a b = true
  · set u := mapOrthPairToCanon a b
    obtain ⟨hDetU, hUa, hUb⟩ := fs_mapOrthPairToCanon_spec a b hab
    set h := wf4Mul g (wf4Mul (wf4Inv u) wf4Parity)
    have hDetH : wf4Det h = 1 := by
      rw [thm_wf4_semidirect_order_1152.2.1, thm_wf4_semidirect_order_1152.2.1,
          hg, fs_wf4Det_inv, hDetU, show wf4Det wf4Parity = -1 by decide]
      decide
    have hPar2 : wf4Mul wf4Parity wf4Parity = wf4Id := by decide
    have hGeq : g = wf4Mul h (wf4Mul wf4Parity u) := by
      dsimp only [h]
      rw [fs_wf4Mul_assoc, fs_wf4Mul_assoc, ← fs_wf4Mul_assoc wf4Parity wf4Parity,
          hPar2, fs_wf4Mul_id_left, fs_wf4Mul_inv_left, fs_wf4Mul_id_right]
    have hRotU := fs_rotP_equivariant u hDetU a b p
    have hRotH := fun x y z => fs_rotP_equivariant h hDetH x y z
    have hRotInvH : ∀ x y z, wf4Perm h (rotPInv x y z) = rotPInv (wf4Perm h x) (wf4Perm h y) (wf4Perm h z) :=
      fun x y z => by unfold rotPInv; rw [hRotH, hRotH, hRotH]
    calc wf4Perm g (rotP a b p)
        = wf4Perm (wf4Mul h (wf4Mul wf4Parity u)) (rotP a b p) := by rw [hGeq]
      _ = wf4Perm h (wf4Perm wf4Parity (wf4Perm u (rotP a b p))) := by rw [fs_wf4Perm_mul h, fs_wf4Perm_mul wf4Parity]
      _ = wf4Perm h (wf4Perm wf4Parity (rotP canonA canonB (wf4Perm u p))) := by rw [hRotU, hUa, hUb]
      _ = wf4Perm h (rotPInv (wf4Perm wf4Parity canonA) (wf4Perm wf4Parity canonB) (wf4Perm wf4Parity (wf4Perm u p))) := by rw [hCanon]
      _ = rotPInv (wf4Perm h (wf4Perm wf4Parity (wf4Perm u a))) (wf4Perm h (wf4Perm wf4Parity (wf4Perm u b))) (wf4Perm h (wf4Perm wf4Parity (wf4Perm u p))) := by
            rw [hRotInvH, ← hUa, ← hUb]
      _ = rotPInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) := by
            simp only [← fs_wf4Perm_mul, ← hGeq]
  · have hf : isOrthPair a b = false := Bool.eq_false_iff.mpr hab
    have hf' : isOrthPair (wf4Perm g a) (wf4Perm g b) = false := by rw [fs_isOrthPair_wf4]; exact hf
    simp [rotPInv, rotP, hf, hf']

private theorem fs_rotQInv_anti_equivariant (g : WF4Elem) (hg : wf4Det g = -1) (a b q : Fin 24) :
    wf4Perm g (rotQInv a b q) = rotQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) := by
  have h := congrArg (rotQ (wf4Perm g a) (wf4Perm g b))
    (fs_rotQ_anti_equivariant g hg a b (rotQInv a b q))
  rw [rotQ_inv_right, rotQ_inv_right] at h
  exact h.symm

private theorem fs_rotPInv_anti_equivariant (g : WF4Elem) (hg : wf4Det g = -1) (a b p : Fin 24) :
    wf4Perm g (rotPInv a b p) = rotP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) := by
  have h := congrArg (rotP (wf4Perm g a) (wf4Perm g b))
    (fs_rotP_anti_equivariant g hg a b (rotPInv a b p))
  rw [rotP_inv_right, rotP_inv_right] at h
  exact h.symm

private theorem fs_rotQ2_full_equivariant (g : WF4Elem) (a b q : Fin 24) :
    wf4Perm g (rotQ a b (rotQ a b q)) =
      rotQ (wf4Perm g a) (wf4Perm g b) (rotQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g q)) := by
  rcases fs_wf4Det_pm_one g with h1 | hm1
  · have hQ := fun x => fs_rotQ_equivariant g h1 a b x
    rw [hQ, hQ]
  · rw [fs_rotQ_anti_equivariant g hm1, fs_rotQ_anti_equivariant g hm1]
    set a' := wf4Perm g a; set b' := wf4Perm g b; set q' := wf4Perm g q
    change rotQ a' b' (rotQ a' b' (rotQ a' b' (rotQ a' b' (rotQ a' b' (rotQ a' b' q'))))) =
      rotQ a' b' (rotQ a' b' q')
    rw [rotQ_pow4]


/-! ## Section 1: Open Problem 1 (Part 1) — Handed `k* = 4` Anchor Motif & Full `1,152`-Element `W(F_4)` Rotations -/

/-- Canonical auxiliary anchor slots `canonC4 = 12 ∈ R^+(0, 1)` and `canonD4 = 11 ∈ QOpp(0, 1)`
    forming the canonical right-handed `k = 4` anchor quad `(0, 1, 12, 11)` (`det4 = +2`). -/
def canonC4 : Fin 24 := ⟨12, by decide⟩
def canonD4 : Fin 24 := ⟨11, by decide⟩

/-- Handed `k = 4` anchor quad predicate: orthogonal `(a, b)`, `c ∈ R^+(a, b)`, `d ∈ QOpp(a, b)`,
    and `r_c · r_d = 0` (`1,152` quads total: `576` with `det4 = +2`, `576` with `det4 = -2`). -/
def isHandedQuad (a b c d : Fin 24) : Bool :=
  isOrthPair a b &&
    (dot4 (d4RootOf c) (d4RootOf a) == 1) &&
    (dot4 (d4RootOf c) (d4RootOf b) == -1) &&
    (dot4 (d4RootOf d) (d4RootOf a) == -1) &&
    (dot4 (d4RootOf d) (d4RootOf b) == -1) &&
    (dot4 (d4RootOf c) (d4RootOf d) == 0)

/-- Orientation bit of a handed quad: `true` iff `det4(r_a, r_b, r_c, r_d) > 0`. -/
def oriPos (a b c d : Fin 24) : Bool :=
  decide (0 < det4 (d4RootOf a) (d4RootOf b) (d4RootOf c) (d4RootOf d))

/-- Proper rotation in `Stab_{W(F_4)^+}(0, 1)` mapping any `c ∈ R^+(0, 1)` to `canonC4 = 12`. -/
def mapRPlus01To12 (c : Fin 24) : WF4Elem :=
  match c.val with
  | 12 => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 13 => (⟨0, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩)
  | 16 => (⟨1, by decide⟩, ⟨1, by decide⟩, ⟨3, by decide⟩)
  | 17 => (⟨1, by decide⟩, ⟨0, by decide⟩, ⟨3, by decide⟩)
  | _  => wf4Id

/-- Explicit `W(F_4)` witness mapping ANY handed quad `(a, b, c, d)` to canonical `(0, 1, 12, 11)`. -/
def mapHandedQuadToCanon (a b c d : Fin 24) : WF4Elem :=
  let g1 := mapOrthPairToCanon a b
  let g2 := wf4Mul (mapRPlus01To12 (wf4Perm g1 c)) g1
  if wf4Perm g2 d = canonD4 then g2 else wf4Mul wf4Parity g2

/-- Orientation-covariant `90°` rotation on `Q(a, b)` for ANY handed quad `(a, b, c, d)`. -/
def rotQFull (a b c d q : Fin 24) : Fin 24 :=
  if oriPos a b c d then rotQ a b q else rotQInv a b q

/-- Inverse of `rotQFull`. -/
def rotQFullInv (a b c d q : Fin 24) : Fin 24 :=
  if oriPos a b c d then rotQInv a b q else rotQ a b q

/-- Orientation-covariant `90°` rotation on `P(a, b)` for ANY handed quad `(a, b, c, d)`. -/
def rotPFull (a b c d p : Fin 24) : Fin 24 :=
  if oriPos a b c d then rotP a b p else rotPInv a b p

/-- Inverse of `rotPFull`. -/
def rotPFullInv (a b c d p : Fin 24) : Fin 24 :=
  if oriPos a b c d then rotPInv a b p else rotP a b p

/-- Orientation-covariant north port `qNorthFull` on `Q(a, b)` for ANY handed quad `(a, b, c, d)`. -/
def qNorthFull (a b c d p : Fin 24) : Fin 24 :=
  if isOrthPair a b && isInP a b p then
    findFirst24 (fun q => isInQ a b q &&
      decide (dot4 (d4RootOf p) (d4RootOf q) = 1 ∧
              dot4 (d4RootOf p) (d4RootOf (rotQFull a b c d q)) = 1)) p
  else p

/-- Orientation-covariant perpendicular-axis predicate `isPerpQFull` on `P(a, b) × Q(a, b)`. -/
def isPerpQFull (a b c d p q : Fin 24) : Bool :=
  isOrthPair a b && isInP a b p && isInQ a b q &&
    (q == qNorthFull a b c d p || q == rotQ a b (rotQ a b (qNorthFull a b c d p)))

private theorem isHandedQuad_wf4 (g : WF4Elem) (a b c d : Fin 24) :
    isHandedQuad (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) = isHandedQuad a b c d := by
  have hD := (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1
  unfold isHandedQuad isOrthPair
  rw [hD, hD, hD, hD, hD, hD]

private theorem mapHandedQuadToCanon_spec (a b c d : Fin 24) (h : isHandedQuad a b c d = true) :
    wf4Perm (mapHandedQuadToCanon a b c d) a = canonA ∧
    wf4Perm (mapHandedQuadToCanon a b c d) b = canonB ∧
    wf4Perm (mapHandedQuadToCanon a b c d) c = canonC4 ∧
    wf4Perm (mapHandedQuadToCanon a b c d) d = canonD4 ∧
    (det4 (d4RootOf a) (d4RootOf b) (d4RootOf c) (d4RootOf d) = 2 ∨
     det4 (d4RootOf a) (d4RootOf b) (d4RootOf c) (d4RootOf d) = -2) := by
  have hM2 : ∀ c0 : Fin 24,
      dot4 (d4RootOf c0) (d4RootOf canonA) = 1 → dot4 (d4RootOf c0) (d4RootOf canonB) = -1 →
      wf4Det (mapRPlus01To12 c0) = 1 ∧ wf4Perm (mapRPlus01To12 c0) canonA = canonA ∧
      wf4Perm (mapRPlus01To12 c0) canonB = canonB ∧ wf4Perm (mapRPlus01To12 c0) c0 = canonC4 := by
    decide
  have hDOpts : ∀ d0 : Fin 24,
      dot4 (d4RootOf d0) (d4RootOf canonA) = -1 → dot4 (d4RootOf d0) (d4RootOf canonB) = -1 →
      dot4 (d4RootOf canonC4) (d4RootOf d0) = 0 →
      d0 = canonD4 ∨ d0 = ⟨10, by decide⟩ := by decide
  have hPar : wf4Perm wf4Parity canonA = canonA ∧ wf4Perm wf4Parity canonB = canonB ∧
      wf4Perm wf4Parity canonC4 = canonC4 ∧ wf4Perm wf4Parity ⟨10, by decide⟩ = canonD4 := by decide
  have hCanonDet : det4 (d4RootOf canonA) (d4RootOf canonB) (d4RootOf canonC4) (d4RootOf canonD4) = 2 := by
    decide
  simp only [isHandedQuad, Bool.and_eq_true, beq_iff_eq] at h
  rcases h with ⟨⟨⟨⟨⟨hab, hca⟩, hcb⟩, hda⟩, hdb⟩, hcd⟩
  set g1 := mapOrthPairToCanon a b
  obtain ⟨_, h1a, h1b⟩ := fs_mapOrthPairToCanon_spec a b hab
  have hDot1 := (thm_wf4_action_orthogonal_and_bijective g1).2.2.2.2.1
  have hc1a : dot4 (d4RootOf (wf4Perm g1 c)) (d4RootOf canonA) = 1 := by rw [← h1a, hDot1]; exact hca
  have hc1b : dot4 (d4RootOf (wf4Perm g1 c)) (d4RootOf canonB) = -1 := by rw [← h1b, hDot1]; exact hcb
  obtain ⟨_, h2a, h2b, h2c⟩ := hM2 (wf4Perm g1 c) hc1a hc1b
  set g2 := wf4Mul (mapRPlus01To12 (wf4Perm g1 c)) g1
  have hg2a : wf4Perm g2 a = canonA := by rw [fs_wf4Perm_mul, h1a, h2a]
  have hg2b : wf4Perm g2 b = canonB := by rw [fs_wf4Perm_mul, h1b, h2b]
  have hg2c : wf4Perm g2 c = canonC4 := by rw [fs_wf4Perm_mul, h2c]
  have hDot2 := (thm_wf4_action_orthogonal_and_bijective g2).2.2.2.2.1
  have hd2a : dot4 (d4RootOf (wf4Perm g2 d)) (d4RootOf canonA) = -1 := by rw [← hg2a, hDot2]; exact hda
  have hd2b : dot4 (d4RootOf (wf4Perm g2 d)) (d4RootOf canonB) = -1 := by rw [← hg2b, hDot2]; exact hdb
  have hd2c : dot4 (d4RootOf canonC4) (d4RootOf (wf4Perm g2 d)) = 0 := by rw [← hg2c, hDot2]; exact hcd
  have hMap : wf4Perm (mapHandedQuadToCanon a b c d) a = canonA ∧
      wf4Perm (mapHandedQuadToCanon a b c d) b = canonB ∧
      wf4Perm (mapHandedQuadToCanon a b c d) c = canonC4 ∧
      wf4Perm (mapHandedQuadToCanon a b c d) d = canonD4 := by
    unfold mapHandedQuadToCanon
    dsimp only
    change wf4Perm (if wf4Perm g2 d = canonD4 then g2 else wf4Mul wf4Parity g2) a = canonA ∧ _
    split_ifs with hdEq
    · exact ⟨hg2a, hg2b, hg2c, hdEq⟩
    · have hd10 : wf4Perm g2 d = ⟨10, by decide⟩ := (hDOpts _ hd2a hd2b hd2c).resolve_left hdEq
      exact ⟨by rw [fs_wf4Perm_mul, hg2a, hPar.1],
             by rw [fs_wf4Perm_mul, hg2b, hPar.2.1],
             by rw [fs_wf4Perm_mul, hg2c, hPar.2.2.1],
             by rw [fs_wf4Perm_mul, hd10, hPar.2.2.2]⟩
  refine ⟨hMap.1, hMap.2.1, hMap.2.2.1, hMap.2.2.2, ?_⟩
  have hTr := fs_det4_wf4 (mapHandedQuadToCanon a b c d) a b c d
  rw [hMap.1, hMap.2.1, hMap.2.2.1, hMap.2.2.2, hCanonDet] at hTr
  rcases fs_wf4Det_pm_one (mapHandedQuadToCanon a b c d) with hd | hd <;> rw [hd] at hTr <;> omega

private theorem canon_handedQuad_trivial_stab (g : WF4Elem)
    (ha : wf4Perm g canonA = canonA) (hb : wf4Perm g canonB = canonB)
    (hc : wf4Perm g canonC4 = canonC4) (hd : wf4Perm g canonD4 = canonD4) :
    g = wf4Id := by
  have hStabC : ∀ x ∈ stab01Elems, wf4Perm x canonC4 = canonC4 → x = wf4Id := by
    intro x hx hcx
    simp only [stab01Elems, List.mem_cons, List.not_mem_nil, or_false] at hx
    rcases hx with rfl | rfl | rfl | rfl
    · rfl
    · exact absurd hcx (by decide)
    · exact absurd hcx (by decide)
    · exact absurd hcx (by decide)
  have hPar : wf4Det wf4Parity = -1 ∧ wf4Perm wf4Parity canonA = canonA ∧
      wf4Perm wf4Parity canonB = canonB ∧ wf4Perm wf4Parity canonC4 = canonC4 ∧
      wf4Perm wf4Parity canonD4 = ⟨10, by decide⟩ := by decide
  rcases fs_wf4Det_pm_one g with h1 | hm1
  · have hMem := (fs_stab01_c4_characterization g).mp ⟨h1, ha, hb⟩
    exact hStabC g hMem hc
  · set g' := wf4Mul wf4Parity g
    have hDet' : wf4Det g' = 1 := by
      rw [thm_wf4_semidirect_order_1152.2.1, hPar.1, hm1]; decide
    have ha' : wf4Perm g' canonA = canonA := by rw [fs_wf4Perm_mul, ha, hPar.2.1]
    have hb' : wf4Perm g' canonB = canonB := by rw [fs_wf4Perm_mul, hb, hPar.2.2.1]
    have hc' : wf4Perm g' canonC4 = canonC4 := by rw [fs_wf4Perm_mul, hc, hPar.2.2.2.1]
    have hMem := (fs_stab01_c4_characterization g').mp ⟨hDet', ha', hb'⟩
    have hEqId : g' = wf4Id := hStabC g' hMem hc'
    have hD := congrArg (fun x => wf4Perm x canonD4) hEqId
    rw [fs_wf4Perm_mul, hd, hPar.2.2.2.2, fs_wf4Perm_id] at hD
    exact absurd hD (by decide)

private theorem oriPos_wf4 (g : WF4Elem) (a b c d : Fin 24) (h : isHandedQuad a b c d = true) :
    oriPos (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) =
      if wf4Det g = 1 then oriPos a b c d else !(oriPos a b c d) := by
  have hDetNe := (mapHandedQuadToCanon_spec a b c d h).2.2.2.2
  unfold oriPos
  rw [fs_det4_wf4 g a b c d]
  rcases fs_wf4Det_pm_one g with hd | hd <;> rcases hDetNe with hq | hq <;> simp [hd, hq]

private theorem rotQFull_equivariant (g : WF4Elem) (a b c d q : Fin 24) (h : isHandedQuad a b c d = true) :
    wf4Perm g (rotQFull a b c d q) =
      rotQFull (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) (wf4Perm g q) := by
  unfold rotQFull
  rw [oriPos_wf4 g a b c d h]
  rcases fs_wf4Det_pm_one g with h1 | hm1
  · simp only [h1, ↓reduceIte]
    have hQ := fs_rotQ_equivariant g h1 a b q
    have hQInv : wf4Perm g (rotQInv a b q) = rotQInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) := by
      have h' := fun x => fs_rotQ_equivariant g h1 a b x
      unfold rotQInv; rw [h', h', h']
    cases oriPos a b c d <;> simp [hQ, hQInv]
  · simp only [hm1, show (-1 : Int) ≠ 1 by decide, ↓reduceIte]
    cases oriPos a b c d
    · simp [fs_rotQInv_anti_equivariant g hm1]
    · simp [fs_rotQ_anti_equivariant g hm1]

private theorem rotQFullInv_equivariant (g : WF4Elem) (a b c d q : Fin 24) (h : isHandedQuad a b c d = true) :
    wf4Perm g (rotQFullInv a b c d q) =
      rotQFullInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) (wf4Perm g q) := by
  unfold rotQFullInv
  rw [oriPos_wf4 g a b c d h]
  rcases fs_wf4Det_pm_one g with h1 | hm1
  · simp only [h1, ↓reduceIte]
    have hQ := fs_rotQ_equivariant g h1 a b q
    have hQInv : wf4Perm g (rotQInv a b q) = rotQInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g q) := by
      have h' := fun x => fs_rotQ_equivariant g h1 a b x
      unfold rotQInv; rw [h', h', h']
    cases oriPos a b c d <;> simp [hQ, hQInv]
  · simp only [hm1, show (-1 : Int) ≠ 1 by decide, ↓reduceIte]
    cases oriPos a b c d
    · simp [fs_rotQ_anti_equivariant g hm1]
    · simp [fs_rotQInv_anti_equivariant g hm1]

private theorem rotPFull_equivariant (g : WF4Elem) (a b c d p : Fin 24) (h : isHandedQuad a b c d = true) :
    wf4Perm g (rotPFull a b c d p) =
      rotPFull (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) (wf4Perm g p) := by
  unfold rotPFull
  rw [oriPos_wf4 g a b c d h]
  rcases fs_wf4Det_pm_one g with h1 | hm1
  · simp only [h1, ↓reduceIte]
    have hP := fs_rotP_equivariant g h1 a b p
    have hPInv : wf4Perm g (rotPInv a b p) = rotPInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) := by
      have h' := fun x => fs_rotP_equivariant g h1 a b x
      unfold rotPInv; rw [h', h', h']
    cases oriPos a b c d <;> simp [hP, hPInv]
  · simp only [hm1, show (-1 : Int) ≠ 1 by decide, ↓reduceIte]
    cases oriPos a b c d
    · simp [fs_rotPInv_anti_equivariant g hm1]
    · simp [fs_rotP_anti_equivariant g hm1]

private theorem rotPFullInv_equivariant (g : WF4Elem) (a b c d p : Fin 24) (h : isHandedQuad a b c d = true) :
    wf4Perm g (rotPFullInv a b c d p) =
      rotPFullInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) (wf4Perm g p) := by
  unfold rotPFullInv
  rw [oriPos_wf4 g a b c d h]
  rcases fs_wf4Det_pm_one g with h1 | hm1
  · simp only [h1, ↓reduceIte]
    have hP := fs_rotP_equivariant g h1 a b p
    have hPInv : wf4Perm g (rotPInv a b p) = rotPInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) := by
      have h' := fun x => fs_rotP_equivariant g h1 a b x
      unfold rotPInv; rw [h', h', h']
    cases oriPos a b c d <;> simp [hP, hPInv]
  · simp only [hm1, show (-1 : Int) ≠ 1 by decide, ↓reduceIte]
    cases oriPos a b c d
    · simp [fs_rotP_anti_equivariant g hm1]
    · simp [fs_rotPInv_anti_equivariant g hm1]

private theorem canon_qNorthFull_unique :
    ∀ p : Fin 24, isInP canonA canonB p = true →
      isInQ canonA canonB (qNorthFull canonA canonB canonC4 canonD4 p) = true ∧
      dot4 (d4RootOf p) (d4RootOf (qNorthFull canonA canonB canonC4 canonD4 p)) = 1 ∧
      dot4 (d4RootOf p) (d4RootOf (rotQFull canonA canonB canonC4 canonD4 (qNorthFull canonA canonB canonC4 canonD4 p))) = 1 ∧
      (∀ q : Fin 24, isInQ canonA canonB q = true →
        dot4 (d4RootOf p) (d4RootOf q) = 1 →
        dot4 (d4RootOf p) (d4RootOf (rotQFull canonA canonB canonC4 canonD4 q)) = 1 →
        q = qNorthFull canonA canonB canonC4 canonD4 p) := by
  decide

private theorem qNorthFull_spec (a b c d p : Fin 24) (h : isHandedQuad a b c d = true) (hp : isInP a b p = true) :
    isInQ a b (qNorthFull a b c d p) = true ∧
    dot4 (d4RootOf p) (d4RootOf (qNorthFull a b c d p)) = 1 ∧
    dot4 (d4RootOf p) (d4RootOf (rotQFull a b c d (qNorthFull a b c d p))) = 1 ∧
    (∀ q : Fin 24, isInQ a b q = true →
      dot4 (d4RootOf p) (d4RootOf q) = 1 →
      dot4 (d4RootOf p) (d4RootOf (rotQFull a b c d q)) = 1 → q = qNorthFull a b c d p) := by
  have hab : isOrthPair a b = true := by
    simp only [isHandedQuad, Bool.and_eq_true] at h; exact h.1.1.1.1.1
  set g := mapHandedQuadToCanon a b c d
  obtain ⟨hA, hB, hC, hD, _⟩ := mapHandedQuadToCanon_spec a b c d h
  have hp0 : isInP canonA canonB (wf4Perm g p) = true := by rw [← hA, ← hB, fs_isInP_wf4]; exact hp
  obtain ⟨hIn0, hD10, hD20, hUniq0⟩ := canon_qNorthFull_unique (wf4Perm g p) hp0
  set x0 := wf4PermInv g (qNorthFull canonA canonB canonC4 canonD4 (wf4Perm g p))
  have hgx0 : wf4Perm g x0 = qNorthFull canonA canonB canonC4 canonD4 (wf4Perm g p) :=
    ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2
  have hx0_in : isInQ a b x0 = true := by
    have := fs_isInQ_wf4 g a b x0; rw [hA, hB, hgx0] at this; exact this.symm.trans hIn0
  have hx0_d1 : dot4 (d4RootOf p) (d4RootOf x0) = 1 := by
    rw [← (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1 p x0, hgx0]; exact hD10
  have hx0_d2 : dot4 (d4RootOf p) (d4RootOf (rotQFull a b c d x0)) = 1 := by
    rw [← (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1 p (rotQFull a b c d x0),
        rotQFull_equivariant g a b c d x0 h, hA, hB, hC, hD, hgx0]
    exact hD20
  have hx0_uniq : ∀ q : Fin 24, isInQ a b q = true →
      dot4 (d4RootOf p) (d4RootOf q) = 1 →
      dot4 (d4RootOf p) (d4RootOf (rotQFull a b c d q)) = 1 → q = x0 := by
    intro q hq hd1 hd2
    have hq0 : isInQ canonA canonB (wf4Perm g q) = true := by rw [← hA, ← hB, fs_isInQ_wf4]; exact hq
    have hd10 : dot4 (d4RootOf (wf4Perm g p)) (d4RootOf (wf4Perm g q)) = 1 := by
      rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]; exact hd1
    have hd20 : dot4 (d4RootOf (wf4Perm g p))
        (d4RootOf (rotQFull canonA canonB canonC4 canonD4 (wf4Perm g q))) = 1 := by
      rw [← hA, ← hB, ← hC, ← hD, ← rotQFull_equivariant g a b c d q h,
          (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]
      exact hd2
    have hInv := congrArg (wf4PermInv g) (hUniq0 (wf4Perm g q) hq0 hd10 hd20)
    rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 q).1] at hInv; exact hInv
  have hEq : qNorthFull a b c d p = x0 := by
    unfold qNorthFull; rw [hab, hp]; simp only [Bool.and_self, ↓reduceIte]
    exact fs_findFirst24_unique _ p x0
      (by simp only [hx0_in, hx0_d1, hx0_d2, and_self, decide_true, Bool.and_self])
      (fun y hy => by simp only [Bool.and_eq_true, decide_eq_true_eq] at hy; exact hx0_uniq y hy.1 hy.2.1 hy.2.2)
  rw [hEq]; exact ⟨hx0_in, hx0_d1, hx0_d2, hx0_uniq⟩

private theorem qNorthFull_equivariant (g : WF4Elem) (a b c d p : Fin 24) (h : isHandedQuad a b c d = true) :
    wf4Perm g (qNorthFull a b c d p) =
      qNorthFull (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) (wf4Perm g p) := by
  have hab : isOrthPair a b = true := by
    simp only [isHandedQuad, Bool.and_eq_true] at h; exact h.1.1.1.1.1
  have h' : isHandedQuad (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) = true := by
    rw [isHandedQuad_wf4]; exact h
  by_cases hp : isInP a b p = true
  · obtain ⟨hIn, hd1, hd2, _⟩ := qNorthFull_spec a b c d p h hp
    have hp' : isInP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) = true := by rw [fs_isInP_wf4]; exact hp
    have hIn' : isInQ (wf4Perm g a) (wf4Perm g b) (wf4Perm g (qNorthFull a b c d p)) = true := by
      rw [fs_isInQ_wf4]; exact hIn
    have hd1' : dot4 (d4RootOf (wf4Perm g p)) (d4RootOf (wf4Perm g (qNorthFull a b c d p))) = 1 := by
      rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]; exact hd1
    have hd2' : dot4 (d4RootOf (wf4Perm g p))
        (d4RootOf (rotQFull (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) (wf4Perm g (qNorthFull a b c d p)))) = 1 := by
      rw [← rotQFull_equivariant g a b c d _ h, (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]; exact hd2
    exact (qNorthFull_spec _ _ _ _ _ h' hp').2.2.2 _ hIn' hd1' hd2'
  · have hpf : isInP a b p = false := Bool.eq_false_iff.mpr hp
    have hpf' : isInP (wf4Perm g a) (wf4Perm g b) (wf4Perm g p) = false := by rw [fs_isInP_wf4]; exact hpf
    unfold qNorthFull; simp [hpf, hpf']

private theorem isPerpQFull_equivariant (g : WF4Elem) (a b c d p q : Fin 24) (h : isHandedQuad a b c d = true) :
    isPerpQFull (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) (wf4Perm g p) (wf4Perm g q) =
      isPerpQFull a b c d p q := by
  unfold isPerpQFull
  rw [fs_isOrthPair_wf4, fs_isInP_wf4, fs_isInQ_wf4,
      ← qNorthFull_equivariant g a b c d p h, ← fs_rotQ2_full_equivariant g]
  have hInj : ∀ x y : Fin 24, (wf4Perm g x == wf4Perm g y) = (x == y) := fun x y =>
    Bool.eq_iff_iff.mpr (by simp only [beq_iff_eq]; exact (wf4Equiv g).injective.eq_iff)
  rw [hInj, hInj]

private theorem rotQFull_laws (a b c d q : Fin 24) :
    rotQFullInv a b c d (rotQFull a b c d q) = q ∧
    rotQFull a b c d (rotQFullInv a b c d q) = q ∧
    rotQFull a b c d (rotQFull a b c d (rotQFull a b c d (rotQFull a b c d q))) = q := by
  unfold rotQFull rotQFullInv
  cases oriPos a b c d with
  | true => exact ⟨rotQ_inv_left a b q, rotQ_inv_right a b q, rotQ_pow4 a b q⟩
  | false =>
    refine ⟨rotQ_inv_right a b q, rotQ_inv_left a b q, ?_⟩
    have h1 := rotQ_pow4 a b (rotQInv a b (rotQInv a b (rotQInv a b (rotQInv a b q))))
    calc rotQInv a b (rotQInv a b (rotQInv a b (rotQInv a b q)))
        = rotQInv a b (rotQInv a b (rotQInv a b (rotQInv a b (rotQ a b (rotQ a b (rotQ a b (rotQ a b q))))))) := by
            rw [rotQ_pow4]
      _ = q := by simp only [rotQ_inv_left]

private theorem rotPFull_laws (a b c d p : Fin 24) :
    rotPFullInv a b c d (rotPFull a b c d p) = p ∧
    rotPFull a b c d (rotPFullInv a b c d p) = p ∧
    rotPFull a b c d (rotPFull a b c d (rotPFull a b c d (rotPFull a b c d p))) = p := by
  unfold rotPFull rotPFullInv
  cases oriPos a b c d with
  | true => exact ⟨rotP_inv_left a b p, rotP_inv_right a b p, rotP_pow4 a b p⟩
  | false =>
    refine ⟨rotP_inv_right a b p, rotP_inv_left a b p, ?_⟩
    calc rotPInv a b (rotPInv a b (rotPInv a b (rotPInv a b p)))
        = rotPInv a b (rotPInv a b (rotPInv a b (rotPInv a b (rotP a b (rotP a b (rotP a b (rotP a b p))))))) := by
            rw [rotP_pow4]
      _ = p := by simp only [rotP_inv_left]

private theorem isPerpQFull_rot_preserved (a b c d p q : Fin 24) (h : isHandedQuad a b c d = true) :
    isPerpQFull a b c d (rotPFull a b c d p) (rotQFull a b c d q) = isPerpQFull a b c d p q := by
  have hCanon : ∀ p0 q0 : Fin 24,
      isPerpQFull canonA canonB canonC4 canonD4
        (rotPFull canonA canonB canonC4 canonD4 p0) (rotQFull canonA canonB canonC4 canonD4 q0) =
      isPerpQFull canonA canonB canonC4 canonD4 p0 q0 := by decide
  set g := mapHandedQuadToCanon a b c d
  obtain ⟨hA, hB, hC, hD, _⟩ := mapHandedQuadToCanon_spec a b c d h
  rw [← isPerpQFull_equivariant g a b c d (rotPFull a b c d p) (rotQFull a b c d q) h,
      ← isPerpQFull_equivariant g a b c d p q h,
      rotPFull_equivariant g a b c d p h, rotQFull_equivariant g a b c d q h, hA, hB, hC, hD]
  exact hCanon (wf4Perm g p) (wf4Perm g q)

private theorem isPerpQFull_rotQ2_preserved (a b c d p q : Fin 24) (h : isHandedQuad a b c d = true) :
    isPerpQFull a b c d p (rotQ a b (rotQ a b q)) = isPerpQFull a b c d p q := by
  have hCanon : ∀ p0 q0 : Fin 24,
      isPerpQFull canonA canonB canonC4 canonD4 p0 (rotQ canonA canonB (rotQ canonA canonB q0)) =
      isPerpQFull canonA canonB canonC4 canonD4 p0 q0 := by decide
  set g := mapHandedQuadToCanon a b c d
  obtain ⟨hA, hB, hC, hD, _⟩ := mapHandedQuadToCanon_spec a b c d h
  rw [← isPerpQFull_equivariant g a b c d p (rotQ a b (rotQ a b q)) h,
      ← isPerpQFull_equivariant g a b c d p q h,
      fs_rotQ2_full_equivariant g, hA, hB, hC, hD]
  exact hCanon (wf4Perm g p) (wf4Perm g q)

/-- **Headline Theorem 1 (Open Problem 1 — Sharp `k* = 4` Handed Motif Regular `1,152`-Orbit & Full `W(F_4)` Rotations):**
    1. Every `k ≤ 3` facet triple admits a pointwise improper mirror in `W(F_4)` (`k* = 4` is sharp).
    2. The handed `k = 4` quads (`isHandedQuad`) have exact cardinality `1,152`, forming ONE
       transitive regular full-`W(F_4)` orbit with trivial stabilizer `{wf4Id}` (the `576`
       right-handed `det4 = +2` / `576` left-handed `det4 = -2` sign split follows from
       `mapHandedQuadToCanon_spec` and `oriPos_wf4` in the private lemmas above).
    3. The orientation-covariant maps `rotQFull`, `rotPFull`, `qNorthFull`, and `isPerpQFull`
       satisfy exact two-sided invertibility (`rotQFullInv`, `rotPFullInv`), perpendicular
       preservation, AND **unconditional `1,152`-element `W(F_4)`-equivariance** (`∀ g : WF4Elem`,
       NO `wf4Det g = 1` assumption), with exact order-`4` cyclicity proved in the private lemmas
       `rotQFull_laws` and `rotPFull_laws` above. -/
theorem thm_op1_k4_handed_motif_regular_wf4_orbit :
    (∀ a b c : Fin 24,
      ∃ g : WF4Elem, wf4Det g = -1 ∧ wf4Perm g a = a ∧ wf4Perm g b = b ∧ wf4Perm g c = c) ∧
    ((Finset.univ.filter (fun q : Fin 24 × Fin 24 × Fin 24 × Fin 24 =>
      isHandedQuad q.1 q.2.1 q.2.2.1 q.2.2.2 = true)).card = 1152) ∧
    (∀ a b c d : Fin 24, isHandedQuad a b c d = true →
      ∃ g : WF4Elem, wf4Perm g a = canonA ∧ wf4Perm g b = canonB ∧
        wf4Perm g c = canonC4 ∧ wf4Perm g d = canonD4) ∧
    (∀ g : WF4Elem,
      wf4Perm g canonA = canonA → wf4Perm g canonB = canonB →
      wf4Perm g canonC4 = canonC4 → wf4Perm g canonD4 = canonD4 → g = wf4Id) ∧
    (∀ a b c d x y : Fin 24, isHandedQuad a b c d = true →
      rotQFullInv a b c d (rotQFull a b c d x) = x ∧
      rotQFull a b c d (rotQFullInv a b c d x) = x ∧
      rotPFullInv a b c d (rotPFull a b c d x) = x ∧
      rotPFull a b c d (rotPFullInv a b c d x) = x ∧
      isPerpQFull a b c d (rotPFull a b c d x) (rotQFull a b c d y) = isPerpQFull a b c d x y) ∧
    (∀ (g : WF4Elem) (a b c d x y : Fin 24), isHandedQuad a b c d = true →
      wf4Perm g (rotQFull a b c d x) =
        rotQFull (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) (wf4Perm g x) ∧
      wf4Perm g (rotPFull a b c d x) =
        rotPFull (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) (wf4Perm g x) ∧
      wf4Perm g (qNorthFull a b c d x) =
        qNorthFull (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) (wf4Perm g x) ∧
      isPerpQFull (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) (wf4Perm g x) (wf4Perm g y) =
        isPerpQFull a b c d x y) := by
  have hCanonH : isHandedQuad canonA canonB canonC4 canonD4 = true := by decide
  have hCard1152 : (Finset.univ.filter (fun q : Fin 24 × Fin 24 × Fin 24 × Fin 24 =>
      isHandedQuad q.1 q.2.1 q.2.2.1 q.2.2.2 = true)).card = 1152 := by
    have hWF4Card : (Finset.univ : Finset WF4Elem).card = 1152 := by
      simp [WF4Elem]
    rw [← hWF4Card]
    symm
    refine Finset.card_bij
      (fun g _ => (wf4Perm g canonA, wf4Perm g canonB, wf4Perm g canonC4, wf4Perm g canonD4))
      ?_ ?_ ?_
    · intro g _
      simp only [Finset.mem_filter, Finset.mem_univ, true_and, isHandedQuad_wf4, hCanonH]
    · intro g1 _ g2 _ hEq
      simp only [Prod.mk.injEq] at hEq
      obtain ⟨ha, hb, hc, hd⟩ := hEq
      have hStab : wf4Mul (wf4Inv g2) g1 = wf4Id := by
        apply canon_handedQuad_trivial_stab
        · rw [fs_wf4Perm_mul, ha, fs_wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective g2).2.2.1 _).1]
        · rw [fs_wf4Perm_mul, hb, fs_wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective g2).2.2.1 _).1]
        · rw [fs_wf4Perm_mul, hc, fs_wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective g2).2.2.1 _).1]
        · rw [fs_wf4Perm_mul, hd, fs_wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective g2).2.2.1 _).1]
      calc g1 = wf4Mul g2 (wf4Mul (wf4Inv g2) g1) := by
                rw [← fs_wf4Mul_assoc, fs_wf4Mul_inv_right, fs_wf4Mul_id_left]
        _ = wf4Mul g2 wf4Id := by rw [hStab]
        _ = g2 := fs_wf4Mul_id_right g2
    · rintro ⟨a, b, c, d⟩ hMem
      simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hMem
      set u := mapHandedQuadToCanon a b c d
      obtain ⟨hA, hB, hC, hD, _⟩ := mapHandedQuadToCanon_spec a b c d hMem
      refine ⟨wf4Inv u, Finset.mem_univ _, ?_⟩
      simp only [Prod.mk.injEq, fs_wf4Perm_wf4Inv]
      exact ⟨by rw [← hA, ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 a).1],
             by rw [← hB, ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 b).1],
             by rw [← hC, ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 c).1],
             by rw [← hD, ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 d).1]⟩
  exact ⟨thm_k3_pointwise_improper_stabilizer, hCard1152,
    fun a b c d h => let s := mapHandedQuadToCanon_spec a b c d h
      ⟨mapHandedQuadToCanon a b c d, s.1, s.2.1, s.2.2.1, s.2.2.2.1⟩,
    canon_handedQuad_trivial_stab,
    fun a b c d x y h =>
      ⟨(rotQFull_laws a b c d x).1, (rotQFull_laws a b c d x).2.1,
       (rotPFull_laws a b c d x).1, (rotPFull_laws a b c d x).2.1,
       isPerpQFull_rot_preserved a b c d x y h⟩,
    fun g a b c d x y h =>
      ⟨rotQFull_equivariant g a b c d x h, rotPFull_equivariant g a b c d x h,
       qNorthFull_equivariant g a b c d x h, isPerpQFull_equivariant g a b c d x y h⟩⟩


/-! ## Section 2: Open Problem 1 (Part 2) — Full `1,152`-Element `W(F_4)` Homogeneous Reversible CA (`Sym5`) -/

/-- `Equiv` packaging `rotQFull a b c d` on `Fin 24`. -/
def rotQFullEquiv (a b c d : Fin 24) : Fin 24 ≃ Fin 24 where
  toFun := rotQFull a b c d
  invFun := rotQFullInv a b c d
  left_inv := fun q => (rotQFull_laws a b c d q).1
  right_inv := fun q => (rotQFull_laws a b c d q).2.1

/-- `Equiv` packaging `rotPFull a b c d` on `Fin 24`. -/
def rotPFullEquiv (a b c d : Fin 24) : Fin 24 ≃ Fin 24 where
  toFun := rotPFull a b c d
  invFun := rotPFullInv a b c d
  left_inv := fun p => (rotPFull_laws a b c d p).1
  right_inv := fun p => (rotPFull_laws a b c d p).2.1

/-- `Equiv` packaging simultaneous `rotQFull` on `Q(a, b)` and `rotPFull` on `P(a, b)`. -/
def rotQPFullEquiv (a b c d : Fin 24) : Fin 24 ≃ Fin 24 :=
  (rotPFullEquiv a b c d).trans (rotQFullEquiv a b c d)

/-- Extract the unique handed `k = 4` anchor quad `(a, b, c, d)` from a `Sym5` cell hosting
    exactly `1` `ancA` at `a` and `3` `ancB` at `{b, c, d}` (distinguished by `dot4 ∈ {0, +1, -1}` with `a`). -/
def extractHandedQuad5 (cell : Fin 24 → Sym5) : Option (Fin 24 × Fin 24 × Fin 24 × Fin 24) :=
  if countSym5 .ancA cell == 1 && countSym5 .ancB cell == 3 then
    match uniquePred24 (fun i => cell i == .ancA) with
    | some a =>
      match uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0)),
            uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1)),
            uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1)) with
      | some b, some c, some d =>
        if isHandedQuad a b c d then some (a, b, c, d) else none
      | _, _, _ => none
    | none => none
  else none

/-- Active horosphere gate sector classification for full-`W(F_4)` `Sym5`: returns
    `some (a, b, c, d, r)` when the cell carries a handed `k = 4` anchor `{A@a, B@{b,c,d}}`,
    catalyst-free `Q(a, b)`, `{empty, rotR}`-only `P(a, b)`, and `r ∈ {0, 1, 4}`. -/
def gateModeFull5 (cell : Fin 24 → Sym5) : Option (Fin 24 × Fin 24 × Fin 24 × Fin 24 × Nat) :=
  match extractHandedQuad5 cell with
  | some (a, b, c, d) =>
    if allPred24 (fun i => !isInQ a b i || !isCat5 (cell i)) &&
       allPred24 (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR)) then
      let r := countPred24 (fun i => isInP a b i && (cell i == .rotR))
      if r = 0 || r = 1 || r = 4 then some (a, b, c, d, r) else none
    else none
  | none => none

/-- Full `1,152`-element `W(F_4)`-equivariant `5`-symbol local bijection `localFullWF4`. -/
def localFullWF4 (cell : Fin 24 → Sym5) : Fin 24 → Sym5 :=
  match gateModeFull5 cell with
  | some (a, b, c, d, r) =>
    if r = 0 then
      fun i => cell ((rotQ2Equiv a b).symm i)
    else if r = 4 then
      fun i => cell ((rotQFullEquiv a b c d).symm i)
    else
      match uniquePred24 (fun i => isInP a b i && (cell i == .rotR)),
            uniquePred24 (fun i => isInQ a b i && (cell i == .pulse)) with
      | some pBar, some qIn =>
        if isPerpQFull a b c d pBar qIn then
          fun i => cell ((rotQPFullEquiv a b c d).symm i)
        else
          fun i => cell ((rotQ2Equiv a b).symm i)
      | _, _ => cell
  | none => bgStep5 cell

/-- Explicit closed-form inverse `localFullWF4Inv` of `localFullWF4`. -/
def localFullWF4Inv (cell : Fin 24 → Sym5) : Fin 24 → Sym5 :=
  match gateModeFull5 cell with
  | some (a, b, c, d, r) =>
    if r = 0 then
      fun i => cell (rotQ2Equiv a b i)
    else if r = 4 then
      fun i => cell (rotQFullEquiv a b c d i)
    else
      match uniquePred24 (fun i => isInP a b i && (cell i == .rotR)),
            uniquePred24 (fun i => isInQ a b i && (cell i == .pulse)) with
      | some pBar, some qIn =>
        if isPerpQFull a b c d pBar qIn then
          fun i => cell (rotQPFullEquiv a b c d i)
        else
          fun i => cell (rotQ2Equiv a b i)
      | _, _ => cell
  | none => bgStep5 cell

private theorem fs_rotQFull_invariants (a b c d : Fin 24) :
    (∀ i, isInQ a b (rotQFull a b c d i) = isInQ a b i) ∧
    (∀ i, isInQ a b (rotQFullInv a b c d i) = isInQ a b i) ∧
    (∀ i, isInP a b (rotQFull a b c d i) = isInP a b i) ∧
    (∀ i, isInP a b (rotQFullInv a b c d i) = isInP a b i) ∧
    (∀ i, isInQ a b i = false → isInP a b i = false → rotQFull a b c d i = i) ∧
    (∀ i, isInQ a b i = false → isInP a b i = false → rotQFullInv a b c d i = i) := by
  obtain ⟨hQ, hQI, hP, hPI, hO, hOI⟩ := fs_rotQ_invariants a b
  unfold rotQFull rotQFullInv
  cases oriPos a b c d
  · simp only [Bool.false_eq_true, ↓reduceIte]; exact ⟨hQI, hQ, hPI, hP, hOI, hO⟩
  · simp only [↓reduceIte]; exact ⟨hQ, hQI, hP, hPI, hO, hOI⟩

private theorem fs_rotQPFull_invariants (a b c d : Fin 24) :
    (∀ i, isInQ a b (rotQPFullEquiv a b c d i) = isInQ a b i) ∧
    (∀ i, isInQ a b ((rotQPFullEquiv a b c d).symm i) = isInQ a b i) ∧
    (∀ i, isInP a b (rotQPFullEquiv a b c d i) = isInP a b i) ∧
    (∀ i, isInP a b ((rotQPFullEquiv a b c d).symm i) = isInP a b i) ∧
    (∀ i, isInQ a b i = false → isInP a b i = false → rotQPFullEquiv a b c d i = i) ∧
    (∀ i, isInQ a b i = false → isInP a b i = false → (rotQPFullEquiv a b c d).symm i = i) := by
  obtain ⟨hQ, hQI, hP, hPI, hQO, hQIO⟩ := fs_rotQFull_invariants a b c d
  have hPQ : ∀ i, isInQ a b (rotPFull a b c d i) = isInQ a b i := fun i => by
    unfold rotPFull; cases oriPos a b c d <;> simp only [Bool.false_eq_true, ↓reduceIte] <;>
      [exact fs_rotPInv_Q_inv a b i; exact fs_rotP_Q_inv a b i]
  have hPIQ : ∀ i, isInQ a b (rotPFullInv a b c d i) = isInQ a b i := fun i => by
    unfold rotPFullInv; cases oriPos a b c d <;> simp only [Bool.false_eq_true, ↓reduceIte] <;>
      [exact fs_rotP_Q_inv a b i; exact fs_rotPInv_Q_inv a b i]
  have hPP : ∀ i, isInP a b (rotPFull a b c d i) = isInP a b i := fun i => by
    unfold rotPFull; cases oriPos a b c d <;> simp only [Bool.false_eq_true, ↓reduceIte] <;>
      [exact fs_isInP_rotPInv a b i; exact fs_isInP_rotP a b i]
  have hPIP : ∀ i, isInP a b (rotPFullInv a b c d i) = isInP a b i := fun i => by
    unfold rotPFullInv; cases oriPos a b c d <;> simp only [Bool.false_eq_true, ↓reduceIte] <;>
      [exact fs_isInP_rotP a b i; exact fs_isInP_rotPInv a b i]
  have hPO : ∀ i, isInP a b i = false → rotPFull a b c d i = i := fun i hpf => by
    unfold rotPFull; cases oriPos a b c d <;> simp only [Bool.false_eq_true, ↓reduceIte]
    · unfold rotPInv; rw [fs_rotP_outside a b i hpf, fs_rotP_outside a b i hpf, fs_rotP_outside a b i hpf]
    · exact fs_rotP_outside a b i hpf
  have hPIO : ∀ i, isInP a b i = false → rotPFullInv a b c d i = i := fun i hpf => by
    unfold rotPFullInv; cases oriPos a b c d <;> simp only [Bool.false_eq_true, ↓reduceIte]
    · exact fs_rotP_outside a b i hpf
    · unfold rotPInv; rw [fs_rotP_outside a b i hpf, fs_rotP_outside a b i hpf, fs_rotP_outside a b i hpf]
  refine ⟨fun i => by change isInQ a b (rotQFull a b c d (rotPFull a b c d i)) = _; rw [hQ, hPQ],
    fun i => by change isInQ a b (rotPFullInv a b c d (rotQFullInv a b c d i)) = _; rw [hPIQ, hQI],
    fun i => by change isInP a b (rotQFull a b c d (rotPFull a b c d i)) = _; rw [hP, hPP],
    fun i => by change isInP a b (rotPFullInv a b c d (rotQFullInv a b c d i)) = _; rw [hPIP, hPI],
    fun i hqf hpf => by change rotQFull a b c d (rotPFull a b c d i) = i; rw [hPO i hpf, hQO i hqf hpf],
    fun i hqf hpf => by change rotPFullInv a b c d (rotQFullInv a b c d i) = i; rw [hQIO i hqf hpf, hPIO i hpf]⟩

private theorem fs_rotQ2_invariants (a b : Fin 24) :
    (∀ i, isInQ a b (rotQ2Equiv a b i) = isInQ a b i) ∧
    (∀ i, isInP a b (rotQ2Equiv a b i) = isInP a b i) ∧
    (∀ i, isInQ a b i = false → isInP a b i = false → rotQ2Equiv a b i = i) := by
  obtain ⟨hQ, _, hP, _, hO, _⟩ := fs_rotQ_invariants a b
  exact ⟨fun i => by change isInQ a b (rotQ a b (rotQ a b i)) = _; rw [hQ, hQ],
         fun i => by change isInP a b (rotQ a b (rotQ a b i)) = _; rw [hP, hP],
         fun i hqf hpf => by change rotQ a b (rotQ a b i) = i; rw [hO i hqf hpf, hO i hqf hpf]⟩

private theorem fs_bgStep5_invol (cell : Fin 24 → Sym5) : bgStep5 (bgStep5 cell) = cell := by
  funext s
  have hOpp := (thm_24_facets_geometry.2.1 s).1
  unfold bgStep5
  cases h1 : isCat5 (cell s) <;> cases h2 : isCat5 (cell (oppSlot s)) <;> simp [h1, h2, hOpp]

private theorem fs_bgStep5_preserves_cat (cell : Fin 24 → Sym5) (s : Fin 24) :
    isCat5 (bgStep5 cell s) = isCat5 (cell s) ∧
    (bgStep5 cell s == .ancA) = (cell s == .ancA) ∧
    (bgStep5 cell s == .ancB) = (cell s == .ancB) ∧
    (bgStep5 cell s == .rotR) = (cell s == .rotR) := by
  unfold bgStep5; cases cs : cell s <;> cases co : cell (oppSlot s) <;> decide

private theorem fs_bgStep5_equivariant (g : WF4Elem) (cell : Fin 24 → Sym5) :
    actSym5 g (bgStep5 cell) = bgStep5 (actSym5 g cell) := by
  funext i; simp only [actSym5, bgStep5, fs_wf4PermInv_opp]

private theorem fs_bgStep5_countSym5 (s : Sym5) (cell : Fin 24 → Sym5) :
    countSym5 s (bgStep5 cell) = countSym5 s cell := by
  let π : Fin 24 → Fin 24 := fun i =>
    if isCat5 (cell i) || isCat5 (cell (oppSlot i)) then i else oppSlot i
  have hInvol : ∀ i : Fin 24, π (π i) = i := fun i => by
    have hOpp := (thm_24_facets_geometry.2.1 i).1
    dsimp only [π]; cases h1 : isCat5 (cell i) <;> cases h2 : isCat5 (cell (oppSlot i)) <;> simp [h1, h2, hOpp]
  let e : Fin 24 ≃ Fin 24 := ⟨π, π, hInvol, hInvol⟩
  have hEq : bgStep5 cell = fun i => cell (e i) := by
    funext i
    change (if isCat5 (cell i) || isCat5 (cell (oppSlot i)) then cell i else cell (oppSlot i)) =
      cell (if isCat5 (cell i) || isCat5 (cell (oppSlot i)) then i else oppSlot i)
    split_ifs <;> rfl
  unfold countSym5; rw [hEq]
  exact fs_countPred24_comp_equiv e (fun i => cell i == s)

private theorem fs_isInP_opp (a b p : Fin 24) : isInP a b (oppSlot p) = isInP a b p := by
  have hOpp : ∀ x y : Fin 24, dot4 (d4RootOf (oppSlot x)) (d4RootOf y) = -dot4 (d4RootOf x) (d4RootOf y) := by decide
  unfold isInP; rw [hOpp p a, hOpp p b]
  have hZ : ∀ z : Int, (-z == 0) = (z == 0) := fun z => by cases h : (z == 0) <;> simp_all
  rw [hZ, hZ]

private theorem fs_bgStep5_preserves_gateModeFull5 (cell : Fin 24 → Sym5) :
    gateModeFull5 (bgStep5 cell) = gateModeFull5 cell := by
  have hExt : extractHandedQuad5 (bgStep5 cell) = extractHandedQuad5 cell := by
    unfold extractHandedQuad5 countSym5
    rw [fs_countPred24_congr _ _ (fun i => (fs_bgStep5_preserves_cat cell i).2.1),
        fs_countPred24_congr _ _ (fun i => (fs_bgStep5_preserves_cat cell i).2.2.1),
        fs_uniquePred24_congr _ _ (fun i => (fs_bgStep5_preserves_cat cell i).2.1)]
    split_ifs
    · cases uniquePred24 (fun i => cell i == .ancA) with
      | none => rfl
      | some a =>
        dsimp only
        rw [fs_uniquePred24_congr
              (fun i => bgStep5 cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0))
              (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0))
              (fun i => by rw [(fs_bgStep5_preserves_cat cell i).2.2.1]),
            fs_uniquePred24_congr
              (fun i => bgStep5 cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1))
              (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1))
              (fun i => by rw [(fs_bgStep5_preserves_cat cell i).2.2.1]),
            fs_uniquePred24_congr
              (fun i => bgStep5 cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1))
              (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1))
              (fun i => by rw [(fs_bgStep5_preserves_cat cell i).2.2.1])]
    · rfl
  unfold gateModeFull5; rw [hExt]
  cases extractHandedQuad5 cell with
  | none => rfl
  | some q =>
    rcases q with ⟨a, b, c, d⟩; dsimp only
    have hQ : allPred24 (fun i => !isInQ a b i || !isCat5 (bgStep5 cell i)) =
        allPred24 (fun i => !isInQ a b i || !isCat5 (cell i)) :=
      fs_allPred24_congr _ _ fun i => by rw [(fs_bgStep5_preserves_cat cell i).1]
    have hR : countPred24 (fun i => isInP a b i && (bgStep5 cell i == .rotR)) =
        countPred24 (fun i => isInP a b i && (cell i == .rotR)) :=
      fs_countPred24_congr _ _ fun i => by rw [(fs_bgStep5_preserves_cat cell i).2.2.2]
    have hP : allPred24 (fun i => !isInP a b i || (bgStep5 cell i == .empty || bgStep5 cell i == .rotR)) =
        allPred24 (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR)) := by
      have hImp : ∀ f : Fin 24 → Sym5,
          allPred24 (fun i => !isInP a b i || (f i == .empty || f i == .rotR)) = true →
          allPred24 (fun i => !isInP a b i || (bgStep5 f i == .empty || bgStep5 f i == .rotR)) = true := by
        intro f hf; rw [fs_allPred24_eq_true_iff] at hf ⊢; intro i
        by_cases hip : isInP a b i = true
        · have h1 := hf i; simp [hip] at h1
          have hip' : isInP a b (oppSlot i) = true := by rw [fs_isInP_opp]; exact hip
          have h2 := hf (oppSlot i); simp [hip'] at h2
          unfold bgStep5; split_ifs <;> simp [hip, h1, h2]
        · simp [Bool.eq_false_iff.mpr hip]
      cases h1 : allPred24 (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR)) with
      | true => exact hImp cell h1
      | false =>
        cases h2 : allPred24 (fun i => !isInP a b i || (bgStep5 cell i == .empty || bgStep5 cell i == .rotR)) with
        | false => rfl
        | true => have h3 := hImp (bgStep5 cell) h2; rw [fs_bgStep5_invol] at h3; rw [h3] at h1; cases h1
    rw [hQ, hP, hR]

private theorem extractHandedQuad5_equivariant (g : WF4Elem) (cell : Fin 24 → Sym5) :
    extractHandedQuad5 (actSym5 g cell) =
      (extractHandedQuad5 cell).map (fun t => (wf4Perm g t.1, wf4Perm g t.2.1, wf4Perm g t.2.2.1, wf4Perm g t.2.2.2)) := by
  have hDotSymm : ∀ x y : Fin 24,
      dot4 (d4RootOf x) (d4RootOf (wf4Perm g y)) = dot4 (d4RootOf ((wf4Equiv g).symm x)) (d4RootOf y) := by
    intro x y
    have h := (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1 (wf4PermInv g x) y
    rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).2] at h; exact h
  unfold extractHandedQuad5 countSym5 actSym5
  have hCA : countPred24 (fun i => cell ((wf4Equiv g).symm i) == .ancA) = countPred24 (fun i => cell i == .ancA) :=
    fs_countPred24_comp_equiv (wf4Equiv g).symm (fun i => cell i == .ancA)
  have hCB : countPred24 (fun i => cell ((wf4Equiv g).symm i) == .ancB) = countPred24 (fun i => cell i == .ancB) :=
    fs_countPred24_comp_equiv (wf4Equiv g).symm (fun i => cell i == .ancB)
  change (if countPred24 (fun i => cell ((wf4Equiv g).symm i) == .ancA) == 1 &&
             countPred24 (fun i => cell ((wf4Equiv g).symm i) == .ancB) == 3 then _ else none) = _
  rw [hCA, hCB]
  split_ifs
  · have hA := fs_uniquePred24_comp_equiv (wf4Equiv g) (fun i => cell i == .ancA)
    change (match uniquePred24 (fun i => cell ((wf4Equiv g).symm i) == .ancA) with
            | some a => _ | none => none) = _
    rw [hA]
    cases uniquePred24 (fun i => cell i == .ancA) with
    | none => rfl
    | some a =>
      simp only [Option.map_some]
      have hB : uniquePred24 (fun i => cell ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf i) (d4RootOf (wf4Perm g a)) == 0)) =
          (uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0))).map (wf4Perm g) := by
        rw [fs_uniquePred24_congr _ (fun i => cell ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf ((wf4Equiv g).symm i)) (d4RootOf a) == 0))
              (fun i => by rw [hDotSymm])]
        exact fs_uniquePred24_comp_equiv (wf4Equiv g) (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0))
      have hC : uniquePred24 (fun i => cell ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf i) (d4RootOf (wf4Perm g a)) == 1)) =
          (uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1))).map (wf4Perm g) := by
        rw [fs_uniquePred24_congr _ (fun i => cell ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf ((wf4Equiv g).symm i)) (d4RootOf a) == 1))
              (fun i => by rw [hDotSymm])]
        exact fs_uniquePred24_comp_equiv (wf4Equiv g) (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1))
      have hD : uniquePred24 (fun i => cell ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf i) (d4RootOf (wf4Perm g a)) == -1)) =
          (uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1))).map (wf4Perm g) := by
        rw [fs_uniquePred24_congr _ (fun i => cell ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf ((wf4Equiv g).symm i)) (d4RootOf a) == -1))
              (fun i => by rw [hDotSymm])]
        exact fs_uniquePred24_comp_equiv (wf4Equiv g) (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1))
      change (match uniquePred24 (fun i => cell ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf i) (d4RootOf (wf4Perm g a)) == 0)),
                    uniquePred24 (fun i => cell ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf i) (d4RootOf (wf4Perm g a)) == 1)),
                    uniquePred24 (fun i => cell ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf i) (d4RootOf (wf4Perm g a)) == -1)) with
              | some b, some c, some d => _ | _, _, _ => none) = _
      rw [hB, hC, hD]
      cases uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0)) with
      | none => rfl
      | some b =>
        cases uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1)) with
        | none => rfl
        | some c =>
          cases uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1)) with
          | none => rfl
          | some d =>
            simp only [Option.map_some, show (wf4Equiv g) a = wf4Perm g a from rfl, isHandedQuad_wf4]
            split_ifs <;> rfl
  · rfl

private theorem gateModeFull5_equivariant (g : WF4Elem) (cell : Fin 24 → Sym5) :
    gateModeFull5 (actSym5 g cell) =
      (gateModeFull5 cell).map (fun t => (wf4Perm g t.1, wf4Perm g t.2.1, wf4Perm g t.2.2.1, wf4Perm g t.2.2.2.1, t.2.2.2.2)) := by
  unfold gateModeFull5
  rw [extractHandedQuad5_equivariant g cell]
  cases extractHandedQuad5 cell with
  | none => rfl
  | some q =>
    rcases q with ⟨a, b, c, d⟩
    simp only [Option.map_some]
    have hQ : allPred24 (fun i => !isInQ (wf4Perm g a) (wf4Perm g b) i || !isCat5 (actSym5 g cell i)) =
        allPred24 (fun i => !isInQ a b i || !isCat5 (cell i)) := by
      rw [fs_allPred24_congr _ (fun i => !isInQ a b ((wf4Equiv g).symm i) || !isCat5 (cell ((wf4Equiv g).symm i)))
            (fun i => by rw [fs_isInQ_wf4_symm]; rfl)]
      exact fs_allPred24_comp_equiv (wf4Equiv g).symm (fun i => !isInQ a b i || !isCat5 (cell i))
    have hP : allPred24 (fun i => !isInP (wf4Perm g a) (wf4Perm g b) i ||
          (actSym5 g cell i == .empty || actSym5 g cell i == .rotR)) =
        allPred24 (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR)) := by
      rw [fs_allPred24_congr _ (fun i => !isInP a b ((wf4Equiv g).symm i) ||
            (cell ((wf4Equiv g).symm i) == .empty || cell ((wf4Equiv g).symm i) == .rotR))
            (fun i => by rw [fs_isInP_wf4_symm]; rfl)]
      exact fs_allPred24_comp_equiv (wf4Equiv g).symm (fun i => !isInP a b i || (cell i == .empty || cell i == .rotR))
    have hR : countPred24 (fun i => isInP (wf4Perm g a) (wf4Perm g b) i && (actSym5 g cell i == .rotR)) =
        countPred24 (fun i => isInP a b i && (cell i == .rotR)) := by
      rw [fs_countPred24_congr _ (fun i => isInP a b ((wf4Equiv g).symm i) && (cell ((wf4Equiv g).symm i) == .rotR))
            (fun i => by rw [fs_isInP_wf4_symm]; rfl)]
      exact fs_countPred24_comp_equiv (wf4Equiv g).symm (fun i => isInP a b i && (cell i == .rotR))
    rw [hQ, hP, hR]; split_ifs <;> rfl

private theorem handedQuad_outside_QP (a b c d : Fin 24) (h : isHandedQuad a b c d = true) :
    isInQ a b a = false ∧ isInP a b a = false ∧
    isInQ a b b = false ∧ isInP a b b = false ∧
    isInQ a b c = false ∧ isInP a b c = false ∧
    isInQ a b d = false ∧ isInP a b d = false := by
  have hC : isInQ canonA canonB canonA = false ∧ isInP canonA canonB canonA = false ∧
            isInQ canonA canonB canonB = false ∧ isInP canonA canonB canonB = false ∧
            isInQ canonA canonB canonC4 = false ∧ isInP canonA canonB canonC4 = false ∧
            isInQ canonA canonB canonD4 = false ∧ isInP canonA canonB canonD4 = false := by decide
  set g := mapHandedQuadToCanon a b c d
  obtain ⟨hA, hB, hC', hD, _⟩ := mapHandedQuadToCanon_spec a b c d h
  rw [← fs_isInQ_wf4 g, ← fs_isInP_wf4 g, ← fs_isInQ_wf4 g a b b, ← fs_isInP_wf4 g a b b,
      ← fs_isInQ_wf4 g a b c, ← fs_isInP_wf4 g a b c, ← fs_isInQ_wf4 g a b d, ← fs_isInP_wf4 g a b d,
      hA, hB, hC', hD]
  exact hC

private theorem gateModeFull5_isHanded (cell : Fin 24 → Sym5) (a b c d : Fin 24) (r : Nat)
    (hMode : gateModeFull5 cell = some (a, b, c, d, r)) : isHandedQuad a b c d = true := by
  unfold gateModeFull5 extractHandedQuad5 at hMode
  split_ifs at hMode
  cases hA : uniquePred24 (fun i => cell i == .ancA) with
  | none => simp [hA] at hMode
  | some a0 =>
    rw [hA] at hMode; dsimp only at hMode
    cases hB : uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 0)) with
    | none => simp [hB] at hMode
    | some b0 =>
      rw [hB] at hMode
      cases hC : uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 1)) with
      | none => simp [hC] at hMode
      | some c0 =>
        rw [hC] at hMode
        cases hD : uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == -1)) with
        | none => simp [hD] at hMode
        | some d0 =>
          rw [hD] at hMode
          dsimp only at hMode
          split_ifs at hMode with hHQ
          dsimp only at hMode
          split_ifs at hMode with hCond hR
          simp only [Option.some.injEq, Prod.mk.injEq] at hMode
          obtain ⟨rfl, rfl, rfl, rfl, rfl⟩ := hMode
          exact hHQ

private theorem gateModeFull5_preserved_by_QP_equiv (cell : Fin 24 → Sym5) (a b c d : Fin 24) (r : Nat)
    (hMode : gateModeFull5 cell = some (a, b, c, d, r))
    (e : Fin 24 ≃ Fin 24)
    (heQ : ∀ i : Fin 24, isInQ a b (e i) = isInQ a b i)
    (heP : ∀ i : Fin 24, isInP a b (e i) = isInP a b i)
    (heOut : ∀ i : Fin 24, isInQ a b i = false → isInP a b i = false → e i = i) :
    gateModeFull5 (fun i => cell (e i)) = some (a, b, c, d, r) := by
  have hMode' := hMode
  unfold gateModeFull5 extractHandedQuad5 at hMode'
  split_ifs at hMode' with hCnts
  cases hA : uniquePred24 (fun i => cell i == .ancA) with
  | none => simp [hA] at hMode'
  | some a0 =>
    rw [hA] at hMode'; dsimp only at hMode'
    cases hB : uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 0)) with
    | none => simp [hB] at hMode'
    | some b0 =>
      rw [hB] at hMode'
      cases hC : uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 1)) with
      | none => simp [hC] at hMode'
      | some c0 =>
        rw [hC] at hMode'
        cases hD : uniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == -1)) with
        | none => simp [hD] at hMode'
        | some d0 =>
          rw [hD] at hMode'
          dsimp only at hMode'
          split_ifs at hMode' with hHQ
          dsimp only at hMode'
          split_ifs at hMode' with hCond hR
          simp only [Option.some.injEq, Prod.mk.injEq] at hMode'
          obtain ⟨rfl, rfl, rfl, rfl, rfl⟩ := hMode'
          simp only [Bool.and_eq_true] at hCond
          obtain ⟨hQNoCat, hPOnly⟩ := hCond
          have hOut := handedQuad_outside_QP a0 b0 c0 d0 hHQ
          have hFix : ∀ x, isInQ a0 b0 x = false → isInP a0 b0 x = false → e.symm x = x := fun x hq hp => by
            simpa [heOut x hq hp] using e.symm_apply_apply x
          have hea := hFix a0 hOut.1 hOut.2.1
          have heb := hFix b0 hOut.2.2.1 hOut.2.2.2.1
          have hec := hFix c0 hOut.2.2.2.2.1 hOut.2.2.2.2.2.1
          have hed := hFix d0 hOut.2.2.2.2.2.2.1 hOut.2.2.2.2.2.2.2
          have hCA' : countSym5 .ancA (fun i => cell (e i)) = countSym5 .ancA cell :=
            fs_countPred24_comp_equiv e (fun i => cell i == .ancA)
          have hCB' : countSym5 .ancB (fun i => cell (e i)) = countSym5 .ancB cell :=
            fs_countPred24_comp_equiv e (fun i => cell i == .ancB)
          have hA' : uniquePred24 (fun i => cell (e i) == .ancA) = some a0 := by
            simpa [hA, hea] using fs_uniquePred24_comp_equiv_fwd e (fun i => cell i == .ancA)
          have hNoB_QP : ∀ i, (isInQ a0 b0 i = true ∨ isInP a0 b0 i = true) → (cell (e i) == .ancB) = false := by
            intro i hOr
            rcases hOr with hq | hp
            · have hq' : isInQ a0 b0 (e i) = true := (heQ i).trans hq
              have hnc := (fs_allPred24_eq_true_iff _).mp hQNoCat (e i)
              simp only [hq', Bool.not_true, Bool.false_or] at hnc
              cases hce : cell (e i) <;> simp [hce, isCat5] at hnc ⊢
            · have hp' : isInP a0 b0 (e i) = true := (heP i).trans hp
              have hpo := (fs_allPred24_eq_true_iff _).mp hPOnly (e i)
              simp only [hp', Bool.not_true, Bool.false_or] at hpo
              cases hce : cell (e i) <;> simp [hce] at hpo ⊢
          have hDotEq : ∀ (k : Int) (i : Fin 24),
              (cell (e i) == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == k)) =
              (cell (e i) == .ancB && (dot4 (d4RootOf (e i)) (d4RootOf a0) == k)) := by
            intro k i
            by_cases hq : isInQ a0 b0 i = true
            · rw [hNoB_QP i (Or.inl hq)]; rfl
            · by_cases hp : isInP a0 b0 i = true
              · rw [hNoB_QP i (Or.inr hp)]; rfl
              · rw [heOut i (Bool.eq_false_iff.mpr hq) (Bool.eq_false_iff.mpr hp)]
          have hB' : uniquePred24 (fun i => cell (e i) == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 0)) = some b0 := by
            rw [fs_uniquePred24_congr _ _ (hDotEq 0)]
            simpa [hB, heb] using fs_uniquePred24_comp_equiv_fwd e (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 0))
          have hC' : uniquePred24 (fun i => cell (e i) == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 1)) = some c0 := by
            rw [fs_uniquePred24_congr _ _ (hDotEq 1)]
            simpa [hC, hec] using fs_uniquePred24_comp_equiv_fwd e (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 1))
          have hD' : uniquePred24 (fun i => cell (e i) == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == -1)) = some d0 := by
            rw [fs_uniquePred24_congr _ _ (hDotEq (-1))]
            simpa [hD, hed] using fs_uniquePred24_comp_equiv_fwd e (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == -1))
          have hQ' : allPred24 (fun i => !isInQ a0 b0 i || !isCat5 (cell (e i))) = true := by
            rw [fs_allPred24_congr _ (fun i => !isInQ a0 b0 (e i) || !isCat5 (cell (e i))) (fun i => by rw [heQ]),
                fs_allPred24_comp_equiv e (fun i => !isInQ a0 b0 i || !isCat5 (cell i))]; exact hQNoCat
          have hP' : allPred24 (fun i => !isInP a0 b0 i || (cell (e i) == .empty || cell (e i) == .rotR)) = true := by
            rw [fs_allPred24_congr _ (fun i => !isInP a0 b0 (e i) || (cell (e i) == .empty || cell (e i) == .rotR)) (fun i => by rw [heP]),
                fs_allPred24_comp_equiv e (fun i => !isInP a0 b0 i || (cell i == .empty || cell i == .rotR))]; exact hPOnly
          have hR' : countPred24 (fun i => isInP a0 b0 i && (cell (e i) == .rotR)) =
              countPred24 (fun i => isInP a0 b0 i && (cell i == .rotR)) := by
            rw [fs_countPred24_congr _ (fun i => isInP a0 b0 (e i) && (cell (e i) == .rotR)) (fun i => by rw [heP])]
            exact fs_countPred24_comp_equiv e (fun i => isInP a0 b0 i && (cell i == .rotR))
          unfold gateModeFull5 extractHandedQuad5
          rw [hCA', hCB', hCnts]; simp only [↓reduceIte, hA', hB', hC', hD', hHQ, hQ', hP', hR', Bool.and_self, hR]

private theorem full5_morita_helpers (a b c d pBar qIn : Fin 24)
    (hpInP : isInP a b pBar = true) (hqInQ : isInQ a b qIn = true) (h : isHandedQuad a b c d = true) :
    rotQPFullEquiv a b c d pBar = rotPFull a b c d pBar ∧
    rotQPFullEquiv a b c d qIn = rotQFull a b c d qIn ∧
    (rotQPFullEquiv a b c d).symm pBar = rotPFullInv a b c d pBar ∧
    (rotQPFullEquiv a b c d).symm qIn = rotQFullInv a b c d qIn ∧
    rotQ2Equiv a b pBar = pBar := by
  have hab : isOrthPair a b = true := by simp only [isHandedQuad, Bool.and_eq_true] at h; exact h.1.1.1.1.1
  have hDisj := fs_orth_QP_disjoint a b hab
  have hNotQ : ∀ p, isInP a b p = true → isInQ a b p = false := fun p hp => by
    cases hq : isInQ a b p with | false => rfl | true => exact absurd ⟨hq, hp⟩ (hDisj p).2.2
  have hNotP : ∀ q, isInQ a b q = true → isInP a b q = false := fun q hq => by
    cases hp : isInP a b q with | false => rfl | true => exact absurd ⟨hq, hp⟩ (hDisj q).2.2
  have hPP : isInP a b (rotPFull a b c d pBar) = true := by
    unfold rotPFull; cases oriPos a b c d <;> simp only [Bool.false_eq_true, ↓reduceIte]
    · rw [fs_isInP_rotPInv]; exact hpInP
    · rw [fs_isInP_rotP]; exact hpInP
  have hQQI : isInQ a b (rotQFullInv a b c d qIn) = true := by
    unfold rotQFullInv; cases oriPos a b c d <;> simp only [Bool.false_eq_true, ↓reduceIte]
    · rw [fs_isInQ_rotQ]; exact hqInQ
    · rw [fs_isInQ_rotQInv]; exact hqInQ
  have hQOut : ∀ x, isInQ a b x = false → rotQFull a b c d x = x := fun x hqf => by
    unfold rotQFull; cases oriPos a b c d <;> simp only [Bool.false_eq_true, ↓reduceIte]
    · unfold rotQInv; rw [fs_rotQ_outside a b x hqf, fs_rotQ_outside a b x hqf, fs_rotQ_outside a b x hqf]
    · exact fs_rotQ_outside a b x hqf
  have hQIOut : ∀ x, isInQ a b x = false → rotQFullInv a b c d x = x := fun x hqf => by
    unfold rotQFullInv; cases oriPos a b c d <;> simp only [Bool.false_eq_true, ↓reduceIte]
    · exact fs_rotQ_outside a b x hqf
    · unfold rotQInv; rw [fs_rotQ_outside a b x hqf, fs_rotQ_outside a b x hqf, fs_rotQ_outside a b x hqf]
  have hPOut : ∀ x, isInP a b x = false → rotPFull a b c d x = x := fun x hpf => by
    unfold rotPFull; cases oriPos a b c d <;> simp only [Bool.false_eq_true, ↓reduceIte]
    · unfold rotPInv; rw [fs_rotP_outside a b x hpf, fs_rotP_outside a b x hpf, fs_rotP_outside a b x hpf]
    · exact fs_rotP_outside a b x hpf
  have hPIOut : ∀ x, isInP a b x = false → rotPFullInv a b c d x = x := fun x hpf => by
    unfold rotPFullInv; cases oriPos a b c d <;> simp only [Bool.false_eq_true, ↓reduceIte]
    · exact fs_rotP_outside a b x hpf
    · unfold rotPInv; rw [fs_rotP_outside a b x hpf, fs_rotP_outside a b x hpf, fs_rotP_outside a b x hpf]
  refine ⟨by change rotQFull a b c d (rotPFull a b c d pBar) = _; exact hQOut _ (hNotQ _ hPP),
          by change rotQFull a b c d (rotPFull a b c d qIn) = _; rw [hPOut _ (hNotP _ hqInQ)],
          by change rotPFullInv a b c d (rotQFullInv a b c d pBar) = _; rw [hQIOut _ (hNotQ _ hpInP)],
          by change rotPFullInv a b c d (rotQFullInv a b c d qIn) = _; exact hPIOut _ (hNotP _ hQQI),
          by change rotQ a b (rotQ a b pBar) = pBar
             rw [fs_rotQ_outside a b pBar (hNotQ _ hpInP), fs_rotQ_outside a b pBar (hNotQ _ hpInP)]⟩

private theorem full5_inv_left (cell : Fin 24 → Sym5) : localFullWF4Inv (localFullWF4 cell) = cell := by
  cases hMode : gateModeFull5 cell with
  | none =>
    simp only [localFullWF4, localFullWF4Inv, hMode, fs_bgStep5_preserves_gateModeFull5, fs_bgStep5_invol]
  | some q =>
    rcases q with ⟨a, b, c, d, r⟩
    have hHQ := gateModeFull5_isHanded cell a b c d r hMode
    by_cases hr0 : r = 0
    · subst hr0
      obtain ⟨hQ, hP, hOut⟩ := fs_rotQ2_invariants a b
      have hM' := gateModeFull5_preserved_by_QP_equiv cell a b c d 0 hMode (rotQ2Equiv a b).symm hQ hP hOut
      simp only [localFullWF4, localFullWF4Inv, hMode, hM', ↓reduceIte]
      funext i; exact congrArg cell (rotQ_pow4 a b i)
    · by_cases hr4 : r = 4
      · subst hr4
        obtain ⟨_, hQI, _, hPI, _, hO⟩ := fs_rotQFull_invariants a b c d
        have hM' := gateModeFull5_preserved_by_QP_equiv cell a b c d 4 hMode (rotQFullEquiv a b c d).symm hQI hPI hO
        simp only [localFullWF4, localFullWF4Inv, hMode, hM', hr0, ↓reduceIte]
        funext i; exact congrArg cell ((rotQFullEquiv a b c d).symm_apply_apply i)
      · cases hpBar : uniquePred24 (fun i => isInP a b i && (cell i == .rotR)) with
        | none => simp only [localFullWF4, localFullWF4Inv, hMode, hr0, hr4, hpBar, ↓reduceIte]
        | some pBar =>
          cases hqIn : uniquePred24 (fun i => isInQ a b i && (cell i == .pulse)) with
          | none => simp only [localFullWF4, localFullWF4Inv, hMode, hr0, hr4, hpBar, hqIn, ↓reduceIte]
          | some qIn =>
            have hpInP : isInP a b pBar = true := ((Bool.and_eq_true _ _).mp ((fs_uniquePred24_eq_some_iff _ pBar).mp hpBar).1).1
            have hqInQ : isInQ a b qIn = true := ((Bool.and_eq_true _ _).mp ((fs_uniquePred24_eq_some_iff _ qIn).mp hqIn).1).1
            have hMH := full5_morita_helpers a b c d pBar qIn hpInP hqInQ hHQ
            by_cases hPerp : isPerpQFull a b c d pBar qIn = true
            · obtain ⟨_, hQI, _, hPI, _, hO⟩ := fs_rotQPFull_invariants a b c d
              have hM' := gateModeFull5_preserved_by_QP_equiv cell a b c d r hMode (rotQPFullEquiv a b c d).symm hQI hPI hO
              have hP' : uniquePred24 (fun i => isInP a b i && (cell ((rotQPFullEquiv a b c d).symm i) == .rotR)) =
                  some (rotQPFullEquiv a b c d pBar) := by
                rw [fs_uniquePred24_congr _ (fun i => isInP a b ((rotQPFullEquiv a b c d).symm i) &&
                    (cell ((rotQPFullEquiv a b c d).symm i) == .rotR)) (fun i => by rw [hPI]),
                    fs_uniquePred24_comp_equiv (rotQPFullEquiv a b c d) (fun i => isInP a b i && (cell i == .rotR)), hpBar]; rfl
              have hQ' : uniquePred24 (fun i => isInQ a b i && (cell ((rotQPFullEquiv a b c d).symm i) == .pulse)) =
                  some (rotQPFullEquiv a b c d qIn) := by
                rw [fs_uniquePred24_congr _ (fun i => isInQ a b ((rotQPFullEquiv a b c d).symm i) &&
                    (cell ((rotQPFullEquiv a b c d).symm i) == .pulse)) (fun i => by rw [hQI]),
                    fs_uniquePred24_comp_equiv (rotQPFullEquiv a b c d) (fun i => isInQ a b i && (cell i == .pulse)), hqIn]; rfl
              have hPerp' : isPerpQFull a b c d (rotQPFullEquiv a b c d pBar) (rotQPFullEquiv a b c d qIn) = true := by
                rw [hMH.1, hMH.2.1, isPerpQFull_rot_preserved a b c d pBar qIn hHQ]; exact hPerp
              simp only [localFullWF4, localFullWF4Inv, hMode, hM', hr0, hr4, hpBar, hqIn, hPerp, hP', hQ', hPerp', ↓reduceIte]
              funext i; exact congrArg cell ((rotQPFullEquiv a b c d).symm_apply_apply i)
            · have hPerpF : isPerpQFull a b c d pBar qIn = false := Bool.eq_false_iff.mpr hPerp
              obtain ⟨hQ, hP, hO⟩ := fs_rotQ2_invariants a b
              have hM' := gateModeFull5_preserved_by_QP_equiv cell a b c d r hMode (rotQ2Equiv a b).symm hQ hP hO
              have hP' : uniquePred24 (fun i => isInP a b i && (cell ((rotQ2Equiv a b).symm i) == .rotR)) =
                  some (rotQ2Equiv a b pBar) := by
                rw [fs_uniquePred24_congr _ (fun i => isInP a b ((rotQ2Equiv a b).symm i) &&
                    (cell ((rotQ2Equiv a b).symm i) == .rotR))
                      (fun i => by rw [show isInP a b ((rotQ2Equiv a b).symm i) = isInP a b i from hP i]),
                    fs_uniquePred24_comp_equiv (rotQ2Equiv a b) (fun i => isInP a b i && (cell i == .rotR)), hpBar]; rfl
              have hQ' : uniquePred24 (fun i => isInQ a b i && (cell ((rotQ2Equiv a b).symm i) == .pulse)) =
                  some (rotQ2Equiv a b qIn) := by
                rw [fs_uniquePred24_congr _ (fun i => isInQ a b ((rotQ2Equiv a b).symm i) &&
                    (cell ((rotQ2Equiv a b).symm i) == .pulse))
                      (fun i => by rw [show isInQ a b ((rotQ2Equiv a b).symm i) = isInQ a b i from hQ i]),
                    fs_uniquePred24_comp_equiv (rotQ2Equiv a b) (fun i => isInQ a b i && (cell i == .pulse)), hqIn]; rfl
              have hPerp' : isPerpQFull a b c d (rotQ2Equiv a b pBar) (rotQ2Equiv a b qIn) = false := by
                rw [hMH.2.2.2.2]; change isPerpQFull a b c d pBar (rotQ a b (rotQ a b qIn)) = false
                rw [isPerpQFull_rotQ2_preserved a b c d pBar qIn hHQ]; exact hPerpF
              simp only [localFullWF4, localFullWF4Inv, hMode, hM', hr0, hr4, hpBar, hqIn, hPerpF, hP', hQ', hPerp',
                Bool.false_eq_true, ↓reduceIte]
              funext i; exact congrArg cell (rotQ_pow4 a b i)

private theorem full5_inv_right (cell : Fin 24 → Sym5) : localFullWF4 (localFullWF4Inv cell) = cell := by
  cases hMode : gateModeFull5 cell with
  | none =>
    simp only [localFullWF4, localFullWF4Inv, hMode, fs_bgStep5_preserves_gateModeFull5, fs_bgStep5_invol]
  | some q =>
    rcases q with ⟨a, b, c, d, r⟩
    have hHQ := gateModeFull5_isHanded cell a b c d r hMode
    by_cases hr0 : r = 0
    · subst hr0
      obtain ⟨hQ, hP, hOut⟩ := fs_rotQ2_invariants a b
      have hM' := gateModeFull5_preserved_by_QP_equiv cell a b c d 0 hMode (rotQ2Equiv a b) hQ hP hOut
      simp only [localFullWF4, localFullWF4Inv, hMode, hM', ↓reduceIte]
      funext i; exact congrArg cell (rotQ_pow4 a b i)
    · by_cases hr4 : r = 4
      · subst hr4
        obtain ⟨hQ, _, hP, _, hO, _⟩ := fs_rotQFull_invariants a b c d
        have hM' := gateModeFull5_preserved_by_QP_equiv cell a b c d 4 hMode (rotQFullEquiv a b c d) hQ hP hO
        simp only [localFullWF4, localFullWF4Inv, hMode, hM', hr0, ↓reduceIte]
        funext i; exact congrArg cell ((rotQFullEquiv a b c d).apply_symm_apply i)
      · cases hpBar : uniquePred24 (fun i => isInP a b i && (cell i == .rotR)) with
        | none => simp only [localFullWF4, localFullWF4Inv, hMode, hr0, hr4, hpBar, ↓reduceIte]
        | some pBar =>
          cases hqIn : uniquePred24 (fun i => isInQ a b i && (cell i == .pulse)) with
          | none => simp only [localFullWF4, localFullWF4Inv, hMode, hr0, hr4, hpBar, hqIn, ↓reduceIte]
          | some qIn =>
            have hpInP : isInP a b pBar = true := ((Bool.and_eq_true _ _).mp ((fs_uniquePred24_eq_some_iff _ pBar).mp hpBar).1).1
            have hqInQ : isInQ a b qIn = true := ((Bool.and_eq_true _ _).mp ((fs_uniquePred24_eq_some_iff _ qIn).mp hqIn).1).1
            have hMH := full5_morita_helpers a b c d pBar qIn hpInP hqInQ hHQ
            by_cases hPerp : isPerpQFull a b c d pBar qIn = true
            · obtain ⟨hQ, _, hP, _, hO, _⟩ := fs_rotQPFull_invariants a b c d
              have hM' := gateModeFull5_preserved_by_QP_equiv cell a b c d r hMode (rotQPFullEquiv a b c d) hQ hP hO
              have hP' : uniquePred24 (fun i => isInP a b i && (cell (rotQPFullEquiv a b c d i) == .rotR)) =
                  some ((rotQPFullEquiv a b c d).symm pBar) := by
                rw [fs_uniquePred24_congr _ (fun i => isInP a b (rotQPFullEquiv a b c d i) &&
                    (cell (rotQPFullEquiv a b c d i) == .rotR)) (fun i => by rw [hP]),
                    fs_uniquePred24_comp_equiv_fwd (rotQPFullEquiv a b c d) (fun i => isInP a b i && (cell i == .rotR)), hpBar]; rfl
              have hQ' : uniquePred24 (fun i => isInQ a b i && (cell (rotQPFullEquiv a b c d i) == .pulse)) =
                  some ((rotQPFullEquiv a b c d).symm qIn) := by
                rw [fs_uniquePred24_congr _ (fun i => isInQ a b (rotQPFullEquiv a b c d i) &&
                    (cell (rotQPFullEquiv a b c d i) == .pulse)) (fun i => by rw [hQ]),
                    fs_uniquePred24_comp_equiv_fwd (rotQPFullEquiv a b c d) (fun i => isInQ a b i && (cell i == .pulse)), hqIn]; rfl
              have hPerp' : isPerpQFull a b c d ((rotQPFullEquiv a b c d).symm pBar) ((rotQPFullEquiv a b c d).symm qIn) = true := by
                rw [hMH.2.2.1, hMH.2.2.2.1, ← isPerpQFull_rot_preserved a b c d _ _ hHQ,
                    (rotPFull_laws a b c d pBar).2.1, (rotQFull_laws a b c d qIn).2.1]; exact hPerp
              simp only [localFullWF4, localFullWF4Inv, hMode, hM', hr0, hr4, hpBar, hqIn, hPerp, hP', hQ', hPerp', ↓reduceIte]
              funext i; exact congrArg cell ((rotQPFullEquiv a b c d).apply_symm_apply i)
            · have hPerpF : isPerpQFull a b c d pBar qIn = false := Bool.eq_false_iff.mpr hPerp
              obtain ⟨hQ, hP, hO⟩ := fs_rotQ2_invariants a b
              have hM' := gateModeFull5_preserved_by_QP_equiv cell a b c d r hMode (rotQ2Equiv a b) hQ hP hO
              have hP' : uniquePred24 (fun i => isInP a b i && (cell (rotQ2Equiv a b i) == .rotR)) =
                  some ((rotQ2Equiv a b).symm pBar) := by
                rw [fs_uniquePred24_congr _ (fun i => isInP a b (rotQ2Equiv a b i) &&
                    (cell (rotQ2Equiv a b i) == .rotR)) (fun i => by rw [hP]),
                    fs_uniquePred24_comp_equiv_fwd (rotQ2Equiv a b) (fun i => isInP a b i && (cell i == .rotR)), hpBar]; rfl
              have hQ' : uniquePred24 (fun i => isInQ a b i && (cell (rotQ2Equiv a b i) == .pulse)) =
                  some ((rotQ2Equiv a b).symm qIn) := by
                rw [fs_uniquePred24_congr _ (fun i => isInQ a b (rotQ2Equiv a b i) &&
                    (cell (rotQ2Equiv a b i) == .pulse)) (fun i => by rw [hQ]),
                    fs_uniquePred24_comp_equiv_fwd (rotQ2Equiv a b) (fun i => isInQ a b i && (cell i == .pulse)), hqIn]; rfl
              have hPerp' : isPerpQFull a b c d ((rotQ2Equiv a b).symm pBar) ((rotQ2Equiv a b).symm qIn) = false := by
                rw [show (rotQ2Equiv a b).symm pBar = pBar from hMH.2.2.2.2]
                change isPerpQFull a b c d pBar (rotQ a b (rotQ a b qIn)) = false
                rw [isPerpQFull_rotQ2_preserved a b c d pBar qIn hHQ]; exact hPerpF
              simp only [localFullWF4, localFullWF4Inv, hMode, hM', hr0, hr4, hpBar, hqIn, hPerpF, hP', hQ', hPerp',
                Bool.false_eq_true, ↓reduceIte]
              funext i; exact congrArg cell (rotQ_pow4 a b i)

/-- Canonical right-handed `4-R` turner witness cell for `localFullWF4` (pulse entering `slotEPos = 4`). -/
def witnessTurnFullRH : Fin 24 → Sym5 :=
  fun i =>
    if i = canonA then .ancA
    else if i = canonB || i = canonC4 || i = canonD4 then .ancB
    else if isInP canonA canonB i then .rotR
    else if i = slotEPos then .pulse
    else .empty

/-- **Headline Theorem 2 (Open Problem 1 — Full `1,152`-Element `W(F_4)` `5`-Symbol Homogeneous Reversible CA):**
    Over `Sym5 = {empty, pulse, ancA, ancB, rotR}` (ZERO extra symbols beyond `localUniv5`),
    `localFullWF4` and `localFullWF4Inv` satisfy:
    1. Exact unconditional two-sided bijectivity on ALL `5^24` local cell states.
    2. **Unconditional `1,152`-element `W(F_4)`-equivariance** (`∀ g : WF4Elem`, proper AND improper!).
    3. Exact per-species conservation (`N_empty, N_pulse, N_ancA, N_ancB, N_rotR`).
    4. Quiescent stationarity.
    5. Global infinite-`{3,4,3,4}` Coxeter PCA bijectivity (`Function.Bijective (globalPCA coxeterStep localFullWF4)`).
    6. Concrete mirror-twin witness: `localFullWF4` turns `slotEPos ↦ slotNNeg` on `witnessTurnFullRH`
       and turns `slotEPos ↦ slotNPos` on its `wf4Parity`-reflected mirror twin. -/
theorem thm_op1_full_wf4_rule_bijective_equivariant_conservative :
    (∀ cell : Fin 24 → Sym5, localFullWF4Inv (localFullWF4 cell) = cell) ∧
    (∀ cell : Fin 24 → Sym5, localFullWF4 (localFullWF4Inv cell) = cell) ∧
    (∀ (g : WF4Elem) (cell : Fin 24 → Sym5),
      actSym5 g (localFullWF4 cell) = localFullWF4 (actSym5 g cell)) ∧
    (∀ (s : Sym5) (cell : Fin 24 → Sym5),
      countSym5 s (localFullWF4 cell) = countSym5 s cell) ∧
    (localFullWF4 (fun _ => .empty) = fun _ => .empty) ∧
    Function.Bijective (globalPCA coxeterStep localFullWF4) ∧
    (localFullWF4 witnessTurnFullRH slotNNeg = .pulse ∧
     localFullWF4 (actSym5 wf4Parity witnessTurnFullRH) slotNPos = .pulse ∧
     actSym5 wf4Parity (localFullWF4 witnessTurnFullRH) = localFullWF4 (actSym5 wf4Parity witnessTurnFullRH)) := by
  have hEqv : ∀ (g : WF4Elem) (cell : Fin 24 → Sym5),
      actSym5 g (localFullWF4 cell) = localFullWF4 (actSym5 g cell) := by
    intro g cell
    have hM := gateModeFull5_equivariant g cell
    cases hMode : gateModeFull5 cell with
    | none =>
      rw [hMode] at hM; simp only [localFullWF4, hMode, hM, Option.map_none]
      exact fs_bgStep5_equivariant g cell
    | some q =>
      rcases q with ⟨a, b, c, d, r⟩
      have hHQ := gateModeFull5_isHanded cell a b c d r hMode
      rw [hMode] at hM; simp only [Option.map_some] at hM
      have hQ2Inv : ∀ i, wf4PermInv g (rotQ (wf4Perm g a) (wf4Perm g b) (rotQ (wf4Perm g a) (wf4Perm g b) i)) =
          rotQ a b (rotQ a b (wf4PermInv g i)) := fun i => by
        apply (wf4Equiv g).injective
        change wf4Perm g (wf4PermInv g _) = wf4Perm g (rotQ a b (rotQ a b (wf4PermInv g i)))
        rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2,
            fs_rotQ2_full_equivariant g, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2]
      have hQFInv : ∀ i, wf4PermInv g (rotQFullInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) i) =
          rotQFullInv a b c d (wf4PermInv g i) := fun i => by
        apply (wf4Equiv g).injective
        change wf4Perm g (wf4PermInv g _) = wf4Perm g (rotQFullInv a b c d (wf4PermInv g i))
        rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2,
            rotQFullInv_equivariant g a b c d _ hHQ, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2]
      have hPFInv : ∀ i, wf4PermInv g (rotPFullInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) i) =
          rotPFullInv a b c d (wf4PermInv g i) := fun i => by
        apply (wf4Equiv g).injective
        change wf4Perm g (wf4PermInv g _) = wf4Perm g (rotPFullInv a b c d (wf4PermInv g i))
        rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).2,
            rotPFullInv_equivariant g a b c d _ hHQ, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2]
      by_cases hr0 : r = 0
      · simp only [localFullWF4, hMode, hM, hr0, ↓reduceIte]
        funext i; change cell (rotQ a b (rotQ a b (wf4PermInv g i))) =
          cell (wf4PermInv g (rotQ (wf4Perm g a) (wf4Perm g b) (rotQ (wf4Perm g a) (wf4Perm g b) i)))
        rw [hQ2Inv]
      · by_cases hr4 : r = 4
        · simp only [localFullWF4, hMode, hM, hr4, ↓reduceIte]
          funext i; change cell (rotQFullInv a b c d (wf4PermInv g i)) =
            cell (wf4PermInv g (rotQFullInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) i))
          rw [hQFInv]
        · have hP : uniquePred24 (fun i => isInP (wf4Perm g a) (wf4Perm g b) i && (actSym5 g cell i == .rotR)) =
              (uniquePred24 (fun i => isInP a b i && (cell i == .rotR))).map (wf4Perm g) := by
            rw [fs_uniquePred24_congr _ (fun i => isInP a b ((wf4Equiv g).symm i) && (cell ((wf4Equiv g).symm i) == .rotR))
                  (fun i => by rw [fs_isInP_wf4_symm]; rfl)]
            exact fs_uniquePred24_comp_equiv (wf4Equiv g) (fun i => isInP a b i && (cell i == .rotR))
          have hQ : uniquePred24 (fun i => isInQ (wf4Perm g a) (wf4Perm g b) i && (actSym5 g cell i == .pulse)) =
              (uniquePred24 (fun i => isInQ a b i && (cell i == .pulse))).map (wf4Perm g) := by
            rw [fs_uniquePred24_congr _ (fun i => isInQ a b ((wf4Equiv g).symm i) && (cell ((wf4Equiv g).symm i) == .pulse))
                  (fun i => by rw [fs_isInQ_wf4_symm]; rfl)]
            exact fs_uniquePred24_comp_equiv (wf4Equiv g) (fun i => isInQ a b i && (cell i == .pulse))
          simp only [localFullWF4, hMode, hM, hr0, hr4, hP, hQ, ↓reduceIte]
          cases uniquePred24 (fun i => isInP a b i && (cell i == .rotR)) with
          | none => rfl
          | some pBar =>
            cases uniquePred24 (fun i => isInQ a b i && (cell i == .pulse)) with
            | none => rfl
            | some qIn =>
              simp only [Option.map_some, isPerpQFull_equivariant g a b c d pBar qIn hHQ]
              split_ifs
              · funext i
                change cell (rotPFullInv a b c d (rotQFullInv a b c d (wf4PermInv g i))) =
                  cell (wf4PermInv g (rotPFullInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d)
                    (rotQFullInv (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) i)))
                rw [hPFInv, hQFInv]
              · funext i
                change cell (rotQ a b (rotQ a b (wf4PermInv g i))) =
                  cell (wf4PermInv g (rotQ (wf4Perm g a) (wf4Perm g b) (rotQ (wf4Perm g a) (wf4Perm g b) i)))
                rw [hQ2Inv]
  have hStepInvol : ∀ w s, coxeterStep (coxeterStep w s) s = w := by
    intro w s; unfold coxeterStep
    rw [fs_mat5Mul_assoc, fs_facetRefl_invol s, fs_mat5Mul_id_right]
  have hGlob := (fs_global_pca_bijection coxeterStep localFullWF4 localFullWF4Inv
    hStepInvol full5_inv_left full5_inv_right).2.2.2
  have hCons : ∀ (s : Sym5) (cell : Fin 24 → Sym5), countSym5 s (localFullWF4 cell) = countSym5 s cell := by
    intro s cell
    cases hMode : gateModeFull5 cell with
    | none => simp only [localFullWF4, hMode]; exact fs_bgStep5_countSym5 s cell
    | some q =>
      rcases q with ⟨a, b, c, d, r⟩; simp only [localFullWF4, hMode]
      split_ifs
      · exact fs_countPred24_comp_equiv (rotQ2Equiv a b).symm (fun i => cell i == s)
      · exact fs_countPred24_comp_equiv (rotQFullEquiv a b c d).symm (fun i => cell i == s)
      · cases uniquePred24 (fun i => isInP a b i && (cell i == .rotR)) with
        | none => rfl
        | some pBar =>
          cases uniquePred24 (fun i => isInQ a b i && (cell i == .pulse)) with
          | none => rfl
          | some qIn =>
            dsimp only; split_ifs
            · exact fs_countPred24_comp_equiv (rotQPFullEquiv a b c d).symm (fun i => cell i == s)
            · exact fs_countPred24_comp_equiv (rotQ2Equiv a b).symm (fun i => cell i == s)
  have hQuiesc : localFullWF4 (fun _ => .empty) = fun _ => .empty := by
    have hNone : gateModeFull5 (fun _ => .empty) = none := by decide
    funext s; simp [localFullWF4, hNone, bgStep5, isCat5]
  have hW1 : localFullWF4 witnessTurnFullRH slotNNeg = .pulse := by decide
  have hW2 : localFullWF4 (actSym5 wf4Parity witnessTurnFullRH) slotNPos = .pulse := by
    rw [← hEqv wf4Parity witnessTurnFullRH]
    change localFullWF4 witnessTurnFullRH (wf4PermInv wf4Parity slotNPos) = .pulse
    rw [show wf4PermInv wf4Parity slotNPos = slotNNeg by decide]
    exact hW1
  exact ⟨full5_inv_left, full5_inv_right, hEqv, hCons, hQuiesc, hGlob,
    ⟨hW1, hW2, hEqv wf4Parity witnessTurnFullRH⟩⟩


/-! ## Section 3: Open Problem 2a — Small-Weight Binary Obstructions & Pure Binary `|Σ| = 2` Full-`W(F_4)` CA -/

/-- `W(F_4)` action on a pure binary (`Bool`) 24-slot cell. -/
def actBin2 (g : WF4Elem) (cell : Fin 24 → Bool) : Fin 24 → Bool :=
  fun i => cell (wf4PermInv g i)

/-- Occupied-port count `N_occ` of a pure binary 24-slot cell. -/
def countOccBin (cell : Fin 24 → Bool) : Nat :=
  countPred24 cell

/-- Single-pulse binary cell supported at slot `a`. -/
def singleBin (a : Fin 24) : Fin 24 → Bool := fun i => i == a

/-- Two-pulse binary cell supported at `{a, b}`. -/
def pairBin (a b : Fin 24) : Fin 24 → Bool := fun i => (i == a) || (i == b)

/-- Explicit proper rotation in `W(F_4)^+` swapping `canonA ↔ b` for every non-antipodal `b ∉ {0, 3}`. -/
def swap0WithBin (b : Fin 24) : WF4Elem :=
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

private theorem fs_actBin2_single (g : WF4Elem) (a : Fin 24) :
    actBin2 g (singleBin a) = singleBin (wf4Perm g a) := by
  funext i; unfold actBin2 singleBin
  exact Bool.eq_iff_iff.mpr (by
    simp only [beq_iff_eq]
    constructor
    · intro h; rw [← h, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2]
    · intro h; rw [h, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).1])

private theorem fs_actBin2_pair_swap (g : WF4Elem) (a b : Fin 24)
    (h1 : wf4Perm g a = b) (h2 : wf4Perm g b = a) :
    actBin2 g (pairBin a b) = pairBin a b := by
  funext i; unfold actBin2 pairBin
  have hInv : wf4PermInv g a = b ∧ wf4PermInv g b = a :=
    ⟨by rw [← h2, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 b).1],
     by rw [← h1, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).1]⟩
  exact Bool.eq_iff_iff.mpr (by
    simp only [Bool.or_eq_true, beq_iff_eq]
    constructor
    · rintro (ha | hb)
      · exact Or.inr (by rw [← h1, ← ha, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2])
      · exact Or.inl (by rw [← h2, ← hb, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2])
    · rintro (ha | hb)
      · exact Or.inr (by rw [ha, hInv.1])
      · exact Or.inl (by rw [hb, hInv.2]))

private theorem fs_actBin2_pair_fix (g : WF4Elem) (a b : Fin 24)
    (h1 : wf4Perm g a = a) (h2 : wf4Perm g b = b) :
    actBin2 g (pairBin a b) = pairBin a b := by
  funext i; unfold actBin2 pairBin
  have hInv : wf4PermInv g a = a ∧ wf4PermInv g b = b :=
    ⟨by conv_lhs => rw [← h1]; exact ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).1,
     by conv_lhs => rw [← h2]; exact ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 b).1⟩
  exact Bool.eq_iff_iff.mpr (by
    simp only [Bool.or_eq_true, beq_iff_eq]
    constructor
    · rintro (ha | hb)
      · exact Or.inl (by rw [← h1, ← ha, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2])
      · exact Or.inr (by rw [← h2, ← hb, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2])
    · rintro (ha | hb)
      · exact Or.inl (by rw [ha, hInv.1])
      · exact Or.inr (by rw [hb, hInv.2]))

/-- **Headline Theorem 3 (Open Problem 2a — Sharp Small-Weight Binary `|Σ| = 2` Obstructions):**
    1. **`N_occ = 1` Dichotomy:** For EVERY `W(F_4)^+`-equivariant `N_occ`-conserving binary local
       rule `L : (Fin 24 → Bool) → (Fin 24 → Bool)`, EITHER `∀ a, L (singleBin a) = singleBin a`
       (static bounce) OR `∀ a, L (singleBin a) = singleBin (oppSlot a)` (straight geodesic flight).
       Hence NO 1-body turn exists, AND simultaneous lone-pulse empty-space flight + lone-facet
       static bounce dimers is impossible at `|Σ| = 2` (forcing `|Σ| ≥ 3` if both are demanded).
    2. **`N_occ = 2` Orientation-Reversal Obstruction:** For EVERY distinct pair `(a, b)` on `Fin 24`,
       there exists `g ∈ W(F_4)^+` fixing `pairBin a b` while reversing orientation (swapping `a ↔ b`
       on all `528` non-antipodal pairs, or reversing any orthogonal plane perp to `a` on all `24`
       antipodal pairs). -/
theorem thm_op2_binary_small_weight_obstructions :
    (∀ L : (Fin 24 → Bool) → (Fin 24 → Bool),
      (∀ g : WF4Elem, wf4Det g = 1 → ∀ c, actBin2 g (L c) = L (actBin2 g c)) →
      (∀ c, countOccBin (L c) = countOccBin c) →
      (∀ a : Fin 24, L (singleBin a) = singleBin a) ∨
      (∀ a : Fin 24, L (singleBin a) = singleBin (oppSlot a))) ∧
    (∀ a b : Fin 24, a ≠ b → b ≠ oppSlot a →
      ∃ g : WF4Elem, wf4Det g = 1 ∧ actBin2 g (pairBin a b) = pairBin a b ∧
        wf4Perm g a = b ∧ wf4Perm g b = a) ∧
    (∀ a p q : Fin 24,
      dot4 (d4RootOf a) (d4RootOf p) = 0 → dot4 (d4RootOf a) (d4RootOf q) = 0 →
      dot4 (d4RootOf p) (d4RootOf q) = 0 →
      ∃ g : WF4Elem, wf4Det g = 1 ∧ actBin2 g (pairBin a (oppSlot a)) = pairBin a (oppSlot a) ∧
        wf4Perm g p = q ∧ wf4Perm g q = p) := by
  have hM0 : (∀ x : Fin 24, wf4Det (mapTo0Proper x) = 1) ∧
             (∀ x : Fin 24, wf4Perm (mapTo0Proper x) x = canonA) := by decide
  have hMove0 : ∀ x : Fin 24, x ≠ canonA → x ≠ oppSlot canonA →
      ∃ g : WF4Elem, wf4Det g = 1 ∧ wf4Perm g canonA = canonA ∧ wf4Perm g x ≠ x := by
    let gA : WF4Elem := (⟨0, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩)
    let gB : WF4Elem := (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨1, by decide⟩)
    have hChk : ∀ x : Fin 24, x ≠ canonA → x ≠ oppSlot canonA →
        (wf4Det gA = 1 ∧ wf4Perm gA canonA = canonA ∧ wf4Perm gA x ≠ x) ∨
        (wf4Det gB = 1 ∧ wf4Perm gB canonA = canonA ∧ wf4Perm gB x ≠ x) := by decide
    intro x h1 h2
    rcases hChk x h1 h2 with hA | hB
    · exact ⟨gA, hA⟩
    · exact ⟨gB, hB⟩
  have hSwap0 : ∀ b : Fin 24, b ≠ canonA → b ≠ oppSlot canonA →
      wf4Det (swap0WithBin b) = 1 ∧ wf4Perm (swap0WithBin b) canonA = b ∧ wf4Perm (swap0WithBin b) b = canonA := by
    decide
  refine ⟨?_, ?_, ?_⟩
  · intro L hEqv hCons
    have hCnt0 : countOccBin (L (singleBin canonA)) = 1 := by
      rw [hCons]; decide
    obtain ⟨x, hxT, hxU⟩ := (fs_countPred24_eq_one_iff (L (singleBin canonA))).mp hCnt0
    have hEqX : L (singleBin canonA) = singleBin x := by
      funext i
      cases h : L (singleBin canonA) i with
      | true =>
        have hix : i = x := hxU i h
        simp [singleBin, hix]
      | false =>
        by_cases hi : i = x
        · subst hi; rw [hxT] at h; cases h
        · unfold singleBin
          cases heq : (i == x) with
          | false => rfl
          | true => exact absurd (beq_iff_eq.mp heq) hi
    have hxOr : x = canonA ∨ x = oppSlot canonA := by
      by_contra hNeither
      have h1 : x ≠ canonA := fun h => hNeither (Or.inl h)
      have h2 : x ≠ oppSlot canonA := fun h => hNeither (Or.inr h)
      obtain ⟨g, hDetG, hFix0, hMoveX⟩ := hMove0 x h1 h2
      have hL := hEqv g hDetG (singleBin canonA)
      rw [hEqX, fs_actBin2_single, fs_actBin2_single, hFix0, hEqX] at hL
      have hAt := congrFun hL (wf4Perm g x)
      simp only [singleBin, beq_self_eq_true] at hAt
      exact hMoveX (beq_iff_eq.mp hAt.symm)
    rcases hxOr with rfl | rfl
    · left; intro a
      set u := mapTo0Proper a
      have huDet : wf4Det (wf4Inv u) = 1 := by rw [fs_wf4Det_inv, hM0.1 a]
      have huInv0 : wf4Perm (wf4Inv u) canonA = a := by
        rw [← hM0.2 a, fs_wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 a).1]
      have hL := hEqv (wf4Inv u) huDet (singleBin canonA)
      rw [hEqX, fs_actBin2_single, huInv0] at hL
      exact hL.symm
    · right; intro a
      set u := mapTo0Proper a
      have huDet : wf4Det (wf4Inv u) = 1 := by rw [fs_wf4Det_inv, hM0.1 a]
      have huInv0 : wf4Perm (wf4Inv u) canonA = a := by
        rw [← hM0.2 a, fs_wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 a).1]
      have hL := hEqv (wf4Inv u) huDet (singleBin canonA)
      rw [hEqX, fs_actBin2_single, fs_actBin2_single,
          (thm_wf4_action_orthogonal_and_bijective (wf4Inv u)).2.2.2.2.2 canonA, huInv0] at hL
      exact hL.symm
  · intro a b hab hOpp
    set u := mapTo0Proper a
    set b' := wf4Perm u b
    have hb1 : b' ≠ canonA := fun h => hab ((wf4Equiv u).injective (h.trans (hM0.2 a).symm)).symm
    have hb2 : b' ≠ oppSlot canonA := fun h => by
      have h' : wf4Perm u b = wf4Perm u (oppSlot a) := by
        rw [(thm_wf4_action_orthogonal_and_bijective u).2.2.2.2.2 a, hM0.2 a]; exact h
      exact hOpp ((wf4Equiv u).injective h')
    obtain ⟨hDetS, hS0, hSb⟩ := hSwap0 b' hb1 hb2
    set g := wf4Mul (wf4Inv u) (wf4Mul (swap0WithBin b') u)
    have hDetG : wf4Det g = 1 := by
      rw [thm_wf4_semidirect_order_1152.2.1, thm_wf4_semidirect_order_1152.2.1,
          fs_wf4Det_inv, hM0.1 a, hDetS]; decide
    have hGa : wf4Perm g a = b := by
      rw [fs_wf4Perm_mul, fs_wf4Perm_mul, hM0.2 a, hS0, fs_wf4Perm_wf4Inv,
          ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 b).1]
    have hGb : wf4Perm g b = a := by
      rw [fs_wf4Perm_mul, fs_wf4Perm_mul, hSb, ← hM0.2 a, fs_wf4Perm_wf4Inv,
          ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 a).1]
    exact ⟨g, hDetG, fs_actBin2_pair_swap g a b hGa hGb, hGa, hGb⟩
  · intro a p q hap haq hpq
    obtain ⟨g, hDetG, hGa, hGp, hGq⟩ := fs_k1_swap_orth a p q hap haq hpq
    have hGOpp : wf4Perm g (oppSlot a) = oppSlot a := by
      rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.2 a, hGa]
    exact ⟨g, hDetG, fs_actBin2_pair_fix g a (oppSlot a) hGa hGOpp, hGp, hGq⟩

/-- Canonical 6-port pure-binary anchor motif `A_bin = {2, 6, 7, 10, 12, 14} ⊂ Fin 24 \ (Q(0,1) ∪ P(0,1))`. -/
def canonBinAnchor (i : Fin 24) : Bool :=
  i.val == 2 || i.val == 6 || i.val == 7 || i.val == 10 || i.val == 12 || i.val == 14

/-- Pure-binary gate-match predicate for frame `g : WF4Elem`: `actBin2 (wf4Inv g) cell` contains
    `canonBinAnchor`, vanishes outside `canonBinAnchor ∪ Q(0,1) ∪ P(0,1)`, and has `|P(0,1)| ∈ {0, 1, 4}`. -/
def isBinGateMatch (g : WF4Elem) (cell : Fin 24 → Bool) : Bool :=
  allPred24 (fun i => !canonBinAnchor i || cell (wf4Perm g i)) &&
  allPred24 (fun i => canonBinAnchor i || isInQ canonA canonB i || isInP canonA canonB i || !cell (wf4Perm g i)) &&
  (let r := countPred24 (fun i => isInP canonA canonB i && cell (wf4Perm g i))
   r == 0 || r == 1 || r == 4)

/-- Complete `1,152`-element enumeration of `WF4Elem = Fin 24 × Fin 8 × Fin 6`. -/
def allWF4List : List WF4Elem :=
  (List.finRange 24).flatMap fun p =>
    (List.finRange 8).flatMap fun e =>
      (List.finRange 6).map fun c => (p, e, c)

/-- Extract the unique full-`W(F_4)` gate frame `g : WF4Elem` matching `cell`, if unique. -/
def uniqueBinGateG (cell : Fin 24 → Bool) : Option WF4Elem :=
  match allWF4List.filter (fun g => isBinGateMatch g cell) with
  | [g] => some g
  | _ => none

/-- Canonical binary gate action on `Q(0, 1) ∪ P(0, 1)` (`0-R` wire/crossover, `4-R` turner, `1-R` Morita RE). -/
def canonBinStep (c0 : Fin 24 → Bool) : Fin 24 → Bool :=
  let r := countPred24 (fun i => isInP canonA canonB i && c0 i)
  if r = 0 then
    fun i => c0 ((rotQ2Equiv canonA canonB).symm i)
  else if r = 4 then
    fun i => c0 ((rotQEquiv canonA canonB).symm i)
  else
    match uniquePred24 (fun i => isInP canonA canonB i && c0 i),
          uniquePred24 (fun i => isInQ canonA canonB i && c0 i) with
    | some pBar, some qIn =>
      if isPerpQ canonA canonB pBar qIn then
        fun i => c0 ((rotQPEquiv canonA canonB).symm i)
      else
        fun i => c0 ((rotQ2Equiv canonA canonB).symm i)
    | _, _ => c0

/-- Explicit closed-form inverse `canonBinStepInv` of `canonBinStep`. -/
def canonBinStepInv (c0 : Fin 24 → Bool) : Fin 24 → Bool :=
  let r := countPred24 (fun i => isInP canonA canonB i && c0 i)
  if r = 0 then
    fun i => c0 (rotQ2Equiv canonA canonB i)
  else if r = 4 then
    fun i => c0 (rotQEquiv canonA canonB i)
  else
    match uniquePred24 (fun i => isInP canonA canonB i && c0 i),
          uniquePred24 (fun i => isInQ canonA canonB i && c0 i) with
    | some pBar, some qIn =>
      if isPerpQ canonA canonB pBar qIn then
        fun i => c0 (rotQPEquiv canonA canonB i)
      else
        fun i => c0 (rotQ2Equiv canonA canonB i)
    | _, _ => c0

/-- Pure binary (`|Σ| = 2`, `Bool`) full-`1,152`-element `W(F_4)`-equivariant homogeneous local rule. -/
def localBin2 (cell : Fin 24 → Bool) : Fin 24 → Bool :=
  match uniqueBinGateG cell with
  | some g => actBin2 g (canonBinStep (actBin2 (wf4Inv g) cell))
  | none => cell

/-- Explicit closed-form local inverse `localBin2Inv` of `localBin2`. -/
def localBin2Inv (cell : Fin 24 → Bool) : Fin 24 → Bool :=
  match uniqueBinGateG cell with
  | some g => actBin2 g (canonBinStepInv (actBin2 (wf4Inv g) cell))
  | none => cell

private theorem allWF4List_mem (g : WF4Elem) : g ∈ allWF4List := by
  rcases g with ⟨p, e, c⟩
  simp [allWF4List]

private theorem allWF4List_nodup : allWF4List.Nodup := by
  unfold allWF4List
  refine List.nodup_flatMap.mpr ⟨fun p _ => ?_, ?_⟩
  · refine List.nodup_flatMap.mpr ⟨fun e _ => ?_, ?_⟩
    · exact (List.nodup_finRange 6).map (fun _ _ h => by cases h; rfl)
    · exact (List.nodup_finRange 8).pairwise_of_forall_ne fun e1 _ e2 _ hne =>
        List.disjoint_left.mpr fun x hx1 hx2 => by
          simp only [List.mem_map] at hx1 hx2
          rcases hx1 with ⟨c1, _, rfl⟩; rcases hx2 with ⟨c2, _, hEq⟩
          cases hEq; exact hne rfl
  · exact (List.nodup_finRange 24).pairwise_of_forall_ne fun p1 _ p2 _ hne =>
      List.disjoint_left.mpr fun x hx1 hx2 => by
        simp only [List.mem_flatMap, List.mem_map] at hx1 hx2
        rcases hx1 with ⟨e1, _, c1, _, rfl⟩; rcases hx2 with ⟨e2, _, c2, _, hEq⟩
        cases hEq; exact hne rfl

private theorem uniqueBinGateG_eq_some_iff (cell : Fin 24 → Bool) (g : WF4Elem) :
    uniqueBinGateG cell = some g ↔
      isBinGateMatch g cell = true ∧ ∀ g' : WF4Elem, isBinGateMatch g' cell = true → g' = g := by
  unfold uniqueBinGateG
  have hnd : (allWF4List.filter (fun x => isBinGateMatch x cell)).Nodup := allWF4List_nodup.filter _
  constructor
  · intro h
    cases hf : allWF4List.filter (fun x => isBinGateMatch x cell) with
    | nil => rw [hf] at h; cases h
    | cons a rest =>
      cases rest with
      | nil =>
        rw [hf] at h; cases h
        have hMem : g ∈ allWF4List.filter (fun x => isBinGateMatch x cell) := by rw [hf]; simp
        refine ⟨(List.mem_filter.mp hMem).2, fun g' hg' => ?_⟩
        have hMem' : g' ∈ allWF4List.filter (fun x => isBinGateMatch x cell) :=
          List.mem_filter.mpr ⟨allWF4List_mem g', hg'⟩
        rw [hf] at hMem'; simpa using hMem'
      | cons _ _ => rw [hf] at h; cases h
  · rintro ⟨hg, huniq⟩
    have hMem : g ∈ allWF4List.filter (fun x => isBinGateMatch x cell) :=
      List.mem_filter.mpr ⟨allWF4List_mem g, hg⟩
    cases hf : allWF4List.filter (fun x => isBinGateMatch x cell) with
    | nil => rw [hf] at hMem; simp at hMem
    | cons a rest =>
      rw [hf] at hnd
      have haMem : a ∈ allWF4List.filter (fun x => isBinGateMatch x cell) := by rw [hf]; simp
      have ha : a = g := huniq a (List.mem_filter.mp haMem).2
      subst ha
      cases rest with
      | nil => rfl
      | cons b _ =>
        have hbMem : b ∈ allWF4List.filter (fun x => isBinGateMatch x cell) := by rw [hf]; simp
        have hb : b = a := huniq b (List.mem_filter.mp hbMem).2
        subst hb
        exact absurd (List.mem_cons_self ..) (List.nodup_cons.mp hnd).1

private theorem fs_actBin2_mul (g1 g2 : WF4Elem) (cell : Fin 24 → Bool) :
    actBin2 (wf4Mul g1 g2) cell = actBin2 g1 (actBin2 g2 cell) := by
  funext i; unfold actBin2; rw [fs_wf4PermInv_mul]

private theorem fs_actBin2_id (cell : Fin 24 → Bool) : actBin2 wf4Id cell = cell := by
  funext i; unfold actBin2
  rw [← fs_wf4Perm_wf4Inv, show wf4Inv wf4Id = wf4Id by decide, fs_wf4Perm_id]

private theorem isBinGateMatch_actBin2 (h g : WF4Elem) (cell : Fin 24 → Bool) :
    isBinGateMatch g (actBin2 h cell) = isBinGateMatch (wf4Mul (wf4Inv h) g) cell := by
  have hPt : ∀ i : Fin 24, actBin2 h cell (wf4Perm g i) = cell (wf4Perm (wf4Mul (wf4Inv h) g) i) := fun i => by
    unfold actBin2; rw [fs_wf4Perm_mul, fs_wf4Perm_wf4Inv]
  unfold isBinGateMatch
  rw [fs_allPred24_congr
        (fun i => !canonBinAnchor i || actBin2 h cell (wf4Perm g i))
        (fun i => !canonBinAnchor i || cell (wf4Perm (wf4Mul (wf4Inv h) g) i))
        (fun i => by rw [hPt]),
      fs_allPred24_congr
        (fun i => canonBinAnchor i || isInQ canonA canonB i || isInP canonA canonB i || !actBin2 h cell (wf4Perm g i))
        (fun i => canonBinAnchor i || isInQ canonA canonB i || isInP canonA canonB i || !cell (wf4Perm (wf4Mul (wf4Inv h) g) i))
        (fun i => by rw [hPt]),
      fs_countPred24_congr
        (fun i => isInP canonA canonB i && actBin2 h cell (wf4Perm g i))
        (fun i => isInP canonA canonB i && cell (wf4Perm (wf4Mul (wf4Inv h) g) i))
        (fun i => by rw [hPt])]

private theorem uniqueBinGateG_equivariant (h : WF4Elem) (cell : Fin 24 → Bool) :
    uniqueBinGateG (actBin2 h cell) = (uniqueBinGateG cell).map (wf4Mul h) := by
  cases hu : uniqueBinGateG cell with
  | some g =>
    obtain ⟨hg, huniq⟩ := (uniqueBinGateG_eq_some_iff cell g).mp hu
    simp only [Option.map_some]
    refine (uniqueBinGateG_eq_some_iff (actBin2 h cell) (wf4Mul h g)).mpr ⟨?_, ?_⟩
    · rw [isBinGateMatch_actBin2, ← fs_wf4Mul_assoc, fs_wf4Mul_inv_left, fs_wf4Mul_id_left]; exact hg
    · intro g' hg'
      rw [isBinGateMatch_actBin2] at hg'
      have hEq := huniq (wf4Mul (wf4Inv h) g') hg'
      calc g' = wf4Mul h (wf4Mul (wf4Inv h) g') := by
                rw [← fs_wf4Mul_assoc, fs_wf4Mul_inv_right, fs_wf4Mul_id_left]
        _ = wf4Mul h g := by rw [hEq]
  | none =>
    simp only [Option.map_none]
    cases hu' : uniqueBinGateG (actBin2 h cell) with
    | none => rfl
    | some g' =>
      obtain ⟨hg', huniq'⟩ := (uniqueBinGateG_eq_some_iff (actBin2 h cell) g').mp hu'
      rw [isBinGateMatch_actBin2] at hg'
      have hSome : uniqueBinGateG cell = some (wf4Mul (wf4Inv h) g') :=
        (uniqueBinGateG_eq_some_iff cell _).mpr ⟨hg', fun g0 hg0 => by
          have h1 : isBinGateMatch (wf4Mul h g0) (actBin2 h cell) = true := by
            rw [isBinGateMatch_actBin2, ← fs_wf4Mul_assoc, fs_wf4Mul_inv_left, fs_wf4Mul_id_left]; exact hg0
          have h2 := huniq' (wf4Mul h g0) h1
          rw [← h2, ← fs_wf4Mul_assoc, fs_wf4Mul_inv_left, fs_wf4Mul_id_left]⟩
      rw [hSome] at hu; cases hu

private def binInAQP (i : Fin 24) : Bool :=
  match i.val with
  | 2 | 4 | 5 | 6 | 7 | 10 | 8 | 9 | 12 | 14 | 20 | 21 | 22 | 23 => true
  | _ => false

private def binAncOk (x : WF4Elem) : Bool :=
  binInAQP (wf4Perm x ⟨2, by decide⟩) && binInAQP (wf4Perm x ⟨6, by decide⟩) &&
  binInAQP (wf4Perm x ⟨7, by decide⟩) && binInAQP (wf4Perm x ⟨10, by decide⟩) &&
  binInAQP (wf4Perm x ⟨12, by decide⟩) && binInAQP (wf4Perm x ⟨14, by decide⟩) &&
  binInAQP (wf4PermInv x ⟨2, by decide⟩) && binInAQP (wf4PermInv x ⟨6, by decide⟩) &&
  binInAQP (wf4PermInv x ⟨7, by decide⟩) && binInAQP (wf4PermInv x ⟨10, by decide⟩) &&
  binInAQP (wf4PermInv x ⟨12, by decide⟩) && binInAQP (wf4PermInv x ⟨14, by decide⟩)

private theorem bin_anc_ok_c0 : ∀ (p : Fin 24) (e : Fin 8), binAncOk (p, e, ⟨0, by decide⟩) = true →
    (p, e, (⟨0, by decide⟩ : Fin 6)) = wf4Id ∨ (p, e, (⟨0, by decide⟩ : Fin 6)) = (⟨5, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩) := by decide

private theorem bin_anc_ok_c1 : ∀ (p : Fin 24) (e : Fin 8), binAncOk (p, e, ⟨1, by decide⟩) = false := by decide

private theorem bin_anc_ok_c2a : ∀ (p : Fin 24) (e : Fin 4), binAncOk (p, ⟨e.val, by omega⟩, ⟨2, by decide⟩) = false := by decide

private theorem bin_anc_ok_c2b : ∀ (p : Fin 24) (e : Fin 4), binAncOk (p, ⟨e.val + 4, by omega⟩, ⟨2, by decide⟩) = false := by decide

private theorem bin_anc_ok_c3 : ∀ (p : Fin 24) (e : Fin 8), binAncOk (p, e, ⟨3, by decide⟩) = true →
    (p, e, (⟨3, by decide⟩ : Fin 6)) = (⟨5, by decide⟩, ⟨3, by decide⟩, ⟨3, by decide⟩) := by decide

private theorem bin_anc_ok_c4a : ∀ (p : Fin 24) (e : Fin 4), binAncOk (p, ⟨e.val, by omega⟩, ⟨4, by decide⟩) = false := by decide

private theorem bin_anc_ok_c4b : ∀ (p : Fin 24) (e : Fin 4), binAncOk (p, ⟨e.val + 4, by omega⟩, ⟨4, by decide⟩) = false := by decide

private theorem bin_anc_ok_c5 : ∀ (p : Fin 24) (e : Fin 8), binAncOk (p, e, ⟨5, by decide⟩) = false := by decide

private theorem bin_anchor_survivors_three (g : WF4Elem)
    (hFwd : ∀ i : Fin 24, canonBinAnchor i = true →
      canonBinAnchor (wf4Perm g i) = true ∨ isInQ canonA canonB (wf4Perm g i) = true ∨ isInP canonA canonB (wf4Perm g i) = true)
    (hBwd : ∀ i : Fin 24, canonBinAnchor i = true →
      canonBinAnchor (wf4PermInv g i) = true ∨ isInQ canonA canonB (wf4PermInv g i) = true ∨ isInP canonA canonB (wf4PermInv g i) = true) :
    g = wf4Id ∨ g = (⟨5, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩) ∨ g = (⟨5, by decide⟩, ⟨3, by decide⟩, ⟨3, by decide⟩) := by
  have hInAQP : ∀ i : Fin 24, (canonBinAnchor i || isInQ canonA canonB i || isInP canonA canonB i) = binInAQP i := by
    decide
  have hF : ∀ i : Fin 24, canonBinAnchor i = true → binInAQP (wf4Perm g i) = true := fun i hi => by
    rw [← hInAQP]; rcases hFwd i hi with h1 | h1 | h1 <;> simp [h1]
  have hB : ∀ i : Fin 24, canonBinAnchor i = true → binInAQP (wf4PermInv g i) = true := fun i hi => by
    rw [← hInAQP]; rcases hBwd i hi with h1 | h1 | h1 <;> simp [h1]
  have hOk : binAncOk g = true := by
    dsimp only [binAncOk]
    rw [hF ⟨2, by decide⟩ (by decide), hF ⟨6, by decide⟩ (by decide),
        hF ⟨7, by decide⟩ (by decide), hF ⟨10, by decide⟩ (by decide),
        hF ⟨12, by decide⟩ (by decide), hF ⟨14, by decide⟩ (by decide),
        hB ⟨2, by decide⟩ (by decide), hB ⟨6, by decide⟩ (by decide),
        hB ⟨7, by decide⟩ (by decide), hB ⟨10, by decide⟩ (by decide),
        hB ⟨12, by decide⟩ (by decide), hB ⟨14, by decide⟩ (by decide)]
    rfl
  rcases g with ⟨p, e, c⟩
  match c with
  | ⟨0, _⟩ => rcases bin_anc_ok_c0 p e hOk with h | h <;> [exact Or.inl h; exact Or.inr (Or.inl h)]
  | ⟨1, _⟩ => rw [bin_anc_ok_c1 p e] at hOk; cases hOk
  | ⟨2, _⟩ =>
    by_cases he : e.val < 4
    · have hf := bin_anc_ok_c2a p ⟨e.val, he⟩
      rw [hf] at hOk; cases hOk
    · have hEq : e = ⟨(e.val - 4) + 4, by omega⟩ := Fin.ext (by dsimp; omega)
      have hf := bin_anc_ok_c2b p ⟨e.val - 4, by omega⟩
      rw [← hEq] at hf; rw [hf] at hOk; cases hOk
  | ⟨3, _⟩ => exact Or.inr (Or.inr (bin_anc_ok_c3 p e hOk))
  | ⟨4, _⟩ =>
    by_cases he : e.val < 4
    · have hf := bin_anc_ok_c4a p ⟨e.val, he⟩
      rw [hf] at hOk; cases hOk
    · have hEq : e = ⟨(e.val - 4) + 4, by omega⟩ := Fin.ext (by dsimp; omega)
      have hf := bin_anc_ok_c4b p ⟨e.val - 4, by omega⟩
      rw [← hEq] at hf; rw [hf] at hOk; cases hOk
  | ⟨5, _⟩ => rw [bin_anc_ok_c5 p e] at hOk; cases hOk

private theorem canon_bin_gate_unique (c0 : Fin 24 → Bool) (h : isBinGateMatch wf4Id c0 = true) :
    uniqueBinGateG c0 = some wf4Id := by
  refine (uniqueBinGateG_eq_some_iff c0 wf4Id).mpr ⟨h, fun g hg => ?_⟩
  simp only [isBinGateMatch, Bool.and_eq_true] at h hg
  obtain ⟨⟨hA0, hOut0⟩, _⟩ := h
  obtain ⟨⟨hAg, hOutg⟩, hRg⟩ := hg
  rw [fs_allPred24_eq_true_iff] at hA0 hOut0 hAg hOutg
  have hIdPerm : ∀ x, wf4Perm wf4Id x = x := fs_wf4Perm_id
  have hC0A : ∀ i, canonBinAnchor i = true → c0 i = true := fun i hi => by
    have h1 := hA0 i; rw [hIdPerm] at h1; simp [hi] at h1; exact h1
  have hC0Out : ∀ i, c0 i = true → canonBinAnchor i = true ∨ isInQ canonA canonB i = true ∨ isInP canonA canonB i = true := fun i hi => by
    have h1 := hOut0 i; rw [hIdPerm] at h1; simp [hi] at h1; tauto
  have hNot13 : canonBinAnchor ⟨13, by decide⟩ = false ∧ isInQ canonA canonB ⟨13, by decide⟩ = false ∧
      isInP canonA canonB ⟨13, by decide⟩ = false := by decide
  have hNot15 : canonBinAnchor ⟨15, by decide⟩ = false ∧ isInQ canonA canonB ⟨15, by decide⟩ = false ∧
      isInP canonA canonB ⟨15, by decide⟩ = false := by decide
  have h13 : c0 ⟨13, by decide⟩ = false := by
    cases hc : c0 ⟨13, by decide⟩ with
    | false => rfl
    | true => rcases hC0Out _ hc with h1 | h2 | h3 <;> simp_all
  have h15 : c0 ⟨15, by decide⟩ = false := by
    cases hc : c0 ⟨15, by decide⟩ with
    | false => rfl
    | true => rcases hC0Out _ hc with h1 | h2 | h3 <;> simp_all
  have hPOnly : ∀ i : Fin 24, isInP canonA canonB i = true →
      i = ⟨20, by decide⟩ ∨ i = ⟨21, by decide⟩ ∨ i = ⟨22, by decide⟩ ∨ i = ⟨23, by decide⟩ := by decide
  have hPFalse : ∀ i : Fin 24, isInP canonA canonB i = false →
      (i == ⟨20, by decide⟩ || i == ⟨21, by decide⟩) = false ∧
      (i == ⟨22, by decide⟩ || i == ⟨23, by decide⟩) = false := by decide
  have hFwd : ∀ i, canonBinAnchor i = true →
      canonBinAnchor (wf4Perm g i) = true ∨ isInQ canonA canonB (wf4Perm g i) = true ∨ isInP canonA canonB (wf4Perm g i) = true := by
    intro i hi
    have h1 := hAg i; simp [hi] at h1
    exact hC0Out (wf4Perm g i) h1
  have hBwd : ∀ i, canonBinAnchor i = true →
      canonBinAnchor (wf4PermInv g i) = true ∨ isInQ canonA canonB (wf4PermInv g i) = true ∨ isInP canonA canonB (wf4PermInv g i) = true := by
    intro i hi
    have h1 := hOutg (wf4PermInv g i)
    rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2, hC0A i hi] at h1
    simp at h1; tauto
  rcases bin_anchor_survivors_three g hFwd hBwd with rfl | rfl | rfl
  · rfl
  · -- g = (5, 0, 0): g(P(0,1)) = {12, 13, 14, 15}, where 12,14 ∈ A_bin (true) and 13,15 ∉ A_bin ∪ Q ∪ P (false) ⇒ r = 2!
    have hPerm : wf4Perm (⟨5, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩) ⟨20, by decide⟩ = ⟨12, by decide⟩ ∧
                 wf4Perm (⟨5, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩) ⟨21, by decide⟩ = ⟨14, by decide⟩ ∧
                 wf4Perm (⟨5, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩) ⟨22, by decide⟩ = ⟨13, by decide⟩ ∧
                 wf4Perm (⟨5, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩) ⟨23, by decide⟩ = ⟨15, by decide⟩ := by decide
    have hEqP : ∀ i : Fin 24, (isInP canonA canonB i && c0 (wf4Perm (⟨5, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩) i)) =
        (i == ⟨20, by decide⟩ || i == ⟨21, by decide⟩) := by
      intro i
      cases hp : isInP canonA canonB i with
      | false => rw [Bool.false_and, (hPFalse i hp).1]
      | true =>
        rcases hPOnly i hp with rfl | rfl | rfl | rfl
        · rw [hPerm.1, hC0A ⟨12, by decide⟩ (by decide)]; rfl
        · rw [hPerm.2.1, hC0A ⟨14, by decide⟩ (by decide)]; rfl
        · rw [hPerm.2.2.1, h13]; rfl
        · rw [hPerm.2.2.2, h15]; rfl
    rw [fs_countPred24_congr _ _ hEqP] at hRg
    exact absurd hRg (by decide)
  · -- g = (5, 3, 3): g(P(0,1)) = {13, 15, 12, 14}, same exact r = 2 contradiction!
    have hPerm : wf4Perm (⟨5, by decide⟩, ⟨3, by decide⟩, ⟨3, by decide⟩) ⟨20, by decide⟩ = ⟨13, by decide⟩ ∧
                 wf4Perm (⟨5, by decide⟩, ⟨3, by decide⟩, ⟨3, by decide⟩) ⟨21, by decide⟩ = ⟨15, by decide⟩ ∧
                 wf4Perm (⟨5, by decide⟩, ⟨3, by decide⟩, ⟨3, by decide⟩) ⟨22, by decide⟩ = ⟨12, by decide⟩ ∧
                 wf4Perm (⟨5, by decide⟩, ⟨3, by decide⟩, ⟨3, by decide⟩) ⟨23, by decide⟩ = ⟨14, by decide⟩ := by decide
    have hEqP : ∀ i : Fin 24, (isInP canonA canonB i && c0 (wf4Perm (⟨5, by decide⟩, ⟨3, by decide⟩, ⟨3, by decide⟩) i)) =
        (i == ⟨22, by decide⟩ || i == ⟨23, by decide⟩) := by
      intro i
      cases hp : isInP canonA canonB i with
      | false => rw [Bool.false_and, (hPFalse i hp).2]
      | true =>
        rcases hPOnly i hp with rfl | rfl | rfl | rfl
        · rw [hPerm.1, h13]; rfl
        · rw [hPerm.2.1, h15]; rfl
        · rw [hPerm.2.2.1, hC0A ⟨12, by decide⟩ (by decide)]; rfl
        · rw [hPerm.2.2.2, hC0A ⟨14, by decide⟩ (by decide)]; rfl
    rw [fs_countPred24_congr _ _ hEqP] at hRg
    exact absurd hRg (by decide)

private theorem isBinGateMatch_preserved_by_QP_equiv (c0 : Fin 24 → Bool) (h : isBinGateMatch wf4Id c0 = true)
    (e : Fin 24 ≃ Fin 24)
    (_heQ : ∀ i, isInQ canonA canonB (e i) = isInQ canonA canonB i)
    (heP : ∀ i, isInP canonA canonB (e i) = isInP canonA canonB i)
    (heOut : ∀ i, isInQ canonA canonB i = false → isInP canonA canonB i = false → e i = i) :
    isBinGateMatch wf4Id (fun i => c0 (e i)) = true := by
  have hAncDisj : ∀ i, canonBinAnchor i = true → isInQ canonA canonB i = false ∧ isInP canonA canonB i = false := by decide
  have hOutFix : ∀ i, canonBinAnchor i = true → e i = i := fun i hi => heOut i (hAncDisj i hi).1 (hAncDisj i hi).2
  simp only [isBinGateMatch, fs_wf4Perm_id, Bool.and_eq_true] at h ⊢
  obtain ⟨⟨hA, hOut⟩, hR⟩ := h
  refine ⟨⟨?_, ?_⟩, ?_⟩
  · rw [fs_allPred24_eq_true_iff] at hA ⊢; intro i
    by_cases hi : canonBinAnchor i = true
    · rw [hOutFix i hi]; exact hA i
    · simp [Bool.eq_false_iff.mpr hi]
  · rw [fs_allPred24_eq_true_iff] at hOut ⊢; intro i
    by_cases hq : isInQ canonA canonB i = true
    · simp [hq]
    · by_cases hp : isInP canonA canonB i = true
      · simp [hp]
      · rw [heOut i (Bool.eq_false_iff.mpr hq) (Bool.eq_false_iff.mpr hp)]; exact hOut i
  · rw [fs_countPred24_congr _ (fun i => isInP canonA canonB (e i) && c0 (e i)) (fun i => by rw [heP]),
        fs_countPred24_comp_equiv e (fun i => isInP canonA canonB i && c0 i)]; exact hR

private theorem canonBinStep_laws (c0 : Fin 24 → Bool) (h : isBinGateMatch wf4Id c0 = true) :
    isBinGateMatch wf4Id (canonBinStep c0) = true ∧
    isBinGateMatch wf4Id (canonBinStepInv c0) = true ∧
    canonBinStepInv (canonBinStep c0) = c0 ∧
    canonBinStep (canonBinStepInv c0) = c0 ∧
    countOccBin (canonBinStep c0) = countOccBin c0 := by
  have hCanonPerp : (∀ p q : Fin 24, isPerpQ canonA canonB (rotP canonA canonB p) (rotQ canonA canonB q) = isPerpQ canonA canonB p q) ∧
      (∀ p q : Fin 24, isPerpQ canonA canonB p (rotQ canonA canonB (rotQ canonA canonB q)) = isPerpQ canonA canonB p q) ∧
      (∀ p : Fin 24, isInP canonA canonB p = true →
        rotQPEquiv canonA canonB p = rotP canonA canonB p ∧
        (rotQPEquiv canonA canonB).symm p = rotPInv canonA canonB p ∧
        rotQ2Equiv canonA canonB p = p) ∧
      (∀ q : Fin 24, isInQ canonA canonB q = true →
        rotQPEquiv canonA canonB q = rotQ canonA canonB q ∧
        (rotQPEquiv canonA canonB).symm q = rotQInv canonA canonB q) := by decide
  obtain ⟨hQ2Q, hQ2P, hQ2O⟩ := fs_rotQ2_invariants canonA canonB
  obtain ⟨hQQ, hQQI, hQP, hQPI, hQO, hQIO⟩ := fs_rotQ_invariants canonA canonB
  have hQPInv : (∀ i, isInQ canonA canonB (rotQPEquiv canonA canonB i) = isInQ canonA canonB i) ∧
      (∀ i, isInQ canonA canonB ((rotQPEquiv canonA canonB).symm i) = isInQ canonA canonB i) ∧
      (∀ i, isInP canonA canonB (rotQPEquiv canonA canonB i) = isInP canonA canonB i) ∧
      (∀ i, isInP canonA canonB ((rotQPEquiv canonA canonB).symm i) = isInP canonA canonB i) ∧
      (∀ i, isInQ canonA canonB i = false → isInP canonA canonB i = false → rotQPEquiv canonA canonB i = i) ∧
      (∀ i, isInQ canonA canonB i = false → isInP canonA canonB i = false → (rotQPEquiv canonA canonB).symm i = i) := by
    decide
  have hRpres : ∀ (e : Fin 24 ≃ Fin 24), (∀ i, isInP canonA canonB (e i) = isInP canonA canonB i) →
      countPred24 (fun i => isInP canonA canonB i && c0 (e i)) =
        countPred24 (fun i => isInP canonA canonB i && c0 i) := fun e heP => by
    rw [fs_countPred24_congr _ (fun i => isInP canonA canonB (e i) && c0 (e i)) (fun i => by rw [heP])]
    exact fs_countPred24_comp_equiv e (fun i => isInP canonA canonB i && c0 i)
  by_cases hr0 : countPred24 (fun i => isInP canonA canonB i && c0 i) = 0
  · refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · simp only [canonBinStep, hr0, ↓reduceIte]
      exact isBinGateMatch_preserved_by_QP_equiv c0 h (rotQ2Equiv canonA canonB).symm hQ2Q hQ2P hQ2O
    · simp only [canonBinStepInv, hr0, ↓reduceIte]
      exact isBinGateMatch_preserved_by_QP_equiv c0 h (rotQ2Equiv canonA canonB) hQ2Q hQ2P hQ2O
    · simp only [canonBinStep, canonBinStepInv, hr0, hRpres (rotQ2Equiv canonA canonB).symm hQ2P, ↓reduceIte]
      funext i; exact congrArg c0 (rotQ_pow4 canonA canonB i)
    · simp only [canonBinStep, canonBinStepInv, hr0, hRpres (rotQ2Equiv canonA canonB) hQ2P, ↓reduceIte]
      funext i; exact congrArg c0 (rotQ_pow4 canonA canonB i)
    · simp only [canonBinStep, hr0, ↓reduceIte]; exact fs_countPred24_comp_equiv (rotQ2Equiv canonA canonB).symm c0
  · by_cases hr4 : countPred24 (fun i => isInP canonA canonB i && c0 i) = 4
    · have h40 : (4 : Nat) ≠ 0 := by decide
      have hStep4 : canonBinStep c0 = fun i => c0 ((rotQEquiv canonA canonB).symm i) := by
        simp only [canonBinStep, hr4, h40, ↓reduceIte]
      have hStep4Inv : canonBinStepInv c0 = fun i => c0 (rotQEquiv canonA canonB i) := by
        simp only [canonBinStepInv, hr4, h40, ↓reduceIte]
      refine ⟨?_, ?_, ?_, ?_, ?_⟩
      · rw [hStep4]
        exact isBinGateMatch_preserved_by_QP_equiv c0 h (rotQEquiv canonA canonB).symm hQQI hQPI hQIO
      · rw [hStep4Inv]
        exact isBinGateMatch_preserved_by_QP_equiv c0 h (rotQEquiv canonA canonB) hQQ hQP hQO
      · rw [hStep4]; unfold canonBinStepInv
        rw [hRpres (rotQEquiv canonA canonB).symm hQPI]
        simp only [hr4, h40, ↓reduceIte]
        funext i; exact congrArg c0 ((rotQEquiv canonA canonB).symm_apply_apply i)
      · rw [hStep4Inv]; unfold canonBinStep
        rw [hRpres (rotQEquiv canonA canonB) hQP]
        simp only [hr4, h40, ↓reduceIte]
        funext i; exact congrArg c0 ((rotQEquiv canonA canonB).apply_symm_apply i)
      · rw [hStep4]; exact fs_countPred24_comp_equiv (rotQEquiv canonA canonB).symm c0
    · cases hpBar : uniquePred24 (fun i => isInP canonA canonB i && c0 i) with
      | none =>
        have hS1 : canonBinStep c0 = c0 := by simp only [canonBinStep, hr0, hr4, hpBar, ↓reduceIte]
        have hS2 : canonBinStepInv c0 = c0 := by simp only [canonBinStepInv, hr0, hr4, hpBar, ↓reduceIte]
        simp only [hS1, hS2, h, and_self]
      | some pBar =>
        cases hqIn : uniquePred24 (fun i => isInQ canonA canonB i && c0 i) with
        | none =>
          have hS1 : canonBinStep c0 = c0 := by simp only [canonBinStep, hr0, hr4, hpBar, hqIn, ↓reduceIte]
          have hS2 : canonBinStepInv c0 = c0 := by simp only [canonBinStepInv, hr0, hr4, hpBar, hqIn, ↓reduceIte]
          simp only [hS1, hS2, h, and_self]
        | some qIn =>
          have hpInP : isInP canonA canonB pBar = true := ((Bool.and_eq_true _ _).mp ((fs_uniquePred24_eq_some_iff _ pBar).mp hpBar).1).1
          have hqInQ : isInQ canonA canonB qIn = true := ((Bool.and_eq_true _ _).mp ((fs_uniquePred24_eq_some_iff _ qIn).mp hqIn).1).1
          by_cases hPerp : isPerpQ canonA canonB pBar qIn = true
          · have hP1 : uniquePred24 (fun i => isInP canonA canonB i && c0 ((rotQPEquiv canonA canonB).symm i)) =
                some (rotQPEquiv canonA canonB pBar) := by
              rw [fs_uniquePred24_congr _ (fun i => isInP canonA canonB ((rotQPEquiv canonA canonB).symm i) &&
                  c0 ((rotQPEquiv canonA canonB).symm i)) (fun i => by rw [hQPInv.2.2.2.1]),
                  fs_uniquePred24_comp_equiv (rotQPEquiv canonA canonB) (fun i => isInP canonA canonB i && c0 i), hpBar]; rfl
            have hQ1 : uniquePred24 (fun i => isInQ canonA canonB i && c0 ((rotQPEquiv canonA canonB).symm i)) =
                some (rotQPEquiv canonA canonB qIn) := by
              rw [fs_uniquePred24_congr _ (fun i => isInQ canonA canonB ((rotQPEquiv canonA canonB).symm i) &&
                  c0 ((rotQPEquiv canonA canonB).symm i)) (fun i => by rw [hQPInv.2.1]),
                  fs_uniquePred24_comp_equiv (rotQPEquiv canonA canonB) (fun i => isInQ canonA canonB i && c0 i), hqIn]; rfl
            have hP2 : uniquePred24 (fun i => isInP canonA canonB i && c0 (rotQPEquiv canonA canonB i)) =
                some ((rotQPEquiv canonA canonB).symm pBar) := by
              rw [fs_uniquePred24_congr _ (fun i => isInP canonA canonB (rotQPEquiv canonA canonB i) &&
                  c0 (rotQPEquiv canonA canonB i)) (fun i => by rw [hQPInv.2.2.1]),
                  fs_uniquePred24_comp_equiv_fwd (rotQPEquiv canonA canonB) (fun i => isInP canonA canonB i && c0 i), hpBar]; rfl
            have hQ2 : uniquePred24 (fun i => isInQ canonA canonB i && c0 (rotQPEquiv canonA canonB i)) =
                some ((rotQPEquiv canonA canonB).symm qIn) := by
              rw [fs_uniquePred24_congr _ (fun i => isInQ canonA canonB (rotQPEquiv canonA canonB i) &&
                  c0 (rotQPEquiv canonA canonB i)) (fun i => by rw [hQPInv.1]),
                  fs_uniquePred24_comp_equiv_fwd (rotQPEquiv canonA canonB) (fun i => isInQ canonA canonB i && c0 i), hqIn]; rfl
            have hPerp1 : isPerpQ canonA canonB (rotQPEquiv canonA canonB pBar) (rotQPEquiv canonA canonB qIn) = true := by
              rw [(hCanonPerp.2.2.1 pBar hpInP).1, (hCanonPerp.2.2.2 qIn hqInQ).1, hCanonPerp.1]; exact hPerp
            have hPerp2 : isPerpQ canonA canonB ((rotQPEquiv canonA canonB).symm pBar) ((rotQPEquiv canonA canonB).symm qIn) = true := by
              rw [(hCanonPerp.2.2.1 pBar hpInP).2.1, (hCanonPerp.2.2.2 qIn hqInQ).2,
                  ← hCanonPerp.1, rotP_inv_right, rotQ_inv_right]; exact hPerp
            refine ⟨?_, ?_, ?_, ?_, ?_⟩
            · simp only [canonBinStep, hr0, hr4, hpBar, hqIn, hPerp, ↓reduceIte]
              exact isBinGateMatch_preserved_by_QP_equiv c0 h (rotQPEquiv canonA canonB).symm
                hQPInv.2.1 hQPInv.2.2.2.1 hQPInv.2.2.2.2.2
            · simp only [canonBinStepInv, hr0, hr4, hpBar, hqIn, hPerp, ↓reduceIte]
              exact isBinGateMatch_preserved_by_QP_equiv c0 h (rotQPEquiv canonA canonB)
                hQPInv.1 hQPInv.2.2.1 hQPInv.2.2.2.2.1
            · simp only [canonBinStep, canonBinStepInv, hr0, hr4, hRpres (rotQPEquiv canonA canonB).symm hQPInv.2.2.2.1,
                hpBar, hqIn, hPerp, hP1, hQ1, hPerp1, ↓reduceIte]
              funext i; exact congrArg c0 ((rotQPEquiv canonA canonB).symm_apply_apply i)
            · simp only [canonBinStep, canonBinStepInv, hr0, hr4, hRpres (rotQPEquiv canonA canonB) hQPInv.2.2.1,
                hpBar, hqIn, hPerp, hP2, hQ2, hPerp2, ↓reduceIte]
              funext i; exact congrArg c0 ((rotQPEquiv canonA canonB).apply_symm_apply i)
            · simp only [canonBinStep, hr0, hr4, hpBar, hqIn, hPerp, ↓reduceIte]
              exact fs_countPred24_comp_equiv (rotQPEquiv canonA canonB).symm c0
          · have hPerpF : isPerpQ canonA canonB pBar qIn = false := Bool.eq_false_iff.mpr hPerp
            have hP1 : uniquePred24 (fun i => isInP canonA canonB i && c0 ((rotQ2Equiv canonA canonB).symm i)) =
                some (rotQ2Equiv canonA canonB pBar) := by
              rw [fs_uniquePred24_congr _ (fun i => isInP canonA canonB ((rotQ2Equiv canonA canonB).symm i) &&
                  c0 ((rotQ2Equiv canonA canonB).symm i))
                    (fun i => by rw [show isInP canonA canonB ((rotQ2Equiv canonA canonB).symm i) = isInP canonA canonB i from hQ2P i]),
                  fs_uniquePred24_comp_equiv (rotQ2Equiv canonA canonB) (fun i => isInP canonA canonB i && c0 i), hpBar]; rfl
            have hQ1 : uniquePred24 (fun i => isInQ canonA canonB i && c0 ((rotQ2Equiv canonA canonB).symm i)) =
                some (rotQ2Equiv canonA canonB qIn) := by
              rw [fs_uniquePred24_congr _ (fun i => isInQ canonA canonB ((rotQ2Equiv canonA canonB).symm i) &&
                  c0 ((rotQ2Equiv canonA canonB).symm i))
                    (fun i => by rw [show isInQ canonA canonB ((rotQ2Equiv canonA canonB).symm i) = isInQ canonA canonB i from hQ2Q i]),
                  fs_uniquePred24_comp_equiv (rotQ2Equiv canonA canonB) (fun i => isInQ canonA canonB i && c0 i), hqIn]; rfl
            have hP2 : uniquePred24 (fun i => isInP canonA canonB i && c0 (rotQ2Equiv canonA canonB i)) =
                some (rotQ2Equiv canonA canonB pBar) := hP1
            have hQ2 : uniquePred24 (fun i => isInQ canonA canonB i && c0 (rotQ2Equiv canonA canonB i)) =
                some (rotQ2Equiv canonA canonB qIn) := hQ1
            have hPerp1 : isPerpQ canonA canonB (rotQ2Equiv canonA canonB pBar) (rotQ2Equiv canonA canonB qIn) = false := by
              rw [(hCanonPerp.2.2.1 pBar hpInP).2.2]
              change isPerpQ canonA canonB pBar (rotQ canonA canonB (rotQ canonA canonB qIn)) = false
              rw [hCanonPerp.2.1]; exact hPerpF
            refine ⟨?_, ?_, ?_, ?_, ?_⟩
            · simp only [canonBinStep, hr0, hr4, hpBar, hqIn, hPerpF, Bool.false_eq_true, ↓reduceIte]
              exact isBinGateMatch_preserved_by_QP_equiv c0 h (rotQ2Equiv canonA canonB).symm hQ2Q hQ2P hQ2O
            · simp only [canonBinStepInv, hr0, hr4, hpBar, hqIn, hPerpF, Bool.false_eq_true, ↓reduceIte]
              exact isBinGateMatch_preserved_by_QP_equiv c0 h (rotQ2Equiv canonA canonB) hQ2Q hQ2P hQ2O
            · simp only [canonBinStep, canonBinStepInv, hr0, hr4, hRpres (rotQ2Equiv canonA canonB).symm hQ2P,
                hpBar, hqIn, hPerpF, hP1, hQ1, hPerp1, Bool.false_eq_true, ↓reduceIte]
              funext i; exact congrArg c0 (rotQ_pow4 canonA canonB i)
            · simp only [canonBinStep, canonBinStepInv, hr0, hr4, hRpres (rotQ2Equiv canonA canonB) hQ2P,
                hpBar, hqIn, hPerpF, hP2, hQ2, hPerp1, Bool.false_eq_true, ↓reduceIte]
              funext i; exact congrArg c0 (rotQ_pow4 canonA canonB i)
            · simp only [canonBinStep, hr0, hr4, hpBar, hqIn, hPerpF, Bool.false_eq_true, ↓reduceIte]
              exact fs_countPred24_comp_equiv (rotQ2Equiv canonA canonB).symm c0

/-- Concrete pure-binary (`Bool`) gate witnesses for `localBin2`:
    `0-R` wire (`slotEPos ↦ slotENeg`), `4-R` turner (`slotEPos ↦ slotNNeg`, mirror twin `↦ slotNPos`),
    and `1-R` Morita RE (`pBar = 20`, perp arrival `slotNPos (8) ↦ slotEPos (4)` while rotating bar `20 ↦ 21`, `rotP 0 1 20 = 21`). -/
def binWireWitness : Fin 24 → Bool := fun i => canonBinAnchor i || (i == slotEPos)
def binTurnWitness : Fin 24 → Bool := fun i => canonBinAnchor i || isInP canonA canonB i || (i == slotEPos)
def binREWitness   : Fin 24 → Bool := fun i => canonBinAnchor i || (i == ⟨20, by decide⟩) || (i == slotNPos)

/-- **Headline Theorem 4 (Open Problem 2a — Absolute Minimum `|Σ| = 2` Pure Binary Full-`W(F_4)` Homogeneous Reversible CA):**
    Over the minimal 2-symbol alphabet `Bool` (`|Σ| = 2`), using the 6-port binary anchor
    `canonBinAnchor = {2, 6, 7, 10, 12, 14}`:
    1. Exact unconditional two-sided bijectivity across ALL `2^24` binary cell states.
    2. **Unconditional `1,152`-element `W(F_4)`-equivariance** (`∀ g : WF4Elem`, proper AND improper!).
    3. Exact `N_occ` conservation (`countOccBin (localBin2 cell) = countOccBin cell`).
    4. Quiescent stationarity (`localBin2 (fun _ => false) = fun _ => false`).
    5. Concrete certified binary gate actions: `0-R` wire (`4 ↦ 5`), `4-R` turner (`4 ↦ 9`),
       `wf4Parity` mirror-reflected `4-R` turner (`4 ↦ 8`), and `1-R` Morita RE (`8 ↦ 4` with bar
       flip `20 ↦ rotP 0 1 20`).
    6. Global infinite-`{3,4,3,4}` Coxeter PCA bijectivity (`Function.Bijective (globalPCA coxeterStep localBin2)`). -/
theorem thm_op2_binary_min_state_full_wf4_rule :
    (∀ cell : Fin 24 → Bool, localBin2Inv (localBin2 cell) = cell) ∧
    (∀ cell : Fin 24 → Bool, localBin2 (localBin2Inv cell) = cell) ∧
    (∀ (g : WF4Elem) (cell : Fin 24 → Bool),
      actBin2 g (localBin2 cell) = localBin2 (actBin2 g cell)) ∧
    (∀ cell : Fin 24 → Bool, countOccBin (localBin2 cell) = countOccBin cell) ∧
    (localBin2 (fun _ => false) = fun _ => false) ∧
    (localBin2 binWireWitness slotENeg = true ∧
     localBin2 binTurnWitness slotNNeg = true ∧
     localBin2 (actBin2 wf4Parity binTurnWitness) slotNPos = true ∧
     localBin2 binREWitness slotEPos = true ∧
     localBin2 binREWitness (rotP canonA canonB ⟨20, by decide⟩) = true) ∧
    Function.Bijective (globalPCA coxeterStep localBin2) := by
  have hInvL : ∀ cell : Fin 24 → Bool, localBin2Inv (localBin2 cell) = cell := by
    intro cell
    cases hu : uniqueBinGateG cell with
    | none => simp only [localBin2, localBin2Inv, hu]
    | some g =>
      have hgMatch : isBinGateMatch g cell = true := ((uniqueBinGateG_eq_some_iff cell g).mp hu).1
      set c0 := actBin2 (wf4Inv g) cell
      have hc0Match : isBinGateMatch wf4Id c0 = true := by
        unfold c0
        rw [isBinGateMatch_actBin2, fs_wf4Inv_inv, fs_wf4Mul_id_right]; exact hgMatch
      obtain ⟨hStepMatch, _, hStepInvL, _, _⟩ := canonBinStep_laws c0 hc0Match
      have hUniqOut : uniqueBinGateG (actBin2 g (canonBinStep c0)) = some g := by
        rw [uniqueBinGateG_equivariant g, canon_bin_gate_unique (canonBinStep c0) hStepMatch]
        simp [fs_wf4Mul_id_right]
      simp only [localBin2, localBin2Inv, hu]
      change localBin2Inv (actBin2 g (canonBinStep c0)) = cell
      unfold localBin2Inv
      rw [hUniqOut]; dsimp only
      rw [← fs_actBin2_mul, fs_wf4Mul_inv_left, fs_actBin2_id, hStepInvL]
      unfold c0; rw [← fs_actBin2_mul, fs_wf4Mul_inv_right, fs_actBin2_id]
  have hInvR : ∀ cell : Fin 24 → Bool, localBin2 (localBin2Inv cell) = cell := by
    intro cell
    cases hu : uniqueBinGateG cell with
    | none => simp only [localBin2, localBin2Inv, hu]
    | some g =>
      have hgMatch : isBinGateMatch g cell = true := ((uniqueBinGateG_eq_some_iff cell g).mp hu).1
      set c0 := actBin2 (wf4Inv g) cell
      have hc0Match : isBinGateMatch wf4Id c0 = true := by
        unfold c0
        rw [isBinGateMatch_actBin2, fs_wf4Inv_inv, fs_wf4Mul_id_right]; exact hgMatch
      obtain ⟨_, hInvMatch, _, hStepInvR, _⟩ := canonBinStep_laws c0 hc0Match
      have hUniqOut : uniqueBinGateG (actBin2 g (canonBinStepInv c0)) = some g := by
        rw [uniqueBinGateG_equivariant g, canon_bin_gate_unique (canonBinStepInv c0) hInvMatch]
        simp [fs_wf4Mul_id_right]
      simp only [localBin2Inv, hu]
      change localBin2 (actBin2 g (canonBinStepInv c0)) = cell
      unfold localBin2
      rw [hUniqOut]; dsimp only
      rw [← fs_actBin2_mul, fs_wf4Mul_inv_left, fs_actBin2_id, hStepInvR]
      unfold c0; rw [← fs_actBin2_mul, fs_wf4Mul_inv_right, fs_actBin2_id]
  have hEqv : ∀ (h : WF4Elem) (cell : Fin 24 → Bool),
      actBin2 h (localBin2 cell) = localBin2 (actBin2 h cell) := by
    intro h cell
    unfold localBin2
    rw [uniqueBinGateG_equivariant h cell]
    cases uniqueBinGateG cell with
    | none => rfl
    | some g =>
      simp only [Option.map_some]
      rw [← fs_actBin2_mul, ← fs_actBin2_mul, fs_wf4Inv_mul, fs_wf4Mul_assoc,
          fs_wf4Mul_inv_left, fs_wf4Mul_id_right]
  have hCons : ∀ cell : Fin 24 → Bool, countOccBin (localBin2 cell) = countOccBin cell := by
    intro cell
    cases hu : uniqueBinGateG cell with
    | none => simp only [localBin2, hu]
    | some g =>
      have hgMatch : isBinGateMatch g cell = true := ((uniqueBinGateG_eq_some_iff cell g).mp hu).1
      set c0 := actBin2 (wf4Inv g) cell
      have hc0Match : isBinGateMatch wf4Id c0 = true := by
        unfold c0; rw [isBinGateMatch_actBin2, fs_wf4Inv_inv, fs_wf4Mul_id_right]; exact hgMatch
      have hActCnt : ∀ (u : WF4Elem) (c : Fin 24 → Bool), countOccBin (actBin2 u c) = countOccBin c := fun u c =>
        fs_countPred24_comp_equiv (wf4Equiv u).symm c
      simp only [localBin2, hu]
      rw [hActCnt g, (canonBinStep_laws c0 hc0Match).2.2.2.2, hActCnt (wf4Inv g)]
  have hQuiesc : localBin2 (fun _ => false) = fun _ => false := by
    have hNone : uniqueBinGateG (fun _ => false) = none := by
      cases hu : uniqueBinGateG (fun _ => false) with
      | none => rfl
      | some g =>
        have hg := ((uniqueBinGateG_eq_some_iff _ g).mp hu).1
        simp only [isBinGateMatch, Bool.and_eq_true] at hg
        have hA := (fs_allPred24_eq_true_iff _).mp hg.1.1 ⟨2, by decide⟩
        exact absurd hA (by decide)
    simp [localBin2, hNone]
  have hEvalCanon : ∀ c0 : Fin 24 → Bool, isBinGateMatch wf4Id c0 = true → localBin2 c0 = canonBinStep c0 := by
    intro c0 hc0
    unfold localBin2
    rw [canon_bin_gate_unique c0 hc0]; dsimp only
    rw [show wf4Inv wf4Id = wf4Id by decide, fs_actBin2_id, fs_actBin2_id]
  have hWWire : localBin2 binWireWitness slotENeg = true := by
    rw [hEvalCanon binWireWitness (by decide)]; decide
  have hWTurn : localBin2 binTurnWitness slotNNeg = true := by
    rw [hEvalCanon binTurnWitness (by decide)]; decide
  have hWMirror : localBin2 (actBin2 wf4Parity binTurnWitness) slotNPos = true := by
    rw [← hEqv wf4Parity binTurnWitness]
    unfold actBin2
    rw [show wf4PermInv wf4Parity slotNPos = slotNNeg by decide]
    exact hWTurn
  have hWRE1 : localBin2 binREWitness slotEPos = true := by
    rw [hEvalCanon binREWitness (by decide)]; decide
  have hWRE2 : localBin2 binREWitness (rotP canonA canonB ⟨20, by decide⟩) = true := by
    rw [hEvalCanon binREWitness (by decide)]; decide
  have hStepInvol : ∀ w s, coxeterStep (coxeterStep w s) s = w := by
    intro w s; unfold coxeterStep
    rw [fs_mat5Mul_assoc, fs_facetRefl_invol s, fs_mat5Mul_id_right]
  have hGlob := (fs_global_pca_bijection coxeterStep localBin2 localBin2Inv
    hStepInvol hInvL hInvR).2.2.2
  exact ⟨hInvL, hInvR, hEqv, hCons, hQuiesc, ⟨hWWire, hWTurn, hWMirror, hWRE1, hWRE2⟩, hGlob⟩


/-! ## Section 4: Open Problem 2b — Purely Curved Hyperbolic Rails & Unconditional No-Horosphere Theorem -/

/-- Antipodal hyperbolic geodesic rail `antiRail a n`: alternating reflections `F_a, F_{opp(a)}, F_a, ...`. -/
def antiRail (a : Fin 24) : Nat → Mat5
  | 0 => mat5Id
  | n + 1 => mat5Mul (antiRail a n) (facetRefl (if n % 2 = 0 then a else oppSlot a))

/-- Exact transport power `k_a^n` (`k_a = F_a Z`). -/
def transportPow (a : Fin 24) : Nat → Mat5
  | 0 => mat5Id
  | n + 1 => mat5Mul (transportPow a n) (transport a)

/-- Obtuse `dot4 = -1` curved rail alternating `F_0` and `F_6` (`M = F_0 F_6`, `H_2 = 2, 6, 26, 102, 386, ...`). -/
def obtuseRail06 : Nat → Mat5
  | 0 => mat5Id
  | n + 1 => mat5Mul (obtuseRail06 n) (facetRefl (if n % 2 = 0 then ⟨0, by decide⟩ else ⟨6, by decide⟩))

/-- Embedding of `ZSqrt2` into any commutative ring `K` with distinguished element `s : K` (`s^2 = 2`). -/
def z2Eval {K : Type} [CommRing K] (s : K) (x : ZSqrt2) : K :=
  (x.a : K) + (x.b : K) * s

/-- Matrix-vector product `(M v)_i` over `K` for `M : Mat5`. -/
def mat5VecOver {K : Type} [CommRing K] (s : K) (M : Mat5) (v : Fin 5 → K) : Fin 5 → K :=
  fun i => ∑ k : Fin 5, z2Eval s (M i k) * v k

/-- Exact Lorentzian quadratic form `2 B_K(v, v)` on `K^{4,1}` (`s^2 = 2`). -/
def twiceFormOver {K : Type} [CommRing K] (s : K) (v : Fin 5 → K) : K :=
  2 * (v 0)^2 - 2 * v 0 * v 1 + 2 * (v 1)^2 - 2 * s * v 1 * v 2 +
  2 * (v 2)^2 - 2 * v 2 * v 3 + 2 * (v 3)^2 - 2 * s * v 3 * v 4 + 2 * (v 4)^2

private theorem antiRail_eq_transportPow (a : Fin 24) (n : Nat) :
    antiRail a n = if n % 2 = 0 then transportPow a n else mat5Mul (transportPow a n) centralInversion := by
  have hZ2 := thm_central_inversion_properties.1
  induction n with
  | zero => rfl
  | succ m ih =>
    simp only [antiRail, transportPow]
    rw [ih]
    by_cases hm : m % 2 = 0
    · have hms : (m + 1) % 2 ≠ 0 := by omega
      simp only [hm, hms, ↓reduceIte, transport, facetRefl]
      rw [fs_mat5Mul_assoc, fs_mat5Mul_assoc, hZ2, fs_mat5Mul_id_right]
    · have hms : (m + 1) % 2 = 0 := by omega
      simp only [hm, hms, ↓reduceIte, transport, facetRefl]
      have hC' : mat5Mul (mat5Mul centralInversion (faceReflection (oppSlot a))) centralInversion =
          faceReflection a := by
        have h := thm_coxeter_transport_antipodal_inverse.1 (oppSlot a)
        rw [(thm_24_facets_geometry.2.1 a).1] at h
        exact h
      calc mat5Mul (mat5Mul (transportPow a m) centralInversion) (faceReflection (oppSlot a))
          = mat5Mul (mat5Mul (mat5Mul (transportPow a m) centralInversion) (faceReflection (oppSlot a)))
              (mat5Mul centralInversion centralInversion) := by rw [hZ2, fs_mat5Mul_id_right]
        _ = mat5Mul (mat5Mul (transportPow a m)
              (mat5Mul (mat5Mul centralInversion (faceReflection (oppSlot a))) centralInversion))
              centralInversion := by simp only [fs_mat5Mul_assoc]
        _ = mat5Mul (mat5Mul (transportPow a m) (faceReflection a)) centralInversion := by rw [hC']
        _ = mat5Mul (transportPow a m) (mat5Mul (faceReflection a) centralInversion) := by rw [fs_mat5Mul_assoc]

private theorem antiRail_lorentzHeight (a : Fin 24) (n : Nat) :
    lorentzHeight (antiRail a n) = lorentzHeight (transportPow a n) := by
  have hEq := antiRail_eq_transportPow a n
  rw [hEq]
  split_ifs
  · rfl
  · unfold lorentzHeight lorentzHeightZ2
    rw [fs_mat5Vec_mul, thm_central_inversion_properties.2.2.2.1]

private theorem antiRail_recurrence (a : Fin 24) (n : Nat) :
    lorentzHeight (antiRail a (n + 2)) + lorentzHeight (antiRail a n) =
      6 * lorentzHeight (antiRail a (n + 1)) := by
  rw [antiRail_lorentzHeight, antiRail_lorentzHeight, antiRail_lorentzHeight]
  have hConv := thm_bd_hyperbolic_height_convexity.2 (transportPow a (n + 1)) a
  have hStep : mat5Mul (transportPow a (n + 1)) (transport (oppSlot a)) = transportPow a n := by
    simp only [transportPow]
    rw [fs_mat5Mul_assoc, thm_coxeter_transport_antipodal_inverse.2 a, fs_mat5Mul_id_right]
  rw [hStep] at hConv
  exact hConv

private theorem antiRail_exp_growth (a : Fin 24) :
    ∀ n : Nat,
      lorentzHeight (antiRail a n) < lorentzHeight (antiRail a (n + 1)) ∧
      6 * (5 : Int) ^ n ≤ lorentzHeight (antiRail a (n + 1)) := by
  have h0 : lorentzHeight (antiRail a 0) = 2 := by
    rw [antiRail_lorentzHeight]; unfold transportPow lorentzHeight
    rw [thm_bd_twiceForm_baseCenter_and_height.2.2.2.1]; rfl
  have h1 : lorentzHeight (antiRail a 1) = 6 := by
    rw [antiRail_lorentzHeight]
    have hT : transportPow a 1 = transport a := by
      unfold transportPow; exact fs_mat5Mul_id_left (transport a)
    rw [hT]; unfold lorentzHeight; rw [thm_bd_twiceForm_baseCenter_and_height.2.2.2.2 a]; rfl
  intro n
  induction n with
  | zero => rw [h0, h1]; exact ⟨by omega, by decide⟩
  | succ k ih =>
    have hRec := antiRail_recurrence a k
    obtain ⟨hLt, hGe⟩ := ih
    have hStep : lorentzHeight (antiRail a (k + 1 + 1)) =
        6 * lorentzHeight (antiRail a (k + 1)) - lorentzHeight (antiRail a k) := by
      have hEq : k + 1 + 1 = k + 2 := rfl
      rw [hEq]; linarith
    have hPos5 : (0 : Int) < (5 : Int) ^ k := pow_pos (by decide) k
    refine ⟨by linarith, ?_⟩
    have hPow : (5 : Int) ^ (k + 1) = 5 * (5 : Int) ^ k := by ring
    rw [hPow]
    nlinarith

private theorem f0f3_no_null_fixed_vector
    {K : Type} [CommRing K] [LinearOrder K] [IsStrictOrderedRing K]
    (s : K) (hs : s ^ 2 = 2) :
    ∀ v : Fin 5 → K,
      mat5VecOver s (mat5Mul (facetRefl ⟨0, by decide⟩) (facetRefl ⟨3, by decide⟩)) v = v →
      twiceFormOver s v = 0 →
      ∀ i : Fin 5, v i = 0 := by
  let M : Mat5 := mat5Mul (facetRefl ⟨0, by decide⟩) (facetRefl ⟨3, by decide⟩)
  have hRow3 : M 3 0 = ⟨0, 0⟩ ∧ M 3 1 = ⟨0, 0⟩ ∧ M 3 2 = ⟨0, 0⟩ ∧ M 3 3 = ⟨-7, 0⟩ ∧ M 3 4 = ⟨0, 24⟩ := by decide
  have hRow4 : M 4 0 = ⟨0, 0⟩ ∧ M 4 1 = ⟨0, 0⟩ ∧ M 4 2 = ⟨0, 0⟩ ∧ M 4 3 = ⟨0, -6⟩ ∧ M 4 4 = ⟨41, 0⟩ := by decide
  intro v hFix hNull
  have h3 := congrFun hFix 3
  have h4 := congrFun hFix 4
  change ∑ k : Fin 5, z2Eval s (M 3 k) * v k = v 3 at h3
  change ∑ k : Fin 5, z2Eval s (M 4 k) * v k = v 4 at h4
  rw [Fin.sum_univ_five] at h3 h4
  simp only [hRow3.1, hRow3.2.1, hRow3.2.2.1, hRow3.2.2.2.1, hRow3.2.2.2.2,
             hRow4.1, hRow4.2.1, hRow4.2.2.1, hRow4.2.2.2.1, hRow4.2.2.2.2,
             z2Eval, Int.cast_zero, Int.cast_neg, Int.cast_ofNat, zero_mul, add_zero, zero_add] at h3 h4
  have hv4 : v 4 = 0 := by
    have hMul : 3 * s * (-8 * v 3 + 24 * s * v 4) -
                4 * (-6 * s * v 3 + 40 * v 4) =
                (72 * s ^ 2 - 160) * v 4 := by ring
    have hL1 : -8 * v 3 + 24 * s * v 4 = 0 := by linarith
    have hL2 : -6 * s * v 3 + 40 * v 4 = 0 := by linarith
    rw [hL1, hL2, hs] at hMul
    linarith
  have hv3 : v 3 = 0 := by rw [hv4] at h3; linarith
  have hSOS : (v 0)^2 + (v 0 - v 1)^2 + (v 1 - s * v 2)^2 = 0 := by
    have hEq : twiceFormOver s v = (v 0)^2 + (v 0 - v 1)^2 + (v 1 - s * v 2)^2 := by
      unfold twiceFormOver; rw [hv3, hv4]
      have hSq : (s * v 2) ^ 2 = 2 * (v 2) ^ 2 := by rw [mul_pow, hs]
      linarith [hSq]
    linarith
  have hv0 : v 0 = 0 := by
    have h0sq : (v 0) ^ 2 = 0 := by nlinarith [sq_nonneg (v 0), sq_nonneg (v 0 - v 1), sq_nonneg (v 1 - s * v 2)]
    exact sq_eq_zero_iff.mp h0sq
  have hv1 : v 1 = 0 := by
    have h1sq : (v 0 - v 1) ^ 2 = 0 := by nlinarith [sq_nonneg (v 0), sq_nonneg (v 0 - v 1), sq_nonneg (v 1 - s * v 2)]
    have hdiff : v 0 - v 1 = 0 := sq_eq_zero_iff.mp h1sq
    linarith
  have hv2 : v 2 = 0 := by
    have h2sq : (v 1 - s * v 2) ^ 2 = 0 := by nlinarith [sq_nonneg (v 0), sq_nonneg (v 0 - v 1), sq_nonneg (v 1 - s * v 2)]
    have hProd : s * v 2 = 0 := by
      have hdiff : v 1 - s * v 2 = 0 := sq_eq_zero_iff.mp h2sq
      linarith
    have hTwo : 2 * v 2 = 0 := by
      calc 2 * v 2 = s ^ 2 * v 2 := by rw [hs]
        _ = s * (s * v 2) := by ring
        _ = 0 := by rw [hProd, mul_zero]
    linarith
  intro i; fin_cases i <;> assumption

/-- **Headline Theorem 5 (Open Problem 2b — Purely Curved Hyperbolic Rails & Unconditional No-Horosphere Theorem):**
    1. Every antipodal hyperbolic rail `antiRail a n` (`a : Fin 24`) satisfies the exact Pell-Chebyshev
       recurrence `H_2(n + 2) + H_2(n) = 6 H_2(n + 1)` and strictly exponential growth
       `H_2(n + 1) ≥ 6 * 5^n` for ALL `n : Nat`.
    2. The obtuse `dot4 = -1` curved rail `obtuseRail06` (`F_0, F_6`) has exact initial heights
       `2, 6, 26, 102, 386` for `n = 0..4` and satisfies the exact cubic Cayley-Hamilton identity
       `M^3 + 15 M = 15 M^2 + I_5` (`M = F_0 F_6`).
    3. **Unconditional No-Horosphere Theorem over every ordered ring `K` containing `√2` (including `ℝ`
       and `ℚ(√2)`):** NO nonzero null vector `v : Fin 5 → K` (`twiceFormOver s v = 0`) is fixed by
       `F_0 F_3`, proving that NO horosphere centered at ANY ideal boundary point `ξ ∈ ∂ℍ^4` can be
       invariant under the hyperbolic rail!
    4. Exact off-horosphere closed curved loop `(F_4 F_20)^2 = I_5` leaving `cuspVertex`
       (`F_20 cuspVertex ≠ cuspVertex`). -/
theorem thm_op2_purely_curved_hyperbolic_rails :
    (∀ (a : Fin 24) (n : Nat),
      lorentzHeight (antiRail a (n + 2)) + lorentzHeight (antiRail a n) =
        6 * lorentzHeight (antiRail a (n + 1)) ∧
      6 * (5 : Int) ^ n ≤ lorentzHeight (antiRail a (n + 1))) ∧
    (lorentzHeight (obtuseRail06 0) = 2 ∧ lorentzHeight (obtuseRail06 1) = 6 ∧
     lorentzHeight (obtuseRail06 2) = 26 ∧ lorentzHeight (obtuseRail06 3) = 102 ∧
     lorentzHeight (obtuseRail06 4) = 386 ∧
     let M := mat5Mul (facetRefl ⟨0, by decide⟩) (facetRefl ⟨6, by decide⟩)
     let M2 := mat5Mul M M
     let M3 := mat5Mul M2 M
     ∀ i j : Fin 5,
       ZSqrt2.add (M3 i j) (ZSqrt2.scale 15 (M i j)) =
         ZSqrt2.add (ZSqrt2.scale 15 (M2 i j)) (mat5Id i j)) ∧
    (∀ (K : Type) [CommRing K] [LinearOrder K] [IsStrictOrderedRing K] (s : K),
      s ^ 2 = 2 →
      ∀ v : Fin 5 → K,
        mat5VecOver s (mat5Mul (facetRefl ⟨0, by decide⟩) (facetRefl ⟨3, by decide⟩)) v = v →
        twiceFormOver s v = 0 → ∀ i : Fin 5, v i = 0) ∧
    (let L := mat5Mul (facetRefl ⟨4, by decide⟩) (facetRefl ⟨20, by decide⟩)
     mat5Mul L L = mat5Id ∧
     mat5Vec (facetRefl ⟨20, by decide⟩) cuspVertex ≠ cuspVertex) := by
  have hObtuse : lorentzHeight (obtuseRail06 0) = 2 ∧ lorentzHeight (obtuseRail06 1) = 6 ∧
      lorentzHeight (obtuseRail06 2) = 26 ∧ lorentzHeight (obtuseRail06 3) = 102 ∧
      lorentzHeight (obtuseRail06 4) = 386 := by decide
  have hCayley : let M := mat5Mul (facetRefl ⟨0, by decide⟩) (facetRefl ⟨6, by decide⟩)
      let M2 := mat5Mul M M
      let M3 := mat5Mul M2 M
      ∀ i j : Fin 5,
        ZSqrt2.add (M3 i j) (ZSqrt2.scale 15 (M i j)) =
          ZSqrt2.add (ZSqrt2.scale 15 (M2 i j)) (mat5Id i j) := by decide
  have hLoop : let L := mat5Mul (facetRefl ⟨4, by decide⟩) (facetRefl ⟨20, by decide⟩)
      mat5Mul L L = mat5Id ∧ mat5Vec (facetRefl ⟨20, by decide⟩) cuspVertex ≠ cuspVertex := by
    refine ⟨funext fun i => funext fun j => (by decide : ∀ r c : Fin 5,
        mat5Mul (mat5Mul (facetRefl ⟨4, by decide⟩) (facetRefl ⟨20, by decide⟩))
                (mat5Mul (facetRefl ⟨4, by decide⟩) (facetRefl ⟨20, by decide⟩)) r c = mat5Id r c) i j, ?_⟩
    intro h
    exact absurd (congrFun h ⟨0, by decide⟩) (by decide)
  exact ⟨fun a n => ⟨antiRail_recurrence a n, (antiRail_exp_growth a n).2⟩,
    ⟨hObtuse.1, hObtuse.2.1, hObtuse.2.2.1, hObtuse.2.2.2.1, hObtuse.2.2.2.2, hCayley⟩,
    fun K _ _ _ s hs => f0f3_no_null_fixed_vector s hs, hLoop⟩


/-! ## Section 5: Open Problem 5 — Strict `1,152`-Element `W(F_4)`-Isotropic Kari / Directed-Snake Reduction -/

/-- Four cardinal directions of a 2D directed Wang tile set. -/
inductive Dir4 where
  | east | west | north | south
  deriving DecidableEq, Repr

/-- Directed 2D Wang tile set `T` equipped with horizontal/vertical matching predicates and snake direction. -/
structure DirectedWangTileSet (Tile : Type) where
  matchH : Tile → Tile → Bool
  matchV : Tile → Tile → Bool
  dir    : Tile → Dir4

/-- Local 3-symbol frame-anchor alphabet `{empty, ancA, ancB}` encoding a handed `k = 4` compass frame. -/
inductive FrameSym where
  | empty | ancA | ancB
  deriving DecidableEq, Repr

/-- Cell state of the strictly `1,152`-element `W(F_4)`-isotropic Kari CA on `{3,4,3,4}`. -/
structure KariCell (Tile : Type) where
  dock : Fin 24 → FrameSym
  tile : Option Tile
  bit  : Bool
  deriving DecidableEq

/-- Full `1,152`-element `W(F_4)` action on a `KariCell`: rotates the internal 24-facet frame dock. -/
def actKariCell {Tile : Type} (g : WF4Elem) (c : KariCell Tile) : KariCell Tile :=
  ⟨fun i => c.dock (wf4PermInv g i), c.tile, c.bit⟩

/-- Extract the unique handed `k = 4` frame quad `(a, b, c, d)` from `dock : Fin 24 → FrameSym`. -/
def extractFrameQuad (dock : Fin 24 → FrameSym) : Option (Fin 24 × Fin 24 × Fin 24 × Fin 24) :=
  if countPred24 (fun i => dock i == .ancA) == 1 &&
     countPred24 (fun i => dock i == .ancB) == 3 then
    match uniquePred24 (fun i => dock i == .ancA) with
    | some a =>
      match uniquePred24 (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0)),
            uniquePred24 (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1)),
            uniquePred24 (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1)) with
      | some b, some c, some d =>
        if isHandedQuad a b c d then some (a, b, c, d) else none
      | _, _, _ => none
    | none => none
  else none

/-- Exact `1,152`-element `W(F_4)`-equivariant compass ports `(qE, qW, qN, qS) ∈ Q(a, b)^4`
    extracted purely by `dot4` from a handed quad `(a, b, c, d)`:
    - `qE`: unique `q ∈ Q(a, b)` with `dot4(q, c) = +1`,
    - `qW`: unique `q ∈ Q(a, b)` with `dot4(q, c) = -1`,
    - `qN`: `oppSlot d` (`dot4(q, d) = -2`),
    - `qS`: `rotQ^2(oppSlot d)` (`dot4(q, c) = 0 ∧ dot4(q, d) = 0`). -/
def compassPort (a b c d : Fin 24) : Dir4 → Fin 24
  | .east  => findFirst24 (fun q => isInQ a b q && (dot4 (d4RootOf q) (d4RootOf c) == 1)) a
  | .west  => findFirst24 (fun q => isInQ a b q && (dot4 (d4RootOf q) (d4RootOf c) == -1)) a
  | .north => oppSlot d
  | .south => rotQ a b (rotQ a b (oppSlot d))

/-- Strictly `1,152`-element `W(F_4)`-isotropic local validity predicate for cell `center` and its
    24 neighbors `nb : Fin 24 → KariCell Tile`: requires valid handed frames on center & all 4
    compass neighbors, compatible Coxeter-reflection parity matching on all 4 shared edges, and
    valid Wang tile matches on all 4 edges. -/
def isValidKariCell {Tile : Type} (T : DirectedWangTileSet Tile)
    (center : KariCell Tile) (nb : Fin 24 → KariCell Tile) : Bool :=
  match extractFrameQuad center.dock, center.tile with
  | some (a, b, c, d), some t =>
    let qE := compassPort a b c d .east
    let qW := compassPort a b c d .west
    let qN := compassPort a b c d .north
    let qS := compassPort a b c d .south
    match extractFrameQuad (nb qE).dock, (nb qE).tile,
          extractFrameQuad (nb qW).dock, (nb qW).tile,
          extractFrameQuad (nb qN).dock, (nb qN).tile,
          extractFrameQuad (nb qS).dock, (nb qS).tile with
    | some (aE, bE, cE, dE), some tE,
      some (aW, bW, cW, dW), some tW,
      some (aN, bN, cN, dN), some tN,
      some (aS, bS, cS, dS), some tS =>
      (compassPort aE bE cE dE .west == qE) &&
      (compassPort aE bE cE dE .north == qN) &&
      (compassPort aE bE cE dE .south == qS) &&
      (compassPort aW bW cW dW .east == qW) &&
      (compassPort aW bW cW dW .north == qN) &&
      (compassPort aW bW cW dW .south == qS) &&
      (compassPort aN bN cN dN .south == qN) &&
      (compassPort aN bN cN dN .east == qE) &&
      (compassPort aN bN cN dN .west == qW) &&
      (compassPort aS bS cS dS .north == qS) &&
      (compassPort aS bS cS dS .east == qE) &&
      (compassPort aS bS cS dS .west == qW) &&
      T.matchH t tE && T.matchH tW t && T.matchV t tN && T.matchV tS t
    | _, _, _, _, _, _, _, _ => false
  | _, _ => false

/-- Strictly `1,152`-element `W(F_4)`-isotropic local Kari CA rule `localKari T`:
    keeps `(dock, tile)` immutable and XORs `bit` with the snake-direction neighbor's `bit`
    iff `isValidKariCell T center nb = true`. -/
def localKari {Tile : Type} (T : DirectedWangTileSet Tile)
    (center : KariCell Tile) (nb : Fin 24 → KariCell Tile) : KariCell Tile :=
  if isValidKariCell T center nb then
    match extractFrameQuad center.dock, center.tile with
    | some (a, b, c, d), some t =>
      let qDir := compassPort a b c d (T.dir t)
      ⟨center.dock, center.tile, xor center.bit (nb qDir).bit⟩
    | _, _ => center
  else
    center

/-- Global strictly `W(F_4)`-isotropic Kari CA `globalKari T` on infinite `{3,4,3,4}`. -/
def globalKari {Tile : Type} (T : DirectedWangTileSet Tile)
    (cfg : Mat5 → KariCell Tile) : Mat5 → KariCell Tile :=
  fun w => localKari T (cfg w) (fun s => cfg (coxeterStep w s))

private theorem compassPort_equivariant (g : WF4Elem) (a b c d : Fin 24) (h : isHandedQuad a b c d = true)
    (dir : Dir4) :
    wf4Perm g (compassPort a b c d dir) =
      compassPort (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) dir := by
  have hCanon :
      (isInQ canonA canonB slotEPos = true ∧ dot4 (d4RootOf slotEPos) (d4RootOf canonC4) = 1 ∧
       ∀ q : Fin 24, isInQ canonA canonB q = true → dot4 (d4RootOf q) (d4RootOf canonC4) = 1 → q = slotEPos) ∧
      (isInQ canonA canonB slotENeg = true ∧ dot4 (d4RootOf slotENeg) (d4RootOf canonC4) = -1 ∧
       ∀ q : Fin 24, isInQ canonA canonB q = true → dot4 (d4RootOf q) (d4RootOf canonC4) = -1 → q = slotENeg) := by
    decide
  have hSpecEW : ∀ (a0 b0 c0 d0 : Fin 24), isHandedQuad a0 b0 c0 d0 = true →
      (isInQ a0 b0 (compassPort a0 b0 c0 d0 .east) = true ∧
       dot4 (d4RootOf (compassPort a0 b0 c0 d0 .east)) (d4RootOf c0) = 1 ∧
       ∀ q, isInQ a0 b0 q = true → dot4 (d4RootOf q) (d4RootOf c0) = 1 → q = compassPort a0 b0 c0 d0 .east) ∧
      (isInQ a0 b0 (compassPort a0 b0 c0 d0 .west) = true ∧
       dot4 (d4RootOf (compassPort a0 b0 c0 d0 .west)) (d4RootOf c0) = -1 ∧
       ∀ q, isInQ a0 b0 q = true → dot4 (d4RootOf q) (d4RootOf c0) = -1 → q = compassPort a0 b0 c0 d0 .west) := by
    intro a0 b0 c0 d0 h0
    set u := mapHandedQuadToCanon a0 b0 c0 d0
    obtain ⟨hA, hB, hC, _, _⟩ := mapHandedQuadToCanon_spec a0 b0 c0 d0 h0
    have hDotU := (thm_wf4_action_orthogonal_and_bijective u).2.2.2.2.1
    constructor
    · set x0 := wf4PermInv u slotEPos
      have hux0 : wf4Perm u x0 = slotEPos := ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 _).2
      have hxIn : isInQ a0 b0 x0 = true := by
        have := fs_isInQ_wf4 u a0 b0 x0; rw [hA, hB, hux0] at this; exact this.symm.trans hCanon.1.1
      have hxDot : dot4 (d4RootOf x0) (d4RootOf c0) = 1 := by
        rw [← hDotU x0 c0, hux0, hC]; exact hCanon.1.2.1
      have hxUniq : ∀ q, isInQ a0 b0 q = true → dot4 (d4RootOf q) (d4RootOf c0) = 1 → q = x0 := by
        intro q hq hd
        have hq0 : isInQ canonA canonB (wf4Perm u q) = true := by rw [← hA, ← hB, fs_isInQ_wf4]; exact hq
        have hd0 : dot4 (d4RootOf (wf4Perm u q)) (d4RootOf canonC4) = 1 := by rw [← hC, hDotU]; exact hd
        have hEq := congrArg (wf4PermInv u) (hCanon.1.2.2 (wf4Perm u q) hq0 hd0)
        rw [((thm_wf4_action_orthogonal_and_bijective u).2.2.1 q).1] at hEq; exact hEq
      have hE : compassPort a0 b0 c0 d0 .east = x0 :=
        fs_findFirst24_unique _ a0 x0 (by simp [hxIn, hxDot])
          (fun y hy => by simp only [Bool.and_eq_true, beq_iff_eq] at hy; exact hxUniq y hy.1 hy.2)
      rw [hE]; exact ⟨hxIn, hxDot, hxUniq⟩
    · set x0 := wf4PermInv u slotENeg
      have hux0 : wf4Perm u x0 = slotENeg := ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 _).2
      have hxIn : isInQ a0 b0 x0 = true := by
        have := fs_isInQ_wf4 u a0 b0 x0; rw [hA, hB, hux0] at this; exact this.symm.trans hCanon.2.1
      have hxDot : dot4 (d4RootOf x0) (d4RootOf c0) = -1 := by
        rw [← hDotU x0 c0, hux0, hC]; exact hCanon.2.2.1
      have hxUniq : ∀ q, isInQ a0 b0 q = true → dot4 (d4RootOf q) (d4RootOf c0) = -1 → q = x0 := by
        intro q hq hd
        have hq0 : isInQ canonA canonB (wf4Perm u q) = true := by rw [← hA, ← hB, fs_isInQ_wf4]; exact hq
        have hd0 : dot4 (d4RootOf (wf4Perm u q)) (d4RootOf canonC4) = -1 := by rw [← hC, hDotU]; exact hd
        have hEq := congrArg (wf4PermInv u) (hCanon.2.2.2 (wf4Perm u q) hq0 hd0)
        rw [((thm_wf4_action_orthogonal_and_bijective u).2.2.1 q).1] at hEq; exact hEq
      have hW : compassPort a0 b0 c0 d0 .west = x0 :=
        fs_findFirst24_unique _ a0 x0 (by simp [hxIn, hxDot])
          (fun y hy => by simp only [Bool.and_eq_true, beq_iff_eq] at hy; exact hxUniq y hy.1 hy.2)
      rw [hW]; exact ⟨hxIn, hxDot, hxUniq⟩
  have h' : isHandedQuad (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) = true := by
    rw [isHandedQuad_wf4]; exact h
  cases dir with
  | east =>
    obtain ⟨hIn, hDot, _⟩ := (hSpecEW a b c d h).1
    exact (hSpecEW _ _ _ _ h').1.2.2 _ (by rw [fs_isInQ_wf4]; exact hIn)
      (by rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]; exact hDot)
  | west =>
    obtain ⟨hIn, hDot, _⟩ := (hSpecEW a b c d h).2
    exact (hSpecEW _ _ _ _ h').2.2.2 _ (by rw [fs_isInQ_wf4]; exact hIn)
      (by rw [(thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1]; exact hDot)
  | north =>
    unfold compassPort; exact (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.2 d
  | south =>
    unfold compassPort
    rw [fs_rotQ2_full_equivariant g, (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.2 d]

private theorem extractFrameQuad_isHanded (dock : Fin 24 → FrameSym) (a b c d : Fin 24)
    (h : extractFrameQuad dock = some (a, b, c, d)) : isHandedQuad a b c d = true := by
  unfold extractFrameQuad at h
  split_ifs at h
  cases hA : uniquePred24 (fun i => dock i == .ancA) with
  | none => simp [hA] at h
  | some a0 =>
    rw [hA] at h; dsimp only at h
    cases hB : uniquePred24 (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 0)) with
    | none => simp [hB] at h
    | some b0 =>
      rw [hB] at h
      cases hC : uniquePred24 (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 1)) with
      | none => simp [hC] at h
      | some c0 =>
        rw [hC] at h
        cases hD : uniquePred24 (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == -1)) with
        | none => simp [hD] at h
        | some d0 =>
          rw [hD] at h; dsimp only at h
          split_ifs at h with hHQ
          simp only [Option.some.injEq, Prod.mk.injEq] at h
          obtain ⟨rfl, rfl, rfl, rfl⟩ := h; exact hHQ

private theorem extractFrameQuad_equivariant (g : WF4Elem) (dock : Fin 24 → FrameSym) :
    extractFrameQuad (fun i => dock (wf4PermInv g i)) =
      (extractFrameQuad dock).map (fun t => (wf4Perm g t.1, wf4Perm g t.2.1, wf4Perm g t.2.2.1, wf4Perm g t.2.2.2)) := by
  have hDotSymm : ∀ x y : Fin 24,
      dot4 (d4RootOf x) (d4RootOf (wf4Perm g y)) = dot4 (d4RootOf ((wf4Equiv g).symm x)) (d4RootOf y) := fun x y => by
    have h := (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1 (wf4PermInv g x) y
    rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).2] at h; exact h
  unfold extractFrameQuad
  have hCA := fs_countPred24_comp_equiv (wf4Equiv g).symm (fun i => dock i == .ancA)
  have hCB := fs_countPred24_comp_equiv (wf4Equiv g).symm (fun i => dock i == .ancB)
  change (if countPred24 (fun i => dock ((wf4Equiv g).symm i) == .ancA) == 1 &&
             countPred24 (fun i => dock ((wf4Equiv g).symm i) == .ancB) == 3 then _ else none) = _
  rw [hCA, hCB]
  split_ifs
  · have hA := fs_uniquePred24_comp_equiv (wf4Equiv g) (fun i => dock i == .ancA)
    change (match uniquePred24 (fun i => dock ((wf4Equiv g).symm i) == .ancA) with
            | some a => _ | none => none) = _
    rw [hA]
    cases uniquePred24 (fun i => dock i == .ancA) with
    | none => rfl
    | some a =>
      simp only [Option.map_some]
      have hB : uniquePred24 (fun i => dock ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf i) (d4RootOf (wf4Perm g a)) == 0)) =
          (uniquePred24 (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0))).map (wf4Perm g) := by
        rw [fs_uniquePred24_congr _ (fun i => dock ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf ((wf4Equiv g).symm i)) (d4RootOf a) == 0))
              (fun i => by rw [hDotSymm])]
        exact fs_uniquePred24_comp_equiv (wf4Equiv g) (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0))
      have hC : uniquePred24 (fun i => dock ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf i) (d4RootOf (wf4Perm g a)) == 1)) =
          (uniquePred24 (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1))).map (wf4Perm g) := by
        rw [fs_uniquePred24_congr _ (fun i => dock ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf ((wf4Equiv g).symm i)) (d4RootOf a) == 1))
              (fun i => by rw [hDotSymm])]
        exact fs_uniquePred24_comp_equiv (wf4Equiv g) (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1))
      have hD : uniquePred24 (fun i => dock ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf i) (d4RootOf (wf4Perm g a)) == -1)) =
          (uniquePred24 (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1))).map (wf4Perm g) := by
        rw [fs_uniquePred24_congr _ (fun i => dock ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf ((wf4Equiv g).symm i)) (d4RootOf a) == -1))
              (fun i => by rw [hDotSymm])]
        exact fs_uniquePred24_comp_equiv (wf4Equiv g) (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1))
      change (match uniquePred24 (fun i => dock ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf i) (d4RootOf (wf4Perm g a)) == 0)),
                    uniquePred24 (fun i => dock ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf i) (d4RootOf (wf4Perm g a)) == 1)),
                    uniquePred24 (fun i => dock ((wf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf i) (d4RootOf (wf4Perm g a)) == -1)) with
              | some b, some c, some d => _ | _, _, _ => none) = _
      rw [hB, hC, hD]
      cases uniquePred24 (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0)) with
      | none => rfl
      | some b =>
        cases uniquePred24 (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1)) with
        | none => rfl
        | some c =>
          cases uniquePred24 (fun i => dock i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1)) with
          | none => rfl
          | some d =>
            simp only [Option.map_some, show (wf4Equiv g) a = wf4Perm g a from rfl, isHandedQuad_wf4]
            split_ifs <;> rfl
  · rfl

private theorem isValidKariCell_wf4_isotropic {Tile : Type} (T : DirectedWangTileSet Tile)
    (g : WF4Elem) (center : KariCell Tile) (nb : Fin 24 → KariCell Tile) :
    isValidKariCell T (actKariCell g center) (fun i => actKariCell g (nb (wf4PermInv g i))) =
      isValidKariCell T center nb := by
  have hInj : ∀ x y : Fin 24, (wf4Perm g x == wf4Perm g y) = (x == y) := fun x y =>
    Bool.eq_iff_iff.mpr (by simp only [beq_iff_eq]; exact (wf4Equiv g).injective.eq_iff)
  unfold isValidKariCell actKariCell
  dsimp only
  rw [extractFrameQuad_equivariant g center.dock]
  cases hQ0 : extractFrameQuad center.dock with
  | none => rfl
  | some q0 =>
    rcases q0 with ⟨a, b, c, d⟩
    have hHQ0 := extractFrameQuad_isHanded center.dock a b c d hQ0
    cases hT0 : center.tile with
    | none => rfl
    | some t =>
      simp only [Option.map_some]
      rw [show wf4PermInv g (compassPort (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) .east) = compassPort a b c d .east by
            rw [← compassPort_equivariant g a b c d hHQ0 .east, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).1],
          show wf4PermInv g (compassPort (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) .west) = compassPort a b c d .west by
            rw [← compassPort_equivariant g a b c d hHQ0 .west, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).1],
          show wf4PermInv g (compassPort (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) .north) = compassPort a b c d .north by
            rw [← compassPort_equivariant g a b c d hHQ0 .north, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).1],
          show wf4PermInv g (compassPort (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) .south) = compassPort a b c d .south by
            rw [← compassPort_equivariant g a b c d hHQ0 .south, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).1]]
      rw [extractFrameQuad_equivariant g (nb (compassPort a b c d .east)).dock,
          extractFrameQuad_equivariant g (nb (compassPort a b c d .west)).dock,
          extractFrameQuad_equivariant g (nb (compassPort a b c d .north)).dock,
          extractFrameQuad_equivariant g (nb (compassPort a b c d .south)).dock]
      cases hQE : extractFrameQuad (nb (compassPort a b c d .east)).dock with
      | none => rfl
      | some qE =>
        rcases qE with ⟨aE, bE, cE, dE⟩
        have hHQE := extractFrameQuad_isHanded _ aE bE cE dE hQE
        cases (nb (compassPort a b c d .east)).tile with
        | none => rfl
        | some tE =>
          cases hQW : extractFrameQuad (nb (compassPort a b c d .west)).dock with
          | none => rfl
          | some qW =>
            rcases qW with ⟨aW, bW, cW, dW⟩
            have hHQW := extractFrameQuad_isHanded _ aW bW cW dW hQW
            cases (nb (compassPort a b c d .west)).tile with
            | none => rfl
            | some tW =>
              cases hQN : extractFrameQuad (nb (compassPort a b c d .north)).dock with
              | none => rfl
              | some qN =>
                rcases qN with ⟨aN, bN, cN, dN⟩
                have hHQN := extractFrameQuad_isHanded _ aN bN cN dN hQN
                cases (nb (compassPort a b c d .north)).tile with
                | none => rfl
                | some tN =>
                  cases hQS : extractFrameQuad (nb (compassPort a b c d .south)).dock with
                  | none => rfl
                  | some qS =>
                    rcases qS with ⟨aS, bS, cS, dS⟩
                    have hHQS := extractFrameQuad_isHanded _ aS bS cS dS hQS
                    cases (nb (compassPort a b c d .south)).tile with
                    | none => rfl
                    | some tS =>
                      simp only [Option.map_some,
                        ← compassPort_equivariant g a b c d hHQ0,
                        ← compassPort_equivariant g aE bE cE dE hHQE,
                        ← compassPort_equivariant g aW bW cW dW hHQW,
                        ← compassPort_equivariant g aN bN cN dN hHQN,
                        ← compassPort_equivariant g aS bS cS dS hHQS, hInj]

private theorem localKari_wf4_isotropic {Tile : Type} (T : DirectedWangTileSet Tile)
    (g : WF4Elem) (center : KariCell Tile) (nb : Fin 24 → KariCell Tile) :
    localKari T (actKariCell g center) (fun i => actKariCell g (nb (wf4PermInv g i))) =
      actKariCell g (localKari T center nb) := by
  unfold localKari
  rw [isValidKariCell_wf4_isotropic]
  split_ifs
  · simp only [actKariCell, extractFrameQuad_equivariant]
    cases hQ : extractFrameQuad center.dock with
    | none => rfl
    | some q =>
      rcases q with ⟨a, b, c, d⟩
      have hHQ := extractFrameQuad_isHanded center.dock a b c d hQ
      simp only [Option.map_some]
      cases hT : center.tile with
      | none => simp [hT]
      | some t =>
        simp only [← compassPort_equivariant g a b c d hHQ,
          ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 _).1]
  · rfl

/-! ### Exact Injective `ℤ^2` Horosphere Embedding `horoMat` & 4-Parity Frame Matching -/

/-- Exact 1D horosphere step along an orthogonal reflection pair `(s0, s1)` for integer coordinate `k : Int`. -/
def horoAxisMat (s0 s1 : Fin 24) (k : Int) : Mat5 :=
  let T := mat5Mul (facetRefl s0) (facetRefl s1)
  let Tinv := mat5Mul (facetRefl s1) (facetRefl s0)
  let rec powNat (M : Mat5) : Nat → Mat5
    | 0 => mat5Id
    | n + 1 => mat5Mul (powNat M n) M
  match k with
  | Int.ofNat n =>
    if n % 2 = 0 then powNat T (n / 2) else mat5Mul (powNat T (n / 2)) (facetRefl s0)
  | Int.negSucc m =>
    let n := m + 1
    if n % 2 = 0 then powNat Tinv (n / 2) else mat5Mul (powNat Tinv (n / 2)) (facetRefl s1)

/-- Exact `ℤ^2` horosphere embedding `horoMat x y : Mat5` into infinite `{3,4,3,4}`. -/
def horoMat (x y : Int) : Mat5 :=
  mat5Mul (horoAxisMat slotEPos slotENeg x) (horoAxisMat slotNPos slotNNeg y)

/-- Parity-dependent East/West/North/South facet slots at horosphere coordinate `(x, y)`. -/
def horoSlotE (x : Int) : Fin 24 := if x % 2 = 0 then slotEPos else slotENeg
def horoSlotW (x : Int) : Fin 24 := if x % 2 = 0 then slotENeg else slotEPos
def horoSlotN (y : Int) : Fin 24 := if y % 2 = 0 then slotNPos else slotNNeg
def horoSlotS (y : Int) : Fin 24 := if y % 2 = 0 then slotNNeg else slotNPos

/-- Handed `k = 4` parity frame dock at horosphere cell `(x, y)` matching `(qE, qW, qN, qS)`. -/
def horoParityDock (x y : Int) : Fin 24 → FrameSym :=
  let c : Fin 24 := if x % 2 = 0 then ⟨12, by decide⟩ else ⟨13, by decide⟩
  let d : Fin 24 := if y % 2 = 0 then ⟨11, by decide⟩ else ⟨10, by decide⟩
  fun i => if i = canonA then .ancA else if i = canonB || i = c || i = d then .ancB else .empty

/-- Difference vectors `dE = n_4 - n_5` and `dN = n_8 - n_9` providing exact linear coordinates
    `2 B(horoMat x y c_0, dE) = 8 x` and `2 B(horoMat x y c_0, dN) = 8 y`. -/
def horoDiffE : Vec5 := fun i => ZSqrt2.sub (facetNormal slotEPos i) (facetNormal slotENeg i)
def horoDiffN : Vec5 := fun i => ZSqrt2.sub (facetNormal slotNPos i) (facetNormal slotNNeg i)

private theorem horoAxisMat_step_right (s0 s1 : Fin 24) (k : Int) :
    mat5Mul (horoAxisMat s0 s1 k) (facetRefl (if k % 2 = 0 then s0 else s1)) = horoAxisMat s0 s1 (k + 1) := by
  have hI0 := fs_facetRefl_invol s0
  have hI1 := fs_facetRefl_invol s1
  cases k with
  | ofNat n =>
    have hEq : (Int.ofNat n + 1 : Int) = Int.ofNat (n + 1) := rfl
    rw [hEq]; unfold horoAxisMat; dsimp only
    by_cases hn : n % 2 = 0
    · have h1 : (Int.ofNat n) % 2 = 0 := by change (n : Int) % 2 = 0; omega
      have h2 : (n + 1) % 2 ≠ 0 := by omega
      have hDiv : (n + 1) / 2 = n / 2 := by omega
      simp only [h1, hn, h2, hDiv, ↓reduceIte]
    · have h1 : (Int.ofNat n) % 2 ≠ 0 := by change (n : Int) % 2 ≠ 0; omega
      have h2 : (n + 1) % 2 = 0 := by omega
      have hDiv : (n + 1) / 2 = n / 2 + 1 := by omega
      simp only [h1, hn, h2, hDiv, ↓reduceIte, horoAxisMat.powNat, fs_mat5Mul_assoc]
  | negSucc m =>
    cases m with
    | zero =>
      have h1 : (Int.negSucc 0) % 2 ≠ 0 := by decide
      have h2 : (Int.negSucc 0 + 1 : Int) = Int.ofNat 0 := by decide
      rw [h2]; unfold horoAxisMat; simp only [h1, ↓reduceIte]
      change mat5Mul (mat5Mul mat5Id (facetRefl s1)) (facetRefl s1) = mat5Id
      rw [fs_mat5Mul_id_left, hI1]
    | succ m' =>
      have hAdd : (Int.negSucc (m' + 1) + 1 : Int) = Int.negSucc m' := by omega
      rw [hAdd]; unfold horoAxisMat; dsimp only
      by_cases hm : (m' + 2) % 2 = 0
      · have h1 : (Int.negSucc (m' + 1)) % 2 = 0 := by omega
        have h2 : (m' + 1) % 2 ≠ 0 := by omega
        have hDiv : (m' + 2) / 2 = (m' + 1) / 2 + 1 := by omega
        simp only [h1, hm, h2, hDiv, ↓reduceIte, horoAxisMat.powNat]
        rw [fs_mat5Mul_assoc, fs_mat5Mul_assoc, hI0, fs_mat5Mul_id_right]
      · have h1 : (Int.negSucc (m' + 1)) % 2 ≠ 0 := by omega
        have h2 : (m' + 1) % 2 = 0 := by omega
        have hDiv : (m' + 2) / 2 = (m' + 1) / 2 := by omega
        simp only [h1, hm, h2, hDiv, ↓reduceIte]
        rw [fs_mat5Mul_assoc, hI1, fs_mat5Mul_id_right]

private theorem horoAxisMat_step_left (s0 s1 : Fin 24) (k : Int) :
    mat5Mul (horoAxisMat s0 s1 k) (facetRefl (if k % 2 = 0 then s1 else s0)) = horoAxisMat s0 s1 (k - 1) := by
  have hR := horoAxisMat_step_right s0 s1 (k - 1)
  have hSub : (k - 1) + 1 = k := by omega
  rw [hSub] at hR
  have hPar : (if (k - 1) % 2 = 0 then s0 else s1) = (if k % 2 = 0 then s1 else s0) := by
    by_cases hk : k % 2 = 0
    · have : (k - 1) % 2 ≠ 0 := by omega
      simp [hk, this]
    · have : (k - 1) % 2 = 0 := by omega
      simp [hk, this]
  rw [hPar] at hR
  rw [← hR, fs_mat5Mul_assoc, fs_facetRefl_invol, fs_mat5Mul_id_right]

private theorem horoAxis_comm_EN (x y : Int) :
    mat5Mul (horoAxisMat slotEPos slotENeg x) (horoAxisMat slotNPos slotNNeg y) =
      mat5Mul (horoAxisMat slotNPos slotNNeg y) (horoAxisMat slotEPos slotENeg x) := by
  have hC := fs_horo_refls_comm
  have hCommMat : ∀ A : Mat5,
      mat5Mul A (facetRefl slotNPos) = mat5Mul (facetRefl slotNPos) A →
      mat5Mul A (facetRefl slotNNeg) = mat5Mul (facetRefl slotNNeg) A →
      ∀ y0 : Int, mat5Mul A (horoAxisMat slotNPos slotNNeg y0) = mat5Mul (horoAxisMat slotNPos slotNNeg y0) A := by
    intro A hNP hNN y0
    have hT : ∀ B : Mat5,
        mat5Mul A B = mat5Mul B A →
        ∀ n : Nat, mat5Mul A (horoAxisMat.powNat B n) = mat5Mul (horoAxisMat.powNat B n) A := by
      intro B hB n; induction n with
      | zero => simp [horoAxisMat.powNat, fs_mat5Mul_id_left, fs_mat5Mul_id_right]
      | succ m ih =>
        simp only [horoAxisMat.powNat]
        calc mat5Mul A (mat5Mul (horoAxisMat.powNat B m) B)
            = mat5Mul (mat5Mul A (horoAxisMat.powNat B m)) B := by rw [fs_mat5Mul_assoc]
          _ = mat5Mul (horoAxisMat.powNat B m) (mat5Mul A B) := by rw [ih, fs_mat5Mul_assoc]
          _ = mat5Mul (mat5Mul (horoAxisMat.powNat B m) B) A := by rw [hB, fs_mat5Mul_assoc]
    have hT1 : mat5Mul A (mat5Mul (facetRefl slotNPos) (facetRefl slotNNeg)) =
               mat5Mul (mat5Mul (facetRefl slotNPos) (facetRefl slotNNeg)) A := by
      rw [← fs_mat5Mul_assoc, hNP, fs_mat5Mul_assoc, hNN, ← fs_mat5Mul_assoc]
    have hT2 : mat5Mul A (mat5Mul (facetRefl slotNNeg) (facetRefl slotNPos)) =
               mat5Mul (mat5Mul (facetRefl slotNNeg) (facetRefl slotNPos)) A := by
      rw [← fs_mat5Mul_assoc, hNN, fs_mat5Mul_assoc, hNP, ← fs_mat5Mul_assoc]
    cases y0 with
    | ofNat n =>
      unfold horoAxisMat; dsimp only; split_ifs
      · exact hT _ hT1 (n / 2)
      · rw [← fs_mat5Mul_assoc, hT _ hT1 (n / 2), fs_mat5Mul_assoc, hNP, ← fs_mat5Mul_assoc]
    | negSucc m =>
      unfold horoAxisMat; dsimp only; split_ifs
      · exact hT _ hT2 ((m + 1) / 2)
      · rw [← fs_mat5Mul_assoc, hT _ hT2 ((m + 1) / 2), fs_mat5Mul_assoc, hNN, ← fs_mat5Mul_assoc]
  have hEcomm : ∀ s : Fin 24, (s = slotNPos ∨ s = slotNNeg) →
      mat5Mul (horoAxisMat slotEPos slotENeg x) (facetRefl s) =
      mat5Mul (facetRefl s) (horoAxisMat slotEPos slotENeg x) := by
    intro s hs
    have h1 : mat5Mul (facetRefl slotEPos) (facetRefl s) = mat5Mul (facetRefl s) (facetRefl slotEPos) := by
      rcases hs with rfl | rfl <;> [exact hC.1; exact hC.2.1]
    have h2 : mat5Mul (facetRefl slotENeg) (facetRefl s) = mat5Mul (facetRefl s) (facetRefl slotENeg) := by
      rcases hs with rfl | rfl <;> [exact hC.2.2.1; exact hC.2.2.2]
    have hPow : ∀ B : Mat5, mat5Mul B (facetRefl s) = mat5Mul (facetRefl s) B →
        ∀ n : Nat, mat5Mul (horoAxisMat.powNat B n) (facetRefl s) =
                   mat5Mul (facetRefl s) (horoAxisMat.powNat B n) := by
      intro B hB n; induction n with
      | zero => simp [horoAxisMat.powNat, fs_mat5Mul_id_left, fs_mat5Mul_id_right]
      | succ m ih =>
        simp only [horoAxisMat.powNat]
        rw [fs_mat5Mul_assoc, hB, ← fs_mat5Mul_assoc, ih, fs_mat5Mul_assoc]
    have hTE : mat5Mul (mat5Mul (facetRefl slotEPos) (facetRefl slotENeg)) (facetRefl s) =
        mat5Mul (facetRefl s) (mat5Mul (facetRefl slotEPos) (facetRefl slotENeg)) := by
      rw [fs_mat5Mul_assoc, h2, ← fs_mat5Mul_assoc, h1, fs_mat5Mul_assoc]
    have hTEi : mat5Mul (mat5Mul (facetRefl slotENeg) (facetRefl slotEPos)) (facetRefl s) =
        mat5Mul (facetRefl s) (mat5Mul (facetRefl slotENeg) (facetRefl slotEPos)) := by
      rw [fs_mat5Mul_assoc, h1, ← fs_mat5Mul_assoc, h2, fs_mat5Mul_assoc]
    cases x with
    | ofNat n =>
      unfold horoAxisMat; dsimp only; split_ifs
      · exact hPow _ hTE (n / 2)
      · rw [fs_mat5Mul_assoc, h1, ← fs_mat5Mul_assoc, hPow _ hTE (n / 2), fs_mat5Mul_assoc]
    | negSucc m =>
      unfold horoAxisMat; dsimp only; split_ifs
      · exact hPow _ hTEi ((m + 1) / 2)
      · rw [fs_mat5Mul_assoc, h2, ← fs_mat5Mul_assoc, hPow _ hTEi ((m + 1) / 2), fs_mat5Mul_assoc]
  exact hCommMat (horoAxisMat slotEPos slotENeg x)
    (hEcomm slotNPos (Or.inl rfl)) (hEcomm slotNNeg (Or.inr rfl)) y

private theorem horoMat_steps (x y : Int) :
    coxeterStep (horoMat x y) (horoSlotE x) = horoMat (x + 1) y ∧
    coxeterStep (horoMat x y) (horoSlotW x) = horoMat (x - 1) y ∧
    coxeterStep (horoMat x y) (horoSlotN y) = horoMat x (y + 1) ∧
    coxeterStep (horoMat x y) (horoSlotS y) = horoMat x (y - 1) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold coxeterStep horoMat horoSlotE
    rw [horoAxis_comm_EN x y, fs_mat5Mul_assoc, horoAxisMat_step_right, horoAxis_comm_EN (x + 1) y]
  · unfold coxeterStep horoMat horoSlotW
    rw [horoAxis_comm_EN x y, fs_mat5Mul_assoc, horoAxisMat_step_left, horoAxis_comm_EN (x - 1) y]
  · unfold coxeterStep horoMat horoSlotN
    rw [fs_mat5Mul_assoc, horoAxisMat_step_right]
  · unfold coxeterStep horoMat horoSlotS
    rw [fs_mat5Mul_assoc, horoAxisMat_step_left]

private theorem horoMat_vec_closed_form (x y : Int) :
    mat5Vec (horoMat x y) baseCenter =
      fun i => ZSqrt2.add (baseCenter i)
        (ZSqrt2.add (ZSqrt2.scale x (horoDiffE i))
          (ZSqrt2.add (ZSqrt2.scale y (horoDiffN i))
            (ZSqrt2.scale (2 * (x * x + y * y)) (cuspVertex i)))) := by
  have hVecMul := fs_mat5Vec_mul
  have hLin4 : ∀ (M : Mat5) (a b c : Int) (u0 u1 u2 u3 : Vec5),
      mat5Vec M (fun i => ZSqrt2.add (u0 i)
        (ZSqrt2.add (ZSqrt2.scale a (u1 i)) (ZSqrt2.add (ZSqrt2.scale b (u2 i)) (ZSqrt2.scale c (u3 i))))) =
      fun i => ZSqrt2.add (mat5Vec M u0 i)
        (ZSqrt2.add (ZSqrt2.scale a (mat5Vec M u1 i))
          (ZSqrt2.add (ZSqrt2.scale b (mat5Vec M u2 i)) (ZSqrt2.scale c (mat5Vec M u3 i)))) := by
    intro M a b c u0 u1 u2 u3; funext i
    apply fs_z2_ext <;> (simp only [mat5Vec, sum5, ZSqrt2.add, ZSqrt2.mul, ZSqrt2.scale]; ring)
  -- Exact actions of F_4, F_5, F_8, F_9 on (baseCenter, horoDiffE, horoDiffN, cuspVertex):
  have hF4c : mat5Vec (facetRefl slotEPos) baseCenter =
      fun i => ZSqrt2.add (baseCenter i) (ZSqrt2.add (ZSqrt2.scale 1 (horoDiffE i)) (ZSqrt2.scale 2 (cuspVertex i))) := funext (by decide)
  have hF5c : mat5Vec (facetRefl slotENeg) baseCenter =
      fun i => ZSqrt2.add (baseCenter i) (ZSqrt2.add (ZSqrt2.scale (-1) (horoDiffE i)) (ZSqrt2.scale 2 (cuspVertex i))) := funext (by decide)
  have hF8c : mat5Vec (facetRefl slotNPos) baseCenter =
      fun i => ZSqrt2.add (baseCenter i) (ZSqrt2.add (ZSqrt2.scale 1 (horoDiffN i)) (ZSqrt2.scale 2 (cuspVertex i))) := funext (by decide)
  have hF9c : mat5Vec (facetRefl slotNNeg) baseCenter =
      fun i => ZSqrt2.add (baseCenter i) (ZSqrt2.add (ZSqrt2.scale (-1) (horoDiffN i)) (ZSqrt2.scale 2 (cuspVertex i))) := funext (by decide)
  have hF4E : mat5Vec (facetRefl slotEPos) horoDiffE =
      fun i => ZSqrt2.add (ZSqrt2.scale (-1) (horoDiffE i)) (ZSqrt2.scale (-4) (cuspVertex i)) := funext (by decide)
  have hF5E : mat5Vec (facetRefl slotENeg) horoDiffE =
      fun i => ZSqrt2.add (ZSqrt2.scale (-1) (horoDiffE i)) (ZSqrt2.scale 4 (cuspVertex i)) := funext (by decide)
  have hF8E : mat5Vec (facetRefl slotNPos) horoDiffE = horoDiffE := funext (by decide)
  have hF9E : mat5Vec (facetRefl slotNNeg) horoDiffE = horoDiffE := funext (by decide)
  have hF4N : mat5Vec (facetRefl slotEPos) horoDiffN = horoDiffN := funext (by decide)
  have hF5N : mat5Vec (facetRefl slotENeg) horoDiffN = horoDiffN := funext (by decide)
  have hF8N : mat5Vec (facetRefl slotNPos) horoDiffN =
      fun i => ZSqrt2.add (ZSqrt2.scale (-1) (horoDiffN i)) (ZSqrt2.scale (-4) (cuspVertex i)) := funext (by decide)
  have hF9N : mat5Vec (facetRefl slotNNeg) horoDiffN =
      fun i => ZSqrt2.add (ZSqrt2.scale (-1) (horoDiffN i)) (ZSqrt2.scale 4 (cuspVertex i)) := funext (by decide)
  have hF4v : mat5Vec (facetRefl slotEPos) cuspVertex = cuspVertex := funext (by decide)
  have hF5v : mat5Vec (facetRefl slotENeg) cuspVertex = cuspVertex := funext (by decide)
  have hF8v : mat5Vec (facetRefl slotNPos) cuspVertex = cuspVertex := funext (by decide)
  have hF9v : mat5Vec (facetRefl slotNNeg) cuspVertex = cuspVertex := funext (by decide)
  let mkPt (a b : Int) : Vec5 :=
    fun i => ZSqrt2.add (baseCenter i)
      (ZSqrt2.add (ZSqrt2.scale a (horoDiffE i))
        (ZSqrt2.add (ZSqrt2.scale b (horoDiffN i)) (ZSqrt2.scale (2 * (a * a + b * b)) (cuspVertex i))))
  -- Exact action of F_4, F_5, F_8, F_9 on `mkPt a b`:
  have hActF4 : ∀ a b : Int, mat5Vec (facetRefl slotEPos) (mkPt a b) = mkPt (1 - a) b := by
    intro a b; dsimp only [mkPt]; rw [hLin4, hF4c, hF4E, hF4N, hF4v]
    funext i; apply fs_z2_ext <;> (simp only [ZSqrt2.add, ZSqrt2.scale]; ring)
  have hActF5 : ∀ a b : Int, mat5Vec (facetRefl slotENeg) (mkPt a b) = mkPt (-1 - a) b := by
    intro a b; dsimp only [mkPt]; rw [hLin4, hF5c, hF5E, hF5N, hF5v]
    funext i; apply fs_z2_ext <;> (simp only [ZSqrt2.add, ZSqrt2.scale]; ring)
  have hActF8 : ∀ a b : Int, mat5Vec (facetRefl slotNPos) (mkPt a b) = mkPt a (1 - b) := by
    intro a b; dsimp only [mkPt]; rw [hLin4, hF8c, hF8E, hF8N, hF8v]
    funext i; apply fs_z2_ext <;> (simp only [ZSqrt2.add, ZSqrt2.scale]; ring)
  have hActF9 : ∀ a b : Int, mat5Vec (facetRefl slotNNeg) (mkPt a b) = mkPt a (-1 - b) := by
    intro a b; dsimp only [mkPt]; rw [hLin4, hF9c, hF9E, hF9N, hF9v]
    funext i; apply fs_z2_ext <;> (simp only [ZSqrt2.add, ZSqrt2.scale]; ring)
  have hTE : ∀ a b : Int, mat5Vec (mat5Mul (facetRefl slotEPos) (facetRefl slotENeg)) (mkPt a b) = mkPt (a + 2) b := by
    intro a b; rw [hVecMul, hActF5, hActF4]; congr 1; omega
  have hTEi : ∀ a b : Int, mat5Vec (mat5Mul (facetRefl slotENeg) (facetRefl slotEPos)) (mkPt a b) = mkPt (a - 2) b := by
    intro a b; rw [hVecMul, hActF4, hActF5]; congr 1; omega
  have hTN : ∀ a b : Int, mat5Vec (mat5Mul (facetRefl slotNPos) (facetRefl slotNNeg)) (mkPt a b) = mkPt a (b + 2) := by
    intro a b; rw [hVecMul, hActF9, hActF8]; congr 1; omega
  have hTNi : ∀ a b : Int, mat5Vec (mat5Mul (facetRefl slotNNeg) (facetRefl slotNPos)) (mkPt a b) = mkPt a (b - 2) := by
    intro a b; rw [hVecMul, hActF8, hActF9]; congr 1; omega
  have hPowE : ∀ (n : Nat) (a b : Int),
      mat5Vec (horoAxisMat.powNat (mat5Mul (facetRefl slotEPos) (facetRefl slotENeg)) n) (mkPt a b) =
        mkPt (a + 2 * (n : Int)) b := by
    intro n; induction n with
    | zero => intro a b; unfold horoAxisMat.powNat; rw [fs_mat5Vec_id]; congr 1; omega
    | succ m ih => intro a b; unfold horoAxisMat.powNat; rw [hVecMul, hTE, ih]; congr 1; omega
  have hPowEi : ∀ (n : Nat) (a b : Int),
      mat5Vec (horoAxisMat.powNat (mat5Mul (facetRefl slotENeg) (facetRefl slotEPos)) n) (mkPt a b) =
        mkPt (a - 2 * (n : Int)) b := by
    intro n; induction n with
    | zero => intro a b; unfold horoAxisMat.powNat; rw [fs_mat5Vec_id]; congr 1; omega
    | succ m ih => intro a b; unfold horoAxisMat.powNat; rw [hVecMul, hTEi, ih]; congr 1; omega
  have hPowN : ∀ (n : Nat) (a b : Int),
      mat5Vec (horoAxisMat.powNat (mat5Mul (facetRefl slotNPos) (facetRefl slotNNeg)) n) (mkPt a b) =
        mkPt a (b + 2 * (n : Int)) := by
    intro n; induction n with
    | zero => intro a b; unfold horoAxisMat.powNat; rw [fs_mat5Vec_id]; congr 1; omega
    | succ m ih => intro a b; unfold horoAxisMat.powNat; rw [hVecMul, hTN, ih]; congr 1; omega
  have hPowNi : ∀ (n : Nat) (a b : Int),
      mat5Vec (horoAxisMat.powNat (mat5Mul (facetRefl slotNNeg) (facetRefl slotNPos)) n) (mkPt a b) =
        mkPt a (b - 2 * (n : Int)) := by
    intro n; induction n with
    | zero => intro a b; unfold horoAxisMat.powNat; rw [fs_mat5Vec_id]; congr 1; omega
    | succ m ih => intro a b; unfold horoAxisMat.powNat; rw [hVecMul, hTNi, ih]; congr 1; omega
  have hMk00 : mkPt 0 0 = baseCenter := by
    funext i; dsimp only [mkPt]; apply fs_z2_ext <;> (simp only [ZSqrt2.add, ZSqrt2.scale]; ring)
  have hAxisN : mat5Vec (horoAxisMat slotNPos slotNNeg y) (mkPt 0 0) = mkPt 0 y := by
    cases y with
    | ofNat n =>
      unfold horoAxisMat; dsimp only; by_cases hn : n % 2 = 0
      · simp only [hn, ↓reduceIte]; rw [hPowN]; congr 1; change (0 : Int) + 2 * ↑(n / 2) = (n : Int); omega
      · simp only [hn, ↓reduceIte]; rw [hVecMul, hActF8, hPowN]; congr 1; change (1 - 0 : Int) + 2 * ↑(n / 2) = (n : Int); omega
    | negSucc m =>
      unfold horoAxisMat; dsimp only; by_cases hm : (m + 1) % 2 = 0
      · simp only [hm, ↓reduceIte]; rw [hPowNi]; congr 1; omega
      · simp only [hm, ↓reduceIte]; rw [hVecMul, hActF9, hPowNi]; congr 1; omega
  have hAxisE : ∀ b : Int, mat5Vec (horoAxisMat slotEPos slotENeg x) (mkPt 0 b) = mkPt x b := by
    intro b
    cases x with
    | ofNat n =>
      unfold horoAxisMat; dsimp only; by_cases hn : n % 2 = 0
      · simp only [hn, ↓reduceIte]; rw [hPowE]; congr 1; change (0 : Int) + 2 * ↑(n / 2) = (n : Int); omega
      · simp only [hn, ↓reduceIte]; rw [hVecMul, hActF4, hPowE]; congr 1; change (1 - 0 : Int) + 2 * ↑(n / 2) = (n : Int); omega
    | negSucc m =>
      unfold horoAxisMat; dsimp only; by_cases hm : (m + 1) % 2 = 0
      · simp only [hm, ↓reduceIte]; rw [hPowEi]; congr 1; omega
      · simp only [hm, ↓reduceIte]; rw [hVecMul, hActF5, hPowEi]; congr 1; omega
  unfold horoMat
  rw [hVecMul]
  conv_lhs => rw [← hMk00]
  rw [hAxisN, hAxisE]

private theorem horoMat_linear_coords (x y : Int) :
    twiceForm (mat5Vec (horoMat x y) baseCenter) horoDiffE = ZSqrt2.ofInt (8 * x) ∧
    twiceForm (mat5Vec (horoMat x y) baseCenter) horoDiffN = ZSqrt2.ofInt (8 * y) := by
  have hDotLin : ∀ (a b c : Int) (u0 u1 u2 u3 w : Vec5),
      twiceForm (fun i => ZSqrt2.add (u0 i)
        (ZSqrt2.add (ZSqrt2.scale a (u1 i)) (ZSqrt2.add (ZSqrt2.scale b (u2 i)) (ZSqrt2.scale c (u3 i))))) w =
      ZSqrt2.add (twiceForm u0 w)
        (ZSqrt2.add (ZSqrt2.scale a (twiceForm u1 w))
          (ZSqrt2.add (ZSqrt2.scale b (twiceForm u2 w)) (ZSqrt2.scale c (twiceForm u3 w)))) := by
    intro a b c u0 u1 u2 u3 w
    apply fs_z2_ext <;> (simp only [twiceForm, dot5, sum5, ZSqrt2.add, ZSqrt2.mul, ZSqrt2.scale]; ring)
  have hPairsE :
      twiceForm baseCenter horoDiffE = ZSqrt2.zero ∧
      twiceForm horoDiffE horoDiffE = ZSqrt2.ofInt 8 ∧
      twiceForm horoDiffN horoDiffE = ZSqrt2.zero ∧
      twiceForm cuspVertex horoDiffE = ZSqrt2.zero := by decide
  have hPairsN :
      twiceForm baseCenter horoDiffN = ZSqrt2.zero ∧
      twiceForm horoDiffE horoDiffN = ZSqrt2.zero ∧
      twiceForm horoDiffN horoDiffN = ZSqrt2.ofInt 8 ∧
      twiceForm cuspVertex horoDiffN = ZSqrt2.zero := by decide
  rw [horoMat_vec_closed_form x y]
  constructor
  · rw [hDotLin, hPairsE.1, hPairsE.2.1, hPairsE.2.2.1, hPairsE.2.2.2]
    apply fs_z2_ext <;> (simp only [ZSqrt2.add, ZSqrt2.scale, ZSqrt2.zero, ZSqrt2.ofInt]; ring)
  · rw [hDotLin, hPairsN.1, hPairsN.2.1, hPairsN.2.2.1, hPairsN.2.2.2]
    apply fs_z2_ext <;> (simp only [ZSqrt2.add, ZSqrt2.scale, ZSqrt2.zero, ZSqrt2.ofInt]; ring)

private theorem horoMat_injective {x1 y1 x2 y2 : Int} (h : horoMat x1 y1 = horoMat x2 y2) :
    x1 = x2 ∧ y1 = y2 := by
  have hE := congrArg (fun M => (twiceForm (mat5Vec M baseCenter) horoDiffE).a) h
  have hN := congrArg (fun M => (twiceForm (mat5Vec M baseCenter) horoDiffN).a) h
  rw [(horoMat_linear_coords x1 y1).1, (horoMat_linear_coords x2 y2).1] at hE
  rw [(horoMat_linear_coords x1 y1).2, (horoMat_linear_coords x2 y2).2] at hN
  simp only [ZSqrt2.ofInt] at hE hN
  exact ⟨by omega, by omega⟩

/-- Decidable `ℤ^2` coordinate decoder on `Mat5`: recovers `(x, y)` from any matrix `w` on the horosphere. -/
def decodeHoroXY (w : Mat5) : Option (Int × Int) :=
  let x := (twiceForm (mat5Vec w baseCenter) horoDiffE).a / 8
  let y := (twiceForm (mat5Vec w baseCenter) horoDiffN).a / 8
  if w = horoMat x y then some (x, y) else none

private theorem decodeHoroXY_horoMat (x y : Int) : decodeHoroXY (horoMat x y) = some (x, y) := by
  unfold decodeHoroXY
  rw [(horoMat_linear_coords x y).1, (horoMat_linear_coords x y).2]
  have hx : 8 * x / 8 = x := by omega
  have hy : 8 * y / 8 = y := by omega
  simp only [ZSqrt2.ofInt, hx, hy, ↓reduceIte]

/-- Embed ANY `ℤ^2` tiling `τ : Int → Int → Tile` and bit field `bits : Int → Int → Bool` onto
    the flat horosphere `H ⊂ {3,4,3,4}` using exact 4-parity handed frames `horoParityDock x y`. -/
def embedHoroKari {Tile : Type} (τ : Int → Int → Tile) (bits : Int → Int → Bool) : Mat5 → KariCell Tile :=
  fun w =>
    match decodeHoroXY w with
    | some (x, y) => ⟨horoParityDock x y, some (τ x y), bits x y⟩
    | none => ⟨fun _ => .empty, none, false⟩

/-- Valid infinite `ℤ^2` tiling predicate for a `DirectedWangTileSet`. -/
def ValidZ2Tiling {Tile : Type} (T : DirectedWangTileSet Tile) : Prop :=
  ∃ τ : Int → Int → Tile,
    (∀ x y : Int, T.matchH (τ x y) (τ (x + 1) y) = true) ∧
    (∀ x y : Int, T.matchV (τ x y) (τ x (y + 1)) = true)

/-- Valid finite closed directed-snake cycle on `{3,4,3,4}` for `T`: a non-empty nodup list
    `cyc : List Mat5` of cells in a background configuration `bg` such that every cell in `cyc`
    is locally valid and its snake successor is the next cell in `cyc` (wrapping around cyclically). -/
def ValidFiniteSnakeCycle {Tile : Type} (T : DirectedWangTileSet Tile) : Prop :=
  ∃ (bg : Mat5 → KariCell Tile) (cyc : List Mat5),
    cyc.length ≥ 1 ∧ cyc.Nodup ∧
    ∀ k : Fin cyc.length,
      let w := cyc.get k
      let wNext := cyc.get ⟨(k.val + 1) % cyc.length, Nat.mod_lt _ (Nat.lt_of_le_of_lt (Nat.zero_le _) k.isLt)⟩
      isValidKariCell T (bg w) (fun s => bg (coxeterStep w s)) = true ∧
      ∃ (a b c d : Fin 24) (t : Tile),
        extractFrameQuad (bg w).dock = some (a, b, c, d) ∧
        (bg w).tile = some t ∧
        coxeterStep w (compassPort a b c d (T.dir t)) = wNext

/-- Single snake-pointer successor `kariNext T cfg w` (identity at invalid cells). -/
def kariNext {Tile : Type} (T : DirectedWangTileSet Tile) (cfg : Mat5 → KariCell Tile) (w : Mat5) : Mat5 :=
  if isValidKariCell T (cfg w) (fun s => cfg (coxeterStep w s)) then
    match extractFrameQuad (cfg w).dock, (cfg w).tile with
    | some (a, b, c, d), some t => coxeterStep w (compassPort a b c d (T.dir t))
    | _, _ => w
  else w

/-- Iterated snake-pointer chain `kariChain T cfg n w`. -/
def kariChain {Tile : Type} (T : DirectedWangTileSet Tile) (cfg : Mat5 → KariCell Tile) : Nat → Mat5 → Mat5
  | 0, w => w
  | n + 1, w => kariChain T cfg n (kariNext T cfg w)

/-- No-infinite-valid-chain property for `T` on `{3,4,3,4}`: from EVERY cell in EVERY configuration,
    following snake pointers reaches a locally invalid cell in finitely many steps. -/
def NoInfiniteValidChain {Tile : Type} (T : DirectedWangTileSet Tile) : Prop :=
  ∀ (cfg : Mat5 → KariCell Tile) (w : Mat5),
    ∃ n : Nat,
      isValidKariCell T (cfg (kariChain T cfg n w))
        (fun s => cfg (coxeterStep (kariChain T cfg n w) s)) = false

private theorem horoParityDock_quad_and_compass (x y : Int) :
    let c : Fin 24 := if x % 2 = 0 then ⟨12, by decide⟩ else ⟨13, by decide⟩
    let d : Fin 24 := if y % 2 = 0 then ⟨11, by decide⟩ else ⟨10, by decide⟩
    extractFrameQuad (horoParityDock x y) = some (canonA, canonB, c, d) ∧
    compassPort canonA canonB c d .east = horoSlotE x ∧
    compassPort canonA canonB c d .west = horoSlotW x ∧
    compassPort canonA canonB c d .north = horoSlotN y ∧
    compassPort canonA canonB c d .south = horoSlotS y := by
  have h00 : extractFrameQuad (horoParityDock 0 0) = some (canonA, canonB, ⟨12, by decide⟩, ⟨11, by decide⟩) ∧
      compassPort canonA canonB ⟨12, by decide⟩ ⟨11, by decide⟩ .east = slotEPos ∧
      compassPort canonA canonB ⟨12, by decide⟩ ⟨11, by decide⟩ .west = slotENeg ∧
      compassPort canonA canonB ⟨12, by decide⟩ ⟨11, by decide⟩ .north = slotNPos ∧
      compassPort canonA canonB ⟨12, by decide⟩ ⟨11, by decide⟩ .south = slotNNeg := by decide
  have h10 : extractFrameQuad (horoParityDock 1 0) = some (canonA, canonB, ⟨13, by decide⟩, ⟨11, by decide⟩) ∧
      compassPort canonA canonB ⟨13, by decide⟩ ⟨11, by decide⟩ .east = slotENeg ∧
      compassPort canonA canonB ⟨13, by decide⟩ ⟨11, by decide⟩ .west = slotEPos ∧
      compassPort canonA canonB ⟨13, by decide⟩ ⟨11, by decide⟩ .north = slotNPos ∧
      compassPort canonA canonB ⟨13, by decide⟩ ⟨11, by decide⟩ .south = slotNNeg := by decide
  have h01 : extractFrameQuad (horoParityDock 0 1) = some (canonA, canonB, ⟨12, by decide⟩, ⟨10, by decide⟩) ∧
      compassPort canonA canonB ⟨12, by decide⟩ ⟨10, by decide⟩ .east = slotEPos ∧
      compassPort canonA canonB ⟨12, by decide⟩ ⟨10, by decide⟩ .west = slotENeg ∧
      compassPort canonA canonB ⟨12, by decide⟩ ⟨10, by decide⟩ .north = slotNNeg ∧
      compassPort canonA canonB ⟨12, by decide⟩ ⟨10, by decide⟩ .south = slotNPos := by decide
  have h11 : extractFrameQuad (horoParityDock 1 1) = some (canonA, canonB, ⟨13, by decide⟩, ⟨10, by decide⟩) ∧
      compassPort canonA canonB ⟨13, by decide⟩ ⟨10, by decide⟩ .east = slotENeg ∧
      compassPort canonA canonB ⟨13, by decide⟩ ⟨10, by decide⟩ .west = slotEPos ∧
      compassPort canonA canonB ⟨13, by decide⟩ ⟨10, by decide⟩ .north = slotNNeg ∧
      compassPort canonA canonB ⟨13, by decide⟩ ⟨10, by decide⟩ .south = slotNPos := by decide
  by_cases hx : x % 2 = 0 <;> by_cases hy : y % 2 = 0
  · simp only [horoParityDock, horoSlotE, horoSlotW, horoSlotN, horoSlotS, hx, hy, ↓reduceIte]
    exact h00
  · simp only [horoParityDock, horoSlotE, horoSlotW, horoSlotN, horoSlotS, hx, hy, ↓reduceIte]
    exact h01
  · simp only [horoParityDock, horoSlotE, horoSlotW, horoSlotN, horoSlotS, hx, hy, ↓reduceIte]
    exact h10
  · simp only [horoParityDock, horoSlotE, horoSlotW, horoSlotN, horoSlotS, hx, hy, ↓reduceIte]
    exact h11

private theorem embedHoroKari_valid {Tile : Type} (T : DirectedWangTileSet Tile)
    (τ : Int → Int → Tile)
    (hH : ∀ x y : Int, T.matchH (τ x y) (τ (x + 1) y) = true)
    (hV : ∀ x y : Int, T.matchV (τ x y) (τ x (y + 1)) = true)
    (bits : Int → Int → Bool) (x y : Int) :
    isValidKariCell T (embedHoroKari τ bits (horoMat x y))
      (fun s => embedHoroKari τ bits (coxeterStep (horoMat x y) s)) = true := by
  have hP := horoParityDock_quad_and_compass x y
  have hPE := horoParityDock_quad_and_compass (x + 1) y
  have hPW := horoParityDock_quad_and_compass (x - 1) y
  have hPN := horoParityDock_quad_and_compass x (y + 1)
  have hPS := horoParityDock_quad_and_compass x (y - 1)
  have hSt := horoMat_steps x y
  have hSlotWE : horoSlotW (x + 1) = horoSlotE x := by
    unfold horoSlotW horoSlotE
    by_cases hx : x % 2 = 0
    · have hx1 : (x + 1) % 2 ≠ 0 := by omega
      simp [hx, hx1]
    · have hx1 : (x + 1) % 2 = 0 := by omega
      simp [hx, hx1]
  have hSlotEW : horoSlotE (x - 1) = horoSlotW x := by
    unfold horoSlotW horoSlotE
    by_cases hx : x % 2 = 0
    · have hx1 : (x - 1) % 2 ≠ 0 := by omega
      simp [hx, hx1]
    · have hx1 : (x - 1) % 2 = 0 := by omega
      simp [hx, hx1]
  have hSlotSN : horoSlotS (y + 1) = horoSlotN y := by
    unfold horoSlotS horoSlotN
    by_cases hy : y % 2 = 0
    · have hy1 : (y + 1) % 2 ≠ 0 := by omega
      simp [hy, hy1]
    · have hy1 : (y + 1) % 2 = 0 := by omega
      simp [hy, hy1]
  have hSlotNS : horoSlotN (y - 1) = horoSlotS y := by
    unfold horoSlotS horoSlotN
    by_cases hy : y % 2 = 0
    · have hy1 : (y - 1) % 2 ≠ 0 := by omega
      simp [hy, hy1]
    · have hy1 : (y - 1) % 2 = 0 := by omega
      simp [hy, hy1]
  have hHPrev : T.matchH (τ (x - 1) y) (τ x y) = true := by
    have := hH (x - 1) y; rwa [show (x - 1) + 1 = x by omega] at this
  have hVPrev : T.matchV (τ x (y - 1)) (τ x y) = true := by
    have := hV x (y - 1); rwa [show (y - 1) + 1 = y by omega] at this
  unfold isValidKariCell embedHoroKari
  rw [decodeHoroXY_horoMat x y]
  dsimp only
  rw [hP.1]
  dsimp only
  rw [hP.2.1, hP.2.2.1, hP.2.2.2.1, hP.2.2.2.2,
      hSt.1, hSt.2.1, hSt.2.2.1, hSt.2.2.2,
      decodeHoroXY_horoMat (x + 1) y, decodeHoroXY_horoMat (x - 1) y,
      decodeHoroXY_horoMat x (y + 1), decodeHoroXY_horoMat x (y - 1)]
  dsimp only
  rw [hPE.1, hPW.1, hPN.1, hPS.1]
  dsimp only
  rw [hPE.2.2.1, hPE.2.2.2.1, hPE.2.2.2.2,
      hPW.2.1, hPW.2.2.2.1, hPW.2.2.2.2,
      hPN.2.2.2.2, hPN.2.1, hPN.2.2.1,
      hPS.2.2.2.1, hPS.2.1, hPS.2.2.1,
      hSlotWE, hSlotEW, hSlotSN, hSlotNS, hH x y, hHPrev, hV x y, hVPrev]
  simp

private theorem validZ2Tiling_not_injective {Tile : Type} (T : DirectedWangTileSet Tile)
    (hTile : ValidZ2Tiling T) : ¬ Function.Injective (globalKari T) := by
  obtain ⟨τ, hH, hV⟩ := hTile
  intro hInj
  let c0 := embedHoroKari τ (fun _ _ => false)
  let c1 := embedHoroKari τ (fun _ _ => true)
  have hSame : globalKari T c0 = globalKari T c1 := by
    funext w
    unfold globalKari localKari
    cases hd : decodeHoroXY w with
    | none =>
      have hNone : ∀ bits, embedHoroKari τ bits w = ⟨fun _ => .empty, none, false⟩ := fun bits => by
        unfold embedHoroKari; rw [hd]
      have hInv : ∀ bits, isValidKariCell T (embedHoroKari τ bits w) (fun s => embedHoroKari τ bits (coxeterStep w s)) = false := by
        intro bits; unfold isValidKariCell; rw [hNone bits]; dsimp only
        rw [show extractFrameQuad (fun _ => FrameSym.empty) = none by decide]
      change (if isValidKariCell T (c0 w) (fun s => c0 (coxeterStep w s)) then _ else c0 w) =
             (if isValidKariCell T (c1 w) (fun s => c1 (coxeterStep w s)) then _ else c1 w)
      rw [hInv, hInv]; simp only [Bool.false_eq_true, ↓reduceIte]
      unfold c0 c1; rw [hNone, hNone]
    | some xy =>
      rcases xy with ⟨x, y⟩
      have hw : w = horoMat x y := by
        unfold decodeHoroXY at hd; dsimp only at hd; split_ifs at hd with hEq
        · cases hd; exact hEq
      subst hw
      have hVal0 := embedHoroKari_valid T τ hH hV (fun _ _ => false) x y
      have hVal1 := embedHoroKari_valid T τ hH hV (fun _ _ => true) x y
      have hP := horoParityDock_quad_and_compass x y
      have hSt := horoMat_steps x y
      have hNbBit : ∀ (bits : Int → Int → Bool) (bConst : Bool), (∀ a b, bits a b = bConst) →
          ∀ dir : Dir4,
            (embedHoroKari τ bits (coxeterStep (horoMat x y)
              (compassPort canonA canonB (if x % 2 = 0 then ⟨12, by decide⟩ else ⟨13, by decide⟩)
                (if y % 2 = 0 then ⟨11, by decide⟩ else ⟨10, by decide⟩) dir))).bit = bConst := by
        intro bits bConst hB dir
        cases dir with
        | east  => rw [hP.2.1, hSt.1]; unfold embedHoroKari; rw [decodeHoroXY_horoMat]; exact hB _ _
        | west  => rw [hP.2.2.1, hSt.2.1]; unfold embedHoroKari; rw [decodeHoroXY_horoMat]; exact hB _ _
        | north => rw [hP.2.2.2.1, hSt.2.2.1]; unfold embedHoroKari; rw [decodeHoroXY_horoMat]; exact hB _ _
        | south => rw [hP.2.2.2.2, hSt.2.2.2]; unfold embedHoroKari; rw [decodeHoroXY_horoMat]; exact hB _ _
      change (if isValidKariCell T (c0 (horoMat x y)) _ then _ else _) =
             (if isValidKariCell T (c1 (horoMat x y)) _ then _ else _)
      rw [hVal0, hVal1]; simp only [↓reduceIte]
      have hC0 : c0 (horoMat x y) = ⟨horoParityDock x y, some (τ x y), false⟩ := by
        unfold c0 embedHoroKari; rw [decodeHoroXY_horoMat]
      have hC1 : c1 (horoMat x y) = ⟨horoParityDock x y, some (τ x y), true⟩ := by
        unfold c1 embedHoroKari; rw [decodeHoroXY_horoMat]
      rw [hC0, hC1]; dsimp only; rw [hP.1]; dsimp only
      rw [hNbBit (fun _ _ => false) false (fun _ _ => rfl), hNbBit (fun _ _ => true) true (fun _ _ => rfl)]
      rfl
  have hEq := hInj hSame
  have hAt0 := congrArg (fun f => (f (horoMat 0 0)).bit) hEq
  have hb0 : (c0 (horoMat 0 0)).bit = false := by unfold c0 embedHoroKari; rw [decodeHoroXY_horoMat]
  have hb1 : (c1 (horoMat 0 0)).bit = true := by unfold c1 embedHoroKari; rw [decodeHoroXY_horoMat]
  rw [hb0, hb1] at hAt0; cases hAt0

private theorem isValidKariCell_bit_indep {Tile : Type} (T : DirectedWangTileSet Tile)
    (c1 c2 : KariCell Tile) (nb1 nb2 : Fin 24 → KariCell Tile)
    (hcd : c1.dock = c2.dock) (hct : c1.tile = c2.tile)
    (hnd : ∀ s, (nb1 s).dock = (nb2 s).dock) (hnt : ∀ s, (nb1 s).tile = (nb2 s).tile) :
    isValidKariCell T c1 nb1 = isValidKariCell T c2 nb2 := by
  unfold isValidKariCell; rw [hcd, hct]
  cases extractFrameQuad c2.dock with
  | none => rfl
  | some q =>
    rcases q with ⟨a, b, c, d⟩
    cases c2.tile with
    | none => rfl
    | some t => dsimp only; rw [hnd, hnt, hnd, hnt, hnd, hnt, hnd, hnt]

private theorem xor_fold_cycle {n : Nat} (hn : n ≥ 1) (f : Fin n → Bool) :
    (List.finRange n).foldl (fun acc k => xor acc (xor (f k) (f ⟨(k.val + 1) % n, Nat.mod_lt _ (by omega)⟩))) false = false := by
  -- Exact telescoping XOR identity on `Fin n`: `foldl xor init (f k ⊕ f(k+1))` cancels all intermediate terms!
  have hAux : ∀ (m : Nat) (hm : m ≤ n),
      ((List.finRange n).take m).foldl
        (fun acc k => xor acc (xor (f k) (f ⟨(k.val + 1) % n, Nat.mod_lt _ (by omega)⟩))) false =
      if m = 0 then false else xor (f ⟨0, by omega⟩) (f ⟨m % n, Nat.mod_lt _ (by omega)⟩) := by
    intro m
    induction m with
    | zero => intro _; simp
    | succ r ih =>
      intro hr
      have hTake : (List.finRange n).take (r + 1) = (List.finRange n).take r ++ [⟨r, by omega⟩] := by
        apply List.ext_getElem
        · simp [Nat.min_eq_left hr, Nat.min_eq_left (Nat.le_of_succ_le hr)]
        · intro i h1 h2
          by_cases hir : i < r
          · rw [List.getElem_append_left (by simp [Nat.min_eq_left (Nat.le_of_succ_le hr)]; omega)]
            simp
          · have hieq : i = r := by simp [Nat.min_eq_left hr] at h1; omega
            subst hieq
            simp [List.getElem_append_right, Nat.min_eq_left (Nat.le_of_succ_le hr)]
      rw [hTake, List.foldl_append, ih (Nat.le_of_succ_le hr)]
      simp only [List.foldl_cons, List.foldl_nil]
      cases r with
      | zero => simp
      | succ r' =>
        have hMod : (r' + 1) % n = r' + 1 := Nat.mod_eq_of_lt (by omega)
        simp only [Nat.succ_ne_zero, ↓reduceIte]
        have hEqFin : (⟨(r' + 1) % n, Nat.mod_lt _ (by omega)⟩ : Fin n) = ⟨r' + 1, by omega⟩ :=
          Fin.ext hMod
        rw [hEqFin]
        cases f ⟨0, by omega⟩ <;> cases f ⟨r' + 1, by omega⟩ <;>
          cases f ⟨(r' + 2) % n, Nat.mod_lt _ (by omega)⟩ <;> rfl
  have hFull := hAux n (Nat.le_refl n)
  rw [List.take_of_length_le (by simp)] at hFull
  rw [hFull, ite_eq_right (by omega)]
  have hModN : n % n = 0 := Nat.mod_self n
  have hFin0 : (⟨n % n, Nat.mod_lt _ (by omega)⟩ : Fin n) = ⟨0, by omega⟩ := Fin.ext hModN
  rw [hFin0]
  cases f ⟨0, by omega⟩ <;> rfl

private theorem validFiniteSnakeCycle_not_inj_and_not_surj {Tile : Type} (T : DirectedWangTileSet Tile)
    (hCyc : ValidFiniteSnakeCycle T) :
    ¬ Function.Injective (globalKari T) ∧ ¬ Function.Surjective (globalKari T) := by
  obtain ⟨bg, cyc, hLen, hNodup, hStep⟩ := hCyc
  have hDockTile : ∀ cfg : Mat5 → KariCell Tile, ∀ w,
      (globalKari T cfg w).dock = (cfg w).dock ∧ (globalKari T cfg w).tile = (cfg w).tile := by
    intro cfg w; unfold globalKari localKari
    split_ifs
    · cases extractFrameQuad (cfg w).dock with
      | none => exact ⟨rfl, rfl⟩
      | some q => rcases q with ⟨a, b, c, d⟩; cases hT : (cfg w).tile <;> simp [hT]
    · exact ⟨rfl, rfl⟩
  constructor
  · -- Non-injectivity: flip bits on the basin of attraction `S = {w | ∃ n, kariChain T bg n w ∈ cyc}`!
    intro hInj
    let inBasin (w : Mat5) : Prop := ∃ n : Nat, kariChain T bg n w ∈ cyc
    let : DecidablePred inBasin := Classical.decPred inBasin
    let c0 : Mat5 → KariCell Tile := fun w => ⟨(bg w).dock, (bg w).tile, false⟩
    let c1 : Mat5 → KariCell Tile := fun w => ⟨(bg w).dock, (bg w).tile, decide (inBasin w)⟩
    have hNextCyc : ∀ k : Fin cyc.length,
        kariNext T bg (cyc.get k) = cyc.get ⟨(k.val + 1) % cyc.length, Nat.mod_lt _ (by omega)⟩ := by
      intro k
      obtain ⟨hV, a, b, c, d, t, hQ, hT, hNext⟩ := hStep k
      unfold kariNext; rw [hV, hQ, hT]; exact hNext
    have hBasinStep : ∀ w : Mat5,
        isValidKariCell T (bg w) (fun s => bg (coxeterStep w s)) = true →
        (inBasin w ↔ inBasin (kariNext T bg w)) := by
      intro w _
      constructor
      · rintro ⟨n, hn⟩
        cases n with
        | zero =>
          simp only [kariChain] at hn
          obtain ⟨k, hk⟩ := List.mem_iff_get.mp hn
          refine ⟨0, ?_⟩
          simp only [kariChain, ← hk, hNextCyc k]
          exact List.get_mem ..
        | succ m => exact ⟨m, hn⟩
      · rintro ⟨m, hm⟩; exact ⟨m + 1, hm⟩
    have hInvalidNotBasin : ∀ w : Mat5,
        isValidKariCell T (bg w) (fun s => bg (coxeterStep w s)) = false → ¬ inBasin w := by
      intro w hInv ⟨n, hn⟩
      have hFix : ∀ m : Nat, kariChain T bg m w = w := by
        intro m; induction m with
        | zero => rfl
        | succ r ih => simp only [kariChain]; unfold kariNext; rw [hInv]; exact ih
      rw [hFix n] at hn
      obtain ⟨k, hk⟩ := List.mem_iff_get.mp hn
      have hV := (hStep k).1
      rw [hk, hInv] at hV; cases hV
    have hSame : globalKari T c0 = globalKari T c1 := by
      funext w
      have hVal0 : isValidKariCell T (c0 w) (fun s => c0 (coxeterStep w s)) =
          isValidKariCell T (bg w) (fun s => bg (coxeterStep w s)) :=
        isValidKariCell_bit_indep T _ _ _ _ rfl rfl (fun _ => rfl) (fun _ => rfl)
      have hVal1 : isValidKariCell T (c1 w) (fun s => c1 (coxeterStep w s)) =
          isValidKariCell T (bg w) (fun s => bg (coxeterStep w s)) :=
        isValidKariCell_bit_indep T _ _ _ _ rfl rfl (fun _ => rfl) (fun _ => rfl)
      unfold globalKari localKari
      rw [hVal0, hVal1]
      by_cases hv : isValidKariCell T (bg w) (fun s => bg (coxeterStep w s)) = true
      · simp only [hv, ↓reduceIte]
        have hSome : ∃ (a b c d : Fin 24) (t : Tile),
            extractFrameQuad (bg w).dock = some (a, b, c, d) ∧ (bg w).tile = some t := by
          unfold isValidKariCell at hv
          cases hQ : extractFrameQuad (bg w).dock with
          | none => rw [hQ] at hv; simp at hv
          | some q =>
            rcases q with ⟨a, b, c, d⟩
            cases hT : (bg w).tile with
            | none => rw [hQ, hT] at hv; simp at hv
            | some t => exact ⟨a, b, c, d, t, rfl, rfl⟩
        obtain ⟨a, b, c, d, t, hQ, hT⟩ := hSome
        have hN : kariNext T bg w = coxeterStep w (compassPort a b c d (T.dir t)) := by
          unfold kariNext; rw [hv, hQ, hT]; rfl
        have hIff := hBasinStep w hv
        rw [hN] at hIff
        simp only [c0, c1, hQ, hT]
        have hEqDec : decide (inBasin w) =
            decide (inBasin (coxeterStep w (compassPort a b c d (T.dir t)))) := by
          by_cases hb : inBasin w
          · rw [decide_eq_true hb, decide_eq_true (hIff.mp hb)]
          · rw [decide_eq_false hb, decide_eq_false (fun h => hb (hIff.mpr h))]
        rw [hEqDec]
        cases decide (inBasin (coxeterStep w (compassPort a b c d (T.dir t)))) <;> rfl
      · have hvf := Bool.eq_false_iff.mpr hv
        simp only [hvf, Bool.false_eq_true, ↓reduceIte, c0, c1]
        rw [decide_eq_false (hInvalidNotBasin w hvf)]
    have hEq := hInj hSame
    let w0 := cyc.get ⟨0, by omega⟩
    have hAt0 := congrArg (fun f => (f w0).bit) hEq
    have hIn0 : inBasin w0 := ⟨0, List.get_mem ..⟩
    simp only [c0, c1, decide_eq_true hIn0] at hAt0
    cases hAt0
  · -- Non-surjectivity: Garden-of-Eden parity defect on `cyc`!
    intro hSurj
    let w0 := cyc.get ⟨0, by omega⟩
    let tgt : Mat5 → KariCell Tile := fun w => ⟨(bg w).dock, (bg w).tile, decide (w = w0)⟩
    obtain ⟨pre, hPre⟩ := hSurj tgt
    have hPreBG : ∀ w, (pre w).dock = (bg w).dock ∧ (pre w).tile = (bg w).tile := fun w => by
      have h1 := congrFun hPre w
      have hDT := hDockTile pre w
      have hD : (globalKari T pre w).dock = (tgt w).dock := congrArg KariCell.dock h1
      have hT : (globalKari T pre w).tile = (tgt w).tile := congrArg KariCell.tile h1
      exact ⟨hDT.1.symm.trans hD, hDT.2.symm.trans hT⟩
    have hAtK : ∀ k : Fin cyc.length,
        (tgt (cyc.get k)).bit =
          xor (pre (cyc.get k)).bit (pre (cyc.get ⟨(k.val + 1) % cyc.length, Nat.mod_lt _ (by omega)⟩)).bit := by
      intro k
      obtain ⟨hV, a, b, c, d, t, hQ, hT, hNext⟩ := hStep k
      have hEq := congrArg KariCell.bit (congrFun hPre (cyc.get k))
      rw [← hEq]; unfold globalKari localKari
      have hV' : isValidKariCell T (pre (cyc.get k)) (fun s => pre (coxeterStep (cyc.get k) s)) = true := by
        rw [isValidKariCell_bit_indep T _ (bg (cyc.get k)) _ (fun s => bg (coxeterStep (cyc.get k) s))
              (hPreBG _).1 (hPreBG _).2 (fun s => (hPreBG _).1) (fun s => (hPreBG _).2)]
        exact hV
      rw [hV']; simp only [↓reduceIte, (hPreBG _).1, (hPreBG _).2, hQ, hT, hNext]
    have hSumFalse : (List.finRange cyc.length).foldl (fun acc k => xor acc (tgt (cyc.get k)).bit) false = false := by
      have hFoldEq : ∀ (l : List (Fin cyc.length)) (init : Bool),
          l.foldl (fun acc k => xor acc (tgt (cyc.get k)).bit) init =
          l.foldl (fun acc k => xor acc (xor (pre (cyc.get k)).bit
            (pre (cyc.get ⟨(k.val + 1) % cyc.length, Nat.mod_lt _ (by omega)⟩)).bit)) init := by
        intro l; induction l with
        | nil => intro _; rfl
        | cons x xs ih => intro init; simp only [List.foldl_cons, hAtK x]; exact ih _
      rw [hFoldEq]
      exact xor_fold_cycle hLen (fun k => (pre (cyc.get k)).bit)
    have hSumTrue : (List.finRange cyc.length).foldl (fun acc k => xor acc (tgt (cyc.get k)).bit) false = true := by
      -- For `k = 0`, `tgt (cyc.get 0).bit = true`; for `k > 0`, `cyc.get k ≠ w0` by `hNodup`, so `bit = false`!
      have hFoldZero : ∀ (l : List (Fin cyc.length)) (init : Bool),
          (∀ k ∈ l, k.val ≠ 0) →
          l.foldl (fun acc k => xor acc (tgt (cyc.get k)).bit) init = init := by
        intro l; induction l with
        | nil => intro _ _; rfl
        | cons x xs ih =>
          intro init hNe
          have hx0 : x.val ≠ 0 := hNe x (List.mem_cons_self ..)
          have hNeW : cyc.get x ≠ w0 := fun hEq => hx0 (by
            have hIdx := (List.Nodup.get_inj_iff hNodup).mp hEq
            exact congrArg Fin.val hIdx)
          have hBitF : (tgt (cyc.get x)).bit = false := decide_eq_false hNeW
          simp only [List.foldl_cons, hBitF, Bool.xor_false]
          exact ih init (fun k hk => hNe k (List.mem_cons_of_mem _ hk))
      have hCons : List.finRange cyc.length = ⟨0, by omega⟩ :: (List.finRange cyc.length).tail := by
        cases hL : List.finRange cyc.length with
        | nil =>
          have hLen0 := congrArg List.length hL
          simp only [List.length_finRange, List.length_nil] at hLen0
          omega
        | cons a rest =>
          have ha : a = ⟨0, by omega⟩ := by
            have h0 : (List.finRange cyc.length)[0]'(by simp; omega) = ⟨0, by omega⟩ := by simp
            simp only [hL, List.getElem_cons_zero] at h0
            exact h0
          subst ha; rfl
      rw [hCons, List.foldl_cons]
      have hBit0 : (tgt (cyc.get ⟨0, by omega⟩)).bit = true := by simp [tgt, w0]
      rw [hBit0, Bool.false_xor]
      refine hFoldZero _ true fun k hk => ?_
      have hndFR : (List.finRange cyc.length).Nodup := List.nodup_finRange cyc.length
      rw [hCons, List.nodup_cons] at hndFR
      intro h0
      exact hndFR.1 (by have : k = ⟨0, by omega⟩ := Fin.ext h0; rwa [← this])
    rw [hSumTrue] at hSumFalse; cases hSumFalse

/-- Finite XOR peel along `kariChain` for the explicit Kari bijection inverse. -/
private def peelXor {Tile : Type} (T : DirectedWangTileSet Tile) (y : Mat5 → KariCell Tile) : Nat → Mat5 → Bool
  | 0, w => (y w).bit
  | n + 1, w =>
    if isValidKariCell T (y w) (fun s => y (coxeterStep w s)) then
      xor (y w).bit (peelXor T y n (kariNext T y w))
    else (y w).bit

private theorem noInfiniteValidChain_bijective {Tile : Type} (T : DirectedWangTileSet Tile)
    (hNoInf : NoInfiniteValidChain T) : Function.Bijective (globalKari T) := by
  -- Explicit peeling inverse: for any `y : Mat5 → KariCell Tile` and cell `w`,
  -- follow `kariChain T y` until the first invalid cell `n`, and XOR the bits along `0..n`!
  have hDockTile : ∀ (cfg : Mat5 → KariCell Tile) (w : Mat5),
      (globalKari T cfg w).dock = (cfg w).dock ∧ (globalKari T cfg w).tile = (cfg w).tile := by
    intro cfg w; unfold globalKari localKari
    split_ifs
    · cases extractFrameQuad (cfg w).dock with
      | none => exact ⟨rfl, rfl⟩
      | some q => rcases q with ⟨a, b, c, d⟩; cases hT : (cfg w).tile <;> simp [hT]
    · exact ⟨rfl, rfl⟩
  have hValidEq : ∀ (cfg1 cfg2 : Mat5 → KariCell Tile),
      (∀ w, (cfg1 w).dock = (cfg2 w).dock ∧ (cfg1 w).tile = (cfg2 w).tile) →
      (∀ w, isValidKariCell T (cfg1 w) (fun s => cfg1 (coxeterStep w s)) =
            isValidKariCell T (cfg2 w) (fun s => cfg2 (coxeterStep w s))) ∧
      (∀ w, kariNext T cfg1 w = kariNext T cfg2 w) := by
    intro cfg1 cfg2 hDT
    have hV : ∀ w, isValidKariCell T (cfg1 w) (fun s => cfg1 (coxeterStep w s)) =
        isValidKariCell T (cfg2 w) (fun s => cfg2 (coxeterStep w s)) := fun w =>
      isValidKariCell_bit_indep T _ _ _ _ (hDT w).1 (hDT w).2 (fun s => (hDT _).1) (fun s => (hDT _).2)
    refine ⟨hV, fun w => ?_⟩
    unfold kariNext; rw [hV w, (hDT w).1, (hDT w).2]
  have hChainEq : ∀ (cfg1 cfg2 : Mat5 → KariCell Tile),
      (∀ w, (cfg1 w).dock = (cfg2 w).dock ∧ (cfg1 w).tile = (cfg2 w).tile) →
      ∀ n w, kariChain T cfg1 n w = kariChain T cfg2 n w := by
    intro cfg1 cfg2 hDT n; induction n with
    | zero => intro _; rfl
    | succ m ih => intro w; simp only [kariChain, (hValidEq cfg1 cfg2 hDT).2 w, ih]
  have hBitStep : ∀ (cfg : Mat5 → KariCell Tile) (w : Mat5),
      (globalKari T cfg w).bit =
        if isValidKariCell T (cfg w) (fun s => cfg (coxeterStep w s)) then
          xor (cfg w).bit (cfg (kariNext T cfg w)).bit
        else (cfg w).bit := by
    intro cfg w
    unfold globalKari localKari kariNext
    by_cases hv : isValidKariCell T (cfg w) (fun s => cfg (coxeterStep w s)) = true
    · simp only [hv, ↓reduceIte]
      have hSome : ∃ (a b c d : Fin 24) (t : Tile),
          extractFrameQuad (cfg w).dock = some (a, b, c, d) ∧ (cfg w).tile = some t := by
        unfold isValidKariCell at hv
        cases hQ : extractFrameQuad (cfg w).dock with
        | none => rw [hQ] at hv; simp at hv
        | some q =>
          rcases q with ⟨a, b, c, d⟩
          cases hT : (cfg w).tile with
          | none => rw [hQ, hT] at hv; simp at hv
          | some t => exact ⟨a, b, c, d, t, rfl, rfl⟩
      obtain ⟨a, b, c, d, t, hQ, hT⟩ := hSome
      rw [hQ, hT]
    · simp only [Bool.eq_false_iff.mpr hv, Bool.false_eq_true, ↓reduceIte]
  have hPeelStab : ∀ (y : Mat5 → KariCell Tile) (n m : Nat) (w : Mat5),
      isValidKariCell T (y (kariChain T y n w)) (fun s => y (coxeterStep (kariChain T y n w) s)) = false →
      n ≤ m → peelXor T y m w = peelXor T y n w := by
    intro y n
    induction n with
    | zero =>
      intro m w hInv _
      cases m with
      | zero => rfl
      | succ m' => simp only [peelXor, kariChain] at hInv ⊢; simp [hInv]
    | succ k ih =>
      intro m w hInv hle
      cases m with
      | zero => omega
      | succ m' =>
        simp only [peelXor]
        split_ifs
        · congr 1; exact ih m' (kariNext T y w) hInv (by omega)
        · rfl
  have hPeelRec : ∀ (y : Mat5 → KariCell Tile) (n : Nat) (w : Mat5),
      isValidKariCell T (y (kariChain T y n w)) (fun s => y (coxeterStep (kariChain T y n w) s)) = false →
      peelXor T y n w =
        if isValidKariCell T (y w) (fun s => y (coxeterStep w s)) then
          xor (y w).bit (peelXor T y n (kariNext T y w))
        else (y w).bit := by
    intro y n w hInv
    have hSt := hPeelStab y n (n + 1) w hInv (Nat.le_succ n)
    rw [← hSt]; rfl
  constructor
  · -- Injectivity: peel backward by induction on termination length `n`!
    intro c1 c2 hEq
    have hDT : ∀ w, (c1 w).dock = (c2 w).dock ∧ (c1 w).tile = (c2 w).tile := fun w => by
      have h1 := hDockTile c1 w; have h2 := hDockTile c2 w; rw [hEq] at h1
      exact ⟨h1.1.symm.trans h2.1, h1.2.symm.trans h2.2⟩
    have hBitEq : ∀ (n : Nat) (w : Mat5),
        isValidKariCell T (c1 (kariChain T c1 n w)) (fun s => c1 (coxeterStep (kariChain T c1 n w) s)) = false →
        (c1 w).bit = (c2 w).bit := by
      intro n; induction n with
      | zero =>
        intro w hInv
        have h1 := hBitStep c1 w; have h2 := hBitStep c2 w
        have hInv2 : isValidKariCell T (c2 w) (fun s => c2 (coxeterStep w s)) = false := by
          rw [← (hValidEq c1 c2 hDT).1 w]; exact hInv
        simp only [kariChain] at hInv
        rw [hInv] at h1; rw [hInv2] at h2
        simp only [Bool.false_eq_true, ↓reduceIte] at h1 h2
        rw [← h1, ← h2, hEq]
      | succ m ih =>
        intro w hInv
        have h1 := hBitStep c1 w; have h2 := hBitStep c2 w
        rw [hEq, (hValidEq c1 c2 hDT).1 w, (hValidEq c1 c2 hDT).2 w] at h1
        by_cases hv : isValidKariCell T (c2 w) (fun s => c2 (coxeterStep w s)) = true
        · rw [hv] at h1 h2; simp only [↓reduceIte] at h1 h2
          have hNextEq : (c1 (kariNext T c2 w)).bit = (c2 (kariNext T c2 w)).bit := by
            rw [← (hValidEq c1 c2 hDT).2 w]; exact ih (kariNext T c1 w) hInv
          rw [hNextEq] at h1
          have hXor : xor (c1 w).bit (c2 (kariNext T c2 w)).bit = xor (c2 w).bit (c2 (kariNext T c2 w)).bit :=
            h1.symm.trans h2
          cases hB1 : (c1 w).bit <;> cases hB2 : (c2 w).bit <;> cases hBn : (c2 (kariNext T c2 w)).bit <;>
            simp [hB1, hB2, hBn] at hXor ⊢
        · have hvf := Bool.eq_false_iff.mpr hv
          rw [hvf] at h1 h2; simp only [Bool.false_eq_true, ↓reduceIte] at h1 h2
          exact h1.symm.trans h2
    funext w
    obtain ⟨n, hn⟩ := hNoInf c1 w
    cases hc1 : c1 w with | mk d1 t1 b1 =>
    cases hc2 : c2 w with | mk d2 t2 b2 =>
    have hD := (hDT w).1; have hT := (hDT w).2; have hB := hBitEq n w hn
    rw [hc1, hc2] at hD hT hB; simp only at hD hT hB; subst hD; subst hT; subst hB; rfl
  · -- Surjectivity: construct explicit preimage via `peelXor` at Classical.choose termination depth!
    intro y
    let depth (w : Mat5) : Nat := Classical.choose (hNoInf y w)
    have hDepthSpec : ∀ w, isValidKariCell T (y (kariChain T y (depth w) w))
        (fun s => y (coxeterStep (kariChain T y (depth w) w) s)) = false :=
      fun w => Classical.choose_spec (hNoInf y w)
    let x : Mat5 → KariCell Tile := fun w => ⟨(y w).dock, (y w).tile, peelXor T y (depth w) w⟩
    refine ⟨x, ?_⟩
    funext w
    have hDT : ∀ u, (x u).dock = (y u).dock ∧ (x u).tile = (y u).tile := fun _ => ⟨rfl, rfl⟩
    have hDTOut := hDockTile x w
    have hBitOut := hBitStep x w
    rw [(hValidEq x y hDT).1 w, (hValidEq x y hDT).2 w] at hBitOut
    have hBitY : (globalKari T x w).bit = (y w).bit := by
      rw [hBitOut]
      by_cases hv : isValidKariCell T (y w) (fun s => y (coxeterStep w s)) = true
      · simp only [hv, ↓reduceIte]
        set w' := kariNext T y w
        set M := max (depth w) (depth w' + 1)
        have hMw : peelXor T y (depth w) w = peelXor T y M w :=
          (hPeelStab y (depth w) M w (hDepthSpec w) (Nat.le_max_left _ _)).symm
        have hMw' : peelXor T y (depth w') w' = peelXor T y (M - 1) w' :=
          (hPeelStab y (depth w') (M - 1) w' (hDepthSpec w') (by omega)).symm
        have hMge : M = (M - 1) + 1 := by omega
        change xor (peelXor T y (depth w) w) (peelXor T y (depth w') w') = (y w).bit
        rw [hMw, hMw']
        have hUnfold : peelXor T y M w = xor (y w).bit (peelXor T y (M - 1) w') := by
          conv_lhs => rw [hMge]
          simp only [peelXor, hv, ↓reduceIte]; rfl
        rw [hUnfold]
        cases (y w).bit <;> cases peelXor T y (M - 1) w' <;> rfl
      · have hvf := Bool.eq_false_iff.mpr hv
        simp only [hvf, Bool.false_eq_true, ↓reduceIte]
        change peelXor T y (depth w) w = (y w).bit
        rw [hPeelRec y (depth w) w (hDepthSpec w), hvf]; rfl
    have hDTY : (globalKari T x w).dock = (y w).dock ∧ (globalKari T x w).tile = (y w).tile := hDTOut
    cases hg : globalKari T x w with | mk d1 t1 b1 =>
    cases hy : y w with | mk d2 t2 b2 =>
    rw [hg, hy] at hDTY hBitY
    obtain ⟨rfl, rfl⟩ := hDTY; subst hBitY; rfl

/-- Concrete 4-tile `2 × 2` periodic directed-snake cycle tile set (`T_cyc`) on `{3,4,3,4}`:
    `(0,0)→east→(1,0)→north→(1,1)→west→(0,1)→south→(0,0)`. -/
def tileSetCycle4 : DirectedWangTileSet (Fin 4) where
  matchH a b := (a.val == 0 && b.val == 1) || (a.val == 1 && b.val == 0) ||
                (a.val == 2 && b.val == 3) || (a.val == 3 && b.val == 2)
  matchV a b := (a.val == 0 && b.val == 3) || (a.val == 3 && b.val == 0) ||
                (a.val == 1 && b.val == 2) || (a.val == 2 && b.val == 1)
  dir
    | ⟨0, _⟩ => .east
    | ⟨1, _⟩ => .north
    | ⟨2, _⟩ => .west
    | ⟨3, _⟩ => .south

/-- Concrete non-tilable 1-tile set (`T_empty`) with `matchH = false`: every cell is locally invalid. -/
def tileSetEmpty1 : DirectedWangTileSet Unit where
  matchH _ _ := false
  matchV _ _ := false
  dir _ := .east

/-- **Headline Theorem 6 (Open Problem 5 — Strict `1,152`-Element `W(F_4)`-Isotropic Kari / Wang-Tile Reduction):**
    For EVERY directed 2D Wang tile set `T` on `{3,4,3,4}`:
    1. **Strict `1,152`-Element `W(F_4)`-Isotropy:** `localKari T` commutes with ALL `1,152` elements
       `g : WF4Elem` (proper AND improper reflections!).
    2. **Exact Injective `ℤ^2` Horosphere Embedding:** `horoMat : Int → Int → Mat5` recovers exact
       linear coordinates `(8 x, 8 y)` and is injective on all of `ℤ × ℤ`.
    3. **Infinite Tiling `⇒` Non-Injective:** `ValidZ2Tiling T → ¬ Function.Injective (globalKari T)`
       (explicit `c_0 ≠ c_1` witness on the embedded horosphere `H ⊂ {3,4,3,4}`).
    4. **Finite Closed Snake Cycle `⇒` Non-Injective & Non-Surjective (ZERO Moore-Myhill):**
       `ValidFiniteSnakeCycle T → ¬ Function.Injective (globalKari T) ∧ ¬ Function.Surjective (globalKari T)`.
    5. **No Infinite Valid Chain `⇒` Bijective (Both Injective & Surjective):**
       `NoInfiniteValidChain T → Function.Bijective (globalKari T)`.
    6. **Concrete Certified Witnesses:** `globalKari tileSetCycle4` is NEITHER injective NOR surjective,
       while `globalKari tileSetEmpty1` IS bijective.

    **Scope Note:** Lean proves the exact structural reduction properties of `globalKari T` listed in
    items 1 through 6 above (`1,152`-element `W(F_4)` isotropy, `horoMat` injectivity,
    `ValidZ2Tiling T → ¬ Injective`, `ValidFiniteSnakeCycle T → ¬ Injective ∧ ¬ Surjective`, and
    `NoInfiniteValidChain T → Bijective` without Moore-Myhill). Kari's (1990/1994) /
    Gurevich-Koryakov's (1972) 2D plane-filling directed-snake undecidability theorem and the
    pullback from arbitrary infinite valid `Mat5` chains to `ℤ^2` tilings are external published
    premises reduced from, not formalized inside Lean. -/
theorem thm_op5_wf4_isotropic_kari_reduction :
    (∀ (Tile : Type) (T : DirectedWangTileSet Tile) (g : WF4Elem)
       (center : KariCell Tile) (nb : Fin 24 → KariCell Tile),
      localKari T (actKariCell g center) (fun i => actKariCell g (nb (wf4PermInv g i))) =
        actKariCell g (localKari T center nb)) ∧
    (∀ x y : Int,
      twiceForm (mat5Vec (horoMat x y) baseCenter) horoDiffE = ZSqrt2.ofInt (8 * x) ∧
      twiceForm (mat5Vec (horoMat x y) baseCenter) horoDiffN = ZSqrt2.ofInt (8 * y)) ∧
    (∀ x1 y1 x2 y2 : Int, horoMat x1 y1 = horoMat x2 y2 → x1 = x2 ∧ y1 = y2) ∧
    (∀ (Tile : Type) (T : DirectedWangTileSet Tile),
      ValidZ2Tiling T → ¬ Function.Injective (globalKari T)) ∧
    (∀ (Tile : Type) (T : DirectedWangTileSet Tile),
      ValidFiniteSnakeCycle T → ¬ Function.Injective (globalKari T) ∧ ¬ Function.Surjective (globalKari T)) ∧
    (∀ (Tile : Type) (T : DirectedWangTileSet Tile),
      NoInfiniteValidChain T → Function.Bijective (globalKari T)) ∧
    (¬ Function.Injective (globalKari tileSetCycle4) ∧
     ¬ Function.Surjective (globalKari tileSetCycle4) ∧
     Function.Bijective (globalKari tileSetEmpty1)) := by
  have hCyc4 : ValidFiniteSnakeCycle tileSetCycle4 := by
    let τ : Int → Int → Fin 4 := fun x y =>
      if x % 2 = 0 then (if y % 2 = 0 then ⟨0, by decide⟩ else ⟨3, by decide⟩)
      else (if y % 2 = 0 then ⟨1, by decide⟩ else ⟨2, by decide⟩)
    have hH : ∀ x y : Int, tileSetCycle4.matchH (τ x y) (τ (x + 1) y) = true := by
      intro x y; dsimp only [τ, tileSetCycle4]
      by_cases hx : x % 2 = 0 <;> by_cases hy : y % 2 = 0
      · simp [hx, hy, show (x + 1) % 2 ≠ 0 by omega]
      · simp [hx, hy, show (x + 1) % 2 ≠ 0 by omega]
      · simp [hx, hy, show (x + 1) % 2 = 0 by omega]
      · simp [hx, hy, show (x + 1) % 2 = 0 by omega]
    have hV : ∀ x y : Int, tileSetCycle4.matchV (τ x y) (τ x (y + 1)) = true := by
      intro x y; dsimp only [τ, tileSetCycle4]
      by_cases hx : x % 2 = 0 <;> by_cases hy : y % 2 = 0
      · simp [hx, hy, show (y + 1) % 2 ≠ 0 by omega]
      · simp [hx, hy, show (y + 1) % 2 = 0 by omega]
      · simp [hx, hy, show (y + 1) % 2 ≠ 0 by omega]
      · simp [hx, hy, show (y + 1) % 2 = 0 by omega]
    let bg := embedHoroKari τ (fun _ _ => false)
    let cyc : List Mat5 := [horoMat 0 0, horoMat 1 0, horoMat 1 1, horoMat 0 1]
    have hNodup : cyc.Nodup := by
      dsimp only [cyc]
      simp only [List.nodup_cons, List.mem_cons, List.not_mem_nil, or_false, not_or, not_false_eq_true,
        List.nodup_nil, and_true]
      refine ⟨⟨fun h => by have := horoMat_injective h; omega,
               fun h => by have := horoMat_injective h; omega,
               fun h => by have := horoMat_injective h; omega⟩,
              ⟨fun h => by have := horoMat_injective h; omega,
               fun h => by have := horoMat_injective h; omega⟩,
              fun h => by have := horoMat_injective h; omega⟩
    refine ⟨bg, cyc, by decide, hNodup, fun k => ?_⟩
    fin_cases k
    · -- k = 0: (0,0) -> east -> (1,0)
      refine ⟨embedHoroKari_valid tileSetCycle4 τ hH hV _ 0 0,
        canonA, canonB, ⟨12, by decide⟩, ⟨11, by decide⟩, ⟨0, by decide⟩, ?_, ?_, ?_⟩
      · change extractFrameQuad (bg (horoMat 0 0)).dock = _; unfold bg embedHoroKari; rw [decodeHoroXY_horoMat]; decide
      · change (bg (horoMat 0 0)).tile = _; unfold bg embedHoroKari; rw [decodeHoroXY_horoMat]; decide
      · change coxeterStep (horoMat 0 0) (compassPort canonA canonB ⟨12, by decide⟩ ⟨11, by decide⟩ .east) = horoMat 1 0
        rw [show compassPort canonA canonB ⟨12, by decide⟩ ⟨11, by decide⟩ .east = horoSlotE 0 by decide,
            (horoMat_steps 0 0).1]; rfl
    · -- k = 1: (1,0) -> north -> (1,1)
      refine ⟨embedHoroKari_valid tileSetCycle4 τ hH hV _ 1 0,
        canonA, canonB, ⟨13, by decide⟩, ⟨11, by decide⟩, ⟨1, by decide⟩, ?_, ?_, ?_⟩
      · change extractFrameQuad (bg (horoMat 1 0)).dock = _; unfold bg embedHoroKari; rw [decodeHoroXY_horoMat]; decide
      · change (bg (horoMat 1 0)).tile = _; unfold bg embedHoroKari; rw [decodeHoroXY_horoMat]; decide
      · change coxeterStep (horoMat 1 0) (compassPort canonA canonB ⟨13, by decide⟩ ⟨11, by decide⟩ .north) = horoMat 1 1
        rw [show compassPort canonA canonB ⟨13, by decide⟩ ⟨11, by decide⟩ .north = horoSlotN 0 by decide,
            (horoMat_steps 1 0).2.2.1]; rfl
    · -- k = 2: (1,1) -> west -> (0,1)
      refine ⟨embedHoroKari_valid tileSetCycle4 τ hH hV _ 1 1,
        canonA, canonB, ⟨13, by decide⟩, ⟨10, by decide⟩, ⟨2, by decide⟩, ?_, ?_, ?_⟩
      · change extractFrameQuad (bg (horoMat 1 1)).dock = _; unfold bg embedHoroKari; rw [decodeHoroXY_horoMat]; decide
      · change (bg (horoMat 1 1)).tile = _; unfold bg embedHoroKari; rw [decodeHoroXY_horoMat]; decide
      · change coxeterStep (horoMat 1 1) (compassPort canonA canonB ⟨13, by decide⟩ ⟨10, by decide⟩ .west) = horoMat 0 1
        rw [show compassPort canonA canonB ⟨13, by decide⟩ ⟨10, by decide⟩ .west = horoSlotW 1 by decide,
            (horoMat_steps 1 1).2.1]; rfl
    · -- k = 3: (0,1) -> south -> (0,0)
      refine ⟨embedHoroKari_valid tileSetCycle4 τ hH hV _ 0 1,
        canonA, canonB, ⟨12, by decide⟩, ⟨10, by decide⟩, ⟨3, by decide⟩, ?_, ?_, ?_⟩
      · change extractFrameQuad (bg (horoMat 0 1)).dock = _; unfold bg embedHoroKari; rw [decodeHoroXY_horoMat]; decide
      · change (bg (horoMat 0 1)).tile = _; unfold bg embedHoroKari; rw [decodeHoroXY_horoMat]; decide
      · dsimp only [cyc, tileSetCycle4]
        simp only [List.length_cons, List.length_nil, Nat.reduceAdd, Nat.reduceMod]
        change coxeterStep (horoMat 0 1) (compassPort canonA canonB ⟨12, by decide⟩ ⟨10, by decide⟩ .south) = horoMat 0 0
        rw [show compassPort canonA canonB ⟨12, by decide⟩ ⟨10, by decide⟩ .south = horoSlotS 1 by decide,
            (horoMat_steps 0 1).2.2.2]; rfl
  have hEmptyNoInf : NoInfiniteValidChain tileSetEmpty1 := by
    intro cfg w; refine ⟨0, ?_⟩
    simp only [kariChain]; unfold isValidKariCell
    cases extractFrameQuad (cfg w).dock with
    | none => rfl
    | some q =>
      rcases q with ⟨a, b, c, d⟩
      cases (cfg w).tile with
      | none => rfl
      | some t =>
        dsimp only
        cases extractFrameQuad (cfg (coxeterStep w (compassPort a b c d .east))).dock <;> try rfl
        cases (cfg (coxeterStep w (compassPort a b c d .east))).tile <;> try rfl
        cases extractFrameQuad (cfg (coxeterStep w (compassPort a b c d .west))).dock <;> try rfl
        cases (cfg (coxeterStep w (compassPort a b c d .west))).tile <;> try rfl
        cases extractFrameQuad (cfg (coxeterStep w (compassPort a b c d .north))).dock <;> try rfl
        cases (cfg (coxeterStep w (compassPort a b c d .north))).tile <;> try rfl
        cases extractFrameQuad (cfg (coxeterStep w (compassPort a b c d .south))).dock <;> try rfl
        cases (cfg (coxeterStep w (compassPort a b c d .south))).tile <;> try rfl
        simp [tileSetEmpty1]
  have hCyc4Res := validFiniteSnakeCycle_not_inj_and_not_surj tileSetCycle4 hCyc4
  exact ⟨fun _ T g center nb => localKari_wf4_isotropic T g center nb,
    horoMat_linear_coords, fun _ _ _ _ h => horoMat_injective h,
    fun _ T h => validZ2Tiling_not_injective T h,
    fun _ T h => validFiniteSnakeCycle_not_inj_and_not_surj T h,
    fun _ T h => noInfiniteValidChain_bijective T h,
    ⟨hCyc4Res.1, hCyc4Res.2, noInfiniteValidChain_bijective tileSetEmpty1 hEmptyNoInf⟩⟩

end FullSymmetry
end Vibe
