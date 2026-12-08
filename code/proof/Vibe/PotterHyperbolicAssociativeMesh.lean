module

public import Vibe.Algebra
public import Vibe.CuspGrowth
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Finset.Powerset
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Nat.Choose.Sum

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Potter SITDAC/ASC Hyperbolic Associative Memory on `{3,4,3,4}`

Scope: Exact algebraic and geometric foundations of Jerry Potter's SITDAC/ASC associative computer
mapped onto the 4D hyperbolic `{3,4,3,4}` bulk. Covers universal 3-bit `.cmp.` mixed-operator
truth-table completeness, bitwise OR homomorphism, complement negation, and `andext` extension-group
soundness, exact simultaneous multi-view count `sum_{k=1}^{n-1} C(n, k) = 2^n - 2` over nonempty
proper key subsets with involutive key-value duality, exact MSB-to-LSB bit-slice `maxval`/`minval`
extremum correctness and `O(b)` independence from memory size `N`, unconditional `{3,4,3,4}`
exponential ball-packing dominance (`18^R <= |B_R|`, `R^d < 18^R`, and arbitrary-factor
`R_flat > K * R_hyp` wave-diameter separation against flat `d`-dimensional polynomial grids), and
exact unitary inner-product and distance preservation (`||U^t psi - U^t phi|| = ||psi - phi||`)
establishing the strict bare-rule no-attractor obstruction contrasted with a dissipative contraction
witness.
Does not prove: A microscopic emergent renormalization derivation of dissipative Krotov/Hopfield
couplings from coarse-grained `{3,4,3,4}` multi-body scattering, asymptotic noisy-channel storage
capacity constants beyond finite-ball Voronoi packing, or circumventing the `Ω(N^{1/3})` 3D
Euclidean wire-length lower bound and physical clock-tree layout costs when embedding a negatively
curved graph into flat 3D silicon.

Machine-checked Lean `4.35.0` + Mathlib `v4.35.0` formalization of five unconditional public
headline theorems paired with `code/compute/potter-associative-mesh.ts`,
`code/compute/physics/potter-hyperbolic-asc-rust/`, and
`test/verify/potter-hyperbolic-associative-mesh.ts`:

1. `Vibe.PotterHyperbolicAssociativeMesh.thm_pham_cmp_truth_table_completeness_and_mask_soundness`
2. `Vibe.PotterHyperbolicAssociativeMesh.thm_pham_simultaneous_multiview_binomial_count`
3. `Vibe.PotterHyperbolicAssociativeMesh.thm_pham_bitslice_extremum_exact_and_size_independent`
4. `Vibe.PotterHyperbolicAssociativeMesh.thm_pham_hyperbolic_shell_dominance_and_log_diameter`
5. `Vibe.PotterHyperbolicAssociativeMesh.thm_pham_unitary_isometry_and_no_attractor_obstruction`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace PotterHyperbolicAssociativeMesh

open Matrix

/-! ## Section 1: Universal 3-Bit `.cmp.` Mixed-Operator Algebra and `andext` Group Soundness -/

/-- Exact 3-bit Potter `.cmp.` operator codes: bit 2 = `<` (4), bit 1 = `=` (2), bit 0 = `>` (1). -/
def cmpNil : Fin 8 := ⟨0, by decide⟩
def cmpGt  : Fin 8 := ⟨1, by decide⟩
def cmpEq  : Fin 8 := ⟨2, by decide⟩
def cmpGe  : Fin 8 := ⟨3, by decide⟩
def cmpLt  : Fin 8 := ⟨4, by decide⟩
def cmpNe  : Fin 8 := ⟨5, by decide⟩
def cmpLe  : Fin 8 := ⟨6, by decide⟩
def cmpDc  : Fin 8 := ⟨7, by decide⟩

/-- Per-cell 3-bit comparison status register for `a` against comparand `b`. -/
def cmpStatus (a b : ℤ) : Fin 8 :=
  if a < b then cmpLt else if a = b then cmpEq else cmpGt

/-- Potter `.cmp.` bitwise mask evaluation: `(op &&& status(a, b)) != 0`. -/
def cmpEval (op : Fin 8) (a b : ℤ) : Bool :=
  ((op.val &&& (cmpStatus a b).val) != 0)

/-- Bitwise OR of two 3-bit `.cmp.` opcodes (closed in `Fin 8`). -/
def cmpOr (op1 op2 : Fin 8) : Fin 8 :=
  ⟨(op1.val ||| op2.val) % 8, Nat.mod_lt _ (by decide)⟩

/-- Bitwise complement of a 3-bit `.cmp.` opcode (`7 - op.val`). -/
def cmpNot (op : Fin 8) : Fin 8 :=
  ⟨7 - op.val, by omega⟩

/-- Evaluation of a Potter `andext` rule table: rows with `groupId = 0` OR independently, while
    nonzero `groupId = g` forms a conjunctive AND-extension group satisfied iff every row in `g`
    matches. -/
def andExtEval {m : ℕ} (rowMatch : Fin m → Bool) (groupId : Fin m → ℕ) : Bool :=
  (List.finRange m).any (fun i =>
    if groupId i = 0 then rowMatch i
    else (List.finRange m).all (fun j => !(decide (groupId j = groupId i)) || rowMatch j))

private theorem cmp_or_mod8 :
    ∀ x y s : Fin 8, (s = cmpLt ∨ s = cmpEq ∨ s = cmpGt) →
      ((((x.val ||| y.val) % 8) &&& s.val) != 0) =
        (((x.val &&& s.val) != 0) || ((y.val &&& s.val) != 0)) := by
  decide

private theorem cmp_not_bit :
    ∀ x s : Fin 8, (s = cmpLt ∨ s = cmpEq ∨ s = cmpGt) →
      (((7 - x.val) &&& s.val) != 0) = !((x.val &&& s.val) != 0) := by
  decide

private theorem cmp_status_mem (a b : ℤ) :
    cmpStatus a b = cmpLt ∨ cmpStatus a b = cmpEq ∨ cmpStatus a b = cmpGt := by
  unfold cmpStatus
  by_cases hlt : a < b
  · simp [hlt]
  · by_cases heq : a = b
    · simp [heq]
    · simp [hlt, heq]

private theorem cmp_status_lt {a b : ℤ} (h : a < b) : cmpStatus a b = cmpLt := by
  unfold cmpStatus; simp [h]

private theorem cmp_status_eq {a b : ℤ} (h : a = b) : cmpStatus a b = cmpEq := by
  subst h; unfold cmpStatus; simp

private theorem cmp_status_gt {a b : ℤ} (h : b < a) : cmpStatus a b = cmpGt := by
  have h1 : ¬ a < b := not_lt.mpr (le_of_lt h)
  have h2 : a ≠ b := ne_of_gt h
  unfold cmpStatus; simp [h1, h2]

/-- **Headline Theorem 1 (`thm_pham_cmp_truth_table_completeness_and_mask_soundness`):**
    For ALL integers `a b : ℤ` and ALL 3-bit opcodes `op op1 op2 : Fin 8`:
    1. Exact trichotomy partition: `lt`, `eq`, `gt` match `<`, `=`, `>` identically, are pairwise
       disjoint, and their indicator sum equals `1`.
    2. Wildcard/null extremes: `dc = 7` always evaluates `true`, and `nil = 0` always evaluates `false`.
    3. Exact composite OR decompositions: `le = lt || eq` (`a <= b`), `ne = lt || gt` (`a != b`),
       and `ge = gt || eq` (`b <= a`).
    4. Complete Boolean algebra homomorphism on `Fin 8`: bitwise OR distributes over `cmpEval` and
       `cmpNot` is exact Boolean negation.
    5. Exact `andext` DNF soundness: `andExtEval rowMatch groupId = true` iff either some zero-group
       OR row matches or some nonzero `andext` group has all its rows matching simultaneously. -/
