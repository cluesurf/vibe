module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Algebra.Order.BigOperators.Group.Finset

/-!
# Vibe Theory: Shared `Fin 24` Equivariant Predicates, `GF(3)` Symplectic Sums & Fast `Bool` Helpers

Reusable zero-`Vibe`-dependency base infrastructure for 24-slot cellular automata, holographic
`GF(3)` symplectic stabilizer codes, and finite-list/finite-index kernel checks:
- `Fin 24` Boolean predicate counting (`countPred24`), universal checking (`allPred24`), unique
  extraction (`uniquePred24`), and first-match lookup (`findFirst24`) with `Fin 24 ≃ Fin 24`
  equivariance laws,
- Pure `Nat` mod-3 congruence laws, `Fin n` natural summation (`sumFinAux`, `sumFin`) bridged to
  `Finset.sum`, 23-element split laws, and 48-coordinate `GF(3)` symplectic bilinear form `symp48`
  with skew-symmetry, scaling, and linear-combination laws,
- Fast Boolean `List.Nodup`, list-quantifier, and `Fin 3` / `Fin 4` case-split helpers.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace Fin24

/-! ## Section 1: `Fin 24` Equivariant Predicate Infrastructure -/

/-- Exact list-based count of slots `i : Fin 24` satisfying Boolean predicate `p`. -/
def countPred24 (p : Fin 24 → Bool) : Nat :=
  ((List.finRange 24).filter p).length

/-- Boolean universal check across all `24` slots. -/
def allPred24 (p : Fin 24 → Bool) : Bool :=
  (List.finRange 24).all p

/-- Extract the unique slot `a : Fin 24` satisfying `p` if and only if `countPred24 p = 1`. -/
def uniquePred24 (p : Fin 24 → Bool) : Option (Fin 24) :=
  if countPred24 p = 1 then (List.finRange 24).find? p else none

/-- First `x : Fin 24` satisfying `pred`, or `fallback` if none exists. -/
def findFirst24 (pred : Fin 24 → Bool) (fallback : Fin 24) : Fin 24 :=
  ((List.finRange 24).find? pred).getD fallback

/-- Cardinality invariance of `Finset.univ.filter` under any equivalence `e : α ≃ α`
    intertwining decidable predicates `p` and `q`. -/
-- [helper]
theorem finset_card_pred_equiv {α : Type*} [Fintype α]
    (e : α ≃ α) (p q : α → Prop) [DecidablePred p] [DecidablePred q]
    (h : ∀ x : α, p x ↔ q (e x)) :
    (Finset.univ.filter p).card = (Finset.univ.filter q).card := by
  refine Finset.card_bij (fun x _ => e x) ?_ ?_ ?_
  · intro x hx
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hx ⊢
    exact (h x).mp hx
  · intro x _ y _ hxy
    exact e.injective hxy
  · intro y hy
    refine ⟨e.symm y, ?_, e.apply_symm_apply y⟩
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hy ⊢
    exact (h (e.symm y)).mpr (by rw [e.apply_symm_apply]; exact hy)

/-- `countPred24` equals the `Finset.card` of `{i : Fin 24 | p i = true}`. -/
-- [helper]
theorem countPred24_eq_card (p : Fin 24 → Bool) :
    countPred24 p = (Finset.univ.filter (fun i : Fin 24 => p i = true)).card := by
  unfold countPred24
  have hnd : ((List.finRange 24).filter p).Nodup := (List.nodup_finRange 24).filter p
  rw [← List.toFinset_card_of_nodup hnd]
  congr 1
  ext i
  simp

/-- `countPred24` equals the indicator `Finset.sum` over `Fin 24`. -/
-- [helper]
theorem countPred24_eq_sum (p : Fin 24 → Bool) :
    countPred24 p = ∑ i : Fin 24, if p i = true then 1 else 0 := by
  rw [countPred24_eq_card, Finset.card_eq_sum_ones, Finset.sum_filter]

/-- `allPred24 p = true` holds if and only if `p i = true` for all `i : Fin 24`. -/
-- [helper]
theorem allPred24_eq_true_iff (p : Fin 24 → Bool) :
    allPred24 p = true ↔ ∀ i : Fin 24, p i = true := by
  simp [allPred24, List.all_eq_true]

