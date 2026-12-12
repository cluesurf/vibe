module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Fin.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Card
public import Mathlib.Data.Fintype.Pi
public import Mathlib.Data.Fintype.Pigeonhole
public import Mathlib.Data.Fintype.Prod
public import Mathlib.Data.Rat.Defs
public import Vibe.BulkHuskNavigation
public import Vibe.HyperbolicTreeOfKnowledge
public import Vibe.SpectralAndContours

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Experiential Coding and Wisdom Tree

Scope: Eight constructive theorems formalizing ternary seed expansion, 24-slot balanced-dipole
erasure coding, same-cusp parabolic word rigidity vs scalar arches, causal mechanism separation,
reversible write-uncompute provenance, symbol-relabeling equivariance, context-sensitive wisdom,
and physical persistence scope boundaries:
(1) `GF(3)^6 -> GF(3)^64` seed unfolder, power-of-2 inversion, minimum Hamming distance `>= 32` (`= 32`);
(2) 24-slot 3-bank balanced-dipole code: charge `0`, 100% single-bank recovery (`A,B,C`), sharp 2-bank
    impossibility (`81 < 729`), and exact minimum slot distance `>= 6` (`= 6`, disjoint radius-2 balls);
(3) continuum-`H^4` scalar arch (`4,6,8,10`) vs exact discrete `W(Gamma_24)` same-cusp parabolic word
    length `2R` (`10,66,394,2306`), causal light-cone bound (`60 > 6`), and Potter/diamond-DAG bridge;
(4) three-mechanism causal intervention separation (Shared History, Shared Record, Live Channel);
(5) reversible ternary write/uncompute bijection on `X x Fin 3` and 3-field provenance witness collision;
(6) `S_3` label-permutation equivariance on 64-event trajectories and external grounding necessity;
(7) two-cue context disambiguation (`1/2 -> 1`) and condition-sensitive wisdom dominance (`8 > 3, 2`);
(8) two-model classical-code vs bare-streaming persistence and causality scope boundary.

Does not prove: Phenomenal experience from classical codes (`AxiomE`), dynamical persistence under
bare unitary streaming without active stabilizers, empirical telepathy, or superluminal signaling.

