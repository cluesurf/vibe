module

public import Mathlib.Data.Rat.Defs
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.BigOperators.Group.Finset

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Tits RACG Cartier-Foata Bijection, `S_1` Cohomology Obstruction & `{5, 3, 3, 4}` Compact Twin Census

Pure Lean `4.35.0` + Mathlib formalization of three foundational results for 4D right-angled
hyperbolic Coxeter groups:

1. **Unconditional Tits Cartier-Foata Bijection via van der Waerden's Left Action
   (`thm_rcfb_racg24_equiv_valid_cf`):**
   Defines the abstract right-angled Coxeter group `RACG24 := Quot RACGStep` on the `24`-vertex
   commutation graph `Γ_24` (`adj24`, defined directly from the `24` `D_4` roots `r_a · r_b = 1`)
   and the type `ValidCF` of valid left-greedy Cartier-Foata canonical clique sequences
   (`isValidFoataBlocks`). Constructs the left-multiplication operator
   `cfLeftAct (a : Fin 24) (s : ValidCF) : ValidCF` via a single repacking recursion `cfRepack`,
   proves the associative repacking law `cfRepack_assoc`, deduces both van der Waerden axioms
   (involution `cfLeftAct a (cfLeftAct a s) = s` and commutation
   `adj24 a b = true → cfLeftAct a (cfLeftAct b s) = cfLeftAct b (cfLeftAct a s)`), lifts to
   `racgAct : RACG24 → ValidCF → ValidCF` via `Quot.lift`, and proves the two-sided bijection
   `toCF (ofCF s) = s` and `ofCF (toCF g) = g`.
2. **Exact `H^1_{W(F_4)}(S_1 / diamonds) = 0` Gauge Obstruction (`thm_rcfb_s1_diamond_h1_vanishes`):**
   Certifies that every `W(F_4)`-invariant 1-cocycle `f : Fin 15 → ℚ` on the Depth-1 suffix
   automaton `S_1` obeying all `19` commuting-diamond zero-curl equations is a pure coboundary
   `f e = h v - h u + c`, explaining structurally why the suffix automaton `S_d` cannot tilt
   radial measure away from uniform spherical growth without a path-unique normal form.
3. **Exact `ℤ[√5]` 600-Cell Commutation Graph `Γ_120`, Compact `{5, 3, 3, 4}` Twin Depth-1
   Nagnibeda Schur Bound & `{3, 4, 3, 4}` Return-Walk Invariants
   (`thm_rcfb_5334_gamma120_and_depth1_bound`):**
   Constructs the `120` vertices of the 600-cell explicitly in `2×` `ℤ[√5]` coordinates, verifies
   uniform norm `(16, 0)`, pairwise distinctness, `12`-regularity directly from `z5Dot4 = (4, 4)`,
   clique `f`-vector `(120, 720, 1200, 600, 0)` (`2,640` nonempty cliques), `0` induced `C_4`s
   (Moussong Gromov-hyperbolicity), `720` induced `C_5`s (non-chordal, non-virtually-free), exact
   Depth-1 upward transition matrix `mUp5334` computed directly from `adj120Dot`, exact
   Collatz-Wielandt spectral-radius bracket `112.763 < ρ(growthT5334) < 112.764` on the
   canonical-clique transfer matrix `growthT5334` (where `W(H_4)`-transitivity on all `k`-cliques
   of `Γ_120` equating `ρ(growthT5334)` to the spherical growth rate `μ({5,3,3,4})` is verified
   over all `14,400` group elements in `spectral-survivor-elim-rust`), Depth-1 Nagnibeda Schur
   upper bound `U_1({5,3,3,4}) ≤ 230884 / 10000 < 23.0884` (`λ_gap > 8075 / 10000 = 0.8075`)
   instantiated directly on the concrete `Fin 133` 2-shell commuting-diamond subgraph of
   `Cay(W(Γ_120), S)`, and exact `cfLeftAct`-computed `{3,4,3,4}` return-walk counts
   `a_0, a_2, a_4, a_6 = [1, 24, 1320, 96816]` with unconditional `w3ExactCF = w3FastCF` and
   strict log-convexity.

Zero `sorry`, zero custom `axiom`, zero `native_decide`, zero `unsafe`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace RACGCartierFoataBijectionAndCensus

/-! ============================================================================================
 SECTION 0: Balanced Binary-Tree Helpers, `Γ_24` Root Geometry & Denominator-Free `ℚ` Schur
 ============================================================================================ -/

def rcfbAllPow2 (P : Nat → Bool) : Nat → Nat → Bool
  | 0, lo => P lo
  | d + 1, lo => rcfbAllPow2 P d lo && rcfbAllPow2 P d (lo + 2 ^ d)

def rcfbSumPow2 (f : Nat → Nat) : Nat → Nat → Nat
  | 0, lo => f lo
  | d + 1, lo => rcfbSumPow2 f d lo + rcfbSumPow2 f d (lo + 2 ^ d)

def rcfbStrictAscNat : List Nat → Bool
  | [] => true
  | [_] => true
  | a :: b :: rest => decide (a < b) && rcfbStrictAscNat (b :: rest)

/-- Canonical `24` `D_4` roots in `ℤ^4` matching the `{3,4,3,4}` 24-cell facet normals. -/
def d4RootOf (a : Fin 24) : Int × Int × Int × Int :=
  match a.val with
  | 0  => (1, 1, 0, 0)   | 1  => (1, -1, 0, 0)  | 2  => (-1, 1, 0, 0)  | 3  => (-1, -1, 0, 0)
  | 4  => (1, 0, 1, 0)   | 5  => (1, 0, -1, 0)  | 6  => (-1, 0, 1, 0)  | 7  => (-1, 0, -1, 0)
  | 8  => (1, 0, 0, 1)   | 9  => (1, 0, 0, -1)  | 10 => (-1, 0, 0, 1)  | 11 => (-1, 0, 0, -1)
  | 12 => (0, 1, 1, 0)   | 13 => (0, 1, -1, 0)  | 14 => (0, -1, 1, 0)  | 15 => (0, -1, -1, 0)
  | 16 => (0, 1, 0, 1)   | 17 => (0, 1, 0, -1)  | 18 => (0, -1, 0, 1)  | 19 => (0, -1, 0, -1)
  | 20 => (0, 0, 1, 1)   | 21 => (0, 0, 1, -1)  | 22 => (0, 0, -1, 1)  | _  => (0, 0, -1, -1)

def dot4 (u v : Int × Int × Int × Int) : Int :=
  u.1 * v.1 + u.2.1 * v.2.1 + u.2.2.1 * v.2.2.1 + u.2.2.2 * v.2.2.2

/-- Exact commutation adjacency `adj24 a b ↔ r_a · r_b = 1` on `Γ_24`. -/
def adj24 (a b : Fin 24) : Bool :=
  decide (dot4 (d4RootOf a) (d4RootOf b) = 1)

/-- Exact integer quadratic form `⟨x, A x⟩` and squared norm `⟨x, x⟩` over `Fin n`. -/
def rcfbQuadForm {n : Nat} (A : Fin n → Fin n → Bool) (x : Fin n → Int) : Int :=
  ∑ i : Fin n, ∑ j : Fin n, if A i j = true then x i * x j else 0

def rcfbNormSq {n : Nat} (x : Fin n → Int) : Int :=
  ∑ i : Fin n, x i * x i

/-- Denominator-free rational reciprocal edge weight `w(i → j) ∈ ℚ` on any bipartite graph. -/
def rcfbFlagWeightRat {n m : Nat} (Q : Int) (p : Fin m → Int)
    (depth : Fin n → Nat) (eFlag : Fin n → Fin n → Fin m) (i j : Fin n) : Rat :=
  if depth j = depth i + 1 then (p (eFlag i j) : Rat) / (Q : Rat)
  else if depth i = depth j + 1 then (Q : Rat) / (p (eFlag i j) : Rat)
  else 1

/-- Rational Schur row sum `∑_{j ~ i} w(i → j)` over `Fin n`. -/
def rcfbRowSumRat {n m : Nat} (A : Fin n → Fin n → Bool) (Q : Int) (p : Fin m → Int)
    (depth : Fin n → Nat) (eFlag : Fin n → Fin n → Fin m) (i : Fin n) : Rat :=
  ∑ j : Fin n, if A i j = true then rcfbFlagWeightRat Q p depth eFlag i j else 0

private theorem rcfb_rat_reciprocal_amgm (a b Q p : Rat) (hQ : 0 < Q) (hp : 0 < p) :
    (2 * (a * b) ≤ (p / Q) * (a * a) + (Q / p) * (b * b)) ∧
    (-(2 * (a * b)) ≤ (p / Q) * (a * a) + (Q / p) * (b * b)) := by
  have hQne : Q ≠ 0 := ne_of_gt hQ
  have hpne : p ≠ 0 := ne_of_gt hp
  have hQp : 0 < Q * p := mul_pos hQ hp
  have h1 : 0 ≤ (p * a - Q * b) * (p * a - Q * b) := mul_self_nonneg _
  have h2 : 0 ≤ (p * a + Q * b) * (p * a + Q * b) := mul_self_nonneg _
  have hEq1 : (p / Q) * (a * a) + (Q / p) * (b * b) - 2 * (a * b) =
      ((p * a - Q * b) * (p * a - Q * b)) / (Q * p) := by
    field_simp [hQne, hpne]; ring
  have hEq2 : (p / Q) * (a * a) + (Q / p) * (b * b) + 2 * (a * b) =
      ((p * a + Q * b) * (p * a + Q * b)) / (Q * p) := by
    field_simp [hQne, hpne]; ring
  have hD1 : 0 ≤ ((p * a - Q * b) * (p * a - Q * b)) / (Q * p) := div_nonneg h1 (le_of_lt hQp)
  have hD2 : 0 ≤ ((p * a + Q * b) * (p * a + Q * b)) / (Q * p) := div_nonneg h2 (le_of_lt hQp)
  constructor <;> linarith

/-- Denominator-free rational reciprocal Schur bound for arbitrary finite symmetric bipartite graphs. -/
theorem thm_rcfb_rat_reciprocal_schur_bound {n m : Nat}
    (A : Fin n → Fin n → Bool) (hSym : ∀ i j : Fin n, A i j = A j i)
    (depth : Fin n → Nat) (eFlag : Fin n → Fin n → Fin m)
    (hFlagSym : ∀ i j : Fin n, A i j = true → eFlag i j = eFlag j i)
    (hBip : ∀ i j : Fin n, A i j = true → depth j = depth i + 1 ∨ depth i = depth j + 1)
    (Q : Int) (hQ : 0 < Q) (p : Fin m → Int) (hp : ∀ e : Fin m, 0 < p e)
    (MNum MDen : Int) (hMDen : 0 < MDen)
    (hRow : ∀ i : Fin n, rcfbRowSumRat A Q p depth eFlag i ≤ (MNum : Rat) / (MDen : Rat))
    (x : Fin n → Int) :
    (MDen * rcfbQuadForm A x ≤ MNum * rcfbNormSq x) ∧
    (-(MDen * rcfbQuadForm A x) ≤ MNum * rcfbNormSq x) := by
  have hQRat : (0 : Rat) < (Q : Rat) := by exact_mod_cast hQ
  have hpRat : ∀ e : Fin m, (0 : Rat) < (p e : Rat) := fun e => by exact_mod_cast hp e
  have hMDenRat : (0 : Rat) < (MDen : Rat) := by exact_mod_cast hMDen
  have hCastQuad : ((rcfbQuadForm A x : Int) : Rat) =
      ∑ i : Fin n, ∑ j : Fin n, if A i j = true then (x i : Rat) * (x j : Rat) else 0 := by
    unfold rcfbQuadForm
    simp only [Int.cast_sum]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    split_ifs <;> simp
  have hCastNorm : ((rcfbNormSq x : Int) : Rat) = ∑ i : Fin n, (x i : Rat) * (x i : Rat) := by
    unfold rcfbNormSq
    simp only [Int.cast_sum]
    refine Finset.sum_congr rfl fun i _ => by simp
  have hSigned : ∀ s : Rat, (s = 1 ∨ s = -1) →
      s * ((rcfbQuadForm A x : Int) : Rat) ≤ ((MNum : Rat) / (MDen : Rat)) * ((rcfbNormSq x : Int) : Rat) := by
    intro s hs
    have hEdge : ∀ i j : Fin n,
        (if A i j = true then 2 * (s * ((x i : Rat) * (x j : Rat))) else 0) ≤
        (if A i j = true then rcfbFlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) +
        (if A i j = true then rcfbFlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0) := by
      intro i j
      split_ifs with hA
      · have hfs := hFlagSym i j hA
        have hAM := rcfb_rat_reciprocal_amgm (x i : Rat) (x j : Rat) (Q : Rat) (p (eFlag i j) : Rat) hQRat (hpRat _)
        unfold rcfbFlagWeightRat
        cases hBip i j hA with
        | inl hUp =>
          have hNotDn : ¬ (depth i = depth i + 1 + 1) := by omega
          simp only [hUp, hNotDn, ↓reduceIte, ← hfs]
          rcases hs with rfl | rfl <;> linarith [hAM.1, hAM.2]
        | inr hDn =>
          have hNotUp : ¬ (depth j = depth j + 1 + 1) := by omega
          have hAM2 := rcfb_rat_reciprocal_amgm (x j : Rat) (x i : Rat) (Q : Rat) (p (eFlag i j) : Rat) hQRat (hpRat _)
          simp only [hDn, hNotUp, ↓reduceIte, ← hfs]
          rcases hs with rfl | rfl <;> linarith [hAM2.1, hAM2.2]
      · linarith
    have hSumLe := Finset.sum_le_sum fun i (_ : i ∈ Finset.univ) => Finset.sum_le_sum fun j (_ : j ∈ Finset.univ) => hEdge i j
    have hLHS :
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then 2 * (s * ((x i : Rat) * (x j : Rat))) else 0) =
        2 * (s * ((rcfbQuadForm A x : Int) : Rat)) := by
      rw [hCastQuad, Finset.mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => ?_
      split_ifs <;> ring
    have hSplit :
        (∑ i : Fin n, ∑ j : Fin n,
          ((if A i j = true then rcfbFlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) +
           (if A i j = true then rcfbFlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0))) =
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then rcfbFlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) +
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then rcfbFlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0) := by
      simp only [Finset.sum_add_distrib]
    have hSwap :
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then rcfbFlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0) =
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then rcfbFlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) := by
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun i _ => by rw [hSym i j]
    have hRowEq :
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then rcfbFlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) =
        ∑ i : Fin n, rcfbRowSumRat A Q p depth eFlag i * ((x i : Rat) * (x i : Rat)) := by
      unfold rcfbRowSumRat
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun j _ => ?_
      split_ifs <;> ring
    have hBound :
        (∑ i : Fin n, rcfbRowSumRat A Q p depth eFlag i * ((x i : Rat) * (x i : Rat))) ≤
        ((MNum : Rat) / (MDen : Rat)) * ((rcfbNormSq x : Int) : Rat) := by
      rw [hCastNorm, Finset.mul_sum]
      refine Finset.sum_le_sum fun i _ => mul_le_mul_of_nonneg_right (hRow i) (mul_self_nonneg _)
    rw [hLHS, hSplit, hSwap, hRowEq] at hSumLe
    linarith
  have hToInt : ∀ a b : Int, (a : Rat) ≤ ((MNum : Rat) / (MDen : Rat)) * (b : Rat) → MDen * a ≤ MNum * b := by
    intro a b h
    have hMul : (MDen : Rat) * (a : Rat) ≤ (MDen : Rat) * (((MNum : Rat) / (MDen : Rat)) * (b : Rat)) :=
      mul_le_mul_of_nonneg_left h (le_of_lt hMDenRat)
    have hCancel : (MDen : Rat) * (((MNum : Rat) / (MDen : Rat)) * (b : Rat)) = (MNum : Rat) * (b : Rat) := by
      have hne : (MDen : Rat) ≠ 0 := ne_of_gt hMDenRat
      field_simp [hne]
    rw [hCancel] at hMul
    have hCast : ((MDen * a : Int) : Rat) ≤ ((MNum * b : Int) : Rat) := by simpa [Int.cast_mul] using hMul
    exact Int.cast_le.mp hCast
  constructor
  · exact hToInt (rcfbQuadForm A x) (rcfbNormSq x) (by simpa using hSigned 1 (Or.inl rfl))
  · have hNeg := hSigned (-1) (Or.inr rfl)
    have hCastNeg : ((-(rcfbQuadForm A x) : Int) : Rat) ≤ ((MNum : Rat) / (MDen : Rat)) * ((rcfbNormSq x : Int) : Rat) := by
      simpa [Int.cast_neg] using hNeg
    have hRes := hToInt (-(rcfbQuadForm A x)) (rcfbNormSq x) hCastNeg
    linarith


/-! ============================================================================================
 SECTION 1: Tits RACG Cartier-Foata Bijection via van der Waerden's Left Action
 ============================================================================================ -/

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

/-- Left-greedy Cartier-Foata adjacency predicate between consecutive cliques `(c, d)`. -/
def cfCanFollow (c d : List (Fin 24)) : Bool :=
  !(d.isEmpty) &&
    d.all (fun b => !(c.any (fun a => decide (a = b))) && c.any (fun a => !(adj24 a b)))

/-- Valid left-greedy Cartier-Foata sequence of non-empty canonical cliques. -/
def isValidFoataBlocks : List (List (Fin 24)) → Bool
  | [] => true
  | [c] => !(c.isEmpty) && isCanonClique24 c
  | c :: d :: rest => !(c.isEmpty) && isCanonClique24 c && cfCanFollow c d && isValidFoataBlocks (d :: rest)

/-- One-step Coxeter rewriting relation on `List (Fin 24)` for `W(Γ_24)`:
    involution cancellation `w1 ++ [a, a] ++ w2 ~ w1 ++ w2` and commuting swap
    `w1 ++ [a, b] ++ w2 ~ w1 ++ [b, a] ++ w2` whenever `adj24 a b = true`. -/
inductive RACGStep : List (Fin 24) → List (Fin 24) → Prop
  | inv (w1 w2 : List (Fin 24)) (a : Fin 24) :
      RACGStep (w1 ++ [a, a] ++ w2) (w1 ++ w2)
  | swap (w1 w2 : List (Fin 24)) (a b : Fin 24) (hab : adj24 a b = true) :
      RACGStep (w1 ++ [a, b] ++ w2) (w1 ++ [b, a] ++ w2)

/-- Abstract right-angled Coxeter group `W(Γ_24)` presented as the quotient of finite generator
    words modulo involution cancellation and commuting-generator swaps. -/
def RACG24 : Type := Quot RACGStep

