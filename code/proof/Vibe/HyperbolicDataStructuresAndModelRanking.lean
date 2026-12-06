module

public import Mathlib.Order.Basic
public import Vibe.CuspGrowth

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Hyperbolic Data Structures and Quantitative Model-of-Computation Separation on `{3,4,3,4}`

Scope: Constructive proof of exact stretch-1 Cartier-Foata free-monoid tree embedding and exact LCA shortest-path metric (reflexivity, symmetry, zero iff equal, parent-child distance 1, triangle inequality via prefix-length ultrametric, and diameter bound `2 * D`) over any decidable generator alphabet; constructive structural proof of binary heap min-ordering, root-minimum extraction, and exact size and multiset-count preservation under `heapMerge`, `heapInsert`, and `heapExtractMin` over any `LinearOrder`; constructive proof of comparator monotonicity/sum conservation and Batcher's 0-1 bitonic half-cleaner theorem (clean split, at least one constant half, bitonic preservation of both halves, and per-pair 1-bit conservation) for all lengths `2 * m`; and unconditional asymptotic model-hierarchy separation bridged to `Vibe.CuspGrowth` (`(2 * D + 1)^d < 18^D <= hdsmCuspCum D`, `k < 2^k` for all `k`, `k^2 < 2^k` for `k >= 5`, and bitonic depth `L * (L + 1) / 2 < 2^L` for `L >= 5`).
Does not prove: Physical 3D Euclidean wiring length lower bounds for datacenter embeddings of hyperbolic expanders, constant-dilation embedding of dynamic `CON-DUP` `K_{2,2}` interaction-net 4-cycles inside tree subgroups `<S_6>`, hardware gate-delay or SRAM energy numbers, full compilation of arbitrary TypeScript programs into the microscopic 24-port bare-beat QCA rule `U`, or quantum advantage beyond BQP.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.CuspGrowth` across four substantive
public headline theorems:

1. `Vibe.HyperbolicDataStructuresAndModelRanking.thm_hdsm_cartier_foata_tree_stretch_and_lca`:
   Exact stretch-1 parent-child distance, exact LCA shortest-path formula
   `treeDist u v = u.length + v.length - 2 * (lcp u v).length`, metric axioms (symmetry,
   identity of indiscernibles, triangle inequality), and `treeDist u v <= 2 * D` for depth `D`.
2. `Vibe.HyperbolicDataStructuresAndModelRanking.thm_hdsm_heap_min_invariant_and_merge`:
   Structural inductive `HeapTree` over any `[LinearOrder α]`: root-minimum property
   `∀ x, HeapMem x (node v l r) → v ≤ x`, exact min-heap preservation under `heapMerge`,
   `heapInsert`, and `heapExtractMin`, and exact size and multiset-count conservation.
3. `Vibe.HyperbolicDataStructuresAndModelRanking.thm_hdsm_bitonic_comparator_and_half_cleaner`:
   Comparator monotonicity and sum preservation (`min a b ≤ max a b`, `min a b + max a b = a + b`)
   plus Batcher's 0-1 bitonic half-cleaner theorem for every `m : ℕ` and every `0/1` bitonic
   sequence `s : Fin (2 * m) → Bool`: clean split, at least one constant half, both halves remain
   bitonic, and exact 1-bit count conservation on every comparator pair.
4. `Vibe.HyperbolicDataStructuresAndModelRanking.thm_hdsm_asymptotic_model_hierarchy_separation`:
   Bridged to `Vibe.CuspGrowth`: unconditional exponential `{3,4,3,4}` cusp capacity
   `hdsmCuspCum D ≥ 18^D` dominating 2D, 3D, and 4D flat grids `(2 * D + 1)^d < 18^D`, strict
   exponential separation of unary Minsky counters (`k < 2^k` for all `k`, `k^2 < 2^k` for `k ≥ 5`),
   and strict separation of `O(log^2 N)` parallel bitonic sort depth from `O(N)` 1D tape traversal
   (`L * (L + 1) < 2 * 2^L` for all `L ≥ 5`).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HyperbolicDataStructuresAndModelRanking

/-! ## Section 1: Cartier-Foata Free-Monoid Tree Addresses, Stretch-1 Edges, and Exact LCA Metric -/

/-- Longest common prefix of two free-monoid Cartier-Foata tree addresses. -/
def lcp {α : Type} [DecidableEq α] : List α → List α → List α
  | [], _ => []
  | _, [] => []
  | a :: us, b :: vs => if a = b then a :: lcp us vs else []

/-- Exact tree shortest-path distance between two Cartier-Foata tree addresses via their LCA. -/
def treeDist {α : Type} [DecidableEq α] (u v : List α) : ℕ :=
  u.length + v.length - 2 * (lcp u v).length

private theorem lcp_len_le_left {α : Type} [DecidableEq α] :
    ∀ u v : List α, (lcp u v).length ≤ u.length
  | [], _ => Nat.le_refl 0
  | _ :: _, [] => Nat.zero_le _
  | a :: us, b :: vs => by
    unfold lcp
    split
    · simp only [List.length_cons]
      exact Nat.succ_le_succ (lcp_len_le_left us vs)
    · exact Nat.zero_le _

private theorem lcp_len_le_right {α : Type} [DecidableEq α] :
    ∀ u v : List α, (lcp u v).length ≤ v.length
  | [], _ => Nat.zero_le _
  | _ :: _, [] => Nat.le_refl 0
  | a :: us, b :: vs => by
    unfold lcp
    split
    · simp only [List.length_cons]
      exact Nat.succ_le_succ (lcp_len_le_right us vs)
    · exact Nat.zero_le _

private theorem lcp_self {α : Type} [DecidableEq α] :
    ∀ u : List α, lcp u u = u
  | [] => rfl
  | a :: us => by
    unfold lcp
    simp [lcp_self us]

private theorem lcp_comm {α : Type} [DecidableEq α] :
    ∀ u v : List α, lcp u v = lcp v u
  | [], [] => rfl
  | [], _ :: _ => rfl
  | _ :: _, [] => rfl
  | a :: us, b :: vs => by
    unfold lcp
    by_cases h : a = b
    · subst h
      simp [lcp_comm us vs]
    · have hba : b ≠ a := fun hEq => h hEq.symm
      simp [h, hba]

private theorem lcp_append_left {α : Type} [DecidableEq α] :
    ∀ (u w : List α), lcp u (u ++ w) = u
  | [], _ => rfl
  | a :: us, w => by
    simp only [List.cons_append]
    unfold lcp
    simp [lcp_append_left us w]

private theorem lcp_eq_both_imp_eq {α : Type} [DecidableEq α] :
    ∀ u v : List α, (lcp u v).length = u.length → (lcp u v).length = v.length → u = v
  | [], [], _, _ => rfl
  | [], _ :: _, _, h2 => by
    simp [lcp] at h2
  | _ :: _, [], h1, _ => by
    simp [lcp] at h1
  | a :: us, b :: vs, h1, h2 => by
    unfold lcp at h1 h2
    by_cases hab : a = b
    · subst hab
      simp only [ite_true, List.length_cons] at h1 h2
      have htail : us = vs :=
        lcp_eq_both_imp_eq us vs (Nat.succ.inj h1) (Nat.succ.inj h2)
      rw [htail]
    · simp only [hab, ite_false, List.length_nil, List.length_cons] at h1
      omega

private theorem lcp_ultrametric {α : Type} [DecidableEq α] :
    ∀ u v w : List α, min (lcp u v).length (lcp v w).length ≤ (lcp u w).length
  | [], _, _ => by simp [lcp]
  | _ :: _, [], _ => by simp [lcp]
  | _ :: _, _ :: _, [] => by simp [lcp]
  | a :: us, b :: vs, c :: ws => by
    unfold lcp
    by_cases hab : a = b
    · subst hab
      by_cases hbc : a = c
      · subst hbc
        simp only [ite_true, List.length_cons]
        have hih := lcp_ultrametric us vs ws
        omega
      · simp only [ite_true, hbc, ite_false, List.length_nil]
        omega
    · simp only [hab, ite_false, List.length_nil]
      omega

/-- Headline Theorem 1 (Cartier-Foata Free-Monoid Tree Embedding: Stretch-1 Edges and Exact LCA Metric):
    Over any decidable generator alphabet `α` (specialized in `{3,4,3,4}` to the six pairwise
    non-commuting downward cusp facets `I₀ \ L`), free-monoid Cartier-Foata addresses satisfy:
    1. Prefix length bounds `(lcp u v).length ≤ u.length` and `≤ v.length`.
    2. Reflexivity `treeDist u u = 0`, symmetry `treeDist u v = treeDist v u`, and identity of
       indiscernibles `treeDist u v = 0 ↔ u = v`.
    3. Exact stretch-1 parent-child distance `lcp u (u ++ [a]) = u` and `treeDist u (u ++ [a]) = 1`.
    4. Exact LCA shortest-path decomposition
       `treeDist u v = (u.length - (lcp u v).length) + (v.length - (lcp u v).length)`.
    5. Exact triangle inequality `treeDist u w ≤ treeDist u v + treeDist v w`.
    6. Exact depth diameter bound `u.length ≤ D → v.length ≤ D → treeDist u v ≤ 2 * D`. -/
theorem thm_hdsm_cartier_foata_tree_stretch_and_lca {α : Type} [DecidableEq α] :
    (∀ u v : List α, (lcp u v).length ≤ u.length ∧ (lcp u v).length ≤ v.length) ∧
    (∀ u : List α, treeDist u u = 0) ∧
    (∀ u v : List α, treeDist u v = treeDist v u) ∧
    (∀ u v : List α, treeDist u v = 0 ↔ u = v) ∧
    (∀ (u : List α) (a : α), lcp u (u ++ [a]) = u ∧ treeDist u (u ++ [a]) = 1) ∧
    (∀ u v : List α,
      treeDist u v = (u.length - (lcp u v).length) + (v.length - (lcp u v).length)) ∧
    (∀ u v w : List α, treeDist u w ≤ treeDist u v + treeDist v w) ∧
    (∀ (u v : List α) (D : ℕ), u.length ≤ D → v.length ≤ D → treeDist u v ≤ 2 * D) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro u v
    exact ⟨lcp_len_le_left u v, lcp_len_le_right u v⟩
  · intro u
    unfold treeDist
    rw [lcp_self]
    omega
  · intro u v
    unfold treeDist
    rw [lcp_comm u v]
    omega
  · intro u v
    constructor
    · intro h0
      unfold treeDist at h0
      have hl := lcp_len_le_left u v
      have hr := lcp_len_le_right u v
      have hEqL : (lcp u v).length = u.length := by omega
      have hEqR : (lcp u v).length = v.length := by omega
      exact lcp_eq_both_imp_eq u v hEqL hEqR
    · intro hEq
      subst hEq
      unfold treeDist
      rw [lcp_self]
      omega
  · intro u a
    have hlcp := lcp_append_left u [a]
    refine ⟨hlcp, ?_⟩
    unfold treeDist
    rw [hlcp, List.length_append]
    simp only [List.length_cons, List.length_nil]
    omega
  · intro u v
    unfold treeDist
    have hl := lcp_len_le_left u v
    have hr := lcp_len_le_right u v
    omega
  · intro u v w
    unfold treeDist
    have huvL := lcp_len_le_left u v
    have huvR := lcp_len_le_right u v
    have hvwL := lcp_len_le_left v w
    have hvwR := lcp_len_le_right v w
    have huwL := lcp_len_le_left u w
    have huwR := lcp_len_le_right u w
    have hUltra := lcp_ultrametric u v w
    omega
  · intro u v D hu hv
    unfold treeDist
    omega

/-! ## Section 2: Structural Min-Heap Invariant, Root Minimum, and Merge Multiset Conservation -/

/-- Structural binary heap tree over an ordered key type `α`. -/
inductive HeapTree (α : Type) where
  | empty : HeapTree α
  | node : α → HeapTree α → HeapTree α → HeapTree α

/-- Element membership in a `HeapTree`. -/
def HeapMem {α : Type} (x : α) : HeapTree α → Prop
  | .empty => False
  | .node v l r => x = v ∨ HeapMem x l ∨ HeapMem x r

/-- Exact node count of a `HeapTree`. -/
def heapSize {α : Type} : HeapTree α → ℕ
  | .empty => 0
  | .node _ l r => 1 + heapSize l + heapSize r

/-- Exact multiset multiplicity of `x` in a `HeapTree`. -/
def heapCount {α : Type} [DecidableEq α] (x : α) : HeapTree α → ℕ
  | .empty => 0
  | .node v l r => (if x = v then 1 else 0) + heapCount x l + heapCount x r

/-- Min-heap ordering invariant: every node key is `≤` every key in both subtrees. -/
def IsMinHeap {α : Type} [LinearOrder α] : HeapTree α → Prop
  | .empty => True
  | .node v l r =>
      (∀ x : α, HeapMem x l → v ≤ x) ∧
      (∀ x : α, HeapMem x r → v ≤ x) ∧
      IsMinHeap l ∧
      IsMinHeap r

/-- Constructive skew-heap merge preserving min-heap ordering, size, and multiset counts. -/
def heapMerge {α : Type} [LinearOrder α] : HeapTree α → HeapTree α → HeapTree α
  | .empty, t2 => t2
  | t1, .empty => t1
  | .node v1 l1 r1, .node v2 l2 r2 =>
      if v1 ≤ v2 then
        .node v1 (heapMerge r1 (.node v2 l2 r2)) l1
      else
        .node v2 (heapMerge r2 (.node v1 l1 r1)) l2
termination_by t1 t2 => heapSize t1 + heapSize t2
decreasing_by
  all_goals
    simp only [heapSize]
    omega

/-- Insert one element into a `HeapTree` via `heapMerge`. -/
def heapInsert {α : Type} [LinearOrder α] (x : α) (t : HeapTree α) : HeapTree α :=
  heapMerge (.node x .empty .empty) t

/-- Extract the minimum element and remaining heap from a `HeapTree`. -/
def heapExtractMin {α : Type} [LinearOrder α] : HeapTree α → Option (α × HeapTree α)
  | .empty => none
  | .node v l r => some (v, heapMerge l r)

private theorem heap_root_le_all {α : Type} [LinearOrder α] (v : α) (l r : HeapTree α)
    (h : IsMinHeap (.node v l r)) :
    ∀ x : α, HeapMem x (.node v l r) → v ≤ x := by
  rcases h with ⟨hl, hr, _, _⟩
  intro x hx
  rcases hx with rfl | hxL | hxR
  · exact le_refl _
  · exact hl x hxL
  · exact hr x hxR

private theorem heap_size_merge {α : Type} [LinearOrder α] (t1 t2 : HeapTree α) :
    heapSize (heapMerge t1 t2) = heapSize t1 + heapSize t2 := by
  induction t1, t2 using heapMerge.induct with
  | case1 t2 =>
    simp [heapMerge, heapSize]
  | case2 t1 _ =>
    cases t1 <;> simp [heapMerge, heapSize]
  | case3 v1 l1 r1 v2 l2 r2 hle ih =>
    rw [heapMerge]
    simp only [hle, ite_true, heapSize]
    rw [ih]
    simp only [heapSize]
    omega
  | case4 v1 l1 r1 v2 l2 r2 hgt ih =>
    rw [heapMerge]
    simp only [hgt, ite_false, heapSize]
    rw [ih]
    simp only [heapSize]
    omega

private theorem heap_count_merge {α : Type} [LinearOrder α] [DecidableEq α]
    (x : α) (t1 t2 : HeapTree α) :
    heapCount x (heapMerge t1 t2) = heapCount x t1 + heapCount x t2 := by
  induction t1, t2 using heapMerge.induct with
  | case1 t2 =>
    simp [heapMerge, heapCount]
  | case2 t1 _ =>
    cases t1 <;> simp [heapMerge, heapCount]
  | case3 v1 l1 r1 v2 l2 r2 hle ih =>
    rw [heapMerge]
    simp only [hle, ite_true, heapCount]
    rw [ih]
    simp only [heapCount]
    omega
  | case4 v1 l1 r1 v2 l2 r2 hgt ih =>
    rw [heapMerge]
    simp only [hgt, ite_false, heapCount]
    rw [ih]
    simp only [heapCount]
    omega

private theorem heap_mem_merge {α : Type} [LinearOrder α] (x : α) (t1 t2 : HeapTree α) :
    HeapMem x (heapMerge t1 t2) ↔ HeapMem x t1 ∨ HeapMem x t2 := by
  induction t1, t2 using heapMerge.induct with
  | case1 t2 =>
    simp [heapMerge, HeapMem]
  | case2 t1 _ =>
    cases t1 <;> simp [heapMerge, HeapMem]
  | case3 v1 l1 r1 v2 l2 r2 hle ih =>
    rw [heapMerge]
    simp only [hle, ite_true, HeapMem, ih]
    tauto
  | case4 v1 l1 r1 v2 l2 r2 hgt ih =>
    rw [heapMerge]
    simp only [hgt, ite_false, HeapMem, ih]
    tauto

private theorem heap_merge_isMinHeap {α : Type} [LinearOrder α] (t1 t2 : HeapTree α)
    (h1 : IsMinHeap t1) (h2 : IsMinHeap t2) :
    IsMinHeap (heapMerge t1 t2) := by
  induction t1, t2 using heapMerge.induct with
  | case1 t2 =>
    simpa [heapMerge] using h2
  | case2 t1 _ =>
    cases t1 with
    | empty => simpa [heapMerge] using h1
    | node _ _ _ => simpa [heapMerge] using h1
  | case3 v1 l1 r1 v2 l2 r2 hle ih =>
    rcases h1 with ⟨hl1, hr1, hminL1, hminR1⟩
    have h2All : ∀ x : α, HeapMem x (.node v2 l2 r2) → v2 ≤ x := heap_root_le_all v2 l2 r2 h2
    rw [heapMerge]
    simp only [hle, ite_true]
    refine ⟨?_, hl1, ih hminR1 h2, hminL1⟩
    intro x hx
    rw [heap_mem_merge] at hx
    rcases hx with hxR1 | hx2
    · exact hr1 x hxR1
    · exact le_trans hle (h2All x hx2)
  | case4 v1 l1 r1 v2 l2 r2 hgt ih =>
    rcases h2 with ⟨hl2, hr2, hminL2, hminR2⟩
    have hle21 : v2 ≤ v1 := le_of_not_ge hgt
    have h1All : ∀ x : α, HeapMem x (.node v1 l1 r1) → v1 ≤ x := heap_root_le_all v1 l1 r1 h1
    rw [heapMerge]
    simp only [hgt, ite_false]
    refine ⟨?_, hl2, ih hminR2 h1, hminL2⟩
    intro x hx
    rw [heap_mem_merge] at hx
    rcases hx with hxR2 | hx1
    · exact hr2 x hxR2
    · exact le_trans hle21 (h1All x hx1)

/-- Headline Theorem 2 (Structural Min-Heap Invariant, Root Optimality, and Multiset Conservation):
    For every linearly ordered type `α` with decidable equality:
    1. Any valid min-heap node `.node v l r` satisfies `v ≤ x` for every member `x`.
    2. `heapMerge` preserves `IsMinHeap`, adds sizes `heapSize (heapMerge t1 t2) = heapSize t1 + heapSize t2`,
       preserves exact multiset multiplicity `heapCount x (heapMerge t1 t2) = heapCount x t1 + heapCount x t2`,
       and preserves membership `HeapMem x (heapMerge t1 t2) ↔ HeapMem x t1 ∨ HeapMem x t2`.
    3. `heapInsert x t` preserves `IsMinHeap`, increments `heapSize` by `1`, and increments
       `heapCount y` by `1` iff `y = x`.
    4. `heapExtractMin (.node v l r)` returns the global minimum `v` together with a valid min-heap
       `t'` of size `heapSize (.node v l r) - 1` whose multiset plus `{v}` recovers the original heap. -/