theorem thm_pham_cmp_truth_table_completeness_and_mask_soundness :
    (∀ a b : ℤ,
      (cmpEval cmpLt a b = true ↔ a < b) ∧
      (cmpEval cmpEq a b = true ↔ a = b) ∧
      (cmpEval cmpGt a b = true ↔ b < a) ∧
      ((if cmpEval cmpLt a b then (1 : ℕ) else 0) +
       (if cmpEval cmpEq a b then 1 else 0) +
       (if cmpEval cmpGt a b then 1 else 0) = 1)) ∧
    (∀ a b : ℤ, cmpEval cmpDc a b = true ∧ cmpEval cmpNil a b = false) ∧
    (∀ a b : ℤ,
      cmpEval cmpLe a b = (cmpEval cmpLt a b || cmpEval cmpEq a b) ∧
      (cmpEval cmpLe a b = true ↔ a ≤ b) ∧
      cmpEval cmpNe a b = (cmpEval cmpLt a b || cmpEval cmpGt a b) ∧
      (cmpEval cmpNe a b = true ↔ a ≠ b) ∧
      cmpEval cmpGe a b = (cmpEval cmpGt a b || cmpEval cmpEq a b) ∧
      (cmpEval cmpGe a b = true ↔ b ≤ a)) ∧
    (∀ (op1 op2 : Fin 8) (a b : ℤ),
      cmpEval (cmpOr op1 op2) a b = (cmpEval op1 a b || cmpEval op2 a b) ∧
      cmpEval (cmpNot op1) a b = !(cmpEval op1 a b)) ∧
    (∀ {m : ℕ} (rowMatch : Fin m → Bool) (groupId : Fin m → ℕ),
      andExtEval rowMatch groupId = true ↔
        (∃ i : Fin m, groupId i = 0 ∧ rowMatch i = true) ∨
        (∃ i : Fin m, groupId i ≠ 0 ∧ ∀ j : Fin m, groupId j = groupId i → rowMatch j = true)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro a b
    by_cases hlt : a < b
    · have hs := cmp_status_lt hlt
      have hv1 : cmpEval cmpLt a b = true := by unfold cmpEval; rw [hs]; decide
      have hv2 : cmpEval cmpEq a b = false := by unfold cmpEval; rw [hs]; decide
      have hv3 : cmpEval cmpGt a b = false := by unfold cmpEval; rw [hs]; decide
      rw [hv1, hv2, hv3]
      refine ⟨by simp [hlt], by simp [ne_of_lt hlt], by simp [not_lt.mpr (le_of_lt hlt)], by decide⟩
    · by_cases heq : a = b
      · have hs := cmp_status_eq heq
        have hv1 : cmpEval cmpLt a b = false := by unfold cmpEval; rw [hs]; decide
        have hv2 : cmpEval cmpEq a b = true := by unfold cmpEval; rw [hs]; decide
        have hv3 : cmpEval cmpGt a b = false := by unfold cmpEval; rw [hs]; decide
        rw [hv1, hv2, hv3]
        subst heq
        exact ⟨by simp, by simp, by simp, by decide⟩
      · have hgt : b < a := lt_of_le_of_ne (not_lt.mp hlt) (Ne.symm heq)
        have hs := cmp_status_gt hgt
        have hv1 : cmpEval cmpLt a b = false := by unfold cmpEval; rw [hs]; decide
        have hv2 : cmpEval cmpEq a b = false := by unfold cmpEval; rw [hs]; decide
        have hv3 : cmpEval cmpGt a b = true := by unfold cmpEval; rw [hs]; decide
        rw [hv1, hv2, hv3]
        exact ⟨by simp [hlt], by simp [heq], by simp [hgt], by decide⟩
  · intro a b
    rcases cmp_status_mem a b with hs | hs | hs <;> (unfold cmpEval; rw [hs]; decide)
  · intro a b
    by_cases hlt : a < b
    · have hs := cmp_status_lt hlt
      have hLt : cmpEval cmpLt a b = true := by unfold cmpEval; rw [hs]; decide
      have hEq : cmpEval cmpEq a b = false := by unfold cmpEval; rw [hs]; decide
      have hGt : cmpEval cmpGt a b = false := by unfold cmpEval; rw [hs]; decide
      have hLe : cmpEval cmpLe a b = true := by unfold cmpEval; rw [hs]; decide
      have hNe : cmpEval cmpNe a b = true := by unfold cmpEval; rw [hs]; decide
      have hGe : cmpEval cmpGe a b = false := by unfold cmpEval; rw [hs]; decide
      rw [hLt, hEq, hGt, hLe, hNe, hGe]
      exact ⟨rfl, by simp [le_of_lt hlt], rfl, by simp [ne_of_lt hlt], rfl, by simp [not_le.mpr hlt]⟩
    · by_cases heq : a = b
      · have hs := cmp_status_eq heq
        have hLt : cmpEval cmpLt a b = false := by unfold cmpEval; rw [hs]; decide
        have hEq : cmpEval cmpEq a b = true := by unfold cmpEval; rw [hs]; decide
        have hGt : cmpEval cmpGt a b = false := by unfold cmpEval; rw [hs]; decide
        have hLe : cmpEval cmpLe a b = true := by unfold cmpEval; rw [hs]; decide
        have hNe : cmpEval cmpNe a b = false := by unfold cmpEval; rw [hs]; decide
        have hGe : cmpEval cmpGe a b = true := by unfold cmpEval; rw [hs]; decide
        rw [hLt, hEq, hGt, hLe, hNe, hGe]
        subst heq
        exact ⟨rfl, by simp, rfl, by simp, rfl, by simp⟩
      · have hgt : b < a := lt_of_le_of_ne (not_lt.mp hlt) (Ne.symm heq)
        have hs := cmp_status_gt hgt
        have hLt : cmpEval cmpLt a b = false := by unfold cmpEval; rw [hs]; decide
        have hEq : cmpEval cmpEq a b = false := by unfold cmpEval; rw [hs]; decide
        have hGt : cmpEval cmpGt a b = true := by unfold cmpEval; rw [hs]; decide
        have hLe : cmpEval cmpLe a b = false := by unfold cmpEval; rw [hs]; decide
        have hNe : cmpEval cmpNe a b = true := by unfold cmpEval; rw [hs]; decide
        have hGe : cmpEval cmpGe a b = true := by unfold cmpEval; rw [hs]; decide
        rw [hLt, hEq, hGt, hLe, hNe, hGe]
        exact ⟨rfl, by simp [not_le.mpr hgt], rfl, by simp [heq], rfl, by simp [le_of_lt hgt]⟩
  · intro op1 op2 a b
    exact ⟨cmp_or_mod8 op1 op2 (cmpStatus a b) (cmp_status_mem a b),
           cmp_not_bit op1 (cmpStatus a b) (cmp_status_mem a b)⟩
  · intro m rowMatch groupId
    unfold andExtEval
    simp only [List.any_eq_true, List.mem_finRange, true_and]
    constructor
    · rintro ⟨i, hi⟩
      by_cases hg : groupId i = 0
      · simp only [hg, ↓reduceIte] at hi
        exact Or.inl ⟨i, hg, hi⟩
      · simp only [hg, ↓reduceIte, List.all_eq_true, List.mem_finRange,
                   Bool.or_eq_true, Bool.not_eq_true', decide_eq_false_iff_not] at hi
        refine Or.inr ⟨i, hg, fun j hj => ?_⟩
        rcases hi j trivial with hne | hm
        · exact absurd hj hne
        · exact hm
    · rintro (⟨i, hg, hm⟩ | ⟨i, hg, hall⟩)
      · exact ⟨i, by simp only [hg, ↓reduceIte]; exact hm⟩
      · refine ⟨i, ?_⟩
        simp only [hg, ↓reduceIte, List.all_eq_true, List.mem_finRange,
                   Bool.or_eq_true, Bool.not_eq_true', decide_eq_false_iff_not]
        intro j _
        by_cases hj : groupId j = groupId i
        · exact Or.inr (hall j hj)
        · exact Or.inl hj


/-! ## Section 2: Simultaneous `2^n - 2` Multi-View Combinatorics Without Re-Sorting -/

/-- All nonempty proper key subsets `K ⊂ Fin n` acting as simultaneous associative address views. -/
def properKeyViews (n : ℕ) : Finset (Finset (Fin n)) :=
  Finset.univ.filter (fun S : Finset (Fin n) => S.Nonempty ∧ S ≠ Finset.univ)

/-- Dual view map sending key subset `K` to its complementary value subset `Fin n \ K`. -/
def dualView {n : ℕ} (S : Finset (Fin n)) : Finset (Fin n) :=
  Finset.univ \ S

/-- **Headline Theorem 2 (`thm_pham_simultaneous_multiview_binomial_count`):**
    For EVERY `n : ℕ` with `2 ≤ n` (covering `n = 4 -> 14` views, `n = 6 -> 62` views, and
    `n = 24 -> 16,777,214` views on a 24-slot dock word):
    1. Exact binomial sum identity: `∑_{k = 1}^{n - 1} C(n, k) = 2 ^ n - 2`.
    2. Exact Finset view count: `|properKeyViews n| = 2 ^ n - 2`.
    3. Involutive key-value duality: `dualView` maps `properKeyViews n` into `properKeyViews n`
       with `dualView (dualView S) = S` (every attribute-to-value view has an exact simultaneous
       inverse value-to-attribute view on untouched memory). -/
theorem thm_pham_simultaneous_multiview_binomial_count :
    (∀ n : ℕ, 2 ≤ n → (∑ k ∈ Finset.Icc 1 (n - 1), Nat.choose n k) = 2 ^ n - 2) ∧
    (∀ n : ℕ, 2 ≤ n → (properKeyViews n).card = 2 ^ n - 2) ∧
    (∀ (n : ℕ) (S : Finset (Fin n)),
      S ∈ properKeyViews n →
        dualView S ∈ properKeyViews n ∧ dualView (dualView S) = S) := by
  refine ⟨?_, ?_, ?_⟩
  · intro n hn
    have hFull : ∑ k ∈ Finset.range (n + 1), Nat.choose n k = 2 ^ n := Nat.sum_range_choose n
    have hSplitTop :
        ∑ k ∈ Finset.range (n + 1), Nat.choose n k =
          (∑ k ∈ Finset.range n, Nat.choose n k) + Nat.choose n n :=
      Finset.sum_range_succ (Nat.choose n) n
    have hSplitBot :
        ∑ k ∈ Finset.range n, Nat.choose n k =
          Nat.choose n 0 + ∑ k ∈ Finset.Icc 1 (n - 1), Nat.choose n k := by
      have hRangeEq : Finset.range n = insert 0 (Finset.Icc 1 (n - 1)) := by
        ext x
        simp only [Finset.mem_range, Finset.mem_insert, Finset.mem_Icc]
        omega
      rw [hRangeEq, Finset.sum_insert]
      simp
    rw [hSplitTop, hSplitBot, Nat.choose_zero_right, Nat.choose_self] at hFull
    omega
  · intro n hn
    have hUnivCard : (Finset.univ : Finset (Finset (Fin n))).card = 2 ^ n := by
      rw [Finset.card_univ, Fintype.card_finset, Fintype.card_fin]
    have hEmptyNeUniv : (∅ : Finset (Fin n)) ≠ Finset.univ := by
      intro hEq
      have h0 : (⟨0, by omega⟩ : Fin n) ∈ (Finset.univ : Finset (Fin n)) := Finset.mem_univ _
      rw [← hEq] at h0
      exact Finset.notMem_empty _ h0
    have hEqFilter :
        properKeyViews n =
          ((Finset.univ : Finset (Finset (Fin n))).erase ∅).erase Finset.univ := by
      ext S
      simp only [properKeyViews, Finset.mem_filter, Finset.mem_univ, true_and,
                 Finset.mem_erase, Finset.nonempty_iff_ne_empty]
      tauto
    have hMemUniv : (Finset.univ : Finset (Fin n)) ∈
        (Finset.univ : Finset (Finset (Fin n))).erase ∅ :=
      Finset.mem_erase.mpr ⟨Ne.symm hEmptyNeUniv, Finset.mem_univ _⟩
    have hMemEmpty : (∅ : Finset (Fin n)) ∈ (Finset.univ : Finset (Finset (Fin n))) :=
      Finset.mem_univ _
    rw [hEqFilter, Finset.card_erase_of_mem hMemUniv, Finset.card_erase_of_mem hMemEmpty, hUnivCard]
    omega
  · intro n S hS
    simp only [properKeyViews, Finset.mem_filter, Finset.mem_univ, true_and] at hS ⊢
    rcases hS with ⟨hNonempty, hNeUniv⟩
    refine ⟨⟨?_, ?_⟩, ?_⟩
    · by_contra hEmpty
      rw [Finset.not_nonempty_iff_eq_empty] at hEmpty
      apply hNeUniv
      ext x
      simp only [Finset.mem_univ, iff_true]
      by_contra hx
      have hIn : x ∈ dualView S := Finset.mem_sdiff.mpr ⟨Finset.mem_univ x, hx⟩
      rw [hEmpty] at hIn
      exact Finset.notMem_empty x hIn
    · intro hEq
      rcases hNonempty with ⟨x, hx⟩
      have hIn : x ∈ dualView S := by rw [hEq]; exact Finset.mem_univ x
      exact (Finset.mem_sdiff.mp hIn).2 hx
    · ext x
      simp [dualView]


/-! ## Section 3: Exact MSB-to-LSB Bit-Slice Extremum (`maxval`/`minval`) and `O(b)` Size Independence -/

/-- Test bit `k` (0-indexed from LSB) of natural number `v`. -/
def natBit (v k : ℕ) : Bool := ((v / 2 ^ k) % 2 == 1)

/-- Single Potter MSB-to-LSB bit-slice filtering pass for `maxval` at bit `k`. -/
def bitsliceMaxPass {N : ℕ} (val : Fin N → ℕ) (k : ℕ) (S : Finset (Fin N)) : Finset (Fin N) :=
  let ones := S.filter (fun i => natBit (val i) k = true)
  if ones.Nonempty then ones else S

/-- Single Potter MSB-to-LSB bit-slice filtering pass for `minval` at bit `k`. -/
def bitsliceMinPass {N : ℕ} (val : Fin N → ℕ) (k : ℕ) (S : Finset (Fin N)) : Finset (Fin N) :=
  let zeros := S.filter (fun i => natBit (val i) k = false)
  if zeros.Nonempty then zeros else S

/-- Complete `b`-bit Potter MSB-to-LSB `maxdex`/`maxval` sweep over active responders `S`. -/
def bitsliceMaxSet {N : ℕ} (val : Fin N → ℕ) : ℕ → Finset (Fin N) → Finset (Fin N)
  | 0, S => S
  | k + 1, S => bitsliceMaxSet val k (bitsliceMaxPass val k S)

/-- Complete `b`-bit Potter MSB-to-LSB `mindex`/`minval` sweep over active responders `S`. -/
def bitsliceMinSet {N : ℕ} (val : Fin N → ℕ) : ℕ → Finset (Fin N) → Finset (Fin N)
  | 0, S => S
  | k + 1, S => bitsliceMinSet val k (bitsliceMinPass val k S)

/-- Exact parallel bit-slice step counter for a `b`-bit sweep over any memory size `N`. -/
def bitsliceStepCount {N : ℕ} (val : Fin N → ℕ) : ℕ → Finset (Fin N) → ℕ
  | 0, _ => 0
  | k + 1, S => 1 + bitsliceStepCount val k (bitsliceMaxPass val k S)

private theorem nat_div_pow_step (v k : ℕ) :
    v / 2 ^ k = 2 * (v / 2 ^ (k + 1)) + (v / 2 ^ k) % 2 := by
  have hDiv : v / 2 ^ (k + 1) = (v / 2 ^ k) / 2 := by
    rw [pow_succ, Nat.div_div_eq_div_mul]
  rw [hDiv]
  exact (Nat.div_add_mod (v / 2 ^ k) 2).symm

private theorem bitslice_max_inv {N : ℕ} (val : Fin N → ℕ) (S0 : Finset (Fin N))
    (hS0 : S0.Nonempty) :
    ∀ k : ℕ, ∀ S : Finset (Fin N),
      (∀ i : Fin N, i ∈ S ↔ i ∈ S0 ∧ ∀ j ∈ S0, val j / 2 ^ k ≤ val i / 2 ^ k) →
      (bitsliceMaxSet val k S).Nonempty ∧
      ∀ i : Fin N, i ∈ bitsliceMaxSet val k S ↔ i ∈ S0 ∧ ∀ j ∈ S0, val j ≤ val i := by
  intro k
  induction k with
  | zero =>
    intro S hInv
    simp only [bitsliceMaxSet, pow_zero, Nat.div_one] at hInv ⊢
    obtain ⟨m, hmS0, hmMax⟩ := Finset.exists_max_image S0 val hS0
    exact ⟨⟨m, (hInv m).mpr ⟨hmS0, hmMax⟩⟩, hInv⟩
  | succ k ih =>
    intro S hInv
    apply ih (bitsliceMaxPass val k S)
    intro i
    have hPrefixEq : ∀ x ∈ S, ∀ y ∈ S, val x / 2 ^ (k + 1) = val y / 2 ^ (k + 1) := by
      intro x hx y hy
      have hx' := (hInv x).mp hx
      have hy' := (hInv y).mp hy
      exact le_antisymm (hy'.2 x hx'.1) (hx'.2 y hy'.1)
    unfold bitsliceMaxPass
    set ones := S.filter (fun r => natBit (val r) k = true)
    by_cases hOnes : ones.Nonempty
    · simp only [hOnes, ↓reduceIte]
      constructor
      · intro hi
        have hiS : i ∈ S := (Finset.mem_filter.mp hi).1
        have hiBit : (val i / 2 ^ k) % 2 = 1 := by
          have hb := (Finset.mem_filter.mp hi).2
          simpa [natBit] using hb
        have hi0 := (hInv i).mp hiS
        refine ⟨hi0.1, fun j hj => ?_⟩
        have hTop : val j / 2 ^ (k + 1) ≤ val i / 2 ^ (k + 1) := hi0.2 j hj
        have hStepI := nat_div_pow_step (val i) k
        have hStepJ := nat_div_pow_step (val j) k
        have hModJ : (val j / 2 ^ k) % 2 ≤ 1 := by omega
        omega
      · rintro ⟨hiS0, hiMax⟩
        have hiS : i ∈ S := by
          refine (hInv i).mpr ⟨hiS0, fun j hj => ?_⟩
          have hStepI := nat_div_pow_step (val i) k
          have hStepJ := nat_div_pow_step (val j) k
          have hLe := hiMax j hj
          omega
        refine Finset.mem_filter.mpr ⟨hiS, ?_⟩
        rcases hOnes with ⟨w, hw⟩
        have hwS : w ∈ S := (Finset.mem_filter.mp hw).1
        have hw0 : w ∈ S0 := ((hInv w).mp hwS).1
        have hwBit : (val w / 2 ^ k) % 2 = 1 := by
          have hb := (Finset.mem_filter.mp hw).2
          simpa [natBit] using hb
        have hTopEq := hPrefixEq i hiS w hwS
        have hStepI := nat_div_pow_step (val i) k
        have hStepW := nat_div_pow_step (val w) k
        have hLe := hiMax w hw0
        have hiBit : (val i / 2 ^ k) % 2 = 1 := by omega
        simp [natBit, hiBit]
    · simp only [hOnes, ↓reduceIte]
      have hAllZero : ∀ r ∈ S, (val r / 2 ^ k) % 2 = 0 := by
        intro r hr
        by_contra hNz
        have hBit1 : natBit (val r) k = true := by
          have hMod : (val r / 2 ^ k) % 2 = 1 := by omega
          simp [natBit, hMod]
        exact hOnes ⟨r, Finset.mem_filter.mpr ⟨hr, hBit1⟩⟩
      constructor
      · intro hiS
        have hi0 := (hInv i).mp hiS
        have hiBit0 := hAllZero i hiS
        refine ⟨hi0.1, fun j hj => ?_⟩
        have hTop := hi0.2 j hj
        have hStepI := nat_div_pow_step (val i) k
        have hStepJ := nat_div_pow_step (val j) k
        by_cases hEqTop : val j / 2 ^ (k + 1) = val i / 2 ^ (k + 1)
        · have hjS : j ∈ S := by
            refine (hInv j).mpr ⟨hj, fun u hu => ?_⟩
            rw [hEqTop]; exact hi0.2 u hu
          have hjBit0 := hAllZero j hjS
          omega
        · omega
      · rintro ⟨hiS0, hiMax⟩
        refine (hInv i).mpr ⟨hiS0, fun j hj => ?_⟩
        have hStepI := nat_div_pow_step (val i) k
        have hStepJ := nat_div_pow_step (val j) k
        have hLe := hiMax j hj
        omega

private theorem bitslice_min_inv {N : ℕ} (val : Fin N → ℕ) (S0 : Finset (Fin N))
    (hS0 : S0.Nonempty) :
    ∀ k : ℕ, ∀ S : Finset (Fin N),
      (∀ i : Fin N, i ∈ S ↔ i ∈ S0 ∧ ∀ j ∈ S0, val i / 2 ^ k ≤ val j / 2 ^ k) →
      (bitsliceMinSet val k S).Nonempty ∧
      ∀ i : Fin N, i ∈ bitsliceMinSet val k S ↔ i ∈ S0 ∧ ∀ j ∈ S0, val i ≤ val j := by
  intro k
  induction k with
  | zero =>
    intro S hInv
    simp only [bitsliceMinSet, pow_zero, Nat.div_one] at hInv ⊢
    obtain ⟨m, hmS0, hmMin⟩ := Finset.exists_min_image S0 val hS0
    exact ⟨⟨m, (hInv m).mpr ⟨hmS0, hmMin⟩⟩, hInv⟩
  | succ k ih =>
    intro S hInv
    apply ih (bitsliceMinPass val k S)
    intro i
    have hPrefixEq : ∀ x ∈ S, ∀ y ∈ S, val x / 2 ^ (k + 1) = val y / 2 ^ (k + 1) := by
      intro x hx y hy
      have hx' := (hInv x).mp hx
      have hy' := (hInv y).mp hy
      exact le_antisymm (hx'.2 y hy'.1) (hy'.2 x hx'.1)
    unfold bitsliceMinPass
    set zeros := S.filter (fun r => natBit (val r) k = false)
    by_cases hZeros : zeros.Nonempty
    · simp only [hZeros, ↓reduceIte]
      constructor
      · intro hi
        have hiS : i ∈ S := (Finset.mem_filter.mp hi).1
        have hiBit : (val i / 2 ^ k) % 2 = 0 := by
          have hb := (Finset.mem_filter.mp hi).2
          have hNe : (val i / 2 ^ k) % 2 ≠ 1 := by simpa [natBit] using hb
          omega
        have hi0 := (hInv i).mp hiS
        refine ⟨hi0.1, fun j hj => ?_⟩
        have hTop := hi0.2 j hj
        have hStepI := nat_div_pow_step (val i) k
        have hStepJ := nat_div_pow_step (val j) k
        omega
      · rintro ⟨hiS0, hiMin⟩
        have hiS : i ∈ S := by
          refine (hInv i).mpr ⟨hiS0, fun j hj => ?_⟩
          have hStepI := nat_div_pow_step (val i) k
          have hStepJ := nat_div_pow_step (val j) k
          have hLe := hiMin j hj
          omega
        refine Finset.mem_filter.mpr ⟨hiS, ?_⟩
        rcases hZeros with ⟨w, hw⟩
        have hwS : w ∈ S := (Finset.mem_filter.mp hw).1
        have hw0 : w ∈ S0 := ((hInv w).mp hwS).1
        have hwBit : (val w / 2 ^ k) % 2 = 0 := by
          have hb := (Finset.mem_filter.mp hw).2
          have hNe : (val w / 2 ^ k) % 2 ≠ 1 := by simpa [natBit] using hb
          omega
        have hTopEq := hPrefixEq i hiS w hwS
        have hStepI := nat_div_pow_step (val i) k
        have hStepW := nat_div_pow_step (val w) k
        have hLe := hiMin w hw0
        have hiBit : (val i / 2 ^ k) % 2 = 0 := by omega
        simp [natBit, hiBit]
    · simp only [hZeros, ↓reduceIte]
      have hAllOne : ∀ r ∈ S, (val r / 2 ^ k) % 2 = 1 := by
        intro r hr
        by_contra hNot1
        have hBit0 : natBit (val r) k = false := by
          simp [natBit, hNot1]
        exact hZeros ⟨r, Finset.mem_filter.mpr ⟨hr, hBit0⟩⟩
      constructor
      · intro hiS
        have hi0 := (hInv i).mp hiS
        have hiBit1 := hAllOne i hiS
        refine ⟨hi0.1, fun j hj => ?_⟩
        have hTop := hi0.2 j hj
        have hStepI := nat_div_pow_step (val i) k
        have hStepJ := nat_div_pow_step (val j) k
        by_cases hEqTop : val i / 2 ^ (k + 1) = val j / 2 ^ (k + 1)
        · have hjS : j ∈ S := by
            refine (hInv j).mpr ⟨hj, fun u hu => ?_⟩
            rw [← hEqTop]; exact hi0.2 u hu
          have hjBit1 := hAllOne j hjS
          omega
        · omega
      · rintro ⟨hiS0, hiMin⟩
        refine (hInv i).mpr ⟨hiS0, fun j hj => ?_⟩
        have hStepI := nat_div_pow_step (val i) k
        have hStepJ := nat_div_pow_step (val j) k
        have hLe := hiMin j hj
        omega

private theorem bitslice_step_count_eq {N : ℕ} (val : Fin N → ℕ) :
    ∀ (b : ℕ) (S : Finset (Fin N)), bitsliceStepCount val b S = b := by
  intro b
  induction b with
  | zero => intro S; rfl
  | succ k ih =>
    intro S
    unfold bitsliceStepCount
    rw [ih]
    omega

/-- **Headline Theorem 3 (`thm_pham_bitslice_extremum_exact_and_size_independent`):**
    For EVERY memory size `N : ℕ`, EVERY bit-width `b : ℕ`, EVERY word table `val : Fin N → ℕ`,
    and EVERY nonempty active responder set `S : Finset (Fin N)` bounded by `val i < 2 ^ b`:
    1. **Exact `maxdex`/`maxval`:** `bitsliceMaxSet val b S` is nonempty and equals the EXACT set
       of global maximizers `{i ∈ S | ∀ j ∈ S, val j ≤ val i}`.
    2. **Exact `mindex`/`minval`:** `bitsliceMinSet val b S` is nonempty and equals the EXACT set
       of global minimizers `{i ∈ S | ∀ j ∈ S, val i ≤ val j}`.
    3. **Exact `O(b)` size independence:** `bitsliceStepCount val b S = b` identically for ALL
       memory sizes `N1, N2` and ALL responder sets `S1, S2`. -/
theorem thm_pham_bitslice_extremum_exact_and_size_independent :
    (∀ {N : ℕ} (b : ℕ) (val : Fin N → ℕ) (S : Finset (Fin N)),
      S.Nonempty → (∀ i ∈ S, val i < 2 ^ b) →
      (bitsliceMaxSet val b S).Nonempty ∧
      (∀ i : Fin N, i ∈ bitsliceMaxSet val b S ↔ i ∈ S ∧ ∀ j ∈ S, val j ≤ val i) ∧
      (bitsliceMinSet val b S).Nonempty ∧
      (∀ i : Fin N, i ∈ bitsliceMinSet val b S ↔ i ∈ S ∧ ∀ j ∈ S, val i ≤ val j)) ∧
    (∀ {N1 N2 : ℕ} (b : ℕ) (val1 : Fin N1 → ℕ) (val2 : Fin N2 → ℕ)
      (S1 : Finset (Fin N1)) (S2 : Finset (Fin N2)),
      bitsliceStepCount val1 b S1 = b ∧
      bitsliceStepCount val1 b S1 = bitsliceStepCount val2 b S2) := by
  refine ⟨?_, ?_⟩
  · intro N b val S hS hBnd
    have hZeroDiv : ∀ x ∈ S, val x / 2 ^ b = 0 := fun x hx => Nat.div_eq_of_lt (hBnd x hx)
    have hMax := bitslice_max_inv val S hS b S (fun i => by
      constructor
      · intro hi; exact ⟨hi, fun j hj => by rw [hZeroDiv j hj, hZeroDiv i hi]⟩
      · exact fun h => h.1)
    have hMin := bitslice_min_inv val S hS b S (fun i => by
      constructor
      · intro hi; exact ⟨hi, fun j hj => by rw [hZeroDiv i hi, hZeroDiv j hj]⟩
      · exact fun h => h.1)
    exact ⟨hMax.1, hMax.2, hMin.1, hMin.2⟩
  · intro N1 N2 b val1 val2 S1 S2
    rw [bitslice_step_count_eq, bitslice_step_count_eq]
    exact ⟨rfl, rfl⟩


/-! ## Section 4: `{3,4,3,4}` Exponential Shell Packing vs Flat `d`-Dimensional Polynomial Dominance -/

/-- Exact cumulative `{3,4,3,4}` Coxeter ball volume `|B_R| = ∑_{r = 0}^R |∂B_r|`. -/
def ballVol3434 (R : ℕ) : ℕ :=
  ∑ r ∈ Finset.range (R + 1), Vibe.ballShell r

private theorem succ_le_two_pow {k : ℕ} (hk : 1 ≤ k) : k + 1 ≤ 2 ^ k := by
  induction k with
  | zero => omega
  | succ m ih =>
    by_cases hm : m = 0
    · subst hm; decide
    · have hm1 : 1 ≤ m := by omega
      have hPrev := ih hm1
      have hPow : 2 ^ (m + 1) = 2 ^ m + 2 ^ m := by rw [pow_succ]; ring
      have hGe2 : 2 ≤ 2 ^ m := by
        have h1 := Nat.pow_le_pow_right (by decide : 1 ≤ 2) hm1
        omega
      omega

private theorem poly_lt_four_pow (d R : ℕ) (hd : 1 ≤ d) (hR : d * d ≤ R) :
    R ^ d < 4 ^ R := by
  set k : ℕ := R / d with hkDef
  have hkGeD : d ≤ k := by
    have := Nat.div_le_div_right hR (c := d)
    rwa [Nat.mul_div_right d (by omega : 0 < d)] at this
  have hkGe1 : 1 ≤ k := le_trans hd hkGeD
  have hRLt : R < (k + 1) * d := by
    have hDiv : d * k + R % d = R := Nat.div_add_mod R d
    have hMod : R % d < d := Nat.mod_lt R (by omega : 0 < d)
    have hMul : d * k + d = (k + 1) * d := by ring
    omega
  have hK1Le : k + 1 ≤ 2 ^ k := succ_le_two_pow hkGe1
  have hDLt : d < 2 ^ k := lt_of_le_of_lt hkGeD (Nat.lt_two_pow_self (n := k))
  have hProdLt : (k + 1) * d < 2 ^ (2 * k) := by
    have h1 : (k + 1) * d < (k + 1) * 2 ^ k :=
      Nat.mul_lt_mul_of_pos_left hDLt (by omega)
    have h2 : (k + 1) * 2 ^ k ≤ 2 ^ k * 2 ^ k := Nat.mul_le_mul_right (2 ^ k) hK1Le
    have h3 : 2 ^ k * 2 ^ k = 2 ^ (2 * k) := by rw [← pow_add, two_mul]
    omega
  have hRLtPow : R < 2 ^ (2 * k) := lt_trans hRLt hProdLt
  have hPowLt : R ^ d < (2 ^ (2 * k)) ^ d :=
    Nat.pow_lt_pow_left hRLtPow (by omega)
  have hKDLeR : k * d ≤ R := by
    rw [Nat.mul_comm]; exact Nat.mul_div_le R d
  have hExpLe : 2 * k * d ≤ 2 * R := by
    rw [Nat.mul_assoc]; exact Nat.mul_le_mul_left 2 hKDLeR
  have hPowLe : (2 ^ (2 * k)) ^ d ≤ 4 ^ R := by
    rw [← pow_mul]
    have h4 : (4 : ℕ) ^ R = 2 ^ (2 * R) := by
      rw [show (4 : ℕ) = 2 ^ 2 by decide, ← pow_mul]
    rw [h4]
    exact Nat.pow_le_pow_right (by decide : 1 ≤ 2) hExpLe
  exact lt_of_lt_of_le hPowLt hPowLe

private theorem ballShell_ge_pow18 (R : ℕ) : 18 ^ R ≤ Vibe.ballShell R := by
  induction R with
  | zero =>
    have h0 := Vibe.thm_foata_exact_initial_values.1.1
    rw [h0]; decide
  | succ m ih =>
    by_cases hm : m = 0
    · subst hm
      have h1 := Vibe.thm_foata_exact_initial_values.1.2.1
      rw [h1]; decide
    · have hm1 : m ≥ 1 := by omega
      have hRate := (Vibe.thm_cusp_and_ball_growth_rate_bounds.2.1 m hm1).1
      have hStep : 18 * Vibe.ballShell m ≤ Vibe.ballShell (m + 1) := by omega
      have hPow : 18 ^ (m + 1) = 18 * 18 ^ m := by rw [pow_succ, Nat.mul_comm]
      rw [hPow]
      exact le_trans (Nat.mul_le_mul_left 18 ih) hStep

/-- **Headline Theorem 4 (`thm_pham_hyperbolic_shell_dominance_and_log_diameter`):**
    Directly from the certified `{3,4,3,4}` Coxeter ball-shell counts in `Vibe.CuspGrowth`:
    1. Exact ball volumes `|B_0| = 1`, `|B_1| = 25`, `|B_2| = 481`, `|B_3| = 8,857`,
       `|B_4| = 162,049`.
    2. Unconditional exponential packing lower bound for ALL `R : ℕ`:
       `18 ^ R ≤ ballShell R` and `18 ^ R ≤ ballVol3434 R`.
    3. Universal exponential-over-polynomial dominance for EVERY dimension `d ≥ 1` and EVERY
       `R ≥ d * d`: `R ^ d < 18 ^ R ≤ ballVol3434 R`.
    4. Arbitrary-factor wave-diameter separation (`O(log N)` vs `O(N^{1/d})`): for EVERY dimension
       `d ≥ 1`, flat volume constant `C ≥ 1`, and speedup factor `K ≥ 1`, whenever
       `R_hyp ≥ max (d * d) (max C (K * d))` and a flat `d`-dimensional grid of radius `R_flat`
       holds `ballVol3434 R_hyp ≤ C * R_flat ^ d`, the flat wave radius strictly exceeds
       `K * R_hyp` (`K * R_hyp < R_flat`). -/
theorem thm_pham_hyperbolic_shell_dominance_and_log_diameter :
    (ballVol3434 0 = 1 ∧ ballVol3434 1 = 25 ∧ ballVol3434 2 = 481 ∧
     ballVol3434 3 = 8857 ∧ ballVol3434 4 = 162049) ∧
    (∀ R : ℕ, 18 ^ R ≤ Vibe.ballShell R ∧ 18 ^ R ≤ ballVol3434 R) ∧
    (∀ (d R : ℕ), 1 ≤ d → d * d ≤ R → R ^ d < 18 ^ R ∧ R ^ d < ballVol3434 R) ∧
    (∀ (d C K R_hyp R_flat : ℕ),
      1 ≤ d → 1 ≤ C → 1 ≤ K →
      d * d ≤ R_hyp → C ≤ R_hyp → K * d ≤ R_hyp →
      ballVol3434 R_hyp ≤ C * R_flat ^ d →
      K * R_hyp < R_flat) := by
  have hVolGeShell : ∀ R : ℕ, Vibe.ballShell R ≤ ballVol3434 R := fun R => by
    unfold ballVol3434
    exact Finset.single_le_sum (f := Vibe.ballShell) (fun _ _ => Nat.zero_le _)
      (Finset.mem_range.mpr (Nat.lt_succ_self R))
  have hExp : ∀ R : ℕ, 18 ^ R ≤ Vibe.ballShell R ∧ 18 ^ R ≤ ballVol3434 R := fun R =>
    ⟨ballShell_ge_pow18 R, le_trans (ballShell_ge_pow18 R) (hVolGeShell R)⟩
  refine ⟨?_, hExp, ?_, ?_⟩
  · have hInit := Vibe.thm_foata_exact_initial_values.1
    obtain ⟨h0, h1, h2, h3, h4⟩ := hInit
    unfold ballVol3434
    simp only [Finset.sum_range_succ, Finset.range_zero, Finset.sum_empty, Nat.zero_add,
               h0, h1, h2, h3, h4]
    decide
  · intro d R hd hR
    have h4 : R ^ d < 4 ^ R := poly_lt_four_pow d R hd hR
    have h4Le18 : 4 ^ R ≤ 18 ^ R := Nat.pow_le_pow_left (by decide : 4 ≤ 18) R
    have hLt18 : R ^ d < 18 ^ R := lt_of_lt_of_le h4 h4Le18
    exact ⟨hLt18, lt_of_lt_of_le hLt18 (hExp R).2⟩
  · intro d C K R_hyp R_flat hd hC hK hDd hCR hKd hFlatVol
    have hPoly : R_hyp ^ d < 4 ^ R_hyp := poly_lt_four_pow d R_hyp hd hDd
    have hCLt : C < 2 ^ R_hyp := lt_of_lt_of_le (Nat.lt_two_pow_self (n := C))
      (Nat.pow_le_pow_right (by decide : 1 ≤ 2) hCR)
    have hKLt : K ^ d < 2 ^ R_hyp := by
      have hK1 : K ^ d < (2 ^ K) ^ d :=
        Nat.pow_lt_pow_left (Nat.lt_two_pow_self (n := K)) (by omega)
      rw [← pow_mul] at hK1
      exact lt_of_lt_of_le hK1 (Nat.pow_le_pow_right (by decide : 1 ≤ 2) hKd)
    have hCKLt : C * K ^ d < 4 ^ R_hyp := by
      have h1 : C * K ^ d < 2 ^ R_hyp * 2 ^ R_hyp :=
        Nat.mul_lt_mul_of_lt_of_lt hCLt hKLt
      have h2 : 2 ^ R_hyp * 2 ^ R_hyp = 4 ^ R_hyp := by
        rw [← mul_pow]; rfl
      omega
    have hProdLt : C * (K * R_hyp) ^ d < 18 ^ R_hyp := by
      have hRewrite : C * (K * R_hyp) ^ d = (C * K ^ d) * R_hyp ^ d := by
        rw [mul_pow]; ring
      rw [hRewrite]
      have h1 : (C * K ^ d) * R_hyp ^ d < 4 ^ R_hyp * 4 ^ R_hyp :=
        Nat.mul_lt_mul_of_lt_of_lt hCKLt hPoly
      have h2 : 4 ^ R_hyp * 4 ^ R_hyp = 16 ^ R_hyp := by
        rw [← mul_pow]; rfl
      have h3 : 16 ^ R_hyp ≤ 18 ^ R_hyp := Nat.pow_le_pow_left (by decide : 16 ≤ 18) R_hyp
      omega
    have hStrictPow : C * (K * R_hyp) ^ d < C * R_flat ^ d :=
      lt_of_lt_of_le (lt_of_lt_of_le hProdLt (hExp R_hyp).2) hFlatVol
    have hPowLt : (K * R_hyp) ^ d < R_flat ^ d :=
      Nat.lt_of_mul_lt_mul_left hStrictPow
    by_contra hNotLt
    have hLe : R_flat ≤ K * R_hyp := Nat.le_of_not_lt hNotLt
    have hPowLe : R_flat ^ d ≤ (K * R_hyp) ^ d := Nat.pow_le_pow_left hLe d
    omega


/-! ## Section 5: Unitary Inner-Product Isometry and Bare-Rule No-Attractor Obstruction -/

/-- Exact real squared Euclidean norm `||v||^2 = ∑_i |v_i|^2` on `ℂ^n`. -/
noncomputable def cVecNormSq {n : ℕ} (v : Fin n → ℂ) : ℝ :=
  ∑ i : Fin n, Complex.normSq (v i)

/-- Exact real Euclidean distance `||ψ - φ|| = sqrt(∑_i |ψ_i - φ_i|^2)` on `ℂ^n`. -/
noncomputable def cVecDist {n : ℕ} (ψ φ : Fin n → ℂ) : ℝ :=
  Real.sqrt (cVecNormSq (ψ - φ))

/-- Dissipative radial contraction map `D(x) = φ* + (1 / 2) • (x - φ*)` toward attractor `φ*`. -/
noncomputable def dissipativeStep {n : ℕ} (φStar : Fin n → ℂ) (x : Fin n → ℂ) : Fin n → ℂ :=
  fun i => φStar i + ((1 : ℂ) / 2) * (x i - φStar i)

private theorem cVecNormSq_eq_re_dot {n : ℕ} (v : Fin n → ℂ) :
    cVecNormSq v = (star v ⬝ᵥ v).re := by
  unfold cVecNormSq dotProduct
  rw [Complex.re_sum]
  refine Finset.sum_congr rfl fun i _ => ?_
  have hConj : (star v i * v i).re = Complex.normSq (v i) := by
    change (starRingEnd ℂ (v i) * v i).re = Complex.normSq (v i)
    simp only [Complex.mul_re, Complex.conj_re, Complex.conj_im, Complex.normSq_apply]
    ring
  exact hConj.symm

private theorem cVecNormSq_pos_of_ne_zero {n : ℕ} {v : Fin n → ℂ} (hv : v ≠ 0) :
    0 < cVecNormSq v := by
  have hEx : ∃ i : Fin n, v i ≠ 0 := by
    by_contra hAll
    apply hv
    funext i
    by_contra hNe
    exact hAll ⟨i, hNe⟩
  rcases hEx with ⟨i0, hi0⟩
  have hPos : 0 < Complex.normSq (v i0) := Complex.normSq_pos.mpr hi0
  have hLe : Complex.normSq (v i0) ≤ cVecNormSq v :=
    Finset.single_le_sum (fun i _ => Complex.normSq_nonneg (v i)) (Finset.mem_univ i0)
  linarith

private theorem unitary_inner_pres {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) (ψ φ : Fin n → ℂ) :
    star (U.mulVec ψ) ⬝ᵥ U.mulVec φ = star ψ ⬝ᵥ φ := by
  calc
    star (U.mulVec ψ) ⬝ᵥ U.mulVec φ
        = (star ψ ᵥ* Uᴴ) ⬝ᵥ U.mulVec φ := by rw [Matrix.star_mulVec]
    _ = star ψ ⬝ᵥ (Uᴴ.mulVec (U.mulVec φ)) := by rw [← Matrix.dotProduct_mulVec]
    _ = star ψ ⬝ᵥ ((Uᴴ * U).mulVec φ) := by rw [Matrix.mulVec_mulVec]
    _ = star ψ ⬝ᵥ φ := by rw [hU, Matrix.one_mulVec]

/-- **Headline Theorem 5 (`thm_pham_unitary_isometry_and_no_attractor_obstruction`):**
    For EVERY finite dimension `n : ℕ` and EVERY unitary bare-rule operator
    `U : Matrix (Fin n) (Fin n) ℂ` (`Uᴴ * U = 1`):
    1. **Exact inner-product preservation:** `⟨U ψ, U φ⟩ = ⟨ψ, φ⟩` for all `ψ φ : Fin n → ℂ`.
    2. **Exact single-step and iterated Euclidean isometry:**
       `||U ψ - U φ|| = ||ψ - φ||` and `||U^t ψ - U^t φ|| = ||ψ - φ||` for EVERY `t : ℕ`
       (using `Vibe.iter U.mulVec t`).
    3. **Strict local-basin no-attractor obstruction:** For EVERY fixed point `φ*` (`U φ* = φ*`),
       EVERY distinct cue state `ψ ≠ φ*`, and EVERY beat `t : ℕ`,
       `||U^t ψ - φ*|| = ||ψ - φ*|| > 0`, so `¬ (||U^t ψ - φ*|| < ||ψ - φ*||)` (no local or
       global basin contraction is possible under bare unitary beats).
    4. **Dissipative contraction witness:** The explicit non-unitary radial contraction map
       `dissipativeStep φ*` shrinks distance by `1 / 2` per step
       (`||D ψ - φ*|| = (1 / 2) * ||ψ - φ*|| < ||ψ - φ*||` whenever `ψ ≠ φ*`), witnessing strict
       basin contraction once unitarity is relaxed. -/
theorem thm_pham_unitary_isometry_and_no_attractor_obstruction :
    (∀ {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ), Uᴴ * U = 1 →
      (∀ ψ φ : Fin n → ℂ, star (U.mulVec ψ) ⬝ᵥ U.mulVec φ = star ψ ⬝ᵥ φ) ∧
      (∀ ψ φ : Fin n → ℂ, cVecDist (U.mulVec ψ) (U.mulVec φ) = cVecDist ψ φ) ∧
      (∀ (t : ℕ) (ψ φ : Fin n → ℂ),
        cVecDist (Vibe.iter U.mulVec t ψ) (Vibe.iter U.mulVec t φ) = cVecDist ψ φ) ∧
      (∀ (φStar ψ : Fin n → ℂ), U.mulVec φStar = φStar → ψ ≠ φStar →
        ∀ t : ℕ,
          0 < cVecDist ψ φStar ∧
          cVecDist (Vibe.iter U.mulVec t ψ) φStar = cVecDist ψ φStar ∧
          ¬ (cVecDist (Vibe.iter U.mulVec t ψ) φStar < cVecDist ψ φStar))) ∧
    (∀ {n : ℕ} (φStar ψ : Fin n → ℂ), ψ ≠ φStar →
      cVecDist (dissipativeStep φStar ψ) φStar = (1 / 2 : ℝ) * cVecDist ψ φStar ∧
      cVecDist (dissipativeStep φStar ψ) φStar < cVecDist ψ φStar) := by
  refine ⟨?_, ?_⟩
  · intro n U hU
    have hDist1 : ∀ ψ φ : Fin n → ℂ, cVecDist (U.mulVec ψ) (U.mulVec φ) = cVecDist ψ φ := by
      intro ψ φ
      unfold cVecDist
      congr 1
      rw [← Matrix.mulVec_sub, cVecNormSq_eq_re_dot, cVecNormSq_eq_re_dot,
          unitary_inner_pres U hU]
    have hDistIter : ∀ (t : ℕ) (ψ φ : Fin n → ℂ),
        cVecDist (Vibe.iter U.mulVec t ψ) (Vibe.iter U.mulVec t φ) = cVecDist ψ φ := by
      intro t
      induction t with
      | zero => intro ψ φ; rfl
      | succ k ih =>
        intro ψ φ
        change cVecDist (U.mulVec (Vibe.iter U.mulVec k ψ)) (U.mulVec (Vibe.iter U.mulVec k φ)) =
          cVecDist ψ φ
        rw [hDist1, ih]
    have hFixIter : ∀ (φStar : Fin n → ℂ), U.mulVec φStar = φStar →
        ∀ t : ℕ, Vibe.iter U.mulVec t φStar = φStar := by
      intro φStar hFix t
      induction t with
      | zero => rfl
      | succ k ih =>
        change U.mulVec (Vibe.iter U.mulVec k φStar) = φStar
        rw [ih, hFix]
    refine ⟨unitary_inner_pres U hU, hDist1, hDistIter, ?_⟩
    intro φStar ψ hFix hNe t
    have hDiffNe : ψ - φStar ≠ 0 := sub_ne_zero.mpr hNe
    have hPosSq : 0 < cVecNormSq (ψ - φStar) := cVecNormSq_pos_of_ne_zero hDiffNe
    have hPos : 0 < cVecDist ψ φStar := Real.sqrt_pos.mpr hPosSq
    have hEq : cVecDist (Vibe.iter U.mulVec t ψ) φStar = cVecDist ψ φStar := by
      have hT := hDistIter t ψ φStar
      rw [hFixIter φStar hFix t] at hT
      exact hT
    exact ⟨hPos, hEq, by rw [hEq]; exact lt_irrefl _⟩
  · intro n φStar ψ hNe
    have hDiffNe : ψ - φStar ≠ 0 := sub_ne_zero.mpr hNe
    have hPosSq : 0 < cVecNormSq (ψ - φStar) := cVecNormSq_pos_of_ne_zero hDiffNe
    have hPos : 0 < cVecDist ψ φStar := Real.sqrt_pos.mpr hPosSq
    have hNormSq : cVecNormSq (dissipativeStep φStar ψ - φStar) =
        (1 / 4 : ℝ) * cVecNormSq (ψ - φStar) := by
      unfold cVecNormSq dissipativeStep
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      change Complex.normSq ((φStar i + ((1 : ℂ) / 2) * (ψ i - φStar i)) - φStar i) =
        (1 / 4 : ℝ) * Complex.normSq (ψ i - φStar i)
      have hSimp : (φStar i + ((1 : ℂ) / 2) * (ψ i - φStar i)) - φStar i =
          ((1 : ℂ) / 2) * (ψ i - φStar i) := by ring
      rw [hSimp, map_mul]
      have hHalf : Complex.normSq ((1 : ℂ) / 2) = (1 / 4 : ℝ) := by
        rw [map_div₀, Complex.normSq_one, show (2 : ℂ) = ((2 : ℝ) : ℂ) by norm_num,
            Complex.normSq_ofReal]
        norm_num
      rw [hHalf]
    have hDistEq : cVecDist (dissipativeStep φStar ψ) φStar = (1 / 2 : ℝ) * cVecDist ψ φStar := by
      unfold cVecDist
      rw [hNormSq, Real.sqrt_mul (by norm_num : (0 : ℝ) ≤ 1 / 4)]
      have hSqrt4 : Real.sqrt (1 / 4 : ℝ) = 1 / 2 := by
        rw [show (1 / 4 : ℝ) = (1 / 2) ^ 2 by norm_num, Real.sqrt_sq (by norm_num)]
      rw [hSqrt4]
    exact ⟨hDistEq, by linarith⟩

end PotterHyperbolicAssociativeMesh
end Vibe

end