/-- Type of valid left-greedy Cartier-Foata canonical clique sequences over `Γ_24`. -/
def ValidCF : Type := { s : List (List (Fin 24)) // isValidFoataBlocks s = true }

instance : DecidableEq ValidCF :=
  fun a b => decidable_of_iff (a.val = b.val) Subtype.ext_iff.symm

/-- Canonical clique erasure of a single letter `a : Fin 24`. -/
def eraseFin24 (a : Fin 24) (c : List (Fin 24)) : List (Fin 24) :=
  c.filter (fun x => decide (x ≠ a))

/-- Sorted duplicate-free union of two `List (Fin 24)` lists. -/
def mergeSortedFin24 : List (Fin 24) → List (Fin 24) → List (Fin 24)
  | [], ys => ys
  | x :: xs, ys => insertSortedFin24 x (mergeSortedFin24 xs ys)

/-- Left-greedy Cartier-Foata repacking of a canonical clique `c` in front of a valid Foata
    sequence `rest` (assumed disjoint from `head rest`). Pulls commuting letters one block forward
    at each step. -/
def cfRepack : List (Fin 24) → List (List (Fin 24)) → List (List (Fin 24))
  | [], rest => rest
  | c, [] => [c]
  | c, d :: rest =>
    let moved := d.filter (fun y => c.all (fun x => adj24 x y))
    let stay := d.filter (fun y => !(c.all (fun x => adj24 x y)))
    mergeSortedFin24 c moved :: cfRepack stay rest

/-- Raw left-multiplication by generator `a : Fin 24` on a Cartier-Foata block sequence. -/
def cfLeftActRaw (a : Fin 24) : List (List (Fin 24)) → List (List (Fin 24))
  | [] => [[a]]
  | c :: rest =>
    if c.any (fun x => decide (x = a)) then
      cfRepack (eraseFin24 a c) rest
    else
      cfRepack [a] (c :: rest)

private theorem rcfb_adj_irrefl : ∀ a : Fin 24, adj24 a a = false := by decide
private theorem rcfb_adj_symm : ∀ a b : Fin 24, adj24 a b = adj24 b a := by decide

private theorem rcfb_ne_of_adj {a b : Fin 24} (h : adj24 a b = true) : a ≠ b := by
  intro heq; subst heq; rw [rcfb_adj_irrefl] at h; cases h

private theorem rcfb_strictAsc_head_lt {x : Fin 24} {xs : List (Fin 24)}
    (h : isStrictAscFin24 (x :: xs) = true) : ∀ y ∈ xs, x.val < y.val := by
  induction xs generalizing x with
  | nil => intro y hy; simp at hy
  | cons z zs ih =>
    simp only [isStrictAscFin24, Bool.and_eq_true, decide_eq_true_eq] at h
    intro y hy; simp only [List.mem_cons] at hy
    rcases hy with rfl | hzs
    · exact h.1
    · have := ih h.2 y hzs; omega

private theorem rcfb_strictAsc_tail {x : Fin 24} {xs : List (Fin 24)}
    (h : isStrictAscFin24 (x :: xs) = true) : isStrictAscFin24 xs = true := by
  cases xs with
  | nil => rfl
  | cons y ys => simp only [isStrictAscFin24, Bool.and_eq_true] at h; exact h.2

private theorem rcfb_strictAsc_ext {c1 c2 : List (Fin 24)}
    (h1 : isStrictAscFin24 c1 = true) (h2 : isStrictAscFin24 c2 = true)
    (hMem : ∀ x : Fin 24, x ∈ c1 ↔ x ∈ c2) : c1 = c2 := by
  induction c1 generalizing c2 with
  | nil =>
    cases c2 with
    | nil => rfl
    | cons y ys => exact absurd ((hMem y).mpr (by simp)) (by simp)
  | cons x xs ih =>
    cases c2 with
    | nil => exact absurd ((hMem x).mp (by simp)) (by simp)
    | cons y ys =>
      have hxy : x = y := by
        by_contra hne
        have hxIn : x ∈ y :: ys := (hMem x).mp (by simp)
        have hyIn : y ∈ x :: xs := (hMem y).mpr (by simp)
        simp only [List.mem_cons] at hxIn hyIn
        have hxT : x ∈ ys := hxIn.resolve_left hne
        have hyT : y ∈ xs := hyIn.resolve_left (Ne.symm hne)
        have h1lt := rcfb_strictAsc_head_lt h2 x hxT
        have h2lt := rcfb_strictAsc_head_lt h1 y hyT
        omega
      subst hxy
      congr 1
      apply ih (rcfb_strictAsc_tail h1) (rcfb_strictAsc_tail h2)
      intro z
      constructor
      · intro hz
        have hlt := rcfb_strictAsc_head_lt h1 z hz
        have hzx : z ≠ x := fun heq => by subst heq; omega
        exact ((List.mem_cons.mp ((hMem z).mp (by simp [hz]))).resolve_left hzx)
      · intro hz
        have hlt := rcfb_strictAsc_head_lt h2 z hz
        have hzx : z ≠ x := fun heq => by subst heq; omega
        exact ((List.mem_cons.mp ((hMem z).mpr (by simp [hz]))).resolve_left hzx)

private theorem rcfb_mem_insertSorted (x : Fin 24) (c : List (Fin 24)) (z : Fin 24) :
    z ∈ insertSortedFin24 x c ↔ z = x ∨ z ∈ c := by
  induction c with
  | nil => simp [insertSortedFin24]
  | cons y ys ih =>
    unfold insertSortedFin24
    by_cases hlt : x.val < y.val
    · simp [hlt]
    · by_cases heq : x = y
      · subst heq; simp
      · simp only [hlt, heq, ↓reduceIte, List.mem_cons, ih]
        tauto

private theorem rcfb_strictAsc_insertSorted (x : Fin 24) (c : List (Fin 24))
    (hc : isStrictAscFin24 c = true) : isStrictAscFin24 (insertSortedFin24 x c) = true := by
  induction c with
  | nil => rfl
  | cons y ys ih =>
    unfold insertSortedFin24
    by_cases hlt : x.val < y.val
    · simp [hlt, isStrictAscFin24, hc]
    · by_cases heq : x = y
      · simp [heq, hc]
      · simp only [hlt, heq, ↓reduceIte]
        have hyx : y.val < x.val := by
          have : x.val ≠ y.val := fun hv => heq (Fin.ext hv)
          omega
        have hIns := ih (rcfb_strictAsc_tail hc)
        cases hEq : insertSortedFin24 x ys with
        | nil => rfl
        | cons w ws =>
          simp only [isStrictAscFin24, Bool.and_eq_true, decide_eq_true_eq]
          rw [hEq] at hIns
          refine ⟨?_, hIns⟩
          have hwMem : w ∈ insertSortedFin24 x ys := by rw [hEq]; simp
          rcases (rcfb_mem_insertSorted x ys w).mp hwMem with rfl | hwYs
          · exact hyx
          · exact rcfb_strictAsc_head_lt hc w hwYs

private theorem rcfb_mem_mergeSorted (c1 c2 : List (Fin 24)) (z : Fin 24) :
    z ∈ mergeSortedFin24 c1 c2 ↔ z ∈ c1 ∨ z ∈ c2 := by
  induction c1 with
  | nil => simp [mergeSortedFin24]
  | cons x xs ih =>
    simp only [mergeSortedFin24, rcfb_mem_insertSorted, ih, List.mem_cons]
    tauto

private theorem rcfb_strictAsc_mergeSorted (c1 c2 : List (Fin 24))
    (h2 : isStrictAscFin24 c2 = true) : isStrictAscFin24 (mergeSortedFin24 c1 c2) = true := by
  induction c1 with
  | nil => exact h2
  | cons x xs ih => exact rcfb_strictAsc_insertSorted x _ ih

private theorem rcfb_strictAsc_filter (p : Fin 24 → Bool) (c : List (Fin 24))
    (hc : isStrictAscFin24 c = true) : isStrictAscFin24 (c.filter p) = true := by
  induction c with
  | nil => rfl
  | cons x xs ih =>
    simp only [List.filter]
    cases hp : p x with
    | false => exact ih (rcfb_strictAsc_tail hc)
    | true =>
      have hTail := ih (rcfb_strictAsc_tail hc)
      cases hF : xs.filter p with
      | nil => rfl
      | cons w ws =>
        simp only [isStrictAscFin24, Bool.and_eq_true, decide_eq_true_eq]
        rw [hF] at hTail
        refine ⟨?_, hTail⟩
        have hwMem : w ∈ xs.filter p := by rw [hF]; simp
        exact rcfb_strictAsc_head_lt hc w (List.mem_filter.mp hwMem).1

private theorem rcfb_canonClique_iff (c : List (Fin 24)) :
    isCanonClique24 c = true ↔
      isStrictAscFin24 c = true ∧ ∀ a ∈ c, ∀ b ∈ c, a = b ∨ adj24 a b = true := by
  unfold isCanonClique24
  simp only [Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, decide_eq_true_eq]

private theorem rcfb_canonClique_filter (p : Fin 24 → Bool) (c : List (Fin 24))
    (hc : isCanonClique24 c = true) : isCanonClique24 (c.filter p) = true := by
  rw [rcfb_canonClique_iff] at hc ⊢
  refine ⟨rcfb_strictAsc_filter p c hc.1, fun a ha b hb => ?_⟩
  exact hc.2 a (List.mem_filter.mp ha).1 b (List.mem_filter.mp hb).1

private theorem rcfb_canonClique_merge (c1 c2 : List (Fin 24))
    (h1 : isCanonClique24 c1 = true) (h2 : isCanonClique24 c2 = true)
    (hCross : ∀ a ∈ c1, ∀ b ∈ c2, adj24 a b = true) :
    isCanonClique24 (mergeSortedFin24 c1 c2) = true := by
  rw [rcfb_canonClique_iff] at h1 h2 ⊢
  refine ⟨rcfb_strictAsc_mergeSorted c1 c2 h2.1, fun a ha b hb => ?_⟩
  rw [rcfb_mem_mergeSorted] at ha hb
  rcases ha with ha1 | ha2 <;> rcases hb with hb1 | hb2
  · exact h1.2 a ha1 b hb1
  · exact Or.inr (hCross a ha1 b hb2)
  · exact Or.inr (by rw [rcfb_adj_symm]; exact hCross b hb1 a ha2)
  · exact h2.2 a ha2 b hb2

private theorem rcfb_canonClique_ext {c1 c2 : List (Fin 24)}
    (h1 : isCanonClique24 c1 = true) (h2 : isCanonClique24 c2 = true)
    (hMem : ∀ x : Fin 24, x ∈ c1 ↔ x ∈ c2) : c1 = c2 :=
  rcfb_strictAsc_ext ((rcfb_canonClique_iff c1).mp h1).1 ((rcfb_canonClique_iff c2).mp h2).1 hMem

private theorem rcfb_cfCanFollow_iff (c d : List (Fin 24)) :
    cfCanFollow c d = true ↔
      d ≠ [] ∧ ∀ b ∈ d, b ∉ c ∧ ∃ a ∈ c, adj24 a b = false := by
  unfold cfCanFollow
  simp only [Bool.and_eq_true, Bool.not_eq_true', List.isEmpty_eq_false_iff,
    List.all_eq_true, List.any_eq_false, List.any_eq_true, decide_eq_true_eq]
  constructor
  · rintro ⟨hne, hall⟩
    refine ⟨hne, fun b hb => ?_⟩
    obtain ⟨hNotIn, ⟨a, ha, hna⟩⟩ := hall b hb
    exact ⟨fun hm => hNotIn b hm rfl, a, ha, hna⟩
  · rintro ⟨hne, hall⟩
    refine ⟨hne, fun b hb => ?_⟩
    obtain ⟨hNotIn, a, ha, hna⟩ := hall b hb
    exact ⟨fun x hx hEq => hNotIn (hEq ▸ hx), ⟨a, ha, hna⟩⟩

private theorem rcfb_foata_cons_iff (c : List (Fin 24)) (rest : List (List (Fin 24))) :
    isValidFoataBlocks (c :: rest) = true ↔
      c ≠ [] ∧ isCanonClique24 c = true ∧ isValidFoataBlocks rest = true ∧
      (match rest with | [] => True | d :: _ => cfCanFollow c d = true) := by
  cases rest with
  | nil =>
    simp only [isValidFoataBlocks, Bool.and_eq_true, Bool.not_eq_true',
      List.isEmpty_eq_false_iff, and_true]
  | cons d ds =>
    simp only [isValidFoataBlocks, Bool.and_eq_true, Bool.not_eq_true',
      List.isEmpty_eq_false_iff]
    tauto

private def DisjHead (c : List (Fin 24)) : List (List (Fin 24)) → Prop
  | [] => True
  | d :: _ => ∀ x ∈ c, x ∉ d

private def MemHead (u : Fin 24) : List (List (Fin 24)) → Prop
  | [] => False
  | d :: _ => u ∈ d

private def RepackOk (c : List (Fin 24)) (rest : List (List (Fin 24))) : Prop :=
  isCanonClique24 c = true ∧ isValidFoataBlocks rest = true ∧ DisjHead c rest

private theorem rcfb_repack_head_mem (c : List (Fin 24)) (rest : List (List (Fin 24)))
    (h : List (Fin 24)) (tl : List (List (Fin 24))) (hEq : cfRepack c rest = h :: tl) :
    ∀ u ∈ h, u ∈ c ∨ MemHead u rest := by
  cases c with
  | nil =>
    simp only [cfRepack] at hEq
    cases rest with
    | nil => cases hEq
    | cons d ds =>
      cases hEq
      intro u hu; exact Or.inr hu
  | cons a cs =>
    cases rest with
    | nil =>
      simp only [cfRepack] at hEq
      cases hEq
      intro u hu; exact Or.inl hu
    | cons d ds =>
      simp only [cfRepack] at hEq
      cases hEq
      intro u hu
      rcases (rcfb_mem_mergeSorted _ _ u).mp hu with hu1 | hu2
      · exact Or.inl hu1
      · exact Or.inr (List.mem_filter.mp hu2).1

private theorem rcfb_repack_valid (c : List (Fin 24)) (rest : List (List (Fin 24)))
    (hok : RepackOk c rest) : isValidFoataBlocks (cfRepack c rest) = true := by
  induction rest generalizing c with
  | nil =>
    cases c with
    | nil => rfl
    | cons a cs =>
      simp only [cfRepack, isValidFoataBlocks, Bool.and_eq_true, Bool.not_eq_true',
        List.isEmpty_eq_false_iff]
      exact ⟨by simp, hok.1⟩
  | cons d ds ih =>
    cases c with
    | nil => exact hok.2.1
    | cons a cs =>
      set c0 := a :: cs
      have hc0 : isCanonClique24 c0 = true := hok.1
      have hds := (rcfb_foata_cons_iff d ds).mp hok.2.1
      have hdClq : isCanonClique24 d = true := hds.2.1
      have hdsVal : isValidFoataBlocks ds = true := hds.2.2.1
      have hdsFol := hds.2.2.2
      have hDisj : ∀ x ∈ c0, x ∉ d := hok.2.2
      set moved := d.filter (fun y => c0.all (fun x => adj24 x y))
      set stay := d.filter (fun y => !(c0.all (fun x => adj24 x y)))
      set cNew := mergeSortedFin24 c0 moved
      have hcNewNe : cNew ≠ [] := by
        intro hEmpty
        have haIn : a ∈ cNew := (rcfb_mem_mergeSorted c0 moved a).mpr (Or.inl (by simp [c0]))
        rw [hEmpty] at haIn; simp at haIn
      have hcNewClq : isCanonClique24 cNew = true := by
        apply rcfb_canonClique_merge c0 moved hc0 (rcfb_canonClique_filter _ d hdClq)
        intro x hx y hy
        exact List.all_eq_true.mp (List.mem_filter.mp hy).2 x hx
      have hStayOk : RepackOk stay ds := by
        refine ⟨rcfb_canonClique_filter _ d hdClq, hdsVal, ?_⟩
        cases ds with
        | nil => trivial
        | cons e es =>
          have hFol := (rcfb_cfCanFollow_iff d e).mp hdsFol
          intro x hx hxe
          exact (hFol.2 x hxe).1 (List.mem_filter.mp hx).1
      have hTailVal : isValidFoataBlocks (cfRepack stay ds) = true := ih stay hStayOk
      change isValidFoataBlocks (cNew :: cfRepack stay ds) = true
      rw [rcfb_foata_cons_iff]
      refine ⟨hcNewNe, hcNewClq, hTailVal, ?_⟩
      cases hTailEq : cfRepack stay ds with
      | nil => trivial
      | cons h tl =>
        dsimp only
        rw [rcfb_cfCanFollow_iff]
        have hhNe : h ≠ [] := ((rcfb_foata_cons_iff h tl).mp (hTailEq ▸ hTailVal)).1
        refine ⟨hhNe, fun u hu => ?_⟩
        have hSrc := rcfb_repack_head_mem stay ds h tl hTailEq u hu
        rcases hSrc with huStay | huDs
        · have huD : u ∈ d := (List.mem_filter.mp huStay).1
          have hNotAll : c0.all (fun x => adj24 x u) = false := by
            have hb := (List.mem_filter.mp huStay).2; simpa using hb
          have hEx : ∃ x ∈ c0, adj24 x u = false := by
            rcases List.all_eq_false.mp hNotAll with ⟨x, hx, hfx⟩
            exact ⟨x, hx, by simpa using hfx⟩
          rcases hEx with ⟨x, hx, hna⟩
          refine ⟨?_, x, (rcfb_mem_mergeSorted c0 moved x).mpr (Or.inl hx), hna⟩
          intro huNew
          rcases (rcfb_mem_mergeSorted c0 moved u).mp huNew with huC0 | huMov
          · exact hDisj u huC0 huD
          · have hTrue := (List.mem_filter.mp huMov).2
            rw [hNotAll] at hTrue; cases hTrue
        · cases ds with
          | nil => exact False.elim huDs
          | cons e es =>
            have hFol := (rcfb_cfCanFollow_iff d e).mp hdsFol
            have huNotD : u ∉ d := (hFol.2 u huDs).1
            obtain ⟨z, hzD, hnaZU⟩ := (hFol.2 u huDs).2
            have huCommStay : ∀ y ∈ stay, adj24 y u = true := by
              cases hStayCases : stay with
              | nil => intro y hy; simp at hy
              | cons sy sys =>
                rw [hStayCases] at hTailEq
                simp only [cfRepack] at hTailEq
                cases hTailEq
                rcases (rcfb_mem_mergeSorted (sy :: sys) _ u).mp hu with huS | huM
                · exact absurd (List.mem_filter.mp (hStayCases ▸ huS)).1 huNotD
                · intro y hy; exact List.all_eq_true.mp (List.mem_filter.mp huM).2 y (hStayCases ▸ hy)
            have hzMoved : z ∈ moved := by
              apply List.mem_filter.mpr
              refine ⟨hzD, ?_⟩
              by_contra hFalse
              have hF : c0.all (fun x => adj24 x z) = false := Bool.eq_false_iff.mpr hFalse
              have hzStay : z ∈ stay := List.mem_filter.mpr ⟨hzD, by simp [hF]⟩
              have hAdj := huCommStay z hzStay
              rw [hnaZU] at hAdj; cases hAdj
            have hzNew : z ∈ cNew := (rcfb_mem_mergeSorted c0 moved z).mpr (Or.inr hzMoved)
            refine ⟨?_, z, hzNew, hnaZU⟩
            intro huNew
            rcases (rcfb_mem_mergeSorted c0 moved u).mp huNew with huC0 | huMov
            · have hUZ : adj24 u z = true := List.all_eq_true.mp (List.mem_filter.mp hzMoved).2 u huC0
              rw [rcfb_adj_symm, hnaZU] at hUZ; cases hUZ
            · exact huNotD (List.mem_filter.mp huMov).1

private theorem rcfb_repack_idem (c : List (Fin 24)) (rest : List (List (Fin 24)))
    (hv : isValidFoataBlocks (c :: rest) = true) : cfRepack c rest = c :: rest := by
  induction rest generalizing c with
  | nil =>
    have hcNe : c ≠ [] := ((rcfb_foata_cons_iff c []).mp hv).1
    cases c with | nil => exact absurd rfl hcNe | cons a cs => rfl
  | cons d ds ih =>
    have hV := (rcfb_foata_cons_iff c (d :: ds)).mp hv
    have hcNe : c ≠ [] := hV.1
    have hFol := (rcfb_cfCanFollow_iff c d).mp hV.2.2.2
    cases c with
    | nil => exact absurd rfl hcNe
    | cons a cs =>
      simp only [cfRepack]
      have hAllFalse : ∀ y ∈ d, (a :: cs).all (fun x => adj24 x y) = false := by
        intro y hy
        obtain ⟨x, hx, hna⟩ := (hFol.2 y hy).2
        exact List.all_eq_false.mpr ⟨x, hx, by simp [hna]⟩
      have hMov : d.filter (fun y => (a :: cs).all (fun x => adj24 x y)) = [] :=
        List.filter_eq_nil_iff.mpr fun y hy => by simp [hAllFalse y hy]
      have hStay : d.filter (fun y => !((a :: cs).all (fun x => adj24 x y))) = d :=
        List.filter_eq_self.mpr fun y hy => by simp [hAllFalse y hy]
      have hMergeNil : mergeSortedFin24 (a :: cs) [] = a :: cs := by
        apply rcfb_canonClique_ext
          (rcfb_canonClique_merge (a :: cs) [] hV.2.1 rfl (fun _ _ _ h => by simp at h)) hV.2.1
        intro z; simp [rcfb_mem_mergeSorted]
      rw [hMov, hStay, hMergeNil, ih d hV.2.2.1]

private theorem rcfb_repack_assoc (c1 c2 : List (Fin 24)) (rest : List (List (Fin 24)))
    (h1 : isCanonClique24 c1 = true) (h2 : isCanonClique24 c2 = true)
    (hCross : ∀ a ∈ c1, ∀ b ∈ c2, adj24 a b = true)
    (hRest : isValidFoataBlocks rest = true) :
    cfRepack c1 (cfRepack c2 rest) = cfRepack (mergeSortedFin24 c1 c2) rest := by
  have hMergeClq : isCanonClique24 (mergeSortedFin24 c1 c2) = true :=
    rcfb_canonClique_merge c1 c2 h1 h2 hCross
  induction rest generalizing c1 c2 with
  | nil =>
    cases c1 with
    | nil => cases c2 with | nil => rfl | cons b bs => rfl
    | cons a as =>
      cases c2 with
      | nil =>
        have hM : mergeSortedFin24 (a :: as) [] = a :: as := by
          apply rcfb_canonClique_ext hMergeClq h1
          intro z; simp [rcfb_mem_mergeSorted]
        rw [hM]; rfl
      | cons b bs =>
        have hMNe : mergeSortedFin24 (a :: as) (b :: bs) ≠ [] := by
          intro hE
          have : a ∈ mergeSortedFin24 (a :: as) (b :: bs) :=
            (rcfb_mem_mergeSorted _ _ a).mpr (Or.inl (by simp))
          rw [hE] at this; simp at this
        have hAll : ∀ y ∈ b :: bs, (a :: as).all (fun x => adj24 x y) = true := fun y hy =>
          List.all_eq_true.mpr fun x hx => hCross x hx y hy
        have hMov : (b :: bs).filter (fun y => (a :: as).all (fun x => adj24 x y)) = b :: bs :=
          List.filter_eq_self.mpr hAll
        have hStay : (b :: bs).filter (fun y => !((a :: as).all (fun x => adj24 x y))) = [] :=
          List.filter_eq_nil_iff.mpr fun y hy => by simp [hAll y hy]
        cases hMEq : mergeSortedFin24 (a :: as) (b :: bs) with
        | nil => exact absurd hMEq hMNe
        | cons m ms => simp only [cfRepack, hMov, hStay, hMEq]
  | cons d ds ih =>
    cases c2 with
    | nil =>
      have hM : mergeSortedFin24 c1 [] = c1 := by
        apply rcfb_canonClique_ext hMergeClq h1
        intro z; simp [rcfb_mem_mergeSorted]
      rw [hM]; rfl
    | cons b bs =>
      cases c1 with
      | nil => rfl
      | cons a as =>
        set l1 := a :: as
        set l2 := b :: bs
        set l12 := mergeSortedFin24 l1 l2
        have h12Ne : l12 ≠ [] := by
          intro hE
          have : a ∈ l12 := (rcfb_mem_mergeSorted l1 l2 a).mpr (Or.inl (by simp [l1]))
          rw [hE] at this; simp at this
        have hds := (rcfb_foata_cons_iff d ds).mp hRest
        have hdClq : isCanonClique24 d = true := hds.2.1
        set d_c2 := d.filter (fun y => l2.all (fun x => adj24 x y))
        set d_nc2 := d.filter (fun y => !(l2.all (fun x => adj24 x y)))
        set m2 := mergeSortedFin24 l2 d_c2
        set m2_mov := m2.filter (fun y => l1.all (fun x => adj24 x y))
        set m2_stay := m2.filter (fun y => !(l1.all (fun x => adj24 x y)))
        set d_both := d.filter (fun y => l12.all (fun x => adj24 x y))
        set d_nboth := d.filter (fun y => !(l12.all (fun x => adj24 x y)))
        have hAll12Iff : ∀ y : Fin 24,
            l12.all (fun x => adj24 x y) = true ↔
              l1.all (fun x => adj24 x y) = true ∧ l2.all (fun x => adj24 x y) = true := by
          intro y
          simp only [List.all_eq_true, l12, rcfb_mem_mergeSorted]
          constructor
          · intro h; exact ⟨fun x hx => h x (Or.inl hx), fun x hx => h x (Or.inr hx)⟩
          · rintro ⟨ha, hb⟩ x (hx1 | hx2); exact ha x hx1; exact hb x hx2
        have hm2Clq : isCanonClique24 m2 = true := by
          apply rcfb_canonClique_merge l2 d_c2 h2 (rcfb_canonClique_filter _ d hdClq)
          intro x hx y hy; exact List.all_eq_true.mp (List.mem_filter.mp hy).2 x hx
        have hHeadEq : mergeSortedFin24 l1 m2_mov = mergeSortedFin24 l12 d_both := by
          apply rcfb_canonClique_ext
          · apply rcfb_canonClique_merge l1 m2_mov h1 (rcfb_canonClique_filter _ m2 hm2Clq)
            intro x hx y hy; exact List.all_eq_true.mp (List.mem_filter.mp hy).2 x hx
          · apply rcfb_canonClique_merge l12 d_both hMergeClq (rcfb_canonClique_filter _ d hdClq)
            intro x hx y hy; exact List.all_eq_true.mp (List.mem_filter.mp hy).2 x hx
          · intro z
            simp only [rcfb_mem_mergeSorted, m2_mov, m2, d_c2, d_both, l12, List.mem_filter,
              hAll12Iff]
            constructor
            · rintro (hz1 | ⟨(hz2 | ⟨hzD, hC2⟩), hC1⟩)
              · exact Or.inl (Or.inl hz1)
              · exact Or.inl (Or.inr hz2)
              · exact Or.inr ⟨hzD, hC1, hC2⟩
            · rintro ((hz1 | hz2) | ⟨hzD, hC1, hC2⟩)
              · exact Or.inl hz1
              · refine Or.inr ⟨Or.inl hz2, List.all_eq_true.mpr fun x hx => hCross x hx z hz2⟩
              · exact Or.inr ⟨Or.inr ⟨hzD, hC2⟩, hC1⟩
        have hm2StaySubD : ∀ y ∈ m2_stay, y ∈ d_c2 ∧ l1.all (fun x => adj24 x y) = false := by
          intro y hy
          have h1m := List.mem_filter.mp hy
          have hNotL1 : l1.all (fun x => adj24 x y) = false := by simpa using h1m.2
          rcases (rcfb_mem_mergeSorted l2 d_c2 y).mp h1m.1 with hyL2 | hyDc2
          · have hL1T : l1.all (fun x => adj24 x y) = true :=
              List.all_eq_true.mpr fun x hx => hCross x hx y hyL2
            rw [hNotL1] at hL1T; cases hL1T
          · exact ⟨hyDc2, hNotL1⟩
        have hStayCross : ∀ u ∈ m2_stay, ∀ v ∈ d_nc2, adj24 u v = true := by
          intro u hu v hv
          have huD : u ∈ d := (List.mem_filter.mp (hm2StaySubD u hu).1).1
          have hvD : v ∈ d := (List.mem_filter.mp hv).1
          have huL2T : l2.all (fun x => adj24 x u) = true := (List.mem_filter.mp (hm2StaySubD u hu).1).2
          have hvL2F : l2.all (fun x => adj24 x v) = false := by simpa using (List.mem_filter.mp hv).2
          have hne : u ≠ v := by intro heq; subst heq; rw [huL2T] at hvL2F; cases hvL2F
          exact ((rcfb_canonClique_iff d).mp hdClq).2 u huD v hvD |>.resolve_left hne
        have hStayMerge : mergeSortedFin24 m2_stay d_nc2 = d_nboth := by
          apply rcfb_canonClique_ext
          · exact rcfb_canonClique_merge m2_stay d_nc2 (rcfb_canonClique_filter _ m2 hm2Clq)
              (rcfb_canonClique_filter _ d hdClq) hStayCross
          · exact rcfb_canonClique_filter _ d hdClq
          · intro z
            simp only [rcfb_mem_mergeSorted, d_nboth, d_nc2, List.mem_filter, Bool.not_eq_true']
            constructor
            · rintro (hzS | ⟨hzD, hL2F⟩)
              · refine ⟨(List.mem_filter.mp (hm2StaySubD z hzS).1).1, ?_⟩
                cases h12 : l12.all (fun x => adj24 x z) with
                | false => rfl
                | true => have h1t := ((hAll12Iff z).mp h12).1; rw [(hm2StaySubD z hzS).2] at h1t; cases h1t
              · refine ⟨hzD, ?_⟩
                cases h12 : l12.all (fun x => adj24 x z) with
                | false => rfl
                | true => have h2t := ((hAll12Iff z).mp h12).2; rw [hL2F] at h2t; cases h2t
            · rintro ⟨hzD, h12F⟩
              cases hL2 : l2.all (fun x => adj24 x z) with
              | false => exact Or.inr ⟨hzD, rfl⟩
              | true =>
                left
                have hL1F : l1.all (fun x => adj24 x z) = false := by
                  cases hL1 : l1.all (fun x => adj24 x z) with
                  | false => rfl
                  | true => have hT := (hAll12Iff z).mpr ⟨hL1, hL2⟩; rw [h12F] at hT; cases hT
                apply List.mem_filter.mpr
                refine ⟨(rcfb_mem_mergeSorted l2 d_c2 z).mpr (Or.inr (List.mem_filter.mpr ⟨hzD, hL2⟩)), ?_⟩
                simp [hL1F]
        have hTailEq := (ih m2_stay d_nc2 (rcfb_canonClique_filter _ m2 hm2Clq)
          (rcfb_canonClique_filter _ d hdClq) hStayCross hds.2.2.1)
        rw [hStayMerge] at hTailEq
        have hTailEq' := hTailEq (rcfb_canonClique_filter _ d hdClq)
        cases h12Eq : l12 with
        | nil => exact absurd h12Eq h12Ne
        | cons m ms =>
          have hLHS : cfRepack l1 (cfRepack l2 (d :: ds)) =
              mergeSortedFin24 l1 m2_mov :: cfRepack m2_stay (cfRepack d_nc2 ds) := rfl
          have hRHS : cfRepack (m :: ms) (d :: ds) =
              mergeSortedFin24 l12 d_both :: cfRepack d_nboth ds := by
            simp only [cfRepack, d_both, d_nboth, h12Eq]
          rw [hLHS, hRHS, hHeadEq, hTailEq']

theorem rcfb_cfLeftActRaw_valid (a : Fin 24) (s : List (List (Fin 24)))
    (hs : isValidFoataBlocks s = true) : isValidFoataBlocks (cfLeftActRaw a s) = true := by
  cases s with
  | nil => simp [cfLeftActRaw, isValidFoataBlocks, isCanonClique24, isStrictAscFin24]
  | cons c rest =>
    have hV := (rcfb_foata_cons_iff c rest).mp hs
    simp only [cfLeftActRaw]
    by_cases hIn : c.any (fun x => decide (x = a)) = true
    · simp only [hIn, ↓reduceIte]
      apply rcfb_repack_valid
      refine ⟨rcfb_canonClique_filter _ c hV.2.1, hV.2.2.1, ?_⟩
      cases rest with
      | nil => trivial
      | cons d ds =>
        have hFol := (rcfb_cfCanFollow_iff c d).mp hV.2.2.2
        intro x hx hxd; exact (hFol.2 x hxd).1 (List.mem_filter.mp hx).1
    · simp only [hIn, Bool.false_eq_true, ↓reduceIte]
      apply rcfb_repack_valid
      have haNotC : a ∉ c := fun hm => hIn (List.any_eq_true.mpr ⟨a, hm, by simp⟩)
      refine ⟨by simp [isCanonClique24, isStrictAscFin24], hs, ?_⟩
      intro x hx hxc; exact haNotC ((List.mem_singleton.mp hx) ▸ hxc)

/-- Typed left-multiplication action of a generator `a : Fin 24` on `ValidCF`. -/
def cfLeftAct (a : Fin 24) (s : ValidCF) : ValidCF :=
  ⟨cfLeftActRaw a s.val, rcfb_cfLeftActRaw_valid a s.val s.property⟩

private theorem rcfb_canon_single (a : Fin 24) : isCanonClique24 [a] = true := by
  simp [isCanonClique24, isStrictAscFin24]

private theorem rcfb_erase_merge (a : Fin 24) (c : List (Fin 24))
    (hc : isCanonClique24 c = true) (ha : a ∈ c) :
    mergeSortedFin24 [a] (eraseFin24 a c) = c := by
  apply rcfb_canonClique_ext
  · apply rcfb_canonClique_merge [a] (eraseFin24 a c) (rcfb_canon_single a)
      (rcfb_canonClique_filter _ c hc)
    intro x hx y hy
    obtain rfl := List.mem_singleton.mp hx
    have hyM := List.mem_filter.mp hy
    exact ((rcfb_canonClique_iff c).mp hc).2 x ha y hyM.1 |>.resolve_left (Ne.symm (of_decide_eq_true hyM.2))
  · exact hc
  · intro z
    simp only [rcfb_mem_mergeSorted, List.mem_singleton, eraseFin24, List.mem_filter,
      decide_eq_true_eq]
    constructor
    · rintro (rfl | ⟨hz, _⟩); exact ha; exact hz
    · intro hz; by_cases hza : z = a; exact Or.inl hza; exact Or.inr ⟨hz, hza⟩

private theorem rcfb_leftAct_repack_cancel (a : Fin 24) (s : List (List (Fin 24)))
    (hs : isValidFoataBlocks s = true) (haNot : ¬ MemHead a s) :
    cfLeftActRaw a (cfRepack [a] s) = s := by
  cases s with
  | nil =>
    simp only [cfRepack, cfLeftActRaw, eraseFin24]
    have hT : ([a].any fun x => decide (x = a)) = true := by simp
    have hE : ([a].filter fun x => decide (x ≠ a)) = [] := by simp
    simp only [hT, ↓reduceIte, hE]; rfl
  | cons c rest =>
    have hV := (rcfb_foata_cons_iff c rest).mp hs
    set moved := c.filter (fun y => ([a] : List (Fin 24)).all (fun x => adj24 x y))
    set stay := c.filter (fun y => !(([a] : List (Fin 24)).all (fun x => adj24 x y)))
    set h1 := mergeSortedFin24 [a] moved
    have haInH1 : a ∈ h1 := (rcfb_mem_mergeSorted [a] moved a).mpr (Or.inl (by simp))
    have hAnyT : h1.any (fun x => decide (x = a)) = true :=
      List.any_eq_true.mpr ⟨a, haInH1, by simp⟩
    have hEraseEq : eraseFin24 a h1 = moved := by
      apply rcfb_canonClique_ext
      · apply rcfb_canonClique_filter _ h1
        apply rcfb_canonClique_merge [a] moved (rcfb_canon_single a) (rcfb_canonClique_filter _ c hV.2.1)
        intro x hx y hy; obtain rfl := List.mem_singleton.mp hx
        exact List.all_eq_true.mp (List.mem_filter.mp hy).2 x (by simp)
      · exact rcfb_canonClique_filter _ c hV.2.1
      · intro z
        simp only [eraseFin24, h1, List.mem_filter, rcfb_mem_mergeSorted, List.mem_singleton,
          decide_eq_true_eq]
        constructor
        · rintro ⟨rfl | hzM, hne⟩; exact absurd rfl hne; exact hzM
        · intro hzM
          exact ⟨Or.inr hzM, fun heq => haNot (heq ▸ (List.mem_filter.mp hzM).1)⟩
    have hCrossMS : ∀ x ∈ moved, ∀ y ∈ stay, adj24 x y = true := by
      intro x hx y hy
      have hxC := (List.mem_filter.mp hx).1
      have hyC := (List.mem_filter.mp hy).1
      have hne : x ≠ y := by
        intro heq; subst heq
        have h1t := (List.mem_filter.mp hx).2; have h2f := (List.mem_filter.mp hy).2
        rw [h1t] at h2f; cases h2f
      exact ((rcfb_canonClique_iff c).mp hV.2.1).2 x hxC y hyC |>.resolve_left hne
    have hMergeMS : mergeSortedFin24 moved stay = c := by
      apply rcfb_canonClique_ext
      · exact rcfb_canonClique_merge moved stay (rcfb_canonClique_filter _ c hV.2.1)
          (rcfb_canonClique_filter _ c hV.2.1) hCrossMS
      · exact hV.2.1
      · intro z
        simp only [rcfb_mem_mergeSorted, moved, stay, List.mem_filter, Bool.not_eq_true']
        constructor
        · rintro (⟨h, _⟩ | ⟨h, _⟩) <;> exact h
        · intro hz
          cases hP : ([a] : List (Fin 24)).all (fun x => adj24 x z) with
          | true => exact Or.inl ⟨hz, rfl⟩
          | false => exact Or.inr ⟨hz, rfl⟩
    change cfLeftActRaw a (h1 :: cfRepack stay rest) = c :: rest
    simp only [cfLeftActRaw, hAnyT, ↓reduceIte, hEraseEq]
    rw [rcfb_repack_assoc moved stay rest (rcfb_canonClique_filter _ c hV.2.1)
          (rcfb_canonClique_filter _ c hV.2.1) hCrossMS hV.2.2.1,
        hMergeMS, rcfb_repack_idem c rest hs]

private theorem rcfb_cfLeftActRaw_invol (a : Fin 24) (s : List (List (Fin 24)))
    (hs : isValidFoataBlocks s = true) : cfLeftActRaw a (cfLeftActRaw a s) = s := by
  cases s with
  | nil => exact rcfb_leftAct_repack_cancel a [] rfl (fun h => h)
  | cons c rest =>
    have hV := (rcfb_foata_cons_iff c rest).mp hs
    simp only [cfLeftActRaw]
    by_cases hIn : c.any (fun x => decide (x = a)) = true
    · simp only [hIn, ↓reduceIte]
      have haInC : a ∈ c := by obtain ⟨x, hx, hEq⟩ := List.any_eq_true.mp hIn; exact of_decide_eq_true hEq ▸ hx
      set c' := eraseFin24 a c
      have hc'Clq : isCanonClique24 c' = true := rcfb_canonClique_filter _ c hV.2.1
      have hCross : ∀ x ∈ ([a] : List (Fin 24)), ∀ y ∈ c', adj24 x y = true := by
        intro x hx y hy; obtain rfl := List.mem_singleton.mp hx
        have hyM := List.mem_filter.mp hy
        exact ((rcfb_canonClique_iff c).mp hV.2.1).2 x haInC y hyM.1 |>.resolve_left (Ne.symm (of_decide_eq_true hyM.2))
      have hReconstruct : cfRepack [a] (cfRepack c' rest) = c :: rest := by
        rw [rcfb_repack_assoc [a] c' rest (rcfb_canon_single a) hc'Clq hCross hV.2.2.1,
            rcfb_erase_merge a c hV.2.1 haInC, rcfb_repack_idem c rest hs]
      cases hR : cfRepack c' rest with
      | nil => rw [hR] at hReconstruct; exact hReconstruct
      | cons h tl =>
        have haNotH : a ∉ h := by
          intro haH
          rcases rcfb_repack_head_mem c' rest h tl hR a haH with haC' | haRest
          · exact of_decide_eq_true (List.mem_filter.mp haC').2 rfl
          · cases rest with
            | nil => exact False.elim haRest
            | cons d ds => exact ((rcfb_cfCanFollow_iff c d).mp hV.2.2.2).2 a haRest |>.1 haInC
        have hAnyF : h.any (fun x => decide (x = a)) = false :=
          List.any_eq_false.mpr fun x hx hEq => haNotH (of_decide_eq_true hEq ▸ hx)
        simp only [hAnyF, Bool.false_eq_true, ↓reduceIte]
        rw [← hR, hReconstruct]
    · simp only [hIn, Bool.false_eq_true, ↓reduceIte]
      have haNotC : a ∉ c := fun hm => hIn (List.any_eq_true.mpr ⟨a, hm, by simp⟩)
      exact rcfb_leftAct_repack_cancel a (c :: rest) hs haNotC

private theorem rcfb_cfLeftActRaw_comm (a b : Fin 24) (hab : adj24 a b = true)
    (s : List (List (Fin 24))) (hs : isValidFoataBlocks s = true) :
    cfLeftActRaw a (cfLeftActRaw b s) = cfLeftActRaw b (cfLeftActRaw a s) := by
  have hne : a ≠ b := rcfb_ne_of_adj hab
  have hba : adj24 b a = true := by rw [rcfb_adj_symm]; exact hab
  have hMergeAB : mergeSortedFin24 [a] [b] = mergeSortedFin24 [b] [a] := by
    apply rcfb_canonClique_ext
    · exact rcfb_canonClique_merge [a] [b] (rcfb_canon_single a) (rcfb_canon_single b)
        (fun x hx y hy => by rw [List.mem_singleton.mp hx, List.mem_singleton.mp hy]; exact hab)
    · exact rcfb_canonClique_merge [b] [a] (rcfb_canon_single b) (rcfb_canon_single a)
        (fun x hx y hy => by rw [List.mem_singleton.mp hx, List.mem_singleton.mp hy]; exact hba)
    · intro z; simp [rcfb_mem_mergeSorted]; tauto
  cases s with
  | nil =>
    have hbNotA : ([b].any fun x => decide (x = a)) = false := by simp [hne.symm]
    have haNotB : ([a].any fun x => decide (x = b)) = false := by simp [hne]
    simp only [cfLeftActRaw, hbNotA, haNotB, Bool.false_eq_true, ↓reduceIte]
    have hL : cfRepack [a] [[b]] = cfRepack [a] (cfRepack [b] []) := rfl
    have hR : cfRepack [b] [[a]] = cfRepack [b] (cfRepack [a] []) := rfl
    rw [hL, hR,
        rcfb_repack_assoc [a] [b] [] (rcfb_canon_single a) (rcfb_canon_single b)
          (fun x hx y hy => by rw [List.mem_singleton.mp hx, List.mem_singleton.mp hy]; exact hab) rfl,
        rcfb_repack_assoc [b] [a] [] (rcfb_canon_single b) (rcfb_canon_single a)
          (fun x hx y hy => by rw [List.mem_singleton.mp hx, List.mem_singleton.mp hy]; exact hba) rfl,
        hMergeAB]
  | cons c rest =>
    have hV := (rcfb_foata_cons_iff c rest).mp hs
    by_cases haIn : c.any (fun x => decide (x = a)) = true <;>
    by_cases hbIn : c.any (fun x => decide (x = b)) = true
    · have haC : a ∈ c := by obtain ⟨x, hx, hEq⟩ := List.any_eq_true.mp haIn; exact of_decide_eq_true hEq ▸ hx
      have hbC : b ∈ c := by obtain ⟨x, hx, hEq⟩ := List.any_eq_true.mp hbIn; exact of_decide_eq_true hEq ▸ hx
      set c'' := eraseFin24 a (eraseFin24 b c)
      have hc''Clq : isCanonClique24 c'' = true :=
        rcfb_canonClique_filter _ _ (rcfb_canonClique_filter _ c hV.2.1)
      have hNotInTail : ∀ z ∈ c, z ∉ c'' → ¬ MemHead z (cfRepack c'' rest) := by
        intro z hzC hzNot
        cases hR : cfRepack c'' rest with
        | nil => exact fun h => h
        | cons h tl =>
          intro hzH
          rcases rcfb_repack_head_mem c'' rest h tl hR z hzH with hz1 | hz2
          · exact hzNot hz1
          · cases rest with
            | nil => exact False.elim hz2
            | cons d ds => exact ((rcfb_cfCanFollow_iff c d).mp hV.2.2.2).2 z hz2 |>.1 hzC
      have hc''Ok : RepackOk c'' rest := by
        refine ⟨hc''Clq, hV.2.2.1, ?_⟩
        cases rest with
        | nil => trivial
        | cons d ds =>
          have hFol := (rcfb_cfCanFollow_iff c d).mp hV.2.2.2
          intro x hx hxd; exact (hFol.2 x hxd).1 (List.mem_filter.mp (List.mem_filter.mp hx).1).1
      have hC''Val : isValidFoataBlocks (cfRepack c'' rest) = true := rcfb_repack_valid c'' rest hc''Ok
      have hEB : eraseFin24 b c = mergeSortedFin24 [a] c'' := by
        have haEB : a ∈ eraseFin24 b c := List.mem_filter.mpr ⟨haC, decide_eq_true hne⟩
        exact (rcfb_erase_merge a (eraseFin24 b c) (rcfb_canonClique_filter _ c hV.2.1) haEB).symm
      have hEA : eraseFin24 a c = mergeSortedFin24 [b] c'' := by
        have hCommErase : eraseFin24 b (eraseFin24 a c) = c'' := by
          apply rcfb_canonClique_ext
            (rcfb_canonClique_filter _ _ (rcfb_canonClique_filter _ c hV.2.1)) hc''Clq
          intro z; simp only [c'', eraseFin24, List.mem_filter, decide_eq_true_eq]; tauto
        have hbEA : b ∈ eraseFin24 a c := List.mem_filter.mpr ⟨hbC, decide_eq_true hne.symm⟩
        rw [← hCommErase]
        exact (rcfb_erase_merge b (eraseFin24 a c) (rcfb_canonClique_filter _ c hV.2.1) hbEA).symm
      have hCrossA : ∀ x ∈ ([a] : List (Fin 24)), ∀ y ∈ c'', adj24 x y = true := by
        intro x hx y hy; obtain rfl := List.mem_singleton.mp hx
        have hyM := List.mem_filter.mp hy
        exact ((rcfb_canonClique_iff c).mp hV.2.1).2 x haC y (List.mem_filter.mp hyM.1).1 |>.resolve_left (Ne.symm (of_decide_eq_true hyM.2))
      have hCrossB : ∀ x ∈ ([b] : List (Fin 24)), ∀ y ∈ c'', adj24 x y = true := by
        intro x hx y hy; obtain rfl := List.mem_singleton.mp hx
        have hyM := List.mem_filter.mp (List.mem_filter.mp hy).1
        exact ((rcfb_canonClique_iff c).mp hV.2.1).2 x hbC y hyM.1 |>.resolve_left (Ne.symm (of_decide_eq_true hyM.2))
      have hSide1 : cfLeftActRaw a (cfLeftActRaw b (c :: rest)) = cfRepack c'' rest := by
        simp only [cfLeftActRaw, hbIn, ↓reduceIte, hEB]
        rw [← rcfb_repack_assoc [a] c'' rest (rcfb_canon_single a) hc''Clq hCrossA hV.2.2.1]
        exact rcfb_leftAct_repack_cancel a (cfRepack c'' rest) hC''Val
          (hNotInTail a haC (fun hm => of_decide_eq_true (List.mem_filter.mp hm).2 rfl))
      have hSide2 : cfLeftActRaw b (cfLeftActRaw a (c :: rest)) = cfRepack c'' rest := by
        simp only [cfLeftActRaw, haIn, ↓reduceIte, hEA]
        rw [← rcfb_repack_assoc [b] c'' rest (rcfb_canon_single b) hc''Clq hCrossB hV.2.2.1]
        exact rcfb_leftAct_repack_cancel b (cfRepack c'' rest) hC''Val
          (hNotInTail b hbC (fun hm => of_decide_eq_true (List.mem_filter.mp (List.mem_filter.mp hm).1).2 rfl))
      rw [hSide1, hSide2]
    · have haC : a ∈ c := by obtain ⟨x, hx, hEq⟩ := List.any_eq_true.mp haIn; exact of_decide_eq_true hEq ▸ hx
      have hbNotC : b ∉ c := fun hm => hbIn (List.any_eq_true.mpr ⟨b, hm, by simp⟩)
      set c' := eraseFin24 a c
      have hc'Clq : isCanonClique24 c' = true := rcfb_canonClique_filter _ c hV.2.1
      have hc'Ok : RepackOk c' rest := by
        refine ⟨hc'Clq, hV.2.2.1, ?_⟩
        cases rest with
        | nil => trivial
        | cons d ds =>
          have hFol := (rcfb_cfCanFollow_iff c d).mp hV.2.2.2
          intro x hx hxd; exact (hFol.2 x hxd).1 (List.mem_filter.mp hx).1
      have hC'Val : isValidFoataBlocks (cfRepack c' rest) = true := rcfb_repack_valid c' rest hc'Ok
      have hbNotHeadC' : ¬ MemHead b (cfRepack c' rest) := by
        cases hR : cfRepack c' rest with
        | nil => exact fun h => h
        | cons h tl =>
          intro hbH
          cases rest with
          | nil =>
            rcases rcfb_repack_head_mem c' [] h tl hR b hbH with hb1 | hb2
            · exact hbNotC (List.mem_filter.mp hb1).1
            · exact False.elim hb2
          | cons d ds =>
            have hFol := (rcfb_cfCanFollow_iff c d).mp hV.2.2.2
            have hbInD : b ∈ d := by
              rcases rcfb_repack_head_mem c' (d :: ds) h tl hR b hbH with hb1 | hb2
              · exact absurd (List.mem_filter.mp hb1).1 hbNotC
              · exact hb2
            obtain ⟨z, hzC, hnaZB⟩ := (hFol.2 b hbInD).2
            have hzNeA : z ≠ a := by intro heq; subst heq; rw [hab] at hnaZB; cases hnaZB
            have hzC' : z ∈ c' := List.mem_filter.mpr ⟨hzC, decide_eq_true hzNeA⟩
            cases hc'Cases : c' with
            | nil => rw [hc'Cases] at hzC'; simp at hzC'
            | cons x xs =>
              rw [hc'Cases] at hR
              simp only [cfRepack] at hR
              cases hR
              rcases (rcfb_mem_mergeSorted (x :: xs) _ b).mp hbH with hb1 | hb2
              · exact hbNotC (List.mem_filter.mp (hc'Cases ▸ hb1)).1
              · have hAdj := List.all_eq_true.mp (List.mem_filter.mp hb2).2 z (hc'Cases ▸ hzC')
                rw [hnaZB] at hAdj; cases hAdj
      have hBValid : isValidFoataBlocks (cfRepack [b] (cfRepack c' rest)) = true := by
        apply rcfb_repack_valid [b] (cfRepack c' rest)
        refine ⟨rcfb_canon_single b, hC'Val, ?_⟩
        cases hR : cfRepack c' rest with
        | nil => trivial
        | cons h tl =>
          rw [hR] at hbNotHeadC'
          intro x hx hxh; exact hbNotHeadC' ((List.mem_singleton.mp hx) ▸ hxh)
      have haNotHeadC' : ¬ MemHead a (cfRepack c' rest) := by
        cases hR : cfRepack c' rest with
        | nil => exact fun h => h
        | cons h tl =>
          intro haH
          rcases rcfb_repack_head_mem c' rest h tl hR a haH with ha1 | ha2
          · exact of_decide_eq_true (List.mem_filter.mp ha1).2 rfl
          · cases rest with
            | nil => exact False.elim ha2
            | cons d ds => exact ((rcfb_cfCanFollow_iff c d).mp hV.2.2.2).2 a ha2 |>.1 haC
      have haNotHeadBC' : ¬ MemHead a (cfRepack [b] (cfRepack c' rest)) := by
        cases hR : cfRepack [b] (cfRepack c' rest) with
        | nil => exact fun h => h
        | cons h tl =>
          intro haH
          rcases rcfb_repack_head_mem [b] (cfRepack c' rest) h tl hR a haH with ha1 | ha2
          · exact hne (List.mem_singleton.mp ha1)
          · exact haNotHeadC' ha2
      have hCrossA : ∀ x ∈ ([a] : List (Fin 24)), ∀ y ∈ c', adj24 x y = true := by
        intro x hx y hy; obtain rfl := List.mem_singleton.mp hx
        have hyM := List.mem_filter.mp hy
        exact ((rcfb_canonClique_iff c).mp hV.2.1).2 x haC y hyM.1 |>.resolve_left (Ne.symm (of_decide_eq_true hyM.2))
      have hReconstructC : c :: rest = cfRepack [a] (cfRepack c' rest) := by
        rw [rcfb_repack_assoc [a] c' rest (rcfb_canon_single a) hc'Clq hCrossA hV.2.2.1,
            rcfb_erase_merge a c hV.2.1 haC, rcfb_repack_idem c rest hs]
      have hLHS : cfLeftActRaw a (cfLeftActRaw b (c :: rest)) = cfRepack [b] (cfRepack c' rest) := by
        simp only [cfLeftActRaw, hbIn, Bool.false_eq_true, ↓reduceIte]
        rw [hReconstructC,
            rcfb_repack_assoc [b] [a] (cfRepack c' rest) (rcfb_canon_single b) (rcfb_canon_single a)
              (fun x hx y hy => by rw [List.mem_singleton.mp hx, List.mem_singleton.mp hy]; exact hba) hC'Val,
            ← hMergeAB,
            ← rcfb_repack_assoc [a] [b] (cfRepack c' rest) (rcfb_canon_single a) (rcfb_canon_single b)
              (fun x hx y hy => by rw [List.mem_singleton.mp hx, List.mem_singleton.mp hy]; exact hab) hC'Val]
        exact rcfb_leftAct_repack_cancel a (cfRepack [b] (cfRepack c' rest)) hBValid haNotHeadBC'
      have hRHS : cfLeftActRaw b (cfLeftActRaw a (c :: rest)) = cfRepack [b] (cfRepack c' rest) := by
        simp only [cfLeftActRaw, haIn, ↓reduceIte]
        cases hR : cfRepack c' rest with
        | nil => rfl
        | cons h tl =>
          rw [hR] at hbNotHeadC'
          have hAnyF : h.any (fun x => decide (x = b)) = false :=
            List.any_eq_false.mpr fun x hx hEq => hbNotHeadC' (of_decide_eq_true hEq ▸ hx)
          simp only [hAnyF, Bool.false_eq_true, ↓reduceIte]
      rw [hLHS, hRHS]
    · have hbC : b ∈ c := by obtain ⟨x, hx, hEq⟩ := List.any_eq_true.mp hbIn; exact of_decide_eq_true hEq ▸ hx
      have haNotC : a ∉ c := fun hm => haIn (List.any_eq_true.mpr ⟨a, hm, by simp⟩)
      set c' := eraseFin24 b c
      have hc'Clq : isCanonClique24 c' = true := rcfb_canonClique_filter _ c hV.2.1
      have hc'Ok : RepackOk c' rest := by
        refine ⟨hc'Clq, hV.2.2.1, ?_⟩
        cases rest with
        | nil => trivial
        | cons d ds =>
          have hFol := (rcfb_cfCanFollow_iff c d).mp hV.2.2.2
          intro x hx hxd; exact (hFol.2 x hxd).1 (List.mem_filter.mp hx).1
      have hC'Val : isValidFoataBlocks (cfRepack c' rest) = true := rcfb_repack_valid c' rest hc'Ok
      have haNotHeadC' : ¬ MemHead a (cfRepack c' rest) := by
        cases hR : cfRepack c' rest with
        | nil => exact fun h => h
        | cons h tl =>
          intro haH
          cases rest with
          | nil =>
            rcases rcfb_repack_head_mem c' [] h tl hR a haH with ha1 | ha2
            · exact haNotC (List.mem_filter.mp ha1).1
            · exact False.elim ha2
          | cons d ds =>
            have hFol := (rcfb_cfCanFollow_iff c d).mp hV.2.2.2
            have haInD : a ∈ d := by
              rcases rcfb_repack_head_mem c' (d :: ds) h tl hR a haH with ha1 | ha2
              · exact absurd (List.mem_filter.mp ha1).1 haNotC
              · exact ha2
            obtain ⟨z, hzC, hnaZA⟩ := (hFol.2 a haInD).2
            have hzNeB : z ≠ b := by intro heq; subst heq; rw [hba] at hnaZA; cases hnaZA
            have hzC' : z ∈ c' := List.mem_filter.mpr ⟨hzC, decide_eq_true hzNeB⟩
            cases hc'Cases : c' with
            | nil => rw [hc'Cases] at hzC'; simp at hzC'
            | cons x xs =>
              rw [hc'Cases] at hR
              simp only [cfRepack] at hR
              cases hR
              rcases (rcfb_mem_mergeSorted (x :: xs) _ a).mp haH with ha1 | ha2
              · exact haNotC (List.mem_filter.mp (hc'Cases ▸ ha1)).1
              · have hAdj := List.all_eq_true.mp (List.mem_filter.mp ha2).2 z (hc'Cases ▸ hzC')
                rw [hnaZA] at hAdj; cases hAdj
      have hAValid : isValidFoataBlocks (cfRepack [a] (cfRepack c' rest)) = true := by
        apply rcfb_repack_valid [a] (cfRepack c' rest)
        refine ⟨rcfb_canon_single a, hC'Val, ?_⟩
        cases hR : cfRepack c' rest with
        | nil => trivial
        | cons h tl =>
          rw [hR] at haNotHeadC'
          intro x hx hxh; exact haNotHeadC' ((List.mem_singleton.mp hx) ▸ hxh)
      have hbNotHeadC' : ¬ MemHead b (cfRepack c' rest) := by
        cases hR : cfRepack c' rest with
        | nil => exact fun h => h
        | cons h tl =>
          intro hbH
          rcases rcfb_repack_head_mem c' rest h tl hR b hbH with hb1 | hb2
          · exact of_decide_eq_true (List.mem_filter.mp hb1).2 rfl
          · cases rest with
            | nil => exact False.elim hb2
            | cons d ds => exact ((rcfb_cfCanFollow_iff c d).mp hV.2.2.2).2 b hb2 |>.1 hbC
      have hbNotHeadAC' : ¬ MemHead b (cfRepack [a] (cfRepack c' rest)) := by
        cases hR : cfRepack [a] (cfRepack c' rest) with
        | nil => exact fun h => h
        | cons h tl =>
          intro hbH
          rcases rcfb_repack_head_mem [a] (cfRepack c' rest) h tl hR b hbH with hb1 | hb2
          · exact hne.symm (List.mem_singleton.mp hb1)
          · exact hbNotHeadC' hb2
      have hCrossB : ∀ x ∈ ([b] : List (Fin 24)), ∀ y ∈ c', adj24 x y = true := by
        intro x hx y hy; obtain rfl := List.mem_singleton.mp hx
        have hyM := List.mem_filter.mp hy
        exact ((rcfb_canonClique_iff c).mp hV.2.1).2 x hbC y hyM.1 |>.resolve_left (Ne.symm (of_decide_eq_true hyM.2))
      have hReconstructC : c :: rest = cfRepack [b] (cfRepack c' rest) := by
        rw [rcfb_repack_assoc [b] c' rest (rcfb_canon_single b) hc'Clq hCrossB hV.2.2.1,
            rcfb_erase_merge b c hV.2.1 hbC, rcfb_repack_idem c rest hs]
      have hLHS : cfLeftActRaw a (cfLeftActRaw b (c :: rest)) = cfRepack [a] (cfRepack c' rest) := by
        simp only [cfLeftActRaw, hbIn, ↓reduceIte]
        cases hR : cfRepack c' rest with
        | nil => rfl
        | cons h tl =>
          rw [hR] at haNotHeadC'
          have hAnyF : h.any (fun x => decide (x = a)) = false :=
            List.any_eq_false.mpr fun x hx hEq => haNotHeadC' (of_decide_eq_true hEq ▸ hx)
          simp only [hAnyF, Bool.false_eq_true, ↓reduceIte]
      have hRHS : cfLeftActRaw b (cfLeftActRaw a (c :: rest)) = cfRepack [a] (cfRepack c' rest) := by
        simp only [cfLeftActRaw, haIn, Bool.false_eq_true, ↓reduceIte]
        rw [hReconstructC,
            rcfb_repack_assoc [a] [b] (cfRepack c' rest) (rcfb_canon_single a) (rcfb_canon_single b)
              (fun x hx y hy => by rw [List.mem_singleton.mp hx, List.mem_singleton.mp hy]; exact hab) hC'Val,
            hMergeAB,
            ← rcfb_repack_assoc [b] [a] (cfRepack c' rest) (rcfb_canon_single b) (rcfb_canon_single a)
              (fun x hx y hy => by rw [List.mem_singleton.mp hx, List.mem_singleton.mp hy]; exact hba) hC'Val]
        exact rcfb_leftAct_repack_cancel b (cfRepack [a] (cfRepack c' rest)) hAValid hbNotHeadAC'
      rw [hLHS, hRHS]
    · have haNotC : a ∉ c := fun hm => haIn (List.any_eq_true.mpr ⟨a, hm, by simp⟩)
      have hbNotC : b ∉ c := fun hm => hbIn (List.any_eq_true.mpr ⟨b, hm, by simp⟩)
      have haNotHB : (mergeSortedFin24 [b] (c.filter (fun y => ([b] : List (Fin 24)).all (fun x => adj24 x y)))).any
          (fun x => decide (x = a)) = false := by
        apply List.any_eq_false.mpr
        intro x hx hEq
        have hxa : x = a := of_decide_eq_true hEq
        subst hxa
        rcases (rcfb_mem_mergeSorted _ _ x).mp hx with h1 | h2
        · exact hne (List.mem_singleton.mp h1)
        · exact haNotC (List.mem_filter.mp h2).1
      have hbNotHA : (mergeSortedFin24 [a] (c.filter (fun y => ([a] : List (Fin 24)).all (fun x => adj24 x y)))).any
          (fun x => decide (x = b)) = false := by
        apply List.any_eq_false.mpr
        intro x hx hEq
        have hxb : x = b := of_decide_eq_true hEq
        subst hxb
        rcases (rcfb_mem_mergeSorted _ _ x).mp hx with h1 | h2
        · exact hne.symm (List.mem_singleton.mp h1)
        · exact hbNotC (List.mem_filter.mp h2).1
      have hStepB : cfLeftActRaw b (c :: rest) = cfRepack [b] (c :: rest) := by
        simp only [cfLeftActRaw, hbIn, Bool.false_eq_true, ↓reduceIte]
      have hStepA : cfLeftActRaw a (c :: rest) = cfRepack [a] (c :: rest) := by
        simp only [cfLeftActRaw, haIn, Bool.false_eq_true, ↓reduceIte]
      have hLHS : cfLeftActRaw a (cfRepack [b] (c :: rest)) = cfRepack [a] (cfRepack [b] (c :: rest)) := by
        simp only [cfRepack, cfLeftActRaw, haNotHB, Bool.false_eq_true, ↓reduceIte]
      have hRHS : cfLeftActRaw b (cfRepack [a] (c :: rest)) = cfRepack [b] (cfRepack [a] (c :: rest)) := by
        simp only [cfRepack, cfLeftActRaw, hbNotHA, Bool.false_eq_true, ↓reduceIte]
      rw [hStepB, hStepA, hLHS, hRHS,
          rcfb_repack_assoc [a] [b] (c :: rest) (rcfb_canon_single a) (rcfb_canon_single b)
            (fun x hx y hy => by rw [List.mem_singleton.mp hx, List.mem_singleton.mp hy]; exact hab) hs,
          rcfb_repack_assoc [b] [a] (c :: rest) (rcfb_canon_single b) (rcfb_canon_single a)
            (fun x hx y hy => by rw [List.mem_singleton.mp hx, List.mem_singleton.mp hy]; exact hba) hs,
          hMergeAB]

/-- Word action on `ValidCF` applying generators right-to-left. -/
def cfWordAct : List (Fin 24) → ValidCF → ValidCF
  | [], s => s
  | a :: rest, s => cfLeftAct a (cfWordAct rest s)

private theorem rcfb_cfWordAct_append (w1 w2 : List (Fin 24)) (s : ValidCF) :
    cfWordAct (w1 ++ w2) s = cfWordAct w1 (cfWordAct w2 s) := by
  induction w1 with
  | nil => rfl
  | cons a rest ih => simp only [List.cons_append, cfWordAct, ih]

private theorem rcfb_cfLeftAct_invol (a : Fin 24) (s : ValidCF) :
    cfLeftAct a (cfLeftAct a s) = s :=
  Subtype.ext (rcfb_cfLeftActRaw_invol a s.val s.property)

private theorem rcfb_cfLeftAct_comm (a b : Fin 24) (hab : adj24 a b = true) (s : ValidCF) :
    cfLeftAct a (cfLeftAct b s) = cfLeftAct b (cfLeftAct a s) :=
  Subtype.ext (rcfb_cfLeftActRaw_comm a b hab s.val s.property)

/-- Lifted left action of the abstract right-angled Coxeter group `RACG24` on `ValidCF`. -/
def racgAct : RACG24 → ValidCF → ValidCF :=
  Quot.lift cfWordAct (by
    intro w w' hStep
    funext s
    cases hStep with
    | inv w1 w2 a =>
      rw [rcfb_cfWordAct_append, rcfb_cfWordAct_append, rcfb_cfWordAct_append]
      simp only [cfWordAct, rcfb_cfLeftAct_invol]
    | swap w1 w2 a b hab =>
      rw [rcfb_cfWordAct_append, rcfb_cfWordAct_append, rcfb_cfWordAct_append, rcfb_cfWordAct_append]
      simp only [cfWordAct, rcfb_cfLeftAct_comm a b hab])

/-- Empty canonical Cartier-Foata sequence `[] : ValidCF`. -/
def emptyCF : ValidCF := ⟨[], rfl⟩

/-- Canonical Cartier-Foata normal form map `toCF : RACG24 → ValidCF`. -/
def toCF (g : RACG24) : ValidCF := racgAct g emptyCF

/-- Canonical flattening map `ofCF : ValidCF → RACG24`. -/
def ofCF (s : ValidCF) : RACG24 := Quot.mk RACGStep s.val.flatten

private theorem rcfb_quot_append_left (p w1 w2 : List (Fin 24))
    (h : Quot.mk RACGStep w1 = Quot.mk RACGStep w2) :
    Quot.mk RACGStep (p ++ w1) = Quot.mk RACGStep (p ++ w2) := by
  let f : RACG24 → RACG24 := Quot.lift (fun w => Quot.mk RACGStep (p ++ w)) (by
    intro u v hs
    cases hs with
    | inv a b x =>
      have hEq1 : p ++ (a ++ [x, x] ++ b) = (p ++ a) ++ [x, x] ++ b := by simp [List.append_assoc]
      have hEq2 : p ++ (a ++ b) = (p ++ a) ++ b := by simp [List.append_assoc]
      rw [hEq1, hEq2]; exact Quot.sound (RACGStep.inv (p ++ a) b x)
    | swap a b x y hxy =>
      have hEq1 : p ++ (a ++ [x, y] ++ b) = (p ++ a) ++ [x, y] ++ b := by simp [List.append_assoc]
      have hEq2 : p ++ (a ++ [y, x] ++ b) = (p ++ a) ++ [y, x] ++ b := by simp [List.append_assoc]
      rw [hEq1, hEq2]; exact Quot.sound (RACGStep.swap (p ++ a) b x y hxy))
  exact congrArg f h

private theorem rcfb_quot_append_right (w1 w2 q : List (Fin 24))
    (h : Quot.mk RACGStep w1 = Quot.mk RACGStep w2) :
    Quot.mk RACGStep (w1 ++ q) = Quot.mk RACGStep (w2 ++ q) := by
  let f : RACG24 → RACG24 := Quot.lift (fun w => Quot.mk RACGStep (w ++ q)) (by
    intro u v hs
    cases hs with
    | inv a b x =>
      have hEq1 : (a ++ [x, x] ++ b) ++ q = a ++ [x, x] ++ (b ++ q) := by simp [List.append_assoc]
      have hEq2 : (a ++ b) ++ q = a ++ (b ++ q) := by simp [List.append_assoc]
      rw [hEq1, hEq2]; exact Quot.sound (RACGStep.inv a (b ++ q) x)
    | swap a b x y hxy =>
      have hEq1 : (a ++ [x, y] ++ b) ++ q = a ++ [x, y] ++ (b ++ q) := by simp [List.append_assoc]
      have hEq2 : (a ++ [y, x] ++ b) ++ q = a ++ [y, x] ++ (b ++ q) := by simp [List.append_assoc]
      rw [hEq1, hEq2]; exact Quot.sound (RACGStep.swap a (b ++ q) x y hxy))
  exact congrArg f h

private theorem rcfb_quot_comm_cons (a : Fin 24) (w : List (Fin 24))
    (hComm : ∀ x ∈ w, adj24 a x = true) :
    Quot.mk RACGStep (a :: w) = Quot.mk RACGStep (w ++ [a]) := by
  induction w with
  | nil => rfl
  | cons y ys ih =>
    have hay : adj24 a y = true := hComm y (by simp)
    have h1 : Quot.mk RACGStep (a :: y :: ys) = Quot.mk RACGStep (y :: a :: ys) :=
      Quot.sound (RACGStep.swap [] ys a y hay)
    have h2 : Quot.mk RACGStep (y :: a :: ys) = Quot.mk RACGStep (y :: (ys ++ [a])) :=
      rcfb_quot_append_left [y] (a :: ys) (ys ++ [a]) (ih fun x hx => hComm x (by simp [hx]))
    exact h1.trans h2

private theorem rcfb_quot_insertSorted (a : Fin 24) (c : List (Fin 24))
    (hComm : ∀ x ∈ c, adj24 a x = true) :
    Quot.mk RACGStep (insertSortedFin24 a c) = Quot.mk RACGStep (a :: c) := by
  induction c with
  | nil => rfl
  | cons y ys ih =>
    have hay : adj24 a y = true := hComm y (by simp)
    have hne : a ≠ y := rcfb_ne_of_adj hay
    unfold insertSortedFin24
    by_cases hlt : a.val < y.val
    · simp [hlt]
    · simp only [hlt, hne, ↓reduceIte]
      have h1 : Quot.mk RACGStep (y :: insertSortedFin24 a ys) = Quot.mk RACGStep (y :: a :: ys) :=
        rcfb_quot_append_left [y] _ _ (ih fun x hx => hComm x (by simp [hx]))
      have h2 : Quot.mk RACGStep (y :: a :: ys) = Quot.mk RACGStep (a :: y :: ys) :=
        Quot.sound (RACGStep.swap [] ys y a (by rw [rcfb_adj_symm]; exact hay))
      exact h1.trans h2

private theorem rcfb_quot_mergeSorted (c1 c2 : List (Fin 24))
    (h1 : isCanonClique24 c1 = true)
    (hCross : ∀ a ∈ c1, ∀ b ∈ c2, adj24 a b = true) :
    Quot.mk RACGStep (mergeSortedFin24 c1 c2) = Quot.mk RACGStep (c1 ++ c2) := by
  induction c1 with
  | nil => rfl
  | cons x xs ih =>
    have hxsClq : isCanonClique24 xs = true := by
      rw [rcfb_canonClique_iff] at h1 ⊢
      exact ⟨rcfb_strictAsc_tail h1.1, fun a ha b hb => h1.2 a (by simp [ha]) b (by simp [hb])⟩
    have hxComm : ∀ z ∈ mergeSortedFin24 xs c2, adj24 x z = true := by
      intro z hz
      rcases (rcfb_mem_mergeSorted xs c2 z).mp hz with hz1 | hz2
      · have hlt := rcfb_strictAsc_head_lt ((rcfb_canonClique_iff _).mp h1).1 z hz1
        have hne : x ≠ z := fun heq => by subst heq; omega
        exact ((rcfb_canonClique_iff _).mp h1).2 x (by simp) z (by simp [hz1]) |>.resolve_left hne
      · exact hCross x (by simp) z hz2
    have hStep1 := rcfb_quot_insertSorted x (mergeSortedFin24 xs c2) hxComm
    have hStep2 := rcfb_quot_append_left [x] (mergeSortedFin24 xs c2) (xs ++ c2)
      (ih hxsClq fun a ha b hb => hCross a (by simp [ha]) b hb)
    exact hStep1.trans hStep2

private theorem rcfb_quot_filter_partition (p : Fin 24 → Bool) (d : List (Fin 24))
    (hd : isCanonClique24 d = true) :
    Quot.mk RACGStep d = Quot.mk RACGStep (d.filter p ++ d.filter (fun y => !(p y))) := by
  induction d with
  | nil => rfl
  | cons x xs ih =>
    have hxsClq : isCanonClique24 xs = true := by
      rw [rcfb_canonClique_iff] at hd ⊢
      exact ⟨rcfb_strictAsc_tail hd.1, fun a ha b hb => hd.2 a (by simp [ha]) b (by simp [hb])⟩
    have hIH := ih hxsClq
    cases hp : p x with
    | true =>
      simp only [List.filter, hp, Bool.not_true, List.cons_append]
      exact rcfb_quot_append_left [x] _ _ hIH
    | false =>
      simp only [List.filter, hp, Bool.not_false]
      have h1 : Quot.mk RACGStep (x :: xs) =
          Quot.mk RACGStep (x :: (xs.filter p ++ xs.filter (fun y => !(p y)))) :=
        rcfb_quot_append_left [x] _ _ hIH
      have hComm : ∀ y ∈ xs.filter p, adj24 x y = true := by
        intro y hy
        have hyXs := (List.mem_filter.mp hy).1
        have hlt := rcfb_strictAsc_head_lt ((rcfb_canonClique_iff _).mp hd).1 y hyXs
        have hne : x ≠ y := fun heq => by subst heq; omega
        exact ((rcfb_canonClique_iff _).mp hd).2 x (by simp) y (by simp [hyXs]) |>.resolve_left hne
      have h2 : Quot.mk RACGStep ((x :: xs.filter p) ++ xs.filter (fun y => !(p y))) =
          Quot.mk RACGStep ((xs.filter p ++ [x]) ++ xs.filter (fun y => !(p y))) :=
        rcfb_quot_append_right _ _ _ (rcfb_quot_comm_cons x (xs.filter p) hComm)
      have hAssoc : (xs.filter p ++ [x]) ++ xs.filter (fun y => !(p y)) =
          xs.filter p ++ (x :: xs.filter (fun y => !(p y))) := by simp [List.append_assoc]
      rw [hAssoc] at h2
      exact h1.trans h2

private theorem rcfb_quot_repack (c : List (Fin 24)) (rest : List (List (Fin 24)))
    (hok : RepackOk c rest) :
    Quot.mk RACGStep (cfRepack c rest).flatten = Quot.mk RACGStep (c ++ rest.flatten) := by
  induction rest generalizing c with
  | nil =>
    cases c with
    | nil => rfl
    | cons a cs => simp [cfRepack]
  | cons d ds ih =>
    cases c with
    | nil => rfl
    | cons a cs =>
      set c0 := a :: cs
      have hds := (rcfb_foata_cons_iff d ds).mp hok.2.1
      set p : Fin 24 → Bool := fun y => c0.all (fun x => adj24 x y)
      set moved := d.filter p
      set stay := d.filter (fun y => !(p y))
      have hStayOk : RepackOk stay ds := by
        refine ⟨rcfb_canonClique_filter _ d hds.2.1, hds.2.2.1, ?_⟩
        cases ds with
        | nil => trivial
        | cons e es =>
          have hFol := (rcfb_cfCanFollow_iff d e).mp hds.2.2.2
          intro x hx hxe; exact (hFol.2 x hxe).1 (List.mem_filter.mp hx).1
      have hCross : ∀ x ∈ c0, ∀ y ∈ moved, adj24 x y = true := fun x hx y hy =>
        List.all_eq_true.mp (List.mem_filter.mp hy).2 x hx
      have hLHS : (cfRepack c0 (d :: ds)).flatten = mergeSortedFin24 c0 moved ++ (cfRepack stay ds).flatten := rfl
      rw [hLHS]
      have h1 : Quot.mk RACGStep (mergeSortedFin24 c0 moved ++ (cfRepack stay ds).flatten) =
          Quot.mk RACGStep (mergeSortedFin24 c0 moved ++ (stay ++ ds.flatten)) :=
        rcfb_quot_append_left _ _ _ (ih stay hStayOk)
      have h2 : Quot.mk RACGStep (mergeSortedFin24 c0 moved ++ (stay ++ ds.flatten)) =
          Quot.mk RACGStep ((c0 ++ moved) ++ (stay ++ ds.flatten)) :=
        rcfb_quot_append_right _ _ _ (rcfb_quot_mergeSorted c0 moved hok.1 hCross)
      have h3 : Quot.mk RACGStep (c0 ++ ((moved ++ stay) ++ ds.flatten)) =
          Quot.mk RACGStep (c0 ++ (d ++ ds.flatten)) :=
        rcfb_quot_append_left c0 _ _ (rcfb_quot_append_right _ _ _ (rcfb_quot_filter_partition p d hds.2.1).symm)
      have hAssoc : (c0 ++ moved) ++ (stay ++ ds.flatten) = c0 ++ ((moved ++ stay) ++ ds.flatten) := by
        simp [List.append_assoc]
      rw [hAssoc] at h2
      exact (h1.trans h2).trans h3

private theorem rcfb_quot_leftAct (a : Fin 24) (s : ValidCF) :
    Quot.mk RACGStep (cfLeftAct a s).val.flatten = Quot.mk RACGStep (a :: s.val.flatten) := by
  rcases s with ⟨l, hl⟩
  cases l with
  | nil => simp [cfLeftAct, cfLeftActRaw]
  | cons c rest =>
    have hV := (rcfb_foata_cons_iff c rest).mp hl
    change Quot.mk RACGStep (cfLeftActRaw a (c :: rest)).flatten =
      Quot.mk RACGStep (a :: (c ++ rest.flatten))
    simp only [cfLeftActRaw]
    by_cases hIn : c.any (fun x => decide (x = a)) = true
    · simp only [hIn, ↓reduceIte]
      have haC : a ∈ c := by obtain ⟨x, hx, hEq⟩ := List.any_eq_true.mp hIn; exact of_decide_eq_true hEq ▸ hx
      set c' := eraseFin24 a c
      have hc'Ok : RepackOk c' rest := by
        refine ⟨rcfb_canonClique_filter _ c hV.2.1, hV.2.2.1, ?_⟩
        cases rest with
        | nil => trivial
        | cons d ds =>
          have hFol := (rcfb_cfCanFollow_iff c d).mp hV.2.2.2
          intro x hx hxd; exact (hFol.2 x hxd).1 (List.mem_filter.mp hx).1
      have h1 := rcfb_quot_repack c' rest hc'Ok
      have h2 : Quot.mk RACGStep (c' ++ rest.flatten) = Quot.mk RACGStep ([a, a] ++ (c' ++ rest.flatten)) :=
        (Quot.sound (RACGStep.inv [] (c' ++ rest.flatten) a)).symm
      have hCross : ∀ x ∈ ([a] : List (Fin 24)), ∀ y ∈ c', adj24 x y = true := by
        intro x hx y hy; obtain rfl := List.mem_singleton.mp hx
        have hyM := List.mem_filter.mp hy
        exact ((rcfb_canonClique_iff c).mp hV.2.1).2 x haC y hyM.1 |>.resolve_left (Ne.symm (of_decide_eq_true hyM.2))
      have hMergeQ : Quot.mk RACGStep (a :: c') = Quot.mk RACGStep c := by
        have hM := rcfb_quot_mergeSorted [a] c' (rcfb_canon_single a) hCross
        rw [rcfb_erase_merge a c hV.2.1 haC] at hM
        exact hM.symm
      have h3 : Quot.mk RACGStep ([a, a] ++ (c' ++ rest.flatten)) = Quot.mk RACGStep (a :: (c ++ rest.flatten)) := by
        have hEq : [a, a] ++ (c' ++ rest.flatten) = a :: ((a :: c') ++ rest.flatten) := rfl
        rw [hEq]
        exact rcfb_quot_append_left [a] _ _ (rcfb_quot_append_right _ _ _ hMergeQ)
      exact (h1.trans h2).trans h3
    · simp only [hIn, Bool.false_eq_true, ↓reduceIte]
      have haNotC : a ∉ c := fun hm => hIn (List.any_eq_true.mpr ⟨a, hm, by simp⟩)
      have hOk : RepackOk [a] (c :: rest) :=
        ⟨rcfb_canon_single a, hl, fun x hx hxc => haNotC ((List.mem_singleton.mp hx) ▸ hxc)⟩
      exact rcfb_quot_repack [a] (c :: rest) hOk

private theorem rcfb_wordAct_clique (c : List (Fin 24)) (rest : ValidCF)
    (hc : isCanonClique24 c = true) (hDisj : DisjHead c rest.val) :
    (cfWordAct c rest).val = cfRepack c rest.val := by
  induction c with
  | nil => simp [cfWordAct, cfRepack]
  | cons a cs ih =>
    have hcsClq : isCanonClique24 cs = true := by
      rw [rcfb_canonClique_iff] at hc ⊢
      exact ⟨rcfb_strictAsc_tail hc.1, fun x hx y hy => hc.2 x (by simp [hx]) y (by simp [hy])⟩
    have hDisjCs : DisjHead cs rest.val := by
      cases hR : rest.val with
      | nil => trivial
      | cons d ds => rw [hR] at hDisj; exact fun x hx => hDisj x (by simp [hx])
    have hIH := ih hcsClq hDisjCs
    have haNotCs : a ∉ cs := by
      intro hm; have := rcfb_strictAsc_head_lt ((rcfb_canonClique_iff _).mp hc).1 a hm; omega
    have haNotRepack : ¬ MemHead a (cfRepack cs rest.val) := by
      cases hEq : cfRepack cs rest.val with
      | nil => exact fun h => h
      | cons h tl =>
        intro haH
        rcases rcfb_repack_head_mem cs rest.val h tl hEq a haH with ha1 | ha2
        · exact haNotCs ha1
        · cases hR : rest.val with
          | nil => rw [hR] at ha2; exact False.elim ha2
          | cons d ds => rw [hR] at ha2 hDisj; exact hDisj a (by simp) ha2
    have hCross : ∀ x ∈ ([a] : List (Fin 24)), ∀ y ∈ cs, adj24 x y = true := by
      intro x hx y hy; obtain rfl := List.mem_singleton.mp hx
      have hlt := rcfb_strictAsc_head_lt ((rcfb_canonClique_iff _).mp hc).1 y hy
      have hne : x ≠ y := fun heq => by subst heq; omega
      exact ((rcfb_canonClique_iff _).mp hc).2 x (by simp) y (by simp [hy]) |>.resolve_left hne
    have hMergeEq : mergeSortedFin24 [a] cs = a :: cs := by
      apply rcfb_canonClique_ext (rcfb_canonClique_merge [a] cs (rcfb_canon_single a) hcsClq hCross) hc
      intro z; simp [rcfb_mem_mergeSorted]
    change cfLeftActRaw a (cfWordAct cs rest).val = cfRepack (a :: cs) rest.val
    rw [hIH]
    have hStep : cfLeftActRaw a (cfRepack cs rest.val) = cfRepack [a] (cfRepack cs rest.val) := by
      cases hEq : cfRepack cs rest.val with
      | nil => rfl
      | cons h tl =>
        rw [hEq] at haNotRepack
        have hAnyF : h.any (fun x => decide (x = a)) = false :=
          List.any_eq_false.mpr fun x hx hEq' => haNotRepack (of_decide_eq_true hEq' ▸ hx)
        simp only [cfLeftActRaw, hAnyF, Bool.false_eq_true, ↓reduceIte]
    rw [hStep, rcfb_repack_assoc [a] cs rest.val (rcfb_canon_single a) hcsClq hCross rest.property, hMergeEq]

private theorem rcfb_toCF_ofCF (s : ValidCF) : toCF (ofCF s) = s := by
  apply Subtype.ext
  rcases s with ⟨l, hl⟩
  change (cfWordAct l.flatten emptyCF).val = l
  induction l with
  | nil => rfl
  | cons c rest ih =>
    have hV := (rcfb_foata_cons_iff c rest).mp hl
    have hIH : cfWordAct rest.flatten emptyCF = ⟨rest, hV.2.2.1⟩ :=
      Subtype.ext (ih hV.2.2.1)
    have hDisj : DisjHead c rest := by
      cases rest with
      | nil => trivial
      | cons d ds =>
        have hFol := (rcfb_cfCanFollow_iff c d).mp hV.2.2.2
        intro x hx hxd; exact (hFol.2 x hxd).1 hx
    rw [List.flatten_cons, rcfb_cfWordAct_append, hIH,
        rcfb_wordAct_clique c ⟨rest, hV.2.2.1⟩ hV.2.1 hDisj, rcfb_repack_idem c rest hl]

private theorem rcfb_ofCF_toCF (g : RACG24) : ofCF (toCF g) = g := by
  induction g using Quot.ind with
  | _ w =>
    change Quot.mk RACGStep (cfWordAct w emptyCF).val.flatten = Quot.mk RACGStep w
    induction w with
    | nil => rfl
    | cons a rest ih =>
      simp only [cfWordAct]
      exact (rcfb_quot_leftAct a (cfWordAct rest emptyCF)).trans
        (rcfb_quot_append_left [a] _ _ ih)

/-- **Headline Theorem 1 (Tits RACG Cartier-Foata Bijection via van der Waerden Left Action):**
    Unconditionally closes the all-length bijection `W(Γ_24) ≃ ValidCF` inside Lean 4:
    1. `cfLeftAct` satisfies both van der Waerden axioms (involution and commuting swap) on every
       `s : ValidCF`.
    2. `toCF` and `ofCF` form an exact two-sided bijection between `RACG24 = Quot RACGStep` and
       `ValidCF = { s // isValidFoataBlocks s = true }`.
    3. Every `RACGStep`-invariant representation `ρ : List (Fin 24) → α` factors identically
       through the Cartier-Foata normal form (`Quot.lift ρ h g = ρ (toCF g).val.flatten`). -/
theorem thm_rcfb_racg24_equiv_valid_cf :
    (∀ (a : Fin 24) (s : ValidCF), cfLeftAct a (cfLeftAct a s) = s) ∧
    (∀ (a b : Fin 24) (s : ValidCF), adj24 a b = true →
      cfLeftAct a (cfLeftAct b s) = cfLeftAct b (cfLeftAct a s)) ∧
    (∀ (s : ValidCF), toCF (ofCF s) = s) ∧
    (∀ (g : RACG24), ofCF (toCF g) = g) ∧
    (∀ {α : Type} (f : List (Fin 24) → α) (hf : ∀ w w', RACGStep w w' → f w = f w') (g : RACG24),
      Quot.lift f hf g = f (toCF g).val.flatten) := by
  refine ⟨rcfb_cfLeftAct_invol, fun a b s hab => rcfb_cfLeftAct_comm a b hab s,
    rcfb_toCF_ofCF, rcfb_ofCF_toCF, ?_⟩
  intro α f hf g
  have hEq : ofCF (toCF g) = g := rcfb_ofCF_toCF g
  conv_lhs => rw [← hEq]
  rfl


/-! ============================================================================================
 SECTION 2: Exact `H^1_{W(F_4)}(S_1 / diamonds) = 0` Gauge Obstruction Theorem (Derived from `adj24`)
 ============================================================================================ -/

/-- Canonical `k`-clique representatives of `Γ_24` (`k ∈ Fin 4`), directly over `Fin 24`. -/
def s1CanonClique : Fin 4 → List (Fin 24)
  | ⟨0, _⟩ => []
  | ⟨1, _⟩ => [⟨0, by decide⟩]
  | ⟨2, _⟩ => [⟨0, by decide⟩, ⟨4, by decide⟩]
  | ⟨3, _⟩ => [⟨0, by decide⟩, ⟨4, by decide⟩, ⟨8, by decide⟩]

/-- Next descent clique after upward left-multiplication by `b : Fin 24` (`b ∉ C`),
    directly matching the head block of `cfLeftActRaw b [C]`. -/
def s1StepClique (C : List (Fin 24)) (b : Fin 24) : List (Fin 24) :=
  mergeSortedFin24 [b] (C.filter (fun x => adj24 x b))

/-- Sorted insertion on `List Int` used to form the `W(F_4)`-invariant inner-product signature. -/
def insertSortedInt (x : Int) : List Int → List Int
  | [] => [x]
  | y :: ys => if x ≤ y then x :: y :: ys else y :: insertSortedInt x ys

/-- Exact `W(F_4)`-invariant inner-product signature of an upward step `(C, b)` derived
    directly from `d4RootOf` and `dot4` (where `adj24 x b ↔ dot4 (d4RootOf x) (d4RootOf b) = 1`). -/
def s1DotSig (C : List (Fin 24)) (b : Fin 24) : List Int :=
  C.foldl (fun acc x => insertSortedInt (dot4 (d4RootOf x) (d4RootOf b)) acc) []

/-- Exact `W(F_4)`-orbit index `Fin 15` of an upward `S_1` transition `(C, b)` derived directly
    from `(C.length, s1DotSig C b)`. -/
def s1EdgeOrbitOf (C : List (Fin 24)) (b : Fin 24) : Fin 15 :=
  match C.length, s1DotSig C b with
  | 0, []           => ⟨0, by decide⟩
  | 1, [-2]         => ⟨1, by decide⟩
  | 1, [-1]         => ⟨2, by decide⟩
  | 1, [0]          => ⟨3, by decide⟩
  | 1, [1]          => ⟨4, by decide⟩
  | 2, [-2, -1]     => ⟨5, by decide⟩
  | 2, [-1, -1]     => ⟨6, by decide⟩
  | 2, [-1, 0]      => ⟨7, by decide⟩
  | 2, [-1, 1]      => ⟨8, by decide⟩
  | 2, [0, 1]       => ⟨9, by decide⟩
  | 2, [1, 1]       => ⟨10, by decide⟩
  | 3, [-2, -1, -1] => ⟨11, by decide⟩
  | 3, [-1, -1, 0]  => ⟨12, by decide⟩
  | 3, [-1, 0, 1]   => ⟨13, by decide⟩
  | 3, [0, 1, 1]    => ⟨14, by decide⟩
  | _, _            => ⟨0, by decide⟩

/-- Canonical `(k, b)` witness representative for each of the `15` `W(F_4)`-orbits of `S_1`. -/
def s1OrbitRep : Fin 15 → Fin 4 × Fin 24
  | ⟨0, _⟩  => (⟨0, by decide⟩, ⟨0, by decide⟩)
  | ⟨1, _⟩  => (⟨1, by decide⟩, ⟨3, by decide⟩)
  | ⟨2, _⟩  => (⟨1, by decide⟩, ⟨6, by decide⟩)
  | ⟨3, _⟩  => (⟨1, by decide⟩, ⟨1, by decide⟩)
  | ⟨4, _⟩  => (⟨1, by decide⟩, ⟨4, by decide⟩)
  | ⟨5, _⟩  => (⟨2, by decide⟩, ⟨3, by decide⟩)
  | ⟨6, _⟩  => (⟨2, by decide⟩, ⟨10, by decide⟩)
  | ⟨7, _⟩  => (⟨2, by decide⟩, ⟨2, by decide⟩)
  | ⟨8, _⟩  => (⟨2, by decide⟩, ⟨14, by decide⟩)
  | ⟨9, _⟩  => (⟨2, by decide⟩, ⟨1, by decide⟩)
  | ⟨10, _⟩ => (⟨2, by decide⟩, ⟨8, by decide⟩)
  | ⟨11, _⟩ => (⟨3, by decide⟩, ⟨3, by decide⟩)
  | ⟨12, _⟩ => (⟨3, by decide⟩, ⟨2, by decide⟩)
  | ⟨13, _⟩ => (⟨3, by decide⟩, ⟨14, by decide⟩)
  | ⟨14, _⟩ => (⟨3, by decide⟩, ⟨1, by decide⟩)

/-- Exact `(u, v)` endpoints of each of the `15` `S_1` upward edge orbits, computed directly
    from `s1CanonClique` and `s1StepClique` (via `adj24`). -/
def s1EdgeEnd (e : Fin 15) : Fin 4 × Fin 4 :=
  let rep := s1OrbitRep e
  let nxt := s1StepClique (s1CanonClique rep.1) rep.2
  (rep.1, ⟨min nxt.length 3, by omega⟩)

/-- Commuting-diamond zero-curl condition on `S_1`, universally quantified over ALL canonical
    states `k : Fin 4` and ALL commuting pairs `(a, b)` with `adj24 a b = true` (`a, b ∉ C_k`):
    the 2-step cocycle sum along `C_k → C_a → C_{ab}` equals `C_k → C_b → C_{ba}`. -/
def s1DiamondZeroCurl (f : Fin 15 → ℚ) : Prop :=
  ∀ (k : Fin 4) (a b : Fin 24),
    a ∉ s1CanonClique k → b ∉ s1CanonClique k → adj24 a b = true →
    f (s1EdgeOrbitOf (s1CanonClique k) a) +
      f (s1EdgeOrbitOf (s1StepClique (s1CanonClique k) a) b) =
    f (s1EdgeOrbitOf (s1CanonClique k) b) +
      f (s1EdgeOrbitOf (s1StepClique (s1CanonClique k) b) a)

private theorem rcfb_s1_orbits_consistent :
    (∀ k : Fin 4, isCanonClique24 (s1CanonClique k) = true ∧ (s1CanonClique k).length = k.val) ∧
    (∀ e : Fin 15,
      let rep := s1OrbitRep e
      rep.2 ∉ s1CanonClique rep.1 ∧
      s1EdgeOrbitOf (s1CanonClique rep.1) rep.2 = e) ∧
    (∀ (k : Fin 4) (b : Fin 24), b ∉ s1CanonClique k →
      let nxt := s1StepClique (s1CanonClique k) b
      nxt.length ≤ 3 ∧
      s1EdgeEnd (s1EdgeOrbitOf (s1CanonClique k) b) = (k, ⟨min nxt.length 3, by omega⟩) ∧
      (match cfLeftActRaw b [s1CanonClique k] with
       | hd :: _ => decide (hd = nxt)
       | [] => false) = true) := by
  decide

private theorem rcfb_s1EdgeEnd_eval :
    s1EdgeEnd ⟨0, by decide⟩ = (⟨0, by decide⟩, ⟨1, by decide⟩) ∧
    s1EdgeEnd ⟨1, by decide⟩ = (⟨1, by decide⟩, ⟨1, by decide⟩) ∧
    s1EdgeEnd ⟨2, by decide⟩ = (⟨1, by decide⟩, ⟨1, by decide⟩) ∧
    s1EdgeEnd ⟨3, by decide⟩ = (⟨1, by decide⟩, ⟨1, by decide⟩) ∧
    s1EdgeEnd ⟨4, by decide⟩ = (⟨1, by decide⟩, ⟨2, by decide⟩) ∧
    s1EdgeEnd ⟨5, by decide⟩ = (⟨2, by decide⟩, ⟨1, by decide⟩) ∧
    s1EdgeEnd ⟨6, by decide⟩ = (⟨2, by decide⟩, ⟨1, by decide⟩) ∧
    s1EdgeEnd ⟨7, by decide⟩ = (⟨2, by decide⟩, ⟨1, by decide⟩) ∧
    s1EdgeEnd ⟨8, by decide⟩ = (⟨2, by decide⟩, ⟨2, by decide⟩) ∧
    s1EdgeEnd ⟨9, by decide⟩ = (⟨2, by decide⟩, ⟨2, by decide⟩) ∧
    s1EdgeEnd ⟨10, by decide⟩ = (⟨2, by decide⟩, ⟨3, by decide⟩) ∧
    s1EdgeEnd ⟨11, by decide⟩ = (⟨3, by decide⟩, ⟨1, by decide⟩) ∧
    s1EdgeEnd ⟨12, by decide⟩ = (⟨3, by decide⟩, ⟨1, by decide⟩) ∧
    s1EdgeEnd ⟨13, by decide⟩ = (⟨3, by decide⟩, ⟨2, by decide⟩) ∧
    s1EdgeEnd ⟨14, by decide⟩ = (⟨3, by decide⟩, ⟨3, by decide⟩) := by
  decide

/-- **Headline Theorem 2 (`H^1_{W(F_4)}(S_1 / diamonds) = 0` Gauge Obstruction):**
    Every `W(F_4)`-invariant 1-cocycle `f : Fin 15 → ℚ` on `S_1` obeying the `adj24`-derived
    commuting-diamond zero-curl condition across all commuting generator pairs `(a, b)`
    (`adj24 a b = true`) is an exact gauge potential `f e = h (s1EdgeEnd e).2 - h (s1EdgeEnd e).1 + c`
    (zero nontrivial cohomology classes), proving that multiplicative path-independent edge weights
    on `S_1` cannot tilt spherical measure away from uniform radial growth. -/
theorem thm_rcfb_s1_diamond_h1_vanishes (f : Fin 15 → ℚ) (hCurl : s1DiamondZeroCurl f) :
    ∃ (h : Fin 4 → ℚ) (c : ℚ), ∀ e : Fin 15, f e = h (s1EdgeEnd e).2 - h (s1EdgeEnd e).1 + c := by
  have d1 := hCurl ⟨1, by decide⟩ ⟨3, by decide⟩ ⟨6, by decide⟩ (by decide) (by decide) (by decide)
  have d2 := hCurl ⟨1, by decide⟩ ⟨1, by decide⟩ ⟨14, by decide⟩ (by decide) (by decide) (by decide)
  have d3 := hCurl ⟨1, by decide⟩ ⟨4, by decide⟩ ⟨14, by decide⟩ (by decide) (by decide) (by decide)
  have d4 := hCurl ⟨1, by decide⟩ ⟨1, by decide⟩ ⟨4, by decide⟩ (by decide) (by decide) (by decide)
  have d5 := hCurl ⟨2, by decide⟩ ⟨3, by decide⟩ ⟨14, by decide⟩ (by decide) (by decide) (by decide)
  have d6 := hCurl ⟨2, by decide⟩ ⟨3, by decide⟩ ⟨10, by decide⟩ (by decide) (by decide) (by decide)
  have d7 := hCurl ⟨2, by decide⟩ ⟨2, by decide⟩ ⟨7, by decide⟩ (by decide) (by decide) (by decide)
  have d8 := hCurl ⟨2, by decide⟩ ⟨1, by decide⟩ ⟨8, by decide⟩ (by decide) (by decide) (by decide)
  have d9 := hCurl ⟨3, by decide⟩ ⟨1, by decide⟩ ⟨14, by decide⟩ (by decide) (by decide) (by decide)
  have d10 := hCurl ⟨3, by decide⟩ ⟨3, by decide⟩ ⟨14, by decide⟩ (by decide) (by decide) (by decide)
  have d11 := hCurl ⟨3, by decide⟩ ⟨2, by decide⟩ ⟨7, by decide⟩ (by decide) (by decide) (by decide)
  have h1 : f ⟨1, by decide⟩ + f ⟨4, by decide⟩ = f ⟨2, by decide⟩ + f ⟨4, by decide⟩ := by
    have p1 : s1EdgeOrbitOf (s1CanonClique ⟨1, by decide⟩) ⟨3, by decide⟩ = ⟨1, by decide⟩ := by decide
    have p2 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨1, by decide⟩) ⟨3, by decide⟩) ⟨6, by decide⟩ = ⟨4, by decide⟩ := by decide
    have p3 : s1EdgeOrbitOf (s1CanonClique ⟨1, by decide⟩) ⟨6, by decide⟩ = ⟨2, by decide⟩ := by decide
    have p4 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨1, by decide⟩) ⟨6, by decide⟩) ⟨3, by decide⟩ = ⟨4, by decide⟩ := by decide
    rwa [p1, p2, p3, p4] at d1
  have h2 : f ⟨3, by decide⟩ + f ⟨4, by decide⟩ = f ⟨2, by decide⟩ + f ⟨4, by decide⟩ := by
    have p1 : s1EdgeOrbitOf (s1CanonClique ⟨1, by decide⟩) ⟨1, by decide⟩ = ⟨3, by decide⟩ := by decide
    have p2 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨1, by decide⟩) ⟨1, by decide⟩) ⟨14, by decide⟩ = ⟨4, by decide⟩ := by decide
    have p3 : s1EdgeOrbitOf (s1CanonClique ⟨1, by decide⟩) ⟨14, by decide⟩ = ⟨2, by decide⟩ := by decide
    have p4 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨1, by decide⟩) ⟨14, by decide⟩) ⟨1, by decide⟩ = ⟨4, by decide⟩ := by decide
    rwa [p1, p2, p3, p4] at d2
  have h3 : f ⟨4, by decide⟩ + f ⟨8, by decide⟩ = f ⟨2, by decide⟩ + f ⟨4, by decide⟩ := by
    have p1 : s1EdgeOrbitOf (s1CanonClique ⟨1, by decide⟩) ⟨4, by decide⟩ = ⟨4, by decide⟩ := by decide
    have p2 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨1, by decide⟩) ⟨4, by decide⟩) ⟨14, by decide⟩ = ⟨8, by decide⟩ := by decide
    have p3 : s1EdgeOrbitOf (s1CanonClique ⟨1, by decide⟩) ⟨14, by decide⟩ = ⟨2, by decide⟩ := by decide
    have p4 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨1, by decide⟩) ⟨14, by decide⟩) ⟨4, by decide⟩ = ⟨4, by decide⟩ := by decide
    rwa [p1, p2, p3, p4] at d3
  have h4 : f ⟨3, by decide⟩ + f ⟨4, by decide⟩ = f ⟨4, by decide⟩ + f ⟨9, by decide⟩ := by
    have p1 : s1EdgeOrbitOf (s1CanonClique ⟨1, by decide⟩) ⟨1, by decide⟩ = ⟨3, by decide⟩ := by decide
    have p2 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨1, by decide⟩) ⟨1, by decide⟩) ⟨4, by decide⟩ = ⟨4, by decide⟩ := by decide
    have p3 : s1EdgeOrbitOf (s1CanonClique ⟨1, by decide⟩) ⟨4, by decide⟩ = ⟨4, by decide⟩ := by decide
    have p4 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨1, by decide⟩) ⟨4, by decide⟩) ⟨1, by decide⟩ = ⟨9, by decide⟩ := by decide
    rwa [p1, p2, p3, p4] at d4
  have h5 : f ⟨5, by decide⟩ + f ⟨4, by decide⟩ = f ⟨8, by decide⟩ + f ⟨8, by decide⟩ := by
    have p1 : s1EdgeOrbitOf (s1CanonClique ⟨2, by decide⟩) ⟨3, by decide⟩ = ⟨5, by decide⟩ := by decide
    have p2 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨2, by decide⟩) ⟨3, by decide⟩) ⟨14, by decide⟩ = ⟨4, by decide⟩ := by decide
    have p3 : s1EdgeOrbitOf (s1CanonClique ⟨2, by decide⟩) ⟨14, by decide⟩ = ⟨8, by decide⟩ := by decide
    have p4 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨2, by decide⟩) ⟨14, by decide⟩) ⟨3, by decide⟩ = ⟨8, by decide⟩ := by decide
    rwa [p1, p2, p3, p4] at d5
  have h6 : f ⟨5, by decide⟩ + f ⟨4, by decide⟩ = f ⟨6, by decide⟩ + f ⟨4, by decide⟩ := by
    have p1 : s1EdgeOrbitOf (s1CanonClique ⟨2, by decide⟩) ⟨3, by decide⟩ = ⟨5, by decide⟩ := by decide
    have p2 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨2, by decide⟩) ⟨3, by decide⟩) ⟨10, by decide⟩ = ⟨4, by decide⟩ := by decide
    have p3 : s1EdgeOrbitOf (s1CanonClique ⟨2, by decide⟩) ⟨10, by decide⟩ = ⟨6, by decide⟩ := by decide
    have p4 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨2, by decide⟩) ⟨10, by decide⟩) ⟨3, by decide⟩ = ⟨4, by decide⟩ := by decide
    rwa [p1, p2, p3, p4] at d6
  have h7 : f ⟨7, by decide⟩ + f ⟨4, by decide⟩ = f ⟨5, by decide⟩ + f ⟨4, by decide⟩ := by
    have p1 : s1EdgeOrbitOf (s1CanonClique ⟨2, by decide⟩) ⟨2, by decide⟩ = ⟨7, by decide⟩ := by decide
    have p2 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨2, by decide⟩) ⟨2, by decide⟩) ⟨7, by decide⟩ = ⟨4, by decide⟩ := by decide
    have p3 : s1EdgeOrbitOf (s1CanonClique ⟨2, by decide⟩) ⟨7, by decide⟩ = ⟨5, by decide⟩ := by decide
    have p4 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨2, by decide⟩) ⟨7, by decide⟩) ⟨2, by decide⟩ = ⟨4, by decide⟩ := by decide
    rwa [p1, p2, p3, p4] at d7
  have h8 : f ⟨9, by decide⟩ + f ⟨10, by decide⟩ = f ⟨10, by decide⟩ + f ⟨14, by decide⟩ := by
    have p1 : s1EdgeOrbitOf (s1CanonClique ⟨2, by decide⟩) ⟨1, by decide⟩ = ⟨9, by decide⟩ := by decide
    have p2 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨2, by decide⟩) ⟨1, by decide⟩) ⟨8, by decide⟩ = ⟨10, by decide⟩ := by decide
    have p3 : s1EdgeOrbitOf (s1CanonClique ⟨2, by decide⟩) ⟨8, by decide⟩ = ⟨10, by decide⟩ := by decide
    have p4 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨2, by decide⟩) ⟨8, by decide⟩) ⟨1, by decide⟩ = ⟨14, by decide⟩ := by decide
    rwa [p1, p2, p3, p4] at d8
  have h9 : f ⟨14, by decide⟩ + f ⟨14, by decide⟩ = f ⟨13, by decide⟩ + f ⟨10, by decide⟩ := by
    have p1 : s1EdgeOrbitOf (s1CanonClique ⟨3, by decide⟩) ⟨1, by decide⟩ = ⟨14, by decide⟩ := by decide
    have p2 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨3, by decide⟩) ⟨1, by decide⟩) ⟨14, by decide⟩ = ⟨14, by decide⟩ := by decide
    have p3 : s1EdgeOrbitOf (s1CanonClique ⟨3, by decide⟩) ⟨14, by decide⟩ = ⟨13, by decide⟩ := by decide
    have p4 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨3, by decide⟩) ⟨14, by decide⟩) ⟨1, by decide⟩ = ⟨10, by decide⟩ := by decide
    rwa [p1, p2, p3, p4] at d9
  have h10 : f ⟨11, by decide⟩ + f ⟨4, by decide⟩ = f ⟨13, by decide⟩ + f ⟨8, by decide⟩ := by
    have p1 : s1EdgeOrbitOf (s1CanonClique ⟨3, by decide⟩) ⟨3, by decide⟩ = ⟨11, by decide⟩ := by decide
    have p2 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨3, by decide⟩) ⟨3, by decide⟩) ⟨14, by decide⟩ = ⟨4, by decide⟩ := by decide
    have p3 : s1EdgeOrbitOf (s1CanonClique ⟨3, by decide⟩) ⟨14, by decide⟩ = ⟨13, by decide⟩ := by decide
    have p4 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨3, by decide⟩) ⟨14, by decide⟩) ⟨3, by decide⟩ = ⟨8, by decide⟩ := by decide
    rwa [p1, p2, p3, p4] at d10
  have h11 : f ⟨12, by decide⟩ + f ⟨4, by decide⟩ = f ⟨11, by decide⟩ + f ⟨4, by decide⟩ := by
    have p1 : s1EdgeOrbitOf (s1CanonClique ⟨3, by decide⟩) ⟨2, by decide⟩ = ⟨12, by decide⟩ := by decide
    have p2 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨3, by decide⟩) ⟨2, by decide⟩) ⟨7, by decide⟩ = ⟨4, by decide⟩ := by decide
    have p3 : s1EdgeOrbitOf (s1CanonClique ⟨3, by decide⟩) ⟨7, by decide⟩ = ⟨11, by decide⟩ := by decide
    have p4 : s1EdgeOrbitOf (s1StepClique (s1CanonClique ⟨3, by decide⟩) ⟨7, by decide⟩) ⟨2, by decide⟩ = ⟨4, by decide⟩ := by decide
    rwa [p1, p2, p3, p4] at d11
  let c : ℚ := f ⟨1, by decide⟩
  let h : Fin 4 → ℚ
    | ⟨0, _⟩ => 0
    | ⟨1, _⟩ => f ⟨0, by decide⟩ - c
    | ⟨2, _⟩ => f ⟨0, by decide⟩ + f ⟨4, by decide⟩ - 2 * c
    | ⟨3, _⟩ => f ⟨0, by decide⟩ + f ⟨4, by decide⟩ + f ⟨10, by decide⟩ - 3 * c
  have he := rcfb_s1EdgeEnd_eval
  refine ⟨h, c, ?_⟩
  intro e
  fin_cases e
  · rw [he.1]; simp only [h, c]; linarith
  · rw [he.2.1]; simp only [h, c]; linarith
  · rw [he.2.2.1]; simp only [h, c]; linarith
  · rw [he.2.2.2.1]; simp only [h, c]; linarith
  · rw [he.2.2.2.2.1]; simp only [h, c]; linarith
  · rw [he.2.2.2.2.2.1]; simp only [h, c]; linarith
  · rw [he.2.2.2.2.2.2.1]; simp only [h, c]; linarith
  · rw [he.2.2.2.2.2.2.2.1]; simp only [h, c]; linarith
  · rw [he.2.2.2.2.2.2.2.2.1]; simp only [h, c]; linarith
  · rw [he.2.2.2.2.2.2.2.2.2.1]; simp only [h, c]; linarith
  · rw [he.2.2.2.2.2.2.2.2.2.2.1]; simp only [h, c]; linarith
  · rw [he.2.2.2.2.2.2.2.2.2.2.2.1]; simp only [h, c]; linarith
  · rw [he.2.2.2.2.2.2.2.2.2.2.2.2.1]; simp only [h, c]; linarith
  · rw [he.2.2.2.2.2.2.2.2.2.2.2.2.2.1]; simp only [h, c]; linarith
  · rw [he.2.2.2.2.2.2.2.2.2.2.2.2.2.2]; simp only [h, c]; linarith