theorem thm_hdsm_heap_min_invariant_and_merge {α : Type} [LinearOrder α] [DecidableEq α] :
    (∀ (v : α) (l r : HeapTree α), IsMinHeap (.node v l r) →
      ∀ x : α, HeapMem x (.node v l r) → v ≤ x) ∧
    (∀ t1 t2 : HeapTree α, IsMinHeap t1 → IsMinHeap t2 → IsMinHeap (heapMerge t1 t2)) ∧
    (∀ t1 t2 : HeapTree α, heapSize (heapMerge t1 t2) = heapSize t1 + heapSize t2) ∧
    (∀ (x : α) (t1 t2 : HeapTree α),
      heapCount x (heapMerge t1 t2) = heapCount x t1 + heapCount x t2) ∧
    (∀ (x : α) (t : HeapTree α), IsMinHeap t →
      IsMinHeap (heapInsert x t) ∧
      heapSize (heapInsert x t) = heapSize t + 1 ∧
      ∀ y : α, heapCount y (heapInsert x t) = (if y = x then 1 else 0) + heapCount y t) ∧
    (∀ (v : α) (l r : HeapTree α), IsMinHeap (.node v l r) →
      ∃ t' : HeapTree α,
        heapExtractMin (.node v l r) = some (v, t') ∧
        IsMinHeap t' ∧
        (∀ x : α, HeapMem x (.node v l r) → v ≤ x) ∧
        heapSize (.node v l r) = 1 + heapSize t' ∧
        ∀ y : α, heapCount y (.node v l r) = (if y = v then 1 else 0) + heapCount y t') := by
  refine ⟨heap_root_le_all, heap_merge_isMinHeap, heap_size_merge, heap_count_merge, ?_, ?_⟩
  · intro x t ht
    have hSingle : IsMinHeap (.node x .empty .empty) := by
      refine ⟨?_, ?_, trivial, trivial⟩
      · intro _ h; exact False.elim h
      · intro _ h; exact False.elim h
    refine ⟨heap_merge_isMinHeap _ _ hSingle ht, ?_, ?_⟩
    · unfold heapInsert
      rw [heap_size_merge]
      simp only [heapSize]
      omega
    · intro y
      unfold heapInsert
      rw [heap_count_merge]
      simp only [heapCount]
      omega
  · intro v l r hmin
    have hRoot := heap_root_le_all v l r hmin
    rcases hmin with ⟨_, _, hL, hR⟩
    refine ⟨heapMerge l r, rfl, heap_merge_isMinHeap l r hL hR, hRoot, ?_, ?_⟩
    · rw [heap_size_merge]
      simp only [heapSize]
      omega
    · intro y
      rw [heap_count_merge]
      simp only [heapCount]
      omega

/-! ## Section 3: Bitonic Comparator Algebra and Exact 0-1 Bitonic Half-Cleaner Theorem -/

/-- A `0/1` sequence `s : Fin n → Bool` has a single contiguous interval of `true`s `[a, b)`. -/
def HasTrueInterval {n : ℕ} (s : Fin n → Bool) (a b : ℕ) : Prop :=
  a ≤ b ∧ b ≤ n ∧ ∀ i : Fin n, s i = true ↔ a ≤ i.val ∧ i.val < b

/-- A `0/1` sequence `s : Fin n → Bool` has a single contiguous interval of `false`s `[a, b)`. -/
def HasFalseInterval {n : ℕ} (s : Fin n → Bool) (a b : ℕ) : Prop :=
  a ≤ b ∧ b ≤ n ∧ ∀ i : Fin n, s i = false ↔ a ≤ i.val ∧ i.val < b

/-- Textbook 0-1 bitonic sequence (cyclic shift of `0^p 1^q`): either a single contiguous block
    of `true`s or a single contiguous block of `false`s. -/
def IsBitonic01 {n : ℕ} (s : Fin n → Bool) : Prop :=
  (∃ a b : ℕ, HasTrueInterval s a b) ∨ (∃ a b : ℕ, HasFalseInterval s a b)

/-- Lower half output (`min(s[i], s[i + m]) = s[i] && s[i + m]`) of Batcher's half-cleaner. -/
def halfCleanLo {m : ℕ} (s : Fin (2 * m) → Bool) (i : Fin m) : Bool :=
  s ⟨i.val, by omega⟩ && s ⟨i.val + m, by omega⟩

/-- Upper half output (`max(s[i], s[i + m]) = s[i] || s[i + m]`) of Batcher's half-cleaner. -/
def halfCleanHi {m : ℕ} (s : Fin (2 * m) → Bool) (i : Fin m) : Bool :=
  s ⟨i.val, by omega⟩ || s ⟨i.val + m, by omega⟩

private theorem const_false_bitonic {n : ℕ} (s : Fin n → Bool) (h : ∀ i : Fin n, s i = false) :
    IsBitonic01 s := by
  left
  refine ⟨0, 0, Nat.le_refl 0, Nat.zero_le n, ?_⟩
  intro i
  rw [h i]
  constructor
  · intro hc; cases hc
  · intro hlt; omega

private theorem const_true_bitonic {n : ℕ} (s : Fin n → Bool) (h : ∀ i : Fin n, s i = true) :
    IsBitonic01 s := by
  right
  refine ⟨0, 0, Nat.le_refl 0, Nat.zero_le n, ?_⟩
  intro i
  rw [h i]
  constructor
  · intro hc; cases hc
  · intro hlt; omega

private theorem half_cleaner_of_true_interval {m a b : ℕ} (s : Fin (2 * m) → Bool)
    (hInt : HasTrueInterval s a b) :
    ((∀ i : Fin m, halfCleanLo s i = false) ∨ (∀ j : Fin m, halfCleanHi s j = true)) ∧
    IsBitonic01 (halfCleanLo s) ∧
    IsBitonic01 (halfCleanHi s) := by
  rcases hInt with ⟨hab, hbn, hiff⟩
  by_cases hSpan : b - a ≤ m
  · have hLoFalse : ∀ i : Fin m, halfCleanLo s i = false := by
      intro i
      unfold halfCleanLo
      cases h1 : s ⟨i.val, by omega⟩
      · rfl
      · cases h2 : s ⟨i.val + m, by omega⟩
        · rfl
        · have hi1 := (hiff ⟨i.val, by omega⟩).mp h1
          have hi2 := (hiff ⟨i.val + m, by omega⟩).mp h2
          dsimp only at hi1 hi2
          omega
    refine ⟨Or.inl hLoFalse, const_false_bitonic (halfCleanLo s) hLoFalse, ?_⟩
    by_cases hbm : b ≤ m
    · left
      refine ⟨a, b, hab, hbm, ?_⟩
      intro i
      unfold halfCleanHi
      rw [Bool.or_eq_true, hiff ⟨i.val, by omega⟩, hiff ⟨i.val + m, by omega⟩]
      dsimp only
      omega
    · by_cases hma : m ≤ a
      · left
        refine ⟨a - m, b - m, by omega, by omega, ?_⟩
        intro i
        unfold halfCleanHi
        rw [Bool.or_eq_true, hiff ⟨i.val, by omega⟩, hiff ⟨i.val + m, by omega⟩]
        dsimp only
        omega
      · right
        refine ⟨b - m, a, by omega, by omega, ?_⟩
        intro i
        unfold halfCleanHi
        rw [Bool.or_eq_false_iff]
        have hf1 : s ⟨i.val, by omega⟩ = false ↔ ¬ (a ≤ i.val ∧ i.val < b) := by
          rw [← Bool.not_eq_true, hiff ⟨i.val, by omega⟩]
        have hf2 : s ⟨i.val + m, by omega⟩ = false ↔ ¬ (a ≤ i.val + m ∧ i.val + m < b) := by
          rw [← Bool.not_eq_true, hiff ⟨i.val + m, by omega⟩]
        rw [hf1, hf2]
        omega
  · have hHiTrue : ∀ j : Fin m, halfCleanHi s j = true := by
      intro j
      unfold halfCleanHi
      rw [Bool.or_eq_true, hiff ⟨j.val, by omega⟩, hiff ⟨j.val + m, by omega⟩]
      dsimp only
      omega
    refine ⟨Or.inr hHiTrue, ?_, const_true_bitonic (halfCleanHi s) hHiTrue⟩
    left
    refine ⟨a, b - m, by omega, by omega, ?_⟩
    intro i
    unfold halfCleanLo
    rw [Bool.and_eq_true, hiff ⟨i.val, by omega⟩, hiff ⟨i.val + m, by omega⟩]
    dsimp only
    omega

private theorem half_cleaner_of_false_interval {m a b : ℕ} (s : Fin (2 * m) → Bool)
    (hInt : HasFalseInterval s a b) :
    ((∀ i : Fin m, halfCleanLo s i = false) ∨ (∀ j : Fin m, halfCleanHi s j = true)) ∧
    IsBitonic01 (halfCleanLo s) ∧
    IsBitonic01 (halfCleanHi s) := by
  rcases hInt with ⟨hab, hbn, hiff⟩
  by_cases hSpan : b - a ≤ m
  · have hHiTrue : ∀ j : Fin m, halfCleanHi s j = true := by
      intro j
      unfold halfCleanHi
      cases h1 : s ⟨j.val, by omega⟩
      · cases h2 : s ⟨j.val + m, by omega⟩
        · have hj1 := (hiff ⟨j.val, by omega⟩).mp h1
          have hj2 := (hiff ⟨j.val + m, by omega⟩).mp h2
          dsimp only at hj1 hj2
          omega
        · rfl
      · rfl
    refine ⟨Or.inr hHiTrue, ?_, const_true_bitonic (halfCleanHi s) hHiTrue⟩
    by_cases hbm : b ≤ m
    · right
      refine ⟨a, b, hab, hbm, ?_⟩
      intro i
      unfold halfCleanLo
      rw [Bool.and_eq_false_iff, hiff ⟨i.val, by omega⟩, hiff ⟨i.val + m, by omega⟩]
      dsimp only
      omega
    · by_cases hma : m ≤ a
      · right
        refine ⟨a - m, b - m, by omega, by omega, ?_⟩
        intro i
        unfold halfCleanLo
        rw [Bool.and_eq_false_iff, hiff ⟨i.val, by omega⟩, hiff ⟨i.val + m, by omega⟩]
        dsimp only
        omega
      · left
        refine ⟨b - m, a, by omega, by omega, ?_⟩
        intro i
        unfold halfCleanLo
        rw [Bool.and_eq_true]
        have ht1 : s ⟨i.val, by omega⟩ = true ↔ ¬ (a ≤ i.val ∧ i.val < b) := by
          rw [← Bool.not_eq_false, hiff ⟨i.val, by omega⟩]
        have ht2 : s ⟨i.val + m, by omega⟩ = true ↔ ¬ (a ≤ i.val + m ∧ i.val + m < b) := by
          rw [← Bool.not_eq_false, hiff ⟨i.val + m, by omega⟩]
        rw [ht1, ht2]
        omega
  · have hLoFalse : ∀ i : Fin m, halfCleanLo s i = false := by
      intro i
      unfold halfCleanLo
      rw [Bool.and_eq_false_iff, hiff ⟨i.val, by omega⟩, hiff ⟨i.val + m, by omega⟩]
      dsimp only
      omega
    refine ⟨Or.inl hLoFalse, const_false_bitonic (halfCleanLo s) hLoFalse, ?_⟩
    right
    refine ⟨a, b - m, by omega, by omega, ?_⟩
    intro i
    unfold halfCleanHi
    rw [Bool.or_eq_false_iff, hiff ⟨i.val, by omega⟩, hiff ⟨i.val + m, by omega⟩]
    dsimp only
    omega

/-- Headline Theorem 3 (Bitonic Comparator Algebra and Batcher's 0-1 Bitonic Half-Cleaner Theorem):
    1. Every compare-exchange unit satisfies `min a b ≤ max a b` and exact sum conservation
       `min a b + max a b = a + b` over `ℕ`.
    2. For every length `2 * m` and every `0/1` bitonic sequence `s : Fin (2 * m) → Bool`:
       - At least one output half is constant (`halfCleanLo s ≡ false` or `halfCleanHi s ≡ true`).
       - Clean split: every element in `halfCleanLo s` is `≤` every element in `halfCleanHi s`
         (`halfCleanLo s i = true → halfCleanHi s j = true`).
       - Both `halfCleanLo s` and `halfCleanHi s` remain `0/1` bitonic.
       - Every comparator pair conserves exact `1`-bit count
         `(halfCleanLo s i).toNat + (halfCleanHi s i).toNat = s[i].toNat + s[i + m].toNat`. -/
theorem thm_hdsm_bitonic_comparator_and_half_cleaner :
    (∀ a b : ℕ, min a b ≤ max a b ∧ min a b + max a b = a + b) ∧
    (∀ (m : ℕ) (s : Fin (2 * m) → Bool), IsBitonic01 s →
      ((∀ i : Fin m, halfCleanLo s i = false) ∨ (∀ j : Fin m, halfCleanHi s j = true)) ∧
      (∀ i j : Fin m, halfCleanLo s i = true → halfCleanHi s j = true) ∧
      IsBitonic01 (halfCleanLo s) ∧
      IsBitonic01 (halfCleanHi s) ∧
      (∀ i : Fin m,
        (halfCleanLo s i).toNat + (halfCleanHi s i).toNat =
          (s ⟨i.val, by omega⟩).toNat + (s ⟨i.val + m, by omega⟩).toNat)) := by
  refine ⟨?_, ?_⟩
  · intro a b
    omega
  · intro m s hs
    have hMain :
        ((∀ i : Fin m, halfCleanLo s i = false) ∨ (∀ j : Fin m, halfCleanHi s j = true)) ∧
        IsBitonic01 (halfCleanLo s) ∧
        IsBitonic01 (halfCleanHi s) := by
      rcases hs with ⟨a, b, hT⟩ | ⟨a, b, hF⟩
      · exact half_cleaner_of_true_interval s hT
      · exact half_cleaner_of_false_interval s hF
    rcases hMain with ⟨hConst, hBitLo, hBitHi⟩
    refine ⟨hConst, ?_, hBitLo, hBitHi, ?_⟩
    · intro i j hLoTrue
      rcases hConst with hAllF | hAllT
      · rw [hAllF i] at hLoTrue
        cases hLoTrue
      · exact hAllT j
    · intro i
      unfold halfCleanLo halfCleanHi
      cases s ⟨i.val, by omega⟩ <;> cases s ⟨i.val + m, by omega⟩ <;> rfl

/-! ## Section 4: Asymptotic Model-of-Computation Hierarchy Separation on `{3,4,3,4}` -/

/-- Exact cumulative `{3,4,3,4}` cusp-shell volume bridged directly to `Vibe.cuspShell`. -/
def hdsmCuspCum : ℕ → ℕ
  | 0 => Vibe.cuspShell 0
  | D + 1 => hdsmCuspCum D + Vibe.cuspShell (D + 1)

private theorem hdsm_cuspCum_ge_shell (D : ℕ) : Vibe.cuspShell D ≤ hdsmCuspCum D := by
  cases D with
  | zero => exact le_refl _
  | succ _ => exact Nat.le_add_left _ _

private theorem hdsm_poly2_lt_exp18 (k : ℕ) : (2 * (k + 1) + 1) ^ 2 < 18 ^ (k + 1) := by
  induction k with
  | zero => decide
  | succ m ih =>
    let a : ℕ := 2 * (m + 1) + 1
    have h1 : a + 2 ≤ 2 * a := by omega
    have h2 : (a + 2) * (a + 2) ≤ (2 * a) * (2 * a) := Nat.mul_le_mul h1 h1
    have hIH : a ^ 2 < 18 ^ (m + 1) := ih
    calc (2 * (m + 1 + 1) + 1) ^ 2
        = (a + 2) * (a + 2) := by dsimp only [a]; ring
      _ ≤ (2 * a) * (2 * a) := h2
      _ = 4 * a ^ 2 := by ring
      _ < 18 * 18 ^ (m + 1) := by omega
      _ = 18 ^ (m + 1 + 1) := by rw [Nat.pow_succ]; ring

private theorem hdsm_poly3_lt_exp18 (k : ℕ) : (2 * (k + 2) + 1) ^ 3 < 18 ^ (k + 2) := by
  induction k with
  | zero => decide
  | succ m ih =>
    let a : ℕ := 2 * (m + 2) + 1
    have h1 : a + 2 ≤ 2 * a := by omega
    have h2 : (a + 2) * (a + 2) ≤ (2 * a) * (2 * a) := Nat.mul_le_mul h1 h1
    have h3 : (a + 2) * (a + 2) * (a + 2) ≤ (2 * a) * (2 * a) * (2 * a) := Nat.mul_le_mul h2 h1
    have hIH : a ^ 3 < 18 ^ (m + 2) := ih
    calc (2 * (m + 1 + 2) + 1) ^ 3
        = (a + 2) * (a + 2) * (a + 2) := by dsimp only [a]; ring
      _ ≤ (2 * a) * (2 * a) * (2 * a) := h3
      _ = 8 * a ^ 3 := by ring
      _ < 18 * 18 ^ (m + 2) := by omega
      _ = 18 ^ (m + 1 + 2) := by rw [Nat.pow_succ]; ring

private theorem hdsm_poly4_lt_exp18 (k : ℕ) : (2 * (k + 3) + 1) ^ 4 < 18 ^ (k + 3) := by
  induction k with
  | zero => decide
  | succ m ih =>
    let a : ℕ := 2 * (m + 3) + 1
    have h1 : a + 2 ≤ 2 * a := by omega
    have h2 : (a + 2) * (a + 2) ≤ (2 * a) * (2 * a) := Nat.mul_le_mul h1 h1
    have h3 : (a + 2) * (a + 2) * (a + 2) ≤ (2 * a) * (2 * a) * (2 * a) := Nat.mul_le_mul h2 h1
    have h4 : (a + 2) * (a + 2) * (a + 2) * (a + 2) ≤ (2 * a) * (2 * a) * (2 * a) * (2 * a) :=
      Nat.mul_le_mul h3 h1
    have hIH : a ^ 4 < 18 ^ (m + 3) := ih
    calc (2 * (m + 1 + 3) + 1) ^ 4
        = (a + 2) * (a + 2) * (a + 2) * (a + 2) := by dsimp only [a]; ring
      _ ≤ (2 * a) * (2 * a) * (2 * a) * (2 * a) := h4
      _ = 16 * a ^ 4 := by ring
      _ < 18 * 18 ^ (m + 3) := by omega
      _ = 18 ^ (m + 1 + 3) := by rw [Nat.pow_succ]; ring

private theorem hdsm_k_lt_pow2 (k : ℕ) : k < 2 ^ k := by
  induction k with
  | zero => decide
  | succ m ih =>
    have hPow : 2 ^ (m + 1) = 2 * 2 ^ m := by
      rw [Nat.pow_succ]
      ring
    omega

private theorem hdsm_sq_lt_pow2 (t : ℕ) : (t + 5) ^ 2 < 2 ^ (t + 5) := by
  induction t with
  | zero => decide
  | succ m ih =>
    have hPow : 2 ^ (m + 1 + 5) = 2 * 2 ^ (m + 5) := by
      rw [show m + 1 + 5 = (m + 5) + 1 by omega, Nat.pow_succ]
      ring
    have hGap : (m + 1 + 5) ^ 2 + (m ^ 2 + 8 * m + 14) = 2 * (m + 5) ^ 2 := by
      ring
    omega

private theorem hdsm_bitonic_depth_lt_linear (t : ℕ) :
    (t + 5) * ((t + 5) + 1) < 2 * 2 ^ (t + 5) := by
  have hSq := hdsm_sq_lt_pow2 t
  have hLin := hdsm_k_lt_pow2 (t + 5)
  have hId : (t + 5) * ((t + 5) + 1) = (t + 5) ^ 2 + (t + 5) := by ring
  omega

/-- Headline Theorem 4 (Asymptotic Model-of-Computation Hierarchy Separation on `{3,4,3,4}`):
    Bridged directly to `Vibe.CuspGrowth`:
    1. Unconditional `{3,4,3,4}` cusp capacity `18^D ≤ hdsmCuspCum D` strictly dominates flat
       Euclidean `ℤ²` (`D ≥ 1`), `ℤ³` (`D ≥ 2`), and `ℤ⁴` (`D ≥ 3`) grid capacities
       `(2 * D + 1)^d < 18^D ≤ hdsmCuspCum D`.
    2. Binary-encoded `CF-SIMD` word width `k` vs unary Minsky counter encoding `2^k`:
       `k < 2^k` for ALL `k : ℕ`, and `k^2 < 2^k` for ALL `k ≥ 5`.
    3. Parallel bitonic sort depth `L * (L + 1) / 2` vs `O(N) = 2^L` 1D tape traversal:
       `L * (L + 1) < 2 * 2^L` (hence `L * (L + 1) / 2 < 2^L`) for ALL `L ≥ 5`.
    4. Concrete crossing witnesses at `D = 3` (`343 < 5832 ≤ 6383`) and `k = 16` (`16 < 256 < 65536`). -/
theorem thm_hdsm_asymptotic_model_hierarchy_separation :
    (∀ D : ℕ, 18 ^ D ≤ hdsmCuspCum D) ∧
    (∀ D : ℕ, 1 ≤ D → (2 * D + 1) ^ 2 < 18 ^ D ∧ (2 * D + 1) ^ 2 < hdsmCuspCum D) ∧
    (∀ D : ℕ, 2 ≤ D → (2 * D + 1) ^ 3 < 18 ^ D ∧ (2 * D + 1) ^ 3 < hdsmCuspCum D) ∧
    (∀ D : ℕ, 3 ≤ D → (2 * D + 1) ^ 4 < 18 ^ D ∧ (2 * D + 1) ^ 4 < hdsmCuspCum D) ∧
    (∀ k : ℕ, k < 2 ^ k) ∧
    (∀ k : ℕ, 5 ≤ k → k ^ 2 < 2 ^ k) ∧
    (∀ L : ℕ, 5 ≤ L → L * (L + 1) < 2 * 2 ^ L ∧ L * (L + 1) / 2 < 2 ^ L) ∧
    ((2 * 3 + 1) ^ 3 < 18 ^ 3 ∧ 18 ^ 3 ≤ hdsmCuspCum 3 ∧ 16 < 16 ^ 2 ∧ 16 ^ 2 < 2 ^ 16) := by
  have hExp : ∀ D : ℕ, 18 ^ D ≤ hdsmCuspCum D := fun D =>
    Nat.le_trans (Vibe.thm_unconditional_cusp_shell_exp D) (hdsm_cuspCum_ge_shell D)
  refine ⟨hExp, ?_, ?_, ?_, hdsm_k_lt_pow2, ?_, ?_, ?_⟩
  · intro D hD
    cases D with
    | zero => omega
    | succ k =>
      have hlt := hdsm_poly2_lt_exp18 k
      exact ⟨hlt, Nat.lt_of_lt_of_le hlt (hExp (k + 1))⟩
  · intro D hD
    cases D with
    | zero => omega
    | succ d1 =>
      cases d1 with
      | zero => omega
      | succ k =>
        have hlt := hdsm_poly3_lt_exp18 k
        exact ⟨hlt, Nat.lt_of_lt_of_le hlt (hExp (k + 2))⟩
  · intro D hD
    cases D with
    | zero => omega
    | succ d1 =>
      cases d1 with
      | zero => omega
      | succ d2 =>
        cases d2 with
        | zero => omega
        | succ k =>
          have hlt := hdsm_poly4_lt_exp18 k
          exact ⟨hlt, Nat.lt_of_lt_of_le hlt (hExp (k + 3))⟩
  · intro k hk
    have hEq : k = (k - 5) + 5 := by omega
    rw [hEq]
    exact hdsm_sq_lt_pow2 (k - 5)
  · intro L hL
    have hEq : L = (L - 5) + 5 := by omega
    rw [hEq]
    have hMul := hdsm_bitonic_depth_lt_linear (L - 5)
    exact ⟨hMul, by omega⟩
  · refine ⟨by decide, hExp 3, by decide, by decide⟩

end HyperbolicDataStructuresAndModelRanking
end Vibe
