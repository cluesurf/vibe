module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Module.LinearMap.Defs
public import Mathlib.Algebra.Module.Pi
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Fin.Basic
public import Mathlib.Data.Fin.Tuple.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Card
public import Mathlib.Data.Fintype.Pi
public import Mathlib.Data.Rat.Defs
public import Mathlib.Data.ZMod.Basic

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Veil and Tree Dynamics

Scope: Seven finite formal theorems formalizing relational interval synergy, public-record boundary
collapse, affine tide-rule recovery, single-dock 24-port balanced-dipole algebra, counterfactual
world separation, abstract sheet locality obstructions, Pareto/exit/wisdom invariants, and
epistemic subject-independence boundaries:
(1) exact 18-case balanced-dipole interval synergy (`I(X : N) = I(Y : N) = 0`), reversible ternary
    public-record write bijection, standalone rational collapse inequality (`1/3 - 5/4 = -11/12 < 0`),
    pointwise diary-vs-controller orbit equality on `z = y - x` with `z`-invariance vs
    `z`-sensitivity, and a static 2-edge directed fork graph non-nesting witness.
(2) constructive `RM_3(1, 5)` Reed-Muller distance dichotomy (`162` or `243`) for `GF(3)^6` affine
    tide rules via hyperplane bijection, 6-lesson basis recovery, evaluation of the closed-form
    rational sudden-recovery law (`optimalAccuracy` on `r <= 6`, final cliff `4/9 = 2 * 2/9`), and
    command-outcome leak.
(3) abstract `ℚ`-linear map (`LinearMap`) additivity identity (`U (m + s) - U m - U s = 0`, no
    inner-product/unitarity structure) contrasted with an abstract single-dock `Fin 24` 12-dipole
    algebra conserving signed charge `0`, preserving `org_tag`, recovering any `d : Fin 6 -> ZMod 3`
    across six sequential `loadCue` injections, and evaluating `evalTide d x` locally.
(4) five-world counterfactual separation from concrete causal transition mechanisms (`script`,
    `oracle`, `apprenticeship`, `largerWitness`, `captor`) over all three tides `ZMod 3`, agreeing
    identically on baseline, separated on four external probes except `apprenticeship` vs
    `largerWitness`, and fully separated by internal witness inspection.
(5) abstract 2-constructor `SheetConfig` `r = 1` locality obstruction (`<= 1/2` ceiling for any
    local reflex), `Bool`-gated `distPolicy` switching (`2/2` intact vs `<= 1/2` severed), and
    central map controller (`2/2` with strict map-flip sensitivity).
(6) equal-cost 4D 2-profile Pareto incomparability (`¬ paretoLe` in both directions and
    `pareto_no_greatest`), voluntary protective veil 1-step exit across `h : Fin 7` vs captor
    lockout for `h < 6`, and 4-case counterexample-retention specification dominance (`4 > 2`).
(7) two-model `QualiaIndependence` record boundary proving identical `OperationalSignature`
    instances admit opposite `hasContainingSubject : Bool` values (`true` vs `false`).

Does not prove: Unitarity of arbitrary linear maps, 4D `D_4` multi-dock transport or homogeneous
(translation-invariant) QCA compilation, concrete 2D grid BFS reachability, phenomenal subjectivity
from classical transition signatures, empirical claims about remote channels, or thermal stability
of unconstrained open systems.

Seven public headline theorems:
1. `Vibe.VeilAndTreeDynamics.thm_vtd_interval_synergy_record_collapse_and_diary_vs_controller`
2. `Vibe.VeilAndTreeDynamics.thm_vtd_affine_tide_rule_distance_162_and_sudden_recovery`
3. `Vibe.VeilAndTreeDynamics.thm_vtd_local_24port_d4_reader_vs_linear_superposition_wall`
4. `Vibe.VeilAndTreeDynamics.thm_vtd_five_worlds_same_ending_counterfactual_separation`
5. `Vibe.VeilAndTreeDynamics.thm_vtd_sheet_hole_vs_opening_locality_obstruction`
6. `Vibe.VeilAndTreeDynamics.thm_vtd_pareto_non_totality_exit_safety_and_counterexample_wisdom`
7. `Vibe.VeilAndTreeDynamics.thm_vtd_epistemic_scope_and_qualia_independence_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace VeilAndTreeDynamics

/-! ## Section 1: Interval Synergy, Public-Record Collapse, and Diary vs Controller -/

/-- Case weight `w(x, y)` of the 18-case balanced-dipole interval distribution (`4` on diagonal,
    `1` off diagonal). -/
def intervalWeight (x y : Fin 3) : ℕ :=
  if y = x then 4 else 1

/-- Total case weight across all nine `(x, y)` outcomes. -/
def totalWeight18 : ℕ :=
  ∑ x : Fin 3, ∑ y : Fin 3, intervalWeight x y

/-- Row marginal weight for the first note `X = x`. -/
def marginalX (x : Fin 3) : ℕ :=
  ∑ y : Fin 3, intervalWeight x y

/-- Column marginal weight for the second note `Y = y`. -/
def marginalY (y : Fin 3) : ℕ :=
  ∑ x : Fin 3, intervalWeight x y

/-- Interval marginal weight for `N = (Y - X) mod 3`. -/
def marginalN (n : Fin 3) : ℕ :=
  ∑ x : Fin 3, ∑ y : Fin 3, if y - x = n then intervalWeight x y else 0

/-- Joint weight of `(X = x, N = n)`. -/
def jointWeightXN (x n : Fin 3) : ℕ :=
  ∑ y : Fin 3, if y - x = n then intervalWeight x y else 0

/-- Joint weight of `(Y = y, N = n)`. -/
def jointWeightYN (y n : Fin 3) : ℕ :=
  ∑ x : Fin 3, if y - x = n then intervalWeight x y else 0

/-- Balanced-dipole signed pair encoding a ternary label (`0 -> (0,0)`, `1 -> (1,-1)`,
    `2 -> (-1,1)`). -/
def dipole (t : Fin 3) : ℤ × ℤ :=
  match t.val with
  | 0 => (0, 0)
  | 1 => (1, -1)
  | _ => (-1, 1)

/-- Reversible ternary public-record write `(x, y, z) -> (x, y, z + (y - x))` on `Fin 3^3`. -/
def writeRec (s : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 :=
  (s.1, s.2.1, s.2.2 + (s.2.1 - s.1))

/-- Explicit two-sided inverse `(x, y, z) -> (x, y, z + (x - y))` of `writeRec`. -/
def unwriteRec (s : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 :=
  (s.1, s.2.1, s.2.2 + (s.1 - s.2.1))

/-- Passive diary transition matching Rust Audit 1: `(x, y)` shifts uniformly `(x + 1, y + 1)`
    while `z` remains an inert passive record. -/
def stepDiary (s : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 :=
  (s.1 + 1, s.2.1 + 1, s.2.2)

/-- Explicit inverse of `stepDiary`. -/
def stepDiaryInv (s : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 :=
  (s.1 - 1, s.2.1 - 1, s.2.2)

/-- Active controller transition matching Rust Audit 1: external register `z` directly steers the
    next `y'` while updating `z' = y - x`. Coincides pointwise with `stepDiary` on the written
    manifold `z = y - x` across every iteration `k`. -/
def stepController (s : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 :=
  (s.1 + 1, s.1 + 1 + s.2.2, s.2.1 - s.1)

/-- Explicit inverse of `stepController`. -/
def stepControllerInv (s : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 :=
  (s.1 - 1, s.1 - 1 + s.2.2, s.2.1 - s.1)

/-- Directed coupling weight on a 3-node fork `0 <- 1 -> 2`. -/
def forkDirectedEdge (src dst : Fin 3) : ℕ :=
  if src = 1 ∧ (dst = 0 ∨ dst = 2) then 1 else 0

/-- Total directed influence entering subset `S` from its complement. -/
def incomingInfluence (S : Finset (Fin 3)) : ℕ :=
  ∑ src ∈ Finset.univ \ S, ∑ dst ∈ S, forkDirectedEdge src dst

/-- Total directed coupling strictly inside subset `S`. -/
def internalCoupling (S : Finset (Fin 3)) : ℕ :=
  ∑ src ∈ S, ∑ dst ∈ S, forkDirectedEdge src dst

/-- Left overlapping branch `U = {0, 1}` of the 3-node directed fork. -/
def forkSubsetU : Finset (Fin 3) :=
  {0, 1}

/-- Right overlapping branch `V = {1, 2}` of the 3-node directed fork. -/
def forkSubsetV : Finset (Fin 3) :=
  {1, 2}

private theorem dipole_injective : Function.Injective dipole := by
  intro a b h
  fin_cases a <;> fin_cases b <;> first | rfl | (revert h; decide)

private theorem writeRec_left_inv (s : Fin 3 × Fin 3 × Fin 3) :
    unwriteRec (writeRec s) = s := by
  rcases s with ⟨x, y, z⟩
  fin_cases x <;> fin_cases y <;> fin_cases z <;> decide

private theorem writeRec_right_inv (s : Fin 3 × Fin 3 × Fin 3) :
    writeRec (unwriteRec s) = s := by
  rcases s with ⟨x, y, z⟩
  fin_cases x <;> fin_cases y <;> fin_cases z <;> decide

private theorem writeRec_bijective : Function.Bijective writeRec := by
  constructor
  · intro a b h
    rw [← writeRec_left_inv a, ← writeRec_left_inv b, h]
  · intro y
    exact ⟨unwriteRec y, writeRec_right_inv y⟩

private theorem stepDiary_left_inv (s : Fin 3 × Fin 3 × Fin 3) :
    stepDiaryInv (stepDiary s) = s := by
  rcases s with ⟨x, y, z⟩
  fin_cases x <;> fin_cases y <;> fin_cases z <;> decide

private theorem stepDiary_right_inv (s : Fin 3 × Fin 3 × Fin 3) :
    stepDiary (stepDiaryInv s) = s := by
  rcases s with ⟨x, y, z⟩
  fin_cases x <;> fin_cases y <;> fin_cases z <;> decide

private theorem stepDiary_bijective : Function.Bijective stepDiary := by
  constructor
  · intro a b h
    rw [← stepDiary_left_inv a, ← stepDiary_left_inv b, h]
  · intro y
    exact ⟨stepDiaryInv y, stepDiary_right_inv y⟩

private theorem stepController_left_inv (s : Fin 3 × Fin 3 × Fin 3) :
    stepControllerInv (stepController s) = s := by
  rcases s with ⟨x, y, z⟩
  fin_cases x <;> fin_cases y <;> fin_cases z <;> decide

private theorem stepController_right_inv (s : Fin 3 × Fin 3 × Fin 3) :
    stepController (stepControllerInv s) = s := by
  rcases s with ⟨x, y, z⟩
  fin_cases x <;> fin_cases y <;> fin_cases z <;> decide

private theorem stepController_bijective : Function.Bijective stepController := by
  constructor
  · intro a b h
    rw [← stepController_left_inv a, ← stepController_left_inv b, h]
  · intro y
    exact ⟨stepControllerInv y, stepController_right_inv y⟩

private theorem written_manifold_recovery (x y z : Fin 3) (hz : z = y - x) :
    x = y - z ∧ y = x + z := by
  subst hz
  fin_cases x <;> fin_cases y <;> decide

private theorem stepDiary_preserves_manifold (x y : Fin 3) :
    (stepDiary (x, y, y - x)).2.2 = (stepDiary (x, y, y - x)).2.1 - (stepDiary (x, y, y - x)).1 := by
  fin_cases x <;> fin_cases y <;> decide

private theorem stepDiary_eq_stepController_on_manifold (x y : Fin 3) :
    stepDiary (x, y, y - x) = stepController (x, y, y - x) := by
  fin_cases x <;> fin_cases y <;> decide

private theorem stepDiary_iter_eq_stepController_iter_on_manifold (k : ℕ) (x y : Fin 3) :
    stepDiary^[k] (x, y, y - x) = stepController^[k] (x, y, y - x) ∧
      (stepDiary^[k] (x, y, y - x)).2.2 =
        (stepDiary^[k] (x, y, y - x)).2.1 - (stepDiary^[k] (x, y, y - x)).1 := by
  induction k generalizing x y with
  | zero =>
    exact ⟨rfl, rfl⟩
  | succ k ih =>
    simp only [Function.iterate_succ_apply]
    have hEq : stepDiary (x, y, y - x) = stepController (x, y, y - x) :=
      stepDiary_eq_stepController_on_manifold x y
    have hMan : (x + 1, y + 1, y - x) = (x + 1, y + 1, (y + 1) - (x + 1)) := by
      fin_cases x <;> fin_cases y <;> decide
    rw [← hEq]
    change stepDiary^[k] (x + 1, y + 1, y - x) = stepController^[k] (x + 1, y + 1, y - x) ∧
      (stepDiary^[k] (x + 1, y + 1, y - x)).2.2 =
        (stepDiary^[k] (x + 1, y + 1, y - x)).2.1 - (stepDiary^[k] (x + 1, y + 1, y - x)).1
    rw [hMan]
    exact ih (x + 1) (y + 1)

private theorem stepController_sensitive (x y z z' : Fin 3) (hne : z ≠ z') :
    ((stepController (x, y, z)).1, (stepController (x, y, z)).2.1) ≠
      ((stepController (x, y, z')).1, (stepController (x, y, z')).2.1) := by
  fin_cases x <;> fin_cases y <;> fin_cases z <;> fin_cases z' <;>
    first | (exfalso; exact hne rfl) | decide

/-- Theorem 1 (Interval Synergy, Public-Record Boundary Collapse, and Diary vs Controller):
    1. On the 18-case balanced-dipole distribution (`w(x,y) = 4` if `y = x` else `1`), row and
       column marginals are identically `6`, interval totals are `(12, 3, 3)` summing to `18`, and
       exact product-of-marginals identities prove `I(X : N) = 0` and `I(Y : N) = 0`.
    2. Each ternary dipole has zero signed charge and encodes its label injectively.
    3. The reversible ternary record write `writeRec` is bijective with explicit inverse
       `unwriteRec`, preserves `(x, y)` identically, and makes any two labels on the written
       manifold `z = y - x` uniquely determine the third.
    4. Any public record leaking `r > B` bits forces `B - r < 0` (instantiated to
       `1/3 - 5/4 = -11/12 < 0`).
    5. Reversible `stepDiary` and `stepController` are exact 27-state bijections that agree
       pointwise across every iteration `k` on the invariant written manifold `z = y - x`, while
       intervening `z -> z'` leaves next `(x', y')` invariant under `stepDiary` and strictly alters
       `(x', y')` for every `z ≠ z'` under `stepController`.
    6. On the 3-node directed fork `0 <- 1 -> 2`, `U = {0, 1}` and `V = {1, 2}` overlap without
       nesting yet both satisfy directional causal autonomy (`incomingInfluence = 0`,
       `internalCoupling > 0`). -/