/-! ============================================================================================
 SECTION 3: Exact `ℤ[√5]` 600-Cell Graph `Γ_120`, `{5, 3, 3, 4}` Depth-1 Bound & Return Walks
 ============================================================================================ -/

/-- Element `(a, b)` representing `a + b √5 ∈ ℤ[√5]`. -/
abbrev Z5 := Int × Int

/-- 4-vector over `ℤ[√5]` representing a `2×`-scaled vertex of the 600-cell (`‖2v‖^2 = (16, 0)`). -/
abbrev Z5Vec4 := Z5 × Z5 × Z5 × Z5

def z5Add (x y : Z5) : Z5 := (x.1 + y.1, x.2 + y.2)
def z5Mul (x y : Z5) : Z5 := (x.1 * y.1 + 5 * x.2 * y.2, x.1 * y.2 + x.2 * y.1)

def z5Dot4 (u v : Z5Vec4) : Z5 :=
  z5Add (z5Add (z5Mul u.1 v.1) (z5Mul u.2.1 v.2.1))
        (z5Add (z5Mul u.2.2.1 v.2.2.1) (z5Mul u.2.2.2 v.2.2.2))

/-- Exact `120` vertices of the 600-cell in `2×`-scaled `ℤ[√5]^4` coordinates. -/
def rcfbV120Nat (i : Nat) : Z5Vec4 :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => ((-4, 0), (0, 0), (0, 0), (0, 0))
    | 1 => ((-2, 0), (-2, 0), (-2, 0), (-2, 0))
    | 2 => ((-2, 0), (-2, 0), (-2, 0), (2, 0))
    | 3 => ((-2, 0), (-2, 0), (2, 0), (-2, 0))
    | 4 => ((-2, 0), (-2, 0), (2, 0), (2, 0))
    | 5 => ((-2, 0), (-1, -1), (0, 0), (-1, 1))
    | 6 => ((-2, 0), (-1, -1), (0, 0), (1, -1))
    | 7 => ((-2, 0), (-1, 1), (-1, -1), (0, 0))
    | 8 => ((-2, 0), (-1, 1), (1, 1), (0, 0))
    | 9 => ((-2, 0), (0, 0), (-1, 1), (-1, -1))
    | 10 => ((-2, 0), (0, 0), (-1, 1), (1, 1))
    | 11 => ((-2, 0), (0, 0), (1, -1), (-1, -1))
    | 12 => ((-2, 0), (0, 0), (1, -1), (1, 1))
    | 13 => ((-2, 0), (1, -1), (-1, -1), (0, 0))
    | 14 => ((-2, 0), (1, -1), (1, 1), (0, 0))
    | 15 => ((-2, 0), (1, 1), (0, 0), (-1, 1))
    | _ => ((4, 0), (0, 0), (0, 0), (0, 0))
  | 1 => match i % 16 with
    | 0 => ((-2, 0), (1, 1), (0, 0), (1, -1))
    | 1 => ((-2, 0), (2, 0), (-2, 0), (-2, 0))
    | 2 => ((-2, 0), (2, 0), (-2, 0), (2, 0))
    | 3 => ((-2, 0), (2, 0), (2, 0), (-2, 0))
    | 4 => ((-2, 0), (2, 0), (2, 0), (2, 0))
    | 5 => ((-1, -1), (-2, 0), (-1, 1), (0, 0))
    | 6 => ((-1, -1), (-2, 0), (1, -1), (0, 0))
    | 7 => ((-1, -1), (-1, 1), (0, 0), (-2, 0))
    | 8 => ((-1, -1), (-1, 1), (0, 0), (2, 0))
    | 9 => ((-1, -1), (0, 0), (-2, 0), (-1, 1))
    | 10 => ((-1, -1), (0, 0), (-2, 0), (1, -1))
    | 11 => ((-1, -1), (0, 0), (2, 0), (-1, 1))
    | 12 => ((-1, -1), (0, 0), (2, 0), (1, -1))
    | 13 => ((-1, -1), (1, -1), (0, 0), (-2, 0))
    | 14 => ((-1, -1), (1, -1), (0, 0), (2, 0))
    | 15 => ((-1, -1), (2, 0), (-1, 1), (0, 0))
    | _ => ((4, 0), (0, 0), (0, 0), (0, 0))
  | 2 => match i % 16 with
    | 0 => ((-1, -1), (2, 0), (1, -1), (0, 0))
    | 1 => ((-1, 1), (-2, 0), (0, 0), (-1, -1))
    | 2 => ((-1, 1), (-2, 0), (0, 0), (1, 1))
    | 3 => ((-1, 1), (-1, -1), (-2, 0), (0, 0))
    | 4 => ((-1, 1), (-1, -1), (2, 0), (0, 0))
    | 5 => ((-1, 1), (0, 0), (-1, -1), (-2, 0))
    | 6 => ((-1, 1), (0, 0), (-1, -1), (2, 0))
    | 7 => ((-1, 1), (0, 0), (1, 1), (-2, 0))
    | 8 => ((-1, 1), (0, 0), (1, 1), (2, 0))
    | 9 => ((-1, 1), (1, 1), (-2, 0), (0, 0))
    | 10 => ((-1, 1), (1, 1), (2, 0), (0, 0))
    | 11 => ((-1, 1), (2, 0), (0, 0), (-1, -1))
    | 12 => ((-1, 1), (2, 0), (0, 0), (1, 1))
    | 13 => ((0, 0), (-4, 0), (0, 0), (0, 0))
    | 14 => ((0, 0), (-2, 0), (-1, -1), (-1, 1))
    | 15 => ((0, 0), (-2, 0), (-1, -1), (1, -1))
    | _ => ((4, 0), (0, 0), (0, 0), (0, 0))
  | 3 => match i % 16 with
    | 0 => ((0, 0), (-2, 0), (1, 1), (-1, 1))
    | 1 => ((0, 0), (-2, 0), (1, 1), (1, -1))
    | 2 => ((0, 0), (-1, -1), (-1, 1), (-2, 0))
    | 3 => ((0, 0), (-1, -1), (-1, 1), (2, 0))
    | 4 => ((0, 0), (-1, -1), (1, -1), (-2, 0))
    | 5 => ((0, 0), (-1, -1), (1, -1), (2, 0))
    | 6 => ((0, 0), (-1, 1), (-2, 0), (-1, -1))
    | 7 => ((0, 0), (-1, 1), (-2, 0), (1, 1))
    | 8 => ((0, 0), (-1, 1), (2, 0), (-1, -1))
    | 9 => ((0, 0), (-1, 1), (2, 0), (1, 1))
    | 10 => ((0, 0), (0, 0), (-4, 0), (0, 0))
    | 11 => ((0, 0), (0, 0), (0, 0), (-4, 0))
    | 12 => ((0, 0), (0, 0), (0, 0), (4, 0))
    | 13 => ((0, 0), (0, 0), (4, 0), (0, 0))
    | 14 => ((0, 0), (1, -1), (-2, 0), (-1, -1))
    | 15 => ((0, 0), (1, -1), (-2, 0), (1, 1))
    | _ => ((4, 0), (0, 0), (0, 0), (0, 0))
  | 4 => match i % 16 with
    | 0 => ((0, 0), (1, -1), (2, 0), (-1, -1))
    | 1 => ((0, 0), (1, -1), (2, 0), (1, 1))
    | 2 => ((0, 0), (1, 1), (-1, 1), (-2, 0))
    | 3 => ((0, 0), (1, 1), (-1, 1), (2, 0))
    | 4 => ((0, 0), (1, 1), (1, -1), (-2, 0))
    | 5 => ((0, 0), (1, 1), (1, -1), (2, 0))
    | 6 => ((0, 0), (2, 0), (-1, -1), (-1, 1))
    | 7 => ((0, 0), (2, 0), (-1, -1), (1, -1))
    | 8 => ((0, 0), (2, 0), (1, 1), (-1, 1))
    | 9 => ((0, 0), (2, 0), (1, 1), (1, -1))
    | 10 => ((0, 0), (4, 0), (0, 0), (0, 0))
    | 11 => ((1, -1), (-2, 0), (0, 0), (-1, -1))
    | 12 => ((1, -1), (-2, 0), (0, 0), (1, 1))
    | 13 => ((1, -1), (-1, -1), (-2, 0), (0, 0))
    | 14 => ((1, -1), (-1, -1), (2, 0), (0, 0))
    | 15 => ((1, -1), (0, 0), (-1, -1), (-2, 0))
    | _ => ((4, 0), (0, 0), (0, 0), (0, 0))
  | 5 => match i % 16 with
    | 0 => ((1, -1), (0, 0), (-1, -1), (2, 0))
    | 1 => ((1, -1), (0, 0), (1, 1), (-2, 0))
    | 2 => ((1, -1), (0, 0), (1, 1), (2, 0))
    | 3 => ((1, -1), (1, 1), (-2, 0), (0, 0))
    | 4 => ((1, -1), (1, 1), (2, 0), (0, 0))
    | 5 => ((1, -1), (2, 0), (0, 0), (-1, -1))
    | 6 => ((1, -1), (2, 0), (0, 0), (1, 1))
    | 7 => ((1, 1), (-2, 0), (-1, 1), (0, 0))
    | 8 => ((1, 1), (-2, 0), (1, -1), (0, 0))
    | 9 => ((1, 1), (-1, 1), (0, 0), (-2, 0))
    | 10 => ((1, 1), (-1, 1), (0, 0), (2, 0))
    | 11 => ((1, 1), (0, 0), (-2, 0), (-1, 1))
    | 12 => ((1, 1), (0, 0), (-2, 0), (1, -1))
    | 13 => ((1, 1), (0, 0), (2, 0), (-1, 1))
    | 14 => ((1, 1), (0, 0), (2, 0), (1, -1))
    | 15 => ((1, 1), (1, -1), (0, 0), (-2, 0))
    | _ => ((4, 0), (0, 0), (0, 0), (0, 0))
  | 6 => match i % 16 with
    | 0 => ((1, 1), (1, -1), (0, 0), (2, 0))
    | 1 => ((1, 1), (2, 0), (-1, 1), (0, 0))
    | 2 => ((1, 1), (2, 0), (1, -1), (0, 0))
    | 3 => ((2, 0), (-2, 0), (-2, 0), (-2, 0))
    | 4 => ((2, 0), (-2, 0), (-2, 0), (2, 0))
    | 5 => ((2, 0), (-2, 0), (2, 0), (-2, 0))
    | 6 => ((2, 0), (-2, 0), (2, 0), (2, 0))
    | 7 => ((2, 0), (-1, -1), (0, 0), (-1, 1))
    | 8 => ((2, 0), (-1, -1), (0, 0), (1, -1))
    | 9 => ((2, 0), (-1, 1), (-1, -1), (0, 0))
    | 10 => ((2, 0), (-1, 1), (1, 1), (0, 0))
    | 11 => ((2, 0), (0, 0), (-1, 1), (-1, -1))
    | 12 => ((2, 0), (0, 0), (-1, 1), (1, 1))
    | 13 => ((2, 0), (0, 0), (1, -1), (-1, -1))
    | 14 => ((2, 0), (0, 0), (1, -1), (1, 1))
    | 15 => ((2, 0), (1, -1), (-1, -1), (0, 0))
    | _ => ((4, 0), (0, 0), (0, 0), (0, 0))
  | 7 => match i % 16 with
    | 0 => ((2, 0), (1, -1), (1, 1), (0, 0))
    | 1 => ((2, 0), (1, 1), (0, 0), (-1, 1))
    | 2 => ((2, 0), (1, 1), (0, 0), (1, -1))
    | 3 => ((2, 0), (2, 0), (-2, 0), (-2, 0))
    | 4 => ((2, 0), (2, 0), (-2, 0), (2, 0))
    | 5 => ((2, 0), (2, 0), (2, 0), (-2, 0))
    | 6 => ((2, 0), (2, 0), (2, 0), (2, 0))
    | 7 => ((4, 0), (0, 0), (0, 0), (0, 0))
    | _ => ((4, 0), (0, 0), (0, 0), (0, 0))
  | _ => ((4, 0), (0, 0), (0, 0), (0, 0))