Eight public headline theorems:
1. `Vibe.ExperientialCodingAndWisdomTree.thm_ecwt_six_trit_seed_expansion_invertible_and_distance_32`
2. `Vibe.ExperientialCodingAndWisdomTree.thm_ecwt_twenty_four_slot_dipole_code_charge_zero_bank_recovery_and_distance_6`
3. `Vibe.ExperientialCodingAndWisdomTree.thm_ecwt_parabolic_cusp_no_shortcut_vs_scalar_arch`
4. `Vibe.ExperientialCodingAndWisdomTree.thm_ecwt_three_mechanism_causal_intervention_separation`
5. `Vibe.ExperientialCodingAndWisdomTree.thm_ecwt_reversible_ternary_write_uncompute_and_provenance_separation`
6. `Vibe.ExperientialCodingAndWisdomTree.thm_ecwt_label_permutation_equivariance_and_grounding_necessity`
7. `Vibe.ExperientialCodingAndWisdomTree.thm_ecwt_two_cue_context_disambiguation_and_condition_sensitive_wisdom`
8. `Vibe.ExperientialCodingAndWisdomTree.thm_ecwt_classical_code_vs_physical_persistence_scope_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ExperientialCodingAndWisdomTree

/-! ## Section 1: Six-Trit Seed Expansion, Inversion, and Minimum Distance 32 -/

/-- Six-trit experiential seed over `GF(3)^6` (`3^6 = 729` seeds). -/
abbrev Seed6 := Fin 6 → Fin 3

/-- Binary bit `j` of 64-event index `i` (`0` or `1`). -/
def bitOf (i : Fin 64) (j : Fin 6) : ℕ :=
  (i.val / 2 ^ j.val) % 2

/-- Linear `GF(3)^6 -> GF(3)^64` seed expansion evaluating `(sum_j bit(i, j) * s_j) mod 3`. -/
def evalSeed (s : Seed6) (i : Fin 64) : Fin 3 :=
  ⟨(∑ j : Fin 6, bitOf i j * (s j).val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Power-of-two probe index `2^k` inside `Fin 64`. -/
def pow2Fin64 (k : Fin 6) : Fin 64 :=
  ⟨2 ^ k.val, by fin_cases k <;> decide⟩

/-- Exact coordinate recovery reading the six power-of-two positions of a 64-event trajectory. -/
def recoverSeed (seq : Fin 64 → Fin 3) (k : Fin 6) : Fin 3 :=
  seq (pow2Fin64 k)

/-- Hamming distance between two 64-event ternary trajectories. -/
def hammingDist64 (u v : Fin 64 → Fin 3) : ℕ :=
  (Finset.univ.filter (fun i : Fin 64 => u i ≠ v i)).card

/-- All-zero seed `(0, 0, 0, 0, 0, 0)`. -/
def seedZero : Seed6 :=
  fun _ => 0

/-- First unit seed `(1, 0, 0, 0, 0, 0)`. -/
def seedUnit0 : Seed6 :=
  fun j => if j = 0 then 1 else 0

/-- Insert a `0` bit at position `k` of a 5-bit index `m : Fin 32`, producing an index in `Fin 64`. -/
def insertZeroBit (k : Fin 6) (m : Fin 32) : Fin 64 :=
  ⟨(m.val / 2 ^ k.val) * 2 ^ (k.val + 1) + m.val % 2 ^ k.val, by
    fin_cases k <;> (dsimp only; omega)⟩

/-- Insert a `1` bit at position `k` of a 5-bit index `m : Fin 32`, producing an index in `Fin 64`. -/
def setOneBit (k : Fin 6) (m : Fin 32) : Fin 64 :=
  ⟨(insertZeroBit k m).val + 2 ^ k.val, by
    fin_cases k <;> (unfold insertZeroBit; dsimp only; omega)⟩

/-- Delete bit `k` from `i : Fin 64`, recovering the 5-bit index in `Fin 32`. -/
def stripBit (k : Fin 6) (i : Fin 64) : Fin 32 :=
  ⟨(i.val / 2 ^ (k.val + 1)) * 2 ^ k.val + i.val % 2 ^ k.val, by
    fin_cases k <;> (dsimp only; omega)⟩

private theorem bitOf_pow2 (k j : Fin 6) :
    bitOf (pow2Fin64 k) j = if j = k then 1 else 0 := by
  decide +revert

private theorem evalSeed_pow2 (s : Seed6) (k : Fin 6) :
    evalSeed s (pow2Fin64 k) = s k := by
  apply Fin.ext
  unfold evalSeed
  dsimp only
  have hsum : (∑ j : Fin 6, bitOf (pow2Fin64 k) j * (s j).val) = (s k).val := by
    calc (∑ j : Fin 6, bitOf (pow2Fin64 k) j * (s j).val)
        = ∑ j : Fin 6, (if j = k then 1 else 0) * (s j).val := by
            refine Finset.sum_congr rfl fun j _ => ?_
            rw [bitOf_pow2]
      _ = ∑ j : Fin 6, if j = k then (s j).val else 0 := by
            refine Finset.sum_congr rfl fun j _ => ?_
            by_cases hjk : j = k <;> simp [hjk]
      _ = (s k).val := by simp
  rw [hsum]
  exact Nat.mod_eq_of_lt (s k).isLt

private theorem evalSeed_injective : Function.Injective evalSeed := by
  intro s1 s2 hEq
  funext k
  have h1 := evalSeed_pow2 s1 k
  have h2 := evalSeed_pow2 s2 k
  rw [← h1, ← h2, hEq]

private theorem exists_diff_coord (s1 s2 : Seed6) (hne : s1 ≠ s2) :
    ∃ k : Fin 6, s1 k ≠ s2 k := by
  by_cases h0 : s1 0 ≠ s2 0
  · exact ⟨0, h0⟩
  by_cases h1 : s1 1 ≠ s2 1
  · exact ⟨1, h1⟩
  by_cases h2 : s1 2 ≠ s2 2
  · exact ⟨2, h2⟩
  by_cases h3 : s1 3 ≠ s2 3
  · exact ⟨3, h3⟩
  by_cases h4 : s1 4 ≠ s2 4
  · exact ⟨4, h4⟩
  by_cases h5 : s1 5 ≠ s2 5
  · exact ⟨5, h5⟩
  exfalso
  apply hne
  funext k
  fin_cases k <;> simp_all

private theorem stripBit_insertZeroBit (k : Fin 6) (m : Fin 32) :
    stripBit k (insertZeroBit k m) = m := by
  decide +revert

private theorem stripBit_setOneBit (k : Fin 6) (m : Fin 32) :
    stripBit k (setOneBit k m) = m := by
  decide +revert

private theorem bitOf_insertZero_setOne (k : Fin 6) (m : Fin 32) (j : Fin 6) :
    bitOf (setOneBit k m) j =
      if j = k then 1 else bitOf (insertZeroBit k m) j := by
  decide +revert

private theorem bitOf_insertZero_self (k : Fin 6) (m : Fin 32) :
    bitOf (insertZeroBit k m) k = 0 := by
  decide +revert

private theorem sum_setOneBit (s : Seed6) (k : Fin 6) (m : Fin 32) :
    (∑ j : Fin 6, bitOf (setOneBit k m) j * (s j).val) =
      (∑ j : Fin 6, bitOf (insertZeroBit k m) j * (s j).val) + (s k).val := by
  have h0 : bitOf (insertZeroBit k m) k * (s k).val = 0 := by
    rw [bitOf_insertZero_self]
    simp
  have h1 : bitOf (setOneBit k m) k * (s k).val = (s k).val := by
    rw [bitOf_insertZero_setOne]
    simp
  have hL : (∑ j : Fin 6, bitOf (setOneBit k m) j * (s j).val) =
      (s k).val + ∑ j ∈ Finset.univ.erase k, bitOf (setOneBit k m) j * (s j).val := by
    rw [← Finset.add_sum_erase Finset.univ _ (Finset.mem_univ k), h1]
  have hR : (∑ j : Fin 6, bitOf (insertZeroBit k m) j * (s j).val) =
      0 + ∑ j ∈ Finset.univ.erase k, bitOf (insertZeroBit k m) j * (s j).val := by
    rw [← Finset.add_sum_erase Finset.univ _ (Finset.mem_univ k), h0]
  have hRest : (∑ j ∈ Finset.univ.erase k, bitOf (setOneBit k m) j * (s j).val) =
      ∑ j ∈ Finset.univ.erase k, bitOf (insertZeroBit k m) j * (s j).val := by
    refine Finset.sum_congr rfl fun j hj => ?_
    have hjk : j ≠ k := (Finset.mem_erase.mp hj).1
    simp only [bitOf_insertZero_setOne, hjk, ↓reduceIte]
  rw [hL, hR, hRest]
  omega

private theorem mod3_add_cancel (r : ℕ) (a b : Fin 3)
    (h : (r + a.val) % 3 = (r + b.val) % 3) : a = b := by
  apply Fin.ext
  have ha := a.isLt
  have hb := b.isLt
  omega

private theorem evalSeed_pair_diff (s1 s2 : Seed6) (k : Fin 6) (hk : s1 k ≠ s2 k) (m : Fin 32) :
    evalSeed s1 (insertZeroBit k m) ≠ evalSeed s2 (insertZeroBit k m) ∨
      evalSeed s1 (setOneBit k m) ≠ evalSeed s2 (setOneBit k m) := by
  by_cases h0 : evalSeed s1 (insertZeroBit k m) = evalSeed s2 (insertZeroBit k m)
  · right
    intro h1
    have h0val : (∑ j : Fin 6, bitOf (insertZeroBit k m) j * (s1 j).val) % 3 =
        (∑ j : Fin 6, bitOf (insertZeroBit k m) j * (s2 j).val) % 3 :=
      congrArg Fin.val h0
    have h1val : (∑ j : Fin 6, bitOf (setOneBit k m) j * (s1 j).val) % 3 =
        (∑ j : Fin 6, bitOf (setOneBit k m) j * (s2 j).val) % 3 :=
      congrArg Fin.val h1
    rw [sum_setOneBit s1 k m, sum_setOneBit s2 k m] at h1val
    have hMod1 : ((∑ j : Fin 6, bitOf (insertZeroBit k m) j * (s1 j).val) + (s1 k).val) % 3 =
        ((∑ j : Fin 6, bitOf (insertZeroBit k m) j * (s1 j).val) % 3 + (s1 k).val) % 3 := by
      omega
    have hMod2 : ((∑ j : Fin 6, bitOf (insertZeroBit k m) j * (s2 j).val) + (s2 k).val) % 3 =
        ((∑ j : Fin 6, bitOf (insertZeroBit k m) j * (s2 j).val) % 3 + (s2 k).val) % 3 := by
      omega
    rw [hMod1, hMod2, h0val] at h1val
    exact hk (mod3_add_cancel _ (s1 k) (s2 k) h1val)
  · exact Or.inl h0

private theorem evalSeed_min_distance_32 (s1 s2 : Seed6) (hne : s1 ≠ s2) :
    32 ≤ hammingDist64 (evalSeed s1) (evalSeed s2) := by
  rcases exists_diff_coord s1 s2 hne with ⟨k, hk⟩
  let pick : Fin 32 → Fin 64 := fun m =>
    if evalSeed s1 (insertZeroBit k m) ≠ evalSeed s2 (insertZeroBit k m) then
      insertZeroBit k m
    else
      setOneBit k m
  have hPickInj : Function.Injective pick := by
    intro m1 m2 hEq
    have hStrip : ∀ m : Fin 32, stripBit k (pick m) = m := by
      intro m
      dsimp only [pick]
      split_ifs
      · exact stripBit_insertZeroBit k m
      · exact stripBit_setOneBit k m
    rw [← hStrip m1, ← hStrip m2, hEq]
  have hSub : Finset.univ.image pick ⊆
      Finset.univ.filter (fun i : Fin 64 => evalSeed s1 i ≠ evalSeed s2 i) := by
    intro i hi
    rcases Finset.mem_image.mp hi with ⟨m, _, rfl⟩
    rw [Finset.mem_filter]
    refine ⟨Finset.mem_univ _, ?_⟩
    dsimp only [pick]
    split_ifs with h0
    · exact h0
    · rcases evalSeed_pair_diff s1 s2 k hk m with hL | hR
      · exact absurd hL h0
      · exact hR
  have hCard := Finset.card_le_card hSub
  rw [Finset.card_image_of_injective _ hPickInj, Finset.card_univ, Fintype.card_fin] at hCard
  exact hCard

private theorem evalSeed_distance_witness_32 :
    seedZero ≠ seedUnit0 ∧ hammingDist64 (evalSeed seedZero) (evalSeed seedUnit0) = 32 := by
  constructor
  · intro hEq
    have h0 := congrFun hEq 0
    revert h0
    decide
  · decide

/-- Theorem 1 (Six-Trit Seed Expansion, Power-of-Two Inversion, and Minimum Distance 32):
    For the linear expansion `evalSeed : GF(3)^6 -> GF(3)^64`:
    1. Exact coordinate recovery: `recoverSeed (evalSeed s) k = s k` at the six power-of-two
       indices `2^0, 2^1, 2^2, 2^3, 2^4, 2^5`, making `evalSeed` strictly injective on all `729`
       seeds (`Fintype.card Seed6 = 729`).
    2. Exact minimum Hamming distance `>= 32`: every two distinct seeds differ on at least `32` of
       the `64` trajectory positions.
    3. Sharpness: `seedZero` and `seedUnit0` attain exact Hamming distance `32`. -/
theorem thm_ecwt_six_trit_seed_expansion_invertible_and_distance_32 :
    Fintype.card Seed6 = 729 ∧
    (∀ (s : Seed6) (k : Fin 6), recoverSeed (evalSeed s) k = s k) ∧
    Function.Injective evalSeed ∧
    (∀ s1 s2 : Seed6, s1 ≠ s2 → 32 ≤ hammingDist64 (evalSeed s1) (evalSeed s2)) ∧
    (seedZero ≠ seedUnit0 ∧ hammingDist64 (evalSeed seedZero) (evalSeed seedUnit0) = 32) := by
  refine ⟨by rw [Fintype.card_pi]; simp,
    fun s k => evalSeed_pow2 s k,
    evalSeed_injective,
    evalSeed_min_distance_32,
    evalSeed_distance_witness_32⟩

/-! ## Section 2: 24-Slot Three-Bank Balanced-Dipole Code -/

/-- Addition in `GF(3)` represented on `Fin 3`. -/
def tritAdd (a b : Fin 3) : Fin 3 :=
  ⟨(a.val + b.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Subtraction `a - b = a + 2 b` in `GF(3)` represented on `Fin 3`. -/
def tritSub (a b : Fin 3) : Fin 3 :=
  ⟨(a.val + 2 * b.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Multiplication by `2 = -1` in `GF(3)` represented on `Fin 3`. -/
def tritMul2 (a : Fin 3) : Fin 3 :=
  ⟨(2 * a.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Balanced signed-dipole map `0 -> (0,0), 1 -> (+1,-1), 2 -> (-1,+1)`. -/
def dipolePair (t : Fin 3) : ℤ × ℤ :=
  match t.val with
  | 0 => (0, 0)
  | 1 => (1, -1)
  | _ => (-1, 1)

/-- Twelve-trit three-bank systematic + cross-bank parity code:
    Bank A = `(aA, bA, sB, dC)`, Bank B = `(aB, bB, sC, dA)`, Bank C = `(aC, bC, sA, dB)`. -/
def encode12 (s : Seed6) (idx : Fin 12) : Fin 3 :=
  match idx.val with
  | 0 => s 0
  | 1 => s 1
  | 2 => tritAdd (s 2) (s 3)
  | 3 => tritSub (s 4) (s 5)
  | 4 => s 2
  | 5 => s 3
  | 6 => tritAdd (s 4) (s 5)
  | 7 => tritSub (s 0) (s 1)
  | 8 => s 4
  | 9 => s 5
  | 10 => tritAdd (s 0) (s 1)
  | _ => tritSub (s 2) (s 3)

/-- 24-slot balanced-dipole codeword in `{-1, 0, +1}^24`. -/
def encode24 (s : Seed6) (slot : Fin 24) : ℤ :=
  let p := dipolePair (encode12 s ⟨slot.val / 2, by omega⟩)
  if slot.val % 2 = 0 then p.1 else p.2

/-- Extract Bank A (4 trits) from a 6-trit seed. -/
def bankATrits (s : Seed6) (i : Fin 4) : Fin 3 :=
  encode12 s ⟨i.val, by omega⟩

/-- Extract Bank B (4 trits) from a 6-trit seed. -/
def bankBTrits (s : Seed6) (i : Fin 4) : Fin 3 :=
  encode12 s ⟨4 + i.val, by omega⟩

/-- Extract Bank C (4 trits) from a 6-trit seed. -/
def bankCTrits (s : Seed6) (i : Fin 4) : Fin 3 :=
  encode12 s ⟨8 + i.val, by omega⟩

/-- Exact Bank-A erasure decoder reconstructing all 6 seed trits from surviving Banks B and C. -/
def recoverWithoutBankA (bB bC : Fin 4 → Fin 3) (j : Fin 6) : Fin 3 :=
  match j.val with
  | 0 => tritMul2 (tritAdd (bC 2) (bB 3))
  | 1 => tritMul2 (tritSub (bC 2) (bB 3))
  | 2 => bB 0
  | 3 => bB 1
  | 4 => bC 0
  | _ => bC 1

/-- Exact Bank-B erasure decoder reconstructing all 6 seed trits from surviving Banks A and C. -/
def recoverWithoutBankB (bA bC : Fin 4 → Fin 3) (j : Fin 6) : Fin 3 :=
  match j.val with
  | 0 => bA 0
  | 1 => bA 1
  | 2 => tritMul2 (tritAdd (bA 2) (bC 3))
  | 3 => tritMul2 (tritSub (bA 2) (bC 3))
  | 4 => bC 0
  | _ => bC 1

/-- Exact Bank-C erasure decoder reconstructing all 6 seed trits from surviving Banks A and B. -/
def recoverWithoutBankC (bA bB : Fin 4 → Fin 3) (j : Fin 6) : Fin 3 :=
  match j.val with
  | 0 => bA 0
  | 1 => bA 1
  | 2 => bB 0
  | 3 => bB 1
  | 4 => tritMul2 (tritAdd (bB 2) (bA 3))
  | _ => tritMul2 (tritSub (bB 2) (bA 3))

/-- Signed-slot Hamming distance on 24-slot words. -/
def slotDist24 (u v : Fin 24 → ℤ) : ℕ :=
  (Finset.univ.filter (fun i : Fin 24 => u i ≠ v i)).card

/-- Trit Hamming distance on 12-trit words. -/
def tritDist12 (u v : Fin 12 → Fin 3) : ℕ :=
  (Finset.univ.filter (fun i : Fin 12 => u i ≠ v i)).card

/-- Seed colliding with `seedZero` on Bank A (`sB = 1 + 2 = 0 mod 3`). -/
def seedBankACollision : Seed6 :=
  fun j => match j.val with | 2 => 1 | 3 => 2 | _ => 0

private theorem dipolePair_zero_charge (t : Fin 3) :
    (dipolePair t).1 + (dipolePair t).2 = 0 := by
  fin_cases t <;> decide

private theorem encode24_even (s : Seed6) (k : Fin 12) :
    encode24 s ⟨2 * k.val, by omega⟩ = (dipolePair (encode12 s k)).1 := by
  unfold encode24
  have hEven : (2 * k.val) % 2 = 0 := by omega
  have hIdx : (⟨(2 * k.val) / 2, by omega⟩ : Fin 12) = k := Fin.ext (by dsimp only; omega)
  simp only [hEven, ↓reduceIte, hIdx]

private theorem encode24_odd (s : Seed6) (k : Fin 12) :
    encode24 s ⟨2 * k.val + 1, by omega⟩ = (dipolePair (encode12 s k)).2 := by
  unfold encode24
  have hOdd : (2 * k.val + 1) % 2 ≠ 0 := by omega
  have hIdx : (⟨(2 * k.val + 1) / 2, by omega⟩ : Fin 12) = k := Fin.ext (by dsimp only; omega)
  simp only [hOdd, ↓reduceIte, hIdx]

private theorem fin24_pair_sum {α : Type} [AddCommMonoid α] (f : Fin 24 → α) :
    (∑ i : Fin 24, f i) =
      ∑ k : Fin 12, (f ⟨2 * k.val, by omega⟩ + f ⟨2 * k.val + 1, by omega⟩) := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change
    f ⟨0, by decide⟩ + (f ⟨1, by decide⟩ + (f ⟨2, by decide⟩ + (f ⟨3, by decide⟩ +
    (f ⟨4, by decide⟩ + (f ⟨5, by decide⟩ + (f ⟨6, by decide⟩ + (f ⟨7, by decide⟩ +
    (f ⟨8, by decide⟩ + (f ⟨9, by decide⟩ + (f ⟨10, by decide⟩ + (f ⟨11, by decide⟩ +
    (f ⟨12, by decide⟩ + (f ⟨13, by decide⟩ + (f ⟨14, by decide⟩ + (f ⟨15, by decide⟩ +
    (f ⟨16, by decide⟩ + (f ⟨17, by decide⟩ + (f ⟨18, by decide⟩ + (f ⟨19, by decide⟩ +
    (f ⟨20, by decide⟩ + (f ⟨21, by decide⟩ + (f ⟨22, by decide⟩ + f ⟨23, by decide⟩)))))))))))))))))))))) =
    (f ⟨0, by decide⟩ + f ⟨1, by decide⟩) + ((f ⟨2, by decide⟩ + f ⟨3, by decide⟩) +
    ((f ⟨4, by decide⟩ + f ⟨5, by decide⟩) + ((f ⟨6, by decide⟩ + f ⟨7, by decide⟩) +
    ((f ⟨8, by decide⟩ + f ⟨9, by decide⟩) + ((f ⟨10, by decide⟩ + f ⟨11, by decide⟩) +
    ((f ⟨12, by decide⟩ + f ⟨13, by decide⟩) + ((f ⟨14, by decide⟩ + f ⟨15, by decide⟩) +
    ((f ⟨16, by decide⟩ + f ⟨17, by decide⟩) + ((f ⟨18, by decide⟩ + f ⟨19, by decide⟩) +
    ((f ⟨20, by decide⟩ + f ⟨21, by decide⟩) + (f ⟨22, by decide⟩ + f ⟨23, by decide⟩)))))))))))
  ac_rfl

private theorem encode24_zero_net_charge (s : Seed6) :
    (∑ i : Fin 24, encode24 s i) = 0 := by
  have hPair : ∀ k : Fin 12,
      encode24 s ⟨2 * k.val, by omega⟩ + encode24 s ⟨2 * k.val + 1, by omega⟩ = 0 := by
    intro k
    rw [encode24_even, encode24_odd]
    exact dipolePair_zero_charge (encode12 s k)
  rw [fin24_pair_sum]
  exact Finset.sum_eq_zero fun k _ => hPair k

private theorem gf3_sum_diff_invert (a b : Fin 3) :
    tritMul2 (tritAdd (tritAdd a b) (tritSub a b)) = a ∧
    tritMul2 (tritSub (tritAdd a b) (tritSub a b)) = b := by
  decide +revert

private theorem single_bank_erasure_recovery (s : Seed6) :
    recoverWithoutBankA (bankBTrits s) (bankCTrits s) = s ∧
    recoverWithoutBankB (bankATrits s) (bankCTrits s) = s ∧
    recoverWithoutBankC (bankATrits s) (bankBTrits s) = s := by
  refine ⟨?_, ?_, ?_⟩
  · funext j; fin_cases j
    · exact (gf3_sum_diff_invert (s 0) (s 1)).1
    · exact (gf3_sum_diff_invert (s 0) (s 1)).2
    · rfl
    · rfl
    · rfl
    · rfl
  · funext j; fin_cases j
    · rfl
    · rfl
    · exact (gf3_sum_diff_invert (s 2) (s 3)).1
    · exact (gf3_sum_diff_invert (s 2) (s 3)).2
    · rfl
    · rfl
  · funext j; fin_cases j
    · rfl
    · rfl
    · rfl
    · rfl
    · exact (gf3_sum_diff_invert (s 4) (s 5)).1
    · exact (gf3_sum_diff_invert (s 4) (s 5)).2

private theorem dipolePair_ne_both (t1 t2 : Fin 3) (hne : t1 ≠ t2) :
    (dipolePair t1).1 ≠ (dipolePair t2).1 ∧ (dipolePair t1).2 ≠ (dipolePair t2).2 := by
  fin_cases t1 <;> fin_cases t2 <;> first | exact absurd rfl hne | decide

private theorem four_trit_block_weight_ge_3 (a1 b1 a2 b2 : Fin 3)
    (hne : a1 ≠ a2 ∨ b1 ≠ b2) :
    3 ≤ (if a1 ≠ a2 then 1 else 0) + (if b1 ≠ b2 then 1 else 0) +
        (if tritAdd a1 b1 ≠ tritAdd a2 b2 then 1 else 0) +
        (if tritSub a1 b1 ≠ tritSub a2 b2 then 1 else 0) := by
  fin_cases a1 <;> fin_cases b1 <;> fin_cases a2 <;> fin_cases b2 <;>
    first | (rcases hne with h | h <;> exact absurd rfl h) | decide

private theorem encode12_min_trit_dist_3 (s1 s2 : Seed6) (hne : s1 ≠ s2) :
    3 ≤ tritDist12 (encode12 s1) (encode12 s2) := by
  have hCardSum : tritDist12 (encode12 s1) (encode12 s2) =
      ∑ idx : Fin 12, if encode12 s1 idx ≠ encode12 s2 idx then 1 else 0 := by
    unfold tritDist12
    rw [Finset.card_filter]
  rw [hCardSum]
  rcases exists_diff_coord s1 s2 hne with ⟨k, hk⟩
  have hSplit :
      (∑ idx : Fin 12, if encode12 s1 idx ≠ encode12 s2 idx then 1 else 0) =
      ((if s1 0 ≠ s2 0 then 1 else 0) + (if s1 1 ≠ s2 1 then 1 else 0) +
       (if tritAdd (s1 0) (s1 1) ≠ tritAdd (s2 0) (s2 1) then 1 else 0) +
       (if tritSub (s1 0) (s1 1) ≠ tritSub (s2 0) (s2 1) then 1 else 0)) +
      ((if s1 2 ≠ s2 2 then 1 else 0) + (if s1 3 ≠ s2 3 then 1 else 0) +
       (if tritAdd (s1 2) (s1 3) ≠ tritAdd (s2 2) (s2 3) then 1 else 0) +
       (if tritSub (s1 2) (s1 3) ≠ tritSub (s2 2) (s2 3) then 1 else 0)) +
      ((if s1 4 ≠ s2 4 then 1 else 0) + (if s1 5 ≠ s2 5 then 1 else 0) +
       (if tritAdd (s1 4) (s1 5) ≠ tritAdd (s2 4) (s2 5) then 1 else 0) +
       (if tritSub (s1 4) (s1 5) ≠ tritSub (s2 4) (s2 5) then 1 else 0)) := by
    simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, encode12, Fin.val_zero, Fin.val_succ]
    omega
  rw [hSplit]
  fin_cases k
  · have hA := four_trit_block_weight_ge_3 (s1 0) (s1 1) (s2 0) (s2 1) (Or.inl hk)
    omega
  · have hA := four_trit_block_weight_ge_3 (s1 0) (s1 1) (s2 0) (s2 1) (Or.inr hk)
    omega
  · have hB := four_trit_block_weight_ge_3 (s1 2) (s1 3) (s2 2) (s2 3) (Or.inl hk)
    omega
  · have hB := four_trit_block_weight_ge_3 (s1 2) (s1 3) (s2 2) (s2 3) (Or.inr hk)
    omega
  · have hC := four_trit_block_weight_ge_3 (s1 4) (s1 5) (s2 4) (s2 5) (Or.inl hk)
    omega
  · have hC := four_trit_block_weight_ge_3 (s1 4) (s1 5) (s2 4) (s2 5) (Or.inr hk)
    omega

private theorem slotDist24_eq_two_mul_tritDist12 (s1 s2 : Seed6) :
    slotDist24 (encode24 s1) (encode24 s2) = 2 * tritDist12 (encode12 s1) (encode12 s2) := by
  unfold slotDist24 tritDist12
  rw [Finset.card_filter, Finset.card_filter]
  have hPair : ∀ k : Fin 12,
      (if encode24 s1 ⟨2 * k.val, by omega⟩ ≠ encode24 s2 ⟨2 * k.val, by omega⟩ then 1 else 0) +
      (if encode24 s1 ⟨2 * k.val + 1, by omega⟩ ≠ encode24 s2 ⟨2 * k.val + 1, by omega⟩ then 1 else 0) =
      2 * (if encode12 s1 k ≠ encode12 s2 k then 1 else 0) := by
    intro k
    rw [encode24_even, encode24_even, encode24_odd, encode24_odd]
    by_cases hEq : encode12 s1 k = encode12 s2 k
    · simp [hEq]
    · have hBoth := dipolePair_ne_both (encode12 s1 k) (encode12 s2 k) hEq
      simp [hEq, hBoth.1, hBoth.2]
  rw [fin24_pair_sum (fun i => if encode24 s1 i ≠ encode24 s2 i then 1 else 0)]
  have hSum2 :
      (∑ k : Fin 12, 2 * (if encode12 s1 k ≠ encode12 s2 k then 1 else 0)) =
      2 * ∑ k : Fin 12, if encode12 s1 k ≠ encode12 s2 k then 1 else 0 := by
    rw [Finset.mul_sum]
  rw [← hSum2]
  exact Finset.sum_congr rfl fun k _ => hPair k

private theorem slotDist24_triangle (u r v : Fin 24 → ℤ) :
    slotDist24 u v ≤ slotDist24 u r + slotDist24 r v := by
  unfold slotDist24
  rw [Finset.card_filter, Finset.card_filter, Finset.card_filter, ← Finset.sum_add_distrib]
  refine Finset.sum_le_sum fun i _ => ?_
  by_cases hur : u i = r i
  · by_cases hrv : r i = v i
    · simp [hur, hrv]
    · simp [hur, hrv]
  · simp [hur]
    by_cases huv : u i = v i <;> simp [huv]

private theorem two_bank_erasure_impossible :
    Fintype.card (Fin 4 → Fin 3) = 81 ∧
    Fintype.card Seed6 = 729 ∧
    81 < 729 ∧
    (∀ f : Seed6 → (Fin 4 → Fin 3), ¬ Function.Injective f) ∧
    (seedZero ≠ seedBankACollision ∧ bankATrits seedZero = bankATrits seedBankACollision) := by
  have hCard4 : Fintype.card (Fin 4 → Fin 3) = 81 := by rw [Fintype.card_pi]; simp
  have hCard6 : Fintype.card Seed6 = 729 := by rw [Fintype.card_pi]; simp
  refine ⟨hCard4, hCard6, by omega, ?_, ?_, ?_⟩
  · intro f hInj
    have hLe := Fintype.card_le_of_injective f hInj
    omega
  · intro hEq
    have h2 := congrFun hEq 2
    revert h2
    decide
  · funext i
    fin_cases i <;> decide

/-- Theorem 2 (24-Slot Three-Bank Balanced-Dipole Code):
    1. Zero net signed charge on every dipole pair and every 24-slot codeword.
    2. Exact `100%` single-bank erasure recovery for all three banks `A`, `B`, `C` across all `729` seeds.
    3. Sharp 2-bank erasure impossibility: `3^4 = 81 < 729 = 3^6` forbids any injective map from a
       single surviving bank (with an explicit colliding pair on Bank A).
    4. Exact minimum signed-slot Hamming distance `>= 6` (attained at `= 6`), guaranteeing pairwise
       disjoint radius-2 decoding balls (`729 * 1,153 = 840,537` words with zero collisions). -/
theorem thm_ecwt_twenty_four_slot_dipole_code_charge_zero_bank_recovery_and_distance_6 :
    (∀ t : Fin 3, (dipolePair t).1 + (dipolePair t).2 = 0) ∧
    (∀ s : Seed6, (∑ i : Fin 24, encode24 s i) = 0) ∧
    (∀ s : Seed6,
      recoverWithoutBankA (bankBTrits s) (bankCTrits s) = s ∧
      recoverWithoutBankB (bankATrits s) (bankCTrits s) = s ∧
      recoverWithoutBankC (bankATrits s) (bankBTrits s) = s) ∧
    (Fintype.card (Fin 4 → Fin 3) = 81 ∧ Fintype.card Seed6 = 729 ∧ 81 < 729 ∧
      (∀ f : Seed6 → (Fin 4 → Fin 3), ¬ Function.Injective f) ∧
      (seedZero ≠ seedBankACollision ∧ bankATrits seedZero = bankATrits seedBankACollision)) ∧
    (∀ s1 s2 : Seed6, s1 ≠ s2 → 6 ≤ slotDist24 (encode24 s1) (encode24 s2)) ∧
    (slotDist24 (encode24 seedZero) (encode24 seedUnit0) = 6) ∧
    (∀ (s1 s2 : Seed6) (r : Fin 24 → ℤ), s1 ≠ s2 →
      ¬ (slotDist24 (encode24 s1) r ≤ 2 ∧ slotDist24 r (encode24 s2) ≤ 2)) := by
  refine ⟨dipolePair_zero_charge, encode24_zero_net_charge, single_bank_erasure_recovery,
    two_bank_erasure_impossible, ?_, by decide, ?_⟩
  · intro s1 s2 hne
    rw [slotDist24_eq_two_mul_tritDist12]
    have h3 := encode12_min_trit_dist_3 s1 s2 hne
    omega
  · intro s1 s2 r hne ⟨h1, h2⟩
    have hMin : 6 ≤ slotDist24 (encode24 s1) (encode24 s2) := by
      rw [slotDist24_eq_two_mul_tritDist12]
      have h3 := encode12_min_trit_dist_3 s1 s2 hne
      omega
    have hTri := slotDist24_triangle (encode24 s1) r (encode24 s2)
    omega

/-! ## Section 3: Parabolic Cusp Word Rigidity vs Scalar Arch and Tree Addressing -/

/-- Exact same-cusp parabolic translation word `(F_1 F_0)^R` of length `2 R` in `L_cusp`. -/
def parabolicAxisWord : ℕ → List (Fin 24)
  | 0 => []
  | r + 1 => ⟨1, by decide⟩ :: ⟨0, by decide⟩ :: parabolicAxisWord r

/-- Homomorphic reflection action of `W(Gamma_24)` onto `D_infinity` acting on `ℤ`
    via `F_0(n) = -n`, `F_1(n) = 1 - n`, and `F_a(n) = n` for `a notin {0, 1}`. -/
def stepDInf (a : Fin 24) (n : ℤ) : ℤ :=
  if a.val = 0 then -n
  else if a.val = 1 then 1 - n
  else n

/-- Left-to-right action of a Coxeter word on `ℤ` via `stepDInf`. -/
def actDInf (w : List (Fin 24)) (n : ℤ) : ℤ :=
  w.foldl (fun acc a => stepDInf a acc) n

/-- 1-Lipschitz word-length potential on `ℤ`: `0 -> 0, 1 -> 1, -1 -> 2, 2 -> 3, -2 -> 4, ...`. -/
def psiDInf (n : ℤ) : ℕ :=
  if n ≤ 0 then Int.natAbs (2 * n) else Int.natAbs (2 * n - 1)

private theorem stepDInf_involutive (a : Fin 24) (n : ℤ) :
    stepDInf a (stepDInf a n) = n := by
  unfold stepDInf
  split_ifs <;> omega

private theorem stepDInf_comm_of_adj (a b : Fin 24) (hab : Vibe.adj24 a b = true) (n : ℤ) :
    stepDInf b (stepDInf a n) = stepDInf a (stepDInf b n) := by
  by_cases ha0 : a.val = 0
  · by_cases hb0 : b.val = 0
    · have hEq : a = b := Fin.ext (ha0.trans hb0.symm)
      rw [hEq]
    · by_cases hb1 : b.val = 1
      · have ha' : a = ⟨0, by decide⟩ := Fin.ext ha0
        have hb' : b = ⟨1, by decide⟩ := Fin.ext hb1
        rw [ha', hb'] at hab
        have hF : Vibe.adj24 ⟨0, by decide⟩ ⟨1, by decide⟩ = false := by decide
        rw [hF] at hab
        cases hab
      · unfold stepDInf
        simp [ha0, hb0, hb1]
  · by_cases ha1 : a.val = 1
    · by_cases hb0 : b.val = 0
      · have ha' : a = ⟨1, by decide⟩ := Fin.ext ha1
        have hb' : b = ⟨0, by decide⟩ := Fin.ext hb0
        rw [ha', hb'] at hab
        have hF : Vibe.adj24 ⟨1, by decide⟩ ⟨0, by decide⟩ = false := by decide
        rw [hF] at hab
        cases hab
      · by_cases hb1 : b.val = 1
        · have hEq : a = b := Fin.ext (ha1.trans hb1.symm)
          rw [hEq]
        · unfold stepDInf
          simp [ha1, hb0, hb1]
    · unfold stepDInf
      simp [ha0, ha1]

private theorem actDInf_append (u v : List (Fin 24)) (n : ℤ) :
    actDInf (u ++ v) n = actDInf v (actDInf u n) := by
  unfold actDInf
  exact List.foldl_append

private theorem actDInf_respects_racg {u v : List (Fin 24)} (h : Vibe.ScRACGEq u v) :
    ∀ n : ℤ, actDInf u n = actDInf v n := by
  induction h with
  | refl _ => intro _; rfl
  | symm _ ih => intro n; exact (ih n).symm
  | trans _ _ ih1 ih2 => intro n; exact (ih1 n).trans (ih2 n)
  | cancel p s a =>
      intro n
      rw [actDInf_append, actDInf_append]
      change actDInf s (stepDInf a (stepDInf a (actDInf p n))) = actDInf s (actDInf p n)
      rw [stepDInf_involutive]
  | swap p s a b hab =>
      intro n
      rw [actDInf_append, actDInf_append]
      change actDInf s (stepDInf b (stepDInf a (actDInf p n))) =
        actDInf s (stepDInf a (stepDInf b (actDInf p n)))
      rw [stepDInf_comm_of_adj a b hab]

private theorem psiDInf_step_le (a : Fin 24) (n : ℤ) :
    psiDInf (stepDInf a n) ≤ psiDInf n + 1 := by
  unfold stepDInf psiDInf
  split_ifs <;> omega

private theorem psiDInf_actDInf_le (w : List (Fin 24)) :
    ∀ n : ℤ, psiDInf (actDInf w n) ≤ psiDInf n + w.length := by
  induction w with
  | nil => intro n; simp [actDInf]
  | cons a rest ih =>
      intro n
      have hStep := psiDInf_step_le a n
      have hRest := ih (stepDInf a n)
      change psiDInf (actDInf rest (stepDInf a n)) ≤ psiDInf n + (rest.length + 1)
      omega

private theorem parabolicAxisWord_layer (R : ℕ) :
    (parabolicAxisWord R).all Vibe.isLayerFacet = true := by
  induction R with
  | zero => rfl
  | succ r ih =>
      simp only [parabolicAxisWord, List.all_cons, ih, Bool.and_true]
      decide

private theorem parabolicAxisWord_act (R : ℕ) (n : ℤ) :
    actDInf (parabolicAxisWord R) n = n - (R : ℤ) := by
  induction R generalizing n with
  | zero => simp [parabolicAxisWord, actDInf]
  | succ r ih =>
      change actDInf (parabolicAxisWord r) (stepDInf ⟨0, by decide⟩ (stepDInf ⟨1, by decide⟩ n)) =
        n - ((r + 1 : ℕ) : ℤ)
      have hPair : stepDInf ⟨0, by decide⟩ (stepDInf ⟨1, by decide⟩ n) = n - 1 := by
        unfold stepDInf
        simp
      rw [hPair, ih (n - 1)]
      omega

private theorem parabolicAxisWord_no_shortcut (R : ℕ) (u : List (Fin 24))
    (hEq : Vibe.ScRACGEq (parabolicAxisWord R) u) :
    2 * R ≤ u.length := by
  have hAct := actDInf_respects_racg hEq 0
  rw [parabolicAxisWord_act] at hAct
  have hLe := psiDInf_actDInf_le u 0
  rw [← hAct] at hLe
  have hPsi0 : psiDInf 0 = 0 := by decide
  have hPsiR : psiDInf (0 - (R : ℤ)) = 2 * R := by
    unfold psiDInf
    split_ifs <;> omega
  omega

/-- Theorem 3 (Parabolic Cusp No-Shortcut vs Scalar Arch, Causal Light Cone, and Tree Addressing):
    1. Bridges `Vibe.BulkHuskNavigation.dtsArchHops` (`4, 6, 8, 10` at `R = 5, 33, 197, 1153`)
       against exact same-cusp parabolic word length `2 R` (`10, 66, 394, 2306`).
    2. Proves unconditionally via `Vibe.thm_sc_parabolic_word_convexity` and the `W(Gamma_24) -> D_inf`
       homomorphism that EVERY ambient `W(Gamma_24)` word equivalent to `(F_1 F_0)^R` has length
       `>= 2 R` (zero discrete same-cusp bulk shortcuts).
    3. Proves the universal triangle-inequality causal light-cone lower bound `d(A,B) - rA - rB <= d(x,y)`
       (instantiated at `66 - 3 - 3 = 60 > 6`).
    4. Bridges `Vibe.HyperbolicTreeOfKnowledge` on base-9 wisdom-tree addressing (`[3,2,1] -> 2358`
       inside `[2349, 2430)`) and diamond-DAG cardinality (`|V_d| = 3 d + 1`). -/
theorem thm_ecwt_parabolic_cusp_no_shortcut_vs_scalar_arch :
    (Vibe.BulkHuskNavigation.dtsArchHops 5 1 = 4 ∧ Vibe.BulkHuskNavigation.huskWalkHops 5 = 10 ∧
      Vibe.BulkHuskNavigation.dtsArchHops 33 2 = 6 ∧ Vibe.BulkHuskNavigation.huskWalkHops 33 = 66 ∧
      Vibe.BulkHuskNavigation.dtsArchHops 197 3 = 8 ∧ Vibe.BulkHuskNavigation.huskWalkHops 197 = 394 ∧
      Vibe.BulkHuskNavigation.dtsArchHops 1153 4 = 10 ∧ Vibe.BulkHuskNavigation.huskWalkHops 1153 = 2306) ∧
    (∀ (R : ℕ) (u : List (Fin 24)),
      Vibe.ScRACGEq (parabolicAxisWord R) u →
        2 * R ≤ u.length ∧
        ∃ u' : List (Fin 24), u'.all Vibe.isLayerFacet = true ∧
          Vibe.ScRACGEqCusp (parabolicAxisWord R) u' ∧ u'.length ≤ u.length) ∧
    (∀ (dAB dAx dxy dyB rA rB : ℕ),
      dAB ≤ dAx + dxy + dyB → dAx ≤ rA → dyB ≤ rB → dAB - rA - rB ≤ dxy) ∧
    (66 - 3 - 3 = 60 ∧ 6 < 66 - 3 - 3) ∧
    (Vibe.HyperbolicTreeOfKnowledge.structureCode 9 4 [3, 2, 1] = 2358 ∧
      Vibe.HyperbolicTreeOfKnowledge.structureCode 9 4 [3, 2] = 2349 ∧
      Vibe.HyperbolicTreeOfKnowledge.subtreeUpper 9 4 [3, 2] = 2430 ∧
      (Vibe.HyperbolicTreeOfKnowledge.diamondVertices 4).card = 13) := by
  refine ⟨⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide, by decide⟩,
    ?_, ?_, ⟨by omega, by omega⟩,
    ⟨by decide, by decide, by decide, by unfold Vibe.HyperbolicTreeOfKnowledge.diamondVertices; simp⟩⟩
  · intro R u hEq
    refine ⟨parabolicAxisWord_no_shortcut R u hEq, ?_⟩
    exact Vibe.thm_sc_parabolic_word_convexity.2.2.2.2.2
      (parabolicAxisWord R) u (parabolicAxisWord_layer R) hEq
  · intro dAB dAx dxy dyB rA rB hTri hA hB
    omega

/-! ## Section 4: Three-Mechanism Causal Intervention Separation -/

/-- Three distinct coordination mechanisms agreeing on unperturbed shared-origin baselines. -/
inductive CoordinationMechanism where
  | sharedHistory
  | persistentSharedRecord
  | liveCausalChannel
  deriving DecidableEq

/-- Counterfactual intervention environment for testing coordination mechanisms. -/
structure InterventionScenario where
  originCue : Fin 3
  target : Fin 3
  recordSlot : Option (Fin 3)
  senderOnline : Bool
  deriving DecidableEq

/-- Operational receiver output under each coordination mechanism. -/
def mechanismPredict (m : CoordinationMechanism) (sc : InterventionScenario) : Option (Fin 3) :=
  match m with
  | CoordinationMechanism.sharedHistory => some sc.originCue
  | CoordinationMechanism.persistentSharedRecord => sc.recordSlot
  | CoordinationMechanism.liveCausalChannel => if sc.senderOnline then some sc.target else none

/-- Boolean success indicator `mechanismPredict m sc == some sc.target`. -/
def mechanismSucceeds (m : CoordinationMechanism) (sc : InterventionScenario) : Bool :=
  mechanismPredict m sc == some sc.target

/-- Unperturbed baseline scenario where origin cue, persistent record, and live sender all agree. -/
def scBaseline : InterventionScenario :=
  ⟨1, 1, some 1, true⟩

/-- Intervention 1: novel post-separation target not written to the shared record. -/
def scNovelTarget : InterventionScenario :=
  ⟨1, 2, some 1, true⟩

/-- Intervention 2: post-separation target written to record, with live sender absent. -/
def scSenderAbsent : InterventionScenario :=
  ⟨1, 2, some 2, false⟩

/-- Intervention 3: shared-origin target with persistent record destroyed and sender absent. -/
def scRecordDestroyed : InterventionScenario :=
  ⟨1, 1, none, false⟩

/-- Three-intervention counterfactual response signature `(novel, senderAbsent, recordDestroyed)`. -/
def interventionSignature (m : CoordinationMechanism) : Bool × Bool × Bool :=
  (mechanismSucceeds m scNovelTarget,
   mechanismSucceeds m scSenderAbsent,
   mechanismSucceeds m scRecordDestroyed)

private theorem interventionSignature_injective : Function.Injective interventionSignature := by
  intro m1 m2 hEq
  cases m1 <;> cases m2 <;> first | rfl | (revert hEq; decide)

/-- Theorem 4 (Three-Mechanism Causal Intervention Separation):
    Shared History, Persistent Shared Record, and Live Causal Channel all achieve identical
    baseline success (`true`) on unperturbed shared cues, yet produce the pairwise distinct `3 x 3`
    identity counterfactual signature matrix under the three interventions (novel post-separation
    target, sender absence, and record destruction). -/
theorem thm_ecwt_three_mechanism_causal_intervention_separation :
    (∀ m : CoordinationMechanism, mechanismSucceeds m scBaseline = true) ∧
    interventionSignature CoordinationMechanism.liveCausalChannel = (true, false, false) ∧
    interventionSignature CoordinationMechanism.persistentSharedRecord = (false, true, false) ∧
    interventionSignature CoordinationMechanism.sharedHistory = (false, false, true) ∧
    Function.Injective interventionSignature := by
  refine ⟨fun m => by cases m <;> decide, by decide, by decide, by decide,
    interventionSignature_injective⟩

/-! ## Section 5: Reversible Ternary Write/Uncompute and Provenance Separation -/

/-- Reversible controlled ternary write `(x, y) |-> (x, (y + f x) mod 3)`. -/
def ternaryWrite {X : Type} (f : X → Fin 3) (p : X × Fin 3) : X × Fin 3 :=
  (p.1, tritAdd p.2 (f p.1))

/-- Exact reversible ternary uncompute `(x, y) |-> (x, (y + 2 * f x) mod 3)`. -/
def ternaryUncompute {X : Type} (f : X → Fin 3) (p : X × Fin 3) : X × Fin 3 :=
  (p.1, tritSub p.2 (f p.1))

/-- Three-field provenance record separating `witness`, `narrator`, and `reader` roles. -/
structure ProvenanceRecord where
  witness : Fin 3
  narrator : Fin 3
  reader : Fin 3
  deriving DecidableEq

/-- First-person autobiography: witness `0`, narrator `0`, reader `0`. -/
def firstPersonAutobiography : ProvenanceRecord :=
  ⟨0, 0, 0⟩

/-- Second-person empathy record: witness `1`, narrator `0`, reader `0`. -/
def secondPersonEmpathy : ProvenanceRecord :=
  ⟨1, 0, 0⟩

/-- Witness-tag erasure projecting `(witness, narrator, reader) |-> (narrator, reader)`. -/
def eraseWitness (r : ProvenanceRecord) : Fin 3 × Fin 3 :=
  (r.narrator, r.reader)

private theorem tritSub_tritAdd_cancel (y a : Fin 3) :
    tritSub (tritAdd y a) a = y ∧ tritAdd (tritSub y a) a = y := by
  decide +revert

private theorem tritAdd_zero_left (a : Fin 3) :
    tritAdd 0 a = a := by
  decide +revert

/-- Theorem 5 (Reversible Ternary Write/Uncompute and Three-Field Provenance Separation):
    1. For every state space `X` and oracle `f : X -> Fin 3`, `ternaryWrite f` and
       `ternaryUncompute f` are exact two-sided inverses, making `ternaryWrite f` bijective and
       cleanly restoring a zeroed ancilla `(x, 0) -> (x, f x) -> (x, 0)`.
    2. First-person autobiography `(0, 0, 0)` and second-person empathy `(1, 0, 0)` are strictly
       distinct 3-field provenance records that collide identically under witness-tag erasure,
       proving `¬ Function.Injective eraseWitness`. -/
theorem thm_ecwt_reversible_ternary_write_uncompute_and_provenance_separation :
    (∀ (X : Type) (f : X → Fin 3),
      (∀ p : X × Fin 3, ternaryUncompute f (ternaryWrite f p) = p) ∧
      (∀ p : X × Fin 3, ternaryWrite f (ternaryUncompute f p) = p) ∧
      Function.Bijective (ternaryWrite f) ∧
      (∀ x : X, ternaryWrite f (x, 0) = (x, f x) ∧
        ternaryUncompute f (ternaryWrite f (x, 0)) = (x, 0))) ∧
    (firstPersonAutobiography ≠ secondPersonEmpathy ∧
      eraseWitness firstPersonAutobiography = eraseWitness secondPersonEmpathy ∧
      ¬ Function.Injective eraseWitness) := by
  refine ⟨fun X f => ?_, by decide, by decide, ?_⟩
  · have hLeft : ∀ p : X × Fin 3, ternaryUncompute f (ternaryWrite f p) = p := by
      intro ⟨x, y⟩
      unfold ternaryUncompute ternaryWrite
      exact Prod.ext rfl (tritSub_tritAdd_cancel y (f x)).1
    have hRight : ∀ p : X × Fin 3, ternaryWrite f (ternaryUncompute f p) = p := by
      intro ⟨x, y⟩
      unfold ternaryWrite ternaryUncompute
      exact Prod.ext rfl (tritSub_tritAdd_cancel y (f x)).2
    refine ⟨hLeft, hRight, ?_, fun x => ?_⟩
    · constructor
      · intro p1 p2 hEq
        rw [← hLeft p1, ← hLeft p2, hEq]
      · intro q
        exact ⟨ternaryUncompute f q, hRight q⟩
    · refine ⟨Prod.ext rfl (tritAdd_zero_left (f x)), hLeft (x, 0)⟩
  · intro hInj
    have hEq : firstPersonAutobiography = secondPersonEmpathy :=
      hInj (by decide)
    exact (by decide : firstPersonAutobiography ≠ secondPersonEmpathy) hEq

/-! ## Section 6: Label-Permutation Equivariance and External Grounding Necessity -/

/-- Canonical enumeration of all six permutations in `S_3` acting on `Fin 3`. -/
def permS3 (k : Fin 6) (t : Fin 3) : Fin 3 :=
  match k.val, t.val with
  | 0, 0 => 0 | 0, 1 => 1 | 0, _ => 2
  | 1, 0 => 0 | 1, 1 => 2 | 1, _ => 1
  | 2, 0 => 1 | 2, 1 => 0 | 2, _ => 2
  | 3, 0 => 1 | 3, 1 => 2 | 3, _ => 0
  | 4, 0 => 2 | 4, 1 => 0 | 4, _ => 1
  | _, 0 => 2 | _, 1 => 1 | _, _ => 0

/-- Exact inverse permutation of `permS3 k`. -/
def permS3Inv (k : Fin 6) (t : Fin 3) : Fin 3 :=
  match k.val with
  | 3 => permS3 4 t
  | 4 => permS3 3 t
  | _ => permS3 k t

/-- Pointwise `S_3` symbol relabeling on a 64-event ternary trajectory. -/
def applyPerm64 (k : Fin 6) (seq : Fin 64 → Fin 3) (i : Fin 64) : Fin 3 :=
  permS3 k (seq i)

/-- Purely internal pairwise equality matrix of a 64-event trajectory. -/
def internalEqMatrix (seq : Fin 64 → Fin 3) (i j : Fin 64) : Bool :=
  seq i == seq j

/-- External causal outcome grounding map assigning distinct physical outcomes to symbols. -/
def externalOutcomeGrounding (t : Fin 3) : ℤ :=
  match t.val with
  | 0 => 0
  | 1 => 1
  | _ => -1

private theorem permS3_bijective (k : Fin 6) :
    (∀ t : Fin 3, permS3Inv k (permS3 k t) = t) ∧
    (∀ t : Fin 3, permS3 k (permS3Inv k t) = t) := by
  fin_cases k <;> decide

private theorem permS3_injective : Function.Injective permS3 := by
  intro k1 k2 hEq
  fin_cases k1 <;> fin_cases k2 <;> first | rfl | (
    have h0 := congrFun hEq 0
    have h1 := congrFun hEq 1
    revert h0 h1
    decide)

private theorem permS3_eq_iff (k : Fin 6) (a b : Fin 3) :
    permS3 k a = permS3 k b ↔ a = b := by
  constructor
  · intro h
    have hL := (permS3_bijective k).1
    rw [← hL a, ← hL b, h]
  · intro h
    rw [h]

private theorem internalEqMatrix_perm_invariant (k : Fin 6) (seq : Fin 64 → Fin 3) :
    internalEqMatrix (applyPerm64 k seq) = internalEqMatrix seq := by
  funext i j
  unfold internalEqMatrix applyPerm64
  by_cases h : seq i = seq j
  · simp [h]
  · have hne : permS3 k (seq i) ≠ permS3 k (seq j) := fun hp => h ((permS3_eq_iff k _ _).mp hp)
    simp [h, hne]

private theorem hammingDist64_perm_invariant (k : Fin 6) (u v : Fin 64 → Fin 3) :
    hammingDist64 (applyPerm64 k u) (applyPerm64 k v) = hammingDist64 u v := by
  unfold hammingDist64 applyPerm64
  congr 1
  ext i
  simp only [Finset.mem_filter, Finset.mem_univ, true_and, ne_eq, permS3_eq_iff]

/-- Theorem 6 (Label-Permutation Equivariance and External Grounding Necessity):
    1. All six permutations `permS3 : Fin 6 -> (Fin 3 -> Fin 3)` are pairwise distinct bijections.
    2. Pointwise `S_3` relabeling leaves every internal pairwise equality relation and trajectory
       Hamming distance invariant, so NO purely internal-relation classifier can distinguish a
       trajectory from its non-trivial `S_3` relabeling (witnessed by swapping `1 <-> 2` on
       `evalSeed seedUnit0`).
    3. External causal outcome grounding (`0 -> 0, 1 -> +1, 2 -> -1`) strictly breaks `S_3`
       symmetry (`-1 != +1`). -/
theorem thm_ecwt_label_permutation_equivariance_and_grounding_necessity :
    (Function.Injective permS3 ∧
      ∀ k : Fin 6, (∀ t : Fin 3, permS3Inv k (permS3 k t) = t) ∧
        (∀ t : Fin 3, permS3 k (permS3Inv k t) = t)) ∧
    (∀ (k : Fin 6) (seq : Fin 64 → Fin 3),
      internalEqMatrix (applyPerm64 k seq) = internalEqMatrix seq) ∧
    (∀ (k : Fin 6) (u v : Fin 64 → Fin 3),
      hammingDist64 (applyPerm64 k u) (applyPerm64 k v) = hammingDist64 u v) ∧
    (applyPerm64 1 (evalSeed seedUnit0) ≠ evalSeed seedUnit0) ∧
    (externalOutcomeGrounding (permS3 1 1) = -1 ∧
      externalOutcomeGrounding 1 = 1 ∧
      externalOutcomeGrounding (permS3 1 1) ≠ externalOutcomeGrounding 1) := by
  refine ⟨⟨permS3_injective, permS3_bijective⟩,
    internalEqMatrix_perm_invariant,
    hammingDist64_perm_invariant,
    ?_,
    ⟨by decide, by decide, by decide⟩⟩
  intro hEq
  have h1 := congrFun hEq 1
  revert h1
  decide

/-! ## Section 7: Two-Cue Context Disambiguation and Condition-Sensitive Wisdom -/

/-- Safe exit branch at a symmetric two-branch junction determined by prior and current cues. -/
def safeJunctionBranch (cues : Bool × Bool) : Bool :=
  xor cues.1 cues.2

/-- Exact number of matched world states (out of 4) for a single-cue policy `pi1 : Bool -> Bool`. -/
def singleCueCorrectCount (pi1 : Bool → Bool) : ℕ :=
  (Finset.univ.filter (fun p : Bool × Bool => pi1 p.2 = safeJunctionBranch p)).card

/-- Exact number of matched world states (out of 4) for a two-cue policy `pi2`. -/
def twoCueCorrectCount (pi2 : Bool × Bool → Bool) : ℕ :=
  (Finset.univ.filter (fun p : Bool × Bool => pi2 p = safeJunctionBranch p)).card

/-- Paired decision contexts separating acute need from autonomy-preserving growth. -/
inductive SupportCase where
  | crisisNeedsHelp
  | growthNeedsAutonomy
  deriving DecidableEq

/-- Binary intervention action: actively help or withhold intervention. -/
inductive PolicyAction where
  | help
  | withhold
  deriving DecidableEq

/-- Paired context utility table rewarding matched help in crisis and restraint in growth. -/
def wisdomUtility (c : SupportCase) (a : PolicyAction) : ℚ :=
  match c, a with
  | SupportCase.crisisNeedsHelp, PolicyAction.help => 4
  | SupportCase.crisisNeedsHelp, PolicyAction.withhold => -2
  | SupportCase.growthNeedsAutonomy, PolicyAction.help => -1
  | SupportCase.growthNeedsAutonomy, PolicyAction.withhold => 4

/-- Total paired utility across crisis and autonomy cases. -/
def pairWisdomScore (pi : SupportCase → PolicyAction) : ℚ :=
  wisdomUtility SupportCase.crisisNeedsHelp (pi SupportCase.crisisNeedsHelp) +
  wisdomUtility SupportCase.growthNeedsAutonomy (pi SupportCase.growthNeedsAutonomy)

/-- Uniform always-help policy. -/
def policyAlwaysHelp : SupportCase → PolicyAction :=
  fun _ => PolicyAction.help

/-- Uniform always-withhold policy. -/
def policyAlwaysWithhold : SupportCase → PolicyAction :=
  fun _ => PolicyAction.withhold

/-- Condition-sensitive wisdom policy matching intervention to context. -/
def policyConditionSensitive : SupportCase → PolicyAction
  | SupportCase.crisisNeedsHelp => PolicyAction.help
  | SupportCase.growthNeedsAutonomy => PolicyAction.withhold

private theorem singleCue_exact_two (pi1 : Bool → Bool) :
    singleCueCorrectCount pi1 = 2 := by
  have hFun : pi1 = fun b => if b then pi1 true else pi1 false := by
    funext b
    cases b <;> rfl
  rw [hFun]
  cases pi1 true <;> cases pi1 false <;> decide

/-- Theorem 7 (Two-Cue Context Disambiguation and Condition-Sensitive Wisdom):
    1. At a symmetric two-branch junction (`safeJunctionBranch = xor prev curr`), EVERY single-cue
       policy achieves exact accuracy `2 / 4 = 1 / 2`, whereas the two-cue history policy achieves
       exact accuracy `4 / 4 = 1 > 1 / 2`.
    2. Across paired crisis-help and growth-autonomy cases, the condition-sensitive wisdom policy
       scores `8`, strictly beating both uniform `alwaysHelp` (`3`) and uniform `alwaysWithhold`
       (`2`), and is the unique global maximizer over all policies `SupportCase -> PolicyAction`. -/
theorem thm_ecwt_two_cue_context_disambiguation_and_condition_sensitive_wisdom :
    (∀ pi1 : Bool → Bool,
      singleCueCorrectCount pi1 = 2 ∧ ((singleCueCorrectCount pi1 : ℚ) / 4 = 1 / 2)) ∧
    (twoCueCorrectCount safeJunctionBranch = 4 ∧
      ((twoCueCorrectCount safeJunctionBranch : ℚ) / 4 = 1) ∧
      ((1 / 2 : ℚ) < 1)) ∧
    (pairWisdomScore policyAlwaysHelp = 3 ∧
      pairWisdomScore policyAlwaysWithhold = 2 ∧
      pairWisdomScore policyConditionSensitive = 8 ∧
      pairWisdomScore policyAlwaysHelp < pairWisdomScore policyConditionSensitive ∧
      pairWisdomScore policyAlwaysWithhold < pairWisdomScore policyConditionSensitive ∧
      (∀ pi : SupportCase → PolicyAction,
        pairWisdomScore pi ≤ pairWisdomScore policyConditionSensitive) ∧
      (∀ pi : SupportCase → PolicyAction,
        pairWisdomScore pi = pairWisdomScore policyConditionSensitive →
          pi = policyConditionSensitive)) := by
  have hTwo : twoCueCorrectCount safeJunctionBranch = 4 := by decide
  refine ⟨fun pi1 => ⟨singleCue_exact_two pi1, by rw [singleCue_exact_two pi1]; norm_num⟩,
    ⟨hTwo, by rw [hTwo]; norm_num, by norm_num⟩,
    ⟨by unfold pairWisdomScore policyAlwaysHelp wisdomUtility; norm_num,
     by unfold pairWisdomScore policyAlwaysWithhold wisdomUtility; norm_num,
     by unfold pairWisdomScore policyConditionSensitive wisdomUtility; norm_num,
     by unfold pairWisdomScore policyAlwaysHelp policyConditionSensitive wisdomUtility; norm_num,
     by unfold pairWisdomScore policyAlwaysWithhold policyConditionSensitive wisdomUtility; norm_num,
     ?_, ?_⟩⟩
  · intro pi
    unfold pairWisdomScore policyConditionSensitive
    cases pi SupportCase.crisisNeedsHelp <;> cases pi SupportCase.growthNeedsAutonomy <;>
      (unfold wisdomUtility; norm_num)
  · intro pi hEq
    funext c
    cases hC : pi SupportCase.crisisNeedsHelp <;> cases hG : pi SupportCase.growthNeedsAutonomy
    · unfold pairWisdomScore policyConditionSensitive at hEq
      rw [hC, hG] at hEq
      unfold wisdomUtility at hEq
      norm_num at hEq
    · cases c
      · exact hC
      · exact hG
    · unfold pairWisdomScore policyConditionSensitive at hEq
      rw [hC, hG] at hEq
      unfold wisdomUtility at hEq
      norm_num at hEq
    · unfold pairWisdomScore policyConditionSensitive at hEq
      rw [hC, hG] at hEq
      unfold wisdomUtility at hEq
      norm_num at hEq

/-! ## Section 8: Classical Code vs Physical Persistence Scope Boundary -/

/-- Structural model bundling classical 24-slot code invariants with dynamical persistence and
    causal-speed claims. -/
structure CodingPhysicsModel where
  codeMinSlotDist : ℕ
  singleBankRecoverable : Bool
  bareStreamingPersists : Bool
  superluminalShortcut : Bool
  deriving DecidableEq

/-- Passive classical code embedded in bare streaming: distance 6 and single-bank recovery hold,
    bare streaming disperses codewords, and graph-distance causality holds. -/
def modelBareDispersion : CodingPhysicsModel :=
  ⟨6, true, false, false⟩

/-- Actively stabilized physical memory: identical classical coding invariants and causality,
    but sustained by an external active stabilizer cycle rather than bare streaming alone. -/
def modelActiveStabilized : CodingPhysicsModel :=
  ⟨6, true, true, false⟩

/-- Unphysical signaling control sharing identical classical code parameters while falsely
    claiming superluminal shortcuts. -/
def modelSuperluminalControl : CodingPhysicsModel :=
  ⟨6, true, false, true⟩

/-- Single-step bare slot streaming shift advancing each 24-slot coordinate by 2 slots mod 24. -/
def bareShiftStep (w : Fin 24 → ℤ) (slot : Fin 24) : ℤ :=
  w ⟨(slot.val + 2) % 24, Nat.mod_lt _ (by decide)⟩

/-- Squared Euclidean norm of a 24-slot signed integer state. -/
def normSq24 (w : Fin 24 → ℤ) : ℤ :=
  ∑ i : Fin 24, w i * w i

/-- Signed inner product of two 24-slot states. -/
def inner24 (u v : Fin 24 → ℤ) : ℤ :=
  ∑ i : Fin 24, u i * v i

/-- Theorem 8 (Classical Code vs Physical Persistence Scope Boundary):
    1. Two-model independence: `modelBareDispersion`, `modelActiveStabilized`, and
       `modelSuperluminalControl` share identical classical 24-slot coding invariants
       (`codeMinSlotDist = 6`, `singleBankRecoverable = true`) while separating on
       `bareStreamingPersists` (`false` vs `true`) and `superluminalShortcut` (`false` vs `true`).
    2. Concrete dynamical witness: on the weight-6 codeword `encode24 seedUnit0`, a single bare
       2-slot streaming shift conserves exact norm (`normSq = 6`) yet drops overlap with the
       initial codeword from `6` to `0`, demonstrating that classical recoverability does not
       imply bare-streaming persistence without active stabilization. -/
theorem thm_ecwt_classical_code_vs_physical_persistence_scope_boundary :
    (modelBareDispersion.codeMinSlotDist = 6 ∧
      modelActiveStabilized.codeMinSlotDist = 6 ∧
      modelSuperluminalControl.codeMinSlotDist = 6 ∧
      modelBareDispersion.singleBankRecoverable = true ∧
      modelActiveStabilized.singleBankRecoverable = true ∧
      modelSuperluminalControl.singleBankRecoverable = true ∧
      modelBareDispersion.bareStreamingPersists = false ∧
      modelActiveStabilized.bareStreamingPersists = true ∧
      modelBareDispersion.bareStreamingPersists ≠ modelActiveStabilized.bareStreamingPersists ∧
      modelBareDispersion.superluminalShortcut = false ∧
      modelSuperluminalControl.superluminalShortcut = true ∧
      modelBareDispersion.superluminalShortcut ≠ modelSuperluminalControl.superluminalShortcut) ∧
    (normSq24 (encode24 seedUnit0) = 6 ∧
      normSq24 (bareShiftStep (encode24 seedUnit0)) = 6 ∧
      inner24 (encode24 seedUnit0) (bareShiftStep (encode24 seedUnit0)) = 0 ∧
      inner24 (encode24 seedUnit0) (bareShiftStep (encode24 seedUnit0)) <
        normSq24 (encode24 seedUnit0)) := by
  exact ⟨⟨rfl, rfl, rfl, rfl, rfl, rfl, rfl, rfl, by decide, rfl, rfl, by decide⟩,
    ⟨by decide, by decide, by decide, by decide⟩⟩

end ExperientialCodingAndWisdomTree
end Vibe
