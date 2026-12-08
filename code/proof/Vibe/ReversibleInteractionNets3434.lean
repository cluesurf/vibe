module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Algebra
public import Vibe.CuspGrowth
public import Vibe.Fock.Ring
public import Vibe.RACGCartierFoataBijectionAndCensus
public import Vibe.HyperbolicTreeOfKnowledge
public import Vibe.CyclotomicQutritUniversalGatesAndSurgery
public import Vibe.LatticeQuantizationAndHyperbolicCrypto

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Reversible Hyperbolic Interaction Nets on `{3,4,3,4}`

Scope: Complete typed half-edge port-map interaction combinators (`CON`, `DUP L`, `SUP L`, `ERA`)
with canonical deterministic site-indexed fresh node allocation, unconditional 1-step strong
diamond confluence across all rule classes including shared auxiliary wires and 4-node `K_{2,2}`
commutations, multi-step Church-Rosser confluence, unique normal forms, and exact step-count
invariance; exact 1-hop dilation `K_{2,2}` commuting-square embedding across all `96` 24-cell
and `60` downward cross-bank commuting facet pairs of `W(Γ_24)` bridged to
`Vibe.RACGCartierFoataBijectionAndCensus`, `Vibe.CuspGrowth`, and
`Vibe.HyperbolicTreeOfKnowledge`; exact left-inverse reversible `(Net, CoxeterPos, WakeSink)`
forward/reverse step with canonical action recovery on every reachable post-state and `T`-step
rewind across all 5 interaction-combinator rule classes (coupling 4-node commutation spawns
directly to `K_{2,2}` commuting squares in `S.loc`) plus 1-hop Coxeter placement (`coxeterMove`),
paired with a `ValidNet`-certified closed-box non-injectivity witness (`ERA ⋈ CON` vs `ERA ⋈ DUP 0`)
whose reversible `fwdStep` post-states remain strictly separated, and `18^D <= cuspShell D` wake
headroom; exact `ℤ[ζ_9]` and `ℤ[ζ_9][1/6]` qutrit ZX-spider algebra (`Z_3(α)`, `X_3(β)`, spider
fusion, Hadamard color-change, genuinely composed linear operators `opMu`, `opDelta`, `opDelta2`,
`opSwap23`, `opMu2`, `opDelta3`, `opMu3`, `opHopf2`, `qutritAntipode` for `CON-DUP` bialgebra,
3-wire qutrit Hopf disconnection vs 2-wire charge-conjugation antipode negative control, and
non-Clifford `T_3 = Z_3(1)` preservation); and optimal labeled λ-calculus β-duplication
(`APP-LAM`, `DUP-SUP`, `APP-SUP`, `DUP-LAM`) with a `ValidNet`-certified Church `2^2 = 4`
`RedStar 14` + `IsNormalForm` + 11-wire readout witness plus lock-free maximal disjoint redex
wave permutation invariance.
Does not prove: Dilation-1 embedding of `K_{2,2}` 4-cycles inside any single-bank tree subgroup
`<S_6>`, O(T) garbage-tape speedup from negative curvature alone (isolated instead to the `> 17/18`
Cheeger boundary export floor, `60` downward commuting squares per 24-cell, and `>= 18^D` cusp
headroom), supercombinator `REF` unfolding inside Lean's `MachineAction` (verified instead in the
executable TS/Rust simulators while Lean formalizes the 5 interaction-combinator rule classes plus
1-hop Coxeter placement), physical silicon routing or thermodynamic heat dissipation below
Landauer's `ln 2` bound, or compilation of arbitrary untyped interaction nets directly into the
bare microscopic beat `U`.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of five unconditional Grade-A headline theorems:

1. `Vibe.ReversibleInteractionNets3434.thm_rin_typed_half_edge_full_diamond_and_church_rosser`
2. `Vibe.ReversibleInteractionNets3434.thm_rin_commuting_square_k22_and_three_bank_embedding`
3. `Vibe.ReversibleInteractionNets3434.thm_rin_reversible_wake_bijection_and_multistep_rewind`
4. `Vibe.ReversibleInteractionNets3434.thm_rin_qutrit_zx_spider_algebra_over_ninth`
5. `Vibe.ReversibleInteractionNets3434.thm_rin_optimal_beta_duplication_and_lockfree_wave_equivalence`

Zero `sorry`, zero custom `axiom`, zero `native_decide`, zero `open Classical`, zero `unsafe`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ReversibleInteractionNets3434

open Vibe.LatticeQuantizationAndHyperbolicCrypto
open Vibe.RACGCartierFoataBijectionAndCensus
open Vibe.HyperbolicTreeOfKnowledge
open Vibe.CyclotomicQutritUniversalGatesAndSurgery

/-! ## Section 1: Full Typed Half-Edge Interaction Nets, Site-Indexed Freshness & Strong Diamond -/

/-- Labeled interaction combinator agent kinds (`CON`, `DUP L`, `SUP L`, `ERA`). -/
inductive AgentKind where
  | con
  | dup (label : Nat)
  | sup (label : Nat)
  | era
  deriving DecidableEq, Repr

/-- Canonical deterministic site-indexed node identifier supporting collision-free parallel
    4-node fresh allocation without any global mutable counter. -/
inductive NodeId where
  | base (id : Nat)
  | spawn (lo hi : NodeId) (slot : Fin 4)
  deriving DecidableEq, Repr

/-- Half-edge wire endpoints: real node ports (`slot 0` principal, `1..2` auxiliary),
    paired idle shadow endpoints for fresh/inactive slots, active external boundary interface ports,
    and paired non-live external boundary shadow endpoints (preserving parity closure of
    `IsLiveEndpoint` for nets with odd external arity such as single-root λ-calculus nets). -/
inductive WireEnd where
  | port (node : NodeId) (slot : Fin 3)
  | idle (node : NodeId) (slot : Fin 3)
  | ext (idx : Nat)
  | extShadow (idx : Nat)
  deriving DecidableEq, Repr

/-- Lifecycle status of every canonical node address. -/
inductive NodeStatus where
  | fresh
  | live (kind : AgentKind)
  | retired
  deriving DecidableEq, Repr

/-- Active-port predicate: binary combinators use all 3 ports; `ERA` uses only principal port `0`. -/
def portActive : AgentKind → Fin 3 → Bool
  | .era, s => decide (s.val = 0)
  | .con, _ => true
  | .dup _, _ => true
  | .sup _, _ => true

/-- Structural spawn depth of a canonical `NodeId`. -/
def nodeDepth : NodeId → Nat
  | .base _ => 0
  | .spawn lo hi _ => max (nodeDepth lo) (nodeDepth hi) + 1

/-- Strict structural ancestor relation: `Contains t x` means `t` appears strictly inside `x`. -/
def Contains (t : NodeId) : NodeId → Prop
  | .base _ => False
  | .spawn lo hi _ => t = lo ∨ t = hi ∨ Contains t lo ∨ Contains t hi

private theorem contains_depth {t x : NodeId} (h : Contains t x) :
    nodeDepth t < nodeDepth x := by
  induction x with
  | base _ => cases h
  | spawn lo hi _ ihLo ihHi =>
    unfold Contains at h
    change nodeDepth t < max (nodeDepth lo) (nodeDepth hi) + 1
    rcases h with rfl | rfl | hLo | hHi
    · omega
    · omega
    · have := ihLo hLo; omega
    · have := ihHi hHi; omega

private theorem contains_irrefl (x : NodeId) : ¬ Contains x x := by
  intro h
  have hd := contains_depth h
  omega

private theorem contains_trans {a b c : NodeId} (hab : Contains a b) (hbc : Contains b c) :
    Contains a c := by
  induction c with
  | base _ => cases hbc
  | spawn lo hi _ ihLo ihHi =>
    unfold Contains at hbc ⊢
    rcases hbc with rfl | rfl | hLo | hHi
    · exact Or.inr (Or.inr (Or.inl hab))
    · exact Or.inr (Or.inr (Or.inr hab))
    · exact Or.inr (Or.inr (Or.inl (ihLo hLo)))
    · exact Or.inr (Or.inr (Or.inr (ihHi hHi)))

/-- Deterministic structural linear order on `NodeId` for canonical unordered redex orientation. -/
def nodeCmp : NodeId → NodeId → Ordering
  | .base a, .base b => compare a b
  | .base _, .spawn _ _ _ => .lt
  | .spawn _ _ _, .base _ => .gt
  | .spawn u₁ v₁ s₁, .spawn u₂ v₂ s₂ =>
    match nodeCmp u₁ u₂ with
    | .eq =>
      match nodeCmp v₁ v₂ with
      | .eq => compare s₁.val s₂.val
      | o => o
    | o => o

private theorem compare_nat_eq_iff (a b : Nat) : compare a b = .eq ↔ a = b := by
  unfold compare instOrdNat compareOfLessAndEq
  dsimp only
  split_ifs <;> simp <;> omega

private theorem compare_nat_lt_iff_gt (a b : Nat) : compare a b = .lt ↔ compare b a = .gt := by
  unfold compare instOrdNat compareOfLessAndEq
  dsimp only
  split_ifs <;> simp <;> omega

private theorem nodeCmp_eq_iff (x y : NodeId) : nodeCmp x y = .eq ↔ x = y := by
  induction x generalizing y with
  | base a =>
    cases y with
    | base b =>
      unfold nodeCmp
      rw [compare_nat_eq_iff]
      exact ⟨congrArg NodeId.base, NodeId.base.inj⟩
    | spawn _ _ _ => simp [nodeCmp]
  | spawn u₁ v₁ s₁ ihU ihV =>
    cases y with
    | base _ => simp [nodeCmp]
    | spawn u₂ v₂ s₂ =>
      unfold nodeCmp
      cases hU : nodeCmp u₁ u₂ with
      | lt =>
        simp only [reduceCtorEq, false_iff]
        intro hEq
        have hu : u₁ = u₂ := (NodeId.spawn.inj hEq).1
        have hEqU : nodeCmp u₁ u₂ = .eq := (ihU u₂).mpr hu
        rw [hU] at hEqU; cases hEqU
      | gt =>
        simp only [reduceCtorEq, false_iff]
        intro hEq
        have hu : u₁ = u₂ := (NodeId.spawn.inj hEq).1
        have hEqU : nodeCmp u₁ u₂ = .eq := (ihU u₂).mpr hu
        rw [hU] at hEqU; cases hEqU
      | eq =>
        have hu : u₁ = u₂ := (ihU u₂).mp hU
        cases hV : nodeCmp v₁ v₂ with
        | lt =>
          simp only [reduceCtorEq, false_iff]
          intro hEq
          have hv : v₁ = v₂ := (NodeId.spawn.inj hEq).2.1
          have hEqV : nodeCmp v₁ v₂ = .eq := (ihV v₂).mpr hv
          rw [hV] at hEqV; cases hEqV
        | gt =>
          simp only [reduceCtorEq, false_iff]
          intro hEq
          have hv : v₁ = v₂ := (NodeId.spawn.inj hEq).2.1
          have hEqV : nodeCmp v₁ v₂ = .eq := (ihV v₂).mpr hv
          rw [hV] at hEqV; cases hEqV
        | eq =>
          have hv : v₁ = v₂ := (ihV v₂).mp hV
          dsimp only
          rw [compare_nat_eq_iff]
          constructor
          · intro hs; rw [hu, hv, Fin.ext hs]
          · intro hEq; exact congrArg Fin.val (NodeId.spawn.inj hEq).2.2