/-- Exact sorted 12-neighbor lists of `Γ_120` (certified below to match `z5Dot4 = (4, 4)`). -/
def rcfbNbrs120Nat (i : Nat) : List Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32]
    | 1 => [6, 11, 13, 22, 26, 29, 47, 52, 62, 75, 77, 79]
    | 2 => [5, 12, 13, 22, 25, 30, 46, 53, 63, 76, 77, 80]
    | 3 => [6, 9, 14, 21, 28, 29, 49, 50, 64, 75, 78, 81]
    | 4 => [5, 10, 14, 21, 27, 30, 48, 51, 65, 76, 78, 82]
    | 5 => [2, 4, 6, 21, 22, 30, 45, 51, 53, 76, 77, 78]
    | 6 => [1, 3, 5, 21, 22, 29, 45, 50, 52, 75, 77, 78]
    | 7 => [13, 17, 18, 25, 26, 32, 58, 70, 71, 79, 80, 83]
    | 8 => [14, 19, 20, 27, 28, 31, 61, 72, 73, 81, 82, 84]
    | 9 => [3, 11, 19, 23, 28, 29, 56, 59, 64, 75, 81, 85]
    | 10 => [4, 12, 20, 24, 27, 30, 57, 60, 65, 76, 82, 86]
    | 11 => [1, 9, 17, 23, 26, 29, 54, 59, 62, 75, 79, 85]
    | 12 => [2, 10, 18, 24, 25, 30, 55, 60, 63, 76, 80, 86]
    | 13 => [1, 2, 7, 22, 25, 26, 46, 47, 58, 77, 79, 80]
    | 14 => [3, 4, 8, 21, 27, 28, 48, 49, 61, 78, 81, 82]
    | 15 => [16, 18, 20, 24, 31, 32, 67, 69, 74, 83, 84, 86]
    | _ => []
  | 1 => match i % 16 with
    | 0 => [15, 17, 19, 23, 31, 32, 66, 68, 74, 83, 84, 85]
    | 1 => [7, 11, 16, 23, 26, 32, 54, 68, 71, 79, 83, 85]
    | 2 => [7, 12, 15, 24, 25, 32, 55, 69, 70, 80, 83, 86]
    | 3 => [8, 9, 16, 23, 28, 31, 56, 66, 73, 81, 84, 85]
    | 4 => [8, 10, 15, 24, 27, 31, 57, 67, 72, 82, 84, 86]
    | 5 => [0, 3, 4, 5, 6, 14, 22, 27, 28, 29, 30, 78]
    | 6 => [0, 1, 2, 5, 6, 13, 21, 25, 26, 29, 30, 77]
    | 7 => [0, 9, 11, 16, 17, 19, 26, 28, 29, 31, 32, 85]
    | 8 => [0, 10, 12, 15, 18, 20, 25, 27, 30, 31, 32, 86]
    | 9 => [0, 2, 7, 12, 13, 18, 22, 24, 26, 30, 32, 80]
    | 10 => [0, 1, 7, 11, 13, 17, 22, 23, 25, 29, 32, 79]
    | 11 => [0, 4, 8, 10, 14, 20, 21, 24, 28, 30, 31, 82]
    | 12 => [0, 3, 8, 9, 14, 19, 21, 23, 27, 29, 31, 81]
    | 13 => [0, 1, 3, 6, 9, 11, 21, 22, 23, 26, 28, 75]
    | 14 => [0, 2, 4, 5, 10, 12, 21, 22, 24, 25, 27, 76]
    | 15 => [0, 8, 15, 16, 19, 20, 23, 24, 27, 28, 32, 84]
    | _ => []
  | 2 => match i % 16 with
    | 0 => [0, 7, 15, 16, 17, 18, 23, 24, 25, 26, 31, 83]
    | 1 => [50, 52, 59, 62, 64, 75, 95, 99, 101, 104, 107, 109]
    | 2 => [51, 53, 60, 63, 65, 76, 96, 100, 102, 103, 108, 110]
    | 3 => [45, 46, 47, 52, 53, 77, 88, 99, 100, 103, 104, 111]
    | 4 => [45, 48, 49, 50, 51, 78, 87, 101, 102, 103, 104, 112]
    | 5 => [47, 54, 58, 62, 71, 79, 92, 99, 105, 109, 111, 115]
    | 6 => [46, 55, 58, 63, 70, 80, 91, 100, 105, 110, 111, 116]
    | 7 => [49, 56, 61, 64, 73, 81, 94, 101, 106, 107, 112, 117]
    | 8 => [48, 57, 61, 65, 72, 82, 93, 102, 106, 108, 112, 118]
    | 9 => [68, 69, 70, 71, 74, 83, 98, 105, 113, 114, 115, 116]
    | 10 => [66, 67, 72, 73, 74, 84, 97, 106, 113, 114, 117, 118]
    | 11 => [54, 56, 59, 66, 68, 85, 89, 107, 109, 114, 115, 117]
    | 12 => [55, 57, 60, 67, 69, 86, 90, 108, 110, 113, 116, 118]
    | 13 => [5, 6, 35, 36, 50, 51, 52, 53, 77, 78, 103, 104]
    | 14 => [2, 13, 35, 38, 47, 53, 58, 63, 77, 80, 100, 111]
    | 15 => [1, 13, 35, 37, 46, 52, 58, 62, 77, 79, 99, 111]
    | _ => []
  | 3 => match i % 16 with
    | 0 => [4, 14, 36, 40, 49, 51, 61, 65, 78, 82, 102, 112]
    | 1 => [3, 14, 36, 39, 48, 50, 61, 64, 78, 81, 101, 112]
    | 2 => [3, 6, 33, 36, 45, 49, 52, 64, 75, 78, 101, 104]
    | 3 => [4, 5, 34, 36, 45, 48, 53, 65, 76, 78, 102, 103]
    | 4 => [1, 6, 33, 35, 45, 47, 50, 62, 75, 77, 99, 104]
    | 5 => [2, 5, 34, 35, 45, 46, 51, 63, 76, 77, 100, 103]
    | 6 => [11, 17, 37, 43, 59, 62, 68, 71, 79, 85, 109, 115]
    | 7 => [12, 18, 38, 44, 60, 63, 69, 70, 80, 86, 110, 116]
    | 8 => [9, 19, 39, 43, 59, 64, 66, 73, 81, 85, 107, 117]
    | 9 => [10, 20, 40, 44, 60, 65, 67, 72, 82, 86, 108, 118]
    | 10 => [7, 13, 37, 38, 46, 47, 70, 71, 79, 80, 105, 111]
    | 11 => [9, 11, 33, 43, 54, 56, 62, 64, 75, 85, 107, 109]
    | 12 => [10, 12, 34, 44, 55, 57, 63, 65, 76, 86, 108, 110]
    | 13 => [8, 14, 39, 40, 48, 49, 72, 73, 81, 82, 106, 112]
    | 14 => [1, 11, 33, 37, 47, 52, 54, 59, 75, 79, 99, 109]
    | 15 => [2, 12, 34, 38, 46, 53, 55, 60, 76, 80, 100, 110]
    | _ => []
  | 4 => match i % 16 with
    | 0 => [3, 9, 33, 39, 49, 50, 56, 59, 75, 81, 101, 107]
    | 1 => [4, 10, 34, 40, 48, 51, 57, 60, 76, 82, 102, 108]
    | 2 => [16, 19, 42, 43, 56, 68, 73, 74, 84, 85, 114, 117]
    | 3 => [15, 20, 42, 44, 57, 69, 72, 74, 84, 86, 113, 118]
    | 4 => [16, 17, 41, 43, 54, 66, 71, 74, 83, 85, 114, 115]
    | 5 => [15, 18, 41, 44, 55, 67, 70, 74, 83, 86, 113, 116]
    | 6 => [7, 18, 38, 41, 55, 58, 69, 71, 80, 83, 105, 116]
    | 7 => [7, 17, 37, 41, 54, 58, 68, 70, 79, 83, 105, 115]
    | 8 => [8, 20, 40, 42, 57, 61, 67, 73, 82, 84, 106, 118]
    | 9 => [8, 19, 39, 42, 56, 61, 66, 72, 81, 84, 106, 117]
    | 10 => [15, 16, 41, 42, 66, 67, 68, 69, 83, 84, 113, 114]
    | 11 => [1, 3, 6, 9, 11, 29, 33, 50, 52, 59, 62, 64]
    | 12 => [2, 4, 5, 10, 12, 30, 34, 51, 53, 60, 63, 65]
    | 13 => [1, 2, 5, 6, 13, 22, 35, 45, 46, 47, 52, 53]
    | 14 => [3, 4, 5, 6, 14, 21, 36, 45, 48, 49, 50, 51]
    | 15 => [1, 7, 11, 13, 17, 26, 37, 47, 54, 58, 62, 71]
    | _ => []
  | 5 => match i % 16 with
    | 0 => [2, 7, 12, 13, 18, 25, 38, 46, 55, 58, 63, 70]
    | 1 => [3, 8, 9, 14, 19, 28, 39, 49, 56, 61, 64, 73]
    | 2 => [4, 8, 10, 14, 20, 27, 40, 48, 57, 61, 65, 72]
    | 3 => [7, 15, 16, 17, 18, 32, 41, 68, 69, 70, 71, 74]
    | 4 => [8, 15, 16, 19, 20, 31, 42, 66, 67, 72, 73, 74]
    | 5 => [9, 11, 16, 17, 19, 23, 43, 54, 56, 59, 66, 68]
    | 6 => [10, 12, 15, 18, 20, 24, 44, 55, 57, 60, 67, 69]
    | 7 => [36, 88, 93, 94, 95, 96, 101, 102, 103, 104, 112, 119]
    | 8 => [35, 87, 91, 92, 95, 96, 99, 100, 103, 104, 111, 119]
    | 9 => [43, 92, 94, 95, 97, 98, 107, 109, 114, 115, 117, 119]
    | 10 => [44, 91, 93, 96, 97, 98, 108, 110, 113, 116, 118, 119]
    | 11 => [38, 88, 90, 92, 96, 98, 100, 105, 110, 111, 116, 119]
    | 12 => [37, 88, 89, 91, 95, 98, 99, 105, 109, 111, 115, 119]
    | 13 => [40, 87, 90, 94, 96, 97, 102, 106, 108, 112, 118, 119]
    | 14 => [39, 87, 89, 93, 95, 97, 101, 106, 107, 112, 117, 119]
    | 15 => [33, 87, 88, 89, 92, 94, 99, 101, 104, 107, 109, 119]
    | _ => []
  | 6 => match i % 16 with
    | 0 => [34, 87, 88, 90, 91, 93, 100, 102, 103, 108, 110, 119]
    | 1 => [42, 89, 90, 93, 94, 98, 106, 113, 114, 117, 118, 119]
    | 2 => [41, 89, 90, 91, 92, 97, 105, 113, 114, 115, 116, 119]
    | 3 => [33, 35, 37, 47, 52, 62, 88, 92, 95, 104, 109, 111]
    | 4 => [34, 35, 38, 46, 53, 63, 88, 91, 96, 103, 110, 111]
    | 5 => [33, 36, 39, 49, 50, 64, 87, 94, 95, 104, 107, 112]
    | 6 => [34, 36, 40, 48, 51, 65, 87, 93, 96, 103, 108, 112]
    | 7 => [34, 35, 36, 45, 51, 53, 87, 88, 96, 100, 102, 104]
    | 8 => [33, 35, 36, 45, 50, 52, 87, 88, 95, 99, 101, 103]
    | 9 => [37, 38, 41, 58, 70, 71, 91, 92, 98, 111, 115, 116]
    | 10 => [39, 40, 42, 61, 72, 73, 93, 94, 97, 112, 117, 118]
    | 11 => [33, 39, 43, 56, 59, 64, 89, 94, 95, 101, 109, 117]
    | 12 => [34, 40, 44, 57, 60, 65, 90, 93, 96, 102, 110, 118]
    | 13 => [33, 37, 43, 54, 59, 62, 89, 92, 95, 99, 107, 115]
    | 14 => [34, 38, 44, 55, 60, 63, 90, 91, 96, 100, 108, 116]
    | 15 => [35, 37, 38, 46, 47, 58, 88, 91, 92, 99, 100, 105]
    | _ => []
  | 7 => match i % 16 with
    | 0 => [36, 39, 40, 48, 49, 61, 87, 93, 94, 101, 102, 106]
    | 1 => [41, 42, 44, 67, 69, 74, 90, 97, 98, 114, 116, 118]
    | 2 => [41, 42, 43, 66, 68, 74, 89, 97, 98, 113, 115, 117]
    | 3 => [37, 41, 43, 54, 68, 71, 89, 92, 98, 105, 109, 114]
    | 4 => [38, 41, 44, 55, 69, 70, 90, 91, 98, 105, 110, 113]
    | 5 => [39, 42, 43, 56, 66, 73, 89, 94, 97, 106, 107, 114]
    | 6 => [40, 42, 44, 57, 67, 72, 90, 93, 97, 106, 108, 113]
    | 7 => [87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98]
    | _ => []
  | _ => []

