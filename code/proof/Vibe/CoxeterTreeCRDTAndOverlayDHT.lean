module

public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.CoxeterTransport
public import Vibe.CuspGrowth
public import Vibe.HyperbolicTreeOfKnowledge
public import Vibe.D4LatticeQuantizationAndHyperbolicRouting

import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Hyperbolic Tree CRDT and Zero-Table `{3,4,3,4}` Overlay DHT

Scope: Constructive proofs of five foundational invariants unifying `CoxeterCRDT` (conflict-free
replicated moving trees on fixed-width Potter-Coxeter structure codes) and `CoxeterDHT`
(zero-table `{3,4,3,4}` Cartier-Foata geodesic overlay routing with 60-commuting-square local
detours): (1) exact bounded join-semilattice commutativity, associativity, idempotence, duplicate
absorption, and delivery-order invariance for both operation-set logs and lexicographic LWW move
registers, (2) universal acyclicity preservation for cycle-guarded parent updates over arbitrary
domains plus constructive `Fin N` bounded-ancestor replay of arbitrary timestamp-sorted move lists
and an explicit concurrent `A -> B` vs `B -> A` swap witness, (3) direct bridge to
`Vibe.HyperbolicTreeOfKnowledge` certifying zero-move commutativity and untouched resident slot
indices for concurrent incomparable subtree grafts, (4) direct `5 x 5` matrix proof over
`O^+(4,1; Z[sqrt(2)])` (`Vibe.CoxeterTransport`, `Vibe.CuspGrowth`, `Vibe.HyperbolicTreeOfKnowledge`)
that substituting `F_a F_b -> F_b F_a` on any of the `96` commuting facet pairs (`60` cross-bank
downward commuting squares) bypasses a failed intermediate peer with distinct intermediate dock and
exact endpoint equality, plus exact 4-hop commuting-square detour closure `g F_c F_a F_b F_c = g F_a F_b`
and existence of `4` common commuting detours for every orthogonal non-commuting facet pair, and
(5) direct bridge to `Vibe.D4LatticeQuantizationAndHyperbolicRouting` proving exact loop-free
stretch-1 termination of zero-table geodesic routing, exact `B_2` (`481`) and `B_3` (`8,857`)
ball capacities, exponential `18^D` growth, and strict `O(log N)` diameter dominance over 3D tori.
Does not prove: Physical WAN IP-layer latency or BGP stretch, Byzantine fault tolerance against
forged timestamps or equivocating peers, physical 3D datacenter cable-length bounds, or high-churn
delivery guarantees without overlay repair once live subgraphs disconnect.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.CoxeterTransport`,
`Vibe.CuspGrowth`, `Vibe.HyperbolicTreeOfKnowledge`, and
`Vibe.D4LatticeQuantizationAndHyperbolicRouting` across five unconditional public headline theorems:

1. `Vibe.CoxeterTreeCRDTAndOverlayDHT.thm_ccrdt_join_semilattice_comm_assoc_idem`
2. `Vibe.CoxeterTreeCRDTAndOverlayDHT.thm_ccrdt_cycle_free_concurrent_move_invariant`
3. `Vibe.CoxeterTreeCRDTAndOverlayDHT.thm_ccrdt_incomparable_graft_zero_move_commute`
4. `Vibe.CoxeterTreeCRDTAndOverlayDHT.thm_cdht_commuting_square_detour_preserves_endpoint`
5. `Vibe.CoxeterTreeCRDTAndOverlayDHT.thm_cdht_zero_table_routing_terminates_and_log_diameter`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CoxeterTreeCRDTAndOverlayDHT

/-! ## Section 1: Operation-Set and LWW Join-Semilattice Strong Eventual Consistency -/

/-- Replica operation-set join (`A ∪ B`) for grow-only `CoxeterCRDT` logs. -/
def crdtJoin {α : Type} [DecidableEq α] (A B : Finset α) : Finset α :=
  A ∪ B

/-- Sequential delivery of an operation batch into a replica log. -/
def applyBatch {α : Type} [DecidableEq α] (init : Finset α) (ops : List α) : Finset α :=
  ops.foldl (fun acc op => crdtJoin acc {op}) init

/-- Lexicographic total order on LWW move registers `(lamport, replicaId, targetParent)`. -/
def lwwLe (x y : ℕ × ℕ × ℕ) : Bool :=
  decide (x.1 < y.1 ∨ (x.1 = y.1 ∧ (x.2.1 < y.2.1 ∨ (x.2.1 = y.2.1 ∧ x.2.2 ≤ y.2.2))))

/-- Deterministic Last-Writer-Wins register join picking the lexicographically maximal record. -/
def lwwJoin (x y : ℕ × ℕ × ℕ) : ℕ × ℕ × ℕ :=
  if lwwLe x y then y else x

private theorem applyBatch_eq_union {α : Type} [DecidableEq α] :
    ∀ (ops : List α) (init : Finset α),
      applyBatch init ops = init ∪ ops.toFinset
  | [], init => by
      simp [applyBatch]
  | x :: xs, init => by
      unfold applyBatch
      simp only [List.foldl_cons]
      have hRec := applyBatch_eq_union xs (crdtJoin init {x})
      unfold applyBatch at hRec
      rw [hRec]
      unfold crdtJoin
      ext a
      simp only [Finset.mem_union, Finset.mem_singleton, List.mem_toFinset, List.mem_cons]
      tauto

private theorem lwwLe_refl (x : ℕ × ℕ × ℕ) : lwwLe x x = true := by
  rcases x with ⟨a1, a2, a3⟩
  unfold lwwLe
  simp

private theorem lwwLe_antisymm (x y : ℕ × ℕ × ℕ)
    (hxy : lwwLe x y = true) (hyx : lwwLe y x = true) : x = y := by
  rcases x with ⟨a1, a2, a3⟩
  rcases y with ⟨b1, b2, b3⟩
  unfold lwwLe at hxy hyx
  have h1 := of_decide_eq_true hxy
  have h2 := of_decide_eq_true hyx
  dsimp only at h1 h2
  have eq1 : a1 = b1 := by omega
  have eq2 : a2 = b2 := by omega
  have eq3 : a3 = b3 := by omega
  rw [eq1, eq2, eq3]

private theorem lwwLe_total (x y : ℕ × ℕ × ℕ) : lwwLe x y = true ∨ lwwLe y x = true := by
  rcases x with ⟨a1, a2, a3⟩
  rcases y with ⟨b1, b2, b3⟩
  unfold lwwLe
  dsimp only
  by_cases h1 : a1 < b1
  · left; exact decide_eq_true (Or.inl h1)
  · by_cases h1' : b1 < a1
    · right; exact decide_eq_true (Or.inl h1')
    · have e1 : a1 = b1 := by omega
      by_cases h2 : a2 < b2
      · left; exact decide_eq_true (Or.inr ⟨e1, Or.inl h2⟩)
      · by_cases h2' : b2 < a2
        · right; exact decide_eq_true (Or.inr ⟨e1.symm, Or.inl h2'⟩)
        · have e2 : a2 = b2 := by omega
          by_cases h3 : a3 ≤ b3
          · left; exact decide_eq_true (Or.inr ⟨e1, Or.inr ⟨e2, h3⟩⟩)
          · right; exact decide_eq_true (Or.inr ⟨e1.symm, Or.inr ⟨e2.symm, by omega⟩⟩)

private theorem lwwLe_trans (x y z : ℕ × ℕ × ℕ)
    (hxy : lwwLe x y = true) (hyz : lwwLe y z = true) : lwwLe x z = true := by
  rcases x with ⟨a1, a2, a3⟩
  rcases y with ⟨b1, b2, b3⟩
  rcases z with ⟨c1, c2, c3⟩
  unfold lwwLe at hxy hyz ⊢
  have h1 := of_decide_eq_true hxy
  have h2 := of_decide_eq_true hyz
  dsimp only at h1 h2 ⊢
  exact decide_eq_true (by omega)

private theorem lwwJoin_comm (x y : ℕ × ℕ × ℕ) : lwwJoin x y = lwwJoin y x := by
  unfold lwwJoin
  cases hxy : lwwLe x y with
  | true =>
    cases hyx : lwwLe y x with
    | true => exact (lwwLe_antisymm x y hxy hyx).symm
    | false => rfl
  | false =>
    cases hyx : lwwLe y x with
    | true => rfl
    | false =>
      rcases lwwLe_total x y with h | h
      · rw [h] at hxy; cases hxy
      · rw [h] at hyx; cases hyx

private theorem lwwJoin_idem (x : ℕ × ℕ × ℕ) : lwwJoin x x = x := by
  unfold lwwJoin
  rw [lwwLe_refl x]
  rfl

private theorem lwwJoin_assoc (x y z : ℕ × ℕ × ℕ) :
    lwwJoin (lwwJoin x y) z = lwwJoin x (lwwJoin y z) := by
  unfold lwwJoin
  cases hxy : lwwLe x y with
  | true =>
    cases hyz : lwwLe y z with
    | true =>
      have hxz := lwwLe_trans x y z hxy hyz
      simp [hyz, hxz]
    | false =>
      simp [hxy, hyz]
  | false =>
    have hyx : lwwLe y x = true := by
      rcases lwwLe_total x y with h | h
      · rw [h] at hxy; cases hxy
      · exact h
    cases hyz : lwwLe y z with
    | true =>
      simp
    | false =>
      have hzy : lwwLe z y = true := by
        rcases lwwLe_total y z with h | h
        · rw [h] at hyz; cases hyz
        · exact h
      have hzx := lwwLe_trans z y x hzy hyx
      cases hxz : lwwLe x z with
      | true =>
        have eqxz := lwwLe_antisymm x z hxz hzx
        subst eqxz
        simp [hxy, lwwLe_refl]
      | false =>
        simp [hxy, hxz]

/-- **Headline Theorem 1 (`thm_ccrdt_join_semilattice_comm_assoc_idem`):**
    Exact Strong Eventual Consistency algebra for `CoxeterCRDT`:
    1. Operation-set join `crdtJoin` is commutative, associative, idempotent, admits empty-log
       identity, is monotone (`A ⊆ crdtJoin A B`), absorbs duplicate deliveries, and is invariant
       under arbitrary batch reordering (`applyBatch init (ops1 ++ ops2) = applyBatch init (ops2 ++ ops1)`).
    2. Lexicographic LWW move-register join `lwwJoin` over `(lamport, replicaId, targetParent)` is
       strictly commutative, associative, and idempotent. -/
theorem thm_ccrdt_join_semilattice_comm_assoc_idem :
    (∀ (α : Type) [DecidableEq α] (A B C : Finset α),
      crdtJoin A B = crdtJoin B A ∧
      crdtJoin (crdtJoin A B) C = crdtJoin A (crdtJoin B C) ∧
      crdtJoin A A = A ∧
      crdtJoin ∅ A = A ∧
      A ⊆ crdtJoin A B ∧
      crdtJoin (crdtJoin A B) B = crdtJoin A B) ∧
    (∀ (α : Type) [DecidableEq α] (init : Finset α) (ops1 ops2 : List α),
      applyBatch init (ops1 ++ ops2) = applyBatch init (ops2 ++ ops1)) ∧
    (∀ x y z : ℕ × ℕ × ℕ,
      lwwJoin x y = lwwJoin y x ∧
      lwwJoin (lwwJoin x y) z = lwwJoin x (lwwJoin y z) ∧
      lwwJoin x x = x) := by
  refine ⟨?_, ?_, ?_⟩
  · intro α _ A B C
    refine ⟨Finset.union_comm A B, Finset.union_assoc A B C, Finset.union_idempotent A,
            Finset.empty_union A, Finset.subset_union_left, ?_⟩
    unfold crdtJoin
    rw [Finset.union_assoc, Finset.union_idempotent]
  · intro α _ init ops1 ops2
    rw [applyBatch_eq_union, applyBatch_eq_union]
    ext a
    simp only [Finset.mem_union, List.mem_toFinset, List.mem_append]
    tauto
  · intro x y z
    exact ⟨lwwJoin_comm x y, lwwJoin_assoc x y z, lwwJoin_idem x⟩


/-! ## Section 2: Cycle-Free Concurrent Move Invariant and Conflict-Safe Replay -/

/-- Follow parent pointers `k` steps starting at `u`. -/
def walkSteps {V : Type} (p : V → Option V) (u : V) : ℕ → Option V
  | 0 => some u
  | k + 1 => (walkSteps p u k).bind p

/-- Acyclicity predicate: no node reaches itself in `k ≥ 1` parent steps. -/
def Acyclic {V : Type} (p : V → Option V) : Prop :=
  ∀ (u : V) (k : ℕ), 0 < k → walkSteps p u k ≠ some u

/-- Ancestor relation: `anc` is reachable from `desc` in `k ≥ 0` parent steps. -/
def IsAncestor {V : Type} (p : V → Option V) (anc desc : V) : Prop :=
  ∃ k : ℕ, walkSteps p desc k = some anc

/-- Pointwise parent reassignment `node ↦ some newParent`. -/
def setParent {V : Type} [DecidableEq V] (p : V → Option V) (node newParent : V) : V → Option V :=
  fun x => if x = node then some newParent else p x

/-- Computable bounded ancestor test over finite node domain `Fin N`. -/
def isAncFin {N : ℕ} (p : Fin N → Option (Fin N)) (anc desc : Fin N) : Bool :=
  (List.range N).any (fun k => walkSteps p desc k == some anc)

/-- Kleppmann cycle-guarded move step on `Fin N`: skips any move where `node` is an ancestor of `newParent`. -/
def safeMoveFin {N : ℕ} (p : Fin N → Option (Fin N)) (mv : Fin N × Fin N) :
    Fin N → Option (Fin N) :=
  if isAncFin p mv.1 mv.2 then p else setParent p mv.1 mv.2

/-- Deterministic replay of an ordered list of concurrent moves on `Fin N`. -/
def replayMovesFin {N : ℕ} (init : Fin N → Option (Fin N)) (moves : List (Fin N × Fin N)) :
    Fin N → Option (Fin N) :=
  moves.foldl safeMoveFin init

/-- Canonical 3-node test forest (`0 = root`, `1 = A`, `2 = B`, initially `1 -> 0` and `2 -> 0`). -/
def swapInitForest : Fin 3 → Option (Fin 3)
  | ⟨0, _⟩ => none
  | ⟨1, _⟩ => some ⟨0, by decide⟩
  | ⟨2, _⟩ => some ⟨0, by decide⟩

private theorem walkSteps_add {V : Type} (p : V → Option V) (u w : V) (a b : ℕ)
    (ha : walkSteps p u a = some w) :
    walkSteps p u (a + b) = walkSteps p w b := by
  induction b with
  | zero => exact ha
  | succ m ih =>
      rw [← Nat.add_assoc]
      change (walkSteps p u (a + m)).bind p = (walkSteps p w m).bind p
      rw [ih]

private theorem walkSteps_prefix_some {V : Type} (p : V → Option V) :
    ∀ (a b : ℕ) (u v : V), walkSteps p u (a + b) = some v →
      ∃ w : V, walkSteps p u a = some w ∧ walkSteps p w b = some v
  | a, 0, u, v, h => ⟨v, h, rfl⟩
  | a, b + 1, u, v, h => by
      rw [← Nat.add_assoc] at h
      change (walkSteps p u (a + b)).bind p = some v at h
      cases hPrev : walkSteps p u (a + b) with
      | none =>
          rw [hPrev] at h
          cases h
      | some z =>
          rw [hPrev] at h
          rcases walkSteps_prefix_some p a b u z hPrev with ⟨w, hw, hwb⟩
          refine ⟨w, hw, ?_⟩
          change (walkSteps p w b).bind p = some v
          rw [hwb]
          exact h

private theorem walkSteps_eq_of_avoid {V : Type} [DecidableEq V]
    (p : V → Option V) (node newParent u : V) :
    ∀ k : ℕ, (∀ i : ℕ, i < k → walkSteps (setParent p node newParent) u i ≠ some node) →
      walkSteps (setParent p node newParent) u k = walkSteps p u k
  | 0, _ => rfl
  | k + 1, hAvoid => by
      have hPrevAvoid : ∀ i : ℕ, i < k → walkSteps (setParent p node newParent) u i ≠ some node :=
        fun i hi => hAvoid i (Nat.lt_succ_of_lt hi)
      have hPrev := walkSteps_eq_of_avoid p node newParent u k hPrevAvoid
      change (walkSteps (setParent p node newParent) u k).bind (setParent p node newParent) =
        (walkSteps p u k).bind p
      rw [← hPrev]
      cases hw : walkSteps (setParent p node newParent) u k with
      | none => rfl
      | some x =>
          have hxNe : x ≠ node := by
            intro hEq
            have := hAvoid k (Nat.lt_succ_self k)
            rw [hw, hEq] at this
            exact this rfl
          simp [Option.bind, setParent, hxNe]

private theorem exists_hit_or_avoid {V : Type} [DecidableEq V]
    (p : V → Option V) (node u : V) :
    ∀ k : ℕ,
      (∃ i : ℕ, i < k ∧ walkSteps p u i = some node) ∨
      (∀ i : ℕ, i < k → walkSteps p u i ≠ some node)
  | 0 => Or.inr (fun _ hi => False.elim (Nat.not_lt_zero _ hi))
  | k + 1 => by
      rcases exists_hit_or_avoid p node u k with ⟨i, hi, heq⟩ | hNo
      · exact Or.inl ⟨i, Nat.lt_succ_of_lt hi, heq⟩
      · by_cases hLast : walkSteps p u k = some node
        · exact Or.inl ⟨k, Nat.lt_succ_self k, hLast⟩
        · right
          intro i hi
          cases Nat.eq_or_lt_of_le (Nat.lt_succ_iff.mp hi) with
          | inl hEq => rw [hEq]; exact hLast
          | inr hLt => exact hNo i hLt

private theorem reach_node_in_old_of_new {V : Type} [DecidableEq V]
    (p : V → Option V) (node newParent : V) :
    ∀ m : ℕ, walkSteps (setParent p node newParent) newParent m = some node →
      ∃ r : ℕ, walkSteps p newParent r = some node := by
  intro m
  induction m using Nat.strong_induction_on with
  | h m ih =>
      intro hWalk
      rcases exists_hit_or_avoid (setParent p node newParent) node newParent m with
        ⟨i, hi, hHit⟩ | hAvoid
      · exact ih i hi hHit
      · refine ⟨m, ?_⟩
        rw [← walkSteps_eq_of_avoid p node newParent newParent m hAvoid]
        exact hWalk

private theorem acyclic_setParent {V : Type} [DecidableEq V]
    (p : V → Option V) (node newParent : V)
    (hAcyc : Acyclic p) (hNotAnc : ¬ IsAncestor p node newParent) :
    Acyclic (setParent p node newParent) := by
  intro u k hk hCycle
  rcases exists_hit_or_avoid (setParent p node newParent) node u k with
    ⟨i, hi, hHit⟩ | hAvoid
  · have hSplit : i + (k - i) = k := Nat.add_sub_cancel' (Nat.le_of_lt hi)
    have hCycleSplit : walkSteps (setParent p node newParent) u (i + (k - i)) = some u := by
      rw [hSplit]; exact hCycle
    have hNodeToU : walkSteps (setParent p node newParent) node (k - i) = some u := by
      rw [← walkSteps_add (setParent p node newParent) u node i (k - i) hHit]
      exact hCycleSplit
    have hNodeCycle : walkSteps (setParent p node newParent) node k = some node := by
      have hAdd := walkSteps_add (setParent p node newParent) node u (k - i) i hNodeToU
      rw [Nat.sub_add_cancel (Nat.le_of_lt hi)] at hAdd
      rw [hAdd]
      exact hHit
    cases k with
    | zero => omega
    | succ k' =>
        have hStep1 : walkSteps (setParent p node newParent) node 1 = some newParent := by
          simp [walkSteps, setParent]
        have hNewToNode : walkSteps (setParent p node newParent) newParent k' = some node := by
          have h1 := walkSteps_add (setParent p node newParent) node newParent 1 k' hStep1
          have hEq : 1 + k' = k' + 1 := Nat.add_comm 1 k'
          rw [hEq] at h1
          rw [← h1]
          exact hNodeCycle
        exact hNotAnc (reach_node_in_old_of_new p node newParent k' hNewToNode)
  · rw [walkSteps_eq_of_avoid p node newParent u k hAvoid] at hCycle
    exact hAcyc u k hk hCycle

private theorem walk_len_lt_of_acyclic_fin {N : ℕ} (p : Fin N → Option (Fin N))
    (hAcyc : Acyclic p) (u v : Fin N) (k : ℕ) (hWalk : walkSteps p u k = some v) :
    k < N := by
  let f : Fin (k + 1) → Fin N := fun i => (walkSteps p u i.val).getD u
  have hAt : ∀ i : Fin (k + 1), walkSteps p u i.val = some (f i) := by
    intro i
    have hLe : i.val ≤ k := Nat.lt_succ_iff.mp i.isLt
    have hEq : i.val + (k - i.val) = k := Nat.add_sub_cancel' hLe
    have hWalk' : walkSteps p u (i.val + (k - i.val)) = some v := by rw [hEq]; exact hWalk
    rcases walkSteps_prefix_some p i.val (k - i.val) u v hWalk' with ⟨w, hw, _⟩
    dsimp only [f]
    rw [hw]
    rfl
  have hInj : Function.Injective f := by
    intro i j hEq
    by_contra hNe
    have hValNe : i.val ≠ j.val := fun hv => hNe (Fin.ext hv)
    cases Nat.lt_or_gt_of_ne hValNe with
    | inl hLt =>
        have hDiffPos : 0 < j.val - i.val := by omega
        have hSum : i.val + (j.val - i.val) = j.val := Nat.add_sub_cancel' (Nat.le_of_lt hLt)
        have hStep := walkSteps_add p u (f i) i.val (j.val - i.val) (hAt i)
        rw [hSum, hAt j, ← hEq] at hStep
        exact hAcyc (f i) (j.val - i.val) hDiffPos hStep.symm
    | inr hGt =>
        have hDiffPos : 0 < i.val - j.val := by omega
        have hSum : j.val + (i.val - j.val) = i.val := Nat.add_sub_cancel' (Nat.le_of_lt hGt)
        have hStep := walkSteps_add p u (f j) j.val (i.val - j.val) (hAt j)
        rw [hSum, hAt i, hEq] at hStep
        exact hAcyc (f j) (i.val - j.val) hDiffPos hStep.symm
  have hCard := Fintype.card_le_of_injective f hInj
  simp only [Fintype.card_fin] at hCard
  omega

private theorem isAncFin_eq_true_iff {N : ℕ} (p : Fin N → Option (Fin N))
    (hAcyc : Acyclic p) (anc desc : Fin N) :
    isAncFin p anc desc = true ↔ IsAncestor p anc desc := by
  unfold isAncFin IsAncestor
  rw [List.any_eq_true]
  constructor
  · rintro ⟨k, _, hEq⟩
    exact ⟨k, eq_of_beq hEq⟩
  · rintro ⟨k, hWalk⟩
    have hkLt : k < N := walk_len_lt_of_acyclic_fin p hAcyc desc anc k hWalk
    refine ⟨k, List.mem_range.mpr hkLt, ?_⟩
    rw [hWalk]
    exact beq_self_eq_true _

private theorem safeMoveFin_preserves_acyclic {N : ℕ} (p : Fin N → Option (Fin N))
    (mv : Fin N × Fin N) (hAcyc : Acyclic p) :
    Acyclic (safeMoveFin p mv) := by
  unfold safeMoveFin
  cases hAnc : isAncFin p mv.1 mv.2 with
  | true => exact hAcyc
  | false =>
      have hNotAnc : ¬ IsAncestor p mv.1 mv.2 := by
        intro h
        have ht := (isAncFin_eq_true_iff p hAcyc mv.1 mv.2).mpr h
        rw [ht] at hAnc
        cases hAnc
      exact acyclic_setParent p mv.1 mv.2 hAcyc hNotAnc

private theorem replayMovesFin_preserves_acyclic {N : ℕ} :
    ∀ (moves : List (Fin N × Fin N)) (init : Fin N → Option (Fin N)),
      Acyclic init → Acyclic (replayMovesFin init moves)
  | [], init, hAcyc => hAcyc
  | mv :: rest, init, hAcyc => by
      unfold replayMovesFin
      simp only [List.foldl_cons]
      exact replayMovesFin_preserves_acyclic rest (safeMoveFin init mv)
        (safeMoveFin_preserves_acyclic init mv hAcyc)

private theorem swapInitForest_acyclic : Acyclic swapInitForest := by
  intro u k hk
  cases k with
  | zero => omega
  | succ k' =>
      fin_cases u
      · cases k' with
        | zero => decide
        | succ m =>
            have hNone : ∀ t : ℕ, walkSteps swapInitForest ⟨0, by decide⟩ (t + 1) = none := by
              intro t
              induction t with
              | zero => rfl
              | succ r ih => change (walkSteps swapInitForest ⟨0, by decide⟩ (r + 1)).bind swapInitForest = none; rw [ih]; rfl
            rw [hNone (m + 1)]
            decide
      · cases k' with
        | zero => decide
        | succ m =>
            have hNone : ∀ t : ℕ, walkSteps swapInitForest ⟨1, by decide⟩ (t + 2) = none := by
              intro t
              induction t with
              | zero => rfl
              | succ r ih => change (walkSteps swapInitForest ⟨1, by decide⟩ (r + 2)).bind swapInitForest = none; rw [ih]; rfl
            rw [hNone m]
            decide
      · cases k' with
        | zero => decide
        | succ m =>
            have hNone : ∀ t : ℕ, walkSteps swapInitForest ⟨2, by decide⟩ (t + 2) = none := by
              intro t
              induction t with
              | zero => rfl
              | succ r ih => change (walkSteps swapInitForest ⟨2, by decide⟩ (r + 2)).bind swapInitForest = none; rw [ih]; rfl
            rw [hNone m]
            decide

/-- **Headline Theorem 2 (`thm_ccrdt_cycle_free_concurrent_move_invariant`):**
    Formal cycle-freedom guarantee for `CoxeterCRDT` concurrent moving trees:
    1. Over ANY node domain `[DecidableEq V]`, updating `node ↦ newParent` preserves `Acyclic`
       whenever `¬ IsAncestor p node newParent`.
    2. Over ANY finite node bound `Fin N`, the computable cycle-safe replay `replayMovesFin init moves`
       preserves `Acyclic` across ALL arbitrary lists of timestamp-ordered concurrent moves (including
       starting from the empty forest `fun _ => none`).
    3. Explicit concurrent swap witness (`A -> B` at `ts1` vs `B -> A` at `ts2`, `ts1 < ts2` on
       `swapInitForest`): `replayMovesFin swapInitForest [(1, 2), (2, 1)]` stays strictly `Acyclic`
       with `1 -> 2` and `2 -> 0` (safely skipping the conflicting `2 -> 1` cycle move), whereas naive
       unguarded replay creates an exact `2`-cycle `walkSteps pBad 1 2 = some 1` (`¬ Acyclic`). -/
theorem thm_ccrdt_cycle_free_concurrent_move_invariant :
    (∀ (V : Type) [DecidableEq V] (p : V → Option V) (node newParent : V),
      Acyclic p → ¬ IsAncestor p node newParent → Acyclic (setParent p node newParent)) ∧
    (∀ (N : ℕ) (init : Fin N → Option (Fin N)) (moves : List (Fin N × Fin N)),
      Acyclic init → Acyclic (replayMovesFin init moves)) ∧
    (∀ (N : ℕ) (moves : List (Fin N × Fin N)),
      Acyclic (replayMovesFin (fun _ : Fin N => (none : Option (Fin N))) moves)) ∧
    (Acyclic (replayMovesFin swapInitForest [(⟨1, by decide⟩, ⟨2, by decide⟩), (⟨2, by decide⟩, ⟨1, by decide⟩)]) ∧
     replayMovesFin swapInitForest [(⟨1, by decide⟩, ⟨2, by decide⟩), (⟨2, by decide⟩, ⟨1, by decide⟩)] ⟨1, by decide⟩ =
       some ⟨2, by decide⟩ ∧
     replayMovesFin swapInitForest [(⟨1, by decide⟩, ⟨2, by decide⟩), (⟨2, by decide⟩, ⟨1, by decide⟩)] ⟨2, by decide⟩ =
       some ⟨0, by decide⟩ ∧
     walkSteps (setParent (setParent swapInitForest ⟨1, by decide⟩ ⟨2, by decide⟩) ⟨2, by decide⟩ ⟨1, by decide⟩)
       ⟨1, by decide⟩ 2 = some ⟨1, by decide⟩ ∧
     ¬ Acyclic (setParent (setParent swapInitForest ⟨1, by decide⟩ ⟨2, by decide⟩) ⟨2, by decide⟩ ⟨1, by decide⟩)) := by
  have hEmptyAcyc : ∀ N : ℕ, Acyclic (fun _ : Fin N => (none : Option (Fin N))) := by
    intro N u k hk
    cases k with
    | zero => omega
    | succ k' =>
        have hNone : ∀ t : ℕ, walkSteps (fun _ : Fin N => (none : Option (Fin N))) u (t + 1) = none := by
          intro t
          induction t with
          | zero => rfl
          | succ r ih =>
              change (walkSteps (fun _ : Fin N => (none : Option (Fin N))) u (r + 1)).bind
                (fun _ => none) = none
              rw [ih]; rfl
        rw [hNone k']
        intro h; cases h
  refine ⟨fun V _ p node newParent hA hNA => acyclic_setParent p node newParent hA hNA,
          fun N init moves hA => replayMovesFin_preserves_acyclic moves init hA,
          fun N moves => replayMovesFin_preserves_acyclic moves _ (hEmptyAcyc N),
          ?_⟩
  refine ⟨replayMovesFin_preserves_acyclic _ swapInitForest swapInitForest_acyclic,
          by decide, by decide, by decide, ?_⟩
  intro hBad
  exact hBad ⟨1, by decide⟩ 2 (by decide) (by decide)


/-! ## Section 3: Incomparable Subtree Graft Zero-Move Commutativity -/

/-- In-place structure-code update on a resident slot table `slot ↦ code` restricted to slot set `S`
    (physical slot indices never move: `0` physical slot shifts). -/
def updateSlotCodes (table : ℕ → ℕ) (S : Finset ℕ) (newCode : ℕ → ℕ) : ℕ → ℕ :=
  fun slot => if slot ∈ S then newCode slot else table slot

/-- **Headline Theorem 3 (`thm_ccrdt_incomparable_graft_zero_move_commute`):**
    Direct bridge to `Vibe.HyperbolicTreeOfKnowledge.thm_htok_zero_move_grafting_commutativity`
    extended to resident physical slot tables:
    1. For EVERY radix `B ≥ 2`, width `L`, base active code table `base`, incomparable valid target
       prefixes `p1, p2`, and valid relative subtree path sets `I1, I2` fitting within depth `L`:
       subtree ranges are disjoint, grafted code images are disjoint and preserve exact cardinality,
       and both `graftUnion` and `replaceSubtree` commute identically.
    2. For ANY resident physical slot-code table `table : ℕ → ℕ` and ANY two disjoint resident slot
       sets `S1, S2 : Finset ℕ`, concurrent in-place structure-code updates commute identically with
       zero physical slot moves, leaving every non-grafted resident slot untouched. -/
theorem thm_ccrdt_incomparable_graft_zero_move_commute :
    (∀ (B L : ℕ), 2 ≤ B →
      ∀ (base : Finset ℕ) (p1 p2 : List ℕ) (I1 I2 : Finset (List ℕ)),
        Vibe.HyperbolicTreeOfKnowledge.ValidPath B L p1 →
        Vibe.HyperbolicTreeOfKnowledge.ValidPath B L p2 →
        Vibe.HyperbolicTreeOfKnowledge.Incomparable p1 p2 →
        (∀ q ∈ I1, Vibe.HyperbolicTreeOfKnowledge.ValidPath B (L - p1.length) q) →
        (∀ q ∈ I2, Vibe.HyperbolicTreeOfKnowledge.ValidPath B (L - p2.length) q) →
        Disjoint
          (Vibe.HyperbolicTreeOfKnowledge.graftImages B L p1 I1)
          (Vibe.HyperbolicTreeOfKnowledge.graftImages B L p2 I2) ∧
        (Vibe.HyperbolicTreeOfKnowledge.graftUnion B L
          (Vibe.HyperbolicTreeOfKnowledge.graftUnion B L base p1 I1) p2 I2 =
         Vibe.HyperbolicTreeOfKnowledge.graftUnion B L
          (Vibe.HyperbolicTreeOfKnowledge.graftUnion B L base p2 I2) p1 I1) ∧
        (Vibe.HyperbolicTreeOfKnowledge.replaceSubtree B L
          (Vibe.HyperbolicTreeOfKnowledge.replaceSubtree B L base p1 I1) p2 I2 =
         Vibe.HyperbolicTreeOfKnowledge.replaceSubtree B L
          (Vibe.HyperbolicTreeOfKnowledge.replaceSubtree B L base p2 I2) p1 I1) ∧
        (Vibe.HyperbolicTreeOfKnowledge.graftImages B L p1 I1).card = I1.card ∧
        (Vibe.HyperbolicTreeOfKnowledge.graftImages B L p2 I2).card = I2.card) ∧
    (∀ (table f1 f2 : ℕ → ℕ) (S1 S2 : Finset ℕ),
      Disjoint S1 S2 →
      updateSlotCodes (updateSlotCodes table S1 f1) S2 f2 =
        updateSlotCodes (updateSlotCodes table S2 f2) S1 f1 ∧
      ∀ s : ℕ, s ∉ S1 → s ∉ S2 →
        updateSlotCodes (updateSlotCodes table S1 f1) S2 f2 s = table s) := by
  refine ⟨?_, ?_⟩
  · intro B L hB base p1 p2 I1 I2 hp1 hp2 hInc hI1 hI2
    have h12 := Vibe.HyperbolicTreeOfKnowledge.thm_htok_zero_move_grafting_commutativity
      B L hB base p1 p2 I1 I2 hp1 hp2 hInc hI1 hI2
    have hIncSymm : Vibe.HyperbolicTreeOfKnowledge.Incomparable p2 p1 := ⟨hInc.2, hInc.1⟩
    have h21 := Vibe.HyperbolicTreeOfKnowledge.thm_htok_zero_move_grafting_commutativity
      B L hB base p2 p1 I2 I1 hp2 hp1 hIncSymm hI2 hI1
    exact ⟨h12.2.1.2, h12.2.2.1, h12.2.2.2.1, h12.2.2.2.2, h21.2.2.2.2⟩
  · intro table f1 f2 S1 S2 hDisj
    refine ⟨?_, ?_⟩
    · funext s
      unfold updateSlotCodes
      by_cases h1 : s ∈ S1
      · have h2 : s ∉ S2 := Finset.disjoint_left.mp hDisj h1
        simp [h1, h2]
      · by_cases h2 : s ∈ S2
        · simp [h1, h2]
        · simp [h1, h2]
    · intro s h1 h2
      unfold updateSlotCodes
      simp [h1, h2]


/-! ## Section 4: `{3,4,3,4}` Commuting-Square Local Detour Endpoint Preservation -/

/-- All unordered commuting facet pairs `(a, b)` (`a < b`, `adj24 a b = true`) in `Γ_24`. -/
def allCommutingPairs24 : Finset (Fin 24 × Fin 24) :=
  (Finset.univ ×ˢ Finset.univ).filter (fun p => p.1.val < p.2.val ∧ Vibe.adj24 p.1 p.2 = true)

/-- Common commuting detour partners `c` satisfying `adj24 a c = true ∧ adj24 b c = true`. -/
def commonCommutingDetours (a b : Fin 24) : Finset (Fin 24) :=
  Finset.univ.filter (fun c => Vibe.adj24 a c = true ∧ Vibe.adj24 b c = true)

private theorem mat5Mul_assoc_exact (A B C : Vibe.Mat5) :
    Vibe.mat5Mul (Vibe.mat5Mul A B) C = Vibe.mat5Mul A (Vibe.mat5Mul B C) := by
  apply Matrix.of.injective
  simp only [Vibe.toMat5_mul, Matrix.mul_assoc]

private theorem mat5Mul_id_right (A : Vibe.Mat5) :
    Vibe.mat5Mul A Vibe.mat5Id = A := by
  apply Matrix.of.injective
  simp only [Vibe.toMat5_mul, Vibe.toMat5_id, Matrix.mul_one]

private theorem faceReflection_sq_id (a : Fin 24) :
    Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection a) = Vibe.mat5Id :=
  Vibe.thm_reflection_involution (Vibe.facetNormal a) (Vibe.thm_24_facets_geometry.2.2.1 a)

/-- **Headline Theorem 4 (`thm_cdht_commuting_square_detour_preserves_endpoint`):**
    Algebraic `{3,4,3,4}` commuting-square detour theorem over exact `5 × 5` `O^+(4,1; ℤ[√2])`
    matrices (`Vibe.CoxeterTransport`, `Vibe.CuspGrowth`, `Vibe.HyperbolicTreeOfKnowledge`):
    1. Exact commuting-square census: `Γ_24` has exactly `96` unordered commuting facet pairs (`8`
       commuting neighbors per facet) and `60` cross-bank downward commuting pairs (`0` intra-bank).
    2. Exact `2`-hop commuting-square substitution (`+0` extra hops): for ANY current peer frame
       `g : Mat5`, ANY continuation `h : Mat5`, and ANY commuting pair `(a, b)` with `adj24 a b = true`
       (in particular every one of the `60` cross-bank downward pairs),
       `g · F_a · F_b = g · F_b · F_a` and `g · F_a · F_b · h = g · F_b · F_a · h`, with genuinely
       distinct intermediate peers (`a ≠ b` and `faceReflection a ≠ faceReflection b`).
    3. Exact `4`-hop commuting-square detour around a dead intermediate peer `g · F_a`: for EVERY
       `c` commuting with `a` (`adj24 a c = true`), `F_c · F_a · F_c = F_a`, and whenever `c` commutes
       with both `a` and `b`, `g · F_c · F_a · F_b · F_c = g · F_a · F_b`.
    4. Exact detour multiplicity: every orthogonal non-commuting facet pair (`r_a · r_b = 0`) admits
       exactly `4` common commuting detour facets `c` (`adj24 a c = true ∧ adj24 b c = true`). -/
theorem thm_cdht_commuting_square_detour_preserves_endpoint :
    (allCommutingPairs24.card = 96 ∧
     Vibe.HyperbolicTreeOfKnowledge.downwardCrossBankCommutingPairs.card = 60 ∧
     Vibe.HyperbolicTreeOfKnowledge.downwardIntraBankCommutingPairs.card = 0 ∧
     ∀ a : Fin 24, (Finset.univ.filter (fun b : Fin 24 => Vibe.adj24 a b = true)).card = 8) ∧
    (∀ (g h : Vibe.Mat5) (a b : Fin 24), Vibe.adj24 a b = true →
      Vibe.mat5Mul (Vibe.mat5Mul g (Vibe.faceReflection a)) (Vibe.faceReflection b) =
        Vibe.mat5Mul (Vibe.mat5Mul g (Vibe.faceReflection b)) (Vibe.faceReflection a) ∧
      Vibe.mat5Mul (Vibe.mat5Mul (Vibe.mat5Mul g (Vibe.faceReflection a)) (Vibe.faceReflection b)) h =
        Vibe.mat5Mul (Vibe.mat5Mul (Vibe.mat5Mul g (Vibe.faceReflection b)) (Vibe.faceReflection a)) h ∧
      a ≠ b ∧
      Vibe.faceReflection a ≠ Vibe.faceReflection b) ∧
    (∀ (g : Vibe.Mat5) (a b c : Fin 24),
      Vibe.adj24 a c = true → Vibe.adj24 b c = true →
      Vibe.mat5Mul (Vibe.mat5Mul (Vibe.faceReflection c) (Vibe.faceReflection a)) (Vibe.faceReflection c) =
        Vibe.faceReflection a ∧
      Vibe.mat5Mul
        (Vibe.mat5Mul
          (Vibe.mat5Mul
            (Vibe.mat5Mul g (Vibe.faceReflection c))
            (Vibe.faceReflection a))
          (Vibe.faceReflection b))
        (Vibe.faceReflection c) =
        Vibe.mat5Mul (Vibe.mat5Mul g (Vibe.faceReflection a)) (Vibe.faceReflection b)) ∧
    (∀ a b : Fin 24, Vibe.dot4 (Vibe.d4RootOf a) (Vibe.d4RootOf b) = 0 →
      (commonCommutingDetours a b).card = 4) := by
  have hCount96 : allCommutingPairs24.card = 96 := by
    have hFib :
        (∑ a ∈ (Finset.univ : Finset (Fin 24)),
          (allCommutingPairs24.filter (fun p => p.1 = a)).card) = allCommutingPairs24.card :=
      (Finset.card_eq_sum_card_fiberwise (fun _ _ => Finset.mem_univ _)).symm
    have hRow : ∀ a : Fin 24,
        (allCommutingPairs24.filter (fun p => p.1 = a)).card =
          (Finset.univ.filter (fun b : Fin 24 => a.val < b.val ∧ Vibe.adj24 a b = true)).card := by
      intro a
      refine Finset.card_bij (fun p _ => p.2) ?_ ?_ ?_
      · intro p hp
        simp only [allCommutingPairs24, Finset.mem_filter, Finset.mem_product, Finset.mem_univ,
          true_and] at hp ⊢
        rcases hp with ⟨⟨hlt, hadj⟩, hfst⟩
        rw [← hfst]
        exact ⟨hlt, hadj⟩
      · intro p1 hp1 p2 hp2 hEq
        simp only [Finset.mem_filter] at hp1 hp2
        exact Prod.ext (hp1.2.trans hp2.2.symm) hEq
      · intro b hb
        simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hb
        refine ⟨(a, b), ?_, rfl⟩
        simp only [allCommutingPairs24, Finset.mem_filter, Finset.mem_product, Finset.mem_univ,
          true_and, and_true]
        exact hb
    rw [← hFib]
    simp only [hRow]
    decide
  have hDeg8 : ∀ a : Fin 24, (Finset.univ.filter (fun b : Fin 24 => Vibe.adj24 a b = true)).card = 8 := by
    decide
  have hCross60 := Vibe.HyperbolicTreeOfKnowledge.thm_htok_three_bank_24cell_partition_and_18_cones.2.2.2.2.2.2.1.2.1
  have hIntra0 := Vibe.HyperbolicTreeOfKnowledge.thm_htok_three_bank_24cell_partition_and_18_cones.2.2.2.2.2.2.1.2.2.1
  have hNeOfAdj : ∀ a b : Fin 24, Vibe.adj24 a b = true → a ≠ b := by decide
  have hDetours4 : ∀ a b : Fin 24, Vibe.dot4 (Vibe.d4RootOf a) (Vibe.d4RootOf b) = 0 →
      (commonCommutingDetours a b).card = 4 := by decide
  refine ⟨⟨hCount96, hCross60, hIntra0, hDeg8⟩, ?_, ?_, hDetours4⟩
  · intro g h a b hab
    have hComm : Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection b) =
        Vibe.mat5Mul (Vibe.faceReflection b) (Vibe.faceReflection a) :=
      Vibe.thm_orthogonal_reflections_commute.2 a b hab
    have hEq2 :
        Vibe.mat5Mul (Vibe.mat5Mul g (Vibe.faceReflection a)) (Vibe.faceReflection b) =
          Vibe.mat5Mul (Vibe.mat5Mul g (Vibe.faceReflection b)) (Vibe.faceReflection a) := by
      rw [mat5Mul_assoc_exact, hComm, ← mat5Mul_assoc_exact]
    have hNe : a ≠ b := hNeOfAdj a b hab
    have hMatNe : Vibe.faceReflection a ≠ Vibe.faceReflection b := by
      intro hMatEq
      have hVecEq :
          Vibe.mat5Vec (Vibe.faceReflection a) Vibe.baseCenter =
            Vibe.mat5Vec (Vibe.faceReflection b) Vibe.baseCenter := by
        rw [hMatEq]
      exact hNe (Vibe.thm_direct_o41_ball_shells_0_1_2.2.2.1 a b hVecEq)
    exact ⟨hEq2, by rw [hEq2], hNe, hMatNe⟩
  · intro g a b c hac hbc
    have hCA : Vibe.mat5Mul (Vibe.faceReflection c) (Vibe.faceReflection a) =
        Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection c) :=
      (Vibe.thm_orthogonal_reflections_commute.2 a c hac).symm
    have hCB : Vibe.mat5Mul (Vibe.faceReflection c) (Vibe.faceReflection b) =
        Vibe.mat5Mul (Vibe.faceReflection b) (Vibe.faceReflection c) :=
      (Vibe.thm_orthogonal_reflections_commute.2 b c hbc).symm
    have hConjA :
        Vibe.mat5Mul (Vibe.mat5Mul (Vibe.faceReflection c) (Vibe.faceReflection a)) (Vibe.faceReflection c) =
          Vibe.faceReflection a := by
      rw [hCA, mat5Mul_assoc_exact, faceReflection_sq_id c, mat5Mul_id_right]
    refine ⟨hConjA, ?_⟩
    calc
      Vibe.mat5Mul
          (Vibe.mat5Mul
            (Vibe.mat5Mul
              (Vibe.mat5Mul g (Vibe.faceReflection c))
              (Vibe.faceReflection a))
            (Vibe.faceReflection b))
          (Vibe.faceReflection c)
        = Vibe.mat5Mul
            (Vibe.mat5Mul
              (Vibe.mat5Mul g (Vibe.faceReflection a))
              (Vibe.mat5Mul (Vibe.faceReflection c) (Vibe.faceReflection b)))
            (Vibe.faceReflection c) := by
              rw [mat5Mul_assoc_exact g (Vibe.faceReflection c) (Vibe.faceReflection a), hCA,
                  ← mat5Mul_assoc_exact g (Vibe.faceReflection a) (Vibe.faceReflection c),
                  mat5Mul_assoc_exact (Vibe.mat5Mul g (Vibe.faceReflection a)) (Vibe.faceReflection c) (Vibe.faceReflection b)]
      _ = Vibe.mat5Mul
            (Vibe.mat5Mul (Vibe.mat5Mul g (Vibe.faceReflection a)) (Vibe.faceReflection b))
            (Vibe.mat5Mul (Vibe.faceReflection c) (Vibe.faceReflection c)) := by
              rw [hCB, ← mat5Mul_assoc_exact (Vibe.mat5Mul g (Vibe.faceReflection a)) (Vibe.faceReflection b) (Vibe.faceReflection c),
                  mat5Mul_assoc_exact]
      _ = Vibe.mat5Mul (Vibe.mat5Mul g (Vibe.faceReflection a)) (Vibe.faceReflection b) := by
              rw [faceReflection_sq_id c, mat5Mul_id_right]


/-! ## Section 5: Zero-Table Geodesic Termination and `O(log N)` Hyperbolic Diameter Dominance -/

/-- **Headline Theorem 5 (`thm_cdht_zero_table_routing_terminates_and_log_diameter`):**
    Direct bridge to `Vibe.D4LatticeQuantizationAndHyperbolicRouting`:
    1. Exact loop-free termination and stretch-1 arrival equivalence of any zero-table geodesic
       forwarding map `next : V → V → V` (computed purely from `(cur, dst)` with `0` routing-table
       bytes) satisfying `dist (next u v) v + 1 = dist u v`.
    2. Exact `{3,4,3,4}` overlay ball capacities `B_2 = 481` (`dlqrBallCum 2 = 481`, radius `2`,
       diameter `≤ 4`) and `B_3 = 8,857` (`dlqrBallCum 3 = 8857`, radius `3`, diameter `≤ 6`),
       alongside exact cusp capacities `(1, 19, 349, 6383)`.
    3. Unconditional exponential capacity `18^D ≤ dlqrCuspCum D` for all `D : ℕ` and strict
       domination over 3D Euclidean torus grids `(2 D + 1)^3 < 18^D ≤ dlqrCuspCum D` for all
       `D ≥ 2`, proving `O(log N)` hyperbolic overlay diameter versus `Θ(N^(1/3))` 3D torus scaling. -/
theorem thm_cdht_zero_table_routing_terminates_and_log_diameter :
    (∀ (V : Type*) (dist : V → V → ℕ) (next : V → V → V),
      (∀ u v : V, dist u v = 0 ↔ u = v) →
      (∀ v : V, next v v = v) →
      (∀ u v : V, u ≠ v → dist (next u v) v + 1 = dist u v) →
      (∀ (k : ℕ) (u v : V),
        Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrGreedyRoute next u v k = v ↔
          dist u v ≤ k) ∧
      (∀ (i j : ℕ) (u v : V), i < j →
        Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrGreedyRoute next u v i ≠ v →
        Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrGreedyRoute next u v i ≠
          Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrGreedyRoute next u v j)) ∧
    (Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrBallCum 2 = 481 ∧
     Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrBallCum 3 = 8857 ∧
     Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrCuspCum 3 = 6383) ∧
    (∀ D : ℕ, 18 ^ D ≤ Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrCuspCum D) ∧
    (∀ D : ℕ, 2 ≤ D →
      (2 * D + 1) ^ 3 < 18 ^ D ∧
      (2 * D + 1) ^ 3 < Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrCuspCum D) := by
  have hSep := Vibe.D4LatticeQuantizationAndHyperbolicRouting.thm_dlqr_hyperbolic_vs_euclidean_diameter_separation
  refine ⟨?_, ⟨hSep.2.1.2.2.1, hSep.2.1.2.2.2, hSep.1.2.2.2⟩, hSep.2.2.1, hSep.2.2.2.2.1⟩
  intro V dist next hZero hFixed hUnit
  have hDesc : ∀ u v : V, u ≠ v → dist (next u v) v < dist u v := by
    intro u v hne
    have h := hUnit u v hne
    omega
  have hRoute :=
    Vibe.D4LatticeQuantizationAndHyperbolicRouting.thm_dlqr_greedy_descent_termination_and_loop_freedom
      V dist next hZero hFixed hDesc
  exact ⟨hRoute.2.2.2.2 hUnit, hRoute.2.2.2.1⟩

end CoxeterTreeCRDTAndOverlayDHT
end Vibe