/-- Equivariance of `countPred24` under any bijection `e : Fin 24 ≃ Fin 24`. -/
-- [helper]
theorem countPred24_comp_equiv (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    countPred24 (fun i => p (e i)) = countPred24 p := by
  rw [countPred24_eq_sum, countPred24_eq_sum]
  exact Equiv.sum_comp e (fun i => if p i = true then 1 else 0)

/-- Equivariance of `allPred24` under any bijection `e : Fin 24 ≃ Fin 24`. -/
-- [helper]
theorem allPred24_comp_equiv (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    allPred24 (fun i => p (e i)) = allPred24 p := by
  cases h : allPred24 p with
  | true =>
    rw [allPred24_eq_true_iff] at h ⊢
    intro i
    exact h (e i)
  | false =>
    cases h' : allPred24 (fun i => p (e i)) with
    | false => rfl
    | true =>
      rw [allPred24_eq_true_iff] at h'
      have ht : allPred24 p = true :=
        (allPred24_eq_true_iff p).mpr fun i => by
          have hi := h' (e.symm i)
          rw [e.apply_symm_apply] at hi
          exact hi
      rw [ht] at h
      exact Bool.noConfusion h

/-- `countPred24 p = 1` if and only if there exists a unique `a : Fin 24` with `p a = true`. -/
-- [helper]
theorem countPred24_eq_one_iff (p : Fin 24 → Bool) :
    countPred24 p = 1 ↔ ∃ a : Fin 24, p a = true ∧ ∀ i : Fin 24, p i = true → i = a := by
  rw [countPred24_eq_card, Finset.card_eq_one]
  constructor
  · rintro ⟨a, ha⟩
    refine ⟨a, ?_, fun i hi => ?_⟩
    · have hMem : a ∈ Finset.univ.filter (fun i : Fin 24 => p i = true) := by
        rw [ha]
        simp
      simpa using hMem
    · have hMem : i ∈ ({a} : Finset (Fin 24)) := by
        rw [← ha]
        simp [hi]
      simpa using hMem
  · rintro ⟨a, ha, huniq⟩
    refine ⟨a, ?_⟩
    ext i
    simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_singleton]
    exact ⟨huniq i, fun h => h ▸ ha⟩

/-- `uniquePred24 p = some a` if and only if `a` is the unique slot satisfying `p`. -/
-- [helper]
theorem uniquePred24_eq_some_iff (p : Fin 24 → Bool) (a : Fin 24) :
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
      rw [hFind] at h
      cases h
      exact ⟨ha0, huniq0⟩
  · rintro ⟨ha, huniq⟩
    have hc : countPred24 p = 1 := (countPred24_eq_one_iff p).mpr ⟨a, ha, huniq⟩
    rw [ite_eq_left hc]
    cases hf : (List.finRange 24).find? p with
    | none => exact absurd ha (List.find?_eq_none.mp hf a (List.mem_finRange a))
    | some y => rw [huniq y (List.find?_some hf)]

/-- Equivariance of `uniquePred24` under `e.symm` pullback: maps output via `Option.map e`. -/
-- [helper]
theorem uniquePred24_comp_equiv (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    uniquePred24 (fun i => p (e.symm i)) = (uniquePred24 p).map e := by
  cases hu : uniquePred24 p with
  | some a =>
    obtain ⟨ha, huniq⟩ := (uniquePred24_eq_some_iff p a).mp hu
    simp only [Option.map_some]
    exact (uniquePred24_eq_some_iff _ (e a)).mpr
      ⟨by rw [e.symm_apply_apply]; exact ha, fun i hi => by
        have h1 := huniq (e.symm i) hi
        have h2 := congrArg e h1
        rw [e.apply_symm_apply] at h2
        exact h2⟩
  | none =>
    simp only [Option.map_none]
    cases hu' : uniquePred24 (fun i => p (e.symm i)) with
    | none => rfl
    | some b =>
      obtain ⟨hb, huniq⟩ := (uniquePred24_eq_some_iff _ b).mp hu'
      have hSome : uniquePred24 p = some (e.symm b) :=
        (uniquePred24_eq_some_iff p (e.symm b)).mpr ⟨hb, fun i hi => by
          have h1 := huniq (e i) (by rw [e.symm_apply_apply]; exact hi)
          have h2 := congrArg e.symm h1
          rw [e.symm_apply_apply] at h2
          exact h2⟩
      rw [hSome] at hu
      cases hu

/-- Forward-composition equivariance of `uniquePred24`: maps output via `Option.map e.symm`. -/
-- [helper]
theorem uniquePred24_comp_equiv_fwd (e : Fin 24 ≃ Fin 24) (p : Fin 24 → Bool) :
    uniquePred24 (fun i => p (e i)) = (uniquePred24 p).map e.symm :=
  uniquePred24_comp_equiv e.symm p

/-- Pointwise extensionality for `countPred24`. -/
-- [helper]
theorem countPred24_congr (p q : Fin 24 → Bool) (h : ∀ i : Fin 24, p i = q i) :
    countPred24 p = countPred24 q := by
  have hf : p = q := funext h
  rw [hf]

/-- Pointwise extensionality for `allPred24`. -/
-- [helper]
theorem allPred24_congr (p q : Fin 24 → Bool) (h : ∀ i : Fin 24, p i = q i) :
    allPred24 p = allPred24 q := by
  have hf : p = q := funext h
  rw [hf]

/-- Pointwise extensionality for `uniquePred24`. -/
-- [helper]
theorem uniquePred24_congr (p q : Fin 24 → Bool) (h : ∀ i : Fin 24, p i = q i) :
    uniquePred24 p = uniquePred24 q := by
  have hf : p = q := funext h
  rw [hf]

/-- Whenever `x0` is the unique slot satisfying `pred`, `findFirst24 pred fallback = x0`. -/
-- [helper]
theorem findFirst24_unique (pred : Fin 24 → Bool) (fallback x0 : Fin 24)
    (hx : pred x0 = true) (huniq : ∀ y : Fin 24, pred y = true → y = x0) :
    findFirst24 pred fallback = x0 := by
  unfold findFirst24
  cases hf : (List.finRange 24).find? pred with
  | none => exact absurd hx (List.find?_eq_none.mp hf x0 (List.mem_finRange x0))
  | some y =>
    simp only [Option.getD_some]
    exact huniq y (List.find?_some hf)

/-! ## Section 2: Pure `Nat` Mod-3 & `Fin n` Symplectic Sum Infrastructure -/

/-- Mod-3 addition strip `(a % 3 + b % 3) % 3 = (a + b) % 3`. -/
-- [helper]
theorem mod3_add_mod3 (a b : Nat) : (a % 3 + b % 3) % 3 = (a + b) % 3 := by
  omega

/-- Congruence of natural-number addition modulo `3`. -/
-- [helper]
theorem add_mod3_congr {a b c d : Nat} (h1 : a % 3 = c % 3) (h2 : b % 3 = d % 3) :
    (a + b) % 3 = (c + d) % 3 := by
  omega

/-- Left factor mod-3 reduction `((a % 3) * b) % 3 = (a * b) % 3`. -/
-- [helper]
theorem mul_mod3_left (a b : Nat) : ((a % 3) * b) % 3 = (a * b) % 3 := by
  rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]

/-- Right factor mod-3 reduction `(a * (b % 3)) % 3 = (a * b) % 3`. -/
-- [helper]
theorem mul_mod3_right (a b : Nat) : (a * (b % 3)) % 3 = (a * b) % 3 := by
  rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]