/-- Exact adjacency predicate on `Γ_120` via `rcfbNbrs120Nat` (certified equal to `z5Dot4 = (4,4)`). -/
def adj120Fast (u v : Nat) : Bool :=
  (rcfbNbrs120Nat u).any (fun x => x == v)

def rcfbAll120 (P : Nat → Bool) : Bool :=
  rcfbAllPow2 (fun i => if i < 120 then P i else true) 7 0

def rcfbSum120 (f : Nat → Nat) : Nat :=
  rcfbSumPow2 (fun i => if i < 120 then f i else 0) 7 0

private def rcfbGamma120VertOk (i : Nat) : Bool :=
  decide (z5Dot4 (rcfbV120Nat i) (rcfbV120Nat i) = (16, 0)) &&
  decide ((rcfbNbrs120Nat i).length = 12) &&
  rcfbStrictAscNat (rcfbNbrs120Nat i) &&
  rcfbAll120 (fun j =>
    (decide (i = j) || decide (rcfbV120Nat i ≠ rcfbV120Nat j)) &&
    decide (adj120Fast i j = decide (z5Dot4 (rcfbV120Nat i) (rcfbV120Nat j) = (4, 4))))

private theorem rcfb_gamma120_geom_c0 :
    rcfbAllPow2 (fun i => if i < 120 then rcfbGamma120VertOk i else true) 5 0 = true := by decide
