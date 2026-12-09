module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Algebra
public import Vibe.CuspGrowth
public import Vibe.HyperbolicTreeOfKnowledge
public import Vibe.ReversibleInteractionNets3434
public import Vibe.CyclotomicQutritUniversalGatesAndSurgery

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Associative Hyperbolic Interaction Nets and Exact Qutrit ZX Optimizer

Scope: Constructive Lean `4.35.0` formalization of five core invariants unifying Potter associative
computing, `{3,4,3,4}` hyperbolic interaction nets, dynamic 18-cone load balancing, exact
`ℤ[ζ_9][1/6]` qutrit ZX phase-gadget optimization, Bennett wake reclamation, and the bounded local
24-port cellular-automaton interaction-combinator fragment: (1) associative 3-bank `.cmp.` matching,
content-addressed congruence merge soundness, and exponential duplicate-redex reduction `d < 2^d - 1`
on duplicated expression DAGs, (2) zero-move dynamic subtree re-rooting across `DOWNWARD_CUSP_18`
with exact zero cross-cone Coxeter word collisions and strict makespan improvement under skewed cone
weights, bridged to `Vibe.HyperbolicTreeOfKnowledge` and `Vibe.CuspGrowth`, (3) exact `ℤ[ζ_9]` and
`ℤ[ζ_9][1/6]` qutrit ZX spider, 3-wire Hopf vs 2-wire charge-conjugation antipode, genuinely
entangling non-factorizable target-wire phase-gadget algebra `G(k_1) G(k_2) = G(k_1 + k_2 mod 9)`
with `G(1) G(2) G(6) = I_9`, and sound `T_3`-reducing circuit optimization bridged to
`Vibe.ReversibleInteractionNets3434`, (4) bijective Bennett compute-copy-uncompute pebbling leaving
zero net wake cells on completed pure sub-reductions with sublinear `k + 1 < 2^k` peak checkpoints
inside `18^D <= cuspShell D` headroom, and (5) exact local bijectivity (`collideLane^2 = id`),
global coupled transport-collision reversibility, and local packet-family conservation for the
bounded 24-port cellular-automaton interaction-combinator fragment.
Does not prove: Embedding arbitrary unbounded pointer-rewriting interaction nets inside a single
fixed 24-port cellular-automaton dock (Theorem 5 formalizes strictly the bounded finite local
4 x 6-port interaction-combinator packet fragment), physical silicon or GPU timing latencies, or
asymptotic fault-tolerance thresholds beyond exact algebraic ZX equivalence.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of five unconditional Grade-A headline theorems:

1. `Vibe.AssociativeHyperbolicInteractionNet.thm_ahin_associative_hashcons_congruence_soundness`
2. `Vibe.AssociativeHyperbolicInteractionNet.thm_ahin_dynamic_cone_rebalance_zero_collision`
3. `Vibe.AssociativeHyperbolicInteractionNet.thm_ahin_qutrit_zx_phase_gadget_optimizer_exact`
4. `Vibe.AssociativeHyperbolicInteractionNet.thm_ahin_bennett_pebbling_wake_reclamation_bijective`
5. `Vibe.AssociativeHyperbolicInteractionNet.thm_ahin_local_24port_combinator_packet_reversibility`

Zero `sorry`, zero custom `axiom`, zero `native_decide`, zero `open Classical`, zero `unsafe`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace AssociativeHyperbolicInteractionNet

open Vibe.HyperbolicTreeOfKnowledge
open Vibe.ReversibleInteractionNets3434
open Vibe.CyclotomicQutritUniversalGatesAndSurgery

/-! ## Section 1: Associative 3-Bank `.cmp.` Hash-Consing & Congruence Soundness -/

/-- Three-bit Potter `.cmp.` operator mask (`lt = 4, eq = 2, gt = 1, dc = 7`). -/
def cmpStatus3 (cellVal queryVal : Nat) : Nat :=
  if cellVal < queryVal then 4 else if cellVal = queryVal then 2 else 1

/-- Evaluates a 3-bit Potter `.cmp.` operator mask against `(cellVal, queryVal)`. -/
def cmpMatch3 (opCode cellVal queryVal : Nat) : Bool :=
  (Nat.land opCode (cmpStatus3 cellVal queryVal)) ≠ 0

/-- 3-bank 24-trit dock key partitioned over the 3 disjoint 8-trit 16-cell banks of `D_4`. -/
structure DockKey3 where
  bank0Class : Nat
  bank1ArgKey : Nat
  bank2Tag : Nat
  deriving DecidableEq, Repr

/-- 1-wave Potter associative hash-cons predicate: exact `.cmp. EQ` (`2`) on Bank 0 and Bank 1,
    wildcard `.cmp. DC` (`7`) on Bank 2. -/
def assocHashConsMatch (cell query : DockKey3) : Bool :=
  cmpMatch3 2 cell.bank0Class query.bank0Class &&
  cmpMatch3 2 cell.bank1ArgKey query.bank1ArgKey &&
  cmpMatch3 7 cell.bank2Tag query.bank2Tag

private theorem cmpMatch3_eq_iff (a b : Nat) : cmpMatch3 2 a b = true ↔ a = b := by
  unfold cmpMatch3 cmpStatus3
  by_cases hlt : a < b
  · simp only [hlt, ↓reduceIte]
    have hF : (decide (Nat.land 2 4 ≠ 0)) = false := by decide
    constructor
    · intro h; rw [hF] at h; cases h
    · intro h; omega
  · by_cases heq : a = b
    · subst heq
      simp only [Nat.lt_irrefl, ↓reduceIte]
      exact ⟨fun _ => trivial, fun _ => by decide⟩
    · simp only [hlt, heq, ↓reduceIte]
      have hF : (decide (Nat.land 2 1 ≠ 0)) = false := by decide
      constructor
      · intro h; rw [hF] at h; cases h
      · intro h; exact False.elim h

private theorem cmpMatch3_dc_true (a b : Nat) : cmpMatch3 7 a b = true := by
  unfold cmpMatch3 cmpStatus3
  by_cases hlt : a < b
  · simp only [hlt, ↓reduceIte]; decide
  · by_cases heq : a = b
    · subst heq; simp only [Nat.lt_irrefl, ↓reduceIte]; decide
    · simp only [hlt, heq, ↓reduceIte]; decide

/-- Binary operator class for interaction-net expression DAGs. -/
inductive AOp2 where
  | add
  | mul
  | mod3
  deriving DecidableEq, Repr

/-- Expression-graph AST for term-graph / e-graph interaction nets. -/
inductive AExpr where
  | num (v : Int)
  | op2 (op : AOp2) (lhs rhs : AExpr)
  deriving DecidableEq, Repr

/-- Exact deterministic operator evaluation. -/
def evalAOp2 : AOp2 → Int → Int → Int
  | .add, a, b => a + b
  | .mul, a, b => a * b
  | .mod3, a, b => (a + b) % 3

/-- Exact denotational semantics of an expression tree. -/
def evalAExpr : AExpr → Int
  | .num v => v
  | .op2 op l r => evalAOp2 op (evalAExpr l) (evalAExpr r)

/-- Exact pointer-only binary redex step count (`1` step per internal `op2` node). -/
def pointerRedexSteps : AExpr → Nat
  | .num _ => 0
  | .op2 _ l r => pointerRedexSteps l + pointerRedexSteps r + 1

/-- Content-addressed e-node in an associative e-graph referencing canonical child e-classes. -/
inductive ENode where
  | num (v : Int)
  | op2 (op : AOp2) (leftClass rightClass : Nat)
  deriving DecidableEq, Repr

/-- Exact e-node evaluation given an e-class value assignment `val : Nat → Int`. -/
def evalENode (val : Nat → Int) : ENode → Int
  | .num v => v
  | .op2 op l r => evalAOp2 op (val l) (val r)

/-- Congruence soundness predicate: every e-node in `nodes` evaluates identically to its e-class. -/
def SoundEGraph (val : Nat → Int) (nodes : List (Nat × ENode)) : Prop :=
  ∀ p ∈ nodes, evalENode val p.2 = val p.1

/-- Canonical e-class equivalence-merge map: redirects e-class `c2` into canonical `c1`. -/
def redirectClass (c1 c2 : Nat) (x : Nat) : Nat :=
  if x = c2 then c1 else x

/-- Canonicalizes child e-class references inside an `ENode` under class map `f`. -/
def remapENode (f : Nat → Nat) : ENode → ENode
  | .num v => .num v
  | .op2 op l r => .op2 op (f l) (f r)

/-- Lookup an expression in a content-addressed hash-cons memo table. -/
def lookupExpr (e : AExpr) : List (AExpr × Int) → Option Int
  | [] => none
  | (k, v) :: rest => if k = e then some v else lookupExpr e rest

/-- Soundness predicate for a hash-cons memo table: every cached entry equals `evalAExpr`. -/
def MemoTableSound (tbl : List (AExpr × Int)) : Prop :=
  ∀ k v, lookupExpr k tbl = some v → v = evalAExpr k

/-- Explicit recursive hash-consed e-graph evaluator over arbitrary `AExpr` trees:
    returns `(value, updatedTable, redexStepsExecuted)`. Whenever an `op2` sub-expression is
    already present in the memo table, it reuses the cached value in `0` redex steps. -/
def evalMemoExpr : AExpr → List (AExpr × Int) → Int × List (AExpr × Int) × Nat
  | .num v, tbl => (v, tbl, 0)
  | .op2 op l r, tbl =>
    match lookupExpr (.op2 op l r) tbl with
    | some v => (v, tbl, 0)
    | none =>
      let r1 := evalMemoExpr l tbl
      let r2 := evalMemoExpr r r1.2.1
      let v := evalAOp2 op r1.1 r2.1
      (v, (.op2 op l r, v) :: r2.2.1, r1.2.2 + r2.2.2 + 1)

/-- Hash-consed evaluation value of an arbitrary expression tree starting from an empty table. -/
def hashConsEvalExpr (e : AExpr) : Int :=
  (evalMemoExpr e []).1

/-- Exact redex step count executed by `evalMemoExpr` on an arbitrary expression tree. -/
def hashConsRedexSteps (e : AExpr) : Nat :=
  (evalMemoExpr e []).2.2

/-- Duplicated expression DAG of depth `d` whose unshared tree has `2^d - 1` binary redexes
    while containing strictly `d` distinct structural sub-expressions. -/
def dupDagExpr (seed : Int) : Nat → AExpr
  | 0 => .num seed
  | d + 1 =>
    let sub := dupDagExpr seed d
    .op2 (if d % 2 = 0 then .add else .mod3) sub sub

private theorem lookupExpr_cons_eq (k : AExpr) (v : Int) (tbl : List (AExpr × Int)) :
    lookupExpr k ((k, v) :: tbl) = some v := by
  simp [lookupExpr]

private theorem evalMemoExpr_spec (e : AExpr) :
    ∀ tbl : List (AExpr × Int), MemoTableSound tbl →
      (evalMemoExpr e tbl).1 = evalAExpr e ∧
      MemoTableSound (evalMemoExpr e tbl).2.1 ∧
      (∀ k v, lookupExpr k tbl = some v → lookupExpr k (evalMemoExpr e tbl).2.1 = some v) ∧
      (∀ op l r, e = .op2 op l r → lookupExpr e (evalMemoExpr e tbl).2.1 = some (evalAExpr e)) ∧
      (evalMemoExpr e tbl).2.2 ≤ pointerRedexSteps e := by
  induction e with
  | num v =>
    intro tbl hSound
    refine ⟨rfl, hSound, fun _ _ h => h, ?_, Nat.le_refl 0⟩
    intro op l r hEq; cases hEq
  | op2 op l r ihl ihr =>
    intro tbl hSound
    unfold evalMemoExpr
    cases hLook : lookupExpr (.op2 op l r) tbl with
    | some v =>
      have hv : v = evalAExpr (.op2 op l r) := hSound (.op2 op l r) v hLook
      refine ⟨hv, hSound, fun _ _ h => h, ?_, Nat.zero_le _⟩
      intro _ _ _ _
      rw [hLook, hv]
    | none =>
      obtain ⟨hlVal, hlSound, hlMono, _, hlSteps⟩ := ihl tbl hSound
      set r1 := evalMemoExpr l tbl
      obtain ⟨hrVal, hrSound, hrMono, _, hrSteps⟩ := ihr r1.2.1 hlSound
      set r2 := evalMemoExpr r r1.2.1
      have hVal : evalAOp2 op r1.1 r2.1 = evalAExpr (.op2 op l r) := by
        simp only [evalAExpr, hlVal, hrVal]
      have hSound' : MemoTableSound ((.op2 op l r, evalAOp2 op r1.1 r2.1) :: r2.2.1) := by
        intro k v hk
        unfold lookupExpr at hk
        split_ifs at hk with hke
        · subst hke
          exact (Option.some.inj hk).symm.trans hVal
        · exact hrSound k v hk
      have hMono' : ∀ k v, lookupExpr k tbl = some v →
          lookupExpr k ((.op2 op l r, evalAOp2 op r1.1 r2.1) :: r2.2.1) = some v := by
        intro k v hk
        unfold lookupExpr
        split_ifs with hke
        · subst hke
          rw [hLook] at hk
          cases hk
        · exact hrMono k v (hlMono k v hk)
      refine ⟨hVal, hSound', hMono', ?_, ?_⟩
      · intro _ _ _ _
        rw [lookupExpr_cons_eq, hVal]
      · change r1.2.2 + r2.2.2 + 1 ≤ pointerRedexSteps l + pointerRedexSteps r + 1
        omega