/-- Congruence of natural-number multiplication modulo `3`. -/
-- [helper]
theorem mul_mod3_congr {a b c d : Nat} (h1 : a % 3 = c % 3) (h2 : b % 3 = d % 3) :
    (a * b) % 3 = (c * d) % 3 := by
  rw [Nat.mul_mod, h1, h2, ← Nat.mul_mod]

/-- Mod-3 stripping inside the single-site `GF(3)` symplectic pairing `a * b + 2 * (c * d)`. -/
-- [helper]
theorem symp_strip_mod3 (a b c d : Nat) :
    ((a % 3) * (b % 3) + 2 * ((c % 3) * (d % 3))) % 3 = (a * b + 2 * (c * d)) % 3 :=
  add_mod3_congr
    (mul_mod3_congr (by omega) (by omega))
    (mul_mod3_congr rfl (mul_mod3_congr (by omega) (by omega)))

/-- Recursive prefix sum `∑_{i < k} f i` over `Fin n → Nat` for kernel-friendly evaluation. -/
def sumFinAux {n : Nat} (k : Nat) (hk : k ≤ n) (f : Fin n → Nat) : Nat :=
  match k with
  | 0 => 0
  | m + 1 => sumFinAux m (Nat.le_of_succ_le hk) f + f ⟨m, hk⟩

/-- Kernel-friendly finite sum `∑_{i : Fin n} f i` over `Nat`. -/
def sumFin {n : Nat} (f : Fin n → Nat) : Nat :=
  sumFinAux n (Nat.le_refl n) f

/-- `sumFinAux k hk f` equals `∑ i ∈ Finset.range k, if h : i < n then f ⟨i, h⟩ else 0`. -/
-- [helper]
theorem sumFinAux_eq_sum_range {n : Nat} (k : Nat) (hk : k ≤ n) (f : Fin n → Nat) :
    sumFinAux k hk f = ∑ i ∈ Finset.range k, if h : i < n then f ⟨i, h⟩ else 0 := by
  induction k with
  | zero => simp [sumFinAux]
  | succ m ih =>
    have hm : m < n := hk
    simp only [sumFinAux, Finset.sum_range_succ, ih (Nat.le_of_succ_le hk), dite_eq_left hm]

