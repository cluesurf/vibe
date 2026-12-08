module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Finset.Max
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.CuspGrowth

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Hyperbolic `{3,4,3,4}` Data Structures for Tree-of-Knowledge Modeling

Scope: Constructive proofs of five foundational invariants governing Potter-Coxeter knowledge trees,
dual-mode semantic DAGs, 24-cell three-bank prefix sketches, and 18-cone MASC schedulers on
`{3,4,3,4}`: (1) exact fixed-width base-`B` Potter structure-code subtree range-containment
`prefixOf u v <-> code u <= code v /\ code v < subtreeUpper u`, code injectivity, and `fstcd`/`trncd`
containment, (2) exact hole-skipping `nxtdex`/`prvdex` minimum/maximum specification, strict
total-order adjunction, and strict leap past arbitrary deleted hole sets `H`, (3) exact range
disjointness, collision-free cardinality preservation, and commutativity of both pure and
release-and-replace zero-move runtime subtree grafting at incomparable prefixes, (4) exact
`24 = 8 + 8 + 8` pairwise disjoint 16-cell (orthoplex) partition of `D_4` roots with `0`
intra-bank `Gamma_24` commutation edges, `18 = 6 + 6 + 6` downward cusp-cone split (`60` cross-bank
vs `0` intra-bank commuting pairs, pairwise disjoint bank supports preventing cross-bank commutation
collisions) bridged to `Vibe.CuspGrowth`, and collision-free `K`-stream MASC cone fiber partitioning,
and (5) exact universal-cover DAG replication vs minimal-code cardinality bound `|V| <= |P|`,
strict inequality iff a diamond node exists, exact overhead sum, and an explicit constructive
`d`-stage diamond-chain `Finset` realization proving `|V_d| = 3 * d + 1`, `sinkPaths(d) = 2 ^ d`,
and `|P_d| = 4 * 2 ^ d - 3` linked directly to the exponential separation inequalities.
Does not prove: Physical 3D Euclidean wiring-length bounds for datacenter embeddings of `{3,4,3,4}`,
hardware bit-slice SRAM energy or cycle latencies, semantic ontology truth or NLP extraction
accuracy, or dynamic load balancing of adversarial Zipf query streams across MASC cones.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.CuspGrowth` across five
unconditional public headline theorems:

1. `Vibe.HyperbolicTreeOfKnowledge.thm_htok_potter_structure_code_range_containment`
2. `Vibe.HyperbolicTreeOfKnowledge.thm_htok_hole_skipping_nxtdex_prvdex_correctness`
3. `Vibe.HyperbolicTreeOfKnowledge.thm_htok_zero_move_grafting_commutativity`
4. `Vibe.HyperbolicTreeOfKnowledge.thm_htok_three_bank_24cell_partition_and_18_cones`
5. `Vibe.HyperbolicTreeOfKnowledge.thm_htok_dag_universal_cover_vs_minimal_cardinality`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HyperbolicTreeOfKnowledge

/-! ## Section 1: Fixed-Width Potter Structure-Code Algebra and Subtree Range Containment -/

/-- Prefix relation on level-ordered structure-code paths: `u` is a prefix of `v`. -/
def prefixOf (u v : List ℕ) : Prop :=
  ∃ r : List ℕ, u ++ r = v

/-- Parent path (`trncd` on paths): removes the rightmost digit (empty list maps to empty list). -/
def parentPath : List ℕ → List ℕ
  | [] => []
  | [_] => []
  | a :: b :: rest => a :: parentPath (b :: rest)

/-- Valid level-ordered structure-code path of length `≤ L` with positive base-`B` digits `1 ≤ d < B`. -/
def ValidPath (B L : ℕ) (p : List ℕ) : Prop :=
  p.length ≤ L ∧ ∀ d ∈ p, 1 ≤ d ∧ d < B

/-- Right-zero-padded fixed-width Potter structure code evaluated at remaining width `w`. -/
def encodeAt (B : ℕ) : ℕ → List ℕ → ℕ
  | _, [] => 0
  | 0, _ => 0
  | w + 1, d :: ds => d * B ^ w + encodeAt B w ds

/-- Fixed-width base-`B`, width-`L` Potter structure code `∑_{i=0}^{k-1} d_i B^{L - 1 - i}`. -/
def structureCode (B L : ℕ) (p : List ℕ) : ℕ :=
  encodeAt B L p

/-- Exact upper bound `code(p) + B^{L - |p|}` for 1-wave parallel subtree range queries. -/
def subtreeUpper (B L : ℕ) (p : List ℕ) : ℕ :=
  structureCode B L p + B ^ (L - p.length)

private theorem prefixOf_cons_iff (a b : ℕ) (us vs : List ℕ) :
    prefixOf (a :: us) (b :: vs) ↔ a = b ∧ prefixOf us vs := by
  constructor
  · rintro ⟨r, hr⟩
    simp only [List.cons_append, List.cons.injEq] at hr
    exact ⟨hr.1, r, hr.2⟩
  · rintro ⟨rfl, r, rfl⟩
    exact ⟨r, rfl⟩

private theorem prefixOf_antisymm :
    ∀ u v : List ℕ, prefixOf u v → prefixOf v u → u = v
  | [], [], _, _ => rfl
  | [], b :: vs, _, ⟨r, hr⟩ => by
      simp only [List.cons_append] at hr
      cases hr
  | a :: us, [], ⟨r, hr⟩, _ => by
      simp only [List.cons_append] at hr
      cases hr
  | a :: us, b :: vs, huv, hvu => by
      have h1 := (prefixOf_cons_iff a b us vs).mp huv
      have h2 := (prefixOf_cons_iff b a vs us).mp hvu
      rw [h1.1, prefixOf_antisymm us vs h1.2 h2.2]

private theorem append_left_cancel_nat :
    ∀ (p q1 q2 : List ℕ), p ++ q1 = p ++ q2 → q1 = q2
  | [], q1, q2, h => by simpa using h
  | a :: ps, q1, q2, h => by
      simp only [List.cons_append, List.cons.injEq] at h
      exact append_left_cancel_nat ps q1 q2 h.2

private theorem parentPath_append_last :
    ∀ p : List ℕ, p ≠ [] → ∃ d : ℕ, d ∈ p ∧ parentPath p ++ [d] = p
  | [], hne => False.elim (hne rfl)
  | [a], _ => ⟨a, List.mem_cons_self, rfl⟩
  | a :: b :: rest, _ => by
      rcases parentPath_append_last (b :: rest) (by simp) with ⟨d, hdMem, hdEq⟩
      refine ⟨d, List.mem_cons_of_mem a hdMem, ?_⟩
      simp only [parentPath, List.cons_append, hdEq]

private theorem parentPath_mem :
    ∀ (p : List ℕ) (x : ℕ), x ∈ parentPath p → x ∈ p
  | [], _, hx => by cases hx
  | [_], _, hx => by cases hx
  | a :: b :: rest, x, hx => by
      simp only [parentPath, List.mem_cons] at hx
      rcases hx with rfl | hxTail
      · exact List.mem_cons_self
      · exact List.mem_cons_of_mem a (parentPath_mem (b :: rest) x hxTail)

private theorem parentPath_length_le :
    ∀ p : List ℕ, (parentPath p).length ≤ p.length
  | [] => Nat.le_refl 0
  | [_] => Nat.zero_le 1
  | _ :: b :: rest =>
      Nat.succ_le_succ (parentPath_length_le (b :: rest))

private theorem pow_pos_of_two_le {B : ℕ} (hB : 2 ≤ B) (k : ℕ) : 0 < B ^ k :=
  Nat.pow_pos (by omega)

private theorem encodeAt_lt_pow {B : ℕ} (hB : 2 ≤ B) :
    ∀ (u : List ℕ) (w : ℕ), ValidPath B w u → encodeAt B w u < B ^ w
  | [], w, _ => by
      simp only [encodeAt]
      exact pow_pos_of_two_le hB w
  | d :: us, 0, hV => by
      have hlen := hV.1
      simp only [List.length_cons] at hlen
      omega
  | d :: us, w + 1, hV => by
      have hlen : us.length ≤ w := by
        have := hV.1
        simp only [List.length_cons] at this
        omega
      have hd : 1 ≤ d ∧ d < B := hV.2 d List.mem_cons_self
      have hus : ValidPath B w us := ⟨hlen, fun x hx => hV.2 x (List.mem_cons_of_mem d hx)⟩
      have hih := encodeAt_lt_pow hB us w hus
      simp only [encodeAt]
      have hStep : (d + 1) * B ^ w ≤ B * B ^ w := Nat.mul_le_mul_right (B ^ w) hd.2
      have hExp : (d + 1) * B ^ w = d * B ^ w + B ^ w := by ring
      have hPow : B ^ (w + 1) = B * B ^ w := by rw [Nat.pow_succ]; ring
      rw [hExp] at hStep
      rw [hPow]
      omega

private theorem encodeAt_upper_le_pow {B : ℕ} (hB : 2 ≤ B) :
    ∀ (u : List ℕ) (w : ℕ), ValidPath B w u → encodeAt B w u + B ^ (w - u.length) ≤ B ^ w
  | [], w, _ => by
      simp only [encodeAt, List.length_nil, Nat.sub_zero, Nat.zero_add]
      exact le_refl _
  | d :: us, 0, hV => by
      have hlen := hV.1
      simp only [List.length_cons] at hlen
      omega
  | d :: us, w + 1, hV => by
      have hlen : us.length ≤ w := by
        have := hV.1
        simp only [List.length_cons] at this
        omega
      have hd : 1 ≤ d ∧ d < B := hV.2 d List.mem_cons_self
      have hus : ValidPath B w us := ⟨hlen, fun x hx => hV.2 x (List.mem_cons_of_mem d hx)⟩
      have hih := encodeAt_upper_le_pow hB us w hus
      have hSub : w + 1 - (d :: us).length = w - us.length := by
        simp only [List.length_cons]
        omega
      rw [hSub]
      simp only [encodeAt]
      have hStep : (d + 1) * B ^ w ≤ B * B ^ w := Nat.mul_le_mul_right (B ^ w) hd.2
      have hExp : (d + 1) * B ^ w = d * B ^ w + B ^ w := by ring
      have hPow : B ^ (w + 1) = B * B ^ w := by rw [Nat.pow_succ]; ring
      rw [hExp] at hStep
      rw [hPow]
      omega

private theorem encodeAt_range_iff_prefix {B : ℕ} (hB : 2 ≤ B) :
    ∀ (u v : List ℕ) (w : ℕ), ValidPath B w u → ValidPath B w v →
      (prefixOf u v ↔
        encodeAt B w u ≤ encodeAt B w v ∧ encodeAt B w v < encodeAt B w u + B ^ (w - u.length))
  | [], v, w, _, hVv => by
      simp only [encodeAt, List.length_nil, Nat.sub_zero, Nat.zero_add, Nat.zero_le, true_and]
      constructor
      · intro _; exact encodeAt_lt_pow hB v w hVv
      · intro _; exact ⟨v, rfl⟩
  | a :: us, [], w, hVu, _ => by
      cases w with
      | zero =>
          have hlen := hVu.1
          simp only [List.length_cons] at hlen
          omega
      | succ w' =>
          have ha : 1 ≤ a ∧ a < B := hVu.2 a List.mem_cons_self
          have hPowPos : 0 < B ^ w' := pow_pos_of_two_le hB w'
          have hMul1 : B ^ w' ≤ a * B ^ w' := by
            simpa only [Nat.one_mul] using Nat.mul_le_mul_right (B ^ w') ha.1
          constructor
          · rintro ⟨r, hr⟩
            simp only [List.cons_append] at hr
            cases hr
          · intro ⟨hle, _⟩
            simp only [encodeAt] at hle
            omega
  | a :: us, b :: vs, 0, hVu, _ => by
      have hlen := hVu.1
      simp only [List.length_cons] at hlen
      omega
  | a :: us, b :: vs, w' + 1, hVu, hVv => by
      have hlenU : us.length ≤ w' := by
        have := hVu.1; simp only [List.length_cons] at this; omega
      have hlenV : vs.length ≤ w' := by
        have := hVv.1; simp only [List.length_cons] at this; omega
      have ha : 1 ≤ a ∧ a < B := hVu.2 a List.mem_cons_self
      have hb : 1 ≤ b ∧ b < B := hVv.2 b List.mem_cons_self
      have hus : ValidPath B w' us := ⟨hlenU, fun x hx => hVu.2 x (List.mem_cons_of_mem a hx)⟩
      have hvs : ValidPath B w' vs := ⟨hlenV, fun x hx => hVv.2 x (List.mem_cons_of_mem b hx)⟩
      have hUpU : encodeAt B w' us + B ^ (w' - us.length) ≤ B ^ w' := encodeAt_upper_le_pow hB us w' hus
      have hLtV : encodeAt B w' vs < B ^ w' := encodeAt_lt_pow hB vs w' hvs
      have hSub : w' + 1 - (a :: us).length = w' - us.length := by
        simp only [List.length_cons]; omega
      rw [hSub]
      simp only [encodeAt]
      by_cases hab : a = b
      · subst hab
        have hih := encodeAt_range_iff_prefix hB us vs w' hus hvs
        rw [prefixOf_cons_iff]
        simp only [true_and, hih]
        constructor
        · intro ⟨h1, h2⟩; exact ⟨by omega, by omega⟩
        · intro ⟨h1, h2⟩; exact ⟨by omega, by omega⟩
      · constructor
        · intro hPre
          have h1 := (prefixOf_cons_iff a b us vs).mp hPre
          exact False.elim (hab h1.1)
        · intro ⟨hLe, hLt⟩
          by_cases hlt : a < b
          · have hMul : (a + 1) * B ^ w' ≤ b * B ^ w' := Nat.mul_le_mul_right (B ^ w') hlt
            have hExp : (a + 1) * B ^ w' = a * B ^ w' + B ^ w' := by ring
            rw [hExp] at hMul
            omega
          · have hgt : b < a := by omega
            have hMul : (b + 1) * B ^ w' ≤ a * B ^ w' := Nat.mul_le_mul_right (B ^ w') hgt
            have hExp : (b + 1) * B ^ w' = b * B ^ w' + B ^ w' := by ring
            rw [hExp] at hMul
            omega

private theorem encodeAt_pos_of_nonempty {B : ℕ} (hB : 2 ≤ B) :
    ∀ (u : List ℕ) (w : ℕ), ValidPath B w u → u ≠ [] → 0 < encodeAt B w u
  | [], _, _, hne => False.elim (hne rfl)
  | a :: _, 0, hV, _ => by
      have hlen := hV.1; simp only [List.length_cons] at hlen; omega
  | a :: _, w' + 1, hV, _ => by
      have ha : 1 ≤ a ∧ a < B := hV.2 a List.mem_cons_self
      have hPow := pow_pos_of_two_le hB w'
      have hMul1 : B ^ w' ≤ a * B ^ w' := by
        simpa only [Nat.one_mul] using Nat.mul_le_mul_right (B ^ w') ha.1
      simp only [encodeAt]
      omega

private theorem encodeAt_append {B : ℕ} :
    ∀ (u r : List ℕ) (w : ℕ), u.length + r.length ≤ w →
      encodeAt B w (u ++ r) = encodeAt B w u + encodeAt B (w - u.length) r
  | [], r, w, _ => by
      simp only [List.nil_append, encodeAt, List.length_nil, Nat.sub_zero, Nat.zero_add]
  | a :: us, r, 0, hlen => by
      simp only [List.length_cons] at hlen; omega
  | a :: us, r, w' + 1, hlen => by
      have hlen' : us.length + r.length ≤ w' := by
        simp only [List.length_cons] at hlen; omega
      have hSub : w' + 1 - (a :: us).length = w' - us.length := by
        simp only [List.length_cons]; omega
      rw [hSub]
      simp only [List.cons_append, encodeAt, encodeAt_append us r w' hlen']
      omega

private theorem validPath_append {B L : ℕ} {u r : List ℕ}
    (hLen : u.length + r.length ≤ L)
    (hu : ∀ d ∈ u, 1 ≤ d ∧ d < B)
    (hr : ∀ d ∈ r, 1 ≤ d ∧ d < B) :
    ValidPath B L (u ++ r) := by
  refine ⟨by rw [List.length_append]; exact hLen, ?_⟩
  intro d hd
  rcases List.mem_append.mp hd with h1 | h2
  · exact hu d h1
  · exact hr d h2

private theorem validPath_parentPath {B L : ℕ} {p : List ℕ} (hp : ValidPath B L p) :
    ValidPath B L (parentPath p) :=
  ⟨le_trans (parentPath_length_le p) hp.1, fun d hd => hp.2 d (parentPath_mem p d hd)⟩

/-- **Headline Theorem 1 (`thm_htok_potter_structure_code_range_containment`):**
    For EVERY radix `B ≥ 2` and fixed structure-code width `L`:
    1. **Exact 1-wave subtree range-containment:**
       `prefixOf u v ↔ code(u) ≤ code(v) ∧ code(v) < subtreeUpper(u)` for all valid paths `u, v`.
    2. **Exact structure-code injectivity:** `code(u) = code(v) → u = v` on valid paths.
    3. **Exact `fstcd` first-child containment:** for `|p| < L`, `code(p) < code(p ++ [1]) < subtreeUpper(p)`.
    4. **Exact `trncd` parent containment:** for `p ≠ []`,
       `code(parentPath p) < code(p) < subtreeUpper(parentPath p)`. -/
theorem thm_htok_potter_structure_code_range_containment :
    ∀ (B L : ℕ), 2 ≤ B →
      (∀ u v : List ℕ, ValidPath B L u → ValidPath B L v →
        (prefixOf u v ↔ structureCode B L u ≤ structureCode B L v ∧
                        structureCode B L v < subtreeUpper B L u)) ∧
      (∀ u v : List ℕ, ValidPath B L u → ValidPath B L v →
        structureCode B L u = structureCode B L v → u = v) ∧
      (∀ p : List ℕ, ValidPath B L p → p.length < L →
        structureCode B L p < structureCode B L (p ++ [1]) ∧
        structureCode B L (p ++ [1]) < subtreeUpper B L p) ∧
      (∀ p : List ℕ, ValidPath B L p → p ≠ [] →
        structureCode B L (parentPath p) < structureCode B L p ∧
        structureCode B L p < subtreeUpper B L (parentPath p)) := by
  intro B L hB
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro u v hu hv
    exact encodeAt_range_iff_prefix hB u v L hu hv
  · intro u v hu hv hEq
    have hPowU : 0 < B ^ (L - u.length) := pow_pos_of_two_le hB (L - u.length)
    have hPowV : 0 < B ^ (L - v.length) := pow_pos_of_two_le hB (L - v.length)
    have huv : prefixOf u v := (encodeAt_range_iff_prefix hB u v L hu hv).mpr ⟨by
      unfold structureCode at hEq; omega, by unfold structureCode at hEq; omega⟩
    have hvu : prefixOf v u := (encodeAt_range_iff_prefix hB v u L hv hu).mpr ⟨by
      unfold structureCode at hEq; omega, by unfold structureCode at hEq; omega⟩
    exact prefixOf_antisymm u v huv hvu
  · intro p hp hlt
    have h1V : ValidPath B (L - p.length) [1] := by
      refine ⟨by simp; omega, ?_⟩
      intro d hd
      simp only [List.mem_singleton] at hd
      subst hd
      omega
    have hExtV : ValidPath B L (p ++ [1]) :=
      validPath_append (by simp; omega) hp.2 h1V.2
    have hRange := (encodeAt_range_iff_prefix hB p (p ++ [1]) L hp hExtV).mp ⟨[1], rfl⟩
    have hEq := @encodeAt_append B p [1] L (by simp; omega)
    have hPos := encodeAt_pos_of_nonempty hB [1] (L - p.length) h1V (by simp)
    refine ⟨?_, hRange.2⟩
    unfold structureCode
    omega
  · intro p hp hne
    have hParV := validPath_parentPath hp
    rcases parentPath_append_last p hne with ⟨d, hdMem, hSplit⟩
    have hPre : prefixOf (parentPath p) p := ⟨[d], hSplit⟩
    have hRange := (encodeAt_range_iff_prefix hB (parentPath p) p L hParV hp).mp hPre
    have hdB : 1 ≤ d ∧ d < B := hp.2 d hdMem
    have hParLen : (parentPath p).length + 1 = p.length := by
      have := congrArg List.length hSplit
      simp only [List.length_append, List.length_singleton] at this
      exact this
    have hdV : ValidPath B (L - (parentPath p).length) [d] := by
      refine ⟨by simp; have := hp.1; omega, ?_⟩
      intro x hx
      simp only [List.mem_singleton] at hx
      subst hx
      exact hdB
    have hEq : encodeAt B L p =
        encodeAt B L (parentPath p) + encodeAt B (L - (parentPath p).length) [d] := by
      conv_lhs => rw [← hSplit]
      exact encodeAt_append (parentPath p) [d] L (by simp; have := hp.1; omega)
    have hPos := encodeAt_pos_of_nonempty hB [d] (L - (parentPath p).length) hdV (by simp)
    refine ⟨?_, hRange.2⟩
    unfold structureCode
    omega


/-! ## Section 2: Hole-Skipping `nxtdex` and `prvdex` Traversal Across Reversible Releases -/

/-- Active codes strictly greater than `c`. -/
def gtActive (A : Finset ℕ) (c : ℕ) : Finset ℕ :=
  A.filter (fun x => c < x)

/-- Active codes strictly less than `c`. -/
def ltActive (A : Finset ℕ) (c : ℕ) : Finset ℕ :=
  A.filter (fun x => x < c)

/-- Potter §5.12 `nxtdex`: fused greater-than search + `mindex` over active codes `A`. -/
def nxtdex (A : Finset ℕ) (c : ℕ) : Option ℕ :=
  if h : (gtActive A c).Nonempty then some ((gtActive A c).min' h) else none

/-- Potter §5.12 `prvdex`: fused less-than search + `maxdex` over active codes `A`. -/
def prvdex (A : Finset ℕ) (c : ℕ) : Option ℕ :=
  if h : (ltActive A c).Nonempty then some ((ltActive A c).max' h) else none

private theorem nxtdex_eq_some_iff (A : Finset ℕ) (c y : ℕ) :
    nxtdex A c = some y ↔ y ∈ A ∧ c < y ∧ ∀ z ∈ A, c < z → y ≤ z := by
  unfold nxtdex
  split_ifs with h
  · constructor
    · intro hEq
      have hyEq : (gtActive A c).min' h = y := Option.some.inj hEq
      subst hyEq
      have hMem := Finset.mem_filter.mp (Finset.min'_mem (gtActive A c) h)
      refine ⟨hMem.1, hMem.2, ?_⟩
      intro z hz hcz
      exact Finset.min'_le (gtActive A c) z (Finset.mem_filter.mpr ⟨hz, hcz⟩)
    · intro ⟨hyA, hcy, hMin⟩
      congr 1
      have hMem := Finset.mem_filter.mp (Finset.min'_mem (gtActive A c) h)
      have h1 : (gtActive A c).min' h ≤ y :=
        Finset.min'_le (gtActive A c) y (Finset.mem_filter.mpr ⟨hyA, hcy⟩)
      have h2 : y ≤ (gtActive A c).min' h := hMin _ hMem.1 hMem.2
      omega
  · constructor
    · intro hEq; cases hEq
    · intro ⟨hyA, hcy, _⟩
      exact False.elim (h ⟨y, Finset.mem_filter.mpr ⟨hyA, hcy⟩⟩)

private theorem prvdex_eq_some_iff (A : Finset ℕ) (c x : ℕ) :
    prvdex A c = some x ↔ x ∈ A ∧ x < c ∧ ∀ z ∈ A, z < c → z ≤ x := by
  unfold prvdex
  split_ifs with h
  · constructor
    · intro hEq
      have hxEq : (ltActive A c).max' h = x := Option.some.inj hEq
      subst hxEq
      have hMem := Finset.mem_filter.mp (Finset.max'_mem (ltActive A c) h)
      refine ⟨hMem.1, hMem.2, ?_⟩
      intro z hz hzc
      exact Finset.le_max' (ltActive A c) z (Finset.mem_filter.mpr ⟨hz, hzc⟩)
    · intro ⟨hxA, hxc, hMax⟩
      congr 1
      have hMem := Finset.mem_filter.mp (Finset.max'_mem (ltActive A c) h)
      have h1 : x ≤ (ltActive A c).max' h :=
        Finset.le_max' (ltActive A c) x (Finset.mem_filter.mpr ⟨hxA, hxc⟩)
      have h2 : (ltActive A c).max' h ≤ x := hMax _ hMem.1 hMem.2
      omega
  · constructor
    · intro hEq; cases hEq
    · intro ⟨hxA, hxc, _⟩
      exact False.elim (h ⟨x, Finset.mem_filter.mpr ⟨hxA, hxc⟩⟩)

/-- **Headline Theorem 2 (`thm_htok_hole_skipping_nxtdex_prvdex_correctness`):**
    For EVERY finite active structure-code table `A : Finset ℕ`, arbitrary released hole set
    `H : Finset ℕ`, and query code `c : ℕ`:
    1. `nxtdex A c = some y` iff `y` is the exact minimum active code strictly greater than `c`.
    2. `prvdex A c = some x` iff `x` is the exact maximum active code strictly less than `c`.
    3. Strict total-order adjunction: for `x, y ∈ A`, `nxtdex A x = some y ↔ prvdex A y = some x`.
    4. Hole-skipping leap: releasing any hole set `H` yields `y' ∉ H`, `y ≤ y'`, and strictly
       `y < y'` whenever the prior successor `y` fell into a hole (`y ∈ H`).
    5. Boundary completeness: `nxtdex A c = none ↔ ∀ z ∈ A, z ≤ c` and
       `prvdex A c = none ↔ ∀ z ∈ A, c ≤ z`. -/