private theorem nodeCmp_lt_iff_gt (x y : NodeId) : nodeCmp x y = .lt ↔ nodeCmp y x = .gt := by
  induction x generalizing y with
  | base a =>
    cases y with
    | base b => exact compare_nat_lt_iff_gt a b
    | spawn _ _ _ => simp [nodeCmp]
  | spawn u₁ v₁ s₁ ihU ihV =>
    cases y with
    | base _ => simp [nodeCmp]
    | spawn u₂ v₂ s₂ =>
      unfold nodeCmp
      cases hU : nodeCmp u₁ u₂ with
      | lt =>
        have hU' : nodeCmp u₂ u₁ = .gt := (ihU u₂).mp hU
        simp [hU']
      | gt =>
        have hU' : nodeCmp u₂ u₁ = .lt := by
          cases hR : nodeCmp u₂ u₁ with
          | lt => rfl
          | eq =>
            have hu := (nodeCmp_eq_iff u₂ u₁).mp hR
            have := (nodeCmp_eq_iff u₁ u₂).mpr hu.symm
            rw [hU] at this; cases this
          | gt =>
            have hL := (ihU u₂).mpr hR
            rw [hU] at hL; cases hL
        simp [hU']
      | eq =>
        have hu : u₁ = u₂ := (nodeCmp_eq_iff u₁ u₂).mp hU
        have hU' : nodeCmp u₂ u₁ = .eq := (nodeCmp_eq_iff u₂ u₁).mpr hu.symm
        simp only [hU']
        cases hV : nodeCmp v₁ v₂ with
        | lt =>
          have hV' : nodeCmp v₂ v₁ = .gt := (ihV v₂).mp hV
          simp [hV']
        | gt =>
          have hV' : nodeCmp v₂ v₁ = .lt := by
            cases hR : nodeCmp v₂ v₁ with
            | lt => rfl
            | eq =>
              have hv := (nodeCmp_eq_iff v₂ v₁).mp hR
              have := (nodeCmp_eq_iff v₁ v₂).mpr hv.symm
              rw [hV] at this; cases this
            | gt =>
              have hL := (ihV v₂).mpr hR
              rw [hV] at hL; cases hL
          simp [hV']
        | eq =>
          have hv : v₁ = v₂ := (nodeCmp_eq_iff v₁ v₂).mp hV
          have hV' : nodeCmp v₂ v₁ = .eq := (nodeCmp_eq_iff v₂ v₁).mpr hv.symm
          simp only [hV']
          exact compare_nat_lt_iff_gt s₁.val s₂.val

/-- Canonical ordered representative `(lo, hi)` of an unordered pair `{u, v}`. -/
def canonicalPair (u v : NodeId) : NodeId × NodeId :=
  if nodeCmp u v = .lt then (u, v) else (v, u)

private theorem canonicalPair_symm {u v : NodeId} (hne : u ≠ v) :
    canonicalPair u v = canonicalPair v u := by
  unfold canonicalPair
  cases h : nodeCmp u v with
  | lt =>
    have hgt : nodeCmp v u = .gt := (nodeCmp_lt_iff_gt u v).mp h
    simp [hgt]
  | eq => exact False.elim (hne ((nodeCmp_eq_iff u v).mp h))
  | gt =>
    have hlt : nodeCmp v u = .lt := by
      cases h2 : nodeCmp v u with
      | lt => rfl
      | eq => exact False.elim (hne ((nodeCmp_eq_iff v u).mp h2).symm)
      | gt =>
        have hlt1 := (nodeCmp_lt_iff_gt u v).mpr h2
        rw [h] at hlt1; cases hlt1
    simp [hlt]

private theorem canonicalPair_idem {u v : NodeId} (hne : u ≠ v) :
    canonicalPair (canonicalPair u v).1 (canonicalPair u v).2 = canonicalPair u v := by
  by_cases hlt : nodeCmp u v = .lt
  · simp [canonicalPair, hlt]
  · have hlt2 : nodeCmp v u = .lt := by
      cases hc : nodeCmp v u with
      | lt => rfl
      | eq => exact False.elim (hne ((nodeCmp_eq_iff v u).mp hc).symm)
      | gt => exact False.elim (hlt ((nodeCmp_lt_iff_gt u v).mpr hc))
    simp [canonicalPair, hlt, hlt2]

/-- Full typed half-edge interaction net state. -/
structure Net where
  status : NodeId → NodeStatus
  wire : WireEnd → WireEnd

/-- Active live endpoint predicate: either an active port of a live node or an external port. -/
def IsLiveEndpoint (N : Net) (e : WireEnd) : Prop :=
  (∃ y k t, e = .port y t ∧ N.status y = .live k ∧ portActive k t = true) ∨
  (∃ i, e = .ext i)

/-- Complete well-formedness invariant for typed half-edge interaction nets:
    (1) `wire` is an irreflexive involution (`IsPortWiring`),
    (2) every fresh node's ports are paired with its own idle shadows,
    (3) every inactive port (`ERA` aux ports `1, 2`) is paired with its own idle shadow,
    (4) live active ports and external ports form a closed involution invariant set,
    (5) every proper structural descendant of any live node is strictly `.fresh`. -/
def ValidNet (N : Net) : Prop :=
  IsPortWiring N.wire ∧
  (∀ x : NodeId, N.status x = .fresh → ∀ s : Fin 3, N.wire (.port x s) = .idle x s) ∧
  (∀ x : NodeId, ∀ k : AgentKind, N.status x = .live k → ∀ s : Fin 3,
    portActive k s = false → N.wire (.port x s) = .idle x s) ∧
  (∀ e : WireEnd, IsLiveEndpoint N e → IsLiveEndpoint N (N.wire e)) ∧
  (∀ x z : NodeId, (∃ k, N.status x = .live k) → Contains x z → N.status z = .fresh)

/-- Active redex predicate: two distinct live nodes wired principal-to-principal. -/
def IsActiveRedex (N : Net) (u v : NodeId) : Prop :=
  u ≠ v ∧ (∃ ku, N.status u = .live ku) ∧ (∃ kv, N.status v = .live kv) ∧
    N.wire (.port u 0) = .port v 0

/-- Deterministic classification of every ordered active-pair agent combination. -/
inductive RuleAction where
  | annihilate
  | commute (k0 k1 k2 k3 : AgentKind)
  | eraseLeft
  | eraseRight
  | eraseVacuum
  deriving DecidableEq, Repr

/-- Complete total labeled interaction combinator dispatch table (`CON`, `DUP L`, `SUP L`, `ERA`). -/
def classifyInteraction : AgentKind → AgentKind → RuleAction
  | .con, .con => .annihilate
  | .dup l1, .dup l2 =>
    if l1 = l2 then .annihilate else .commute (.dup l2) (.dup l2) (.dup l1) (.dup l1)
  | .sup l1, .sup l2 =>
    if l1 = l2 then .annihilate else .commute (.sup l2) (.sup l2) (.sup l1) (.sup l1)
  | .dup l1, .sup l2 =>
    if l1 = l2 then .annihilate else .commute (.sup l2) (.sup l2) (.dup l1) (.dup l1)
  | .sup l1, .dup l2 =>
    if l1 = l2 then .annihilate else .commute (.dup l2) (.dup l2) (.sup l1) (.sup l1)
  | .con, .dup l => .commute (.sup l) (.dup l) .con .con
  | .dup l, .con => .commute .con .con (.sup l) (.dup l)
  | .con, .sup l => .commute (.dup l) (.sup l) .con .con
  | .sup l, .con => .commute .con .con (.dup l) (.sup l)
  | .era, .era => .eraseVacuum
  | .era, _ => .eraseLeft
  | _, .era => .eraseRight

/-- Exact list of half-edge `splice` operations for a canonical redex `(lo, hi)` and action. -/
def redexSpliceOps (lo hi : NodeId) : RuleAction → List (WireEnd × WireEnd)
  | .annihilate =>
    [(.port lo 1, .port hi 1), (.port lo 2, .port hi 2)]
  | .commute _ _ _ _ =>
    let n0 := NodeId.spawn lo hi ⟨0, by decide⟩
    let n1 := NodeId.spawn lo hi ⟨1, by decide⟩
    let n2 := NodeId.spawn lo hi ⟨2, by decide⟩
    let n3 := NodeId.spawn lo hi ⟨3, by decide⟩
    [(.port lo 1, .idle n0 0),
     (.port lo 2, .idle n1 0),
     (.port hi 1, .idle n2 0),
     (.port hi 2, .idle n3 0),
     (.idle n0 1, .idle n2 1),
     (.idle n0 2, .idle n3 1),
     (.idle n1 1, .idle n2 2),
     (.idle n1 2, .idle n3 2)]
  | .eraseLeft =>
    let m0 := NodeId.spawn lo hi ⟨0, by decide⟩
    let m1 := NodeId.spawn lo hi ⟨1, by decide⟩
    [(.port hi 1, .idle m0 0), (.port hi 2, .idle m1 0)]
  | .eraseRight =>
    let m0 := NodeId.spawn lo hi ⟨0, by decide⟩
    let m1 := NodeId.spawn lo hi ⟨1, by decide⟩
    [(.port lo 1, .idle m0 0), (.port lo 2, .idle m1 0)]
  | .eraseVacuum => []

/-- Status update map for firing canonical redex `(lo, hi)` with action `act`. -/
def redexStatusUpdate (st : NodeId → NodeStatus) (lo hi : NodeId) (act : RuleAction) :
    NodeId → NodeStatus :=
  fun x =>
    if x = lo ∨ x = hi then .retired
    else match act with
      | .annihilate => st x
      | .eraseVacuum => st x
      | .eraseLeft =>
        if x = .spawn lo hi ⟨0, by decide⟩ ∨ x = .spawn lo hi ⟨1, by decide⟩ then .live .era
        else st x
      | .eraseRight =>
        if x = .spawn lo hi ⟨0, by decide⟩ ∨ x = .spawn lo hi ⟨1, by decide⟩ then .live .era
        else st x
      | .commute k0 k1 k2 k3 =>
        if x = .spawn lo hi ⟨0, by decide⟩ then .live k0
        else if x = .spawn lo hi ⟨1, by decide⟩ then .live k1
        else if x = .spawn lo hi ⟨2, by decide⟩ then .live k2
        else if x = .spawn lo hi ⟨3, by decide⟩ then .live k3
        else st x

/-- Canonical single-step typed half-edge interaction rewrite `fireRedex N u v`. -/
def fireRedex (N : Net) (u v : NodeId) : Net :=
  let (lo, hi) := canonicalPair u v
  match N.status lo, N.status hi with
  | .live kLo, .live kHi =>
    let act := classifyInteraction kLo kHi
    ⟨redexStatusUpdate N.status lo hi act, spliceList N.wire (redexSpliceOps lo hi act)⟩
  | _, _ => N

private theorem fireRedex_symm (N : Net) {u v : NodeId} (hne : u ≠ v) :
    fireRedex N u v = fireRedex N v u := by
  unfold fireRedex
  rw [canonicalPair_symm hne]

/-- One-step reduction relation on nets. -/
def RedStep (N N' : Net) : Prop :=
  ∃ u v : NodeId, IsActiveRedex N u v ∧ N' = fireRedex N u v

/-- Exact `k`-step reduction relation `RedStar k N N'`. -/
inductive RedStar : Nat → Net → Net → Prop
  | refl (N : Net) : RedStar 0 N N
  | step {k : Nat} {N M P : Net} : RedStep N M → RedStar k M P → RedStar (k + 1) N P

/-- Normal-form predicate: no active redexes exist in `N`. -/
def IsNormalForm (N : Net) : Prop :=
  ∀ N' : Net, ¬ RedStep N N'

private theorem rin_wiring_symm {P : Type} {w : P → P} (hw : IsPortWiring w) {x y : P}
    (h : w x = y) : w y = x := by
  rw [← h, hw.1 x]

private theorem rin_wiring_inj {P : Type} {w : P → P} (hw : IsPortWiring w) {x y : P}
    (h : w x = w y) : x = y := by
  have h1 := congrArg w h
  rw [hw.1 x, hw.1 y] at h1
  exact h1

/-- Universal pair-retire closure lemma: if `w` preserves membership in `S` and `a, b ∈ S`,
    then `splice w a b` preserves `S \ {a, b}` and leaves every `e ∉ S` unchanged. -/
private theorem splice_preserves_closed {P : Type} [DecidableEq P] {w : P → P}
    (hw : IsPortWiring w) {S : P → Prop} (hClosed : ∀ e, S e → S (w e))
    {a b : P} (_hab : a ≠ b) (ha : S a) (hb : S b) :
    (∀ e, S e ∧ e ≠ a ∧ e ≠ b → S (splice w a b e) ∧ splice w a b e ≠ a ∧ splice w a b e ≠ b) ∧
    (∀ e, ¬ S e → splice w a b e = w e) := by
  constructor
  · intro e ⟨heS, hea, heb⟩
    unfold splice
    by_cases hwa : w a = b
    · simp only [hwa, ↓reduceIte]
      refine ⟨hClosed e heS, ?_, ?_⟩
      · intro h; exact heb (by rw [← hwa, ← h, hw.1 e])
      · intro h; exact hea (by rw [← rin_wiring_symm hw hwa, ← h, hw.1 e])
    · simp only [hwa, ↓reduceIte, hea, heb]
      by_cases hewa : e = w a
      · simp only [hewa, ↓reduceIte]
        exact ⟨hClosed b hb, fun h => hwa (rin_wiring_symm hw h), hw.2 b⟩
      · simp only [hewa, ↓reduceIte]
        by_cases hewb : e = w b
        · simp only [hewb, ↓reduceIte]
          exact ⟨hClosed a ha, hw.2 a, hwa⟩
        · simp only [hewb, ↓reduceIte]
          exact ⟨hClosed e heS, fun h => hewa (rin_wiring_symm hw h).symm,
            fun h => hewb (rin_wiring_symm hw h).symm⟩
  · intro e hnotS
    have hea : e ≠ a := fun h => hnotS (h ▸ ha)
    have heb : e ≠ b := fun h => hnotS (h ▸ hb)
    have hewa : e ≠ w a := fun h => hnotS (h ▸ hClosed a ha)
    have hewb : e ≠ w b := fun h => hnotS (h ▸ hClosed b hb)
    unfold splice
    by_cases hwa : w a = b
    · simp [hwa]
    · simp [hwa, hea, heb, hewa, hewb]

private theorem spliceList_preserves_wiring_aux {P : Type} [DecidableEq P]
    (ops : List (P × P)) (hV : ∀ p ∈ ops, p.1 ≠ p.2) :
    ∀ w : P → P, IsPortWiring w → IsPortWiring (spliceList w ops) := by
  induction ops with
  | nil => intro w hw; exact hw
  | cons hd tl ih =>
    intro w hw
    have hhd : hd.1 ≠ hd.2 := hV hd List.mem_cons_self
    have htl : ∀ p ∈ tl, p.1 ≠ p.2 := fun p hp => hV p (List.mem_cons_of_mem _ hp)
    exact ih htl (splice w hd.1 hd.2)
      (thm_lqhc_port_map_interaction_net_confluence.1 hw hhd)

/-- Multi-step pair-retire closure lemma for `spliceList`: if `ops` consists of pairwise-distinct
    endpoints all lying in `S`, then `spliceList w ops` preserves `S \ endpoints(ops)` and
    leaves every `e ∉ S` untouched. -/
private theorem spliceList_preserves_closed {P : Type} [DecidableEq P]
    (ops : List (P × P)) :
    ∀ (w : P → P) (S : P → Prop),
      IsPortWiring w →
      (∀ e, S e → S (w e)) →
      (∀ p ∈ ops, p.1 ≠ p.2 ∧ S p.1 ∧ S p.2) →
      ops.Pairwise (fun p q => p.1 ≠ q.1 ∧ p.1 ≠ q.2 ∧ p.2 ≠ q.1 ∧ p.2 ≠ q.2) →
      (∀ e, S e → (∀ p ∈ ops, e ≠ p.1 ∧ e ≠ p.2) →
        S (spliceList w ops e) ∧ (∀ p ∈ ops, spliceList w ops e ≠ p.1 ∧ spliceList w ops e ≠ p.2)) ∧
      (∀ e, ¬ S e → spliceList w ops e = w e) := by
  induction ops with
  | nil =>
    intro w S _ hCl _ _
    exact ⟨fun e he _ => ⟨hCl e he, fun _ hp => by cases hp⟩, fun _ _ => rfl⟩
  | cons hd tl ih =>
    intro w S hw hCl hMem hPw
    rcases List.pairwise_cons.mp hPw with ⟨hHdDisj, hTlPw⟩
    have hHd := hMem hd List.mem_cons_self
    have hStep := splice_preserves_closed hw hCl hHd.1 hHd.2.1 hHd.2.2
    let S' : P → Prop := fun e => S e ∧ e ≠ hd.1 ∧ e ≠ hd.2
    have hw' : IsPortWiring (splice w hd.1 hd.2) :=
      thm_lqhc_port_map_interaction_net_confluence.1 hw hHd.1
    have hCl' : ∀ e, S' e → S' (splice w hd.1 hd.2 e) := hStep.1
    have hMem' : ∀ p ∈ tl, p.1 ≠ p.2 ∧ S' p.1 ∧ S' p.2 := by
      intro p hp
      have hm := hMem p (List.mem_cons_of_mem _ hp)
      have hdD := hHdDisj p hp
      exact ⟨hm.1, ⟨hm.2.1, hdD.1.symm, hdD.2.2.1.symm⟩, ⟨hm.2.2, hdD.2.1.symm, hdD.2.2.2.symm⟩⟩
    have hIH := ih (splice w hd.1 hd.2) S' hw' hCl' hMem' hTlPw
    constructor
    · intro e heS hNotOps
      have hNotHd := hNotOps hd List.mem_cons_self
      have hNotTl : ∀ p ∈ tl, e ≠ p.1 ∧ e ≠ p.2 :=
        fun p hp => hNotOps p (List.mem_cons_of_mem _ hp)
      have hRes := hIH.1 e ⟨heS, hNotHd.1, hNotHd.2⟩ hNotTl
      refine ⟨hRes.1.1, ?_⟩
      intro p hp
      rcases List.mem_cons.mp hp with rfl | hptl
      · exact ⟨hRes.1.2.1, hRes.1.2.2⟩
      · exact hRes.2 p hptl
    · intro e hnotS
      have hnotS' : ¬ S' e := fun h => hnotS h.1
      rw [show spliceList w (hd :: tl) e = spliceList (splice w hd.1 hd.2) tl e from rfl]
      rw [hIH.2 e hnotS', hStep.2 e hnotS]

private theorem redexSpliceOps_valid (lo hi : NodeId) (hne : lo ≠ hi) (act : RuleAction) :
    (∀ p ∈ redexSpliceOps lo hi act, p.1 ≠ p.2) ∧
    (redexSpliceOps lo hi act).Pairwise
      (fun p q => p.1 ≠ q.1 ∧ p.1 ≠ q.2 ∧ p.2 ≠ q.1 ∧ p.2 ≠ q.2) := by
  cases act with
  | annihilate =>
    simp only [redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false,
      List.pairwise_cons, List.Pairwise.nil, false_implies, implies_true, and_true]
    refine ⟨?_, ?_⟩
    · rintro p (rfl | rfl) <;> intro h <;> exact hne (WireEnd.port.inj h).1
    · intro q hq
      rcases hq with rfl
      refine ⟨?_, ?_, ?_, ?_⟩ <;> intro h
      · exact (by decide : (1 : Fin 3) ≠ 2) (WireEnd.port.inj h).2
      · exact hne (WireEnd.port.inj h).1
      · exact hne.symm (WireEnd.port.inj h).1
      · exact (by decide : (1 : Fin 3) ≠ 2) (WireEnd.port.inj h).2
  | eraseVacuum =>
    simp [redexSpliceOps]
  | eraseLeft =>
    simp only [redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false,
      List.pairwise_cons, List.Pairwise.nil, false_implies, implies_true, and_true]
    refine ⟨?_, ?_⟩
    · rintro p (rfl | rfl) <;> intro h <;> cases h
    · rintro q rfl
      refine ⟨?_, ?_, ?_, ?_⟩ <;> intro h
      · exact (by decide : (1 : Fin 3) ≠ 2) (WireEnd.port.inj h).2
      · cases h
      · cases h
      · exact (by decide : (⟨0, by decide⟩ : Fin 4) ≠ ⟨1, by decide⟩)
          (NodeId.spawn.inj (WireEnd.idle.inj h).1).2.2
  | eraseRight =>
    simp only [redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false,
      List.pairwise_cons, List.Pairwise.nil, false_implies, implies_true, and_true]
    refine ⟨?_, ?_⟩
    · rintro p (rfl | rfl) <;> intro h <;> cases h
    · rintro q rfl
      refine ⟨?_, ?_, ?_, ?_⟩ <;> intro h
      · exact (by decide : (1 : Fin 3) ≠ 2) (WireEnd.port.inj h).2
      · cases h
      · cases h
      · exact (by decide : (⟨0, by decide⟩ : Fin 4) ≠ ⟨1, by decide⟩)
          (NodeId.spawn.inj (WireEnd.idle.inj h).1).2.2
  | commute k0 k1 k2 k3 =>
    have hPortDisj : ∀ (a b : NodeId) (s t : Fin 3), WireEnd.port a s ≠ WireEnd.idle b t :=
      fun _ _ _ _ h => by cases h
    have hIdlePort : ∀ (a b : NodeId) (s t : Fin 3), WireEnd.idle a s ≠ WireEnd.port b t :=
      fun _ _ _ _ h => by cases h
    have hIdleNe : ∀ (i j : Fin 4) (s t : Fin 3), (i ≠ j ∨ s ≠ t) →
        WireEnd.idle (NodeId.spawn lo hi i) s ≠ WireEnd.idle (NodeId.spawn lo hi j) t := by
      intro i j s t h hEq
      have hInj := WireEnd.idle.inj hEq
      rcases h with hij | hst
      · exact hij (NodeId.spawn.inj hInj.1).2.2
      · exact hst hInj.2
    have hPortNe : ∀ (a b : NodeId) (s t : Fin 3), (a ≠ b ∨ s ≠ t) →
        WireEnd.port a s ≠ WireEnd.port b t := by
      intro a b s t h hEq
      have hInj := WireEnd.port.inj hEq
      rcases h with hab | hst
      · exact hab hInj.1
      · exact hst hInj.2
    simp only [redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false,
      List.pairwise_cons, List.Pairwise.nil, false_implies, implies_true, and_true]
    constructor
    · rintro p (rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl)
      · exact hPortDisj _ _ _ _
      · exact hPortDisj _ _ _ _
      · exact hPortDisj _ _ _ _
      · exact hPortDisj _ _ _ _
      · exact hIdleNe _ _ _ _ (Or.inl (by decide))
      · exact hIdleNe _ _ _ _ (Or.inl (by decide))
      · exact hIdleNe _ _ _ _ (Or.inl (by decide))
      · exact hIdleNe _ _ _ _ (Or.inl (by decide))
    · refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
      · rintro q (rfl | rfl | rfl | rfl | rfl | rfl | rfl)
        · exact ⟨hPortNe _ _ _ _ (Or.inr (by decide)), hPortDisj _ _ _ _, hIdlePort _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortNe _ _ _ _ (Or.inl hne), hPortDisj _ _ _ _, hIdlePort _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortNe _ _ _ _ (Or.inl hne), hPortDisj _ _ _ _, hIdlePort _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inr (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inr (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
      · rintro q (rfl | rfl | rfl | rfl | rfl | rfl)
        · exact ⟨hPortNe _ _ _ _ (Or.inl hne), hPortDisj _ _ _ _, hIdlePort _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortNe _ _ _ _ (Or.inl hne), hPortDisj _ _ _ _, hIdlePort _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inr (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inr (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
      · rintro q (rfl | rfl | rfl | rfl | rfl)
        · exact ⟨hPortNe _ _ _ _ (Or.inr (by decide)), hPortDisj _ _ _ _, hIdlePort _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inr (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inr (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
      · rintro q (rfl | rfl | rfl | rfl)
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inr (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hPortDisj _ _ _ _, hPortDisj _ _ _ _, hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inr (by decide))⟩
      · rintro q (rfl | rfl | rfl)
        · exact ⟨hIdleNe _ _ _ _ (Or.inr (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inr (by decide))⟩
        · exact ⟨hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
      · rintro q (rfl | rfl)
        · exact ⟨hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩
        · exact ⟨hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inr (by decide))⟩
      · rintro q rfl
        exact ⟨hIdleNe _ _ _ _ (Or.inr (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide)), hIdleNe _ _ _ _ (Or.inl (by decide))⟩

private theorem classify_non_era {kLo kHi k0 k1 k2 k3 : AgentKind}
    (h : classifyInteraction kLo kHi = .commute k0 k1 k2 k3) :
    kLo ≠ .era ∧ kHi ≠ .era ∧ k0 ≠ .era ∧ k1 ≠ .era ∧ k2 ≠ .era ∧ k3 ≠ .era := by
  cases kLo <;> cases kHi <;> simp only [classifyInteraction] at h
  all_goals try split_ifs at h
  all_goals cases h
  all_goals exact ⟨(fun hc => by cases hc), (fun hc => by cases hc), (fun hc => by cases hc),
                   (fun hc => by cases hc), (fun hc => by cases hc), (fun hc => by cases hc)⟩

private theorem classify_annihilate_non_era {kLo kHi : AgentKind}
    (h : classifyInteraction kLo kHi = .annihilate) :
    kLo ≠ .era ∧ kHi ≠ .era := by
  cases kLo <;> cases kHi <;> simp only [classifyInteraction] at h
  all_goals try split_ifs at h
  all_goals cases h
  all_goals exact ⟨(fun hc => by cases hc), (fun hc => by cases hc)⟩

private theorem classify_eraseLeft_kinds {kLo kHi : AgentKind}
    (h : classifyInteraction kLo kHi = .eraseLeft) :
    kLo = .era ∧ kHi ≠ .era := by
  cases kLo <;> cases kHi <;> simp only [classifyInteraction] at h
  all_goals try split_ifs at h
  all_goals cases h
  all_goals exact ⟨rfl, (fun hc => by cases hc)⟩

private theorem classify_eraseRight_kinds {kLo kHi : AgentKind}
    (h : classifyInteraction kLo kHi = .eraseRight) :
    kLo ≠ .era ∧ kHi = .era := by
  cases kLo <;> cases kHi <;> simp only [classifyInteraction] at h
  all_goals try split_ifs at h
  all_goals cases h
  all_goals exact ⟨(fun hc => by cases hc), rfl⟩

private theorem classify_eraseVacuum_kinds {kLo kHi : AgentKind}
    (h : classifyInteraction kLo kHi = .eraseVacuum) :
    kLo = .era ∧ kHi = .era := by
  cases kLo <;> cases kHi <;> simp only [classifyInteraction] at h
  all_goals try split_ifs at h
  all_goals cases h
  all_goals exact ⟨rfl, rfl⟩

private theorem portActive_of_ne_era {k : AgentKind} (hk : k ≠ .era) (s : Fin 3) :
    portActive k s = true := by
  cases k with
  | con => rfl
  | dup _ => rfl
  | sup _ => rfl
  | era => exact False.elim (hk rfl)

private theorem canonical_isActiveRedex {N : Net} {u v : NodeId}
    (hValid : ValidNet N) (hRed : IsActiveRedex N u v) :
    let (lo, hi) := canonicalPair u v
    IsActiveRedex N lo hi := by
  rcases hRed with ⟨hne, hlu, hlv, hwire⟩
  unfold canonicalPair
  split_ifs
  · exact ⟨hne, hlu, hlv, hwire⟩
  · exact ⟨hne.symm, hlv, hlu, rin_wiring_symm hValid.1 hwire⟩

private def isNewPortOf (lo hi : NodeId) : RuleAction → WireEnd → Prop
  | .annihilate, _ => False
  | .eraseVacuum, _ => False
  | .eraseLeft, e =>
    ∃ i : Fin 4, (i.val = 0 ∨ i.val = 1) ∧
      (e = .port (.spawn lo hi i) 0 ∨ e = .idle (.spawn lo hi i) 0)
  | .eraseRight, e =>
    ∃ i : Fin 4, (i.val = 0 ∨ i.val = 1) ∧
      (e = .port (.spawn lo hi i) 0 ∨ e = .idle (.spawn lo hi i) 0)
  | .commute _ _ _ _, e =>
    ∃ (i : Fin 4) (s : Fin 3),
      e = .port (.spawn lo hi i) s ∨ e = .idle (.spawn lo hi i) s

/-- Every typed interaction rewrite (`CON-CON`, `DUP-DUP`, `SUP-SUP`, `DUP-SUP`,
    `CON-DUP`, `CON-SUP`, `DUP(L1)-SUP(L2)`, `ERA-*`) strictly preserves `ValidNet`. -/
private theorem fireRedex_preserves_valid {N : Net} {u v : NodeId}
    (hValid : ValidNet N) (hRed : IsActiveRedex N u v) :
    ValidNet (fireRedex N u v) := by
  have hCan := canonical_isActiveRedex hValid hRed
  rcases hP : canonicalPair u v with ⟨lo, hi⟩
  rw [hP] at hCan
  rcases hCan with ⟨hne, ⟨kLo, hLo⟩, ⟨kHi, hHi⟩, hWire0⟩
  have hWire0s : N.wire (.port hi 0) = .port lo 0 := rin_wiring_symm hValid.1 hWire0
  unfold fireRedex
  rw [hP]
  dsimp only
  rw [hLo, hHi]
  dsimp only
  set act := classifyInteraction kLo kHi
  set ops := redexSpliceOps lo hi act
  have hOpsValid := redexSpliceOps_valid lo hi hne act
  have hw' : IsPortWiring (spliceList N.wire ops) :=
    spliceList_preserves_wiring_aux ops hOpsValid.1 N.wire hValid.1
  have hSpawnFresh : ∀ i : Fin 4, N.status (.spawn lo hi i) = .fresh := fun i =>
    hValid.2.2.2.2 lo (.spawn lo hi i) ⟨kLo, hLo⟩ (Or.inl rfl)
  have hSpawnNeLo : ∀ i : Fin 4, NodeId.spawn lo hi i ≠ lo := by
    intro i h
    have hc : Contains lo (.spawn lo hi i) := Or.inl rfl
    rw [h] at hc
    exact contains_irrefl lo hc
  have hSpawnNeHi : ∀ i : Fin 4, NodeId.spawn lo hi i ≠ hi := by
    intro i h
    have hc : Contains hi (.spawn lo hi i) := Or.inr (Or.inl rfl)
    rw [h] at hc
    exact contains_irrefl hi hc
  -- Define the extended live-endpoint invariant set S before splicing
  let isNewPort : WireEnd → Prop := isNewPortOf lo hi act
  let S : WireEnd → Prop := fun e =>
    (IsLiveEndpoint N e ∧ e ≠ .port lo 0 ∧ e ≠ .port hi 0) ∨ isNewPort e
  have hSClosed : ∀ e, S e → S (N.wire e) := by
    intro e he
    rcases he with ⟨heL, heLo0, heHi0⟩ | hNew
    · left
      refine ⟨hValid.2.2.2.1 e heL, ?_, ?_⟩
      · intro h
        have heq : e = .port hi 0 := by rw [← hValid.1.1 e, h, hWire0]
        exact heHi0 heq
      · intro h
        have heq : e = .port lo 0 := by rw [← hValid.1.1 e, h, hWire0s]
        exact heLo0 heq
    · right
      cases hAct : act with
      | annihilate => simp only [isNewPort, hAct, isNewPortOf] at hNew
      | eraseVacuum => simp only [isNewPort, hAct, isNewPortOf] at hNew
      | eraseLeft =>
        simp only [isNewPort, hAct, isNewPortOf] at hNew ⊢
        rcases hNew with ⟨i, hi01, rfl | rfl⟩
        · exact ⟨i, hi01, Or.inr (hValid.2.1 _ (hSpawnFresh i) 0)⟩
        · exact ⟨i, hi01, Or.inl (rin_wiring_symm hValid.1 (hValid.2.1 _ (hSpawnFresh i) 0))⟩
      | eraseRight =>
        simp only [isNewPort, hAct, isNewPortOf] at hNew ⊢
        rcases hNew with ⟨i, hi01, rfl | rfl⟩
        · exact ⟨i, hi01, Or.inr (hValid.2.1 _ (hSpawnFresh i) 0)⟩
        · exact ⟨i, hi01, Or.inl (rin_wiring_symm hValid.1 (hValid.2.1 _ (hSpawnFresh i) 0))⟩
      | commute k0 k1 k2 k3 =>
        simp only [isNewPort, hAct, isNewPortOf] at hNew ⊢
        rcases hNew with ⟨i, s, rfl | rfl⟩
        · exact ⟨i, s, Or.inr (hValid.2.1 _ (hSpawnFresh i) s)⟩
        · exact ⟨i, s, Or.inl (rin_wiring_symm hValid.1 (hValid.2.1 _ (hSpawnFresh i) s))⟩
  have hOpsInS : ∀ p ∈ ops, p.1 ≠ p.2 ∧ S p.1 ∧ S p.2 := by
    intro p hp
    refine ⟨hOpsValid.1 p hp, ?_⟩
    cases hAct : act with
    | annihilate =>
      have ⟨hLoNE, hHiNE⟩ := classify_annihilate_non_era hAct
      simp only [ops, hAct, redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false] at hp
      rcases hp with rfl | rfl
      · exact ⟨Or.inl ⟨Or.inl ⟨lo, kLo, 1, rfl, hLo, portActive_of_ne_era hLoNE 1⟩,
          fun h => (by decide : (1 : Fin 3) ≠ 0) (WireEnd.port.inj h).2,
          fun h => hne (WireEnd.port.inj h).1⟩,
          Or.inl ⟨Or.inl ⟨hi, kHi, 1, rfl, hHi, portActive_of_ne_era hHiNE 1⟩,
          fun h => hne.symm (WireEnd.port.inj h).1,
          fun h => (by decide : (1 : Fin 3) ≠ 0) (WireEnd.port.inj h).2⟩⟩
      · exact ⟨Or.inl ⟨Or.inl ⟨lo, kLo, 2, rfl, hLo, portActive_of_ne_era hLoNE 2⟩,
          fun h => (by decide : (2 : Fin 3) ≠ 0) (WireEnd.port.inj h).2,
          fun h => hne (WireEnd.port.inj h).1⟩,
          Or.inl ⟨Or.inl ⟨hi, kHi, 2, rfl, hHi, portActive_of_ne_era hHiNE 2⟩,
          fun h => hne.symm (WireEnd.port.inj h).1,
          fun h => (by decide : (2 : Fin 3) ≠ 0) (WireEnd.port.inj h).2⟩⟩
    | eraseVacuum =>
      simp [ops, hAct, redexSpliceOps] at hp
    | eraseLeft =>
      have ⟨_, hHiNE⟩ := classify_eraseLeft_kinds hAct
      simp only [ops, hAct, redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false] at hp
      rcases hp with rfl | rfl
      · exact ⟨Or.inl ⟨Or.inl ⟨hi, kHi, 1, rfl, hHi, portActive_of_ne_era hHiNE 1⟩,
          fun h => hne.symm (WireEnd.port.inj h).1,
          fun h => (by decide : (1 : Fin 3) ≠ 0) (WireEnd.port.inj h).2⟩,
          Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨0, by decide⟩, Or.inl rfl, Or.inr rfl⟩)⟩
      · exact ⟨Or.inl ⟨Or.inl ⟨hi, kHi, 2, rfl, hHi, portActive_of_ne_era hHiNE 2⟩,
          fun h => hne.symm (WireEnd.port.inj h).1,
          fun h => (by decide : (2 : Fin 3) ≠ 0) (WireEnd.port.inj h).2⟩,
          Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨1, by decide⟩, Or.inr rfl, Or.inr rfl⟩)⟩
    | eraseRight =>
      have ⟨hLoNE, _⟩ := classify_eraseRight_kinds hAct
      simp only [ops, hAct, redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false] at hp
      rcases hp with rfl | rfl
      · exact ⟨Or.inl ⟨Or.inl ⟨lo, kLo, 1, rfl, hLo, portActive_of_ne_era hLoNE 1⟩,
          fun h => (by decide : (1 : Fin 3) ≠ 0) (WireEnd.port.inj h).2,
          fun h => hne (WireEnd.port.inj h).1⟩,
          Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨0, by decide⟩, Or.inl rfl, Or.inr rfl⟩)⟩
      · exact ⟨Or.inl ⟨Or.inl ⟨lo, kLo, 2, rfl, hLo, portActive_of_ne_era hLoNE 2⟩,
          fun h => (by decide : (2 : Fin 3) ≠ 0) (WireEnd.port.inj h).2,
          fun h => hne (WireEnd.port.inj h).1⟩,
          Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨1, by decide⟩, Or.inr rfl, Or.inr rfl⟩)⟩
    | commute k0 k1 k2 k3 =>
      have ⟨hLoNE, hHiNE, _, _, _, _⟩ := classify_non_era hAct
      simp only [ops, hAct, redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false] at hp
      rcases hp with rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl
      · exact ⟨Or.inl ⟨Or.inl ⟨lo, kLo, 1, rfl, hLo, portActive_of_ne_era hLoNE 1⟩,
          fun h => (by decide : (1 : Fin 3) ≠ 0) (WireEnd.port.inj h).2,
          fun h => hne (WireEnd.port.inj h).1⟩,
          Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨0, by decide⟩, 0, Or.inr rfl⟩)⟩
      · exact ⟨Or.inl ⟨Or.inl ⟨lo, kLo, 2, rfl, hLo, portActive_of_ne_era hLoNE 2⟩,
          fun h => (by decide : (2 : Fin 3) ≠ 0) (WireEnd.port.inj h).2,
          fun h => hne (WireEnd.port.inj h).1⟩,
          Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨1, by decide⟩, 0, Or.inr rfl⟩)⟩
      · exact ⟨Or.inl ⟨Or.inl ⟨hi, kHi, 1, rfl, hHi, portActive_of_ne_era hHiNE 1⟩,
          fun h => hne.symm (WireEnd.port.inj h).1,
          fun h => (by decide : (1 : Fin 3) ≠ 0) (WireEnd.port.inj h).2⟩,
          Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨2, by decide⟩, 0, Or.inr rfl⟩)⟩
      · exact ⟨Or.inl ⟨Or.inl ⟨hi, kHi, 2, rfl, hHi, portActive_of_ne_era hHiNE 2⟩,
          fun h => hne.symm (WireEnd.port.inj h).1,
          fun h => (by decide : (2 : Fin 3) ≠ 0) (WireEnd.port.inj h).2⟩,
          Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨3, by decide⟩, 0, Or.inr rfl⟩)⟩
      · exact ⟨Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨0, by decide⟩, 1, Or.inr rfl⟩),
          Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨2, by decide⟩, 1, Or.inr rfl⟩)⟩
      · exact ⟨Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨0, by decide⟩, 2, Or.inr rfl⟩),
          Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨3, by decide⟩, 1, Or.inr rfl⟩)⟩
      · exact ⟨Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨1, by decide⟩, 1, Or.inr rfl⟩),
          Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨2, by decide⟩, 2, Or.inr rfl⟩)⟩
      · exact ⟨Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨1, by decide⟩, 2, Or.inr rfl⟩),
          Or.inr (by simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨3, by decide⟩, 2, Or.inr rfl⟩)⟩
  have hSpliceCl := spliceList_preserves_closed ops N.wire S hValid.1 hSClosed hOpsInS hOpsValid.2
  let N' : Net := ⟨redexStatusUpdate N.status lo hi act, spliceList N.wire ops⟩
  -- Equivalence: `IsLiveEndpoint N' e ↔ S e ∧ ∀ p ∈ ops, e ≠ p.1 ∧ e ≠ p.2`
  have hLiveIff : ∀ e : WireEnd,
      IsLiveEndpoint N' e ↔ (S e ∧ ∀ p ∈ ops, e ≠ p.1 ∧ e ≠ p.2) := by
    intro e
    constructor
    · intro hL
      rcases hL with ⟨y, ky, t, rfl, hySt, htAct⟩ | ⟨i, rfl⟩
      · have hyNotLoHi : y ≠ lo ∧ y ≠ hi := by
          constructor <;> intro heq <;> subst heq <;>
            simp [N', redexStatusUpdate] at hySt
        cases hAct : act with
        | annihilate =>
          simp only [N', redexStatusUpdate, hAct, hyNotLoHi.1, hyNotLoHi.2, or_self,
            ↓reduceIte] at hySt
          refine ⟨Or.inl ⟨Or.inl ⟨y, ky, t, rfl, hySt, htAct⟩,
            fun h => hyNotLoHi.1 (WireEnd.port.inj h).1,
            fun h => hyNotLoHi.2 (WireEnd.port.inj h).1⟩, ?_⟩
          intro p hp
          simp only [ops, hAct, redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false] at hp
          rcases hp with rfl | rfl <;>
            exact ⟨fun h => hyNotLoHi.1 (WireEnd.port.inj h).1,
                   fun h => hyNotLoHi.2 (WireEnd.port.inj h).1⟩
        | eraseVacuum =>
          simp only [N', redexStatusUpdate, hAct, hyNotLoHi.1, hyNotLoHi.2, or_self,
            ↓reduceIte] at hySt
          refine ⟨Or.inl ⟨Or.inl ⟨y, ky, t, rfl, hySt, htAct⟩,
            fun h => hyNotLoHi.1 (WireEnd.port.inj h).1,
            fun h => hyNotLoHi.2 (WireEnd.port.inj h).1⟩, ?_⟩
          intro p hp; simp [ops, hAct, redexSpliceOps] at hp
        | eraseLeft =>
          simp only [N', redexStatusUpdate, hAct, hyNotLoHi.1, hyNotLoHi.2, or_self,
            ↓reduceIte] at hySt
          by_cases hSp : y = .spawn lo hi ⟨0, by decide⟩ ∨ y = .spawn lo hi ⟨1, by decide⟩
          · simp only [hSp, ↓reduceIte, NodeStatus.live.injEq] at hySt
            subst hySt
            have ht0 : t = 0 := Fin.ext (of_decide_eq_true htAct)
            subst ht0
            refine ⟨Or.inr ?_, ?_⟩
            · simp only [isNewPort, hAct, isNewPortOf]
              rcases hSp with rfl | rfl
              · exact ⟨⟨0, by decide⟩, Or.inl rfl, Or.inl rfl⟩
              · exact ⟨⟨1, by decide⟩, Or.inr rfl, Or.inl rfl⟩
            · intro p hp
              simp only [ops, hAct, redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false] at hp
              rcases hp with rfl | rfl <;>
                exact ⟨fun h => hyNotLoHi.2 (WireEnd.port.inj h).1, fun h => by cases h⟩
          · simp only [hSp, ↓reduceIte] at hySt
            refine ⟨Or.inl ⟨Or.inl ⟨y, ky, t, rfl, hySt, htAct⟩,
              fun h => hyNotLoHi.1 (WireEnd.port.inj h).1,
              fun h => hyNotLoHi.2 (WireEnd.port.inj h).1⟩, ?_⟩
            intro p hp
            simp only [ops, hAct, redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false] at hp
            rcases hp with rfl | rfl <;>
              exact ⟨fun h => hyNotLoHi.2 (WireEnd.port.inj h).1, fun h => by cases h⟩
        | eraseRight =>
          simp only [N', redexStatusUpdate, hAct, hyNotLoHi.1, hyNotLoHi.2, or_self,
            ↓reduceIte] at hySt
          by_cases hSp : y = .spawn lo hi ⟨0, by decide⟩ ∨ y = .spawn lo hi ⟨1, by decide⟩
          · simp only [hSp, ↓reduceIte, NodeStatus.live.injEq] at hySt
            subst hySt
            have ht0 : t = 0 := Fin.ext (of_decide_eq_true htAct)
            subst ht0
            refine ⟨Or.inr ?_, ?_⟩
            · simp only [isNewPort, hAct, isNewPortOf]
              rcases hSp with rfl | rfl
              · exact ⟨⟨0, by decide⟩, Or.inl rfl, Or.inl rfl⟩
              · exact ⟨⟨1, by decide⟩, Or.inr rfl, Or.inl rfl⟩
            · intro p hp
              simp only [ops, hAct, redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false] at hp
              rcases hp with rfl | rfl <;>
                exact ⟨fun h => hyNotLoHi.1 (WireEnd.port.inj h).1, fun h => by cases h⟩
          · simp only [hSp, ↓reduceIte] at hySt
            refine ⟨Or.inl ⟨Or.inl ⟨y, ky, t, rfl, hySt, htAct⟩,
              fun h => hyNotLoHi.1 (WireEnd.port.inj h).1,
              fun h => hyNotLoHi.2 (WireEnd.port.inj h).1⟩, ?_⟩
            intro p hp
            simp only [ops, hAct, redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false] at hp
            rcases hp with rfl | rfl <;>
              exact ⟨fun h => hyNotLoHi.1 (WireEnd.port.inj h).1, fun h => by cases h⟩
        | commute k0 k1 k2 k3 =>
          simp only [N', redexStatusUpdate, hAct, hyNotLoHi.1, hyNotLoHi.2, or_self,
            ↓reduceIte] at hySt
          have hNotOps : ∀ p ∈ ops, WireEnd.port y t ≠ p.1 ∧ WireEnd.port y t ≠ p.2 := by
            intro p hp
            simp only [ops, hAct, redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false] at hp
            rcases hp with rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl
            · exact ⟨fun h => hyNotLoHi.1 (WireEnd.port.inj h).1, (fun h => by cases h)⟩
            · exact ⟨fun h => hyNotLoHi.1 (WireEnd.port.inj h).1, (fun h => by cases h)⟩
            · exact ⟨fun h => hyNotLoHi.2 (WireEnd.port.inj h).1, (fun h => by cases h)⟩
            · exact ⟨fun h => hyNotLoHi.2 (WireEnd.port.inj h).1, (fun h => by cases h)⟩
            · exact ⟨(fun h => by cases h), (fun h => by cases h)⟩
            · exact ⟨(fun h => by cases h), (fun h => by cases h)⟩
            · exact ⟨(fun h => by cases h), (fun h => by cases h)⟩
            · exact ⟨(fun h => by cases h), (fun h => by cases h)⟩
          refine ⟨?_, hNotOps⟩
          by_cases h0 : y = .spawn lo hi ⟨0, by decide⟩
          · right; simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨0, by decide⟩, t, Or.inl (by rw [h0])⟩
          · by_cases h1 : y = .spawn lo hi ⟨1, by decide⟩
            · right; simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨1, by decide⟩, t, Or.inl (by rw [h1])⟩
            · by_cases h2 : y = .spawn lo hi ⟨2, by decide⟩
              · right; simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨2, by decide⟩, t, Or.inl (by rw [h2])⟩
              · by_cases h3 : y = .spawn lo hi ⟨3, by decide⟩
                · right; simp only [isNewPort, hAct, isNewPortOf]; exact ⟨⟨3, by decide⟩, t, Or.inl (by rw [h3])⟩
                · simp only [h0, h1, h2, h3, ↓reduceIte] at hySt
                  exact Or.inl ⟨Or.inl ⟨y, ky, t, rfl, hySt, htAct⟩,
                    fun h => hyNotLoHi.1 (WireEnd.port.inj h).1,
                    fun h => hyNotLoHi.2 (WireEnd.port.inj h).1⟩
      · refine ⟨Or.inl ⟨Or.inr ⟨i, rfl⟩, (fun h => by cases h), (fun h => by cases h)⟩, ?_⟩
        intro p hp
        cases hAct : act <;>
          simp only [ops, hAct, redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false] at hp
        · rcases hp with rfl | rfl <;> exact ⟨(fun h => by cases h), (fun h => by cases h)⟩
        · rcases hp with rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl <;>
            exact ⟨(fun h => by cases h), (fun h => by cases h)⟩
        · rcases hp with rfl | rfl <;> exact ⟨(fun h => by cases h), (fun h => by cases h)⟩
        · rcases hp with rfl | rfl <;> exact ⟨(fun h => by cases h), (fun h => by cases h)⟩
    · rintro ⟨hSe, hNotOps⟩
      rcases hSe with ⟨heL, heLo0, heHi0⟩ | hNew
      · rcases heL with ⟨y, ky, t, rfl, hySt, htAct⟩ | ⟨i, rfl⟩
        · have hyNeLo : y ≠ lo := by
            intro rfl
            have htNe0 : t ≠ 0 := fun ht => heLo0 (by rw [ht])
            cases hAct : act with
            | annihilate =>
              have h1 := (hNotOps (.port y 1, .port hi 1) (by simp [ops, hAct, redexSpliceOps])).1
              have h2 := (hNotOps (.port y 2, .port hi 2) (by simp [ops, hAct, redexSpliceOps])).1
              fin_cases t
              · exact htNe0 rfl
              · exact h1 rfl
              · exact h2 rfl
            | commute k0 k1 k2 k3 =>
              have h1 := (hNotOps (.port y 1, .idle (.spawn y hi ⟨0, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).1
              have h2 := (hNotOps (.port y 2, .idle (.spawn y hi ⟨1, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).1
              fin_cases t
              · exact htNe0 rfl
              · exact h1 rfl
              · exact h2 rfl
            | eraseRight =>
              have h1 := (hNotOps (.port y 1, .idle (.spawn y hi ⟨0, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).1
              have h2 := (hNotOps (.port y 2, .idle (.spawn y hi ⟨1, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).1
              fin_cases t
              · exact htNe0 rfl
              · exact h1 rfl
              · exact h2 rfl
            | eraseLeft =>
              have hLoE := (classify_eraseLeft_kinds hAct).1
              rw [hLo, NodeStatus.live.injEq] at hySt
              rw [← hySt, hLoE] at htAct
              exact htNe0 (Fin.ext (of_decide_eq_true htAct))
            | eraseVacuum =>
              have hLoE := (classify_eraseVacuum_kinds hAct).1
              rw [hLo, NodeStatus.live.injEq] at hySt
              rw [← hySt, hLoE] at htAct
              exact htNe0 (Fin.ext (of_decide_eq_true htAct))
          have hyNeHi : y ≠ hi := by
            intro rfl
            have htNe0 : t ≠ 0 := fun ht => heHi0 (by rw [ht])
            cases hAct : act with
            | annihilate =>
              have h1 := (hNotOps (.port lo 1, .port y 1) (by simp [ops, hAct, redexSpliceOps])).2
              have h2 := (hNotOps (.port lo 2, .port y 2) (by simp [ops, hAct, redexSpliceOps])).2
              fin_cases t
              · exact htNe0 rfl
              · exact h1 rfl
              · exact h2 rfl
            | commute k0 k1 k2 k3 =>
              have h1 := (hNotOps (.port y 1, .idle (.spawn lo y ⟨2, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).1
              have h2 := (hNotOps (.port y 2, .idle (.spawn lo y ⟨3, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).1
              fin_cases t
              · exact htNe0 rfl
              · exact h1 rfl
              · exact h2 rfl
            | eraseLeft =>
              have h1 := (hNotOps (.port y 1, .idle (.spawn lo y ⟨0, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).1
              have h2 := (hNotOps (.port y 2, .idle (.spawn lo y ⟨1, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).1
              fin_cases t
              · exact htNe0 rfl
              · exact h1 rfl
              · exact h2 rfl
            | eraseRight =>
              have hHiE := (classify_eraseRight_kinds hAct).2
              rw [hHi, NodeStatus.live.injEq] at hySt
              rw [← hySt, hHiE] at htAct
              exact htNe0 (Fin.ext (of_decide_eq_true htAct))
            | eraseVacuum =>
              have hHiE := (classify_eraseVacuum_kinds hAct).2
              rw [hHi, NodeStatus.live.injEq] at hySt
              rw [← hySt, hHiE] at htAct
              exact htNe0 (Fin.ext (of_decide_eq_true htAct))
          have hyNotSpawn : ∀ i : Fin 4, y ≠ .spawn lo hi i := by
            intro i hEq
            have hF := hSpawnFresh i
            rw [← hEq, hySt] at hF
            cases hF
          left
          refine ⟨y, ky, t, rfl, ?_, htAct⟩
          cases hAct : act with
          | annihilate => simp [N', redexStatusUpdate, hAct, hyNeLo, hyNeHi, hySt]
          | eraseVacuum => simp [N', redexStatusUpdate, hAct, hyNeLo, hyNeHi, hySt]
          | commute _ _ _ _ => simp [N', redexStatusUpdate, hAct, hyNeLo, hyNeHi, hyNotSpawn, hySt]
          | eraseLeft => simp [N', redexStatusUpdate, hAct, hyNeLo, hyNeHi, hyNotSpawn, hySt]
          | eraseRight => simp [N', redexStatusUpdate, hAct, hyNeLo, hyNeHi, hyNotSpawn, hySt]
        · exact Or.inr ⟨i, rfl⟩
      · cases hAct : act with
        | annihilate => simp only [isNewPort, hAct, isNewPortOf] at hNew
        | eraseVacuum => simp only [isNewPort, hAct, isNewPortOf] at hNew
        | eraseLeft =>
          simp only [isNewPort, hAct, isNewPortOf] at hNew
          rcases hNew with ⟨i, hi01, rfl | rfl⟩
          · left
            refine ⟨.spawn lo hi i, .era, 0, rfl, ?_, rfl⟩
            rcases hi01 with h0 | h1
            · have hiEq : i = 0 := Fin.ext h0
              subst hiEq
              simp [N', redexStatusUpdate, hAct, hSpawnNeLo 0, hSpawnNeHi 0]
            · have hiEq : i = 1 := Fin.ext h1
              subst hiEq
              simp [N', redexStatusUpdate, hAct, hSpawnNeLo 1, hSpawnNeHi 1]
          · rcases hi01 with h0 | h1
            · have hiEq : i = ⟨0, by decide⟩ := Fin.ext h0
              subst hiEq
              exact False.elim ((hNotOps (.port hi 1, .idle (.spawn lo hi ⟨0, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).2 rfl)
            · have hiEq : i = ⟨1, by decide⟩ := Fin.ext h1
              subst hiEq
              exact False.elim ((hNotOps (.port hi 2, .idle (.spawn lo hi ⟨1, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).2 rfl)
        | eraseRight =>
          simp only [isNewPort, hAct, isNewPortOf] at hNew
          rcases hNew with ⟨i, hi01, rfl | rfl⟩
          · left
            refine ⟨.spawn lo hi i, .era, 0, rfl, ?_, rfl⟩
            rcases hi01 with h0 | h1
            · have hiEq : i = 0 := Fin.ext h0
              subst hiEq
              simp [N', redexStatusUpdate, hAct, hSpawnNeLo 0, hSpawnNeHi 0]
            · have hiEq : i = 1 := Fin.ext h1
              subst hiEq
              simp [N', redexStatusUpdate, hAct, hSpawnNeLo 1, hSpawnNeHi 1]
          · rcases hi01 with h0 | h1
            · have hiEq : i = ⟨0, by decide⟩ := Fin.ext h0
              subst hiEq
              exact False.elim ((hNotOps (.port lo 1, .idle (.spawn lo hi ⟨0, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).2 rfl)
            · have hiEq : i = ⟨1, by decide⟩ := Fin.ext h1
              subst hiEq
              exact False.elim ((hNotOps (.port lo 2, .idle (.spawn lo hi ⟨1, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).2 rfl)
        | commute k0 k1 k2 k3 =>
          have ⟨_, _, hk0, hk1, hk2, hk3⟩ := classify_non_era hAct
          simp only [isNewPort, hAct, isNewPortOf] at hNew
          rcases hNew with ⟨i, s, rfl | rfl⟩
          · left
            fin_cases i
            · exact ⟨.spawn lo hi 0, k0, s, rfl,
                by simp [N', redexStatusUpdate, hAct, hSpawnNeLo 0, hSpawnNeHi 0],
                portActive_of_ne_era hk0 s⟩
            · exact ⟨.spawn lo hi 1, k1, s, rfl,
                by simp [N', redexStatusUpdate, hAct, hSpawnNeLo 1, hSpawnNeHi 1],
                portActive_of_ne_era hk1 s⟩
            · exact ⟨.spawn lo hi 2, k2, s, rfl,
                by simp [N', redexStatusUpdate, hAct, hSpawnNeLo 2, hSpawnNeHi 2],
                portActive_of_ne_era hk2 s⟩
            · exact ⟨.spawn lo hi 3, k3, s, rfl,
                by simp [N', redexStatusUpdate, hAct, hSpawnNeLo 3, hSpawnNeHi 3],
                portActive_of_ne_era hk3 s⟩
          · fin_cases i <;> fin_cases s
            · exact False.elim ((hNotOps (.port lo 1, .idle (.spawn lo hi ⟨0, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).2 rfl)
            · exact False.elim ((hNotOps (.idle (.spawn lo hi ⟨0, by decide⟩) 1, .idle (.spawn lo hi ⟨2, by decide⟩) 1)
                (by simp [ops, hAct, redexSpliceOps])).1 rfl)
            · exact False.elim ((hNotOps (.idle (.spawn lo hi ⟨0, by decide⟩) 2, .idle (.spawn lo hi ⟨3, by decide⟩) 1)
                (by simp [ops, hAct, redexSpliceOps])).1 rfl)
            · exact False.elim ((hNotOps (.port lo 2, .idle (.spawn lo hi ⟨1, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).2 rfl)
            · exact False.elim ((hNotOps (.idle (.spawn lo hi ⟨1, by decide⟩) 1, .idle (.spawn lo hi ⟨2, by decide⟩) 2)
                (by simp [ops, hAct, redexSpliceOps])).1 rfl)
            · exact False.elim ((hNotOps (.idle (.spawn lo hi ⟨1, by decide⟩) 2, .idle (.spawn lo hi ⟨3, by decide⟩) 2)
                (by simp [ops, hAct, redexSpliceOps])).1 rfl)
            · exact False.elim ((hNotOps (.port hi 1, .idle (.spawn lo hi ⟨2, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).2 rfl)
            · exact False.elim ((hNotOps (.idle (.spawn lo hi ⟨0, by decide⟩) 1, .idle (.spawn lo hi ⟨2, by decide⟩) 1)
                (by simp [ops, hAct, redexSpliceOps])).2 rfl)
            · exact False.elim ((hNotOps (.idle (.spawn lo hi ⟨1, by decide⟩) 1, .idle (.spawn lo hi ⟨2, by decide⟩) 2)
                (by simp [ops, hAct, redexSpliceOps])).2 rfl)
            · exact False.elim ((hNotOps (.port hi 2, .idle (.spawn lo hi ⟨3, by decide⟩) 0)
                (by simp [ops, hAct, redexSpliceOps])).2 rfl)
            · exact False.elim ((hNotOps (.idle (.spawn lo hi ⟨0, by decide⟩) 2, .idle (.spawn lo hi ⟨3, by decide⟩) 1)
                (by simp [ops, hAct, redexSpliceOps])).2 rfl)
            · exact False.elim ((hNotOps (.idle (.spawn lo hi ⟨1, by decide⟩) 2, .idle (.spawn lo hi ⟨3, by decide⟩) 2)
                (by simp [ops, hAct, redexSpliceOps])).2 rfl)
  -- Assemble all 5 conjuncts of `ValidNet N'`
  refine ⟨hw', ?_, ?_, ?_, ?_⟩
  · -- Inv 2: fresh nodes stay wired to their own idle shadows
    intro x hxFresh s
    have hxNotS : ¬ S (.port x s) := by
      rintro (⟨hL, _, _⟩ | hNew)
      · rcases hL with ⟨y, ky, t, hEq, hySt, _⟩ | ⟨i, hEq⟩
        · obtain rfl := (WireEnd.port.inj hEq).1
          have hxNotLoHi : x ≠ lo ∧ x ≠ hi := by
            constructor <;> intro h <;> subst h <;> simp [redexStatusUpdate] at hxFresh
          cases hAct : act <;>
            simp only [redexStatusUpdate, hAct, hxNotLoHi.1, hxNotLoHi.2, or_self, ↓reduceIte] at hxFresh
          · rw [hySt] at hxFresh; cases hxFresh
          · split_ifs at hxFresh; rw [hySt] at hxFresh; cases hxFresh
          · split_ifs at hxFresh; rw [hySt] at hxFresh; cases hxFresh
          · split_ifs at hxFresh; rw [hySt] at hxFresh; cases hxFresh
          · rw [hySt] at hxFresh; cases hxFresh
        · cases hEq
      · cases hAct : act with
        | annihilate => simp only [isNewPort, hAct, isNewPortOf] at hNew
        | eraseVacuum => simp only [isNewPort, hAct, isNewPortOf] at hNew
        | eraseLeft =>
          simp only [isNewPort, hAct, isNewPortOf] at hNew
          rcases hNew with ⟨i, hi01, hEq | hEq⟩
          · obtain rfl := (WireEnd.port.inj hEq).1
            rcases hi01 with h0 | h1
            · have hiEq : i = 0 := Fin.ext h0
              subst hiEq
              simp [redexStatusUpdate, hAct, hSpawnNeLo 0, hSpawnNeHi 0] at hxFresh
            · have hiEq : i = 1 := Fin.ext h1
              subst hiEq
              simp [redexStatusUpdate, hAct, hSpawnNeLo 1, hSpawnNeHi 1] at hxFresh
          · cases hEq
        | eraseRight =>
          simp only [isNewPort, hAct, isNewPortOf] at hNew
          rcases hNew with ⟨i, hi01, hEq | hEq⟩
          · obtain rfl := (WireEnd.port.inj hEq).1
            rcases hi01 with h0 | h1
            · have hiEq : i = 0 := Fin.ext h0
              subst hiEq
              simp [redexStatusUpdate, hAct, hSpawnNeLo 0, hSpawnNeHi 0] at hxFresh
            · have hiEq : i = 1 := Fin.ext h1
              subst hiEq
              simp [redexStatusUpdate, hAct, hSpawnNeLo 1, hSpawnNeHi 1] at hxFresh
          · cases hEq
        | commute k0 k1 k2 k3 =>
          simp only [isNewPort, hAct, isNewPortOf] at hNew
          rcases hNew with ⟨i, _, hEq | hEq⟩
          · obtain rfl := (WireEnd.port.inj hEq).1
            fin_cases i
            · simp [redexStatusUpdate, hAct, hSpawnNeLo 0, hSpawnNeHi 0] at hxFresh
            · simp [redexStatusUpdate, hAct, hSpawnNeLo 1, hSpawnNeHi 1] at hxFresh
            · simp [redexStatusUpdate, hAct, hSpawnNeLo 2, hSpawnNeHi 2] at hxFresh
            · simp [redexStatusUpdate, hAct, hSpawnNeLo 3, hSpawnNeHi 3] at hxFresh
          · cases hEq
    have hxOldFresh : N.status x = .fresh := by
      have hxNotLoHi : x ≠ lo ∧ x ≠ hi := by
        constructor <;> intro h <;> subst h <;> simp [redexStatusUpdate] at hxFresh
      cases hAct : act <;> simp [redexStatusUpdate, hAct, hxNotLoHi.1, hxNotLoHi.2] at hxFresh
      · exact hxFresh
      · split_ifs at hxFresh; exact hxFresh
      · split_ifs at hxFresh; exact hxFresh
      · split_ifs at hxFresh; exact hxFresh
      · exact hxFresh
    change spliceList N.wire ops (.port x s) = .idle x s
    rw [hSpliceCl.2 (.port x s) hxNotS]
    exact hValid.2.1 x hxOldFresh s
  · -- Inv 3: inactive ports of live nodes (`ERA` aux ports 1, 2) stay wired to idle shadows
    intro x k hxLive s hsInact
    have hxNotLoHi : x ≠ lo ∧ x ≠ hi := by
      constructor <;> intro h <;> subst h <;> simp [redexStatusUpdate] at hxLive
    have hsNe0 : s ≠ 0 := by
      cases k with
      | era => intro rfl; cases hsInact
      | con => cases hsInact
      | dup _ => cases hsInact
      | sup _ => cases hsInact
    have hxNotS : ¬ S (.port x s) := by
      rintro (⟨hL, _, _⟩ | hNew)
      · rcases hL with ⟨y, ky, t, hEq, hySt, htAct⟩ | ⟨i, hEq⟩
        · obtain ⟨rfl, rfl⟩ := WireEnd.port.inj hEq
          cases hAct : act <;>
            simp [redexStatusUpdate, hAct, hxNotLoHi.1, hxNotLoHi.2] at hxLive
          · rw [hySt, NodeStatus.live.injEq] at hxLive; rw [← hxLive, htAct] at hsInact; cases hsInact
          · split_ifs at hxLive with h0 h1 h2 h3
            · rw [h0, hSpawnFresh] at hySt; cases hySt
            · rw [h1, hSpawnFresh] at hySt; cases hySt
            · rw [h2, hSpawnFresh] at hySt; cases hySt
            · rw [h3, hSpawnFresh] at hySt; cases hySt
            · rw [hySt, NodeStatus.live.injEq] at hxLive; rw [← hxLive, htAct] at hsInact; cases hsInact
          · split_ifs at hxLive with h01
            · rcases h01 with rfl | rfl <;> rw [hSpawnFresh] at hySt <;> cases hySt
            · rw [hySt, NodeStatus.live.injEq] at hxLive; rw [← hxLive, htAct] at hsInact; cases hsInact
          · split_ifs at hxLive with h01
            · rcases h01 with rfl | rfl <;> rw [hSpawnFresh] at hySt <;> cases hySt
            · rw [hySt, NodeStatus.live.injEq] at hxLive; rw [← hxLive, htAct] at hsInact; cases hsInact
          · rw [hySt, NodeStatus.live.injEq] at hxLive; rw [← hxLive, htAct] at hsInact; cases hsInact
        · cases hEq
      · cases hAct : act with
        | annihilate => simp only [isNewPort, hAct, isNewPortOf] at hNew
        | eraseVacuum => simp only [isNewPort, hAct, isNewPortOf] at hNew
        | eraseLeft =>
          simp only [isNewPort, hAct, isNewPortOf] at hNew
          rcases hNew with ⟨_, _, hEq | hEq⟩
          · exact hsNe0 (WireEnd.port.inj hEq).2
          · cases hEq
        | eraseRight =>
          simp only [isNewPort, hAct, isNewPortOf] at hNew
          rcases hNew with ⟨_, _, hEq | hEq⟩
          · exact hsNe0 (WireEnd.port.inj hEq).2
          · cases hEq
        | commute k0 k1 k2 k3 =>
          have ⟨_, _, hk0, hk1, hk2, hk3⟩ := classify_non_era hAct
          simp only [isNewPort, hAct, isNewPortOf] at hNew
          rcases hNew with ⟨i, _, hEq | hEq⟩
          · obtain rfl := (WireEnd.port.inj hEq).1
            fin_cases i
            · simp [redexStatusUpdate, hAct, hSpawnNeLo 0, hSpawnNeHi 0] at hxLive
              rw [← hxLive, portActive_of_ne_era hk0] at hsInact; cases hsInact
            · simp [redexStatusUpdate, hAct, hSpawnNeLo 1, hSpawnNeHi 1] at hxLive
              rw [← hxLive, portActive_of_ne_era hk1] at hsInact; cases hsInact
            · simp [redexStatusUpdate, hAct, hSpawnNeLo 2, hSpawnNeHi 2] at hxLive
              rw [← hxLive, portActive_of_ne_era hk2] at hsInact; cases hsInact
            · simp [redexStatusUpdate, hAct, hSpawnNeLo 3, hSpawnNeHi 3] at hxLive
              rw [← hxLive, portActive_of_ne_era hk3] at hsInact; cases hsInact
          · cases hEq
    change spliceList N.wire ops (.port x s) = .idle x s
    rw [hSpliceCl.2 (.port x s) hxNotS]
    cases hAct : act <;> simp [redexStatusUpdate, hAct, hxNotLoHi.1, hxNotLoHi.2] at hxLive
    · exact hValid.2.2.1 x k hxLive s hsInact
    · split_ifs at hxLive with h0 h1 h2 h3
      · subst h0; exact hValid.2.1 _ (hSpawnFresh _) s
      · subst h1; exact hValid.2.1 _ (hSpawnFresh _) s
      · subst h2; exact hValid.2.1 _ (hSpawnFresh _) s
      · subst h3; exact hValid.2.1 _ (hSpawnFresh _) s
      · exact hValid.2.2.1 x k hxLive s hsInact
    · split_ifs at hxLive with h01
      · rcases h01 with rfl | rfl <;> exact hValid.2.1 _ (hSpawnFresh _) s
      · exact hValid.2.2.1 x k hxLive s hsInact
    · split_ifs at hxLive with h01
      · rcases h01 with rfl | rfl <;> exact hValid.2.1 _ (hSpawnFresh _) s
      · exact hValid.2.2.1 x k hxLive s hsInact
    · exact hValid.2.2.1 x k hxLive s hsInact
  · -- Inv 4: `IsLiveEndpoint N'` closed under `N'.wire`
    intro e he
    have hPair := (hLiveIff e).mp he
    exact (hLiveIff (N'.wire e)).mpr (hSpliceCl.1 e hPair.1 hPair.2)
  · -- Inv 5: `LiveAncFresh` preserved unconditionally
    intro x z ⟨kx, hxLive⟩ hCont
    have hxNotLoHi : x ≠ lo ∧ x ≠ hi := by
      constructor <;> intro h <;> subst h <;> simp [redexStatusUpdate] at hxLive
    -- Show z is neither lo, nor hi, nor any `spawn lo hi i`, and `N.status z = .fresh`
    have hzOldFresh : N.status z = .fresh ∧ z ≠ lo ∧ z ≠ hi ∧
        (∀ i : Fin 4, z ≠ .spawn lo hi i) := by
      by_cases hxSp : ∃ i : Fin 4, x = .spawn lo hi i
      · rcases hxSp with ⟨i, rfl⟩
        have hLoSp : Contains lo (.spawn lo hi i) := Or.inl rfl
        have hLoZ : Contains lo z := contains_trans hLoSp hCont
        have hzF : N.status z = .fresh := hValid.2.2.2.2 lo z ⟨kLo, hLo⟩ hLoZ
        refine ⟨hzF, (fun h => by rw [h, hLo] at hzF; cases hzF),
          (fun h => by rw [h, hHi] at hzF; cases hzF), ?_⟩
        intro j hEq
        subst hEq
        have hd := contains_depth hCont
        unfold nodeDepth at hd
        omega
      · have hxOldLive : N.status x = .live kx := by
          cases hAct : act <;> simp [redexStatusUpdate, hAct, hxNotLoHi.1, hxNotLoHi.2] at hxLive
          · exact hxLive
          · split_ifs at hxLive with h0 h1 h2 h3
            · exact False.elim (hxSp ⟨⟨0, by decide⟩, h0⟩)
            · exact False.elim (hxSp ⟨⟨1, by decide⟩, h1⟩)
            · exact False.elim (hxSp ⟨⟨2, by decide⟩, h2⟩)
            · exact False.elim (hxSp ⟨⟨3, by decide⟩, h3⟩)
            · exact hxLive
          · split_ifs at hxLive with h01
            · rcases h01 with h0 | h1
              · exact False.elim (hxSp ⟨⟨0, by decide⟩, h0⟩)
              · exact False.elim (hxSp ⟨⟨1, by decide⟩, h1⟩)
            · exact hxLive
          · split_ifs at hxLive with h01
            · rcases h01 with h0 | h1
              · exact False.elim (hxSp ⟨⟨0, by decide⟩, h0⟩)
              · exact False.elim (hxSp ⟨⟨1, by decide⟩, h1⟩)
            · exact hxLive
          · exact hxLive
        have hzF : N.status z = .fresh := hValid.2.2.2.2 x z ⟨kx, hxOldLive⟩ hCont
        refine ⟨hzF, (fun h => by rw [h, hLo] at hzF; cases hzF),
          (fun h => by rw [h, hHi] at hzF; cases hzF), ?_⟩
        intro j hEq
        subst hEq
        unfold Contains at hCont
        rcases hCont with rfl | rfl | hCLo | hCHi
        · exact hxNotLoHi.1 rfl
        · exact hxNotLoHi.2 rfl
        · have hF := hValid.2.2.2.2 x lo ⟨kx, hxOldLive⟩ hCLo
          rw [hLo] at hF; cases hF
        · have hF := hValid.2.2.2.2 x hi ⟨kx, hxOldLive⟩ hCHi
          rw [hHi] at hF; cases hF
    cases hAct : act with
    | annihilate => simp [redexStatusUpdate, hzOldFresh.2.1, hzOldFresh.2.2.1, hzOldFresh.1]
    | eraseVacuum => simp [redexStatusUpdate, hzOldFresh.2.1, hzOldFresh.2.2.1, hzOldFresh.1]
    | commute _ _ _ _ => simp [redexStatusUpdate, hzOldFresh.2.1, hzOldFresh.2.2.1, hzOldFresh.2.2.2, hzOldFresh.1]
    | eraseLeft => simp [redexStatusUpdate, hzOldFresh.2.1, hzOldFresh.2.2.1, hzOldFresh.2.2.2, hzOldFresh.1]
    | eraseRight => simp [redexStatusUpdate, hzOldFresh.2.1, hzOldFresh.2.2.1, hzOldFresh.2.2.2, hzOldFresh.1]

/-- Distinct active redexes in any valid net are strictly vertex-disjoint. -/
private theorem active_redexes_disjoint {N : Net} (hValid : ValidNet N)
    {u₁ v₁ u₂ v₂ : NodeId}
    (h1 : IsActiveRedex N u₁ v₁) (h2 : IsActiveRedex N u₂ v₂)
    (hNe : ¬ SameRedex u₁ v₁ u₂ v₂) :
    u₁ ≠ u₂ ∧ u₁ ≠ v₂ ∧ v₁ ≠ u₂ ∧ v₁ ≠ v₂ := by
  have h1s : N.wire (.port v₁ 0) = .port u₁ 0 := rin_wiring_symm hValid.1 h1.2.2.2
  have h2s : N.wire (.port v₂ 0) = .port u₂ 0 := rin_wiring_symm hValid.1 h2.2.2.2
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro heq; subst heq
    have hv := h1.2.2.2.symm.trans h2.2.2.2
    exact hNe (Or.inl ⟨rfl, (WireEnd.port.inj hv).1⟩)
  · intro heq; subst heq
    have hv := h1.2.2.2.symm.trans h2s
    exact hNe (Or.inr ⟨rfl, (WireEnd.port.inj hv).1⟩)
  · intro heq; subst heq
    have hu := h1s.symm.trans h2.2.2.2
    exact hNe (Or.inr ⟨(WireEnd.port.inj hu).1, rfl⟩)
  · intro heq; subst heq
    have hu := h1s.symm.trans h2s
    exact hNe (Or.inl ⟨(WireEnd.port.inj hu).1, rfl⟩)

/-- Firing one active redex leaves every distinct active redex intact as an active redex
    with identical agent kinds. -/
private theorem fireRedex_preserves_other_redex {N : Net} (hValid : ValidNet N)
    {u₁ v₁ u₂ v₂ : NodeId}
    (h1 : IsActiveRedex N u₁ v₁) (h2 : IsActiveRedex N u₂ v₂)
    (hNe : ¬ SameRedex u₁ v₁ u₂ v₂) :
    IsActiveRedex (fireRedex N u₁ v₁) u₂ v₂ ∧
    (fireRedex N u₁ v₁).status u₂ = N.status u₂ ∧
    (fireRedex N u₁ v₁).status v₂ = N.status v₂ := by
  have hCan1 := canonical_isActiveRedex hValid h1
  rcases hP1 : canonicalPair u₁ v₁ with ⟨lo₁, hi₁⟩
  rw [hP1] at hCan1
  rcases hCan1 with ⟨hne1, ⟨kLo₁, hLo₁⟩, ⟨kHi₁, hHi₁⟩, hW1⟩
  have hSame1 : SameRedex u₁ v₁ lo₁ hi₁ := by
    unfold canonicalPair at hP1
    split_ifs at hP1
    · obtain ⟨rfl, rfl⟩ := Prod.mk.inj hP1; exact Or.inl ⟨rfl, rfl⟩
    · obtain ⟨rfl, rfl⟩ := Prod.mk.inj hP1; exact Or.inr ⟨rfl, rfl⟩
  have hNeCan : ¬ SameRedex lo₁ hi₁ u₂ v₂ := by
    intro hS
    rcases hSame1 with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩
    · exact hNe hS
    · rcases hS with ⟨hA, hB⟩ | ⟨hA, hB⟩
      · exact hNe (Or.inr ⟨hB, hA⟩)
      · exact hNe (Or.inl ⟨hB, hA⟩)
  have hDisj := active_redexes_disjoint hValid ⟨hne1, ⟨kLo₁, hLo₁⟩, ⟨kHi₁, hHi₁⟩, hW1⟩ h2 hNeCan
  rcases h2 with ⟨hne2, ⟨ku2, hku2⟩, ⟨kv2, hkv2⟩, hW2⟩
  have hNotSpawnU2 : ∀ i : Fin 4, u₂ ≠ .spawn lo₁ hi₁ i := by
    intro i hEq
    have hF := hValid.2.2.2.2 lo₁ (.spawn lo₁ hi₁ i) ⟨kLo₁, hLo₁⟩ (Or.inl rfl)
    rw [← hEq, hku2] at hF; cases hF
  have hNotSpawnV2 : ∀ i : Fin 4, v₂ ≠ .spawn lo₁ hi₁ i := by
    intro i hEq
    have hF := hValid.2.2.2.2 lo₁ (.spawn lo₁ hi₁ i) ⟨kLo₁, hLo₁⟩ (Or.inl rfl)
    rw [← hEq, hkv2] at hF; cases hF
  have hStU2 : (fireRedex N u₁ v₁).status u₂ = N.status u₂ := by
    unfold fireRedex; rw [hP1]; dsimp only; rw [hLo₁, hHi₁]; dsimp only
    cases classifyInteraction kLo₁ kHi₁ <;>
      simp [redexStatusUpdate, hDisj.1.symm, hDisj.2.2.1.symm, hNotSpawnU2]
  have hStV2 : (fireRedex N u₁ v₁).status v₂ = N.status v₂ := by
    unfold fireRedex; rw [hP1]; dsimp only; rw [hLo₁, hHi₁]; dsimp only
    cases classifyInteraction kLo₁ kHi₁ <;>
      simp [redexStatusUpdate, hDisj.2.1.symm, hDisj.2.2.2.symm, hNotSpawnV2]
  -- Show `port u₂ 0` is untouched by `spliceList N.wire (redexSpliceOps lo₁ hi₁ act₁)`
  have hWireKeep : ∀ ops : List (WireEnd × WireEnd),
      (∀ p ∈ ops, p.1 ≠ p.2) →
      (∀ p ∈ ops, p.1 ≠ .port u₂ 0 ∧ p.1 ≠ .port v₂ 0 ∧ p.2 ≠ .port u₂ 0 ∧ p.2 ≠ .port v₂ 0) →
      ∀ w : WireEnd → WireEnd, IsPortWiring w → w (.port u₂ 0) = .port v₂ 0 →
        spliceList w ops (.port u₂ 0) = .port v₂ 0 := by
    intro ops
    induction ops with
    | nil => intro _ _ w _ hw2; exact hw2
    | cons hd tl ih =>
      intro hV hD w hw hw2
      have hhd := hV hd List.mem_cons_self
      have hhdD := hD hd List.mem_cons_self
      have hStep : splice w hd.1 hd.2 (.port u₂ 0) = .port v₂ 0 := by
        unfold splice
        by_cases hEq : w hd.1 = hd.2
        · simp [hEq, hw2]
        · have hwa : .port u₂ 0 ≠ w hd.1 := fun h => hhdD.2.1 (by rw [← hw2, h, hw.1])
          have hwb : .port u₂ 0 ≠ w hd.2 := fun h => hhdD.2.2.2 (by rw [← hw2, h, hw.1])
          simp [hEq, hhdD.1.symm, hhdD.2.2.1.symm, hwa, hwb, hw2]
      exact ih (fun p hp => hV p (List.mem_cons_of_mem _ hp))
        (fun p hp => hD p (List.mem_cons_of_mem _ hp))
        (splice w hd.1 hd.2)
        (thm_lqhc_port_map_interaction_net_confluence.1 hw hhd)
        hStep
  have hOpsD : ∀ p ∈ redexSpliceOps lo₁ hi₁ (classifyInteraction kLo₁ kHi₁),
      p.1 ≠ .port u₂ 0 ∧ p.1 ≠ .port v₂ 0 ∧ p.2 ≠ .port u₂ 0 ∧ p.2 ≠ .port v₂ 0 := by
    intro p hp
    cases hAct : classifyInteraction kLo₁ kHi₁ <;>
      simp only [hAct, redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false] at hp
    · rcases hp with rfl | rfl <;>
        exact ⟨fun h => hDisj.1 (WireEnd.port.inj h).1, fun h => hDisj.2.1 (WireEnd.port.inj h).1,
               fun h => hDisj.2.2.1 (WireEnd.port.inj h).1, fun h => hDisj.2.2.2 (WireEnd.port.inj h).1⟩
    · rcases hp with rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl
      · exact ⟨fun h => hDisj.1 (WireEnd.port.inj h).1, fun h => hDisj.2.1 (WireEnd.port.inj h).1, (fun h => by cases h), (fun h => by cases h)⟩
      · exact ⟨fun h => hDisj.1 (WireEnd.port.inj h).1, fun h => hDisj.2.1 (WireEnd.port.inj h).1, (fun h => by cases h), (fun h => by cases h)⟩
      · exact ⟨fun h => hDisj.2.2.1 (WireEnd.port.inj h).1, fun h => hDisj.2.2.2 (WireEnd.port.inj h).1, (fun h => by cases h), (fun h => by cases h)⟩
      · exact ⟨fun h => hDisj.2.2.1 (WireEnd.port.inj h).1, fun h => hDisj.2.2.2 (WireEnd.port.inj h).1, (fun h => by cases h), (fun h => by cases h)⟩
      · exact ⟨(fun h => by cases h), (fun h => by cases h), (fun h => by cases h), (fun h => by cases h)⟩
      · exact ⟨(fun h => by cases h), (fun h => by cases h), (fun h => by cases h), (fun h => by cases h)⟩
      · exact ⟨(fun h => by cases h), (fun h => by cases h), (fun h => by cases h), (fun h => by cases h)⟩
      · exact ⟨(fun h => by cases h), (fun h => by cases h), (fun h => by cases h), (fun h => by cases h)⟩
    · rcases hp with rfl | rfl <;>
        exact ⟨fun h => hDisj.2.2.1 (WireEnd.port.inj h).1, fun h => hDisj.2.2.2 (WireEnd.port.inj h).1, (fun h => by cases h), (fun h => by cases h)⟩
    · rcases hp with rfl | rfl <;>
        exact ⟨fun h => hDisj.1 (WireEnd.port.inj h).1, fun h => hDisj.2.1 (WireEnd.port.inj h).1, (fun h => by cases h), (fun h => by cases h)⟩
  have hNewWire0 : (fireRedex N u₁ v₁).wire (.port u₂ 0) = .port v₂ 0 := by
    unfold fireRedex; rw [hP1]; dsimp only; rw [hLo₁, hHi₁]; dsimp only
    exact hWireKeep _ (redexSpliceOps_valid lo₁ hi₁ hne1 _).1 hOpsD N.wire hValid.1 hW2
  exact ⟨⟨hne2, ⟨ku2, hStU2.trans hku2⟩, ⟨kv2, hStV2.trans hkv2⟩, hNewWire0⟩, hStU2, hStV2⟩

/-- Unconditional 1-step strong diamond property across ALL pairs of distinct active redexes
    (including shared auxiliary wires, self-loops, and 4-node fresh allocation). -/
private theorem fireRedex_diamond {N : Net} (hValid : ValidNet N)
    {u₁ v₁ u₂ v₂ : NodeId}
    (h1 : IsActiveRedex N u₁ v₁) (h2 : IsActiveRedex N u₂ v₂)
    (hNe : ¬ SameRedex u₁ v₁ u₂ v₂) :
    fireRedex (fireRedex N u₁ v₁) u₂ v₂ = fireRedex (fireRedex N u₂ v₂) u₁ v₁ := by
  have hCan1 := canonical_isActiveRedex hValid h1
  have hCan2 := canonical_isActiveRedex hValid h2
  rcases hP1 : canonicalPair u₁ v₁ with ⟨lo₁, hi₁⟩
  rcases hP2 : canonicalPair u₂ v₂ with ⟨lo₂, hi₂⟩
  rw [hP1] at hCan1
  rw [hP2] at hCan2
  rcases hCan1 with ⟨hne1, ⟨kLo₁, hLo₁⟩, ⟨kHi₁, hHi₁⟩, hW1⟩
  rcases hCan2 with ⟨hne2, ⟨kLo₂, hLo₂⟩, ⟨kHi₂, hHi₂⟩, hW2⟩
  have hNeCan : ¬ SameRedex lo₁ hi₁ lo₂ hi₂ := by
    intro hS
    have hSame1 : SameRedex u₁ v₁ lo₁ hi₁ := by
      unfold canonicalPair at hP1
      split_ifs at hP1
      · obtain ⟨rfl, rfl⟩ := Prod.mk.inj hP1; exact Or.inl ⟨rfl, rfl⟩
      · obtain ⟨rfl, rfl⟩ := Prod.mk.inj hP1; exact Or.inr ⟨rfl, rfl⟩
    have hSame2 : SameRedex u₂ v₂ lo₂ hi₂ := by
      unfold canonicalPair at hP2
      split_ifs at hP2
      · obtain ⟨rfl, rfl⟩ := Prod.mk.inj hP2; exact Or.inl ⟨rfl, rfl⟩
      · obtain ⟨rfl, rfl⟩ := Prod.mk.inj hP2; exact Or.inr ⟨rfl, rfl⟩
    rcases hSame1 with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩ <;> rcases hSame2 with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩ <;>
      rcases hS with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩
    all_goals first | exact hNe (Or.inl ⟨rfl, rfl⟩) | exact hNe (Or.inr ⟨rfl, rfl⟩)
  have hDisj := active_redexes_disjoint hValid
    ⟨hne1, ⟨kLo₁, hLo₁⟩, ⟨kHi₁, hHi₁⟩, hW1⟩ ⟨hne2, ⟨kLo₂, hLo₂⟩, ⟨kHi₂, hHi₂⟩, hW2⟩ hNeCan
  have hKeep2 := fireRedex_preserves_other_redex hValid
    ⟨hne1, ⟨kLo₁, hLo₁⟩, ⟨kHi₁, hHi₁⟩, hW1⟩ ⟨hne2, ⟨kLo₂, hLo₂⟩, ⟨kHi₂, hHi₂⟩, hW2⟩ hNeCan
  have hKeep1 := fireRedex_preserves_other_redex hValid
    ⟨hne2, ⟨kLo₂, hLo₂⟩, ⟨kHi₂, hHi₂⟩, hW2⟩ ⟨hne1, ⟨kLo₁, hLo₁⟩, ⟨kHi₁, hHi₁⟩, hW1⟩
    (fun hS => hNeCan (by rcases hS with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩; exact Or.inl ⟨rfl, rfl⟩; exact Or.inr ⟨rfl, rfl⟩))
  have hP1Self : canonicalPair lo₁ hi₁ = (lo₁, hi₁) := by
    have hId := canonicalPair_idem h1.1
    rw [hP1] at hId
    exact hId
  have hP2Self : canonicalPair lo₂ hi₂ = (lo₂, hi₂) := by
    have hId := canonicalPair_idem h2.1
    rw [hP2] at hId
    exact hId
  have hStLo2 : redexStatusUpdate N.status lo₁ hi₁ (classifyInteraction kLo₁ kHi₁) lo₂ = .live kLo₂ := by
    have h := hKeep2.2.1
    unfold fireRedex at h; rw [hP1Self] at h; dsimp only at h; rw [hLo₁, hHi₁] at h
    exact h.trans hLo₂
  have hStHi2 : redexStatusUpdate N.status lo₁ hi₁ (classifyInteraction kLo₁ kHi₁) hi₂ = .live kHi₂ := by
    have h := hKeep2.2.2
    unfold fireRedex at h; rw [hP1Self] at h; dsimp only at h; rw [hLo₁, hHi₁] at h
    exact h.trans hHi₂
  have hStLo1 : redexStatusUpdate N.status lo₂ hi₂ (classifyInteraction kLo₂ kHi₂) lo₁ = .live kLo₁ := by
    have h := hKeep1.2.1
    unfold fireRedex at h; rw [hP2Self] at h; dsimp only at h; rw [hLo₂, hHi₂] at h
    exact h.trans hLo₁
  have hStHi1 : redexStatusUpdate N.status lo₂ hi₂ (classifyInteraction kLo₂ kHi₂) hi₁ = .live kHi₁ := by
    have h := hKeep1.2.2
    unfold fireRedex at h; rw [hP2Self] at h; dsimp only at h; rw [hLo₂, hHi₂] at h
    exact h.trans hHi₁
  set act₁ := classifyInteraction kLo₁ kHi₁
  set act₂ := classifyInteraction kLo₂ kHi₂
  have hSpDisj : ∀ i j : Fin 4, NodeId.spawn lo₁ hi₁ i ≠ NodeId.spawn lo₂ hi₂ j :=
    fun _ _ h => hDisj.1 (NodeId.spawn.inj h).1
  have hSp1Not2 : ∀ i : Fin 4, NodeId.spawn lo₁ hi₁ i ≠ lo₂ ∧ NodeId.spawn lo₁ hi₁ i ≠ hi₂ := by
    intro i
    have hF := hValid.2.2.2.2 lo₁ (.spawn lo₁ hi₁ i) ⟨kLo₁, hLo₁⟩ (Or.inl rfl)
    exact ⟨(fun h => by rw [h, hLo₂] at hF; cases hF), (fun h => by rw [h, hHi₂] at hF; cases hF)⟩
  have hSp2Not1 : ∀ j : Fin 4, NodeId.spawn lo₂ hi₂ j ≠ lo₁ ∧ NodeId.spawn lo₂ hi₂ j ≠ hi₁ := by
    intro j
    have hF := hValid.2.2.2.2 lo₂ (.spawn lo₂ hi₂ j) ⟨kLo₂, hLo₂⟩ (Or.inl rfl)
    exact ⟨(fun h => by rw [h, hLo₁] at hF; cases hF), (fun h => by rw [h, hHi₁] at hF; cases hF)⟩
  -- Unfold both sides to status + spliceList
  unfold fireRedex
  rw [hP1, hP2]
  dsimp only
  rw [hLo₁, hHi₁, hLo₂, hHi₂]
  dsimp only
  rw [hStLo2, hStHi2, hStLo1, hStHi1]
  dsimp only
  change ({ status := redexStatusUpdate (redexStatusUpdate N.status lo₁ hi₁ act₁) lo₂ hi₂ act₂,
            wire := spliceList (spliceList N.wire (redexSpliceOps lo₁ hi₁ act₁)) (redexSpliceOps lo₂ hi₂ act₂) } : Net) =
         { status := redexStatusUpdate (redexStatusUpdate N.status lo₂ hi₂ act₂) lo₁ hi₁ act₁,
           wire := spliceList (spliceList N.wire (redexSpliceOps lo₂ hi₂ act₂)) (redexSpliceOps lo₁ hi₁ act₁) }
  generalize act₁ = a₁
  generalize act₂ = a₂
  congr 1
  · -- Status maps commute identically by disjoint update domains
    funext x
    by_cases hx1 : x = lo₁ ∨ x = hi₁
    · rcases hx1 with rfl | rfl
      · cases a₂ <;> simp [redexStatusUpdate, hDisj.1, hDisj.2.1, (hSp2Not1 _).1.symm]
      · cases a₂ <;> simp [redexStatusUpdate, hDisj.2.2.1, hDisj.2.2.2, (hSp2Not1 _).2.symm]
    · by_cases hx2 : x = lo₂ ∨ x = hi₂
      · rcases hx2 with rfl | rfl
        · cases a₁ <;> simp [redexStatusUpdate, hDisj.1.symm, hDisj.2.2.1.symm, (hSp1Not2 _).1.symm]
        · cases a₁ <;> simp [redexStatusUpdate, hDisj.2.1.symm, hDisj.2.2.2.symm, (hSp1Not2 _).2.symm]
      · by_cases hxS1 : ∃ i : Fin 4, x = .spawn lo₁ hi₁ i
        · rcases hxS1 with ⟨i, rfl⟩
          have hNotS2 : ∀ j : Fin 4, NodeId.spawn lo₁ hi₁ i ≠ .spawn lo₂ hi₂ j := hSpDisj i
          cases a₁ <;> cases a₂ <;>
            simp [redexStatusUpdate, hx1, hx2, hNotS2]
        · have hNotS1 : ∀ i : Fin 4, x ≠ .spawn lo₁ hi₁ i := fun i h => hxS1 ⟨i, h⟩
          cases a₁ <;> cases a₂ <;>
            simp [redexStatusUpdate, hx1, hx2, hNotS1]
  · -- Wire maps commute unconditionally via `spliceList_comm` from `LatticeQuantizationAndHyperbolicCrypto`
    have hOps1V := (redexSpliceOps_valid lo₁ hi₁ hne1 a₁).1
    have hOps2V := (redexSpliceOps_valid lo₂ hi₂ hne2 a₂).1
    have hEndOf : ∀ (lo hi : NodeId) (a : RuleAction) (p : WireEnd × WireEnd),
        p ∈ redexSpliceOps lo hi a → ∀ e, (e = p.1 ∨ e = p.2) →
        (∃ s, e = .port lo s ∨ e = .port hi s) ∨ (∃ i s, e = .idle (.spawn lo hi i) s) := by
      intro lo hi a p hp e he
      cases a <;> simp only [redexSpliceOps, List.mem_cons, List.not_mem_nil, or_false] at hp
      · rcases hp with rfl | rfl <;> rcases he with rfl | rfl
        · exact Or.inl ⟨1, Or.inl rfl⟩
        · exact Or.inl ⟨1, Or.inr rfl⟩
        · exact Or.inl ⟨2, Or.inl rfl⟩
        · exact Or.inl ⟨2, Or.inr rfl⟩
      · rcases hp with rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl <;> rcases he with rfl | rfl
        · exact Or.inl ⟨1, Or.inl rfl⟩
        · exact Or.inr ⟨⟨0, by decide⟩, 0, rfl⟩
        · exact Or.inl ⟨2, Or.inl rfl⟩
        · exact Or.inr ⟨⟨1, by decide⟩, 0, rfl⟩
        · exact Or.inl ⟨1, Or.inr rfl⟩
        · exact Or.inr ⟨⟨2, by decide⟩, 0, rfl⟩
        · exact Or.inl ⟨2, Or.inr rfl⟩
        · exact Or.inr ⟨⟨3, by decide⟩, 0, rfl⟩
        · exact Or.inr ⟨⟨0, by decide⟩, 1, rfl⟩
        · exact Or.inr ⟨⟨2, by decide⟩, 1, rfl⟩
        · exact Or.inr ⟨⟨0, by decide⟩, 2, rfl⟩
        · exact Or.inr ⟨⟨3, by decide⟩, 1, rfl⟩
        · exact Or.inr ⟨⟨1, by decide⟩, 1, rfl⟩
        · exact Or.inr ⟨⟨2, by decide⟩, 2, rfl⟩
        · exact Or.inr ⟨⟨1, by decide⟩, 2, rfl⟩
        · exact Or.inr ⟨⟨3, by decide⟩, 2, rfl⟩
      · rcases hp with rfl | rfl <;> rcases he with rfl | rfl
        · exact Or.inl ⟨1, Or.inr rfl⟩
        · exact Or.inr ⟨⟨0, by decide⟩, 0, rfl⟩
        · exact Or.inl ⟨2, Or.inr rfl⟩
        · exact Or.inr ⟨⟨1, by decide⟩, 0, rfl⟩
      · rcases hp with rfl | rfl <;> rcases he with rfl | rfl
        · exact Or.inl ⟨1, Or.inl rfl⟩
        · exact Or.inr ⟨⟨0, by decide⟩, 0, rfl⟩
        · exact Or.inl ⟨2, Or.inl rfl⟩
        · exact Or.inr ⟨⟨1, by decide⟩, 0, rfl⟩
    have hOpsDisj : ∀ p ∈ redexSpliceOps lo₁ hi₁ a₁, ∀ q ∈ redexSpliceOps lo₂ hi₂ a₂,
        p.1 ≠ q.1 ∧ p.1 ≠ q.2 ∧ p.2 ≠ q.1 ∧ p.2 ≠ q.2 := by
      have hTwoNe : ∀ (e₁ e₂ : WireEnd),
          ((∃ s, e₁ = .port lo₁ s ∨ e₁ = .port hi₁ s) ∨ (∃ i s, e₁ = .idle (.spawn lo₁ hi₁ i) s)) →
          ((∃ s, e₂ = .port lo₂ s ∨ e₂ = .port hi₂ s) ∨ (∃ j s, e₂ = .idle (.spawn lo₂ hi₂ j) s)) →
          e₁ ≠ e₂ := by
        intro e₁ e₂ hA hB hEq
        subst hEq
        rcases hA with ⟨s1, rfl | rfl⟩ | ⟨i, s1, rfl⟩ <;>
          rcases hB with ⟨s2, h2 | h2⟩ | ⟨j, s2, h2⟩
        · exact hDisj.1 (WireEnd.port.inj h2).1
        · exact hDisj.2.1 (WireEnd.port.inj h2).1
        · cases h2
        · exact hDisj.2.2.1 (WireEnd.port.inj h2).1
        · exact hDisj.2.2.2 (WireEnd.port.inj h2).1
        · cases h2
        · cases h2
        · cases h2
        · exact hSpDisj i j (WireEnd.idle.inj h2).1
      intro p hp q hq
      exact ⟨hTwoNe p.1 q.1 (hEndOf lo₁ hi₁ a₁ p hp p.1 (Or.inl rfl)) (hEndOf lo₂ hi₂ a₂ q hq q.1 (Or.inl rfl)),
             hTwoNe p.1 q.2 (hEndOf lo₁ hi₁ a₁ p hp p.1 (Or.inl rfl)) (hEndOf lo₂ hi₂ a₂ q hq q.2 (Or.inr rfl)),
             hTwoNe p.2 q.1 (hEndOf lo₁ hi₁ a₁ p hp p.2 (Or.inr rfl)) (hEndOf lo₂ hi₂ a₂ q hq q.1 (Or.inl rfl)),
             hTwoNe p.2 q.2 (hEndOf lo₁ hi₁ a₁ p hp p.2 (Or.inr rfl)) (hEndOf lo₂ hi₂ a₂ q hq q.2 (Or.inr rfl))⟩
    exact thm_lqhc_port_map_interaction_net_confluence.2.2.1
      (redexSpliceOps lo₁ hi₁ a₁) (redexSpliceOps lo₂ hi₂ a₂) N.wire
      hValid.1 hOps1V hOps2V hOpsDisj

private theorem redStep_strong_diamond {N A B : Net} (hValid : ValidNet N)
    (hA : RedStep N A) (hB : RedStep N B) :
    A = B ∨ (∃ C : Net, RedStep A C ∧ RedStep B C) := by
  rcases hA with ⟨u₁, v₁, hR1, rfl⟩
  rcases hB with ⟨u₂, v₂, hR2, rfl⟩
  by_cases hSame : SameRedex u₁ v₁ u₂ v₂
  · left
    rcases hSame with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩
    · rfl
    · exact fireRedex_symm N hR1.1
  · right
    refine ⟨fireRedex (fireRedex N u₁ v₁) u₂ v₂, ?_, ?_⟩
    · exact ⟨u₂, v₂, (fireRedex_preserves_other_redex hValid hR1 hR2 hSame).1, rfl⟩
    · refine ⟨u₁, v₁, (fireRedex_preserves_other_redex hValid hR2 hR1 ?_).1, ?_⟩
      · intro hS
        rcases hS with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩
        · exact hSame (Or.inl ⟨rfl, rfl⟩)
        · exact hSame (Or.inr ⟨rfl, rfl⟩)
      · exact fireRedex_diamond hValid hR1 hR2 hSame

private theorem redStar_preserves_valid {k : Nat} {N M : Net}
    (hValid : ValidNet N) (hStar : RedStar k N M) : ValidNet M := by
  induction hStar with
  | refl _ => exact hValid
  | step hSt _ ih =>
    rcases hSt with ⟨u, v, hR, rfl⟩
    exact ih (fireRedex_preserves_valid hValid hR)

private theorem redStar_trans {m n : Nat} {A B C : Net}
    (h1 : RedStar m A B) (h2 : RedStar n B C) : RedStar (m + n) A C := by
  induction h1 with
  | refl _ => simpa using h2
  | @step k' _ _ _ hSt _ ih =>
    have hEq : k' + 1 + n = (k' + n) + 1 := by omega
    rw [hEq]
    exact RedStar.step hSt (ih h2)

/-- Exact step-indexed strip lemma: `N ->^1 A` and `N ->^n B` join at `C` with `1 + p = n + q`. -/
private theorem redStar_strip {n : Nat} {N A B : Net}
    (hValid : ValidNet N) (hA : RedStep N A) (hB : RedStar n N B) :
    ∃ (C : Net) (p q : Nat), p ≤ n ∧ q ≤ 1 ∧ 1 + p = n + q ∧ RedStar p A C ∧ RedStar q B C := by
  induction hB generalizing A with
  | refl _ =>
    exact ⟨A, 0, 1, by omega, by omega, by omega, RedStar.refl A, RedStar.step hA (RedStar.refl A)⟩
  | @step k N B₁ B hStepB hRest ih =>
    have hValB1 : ValidNet B₁ := by
      rcases hStepB with ⟨u, v, hR, rfl⟩
      exact fireRedex_preserves_valid hValid hR
    rcases redStep_strong_diamond hValid hA hStepB with rfl | ⟨D, hAD, hB1D⟩
    · exact ⟨B, k, 0, by omega, by omega, by omega, hRest, RedStar.refl B⟩
    · rcases ih hValB1 hB1D with ⟨C, p', q', hp', hq', hEq, hDC, hBC⟩
      exact ⟨C, p' + 1, q', by omega, hq', by omega, RedStar.step hAD hDC, hBC⟩

/-- Exact step-indexed Church-Rosser confluence: any two reduction paths `N ->^m A` and `N ->^n B`
    join at a common `C` with exact step balance `m + p = n + q`. -/
private theorem redStar_church_rosser {m n : Nat} {N A B : Net}
    (hValid : ValidNet N) (hA : RedStar m N A) (hB : RedStar n N B) :
    ∃ (C : Net) (p q : Nat), p ≤ n ∧ q ≤ m ∧ m + p = n + q ∧ RedStar p A C ∧ RedStar q B C := by
  induction hA generalizing n B with
  | refl _ =>
    exact ⟨B, n, 0, by omega, by omega, by omega, hB, RedStar.refl B⟩
  | @step j N A₁ A hStepA hRestA ih =>
    have hValA1 : ValidNet A₁ := by
      rcases hStepA with ⟨u, v, hR, rfl⟩
      exact fireRedex_preserves_valid hValid hR
    rcases redStar_strip hValid hStepA hB with ⟨D, p₁, q₁, hp₁, hq₁, hEq1, hA1D, hBD⟩
    rcases ih hValA1 hA1D with ⟨C, p₂, q₂, hp₂, hq₂, hEq2, hAC, hDC⟩
    refine ⟨C, p₂, q₁ + q₂, by omega, by omega, by omega, hAC, redStar_trans hBD hDC⟩

private theorem redStar_normal_eq {k : Nat} {A C : Net}
    (hNF : IsNormalForm A) (hStar : RedStar k A C) : k = 0 ∧ A = C := by
  cases hStar with
  | refl _ => exact ⟨rfl, rfl⟩
  | step hSt _ => exact False.elim (hNF _ hSt)

/-- **Headline Theorem 1 (`thm_rin_typed_half_edge_full_diamond_and_church_rosser`):**
    Complete typed `CON | DUP L | SUP L | ERA` half-edge port-map interaction net closure:
    1. Every rewrite rule (`CON⋈CON`, `DUP(L)⋈DUP(L)`, `SUP(L)⋈SUP(L)`, `DUP(L)⋈SUP(L)`,
       `CON⋈DUP(L)`, `CON⋈SUP(L)`, `DUP(L₁)⋈SUP(L₂)` for `L₁ ≠ L₂`, `ERA⋈*`) preserves
       `ValidNet` (loopless involution `IsPortWiring`, port typing, and descendant freshness).
    2. Unconditional 1-step strong diamond property across ALL pairs of distinct active redexes
       (including shared auxiliary wires, self-loops, and deterministic 4-node fresh allocation).
    3. Multi-step exact step-indexed Church-Rosser confluence (`m + p = n + q`).
    4. Unique normal form and exact step-count invariance (`A = B ∧ m = n`) across every
       reduction schedule reaching normal form. -/
theorem thm_rin_typed_half_edge_full_diamond_and_church_rosser :
    (∀ N : Net, ∀ u v : NodeId, ValidNet N → IsActiveRedex N u v → ValidNet (fireRedex N u v)) ∧
    (∀ N : Net, ∀ u₁ v₁ u₂ v₂ : NodeId, ValidNet N →
      IsActiveRedex N u₁ v₁ → IsActiveRedex N u₂ v₂ → ¬ SameRedex u₁ v₁ u₂ v₂ →
      fireRedex (fireRedex N u₁ v₁) u₂ v₂ = fireRedex (fireRedex N u₂ v₂) u₁ v₁) ∧
    (∀ (m n : Nat) (N A B : Net), ValidNet N → RedStar m N A → RedStar n N B →
      ∃ (C : Net) (p q : Nat), p ≤ n ∧ q ≤ m ∧ m + p = n + q ∧
        RedStar p A C ∧ RedStar q B C) ∧
    (∀ (m n : Nat) (N A B : Net), ValidNet N →
      RedStar m N A → RedStar n N B → IsNormalForm A → IsNormalForm B →
      A = B ∧ m = n) := by
  refine ⟨fun _ _ _ hV hR => fireRedex_preserves_valid hV hR,
    fun _ _ _ _ _ hV h1 h2 hNe => fireRedex_diamond hV h1 h2 hNe,
    fun _ _ _ _ _ hV hA hB => redStar_church_rosser hV hA hB,
    ?_⟩
  intro m n N A B hV hA hB hNFA hNFB
  rcases redStar_church_rosser hV hA hB with ⟨C, p, q, _, _, hEq, hAC, hBC⟩
  rcases redStar_normal_eq hNFA hAC with ⟨rfl, rfl⟩
  rcases redStar_normal_eq hNFB hBC with ⟨rfl, hBCeq⟩
  exact ⟨hBCeq.symm, by omega⟩


/-! ## Section 2: `W(Γ₂₄)` Commuting-Facet `K_{2,2}` Squares and Three-Bank Embedding -/

/-- All unordered commuting facet pairs `(a < b)` across the 24 facets of the 24-cell. -/
def allCommutingPairs24 : Finset (Fin 24 × Fin 24) :=
  (Finset.univ ×ˢ Finset.univ).filter (fun p => p.1.val < p.2.val ∧ Vibe.adj24 p.1 p.2 = true)

/-- Cross-bank unordered commuting facet pairs across all 24 facets of the 24-cell. -/
def allCrossBankCommutingPairs24 : Finset (Fin 24 × Fin 24) :=
  allCommutingPairs24.filter (fun p => bankOf p.1 ≠ bankOf p.2)

/-- Ordered cross-bank commuting facet pairs inside the 18 downward cusp cones `S \ L`. -/
def downwardOrderedCrossBankPairs : Finset (Fin 24 × Fin 24) :=
  (downwardCones ×ˢ downwardCones).filter
    (fun p => Vibe.adj24 p.1 p.2 = true ∧ bankOf p.1 ≠ bankOf p.2)

/-- Quotient constructor for `RACG24` avoiding semireducible `Quot` unfolding mismatches. -/
def racgMk (w : List (Fin 24)) : RACG24 :=
  Quot.mk RACGStep w

/-- Right-multiplication of a Coxeter cell `g : RACG24` by a single facet generator `a : Fin 24`. -/
def racgMulR (g : RACG24) (a : Fin 24) : RACG24 :=
  Quot.lift (fun w => racgMk (w ++ [a])) (by
    intro u v hStep
    cases hStep with
    | inv w1 w2 x =>
      have h1 : (w1 ++ [x, x] ++ w2) ++ [a] = w1 ++ [x, x] ++ (w2 ++ [a]) := by
        simp [List.append_assoc]
      have h2 : (w1 ++ w2) ++ [a] = w1 ++ (w2 ++ [a]) := by simp [List.append_assoc]
      unfold racgMk
      rw [h1, h2]
      exact Quot.sound (RACGStep.inv w1 (w2 ++ [a]) x)
    | swap w1 w2 x y hxy =>
      have h1 : (w1 ++ [x, y] ++ w2) ++ [a] = w1 ++ [x, y] ++ (w2 ++ [a]) := by
        simp [List.append_assoc]
      have h2 : (w1 ++ [y, x] ++ w2) ++ [a] = w1 ++ [y, x] ++ (w2 ++ [a]) := by
        simp [List.append_assoc]
      unfold racgMk
      rw [h1, h2]
      exact Quot.sound (RACGStep.swap w1 (w2 ++ [a]) x y hxy)) g

/-- Group multiplication on `RACG24` induced by word concatenation. -/
def racgMul (g h : RACG24) : RACG24 :=
  Quot.lift
    (fun w1 => Quot.lift (fun w2 => racgMk (w1 ++ w2)) (by
      intro u v hStep
      cases hStep with
      | inv a b x =>
        have h1 : w1 ++ (a ++ [x, x] ++ b) = (w1 ++ a) ++ [x, x] ++ b := by simp [List.append_assoc]
        have h2 : w1 ++ (a ++ b) = (w1 ++ a) ++ b := by simp [List.append_assoc]
        unfold racgMk; rw [h1, h2]; exact Quot.sound (RACGStep.inv (w1 ++ a) b x)
      | swap a b x y hxy =>
        have h1 : w1 ++ (a ++ [x, y] ++ b) = (w1 ++ a) ++ [x, y] ++ b := by simp [List.append_assoc]
        have h2 : w1 ++ (a ++ [y, x] ++ b) = (w1 ++ a) ++ [y, x] ++ b := by simp [List.append_assoc]
        unfold racgMk; rw [h1, h2]; exact Quot.sound (RACGStep.swap (w1 ++ a) b x y hxy)) h)
    (by
      intro u v hStep
      induction h using Quot.ind with
      | _ w2 =>
        dsimp only
        cases hStep with
        | inv a b x =>
          have h1 : (a ++ [x, x] ++ b) ++ w2 = a ++ [x, x] ++ (b ++ w2) := by simp [List.append_assoc]
          have h2 : (a ++ b) ++ w2 = a ++ (b ++ w2) := by simp [List.append_assoc]
          unfold racgMk; rw [h1, h2]; exact Quot.sound (RACGStep.inv a (b ++ w2) x)
        | swap a b x y hxy =>
          have h1 : (a ++ [x, y] ++ b) ++ w2 = a ++ [x, y] ++ (b ++ w2) := by simp [List.append_assoc]
          have h2 : (a ++ [y, x] ++ b) ++ w2 = a ++ [y, x] ++ (b ++ w2) := by simp [List.append_assoc]
          unfold racgMk; rw [h1, h2]; exact Quot.sound (RACGStep.swap a (b ++ w2) x y hxy)) g

private theorem adj24_symm_rcfb (a b : Fin 24) :
    Vibe.RACGCartierFoataBijectionAndCensus.adj24 a b =
      Vibe.RACGCartierFoataBijectionAndCensus.adj24 b a := by
  revert a b; decide

private theorem adj24_eq_cusp (a b : Fin 24) :
    Vibe.RACGCartierFoataBijectionAndCensus.adj24 a b = Vibe.adj24 a b := by
  revert a b; decide

/-- Group inverse on `RACG24` induced by word reversal. -/
def racgInv (g : RACG24) : RACG24 :=
  Quot.lift (fun w => racgMk w.reverse) (by
    intro u v hStep
    cases hStep with
    | inv a b x =>
      have h1 : (a ++ [x, x] ++ b).reverse = b.reverse ++ [x, x] ++ a.reverse := by
        simp [List.reverse_append, List.append_assoc]
      have h2 : (a ++ b).reverse = b.reverse ++ a.reverse := by
        simp [List.reverse_append]
      unfold racgMk
      rw [h1, h2]
      exact Quot.sound (RACGStep.inv b.reverse a.reverse x)
    | swap a b x y hxy =>
      have h1 : (a ++ [x, y] ++ b).reverse = b.reverse ++ [y, x] ++ a.reverse := by
        simp [List.reverse_append, List.append_assoc]
      have h2 : (a ++ [y, x] ++ b).reverse = b.reverse ++ [x, y] ++ a.reverse := by
        simp [List.reverse_append, List.append_assoc]
      unfold racgMk
      rw [h1, h2]
      exact Quot.sound (RACGStep.swap b.reverse a.reverse y x
        (by rw [adj24_symm_rcfb]; exact hxy))) g

/-- Exact 1-hop adjacency in the Cayley graph `Cay(W(Γ_24), S)` of `{3,4,3,4}`. -/
def CayleyAdj24 (x y : RACG24) : Prop :=
  ∃ a : Fin 24, y = racgMulR x a

private theorem racgMulR_invol (g : RACG24) (a : Fin 24) :
    racgMulR (racgMulR g a) a = g := by
  induction g using Quot.ind with
  | _ w =>
    change Quot.mk RACGStep ((w ++ [a]) ++ [a]) = Quot.mk RACGStep w
    have h1 : (w ++ [a]) ++ [a] = w ++ [a, a] ++ [] := by simp [List.append_assoc]
    have h2 : w ++ [] = w := List.append_nil w
    exact (congrArg (Quot.mk RACGStep) h1).trans
      ((Quot.sound (RACGStep.inv w [] a)).trans (congrArg (Quot.mk RACGStep) h2))

private theorem racgMulR_comm (g : RACG24) (a b : Fin 24) (hab : Vibe.adj24 a b = true) :
    racgMulR (racgMulR g a) b = racgMulR (racgMulR g b) a := by
  have hab' : Vibe.RACGCartierFoataBijectionAndCensus.adj24 a b = true := by
    rw [adj24_eq_cusp]; exact hab
  induction g using Quot.ind with
  | _ w =>
    change Quot.mk RACGStep ((w ++ [a]) ++ [b]) = Quot.mk RACGStep ((w ++ [b]) ++ [a])
    have h1 : (w ++ [a]) ++ [b] = w ++ [a, b] ++ [] := by simp [List.append_assoc]
    have h2 : (w ++ [b]) ++ [a] = w ++ [b, a] ++ [] := by simp [List.append_assoc]
    rw [h1, h2]
    exact Quot.sound (RACGStep.swap w [] a b hab')

private theorem racgMul_assoc (x y z : RACG24) :
    racgMul (racgMul x y) z = racgMul x (racgMul y z) := by
  induction x using Quot.ind with
  | _ u =>
    induction y using Quot.ind with
    | _ v =>
      induction z using Quot.ind with
      | _ w =>
        change Quot.mk RACGStep ((u ++ v) ++ w) = Quot.mk RACGStep (u ++ (v ++ w))
        rw [List.append_assoc]

private theorem racgMul_one_left (x : RACG24) :
    racgMul (racgMk []) x = x := by
  induction x using Quot.ind with
  | _ w => rfl

private theorem racgMul_inv_left (g : RACG24) :
    racgMul (racgInv g) g = racgMk [] := by
  induction g using Quot.ind with
  | _ w =>
    change Quot.mk RACGStep (w.reverse ++ w) = Quot.mk RACGStep []
    induction w with
    | nil => rfl
    | cons a rest ih =>
      have h1 : (a :: rest).reverse ++ (a :: rest) = rest.reverse ++ [a, a] ++ rest := by
        simp [List.reverse_cons, List.append_assoc]
      rw [h1]
      exact (Quot.sound (RACGStep.inv rest.reverse rest a)).trans ih

private theorem racgMul_left_cancel {g x y : RACG24} (h : racgMul g x = racgMul g y) :
    x = y := by
  have h1 := congrArg (racgMul (racgInv g)) h
  rw [← racgMul_assoc, ← racgMul_assoc, racgMul_inv_left, racgMul_one_left, racgMul_one_left] at h1
  exact h1

private theorem racgMulR_eq_mul (g : RACG24) (a : Fin 24) :
    racgMulR g a = racgMul g (racgMk [a]) := by
  induction g using Quot.ind with
  | _ w => rfl

private theorem card_product_filter_eq_sum {α β : Type} [DecidableEq α] [DecidableEq β]
    (S : Finset α) (T : Finset β) (P : α × β → Prop) [DecidablePred P] :
    ((S ×ˢ T).filter P).card = ∑ a ∈ S, (T.filter (fun b => P (a, b))).card := by
  rw [Finset.card_filter, Finset.sum_product]
  refine Finset.sum_congr rfl (fun a _ => ?_)
  rw [Finset.card_filter]

private theorem comm_square_base_distinct (a b : Fin 24) (hab : Vibe.adj24 a b = true) :
    let e0 : RACG24 := racgMk []
    let ea : RACG24 := racgMk [a]
    let eb : RACG24 := racgMk [b]
    let eab : RACG24 := racgMk [a, b]
    e0 ≠ ea ∧ e0 ≠ eb ∧ e0 ≠ eab ∧ ea ≠ eb ∧ ea ≠ eab ∧ eb ≠ eab := by
  have hCheck : ∀ x y : Fin 24, Vibe.adj24 x y = true →
      (toCF (racgMk [])).val ≠ (toCF (racgMk [x])).val ∧
      (toCF (racgMk [])).val ≠ (toCF (racgMk [y])).val ∧
      (toCF (racgMk [])).val ≠ (toCF (racgMk [x, y])).val ∧
      (toCF (racgMk [x])).val ≠ (toCF (racgMk [y])).val ∧
      (toCF (racgMk [x])).val ≠ (toCF (racgMk [x, y])).val ∧
      (toCF (racgMk [y])).val ≠ (toCF (racgMk [x, y])).val := by
    decide
  have h := hCheck a b hab
  refine ⟨fun heq => h.1 (congrArg (fun g => (toCF g).val) heq),
          fun heq => h.2.1 (congrArg (fun g => (toCF g).val) heq),
          fun heq => h.2.2.1 (congrArg (fun g => (toCF g).val) heq),
          fun heq => h.2.2.2.1 (congrArg (fun g => (toCF g).val) heq),
          fun heq => h.2.2.2.2.1 (congrArg (fun g => (toCF g).val) heq),
          fun heq => h.2.2.2.2.2 (congrArg (fun g => (toCF g).val) heq)⟩

/-- **Headline Theorem 2 (`thm_rin_commuting_square_k22_and_three_bank_embedding`):**
    Bridged directly to `Vibe.RACGCartierFoataBijectionAndCensus` (`RACG24`, `adj24`, `toCF`),
    `Vibe.CuspGrowth` (`faceReflection`, `cuspShell`), and `Vibe.HyperbolicTreeOfKnowledge`
    (`24 = 8 + 8 + 8`, `18 = 6 + 6 + 6`, `downwardCommutingPairs`):
    1. Exact `adj24` consistency and three-bank decomposition (`24 = 8 + 8 + 8`, `18 = 6 + 6 + 6`):
       every 24-cell carries `96` unordered cross-bank commuting-facet squares overall and `60`
       unordered (`120` ordered) strictly cross-bank commuting-facet squares inside the `18`
       downward cusp cones `S \ L`, with `0` intra-bank commutations.
    2. For EVERY 24-cell `g : RACG24` and EVERY commuting pair `(a, b)` (`adj24 a b = true`),
       the reflections commute identically in BOTH `RACG24` (`g F_a F_b = g F_b F_a`) and
       `O^+(4,1; ℤ[√2])` (`faceReflection a * faceReflection b = faceReflection b * faceReflection a`).
    3. Every dynamic `CON⋈DUP` `K_{2,2}` 4-cycle embeds at **exact 1-hop Cayley dilation** on all
       4 internal edges across the 4 pairwise-distinct vertices `(g, g F_a, g F_b, g F_a F_b)`
       (strictly via cross-bank commuting reflections in `W(Γ_24)`, without claiming any 4-cycle
       embeds inside the single-bank tree subgroup `<S_6>`).
    4. Every single-bank tree growth subgroup `bankDownwardCones k` (`6` non-commuting generators)
       retains `12` disjoint 1-hop downward export cones (`downwardCones \ bankDownwardCones k`)
       for zero-collision `ERA` and wake export. -/
theorem thm_rin_commuting_square_k22_and_three_bank_embedding :
    (∀ a b : Fin 24, Vibe.RACGCartierFoataBijectionAndCensus.adj24 a b = Vibe.adj24 a b) ∧
    (allCommutingPairs24.card = 96 ∧
     allCrossBankCommutingPairs24.card = 96 ∧
     downwardCommutingPairs.card = 60 ∧
     downwardCrossBankCommutingPairs.card = 60 ∧
     downwardOrderedCrossBankPairs.card = 120 ∧
     downwardIntraBankCommutingPairs.card = 0) ∧
    (∀ (g : RACG24) (a b : Fin 24), Vibe.adj24 a b = true →
      let v00 := g
      let v10 := racgMulR g a
      let v01 := racgMulR g b
      let v11 := racgMulR (racgMulR g a) b
      v11 = racgMulR (racgMulR g b) a ∧
      Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection b) =
        Vibe.mat5Mul (Vibe.faceReflection b) (Vibe.faceReflection a) ∧
      (v00 ≠ v10 ∧ v00 ≠ v01 ∧ v00 ≠ v11 ∧ v10 ≠ v01 ∧ v10 ≠ v11 ∧ v01 ≠ v11) ∧
      (CayleyAdj24 v00 v10 ∧ CayleyAdj24 v00 v01 ∧ CayleyAdj24 v10 v11 ∧ CayleyAdj24 v01 v11)) ∧
    (∀ k : Fin 3,
      (bankSlots k).card = 8 ∧
      (bankDownwardCones k).card = 6 ∧
      (downwardCones \ bankDownwardCones k).card = 12 ∧
      Disjoint (bankDownwardCones k) (downwardCones \ bankDownwardCones k) ∧
      (∀ a b : Fin 24, a ∈ bankDownwardCones k → b ∈ bankDownwardCones k → Vibe.adj24 a b = false)) := by
  have hCardAll : allCommutingPairs24.card = 96 := by
    unfold allCommutingPairs24
    rw [card_product_filter_eq_sum]
    decide
  have hCardCross : allCrossBankCommutingPairs24.card = 96 := by
    unfold allCrossBankCommutingPairs24 allCommutingPairs24
    rw [Finset.filter_filter, card_product_filter_eq_sum]
    decide
  have hCardDownOrd : downwardOrderedCrossBankPairs.card = 120 := by
    unfold downwardOrderedCrossBankPairs
    rw [card_product_filter_eq_sum]
    decide
  have hHtok := thm_htok_three_bank_24cell_partition_and_18_cones
  have hExportCards : ∀ k : Fin 3, (downwardCones \ bankDownwardCones k).card = 12 := by decide
  have hNoIntra : ∀ k : Fin 3, ∀ a b : Fin 24,
      a ∈ bankDownwardCones k → b ∈ bankDownwardCones k → Vibe.adj24 a b = false := by decide
  refine ⟨adj24_eq_cusp,
    ⟨hCardAll, hCardCross, hHtok.2.2.2.2.2.2.1.1, hHtok.2.2.2.2.2.2.1.2.1,
     hCardDownOrd, hHtok.2.2.2.2.2.2.1.2.2.1⟩,
    ?_, ?_⟩
  · intro g a b hab
    have hCommR := racgMulR_comm g a b hab
    have hCommM := Vibe.thm_orthogonal_reflections_commute.2 a b hab
    have hBase := comm_square_base_distinct a b hab
    have h0 : g = racgMul g (racgMk []) := by
      induction g using Quot.ind with
      | _ w => change Quot.mk RACGStep w = Quot.mk RACGStep (w ++ []); simp
    have hA : racgMulR g a = racgMul g (racgMk [a]) := racgMulR_eq_mul g a
    have hB : racgMulR g b = racgMul g (racgMk [b]) := racgMulR_eq_mul g b
    have hAB : racgMulR (racgMulR g a) b = racgMul g (racgMk [a, b]) := by
      rw [racgMulR_eq_mul, racgMulR_eq_mul, racgMul_assoc]
      rfl
    have hNe0 : ∀ x : RACG24, racgMk [] ≠ x → g ≠ racgMul g x := by
      intro x hx hEq
      exact hx (racgMul_left_cancel (h0.symm.trans hEq))
    have hDist :
        g ≠ racgMulR g a ∧ g ≠ racgMulR g b ∧ g ≠ racgMulR (racgMulR g a) b ∧
        racgMulR g a ≠ racgMulR g b ∧ racgMulR g a ≠ racgMulR (racgMulR g a) b ∧
        racgMulR g b ≠ racgMulR (racgMulR g a) b := by
      rw [hAB, hA, hB]
      exact ⟨hNe0 _ hBase.1,
             hNe0 _ hBase.2.1,
             hNe0 _ hBase.2.2.1,
             fun h => hBase.2.2.2.1 (racgMul_left_cancel h),
             fun h => hBase.2.2.2.2.1 (racgMul_left_cancel h),
             fun h => hBase.2.2.2.2.2 (racgMul_left_cancel h)⟩
    exact ⟨hCommR, hCommM, hDist,
      ⟨⟨a, rfl⟩, ⟨b, rfl⟩, ⟨b, rfl⟩, ⟨a, hCommR⟩⟩⟩
  · intro k
    exact ⟨hHtok.1 k, (hHtok.2.2.2.2.2.1.2.2 k).1, hExportCards k,
      Finset.disjoint_sdiff, hNoIntra k⟩


/-! ## Section 3: Reversible Coupled `(Net, CoxeterPos, WakeSink)` Machine & Exact `T`-Step Rewind -/

/-- The five interaction-combinator rule classes plus 1-hop Coxeter placement (`coxeterStep`).
    Supercombinator `REF` unfolding is verified in the executable TS/Rust simulators. -/
inductive MachineRuleClass where
  | annihilateCon
  | annihilateDupSup
  | commute
  | eraseSplit
  | eraseVacuum
  | coxeterStep
  deriving DecidableEq, Repr

/-- Exact forward machine action: either fire an active redex `(u, v)` exporting its wake 1 hop
    outward into a downward cone `cone` (with cross-bank commuting facet pair `(commA, commB)`
    coupling any 4-node commutation spawn directly to a `K_{2,2}` square in `S.loc`), or perform
    a 1-hop Coxeter facet reflection `coxeterMove` on node `u`. -/
inductive MachineAction where
  | redex (u v : NodeId) (cone commA commB : Fin 24)
  | coxeterMove (u : NodeId) (facet : Fin 24) (cone : Fin 24)
  deriving DecidableEq, Repr

/-- Minimal fixed-width wake record emitted 1 hop outward into the `{3,4,3,4}` cusp sink
    (`≤ 8` splice endpoint witnesses, agent tags, downward cone index, commuting facet pair,
    and previous Coxeter coordinates of the 4 spawned nodes on commutation rules). -/
inductive WakeRecord where
  | redexRec
      (ruleClass : MachineRuleClass)
      (lo hi : NodeId)
      (kLo kHi : AgentKind)
      (cone commA commB : Fin 24)
      (spliceLog : List (WireEnd × Option WireEnd))
      (prevSpawnLoc : Option (RACG24 × RACG24 × RACG24 × RACG24))
  | coxeterRec
      (u : NodeId)
      (facet : Fin 24)
      (cone : Fin 24)

/-- Coupled reversible hyperbolic interaction-net machine state `(Net, CoxeterPos, WakeSink)`. -/
structure ReversibleMachine where
  net : Net
  loc : NodeId → RACG24
  wake : List WakeRecord

/-- Forward half-edge splice list emitting minimal 1-port undo witnesses. -/
def fwdSpliceList {P : Type} [DecidableEq P] :
    (P → P) → List (P × P) → (P → P) × List (P × Option P)
  | w, [] => (w, [])
  | w, (a, b) :: rest =>
    if w a = b then
      let res := fwdSpliceList w rest
      (res.1, (a, none) :: res.2)
    else
      let res := fwdSpliceList (splice w a b) rest
      (res.1, (a, some (w a)) :: res.2)

/-- Reverse half-edge splice list restoring the exact pre-step port wiring bit-for-bit. -/
def revSpliceList {P : Type} [DecidableEq P] :
    (P → P) → List (P × Option P) → P → P
  | w, [] => w
  | w, (a, optPa) :: rest =>
    let wPrev := revSpliceList w rest
    match optPa with
    | none => wPrev
    | some pa => splice wPrev a pa

/-- Exact single-splice inversion identity: `splice (splice w a b) a (w a) = w`. -/
private theorem rin_splice_inv {P : Type} [DecidableEq P] {w : P → P}
    (hw : IsPortWiring w) {a b : P} (hab : a ≠ b) (hwa : w a ≠ b) :
    splice (splice w a b) a (w a) = w := by
  have hwa_ne_a : w a ≠ a := hw.2 a
  have hwb_ne_b : w b ≠ b := hw.2 b
  have hwb_ne_a : w b ≠ a := fun h => hwa (rin_wiring_symm hw h)
  have hwa_ne_wb : w a ≠ w b := fun h => hab (rin_wiring_inj hw h)
  have hw'a : splice w a b a = b := by unfold splice; simp [hwa]
  have hw'b : splice w a b b = a := by unfold splice; simp [hwa, hab.symm]
  have hw'wa : splice w a b (w a) = w b := by unfold splice; simp [hwa, hwa_ne_a]
  have hw'wb : splice w a b (w b) = w a := by unfold splice; simp [hwa, hwb_ne_a, hwb_ne_b, hwa_ne_wb.symm]
  have hNe2 : splice w a b a ≠ w a := by rw [hw'a]; exact hwa.symm
  funext p
  unfold splice
  simp only [hwa, hwa.symm, hwa_ne_a, ↓reduceIte]
  by_cases h1 : p = a
  · subst h1; simp
  · by_cases h2 : p = w a
    · subst h2; simp [hwa_ne_a, hw.1 a]
    · by_cases h3 : p = b
      · subst h3; simp [hab.symm, hwa.symm]
      · by_cases h4 : p = w b
        · subst h4; simp [hwb_ne_a, hwa_ne_wb.symm, hwb_ne_b, hw.1 b]
        · simp [h1, h2, h3, h4]

private theorem fwdSpliceList_fst_eq {P : Type} [DecidableEq P]
    (ops : List (P × P)) (w : P → P) :
    (fwdSpliceList w ops).1 = spliceList w ops := by
  induction ops generalizing w with
  | nil => rfl
  | cons hd tl ih =>
    rcases hd with ⟨a, b⟩
    unfold fwdSpliceList spliceList
    by_cases h : w a = b
    · simp only [h, ↓reduceIte]
      have hs : splice w a b = w := by unfold splice; simp [h]
      rw [hs, ih w]
    · simp only [h, ↓reduceIte]
      exact ih (splice w a b)

private theorem revSpliceList_fwdSpliceList {P : Type} [DecidableEq P]
    (ops : List (P × P)) (hV : ∀ p ∈ ops, p.1 ≠ p.2) :
    ∀ w : P → P, IsPortWiring w →
      revSpliceList (fwdSpliceList w ops).1 (fwdSpliceList w ops).2 = w := by
  induction ops with
  | nil => intro w _; rfl
  | cons hd tl ih =>
    intro w hw
    rcases hd with ⟨a, b⟩
    have hab : a ≠ b := hV (a, b) List.mem_cons_self
    have htl : ∀ p ∈ tl, p.1 ≠ p.2 := fun p hp => hV p (List.mem_cons_of_mem _ hp)
    unfold fwdSpliceList
    by_cases hwa : w a = b
    · simp only [hwa, ↓reduceIte]
      unfold revSpliceList
      exact ih htl w hw
    · simp only [hwa, ↓reduceIte]
      unfold revSpliceList
      rw [ih htl (splice w a b) (thm_lqhc_port_map_interaction_net_confluence.1 hw hab)]
      exact rin_splice_inv hw hab hwa

/-- Rule-class classifier for `WakeRecord` tagging. -/
def classifyRuleClass (kLo kHi : AgentKind) : MachineRuleClass :=
  match classifyInteraction kLo kHi with
  | .annihilate =>
    match kLo with
    | .con => .annihilateCon
    | _ => .annihilateDupSup
  | .commute _ _ _ _ => .commute
  | .eraseLeft => .eraseSplit
  | .eraseRight => .eraseSplit
  | .eraseVacuum => .eraseVacuum

/-- Restore node statuses from `(lo, hi, kLo, kHi)` (exact inverse of `redexStatusUpdate`). -/
def restoreRedexStatus (st : NodeId → NodeStatus) (lo hi : NodeId) (kLo kHi : AgentKind) :
    NodeId → NodeStatus :=
  let act := classifyInteraction kLo kHi
  fun x =>
    if x = lo then .live kLo
    else if x = hi then .live kHi
    else match act with
      | .annihilate => st x
      | .eraseVacuum => st x
      | .eraseLeft =>
        if x = .spawn lo hi ⟨0, by decide⟩ ∨ x = .spawn lo hi ⟨1, by decide⟩ then .fresh
        else st x
      | .eraseRight =>
        if x = .spawn lo hi ⟨0, by decide⟩ ∨ x = .spawn lo hi ⟨1, by decide⟩ then .fresh
        else st x
      | .commute _ _ _ _ =>
        if x = .spawn lo hi ⟨0, by decide⟩ ∨ x = .spawn lo hi ⟨1, by decide⟩ ∨
           x = .spawn lo hi ⟨2, by decide⟩ ∨ x = .spawn lo hi ⟨3, by decide⟩ then .fresh
        else st x

/-- Update Coxeter cell coordinate of node `u` by 1-hop facet reflection `a : Fin 24`. -/
def locMove (loc : NodeId → RACG24) (u : NodeId) (a : Fin 24) : NodeId → RACG24 :=
  fun x => if x = u then racgMulR (loc u) a else loc x

/-- Couple 4-node commutation spawns `(n0, n1, n2, n3)` directly onto the 1-hop `K_{2,2}`
    commuting square `(g, g·a·b, g·a, g·b)` in `W(Γ_24)`, so all four internal `K_{2,2}` wires
    `(n0-n2, n0-n3, n1-n2, n1-n3)` realize exact 1-hop `CayleyAdj24` edges. -/
def commutePlaceLoc (loc : NodeId → RACG24) (lo hi : NodeId) (a b : Fin 24) :
    NodeId → RACG24 :=
  let g := loc lo
  fun x =>
    if x = .spawn lo hi ⟨0, by decide⟩ then g
    else if x = .spawn lo hi ⟨2, by decide⟩ then racgMulR g a
    else if x = .spawn lo hi ⟨3, by decide⟩ then racgMulR g b
    else if x = .spawn lo hi ⟨1, by decide⟩ then racgMulR (racgMulR g a) b
    else loc x

/-- Restore previous Coxeter cell coordinates on the 4 commutation spawn slots. -/
def restoreCommuteLoc (loc : NodeId → RACG24) (lo hi : NodeId)
    (prev : Option (RACG24 × RACG24 × RACG24 × RACG24)) : NodeId → RACG24 :=
  match prev with
  | none => loc
  | some (p0, p1, p2, p3) =>
    fun x =>
      if x = .spawn lo hi ⟨0, by decide⟩ then p0
      else if x = .spawn lo hi ⟨1, by decide⟩ then p1
      else if x = .spawn lo hi ⟨2, by decide⟩ then p2
      else if x = .spawn lo hi ⟨3, by decide⟩ then p3
      else loc x

private theorem restoreCommuteLoc_commutePlaceLoc (loc : NodeId → RACG24)
    (lo hi : NodeId) (a b : Fin 24) :
    restoreCommuteLoc (commutePlaceLoc loc lo hi a b) lo hi
      (some (loc (.spawn lo hi ⟨0, by decide⟩),
             loc (.spawn lo hi ⟨1, by decide⟩),
             loc (.spawn lo hi ⟨2, by decide⟩),
             loc (.spawn lo hi ⟨3, by decide⟩))) = loc := by
  funext x
  unfold restoreCommuteLoc commutePlaceLoc
  dsimp only
  by_cases h0 : x = .spawn lo hi 0
  · subst h0; simp
  · by_cases h1 : x = .spawn lo hi 1
    · subst h1; simp
    · by_cases h2 : x = .spawn lo hi 2
      · subst h2; simp
      · by_cases h3 : x = .spawn lo hi 3
        · subst h3; simp
        · simp [h0, h1, h2, h3]

/-- Exact single forward step of the coupled reversible `(Net, CoxeterPos, WakeSink)` machine.
    On every commutation rule (`conDup`, `dupCon`, `conSup`, `supCon`, `dupSupDiff`, etc.),
    the 4 spawned nodes are placed onto the `K_{2,2}` commuting square `(g, g·a·b, g·a, g·b)`
    in `S.loc` while recording their previous coordinates in `WakeSink`. -/
def fwdStep (act : MachineAction) (S : ReversibleMachine) : ReversibleMachine :=
  match act with
  | .redex u v cone commA commB =>
    let (lo, hi) := canonicalPair u v
    match S.net.status lo, S.net.status hi with
    | .live kLo, .live kHi =>
      let rAct := classifyInteraction kLo kHi
      let ops := redexSpliceOps lo hi rAct
      let res := fwdSpliceList S.net.wire ops
      let net' : Net := ⟨redexStatusUpdate S.net.status lo hi rAct, res.1⟩
      let locPrev : (NodeId → RACG24) × Option (RACG24 × RACG24 × RACG24 × RACG24) :=
        match rAct with
        | .commute _ _ _ _ =>
          (commutePlaceLoc S.loc lo hi commA commB,
           some (S.loc (.spawn lo hi ⟨0, by decide⟩),
                 S.loc (.spawn lo hi ⟨1, by decide⟩),
                 S.loc (.spawn lo hi ⟨2, by decide⟩),
                 S.loc (.spawn lo hi ⟨3, by decide⟩)))
        | _ => (S.loc, none)
      let wRec : WakeRecord :=
        .redexRec (classifyRuleClass kLo kHi) lo hi kLo kHi cone commA commB res.2 locPrev.2
      ⟨net', locPrev.1, wRec :: S.wake⟩
    | _, _ => S
  | .coxeterMove u facet cone =>
    ⟨S.net, locMove S.loc u facet, .coxeterRec u facet cone :: S.wake⟩

/-- Exact single reverse step consuming the top `WakeRecord` from `WakeSink`. -/
def revStep (S : ReversibleMachine) : ReversibleMachine :=
  match S.wake with
  | [] => S
  | wRec :: rest =>
    match wRec with
    | .redexRec _ lo hi kLo kHi _ _ _ log prevLoc =>
      let st' := restoreRedexStatus S.net.status lo hi kLo kHi
      let w' := revSpliceList S.net.wire log
      let loc' := restoreCommuteLoc S.loc lo hi prevLoc
      ⟨⟨st', w'⟩, loc', rest⟩
    | .coxeterRec u facet _ =>
      ⟨S.net, locMove S.loc u facet, rest⟩

/-- Recover the canonical `MachineAction` corresponding to a `WakeRecord`. -/
def actionOfWake : WakeRecord → MachineAction
  | .redexRec _ lo hi _ _ cone commA commB _ _ => .redex lo hi cone commA commB
  | .coxeterRec u facet cone => .coxeterMove u facet cone

/-- Forward action validity on a machine state `S`. -/
def ValidAction (S : ReversibleMachine) : MachineAction → Prop
  | .redex u v cone commA commB =>
    IsActiveRedex S.net u v ∧ cone ∈ downwardCones ∧
    Vibe.adj24 commA commB = true ∧ bankOf commA ≠ bankOf commB
  | .coxeterMove _ _ cone =>
    cone ∈ downwardCones

/-- Multi-step forward execution along a schedule `sched : List MachineAction`. -/
def fwdRun : List MachineAction → ReversibleMachine → ReversibleMachine
  | [], S => S
  | act :: rest, S => fwdRun rest (fwdStep act S)

/-- Multi-step reverse execution rewinding exactly `T` wake records. -/
def revRun : Nat → ReversibleMachine → ReversibleMachine
  | 0, S => S
  | T + 1, S => revRun T (revStep S)

/-- Valid multi-step schedule starting from machine state `S`. -/
def ValidSchedule : List MachineAction → ReversibleMachine → Prop
  | [], _ => True
  | act :: rest, S => ValidAction S act ∧ ValidSchedule rest (fwdStep act S)

private theorem fwdStep_net_eq_fireRedex (S : ReversibleMachine) (u v : NodeId)
    (cone commA commB : Fin 24) :
    (fwdStep (.redex u v cone commA commB) S).net = fireRedex S.net u v := by
  unfold fwdStep fireRedex
  dsimp only
  rcases canonicalPair u v with ⟨lo, hi⟩
  dsimp only
  cases S.net.status lo with
  | fresh => rfl
  | retired => rfl
  | live kLo =>
    cases S.net.status hi with
    | fresh => rfl
    | retired => rfl
    | live kHi =>
      dsimp only
      rw [fwdSpliceList_fst_eq]

private theorem fwdStep_preserves_valid {S : ReversibleMachine} {act : MachineAction}
    (hValid : ValidNet S.net) (hAct : ValidAction S act) :
    ValidNet (fwdStep act S).net := by
  cases act with
  | redex u v cone commA commB =>
    rw [fwdStep_net_eq_fireRedex]
    exact fireRedex_preserves_valid hValid hAct.1
  | coxeterMove u facet cone =>
    exact hValid

private theorem restoreRedexStatus_inv {N : Net} (hValid : ValidNet N)
    {lo hi : NodeId} (hne : lo ≠ hi) {kLo kHi : AgentKind}
    (hLo : N.status lo = .live kLo) (hHi : N.status hi = .live kHi) :
    restoreRedexStatus (redexStatusUpdate N.status lo hi (classifyInteraction kLo kHi)) lo hi kLo kHi =
      N.status := by
  have hSpawnFresh : ∀ i : Fin 4, N.status (.spawn lo hi i) = .fresh := fun i =>
    hValid.2.2.2.2 lo (.spawn lo hi i) ⟨kLo, hLo⟩ (Or.inl rfl)
  funext x
  unfold restoreRedexStatus redexStatusUpdate
  by_cases h1 : x = lo
  · subst h1; simp [hLo]
  · by_cases h2 : x = hi
    · subst h2; simp [hne.symm, hHi]
    · simp only [h1, h2, or_self, ↓reduceIte]
      generalize classifyInteraction kLo kHi = act
      cases act with
      | annihilate => rfl
      | eraseVacuum => rfl
      | commute k0 k1 k2 k3 =>
        dsimp only
        split_ifs with hs h0 h1s h2s h3s
        · rcases hs with rfl | rfl | rfl | rfl <;> exact (hSpawnFresh _).symm
        · exact False.elim (hs (Or.inl h0))
        · exact False.elim (hs (Or.inr (Or.inl h1s)))
        · exact False.elim (hs (Or.inr (Or.inr (Or.inl h2s))))
        · exact False.elim (hs (Or.inr (Or.inr (Or.inr h3s))))
        · rfl
      | eraseLeft =>
        dsimp only
        split_ifs with hs
        · rcases hs with rfl | rfl <;> exact (hSpawnFresh _).symm
        · rfl
      | eraseRight =>
        dsimp only
        split_ifs with hs
        · rcases hs with rfl | rfl <;> exact (hSpawnFresh _).symm
        · rfl

private theorem revStep_fwdStep {S : ReversibleMachine} {act : MachineAction}
    (hValid : ValidNet S.net) (hAct : ValidAction S act) :
    revStep (fwdStep act S) = S := by
  cases act with
  | coxeterMove u facet cone =>
    unfold fwdStep revStep locMove
    cases S with
    | mk net loc wake =>
      dsimp only
      congr 1
      funext x
      by_cases hx : x = u
      · subst hx; simp [racgMulR_invol]
      · simp [hx]
  | redex u v cone commA commB =>
    have hCan := canonical_isActiveRedex hValid hAct.1
    rcases hP : canonicalPair u v with ⟨lo, hi⟩
    rw [hP] at hCan
    rcases hCan with ⟨hne, ⟨kLo, hLo⟩, ⟨kHi, hHi⟩, _⟩
    dsimp only [fwdStep]
    rw [hP]
    dsimp only
    rw [hLo, hHi]
    dsimp only [revStep]
    cases S with
    | mk net loc wake =>
      dsimp only at hValid hLo hHi ⊢
      cases net with
      | mk st w =>
        dsimp only at hValid hLo hHi ⊢
        have hNetEq :
            (⟨restoreRedexStatus (redexStatusUpdate st lo hi (classifyInteraction kLo kHi)) lo hi kLo kHi,
              revSpliceList (fwdSpliceList w (redexSpliceOps lo hi (classifyInteraction kLo kHi))).1
                (fwdSpliceList w (redexSpliceOps lo hi (classifyInteraction kLo kHi))).2⟩ : Net) =
            ⟨st, w⟩ := by
          congr 1
          · exact restoreRedexStatus_inv hValid hne hLo hHi
          · exact revSpliceList_fwdSpliceList _ (redexSpliceOps_valid lo hi hne _).1 w hValid.1
        have hLocEq :
            restoreCommuteLoc
              (match classifyInteraction kLo kHi with
               | .commute _ _ _ _ =>
                 (commutePlaceLoc loc lo hi commA commB,
                  some (loc (.spawn lo hi ⟨0, by decide⟩),
                        loc (.spawn lo hi ⟨1, by decide⟩),
                        loc (.spawn lo hi ⟨2, by decide⟩),
                        loc (.spawn lo hi ⟨3, by decide⟩)))
               | _ => (loc, none)).1
              lo hi
              (match classifyInteraction kLo kHi with
               | .commute _ _ _ _ =>
                 (commutePlaceLoc loc lo hi commA commB,
                  some (loc (.spawn lo hi ⟨0, by decide⟩),
                        loc (.spawn lo hi ⟨1, by decide⟩),
                        loc (.spawn lo hi ⟨2, by decide⟩),
                        loc (.spawn lo hi ⟨3, by decide⟩)))
               | _ => (loc, none)).2 = loc := by
          cases classifyInteraction kLo kHi with
          | annihilate => rfl
          | eraseLeft => rfl
          | eraseRight => rfl
          | eraseVacuum => rfl
          | commute _ _ _ _ => exact restoreCommuteLoc_commutePlaceLoc loc lo hi commA commB
        exact congrArg₂ (fun n l => ReversibleMachine.mk n l wake) hNetEq hLocEq

private theorem fwdStep_commute_places_k22 {S : ReversibleMachine} {u v : NodeId}
    {cone commA commB : Fin 24} {kLo kHi k0 k1 k2 k3 : AgentKind}
    (hAct : ValidAction S (.redex u v cone commA commB))
    (hLo : S.net.status (canonicalPair u v).1 = .live kLo)
    (hHi : S.net.status (canonicalPair u v).2 = .live kHi)
    (hComm : classifyInteraction kLo kHi = .commute k0 k1 k2 k3) :
    let lo := (canonicalPair u v).1
    let hi := (canonicalPair u v).2
    let S' := fwdStep (.redex u v cone commA commB) S
    let n0 := NodeId.spawn lo hi ⟨0, by decide⟩
    let n1 := NodeId.spawn lo hi ⟨1, by decide⟩
    let n2 := NodeId.spawn lo hi ⟨2, by decide⟩
    let n3 := NodeId.spawn lo hi ⟨3, by decide⟩
    let g := S.loc lo
    S'.loc n0 = g ∧
    S'.loc n2 = racgMulR g commA ∧
    S'.loc n3 = racgMulR g commB ∧
    S'.loc n1 = racgMulR (racgMulR g commA) commB ∧
    CayleyAdj24 (S'.loc n0) (S'.loc n2) ∧
    CayleyAdj24 (S'.loc n0) (S'.loc n3) ∧
    CayleyAdj24 (S'.loc n2) (S'.loc n1) ∧
    CayleyAdj24 (S'.loc n3) (S'.loc n1) := by
  rcases hP : canonicalPair u v with ⟨lo, hi⟩
  rw [hP] at hLo hHi
  dsimp only [fwdStep]
  rw [hP]
  dsimp only
  rw [hLo, hHi]
  dsimp only
  rw [hComm]
  dsimp only [commutePlaceLoc]
  have hL0 : (if NodeId.spawn lo hi ⟨0, by decide⟩ = NodeId.spawn lo hi ⟨0, by decide⟩ then S.loc lo
    else if NodeId.spawn lo hi ⟨0, by decide⟩ = NodeId.spawn lo hi ⟨2, by decide⟩ then racgMulR (S.loc lo) commA
    else if NodeId.spawn lo hi ⟨0, by decide⟩ = NodeId.spawn lo hi ⟨3, by decide⟩ then racgMulR (S.loc lo) commB
    else if NodeId.spawn lo hi ⟨0, by decide⟩ = NodeId.spawn lo hi ⟨1, by decide⟩ then racgMulR (racgMulR (S.loc lo) commA) commB
    else S.loc (NodeId.spawn lo hi ⟨0, by decide⟩)) = S.loc lo := by simp
  have hL2 : (if NodeId.spawn lo hi ⟨2, by decide⟩ = NodeId.spawn lo hi ⟨0, by decide⟩ then S.loc lo
    else if NodeId.spawn lo hi ⟨2, by decide⟩ = NodeId.spawn lo hi ⟨2, by decide⟩ then racgMulR (S.loc lo) commA
    else if NodeId.spawn lo hi ⟨2, by decide⟩ = NodeId.spawn lo hi ⟨3, by decide⟩ then racgMulR (S.loc lo) commB
    else if NodeId.spawn lo hi ⟨2, by decide⟩ = NodeId.spawn lo hi ⟨1, by decide⟩ then racgMulR (racgMulR (S.loc lo) commA) commB
    else S.loc (NodeId.spawn lo hi ⟨2, by decide⟩)) = racgMulR (S.loc lo) commA := by simp
  have hL3 : (if NodeId.spawn lo hi ⟨3, by decide⟩ = NodeId.spawn lo hi ⟨0, by decide⟩ then S.loc lo
    else if NodeId.spawn lo hi ⟨3, by decide⟩ = NodeId.spawn lo hi ⟨2, by decide⟩ then racgMulR (S.loc lo) commA
    else if NodeId.spawn lo hi ⟨3, by decide⟩ = NodeId.spawn lo hi ⟨3, by decide⟩ then racgMulR (S.loc lo) commB
    else if NodeId.spawn lo hi ⟨3, by decide⟩ = NodeId.spawn lo hi ⟨1, by decide⟩ then racgMulR (racgMulR (S.loc lo) commA) commB
    else S.loc (NodeId.spawn lo hi ⟨3, by decide⟩)) = racgMulR (S.loc lo) commB := by simp
  have hL1 : (if NodeId.spawn lo hi ⟨1, by decide⟩ = NodeId.spawn lo hi ⟨0, by decide⟩ then S.loc lo
    else if NodeId.spawn lo hi ⟨1, by decide⟩ = NodeId.spawn lo hi ⟨2, by decide⟩ then racgMulR (S.loc lo) commA
    else if NodeId.spawn lo hi ⟨1, by decide⟩ = NodeId.spawn lo hi ⟨3, by decide⟩ then racgMulR (S.loc lo) commB
    else if NodeId.spawn lo hi ⟨1, by decide⟩ = NodeId.spawn lo hi ⟨1, by decide⟩ then racgMulR (racgMulR (S.loc lo) commA) commB
    else S.loc (NodeId.spawn lo hi ⟨1, by decide⟩)) = racgMulR (racgMulR (S.loc lo) commA) commB := by simp
  refine ⟨hL0, hL2, hL3, hL1, ?_, ?_, ?_, ?_⟩
  · rw [hL0, hL2]; exact ⟨commA, rfl⟩
  · rw [hL0, hL3]; exact ⟨commB, rfl⟩
  · rw [hL2, hL1]; exact ⟨commB, rfl⟩
  · rw [hL3, hL1]; exact ⟨commA, racgMulR_comm (S.loc lo) commA commB hAct.2.2.1⟩

private theorem revRun_fwdRun (sched : List MachineAction) (S : ReversibleMachine)
    (hValid : ValidNet S.net) (hSched : ValidSchedule sched S) :
    revRun sched.length (fwdRun sched S) = S := by
  induction sched generalizing S with
  | nil => rfl
  | cons act rest ih =>
    rcases hSched with ⟨hAct, hRest⟩
    have hVal' : ValidNet (fwdStep act S).net := fwdStep_preserves_valid hValid hAct
    have hIH := ih (fwdStep act S) hVal' hRest
    have hRevStep : revRun (rest.length + 1) (fwdRun (act :: rest) S) =
        revStep (revRun rest.length (fwdRun rest (fwdStep act S))) := by
      have hPull : ∀ (k : Nat) (M : ReversibleMachine), revRun (k + 1) M = revStep (revRun k M) := by
        intro k
        induction k with
        | zero => intro M; rfl
        | succ j ihj => intro M; exact ihj (revStep M)
      exact hPull rest.length (fwdRun rest (fwdStep act S))
    change revRun (rest.length + 1) (fwdRun (act :: rest) S) = S
    rw [hRevStep, hIH]
    exact revStep_fwdStep hValid hAct

/-- Default background involution pairing fresh ports to their idle shadows and external
    endpoints in disjoint 2-cycles `(2k ↔ 2k+1)`. -/
def bgWire : WireEnd → WireEnd
  | .port x s => .idle x s
  | .idle x s => .port x s
  | .ext i => .ext (if i % 2 = 0 then i + 1 else i - 1)
  | .extShadow i => .extShadow (if i % 2 = 0 then i + 1 else i - 1)

private theorem pair2_invol (i : Nat) :
    (let j := if i % 2 = 0 then i + 1 else i - 1; if j % 2 = 0 then j + 1 else j - 1) = i := by
  dsimp only
  split_ifs <;> omega

private theorem pair2_ne (i : Nat) :
    (if i % 2 = 0 then i + 1 else i - 1) ≠ i := by
  split_ifs <;> omega

private theorem pair2_ge2 {i : Nat} (hi : 2 ≤ i) :
    2 ≤ (if i % 2 = 0 then i + 1 else i - 1) := by
  split_ifs <;> omega

/-- Complete shadow-paired involution wire map for the `ERA ⋈ k` witness net:
    explicitly pairs all 4 rewired shadow ports (`.idle (.base 0) 0 ↔ .idle (.base 1) 0` and
    `.idle (.base 1) 1 ↔ .idle (.base 1) 2`) so `IsPortWiring` holds everywhere. -/
def eraseWitnessWire (e : WireEnd) : WireEnd :=
  if e = .port (.base 0) 0 then .port (.base 1) 0
  else if e = .port (.base 1) 0 then .port (.base 0) 0
  else if e = .port (.base 1) 1 then .ext 0
  else if e = .ext 0 then .port (.base 1) 1
  else if e = .port (.base 1) 2 then .ext 1
  else if e = .ext 1 then .port (.base 1) 2
  else if e = .idle (.base 0) 0 then .idle (.base 1) 0
  else if e = .idle (.base 1) 0 then .idle (.base 0) 0
  else if e = .idle (.base 1) 1 then .idle (.base 1) 2
  else if e = .idle (.base 1) 2 then .idle (.base 1) 1
  else bgWire e

/-- Concrete `ValidNet`-certified closed-box non-injectivity witness: `ERA ⋈ CON` vs `ERA ⋈ DUP 0`
    on identical external boundary `(ext 0, ext 1)` reduce in 1 step to the BIT-FOR-BIT EQUAL net,
    while `fwdStep` keeps them strictly separated in `WakeSink`. -/
def eraseWitnessNet (k : AgentKind) : Net where
  status x :=
    if x = .base 0 then .live .era
    else if x = .base 1 then .live k
    else .fresh
  wire := eraseWitnessWire

private theorem eraseWitnessWire_isPortWiring : IsPortWiring eraseWitnessWire := by
  have hSpec :
      ∀ e ∈ ([WireEnd.port (.base 0) 0, .port (.base 1) 0, .port (.base 1) 1, .ext 0,
              .port (.base 1) 2, .ext 1, .idle (.base 0) 0, .idle (.base 1) 0,
              .idle (.base 1) 1, .idle (.base 1) 2] : List WireEnd),
        eraseWitnessWire (eraseWitnessWire e) = e ∧ eraseWitnessWire e ≠ e := by
    decide
  have hOutPort : ∀ (x : NodeId) (s : Fin 3),
      ¬ (x = .base 0 ∧ s = 0) → x ≠ .base 1 →
      eraseWitnessWire (.port x s) = .idle x s := by
    intro x s h0 h1
    unfold eraseWitnessWire bgWire
    have hp0 : WireEnd.port x s ≠ .port (.base 0) 0 := fun h => h0 (WireEnd.port.inj h)
    have hp10 : WireEnd.port x s ≠ .port (.base 1) 0 := fun h => h1 (WireEnd.port.inj h).1
    have hp11 : WireEnd.port x s ≠ .port (.base 1) 1 := fun h => h1 (WireEnd.port.inj h).1
    have hp12 : WireEnd.port x s ≠ .port (.base 1) 2 := fun h => h1 (WireEnd.port.inj h).1
    simp [hp0, hp10, hp11, hp12]
  have hOutIdle : ∀ (x : NodeId) (s : Fin 3),
      ¬ (x = .base 0 ∧ s = 0) → x ≠ .base 1 →
      eraseWitnessWire (.idle x s) = .port x s := by
    intro x s h0 h1
    unfold eraseWitnessWire bgWire
    have hi0 : WireEnd.idle x s ≠ .idle (.base 0) 0 := fun h => h0 (WireEnd.idle.inj h)
    have hi10 : WireEnd.idle x s ≠ .idle (.base 1) 0 := fun h => h1 (WireEnd.idle.inj h).1
    have hi11 : WireEnd.idle x s ≠ .idle (.base 1) 1 := fun h => h1 (WireEnd.idle.inj h).1
    have hi12 : WireEnd.idle x s ≠ .idle (.base 1) 2 := fun h => h1 (WireEnd.idle.inj h).1
    simp [hi0, hi10, hi11, hi12]
  have hOutExt : ∀ (i : Nat), 2 ≤ i →
      eraseWitnessWire (.ext i) = .ext (if i % 2 = 0 then i + 1 else i - 1) := by
    intro i hi
    unfold eraseWitnessWire bgWire
    have h0 : WireEnd.ext i ≠ .ext 0 := fun h => by have := WireEnd.ext.inj h; omega
    have h1 : WireEnd.ext i ≠ .ext 1 := fun h => by have := WireEnd.ext.inj h; omega
    simp [h0, h1]
  constructor
  · intro e
    cases e with
    | port x s =>
      by_cases h1 : x = .base 1
      · subst h1
        fin_cases s
        · exact (hSpec _ (by simp)).1
        · exact (hSpec _ (by simp)).1
        · exact (hSpec _ (by simp)).1
      · by_cases h0 : x = .base 0 ∧ s = 0
        · rcases h0 with ⟨rfl, rfl⟩
          exact (hSpec _ (by simp)).1
        · rw [hOutPort x s h0 h1, hOutIdle x s h0 h1]
    | idle x s =>
      by_cases h1 : x = .base 1
      · subst h1
        fin_cases s
        · exact (hSpec _ (by simp)).1
        · exact (hSpec _ (by simp)).1
        · exact (hSpec _ (by simp)).1
      · by_cases h0 : x = .base 0 ∧ s = 0
        · rcases h0 with ⟨rfl, rfl⟩
          exact (hSpec _ (by simp)).1
        · rw [hOutIdle x s h0 h1, hOutPort x s h0 h1]
    | ext i =>
      match i with
      | 0 => exact (hSpec _ (by simp)).1
      | 1 => exact (hSpec _ (by simp)).1
      | k + 2 =>
        rw [hOutExt (k + 2) (by omega), hOutExt _ (pair2_ge2 (by omega))]
        exact congrArg WireEnd.ext (pair2_invol (k + 2))
    | extShadow i =>
      unfold eraseWitnessWire bgWire
      simp only [reduceCtorEq, ↓reduceIte]
      exact congrArg WireEnd.extShadow (pair2_invol i)
  · intro e
    cases e with
    | port x s =>
      by_cases h1 : x = .base 1
      · subst h1
        fin_cases s
        · exact (hSpec _ (by simp)).2
        · exact (hSpec _ (by simp)).2
        · exact (hSpec _ (by simp)).2
      · by_cases h0 : x = .base 0 ∧ s = 0
        · rcases h0 with ⟨rfl, rfl⟩
          exact (hSpec _ (by simp)).2
        · rw [hOutPort x s h0 h1]; intro h; cases h
    | idle x s =>
      by_cases h1 : x = .base 1
      · subst h1
        fin_cases s
        · exact (hSpec _ (by simp)).2
        · exact (hSpec _ (by simp)).2
        · exact (hSpec _ (by simp)).2
      · by_cases h0 : x = .base 0 ∧ s = 0
        · rcases h0 with ⟨rfl, rfl⟩
          exact (hSpec _ (by simp)).2
        · rw [hOutIdle x s h0 h1]; intro h; cases h
    | ext i =>
      match i with
      | 0 => exact (hSpec _ (by simp)).2
      | 1 => exact (hSpec _ (by simp)).2
      | k + 2 =>
        rw [hOutExt (k + 2) (by omega)]
        intro h
        exact pair2_ne (k + 2) (WireEnd.ext.inj h)
    | extShadow i =>
      unfold eraseWitnessWire bgWire
      simp only [reduceCtorEq, ↓reduceIte]
      intro h
      exact pair2_ne i (WireEnd.extShadow.inj h)

private theorem eraseWitnessNet_valid (k : AgentKind) (hk : k ≠ .era) :
    ValidNet (eraseWitnessNet k) := by
  refine ⟨eraseWitnessWire_isPortWiring, ?_, ?_, ?_, ?_⟩
  · -- Inv 2: fresh nodes stay paired with their idle shadows
    intro x hxFresh s
    have h0 : x ≠ .base 0 := fun h => by subst h; simp [eraseWitnessNet] at hxFresh
    have h1 : x ≠ .base 1 := fun h => by subst h; simp [eraseWitnessNet] at hxFresh
    change eraseWitnessWire (.port x s) = .idle x s
    unfold eraseWitnessWire bgWire
    have hp0 : WireEnd.port x s ≠ .port (.base 0) 0 := fun h => h0 (WireEnd.port.inj h).1
    have hp10 : WireEnd.port x s ≠ .port (.base 1) 0 := fun h => h1 (WireEnd.port.inj h).1
    have hp11 : WireEnd.port x s ≠ .port (.base 1) 1 := fun h => h1 (WireEnd.port.inj h).1
    have hp12 : WireEnd.port x s ≠ .port (.base 1) 2 := fun h => h1 (WireEnd.port.inj h).1
    simp [hp0, hp10, hp11, hp12]
  · -- Inv 3: inactive ports of live nodes (`ERA` aux ports 1, 2) stay paired with idle shadows
    intro x kx hxLive s hsInact
    by_cases h0 : x = .base 0
    · subst h0
      simp only [eraseWitnessNet, ↓reduceIte, NodeStatus.live.injEq] at hxLive
      subst hxLive
      fin_cases s
      · cases hsInact
      · change eraseWitnessWire (.port (.base 0) 1) = .idle (.base 0) 1; decide
      · change eraseWitnessWire (.port (.base 0) 2) = .idle (.base 0) 2; decide
    · by_cases h1 : x = .base 1
      · subst h1
        simp only [eraseWitnessNet, h0, ↓reduceIte, NodeStatus.live.injEq] at hxLive
        subst hxLive
        rw [portActive_of_ne_era hk s] at hsInact
        cases hsInact
      · simp [eraseWitnessNet, h0, h1] at hxLive
  · -- Inv 4: `IsLiveEndpoint` closed under `eraseWitnessWire`
    intro e he
    rcases he with ⟨y, ky, t, rfl, hyLive, htAct⟩ | ⟨i, rfl⟩
    · by_cases h0 : y = .base 0
      · subst h0
        simp only [eraseWitnessNet, ↓reduceIte, NodeStatus.live.injEq] at hyLive
        subst hyLive
        have ht0 : t = 0 := Fin.ext (of_decide_eq_true htAct)
        subst ht0
        left
        refine ⟨.base 1, k, 0, (by decide : eraseWitnessWire (.port (.base 0) 0) = .port (.base 1) 0),
          by simp [eraseWitnessNet], portActive_of_ne_era hk 0⟩
      · by_cases h1 : y = .base 1
        · subst h1
          fin_cases t
          · left
            exact ⟨.base 0, .era, 0,
              (by decide : eraseWitnessWire (.port (.base 1) 0) = .port (.base 0) 0),
              by simp [eraseWitnessNet], rfl⟩
          · right; exact ⟨0, (by decide : eraseWitnessWire (.port (.base 1) 1) = .ext 0)⟩
          · right; exact ⟨1, (by decide : eraseWitnessWire (.port (.base 1) 2) = .ext 1)⟩
        · simp [eraseWitnessNet, h0, h1] at hyLive
    · match i with
      | 0 =>
        left
        exact ⟨.base 1, k, 1, (by decide : eraseWitnessWire (.ext 0) = .port (.base 1) 1),
          by simp [eraseWitnessNet], portActive_of_ne_era hk 1⟩
      | 1 =>
        left
        exact ⟨.base 1, k, 2, (by decide : eraseWitnessWire (.ext 1) = .port (.base 1) 2),
          by simp [eraseWitnessNet], portActive_of_ne_era hk 2⟩
      | m + 2 =>
        right
        refine ⟨if (m + 2) % 2 = 0 then (m + 2) + 1 else (m + 2) - 1, ?_⟩
        change eraseWitnessWire (.ext (m + 2)) = _
        unfold eraseWitnessWire bgWire
        have h0 : WireEnd.ext (m + 2) ≠ .ext 0 := fun h => by have := WireEnd.ext.inj h; omega
        have h1 : WireEnd.ext (m + 2) ≠ .ext 1 := fun h => by have := WireEnd.ext.inj h; omega
        simp [h0, h1]
  · -- Inv 5: every proper structural descendant of a live node is `.fresh`
    intro x z _ hCont
    cases z with
    | base _ => cases hCont
    | spawn _ _ _ => simp [eraseWitnessNet]

private theorem eraseWitness_non_injective :
    ValidNet (eraseWitnessNet .con) ∧
    ValidNet (eraseWitnessNet (.dup 0)) ∧
    eraseWitnessNet .con ≠ eraseWitnessNet (.dup 0) ∧
    IsActiveRedex (eraseWitnessNet .con) (.base 0) (.base 1) ∧
    IsActiveRedex (eraseWitnessNet (.dup 0)) (.base 0) (.base 1) ∧
    fireRedex (eraseWitnessNet .con) (.base 0) (.base 1) =
      fireRedex (eraseWitnessNet (.dup 0)) (.base 0) (.base 1) ∧
    (∀ (loc : NodeId → RACG24) (wake : List WakeRecord) (cone commA commB : Fin 24),
      fwdStep (.redex (.base 0) (.base 1) cone commA commB) ⟨eraseWitnessNet .con, loc, wake⟩ ≠
        fwdStep (.redex (.base 0) (.base 1) cone commA commB) ⟨eraseWitnessNet (.dup 0), loc, wake⟩) := by
  refine ⟨eraseWitnessNet_valid .con (fun h => by cases h),
          eraseWitnessNet_valid (.dup 0) (fun h => by cases h),
          ?_, ?_, ?_, ?_, ?_⟩
  · intro hEq
    have h1 := congrArg (fun N => N.status (.base 1)) hEq
    simp [eraseWitnessNet] at h1
  · exact ⟨by decide, ⟨.era, by simp [eraseWitnessNet]⟩, ⟨.con, by simp [eraseWitnessNet]⟩,
      by decide⟩
  · exact ⟨by decide, ⟨.era, by simp [eraseWitnessNet]⟩, ⟨.dup 0, by simp [eraseWitnessNet]⟩,
      by decide⟩
  · unfold fireRedex
    have hCan : canonicalPair (.base 0) (.base 1) = (.base 0, .base 1) := by decide
    have hSt0C : (eraseWitnessNet .con).status (.base 0) = .live .era := by simp [eraseWitnessNet]
    have hSt1C : (eraseWitnessNet .con).status (.base 1) = .live .con := by simp [eraseWitnessNet]
    have hSt0D : (eraseWitnessNet (.dup 0)).status (.base 0) = .live .era := by simp [eraseWitnessNet]
    have hSt1D : (eraseWitnessNet (.dup 0)).status (.base 1) = .live (.dup 0) := by simp [eraseWitnessNet]
    rw [hCan]
    dsimp only
    rw [hSt0C, hSt1C, hSt0D, hSt1D]
    dsimp only [classifyInteraction]
    congr 1
    funext x
    unfold redexStatusUpdate eraseWitnessNet
    by_cases h0 : x = .base 0
    · subst h0; simp
    · by_cases h1 : x = .base 1
      · subst h1; simp
      · simp [h0, h1]
  · intro loc wake cone commA commB hEq
    have hCan : canonicalPair (.base 0) (.base 1) = (.base 0, .base 1) := by decide
    have hSt0C : (eraseWitnessNet .con).status (.base 0) = .live .era := by simp [eraseWitnessNet]
    have hSt1C : (eraseWitnessNet .con).status (.base 1) = .live .con := by simp [eraseWitnessNet]
    have hSt0D : (eraseWitnessNet (.dup 0)).status (.base 0) = .live .era := by simp [eraseWitnessNet]
    have hSt1D : (eraseWitnessNet (.dup 0)).status (.base 1) = .live (.dup 0) := by simp [eraseWitnessNet]
    have hW := congrArg ReversibleMachine.wake hEq
    dsimp only [fwdStep] at hW
    rw [hCan] at hW
    dsimp only at hW
    rw [hSt0C, hSt1C, hSt0D, hSt1D] at hW
    dsimp only [classifyInteraction, classifyRuleClass] at hW
    have hHead := (List.cons.inj hW).1
    cases hHead

/-- **Headline Theorem 3 (`thm_rin_reversible_wake_bijection_and_multistep_rewind`):**
    1. Exact single-step left-inverse reversibility `revStep (fwdStep act S) = S` plus canonical
       action recovery `fwdStep (actionOfWake wRec) (revStep (fwdStep act S)) = fwdStep act S`
       on every reachable post-state `fwdStep act S` across all five interaction-combinator rule
       classes (`CON⋈CON`, `DUP/SUP` annihilation, `CON⋈DUP`/`DUP⋈SUP` commutation, `ERA⋈*`
       split & vacuum) plus 1-hop Coxeter placement (`coxeterMove`).
    2. Exact `K_{2,2}` geometric coupling between `S.net` and `S.loc`: every commutation rewrite
       with a cross-bank commuting pair `(commA, commB)` places the 4 spawned nodes
       `(n0, n1, n2, n3)` onto `(g, g·commA·commB, g·commA, g·commB)` with 1-hop `CayleyAdj24`
       edges along all 4 internal `K_{2,2}` wires, while `revStep` restores prior `S.loc` entries.
    3. Exact `T`-step rewind by induction on `sched : List MachineAction`:
       `revRun sched.length (fwdRun sched S) = S` restoring EVERY node status, EVERY half-edge
       port wiring, EVERY Coxeter word `loc`, and the wake stack bit-for-bit.
    4. `ValidNet`-certified closed-box non-injectivity witness (`ERA⋈CON` vs `ERA⋈DUP 0` are both
       `ValidNet` and collapse to the exact same observable net under `fireRedex`, while `fwdStep`
       keeps their reversible post-states strictly separated in `WakeSink`).
    5. Unconditional `{3,4,3,4}` open-cusp wake headroom `18^D <= cuspShell D` and Cheeger export
       floor `17 * sumNat D cuspShell < cuspShell D` bridged directly to `Vibe.CuspGrowth`. -/
theorem thm_rin_reversible_wake_bijection_and_multistep_rewind :
    (∀ (S : ReversibleMachine) (act : MachineAction),
      ValidNet S.net → ValidAction S act →
      revStep (fwdStep act S) = S ∧
      (∃ wRec rest, (fwdStep act S).wake = wRec :: rest ∧
        fwdStep (actionOfWake wRec) (revStep (fwdStep act S)) = fwdStep act S)) ∧
    (∀ (S : ReversibleMachine) (u v : NodeId) (cone commA commB : Fin 24)
       (kLo kHi k0 k1 k2 k3 : AgentKind),
      ValidAction S (.redex u v cone commA commB) →
      S.net.status (canonicalPair u v).1 = .live kLo →
      S.net.status (canonicalPair u v).2 = .live kHi →
      classifyInteraction kLo kHi = .commute k0 k1 k2 k3 →
      let lo := (canonicalPair u v).1
      let hi := (canonicalPair u v).2
      let S' := fwdStep (.redex u v cone commA commB) S
      let n0 := NodeId.spawn lo hi ⟨0, by decide⟩
      let n1 := NodeId.spawn lo hi ⟨1, by decide⟩
      let n2 := NodeId.spawn lo hi ⟨2, by decide⟩
      let n3 := NodeId.spawn lo hi ⟨3, by decide⟩
      let g := S.loc lo
      S'.loc n0 = g ∧
      S'.loc n2 = racgMulR g commA ∧
      S'.loc n3 = racgMulR g commB ∧
      S'.loc n1 = racgMulR (racgMulR g commA) commB ∧
      CayleyAdj24 (S'.loc n0) (S'.loc n2) ∧
      CayleyAdj24 (S'.loc n0) (S'.loc n3) ∧
      CayleyAdj24 (S'.loc n2) (S'.loc n1) ∧
      CayleyAdj24 (S'.loc n3) (S'.loc n1)) ∧
    (∀ (sched : List MachineAction) (S : ReversibleMachine),
      ValidNet S.net → ValidSchedule sched S →
      revRun sched.length (fwdRun sched S) = S) ∧
    (ValidNet (eraseWitnessNet .con) ∧
     ValidNet (eraseWitnessNet (.dup 0)) ∧
     eraseWitnessNet .con ≠ eraseWitnessNet (.dup 0) ∧
     fireRedex (eraseWitnessNet .con) (.base 0) (.base 1) =
       fireRedex (eraseWitnessNet (.dup 0)) (.base 0) (.base 1) ∧
     (∀ (loc : NodeId → RACG24) (wake : List WakeRecord) (cone commA commB : Fin 24),
       fwdStep (.redex (.base 0) (.base 1) cone commA commB) ⟨eraseWitnessNet .con, loc, wake⟩ ≠
         fwdStep (.redex (.base 0) (.base 1) cone commA commB) ⟨eraseWitnessNet (.dup 0), loc, wake⟩)) ∧
    (∀ D : Nat, 18 ^ D ≤ Vibe.cuspShell D ∧ 17 * Vibe.sumNat D Vibe.cuspShell < Vibe.cuspShell D) := by
  refine ⟨?_,
    fun _ _ _ _ _ _ _ _ _ _ _ _ hAct hLo hHi hComm => fwdStep_commute_places_k22 hAct hLo hHi hComm,
    fun sched S hV hSc => revRun_fwdRun sched S hV hSc,
    ⟨eraseWitness_non_injective.1,
     eraseWitness_non_injective.2.1,
     eraseWitness_non_injective.2.2.1,
     eraseWitness_non_injective.2.2.2.2.2.1,
     eraseWitness_non_injective.2.2.2.2.2.2⟩,
    ?_⟩
  · intro S act hV hAct
    have hRev := revStep_fwdStep hV hAct
    refine ⟨hRev, ?_⟩
    cases act with
    | coxeterMove u facet cone =>
      refine ⟨.coxeterRec u facet cone, S.wake, rfl, ?_⟩
      rw [hRev]; rfl
    | redex u v cone commA commB =>
      have hCan := canonical_isActiveRedex hV hAct.1
      rcases hP : canonicalPair u v with ⟨lo, hi⟩
      rw [hP] at hCan
      rcases hCan with ⟨_, ⟨kLo, hLo⟩, ⟨kHi, hHi⟩, _⟩
      have hPself : canonicalPair lo hi = (lo, hi) := by
        have hId := canonicalPair_idem hAct.1.1
        rw [hP] at hId
        exact hId
      refine ⟨.redexRec (classifyRuleClass kLo kHi) lo hi kLo kHi cone commA commB
        (fwdSpliceList S.net.wire (redexSpliceOps lo hi (classifyInteraction kLo kHi))).2
        (match classifyInteraction kLo kHi with
         | .commute _ _ _ _ =>
           some (S.loc (.spawn lo hi ⟨0, by decide⟩),
                 S.loc (.spawn lo hi ⟨1, by decide⟩),
                 S.loc (.spawn lo hi ⟨2, by decide⟩),
                 S.loc (.spawn lo hi ⟨3, by decide⟩))
         | _ => none),
        S.wake, ?_, ?_⟩
      · dsimp only [fwdStep]; rw [hP]; dsimp only; rw [hLo, hHi]; dsimp only
        cases classifyInteraction kLo kHi <;> rfl
      · rw [hRev]
        dsimp only [actionOfWake, fwdStep]
        rw [hPself, hP]
  · intro D
    refine ⟨Vibe.thm_unconditional_cusp_shell_exp D, ?_⟩
    induction D with
    | zero =>
      have h0 : Vibe.cuspShell 0 = 1 := Vibe.thm_cusp_growth_ge_18.1
      change 17 * 0 < Vibe.cuspShell 0
      omega
    | succ k ih =>
      have hGrow : Vibe.cuspShell (k + 1) ≥ 18 * Vibe.cuspShell k := Vibe.thm_cusp_growth_ge_18.2 k
      change 17 * (Vibe.sumNat k Vibe.cuspShell + Vibe.cuspShell k) < Vibe.cuspShell (k + 1)
      omega


/-! ## Section 4: Exact Qutrit ZX-Spider Algebra over `ℤ[ζ₉]` and `ℤ[ζ₉][1/6]` -/

/-- Exact `3 × 3` matrix over `NinthLoc6 = ℤ[ζ_9][1/6]` (zero floats, exact unscaled unitarity). -/
structure Mat3Loc6 where
  m00 : NinthLoc6
  m01 : NinthLoc6
  m02 : NinthLoc6
  m10 : NinthLoc6
  m11 : NinthLoc6
  m12 : NinthLoc6
  m20 : NinthLoc6
  m21 : NinthLoc6
  m22 : NinthLoc6

namespace Mat3Loc6

def lift (A : Mat3Ninth) : Mat3Loc6 :=
  ⟨NinthLoc6.ofNinth A.m00, NinthLoc6.ofNinth A.m01, NinthLoc6.ofNinth A.m02,
   NinthLoc6.ofNinth A.m10, NinthLoc6.ofNinth A.m11, NinthLoc6.ofNinth A.m12,
   NinthLoc6.ofNinth A.m20, NinthLoc6.ofNinth A.m21, NinthLoc6.ofNinth A.m22⟩

def scale (s : NinthLoc6) (A : Mat3Loc6) : Mat3Loc6 :=
  ⟨NinthLoc6.mul s A.m00, NinthLoc6.mul s A.m01, NinthLoc6.mul s A.m02,
   NinthLoc6.mul s A.m10, NinthLoc6.mul s A.m11, NinthLoc6.mul s A.m12,
   NinthLoc6.mul s A.m20, NinthLoc6.mul s A.m21, NinthLoc6.mul s A.m22⟩

def mul (A B : Mat3Loc6) : Mat3Loc6 :=
  let dot := fun a0 a1 a2 b0 b1 b2 =>
    NinthLoc6.add (NinthLoc6.add (NinthLoc6.mul a0 b0) (NinthLoc6.mul a1 b1)) (NinthLoc6.mul a2 b2)
  ⟨dot A.m00 A.m01 A.m02 B.m00 B.m10 B.m20,
   dot A.m00 A.m01 A.m02 B.m01 B.m11 B.m21,
   dot A.m00 A.m01 A.m02 B.m02 B.m12 B.m22,
   dot A.m10 A.m11 A.m12 B.m00 B.m10 B.m20,
   dot A.m10 A.m11 A.m12 B.m01 B.m11 B.m21,
   dot A.m10 A.m11 A.m12 B.m02 B.m12 B.m22,
   dot A.m20 A.m21 A.m22 B.m00 B.m10 B.m20,
   dot A.m20 A.m21 A.m22 B.m01 B.m11 B.m21,
   dot A.m20 A.m21 A.m22 B.m02 B.m12 B.m22⟩

def dag (A : Mat3Loc6) : Mat3Loc6 :=
  ⟨NinthLoc6.conj A.m00, NinthLoc6.conj A.m10, NinthLoc6.conj A.m20,
   NinthLoc6.conj A.m01, NinthLoc6.conj A.m11, NinthLoc6.conj A.m21,
   NinthLoc6.conj A.m02, NinthLoc6.conj A.m12, NinthLoc6.conj A.m22⟩

def conjBy (U M : Mat3Loc6) : Mat3Loc6 :=
  mul (mul U M) (dag U)

end Mat3Loc6

/-- Exact qutrit Z-spider `Z_3(α) = diag(1, ζ_9^α, ζ_9^{8α})` over `ℤ[ζ_9]` (`α : Fin 9`). -/
def zxZ3 (α : Fin 9) : Mat3Ninth :=
  Mat3Ninth.diag Ninth.one (Ninth.pow Ninth.zeta9 α.val) (Ninth.pow cqusZeta9Inv α.val)

/-- Exact scaled qutrit X-spider `9 X_3(β) = (3 H_3) Z_3(β) (3 H_3)†` over `ℤ[ζ_9]`. -/
def zxX3Scaled (β : Fin 9) : Mat3Ninth :=
  Mat3Ninth.conjBy cqusH3Scaled (zxZ3 β)

/-- Exact unscaled unitary qutrit Hadamard `H_3 = (1/3) · (3 H_3)` over `ℤ[ζ_9][1/6]`. -/
def zxH3Loc6 : Mat3Loc6 :=
  Mat3Loc6.scale NinthLoc6.inv3 (Mat3Loc6.lift cqusH3Scaled)

/-- Exact unscaled qutrit Z-spider `Z_3(α)` in `ℤ[ζ_9][1/6]`. -/
def zxZ3Loc6 (α : Fin 9) : Mat3Loc6 :=
  Mat3Loc6.lift (zxZ3 α)

/-- Exact unscaled qutrit X-spider `X_3(β) = H_3 Z_3(β) H_3†` in `ℤ[ζ_9][1/6]`. -/
def zxX3Loc6 (β : Fin 9) : Mat3Loc6 :=
  Mat3Loc6.conjBy zxH3Loc6 (zxZ3Loc6 β)

/-- Modular `Fin 9` phase addition `(α + β) mod 9`. -/
def fin9Add (α β : Fin 9) : Fin 9 :=
  ⟨(α.val + β.val) % 9, Nat.mod_lt _ (by decide)⟩

/-- Qutrit `GF(3)` modular addition `|a, b⟩ ↦ |(a + b) mod 3⟩` (`CON` spider). -/
def qutritAdd (a b : Fin 3) : Fin 3 :=
  ⟨(a.val + b.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Qutrit `GF(3)` charge conjugation / negation `j ↦ (-j) mod 3` (`0 ↦ 0, 1 ↦ 2, 2 ↦ 1`). -/
def qutritNeg (j : Fin 3) : Fin 3 :=
  ⟨(3 - j.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Linear multiplication operator `μ : (ℂ³ ⊗ ℂ³) → ℂ³` over `ℤ[ζ_9]` (`|a, b⟩ ↦ |a + b mod 3⟩`). -/
def opMu (ψ : Fin 3 × Fin 3 → Ninth) : Fin 3 → Ninth :=
  fun x => ∑ a : Fin 3, ∑ b : Fin 3, if qutritAdd a b = x then ψ (a, b) else Ninth.zero

/-- Linear comultiplication operator `δ : ℂ³ → (ℂ³ ⊗ ℂ³)` over `ℤ[ζ_9]` (`|j⟩ ↦ |j, j⟩`). -/
def opDelta (ψ : Fin 3 → Ninth) : Fin 3 × Fin 3 → Ninth :=
  fun (x, y) => if x = y then ψ x else Ninth.zero

/-- Tensor-product comultiplication `δ ⊗ δ : (ℂ³ ⊗ ℂ³) → (ℂ³)^⊗4` over `ℤ[ζ_9]`. -/
def opDelta2 (ψ : Fin 3 × Fin 3 → Ninth) : Fin 3 × Fin 3 × Fin 3 × Fin 3 → Ninth :=
  fun (a1, a2, b1, b2) => if a1 = a2 ∧ b1 = b2 then ψ (a1, b1) else Ninth.zero

/-- Middle-wire transposition `swap₂₃ : (ℂ³)^⊗4 → (ℂ³)^⊗4` swapping wires 2 and 3. -/
def opSwap23 (φ : Fin 3 × Fin 3 × Fin 3 × Fin 3 → Ninth) :
    Fin 3 × Fin 3 × Fin 3 × Fin 3 → Ninth :=
  fun (a1, b1, a2, b2) => φ (a1, a2, b1, b2)

/-- Tensor-product multiplication `μ ⊗ μ : (ℂ³)^⊗4 → (ℂ³ ⊗ ℂ³)` over `ℤ[ζ_9]`. -/
def opMu2 (φ : Fin 3 × Fin 3 × Fin 3 × Fin 3 → Ninth) : Fin 3 × Fin 3 → Ninth :=
  fun (x, y) =>
    ∑ a1 : Fin 3, ∑ b1 : Fin 3, ∑ a2 : Fin 3, ∑ b2 : Fin 3,
      if qutritAdd a1 b1 = x ∧ qutritAdd a2 b2 = y then φ (a1, b1, a2, b2) else Ninth.zero

/-- 3-wire comultiplication `δ₃ : ℂ³ → (ℂ³)^⊗3` over `ℤ[ζ_9]` (`|j⟩ ↦ |j, j, j⟩`). -/
def opDelta3 (ψ : Fin 3 → Ninth) : Fin 3 × Fin 3 × Fin 3 → Ninth :=
  fun (a, b, c) => if a = b ∧ b = c then ψ a else Ninth.zero

/-- 3-wire multiplication `μ₃ : (ℂ³)^⊗3 → ℂ³` over `ℤ[ζ_9]` (`|a, b, c⟩ ↦ |a + b + c mod 3⟩`). -/
def opMu3 (φ : Fin 3 × Fin 3 × Fin 3 → Ninth) : Fin 3 → Ninth :=
  fun y =>
    ∑ a : Fin 3, ∑ b : Fin 3, ∑ c : Fin 3,
      if qutritAdd (qutritAdd a b) c = y then φ (a, b, c) else Ninth.zero

/-- 2-wire Hopf composition `μ ∘ δ : ℂ³ → ℂ³` over `ℤ[ζ_9]` (`|j⟩ ↦ |2j mod 3⟩ = |-j mod 3⟩`). -/
def opHopf2 : (Fin 3 → Ninth) → (Fin 3 → Ninth) :=
  opMu ∘ opDelta

/-- Rank-3 qutrit charge-conjugation antipode `S₃ : ℂ³ → ℂ³` (`(S₃ ψ)(y) = ψ(-y mod 3)`). -/
def qutritAntipode (ψ : Fin 3 → Ninth) (y : Fin 3) : Ninth :=
  ψ (qutritNeg y)

/-- Disconnected rank-1 3-wire Hopf target `|0⟩⟨+₃|` over `ℤ[ζ_9]`. -/
def qutritHopf3Target (ψ : Fin 3 → Ninth) : Fin 3 → Ninth :=
  fun y => if y = ⟨0, by decide⟩ then ∑ j : Fin 3, ψ j else Ninth.zero

private theorem ninthLoc6_ofNinth_add (x y : Ninth) :
    NinthLoc6.ofNinth (Ninth.add x y) = NinthLoc6.add (NinthLoc6.ofNinth x) (NinthLoc6.ofNinth y) := by
  apply Quot.sound
  unfold NinthRaw6.equiv NinthLoc6.rawAdd pow6
  dsimp only
  cases x; cases y; ext <;> dsimp [Ninth.add, Ninth.scale] <;> ring

private theorem ninthLoc6_ofNinth_mul (x y : Ninth) :
    NinthLoc6.ofNinth (Ninth.mul x y) = NinthLoc6.mul (NinthLoc6.ofNinth x) (NinthLoc6.ofNinth y) :=
  rfl

private theorem ninthLoc6_ofNinth_conj (x : Ninth) :
    NinthLoc6.ofNinth (Ninth.conj x) = NinthLoc6.conj (NinthLoc6.ofNinth x) :=
  rfl

private theorem ninthLoc6_inv3_conj : NinthLoc6.conj NinthLoc6.inv3 = NinthLoc6.inv3 := by
  apply Quot.sound; decide

private theorem ninthLoc6_inv3_sq_mul_9 :
    NinthLoc6.mul (NinthLoc6.mul NinthLoc6.inv3 NinthLoc6.inv3) (NinthLoc6.ofNinth (Ninth.ofInt 9)) =
      NinthLoc6.one := by
  apply Quot.sound; decide

private theorem mat3Loc6_lift_mul (A B : Mat3Ninth) :
    Mat3Loc6.mul (Mat3Loc6.lift A) (Mat3Loc6.lift B) = Mat3Loc6.lift (Mat3Ninth.mul A B) := by
  unfold Mat3Loc6.mul Mat3Loc6.lift Mat3Ninth.mul
  dsimp only
  simp only [← ninthLoc6_ofNinth_mul, ← ninthLoc6_ofNinth_add]

private theorem mat3Loc6_lift_dag (A : Mat3Ninth) :
    Mat3Loc6.dag (Mat3Loc6.lift A) = Mat3Loc6.lift (Mat3Ninth.dag A) := by
  unfold Mat3Loc6.dag Mat3Loc6.lift Mat3Ninth.dag
  simp only [← ninthLoc6_ofNinth_conj]

private theorem mat3Loc6_lift_scale (s : Ninth) (A : Mat3Ninth) :
    Mat3Loc6.lift (Mat3Ninth.scale s A) = Mat3Loc6.scale (NinthLoc6.ofNinth s) (Mat3Loc6.lift A) := by
  unfold Mat3Loc6.lift Mat3Ninth.scale Mat3Loc6.scale
  simp only [ninthLoc6_ofNinth_mul]

private theorem mat3Loc6_scale_mul_left (s : NinthLoc6) (A B : Mat3Loc6) :
    Mat3Loc6.mul (Mat3Loc6.scale s A) B = Mat3Loc6.scale s (Mat3Loc6.mul A B) := by
  unfold Mat3Loc6.mul Mat3Loc6.scale
  dsimp only
  have hDot : ∀ a0 a1 a2 b0 b1 b2 : NinthLoc6,
      NinthLoc6.add (NinthLoc6.add (NinthLoc6.mul (NinthLoc6.mul s a0) b0)
        (NinthLoc6.mul (NinthLoc6.mul s a1) b1)) (NinthLoc6.mul (NinthLoc6.mul s a2) b2) =
      NinthLoc6.mul s (NinthLoc6.add (NinthLoc6.add (NinthLoc6.mul a0 b0) (NinthLoc6.mul a1 b1))
        (NinthLoc6.mul a2 b2)) := by
    intro a0 a1 a2 b0 b1 b2
    simp only [NinthLoc6.mul_add, NinthLoc6.mul_assoc]
  simp only [hDot]

private theorem mat3Loc6_scale_mul_right (s : NinthLoc6) (A B : Mat3Loc6) :
    Mat3Loc6.mul A (Mat3Loc6.scale s B) = Mat3Loc6.scale s (Mat3Loc6.mul A B) := by
  unfold Mat3Loc6.mul Mat3Loc6.scale
  dsimp only
  have hDot : ∀ a0 a1 a2 b0 b1 b2 : NinthLoc6,
      NinthLoc6.add (NinthLoc6.add (NinthLoc6.mul a0 (NinthLoc6.mul s b0))
        (NinthLoc6.mul a1 (NinthLoc6.mul s b1))) (NinthLoc6.mul a2 (NinthLoc6.mul s b2)) =
      NinthLoc6.mul s (NinthLoc6.add (NinthLoc6.add (NinthLoc6.mul a0 b0) (NinthLoc6.mul a1 b1))
        (NinthLoc6.mul a2 b2)) := by
    intro a0 a1 a2 b0 b1 b2
    have hSwap : ∀ x y : NinthLoc6, NinthLoc6.mul x (NinthLoc6.mul s y) = NinthLoc6.mul s (NinthLoc6.mul x y) := by
      intro x y; rw [← NinthLoc6.mul_assoc, NinthLoc6.mul_comm x s, NinthLoc6.mul_assoc]
    simp only [hSwap, NinthLoc6.mul_add]
  simp only [hDot]

private theorem mat3Loc6_scale_scale (s t : NinthLoc6) (A : Mat3Loc6) :
    Mat3Loc6.scale s (Mat3Loc6.scale t A) = Mat3Loc6.scale (NinthLoc6.mul s t) A := by
  unfold Mat3Loc6.scale
  simp only [NinthLoc6.mul_assoc]

private theorem mat3Loc6_scale_one (A : Mat3Loc6) :
    Mat3Loc6.scale NinthLoc6.one A = A := by
  cases A
  unfold Mat3Loc6.scale
  simp only [NinthLoc6.one_mul]

private theorem mat3Loc6_dag_scale (s : NinthLoc6) (A : Mat3Loc6) :
    Mat3Loc6.dag (Mat3Loc6.scale s A) = Mat3Loc6.scale (NinthLoc6.conj s) (Mat3Loc6.dag A) := by
  unfold Mat3Loc6.dag Mat3Loc6.scale
  simp only [NinthLoc6.conj_mul]

private theorem zx_x3Loc6_eq_scaled (β : Fin 9) :
    zxX3Loc6 β = Mat3Loc6.scale (NinthLoc6.mul NinthLoc6.inv3 NinthLoc6.inv3)
      (Mat3Loc6.lift (zxX3Scaled β)) := by
  unfold zxX3Loc6 zxH3Loc6 zxZ3Loc6 zxX3Scaled Mat3Loc6.conjBy Mat3Ninth.conjBy
  rw [mat3Loc6_scale_mul_left, mat3Loc6_lift_mul, mat3Loc6_dag_scale, ninthLoc6_inv3_conj,
      mat3Loc6_lift_dag, mat3Loc6_scale_mul_left, mat3Loc6_scale_mul_right,
      mat3Loc6_scale_scale, mat3Loc6_lift_mul]

private theorem ninth_add_eq (x y : Ninth) : Ninth.add x y = x + y := rfl
private theorem ninth_mul_eq (x y : Ninth) : Ninth.mul x y = x * y := rfl
private theorem ninth_zero_eq : Ninth.zero = 0 := rfl
private theorem ninth_one_eq : Ninth.one = 1 := rfl

private theorem mat3Ninth_mul_assoc (A B C : Mat3Ninth) :
    Mat3Ninth.mul (Mat3Ninth.mul A B) C = Mat3Ninth.mul A (Mat3Ninth.mul B C) := by
  cases A; cases B; cases C
  unfold Mat3Ninth.mul
  dsimp only
  simp only [ninth_add_eq, ninth_mul_eq]
  congr 1 <;> ring

private theorem mat3Ninth_scale_mul_left (s : Ninth) (A B : Mat3Ninth) :
    Mat3Ninth.mul (Mat3Ninth.scale s A) B = Mat3Ninth.scale s (Mat3Ninth.mul A B) := by
  cases A; cases B
  unfold Mat3Ninth.mul Mat3Ninth.scale
  dsimp only
  simp only [ninth_add_eq, ninth_mul_eq]
  congr 1 <;> ring

private theorem mat3Ninth_scale_mul_right (s : Ninth) (A B : Mat3Ninth) :
    Mat3Ninth.mul A (Mat3Ninth.scale s B) = Mat3Ninth.scale s (Mat3Ninth.mul A B) := by
  cases A; cases B
  unfold Mat3Ninth.mul Mat3Ninth.scale
  dsimp only
  simp only [ninth_add_eq, ninth_mul_eq]
  congr 1 <;> ring

private theorem mat3Ninth_scale_scale (s t : Ninth) (A : Mat3Ninth) :
    Mat3Ninth.scale s (Mat3Ninth.scale t A) = Mat3Ninth.scale (Ninth.mul s t) A := by
  cases A
  unfold Mat3Ninth.scale
  dsimp only
  simp only [ninth_mul_eq]
  congr 1 <;> ring

private theorem mat3Ninth_mul_id_left (A : Mat3Ninth) :
    Mat3Ninth.mul Mat3Ninth.id A = A := by
  cases A
  unfold Mat3Ninth.mul Mat3Ninth.id
  dsimp only
  simp only [ninth_add_eq, ninth_mul_eq, ninth_zero_eq, ninth_one_eq]
  congr 1 <;> ring

private theorem mat3Ninth_mul_id_right (A : Mat3Ninth) :
    Mat3Ninth.mul A Mat3Ninth.id = A := by
  cases A
  unfold Mat3Ninth.mul Mat3Ninth.id
  dsimp only
  simp only [ninth_add_eq, ninth_mul_eq, ninth_zero_eq, ninth_one_eq]
  congr 1 <;> ring

private theorem mat3Ninth_mul_diag (a0 a1 a2 b0 b1 b2 : Ninth) :
    Mat3Ninth.mul (Mat3Ninth.diag a0 a1 a2) (Mat3Ninth.diag b0 b1 b2) =
      Mat3Ninth.diag (Ninth.mul a0 b0) (Ninth.mul a1 b1) (Ninth.mul a2 b2) := by
  unfold Mat3Ninth.mul Mat3Ninth.diag
  dsimp only
  simp only [ninth_add_eq, ninth_mul_eq, ninth_zero_eq]
  congr 1 <;> ring

private theorem mat3Ninth_dag_diag (a0 a1 a2 : Ninth) :
    Mat3Ninth.dag (Mat3Ninth.diag a0 a1 a2) =
      Mat3Ninth.diag (Ninth.conj a0) (Ninth.conj a1) (Ninth.conj a2) := by
  have hZ : Ninth.conj Ninth.zero = Ninth.zero := by decide
  unfold Mat3Ninth.dag Mat3Ninth.diag
  simp only [hZ]

private theorem mat3Ninth_det_diag (a0 a1 a2 : Ninth) :
    Mat3Ninth.det (Mat3Ninth.diag a0 a1 a2) = Ninth.mul (Ninth.mul a0 a1) a2 := by
  unfold Mat3Ninth.det Mat3Ninth.diag
  dsimp only
  have hSub : ∀ x y : Ninth, Ninth.sub x y = x - y := fun _ _ => rfl
  simp only [hSub, ninth_add_eq, ninth_mul_eq, ninth_zero_eq]
  ring

private theorem ninth_pow_add (u : Ninth) (a b : Nat) :
    Ninth.mul (Ninth.pow u a) (Ninth.pow u b) = Ninth.pow u (a + b) := by
  induction b with
  | zero =>
    change Ninth.pow u a * 1 = Ninth.pow u a
    ring
  | succ k ih =>
    have h1 : a + (k + 1) = (a + k) + 1 := by omega
    rw [h1]
    change Ninth.pow u a * (Ninth.pow u k * u) = Ninth.pow u (a + k) * u
    rw [← ih]
    change Ninth.pow u a * (Ninth.pow u k * u) = (Ninth.pow u a * Ninth.pow u k) * u
    ring

private theorem ninth_pow_mul9 (u : Ninth) (h9 : Ninth.pow u 9 = Ninth.one) (q : Nat) :
    Ninth.pow u (9 * q) = Ninth.one := by
  induction q with
  | zero => rfl
  | succ k ih =>
    have h1 : 9 * (k + 1) = 9 * k + 9 := by omega
    rw [h1, ← ninth_pow_add, ih, h9]
    change (1 : Ninth) * 1 = 1
    ring

private theorem ninth_pow_mod9 (u : Ninth) (h9 : Ninth.pow u 9 = Ninth.one) (n : Nat) :
    Ninth.pow u n = Ninth.pow u (n % 9) := by
  have hDiv : n = 9 * (n / 9) + n % 9 := (Nat.div_add_mod n 9).symm
  conv_lhs => rw [hDiv]
  rw [← ninth_pow_add, ninth_pow_mul9 u h9]
  change (1 : Ninth) * Ninth.pow u (n % 9) = Ninth.pow u (n % 9)
  ring

private theorem ninth_pow_conj (u : Ninth) (n : Nat) :
    Ninth.conj (Ninth.pow u n) = Ninth.pow (Ninth.conj u) n := by
  induction n with
  | zero =>
    change Ninth.conj Ninth.one = Ninth.one
    decide
  | succ k ih =>
    change star (Ninth.pow u k * u) = Ninth.pow (Ninth.conj u) k * star u
    rw [star_mul, mul_comm]
    exact congrArg (· * star u) ih

private theorem zx_z3_base_cert :
    Ninth.pow Ninth.zeta9 9 = Ninth.one ∧
    Ninth.pow cqusZeta9Inv 9 = Ninth.one ∧
    Ninth.mul (Ninth.conj Ninth.zeta9) Ninth.zeta9 = Ninth.one ∧
    Ninth.mul (Ninth.conj cqusZeta9Inv) cqusZeta9Inv = Ninth.one ∧
    Ninth.mul Ninth.zeta9 cqusZeta9Inv = Ninth.one ∧
    zxZ3 ⟨1, by decide⟩ = cqusT3 ∧
    zxZ3 ⟨3, by decide⟩ = cqusZ3 := by
  decide

private theorem ninth_pow_mul_distrib (u v : Ninth) (n : Nat) :
    Ninth.mul (Ninth.pow u n) (Ninth.pow v n) = Ninth.pow (Ninth.mul u v) n := by
  induction n with
  | zero => change (1 : Ninth) * 1 = 1; ring
  | succ k ih =>
    change (Ninth.pow u k * u) * (Ninth.pow v k * v) = Ninth.pow (Ninth.mul u v) k * (u * v)
    rw [← ih]
    change (Ninth.pow u k * u) * (Ninth.pow v k * v) = (Ninth.pow u k * Ninth.pow v k) * (u * v)
    ring

private theorem ninth_pow_one (n : Nat) : Ninth.pow Ninth.one n = Ninth.one := by
  induction n with
  | zero => rfl
  | succ k ih =>
    change Ninth.pow Ninth.one k * 1 = Ninth.one
    rw [ih]
    change (1 : Ninth) * 1 = 1
    ring

private theorem zx_z3_cert :
    (∀ α β : Fin 9, Mat3Ninth.mul (zxZ3 α) (zxZ3 β) = zxZ3 (fin9Add α β)) ∧
    (∀ α : Fin 9, Mat3Ninth.mul (Mat3Ninth.dag (zxZ3 α)) (zxZ3 α) = Mat3Ninth.id ∧
                  Mat3Ninth.det (zxZ3 α) = Ninth.one) ∧
    (zxZ3 ⟨1, by decide⟩ = cqusT3 ∧ zxZ3 ⟨3, by decide⟩ = cqusZ3) := by
  have hOneMul : Ninth.mul Ninth.one Ninth.one = Ninth.one := by decide
  have hConjOne : Ninth.conj Ninth.one = Ninth.one := by decide
  refine ⟨?_, ?_, zx_z3_base_cert.2.2.2.2.2⟩
  · intro α β
    unfold zxZ3 fin9Add
    rw [mat3Ninth_mul_diag, hOneMul,
        ninth_pow_add, ninth_pow_mod9 _ zx_z3_base_cert.1,
        ninth_pow_add, ninth_pow_mod9 _ zx_z3_base_cert.2.1]
  · intro α
    constructor
    · unfold zxZ3
      rw [mat3Ninth_dag_diag, mat3Ninth_mul_diag, hConjOne, hOneMul,
          ninth_pow_conj, ninth_pow_mul_distrib, zx_z3_base_cert.2.2.1, ninth_pow_one,
          ninth_pow_conj, ninth_pow_mul_distrib, zx_z3_base_cert.2.2.2.1, ninth_pow_one]
      rfl
    · unfold zxZ3
      rw [mat3Ninth_det_diag]
      have h1 : Ninth.mul Ninth.one (Ninth.pow Ninth.zeta9 α.val) = Ninth.pow Ninth.zeta9 α.val := by
        change 1 * Ninth.pow Ninth.zeta9 α.val = Ninth.pow Ninth.zeta9 α.val; ring
      rw [h1, ninth_pow_mul_distrib, zx_z3_base_cert.2.2.2.2.1, ninth_pow_one]

private theorem zx_h3_mul_dag :
    Mat3Ninth.mul cqusH3Scaled (Mat3Ninth.dag cqusH3Scaled) =
      Mat3Ninth.scale (Ninth.ofInt 9) Mat3Ninth.id := by
  decide

private theorem zx_x3Scaled_fusion (α β : Fin 9) :
    Mat3Ninth.mul (zxX3Scaled α) (zxX3Scaled β) =
      Mat3Ninth.scale (Ninth.ofInt 9) (zxX3Scaled (fin9Add α β)) := by
  have hHDH : Mat3Ninth.mul (Mat3Ninth.dag cqusH3Scaled) cqusH3Scaled =
      Mat3Ninth.scale (Ninth.ofInt 9) Mat3Ninth.id :=
    thm_cqus_weyl_heisenberg_and_clifford_algebra.2.2.2.1
  unfold zxX3Scaled Mat3Ninth.conjBy
  calc Mat3Ninth.mul (Mat3Ninth.mul (Mat3Ninth.mul cqusH3Scaled (zxZ3 α)) (Mat3Ninth.dag cqusH3Scaled))
        (Mat3Ninth.mul (Mat3Ninth.mul cqusH3Scaled (zxZ3 β)) (Mat3Ninth.dag cqusH3Scaled))
      = Mat3Ninth.mul (Mat3Ninth.mul (Mat3Ninth.mul cqusH3Scaled (zxZ3 α))
          (Mat3Ninth.mul (Mat3Ninth.mul (Mat3Ninth.dag cqusH3Scaled) cqusH3Scaled) (zxZ3 β)))
          (Mat3Ninth.dag cqusH3Scaled) := by
        simp only [mat3Ninth_mul_assoc]
    _ = Mat3Ninth.mul (Mat3Ninth.mul (Mat3Ninth.mul cqusH3Scaled (zxZ3 α))
          (Mat3Ninth.scale (Ninth.ofInt 9) (zxZ3 β))) (Mat3Ninth.dag cqusH3Scaled) := by
        rw [hHDH, mat3Ninth_scale_mul_left, mat3Ninth_mul_id_left]
    _ = Mat3Ninth.scale (Ninth.ofInt 9)
          (Mat3Ninth.mul (Mat3Ninth.mul cqusH3Scaled (Mat3Ninth.mul (zxZ3 α) (zxZ3 β)))
            (Mat3Ninth.dag cqusH3Scaled)) := by
        rw [mat3Ninth_scale_mul_right, mat3Ninth_scale_mul_left]
        simp only [mat3Ninth_mul_assoc]
    _ = Mat3Ninth.scale (Ninth.ofInt 9)
          (Mat3Ninth.mul (Mat3Ninth.mul cqusH3Scaled (zxZ3 (fin9Add α β)))
            (Mat3Ninth.dag cqusH3Scaled)) := by
        rw [zx_z3_cert.1 α β]

private theorem zx_x3Scaled_inv_color (α : Fin 9) :
    Mat3Ninth.mul (Mat3Ninth.mul (Mat3Ninth.dag cqusH3Scaled) (zxX3Scaled α)) cqusH3Scaled =
      Mat3Ninth.scale (Ninth.ofInt 81) (zxZ3 α) := by
  have hHDH : Mat3Ninth.mul (Mat3Ninth.dag cqusH3Scaled) cqusH3Scaled =
      Mat3Ninth.scale (Ninth.ofInt 9) Mat3Ninth.id :=
    thm_cqus_weyl_heisenberg_and_clifford_algebra.2.2.2.1
  have h99 : Ninth.mul (Ninth.ofInt 9) (Ninth.ofInt 9) = Ninth.ofInt 81 := by decide
  unfold zxX3Scaled Mat3Ninth.conjBy
  calc Mat3Ninth.mul (Mat3Ninth.mul (Mat3Ninth.dag cqusH3Scaled)
          (Mat3Ninth.mul (Mat3Ninth.mul cqusH3Scaled (zxZ3 α)) (Mat3Ninth.dag cqusH3Scaled)))
          cqusH3Scaled
      = Mat3Ninth.mul (Mat3Ninth.mul (Mat3Ninth.mul (Mat3Ninth.dag cqusH3Scaled) cqusH3Scaled) (zxZ3 α))
          (Mat3Ninth.mul (Mat3Ninth.dag cqusH3Scaled) cqusH3Scaled) := by
        simp only [mat3Ninth_mul_assoc]
    _ = Mat3Ninth.mul (Mat3Ninth.scale (Ninth.ofInt 9) (zxZ3 α))
          (Mat3Ninth.scale (Ninth.ofInt 9) Mat3Ninth.id) := by
        rw [hHDH, mat3Ninth_scale_mul_left, mat3Ninth_mul_id_left]
    _ = Mat3Ninth.scale (Ninth.ofInt 81) (zxZ3 α) := by
        rw [mat3Ninth_scale_mul_left, mat3Ninth_scale_mul_right, mat3Ninth_scale_scale,
            h99, mat3Ninth_mul_id_right]

/-- **Headline Theorem 4 (`thm_rin_qutrit_zx_spider_algebra_over_ninth`):**
    Exact zero-float qutrit ZX-calculus algebra over `ℤ[ζ_9]` (`Vibe.Ninth`) and
    `ℤ[ζ_9][1/6]` (`Vibe.NinthLoc6`), bridged to `Vibe.CyclotomicQutritUniversalGatesAndSurgery`:
    1. Exact Z-spider unitarity, `det = 1`, and fusion `Z_3(α) · Z_3(β) = Z_3(α + β mod 9)`.
    2. Exact X-spider fusion (`9 X_3(α) · 9 X_3(β) = 9 · (9 X_3(α + β mod 9))` over `ℤ[ζ_9]`
       AND exact unscaled `X_3(α) · X_3(β) = X_3(α + β mod 9)` over `ℤ[ζ_9][1/6]`).
    3. Exact Hadamard color-change in both directions (`H_3 Z_3(α) H_3† = X_3(α)` and
       `H_3† X_3(α) H_3 = Z_3(α)`) with exact unscaled `H_3† H_3 = H_3 H_3† = I` in `ℤ[ζ_9][1/6]`.
    4. Genuinely composed linear-operator `CON⋈DUP` bialgebra
       `opDelta (opMu ψ) = opMu2 (opSwap23 (opDelta2 ψ))`, 3-wire qutrit Hopf disconnection
       `opMu3 (opDelta3 ψ) = qutritHopf3Target ψ` (`|0⟩⟨+₃|`), and 2-wire Hopf negative control
       `opMu (opDelta ψ) = qutritAntipode ψ` (an involutive rank-3 charge-conjugation antipode
       strictly distinct from `qutritHopf3Target`).
    5. Exact non-Clifford `T_3 = Z_3(1)` preservation: `Z_3(1) = cqusT3` (order `9`, `Z_3(1)^3 = Z_3`,
       and strictly outside the Clifford group `C_2` for every Pauli and every `α ∈ ℤ[ζ_9]`). -/
theorem thm_rin_qutrit_zx_spider_algebra_over_ninth :
    (∀ α β : Fin 9, Mat3Ninth.mul (zxZ3 α) (zxZ3 β) = zxZ3 (fin9Add α β)) ∧
    (∀ α : Fin 9, Mat3Ninth.mul (Mat3Ninth.dag (zxZ3 α)) (zxZ3 α) = Mat3Ninth.id ∧
                  Mat3Ninth.det (zxZ3 α) = Ninth.one) ∧
    (∀ α β : Fin 9,
      Mat3Ninth.mul (zxX3Scaled α) (zxX3Scaled β) =
        Mat3Ninth.scale (Ninth.ofInt 9) (zxX3Scaled (fin9Add α β)) ∧
      Mat3Loc6.mul (zxX3Loc6 α) (zxX3Loc6 β) = zxX3Loc6 (fin9Add α β)) ∧
    (Mat3Loc6.mul (Mat3Loc6.dag zxH3Loc6) zxH3Loc6 = Mat3Loc6.lift Mat3Ninth.id ∧
     Mat3Loc6.mul zxH3Loc6 (Mat3Loc6.dag zxH3Loc6) = Mat3Loc6.lift Mat3Ninth.id ∧
     ∀ α : Fin 9,
       Mat3Loc6.conjBy zxH3Loc6 (zxZ3Loc6 α) = zxX3Loc6 α ∧
       Mat3Loc6.conjBy (Mat3Loc6.dag zxH3Loc6) (zxX3Loc6 α) = zxZ3Loc6 α) ∧
    ((∀ ψ : Fin 3 × Fin 3 → Ninth, opDelta (opMu ψ) = opMu2 (opSwap23 (opDelta2 ψ))) ∧
     (∀ ψ : Fin 3 → Ninth, opMu3 (opDelta3 ψ) = qutritHopf3Target ψ) ∧
     (∀ ψ : Fin 3 → Ninth, opHopf2 ψ = qutritAntipode ψ) ∧
     (∀ ψ : Fin 3 → Ninth, qutritAntipode (qutritAntipode ψ) = ψ) ∧
     (∃ ψ : Fin 3 → Ninth, qutritAntipode ψ ≠ qutritHopf3Target ψ)) ∧
    (zxZ3 ⟨1, by decide⟩ = cqusT3 ∧
     Mat3Ninth.pow (zxZ3 ⟨1, by decide⟩) 3 = cqusZ3 ∧
     Mat3Ninth.pow (zxZ3 ⟨1, by decide⟩) 9 = Mat3Ninth.id ∧
     ∀ (a b : Fin 3) (α : Ninth),
       Mat3Ninth.conjBy (zxZ3 ⟨1, by decide⟩) cqusX3 ≠ Mat3Ninth.scale α (cqusPauli a b)) := by
  have hInv9 := ninthLoc6_inv3_sq_mul_9
  have hInv81 : NinthLoc6.mul
      (NinthLoc6.mul (NinthLoc6.mul NinthLoc6.inv3 NinthLoc6.inv3)
                     (NinthLoc6.mul NinthLoc6.inv3 NinthLoc6.inv3))
      (NinthLoc6.ofNinth (Ninth.ofInt 81)) = NinthLoc6.one := by
    apply Quot.sound; decide
  refine ⟨zx_z3_cert.1, zx_z3_cert.2.1, ?_, ?_, ?_, ?_⟩
  · intro α β
    refine ⟨zx_x3Scaled_fusion α β, ?_⟩
    rw [zx_x3Loc6_eq_scaled α, zx_x3Loc6_eq_scaled β, zx_x3Loc6_eq_scaled (fin9Add α β),
        mat3Loc6_scale_mul_left, mat3Loc6_scale_mul_right, mat3Loc6_scale_scale,
        mat3Loc6_lift_mul, zx_x3Scaled_fusion α β, mat3Loc6_lift_scale,
        mat3Loc6_scale_scale]
    have hCoef : NinthLoc6.mul
        (NinthLoc6.mul (NinthLoc6.mul NinthLoc6.inv3 NinthLoc6.inv3)
                       (NinthLoc6.mul NinthLoc6.inv3 NinthLoc6.inv3))
        (NinthLoc6.ofNinth (Ninth.ofInt 9)) =
        NinthLoc6.mul NinthLoc6.inv3 NinthLoc6.inv3 := by
      rw [NinthLoc6.mul_assoc, hInv9, NinthLoc6.mul_one]
    rw [hCoef]
  · refine ⟨?_, ?_, ?_⟩
    · unfold zxH3Loc6
      rw [mat3Loc6_dag_scale, ninthLoc6_inv3_conj, mat3Loc6_lift_dag,
          mat3Loc6_scale_mul_left, mat3Loc6_scale_mul_right, mat3Loc6_scale_scale,
          mat3Loc6_lift_mul, thm_cqus_weyl_heisenberg_and_clifford_algebra.2.2.2.1,
          mat3Loc6_lift_scale, mat3Loc6_scale_scale, hInv9, mat3Loc6_scale_one]
    · unfold zxH3Loc6
      rw [mat3Loc6_dag_scale, ninthLoc6_inv3_conj, mat3Loc6_lift_dag,
          mat3Loc6_scale_mul_left, mat3Loc6_scale_mul_right, mat3Loc6_scale_scale,
          mat3Loc6_lift_mul, zx_h3_mul_dag,
          mat3Loc6_lift_scale, mat3Loc6_scale_scale, hInv9, mat3Loc6_scale_one]
    · intro α
      refine ⟨rfl, ?_⟩
      rw [zx_x3Loc6_eq_scaled α]
      unfold Mat3Loc6.conjBy zxH3Loc6 zxZ3Loc6
      have hDagDag : ∀ A : Mat3Loc6, Mat3Loc6.dag (Mat3Loc6.dag A) = A := by
        intro A; cases A; unfold Mat3Loc6.dag; simp only [NinthLoc6.conj_conj]
      rw [hDagDag, mat3Loc6_dag_scale, ninthLoc6_inv3_conj, mat3Loc6_lift_dag]
      simp only [mat3Loc6_scale_mul_left, mat3Loc6_scale_mul_right, mat3Loc6_scale_scale,
                 mat3Loc6_lift_mul]
      rw [zx_x3Scaled_inv_color α, mat3Loc6_lift_scale, mat3Loc6_scale_scale]
      have h81Right : NinthLoc6.mul NinthLoc6.inv3
          (NinthLoc6.mul NinthLoc6.inv3 (NinthLoc6.mul NinthLoc6.inv3
            (NinthLoc6.mul NinthLoc6.inv3 (NinthLoc6.ofNinth (Ninth.ofInt 81))))) =
          NinthLoc6.one := by
        have hA2 : NinthLoc6.mul NinthLoc6.inv3
            (NinthLoc6.mul NinthLoc6.inv3 (NinthLoc6.mul NinthLoc6.inv3
              (NinthLoc6.mul NinthLoc6.inv3 (NinthLoc6.ofNinth (Ninth.ofInt 81))))) =
            NinthLoc6.mul
              (NinthLoc6.mul (NinthLoc6.mul NinthLoc6.inv3 NinthLoc6.inv3)
                             (NinthLoc6.mul NinthLoc6.inv3 NinthLoc6.inv3))
              (NinthLoc6.ofNinth (Ninth.ofInt 81)) := by
          simp only [NinthLoc6.mul_assoc]
        rw [hA2, hInv81]
      simp only [NinthLoc6.mul_assoc, h81Right, mat3Loc6_scale_one]
  · refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · -- Genuine composed bialgebra: `opDelta (opMu ψ) = opMu2 (opSwap23 (opDelta2 ψ))`
      intro ψ
      funext ⟨x, y⟩
      unfold opDelta opMu opMu2 opSwap23 opDelta2
      dsimp only
      have hCollapse : ∀ a1 b1 : Fin 3,
          (∑ a2 : Fin 3, ∑ b2 : Fin 3,
            if qutritAdd a1 b1 = x ∧ qutritAdd a2 b2 = y then
              (if a1 = a2 ∧ b1 = b2 then ψ (a1, b1) else Ninth.zero)
            else Ninth.zero) =
          (if qutritAdd a1 b1 = x ∧ qutritAdd a1 b1 = y then ψ (a1, b1) else Ninth.zero) := by
        intro a1 b1
        rw [Finset.sum_eq_single a1]
        · rw [Finset.sum_eq_single b1]
          · simp
          · intro b2 _ hne
            have hF : b1 ≠ b2 := hne.symm
            simp only [hF, and_false, ↓reduceIte, ite_self]
            rfl
          · intro hAbs; exact False.elim (hAbs (Finset.mem_univ b1))
        · intro a2 _ hne
          apply Finset.sum_eq_zero; intro b2 _
          have hF : a1 ≠ a2 := hne.symm
          simp only [hF, false_and, ↓reduceIte, ite_self]
          rfl
        · intro hAbs; exact False.elim (hAbs (Finset.mem_univ a1))
      simp only [hCollapse]
      by_cases hxy : x = y
      · subst hxy
        simp only [↓reduceIte, and_self]
      · simp only [hxy, ↓reduceIte]
        symm
        apply Finset.sum_eq_zero; intro a1 _
        apply Finset.sum_eq_zero; intro b1 _
        have hF : ¬ (qutritAdd a1 b1 = x ∧ qutritAdd a1 b1 = y) :=
          fun ⟨h1, h2⟩ => hxy (h1.symm.trans h2)
        simp only [hF, ↓reduceIte]
        rfl
    · -- Genuine composed 3-wire Hopf disconnection: `opMu3 (opDelta3 ψ) = qutritHopf3Target ψ`
      intro ψ
      funext y
      unfold opMu3 opDelta3 qutritHopf3Target
      dsimp only
      have hCollapse3 : ∀ a : Fin 3,
          (∑ b : Fin 3, ∑ c : Fin 3,
            if qutritAdd (qutritAdd a b) c = y then
              (if a = b ∧ b = c then ψ a else Ninth.zero)
            else Ninth.zero) =
          (if qutritAdd (qutritAdd a a) a = y then ψ a else Ninth.zero) := by
        intro a
        rw [Finset.sum_eq_single a]
        · rw [Finset.sum_eq_single a]
          · simp
          · intro c _ hne
            have hF : a ≠ c := hne.symm
            simp only [hF, and_false, ↓reduceIte, ite_self]
            rfl
          · intro hAbs; exact False.elim (hAbs (Finset.mem_univ a))
        · intro b _ hne
          apply Finset.sum_eq_zero; intro c _
          have hF : a ≠ b := hne.symm
          simp only [hF, false_and, ↓reduceIte, ite_self]
          rfl
        · intro hAbs; exact False.elim (hAbs (Finset.mem_univ a))
      simp only [hCollapse3]
      have hAll0 : ∀ a : Fin 3, qutritAdd (qutritAdd a a) a = ⟨0, by decide⟩ := by decide
      simp only [hAll0]
      by_cases hy : y = ⟨0, by decide⟩
      · subst hy; simp
      · have hne : (⟨0, by decide⟩ : Fin 3) ≠ y := Ne.symm hy
        simp only [hy, ↓reduceIte]
        apply Finset.sum_eq_zero; intro a _
        simp only [hne, ↓reduceIte]
        rfl
    · -- Genuine 2-wire Hopf = rank-3 charge-conjugation antipode: `opMu (opDelta ψ) = qutritAntipode ψ`
      intro ψ
      funext y
      unfold opHopf2 Function.comp opMu opDelta qutritAntipode
      dsimp only
      have hCollapse2 : ∀ a : Fin 3,
          (∑ b : Fin 3,
            if qutritAdd a b = y then (if a = b then ψ a else Ninth.zero) else Ninth.zero) =
          (if qutritAdd a a = y then ψ a else Ninth.zero) := by
        intro a
        rw [Finset.sum_eq_single a]
        · simp
        · intro b _ hne
          have hF : a ≠ b := hne.symm
          simp only [hF, ↓reduceIte, ite_self]
          rfl
        · intro hAbs; exact False.elim (hAbs (Finset.mem_univ a))
      simp only [hCollapse2]
      have hAddIff : ∀ a z : Fin 3, qutritAdd a a = z ↔ a = qutritNeg z := by decide
      rw [Finset.sum_eq_single (qutritNeg y)]
      · have hHit : qutritAdd (qutritNeg y) (qutritNeg y) = y := (hAddIff (qutritNeg y) y).mpr rfl
        simp [hHit]
      · intro a _ hne
        have hMiss : qutritAdd a a ≠ y := fun h => hne ((hAddIff a y).mp h)
        simp only [hMiss, ↓reduceIte]
        rfl
      · intro hAbs; exact False.elim (hAbs (Finset.mem_univ (qutritNeg y)))
    · -- Antipode involution: `qutritAntipode (qutritAntipode ψ) = ψ`
      intro ψ
      funext y
      unfold qutritAntipode
      have hNegInv : ∀ j : Fin 3, qutritNeg (qutritNeg j) = j := by decide
      rw [hNegInv]
    · -- Strict separation from rank-1 Hopf disconnection target `|0⟩⟨+₃|`
      refine ⟨fun j => if j = ⟨1, by decide⟩ then Ninth.one else Ninth.zero, ?_⟩
      intro hEq
      have h2 := congrArg (fun f => f ⟨2, by decide⟩) hEq
      have hNe : Ninth.one ≠ Ninth.zero := by decide
      exact hNe (by simpa [qutritAntipode, qutritHopf3Target, qutritNeg] using h2)
  · rw [zx_z3_cert.2.2.1]
    exact ⟨rfl, thm_cqus_t3_order9_and_cube_pauli.2.2.2.1,
           thm_cqus_t3_order9_and_cube_pauli.2.2.2.2.1,
           thm_cqus_t3_third_level_clifford_separation.2.2.2.2.2.2.1⟩


/-! ## Section 5: Optimal Labeled β-Duplication (`2² = 4`) & Lock-Free Maximal Wave Equivalence -/

/-- The four labeled λ-calculus interaction combinator rules inside `Net`. -/
inductive LambdaCombRule where
  | appLam
  | dupSup (label : Nat)
  | appSup (label : Nat)
  | dupLam (label : Nat)
  deriving DecidableEq, Repr

/-- Exact embedding of the four optimal λ-calculus combinator rules into `classifyInteraction`. -/
def lambdaRuleDispatch : LambdaCombRule → RuleAction
  | .appLam => classifyInteraction .con .con
  | .dupSup l => classifyInteraction (.dup l) (.sup l)
  | .appSup l => classifyInteraction .con (.sup l)
  | .dupLam l => classifyInteraction .con (.dup l)

/-- Exact Church `2^2 = 4` optimal-sharing interaction net:
    `(λf. λx. f (f x))_{L=0} (λg. λy. g (g y))_{L=1}` wired to root interface `ext 0`.
    Nodes:
    - `0`: `rootApp` (`CON`), `1`: `lam_f0` (`CON`), `2`: `dup_f0` (`DUP 0`),
      `3`: `lam_x0` (`CON`), `4`: `app_10` (`CON`), `5`: `app_20` (`CON`)
    - `6`: `lam_f1` (`CON`), `7`: `dup_f1` (`DUP 1`), `8`: `lam_x1` (`CON`),
      `9`: `app_11` (`CON`), `10`: `app_21` (`CON`). -/
def church22WirePairs : List (WireEnd × WireEnd) :=
  [(.port (.base 0) 0, .port (.base 1) 0),
   (.port (.base 0) 1, .port (.base 6) 0),
   (.port (.base 0) 2, .ext 0),
   (.port (.base 1) 1, .port (.base 2) 0),
   (.port (.base 1) 2, .port (.base 3) 0),
   (.port (.base 2) 1, .port (.base 4) 0),
   (.port (.base 2) 2, .port (.base 5) 0),
   (.port (.base 3) 1, .port (.base 5) 1),
   (.port (.base 3) 2, .port (.base 4) 2),
   (.port (.base 5) 2, .port (.base 4) 1),
   (.port (.base 6) 1, .port (.base 7) 0),
   (.port (.base 6) 2, .port (.base 8) 0),
   (.port (.base 7) 1, .port (.base 9) 0),
   (.port (.base 7) 2, .port (.base 10) 0),
   (.port (.base 8) 1, .port (.base 10) 1),
   (.port (.base 8) 2, .port (.base 9) 2),
   (.port (.base 10) 2, .port (.base 9) 1)]

/-- Fixed-point-free involution on `{n : Nat | n ≥ 1}` pairing `(1↔2), (3↔4), ...`. -/
def shiftPair (n : Nat) : Nat :=
  match n with
  | 0 => 0
  | k + 1 => if k % 2 = 0 then k + 2 else k

private theorem shiftPair_pos {n : Nat} (hn : 1 ≤ n) : 1 ≤ shiftPair n := by
  cases n with
  | zero => omega
  | succ k => unfold shiftPair; dsimp only; split_ifs <;> omega

private theorem shiftPair_ne {n : Nat} (hn : 1 ≤ n) : shiftPair n ≠ n := by
  cases n with
  | zero => omega
  | succ k => unfold shiftPair; dsimp only; split_ifs <;> omega

private theorem shiftPair_invol {n : Nat} (hn : 1 ≤ n) : shiftPair (shiftPair n) = n := by
  cases n with
  | zero => omega
  | succ k =>
    unfold shiftPair
    by_cases h : k % 2 = 0
    · simp only [h, ↓reduceIte]
      have h1 : (k + 1) % 2 ≠ 0 := by omega
      change (if (k + 1) % 2 = 0 then (k + 1) + 2 else k + 1) = k + 1
      simp [h1]
    · simp only [h, ↓reduceIte]
      cases k with
      | zero => omega
      | succ m =>
        have hm : m % 2 = 0 := by omega
        change (if m % 2 = 0 then m + 2 else m) = m + 2
        simp [hm]

/-- Background involution for single-root (`ext 0`) interaction nets: fresh ports pair with
    their idle shadows, while unused external interface ports `ext (k+1)` and non-live boundary
    shadows `extShadow (k+1)` pair in disjoint 2-cycles `(1↔2), (3↔4), ...` preserving
    `IsLiveEndpoint` closure. -/
def church22BgWire : WireEnd → WireEnd
  | .port x s => .idle x s
  | .idle x s => .port x s
  | .ext i => .ext (shiftPair i)
  | .extShadow i => .extShadow (shiftPair i)

/-- Paired shadow endpoint of a `WireEnd` (swapping `.port ↔ .idle` and `.ext ↔ .extShadow`). -/
def shadowWireEnd : WireEnd → WireEnd
  | .port x s => .idle x s
  | .idle x s => .port x s
  | .ext i => .extShadow i
  | .extShadow i => .ext i

/-- Complete shadow-paired undirected edge list for Church `2^2`: pairs every internal
    port-port edge `(a, b)` together with its shadow edge `(shadow a, shadow b)`, and pairs
    the root edge `(.port (.base 0) 2, .ext 0)` together with `(.idle (.base 0) 2, .extShadow 0)`
    so `IsPortWiring` and `ValidNet` (including `IsLiveEndpoint` closure) hold everywhere. -/
def church22WirePairsFull : List (WireEnd × WireEnd) :=
  church22WirePairs ++ church22WirePairs.map (fun p => (shadowWireEnd p.1, shadowWireEnd p.2))

/-- Finite-table wire lookup falling back to `church22BgWire` (O(|M|) flat evaluation). -/
def lookupWire : List (WireEnd × WireEnd) → WireEnd → WireEnd
  | [], e => church22BgWire e
  | (k, v) :: rest, e => if e = k then v else lookupWire rest e

/-- Finite-table status lookup falling back to `.fresh`. -/
def lookupStatus : List (NodeId × NodeStatus) → NodeId → NodeStatus
  | [], _ => .fresh
  | (k, v) :: rest, x => if x = k then v else lookupStatus rest x

/-- 8-bucket partitioned wire table keeping every bucket small for fast kernel `decide`. -/
structure WireMap8 where
  p0 : List (WireEnd × WireEnd)
  p1 : List (WireEnd × WireEnd)
  p2 : List (WireEnd × WireEnd)
  i0 : List (WireEnd × WireEnd)
  i1 : List (WireEnd × WireEnd)
  i2 : List (WireEnd × WireEnd)
  ext : List (WireEnd × WireEnd)
  es : List (WireEnd × WireEnd)

/-- Empty 8-bucket wire table representing `church22BgWire`. -/
def wireMap8Empty : WireMap8 := ⟨[], [], [], [], [], [], [], []⟩

/-- Partitioned wire lookup falling back to `church22BgWire`. -/
def lookupWire8 (M : WireMap8) (e : WireEnd) : WireEnd :=
  match e with
  | .port _ ⟨0, _⟩ => lookupWire M.p0 e
  | .port _ ⟨1, _⟩ => lookupWire M.p1 e
  | .port _ ⟨2, _⟩ => lookupWire M.p2 e
  | .idle _ ⟨0, _⟩ => lookupWire M.i0 e
  | .idle _ ⟨1, _⟩ => lookupWire M.i1 e
  | .idle _ ⟨2, _⟩ => lookupWire M.i2 e
  | .ext _ => lookupWire M.ext e
  | .extShadow _ => lookupWire M.es e

/-- Insert a single directed edge `(k, v)` into its exact partition bucket. -/
def wire8Put (M : WireMap8) (k v : WireEnd) : WireMap8 :=
  match k with
  | .port _ ⟨0, _⟩ => { M with p0 := (k, v) :: M.p0 }
  | .port _ ⟨1, _⟩ => { M with p1 := (k, v) :: M.p1 }
  | .port _ ⟨2, _⟩ => { M with p2 := (k, v) :: M.p2 }
  | .idle _ ⟨0, _⟩ => { M with i0 := (k, v) :: M.i0 }
  | .idle _ ⟨1, _⟩ => { M with i1 := (k, v) :: M.i1 }
  | .idle _ ⟨2, _⟩ => { M with i2 := (k, v) :: M.i2 }
  | .ext _ => { M with ext := (k, v) :: M.ext }
  | .extShadow _ => { M with es := (k, v) :: M.es }

/-- Build an 8-bucket wire table from a list of undirected wire pairs. -/
def wireMap8OfPairs : List (WireEnd × WireEnd) → WireMap8
  | [] => wireMap8Empty
  | (a, b) :: rest => wire8Put (wire8Put (wireMap8OfPairs rest) b a) a b

/-- Exact single-splice update on an 8-bucket wire table. -/
def spliceMap8 (M : WireMap8) (a b : WireEnd) : WireMap8 :=
  let wa := lookupWire8 M a
  if wa = b then M
  else
    let wb := lookupWire8 M b
    wire8Put (wire8Put (wire8Put (wire8Put M wb wa) wa wb) b a) a b

/-- Multi-splice update on an 8-bucket wire table. -/
def spliceMapList8 : WireMap8 → List (WireEnd × WireEnd) → WireMap8
  | M, [] => M
  | M, (a, b) :: rest => spliceMapList8 (spliceMap8 M a b) rest

/-- Exact status-table update mirroring `redexStatusUpdate` (zero nested filters). -/
def redexStatusMap (S : List (NodeId × NodeStatus)) (lo hi : NodeId) (act : RuleAction) :
    List (NodeId × NodeStatus) :=
  let body := match act with
    | .annihilate => S
    | .eraseVacuum => S
    | .eraseLeft =>
      (.spawn lo hi ⟨0, by decide⟩, .live .era) :: (.spawn lo hi ⟨1, by decide⟩, .live .era) :: S
    | .eraseRight =>
      (.spawn lo hi ⟨0, by decide⟩, .live .era) :: (.spawn lo hi ⟨1, by decide⟩, .live .era) :: S
    | .commute k0 k1 k2 k3 =>
      (.spawn lo hi ⟨0, by decide⟩, .live k0) :: (.spawn lo hi ⟨1, by decide⟩, .live k1) ::
      (.spawn lo hi ⟨2, by decide⟩, .live k2) :: (.spawn lo hi ⟨3, by decide⟩, .live k3) :: S
  (lo, .retired) :: (hi, .retired) :: body

/-- Single-step flat table rewrite mirroring `fireRedex`. -/
def fireRedexFlat (T : List (NodeId × NodeStatus) × WireMap8) (u v : NodeId) :
    List (NodeId × NodeStatus) × WireMap8 :=
  let (lo, hi) := canonicalPair u v
  match lookupStatus T.1 lo, lookupStatus T.1 hi with
  | .live kLo, .live kHi =>
    let act := classifyInteraction kLo kHi
    (redexStatusMap T.1 lo hi act, spliceMapList8 T.2 (redexSpliceOps lo hi act))
  | _, _ => T

/-- Sequential flat table execution mirroring `waveStep`. -/
def waveStepFlat (T : List (NodeId × NodeStatus) × WireMap8) :
    List (NodeId × NodeId) → List (NodeId × NodeStatus) × WireMap8
  | [] => T
  | (u, v) :: rest => waveStepFlat (fireRedexFlat T u v) rest

/-- Flat table active-step verifier mirroring `church22AllStepsActive`. -/
def allStepsActiveFlat :
    List (NodeId × NodeStatus) × WireMap8 → List (NodeId × NodeId) → Bool
  | _, [] => true
  | T, (u, v) :: rest =>
    let ok :=
      decide (u ≠ v) &&
      (match lookupStatus T.1 u, lookupStatus T.1 v with | .live _, .live _ => true | _, _ => false) &&
      decide (lookupWire8 T.2 (.port u 0) = .port v 0)
    ok && allStepsActiveFlat (fireRedexFlat T u v) rest

/-- Flat table normal-form verifier: certifies no live node in `T.1` has its principal port
    wired to another live node's principal port. -/
def flatIsNormalForm (T : List (NodeId × NodeStatus) × WireMap8) : Bool :=
  T.1.all (fun p =>
    match lookupStatus T.1 p.1 with
    | .live _ =>
      match lookupWire8 T.2 (.port p.1 0) with
      | .port v s =>
        if s = 0 then
          match lookupStatus T.1 v with
          | .live _ => false
          | _ => true
        else true
      | _ => true
    | _ => true)

/-- Initial node domain (`base 0` .. `base 10`) for Church `2^2`. -/
def church22InitNodes : List NodeId :=
  [.base 0, .base 1, .base 2, .base 3, .base 4, .base 5,
   .base 6, .base 7, .base 8, .base 9, .base 10]

/-- Initial status table for Church `2^2`. -/
def church22InitStatus : List (NodeId × NodeStatus) :=
  [(.base 0, .live .con), (.base 1, .live .con), (.base 2, .live (.dup 0)),
   (.base 3, .live .con), (.base 4, .live .con), (.base 5, .live .con),
   (.base 6, .live .con), (.base 7, .live (.dup 1)), (.base 8, .live .con),
   (.base 9, .live .con), (.base 10, .live .con)]

/-- Initial shadow-paired 8-bucket wire table for Church `2^2`. -/
def church22InitWireMap : WireMap8 :=
  wireMap8OfPairs church22WirePairsFull

/-- Concrete `ValidNet`-certified initial net for Church `2^2` (`(church2 0) (church2 1)`). -/
def church22InitNet : Net where
  status := lookupStatus church22InitStatus
  wire := lookupWire8 church22InitWireMap

/-- Sequential execution of a list of redexes `waveStep N L`. -/
def waveStep (N : Net) : List (NodeId × NodeId) → Net
  | [] => N
  | (u, v) :: rest => waveStep (fireRedex N u v) rest

/-- Explicit 14-step optimal reduction schedule reducing `church22InitNet` to the 7-node
    Lamping-optimal shared Church `4 = 2^2` normal form. -/
def church22Schedule14 : List (NodeId × NodeId) :=
  let n0 := NodeId.spawn (.base 2) (.base 6) ⟨0, by decide⟩
  let n1 := NodeId.spawn (.base 2) (.base 6) ⟨1, by decide⟩
  let n2 := NodeId.spawn (.base 2) (.base 6) ⟨2, by decide⟩
  let n3 := NodeId.spawn (.base 2) (.base 6) ⟨3, by decide⟩
  let a0 := NodeId.spawn (.base 7) n2 ⟨0, by decide⟩
  let a1 := NodeId.spawn (.base 7) n2 ⟨1, by decide⟩
  let a2 := NodeId.spawn (.base 7) n2 ⟨2, by decide⟩
  let b0 := NodeId.spawn (.base 8) n3 ⟨0, by decide⟩
  let b1 := NodeId.spawn (.base 8) n3 ⟨1, by decide⟩
  let b3 := NodeId.spawn (.base 8) n3 ⟨3, by decide⟩
  let c0 := NodeId.spawn (.base 9) a0 ⟨0, by decide⟩
  let c1 := NodeId.spawn (.base 9) a0 ⟨1, by decide⟩
  let c2 := NodeId.spawn (.base 9) a0 ⟨2, by decide⟩
  let d0 := NodeId.spawn (.base 10) a1 ⟨0, by decide⟩
  let d1 := NodeId.spawn (.base 10) a1 ⟨1, by decide⟩
  let d2 := NodeId.spawn (.base 10) a1 ⟨2, by decide⟩
  let e0 := NodeId.spawn a2 b3 ⟨0, by decide⟩
  let e1 := NodeId.spawn a2 b3 ⟨1, by decide⟩
  [(.base 0, .base 1),   -- 1.  APP-LAM: rootApp ⋈ lam_f0
   (.base 2, .base 6),   -- 2.  DUP-LAM: dup_f0 ⋈ lam_f1
   (.base 4, n0),        -- 3.  APP-LAM: app_10 ⋈ n0
   (.base 5, n1),        -- 4.  APP-LAM: app_20 ⋈ n1
   (.base 7, n2),        -- 5.  DUP(1)-SUP(0): dup_f1 ⋈ n2
   (.base 8, n3),        -- 6.  DUP-LAM: lam_x1 ⋈ n3
   (.base 9, a0),        -- 7.  APP-SUP: app_11 ⋈ a0
   (.base 10, a1),       -- 8.  APP-SUP: app_21 ⋈ a1
   (b1, c1),             -- 9.  DUP(0)-SUP(0): annihilate
   (b0, d0),             -- 10. SUP(0)-DUP(0): annihilate
   (c0, d1),             -- 11. DUP(0)-SUP(0): annihilate
   (a2, b3),             -- 12. DUP-LAM: a2 (DUP 1) ⋈ b3 (CON)
   (c2, e0),             -- 13. APP-LAM: c2 ⋈ e0
   (d2, e1)]             -- 14. APP-LAM: d2 ⋈ e1

/-- Exact propositional readout of the 7-node Lamping-optimal shared Church `4 = 2^2` normal form:
    all 11 half-edge wiring equalities tracing 2 × 2 = 4 shared applications across `(d3, c3)`
    through the `e2 (SUP 1)` / `e3 (DUP 1)` loop, all 7 surviving live node kinds, and exhaustiveness
    confirming no other live nodes exist in the net. -/
def Church22NormalFormReadout (nf : Net) : Prop :=
  let n2 := NodeId.spawn (.base 2) (.base 6) ⟨2, by decide⟩
  let n3 := NodeId.spawn (.base 2) (.base 6) ⟨3, by decide⟩
  let a0 := NodeId.spawn (.base 7) n2 ⟨0, by decide⟩
  let a1 := NodeId.spawn (.base 7) n2 ⟨1, by decide⟩
  let a2 := NodeId.spawn (.base 7) n2 ⟨2, by decide⟩
  let a3 := NodeId.spawn (.base 7) n2 ⟨3, by decide⟩
  let b2 := NodeId.spawn (.base 8) n3 ⟨2, by decide⟩
  let b3 := NodeId.spawn (.base 8) n3 ⟨3, by decide⟩
  let c3 := NodeId.spawn (.base 9) a0 ⟨3, by decide⟩
  let d3 := NodeId.spawn (.base 10) a1 ⟨3, by decide⟩
  let e2 := NodeId.spawn a2 b3 ⟨2, by decide⟩
  let e3 := NodeId.spawn a2 b3 ⟨3, by decide⟩
  -- 11 exact half-edge wiring equalities confirming Church numeral 4:
  nf.wire (.ext 0) = .port (.base 3) 0 ∧
  nf.wire (.port (.base 3) 1) = .port a3 0 ∧
  nf.wire (.port (.base 3) 2) = .port b2 0 ∧
  nf.wire (.port a3 1) = .port c3 0 ∧
  nf.wire (.port a3 2) = .port d3 0 ∧
  nf.wire (.port b2 1) = .port e2 2 ∧
  nf.wire (.port e2 0) = .port d3 1 ∧
  nf.wire (.port d3 2) = .port c3 1 ∧
  nf.wire (.port c3 2) = .port e3 0 ∧
  nf.wire (.port e3 2) = .port e2 1 ∧
  nf.wire (.port e3 1) = .port b2 2 ∧
  -- All 7 surviving normal-form node kinds:
  nf.status (.base 3) = .live .con ∧
  nf.status b2 = .live .con ∧
  nf.status a3 = .live (.dup 1) ∧
  nf.status c3 = .live .con ∧
  nf.status d3 = .live .con ∧
  nf.status e2 = .live (.sup 1) ∧
  nf.status e3 = .live (.dup 1) ∧
  -- Exhaustiveness: every live node in `nf` is one of those 7 final nodes:
  (∀ x : NodeId, (∃ k, nf.status x = .live k) →
    x = .base 3 ∨ x = b2 ∨ x = a3 ∨ x = c3 ∨ x = d3 ∨ x = e2 ∨ x = e3)

/-- Verify every step of `church22Schedule14` fires a genuine active redex (`14` exact steps). -/
def church22AllStepsActive : Net → List (NodeId × NodeId) → Bool
  | _, [] => true
  | N, (u, v) :: rest =>
    let ok :=
      decide (u ≠ v) &&
      (match N.status u, N.status v with | .live _, .live _ => true | _, _ => false) &&
      decide (N.wire (.port u 0) = .port v 0)
    ok && church22AllStepsActive (fireRedex N u v) rest

/-- A valid disjoint redex wave in `N`: every element is an active redex in `N` and no two
    elements denote the same unordered redex. -/
def ValidRedexWave (N : Net) (L : List (NodeId × NodeId)) : Prop :=
  (∀ r ∈ L, IsActiveRedex N r.1 r.2) ∧
  L.Pairwise (fun r₁ r₂ => ¬ SameRedex r₁.1 r₁.2 r₂.1 r₂.2)

/-- A maximal disjoint redex wave in `N`: contains every active redex of `N` up to pair order. -/
def IsMaximalRedexWave (N : Net) (L : List (NodeId × NodeId)) : Prop :=
  ValidRedexWave N L ∧
  (∀ u v : NodeId, IsActiveRedex N u v → ∃ r ∈ L, SameRedex u v r.1 r.2)

/-- Canonicalized list of unordered redex representatives for orientation-independent comparison. -/
def canonWave (L : List (NodeId × NodeId)) : List (NodeId × NodeId) :=
  L.map (fun r => canonicalPair r.1 r.2)

private theorem waveStep_canon_eq {N : Net} (L : List (NodeId × NodeId))
    (hNe : ∀ r ∈ L, r.1 ≠ r.2) :
    waveStep N (canonWave L) = waveStep N L := by
  induction L generalizing N with
  | nil => rfl
  | cons hd tl ih =>
    rcases hd with ⟨u, v⟩
    have huv : u ≠ v := hNe (u, v) List.mem_cons_self
    have htl : ∀ r ∈ tl, r.1 ≠ r.2 := fun r hr => hNe r (List.mem_cons_of_mem _ hr)
    unfold canonWave waveStep
    simp only [List.map_cons]
    have hF : fireRedex N (canonicalPair u v).1 (canonicalPair u v).2 = fireRedex N u v := by
      unfold canonicalPair
      split_ifs
      · rfl
      · exact fireRedex_symm N huv.symm
    rw [hF]
    exact ih htl

private theorem validRedexWave_tail {N : Net} (hValid : ValidNet N)
    {u v : NodeId} {tl : List (NodeId × NodeId)}
    (hW : ValidRedexWave N ((u, v) :: tl)) :
    ValidRedexWave (fireRedex N u v) tl := by
  rcases hW with ⟨hAct, hPw⟩
  rcases List.pairwise_cons.mp hPw with ⟨hDisj, hTlPw⟩
  have hUV : IsActiveRedex N u v := hAct (u, v) List.mem_cons_self
  refine ⟨?_, hTlPw⟩
  intro r hr
  exact (fireRedex_preserves_other_redex hValid hUV
    (hAct r (List.mem_cons_of_mem _ hr)) (hDisj r hr)).1

private theorem validRedexWave_of_perm {N : Net} {L₁ L₂ : List (NodeId × NodeId)}
    (hW : ValidRedexWave N L₁) (hPerm : List.Perm L₁ L₂) :
    ValidRedexWave N L₂ := by
  induction hPerm with
  | nil => exact hW
  | cons x _ ih =>
    rcases hW with ⟨hAct, hPw⟩
    rcases List.pairwise_cons.mp hPw with ⟨hDisj, hTlPw⟩
    have hIH := ih ⟨fun r hr => hAct r (List.mem_cons_of_mem _ hr), hTlPw⟩
    refine ⟨?_, List.pairwise_cons.mpr ⟨?_, hIH.2⟩⟩
    · intro r hr
      rcases List.mem_cons.mp hr with rfl | htl
      · exact hAct r List.mem_cons_self
      · exact hIH.1 r htl
    · intro r hr
      exact hDisj r ((List.Perm.mem_iff ‹_›).mpr hr)
  | swap y x tl =>
    rcases hW with ⟨hAct, hPw⟩
    rcases List.pairwise_cons.mp hPw with ⟨hDx, hPw1⟩
    rcases List.pairwise_cons.mp hPw1 with ⟨hDy, hPwTl⟩
    have hNeYX : ¬ SameRedex y.1 y.2 x.1 x.2 := fun hS =>
      hDx y List.mem_cons_self (by
        rcases hS with ⟨h1, h2⟩ | ⟨h1, h2⟩
        · exact Or.inl ⟨h1.symm, h2.symm⟩
        · exact Or.inr ⟨h2.symm, h1.symm⟩)
    refine ⟨?_, List.pairwise_cons.mpr ⟨?_, List.pairwise_cons.mpr ⟨?_, hPwTl⟩⟩⟩
    · intro r hr
      rcases List.mem_cons.mp hr with rfl | hr1
      · exact hAct r (List.mem_cons_of_mem _ List.mem_cons_self)
      · rcases List.mem_cons.mp hr1 with rfl | hr2
        · exact hAct r List.mem_cons_self
        · exact hAct r (List.mem_cons_of_mem _ (List.mem_cons_of_mem _ hr2))
    · intro r hr
      rcases List.mem_cons.mp hr with rfl | hr2
      · exact hNeYX
      · exact hDy r hr2
    · intro r hr
      exact hDx r (List.mem_cons_of_mem _ hr)
  | trans _ _ ih1 ih2 =>
    exact ih2 (ih1 hW)

/-- Exact lock-free permutation invariance: executing any valid disjoint redex wave in ANY
    permutation order produces the bit-for-bit identical net. -/
private theorem waveStep_perm_invariant {N : Net} (hValid : ValidNet N)
    {L₁ L₂ : List (NodeId × NodeId)}
    (hW : ValidRedexWave N L₁) (hPerm : List.Perm L₁ L₂) :
    waveStep N L₁ = waveStep N L₂ := by
  induction hPerm generalizing N with
  | nil => rfl
  | cons x _ ih =>
    rcases x with ⟨u, v⟩
    have hUV : IsActiveRedex N u v := hW.1 (u, v) List.mem_cons_self
    exact ih (fireRedex_preserves_valid hValid hUV) (validRedexWave_tail hValid hW)
  | swap y x tl =>
    rcases x with ⟨u₁, v₁⟩
    rcases y with ⟨u₂, v₂⟩
    have hR1 : IsActiveRedex N u₁ v₁ := hW.1 (u₁, v₁) List.mem_cons_self
    have hR2 : IsActiveRedex N u₂ v₂ := hW.1 (u₂, v₂) (List.mem_cons_of_mem _ List.mem_cons_self)
    have hNe : ¬ SameRedex u₁ v₁ u₂ v₂ :=
      (List.pairwise_cons.mp hW.2).1 (u₂, v₂) List.mem_cons_self
    unfold waveStep
    unfold waveStep
    rw [fireRedex_diamond hValid hR1 hR2 hNe]
  | trans hP1 _ ih1 ih2 =>
    exact (ih1 hValid hW).trans (ih2 hValid (validRedexWave_of_perm hW hP1))

private theorem waveStep_redStar {N : Net} (hValid : ValidNet N)
    (L : List (NodeId × NodeId)) (hW : ValidRedexWave N L) :
    RedStar L.length N (waveStep N L) := by
  induction L generalizing N with
  | nil => exact RedStar.refl N
  | cons hd tl ih =>
    rcases hd with ⟨u, v⟩
    have hUV : IsActiveRedex N u v := hW.1 (u, v) List.mem_cons_self
    have hStep : RedStep N (fireRedex N u v) := ⟨u, v, hUV, rfl⟩
    exact RedStar.step hStep
      (ih (fireRedex_preserves_valid hValid hUV) (validRedexWave_tail hValid hW))

private theorem canonicalPair_eq_iff_sameRedex {u₁ v₁ u₂ v₂ : NodeId}
    (h1 : u₁ ≠ v₁) (h2 : u₂ ≠ v₂) :
    canonicalPair u₁ v₁ = canonicalPair u₂ v₂ ↔ SameRedex u₁ v₁ u₂ v₂ := by
  constructor
  · intro hEq
    unfold canonicalPair at hEq
    split_ifs at hEq
    · obtain ⟨rfl, rfl⟩ := Prod.mk.inj hEq; exact Or.inl ⟨rfl, rfl⟩
    · obtain ⟨rfl, rfl⟩ := Prod.mk.inj hEq; exact Or.inr ⟨rfl, rfl⟩
    · obtain ⟨rfl, rfl⟩ := Prod.mk.inj hEq; exact Or.inr ⟨rfl, rfl⟩
    · obtain ⟨rfl, rfl⟩ := Prod.mk.inj hEq; exact Or.inl ⟨rfl, rfl⟩
  · intro hS
    rcases hS with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩
    · rfl
    · exact canonicalPair_symm h1

private theorem canonWave_nodup_direct {N : Net} {L : List (NodeId × NodeId)}
    (hW : ValidRedexWave N L) : (canonWave L).Nodup := by
  induction L with
  | nil => exact List.nodup_nil
  | cons hd tl ih =>
    rcases hW with ⟨hAct, hPw⟩
    rcases List.pairwise_cons.mp hPw with ⟨hDisj, hTlPw⟩
    have hTlW : ValidRedexWave N tl :=
      ⟨fun r hr => hAct r (List.mem_cons_of_mem _ hr), hTlPw⟩
    unfold canonWave
    rw [List.map_cons, List.nodup_cons]
    refine ⟨?_, ih hTlW⟩
    intro hMem
    rcases List.mem_map.mp hMem with ⟨r, hr, hEq⟩
    have h1 := (hAct hd List.mem_cons_self).1
    have h2 := (hAct r (List.mem_cons_of_mem _ hr)).1
    have hSame := (canonicalPair_eq_iff_sameRedex h2 h1).mp hEq
    exact hDisj r hr (by
      rcases hSame with ⟨a, b⟩ | ⟨a, b⟩
      · exact Or.inl ⟨a.symm, b.symm⟩
      · exact Or.inr ⟨b.symm, a.symm⟩)

private theorem canonWave_valid {N : Net} (hValid : ValidNet N) {L : List (NodeId × NodeId)}
    (hW : ValidRedexWave N L) : ValidRedexWave N (canonWave L) := by
  induction L with
  | nil => exact ⟨(fun _ h => by cases h), List.Pairwise.nil⟩
  | cons hd tl ih =>
    rcases hW with ⟨hAct, hPw⟩
    rcases List.pairwise_cons.mp hPw with ⟨hDisj, hTlPw⟩
    have hTlW : ValidRedexWave N tl :=
      ⟨fun r hr => hAct r (List.mem_cons_of_mem _ hr), hTlPw⟩
    have hIH := ih hTlW
    unfold canonWave
    rw [List.map_cons]
    refine ⟨?_, List.pairwise_cons.mpr ⟨?_, hIH.2⟩⟩
    · intro r hr
      rcases List.mem_cons.mp hr with rfl | htl
      · exact canonical_isActiveRedex hValid (hAct hd List.mem_cons_self)
      · exact hIH.1 r htl
    · intro r hr
      rcases List.mem_map.mp hr with ⟨q, hq, rfl⟩
      intro hSame
      have h1 := (hAct hd List.mem_cons_self).1
      have h2 := (hAct q (List.mem_cons_of_mem _ hq)).1
      have hEqC := (canonicalPair_eq_iff_sameRedex
        (canonical_isActiveRedex hValid (hAct hd List.mem_cons_self)).1
        (canonical_isActiveRedex hValid (hAct q (List.mem_cons_of_mem _ hq))).1).mpr hSame
      have hEqC' : canonicalPair (canonicalPair hd.1 hd.2).1 (canonicalPair hd.1 hd.2).2 =
          canonicalPair (canonicalPair q.1 q.2).1 (canonicalPair q.1 q.2).2 := hEqC
      rw [canonicalPair_idem h1, canonicalPair_idem h2] at hEqC'
      exact hDisj q hq ((canonicalPair_eq_iff_sameRedex h1 h2).mp hEqC')

private theorem maximal_waves_equal {N : Net} (hValid : ValidNet N)
    {L₁ L₂ : List (NodeId × NodeId)}
    (hM1 : IsMaximalRedexWave N L₁) (hM2 : IsMaximalRedexWave N L₂) :
    waveStep N L₁ = waveStep N L₂ := by
  have hNd1 : (canonWave L₁).Nodup := canonWave_nodup_direct hM1.1
  have hNd2 : (canonWave L₂).Nodup := canonWave_nodup_direct hM2.1
  have hPerm : List.Perm (canonWave L₁) (canonWave L₂) := by
    rw [List.perm_ext_iff_of_nodup hNd1 hNd2]
    intro p
    constructor
    · intro hp
      rcases List.mem_map.mp hp with ⟨r, hr, rfl⟩
      have hAct := hM1.1.1 r hr
      rcases hM2.2 r.1 r.2 hAct with ⟨q, hq, hSame⟩
      have hEq := (canonicalPair_eq_iff_sameRedex hAct.1 (hM2.1.1 q hq).1).mpr hSame
      rw [hEq]
      exact List.mem_map_of_mem hq
    · intro hp
      rcases List.mem_map.mp hp with ⟨q, hq, rfl⟩
      have hAct := hM2.1.1 q hq
      rcases hM1.2 q.1 q.2 hAct with ⟨r, hr, hSame⟩
      have hEq := (canonicalPair_eq_iff_sameRedex hAct.1 (hM1.1.1 r hr).1).mpr hSame
      rw [hEq]
      exact List.mem_map_of_mem hr
  rw [← waveStep_canon_eq L₁ (fun r hr => (hM1.1.1 r hr).1),
      ← waveStep_canon_eq L₂ (fun r hr => (hM2.1.1 r hr).1)]
  exact waveStep_perm_invariant hValid (canonWave_valid hValid hM1.1) hPerm

private theorem lookupWire_outside (L : List (WireEnd × WireEnd)) (e : WireEnd)
    (h : ∀ p ∈ L, e ≠ p.1) : lookupWire L e = church22BgWire e := by
  induction L with
  | nil => rfl
  | cons hd tl ih =>
    have h1 : e ≠ hd.1 := h hd List.mem_cons_self
    unfold lookupWire
    simp only [h1, ↓reduceIte]
    exact ih (fun p hp => h p (List.mem_cons_of_mem _ hp))

private theorem lookupStatus_live_mem (S : List (NodeId × NodeStatus)) (x : NodeId) (k : AgentKind)
    (h : lookupStatus S x = .live k) : x ∈ S.map Prod.fst := by
  induction S with
  | nil => simp [lookupStatus] at h
  | cons hd tl ih =>
    unfold lookupStatus at h
    by_cases hx : x = hd.1
    · subst hx; exact List.mem_cons_self
    · simp only [hx, ↓reduceIte] at h
      exact List.mem_cons_of_mem _ (ih h)

private theorem lookupWire8_put (M : WireMap8) (k v e : WireEnd) :
    lookupWire8 (wire8Put M k v) e = if e = k then v else lookupWire8 M e := by
  cases k with
  | port x s =>
    fin_cases s <;> cases e with
    | port y t => fin_cases t <;> simp [wire8Put, lookupWire8, lookupWire]
    | idle y t => fin_cases t <;> simp [wire8Put, lookupWire8]
    | ext i => simp [wire8Put, lookupWire8]
    | extShadow i => simp [wire8Put, lookupWire8]
  | idle x s =>
    fin_cases s <;> cases e with
    | port y t => fin_cases t <;> simp [wire8Put, lookupWire8]
    | idle y t => fin_cases t <;> simp [wire8Put, lookupWire8, lookupWire]
    | ext i => simp [wire8Put, lookupWire8]
    | extShadow i => simp [wire8Put, lookupWire8]
  | ext j =>
    cases e with
    | port y t => fin_cases t <;> simp [wire8Put, lookupWire8]
    | idle y t => fin_cases t <;> simp [wire8Put, lookupWire8]
    | ext i => simp [wire8Put, lookupWire8, lookupWire]
    | extShadow i => simp [wire8Put, lookupWire8]
  | extShadow j =>
    cases e with
    | port y t => fin_cases t <;> simp [wire8Put, lookupWire8]
    | idle y t => fin_cases t <;> simp [wire8Put, lookupWire8]
    | ext i => simp [wire8Put, lookupWire8]
    | extShadow i => simp [wire8Put, lookupWire8, lookupWire]

private theorem lookupWire8_spliceMap8 (M : WireMap8) (a b : WireEnd) :
    lookupWire8 (spliceMap8 M a b) = splice (lookupWire8 M) a b := by
  funext e
  unfold spliceMap8 splice
  dsimp only
  by_cases hwa : lookupWire8 M a = b
  · simp only [hwa, ↓reduceIte]
  · simp only [hwa, ↓reduceIte, lookupWire8_put]

private theorem lookupWire8_spliceMapList8 (M : WireMap8) (ops : List (WireEnd × WireEnd)) :
    lookupWire8 (spliceMapList8 M ops) = spliceList (lookupWire8 M) ops := by
  induction ops generalizing M with
  | nil => rfl
  | cons p rest ih =>
    rcases p with ⟨a, b⟩
    unfold spliceMapList8 spliceList
    rw [ih (spliceMap8 M a b), lookupWire8_spliceMap8]

private theorem lookupStatus_redexStatusMap (S : List (NodeId × NodeStatus))
    (lo hi : NodeId) (act : RuleAction) :
    lookupStatus (redexStatusMap S lo hi act) = redexStatusUpdate (lookupStatus S) lo hi act := by
  funext x
  unfold redexStatusMap redexStatusUpdate
  dsimp only
  by_cases h1 : x = lo
  · subst h1; simp [lookupStatus]
  · by_cases h2 : x = hi
    · subst h2; simp [lookupStatus, h1]
    · simp only [lookupStatus, h1, h2, or_self, ↓reduceIte]
      cases act with
      | annihilate => rfl
      | eraseVacuum => rfl
      | eraseLeft =>
        change (if x = .spawn lo hi ⟨0, by decide⟩ then .live .era
          else if x = .spawn lo hi ⟨1, by decide⟩ then .live .era else lookupStatus S x) =
          (if x = .spawn lo hi ⟨0, by decide⟩ ∨ x = .spawn lo hi ⟨1, by decide⟩ then .live .era
           else lookupStatus S x)
        split_ifs <;> simp_all
      | eraseRight =>
        change (if x = .spawn lo hi ⟨0, by decide⟩ then .live .era
          else if x = .spawn lo hi ⟨1, by decide⟩ then .live .era else lookupStatus S x) =
          (if x = .spawn lo hi ⟨0, by decide⟩ ∨ x = .spawn lo hi ⟨1, by decide⟩ then .live .era
           else lookupStatus S x)
        split_ifs <;> simp_all
      | commute k0 k1 k2 k3 => rfl

private theorem fireRedex_eq_flat (T : List (NodeId × NodeStatus) × WireMap8)
    (u v : NodeId) :
    fireRedex ⟨lookupStatus T.1, lookupWire8 T.2⟩ u v =
      ⟨lookupStatus (fireRedexFlat T u v).1, lookupWire8 (fireRedexFlat T u v).2⟩ := by
  unfold fireRedex fireRedexFlat
  dsimp only
  rcases canonicalPair u v with ⟨lo, hi⟩
  dsimp only
  cases lookupStatus T.1 lo with
  | fresh => rfl
  | retired => rfl
  | live kLo =>
    cases lookupStatus T.1 hi with
    | fresh => rfl
    | retired => rfl
    | live kHi =>
      dsimp only
      rw [lookupStatus_redexStatusMap, lookupWire8_spliceMapList8]

private theorem waveStep_eq_flat (T : List (NodeId × NodeStatus) × WireMap8)
    (L : List (NodeId × NodeId)) :
    waveStep ⟨lookupStatus T.1, lookupWire8 T.2⟩ L =
      ⟨lookupStatus (waveStepFlat T L).1, lookupWire8 (waveStepFlat T L).2⟩ := by
  induction L generalizing T with
  | nil => rfl
  | cons p rest ih =>
    rcases p with ⟨u, v⟩
    unfold waveStep waveStepFlat
    rw [fireRedex_eq_flat T u v, ih (fireRedexFlat T u v)]

private theorem allStepsActive_eq_flat (T : List (NodeId × NodeStatus) × WireMap8)
    (L : List (NodeId × NodeId)) :
    church22AllStepsActive ⟨lookupStatus T.1, lookupWire8 T.2⟩ L = allStepsActiveFlat T L := by
  induction L generalizing T with
  | nil => rfl
  | cons p rest ih =>
    rcases p with ⟨u, v⟩
    unfold church22AllStepsActive allStepsActiveFlat
    dsimp only
    rw [fireRedex_eq_flat T u v, ih (fireRedexFlat T u v)]

private theorem redStar_of_allStepsActive (N : Net) (L : List (NodeId × NodeId))
    (h : church22AllStepsActive N L = true) :
    RedStar L.length N (waveStep N L) := by
  induction L generalizing N with
  | nil => exact RedStar.refl N
  | cons hd tl ih =>
    rcases hd with ⟨u, v⟩
    unfold church22AllStepsActive at h
    simp only [Bool.and_eq_true, decide_eq_true_eq] at h
    rcases h with ⟨⟨⟨hne, hLive⟩, hWire⟩, hRest⟩
    have hU : ∃ ku, N.status u = .live ku := by
      cases hu : N.status u <;> simp [hu] at hLive
      exact ⟨_, rfl⟩
    have hV : ∃ kv, N.status v = .live kv := by
      cases hu : N.status u <;> cases hv : N.status v <;> simp [hu, hv] at hLive
      exact ⟨_, rfl⟩
    have hStep : RedStep N (fireRedex N u v) := ⟨u, v, ⟨hne, hU, hV, hWire⟩, rfl⟩
    exact RedStar.step hStep (ih (fireRedex N u v) hRest)

private theorem isNormalForm_of_flat (T : List (NodeId × NodeStatus) × WireMap8)
    (hOk : flatIsNormalForm T = true) :
    IsNormalForm ⟨lookupStatus T.1, lookupWire8 T.2⟩ := by
  intro N' ⟨u, v, ⟨_, ⟨ku, hU⟩, ⟨kv, hV⟩, hW⟩, _⟩
  dsimp only at hU hV hW
  have hMem : u ∈ T.1.map Prod.fst := lookupStatus_live_mem T.1 u ku hU
  rcases List.mem_map.mp hMem with ⟨p, hp, rfl⟩
  have hpOk := List.all_eq_true.mp hOk p hp
  rw [hU] at hpOk
  dsimp only at hpOk
  rw [hW] at hpOk
  simp only [↓reduceIte, hV] at hpOk
  cases hpOk

private theorem church22InitNet_valid : ValidNet church22InitNet := by
  have hKeysPort :
      (church22InitWireMap.p0 ++ church22InitWireMap.p1 ++ church22InitWireMap.p2).all
        (fun p => match p.1 with | .port y _ => decide (y ∈ church22InitNodes) | _ => false) = true := by
    decide
  have hKeysIdle :
      (church22InitWireMap.i0 ++ church22InitWireMap.i1 ++ church22InitWireMap.i2).all
        (fun p => match p.1 with | .idle y _ => decide (y ∈ church22InitNodes) | _ => false) = true := by
    decide
  have hKeysExt :
      church22InitWireMap.ext.all (fun p => decide (p.1 = .ext 0)) = true := by
    decide
  have hKeysEs :
      church22InitWireMap.es.all (fun p => decide (p.1 = .extShadow 0)) = true := by
    decide
  have hDomainCert :
      (church22InitNodes.all (fun x =>
        ([0, 1, 2] : List (Fin 3)).all (fun s =>
          decide (church22InitNet.wire (church22InitNet.wire (.port x s)) = .port x s) &&
          decide (church22InitNet.wire (.port x s) ≠ .port x s) &&
          decide (church22InitNet.wire (church22InitNet.wire (.idle x s)) = .idle x s) &&
          decide (church22InitNet.wire (.idle x s) ≠ .idle x s)))) = true ∧
      (church22InitNet.wire (church22InitNet.wire (.ext 0)) = .ext 0 ∧
       church22InitNet.wire (.ext 0) ≠ .ext 0 ∧
       church22InitNet.wire (church22InitNet.wire (.extShadow 0)) = .extShadow 0 ∧
       church22InitNet.wire (.extShadow 0) ≠ .extShadow 0 ∧
       church22InitNet.wire (.ext 0) = .port (.base 0) 2) ∧
      (church22InitNodes.all (fun x =>
        ([0, 1, 2] : List (Fin 3)).all (fun s =>
          match church22InitNet.wire (.port x s) with
          | .port y _ => decide (y ∈ church22InitNodes)
          | .ext _ => true
          | _ => false))) = true ∧
      (church22InitNodes.all (fun x =>
        match church22InitNet.status x with
        | .live .con => true
        | .live (.dup _) => true
        | _ => false)) = true ∧
      (church22InitStatus.map Prod.fst = church22InitNodes) := by
    decide
  have hOutPort : ∀ (x : NodeId), x ∉ church22InitNodes → ∀ s : Fin 3,
      church22InitNet.wire (.port x s) = .idle x s := by
    intro x hx s
    have hAll := List.all_eq_true.mp hKeysPort
    have hNeOf : ∀ p, p ∈ church22InitWireMap.p0 ++ church22InitWireMap.p1 ++ church22InitWireMap.p2 →
        WireEnd.port x s ≠ p.1 := by
      intro p hp hEq
      have hP := hAll p hp
      rw [← hEq] at hP
      exact hx (of_decide_eq_true hP)
    fin_cases s
    · exact lookupWire_outside church22InitWireMap.p0 (.port x 0)
        (fun p hp => hNeOf p (List.mem_append_left _ (List.mem_append_left _ hp)))
    · exact lookupWire_outside church22InitWireMap.p1 (.port x 1)
        (fun p hp => hNeOf p (List.mem_append_left _ (List.mem_append_right _ hp)))
    · exact lookupWire_outside church22InitWireMap.p2 (.port x 2)
        (fun p hp => hNeOf p (List.mem_append_right _ hp))
  have hOutIdle : ∀ (x : NodeId), x ∉ church22InitNodes → ∀ s : Fin 3,
      church22InitNet.wire (.idle x s) = .port x s := by
    intro x hx s
    have hAll := List.all_eq_true.mp hKeysIdle
    have hNeOf : ∀ p, p ∈ church22InitWireMap.i0 ++ church22InitWireMap.i1 ++ church22InitWireMap.i2 →
        WireEnd.idle x s ≠ p.1 := by
      intro p hp hEq
      have hP := hAll p hp
      rw [← hEq] at hP
      exact hx (of_decide_eq_true hP)
    fin_cases s
    · exact lookupWire_outside church22InitWireMap.i0 (.idle x 0)
        (fun p hp => hNeOf p (List.mem_append_left _ (List.mem_append_left _ hp)))
    · exact lookupWire_outside church22InitWireMap.i1 (.idle x 1)
        (fun p hp => hNeOf p (List.mem_append_left _ (List.mem_append_right _ hp)))
    · exact lookupWire_outside church22InitWireMap.i2 (.idle x 2)
        (fun p hp => hNeOf p (List.mem_append_right _ hp))
  have hOutExt : ∀ (n : Nat), 1 ≤ n →
      church22InitNet.wire (.ext n) = .ext (shiftPair n) := by
    intro n hn
    exact lookupWire_outside church22InitWireMap.ext (.ext n) (fun p hp hEq => by
      have hp0 : p.1 = .ext 0 := of_decide_eq_true (List.all_eq_true.mp hKeysExt p hp)
      rw [hp0] at hEq
      have := WireEnd.ext.inj hEq
      omega)
  have hOutEs : ∀ (n : Nat), 1 ≤ n →
      church22InitNet.wire (.extShadow n) = .extShadow (shiftPair n) := by
    intro n hn
    exact lookupWire_outside church22InitWireMap.es (.extShadow n) (fun p hp hEq => by
      have hp0 : p.1 = .extShadow 0 := of_decide_eq_true (List.all_eq_true.mp hKeysEs p hp)
      rw [hp0] at hEq
      have := WireEnd.extShadow.inj hEq
      omega)
  have hSlotMem : ∀ s : Fin 3, s ∈ ([0, 1, 2] : List (Fin 3)) := by
    intro s; fin_cases s <;> simp
  have hLiveOfMem : ∀ x ∈ church22InitNodes, ∃ k, church22InitNet.status x = .live k ∧ k ≠ .era := by
    intro x hx
    have hSt := List.all_eq_true.mp hDomainCert.2.2.2.1 x hx
    cases h : church22InitNet.status x with
    | fresh => simp [h] at hSt
    | retired => simp [h] at hSt
    | live k =>
      cases k with
      | con => exact ⟨.con, rfl, fun hc => by cases hc⟩
      | dup l => exact ⟨.dup l, rfl, fun hc => by cases hc⟩
      | sup l => simp [h] at hSt
      | era => simp [h] at hSt
  refine ⟨⟨?_, ?_⟩, ?_, ?_, ?_, ?_⟩
  · -- Inv 1a: involution
    intro e
    cases e with
    | port x s =>
      by_cases hx : x ∈ church22InitNodes
      · have hP := List.all_eq_true.mp (List.all_eq_true.mp hDomainCert.1 x hx) s (hSlotMem s)
        simp only [Bool.and_eq_true, decide_eq_true_eq] at hP
        exact hP.1.1.1
      · rw [hOutPort x hx s, hOutIdle x hx s]
    | idle x s =>
      by_cases hx : x ∈ church22InitNodes
      · have hP := List.all_eq_true.mp (List.all_eq_true.mp hDomainCert.1 x hx) s (hSlotMem s)
        simp only [Bool.and_eq_true, decide_eq_true_eq] at hP
        exact hP.1.2
      · rw [hOutIdle x hx s, hOutPort x hx s]
    | ext i =>
      cases i with
      | zero => exact hDomainCert.2.1.1
      | succ k =>
        rw [hOutExt (k + 1) (by omega), hOutExt _ (shiftPair_pos (by omega))]
        exact congrArg WireEnd.ext (shiftPair_invol (by omega))
    | extShadow i =>
      cases i with
      | zero => exact hDomainCert.2.1.2.2.1
      | succ k =>
        rw [hOutEs (k + 1) (by omega), hOutEs _ (shiftPair_pos (by omega))]
        exact congrArg WireEnd.extShadow (shiftPair_invol (by omega))
  · -- Inv 1b: irreflexive
    intro e
    cases e with
    | port x s =>
      by_cases hx : x ∈ church22InitNodes
      · have hP := List.all_eq_true.mp (List.all_eq_true.mp hDomainCert.1 x hx) s (hSlotMem s)
        simp only [Bool.and_eq_true, decide_eq_true_eq] at hP
        exact hP.1.1.2
      · rw [hOutPort x hx s]; intro h; cases h
    | idle x s =>
      by_cases hx : x ∈ church22InitNodes
      · have hP := List.all_eq_true.mp (List.all_eq_true.mp hDomainCert.1 x hx) s (hSlotMem s)
        simp only [Bool.and_eq_true, decide_eq_true_eq] at hP
        exact hP.2
      · rw [hOutIdle x hx s]; intro h; cases h
    | ext i =>
      cases i with
      | zero => exact hDomainCert.2.1.2.1
      | succ k =>
        rw [hOutExt (k + 1) (by omega)]
        intro h
        exact shiftPair_ne (by omega) (WireEnd.ext.inj h)
    | extShadow i =>
      cases i with
      | zero => exact hDomainCert.2.1.2.2.2.1
      | succ k =>
        rw [hOutEs (k + 1) (by omega)]
        intro h
        exact shiftPair_ne (by omega) (WireEnd.extShadow.inj h)
  · -- Inv 2: fresh nodes paired to idle shadows
    intro x hxFresh s
    have hxNot : x ∉ church22InitNodes := by
      intro hxMem
      rcases hLiveOfMem x hxMem with ⟨_, hL, _⟩
      rw [hL] at hxFresh; cases hxFresh
    exact hOutPort x hxNot s
  · -- Inv 3: inactive ports of live nodes
    intro x k hxLive s hsInact
    have hxMem : x ∈ church22InitNodes := by
      rw [← hDomainCert.2.2.2.2]
      exact lookupStatus_live_mem church22InitStatus x k hxLive
    rcases hLiveOfMem x hxMem with ⟨k', hL, hkNE⟩
    rw [hL, NodeStatus.live.injEq] at hxLive
    subst hxLive
    rw [portActive_of_ne_era hkNE s] at hsInact
    cases hsInact
  · -- Inv 4: `IsLiveEndpoint` closed under `church22InitNet.wire`
    intro e he
    rcases he with ⟨y, ky, t, rfl, hyLive, _⟩ | ⟨i, rfl⟩
    · have hyMem : y ∈ church22InitNodes := by
        rw [← hDomainCert.2.2.2.2]
        exact lookupStatus_live_mem church22InitStatus y ky hyLive
      have hW := List.all_eq_true.mp (List.all_eq_true.mp hDomainCert.2.2.1 y hyMem) t (hSlotMem t)
      cases hEq : church22InitNet.wire (.port y t) with
      | port z u =>
        rw [hEq] at hW
        have hzMem : z ∈ church22InitNodes := of_decide_eq_true hW
        rcases hLiveOfMem z hzMem with ⟨kz, hzLive, hkzNE⟩
        exact Or.inl ⟨z, kz, u, rfl, hzLive, portActive_of_ne_era hkzNE u⟩
      | ext j => exact Or.inr ⟨j, rfl⟩
      | idle _ _ => rw [hEq] at hW; cases hW
      | extShadow _ => rw [hEq] at hW; cases hW
    · cases i with
      | zero =>
        rw [hDomainCert.2.1.2.2.2.2]
        have h0Mem : NodeId.base 0 ∈ church22InitNodes := by decide
        rcases hLiveOfMem (.base 0) h0Mem with ⟨k0, h0Live, hk0NE⟩
        exact Or.inl ⟨.base 0, k0, 2, rfl, h0Live, portActive_of_ne_era hk0NE 2⟩
      | succ k =>
        rw [hOutExt (k + 1) (by omega)]
        exact Or.inr ⟨shiftPair (k + 1), rfl⟩
  · -- Inv 5: every proper descendant of any live node is `.fresh`
    intro x z _ hCont
    cases z with
    | base _ => cases hCont
    | spawn _ _ _ => simp [church22InitNet, church22InitStatus, lookupStatus]

/-- Single-pass normal-form + 11-wire + 7-node exhaustiveness Boolean checker on any flat table `T`,
    so `waveStepFlat` is evaluated strictly once in kernel `decide`. -/
def church22NfChecks (T : List (NodeId × NodeStatus) × WireMap8) : Bool :=
  let n2 := NodeId.spawn (.base 2) (.base 6) ⟨2, by decide⟩
  let n3 := NodeId.spawn (.base 2) (.base 6) ⟨3, by decide⟩
  let a0 := NodeId.spawn (.base 7) n2 ⟨0, by decide⟩
  let a1 := NodeId.spawn (.base 7) n2 ⟨1, by decide⟩
  let a2 := NodeId.spawn (.base 7) n2 ⟨2, by decide⟩
  let a3 := NodeId.spawn (.base 7) n2 ⟨3, by decide⟩
  let b2 := NodeId.spawn (.base 8) n3 ⟨2, by decide⟩
  let b3 := NodeId.spawn (.base 8) n3 ⟨3, by decide⟩
  let c3 := NodeId.spawn (.base 9) a0 ⟨3, by decide⟩
  let d3 := NodeId.spawn (.base 10) a1 ⟨3, by decide⟩
  let e2 := NodeId.spawn a2 b3 ⟨2, by decide⟩
  let e3 := NodeId.spawn a2 b3 ⟨3, by decide⟩
  flatIsNormalForm T &&
  (T.1.all fun p =>
    match lookupStatus T.1 p.1 with
    | .live _ => decide (p.1 = .base 3 ∨ p.1 = b2 ∨ p.1 = a3 ∨ p.1 = c3 ∨ p.1 = d3 ∨ p.1 = e2 ∨ p.1 = e3)
    | _ => true) &&
  decide (lookupWire8 T.2 (.ext 0) = .port (.base 3) 0) &&
  decide (lookupWire8 T.2 (.port (.base 3) 1) = .port a3 0) &&
  decide (lookupWire8 T.2 (.port (.base 3) 2) = .port b2 0) &&
  decide (lookupWire8 T.2 (.port a3 1) = .port c3 0) &&
  decide (lookupWire8 T.2 (.port a3 2) = .port d3 0) &&
  decide (lookupWire8 T.2 (.port b2 1) = .port e2 2) &&
  decide (lookupWire8 T.2 (.port e2 0) = .port d3 1) &&
  decide (lookupWire8 T.2 (.port d3 2) = .port c3 1) &&
  decide (lookupWire8 T.2 (.port c3 2) = .port e3 0) &&
  decide (lookupWire8 T.2 (.port e3 2) = .port e2 1) &&
  decide (lookupWire8 T.2 (.port e3 1) = .port b2 2) &&
  decide (lookupStatus T.1 (.base 3) = .live .con) &&
  decide (lookupStatus T.1 b2 = .live .con) &&
  decide (lookupStatus T.1 a3 = .live (.dup 1)) &&
  decide (lookupStatus T.1 c3 = .live .con) &&
  decide (lookupStatus T.1 d3 = .live .con) &&
  decide (lookupStatus T.1 e2 = .live (.sup 1)) &&
  decide (lookupStatus T.1 e3 = .live (.dup 1))

private theorem church22NfChecks_sound (T : List (NodeId × NodeStatus) × WireMap8)
    (h : church22NfChecks T = true) :
    IsNormalForm ⟨lookupStatus T.1, lookupWire8 T.2⟩ ∧
    Church22NormalFormReadout ⟨lookupStatus T.1, lookupWire8 T.2⟩ := by
  unfold church22NfChecks at h
  simp only [Bool.and_eq_true, decide_eq_true_eq] at h
  rcases h with ⟨⟨⟨⟨⟨⟨⟨⟨⟨⟨⟨⟨⟨⟨⟨⟨⟨⟨⟨hNF, hOnly7⟩, hW0⟩, hW1⟩, hW2⟩, hW3⟩, hW4⟩, hW5⟩,
    hW6⟩, hW7⟩, hW8⟩, hW9⟩, hW10⟩, hS0⟩, hS1⟩, hS2⟩, hS3⟩, hS4⟩, hS5⟩, hS6⟩
  refine ⟨isNormalForm_of_flat T hNF, ?_⟩
  unfold Church22NormalFormReadout
  refine ⟨hW0, hW1, hW2, hW3, hW4, hW5, hW6, hW7, hW8, hW9, hW10,
    hS0, hS1, hS2, hS3, hS4, hS5, hS6, ?_⟩
  intro x ⟨kx, hxLive⟩
  dsimp only at hxLive
  have hMem : x ∈ T.1.map Prod.fst := lookupStatus_live_mem T.1 x kx hxLive
  rcases List.mem_map.mp hMem with ⟨p, hp, rfl⟩
  have hpOk := List.all_eq_true.mp hOnly7 p hp
  rw [hxLive] at hpOk
  exact of_decide_eq_true hpOk

private theorem church22_witness_cert :
    ValidNet church22InitNet ∧
    church22Schedule14.length = 14 ∧
    RedStar 14 church22InitNet (waveStep church22InitNet church22Schedule14) ∧
    IsNormalForm (waveStep church22InitNet church22Schedule14) ∧
    Church22NormalFormReadout (waveStep church22InitNet church22Schedule14) := by
  have hNf : waveStep church22InitNet church22Schedule14 =
      ⟨lookupStatus (waveStepFlat (church22InitStatus, church22InitWireMap) church22Schedule14).1,
       lookupWire8 (waveStepFlat (church22InitStatus, church22InitWireMap) church22Schedule14).2⟩ :=
    waveStep_eq_flat (church22InitStatus, church22InitWireMap) church22Schedule14
  have hAct : church22AllStepsActive church22InitNet church22Schedule14 =
      allStepsActiveFlat (church22InitStatus, church22InitWireMap) church22Schedule14 :=
    allStepsActive_eq_flat (church22InitStatus, church22InitWireMap) church22Schedule14
  have hActTrue : church22AllStepsActive church22InitNet church22Schedule14 = true := by
    rw [hAct]; decide
  have hLen : church22Schedule14.length = 14 := by decide
  have hRed14 : RedStar 14 church22InitNet (waveStep church22InitNet church22Schedule14) := by
    rw [← hLen]
    exact redStar_of_allStepsActive church22InitNet church22Schedule14 hActTrue
  have hNfCert :
      church22NfChecks (waveStepFlat (church22InitStatus, church22InitWireMap) church22Schedule14) = true := by
    decide
  have hSound := church22NfChecks_sound _ hNfCert
  refine ⟨church22InitNet_valid, hLen, hRed14, ?_, ?_⟩
  · rw [hNf]; exact hSound.1
  · rw [hNf]; exact hSound.2

/-- **Headline Theorem 5 (`thm_rin_optimal_beta_duplication_and_lockfree_wave_equivalence`):**
    1. Exact labeled λ-calculus interaction combinator translation:
       `APP-LAM` (`CON⋈CON`) annihilates, `DUP(L)-SUP(L)` annihilates, `APP-SUP(L)` commutes
       into `(DUP L, SUP L, CON, CON)`, and `DUP(L)-LAM` commutes into `(SUP L, DUP L, CON, CON)`.
    2. Full machine-checked Church `2^2 = 4` optimal β-duplication witness:
       - `ValidNet church22InitNet` (shadow-paired loopless involution & `IsLiveEndpoint` closure),
       - `RedStar 14 church22InitNet (waveStep church22InitNet church22Schedule14)`,
       - `IsNormalForm (waveStep church22InitNet church22Schedule14)` (proved across every live node),
       - `Church22NormalFormReadout` (all 11 half-edge wiring equalities tracing 2 × 2 = 4 shared
         applications plus exact kinds and exhaustiveness of the 7 final normal-form nodes).
    3. Exact lock-free parallel wave equivalence: for EVERY valid net `N` and ANY valid disjoint
       redex wave `L`, `waveStep N L` realizes `RedStar L.length N (waveStep N L)` and is
       **strictly invariant under EVERY permutation `List.Perm L L'`**.
    4. Exact maximal-wave uniqueness: ANY two maximal disjoint redex waves `L₁, L₂` (in any
       execution order and any pair orientation) produce the **bit-for-bit identical net**
       `waveStep N L₁ = waveStep N L₂`, certifying race-free lock-free parallel scheduling. -/
theorem thm_rin_optimal_beta_duplication_and_lockfree_wave_equivalence :
    (lambdaRuleDispatch .appLam = .annihilate ∧
     (∀ l : Nat, lambdaRuleDispatch (.dupSup l) = .annihilate) ∧
     (∀ l : Nat, lambdaRuleDispatch (.appSup l) = .commute (.dup l) (.sup l) .con .con) ∧
     (∀ l : Nat, lambdaRuleDispatch (.dupLam l) = .commute (.sup l) (.dup l) .con .con)) ∧
    (ValidNet church22InitNet ∧
     church22Schedule14.length = 14 ∧
     RedStar 14 church22InitNet (waveStep church22InitNet church22Schedule14) ∧
     IsNormalForm (waveStep church22InitNet church22Schedule14) ∧
     Church22NormalFormReadout (waveStep church22InitNet church22Schedule14)) ∧
    (∀ (N : Net) (L L' : List (NodeId × NodeId)),
      ValidNet N → ValidRedexWave N L → List.Perm L L' →
      RedStar L.length N (waveStep N L) ∧ waveStep N L = waveStep N L') ∧
    (∀ (N : Net) (L₁ L₂ : List (NodeId × NodeId)),
      ValidNet N → IsMaximalRedexWave N L₁ → IsMaximalRedexWave N L₂ →
      waveStep N L₁ = waveStep N L₂) := by
  refine ⟨⟨rfl, fun _ => by simp [lambdaRuleDispatch, classifyInteraction],
           fun _ => rfl, fun _ => rfl⟩,
    church22_witness_cert,
    fun N L L' hV hW hP => ⟨waveStep_redStar hV L hW, waveStep_perm_invariant hV hW hP⟩,
    fun N L₁ L₂ hV hM1 hM2 => maximal_waves_equal hV hM1 hM2⟩

end ReversibleInteractionNets3434
end Vibe

end
