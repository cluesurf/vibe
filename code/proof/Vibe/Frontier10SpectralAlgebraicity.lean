module

public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Rat.Defs
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Vibe.CoxeterTransport
public import Vibe.CuspGrowth
public import Vibe.SpectralSharp
public import Vibe.SpectralAndContours

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 10 Track 10A (`OP4`): Spectral Closure, Cartier-Foata Normal Forms, Variational & Schur Bridges, and Algebraicity Boundary

Lean `4.35.0` + Mathlib `v4.35.0` formalization of six headline pure-mathematics bridges for
Open Problem 4 (the spectral radius `ρ({3,4,3,4})` of the 24-regular right-angled Coxeter group
Cayley graph `Cay(W(Γ_24), S)`):

1. **`Vibe.Frontier10.thm_f10_sp_gamma24_racg_commutation_structure`:**
   Certifies the complete commutation graph axioms of `W(Γ_24)` directly from `Vibe.CuspGrowth.adj24`
   (`dot4 (d4RootOf a) (d4RootOf b) = 1`, equivalent to hyperbolic orthogonality `2 B(n_a, n_b) = 0`):
   irreflexivity, symmetry, uniform degree `8` (`192` ordered / `96` unordered commuting edges),
   `96` commuting triangles, `0` 4-cliques, exact `O^+(4,1; ℤ[√2])` reflection commutation, exact
   contrast with the Euclidean `D_4` zero-dot graph (`dot4 = 0`: degree `6`, `144` ordered / `72`
   unordered non-commuting pairs with `2 B(n_a, n_b) = -2`), exact octahedral cusp link `K_{2,2,2}`
   (`6` vertices, cusp-degree `4`, `12` edges, `8` triangles), and exact 3-cube wall link `Q_3`
   (`8` vertices, wall-degree `3`, `12` edges, `0` triangles).
2. **`Vibe.Frontier10.thm_f10_sp_tits_cartier_foata_normal_form_step`:**
   Establishes exact `O^+(4,1; ℤ[√2])` word-evaluation invariances for RACG involutions
   (`w1 ++ [a, a] ++ w2 ↦ w1 ++ w2`) and commuting swaps (`adj24 a b = true → w1 ++ [a, b] ++ w2 ↦
   w1 ++ [b, a] ++ w2`), proves sorted-clique insertion invariance under `evalRACG`, proves strict
   uniqueness of canonical strictly-ascending commuting cliques and left-greedy Cartier-Foata clique
   sequences sharing the same block vertex sets, and certifies closed right-step transitions
   `cfStepClique` of size `1 ≤ |c'| ≤ 3` across all `217` cliques of `Γ_24`.
3. **`Vibe.Frontier10.thm_f10_sp_variational_finite_subgraph_rayleigh_lift`:**
   Proves the unconditional variational finite-subgraph Rayleigh-Ritz lower bound lift over ANY
   (finite or infinite) vertex type `V` with `[DecidableEq V]`: zero-extension `extZero S f` is
   exact-isometric for both `normSqOn` and `quadOn` on every finite superset `T ⊇ S`, every nonzero
   finitely supported vector `f` on `S` satisfies `0 < normSqOn S f` and
   `quadOn S A f / normSqOn S f ≤ ρ` whenever `ρ` bounds finite-support quadratic forms, and every
   exact integer witness `L_num * normSq ≤ L_den * quadForm` lifts directly to `(L_num : ℝ) / L_den ≤ ρ`.
4. **`Vibe.Frontier10.thm_f10_sp_weighted_schur_nagnibeda_upper_certificate`:**
   Proves the exact rational (`ℚ`) and real (`ℝ`) two-sided weighted Schur / Collatz-Wielandt
   operator-norm bound (`|⟨x, M x⟩| ≤ U ⟨x, x⟩` and `|λ| ≤ U` for every eigenpair of symmetric
   nonnegative `M`), the all-power `k : ℕ` non-symmetric Collatz-Wielandt matrix-vector bound
   `0 ≤ M^k w ≤ U^k w` for arbitrary nonnegative finite quotient matrices `M`, and the direct bridge
   to `Vibe.SpectralAndContours.thm_sc_rat_reciprocal_schur_bound` and the **Depth-3 Lean-kernel
   Nagnibeda ceiling** (`169` states, `≤ 1004723003981 / 87717000000`). Deeper upper bounds up to
   **Depth 7** (`10,483,005` states, `≤ 789343379044279 / 68979860000000`) and multi-step
   Cartier-Foata lower bounds are external **exact-arithmetic Rust certificates** (computed outside
   the Lean kernel by `spectral-depth8-p10-rust` and audited via exact BigInt cross-multiplication),
   justified analytically by the general operator-norm and Rayleigh-Ritz theorems proved here.
5. **`Vibe.Frontier10.thm_f10_sp_quadratic_survivor_exclusion_criterion`:**
   Certifies exact algebraic arithmetic for the `H = 5` shifted quadratic survivor
   `4 y^2 + 5 y - 3 = 0` (`y = ρ - 11`, discriminant `5^2 + 4 * 4 * 3 = 73`, `73` non-square in `ℤ`),
   12-digit exact rational brackets `854400374531 / 10^11 < √73 < 854400374532 / 10^11` and
   `1144300046816 / 10^11 < x_* < 1144300046817 / 10^11`, strict monotonicity on `[11, ∞)`, exact
   containment/exclusion sign criteria for arbitrary `[L, U]` (`11 ≤ L ≤ U`), and exact integer
   cross-multiplication equivalence.
6. **`Vibe.Frontier10.thm_f10_sp_tier_c_transcendence_and_algebraicity_boundary`:**
   Proves the formal finite-bracket non-deducibility boundary for any strict open rational bracket
   `(L, U)` (`L < U : ℚ`): constructively proves `√2 ∉ ℚ`, proves every `(L, U)` contains infinitely
   many pairwise distinct rationals AND infinitely many pairwise distinct quadratic irrationals
   (explicit affine translates/scalings of `√2`), proves finite-depth brackets unconditionally
   certify Tier-A refutation (`ρ ≠ x_0`) whenever `x_0 ∉ [L, U]`, and proves no predicate implied
   solely by `ρ ∈ [L, U]` (`L < U`) can deduce a point value `ρ = x_0` or deduce rationality vs
   irrationality of `ρ`. Note: this theorem uses explicit rational and `√2`-derived irrational
   witnesses and does NOT construct a formal Mathlib `Transcendental` witness.

Certificate provenance boundary: concrete Lean-kernel Nagnibeda upper certification in this
formalization is at **Depth 3** (`169` states, `1004723003981 / 87717000000`, imported from
`Vibe.SpectralAndContours`), distinct from the external **Depth-7 exact-arithmetic Rust
certificates** (`10,483,005` states) verified outside the Lean kernel.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `unsafe`, zero `implemented_by`,
zero `open Classical`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier10

open Matrix

/-! ============================================================================================
    SECTION 1: Exact `W(Γ_24)` Right-Angled Commutation Graph, `D_4` Orthogonality & Links
    ============================================================================================ -/

/-- Euclidean `D_4` zero-dot predicate (`r_a · r_b = 0`, distinct from hyperbolic orthogonality
    `adj24` where `r_a · r_b = 1` and `2 B(n_a, n_b) = 0`). -/
def euclidOrth24 (a b : Fin 24) : Bool :=
  decide (dot4 (d4RootOf a) (d4RootOf b) = 0)

/-- Total number of ordered pairs `(a, b) ∈ Fin 24 × Fin 24` satisfying a boolean relation `rel`. -/
def orderedPairsCount24 (rel : Fin 24 → Fin 24 → Bool) : Nat :=
  (List.finRange 24).foldl (fun acc a => acc + ((List.finRange 24).filter (rel a)).length) 0

/-- **Headline Theorem 1 (Exact `W(Γ_24)` RACG Commutation Graph, `D_4` Contrast & `K_{2,2,2}` / `Q_3` Links):**
    Certifies directly from `Vibe.CuspGrowth`:
    1. `adj24` (`r_a · r_b = 1 ↔ 2 B(n_a, n_b) = 0`) is irreflexive, symmetric, uniformly degree `8`,
       with `192` ordered commuting pairs (`96` edges), `96` commuting triangles, `0` 4-cliques, and
       exact `O^+(4,1; ℤ[√2])` reflection commutation `F_a F_b = F_b F_a`;
    2. Euclidean `D_4` orthogonality `euclidOrth24` (`r_a · r_b = 0`) is irreflexive, symmetric,
       uniformly degree `6`, with `144` ordered (`72` unordered) pairs, every one non-commuting in
       `Γ_24` with hyperbolic Gram pairing `2 B(n_a, n_b) = -2`;
    3. Exact octahedral cusp link `K_{2,2,2}` (`isLayerFacet`: `6` vertices, cusp-degree `4`,
       `12` edges, `8` triangles) and 3-cube wall link `Q_3 = Adj(0)` (`isWallFacet`: `8` vertices,
       wall-degree `3`, `12` edges, `0` triangles). -/
