import Vibe.Geometry
import Vibe.CoxeterTransport
import Vibe.Chirality
import Vibe.SpectralSharp
import Vibe.Tone
import Mathlib.Data.Finset.Card
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.FinCases

/-!
# Vibe Theory: Uniform 3-Symbol Steinberg 2-IPDA Contours, Catalyst-Free Full-`W(F_4)` Self-Assembly & 24-Color `forwardOrder` Dynamics

Machine-checked Lean `4.35.0` + Mathlib formalization of five headline theorems on the
four-dimensional hyperbolic honeycomb `{3,4,3,4}` and its right-angled Coxeter group `W(Γ_24)`:

1. **`thm_uscf_uniform_3symbol_steinberg_collapse` (Uniform 3-Symbol Clique Child Counts & D0L Shell Length):**
   Certifies an explicit 96-bit all-cyclic orientation of the 96 triangular 2-faces of `Γ_24`
   (every triangle is a directed 3-cycle, every vertex has out-degree 4, every edge satisfies
   `∑_{c ∈ Adj(u) ∩ Adj(v)} (dir u c + dir v c) = 3`, and every triangle has 3 outward
   single-adjacent edges) paired with an explicit `96 ↔ 96` `K_3 ↔ K_2` perfect matching.
   Proves that every `m = 1` vertex has exact local clique child counts `(15, 4, 0)`, every
   `m = 2` edge has `(11, 4, 1)`, and every `m = 3` triangle has `(9, 3, 2)`, and proves that
   iterating the resulting 3-symbol Steinberg D0L grammar from `A^24` yields exact stratum counts
   `ssStratumCount m (r + 1)` and exact word length `ballShell (r + 1)` for all `r : Nat`
   (bridged to `SpectralSharp`).
2. **`thm_uscf_maslov_2ipda_and_dual_graph_law` (Maslov Level-2 2-IPDA, Dual-Graph Degree Law & `ℤ^3` `L^1`-Sphere Triangulation):**
   Defines a genuine Maslov Level-2 2-iterated pushdown automaton (`List (List Γ)` restricted to
   `push1 / pop1 / push2 / pop2`), proves exact equivalence `uscfRun2IPDA h d w = uscfIterD0L h d w`
   for all D0L morphisms `h`, depths `d`, and axioms `w`, instantiates it on the 3-symbol spherical
   shell grammar (`24, 456, 8376` and all-`r` `ballShell (r + 1)`) and the 4-symbol `{4,3,4}`
   horosphere octahedral slice grammar (`4 (r + 1)^2 + 2`), proves the universal dual-graph degree
   law `deg_{G_2(S_r)}(w) = m (9 - m)` (`m = 1, 2, 3 → 8, 14, 18`) with `(ℤ/2)^24` pair
   distinctness, and derives `V(r) = 4 r^2 + 2`, `E(r) = 12 r^2`, `F(r) = 8 r^2`, and
   `V(r) - E(r) + F(r) = 2` directly from the `ℤ^3` `L^1`-sphere `S_r` graph and its octant
   triangulation (for all `r ≥ 1` via exact `Finset` bijections, plus concrete list counts for `r = 1, 2, 3`).
3. **`thm_uscf_catalyst_free_wf4_and_min_alphabet` (Catalyst-Free Full-`W(F_4)` Self-Assembly & Sharp `|Σ| = 3` / `|Σ| = 2` Local Rules):**
   Proves exact stabilizer order `2` and stabilizer equality `Stab(M+) = Stab(M-)` across all `576`
   asymmetric Gram triangles, proves trivial full-`W(F_4)` stabilizer `{wf4Id}` for 5-body handed
   `k = 4` anchor nucleation `N+ ↔ N-`, proves full `1,152`-element `W(F_4)`-equivariance and
   unconditional local and global bijectivity of `uscfLocalCatalystFree5`, defines explicit
   bijective full-`W(F_4)`-equivariant local rules `uscfLocalMin3` (`|Σ| = 3`, with 7-body
   `A_bin ∪ {0}` nucleation, lone-pulse flight, and static 1-port mirrors) and
   `uscfLocalBin2Breather` (`|Σ| = 2`, exact `{0, 4, 1, 12} ↔ {0, 4, 2, 15}` breather nucleation
   with matching order-2 `{0, 4}`-fixing stabilizers on disjoint `576`-element orbits), and proves
   the `|Σ| = 2` `N_occ = 1` dichotomy forcing `|Σ| ≥ 3`.
4. **`thm_uscf_forward_order_geodesic_and_wires` (24-Color `forwardOrder` Geodesic, `RACG24` Abelianization Homomorphism, `T5` Counter & One-Sided Wires):**
   Certifies `D_R(w) = {23}` and `D_L(w) = {0}` for `w = s_0 ... s_23`, proves the Tits-deletion
   condition `UscfTitsReduced (uscfForwardPow k)` and length `24 k` for all `k ≥ 1`, proves that
   `uscfAbParity` is invariant under all `RACG24` Coxeter involution and commutation rewrites
   (`UscfRacgEquiv`), hence blocks closure `¬ UscfRacgEquiv u []` for every word with an odd-count
   generator (including every nonempty duplicate-free subset of `{0..23}`), certifies all `6` `T5`
   species cells and `Mat5` register-push stepping, certifies all `8` one-sided-wire reactive cells
   with explicit `Mat5` tile pass/split dynamics, and certifies zero recollisions across `24 × 72`
   steps of `uscfNoRecollisionFor`.

Zero `sorry`, zero `axiom`, zero `native_decide`.
-/

set_option autoImplicit false

namespace Vibe

open ChiralityShared

/-! ============================================================================================
    SECTION 0: Shared `Fin 24` Predicate Combinators (Self-Contained on Compiled Core Modules)
    ============================================================================================ -/

section Fin24Helpers

def uscfCountPred24 (p : Fin 24 → Bool) : Nat :=
  ((List.finRange 24).filter p).length

def uscfAllPred24 (p : Fin 24 → Bool) : Bool :=
  (List.finRange 24).all p

def uscfUniquePred24 (p : Fin 24 → Bool) : Option (Fin 24) :=
  if uscfCountPred24 p = 1 then (List.finRange 24).find? p else none

def uscfWf4Equiv (g : WF4Elem) : Fin 24 ≃ Fin 24 where
  toFun := wf4Perm g
  invFun := wf4PermInv g
  left_inv := fun a => ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).1
  right_inv := fun a => ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).2

private theorem uscf_allPred24_eq_true_iff (p : Fin 24 → Bool) :
    uscfAllPred24 p = true ↔ ∀ i : Fin 24, p i = true := by
  unfold uscfAllPred24
  simp only [List.all_eq_true, List.mem_finRange, true_implies]

private theorem uscf_countPred24_eq_card (p : Fin 24 → Bool) :
    uscfCountPred24 p = (Finset.univ.filter fun i : Fin 24 => p i = true).card := by
  unfold uscfCountPred24
  rw [← List.toFinset_card_of_nodup ((List.nodup_finRange 24).filter p)]
  congr 1; ext i; simp

private theorem uscf_countPred24_comp_equiv (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    uscfCountPred24 (fun i => p (e i)) = uscfCountPred24 p := by
  rw [uscf_countPred24_eq_card, uscf_countPred24_eq_card]
  refine Finset.card_bij (fun i _ => e i) ?_ ?_ ?_
  · intro i hi; simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hi ⊢; exact hi
  · intro i1 _ i2 _ hEq; exact e.injective hEq
  · intro j hj
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hj
    exact ⟨e.symm j, by simp [hj], e.apply_symm_apply j⟩

private theorem uscf_allPred24_comp_equiv (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    uscfAllPred24 (fun i => p (e i)) = uscfAllPred24 p := by
  apply Bool.eq_iff_iff.mpr
  rw [uscf_allPred24_eq_true_iff, uscf_allPred24_eq_true_iff]
  constructor
  · intro h j; simpa [e.apply_symm_apply] using h (e.symm j)
  · intro h i; exact h (e i)

private theorem uscf_countPred24_eq_one_iff (p : Fin 24 → Bool) :
    uscfCountPred24 p = 1 ↔ ∃ a : Fin 24, p a = true ∧ ∀ i : Fin 24, p i = true → i = a := by
  rw [uscf_countPred24_eq_card, Finset.card_eq_one]
  constructor
  · rintro ⟨a, hEq⟩
    have ha : a ∈ Finset.univ.filter (fun i : Fin 24 => p i = true) := by rw [hEq]; simp
    refine ⟨a, (Finset.mem_filter.mp ha).2, fun i hi => ?_⟩
    have hMem : i ∈ Finset.univ.filter (fun j : Fin 24 => p j = true) := Finset.mem_filter.mpr ⟨Finset.mem_univ i, hi⟩
    rw [hEq] at hMem; exact Finset.mem_singleton.mp hMem
  · rintro ⟨a, ha, huniq⟩
    refine ⟨a, ?_⟩
    ext i; simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_singleton]
    exact ⟨huniq i, fun h => h ▸ ha⟩

private theorem uscf_uniquePred24_eq_some_iff (p : Fin 24 → Bool) (a : Fin 24) :
    uscfUniquePred24 p = some a ↔ p a = true ∧ ∀ i : Fin 24, p i = true → i = a := by
  unfold uscfUniquePred24
  constructor
  · intro h
    split_ifs at h with hc
    have ha := List.find?_some h
    obtain ⟨b, hb, huniq⟩ := (uscf_countPred24_eq_one_iff p).mp hc
    have hab : a = b := huniq a ha
    subst hab; exact ⟨hb, huniq⟩
  · rintro ⟨ha, huniq⟩
    have hc : uscfCountPred24 p = 1 := (uscf_countPred24_eq_one_iff p).mpr ⟨a, ha, huniq⟩
    rw [ite_eq_left hc]
    cases hf : (List.finRange 24).find? p with
    | none => exact absurd ha (List.find?_eq_none.mp hf a (List.mem_finRange a))
    | some b => rw [huniq b (List.find?_some hf)]

private theorem uscf_uniquePred24_comp_equiv (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    uscfUniquePred24 (fun i => p (e.symm i)) = (uscfUniquePred24 p).map e := by
  cases hp : uscfUniquePred24 p with
  | some a =>
    obtain ⟨ha, huniq⟩ := (uscf_uniquePred24_eq_some_iff p a).mp hp
    simp only [Option.map_some]
    exact (uscf_uniquePred24_eq_some_iff _ (e a)).mpr
      ⟨by simpa using ha, fun i hi => by
        have hEq := huniq (e.symm i) hi
        have := congrArg e hEq; simpa using this⟩
  | none =>
    simp only [Option.map_none]
    cases hq : uscfUniquePred24 (fun i => p (e.symm i)) with
    | none => rfl
    | some b =>
      obtain ⟨hb, huniq⟩ := (uscf_uniquePred24_eq_some_iff _ b).mp hq
      have hSome : uscfUniquePred24 p = some (e.symm b) :=
        (uscf_uniquePred24_eq_some_iff p (e.symm b)).mpr
          ⟨hb, fun i hi => by
            have hEq := huniq (e i) (by simpa using hi)
            have := congrArg e.symm hEq; simpa using this⟩
      rw [hSome] at hp; cases hp

private theorem uscf_uniquePred24_comp_equiv_fwd (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    uscfUniquePred24 (fun i => p (e i)) = (uscfUniquePred24 p).map e.symm :=
  uscf_uniquePred24_comp_equiv e.symm p

private theorem uscf_uniquePred24_congr (p q : Fin 24 → Bool) (h : ∀ i : Fin 24, p i = q i) :
    uscfUniquePred24 p = uscfUniquePred24 q := by
  have hFun : p = q := funext h; rw [hFun]

private theorem uscf_countPred24_congr (p q : Fin 24 → Bool) (h : ∀ i : Fin 24, p i = q i) :
    uscfCountPred24 p = uscfCountPred24 q := by
  have hFun : p = q := funext h; rw [hFun]

private theorem uscf_allPred24_congr (p q : Fin 24 → Bool) (h : ∀ i : Fin 24, p i = q i) :
    uscfAllPred24 p = uscfAllPred24 q := by
  have hFun : p = q := funext h; rw [hFun]

end Fin24Helpers

/-! ============================================================================================
    SECTION 1: Uniform 3-Symbol Steinberg Spanning-Tree Collapse on `Γ_24`
    ============================================================================================ -/

section UniformSteinberg

/-- Adjacency in `Γ_24`: two facets share a 2-face iff their `D_4` roots have inner product `1`. -/
def uscfAdj (a b : Fin 24) : Bool :=
  dot4 (d4RootOf a) (d4RootOf b) == 1

/-- All `96` undirected edges `(a, b)` (`a < b`) of `Γ_24` in lexicographic order. -/
def uscfEdges : List (Fin 24 × Fin 24) :=
  (List.finRange 24).flatMap fun a =>
    ((List.finRange 24).filter fun b => decide (a.val < b.val) && uscfAdj a b).map fun b => (a, b)

/-- All `96` triangular 2-faces `(a, b, c)` (`a < b < c`) of `Γ_24` in lexicographic order. -/
def uscfTris : List (Fin 24 × Fin 24 × Fin 24) :=
  (List.finRange 24).flatMap fun a =>
    ((List.finRange 24).filter fun b => decide (a.val < b.val) && uscfAdj a b).flatMap fun b =>
      ((List.finRange 24).filter fun c =>
        decide (b.val < c.val) && uscfAdj a c && uscfAdj b c).map fun c => (a, b, c)

/-- Exact 24-entry bitmask table encoding the 96-bit all-cyclic orientation of `Γ_24`:
    bit `v` of `uscfOutMask u` is `1` iff edge `{u, v}` is directed `u → v`. -/
def uscfOutMask (u : Fin 24) : Nat :=
  match u.val with
  | 0  => 196656
  | 1  => 786480
  | 2  => 196800
  | 3  => 786624
  | 4  => 21248
  | 5  => 41728
  | 6  => 23552
  | 7  => 44032
  | 8  => 5242883
  | 9  => 10485763
  | 10 => 5242892
  | 11 => 10485772
  | 12 => 3145733
  | 13 => 12582917
  | 14 => 3145738
  | 15 => 12582922
  | 16 => 13568
  | 17 => 14848
  | 18 => 50432
  | 19 => 51712
  | 20 => 327760
  | 21 => 655440
  | 22 => 327840
  | _  => 655520

/-- Directed edge orientation `u → v` from the 96-bit all-cyclic orientation of `Γ_24`. -/
def uscfDir (u v : Fin 24) : Bool :=
  (((uscfOutMask u) >>> v.val) &&& 1) == 1

/-- Explicit `K_3 → K_2` side of the `96 ↔ 96` perfect matching between triangles and edges. -/
def uscfTriToEdgeArr : Array Nat :=
  #[2, 33, 0, 1, 3, 40, 56, 7, 4, 73, 6, 5, 8, 11, 35, 10, 39, 9, 57, 15, 14, 12, 84, 13,
    44, 45, 16, 18, 17, 21, 64, 19, 20, 23, 22, 77, 24, 27, 47, 50, 25, 53, 26, 69, 28, 31, 30, 29,
    32, 62, 34, 75, 36, 37, 38, 43, 78, 79, 42, 41, 48, 49, 74, 46, 82, 83, 67, 51, 52, 55, 54, 87,
    58, 59, 92, 93, 60, 63, 94, 61, 88, 89, 66, 65, 68, 71, 70, 95, 72, 90, 76, 91, 80, 81, 86, 85]

/-- Explicit `K_2 → K_3` inverse of the `96 ↔ 96` perfect matching between edges and triangles. -/
def uscfEdgeToTriArr : Array Nat :=
  #[2, 3, 0, 4, 8, 11, 10, 7, 12, 17, 15, 13, 21, 23, 20, 19, 26, 28, 27, 31, 32, 29, 34, 33,
    36, 40, 42, 37, 44, 47, 46, 45, 48, 1, 50, 14, 52, 53, 54, 16, 5, 59, 58, 55, 24, 25, 63, 38,
    60, 61, 39, 67, 68, 41, 70, 69, 6, 18, 72, 73, 76, 79, 49, 77, 30, 83, 82, 66, 84, 43, 86, 85,
    88, 9, 62, 51, 90, 35, 56, 57, 92, 93, 64, 65, 22, 95, 94, 71, 80, 81, 89, 91, 74, 75, 78, 87]

/-- Edge `(u, v)` is one of the 3 edges of triangle `(a, b, c)`. -/
def uscfEdgeInTri (e : Fin 24 × Fin 24) (t : Fin 24 × Fin 24 × Fin 24) : Bool :=
  (e.1 == t.1 && e.2 == t.2.1) || (e.1 == t.1 && e.2 == t.2.2) || (e.1 == t.2.1 && e.2 == t.2.2)

/-- Out-degree of vertex `u` under `uscfDir`. -/
def uscfOutDeg (u : Fin 24) : Nat :=
  uscfCountPred24 (fun v => uscfDir u v)

/-- Common-neighbor directed edge sum `∑_{c ∈ Adj(u) ∩ Adj(v)} (dir u c + dir v c)` on edge `(u, v)`. -/
def uscfEdgeCommonDirSum (u v : Fin 24) : Nat :=
  uscfCountPred24 (fun c => uscfAdj u c && uscfAdj v c && uscfDir u c) +
    uscfCountPred24 (fun c => uscfAdj u c && uscfAdj v c && uscfDir v c)

/-- Preferred `m' = 1, 2, 3` child counts for a vertex `a` (`m = 1`). -/
def uscfM1ChildCounts (a : Fin 24) : Nat × Nat × Nat :=
  let c1 := uscfCountPred24 (fun b => b != a && !uscfAdj a b)
  let c2 := uscfCountPred24 (fun b => b != a && uscfAdj a b && uscfDir a b)
  (c1, c2, 0)

/-- Preferred `m' = 1, 2, 3` child counts for an edge `(u, v)` (`m = 2`). -/
def uscfM2ChildCounts (eIdx : Nat) (u v : Fin 24) : Nat × Nat × Nat :=
  let c1 := uscfCountPred24 (fun b => b != u && b != v && !uscfAdj u b && !uscfAdj v b)
  let c2 := uscfCountPred24 (fun b => b != u && b != v &&
    ((uscfAdj u b && !uscfAdj v b && uscfDir u b) ||
     (!uscfAdj u b && uscfAdj v b && uscfDir v b)))
  let c3 := ((List.finRange 96).filter fun tIdx =>
    uscfTriToEdgeArr.getD tIdx.val 99 == eIdx).length
  (c1, c2, c3)

/-- Preferred `m' = 1, 2, 3` child counts for a triangle `(a, b, c)` (`m = 3`). -/
def uscfM3ChildCounts (tIdx : Nat) (a b c : Fin 24) : Nat × Nat × Nat :=
  let c1 := uscfCountPred24 (fun w => w != a && w != b && w != c &&
    !uscfAdj a w && !uscfAdj b w && !uscfAdj c w)
  let c2 := uscfCountPred24 (fun w => w != a && w != b && w != c &&
    ((uscfAdj a w && !uscfAdj b w && !uscfAdj c w && uscfDir a w) ||
     (!uscfAdj a w && uscfAdj b w && !uscfAdj c w && uscfDir b w) ||
     (!uscfAdj a w && !uscfAdj b w && uscfAdj c w && uscfDir c w)))
  let c3 := ((List.finRange 96).filter fun tIdx' =>
    tIdx'.val != tIdx &&
      let eIdx := uscfTriToEdgeArr.getD tIdx'.val 99
      match uscfEdges[eIdx]? with
      | some e => uscfEdgeInTri e (a, b, c)
      | none => false).length
  (c1, c2, c3)

/-- 3-symbol Steinberg alphabet `{A, B, C}` corresponding to descent sizes `m = 1, 2, 3`. -/
inductive UscfSteinSym where
  | A
  | B
  | C
  deriving DecidableEq, Repr

/-- Exact 3-symbol Steinberg D0L morphism (`A ↦ A^15 B^4`, `B ↦ A^11 B^4 C`, `C ↦ A^9 B^3 C^2`). -/
def uscfSteinbergMorph : UscfSteinSym → List UscfSteinSym
  | .A => List.replicate 15 .A ++ List.replicate 4 .B
  | .B => List.replicate 11 .A ++ List.replicate 4 .B ++ [.C]
  | .C => List.replicate 9 .A ++ List.replicate 3 .B ++ List.replicate 2 .C

/-- One D0L step applying morphism `h` across a word. -/
def uscfD0LStep {α : Type} (h : α → List α) (w : List α) : List α :=
  w.flatMap h

/-- `d`-fold iteration of D0L morphism `h`. -/
def uscfIterD0L {α : Type} (h : α → List α) : Nat → List α → List α
  | 0, w => w
  | d + 1, w => uscfIterD0L h d (uscfD0LStep h w)

/-- Symbol count in a word. -/
def uscfCountSym {α : Type} [DecidableEq α] (x : α) : List α → Nat
  | [] => 0
  | a :: as => (if a = x then 1 else 0) + uscfCountSym x as

private theorem uscf_countSym_append {α : Type} [DecidableEq α] (x : α) (l1 l2 : List α) :
    uscfCountSym x (l1 ++ l2) = uscfCountSym x l1 + uscfCountSym x l2 := by
  induction l1 with
  | nil => simp [uscfCountSym]
  | cons a as ih => simp [uscfCountSym, ih]; omega

private theorem uscf_countSym_replicate {α : Type} [DecidableEq α] (x y : α) (n : Nat) :
    uscfCountSym x (List.replicate n y) = if y = x then n else 0 := by
  induction n with
  | zero => simp [uscfCountSym]
  | succ k ih => simp only [List.replicate, uscfCountSym, ih]; split_ifs <;> omega

private theorem uscf_steinberg_counts_step (w : List UscfSteinSym) :
    uscfCountSym .A (uscfD0LStep uscfSteinbergMorph w) =
      15 * uscfCountSym .A w + 11 * uscfCountSym .B w + 9 * uscfCountSym .C w ∧
    uscfCountSym .B (uscfD0LStep uscfSteinbergMorph w) =
      4 * uscfCountSym .A w + 4 * uscfCountSym .B w + 3 * uscfCountSym .C w ∧
    uscfCountSym .C (uscfD0LStep uscfSteinbergMorph w) =
      uscfCountSym .B w + 2 * uscfCountSym .C w := by
  induction w with
  | nil => simp [uscfD0LStep, uscfCountSym]
  | cons a as ih =>
    unfold uscfD0LStep at ih ⊢
    cases a <;> (
      simp only [List.flatMap_cons, uscfSteinbergMorph, uscf_countSym_append, uscf_countSym_replicate]
      simp [uscfCountSym] at ih ⊢
      omega)

private theorem uscf_steinberg_len_eq_counts (w : List UscfSteinSym) :
    w.length = uscfCountSym .A w + uscfCountSym .B w + uscfCountSym .C w := by
  induction w with
  | nil => rfl
  | cons a as ih => cases a <;> simp [uscfCountSym, ih] <;> omega

private theorem uscf_iterD0L_succ_right {α : Type} (h : α → List α) (d : Nat) (w : List α) :
    uscfIterD0L h (d + 1) w = uscfD0LStep h (uscfIterD0L h d w) := by
  induction d generalizing w with
  | zero => rfl
  | succ k ih => exact ih (uscfD0LStep h w)

private theorem uscf_steinberg_all_r (r : Nat) :
    let w := uscfIterD0L uscfSteinbergMorph r (List.replicate 24 .A)
    uscfCountSym .A w = ssStratumCount ⟨1, by decide⟩ (r + 1) ∧
    uscfCountSym .B w = ssStratumCount ⟨2, by decide⟩ (r + 1) ∧
    uscfCountSym .C w = ssStratumCount ⟨3, by decide⟩ (r + 1) ∧
    w.length = ballShell (r + 1) := by
  induction r with
  | zero => decide
  | succ k ih =>
    obtain ⟨hA, hB, hC, _⟩ := ih
    rw [uscf_iterD0L_succ_right]
    have hSt := uscf_steinberg_counts_step (uscfIterD0L uscfSteinbergMorph k (List.replicate 24 .A))
    have hDB := thm_ss_foata_detailed_balance.2.1 (k + 1)
    have hSum := thm_ss_foata_detailed_balance.2.2 (k + 2)
    have hZ0 : ssStratumCount ⟨0, by decide⟩ (k + 1) = 0 := rfl
    have hZ0' : ssStratumCount ⟨0, by decide⟩ (k + 2) = 0 := rfl
    have h1 : 1 * ssStratumCount ⟨1, by decide⟩ (k + 2) =
        24 * ssStratumCount ⟨0, by decide⟩ (k + 1) + 15 * ssStratumCount ⟨1, by decide⟩ (k + 1) +
        11 * ssStratumCount ⟨2, by decide⟩ (k + 1) + 9 * ssStratumCount ⟨3, by decide⟩ (k + 1) := hDB.1.symm
    have h2 : 2 * ssStratumCount ⟨2, by decide⟩ (k + 2) =
        8 * ssStratumCount ⟨1, by decide⟩ (k + 1) + 8 * ssStratumCount ⟨2, by decide⟩ (k + 1) +
        6 * ssStratumCount ⟨3, by decide⟩ (k + 1) := hDB.2.1.symm
    have h3 : 3 * ssStratumCount ⟨3, by decide⟩ (k + 2) =
        3 * ssStratumCount ⟨2, by decide⟩ (k + 1) + 6 * ssStratumCount ⟨3, by decide⟩ (k + 1) := hDB.2.2.symm
    have hA' : uscfCountSym .A (uscfD0LStep uscfSteinbergMorph (uscfIterD0L uscfSteinbergMorph k (List.replicate 24 .A))) =
        ssStratumCount ⟨1, by decide⟩ (k + 2) := by
      rw [hSt.1, hA, hB, hC]; omega
    have hB' : uscfCountSym .B (uscfD0LStep uscfSteinbergMorph (uscfIterD0L uscfSteinbergMorph k (List.replicate 24 .A))) =
        ssStratumCount ⟨2, by decide⟩ (k + 2) := by
      rw [hSt.2.1, hA, hB, hC]; omega
    have hC' : uscfCountSym .C (uscfD0LStep uscfSteinbergMorph (uscfIterD0L uscfSteinbergMorph k (List.replicate 24 .A))) =
        ssStratumCount ⟨3, by decide⟩ (k + 2) := by
      rw [hSt.2.2, hB, hC]; omega
    refine ⟨hA', hB', hC', ?_⟩
    rw [uscf_steinberg_len_eq_counts, hA', hB', hC']
    change ssStratumCount ⟨1, by decide⟩ (k + 2) + ssStratumCount ⟨2, by decide⟩ (k + 2) +
        ssStratumCount ⟨3, by decide⟩ (k + 2) = ballShell (k + 2)
    omega

private theorem uscf_orientation_and_matching_cert :
    uscfEdges.length = 96 ∧
    uscfTris.length = 96 ∧
    (uscfTris.all fun t =>
      (uscfDir t.1 t.2.1 && uscfDir t.2.1 t.2.2 && uscfDir t.2.2 t.1) ||
      (uscfDir t.1 t.2.2 && uscfDir t.2.2 t.2.1 && uscfDir t.2.1 t.1)) = true ∧
    (∀ u : Fin 24, uscfOutDeg u = 4) ∧
    (uscfEdges.all fun e => uscfEdgeCommonDirSum e.1 e.2 == 3) = true ∧
    (∀ i : Fin 96, uscfTriToEdgeArr.getD i.val 99 < 96 ∧
      uscfEdgeToTriArr.getD (uscfTriToEdgeArr.getD i.val 99) 99 = i.val) ∧
    (∀ j : Fin 96, uscfEdgeToTriArr.getD j.val 99 < 96 ∧
      uscfTriToEdgeArr.getD (uscfEdgeToTriArr.getD j.val 99) 99 = j.val) ∧
    ((List.finRange 96).all fun i =>
      match uscfTris[i.val]?, uscfEdges[uscfTriToEdgeArr.getD i.val 99]? with
      | some t, some e => uscfEdgeInTri e t
      | _, _ => false) = true := by
  decide +kernel

private theorem uscf_uniform_child_counts_cert :
    (∀ a : Fin 24, uscfM1ChildCounts a = (15, 4, 0)) ∧
    ((List.finRange 96).all fun eIdx =>
      match uscfEdges[eIdx.val]? with
      | some e => decide (uscfM2ChildCounts eIdx.val e.1 e.2 = (11, 4, 1))
      | none => false) = true ∧
    ((List.finRange 96).all fun tIdx =>
      match uscfTris[tIdx.val]? with
      | some t => decide (uscfM3ChildCounts tIdx.val t.1 t.2.1 t.2.2 = (9, 3, 2))
      | none => false) = true := by
  decide +kernel

/-- **Headline Theorem 1 (Uniform 3-Symbol Clique Child Counts & D0L Shell Length):**
    The 96-bit all-cyclic orientation `uscfDir` of `Γ_24` (every triangular 2-face is a directed
    3-cycle, every vertex has out-degree 4, every edge has common-neighbor sum `3`) paired with
    the explicit `96 ↔ 96` `K_3 ↔ K_2` perfect matching yields exact uniform local clique child
    counts matching the 3-symbol Steinberg D0L grammar:
    - EVERY `m = 1` vertex has exact local clique child counts `(15, 4, 0)`,
    - EVERY `m = 2` edge has exact local clique child counts `(11, 4, 1)`,
    - EVERY `m = 3` triangle has exact local clique child counts `(9, 3, 2)`,
    and iterating `uscfSteinbergMorph` `r` times from `A^24` produces exact stratum counts
    `ssStratumCount m (r + 1)` and exact length `ballShell (r + 1)` for ALL `r : Nat`
    (`24, 456, 8376` for `r = 0, 1, 2`), bridged to `SpectralSharp`. (The global spanning-tree
    bijection onto `S_r ⊂ W(Γ_24)` is verified computationally in the companion test suite.) -/
theorem thm_uscf_uniform_3symbol_steinberg_collapse :
    uscfEdges.length = 96 ∧
    uscfTris.length = 96 ∧
    (∀ t ∈ uscfTris,
      (uscfDir t.1 t.2.1 = true ∧ uscfDir t.2.1 t.2.2 = true ∧ uscfDir t.2.2 t.1 = true) ∨
      (uscfDir t.1 t.2.2 = true ∧ uscfDir t.2.2 t.2.1 = true ∧ uscfDir t.2.1 t.1 = true)) ∧
    (∀ u : Fin 24, uscfOutDeg u = 4) ∧
    (∀ e ∈ uscfEdges, uscfEdgeCommonDirSum e.1 e.2 = 3) ∧
    (∀ i : Fin 96, uscfEdgeToTriArr.getD (uscfTriToEdgeArr.getD i.val 99) 99 = i.val ∧
      uscfTriToEdgeArr.getD (uscfEdgeToTriArr.getD i.val 99) 99 = i.val) ∧
    (∀ a : Fin 24, uscfM1ChildCounts a = (15, 4, 0)) ∧
    (∀ eIdx : Fin 96, match uscfEdges[eIdx.val]? with
      | some e => uscfM2ChildCounts eIdx.val e.1 e.2 = (11, 4, 1)
      | none => False) ∧
    (∀ tIdx : Fin 96, match uscfTris[tIdx.val]? with
      | some t => uscfM3ChildCounts tIdx.val t.1 t.2.1 t.2.2 = (9, 3, 2)
      | none => False) ∧
    (∀ r : Nat, (uscfIterD0L uscfSteinbergMorph r (List.replicate 24 .A)).length = ballShell (r + 1)) := by
  obtain ⟨hEL, hTL, hCyc, hOut, hEdge, hBij1, hBij2, _⟩ := uscf_orientation_and_matching_cert
  obtain ⟨hM1, hM2, hM3⟩ := uscf_uniform_child_counts_cert
  refine ⟨hEL, hTL, ?_, hOut, ?_, fun i => ⟨(hBij1 i).2, (hBij2 i).2⟩, hM1, ?_, ?_,
    fun r => (uscf_steinberg_all_r r).2.2.2⟩
  · intro t ht
    have h := List.all_eq_true.mp hCyc t ht
    simp only [Bool.or_eq_true, Bool.and_eq_true] at h
    rcases h with ⟨⟨h1, h2⟩, h3⟩ | ⟨⟨h1, h2⟩, h3⟩
    · exact Or.inl ⟨h1, h2, h3⟩
    · exact Or.inr ⟨h1, h2, h3⟩
  · intro e he
    have h := List.all_eq_true.mp hEdge e he
    exact beq_iff_eq.mp h
  · intro eIdx
    have h := List.all_eq_true.mp hM2 eIdx (List.mem_finRange eIdx)
    cases hEq : uscfEdges[eIdx.val]? with
    | none => rw [hEq] at h; cases h
    | some e => rw [hEq] at h; exact of_decide_eq_true h
  · intro tIdx
    have h := List.all_eq_true.mp hM3 tIdx (List.mem_finRange tIdx)
    cases hEq : uscfTris[tIdx.val]? with
    | none => rw [hEq] at h; cases h
    | some t => rw [hEq] at h; exact of_decide_eq_true h

end UniformSteinberg

/-! ============================================================================================
    SECTION 2: Maslov Level-2 2-IPDA & Universal Dual-Graph Degree / Cusp Euler Laws
    ============================================================================================ -/

section Maslov2IPDAAndDualGraph

/-- Stack alphabet of a Maslov Level-2 2-IPDA executing a D0L morphism over `α`:
    depth marker `depth` and symbol `sym a` (bottom of inner stack is `[]`). -/
inductive UscfStackSym (α : Type) where
  | depth
  | sym (a : α)
  deriving DecidableEq, Repr

/-- Primitive Level-2 stack-of-stacks operations ONLY (`push1 / pop1 / push2 / pop2`). -/
def uscfPush1 {Γ : Type} (x : Γ) : List (List Γ) → List (List Γ)
  | [] => []
  | s :: rest => (x :: s) :: rest

def uscfPop1 {Γ : Type} : List (List Γ) → Option Γ × List (List Γ)
  | [] => (none, [])
  | [] :: rest => (none, [] :: rest)
  | (x :: xs) :: rest => (some x, xs :: rest)

def uscfPush2 {Γ : Type} : List (List Γ) → List (List Γ)
  | [] => []
  | s :: rest => s :: s :: rest

def uscfPop2 {Γ : Type} : List (List Γ) → List (List Γ)
  | [] => []
  | _ :: rest => rest

/-- Duplicate the top inner stack `rhs.length` times using ONLY `push2`, `pop2`, `pop1`, and `push1`. -/
def uscfBranch2IPDA {α : Type} : List α → List (List (UscfStackSym α)) → List (List (UscfStackSym α))
  | [], st => uscfPop2 st
  | [y], st => uscfPush1 (.sym y) st
  | y :: ys, st => uscfPush1 (.sym y) (uscfPop1 (uscfPush2 (uscfBranch2IPDA ys st))).2

/-- Single Maslov Level-2 2-IPDA transition using strictly `pop1`, `push1`, `push2`, `pop2`. -/
def uscfStep2IPDA {α : Type} (h : α → List α)
    (st : List (List (UscfStackSym α))) : Option α × List (List (UscfStackSym α)) :=
  match uscfPop1 st with
  | (some (.sym a), st1) =>
    match uscfPop1 st1 with
    | (some .depth, st2) => (none, uscfBranch2IPDA (h a) st2)
    | (none, st2) => (some a, uscfPop2 st2)
    | (some (.sym _), st2) => (none, uscfPop2 st2)
  | (_, st1) => (none, uscfPop2 st1)

/-- Fuel-bounded execution of `uscfStep2IPDA` emitting the generated word. -/
def uscfExec2IPDA {α : Type} (h : α → List α) :
    Nat → List (List (UscfStackSym α)) → List α
  | 0, _ => []
  | _, [] => []
  | fuel + 1, st =>
    match uscfStep2IPDA h st with
    | (some a, st') => a :: uscfExec2IPDA h fuel st'
    | (none, st') => uscfExec2IPDA h fuel st'

/-- Initial Level-2 stack-of-stacks for axiom `w` at expansion depth `d`. -/
def uscfInit2IPDA {α : Type} (d : Nat) (w : List α) : List (List (UscfStackSym α)) :=
  w.map fun a => .sym a :: List.replicate d .depth

/-- Exact step budget guaranteeing complete termination of `uscfExec2IPDA`. -/
def uscfFuel2IPDA {α : Type} (h : α → List α) : Nat → List α → Nat
  | 0, w => w.length
  | d + 1, w => w.length + uscfFuel2IPDA h d (uscfD0LStep h w)

private theorem uscf_branch2IPDA_eq {α : Type} (ys : List α) (s : List (UscfStackSym α))
    (rest : List (List (UscfStackSym α))) :
    uscfBranch2IPDA ys (s :: rest) = ys.map (fun y => .sym y :: s) ++ rest := by
  induction ys with
  | nil => rfl
  | cons y ys ih =>
    cases ys with
    | nil => rfl
    | cons z zs =>
      simp only [uscfBranch2IPDA, ih]
      rfl

private theorem uscf_exec2IPDA_stack_split {α : Type} (h : α → List α) :
    ∀ (d : Nat) (w : List α) (rest : List (List (UscfStackSym α))) (fRest : Nat),
      uscfExec2IPDA h (uscfFuel2IPDA h d w + fRest) (uscfInit2IPDA d w ++ rest) =
        uscfIterD0L h d w ++ uscfExec2IPDA h fRest rest
  | 0, [], rest, fRest => by simp [uscfFuel2IPDA, uscfInit2IPDA, uscfIterD0L]
  | 0, a :: as, rest, fRest => by
    have hFuel : uscfFuel2IPDA h 0 (a :: as) + fRest = (uscfFuel2IPDA h 0 as + fRest) + 1 := by
      simp [uscfFuel2IPDA]; omega
    rw [hFuel]
    change uscfExec2IPDA h ((uscfFuel2IPDA h 0 as + fRest) + 1)
      (([.sym a]) :: (uscfInit2IPDA 0 as ++ rest)) = _
    simp only [uscfExec2IPDA, uscfStep2IPDA, uscfPop1, uscfPop2]
    rw [uscf_exec2IPDA_stack_split h 0 as rest fRest]
    rfl
  | d + 1, [], rest, fRest => by
    have hZ : uscfFuel2IPDA h (d + 1) [] = 0 := by
      have h0 : ∀ n : Nat, uscfFuel2IPDA h n [] = 0 := by
        intro n; induction n with
        | zero => rfl
        | succ k ih => simp [uscfFuel2IPDA, uscfD0LStep, ih]
      exact h0 (d + 1)
    have hI : ∀ n : Nat, uscfIterD0L h n [] = [] := by
      intro n; induction n with
      | zero => rfl
      | succ k ih => simp [uscfIterD0L, uscfD0LStep, ih]
    rw [hZ, Nat.zero_add, hI (d + 1)]
    rfl
  | d + 1, a :: as, rest, fRest => by
    have hFuelAdd : ∀ (n : Nat) (u v : List α),
        uscfFuel2IPDA h n (u ++ v) = uscfFuel2IPDA h n u + uscfFuel2IPDA h n v := by
      intro n; induction n with
      | zero => intro u v; simp [uscfFuel2IPDA]
      | succ k ih =>
        intro u v
        simp only [uscfFuel2IPDA, uscfD0LStep, List.length_append, List.flatMap_append]
        rw [ih (u.flatMap h) (v.flatMap h)]; omega
    have hFuel : uscfFuel2IPDA h (d + 1) (a :: as) + fRest =
        (uscfFuel2IPDA h d (h a) + (uscfFuel2IPDA h (d + 1) as + fRest)) + 1 := by
      simp only [uscfFuel2IPDA, uscfD0LStep, List.length_cons, List.flatMap_cons]
      rw [hFuelAdd d (h a) (as.flatMap h)]; omega
    rw [hFuel]
    change uscfExec2IPDA h ((uscfFuel2IPDA h d (h a) + (uscfFuel2IPDA h (d + 1) as + fRest)) + 1)
      ((.sym a :: .depth :: List.replicate d .depth) :: (uscfInit2IPDA (d + 1) as ++ rest)) = _
    simp only [uscfExec2IPDA, uscfStep2IPDA, uscfPop1]
    rw [uscf_branch2IPDA_eq (h a) (List.replicate d .depth) (uscfInit2IPDA (d + 1) as ++ rest)]
    change uscfExec2IPDA h (uscfFuel2IPDA h d (h a) + (uscfFuel2IPDA h (d + 1) as + fRest))
      (uscfInit2IPDA d (h a) ++ (uscfInit2IPDA (d + 1) as ++ rest)) = _
    rw [uscf_exec2IPDA_stack_split h d (h a) (uscfInit2IPDA (d + 1) as ++ rest) (uscfFuel2IPDA h (d + 1) as + fRest)]
    rw [uscf_exec2IPDA_stack_split h (d + 1) as rest fRest]
    have hIterAppend : ∀ (n : Nat) (u v : List α),
        uscfIterD0L h n (u ++ v) = uscfIterD0L h n u ++ uscfIterD0L h n v := by
      intro n; induction n with
      | zero => intro u v; rfl
      | succ k ih =>
        intro u v
        simp only [uscfIterD0L, uscfD0LStep, List.flatMap_append]
        exact ih (u.flatMap h) (v.flatMap h)
    simp only [uscfIterD0L, uscfD0LStep, List.flatMap_cons]
    rw [hIterAppend d (h a) (as.flatMap h), List.append_assoc]

/-- Exact universal simulation: the Maslov Level-2 2-IPDA generates `uscfIterD0L h d w`. -/
def uscfRun2IPDA {α : Type} (h : α → List α) (d : Nat) (w : List α) : List α :=
  uscfExec2IPDA h (uscfFuel2IPDA h d w) (uscfInit2IPDA d w)

theorem uscf_run2IPDA_eq_iterD0L {α : Type} (h : α → List α) (d : Nat) (w : List α) :
    uscfRun2IPDA h d w = uscfIterD0L h d w := by
  unfold uscfRun2IPDA
  have hS := uscf_exec2IPDA_stack_split h d w [] 0
  simp only [Nat.add_zero, List.append_nil, uscfExec2IPDA] at hS
  exact hS

/-- Minimal 4-symbol D0L alphabet `{P, Q, R, F}` generating the exact `{4,3,4}` horosphere
    octahedral slice sizes `4 (r + 1)^2 + 2` (`6, 18, 38, 66, 102, 146, ...`). -/
inductive UscfHoro4Sym where
  | P | Q | R | F
  deriving DecidableEq, Repr

def uscfHoro4Morph : UscfHoro4Sym → List UscfHoro4Sym
  | .P => [.P]
  | .Q => [.Q, .R, .R, .F]
  | .R => [.R, .F]
  | .F => [.F]

private theorem uscf_horo4_counts_step (w : List UscfHoro4Sym) :
    uscfCountSym .P (uscfD0LStep uscfHoro4Morph w) = uscfCountSym .P w ∧
    uscfCountSym .Q (uscfD0LStep uscfHoro4Morph w) = uscfCountSym .Q w ∧
    uscfCountSym .R (uscfD0LStep uscfHoro4Morph w) = 2 * uscfCountSym .Q w + uscfCountSym .R w ∧
    uscfCountSym .F (uscfD0LStep uscfHoro4Morph w) =
      uscfCountSym .Q w + uscfCountSym .R w + uscfCountSym .F w := by
  induction w with
  | nil => simp [uscfD0LStep, uscfCountSym]
  | cons a as ih =>
    unfold uscfD0LStep at ih ⊢
    cases a <;> (
      simp only [List.flatMap_cons, uscfHoro4Morph, uscf_countSym_append]
      simp [uscfCountSym] at ih ⊢
      omega)

private theorem uscf_horo4_len_eq_counts (w : List UscfHoro4Sym) :
    w.length = uscfCountSym .P w + uscfCountSym .Q w + uscfCountSym .R w + uscfCountSym .F w := by
  induction w with
  | nil => rfl
  | cons a as ih => cases a <;> simp [uscfCountSym, ih] <;> omega

private theorem uscf_horo4_all_r (r : Nat) :
    let w := uscfIterD0L uscfHoro4Morph r [.P, .P, .Q, .Q, .Q, .Q]
    uscfCountSym .P w = 2 ∧
    uscfCountSym .Q w = 4 ∧
    uscfCountSym .R w = 8 * r ∧
    uscfCountSym .F w = 4 * r * r ∧
    w.length = 4 * (r + 1) ^ 2 + 2 := by
  induction r with
  | zero => decide
  | succ k ih =>
    obtain ⟨hP, hQ, hR, hF, _⟩ := ih
    rw [uscf_iterD0L_succ_right]
    have hSt := uscf_horo4_counts_step (uscfIterD0L uscfHoro4Morph k [.P, .P, .Q, .Q, .Q, .Q])
    set w' := uscfD0LStep uscfHoro4Morph (uscfIterD0L uscfHoro4Morph k [.P, .P, .Q, .Q, .Q, .Q])
    have hP' : uscfCountSym UscfHoro4Sym.P w' = 2 := by rw [hSt.1, hP]
    have hQ' : uscfCountSym UscfHoro4Sym.Q w' = 4 := by rw [hSt.2.1, hQ]
    have hR' : uscfCountSym UscfHoro4Sym.R w' = 8 * (k + 1) := by rw [hSt.2.2.1, hQ, hR]; ring
    have hF' : uscfCountSym UscfHoro4Sym.F w' = 4 * (k + 1) * (k + 1) := by rw [hSt.2.2.2, hQ, hR, hF]; ring
    refine ⟨hP', hQ', hR', hF', ?_⟩
    rw [uscf_horo4_len_eq_counts, hP', hQ', hR', hF']; ring

/-- Exact 2-face dual-graph neighbor pair count `∑_{a ∈ C} |Adj(a) \ C|` for any clique `C`. -/
def uscfDualPairsOfClique (C : List (Fin 24)) : Nat :=
  (C.map fun a => uscfCountPred24 (fun b => !(C.contains b) && uscfAdj a b)).sum

/-- `(ℤ/2)^24` abelianization parity of a pair `{a, b}`. -/
def uscfPairParity (a b x : Fin 24) : Bool :=
  xor (x == a) (x == b)

private theorem uscf_dual_pair_distinct_ab (C : List (Fin 24)) (a1 b1 a2 b2 : Fin 24)
    (ha1 : a1 ∈ C) (hb1 : b1 ∉ C) (ha2 : a2 ∈ C) (hb2 : b2 ∉ C)
    (hEq : ∀ x : Fin 24, uscfPairParity a1 b1 x = uscfPairParity a2 b2 x) :
    a1 = a2 ∧ b1 = b2 := by
  have hne1 : a1 ≠ b1 := fun h => hb1 (h ▸ ha1)
  have hAtA1 := hEq a1
  simp only [uscfPairParity, beq_self_eq_true, beq_eq_false_iff_ne.mpr hne1, Bool.xor_false] at hAtA1
  have hA1 : a1 = a2 ∨ a1 = b2 := by
    by_cases h1 : a1 = a2
    · exact Or.inl h1
    · by_cases h2 : a1 = b2
      · exact Or.inr h2
      · simp [beq_eq_false_iff_ne.mpr h1, beq_eq_false_iff_ne.mpr h2] at hAtA1
  have hA : a1 = a2 := hA1.resolve_right (fun h => hb2 (h ▸ ha1))
  subst hA
  have hAtB1 := hEq b1
  simp only [uscfPairParity, beq_eq_false_iff_ne.mpr hne1.symm, beq_self_eq_true, Bool.false_xor] at hAtB1
  have hB : b1 = b2 := by
    by_cases h2 : b1 = b2
    · exact h2
    · simp [beq_eq_false_iff_ne.mpr h2] at hAtB1
  exact ⟨rfl, hB⟩

private theorem uscf_dual_graph_degree_cert :
    (∀ a : Fin 24, uscfDualPairsOfClique [a] = 8) ∧
    (uscfEdges.all fun e => uscfDualPairsOfClique [e.1, e.2] == 14) = true ∧
    (uscfTris.all fun t => uscfDualPairsOfClique [t.1, t.2.1, t.2.2] == 18) = true := by
  decide +kernel

/-! ### Actual `ℤ^3` `L^1`-Sphere `S_r` Graph & Exact Octant Triangulation (`V = 4r^2+2`, `E = 12r^2`, `F = 8r^2`, `χ = 2`) -/

/-- Integer interval `[-r, r] ⊂ ℤ` as a `Finset Int`. -/
def uscfIntBand (r : Nat) : Finset Int :=
  (Finset.range (2 * r + 1)).map ⟨fun k : Nat => (k : Int) - (r : Int), by intro a b h; dsimp only at h; omega⟩

private theorem uscf_mem_intBand_iff (r : Nat) (x : Int) :
    x ∈ uscfIntBand r ↔ x.natAbs ≤ r := by
  unfold uscfIntBand
  simp only [Finset.mem_map, Finset.mem_range]
  constructor
  · rintro ⟨k, hk, hEq⟩
    change (k : Int) - (r : Int) = x at hEq
    omega
  · intro hx
    refine ⟨(x + (r : Int)).toNat, by omega, ?_⟩
    change ((x + (r : Int)).toNat : Int) - (r : Int) = x
    omega

/-- Signed integer from sign bit `b` and magnitude `n`. -/
def uscfSgn (b : Bool) (n : Nat) : Int :=
  if b then (n : Int) else -(n : Int)

private theorem uscf_sgn_natAbs (b : Bool) (n : Nat) : (uscfSgn b n).natAbs = n := by
  cases b <;> simp [uscfSgn]

private theorem uscf_sgn_mul_nonneg (b : Bool) (m n : Nat) :
    0 ≤ uscfSgn b m * uscfSgn b n := by
  cases b
  · simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte, neg_mul_neg]; positivity
  · simp only [uscfSgn, ↓reduceIte]; positivity

private theorem uscf_sgn_inj_pos (b1 b2 : Bool) (n1 n2 : Nat) (h1 : 0 < n1)
    (heq : uscfSgn b1 n1 = uscfSgn b2 n2) : b1 = b2 ∧ n1 = n2 := by
  cases b1 <;> cases b2 <;> simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte] at heq <;>
    constructor <;> first | rfl | omega

private theorem uscf_common_sign2 (x y : Int) (h : 0 ≤ x * y) :
    ∃ s : Bool, x = uscfSgn s x.natAbs ∧ y = uscfSgn s y.natAbs := by
  by_cases hx : 0 ≤ x
  · by_cases hy : 0 ≤ y
    · exact ⟨true, by simp only [uscfSgn, ↓reduceIte]; omega, by simp only [uscfSgn, ↓reduceIte]; omega⟩
    · have hx0 : x = 0 := by nlinarith
      exact ⟨false, by simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte, hx0]; rfl,
        by simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte]; omega⟩
  · have hy : y ≤ 0 := by nlinarith
    exact ⟨false, by simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte]; omega,
      by simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte]; omega⟩

private theorem uscf_common_sign3 (x y z : Int)
    (hxy : 0 ≤ x * y) (hxz : 0 ≤ x * z) (hyz : 0 ≤ y * z) :
    ∃ s : Bool, x = uscfSgn s x.natAbs ∧ y = uscfSgn s y.natAbs ∧ z = uscfSgn s z.natAbs := by
  by_cases hPos : 0 ≤ x ∧ 0 ≤ y ∧ 0 ≤ z
  · exact ⟨true, by simp only [uscfSgn, ↓reduceIte]; omega,
      by simp only [uscfSgn, ↓reduceIte]; omega, by simp only [uscfSgn, ↓reduceIte]; omega⟩
  · have hNeg : x ≤ 0 ∧ y ≤ 0 ∧ z ≤ 0 := by
      by_cases hx : x < 0
      · exact ⟨by omega, by nlinarith, by nlinarith⟩
      · by_cases hy : y < 0
        · exact ⟨by nlinarith, by omega, by nlinarith⟩
        · have hz : z < 0 := by omega
          exact ⟨by nlinarith, by nlinarith, by omega⟩
    exact ⟨false, by simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte]; omega,
      by simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte]; omega,
      by simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte]; omega⟩

/-- `L^1` norm, `L^1` distance, common closed octant, and octahedral triangulation adjacency on `ℤ^3`. -/
def uscfL1Norm (p : Int × Int × Int) : Nat :=
  p.1.natAbs + p.2.1.natAbs + p.2.2.natAbs

def uscfL1Dist (u v : Int × Int × Int) : Nat :=
  (u.1 - v.1).natAbs + (u.2.1 - v.2.1).natAbs + (u.2.2 - v.2.2).natAbs

def uscfSameClosedOctant (u v : Int × Int × Int) : Bool :=
  decide (0 ≤ u.1 * v.1 ∧ 0 ≤ u.2.1 * v.2.1 ∧ 0 ≤ u.2.2 * v.2.2)

def uscfL1Adj (u v : Int × Int × Int) : Bool :=
  (uscfL1Dist u v == 2) && uscfSameClosedOctant u v

/-- Actual vertex `Finset` of the `ℤ^3` `L^1`-sphere `S_r = {p ∈ ℤ^3 | |x| + |y| + |z| = r}`. -/
def uscfL1Verts (r : Nat) : Finset (Int × Int × Int) :=
  (uscfIntBand r ×ˢ (uscfIntBand r ×ˢ uscfIntBand r)).filter (fun p => uscfL1Norm p = r)

/-- Actual undirected edge `Finset` of the octahedral triangulation of `S_r ⊂ ℤ^3`. -/
def uscfL1Edges (r : Nat) : Finset (Finset (Int × Int × Int)) :=
  ((uscfL1Verts r ×ˢ uscfL1Verts r).filter (fun e => uscfL1Adj e.1 e.2 = true)).image
    (fun e => ({e.1, e.2} : Finset (Int × Int × Int)))

/-- Actual undirected triangular face (3-cycle) `Finset` of `S_r ⊂ ℤ^3`. -/
def uscfL1Faces (r : Nat) : Finset (Finset (Int × Int × Int)) :=
  ((uscfL1Verts r ×ˢ (uscfL1Verts r ×ˢ uscfL1Verts r)).filter
    (fun t => uscfL1Adj t.1 t.2.1 = true ∧ uscfL1Adj t.1 t.2.2 = true ∧ uscfL1Adj t.2.1 t.2.2 = true)).image
    (fun t => ({t.1, t.2.1, t.2.2} : Finset (Int × Int × Int)))

private theorem uscf_mem_l1Verts_iff (r : Nat) (p : Int × Int × Int) :
    p ∈ uscfL1Verts r ↔ uscfL1Norm p = r := by
  unfold uscfL1Verts uscfL1Norm
  simp only [Finset.mem_filter, Finset.mem_product, uscf_mem_intBand_iff]
  constructor
  · intro h; exact h.2
  · intro h; exact ⟨⟨by omega, by omega, by omega⟩, h⟩

/-- Concrete list enumeration of `S_r ⊂ ℤ^3` vertices, ordered undirected edges, and ordered 3-cycles. -/
def uscfZ3Lt (u v : Int × Int × Int) : Bool :=
  decide (u.1 < v.1 ∨ (u.1 = v.1 ∧ (u.2.1 < v.2.1 ∨ (u.2.1 = v.2.1 ∧ u.2.2 < v.2.2))))

def uscfIntList (r : Nat) : List Int :=
  (List.range (2 * r + 1)).map fun k => (k : Int) - (r : Int)

def uscfL1VertsList (r : Nat) : List (Int × Int × Int) :=
  (uscfIntList r).flatMap fun x =>
    (uscfIntList r).flatMap fun y =>
      ((uscfIntList r).filter fun z => uscfL1Norm (x, y, z) == r).map fun z => (x, y, z)

def uscfL1EdgesList (r : Nat) : List ((Int × Int × Int) × (Int × Int × Int)) :=
  let vs := uscfL1VertsList r
  vs.flatMap fun u =>
    (vs.filter fun v => uscfZ3Lt u v && uscfL1Adj u v).map fun v => (u, v)

def uscfL1FacesList (r : Nat) : List ((Int × Int × Int) × (Int × Int × Int) × (Int × Int × Int)) :=
  let vs := uscfL1VertsList r
  vs.flatMap fun u =>
    (vs.filter fun v => uscfZ3Lt u v && uscfL1Adj u v).flatMap fun v =>
      (vs.filter fun w => uscfZ3Lt v w && uscfL1Adj u w && uscfL1Adj v w).map fun w => (u, v, w)

private theorem uscf_l1Sphere_concrete_123 :
    ((uscfL1VertsList 1).length = 6 ∧ (uscfL1EdgesList 1).length = 12 ∧ (uscfL1FacesList 1).length = 8) ∧
    ((uscfL1VertsList 2).length = 18 ∧ (uscfL1EdgesList 2).length = 48 ∧ (uscfL1FacesList 2).length = 32) ∧
    ((uscfL1VertsList 3).length = 38 ∧ (uscfL1EdgesList 3).length = 108 ∧ (uscfL1FacesList 3).length = 72) := by
  decide +kernel

private theorem uscf_sum_intBand_sq (m : Nat) :
    ∑ z ∈ uscfIntBand m, (m + 1 - z.natAbs) = (m + 1) * (m + 1) := by
  induction m with
  | zero => simp [uscfIntBand]
  | succ k ih =>
    have hBand : uscfIntBand (k + 1) =
        insert (-(k + 1 : Int)) (insert ((k + 1 : Int)) (uscfIntBand k)) := by
      ext z; simp only [Finset.mem_insert, uscf_mem_intBand_iff]; omega
    have hNotNeg : (-(k + 1 : Int)) ∉ insert ((k + 1 : Int)) (uscfIntBand k) := by
      simp only [Finset.mem_insert, uscf_mem_intBand_iff]; omega
    have hNotPos : ((k + 1 : Int)) ∉ uscfIntBand k := by
      simp only [uscf_mem_intBand_iff]; omega
    have hCard : (uscfIntBand k).card = 2 * k + 1 := by
      unfold uscfIntBand; rw [Finset.card_map, Finset.card_range]
    rw [hBand, Finset.sum_insert hNotNeg, Finset.sum_insert hNotPos]
    have hShift : ∑ z ∈ uscfIntBand k, (k + 1 + 1 - z.natAbs) =
        ∑ z ∈ uscfIntBand k, ((k + 1 - z.natAbs) + 1) := by
      refine Finset.sum_congr rfl fun z hz => ?_
      rw [uscf_mem_intBand_iff] at hz; omega
    rw [hShift, Finset.sum_add_distrib, ih, Finset.sum_const, smul_eq_mul, mul_one, hCard]
    have hA1 : (-(k + 1 : Int)).natAbs = k + 1 := by omega
    have hA2 : ((k + 1 : Int)).natAbs = k + 1 := by omega
    have hSub : k + 1 + 1 - (k + 1) = 1 := by omega
    rw [hA1, hA2, hSub]; ring

/-- Discrete triangle `{(a, b) ∈ ℕ^2 | a + b < n}` with `tri(n+1) + tri(n) = (n+1)^2`. -/
def uscfTriFinset (n : Nat) : Finset (Nat × Nat) :=
  (Finset.range n ×ˢ Finset.range n).filter (fun p => p.1 + p.2 < n)

private theorem uscf_triFinset_succ (n : Nat) :
    (uscfTriFinset (n + 1)).card = (uscfTriFinset n).card + (n + 1) := by
  have hSplit : uscfTriFinset (n + 1) =
      uscfTriFinset n ∪ (Finset.range (n + 1)).image (fun a => (a, n - a)) := by
    ext ⟨a, b⟩
    simp only [uscfTriFinset, Finset.mem_union, Finset.mem_filter, Finset.mem_product,
      Finset.mem_range, Finset.mem_image, Prod.mk.injEq]
    constructor
    · intro h
      by_cases hlt : a + b < n
      · exact Or.inl ⟨⟨by omega, by omega⟩, hlt⟩
      · exact Or.inr ⟨a, by omega, rfl, by omega⟩
    · rintro (⟨_, hlt⟩ | ⟨x, hx, rfl, rfl⟩)
      · exact ⟨⟨by omega, by omega⟩, by omega⟩
      · exact ⟨⟨by omega, by omega⟩, by omega⟩
  have hDisj : Disjoint (uscfTriFinset n) ((Finset.range (n + 1)).image (fun a => (a, n - a))) := by
    rw [Finset.disjoint_left]
    intro ⟨a, b⟩ h1 h2
    simp only [uscfTriFinset, Finset.mem_filter, Finset.mem_image, Finset.mem_range, Prod.mk.injEq] at h1 h2
    rcases h2 with ⟨x, hx, rfl, rfl⟩; omega
  have hImg : ((Finset.range (n + 1)).image (fun a => (a, n - a))).card = n + 1 := by
    rw [Finset.card_image_of_injective _ (fun a b h => (Prod.mk.inj h).1), Finset.card_range]
  rw [hSplit, Finset.card_union_of_disjoint hDisj, hImg]

private theorem uscf_triFinset_pair_sq (n : Nat) :
    (uscfTriFinset (n + 1)).card + (uscfTriFinset n).card = (n + 1) * (n + 1) := by
  induction n with
  | zero => decide
  | succ k ih =>
    have hS1 := uscf_triFinset_succ (k + 1)
    have hS0 := uscf_triFinset_succ k
    nlinarith

private theorem uscf_l1Verts_card (m : Nat) :
    (uscfL1Verts (m + 1)).card = 4 * (m + 1) ^ 2 + 2 := by
  let poles : Finset (Int × Int × Int) := {(0, 0, (m + 1 : Int)), (0, 0, -(m + 1 : Int))}
  let body : Finset (Int × Int × Int) :=
    (uscfL1Verts (m + 1)).filter (fun p => p.2.2.natAbs ≤ m)
  have hSplit : uscfL1Verts (m + 1) = poles ∪ body := by
    ext ⟨x, y, z⟩
    simp only [poles, body, Finset.mem_union, Finset.mem_insert, Finset.mem_singleton,
      Finset.mem_filter, uscf_mem_l1Verts_iff, uscfL1Norm, Prod.mk.injEq]
    constructor
    · intro h
      by_cases hz : z.natAbs ≤ m
      · exact Or.inr ⟨h, hz⟩
      · have hxy : x = 0 ∧ y = 0 := by omega
        by_cases hzPos : 0 ≤ z
        · exact Or.inl (Or.inl ⟨hxy.1, hxy.2, by omega⟩)
        · exact Or.inl (Or.inr ⟨hxy.1, hxy.2, by omega⟩)
    · rintro ((⟨rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl⟩) | ⟨h, _⟩) <;> omega
  have hDisj : Disjoint poles body := by
    rw [Finset.disjoint_left]
    intro p hp hb
    simp only [poles, body, Finset.mem_insert, Finset.mem_singleton, Finset.mem_filter] at hp hb
    rcases hp with rfl | rfl <;> (dsimp only at hb; omega)
  have hPoles : poles.card = 2 := by
    rw [Finset.card_insert_of_notMem, Finset.card_singleton]
    simp only [Finset.mem_singleton, Prod.mk.injEq]; omega
  let params : Finset (Fin 4 × Σ z : Int, Nat) :=
    (Finset.univ : Finset (Fin 4)) ×ˢ ((uscfIntBand m).sigma fun z => Finset.range (m + 1 - z.natAbs))
  let toPt : (Fin 4 × Σ _ : Int, Nat) → Int × Int × Int := fun ⟨q, ⟨z, j⟩⟩ =>
    let k : Int := (m : Int) + 1 - (z.natAbs : Int)
    match q with
    | ⟨0, _⟩ => (k - (j : Int), (j : Int), z)
    | ⟨1, _⟩ => (-(j : Int), k - (j : Int), z)
    | ⟨2, _⟩ => (-(k - (j : Int)), -(j : Int), z)
    | ⟨3, _⟩ => ((j : Int), -(k - (j : Int)), z)
  have hBodyCard : body.card = params.card := by
    symm
    refine Finset.card_bij (fun p _ => toPt p) ?_ ?_ ?_
    · rintro ⟨q, ⟨z, j⟩⟩ hp
      simp only [params, Finset.mem_product, Finset.mem_univ, true_and, Finset.mem_sigma,
        uscf_mem_intBand_iff, Finset.mem_range] at hp
      rcases hp with ⟨hz, hj⟩
      simp only [body, Finset.mem_filter, uscf_mem_l1Verts_iff, uscfL1Norm, toPt]
      fin_cases q <;> dsimp only <;> constructor <;> omega
    · rintro ⟨q1, ⟨z1, j1⟩⟩ h1 ⟨q2, ⟨z2, j2⟩⟩ h2 heq
      simp only [params, Finset.mem_product, Finset.mem_univ, true_and, Finset.mem_sigma,
        uscf_mem_intBand_iff, Finset.mem_range] at h1 h2
      rcases h1 with ⟨hz1, hj1⟩; rcases h2 with ⟨hz2, hj2⟩
      simp only [toPt] at heq
      fin_cases q1 <;> fin_cases q2 <;> simp only [Prod.mk.injEq] at heq <;>
        (try omega)
      · obtain ⟨_, hj, hz⟩ := heq; have hj' : j1 = j2 := (by omega); subst hz; subst hj'; rfl
      · obtain ⟨hj, _, hz⟩ := heq; have hj' : j1 = j2 := (by omega); subst hz; subst hj'; rfl
      · obtain ⟨_, hj, hz⟩ := heq; have hj' : j1 = j2 := (by omega); subst hz; subst hj'; rfl
      · obtain ⟨hj, _, hz⟩ := heq; have hj' : j1 = j2 := (by omega); subst hz; subst hj'; rfl
    · rintro ⟨x, y, z⟩ hb
      simp only [body, Finset.mem_filter, uscf_mem_l1Verts_iff, uscfL1Norm] at hb
      rcases hb with ⟨hNorm, hz⟩
      by_cases h0 : 0 < x ∧ 0 ≤ y
      · refine ⟨(⟨0, by decide⟩, ⟨z, y.toNat⟩), ?_, ?_⟩
        · simp only [params, Finset.mem_product, Finset.mem_univ, true_and, Finset.mem_sigma,
            uscf_mem_intBand_iff, Finset.mem_range]; exact ⟨hz, by omega⟩
        · dsimp only [toPt]; simp only [Prod.mk.injEq]; exact ⟨by omega, by omega, trivial⟩
      · by_cases h1 : x ≤ 0 ∧ 0 < y
        · refine ⟨(⟨1, by decide⟩, ⟨z, (-x).toNat⟩), ?_, ?_⟩
          · simp only [params, Finset.mem_product, Finset.mem_univ, true_and, Finset.mem_sigma,
              uscf_mem_intBand_iff, Finset.mem_range]; exact ⟨hz, by omega⟩
          · dsimp only [toPt]; simp only [Prod.mk.injEq]; exact ⟨by omega, by omega, trivial⟩
        · by_cases h2 : x < 0 ∧ y ≤ 0
          · refine ⟨(⟨2, by decide⟩, ⟨z, (-y).toNat⟩), ?_, ?_⟩
            · simp only [params, Finset.mem_product, Finset.mem_univ, true_and, Finset.mem_sigma,
                uscf_mem_intBand_iff, Finset.mem_range]; exact ⟨hz, by omega⟩
            · dsimp only [toPt]; simp only [Prod.mk.injEq]; exact ⟨by omega, by omega, trivial⟩
          · refine ⟨(⟨3, by decide⟩, ⟨z, x.toNat⟩), ?_, ?_⟩
            · simp only [params, Finset.mem_product, Finset.mem_univ, true_and, Finset.mem_sigma,
                uscf_mem_intBand_iff, Finset.mem_range]; exact ⟨hz, by omega⟩
            · dsimp only [toPt]; simp only [Prod.mk.injEq]; exact ⟨by omega, by omega, trivial⟩
  have hParamsCard : params.card = 4 * (m + 1) ^ 2 := by
    simp only [params, Finset.card_product, Finset.card_univ, Fintype.card_fin, Finset.card_sigma,
      Finset.card_range, uscf_sum_intBand_sq]
    ring
  rw [hSplit, Finset.card_union_of_disjoint hDisj, hPoles, hBodyCard, hParamsCard]; ring

private theorem uscf_sgn_sub_natAbs (s : Bool) (a b : Nat) :
    (uscfSgn s a - uscfSgn s b).natAbs = ((a : Int) - (b : Int)).natAbs := by
  cases s
  · simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte]; omega
  · rfl

private theorem uscf_nat_l1_step2 {a b c x y z : Nat}
    (h1 : a + b + c = x + y + z)
    (h2 : ((a : Int) - x).natAbs + ((b : Int) - y).natAbs + ((c : Int) - z).natAbs = 2) :
    (a = x ∧ b = y + 1 ∧ z = c + 1) ∨ (a = x ∧ y = b + 1 ∧ c = z + 1) ∨
    (b = y ∧ a = x + 1 ∧ z = c + 1) ∨ (b = y ∧ x = a + 1 ∧ c = z + 1) ∨
    (c = z ∧ a = x + 1 ∧ y = b + 1) ∨ (c = z ∧ x = a + 1 ∧ b = y + 1) := by
  have hd0 : ∀ p q : Nat, ((p : Int) - q).natAbs = 0 → p = q := fun _ _ h => by omega
  have hd1 : ∀ p q : Nat, ((p : Int) - q).natAbs = 1 → p = q + 1 ∨ q = p + 1 := fun _ _ h => by omega
  set d1 := ((a : Int) - x).natAbs
  set d2 := ((b : Int) - y).natAbs
  set d3 := ((c : Int) - z).natAbs
  have hSplit : (d1 = 0 ∧ d2 = 1 ∧ d3 = 1) ∨ (d1 = 1 ∧ d2 = 0 ∧ d3 = 1) ∨
      (d1 = 1 ∧ d2 = 1 ∧ d3 = 0) ∨ (d2 = 0 ∧ d3 = 0) ∨ (d1 = 0 ∧ d3 = 0) ∨ (d1 = 0 ∧ d2 = 0) := by omega
  rcases hSplit with ⟨hA, hB, hC⟩ | ⟨hA, hB, hC⟩ | ⟨hA, hB, hC⟩ | ⟨hB, hC⟩ | ⟨hA, hC⟩ | ⟨hA, hB⟩
  · have ha := hd0 a x hA; have hb := hd1 b y hB; have hc := hd1 c z hC
    clear h2 hA hB hC d1 d2 d3
    rcases hb with rfl | rfl <;> rcases hc with rfl | rfl <;> omega
  · have hb := hd0 b y hB; have ha := hd1 a x hA; have hc := hd1 c z hC
    clear h2 hA hB hC d1 d2 d3
    rcases ha with rfl | rfl <;> rcases hc with rfl | rfl <;> omega
  · have hc := hd0 c z hC; have ha := hd1 a x hA; have hb := hd1 b y hB
    clear h2 hA hB hC d1 d2 d3
    rcases ha with rfl | rfl <;> rcases hb with rfl | rfl <;> omega
  · have hb := hd0 b y hB; have hc := hd0 c z hC
    have ha : a = x := by omega
    have hA0 : d1 = 0 := by simp [d1, ha]
    omega
  · have ha := hd0 a x hA; have hc := hd0 c z hC
    have hb : b = y := by omega
    have hB0 : d2 = 0 := by simp [d2, hb]
    omega
  · have ha := hd0 a x hA; have hb := hd0 b y hB
    have hc : c = z := by omega
    have hC0 : d3 = 0 := by simp [d3, hc]
    omega

private theorem uscf_nat_tri_classify {m ux uy uz vx vy vz wx wy wz : Nat}
    (hu : ux + uy + uz = m + 1) (hv : vx + vy + vz = m + 1) (hw : wx + wy + wz = m + 1)
    (huv : ((ux : Int) - vx).natAbs + ((uy : Int) - vy).natAbs + ((uz : Int) - vz).natAbs = 2)
    (huw : ((ux : Int) - wx).natAbs + ((uy : Int) - wy).natAbs + ((uz : Int) - wz).natAbs = 2)
    (hvw : ((vx : Int) - wx).natAbs + ((vy : Int) - wy).natAbs + ((vz : Int) - wz).natAbs = 2) :
    (∃ a b c : Nat, a + b + c = m ∧
      ({(ux, uy, uz), (vx, vy, vz), (wx, wy, wz)} : Finset (Nat × Nat × Nat)) =
        {(a + 1, b, c), (a, b + 1, c), (a, b, c + 1)}) ∨
    (∃ a b c : Nat, a + b + c + 1 = m ∧
      ({(ux, uy, uz), (vx, vy, vz), (wx, wy, wz)} : Finset (Nat × Nat × Nat)) =
        {(a, b + 1, c + 1), (a + 1, b, c + 1), (a + 1, b + 1, c)}) := by
  have hPairB : ∀ {a1 b1 c1 a2 b2 c2 : Nat},
      a1 + b1 + c1 = a2 + b2 + c2 →
      ((a1 : Int) - a2).natAbs + ((b1 : Int) - b2).natAbs + ((c1 : Int) - c2).natAbs = 2 →
      (a1 ≤ a2 + 1 ∧ a2 ≤ a1 + 1) ∧ (b1 ≤ b2 + 1 ∧ b2 ≤ b1 + 1) ∧ (c1 ≤ c2 + 1 ∧ c2 ≤ c1 + 1) ∧
      (a1, b1, c1) ≠ (a2, b2, c2) := by
    intro a1 b1 c1 a2 b2 c2 hS hD
    have h := uscf_nat_l1_step2 hS hD
    clear hS hD
    rcases h with ⟨h1, h2, h3⟩ | ⟨h1, h2, h3⟩ | ⟨h1, h2, h3⟩ | ⟨h1, h2, h3⟩ | ⟨h1, h2, h3⟩ | ⟨h1, h2, h3⟩ <;>
      refine ⟨⟨by omega, by omega⟩, ⟨by omega, by omega⟩, ⟨by omega, by omega⟩,
        fun hc => by simp only [Prod.mk.injEq] at hc; omega⟩
  obtain ⟨hx1, hy1, hz1, hne1⟩ := hPairB (hu.trans hv.symm) huv
  obtain ⟨hx2, hy2, hz2, hne2⟩ := hPairB (hu.trans hw.symm) huw
  obtain ⟨hx3, hy3, hz3, hne3⟩ := hPairB (hv.trans hw.symm) hvw
  clear huv huw hvw
  have hEqOfSub : ∀ (p1 p2 p3 : Nat × Nat × Nat),
      ((ux, uy, uz) = p1 ∨ (ux, uy, uz) = p2 ∨ (ux, uy, uz) = p3) →
      ((vx, vy, vz) = p1 ∨ (vx, vy, vz) = p2 ∨ (vx, vy, vz) = p3) →
      ((wx, wy, wz) = p1 ∨ (wx, wy, wz) = p2 ∨ (wx, wy, wz) = p3) →
      ({(ux, uy, uz), (vx, vy, vz), (wx, wy, wz)} : Finset (Nat × Nat × Nat)) = {p1, p2, p3} := by
    intro p1 p2 p3 hU hV hW
    have hSub : ({(ux, uy, uz), (vx, vy, vz), (wx, wy, wz)} : Finset (Nat × Nat × Nat)) ⊆ {p1, p2, p3} := by
      intro x hx; simp only [Finset.mem_insert, Finset.mem_singleton] at hx ⊢
      rcases hx with rfl | rfl | rfl <;> assumption
    have hCard3 : ({(ux, uy, uz), (vx, vy, vz), (wx, wy, wz)} : Finset (Nat × Nat × Nat)).card = 3 := by
      rw [Finset.card_insert_of_notMem (by simp [hne1, hne2]),
          Finset.card_insert_of_notMem (by simp [hne3]), Finset.card_singleton]
    have hLe3 : ({p1, p2, p3} : Finset (Nat × Nat × Nat)).card ≤ 3 :=
      le_trans (Finset.card_insert_le _ _) (Nat.succ_le_succ (le_trans (Finset.card_insert_le _ _) (by simp)))
    exact Finset.eq_of_subset_of_card_le hSub (by omega)
  set a := min ux (min vx wx)
  set b := min uy (min vy wy)
  set c := min uz (min vz wz)
  have hCube : a ≤ ux ∧ ux ≤ a + 1 ∧ a ≤ vx ∧ vx ≤ a + 1 ∧ a ≤ wx ∧ wx ≤ a + 1 ∧
      b ≤ uy ∧ uy ≤ b + 1 ∧ b ≤ vy ∧ vy ≤ b + 1 ∧ b ≤ wy ∧ wy ≤ b + 1 ∧
      c ≤ uz ∧ uz ≤ c + 1 ∧ c ≤ vz ∧ vz ≤ c + 1 ∧ c ≤ wz ∧ wz ≤ c + 1 := by
    refine ⟨by omega, by omega, by omega, by omega, by omega, by omega,
            by omega, by omega, by omega, by omega, by omega, by omega,
            by omega, by omega, by omega, by omega, by omega, by omega⟩
  have hSum : a + b + c = m ∨ a + b + c + 1 = m := by
    by_contra hNot
    have h0or3 : a + b + c = m + 1 ∨ a + b + c + 2 = m := by omega
    rcases h0or3 with h0 | h3
    · apply hne1; simp only [Prod.mk.injEq]; exact ⟨by omega, by omega, by omega⟩
    · apply hne1; simp only [Prod.mk.injEq]; exact ⟨by omega, by omega, by omega⟩
  rcases hSum with hSUp | hSDn
  · left
    refine ⟨a, b, c, hSUp, hEqOfSub (a + 1, b, c) (a, b + 1, c) (a, b, c + 1) ?_ ?_ ?_⟩ <;>
      (simp only [Prod.mk.injEq]; omega)
  · right
    refine ⟨a, b, c, hSDn, hEqOfSub (a, b + 1, c + 1) (a + 1, b, c + 1) (a + 1, b + 1, c) ?_ ?_ ?_⟩ <;>
      (simp only [Prod.mk.injEq]; omega)

private theorem uscf_l1Edges_card (m : Nat) :
    (uscfL1Edges (m + 1)).card = 12 * (m + 1) ^ 2 := by
  let params : Finset ((Fin 3 × Bool × Bool) × Σ _ : Int, Nat) :=
    (Finset.univ : Finset (Fin 3 × Bool × Bool)) ×ˢ
      ((uscfIntBand m).sigma fun z => Finset.range (m + 1 - z.natAbs))
  let mkPair : ((Fin 3 × Bool × Bool) × Σ _ : Int, Nat) → (Int × Int × Int) × (Int × Int × Int) :=
    fun ⟨⟨ax, s1, s2⟩, ⟨z, a⟩⟩ =>
      let b : Nat := m - z.natAbs - a
      match ax.val with
      | 0 => ((z, uscfSgn s1 (a + 1), uscfSgn s2 b), (z, uscfSgn s1 a, uscfSgn s2 (b + 1)))
      | 1 => ((uscfSgn s1 (a + 1), z, uscfSgn s2 b), (uscfSgn s1 a, z, uscfSgn s2 (b + 1)))
      | _ => ((uscfSgn s1 (a + 1), uscfSgn s2 b, z), (uscfSgn s1 a, uscfSgn s2 (b + 1), z))
  let toEdge : ((Fin 3 × Bool × Bool) × Σ _ : Int, Nat) → Finset (Int × Int × Int) :=
    fun p => let uv := mkPair p; ({uv.1, uv.2} : Finset (Int × Int × Int))
  have hNe : ∀ p, (mkPair p).1 ≠ (mkPair p).2 := by
    rintro ⟨⟨ax, s1, s2⟩, ⟨z, a⟩⟩ h
    fin_cases ax <;> cases s1 <;> cases s2 <;>
      simp only [mkPair, uscfSgn, Bool.false_eq_true, ↓reduceIte, Prod.mk.injEq] at h <;> omega
  have hCard : (uscfL1Edges (m + 1)).card = params.card := by
    symm
    refine Finset.card_bij (fun p _ => toEdge p) ?_ ?_ ?_
    · rintro ⟨⟨ax, s1, s2⟩, ⟨z, a⟩⟩ hp
      simp only [params, Finset.mem_product, Finset.mem_univ, true_and, Finset.mem_sigma,
        uscf_mem_intBand_iff, Finset.mem_range] at hp
      rcases hp with ⟨hz, ha⟩
      unfold uscfL1Edges; rw [Finset.mem_image]
      refine ⟨mkPair ((ax, s1, s2), ⟨z, a⟩), ?_, rfl⟩
      simp only [Finset.mem_filter, Finset.mem_product, uscf_mem_l1Verts_iff, uscfL1Adj,
        Bool.and_eq_true, beq_iff_eq, uscfSameClosedOctant, decide_eq_true_eq]
      fin_cases ax <;> dsimp only [mkPair] <;>
        refine ⟨⟨?_, ?_⟩, ?_, ?_, ?_, ?_⟩ <;>
        first
        | (simp only [uscfL1Norm, uscf_sgn_natAbs]; omega)
        | (cases s1 <;> cases s2 <;> simp only [uscfL1Dist, uscfSgn, Bool.false_eq_true, ↓reduceIte] <;> omega)
        | exact mul_self_nonneg z
        | exact uscf_sgn_mul_nonneg _ _ _
    · intro p1 hp1 p2 hp2 heq
      have hS1 := congrArg (fun S : Finset (Int × Int × Int) => ∑ q ∈ S, q.1) heq
      have hS2 := congrArg (fun S : Finset (Int × Int × Int) => ∑ q ∈ S, q.2.1) heq
      have hS3 := congrArg (fun S : Finset (Int × Int × Int) => ∑ q ∈ S, q.2.2) heq
      dsimp only [toEdge] at hS1 hS2 hS3
      rw [Finset.sum_pair (hNe p1), Finset.sum_pair (hNe p2)] at hS1 hS2 hS3
      rcases p1 with ⟨⟨ax1, s11, s12⟩, ⟨z1, a1⟩⟩
      rcases p2 with ⟨⟨ax2, s21, s22⟩, ⟨z2, a2⟩⟩
      simp only [params, Finset.mem_product, Finset.mem_univ, true_and, Finset.mem_sigma,
        uscf_mem_intBand_iff, Finset.mem_range] at hp1 hp2
      rcases hp1 with ⟨hz1, ha1⟩; rcases hp2 with ⟨hz2, ha2⟩
      have hSgnAdd : ∀ (s : Bool) (n : Nat), uscfSgn s (n + 1) + uscfSgn s n = uscfSgn s (2 * n + 1) := by
        intro s n; cases s <;> simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte] <;> omega
      have hSgnAdd' : ∀ (s : Bool) (n : Nat), uscfSgn s n + uscfSgn s (n + 1) = uscfSgn s (2 * n + 1) := by
        intro s n; rw [add_comm]; exact hSgnAdd s n
      have hEvenOdd : ∀ (z : Int) (s : Bool) (n : Nat), z + z ≠ uscfSgn s (2 * n + 1) := by
        intro z s n h
        have hA := congrArg Int.natAbs h
        rw [uscf_sgn_natAbs] at hA; omega
      fin_cases ax1 <;> fin_cases ax2 <;>
        simp only [mkPair, hSgnAdd, hSgnAdd'] at hS1 hS2 hS3
      · have hzEq : z1 = z2 := by omega
        obtain ⟨hs1, haEq⟩ := uscf_sgn_inj_pos s11 s21 (2 * a1 + 1) (2 * a2 + 1) (by omega) hS2
        obtain ⟨hs2, _⟩ := uscf_sgn_inj_pos s12 s22 (2 * (m - z1.natAbs - a1) + 1) (2 * (m - z2.natAbs - a2) + 1) (by omega) hS3
        have haEq' : a1 = a2 := by omega
        subst hzEq; subst hs1; subst hs2; subst haEq'; rfl
      · exact absurd hS1 (hEvenOdd z1 s21 a2)
      · exact absurd hS1 (hEvenOdd z1 s21 a2)
      · exact absurd hS1.symm (hEvenOdd z2 s11 a1)
      · have hzEq : z1 = z2 := by omega
        obtain ⟨hs1, haEq⟩ := uscf_sgn_inj_pos s11 s21 (2 * a1 + 1) (2 * a2 + 1) (by omega) hS1
        obtain ⟨hs2, _⟩ := uscf_sgn_inj_pos s12 s22 (2 * (m - z1.natAbs - a1) + 1) (2 * (m - z2.natAbs - a2) + 1) (by omega) hS3
        have haEq' : a1 = a2 := by omega
        subst hzEq; subst hs1; subst hs2; subst haEq'; rfl
      · exact absurd hS2 (hEvenOdd z1 s22 (m - z2.natAbs - a2))
      · exact absurd hS1.symm (hEvenOdd z2 s11 a1)
      · exact absurd hS2.symm (hEvenOdd z2 s12 (m - z1.natAbs - a1))
      · have hzEq : z1 = z2 := by omega
        obtain ⟨hs1, haEq⟩ := uscf_sgn_inj_pos s11 s21 (2 * a1 + 1) (2 * a2 + 1) (by omega) hS1
        obtain ⟨hs2, _⟩ := uscf_sgn_inj_pos s12 s22 (2 * (m - z1.natAbs - a1) + 1) (2 * (m - z2.natAbs - a2) + 1) (by omega) hS2
        have haEq' : a1 = a2 := by omega
        subst hzEq; subst hs1; subst hs2; subst haEq'; rfl
    · intro e he
      unfold uscfL1Edges at he; rw [Finset.mem_image] at he
      rcases he with ⟨⟨u, v⟩, huv, rfl⟩
      simp only [Finset.mem_filter, Finset.mem_product, uscf_mem_l1Verts_iff, uscfL1Adj,
        Bool.and_eq_true, beq_iff_eq, uscfSameClosedOctant, decide_eq_true_eq] at huv
      rcases huv with ⟨⟨huN, hvN⟩, hDist, hxM, hyM, hzM⟩
      obtain ⟨sx, hux, hvx⟩ := uscf_common_sign2 u.1 v.1 hxM
      obtain ⟨sy, huy, hvy⟩ := uscf_common_sign2 u.2.1 v.2.1 hyM
      obtain ⟨sz, huz, hvz⟩ := uscf_common_sign2 u.2.2 v.2.2 hzM
      set ux := u.1.natAbs; set uy := u.2.1.natAbs; set uz := u.2.2.natAbs
      set vx := v.1.natAbs; set vy := v.2.1.natAbs; set vz := v.2.2.natAbs
      have huSum : ux + uy + uz = m + 1 := huN
      have hvSum : vx + vy + vz = m + 1 := hvN
      have hDistNat : ((ux : Int) - vx).natAbs + ((uy : Int) - vy).natAbs + ((uz : Int) - vz).natAbs = 2 := by
        unfold uscfL1Dist at hDist
        rw [hux, hvx, huy, hvy, huz, hvz, uscf_sgn_sub_natAbs, uscf_sgn_sub_natAbs, uscf_sgn_sub_natAbs] at hDist
        exact hDist
      have hCases := uscf_nat_l1_step2 (huSum.trans hvSum.symm) hDistNat
      have hMemP : ∀ (ax : Fin 3) (s1 s2 : Bool) (z : Int) (a : Nat),
          z.natAbs ≤ m → a < m + 1 - z.natAbs → ((ax, s1, s2), ⟨z, a⟩) ∈ params := fun ax s1 s2 z a hz ha => by
        simp only [params, Finset.mem_product, Finset.mem_univ, true_and, Finset.mem_sigma,
          uscf_mem_intBand_iff, Finset.mem_range]; exact ⟨hz, ha⟩
      rcases u with ⟨u1, u2, u3⟩; rcases v with ⟨v1, v2, v3⟩
      dsimp only [ux, uy, uz, vx, vy, vz] at hux hvx huy hvy huz hvz huSum hvSum hCases
      clear hDist hDistNat hxM hyM hzM huN hvN
      rcases hCases with ⟨h1, h2, h3⟩ | ⟨h1, h2, h3⟩ | ⟨h1, h2, h3⟩ | ⟨h1, h2, h3⟩ | ⟨h1, h2, h3⟩ | ⟨h1, h2, h3⟩
      · refine ⟨((⟨0, by decide⟩, sy, sz), ⟨u1, v2.natAbs⟩), hMemP _ _ _ _ _ (by omega) (by omega), ?_⟩
        have hb : m - u1.natAbs - v2.natAbs = u3.natAbs := by omega
        have hv1Eq : v1 = u1 := by rw [hux, hvx, h1]
        simp only [toEdge, mkPair, hb]; rw [hv1Eq, ← h2, ← h3, ← huy, ← hvy, ← huz, ← hvz]
      · refine ⟨((⟨0, by decide⟩, sy, sz), ⟨u1, u2.natAbs⟩), hMemP _ _ _ _ _ (by omega) (by omega), ?_⟩
        have hb : m - u1.natAbs - u2.natAbs = v3.natAbs := by omega
        have hv1Eq : v1 = u1 := by rw [hux, hvx, h1]
        simp only [toEdge, mkPair, hb]; rw [hv1Eq, ← h2, ← h3, ← huy, ← hvy, ← huz, ← hvz, Finset.pair_comm]
      · refine ⟨((⟨1, by decide⟩, sx, sz), ⟨u2, v1.natAbs⟩), hMemP _ _ _ _ _ (by omega) (by omega), ?_⟩
        have hb : m - u2.natAbs - v1.natAbs = u3.natAbs := by omega
        have hv2Eq : v2 = u2 := by rw [huy, hvy, h1]
        simp only [toEdge, mkPair, hb]; rw [hv2Eq, ← h2, ← h3, ← hux, ← hvx, ← huz, ← hvz]
      · refine ⟨((⟨1, by decide⟩, sx, sz), ⟨u2, u1.natAbs⟩), hMemP _ _ _ _ _ (by omega) (by omega), ?_⟩
        have hb : m - u2.natAbs - u1.natAbs = v3.natAbs := by omega
        have hv2Eq : v2 = u2 := by rw [huy, hvy, h1]
        simp only [toEdge, mkPair, hb]; rw [hv2Eq, ← h2, ← h3, ← hux, ← hvx, ← huz, ← hvz, Finset.pair_comm]
      · refine ⟨((⟨2, by decide⟩, sx, sy), ⟨u3, v1.natAbs⟩), hMemP _ _ _ _ _ (by omega) (by omega), ?_⟩
        have hb : m - u3.natAbs - v1.natAbs = u2.natAbs := by omega
        have hv3Eq : v3 = u3 := by rw [huz, hvz, h1]
        simp only [toEdge, mkPair, hb]; rw [hv3Eq, ← h2, ← h3, ← hux, ← hvx, ← huy, ← hvy]
      · refine ⟨((⟨2, by decide⟩, sx, sy), ⟨u3, u1.natAbs⟩), hMemP _ _ _ _ _ (by omega) (by omega), ?_⟩
        have hb : m - u3.natAbs - u1.natAbs = v2.natAbs := by omega
        have hv3Eq : v3 = u3 := by rw [huz, hvz, h1]
        simp only [toEdge, mkPair, hb]; rw [hv3Eq, ← h2, ← h3, ← hux, ← hvx, ← huy, ← hvy, Finset.pair_comm]
  have hParamsCard : params.card = 12 * (m + 1) ^ 2 := by
    simp only [params, Finset.card_product, Finset.card_univ, Fintype.card_prod, Fintype.card_fin,
      Fintype.card_bool, Finset.card_sigma, Finset.card_range, uscf_sum_intBand_sq]
    ring
  rw [hCard, hParamsCard]

private theorem uscf_l1Faces_card (m : Nat) :
    (uscfL1Faces (m + 1)).card = 8 * (m + 1) ^ 2 := by
  let octTri : Finset ((Nat × Nat) ⊕ (Nat × Nat)) :=
    (uscfTriFinset (m + 1)).map ⟨Sum.inl, Sum.inl_injective⟩ ∪
      (uscfTriFinset m).map ⟨Sum.inr, Sum.inr_injective⟩
  let params : Finset ((Bool × Bool × Bool) × ((Nat × Nat) ⊕ (Nat × Nat))) :=
    (Finset.univ : Finset (Bool × Bool × Bool)) ×ˢ octTri
  let mkTri : ((Bool × Bool × Bool) × ((Nat × Nat) ⊕ (Nat × Nat))) →
      (Int × Int × Int) × (Int × Int × Int) × (Int × Int × Int) :=
    fun ⟨⟨sx, sy, sz⟩, tag⟩ =>
      match tag with
      | Sum.inl (a, b) =>
        let c := m - a - b
        ((uscfSgn sx (a + 1), uscfSgn sy b, uscfSgn sz c),
         (uscfSgn sx a, uscfSgn sy (b + 1), uscfSgn sz c),
         (uscfSgn sx a, uscfSgn sy b, uscfSgn sz (c + 1)))
      | Sum.inr (a, b) =>
        let c := m - 1 - a - b
        ((uscfSgn sx a, uscfSgn sy (b + 1), uscfSgn sz (c + 1)),
         (uscfSgn sx (a + 1), uscfSgn sy b, uscfSgn sz (c + 1)),
         (uscfSgn sx (a + 1), uscfSgn sy (b + 1), uscfSgn sz c))
  let toFace : ((Bool × Bool × Bool) × ((Nat × Nat) ⊕ (Nat × Nat))) → Finset (Int × Int × Int) :=
    fun p => let t := mkTri p; ({t.1, t.2.1, t.2.2} : Finset (Int × Int × Int))
  have hSumTriple : ∀ (p q r : Int × Int × Int) (f : Int × Int × Int → Int),
      p ≠ q → p ≠ r → q ≠ r →
      ∑ x ∈ ({p, q, r} : Finset (Int × Int × Int)), f x = f p + f q + f r := fun p q r f hpq hpr hqr => by
    rw [Finset.sum_insert (by simp [hpq, hpr]), Finset.sum_pair hqr]; omega
  have hTriNe : ∀ p, (mkTri p).1 ≠ (mkTri p).2.1 ∧ (mkTri p).1 ≠ (mkTri p).2.2 ∧ (mkTri p).2.1 ≠ (mkTri p).2.2 := by
    rintro ⟨⟨sx, sy, sz⟩, (⟨a, b⟩ | ⟨a, b⟩)⟩ <;>
      refine ⟨?_, ?_, ?_⟩ <;> intro h <;>
      cases sx <;> cases sy <;> cases sz <;>
      simp only [mkTri, uscfSgn, Bool.false_eq_true, ↓reduceIte, Prod.mk.injEq] at h <;> omega
  have hCard : (uscfL1Faces (m + 1)).card = params.card := by
    symm
    refine Finset.card_bij (fun p _ => toFace p) ?_ ?_ ?_
    · rintro ⟨⟨sx, sy, sz⟩, tag⟩ hp
      simp only [params, octTri, Finset.mem_product, Finset.mem_univ, true_and, Finset.mem_union,
        Finset.mem_map, Function.Embedding.coeFn_mk] at hp
      unfold uscfL1Faces; rw [Finset.mem_image]
      refine ⟨mkTri ((sx, sy, sz), tag), ?_, rfl⟩
      simp only [Finset.mem_filter, Finset.mem_product, uscf_mem_l1Verts_iff, uscfL1Adj,
        Bool.and_eq_true, beq_iff_eq, uscfSameClosedOctant, decide_eq_true_eq]
      rcases hp with ⟨⟨a, b⟩, hab, rfl⟩ | ⟨⟨a, b⟩, hab, rfl⟩
      · simp only [uscfTriFinset, Finset.mem_filter, Finset.mem_product, Finset.mem_range] at hab
        dsimp only [mkTri]
        refine ⟨⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩⟩ <;>
          first
          | (simp only [uscfL1Norm, uscf_sgn_natAbs]; omega)
          | (cases sx <;> cases sy <;> cases sz <;> simp only [uscfL1Dist, uscfSgn, Bool.false_eq_true, ↓reduceIte] <;> omega)
          | exact uscf_sgn_mul_nonneg _ _ _
      · simp only [uscfTriFinset, Finset.mem_filter, Finset.mem_product, Finset.mem_range] at hab
        dsimp only [mkTri]
        refine ⟨⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩⟩ <;>
          first
          | (simp only [uscfL1Norm, uscf_sgn_natAbs]; omega)
          | (cases sx <;> cases sy <;> cases sz <;> simp only [uscfL1Dist, uscfSgn, Bool.false_eq_true, ↓reduceIte] <;> omega)
          | exact uscf_sgn_mul_nonneg _ _ _
    · intro p1 hp1 p2 hp2 heq
      have hS1 := congrArg (fun S : Finset (Int × Int × Int) => ∑ q ∈ S, q.1) heq
      have hS2 := congrArg (fun S : Finset (Int × Int × Int) => ∑ q ∈ S, q.2.1) heq
      have hS3 := congrArg (fun S : Finset (Int × Int × Int) => ∑ q ∈ S, q.2.2) heq
      dsimp only [toFace] at hS1 hS2 hS3
      rw [hSumTriple _ _ _ _ (hTriNe p1).1 (hTriNe p1).2.1 (hTriNe p1).2.2,
          hSumTriple _ _ _ _ (hTriNe p2).1 (hTriNe p2).2.1 (hTriNe p2).2.2] at hS1 hS2 hS3
      rcases p1 with ⟨⟨sx1, sy1, sz1⟩, tag1⟩
      rcases p2 with ⟨⟨sx2, sy2, sz2⟩, tag2⟩
      simp only [params, octTri, Finset.mem_product, Finset.mem_univ, true_and, Finset.mem_union,
        Finset.mem_map, Function.Embedding.coeFn_mk, uscfTriFinset, Finset.mem_filter,
        Finset.mem_range] at hp1 hp2
      have hT1 : ∀ (s : Bool) (n : Nat), uscfSgn s (n + 1) + uscfSgn s n + uscfSgn s n = uscfSgn s (3 * n + 1) := by
        intro s n; cases s <;> simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte] <;> omega
      have hT1b : ∀ (s : Bool) (n : Nat), uscfSgn s n + uscfSgn s (n + 1) + uscfSgn s n = uscfSgn s (3 * n + 1) := by
        intro s n; cases s <;> simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte] <;> omega
      have hT1c : ∀ (s : Bool) (n : Nat), uscfSgn s n + uscfSgn s n + uscfSgn s (n + 1) = uscfSgn s (3 * n + 1) := by
        intro s n; cases s <;> simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte] <;> omega
      have hT2a : ∀ (s : Bool) (n : Nat), uscfSgn s n + uscfSgn s (n + 1) + uscfSgn s (n + 1) = uscfSgn s (3 * n + 2) := by
        intro s n; cases s <;> simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte] <;> omega
      have hT2b : ∀ (s : Bool) (n : Nat), uscfSgn s (n + 1) + uscfSgn s n + uscfSgn s (n + 1) = uscfSgn s (3 * n + 2) := by
        intro s n; cases s <;> simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte] <;> omega
      have hT2c : ∀ (s : Bool) (n : Nat), uscfSgn s (n + 1) + uscfSgn s (n + 1) + uscfSgn s n = uscfSgn s (3 * n + 2) := by
        intro s n; cases s <;> simp only [uscfSgn, Bool.false_eq_true, ↓reduceIte] <;> omega
      have hMod12 : ∀ (s1 s2 : Bool) (n1 n2 : Nat), uscfSgn s1 (3 * n1 + 1) ≠ uscfSgn s2 (3 * n2 + 2) := by
        intro s1 s2 n1 n2 h
        have hA := congrArg Int.natAbs h
        rw [uscf_sgn_natAbs, uscf_sgn_natAbs] at hA; omega
      rcases hp1 with ⟨⟨a1, b1⟩, ⟨⟨_, _⟩, _⟩, rfl⟩ | ⟨⟨a1, b1⟩, ⟨⟨_, _⟩, _⟩, rfl⟩ <;>
        rcases hp2 with ⟨⟨a2, b2⟩, ⟨⟨_, _⟩, _⟩, rfl⟩ | ⟨⟨a2, b2⟩, ⟨⟨_, _⟩, _⟩, rfl⟩ <;>
        simp only [mkTri, hT1, hT1b, hT1c, hT2a, hT2b, hT2c] at hS1 hS2 hS3
      · obtain ⟨hsx, ha⟩ := uscf_sgn_inj_pos sx1 sx2 (3 * a1 + 1) (3 * a2 + 1) (by omega) hS1
        obtain ⟨hsy, hb⟩ := uscf_sgn_inj_pos sy1 sy2 (3 * b1 + 1) (3 * b2 + 1) (by omega) hS2
        obtain ⟨hsz, _⟩ := uscf_sgn_inj_pos sz1 sz2 (3 * (m - a1 - b1) + 1) (3 * (m - a2 - b2) + 1) (by omega) hS3
        have ha' : a1 = a2 := by omega
        have hb' : b1 = b2 := by omega
        subst hsx; subst hsy; subst hsz; subst ha'; subst hb'; rfl
      · exact absurd hS1 (hMod12 sx1 sx2 a1 a2)
      · exact absurd hS1.symm (hMod12 sx2 sx1 a2 a1)
      · obtain ⟨hsx, ha⟩ := uscf_sgn_inj_pos sx1 sx2 (3 * a1 + 2) (3 * a2 + 2) (by omega) hS1
        obtain ⟨hsy, hb⟩ := uscf_sgn_inj_pos sy1 sy2 (3 * b1 + 2) (3 * b2 + 2) (by omega) hS2
        obtain ⟨hsz, _⟩ := uscf_sgn_inj_pos sz1 sz2 (3 * (m - 1 - a1 - b1) + 2) (3 * (m - 1 - a2 - b2) + 2) (by omega) hS3
        have ha' : a1 = a2 := by omega
        have hb' : b1 = b2 := by omega
        subst hsx; subst hsy; subst hsz; subst ha'; subst hb'; rfl
    · intro f hf
      unfold uscfL1Faces at hf; rw [Finset.mem_image] at hf
      rcases hf with ⟨⟨u, v, w⟩, htri, rfl⟩
      simp only [Finset.mem_filter, Finset.mem_product, uscf_mem_l1Verts_iff, uscfL1Adj,
        Bool.and_eq_true, beq_iff_eq, uscfSameClosedOctant, decide_eq_true_eq] at htri
      rcases htri with ⟨⟨huN, hvN, hwN⟩, ⟨hdUV, hxUV, hyUV, hzUV⟩, ⟨hdUW, hxUW, hyUW, hzUW⟩, ⟨hdVW, hxVW, hyVW, hzVW⟩⟩
      obtain ⟨sx, hux, hvx, hwx⟩ := uscf_common_sign3 u.1 v.1 w.1 hxUV hxUW hxVW
      obtain ⟨sy, huy, hvy, hwy⟩ := uscf_common_sign3 u.2.1 v.2.1 w.2.1 hyUV hyUW hyVW
      obtain ⟨sz, huz, hvz, hwz⟩ := uscf_common_sign3 u.2.2 v.2.2 w.2.2 hzUV hzUW hzVW
      set ux := u.1.natAbs; set uy := u.2.1.natAbs; set uz := u.2.2.natAbs
      set vx := v.1.natAbs; set vy := v.2.1.natAbs; set vz := v.2.2.natAbs
      set wx := w.1.natAbs; set wy := w.2.1.natAbs; set wz := w.2.2.natAbs
      have hD : ∀ (p q : Int × Int × Int),
          p.1 = uscfSgn sx p.1.natAbs → q.1 = uscfSgn sx q.1.natAbs →
          p.2.1 = uscfSgn sy p.2.1.natAbs → q.2.1 = uscfSgn sy q.2.1.natAbs →
          p.2.2 = uscfSgn sz p.2.2.natAbs → q.2.2 = uscfSgn sz q.2.2.natAbs →
          uscfL1Dist p q = 2 →
          ((p.1.natAbs : Int) - q.1.natAbs).natAbs + ((p.2.1.natAbs : Int) - q.2.1.natAbs).natAbs +
            ((p.2.2.natAbs : Int) - q.2.2.natAbs).natAbs = 2 := by
        intro p q hp1 hq1 hp2 hq2 hp3 hq3 hd
        unfold uscfL1Dist at hd
        rw [hp1, hq1, hp2, hq2, hp3, hq3, uscf_sgn_sub_natAbs, uscf_sgn_sub_natAbs, uscf_sgn_sub_natAbs] at hd
        exact hd
      have hduv := hD u v hux hvx huy hvy huz hvz hdUV
      have hduw := hD u w hux hwx huy hwy huz hwz hdUW
      have hdvw := hD v w hvx hwx hvy hwy hvz hwz hdVW
      let sgnMap : Nat × Nat × Nat → Int × Int × Int :=
        fun t => (uscfSgn sx t.1, uscfSgn sy t.2.1, uscfSgn sz t.2.2)
      have hImg : ({u, v, w} : Finset (Int × Int × Int)) =
          ({(ux, uy, uz), (vx, vy, vz), (wx, wy, wz)} : Finset (Nat × Nat × Nat)).image sgnMap := by
        simp only [Finset.image_insert, Finset.image_singleton, sgnMap]
        have huEq : (uscfSgn sx ux, uscfSgn sy uy, uscfSgn sz uz) = u := by
          rcases u with ⟨u1, u2, u3⟩; simp only [Prod.mk.injEq]; exact ⟨hux.symm, huy.symm, huz.symm⟩
        have hvEq : (uscfSgn sx vx, uscfSgn sy vy, uscfSgn sz vz) = v := by
          rcases v with ⟨v1, v2, v3⟩; simp only [Prod.mk.injEq]; exact ⟨hvx.symm, hvy.symm, hvz.symm⟩
        have hwEq : (uscfSgn sx wx, uscfSgn sy wy, uscfSgn sz wz) = w := by
          rcases w with ⟨w1, w2, w3⟩; simp only [Prod.mk.injEq]; exact ⟨hwx.symm, hwy.symm, hwz.symm⟩
        rw [huEq, hvEq, hwEq]
      rcases uscf_nat_tri_classify huN hvN hwN hduv hduw hdvw with ⟨a, b, c, habc, hSet⟩ | ⟨a, b, c, habc, hSet⟩
      · refine ⟨((sx, sy, sz), Sum.inl (a, b)), ?_, ?_⟩
        · simp only [params, octTri, Finset.mem_product, Finset.mem_univ, true_and, Finset.mem_union,
            Finset.mem_map, Function.Embedding.coeFn_mk, uscfTriFinset, Finset.mem_filter, Finset.mem_range]
          exact Or.inl ⟨(a, b), ⟨⟨by omega, by omega⟩, by omega⟩, rfl⟩
        · have hc : m - a - b = c := by omega
          rw [hImg, hSet]; simp only [toFace, mkTri, hc, Finset.image_insert, Finset.image_singleton, sgnMap]
      · refine ⟨((sx, sy, sz), Sum.inr (a, b)), ?_, ?_⟩
        · simp only [params, octTri, Finset.mem_product, Finset.mem_univ, true_and, Finset.mem_union,
            Finset.mem_map, Function.Embedding.coeFn_mk, uscfTriFinset, Finset.mem_filter, Finset.mem_range]
          exact Or.inr ⟨(a, b), ⟨⟨by omega, by omega⟩, by omega⟩, rfl⟩
        · have hc : m - 1 - a - b = c := by omega
          rw [hImg, hSet]; simp only [toFace, mkTri, hc, Finset.image_insert, Finset.image_singleton, sgnMap]
  have hOctCard : octTri.card = (m + 1) * (m + 1) := by
    have hDisj : Disjoint ((uscfTriFinset (m + 1)).map ⟨Sum.inl, Sum.inl_injective⟩)
        ((uscfTriFinset m).map ⟨Sum.inr, Sum.inr_injective⟩) := by
      rw [Finset.disjoint_left]; intro x h1 h2
      simp only [Finset.mem_map, Function.Embedding.coeFn_mk] at h1 h2
      rcases h1 with ⟨_, _, rfl⟩; rcases h2 with ⟨_, _, h⟩; cases h
    rw [Finset.card_union_of_disjoint hDisj, Finset.card_map, Finset.card_map, uscf_triFinset_pair_sq]
  have hParamsCard : params.card = 8 * (m + 1) ^ 2 := by
    simp only [params, Finset.card_product, Finset.card_univ, Fintype.card_prod, Fintype.card_bool, hOctCard]
    ring
  rw [hCard, hParamsCard]

private theorem uscf_l1Sphere_euler_all_r (r : Nat) (hr : 1 ≤ r) :
    (uscfL1Verts r).card = 4 * r ^ 2 + 2 ∧
    (uscfL1Edges r).card = 12 * r ^ 2 ∧
    (uscfL1Faces r).card = 8 * r ^ 2 ∧
    ((uscfL1Verts r).card : Int) - (uscfL1Edges r).card + (uscfL1Faces r).card = 2 := by
  cases r with
  | zero => omega
  | succ m =>
    have hV := uscf_l1Verts_card m
    have hE := uscf_l1Edges_card m
    have hF := uscf_l1Faces_card m
    refine ⟨hV, hE, hF, ?_⟩
    rw [hV, hE, hF]; push_cast; ring

/-- **Headline Theorem 2 (Maslov Level-2 2-IPDA, Dual-Graph Degree Law & `ℤ^3` `L^1`-Sphere Triangulation):**
    1. Exact Maslov Level-2 2-IPDA simulation (`uscfRun2IPDA`) using ONLY `push1/pop1/push2/pop2`.
    2. Direct instantiation on the 3-symbol `{3,4,3,4}` spherical shell grammar (`24, 456, 8376`
       and exact `ballShell (r + 1)` for all `r : Nat`) and the 4-symbol `{4,3,4}` horosphere
       octahedral slice grammar (`4 (r + 1)^2 + 2` for all `r : Nat`).
    3. Universal dual-graph degree law `deg_{G_2(S_r)}(w) = m (9 - m)` (`8, 14, 18` for `m = 1, 2, 3`)
       certified across ALL 24 vertices, ALL 96 edges, and ALL 96 triangles of `Γ_24`, together with
       `(ℤ/2)^24` pair distinctness ensuring zero duplicate 2-face neighbors.
    4. Exact `ℤ^3` `L^1`-sphere `S_r` octant triangulation counts derived directly from the actual
       vertex, undirected-edge, and 3-cycle face `Finset`s (`uscfL1Verts r`, `uscfL1Edges r`,
       `uscfL1Faces r`): `V = 4 r^2 + 2`, `E = 12 r^2`, `F = 8 r^2`, and `V - E + F = 2` for ALL
       `r ≥ 1`, plus concrete list certification for `r = 1, 2, 3` (`(6,12,8)`, `(18,48,32)`, `(38,108,72)`). -/
theorem thm_uscf_maslov_2ipda_and_dual_graph_law :
    (∀ (r : Nat),
      (uscfRun2IPDA uscfSteinbergMorph r (List.replicate 24 .A)).length = ballShell (r + 1)) ∧
    ((uscfRun2IPDA uscfSteinbergMorph 0 (List.replicate 24 .A)).length = 24 ∧
     (uscfRun2IPDA uscfSteinbergMorph 1 (List.replicate 24 .A)).length = 456 ∧
     (uscfRun2IPDA uscfSteinbergMorph 2 (List.replicate 24 .A)).length = 8376) ∧
    (∀ (r : Nat),
      (uscfRun2IPDA uscfHoro4Morph r [.P, .P, .Q, .Q, .Q, .Q]).length = 4 * (r + 1) ^ 2 + 2) ∧
    (∀ a : Fin 24, uscfDualPairsOfClique [a] = 8) ∧
    (∀ e ∈ uscfEdges, uscfDualPairsOfClique [e.1, e.2] = 14) ∧
    (∀ t ∈ uscfTris, uscfDualPairsOfClique [t.1, t.2.1, t.2.2] = 18) ∧
    (∀ (C : List (Fin 24)) (a1 b1 a2 b2 : Fin 24),
      a1 ∈ C → b1 ∉ C → a2 ∈ C → b2 ∉ C →
      (∀ x : Fin 24, uscfPairParity a1 b1 x = uscfPairParity a2 b2 x) → a1 = a2 ∧ b1 = b2) ∧
    (((uscfL1VertsList 1).length = 6 ∧ (uscfL1EdgesList 1).length = 12 ∧ (uscfL1FacesList 1).length = 8) ∧
     ((uscfL1VertsList 2).length = 18 ∧ (uscfL1EdgesList 2).length = 48 ∧ (uscfL1FacesList 2).length = 32) ∧
     ((uscfL1VertsList 3).length = 38 ∧ (uscfL1EdgesList 3).length = 108 ∧ (uscfL1FacesList 3).length = 72)) ∧
    (∀ r : Nat, 1 ≤ r →
      (uscfL1Verts r).card = 4 * r ^ 2 + 2 ∧
      (uscfL1Edges r).card = 12 * r ^ 2 ∧
      (uscfL1Faces r).card = 8 * r ^ 2 ∧
      ((uscfL1Verts r).card : Int) - (uscfL1Edges r).card + (uscfL1Faces r).card = 2) := by
  refine ⟨?_, ?_, ?_, uscf_dual_graph_degree_cert.1, ?_, ?_, uscf_dual_pair_distinct_ab,
    uscf_l1Sphere_concrete_123, uscf_l1Sphere_euler_all_r⟩
  · intro r; rw [uscf_run2IPDA_eq_iterD0L]; exact (uscf_steinberg_all_r r).2.2.2
  · refine ⟨?_, ?_, ?_⟩
    · rw [uscf_run2IPDA_eq_iterD0L, (uscf_steinberg_all_r 0).2.2.2]; decide
    · rw [uscf_run2IPDA_eq_iterD0L, (uscf_steinberg_all_r 1).2.2.2]; decide
    · rw [uscf_run2IPDA_eq_iterD0L, (uscf_steinberg_all_r 2).2.2.2]; decide
  · intro r; rw [uscf_run2IPDA_eq_iterD0L]; exact (uscf_horo4_all_r r).2.2.2.2
  · intro e he; exact beq_iff_eq.mp (List.all_eq_true.mp uscf_dual_graph_degree_cert.2.1 e he)
  · intro t ht; exact beq_iff_eq.mp (List.all_eq_true.mp uscf_dual_graph_degree_cert.2.2 t ht)

end Maslov2IPDAAndDualGraph

/-! ============================================================================================
    SECTION 3: Truly Catalyst-Free Full-`W(F_4)` Self-Assembly & Sharp `|Σ| = 3` / `|Σ| = 2`
    ============================================================================================ -/

section CatalystFreeWF4

/-- 5-symbol port alphabet `{empty, pulse, ancA, ancB, rotR}`. -/
inductive UscfSym5 where
  | empty | pulse | ancA | ancB | rotR
  deriving DecidableEq, Repr

/-- Catalyst predicate on `UscfSym5`. -/
def uscfIsCat5 : UscfSym5 → Bool
  | .ancA | .ancB | .rotR => true
  | .empty | .pulse => false

/-- `W(F_4)` action on a `UscfSym5` cell configuration: `(g · cell)(i) = cell(g⁻¹ i)`. -/
def uscfActSym5 (g : WF4Elem) (cell : Fin 24 → UscfSym5) : Fin 24 → UscfSym5 :=
  fun i => cell (wf4PermInv g i)

/-- Per-species slot count in a `UscfSym5` cell. -/
def uscfCountSym5 (s : UscfSym5) (cell : Fin 24 → UscfSym5) : Nat :=
  uscfCountPred24 (fun i => cell i == s)

/-- Background antipodal-line swap on `UscfSym5`, leaving catalyst lines untouched. -/
def uscfBgStep5 (cell : Fin 24 → UscfSym5) : Fin 24 → UscfSym5 :=
  fun s => if uscfIsCat5 (cell s) || uscfIsCat5 (cell (oppSlot s)) then cell s else cell (oppSlot s)

/-- Pure-binary `W(F_4)` action and occupancy count for the sharp `|Σ| ≥ 3` lower bound. -/
def uscfActBin2 (g : WF4Elem) (cell : Fin 24 → Bool) : Fin 24 → Bool :=
  fun i => cell (wf4PermInv g i)

def uscfCountOccBin (cell : Fin 24 → Bool) : Nat :=
  uscfCountPred24 cell

def uscfSingleBin (a : Fin 24) : Fin 24 → Bool :=
  fun i => i == a

/-- Universal one-hop exchange stream, local lift, and global Coxeter PCA on `{3,4,3,4}`. -/
def uscfCoxeterStep (w : Mat5) (s : Fin 24) : Mat5 :=
  mat5Mul w (faceReflection s)

def uscfStreamExch {W α : Type} (step : W → Fin 24 → W) (cfg : W → Fin 24 → α) : W → Fin 24 → α :=
  fun w s => cfg (step w s) s

def uscfLiftLocal {W α : Type} (L : (Fin 24 → α) → (Fin 24 → α)) (cfg : W → Fin 24 → α) : W → Fin 24 → α :=
  fun w => L (cfg w)

def uscfGlobalPCA {W α : Type} (step : W → Fin 24 → W) (L : (Fin 24 → α) → (Fin 24 → α)) :
    (W → Fin 24 → α) → (W → Fin 24 → α) :=
  fun cfg => uscfStreamExch step (uscfLiftLocal L cfg)

def uscfGlobalPCAInv {W α : Type} (step : W → Fin 24 → W) (LInv : (Fin 24 → α) → (Fin 24 → α)) :
    (W → Fin 24 → α) → (W → Fin 24 → α) :=
  fun cfg => uscfLiftLocal LInv (uscfStreamExch step cfg)

/-- Complete `1,152`-element enumeration of `WF4Elem = Fin 24 × Fin 8 × Fin 6`. -/
def uscfAllWF4List : List WF4Elem :=
  (List.finRange 24).flatMap fun p =>
    (List.finRange 8).flatMap fun e =>
      (List.finRange 6).map fun c => (p, e, c)

/-- Central inversion `-I_4 ∈ W(F_4)^+` mapping every slot `i` to `oppSlot i`. -/
def uscfWf4NegId : WF4Elem := (⟨0, by decide⟩, ⟨7, by decide⟩, ⟨0, by decide⟩)

/-- Canonical handed `k = 4` anchor quad `(0, 1, 12, 11)` and auxiliary slots. -/
def uscfCanonC4 : Fin 24 := ⟨12, by decide⟩
def uscfCanonD4 : Fin 24 := ⟨11, by decide⟩
def uscfSlotEPos : Fin 24 := ⟨4, by decide⟩
def uscfCanonE5 : Fin 24 := ⟨17, by decide⟩
def uscfCanonOppE5 : Fin 24 := ⟨18, by decide⟩

/-- Handed `k = 4` anchor quad predicate (`1,152`-element regular full-`W(F_4)` orbit). -/
def uscfIsHandedQuad (a b c d : Fin 24) : Bool :=
  isOrthPair a b &&
    (dot4 (d4RootOf c) (d4RootOf a) == 1) &&
    (dot4 (d4RootOf c) (d4RootOf b) == -1) &&
    (dot4 (d4RootOf d) (d4RootOf a) == -1) &&
    (dot4 (d4RootOf d) (d4RootOf b) == -1) &&
    (dot4 (d4RootOf c) (d4RootOf d) == 0)

def uscfMapRPlus01To12 (c : Fin 24) : WF4Elem :=
  match c.val with
  | 12 => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 13 => (⟨0, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩)
  | 16 => (⟨1, by decide⟩, ⟨1, by decide⟩, ⟨3, by decide⟩)
  | 17 => (⟨1, by decide⟩, ⟨0, by decide⟩, ⟨3, by decide⟩)
  | _  => wf4Id

/-- Explicit `W(F_4)` element mapping ANY handed quad `(a, b, c, d)` to canonical `(0, 1, 12, 11)`. -/
def uscfMapHandedQuadToCanon (a b c d : Fin 24) : WF4Elem :=
  let g1 := mapOrthPairToCanon a b
  let g2 := wf4Mul (uscfMapRPlus01To12 (wf4Perm g1 c)) g1
  if wf4Perm g2 d = uscfCanonD4 then g2 else wf4Mul wf4Parity g2

/-- Canonical `P(0, 1)`, `u`-deposition, and `d`-deposition 4-slot families. -/
def uscfPCanon : Fin 4 → Fin 24
  | ⟨0, _⟩ => ⟨20, by decide⟩
  | ⟨1, _⟩ => ⟨21, by decide⟩
  | ⟨2, _⟩ => ⟨22, by decide⟩
  | ⟨3, _⟩ => ⟨23, by decide⟩

def uscfUCanon : Fin 4 → Fin 24
  | ⟨0, _⟩ => ⟨2, by decide⟩
  | ⟨1, _⟩ => ⟨3, by decide⟩
  | ⟨2, _⟩ => ⟨6, by decide⟩
  | ⟨3, _⟩ => ⟨7, by decide⟩

def uscfDCanon : Fin 4 → Fin 24
  | ⟨0, _⟩ => ⟨10, by decide⟩
  | ⟨1, _⟩ => ⟨13, by decide⟩
  | ⟨2, _⟩ => ⟨14, by decide⟩
  | ⟨3, _⟩ => ⟨15, by decide⟩

/-- Canonical `Equiv`s for `rotQ`, `rotQ^2`, and `rotQ ∘ rotP` on the fixed canonical frame `(0, 1)`. -/
def uscfCanonRotQEquiv : Fin 24 ≃ Fin 24 where
  toFun := rotQ canonA canonB
  invFun := rotQInv canonA canonB
  left_inv := rotQ_pow4 canonA canonB
  right_inv := rotQ_pow4 canonA canonB

def uscfCanonRotQ2Equiv : Fin 24 ≃ Fin 24 where
  toFun := fun x => rotQ canonA canonB (rotQ canonA canonB x)
  invFun := fun x => rotQ canonA canonB (rotQ canonA canonB x)
  left_inv := rotQ_pow4 canonA canonB
  right_inv := rotQ_pow4 canonA canonB

def uscfCanonRotPEquiv : Fin 24 ≃ Fin 24 where
  toFun := rotP canonA canonB
  invFun := rotPInv canonA canonB
  left_inv := rotP_pow4 canonA canonB
  right_inv := rotP_pow4 canonA canonB

def uscfCanonRotQPEquiv : Fin 24 ≃ Fin 24 :=
  uscfCanonRotPEquiv.trans uscfCanonRotQEquiv

/-- Extract the unique handed `k = 4` anchor quad `(a, b, c, d)` from a `UscfSym5` cell. -/
def uscfExtractHandedQuad5 (cell : Fin 24 → UscfSym5) : Option (Fin 24 × Fin 24 × Fin 24 × Fin 24) :=
  if uscfCountSym5 .ancA cell == 1 && uscfCountSym5 .ancB cell == 3 then
    match uscfUniquePred24 (fun i => cell i == .ancA) with
    | some a =>
      match uscfUniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0)),
            uscfUniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1)),
            uscfUniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1)) with
      | some b, some c, some d =>
        if uscfIsHandedQuad a b c d then some (a, b, c, d) else none
      | _, _, _ => none
    | none => none
  else none

/-- Asymmetric Gram triangle predicate `(a, b, c)` for outer-facing 3-body mirror nucleation `M+ ↔ M-`. -/
def uscfIsAsymTri (a b c : Fin 24) : Bool :=
  (dot4 (d4RootOf a) (d4RootOf b) == 0) &&
  (dot4 (d4RootOf a) (d4RootOf c) == 1) &&
  (dot4 (d4RootOf b) (d4RootOf c) == -1)

/-- Sum of `dot4(x, y)` over all `pulse` slots `y ≠ x` in a `UscfSym5` cell. -/
def uscfPulseDotSum (cell : Fin 24 → UscfSym5) (x : Fin 24) : Int :=
  ((List.finRange 24).filter fun y => y != x && (cell y == .pulse)).foldl
    (fun acc y => acc + dot4 (d4RootOf x) (d4RootOf y)) 0

/-- Extract unique asymmetric Gram triangle `(a, b, c)` from an `M+` cell (`nP = 3, nCat = 0`). -/
def uscfExtractMPlus (cell : Fin 24 → UscfSym5) : Option (Fin 24 × Fin 24 × Fin 24) :=
  if uscfCountSym5 .pulse cell == 3 && uscfCountSym5 .ancA cell == 0 &&
     uscfCountSym5 .ancB cell == 0 && uscfCountSym5 .rotR cell == 0 then
    match uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 1)),
          uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == -1)),
          uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 0)) with
    | some a, some b, some c => if uscfIsAsymTri a b c then some (a, b, c) else none
    | _, _, _ => none
  else none

/-- Extract unique outer-facing mirror exhaust `(ra, u, v)` from an `M-` cell (`nR = 1, nP = 2, nA = nB = 0`). -/
def uscfExtractMMinus (cell : Fin 24 → UscfSym5) : Option (Fin 24 × Fin 24 × Fin 24) :=
  if uscfCountSym5 .rotR cell == 1 && uscfCountSym5 .pulse cell == 2 &&
     uscfCountSym5 .ancA cell == 0 && uscfCountSym5 .ancB cell == 0 then
    match uscfUniquePred24 (fun x => cell x == .rotR) with
    | some ra =>
      match uscfUniquePred24 (fun x => cell x == .pulse && (dot4 (d4RootOf ra) (d4RootOf x) == 0)),
            uscfUniquePred24 (fun x => cell x == .pulse && (dot4 (d4RootOf ra) (d4RootOf x) == 1)) with
      | some u, some v => if uscfIsAsymTri ra u v then some (ra, u, v) else none
      | _, _ => none
    | none => none
  else none

/-- Extract unique 5-body handed-anchor nucleation tuple `(a, b, c, d, e)` from an `N+` cell (`nP = 5, nCat = 0`). -/
def uscfExtractNPlus (cell : Fin 24 → UscfSym5) : Option (Fin 24 × Fin 24 × Fin 24 × Fin 24 × Fin 24) :=
  if uscfCountSym5 .pulse cell == 5 && uscfCountSym5 .ancA cell == 0 &&
     uscfCountSym5 .ancB cell == 0 && uscfCountSym5 .rotR cell == 0 then
    match uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == -3)),
          uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == -1)),
          uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 2)) with
    | some b, some d, some e =>
      match uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 1) && (dot4 (d4RootOf x) (d4RootOf b) == 0)),
            uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 1) && (dot4 (d4RootOf x) (d4RootOf b) == -1)) with
      | some a, some c =>
        if uscfIsHandedQuad a b c d &&
           (dot4 (d4RootOf e) (d4RootOf a) == 1) &&
           (dot4 (d4RootOf e) (d4RootOf b) == -1) &&
           (dot4 (d4RootOf e) (d4RootOf c) == 1) &&
           (dot4 (d4RootOf e) (d4RootOf d) == 1) then
          some (a, b, c, d, e)
        else none
      | _, _ => none
    | _, _, _ => none
  else none

/-- Canonical `N+` 5-pulse cell `{0, 1, 12, 11, 17}`. -/
def uscfCanonNPlusCell : Fin 24 → UscfSym5 :=
  fun i => if i = canonA ∨ i = canonB ∨ i = uscfCanonC4 ∨ i = uscfCanonD4 ∨ i = uscfCanonE5 then .pulse else .empty

/-- Canonical `N-` nucleated handed-anchor + exhaust cell `{A@0, B@{1,12,11}, P@18}`. -/
def uscfCanonNMinusCell : Fin 24 → UscfSym5 :=
  fun i =>
    if i = canonA then .ancA
    else if i = canonB ∨ i = uscfCanonC4 ∨ i = uscfCanonD4 then .ancB
    else if i = uscfCanonOppE5 then .pulse
    else .empty

/-- Canonical anchored step (`N- → N+`, `D+ ↔ D-`, active horosphere gates `G`, anchored idle)
    evaluated in the fixed canonical frame `(0, 1, 12, 11)`. -/
def uscfCanonAnchoredStep (inv : Bool) (c0 : Fin 24 → UscfSym5) : Fin 24 → UscfSym5 :=
  let nR := uscfCountSym5 .rotR c0
  let nP := uscfCountSym5 .pulse c0
  if nR == 0 && nP == 1 && (c0 uscfCanonOppE5 == .pulse) then
    uscfCanonNPlusCell
  else if uscfAllPred24 (fun i => !(c0 i == .rotR) || isInP canonA canonB i) then
    if nP == 2 && ((List.finRange 4).any fun k => c0 (uscfPCanon k) == .pulse && c0 (uscfUCanon k) == .pulse) then
      match (List.finRange 4).find? (fun k => c0 (uscfPCanon k) == .pulse && c0 (uscfUCanon k) == .pulse) with
      | some k =>
        fun i =>
          if i = uscfPCanon k then .rotR
          else if i = uscfUCanon k then .empty
          else if i = uscfDCanon k then .pulse
          else c0 i
      | none => c0
    else if nP == 1 && ((List.finRange 4).any fun k => c0 (uscfPCanon k) == .rotR && c0 (uscfDCanon k) == .pulse) then
      match (List.finRange 4).find? (fun k => c0 (uscfPCanon k) == .rotR && c0 (uscfDCanon k) == .pulse) with
      | some k =>
        fun i =>
          if i = uscfPCanon k then .pulse
          else if i = uscfDCanon k then .empty
          else if i = uscfUCanon k then .pulse
          else c0 i
      | none => c0
    else if uscfAllPred24 (fun i => !(c0 i == .pulse) || isInQ canonA canonB i) then
      if nR == 0 then
        fun i => c0 (uscfCanonRotQ2Equiv.symm i)
      else if nR == 4 then
        if inv then fun i => c0 (uscfCanonRotQEquiv i)
        else fun i => c0 (uscfCanonRotQEquiv.symm i)
      else if nR == 1 && nP == 1 then
        match uscfUniquePred24 (fun i => isInP canonA canonB i && (c0 i == .rotR)),
              uscfUniquePred24 (fun i => isInQ canonA canonB i && (c0 i == .pulse)) with
        | some pBar, some qIn =>
          if isPerpQ canonA canonB pBar qIn then
            if inv then fun i => c0 (uscfCanonRotQPEquiv i)
            else fun i => c0 (uscfCanonRotQPEquiv.symm i)
          else
            fun i => c0 (uscfCanonRotQ2Equiv.symm i)
        | _, _ => c0
      else c0
    else c0
  else c0

/-- Truly catalyst-free full-`1,152`-element `W(F_4)`-equivariant homogeneous reversible local rule
    (`inv = false` forward, `inv = true` exact inverse). -/
def uscfLocalCF5Core (inv : Bool) (cell : Fin 24 → UscfSym5) : Fin 24 → UscfSym5 :=
  match uscfExtractMPlus cell with
  | some (a, b, c) =>
    fun i => if i = oppSlot a then .rotR else if i = oppSlot b ∨ i = oppSlot c then .pulse else .empty
  | none =>
    match uscfExtractMMinus cell with
    | some (ra, u, v) =>
      fun i => if i = oppSlot ra ∨ i = oppSlot u ∨ i = oppSlot v then .pulse else .empty
    | none =>
      match uscfExtractNPlus cell with
      | some (a, b, c, d, _) =>
        uscfActSym5 (wf4Inv (uscfMapHandedQuadToCanon a b c d)) uscfCanonNMinusCell
      | none =>
        match uscfExtractHandedQuad5 cell with
        | some (a, b, c, d) =>
          let u := uscfMapHandedQuadToCanon a b c d
          uscfActSym5 (wf4Inv u) (uscfCanonAnchoredStep inv (uscfActSym5 u cell))
        | none =>
          if (uscfExtractMMinus (uscfBgStep5 cell)).isSome then cell else uscfBgStep5 cell

/-- Forward catalyst-free full-`W(F_4)` local rule. -/
def uscfLocalCatalystFree5 : (Fin 24 → UscfSym5) → (Fin 24 → UscfSym5) := uscfLocalCF5Core false

/-- Exact closed-form inverse of `uscfLocalCatalystFree5`. -/
def uscfLocalCatalystFree5Inv : (Fin 24 → UscfSym5) → (Fin 24 → UscfSym5) := uscfLocalCF5Core true

/-! ### Helper Lemmas for `uscfLocalCatalystFree5` Equivariance & Bijectivity -/

private theorem uscf_actSym5_mul (g1 g2 : WF4Elem) (cell : Fin 24 → UscfSym5) :
    uscfActSym5 (wf4Mul g1 g2) cell = uscfActSym5 g1 (uscfActSym5 g2 cell) := by
  funext i; unfold uscfActSym5; rw [wf4PermInv_mul]

private theorem uscf_actSym5_id (cell : Fin 24 → UscfSym5) : uscfActSym5 wf4Id cell = cell := by
  funext i; unfold uscfActSym5
  rw [← wf4Perm_wf4Inv, show wf4Inv wf4Id = wf4Id by decide, wf4Perm_id]

private theorem uscf_countSym5_act (g : WF4Elem) (s : UscfSym5) (cell : Fin 24 → UscfSym5) :
    uscfCountSym5 s (uscfActSym5 g cell) = uscfCountSym5 s cell :=
  uscf_countPred24_comp_equiv (uscfWf4Equiv g).symm (fun i => cell i == s)

private theorem uscf_dot4_wf4 (g : WF4Elem) (x y : Fin 24) :
    dot4 (d4RootOf (wf4Perm g x)) (d4RootOf (wf4Perm g y)) = dot4 (d4RootOf x) (d4RootOf y) :=
  (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.1 x y

private theorem uscf_canon_handedQuad_trivial_stab (g : WF4Elem)
    (ha : wf4Perm g canonA = canonA) (hb : wf4Perm g canonB = canonB)
    (hc : wf4Perm g uscfCanonC4 = uscfCanonC4) (hd : wf4Perm g uscfCanonD4 = uscfCanonD4) :
    g = wf4Id := by
  have hStabC : ∀ x ∈ stab01Elems, wf4Perm x uscfCanonC4 = uscfCanonC4 → x = wf4Id := by
    intro x hx hcx
    simp only [stab01Elems, List.mem_cons, List.not_mem_nil, or_false] at hx
    rcases hx with rfl | rfl | rfl | rfl
    · rfl
    · exact absurd hcx (by decide)
    · exact absurd hcx (by decide)
    · exact absurd hcx (by decide)
  have hPar : wf4Det wf4Parity = -1 ∧ wf4Perm wf4Parity canonA = canonA ∧
      wf4Perm wf4Parity canonB = canonB ∧ wf4Perm wf4Parity uscfCanonC4 = uscfCanonC4 ∧
      wf4Perm wf4Parity uscfCanonD4 = ⟨10, by decide⟩ := by decide
  rcases wf4Det_pm_one g with h1 | hm1
  · exact hStabC g ((stab01_c4_characterization g).mp ⟨h1, ha, hb⟩) hc
  · set g' := wf4Mul wf4Parity g
    have hDet' : wf4Det g' = 1 := by rw [thm_wf4_semidirect_order_1152.2.1, hPar.1, hm1]; decide
    have ha' : wf4Perm g' canonA = canonA := by rw [wf4Perm_mul, ha, hPar.2.1]
    have hb' : wf4Perm g' canonB = canonB := by rw [wf4Perm_mul, hb, hPar.2.2.1]
    have hc' : wf4Perm g' uscfCanonC4 = uscfCanonC4 := by rw [wf4Perm_mul, hc, hPar.2.2.2.1]
    have hEqId : g' = wf4Id := hStabC g' ((stab01_c4_characterization g').mp ⟨hDet', ha', hb'⟩) hc'
    have hD := congrArg (fun x => wf4Perm x uscfCanonD4) hEqId
    rw [wf4Perm_mul, hd, hPar.2.2.2.2, wf4Perm_id] at hD
    exact absurd hD (by decide)

private theorem uscf_mapHandedQuadToCanon_spec (a b c d : Fin 24) (h : uscfIsHandedQuad a b c d = true) :
    wf4Perm (uscfMapHandedQuadToCanon a b c d) a = canonA ∧
    wf4Perm (uscfMapHandedQuadToCanon a b c d) b = canonB ∧
    wf4Perm (uscfMapHandedQuadToCanon a b c d) c = uscfCanonC4 ∧
    wf4Perm (uscfMapHandedQuadToCanon a b c d) d = uscfCanonD4 := by
  have hM2 : ∀ c0 : Fin 24,
      dot4 (d4RootOf c0) (d4RootOf canonA) = 1 → dot4 (d4RootOf c0) (d4RootOf canonB) = -1 →
      wf4Perm (uscfMapRPlus01To12 c0) canonA = canonA ∧
      wf4Perm (uscfMapRPlus01To12 c0) canonB = canonB ∧
      wf4Perm (uscfMapRPlus01To12 c0) c0 = uscfCanonC4 := by decide
  have hDOpts : ∀ d0 : Fin 24,
      dot4 (d4RootOf d0) (d4RootOf canonA) = -1 → dot4 (d4RootOf d0) (d4RootOf canonB) = -1 →
      dot4 (d4RootOf uscfCanonC4) (d4RootOf d0) = 0 →
      d0 = uscfCanonD4 ∨ d0 = ⟨10, by decide⟩ := by decide
  have hPar : wf4Perm wf4Parity canonA = canonA ∧ wf4Perm wf4Parity canonB = canonB ∧
      wf4Perm wf4Parity uscfCanonC4 = uscfCanonC4 ∧ wf4Perm wf4Parity ⟨10, by decide⟩ = uscfCanonD4 := by decide
  simp only [uscfIsHandedQuad, Bool.and_eq_true, beq_iff_eq] at h
  rcases h with ⟨⟨⟨⟨⟨hab, hca⟩, hcb⟩, hda⟩, hdb⟩, hcd⟩
  set g1 := mapOrthPairToCanon a b
  obtain ⟨_, h1a, h1b⟩ := mapOrthPairToCanon_spec a b hab
  have hc1a : dot4 (d4RootOf (wf4Perm g1 c)) (d4RootOf canonA) = 1 := by rw [← h1a, uscf_dot4_wf4]; exact hca
  have hc1b : dot4 (d4RootOf (wf4Perm g1 c)) (d4RootOf canonB) = -1 := by rw [← h1b, uscf_dot4_wf4]; exact hcb
  obtain ⟨h2a, h2b, h2c⟩ := hM2 (wf4Perm g1 c) hc1a hc1b
  set g2 := wf4Mul (uscfMapRPlus01To12 (wf4Perm g1 c)) g1
  have hg2a : wf4Perm g2 a = canonA := by rw [wf4Perm_mul, h1a, h2a]
  have hg2b : wf4Perm g2 b = canonB := by rw [wf4Perm_mul, h1b, h2b]
  have hg2c : wf4Perm g2 c = uscfCanonC4 := by rw [wf4Perm_mul, h2c]
  have hd2a : dot4 (d4RootOf (wf4Perm g2 d)) (d4RootOf canonA) = -1 := by rw [← hg2a, uscf_dot4_wf4]; exact hda
  have hd2b : dot4 (d4RootOf (wf4Perm g2 d)) (d4RootOf canonB) = -1 := by rw [← hg2b, uscf_dot4_wf4]; exact hdb
  have hd2c : dot4 (d4RootOf uscfCanonC4) (d4RootOf (wf4Perm g2 d)) = 0 := by rw [← hg2c, uscf_dot4_wf4]; exact hcd
  unfold uscfMapHandedQuadToCanon; dsimp only
  change wf4Perm (if wf4Perm g2 d = uscfCanonD4 then g2 else wf4Mul wf4Parity g2) a = canonA ∧ _
  split_ifs with hdEq
  · exact ⟨hg2a, hg2b, hg2c, hdEq⟩
  · have hd10 : wf4Perm g2 d = ⟨10, by decide⟩ := (hDOpts _ hd2a hd2b hd2c).resolve_left hdEq
    exact ⟨by rw [wf4Perm_mul, hg2a, hPar.1],
           by rw [wf4Perm_mul, hg2b, hPar.2.1],
           by rw [wf4Perm_mul, hg2c, hPar.2.2.1],
           by rw [wf4Perm_mul, hd10, hPar.2.2.2]⟩

private theorem uscf_mapHandedQuadToCanon_wf4 (g : WF4Elem) (a b c d : Fin 24)
    (h : uscfIsHandedQuad a b c d = true) :
    uscfMapHandedQuadToCanon (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) =
      wf4Mul (uscfMapHandedQuadToCanon a b c d) (wf4Inv g) := by
  have h' : uscfIsHandedQuad (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) = true := by
    unfold uscfIsHandedQuad isOrthPair; simp only [uscf_dot4_wf4]; exact h
  set u := uscfMapHandedQuadToCanon a b c d
  set u' := uscfMapHandedQuadToCanon (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d)
  obtain ⟨hua, hub, huc, hud⟩ := uscf_mapHandedQuadToCanon_spec a b c d h
  obtain ⟨hu'a, hu'b, hu'c, hu'd⟩ := uscf_mapHandedQuadToCanon_spec _ _ _ _ h'
  have hua' : wf4Perm u a = canonA := hua
  have hub' : wf4Perm u b = canonB := hub
  have huc' : wf4Perm u c = uscfCanonC4 := huc
  have hud' : wf4Perm u d = uscfCanonD4 := hud
  have hFix : wf4Mul u' (wf4Mul g (wf4Inv u)) = wf4Id := by
    apply uscf_canon_handedQuad_trivial_stab
    · rw [wf4Perm_mul, wf4Perm_mul, wf4Perm_wf4Inv, ← hua', ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 a).1, hu'a]; exact hua'.symm
    · rw [wf4Perm_mul, wf4Perm_mul, wf4Perm_wf4Inv, ← hub', ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 b).1, hu'b]; exact hub'.symm
    · rw [wf4Perm_mul, wf4Perm_mul, wf4Perm_wf4Inv, ← huc', ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 c).1, hu'c]; exact huc'.symm
    · rw [wf4Perm_mul, wf4Perm_mul, wf4Perm_wf4Inv, ← hud', ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 d).1, hu'd]; exact hud'.symm
  calc u' = wf4Mul (wf4Mul u' (wf4Mul g (wf4Inv u))) (wf4Mul u (wf4Inv g)) := by
            rw [wf4Mul_assoc, wf4Mul_assoc, ← wf4Mul_assoc (wf4Inv u) u, wf4Mul_inv_left,
                wf4Mul_id_left, wf4Mul_inv_right, wf4Mul_id_right]
    _ = wf4Mul u (wf4Inv g) := by rw [hFix, wf4Mul_id_left]

private theorem uscf_pulseDotSum_equivariant (g : WF4Elem) (cell : Fin 24 → UscfSym5) (x : Fin 24) :
    uscfPulseDotSum (uscfActSym5 g cell) (wf4Perm g x) = uscfPulseDotSum cell x := by
  have hFoldSum : ∀ (f : Fin 24 → Int) (p : Fin 24 → Bool),
      ((List.finRange 24).filter p).foldl (fun acc y => acc + f y) 0 =
        ∑ y : Fin 24, if p y = true then f y else 0 := by
    intro f p
    have hL : ∀ (l : List (Fin 24)) (init : Int),
        (l.filter p).foldl (fun acc y => acc + f y) init =
          init + (l.map fun y => if p y = true then f y else 0).sum := by
      intro l; induction l with
      | nil => intro init; simp
      | cons a as ih =>
        intro init; simp only [List.filter, List.map_cons, List.sum_cons]
        cases hp : p a
        · simp [ih]
        · simp only [List.foldl_cons, ih (init + f a), ↓reduceIte]; omega
    rw [hL, zero_add, Fin.sum_univ_def]
  unfold uscfPulseDotSum
  rw [hFoldSum, hFoldSum]
  refine Fintype.sum_equiv (uscfWf4Equiv g).symm _ _ fun y => ?_
  have hNe : (y != wf4Perm g x) = ((uscfWf4Equiv g).symm y != x) := by
    change (y != (uscfWf4Equiv g) x) = ((uscfWf4Equiv g).symm y != x)
    by_cases h : y = (uscfWf4Equiv g) x
    · subst h; simp
    · have h2 : (uscfWf4Equiv g).symm y ≠ x := fun hc => h (by rw [← hc, (uscfWf4Equiv g).apply_symm_apply])
      simp [bne, h, h2]
  have hDot : dot4 (d4RootOf (wf4Perm g x)) (d4RootOf y) =
      dot4 (d4RootOf x) (d4RootOf ((uscfWf4Equiv g).symm y)) := by
    have h := uscf_dot4_wf4 g x ((uscfWf4Equiv g).symm y)
    have hR : wf4Perm g ((uscfWf4Equiv g).symm y) = y := ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 y).2
    rw [hR] at h; exact h
  simp only [uscfActSym5, hNe, hDot]; rfl

private theorem uscf_isAsymTri_wf4 (g : WF4Elem) (a b c : Fin 24) :
    uscfIsAsymTri (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) = uscfIsAsymTri a b c := by
  unfold uscfIsAsymTri; rw [uscf_dot4_wf4, uscf_dot4_wf4, uscf_dot4_wf4]

private theorem uscf_extractMPlus_equivariant (g : WF4Elem) (cell : Fin 24 → UscfSym5) :
    uscfExtractMPlus (uscfActSym5 g cell) =
      (uscfExtractMPlus cell).map (fun t => (wf4Perm g t.1, wf4Perm g t.2.1, wf4Perm g t.2.2)) := by
  have hSumInv : ∀ x : Fin 24, uscfPulseDotSum (uscfActSym5 g cell) x = uscfPulseDotSum cell ((uscfWf4Equiv g).symm x) := by
    intro x
    have h := uscf_pulseDotSum_equivariant g cell ((uscfWf4Equiv g).symm x)
    have hR : wf4Perm g ((uscfWf4Equiv g).symm x) = x := ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).2
    rw [hR] at h; exact h
  unfold uscfExtractMPlus
  rw [uscf_countSym5_act, uscf_countSym5_act, uscf_countSym5_act, uscf_countSym5_act]
  split_ifs
  · have hU : ∀ k : Int,
        uscfUniquePred24 (fun x => uscfActSym5 g cell x == .pulse && (uscfPulseDotSum (uscfActSym5 g cell) x == k)) =
          (uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == k))).map (wf4Perm g) := fun k => by
      rw [uscf_uniquePred24_congr _
            (fun x => cell ((uscfWf4Equiv g).symm x) == .pulse && (uscfPulseDotSum cell ((uscfWf4Equiv g).symm x) == k))
            (fun x => by rw [hSumInv]; rfl)]
      simpa [uscfWf4Equiv] using
        uscf_uniquePred24_comp_equiv (uscfWf4Equiv g) (fun x => cell x == .pulse && (uscfPulseDotSum cell x == k))
    rw [hU 1, hU (-1), hU 0]
    cases uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 1)) with
    | none => rfl
    | some a =>
      cases uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == -1)) with
      | none => rfl
      | some b =>
        cases uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 0)) with
        | none => rfl
        | some c => simp only [Option.map_some, uscf_isAsymTri_wf4]; split_ifs <;> rfl
  · rfl

private theorem uscf_extractMMinus_equivariant (g : WF4Elem) (cell : Fin 24 → UscfSym5) :
    uscfExtractMMinus (uscfActSym5 g cell) =
      (uscfExtractMMinus cell).map (fun t => (wf4Perm g t.1, wf4Perm g t.2.1, wf4Perm g t.2.2)) := by
  have hDotSymm : ∀ x y : Fin 24,
      dot4 (d4RootOf (wf4Perm g y)) (d4RootOf x) = dot4 (d4RootOf y) (d4RootOf ((uscfWf4Equiv g).symm x)) := by
    intro x y
    have h := uscf_dot4_wf4 g y ((uscfWf4Equiv g).symm x)
    have hR : wf4Perm g ((uscfWf4Equiv g).symm x) = x := ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).2
    rw [hR] at h; exact h
  unfold uscfExtractMMinus
  rw [uscf_countSym5_act, uscf_countSym5_act, uscf_countSym5_act, uscf_countSym5_act]
  split_ifs
  · have hR : uscfUniquePred24 (fun x => uscfActSym5 g cell x == .rotR) =
        (uscfUniquePred24 (fun x => cell x == .rotR)).map (wf4Perm g) :=
      uscf_uniquePred24_comp_equiv (uscfWf4Equiv g) (fun x => cell x == .rotR)
    rw [hR]
    cases uscfUniquePred24 (fun x => cell x == .rotR) with
    | none => rfl
    | some ra =>
      simp only [Option.map_some]
      have hU : ∀ k : Int,
          uscfUniquePred24 (fun x => uscfActSym5 g cell x == .pulse && (dot4 (d4RootOf (wf4Perm g ra)) (d4RootOf x) == k)) =
            (uscfUniquePred24 (fun x => cell x == .pulse && (dot4 (d4RootOf ra) (d4RootOf x) == k))).map (wf4Perm g) := fun k => by
        rw [uscf_uniquePred24_congr _
              (fun x => cell ((uscfWf4Equiv g).symm x) == .pulse && (dot4 (d4RootOf ra) (d4RootOf ((uscfWf4Equiv g).symm x)) == k))
              (fun x => by rw [hDotSymm]; rfl)]
        simpa [uscfWf4Equiv] using
          uscf_uniquePred24_comp_equiv (uscfWf4Equiv g) (fun x => cell x == .pulse && (dot4 (d4RootOf ra) (d4RootOf x) == k))
      rw [hU 0, hU 1]
      cases uscfUniquePred24 (fun x => cell x == .pulse && (dot4 (d4RootOf ra) (d4RootOf x) == 0)) with
      | none => rfl
      | some u =>
        cases uscfUniquePred24 (fun x => cell x == .pulse && (dot4 (d4RootOf ra) (d4RootOf x) == 1)) with
        | none => rfl
        | some v => simp only [Option.map_some, uscf_isAsymTri_wf4]; split_ifs <;> rfl
  · rfl

private theorem uscf_extractNPlus_equivariant (g : WF4Elem) (cell : Fin 24 → UscfSym5) :
    uscfExtractNPlus (uscfActSym5 g cell) =
      (uscfExtractNPlus cell).map
        (fun t => (wf4Perm g t.1, wf4Perm g t.2.1, wf4Perm g t.2.2.1, wf4Perm g t.2.2.2.1, wf4Perm g t.2.2.2.2)) := by
  have hSumInv : ∀ x : Fin 24, uscfPulseDotSum (uscfActSym5 g cell) x = uscfPulseDotSum cell ((uscfWf4Equiv g).symm x) := by
    intro x
    have h := uscf_pulseDotSum_equivariant g cell ((uscfWf4Equiv g).symm x)
    have hR : wf4Perm g ((uscfWf4Equiv g).symm x) = x := ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).2
    rw [hR] at h; exact h
  have hDotSymm : ∀ x y : Fin 24,
      dot4 (d4RootOf x) (d4RootOf (wf4Perm g y)) = dot4 (d4RootOf ((uscfWf4Equiv g).symm x)) (d4RootOf y) := by
    intro x y
    have h := uscf_dot4_wf4 g ((uscfWf4Equiv g).symm x) y
    have hR : wf4Perm g ((uscfWf4Equiv g).symm x) = x := ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).2
    rw [hR] at h; exact h
  have hHQ : ∀ a b c d : Fin 24,
      uscfIsHandedQuad (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) = uscfIsHandedQuad a b c d := fun a b c d => by
    unfold uscfIsHandedQuad isOrthPair; simp only [uscf_dot4_wf4]
  unfold uscfExtractNPlus
  rw [uscf_countSym5_act, uscf_countSym5_act, uscf_countSym5_act, uscf_countSym5_act]
  split_ifs
  · have hU : ∀ k : Int,
        uscfUniquePred24 (fun x => uscfActSym5 g cell x == .pulse && (uscfPulseDotSum (uscfActSym5 g cell) x == k)) =
          (uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == k))).map (wf4Perm g) := fun k => by
      rw [uscf_uniquePred24_congr _
            (fun x => cell ((uscfWf4Equiv g).symm x) == .pulse && (uscfPulseDotSum cell ((uscfWf4Equiv g).symm x) == k))
            (fun x => by rw [hSumInv]; rfl)]
      simpa [uscfWf4Equiv] using
        uscf_uniquePred24_comp_equiv (uscfWf4Equiv g) (fun x => cell x == .pulse && (uscfPulseDotSum cell x == k))
    rw [hU (-3), hU (-1), hU 2]
    cases uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == -3)) with
    | none => rfl
    | some b =>
      cases uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == -1)) with
      | none => rfl
      | some d =>
        cases uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 2)) with
        | none => rfl
        | some e =>
          simp only [Option.map_some]
          have hUB : ∀ k : Int,
              uscfUniquePred24 (fun x => uscfActSym5 g cell x == .pulse &&
                (uscfPulseDotSum (uscfActSym5 g cell) x == 1) && (dot4 (d4RootOf x) (d4RootOf (wf4Perm g b)) == k)) =
              (uscfUniquePred24 (fun x => cell x == .pulse &&
                (uscfPulseDotSum cell x == 1) && (dot4 (d4RootOf x) (d4RootOf b) == k))).map (wf4Perm g) := fun k => by
            rw [uscf_uniquePred24_congr _
                  (fun x => cell ((uscfWf4Equiv g).symm x) == .pulse &&
                    (uscfPulseDotSum cell ((uscfWf4Equiv g).symm x) == 1) && (dot4 (d4RootOf ((uscfWf4Equiv g).symm x)) (d4RootOf b) == k))
                  (fun x => by rw [hSumInv, hDotSymm]; rfl)]
            simpa [uscfWf4Equiv] using
              uscf_uniquePred24_comp_equiv (uscfWf4Equiv g)
                (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 1) && (dot4 (d4RootOf x) (d4RootOf b) == k))
          rw [hUB 0, hUB (-1)]
          cases uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 1) && (dot4 (d4RootOf x) (d4RootOf b) == 0)) with
          | none => rfl
          | some a =>
            cases uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 1) && (dot4 (d4RootOf x) (d4RootOf b) == -1)) with
            | none => rfl
            | some c => simp only [Option.map_some, hHQ, uscf_dot4_wf4]; split_ifs <;> rfl
  · rfl

private theorem uscf_extractHandedQuad5_equivariant (g : WF4Elem) (cell : Fin 24 → UscfSym5) :
    uscfExtractHandedQuad5 (uscfActSym5 g cell) =
      (uscfExtractHandedQuad5 cell).map (fun t => (wf4Perm g t.1, wf4Perm g t.2.1, wf4Perm g t.2.2.1, wf4Perm g t.2.2.2)) := by
  have hDotSymm : ∀ x y : Fin 24,
      dot4 (d4RootOf x) (d4RootOf (wf4Perm g y)) = dot4 (d4RootOf ((uscfWf4Equiv g).symm x)) (d4RootOf y) := by
    intro x y
    have h := uscf_dot4_wf4 g ((uscfWf4Equiv g).symm x) y
    have hR : wf4Perm g ((uscfWf4Equiv g).symm x) = x := ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).2
    rw [hR] at h; exact h
  have hHQ : ∀ a b c d : Fin 24,
      uscfIsHandedQuad (wf4Perm g a) (wf4Perm g b) (wf4Perm g c) (wf4Perm g d) = uscfIsHandedQuad a b c d := fun a b c d => by
    unfold uscfIsHandedQuad isOrthPair; simp only [uscf_dot4_wf4]
  unfold uscfExtractHandedQuad5
  rw [uscf_countSym5_act, uscf_countSym5_act]
  split_ifs
  · have hA : uscfUniquePred24 (fun i => uscfActSym5 g cell i == .ancA) =
        (uscfUniquePred24 (fun i => cell i == .ancA)).map (wf4Perm g) :=
      uscf_uniquePred24_comp_equiv (uscfWf4Equiv g) (fun i => cell i == .ancA)
    rw [hA]
    cases uscfUniquePred24 (fun i => cell i == .ancA) with
    | none => rfl
    | some a =>
      simp only [Option.map_some]
      have hB : ∀ k : Int,
          uscfUniquePred24 (fun i => uscfActSym5 g cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf (wf4Perm g a)) == k)) =
            (uscfUniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == k))).map (wf4Perm g) := fun k => by
        rw [uscf_uniquePred24_congr _
              (fun i => cell ((uscfWf4Equiv g).symm i) == .ancB && (dot4 (d4RootOf ((uscfWf4Equiv g).symm i)) (d4RootOf a) == k))
              (fun i => by rw [hDotSymm]; rfl)]
        simpa [uscfWf4Equiv] using
          uscf_uniquePred24_comp_equiv (uscfWf4Equiv g) (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == k))
      rw [hB 0, hB 1, hB (-1)]
      cases uscfUniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0)) with
      | none => rfl
      | some b =>
        cases uscfUniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1)) with
        | none => rfl
        | some c =>
          cases uscfUniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1)) with
          | none => rfl
          | some d => simp only [Option.map_some, hHQ]; split_ifs <;> rfl
  · rfl

private theorem uscf_extractNPlus_isHanded (cell : Fin 24 → UscfSym5) (a b c d e : Fin 24)
    (h : uscfExtractNPlus cell = some (a, b, c, d, e)) : uscfIsHandedQuad a b c d = true := by
  unfold uscfExtractNPlus at h; split_ifs at h
  cases h1 : uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == -3)) with
  | none => simp [h1] at h
  | some b0 =>
    rw [h1] at h
    cases h2 : uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == -1)) with
    | none => simp [h2] at h
    | some d0 =>
      rw [h2] at h
      cases h3 : uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 2)) with
      | none => simp [h3] at h
      | some e0 =>
        rw [h3] at h; dsimp only at h
        cases h4 : uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 1) && (dot4 (d4RootOf x) (d4RootOf b0) == 0)) with
        | none => simp [h4] at h
        | some a0 =>
          rw [h4] at h
          cases h5 : uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 1) && (dot4 (d4RootOf x) (d4RootOf b0) == -1)) with
          | none => simp [h5] at h
          | some c0 =>
            rw [h5] at h; dsimp only at h; split_ifs at h with hC
            simp only [Option.some.injEq, Prod.mk.injEq] at h
            obtain ⟨rfl, rfl, rfl, rfl, rfl⟩ := h
            simp only [Bool.and_eq_true] at hC; exact hC.1.1.1.1

private theorem uscf_extractHandedQuad5_isHanded (cell : Fin 24 → UscfSym5) (a b c d : Fin 24)
    (h : uscfExtractHandedQuad5 cell = some (a, b, c, d)) : uscfIsHandedQuad a b c d = true := by
  unfold uscfExtractHandedQuad5 at h; split_ifs at h
  cases hA : uscfUniquePred24 (fun i => cell i == .ancA) with
  | none => simp [hA] at h
  | some a0 =>
    rw [hA] at h; dsimp only at h
    cases hB : uscfUniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 0)) with
    | none => simp [hB] at h
    | some b0 =>
      rw [hB] at h
      cases hC : uscfUniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 1)) with
      | none => simp [hC] at h
      | some c0 =>
        rw [hC] at h
        cases hD : uscfUniquePred24 (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == -1)) with
        | none => simp [hD] at h
        | some d0 =>
          rw [hD] at h; dsimp only at h; split_ifs at h with hHQ
          simp only [Option.some.injEq, Prod.mk.injEq] at h
          obtain ⟨rfl, rfl, rfl, rfl⟩ := h; exact hHQ

private theorem uscf_localCF5Core_equivariant (inv : Bool) (g : WF4Elem) (cell : Fin 24 → UscfSym5) :
    uscfActSym5 g (uscfLocalCF5Core inv cell) = uscfLocalCF5Core inv (uscfActSym5 g cell) := by
  have hBg : uscfActSym5 g (uscfBgStep5 cell) = uscfBgStep5 (uscfActSym5 g cell) := by
    funext i; simp only [uscfActSym5, uscfBgStep5, wf4PermInv_opp]
  have hOpp : ∀ (i x : Fin 24), (wf4PermInv g i = oppSlot x) ↔ (i = oppSlot (wf4Perm g x)) := fun i x => by
    constructor
    · intro h
      have h' := congrArg (wf4Perm g) h
      rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2,
          (thm_wf4_action_orthogonal_and_bijective g).2.2.2.2.2 x] at h'; exact h'
    · intro h
      have h' := congrArg (wf4PermInv g) h
      rw [wf4PermInv_opp, ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 x).1] at h'; exact h'
  unfold uscfLocalCF5Core
  rw [uscf_extractMPlus_equivariant g cell]
  cases hMP : uscfExtractMPlus cell with
  | some t =>
    rcases t with ⟨a, b, c⟩; simp only [Option.map_some]
    funext i; unfold uscfActSym5; simp only [hOpp]
  | none =>
    simp only [Option.map_none]
    rw [uscf_extractMMinus_equivariant g cell]
    cases hMM : uscfExtractMMinus cell with
    | some t =>
      rcases t with ⟨ra, u, v⟩; simp only [Option.map_some]
      funext i; unfold uscfActSym5; simp only [hOpp]
    | none =>
      simp only [Option.map_none]
      rw [uscf_extractNPlus_equivariant g cell]
      cases hNP : uscfExtractNPlus cell with
      | some t =>
        rcases t with ⟨a, b, c, d, e⟩; simp only [Option.map_some]
        have hHQ := uscf_extractNPlus_isHanded cell a b c d e hNP
        rw [uscf_mapHandedQuadToCanon_wf4 g a b c d hHQ, wf4Inv_mul, wf4Inv_inv, uscf_actSym5_mul]
      | none =>
        simp only [Option.map_none]
        rw [uscf_extractHandedQuad5_equivariant g cell]
        cases hHQ5 : uscfExtractHandedQuad5 cell with
        | some t =>
          rcases t with ⟨a, b, c, d⟩; simp only [Option.map_some]
          have hHQ := uscf_extractHandedQuad5_isHanded cell a b c d hHQ5
          rw [uscf_mapHandedQuadToCanon_wf4 g a b c d hHQ, wf4Inv_mul, wf4Inv_inv, uscf_actSym5_mul]
          apply congrArg (uscfActSym5 g)
          apply congrArg (uscfActSym5 (wf4Inv (uscfMapHandedQuadToCanon a b c d)))
          apply congrArg (uscfCanonAnchoredStep inv)
          rw [← uscf_actSym5_mul, wf4Mul_assoc, wf4Mul_inv_left, wf4Mul_id_right]
        | none =>
          simp only [Option.map_none]
          rw [← hBg, uscf_extractMMinus_equivariant g (uscfBgStep5 cell)]
          cases uscfExtractMMinus (uscfBgStep5 cell) <;> simp [hBg]

/-! ### Exact Bijectivity Across All `5^24` States -/

private theorem uscf_mPlus_mMinus_roundtrip (cell : Fin 24 → UscfSym5) (a b c : Fin 24)
    (h : uscfExtractMPlus cell = some (a, b, c)) :
    let out : Fin 24 → UscfSym5 :=
      fun i => if i = oppSlot a then .rotR else if i = oppSlot b ∨ i = oppSlot c then .pulse else .empty
    uscfExtractMPlus out = none ∧
    uscfExtractMMinus out = some (oppSlot a, oppSlot b, oppSlot c) ∧
    (fun i => if i = oppSlot (oppSlot a) ∨ i = oppSlot (oppSlot b) ∨ i = oppSlot (oppSlot c) then .pulse else .empty) = cell := by
  have hAsym : uscfIsAsymTri a b c = true := by
    unfold uscfExtractMPlus at h; split_ifs at h
    cases h1 : uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 1)) with
    | none => simp [h1] at h
    | some a0 =>
      rw [h1] at h
      cases h2 : uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == -1)) with
      | none => simp [h2] at h
      | some b0 =>
        rw [h2] at h
        cases h3 : uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 0)) with
        | none => simp [h3] at h
        | some c0 =>
          rw [h3] at h; dsimp only at h; split_ifs at h with hA
          simp only [Option.some.injEq, Prod.mk.injEq] at h
          rcases h with ⟨ha0, hb0, hc0⟩; rw [ha0, hb0, hc0] at hA; exact hA
  have hSupport : cell a = .pulse ∧ cell b = .pulse ∧ cell c = .pulse ∧
      ∀ i : Fin 24, i ≠ a → i ≠ b → i ≠ c → cell i = .empty := by
    unfold uscfExtractMPlus at h; split_ifs at h with hCnt
    simp only [Bool.and_eq_true, beq_iff_eq] at hCnt
    rcases hCnt with ⟨⟨⟨hCP, hCA⟩, hCB⟩, hCR⟩
    cases h1 : uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 1)) with
    | none => simp [h1] at h
    | some a0 =>
      rw [h1] at h
      cases h2 : uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == -1)) with
      | none => simp [h2] at h
      | some b0 =>
        rw [h2] at h
        cases h3 : uscfUniquePred24 (fun x => cell x == .pulse && (uscfPulseDotSum cell x == 0)) with
        | none => simp [h3] at h
        | some c0 =>
          rw [h3] at h; dsimp only at h; split_ifs at h
          simp only [Option.some.injEq, Prod.mk.injEq] at h
          rcases h with ⟨ha0, hb0, hc0⟩; rw [ha0] at h1; rw [hb0] at h2; rw [hc0] at h3
          have hPa : cell a = .pulse := by
            have := ((uscf_uniquePred24_eq_some_iff _ a).mp h1).1; simp at this; exact this.1
          have hPb : cell b = .pulse := by
            have := ((uscf_uniquePred24_eq_some_iff _ b).mp h2).1; simp at this; exact this.1
          have hPc : cell c = .pulse := by
            have := ((uscf_uniquePred24_eq_some_iff _ c).mp h3).1; simp at this; exact this.1
          have hNe : a ≠ b ∧ a ≠ c ∧ b ≠ c :=
            (show ∀ x y z : Fin 24, uscfIsAsymTri x y z = true → x ≠ y ∧ x ≠ z ∧ y ≠ z by decide) a b c hAsym
          have hNoOtherP : ∀ i : Fin 24, i ≠ a → i ≠ b → i ≠ c → cell i ≠ .pulse := fun i hia hib hic hPi => by
            have hSub : ({a, b, c, i} : Finset (Fin 24)) ⊆ Finset.univ.filter (fun x => (cell x == .pulse) = true) := by
              intro x hx; simp only [Finset.mem_insert, Finset.mem_singleton] at hx
              simp only [Finset.mem_filter, Finset.mem_univ, true_and, beq_iff_eq]
              rcases hx with rfl | rfl | rfl | rfl <;> assumption
            have h4 : ({a, b, c, i} : Finset (Fin 24)).card = 4 := by
              rw [Finset.card_insert_of_notMem, Finset.card_insert_of_notMem, Finset.card_insert_of_notMem,
                  Finset.card_singleton]
              · simp [hic.symm]
              · simp [hNe.2.2, hib.symm]
              · simp [hNe.1, hNe.2.1, hia.symm]
            have hGe : 4 ≤ uscfCountSym5 .pulse cell := by
              unfold uscfCountSym5; rw [uscf_countPred24_eq_card, ← h4]; exact Finset.card_le_card hSub
            omega
          have hZero : ∀ (s : UscfSym5), uscfCountSym5 s cell = 0 → ∀ i : Fin 24, cell i ≠ s := fun s hs i hi => by
            unfold uscfCountSym5 uscfCountPred24 at hs
            have hPos := List.length_pos_of_mem (show i ∈ (List.finRange 24).filter (fun x => cell x == s) by simp [hi])
            omega
          refine ⟨hPa, hPb, hPc, fun i hia hib hic => ?_⟩
          cases hci : cell i
          · rfl
          · exact absurd hci (hNoOtherP i hia hib hic)
          · exact absurd hci (hZero .ancA hCA i)
          · exact absurd hci (hZero .ancB hCB i)
          · exact absurd hci (hZero .rotR hCR i)
  have hCheckOut : ∀ x y z : Fin 24, uscfIsAsymTri x y z = true →
      let out : Fin 24 → UscfSym5 :=
        fun i => if i = oppSlot x then .rotR else if i = oppSlot y ∨ i = oppSlot z then .pulse else .empty
      uscfExtractMPlus out = none ∧ uscfExtractMMinus out = some (oppSlot x, oppSlot y, oppSlot z) := by
    decide +kernel
  obtain ⟨h1, h2⟩ := hCheckOut a b c hAsym
  refine ⟨h1, h2, ?_⟩
  funext i
  have hOpp := fun x : Fin 24 => (thm_24_facets_geometry.2.1 x).1
  rw [hOpp a, hOpp b, hOpp c]
  by_cases hia : i = a
  · subst hia; simp [hSupport.1]
  · by_cases hib : i = b
    · subst hib; simp [hia, hSupport.2.1]
    · by_cases hic : i = c
      · subst hic; simp [hia, hib, hSupport.2.2.1]
      · simp [hia, hib, hic, hSupport.2.2.2 i hia hib hic]

private theorem uscf_mMinus_mPlus_roundtrip (cell : Fin 24 → UscfSym5) (ra u v : Fin 24)
    (h : uscfExtractMMinus cell = some (ra, u, v)) :
    let out : Fin 24 → UscfSym5 :=
      fun i => if i = oppSlot ra ∨ i = oppSlot u ∨ i = oppSlot v then .pulse else .empty
    uscfExtractMPlus out = some (oppSlot ra, oppSlot u, oppSlot v) ∧
    (fun i => if i = oppSlot (oppSlot ra) then .rotR
              else if i = oppSlot (oppSlot u) ∨ i = oppSlot (oppSlot v) then .pulse else .empty) = cell := by
  have hAsym : uscfIsAsymTri ra u v = true := by
    unfold uscfExtractMMinus at h; split_ifs at h
    cases hR : uscfUniquePred24 (fun x => cell x == .rotR) with
    | none => simp [hR] at h
    | some ra0 =>
      rw [hR] at h; dsimp only at h
      cases h1 : uscfUniquePred24 (fun x => cell x == .pulse && (dot4 (d4RootOf ra0) (d4RootOf x) == 0)) with
      | none => simp [h1] at h
      | some u0 =>
        rw [h1] at h
        cases h2 : uscfUniquePred24 (fun x => cell x == .pulse && (dot4 (d4RootOf ra0) (d4RootOf x) == 1)) with
        | none => simp [h2] at h
        | some v0 =>
          rw [h2] at h; dsimp only at h; split_ifs at h with hA
          simp only [Option.some.injEq, Prod.mk.injEq] at h
          rcases h with ⟨hra0, hu0, hv0⟩; rw [hra0, hu0, hv0] at hA; exact hA
  have hSupport : cell ra = .rotR ∧ cell u = .pulse ∧ cell v = .pulse ∧
      ∀ i : Fin 24, i ≠ ra → i ≠ u → i ≠ v → cell i = .empty := by
    unfold uscfExtractMMinus at h; split_ifs at h with hCnt
    simp only [Bool.and_eq_true, beq_iff_eq] at hCnt
    rcases hCnt with ⟨⟨⟨hCR, hCP⟩, hCA⟩, hCB⟩
    cases hR : uscfUniquePred24 (fun x => cell x == .rotR) with
    | none => simp [hR] at h
    | some ra0 =>
      rw [hR] at h; dsimp only at h
      cases h1 : uscfUniquePred24 (fun x => cell x == .pulse && (dot4 (d4RootOf ra0) (d4RootOf x) == 0)) with
      | none => simp [h1] at h
      | some u0 =>
        rw [h1] at h
        cases h2 : uscfUniquePred24 (fun x => cell x == .pulse && (dot4 (d4RootOf ra0) (d4RootOf x) == 1)) with
        | none => simp [h2] at h
        | some v0 =>
          rw [h2] at h; dsimp only at h; split_ifs at h
          simp only [Option.some.injEq, Prod.mk.injEq] at h
          rcases h with ⟨hra0, hu0, hv0⟩; rw [hra0] at hR h1 h2; rw [hu0] at h1; rw [hv0] at h2
          have hRra : cell ra = .rotR := by
            have := ((uscf_uniquePred24_eq_some_iff _ ra).mp hR).1; simp at this; exact this
          have hPu : cell u = .pulse := by
            have := ((uscf_uniquePred24_eq_some_iff _ u).mp h1).1; simp at this; exact this.1
          have hPv : cell v = .pulse := by
            have := ((uscf_uniquePred24_eq_some_iff _ v).mp h2).1; simp at this; exact this.1
          have hNe : ra ≠ u ∧ ra ≠ v ∧ u ≠ v :=
            (show ∀ x y z : Fin 24, uscfIsAsymTri x y z = true → x ≠ y ∧ x ≠ z ∧ y ≠ z by decide) ra u v hAsym
          have hNoOtherR : ∀ i : Fin 24, i ≠ ra → cell i ≠ .rotR := fun i hi hRi =>
            hi (((uscf_uniquePred24_eq_some_iff _ ra).mp hR).2 i (by simp [hRi]))
          have hNoOtherP : ∀ i : Fin 24, i ≠ u → i ≠ v → cell i ≠ .pulse := fun i hiu hiv hPi => by
            have hSub : ({u, v, i} : Finset (Fin 24)) ⊆ Finset.univ.filter (fun x => (cell x == .pulse) = true) := by
              intro x hx; simp only [Finset.mem_insert, Finset.mem_singleton] at hx
              simp only [Finset.mem_filter, Finset.mem_univ, true_and, beq_iff_eq]
              rcases hx with rfl | rfl | rfl <;> assumption
            have h3 : ({u, v, i} : Finset (Fin 24)).card = 3 := by
              rw [Finset.card_insert_of_notMem, Finset.card_insert_of_notMem, Finset.card_singleton]
              · simp [hiv.symm]
              · simp [hNe.2.2, hiu.symm]
            have hGe : 3 ≤ uscfCountSym5 .pulse cell := by
              unfold uscfCountSym5; rw [uscf_countPred24_eq_card, ← h3]; exact Finset.card_le_card hSub
            omega
          have hZero : ∀ (s : UscfSym5), uscfCountSym5 s cell = 0 → ∀ i : Fin 24, cell i ≠ s := fun s hs i hi => by
            unfold uscfCountSym5 uscfCountPred24 at hs
            have hPos := List.length_pos_of_mem (show i ∈ (List.finRange 24).filter (fun x => cell x == s) by simp [hi])
            omega
          refine ⟨hRra, hPu, hPv, fun i hira hiu hiv => ?_⟩
          cases hci : cell i
          · rfl
          · exact absurd hci (hNoOtherP i hiu hiv)
          · exact absurd hci (hZero .ancA hCA i)
          · exact absurd hci (hZero .ancB hCB i)
          · exact absurd hci (hNoOtherR i hira)
  have hCheckOut : ∀ x y z : Fin 24, uscfIsAsymTri x y z = true →
      let out : Fin 24 → UscfSym5 :=
        fun i => if i = oppSlot x ∨ i = oppSlot y ∨ i = oppSlot z then .pulse else .empty
      uscfExtractMPlus out = some (oppSlot x, oppSlot y, oppSlot z) := by
    decide +kernel
  refine ⟨hCheckOut ra u v hAsym, ?_⟩
  funext i
  have hOpp := fun x : Fin 24 => (thm_24_facets_geometry.2.1 x).1
  rw [hOpp ra, hOpp u, hOpp v]
  by_cases hira : i = ra
  · subst hira; simp [hSupport.1]
  · by_cases hiu : i = u
    · subst hiu; simp [hira, hSupport.2.1]
    · by_cases hiv : i = v
      · subst hiv; simp [hira, hiu, hSupport.2.2.1]
      · simp [hira, hiu, hiv, hSupport.2.2.2 i hira hiu hiv]

private theorem uscf_nPlus_eq_act_canon (cell : Fin 24 → UscfSym5) (a b c d e : Fin 24)
    (h : uscfExtractNPlus cell = some (a, b, c, d, e)) :
    cell = uscfActSym5 (wf4Inv (uscfMapHandedQuadToCanon a b c d)) uscfCanonNPlusCell := by
  have hHQ := uscf_extractNPlus_isHanded cell a b c d e h
  set u := uscfMapHandedQuadToCanon a b c d
  obtain ⟨hua, hub, huc, hud⟩ := uscf_mapHandedQuadToCanon_spec a b c d hHQ
  have hN0 : uscfExtractNPlus (uscfActSym5 u cell) = some (canonA, canonB, uscfCanonC4, uscfCanonD4, wf4Perm u e) := by
    dsimp only [u]; rw [uscf_extractNPlus_equivariant, h]; simp [hua, hub, huc, hud]
  have hCanonCell : ∀ (c0 : Fin 24 → UscfSym5) (e0 : Fin 24),
      uscfExtractNPlus c0 = some (canonA, canonB, uscfCanonC4, uscfCanonD4, e0) → c0 = uscfCanonNPlusCell := by
    intro c0 e0 h0
    have hE17 : e0 = uscfCanonE5 := by
      have hUniq : ∀ x : Fin 24,
          dot4 (d4RootOf x) (d4RootOf canonA) = 1 → dot4 (d4RootOf x) (d4RootOf canonB) = -1 →
          dot4 (d4RootOf x) (d4RootOf uscfCanonC4) = 1 → dot4 (d4RootOf x) (d4RootOf uscfCanonD4) = 1 →
          x = uscfCanonE5 := by decide
      unfold uscfExtractNPlus at h0; split_ifs at h0
      cases h1 : uscfUniquePred24 (fun x => c0 x == .pulse && (uscfPulseDotSum c0 x == -3)) with
      | none => simp [h1] at h0
      | some b0 =>
        rw [h1] at h0
        cases h2 : uscfUniquePred24 (fun x => c0 x == .pulse && (uscfPulseDotSum c0 x == -1)) with
        | none => simp [h2] at h0
        | some d0 =>
          rw [h2] at h0
          cases h3 : uscfUniquePred24 (fun x => c0 x == .pulse && (uscfPulseDotSum c0 x == 2)) with
          | none => simp [h3] at h0
          | some e1 =>
            rw [h3] at h0; dsimp only at h0
            cases h4 : uscfUniquePred24 (fun x => c0 x == .pulse && (uscfPulseDotSum c0 x == 1) && (dot4 (d4RootOf x) (d4RootOf b0) == 0)) with
            | none => simp [h4] at h0
            | some a0 =>
              rw [h4] at h0
              cases h5 : uscfUniquePred24 (fun x => c0 x == .pulse && (uscfPulseDotSum c0 x == 1) && (dot4 (d4RootOf x) (d4RootOf b0) == -1)) with
              | none => simp [h5] at h0
              | some c1 =>
                rw [h5] at h0; dsimp only at h0; split_ifs at h0 with hCond
                simp only [Option.some.injEq, Prod.mk.injEq] at h0
                rcases h0 with ⟨ha0, hb0, hc1, hd0, he1⟩
                rw [ha0, hb0, hc1, hd0, he1] at hCond
                simp only [Bool.and_eq_true, beq_iff_eq] at hCond
                exact hUniq e0 hCond.1.1.1.2 hCond.1.1.2 hCond.1.2 hCond.2
    subst hE17
    unfold uscfExtractNPlus at h0; split_ifs at h0 with hCnt
    simp only [Bool.and_eq_true, beq_iff_eq] at hCnt
    rcases hCnt with ⟨⟨⟨hCP, hCA⟩, hCB⟩, hCR⟩
    cases h1 : uscfUniquePred24 (fun x => c0 x == .pulse && (uscfPulseDotSum c0 x == -3)) with
    | none => simp [h1] at h0
    | some b0 =>
      rw [h1] at h0
      cases h2 : uscfUniquePred24 (fun x => c0 x == .pulse && (uscfPulseDotSum c0 x == -1)) with
      | none => simp [h2] at h0
      | some d0 =>
        rw [h2] at h0
        cases h3 : uscfUniquePred24 (fun x => c0 x == .pulse && (uscfPulseDotSum c0 x == 2)) with
        | none => simp [h3] at h0
        | some e1 =>
          rw [h3] at h0; dsimp only at h0
          cases h4 : uscfUniquePred24 (fun x => c0 x == .pulse && (uscfPulseDotSum c0 x == 1) && (dot4 (d4RootOf x) (d4RootOf b0) == 0)) with
          | none => simp [h4] at h0
          | some a0 =>
            rw [h4] at h0
            cases h5 : uscfUniquePred24 (fun x => c0 x == .pulse && (uscfPulseDotSum c0 x == 1) && (dot4 (d4RootOf x) (d4RootOf b0) == -1)) with
            | none => simp [h5] at h0
            | some c1 =>
              rw [h5] at h0; dsimp only at h0; split_ifs at h0
              simp only [Option.some.injEq, Prod.mk.injEq] at h0
              rcases h0 with ⟨ha0, hb0, hc1, hd0, he1⟩
              rw [hb0] at h1 h4 h5; rw [hd0] at h2; rw [he1] at h3; rw [ha0] at h4; rw [hc1] at h5
              have hPb : c0 canonB = .pulse := by have := ((uscf_uniquePred24_eq_some_iff _ canonB).mp h1).1; simp at this; exact this.1
              have hPd : c0 uscfCanonD4 = .pulse := by have := ((uscf_uniquePred24_eq_some_iff _ uscfCanonD4).mp h2).1; simp at this; exact this.1
              have hPe : c0 uscfCanonE5 = .pulse := by have := ((uscf_uniquePred24_eq_some_iff _ uscfCanonE5).mp h3).1; simp at this; exact this.1
              have hPa : c0 canonA = .pulse := by have := ((uscf_uniquePred24_eq_some_iff _ canonA).mp h4).1; simp at this; exact this.1.1
              have hPc : c0 uscfCanonC4 = .pulse := by have := ((uscf_uniquePred24_eq_some_iff _ uscfCanonC4).mp h5).1; simp at this; exact this.1.1
              have hZero : ∀ (s : UscfSym5), uscfCountSym5 s c0 = 0 → ∀ i : Fin 24, c0 i ≠ s := fun s hs i hi => by
                unfold uscfCountSym5 uscfCountPred24 at hs
                have hPos := List.length_pos_of_mem (show i ∈ (List.finRange 24).filter (fun x => c0 x == s) by simp [hi])
                omega
              have hNoOtherP : ∀ i : Fin 24,
                  i ≠ canonA → i ≠ canonB → i ≠ uscfCanonC4 → i ≠ uscfCanonD4 → i ≠ uscfCanonE5 → c0 i ≠ .pulse := by
                intro i hia hib hic hid hie hPi
                have hSub : ({canonA, canonB, uscfCanonC4, uscfCanonD4, uscfCanonE5, i} : Finset (Fin 24)) ⊆
                    Finset.univ.filter (fun x => (c0 x == .pulse) = true) := by
                  intro x hx; simp only [Finset.mem_insert, Finset.mem_singleton] at hx
                  simp only [Finset.mem_filter, Finset.mem_univ, true_and, beq_iff_eq]
                  rcases hx with rfl | rfl | rfl | rfl | rfl | rfl <;> assumption
                have h6 : ({canonA, canonB, uscfCanonC4, uscfCanonD4, uscfCanonE5, i} : Finset (Fin 24)).card = 6 := by
                  rw [Finset.card_insert_of_notMem, Finset.card_insert_of_notMem,
                      Finset.card_insert_of_notMem, Finset.card_insert_of_notMem,
                      Finset.card_insert_of_notMem, Finset.card_singleton]
                  · simp [hie.symm]
                  · simp [hid.symm]; decide
                  · simp [hic.symm]; decide
                  · simp [hib.symm]; decide
                  · simp [hia.symm]; decide
                have hGe : 6 ≤ uscfCountSym5 .pulse c0 := by
                  unfold uscfCountSym5; rw [uscf_countPred24_eq_card, ← h6]; exact Finset.card_le_card hSub
                omega
              funext i; unfold uscfCanonNPlusCell
              by_cases hia : i = canonA
              · subst hia; simp [hPa]
              · by_cases hib : i = canonB
                · subst hib; simp [hia, hPb]
                · by_cases hic : i = uscfCanonC4
                  · subst hic; simp [hia, hib, hPc]
                  · by_cases hid : i = uscfCanonD4
                    · subst hid; simp [hia, hib, hic, hPd]
                    · by_cases hie : i = uscfCanonE5
                      · subst hie; simp [hia, hib, hic, hid, hPe]
                      · simp only [hia, hib, hic, hid, hie, or_self, ↓reduceIte]
                        cases hci : c0 i
                        · rfl
                        · exact absurd hci (hNoOtherP i hia hib hic hid hie)
                        · exact absurd hci (hZero .ancA hCA i)
                        · exact absurd hci (hZero .ancB hCB i)
                        · exact absurd hci (hZero .rotR hCR i)
  have hEq0 := hCanonCell (uscfActSym5 u cell) (wf4Perm u e) hN0
  calc cell = uscfActSym5 (wf4Inv u) (uscfActSym5 u cell) := by
            rw [← uscf_actSym5_mul, wf4Mul_inv_left, uscf_actSym5_id]
    _ = uscfActSym5 (wf4Inv u) uscfCanonNPlusCell := by rw [hEq0]

private theorem uscf_canonNMinus_facts :
    uscfExtractMPlus uscfCanonNMinusCell = none ∧
    uscfExtractMMinus uscfCanonNMinusCell = none ∧
    uscfExtractNPlus uscfCanonNMinusCell = none ∧
    uscfExtractHandedQuad5 uscfCanonNMinusCell = some (canonA, canonB, uscfCanonC4, uscfCanonD4) ∧
    uscfCanonAnchoredStep false uscfCanonNMinusCell = uscfCanonNPlusCell ∧
    uscfCanonAnchoredStep true uscfCanonNMinusCell = uscfCanonNPlusCell ∧
    uscfExtractMPlus uscfCanonNPlusCell = none ∧
    uscfExtractMMinus uscfCanonNPlusCell = none ∧
    uscfExtractNPlus uscfCanonNPlusCell = some (canonA, canonB, uscfCanonC4, uscfCanonD4, uscfCanonE5) ∧
    uscfMapHandedQuadToCanon canonA canonB uscfCanonC4 uscfCanonD4 = wf4Id := by
  decide +kernel

private theorem uscf_canonAnchored_extract_spec (c0 : Fin 24 → UscfSym5)
    (hHQ : uscfExtractHandedQuad5 c0 = some (canonA, canonB, uscfCanonC4, uscfCanonD4)) :
    c0 canonA = .ancA ∧ c0 canonB = .ancB ∧ c0 uscfCanonC4 = .ancB ∧ c0 uscfCanonD4 = .ancB ∧
    (∀ i : Fin 24, i ≠ canonA → c0 i ≠ .ancA) ∧
    (∀ i : Fin 24, i ≠ canonB → i ≠ uscfCanonC4 → i ≠ uscfCanonD4 → c0 i ≠ .ancB) := by
  unfold uscfExtractHandedQuad5 at hHQ; split_ifs at hHQ with hCnt
  simp only [Bool.and_eq_true, beq_iff_eq] at hCnt
  cases hA : uscfUniquePred24 (fun i => c0 i == .ancA) with
  | none => simp [hA] at hHQ
  | some a0 =>
    rw [hA] at hHQ; dsimp only at hHQ
    cases hB : uscfUniquePred24 (fun i => c0 i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 0)) with
    | none => simp [hB] at hHQ
    | some b0 =>
      rw [hB] at hHQ
      cases hC : uscfUniquePred24 (fun i => c0 i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 1)) with
      | none => simp [hC] at hHQ
      | some c1 =>
        rw [hC] at hHQ
        cases hD : uscfUniquePred24 (fun i => c0 i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == -1)) with
        | none => simp [hD] at hHQ
        | some d0 =>
          rw [hD] at hHQ; dsimp only at hHQ; split_ifs at hHQ
          simp only [Option.some.injEq, Prod.mk.injEq] at hHQ
          rcases hHQ with ⟨ha0, hb0, hc1, hd0⟩
          rw [ha0] at hA hB hC hD; rw [hb0] at hB; rw [hc1] at hC; rw [hd0] at hD
          have hAa : c0 canonA = .ancA := by have := ((uscf_uniquePred24_eq_some_iff _ canonA).mp hA).1; simp at this; exact this
          have hBb : c0 canonB = .ancB := by have := ((uscf_uniquePred24_eq_some_iff _ canonB).mp hB).1; simp at this; exact this.1
          have hBc : c0 uscfCanonC4 = .ancB := by have := ((uscf_uniquePred24_eq_some_iff _ uscfCanonC4).mp hC).1; simp at this; exact this.1
          have hBd : c0 uscfCanonD4 = .ancB := by have := ((uscf_uniquePred24_eq_some_iff _ uscfCanonD4).mp hD).1; simp at this; exact this.1
          have hNoA : ∀ i : Fin 24, i ≠ canonA → c0 i ≠ .ancA := fun i hi hAi =>
            hi (((uscf_uniquePred24_eq_some_iff _ canonA).mp hA).2 i (by simp [hAi]))
          have hNoB : ∀ i : Fin 24, i ≠ canonB → i ≠ uscfCanonC4 → i ≠ uscfCanonD4 → c0 i ≠ .ancB := fun i hib hic hid hBi => by
            have hSub : ({canonB, uscfCanonC4, uscfCanonD4, i} : Finset (Fin 24)) ⊆
                Finset.univ.filter (fun x => (c0 x == .ancB) = true) := by
              intro x hx; simp only [Finset.mem_insert, Finset.mem_singleton] at hx
              simp only [Finset.mem_filter, Finset.mem_univ, true_and, beq_iff_eq]
              rcases hx with rfl | rfl | rfl | rfl <;> assumption
            have h4 : ({canonB, uscfCanonC4, uscfCanonD4, i} : Finset (Fin 24)).card = 4 := by
              rw [Finset.card_insert_of_notMem, Finset.card_insert_of_notMem,
                  Finset.card_insert_of_notMem, Finset.card_singleton]
              · simp [hid.symm]
              · simp [hic.symm]; decide
              · simp [hib.symm]; decide
            have hGe : 4 ≤ uscfCountSym5 .ancB c0 := by
              unfold uscfCountSym5; rw [uscf_countPred24_eq_card, ← h4]; exact Finset.card_le_card hSub
            omega
          exact ⟨hAa, hBb, hBc, hBd, hNoA, hNoB⟩

private theorem uscf_canonNMinus_unique (c0 : Fin 24 → UscfSym5)
    (hHQ : uscfExtractHandedQuad5 c0 = some (canonA, canonB, uscfCanonC4, uscfCanonD4))
    (hR0 : uscfCountSym5 .rotR c0 = 0) (hP1 : uscfCountSym5 .pulse c0 = 1) (hPe : c0 uscfCanonOppE5 = .pulse) :
    c0 = uscfCanonNMinusCell := by
  obtain ⟨hAa, hBb, hBc, hBd, hNoA, hNoB⟩ := uscf_canonAnchored_extract_spec c0 hHQ
  have hNoR : ∀ i : Fin 24, c0 i ≠ .rotR := fun i hi => by
    unfold uscfCountSym5 uscfCountPred24 at hR0
    have hPos := List.length_pos_of_mem (show i ∈ (List.finRange 24).filter (fun x => c0 x == .rotR) by simp [hi])
    omega
  have hNoP : ∀ i : Fin 24, i ≠ uscfCanonOppE5 → c0 i ≠ .pulse := fun i hi hPi => by
    have hSub : ({uscfCanonOppE5, i} : Finset (Fin 24)) ⊆ Finset.univ.filter (fun x => (c0 x == .pulse) = true) := by
      intro x hx; simp only [Finset.mem_insert, Finset.mem_singleton] at hx
      simp only [Finset.mem_filter, Finset.mem_univ, true_and, beq_iff_eq]; rcases hx with rfl | rfl <;> assumption
    have h2 : ({uscfCanonOppE5, i} : Finset (Fin 24)).card = 2 := by
      rw [Finset.card_insert_of_notMem (by simp [hi.symm]), Finset.card_singleton]
    have hGe : 2 ≤ uscfCountSym5 .pulse c0 := by
      unfold uscfCountSym5; rw [uscf_countPred24_eq_card, ← h2]; exact Finset.card_le_card hSub
    omega
  funext i; unfold uscfCanonNMinusCell
  by_cases hia : i = canonA
  · subst hia; simp [hAa]
  · by_cases hib : i = canonB
    · subst hib; simp [hia, hBb]
    · by_cases hic : i = uscfCanonC4
      · subst hic; simp [hia, hib, hBc]
      · by_cases hid : i = uscfCanonD4
        · subst hid; simp [hia, hib, hic, hBd]
        · by_cases hie : i = uscfCanonOppE5
          · subst hie; simp [hia, hib, hic, hid, hPe]
          · simp only [hia, hib, hic, hid, hie, or_self, ↓reduceIte]
            cases hci : c0 i
            · rfl
            · exact absurd hci (hNoP i hie)
            · exact absurd hci (hNoA i hia)
            · exact absurd hci (hNoB i hib hic hid)
            · exact absurd hci (hNoR i)

private theorem uscf_canonAnchored_nonNMinus_laws (inv : Bool) (c0 : Fin 24 → UscfSym5)
    (hHQ : uscfExtractHandedQuad5 c0 = some (canonA, canonB, uscfCanonC4, uscfCanonD4))
    (hNotNM : ¬ (uscfCountSym5 .rotR c0 = 0 ∧ uscfCountSym5 .pulse c0 = 1 ∧ c0 uscfCanonOppE5 = .pulse)) :
    let out := uscfCanonAnchoredStep inv c0
    uscfExtractHandedQuad5 out = some (canonA, canonB, uscfCanonC4, uscfCanonD4) ∧
    uscfExtractMPlus out = none ∧
    uscfExtractMMinus out = none ∧
    uscfExtractNPlus out = none ∧
    uscfCanonAnchoredStep (!inv) out = c0 := by
  have hNoneOfHQ : ∀ c : Fin 24 → UscfSym5, uscfExtractHandedQuad5 c = some (canonA, canonB, uscfCanonC4, uscfCanonD4) →
      uscfExtractMPlus c = none ∧ uscfExtractMMinus c = none ∧ uscfExtractNPlus c = none := by
    intro c hc
    have hA1 : uscfCountSym5 .ancA c = 1 := by
      unfold uscfExtractHandedQuad5 at hc; split_ifs at hc with hCnt
      simp only [Bool.and_eq_true, beq_iff_eq] at hCnt; exact hCnt.1
    refine ⟨?_, ?_, ?_⟩ <;> simp [uscfExtractMPlus, uscfExtractMMinus, uscfExtractNPlus, hA1]
  have hPresHQ : ∀ (c1 c2 : Fin 24 → UscfSym5),
      uscfExtractHandedQuad5 c1 = some (canonA, canonB, uscfCanonC4, uscfCanonD4) →
      (∀ i : Fin 24, (c2 i == .ancA) = (c1 i == .ancA)) →
      (∀ i : Fin 24, (c2 i == .ancB) = (c1 i == .ancB)) →
      uscfExtractHandedQuad5 c2 = some (canonA, canonB, uscfCanonC4, uscfCanonD4) := by
    intro c1 c2 h1 hA hB
    unfold uscfExtractHandedQuad5 uscfCountSym5 at h1 ⊢
    rw [uscf_countPred24_congr _ _ hA, uscf_countPred24_congr _ _ hB, uscf_uniquePred24_congr _ _ hA]
    split_ifs at h1 ⊢
    cases huA : uscfUniquePred24 (fun i => c1 i == .ancA) with
    | none => rw [huA] at h1; cases h1
    | some a0 =>
      simp only [huA] at h1 ⊢
      rw [uscf_uniquePred24_congr (fun i => c2 i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 0))
            (fun i => c1 i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 0)) (fun i => by rw [hB]),
          uscf_uniquePred24_congr (fun i => c2 i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 1))
            (fun i => c1 i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == 1)) (fun i => by rw [hB]),
          uscf_uniquePred24_congr (fun i => c2 i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == -1))
            (fun i => c1 i == .ancB && (dot4 (d4RootOf i) (d4RootOf a0) == -1)) (fun i => by rw [hB])]
      exact h1
  have hNMFalse : (uscfCountSym5 .rotR c0 == 0 && uscfCountSym5 .pulse c0 == 1 && (c0 uscfCanonOppE5 == .pulse)) = false := by
    rw [Bool.eq_false_iff]; intro h; simp only [Bool.and_eq_true, beq_iff_eq] at h
    exact hNotNM ⟨h.1.1, h.1.2, h.2⟩
  have hCountEqCard : ∀ (s : UscfSym5) (c : Fin 24 → UscfSym5),
      uscfCountSym5 s c = (Finset.univ.filter (fun x : Fin 24 => c x = s)).card := fun s c => by
    unfold uscfCountSym5; rw [uscf_countPred24_eq_card]; apply congrArg Finset.card; ext x; simp
  obtain ⟨hAa, hBb, hBc, hBd, hNoA, hNoB⟩ := uscf_canonAnchored_extract_spec c0 hHQ
  have hDisj : ∀ k : Fin 4,
      uscfPCanon k ≠ uscfUCanon k ∧ uscfPCanon k ≠ uscfDCanon k ∧ uscfUCanon k ≠ uscfDCanon k ∧
      isInP canonA canonB (uscfPCanon k) = true ∧
      isInP canonA canonB (uscfUCanon k) = false ∧ isInP canonA canonB (uscfDCanon k) = false ∧
      isInQ canonA canonB (uscfPCanon k) = false ∧ isInQ canonA canonB (uscfUCanon k) = false ∧
      isInQ canonA canonB (uscfDCanon k) = false ∧
      uscfDCanon k ≠ uscfCanonOppE5 ∧
      uscfPCanon k ≠ canonA ∧ uscfPCanon k ≠ canonB ∧ uscfPCanon k ≠ uscfCanonC4 ∧ uscfPCanon k ≠ uscfCanonD4 ∧
      uscfUCanon k ≠ canonA ∧ uscfUCanon k ≠ canonB ∧ uscfUCanon k ≠ uscfCanonC4 ∧ uscfUCanon k ≠ uscfCanonD4 ∧
      uscfDCanon k ≠ canonA ∧ uscfDCanon k ≠ canonB ∧ uscfDCanon k ≠ uscfCanonC4 ∧ uscfDCanon k ≠ uscfCanonD4 ∧
      (∀ k' : Fin 4, k' ≠ k → uscfPCanon k' ≠ uscfPCanon k ∧ uscfUCanon k' ≠ uscfUCanon k ∧
        uscfDCanon k' ≠ uscfDCanon k ∧ uscfPCanon k' ≠ uscfUCanon k ∧ uscfPCanon k' ≠ uscfDCanon k ∧
        uscfUCanon k' ≠ uscfDCanon k) := by decide
  by_cases hAllR : uscfAllPred24 (fun i => !(c0 i == .rotR) || isInP canonA canonB i) = true
  · by_cases hDPlus : uscfCountSym5 .pulse c0 = 2 ∧
        ((List.finRange 4).any fun k => c0 (uscfPCanon k) == .pulse && c0 (uscfUCanon k) == .pulse) = true
    · obtain ⟨hP2, hAny⟩ := hDPlus
      obtain ⟨k, _, hkCond⟩ := List.any_eq_true.mp hAny
      simp only [Bool.and_eq_true, beq_iff_eq] at hkCond; obtain ⟨hPk, hUk⟩ := hkCond
      have hd := hDisj k
      have hDkEmpty : c0 (uscfDCanon k) = .empty := by
        have hNotP : c0 (uscfDCanon k) ≠ .pulse := fun hPd => by
          have hSub : ({uscfPCanon k, uscfUCanon k, uscfDCanon k} : Finset (Fin 24)) ⊆
              Finset.univ.filter (fun x => c0 x = .pulse) := by
            intro x hx; simp only [Finset.mem_insert, Finset.mem_singleton] at hx
            simp only [Finset.mem_filter, Finset.mem_univ, true_and]; rcases hx with rfl | rfl | rfl <;> assumption
          have h3 : ({uscfPCanon k, uscfUCanon k, uscfDCanon k} : Finset (Fin 24)).card = 3 := by
            rw [Finset.card_insert_of_notMem, Finset.card_insert_of_notMem, Finset.card_singleton]
            · simp [hd.2.2.1]
            · simp [hd.1, hd.2.1]
          have hGe : 3 ≤ uscfCountSym5 .pulse c0 := by rw [hCountEqCard, ← h3]; exact Finset.card_le_card hSub
          omega
        have hNotR : c0 (uscfDCanon k) ≠ .rotR := fun hRd => by
          have hAll := (uscf_allPred24_eq_true_iff _).mp hAllR (uscfDCanon k)
          simp [hRd, hd.2.2.2.2.2.1] at hAll
        cases hc : c0 (uscfDCanon k)
        · rfl
        · exact absurd hc hNotP
        · exact absurd hc (hNoA _ hd.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1)
        · exact absurd hc (hNoB _ hd.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1
            hd.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1 hd.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1)
        · exact absurd hc hNotR
      have hFindK : (List.finRange 4).find? (fun j => c0 (uscfPCanon j) == .pulse && c0 (uscfUCanon j) == .pulse) = some k := by
        cases hf : (List.finRange 4).find? (fun j => c0 (uscfPCanon j) == .pulse && c0 (uscfUCanon j) == .pulse) with
        | none => have := List.find?_eq_none.mp hf k (List.mem_finRange k); simp [hPk, hUk] at this
        | some j =>
          have hj := List.find?_some hf; simp only [Bool.and_eq_true, beq_iff_eq] at hj
          have hjk : j = k := by
            by_contra hne
            have hNeJ := hd.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2 j hne
            have hSub : ({uscfPCanon k, uscfUCanon k, uscfPCanon j} : Finset (Fin 24)) ⊆
                Finset.univ.filter (fun x => c0 x = .pulse) := by
              intro x hx; simp only [Finset.mem_insert, Finset.mem_singleton] at hx
              simp only [Finset.mem_filter, Finset.mem_univ, true_and]
              rcases hx with rfl | rfl | rfl; exact hPk; exact hUk; exact hj.1
            have h3 : ({uscfPCanon k, uscfUCanon k, uscfPCanon j} : Finset (Fin 24)).card = 3 := by
              rw [Finset.card_insert_of_notMem, Finset.card_insert_of_notMem, Finset.card_singleton]
              · simp [hNeJ.2.2.2.1.symm]
              · simp [hd.1, hNeJ.1.symm]
            have hGe : 3 ≤ uscfCountSym5 .pulse c0 := by rw [hCountEqCard, ← h3]; exact Finset.card_le_card hSub
            omega
          rw [hjk]
      set out : Fin 24 → UscfSym5 :=
        fun i => if i = uscfPCanon k then .rotR else if i = uscfUCanon k then .empty
                 else if i = uscfDCanon k then .pulse else c0 i
      have hOutEq : uscfCanonAnchoredStep inv c0 = out := by
        unfold uscfCanonAnchoredStep; simp [hAllR, hP2, hAny, hFindK, out]
      have hHQOut : uscfExtractHandedQuad5 out = some (canonA, canonB, uscfCanonC4, uscfCanonD4) := by
        apply hPresHQ c0 out hHQ
        · intro i; dsimp only [out]; split_ifs with h1 h2 h3
          · subst h1; simp [hPk]
          · subst h2; simp [hUk]
          · subst h3; simp [hDkEmpty]
          · rfl
        · intro i; dsimp only [out]; split_ifs with h1 h2 h3
          · subst h1; simp [hPk]
          · subst h2; simp [hUk]
          · subst h3; simp [hDkEmpty]
          · rfl
      have hOutP1 : uscfCountSym5 .pulse out = 1 := by
        have hEqSet : Finset.univ.filter (fun x : Fin 24 => out x = .pulse) = {uscfDCanon k} := by
          ext x; simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_singleton, out]
          constructor
          · intro hx; by_contra hxne
            have hxp : x ≠ uscfPCanon k := fun h => by simp [h] at hx
            have hxu : x ≠ uscfUCanon k := fun h => by simp [h, hd.1.symm] at hx
            simp [hxp, hxu, hxne] at hx
            have hSub : ({uscfPCanon k, uscfUCanon k, x} : Finset (Fin 24)) ⊆
                Finset.univ.filter (fun y => c0 y = .pulse) := by
              intro y hy; simp only [Finset.mem_insert, Finset.mem_singleton] at hy
              simp only [Finset.mem_filter, Finset.mem_univ, true_and]; rcases hy with rfl | rfl | rfl <;> assumption
            have h3 : ({uscfPCanon k, uscfUCanon k, x} : Finset (Fin 24)).card = 3 := by
              rw [Finset.card_insert_of_notMem, Finset.card_insert_of_notMem, Finset.card_singleton]
              · simp [hxu.symm]
              · simp [hd.1, hxp.symm]
            have hGe : 3 ≤ uscfCountSym5 .pulse c0 := by rw [hCountEqCard, ← h3]; exact Finset.card_le_card hSub
            omega
          · intro hx; subst hx; simp [hd.2.1.symm, hd.2.2.1.symm]
        rw [hCountEqCard, hEqSet, Finset.card_singleton]
      have hOutRPos : uscfCountSym5 .rotR out ≠ 0 := by
        intro h0; unfold uscfCountSym5 uscfCountPred24 at h0
        have := List.length_pos_of_mem (show uscfPCanon k ∈ (List.finRange 24).filter (fun x => out x == .rotR) by simp [out])
        omega
      have hOutAllR : uscfAllPred24 (fun i => !(out i == .rotR) || isInP canonA canonB i) = true := by
        rw [uscf_allPred24_eq_true_iff]; intro i; dsimp only [out]
        split_ifs with h1 h2 h3
        · subst h1; simp [hd.2.2.2.1]
        · simp
        · simp
        · exact (uscf_allPred24_eq_true_iff _).mp hAllR i
      have hOutAnyD : ((List.finRange 4).any fun j => out (uscfPCanon j) == .rotR && out (uscfDCanon j) == .pulse) = true :=
        List.any_eq_true.mpr ⟨k, List.mem_finRange k, by simp [out, hd.2.1.symm, hd.2.2.1.symm]⟩
      have hOutFindD : (List.finRange 4).find? (fun j => out (uscfPCanon j) == .rotR && out (uscfDCanon j) == .pulse) = some k := by
        cases hf : (List.finRange 4).find? (fun j => out (uscfPCanon j) == .rotR && out (uscfDCanon j) == .pulse) with
        | none => have := List.find?_eq_none.mp hf k (List.mem_finRange k); simp [out, hd.2.1.symm, hd.2.2.1.symm] at this
        | some j =>
          have hj := List.find?_some hf; simp only [Bool.and_eq_true, beq_iff_eq] at hj
          have hjk : j = k := by
            by_contra hne
            have hNeJ := hd.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2 j hne
            have hSub : ({uscfDCanon k, uscfDCanon j} : Finset (Fin 24)) ⊆
                Finset.univ.filter (fun x => out x = .pulse) := by
              intro x hx; simp only [Finset.mem_insert, Finset.mem_singleton] at hx
              simp only [Finset.mem_filter, Finset.mem_univ, true_and]; rcases hx with rfl | rfl
              · simp [out, hd.2.1.symm, hd.2.2.1.symm]
              · exact hj.2
            have h2 : ({uscfDCanon k, uscfDCanon j} : Finset (Fin 24)).card = 2 := by
              rw [Finset.card_insert_of_notMem (by simp [hNeJ.2.2.1.symm]), Finset.card_singleton]
            have hGe : 2 ≤ uscfCountSym5 .pulse out := by rw [hCountEqCard, ← h2]; exact Finset.card_le_card hSub
            omega
          rw [hjk]
      rw [hOutEq]
      refine ⟨hHQOut, (hNoneOfHQ out hHQOut).1, (hNoneOfHQ out hHQOut).2.1, (hNoneOfHQ out hHQOut).2.2, ?_⟩
      unfold uscfCanonAnchoredStep
      simp only [beq_eq_false_iff_ne.mpr hOutRPos, Bool.false_and, Bool.false_eq_true, ↓reduceIte,
        hOutAllR, hOutP1, show (1 == 2) = false by decide, beq_self_eq_true, Bool.true_and, hOutAnyD, hOutFindD]
      funext i; dsimp only [out]
      by_cases h1 : i = uscfPCanon k
      · subst h1; simp [hPk]
      · by_cases h2 : i = uscfDCanon k
        · subst h2; simp [h1, hDkEmpty]
        · by_cases h3 : i = uscfUCanon k
          · subst h3; simp [h1, h2, hUk]
          · simp [h1, h2, h3]
    · by_cases hDMinus : uscfCountSym5 .pulse c0 = 1 ∧
          ((List.finRange 4).any fun k => c0 (uscfPCanon k) == .rotR && c0 (uscfDCanon k) == .pulse) = true
      · obtain ⟨hP1, hAny⟩ := hDMinus
        obtain ⟨k, _, hkCond⟩ := List.any_eq_true.mp hAny
        simp only [Bool.and_eq_true, beq_iff_eq] at hkCond; obtain ⟨hRk, hDk⟩ := hkCond
        have hd := hDisj k
        have hUkEmpty : c0 (uscfUCanon k) = .empty := by
          have hNotP : c0 (uscfUCanon k) ≠ .pulse := fun hPu => by
            have hSub : ({uscfDCanon k, uscfUCanon k} : Finset (Fin 24)) ⊆
                Finset.univ.filter (fun x => c0 x = .pulse) := by
              intro x hx; simp only [Finset.mem_insert, Finset.mem_singleton] at hx
              simp only [Finset.mem_filter, Finset.mem_univ, true_and]; rcases hx with rfl | rfl <;> assumption
            have h2 : ({uscfDCanon k, uscfUCanon k} : Finset (Fin 24)).card = 2 := by
              rw [Finset.card_insert_of_notMem (by simp [hd.2.2.1.symm]), Finset.card_singleton]
            have hGe : 2 ≤ uscfCountSym5 .pulse c0 := by rw [hCountEqCard, ← h2]; exact Finset.card_le_card hSub
            omega
          have hNotR : c0 (uscfUCanon k) ≠ .rotR := fun hRu => by
            have hAll := (uscf_allPred24_eq_true_iff _).mp hAllR (uscfUCanon k)
            simp [hRu, hd.2.2.2.2.1] at hAll
          cases hc : c0 (uscfUCanon k)
          · rfl
          · exact absurd hc hNotP
          · exact absurd hc (hNoA _ hd.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1)
          · exact absurd hc (hNoB _ hd.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1
              hd.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1 hd.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1)
          · exact absurd hc hNotR
        have hFindK : (List.finRange 4).find? (fun j => c0 (uscfPCanon j) == .rotR && c0 (uscfDCanon j) == .pulse) = some k := by
          cases hf : (List.finRange 4).find? (fun j => c0 (uscfPCanon j) == .rotR && c0 (uscfDCanon j) == .pulse) with
          | none => have := List.find?_eq_none.mp hf k (List.mem_finRange k); simp [hRk, hDk] at this
          | some j =>
            have hj := List.find?_some hf; simp only [Bool.and_eq_true, beq_iff_eq] at hj
            have hjk : j = k := by
              by_contra hne
              have hNeJ := hd.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2 j hne
              have hSub : ({uscfDCanon k, uscfDCanon j} : Finset (Fin 24)) ⊆
                  Finset.univ.filter (fun x => c0 x = .pulse) := by
                intro x hx; simp only [Finset.mem_insert, Finset.mem_singleton] at hx
                simp only [Finset.mem_filter, Finset.mem_univ, true_and]; rcases hx with rfl | rfl
                · exact hDk
                · exact hj.2
              have h2 : ({uscfDCanon k, uscfDCanon j} : Finset (Fin 24)).card = 2 := by
                rw [Finset.card_insert_of_notMem (by simp [hNeJ.2.2.1.symm]), Finset.card_singleton]
              have hGe : 2 ≤ uscfCountSym5 .pulse c0 := by rw [hCountEqCard, ← h2]; exact Finset.card_le_card hSub
              omega
            rw [hjk]
        set out : Fin 24 → UscfSym5 :=
          fun i => if i = uscfPCanon k then .pulse else if i = uscfDCanon k then .empty
                   else if i = uscfUCanon k then .pulse else c0 i
        have hOutEq : uscfCanonAnchoredStep inv c0 = out := by
          unfold uscfCanonAnchoredStep; dsimp only; rw [hNMFalse]; simp [hAllR, hP1, hAny, hFindK, out]
        have hHQOut : uscfExtractHandedQuad5 out = some (canonA, canonB, uscfCanonC4, uscfCanonD4) := by
          apply hPresHQ c0 out hHQ
          · intro i; dsimp only [out]; split_ifs with h1 h2 h3
            · subst h1; simp [hRk]
            · subst h2; simp [hDk]
            · subst h3; simp [hUkEmpty]
            · rfl
          · intro i; dsimp only [out]; split_ifs with h1 h2 h3
            · subst h1; simp [hRk]
            · subst h2; simp [hDk]
            · subst h3; simp [hUkEmpty]
            · rfl
        have hOutP2 : uscfCountSym5 .pulse out = 2 := by
          have hEqSet : Finset.univ.filter (fun x : Fin 24 => out x = .pulse) = {uscfPCanon k, uscfUCanon k} := by
            ext x; simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_insert, Finset.mem_singleton, out]
            constructor
            · intro hx
              by_cases hxp : x = uscfPCanon k
              · exact Or.inl hxp
              · by_cases hxu : x = uscfUCanon k
                · exact Or.inr hxu
                · exfalso
                  have hxd : x ≠ uscfDCanon k := fun h => by simp [h, hd.2.1.symm] at hx
                  simp [hxp, hxd, hxu] at hx
                  have hSub : ({uscfDCanon k, x} : Finset (Fin 24)) ⊆
                      Finset.univ.filter (fun y => c0 y = .pulse) := by
                    intro y hy; simp only [Finset.mem_insert, Finset.mem_singleton] at hy
                    simp only [Finset.mem_filter, Finset.mem_univ, true_and]; rcases hy with rfl | rfl <;> assumption
                  have h2 : ({uscfDCanon k, x} : Finset (Fin 24)).card = 2 := by
                    rw [Finset.card_insert_of_notMem (by simp [hxd.symm]), Finset.card_singleton]
                  have hGe : 2 ≤ uscfCountSym5 .pulse c0 := by rw [hCountEqCard, ← h2]; exact Finset.card_le_card hSub
                  omega
            · rintro (rfl | rfl)
              · simp
              · simp [hd.1.symm, hd.2.2.1]
          rw [hCountEqCard, hEqSet, Finset.card_insert_of_notMem (by simp [hd.1]), Finset.card_singleton]
        have hOutAllR : uscfAllPred24 (fun i => !(out i == .rotR) || isInP canonA canonB i) = true := by
          rw [uscf_allPred24_eq_true_iff]; intro i; dsimp only [out]
          split_ifs with h1 h2 h3
          · simp
          · simp
          · simp
          · exact (uscf_allPred24_eq_true_iff _).mp hAllR i
        have hOutAnyU : ((List.finRange 4).any fun j => out (uscfPCanon j) == .pulse && out (uscfUCanon j) == .pulse) = true :=
          List.any_eq_true.mpr ⟨k, List.mem_finRange k, by simp [out, hd.1.symm, hd.2.2.1]⟩
        have hOutFindU : (List.finRange 4).find? (fun j => out (uscfPCanon j) == .pulse && out (uscfUCanon j) == .pulse) = some k := by
          cases hf : (List.finRange 4).find? (fun j => out (uscfPCanon j) == .pulse && out (uscfUCanon j) == .pulse) with
          | none => have := List.find?_eq_none.mp hf k (List.mem_finRange k); simp [out, hd.1.symm, hd.2.2.1] at this
          | some j =>
            have hj := List.find?_some hf; simp only [Bool.and_eq_true, beq_iff_eq] at hj
            have hjk : j = k := by
              by_contra hne
              have hNeJ := hd.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2 j hne
              have hSub : ({uscfPCanon k, uscfUCanon k, uscfPCanon j} : Finset (Fin 24)) ⊆
                  Finset.univ.filter (fun x => out x = .pulse) := by
                intro x hx; simp only [Finset.mem_insert, Finset.mem_singleton] at hx
                simp only [Finset.mem_filter, Finset.mem_univ, true_and]
                rcases hx with rfl | rfl | rfl
                · simp [out]
                · simp [out, hd.1.symm, hd.2.2.1]
                · exact hj.1
              have h3 : ({uscfPCanon k, uscfUCanon k, uscfPCanon j} : Finset (Fin 24)).card = 3 := by
                rw [Finset.card_insert_of_notMem, Finset.card_insert_of_notMem, Finset.card_singleton]
                · simp [hNeJ.2.2.2.1.symm]
                · simp [hd.1, hNeJ.1.symm]
              have hGe : 3 ≤ uscfCountSym5 .pulse out := by rw [hCountEqCard, ← h3]; exact Finset.card_le_card hSub
              omega
            rw [hjk]
        rw [hOutEq]
        refine ⟨hHQOut, (hNoneOfHQ out hHQOut).1, (hNoneOfHQ out hHQOut).2.1, (hNoneOfHQ out hHQOut).2.2, ?_⟩
        unfold uscfCanonAnchoredStep
        simp only [hOutP2, show (2 == 1) = false by decide, Bool.and_false, Bool.false_and,
          Bool.false_eq_true, ↓reduceIte, hOutAllR, beq_self_eq_true, Bool.true_and, hOutAnyU, hOutFindU]
        funext i; dsimp only [out]
        by_cases h1 : i = uscfPCanon k
        · subst h1; simp [hRk]
        · by_cases h2 : i = uscfUCanon k
          · subst h2; simp [h1, hUkEmpty]
          · by_cases h3 : i = uscfDCanon k
            · subst h3; simp [h1, h2, hDk]
            · simp [h1, h2, h3]
      · have hDPF : (uscfCountSym5 .pulse c0 == 2 &&
            ((List.finRange 4).any fun k => c0 (uscfPCanon k) == .pulse && c0 (uscfUCanon k) == .pulse)) = false := by
          cases h1 : (uscfCountSym5 .pulse c0 == 2) <;>
            cases h2 : ((List.finRange 4).any fun k => c0 (uscfPCanon k) == .pulse && c0 (uscfUCanon k) == .pulse) <;>
            simp at h1 h2 ⊢
          exact hDPlus ⟨h1, List.any_eq_true.mpr (by rcases h2 with ⟨k, hk⟩; exact ⟨k, List.mem_finRange k, by simp [hk]⟩)⟩
        have hDMF : (uscfCountSym5 .pulse c0 == 1 &&
            ((List.finRange 4).any fun k => c0 (uscfPCanon k) == .rotR && c0 (uscfDCanon k) == .pulse)) = false := by
          cases h1 : (uscfCountSym5 .pulse c0 == 1) <;>
            cases h2 : ((List.finRange 4).any fun k => c0 (uscfPCanon k) == .rotR && c0 (uscfDCanon k) == .pulse) <;>
            simp at h1 h2 ⊢
          exact hDMinus ⟨h1, List.any_eq_true.mpr (by rcases h2 with ⟨k, hk⟩; exact ⟨k, List.mem_finRange k, by simp [hk]⟩)⟩
        by_cases hAllP : uscfAllPred24 (fun i => !(c0 i == .pulse) || isInQ canonA canonB i) = true
        · have hPermLaw : ∀ (e : Fin 24 ≃ Fin 24),
              (∀ i, isInQ canonA canonB (e i) = isInQ canonA canonB i) →
              (∀ i, isInP canonA canonB (e i) = isInP canonA canonB i) →
              (∀ i, isInQ canonA canonB i = false → isInP canonA canonB i = false → e i = i) →
              let out : Fin 24 → UscfSym5 := fun i => c0 (e i)
              uscfExtractHandedQuad5 out = some (canonA, canonB, uscfCanonC4, uscfCanonD4) ∧
              uscfCountSym5 .rotR out = uscfCountSym5 .rotR c0 ∧
              uscfCountSym5 .pulse out = uscfCountSym5 .pulse c0 ∧
              out uscfCanonOppE5 ≠ .pulse ∧
              uscfAllPred24 (fun i => !(out i == .rotR) || isInP canonA canonB i) = true ∧
              uscfAllPred24 (fun i => !(out i == .pulse) || isInQ canonA canonB i) = true ∧
              ((List.finRange 4).any fun k => out (uscfPCanon k) == .pulse && out (uscfUCanon k) == .pulse) = false ∧
              ((List.finRange 4).any fun k => out (uscfPCanon k) == .rotR && out (uscfDCanon k) == .pulse) = false := by
            intro e heQ heP heOut
            have hFixOut : ∀ x, isInQ canonA canonB x = false → isInP canonA canonB x = false → c0 (e x) = c0 x :=
              fun x hq hp => by rw [heOut x hq hp]
            have hAllP' : uscfAllPred24 (fun i => !(c0 (e i) == .pulse) || isInQ canonA canonB i) = true := by
              rw [uscf_allPred24_eq_true_iff]; intro i
              have h := (uscf_allPred24_eq_true_iff _).mp hAllP (e i); rw [heQ i] at h; exact h
            have hAllR' : uscfAllPred24 (fun i => !(c0 (e i) == .rotR) || isInP canonA canonB i) = true := by
              rw [uscf_allPred24_eq_true_iff]; intro i
              have h := (uscf_allPred24_eq_true_iff _).mp hAllR (e i); rw [heP i] at h; exact h
            have hHQ' : uscfExtractHandedQuad5 (fun i => c0 (e i)) = some (canonA, canonB, uscfCanonC4, uscfCanonD4) := by
              apply hPresHQ c0 (fun i => c0 (e i)) hHQ
              · intro i
                by_cases hq : isInQ canonA canonB i = true
                · have h1 : c0 i ≠ .ancA := fun ha => hNoA i ((show ∀ x, isInQ canonA canonB x = true → x ≠ canonA by decide) i hq) ha
                  have h2 : c0 (e i) ≠ .ancA := fun ha => hNoA (e i) ((show ∀ x, isInQ canonA canonB x = true → x ≠ canonA by decide) (e i) ((heQ i).trans hq)) ha
                  simp [h1, h2]
                · by_cases hp : isInP canonA canonB i = true
                  · have h1 : c0 i ≠ .ancA := fun ha => hNoA i ((show ∀ x, isInP canonA canonB x = true → x ≠ canonA by decide) i hp) ha
                    have h2 : c0 (e i) ≠ .ancA := fun ha => hNoA (e i) ((show ∀ x, isInP canonA canonB x = true → x ≠ canonA by decide) (e i) ((heP i).trans hp)) ha
                    simp [h1, h2]
                  · rw [hFixOut i (Bool.eq_false_iff.mpr hq) (Bool.eq_false_iff.mpr hp)]
              · intro i
                by_cases hq : isInQ canonA canonB i = true
                · have h1 : c0 i ≠ .ancB := fun hb => by
                    have hi := (show ∀ x, isInQ canonA canonB x = true → x ≠ canonB ∧ x ≠ uscfCanonC4 ∧ x ≠ uscfCanonD4 by decide) i hq
                    exact hNoB i hi.1 hi.2.1 hi.2.2 hb
                  have h2 : c0 (e i) ≠ .ancB := fun hb => by
                    have hi := (show ∀ x, isInQ canonA canonB x = true → x ≠ canonB ∧ x ≠ uscfCanonC4 ∧ x ≠ uscfCanonD4 by decide) (e i) ((heQ i).trans hq)
                    exact hNoB (e i) hi.1 hi.2.1 hi.2.2 hb
                  simp [h1, h2]
                · by_cases hp : isInP canonA canonB i = true
                  · have h1 : c0 i ≠ .ancB := fun hb => by
                      have hi := (show ∀ x, isInP canonA canonB x = true → x ≠ canonB ∧ x ≠ uscfCanonC4 ∧ x ≠ uscfCanonD4 by decide) i hp
                      exact hNoB i hi.1 hi.2.1 hi.2.2 hb
                    have h2 : c0 (e i) ≠ .ancB := fun hb => by
                      have hi := (show ∀ x, isInP canonA canonB x = true → x ≠ canonB ∧ x ≠ uscfCanonC4 ∧ x ≠ uscfCanonD4 by decide) (e i) ((heP i).trans hp)
                      exact hNoB (e i) hi.1 hi.2.1 hi.2.2 hb
                    simp [h1, h2]
                  · rw [hFixOut i (Bool.eq_false_iff.mpr hq) (Bool.eq_false_iff.mpr hp)]
            have hNoE : c0 (e uscfCanonOppE5) ≠ .pulse := fun hpe => by
              have h := (uscf_allPred24_eq_true_iff _).mp hAllP' uscfCanonOppE5
              simp [hpe, show isInQ canonA canonB uscfCanonOppE5 = false by decide] at h
            have hNoDU : ((List.finRange 4).any fun k => c0 (e (uscfPCanon k)) == .pulse && c0 (e (uscfUCanon k)) == .pulse) = false := by
              rw [Bool.eq_false_iff]; intro ha; obtain ⟨k, _, hk⟩ := List.any_eq_true.mp ha
              simp only [Bool.and_eq_true, beq_iff_eq] at hk
              have h := (uscf_allPred24_eq_true_iff _).mp hAllP' (uscfPCanon k)
              simp [hk.1, (hDisj k).2.2.2.2.2.2.1] at h
            have hNoDD : ((List.finRange 4).any fun k => c0 (e (uscfPCanon k)) == .rotR && c0 (e (uscfDCanon k)) == .pulse) = false := by
              rw [Bool.eq_false_iff]; intro ha; obtain ⟨k, _, hk⟩ := List.any_eq_true.mp ha
              simp only [Bool.and_eq_true, beq_iff_eq] at hk
              have h := (uscf_allPred24_eq_true_iff _).mp hAllP' (uscfDCanon k)
              simp [hk.2, (hDisj k).2.2.2.2.2.2.2.2.1] at h
            exact ⟨hHQ', uscf_countPred24_comp_equiv e (fun i => c0 i == .rotR),
              uscf_countPred24_comp_equiv e (fun i => c0 i == .pulse),
              hNoE, hAllR', hAllP', hNoDU, hNoDD⟩
          have hRQ2Inv : (∀ i, isInQ canonA canonB (uscfCanonRotQ2Equiv.symm i) = isInQ canonA canonB i) ∧
              (∀ i, isInP canonA canonB (uscfCanonRotQ2Equiv.symm i) = isInP canonA canonB i) ∧
              (∀ i, isInQ canonA canonB i = false → isInP canonA canonB i = false → uscfCanonRotQ2Equiv.symm i = i) := by decide
          have hRQFwd : (∀ i, isInQ canonA canonB (uscfCanonRotQEquiv i) = isInQ canonA canonB i) ∧
              (∀ i, isInP canonA canonB (uscfCanonRotQEquiv i) = isInP canonA canonB i) ∧
              (∀ i, isInQ canonA canonB i = false → isInP canonA canonB i = false → uscfCanonRotQEquiv i = i) := by decide
          have hRQInv : (∀ i, isInQ canonA canonB (uscfCanonRotQEquiv.symm i) = isInQ canonA canonB i) ∧
              (∀ i, isInP canonA canonB (uscfCanonRotQEquiv.symm i) = isInP canonA canonB i) ∧
              (∀ i, isInQ canonA canonB i = false → isInP canonA canonB i = false → uscfCanonRotQEquiv.symm i = i) := by decide
          have hRQPFwd : (∀ i, isInQ canonA canonB (uscfCanonRotQPEquiv i) = isInQ canonA canonB i) ∧
              (∀ i, isInP canonA canonB (uscfCanonRotQPEquiv i) = isInP canonA canonB i) ∧
              (∀ i, isInQ canonA canonB i = false → isInP canonA canonB i = false → uscfCanonRotQPEquiv i = i) := by decide
          have hRQPInv : (∀ i, isInQ canonA canonB (uscfCanonRotQPEquiv.symm i) = isInQ canonA canonB i) ∧
              (∀ i, isInP canonA canonB (uscfCanonRotQPEquiv.symm i) = isInP canonA canonB i) ∧
              (∀ i, isInQ canonA canonB i = false → isInP canonA canonB i = false → uscfCanonRotQPEquiv.symm i = i) := by decide
          by_cases hR0 : uscfCountSym5 .rotR c0 = 0
          · have hL := hPermLaw uscfCanonRotQ2Equiv.symm hRQ2Inv.1 hRQ2Inv.2.1 hRQ2Inv.2.2
            have hOutEq : uscfCanonAnchoredStep inv c0 = fun i => c0 (uscfCanonRotQ2Equiv.symm i) := by
              unfold uscfCanonAnchoredStep; dsimp only; rw [hNMFalse]; simp [hAllR, hDPF, hDMF, hAllP, hR0]
            rw [hOutEq]
            refine ⟨hL.1, (hNoneOfHQ _ hL.1).1, (hNoneOfHQ _ hL.1).2.1, (hNoneOfHQ _ hL.1).2.2, ?_⟩
            unfold uscfCanonAnchoredStep
            simp only [hL.2.1, hL.2.2.1, beq_eq_false_iff_ne.mpr hL.2.2.2.1, Bool.and_false,
              Bool.false_eq_true, ↓reduceIte, hL.2.2.2.2.1, hL.2.2.2.2.2.1,
              hL.2.2.2.2.2.2.1, hL.2.2.2.2.2.2.2, hR0, beq_self_eq_true]
            funext i
            exact congrArg c0 ((show ∀ x : Fin 24, uscfCanonRotQ2Equiv.symm (uscfCanonRotQ2Equiv.symm x) = x by decide) i)
          · by_cases hR4 : uscfCountSym5 .rotR c0 = 4
            · cases inv with
              | false =>
                have hL := hPermLaw uscfCanonRotQEquiv.symm hRQInv.1 hRQInv.2.1 hRQInv.2.2
                have hOutEq : uscfCanonAnchoredStep false c0 = fun i => c0 (uscfCanonRotQEquiv.symm i) := by
                  unfold uscfCanonAnchoredStep; dsimp only; rw [hNMFalse, hAllR, hDPF, hDMF, hAllP]; simp [hR4]
                rw [hOutEq]
                refine ⟨hL.1, (hNoneOfHQ _ hL.1).1, (hNoneOfHQ _ hL.1).2.1, (hNoneOfHQ _ hL.1).2.2, ?_⟩
                unfold uscfCanonAnchoredStep
                simp only [hL.2.1, hL.2.2.1, beq_eq_false_iff_ne.mpr hL.2.2.2.1, Bool.and_false,
                  Bool.false_eq_true, ↓reduceIte, hL.2.2.2.2.1, hL.2.2.2.2.2.1,
                  hL.2.2.2.2.2.2.1, hL.2.2.2.2.2.2.2, hR4, show (4 == 0) = false by decide,
                  beq_self_eq_true, Bool.not_false]
                funext i; exact congrArg c0 (uscfCanonRotQEquiv.symm_apply_apply i)
              | true =>
                have hL := hPermLaw uscfCanonRotQEquiv hRQFwd.1 hRQFwd.2.1 hRQFwd.2.2
                have hOutEq : uscfCanonAnchoredStep true c0 = fun i => c0 (uscfCanonRotQEquiv i) := by
                  unfold uscfCanonAnchoredStep; dsimp only; rw [hNMFalse, hAllR, hDPF, hDMF, hAllP]; simp [hR4]
                rw [hOutEq]
                refine ⟨hL.1, (hNoneOfHQ _ hL.1).1, (hNoneOfHQ _ hL.1).2.1, (hNoneOfHQ _ hL.1).2.2, ?_⟩
                unfold uscfCanonAnchoredStep
                simp only [hL.2.1, hL.2.2.1, beq_eq_false_iff_ne.mpr hL.2.2.2.1, Bool.and_false,
                  Bool.false_eq_true, ↓reduceIte, hL.2.2.2.2.1, hL.2.2.2.2.2.1,
                  hL.2.2.2.2.2.2.1, hL.2.2.2.2.2.2.2, hR4, show (4 == 0) = false by decide,
                  beq_self_eq_true, Bool.not_true]
                funext i; exact congrArg c0 (uscfCanonRotQEquiv.apply_symm_apply i)
            · by_cases hR1P1 : uscfCountSym5 .rotR c0 = 1 ∧ uscfCountSym5 .pulse c0 = 1
              · obtain ⟨hR1, hP1⟩ := hR1P1
                cases hUp : uscfUniquePred24 (fun i => isInP canonA canonB i && (c0 i == .rotR)) with
                | none =>
                  have hOutEq : uscfCanonAnchoredStep inv c0 = c0 := by
                    unfold uscfCanonAnchoredStep; dsimp only; rw [hNMFalse, hAllR, hDPF, hDMF, hAllP]; simp [hR1, hP1, hUp]
                  rw [hOutEq]
                  refine ⟨hHQ, (hNoneOfHQ _ hHQ).1, (hNoneOfHQ _ hHQ).2.1, (hNoneOfHQ _ hHQ).2.2, ?_⟩
                  unfold uscfCanonAnchoredStep; dsimp only; rw [hNMFalse, hAllR, hDPF, hDMF, hAllP]; simp [hR1, hP1, hUp]
                | some pBar =>
                  cases hUq : uscfUniquePred24 (fun i => isInQ canonA canonB i && (c0 i == .pulse)) with
                  | none =>
                    have hOutEq : uscfCanonAnchoredStep inv c0 = c0 := by
                      unfold uscfCanonAnchoredStep; dsimp only; rw [hNMFalse, hAllR, hDPF, hDMF, hAllP]; simp [hR1, hP1, hUp, hUq]
                    rw [hOutEq]
                    refine ⟨hHQ, (hNoneOfHQ _ hHQ).1, (hNoneOfHQ _ hHQ).2.1, (hNoneOfHQ _ hHQ).2.2, ?_⟩
                    unfold uscfCanonAnchoredStep; dsimp only; rw [hNMFalse, hAllR, hDPF, hDMF, hAllP]; simp [hR1, hP1, hUp, hUq]
                  | some qIn =>
                    by_cases hPerp : isPerpQ canonA canonB pBar qIn = true
                    · have hPerpPres : ∀ (p q : Fin 24),
                          isPerpQ canonA canonB (uscfCanonRotQPEquiv p) (uscfCanonRotQPEquiv q) = isPerpQ canonA canonB p q ∧
                          isPerpQ canonA canonB (uscfCanonRotQPEquiv.symm p) (uscfCanonRotQPEquiv.symm q) = isPerpQ canonA canonB p q := by
                        decide +kernel
                      cases inv with
                      | false =>
                        have hL := hPermLaw uscfCanonRotQPEquiv.symm hRQPInv.1 hRQPInv.2.1 hRQPInv.2.2
                        have hOutEq : uscfCanonAnchoredStep false c0 = fun i => c0 (uscfCanonRotQPEquiv.symm i) := by
                          unfold uscfCanonAnchoredStep; dsimp only; rw [hNMFalse, hAllR, hDPF, hDMF, hAllP]; simp [hR1, hP1, hUp, hUq, hPerp]
                        have hUp' : uscfUniquePred24 (fun i => isInP canonA canonB i && (c0 (uscfCanonRotQPEquiv.symm i) == .rotR)) =
                            some (uscfCanonRotQPEquiv pBar) := by
                          rw [uscf_uniquePred24_congr _
                                (fun i => isInP canonA canonB (uscfCanonRotQPEquiv.symm i) && (c0 (uscfCanonRotQPEquiv.symm i) == .rotR))
                                (fun i => by rw [hRQPInv.2.1])]
                          simpa [hUp] using uscf_uniquePred24_comp_equiv uscfCanonRotQPEquiv (fun i => isInP canonA canonB i && (c0 i == .rotR))
                        have hUq' : uscfUniquePred24 (fun i => isInQ canonA canonB i && (c0 (uscfCanonRotQPEquiv.symm i) == .pulse)) =
                            some (uscfCanonRotQPEquiv qIn) := by
                          rw [uscf_uniquePred24_congr _
                                (fun i => isInQ canonA canonB (uscfCanonRotQPEquiv.symm i) && (c0 (uscfCanonRotQPEquiv.symm i) == .pulse))
                                (fun i => by rw [hRQPInv.1])]
                          simpa [hUq] using uscf_uniquePred24_comp_equiv uscfCanonRotQPEquiv (fun i => isInQ canonA canonB i && (c0 i == .pulse))
                        rw [hOutEq]
                        refine ⟨hL.1, (hNoneOfHQ _ hL.1).1, (hNoneOfHQ _ hL.1).2.1, (hNoneOfHQ _ hL.1).2.2, ?_⟩
                        unfold uscfCanonAnchoredStep
                        simp only [hL.2.1, hL.2.2.1, beq_eq_false_iff_ne.mpr hL.2.2.2.1, Bool.and_false,
                          Bool.false_eq_true, ↓reduceIte, hL.2.2.2.2.1, hL.2.2.2.2.2.1,
                          hL.2.2.2.2.2.2.1, hL.2.2.2.2.2.2.2, hR1, hP1,
                          show (1 == 0) = false by decide, show (1 == 4) = false by decide,
                          show (1 == 2) = false by decide, beq_self_eq_true, Bool.true_and,
                          hUp', hUq', (hPerpPres pBar qIn).1, hPerp, Bool.not_false]
                        funext i; exact congrArg c0 (uscfCanonRotQPEquiv.symm_apply_apply i)
                      | true =>
                        have hL := hPermLaw uscfCanonRotQPEquiv hRQPFwd.1 hRQPFwd.2.1 hRQPFwd.2.2
                        have hOutEq : uscfCanonAnchoredStep true c0 = fun i => c0 (uscfCanonRotQPEquiv i) := by
                          unfold uscfCanonAnchoredStep; dsimp only; rw [hNMFalse, hAllR, hDPF, hDMF, hAllP]; simp [hR1, hP1, hUp, hUq, hPerp]
                        have hUp' : uscfUniquePred24 (fun i => isInP canonA canonB i && (c0 (uscfCanonRotQPEquiv i) == .rotR)) =
                            some (uscfCanonRotQPEquiv.symm pBar) := by
                          rw [uscf_uniquePred24_congr _
                                (fun i => isInP canonA canonB (uscfCanonRotQPEquiv i) && (c0 (uscfCanonRotQPEquiv i) == .rotR))
                                (fun i => by rw [hRQPFwd.2.1])]
                          simpa [hUp] using uscf_uniquePred24_comp_equiv_fwd uscfCanonRotQPEquiv (fun i => isInP canonA canonB i && (c0 i == .rotR))
                        have hUq' : uscfUniquePred24 (fun i => isInQ canonA canonB i && (c0 (uscfCanonRotQPEquiv i) == .pulse)) =
                            some (uscfCanonRotQPEquiv.symm qIn) := by
                          rw [uscf_uniquePred24_congr _
                                (fun i => isInQ canonA canonB (uscfCanonRotQPEquiv i) && (c0 (uscfCanonRotQPEquiv i) == .pulse))
                                (fun i => by rw [hRQPFwd.1])]
                          simpa [hUq] using uscf_uniquePred24_comp_equiv_fwd uscfCanonRotQPEquiv (fun i => isInQ canonA canonB i && (c0 i == .pulse))
                        rw [hOutEq]
                        refine ⟨hL.1, (hNoneOfHQ _ hL.1).1, (hNoneOfHQ _ hL.1).2.1, (hNoneOfHQ _ hL.1).2.2, ?_⟩
                        unfold uscfCanonAnchoredStep
                        simp only [hL.2.1, hL.2.2.1, beq_eq_false_iff_ne.mpr hL.2.2.2.1, Bool.and_false,
                          Bool.false_eq_true, ↓reduceIte, hL.2.2.2.2.1, hL.2.2.2.2.2.1,
                          hL.2.2.2.2.2.2.1, hL.2.2.2.2.2.2.2, hR1, hP1,
                          show (1 == 0) = false by decide, show (1 == 4) = false by decide,
                          show (1 == 2) = false by decide, beq_self_eq_true, Bool.true_and,
                          hUp', hUq', (hPerpPres pBar qIn).2, hPerp, Bool.not_true]
                        funext i; exact congrArg c0 (uscfCanonRotQPEquiv.apply_symm_apply i)
                    · have hPerpF : isPerpQ canonA canonB pBar qIn = false := Bool.eq_false_iff.mpr hPerp
                      have hPerpQ2 : ∀ (p q : Fin 24),
                          isPerpQ canonA canonB (uscfCanonRotQ2Equiv p) (uscfCanonRotQ2Equiv q) = isPerpQ canonA canonB p q := by decide +kernel
                      have hL := hPermLaw uscfCanonRotQ2Equiv.symm hRQ2Inv.1 hRQ2Inv.2.1 hRQ2Inv.2.2
                      have hOutEq : uscfCanonAnchoredStep inv c0 = fun i => c0 (uscfCanonRotQ2Equiv.symm i) := by
                        unfold uscfCanonAnchoredStep; dsimp only; rw [hNMFalse, hAllR, hDPF, hDMF, hAllP]; simp [hR1, hP1, hUp, hUq, hPerpF]
                      have hUp' : uscfUniquePred24 (fun i => isInP canonA canonB i && (c0 (uscfCanonRotQ2Equiv.symm i) == .rotR)) =
                          some (uscfCanonRotQ2Equiv pBar) := by
                        rw [uscf_uniquePred24_congr _
                              (fun i => isInP canonA canonB (uscfCanonRotQ2Equiv.symm i) && (c0 (uscfCanonRotQ2Equiv.symm i) == .rotR))
                              (fun i => by rw [hRQ2Inv.2.1])]
                        simpa [hUp] using uscf_uniquePred24_comp_equiv uscfCanonRotQ2Equiv (fun i => isInP canonA canonB i && (c0 i == .rotR))
                      have hUq' : uscfUniquePred24 (fun i => isInQ canonA canonB i && (c0 (uscfCanonRotQ2Equiv.symm i) == .pulse)) =
                          some (uscfCanonRotQ2Equiv qIn) := by
                        rw [uscf_uniquePred24_congr _
                              (fun i => isInQ canonA canonB (uscfCanonRotQ2Equiv.symm i) && (c0 (uscfCanonRotQ2Equiv.symm i) == .pulse))
                              (fun i => by rw [hRQ2Inv.1])]
                        simpa [hUq] using uscf_uniquePred24_comp_equiv uscfCanonRotQ2Equiv (fun i => isInQ canonA canonB i && (c0 i == .pulse))
                      rw [hOutEq]
                      refine ⟨hL.1, (hNoneOfHQ _ hL.1).1, (hNoneOfHQ _ hL.1).2.1, (hNoneOfHQ _ hL.1).2.2, ?_⟩
                      unfold uscfCanonAnchoredStep
                      simp only [hL.2.1, hL.2.2.1, beq_eq_false_iff_ne.mpr hL.2.2.2.1, Bool.and_false,
                        Bool.false_eq_true, ↓reduceIte, hL.2.2.2.2.1, hL.2.2.2.2.2.1,
                        hL.2.2.2.2.2.2.1, hL.2.2.2.2.2.2.2, hR1, hP1,
                        show (1 == 0) = false by decide, show (1 == 4) = false by decide,
                        show (1 == 2) = false by decide, beq_self_eq_true, Bool.true_and,
                        hUp', hUq', hPerpQ2 pBar qIn, hPerpF]
                      funext i
                      exact congrArg c0 ((show ∀ x : Fin 24, uscfCanonRotQ2Equiv.symm (uscfCanonRotQ2Equiv.symm x) = x by decide) i)
              · have hR1P1F : (uscfCountSym5 .rotR c0 == 1 && uscfCountSym5 .pulse c0 == 1) = false := by
                  rw [Bool.eq_false_iff]; intro h; simp only [Bool.and_eq_true, beq_iff_eq] at h
                  exact hR1P1 ⟨h.1, h.2⟩
                have hOutEq : uscfCanonAnchoredStep inv c0 = c0 := by
                  unfold uscfCanonAnchoredStep; dsimp only; rw [hNMFalse]; simp [hAllR, hDPF, hDMF, hAllP, hR0, hR4, hR1P1F]
                rw [hOutEq]
                refine ⟨hHQ, (hNoneOfHQ _ hHQ).1, (hNoneOfHQ _ hHQ).2.1, (hNoneOfHQ _ hHQ).2.2, ?_⟩
                unfold uscfCanonAnchoredStep; dsimp only; rw [hNMFalse]; simp [hAllR, hDPF, hDMF, hAllP, hR0, hR4, hR1P1F]
        · have hAllPF : uscfAllPred24 (fun i => !(c0 i == .pulse) || isInQ canonA canonB i) = false :=
            Bool.eq_false_iff.mpr hAllP
          have hOutEq : uscfCanonAnchoredStep inv c0 = c0 := by
            unfold uscfCanonAnchoredStep; simp [hNMFalse, hAllR, hDPF, hDMF, hAllPF]
          rw [hOutEq]
          refine ⟨hHQ, (hNoneOfHQ _ hHQ).1, (hNoneOfHQ _ hHQ).2.1, (hNoneOfHQ _ hHQ).2.2, ?_⟩
          unfold uscfCanonAnchoredStep; simp [hNMFalse, hAllR, hDPF, hDMF, hAllPF]
  · have hAllRF : uscfAllPred24 (fun i => !(c0 i == .rotR) || isInP canonA canonB i) = false :=
      Bool.eq_false_iff.mpr hAllR
    have hOutEq : uscfCanonAnchoredStep inv c0 = c0 := by
      unfold uscfCanonAnchoredStep; simp [hNMFalse, hAllRF]
    rw [hOutEq]
    refine ⟨hHQ, (hNoneOfHQ _ hHQ).1, (hNoneOfHQ _ hHQ).2.1, (hNoneOfHQ _ hHQ).2.2, ?_⟩
    unfold uscfCanonAnchoredStep; simp [hNMFalse, hAllRF]

private theorem uscf_bgStep5_invol (cell : Fin 24 → UscfSym5) : uscfBgStep5 (uscfBgStep5 cell) = cell := by
  funext s
  have hOpp := (thm_24_facets_geometry.2.1 s).1
  unfold uscfBgStep5
  cases h1 : uscfIsCat5 (cell s) <;> cases h2 : uscfIsCat5 (cell (oppSlot s)) <;> simp [h1, h2, hOpp]

private theorem uscf_bgStep5_preserves_cat (cell : Fin 24 → UscfSym5) (s : Fin 24) :
    uscfIsCat5 (uscfBgStep5 cell s) = uscfIsCat5 (cell s) ∧
    (uscfBgStep5 cell s == .ancA) = (cell s == .ancA) ∧
    (uscfBgStep5 cell s == .ancB) = (cell s == .ancB) ∧
    (uscfBgStep5 cell s == .rotR) = (cell s == .rotR) := by
  unfold uscfBgStep5; cases cell s <;> cases cell (oppSlot s) <;> decide

private theorem uscf_bgStep5_countSym5 (s : UscfSym5) (cell : Fin 24 → UscfSym5) :
    uscfCountSym5 s (uscfBgStep5 cell) = uscfCountSym5 s cell := by
  let π : Fin 24 → Fin 24 := fun i =>
    if uscfIsCat5 (cell i) || uscfIsCat5 (cell (oppSlot i)) then i else oppSlot i
  have hInvol : ∀ i : Fin 24, π (π i) = i := fun i => by
    have hOpp := (thm_24_facets_geometry.2.1 i).1
    dsimp only [π]; cases h1 : uscfIsCat5 (cell i) <;> cases h2 : uscfIsCat5 (cell (oppSlot i)) <;> simp [h1, h2, hOpp]
  let e : Fin 24 ≃ Fin 24 := ⟨π, π, hInvol, hInvol⟩
  have hEq : uscfBgStep5 cell = fun i => cell (e i) := by
    funext i; change (if uscfIsCat5 (cell i) || uscfIsCat5 (cell (oppSlot i)) then cell i else cell (oppSlot i)) =
      cell (if uscfIsCat5 (cell i) || uscfIsCat5 (cell (oppSlot i)) then i else oppSlot i)
    split_ifs <;> rfl
  unfold uscfCountSym5; rw [hEq]
  exact uscf_countPred24_comp_equiv e (fun i => cell i == s)

private theorem uscf_bgStep5_preserves_extractHQ (cell : Fin 24 → UscfSym5) :
    uscfExtractHandedQuad5 (uscfBgStep5 cell) = uscfExtractHandedQuad5 cell := by
  unfold uscfExtractHandedQuad5 uscfCountSym5
  rw [uscf_countPred24_congr _ _ (fun i => (uscf_bgStep5_preserves_cat cell i).2.1),
      uscf_countPred24_congr _ _ (fun i => (uscf_bgStep5_preserves_cat cell i).2.2.1),
      uscf_uniquePred24_congr _ _ (fun i => (uscf_bgStep5_preserves_cat cell i).2.1)]
  split_ifs
  · cases uscfUniquePred24 (fun i => cell i == .ancA) with
    | none => rfl
    | some a =>
      dsimp only
      rw [uscf_uniquePred24_congr (fun i => uscfBgStep5 cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0))
            (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 0)) (fun i => by rw [(uscf_bgStep5_preserves_cat cell i).2.2.1]),
          uscf_uniquePred24_congr (fun i => uscfBgStep5 cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1))
            (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == 1)) (fun i => by rw [(uscf_bgStep5_preserves_cat cell i).2.2.1]),
          uscf_uniquePred24_congr (fun i => uscfBgStep5 cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1))
            (fun i => cell i == .ancB && (dot4 (d4RootOf i) (d4RootOf a) == -1)) (fun i => by rw [(uscf_bgStep5_preserves_cat cell i).2.2.1])]
  · rfl

private theorem uscf_bgStep5_eq_neg_of_noCat (cell : Fin 24 → UscfSym5)
    (hA : uscfCountSym5 .ancA cell = 0) (hB : uscfCountSym5 .ancB cell = 0) (hR : uscfCountSym5 .rotR cell = 0) :
    uscfBgStep5 cell = uscfActSym5 uscfWf4NegId cell := by
  have hNoCat : ∀ i : Fin 24, uscfIsCat5 (cell i) = false := fun i => by
    have hZero : ∀ (s : UscfSym5), uscfCountSym5 s cell = 0 → cell i ≠ s := fun s hs hi => by
      unfold uscfCountSym5 uscfCountPred24 at hs
      have hPos := List.length_pos_of_mem (show i ∈ (List.finRange 24).filter (fun x => cell x == s) by simp [hi])
      omega
    cases hci : cell i
    · rfl
    · rfl
    · exact absurd hci (hZero .ancA hA)
    · exact absurd hci (hZero .ancB hB)
    · exact absurd hci (hZero .rotR hR)
  have hNegPerm : ∀ i : Fin 24, wf4PermInv uscfWf4NegId i = oppSlot i := by decide
  funext i; unfold uscfBgStep5 uscfActSym5
  rw [hNoCat i, hNoCat (oppSlot i), hNegPerm i]; rfl

private theorem uscf_bgStep5_preserves_MPlus_none (cell : Fin 24 → UscfSym5)
    (h : uscfExtractMPlus cell = none) : uscfExtractMPlus (uscfBgStep5 cell) = none := by
  by_cases hC : uscfCountSym5 .ancA cell = 0 ∧ uscfCountSym5 .ancB cell = 0 ∧ uscfCountSym5 .rotR cell = 0
  · rw [uscf_bgStep5_eq_neg_of_noCat cell hC.1 hC.2.1 hC.2.2, uscf_extractMPlus_equivariant, h]; rfl
  · unfold uscfExtractMPlus
    rw [uscf_bgStep5_countSym5 .ancA, uscf_bgStep5_countSym5 .ancB, uscf_bgStep5_countSym5 .rotR]
    have hF : (uscfCountSym5 .pulse (uscfBgStep5 cell) == 3 && uscfCountSym5 .ancA cell == 0 &&
        uscfCountSym5 .ancB cell == 0 && uscfCountSym5 .rotR cell == 0) = false := by
      rw [Bool.eq_false_iff]; intro h0; simp only [Bool.and_eq_true, beq_iff_eq] at h0
      exact hC ⟨h0.1.1.2, h0.1.2, h0.2⟩
    simp [hF]

private theorem uscf_bgStep5_preserves_NPlus_none (cell : Fin 24 → UscfSym5)
    (h : uscfExtractNPlus cell = none) : uscfExtractNPlus (uscfBgStep5 cell) = none := by
  by_cases hC : uscfCountSym5 .ancA cell = 0 ∧ uscfCountSym5 .ancB cell = 0 ∧ uscfCountSym5 .rotR cell = 0
  · rw [uscf_bgStep5_eq_neg_of_noCat cell hC.1 hC.2.1 hC.2.2, uscf_extractNPlus_equivariant, h]; rfl
  · unfold uscfExtractNPlus
    rw [uscf_bgStep5_countSym5 .ancA, uscf_bgStep5_countSym5 .ancB, uscf_bgStep5_countSym5 .rotR]
    have hF : (uscfCountSym5 .pulse (uscfBgStep5 cell) == 5 && uscfCountSym5 .ancA cell == 0 &&
        uscfCountSym5 .ancB cell == 0 && uscfCountSym5 .rotR cell == 0) = false := by
      rw [Bool.eq_false_iff]; intro h0; simp only [Bool.and_eq_true, beq_iff_eq] at h0
      exact hC ⟨h0.1.1.2, h0.1.2, h0.2⟩
    simp [hF]

private theorem uscf_localCF5Core_inverse (inv : Bool) (cell : Fin 24 → UscfSym5) :
    uscfLocalCF5Core (!inv) (uscfLocalCF5Core inv cell) = cell := by
  conv_lhs => arg 2; unfold uscfLocalCF5Core
  cases hMP : uscfExtractMPlus cell with
  | some t =>
    rcases t with ⟨a, b, c⟩
    obtain ⟨hMP', hMM', hBack⟩ := uscf_mPlus_mMinus_roundtrip cell a b c hMP
    unfold uscfLocalCF5Core
    dsimp only at hMP' hMM' ⊢; rw [hMP', hMM']; exact hBack
  | none =>
    cases hMM : uscfExtractMMinus cell with
    | some t =>
      rcases t with ⟨ra, u, v⟩
      obtain ⟨hMP', hBack⟩ := uscf_mMinus_mPlus_roundtrip cell ra u v hMM
      unfold uscfLocalCF5Core
      dsimp only at hMP' ⊢; rw [hMP']; exact hBack
    | none =>
      cases hNP : uscfExtractNPlus cell with
      | some t =>
        rcases t with ⟨a, b, c, d, e⟩
        dsimp only
        set u := uscfMapHandedQuadToCanon a b c d
        have hCF := uscf_canonNMinus_facts
        have hCellEq : cell = uscfActSym5 (wf4Inv u) uscfCanonNPlusCell :=
          uscf_nPlus_eq_act_canon cell a b c d e hNP
        unfold uscfLocalCF5Core
        rw [uscf_extractMPlus_equivariant, hCF.1, Option.map_none,
            uscf_extractMMinus_equivariant, hCF.2.1, Option.map_none,
            uscf_extractNPlus_equivariant, hCF.2.2.1, Option.map_none,
            uscf_extractHandedQuad5_equivariant, hCF.2.2.2.1, Option.map_some]
        dsimp only
        have hHQCanon : uscfIsHandedQuad canonA canonB uscfCanonC4 uscfCanonD4 = true := by decide
        rw [uscf_mapHandedQuadToCanon_wf4 (wf4Inv u) canonA canonB uscfCanonC4 uscfCanonD4 hHQCanon,
            hCF.2.2.2.2.2.2.2.2.2, wf4Mul_id_left, wf4Inv_inv, wf4Inv_inv,
            ← uscf_actSym5_mul, wf4Mul_inv_right, uscf_actSym5_id]
        cases inv <;> simp [hCF.2.2.2.2.1, hCF.2.2.2.2.2.1, hCellEq]
      | none =>
        cases hHQ5 : uscfExtractHandedQuad5 cell with
        | some t =>
          rcases t with ⟨a, b, c, d⟩
          dsimp only
          have hHQ := uscf_extractHandedQuad5_isHanded cell a b c d hHQ5
          set u := uscfMapHandedQuadToCanon a b c d
          obtain ⟨hua, hub, huc, hud⟩ := uscf_mapHandedQuadToCanon_spec a b c d hHQ
          set c0 := uscfActSym5 u cell
          have hHQ0 : uscfExtractHandedQuad5 c0 = some (canonA, canonB, uscfCanonC4, uscfCanonD4) := by
            dsimp only [c0, u]; rw [uscf_extractHandedQuad5_equivariant, hHQ5]; simp [hua, hub, huc, hud]
          have hCF := uscf_canonNMinus_facts
          by_cases hNM : uscfCountSym5 .rotR c0 = 0 ∧ uscfCountSym5 .pulse c0 = 1 ∧ c0 uscfCanonOppE5 = .pulse
          · have hc0Eq : c0 = uscfCanonNMinusCell := uscf_canonNMinus_unique c0 hHQ0 hNM.1 hNM.2.1 hNM.2.2
            have hStepEq : uscfCanonAnchoredStep inv c0 = uscfCanonNPlusCell := by
              rw [hc0Eq]; cases inv <;> [exact hCF.2.2.2.2.1; exact hCF.2.2.2.2.2.1]
            rw [hStepEq]
            unfold uscfLocalCF5Core
            rw [uscf_extractMPlus_equivariant, hCF.2.2.2.2.2.2.1, Option.map_none,
                uscf_extractMMinus_equivariant, hCF.2.2.2.2.2.2.2.1, Option.map_none,
                uscf_extractNPlus_equivariant, hCF.2.2.2.2.2.2.2.2.1, Option.map_some]
            dsimp only
            have hHQCanon : uscfIsHandedQuad canonA canonB uscfCanonC4 uscfCanonD4 = true := by decide
            rw [uscf_mapHandedQuadToCanon_wf4 (wf4Inv u) canonA canonB uscfCanonC4 uscfCanonD4 hHQCanon,
                hCF.2.2.2.2.2.2.2.2.2, wf4Mul_id_left, wf4Inv_inv, ← hc0Eq]
            dsimp only [c0]; rw [← uscf_actSym5_mul, wf4Mul_inv_left, uscf_actSym5_id]
          · obtain ⟨hOutHQ, hOutMP, hOutMM, hOutNP, hOutInv⟩ :=
              uscf_canonAnchored_nonNMinus_laws inv c0 hHQ0 hNM
            unfold uscfLocalCF5Core
            rw [uscf_extractMPlus_equivariant, hOutMP, Option.map_none,
                uscf_extractMMinus_equivariant, hOutMM, Option.map_none,
                uscf_extractNPlus_equivariant, hOutNP, Option.map_none,
                uscf_extractHandedQuad5_equivariant, hOutHQ, Option.map_some]
            dsimp only
            have hHQCanon : uscfIsHandedQuad canonA canonB uscfCanonC4 uscfCanonD4 = true := by decide
            rw [uscf_mapHandedQuadToCanon_wf4 (wf4Inv u) canonA canonB uscfCanonC4 uscfCanonD4 hHQCanon,
                hCF.2.2.2.2.2.2.2.2.2, wf4Mul_id_left, wf4Inv_inv, wf4Inv_inv,
                ← uscf_actSym5_mul, wf4Mul_inv_right, uscf_actSym5_id, hOutInv]
            dsimp only [c0]; rw [← uscf_actSym5_mul, wf4Mul_inv_left, uscf_actSym5_id]
        | none =>
          cases hGuard : uscfExtractMMinus (uscfBgStep5 cell) with
          | some _ =>
            unfold uscfLocalCF5Core
            simp only [Option.isSome_some, ↓reduceIte, hMP, hMM, hNP, hHQ5, hGuard]
          | none =>
            simp only [Option.isSome_none, Bool.false_eq_true, ↓reduceIte]
            unfold uscfLocalCF5Core
            rw [uscf_bgStep5_preserves_MPlus_none cell hMP, hGuard,
                uscf_bgStep5_preserves_NPlus_none cell hNP,
                uscf_bgStep5_preserves_extractHQ cell, hHQ5,
                uscf_bgStep5_invol cell, hMM]
            simp only [Option.isSome_none, Bool.false_eq_true, ↓reduceIte]

/-! ### Self-Contained `|Σ| ≥ 3` Dichotomy, `A_bin ∪ {0}` & `|Σ| = 2` Breather Certificates -/

/-- Canonical 6-port pure-binary anchor `A_bin = {2, 6, 7, 10, 12, 14}` and 7-body `A_bin ∪ {0}`. -/
def uscfCanonBinAnchor (i : Fin 24) : Bool :=
  i.val == 2 || i.val == 6 || i.val == 7 || i.val == 10 || i.val == 12 || i.val == 14

def uscfAbinPlus0 (i : Fin 24) : Bool := uscfCanonBinAnchor i || (i == canonA)

def uscfBinBreatherIn (i : Fin 24) : Bool :=
  i.val == 0 || i.val == 4 || i.val == 1 || i.val == 12

def uscfBinBreatherOut (i : Fin 24) : Bool :=
  i.val == 0 || i.val == 4 || i.val == 2 || i.val == 15

def uscfCanonNuc5Set (i : Fin 24) : Bool :=
  i.val == 0 || i.val == 1 || i.val == 12 || i.val == 11 || i.val == 17

/-- Self-contained proof of the `|Σ| = 2` `N_occ = 1` dichotomy (`id` or `oppSlot`), forcing `|Σ| ≥ 3`
    for simultaneous empty-space lone-pulse geodesic flight and static 1-port mirrors. -/
private theorem uscf_binary_nocc1_dichotomy
    (L : (Fin 24 → Bool) → (Fin 24 → Bool))
    (hEqv : ∀ (g : WF4Elem), wf4Det g = 1 → ∀ cell, uscfActBin2 g (L cell) = L (uscfActBin2 g cell))
    (hOcc : ∀ cell, uscfCountOccBin (L cell) = uscfCountOccBin cell) :
    (∀ a : Fin 24, L (uscfSingleBin a) = uscfSingleBin a) ∨
    (∀ a : Fin 24, L (uscfSingleBin a) = uscfSingleBin (oppSlot a)) := by
  have hActSingle : ∀ (g : WF4Elem) (a : Fin 24),
      uscfActBin2 g (uscfSingleBin a) = uscfSingleBin (wf4Perm g a) := fun g a => by
    funext i; unfold uscfActBin2 uscfSingleBin
    apply Bool.eq_iff_iff.mpr; simp only [beq_iff_eq]
    constructor
    · intro h; have := congrArg (wf4Perm g) h
      rw [((thm_wf4_action_orthogonal_and_bijective g).2.2.1 i).2] at this; exact this
    · intro h; subst h; exact ((thm_wf4_action_orthogonal_and_bijective g).2.2.1 a).1
  have hCount1 : uscfCountOccBin (L (uscfSingleBin canonA)) = 1 := by
    rw [hOcc]; decide
  obtain ⟨b, hb, huniq⟩ := (uscf_countPred24_eq_one_iff (L (uscfSingleBin canonA))).mp hCount1
  have hL0 : L (uscfSingleBin canonA) = uscfSingleBin b := by
    funext i; change L (uscfSingleBin canonA) i = (i == b)
    by_cases hi : i = b
    · subst hi; simp [hb]
    · simp only [beq_eq_false_iff_ne.mpr hi]
      cases hci : L (uscfSingleBin canonA) i with
      | false => rfl
      | true => exact absurd (huniq i hci) hi
  have hMove : ∀ x : Fin 24, x ≠ canonA → x ≠ oppSlot canonA →
      ∃ g ∈ uscfAllWF4List, wf4Det g = 1 ∧ wf4Perm g canonA = canonA ∧ wf4Perm g x ≠ x := by
    decide +kernel
  have hbCases : b = canonA ∨ b = oppSlot canonA := by
    by_contra hNeither
    have h1 : b ≠ canonA := fun h => hNeither (Or.inl h)
    have h2 : b ≠ oppSlot canonA := fun h => hNeither (Or.inr h)
    obtain ⟨g, _, hDet, hFix0, hMoveB⟩ := hMove b h1 h2
    have hEq := hEqv g hDet (uscfSingleBin canonA)
    rw [hActSingle, hFix0, hL0, hActSingle] at hEq
    have hAt := congrArg (fun f => f (wf4Perm g b)) hEq
    simp only [uscfSingleBin, beq_self_eq_true] at hAt
    exact hMoveB (by simpa using hAt.symm)
  rcases hbCases with rfl | rfl
  · left; intro a
    set u := mapTo0Proper a
    have hDetU : wf4Det (wf4Inv u) = 1 := by rw [wf4Det_inv, mapTo0Proper_spec.1 a]
    have hUa : wf4Perm (wf4Inv u) canonA = a := by
      rw [← mapTo0Proper_spec.2 a, wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 a).1]
    have hE := hEqv (wf4Inv u) hDetU (uscfSingleBin canonA)
    rw [hL0, hActSingle, hUa] at hE; exact hE.symm
  · right; intro a
    set u := mapTo0Proper a
    have hDetU : wf4Det (wf4Inv u) = 1 := by rw [wf4Det_inv, mapTo0Proper_spec.1 a]
    have hUa : wf4Perm (wf4Inv u) canonA = a := by
      rw [← mapTo0Proper_spec.2 a, wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 a).1]
    have hE := hEqv (wf4Inv u) hDetU (uscfSingleBin canonA)
    rw [hL0, hActSingle, hActSingle, (thm_wf4_action_orthogonal_and_bijective (wf4Inv u)).2.2.2.2.2 canonA, hUa] at hE
    exact hE.symm

/-- Stabilizer lists in `W(F_4)` for an asymmetric Gram triangle `{a, b, c}` and its outer-facing
    mirror exhaust `(opp a, {opp b, opp c})`. -/
def uscfAsymTriStab (a b c : Fin 24) : List WF4Elem :=
  uscfAllWF4List.filter fun g =>
    let img := [wf4Perm g a, wf4Perm g b, wf4Perm g c]
    img.contains a && img.contains b && img.contains c

def uscfAsymMirStab (a b c : Fin 24) : List WF4Elem :=
  uscfAllWF4List.filter fun g =>
    wf4Perm g (oppSlot a) == oppSlot a &&
    let img := [wf4Perm g (oppSlot b), wf4Perm g (oppSlot c)]
    img.contains (oppSlot b) && img.contains (oppSlot c)

private theorem uscf_mem_allWF4List (g : WF4Elem) : g ∈ uscfAllWF4List := by
  rcases g with ⟨p, e, c⟩
  simp [uscfAllWF4List]

private theorem uscf_nodup_allWF4List : uscfAllWF4List.Nodup := by
  unfold uscfAllWF4List
  refine List.nodup_flatMap.mpr ⟨?_, ?_⟩
  · intro p _
    refine List.nodup_flatMap.mpr ⟨?_, ?_⟩
    · intro e _
      exact (List.nodup_finRange 6).map (fun _ _ h => (Prod.mk.inj (Prod.mk.inj h).2).2)
    · exact (List.nodup_finRange 8).imp_of_mem fun {e1 e2} _ _ hne x h1 h2 => by
        simp only [List.mem_map] at h1 h2
        rcases h1 with ⟨_, _, rfl⟩; rcases h2 with ⟨_, _, hEq⟩
        exact hne (Prod.mk.inj (Prod.mk.inj hEq).2).1.symm
  · exact (List.nodup_finRange 24).imp_of_mem fun {p1 p2} _ _ hne x h1 h2 => by
      simp only [List.mem_flatMap, List.mem_map] at h1 h2
      rcases h1 with ⟨_, _, _, _, rfl⟩; rcases h2 with ⟨_, _, _, _, hEq⟩
      exact hne (Prod.mk.inj hEq).1.symm

private theorem uscf_allWF4List_filter_length_eq_card (p : WF4Elem → Bool) :
    (uscfAllWF4List.filter p).length = (Finset.univ.filter (fun g : WF4Elem => p g = true)).card := by
  rw [← List.toFinset_card_of_nodup (uscf_nodup_allWF4List.filter p)]
  congr 1; ext g
  simp [uscf_mem_allWF4List]

private theorem uscf_cert_asym_tri :
    ((List.finRange 24).flatMap (fun a =>
      (List.finRange 24).flatMap (fun b =>
        ((List.finRange 24).filter fun c => uscfIsAsymTri a b c)))).length = 576 ∧
    (uscfAsymTriStab canonA canonB uscfCanonC4).length = 2 ∧
    uscfAsymTriStab canonA canonB uscfCanonC4 = uscfAsymMirStab canonA canonB uscfCanonC4 := by
  decide +kernel

/-- Conjugation by `W(F_4)` extends the canonical stabilizer match `(0, 1, 12)` to ALL `576`
    asymmetric Gram triangles `(a, b, c)` simultaneously. -/
private theorem uscf_all_576_asymTri_stab_match (a b c : Fin 24) (h : uscfIsAsymTri a b c = true) :
    (uscfAsymTriStab a b c).length = 2 ∧ uscfAsymTriStab a b c = uscfAsymMirStab a b c := by
  have hM2 : ∀ c0 : Fin 24,
      dot4 (d4RootOf c0) (d4RootOf canonA) = 1 → dot4 (d4RootOf c0) (d4RootOf canonB) = -1 →
      wf4Perm (uscfMapRPlus01To12 c0) canonA = canonA ∧
      wf4Perm (uscfMapRPlus01To12 c0) canonB = canonB ∧
      wf4Perm (uscfMapRPlus01To12 c0) c0 = uscfCanonC4 := by decide
  simp only [uscfIsAsymTri, Bool.and_eq_true, beq_iff_eq] at h
  rcases h with ⟨⟨hab, hac⟩, hbc⟩
  have habOrth : isOrthPair a b = true := by unfold isOrthPair; simp [hab]
  set g1 := mapOrthPairToCanon a b
  obtain ⟨_, h1a, h1b⟩ := mapOrthPairToCanon_spec a b habOrth
  have hDotComm : ∀ x y : Fin 24, dot4 (d4RootOf x) (d4RootOf y) = dot4 (d4RootOf y) (d4RootOf x) := by decide
  have hc1a : dot4 (d4RootOf (wf4Perm g1 c)) (d4RootOf canonA) = 1 := by
    rw [← h1a, uscf_dot4_wf4, hDotComm]; exact hac
  have hc1b : dot4 (d4RootOf (wf4Perm g1 c)) (d4RootOf canonB) = -1 := by
    rw [← h1b, uscf_dot4_wf4, hDotComm]; exact hbc
  obtain ⟨h2a, h2b, h2c⟩ := hM2 (wf4Perm g1 c) hc1a hc1b
  set u := wf4Mul (uscfMapRPlus01To12 (wf4Perm g1 c)) g1
  have hua : wf4Perm u a = canonA := by rw [wf4Perm_mul, h1a, h2a]
  have hub : wf4Perm u b = canonB := by rw [wf4Perm_mul, h1b, h2b]
  have huc : wf4Perm u c = uscfCanonC4 := by rw [wf4Perm_mul, h2c]
  have hConjPerm : ∀ (g : WF4Elem) (x : Fin 24),
      wf4Perm (wf4Mul (wf4Mul u g) (wf4Inv u)) (wf4Perm u x) = wf4Perm u (wf4Perm g x) := fun g x => by
    rw [wf4Perm_mul, wf4Perm_mul, wf4Perm_wf4Inv, ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 x).1]
  have hInjU : Function.Injective (wf4Perm u) :=
    Function.LeftInverse.injective (fun x => ((thm_wf4_action_orthogonal_and_bijective u).2.2.1 x).1)
  have hOppU : ∀ x : Fin 24, wf4Perm u (oppSlot x) = oppSlot (wf4Perm u x) :=
    (thm_wf4_action_orthogonal_and_bijective u).2.2.2.2.2
  let pTri (x y z : Fin 24) (g : WF4Elem) : Bool :=
    let img := [wf4Perm g x, wf4Perm g y, wf4Perm g z]
    img.contains x && img.contains y && img.contains z
  let pMir (x y z : Fin 24) (g : WF4Elem) : Bool :=
    wf4Perm g (oppSlot x) == oppSlot x &&
    let img := [wf4Perm g (oppSlot y), wf4Perm g (oppSlot z)]
    img.contains (oppSlot y) && img.contains (oppSlot z)
  have hPTriConj : ∀ g : WF4Elem, pTri a b c g = pTri canonA canonB uscfCanonC4 (wf4Mul (wf4Mul u g) (wf4Inv u)) := by
    intro g; dsimp only [pTri]
    have hMem : ∀ q : Fin 24,
        ([wf4Perm g a, wf4Perm g b, wf4Perm g c].contains q) =
        ([wf4Perm (wf4Mul (wf4Mul u g) (wf4Inv u)) canonA,
          wf4Perm (wf4Mul (wf4Mul u g) (wf4Inv u)) canonB,
          wf4Perm (wf4Mul (wf4Mul u g) (wf4Inv u)) uscfCanonC4].contains (wf4Perm u q)) := fun q => by
      rw [← hua, ← hub, ← huc, hConjPerm g a, hConjPerm g b, hConjPerm g c]
      apply Bool.eq_iff_iff.mpr
      simp only [List.contains_eq_mem, List.mem_cons, List.not_mem_nil, or_false, hInjU.eq_iff]
    rw [hMem a, hMem b, hMem c, hua, hub, huc]
  have hPMirConj : ∀ g : WF4Elem, pMir a b c g = pMir canonA canonB uscfCanonC4 (wf4Mul (wf4Mul u g) (wf4Inv u)) := by
    intro g; dsimp only [pMir]
    have hA : (wf4Perm g (oppSlot a) == oppSlot a) =
        (wf4Perm (wf4Mul (wf4Mul u g) (wf4Inv u)) (oppSlot canonA) == oppSlot canonA) := by
      rw [← hua, ← hOppU a, hConjPerm g (oppSlot a)]
      apply Bool.eq_iff_iff.mpr; simp only [beq_iff_eq, hInjU.eq_iff]
    have hMem : ∀ q : Fin 24,
        ([wf4Perm g (oppSlot b), wf4Perm g (oppSlot c)].contains (oppSlot q)) =
        ([wf4Perm (wf4Mul (wf4Mul u g) (wf4Inv u)) (oppSlot canonB),
          wf4Perm (wf4Mul (wf4Mul u g) (wf4Inv u)) (oppSlot uscfCanonC4)].contains (oppSlot (wf4Perm u q))) := fun q => by
      rw [← hub, ← huc, ← hOppU b, ← hOppU c, ← hOppU q, hConjPerm g (oppSlot b), hConjPerm g (oppSlot c)]
      apply Bool.eq_iff_iff.mpr
      simp only [List.contains_eq_mem, List.mem_cons, List.not_mem_nil, or_false, hInjU.eq_iff]
    rw [hA, hMem b, hMem c, hub, huc]
  have hCanonEq : ∀ g : WF4Elem, pTri canonA canonB uscfCanonC4 g = pMir canonA canonB uscfCanonC4 g := by
    intro g
    have hEqL := uscf_cert_asym_tri.2.2
    apply Bool.eq_iff_iff.mpr
    have h1 : g ∈ uscfAsymTriStab canonA canonB uscfCanonC4 ↔ g ∈ uscfAsymMirStab canonA canonB uscfCanonC4 := by
      rw [hEqL]
    simpa [uscfAsymTriStab, uscfAsymMirStab, pTri, pMir, uscf_mem_allWF4List] using h1
  constructor
  · change (uscfAllWF4List.filter (pTri a b c)).length = 2
    rw [uscf_allWF4List_filter_length_eq_card]
    have h2 : (Finset.univ.filter (fun g : WF4Elem => pTri canonA canonB uscfCanonC4 g = true)).card = 2 := by
      rw [← uscf_allWF4List_filter_length_eq_card]; exact uscf_cert_asym_tri.2.1
    rw [← h2]
    refine Finset.card_bij (fun g _ => wf4Mul (wf4Mul u g) (wf4Inv u)) ?_ ?_ ?_
    · intro g hg; simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hg ⊢
      rw [← hPTriConj g]; exact hg
    · intro g1 _ g2 _ hEq
      have h1 := congrArg (fun x => wf4Mul (wf4Inv u) (wf4Mul x u)) hEq
      simp only [wf4Mul_assoc, wf4Mul_inv_left, wf4Mul_id_right, ← wf4Mul_assoc (wf4Inv u) u, wf4Mul_id_left] at h1
      exact h1
    · intro h hh; simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hh
      refine ⟨wf4Mul (wf4Inv u) (wf4Mul h u), ?_, ?_⟩
      · simp only [Finset.mem_filter, Finset.mem_univ, true_and, hPTriConj]
        have hBack : wf4Mul (wf4Mul u (wf4Mul (wf4Inv u) (wf4Mul h u))) (wf4Inv u) = h := by
          rw [← wf4Mul_assoc u (wf4Inv u), wf4Mul_inv_right, wf4Mul_id_left, wf4Mul_assoc, wf4Mul_inv_right, wf4Mul_id_right]
        rw [hBack]; exact hh
      · rw [← wf4Mul_assoc u (wf4Inv u), wf4Mul_inv_right, wf4Mul_id_left, wf4Mul_assoc, wf4Mul_inv_right, wf4Mul_id_right]
  · change uscfAllWF4List.filter (pTri a b c) = uscfAllWF4List.filter (pMir a b c)
    exact List.filter_congr fun g _ => by rw [hPTriConj g, hCanonEq, ← hPMirConj g]

/-! ### Generic `W(F_4)`-Orbit Swap Local Rule & Explicit `|Σ| = 3` / `|Σ| = 2` Witnesses -/

/-- Generic `W(F_4)` action on any port alphabet `α`. -/
def uscfActGen {α : Type} (g : WF4Elem) (cell : Fin 24 → α) : Fin 24 → α :=
  fun i => cell (wf4PermInv g i)

private theorem uscf_actGen_mul {α : Type} (g1 g2 : WF4Elem) (cell : Fin 24 → α) :
    uscfActGen (wf4Mul g1 g2) cell = uscfActGen g1 (uscfActGen g2 cell) := by
  funext i; unfold uscfActGen; rw [wf4PermInv_mul]

private theorem uscf_actGen_id {α : Type} (cell : Fin 24 → α) :
    uscfActGen wf4Id cell = cell := by
  funext i; unfold uscfActGen
  rw [← wf4Perm_wf4Inv, show wf4Inv wf4Id = wf4Id by decide, wf4Perm_id]

/-- Explicit `W(F_4)`-orbit swap exchanging `W(F_4) · cIn ↔ W(F_4) · cOut` and fixing all other cells. -/
def uscfOrbitSwap {α : Type} [DecidableEq α] (cIn cOut : Fin 24 → α) (cell : Fin 24 → α) : Fin 24 → α :=
  match uscfAllWF4List.find? (fun g => uscfAllPred24 (fun i => cIn (wf4PermInv g i) == cell i)) with
  | some g => uscfActGen g cOut
  | none =>
    match uscfAllWF4List.find? (fun g => uscfAllPred24 (fun i => cOut (wf4PermInv g i) == cell i)) with
    | some g => uscfActGen g cIn
    | none => cell

private theorem uscf_findOrbit_eq_some_iff {α : Type} [DecidableEq α] (target cell : Fin 24 → α) :
    (∃ g : WF4Elem, uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => target (wf4PermInv h i) == cell i)) = some g) ↔
    (∃ g : WF4Elem, uscfActGen g target = cell) := by
  constructor
  · rintro ⟨g, hg⟩
    have hp := List.find?_some hg
    rw [uscf_allPred24_eq_true_iff] at hp
    exact ⟨g, funext fun i => beq_iff_eq.mp (hp i)⟩
  · rintro ⟨g, hg⟩
    cases hf : uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => target (wf4PermInv h i) == cell i)) with
    | some g' => exact ⟨g', rfl⟩
    | none =>
      have hNone := List.find?_eq_none.mp hf g (uscf_mem_allWF4List g)
      have hTrue : uscfAllPred24 (fun i => target (wf4PermInv g i) == cell i) = true := by
        rw [uscf_allPred24_eq_true_iff]; intro i; rw [← hg]; simp [uscfActGen]
      exact absurd hTrue hNone

private theorem uscf_orbitSwap_laws {α : Type} [DecidableEq α] (cIn cOut : Fin 24 → α)
    (hDisj : ∀ g : WF4Elem, uscfActGen g cIn ≠ cOut)
    (hStab : ∀ g : WF4Elem, uscfActGen g cIn = cIn ↔ uscfActGen g cOut = cOut) :
    (∀ g : WF4Elem, uscfOrbitSwap cIn cOut (uscfActGen g cIn) = uscfActGen g cOut) ∧
    (∀ g : WF4Elem, uscfOrbitSwap cIn cOut (uscfActGen g cOut) = uscfActGen g cIn) ∧
    (∀ cell : Fin 24 → α, uscfOrbitSwap cIn cOut (uscfOrbitSwap cIn cOut cell) = cell) ∧
    (∀ (g : WF4Elem) (cell : Fin 24 → α),
      uscfActGen g (uscfOrbitSwap cIn cOut cell) = uscfOrbitSwap cIn cOut (uscfActGen g cell)) ∧
    Function.Bijective (uscfGlobalPCA uscfCoxeterStep (uscfOrbitSwap cIn cOut)) := by
  have hWellIn : ∀ g1 g2 : WF4Elem, uscfActGen g1 cIn = uscfActGen g2 cIn → uscfActGen g1 cOut = uscfActGen g2 cOut := by
    intro g1 g2 h
    have hFix : uscfActGen (wf4Mul (wf4Inv g2) g1) cIn = cIn := by
      rw [uscf_actGen_mul, h, ← uscf_actGen_mul, wf4Mul_inv_left, uscf_actGen_id]
    have hFixOut := (hStab _).mp hFix
    calc uscfActGen g1 cOut = uscfActGen g2 (uscfActGen (wf4Mul (wf4Inv g2) g1) cOut) := by
              rw [← uscf_actGen_mul, ← wf4Mul_assoc, wf4Mul_inv_right, wf4Mul_id_left]
      _ = uscfActGen g2 cOut := by rw [hFixOut]
  have hWellOut : ∀ g1 g2 : WF4Elem, uscfActGen g1 cOut = uscfActGen g2 cOut → uscfActGen g1 cIn = uscfActGen g2 cIn := by
    intro g1 g2 h
    have hFix : uscfActGen (wf4Mul (wf4Inv g2) g1) cOut = cOut := by
      rw [uscf_actGen_mul, h, ← uscf_actGen_mul, wf4Mul_inv_left, uscf_actGen_id]
    have hFixIn := (hStab _).mpr hFix
    calc uscfActGen g1 cIn = uscfActGen g2 (uscfActGen (wf4Mul (wf4Inv g2) g1) cIn) := by
              rw [← uscf_actGen_mul, ← wf4Mul_assoc, wf4Mul_inv_right, wf4Mul_id_left]
      _ = uscfActGen g2 cIn := by rw [hFixIn]
  have hOnIn : ∀ g : WF4Elem, uscfOrbitSwap cIn cOut (uscfActGen g cIn) = uscfActGen g cOut := by
    intro g; unfold uscfOrbitSwap
    obtain ⟨g', hg'⟩ := (uscf_findOrbit_eq_some_iff cIn (uscfActGen g cIn)).mpr ⟨g, rfl⟩
    rw [hg']
    have hp := List.find?_some hg'
    rw [uscf_allPred24_eq_true_iff] at hp
    exact hWellIn g' g (funext fun i => beq_iff_eq.mp (hp i))
  have hOnOut : ∀ g : WF4Elem, uscfOrbitSwap cIn cOut (uscfActGen g cOut) = uscfActGen g cIn := by
    intro g; unfold uscfOrbitSwap
    have hNotIn : uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => cIn (wf4PermInv h i) == uscfActGen g cOut i)) = none := by
      cases hf : uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => cIn (wf4PermInv h i) == uscfActGen g cOut i)) with
      | none => rfl
      | some g' =>
        have hp := List.find?_some hf; rw [uscf_allPred24_eq_true_iff] at hp
        have hEq : uscfActGen g' cIn = uscfActGen g cOut := funext fun i => beq_iff_eq.mp (hp i)
        have hContra : uscfActGen (wf4Mul (wf4Inv g) g') cIn = cOut := by
          rw [uscf_actGen_mul, hEq, ← uscf_actGen_mul, wf4Mul_inv_left, uscf_actGen_id]
        exact absurd hContra (hDisj _)
    rw [hNotIn]
    obtain ⟨g', hg'⟩ := (uscf_findOrbit_eq_some_iff cOut (uscfActGen g cOut)).mpr ⟨g, rfl⟩
    rw [hg']
    have hp := List.find?_some hg'; rw [uscf_allPred24_eq_true_iff] at hp
    exact hWellOut g' g (funext fun i => beq_iff_eq.mp (hp i))
  have hInvol : ∀ cell : Fin 24 → α, uscfOrbitSwap cIn cOut (uscfOrbitSwap cIn cOut cell) = cell := by
    intro cell
    by_cases hIn : ∃ g : WF4Elem, uscfActGen g cIn = cell
    · rcases hIn with ⟨g, rfl⟩; rw [hOnIn g, hOnOut g]
    · by_cases hOut : ∃ g : WF4Elem, uscfActGen g cOut = cell
      · rcases hOut with ⟨g, rfl⟩; rw [hOnOut g, hOnIn g]
      · have hNoneIn : uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => cIn (wf4PermInv h i) == cell i)) = none := by
          cases hf : uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => cIn (wf4PermInv h i) == cell i)) with
          | none => rfl
          | some g => exact absurd ((uscf_findOrbit_eq_some_iff cIn cell).mp ⟨g, hf⟩) hIn
        have hNoneOut : uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => cOut (wf4PermInv h i) == cell i)) = none := by
          cases hf : uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => cOut (wf4PermInv h i) == cell i)) with
          | none => rfl
          | some g => exact absurd ((uscf_findOrbit_eq_some_iff cOut cell).mp ⟨g, hf⟩) hOut
        have hFix : uscfOrbitSwap cIn cOut cell = cell := by unfold uscfOrbitSwap; rw [hNoneIn, hNoneOut]
        rw [hFix, hFix]
  have hEqv : ∀ (g : WF4Elem) (cell : Fin 24 → α),
      uscfActGen g (uscfOrbitSwap cIn cOut cell) = uscfOrbitSwap cIn cOut (uscfActGen g cell) := by
    intro g cell
    by_cases hIn : ∃ h : WF4Elem, uscfActGen h cIn = cell
    · rcases hIn with ⟨h, rfl⟩
      rw [hOnIn h, ← uscf_actGen_mul, ← uscf_actGen_mul, hOnIn (wf4Mul g h)]
    · by_cases hOut : ∃ h : WF4Elem, uscfActGen h cOut = cell
      · rcases hOut with ⟨h, rfl⟩
        rw [hOnOut h, ← uscf_actGen_mul, ← uscf_actGen_mul, hOnOut (wf4Mul g h)]
      · have hNotInG : ¬ ∃ h : WF4Elem, uscfActGen h cIn = uscfActGen g cell := by
          rintro ⟨h, hh⟩; apply hIn; refine ⟨wf4Mul (wf4Inv g) h, ?_⟩
          rw [uscf_actGen_mul, hh, ← uscf_actGen_mul, wf4Mul_inv_left, uscf_actGen_id]
        have hNotOutG : ¬ ∃ h : WF4Elem, uscfActGen h cOut = uscfActGen g cell := by
          rintro ⟨h, hh⟩; apply hOut; refine ⟨wf4Mul (wf4Inv g) h, ?_⟩
          rw [uscf_actGen_mul, hh, ← uscf_actGen_mul, wf4Mul_inv_left, uscf_actGen_id]
        have hFixOf : ∀ c : Fin 24 → α, (¬ ∃ h, uscfActGen h cIn = c) → (¬ ∃ h, uscfActGen h cOut = c) →
            uscfOrbitSwap cIn cOut c = c := fun c h1 h2 => by
          have hn1 : uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => cIn (wf4PermInv h i) == c i)) = none := by
            cases hf : uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => cIn (wf4PermInv h i) == c i)) with
            | none => rfl | some k => exact absurd ((uscf_findOrbit_eq_some_iff cIn c).mp ⟨k, hf⟩) h1
          have hn2 : uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => cOut (wf4PermInv h i) == c i)) = none := by
            cases hf : uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => cOut (wf4PermInv h i) == c i)) with
            | none => rfl | some k => exact absurd ((uscf_findOrbit_eq_some_iff cOut c).mp ⟨k, hf⟩) h2
          unfold uscfOrbitSwap; rw [hn1, hn2]
        rw [hFixOf cell hIn hOut, hFixOf (uscfActGen g cell) hNotInG hNotOutG]
  have hGlobBij : Function.Bijective (uscfGlobalPCA uscfCoxeterStep (uscfOrbitSwap cIn cOut)) := by
    have hStep : ∀ (w : Mat5) (s : Fin 24), uscfCoxeterStep (uscfCoxeterStep w s) s = w := by
      intro w s; unfold uscfCoxeterStep; apply Matrix.of.injective
      have hRefl : mat5Mul (faceReflection s) (faceReflection s) = mat5Id :=
        thm_reflection_involution (facetNormal s) (thm_24_facets_geometry.2.2.1 s)
      rw [toMat5_mul, toMat5_mul, Matrix.mul_assoc, ← toMat5_mul, hRefl, toMat5_id, mul_one]
    have hS : ∀ cfg : Mat5 → Fin 24 → α, uscfStreamExch uscfCoxeterStep (uscfStreamExch uscfCoxeterStep cfg) = cfg :=
      fun cfg => by funext w s; unfold uscfStreamExch; rw [hStep w s]
    have hL : ∀ cfg, uscfGlobalPCAInv uscfCoxeterStep (uscfOrbitSwap cIn cOut)
        (uscfGlobalPCA uscfCoxeterStep (uscfOrbitSwap cIn cOut) cfg) = cfg := fun cfg => by
      unfold uscfGlobalPCAInv uscfGlobalPCA; rw [hS]; funext w; exact hInvol (cfg w)
    have hR : ∀ cfg, uscfGlobalPCA uscfCoxeterStep (uscfOrbitSwap cIn cOut)
        (uscfGlobalPCAInv uscfCoxeterStep (uscfOrbitSwap cIn cOut) cfg) = cfg := fun cfg => by
      unfold uscfGlobalPCAInv uscfGlobalPCA
      have hLift : uscfLiftLocal (uscfOrbitSwap cIn cOut)
          (uscfLiftLocal (uscfOrbitSwap cIn cOut) (uscfStreamExch uscfCoxeterStep cfg)) =
          uscfStreamExch uscfCoxeterStep cfg := by
        funext w; exact hInvol (uscfStreamExch uscfCoxeterStep cfg w)
      rw [hLift, hS]
    exact ⟨Function.LeftInverse.injective hL, Function.RightInverse.surjective hR⟩
  exact ⟨hOnIn, hOnOut, hInvol, hEqv, hGlobBij⟩

/-- 3-symbol sharp-minimum alphabet `{empty, pulse, cat}` (`|Σ| = 3`). -/
inductive UscfSym3 where
  | empty | pulse | cat
  deriving DecidableEq, Repr

/-- Canonical `|Σ| = 3` catalyst-free 7-body nucleation pair:
    `A_bin ∪ {0}` (7 pulses, 0 catalysts) ↔ `cat` on `A_bin` plus outer pulse exhaust at `opp(0) = 3`. -/
def uscfCanonMin3In : Fin 24 → UscfSym3 :=
  fun i => if uscfAbinPlus0 i then .pulse else .empty

def uscfCanonMin3Out : Fin 24 → UscfSym3 :=
  fun i => if uscfCanonBinAnchor i then .cat else if i = oppSlot canonA then .pulse else .empty

/-- Background antipodal pulse swap on `UscfSym3`, keeping catalyst lines static. -/
def uscfBgStep3 (cell : Fin 24 → UscfSym3) : Fin 24 → UscfSym3 :=
  fun s => if cell s == .cat || cell (oppSlot s) == .cat then cell s else cell (oppSlot s)

/-- Explicit `|Σ| = 3` catalyst-free full-`W(F_4)`-equivariant local involution combining
    7-body `A_bin ∪ {0}` nucleation, lone-pulse geodesic flight, and static 1-port mirrors. -/
def uscfLocalMin3 (cell : Fin 24 → UscfSym3) : Fin 24 → UscfSym3 :=
  match uscfAllWF4List.find? (fun g => uscfAllPred24 (fun i => uscfCanonMin3In (wf4PermInv g i) == cell i)) with
  | some g => uscfActGen g uscfCanonMin3Out
  | none =>
    match uscfAllWF4List.find? (fun g => uscfAllPred24 (fun i => uscfCanonMin3Out (wf4PermInv g i) == cell i)) with
    | some g => uscfActGen g uscfCanonMin3In
    | none =>
      let bg := uscfBgStep3 cell
      if (uscfAllWF4List.find? (fun g => uscfAllPred24 (fun i => uscfCanonMin3In (wf4PermInv g i) == bg i))).isSome ||
         (uscfAllWF4List.find? (fun g => uscfAllPred24 (fun i => uscfCanonMin3Out (wf4PermInv g i) == bg i))).isSome then
        cell
      else bg

/-- Explicit `|Σ| = 2` pure-binary 4-cycle breather local rule exchanging the disjoint `576`-element
    full-`W(F_4)` orbits of `{0, 4, 1, 12}` and `{0, 4, 2, 15}`. -/
def uscfLocalBin2Breather : (Fin 24 → Bool) → (Fin 24 → Bool) :=
  uscfOrbitSwap uscfBinBreatherIn uscfBinBreatherOut

private theorem uscf_cert_nuc5_and_min3_stab :
    (uscfAllWF4List.filter (fun g =>
      uscfAllPred24 (fun i => uscfCanonNuc5Set (wf4Perm g i) == uscfCanonNuc5Set i)) = [wf4Id]) ∧
    (uscfAllWF4List.filter (fun g =>
      uscfAllPred24 (fun i => uscfCanonBinAnchor (wf4Perm g i) == uscfCanonBinAnchor i)) = [wf4Id]) ∧
    (uscfAllWF4List.filter (fun g =>
      uscfAllPred24 (fun i => uscfAbinPlus0 (wf4Perm g i) == uscfAbinPlus0 i)) = [wf4Id]) ∧
    (uscfAllWF4List.filter (fun g =>
      uscfAllPred24 (fun i => uscfCanonMin3In (wf4PermInv g i) == uscfCanonMin3In i)) = [wf4Id]) ∧
    (uscfAllWF4List.filter (fun g =>
      uscfAllPred24 (fun i => uscfCanonMin3Out (wf4PermInv g i) == uscfCanonMin3Out i)) = [wf4Id]) ∧
    (oppSlot canonA = ⟨3, by decide⟩ ∧
      uscfCanonBinAnchor (oppSlot canonA) = false ∧
      isInQ canonA canonB (oppSlot canonA) = false ∧
      isInP canonA canonB (oppSlot canonA) = false) := by
  decide +kernel

private theorem uscf_cert_bin2_breather :
    (dot4 (d4RootOf canonA) (d4RootOf uscfSlotEPos) = 1 ∧
      mat5Mul (mat5Mul (faceReflection canonA) (faceReflection uscfSlotEPos))
              (mat5Mul (faceReflection canonA) (faceReflection uscfSlotEPos)) = mat5Id) ∧
    (let stabIn := uscfAllWF4List.filter (fun g =>
        uscfAllPred24 (fun i => uscfBinBreatherIn (wf4PermInv g i) == uscfBinBreatherIn i))
      let stabOut := uscfAllWF4List.filter (fun g =>
        uscfAllPred24 (fun i => uscfBinBreatherOut (wf4PermInv g i) == uscfBinBreatherOut i))
      stabIn.length = 2 ∧
      stabIn = stabOut ∧
      stabIn.all (fun g => wf4Perm g canonA == canonA && wf4Perm g uscfSlotEPos == uscfSlotEPos) ∧
      uscfAllWF4List.all (fun g => !(uscfAllPred24 (fun i => uscfBinBreatherIn (wf4PermInv g i) == uscfBinBreatherOut i)))) := by
  decide +kernel

private theorem uscf_localMin3_laws :
    (∀ cell : Fin 24 → UscfSym3, uscfLocalMin3 (uscfLocalMin3 cell) = cell) ∧
    (∀ (g : WF4Elem) (cell : Fin 24 → UscfSym3),
      uscfActGen g (uscfLocalMin3 cell) = uscfLocalMin3 (uscfActGen g cell)) ∧
    Function.Bijective (uscfGlobalPCA uscfCoxeterStep uscfLocalMin3) ∧
    uscfLocalMin3 uscfCanonMin3In = uscfCanonMin3Out ∧
    (∀ a : Fin 24,
      uscfLocalMin3 (fun i => if i = a then .pulse else .empty) =
        (fun i => if i = oppSlot a then .pulse else .empty)) ∧
    (∀ a : Fin 24,
      uscfLocalMin3 (fun i => if i = a then .cat else .empty) =
        (fun i => if i = a then .cat else .empty)) := by
  have hStabIn : ∀ g : WF4Elem, uscfActGen g uscfCanonMin3In = uscfCanonMin3In → g = wf4Id := by
    intro g hg
    have hMem : g ∈ uscfAllWF4List.filter (fun h => uscfAllPred24 (fun i => uscfCanonMin3In (wf4PermInv h i) == uscfCanonMin3In i)) := by
      rw [List.mem_filter]; refine ⟨uscf_mem_allWF4List g, ?_⟩
      rw [uscf_allPred24_eq_true_iff]; intro i
      have hi := congrFun hg i; simp only [uscfActGen] at hi; simp [hi]
    rw [uscf_cert_nuc5_and_min3_stab.2.2.2.1] at hMem; simpa using hMem
  have hStabOut : ∀ g : WF4Elem, uscfActGen g uscfCanonMin3Out = uscfCanonMin3Out → g = wf4Id := by
    intro g hg
    have hMem : g ∈ uscfAllWF4List.filter (fun h => uscfAllPred24 (fun i => uscfCanonMin3Out (wf4PermInv h i) == uscfCanonMin3Out i)) := by
      rw [List.mem_filter]; refine ⟨uscf_mem_allWF4List g, ?_⟩
      rw [uscf_allPred24_eq_true_iff]; intro i
      have hi := congrFun hg i; simp only [uscfActGen] at hi; simp [hi]
    rw [uscf_cert_nuc5_and_min3_stab.2.2.2.2.1] at hMem; simpa using hMem
  have hDisj : ∀ g : WF4Elem, uscfActGen g uscfCanonMin3In ≠ uscfCanonMin3Out := by
    intro g h
    have hAt2 := congrFun h ⟨2, by decide⟩
    have hCat : uscfCanonMin3Out ⟨2, by decide⟩ = .cat := by decide
    rw [hCat] at hAt2; unfold uscfActGen uscfCanonMin3In at hAt2
    split_ifs at hAt2
  have hStab : ∀ g : WF4Elem, uscfActGen g uscfCanonMin3In = uscfCanonMin3In ↔ uscfActGen g uscfCanonMin3Out = uscfCanonMin3Out :=
    fun g => ⟨fun h => by rw [hStabIn g h, uscf_actGen_id], fun h => by rw [hStabOut g h, uscf_actGen_id]⟩
  have hBgInvol : ∀ cell : Fin 24 → UscfSym3, uscfBgStep3 (uscfBgStep3 cell) = cell := fun cell => by
    funext s; have hOpp := (thm_24_facets_geometry.2.1 s).1
    unfold uscfBgStep3; cases h1 : cell s <;> cases h2 : cell (oppSlot s) <;> simp only [h1, hOpp] <;> rfl
  have hBgEqv : ∀ (g : WF4Elem) (cell : Fin 24 → UscfSym3),
      uscfActGen g (uscfBgStep3 cell) = uscfBgStep3 (uscfActGen g cell) := fun g cell => by
    funext s; simp only [uscfActGen, uscfBgStep3, wf4PermInv_opp]
  have hWellIn : ∀ g1 g2 : WF4Elem, uscfActGen g1 uscfCanonMin3In = uscfActGen g2 uscfCanonMin3In →
      uscfActGen g1 uscfCanonMin3Out = uscfActGen g2 uscfCanonMin3Out := by
    intro g1 g2 h
    have hFix : uscfActGen (wf4Mul (wf4Inv g2) g1) uscfCanonMin3In = uscfCanonMin3In := by
      rw [uscf_actGen_mul, h, ← uscf_actGen_mul, wf4Mul_inv_left, uscf_actGen_id]
    have hEq := (hStab _).mp hFix
    calc uscfActGen g1 uscfCanonMin3Out = uscfActGen g2 (uscfActGen (wf4Mul (wf4Inv g2) g1) uscfCanonMin3Out) := by
              rw [← uscf_actGen_mul, ← wf4Mul_assoc, wf4Mul_inv_right, wf4Mul_id_left]
      _ = uscfActGen g2 uscfCanonMin3Out := by rw [hEq]
  have hWellOut : ∀ g1 g2 : WF4Elem, uscfActGen g1 uscfCanonMin3Out = uscfActGen g2 uscfCanonMin3Out →
      uscfActGen g1 uscfCanonMin3In = uscfActGen g2 uscfCanonMin3In := by
    intro g1 g2 h
    have hFix : uscfActGen (wf4Mul (wf4Inv g2) g1) uscfCanonMin3Out = uscfCanonMin3Out := by
      rw [uscf_actGen_mul, h, ← uscf_actGen_mul, wf4Mul_inv_left, uscf_actGen_id]
    have hEq := (hStab _).mpr hFix
    calc uscfActGen g1 uscfCanonMin3In = uscfActGen g2 (uscfActGen (wf4Mul (wf4Inv g2) g1) uscfCanonMin3In) := by
              rw [← uscf_actGen_mul, ← wf4Mul_assoc, wf4Mul_inv_right, wf4Mul_id_left]
      _ = uscfActGen g2 uscfCanonMin3In := by rw [hEq]
  have hOnIn : ∀ g : WF4Elem, uscfLocalMin3 (uscfActGen g uscfCanonMin3In) = uscfActGen g uscfCanonMin3Out := by
    intro g; unfold uscfLocalMin3
    obtain ⟨g', hg'⟩ := (uscf_findOrbit_eq_some_iff uscfCanonMin3In (uscfActGen g uscfCanonMin3In)).mpr ⟨g, rfl⟩
    rw [hg']; have hp := List.find?_some hg'; rw [uscf_allPred24_eq_true_iff] at hp
    exact hWellIn g' g (funext fun i => beq_iff_eq.mp (hp i))
  have hOnOut : ∀ g : WF4Elem, uscfLocalMin3 (uscfActGen g uscfCanonMin3Out) = uscfActGen g uscfCanonMin3In := by
    intro g; unfold uscfLocalMin3
    have hNotIn : uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => uscfCanonMin3In (wf4PermInv h i) == uscfActGen g uscfCanonMin3Out i)) = none := by
      cases hf : uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => uscfCanonMin3In (wf4PermInv h i) == uscfActGen g uscfCanonMin3Out i)) with
      | none => rfl
      | some g' =>
        have hp := List.find?_some hf; rw [uscf_allPred24_eq_true_iff] at hp
        have hEq : uscfActGen g' uscfCanonMin3In = uscfActGen g uscfCanonMin3Out := funext fun i => beq_iff_eq.mp (hp i)
        have hContra : uscfActGen (wf4Mul (wf4Inv g) g') uscfCanonMin3In = uscfCanonMin3Out := by
          rw [uscf_actGen_mul, hEq, ← uscf_actGen_mul, wf4Mul_inv_left, uscf_actGen_id]
        exact absurd hContra (hDisj _)
    rw [hNotIn]
    obtain ⟨g', hg'⟩ := (uscf_findOrbit_eq_some_iff uscfCanonMin3Out (uscfActGen g uscfCanonMin3Out)).mpr ⟨g, rfl⟩
    rw [hg']; have hp := List.find?_some hg'; rw [uscf_allPred24_eq_true_iff] at hp
    exact hWellOut g' g (funext fun i => beq_iff_eq.mp (hp i))
  have hFindNone : ∀ (t c : Fin 24 → UscfSym3), (¬ ∃ g, uscfActGen g t = c) →
      uscfAllWF4List.find? (fun g => uscfAllPred24 (fun i => t (wf4PermInv g i) == c i)) = none := fun t c h => by
    cases hf : uscfAllWF4List.find? (fun g => uscfAllPred24 (fun i => t (wf4PermInv g i) == c i)) with
    | none => rfl | some g => exact absurd ((uscf_findOrbit_eq_some_iff t c).mp ⟨g, hf⟩) h
  have hFindIsSome : ∀ (t c : Fin 24 → UscfSym3),
      (uscfAllWF4List.find? (fun g => uscfAllPred24 (fun i => t (wf4PermInv g i) == c i))).isSome = true ↔
      (∃ g, uscfActGen g t = c) := fun t c => by
    rw [← uscf_findOrbit_eq_some_iff]
    cases uscfAllWF4List.find? (fun g => uscfAllPred24 (fun i => t (wf4PermInv g i) == c i)) <;> simp
  have hInvol : ∀ cell : Fin 24 → UscfSym3, uscfLocalMin3 (uscfLocalMin3 cell) = cell := by
    intro cell
    by_cases hIn : ∃ g, uscfActGen g uscfCanonMin3In = cell
    · rcases hIn with ⟨g, rfl⟩; rw [hOnIn g, hOnOut g]
    · by_cases hOut : ∃ g, uscfActGen g uscfCanonMin3Out = cell
      · rcases hOut with ⟨g, rfl⟩; rw [hOnOut g, hOnIn g]
      · have hn1 := hFindNone uscfCanonMin3In cell hIn
        have hn2 := hFindNone uscfCanonMin3Out cell hOut
        by_cases hBgOrb : (∃ g, uscfActGen g uscfCanonMin3In = uscfBgStep3 cell) ∨
            (∃ g, uscfActGen g uscfCanonMin3Out = uscfBgStep3 cell)
        · have hG : ((uscfAllWF4List.find? (fun g => uscfAllPred24 (fun i => uscfCanonMin3In (wf4PermInv g i) == uscfBgStep3 cell i))).isSome ||
              (uscfAllWF4List.find? (fun g => uscfAllPred24 (fun i => uscfCanonMin3Out (wf4PermInv g i) == uscfBgStep3 cell i))).isSome) = true := by
            rw [Bool.or_eq_true, hFindIsSome, hFindIsSome]; exact hBgOrb
          have hFix : uscfLocalMin3 cell = cell := by unfold uscfLocalMin3; rw [hn1, hn2]; dsimp only; rw [hG]; rfl
          rw [hFix, hFix]
        · have hnb1 := hFindNone uscfCanonMin3In (uscfBgStep3 cell) (fun h => hBgOrb (Or.inl h))
          have hnb2 := hFindNone uscfCanonMin3Out (uscfBgStep3 cell) (fun h => hBgOrb (Or.inr h))
          have hStep1 : uscfLocalMin3 cell = uscfBgStep3 cell := by
            unfold uscfLocalMin3; rw [hn1, hn2]; dsimp only; rw [hnb1, hnb2]; rfl
          rw [hStep1]; unfold uscfLocalMin3; rw [hnb1, hnb2]; dsimp only
          rw [hBgInvol cell, hn1, hn2]; rfl
  have hEqv : ∀ (g : WF4Elem) (cell : Fin 24 → UscfSym3),
      uscfActGen g (uscfLocalMin3 cell) = uscfLocalMin3 (uscfActGen g cell) := by
    intro g cell
    have hShift : ∀ (t c : Fin 24 → UscfSym3), (∃ h, uscfActGen h t = uscfActGen g c) ↔ (∃ h, uscfActGen h t = c) := fun t c => by
      constructor
      · rintro ⟨h, hh⟩; refine ⟨wf4Mul (wf4Inv g) h, ?_⟩
        rw [uscf_actGen_mul, hh, ← uscf_actGen_mul, wf4Mul_inv_left, uscf_actGen_id]
      · rintro ⟨h, hh⟩; exact ⟨wf4Mul g h, by rw [uscf_actGen_mul, hh]⟩
    by_cases hIn : ∃ h, uscfActGen h uscfCanonMin3In = cell
    · rcases hIn with ⟨h, rfl⟩; rw [hOnIn h, ← uscf_actGen_mul, ← uscf_actGen_mul, hOnIn (wf4Mul g h)]
    · by_cases hOut : ∃ h, uscfActGen h uscfCanonMin3Out = cell
      · rcases hOut with ⟨h, rfl⟩; rw [hOnOut h, ← uscf_actGen_mul, ← uscf_actGen_mul, hOnOut (wf4Mul g h)]
      · have hn1 := hFindNone uscfCanonMin3In cell hIn
        have hn2 := hFindNone uscfCanonMin3Out cell hOut
        have hn1g := hFindNone uscfCanonMin3In (uscfActGen g cell) (fun hc => hIn ((hShift _ _).mp hc))
        have hn2g := hFindNone uscfCanonMin3Out (uscfActGen g cell) (fun hc => hOut ((hShift _ _).mp hc))
        unfold uscfLocalMin3; rw [hn1, hn2, hn1g, hn2g]; dsimp only
        rw [← hBgEqv g cell]
        have hCond :
            ((uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => uscfCanonMin3In (wf4PermInv h i) == uscfBgStep3 cell i))).isSome ||
             (uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => uscfCanonMin3Out (wf4PermInv h i) == uscfBgStep3 cell i))).isSome) =
            ((uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => uscfCanonMin3In (wf4PermInv h i) == uscfActGen g (uscfBgStep3 cell) i))).isSome ||
             (uscfAllWF4List.find? (fun h => uscfAllPred24 (fun i => uscfCanonMin3Out (wf4PermInv h i) == uscfActGen g (uscfBgStep3 cell) i))).isSome) := by
          apply Bool.eq_iff_iff.mpr
          simp only [Bool.or_eq_true, hFindIsSome, hShift]
        rw [hCond]; split_ifs <;> rfl
  have hGlobBij : Function.Bijective (uscfGlobalPCA uscfCoxeterStep uscfLocalMin3) := by
    have hStep : ∀ (w : Mat5) (s : Fin 24), uscfCoxeterStep (uscfCoxeterStep w s) s = w := by
      intro w s; unfold uscfCoxeterStep; apply Matrix.of.injective
      have hRefl : mat5Mul (faceReflection s) (faceReflection s) = mat5Id :=
        thm_reflection_involution (facetNormal s) (thm_24_facets_geometry.2.2.1 s)
      rw [toMat5_mul, toMat5_mul, Matrix.mul_assoc, ← toMat5_mul, hRefl, toMat5_id, mul_one]
    have hS : ∀ cfg : Mat5 → Fin 24 → UscfSym3, uscfStreamExch uscfCoxeterStep (uscfStreamExch uscfCoxeterStep cfg) = cfg :=
      fun cfg => by funext w s; unfold uscfStreamExch; rw [hStep w s]
    have hL : ∀ cfg, uscfGlobalPCAInv uscfCoxeterStep uscfLocalMin3
        (uscfGlobalPCA uscfCoxeterStep uscfLocalMin3 cfg) = cfg := fun cfg => by
      unfold uscfGlobalPCAInv uscfGlobalPCA; rw [hS]; funext w; exact hInvol (cfg w)
    have hR : ∀ cfg, uscfGlobalPCA uscfCoxeterStep uscfLocalMin3
        (uscfGlobalPCAInv uscfCoxeterStep uscfLocalMin3 cfg) = cfg := fun cfg => by
      unfold uscfGlobalPCAInv uscfGlobalPCA
      have hLift : uscfLiftLocal uscfLocalMin3 (uscfLiftLocal uscfLocalMin3 (uscfStreamExch uscfCoxeterStep cfg)) =
          uscfStreamExch uscfCoxeterStep cfg := by
        funext w; exact hInvol (uscfStreamExch uscfCoxeterStep cfg w)
      rw [hLift, hS]
    exact ⟨Function.LeftInverse.injective hL, Function.RightInverse.surjective hR⟩
  have hNuc : uscfLocalMin3 uscfCanonMin3In = uscfCanonMin3Out := by
    have h := hOnIn wf4Id; rw [uscf_actGen_id, uscf_actGen_id] at h; exact h
  have hCountNotOrb : ∀ (c : Fin 24 → UscfSym3),
      uscfCountPred24 (fun i => !(c i == .empty)) = 1 →
      (¬ ∃ g, uscfActGen g uscfCanonMin3In = c) ∧ (¬ ∃ g, uscfActGen g uscfCanonMin3Out = c) := by
    intro c hc
    have hIn7 : uscfCountPred24 (fun i => !(uscfCanonMin3In i == .empty)) = 7 := by decide
    have hOut7 : uscfCountPred24 (fun i => !(uscfCanonMin3Out i == .empty)) = 7 := by decide
    constructor
    · rintro ⟨g, rfl⟩
      have hEq : uscfCountPred24 (fun i => !(uscfActGen g uscfCanonMin3In i == .empty)) = 7 := by
        rw [← hIn7]; exact uscf_countPred24_comp_equiv (uscfWf4Equiv g).symm (fun i => !(uscfCanonMin3In i == .empty))
      omega
    · rintro ⟨g, rfl⟩
      have hEq : uscfCountPred24 (fun i => !(uscfActGen g uscfCanonMin3Out i == .empty)) = 7 := by
        rw [← hOut7]; exact uscf_countPred24_comp_equiv (uscfWf4Equiv g).symm (fun i => !(uscfCanonMin3Out i == .empty))
      omega
  have hSingleCnt : ∀ (s : UscfSym3) (a : Fin 24), s ≠ .empty →
      uscfCountPred24 (fun i => !((if i = a then s else .empty) == .empty)) = 1 := by
    intro s a hs
    rw [uscf_countPred24_eq_card]
    have hSet : Finset.univ.filter (fun i : Fin 24 => (!((if i = a then s else .empty) == .empty)) = true) = {a} := by
      ext i; simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_singleton]
      by_cases hi : i = a <;> simp [hi, hs]
    rw [hSet, Finset.card_singleton]
  have hLonePulse : ∀ a : Fin 24,
      uscfLocalMin3 (fun i => if i = a then .pulse else .empty) =
        (fun i => if i = oppSlot a then .pulse else .empty) := by
    intro a
    let c : Fin 24 → UscfSym3 := fun i => if i = a then .pulse else .empty
    have hBg : uscfBgStep3 c = fun i => if i = oppSlot a then .pulse else .empty := by
      funext s; have hOpp := (thm_24_facets_geometry.2.1 s).1; have hOppA := (thm_24_facets_geometry.2.1 a).1
      unfold uscfBgStep3; dsimp only [c]
      by_cases h1 : s = a
      · subst h1; have hne : oppSlot s ≠ s := (thm_24_facets_geometry.2.1 s).2
        simp [hne, hne.symm]
      · by_cases h2 : oppSlot s = a
        · subst h2; simp [h1, hOpp]
        · have h3 : s ≠ oppSlot a := fun h => h2 (by rw [h, hOppA])
          simp [h1, h2, h3]
    have hNoC := hCountNotOrb c (hSingleCnt .pulse a (by decide))
    have hNoBg := hCountNotOrb (uscfBgStep3 c) (by rw [hBg]; exact hSingleCnt .pulse (oppSlot a) (by decide))
    unfold uscfLocalMin3
    rw [hFindNone _ _ hNoC.1, hFindNone _ _ hNoC.2]; dsimp only
    rw [hFindNone _ _ hNoBg.1, hFindNone _ _ hNoBg.2]; exact hBg
  have hLoneCat : ∀ a : Fin 24,
      uscfLocalMin3 (fun i => if i = a then .cat else .empty) =
        (fun i => if i = a then .cat else .empty) := by
    intro a
    let c : Fin 24 → UscfSym3 := fun i => if i = a then .cat else .empty
    have hBg : uscfBgStep3 c = c := by
      funext s; unfold uscfBgStep3; dsimp only [c]
      by_cases h1 : s = a
      · simp [h1]
      · by_cases h2 : oppSlot s = a
        · simp [h1, h2]
        · simp [h1, h2]
    have hNoC := hCountNotOrb c (hSingleCnt .cat a (by decide))
    unfold uscfLocalMin3
    rw [hFindNone _ _ hNoC.1, hFindNone _ _ hNoC.2]; dsimp only
    rw [hBg, hFindNone _ _ hNoC.1, hFindNone _ _ hNoC.2]; rfl
  exact ⟨hInvol, hEqv, hGlobBij, hNuc, hLonePulse, hLoneCat⟩

private theorem uscf_localBin2Breather_laws :
    (∀ cell : Fin 24 → Bool, uscfLocalBin2Breather (uscfLocalBin2Breather cell) = cell) ∧
    (∀ (g : WF4Elem) (cell : Fin 24 → Bool),
      uscfActGen g (uscfLocalBin2Breather cell) = uscfLocalBin2Breather (uscfActGen g cell)) ∧
    Function.Bijective (uscfGlobalPCA uscfCoxeterStep uscfLocalBin2Breather) ∧
    uscfLocalBin2Breather uscfBinBreatherIn = uscfBinBreatherOut := by
  have hDisj : ∀ g : WF4Elem, uscfActGen g uscfBinBreatherIn ≠ uscfBinBreatherOut := by
    intro g h
    have hAll := List.all_eq_true.mp uscf_cert_bin2_breather.2.2.2.2 g (uscf_mem_allWF4List g)
    have hTrue : uscfAllPred24 (fun i => uscfBinBreatherIn (wf4PermInv g i) == uscfBinBreatherOut i) = true := by
      rw [uscf_allPred24_eq_true_iff]; intro i
      have hi := congrFun h i; simp only [uscfActGen] at hi; simp [hi]
    simp [hTrue] at hAll
  have hStab : ∀ g : WF4Elem,
      uscfActGen g uscfBinBreatherIn = uscfBinBreatherIn ↔
      uscfActGen g uscfBinBreatherOut = uscfBinBreatherOut := by
    intro g
    have hEq := uscf_cert_bin2_breather.2.2.1
    have hMem :
        g ∈ uscfAllWF4List.filter (fun h => uscfAllPred24 (fun i => uscfBinBreatherIn (wf4PermInv h i) == uscfBinBreatherIn i)) ↔
        g ∈ uscfAllWF4List.filter (fun h => uscfAllPred24 (fun i => uscfBinBreatherOut (wf4PermInv h i) == uscfBinBreatherOut i)) := by
      rw [hEq]
    simp only [List.mem_filter, uscf_mem_allWF4List, true_and, uscf_allPred24_eq_true_iff, beq_iff_eq] at hMem
    constructor
    · intro h; funext i; exact hMem.mp (fun j => congrFun h j) i
    · intro h; funext i; exact hMem.mpr (fun j => congrFun h j) i
  obtain ⟨hOnIn, _, hInvol, hEqv, hBij⟩ := uscf_orbitSwap_laws uscfBinBreatherIn uscfBinBreatherOut hDisj hStab
  have hStep : uscfLocalBin2Breather uscfBinBreatherIn = uscfBinBreatherOut := by
    have h := hOnIn wf4Id; rw [uscf_actGen_id, uscf_actGen_id] at h; exact h
  exact ⟨hInvol, hEqv, hBij, hStep⟩

private theorem uscf_global_cf5_bijective :
    Function.Bijective (uscfGlobalPCA uscfCoxeterStep uscfLocalCatalystFree5) := by
  have hStep : ∀ (w : Mat5) (s : Fin 24), uscfCoxeterStep (uscfCoxeterStep w s) s = w := by
    intro w s; unfold uscfCoxeterStep
    apply Matrix.of.injective
    have hRefl : mat5Mul (faceReflection s) (faceReflection s) = mat5Id :=
      thm_reflection_involution (facetNormal s) (thm_24_facets_geometry.2.2.1 s)
    rw [toMat5_mul, toMat5_mul, Matrix.mul_assoc, ← toMat5_mul, hRefl, toMat5_id, mul_one]
  have hS : ∀ cfg : Mat5 → Fin 24 → UscfSym5, uscfStreamExch uscfCoxeterStep (uscfStreamExch uscfCoxeterStep cfg) = cfg :=
    fun cfg => by funext w s; unfold uscfStreamExch; rw [hStep w s]
  have hL : ∀ cfg, uscfGlobalPCAInv uscfCoxeterStep uscfLocalCatalystFree5Inv
      (uscfGlobalPCA uscfCoxeterStep uscfLocalCatalystFree5 cfg) = cfg := fun cfg => by
    unfold uscfGlobalPCAInv uscfGlobalPCA; rw [hS]; funext w; exact uscf_localCF5Core_inverse false (cfg w)
  have hR : ∀ cfg, uscfGlobalPCA uscfCoxeterStep uscfLocalCatalystFree5
      (uscfGlobalPCAInv uscfCoxeterStep uscfLocalCatalystFree5Inv cfg) = cfg := fun cfg => by
    unfold uscfGlobalPCAInv uscfGlobalPCA
    have hLift : uscfLiftLocal uscfLocalCatalystFree5
        (uscfLiftLocal uscfLocalCatalystFree5Inv (uscfStreamExch uscfCoxeterStep cfg)) =
        uscfStreamExch uscfCoxeterStep cfg := by
      funext w; exact uscf_localCF5Core_inverse true (uscfStreamExch uscfCoxeterStep cfg w)
    rw [hLift, hS]
  exact ⟨Function.LeftInverse.injective hL, Function.RightInverse.surjective hR⟩

/-- **Headline Theorem 3 (Truly Catalyst-Free Full-`W(F_4)` Self-Assembly & Sharp `|Σ| = 3` / `|Σ| = 2` Local Rules):**
    1. Outer-facing 3-body mirror nucleation `M+ ↔ M-` has exact stabilizer order `2` and identical
       stabilizer `uscfAsymTriStab a b c = uscfAsymMirStab a b c` across ALL `576` asymmetric Gram
       triangles `(a, b, c)`, while 5-body handed `k = 4` anchor nucleation `{0,1,12,11,17}` has
       trivial full-`W(F_4)` stabilizer `{wf4Id}` (`1,152`-element regular orbit).
    2. `uscfLocalCatalystFree5` is unconditionally bijective across ALL `5^24` states
       (`uscfLocalCatalystFree5Inv` is its exact two-sided inverse), unconditionally `1,152`-element
       `W(F_4)`-equivariant (proper and improper), and globally bijective on infinite `{3,4,3,4}`
       via `uscfGlobalPCA uscfCoxeterStep uscfLocalCatalystFree5`.
    3. Sharp minimum `|Σ| = 3`: the explicit local involution `uscfLocalMin3` on `UscfSym3` is
       unconditionally bijective locally and globally on `{3,4,3,4}`, full-`W(F_4)`-equivariant,
       realizes 7-body catalyst-free nucleation `A_bin ∪ {0} ↔ (cat@A_bin, pulse@3)`, supports
       empty-space lone-pulse geodesic flight, and holds static 1-port mirrors, while the
       `|Σ| = 2` `N_occ = 1` dichotomy forces `|Σ| ≥ 3` for simultaneous flight and static mirrors.
    4. Pure-binary `|Σ| = 2` 4-cycle breather `(F_0 F_4)^2 = I_5`: the explicit local involution
       `uscfLocalBin2Breather` on `Fin 24 → Bool` is unconditionally bijective locally and globally
       on `{3,4,3,4}`, full-`W(F_4)`-equivariant, and exchanges the disjoint `576`-element orbits
       of `{0, 4, 1, 12}` and `{0, 4, 2, 15}` with identical order-`2` `{0, 4}`-fixing stabilizers. -/
theorem thm_uscf_catalyst_free_wf4_and_min_alphabet :
    ((List.finRange 24).flatMap (fun a =>
      (List.finRange 24).flatMap (fun b =>
        ((List.finRange 24).filter fun c => uscfIsAsymTri a b c)))).length = 576 ∧
    (∀ a b c : Fin 24, uscfIsAsymTri a b c = true →
      (uscfAsymTriStab a b c).length = 2 ∧ uscfAsymTriStab a b c = uscfAsymMirStab a b c) ∧
    (uscfAllWF4List.filter (fun g =>
      uscfAllPred24 (fun i => uscfCanonNuc5Set (wf4Perm g i) == uscfCanonNuc5Set i)) = [wf4Id]) ∧
    (∀ cell : Fin 24 → UscfSym5, uscfLocalCatalystFree5Inv (uscfLocalCatalystFree5 cell) = cell) ∧
    (∀ cell : Fin 24 → UscfSym5, uscfLocalCatalystFree5 (uscfLocalCatalystFree5Inv cell) = cell) ∧
    (∀ (g : WF4Elem) (cell : Fin 24 → UscfSym5),
      uscfActSym5 g (uscfLocalCatalystFree5 cell) = uscfLocalCatalystFree5 (uscfActSym5 g cell)) ∧
    Function.Bijective (uscfGlobalPCA uscfCoxeterStep uscfLocalCatalystFree5) ∧
    ((∀ cell : Fin 24 → UscfSym3, uscfLocalMin3 (uscfLocalMin3 cell) = cell) ∧
     (∀ (g : WF4Elem) (cell : Fin 24 → UscfSym3),
       uscfActGen g (uscfLocalMin3 cell) = uscfLocalMin3 (uscfActGen g cell)) ∧
     Function.Bijective (uscfGlobalPCA uscfCoxeterStep uscfLocalMin3) ∧
     uscfLocalMin3 uscfCanonMin3In = uscfCanonMin3Out ∧
     (∀ a : Fin 24,
       uscfLocalMin3 (fun i => if i = a then .pulse else .empty) =
         (fun i => if i = oppSlot a then .pulse else .empty)) ∧
     (∀ a : Fin 24,
       uscfLocalMin3 (fun i => if i = a then .cat else .empty) =
         (fun i => if i = a then .cat else .empty))) ∧
    (∀ (L : (Fin 24 → Bool) → (Fin 24 → Bool)),
      (∀ (g : WF4Elem), wf4Det g = 1 → ∀ cell, uscfActBin2 g (L cell) = L (uscfActBin2 g cell)) →
      (∀ cell, uscfCountOccBin (L cell) = uscfCountOccBin cell) →
      (∀ a : Fin 24, L (uscfSingleBin a) = uscfSingleBin a) ∨
      (∀ a : Fin 24, L (uscfSingleBin a) = uscfSingleBin (oppSlot a))) ∧
    (mat5Mul (mat5Mul (faceReflection canonA) (faceReflection uscfSlotEPos))
             (mat5Mul (faceReflection canonA) (faceReflection uscfSlotEPos)) = mat5Id ∧
     (uscfAllWF4List.filter (fun g =>
        uscfAllPred24 (fun i => uscfBinBreatherIn (wf4PermInv g i) == uscfBinBreatherIn i))).length = 2 ∧
     uscfAllWF4List.filter (fun g =>
        uscfAllPred24 (fun i => uscfBinBreatherIn (wf4PermInv g i) == uscfBinBreatherIn i)) =
     uscfAllWF4List.filter (fun g =>
        uscfAllPred24 (fun i => uscfBinBreatherOut (wf4PermInv g i) == uscfBinBreatherOut i)) ∧
     (∀ cell : Fin 24 → Bool, uscfLocalBin2Breather (uscfLocalBin2Breather cell) = cell) ∧
     (∀ (g : WF4Elem) (cell : Fin 24 → Bool),
       uscfActGen g (uscfLocalBin2Breather cell) = uscfLocalBin2Breather (uscfActGen g cell)) ∧
     Function.Bijective (uscfGlobalPCA uscfCoxeterStep uscfLocalBin2Breather) ∧
     uscfLocalBin2Breather uscfBinBreatherIn = uscfBinBreatherOut) :=
  ⟨uscf_cert_asym_tri.1,
   uscf_all_576_asymTri_stab_match,
   uscf_cert_nuc5_and_min3_stab.1,
   uscf_localCF5Core_inverse false,
   uscf_localCF5Core_inverse true,
   uscf_localCF5Core_equivariant false,
   uscf_global_cf5_bijective,
   uscf_localMin3_laws,
   uscf_binary_nocc1_dichotomy,
   ⟨uscf_cert_bin2_breather.1.2,
    uscf_cert_bin2_breather.2.1,
    uscf_cert_bin2_breather.2.2.1,
    uscf_localBin2Breather_laws.1,
    uscf_localBin2Breather_laws.2.1,
    uscf_localBin2Breather_laws.2.2.1,
    uscf_localBin2Breather_laws.2.2.2⟩⟩

end CatalystFreeWF4

/-! ============================================================================================
    SECTION 4: 24-Color `forwardOrder` Geodesic, Abelianization, `T5` Counter & One-Sided Wires
    ============================================================================================ -/

section ForwardOrderAndWires

/-- The 24-color forward generator order `[0, 1, ..., 23]`. -/
def uscfForwardOrder : List (Fin 24) := List.finRange 24

/-- Right descent list of a word `w` in the right-angled Coxeter group `W(Γ_24)`. -/
def uscfRightDescents (w : List (Fin 24)) : List (Fin 24) :=
  (w.reverse.foldl (fun (acc : List (Fin 24) × List (Fin 24)) g =>
    let (desc, seen) := acc
    if seen.all (fun h => h != g && uscfAdj g h) then (g :: desc, g :: seen)
    else (desc, g :: seen)) ([], [])).1

/-- Left descent list of a word `w` in `W(Γ_24)`. -/
def uscfLeftDescents (w : List (Fin 24)) : List (Fin 24) :=
  uscfRightDescents w.reverse

/-- `k`-fold repetition of `uscfForwardOrder = [0, 1, ..., 23]`. -/
def uscfForwardPow (k : Nat) : List (Fin 24) :=
  (List.replicate k uscfForwardOrder).flatten

/-- A word `w` is Tits-reduced in `W(Γ_24)` when no two identical letters `w[i] = w[j]` (`i < j`)
    commute with every intervening letter `w[m]` (`i < m < j`). -/
def UscfTitsReduced (w : List (Fin 24)) : Prop :=
  ∀ (i j : Nat) (hi : i < w.length) (hj : j < w.length),
    i < j → w[i] = w[j] → ∃ (m : Nat) (hm : m < w.length), i < m ∧ m < j ∧ uscfAdj w[i] w[m] = false

/-- `(ℤ/2)^24` abelianization parity vector of a word `w : List (Fin 24)`. -/
def uscfAbParity (w : List (Fin 24)) (g : Fin 24) : Bool :=
  w.foldl (fun acc x => if x == g then !acc else acc) false

private theorem uscf_abParity_append (u v : List (Fin 24)) (g : Fin 24) :
    uscfAbParity (u ++ v) g = xor (uscfAbParity u g) (uscfAbParity v g) := by
  have hInit : ∀ (l : List (Fin 24)) (b : Bool),
      l.foldl (fun acc x => if x == g then !acc else acc) b = xor b (uscfAbParity l g) := by
    intro l; induction l with
    | nil => intro b; simp [uscfAbParity]
    | cons a as ih =>
      intro b; unfold uscfAbParity; simp only [List.foldl_cons]; rw [ih, ih]
      cases b <;> cases (a == g) <;> cases uscfAbParity as g <;> rfl
  unfold uscfAbParity; rw [List.foldl_append]; exact hInit v _

private theorem uscf_abParity_nodup_mem (u : List (Fin 24)) (hnd : u.Nodup) (g : Fin 24) (hg : g ∈ u) :
    uscfAbParity u g = true := by
  induction u with
  | nil => cases hg
  | cons a as ih =>
    rw [List.nodup_cons] at hnd
    have hZero : ∀ (l : List (Fin 24)), g ∉ l → uscfAbParity l g = false := by
      intro l; induction l with
      | nil => intro _; rfl
      | cons x xs ihL =>
        intro hnm
        have hx : x ≠ g := fun h => hnm (by simp [h])
        have hxs : g ∉ xs := fun h => hnm (List.mem_cons_of_mem x h)
        change uscfAbParity ([x] ++ xs) g = false
        rw [uscf_abParity_append, ihL hxs]
        simp [uscfAbParity, hx]
    change uscfAbParity ([a] ++ as) g = true
    rw [uscf_abParity_append]
    rcases List.mem_cons.mp hg with rfl | hIn
    · rw [hZero as hnd.1]; simp [uscfAbParity]
    · have ha : a ≠ g := fun h => hnd.1 (h ▸ hIn)
      rw [ih hnd.2 hIn]; simp [uscfAbParity, ha]

/-- Elementary one-step Coxeter relation of `W(Γ_24)`: involution `s_a^2 = 1` and right-angled
    commutation `s_a s_b = s_b s_a` for adjacent facets `uscfAdj a b = true`. -/
inductive UscfRacgRelStep : List (Fin 24) → List (Fin 24) → Prop where
  | cancel (p q : List (Fin 24)) (a : Fin 24) : UscfRacgRelStep (p ++ a :: a :: q) (p ++ q)
  | insert (p q : List (Fin 24)) (a : Fin 24) : UscfRacgRelStep (p ++ q) (p ++ a :: a :: q)
  | comm (p q : List (Fin 24)) (a b : Fin 24) (h : uscfAdj a b = true) :
      UscfRacgRelStep (p ++ a :: b :: q) (p ++ b :: a :: q)

/-- Exact `RACG24` word equivalence generated by all `W(Γ_24)` Coxeter relations. -/
def UscfRacgEquiv : List (Fin 24) → List (Fin 24) → Prop :=
  Relation.ReflTransGen UscfRacgRelStep

/-- Matrix evaluation of a generator word in `O(4,1)` via `faceReflection`. -/
def uscfWordMat5 (w : List (Fin 24)) : Mat5 :=
  w.foldl (fun acc g => mat5Mul acc (faceReflection g)) mat5Id

private theorem uscf_abParity_racg_step {u v : List (Fin 24)} (h : UscfRacgRelStep u v) (g : Fin 24) :
    uscfAbParity u g = uscfAbParity v g := by
  cases h with
  | cancel p q a =>
    change uscfAbParity (p ++ ([a] ++ ([a] ++ q))) g = uscfAbParity (p ++ q) g
    simp only [uscf_abParity_append]
    cases uscfAbParity p g <;> cases uscfAbParity [a] g <;> cases uscfAbParity q g <;> rfl
  | insert p q a =>
    change uscfAbParity (p ++ q) g = uscfAbParity (p ++ ([a] ++ ([a] ++ q))) g
    simp only [uscf_abParity_append]
    cases uscfAbParity p g <;> cases uscfAbParity [a] g <;> cases uscfAbParity q g <;> rfl
  | comm p q a b _ =>
    change uscfAbParity (p ++ ([a] ++ ([b] ++ q))) g = uscfAbParity (p ++ ([b] ++ ([a] ++ q))) g
    simp only [uscf_abParity_append]
    cases uscfAbParity p g <;> cases uscfAbParity [a] g <;> cases uscfAbParity [b] g <;> cases uscfAbParity q g <;> rfl

/-- Genuine `RACG24` abelianization homomorphism invariance: `uscfAbParity` is invariant under
    arbitrary sequences of `W(Γ_24)` Coxeter involution and commutation rewrites. -/
private theorem uscf_abParity_racg_equiv {u v : List (Fin 24)} (h : UscfRacgEquiv u v) (g : Fin 24) :
    uscfAbParity u g = uscfAbParity v g := by
  induction h with
  | refl => rfl
  | tail _ hStep ih => exact ih.trans (uscf_abParity_racg_step hStep g)

private theorem uscf_wordMat5_append (u v : List (Fin 24)) :
    uscfWordMat5 (u ++ v) = mat5Mul (uscfWordMat5 u) (uscfWordMat5 v) := by
  have hInit : ∀ (l : List (Fin 24)) (M : Mat5),
      l.foldl (fun acc g => mat5Mul acc (faceReflection g)) M = mat5Mul M (uscfWordMat5 l) := by
    intro l; induction l with
    | nil =>
      intro M; unfold uscfWordMat5; simp only [List.foldl_nil]
      apply Matrix.of.injective; rw [toMat5_mul, toMat5_id, mul_one]
    | cons a as ih =>
      intro M; unfold uscfWordMat5; simp only [List.foldl_cons]
      rw [ih (mat5Mul M (faceReflection a)), ih (mat5Mul mat5Id (faceReflection a))]
      apply Matrix.of.injective
      simp only [toMat5_mul, toMat5_id, one_mul, Matrix.mul_assoc]
  unfold uscfWordMat5; rw [List.foldl_append]; exact hInit v _

private theorem uscf_faceReflection_comm :
    ∀ a b : Fin 24, uscfAdj a b = true →
      mat5Mul (faceReflection a) (faceReflection b) = mat5Mul (faceReflection b) (faceReflection a) := by
  decide +kernel

/-- Matrix homomorphism soundness: `UscfRacgEquiv` preserves `{3,4,3,4}` `Mat5` reflection products. -/
private theorem uscf_wordMat5_racg_equiv {u v : List (Fin 24)} (h : UscfRacgEquiv u v) :
    uscfWordMat5 u = uscfWordMat5 v := by
  have hStep : ∀ {x y : List (Fin 24)}, UscfRacgRelStep x y → uscfWordMat5 x = uscfWordMat5 y := by
    intro x y hS
    cases hS with
    | cancel p q a =>
      change uscfWordMat5 (p ++ ([a, a] ++ q)) = uscfWordMat5 (p ++ q)
      rw [uscf_wordMat5_append, uscf_wordMat5_append, uscf_wordMat5_append]
      have hAA : uscfWordMat5 [a, a] = mat5Id := by
        have hRefl : mat5Mul (faceReflection a) (faceReflection a) = mat5Id :=
          thm_reflection_involution (facetNormal a) (thm_24_facets_geometry.2.2.1 a)
        unfold uscfWordMat5; simp only [List.foldl_cons, List.foldl_nil]
        apply Matrix.of.injective; rw [toMat5_mul, toMat5_mul, toMat5_id, one_mul, ← toMat5_mul, hRefl, toMat5_id]
      rw [hAA]; apply Matrix.of.injective; simp only [toMat5_mul, toMat5_id, one_mul]
    | insert p q a =>
      change uscfWordMat5 (p ++ q) = uscfWordMat5 (p ++ ([a, a] ++ q))
      rw [uscf_wordMat5_append, uscf_wordMat5_append, uscf_wordMat5_append]
      have hAA : uscfWordMat5 [a, a] = mat5Id := by
        have hRefl : mat5Mul (faceReflection a) (faceReflection a) = mat5Id :=
          thm_reflection_involution (facetNormal a) (thm_24_facets_geometry.2.2.1 a)
        unfold uscfWordMat5; simp only [List.foldl_cons, List.foldl_nil]
        apply Matrix.of.injective; rw [toMat5_mul, toMat5_mul, toMat5_id, one_mul, ← toMat5_mul, hRefl, toMat5_id]
      rw [hAA]; apply Matrix.of.injective; simp only [toMat5_mul, toMat5_id, one_mul]
    | comm p q a b hab =>
      change uscfWordMat5 (p ++ ([a, b] ++ q)) = uscfWordMat5 (p ++ ([b, a] ++ q))
      rw [uscf_wordMat5_append, uscf_wordMat5_append, uscf_wordMat5_append, uscf_wordMat5_append]
      have hAB : uscfWordMat5 [a, b] = uscfWordMat5 [b, a] := by
        unfold uscfWordMat5; simp only [List.foldl_cons, List.foldl_nil]
        apply Matrix.of.injective
        rw [toMat5_mul, toMat5_mul, toMat5_mul, toMat5_mul, toMat5_id, one_mul, one_mul,
            ← toMat5_mul, ← toMat5_mul, uscf_faceReflection_comm a b hab]
      rw [hAB]
  induction h with
  | refl => rfl
  | tail _ hS ih => exact ih.trans (hStep hS)

private theorem uscf_racg_not_trivial_of_odd_parity (u : List (Fin 24))
    (h : ∃ g : Fin 24, uscfAbParity u g = true) : ¬ UscfRacgEquiv u [] := by
  intro hEq
  rcases h with ⟨g, hg⟩
  have hInv := uscf_abParity_racg_equiv hEq g
  rw [hg] at hInv
  exact Bool.noConfusion hInv

private theorem uscf_racg_not_trivial_of_nodup_nonempty (u : List (Fin 24))
    (hnd : u.Nodup) (hne : u ≠ []) : ¬ UscfRacgEquiv u [] := by
  cases u with
  | nil => exact absurd rfl hne
  | cons a as =>
    exact uscf_racg_not_trivial_of_odd_parity (a :: as)
      ⟨a, uscf_abParity_nodup_mem (a :: as) hnd a List.mem_cons_self⟩

private theorem uscf_forwardPow_length (k : Nat) : (uscfForwardPow k).length = 24 * k := by
  induction k with
  | zero => rfl
  | succ n ih =>
    simp only [uscfForwardPow, List.replicate_succ, List.flatten_cons, List.length_append]
    have h24 : uscfForwardOrder.length = 24 := by decide
    change uscfForwardOrder.length + (uscfForwardPow n).length = 24 * (n + 1)
    rw [h24, ih]; omega

private theorem uscf_forwardPow_getElem (k i : Nat) (hi : i < (uscfForwardPow k).length) :
    (uscfForwardPow k)[i] = ⟨i % 24, Nat.mod_lt i (by decide)⟩ := by
  induction k generalizing i with
  | zero => simp [uscfForwardPow] at hi
  | succ n ih =>
    have h24 : uscfForwardOrder.length = 24 := by decide
    have hStep : uscfForwardPow (n + 1) = uscfForwardOrder ++ uscfForwardPow n := rfl
    have hFGet : ∀ (j : Nat) (hj : j < uscfForwardOrder.length),
        uscfForwardOrder[j] = ⟨j, by omega⟩ := fun j hj => by simp [uscfForwardOrder]
    by_cases hlt : i < 24
    · have hlt' : i < uscfForwardOrder.length := by omega
      have hEq : (uscfForwardPow (n + 1))[i] = uscfForwardOrder[i]'hlt' := by
        simp only [hStep, List.getElem_append_left hlt']
      rw [hEq, hFGet i hlt']
      apply Fin.ext; dsimp only; exact (Nat.mod_eq_of_lt hlt).symm
    · have hge : uscfForwardOrder.length ≤ i := by omega
      have hhi' : i - 24 < (uscfForwardPow n).length := by
        have := uscf_forwardPow_length (n + 1); have := uscf_forwardPow_length n; omega
      have hEq : (uscfForwardPow (n + 1))[i] = (uscfForwardPow n)[i - 24]'hhi' := by
        simp only [hStep, List.getElem_append_right hge, h24]
      rw [hEq, ih (i - 24) hhi']
      apply Fin.ext; dsimp only; omega

private theorem uscf_forwardPow_tits_reduced (k : Nat) : UscfTitsReduced (uscfForwardPow k) := by
  intro i j hi hj hij hEq
  rw [uscf_forwardPow_getElem k i hi, uscf_forwardPow_getElem k j hj] at hEq
  have hMod : i % 24 = j % 24 := congrArg Fin.val hEq
  have hGap : i + 24 ≤ j := by omega
  have hOppExists : ∀ g : Fin 24, ∃ d : Fin 24, 1 ≤ d.val ∧
      uscfAdj g ⟨(g.val + d.val) % 24, Nat.mod_lt _ (by decide)⟩ = false := by decide
  obtain ⟨d, hd1, hNonComm⟩ := hOppExists ⟨i % 24, Nat.mod_lt i (by decide)⟩
  have hd24 : d.val < 24 := d.isLt
  refine ⟨i + d.val, by omega, by omega, by omega, ?_⟩
  rw [uscf_forwardPow_getElem k i hi, uscf_forwardPow_getElem k (i + d.val) (by omega)]
  have hModAdd : (i + d.val) % 24 = (i % 24 + d.val) % 24 := by omega
  simpa only [hModAdd] using hNonComm

/-- Exact Cartier-Foata / Tits right multiplication by generator `g` in `W(Γ_24)`. -/
def uscfRacgMulStep (w : List (Fin 24)) (g : Fin 24) : List (Fin 24) :=
  let rec go (rev : List (Fin 24)) (acc : List (Fin 24)) : Option (List (Fin 24)) :=
    match rev with
    | [] => none
    | x :: xs =>
      if x == g then some (xs.reverse ++ acc)
      else if uscfAdj x g then go xs (x :: acc)
      else none
  match go w.reverse [] with
  | some w' => w'
  | none => w ++ [g]

/-- Exact Tits conjugation `s_h * w * s_h` in `W(Γ_24)`. -/
def uscfRacgConj (w : List (Fin 24)) (h : Fin 24) : List (Fin 24) :=
  let wL := (uscfRacgMulStep w.reverse h).reverse
  uscfRacgMulStep wL h

/-- Check `0` post-split recollisions across `steps` consecutive `forwardOrder` colors starting
    from adjacent pair `diff_0 = [a]`. -/
def uscfNoRecollisionFor (a : Fin 24) (steps : Nat) : Bool :=
  let rec loop (diff : List (Fin 24)) (step : Nat) : Bool :=
    match step with
    | 0 => true
    | n + 1 =>
      let curStep := steps - n
      let h : Fin 24 := ⟨(a.val + curStep) % 24, Nat.mod_lt _ (by decide)⟩
      if diff == [h] then false
      else loop (uscfRacgConj diff h) n
  loop [a] steps

/-- Complete enumeration of all `24` conservative reversible pair rules on `Tone = {-1, 0, +1}`
    indexed by `(sm : Bool, s0 : Fin 6, sp : Bool)` (`2 × 6 × 2 = 24`). -/
def uscfPairRule (sm : Bool) (s0 : Fin 6) (sp : Bool) (p : Tone × Tone) : Tone × Tone :=
  match p with
  | (.neg, .neg) => (.neg, .neg)
  | (.pos, .pos) => (.pos, .pos)
  | (.neg, .zero) => if sm then (.zero, .neg) else (.neg, .zero)
  | (.zero, .neg) => if sm then (.neg, .zero) else (.zero, .neg)
  | (.zero, .pos) => if sp then (.pos, .zero) else (.zero, .pos)
  | (.pos, .zero) => if sp then (.zero, .pos) else (.pos, .zero)
  | (.neg, .pos) =>
    match s0.val with
    | 0 | 1 => (.neg, .pos)
    | 2 | 3 => (.zero, .zero)
    | _     => (.pos, .neg)
  | (.zero, .zero) =>
    match s0.val with
    | 0 | 5 => (.zero, .zero)
    | 1 | 3 => (.pos, .neg)
    | _     => (.neg, .pos)
  | (.pos, .neg) =>
    match s0.val with
    | 0 | 2 => (.pos, .neg)
    | 1 | 4 => (.zero, .zero)
    | _     => (.neg, .pos)

/-- All `24` conservative reversible pair rule parameter triples and `72` `(rule, bg)` cells. -/
def uscfAllRules24 : List (Bool × Fin 6 × Bool) :=
  [false, true].flatMap fun sm =>
    (List.finRange 6).flatMap fun s0 =>
      [false, true].map fun sp => (sm, s0, sp)

def uscfAllTones : List Tone := [.neg, .zero, .pos]

def uscfAllPairs9 : List (Tone × Tone) :=
  uscfAllTones.flatMap fun a => uscfAllTones.map fun b => (a, b)

def uscfAllCells72 : List ((Bool × Fin 6 × Bool) × Tone) :=
  uscfAllRules24.flatMap fun r => uscfAllTones.map fun b => (r, b)

/-- Deficit `|t - b|` of tone `t` on background `b`. -/
def uscfDeficit (b t : Tone) : Nat := (t.value - b.value).natAbs

/-- The two excitations of background `b`. -/
def uscfExcitations : Tone → Tone × Tone
  | .neg => (.zero, .pos)
  | .zero => (.neg, .pos)
  | .pos => (.neg, .zero)

/-- Species-conserving predicate on a quiet cell `(f, b)`. -/
def uscfIsSpeciesCell (f : Tone × Tone → Tone × Tone) (b : Tone) : Bool :=
  decide (f (b, b) = (b, b)) &&
  uscfAllPairs9.all fun p => decide (f p = p ∨ f p = (p.2, p.1))

/-- `T5` species cell predicate: one lone excitation swaps, one stays, distinct excitations swap. -/
def uscfIsT5Cell (f : Tone × Tone → Tone × Tone) (b : Tone) : Bool :=
  let ex := uscfExcitations b
  uscfIsSpeciesCell f b &&
  ((decide (f (ex.1, b) = (b, ex.1)) && decide (f (ex.2, b) = (ex.2, b))) ||
   (decide (f (ex.1, b) = (ex.1, b)) && decide (f (ex.2, b) = (b, ex.2)))) &&
  decide (f (ex.1, ex.2) = (ex.2, ex.1))

/-- One-sided-wire reactive cell side (`some true` = right-wire, `some false` = left-wire). -/
def uscfWireSide (f : Tone × Tone → Tone × Tone) (b : Tone) : Option Bool :=
  if decide (f (b, b) = (b, b)) && !uscfIsSpeciesCell f b then
    let ex := uscfExcitations b
    let passR := decide (f (ex.1, b) = (b, ex.1)) && decide (f (ex.2, b) = (b, ex.2))
    let passL := decide (f (b, ex.1) = (ex.1, b)) && decide (f (b, ex.2) = (ex.2, b))
    if passR && !passL then some true
    else if passL && !passR then some false
    else none
  else none

/-- Exact `T5` species rule `swap.CBA.id` (`sm = true, s0 = 5, sp = false`) on `bg = .zero`. -/
def uscfT5Rule : Tone × Tone → Tone × Tone := uscfPairRule true ⟨5, by decide⟩ false

/-- Oriented matching step on `{3,4,3,4}` tiles `Mat5` across facet color `g` with arbitrary
    lead predicate `lead : Mat5 → Bool` (such as shorter-tile-first). -/
def uscfMatchStep (f : Tone × Tone → Tone × Tone) (lead : Mat5 → Bool) (g : Fin 24)
    (cfg : Mat5 → Tone) (w : Mat5) : Tone :=
  if lead w then (f (cfg w, cfg (uscfCoxeterStep w g))).1
  else (f (cfg (uscfCoxeterStep w g), cfg w)).2

/-- Exact `T5` register-push theorem on `{3,4,3,4}` `Mat5` tiles: because `uscfT5Rule` commutes
    with pair swap, `uscfMatchStep` is completely independent of `lead` orientation, and whenever a
    mover (`.neg`) at `x` meets a pushed register (`.pos`) at `uscfCoxeterStep x g` (with
    `uscfCoxeterStep x g ≠ x`), matching color `g` pushes the register to `x` and advances the
    mover to `uscfCoxeterStep x g`. -/
private theorem uscf_t5_register_push (lead : Mat5 → Bool) (g : Fin 24) (x : Mat5)
    (hNe : uscfCoxeterStep x g ≠ x) :
    let cfg : Mat5 → Tone := fun z => if z = x then .neg else if z = uscfCoxeterStep x g then .pos else .zero
    uscfMatchStep uscfT5Rule lead g cfg x = .pos ∧
    uscfMatchStep uscfT5Rule lead g cfg (uscfCoxeterStep x g) = .neg ∧
    ∀ z : Mat5, z ≠ x → z ≠ uscfCoxeterStep x g → uscfMatchStep uscfT5Rule lead g cfg z = .zero := by
  have hInvol : ∀ z : Mat5, uscfCoxeterStep (uscfCoxeterStep z g) g = z := fun z => by
    unfold uscfCoxeterStep; apply Matrix.of.injective
    have hRefl : mat5Mul (faceReflection g) (faceReflection g) = mat5Id :=
      thm_reflection_involution (facetNormal g) (thm_24_facets_geometry.2.2.1 g)
    rw [toMat5_mul, toMat5_mul, Matrix.mul_assoc, ← toMat5_mul, hRefl, toMat5_id, mul_one]
  have hSwap : ∀ a b : Tone, (uscfT5Rule (b, a)).2 = (uscfT5Rule (a, b)).1 := by
    intro a b; cases a <;> cases b <;> rfl
  have hStepSymm : ∀ (y : Mat5 → Tone) (z : Mat5),
      uscfMatchStep uscfT5Rule lead g y z = (uscfT5Rule (y z, y (uscfCoxeterStep z g))).1 := fun y z => by
    unfold uscfMatchStep; split_ifs
    · rfl
    · exact hSwap (y z) (y (uscfCoxeterStep z g))
  refine ⟨?_, ?_, ?_⟩
  · rw [hStepSymm]; simp [hNe, uscfT5Rule, uscfPairRule]
  · rw [hStepSymm, hInvol]; simp [hNe, uscfT5Rule, uscfPairRule]
  · intro z hzx hzn
    rw [hStepSymm]
    have h1 : uscfCoxeterStep z g ≠ x := fun h => hzn (by rw [← h, hInvol])
    have h2 : uscfCoxeterStep z g ≠ uscfCoxeterStep x g := fun h => hzx (by rw [← hInvol z, h, hInvol])
    simp [hzx, hzn, h1, h2, uscfT5Rule, uscfPairRule]

private theorem uscf_forward_order_and_wires_cert :
    (uscfRightDescents uscfForwardOrder = [⟨23, by decide⟩] ∧
     uscfLeftDescents uscfForwardOrder = [⟨0, by decide⟩]) ∧
    ((uscfAllCells72.filter fun c => uscfIsT5Cell (uscfPairRule c.1.1 c.1.2.1 c.1.2.2) c.2).length = 6 ∧
     (uscfAllCells72.filter fun c => uscfIsT5Cell (uscfPairRule c.1.1 c.1.2.1 c.1.2.2) c.2).all (fun c =>
       let f := uscfPairRule c.1.1 c.1.2.1 c.1.2.2
       uscfAllPairs9.all fun p => decide (f (p.2, p.1) = ((f p).2, (f p).1))) = true) ∧
    ((uscfAllCells72.filter fun c => (uscfWireSide (uscfPairRule c.1.1 c.1.2.1 c.1.2.2) c.2).isSome).length = 8 ∧
     (uscfAllCells72.filter fun c => (uscfWireSide (uscfPairRule c.1.1 c.1.2.1 c.1.2.2) c.2).isSome).all (fun c =>
       let f := uscfPairRule c.1.1 c.1.2.1 c.1.2.2
       let b := c.2
       let nb : Tone := b.dual
       decide (b ≠ .zero) &&
       decide (f (b, b) = (b, b)) &&
       decide (f (.zero, b) = (b, .zero)) &&
       decide (f (b, .zero) = (.zero, b)) &&
       (uscfAllPairs9.all fun p =>
         decide (uscfDeficit b (f p).1 + uscfDeficit b (f p).2 = uscfDeficit b p.1 + uscfDeficit b p.2)) &&
       (match uscfWireSide f b with
        | some false => decide (f (b, nb) = (nb, b)) && decide (f (nb, b) = (.zero, .zero))
        | some true => decide (f (nb, b) = (b, nb)) && decide (f (b, nb) = (.zero, .zero))
        | none => false)) = true) ∧
    ((List.finRange 24).all (fun a => uscfNoRecollisionFor a 72) = true) := by
  decide +kernel

/-- Exact `Mat5` tile dynamics for ALL `8` one-sided-wire reactive cells:
    1. Two-sided deficit-1 pass on `Mat5` tiles for EVERY `lead : Mat5 → Bool`.
    2. Non-wire-side deficit-2 split into two `.zero` excitations on `Mat5` tiles.
    3. Wire-side deficit-2 transport without splitting on `Mat5` tiles. -/
private theorem uscf_wire_mat5_dynamics
    (c : (Bool × Fin 6 × Bool) × Tone)
    (hc : c ∈ uscfAllCells72.filter (fun c => (uscfWireSide (uscfPairRule c.1.1 c.1.2.1 c.1.2.2) c.2).isSome))
    (side : Bool) (hSide : uscfWireSide (uscfPairRule c.1.1 c.1.2.1 c.1.2.2) c.2 = some side)
    (lead : Mat5 → Bool) (g : Fin 24) (x : Mat5) (hNe : uscfCoxeterStep x g ≠ x) :
    let f := uscfPairRule c.1.1 c.1.2.1 c.1.2.2
    let b := c.2
    let cfg1 : Mat5 → Tone := fun z => if z = x then .zero else b
    let cfg2 : Mat5 → Tone := fun z => if z = x then b.dual else b
    (uscfMatchStep f lead g cfg1 x = b ∧
     uscfMatchStep f lead g cfg1 (uscfCoxeterStep x g) = .zero ∧
     ∀ z : Mat5, z ≠ x → z ≠ uscfCoxeterStep x g → uscfMatchStep f lead g cfg1 z = b) ∧
    (lead x = !side → lead (uscfCoxeterStep x g) = side →
     uscfMatchStep f lead g cfg2 x = .zero ∧
     uscfMatchStep f lead g cfg2 (uscfCoxeterStep x g) = .zero ∧
     ∀ z : Mat5, z ≠ x → z ≠ uscfCoxeterStep x g → uscfMatchStep f lead g cfg2 z = b) ∧
    (lead x = side → lead (uscfCoxeterStep x g) = !side →
     uscfMatchStep f lead g cfg2 x = b ∧
     uscfMatchStep f lead g cfg2 (uscfCoxeterStep x g) = b.dual ∧
     ∀ z : Mat5, z ≠ x → z ≠ uscfCoxeterStep x g → uscfMatchStep f lead g cfg2 z = b) := by
  have hAll := List.all_eq_true.mp uscf_forward_order_and_wires_cert.2.2.1.2 c hc
  simp only [hSide, Bool.and_eq_true, decide_eq_true_eq] at hAll
  obtain ⟨⟨⟨⟨⟨_, hBB⟩, hZB⟩, hBZ⟩, _⟩, hSideRules⟩ := hAll
  have hInvol : ∀ z : Mat5, uscfCoxeterStep (uscfCoxeterStep z g) g = z := fun z => by
    unfold uscfCoxeterStep; apply Matrix.of.injective
    have hRefl : mat5Mul (faceReflection g) (faceReflection g) = mat5Id :=
      thm_reflection_involution (facetNormal g) (thm_24_facets_geometry.2.2.1 g)
    rw [toMat5_mul, toMat5_mul, Matrix.mul_assoc, ← toMat5_mul, hRefl, toMat5_id, mul_one]
  refine ⟨⟨?_, ?_, ?_⟩, ?_, ?_⟩
  · unfold uscfMatchStep; split_ifs <;> simp [hNe, hZB, hBZ]
  · unfold uscfMatchStep; rw [hInvol]; split_ifs <;> simp [hNe, hZB, hBZ]
  · intro z hzx hzn
    have h1 : uscfCoxeterStep z g ≠ x := fun h => hzn (by rw [← h, hInvol])
    unfold uscfMatchStep; split_ifs <;> simp [hzx, h1, hBB]
  · intro hLx hLn
    cases side with
    | false =>
      simp only [Bool.and_eq_true, decide_eq_true_eq] at hSideRules
      refine ⟨?_, ?_, ?_⟩
      · unfold uscfMatchStep; simp [hLx, hNe, hSideRules.2]
      · unfold uscfMatchStep; rw [hInvol]; simp [hLn, hNe, hSideRules.2]
      · intro z hzx hzn
        have h1 : uscfCoxeterStep z g ≠ x := fun h => hzn (by rw [← h, hInvol])
        unfold uscfMatchStep; split_ifs <;> simp [hzx, h1, hBB]
    | true =>
      simp only [Bool.and_eq_true, decide_eq_true_eq] at hSideRules
      refine ⟨?_, ?_, ?_⟩
      · unfold uscfMatchStep; simp [hLx, hNe, hSideRules.2]
      · unfold uscfMatchStep; rw [hInvol]; simp [hLn, hNe, hSideRules.2]
      · intro z hzx hzn
        have h1 : uscfCoxeterStep z g ≠ x := fun h => hzn (by rw [← h, hInvol])
        unfold uscfMatchStep; split_ifs <;> simp [hzx, h1, hBB]
  · intro hLx hLn
    cases side with
    | false =>
      simp only [Bool.and_eq_true, decide_eq_true_eq] at hSideRules
      refine ⟨?_, ?_, ?_⟩
      · unfold uscfMatchStep; simp [hLx, hNe, hSideRules.1]
      · unfold uscfMatchStep; rw [hInvol]; simp [hLn, hNe, hSideRules.1]
      · intro z hzx hzn
        have h1 : uscfCoxeterStep z g ≠ x := fun h => hzn (by rw [← h, hInvol])
        unfold uscfMatchStep; split_ifs <;> simp [hzx, h1, hBB]
    | true =>
      simp only [Bool.and_eq_true, decide_eq_true_eq] at hSideRules
      refine ⟨?_, ?_, ?_⟩
      · unfold uscfMatchStep; simp [hLx, hNe, hSideRules.1]
      · unfold uscfMatchStep; rw [hInvol]; simp [hLn, hNe, hSideRules.1]
      · intro z hzx hzn
        have h1 : uscfCoxeterStep z g ≠ x := fun h => hzn (by rw [← h, hInvol])
        unfold uscfMatchStep; split_ifs <;> simp [hzx, h1, hBB]

/-- **Headline Theorem 4 (24-Color `forwardOrder` Geodesic, `RACG24` Abelianization Homomorphism, `T5` Counter & One-Sided Wires):**
    1. Exact descents `D_R(w) = {23}` and `D_L(w) = {0}` for `w = s_0 ... s_23`, plus the Tits-deletion
       condition `UscfTitsReduced (uscfForwardPow k)` and exact word length `24 k` for all `k ≥ 1`.
    2. Genuine `RACG24` abelianization homomorphism theorem: `uscfAbParity` is multiplicative under
       concatenation and invariant under all `W(Γ_24)` Coxeter involution and commutation rewrites
       `UscfRacgEquiv` (which also preserve `{3,4,3,4}` `Mat5` reflection products `uscfWordMat5`).
       Consequently NO word with an odd-count generator (in particular NO nonempty duplicate-free
       subset of `{0..23}`) can rewrite to `[]` in `W(Γ_24)`.
    3. Exact `T5` census (`6` cells, all swap-symmetric) and exact lead-independent `T5` register-push
       stepping on `{3,4,3,4}` `Mat5` tiles.
    4. Complete invariants and `Mat5` tile dynamics for all `8` one-sided-wire reactive cells
       (two-sided deficit-1 pass for every `lead`, exact pair deficit conservation, non-wire-side
       deficit-2 splitting, and wire-side deficit-2 transport), plus zero recollisions certified by
       exact Tits conjugation `uscfNoRecollisionFor a 72` across all `24 × 72` consecutive steps. -/
theorem thm_uscf_forward_order_geodesic_and_wires :
    (uscfRightDescents uscfForwardOrder = [⟨23, by decide⟩] ∧
     uscfLeftDescents uscfForwardOrder = [⟨0, by decide⟩]) ∧
    (∀ k : Nat, 1 ≤ k →
      (uscfForwardPow k).length = 24 * k ∧ UscfTitsReduced (uscfForwardPow k)) ∧
    ((∀ u v : List (Fin 24), ∀ g : Fin 24, uscfAbParity (u ++ v) g = xor (uscfAbParity u g) (uscfAbParity v g)) ∧
     (∀ u v : List (Fin 24), UscfRacgEquiv u v → ∀ g : Fin 24, uscfAbParity u g = uscfAbParity v g) ∧
     (∀ u v : List (Fin 24), UscfRacgEquiv u v → uscfWordMat5 u = uscfWordMat5 v) ∧
     (∀ u : List (Fin 24), (∃ g : Fin 24, uscfAbParity u g = true) → ¬ UscfRacgEquiv u []) ∧
     (∀ u : List (Fin 24), u.Nodup → u ≠ [] → ¬ UscfRacgEquiv u [])) ∧
    ((uscfAllCells72.filter fun c => uscfIsT5Cell (uscfPairRule c.1.1 c.1.2.1 c.1.2.2) c.2).length = 6 ∧
     ∀ (lead : Mat5 → Bool) (g : Fin 24) (x : Mat5), uscfCoxeterStep x g ≠ x →
       let cfg : Mat5 → Tone := fun z => if z = x then .neg else if z = uscfCoxeterStep x g then .pos else .zero
       uscfMatchStep uscfT5Rule lead g cfg x = .pos ∧
       uscfMatchStep uscfT5Rule lead g cfg (uscfCoxeterStep x g) = .neg) ∧
    ((uscfAllCells72.filter fun c => (uscfWireSide (uscfPairRule c.1.1 c.1.2.1 c.1.2.2) c.2).isSome).length = 8 ∧
     (∀ c ∈ uscfAllCells72.filter (fun c => (uscfWireSide (uscfPairRule c.1.1 c.1.2.1 c.1.2.2) c.2).isSome),
       let f := uscfPairRule c.1.1 c.1.2.1 c.1.2.2
       let b := c.2
       f (.zero, b) = (b, .zero) ∧ f (b, .zero) = (.zero, b) ∧
       (∀ p : Tone × Tone, uscfDeficit b (f p).1 + uscfDeficit b (f p).2 = uscfDeficit b p.1 + uscfDeficit b p.2) ∧
       (∀ (side : Bool), uscfWireSide f b = some side →
         ∀ (lead : Mat5 → Bool) (g : Fin 24) (x : Mat5), uscfCoxeterStep x g ≠ x →
           let cfg1 : Mat5 → Tone := fun z => if z = x then .zero else b
           let cfg2 : Mat5 → Tone := fun z => if z = x then b.dual else b
           (uscfMatchStep f lead g cfg1 x = b ∧
            uscfMatchStep f lead g cfg1 (uscfCoxeterStep x g) = .zero) ∧
           (lead x = !side → lead (uscfCoxeterStep x g) = side →
            uscfMatchStep f lead g cfg2 x = .zero ∧
            uscfMatchStep f lead g cfg2 (uscfCoxeterStep x g) = .zero) ∧
           (lead x = side → lead (uscfCoxeterStep x g) = !side →
            uscfMatchStep f lead g cfg2 x = b ∧
            uscfMatchStep f lead g cfg2 (uscfCoxeterStep x g) = b.dual))) ∧
     ((List.finRange 24).all (fun a => uscfNoRecollisionFor a 72) = true)) := by
  obtain ⟨hDesc, ⟨hT5Len, _⟩, ⟨hWireLen, hWireAll⟩, hNoRecoll⟩ := uscf_forward_order_and_wires_cert
  refine ⟨hDesc, fun k _ => ⟨uscf_forwardPow_length k, uscf_forwardPow_tits_reduced k⟩,
    ⟨uscf_abParity_append, fun _ _ h => uscf_abParity_racg_equiv h, fun _ _ h => uscf_wordMat5_racg_equiv h,
     uscf_racg_not_trivial_of_odd_parity, uscf_racg_not_trivial_of_nodup_nonempty⟩,
    ⟨hT5Len, fun lead g x hNe => ⟨(uscf_t5_register_push lead g x hNe).1, (uscf_t5_register_push lead g x hNe).2.1⟩⟩,
    ⟨hWireLen, ?_, hNoRecoll⟩⟩
  intro c hc
  have h := List.all_eq_true.mp hWireAll c hc
  simp only [Bool.and_eq_true, decide_eq_true_eq] at h
  refine ⟨h.1.1.1.2, h.1.1.2, fun p => ?_, fun side hSide lead g x hNe => ?_⟩
  · have hp := List.all_eq_true.mp h.1.2 p (by rcases p with ⟨u, v⟩; cases u <;> cases v <;> decide)
    exact of_decide_eq_true hp
  · obtain ⟨h1, h2, h3⟩ := uscf_wire_mat5_dynamics c hc side hSide lead g x hNe
    exact ⟨⟨h1.1, h1.2.1⟩, fun hl1 hl2 => ⟨(h2 hl1 hl2).1, (h2 hl1 hl2).2.1⟩,
      fun hl1 hl2 => ⟨(h3 hl1 hl2).1, (h3 hl1 hl2).2.1⟩⟩

end ForwardOrderAndWires

end Vibe