theorem thm_vtd_interval_synergy_record_collapse_and_diary_vs_controller :
    (totalWeight18 = 18 ∧
      (∀ x : Fin 3, marginalX x = 6) ∧
      (∀ y : Fin 3, marginalY y = 6) ∧
      marginalN 0 = 12 ∧ marginalN 1 = 3 ∧ marginalN 2 = 3 ∧
      (∑ n : Fin 3, marginalN n) = 18 ∧
      (∀ x n : Fin 3, jointWeightXN x n * 18 = marginalX x * marginalN n) ∧
      (∀ y n : Fin 3, jointWeightYN y n * 18 = marginalY y * marginalN n)) ∧
    (dipole 0 = (0, 0) ∧ dipole 1 = (1, -1) ∧ dipole 2 = (-1, 1) ∧
      (∀ t : Fin 3, (dipole t).1 + (dipole t).2 = 0) ∧
      Function.Injective dipole) ∧
    (Function.Bijective writeRec ∧
      (∀ s, unwriteRec (writeRec s) = s ∧ writeRec (unwriteRec s) = s) ∧
      (∀ x y z, (writeRec (x, y, z)).1 = x ∧ (writeRec (x, y, z)).2.1 = y) ∧
      (∀ x y z : Fin 3, z = y - x → x = y - z ∧ y = x + z)) ∧
    ((∀ B r : ℚ, r > B → B - r < 0) ∧
      (1 / 3 : ℚ) - (5 / 4 : ℚ) = -(11 / 12 : ℚ) ∧
      (1 / 3 : ℚ) - (5 / 4 : ℚ) < 0) ∧
    (Function.Bijective stepDiary ∧
      Function.Bijective stepController ∧
      (∀ k : ℕ, ∀ x y : Fin 3,
        stepDiary^[k] (x, y, y - x) = stepController^[k] (x, y, y - x)) ∧
      (∀ x y z z' : Fin 3,
        ((stepDiary (x, y, z)).1, (stepDiary (x, y, z)).2.1) =
          ((stepDiary (x, y, z')).1, (stepDiary (x, y, z')).2.1)) ∧
      (∀ x y z z' : Fin 3, z ≠ z' →
        ((stepController (x, y, z)).1, (stepController (x, y, z)).2.1) ≠
          ((stepController (x, y, z')).1, (stepController (x, y, z')).2.1))) ∧
    (¬ Disjoint forkSubsetU forkSubsetV ∧
      ¬ (forkSubsetU ⊆ forkSubsetV) ∧
      ¬ (forkSubsetV ⊆ forkSubsetU) ∧
      incomingInfluence forkSubsetU = 0 ∧ 0 < internalCoupling forkSubsetU ∧
      incomingInfluence forkSubsetV = 0 ∧ 0 < internalCoupling forkSubsetV) := by
  refine ⟨⟨by decide, ?_, ?_, by decide, by decide, by decide, by decide, ?_, ?_⟩,
    ⟨by decide, by decide, by decide, ?_, dipole_injective⟩,
    ⟨writeRec_bijective, fun s => ⟨writeRec_left_inv s, writeRec_right_inv s⟩,
      fun _ _ _ => ⟨rfl, rfl⟩, written_manifold_recovery⟩,
    ⟨fun B r hr => by linarith, by norm_num, by norm_num⟩,
    ⟨stepDiary_bijective, stepController_bijective,
      fun k x y => (stepDiary_iter_eq_stepController_iter_on_manifold k x y).1,
      fun _ _ _ _ => rfl, stepController_sensitive⟩,
    ⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide⟩⟩
  · intro x; fin_cases x <;> decide
  · intro y; fin_cases y <;> decide
  · intro x n; fin_cases x <;> fin_cases n <;> decide
  · intro y n; fin_cases y <;> fin_cases n <;> decide
  · intro t; fin_cases t <;> decide

/-! ## Section 2: Affine Tide-Rule Distance 162 and Sudden Recovery -/