/-- `sumFin f` equals Mathlib's `∑ i : Fin n, f i`. -/
-- [helper]
theorem sumFin_eq_sum {n : Nat} (f : Fin n → Nat) :
    sumFin f = ∑ i : Fin n, f i := by
  unfold sumFin
  rw [sumFinAux_eq_sum_range n (Nat.le_refl n) f, Finset.sum_fin_eq_sum_range]

/-- Prefix-sum mod-3 congruence under pointwise mod-3 equality. -/
-- [helper]
theorem sumFinAux_mod3_congr {n : Nat} (k : Nat) (hk : k ≤ n) (f g : Fin n → Nat)
    (h : ∀ i : Fin n, f i % 3 = g i % 3) :
    sumFinAux k hk f % 3 = sumFinAux k hk g % 3 := by
  induction k with
  | zero => rfl
  | succ m ih =>
    simp only [sumFinAux]
    exact add_mod3_congr (ih (Nat.le_of_succ_le hk)) (h ⟨m, hk⟩)

/-- Splitting a prefix sum `sumFinAux (off + k)` at index `off`. -/
-- [helper]
theorem sumFinAux_shift {n m : Nat} (off k : Nat) (hk : k ≤ m) (hnm : off + m ≤ n)
    (f : Fin n → Nat) :
    sumFinAux (off + k) (by omega) f =
      sumFinAux off (by omega) f +
      sumFinAux k hk (fun j : Fin m => f ⟨j.val + off, by have := j.isLt; omega⟩) := by
  induction k with
  | zero => simp only [sumFinAux, Nat.add_zero]
  | succ r ih =>
    have hFin : (⟨off + r, by omega⟩ : Fin n) = ⟨r + off, by omega⟩ :=
      Fin.ext (Nat.add_comm off r)
    change sumFinAux (off + r) (by omega) f + f ⟨off + r, by omega⟩ =
      sumFinAux off (by omega) f +
      (sumFinAux r (Nat.le_of_succ_le hk)
        (fun j : Fin m => f ⟨j.val + off, by have := j.isLt; omega⟩) + f ⟨r + off, by omega⟩)
    rw [ih (Nat.le_of_succ_le hk), hFin, Nat.add_assoc]

/-- Sum of the constant zero function is `0`. -/
-- [helper]
theorem sumFin_zero {n : Nat} : sumFin (fun _ : Fin n => 0) = 0 := by
  rw [sumFin_eq_sum, Finset.sum_const_zero]

/-- Sum of a constant function `c` over `Fin n` is `n * c`. -/
-- [helper]
theorem sumFin_const {n : Nat} (c : Nat) : sumFin (fun _ : Fin n => c) = n * c := by
  simp [sumFin_eq_sum]

/-- Additivity of `sumFin`. -/
-- [helper]
theorem sumFin_add {n : Nat} (f g : Fin n → Nat) :
    sumFin (fun i => f i + g i) = sumFin f + sumFin g := by
  simp only [sumFin_eq_sum, Finset.sum_add_distrib]

/-- Left scalar linearity of `sumFin`. -/
-- [helper]
theorem sumFin_mul_left {n : Nat} (c : Nat) (f : Fin n → Nat) :
    sumFin (fun i => c * f i) = c * sumFin f := by
  simp only [sumFin_eq_sum, Finset.mul_sum]

/-- Right scalar linearity of `sumFin`. -/
-- [helper]
theorem sumFin_mul_right {n : Nat} (f : Fin n → Nat) (c : Nat) :
    sumFin (fun i => f i * c) = sumFin f * c := by
  simp only [sumFin_eq_sum, Finset.sum_mul]

/-- Mod-3 congruence for `sumFin`. -/
-- [helper]
theorem sumFin_mod3_congr {n : Nat} (f g : Fin n → Nat)
    (h : ∀ i : Fin n, f i % 3 = g i % 3) :
    sumFin f % 3 = sumFin g % 3 :=
  sumFinAux_mod3_congr n (Nat.le_refl n) f g h

/-- A sum whose summands all vanish modulo `3` vanishes modulo `3`. -/
-- [helper]
theorem sumFin_zero_mod3 {n : Nat} (f : Fin n → Nat) (h : ∀ i : Fin n, f i % 3 = 0) :
    sumFin f % 3 = 0 := by
  rw [sumFin_mod3_congr f (fun _ => 0) h, sumFin_zero]