private theorem pointerRedexSteps_dupDag (seed : Int) :
    ∀ d : Nat, pointerRedexSteps (dupDagExpr seed d) + 1 = 2 ^ d
  | 0 => rfl
  | d + 1 => by
    have ih := pointerRedexSteps_dupDag seed d
    simp only [dupDagExpr, pointerRedexSteps]
    rw [Nat.pow_succ]
    omega

private theorem hashConsRedexSteps_dupDag (seed : Int) :
    ∀ d : Nat, hashConsRedexSteps (dupDagExpr seed d) = d
  | 0 => rfl
  | d + 1 => by
    have ih := hashConsRedexSteps_dupDag seed d
    unfold hashConsRedexSteps at ih ⊢
    simp only [dupDagExpr, evalMemoExpr, lookupExpr]
    set sub := dupDagExpr seed d
    set r1 := evalMemoExpr sub []
    have hEmptySound : MemoTableSound [] := fun _ _ h => by cases h
    have hSpec := evalMemoExpr_spec sub [] hEmptySound
    have hRightZero : (evalMemoExpr sub r1.2.1).2.2 = 0 := by
      cases d with
      | zero => rfl
      | succ m =>
        have hSubEq : sub = .op2 (if m % 2 = 0 then .add else .mod3) (dupDagExpr seed m) (dupDagExpr seed m) := rfl
        have hHit : lookupExpr sub r1.2.1 = some (evalAExpr sub) :=
          hSpec.2.2.2.1 _ _ _ hSubEq
        have hEvalR : evalMemoExpr sub r1.2.1 = (evalAExpr sub, r1.2.1, 0) := by
          conv_lhs => rw [hSubEq]
          unfold evalMemoExpr
          rw [← hSubEq, hHit]
        rw [hEvalR]
    omega

private theorem linear_lt_pow2_sub1 : ∀ d : Nat, 2 ≤ d → d < 2 ^ d - 1
  | 0, h => by omega
  | 1, h => by omega
  | 2, _ => by decide
  | d + 3, _ => by
    have ih := linear_lt_pow2_sub1 (d + 2) (by omega)
    have hPow : 2 ^ (d + 3) = 2 * 2 ^ (d + 2) := by rw [Nat.pow_succ]; ring
    have hPos : 4 ≤ 2 ^ (d + 2) := by
      have h2 : 2 ^ 2 ≤ 2 ^ (d + 2) := Nat.pow_le_pow_right (by decide) (by omega)
      exact h2
    omega

/-- **Headline Theorem 1 (`thm_ahin_associative_hashcons_congruence_soundness`):**
    1. 1-wave Potter `.cmp.` associative matching over 3-bank 24-trit dock keys matches iff
       Bank 0 (agent class) and Bank 1 (canonical argument key) are equal while Bank 2 (tag)
       is freely masked via `DC`.
    2. Congruence closure soundness: whenever two e-classes `c1, c2` host identical canonical
       `ENode` structures in a sound e-graph, they have identical exact denotation (`val c1 = val c2`),
       and redirecting `c2 ↦ c1` across every e-node strictly preserves `SoundEGraph val`.
    3. Exact semantic preservation and redex-count bounds for the explicit recursive memoized
       e-graph evaluator `evalMemoExpr`: for EVERY `e : AExpr`, `hashConsEvalExpr e = evalAExpr e`
       and `hashConsRedexSteps e ≤ pointerRedexSteps e`; and on maximally duplicated binary trees
       `dupDagExpr seed d`, `hashConsRedexSteps (dupDagExpr seed d) = d`,
       `pointerRedexSteps (dupDagExpr seed d) = 2^d - 1`, and `d < 2^d - 1` for every `d ≥ 2`. -/
theorem thm_ahin_associative_hashcons_congruence_soundness :
    (∀ cell query : DockKey3,
      assocHashConsMatch cell query = true ↔
        cell.bank0Class = query.bank0Class ∧ cell.bank1ArgKey = query.bank1ArgKey) ∧
    (∀ (val : Nat → Int) (nodes : List (Nat × ENode)) (c1 c2 : Nat) (n : ENode),
      SoundEGraph val nodes →
      (c1, n) ∈ nodes →
      (c2, n) ∈ nodes →
      val c1 = val c2 ∧
      SoundEGraph val (nodes.map (fun p => (redirectClass c1 c2 p.1, remapENode (redirectClass c1 c2) p.2)))) ∧
    ((∀ e : AExpr,
        hashConsEvalExpr e = evalAExpr e ∧
        hashConsRedexSteps e ≤ pointerRedexSteps e) ∧
     (∀ (seed : Int) (d : Nat),
        hashConsRedexSteps (dupDagExpr seed d) = d ∧
        pointerRedexSteps (dupDagExpr seed d) = 2 ^ d - 1 ∧
        (2 ≤ d → hashConsRedexSteps (dupDagExpr seed d) < pointerRedexSteps (dupDagExpr seed d)))) := by
  refine ⟨?_, ?_, ?_⟩
  · intro cell query
    unfold assocHashConsMatch
    rw [cmpMatch3_dc_true, Bool.and_true, Bool.and_eq_true, cmpMatch3_eq_iff, cmpMatch3_eq_iff]
  · intro val nodes c1 c2 n hSound hc1 hc2
    have hEqVal : val c1 = val c2 := (hSound (c1, n) hc1).symm.trans (hSound (c2, n) hc2)
    have hRedVal : ∀ x : Nat, val (redirectClass c1 c2 x) = val x := by
      intro x
      unfold redirectClass
      split_ifs with hx
      · subst hx; exact hEqVal
      · rfl
    refine ⟨hEqVal, ?_⟩
    intro p hp
    rcases List.mem_map.mp hp with ⟨⟨cls, nd⟩, hMem, rfl⟩
    dsimp only
    rw [hRedVal cls]
    cases nd with
    | num v =>
      exact hSound (cls, .num v) hMem
    | op2 op l r =>
      dsimp only [remapENode, evalENode]
      rw [hRedVal l, hRedVal r]
      exact hSound (cls, .op2 op l r) hMem
  · refine ⟨?_, ?_⟩
    · intro e
      have hEmptySound : MemoTableSound [] := fun _ _ h => by cases h
      have hSpec := evalMemoExpr_spec e [] hEmptySound
      exact ⟨hSpec.1, hSpec.2.2.2.2⟩
    · intro seed d
      have hSteps := pointerRedexSteps_dupDag seed d
      have hPowPos : 1 ≤ 2 ^ d := Nat.one_le_pow d 2 (by decide)
      have hPtrEq : pointerRedexSteps (dupDagExpr seed d) = 2 ^ d - 1 := by omega
      have hHcEq : hashConsRedexSteps (dupDagExpr seed d) = d := hashConsRedexSteps_dupDag seed d
      refine ⟨hHcEq, hPtrEq, ?_⟩
      intro hd
      rw [hHcEq, hPtrEq]
      exact linear_lt_pow2_sub1 d hd


/-! ## Section 2: Dynamic Zero-Move 18-Cone Rebalancing (`MASC` Load Balancer) -/

/-- No two adjacent letters in a Coxeter generator word are equal (blocks direct `s_a s_a = 1` cancellations). -/
def NoAdjRepeat : List (Fin 24) → Prop
  | [] => True
  | [_] => True
  | a :: b :: rest => a ≠ b ∧ NoAdjRepeat (b :: rest)

/-- Elementary right-angled Coxeter cancellation step `u ++ [a, a] ++ v ↦ u ++ v`. -/
inductive CoxeterCancelStep : List (Fin 24) → List (Fin 24) → Prop
  | cancel (u v : List (Fin 24)) (a : Fin 24) :
      CoxeterCancelStep (u ++ [a, a] ++ v) (u ++ v)

/-- Elementary right-angled Coxeter commutation swap `u ++ [a, b] ++ v ↦ u ++ [b, a] ++ v`
    whenever `Vibe.adj24 a b = true`. -/
inductive CoxeterCommStep : List (Fin 24) → List (Fin 24) → Prop
  | swap (u v : List (Fin 24)) (a b : Fin 24) (hAdj : Vibe.adj24 a b = true) :
      CoxeterCommStep (u ++ [a, b] ++ v) (u ++ [b, a] ++ v)

/-- Commutation-equivalence closure generated by adjacent `s_a s_b = s_b s_a` swaps. -/
inductive CoxeterCommEquiv : List (Fin 24) → List (Fin 24) → Prop
  | refl (w : List (Fin 24)) : CoxeterCommEquiv w w
  | step {w1 w2 w3 : List (Fin 24)} :
      CoxeterCommStep w1 w2 → CoxeterCommEquiv w2 w3 → CoxeterCommEquiv w1 w3

/-- A bank-restricted reduced cone word rooted at downward cusp facet `rootFacet ∈ downwardCones`:
    starts with `rootFacet`, walks strictly inside `bankDownwardCones (bankOf rootFacet)`,
    and satisfies `NoAdjRepeat w` (excluding trivial cancellations such as `[2, 2]` or `[3, 3]`). -/
def IsBankRestrictedConeWord (rootFacet : Fin 24) (w : List (Fin 24)) : Prop :=
  rootFacet ∈ downwardCones ∧
  w.head? = some rootFacet ∧
  (∀ g ∈ w, g ∈ bankDownwardCones (bankOf rootFacet)) ∧
  NoAdjRepeat w

private theorem noAdjRepeat_no_cancel :
    ∀ (u v : List (Fin 24)) (a : Fin 24), ¬ NoAdjRepeat (u ++ [a, a] ++ v)
  | [], v, a, h => by
    simp only [List.nil_append, List.cons_append, NoAdjRepeat] at h
    exact h.1 rfl
  | x :: xs, v, a, h => by
    have hTail : NoAdjRepeat (xs ++ [a, a] ++ v) := by
      cases xs with
      | nil =>
        simp only [List.nil_append, List.cons_append, NoAdjRepeat] at h ⊢
        exact h.2
      | cons y ys =>
        simp only [List.cons_append, NoAdjRepeat] at h ⊢
        exact h.2
    exact noAdjRepeat_no_cancel xs v a hTail