private theorem rcfb_gamma120_geom_c1 :
    rcfbAllPow2 (fun i => if i < 120 then rcfbGamma120VertOk i else true) 5 32 = true := by decide
private theorem rcfb_gamma120_geom_c2 :
    rcfbAllPow2 (fun i => if i < 120 then rcfbGamma120VertOk i else true) 5 64 = true := by decide
private theorem rcfb_gamma120_geom_c3 :
    rcfbAllPow2 (fun i => if i < 120 then rcfbGamma120VertOk i else true) 5 96 = true := by decide

private theorem rcfb_gamma120_geom_ok :
    rcfbAll120 (fun i =>
      decide (z5Dot4 (rcfbV120Nat i) (rcfbV120Nat i) = (16, 0)) &&
      decide ((rcfbNbrs120Nat i).length = 12) &&
      rcfbStrictAscNat (rcfbNbrs120Nat i) &&
      rcfbAll120 (fun j =>
        (decide (i = j) || decide (rcfbV120Nat i ≠ rcfbV120Nat j)) &&
        decide (adj120Fast i j = decide (z5Dot4 (rcfbV120Nat i) (rcfbV120Nat j) = (4, 4))))) = true := by
  change ((rcfbAllPow2 (fun i => if i < 120 then rcfbGamma120VertOk i else true) 5 0 &&
           rcfbAllPow2 (fun i => if i < 120 then rcfbGamma120VertOk i else true) 5 32) &&
          (rcfbAllPow2 (fun i => if i < 120 then rcfbGamma120VertOk i else true) 5 64 &&
           rcfbAllPow2 (fun i => if i < 120 then rcfbGamma120VertOk i else true) 5 96)) = true
  rw [rcfb_gamma120_geom_c0, rcfb_gamma120_geom_c1, rcfb_gamma120_geom_c2, rcfb_gamma120_geom_c3]
  rfl

/-- Clique `f`-vector counts `(f_1, f_2, f_3, f_4)` of `Γ_120` (`edges, triangles, K_4, K_5`). -/
def gamma120EdgeCount : Nat :=
  rcfbSum120 (fun a => ((rcfbNbrs120Nat a).filter (fun b => decide (a < b))).length)

def gamma120TriCount : Nat :=
  rcfbSum120 (fun a =>
    ((rcfbNbrs120Nat a).filter (fun b => decide (a < b))).foldl (fun acc b =>
      acc + ((rcfbNbrs120Nat a).filter (fun c => decide (b < c) && adj120Fast b c)).length) 0)

def gamma120K4Count : Nat :=
  rcfbSum120 (fun a =>
    ((rcfbNbrs120Nat a).filter (fun b => decide (a < b))).foldl (fun acc1 b =>
      let cab := (rcfbNbrs120Nat a).filter (fun c => decide (b < c) && adj120Fast b c)
      acc1 + cab.foldl (fun acc2 c =>
        acc2 + (cab.filter (fun d => decide (c < d) && adj120Fast c d)).length) 0) 0)

def gamma120K5Count : Nat :=
  rcfbSum120 (fun a =>
    ((rcfbNbrs120Nat a).filter (fun b => decide (a < b))).foldl (fun acc1 b =>
      let cab := (rcfbNbrs120Nat a).filter (fun c => decide (b < c) && adj120Fast b c)
      acc1 + cab.foldl (fun acc2 c =>
        let cabc := cab.filter (fun d => decide (c < d) && adj120Fast c d)
        acc2 + cabc.foldl (fun acc3 d =>
          acc3 + (cabc.filter (fun e => decide (d < e) && adj120Fast d e)).length) 0) 0) 0)

/-- Exact count of induced `C_4` cycles in `Γ_120`. -/
def gamma120InducedC4Count : Nat :=
  rcfbSum120 (fun a =>
    let na := rcfbNbrs120Nat a
    na.foldl (fun acc1 c =>
      if a < c then
        acc1 + na.foldl (fun acc2 d =>
          if c < d && !(adj120Fast c d) then
            acc2 + ((rcfbNbrs120Nat c).filter (fun b =>
              decide (a < b) && !(adj120Fast a b) && adj120Fast d b)).length
          else acc2) 0
      else acc1) 0)

/-- Exact count of induced `C_5` cycles in `Γ_120` with minimum vertex `v0` and `v1 < v4`. -/
def gamma120InducedC5From (v0 : Nat) : Nat :=
  let n0 := (rcfbNbrs120Nat v0).filter (fun x => decide (v0 < x))
  n0.foldl (fun acc1 v1 =>
    let n1 := (rcfbNbrs120Nat v1).filter (fun x => decide (v0 < x) && decide (x ≠ v1) && !(adj120Fast v0 x))
    acc1 + n1.foldl (fun acc2 v2 =>
      let n2 := (rcfbNbrs120Nat v2).filter (fun x =>
        decide (v0 < x) && decide (x ≠ v1) && decide (x ≠ v2) && !(adj120Fast v0 x) && !(adj120Fast v1 x))
      acc2 + n2.foldl (fun acc3 v3 =>
        acc3 + (n0.filter (fun v4 =>
          decide (v1 < v4) && decide (v4 ≠ v2) && decide (v4 ≠ v3) &&
          adj120Fast v3 v4 && !(adj120Fast v1 v4) && !(adj120Fast v2 v4))).length) 0) 0) 0

def gamma120InducedC5Count : Nat :=
  rcfbSum120 gamma120InducedC5From

private theorem rcfb_gamma120_edges : gamma120EdgeCount = 720 := by decide
private theorem rcfb_gamma120_tris : gamma120TriCount = 1200 := by decide
private theorem rcfb_gamma120_k4 : gamma120K4Count = 600 := by decide
private theorem rcfb_gamma120_k5 : gamma120K5Count = 0 := by decide
private theorem rcfb_gamma120_c4 : gamma120InducedC4Count = 0 := by decide

private theorem rcfb_c5_c00 :
    rcfbSumPow2 (fun i => if i < 120 then gamma120InducedC5From i else 0) 3 0 = 177 := by decide
private theorem rcfb_c5_c01 :
    rcfbSumPow2 (fun i => if i < 120 then gamma120InducedC5From i else 0) 3 8 = 119 := by decide
private theorem rcfb_c5_c02 :
    rcfbSumPow2 (fun i => if i < 120 then gamma120InducedC5From i else 0) 3 16 = 70 := by decide
private theorem rcfb_c5_c03 :
    rcfbSumPow2 (fun i => if i < 120 then gamma120InducedC5From i else 0) 3 24 = 18 := by decide
private theorem rcfb_c5_c10a :
    rcfbSumPow2 (fun i => if i < 120 then gamma120InducedC5From i else 0) 3 32 = 104 := by decide
private theorem rcfb_c5_c10b :
    rcfbSumPow2 (fun i => if i < 120 then gamma120InducedC5From i else 0) 3 40 = 71 := by decide
private theorem rcfb_c5_c11 :
    rcfbSumPow2 (fun i => if i < 120 then gamma120InducedC5From i else 0) 4 48 = 81 := by decide
private theorem rcfb_c5_c2 :
    rcfbSumPow2 (fun i => if i < 120 then gamma120InducedC5From i else 0) 5 64 = 66 := by decide
private theorem rcfb_c5_c3 :
    rcfbSumPow2 (fun i => if i < 120 then gamma120InducedC5From i else 0) 5 96 = 14 := by decide

private theorem rcfb_sumPow2_step (f : Nat → Nat) (d b : Nat) :
    rcfbSumPow2 f (d + 1) b = rcfbSumPow2 f d b + rcfbSumPow2 f d (b + 2 ^ d) := rfl

private theorem rcfb_gamma120_c5 : gamma120InducedC5Count = 720 := by
  unfold gamma120InducedC5Count rcfbSum120
  rw [rcfb_sumPow2_step _ 6 0]; norm_num only
  rw [rcfb_sumPow2_step _ 5 0, rcfb_sumPow2_step _ 5 64]; norm_num only
  rw [rcfb_sumPow2_step _ 4 0, rcfb_sumPow2_step _ 4 32]; norm_num only
  rw [rcfb_sumPow2_step _ 3 0, rcfb_sumPow2_step _ 3 16, rcfb_sumPow2_step _ 3 32]; norm_num only
  rw [rcfb_c5_c00, rcfb_c5_c01, rcfb_c5_c02, rcfb_c5_c03, rcfb_c5_c10a, rcfb_c5_c10b, rcfb_c5_c11,
      rcfb_c5_c2, rcfb_c5_c3]

private theorem rcfb_gamma120_cliques_and_cycles :
    gamma120EdgeCount = 720 ∧
    gamma120TriCount = 1200 ∧
    gamma120K4Count = 600 ∧
    gamma120K5Count = 0 ∧
    gamma120InducedC4Count = 0 ∧
    gamma120InducedC5Count = 720 :=
  ⟨rcfb_gamma120_edges, rcfb_gamma120_tris, rcfb_gamma120_k4, rcfb_gamma120_k5,
   rcfb_gamma120_c4, rcfb_gamma120_c5⟩

/-- Exact commutation adjacency on `Γ_120` defined directly from the `ℤ[√5]^4` inner product
    `z5Dot4 (rcfbV120Nat u) (rcfbV120Nat v) = (4, 4)`. -/
def adj120Dot (u v : Nat) : Bool :=
  decide (z5Dot4 (rcfbV120Nat u) (rcfbV120Nat v) = (4, 4))

/-- Canonical `k`-clique representatives of `Γ_120` for `k = 0..4` (`W(H_4)`-transitive),
    certified as cliques directly under `adj120Dot`. -/
def gamma120CanonClique : Fin 5 → List Nat
  | ⟨0, _⟩ => []
  | ⟨1, _⟩ => [0]
  | ⟨2, _⟩ => [0, 21]
  | ⟨3, _⟩ => [0, 21, 22]
  | ⟨4, _⟩ => [0, 21, 22, 29]

/-- Depth-1 upward transition multiplicity `M_up[k][k']` (`k ∈ Fin 5`, `k' ∈ Fin 4` representing
    target clique size `k' + 1 ∈ {1, 2, 3, 4}`) computed directly from `Γ_120` via `adj120Dot`
    (`z5Dot4 = (4, 4)`), with zero hardcoded transition table. -/
def mUp5334 (k : Fin 5) (kp : Fin 4) : Nat :=
  let clq := gamma120CanonClique k
  rcfbSum120 (fun b =>
    if clq.any (fun x => x == b) then 0
    else
      let nk := 1 + (clq.filter (fun x => adj120Dot x b)).length
      if nk == kp.val + 1 then 1 else 0)

/-- Exact `Q = 1,000,000` positive integer Nagnibeda Schur weights for `{5, 3, 3, 4}` Depth-1. -/
def certP5334 : Fin 4 → Int
  | ⟨0, _⟩ => 84569
  | ⟨1, _⟩ => 184569
  | ⟨2, _⟩ => 299191
  | ⟨3, _⟩ => 424060

/-- Exact rational Depth-1 Nagnibeda Schur row sum for `{5, 3, 3, 4}` at state `k ∈ Fin 5`. -/
def rowSum5334Rat (k : Fin 5) : Rat :=
  (∑ j : Fin 4, (mUp5334 k j : Rat) * ((certP5334 j : Rat) / (1000000 : Rat))) +
  (match k with
   | ⟨0, _⟩ => 0
   | ⟨1, _⟩ => (1 : Rat) * ((1000000 : Rat) / (certP5334 ⟨0, by decide⟩ : Rat))
   | ⟨2, _⟩ => (2 : Rat) * ((1000000 : Rat) / (certP5334 ⟨1, by decide⟩ : Rat))
   | ⟨3, _⟩ => (3 : Rat) * ((1000000 : Rat) / (certP5334 ⟨2, by decide⟩ : Rat))
   | ⟨4, _⟩ => (4 : Rat) * ((1000000 : Rat) / (certP5334 ⟨3, by decide⟩ : Rat)))

/-- Exact Collatz-Wielandt spherical growth matrix `T_{k,k'} = M_up[k][k'] / k'` (`k, k' ∈ 1..4`)
    derived directly from `mUp5334` (`adj120Dot`) and positive rational Perron witness vector `v`. -/
def growthT5334 (i j : Fin 4) : Rat :=
  (mUp5334 ⟨i.val + 1, by omega⟩ j : Rat) / ((j.val + 1 : Nat) : Rat)

def growthVec5334 : Fin 4 → Rat
  | ⟨0, _⟩ => 1000000
  | ⟨1, _⟩ => 960565
  | ⟨2, _⟩ => 931879
  | ⟨3, _⟩ => 909306

/-- Concrete `Fin 133` 2-shell commuting-diamond subgraph of `Cay(W(Γ_120), S)` derived directly
    from `adj120Dot`: origin `0` (`depth 0`), all `120` generators `1..120` (`depth 1`), and all
    `12` commuting 2-cliques `s_0 s_j` (`121..132`, `depth 2`) where `j = 21 + t` satisfies
    `adj120Dot 0 j = true`. -/
def gamma120SubAdj (i j : Fin 133) : Bool :=
  (i.val == 0 && 1 ≤ j.val && j.val ≤ 120) ||
  (j.val == 0 && 1 ≤ i.val && i.val ≤ 120) ||
  (i.val == 1 && 121 ≤ j.val && adj120Dot 0 (j.val - 100)) ||
  (j.val == 1 && 121 ≤ i.val && adj120Dot 0 (i.val - 100)) ||
  (22 ≤ i.val && i.val ≤ 33 && j.val == i.val + 99 && adj120Dot 0 (i.val - 1)) ||
  (22 ≤ j.val && j.val ≤ 33 && i.val == j.val + 99 && adj120Dot 0 (j.val - 1))

def gamma120SubDepth (i : Fin 133) : Nat :=
  if i.val = 0 then 0 else if i.val ≤ 120 then 1 else 2

def gamma120SubFlag (i j : Fin 133) : Fin 4 :=
  if i.val = 0 || j.val = 0 then ⟨0, by decide⟩ else ⟨1, by decide⟩

private theorem rcfb_gamma120Sub_row_le (i : Fin 133) :
    rcfbRowSumRat gamma120SubAdj 1000000 certP5334 gamma120SubDepth gamma120SubFlag i ≤
      (230884 : Rat) / 10000 := by
  have hCount : (rcfbRowSumRat gamma120SubAdj 1000000 certP5334 gamma120SubDepth gamma120SubFlag i) ≤
      (230884 : Rat) / 10000 := by
    have hDecomp :
        rcfbRowSumRat gamma120SubAdj 1000000 certP5334 gamma120SubDepth gamma120SubFlag i =
        (∑ j : Fin 133, if gamma120SubAdj i j = true && decide (gamma120SubDepth j = gamma120SubDepth i + 1)
          then (certP5334 (gamma120SubFlag i j) : Rat) / (1000000 : Rat) else 0) +
        (∑ j : Fin 133, if gamma120SubAdj i j = true && decide (gamma120SubDepth i = gamma120SubDepth j + 1)
          then (1000000 : Rat) / (certP5334 (gamma120SubFlag i j) : Rat) else 0) := by
      unfold rcfbRowSumRat
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun j _ => ?_
      by_cases hA : gamma120SubAdj i j = true
      · by_cases hUp : gamma120SubDepth j = gamma120SubDepth i + 1
        · have hNotDn : ¬ (gamma120SubDepth i = gamma120SubDepth i + 1 + 1) := by omega
          simp [hA, hUp, hNotDn, rcfbFlagWeightRat]
        · by_cases hDn : gamma120SubDepth i = gamma120SubDepth j + 1
          · have hNotUp : ¬ (gamma120SubDepth j = gamma120SubDepth j + 1 + 1) := by omega
            simp [hA, hDn, hNotUp, rcfbFlagWeightRat]
          · exfalso
            unfold gamma120SubAdj at hA
            unfold gamma120SubDepth at hUp hDn
            simp only [Bool.or_eq_true, Bool.and_eq_true, beq_iff_eq, decide_eq_true_eq] at hA
            split_ifs at hUp hDn <;> omega
      · simp [hA]
    rw [hDecomp]
    by_cases h0 : i.val = 0
    · have hUpLe : (∑ j : Fin 133,
          if gamma120SubAdj i j = true && decide (gamma120SubDepth j = gamma120SubDepth i + 1)
          then (certP5334 (gamma120SubFlag i j) : Rat) / (1000000 : Rat) else 0) ≤
          ∑ _j : Fin 133, (84569 : Rat) / 1000000 := by
        refine Finset.sum_le_sum fun j _ => ?_
        split_ifs with h
        · have hF : gamma120SubFlag i j = ⟨0, by decide⟩ := by unfold gamma120SubFlag; simp [h0]
          rw [hF]; unfold certP5334; norm_num
        · norm_num
      have hDnZero : (∑ j : Fin 133,
          if gamma120SubAdj i j = true && decide (gamma120SubDepth i = gamma120SubDepth j + 1)
          then (1000000 : Rat) / (certP5334 (gamma120SubFlag i j) : Rat) else 0) = 0 := by
        apply Finset.sum_eq_zero; intro j _
        have hNotDn : ¬ (gamma120SubDepth i = gamma120SubDepth j + 1) := by unfold gamma120SubDepth; simp [h0]
        simp [hNotDn]
      rw [hDnZero, add_zero]
      have hConst : (∑ _j : Fin 133, (84569 : Rat) / 1000000) = 133 * ((84569 : Rat) / 1000000) := by
        simp [Finset.sum_const, Finset.card_univ]
      linarith
    · by_cases h1 : i.val ≤ 120
      · have hUpLe : (∑ j : Fin 133,
            if gamma120SubAdj i j = true && decide (gamma120SubDepth j = gamma120SubDepth i + 1)
            then (certP5334 (gamma120SubFlag i j) : Rat) / (1000000 : Rat) else 0) ≤
            ∑ j : Fin 133, if 121 ≤ j.val then (184569 : Rat) / 1000000 else 0 := by
          refine Finset.sum_le_sum fun j _ => ?_
          by_cases hC : gamma120SubAdj i j = true ∧ gamma120SubDepth j = gamma120SubDepth i + 1
          · have hj121 : 121 ≤ j.val := by
              have hdj := hC.2; unfold gamma120SubDepth at hdj; split_ifs at hdj <;> omega
            have hF : gamma120SubFlag i j = ⟨1, by decide⟩ := by
              unfold gamma120SubFlag
              have hj0 : j.val ≠ 0 := by omega
              simp [h0, hj0]
            simp only [hC.1, hC.2, decide_true, Bool.and_self, ↓reduceIte, hj121, hF, certP5334]
            exact le_rfl
          · have hF : (gamma120SubAdj i j = true && decide (gamma120SubDepth j = gamma120SubDepth i + 1)) = false := by
              cases hA : gamma120SubAdj i j <;> cases hD : decide (gamma120SubDepth j = gamma120SubDepth i + 1)
              · rfl
              · rfl
              · rfl
              · exact absurd ⟨hA, of_decide_eq_true hD⟩ hC
            rw [hF]; simp only [Bool.false_eq_true, ↓reduceIte]; split_ifs <;> norm_num
        have hDnLe : (∑ j : Fin 133,
            if gamma120SubAdj i j = true && decide (gamma120SubDepth i = gamma120SubDepth j + 1)
            then (1000000 : Rat) / (certP5334 (gamma120SubFlag i j) : Rat) else 0) ≤
            ∑ j : Fin 133, if j.val = 0 then (1000000 : Rat) / 84569 else 0 := by
          refine Finset.sum_le_sum fun j _ => ?_
          by_cases hC : gamma120SubAdj i j = true ∧ gamma120SubDepth i = gamma120SubDepth j + 1
          · have hj0 : j.val = 0 := by
              have hdj := hC.2; unfold gamma120SubDepth at hdj; split_ifs at hdj <;> omega
            have hF : gamma120SubFlag i j = ⟨0, by decide⟩ := by unfold gamma120SubFlag; simp [hj0]
            simp only [hC.1, hC.2, decide_true, Bool.and_self, ↓reduceIte, hj0, hF, certP5334]
            exact le_rfl
          · have hF : (gamma120SubAdj i j = true && decide (gamma120SubDepth i = gamma120SubDepth j + 1)) = false := by
              cases hA : gamma120SubAdj i j <;> cases hD : decide (gamma120SubDepth i = gamma120SubDepth j + 1)
              · rfl
              · rfl
              · rfl
              · exact absurd ⟨hA, of_decide_eq_true hD⟩ hC
            rw [hF]; simp only [Bool.false_eq_true, ↓reduceIte]; split_ifs <;> norm_num
        have hCard12 : (∑ j : Fin 133, if 121 ≤ j.val then (184569 : Rat) / 1000000 else 0) =
            12 * ((184569 : Rat) / 1000000) := by
          have hc : (Finset.univ.filter (fun j : Fin 133 => 121 ≤ j.val)).card = 12 := by decide
          rw [← Finset.sum_filter, Finset.sum_const, hc]; norm_num
        have hCard1 : (∑ j : Fin 133, if j.val = 0 then (1000000 : Rat) / 84569 else 0) =
            (1000000 : Rat) / 84569 := by
          have hc : (Finset.univ.filter (fun j : Fin 133 => j.val = 0)).card = 1 := by decide
          rw [← Finset.sum_filter, Finset.sum_const, hc]; norm_num
        linarith
      · have hUpZero : (∑ j : Fin 133,
            if gamma120SubAdj i j = true && decide (gamma120SubDepth j = gamma120SubDepth i + 1)
            then (certP5334 (gamma120SubFlag i j) : Rat) / (1000000 : Rat) else 0) = 0 := by
          apply Finset.sum_eq_zero; intro j _
          have hNotUp : ¬ (gamma120SubDepth j = gamma120SubDepth i + 1) := by
            have hi2 : gamma120SubDepth i = 2 := by unfold gamma120SubDepth; simp [h0, h1]
            have hjLe : gamma120SubDepth j ≤ 2 := by unfold gamma120SubDepth; split_ifs <;> omega
            omega
          simp [hNotUp]
        have hDnLe : (∑ j : Fin 133,
            if gamma120SubAdj i j = true && decide (gamma120SubDepth i = gamma120SubDepth j + 1)
            then (1000000 : Rat) / (certP5334 (gamma120SubFlag i j) : Rat) else 0) ≤
            ∑ j : Fin 133, if (j.val = 1 ∨ j.val = i.val - 99) then (1000000 : Rat) / 184569 else 0 := by
          refine Finset.sum_le_sum fun j _ => ?_
          by_cases hC : gamma120SubAdj i j = true ∧ gamma120SubDepth i = gamma120SubDepth j + 1
          · have hjP : j.val = 1 ∨ j.val = i.val - 99 := by
              have hA := hC.1; unfold gamma120SubAdj at hA
              simp only [Bool.or_eq_true, Bool.and_eq_true, beq_iff_eq, decide_eq_true_eq] at hA
              rcases hA with (((((h | h) | h) | h) | h) | h) <;> omega
            have hj0 : j.val ≠ 0 := by omega
            have hF : gamma120SubFlag i j = ⟨1, by decide⟩ := by unfold gamma120SubFlag; simp [h0, hj0]
            simp only [hC.1, hC.2, decide_true, Bool.and_self, ↓reduceIte, hjP, hF, certP5334]
            exact le_rfl
          · have hF : (gamma120SubAdj i j = true && decide (gamma120SubDepth i = gamma120SubDepth j + 1)) = false := by
              cases hA : gamma120SubAdj i j <;> cases hD : decide (gamma120SubDepth i = gamma120SubDepth j + 1)
              · rfl
              · rfl
              · rfl
              · exact absurd ⟨hA, of_decide_eq_true hD⟩ hC
            rw [hF]; simp only [Bool.false_eq_true, ↓reduceIte]; split_ifs <;> norm_num
        have hCard2 : (∑ j : Fin 133, if (j.val = 1 ∨ j.val = i.val - 99) then (1000000 : Rat) / 184569 else 0) ≤
            2 * ((1000000 : Rat) / 184569) := by
          have hSub : (Finset.univ.filter (fun j : Fin 133 => j.val = 1 ∨ j.val = i.val - 99)).card ≤ 2 := by
            have h1c : (Finset.univ.filter (fun j : Fin 133 => j.val = 1)).card ≤ 1 := by decide
            have h2c : (Finset.univ.filter (fun j : Fin 133 => j.val = i.val - 99)).card ≤ 1 := by
              refine Finset.card_le_one.mpr ?_
              intro a ha b hb
              simp only [Finset.mem_filter, Finset.mem_univ, true_and] at ha hb
              exact Fin.ext (ha.trans hb.symm)
            have hU : Finset.univ.filter (fun j : Fin 133 => j.val = 1 ∨ j.val = i.val - 99) ⊆
                Finset.univ.filter (fun j : Fin 133 => j.val = 1) ∪
                Finset.univ.filter (fun j : Fin 133 => j.val = i.val - 99) := by
              intro x hx; simp only [Finset.mem_union, Finset.mem_filter, Finset.mem_univ, true_and] at hx ⊢; exact hx
            exact (Finset.card_le_card hU).trans ((Finset.card_union_le _ _).trans (by omega))
          rw [← Finset.sum_filter, Finset.sum_const]
          have hR : ((Finset.univ.filter (fun j : Fin 133 => j.val = 1 ∨ j.val = i.val - 99)).card : Rat) ≤ 2 := by
            exact_mod_cast hSub
          simp only [nsmul_eq_mul]
          exact mul_le_mul_of_nonneg_right hR (by norm_num)
        rw [hUpZero, zero_add]
        linarith
  exact hCount