theorem thm_htok_hole_skipping_nxtdex_prvdex_correctness :
    ∀ (A H : Finset ℕ) (c : ℕ),
      (∀ y : ℕ, nxtdex A c = some y ↔ y ∈ A ∧ c < y ∧ ∀ z ∈ A, c < z → y ≤ z) ∧
      (∀ x : ℕ, prvdex A c = some x ↔ x ∈ A ∧ x < c ∧ ∀ z ∈ A, z < c → z ≤ x) ∧
      (∀ x y : ℕ, x ∈ A → y ∈ A → (nxtdex A x = some y ↔ prvdex A y = some x)) ∧
      (∀ y y' : ℕ, nxtdex A c = some y → nxtdex (A \ H) c = some y' →
        y' ∉ H ∧ y ≤ y' ∧ (y ∈ H → y < y')) ∧
      ((nxtdex A c = none ↔ ∀ z ∈ A, z ≤ c) ∧ (prvdex A c = none ↔ ∀ z ∈ A, c ≤ z)) := by
  intro A H c
  refine ⟨nxtdex_eq_some_iff A c, prvdex_eq_some_iff A c, ?_, ?_, ?_⟩
  · intro x y hxA hyA
    rw [nxtdex_eq_some_iff, prvdex_eq_some_iff]
    constructor
    · intro ⟨_, hxy, hMin⟩
      refine ⟨hxA, hxy, ?_⟩
      intro z hzA hzy
      by_contra hNotLe
      have hxz : x < z := by omega
      have hyLeZ := hMin z hzA hxz
      omega
    · intro ⟨_, hxy, hMax⟩
      refine ⟨hyA, hxy, ?_⟩
      intro z hzA hxz
      by_contra hNotLe
      have hzy : z < y := by omega
      have hzLeX := hMax z hzA hzy
      omega
  · intro y y' hN hN'
    rcases (nxtdex_eq_some_iff A c y).mp hN with ⟨_, _, hMinA⟩
    rcases (nxtdex_eq_some_iff (A \ H) c y').mp hN' with ⟨hy'Sdiff, hcy', _⟩
    rcases Finset.mem_sdiff.mp hy'Sdiff with ⟨hy'A, hy'NotH⟩
    have hyLe : y ≤ y' := hMinA y' hy'A hcy'
    refine ⟨hy'NotH, hyLe, ?_⟩
    intro hyH
    have hNe : y ≠ y' := fun hEq => hy'NotH (hEq ▸ hyH)
    omega
  · refine ⟨?_, ?_⟩
    · unfold nxtdex
      split_ifs with h
      · constructor
        · intro hEq; cases hEq
        · intro hAll
          rcases h with ⟨z, hz⟩
          rcases Finset.mem_filter.mp hz with ⟨hzA, hcz⟩
          have := hAll z hzA
          omega
      · constructor
        · intro _ z hzA
          by_contra hNotLe
          exact h ⟨z, Finset.mem_filter.mpr ⟨hzA, by omega⟩⟩
        · intro _; rfl
    · unfold prvdex
      split_ifs with h
      · constructor
        · intro hEq; cases hEq
        · intro hAll
          rcases h with ⟨z, hz⟩
          rcases Finset.mem_filter.mp hz with ⟨hzA, hzc⟩
          have := hAll z hzA
          omega
      · constructor
        · intro _ z hzA
          by_contra hNotLe
          exact h ⟨z, Finset.mem_filter.mpr ⟨hzA, by omega⟩⟩
        · intro _; rfl


/-! ## Section 3: Zero-Move Runtime Subtree Grafting Commutativity -/

/-- Two structure-code prefixes are incomparable when neither is a prefix of the other. -/
def Incomparable (p1 p2 : List ℕ) : Prop :=
  ¬ prefixOf p1 p2 ∧ ¬ prefixOf p2 p1

/-- Subtree range predicate `code(p) ≤ c < subtreeUpper(p)`. -/
def inSubtreeRange (B L : ℕ) (p : List ℕ) (c : ℕ) : Prop :=
  structureCode B L p ≤ c ∧ c < subtreeUpper B L p

/-- Code image of an inserted subtree path set `I` grafted under target prefix `target`. -/
def graftImages (B L : ℕ) (target : List ℕ) (I : Finset (List ℕ)) : Finset ℕ :=
  I.image (fun q => structureCode B L (target ++ q))

/-- Pure zero-move grafting (union of newly coded grafted entries into `base`). -/
def graftUnion (B L : ℕ) (base : Finset ℕ) (target : List ℕ) (I : Finset (List ℕ)) : Finset ℕ :=
  base ∪ graftImages B L target I

/-- Release-and-replace zero-move grafting (Potter §5.11): releases old range under `target`, then grafts `I`. -/
def replaceSubtree (B L : ℕ) (base : Finset ℕ) (target : List ℕ) (I : Finset (List ℕ)) : Finset ℕ :=
  (base.filter (fun c => ¬ (structureCode B L target ≤ c ∧ c < subtreeUpper B L target))) ∪
    graftImages B L target I

private theorem incomparable_ranges_disjoint {B L : ℕ} (hB : 2 ≤ B)
    {p1 p2 : List ℕ} (hp1 : ValidPath B L p1) (hp2 : ValidPath B L p2)
    (hInc : Incomparable p1 p2) :
    ∀ c : ℕ, ¬ (inSubtreeRange B L p1 c ∧ inSubtreeRange B L p2 c) := by
  have h12 : ¬ (structureCode B L p1 ≤ structureCode B L p2 ∧
                structureCode B L p2 < subtreeUpper B L p1) := by
    intro h
    exact hInc.1 ((encodeAt_range_iff_prefix hB p1 p2 L hp1 hp2).mpr h)
  have h21 : ¬ (structureCode B L p2 ≤ structureCode B L p1 ∧
                structureCode B L p1 < subtreeUpper B L p2) := by
    intro h
    exact hInc.2 ((encodeAt_range_iff_prefix hB p2 p1 L hp2 hp1).mpr h)
  intro c ⟨hc1, hc2⟩
  unfold inSubtreeRange at hc1 hc2
  by_cases hOrd : structureCode B L p1 ≤ structureCode B L p2
  · exact h12 ⟨hOrd, lt_of_le_of_lt hc2.1 hc1.2⟩
  · exact h21 ⟨by omega, lt_of_le_of_lt hc1.1 hc2.2⟩

/-- **Headline Theorem 3 (`thm_htok_zero_move_grafting_commutativity`):**
    For EVERY radix `B ≥ 2`, width `L`, base code table `base : Finset ℕ`, incomparable valid
    prefixes `p1, p2`, and valid relative subtree path sets `I1, I2` fitting within depth `L`:
    1. **Disjoint subtree ranges:** no code `c` lies inside both `[code(p1), upper(p1))` and
       `[code(p2), upper(p2))`.
    2. **Grafted containment and strict disjointness:** every grafted code of `I1` lies inside
       `p1`'s range, and `graftImages B L p1 I1` is strictly disjoint from `graftImages B L p2 I2`.
    3. **Pure zero-move grafting commutativity:**
       `graftUnion (graftUnion base p1 I1) p2 I2 = graftUnion (graftUnion base p2 I2) p1 I1`.
    4. **Release-and-replace zero-move grafting commutativity (Potter §5.11):**
       `replaceSubtree (replaceSubtree base p1 I1) p2 I2 = replaceSubtree (replaceSubtree base p2 I2) p1 I1`.
    5. **Zero-collision grafted cardinality:** `(graftImages B L p1 I1).card = I1.card`. -/
theorem thm_htok_zero_move_grafting_commutativity :
    ∀ (B L : ℕ), 2 ≤ B →
      ∀ (base : Finset ℕ) (p1 p2 : List ℕ) (I1 I2 : Finset (List ℕ)),
        ValidPath B L p1 → ValidPath B L p2 → Incomparable p1 p2 →
        (∀ q ∈ I1, ValidPath B (L - p1.length) q) →
        (∀ q ∈ I2, ValidPath B (L - p2.length) q) →
        (∀ c : ℕ, ¬ (inSubtreeRange B L p1 c ∧ inSubtreeRange B L p2 c)) ∧
        ((∀ c ∈ graftImages B L p1 I1, inSubtreeRange B L p1 c) ∧
         Disjoint (graftImages B L p1 I1) (graftImages B L p2 I2)) ∧
        (graftUnion B L (graftUnion B L base p1 I1) p2 I2 =
         graftUnion B L (graftUnion B L base p2 I2) p1 I1) ∧
        (replaceSubtree B L (replaceSubtree B L base p1 I1) p2 I2 =
         replaceSubtree B L (replaceSubtree B L base p2 I2) p1 I1) ∧
        (graftImages B L p1 I1).card = I1.card := by
  intro B L hB base p1 p2 I1 I2 hp1 hp2 hInc hI1 hI2
  have hDisjRange := incomparable_ranges_disjoint hB hp1 hp2 hInc
  have hIn1 : ∀ c ∈ graftImages B L p1 I1, inSubtreeRange B L p1 c := by
    intro c hc
    rcases Finset.mem_image.mp hc with ⟨q, hq, rfl⟩
    have hqV := hI1 q hq
    have hExtV : ValidPath B L (p1 ++ q) :=
      validPath_append (by have := hp1.1; have := hqV.1; omega) hp1.2 hqV.2
    exact (encodeAt_range_iff_prefix hB p1 (p1 ++ q) L hp1 hExtV).mp ⟨q, rfl⟩
  have hIn2 : ∀ c ∈ graftImages B L p2 I2, inSubtreeRange B L p2 c := by
    intro c hc
    rcases Finset.mem_image.mp hc with ⟨q, hq, rfl⟩
    have hqV := hI2 q hq
    have hExtV : ValidPath B L (p2 ++ q) :=
      validPath_append (by have := hp2.1; have := hqV.1; omega) hp2.2 hqV.2
    exact (encodeAt_range_iff_prefix hB p2 (p2 ++ q) L hp2 hExtV).mp ⟨q, rfl⟩
  have hDisjImg : Disjoint (graftImages B L p1 I1) (graftImages B L p2 I2) := by
    rw [Finset.disjoint_left]
    intro c hc1 hc2
    exact hDisjRange c ⟨hIn1 c hc1, hIn2 c hc2⟩
  refine ⟨hDisjRange, ⟨hIn1, hDisjImg⟩, ?_, ?_, ?_⟩
  · unfold graftUnion
    ext c
    simp only [Finset.mem_union]
    constructor
    · intro h
      rcases h with (hB0 | h1) | h2
      · exact Or.inl (Or.inl hB0)
      · exact Or.inr h1
      · exact Or.inl (Or.inr h2)
    · intro h
      rcases h with (hB0 | h2) | h1
      · exact Or.inl (Or.inl hB0)
      · exact Or.inr h2
      · exact Or.inl (Or.inr h1)
  · unfold replaceSubtree
    ext c
    simp only [Finset.mem_union, Finset.mem_filter]
    constructor
    · intro h
      rcases h with ⟨hInner, hNotR2⟩ | hG2
      · rcases hInner with ⟨hcB, hNotR1⟩ | hG1
        · left; exact ⟨Or.inl ⟨hcB, hNotR2⟩, hNotR1⟩
        · right; exact hG1
      · left
        have hR2 : inSubtreeRange B L p2 c := hIn2 c hG2
        have hNotR1 : ¬ (structureCode B L p1 ≤ c ∧ c < subtreeUpper B L p1) := fun hR1 =>
          hDisjRange c ⟨hR1, hR2⟩
        exact ⟨Or.inr hG2, hNotR1⟩
    · intro h
      rcases h with ⟨hInner, hNotR1⟩ | hG1
      · rcases hInner with ⟨hcB, hNotR2⟩ | hG2
        · left; exact ⟨Or.inl ⟨hcB, hNotR1⟩, hNotR2⟩
        · right; exact hG2
      · left
        have hR1 : inSubtreeRange B L p1 c := hIn1 c hG1
        have hNotR2 : ¬ (structureCode B L p2 ≤ c ∧ c < subtreeUpper B L p2) := fun hR2 =>
          hDisjRange c ⟨hR1, hR2⟩
        exact ⟨Or.inr hG1, hNotR2⟩
  · unfold graftImages
    apply Finset.card_image_of_injOn
    intro q1 hq1 q2 hq2 hEq
    have hV1 : ValidPath B L (p1 ++ q1) :=
      validPath_append (by have := hp1.1; have := (hI1 q1 hq1).1; omega) hp1.2 (hI1 q1 hq1).2
    have hV2 : ValidPath B L (p1 ++ q2) :=
      validPath_append (by have := hp1.1; have := (hI1 q2 hq2).1; omega) hp1.2 (hI1 q2 hq2).2
    have hAppEq : p1 ++ q1 = p1 ++ q2 :=
      (thm_htok_potter_structure_code_range_containment B L hB).2.1 (p1 ++ q1) (p1 ++ q2) hV1 hV2 hEq
    exact append_left_cancel_nat p1 q1 q2 hAppEq


/-! ## Section 4: Exact 24-Cell 3-Bank 16-Cell Partition and 18 Downward Cusp Cones -/

/-- Exact 3-bank inscribed 16-cell partition of the 24 `D_4` roots in `d4RootOf` order:
    Bank 0 = `{0,1,2,3,20,21,22,23}`, Bank 1 = `{4,5,6,7,16,17,18,19}`, Bank 2 = `{8,9,10,11,12,13,14,15}`. -/
def bankOf (a : Fin 24) : Fin 3 :=
  if a.val ≤ 3 ∨ 20 ≤ a.val then ⟨0, by decide⟩
  else if (4 ≤ a.val ∧ a.val ≤ 7) ∨ (16 ≤ a.val ∧ a.val ≤ 19) then ⟨1, by decide⟩
  else ⟨2, by decide⟩

/-- The 8-slot 16-cell bank `k ∈ Fin 3` inside the 24-cell dock. -/
def bankSlots (k : Fin 3) : Finset (Fin 24) :=
  Finset.univ.filter (fun a => bankOf a = k)

/-- The 18 downward cusp cones `S \ L` at depth 1 of `{3,4,3,4}` (`isLayerFacet a = false`). -/
def downwardCones : Finset (Fin 24) :=
  Finset.univ.filter (fun a => Vibe.isLayerFacet a = false)

/-- The 6 downward cusp cones belonging to 16-cell bank `k ∈ Fin 3`. -/
def bankDownwardCones (k : Fin 3) : Finset (Fin 24) :=
  downwardCones.filter (fun a => bankOf a = k)

/-- The 2 cusp-layer facets belonging to 16-cell bank `k ∈ Fin 3`. -/
def bankLayerFacets (k : Fin 3) : Finset (Fin 24) :=
  Finset.univ.filter (fun a => Vibe.isLayerFacet a = true ∧ bankOf a = k)

/-- Unordered commuting pairs `(a, b)` with `a < b` inside the 18 downward cusp cones `S \ L`. -/
def downwardCommutingPairs : Finset (Fin 24 × Fin 24) :=
  (downwardCones ×ˢ downwardCones).filter (fun p => p.1.val < p.2.val ∧ Vibe.adj24 p.1 p.2 = true)

/-- Cross-bank unordered commuting pairs inside `S \ L` (`bankOf a ≠ bankOf b`). -/
def downwardCrossBankCommutingPairs : Finset (Fin 24 × Fin 24) :=
  downwardCommutingPairs.filter (fun p => bankOf p.1 ≠ bankOf p.2)

/-- Intra-bank unordered commuting pairs inside `S \ L` (`bankOf a = bankOf b`). -/
def downwardIntraBankCommutingPairs : Finset (Fin 24 × Fin 24) :=
  downwardCommutingPairs.filter (fun p => bankOf p.1 = bankOf p.2)

/-- **Headline Theorem 4 (`thm_htok_three_bank_24cell_partition_and_18_cones`):**
    Bridged directly to `Vibe.CuspGrowth` (`d4RootOf`, `dot4`, `adj24`, `isLayerFacet`, `cuspShell`):
    1. Exact `24 = 8 + 8 + 8` pairwise disjoint partition of `Fin 24` into `bankSlots 0, 1, 2`.
    2. Exact 16-cell (orthoplex) and `Γ_24`-independent-set geometry: distinct roots in the same
       bank have `dot4 ∈ {0, -2}` and `adj24 a b = false` (zero intra-bank commutation edges),
       with exactly `1` antipodal partner (`dot4 = -2`) and `6` orthogonal partners (`dot4 = 0`).
    3. Exact `18 = 6 + 6 + 6` downward cusp-cone split (`downwardCones.card = 18 = Vibe.cuspShell 1`)
       and `6 = 2 + 2 + 2` cusp-layer split across the 3 banks.
    4. Exact downward commutation decomposition: `downwardCones` contains exactly `60` cross-bank
       commuting pairs versus `0` intra-bank commuting pairs, and the three bank generator sets
       `bankDownwardCones k` are pairwise disjoint with `0` intra-bank commutations, so bank-restricted
       downward words from distinct banks have disjoint generator supports and cannot collide via
       cross-bank commutation squares.
    5. Exact MASC collision-free stream partition: for ANY stream count `K` and ANY cone assignment
       `assign : Fin 24 → Fin K`, the assigned cone fibers are pairwise disjoint and sum to `18`. -/
theorem thm_htok_three_bank_24cell_partition_and_18_cones :
    (∀ k : Fin 3, (bankSlots k).card = 8) ∧
    (∀ k1 k2 : Fin 3, k1 ≠ k2 → Disjoint (bankSlots k1) (bankSlots k2)) ∧
    (bankSlots ⟨0, by decide⟩ ∪ bankSlots ⟨1, by decide⟩ ∪ bankSlots ⟨2, by decide⟩ = Finset.univ) ∧
    (∀ k : Fin 3, ∀ a b : Fin 24, a ∈ bankSlots k → b ∈ bankSlots k → a ≠ b →
      (Vibe.dot4 (Vibe.d4RootOf a) (Vibe.d4RootOf b) = 0 ∨
       Vibe.dot4 (Vibe.d4RootOf a) (Vibe.d4RootOf b) = -2) ∧
      Vibe.adj24 a b = false) ∧
    (∀ k : Fin 3, ∀ a : Fin 24, a ∈ bankSlots k →
      ((bankSlots k).filter (fun b => Vibe.dot4 (Vibe.d4RootOf a) (Vibe.d4RootOf b) = -2)).card = 1 ∧
      ((bankSlots k).filter (fun b => Vibe.dot4 (Vibe.d4RootOf a) (Vibe.d4RootOf b) = 0)).card = 6) ∧
    (downwardCones.card = 18 ∧
     Vibe.cuspShell 1 = 18 ∧
     ∀ k : Fin 3, (bankDownwardCones k).card = 6 ∧ (bankLayerFacets k).card = 2) ∧
    (downwardCommutingPairs.card = 60 ∧
     downwardCrossBankCommutingPairs.card = 60 ∧
     downwardIntraBankCommutingPairs.card = 0 ∧
     (∀ k1 k2 : Fin 3, k1 ≠ k2 → Disjoint (bankDownwardCones k1) (bankDownwardCones k2)) ∧
     (∀ (k1 k2 : Fin 3) (w1 w2 : List (Fin 24)),
       k1 ≠ k2 →
       (∀ g ∈ w1, g ∈ bankDownwardCones k1) →
       (∀ g ∈ w2, g ∈ bankDownwardCones k2) →
       (∀ g : Fin 24, g ∈ w1 → g ∉ w2) ∧ (w1 ≠ [] → w1 ≠ w2))) ∧
    (∀ (K : ℕ) (assign : Fin 24 → Fin K),
      (∀ j1 j2 : Fin K, j1 ≠ j2 →
        Disjoint (downwardCones.filter (fun a => assign a = j1))
                 (downwardCones.filter (fun a => assign a = j2))) ∧
      (∑ j : Fin K, (downwardCones.filter (fun a => assign a = j)).card = 18)) := by
  have hBankCards : ∀ k : Fin 3, (bankSlots k).card = 8 := by decide
  have hCard18 : downwardCones.card = 18 := by decide
  have hSplit : ∀ k : Fin 3, (bankDownwardCones k).card = 6 ∧ (bankLayerFacets k).card = 2 := by
    decide
  have hCommTotal : downwardCommutingPairs.card = 60 := by decide
  have hCommCross : downwardCrossBankCommutingPairs.card = 60 := by decide
  have hCommIntra : downwardIntraBankCommutingPairs.card = 0 := by decide
  have hOrthRaw :
      ∀ (k : Fin 3) (a b : Fin 24), bankOf a = k → bankOf b = k → a ≠ b →
        (Vibe.dot4 (Vibe.d4RootOf a) (Vibe.d4RootOf b) = 0 ∨
         Vibe.dot4 (Vibe.d4RootOf a) (Vibe.d4RootOf b) = -2) ∧
        Vibe.adj24 a b = false := by
    decide
  have hCountsRaw :
      ∀ (k : Fin 3) (a : Fin 24), bankOf a = k →
        ((bankSlots k).filter (fun b => Vibe.dot4 (Vibe.d4RootOf a) (Vibe.d4RootOf b) = -2)).card = 1 ∧
        ((bankSlots k).filter (fun b => Vibe.dot4 (Vibe.d4RootOf a) (Vibe.d4RootOf b) = 0)).card = 6 := by
    decide
  have hBankDownDisj :
      ∀ k1 k2 : Fin 3, k1 ≠ k2 → Disjoint (bankDownwardCones k1) (bankDownwardCones k2) := by
    intro k1 k2 hne
    rw [Finset.disjoint_left]
    intro a ha1 ha2
    have h1 := (Finset.mem_filter.mp ha1).2
    have h2 := (Finset.mem_filter.mp ha2).2
    exact hne (h1.symm.trans h2)
  refine ⟨hBankCards, ?_, ?_, ?_, ?_, ⟨hCard18, Vibe.thm_foata_exact_initial_values.2.1.2.1, hSplit⟩, ?_, ?_⟩
  · intro k1 k2 hne
    rw [Finset.disjoint_left]
    intro a ha1 ha2
    have h1 := (Finset.mem_filter.mp ha1).2
    have h2 := (Finset.mem_filter.mp ha2).2
    exact hne (h1.symm.trans h2)
  · ext a
    simp only [bankSlots, Finset.mem_union, Finset.mem_filter, Finset.mem_univ, true_and]
    constructor
    · intro _; trivial
    · intro _
      have hLt := (bankOf a).isLt
      by_cases h0 : (bankOf a).val = 0
      · left; left; exact Fin.ext h0
      · by_cases h1 : (bankOf a).val = 1
        · left; right; exact Fin.ext h1
        · right; apply Fin.ext; dsimp; omega
  · intro k a b ha hb hne
    exact hOrthRaw k a b (Finset.mem_filter.mp ha).2 (Finset.mem_filter.mp hb).2 hne
  · intro k a ha
    exact hCountsRaw k a (Finset.mem_filter.mp ha).2
  · refine ⟨hCommTotal, hCommCross, hCommIntra, hBankDownDisj, ?_⟩
    intro k1 k2 w1 w2 hne hw1 hw2
    have hSuppDisj : ∀ g : Fin 24, g ∈ w1 → g ∉ w2 := by
      intro g hg1 hg2
      exact Finset.disjoint_left.mp (hBankDownDisj k1 k2 hne) (hw1 g hg1) (hw2 g hg2)
    refine ⟨hSuppDisj, ?_⟩
    intro hne1 hEq
    cases w1 with
    | nil => exact hne1 rfl
    | cons g gs =>
        have hg1 : g ∈ g :: gs := List.mem_cons_self
        have hg2 : g ∈ w2 := hEq ▸ hg1
        exact hSuppDisj g hg1 hg2
  · intro K assign
    refine ⟨?_, ?_⟩
    · intro j1 j2 hne
      rw [Finset.disjoint_left]
      intro a ha1 ha2
      have h1 := (Finset.mem_filter.mp ha1).2
      have h2 := (Finset.mem_filter.mp ha2).2
      exact hne (h1.symm.trans h2)
    · have hSum :
          (∑ j ∈ (Finset.univ : Finset (Fin K)),
            (downwardCones.filter (fun a => assign a = j)).card) = downwardCones.card :=
        (Finset.card_eq_sum_card_fiberwise (fun _ _ => Finset.mem_univ _)).symm
      rw [hSum, hCard18]


/-! ## Section 5: Universal-Cover DAG Replication vs Minimal-Code Cardinality Bound -/

/-- All root-to-`v` universal-cover paths inside `P` terminating at concept `v`. -/
def pathsTo {α β : Type} [DecidableEq α] (P : Finset β) (endpoint : β → α) (v : α) : Finset β :=
  P.filter (fun p => endpoint p = v)

/-- Vertex set `V_d = {0, 1, ..., 3 d}` of the `d`-stage diamond chain (`|V_d| = 3 d + 1`). -/
def diamondVertices (d : ℕ) : Finset ℕ :=
  Finset.range (3 * d + 1)

/-- All directed source-to-sink paths in the `d`-stage diamond chain (stored endpoint-first so
    `headD 0` is the terminal vertex and every step traverses `3 s -> {3 s + 1, 3 s + 2} -> 3 s + 3`). -/
def diamondSinkPaths : ℕ → Finset (List ℕ)
  | 0 => {[0]}
  | d + 1 =>
      (diamondSinkPaths d).image (fun p => (3 * d + 3) :: (3 * d + 1) :: p) ∪
      (diamondSinkPaths d).image (fun p => (3 * d + 3) :: (3 * d + 2) :: p)

/-- All directed root-to-node paths `P_d` in the universal cover of the `d`-stage diamond chain. -/
def diamondAllPaths : ℕ → Finset (List ℕ)
  | 0 => {[0]}
  | d + 1 =>
      diamondAllPaths d ∪
      (diamondSinkPaths d).image (fun p => (3 * d + 1) :: p) ∪
      (diamondSinkPaths d).image (fun p => (3 * d + 2) :: p) ∪
      diamondSinkPaths (d + 1)

/-- Terminal vertex projection of an endpoint-first diamond-chain path. -/
def diamondEndpoint (p : List ℕ) : ℕ :=
  p.headD 0

private theorem diamondSinkPaths_endpoint :
    ∀ (d : ℕ) (p : List ℕ), p ∈ diamondSinkPaths d → diamondEndpoint p = 3 * d
  | 0, p, hp => by
      simp only [diamondSinkPaths, Finset.mem_singleton] at hp
      subst hp
      rfl
  | d + 1, p, hp => by
      simp only [diamondSinkPaths, Finset.mem_union, Finset.mem_image] at hp
      rcases hp with ⟨q, _, rfl⟩ | ⟨q, _, rfl⟩
      · simp only [diamondEndpoint, List.headD_cons]; omega
      · simp only [diamondEndpoint, List.headD_cons]; omega

private theorem diamondSinkPaths_card :
    ∀ d : ℕ, (diamondSinkPaths d).card = 2 ^ d
  | 0 => by simp [diamondSinkPaths]
  | d + 1 => by
      have hDisj :
          Disjoint
            ((diamondSinkPaths d).image (fun p => (3 * d + 3) :: (3 * d + 1) :: p))
            ((diamondSinkPaths d).image (fun p => (3 * d + 3) :: (3 * d + 2) :: p)) := by
        rw [Finset.disjoint_left]
        intro x hx1 hx2
        rcases Finset.mem_image.mp hx1 with ⟨p1, _, rfl⟩
        rcases Finset.mem_image.mp hx2 with ⟨p2, _, hEq⟩
        simp only [List.cons.injEq] at hEq
        omega
      have hInj1 : Function.Injective (fun p : List ℕ => (3 * d + 3) :: (3 * d + 1) :: p) := by
        intro p1 p2 hEq
        simp only [List.cons.injEq] at hEq
        exact hEq.2.2
      have hInj2 : Function.Injective (fun p : List ℕ => (3 * d + 3) :: (3 * d + 2) :: p) := by
        intro p1 p2 hEq
        simp only [List.cons.injEq] at hEq
        exact hEq.2.2
      simp only [diamondSinkPaths]
      rw [Finset.card_union_of_disjoint hDisj,
          Finset.card_image_of_injective _ hInj1,
          Finset.card_image_of_injective _ hInj2,
          diamondSinkPaths_card d, Nat.pow_succ]
      ring

private theorem diamondSinkPaths_nonempty (d : ℕ) : (diamondSinkPaths d).Nonempty := by
  apply Finset.card_pos.mp
  rw [diamondSinkPaths_card d]
  exact Nat.pow_pos (by decide)

private theorem diamondAllPaths_endpoint_le :
    ∀ (d : ℕ) (p : List ℕ), p ∈ diamondAllPaths d → diamondEndpoint p ≤ 3 * d
  | 0, p, hp => by
      simp only [diamondAllPaths, Finset.mem_singleton] at hp
      subst hp
      decide
  | d + 1, p, hp => by
      simp only [diamondAllPaths, Finset.mem_union, Finset.mem_image] at hp
      rcases hp with ((hpPrev | ⟨q, _, rfl⟩) | ⟨q, _, rfl⟩) | hpSink
      · have hPrev := diamondAllPaths_endpoint_le d p hpPrev
        omega
      · simp only [diamondEndpoint, List.headD_cons]; omega
      · simp only [diamondEndpoint, List.headD_cons]; omega
      · have hS := diamondSinkPaths_endpoint (d + 1) p hpSink
        omega

private theorem diamondAllPaths_surj :
    ∀ (d v : ℕ), v ∈ diamondVertices d → ∃ p ∈ diamondAllPaths d, diamondEndpoint p = v
  | 0, v, hv => by
      simp only [diamondVertices, Finset.mem_range] at hv
      have hv0 : v = 0 := by omega
      subst hv0
      exact ⟨[0], by simp [diamondAllPaths], rfl⟩
  | d + 1, v, hv => by
      simp only [diamondVertices, Finset.mem_range] at hv
      by_cases hLe : v ≤ 3 * d
      · rcases diamondAllPaths_surj d v (by simp only [diamondVertices, Finset.mem_range]; omega) with
          ⟨p, hp, hEnd⟩
        exact ⟨p, Finset.mem_union_left _ (Finset.mem_union_left _ (Finset.mem_union_left _ hp)), hEnd⟩
      · rcases diamondSinkPaths_nonempty d with ⟨q, hq⟩
        by_cases h1 : v = 3 * d + 1
        · subst h1
          refine ⟨(3 * d + 1) :: q, ?_, rfl⟩
          exact Finset.mem_union_left _ (Finset.mem_union_left _
            (Finset.mem_union_right _ (Finset.mem_image_of_mem _ hq)))
        · by_cases h2 : v = 3 * d + 2
          · subst h2
            refine ⟨(3 * d + 2) :: q, ?_, rfl⟩
            exact Finset.mem_union_left _
              (Finset.mem_union_right _ (Finset.mem_image_of_mem _ hq))
          · have h3 : v = 3 * d + 3 := by omega
            subst h3
            rcases diamondSinkPaths_nonempty (d + 1) with ⟨s, hs⟩
            exact ⟨s, Finset.mem_union_right _ hs, by
              have := diamondSinkPaths_endpoint (d + 1) s hs
              omega⟩

private theorem diamondAllPaths_sink_fiber :
    ∀ d : ℕ, pathsTo (diamondAllPaths d) diamondEndpoint (3 * d) = diamondSinkPaths d
  | 0 => by
      ext p
      simp only [pathsTo, Finset.mem_filter, diamondAllPaths, diamondSinkPaths, Finset.mem_singleton]
      exact ⟨fun h => h.1, fun hp => ⟨hp, hp ▸ rfl⟩⟩
  | d + 1 => by
      ext p
      simp only [pathsTo, Finset.mem_filter, diamondAllPaths, Finset.mem_union, Finset.mem_image]
      constructor
      · intro ⟨hpMem, hpEnd⟩
        rcases hpMem with ((hpPrev | ⟨q, _, rfl⟩) | ⟨q, _, rfl⟩) | hpSink
        · have := diamondAllPaths_endpoint_le d p hpPrev; omega
        · simp only [diamondEndpoint, List.headD_cons] at hpEnd; omega
        · simp only [diamondEndpoint, List.headD_cons] at hpEnd; omega
        · exact hpSink
      · intro hpSink
        exact ⟨Or.inr hpSink, diamondSinkPaths_endpoint (d + 1) p hpSink⟩

private theorem diamondAllPaths_card :
    ∀ d : ℕ, (diamondAllPaths d).card = 4 * 2 ^ d - 3
  | 0 => by decide
  | d + 1 => by
      let S0 := diamondAllPaths d
      let S1 := (diamondSinkPaths d).image (fun p => (3 * d + 1) :: p)
      let S2 := (diamondSinkPaths d).image (fun p => (3 * d + 2) :: p)
      let S3 := diamondSinkPaths (d + 1)
      have hDisj01 : Disjoint S0 S1 := by
        rw [Finset.disjoint_left]
        intro p hp0 hp1
        have hLe := diamondAllPaths_endpoint_le d p hp0
        rcases Finset.mem_image.mp hp1 with ⟨_, _, rfl⟩
        simp only [diamondEndpoint, List.headD_cons] at hLe
        omega
      have hDisj01_2 : Disjoint (S0 ∪ S1) S2 := by
        rw [Finset.disjoint_left]
        intro p hp01 hp2
        rcases Finset.mem_image.mp hp2 with ⟨_, _, rfl⟩
        rcases Finset.mem_union.mp hp01 with hp0 | hp1
        · have hLe := diamondAllPaths_endpoint_le d _ hp0
          simp only [diamondEndpoint, List.headD_cons] at hLe
          omega
        · rcases Finset.mem_image.mp hp1 with ⟨_, _, hEq⟩
          simp only [List.cons.injEq] at hEq
          omega
      have hDisj012_3 : Disjoint (S0 ∪ S1 ∪ S2) S3 := by
        rw [Finset.disjoint_left]
        intro p hp012 hp3
        have hEnd3 := diamondSinkPaths_endpoint (d + 1) p hp3
        rcases Finset.mem_union.mp hp012 with hp01 | hp2
        · rcases Finset.mem_union.mp hp01 with hp0 | hp1
          · have hLe := diamondAllPaths_endpoint_le d p hp0; omega
          · rcases Finset.mem_image.mp hp1 with ⟨_, _, rfl⟩
            simp only [diamondEndpoint, List.headD_cons] at hEnd3; omega
        · rcases Finset.mem_image.mp hp2 with ⟨_, _, rfl⟩
          simp only [diamondEndpoint, List.headD_cons] at hEnd3; omega
      have hInj1 : Function.Injective (fun p : List ℕ => (3 * d + 1) :: p) := by
        intro a b hEq; exact (List.cons.injEq _ _ _ _).mp hEq |>.2
      have hInj2 : Function.Injective (fun p : List ℕ => (3 * d + 2) :: p) := by
        intro a b hEq; exact (List.cons.injEq _ _ _ _).mp hEq |>.2
      change (S0 ∪ S1 ∪ S2 ∪ S3).card = 4 * 2 ^ (d + 1) - 3
      rw [Finset.card_union_of_disjoint hDisj012_3,
          Finset.card_union_of_disjoint hDisj01_2,
          Finset.card_union_of_disjoint hDisj01]
      have hC0 : S0.card = 4 * 2 ^ d - 3 := diamondAllPaths_card d
      have hC1 : S1.card = 2 ^ d := by
        rw [Finset.card_image_of_injective _ hInj1, diamondSinkPaths_card d]
      have hC2 : S2.card = 2 ^ d := by
        rw [Finset.card_image_of_injective _ hInj2, diamondSinkPaths_card d]
      have hC3 : S3.card = 2 ^ (d + 1) := diamondSinkPaths_card (d + 1)
      have hPow : 2 ^ (d + 1) = 2 * 2 ^ d := by rw [Nat.pow_succ]; ring
      have hPos : 1 ≤ 2 ^ d := Nat.one_le_pow d 2 (by decide)
      rw [hC0, hC1, hC2, hC3, hPow]
      omega

private theorem diamond_total_exceeds_vertices (d : ℕ) (hd : 1 ≤ d) :
    3 * d + 1 < 4 * 2 ^ d - 3 := by
  induction d with
  | zero => omega
  | succ k ih =>
      cases k with
      | zero => decide
      | succ m =>
          have hih := ih (by omega)
          have hPow : 2 ^ (m + 1 + 1) = 2 * 2 ^ (m + 1) := by rw [Nat.pow_succ]; ring
          have hGe : 4 * 2 ^ (m + 1) ≥ 8 := by
            have h1 : 2 ^ (m + 1) ≥ 2 := by
              rw [Nat.pow_succ]
              have := Nat.one_le_pow m 2 (by decide)
              omega
            omega
          rw [hPow]
          omega

private theorem diamond_sink_exceeds_vertices (d : ℕ) (hd : 4 ≤ d) :
    3 * d + 1 < 2 ^ d := by
  have hShift : ∀ t : ℕ, 3 * (t + 4) + 1 < 2 ^ (t + 4) := by
    intro t
    induction t with
    | zero => decide
    | succ m ih =>
        have hPow : 2 ^ (m + 1 + 4) = 2 * 2 ^ (m + 4) := by
          rw [show m + 1 + 4 = (m + 4) + 1 by omega, Nat.pow_succ]
          ring
        rw [hPow]
        omega
  have hEq : d = (d - 4) + 4 := by omega
  rw [hEq]
  exact hShift (d - 4)

/-- **Headline Theorem 5 (`thm_htok_dag_universal_cover_vs_minimal_cardinality`):**
    Formalizes Potter §5.14's exact DAG replication vs minimal-code cardinality dichotomy:
    For EVERY finite concept set `V : Finset α`, finite universal-cover path set `P : Finset β`,
    and endpoint projection `endpoint : β → α` covering `V` (`∀ p ∈ P, endpoint p ∈ V` and
    `∀ v ∈ V, ∃ p ∈ P, endpoint p = v`):
    1. Exact path-sum identity: `P.card = ∑ v ∈ V, (pathsTo P endpoint v).card`.
    2. Universal cardinality lower bound: `V.card ≤ P.card` (`|minimal| = |V| ≤ |replicated|`).
    3. Exact diamond characterization: `V.card < P.card ↔ ∃ v ∈ V, 2 ≤ (pathsTo P endpoint v).card`.
    4. Exact replication overhead identity: `P.card - V.card = ∑ v ∈ V, ((pathsTo P endpoint v).card - 1)`.
    5. Constructive `d`-stage diamond-chain realization `(diamondVertices d, diamondAllPaths d, diamondEndpoint)`:
       covers `diamondVertices d`, satisfies `|V_d| = 3 * d + 1`, `sinkPaths(d) = 2 ^ d`, and
       `|P_d| = 4 * 2 ^ d - 3`, with strict separation `|V_d| < |P_d|` for all `d ≥ 1` and
       `|V_d| < sinkPaths(d)` for all `d ≥ 4`. -/
theorem thm_htok_dag_universal_cover_vs_minimal_cardinality :
    (∀ {α β : Type} [DecidableEq α] (V : Finset α) (P : Finset β) (endpoint : β → α),
      (∀ p ∈ P, endpoint p ∈ V) →
      (∀ v ∈ V, ∃ p ∈ P, endpoint p = v) →
      P.card = ∑ v ∈ V, (pathsTo P endpoint v).card ∧
      V.card ≤ P.card ∧
      (V.card < P.card ↔ ∃ v ∈ V, 2 ≤ (pathsTo P endpoint v).card) ∧
      P.card - V.card = ∑ v ∈ V, ((pathsTo P endpoint v).card - 1)) ∧
    (∀ d : ℕ,
      (∀ p ∈ diamondAllPaths d, diamondEndpoint p ∈ diamondVertices d) ∧
      (∀ v ∈ diamondVertices d, ∃ p ∈ diamondAllPaths d, diamondEndpoint p = v) ∧
      (diamondVertices d).card = 3 * d + 1 ∧
      (pathsTo (diamondAllPaths d) diamondEndpoint (3 * d)).card = 2 ^ d ∧
      (diamondAllPaths d).card = 4 * 2 ^ d - 3 ∧
      (1 ≤ d → (diamondVertices d).card < (diamondAllPaths d).card) ∧
      (4 ≤ d → (diamondVertices d).card < (pathsTo (diamondAllPaths d) diamondEndpoint (3 * d)).card)) := by
  refine ⟨?_, ?_⟩
  · intro α β _ V P endpoint hMaps hSurj
    have hSum : P.card = ∑ v ∈ V, (pathsTo P endpoint v).card :=
      Finset.card_eq_sum_card_fiberwise hMaps
    have hPos : ∀ v ∈ V, 1 ≤ (pathsTo P endpoint v).card := by
      intro v hv
      rcases hSurj v hv with ⟨p, hpP, hpEq⟩
      exact Finset.one_le_card.mpr ⟨p, Finset.mem_filter.mpr ⟨hpP, hpEq⟩⟩
    have hCardOnes : V.card = ∑ _v ∈ V, (1 : ℕ) := by
      rw [Finset.sum_const, smul_eq_mul, Nat.mul_one]
    have hLe : V.card ≤ P.card := by
      rw [hCardOnes, hSum]
      exact Finset.sum_le_sum hPos
    refine ⟨hSum, hLe, ?_, ?_⟩
    · constructor
      · intro hLt
        by_contra hNoDiam
        have hAllLe1 : ∀ v ∈ V, (pathsTo P endpoint v).card ≤ 1 := by
          intro v hv
          by_contra hGe2
          exact hNoDiam ⟨v, hv, by omega⟩
        have hP_le_V : P.card ≤ V.card := by
          rw [hSum, hCardOnes]
          exact Finset.sum_le_sum hAllLe1
        omega
      · intro ⟨v0, hv0, hGe2⟩
        rw [hCardOnes, hSum]
        exact Finset.sum_lt_sum hPos ⟨v0, hv0, by omega⟩
    · have hAdd :
          (∑ v ∈ V, ((pathsTo P endpoint v).card - 1)) + V.card = P.card := by
        rw [hCardOnes, hSum, ← Finset.sum_add_distrib]
        apply Finset.sum_congr rfl
        intro v hv
        have := hPos v hv
        omega
      omega
  · intro d
    have hVCard : (diamondVertices d).card = 3 * d + 1 := Finset.card_range (3 * d + 1)
    have hSinkCard : (pathsTo (diamondAllPaths d) diamondEndpoint (3 * d)).card = 2 ^ d := by
      rw [diamondAllPaths_sink_fiber d, diamondSinkPaths_card d]
    have hAllCard : (diamondAllPaths d).card = 4 * 2 ^ d - 3 := diamondAllPaths_card d
    refine ⟨?_, diamondAllPaths_surj d, hVCard, hSinkCard, hAllCard, ?_, ?_⟩
    · intro p hp
      simp only [diamondVertices, Finset.mem_range]
      have := diamondAllPaths_endpoint_le d p hp
      omega
    · intro hd1
      rw [hVCard, hAllCard]
      exact diamond_total_exceeds_vertices d hd1
    · intro hd4
      rw [hVCard, hSinkCard]
      exact diamond_sink_exceeds_vertices d hd4

end HyperbolicTreeOfKnowledge
end Vibe

end