theorem thm_f10_sp_gamma24_racg_commutation_structure :
    ((∀ a : Fin 24, adj24 a a = false) ∧
     (∀ a b : Fin 24, adj24 a b = adj24 b a) ∧
     (∀ a : Fin 24, ((List.finRange 24).filter (adj24 a)).length = 8) ∧
     orderedPairsCount24 adj24 = 192 ∧
     cliques2_24.length = 96 ∧
     cliques3_24.length = 96 ∧
     (cliques3_24.all (fun t =>
       (List.finRange 24).all (fun d =>
         !(decide (t.2.2.val < d.val) && adj24 t.1 d && adj24 t.2.1 d && adj24 t.2.2 d))) = true) ∧
     (∀ a b : Fin 24, adj24 a b = true →
       mat5Mul (faceReflection a) (faceReflection b) =
         mat5Mul (faceReflection b) (faceReflection a))) ∧
    ((∀ a : Fin 24, euclidOrth24 a a = false) ∧
     (∀ a b : Fin 24, euclidOrth24 a b = euclidOrth24 b a) ∧
     (∀ a : Fin 24, ((List.finRange 24).filter (euclidOrth24 a)).length = 6) ∧
     orderedPairsCount24 euclidOrth24 = 144 ∧
     (∀ a b : Fin 24, euclidOrth24 a b = true →
       adj24 a b = false ∧ twiceForm (facetNormal a) (facetNormal b) = ZSqrt2.ofInt (-2))) ∧
    ((cliques1_24.filter isLayerFacet).length = 6 ∧
     (∀ a : Fin 24, isLayerFacet a = true →
       ((List.finRange 24).filter (fun b => isLayerFacet b && adj24 a b)).length = 4) ∧
     (cliques2_24.filter (fun ab => isLayerFacet ab.1 && isLayerFacet ab.2)).length = 12 ∧
     (cliques3_24.filter (fun t => isLayerFacet t.1 && isLayerFacet t.2.1 && isLayerFacet t.2.2)).length = 8 ∧
     wallCliques1.length = 8 ∧
     (∀ a : Fin 24, isWallFacet a = true →
       ((List.finRange 24).filter (fun b => isWallFacet b && adj24 a b)).length = 3) ∧
     wallCliques2.length = 12 ∧
     (cliques3_24.filter (fun t => isWallFacet t.1 && isWallFacet t.2.1 && isWallFacet t.2.2)).length = 0) := by
  refine ⟨⟨by decide, by decide, by decide, by decide, thm_24cell_clique_fvector.2.1,
    thm_24cell_clique_fvector.2.2.1, thm_24cell_clique_fvector.2.2.2.1,
    thm_orthogonal_reflections_commute.2⟩,
    ⟨by decide, by decide, by decide, by decide, ?_⟩,
    ⟨thm_24cell_clique_fvector.2.2.2.2.1, by decide, thm_24cell_clique_fvector.2.2.2.2.2.1,
     thm_24cell_clique_fvector.2.2.2.2.2.2.1, thm_24cell_clique_fvector.2.2.2.2.2.2.2.2.2.2.1,
     by decide, thm_24cell_clique_fvector.2.2.2.2.2.2.2.2.2.2.2.1,
     thm_24cell_clique_fvector.2.2.2.2.2.2.2.2.2.2.2.2.1⟩⟩
  intro a b hOrth
  have hDot0 : dot4 (d4RootOf a) (d4RootOf b) = 0 := of_decide_eq_true hOrth
  have hNoAdj : adj24 a b = false := by
    unfold adj24; rw [hDot0]; decide
  have hGram := thm_facet_gram_right_angled.1 a b
  rw [hDot0, show (2 : Int) * 0 - 2 = -2 by decide] at hGram
  exact ⟨hNoAdj, hGram⟩


/-! ============================================================================================
    SECTION 2: Tits Cartier-Foata Normal-Form Step, Word Equivalence & Clique-Sequence Uniqueness
    ============================================================================================ -/

/-- Exact `O^+(4,1; ℤ[√2])` matrix evaluation of a finite generator word over `Fin 24`. -/
def evalRACG : List (Fin 24) → Mat5
  | [] => mat5Id
  | a :: rest => mat5Mul (faceReflection a) (evalRACG rest)

/-- Strict ascending order predicate on `List (Fin 24)`. -/
def isStrictAscFin24 : List (Fin 24) → Bool
  | [] => true
  | [_] => true
  | a :: b :: rest => decide (a.val < b.val) && isStrictAscFin24 (b :: rest)

/-- Canonical commuting-clique predicate: strictly ascending `Fin 24` list whose distinct pairs all
    commute in `Γ_24`. -/
def isCanonClique24 (c : List (Fin 24)) : Bool :=
  isStrictAscFin24 c && c.all (fun a => c.all (fun b => decide (a = b) || adj24 a b))

/-- Sorted duplicate-free insertion into `List (Fin 24)`. -/
def insertSortedFin24 (x : Fin 24) : List (Fin 24) → List (Fin 24)
  | [] => [x]
  | y :: ys =>
    if x.val < y.val then x :: y :: ys
    else if x = y then y :: ys
    else y :: insertSortedFin24 x ys

/-- Exact right-descent clique update `D(w s_b) = {b} ∪ (D(w) ∩ Adj(b))` in canonical sorted order. -/
def cfStepClique (c : List (Fin 24)) (b : Fin 24) : List (Fin 24) :=
  insertSortedFin24 b (c.filter (adj24 b))

/-- Left-greedy Cartier-Foata adjacency predicate between consecutive cliques `(c, d)`: `d` is
    non-empty and every `b ∈ d` is blocked by `c` (`b ∉ c` and `∃ a ∈ c, ¬adj24 a b`). -/
def cfCanFollow (c d : List (Fin 24)) : Bool :=
  !(d.isEmpty) &&
    d.all (fun b => !(c.any (fun a => decide (a = b))) && c.any (fun a => !(adj24 a b)))

/-- Valid left-greedy Cartier-Foata sequence of non-empty canonical cliques. -/
def isValidFoataBlocks : List (List (Fin 24)) → Bool
  | [] => true
  | [c] => !(c.isEmpty) && isCanonClique24 c
  | c :: d :: rest => !(c.isEmpty) && isCanonClique24 c && cfCanFollow c d && isValidFoataBlocks (d :: rest)

/-- Structural block-wise set equality between two clique decompositions. -/
def sameBlockSets : List (List (Fin 24)) → List (List (Fin 24)) → Prop
  | [], [] => True
  | c1 :: r1, c2 :: r2 => (∀ x : Fin 24, x ∈ c1 ↔ x ∈ c2) ∧ sameBlockSets r1 r2
  | _, _ => False

/-- Exhaustive list of all `217` canonical cliques of `Γ_24` (empty + `24` + `96` + `96`). -/
def allCliques217 : List (List (Fin 24)) :=
  [[]] ++
  cliques1_24.map (fun a => [a]) ++
  cliques2_24.map (fun p => [p.1, p.2]) ++
  cliques3_24.map (fun t => [t.1, t.2.1, t.2.2])

private theorem f10_mat5Mul_assoc (A B C : Mat5) :
    mat5Mul (mat5Mul A B) C = mat5Mul A (mat5Mul B C) := by
  apply Matrix.of.injective
  rw [toMat5_mul, toMat5_mul, toMat5_mul, toMat5_mul, Matrix.mul_assoc]

private theorem f10_mat5Mul_id_left (A : Mat5) : mat5Mul mat5Id A = A := by
  apply Matrix.of.injective
  rw [toMat5_mul, toMat5_id, one_mul]

private theorem f10_mat5Mul_id_right (A : Mat5) : mat5Mul A mat5Id = A := by
  apply Matrix.of.injective
  rw [toMat5_mul, toMat5_id, mul_one]

private theorem f10_faceReflection_invol (a : Fin 24) :
    mat5Mul (faceReflection a) (faceReflection a) = mat5Id :=
  thm_reflection_involution (facetNormal a) (thm_24_facets_geometry.2.2.1 a)

private theorem f10_evalRACG_append (w1 w2 : List (Fin 24)) :
    evalRACG (w1 ++ w2) = mat5Mul (evalRACG w1) (evalRACG w2) := by
  induction w1 with
  | nil =>
    simp only [List.nil_append, evalRACG]
    exact (f10_mat5Mul_id_left _).symm
  | cons a rest ih =>
    simp only [List.cons_append, evalRACG, ih, f10_mat5Mul_assoc]

private theorem f10_evalRACG_insertSorted (c : List (Fin 24)) (a : Fin 24)
    (hComm : ∀ x ∈ c, adj24 a x = true) :
    evalRACG (insertSortedFin24 a c) = mat5Mul (faceReflection a) (evalRACG c) := by
  induction c with
  | nil => rfl
  | cons y ys ih =>
    have h_ay : adj24 a y = true := hComm y (by simp)
    have h_ys : ∀ x ∈ ys, adj24 a x = true := fun x hx => hComm x (by simp [hx])
    have h_ne : a ≠ y := by
      intro heq
      subst heq
      have hIrr : adj24 a a = false := thm_f10_sp_gamma24_racg_commutation_structure.1.1 a
      rw [hIrr] at h_ay
      cases h_ay
    have h_ya : adj24 y a = true := by
      rw [thm_f10_sp_gamma24_racg_commutation_structure.1.2.1 y a]
      exact h_ay
    unfold insertSortedFin24
    by_cases hlt : a.val < y.val
    · simp [hlt, evalRACG]
    · simp only [hlt, h_ne, ↓reduceIte, evalRACG]
      rw [ih h_ys, ← f10_mat5Mul_assoc (faceReflection y),
        thm_orthogonal_reflections_commute.2 y a h_ya, f10_mat5Mul_assoc]

private theorem f10_strictAsc_tail (x : Fin 24) (xs : List (Fin 24))
    (h : isStrictAscFin24 (x :: xs) = true) : isStrictAscFin24 xs = true := by
  cases xs with
  | nil => rfl
  | cons y ys =>
    simp only [isStrictAscFin24, Bool.and_eq_true] at h
    exact h.2

private theorem f10_strictAsc_head_lt (x : Fin 24) (xs : List (Fin 24))
    (h : isStrictAscFin24 (x :: xs) = true) : ∀ y ∈ xs, x.val < y.val := by
  induction xs generalizing x with
  | nil => intro y hy; simp at hy
  | cons z zs ih =>
    simp only [isStrictAscFin24, Bool.and_eq_true, decide_eq_true_eq] at h
    intro y hy
    simp only [List.mem_cons] at hy
    rcases hy with rfl | hzs
    · exact h.1
    · have hLt := ih z h.2 y hzs
      omega

private theorem f10_strictAsc_ext (c1 c2 : List (Fin 24))
    (h1 : isStrictAscFin24 c1 = true) (h2 : isStrictAscFin24 c2 = true)
    (hMem : ∀ x : Fin 24, x ∈ c1 ↔ x ∈ c2) : c1 = c2 := by
  induction c1 generalizing c2 with
  | nil =>
    cases c2 with
    | nil => rfl
    | cons y ys =>
      have hy : y ∈ ([] : List (Fin 24)) := (hMem y).mpr (by simp)
      simp at hy
  | cons x xs ih =>
    cases c2 with
    | nil =>
      have hx : x ∈ ([] : List (Fin 24)) := (hMem x).mp (by simp)
      simp at hx
    | cons y ys =>
      have hxy : x = y := by
        by_contra hne
        have hxIn : x ∈ y :: ys := (hMem x).mp (by simp)
        have hyIn : y ∈ x :: xs := (hMem y).mpr (by simp)
        simp only [List.mem_cons] at hxIn hyIn
        have hxTail : x ∈ ys := by
          rcases hxIn with hEq | hIn
          · exact absurd hEq hne
          · exact hIn
        have hyTail : y ∈ xs := by
          rcases hyIn with hEq | hIn
          · exact absurd hEq.symm hne
          · exact hIn
        have h1lt := f10_strictAsc_head_lt y ys h2 x hxTail
        have h2lt := f10_strictAsc_head_lt x xs h1 y hyTail
        omega
      subst hxy
      have hMemTail : ∀ z : Fin 24, z ∈ xs ↔ z ∈ ys := by
        intro z
        constructor
        · intro hz
          have hlt : x.val < z.val := f10_strictAsc_head_lt x xs h1 z hz
          have hzx : z ≠ x := fun heq => by subst heq; omega
          have hzIn : z ∈ x :: ys := (hMem z).mp (by simp [hz])
          simp only [List.mem_cons] at hzIn
          rcases hzIn with heq | hIn
          · exact absurd heq hzx
          · exact hIn
        · intro hz
          have hlt : x.val < z.val := f10_strictAsc_head_lt x ys h2 z hz
          have hzx : z ≠ x := fun heq => by subst heq; omega
          have hzIn : z ∈ x :: xs := (hMem z).mpr (by simp [hz])
          simp only [List.mem_cons] at hzIn
          rcases hzIn with heq | hIn
          · exact absurd heq hzx
          · exact hIn
      have hTailEq := ih ys (f10_strictAsc_tail x xs h1) (f10_strictAsc_tail x ys h2) hMemTail
      rw [hTailEq]