/-! ### Exact `cfLeftAct`-Computed Return Walks `a_0, a_2, a_4, a_6` on `Cay(W(Γ_24), S)` -/

/-- Exact 1-step endpoint indicator on `ValidCF`. -/
def w1FastCF (v : ValidCF) : Nat :=
  match v.val with
  | [[_]] => 1
  | _ => 0

/-- Exact 2-step walk multiplicity `W_2(v)` on `ValidCF` (proved equal to the exact count of
    `(x, y) : Fin 24 × Fin 24` with `cfLeftAct y (cfLeftAct x emptyCF) = v`). -/
def w2FastCF (v : ValidCF) : Nat :=
  match v.val with
  | [] => 24
  | [[_, _]] => 2
  | [[_], [_]] => 1
  | _ => 0

/-- Exact 3-step walk multiplicity `W_3(v)` on `ValidCF`, defined directly as
    `∑ z : Fin 24, w2FastCF (cfLeftAct z v)`. -/
def w3ExactCF (v : ValidCF) : Nat :=
  ∑ z : Fin 24, w2FastCF (cfLeftAct z v)

/-- Fast closed-form `W_3(v)` on reachable `ValidCF` states of length `1` or `3`. -/
def w3FastCF (v : ValidCF) : Nat :=
  match v.val with
  | [[_]] => 55
  | [[_, _, _]] => 6
  | [[x, y], [z]] => (if adj24 y z then 2 else 1) + (if adj24 x z then 2 else 1)
  | [[_], [_, _]] => 2
  | [[_], [_], [_]] => 1
  | _ => 0

private theorem rcfb_insertSorted_len (x : Fin 24) (ys : List (Fin 24)) (hx : x ∉ ys) :
    (insertSortedFin24 x ys).length = ys.length + 1 := by
  induction ys with
  | nil => rfl
  | cons y rest ih =>
    have hxy : x ≠ y := fun heq => hx (heq ▸ by simp)
    have hxr : x ∉ rest := fun hm => hx (by simp [hm])
    simp only [insertSortedFin24, hxy, ↓reduceIte]
    split_ifs
    · simp
    · simp [ih hxr]

private theorem rcfb_mergeSorted_len (xs ys : List (Fin 24)) (hN : xs.Nodup)
    (hD : ∀ x ∈ xs, x ∉ ys) :
    (mergeSortedFin24 xs ys).length = xs.length + ys.length := by
  induction xs with
  | nil => simp [mergeSortedFin24]
  | cons x rest ih =>
    rcases List.nodup_cons.mp hN with ⟨hxr, hNr⟩
    have hNotM : x ∉ mergeSortedFin24 rest ys := by
      intro hm
      rcases (rcfb_mem_mergeSorted rest ys x).mp hm with h1 | h2
      · exact hxr h1
      · exact hD x (by simp) h2
    simp only [mergeSortedFin24]
    rw [rcfb_insertSorted_len x _ hNotM, ih hNr (fun z hz => hD z (by simp [hz]))]
    simp; omega

private theorem rcfb_filter_split_len {α : Type} (p : α → Bool) (l : List α) :
    (l.filter p).length + (l.filter (fun x => !(p x))).length = l.length := by
  induction l with
  | nil => rfl
  | cons a t ih =>
    cases hp : p a <;> simp [List.filter, hp] <;> omega

private theorem rcfb_strictAsc_lt_all (a : Fin 24) (t : List (Fin 24))
    (h : isStrictAscFin24 (a :: t) = true) : ∀ x ∈ t, a.val < x.val := by
  induction t generalizing a with
  | nil => intro x hx; cases hx
  | cons b bs ih =>
    simp only [isStrictAscFin24, Bool.and_eq_true, decide_eq_true_eq] at h
    intro x hx
    rcases List.mem_cons.mp hx with rfl | hxbs
    · exact h.1
    · exact Nat.lt_trans h.1 (ih b h.2 x hxbs)

private theorem rcfb_strictAsc_nodup (c : List (Fin 24)) (h : isStrictAscFin24 c = true) : c.Nodup := by
  induction c with
  | nil => exact List.nodup_nil
  | cons a t ih =>
    have hTail : isStrictAscFin24 t = true := by
      cases t with
      | nil => rfl
      | cons b bs => simp only [isStrictAscFin24, Bool.and_eq_true] at h; exact h.2
    refine List.nodup_cons.mpr ⟨fun hm => ?_, ih hTail⟩
    have hlt := rcfb_strictAsc_lt_all a t h a hm
    omega

private theorem rcfb_cfRepack_flatten_len (c : List (Fin 24)) (rest : List (List (Fin 24)))
    (hc : isCanonClique24 c = true) (hV : isValidFoataBlocks rest = true) (hD : DisjHead c rest) :
    (cfRepack c rest).flatten.length = c.length + rest.flatten.length := by
  induction rest generalizing c with
  | nil =>
    cases c with
    | nil => rfl
    | cons a t => simp [cfRepack]
  | cons d ds ih =>
    cases c with
    | nil => simp [cfRepack]
    | cons a t =>
      have hVd := (rcfb_foata_cons_iff d ds).mp hV
      set moved := d.filter (fun y => (a :: t).all (fun x => adj24 x y))
      set stay := d.filter (fun y => !((a :: t).all (fun x => adj24 x y)))
      have hNodup : (a :: t).Nodup := rcfb_strictAsc_nodup _ ((rcfb_canonClique_iff _).mp hc).1
      have hDisjMoved : ∀ x ∈ (a :: t), x ∉ moved := fun x hx hm =>
        hD x hx (List.mem_filter.mp hm).1
      have hDisjStay : DisjHead stay ds := by
        cases ds with
        | nil => trivial
        | cons e es =>
          have hFol := (rcfb_cfCanFollow_iff d e).mp hVd.2.2.2
          intro x hx hxe
          exact (hFol.2 x hxe).1 (List.mem_filter.mp hx).1
      have hStayC : isCanonClique24 stay = true := rcfb_canonClique_filter _ d hVd.2.1
      simp only [cfRepack, List.flatten_cons, List.length_append]
      rw [rcfb_mergeSorted_len (a :: t) moved hNodup hDisjMoved, ih stay hStayC hVd.2.2.1 hDisjStay]
      have hSp : moved.length + stay.length = d.length :=
        rcfb_filter_split_len (fun y => (a :: t).all (fun x => adj24 x y)) d
      omega

private theorem rcfb_w2Fast_zero_of_len_gt2 (v : ValidCF) (h : 2 < v.val.flatten.length) :
    w2FastCF v = 0 := by
  rcases v with ⟨blocks, hV⟩
  unfold w2FastCF
  match blocks with
  | [] => simp at h
  | [[_, _]] => simp at h
  | [[_], [_]] => simp at h
  | [[]] | [[_]] | [[_, _, _]] | [_ :: _ :: _ :: _ :: _]
  | [[], _] | [[_], []] | [[_], _ :: _ :: _] | [_ :: _ :: _, _]
  | _ :: _ :: _ :: _ => simp

private theorem rcfb_w1_count_eq (v : ValidCF) :
    (∑ x : Fin 24, if cfLeftAct x emptyCF = v then 1 else 0) = w1FastCF v := by
  rcases v with ⟨blocks, hV⟩
  match blocks with
  | [[a]] =>
    have hEq : ∀ x : Fin 24, (cfLeftAct x emptyCF = ⟨[[a]], hV⟩) ↔ x = a := by
      intro x; constructor
      · intro h; have hv := congrArg Subtype.val h; simp [cfLeftAct, cfLeftActRaw, emptyCF] at hv; exact hv
      · intro h; subst h; exact Subtype.ext rfl
    simp only [hEq, w1FastCF]
    simp
  | [] =>
    have hNe : ∀ x : Fin 24, cfLeftAct x emptyCF ≠ ⟨[], hV⟩ := fun x h => by
      have hv := congrArg Subtype.val h; simp [cfLeftAct, cfLeftActRaw, emptyCF] at hv
    simp [hNe, w1FastCF]
  | [[]] =>
    have hNe : ∀ x : Fin 24, cfLeftAct x emptyCF ≠ ⟨[[]], hV⟩ := fun x h => by
      have hv := congrArg Subtype.val h; simp [cfLeftAct, cfLeftActRaw, emptyCF] at hv
    simp [hNe, w1FastCF]
  | [a :: b :: t] =>
    have hNe : ∀ x : Fin 24, cfLeftAct x emptyCF ≠ ⟨[a :: b :: t], hV⟩ := fun x h => by
      have hv := congrArg Subtype.val h; simp [cfLeftAct, cfLeftActRaw, emptyCF] at hv
    simp [hNe, w1FastCF]
  | c1 :: c2 :: rest =>
    have hNe : ∀ x : Fin 24, cfLeftAct x emptyCF ≠ ⟨c1 :: c2 :: rest, hV⟩ := fun x h => by
      have hv := congrArg Subtype.val h; simp [cfLeftAct, cfLeftActRaw, emptyCF] at hv
    simp [hNe, w1FastCF]

private theorem rcfb_w2_count_eq_inv (v : ValidCF) :
    (∑ x : Fin 24, ∑ y : Fin 24, if cfLeftAct y (cfLeftAct x emptyCF) = v then 1 else 0) =
    ∑ y : Fin 24, w1FastCF (cfLeftAct y v) := by
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun y _ => ?_
  have hIff : ∀ x : Fin 24, (cfLeftAct y (cfLeftAct x emptyCF) = v) ↔ (cfLeftAct x emptyCF = cfLeftAct y v) := by
    intro x; constructor
    · intro h; rw [← h, rcfb_cfLeftAct_invol]
    · intro h; rw [h, rcfb_cfLeftAct_invol]
  simp only [hIff, rcfb_w1_count_eq]

private theorem rcfb_cfLeftAct_notMem_len (y : Fin 24) (c : List (Fin 24)) (rest : List (List (Fin 24)))
    (hv : isValidFoataBlocks (c :: rest) = true) (hy : y ∉ c) :
    (cfLeftAct y ⟨c :: rest, hv⟩).val.flatten.length = (c :: rest).flatten.length + 1 := by
  have hAnyF : (c.any (fun z => decide (z = y))) = false :=
    List.any_eq_false.mpr (fun z hz => by simp [show z ≠ y from fun heq => hy (heq ▸ hz)])
  have hVal : (cfLeftAct y ⟨c :: rest, hv⟩).val = cfRepack [y] (c :: rest) := by
    simp [cfLeftAct, cfLeftActRaw, hAnyF]
  rw [hVal]
  have hDisj : DisjHead [y] (c :: rest) := fun z hz hzc => hy ((List.mem_singleton.mp hz) ▸ hzc)
  have hLen := rcfb_cfRepack_flatten_len [y] (c :: rest) (rcfb_canon_single y) hv hDisj
  rw [hLen]; simp; omega

private theorem rcfb_w1_zero_of_len_ne1 (u : ValidCF) (hne : u.val.flatten.length ≠ 1) :
    w1FastCF u = 0 := by
  rcases u with ⟨bs, _⟩
  unfold w1FastCF
  match bs with
  | [[_]] => simp at hne
  | [] | [[]] | [_ :: _ :: _] | _ :: _ :: _ => simp

private theorem rcfb_erase_len_of_nodup (y : Fin 24) (l : List (Fin 24)) (hN : l.Nodup) (hy : y ∈ l) :
    (eraseFin24 y l).length + 1 = l.length := by
  have hCnt1 : (l.filter (fun z => decide (z = y))).length = 1 := by
    induction l with
    | nil => cases hy
    | cons u us ih =>
      rcases List.nodup_cons.mp hN with ⟨huNot, hNus⟩
      rcases List.mem_cons.mp hy with rfl | hmus
      · have hF0 : (us.filter (fun z => decide (z = y))).length = 0 :=
          List.length_eq_zero_iff.mpr (List.filter_eq_nil_iff.mpr fun z hz => by
            simp [show z ≠ y from fun heq => huNot (heq ▸ hz)])
        simp [List.filter, hF0]
      · have hne : u ≠ y := fun heq => huNot (heq ▸ hmus)
        have hrec := ih hNus hmus
        simp [List.filter, hne, hrec]
  have hSp := rcfb_filter_split_len (fun z : Fin 24 => decide (z = y)) l
  have hEqE : eraseFin24 y l = l.filter (fun z => !(decide (z = y))) := by
    unfold eraseFin24
    refine List.filter_congr fun z _ => ?_
    by_cases hzy : z = y <;> simp [hzy]
  rw [hEqE]; omega

private theorem rcfb_w2_count_eq_w2Fast (v : ValidCF) :
    (∑ x : Fin 24, ∑ y : Fin 24, if cfLeftAct y (cfLeftAct x emptyCF) = v then 1 else 0) = w2FastCF v := by
  rw [rcfb_w2_count_eq_inv]
  rcases v with ⟨blocks, hV⟩
  match blocks with
  | [] =>
    have hOne : ∀ y : Fin 24, w1FastCF (cfLeftAct y ⟨[], hV⟩) = 1 := fun y => by
      simp [cfLeftAct, cfLeftActRaw, w1FastCF]
    simp [hOne, w2FastCF]
  | [[a, b]] =>
    have hV2 := (rcfb_foata_cons_iff [a, b] []).mp hV
    have hab : a.val < b.val := by
      have hAsc := ((rcfb_canonClique_iff [a, b]).mp hV2.2.1).1
      simp [isStrictAscFin24] at hAsc; exact hAsc
    have hne : a ≠ b := fun h => by subst h; omega
    have hTerm : ∀ y : Fin 24, w1FastCF (cfLeftAct y ⟨[[a, b]], hV⟩) = if (y = a ∨ y = b) then 1 else 0 := by
      intro y
      by_cases hya : y = a
      · subst hya
        have hEq : (cfLeftAct y ⟨[[y, b]], hV⟩).val = [[b]] := by
          simp [cfLeftAct, cfLeftActRaw, eraseFin24, cfRepack, hne.symm]
        simp [w1FastCF, hEq]
      · by_cases hyb : y = b
        · subst hyb
          have hEq : (cfLeftAct y ⟨[[a, y]], hV⟩).val = [[a]] := by
            simp [cfLeftAct, cfLeftActRaw, eraseFin24, cfRepack, hne]
          simp [w1FastCF, hEq]
        · have hyNot : y ∉ ([a, b] : List (Fin 24)) := by simp [hya, hyb]
          have hL := rcfb_cfLeftAct_notMem_len y [a, b] [] hV hyNot
          simp only [hya, hyb, or_self, ↓reduceIte]
          exact rcfb_w1_zero_of_len_ne1 _ (by rw [hL]; simp)
    simp only [hTerm, w2FastCF]
    rw [← Finset.sum_filter, Finset.sum_const, smul_eq_mul, mul_one]
    have hSet : Finset.univ.filter (fun y : Fin 24 => y = a ∨ y = b) = ({a, b} : Finset (Fin 24)) := by
      ext y; simp
    rw [hSet, Finset.card_pair hne]
  | [[a], [b]] =>
    have hTerm : ∀ y : Fin 24, w1FastCF (cfLeftAct y ⟨[[a], [b]], hV⟩) = if y = a then 1 else 0 := by
      intro y
      by_cases hya : y = a
      · subst hya
        have hEq : (cfLeftAct y ⟨[[y], [b]], hV⟩).val = [[b]] := by
          simp [cfLeftAct, cfLeftActRaw, eraseFin24, cfRepack]
        simp [w1FastCF, hEq]
      · have hyNot : y ∉ ([a] : List (Fin 24)) := by simp [hya]
        have hL := rcfb_cfLeftAct_notMem_len y [a] [[b]] hV hyNot
        simp only [hya, ↓reduceIte]
        exact rcfb_w1_zero_of_len_ne1 _ (by rw [hL]; simp)
    simp only [hTerm, w2FastCF]; simp
  | [[a]] =>
    have hZero : ∀ y : Fin 24, w1FastCF (cfLeftAct y ⟨[[a]], hV⟩) = 0 := by
      intro y
      by_cases hya : y = a
      · subst hya
        have hEq : (cfLeftAct y ⟨[[y]], hV⟩).val = [] := by
          simp [cfLeftAct, cfLeftActRaw, eraseFin24, cfRepack]
        simp [w1FastCF, hEq]
      · have hyNot : y ∉ ([a] : List (Fin 24)) := by simp [hya]
        have hL := rcfb_cfLeftAct_notMem_len y [a] [] hV hyNot
        exact rcfb_w1_zero_of_len_ne1 _ (by rw [hL]; simp)
    simp [hZero, w2FastCF]
  | [[]] =>
    simp [isValidFoataBlocks] at hV
  | [a :: b :: c :: t] =>
    have hZero : ∀ y : Fin 24, w1FastCF (cfLeftAct y ⟨[a :: b :: c :: t], hV⟩) = 0 := by
      intro y
      by_cases hy : y ∈ (a :: b :: c :: t)
      · have hV1 := (rcfb_foata_cons_iff (a :: b :: c :: t) []).mp hV
        have hAnyT : ((a :: b :: c :: t).any (fun z => decide (z = y))) = true :=
          List.any_eq_true.mpr ⟨y, hy, by simp⟩
        have hVal : (cfLeftAct y ⟨[a :: b :: c :: t], hV⟩).val =
            cfRepack (eraseFin24 y (a :: b :: c :: t)) [] := by
          simp [cfLeftAct, cfLeftActRaw, hAnyT]
        have hNodup := rcfb_strictAsc_nodup _ ((rcfb_canonClique_iff _).mp hV1.2.1).1
        have hEraseLen := rcfb_erase_len_of_nodup y (a :: b :: c :: t) hNodup hy
        have hLen : (cfLeftAct y ⟨[a :: b :: c :: t], hV⟩).val.flatten.length ≥ 2 := by
          rw [hVal]
          cases hE : eraseFin24 y (a :: b :: c :: t) with
          | nil => rw [hE] at hEraseLen; simp at hEraseLen
          | cons u us => simp [cfRepack]; rw [hE] at hEraseLen; simp at hEraseLen; omega
        exact rcfb_w1_zero_of_len_ne1 _ (by omega)
      · have hL := rcfb_cfLeftAct_notMem_len y (a :: b :: c :: t) [] hV hy
        exact rcfb_w1_zero_of_len_ne1 _ (by rw [hL]; simp)
    simp [hZero, w2FastCF]
  | c1 :: c2 :: rest =>
    have hV1 := (rcfb_foata_cons_iff c1 (c2 :: rest)).mp hV
    have hV2 := (rcfb_foata_cons_iff c2 rest).mp hV1.2.2.1
    have hLenC1 : 1 ≤ c1.length := by cases c1 <;> simp at hV1 ⊢
    have hLenC2 : 1 ≤ c2.length := by cases c2 <;> simp at hV2 ⊢
    have hSplit : (∃ a b : Fin 24, c1 = [a] ∧ c2 = [b] ∧ rest = []) ∨
        3 ≤ (c1 :: c2 :: rest).flatten.length := by
      cases rest with
      | cons c3 rs =>
        have hV3 := (rcfb_foata_cons_iff c3 rs).mp hV2.2.2.1
        have hLenC3 : 1 ≤ c3.length := by cases c3 <;> simp at hV3 ⊢
        exact Or.inr (by simp; omega)
      | nil =>
        cases c1 with
        | nil => simp at hLenC1
        | cons a t1 =>
          cases t1 with
          | cons _ _ => exact Or.inr (by simp; omega)
          | nil =>
            cases c2 with
            | nil => simp at hLenC2
            | cons b t2 =>
              cases t2 with
              | cons _ _ => exact Or.inr (by simp)
              | nil => exact Or.inl ⟨a, b, rfl, rfl, rfl⟩
    rcases hSplit with ⟨a, b, rfl, rfl, rfl⟩ | hGe3
    · have hTerm : ∀ y : Fin 24, w1FastCF (cfLeftAct y ⟨[[a], [b]], hV⟩) = if y = a then 1 else 0 := by
        intro y
        by_cases hya : y = a
        · subst hya
          have hEq : (cfLeftAct y ⟨[[y], [b]], hV⟩).val = [[b]] := by
            simp [cfLeftAct, cfLeftActRaw, eraseFin24, cfRepack]
          simp [w1FastCF, hEq]
        · have hyNot : y ∉ ([a] : List (Fin 24)) := by simp [hya]
          have hL := rcfb_cfLeftAct_notMem_len y [a] [[b]] hV hyNot
          simp only [hya, ↓reduceIte]
          exact rcfb_w1_zero_of_len_ne1 _ (by rw [hL]; simp)
      simp only [hTerm, w2FastCF]; simp
    · have hZero : ∀ y : Fin 24, w1FastCF (cfLeftAct y ⟨c1 :: c2 :: rest, hV⟩) = 0 := by
        intro y
        by_cases hy : y ∈ c1
        · have hAnyT : (c1.any (fun z => decide (z = y))) = true :=
            List.any_eq_true.mpr ⟨y, hy, by simp⟩
          have hVal : (cfLeftAct y ⟨c1 :: c2 :: rest, hV⟩).val =
              cfRepack (eraseFin24 y c1) (c2 :: rest) := by
            simp [cfLeftAct, cfLeftActRaw, hAnyT]
          have hDisjE : DisjHead (eraseFin24 y c1) (c2 :: rest) := by
            have hFol := (rcfb_cfCanFollow_iff c1 c2).mp hV1.2.2.2
            intro z hz hzc2; exact (hFol.2 z hzc2).1 (List.mem_filter.mp hz).1
          have hLenR := rcfb_cfRepack_flatten_len (eraseFin24 y c1) (c2 :: rest)
            (rcfb_canonClique_filter _ c1 hV1.2.1) hV1.2.2.1 hDisjE
          have hNodup := rcfb_strictAsc_nodup _ ((rcfb_canonClique_iff c1).mp hV1.2.1).1
          have hEraseLen := rcfb_erase_len_of_nodup y c1 hNodup hy
          have hFlatEq : (c1 :: c2 :: rest).flatten.length = c1.length + (c2 :: rest).flatten.length := by
            simp [List.flatten_cons]
          have hL : (cfLeftAct y ⟨c1 :: c2 :: rest, hV⟩).val.flatten.length ≥ 2 := by
            rw [hVal, hLenR]; omega
          exact rcfb_w1_zero_of_len_ne1 _ (by omega)
        · have hL := rcfb_cfLeftAct_notMem_len y c1 (c2 :: rest) hV hy
          exact rcfb_w1_zero_of_len_ne1 _ (by omega)
      have hW2Zero : w2FastCF ⟨c1 :: c2 :: rest, hV⟩ = 0 :=
        rcfb_w2Fast_zero_of_len_gt2 ⟨c1 :: c2 :: rest, hV⟩ (by change 2 < (c1 :: c2 :: rest).flatten.length; omega)
      simp [hZero, hW2Zero]

private theorem rcfb_w3_count_eq_w3Exact (v : ValidCF) :
    (∑ x : Fin 24, ∑ y : Fin 24, ∑ z : Fin 24,
      if cfLeftAct z (cfLeftAct y (cfLeftAct x emptyCF)) = v then 1 else 0) = w3ExactCF v := by
  unfold w3ExactCF
  have hSwap :
      (∑ x : Fin 24, ∑ y : Fin 24, ∑ z : Fin 24,
        if cfLeftAct z (cfLeftAct y (cfLeftAct x emptyCF)) = v then 1 else 0) =
      ∑ z : Fin 24, ∑ x : Fin 24, ∑ y : Fin 24,
        if cfLeftAct z (cfLeftAct y (cfLeftAct x emptyCF)) = v then 1 else 0 := by
    conv_lhs => arg 2; ext x; rw [Finset.sum_comm]
    rw [Finset.sum_comm]
  rw [hSwap]
  refine Finset.sum_congr rfl fun z _ => ?_
  have hIff : ∀ x y : Fin 24,
      (cfLeftAct z (cfLeftAct y (cfLeftAct x emptyCF)) = v) ↔
      (cfLeftAct y (cfLeftAct x emptyCF) = cfLeftAct z v) := by
    intro x y; constructor
    · intro h; rw [← h, rcfb_cfLeftAct_invol]
    · intro h; rw [h, rcfb_cfLeftAct_invol]
  simp only [hIff, rcfb_w2_count_eq_w2Fast]