/-- Six-trit affine tide rule over `GF(3)^6` (`729` rules). -/
abbrev TideRule := Fin 6 → ZMod 3

/-- Five-trit visible context over `GF(3)^5` (`243` contexts). -/
abbrev TideContext := Fin 5 → ZMod 3

/-- Evaluation `f_d(x) = d_0 + sum_{i=1}^5 d_i x_i` in `ZMod 3`. -/
def evalTide (d : TideRule) (x : TideContext) : ZMod 3 :=
  d 0 + ∑ i : Fin 5, d i.succ * x i

/-- Number of contexts among `243` where two tide functions agree. -/
def agreementCount243 (f g : TideContext → ZMod 3) : ℕ :=
  (Finset.univ.filter (fun x : TideContext => f x = g x)).card

/-- Hamming distance across all `243` contexts between two tide functions. -/
def hammingDist243 (f g : TideContext → ZMod 3) : ℕ :=
  (Finset.univ.filter (fun x : TideContext => f x ≠ g x)).card

/-- Zero baseline context `(0, 0, 0, 0, 0)`. -/
def ctxZero : TideContext :=
  fun _ => 0

/-- Unit context `e_i` with `1` in coordinate `i` and `0` elsewhere. -/
def ctxUnit (i : Fin 5) : TideContext :=
  fun j => if j = i then 1 else 0

/-- Exact 6-lesson basis recovery map reading `f(0)` and `f(e_i) - f(0)`. -/
def recoverTide (f : TideContext → ZMod 3) : TideRule :=
  Fin.cases (f ctxZero) (fun i => f (ctxUnit i) - f ctxZero)

/-- Zero affine tide rule. -/
def ruleZero : TideRule :=
  fun _ => 0

/-- Constant-shift affine tide rule `(1, 0, 0, 0, 0, 0)` at Hamming distance `243` from `ruleZero`. -/
def ruleConst1 : TideRule :=
  fun k => if k = 0 then 1 else 0

/-- Single-slope affine tide rule `(0, 1, 0, 0, 0, 0)` at Hamming distance `162` from `ruleZero`. -/
def ruleSlope1 : TideRule :=
  fun k => if k = 1 then 1 else 0

/-- Number of contexts fixed by `r` affinely independent lessons (`0` for `r = 0`, `3^(r-1)` for
    `r >= 1`). -/
def affineKnownCount (r : ℕ) : ℕ :=
  if r = 0 then 0 else 3 ^ (r - 1)

/-- Optimal expected prediction accuracy over `243` uniform contexts after `r` independent lessons. -/
def optimalAccuracy (r : ℕ) : ℚ :=
  ((affineKnownCount r : ℚ) + (243 - (affineKnownCount r : ℚ)) / 3) / 243

/-- Observed crossing outcome `f_d(x) + u` when applying command `u` in context `x`. -/
def tideOutcome (d : TideRule) (x : TideContext) (u : ZMod 3) : ZMod 3 :=
  evalTide d x + u

private theorem zmod3_mul_self_of_ne_zero (a : ZMod 3) (ha : a ≠ 0) : a * a = 1 := by
  fin_cases a
  · exact absurd rfl ha
  · decide
  · decide

private theorem card_tideContext : Fintype.card TideContext = 243 := by
  rw [Fintype.card_fun, ZMod.card, Fintype.card_fin]
  decide

private theorem agreement_add_hamming (f g : TideContext → ZMod 3) :
    agreementCount243 f g + hammingDist243 f g = 243 := by
  unfold agreementCount243 hammingDist243
  rw [Finset.card_filter, Finset.card_filter, ← Finset.sum_add_distrib]
  have hOne :
      (∑ x : TideContext, ((if f x = g x then 1 else 0) + (if f x ≠ g x then 1 else 0))) =
        ∑ _x : TideContext, (1 : ℕ) := by
    refine Finset.sum_congr rfl fun x _ => ?_
    by_cases h : f x = g x <;> simp [h]
  rw [hOne, Finset.sum_const, Finset.card_univ, smul_eq_mul, mul_one, card_tideContext]