/-- Fubini swap of nested `sumFin` sums. -/
-- [helper]
theorem sumFin_swap {n m : Nat} (F : Fin n → Fin m → Nat) :
    sumFin (fun i => sumFin (fun j => F i j)) =
      sumFin (fun j => sumFin (fun i => F i j)) := by
  simp only [sumFin_eq_sum]
  exact Finset.sum_comm

/-- Collapse of `sumFin` when `f` vanishes away from a single index `j`. -/
-- [helper]
theorem sumFin_zero_except {n : Nat} (f : Fin n → Nat) (j : Fin n)
    (h : ∀ i : Fin n, i ≠ j → f i = 0) :
    sumFin f = f j := by
  rw [sumFin_eq_sum, Finset.sum_eq_single j (fun i _ hi => h i hi)
    (fun hj => absurd (Finset.mem_univ j) hj)]

/-- Upper bound `sumFin f ≤ n * B` when every term satisfies `f i ≤ B`. -/
-- [helper]
theorem sumFin_le {n : Nat} (f : Fin n → Nat) (B : Nat) (h : ∀ i : Fin n, f i ≤ B) :
    sumFin f ≤ n * B := by
  rw [sumFin_eq_sum]
  calc ∑ i : Fin n, f i ≤ ∑ _i : Fin n, B := Finset.sum_le_sum (fun i _ => h i)
    _ = n * B := by simp

/-- Monotonicity `sumFin f ≥ sumFin g` under pointwise `f i ≥ g i`. -/
-- [helper]
theorem sumFin_ge {n : Nat} (f g : Fin n → Nat) (h : ∀ i : Fin n, f i ≥ g i) :
    sumFin f ≥ sumFin g := by
  simp only [sumFin_eq_sum]
  exact Finset.sum_le_sum (fun i _ => h i)

/-- Canonical `2 + 9 + 12 = 23` block split of `sumFin` on `Fin 23`. -/
-- [helper]
theorem sumFin23_split (f : Fin 23 → Nat) :
    sumFin f = (f ⟨0, by decide⟩ + f ⟨1, by decide⟩) +
      sumFin (fun j : Fin 9 => f ⟨j.val + 2, by have := j.isLt; omega⟩) +
      sumFin (fun m : Fin 12 => f ⟨m.val + 11, by have := m.isLt; omega⟩) := by
  have h1 := sumFinAux_shift (n := 23) (m := 12) 11 12 (Nat.le_refl 12) (by decide) f
  have h2 := sumFinAux_shift (n := 23) (m := 9) 2 9 (Nat.le_refl 9) (by decide) f
  change sumFinAux (11 + 12) (by decide) f = (f ⟨0, by decide⟩ + f ⟨1, by decide⟩) +
    sumFinAux 9 (Nat.le_refl 9) (fun j : Fin 9 => f ⟨j.val + 2, by have := j.isLt; omega⟩) +
    sumFinAux 12 (Nat.le_refl 12) (fun m : Fin 12 => f ⟨m.val + 11, by have := m.isLt; omega⟩)
  rw [h1, h2]
  have h0 : sumFinAux 2 (by decide) f = f ⟨0, by decide⟩ + f ⟨1, by decide⟩ := by
    simp only [sumFinAux, Nat.zero_add]
  rw [h0]

/-- Canonical `2 + 21 = 23` head-tail split of `sumFin` on `Fin 23`. -/
-- [helper]
theorem sumFin23_split21 (f : Fin 23 → Nat) :
    sumFin f = f ⟨0, by decide⟩ + f ⟨1, by decide⟩ +
      sumFin (fun i : Fin 21 => f ⟨i.val + 2, by have := i.isLt; omega⟩) := by
  have h1 := sumFinAux_shift (n := 23) (m := 21) 2 21 (Nat.le_refl 21) (by decide) f
  change sumFinAux (2 + 21) (by decide) f = f ⟨0, by decide⟩ + f ⟨1, by decide⟩ +
    sumFinAux 21 (Nat.le_refl 21) (fun i : Fin 21 => f ⟨i.val + 2, by have := i.isLt; omega⟩)
  rw [h1]
  have h0 : sumFinAux 2 (by decide) f = f ⟨0, by decide⟩ + f ⟨1, by decide⟩ := by
    simp only [sumFinAux, Nat.zero_add]
  rw [h0]

/-- 48-component `GF(3)` symplectic phase-space vector `(X_0..X_23, Z_0..Z_23)` on 24 qutrits. -/
abbrev Vec48 := Fin 2 → Fin 24 → Nat