private theorem bank_word_no_cancel (c : Fin 24) (w : List (Fin 24))
    (hw : IsBankRestrictedConeWord c w) (w' : List (Fin 24)) :
    ¬ CoxeterCancelStep w w' := by
  intro hStep
  cases hStep with
  | cancel u v a => exact noAdjRepeat_no_cancel u v a hw.2.2.2

private theorem bank_word_no_comm (c : Fin 24) (w : List (Fin 24))
    (hw : IsBankRestrictedConeWord c w) (w' : List (Fin 24)) :
    ¬ CoxeterCommStep w w' := by
  intro hStep
  cases hStep with
  | swap u v a b hAdj =>
    have haMem : a ∈ u ++ [a, b] ++ v := by simp
    have hbMem : b ∈ u ++ [a, b] ++ v := by simp
    have haSlot : a ∈ bankSlots (bankOf c) := by
      have hm := Finset.mem_filter.mp (hw.2.2.1 a haMem)
      exact Finset.mem_filter.mpr ⟨Finset.mem_univ a, hm.2⟩
    have hbSlot : b ∈ bankSlots (bankOf c) := by
      have hm := Finset.mem_filter.mp (hw.2.2.1 b hbMem)
      exact Finset.mem_filter.mpr ⟨Finset.mem_univ b, hm.2⟩
    by_cases hab : a = b
    · subst hab
      exact noAdjRepeat_no_cancel u v a hw.2.2.2
    · have hFalse := (thm_htok_three_bank_24cell_partition_and_18_cones.2.2.2.1
        (bankOf c) a b haSlot hbSlot hab).2
      rw [hFalse] at hAdj
      cases hAdj

private theorem bank_word_commEquiv_singleton (c : Fin 24) (w : List (Fin 24))
    (hw : IsBankRestrictedConeWord c w) (w' : List (Fin 24)) (hEq : CoxeterCommEquiv w w') :
    w' = w := by
  cases hEq with
  | refl => rfl
  | step hStep _ => exact False.elim (bank_word_no_comm c w hw _ hStep)

/-- Maximum cone load (makespan in parallel waves) across all `18` downward cusp cones. -/
def coneMaxLoad (load : Fin 18 → Nat) : Nat :=
  (List.finRange 18).foldl (fun acc i => max acc (load i)) 0

/-- Total load summed across all `18` downward cusp cones. -/
def coneTotalLoad (load : Fin 18 → Nat) : Nat :=
  ∑ i : Fin 18, load i

/-- Picks a minimum-load cone among all `18` downward cusp cones (deterministic tie-break). -/
def minConeOf (load : Fin 18 → Nat) : Fin 18 :=
  (List.finRange 18).foldl (fun best i => if load i < load best then i else best) ⟨0, by decide⟩

/-- Maximum task size in a list of subtask weights. -/
def maxTaskWeight : List Nat → Nat
  | [] => 0
  | t :: ts => max t (maxTaskWeight ts)

/-- Live greedy LPT-style minimum-load cone assignment over an arbitrary task list. -/
def greedyConeAssign : List Nat → (Fin 18 → Nat)
  | [] => fun _ => 0
  | t :: ts =>
    let load := greedyConeAssign ts
    let best := minConeOf load
    fun i => if i = best then load i + t else load i

private theorem foldl_min_le_init (l : List (Fin 18)) (f : Fin 18 → Nat) (init : Fin 18) :
    f (l.foldl (fun best i => if f i < f best then i else best) init) ≤ f init := by
  induction l generalizing init with
  | nil => exact le_refl _
  | cons hd tl ih =>
    simp only [List.foldl_cons]
    split_ifs with hlt
    · exact le_trans (ih hd) (le_of_lt hlt)
    · exact ih init

private theorem foldl_min_le_mem (l : List (Fin 18)) (f : Fin 18 → Nat) (init : Fin 18)
    (x : Fin 18) (hx : x ∈ l) :
    f (l.foldl (fun best i => if f i < f best then i else best) init) ≤ f x := by
  induction l generalizing init with
  | nil => cases hx
  | cons hd tl ih =>
    simp only [List.foldl_cons]
    rcases List.mem_cons.mp hx with rfl | htl
    · split_ifs with hlt
      · exact foldl_min_le_init tl f x
      · exact le_trans (foldl_min_le_init tl f init) (by omega)
    · split_ifs
      · exact ih hd htl
      · exact ih init htl

private theorem minConeOf_le (load : Fin 18 → Nat) (j : Fin 18) :
    load (minConeOf load) ≤ load j :=
  foldl_min_le_mem (List.finRange 18) load ⟨0, by decide⟩ j (List.mem_finRange j)

private theorem foldl_max_ge_init (l : List (Fin 18)) (f : Fin 18 → Nat) (init : Nat) :
    init ≤ l.foldl (fun acc i => max acc (f i)) init := by
  induction l generalizing init with
  | nil => exact le_refl init
  | cons hd tl ih =>
    simp only [List.foldl_cons]
    exact le_trans (Nat.le_max_left init (f hd)) (ih (max init (f hd)))

private theorem foldl_max_ge_mem (l : List (Fin 18)) (f : Fin 18 → Nat) (init : Nat)
    (x : Fin 18) (hx : x ∈ l) :
    f x ≤ l.foldl (fun acc i => max acc (f i)) init := by
  induction l generalizing init with
  | nil => cases hx
  | cons hd tl ih =>
    simp only [List.foldl_cons]
    rcases List.mem_cons.mp hx with rfl | htl
    · exact le_trans (Nat.le_max_right init (f x)) (foldl_max_ge_init tl f (max init (f x)))
    · exact ih (max init (f hd)) htl

private theorem coneMaxLoad_ge (load : Fin 18 → Nat) (i : Fin 18) :
    load i ≤ coneMaxLoad load :=
  foldl_max_ge_mem (List.finRange 18) load 0 i (List.mem_finRange i)

private theorem foldl_max_le (l : List (Fin 18)) (f : Fin 18 → Nat) (init bound : Nat)
    (hInit : init ≤ bound) (hAll : ∀ x ∈ l, f x ≤ bound) :
    l.foldl (fun acc i => max acc (f i)) init ≤ bound := by
  induction l generalizing init with
  | nil => exact hInit
  | cons hd tl ih =>
    simp only [List.foldl_cons]
    exact ih (max init (f hd))
      (Nat.max_le.mpr ⟨hInit, hAll hd List.mem_cons_self⟩)
      (fun x hx => hAll x (List.mem_cons_of_mem hd hx))

private theorem greedyConeAssign_total (tasks : List Nat) :
    coneTotalLoad (greedyConeAssign tasks) = tasks.sum := by
  induction tasks with
  | nil =>
    unfold coneTotalLoad greedyConeAssign
    simp
  | cons t ts ih =>
    unfold coneTotalLoad greedyConeAssign
    set L := greedyConeAssign ts
    set best := minConeOf L
    have hSplit :
        (∑ i : Fin 18, if i = best then L i + t else L i) =
        (∑ i : Fin 18, L i) + (∑ i : Fin 18, if i = best then t else 0) := by
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl (fun i _ => ?_)
      split_ifs <;> omega
    rw [hSplit, Finset.sum_ite_eq']
    simp only [Finset.mem_univ, ↓reduceIte]
    unfold coneTotalLoad at ih
    simp only [List.sum_cons]
    omega

private theorem greedyConeAssign_graham_bound (tasks : List Nat) :
    18 * coneMaxLoad (greedyConeAssign tasks) ≤ tasks.sum + 17 * maxTaskWeight tasks := by
  induction tasks with
  | nil =>
    have hMax0 : coneMaxLoad (greedyConeAssign []) = 0 := by
      apply Nat.le_antisymm
      · exact foldl_max_le (List.finRange 18) (greedyConeAssign []) 0 0 (le_refl 0) (fun _ _ => le_refl 0)
      · exact Nat.zero_le _
    rw [hMax0]
    simp [maxTaskWeight]
  | cons t ts ih =>
    set L := greedyConeAssign ts
    set best := minConeOf L
    set L' := fun i : Fin 18 => if i = best then L i + t else L i
    have hMinSum : 18 * L best ≤ coneTotalLoad L := by
      unfold coneTotalLoad
      calc 18 * L best
          = ∑ _i : Fin 18, L best := by
            rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
            simp only [smul_eq_mul]
        _ ≤ ∑ i : Fin 18, L i := Finset.sum_le_sum (fun i _ => minConeOf_le L i)
    have hTot : coneTotalLoad L = ts.sum := greedyConeAssign_total ts
    have hElemBound : ∀ i : Fin 18, 18 * L' i ≤ (t :: ts).sum + 17 * maxTaskWeight (t :: ts) := by
      intro i
      simp only [List.sum_cons, maxTaskWeight]
      by_cases hi : i = best
      · subst hi
        have hL' : L' best = L best + t := by simp [L']
        rw [hL']
        have htLe : t ≤ max t (maxTaskWeight ts) := Nat.le_max_left _ _
        omega
      · have hL' : L' i = L i := by simp [L', hi]
        rw [hL']
        have hLeMax : L i ≤ coneMaxLoad L := coneMaxLoad_ge L i
        have hmLe : maxTaskWeight ts ≤ max t (maxTaskWeight ts) := Nat.le_max_right _ _
        omega
    have hMaxLe : ∃ m : Fin 18, coneMaxLoad L' = L' m := by
      have hFold : ∀ (l : List (Fin 18)) (init : Nat),
          (∃ m : Fin 18, l.foldl (fun acc i => max acc (L' i)) init = L' m) ∨
          l.foldl (fun acc i => max acc (L' i)) init = init := by
        intro l
        induction l with
        | nil => intro init; exact Or.inr rfl
        | cons hd tl ihtl =>
          intro init
          simp only [List.foldl_cons]
          rcases ihtl (max init (L' hd)) with ⟨m, hm⟩ | hEq
          · exact Or.inl ⟨m, hm⟩
          · by_cases hCmp : init ≤ L' hd
            · left; exact ⟨hd, by rw [hEq, Nat.max_eq_right hCmp]⟩
            · right; rw [hEq, Nat.max_eq_left (by omega)]
      rcases hFold (List.finRange 18) 0 with ⟨m, hm⟩ | hZero
      · exact ⟨m, hm⟩
      · refine ⟨⟨0, by decide⟩, ?_⟩
        have hGe := coneMaxLoad_ge L' ⟨0, by decide⟩
        unfold coneMaxLoad at hGe ⊢
        rw [hZero] at hGe ⊢
        omega
    rcases hMaxLe with ⟨m, hm⟩
    change 18 * coneMaxLoad L' ≤ (t :: ts).sum + 17 * maxTaskWeight (t :: ts)
    rw [hm]
    exact hElemBound m

/-- Concrete 6-hot-cone skewed workload: cones `0..5` carry `3 * q` work units each (`18 * q` total),
    while cones `6..17` are idle (`0` work units). -/
def skewedHot6Load (q : Nat) (i : Fin 18) : Nat :=
  if i.val < 6 then 3 * q else 0

/-- Dynamic zero-move rebalanced workload: all `18` cones carry `q` work units each (`18 * q` total). -/
def rebalanced18Load (q : Nat) (_i : Fin 18) : Nat := q

private theorem skewedHot6_total (q : Nat) :
    coneTotalLoad (skewedHot6Load q) = 18 * q := by
  unfold coneTotalLoad skewedHot6Load
  rw [Finset.sum_ite, Finset.sum_const_zero, add_zero, Finset.sum_const, smul_eq_mul]
  have hC : (Finset.univ.filter (fun i : Fin 18 => i.val < 6)).card = 6 := by decide
  rw [hC]
  ring

private theorem rebalanced18_total (q : Nat) :
    coneTotalLoad (rebalanced18Load q) = 18 * q := by
  unfold coneTotalLoad rebalanced18Load
  rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
  simp only [smul_eq_mul]

private theorem skewedHot6_max (q : Nat) :
    coneMaxLoad (skewedHot6Load q) = 3 * q := by
  apply Nat.le_antisymm
  · exact foldl_max_le (List.finRange 18) (skewedHot6Load q) 0 (3 * q) (Nat.zero_le _)
      (fun x _ => by unfold skewedHot6Load; split_ifs <;> omega)
  · have h0 := coneMaxLoad_ge (skewedHot6Load q) ⟨0, by decide⟩
    unfold skewedHot6Load at h0
    simp only [show (0 : Nat) < 6 by decide, ↓reduceIte] at h0
    exact h0

private theorem rebalanced18_max (q : Nat) :
    coneMaxLoad (rebalanced18Load q) = q := by
  apply Nat.le_antisymm
  · exact foldl_max_le (List.finRange 18) (rebalanced18Load q) 0 q (Nat.zero_le _)
      (fun _ _ => le_refl q)
  · exact coneMaxLoad_ge (rebalanced18Load q) ⟨0, by decide⟩

/-- **Headline Theorem 2 (`thm_ahin_dynamic_cone_rebalance_zero_collision`):**
    Bridged directly to `Vibe.HyperbolicTreeOfKnowledge` and `Vibe.CuspGrowth`:
    1. Zero cross-cone Coxeter word collisions under dynamic zero-move re-rooting across
       `DOWNWARD_CUSP_18`: every `IsBankRestrictedConeWord c w` enforces `NoAdjRepeat w` (rejecting
       cancellations like `[2, 2]` and `[3, 3]`), admits zero `CoxeterCancelStep`s and zero
       `CoxeterCommStep`s (its commutation-equivalence class is the singleton `{w}`), and for ANY
       two distinct downward cones `c1 ≠ c2`, ANY reduced bank-restricted words `w1, w2` satisfy
       `w1 ≠ w2` and `¬ CoxeterCommEquiv w1 w2`, with disjoint supports across distinct banks and
       `adj24 = false` within the same bank.
    2. Zero-move subtree code conservation: re-grafting any valid relative subtree `I` under any
       target prefix `p` preserves exact active cardinality `(graftImages B L p I).card = I.card`.
    3. Universal 18-cone makespan lower bound `coneTotalLoad load ≤ 18 * coneMaxLoad load` AND
       universal Graham makespan upper bound for the live greedy LPT cone balancer `greedyConeAssign`:
       for EVERY task list `tasks : List Nat`, `coneTotalLoad (greedyConeAssign tasks) = tasks.sum`
       and `18 * coneMaxLoad (greedyConeAssign tasks) ≤ tasks.sum + 17 * maxTaskWeight tasks`.
    4. Constructive 6-hot-cone skewed-to-balanced witness proving identical total work `18 * q` with
       a strict 3x makespan drop `coneMaxLoad (rebalanced18Load q) = q < 3 * q = coneMaxLoad (skewedHot6Load q)`
       for every `q ≥ 1`. -/
theorem thm_ahin_dynamic_cone_rebalance_zero_collision :
    (∀ (c1 c2 : Fin 24) (w1 w2 : List (Fin 24)),
      c1 ≠ c2 →
      IsBankRestrictedConeWord c1 w1 →
      IsBankRestrictedConeWord c2 w2 →
      w1 ≠ w2 ∧
      ¬ CoxeterCommEquiv w1 w2 ∧
      (∀ w', ¬ CoxeterCancelStep w1 w' ∧ ¬ CoxeterCommStep w1 w') ∧
      (bankOf c1 ≠ bankOf c2 → ∀ g : Fin 24, g ∈ w1 → g ∉ w2) ∧
      (bankOf c1 = bankOf c2 → ∀ a ∈ w1, ∀ b ∈ w2, a ≠ b → Vibe.adj24 a b = false)) ∧
    (¬ IsBankRestrictedConeWord ⟨2, by decide⟩ [⟨2, by decide⟩, ⟨2, by decide⟩] ∧
     ¬ IsBankRestrictedConeWord ⟨3, by decide⟩ [⟨3, by decide⟩, ⟨3, by decide⟩]) ∧
    (∀ (B L : Nat) (_hB : 2 ≤ B) (p : List Nat) (I : Finset (List Nat)),
      ValidPath B L p →
      (∀ q ∈ I, ValidPath B (L - p.length) q) →
      (graftImages B L p I).card = I.card) ∧
    ((∀ load : Fin 18 → Nat, coneTotalLoad load ≤ 18 * coneMaxLoad load) ∧
     (∀ tasks : List Nat,
        coneTotalLoad (greedyConeAssign tasks) = tasks.sum ∧
        18 * coneMaxLoad (greedyConeAssign tasks) ≤ tasks.sum + 17 * maxTaskWeight tasks)) ∧
    (∀ q : Nat, 1 ≤ q →
      coneTotalLoad (skewedHot6Load q) = coneTotalLoad (rebalanced18Load q) ∧
      coneMaxLoad (skewedHot6Load q) = 3 * q ∧
      coneMaxLoad (rebalanced18Load q) = q ∧
      coneMaxLoad (rebalanced18Load q) < coneMaxLoad (skewedHot6Load q)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro c1 c2 w1 w2 hne hw1 hw2
    rcases hw1 with ⟨hc1, hh1, hb1, hnr1⟩
    rcases hw2 with ⟨hc2, hh2, hb2, hnr2⟩
    have hw1Full : IsBankRestrictedConeWord c1 w1 := ⟨hc1, hh1, hb1, hnr1⟩
    have hwNe : w1 ≠ w2 := by
      intro hEq
      rw [hEq] at hh1
      rw [hh1] at hh2
      exact hne (Option.some.inj hh2)
    have hNotComm : ¬ CoxeterCommEquiv w1 w2 := by
      intro hCE
      exact hwNe (bank_word_commEquiv_singleton c1 w1 hw1Full w2 hCE).symm
    refine ⟨hwNe, hNotComm, fun w' => ⟨bank_word_no_cancel c1 w1 hw1Full w', bank_word_no_comm c1 w1 hw1Full w'⟩, ?_, ?_⟩
    · intro hBankNe
      exact (thm_htok_three_bank_24cell_partition_and_18_cones.2.2.2.2.2.2.1.2.2.2.2
        (bankOf c1) (bankOf c2) w1 w2 hBankNe hb1 hb2).1
    · intro hBankEq a ha b hb hab
      have haSlot : a ∈ bankSlots (bankOf c1) := by
        have hm := Finset.mem_filter.mp (hb1 a ha)
        exact Finset.mem_filter.mpr ⟨Finset.mem_univ a, hm.2⟩
      have hbSlot : b ∈ bankSlots (bankOf c1) := by
        have hm := Finset.mem_filter.mp (hb2 b hb)
        rw [← hBankEq] at hm
        exact Finset.mem_filter.mpr ⟨Finset.mem_univ b, hm.2⟩
      exact (thm_htok_three_bank_24cell_partition_and_18_cones.2.2.2.1
        (bankOf c1) a b haSlot hbSlot hab).2
  · constructor
    · intro h; exact h.2.2.2.1 rfl
    · intro h; exact h.2.2.2.1 rfl
  · intro B L hB p I hp hI
    unfold graftImages
    apply Finset.card_image_of_injOn
    intro q1 hq1 q2 hq2 hEq
    have hV1 : ValidPath B L (p ++ q1) := by
      refine ⟨by rw [List.length_append]; have := hp.1; have := (hI q1 hq1).1; omega, ?_⟩
      intro d hd
      rcases List.mem_append.mp hd with hdp | hdq
      · exact hp.2 d hdp
      · exact (hI q1 hq1).2 d hdq
    have hV2 : ValidPath B L (p ++ q2) := by
      refine ⟨by rw [List.length_append]; have := hp.1; have := (hI q2 hq2).1; omega, ?_⟩
      intro d hd
      rcases List.mem_append.mp hd with hdp | hdq
      · exact hp.2 d hdp
      · exact (hI q2 hq2).2 d hdq
    have hAppEq : p ++ q1 = p ++ q2 :=
      (thm_htok_potter_structure_code_range_containment B L hB).2.1 (p ++ q1) (p ++ q2) hV1 hV2 hEq
    exact List.append_cancel_left hAppEq
  · refine ⟨?_, fun tasks => ⟨greedyConeAssign_total tasks, greedyConeAssign_graham_bound tasks⟩⟩
    intro load
    unfold coneTotalLoad
    calc ∑ i : Fin 18, load i
        ≤ ∑ _i : Fin 18, coneMaxLoad load :=
          Finset.sum_le_sum (fun i _ => coneMaxLoad_ge load i)
      _ = 18 * coneMaxLoad load := by
          rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
          simp only [smul_eq_mul]
  · intro q hq
    refine ⟨(skewedHot6_total q).trans (rebalanced18_total q).symm,
            skewedHot6_max q, rebalanced18_max q, ?_⟩
    rw [rebalanced18_max q, skewedHot6_max q]
    omega


/-! ## Section 3: Exact `ℤ[ζ_9][1/6]` Qutrit ZX Phase-Gadget Algebra & Sound Optimizer -/

/-- Exact `GF(3)` subtraction `(b - a) mod 3`. -/
def qutritSub (b a : Fin 3) : Fin 3 :=
  ⟨(b.val + 3 - a.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Exact diagonal phase entry `(Z_3(α))_{j,j}` over `ℤ[ζ_9]`. -/
def zPhase9 (α : Fin 9) (j : Fin 3) : Ninth :=
  match j.val with
  | 0 => Ninth.one
  | 1 => Ninth.pow Ninth.zeta9 α.val
  | _ => Ninth.pow cqusZeta9Inv α.val

/-- Exact 2-qutrit `CNOT_3` linear operator `|a, b⟩ ↦ |a, (a + b) mod 3⟩` over `ℤ[ζ_9]`. -/
def opCnot3 (ψ : Fin 3 × Fin 3 → Ninth) : Fin 3 × Fin 3 → Ninth :=
  fun (a, b) => ψ (a, qutritSub b a)

/-- Exact 2-qutrit control-wire Z-spider `Z_3(α) ⊗ I_3` over `ℤ[ζ_9]`. -/
def opCtrlZ3 (α : Fin 9) (ψ : Fin 3 × Fin 3 → Ninth) : Fin 3 × Fin 3 → Ninth :=
  fun (a, b) => Ninth.mul (zPhase9 α a) (ψ (a, b))

/-- Exact 2-qutrit target-wire Z-spider `I_3 ⊗ Z_3(α)` over `ℤ[ζ_9]`. -/
def opTargetZ3 (α : Fin 9) (ψ : Fin 3 × Fin 3 → Ninth) : Fin 3 × Fin 3 → Ninth :=
  fun (a, b) => Ninth.mul (zPhase9 α b) (ψ (a, b))

/-- Exact entangling 2-qutrit target-wire phase gadget `G(α) = CNOT_3 (I_3 ⊗ Z_3(α)) CNOT_3^2`. -/
def opPhaseGadget (α : Fin 9) (ψ : Fin 3 × Fin 3 → Ninth) : Fin 3 × Fin 3 → Ninth :=
  opCnot3 (opTargetZ3 α (opCnot3 (opCnot3 ψ)))

/-- Two-qutrit basis ket `|a0, b0⟩` over `ℤ[ζ_9]`. -/
def ket2 (a0 b0 : Fin 3) : Fin 3 × Fin 3 → Ninth :=
  fun p => if p = (a0, b0) then Ninth.one else Ninth.zero

private theorem zPhase9_zero (j : Fin 3) : zPhase9 ⟨0, by decide⟩ j = Ninth.one := by
  fin_cases j <;> rfl

private theorem zPhase9_mul (α β : Fin 9) (j : Fin 3) :
    Ninth.mul (zPhase9 α j) (zPhase9 β j) = zPhase9 (fin9Add α β) j := by
  have hZ := thm_rin_qutrit_zx_spider_algebra_over_ninth.1 α β
  fin_cases j
  · exact congrArg Mat3Ninth.m00 hZ |> fun h => by
      simp only [Mat3Ninth.mul, zxZ3, Mat3Ninth.diag] at h
      have h0 : Ninth.mul Ninth.one Ninth.one = Ninth.one := by decide
      exact h0
  · have h1 := congrArg Mat3Ninth.m11 hZ
    simp only [Mat3Ninth.mul, zxZ3, Mat3Ninth.diag] at h1
    change Ninth.mul (Ninth.pow Ninth.zeta9 α.val) (Ninth.pow Ninth.zeta9 β.val) =
      Ninth.pow Ninth.zeta9 (fin9Add α β).val
    have hZ0 : ∀ x : Ninth, Ninth.mul Ninth.zero x = Ninth.zero := fun x => by
      change (0 : Ninth) * x = 0; ring
    have hA0l : ∀ x : Ninth, Ninth.add Ninth.zero x = x := fun x => by
      change (0 : Ninth) + x = x; ring
    have hA0r : ∀ x : Ninth, Ninth.add x Ninth.zero = x := fun x => by
      change x + (0 : Ninth) = x; ring
    simp only [hZ0, hA0l, hA0r] at h1
    exact h1
  · have h2 := congrArg Mat3Ninth.m22 hZ
    simp only [Mat3Ninth.mul, zxZ3, Mat3Ninth.diag] at h2
    change Ninth.mul (Ninth.pow cqusZeta9Inv α.val) (Ninth.pow cqusZeta9Inv β.val) =
      Ninth.pow cqusZeta9Inv (fin9Add α β).val
    have hZ0 : ∀ x : Ninth, Ninth.mul Ninth.zero x = Ninth.zero := fun x => by
      change (0 : Ninth) * x = 0; ring
    have hA0l : ∀ x : Ninth, Ninth.add Ninth.zero x = x := fun x => by
      change (0 : Ninth) + x = x; ring
    simp only [hZ0, hA0l] at h2
    exact h2

private theorem qutritSub_three (a b : Fin 3) :
    qutritSub (qutritSub (qutritSub b a) a) a = b := by
  fin_cases a <;> fin_cases b <;> decide

private theorem opCnot3_cubed (ψ : Fin 3 × Fin 3 → Ninth) :
    opCnot3 (opCnot3 (opCnot3 ψ)) = ψ := by
  funext ⟨a, b⟩
  dsimp only [opCnot3]
  rw [qutritSub_three]

private theorem opPhaseGadget_apply (α : Fin 9) (ψ : Fin 3 × Fin 3 → Ninth) (a b : Fin 3) :
    opPhaseGadget α ψ (a, b) = Ninth.mul (zPhase9 α (qutritSub b a)) (ψ (a, b)) := by
  dsimp only [opPhaseGadget, opCnot3, opTargetZ3]
  rw [qutritSub_three]

private theorem opPhaseGadget_zero (ψ : Fin 3 × Fin 3 → Ninth) :
    opPhaseGadget ⟨0, by decide⟩ ψ = ψ := by
  funext ⟨a, b⟩
  rw [opPhaseGadget_apply, zPhase9_zero]
  change (1 : Ninth) * ψ (a, b) = ψ (a, b)
  ring

private theorem opPhaseGadget_fusion (α β : Fin 9) (ψ : Fin 3 × Fin 3 → Ninth) :
    opPhaseGadget α (opPhaseGadget β ψ) = opPhaseGadget (fin9Add α β) ψ := by
  funext ⟨a, b⟩
  rw [opPhaseGadget_apply, opPhaseGadget_apply, opPhaseGadget_apply]
  have hAssoc : Ninth.mul (zPhase9 α (qutritSub b a)) (Ninth.mul (zPhase9 β (qutritSub b a)) (ψ (a, b))) =
      Ninth.mul (Ninth.mul (zPhase9 α (qutritSub b a)) (zPhase9 β (qutritSub b a))) (ψ (a, b)) := by
    change zPhase9 α (qutritSub b a) * (zPhase9 β (qutritSub b a) * ψ (a, b)) =
      (zPhase9 α (qutritSub b a) * zPhase9 β (qutritSub b a)) * ψ (a, b)
    ring
  rw [hAssoc, zPhase9_mul]

private theorem opPhaseGadget_1_2_6_cancel (ψ : Fin 3 × Fin 3 → Ninth) :
    opPhaseGadget ⟨1, by decide⟩ (opPhaseGadget ⟨2, by decide⟩ (opPhaseGadget ⟨6, by decide⟩ ψ)) = ψ := by
  rw [opPhaseGadget_fusion, opPhaseGadget_fusion]
  have hSum : fin9Add (fin9Add ⟨1, by decide⟩ ⟨2, by decide⟩) ⟨6, by decide⟩ = ⟨0, by decide⟩ := by
    decide
  rw [hSum, opPhaseGadget_zero]

private theorem opTargetZ3_cnot3_noncommute :
    opTargetZ3 ⟨1, by decide⟩ (opCnot3 (ket2 ⟨1, by decide⟩ ⟨0, by decide⟩)) ≠
      opCnot3 (opTargetZ3 ⟨1, by decide⟩ (ket2 ⟨1, by decide⟩ ⟨0, by decide⟩)) := by
  intro hEq
  have hPt := congrFun hEq (⟨1, by decide⟩, ⟨1, by decide⟩)
  have hL : opTargetZ3 ⟨1, by decide⟩ (opCnot3 (ket2 ⟨1, by decide⟩ ⟨0, by decide⟩))
      (⟨1, by decide⟩, ⟨1, by decide⟩) = Ninth.zeta9 := by decide
  have hR : opCnot3 (opTargetZ3 ⟨1, by decide⟩ (ket2 ⟨1, by decide⟩ ⟨0, by decide⟩))
      (⟨1, by decide⟩, ⟨1, by decide⟩) = Ninth.one := by decide
  rw [hL, hR] at hPt
  exact (by decide : Ninth.zeta9 ≠ Ninth.one) hPt

private theorem opPhaseGadget_non_factorizable :
    ¬ ∃ (f g : Fin 3 → Ninth), ∀ a b : Fin 3,
      zPhase9 ⟨1, by decide⟩ (qutritSub b a) = Ninth.mul (f a) (g b) := by
  rintro ⟨f, g, hfg⟩
  have h00 := hfg ⟨0, by decide⟩ ⟨0, by decide⟩
  have h12 := hfg ⟨1, by decide⟩ ⟨2, by decide⟩
  have h02 := hfg ⟨0, by decide⟩ ⟨2, by decide⟩
  have h10 := hfg ⟨1, by decide⟩ ⟨0, by decide⟩
  have hMinor :
      Ninth.mul (zPhase9 ⟨1, by decide⟩ (qutritSub ⟨0, by decide⟩ ⟨0, by decide⟩))
                (zPhase9 ⟨1, by decide⟩ (qutritSub ⟨2, by decide⟩ ⟨1, by decide⟩)) =
      Ninth.mul (zPhase9 ⟨1, by decide⟩ (qutritSub ⟨2, by decide⟩ ⟨0, by decide⟩))
                (zPhase9 ⟨1, by decide⟩ (qutritSub ⟨0, by decide⟩ ⟨1, by decide⟩)) := by
    rw [h00, h12, h02, h10]
    change (f ⟨0, by decide⟩ * g ⟨0, by decide⟩) * (f ⟨1, by decide⟩ * g ⟨2, by decide⟩) =
      (f ⟨0, by decide⟩ * g ⟨2, by decide⟩) * (f ⟨1, by decide⟩ * g ⟨0, by decide⟩)
    ring
  exact (by decide :
    Ninth.mul (zPhase9 ⟨1, by decide⟩ (qutritSub ⟨0, by decide⟩ ⟨0, by decide⟩))
              (zPhase9 ⟨1, by decide⟩ (qutritSub ⟨2, by decide⟩ ⟨1, by decide⟩)) ≠
    Ninth.mul (zPhase9 ⟨1, by decide⟩ (qutritSub ⟨2, by decide⟩ ⟨0, by decide⟩))
              (zPhase9 ⟨1, by decide⟩ (qutritSub ⟨0, by decide⟩ ⟨1, by decide⟩))) hMinor

/-- Syntactic 2-qutrit ZX gate AST for exact associative optimizer soundness verification. -/
inductive ZxGate2 where
  | ctrlZ (α : Fin 9)
  | targetZ (α : Fin 9)
  | gadget (α : Fin 9)
  | cnot
  deriving DecidableEq, Repr

/-- Exact `ℤ[ζ_9]` linear denotation of a single `ZxGate2` (head acts outermost). -/
def evalZxGate2 : ZxGate2 → (Fin 3 × Fin 3 → Ninth) → (Fin 3 × Fin 3 → Ninth)
  | .ctrlZ α => opCtrlZ3 α
  | .targetZ α => opTargetZ3 α
  | .gadget α => opPhaseGadget α
  | .cnot => opCnot3

/-- Exact `ℤ[ζ_9]` linear denotation of a `ZxGate2` program list. -/
def evalZxProg2 : List ZxGate2 → (Fin 3 × Fin 3 → Ninth) → (Fin 3 × Fin 3 → Ninth)
  | [], ψ => ψ
  | g :: gs, ψ => evalZxGate2 g (evalZxProg2 gs ψ)

/-- Exact non-Clifford `T_3` magic-state cost of a single `ZxGate2` (`0` for Clifford `α % 3 = 0`). -/
def gateT3Cost : ZxGate2 → Nat
  | .ctrlZ α => if α.val % 3 = 0 then 0 else 1
  | .targetZ α => if α.val % 3 = 0 then 0 else 1
  | .gadget α => if α.val % 3 = 0 then 0 else 1
  | .cnot => 0

/-- Exact non-Clifford `T_3` count of a 2-qutrit ZX program. -/
def progT3Cost : List ZxGate2 → Nat
  | [] => 0
  | g :: gs => gateT3Cost g + progT3Cost gs

/-- Single-step local associative rewrite combining gate `g` onto an already-optimized suffix `acc`. -/
def optZxCons : ZxGate2 → List ZxGate2 → List ZxGate2
  | .ctrlZ α, acc =>
    if α.val = 0 then acc
    else match acc with
      | .ctrlZ β :: tl =>
        let s := fin9Add α β
        if s.val = 0 then tl else .ctrlZ s :: tl
      | _ => .ctrlZ α :: acc
  | .targetZ α, acc =>
    if α.val = 0 then acc
    else match acc with
      | .targetZ β :: tl =>
        let s := fin9Add α β
        if s.val = 0 then tl else .targetZ s :: tl
      | _ => .targetZ α :: acc
  | .gadget α, acc =>
    if α.val = 0 then acc
    else match acc with
      | .gadget β :: tl =>
        let s := fin9Add α β
        if s.val = 0 then tl else .gadget s :: tl
      | _ => .gadget α :: acc
  | .cnot, acc =>
    match acc with
    | .targetZ α :: .cnot :: .cnot :: tl =>
      if α.val = 0 then tl else .gadget α :: tl
    | .cnot :: .cnot :: tl => tl
    | _ => .cnot :: acc

/-- Single-pass sound associative ZX optimizer fusing adjacent spiders/phase-gadgets mod 9,
    dropping zero-phase identities, extracting `CNOT (I ⊗ Z(α)) CNOT^2 -> G(α)`, and cancelling `CNOT^3`. -/
def optZxProg2 : List ZxGate2 → List ZxGate2
  | [] => []
  | g :: rest => optZxCons g (optZxProg2 rest)

private theorem opCtrlZ3_zero (ψ : Fin 3 × Fin 3 → Ninth) :
    opCtrlZ3 ⟨0, by decide⟩ ψ = ψ := by
  funext ⟨a, b⟩
  dsimp only [opCtrlZ3]
  rw [zPhase9_zero]
  change (1 : Ninth) * ψ (a, b) = ψ (a, b)
  ring

private theorem opTargetZ3_zero (ψ : Fin 3 × Fin 3 → Ninth) :
    opTargetZ3 ⟨0, by decide⟩ ψ = ψ := by
  funext ⟨a, b⟩
  dsimp only [opTargetZ3]
  rw [zPhase9_zero]
  change (1 : Ninth) * ψ (a, b) = ψ (a, b)
  ring

private theorem opCtrlZ3_fusion (α β : Fin 9) (ψ : Fin 3 × Fin 3 → Ninth) :
    opCtrlZ3 α (opCtrlZ3 β ψ) = opCtrlZ3 (fin9Add α β) ψ := by
  funext ⟨a, b⟩
  dsimp only [opCtrlZ3]
  have hAssoc : Ninth.mul (zPhase9 α a) (Ninth.mul (zPhase9 β a) (ψ (a, b))) =
      Ninth.mul (Ninth.mul (zPhase9 α a) (zPhase9 β a)) (ψ (a, b)) := by
    change zPhase9 α a * (zPhase9 β a * ψ (a, b)) = (zPhase9 α a * zPhase9 β a) * ψ (a, b)
    ring
  rw [hAssoc, zPhase9_mul]

private theorem opTargetZ3_fusion (α β : Fin 9) (ψ : Fin 3 × Fin 3 → Ninth) :
    opTargetZ3 α (opTargetZ3 β ψ) = opTargetZ3 (fin9Add α β) ψ := by
  funext ⟨a, b⟩
  dsimp only [opTargetZ3]
  have hAssoc : Ninth.mul (zPhase9 α b) (Ninth.mul (zPhase9 β b) (ψ (a, b))) =
      Ninth.mul (Ninth.mul (zPhase9 α b) (zPhase9 β b)) (ψ (a, b)) := by
    change zPhase9 α b * (zPhase9 β b * ψ (a, b)) = (zPhase9 α b * zPhase9 β b) * ψ (a, b)
    ring
  rw [hAssoc, zPhase9_mul]

private theorem fin9_eq_zero_of_val {α : Fin 9} (h : α.val = 0) : α = ⟨0, by decide⟩ :=
  Fin.ext h

private theorem optZxCons_sound (g : ZxGate2) (acc : List ZxGate2) (ψ : Fin 3 × Fin 3 → Ninth) :
    evalZxProg2 (optZxCons g acc) ψ = evalZxGate2 g (evalZxProg2 acc ψ) := by
  cases g with
  | ctrlZ α =>
    unfold optZxCons
    by_cases h0 : α.val = 0
    · simp only [h0, ↓reduceIte, evalZxGate2]
      rw [fin9_eq_zero_of_val h0, opCtrlZ3_zero]
    · simp only [h0, ↓reduceIte]
      cases acc with
      | nil => rfl
      | cons hd tl =>
        cases hd with
        | ctrlZ β =>
          dsimp only
          split_ifs with hs
          · simp only [evalZxProg2, evalZxGate2]
            rw [opCtrlZ3_fusion, fin9_eq_zero_of_val hs, opCtrlZ3_zero]
          · simp only [evalZxProg2, evalZxGate2]
            rw [opCtrlZ3_fusion]
        | targetZ _ => rfl
        | gadget _ => rfl
        | cnot => rfl
  | targetZ α =>
    unfold optZxCons
    by_cases h0 : α.val = 0
    · simp only [h0, ↓reduceIte, evalZxGate2]
      rw [fin9_eq_zero_of_val h0, opTargetZ3_zero]
    · simp only [h0, ↓reduceIte]
      cases acc with
      | nil => rfl
      | cons hd tl =>
        cases hd with
        | targetZ β =>
          dsimp only
          split_ifs with hs
          · simp only [evalZxProg2, evalZxGate2]
            rw [opTargetZ3_fusion, fin9_eq_zero_of_val hs, opTargetZ3_zero]
          · simp only [evalZxProg2, evalZxGate2]
            rw [opTargetZ3_fusion]
        | ctrlZ _ => rfl
        | gadget _ => rfl
        | cnot => rfl
  | gadget α =>
    unfold optZxCons
    by_cases h0 : α.val = 0
    · simp only [h0, ↓reduceIte, evalZxGate2]
      rw [fin9_eq_zero_of_val h0, opPhaseGadget_zero]
    · simp only [h0, ↓reduceIte]
      cases acc with
      | nil => rfl
      | cons hd tl =>
        cases hd with
        | gadget β =>
          dsimp only
          split_ifs with hs
          · simp only [evalZxProg2, evalZxGate2]
            rw [opPhaseGadget_fusion, fin9_eq_zero_of_val hs, opPhaseGadget_zero]
          · simp only [evalZxProg2, evalZxGate2]
            rw [opPhaseGadget_fusion]
        | ctrlZ _ => rfl
        | targetZ _ => rfl
        | cnot => rfl
  | cnot =>
    unfold optZxCons
    cases acc with
    | nil => rfl
    | cons hd tl =>
      cases hd with
      | ctrlZ _ => rfl
      | gadget _ => rfl
      | targetZ α =>
        cases tl with
        | nil => rfl
        | cons g2 tl2 =>
          cases g2 with
          | cnot =>
            cases tl2 with
            | nil => rfl
            | cons g3 tl3 =>
              cases g3 with
              | cnot =>
                dsimp only
                split_ifs with h0
                · simp only [evalZxProg2, evalZxGate2]
                  change evalZxProg2 tl3 ψ = opPhaseGadget α (evalZxProg2 tl3 ψ)
                  rw [fin9_eq_zero_of_val h0, opPhaseGadget_zero]
                · rfl
              | ctrlZ _ => rfl
              | targetZ _ => rfl
              | gadget _ => rfl
          | ctrlZ _ => rfl
          | targetZ _ => rfl
          | gadget _ => rfl
      | cnot =>
        cases tl with
        | nil => rfl
        | cons g2 tl2 =>
          cases g2 with
          | cnot =>
            simp only [evalZxProg2, evalZxGate2]
            rw [opCnot3_cubed]
          | ctrlZ _ => rfl
          | targetZ _ => rfl
          | gadget _ => rfl

private theorem optZxProg2_sound (prog : List ZxGate2) :
    ∀ ψ : Fin 3 × Fin 3 → Ninth, evalZxProg2 (optZxProg2 prog) ψ = evalZxProg2 prog ψ := by
  induction prog with
  | nil => intro _; rfl
  | cons g rest ih =>
    intro ψ
    unfold optZxProg2
    rw [optZxCons_sound, ih ψ]
    rfl

private theorem t3_add_le (α β : Fin 9) :
    (if (fin9Add α β).val % 3 = 0 then 0 else 1) ≤
      (if α.val % 3 = 0 then 0 else 1) + (if β.val % 3 = 0 then 0 else 1) := by
  fin_cases α <;> fin_cases β <;> decide

private theorem optZxCons_t3_le (g : ZxGate2) (acc : List ZxGate2) :
    progT3Cost (optZxCons g acc) ≤ gateT3Cost g + progT3Cost acc := by
  cases g with
  | ctrlZ α =>
    unfold optZxCons
    by_cases h0 : α.val = 0
    · simp only [h0, ↓reduceIte]; omega
    · simp only [h0, ↓reduceIte]
      cases acc with
      | nil => exact le_refl _
      | cons hd tl =>
        cases hd with
        | ctrlZ β =>
          dsimp only
          split_ifs with hs
          · simp only [progT3Cost]; omega
          · have hle := t3_add_le α β
            simp only [progT3Cost, gateT3Cost]; omega
        | targetZ _ => exact le_refl _
        | gadget _ => exact le_refl _
        | cnot => exact le_refl _
  | targetZ α =>
    unfold optZxCons
    by_cases h0 : α.val = 0
    · simp only [h0, ↓reduceIte]; omega
    · simp only [h0, ↓reduceIte]
      cases acc with
      | nil => exact le_refl _
      | cons hd tl =>
        cases hd with
        | targetZ β =>
          dsimp only
          split_ifs with hs
          · simp only [progT3Cost]; omega
          · have hle := t3_add_le α β
            simp only [progT3Cost, gateT3Cost]; omega
        | ctrlZ _ => exact le_refl _
        | gadget _ => exact le_refl _
        | cnot => exact le_refl _
  | gadget α =>
    unfold optZxCons
    by_cases h0 : α.val = 0
    · simp only [h0, ↓reduceIte]; omega
    · simp only [h0, ↓reduceIte]
      cases acc with
      | nil => exact le_refl _
      | cons hd tl =>
        cases hd with
        | gadget β =>
          dsimp only
          split_ifs with hs
          · simp only [progT3Cost]; omega
          · have hle := t3_add_le α β
            simp only [progT3Cost, gateT3Cost]; omega
        | ctrlZ _ => exact le_refl _
        | targetZ _ => exact le_refl _
        | cnot => exact le_refl _
  | cnot =>
    unfold optZxCons
    cases acc with
    | nil => exact le_refl _
    | cons hd tl =>
      cases hd with
      | ctrlZ _ => exact le_refl _
      | gadget _ => exact le_refl _
      | targetZ α =>
        cases tl with
        | nil => exact le_refl _
        | cons g2 tl2 =>
          cases g2 with
          | cnot =>
            cases tl2 with
            | nil => exact le_refl _
            | cons g3 tl3 =>
              cases g3 with
              | cnot =>
                dsimp only
                split_ifs
                · simp only [progT3Cost, gateT3Cost]; omega
                · simp only [progT3Cost, gateT3Cost]; omega
              | ctrlZ _ => exact le_refl _
              | targetZ _ => exact le_refl _
              | gadget _ => exact le_refl _
          | ctrlZ _ => exact le_refl _
          | targetZ _ => exact le_refl _
          | gadget _ => exact le_refl _
      | cnot =>
        cases tl with
        | nil => exact le_refl _
        | cons g2 tl2 =>
          cases g2 with
          | cnot => simp only [progT3Cost, gateT3Cost]; omega
          | ctrlZ _ => exact le_refl _
          | targetZ _ => exact le_refl _
          | gadget _ => exact le_refl _

private theorem optZxProg2_t3_le (prog : List ZxGate2) :
    progT3Cost (optZxProg2 prog) ≤ progT3Cost prog := by
  induction prog with
  | nil => exact le_refl 0
  | cons g rest ih =>
    change progT3Cost (optZxCons g (optZxProg2 rest)) ≤ gateT3Cost g + progT3Cost rest
    exact le_trans (optZxCons_t3_le g (optZxProg2 rest)) (Nat.add_le_add_left ih (gateT3Cost g))

/-- **Headline Theorem 3 (`thm_ahin_qutrit_zx_phase_gadget_optimizer_exact`):**
    Exact zero-float `ℤ[ζ_9]` and `ℤ[ζ_9][1/6]` qutrit ZX optimizer soundness bridged to
    `Vibe.ReversibleInteractionNets3434`:
    1. Exact spider fusion (`Z_3(α) Z_3(β) = Z_3(α + β mod 9)`, `X_3(α) X_3(β) = X_3(α + β mod 9)`
       in `ℤ[ζ_9][1/6]`), Hadamard color-change, 3-wire Hopf disconnection `opMu3 ∘ opDelta3`,
       and 2-wire charge-conjugation antipode negative control (`opHopf2 = qutritAntipode ≠ qutritHopf3Target`).
    2. Exact entangling 2-qutrit target-wire phase-gadget algebra `opPhaseGadget α (opPhaseGadget β ψ) = opPhaseGadget (fin9Add α β) ψ`,
       exact 9-fold non-Clifford cancellation `G(1) G(2) G(6) = I_9`, target-wire non-commutativity
       `[I_3 ⊗ T_3, CNOT_3] ≠ 0`, and universal non-factorizability of `G(1)` over `ℤ[ζ_9]`.
    3. Exact optimizer semantic soundness `evalZxProg2 (optZxProg2 prog) ψ = evalZxProg2 prog ψ`,
       monotone non-increasing `T_3` cost `progT3Cost (optZxProg2 prog) ≤ progT3Cost prog`, and
       strict `T_3` elimination on `[G(1), G(2), G(6)]` (`2 → 0` non-Clifford `T_3` gates) and
       `[G(1), G(1), G(7)]` (`3 → 0` non-Clifford `T_3` gates, saving `33` L1 Golay magic states). -/
theorem thm_ahin_qutrit_zx_phase_gadget_optimizer_exact :
    ((∀ α β : Fin 9,
        Mat3Ninth.mul (zxZ3 α) (zxZ3 β) = zxZ3 (fin9Add α β) ∧
        Mat3Loc6.mul (zxX3Loc6 α) (zxX3Loc6 β) = zxX3Loc6 (fin9Add α β)) ∧
     (∀ ψ : Fin 3 → Ninth, opMu3 (opDelta3 ψ) = qutritHopf3Target ψ) ∧
     (∀ ψ : Fin 3 → Ninth, opHopf2 ψ = qutritAntipode ψ) ∧
     (∃ ψ : Fin 3 → Ninth, qutritAntipode ψ ≠ qutritHopf3Target ψ)) ∧
    ((∀ (α β : Fin 9) (ψ : Fin 3 × Fin 3 → Ninth),
        opPhaseGadget α (opPhaseGadget β ψ) = opPhaseGadget (fin9Add α β) ψ) ∧
     (∀ ψ : Fin 3 × Fin 3 → Ninth,
        opPhaseGadget ⟨1, by decide⟩ (opPhaseGadget ⟨2, by decide⟩ (opPhaseGadget ⟨6, by decide⟩ ψ)) = ψ) ∧
     (opTargetZ3 ⟨1, by decide⟩ (opCnot3 (ket2 ⟨1, by decide⟩ ⟨0, by decide⟩)) ≠
        opCnot3 (opTargetZ3 ⟨1, by decide⟩ (ket2 ⟨1, by decide⟩ ⟨0, by decide⟩))) ∧
     (¬ ∃ (f g : Fin 3 → Ninth), ∀ a b : Fin 3,
        zPhase9 ⟨1, by decide⟩ (qutritSub b a) = Ninth.mul (f a) (g b))) ∧
    ((∀ (prog : List ZxGate2) (ψ : Fin 3 × Fin 3 → Ninth),
        evalZxProg2 (optZxProg2 prog) ψ = evalZxProg2 prog ψ ∧
        progT3Cost (optZxProg2 prog) ≤ progT3Cost prog) ∧
     (optZxProg2 [.gadget ⟨1, by decide⟩, .gadget ⟨2, by decide⟩, .gadget ⟨6, by decide⟩] = [] ∧
      progT3Cost [.gadget ⟨1, by decide⟩, .gadget ⟨2, by decide⟩, .gadget ⟨6, by decide⟩] = 2 ∧
      progT3Cost [.gadget ⟨1, by decide⟩, .gadget ⟨1, by decide⟩, .gadget ⟨7, by decide⟩] = 3 ∧
      progT3Cost (optZxProg2 [.gadget ⟨1, by decide⟩, .gadget ⟨1, by decide⟩, .gadget ⟨7, by decide⟩]) = 0)) := by
  refine ⟨?_, ?_, ?_⟩
  · exact ⟨fun α β => ⟨thm_rin_qutrit_zx_spider_algebra_over_ninth.1 α β,
                       (thm_rin_qutrit_zx_spider_algebra_over_ninth.2.2.1 α β).2⟩,
           thm_rin_qutrit_zx_spider_algebra_over_ninth.2.2.2.2.1.2.1,
           thm_rin_qutrit_zx_spider_algebra_over_ninth.2.2.2.2.1.2.2.1,
           thm_rin_qutrit_zx_spider_algebra_over_ninth.2.2.2.2.1.2.2.2.2⟩
  · exact ⟨opPhaseGadget_fusion, opPhaseGadget_1_2_6_cancel,
           opTargetZ3_cnot3_noncommute, opPhaseGadget_non_factorizable⟩
  · exact ⟨fun prog ψ => ⟨optZxProg2_sound prog ψ, optZxProg2_t3_le prog⟩,
           by decide⟩


/-! ## Section 4: Hierarchical Bennett Pebbling & `WakeSink` Space Reclamation -/

/-- Bennett compute-copy-uncompute on a coupled `(ReversibleMachine, Int)` register pair:
    executes `sched` forward, XOR/adds the pure scalar readout `readOut` into the output register,
    and rewinds all `sched.length` wake records cleanly to reclaim every intermediate wake cell. -/
def bennettExecute (readOut : Net → Int) (sched : List MachineAction)
    (state : ReversibleMachine × Int) : ReversibleMachine × Int :=
  let S := state.1
  let out := state.2
  let Sfwd := fwdRun sched S
  let res := readOut Sfwd.net
  (revRun sched.length Sfwd, out + res)

/-- Exact two-sided inverse of `bennettExecute` on valid machine states. -/
def bennettInverse (readOut : Net → Int) (sched : List MachineAction)
    (state : ReversibleMachine × Int) : ReversibleMachine × Int :=
  let S := state.1
  let out := state.2
  let Sfwd := fwdRun sched S
  let res := readOut Sfwd.net
  (revRun sched.length Sfwd, out - res)

/-- Atomic reversible Bennett pebble-game action: place or uncompute stage `s -> s + 1`. -/
inductive PebbleOp where
  | place (stage : Nat)
  | remove (stage : Nat)
  deriving DecidableEq, Repr

mutual
/-- Recursive 2-way `k`-level Bennett forward pebbling schedule over `2^k` stages. -/
def bennettPebbleOps : Nat → Nat → List PebbleOp
  | 0, start => [.place start]
  | lvl + 1, start =>
    let half := 2 ^ lvl
    bennettPebbleOps lvl start ++
    bennettPebbleOps lvl (start + half) ++
    bennettUnpebbleOps lvl start

/-- Recursive 2-way `k`-level Bennett reverse unpebbling schedule over `2^k` stages. -/
def bennettUnpebbleOps : Nat → Nat → List PebbleOp
  | 0, start => [.remove start]
  | lvl + 1, start =>
    let half := 2 ^ lvl
    bennettPebbleOps lvl start ++
    bennettUnpebbleOps lvl (start + half) ++
    bennettUnpebbleOps lvl start
end

/-- Live state of the reversible pebble game: active intermediate pebbles (`Finset Nat`),
    maximum simultaneous pebble count observed so far, and strict precondition validity flag. -/
structure PebbleState where
  active : Finset Nat
  peak : Nat
  valid : Bool
  deriving DecidableEq

/-- Single reversible pebble transition enforcing strict Bennett preconditions:
    - `place s` requires input `s = 0 ∨ s ∈ active` and target `s + 1 ∉ active`.
    - `remove s` requires input `s = 0 ∨ s ∈ active` and target `s + 1 ∈ active`. -/
def stepPebbleOp (st : PebbleState) : PebbleOp → PebbleState
  | .place s =>
    let preOk := decide (s = 0 ∨ s ∈ st.active) && decide (s + 1 ∉ st.active)
    let act' := insert (s + 1) st.active
    ⟨act', max st.peak act'.card, st.valid && preOk⟩
  | .remove s =>
    let preOk := decide (s = 0 ∨ s ∈ st.active) && decide (s + 1 ∈ st.active)
    let act' := st.active.erase (s + 1)
    ⟨act', st.peak, st.valid && preOk⟩

/-- Execute an entire schedule of reversible pebble operations left-to-right. -/
def runPebbleOps (ops : List PebbleOp) (st : PebbleState) : PebbleState :=
  ops.foldl stepPebbleOp st

/-- Exact peak intermediate checkpoint count measured by executing the full `k`-level Bennett
    pebble + unpebble schedule on `2^k` stages from empty active set `∅`. -/
def bennettPeakCheckpoints (k : Nat) : Nat :=
  (runPebbleOps (bennettPebbleOps k 0 ++ bennettUnpebbleOps k 0) ⟨∅, 0, true⟩).peak

/-- Exact forward pebble step count measured from the generated `k`-level schedule. -/
def bennettTotalPebbleSteps (k : Nat) : Nat :=
  (bennettPebbleOps k 0).length

private theorem runPebbleOps_append (ops1 ops2 : List PebbleOp) (st : PebbleState) :
    runPebbleOps (ops1 ++ ops2) st = runPebbleOps ops2 (runPebbleOps ops1 st) :=
  List.foldl_append

private theorem bennettOps_length :
    ∀ k start : Nat,
      (bennettPebbleOps k start).length = 3 ^ k ∧
      (bennettUnpebbleOps k start).length = 3 ^ k
  | 0, _ => ⟨rfl, rfl⟩
  | k + 1, start => by
    have ih1 := bennettOps_length k start
    have ih2 := bennettOps_length k (start + 2 ^ k)
    simp only [bennettPebbleOps, bennettUnpebbleOps, List.length_append, ih1.1, ih1.2, ih2.1, ih2.2]
    rw [Nat.pow_succ]
    constructor <;> omega

private theorem bennettOps_exec_spec :
    ∀ (k : Nat) (start p : Nat) (bg : Finset Nat),
      (start = 0 ∨ start ∈ bg) →
      (∀ x ∈ bg, ¬ (start < x ∧ x ≤ start + 2 ^ k)) →
      (runPebbleOps (bennettPebbleOps k start) ⟨bg, p, true⟩ =
        ⟨insert (start + 2 ^ k) bg, max p (bg.card + k + 1), true⟩) ∧
      (bg.card + 1 ≤ p →
        runPebbleOps (bennettUnpebbleOps k start) ⟨insert (start + 2 ^ k) bg, p, true⟩ =
        ⟨bg, max p (bg.card + k + 1), true⟩)
  | 0, start, p, bg, hStart, hDisj => by
    have hNotMem : start + 1 ∉ bg := by
      intro hIn
      exact hDisj (start + 1) hIn ⟨by omega, by simp⟩
    have hCardIns : (insert (start + 1) bg).card = bg.card + 1 :=
      Finset.card_insert_of_notMem hNotMem
    have hStartIns : start = 0 ∨ start ∈ insert (start + 1) bg :=
      hStart.imp id (fun h => Finset.mem_insert_of_mem h)
    constructor
    · simp only [bennettPebbleOps, runPebbleOps, List.foldl_cons, List.foldl_nil, stepPebbleOp,
                 Nat.pow_zero, hCardIns, hStart, hNotMem, not_false_eq_true, decide_true, Bool.and_self,
                 Nat.add_zero]
    · intro hP
      simp only [bennettUnpebbleOps, runPebbleOps, List.foldl_cons, List.foldl_nil, stepPebbleOp,
                 Nat.pow_zero, hStartIns, Finset.mem_insert_self, decide_true, Bool.and_self,
                 Finset.erase_insert hNotMem]
      have hMax : max p (bg.card + 0 + 1) = p := by omega
      rw [hMax]
  | k + 1, start, p, bg, hStart, hDisj => by
    set half := 2 ^ k
    have hPow2 : 2 ^ (k + 1) = half + half := by
      dsimp only [half]; rw [Nat.pow_succ]; omega
    have hHalfPos : 1 ≤ half := Nat.one_le_pow k 2 (by decide)
    have hDisjL : ∀ x ∈ bg, ¬ (start < x ∧ x ≤ start + half) := by
      intro x hx ⟨h1, h2⟩
      exact hDisj x hx ⟨h1, by omega⟩
    have hNotMid : start + half ∉ bg := by
      intro hIn; exact hDisjL (start + half) hIn ⟨by omega, by omega⟩
    have hNotEnd : start + 2 ^ (k + 1) ∉ bg := by
      intro hIn; exact hDisj (start + 2 ^ (k + 1)) hIn ⟨by omega, by omega⟩
    have hCardMid : (insert (start + half) bg).card = bg.card + 1 :=
      Finset.card_insert_of_notMem hNotMid
    have hCardEnd : (insert (start + 2 ^ (k + 1)) bg).card = bg.card + 1 :=
      Finset.card_insert_of_notMem hNotEnd
    have hDisjR : ∀ x ∈ insert (start + half) bg, ¬ (start + half < x ∧ x ≤ start + half + half) := by
      intro x hx ⟨h1, h2⟩
      rcases Finset.mem_insert.mp hx with rfl | hbg
      · omega
      · exact hDisj x hbg ⟨by omega, by omega⟩
    have hDisjEndL : ∀ x ∈ insert (start + 2 ^ (k + 1)) bg, ¬ (start < x ∧ x ≤ start + half) := by
      intro x hx ⟨h1, h2⟩
      rcases Finset.mem_insert.mp hx with rfl | hbg
      · omega
      · exact hDisjL x hbg ⟨h1, h2⟩
    have hStartEnd : start = 0 ∨ start ∈ insert (start + 2 ^ (k + 1)) bg :=
      hStart.imp id (fun h => Finset.mem_insert_of_mem h)
    have hStartMid : start + half = 0 ∨ start + half ∈ insert (start + half) bg :=
      Or.inr (Finset.mem_insert_self _ _)
    have hEndEq : start + half + half = start + 2 ^ (k + 1) := by omega
    constructor
    · -- Forward `bennettPebbleOps (k + 1) start`
      simp only [bennettPebbleOps, runPebbleOps_append]
      have h1 := (bennettOps_exec_spec k start p bg hStart hDisjL).1
      rw [h1]
      set p1 := max p (bg.card + k + 1)
      have h2 := (bennettOps_exec_spec k (start + half) p1 (insert (start + half) bg) hStartMid hDisjR).1
      rw [h2, hCardMid, hEndEq, Finset.insert_comm]
      set p2 := max p1 (bg.card + 1 + k + 1)
      have hP2 : (insert (start + 2 ^ (k + 1)) bg).card + 1 ≤ p2 := by
        rw [hCardEnd]; dsimp only [p2, p1]; omega
      have h3 := (bennettOps_exec_spec k start p2 (insert (start + 2 ^ (k + 1)) bg) hStartEnd hDisjEndL).2 hP2
      rw [h3, hCardEnd]
      have hPeakEq : max p2 (bg.card + 1 + k + 1) = max p (bg.card + (k + 1) + 1) := by
        dsimp only [p2, p1]; omega
      rw [hPeakEq]
    · -- Reverse `bennettUnpebbleOps (k + 1) start`
      intro hP
      simp only [bennettUnpebbleOps, runPebbleOps_append]
      have h1 := (bennettOps_exec_spec k start p (insert (start + 2 ^ (k + 1)) bg) hStartEnd hDisjEndL).1
      rw [h1, hCardEnd, Finset.insert_comm]
      set p1 := max p (bg.card + 1 + k + 1)
      have hP1 : (insert (start + half) bg).card + 1 ≤ p1 := by
        rw [hCardMid]; dsimp only [p1]; omega
      have h2 := (bennettOps_exec_spec k (start + half) p1 (insert (start + half) bg) hStartMid hDisjR).2 hP1
      rw [← hEndEq]
      rw [h2, hCardMid]
      set p2 := max p1 (bg.card + 1 + k + 1)
      have hP2 : bg.card + 1 ≤ p2 := by dsimp only [p2, p1]; omega
      have h3 := (bennettOps_exec_spec k start p2 bg hStart hDisjL).2 hP2
      rw [h3]
      have hPeakEq : max p2 (bg.card + k + 1) = max p (bg.card + (k + 1) + 1) := by
        dsimp only [p2, p1]; omega
      rw [hPeakEq]

private theorem bennettFullRun_spec (k : Nat) :
    runPebbleOps (bennettPebbleOps k 0 ++ bennettUnpebbleOps k 0) ⟨∅, 0, true⟩ =
      ⟨∅, k + 1, true⟩ := by
  rw [runPebbleOps_append]
  have hStart : (0 : Nat) = 0 ∨ (0 : Nat) ∈ (∅ : Finset Nat) := Or.inl rfl
  have hDisj : ∀ x ∈ (∅ : Finset Nat), ¬ (0 < x ∧ x ≤ 0 + 2 ^ k) := fun _ hx => by cases hx
  have h1 := (bennettOps_exec_spec k 0 0 ∅ hStart hDisj).1
  rw [h1]
  have hP : (∅ : Finset Nat).card + 1 ≤ max 0 ((∅ : Finset Nat).card + k + 1) := by simp
  have h2 := (bennettOps_exec_spec k 0 (max 0 ((∅ : Finset Nat).card + k + 1)) ∅ hStart hDisj).2 hP
  rw [h2]
  simp only [Finset.card_empty, Nat.zero_add]
  have hM : max (max 0 (k + 1)) (k + 1) = k + 1 := by omega
  rw [hM]

private theorem bennettPeakCheckpoints_eq (k : Nat) :
    bennettPeakCheckpoints k = k + 1 := by
  unfold bennettPeakCheckpoints
  rw [bennettFullRun_spec k]

private theorem bennettTotalPebbleSteps_eq_pow3 (k : Nat) :
    bennettTotalPebbleSteps k = 3 ^ k :=
  (bennettOps_length k 0).1

private theorem bennettPeak_lt_naive : ∀ k : Nat, 3 ≤ k → bennettPeakCheckpoints k < 2 ^ k
  | 0, h => by omega
  | 1, h => by omega
  | 2, h => by omega
  | 3, _ => by
    rw [bennettPeakCheckpoints_eq 3]
    decide
  | k + 4, _ => by
    have ih := bennettPeak_lt_naive (k + 3) (by omega)
    rw [bennettPeakCheckpoints_eq (k + 3)] at ih
    rw [bennettPeakCheckpoints_eq (k + 4)]
    have hPow : 2 ^ (k + 4) = 2 * 2 ^ (k + 3) := by rw [Nat.pow_succ]; ring
    omega

/-- **Headline Theorem 4 (`thm_ahin_bennett_pebbling_wake_reclamation_bijective`):**
    Bridged directly to `Vibe.ReversibleInteractionNets3434` and `Vibe.CuspGrowth`:
    1. Exact zero-residual wake reclamation: for EVERY valid `ReversibleMachine` `S`, EVERY valid
       schedule `sched`, EVERY readout `readOut : Net → Int`, and EVERY output register `out : Int`,
       `(bennettExecute readOut sched (S, out)).1 = S`, leaving `0` net wake cells (`wake.length`
       unchanged and every intermediate outward cusp record reclaimed) while storing `out + readOut (fwdRun sched S).net`.
    2. Exact two-sided bijectivity: `bennettInverse` is BOTH a left inverse and a right inverse of
       `bennettExecute` on every valid state `(S, out)`.
    3. Exact executable recursive Bennett pebbling invariant (proved by induction over live `runPebbleOps`
       execution, NOT hardcoded): for EVERY `k`, running `bennettPebbleOps k 0 ++ bennettUnpebbleOps k 0`
       satisfies EVERY pebble precondition (`valid = true`), ends with `0` residual pebbles (`active = ∅`),
       achieves exact peak `bennettPeakCheckpoints k = k + 1` in `bennettTotalPebbleSteps k = 3^k`
       forward stages (`3^k` reverse stages), and beats naive `2^k` linear space (`k + 1 < 2^k`) for
       every `k ≥ 3`, inside unconditional `{3,4,3,4}` cusp headroom `18^D ≤ Vibe.cuspShell D`. -/
theorem thm_ahin_bennett_pebbling_wake_reclamation_bijective :
    (∀ (readOut : Net → Int) (sched : List MachineAction) (S : ReversibleMachine) (out : Int),
      ValidNet S.net → ValidSchedule sched S →
      (bennettExecute readOut sched (S, out)).1 = S ∧
      (bennettExecute readOut sched (S, out)).1.wake.length = S.wake.length ∧
      (bennettExecute readOut sched (S, out)).2 = out + readOut (fwdRun sched S).net ∧
      bennettInverse readOut sched (bennettExecute readOut sched (S, out)) = (S, out) ∧
      bennettExecute readOut sched (bennettInverse readOut sched (S, out)) = (S, out)) ∧
    (∀ k : Nat,
      runPebbleOps (bennettPebbleOps k 0 ++ bennettUnpebbleOps k 0) ⟨∅, 0, true⟩ = ⟨∅, k + 1, true⟩ ∧
      bennettPeakCheckpoints k = k + 1 ∧
      bennettTotalPebbleSteps k = 3 ^ k ∧
      (bennettUnpebbleOps k 0).length = 3 ^ k ∧
      (3 ≤ k → bennettPeakCheckpoints k < 2 ^ k)) ∧
    (∀ D : Nat, 18 ^ D ≤ Vibe.cuspShell D) := by
  refine ⟨?_, ?_, Vibe.thm_unconditional_cusp_shell_exp⟩
  · intro readOut sched S out hValid hSched
    have hRew : revRun sched.length (fwdRun sched S) = S :=
      thm_rin_reversible_wake_bijection_and_multistep_rewind.2.2.1 sched S hValid hSched
    refine ⟨?_, ?_, rfl, ?_, ?_⟩
    · dsimp only [bennettExecute]; exact hRew
    · dsimp only [bennettExecute]; rw [hRew]
    · dsimp only [bennettInverse, bennettExecute]
      rw [hRew]
      exact Prod.ext hRew (by omega)
    · dsimp only [bennettExecute, bennettInverse]
      rw [hRew]
      exact Prod.ext hRew (by omega)
  · intro k
    exact ⟨bennettFullRun_spec k, bennettPeakCheckpoints_eq k, bennettTotalPebbleSteps_eq_pow3 k,
           (bennettOps_length k 0).2, bennettPeak_lt_naive k⟩


/-! ## Section 5: Bounded Local 24-Port Cellular-Automaton Interaction-Combinator Fragment -/

/-- Six discrete local packet states on each port of a 24-port `{3,4,3,4}` dock:
    `0 = Empty, 1 = CON, 2 = DUP, 3 = ERA, 4 = WakeCON, 5 = WakeDUP`. -/
abbrev Packet6 := Fin 6

/-- One 6-port 3-bank collision lane `(p0, q0, x1, y1, x2, y2)` inside a 24-port dock
    (1 antipodal pair per 16-cell bank; 4 disjoint lanes partition all 24 ports). -/
structure LaneState where
  p0 : Packet6
  q0 : Packet6
  x1 : Packet6
  y1 : Packet6
  x2 : Packet6
  y2 : Packet6
  deriving DecidableEq, Repr

/-- Full 24-port dock state partitioned across 4 disjoint 6-port 3-bank lanes (`4 × 6 = 24`). -/
abbrev Dock24State := Fin 4 → LaneState

/-- Exact bijective local interaction-combinator collision rule on a 6-port lane:
    implements `CON⋈CON`, `DUP⋈DUP`, `CON⋈DUP`, `ERA⋈CON`, `ERA⋈DUP` plus free `SWAP`. -/
def collideLane (s : LaneState) : LaneState :=
  match s.p0.val, s.q0.val with
  | 1, 1 => ⟨⟨4, by decide⟩, ⟨4, by decide⟩, s.y1, s.x1, s.y2, s.x2⟩
  | 4, 4 => ⟨⟨1, by decide⟩, ⟨1, by decide⟩, s.y1, s.x1, s.y2, s.x2⟩
  | 2, 2 => ⟨⟨5, by decide⟩, ⟨5, by decide⟩, s.y1, s.x1, s.y2, s.x2⟩
  | 5, 5 => ⟨⟨2, by decide⟩, ⟨2, by decide⟩, s.y1, s.x1, s.y2, s.x2⟩
  | 1, 2 => ⟨⟨2, by decide⟩, ⟨1, by decide⟩, s.x2, s.y1, s.x1, s.y2⟩
  | 2, 1 => ⟨⟨1, by decide⟩, ⟨2, by decide⟩, s.x2, s.y1, s.x1, s.y2⟩
  | 3, 1 => ⟨⟨3, by decide⟩, ⟨4, by decide⟩, s.x1, s.y1, s.x2, s.y2⟩
  | 3, 4 => ⟨⟨3, by decide⟩, ⟨1, by decide⟩, s.x1, s.y1, s.x2, s.y2⟩
  | 1, 3 => ⟨⟨4, by decide⟩, ⟨3, by decide⟩, s.x1, s.y1, s.x2, s.y2⟩
  | 4, 3 => ⟨⟨1, by decide⟩, ⟨3, by decide⟩, s.x1, s.y1, s.x2, s.y2⟩
  | 3, 2 => ⟨⟨3, by decide⟩, ⟨5, by decide⟩, s.x1, s.y1, s.x2, s.y2⟩
  | 3, 5 => ⟨⟨3, by decide⟩, ⟨2, by decide⟩, s.x1, s.y1, s.x2, s.y2⟩
  | 2, 3 => ⟨⟨5, by decide⟩, ⟨3, by decide⟩, s.x1, s.y1, s.x2, s.y2⟩
  | 5, 3 => ⟨⟨2, by decide⟩, ⟨3, by decide⟩, s.x1, s.y1, s.x2, s.y2⟩
  | _, _ => ⟨s.q0, s.p0, s.y1, s.x1, s.y2, s.x2⟩

/-- Local 24-port dock collision applying `collideLane` independently to all 4 lanes. -/
def collideDock24 (d : Dock24State) : Dock24State :=
  fun lane => collideLane (d lane)

/-- Packet indicator weight for exact local port-count conservation laws. -/
def pktIndicator (pred : Packet6 → Bool) (p : Packet6) : Nat :=
  if pred p then 1 else 0

/-- Total lane count of packets matching predicate `pred`. -/
def laneCount (pred : Packet6 → Bool) (s : LaneState) : Nat :=
  pktIndicator pred s.p0 + pktIndicator pred s.q0 +
  pktIndicator pred s.x1 + pktIndicator pred s.y1 +
  pktIndicator pred s.x2 + pktIndicator pred s.y2

def isNonEmptyPkt (p : Packet6) : Bool := decide (p.val ≠ 0)
def isConFamilyPkt (p : Packet6) : Bool := decide (p.val = 1 ∨ p.val = 4)
def isDupFamilyPkt (p : Packet6) : Bool := decide (p.val = 2 ∨ p.val = 5)
def isEraPkt (p : Packet6) : Bool := decide (p.val = 3)

private theorem collideLane_invol (s : LaneState) :
    collideLane (collideLane s) = s := by
  rcases s with ⟨p0, q0, x1, y1, x2, y2⟩
  fin_cases p0 <;> fin_cases q0 <;> rfl

private theorem collideLane_conserves (pred : Packet6 → Bool)
    (h14 : pred ⟨1, by decide⟩ = pred ⟨4, by decide⟩)
    (h25 : pred ⟨2, by decide⟩ = pred ⟨5, by decide⟩)
    (s : LaneState) :
    laneCount pred (collideLane s) = laneCount pred s := by
  rcases s with ⟨p0, q0, x1, y1, x2, y2⟩
  fin_cases p0 <;> fin_cases q0 <;>
    simp only [collideLane, laneCount, pktIndicator, h14, h25] <;> omega

/-- Global coupled CA forward beat `transport ∘ collideAll` over any finite dock network `Fin N`. -/
def caForwardBeat {N : Nat} (transport : (Fin N → Dock24State) → (Fin N → Dock24State))
    (net : Fin N → Dock24State) : Fin N → Dock24State :=
  transport (fun u => collideDock24 (net u))

/-- Global coupled CA reverse beat `collideAll ∘ transport` over any finite dock network `Fin N`. -/
def caReverseBeat {N : Nat} (transport : (Fin N → Dock24State) → (Fin N → Dock24State))
    (net : Fin N → Dock24State) : Fin N → Dock24State :=
  fun u => collideDock24 (transport net u)

/-- **Headline Theorem 5 (`thm_ahin_local_24port_combinator_packet_reversibility`):**
    Exact reversibility and local port-count conservation of the bounded local 24-port
    cellular-automaton interaction-combinator fragment (`4 × 6-port` 3-bank lanes per 24-cell dock):
    1. Exact local involution: `collideLane (collideLane s) = s` for every `s : LaneState` and
       `collideDock24 (collideDock24 d) = d` for every `d : Dock24State`.
    2. Exact global CA bijectivity: for EVERY finite network size `N` and EVERY involutive portal
       transport map `transport` (`transport (transport x) = x`), `caReverseBeat transport` is
       both left and right inverse of `caForwardBeat transport`.
    3. Exact local conservation laws on every lane: `collideLane` strictly conserves total non-empty
       packet count, `CON + WakeCON` family count, `DUP + WakeDUP` family count, and `ERA` count.
    4. Active interaction non-triviality: `CON⋈CON`, `DUP⋈DUP`, `CON⋈DUP`, and `ERA⋈CON` collisions
       act strictly non-trivially (`collideLane s ≠ s`) on their respective active patterns. -/
theorem thm_ahin_local_24port_combinator_packet_reversibility :
    ((∀ s : LaneState, collideLane (collideLane s) = s) ∧
     (∀ d : Dock24State, collideDock24 (collideDock24 d) = d)) ∧
    (∀ (N : Nat) (transport : (Fin N → Dock24State) → (Fin N → Dock24State)),
      (∀ x, transport (transport x) = x) →
      ∀ net : Fin N → Dock24State,
        caReverseBeat transport (caForwardBeat transport net) = net ∧
        caForwardBeat transport (caReverseBeat transport net) = net) ∧
    (∀ s : LaneState,
      laneCount isNonEmptyPkt (collideLane s) = laneCount isNonEmptyPkt s ∧
      laneCount isConFamilyPkt (collideLane s) = laneCount isConFamilyPkt s ∧
      laneCount isDupFamilyPkt (collideLane s) = laneCount isDupFamilyPkt s ∧
      laneCount isEraPkt (collideLane s) = laneCount isEraPkt s) ∧
    (collideLane ⟨⟨1, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩⟩ ≠
       ⟨⟨1, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩⟩ ∧
     collideLane ⟨⟨2, by decide⟩, ⟨2, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩⟩ ≠
       ⟨⟨2, by decide⟩, ⟨2, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩⟩ ∧
     collideLane ⟨⟨1, by decide⟩, ⟨2, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩⟩ ≠
       ⟨⟨1, by decide⟩, ⟨2, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩⟩ ∧
     collideLane ⟨⟨3, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩⟩ ≠
       ⟨⟨3, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩⟩) := by
  have hDockInvol : ∀ d : Dock24State, collideDock24 (collideDock24 d) = d := by
    intro d; funext lane; exact collideLane_invol (d lane)
  refine ⟨⟨collideLane_invol, hDockInvol⟩, ?_, ?_, by decide⟩
  · intro N transport hTrans net
    constructor
    · funext u
      unfold caReverseBeat caForwardBeat
      rw [hTrans]
      exact hDockInvol (net u)
    · unfold caForwardBeat caReverseBeat
      have hFun : (fun u => collideDock24 (collideDock24 (transport net u))) = transport net := by
        funext u; exact hDockInvol (transport net u)
      rw [hFun, hTrans]
  · intro s
    exact ⟨collideLane_conserves isNonEmptyPkt rfl rfl s,
           collideLane_conserves isConFamilyPkt rfl rfl s,
           collideLane_conserves isDupFamilyPkt rfl rfl s,
           collideLane_conserves isEraPkt rfl rfl s⟩

end AssociativeHyperbolicInteractionNet
end Vibe

end
