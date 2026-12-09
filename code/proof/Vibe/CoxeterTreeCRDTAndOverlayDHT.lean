module

public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.CoxeterTransport
public import Vibe.CuspGrowth
public import Vibe.HyperbolicTreeOfKnowledge
public import Vibe.D4LatticeQuantizationAndHyperbolicRouting
public import Vibe.RACGCartierFoataBijectionAndCensus

import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Hyperbolic Tree CRDT and Zero-Table `{3,4,3,4}` Overlay DHT

Scope: Constructive proofs of five foundational invariants unifying `CoxeterCRDT` (conflict-free
replicated moving trees on fixed-width Potter-Coxeter structure codes) and `CoxeterDHT`
(zero-table `{3,4,3,4}` Cartier-Foata geodesic overlay routing with 60-commuting-square local
detours): (1) exact bounded join-semilattice commutativity, associativity, idempotence, duplicate
absorption, and delivery-order invariance for operation-set logs together with exact total linear
order and join-semilattice laws for the canonical `(lamport, replicaId, seq)` timestamp clock used
to sort and replay logs deterministically, (2) universal acyclicity preservation for cycle-guarded
parent updates over arbitrary domains plus constructive `Fin N` replay across all four CRDT
operations (`insert`, `move`, `delete` with descendant cascade tombstoning, and `graft` rejecting
tombstoned resurrection), proving both universal acyclicity preservation and permanent tombstone
monotonicity alongside explicit concurrent swap, move-under-deleted, and resurrection witnesses,
(3) direct bridge to `Vibe.HyperbolicTreeOfKnowledge` certifying zero-move commutativity and
untouched resident slot indices for concurrent incomparable subtree grafts, (4) direct `5 x 5`
matrix proof over `O^+(4,1; Z[sqrt(2)])` (`Vibe.CoxeterTransport`, `Vibe.CuspGrowth`,
`Vibe.HyperbolicTreeOfKnowledge`) that substituting `F_a F_b -> F_b F_a` on any of the `96`
commuting facet pairs (`60` cross-bank downward commuting squares) bypasses a failed intermediate
peer with distinct intermediate dock and exact endpoint equality, plus exact 4-hop commuting-square
detour closure `g F_c F_a F_b F_c = g F_a F_b` and existence of `4` common commuting detours for
every orthogonal non-commuting facet pair, and (5) unconditional unit Coxeter word-length
contraction, stretch-1 arrival, and strict loop-freedom for concrete `W(Gamma_24)` Cartier-Foata
`leftDescents` routing bridged to `Vibe.RACGCartierFoataBijectionAndCensus` and
`Vibe.D4LatticeQuantizationAndHyperbolicRouting`, alongside exact `B_2` (`481`) and `B_3` (`8,857`)
ball capacities, exponential `18^D` growth, and strict `O(log N)` diameter dominance over 3D tori.
Does not prove: Physical WAN IP-layer latency or BGP stretch, Byzantine fault tolerance against
forged timestamps or equivocating peers, physical 3D datacenter cable-length bounds, or high-churn
delivery guarantees without overlay repair once live subgraphs disconnect.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.CoxeterTransport`,
`Vibe.CuspGrowth`, `Vibe.HyperbolicTreeOfKnowledge`,
`Vibe.D4LatticeQuantizationAndHyperbolicRouting`, and `Vibe.RACGCartierFoataBijectionAndCensus`
across five unconditional public headline theorems:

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

/-! ## Section 1: Operation-Set and Canonical Timestamp Join-Semilattice SEC -/

/-- Replica operation-set join (`A ∪ B`) for grow-only `CoxeterCRDT` logs. -/
def crdtJoin {α : Type} [DecidableEq α] (A B : Finset α) : Finset α :=
  A ∪ B

/-- Sequential delivery of an operation batch into a replica log. -/
def applyBatch {α : Type} [DecidableEq α] (init : Finset α) (ops : List α) : Finset α :=
  ops.foldl (fun acc op => crdtJoin acc {op}) init

/-- Lexicographic total order on canonical `CoxeterCRDT` operation timestamps
    `(lamport, replicaId, seq)` used to sort the joined operation set before replay. -/
def crdtTsLe (x y : ℕ × ℕ × ℕ) : Bool :=
  decide (x.1 < y.1 ∨ (x.1 = y.1 ∧ (x.2.1 < y.2.1 ∨ (x.2.1 = y.2.1 ∧ x.2.2 ≤ y.2.2))))

/-- Canonical maximum timestamp join over `(lamport, replicaId, seq)`. -/
def crdtTsMax (x y : ℕ × ℕ × ℕ) : ℕ × ℕ × ℕ :=
  if crdtTsLe x y then y else x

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

private theorem crdtTsLe_refl (x : ℕ × ℕ × ℕ) : crdtTsLe x x = true := by
  rcases x with ⟨a1, a2, a3⟩
  unfold crdtTsLe
  simp

private theorem crdtTsLe_antisymm (x y : ℕ × ℕ × ℕ)
    (hxy : crdtTsLe x y = true) (hyx : crdtTsLe y x = true) : x = y := by
  rcases x with ⟨a1, a2, a3⟩
  rcases y with ⟨b1, b2, b3⟩
  unfold crdtTsLe at hxy hyx
  have h1 := of_decide_eq_true hxy
  have h2 := of_decide_eq_true hyx
  dsimp only at h1 h2
  have eq1 : a1 = b1 := by omega
  have eq2 : a2 = b2 := by omega
  have eq3 : a3 = b3 := by omega
  rw [eq1, eq2, eq3]

private theorem crdtTsLe_total (x y : ℕ × ℕ × ℕ) : crdtTsLe x y = true ∨ crdtTsLe y x = true := by
  rcases x with ⟨a1, a2, a3⟩
  rcases y with ⟨b1, b2, b3⟩
  unfold crdtTsLe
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

private theorem crdtTsLe_trans (x y z : ℕ × ℕ × ℕ)
    (hxy : crdtTsLe x y = true) (hyz : crdtTsLe y z = true) : crdtTsLe x z = true := by
  rcases x with ⟨a1, a2, a3⟩
  rcases y with ⟨b1, b2, b3⟩
  rcases z with ⟨c1, c2, c3⟩
  unfold crdtTsLe at hxy hyz ⊢
  have h1 := of_decide_eq_true hxy
  have h2 := of_decide_eq_true hyz
  dsimp only at h1 h2 ⊢
  exact decide_eq_true (by omega)

private theorem crdtTsMax_comm (x y : ℕ × ℕ × ℕ) : crdtTsMax x y = crdtTsMax y x := by
  unfold crdtTsMax
  cases hxy : crdtTsLe x y with
  | true =>
    cases hyx : crdtTsLe y x with
    | true => exact (crdtTsLe_antisymm x y hxy hyx).symm
    | false => rfl
  | false =>
    cases hyx : crdtTsLe y x with
    | true => rfl
    | false =>
      rcases crdtTsLe_total x y with h | h
      · rw [h] at hxy; cases hxy
      · rw [h] at hyx; cases hyx

private theorem crdtTsMax_idem (x : ℕ × ℕ × ℕ) : crdtTsMax x x = x := by
  unfold crdtTsMax
  rw [crdtTsLe_refl x]
  rfl

private theorem crdtTsMax_assoc (x y z : ℕ × ℕ × ℕ) :
    crdtTsMax (crdtTsMax x y) z = crdtTsMax x (crdtTsMax y z) := by
  unfold crdtTsMax
  cases hxy : crdtTsLe x y with
  | true =>
    cases hyz : crdtTsLe y z with
    | true =>
      have hxz := crdtTsLe_trans x y z hxy hyz
      simp [hyz, hxz]
    | false =>
      simp [hxy, hyz]
  | false =>
    have hyx : crdtTsLe y x = true := by
      rcases crdtTsLe_total x y with h | h
      · rw [h] at hxy; cases hxy
      · exact h
    cases hyz : crdtTsLe y z with
    | true =>
      simp
    | false =>
      have hzy : crdtTsLe z y = true := by
        rcases crdtTsLe_total y z with h | h
        · rw [h] at hyz; cases hyz
        · exact h
      have hzx := crdtTsLe_trans z y x hzy hyx
      cases hxz : crdtTsLe x z with
      | true =>
        have eqxz := crdtTsLe_antisymm x z hxz hzx
        subst eqxz
        simp [hxy, crdtTsLe_refl]
      | false =>
        simp [hxy, hxz]

/-- **Headline Theorem 1 (`thm_ccrdt_join_semilattice_comm_assoc_idem`):**
    Exact Strong Eventual Consistency algebra for `CoxeterCRDT`:
    1. Operation-set join `crdtJoin` is commutative, associative, idempotent, admits empty-log
       identity, is monotone (`A ⊆ crdtJoin A B`), absorbs duplicate deliveries, and is invariant
       under arbitrary batch reordering (`applyBatch init (ops1 ++ ops2) = applyBatch init (ops2 ++ ops1)`)
       and duplicate batch redelivery (`applyBatch (applyBatch init ops) ops = applyBatch init ops`).
    2. Canonical timestamp order `crdtTsLe` on `(lamport, replicaId, seq)` (used to sort the joined
       op-log deterministically in both TypeScript and Rust) is a total linear order (reflexive,
       antisymmetric, transitive, total), and its maximum clock join `crdtTsMax` is strictly
       commutative, associative, and idempotent. -/
theorem thm_ccrdt_join_semilattice_comm_assoc_idem :
    (∀ (α : Type) [DecidableEq α] (A B C : Finset α),
      crdtJoin A B = crdtJoin B A ∧
      crdtJoin (crdtJoin A B) C = crdtJoin A (crdtJoin B C) ∧
      crdtJoin A A = A ∧
      crdtJoin ∅ A = A ∧
      A ⊆ crdtJoin A B ∧
      crdtJoin (crdtJoin A B) B = crdtJoin A B) ∧
    (∀ (α : Type) [DecidableEq α] (init : Finset α) (ops1 ops2 : List α),
      applyBatch init (ops1 ++ ops2) = applyBatch init (ops2 ++ ops1) ∧
      applyBatch (applyBatch init ops1) ops1 = applyBatch init ops1) ∧
    (∀ x y z : ℕ × ℕ × ℕ,
      crdtTsLe x x = true ∧
      (crdtTsLe x y = true → crdtTsLe y x = true → x = y) ∧
      (crdtTsLe x y = true → crdtTsLe y z = true → crdtTsLe x z = true) ∧
      (crdtTsLe x y = true ∨ crdtTsLe y x = true) ∧
      crdtTsMax x y = crdtTsMax y x ∧
      crdtTsMax (crdtTsMax x y) z = crdtTsMax x (crdtTsMax y z) ∧
      crdtTsMax x x = x) := by
  refine ⟨?_, ?_, ?_⟩
  · intro α _ A B C
    refine ⟨Finset.union_comm A B, Finset.union_assoc A B C, Finset.union_idempotent A,
            Finset.empty_union A, Finset.subset_union_left, ?_⟩
    unfold crdtJoin
    rw [Finset.union_assoc, Finset.union_idempotent]
  · intro α _ init ops1 ops2
    refine ⟨?_, ?_⟩
    · rw [applyBatch_eq_union, applyBatch_eq_union]
      ext a
      simp only [Finset.mem_union, List.mem_toFinset, List.mem_append]
      tauto
    · rw [applyBatch_eq_union, applyBatch_eq_union]
      ext a
      simp only [Finset.mem_union, List.mem_toFinset]
      tauto
  · intro x y z
    exact ⟨crdtTsLe_refl x, crdtTsLe_antisymm x y, crdtTsLe_trans x y z, crdtTsLe_total x y,
           crdtTsMax_comm x y, crdtTsMax_assoc x y z, crdtTsMax_idem x⟩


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

/-- Full finite-domain `CoxeterCRDT` replay state tracking parent links, active visibility, and
    permanent deletion tombstones across `insert`, `move`, `delete`, and `graft`. -/
structure CrdtStateFin (N : ℕ) where
  parent : Fin N → Option (Fin N)
  active : Fin N → Bool
  tombstoned : Fin N → Bool

/-- Full 4-operation `CoxeterCRDT` op language over finite node domain `Fin N`. -/
inductive CrdtOpFin (N : ℕ)
  | insert (node parent : Fin N)
  | move (node newParent : Fin N)
  | delete (node : Fin N)
  | graft (node targetParent : Fin N)

/-- Reachability check: `u` reaches `root` along parent pointers and every node on the chain is
    active and non-tombstoned. -/
def isReachableActiveFin {N : ℕ} (root : Fin N) (st : CrdtStateFin N) (u : Fin N) : Bool :=
  isAncFin st.parent root u &&
  (List.range N).all (fun k =>
    match walkSteps st.parent u k with
    | none => true
    | some w => st.active w && !st.tombstoned w)

/-- Cascade deletion: marks `target` and every currently attached descendant inactive and
    permanently tombstoned without altering parent links. -/
def cascadeDeleteFin {N : ℕ} (st : CrdtStateFin N) (target : Fin N) : CrdtStateFin N :=
  { parent := st.parent
    active := fun u => if isAncFin st.parent target u then false else st.active u
    tombstoned := fun u => if isAncFin st.parent target u then true else st.tombstoned u }

/-- Single cycle-safe, reachability-checked, tombstone-monotone CRDT replay step on `Fin N`. -/
def safeStepCrdtFin {N : ℕ} (root : Fin N) (st : CrdtStateFin N) (op : CrdtOpFin N) :
    CrdtStateFin N :=
  match op with
  | CrdtOpFin.insert node p =>
      if decide (node ≠ root) && (st.parent node == none) && !st.tombstoned node &&
          isReachableActiveFin root st p && !isAncFin st.parent node p then
        { parent := setParent st.parent node p
          active := fun u => if u = node then true else st.active u
          tombstoned := st.tombstoned }
      else st
  | CrdtOpFin.move node newP =>
      if decide (node ≠ root) && isReachableActiveFin root st node &&
          isReachableActiveFin root st newP && !isAncFin st.parent node newP then
        { parent := setParent st.parent node newP
          active := st.active
          tombstoned := st.tombstoned }
      else st
  | CrdtOpFin.delete node =>
      if decide (node ≠ root) then cascadeDeleteFin st node else st
  | CrdtOpFin.graft node targetP =>
      if decide (node ≠ root) && !st.tombstoned node &&
          isReachableActiveFin root st targetP && !isAncFin st.parent node targetP then
        { parent := setParent st.parent node targetP
          active := fun u => if u = node then true else st.active u
          tombstoned := st.tombstoned }
      else st

/-- Deterministic replay of an arbitrary list of `insert`/`move`/`delete`/`graft` operations. -/
def replayCrdtFin {N : ℕ} (root : Fin N) (init : CrdtStateFin N) (ops : List (CrdtOpFin N)) :
    CrdtStateFin N :=
  ops.foldl (safeStepCrdtFin root) init

/-- Canonical 4-node adversarial delete-cascade test state (`0 -> 1 -> 2` and `0 -> 3`). -/
def deleteCascadeInit : CrdtStateFin 4 :=
  { parent := fun u =>
      match u.val with
      | 0 => none
      | 1 => some ⟨0, by decide⟩
      | 2 => some ⟨1, by decide⟩
      | _ => some ⟨0, by decide⟩
    active := fun _ => true
    tombstoned := fun _ => false }

/-- Result of replaying the adversarial delete-cascade trace (`delete 1`, `move 3 2`, `move 2 0`,
    `graft 1 0`) on `deleteCascadeInit`. -/
def deleteCascadeAfter : CrdtStateFin 4 :=
  replayCrdtFin ⟨0, by decide⟩ deleteCascadeInit
    [CrdtOpFin.delete ⟨1, by decide⟩,
     CrdtOpFin.move ⟨3, by decide⟩ ⟨2, by decide⟩,
     CrdtOpFin.move ⟨2, by decide⟩ ⟨0, by decide⟩,
     CrdtOpFin.graft ⟨1, by decide⟩ ⟨0, by decide⟩]

private theorem safeStepCrdtFin_preserves_acyclic {N : ℕ} (root : Fin N)
    (st : CrdtStateFin N) (op : CrdtOpFin N) (hAcyc : Acyclic st.parent) :
    Acyclic (safeStepCrdtFin root st op).parent := by
  cases op with
  | insert node p =>
      dsimp only [safeStepCrdtFin]
      by_cases hCond :
          (decide (node ≠ root) && (st.parent node == none) && !st.tombstoned node &&
            isReachableActiveFin root st p && !isAncFin st.parent node p) = true
      · simp only [hCond, ↓reduceIte]
        have hNotAncBool : isAncFin st.parent node p = false := by
          simp only [Bool.and_eq_true, Bool.not_eq_true'] at hCond
          exact hCond.2
        have hNotAnc : ¬ IsAncestor st.parent node p := by
          intro h
          have ht := (isAncFin_eq_true_iff st.parent hAcyc node p).mpr h
          rw [ht] at hNotAncBool
          cases hNotAncBool
        exact acyclic_setParent st.parent node p hAcyc hNotAnc
      · simp only [hCond]; exact hAcyc
  | move node newP =>
      dsimp only [safeStepCrdtFin]
      by_cases hCond :
          (decide (node ≠ root) && isReachableActiveFin root st node &&
            isReachableActiveFin root st newP && !isAncFin st.parent node newP) = true
      · simp only [hCond, ↓reduceIte]
        have hNotAncBool : isAncFin st.parent node newP = false := by
          simp only [Bool.and_eq_true, Bool.not_eq_true'] at hCond
          exact hCond.2
        have hNotAnc : ¬ IsAncestor st.parent node newP := by
          intro h
          have ht := (isAncFin_eq_true_iff st.parent hAcyc node newP).mpr h
          rw [ht] at hNotAncBool
          cases hNotAncBool
        exact acyclic_setParent st.parent node newP hAcyc hNotAnc
      · simp only [hCond]; exact hAcyc
  | delete node =>
      dsimp only [safeStepCrdtFin]
      split <;> exact hAcyc
  | graft node targetP =>
      dsimp only [safeStepCrdtFin]
      by_cases hCond :
          (decide (node ≠ root) && !st.tombstoned node &&
            isReachableActiveFin root st targetP && !isAncFin st.parent node targetP) = true
      · simp only [hCond, ↓reduceIte]
        have hNotAncBool : isAncFin st.parent node targetP = false := by
          simp only [Bool.and_eq_true, Bool.not_eq_true'] at hCond
          exact hCond.2
        have hNotAnc : ¬ IsAncestor st.parent node targetP := by
          intro h
          have ht := (isAncFin_eq_true_iff st.parent hAcyc node targetP).mpr h
          rw [ht] at hNotAncBool
          cases hNotAncBool
        exact acyclic_setParent st.parent node targetP hAcyc hNotAnc
      · simp only [hCond]; exact hAcyc

private theorem safeStepCrdtFin_tombstone_monotone {N : ℕ} (root : Fin N)
    (st : CrdtStateFin N) (op : CrdtOpFin N) (u : Fin N)
    (hTomb : st.tombstoned u = true) (hDead : st.active u = false) :
    (safeStepCrdtFin root st op).tombstoned u = true ∧
    (safeStepCrdtFin root st op).active u = false := by
  cases op with
  | insert node p =>
      dsimp only [safeStepCrdtFin]
      by_cases hCond :
          (decide (node ≠ root) && (st.parent node == none) && !st.tombstoned node &&
            isReachableActiveFin root st p && !isAncFin st.parent node p) = true
      · simp only [hCond, ↓reduceIte]
        have hNotTombNode : st.tombstoned node = false := by
          simp only [Bool.and_eq_true, Bool.not_eq_true'] at hCond
          exact hCond.1.1.2
        have huNe : u ≠ node := fun hEq => by subst hEq; rw [hTomb] at hNotTombNode; cases hNotTombNode
        exact ⟨hTomb, by simp [huNe, hDead]⟩
      · simp only [hCond]; exact ⟨hTomb, hDead⟩
  | move node newP =>
      dsimp only [safeStepCrdtFin]
      split <;> exact ⟨hTomb, hDead⟩
  | delete node =>
      dsimp only [safeStepCrdtFin]
      by_cases hNe : decide (node ≠ root) = true
      · simp only [hNe, ↓reduceIte]
        unfold cascadeDeleteFin
        dsimp only
        cases isAncFin st.parent node u <;> simp [hTomb, hDead]
      · simp only [hNe]; exact ⟨hTomb, hDead⟩
  | graft node targetP =>
      dsimp only [safeStepCrdtFin]
      by_cases hCond :
          (decide (node ≠ root) && !st.tombstoned node &&
            isReachableActiveFin root st targetP && !isAncFin st.parent node targetP) = true
      · simp only [hCond, ↓reduceIte]
        have hNotTombNode : st.tombstoned node = false := by
          simp only [Bool.and_eq_true, Bool.not_eq_true'] at hCond
          exact hCond.1.1.2
        have huNe : u ≠ node := fun hEq => by subst hEq; rw [hTomb] at hNotTombNode; cases hNotTombNode
        exact ⟨hTomb, by simp [huNe, hDead]⟩
      · simp only [hCond]; exact ⟨hTomb, hDead⟩

private theorem replayCrdtFin_invariants {N : ℕ} (root : Fin N) :
    ∀ (ops : List (CrdtOpFin N)) (init : CrdtStateFin N),
      Acyclic init.parent →
      Acyclic (replayCrdtFin root init ops).parent ∧
      ∀ u : Fin N, init.tombstoned u = true → init.active u = false →
        (replayCrdtFin root init ops).tombstoned u = true ∧
        (replayCrdtFin root init ops).active u = false
  | [], init, hAcyc => ⟨hAcyc, fun _ ht hd => ⟨ht, hd⟩⟩
  | op :: rest, init, hAcyc => by
      unfold replayCrdtFin
      simp only [List.foldl_cons]
      have hStepAcyc := safeStepCrdtFin_preserves_acyclic root init op hAcyc
      have hRec := replayCrdtFin_invariants root rest (safeStepCrdtFin root init op) hStepAcyc
      refine ⟨hRec.1, fun u ht hd => ?_⟩
      have hStepTomb := safeStepCrdtFin_tombstone_monotone root init op u ht hd
      exact hRec.2 u hStepTomb.1 hStepTomb.2

/-- **Headline Theorem 2 (`thm_ccrdt_cycle_free_concurrent_move_invariant`):**
    Formal cycle-freedom and permanent-tombstone guarantee for `CoxeterCRDT` across all four
    operations (`insert`, `move`, `delete`, `graft`):
    1. Over ANY node domain `[DecidableEq V]`, updating `node ↦ newParent` preserves `Acyclic`
       whenever `¬ IsAncestor p node newParent`.
    2. Over ANY finite node bound `Fin N`, both move-only replay `replayMovesFin` and full 4-op
       replay `replayCrdtFin` (`insert`, `move`, cascade `delete`, non-resurrecting `graft`)
       preserve `Acyclic` across ALL arbitrary op lists AND preserve permanent tombstones
       (`tombstoned u = true ∧ active u = false` can NEVER be resurrected by any subsequent
       `insert`, `move`, `delete`, or `graft`).
    3. Explicit concurrent swap witness (`A -> B` at `ts1` vs `B -> A` at `ts2` on `swapInitForest`)
       plus explicit 4-node adversarial delete-cascade witness (`delete(1)` followed by
       `move(3, 2)`, `move(2, 0)`, `graft(1, 0)` on `0 -> 1 -> 2, 0 -> 3`): live node `3` remains
       active under `0` (zero vanishing), while deleted nodes `1` and `2` remain permanently dead
       and tombstoned (zero zombie resurrection). -/
theorem thm_ccrdt_cycle_free_concurrent_move_invariant :
    (∀ (V : Type) [DecidableEq V] (p : V → Option V) (node newParent : V),
      Acyclic p → ¬ IsAncestor p node newParent → Acyclic (setParent p node newParent)) ∧
    (∀ (N : ℕ) (init : Fin N → Option (Fin N)) (moves : List (Fin N × Fin N)),
      Acyclic init → Acyclic (replayMovesFin init moves)) ∧
    (∀ (N : ℕ) (root : Fin N) (init : CrdtStateFin N) (ops : List (CrdtOpFin N)),
      Acyclic init.parent →
      Acyclic (replayCrdtFin root init ops).parent ∧
      ∀ u : Fin N, init.tombstoned u = true → init.active u = false →
        (replayCrdtFin root init ops).tombstoned u = true ∧
        (replayCrdtFin root init ops).active u = false) ∧
    (Acyclic (replayMovesFin swapInitForest [(⟨1, by decide⟩, ⟨2, by decide⟩), (⟨2, by decide⟩, ⟨1, by decide⟩)]) ∧
     replayMovesFin swapInitForest [(⟨1, by decide⟩, ⟨2, by decide⟩), (⟨2, by decide⟩, ⟨1, by decide⟩)] ⟨1, by decide⟩ =
       some ⟨2, by decide⟩ ∧
     replayMovesFin swapInitForest [(⟨1, by decide⟩, ⟨2, by decide⟩), (⟨2, by decide⟩, ⟨1, by decide⟩)] ⟨2, by decide⟩ =
       some ⟨0, by decide⟩ ∧
     walkSteps (setParent (setParent swapInitForest ⟨1, by decide⟩ ⟨2, by decide⟩) ⟨2, by decide⟩ ⟨1, by decide⟩)
       ⟨1, by decide⟩ 2 = some ⟨1, by decide⟩ ∧
     ¬ Acyclic (setParent (setParent swapInitForest ⟨1, by decide⟩ ⟨2, by decide⟩) ⟨2, by decide⟩ ⟨1, by decide⟩)) ∧
    (deleteCascadeAfter.parent ⟨3, by decide⟩ = some ⟨0, by decide⟩ ∧
     deleteCascadeAfter.active ⟨3, by decide⟩ = true ∧
     deleteCascadeAfter.active ⟨1, by decide⟩ = false ∧
     deleteCascadeAfter.tombstoned ⟨1, by decide⟩ = true ∧
     deleteCascadeAfter.active ⟨2, by decide⟩ = false ∧
     deleteCascadeAfter.tombstoned ⟨2, by decide⟩ = true) := by
  refine ⟨fun V _ p node newParent hA hNA => acyclic_setParent p node newParent hA hNA,
          fun N init moves hA => replayMovesFin_preserves_acyclic moves init hA,
          fun N root init ops hA => replayCrdtFin_invariants root ops init hA,
          ?_, ?_⟩
  · refine ⟨replayMovesFin_preserves_acyclic _ swapInitForest swapInitForest_acyclic,
            by decide, by decide, by decide, ?_⟩
    intro hBad
    exact hBad ⟨1, by decide⟩ 2 (by decide) (by decide)
  · exact ⟨by decide, by decide, by decide, by decide, by decide, by decide⟩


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

/-- Exact group multiplication on the right-angled `{3,4,3,4}` Coxeter group `W(Γ₂₄)`. -/
def cdhtRacgMul : Vibe.RACGCartierFoataBijectionAndCensus.RACG24 →
    Vibe.RACGCartierFoataBijectionAndCensus.RACG24 →
    Vibe.RACGCartierFoataBijectionAndCensus.RACG24 :=
  Quot.lift₂ (fun u v => Quot.mk Vibe.RACGCartierFoataBijectionAndCensus.RACGStep (u ++ v))
    (fun a b1 b2 hb => by
      cases hb with
      | inv p q x =>
        have h1 : a ++ (p ++ [x, x] ++ q) = (a ++ p) ++ [x, x] ++ q := by simp [List.append_assoc]
        have h2 : a ++ (p ++ q) = (a ++ p) ++ q := by simp [List.append_assoc]
        rw [h1, h2]
        exact Quot.sound (Vibe.RACGCartierFoataBijectionAndCensus.RACGStep.inv (a ++ p) q x)
      | swap p q x y hxy =>
        have h1 : a ++ (p ++ [x, y] ++ q) = (a ++ p) ++ [x, y] ++ q := by simp [List.append_assoc]
        have h2 : a ++ (p ++ [y, x] ++ q) = (a ++ p) ++ [y, x] ++ q := by simp [List.append_assoc]
        rw [h1, h2]
        exact Quot.sound (Vibe.RACGCartierFoataBijectionAndCensus.RACGStep.swap (a ++ p) q x y hxy))
    (fun a1 a2 b ha => by
      cases ha with
      | inv p q x =>
        have h1 : (p ++ [x, x] ++ q) ++ b = p ++ [x, x] ++ (q ++ b) := by simp [List.append_assoc]
        have h2 : (p ++ q) ++ b = p ++ (q ++ b) := by simp [List.append_assoc]
        rw [h1, h2]
        exact Quot.sound (Vibe.RACGCartierFoataBijectionAndCensus.RACGStep.inv p (q ++ b) x)
      | swap p q x y hxy =>
        have h1 : (p ++ [x, y] ++ q) ++ b = p ++ [x, y] ++ (q ++ b) := by simp [List.append_assoc]
        have h2 : (p ++ [y, x] ++ q) ++ b = p ++ [y, x] ++ (q ++ b) := by simp [List.append_assoc]
        rw [h1, h2]
        exact Quot.sound (Vibe.RACGCartierFoataBijectionAndCensus.RACGStep.swap p (q ++ b) x y hxy))

/-- Exact group inversion on `W(Γ₂₄)` via word reversal. -/
def cdhtRacgInv : Vibe.RACGCartierFoataBijectionAndCensus.RACG24 →
    Vibe.RACGCartierFoataBijectionAndCensus.RACG24 :=
  Quot.lift (fun w => Quot.mk Vibe.RACGCartierFoataBijectionAndCensus.RACGStep w.reverse) (by
    intro w w' hs
    cases hs with
    | inv a b x =>
      have h1 : (a ++ [x, x] ++ b).reverse = b.reverse ++ [x, x] ++ a.reverse := by
        simp [List.reverse_append, List.append_assoc]
      have h2 : (a ++ b).reverse = b.reverse ++ a.reverse := by
        simp [List.reverse_append]
      rw [h1, h2]
      exact Quot.sound (Vibe.RACGCartierFoataBijectionAndCensus.RACGStep.inv b.reverse a.reverse x)
    | swap a b x y hxy =>
      have h1 : (a ++ [x, y] ++ b).reverse = b.reverse ++ [y, x] ++ a.reverse := by
        simp [List.reverse_append, List.append_assoc]
      have h2 : (a ++ [y, x] ++ b).reverse = b.reverse ++ [x, y] ++ a.reverse := by
        simp [List.reverse_append, List.append_assoc]
      rw [h1, h2]
      have hAdjSymm : ∀ p q : Fin 24,
          Vibe.RACGCartierFoataBijectionAndCensus.adj24 p q =
          Vibe.RACGCartierFoataBijectionAndCensus.adj24 q p := by decide
      have hyx : Vibe.RACGCartierFoataBijectionAndCensus.adj24 y x = true := by
        rw [hAdjSymm]; exact hxy
      exact Quot.sound (Vibe.RACGCartierFoataBijectionAndCensus.RACGStep.swap b.reverse a.reverse y x hyx))

/-- Generator embedding `s_g ∈ W(Γ₂₄)`. -/
def cdhtRacgGen (g : Fin 24) : Vibe.RACGCartierFoataBijectionAndCensus.RACG24 :=
  Quot.mk Vibe.RACGCartierFoataBijectionAndCensus.RACGStep [g]

/-- Identity element `1 ∈ W(Γ₂₄)`. -/
def cdhtRacgOne : Vibe.RACGCartierFoataBijectionAndCensus.RACG24 :=
  Quot.mk Vibe.RACGCartierFoataBijectionAndCensus.RACGStep []

/-- Exact Coxeter word-length distance `|toCF(u⁻¹ v)|` on `W(Γ₂₄)`. -/
def cdhtRacgDist (u v : Vibe.RACGCartierFoataBijectionAndCensus.RACG24) : ℕ :=
  (Vibe.RACGCartierFoataBijectionAndCensus.toCF (cdhtRacgMul (cdhtRacgInv u) v)).val.flatten.length

/-- Zero-table Cartier-Foata `leftDescents` next hop on `W(Γ₂₄)` (computed purely from `(u, v)`). -/
def cdhtRacgNext (u v : Vibe.RACGCartierFoataBijectionAndCensus.RACG24) :
    Vibe.RACGCartierFoataBijectionAndCensus.RACG24 :=
  match (Vibe.RACGCartierFoataBijectionAndCensus.toCF (cdhtRacgMul (cdhtRacgInv u) v)).val with
  | (g :: _) :: _ => cdhtRacgMul u (cdhtRacgGen g)
  | _ => u

private theorem cdhtRacgMul_assoc (a b c : Vibe.RACGCartierFoataBijectionAndCensus.RACG24) :
    cdhtRacgMul (cdhtRacgMul a b) c = cdhtRacgMul a (cdhtRacgMul b c) := by
  induction a using Quot.ind with
  | _ wa =>
    induction b using Quot.ind with
    | _ wb =>
      induction c using Quot.ind with
      | _ wc =>
        change Quot.mk _ ((wa ++ wb) ++ wc) = Quot.mk _ (wa ++ (wb ++ wc))
        rw [List.append_assoc]

private theorem cdhtRacgMul_one_right (a : Vibe.RACGCartierFoataBijectionAndCensus.RACG24) :
    cdhtRacgMul a cdhtRacgOne = a := by
  induction a using Quot.ind with
  | _ wa =>
    change Quot.mk _ (wa ++ []) = Quot.mk _ wa
    rw [List.append_nil]

private theorem cdhtRacgMul_one_left (a : Vibe.RACGCartierFoataBijectionAndCensus.RACG24) :
    cdhtRacgMul cdhtRacgOne a = a := by
  induction a using Quot.ind with
  | _ wa => rfl

private theorem cdhtRacgInv_mul (a b : Vibe.RACGCartierFoataBijectionAndCensus.RACG24) :
    cdhtRacgInv (cdhtRacgMul a b) = cdhtRacgMul (cdhtRacgInv b) (cdhtRacgInv a) := by
  induction a using Quot.ind with
  | _ wa =>
    induction b using Quot.ind with
    | _ wb =>
      change Quot.mk _ (wa ++ wb).reverse = Quot.mk _ (wb.reverse ++ wa.reverse)
      rw [List.reverse_append]

private theorem cdhtRacgInv_mul_self (a : Vibe.RACGCartierFoataBijectionAndCensus.RACG24) :
    cdhtRacgMul (cdhtRacgInv a) a = cdhtRacgOne := by
  induction a using Quot.ind with
  | _ wa =>
    induction wa with
    | nil => rfl
    | cons x xs ih =>
      change Quot.mk _ ((x :: xs).reverse ++ (x :: xs)) = cdhtRacgOne
      have hRew : (x :: xs).reverse ++ (x :: xs) = xs.reverse ++ [x, x] ++ xs := by
        simp [List.reverse_cons, List.append_assoc]
      rw [hRew]
      exact (Quot.sound (Vibe.RACGCartierFoataBijectionAndCensus.RACGStep.inv xs.reverse xs x)).trans ih

private theorem cdhtRacgInv_inv (a : Vibe.RACGCartierFoataBijectionAndCensus.RACG24) :
    cdhtRacgInv (cdhtRacgInv a) = a := by
  induction a using Quot.ind with
  | _ wa =>
    change Quot.mk _ wa.reverse.reverse = Quot.mk _ wa
    rw [List.reverse_reverse]

private theorem cdhtRacgMul_inv_cancel_left (a b : Vibe.RACGCartierFoataBijectionAndCensus.RACG24) :
    cdhtRacgMul a (cdhtRacgMul (cdhtRacgInv a) b) = b := by
  have hMulInv : cdhtRacgMul a (cdhtRacgInv a) = cdhtRacgOne := by
    have h := cdhtRacgInv_mul_self (cdhtRacgInv a)
    rw [cdhtRacgInv_inv a] at h
    exact h
  rw [← cdhtRacgMul_assoc, hMulInv, cdhtRacgMul_one_left]

private theorem cdht_toCF_mul_gen_left (g : Fin 24) (x : Vibe.RACGCartierFoataBijectionAndCensus.RACG24) :
    Vibe.RACGCartierFoataBijectionAndCensus.toCF (cdhtRacgMul (cdhtRacgGen g) x) =
      Vibe.RACGCartierFoataBijectionAndCensus.cfLeftAct g
        (Vibe.RACGCartierFoataBijectionAndCensus.toCF x) := by
  induction x using Quot.ind with
  | _ wx => rfl

private theorem cdht_strictAsc_head_lt {x : Fin 24} {xs : List (Fin 24)}
    (h : Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24 (x :: xs) = true) :
    ∀ y ∈ xs, x.val < y.val := by
  induction xs generalizing x with
  | nil => intro y hy; simp at hy
  | cons z zs ih =>
    simp only [Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24,
      Bool.and_eq_true, decide_eq_true_eq] at h
    intro y hy
    simp only [List.mem_cons] at hy
    rcases hy with rfl | hzs
    · exact h.1
    · have := ih h.2 y hzs; omega

private theorem cdht_strictAsc_tail {x : Fin 24} {xs : List (Fin 24)}
    (h : Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24 (x :: xs) = true) :
    Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24 xs = true := by
  cases xs with
  | nil => rfl
  | cons y ys =>
    simp only [Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24, Bool.and_eq_true] at h
    exact h.2

private theorem cdht_mem_insertSorted (x : Fin 24) (c : List (Fin 24)) (z : Fin 24) :
    z ∈ Vibe.RACGCartierFoataBijectionAndCensus.insertSortedFin24 x c ↔ z = x ∨ z ∈ c := by
  induction c with
  | nil => simp [Vibe.RACGCartierFoataBijectionAndCensus.insertSortedFin24]
  | cons y ys ih =>
    unfold Vibe.RACGCartierFoataBijectionAndCensus.insertSortedFin24
    by_cases hlt : x.val < y.val
    · simp [hlt]
    · by_cases heq : x = y
      · subst heq; simp
      · simp only [hlt, heq, ↓reduceIte, List.mem_cons, ih]
        tauto

private theorem cdht_mem_mergeSorted (c1 c2 : List (Fin 24)) (z : Fin 24) :
    z ∈ Vibe.RACGCartierFoataBijectionAndCensus.mergeSortedFin24 c1 c2 ↔ z ∈ c1 ∨ z ∈ c2 := by
  induction c1 with
  | nil => simp [Vibe.RACGCartierFoataBijectionAndCensus.mergeSortedFin24]
  | cons x xs ih =>
    simp only [Vibe.RACGCartierFoataBijectionAndCensus.mergeSortedFin24,
      cdht_mem_insertSorted, ih, List.mem_cons]
    tauto

private theorem cdht_insertSorted_length (x : Fin 24) (c : List (Fin 24)) (hx : x ∉ c) :
    (Vibe.RACGCartierFoataBijectionAndCensus.insertSortedFin24 x c).length = c.length + 1 := by
  induction c with
  | nil => rfl
  | cons y ys ih =>
    simp only [List.mem_cons, not_or] at hx
    unfold Vibe.RACGCartierFoataBijectionAndCensus.insertSortedFin24
    by_cases hlt : x.val < y.val
    · simp [hlt]
    · simp only [hlt, hx.1, ↓reduceIte, List.length_cons, ih hx.2]

private theorem cdht_mergeSorted_length (c1 c2 : List (Fin 24))
    (hAsc : Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24 c1 = true)
    (hDisj : ∀ x ∈ c1, x ∉ c2) :
    (Vibe.RACGCartierFoataBijectionAndCensus.mergeSortedFin24 c1 c2).length = c1.length + c2.length := by
  induction c1 with
  | nil => simp [Vibe.RACGCartierFoataBijectionAndCensus.mergeSortedFin24]
  | cons x xs ih =>
    have hxNotXs : x ∉ xs := fun hm => by
      have := cdht_strictAsc_head_lt hAsc x hm; omega
    have hxNotC2 : x ∉ c2 := hDisj x (by simp)
    have hxNotM : x ∉ Vibe.RACGCartierFoataBijectionAndCensus.mergeSortedFin24 xs c2 := by
      intro hm
      rcases (cdht_mem_mergeSorted xs c2 x).mp hm with h1 | h2
      · exact hxNotXs h1
      · exact hxNotC2 h2
    have hIH := ih (cdht_strictAsc_tail hAsc) (fun y hy => hDisj y (by simp [hy]))
    simp only [Vibe.RACGCartierFoataBijectionAndCensus.mergeSortedFin24,
      cdht_insertSorted_length x _ hxNotM, hIH, List.length_cons]
    omega

private theorem cdht_filter_partition_length (p : Fin 24 → Bool) (d : List (Fin 24)) :
    (d.filter p).length + (d.filter (fun y => !(p y))).length = d.length := by
  induction d with
  | nil => rfl
  | cons x xs ih =>
    cases hp : p x <;> simp [List.filter, hp] <;> omega

private theorem cdht_strictAsc_filter (p : Fin 24 → Bool) (c : List (Fin 24))
    (hc : Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24 c = true) :
    Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24 (c.filter p) = true := by
  induction c with
  | nil => rfl
  | cons x xs ih =>
    simp only [List.filter]
    cases hp : p x with
    | false => exact ih (cdht_strictAsc_tail hc)
    | true =>
      have hTail := ih (cdht_strictAsc_tail hc)
      cases hF : xs.filter p with
      | nil => rfl
      | cons w ws =>
        simp only [Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24,
          Bool.and_eq_true, decide_eq_true_eq]
        rw [hF] at hTail
        refine ⟨?_, hTail⟩
        have hwMem : w ∈ xs.filter p := by rw [hF]; simp
        exact cdht_strictAsc_head_lt hc w (List.mem_filter.mp hwMem).1

private theorem cdht_eraseFin24_cons_head (g : Fin 24) (gs : List (Fin 24))
    (hAsc : Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24 (g :: gs) = true) :
    Vibe.RACGCartierFoataBijectionAndCensus.eraseFin24 g (g :: gs) = gs := by
  unfold Vibe.RACGCartierFoataBijectionAndCensus.eraseFin24
  simp only [List.filter, ne_eq, not_true_eq_false, decide_false]
  induction gs with
  | nil => rfl
  | cons y ys ih =>
    have hlt : g.val < y.val := cdht_strictAsc_head_lt hAsc y (by simp)
    have hne : y ≠ g := fun heq => by subst heq; omega
    have hSub : Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24 (g :: ys) = true := by
      cases ys with
      | nil => rfl
      | cons z zs =>
        have hltz : g.val < z.val := cdht_strictAsc_head_lt hAsc z (by simp)
        have hTailZ : Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24 (z :: zs) = true :=
          cdht_strictAsc_tail (cdht_strictAsc_tail hAsc)
        simp only [Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24,
          Bool.and_eq_true, decide_eq_true_eq]
        exact ⟨hltz, hTailZ⟩
    simp only [List.filter, hne, not_false_eq_true, decide_true, ih hSub]

private def CdhtHeadDisj (c : List (Fin 24)) : List (List (Fin 24)) → Prop
  | [] => True
  | d :: _ => ∀ x ∈ c, x ∉ d

private theorem cdht_foata_head_props (c : List (Fin 24)) (rest : List (List (Fin 24)))
    (h : Vibe.RACGCartierFoataBijectionAndCensus.isValidFoataBlocks (c :: rest) = true) :
    c ≠ [] ∧
    Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24 c = true ∧
    Vibe.RACGCartierFoataBijectionAndCensus.isValidFoataBlocks rest = true ∧
    CdhtHeadDisj c rest := by
  cases rest with
  | nil =>
    simp only [Vibe.RACGCartierFoataBijectionAndCensus.isValidFoataBlocks,
      Vibe.RACGCartierFoataBijectionAndCensus.isCanonClique24,
      Bool.and_eq_true, Bool.not_eq_true', List.isEmpty_eq_false_iff] at h
    exact ⟨h.1, h.2.1, rfl, trivial⟩
  | cons d ds =>
    simp only [Vibe.RACGCartierFoataBijectionAndCensus.isValidFoataBlocks,
      Vibe.RACGCartierFoataBijectionAndCensus.isCanonClique24,
      Vibe.RACGCartierFoataBijectionAndCensus.cfCanFollow,
      Bool.and_eq_true, Bool.not_eq_true', List.isEmpty_eq_false_iff,
      List.all_eq_true, List.any_eq_false, decide_eq_true_eq] at h
    refine ⟨h.1.1.1, h.1.1.2.1, h.2, fun x hx hxd => ?_⟩
    exact (h.1.2.2 x hxd).1 x hx rfl

private theorem cdht_cfRepack_flatten_length (c : List (Fin 24)) (rest : List (List (Fin 24)))
    (hAsc : Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24 c = true)
    (hRest : Vibe.RACGCartierFoataBijectionAndCensus.isValidFoataBlocks rest = true)
    (hDisj : CdhtHeadDisj c rest) :
    (Vibe.RACGCartierFoataBijectionAndCensus.cfRepack c rest).flatten.length =
      c.length + rest.flatten.length := by
  induction rest generalizing c with
  | nil =>
    cases c with
    | nil => simp [Vibe.RACGCartierFoataBijectionAndCensus.cfRepack]
    | cons a cs => simp [Vibe.RACGCartierFoataBijectionAndCensus.cfRepack]
  | cons d ds ih =>
    cases c with
    | nil => simp [Vibe.RACGCartierFoataBijectionAndCensus.cfRepack]
    | cons a cs =>
      have hdProps := cdht_foata_head_props d ds hRest
      set c0 := a :: cs
      set p : Fin 24 → Bool := fun y => c0.all (fun x => Vibe.RACGCartierFoataBijectionAndCensus.adj24 x y)
      set moved := d.filter p
      set stay := d.filter (fun y => !(p y))
      have hDisjMoved : ∀ x ∈ c0, x ∉ moved := fun x hx hm =>
        hDisj x hx (List.mem_filter.mp hm).1
      have hDisjStay : CdhtHeadDisj stay ds := by
        cases ds with
        | nil => trivial
        | cons e es =>
          intro x hx hxe
          exact hdProps.2.2.2 x (List.mem_filter.mp hx).1 hxe
      have hStayAsc : Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24 stay = true :=
        cdht_strictAsc_filter _ d hdProps.2.1
      have hIH := ih stay hStayAsc hdProps.2.2.1 hDisjStay
      have hStep :
          (Vibe.RACGCartierFoataBijectionAndCensus.cfRepack c0 (d :: ds)).flatten.length =
            (Vibe.RACGCartierFoataBijectionAndCensus.mergeSortedFin24 c0 moved).length +
            (Vibe.RACGCartierFoataBijectionAndCensus.cfRepack stay ds).flatten.length := by
        change (Vibe.RACGCartierFoataBijectionAndCensus.mergeSortedFin24 c0 moved ++
          (Vibe.RACGCartierFoataBijectionAndCensus.cfRepack stay ds).flatten).length = _
        exact List.length_append
      rw [hStep, cdht_mergeSorted_length c0 moved hAsc hDisjMoved, hIH]
      have hPart := cdht_filter_partition_length p d
      have hFlatD : (d :: ds).flatten.length = d.length + ds.flatten.length := by
        simp [List.flatten_cons, List.length_append]
      rw [hFlatD]
      have hMovLen : moved.length + stay.length = d.length := hPart
      omega

private theorem cdhtRacgDist_zero_iff (u v : Vibe.RACGCartierFoataBijectionAndCensus.RACG24) :
    cdhtRacgDist u v = 0 ↔ u = v := by
  unfold cdhtRacgDist
  constructor
  · intro hZero
    set δ := Vibe.RACGCartierFoataBijectionAndCensus.toCF (cdhtRacgMul (cdhtRacgInv u) v)
    have hNil : δ.val = [] := by
      cases hEq : δ.val with
      | nil => rfl
      | cons c rest =>
        have hProps := cdht_foata_head_props c rest (hEq ▸ δ.property)
        rw [hEq, List.flatten_cons, List.length_append] at hZero
        have hcEmpty : c = [] := List.eq_nil_of_length_eq_zero (by omega)
        exact False.elim (hProps.1 hcEmpty)
    have hOf : Vibe.RACGCartierFoataBijectionAndCensus.ofCF δ = cdhtRacgOne := by
      unfold Vibe.RACGCartierFoataBijectionAndCensus.ofCF
      rw [hNil]; rfl
    have hBij := Vibe.RACGCartierFoataBijectionAndCensus.thm_rcfb_racg24_equiv_valid_cf.2.2.2.1
      (cdhtRacgMul (cdhtRacgInv u) v)
    have hRel : cdhtRacgMul (cdhtRacgInv u) v = cdhtRacgOne := by
      rw [← hBij]; exact hOf
    calc
      u = cdhtRacgMul u cdhtRacgOne := (cdhtRacgMul_one_right u).symm
      _ = cdhtRacgMul u (cdhtRacgMul (cdhtRacgInv u) v) := by rw [hRel]
      _ = v := cdhtRacgMul_inv_cancel_left u v
  · intro heq
    subst heq
    rw [cdhtRacgInv_mul_self]
    rfl

private theorem cdhtRacgNext_fixed (v : Vibe.RACGCartierFoataBijectionAndCensus.RACG24) :
    cdhtRacgNext v v = v := by
  unfold cdhtRacgNext
  rw [cdhtRacgInv_mul_self]
  rfl

private theorem cdhtRacgNext_unit_descent
    (u v : Vibe.RACGCartierFoataBijectionAndCensus.RACG24) (hne : u ≠ v) :
    cdhtRacgDist (cdhtRacgNext u v) v + 1 = cdhtRacgDist u v := by
  set δ := Vibe.RACGCartierFoataBijectionAndCensus.toCF (cdhtRacgMul (cdhtRacgInv u) v)
  cases hVal : δ.val with
  | nil =>
    exfalso
    have hDist0 : cdhtRacgDist u v = 0 := by unfold cdhtRacgDist; change δ.val.flatten.length = 0; rw [hVal]; rfl
    exact hne ((cdhtRacgDist_zero_iff u v).mp hDist0)
  | cons c rest =>
    have hProps := cdht_foata_head_props c rest (hVal ▸ δ.property)
    cases hc : c with
    | nil => exact False.elim (hProps.1 hc)
    | cons g gs =>
      have hNext : cdhtRacgNext u v = cdhtRacgMul u (cdhtRacgGen g) := by
        unfold cdhtRacgNext
        change (match δ.val with | (g :: _) :: _ => cdhtRacgMul u (cdhtRacgGen g) | _ => u) = _
        rw [hVal, hc]
      have hInvGen : cdhtRacgInv (cdhtRacgGen g) = cdhtRacgGen g := rfl
      have hRelNext :
          cdhtRacgMul (cdhtRacgInv (cdhtRacgNext u v)) v =
            cdhtRacgMul (cdhtRacgGen g) (cdhtRacgMul (cdhtRacgInv u) v) := by
        rw [hNext, cdhtRacgInv_mul, hInvGen, cdhtRacgMul_assoc]
      have hCFNext :
          Vibe.RACGCartierFoataBijectionAndCensus.toCF (cdhtRacgMul (cdhtRacgInv (cdhtRacgNext u v)) v) =
            Vibe.RACGCartierFoataBijectionAndCensus.cfLeftAct g δ := by
        rw [hRelNext, cdht_toCF_mul_gen_left]
      have hInHead : ((g :: gs).any fun x => decide (x = g)) = true := by simp
      have hRawNext :
          (Vibe.RACGCartierFoataBijectionAndCensus.cfLeftAct g δ).val =
            Vibe.RACGCartierFoataBijectionAndCensus.cfRepack gs rest := by
        change Vibe.RACGCartierFoataBijectionAndCensus.cfLeftActRaw g δ.val = _
        rw [hVal, hc]
        simp only [Vibe.RACGCartierFoataBijectionAndCensus.cfLeftActRaw, hInHead, ↓reduceIte]
        rw [cdht_eraseFin24_cons_head g gs (hc ▸ hProps.2.1)]
      have hAscGs : Vibe.RACGCartierFoataBijectionAndCensus.isStrictAscFin24 gs = true :=
        cdht_strictAsc_tail (hc ▸ hProps.2.1)
      have hDisjGs : CdhtHeadDisj gs rest := by
        cases rest with
        | nil => trivial
        | cons d ds =>
          intro x hx hxd
          exact hProps.2.2.2 x (hc ▸ List.mem_cons_of_mem g hx) hxd
      have hLenNext :
          cdhtRacgDist (cdhtRacgNext u v) v = gs.length + rest.flatten.length := by
        unfold cdhtRacgDist
        rw [hCFNext, hRawNext, cdht_cfRepack_flatten_length gs rest hAscGs hProps.2.2.1 hDisjGs]
      have hLenCur :
          cdhtRacgDist u v = (g :: gs).length + rest.flatten.length := by
        unfold cdhtRacgDist
        change δ.val.flatten.length = _
        rw [hVal, hc, List.flatten_cons, List.length_append]
      rw [hLenNext, hLenCur, List.length_cons]
      omega

/-- **Headline Theorem 5 (`thm_cdht_zero_table_routing_terminates_and_log_diameter`):**
    Direct bridge to `Vibe.RACGCartierFoataBijectionAndCensus` and
    `Vibe.D4LatticeQuantizationAndHyperbolicRouting`:
    1. Abstract conditional termination lemma over any `(V : Type*)` with unit-contracting
       `next : V → V → V`.
    2. Unconditional concrete `W(Γ₂₄)` Cartier-Foata `leftDescents` discharge (with zero
       unproved descent hypothesis): `cdhtRacgNext` strictly satisfies unit Coxeter word-length
       contraction `cdhtRacgDist (cdhtRacgNext u v) v + 1 = cdhtRacgDist u v`, exact stretch-1
       arrival equivalence `dlqrGreedyRoute cdhtRacgNext u v k = v ↔ cdhtRacgDist u v ≤ k`, and
       strict pre-arrival loop-freedom across all `u, v ∈ W(Γ₂₄)`.
    3. Exact `{3,4,3,4}` overlay ball capacities `B_2 = 481`, `B_3 = 8,857`, and cusp capacity
       `dlqrCuspCum 3 = 6,383`.
    4. Unconditional exponential capacity `18^D ≤ dlqrCuspCum D` and strict dominance over 3D
       Euclidean torus grids `(2 D + 1)^3 < 18^D ≤ dlqrCuspCum D` for all `D ≥ 2`. -/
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
    ((∀ u v : Vibe.RACGCartierFoataBijectionAndCensus.RACG24,
        u ≠ v → cdhtRacgDist (cdhtRacgNext u v) v + 1 = cdhtRacgDist u v) ∧
     (∀ (k : ℕ) (u v : Vibe.RACGCartierFoataBijectionAndCensus.RACG24),
        Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrGreedyRoute cdhtRacgNext u v k = v ↔
          cdhtRacgDist u v ≤ k) ∧
     (∀ (i j : ℕ) (u v : Vibe.RACGCartierFoataBijectionAndCensus.RACG24), i < j →
        Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrGreedyRoute cdhtRacgNext u v i ≠ v →
        Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrGreedyRoute cdhtRacgNext u v i ≠
          Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrGreedyRoute cdhtRacgNext u v j)) ∧
    (Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrBallCum 2 = 481 ∧
     Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrBallCum 3 = 8857 ∧
     Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrCuspCum 3 = 6383) ∧
    (∀ D : ℕ, 18 ^ D ≤ Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrCuspCum D) ∧
    (∀ D : ℕ, 2 ≤ D →
      (2 * D + 1) ^ 3 < 18 ^ D ∧
      (2 * D + 1) ^ 3 < Vibe.D4LatticeQuantizationAndHyperbolicRouting.dlqrCuspCum D) := by
  have hSep := Vibe.D4LatticeQuantizationAndHyperbolicRouting.thm_dlqr_hyperbolic_vs_euclidean_diameter_separation
  have hRacgDesc : ∀ u v : Vibe.RACGCartierFoataBijectionAndCensus.RACG24,
      u ≠ v → cdhtRacgDist (cdhtRacgNext u v) v < cdhtRacgDist u v := by
    intro u v hne
    have hU := cdhtRacgNext_unit_descent u v hne
    omega
  have hRacgRoute :=
    Vibe.D4LatticeQuantizationAndHyperbolicRouting.thm_dlqr_greedy_descent_termination_and_loop_freedom
      Vibe.RACGCartierFoataBijectionAndCensus.RACG24 cdhtRacgDist cdhtRacgNext
      cdhtRacgDist_zero_iff cdhtRacgNext_fixed hRacgDesc
  refine ⟨?_, ⟨cdhtRacgNext_unit_descent, hRacgRoute.2.2.2.2 cdhtRacgNext_unit_descent, hRacgRoute.2.2.2.1⟩,
          ⟨hSep.2.1.2.2.1, hSep.2.1.2.2.2, hSep.1.2.2.2⟩, hSep.2.2.1, hSep.2.2.2.2.1⟩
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