/-- Exact `GF(3)` symplectic pairing `⟨u, v⟩_ω = ∑_r (u_X(r) v_Z(r) - u_Z(r) v_X(r)) (mod 3)`. -/
def symp48 (u v : Vec48) : Nat :=
  sumFin (fun r : Fin 24 =>
    u ⟨0, by decide⟩ r * v ⟨1, by decide⟩ r +
      2 * (u ⟨1, by decide⟩ r * v ⟨0, by decide⟩ r)) % 3

/-- Exact `GF(3)` linear combination `∑_i c_i H_i (mod 3)` in `Vec48`. -/
def linComb48 {m : Nat} (c : Fin m → Fin 3) (H : Fin m → Vec48) : Vec48 :=
  fun p r => sumFin (fun i : Fin m => (c i).val * H i p r) % 3

/-- Skew-symmetry `⟨v, u⟩_ω = 2 ⟨u, v⟩_ω (mod 3)` of `symp48`. -/
-- [helper]
theorem symp48_skew (u v : Vec48) : symp48 v u = (2 * symp48 u v) % 3 := by
  unfold symp48
  rw [mul_mod3_right, ← sumFin_mul_left]
  apply sumFin_mod3_congr
  intro r
  rw [Nat.mul_comm (v ⟨0, by decide⟩ r), Nat.mul_comm (v ⟨1, by decide⟩ r)]
  omega