private theorem f10_foata_head_valid (c : List (Fin 24)) (rest : List (List (Fin 24)))
    (h : isValidFoataBlocks (c :: rest) = true) :
    isCanonClique24 c = true ∧ isValidFoataBlocks rest = true := by
  cases rest with
  | nil =>
    simp only [isValidFoataBlocks, Bool.and_eq_true] at h
    exact ⟨h.2, rfl⟩
  | cons d ds =>
    simp only [isValidFoataBlocks, Bool.and_eq_true] at h
    exact ⟨h.1.1.2, h.2⟩

private theorem f10_foata_seq_unique (s1 s2 : List (List (Fin 24)))
    (h1 : isValidFoataBlocks s1 = true) (h2 : isValidFoataBlocks s2 = true)
    (hSame : sameBlockSets s1 s2) : s1 = s2 := by
  induction s1 generalizing s2 with
  | nil =>
    cases s2 with
    | nil => rfl
    | cons _ _ => exact False.elim hSame
  | cons c1 r1 ih =>
    cases s2 with
    | nil => exact False.elim hSame
    | cons c2 r2 =>
      rcases hSame with ⟨hHeadMem, hTailSame⟩
      obtain ⟨hc1, hr1⟩ := f10_foata_head_valid c1 r1 h1
      obtain ⟨hc2, hr2⟩ := f10_foata_head_valid c2 r2 h2
      have hAsc1 : isStrictAscFin24 c1 = true := by
        unfold isCanonClique24 at hc1; simp only [Bool.and_eq_true] at hc1; exact hc1.1
      have hAsc2 : isStrictAscFin24 c2 = true := by
        unfold isCanonClique24 at hc2; simp only [Bool.and_eq_true] at hc2; exact hc2.1
      have hCeq : c1 = c2 := f10_strictAsc_ext c1 c2 hAsc1 hAsc2 hHeadMem
      have hReq : r1 = r2 := ih r2 hr1 hr2 hTailSame
      rw [hCeq, hReq]

/-- **Headline Theorem 2 (Tits Cartier-Foata Normal-Form Step, Swap Equivalence & Clique Uniqueness):**
    1. Exact `O^+(4,1; ℤ[√2])` cancellation `evalRACG (w1 ++ [a, a] ++ w2) = evalRACG (w1 ++ w2)`
       and commuting swap `adj24 a b = true → evalRACG (w1 ++ [a, b] ++ w2) = evalRACG (w1 ++ [b, a] ++ w2)`;
    2. Sorted-clique insertion invariance: if `a` commutes with every letter of `c`,
       `evalRACG (insertSortedFin24 a c) = mat5Mul (faceReflection a) (evalRACG c)`;
    3. Canonical clique uniqueness (`isCanonClique24` + same vertex set ⇒ equal lists) and
       left-greedy Cartier-Foata sequence uniqueness (`isValidFoataBlocks` + `sameBlockSets` ⇒ `s1 = s2`);
    4. Exact closure across all `217` cliques of `Γ_24`: for every `c ∈ allCliques217` and every
       upward generator `b ∉ c`, `cfStepClique c b` is a valid non-empty canonical clique of size `1..3`. -/