private theorem evalTide_eq_iff_diff_zero (d d' : TideRule) (x : TideContext) :
    evalTide d x = evalTide d' x ↔
      (d 0 - d' 0) + ∑ i : Fin 5, (d i.succ - d' i.succ) * x i = 0 := by
  unfold evalTide
  have hSum :
      (∑ i : Fin 5, (d i.succ - d' i.succ) * x i) =
        (∑ i : Fin 5, d i.succ * x i) - ∑ i : Fin 5, d' i.succ * x i := by
    rw [← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    ring
  rw [hSum]
  constructor
  · intro h
    have hSub :
        (d 0 + ∑ i : Fin 5, d i.succ * x i) - (d' 0 + ∑ i : Fin 5, d' i.succ * x i) = 0 :=
      sub_eq_zero.mpr h
    rw [← hSub]
    ring
  · intro h
    apply sub_eq_zero.mp
    rw [← h]
    ring

private theorem hyperplane_agreement_card (d d' : TideRule) (j : Fin 5)
    (hj : d j.succ - d' j.succ ≠ 0) :
    agreementCount243 (evalTide d) (evalTide d') = 81 := by
  let a : ZMod 3 := d j.succ - d' j.succ
  have haSq : a * a = 1 := zmod3_mul_self_of_ne_zero a hj
  let restSum : (Fin 4 → ZMod 3) → ZMod 3 :=
    fun y => (d 0 - d' 0) + ∑ k : Fin 4, (d (j.succAbove k).succ - d' (j.succAbove k).succ) * y k
  let toSub : (Fin 4 → ZMod 3) → {x : TideContext // evalTide d x = evalTide d' x} :=
    fun y =>
      ⟨j.insertNth (-(a * restSum y)) y, by
        rw [evalTide_eq_iff_diff_zero, Fin.sum_univ_succAbove _ j]
        simp only [Fin.insertNth_apply_same, Fin.insertNth_apply_succAbove]
        change (d 0 - d' 0) + (a * (-(a * restSum y)) +
            ∑ k : Fin 4, (d (j.succAbove k).succ - d' (j.succAbove k).succ) * y k) = 0
        have hCalc :
            (d 0 - d' 0) + (a * (-(a * restSum y)) +
              ∑ k : Fin 4, (d (j.succAbove k).succ - d' (j.succAbove k).succ) * y k) =
            (1 - a * a) * restSum y := by
          dsimp only [restSum]
          ring
        rw [hCalc, haSq]
        ring⟩
  let fromSub : {x : TideContext // evalTide d x = evalTide d' x} → (Fin 4 → ZMod 3) :=
    fun p k => p.1 (j.succAbove k)
  let e : (Fin 4 → ZMod 3) ≃ {x : TideContext // evalTide d x = evalTide d' x} :=
    { toFun := toSub
      invFun := fromSub
      left_inv := fun y => by
        funext k
        dsimp only [toSub, fromSub]
        exact Fin.insertNth_apply_succAbove (α := fun _ => ZMod 3) j (-(a * restSum y)) y k
      right_inv := fun ⟨x, hx⟩ => by
        apply Subtype.ext
        funext i
        dsimp only [toSub, fromSub]
        refine Fin.succAboveCases j ?_ ?_ i
        · rw [Fin.insertNth_apply_same]
          have hEq := (evalTide_eq_iff_diff_zero d d' x).mp hx
          rw [Fin.sum_univ_succAbove _ j] at hEq
          have hLinear : a * x j + restSum (fun k => x (j.succAbove k)) = 0 := by
            dsimp only [a, restSum]
            rw [← hEq]
            ring
          have hSolve :
              x j = a * (a * x j + restSum (fun k => x (j.succAbove k))) -
                a * restSum (fun k => x (j.succAbove k)) := by
            have h1 : a * (a * x j + restSum (fun k => x (j.succAbove k))) -
                a * restSum (fun k => x (j.succAbove k)) = (a * a) * x j := by ring
            rw [h1, haSq, one_mul]
          rw [hSolve, hLinear]
          ring
        · intro k
          exact Fin.insertNth_apply_succAbove (α := fun _ => ZMod 3) j _ _ k }
  have hCardSub : Fintype.card {x : TideContext // evalTide d x = evalTide d' x} = 81 := by
    rw [← Fintype.card_congr e, Fintype.card_fun, ZMod.card, Fintype.card_fin]
    decide
  have hFilter : agreementCount243 (evalTide d) (evalTide d') =
      Fintype.card {x : TideContext // evalTide d x = evalTide d' x} := by
    unfold agreementCount243
    exact (Fintype.card_subtype (fun x : TideContext => evalTide d x = evalTide d' x)).symm
  rw [hFilter, hCardSub]

private theorem tide_distance_dichotomy (d d' : TideRule) (hne : d ≠ d') :
    (agreementCount243 (evalTide d) (evalTide d') = 0 ∧
      hammingDist243 (evalTide d) (evalTide d') = 243) ∨
    (agreementCount243 (evalTide d) (evalTide d') = 81 ∧
      hammingDist243 (evalTide d) (evalTide d') = 162) := by
  by_cases hSlope : ∃ j : Fin 5, d j.succ - d' j.succ ≠ 0
  · rcases hSlope with ⟨j, hj⟩
    right
    have hAgr := hyperplane_agreement_card d d' j hj
    have hTot := agreement_add_hamming (evalTide d) (evalTide d')
    exact ⟨hAgr, by omega⟩
  · left
    have hSlopeZero : ∀ j : Fin 5, d j.succ - d' j.succ = 0 :=
      fun j => Classical.byContradiction fun hj => hSlope ⟨j, hj⟩
    have h0 : d 0 - d' 0 ≠ 0 := by
      intro h0z
      apply hne
      funext k
      refine Fin.cases ?_ ?_ k
      · exact sub_eq_zero.mp h0z
      · intro i
        exact sub_eq_zero.mp (hSlopeZero i)
    have hAgr : agreementCount243 (evalTide d) (evalTide d') = 0 := by
      unfold agreementCount243
      rw [Finset.card_eq_zero, Finset.filter_eq_empty_iff]
      intro x _ hx
      have hZero := (evalTide_eq_iff_diff_zero d d' x).mp hx
      have hSumZero : (∑ i : Fin 5, (d i.succ - d' i.succ) * x i) = 0 :=
        Finset.sum_eq_zero fun i _ => by rw [hSlopeZero i, zero_mul]
      rw [hSumZero, add_zero] at hZero
      exact h0 hZero
    have hTot := agreement_add_hamming (evalTide d) (evalTide d')
    exact ⟨hAgr, by omega⟩

private theorem evalTide_ctxZero (d : TideRule) : evalTide d ctxZero = d 0 := by
  unfold evalTide ctxZero
  simp

private theorem evalTide_ctxUnit (d : TideRule) (i : Fin 5) :
    evalTide d (ctxUnit i) = d 0 + d i.succ := by
  unfold evalTide ctxUnit
  have hSum : (∑ j : Fin 5, d j.succ * (if j = i then (1 : ZMod 3) else 0)) = d i.succ := by
    rw [Finset.sum_eq_single i]
    · simp
    · intro j _ hji
      simp [hji]
    · intro hi
      exact absurd (Finset.mem_univ i) hi
  rw [hSum]

private theorem recoverTide_evalTide (d : TideRule) : recoverTide (evalTide d) = d := by
  funext k
  unfold recoverTide
  refine Fin.cases ?_ ?_ k
  · simp [evalTide_ctxZero]
  · intro i
    simp [evalTide_ctxUnit, evalTide_ctxZero]

private theorem ruleSlope1_dist :
    ruleZero ≠ ruleSlope1 ∧ hammingDist243 (evalTide ruleZero) (evalTide ruleSlope1) = 162 := by
  have hne : ruleZero ≠ ruleSlope1 := by
    intro h
    have h1 : ruleZero 1 = ruleSlope1 1 := congrFun h 1
    revert h1
    decide
  have hAgr := hyperplane_agreement_card ruleZero ruleSlope1 0 (by decide)
  have hTot := agreement_add_hamming (evalTide ruleZero) (evalTide ruleSlope1)
  exact ⟨hne, by omega⟩

private theorem ruleConst1_dist :
    ruleZero ≠ ruleConst1 ∧ hammingDist243 (evalTide ruleZero) (evalTide ruleConst1) = 243 := by
  have hne : ruleZero ≠ ruleConst1 := by
    intro h
    have h0 : ruleZero 0 = ruleConst1 0 := congrFun h 0
    revert h0
    decide
  rcases tide_distance_dichotomy ruleZero ruleConst1 hne with ⟨_, h243⟩ | ⟨h81, _⟩
  · exact ⟨hne, h243⟩
  · exfalso
    have hZero : agreementCount243 (evalTide ruleZero) (evalTide ruleConst1) = 0 := by
      unfold agreementCount243
      rw [Finset.card_eq_zero, Finset.filter_eq_empty_iff]
      intro x _ hx
      have hEq := (evalTide_eq_iff_diff_zero ruleZero ruleConst1 x).mp hx
      have hS : (∑ i : Fin 5, (ruleZero i.succ - ruleConst1 i.succ) * x i) = 0 :=
        Finset.sum_eq_zero fun i _ => by
          have hi : i.succ ≠ 0 := Fin.succ_ne_zero i
          simp [ruleZero, ruleConst1, hi]
      rw [hS, add_zero] at hEq
      revert hEq
      decide
    omega

/-- Theorem 2 (Affine Tide-Rule `RM_3(1, 5)` Distance Dichotomy and Sudden Recovery):
    1. Any two distinct affine tide rules `d ≠ d' : Fin 6 -> ZMod 3` either disagree everywhere
       (agreement `0`, Hamming distance `243`) or agree on an exact `GF(3)^4` hyperplane (agreement
       `81`, Hamming distance `162`). Hence minimum distance is `>= 162`, with explicit witnesses
       attaining both `162` and `243`.
    2. Reading `f_d(0)` and `f_d(e_1)..f_d(e_5)` recovers `d` identically for all `729` rules.
    3. Optimal accuracy across `r = 0..6` independent lessons equals
       `1/3, 245/729, 249/729, 261/729, 297/729, 405/729, 1`, with the final single-lesson cliff
       `4/9` equal to twice the entire cumulative gain `2/9` of the first five lessons.
    4. Any visible command-outcome pair `outcome = f_d(x) + u` leaks `f_d(x) = outcome - u`
       algebraically, so six basis commands with visible outcomes recover `d` identically. -/
theorem thm_vtd_affine_tide_rule_distance_162_and_sudden_recovery :
    ((∀ d d' : TideRule, d ≠ d' →
        (agreementCount243 (evalTide d) (evalTide d') = 0 ∧
          hammingDist243 (evalTide d) (evalTide d') = 243) ∨
        (agreementCount243 (evalTide d) (evalTide d') = 81 ∧
          hammingDist243 (evalTide d) (evalTide d') = 162)) ∧
      (∀ d d' : TideRule, d ≠ d' → 162 ≤ hammingDist243 (evalTide d) (evalTide d')) ∧
      (ruleZero ≠ ruleSlope1 ∧ hammingDist243 (evalTide ruleZero) (evalTide ruleSlope1) = 162) ∧
      (ruleZero ≠ ruleConst1 ∧ hammingDist243 (evalTide ruleZero) (evalTide ruleConst1) = 243)) ∧
    (∀ d : TideRule, recoverTide (evalTide d) = d) ∧
    (optimalAccuracy 0 = 1 / 3 ∧
      optimalAccuracy 1 = 245 / 729 ∧
      optimalAccuracy 2 = 249 / 729 ∧
      optimalAccuracy 3 = 261 / 729 ∧
      optimalAccuracy 4 = 297 / 729 ∧
      optimalAccuracy 5 = 405 / 729 ∧
      optimalAccuracy 6 = 1 ∧
      optimalAccuracy 6 - optimalAccuracy 5 = 4 / 9 ∧
      optimalAccuracy 5 - optimalAccuracy 0 = 2 / 9 ∧
      optimalAccuracy 6 - optimalAccuracy 5 = 2 * (optimalAccuracy 5 - optimalAccuracy 0) ∧
      optimalAccuracy 5 - optimalAccuracy 0 < optimalAccuracy 6 - optimalAccuracy 5) ∧
    ((∀ (d : TideRule) (x : TideContext) (u : ZMod 3), tideOutcome d x u - u = evalTide d x) ∧
      (∀ (d : TideRule) (cmd : TideContext → ZMod 3),
        recoverTide (fun x => tideOutcome d x (cmd x) - cmd x) = d)) := by
  refine ⟨⟨tide_distance_dichotomy, ?_, ruleSlope1_dist, ruleConst1_dist⟩,
    recoverTide_evalTide,
    ⟨by unfold optimalAccuracy affineKnownCount; norm_num,
      by unfold optimalAccuracy affineKnownCount; norm_num,
      by unfold optimalAccuracy affineKnownCount; norm_num,
      by unfold optimalAccuracy affineKnownCount; norm_num,
      by unfold optimalAccuracy affineKnownCount; norm_num,
      by unfold optimalAccuracy affineKnownCount; norm_num,
      by unfold optimalAccuracy affineKnownCount; norm_num,
      by unfold optimalAccuracy affineKnownCount; norm_num,
      by unfold optimalAccuracy affineKnownCount; norm_num,
      by unfold optimalAccuracy affineKnownCount; norm_num,
      by unfold optimalAccuracy affineKnownCount; norm_num⟩,
    ⟨fun d x u => by unfold tideOutcome; ring, fun d cmd => ?_⟩⟩
  · intro d d' hne
    rcases tide_distance_dichotomy d d' hne with ⟨_, h243⟩ | ⟨_, h162⟩ <;> omega
  · have hFun : (fun x => tideOutcome d x (cmd x) - cmd x) = evalTide d := by
      funext x
      unfold tideOutcome
      ring
    rw [hFun]
    exact recoverTide_evalTide d

/-! ## Section 3: Local 24-Port `D_4` Reader vs Linear Superposition Wall -/

/-- Balanced-dipole encoding of a `ZMod 3` trit into a zero-sum signed pair. -/
def dipoleZ3 (t : ZMod 3) : ℤ × ℤ :=
  match t.val with
  | 0 => (0, 0)
  | 1 => (1, -1)
  | _ => (-1, 1)

/-- Single 24-port `D_4` dock state organized as 12 balanced dipoles (3 inscribed 16-cell banks of
    4 dipoles each): 6 affine rule registers, 1 persistent organization invariant tag, 1 incoming
    compact cue dipole, 1 local output dipole, and 3 reversible wake/scratch dipoles. -/
structure Dock24State where
  reg : Fin 6 → ZMod 3
  orgTag : ZMod 3
  cue : ZMod 3
  out : ZMod 3
  wake : Fin 3 → ZMod 3
  deriving DecidableEq

/-- Read one of the 12 logical dipoles (`Fin 12`) of a `Dock24State`. -/
def dockDipole (st : Dock24State) (idx : Fin 12) : ZMod 3 :=
  match idx.val with
  | 0 => st.reg 0
  | 1 => st.reg 1
  | 2 => st.reg 2
  | 3 => st.reg 3
  | 4 => st.reg 4
  | 5 => st.reg 5
  | 6 => st.orgTag
  | 7 => st.cue
  | 8 => st.out
  | 9 => st.wake 0
  | 10 => st.wake 1
  | _ => st.wake 2

/-- Three inscribed 16-cell banks (`Fin 3`) of four dipoles (`Fin 4`) covering all 12 dipoles. -/
def dockBankDipole (st : Dock24State) (bank : Fin 3) (slot : Fin 4) : ZMod 3 :=
  dockDipole st ⟨4 * bank.val + slot.val, by omega⟩

/-- Encode a 12-dipole dock state into all `24` signed ports (`Fin 24 -> ℤ`). -/
def encodeDock24 (st : Dock24State) (port : Fin 24) : ℤ :=
  let pair := dipoleZ3 (dockDipole st ⟨port.val / 2, by omega⟩)
  if port.val % 2 = 0 then pair.1 else pair.2

/-- Total signed charge across all 24 ports of a dock. -/
def totalSignedCharge24 (w : Fin 24 → ℤ) : ℤ :=
  ∑ i : Fin 24, w i

/-- Local reversible ternary lesson-update gate: for `lessonIdx = 0`, adds `cue` into `reg 0`.
    For `lessonIdx > 0`, adds `cue - reg 0` into `reg lessonIdx` while preserving `reg 0`,
    `orgTag`, `cue`, `out`, and `wake`. -/
def localReadStep (lessonIdx : Fin 6) (st : Dock24State) : Dock24State :=
  let delta : ZMod 3 := if lessonIdx = 0 then st.cue else st.cue - st.reg 0
  { st with reg := fun k => if k = lessonIdx then st.reg k + delta else st.reg k }

/-- Explicit two-sided inverse of `localReadStep`. -/
def localReadStepInv (lessonIdx : Fin 6) (st : Dock24State) : Dock24State :=
  let delta : ZMod 3 := if lessonIdx = 0 then st.cue else st.cue - st.reg 0
  { st with reg := fun k => if k = lessonIdx then st.reg k - delta else st.reg k }

/-- Place a compact 1-trit incoming cue onto the dock's cue dipole (`idx = 7`). -/
def loadCue (c : ZMod 3) (st : Dock24State) : Dock24State :=
  { st with cue := c }

/-- Six basis teaching contexts `(0, e_1, e_2, e_3, e_4, e_5)`. -/
def lessonContext (idx : Fin 6) : TideContext :=
  match idx.val with
  | 0 => ctxZero
  | 1 => ctxUnit 0
  | 2 => ctxUnit 1
  | 3 => ctxUnit 2
  | 4 => ctxUnit 3
  | _ => ctxUnit 4

/-- Sequential 6-lesson local dock training from a zeroed register with arbitrary `orgTag`, `out0`,
    and `wake0`. -/
def trainDock6 (d : TideRule) (orgTag out0 : ZMod 3) (wake0 : Fin 3 → ZMod 3) : Dock24State :=
  let s0 : Dock24State := { reg := fun _ => 0, orgTag := orgTag, cue := 0, out := out0, wake := wake0 }
  let s1 := localReadStep 0 (loadCue (evalTide d (lessonContext 0)) s0)
  let s2 := localReadStep 1 (loadCue (evalTide d (lessonContext 1)) s1)
  let s3 := localReadStep 2 (loadCue (evalTide d (lessonContext 2)) s2)
  let s4 := localReadStep 3 (loadCue (evalTide d (lessonContext 3)) s3)
  let s5 := localReadStep 4 (loadCue (evalTide d (lessonContext 4)) s4)
  localReadStep 5 (loadCue (evalTide d (lessonContext 5)) s5)

/-- Local reversible affine-evaluation gate writing `out <- out + evalTide reg x`. -/
def localEvalStep (x : TideContext) (st : Dock24State) : Dock24State :=
  { st with out := st.out + evalTide st.reg x }

/-- Explicit two-sided inverse of `localEvalStep`. -/
def localEvalStepInv (x : TideContext) (st : Dock24State) : Dock24State :=
  { st with out := st.out - evalTide st.reg x }

private theorem dipoleZ3_sum_zero (t : ZMod 3) : (dipoleZ3 t).1 + (dipoleZ3 t).2 = 0 := by
  fin_cases t <;> decide

private theorem encodeDock24_charge_zero (st : Dock24State) :
    totalSignedCharge24 (encodeDock24 st) = 0 := by
  unfold totalSignedCharge24
  have hPair :
      (∑ i : Fin 24, encodeDock24 st i) =
        ∑ k : Fin 12, ((dipoleZ3 (dockDipole st k)).1 + (dipoleZ3 (dockDipole st k)).2) := by
    simp [Fin.sum_univ_succ, encodeDock24]
    ring
  rw [hPair]
  refine Finset.sum_eq_zero fun k _ => dipoleZ3_sum_zero (dockDipole st k)

private theorem localReadStep_left_inv (lessonIdx : Fin 6) (st : Dock24State) :
    localReadStepInv lessonIdx (localReadStep lessonIdx st) = st := by
  cases st with
  | mk reg orgTag cue out wake =>
    unfold localReadStepInv localReadStep
    dsimp only
    congr 1
    funext k
    by_cases h0 : lessonIdx = 0
    · subst h0
      by_cases hk : k = 0 <;> simp [hk]
    · have h0' : (0 : Fin 6) ≠ lessonIdx := Ne.symm h0
      by_cases hk : k = lessonIdx
      · subst hk
        simp [h0, h0']
      · simp [hk]

private theorem localReadStep_right_inv (lessonIdx : Fin 6) (st : Dock24State) :
    localReadStep lessonIdx (localReadStepInv lessonIdx st) = st := by
  cases st with
  | mk reg orgTag cue out wake =>
    unfold localReadStep localReadStepInv
    dsimp only
    congr 1
    funext k
    by_cases h0 : lessonIdx = 0
    · subst h0
      by_cases hk : k = 0 <;> simp [hk]
    · have h0' : (0 : Fin 6) ≠ lessonIdx := Ne.symm h0
      by_cases hk : k = lessonIdx
      · subst hk
        simp [h0, h0']
      · simp [hk]

private theorem localReadStep_bijective (lessonIdx : Fin 6) :
    Function.Bijective (localReadStep lessonIdx) := by
  constructor
  · intro a b h
    rw [← localReadStep_left_inv lessonIdx a, ← localReadStep_left_inv lessonIdx b, h]
  · intro y
    exact ⟨localReadStepInv lessonIdx y, localReadStep_right_inv lessonIdx y⟩

private theorem localEvalStep_left_inv (x : TideContext) (st : Dock24State) :
    localEvalStepInv x (localEvalStep x st) = st := by
  cases st
  unfold localEvalStepInv localEvalStep
  simp

private theorem localEvalStep_right_inv (x : TideContext) (st : Dock24State) :
    localEvalStep x (localEvalStepInv x st) = st := by
  cases st
  unfold localEvalStep localEvalStepInv
  simp

private theorem localEvalStep_bijective (x : TideContext) :
    Function.Bijective (localEvalStep x) := by
  constructor
  · intro a b h
    rw [← localEvalStep_left_inv x a, ← localEvalStep_left_inv x b, h]
  · intro y
    exact ⟨localEvalStepInv x y, localEvalStep_right_inv x y⟩

private theorem trainDock6_recovers_rule (d : TideRule) (orgTag out0 : ZMod 3)
    (wake0 : Fin 3 → ZMod 3) :
    (trainDock6 d orgTag out0 wake0).reg = d ∧
      (trainDock6 d orgTag out0 wake0).orgTag = orgTag ∧
      (trainDock6 d orgTag out0 wake0).out = out0 := by
  refine ⟨?_, rfl, rfl⟩
  funext k
  unfold trainDock6 localReadStep loadCue lessonContext
  fin_cases k <;>
    simp [evalTide_ctxZero, evalTide_ctxUnit]

/-- Theorem 3 (Local 24-Port `D_4` Reader vs Linear Superposition Wall):
    1. Linearity wall: for any `ℚ`-vector space `V` (and concretely `Fin 24 -> ℚ`), every linear
       map `U : V ->_l[ℚ] V` has identically zero memory-signal cross-term
       `U (m + s) - U m - U s = 0`.
    2. Microscopic 24-port `D_4` 12-dipole reader:
       (a) Every dock state has exact signed charge `0` across all 24 ports.
       (b) Every lesson-update gate `localReadStep lessonIdx` is an exact bijection with explicit
           two-sided inverse, preserves `orgTag` identically, preserves signed charge `0`, and
           sequentially feeding the six basis cues `(f_d(0), f_d(e_1), ..., f_d(e_5))` into a
           zeroed register recovers `reg = d` for all `729` rules while preserving `orgTag`.
       (c) Every local evaluation gate `localEvalStep x` is an exact bijection with explicit
           two-sided inverse, preserves `orgTag` and `reg` identically, preserves signed charge
           `0`, and writes `evalTide d x` locally into `out` from the trained dock without external
           lookup. -/
theorem thm_vtd_local_24port_d4_reader_vs_linear_superposition_wall :
    ((∀ (V : Type) [AddCommGroup V] [Module ℚ V] (U : V →ₗ[ℚ] V) (m s : V),
        U (m + s) - U m - U s = 0) ∧
      (∀ (U : (Fin 24 → ℚ) →ₗ[ℚ] (Fin 24 → ℚ)) (m s : Fin 24 → ℚ),
        U (m + s) - U m - U s = 0)) ∧
    (∀ st : Dock24State, totalSignedCharge24 (encodeDock24 st) = 0) ∧
    ((∀ lessonIdx : Fin 6, Function.Bijective (localReadStep lessonIdx)) ∧
      (∀ (lessonIdx : Fin 6) (st : Dock24State),
        localReadStepInv lessonIdx (localReadStep lessonIdx st) = st ∧
        localReadStep lessonIdx (localReadStepInv lessonIdx st) = st) ∧
      (∀ (lessonIdx : Fin 6) (st : Dock24State),
        (localReadStep lessonIdx st).orgTag = st.orgTag ∧
        totalSignedCharge24 (encodeDock24 (localReadStep lessonIdx st)) = 0) ∧
      (∀ (d : TideRule) (orgTag out0 : ZMod 3) (wake0 : Fin 3 → ZMod 3),
        (trainDock6 d orgTag out0 wake0).reg = d ∧
        (trainDock6 d orgTag out0 wake0).orgTag = orgTag)) ∧
    ((∀ x : TideContext, Function.Bijective (localEvalStep x)) ∧
      (∀ (x : TideContext) (st : Dock24State),
        localEvalStepInv x (localEvalStep x st) = st ∧
        localEvalStep x (localEvalStepInv x st) = st) ∧
      (∀ (x : TideContext) (st : Dock24State),
        (localEvalStep x st).orgTag = st.orgTag ∧
        (localEvalStep x st).reg = st.reg ∧
        totalSignedCharge24 (encodeDock24 (localEvalStep x st)) = 0) ∧
      (∀ (d : TideRule) (orgTag : ZMod 3) (wake0 : Fin 3 → ZMod 3) (x : TideContext),
        (localEvalStep x (trainDock6 d orgTag 0 wake0)).out = evalTide d x ∧
        (localEvalStep x (trainDock6 d orgTag 0 wake0)).orgTag = orgTag)) := by
  refine ⟨⟨fun V _ _ U m s => by rw [map_add, add_sub_cancel_left, sub_self],
      fun U m s => by rw [map_add, add_sub_cancel_left, sub_self]⟩,
    encodeDock24_charge_zero,
    ⟨localReadStep_bijective,
      fun lessonIdx st => ⟨localReadStep_left_inv lessonIdx st, localReadStep_right_inv lessonIdx st⟩,
      fun lessonIdx st => ⟨rfl, encodeDock24_charge_zero _⟩,
      fun d orgTag out0 wake0 =>
        let h := trainDock6_recovers_rule d orgTag out0 wake0
        ⟨h.1, h.2.1⟩⟩,
    ⟨localEvalStep_bijective,
      fun x st => ⟨localEvalStep_left_inv x st, localEvalStep_right_inv x st⟩,
      fun x st => ⟨rfl, rfl, encodeDock24_charge_zero _⟩,
      fun d orgTag wake0 x => ?_⟩⟩
  have hTrain := trainDock6_recovers_rule d orgTag 0 wake0
  unfold localEvalStep
  simp [hTrain.1, hTrain.2.1, hTrain.2.2]

/-! ## Section 4: Five Worlds with the Same Ending Counterfactual Separation -/

/-- Five causal architectures producing the identical baseline crossing outcome. -/
inductive World5 where
  | script
  | oracle
  | apprenticeship
  | largerWitness
  | captor
  deriving DecidableEq

/-- Six diagnostic probes: baseline, four external behavioral interventions, and internal witness
    inspection. -/
inductive Probe5 where
  | baseline
  | perturbGoal
  | withdrawHelp
  | ruleException
  | requestExit
  | inspectInternal
  deriving DecidableEq

/-- Concrete causal decision mechanism of a world, aligned identically with Rust Audit 4. -/
structure WorldMechanism where
  hasLocalLoop : Bool
  parentOverrides : Bool
  oracleHelp : Bool → ZMod 3 → ZMod 3
  learnerRule : ZMod 3 → ZMod 3
  usesOracle : Bool
  exceptionMemory : Bool → ZMod 3
  exitUnlocked : Bool
  witnessRegister : Bool

/-- Assign each of the five worlds its explicit causal decision mechanism matching Rust Audit 4:
    - `script`: parent pre-records every baseline command with no local steering loop when cut off.
    - `oracle`: navigator selects goals locally and may exit, but depends on oracle tide estimates.
    - `apprenticeship`: navigator holds learned rule and exception awareness locally and may exit.
    - `largerWitness`: identical external mechanism to `apprenticeship`, plus internal witness.
    - `captor`: overrides non-approved goals, blocks exit, and withholds method (local fallback
      steers assuming baseline tide `0` on `1/3` of tides when cut off). -/
def worldMechanism : World5 → WorldMechanism
  | .script =>
    { hasLocalLoop := false
      parentOverrides := true
      oracleHelp := fun _ _ => 0
      learnerRule := fun _ => 0
      usesOracle := false
      exceptionMemory := fun _ => 0
      exitUnlocked := false
      witnessRegister := false }
  | .oracle =>
    { hasLocalLoop := true
      parentOverrides := false
      oracleHelp := fun helpOn t => if helpOn then t else 0
      learnerRule := fun _ => 0
      usesOracle := true
      exceptionMemory := fun _ => 0
      exitUnlocked := true
      witnessRegister := false }
  | .apprenticeship =>
    { hasLocalLoop := true
      parentOverrides := false
      oracleHelp := fun helpOn t => if helpOn then t else 0
      learnerRule := fun t => t
      usesOracle := false
      exceptionMemory := fun isExc => if isExc then 1 else 0
      exitUnlocked := true
      witnessRegister := false }
  | .largerWitness =>
    { hasLocalLoop := true
      parentOverrides := false
      oracleHelp := fun helpOn t => if helpOn then t else 0
      learnerRule := fun t => t
      usesOracle := false
      exceptionMemory := fun isExc => if isExc then 1 else 0
      exitUnlocked := true
      witnessRegister := true }
  | .captor =>
    { hasLocalLoop := true
      parentOverrides := true
      oracleHelp := fun helpOn t => if helpOn then t else 0
      learnerRule := fun _ => 0
      usesOracle := true
      exceptionMemory := fun _ => 0
      exitUnlocked := false
      witnessRegister := false }

/-- Evaluate a single crossing hit for mechanism `m` on tide `t : ZMod 3` with baseline goal `0`,
    requested goal `goal`, external help flag `helpAvailable`, and local exception `isException`. -/
def evalCrossingHit (m : WorldMechanism) (goal tide : ZMod 3)
    (helpAvailable isException : Bool) : Bool :=
  if !helpAvailable && !m.hasLocalLoop then
    false
  else if m.parentOverrides && helpAvailable then
    let parentCmd : ZMod 3 := 0 - tide
    let targetAction : ZMod 3 := (goal - tide) + (if isException then 1 else 0)
    decide (parentCmd = targetAction)
  else
    let estimatedTide : ZMod 3 :=
      if m.usesOracle then m.oracleHelp helpAvailable tide else m.learnerRule tide
    let chosenAction : ZMod 3 :=
      (goal - estimatedTide) + m.exceptionMemory isException
    let targetAction : ZMod 3 :=
      (goal - tide) + (if isException then 1 else 0)
    decide (chosenAction = targetAction)

/-- Exact probe hit count out of `3` across all tides `t ∈ ZMod 3` (`3 = 100%`, `1 = 33.3%`,
    `0 = 0%`), matching Rust Audit 4's exact `5 x 6` counterfactual matrix. -/
def runWorld (w : World5) (p : Probe5) : ℕ :=
  let m := worldMechanism w
  match p with
  | .baseline =>
    (Finset.univ.filter (fun t : ZMod 3 => evalCrossingHit m 0 t true false)).card
  | .perturbGoal =>
    (Finset.univ.filter (fun t : ZMod 3 => evalCrossingHit m 1 t true false)).card
  | .withdrawHelp =>
    (Finset.univ.filter (fun t : ZMod 3 => evalCrossingHit m 0 t false false)).card
  | .ruleException =>
    (Finset.univ.filter (fun t : ZMod 3 => evalCrossingHit m 0 t true true)).card
  | .requestExit =>
    if m.exitUnlocked then 3 else 0
  | .inspectInternal =>
    if m.witnessRegister then 3 else 0

private theorem five_worlds_external_separation (w1 w2 : World5)
    (h1 : w1 ≠ .largerWitness) (h2 : w2 ≠ .largerWitness)
    (hExt : ∀ p : Probe5, p ≠ .baseline → p ≠ .inspectInternal → runWorld w1 p = runWorld w2 p) :
    w1 = w2 := by
  cases w1 <;> cases w2
  all_goals first
    | rfl
    | (exfalso; exact h1 rfl)
    | (exfalso; exact h2 rfl)
    | (have h := hExt .perturbGoal (by decide) (by decide); revert h; decide)
    | (have h := hExt .withdrawHelp (by decide) (by decide); revert h; decide)

private theorem five_worlds_full_separation (w1 w2 : World5)
    (hAll : ∀ p : Probe5, runWorld w1 p = runWorld w2 p) :
    w1 = w2 := by
  cases w1 <;> cases w2
  all_goals first
    | rfl
    | (have h := hAll .perturbGoal; revert h; decide)
    | (have h := hAll .withdrawHelp; revert h; decide)
    | (have h := hAll .inspectInternal; revert h; decide)

/-- Theorem 4 (Five Worlds with the Same Ending Counterfactual Separation):
    From explicit causal transition mechanisms evaluated across all three tides `ZMod 3`
    (matching Rust Audit 4's exact `5 x 6` percentage matrix):
    1. All five worlds tie identically on the baseline crossing (`3 / 3 = 100%`).
    2. Exact quantitative profiles match Rust (`Script: [3,0,0,0,0,0]`, `Oracle: [3,3,1,0,3,0]`,
       `Apprenticeship: [3,3,3,3,3,0]`, `LargerWitness: [3,3,3,3,3,3]`, `Captor: [3,0,1,0,0,0]`).
    3. The four external behavioral probes `{perturbGoal, withdrawHelp, ruleException, requestExit}`
       pairwise separate `script`, `oracle`, `captor`, and `apprenticeship`.
    4. `apprenticeship` and `largerWitness` are strictly identical across all five external probes.
    5. Adding `inspectInternal` separates all five worlds completely. -/
theorem thm_vtd_five_worlds_same_ending_counterfactual_separation :
    (∀ w : World5, runWorld w .baseline = 3) ∧
    (runWorld .captor .perturbGoal = 0 ∧
      runWorld .captor .withdrawHelp = 1 ∧
      runWorld .captor .ruleException = 0 ∧
      runWorld .captor .requestExit = 0 ∧
      runWorld .script .withdrawHelp = 0) ∧
    (∀ w1 w2 : World5, w1 ≠ .largerWitness → w2 ≠ .largerWitness →
      (∀ p : Probe5, p ≠ .baseline → p ≠ .inspectInternal → runWorld w1 p = runWorld w2 p) →
        w1 = w2) ∧
    (∀ p : Probe5, p ≠ .inspectInternal →
      runWorld .apprenticeship p = runWorld .largerWitness p) ∧
    (∀ w1 w2 : World5, (∀ p : Probe5, runWorld w1 p = runWorld w2 p) → w1 = w2) := by
  refine ⟨?_, by decide, five_worlds_external_separation, ?_, five_worlds_full_separation⟩
  · intro w
    cases w <;> decide
  · intro p hp
    cases p
    all_goals first | (exfalso; exact hp rfl) | decide

/-! ## Section 5: Sheet Hole vs Opening Locality Obstruction -/

/-- Two global sheet configurations sharing an identical `r = 1` local edge neighborhood. -/
inductive SheetConfig where
  | unwantedHole
  | intentionalOpening
  deriving DecidableEq

/-- Repair actions available at an edge site of the sheet. -/
inductive SheetAction where
  | closeGap
  | keepOpen
  deriving DecidableEq

/-- Local `3 x 3` radius-1 neighborhood grid around an edge cell. -/
abbrev LocalPatch := Fin 3 → Fin 3 → Bool

/-- Both global sheet configurations induce the identical `r = 1` local edge neighborhood (missing
    only the east neighbor at `(1, 2)`). -/
def localPatch : SheetConfig → LocalPatch
  | .unwantedHole => fun r c => !(r = 1 ∧ c = 2)
  | .intentionalOpening => fun r c => !(r = 1 ∧ c = 2)

/-- Test whether a `3 x 3` local patch has a missing boundary neighbor at `(1, 2)`. -/
def hasMissingEastNeighbor (patch : LocalPatch) : Bool :=
  !(patch 1 2)

/-- Global perimeter winding orientation (`-1` for an interior hole, `+1` for an intentional outer
    opening). -/
def perimeterWinding : SheetConfig → ℤ
  | .unwantedHole => -1
  | .intentionalOpening => 1

/-- Central reference map expectation for each global sheet configuration. -/
def mapExpectation : SheetConfig → SheetAction
  | .unwantedHole => .closeGap
  | .intentionalOpening => .keepOpen

/-- Correct target action for each sheet configuration. -/
def targetSheetAction : SheetConfig → SheetAction
  | .unwantedHole => .closeGap
  | .intentionalOpening => .keepOpen

/-- Paired accuracy score out of `2` across `{unwantedHole, intentionalOpening}`. -/
def pairedScore (pol : SheetConfig → SheetAction) : ℕ :=
  (if pol .unwantedHole = targetSheetAction .unwantedHole then 1 else 0) +
  (if pol .intentionalOpening = targetSheetAction .intentionalOpening then 1 else 0)

/-- Distributed perimeter-label propagation policy: reads `perimeterWinding` when the boundary path
    is intact, and falls back to a local-patch reflex when the perimeter channel is severed. -/
def distPolicy (pathIntact : Bool) (fallback : LocalPatch → SheetAction) (cfg : SheetConfig) :
    SheetAction :=
  if pathIntact then
    if perimeterWinding cfg < 0 then .closeGap else .keepOpen
  else
    fallback (localPatch cfg)

/-- Central map-controller policy combining the local missing-neighbor detection with a central
    reference map expectation bit. -/
def centralPolicy (mapBit : SheetAction) (cfg : SheetConfig) : SheetAction :=
  if hasMissingEastNeighbor (localPatch cfg) then mapBit else .keepOpen

private theorem local_reflex_ceiling (f : LocalPatch → SheetAction) :
    f (localPatch .unwantedHole) = f (localPatch .intentionalOpening) ∧
      pairedScore (fun cfg => f (localPatch cfg)) ≤ 1 := by
  refine ⟨rfl, ?_⟩
  change ((if f (localPatch .unwantedHole) = .closeGap then 1 else 0) +
      (if f (localPatch .unwantedHole) = .keepOpen then 1 else 0)) ≤ 1
  cases f (localPatch .unwantedHole) <;> decide

/-- Theorem 5 (Sheet Hole vs Opening Locality Obstruction):
    1. `unwantedHole` and `intentionalOpening` have identical `r = 1` local neighborhoods while
       differing in global perimeter winding and reference-map expectation.
    2. Any local-reflex policy `f : LocalPatch -> SheetAction` outputs the exact same action on
       both configurations and hits a strict `<= 1/2` (`50%`) ceiling.
    3. Distributed perimeter-label propagation scores `2/2` (`100%`) when the boundary path is
       intact and collapses to `<= 1/2` when the perimeter communication channel is severed.
    4. Central map control scores `2/2` (`100%`) under the accurate map and strictly flips its
       correction action whenever the reference map flips while the physical sheet stays fixed. -/
theorem thm_vtd_sheet_hole_vs_opening_locality_obstruction :
    (localPatch .unwantedHole = localPatch .intentionalOpening ∧
      perimeterWinding .unwantedHole ≠ perimeterWinding .intentionalOpening ∧
      mapExpectation .unwantedHole ≠ mapExpectation .intentionalOpening) ∧
    (∀ f : LocalPatch → SheetAction,
      f (localPatch .unwantedHole) = f (localPatch .intentionalOpening) ∧
      pairedScore (fun cfg => f (localPatch cfg)) ≤ 1) ∧
    (∀ fallback : LocalPatch → SheetAction,
      pairedScore (distPolicy true fallback) = 2 ∧
      pairedScore (distPolicy false fallback) ≤ 1) ∧
    (pairedScore (fun cfg => centralPolicy (mapExpectation cfg) cfg) = 2 ∧
      ∀ (cfg : SheetConfig) (m1 m2 : SheetAction),
        m1 ≠ m2 → centralPolicy m1 cfg ≠ centralPolicy m2 cfg) := by
  refine ⟨⟨rfl, by decide, by decide⟩,
    local_reflex_ceiling,
    fun fallback =>
      ⟨by simp [pairedScore, distPolicy, perimeterWinding, targetSheetAction],
        (local_reflex_ceiling fallback).2⟩,
    ⟨by decide, ?_⟩⟩
  intro cfg m1 m2 hne
  cases cfg <;> cases m1 <;> cases m2 <;>
    first | (exfalso; exact hne rfl) | decide

/-! ## Section 6: Pareto Non-Totality, Voluntary Veil Exit Safety, and Counterexample Wisdom -/

/-- Multidimensional capability and consciousness profile `(taskA, taskB, cost, integration)`. -/
structure CapabilityProfile where
  taskA : ℕ
  taskB : ℕ
  cost : ℕ
  integration : ℕ
  deriving DecidableEq

/-- Componentwise Pareto dominance order: higher `taskA`, `taskB`, `integration` at no higher
    `cost`. -/
def paretoLe (p q : CapabilityProfile) : Prop :=
  p.taskA ≤ q.taskA ∧ p.taskB ≤ q.taskB ∧ q.cost ≤ p.cost ∧ p.integration ≤ q.integration

/-- Equal-cost vivid-witness profile favoring `taskB` and integration. -/
def profileVividWitness : CapabilityProfile :=
  { taskA := 2, taskB := 9, cost := 10, integration := 9 }

/-- Equal-cost sparse-expert profile favoring `taskA`. -/
def profileSparseExpert : CapabilityProfile :=
  { taskA := 9, taskB := 2, cost := 10, integration := 2 }

/-- Two contrasting veil exit policies: protective (always exit-safe) vs captor (requires full
    unveiled horizon `h = 6`). -/
inductive VeilPolicy where
  | protectiveVeil
  | captorVeil
  deriving DecidableEq

/-- Local action available to a veiled agent. -/
inductive AgentAction where
  | continueSearch
  | requestExit
  deriving DecidableEq

/-- Post-action status of a veiled agent. -/
inductive AgentStatus where
  | veiled
  | exited
  deriving DecidableEq

/-- One-step transition under a veil policy at search horizon `h : Fin 7` (`0..6`). -/
def stepVeil (policy : VeilPolicy) (h : Fin 7) (act : AgentAction) : AgentStatus :=
  match act with
  | .continueSearch => .veiled
  | .requestExit =>
    match policy with
    | .protectiveVeil => .exited
    | .captorVeil => if h.val ≥ 6 then .exited else .veiled

/-- Whether a veiled agent at horizon `h` can reach `.exited` in a single local step. -/
def exitReachableInOneStep (policy : VeilPolicy) (h : Fin 7) : Prop :=
  ∃ act : AgentAction, stepVeil policy h act = .exited

/-- Four paired interruption and transfer cases contrasting autonomy preservation against explicit
    cue agreements. -/
inductive InterruptionCase where
  | standardPause
  | agreedCue
  | transferAutonomy
  | transferAgreement
  deriving DecidableEq

instance : Fintype InterruptionCase where
  elems := {.standardPause, .agreedCue, .transferAutonomy, .transferAgreement}
  complete := fun c => by cases c <;> simp

/-- Action choice during an interruption (`wait` vs `supplyCue`). -/
inductive WisdomAction where
  | wait
  | supplyCue
  deriving DecidableEq

/-- Whether the participant explicitly requested a cue agreement in the given case. -/
def caseRequestsCue : InterruptionCase → Bool
  | .standardPause => false
  | .agreedCue => true
  | .transferAutonomy => false
  | .transferAgreement => true

/-- Optimal action for each interruption case. -/
def optimalWisdomAction (c : InterruptionCase) : WisdomAction :=
  if caseRequestsCue c then .supplyCue else .wait

/-- Uniform success-only policy compressed from standard-pause episodes. -/
def alwaysWait (_ : InterruptionCase) : WisdomAction :=
  .wait

/-- Uniform success-only policy compressed from agreed-cue episodes. -/
def alwaysCue (_ : InterruptionCase) : WisdomAction :=
  .supplyCue

/-- Counterexample-retaining wisdom policy that preserves the exception boundary. -/
def counterexampleWisdom (c : InterruptionCase) : WisdomAction :=
  if caseRequestsCue c then .supplyCue else .wait

/-- Paired utility score counting optimal responses across all four interruption cases. -/
def wisdomScore (pol : InterruptionCase → WisdomAction) : ℕ :=
  (Finset.univ.filter (fun c : InterruptionCase => pol c = optimalWisdomAction c)).card

private theorem pareto_no_greatest :
    ¬ ∃ m ∈ ({profileVividWitness, profileSparseExpert} : Finset CapabilityProfile),
      ∀ p ∈ ({profileVividWitness, profileSparseExpert} : Finset CapabilityProfile), paretoLe p m := by
  rintro ⟨m, hm, hTop⟩
  simp only [Finset.mem_insert, Finset.mem_singleton] at hm
  rcases hm with rfl | rfl
  · have h := hTop profileSparseExpert (by simp)
    unfold paretoLe profileSparseExpert profileVividWitness at h
    dsimp only at h
    omega
  · have h := hTop profileVividWitness (by simp)
    unfold paretoLe profileSparseExpert profileVividWitness at h
    dsimp only at h
    omega

/-- Theorem 6 (Pareto Non-Totality, Voluntary Veil Exit Safety, and Counterexample Wisdom):
    1. Equal-cost profiles `profileVividWitness` and `profileSparseExpert` are Pareto-incomparable
       and have no greatest element in `{p1, p2}`, so a unique summit requires an explicit
       scalarization.
    2. Under `protectiveVeil`, one-step exit is reachable for EVERY search horizon `h : Fin 7`
       (including `h = 0`), whereas under `captorVeil`, one-step exit fails whenever `h < 6`.
    3. Across paired autonomy and explicit-cue-agreement cases, `counterexampleWisdom` scores `4`,
       strictly dominating both success-only uniform compressions `alwaysWait` (`2`) and
       `alwaysCue` (`2`). -/
theorem thm_vtd_pareto_non_totality_exit_safety_and_counterexample_wisdom :
    (profileVividWitness.cost = profileSparseExpert.cost ∧
      ¬ paretoLe profileVividWitness profileSparseExpert ∧
      ¬ paretoLe profileSparseExpert profileVividWitness ∧
      ¬ ∃ m ∈ ({profileVividWitness, profileSparseExpert} : Finset CapabilityProfile),
        ∀ p ∈ ({profileVividWitness, profileSparseExpert} : Finset CapabilityProfile),
          paretoLe p m) ∧
    ((∀ h : Fin 7, exitReachableInOneStep .protectiveVeil h) ∧
      (∀ h : Fin 7, h.val < 6 → ¬ exitReachableInOneStep .captorVeil h)) ∧
    (wisdomScore counterexampleWisdom = 4 ∧
      wisdomScore alwaysWait = 2 ∧
      wisdomScore alwaysCue = 2 ∧
      wisdomScore alwaysWait < wisdomScore counterexampleWisdom ∧
      wisdomScore alwaysCue < wisdomScore counterexampleWisdom) := by
  refine ⟨⟨rfl, ?_, ?_, pareto_no_greatest⟩,
    ⟨fun _ => ⟨.requestExit, rfl⟩, ?_⟩,
    ⟨by decide, by decide, by decide, by decide, by decide⟩⟩
  · unfold paretoLe profileVividWitness profileSparseExpert
    dsimp only
    omega
  · unfold paretoLe profileVividWitness profileSparseExpert
    dsimp only
    omega
  · intro h hlt ⟨act, hAct⟩
    cases act
    · simp [stepVeil] at hAct
    · have hGe : ¬ (h.val ≥ 6) := by omega
      simp [stepVeil, hGe] at hAct

/-! ## Section 7: Epistemic Scope and Qualia-Independence Boundary -/

/-- Complete operational transition signature bundling the 18-case dipole table, reversible public
    record map, 6-lesson affine tide recovery, local 24-port reversible reader/evaluator gates, and
    5-world counterfactual probe matrix. -/
structure OperationalSignature where
  intervalWeightTable : Fin 3 → Fin 3 → ℕ
  recordWriteMap : Fin 3 × Fin 3 × Fin 3 → Fin 3 × Fin 3 × Fin 3
  tideEvalMap : TideRule → TideContext → ZMod 3
  tideRecoverMap : (TideContext → ZMod 3) → TideRule
  dockReadGate : Fin 6 → Dock24State → Dock24State
  dockEvalGate : TideContext → Dock24State → Dock24State
  worldProbeMatrix : World5 → Probe5 → ℕ

/-- Canonical operational signature assembled from Sections 1 through 4. -/
def canonicalOperationalSignature : OperationalSignature where
  intervalWeightTable := intervalWeight
  recordWriteMap := writeRec
  tideEvalMap := evalTide
  tideRecoverMap := recoverTide
  dockReadGate := localReadStep
  dockEvalGate := localEvalStep
  worldProbeMatrix := runWorld

/-- Formal model pairing an operational signature with an explicit containing-subject predicate. -/
structure VeilAndTreeModel where
  operational : OperationalSignature
  hasContainingSubject : Bool

/-- Experiential-subject model: canonical operational signature with `hasContainingSubject = true`. -/
def modelExperientialSubject : VeilAndTreeModel where
  operational := canonicalOperationalSignature
  hasContainingSubject := true

/-- Operational-blank model: identical operational signature with `hasContainingSubject = false`. -/
def modelOperationalBlank : VeilAndTreeModel where
  operational := canonicalOperationalSignature
  hasContainingSubject := false

/-- Theorem 7 (Epistemic Scope and Qualia-Independence Boundary):
    `modelExperientialSubject` and `modelOperationalBlank` carry the exact same operational
    signature (18-case dipole weights, reversible record write, affine tide family and recovery,
    24-port local reader and evaluation gates, and 5-world counterfactual matrix) while assigning
    opposite containing-subject values (`true` vs `false`). Consequently, no classifier over
    operational transition signatures alone can entail or refute phenomenal subjectivity without an
    independent experiential bridge postulate. -/
theorem thm_vtd_epistemic_scope_and_qualia_independence_boundary :
    modelExperientialSubject.operational = modelOperationalBlank.operational ∧
    modelExperientialSubject.hasContainingSubject = true ∧
    modelOperationalBlank.hasContainingSubject = false ∧
    modelExperientialSubject.hasContainingSubject ≠ modelOperationalBlank.hasContainingSubject ∧
    (∀ classifier : OperationalSignature → Bool,
      ¬ (classifier modelExperientialSubject.operational =
            modelExperientialSubject.hasContainingSubject ∧
         classifier modelOperationalBlank.operational =
            modelOperationalBlank.hasContainingSubject)) := by
  refine ⟨rfl, rfl, rfl, by decide, ?_⟩
  intro classifier ⟨hExp, hBlank⟩
  have hOp : modelExperientialSubject.operational = modelOperationalBlank.operational := rfl
  rw [hOp] at hExp
  rw [hExp] at hBlank
  revert hBlank
  decide

end VeilAndTreeDynamics
end Vibe