/-- Left mod-3 congruence for `symp48`. -/
-- [helper]
theorem symp48_congr_left {u u' : Vec48} (v : Vec48)
    (h : ∀ p r, u p r % 3 = u' p r % 3) : symp48 u v = symp48 u' v := by
  unfold symp48
  apply sumFin_mod3_congr
  intro r
  exact add_mod3_congr (mul_mod3_congr (h _ _) rfl)
    (mul_mod3_congr rfl (mul_mod3_congr (h _ _) rfl))

/-- Right mod-3 congruence for `symp48`. -/
-- [helper]
theorem symp48_congr_right (u : Vec48) {v v' : Vec48}
    (h : ∀ p r, v p r % 3 = v' p r % 3) : symp48 u v = symp48 u v' := by
  have h1 := symp48_congr_left u h
  have hs1 := symp48_skew v u
  have hs2 := symp48_skew v' u
  have hlt1 : symp48 u v < 3 := Nat.mod_lt _ (by decide)
  have hlt2 : symp48 u v' < 3 := Nat.mod_lt _ (by decide)
  rw [h1] at hs1
  omega

/-- Left additivity of `symp48` over `GF(3)`. -/
-- [helper]
theorem symp48_add_left (u1 u2 v : Vec48) :
    symp48 (fun p r => (u1 p r + u2 p r) % 3) v = (symp48 u1 v + symp48 u2 v) % 3 := by
  rw [symp48_congr_left (u' := fun p r => u1 p r + u2 p r) v (fun _ _ => by omega)]
  unfold symp48
  rw [mod3_add_mod3, ← sumFin_add]
  apply sumFin_mod3_congr
  intro r
  simp only [Nat.add_mul, Nat.mul_add]
  omega

/-- Right additivity of `symp48` over `GF(3)`. -/
-- [helper]
theorem symp48_add_right (u v1 v2 : Vec48) :
    symp48 u (fun p r => (v1 p r + v2 p r) % 3) = (symp48 u v1 + symp48 u v2) % 3 := by
  rw [symp48_congr_right u (v' := fun p r => v1 p r + v2 p r) (fun _ _ => by omega)]
  unfold symp48
  rw [mod3_add_mod3, ← sumFin_add]
  apply sumFin_mod3_congr
  intro r
  simp only [Nat.mul_add]
  omega

/-- Left scalar homogeneity of `symp48` (mod-3 reduced argument). -/
-- [helper]
theorem symp48_scale_left (c : Nat) (u v : Vec48) :
    symp48 (fun p r => (c * u p r) % 3) v = (c * symp48 u v) % 3 := by
  rw [symp48_congr_left (u' := fun p r => c * u p r) v (fun _ _ => by omega)]
  unfold symp48
  rw [mul_mod3_right, ← sumFin_mul_left]
  apply sumFin_mod3_congr
  intro r
  dsimp only
  have h1 : c * u ⟨0, by decide⟩ r * v ⟨1, by decide⟩ r =
      c * (u ⟨0, by decide⟩ r * v ⟨1, by decide⟩ r) := Nat.mul_assoc _ _ _
  have h2 : 2 * (c * u ⟨1, by decide⟩ r * v ⟨0, by decide⟩ r) =
      c * (2 * (u ⟨1, by decide⟩ r * v ⟨0, by decide⟩ r)) := by
    rw [Nat.mul_assoc c, ← Nat.mul_assoc 2 c, Nat.mul_comm 2 c, Nat.mul_assoc c 2]
  rw [h1, h2, Nat.mul_add]

/-- Right scalar homogeneity of `symp48` (mod-3 reduced argument). -/
-- [helper]
theorem symp48_scale_right (c : Nat) (u v : Vec48) :
    symp48 u (fun p r => (c * v p r) % 3) = (c * symp48 u v) % 3 := by
  rw [symp48_congr_right u (v' := fun p r => c * v p r) (fun _ _ => by omega)]
  unfold symp48
  rw [mul_mod3_right, ← sumFin_mul_left]
  apply sumFin_mod3_congr
  intro r
  dsimp only
  have ha : u ⟨0, by decide⟩ r * (c * v ⟨1, by decide⟩ r) =
      c * (u ⟨0, by decide⟩ r * v ⟨1, by decide⟩ r) := by
    rw [← Nat.mul_assoc, Nat.mul_comm (u _ r) c, Nat.mul_assoc]
  have hb : 2 * (u ⟨1, by decide⟩ r * (c * v ⟨0, by decide⟩ r)) =
      c * (2 * (u ⟨1, by decide⟩ r * v ⟨0, by decide⟩ r)) := by
    rw [← Nat.mul_assoc (u _ r) c, Nat.mul_comm (u _ r) c, Nat.mul_assoc c (u _ r),
        ← Nat.mul_assoc 2 c, Nat.mul_comm 2 c, Nat.mul_assoc c 2]
  rw [ha, hb, Nat.mul_add]

/-- Left scalar homogeneity of `symp48` (unreduced argument). -/
-- [helper]
theorem symp48_scale_left_raw (c : Nat) (u v : Vec48) :
    symp48 (fun p r => c * u p r) v = (c * symp48 u v) % 3 := by
  rw [symp48_congr_left (u' := fun p r => (c * u p r) % 3) v (fun _ _ => by omega),
      symp48_scale_left]

/-- Right scalar homogeneity of `symp48` (unreduced argument). -/
-- [helper]
theorem symp48_scale_right_raw (c : Nat) (u v : Vec48) :
    symp48 u (fun p r => c * v p r) = (c * symp48 u v) % 3 := by
  rw [symp48_congr_right u (v' := fun p r => (c * v p r) % 3) (fun _ _ => by omega),
      symp48_scale_right]

/-- Left linearity of `symp48` on arbitrary `GF(3)` linear combinations `linComb48`. -/
-- [helper]
theorem symp48_linComb_left {m : Nat} (c : Fin m → Fin 3) (H : Fin m → Vec48) (v : Vec48) :
    symp48 (linComb48 c H) v = sumFin (fun i : Fin m => (c i).val * symp48 (H i) v) % 3 := by
  unfold symp48 linComb48
  have hSite : ∀ r : Fin 24,
      ((sumFin (fun i : Fin m => (c i).val * H i ⟨0, by decide⟩ r) % 3) * v ⟨1, by decide⟩ r +
       2 * ((sumFin (fun i : Fin m => (c i).val * H i ⟨1, by decide⟩ r) % 3) *
         v ⟨0, by decide⟩ r)) % 3 =
      sumFin (fun i : Fin m =>
        (c i).val * (H i ⟨0, by decide⟩ r * v ⟨1, by decide⟩ r +
          2 * (H i ⟨1, by decide⟩ r * v ⟨0, by decide⟩ r))) % 3 := by
    intro r
    have h1 :
        ((sumFin (fun i : Fin m => (c i).val * H i ⟨0, by decide⟩ r) % 3) *
          v ⟨1, by decide⟩ r) % 3 =
        sumFin (fun i : Fin m => (c i).val * (H i ⟨0, by decide⟩ r * v ⟨1, by decide⟩ r)) % 3 := by
      rw [mul_mod3_left, ← sumFin_mul_right]
      have hF : (fun i : Fin m => (c i).val * H i ⟨0, by decide⟩ r * v ⟨1, by decide⟩ r) =
          (fun i : Fin m => (c i).val * (H i ⟨0, by decide⟩ r * v ⟨1, by decide⟩ r)) := by
        funext i
        exact Nat.mul_assoc _ _ _
      rw [hF]
    have h2 :
        (2 * ((sumFin (fun i : Fin m => (c i).val * H i ⟨1, by decide⟩ r) % 3) *
          v ⟨0, by decide⟩ r)) % 3 =
        sumFin (fun i : Fin m =>
          (c i).val * (2 * (H i ⟨1, by decide⟩ r * v ⟨0, by decide⟩ r))) % 3 := by
      rw [mul_mod3_congr rfl (mul_mod3_left _ _), ← sumFin_mul_right, ← sumFin_mul_left]
      have hF : (fun i : Fin m => 2 * ((c i).val * H i ⟨1, by decide⟩ r * v ⟨0, by decide⟩ r)) =
          (fun i : Fin m => (c i).val * (2 * (H i ⟨1, by decide⟩ r * v ⟨0, by decide⟩ r))) := by
        funext i
        rw [Nat.mul_assoc (c i).val, ← Nat.mul_assoc 2 (c i).val,
            Nat.mul_comm 2 (c i).val, Nat.mul_assoc]
      rw [hF]
    rw [add_mod3_congr h1 h2, ← sumFin_add]
    have hF : (fun i : Fin m =>
        (c i).val * (H i ⟨0, by decide⟩ r * v ⟨1, by decide⟩ r) +
        (c i).val * (2 * (H i ⟨1, by decide⟩ r * v ⟨0, by decide⟩ r))) =
        (fun i : Fin m => (c i).val * (H i ⟨0, by decide⟩ r * v ⟨1, by decide⟩ r +
          2 * (H i ⟨1, by decide⟩ r * v ⟨0, by decide⟩ r))) := by
      funext i
      exact (Nat.mul_add _ _ _).symm
    rw [hF]
  rw [sumFin_mod3_congr _ _ hSite, sumFin_swap]
  apply sumFin_mod3_congr
  intro i
  rw [sumFin_mul_left, ← mul_mod3_right]

/-- Right linearity of `symp48` on arbitrary `GF(3)` linear combinations `linComb48`. -/
-- [helper]
theorem symp48_linComb_right {m : Nat} (u : Vec48) (c : Fin m → Fin 3) (H : Fin m → Vec48) :
    symp48 u (linComb48 c H) = sumFin (fun i : Fin m => (c i).val * symp48 u (H i)) % 3 := by
  have h1 : symp48 u (linComb48 c H) = (2 * symp48 (linComb48 c H) u) % 3 :=
    symp48_skew (linComb48 c H) u
  rw [h1, symp48_linComb_left, mul_mod3_right, ← sumFin_mul_left]
  apply sumFin_mod3_congr
  intro i
  rw [symp48_skew (H i) u, mul_mod3_right, ← Nat.mul_assoc, Nat.mul_comm 2 (c i).val, Nat.mul_assoc]

/-! ## Section 3: Fast `Bool` List & Finite-Index Helpers -/

/-- Fast computable Boolean check that a list has no duplicate elements. -/
def nodupBool {α : Type*} [DecidableEq α] : List α → Bool
  | [] => true
  | x :: xs => !(xs.any (fun y => decide (y = x))) && nodupBool xs

/-- Soundness of `nodupBool`: `nodupBool l = true` implies `l.Nodup`. -/
-- [helper]
theorem nodup_of_nodupBool {α : Type*} [DecidableEq α] :
    ∀ l : List α, nodupBool l = true → l.Nodup
  | [], _ => List.nodup_nil
  | x :: xs, h => by
    simp only [nodupBool, Bool.and_eq_true, Bool.not_eq_true', List.any_eq_false] at h
    refine List.nodup_cons.mpr ⟨fun hx => ?_, nodup_of_nodupBool xs h.2⟩
    have hne := h.1 x hx
    simp at hne

/-- Lift a Boolean `List.all` check to universal quantification over list membership. -/
-- [helper]
theorem forall_mem_of_all {α : Type*} {p : α → Prop} [DecidablePred p]
    (l : List α) (h : l.all (fun x => decide (p x)) = true) : ∀ x ∈ l, p x :=
  fun x hx => of_decide_eq_true (List.all_eq_true.mp h x hx)

/-- Lift a nested Boolean `List.all` check to pairwise universal quantification over membership. -/
-- [helper]
theorem forall2_mem_of_all {α : Type*} {p : α → α → Prop} [∀ x y, Decidable (p x y)]
    (l : List α) (h : l.all (fun x => l.all (fun y => decide (p x y))) = true) :
    ∀ x ∈ l, ∀ y ∈ l, p x y :=
  fun x hx y hy => of_decide_eq_true (List.all_eq_true.mp (List.all_eq_true.mp h x hx) y hy)

/-- Exhaustive 3-way case split on `Fin 3`. -/
-- [helper]
theorem fin3_cases : ∀ i : Fin 3, i = 0 ∨ i = 1 ∨ i = 2 := by
  decide

/-- Exhaustive 4-way case split on `Fin 4`. -/
-- [helper]
theorem fin4_cases : ∀ i : Fin 4, i = 0 ∨ i = 1 ∨ i = 2 ∨ i = 3 := by
  decide

end Fin24
end Base
end Vibe