private theorem f10_allCliques217_closed :
    allCliques217.length = 217 ∧
    allCliques217.all (fun c =>
      isCanonClique24 c &&
      (List.finRange 24).all (fun b =>
        c.any (fun a => decide (a = b)) ||
        (let c' := cfStepClique c b
         isCanonClique24 c' && decide (1 ≤ c'.length) && decide (c'.length ≤ 3)))) = true := by
  let P : List (Fin 24) → Bool := fun c =>
    isCanonClique24 c &&
    (List.finRange 24).all (fun b =>
      c.any (fun a => decide (a = b)) ||
      (let c' := cfStepClique c b
       isCanonClique24 c' && decide (1 ≤ c'.length) && decide (c'.length ≤ 3)))
  have hLen : allCliques217.length = 217 := by
    simp only [allCliques217, List.length_append, List.length_map, List.length_cons,
      List.length_nil, thm_24cell_clique_fvector.1, thm_24cell_clique_fvector.2.1,
      thm_24cell_clique_fvector.2.2.1]
  have h0 : ([[]] : List (List (Fin 24))).all P = true := by decide
  have h1 : (cliques1_24.map (fun a => [a])).all P = true := by decide
  have h2 : (cliques2_24.map (fun p => [p.1, p.2])).all P = true := by
    set_option maxRecDepth 20000 in decide
  have h3 : (cliques3_24.map (fun t => [t.1, t.2.1, t.2.2])).all P = true := by
    set_option maxRecDepth 20000 in decide
  refine ⟨hLen, ?_⟩
  change allCliques217.all P = true
  unfold allCliques217
  simp only [List.all_append, h0, h1, h2, h3, Bool.and_self]

theorem thm_f10_sp_tits_cartier_foata_normal_form_step :
    (∀ (w1 w2 : List (Fin 24)) (a : Fin 24),
      evalRACG (w1 ++ [a, a] ++ w2) = evalRACG (w1 ++ w2)) ∧
    (∀ (w1 w2 : List (Fin 24)) (a b : Fin 24), adj24 a b = true →
      evalRACG (w1 ++ [a, b] ++ w2) = evalRACG (w1 ++ [b, a] ++ w2)) ∧
    (∀ (c : List (Fin 24)) (a : Fin 24), (∀ x ∈ c, adj24 a x = true) →
      evalRACG (insertSortedFin24 a c) = mat5Mul (faceReflection a) (evalRACG c)) ∧
    (∀ (c1 c2 : List (Fin 24)), isCanonClique24 c1 = true → isCanonClique24 c2 = true →
      (∀ x : Fin 24, x ∈ c1 ↔ x ∈ c2) → c1 = c2) ∧
    (∀ (s1 s2 : List (List (Fin 24))), isValidFoataBlocks s1 = true → isValidFoataBlocks s2 = true →
      sameBlockSets s1 s2 → s1 = s2) ∧
    (allCliques217.length = 217 ∧
     allCliques217.all (fun c =>
       isCanonClique24 c &&
       (List.finRange 24).all (fun b =>
         c.any (fun a => decide (a = b)) ||
         (let c' := cfStepClique c b
          isCanonClique24 c' && decide (1 ≤ c'.length) && decide (c'.length ≤ 3)))) = true) := by
  refine ⟨?_, ?_, f10_evalRACG_insertSorted, ?_, f10_foata_seq_unique, f10_allCliques217_closed⟩
  · intro w1 w2 a
    rw [f10_evalRACG_append, f10_evalRACG_append, f10_evalRACG_append]
    have hAA : evalRACG [a, a] = mat5Id := by
      simp only [evalRACG]
      rw [f10_mat5Mul_id_right, f10_faceReflection_invol]
    rw [hAA, f10_mat5Mul_id_right]
  · intro w1 w2 a b hab
    rw [f10_evalRACG_append, f10_evalRACG_append, f10_evalRACG_append, f10_evalRACG_append]
    have hSwap : evalRACG [a, b] = evalRACG [b, a] := by
      simp only [evalRACG]
      rw [f10_mat5Mul_id_right, f10_mat5Mul_id_right]
      exact thm_orthogonal_reflections_commute.2 a b hab
    rw [hSwap]
  · intro c1 c2 hc1 hc2 hMem
    unfold isCanonClique24 at hc1 hc2
    simp only [Bool.and_eq_true] at hc1 hc2
    exact f10_strictAsc_ext c1 c2 hc1.1 hc2.1 hMem


/-! ============================================================================================
    SECTION 3: Variational Finite-Subgraph Rayleigh-Ritz Lower Bound Lift Theorem
    ============================================================================================ -/

/-- Finite-subgraph quadratic form `⟨f, A_S f⟩ = ∑_{u ∈ S} ∑_{v ∈ S} A u v * f u * f v`. -/
def quadOn {V : Type} (S : Finset V) (A : V → V → ℝ) (f : V → ℝ) : ℝ :=
  ∑ u ∈ S, ∑ v ∈ S, A u v * f u * f v

/-- Finite-subgraph squared `ℓ^2` norm `⟨f, f⟩_S = ∑_{u ∈ S} (f u)^2`. -/
def normSqOn {V : Type} (S : Finset V) (f : V → ℝ) : ℝ :=
  ∑ u ∈ S, (f u) ^ 2

/-- Zero-extension of `f` from finite subset `S` to the ambient vertex set `V`. -/
def extZero {V : Type} [DecidableEq V] (S : Finset V) (f : V → ℝ) : V → ℝ :=
  fun u => if u ∈ S then f u else 0

private theorem f10_normSqOn_pos {V : Type} (S : Finset V) (f : V → ℝ)
    (u0 : V) (hu0 : u0 ∈ S) (hNe : f u0 ≠ 0) : 0 < normSqOn S f := by
  have hSqPos : 0 < (f u0) ^ 2 := by
    rcases lt_or_gt_of_ne hNe with hlt | hgt <;> nlinarith
  have hLe : (f u0) ^ 2 ≤ normSqOn S f :=
    Finset.single_le_sum (f := fun u : V => (f u) ^ 2) (fun u _ => sq_nonneg (f u)) hu0
  linarith

private theorem f10_normSqOn_extZero {V : Type} [DecidableEq V]
    (S T : Finset V) (hST : S ⊆ T) (f : V → ℝ) :
    normSqOn T (extZero S f) = normSqOn S f := by
  unfold normSqOn extZero
  have h1 : (∑ u ∈ S, (f u) ^ 2) = ∑ u ∈ S, (if u ∈ S then f u else 0) ^ 2 :=
    Finset.sum_congr rfl fun u hu => by simp only [hu, ↓reduceIte]
  rw [h1]
  symm
  refine Finset.sum_subset hST fun u _ huNot => ?_
  simp only [huNot, ↓reduceIte]
  ring

private theorem f10_quadOn_extZero {V : Type} [DecidableEq V]
    (S T : Finset V) (hST : S ⊆ T) (A : V → V → ℝ) (f : V → ℝ) :
    quadOn T A (extZero S f) = quadOn S A f := by
  unfold quadOn extZero
  have hInner : ∀ u ∈ S,
      (∑ v ∈ T, A u v * (if u ∈ S then f u else 0) * (if v ∈ S then f v else 0)) =
      ∑ v ∈ S, A u v * f u * f v := by
    intro u hu
    have hEq : (∑ v ∈ S, A u v * f u * f v) =
        ∑ v ∈ S, A u v * (if u ∈ S then f u else 0) * (if v ∈ S then f v else 0) :=
      Finset.sum_congr rfl fun v hv => by simp only [hu, hv, ↓reduceIte]
    rw [hEq]
    symm
    refine Finset.sum_subset hST fun v _ hvNot => ?_
    simp only [hvNot, ↓reduceIte]
    ring
  have hOuter : (∑ u ∈ S, ∑ v ∈ T, A u v * (if u ∈ S then f u else 0) * (if v ∈ S then f v else 0)) =
      ∑ u ∈ T, ∑ v ∈ T, A u v * (if u ∈ S then f u else 0) * (if v ∈ S then f v else 0) := by
    refine Finset.sum_subset hST fun u _ huNot => ?_
    refine Finset.sum_eq_zero fun v _ => ?_
    simp only [huNot, ↓reduceIte]
    ring
  rw [← hOuter]
  exact Finset.sum_congr rfl fun u hu => hInner u hu

/-- **Headline Theorem 3 (Variational Finite-Subgraph Rayleigh-Ritz Lower Bound Lift Theorem):**
    For ANY ambient vertex type `V` with `[DecidableEq V]` and ANY operator `A : V → V → ℝ`:
    1. Exact domain-monotonicity isometry: for all `S ⊆ T : Finset V` and all `f : V → ℝ`,
       `normSqOn T (extZero S f) = normSqOn S f` and `quadOn T A (extZero S f) = quadOn S A f`;
    2. Strict positivity: any vector nonzero at some `u0 ∈ S` satisfies `0 < normSqOn S f`;
    3. Variational Rayleigh-Ritz lower bound lift: if `ρ : ℝ` upper-bounds every finite-support
       quadratic form (`∀ T g, quadOn T A g ≤ ρ * normSqOn T g`), then EVERY finite subset `S`
       and EVERY nonzero `f` on `S` satisfies `quadOn S A f / normSqOn S f ≤ ρ`, and this quotient
       is preserved identically upon lifting `f` to `extZero S f` on any superset `T ⊇ S`;
    4. Exact integer-to-real Rayleigh bridge: if an integer witness `v : Fin n → ℤ` on a finite
       symmetric adjacency graph `A_bool : Fin n → Fin n → Bool` satisfies
       `L_num * ssNormSq v ≤ L_den * ssQuadForm A_bool v` (`0 < L_den`, `0 < ssNormSq v`), then
       `(L_num : ℝ) / (L_den : ℝ) ≤ quadOn Finset.univ A_real v_real / normSqOn Finset.univ v_real`. -/
theorem thm_f10_sp_variational_finite_subgraph_rayleigh_lift :
    (∀ {V : Type} [DecidableEq V] (S T : Finset V) (A : V → V → ℝ) (f : V → ℝ),
      S ⊆ T →
      normSqOn T (extZero S f) = normSqOn S f ∧
      quadOn T A (extZero S f) = quadOn S A f) ∧
    (∀ {V : Type} [DecidableEq V] (S : Finset V) (A : V → V → ℝ) (ρ : ℝ),
      (∀ (T : Finset V) (g : V → ℝ), quadOn T A g ≤ ρ * normSqOn T g) →
      ∀ (f : V → ℝ) (u0 : V), u0 ∈ S → f u0 ≠ 0 →
        0 < normSqOn S f ∧
        quadOn S A f / normSqOn S f ≤ ρ ∧
        (∀ T : Finset V, S ⊆ T →
          quadOn T A (extZero S f) / normSqOn T (extZero S f) = quadOn S A f / normSqOn S f)) ∧
    (∀ {n : Nat} (A : Fin n → Fin n → Bool) (v : Fin n → Int) (LNum LDen : Int),
      0 < LDen → 0 < ssNormSq v → LNum * ssNormSq v ≤ LDen * ssQuadForm A v →
      (LNum : ℝ) / (LDen : ℝ) ≤
        quadOn Finset.univ (fun i j => if A i j = true then (1 : ℝ) else 0) (fun i => (v i : ℝ)) /
        normSqOn Finset.univ (fun i => (v i : ℝ))) := by
  refine ⟨fun S T A f hST => ⟨f10_normSqOn_extZero S T hST f, f10_quadOn_extZero S T hST A f⟩,
    ?_, ?_⟩
  · intro V _ S A ρ hRho f u0 hu0 hNe
    have hPos : 0 < normSqOn S f := f10_normSqOn_pos S f u0 hu0 hNe
    have hQ : quadOn S A f ≤ ρ * normSqOn S f := hRho S f
    refine ⟨hPos, (div_le_iff₀ hPos).mpr hQ, ?_⟩
    intro T hST
    rw [f10_quadOn_extZero S T hST A f, f10_normSqOn_extZero S T hST f]
  · intro n A v LNum LDen hLDen hNPos hIneq
    have hQuadCast :
        quadOn Finset.univ (fun i j => if A i j = true then (1 : ℝ) else 0) (fun i => (v i : ℝ)) =
        ((ssQuadForm A v : Int) : ℝ) := by
      unfold quadOn ssQuadForm
      simp only [ssSumFin_eq_sum, Int.cast_sum]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      split_ifs <;> simp
    have hNormCast :
        normSqOn Finset.univ (fun i => (v i : ℝ)) = ((ssNormSq v : Int) : ℝ) := by
      unfold normSqOn ssNormSq
      simp only [ssSumFin_eq_sum, Int.cast_sum]
      refine Finset.sum_congr rfl fun i _ => by simp [sq]
    rw [hQuadCast, hNormCast]
    have hLDenR : (0 : ℝ) < (LDen : ℝ) := by exact_mod_cast hLDen
    have hNormR : (0 : ℝ) < ((ssNormSq v : Int) : ℝ) := by exact_mod_cast hNPos
    have hIneqR : (LNum : ℝ) * ((ssNormSq v : Int) : ℝ) ≤ (LDen : ℝ) * ((ssQuadForm A v : Int) : ℝ) := by
      exact_mod_cast hIneq
    rw [div_le_div_iff₀ hLDenR hNormR]
    rw [mul_comm ((ssQuadForm A v : Int) : ℝ) (LDen : ℝ)]
    exact hIneqR


/-! ============================================================================================
    SECTION 4: Weighted Schur / Collatz-Wielandt / Nagnibeda Upper Bound Certificate Theorem
    ============================================================================================ -/

/-- Iterative matrix-vector power `M^k w` over `ℚ` for arbitrary finite nonnegative matrices `M`. -/
def matPowVecRat {n : Nat} (M : Fin n → Fin n → ℚ) : Nat → (Fin n → ℚ) → (Fin n → ℚ)
  | 0, w => w
  | k + 1, w => fun i => ∑ j : Fin n, M i j * matPowVecRat M k w j

private theorem f10_weighted_schur_rat_signed {n : Nat} (M : Fin n → Fin n → ℚ)
    (hSym : ∀ i j, M i j = M j i) (hNN : ∀ i j, 0 ≤ M i j)
    (w : Fin n → ℚ) (hw : ∀ i, 0 < w i) (U : ℚ)
    (hRow : ∀ i, (∑ j : Fin n, M i j * w j) ≤ U * w i)
    (s : ℚ) (hs : s = 1 ∨ s = -1) (x : Fin n → ℚ) :
    s * (∑ i : Fin n, ∑ j : Fin n, M i j * x i * x j) ≤ U * ∑ i : Fin n, x i ^ 2 := by
  have hPair : ∀ i j : Fin n,
      s * (M i j * x i * x j) ≤
        (1 / 2 : ℚ) * (M i j * (w j / w i) * x i ^ 2 + M i j * (w i / w j) * x j ^ 2) := by
    intro i j
    have hwi : 0 < w i := hw i
    have hwj : 0 < w j := hw j
    have hwi0 : w i ≠ 0 := ne_of_gt hwi
    have hwj0 : w j ≠ 0 := ne_of_gt hwj
    rcases hs with rfl | rfl
    · have hDiff : 0 ≤ M i j * (w j * x i - w i * x j) ^ 2 / (2 * w i * w j) :=
        div_nonneg (mul_nonneg (hNN i j) (sq_nonneg _)) (by positivity)
      have hId : (1 / 2 : ℚ) * (M i j * (w j / w i) * x i ^ 2 + M i j * (w i / w j) * x j ^ 2) -
          1 * (M i j * x i * x j) = M i j * (w j * x i - w i * x j) ^ 2 / (2 * w i * w j) := by
        field_simp [hwi0, hwj0]; ring
      linarith
    · have hDiff : 0 ≤ M i j * (w j * x i + w i * x j) ^ 2 / (2 * w i * w j) :=
        div_nonneg (mul_nonneg (hNN i j) (sq_nonneg _)) (by positivity)
      have hId : (1 / 2 : ℚ) * (M i j * (w j / w i) * x i ^ 2 + M i j * (w i / w j) * x j ^ 2) -
          (-1) * (M i j * x i * x j) = M i j * (w j * x i + w i * x j) ^ 2 / (2 * w i * w j) := by
        field_simp [hwi0, hwj0]; ring
      linarith
  have hLHS :
      s * (∑ i : Fin n, ∑ j : Fin n, M i j * x i * x j) =
      ∑ i : Fin n, ∑ j : Fin n, s * (M i j * x i * x j) := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.mul_sum]
  have hSum1 : (∑ i : Fin n, ∑ j : Fin n, s * (M i j * x i * x j)) ≤
      (1 / 2 : ℚ) * (∑ i : Fin n, ∑ j : Fin n, M i j * (w j / w i) * x i ^ 2) +
      (1 / 2 : ℚ) * (∑ i : Fin n, ∑ j : Fin n, M i j * (w i / w j) * x j ^ 2) := by
    calc (∑ i : Fin n, ∑ j : Fin n, s * (M i j * x i * x j))
        ≤ ∑ i : Fin n, ∑ j : Fin n,
            (1 / 2 : ℚ) * (M i j * (w j / w i) * x i ^ 2 + M i j * (w i / w j) * x j ^ 2) :=
          Finset.sum_le_sum fun i _ => Finset.sum_le_sum fun j _ => hPair i j
      _ = (1 / 2 : ℚ) * (∑ i : Fin n, ∑ j : Fin n, M i j * (w j / w i) * x i ^ 2) +
          (1 / 2 : ℚ) * (∑ i : Fin n, ∑ j : Fin n, M i j * (w i / w j) * x j ^ 2) := by
          simp_rw [mul_add, Finset.sum_add_distrib, ← Finset.mul_sum]
  have hSwap : (∑ i : Fin n, ∑ j : Fin n, M i j * (w i / w j) * x j ^ 2) =
      (∑ i : Fin n, ∑ j : Fin n, M i j * (w j / w i) * x i ^ 2) := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => by rw [hSym j i]
  have hTerm : (∑ i : Fin n, ∑ j : Fin n, M i j * (w j / w i) * x i ^ 2) ≤ U * ∑ i : Fin n, x i ^ 2 := by
    rw [Finset.mul_sum]
    refine Finset.sum_le_sum fun i _ => ?_
    have hwi : 0 < w i := hw i
    have hwi0 : w i ≠ 0 := ne_of_gt hwi
    have hFactor : (∑ j : Fin n, M i j * (w j / w i) * x i ^ 2) =
        ((∑ j : Fin n, M i j * w j) / w i) * x i ^ 2 := by
      have h1 : ∀ j : Fin n, M i j * (w j / w i) * x i ^ 2 = (M i j * w j) * (x i ^ 2 / w i) :=
        fun j => by field_simp [hwi0]
      simp_rw [h1, ← Finset.sum_mul]
      field_simp [hwi0]
    rw [hFactor]
    have hDiv : (∑ j : Fin n, M i j * w j) / w i ≤ U := (div_le_iff₀ hwi).mpr (hRow i)
    exact mul_le_mul_of_nonneg_right hDiv (sq_nonneg _)
  rw [hLHS]
  linarith

private theorem f10_weighted_schur_real_signed {n : Nat} (M : Fin n → Fin n → ℝ)
    (hSym : ∀ i j, M i j = M j i) (hNN : ∀ i j, 0 ≤ M i j)
    (w : Fin n → ℝ) (hw : ∀ i, 0 < w i) (U : ℝ)
    (hRow : ∀ i, (∑ j : Fin n, M i j * w j) ≤ U * w i)
    (s : ℝ) (hs : s = 1 ∨ s = -1) (x : Fin n → ℝ) :
    s * (∑ i : Fin n, ∑ j : Fin n, M i j * x i * x j) ≤ U * ∑ i : Fin n, x i ^ 2 := by
  have hPair : ∀ i j : Fin n,
      s * (M i j * x i * x j) ≤
        (1 / 2 : ℝ) * (M i j * (w j / w i) * x i ^ 2 + M i j * (w i / w j) * x j ^ 2) := by
    intro i j
    have hwi : 0 < w i := hw i
    have hwj : 0 < w j := hw j
    have hwi0 : w i ≠ 0 := ne_of_gt hwi
    have hwj0 : w j ≠ 0 := ne_of_gt hwj
    rcases hs with rfl | rfl
    · have hDiff : 0 ≤ M i j * (w j * x i - w i * x j) ^ 2 / (2 * w i * w j) :=
        div_nonneg (mul_nonneg (hNN i j) (sq_nonneg _)) (by positivity)
      have hId : (1 / 2 : ℝ) * (M i j * (w j / w i) * x i ^ 2 + M i j * (w i / w j) * x j ^ 2) -
          1 * (M i j * x i * x j) = M i j * (w j * x i - w i * x j) ^ 2 / (2 * w i * w j) := by
        field_simp [hwi0, hwj0]; ring
      linarith
    · have hDiff : 0 ≤ M i j * (w j * x i + w i * x j) ^ 2 / (2 * w i * w j) :=
        div_nonneg (mul_nonneg (hNN i j) (sq_nonneg _)) (by positivity)
      have hId : (1 / 2 : ℝ) * (M i j * (w j / w i) * x i ^ 2 + M i j * (w i / w j) * x j ^ 2) -
          (-1) * (M i j * x i * x j) = M i j * (w j * x i + w i * x j) ^ 2 / (2 * w i * w j) := by
        field_simp [hwi0, hwj0]; ring
      linarith
  have hLHS :
      s * (∑ i : Fin n, ∑ j : Fin n, M i j * x i * x j) =
      ∑ i : Fin n, ∑ j : Fin n, s * (M i j * x i * x j) := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.mul_sum]
  have hSum1 : (∑ i : Fin n, ∑ j : Fin n, s * (M i j * x i * x j)) ≤
      (1 / 2 : ℝ) * (∑ i : Fin n, ∑ j : Fin n, M i j * (w j / w i) * x i ^ 2) +
      (1 / 2 : ℝ) * (∑ i : Fin n, ∑ j : Fin n, M i j * (w i / w j) * x j ^ 2) := by
    calc (∑ i : Fin n, ∑ j : Fin n, s * (M i j * x i * x j))
        ≤ ∑ i : Fin n, ∑ j : Fin n,
            (1 / 2 : ℝ) * (M i j * (w j / w i) * x i ^ 2 + M i j * (w i / w j) * x j ^ 2) :=
          Finset.sum_le_sum fun i _ => Finset.sum_le_sum fun j _ => hPair i j
      _ = (1 / 2 : ℝ) * (∑ i : Fin n, ∑ j : Fin n, M i j * (w j / w i) * x i ^ 2) +
          (1 / 2 : ℝ) * (∑ i : Fin n, ∑ j : Fin n, M i j * (w i / w j) * x j ^ 2) := by
          simp_rw [mul_add, Finset.sum_add_distrib, ← Finset.mul_sum]
  have hSwap : (∑ i : Fin n, ∑ j : Fin n, M i j * (w i / w j) * x j ^ 2) =
      (∑ i : Fin n, ∑ j : Fin n, M i j * (w j / w i) * x i ^ 2) := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => by rw [hSym j i]
  have hTerm : (∑ i : Fin n, ∑ j : Fin n, M i j * (w j / w i) * x i ^ 2) ≤ U * ∑ i : Fin n, x i ^ 2 := by
    rw [Finset.mul_sum]
    refine Finset.sum_le_sum fun i _ => ?_
    have hwi : 0 < w i := hw i
    have hwi0 : w i ≠ 0 := ne_of_gt hwi
    have hFactor : (∑ j : Fin n, M i j * (w j / w i) * x i ^ 2) =
        ((∑ j : Fin n, M i j * w j) / w i) * x i ^ 2 := by
      have h1 : ∀ j : Fin n, M i j * (w j / w i) * x i ^ 2 = (M i j * w j) * (x i ^ 2 / w i) :=
        fun j => by field_simp [hwi0]
      simp_rw [h1, ← Finset.sum_mul]
      field_simp [hwi0]
    rw [hFactor]
    have hDiv : (∑ j : Fin n, M i j * w j) / w i ≤ U := (div_le_iff₀ hwi).mpr (hRow i)
    exact mul_le_mul_of_nonneg_right hDiv (sq_nonneg _)
  rw [hLHS]
  linarith

private theorem f10_matPowVecRat_bound {n : Nat} (M : Fin n → Fin n → ℚ)
    (hNN : ∀ i j, 0 ≤ M i j) (w : Fin n → ℚ) (hw : ∀ i, 0 ≤ w i)
    (U : ℚ) (hU : 0 ≤ U) (hRow : ∀ i, (∑ j : Fin n, M i j * w j) ≤ U * w i) :
    ∀ (k : Nat) (i : Fin n), 0 ≤ matPowVecRat M k w i ∧ matPowVecRat M k w i ≤ U ^ k * w i := by
  intro k
  induction k with
  | zero =>
    intro i
    simp only [matPowVecRat, pow_zero, one_mul]
    exact ⟨hw i, le_refl _⟩
  | succ k ih =>
    intro i
    simp only [matPowVecRat]
    refine ⟨Finset.sum_nonneg fun j _ => mul_nonneg (hNN i j) (ih j).1, ?_⟩
    calc (∑ j : Fin n, M i j * matPowVecRat M k w j)
        ≤ ∑ j : Fin n, M i j * (U ^ k * w j) :=
          Finset.sum_le_sum fun j _ => mul_le_mul_of_nonneg_left (ih j).2 (hNN i j)
      _ = U ^ k * ∑ j : Fin n, M i j * w j := by
          rw [Finset.mul_sum]; refine Finset.sum_congr rfl fun j _ => by ring
      _ ≤ U ^ k * (U * w i) := mul_le_mul_of_nonneg_left (hRow i) (pow_nonneg hU k)
      _ = U ^ (k + 1) * w i := by ring

/-- **Headline Theorem 4 (Weighted Schur / Collatz-Wielandt / Nagnibeda Upper Bound Certificate):**
    1. Exact two-sided rational (`ℚ`) weighted Schur bound: for any finite symmetric nonnegative `M`,
       strictly positive rational weights `w_i > 0`, and `U : ℚ` with `∀ i, ∑_j M_{ij} w_j ≤ U w_i`,
       every `x : Fin n → ℚ` obeys both `⟨x, M x⟩ ≤ U ⟨x, x⟩` and `-⟨x, M x⟩ ≤ U ⟨x, x⟩`;
    2. Spectral-radius eigenvalue bound over `ℝ`: for any real eigenpair `M v = λ v` with `v ≠ 0`,
       `-U ≤ λ ∧ λ ≤ U`;
    3. All-power non-symmetric Collatz-Wielandt contraction over `ℚ`: for ANY (not necessarily
       symmetric) nonnegative finite quotient matrix `M` with `∀ i, ∑_j M_{ij} w_j ≤ U w_i` (`U ≥ 0`,
       `w_i ≥ 0`), `0 ≤ (M^k w)_i ≤ U^k w_i` for ALL `k : Nat`;
    4. Direct bridge to `Vibe.SpectralAndContours`'s **Depth-3 Lean-kernel-certified** Nagnibeda
       ceiling (`169` states, `∀ u : Fin 169, scD3RowSumRat u ≤ 1004723003981 / 87717000000`).
       Deeper upper certificates up to **Depth 7** (`10,483,005` states) are external
       exact-arithmetic Rust certificates checked outside the Lean kernel rather than by `decide`
       inside Lean. -/
theorem thm_f10_sp_weighted_schur_nagnibeda_upper_certificate :
    (∀ {n : Nat} (M : Fin n → Fin n → ℚ),
      (∀ i j, M i j = M j i) → (∀ i j, 0 ≤ M i j) →
      ∀ (w : Fin n → ℚ), (∀ i, 0 < w i) →
      ∀ (U : ℚ), (∀ i, (∑ j : Fin n, M i j * w j) ≤ U * w i) →
      ∀ (x : Fin n → ℚ),
        (∑ i : Fin n, ∑ j : Fin n, M i j * x i * x j) ≤ U * ∑ i : Fin n, x i ^ 2 ∧
        -(∑ i : Fin n, ∑ j : Fin n, M i j * x i * x j) ≤ U * ∑ i : Fin n, x i ^ 2) ∧
    (∀ {n : Nat} (M : Fin n → Fin n → ℝ),
      (∀ i j, M i j = M j i) → (∀ i j, 0 ≤ M i j) →
      ∀ (w : Fin n → ℝ), (∀ i, 0 < w i) →
      ∀ (U : ℝ), (∀ i, (∑ j : Fin n, M i j * w j) ≤ U * w i) →
      ∀ (v : Fin n → ℝ) (lam : ℝ) (i0 : Fin n),
        v i0 ≠ 0 → (∀ i, (∑ j : Fin n, M i j * v j) = lam * v i) →
        -U ≤ lam ∧ lam ≤ U) ∧
    (∀ {n : Nat} (M : Fin n → Fin n → ℚ),
      (∀ i j, 0 ≤ M i j) →
      ∀ (w : Fin n → ℚ), (∀ i, 0 ≤ w i) →
      ∀ (U : ℚ), 0 ≤ U → (∀ i, (∑ j : Fin n, M i j * w j) ≤ U * w i) →
      ∀ (k : Nat) (i : Fin n), 0 ≤ matPowVecRat M k w i ∧ matPowVecRat M k w i ≤ U ^ k * w i) ∧
    (∀ u : Fin 169, scD3RowSumRat u ≤ (1004723003981 : ℚ) / (87717000000 : ℚ)) := by
  refine ⟨?_, ?_, fun M hNN w hw U hU hRow => f10_matPowVecRat_bound M hNN w hw U hU hRow,
    thm_sc_combined_spectral_bracket.2.1⟩
  · intro n M hSym hNN w hw U hRow x
    exact ⟨by simpa using f10_weighted_schur_rat_signed M hSym hNN w hw U hRow 1 (Or.inl rfl) x,
           by simpa using f10_weighted_schur_rat_signed M hSym hNN w hw U hRow (-1) (Or.inr rfl) x⟩
  · intro n M hSym hNN w hw U hRow v lam i0 hi0 hEig
    have hPos : 0 < ∑ i : Fin n, v i ^ 2 := by
      have hSq : 0 < v i0 ^ 2 := by
        rcases lt_or_gt_of_ne hi0 with hlt | hgt <;> nlinarith
      have hLe : v i0 ^ 2 ≤ ∑ i : Fin n, v i ^ 2 :=
        Finset.single_le_sum (f := fun i : Fin n => v i ^ 2) (fun i _ => sq_nonneg (v i)) (Finset.mem_univ i0)
      linarith
    have hQuadEq : (∑ i : Fin n, ∑ j : Fin n, M i j * v i * v j) = lam * ∑ i : Fin n, v i ^ 2 := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      have h1 : (∑ j : Fin n, M i j * v i * v j) = v i * ∑ j : Fin n, M i j * v j := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun j _ => by ring
      rw [h1, hEig i]
      ring
    have hPosB := f10_weighted_schur_real_signed M hSym hNN w hw U hRow 1 (Or.inl rfl) v
    have hNegB := f10_weighted_schur_real_signed M hSym hNN w hw U hRow (-1) (Or.inr rfl) v
    rw [hQuadEq] at hPosB hNegB
    constructor
    · by_contra h
      have hlt : lam < -U := not_le.mp h
      have hMulPos : 0 < (-U - lam) * ∑ i : Fin n, v i ^ 2 := mul_pos (by linarith) hPos
      linarith
    · by_contra h
      have hgt : U < lam := not_le.mp h
      have hMulPos : 0 < (lam - U) * ∑ i : Fin n, v i ^ 2 := mul_pos (by linarith) hPos
      linarith


/-! ============================================================================================
    SECTION 5: Exact Algebraic Exclusion & Containment Criterion for `4 y^2 + 5 y - 3 = 0`
    ============================================================================================ -/

/-- Shifted quadratic survivor polynomial `P(y) = 4 y^2 + 5 y - 3` (`y = ρ - 11`). -/
def pQuadSurvivor (y : ℝ) : ℝ := 4 * y ^ 2 + 5 * y - 3

/-- Unique positive root `y_* = (-5 + √73) / 8` of `4 y^2 + 5 y - 3 = 0`. -/
noncomputable def f10YStar : ℝ := (-5 + Real.sqrt 73) / 8

/-- Corresponding spectral-radius candidate `x_* = 11 + y_* ≈ 11.443000468164691`. -/
noncomputable def f10XStar : ℝ := 11 + f10YStar

/-- Exact zero-sqrt integer cross-multiplication form of `P(a / b - 11)` (`b > 0`). -/
def quadIntEval (a b : Int) : Int :=
  4 * (a - 11 * b) ^ 2 + 5 * (a - 11 * b) * b - 3 * b ^ 2

private theorem f10_sqrt73_12digit_bounds :
    (854400374531 : ℝ) / 100000000000 < Real.sqrt 73 ∧
    Real.sqrt 73 < (854400374532 : ℝ) / 100000000000 := by
  have h1 : ((854400374531 : ℝ) / 100000000000) ^ 2 < 73 := by norm_num
  have h2 : (73 : ℝ) < ((854400374532 : ℝ) / 100000000000) ^ 2 := by norm_num
  exact ⟨(Real.lt_sqrt (by norm_num)).mpr h1, (Real.sqrt_lt' (by norm_num)).mpr h2⟩

private theorem f10_pQuad_strictMono (y1 y2 : ℝ) (h1 : 0 ≤ y1) (hlt : y1 < y2) :
    pQuadSurvivor y1 < pQuadSurvivor y2 := by
  unfold pQuadSurvivor
  nlinarith

/-- **Headline Theorem 5 (Exact Algebraic Exclusion & Containment Criterion for `4 y^2 + 5 y - 3 = 0`):**
    1. Exact discriminant `5^2 + 4 * 4 * 3 = 73` and proof that `73` is non-square in `ℤ`
       (`∀ k : ℤ, k ^ 2 ≠ 73`), with `f10YStar` the unique positive root of `pQuadSurvivor y = 0`;
    2. Exact 12-digit rational brackets:
       `854400374531 / 10^11 < √73 < 854400374532 / 10^11` and
       `1144300046816 / 10^11 < f10XStar < 1144300046817 / 10^11`;
    3. Exact monotone sign-decision criteria for ANY bracket `[L, U]` (`11 ≤ L ≤ U`):
       - Containment: `(L ≤ f10XStar ∧ f10XStar ≤ U) ↔ (pQuadSurvivor (L - 11) ≤ 0 ∧ 0 ≤ pQuadSurvivor (U - 11))`
       - Exclusion below: `f10XStar < L ↔ 0 < pQuadSurvivor (L - 11)`
       - Exclusion above: `U < f10XStar ↔ pQuadSurvivor (U - 11) < 0`
       - Unconditional refutation: if `ρ ∈ [L, U]` and `(0 < pQuadSurvivor (L - 11) ∨ pQuadSurvivor (U - 11) < 0)`,
         then `ρ ≠ f10XStar`;
    4. Exact zero-sqrt integer cross-multiplication equivalence: for `b > 0`,
       `pQuadSurvivor ((a : ℝ) / (b : ℝ) - 11) = ((quadIntEval a b : Int) : ℝ) / ((b : ℝ) ^ 2)`. -/
theorem thm_f10_sp_quadratic_survivor_exclusion_criterion :
    ((5 : Int) ^ 2 + 4 * 4 * 3 = 73 ∧
     (∀ k : Int, k ^ 2 ≠ 73) ∧
     pQuadSurvivor f10YStar = 0 ∧
     0 < f10YStar ∧
     (∀ y : ℝ, 0 < y → pQuadSurvivor y = 0 → y = f10YStar)) ∧
    ((854400374531 : ℝ) / 100000000000 < Real.sqrt 73 ∧
     Real.sqrt 73 < (854400374532 : ℝ) / 100000000000 ∧
     (1144300046816 : ℝ) / 100000000000 < f10XStar ∧
     f10XStar < (1144300046817 : ℝ) / 100000000000) ∧
    (∀ L U : ℝ, 11 ≤ L → L ≤ U →
      ((L ≤ f10XStar ∧ f10XStar ≤ U) ↔
        (pQuadSurvivor (L - 11) ≤ 0 ∧ 0 ≤ pQuadSurvivor (U - 11))) ∧
      (f10XStar < L ↔ 0 < pQuadSurvivor (L - 11)) ∧
      (U < f10XStar ↔ pQuadSurvivor (U - 11) < 0) ∧
      (∀ rho : ℝ, L ≤ rho → rho ≤ U →
        (0 < pQuadSurvivor (L - 11) ∨ pQuadSurvivor (U - 11) < 0) → rho ≠ f10XStar)) ∧
    (∀ a b : Int, 0 < b →
      pQuadSurvivor ((a : ℝ) / (b : ℝ) - 11) = ((quadIntEval a b : Int) : ℝ) / ((b : ℝ) ^ 2)) := by
  have hB := f10_sqrt73_12digit_bounds
  have hSq : (Real.sqrt 73) ^ 2 = 73 := Real.sq_sqrt (by norm_num)
  have hRoot : pQuadSurvivor f10YStar = 0 := by
    unfold pQuadSurvivor f10YStar; nlinarith
  have hYPos : 0 < f10YStar := by
    unfold f10YStar; linarith [hB.1]
  have hXLo : (1144300046816 : ℝ) / 100000000000 < f10XStar := by
    unfold f10XStar f10YStar; linarith [hB.1]
  have hXHi : f10XStar < (1144300046817 : ℝ) / 100000000000 := by
    unfold f10XStar f10YStar; linarith [hB.2]
  have hXSub : f10XStar - 11 = f10YStar := by unfold f10XStar; ring
  have hSignLt : ∀ x : ℝ, 11 ≤ x → (f10XStar < x ↔ 0 < pQuadSurvivor (x - 11)) := by
    intro x hx
    constructor
    · intro hlt
      have h1 : f10YStar < x - 11 := by linarith [hXSub]
      have h2 := f10_pQuad_strictMono f10YStar (x - 11) (le_of_lt hYPos) h1
      linarith [hRoot]
    · intro hpos
      by_contra h
      have hle : x ≤ f10XStar := not_lt.mp h
      rcases lt_or_eq_of_le hle with hlt | heq
      · have h1 : x - 11 < f10YStar := by linarith [hXSub]
        have h2 := f10_pQuad_strictMono (x - 11) f10YStar (by linarith) h1
        linarith [hRoot]
      · rw [heq, hXSub, hRoot] at hpos
        linarith
  have hSignGt : ∀ x : ℝ, 11 ≤ x → (x < f10XStar ↔ pQuadSurvivor (x - 11) < 0) := by
    intro x hx
    constructor
    · intro hlt
      have h1 : x - 11 < f10YStar := by linarith [hXSub]
      have h2 := f10_pQuad_strictMono (x - 11) f10YStar (by linarith) h1
      linarith [hRoot]
    · intro hneg
      by_contra h
      have hge : f10XStar ≤ x := not_lt.mp h
      rcases lt_or_eq_of_le hge with hlt | heq
      · have h1 : f10YStar < x - 11 := by linarith [hXSub]
        have h2 := f10_pQuad_strictMono f10YStar (x - 11) (le_of_lt hYPos) h1
        linarith [hRoot]
      · rw [← heq, hXSub, hRoot] at hneg
        linarith
  refine ⟨⟨by norm_num, ?_, hRoot, hYPos, ?_⟩, ⟨hB.1, hB.2, hXLo, hXHi⟩, ?_, ?_⟩
  · intro k hk
    have hCases : k ≤ -9 ∨ (-8 ≤ k ∧ k ≤ 8) ∨ 9 ≤ k := by omega
    rcases hCases with h1 | ⟨h2, h3⟩ | h4 <;> nlinarith
  · intro y hy hEq
    have hFac : (y - f10YStar) * (4 * y + 4 * f10YStar + 5) = 0 := by
      have hId : (y - f10YStar) * (4 * y + 4 * f10YStar + 5) =
          pQuadSurvivor y - pQuadSurvivor f10YStar := by unfold pQuadSurvivor; ring
      rw [hId, hEq, hRoot, sub_self]
    have hPos : 0 < 4 * y + 4 * f10YStar + 5 := by linarith
    rcases mul_eq_zero.mp hFac with h0 | h1 <;> linarith
  · intro L U hL hLU
    have hU : 11 ≤ U := le_trans hL hLU
    have hExLo := hSignLt L hL
    have hExHi := hSignGt U hU
    refine ⟨?_, hExLo, hExHi, ?_⟩
    · constructor
      · rintro ⟨h1, h2⟩
        constructor
        · by_contra h; linarith [hExLo.mpr (not_le.mp h)]
        · by_contra h; linarith [hExHi.mpr (not_le.mp h)]
      · rintro ⟨h1, h2⟩
        constructor
        · by_contra h; linarith [hExLo.mp (not_le.mp h)]
        · by_contra h; linarith [hExHi.mp (not_le.mp h)]
    · intro rho hLo hHi hOut hEq
      subst hEq
      rcases hOut with hP | hN
      · linarith [hExLo.mpr hP]
      · linarith [hExHi.mpr hN]
  · intro a b hb
    have hbR : (b : ℝ) ≠ 0 := by
      have : (0 : ℝ) < (b : ℝ) := by exact_mod_cast hb
      exact ne_of_gt this
    unfold pQuadSurvivor quadIntEval
    push_cast
    field_simp [hbR]


/-! ============================================================================================
    SECTION 6: Finite-Bracket Boundary Theorem (Point-Value & Rationality Non-Deducibility)
    ============================================================================================ -/

/-- A real number `x` is rational iff it equals the cast of some `q : ℚ`. -/
def isRationalReal (x : ℝ) : Prop := ∃ q : ℚ, (q : ℝ) = x

/-- Explicit sequence of rationals inside `(L, U)`: `L + (U - L) / (n + 2)`. -/
def bracketRatWitness (L U : ℚ) (n : Nat) : ℚ :=
  L + (U - L) / ((n + 2 : Nat) : ℚ)

/-- Explicit sequence of quadratic irrationals inside `(L, U)`: `L + (U - L) * (√2 / (n + 2))`. -/
noncomputable def bracketQuadIrrWitness (L U : ℚ) (n : Nat) : ℝ :=
  (L : ℝ) + ((U : ℝ) - (L : ℝ)) * (Real.sqrt 2 / ((n + 2 : Nat) : ℝ))

private theorem f10_int_sq_eq_nat (z : Int) :
    ∃ m : Nat, (z ≠ 0 → 0 < m) ∧ z * z = ((m * m : Nat) : Int) := by
  by_cases hz : 0 ≤ z
  · refine ⟨z.toNat, ?_, ?_⟩
    · intro hne; omega
    · have h1 : (z.toNat : Int) = z := by omega
      push_cast; rw [h1]
  · refine ⟨(-z).toNat, ?_, ?_⟩
    · intro hne; omega
    · have h1 : ((-z).toNat : Int) = -z := by omega
      push_cast; rw [h1]; ring

private theorem f10_no_nat_sq_eq_two_sq :
    ∀ b : Nat, 0 < b → ∀ a : Nat, a * a ≠ 2 * (b * b) := by
  intro b
  induction b using Nat.strongRecOn with
  | ind b ih =>
    intro hb a hEq
    have haEven : a % 2 = 0 := by
      have hMod : a % 2 = 0 ∨ a % 2 = 1 := by omega
      rcases hMod with h0 | h1
      · exact h0
      · let k := a / 2
        have ha : a = 2 * k + 1 := by omega
        have hOdd : a * a = 2 * (2 * k * k + 2 * k) + 1 := by rw [ha]; ring
        omega
    let a' := a / 2
    have haDef : a = 2 * a' := by omega
    have hbSq : b * b = 2 * (a' * a') := by
      have h1 : (2 * a') * (2 * a') = 4 * (a' * a') := by ring
      rw [haDef, h1] at hEq
      omega
    have hbEven : b % 2 = 0 := by
      have hMod : b % 2 = 0 ∨ b % 2 = 1 := by omega
      rcases hMod with h0 | h1
      · exact h0
      · let k := b / 2
        have hb2 : b = 2 * k + 1 := by omega
        have hOdd : b * b = 2 * (2 * k * k + 2 * k) + 1 := by rw [hb2]; ring
        omega
    let b' := b / 2
    have hbDef : b = 2 * b' := by omega
    have hNext : a' * a' = 2 * (b' * b') := by
      have h1 : (2 * b') * (2 * b') = 4 * (b' * b') := by ring
      rw [hbDef, h1] at hbSq
      omega
    exact ih b' (by omega) (by omega) a' hNext

private theorem f10_sqrt2_irrational : ¬ isRationalReal (Real.sqrt 2) := by
  rintro ⟨q, hq⟩
  have hDenPos : 0 < q.den := q.pos
  have hDenR : (0 : ℝ) < (q.den : ℝ) := by exact_mod_cast hDenPos
  have hDenNe : (q.den : ℝ) ≠ 0 := ne_of_gt hDenR
  have hQCast : (q : ℝ) = (q.num : ℝ) / (q.den : ℝ) := by
    exact Rat.cast_def q
  rw [hQCast] at hq
  have hMul : (q.num : ℝ) = Real.sqrt 2 * (q.den : ℝ) := by
    exact (div_eq_iff hDenNe).mp hq
  have hSq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hRealSq : (q.num : ℝ) * (q.num : ℝ) = 2 * ((q.den : ℝ) * (q.den : ℝ)) := by
    calc (q.num : ℝ) * (q.num : ℝ)
        = (Real.sqrt 2 * (q.den : ℝ)) * (Real.sqrt 2 * (q.den : ℝ)) := by rw [hMul]
      _ = (Real.sqrt 2) ^ 2 * ((q.den : ℝ) * (q.den : ℝ)) := by ring
      _ = 2 * ((q.den : ℝ) * (q.den : ℝ)) := by rw [hSq2]
  have hIntSq : q.num * q.num = 2 * ((q.den : Int) * (q.den : Int)) := by
    exact_mod_cast hRealSq
  obtain ⟨m, _, hmSq⟩ := f10_int_sq_eq_nat q.num
  have hNatEq : m * m = 2 * (q.den * q.den) := by
    have h1 : ((m * m : Nat) : Int) = ((2 * (q.den * q.den) : Nat) : Int) := by
      rw [← hmSq, hIntSq]; push_cast; ring
    omega
  exact f10_no_nat_sq_eq_two_sq q.den hDenPos m hNatEq

private theorem f10_sqrt2_bounds : (1 : ℝ) < Real.sqrt 2 ∧ Real.sqrt 2 < (2 : ℝ) := by
  have h1 : (1 : ℝ) ^ 2 < 2 := by norm_num
  have h2 : (2 : ℝ) < (2 : ℝ) ^ 2 := by norm_num
  exact ⟨(Real.lt_sqrt (by norm_num)).mpr h1, (Real.sqrt_lt' (by norm_num)).mpr h2⟩

/-- **Headline Theorem 6 (Finite-Bracket Point-Value & Rationality Non-Deducibility Boundary):**
    Proves strictly what finite-depth rational brackets `[L, U]` (`L < U : ℚ`) CAN and CANNOT deduce
    about `ρ({3,4,3,4})`:
    1. Constructive irrationality `¬ isRationalReal (Real.sqrt 2)` (via infinite descent);
    2. For EVERY strict open rational bracket `(L, U)` (`L < U : ℚ`):
       - infinitely many pairwise distinct rational witnesses `bracketRatWitness L U n` (`n : Nat`)
         lie strictly inside `((L : ℝ), (U : ℝ))` and satisfy `isRationalReal`;
       - infinitely many pairwise distinct quadratic-irrational (`√2`-derived) witnesses
         `bracketQuadIrrWitness L U n` (`n : Nat`) lie strictly inside `((L : ℝ), (U : ℝ))` and
         satisfy `¬ isRationalReal`;
    3. Tier-A Refutation Power: if `x_0 < (L : ℝ) ∨ (U : ℝ) < x_0`, then every `ρ ∈ [(L : ℝ), (U : ℝ)]`
       unconditionally satisfies `ρ ≠ x_0`;
    4. Point-Value & Rationality Non-Deducibility: for ANY predicate `P : ℝ → Prop` implied solely by
       bracket membership `(L : ℝ) ≤ x ∧ x ≤ (U : ℝ)`, BOTH a rational witness (`bracketRatWitness L U 0`)
       and an irrational `√2`-derived witness (`bracketQuadIrrWitness L U 0`) inside `(L, U)` satisfy
       `P` (so `[L, U]` alone cannot deduce rationality or irrationality), and for every candidate
       `x_0 : ℝ` there exists `y ∈ ((L : ℝ), (U : ℝ))` with `y ≠ x_0` (so `[L, U]` alone cannot
       uniquely pin `ρ = x_0`).
    Scope note: the theorem retains its identifier `thm_f10_sp_tier_c_transcendence_and_algebraicity_boundary`
    for interface stability; it proves point-value and rationality non-deducibility via explicit
    rational and `√2`-derived irrational witnesses and does NOT construct a formal Mathlib
    `Transcendental` witness. -/
theorem thm_f10_sp_tier_c_transcendence_and_algebraicity_boundary :
    (¬ isRationalReal (Real.sqrt 2)) ∧
    (∀ L U : ℚ, L < U →
      (∀ n : Nat,
        (L : ℝ) < (bracketRatWitness L U n : ℝ) ∧
        (bracketRatWitness L U n : ℝ) < (U : ℝ) ∧
        isRationalReal (bracketRatWitness L U n : ℝ)) ∧
      (∀ m n : Nat, bracketRatWitness L U m = bracketRatWitness L U n → m = n) ∧
      (∀ n : Nat,
        (L : ℝ) < bracketQuadIrrWitness L U n ∧
        bracketQuadIrrWitness L U n < (U : ℝ) ∧
        ¬ isRationalReal (bracketQuadIrrWitness L U n)) ∧
      (∀ m n : Nat, bracketQuadIrrWitness L U m = bracketQuadIrrWitness L U n → m = n)) ∧
    (∀ L U : ℚ, ∀ x0 rho : ℝ,
      (L : ℝ) ≤ rho → rho ≤ (U : ℝ) → (x0 < (L : ℝ) ∨ (U : ℝ) < x0) → rho ≠ x0) ∧
    (∀ L U : ℚ, L < U →
      (∀ P : ℝ → Prop, (∀ x : ℝ, (L : ℝ) ≤ x → x ≤ (U : ℝ) → P x) →
        (∃ r : ℝ, P r ∧ isRationalReal r) ∧ (∃ s : ℝ, P s ∧ ¬ isRationalReal s)) ∧
      (∀ x0 : ℝ, ∃ y : ℝ, (L : ℝ) < y ∧ y < (U : ℝ) ∧ y ≠ x0)) := by
  have hS2 := f10_sqrt2_bounds
  have hRatPart : ∀ L U : ℚ, L < U →
      (∀ n : Nat,
        (L : ℝ) < (bracketRatWitness L U n : ℝ) ∧
        (bracketRatWitness L U n : ℝ) < (U : ℝ) ∧
        isRationalReal (bracketRatWitness L U n : ℝ)) ∧
      (∀ m n : Nat, bracketRatWitness L U m = bracketRatWitness L U n → m = n) ∧
      (∀ n : Nat,
        (L : ℝ) < bracketQuadIrrWitness L U n ∧
        bracketQuadIrrWitness L U n < (U : ℝ) ∧
        ¬ isRationalReal (bracketQuadIrrWitness L U n)) ∧
      (∀ m n : Nat, bracketQuadIrrWitness L U m = bracketQuadIrrWitness L U n → m = n) := by
    intro L U hLU
    have hLUR : (L : ℝ) < (U : ℝ) := by exact_mod_cast hLU
    have hDiffPos : (0 : ℝ) < (U : ℝ) - (L : ℝ) := by linarith
    have hDiffQPos : (0 : ℚ) < U - L := by linarith
    refine ⟨?_, ?_, ?_, ?_⟩
    · intro n
      have hnPos : (0 : ℝ) < ((n + 2 : Nat) : ℝ) := by positivity
      have hnGe2 : (2 : ℝ) ≤ ((n + 2 : Nat) : ℝ) := by
        have : (2 : Nat) ≤ n + 2 := by omega
        exact_mod_cast this
      have hCast : (bracketRatWitness L U n : ℝ) =
          (L : ℝ) + ((U : ℝ) - (L : ℝ)) / ((n + 2 : Nat) : ℝ) := by
        unfold bracketRatWitness; push_cast; ring
      have hFracPos : 0 < ((U : ℝ) - (L : ℝ)) / ((n + 2 : Nat) : ℝ) := div_pos hDiffPos hnPos
      have hFracLt : ((U : ℝ) - (L : ℝ)) / ((n + 2 : Nat) : ℝ) < (U : ℝ) - (L : ℝ) := by
        rw [div_lt_iff₀ hnPos]; nlinarith
      exact ⟨by rw [hCast]; linarith, by rw [hCast]; linarith, ⟨bracketRatWitness L U n, rfl⟩⟩
    · intro m n hEq
      unfold bracketRatWitness at hEq
      have h1 : (U - L) / ((m + 2 : Nat) : ℚ) = (U - L) / ((n + 2 : Nat) : ℚ) := by linarith
      have hmPos : (0 : ℚ) < ((m + 2 : Nat) : ℚ) := by positivity
      have hnPos : (0 : ℚ) < ((n + 2 : Nat) : ℚ) := by positivity
      have h2 : (U - L) * ((n + 2 : Nat) : ℚ) = (U - L) * ((m + 2 : Nat) : ℚ) := by
        have hm0 : ((m + 2 : Nat) : ℚ) ≠ 0 := ne_of_gt hmPos
        have hn0 : ((n + 2 : Nat) : ℚ) ≠ 0 := ne_of_gt hnPos
        exact (div_eq_div_iff hm0 hn0).mp h1
      have h3 : ((n + 2 : Nat) : ℚ) = ((m + 2 : Nat) : ℚ) :=
        mul_left_cancel₀ (ne_of_gt hDiffQPos) h2
      have h4 : n + 2 = m + 2 := by exact_mod_cast h3
      omega
    · intro n
      have hnPos : (0 : ℝ) < ((n + 2 : Nat) : ℝ) := by positivity
      have hnGe2 : (2 : ℝ) ≤ ((n + 2 : Nat) : ℝ) := by
        have : (2 : Nat) ≤ n + 2 := by omega
        exact_mod_cast this
      have hFracPos : 0 < Real.sqrt 2 / ((n + 2 : Nat) : ℝ) := div_pos (by linarith [hS2.1]) hnPos
      have hFracLt1 : Real.sqrt 2 / ((n + 2 : Nat) : ℝ) < 1 := by
        rw [div_lt_one hnPos]; linarith [hS2.2]
      refine ⟨?_, ?_, ?_⟩
      · unfold bracketQuadIrrWitness
        have := mul_pos hDiffPos hFracPos
        linarith
      · unfold bracketQuadIrrWitness
        have : ((U : ℝ) - (L : ℝ)) * (Real.sqrt 2 / ((n + 2 : Nat) : ℝ)) < (U : ℝ) - (L : ℝ) := by
          nlinarith
        linarith
      · rintro ⟨q, hq⟩
        unfold bracketQuadIrrWitness at hq
        have hDiffNe : (U : ℝ) - (L : ℝ) ≠ 0 := ne_of_gt hDiffPos
        have hS2Eq : Real.sqrt 2 = (((q - L) * ((n + 2 : Nat) : ℚ) / (U - L) : ℚ) : ℝ) := by
          have h1 : ((U : ℝ) - (L : ℝ)) * (Real.sqrt 2 / ((n + 2 : Nat) : ℝ)) = (q : ℝ) - (L : ℝ) := by
            linarith
          have hnNe : ((n + 2 : Nat) : ℝ) ≠ 0 := ne_of_gt hnPos
          push_cast at h1 hnNe ⊢
          field_simp [hDiffNe, hnNe] at h1 ⊢
          linarith
        exact f10_sqrt2_irrational ⟨(q - L) * ((n + 2 : Nat) : ℚ) / (U - L), hS2Eq.symm⟩
    · intro m n hEq
      unfold bracketQuadIrrWitness at hEq
      have h1 : ((U : ℝ) - (L : ℝ)) * (Real.sqrt 2 / ((m + 2 : Nat) : ℝ)) =
          ((U : ℝ) - (L : ℝ)) * (Real.sqrt 2 / ((n + 2 : Nat) : ℝ)) := by linarith
      have h2 : Real.sqrt 2 / ((m + 2 : Nat) : ℝ) = Real.sqrt 2 / ((n + 2 : Nat) : ℝ) :=
        mul_left_cancel₀ (ne_of_gt hDiffPos) h1
      have hmPos : (0 : ℝ) < ((m + 2 : Nat) : ℝ) := by positivity
      have hnPos : (0 : ℝ) < ((n + 2 : Nat) : ℝ) := by positivity
      have h3 : Real.sqrt 2 * ((n + 2 : Nat) : ℝ) = Real.sqrt 2 * ((m + 2 : Nat) : ℝ) :=
        (div_eq_div_iff (ne_of_gt hmPos) (ne_of_gt hnPos)).mp h2
      have h4 : ((n + 2 : Nat) : ℝ) = ((m + 2 : Nat) : ℝ) :=
        mul_left_cancel₀ (ne_of_gt (by linarith [hS2.1] : (0 : ℝ) < Real.sqrt 2)) h3
      have h5 : n + 2 = m + 2 := by exact_mod_cast h4
      omega
  refine ⟨f10_sqrt2_irrational, hRatPart, ?_, ?_⟩
  · intro L U x0 rho hLo hHi hOut hEq
    subst hEq
    rcases hOut with h1 | h2 <;> linarith
  · intro L U hLU
    have hRP := hRatPart L U hLU
    refine ⟨?_, ?_⟩
    · intro P hP
      have hr := hRP.1 0
      have hs := hRP.2.2.1 0
      exact ⟨⟨(bracketRatWitness L U 0 : ℝ), hP _ (le_of_lt hr.1) (le_of_lt hr.2.1), hr.2.2⟩,
             ⟨bracketQuadIrrWitness L U 0, hP _ (le_of_lt hs.1) (le_of_lt hs.2.1), hs.2.2⟩⟩
    · intro x0
      have hr0 := hRP.1 0
      have hr1 := hRP.1 1
      by_cases hEq : (bracketRatWitness L U 0 : ℝ) = x0
      · refine ⟨(bracketRatWitness L U 1 : ℝ), hr1.1, hr1.2.1, ?_⟩
        intro hEq1
        have hCastEq : (bracketRatWitness L U 1 : ℝ) = (bracketRatWitness L U 0 : ℝ) := by
          rw [hEq1, hEq]
        have hQEq : bracketRatWitness L U 1 = bracketRatWitness L U 0 := by exact_mod_cast hCastEq
        have h10 : (1 : Nat) = 0 := hRP.2.1 1 0 hQEq
        omega
      · exact ⟨(bracketRatWitness L U 0 : ℝ), hr0.1, hr0.2.1, hEq⟩

end Frontier10
end Vibe

end