private theorem rcfb_w3Exact_eq_w3Fast_len3 (v : ValidCF)
    (hLen : v.val.flatten.length = 1 ∨ v.val.flatten.length = 3) :
    w3ExactCF v = w3FastCF v := by
  rcases v with ⟨blocks, hV⟩
  match blocks with
  | [[a]] =>
    have hAll24 : ∀ x : Fin 24,
        (∑ z : Fin 24, w2FastCF (cfLeftAct z ⟨[[x]], by simp [isValidFoataBlocks, isCanonClique24, isStrictAscFin24]⟩)) = 55 := by
      decide
    simpa [w3ExactCF, w3FastCF] using hAll24 a
  | [[a, b, c]] =>
    have hV1 := (rcfb_foata_cons_iff [a, b, c] []).mp hV
    have hAsc := ((rcfb_canonClique_iff [a, b, c]).mp hV1.2.1).1
    simp [isStrictAscFin24] at hAsc
    have hab : a ≠ b := fun h => by subst h; omega
    have hac : a ≠ c := fun h => by subst h; omega
    have hbc : b ≠ c := fun h => by subst h; omega
    have hTerm : ∀ z : Fin 24, w2FastCF (cfLeftAct z ⟨[[a, b, c]], hV⟩) =
        if (z = a ∨ z = b ∨ z = c) then 2 else 0 := by
      intro z
      by_cases hza : z = a
      · subst hza
        have hEq : (cfLeftAct z ⟨[[z, b, c]], hV⟩).val = [[b, c]] := by
          simp [cfLeftAct, cfLeftActRaw, eraseFin24, cfRepack, hab.symm, hac.symm]
        simp [w2FastCF, hEq]
      · by_cases hzb : z = b
        · subst hzb
          have hEq : (cfLeftAct z ⟨[[a, z, c]], hV⟩).val = [[a, c]] := by
            simp [cfLeftAct, cfLeftActRaw, eraseFin24, cfRepack, hab, hbc.symm]
          simp [w2FastCF, hEq]
        · by_cases hzc : z = c
          · subst hzc
            have hEq : (cfLeftAct z ⟨[[a, b, z]], hV⟩).val = [[a, b]] := by
              simp [cfLeftAct, cfLeftActRaw, eraseFin24, cfRepack, hac, hbc]
            simp [w2FastCF, hEq]
          · have hzNot : z ∉ ([a, b, c] : List (Fin 24)) := by simp [hza, hzb, hzc]
            have hL := rcfb_cfLeftAct_notMem_len z [a, b, c] [] hV hzNot
            simp only [hza, hzb, hzc, or_self, ↓reduceIte]
            exact rcfb_w2Fast_zero_of_len_gt2 _ (by rw [hL]; simp)
    unfold w3ExactCF w3FastCF; simp only [hTerm]
    rw [← Finset.sum_filter, Finset.sum_const, smul_eq_mul]
    have hSet : Finset.univ.filter (fun z : Fin 24 => z = a ∨ z = b ∨ z = c) = ({a, b, c} : Finset (Fin 24)) := by
      ext z; simp
    rw [hSet, Finset.card_insert_of_notMem (by simp [hab, hac]), Finset.card_pair hbc]
  | [[a, b], [c]] =>
    have hV1 := (rcfb_foata_cons_iff [a, b] [[c]]).mp hV
    have hAsc := ((rcfb_canonClique_iff [a, b]).mp hV1.2.1).1
    simp [isStrictAscFin24] at hAsc
    have hab : a ≠ b := fun h => by subst h; omega
    have hTerm : ∀ z : Fin 24, w2FastCF (cfLeftAct z ⟨[[a, b], [c]], hV⟩) =
        (if z = a then (if adj24 b c then 2 else 1) else 0) +
        (if z = b then (if adj24 a c then 2 else 1) else 0) := by
      intro z
      by_cases hza : z = a
      · subst hza
        simp only [↓reduceIte, hab, add_zero]
        have hVal : (cfLeftAct z ⟨[[z, b], [c]], hV⟩).val = cfRepack [b] [[c]] := by
          simp [cfLeftAct, cfLeftActRaw, eraseFin24, hab.symm]
        cases hadj : adj24 b c
        · have hR : cfRepack [b] [[c]] = [[b], [c]] := by simp [cfRepack, hadj, mergeSortedFin24, insertSortedFin24]
          simp [w2FastCF, hVal, hR]
        · have hFol := (rcfb_cfCanFollow_iff [z, b] [c]).mp hV1.2.2.2
          have hbc : b ≠ c := fun h => (hFol.2 c (by simp)).1 (by simp [h])
          have hR : cfRepack [b] [[c]] = [insertSortedFin24 b [c]] := by
            simp [cfRepack, hadj, mergeSortedFin24]
          have hIns : ∃ p q, insertSortedFin24 b [c] = [p, q] := by
            unfold insertSortedFin24
            by_cases hlt : b.val < c.val
            · exact ⟨b, c, by simp [hlt]⟩
            · exact ⟨c, b, by simp [hlt, hbc, insertSortedFin24]⟩
          rcases hIns with ⟨p, q, hpq⟩
          simp [w2FastCF, hVal, hR, hpq]
      · by_cases hzb : z = b
        · subst hzb
          simp only [hza, ↓reduceIte, zero_add]
          have hVal : (cfLeftAct z ⟨[[a, z], [c]], hV⟩).val = cfRepack [a] [[c]] := by
            simp [cfLeftAct, cfLeftActRaw, eraseFin24, hab]
          cases hadj : adj24 a c
          · have hR : cfRepack [a] [[c]] = [[a], [c]] := by simp [cfRepack, hadj, mergeSortedFin24, insertSortedFin24]
            simp [w2FastCF, hVal, hR]
          · have hFol := (rcfb_cfCanFollow_iff [a, z] [c]).mp hV1.2.2.2
            have hac : a ≠ c := fun h => (hFol.2 c (by simp)).1 (by simp [h])
            have hR : cfRepack [a] [[c]] = [insertSortedFin24 a [c]] := by
              simp [cfRepack, hadj, mergeSortedFin24]
            have hIns : ∃ p q, insertSortedFin24 a [c] = [p, q] := by
              unfold insertSortedFin24
              by_cases hlt : a.val < c.val
              · exact ⟨a, c, by simp [hlt]⟩
              · exact ⟨c, a, by simp [hlt, hac, insertSortedFin24]⟩
            rcases hIns with ⟨p, q, hpq⟩
            simp [w2FastCF, hVal, hR, hpq]
        · have hzNot : z ∉ ([a, b] : List (Fin 24)) := by simp [hza, hzb]
          have hL := rcfb_cfLeftAct_notMem_len z [a, b] [[c]] hV hzNot
          simp only [hza, hzb, ↓reduceIte, add_zero]
          exact rcfb_w2Fast_zero_of_len_gt2 _ (by rw [hL]; simp)
    unfold w3ExactCF w3FastCF; simp only [hTerm, Finset.sum_add_distrib]; simp
  | [[a], [b, c]] =>
    have hTerm : ∀ z : Fin 24, w2FastCF (cfLeftAct z ⟨[[a], [b, c]], hV⟩) = if z = a then 2 else 0 := by
      intro z
      by_cases hza : z = a
      · subst hza
        have hEq : (cfLeftAct z ⟨[[z], [b, c]], hV⟩).val = [[b, c]] := by
          simp [cfLeftAct, cfLeftActRaw, eraseFin24, cfRepack]
        simp [w2FastCF, hEq]
      · have hzNot : z ∉ ([a] : List (Fin 24)) := by simp [hza]
        have hL := rcfb_cfLeftAct_notMem_len z [a] [[b, c]] hV hzNot
        simp only [hza, ↓reduceIte]
        exact rcfb_w2Fast_zero_of_len_gt2 _ (by rw [hL]; simp)
    unfold w3ExactCF w3FastCF; simp only [hTerm]; simp
  | [[a], [b], [c]] =>
    have hTerm : ∀ z : Fin 24, w2FastCF (cfLeftAct z ⟨[[a], [b], [c]], hV⟩) = if z = a then 1 else 0 := by
      intro z
      by_cases hza : z = a
      · subst hza
        have hEq : (cfLeftAct z ⟨[[z], [b], [c]], hV⟩).val = [[b], [c]] := by
          simp [cfLeftAct, cfLeftActRaw, eraseFin24, cfRepack]
        simp [w2FastCF, hEq]
      · have hzNot : z ∉ ([a] : List (Fin 24)) := by simp [hza]
        have hL := rcfb_cfLeftAct_notMem_len z [a] [[b], [c]] hV hzNot
        simp only [hza, ↓reduceIte]
        exact rcfb_w2Fast_zero_of_len_gt2 _ (by rw [hL]; simp)
    unfold w3ExactCF w3FastCF; simp only [hTerm]; simp
  | [] => simp at hLen
  | [[]] | [[_, _]] | [_ :: _ :: _ :: _ :: _] => simp at hLen
  | [[], _] | [[_], []] | [[_, _], []] => simp [isValidFoataBlocks, cfCanFollow] at hV
  | [[_], [_]] | [[_], _ :: _ :: _ :: _] | [[_, _], _ :: _ :: _] => simp at hLen
  | [_ :: _ :: _ :: _, c2] =>
    have hV1 := (rcfb_foata_cons_iff _ [c2]).mp hV
    have hV2 := (rcfb_foata_cons_iff c2 []).mp hV1.2.2.1
    have h2 : 1 ≤ c2.length := by cases c2 <;> simp at hV2 ⊢
    change ([_ :: _ :: _ :: _, c2].flatten.length = 1 ∨ [_ :: _ :: _ :: _, c2].flatten.length = 3) at hLen
    simp only [List.flatten_cons, List.flatten_nil, List.append_nil, List.length_append, List.length_cons] at hLen
    omega
  | c1 :: c2 :: c3 :: rs =>
    have hV1 := (rcfb_foata_cons_iff c1 (c2 :: c3 :: rs)).mp hV
    have hV2 := (rcfb_foata_cons_iff c2 (c3 :: rs)).mp hV1.2.2.1
    have hV3 := (rcfb_foata_cons_iff c3 rs).mp hV2.2.2.1
    have h1 : 1 ≤ c1.length := by cases c1 <;> simp at hV1 ⊢
    have h2 : 1 ≤ c2.length := by cases c2 <;> simp at hV2 ⊢
    have h3 : 1 ≤ c3.length := by cases c3 <;> simp at hV3 ⊢
    change ((c1 :: c2 :: c3 :: rs).flatten.length = 1 ∨ (c1 :: c2 :: c3 :: rs).flatten.length = 3) at hLen
    simp only [List.flatten_cons, List.length_append] at hLen
    cases rs with
    | cons c4 rss =>
      have hV4 := (rcfb_foata_cons_iff c4 rss).mp hV3.2.2.1
      have h4 : 1 ≤ c4.length := by cases c4 <;> simp at hV4 ⊢
      simp only [List.flatten_cons, List.length_append] at hLen; omega
    | nil =>
      cases c1 with
      | nil => simp at h1
      | cons a1 t1 =>
        cases t1 with
        | cons _ _ => simp only [List.length_cons] at hLen; omega
        | nil =>
          cases c2 with
          | nil => simp at h2
          | cons a2 t2 =>
            cases t2 with
            | cons _ _ => simp only [List.length_cons] at hLen; omega
            | nil =>
              cases c3 with
              | nil => simp at h3
              | cons a3 t3 =>
                cases t3 with
                | cons _ _ => simp only [List.length_cons] at hLen; omega
                | nil =>
                  have hTerm : ∀ z : Fin 24, w2FastCF (cfLeftAct z ⟨[[a1], [a2], [a3]], hV⟩) = if z = a1 then 1 else 0 := by
                    intro z
                    by_cases hza : z = a1
                    · subst hza
                      have hEq : (cfLeftAct z ⟨[[z], [a2], [a3]], hV⟩).val = [[a2], [a3]] := by
                        simp [cfLeftAct, cfLeftActRaw, eraseFin24, cfRepack]
                      simp [w2FastCF, hEq]
                    · have hL := rcfb_cfLeftAct_notMem_len z [a1] [[a2], [a3]] hV (by simp [hza])
                      simp only [hza, ↓reduceIte]
                      exact rcfb_w2Fast_zero_of_len_gt2 _ (by rw [hL]; simp)
                  unfold w3ExactCF w3FastCF; simp only [hTerm]; simp

private theorem rcfb_cfLeftAct_len_step (a : Fin 24) (s : ValidCF) :
    (cfLeftAct a s).val.flatten.length = s.val.flatten.length + 1 ∨
    (cfLeftAct a s).val.flatten.length + 1 = s.val.flatten.length := by
  rcases s with ⟨blocks, hV⟩
  cases blocks with
  | nil =>
    left; simp [cfLeftAct, cfLeftActRaw]
  | cons c1 rest =>
    by_cases ha : a ∈ c1
    · right
      have hV1 := (rcfb_foata_cons_iff c1 rest).mp hV
      have hAnyT : (c1.any (fun z => decide (z = a))) = true :=
        List.any_eq_true.mpr ⟨a, ha, by simp⟩
      have hVal : (cfLeftAct a ⟨c1 :: rest, hV⟩).val = cfRepack (eraseFin24 a c1) rest := by
        simp [cfLeftAct, cfLeftActRaw, hAnyT]
      have hDisjE : DisjHead (eraseFin24 a c1) rest := by
        cases rest with
        | nil => trivial
        | cons c2 rs =>
          have hFol := (rcfb_cfCanFollow_iff c1 c2).mp hV1.2.2.2
          intro z hz hzc2; exact (hFol.2 z hzc2).1 (List.mem_filter.mp hz).1
      have hLenR := rcfb_cfRepack_flatten_len (eraseFin24 a c1) rest
        (rcfb_canonClique_filter _ c1 hV1.2.1) hV1.2.2.1 hDisjE
      have hNodup := rcfb_strictAsc_nodup _ ((rcfb_canonClique_iff c1).mp hV1.2.1).1
      have hEraseLen := rcfb_erase_len_of_nodup a c1 hNodup ha
      rw [hVal, hLenR]
      simp only [List.flatten_cons, List.length_append]
      omega
    · left
      exact rcfb_cfLeftAct_notMem_len a c1 rest hV ha

private theorem rcfb_cfLeftAct3_len_odd (a b c : Fin 24) :
    (cfLeftAct c (cfLeftAct b (cfLeftAct a emptyCF))).val.flatten.length = 1 ∨
    (cfLeftAct c (cfLeftAct b (cfLeftAct a emptyCF))).val.flatten.length = 3 := by
  have h1 : (cfLeftAct a emptyCF).val.flatten.length = 1 := by
    simp [cfLeftAct, cfLeftActRaw, emptyCF]
  have h2 := rcfb_cfLeftAct_len_step b (cfLeftAct a emptyCF)
  have h3 := rcfb_cfLeftAct_len_step c (cfLeftAct b (cfLeftAct a emptyCF))
  omega

private theorem rcfb_w3Fast_zero_of_len_ne13 (v : ValidCF)
    (h1 : v.val.flatten.length ≠ 1) (h3 : v.val.flatten.length ≠ 3) :
    w3FastCF v = 0 := by
  unfold w3FastCF
  split <;> simp_all

private theorem rcfb_w3Exact_eq_w3Fast (v : ValidCF) : w3ExactCF v = w3FastCF v := by
  by_cases hLen : v.val.flatten.length = 1 ∨ v.val.flatten.length = 3
  · exact rcfb_w3Exact_eq_w3Fast_len3 v hLen
  · have h1 : v.val.flatten.length ≠ 1 := fun h => hLen (Or.inl h)
    have h3 : v.val.flatten.length ≠ 3 := fun h => hLen (Or.inr h)
    have hFast0 : w3FastCF v = 0 := rcfb_w3Fast_zero_of_len_ne13 v h1 h3
    have hExact0 : w3ExactCF v = 0 := by
      rw [← rcfb_w3_count_eq_w3Exact v]
      have hNe : ∀ x y z : Fin 24, cfLeftAct z (cfLeftAct y (cfLeftAct x emptyCF)) ≠ v := by
        intro x y z hEq
        have hOdd := rcfb_cfLeftAct3_len_odd x y z
        rw [hEq] at hOdd
        exact hOdd.elim h1 h3
      simp [hNe]
    rw [hExact0, hFast0]

/-- Exact even return-walk counts `a_0, a_2, a_4, a_6` on `Cay(W(Γ_24), S)` computed directly
    from `cfLeftAct` (zero hardcoded return-walk table). -/
def returnWalk2kCF : Fin 4 → Nat
  | ⟨0, _⟩ => 1
  | ⟨1, _⟩ => ∑ a : Fin 24, w1FastCF (cfLeftAct a emptyCF)
  | ⟨2, _⟩ => ∑ a : Fin 24, ∑ b : Fin 24, w2FastCF (cfLeftAct b (cfLeftAct a emptyCF))
  | ⟨3, _⟩ => ∑ a : Fin 24, ∑ b : Fin 24, ∑ c : Fin 24,
      w3FastCF (cfLeftAct c (cfLeftAct b (cfLeftAct a emptyCF)))

private def a6RowCF (a : Fin 24) : Nat :=
  ∑ b : Fin 24, ∑ c : Fin 24, w3FastCF (cfLeftAct c (cfLeftAct b (cfLeftAct a emptyCF)))

private theorem rcfb_a6Row_0_5 :
    a6RowCF ⟨0, by decide⟩ = 4034 ∧ a6RowCF ⟨1, by decide⟩ = 4034 ∧
    a6RowCF ⟨2, by decide⟩ = 4034 ∧ a6RowCF ⟨3, by decide⟩ = 4034 ∧
    a6RowCF ⟨4, by decide⟩ = 4034 ∧ a6RowCF ⟨5, by decide⟩ = 4034 := by decide

private theorem rcfb_a6Row_6_11 :
    a6RowCF ⟨6, by decide⟩ = 4034 ∧ a6RowCF ⟨7, by decide⟩ = 4034 ∧
    a6RowCF ⟨8, by decide⟩ = 4034 ∧ a6RowCF ⟨9, by decide⟩ = 4034 ∧
    a6RowCF ⟨10, by decide⟩ = 4034 ∧ a6RowCF ⟨11, by decide⟩ = 4034 := by decide

private theorem rcfb_a6Row_12_17 :
    a6RowCF ⟨12, by decide⟩ = 4034 ∧ a6RowCF ⟨13, by decide⟩ = 4034 ∧
    a6RowCF ⟨14, by decide⟩ = 4034 ∧ a6RowCF ⟨15, by decide⟩ = 4034 ∧
    a6RowCF ⟨16, by decide⟩ = 4034 ∧ a6RowCF ⟨17, by decide⟩ = 4034 := by decide

private theorem rcfb_a6Row_18_23 :
    a6RowCF ⟨18, by decide⟩ = 4034 ∧ a6RowCF ⟨19, by decide⟩ = 4034 ∧
    a6RowCF ⟨20, by decide⟩ = 4034 ∧ a6RowCF ⟨21, by decide⟩ = 4034 ∧
    a6RowCF ⟨22, by decide⟩ = 4034 ∧ a6RowCF ⟨23, by decide⟩ = 4034 := by decide

private theorem rcfb_returnWalk2kCF_vals :
    returnWalk2kCF ⟨0, by decide⟩ = 1 ∧
    returnWalk2kCF ⟨1, by decide⟩ = 24 ∧
    returnWalk2kCF ⟨2, by decide⟩ = 1320 ∧
    returnWalk2kCF ⟨3, by decide⟩ = 96816 := by
  refine ⟨rfl, by decide, by decide, ?_⟩
  change ∑ a : Fin 24, a6RowCF a = 96816
  have hRow : ∀ a : Fin 24, a6RowCF a = 4034 := by
    intro a; fin_cases a
    · exact rcfb_a6Row_0_5.1
    · exact rcfb_a6Row_0_5.2.1
    · exact rcfb_a6Row_0_5.2.2.1
    · exact rcfb_a6Row_0_5.2.2.2.1
    · exact rcfb_a6Row_0_5.2.2.2.2.1
    · exact rcfb_a6Row_0_5.2.2.2.2.2
    · exact rcfb_a6Row_6_11.1
    · exact rcfb_a6Row_6_11.2.1
    · exact rcfb_a6Row_6_11.2.2.1
    · exact rcfb_a6Row_6_11.2.2.2.1
    · exact rcfb_a6Row_6_11.2.2.2.2.1
    · exact rcfb_a6Row_6_11.2.2.2.2.2
    · exact rcfb_a6Row_12_17.1
    · exact rcfb_a6Row_12_17.2.1
    · exact rcfb_a6Row_12_17.2.2.1
    · exact rcfb_a6Row_12_17.2.2.2.1
    · exact rcfb_a6Row_12_17.2.2.2.2.1
    · exact rcfb_a6Row_12_17.2.2.2.2.2
    · exact rcfb_a6Row_18_23.1
    · exact rcfb_a6Row_18_23.2.1
    · exact rcfb_a6Row_18_23.2.2.1
    · exact rcfb_a6Row_18_23.2.2.2.1
    · exact rcfb_a6Row_18_23.2.2.2.2.1
    · exact rcfb_a6Row_18_23.2.2.2.2.2
  simp [hRow]

private theorem rcfb_mUp5334_direct :
    (mUp5334 ⟨0, by decide⟩ 0 = 120 ∧ mUp5334 ⟨0, by decide⟩ 1 = 0 ∧ mUp5334 ⟨0, by decide⟩ 2 = 0 ∧ mUp5334 ⟨0, by decide⟩ 3 = 0) ∧
    (mUp5334 ⟨1, by decide⟩ 0 = 107 ∧ mUp5334 ⟨1, by decide⟩ 1 = 12 ∧ mUp5334 ⟨1, by decide⟩ 2 = 0 ∧ mUp5334 ⟨1, by decide⟩ 3 = 0) ∧
    (mUp5334 ⟨2, by decide⟩ 0 = 101 ∧ mUp5334 ⟨2, by decide⟩ 1 = 12 ∧ mUp5334 ⟨2, by decide⟩ 2 = 5 ∧ mUp5334 ⟨2, by decide⟩ 3 = 0) ∧
    (mUp5334 ⟨3, by decide⟩ 0 = 97 ∧ mUp5334 ⟨3, by decide⟩ 1 = 12 ∧ mUp5334 ⟨3, by decide⟩ 2 = 6 ∧ mUp5334 ⟨3, by decide⟩ 3 = 2) ∧
    (mUp5334 ⟨4, by decide⟩ 0 = 94 ∧ mUp5334 ⟨4, by decide⟩ 1 = 12 ∧ mUp5334 ⟨4, by decide⟩ 2 = 6 ∧ mUp5334 ⟨4, by decide⟩ 3 = 4) := by
  decide

private theorem rcfb_rowSum5334_le (k : Fin 5) :
    rowSum5334Rat k ≤ (230884 : Rat) / (10000 : Rat) := by
  have hm := rcfb_mUp5334_direct
  fin_cases k
  · dsimp only; unfold rowSum5334Rat; rw [Fin.sum_univ_four]
    dsimp only [certP5334]; rw [hm.1.1, hm.1.2.1, hm.1.2.2.1, hm.1.2.2.2]; norm_num
  · dsimp only; unfold rowSum5334Rat; rw [Fin.sum_univ_four]
    dsimp only [certP5334]; rw [hm.2.1.1, hm.2.1.2.1, hm.2.1.2.2.1, hm.2.1.2.2.2]; norm_num
  · dsimp only; unfold rowSum5334Rat; rw [Fin.sum_univ_four]
    dsimp only [certP5334]; rw [hm.2.2.1.1, hm.2.2.1.2.1, hm.2.2.1.2.2.1, hm.2.2.1.2.2.2]; norm_num
  · dsimp only; unfold rowSum5334Rat; rw [Fin.sum_univ_four]
    dsimp only [certP5334]; rw [hm.2.2.2.1.1, hm.2.2.2.1.2.1, hm.2.2.2.1.2.2.1, hm.2.2.2.1.2.2.2]; norm_num
  · dsimp only; unfold rowSum5334Rat; rw [Fin.sum_univ_four]
    dsimp only [certP5334]; rw [hm.2.2.2.2.1, hm.2.2.2.2.2.1, hm.2.2.2.2.2.2.1, hm.2.2.2.2.2.2.2]; norm_num

private theorem rcfb_growth5334_bracket (i : Fin 4) :
    ((112763 : Rat) / 1000) * growthVec5334 i < (∑ j : Fin 4, growthT5334 i j * growthVec5334 j) ∧
    (∑ j : Fin 4, growthT5334 i j * growthVec5334 j) < ((112764 : Rat) / 1000) * growthVec5334 i := by
  have hm := rcfb_mUp5334_direct
  fin_cases i
  · dsimp only; rw [Fin.sum_univ_four]; dsimp only [growthT5334, growthVec5334]
    rw [hm.2.1.1, hm.2.1.2.1, hm.2.1.2.2.1, hm.2.1.2.2.2]; norm_num
  · dsimp only; rw [Fin.sum_univ_four]; dsimp only [growthT5334, growthVec5334]
    rw [hm.2.2.1.1, hm.2.2.1.2.1, hm.2.2.1.2.2.1, hm.2.2.1.2.2.2]; norm_num
  · dsimp only; rw [Fin.sum_univ_four]; dsimp only [growthT5334, growthVec5334]
    rw [hm.2.2.2.1.1, hm.2.2.2.1.2.1, hm.2.2.2.1.2.2.1, hm.2.2.2.1.2.2.2]; norm_num
  · dsimp only; rw [Fin.sum_univ_four]; dsimp only [growthT5334, growthVec5334]
    rw [hm.2.2.2.2.1, hm.2.2.2.2.2.1, hm.2.2.2.2.2.2.1, hm.2.2.2.2.2.2.2]; norm_num

/-- **Headline Theorem 3 (Compact `{5, 3, 3, 4}` Twin `Γ_120` Census, Depth-1 Nagnibeda Bound,
    Concrete `Γ_120` Cayley Subgraph Instantiation & `cfLeftAct`-Computed Return Walks):**
    1. Exact `ℤ[√5]` 600-cell commutation graph `Γ_120`: all `120` vertices are distinct of norm
       `(16, 0)`, uniformly `12`-regular directly from `adj120Dot` (`z5Dot4 = (4, 4)`), with exact
       clique `f`-vector `(120, 720, 1200, 600, 0)` (`2,640` nonempty cliques), `0` induced `C_4`s
       (Gromov-hyperbolic by Moussong), and `720` induced `C_5`s.
    2. Exact Depth-1 upward transition matrix `mUp5334` computed directly from `adj120Dot`
       (`120`-regular: `down + up = 120`), exact Collatz-Wielandt spectral-radius bracket
       `112.763 < ρ(growthT5334) < 112.764` on the canonical-clique transfer matrix `growthT5334`
       derived directly from `adj120Dot` (with `W(H_4)`-transitivity on all `k`-cliques of
       `Γ_120` equating `ρ(growthT5334)` to the spherical growth rate `μ({5,3,3,4})` verified
       over all `14,400` group elements in `spectral-survivor-elim-rust`), and exact Depth-1
       Nagnibeda Schur upper bound `U_1({5,3,3,4}) ≤ 230884 / 10000 < 23.0884`
       (`λ_gap > 8075 / 10000`), lifted to arbitrary finite symmetric bipartite subgraphs AND
       instantiated concretely on the `Fin 133` 2-shell commuting-diamond subgraph
       `gamma120SubAdj` of `Cay(W(Γ_120), S)`.
    3. Exact `{3, 4, 3, 4}` even return-walk counts `a_0, a_2, a_4, a_6 = [1, 24, 1320, 96816]`
       computed directly from `cfLeftAct` on `ValidCF`, with unconditional `w3ExactCF v = w3FastCF v`
       for all `v : ValidCF` (via the `±1` length-parity law of `cfLeftAct`) and strict
       log-convexity `a_2^2 < a_0 * a_4` and `a_4^2 < a_2 * a_6`. -/
theorem thm_rcfb_5334_gamma120_and_depth1_bound :
    (rcfbAll120 (fun i =>
      decide (z5Dot4 (rcfbV120Nat i) (rcfbV120Nat i) = (16, 0)) &&
      decide ((rcfbNbrs120Nat i).length = 12) &&
      rcfbStrictAscNat (rcfbNbrs120Nat i) &&
      rcfbAll120 (fun j =>
        (decide (i = j) || decide (rcfbV120Nat i ≠ rcfbV120Nat j)) &&
        decide (adj120Fast i j = adj120Dot i j))) = true ∧
     gamma120EdgeCount = 720 ∧ gamma120TriCount = 1200 ∧ gamma120K4Count = 600 ∧
     gamma120K5Count = 0 ∧ 120 + gamma120EdgeCount + gamma120TriCount + gamma120K4Count = 2640 ∧
     gamma120InducedC4Count = 0 ∧ gamma120InducedC5Count = 720) ∧
    (∀ k : Fin 5, k.val + (∑ j : Fin 4, mUp5334 k j) = 120) ∧
    (∀ i : Fin 4, 0 < growthVec5334 i ∧
      ((112763 : Rat) / 1000) * growthVec5334 i < (∑ j : Fin 4, growthT5334 i j * growthVec5334 j) ∧
      (∑ j : Fin 4, growthT5334 i j * growthVec5334 j) < ((112764 : Rat) / 1000) * growthVec5334 i) ∧
    ((∀ e : Fin 4, 0 < certP5334 e) ∧
     (∀ k : Fin 5, rowSum5334Rat k ≤ (230884 : Rat) / 10000) ∧
     (1 - ((230884 : Rat) / 10000) / 120 > (8075 : Rat) / 10000)) ∧
    (∀ x : Fin 133 → Int,
       10000 * rcfbQuadForm gamma120SubAdj x ≤ 230884 * rcfbNormSq x ∧
       -(10000 * rcfbQuadForm gamma120SubAdj x) ≤ 230884 * rcfbNormSq x) ∧
    ((returnWalk2kCF ⟨0, by decide⟩ = 1 ∧ returnWalk2kCF ⟨1, by decide⟩ = 24 ∧
      returnWalk2kCF ⟨2, by decide⟩ = 1320 ∧ returnWalk2kCF ⟨3, by decide⟩ = 96816) ∧
     (∀ v : ValidCF,
       (∑ x : Fin 24, ∑ y : Fin 24, if cfLeftAct y (cfLeftAct x emptyCF) = v then 1 else 0) = w2FastCF v) ∧
     (∀ v : ValidCF,
       (∑ x : Fin 24, ∑ y : Fin 24, ∑ z : Fin 24,
         if cfLeftAct z (cfLeftAct y (cfLeftAct x emptyCF)) = v then 1 else 0) = w3ExactCF v) ∧
     (∀ v : ValidCF, w3ExactCF v = w3FastCF v) ∧
     (∀ n : Fin 2,
       returnWalk2kCF ⟨n.val + 1, by omega⟩ * returnWalk2kCF ⟨n.val + 1, by omega⟩ <
       returnWalk2kCF ⟨n.val, by omega⟩ * returnWalk2kCF ⟨n.val + 2, by omega⟩)) := by
  have hm := rcfb_mUp5334_direct
  have hDeg120 : ∀ k : Fin 5, k.val + (∑ j : Fin 4, mUp5334 k j) = 120 := by
    intro k; fin_cases k
    · dsimp only; rw [Fin.sum_univ_four, hm.1.1, hm.1.2.1, hm.1.2.2.1, hm.1.2.2.2]; rfl
    · dsimp only; rw [Fin.sum_univ_four, hm.2.1.1, hm.2.1.2.1, hm.2.1.2.2.1, hm.2.1.2.2.2]; rfl
    · dsimp only; rw [Fin.sum_univ_four, hm.2.2.1.1, hm.2.2.1.2.1, hm.2.2.1.2.2.1, hm.2.2.1.2.2.2]; rfl
    · dsimp only; rw [Fin.sum_univ_four, hm.2.2.2.1.1, hm.2.2.2.1.2.1, hm.2.2.2.1.2.2.1, hm.2.2.2.1.2.2.2]; rfl
    · dsimp only; rw [Fin.sum_univ_four, hm.2.2.2.2.1, hm.2.2.2.2.2.1, hm.2.2.2.2.2.2.1, hm.2.2.2.2.2.2.2]; rfl
  have hCertPos : ∀ e : Fin 4, 0 < certP5334 e := by intro e; fin_cases e <;> decide
  have hSubSym : ∀ i j : Fin 133, gamma120SubAdj i j = gamma120SubAdj j i := by
    intro i j; unfold gamma120SubAdj; cases i; cases j; simp [Bool.or_assoc, Bool.or_comm]
    -- Let's discharge cleanly via bool cases:
    grind
  have hSubFlagSym : ∀ i j : Fin 133, gamma120SubAdj i j = true → gamma120SubFlag i j = gamma120SubFlag j i := by
    intro i j _; unfold gamma120SubFlag; simp [Bool.or_comm]
  have hSubBip : ∀ i j : Fin 133, gamma120SubAdj i j = true →
      gamma120SubDepth j = gamma120SubDepth i + 1 ∨ gamma120SubDepth i = gamma120SubDepth j + 1 := by
    intro i j hA
    unfold gamma120SubAdj at hA
    simp only [Bool.or_eq_true, Bool.and_eq_true, beq_iff_eq, decide_eq_true_eq] at hA
    unfold gamma120SubDepth
    split_ifs <;> omega
  have hWalkMono : ∀ n : Fin 2,
      returnWalk2kCF ⟨n.val + 1, by omega⟩ * returnWalk2kCF ⟨n.val + 1, by omega⟩ <
      returnWalk2kCF ⟨n.val, by omega⟩ * returnWalk2kCF ⟨n.val + 2, by omega⟩ := by
    intro n; fin_cases n
    · simp only [rcfb_returnWalk2kCF_vals.1, rcfb_returnWalk2kCF_vals.2.1, rcfb_returnWalk2kCF_vals.2.2.1]; decide
    · simp only [rcfb_returnWalk2kCF_vals.2.1, rcfb_returnWalk2kCF_vals.2.2.1, rcfb_returnWalk2kCF_vals.2.2.2]; decide
  refine ⟨⟨rcfb_gamma120_geom_ok,
      rcfb_gamma120_cliques_and_cycles.1, rcfb_gamma120_cliques_and_cycles.2.1,
      rcfb_gamma120_cliques_and_cycles.2.2.1, rcfb_gamma120_cliques_and_cycles.2.2.2.1,
      by rw [rcfb_gamma120_cliques_and_cycles.1, rcfb_gamma120_cliques_and_cycles.2.1,
             rcfb_gamma120_cliques_and_cycles.2.2.1],
      rcfb_gamma120_cliques_and_cycles.2.2.2.2.1,
      rcfb_gamma120_cliques_and_cycles.2.2.2.2.2⟩,
    hDeg120,
    fun i => ⟨by fin_cases i <;> simp [growthVec5334], (rcfb_growth5334_bracket i).1, (rcfb_growth5334_bracket i).2⟩,
    ⟨hCertPos, rcfb_rowSum5334_le, by norm_num⟩,
    fun x =>
      thm_rcfb_rat_reciprocal_schur_bound gamma120SubAdj hSubSym gamma120SubDepth gamma120SubFlag
        hSubFlagSym hSubBip 1000000 (by decide) certP5334 hCertPos 230884 10000 (by decide)
        rcfb_gamma120Sub_row_le x,
    ⟨rcfb_returnWalk2kCF_vals, rcfb_w2_count_eq_w2Fast, rcfb_w3_count_eq_w3Exact,
     rcfb_w3Exact_eq_w3Fast, hWalkMono⟩⟩

end RACGCartierFoataBijectionAndCensus
end Vibe
