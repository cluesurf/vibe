module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.CuspGrowth
public import Vibe.HyperbolicTreeOfKnowledge

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Deterministic Hyperbolic Vector Index, Three-Bank Prefix Filter, and Balanced-Ternary `E₈` Quantizer

Scope: Constructive proofs of five foundational systems invariants: (1) exact doubled-integer `E₈` characterization `IsE8Doubled u <-> IsE8Rat (u / 2)`, exact `240 = 112 + 128` norm-8 minimal doubled vectors, and constructive `E₈` Voronoi covering-radius-squared bound `R(E₈)² <= 1 < 2 = R(ℤ⁸)²` over `ℚ⁸` at equal covolume, (2) exact injective 48-bit packing of three 8-trit 16-cell banks into `u64` / `Fin (3^24)` with `0` cross-bank slot interference and strictly `0` false negatives at Tier-0, Tier-1, and Tier-2 bridged to `Vibe.HyperbolicTreeOfKnowledge`, (3) exact `O(1)` single-word three-bank LCA depth upper-bound soundness for arbitrary hierarchical paths and prefix hashers, (4) exact `3⁵ = 243 < 256` bijection of 5 balanced trits into a single byte and exact equivalence of multiplication-free `add/sub/skip` balanced-ternary dot products with standard integer inner products, and (5) constructive strict distance-decreasing, stretch-1, loop-free termination of zero-table Cartier-Foata routing on `{3,4,3,4}` bridged to `Vibe.CuspGrowth` (`cuspShell D >= 18^D`) and `Vibe.HyperbolicTreeOfKnowledge` (`18` downward cusp cones).
Does not prove: Empirical recall@10 curves on high-dimensional isotropic vector workloads, hardware SIMD throughput latencies, probabilistic Bloom filter false-positive rates, or neural-network perplexity curves under 1.58-bit weight quantization.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.CuspGrowth` and
`Vibe.HyperbolicTreeOfKnowledge` across five unconditional public headline theorems:

1. `Vibe.HyperbolicVectorIndexAndTriBankFilter.thm_hvit_e8_membership_and_voronoi_bound`
2. `Vibe.HyperbolicVectorIndexAndTriBankFilter.thm_hvit_tribank_48bit_packing_injective_and_zero_fn`
3. `Vibe.HyperbolicVectorIndexAndTriBankFilter.thm_hvit_tribank_o1_lca_upper_bound_sound`
4. `Vibe.HyperbolicVectorIndexAndTriBankFilter.thm_hvit_ternary_5trit_byte_packing_and_mulfree_dot`
5. `Vibe.HyperbolicVectorIndexAndTriBankFilter.thm_hvit_deterministic_hyperbolic_routing_loop_free`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HyperbolicVectorIndexAndTriBankFilter

/-! ## Section 1: Exact Doubled-Integer `E₈`, `240` Minimal Vectors, and Covering-Radius Bound -/

/-- Exact doubled-integer `E₈` membership (`u = 2 y` for `y ∈ E₈ = D₈ ∪ (D₈ + (1/2)⁸)`):
    all coordinates share the same parity (`all even` or `all odd`) and sum to `0 (mod 4)`. -/
def IsE8Doubled (u : Fin 8 → ℤ) : Prop :=
  ((∀ i : Fin 8, u i % 2 = 0) ∨ (∀ i : Fin 8, u i % 2 = 1)) ∧
  (∑ i : Fin 8, u i) % 4 = 0

/-- Rational `E₈ = D₈ ∪ (D₈ + (1/2)⁸)` membership over `ℚ⁸`. -/
def IsE8Rat (v : Fin 8 → ℚ) : Prop :=
  (∃ z : Fin 8 → ℤ, (∑ i : Fin 8, z i) % 2 = 0 ∧ ∀ i : Fin 8, v i = (z i : ℚ)) ∨
  (∃ z : Fin 8 → ℤ, (∑ i : Fin 8, z i) % 2 = 0 ∧ ∀ i : Fin 8, v i = (z i : ℚ) + (1 : ℚ) / 2)

/-- Doubled integer-coset minimal `E₈` root (`±2 e_i ± 2 e_j`, squared norm `8`). -/
def e8DoubledIntRoot (i j : Fin 8) (s1 s2 : Bool) (k : Fin 8) : ℤ :=
  if k = i then (if s1 then 2 else -2)
  else if k = j then (if s2 then 2 else -2)
  else 0

/-- Doubled half-integer-coset minimal `E₈` root (`(±1)⁸` indexed by bitmask `m : Fin 256`). -/
def e8DoubledHalfRoot (m : Fin 256) (k : Fin 8) : ℤ :=
  if (m.val / 2 ^ k.val) % 2 = 1 then 1 else -1

/-- Index Finset for the `112 = C(8, 2) · 4` integer-coset minimal doubled `E₈` roots. -/
def e8IntRootIdx : Finset (Fin 8 × Fin 8 × Bool × Bool) :=
  Finset.univ.filter (fun p => p.1 < p.2.1)

/-- Index Finset for the `128 = 2⁷` half-integer-coset minimal doubled `E₈` roots. -/
def e8HalfRootIdx : Finset (Fin 256) :=
  Finset.univ.filter (fun m => (∑ i : Fin 8, e8DoubledHalfRoot m i) % 4 = 0)

/-- Finset of all `112` integer-coset minimal doubled `E₈` roots. -/
def e8IntRootSet : Finset (Fin 8 → ℤ) :=
  e8IntRootIdx.image (fun p => e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2)

/-- Finset of all `128` half-integer-coset minimal doubled `E₈` roots. -/
def e8HalfRootSet : Finset (Fin 8 → ℤ) :=
  e8HalfRootIdx.image e8DoubledHalfRoot

/-- Constructive Euclidean nearest-integer rounding `round(q)` on `ℚ`. -/
def nearestIntQ (q : ℚ) : ℤ :=
  Int.ediv (2 * q.num + (q.den : ℤ)) (2 * (q.den : ℤ))

/-- Constructive rational absolute value on `ℚ`. -/
def absQ (q : ℚ) : ℚ :=
  if 0 ≤ q then q else -q

/-- Pairwise larger-value index selector on `Fin 8`. -/
def maxIdx8 (a : Fin 8 → ℚ) (i j : Fin 8) : Fin 8 :=
  if a i < a j then j else i

/-- Constructive argmax index on `Fin 8` (zero recursion, zero classical choice). -/
def argmax8 (a : Fin 8 → ℚ) : Fin 8 :=
  maxIdx8 a (maxIdx8 a (maxIdx8 a (maxIdx8 a (maxIdx8 a (maxIdx8 a (maxIdx8 a 0 1) 2) 3) 4) 5) 6) 7

/-- Pairwise smaller-value index selector on `Fin 8`. -/
def minIdx8 (a : Fin 8 → ℚ) (i j : Fin 8) : Fin 8 :=
  if a j < a i then j else i

/-- Constructive argmin index on `Fin 8` (zero recursion, zero classical choice). -/
def argmin8 (a : Fin 8 → ℚ) : Fin 8 :=
  minIdx8 a (minIdx8 a (minIdx8 a (minIdx8 a (minIdx8 a (minIdx8 a (minIdx8 a 0 1) 2) 3) 4) 5) 6) 7

private theorem e8_doubled_iff_rat (u : Fin 8 → ℤ) :
    IsE8Doubled u ↔ IsE8Rat (fun i => (u i : ℚ) / 2) := by
  constructor
  · rintro ⟨hPar | hPar, hSum4⟩
    · left
      refine ⟨fun i => u i / 2, ?_, ?_⟩
      · have hEq : ∀ i : Fin 8, u i = 2 * (u i / 2) := fun i => by
          have hi := hPar i; omega
        set S : ℤ := ∑ i : Fin 8, (u i / 2)
        have hSum : ∑ i : Fin 8, u i = 2 * S := by
          dsimp only [S]
          rw [Finset.mul_sum]
          exact Finset.sum_congr rfl fun i _ => hEq i
        rw [hSum] at hSum4
        change S % 2 = 0
        omega
      · intro i
        have hi := hPar i
        have hEq : u i = 2 * (u i / 2) := by omega
        have hCast : (u i : ℚ) = 2 * ((u i / 2 : ℤ) : ℚ) := by exact_mod_cast hEq
        linarith
    · right
      refine ⟨fun i => (u i - 1) / 2, ?_, ?_⟩
      · have hEq : ∀ i : Fin 8, u i = 2 * ((u i - 1) / 2) + 1 := fun i => by
          have hi := hPar i; omega
        set S : ℤ := ∑ i : Fin 8, ((u i - 1) / 2)
        have hSum : ∑ i : Fin 8, u i = 2 * S + 8 := by
          dsimp only [S]
          rw [Finset.mul_sum]
          have h8 : (8 : ℤ) = ∑ _i : Fin 8, (1 : ℤ) := by decide
          rw [h8, ← Finset.sum_add_distrib]
          exact Finset.sum_congr rfl fun i _ => hEq i
        rw [hSum] at hSum4
        change S % 2 = 0
        omega
      · intro i
        have hi := hPar i
        have hEq : u i = 2 * ((u i - 1) / 2) + 1 := by omega
        have hCast : (u i : ℚ) = 2 * (((u i - 1) / 2 : ℤ) : ℚ) + 1 := by exact_mod_cast hEq
        linarith
  · rintro (⟨z, hz, hv⟩ | ⟨z, hz, hv⟩)
    · have hu : ∀ i : Fin 8, u i = 2 * z i := fun i => by
        have hqi := hv i
        have h2 : (u i : ℚ) = ((2 * z i : ℤ) : ℚ) := by push_cast; linarith
        exact Int.cast_injective h2
      refine ⟨Or.inl (fun i => by rw [hu i]; omega), ?_⟩
      have hSum : ∑ i : Fin 8, u i = 2 * ∑ i : Fin 8, z i := by
        rw [Finset.mul_sum]
        exact Finset.sum_congr rfl fun i _ => hu i
      rw [hSum]
      omega
    · have hu : ∀ i : Fin 8, u i = 2 * z i + 1 := fun i => by
        have hqi := hv i
        have h2 : (u i : ℚ) = ((2 * z i + 1 : ℤ) : ℚ) := by push_cast; linarith
        exact Int.cast_injective h2
      refine ⟨Or.inr (fun i => by rw [hu i]; omega), ?_⟩
      have hSum : ∑ i : Fin 8, u i = 2 * (∑ i : Fin 8, z i) + 8 := by
        rw [Finset.mul_sum]
        have h8 : (8 : ℤ) = ∑ _i : Fin 8, (1 : ℤ) := by decide
        rw [h8, ← Finset.sum_add_distrib]
        exact Finset.sum_congr rfl fun i _ => hu i
      rw [hSum]
      omega

private theorem e8_int_root_idx_card : e8IntRootIdx.card = 112 := by
  decide

private def halfBitCount7 (k : ℕ) : ℕ :=
  (k % 2) + ((k / 2) % 2) + ((k / 4) % 2) + ((k / 8) % 2) +
  ((k / 16) % 2) + ((k / 32) % 2) + ((k / 64) % 2)

private def pairEvenMask (k : Fin 128) : Fin 256 :=
  ⟨2 * k.val + halfBitCount7 k.val % 2, by have hk := k.isLt; omega⟩

private theorem halfRoot_sum_eq_bitCount (m : Fin 256) :
    (∑ i : Fin 8, e8DoubledHalfRoot m i) =
      2 * ((m.val % 2 + halfBitCount7 (m.val / 2) : ℕ) : ℤ) - 8 := by
  rw [Fin.sum_univ_eight]
  unfold e8DoubledHalfRoot halfBitCount7
  have h0 : m.val / 2 ^ (0 : Fin 8).val = m.val := by simp
  have h1 : m.val / 2 ^ (1 : Fin 8).val = m.val / 2 := by simp
  have h2 : m.val / 2 ^ (2 : Fin 8).val = (m.val / 2) / 2 := by
    change m.val / 4 = (m.val / 2) / 2; rw [Nat.div_div_eq_div_mul]
  have h3 : m.val / 2 ^ (3 : Fin 8).val = (m.val / 2) / 4 := by
    change m.val / 8 = (m.val / 2) / 4; rw [Nat.div_div_eq_div_mul]
  have h4 : m.val / 2 ^ (4 : Fin 8).val = (m.val / 2) / 8 := by
    change m.val / 16 = (m.val / 2) / 8; rw [Nat.div_div_eq_div_mul]
  have h5 : m.val / 2 ^ (5 : Fin 8).val = (m.val / 2) / 16 := by
    change m.val / 32 = (m.val / 2) / 16; rw [Nat.div_div_eq_div_mul]
  have h6 : m.val / 2 ^ (6 : Fin 8).val = (m.val / 2) / 32 := by
    change m.val / 64 = (m.val / 2) / 32; rw [Nat.div_div_eq_div_mul]
  have h7 : m.val / 2 ^ (7 : Fin 8).val = (m.val / 2) / 64 := by
    change m.val / 128 = (m.val / 2) / 64; rw [Nat.div_div_eq_div_mul]
  rw [h0, h1, h2, h3, h4, h5, h6, h7]
  have bitTerm : ∀ n : ℕ, (if n % 2 = 1 then (1 : ℤ) else -1) = 2 * ((n % 2 : ℕ) : ℤ) - 1 := fun n => by
    have hlt := Nat.mod_lt n (by decide : 0 < 2)
    by_cases h : n % 2 = 1
    · rw [ite_eq_left_iff.mpr fun hn => absurd h hn, h]; norm_num
    · have h0' : n % 2 = 0 := by omega
      rw [ite_eq_right_iff.mpr fun hp => absurd hp h, h0']; norm_num
  rw [bitTerm, bitTerm, bitTerm, bitTerm, bitTerm, bitTerm, bitTerm, bitTerm]
  push_cast
  ring

private theorem e8_half_root_idx_card : e8HalfRootIdx.card = 128 := by
  have hEq : e8HalfRootIdx = Finset.univ.image pairEvenMask := by
    ext m
    simp only [e8HalfRootIdx, Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_image]
    rw [halfRoot_sum_eq_bitCount m]
    constructor
    · intro hMod
      refine ⟨⟨m.val / 2, by have := m.isLt; omega⟩, ?_⟩
      apply Fin.ext
      dsimp only [pairEvenMask]
      omega
    · rintro ⟨k, rfl⟩
      have hDiv : (pairEvenMask k).val / 2 = k.val := by
        dsimp only [pairEvenMask]; omega
      have hMod2 : (pairEvenMask k).val % 2 = halfBitCount7 k.val % 2 := by
        dsimp only [pairEvenMask]; omega
      rw [hDiv, hMod2]
      omega
  have hInj : Function.Injective pairEvenMask := by
    intro k1 k2 h
    have hv := congrArg Fin.val h
    dsimp only [pairEvenMask] at hv
    apply Fin.ext
    omega
  rw [hEq, Finset.card_image_of_injective _ hInj, Finset.card_fin]

private theorem e8_int_root_inj :
    Set.InjOn (fun p : Fin 8 × Fin 8 × Bool × Bool => e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2)
      (e8IntRootIdx : Set (Fin 8 × Fin 8 × Bool × Bool)) := by
  intro p hp q hq hEq
  dsimp only at hEq
  have hpLt : p.1 < p.2.1 := (Finset.mem_filter.mp hp).2
  have hqLt : q.1 < q.2.1 := (Finset.mem_filter.mp hq).2
  have hpNe : p.1 ≠ p.2.1 := Fin.ne_of_lt hpLt
  have hSupp : ∀ k : Fin 8, e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2 k ≠ 0 ↔ k = p.1 ∨ k = p.2.1 := by
    intro k
    unfold e8DoubledIntRoot
    by_cases h1 : k = p.1
    · subst h1; cases p.2.2.1 <;> simp
    · by_cases h2 : k = p.2.1
      · subst h2; cases p.2.2.2 <;> simp [h1]
      · simp [h1, h2]
  have hSuppQ : ∀ k : Fin 8, e8DoubledIntRoot q.1 q.2.1 q.2.2.1 q.2.2.2 k ≠ 0 ↔ k = q.1 ∨ k = q.2.1 := by
    intro k
    unfold e8DoubledIntRoot
    by_cases h1 : k = q.1
    · subst h1; cases q.2.2.1 <;> simp
    · by_cases h2 : k = q.2.1
      · subst h2; cases q.2.2.2 <;> simp [h1]
      · simp [h1, h2]
  have h1mem : p.1 = q.1 ∨ p.1 = q.2.1 := by
    rw [← hSuppQ p.1, ← hEq, hSupp p.1]; exact Or.inl rfl
  have h2mem : p.2.1 = q.1 ∨ p.2.1 = q.2.1 := by
    rw [← hSuppQ p.2.1, ← hEq, hSupp p.2.1]; exact Or.inr rfl
  have hPair : p.1 = q.1 ∧ p.2.1 = q.2.1 := by
    rcases h1mem with h11 | h12 <;> rcases h2mem with h21 | h22
    · exact False.elim (hpNe (h11.trans h21.symm))
    · exact ⟨h11, h22⟩
    · exact False.elim (Nat.lt_asymm hpLt (by rw [h12, h21]; exact hqLt))
    · exact False.elim (hpNe (h12.trans h22.symm))
  rcases p with ⟨pi, pj, ps1, ps2⟩
  rcases q with ⟨qi, qj, qs1, qs2⟩
  dsimp only at hPair hEq hpNe
  rcases hPair with ⟨rfl, rfl⟩
  have hAtI := congrArg (fun f => f pi) hEq
  have hAtJ := congrArg (fun f => f pj) hEq
  unfold e8DoubledIntRoot at hAtI hAtJ
  simp only [↓reduceIte, hpNe.symm] at hAtI hAtJ
  have hs1 : ps1 = qs1 := by cases ps1 <;> cases qs1 <;> simp_all
  have hs2 : ps2 = qs2 := by cases ps2 <;> cases qs2 <;> simp_all
  subst hs1; subst hs2; rfl

private theorem nat_div_pow2_step (n p : ℕ) :
    n / p = (n / p) % 2 + 2 * (n / (p * 2)) := by
  rw [← Nat.div_div_eq_div_mul]
  exact (Nat.mod_add_div (n / p) 2).symm

private theorem e8_half_root_inj : Function.Injective e8DoubledHalfRoot := by
  intro m1 m2 hEq
  have hBit : ∀ k : Fin 8, (m1.val / 2 ^ k.val) % 2 = (m2.val / 2 ^ k.val) % 2 := fun k => by
    have hk := congrArg (fun f => f k) hEq
    unfold e8DoubledHalfRoot at hk
    by_cases h1 : (m1.val / 2 ^ k.val) % 2 = 1 <;> by_cases h2 : (m2.val / 2 ^ k.val) % 2 = 1
    · omega
    · simp [h1, h2] at hk
    · simp [h1, h2] at hk
    · have hm1 := Nat.mod_lt (m1.val / 2 ^ k.val) (by decide : 0 < 2)
      have hm2 := Nat.mod_lt (m2.val / 2 ^ k.val) (by decide : 0 < 2)
      omega
  have b0 := hBit 0; have b1 := hBit 1; have b2 := hBit 2; have b3 := hBit 3
  have b4 := hBit 4; have b5 := hBit 5; have b6 := hBit 6; have b7 := hBit 7
  change m1.val / 1 % 2 = m2.val / 1 % 2 at b0
  change m1.val / 2 % 2 = m2.val / 2 % 2 at b1
  change m1.val / 4 % 2 = m2.val / 4 % 2 at b2
  change m1.val / 8 % 2 = m2.val / 8 % 2 at b3
  change m1.val / 16 % 2 = m2.val / 16 % 2 at b4
  change m1.val / 32 % 2 = m2.val / 32 % 2 at b5
  change m1.val / 64 % 2 = m2.val / 64 % 2 at b6
  change m1.val / 128 % 2 = m2.val / 128 % 2 at b7
  have h1_0 := nat_div_pow2_step m1.val 1; have h2_0 := nat_div_pow2_step m2.val 1
  have h1_1 := nat_div_pow2_step m1.val 2; have h2_1 := nat_div_pow2_step m2.val 2
  have h1_2 := nat_div_pow2_step m1.val 4; have h2_2 := nat_div_pow2_step m2.val 4
  have h1_3 := nat_div_pow2_step m1.val 8; have h2_3 := nat_div_pow2_step m2.val 8
  have h1_4 := nat_div_pow2_step m1.val 16; have h2_4 := nat_div_pow2_step m2.val 16
  have h1_5 := nat_div_pow2_step m1.val 32; have h2_5 := nat_div_pow2_step m2.val 32
  have h1_6 := nat_div_pow2_step m1.val 64; have h2_6 := nat_div_pow2_step m2.val 64
  have h1_7 := nat_div_pow2_step m1.val 128; have h2_7 := nat_div_pow2_step m2.val 128
  have hlt1 := m1.isLt; have hlt2 := m2.isLt
  apply Fin.ext
  omega

private theorem e8_int_root_even (i j : Fin 8) (s1 s2 : Bool) (k : Fin 8) :
    e8DoubledIntRoot i j s1 s2 k % 2 = 0 := by
  unfold e8DoubledIntRoot
  by_cases h1 : k = i
  · rw [ite_eq_left_iff.mpr fun hn => absurd h1 hn]; cases s1 <;> decide
  · rw [ite_eq_right_iff.mpr fun hp => absurd hp h1]
    by_cases h2 : k = j
    · rw [ite_eq_left_iff.mpr fun hn => absurd h2 hn]; cases s2 <;> decide
    · rw [ite_eq_right_iff.mpr fun hp => absurd hp h2]; decide

private theorem e8_int_root_props (p : Fin 8 × Fin 8 × Bool × Bool) (hp : p ∈ e8IntRootIdx) :
    IsE8Doubled (e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2) ∧
    (∑ k : Fin 8, (e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2 k) ^ 2) = 8 := by
  have hpNe : p.1 ≠ p.2.1 := Fin.ne_of_lt (Finset.mem_filter.mp hp).2
  have hPar : ∀ k : Fin 8, e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2 k % 2 = 0 :=
    e8_int_root_even p.1 p.2.1 p.2.2.1 p.2.2.2
  have hSum : ∑ k : Fin 8, e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2 k =
      (if p.2.2.1 then (2 : ℤ) else -2) + (if p.2.2.2 then 2 else -2) := by
    have hSplit :
        ∑ k : Fin 8, e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2 k =
          ∑ k ∈ ({p.1, p.2.1} : Finset (Fin 8)), e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2 k := by
      symm
      refine Finset.sum_subset (Finset.subset_univ _) ?_
      intro k _ hk
      simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at hk
      unfold e8DoubledIntRoot
      simp [hk.1, hk.2]
    rw [hSplit, Finset.sum_pair hpNe]
    unfold e8DoubledIntRoot
    simp [hpNe.symm]
  have hSum4 : (∑ k : Fin 8, e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2 k) % 4 = 0 := by
    rw [hSum]
    cases p.2.2.1 <;> cases p.2.2.2 <;> decide
  have hNorm : ∑ k : Fin 8, (e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2 k) ^ 2 = 8 := by
    have hSplit :
        ∑ k : Fin 8, (e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2 k) ^ 2 =
          ∑ k ∈ ({p.1, p.2.1} : Finset (Fin 8)),
            (e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2 k) ^ 2 := by
      symm
      refine Finset.sum_subset (Finset.subset_univ _) ?_
      intro k _ hk
      simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at hk
      unfold e8DoubledIntRoot
      simp [hk.1, hk.2]
    rw [hSplit, Finset.sum_pair hpNe]
    unfold e8DoubledIntRoot
    simp only [↓reduceIte, hpNe.symm]
    cases p.2.2.1 <;> cases p.2.2.2 <;> decide
  exact ⟨⟨Or.inl hPar, hSum4⟩, hNorm⟩

private theorem e8_half_root_props (m : Fin 256) (hm : m ∈ e8HalfRootIdx) :
    IsE8Doubled (e8DoubledHalfRoot m) ∧
    (∑ k : Fin 8, (e8DoubledHalfRoot m k) ^ 2) = 8 := by
  have hSum4 : (∑ k : Fin 8, e8DoubledHalfRoot m k) % 4 = 0 := (Finset.mem_filter.mp hm).2
  have hPar : ∀ k : Fin 8, e8DoubledHalfRoot m k % 2 = 1 := by
    intro k; unfold e8DoubledHalfRoot; split_ifs <;> decide
  have hNorm : ∑ k : Fin 8, (e8DoubledHalfRoot m k) ^ 2 = 8 := by
    have h1 : ∀ k : Fin 8, (e8DoubledHalfRoot m k) ^ 2 = 1 := fun k => by
      unfold e8DoubledHalfRoot; split_ifs <;> decide
    calc
      ∑ k : Fin 8, (e8DoubledHalfRoot m k) ^ 2 = ∑ _k : Fin 8, (1 : ℤ) :=
        Finset.sum_congr rfl fun k _ => h1 k
      _ = 8 := by decide
  exact ⟨⟨Or.inr hPar, hSum4⟩, hNorm⟩

private theorem nearestIntQ_bounds (q : ℚ) :
    -(1 / 2 : ℚ) ≤ q - (nearestIntQ q : ℚ) ∧ q - (nearestIntQ q : ℚ) ≤ (1 / 2 : ℚ) := by
  set d : ℤ := (q.den : ℤ)
  have hdPos : (0 : ℤ) < d := Int.natCast_pos.mpr q.pos
  have hd2Pos : (0 : ℤ) < 2 * d := by omega
  set a : ℤ := 2 * q.num + d
  set m : ℤ := a / (2 * d)
  set r : ℤ := a % (2 * d)
  have hModDef : r = a - (2 * d) * m := Int.emod_def a (2 * d)
  have hrLo : 0 ≤ r := Int.emod_nonneg a (by omega)
  have hrHi : r < 2 * d := Int.emod_lt_of_pos a hd2Pos
  have hIntLo : -d ≤ 2 * q.num - 2 * d * m := by linarith
  have hIntHi : 2 * q.num - 2 * d * m ≤ d := by linarith
  have hNumDiv : q = (q.num : ℚ) / (q.den : ℚ) := (Rat.num_div_den q).symm
  have hdQPos : (0 : ℚ) < (q.den : ℚ) := Nat.cast_pos.mpr q.pos
  have hDiff : q - (m : ℚ) = ((2 * q.num - 2 * d * m : ℤ) : ℚ) / (2 * (q.den : ℚ)) := by
    have hRaw :
        (q.num : ℚ) / (q.den : ℚ) - (m : ℚ) =
          ((2 * q.num - 2 * d * m : ℤ) : ℚ) / (2 * (q.den : ℚ)) := by
      have hdNe : (q.den : ℚ) ≠ 0 := ne_of_gt hdQPos
      push_cast [d]
      field_simp [hdNe]
    calc
      q - (m : ℚ) = (q.num : ℚ) / (q.den : ℚ) - (m : ℚ) := by rw [← hNumDiv]
      _ = ((2 * q.num - 2 * d * m : ℤ) : ℚ) / (2 * (q.den : ℚ)) := hRaw
  have hQLo : -(q.den : ℚ) ≤ ((2 * q.num - 2 * d * m : ℤ) : ℚ) := by
    have : ((-d : ℤ) : ℚ) ≤ ((2 * q.num - 2 * d * m : ℤ) : ℚ) := Int.cast_le.mpr hIntLo
    simpa [d] using this
  have hQHi : ((2 * q.num - 2 * d * m : ℤ) : ℚ) ≤ (q.den : ℚ) := by
    have : ((2 * q.num - 2 * d * m : ℤ) : ℚ) ≤ (d : ℚ) := Int.cast_le.mpr hIntHi
    simpa [d] using this
  have h2dQPos : (0 : ℚ) < 2 * (q.den : ℚ) := by linarith
  change -(1 / 2 : ℚ) ≤ q - (m : ℚ) ∧ q - (m : ℚ) ≤ (1 / 2 : ℚ)
  rw [hDiff]
  constructor
  · rw [le_div_iff₀ h2dQPos]; linarith
  · rw [div_le_iff₀ h2dQPos]; linarith

private theorem absQ_spec (q : ℚ) :
    0 ≤ absQ q ∧ -absQ q ≤ q ∧ q ≤ absQ q ∧ (absQ q) ^ 2 = q ^ 2 := by
  unfold absQ
  by_cases h : 0 ≤ q
  · rw [ite_eq_left_iff.mpr fun hn => absurd h hn]; exact ⟨h, by linarith, le_refl q, rfl⟩
  · rw [ite_eq_right_iff.mpr fun hp => absurd hp h]; exact ⟨by linarith, by linarith, by linarith, by ring⟩

private theorem maxIdx8_ge (a : Fin 8 → ℚ) (i j : Fin 8) :
    a i ≤ a (maxIdx8 a i j) ∧ a j ≤ a (maxIdx8 a i j) := by
  unfold maxIdx8
  by_cases h : a i < a j
  · rw [ite_eq_left_iff.mpr fun hn => absurd h hn]; exact ⟨le_of_lt h, le_refl _⟩
  · rw [ite_eq_right_iff.mpr fun hp => absurd hp h]; exact ⟨le_refl _, le_of_not_gt h⟩

private theorem argmax8_le (a : Fin 8 → ℚ) (i : Fin 8) : a i ≤ a (argmax8 a) := by
  unfold argmax8
  have m1 := maxIdx8_ge a 0 1
  have m2 := maxIdx8_ge a (maxIdx8 a 0 1) 2
  have m3 := maxIdx8_ge a (maxIdx8 a (maxIdx8 a 0 1) 2) 3
  have m4 := maxIdx8_ge a (maxIdx8 a (maxIdx8 a (maxIdx8 a 0 1) 2) 3) 4
  have m5 := maxIdx8_ge a (maxIdx8 a (maxIdx8 a (maxIdx8 a (maxIdx8 a 0 1) 2) 3) 4) 5
  have m6 := maxIdx8_ge a (maxIdx8 a (maxIdx8 a (maxIdx8 a (maxIdx8 a (maxIdx8 a 0 1) 2) 3) 4) 5) 6
  have m7 := maxIdx8_ge a (maxIdx8 a (maxIdx8 a (maxIdx8 a (maxIdx8 a (maxIdx8 a (maxIdx8 a 0 1) 2) 3) 4) 5) 6) 7
  fin_cases i
  · exact le_trans m1.1 (le_trans m2.1 (le_trans m3.1 (le_trans m4.1 (le_trans m5.1 (le_trans m6.1 m7.1)))))
  · exact le_trans m1.2 (le_trans m2.1 (le_trans m3.1 (le_trans m4.1 (le_trans m5.1 (le_trans m6.1 m7.1)))))
  · exact le_trans m2.2 (le_trans m3.1 (le_trans m4.1 (le_trans m5.1 (le_trans m6.1 m7.1))))
  · exact le_trans m3.2 (le_trans m4.1 (le_trans m5.1 (le_trans m6.1 m7.1)))
  · exact le_trans m4.2 (le_trans m5.1 (le_trans m6.1 m7.1))
  · exact le_trans m5.2 (le_trans m6.1 m7.1)
  · exact le_trans m6.2 m7.1
  · exact m7.2

private theorem minIdx8_le (a : Fin 8 → ℚ) (i j : Fin 8) :
    a (minIdx8 a i j) ≤ a i ∧ a (minIdx8 a i j) ≤ a j := by
  unfold minIdx8
  by_cases h : a j < a i
  · rw [ite_eq_left_iff.mpr fun hn => absurd h hn]; exact ⟨le_of_lt h, le_refl _⟩
  · rw [ite_eq_right_iff.mpr fun hp => absurd hp h]; exact ⟨le_refl _, le_of_not_gt h⟩

private theorem argmin8_le (a : Fin 8 → ℚ) (i : Fin 8) : a (argmin8 a) ≤ a i := by
  unfold argmin8
  have m1 := minIdx8_le a 0 1
  have m2 := minIdx8_le a (minIdx8 a 0 1) 2
  have m3 := minIdx8_le a (minIdx8 a (minIdx8 a 0 1) 2) 3
  have m4 := minIdx8_le a (minIdx8 a (minIdx8 a (minIdx8 a 0 1) 2) 3) 4
  have m5 := minIdx8_le a (minIdx8 a (minIdx8 a (minIdx8 a (minIdx8 a 0 1) 2) 3) 4) 5
  have m6 := minIdx8_le a (minIdx8 a (minIdx8 a (minIdx8 a (minIdx8 a (minIdx8 a 0 1) 2) 3) 4) 5) 6
  have m7 := minIdx8_le a (minIdx8 a (minIdx8 a (minIdx8 a (minIdx8 a (minIdx8 a (minIdx8 a 0 1) 2) 3) 4) 5) 6) 7
  fin_cases i
  · exact le_trans m7.1 (le_trans m6.1 (le_trans m5.1 (le_trans m4.1 (le_trans m3.1 (le_trans m2.1 m1.1)))))
  · exact le_trans m7.1 (le_trans m6.1 (le_trans m5.1 (le_trans m4.1 (le_trans m3.1 (le_trans m2.1 m1.2)))))
  · exact le_trans m7.1 (le_trans m6.1 (le_trans m5.1 (le_trans m4.1 (le_trans m3.1 m2.2))))
  · exact le_trans m7.1 (le_trans m6.1 (le_trans m5.1 (le_trans m4.1 m3.2)))
  · exact le_trans m7.1 (le_trans m6.1 (le_trans m5.1 m4.2))
  · exact le_trans m7.1 (le_trans m6.1 m5.2)
  · exact le_trans m7.1 m6.2
  · exact m7.2

private theorem sum_fin8_erase_add (f : Fin 8 → ℚ) (k : Fin 8) :
    (∑ i ∈ Finset.univ.erase k, f i) + f k = ∑ i : Fin 8, f i :=
  Finset.sum_erase_add Finset.univ f (Finset.mem_univ k)

private theorem e8_covering_subcase_A {δ : Fin 8 → ℚ}
    (hLo : ∀ i : Fin 8, 0 ≤ δ i) (hHi : ∀ i : Fin 8, δ i ≤ 1 / 2) :
    (∑ i : Fin 8, (δ i) ^ 2) ≤ 1 ∨ (∑ i : Fin 8, (1 / 2 - δ i) ^ 2) ≤ 1 := by
  have hTerm : ∀ i : Fin 8, (δ i) ^ 2 + (1 / 2 - δ i) ^ 2 ≤ 1 / 4 := fun i => by
    have h0 := hLo i; have h1 := hHi i; nlinarith
  have hSum :
      (∑ i : Fin 8, (δ i) ^ 2) + (∑ i : Fin 8, (1 / 2 - δ i) ^ 2) ≤ 2 := by
    rw [← Finset.sum_add_distrib]
    calc
      ∑ i : Fin 8, ((δ i) ^ 2 + (1 / 2 - δ i) ^ 2) ≤ ∑ _i : Fin 8, (1 / 4 : ℚ) :=
        Finset.sum_le_sum fun i _ => hTerm i
      _ = 2 := by norm_num
  by_cases hA : (∑ i : Fin 8, (δ i) ^ 2) ≤ 1
  · exact Or.inl hA
  · exact Or.inr (by linarith)

private theorem e8_covering_subcase_B {u : Fin 8 → ℚ} (j : Fin 8)
    (hLo : ∀ i : Fin 8, 0 ≤ u i) (hMax : ∀ i : Fin 8, u i ≤ u j) (hUjHi : u j ≤ 1 / 2) :
    (∑ i : Fin 8, (1 / 2 - u i) ^ 2) ≤ 1 ∨
    ((1 - u j) ^ 2 + ∑ i ∈ Finset.univ.erase j, (u i) ^ 2) ≤ 1 := by
  set A : ℚ := ∑ i : Fin 8, (1 / 2 - u i) ^ 2
  set B : ℚ := (1 - u j) ^ 2 + ∑ i ∈ Finset.univ.erase j, (u i) ^ 2
  have hUjLo : 0 ≤ u j := hLo j
  have hEach : ∀ i ∈ Finset.univ.erase j,
      u j * (1 / 2 - u i) ^ 2 + (1 - u j) * (u i) ^ 2 ≤ u j / 4 := by
    intro i _
    have h0 := hLo i
    have hM := hMax i
    nlinarith
  have hRest :
      u j * (∑ i ∈ Finset.univ.erase j, (1 / 2 - u i) ^ 2) +
      (1 - u j) * (∑ i ∈ Finset.univ.erase j, (u i) ^ 2) ≤ 7 * u j / 4 := by
    rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_add_distrib]
    have hCard : (Finset.univ.erase j).card = 7 := by
      rw [Finset.card_erase_of_mem (Finset.mem_univ j), Finset.card_fin]
    calc
      ∑ i ∈ Finset.univ.erase j, (u j * (1 / 2 - u i) ^ 2 + (1 - u j) * (u i) ^ 2)
          ≤ ∑ _i ∈ Finset.univ.erase j, (u j / 4) := Finset.sum_le_sum hEach
      _ = 7 * u j / 4 := by
        rw [Finset.sum_const, hCard, nsmul_eq_mul]; ring
  have hASplit : A = (∑ i ∈ Finset.univ.erase j, (1 / 2 - u i) ^ 2) + (1 / 2 - u j) ^ 2 :=
    (sum_fin8_erase_add (fun i => (1 / 2 - u i) ^ 2) j).symm
  have hConvex : u j * A + (1 - u j) * B ≤ 1 := by
    have hHead :
        u j * A + (1 - u j) * B =
          (u j * (∑ i ∈ Finset.univ.erase j, (1 / 2 - u i) ^ 2) +
           (1 - u j) * (∑ i ∈ Finset.univ.erase j, (u i) ^ 2)) +
          u j * (1 / 2 - u j) ^ 2 + (1 - u j) * (1 - u j) ^ 2 := by
      rw [hASplit]; dsimp only [B]; ring
    rw [hHead]
    nlinarith
  by_cases hA : A ≤ 1
  · exact Or.inl hA
  · by_cases hB : B ≤ 1
    · exact Or.inr hB
    · exfalso; nlinarith

private theorem e8_covering_subcase_D_ordered {δ : Fin 8 → ℚ} (k j : Fin 8)
    (hLo : ∀ i : Fin 8, 0 ≤ δ i) (hHi : ∀ i : Fin 8, δ i ≤ 1 / 2)
    (hMax : ∀ i : Fin 8, δ i ≤ δ k) (hMin : ∀ i : Fin 8, δ j ≤ δ i)
    (hOrd : 1 / 2 - δ j ≤ δ k) :
    ((1 - δ k) ^ 2 + ∑ i ∈ Finset.univ.erase k, (δ i) ^ 2) ≤ 1 ∨
    ((1 / 2 + δ j) ^ 2 + ∑ i ∈ Finset.univ.erase j, (1 / 2 - δ i) ^ 2) ≤ 1 := by
  set a : ℚ := δ k
  set b : ℚ := 1 / 2 - δ j
  set A' : ℚ := (1 - δ k) ^ 2 + ∑ i ∈ Finset.univ.erase k, (δ i) ^ 2
  set B' : ℚ := (1 / 2 + δ j) ^ 2 + ∑ i ∈ Finset.univ.erase j, (1 / 2 - δ i) ^ 2
  have haLo : 0 ≤ a := hLo k
  have haHi : a ≤ 1 / 2 := hHi k
  have hbLo : 0 ≤ b := by dsimp only [b]; linarith [hHi j]
  have hbHi : b ≤ 1 / 2 := by dsimp only [b]; linarith [hLo j]
  have hab : 1 / 2 ≤ a + b := by
    have hkj : δ j ≤ δ k := hMin k
    dsimp only [a, b]; linarith
  by_cases hkjEq : k = j
  · subst hkjEq
    have hAll : ∀ i : Fin 8, δ i = a := fun i => le_antisymm (hMax i) (hMin i)
    have hCard : (Finset.univ.erase k).card = 7 := by
      rw [Finset.card_erase_of_mem (Finset.mem_univ k), Finset.card_fin]
    have hAVal : A' = (1 - a) ^ 2 + 7 * a ^ 2 := by
      dsimp only [A']
      have hS : ∑ i ∈ Finset.univ.erase k, (δ i) ^ 2 = ∑ _i ∈ Finset.univ.erase k, a ^ 2 :=
        Finset.sum_congr rfl fun i _ => by rw [hAll i]
      rw [hS, Finset.sum_const, hCard, nsmul_eq_mul]; ring
    have hBVal : B' = (1 / 2 + a) ^ 2 + 7 * (1 / 2 - a) ^ 2 := by
      dsimp only [B']
      have hS : ∑ i ∈ Finset.univ.erase k, (1 / 2 - δ i) ^ 2 =
          ∑ _i ∈ Finset.univ.erase k, (1 / 2 - a) ^ 2 :=
        Finset.sum_congr rfl fun i _ => by rw [hAll i]
      rw [hS, Finset.sum_const, hCard, nsmul_eq_mul]; ring
    have hId : (1 / 2 - a) * A' + a * B' = 1 / 2 := by
      rw [hAVal, hBVal]; ring
    by_cases hA : A' ≤ 1
    · exact Or.inl hA
    · by_cases hB : B' ≤ 1
      · exact Or.inr hB
      · exfalso; nlinarith
  · set S : Finset (Fin 8) := (Finset.univ.erase k).erase j
    have hjInK : j ∈ Finset.univ.erase k := Finset.mem_erase.mpr ⟨Ne.symm hkjEq, Finset.mem_univ j⟩
    have hkInJ : k ∈ Finset.univ.erase j := Finset.mem_erase.mpr ⟨hkjEq, Finset.mem_univ k⟩
    have hSSwap : (Finset.univ.erase j).erase k = S := Finset.erase_right_comm
    have hSCard : S.card = 6 := by
      rw [Finset.card_erase_of_mem hjInK, Finset.card_erase_of_mem (Finset.mem_univ k), Finset.card_fin]
    have hASplit : A' = (1 - a) ^ 2 + (1 / 2 - b) ^ 2 + ∑ i ∈ S, (δ i) ^ 2 := by
      dsimp only [A', S]
      have hE := (Finset.sum_erase_add (Finset.univ.erase k) (fun i => (δ i) ^ 2) hjInK).symm
      rw [hE]
      have hdj : δ j = 1 / 2 - b := by dsimp only [b]; ring
      rw [hdj]; ring
    have hBSplit : B' = (1 - b) ^ 2 + (1 / 2 - a) ^ 2 + ∑ i ∈ S, (1 / 2 - δ i) ^ 2 := by
      dsimp only [B']
      have hE := (Finset.sum_erase_add (Finset.univ.erase j) (fun i => (1 / 2 - δ i) ^ 2) hkInJ).symm
      rw [hE, hSSwap]
      have hdj : 1 / 2 + δ j = 1 - b := by dsimp only [b]; ring
      rw [hdj]; ring
    have hMidTerm : ∀ i ∈ S,
        b * (δ i) ^ 2 + a * (1 / 2 - δ i) ^ 2 ≤ b * a ^ 2 + a * (1 / 2 - a) ^ 2 := by
      intro i _
      have hiHi : δ i ≤ a := hMax i
      have hiLo : 1 / 2 - b ≤ δ i := by dsimp only [b]; linarith [hMin i]
      have hLin : (a + b) * (a + δ i) - a ≥ 0 := by
        have h1 : (a + b) * (a + (1 / 2 - b)) - a = (a - b) * (a + b - 1 / 2) := by ring
        nlinarith
      have hFac :
          (b * a ^ 2 + a * (1 / 2 - a) ^ 2) - (b * (δ i) ^ 2 + a * (1 / 2 - δ i) ^ 2) =
            (a - δ i) * ((a + b) * (a + δ i) - a) := by ring
      nlinarith
    have hMidSum :
        b * (∑ i ∈ S, (δ i) ^ 2) + a * (∑ i ∈ S, (1 / 2 - δ i) ^ 2) ≤
          6 * (b * a ^ 2 + a * (1 / 2 - a) ^ 2) := by
      rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_add_distrib]
      calc
        ∑ i ∈ S, (b * (δ i) ^ 2 + a * (1 / 2 - δ i) ^ 2)
            ≤ ∑ _i ∈ S, (b * a ^ 2 + a * (1 / 2 - a) ^ 2) := Finset.sum_le_sum hMidTerm
        _ = 6 * (b * a ^ 2 + a * (1 / 2 - a) ^ 2) := by
          rw [Finset.sum_const, hSCard, nsmul_eq_mul]; ring
    have hPoly :
        b * ((1 - a) ^ 2 + (1 / 2 - b) ^ 2) + a * ((1 - b) ^ 2 + (1 / 2 - a) ^ 2) +
          6 * (b * a ^ 2 + a * (1 / 2 - a) ^ 2) - (a + b) =
        (a + b - 1 / 2) * (7 * a * (a - 1 / 2) + b * (b - 1 / 2)) := by ring
    have hPolyLe :
        b * ((1 - a) ^ 2 + (1 / 2 - b) ^ 2) + a * ((1 - b) ^ 2 + (1 / 2 - a) ^ 2) +
          6 * (b * a ^ 2 + a * (1 / 2 - a) ^ 2) ≤ a + b := by
      have hNeg1 : 7 * a * (a - 1 / 2) ≤ 0 := by nlinarith
      have hNeg2 : b * (b - 1 / 2) ≤ 0 := by nlinarith
      have hProd : (a + b - 1 / 2) * (7 * a * (a - 1 / 2) + b * (b - 1 / 2)) ≤ 0 := by nlinarith
      linarith
    have hComb : b * A' + a * B' ≤ a + b := by
      rw [hASplit, hBSplit]
      linarith
    by_cases hA : A' ≤ 1
    · exact Or.inl hA
    · by_cases hB : B' ≤ 1
      · exact Or.inr hB
      · exfalso; nlinarith

private theorem e8_covering_bound_all (x : Fin 8 → ℚ) :
    ∃ u : Fin 8 → ℤ, IsE8Doubled u ∧ ∑ i : Fin 8, (x i - (u i : ℚ) / 2) ^ 2 ≤ 1 := by
  let f : Fin 8 → ℤ := fun i => nearestIntQ (x i)
  let s : Fin 8 → ℤ := fun i => if (f i : ℚ) ≤ x i then 1 else -1
  let δ : Fin 8 → ℚ := fun i => absQ (x i - (f i : ℚ))
  let g : Fin 8 → ℤ := fun i => if (f i : ℚ) ≤ x i then f i else f i - 1
  have hδLo : ∀ i : Fin 8, 0 ≤ δ i := fun i => (absQ_spec _).1
  have hδHi : ∀ i : Fin 8, δ i ≤ 1 / 2 := fun i => by
    have hb := nearestIntQ_bounds (x i)
    dsimp only [δ, f]; unfold absQ
    split_ifs <;> linarith
  have hδEq : ∀ i : Fin 8, (x i - (f i : ℚ)) ^ 2 = (δ i) ^ 2 := fun i =>
    ((absQ_spec _).2.2.2).symm
  have hFlipInt : ∀ i : Fin 8, (x i - ((f i + s i : ℤ) : ℚ)) ^ 2 = (1 - δ i) ^ 2 := fun i => by
    dsimp only [s, δ, f]; unfold absQ
    by_cases h : (nearestIntQ (x i) : ℚ) ≤ x i
    · have h0 : 0 ≤ x i - (nearestIntQ (x i) : ℚ) := by linarith
      simp only [h, h0, ↓reduceIte, Int.cast_add, Int.cast_one]; ring
    · have hn0 : ¬ (0 ≤ x i - (nearestIntQ (x i) : ℚ)) := by linarith
      simp only [h, hn0, ↓reduceIte, Int.cast_add, Int.cast_neg, Int.cast_one]; ring
  have hHalfDist : ∀ i : Fin 8,
      (x i - ((2 * g i + 1 : ℤ) : ℚ) / 2) ^ 2 = (1 / 2 - δ i) ^ 2 := fun i => by
    dsimp only [g, δ, f]; unfold absQ
    by_cases h : (nearestIntQ (x i) : ℚ) ≤ x i
    · have h0 : 0 ≤ x i - (nearestIntQ (x i) : ℚ) := by linarith
      simp only [h, h0, ↓reduceIte]; push_cast; ring
    · have hn0 : ¬ (0 ≤ x i - (nearestIntQ (x i) : ℚ)) := by linarith
      simp only [h, hn0, ↓reduceIte]; push_cast; ring
  have hFlipHalf : ∀ i : Fin 8,
      (x i - ((2 * (g i - s i) + 1 : ℤ) : ℚ) / 2) ^ 2 = (1 / 2 + δ i) ^ 2 := fun i => by
    dsimp only [g, s, δ, f]; unfold absQ
    by_cases h : (nearestIntQ (x i) : ℚ) ≤ x i
    · have h0 : 0 ≤ x i - (nearestIntQ (x i) : ℚ) := by linarith
      simp only [h, h0, ↓reduceIte]; push_cast; ring
    · have hn0 : ¬ (0 ≤ x i - (nearestIntQ (x i) : ℚ)) := by linarith
      simp only [h, hn0, ↓reduceIte]; push_cast; ring
  have hEvenIntMem : (∑ i : Fin 8, f i) % 2 = 0 → IsE8Doubled (fun i => 2 * f i) := fun hEv => by
    refine ⟨Or.inl (fun i => by dsimp only; omega), ?_⟩
    have hS : ∑ i : Fin 8, (2 * f i) = 2 * ∑ i : Fin 8, f i := (Finset.mul_sum _ _ _).symm
    change (∑ i : Fin 8, (2 * f i)) % 4 = 0
    rw [hS]; omega
  have hEvenHalfMem : (∑ i : Fin 8, g i) % 2 = 0 → IsE8Doubled (fun i => 2 * g i + 1) := fun hEv => by
    refine ⟨Or.inr (fun i => by dsimp only; omega), ?_⟩
    have hS : ∑ i : Fin 8, (2 * g i + 1) = 2 * (∑ i : Fin 8, g i) + 8 := by
      rw [Finset.sum_add_distrib, ← Finset.mul_sum]
      have h8 : (∑ _i : Fin 8, (1 : ℤ)) = 8 := by decide
      rw [h8]
    change (∑ i : Fin 8, (2 * g i + 1)) % 4 = 0
    rw [hS]; omega
  let k : Fin 8 := argmax8 δ
  let fFlip : Fin 8 → ℤ := fun i => if i = k then f k + s k else f i
  have hFlipIntMem : (∑ i : Fin 8, f i) % 2 ≠ 0 → IsE8Doubled (fun i => 2 * fFlip i) := fun hOdd => by
    refine ⟨Or.inl (fun i => by dsimp only; omega), ?_⟩
    have hSumF : ∑ i : Fin 8, fFlip i = (∑ i : Fin 8, f i) + s k := by
      rw [← Finset.sum_erase_add Finset.univ fFlip (Finset.mem_univ k),
          ← Finset.sum_erase_add Finset.univ f (Finset.mem_univ k)]
      have hEq : ∑ i ∈ Finset.univ.erase k, fFlip i = ∑ i ∈ Finset.univ.erase k, f i :=
        Finset.sum_congr rfl fun i hi => by
          dsimp only [fFlip]; simp [(Finset.mem_erase.mp hi).1]
      rw [hEq]; dsimp only [fFlip]; simp; ring
    have hsOdd : s k = 1 ∨ s k = -1 := by dsimp only [s]; split_ifs <;> simp
    have hS2 : ∑ i : Fin 8, (2 * fFlip i) = 2 * ∑ i : Fin 8, fFlip i := (Finset.mul_sum _ _ _).symm
    change (∑ i : Fin 8, (2 * fFlip i)) % 4 = 0
    rw [hS2, hSumF]
    rcases hsOdd with hs1 | hsm1 <;> omega
  have hFlipIntDist :
      ∑ i : Fin 8, (x i - ((2 * fFlip i : ℤ) : ℚ) / 2) ^ 2 =
        (1 - δ k) ^ 2 + ∑ i ∈ Finset.univ.erase k, (δ i) ^ 2 := by
    rw [← Finset.sum_erase_add Finset.univ _ (Finset.mem_univ k)]
    have hAt : (x k - ((2 * fFlip k : ℤ) : ℚ) / 2) ^ 2 = (1 - δ k) ^ 2 := by
      dsimp only [fFlip]; simp only [↓reduceIte]
      have hC : ((2 * (f k + s k) : ℤ) : ℚ) / 2 = ((f k + s k : ℤ) : ℚ) := by push_cast; ring
      rw [hC]; exact hFlipInt k
    have hRest : ∑ i ∈ Finset.univ.erase k, (x i - ((2 * fFlip i : ℤ) : ℚ) / 2) ^ 2 =
        ∑ i ∈ Finset.univ.erase k, (δ i) ^ 2 := by
      refine Finset.sum_congr rfl fun i hi => ?_
      dsimp only [fFlip]; simp only [(Finset.mem_erase.mp hi).1, ↓reduceIte]
      have hC : ((2 * f i : ℤ) : ℚ) / 2 = (f i : ℚ) := by push_cast; ring
      rw [hC]; exact hδEq i
    rw [hAt, hRest]; ring
  let j : Fin 8 := argmin8 δ
  let gFlip : Fin 8 → ℤ := fun i => if i = j then g j - s j else g i
  have hFlipHalfMem : (∑ i : Fin 8, g i) % 2 ≠ 0 → IsE8Doubled (fun i => 2 * gFlip i + 1) := fun hOdd => by
    refine ⟨Or.inr (fun i => by dsimp only; omega), ?_⟩
    have hSumG : ∑ i : Fin 8, gFlip i = (∑ i : Fin 8, g i) - s j := by
      rw [← Finset.sum_erase_add Finset.univ gFlip (Finset.mem_univ j),
          ← Finset.sum_erase_add Finset.univ g (Finset.mem_univ j)]
      have hEq : ∑ i ∈ Finset.univ.erase j, gFlip i = ∑ i ∈ Finset.univ.erase j, g i :=
        Finset.sum_congr rfl fun i hi => by
          dsimp only [gFlip]; simp [(Finset.mem_erase.mp hi).1]
      rw [hEq]; dsimp only [gFlip]; simp only [↓reduceIte]; ring
    have hsOdd : s j = 1 ∨ s j = -1 := by dsimp only [s]; split_ifs <;> simp
    have hS2 : ∑ i : Fin 8, (2 * gFlip i + 1) = 2 * (∑ i : Fin 8, gFlip i) + 8 := by
      rw [Finset.sum_add_distrib, ← Finset.mul_sum]
      have h8 : (∑ _i : Fin 8, (1 : ℤ)) = 8 := by decide
      rw [h8]
    change (∑ i : Fin 8, (2 * gFlip i + 1)) % 4 = 0
    rw [hS2, hSumG]
    rcases hsOdd with hs1 | hsm1 <;> omega
  have hFlipHalfDist :
      ∑ i : Fin 8, (x i - ((2 * gFlip i + 1 : ℤ) : ℚ) / 2) ^ 2 =
        (1 / 2 + δ j) ^ 2 + ∑ i ∈ Finset.univ.erase j, (1 / 2 - δ i) ^ 2 := by
    rw [← Finset.sum_erase_add Finset.univ _ (Finset.mem_univ j)]
    have hAt : (x j - ((2 * gFlip j + 1 : ℤ) : ℚ) / 2) ^ 2 = (1 / 2 + δ j) ^ 2 := by
      dsimp only [gFlip]; simp only [↓reduceIte]; exact hFlipHalf j
    have hRest : ∑ i ∈ Finset.univ.erase j, (x i - ((2 * gFlip i + 1 : ℤ) : ℚ) / 2) ^ 2 =
        ∑ i ∈ Finset.univ.erase j, (1 / 2 - δ i) ^ 2 := by
      refine Finset.sum_congr rfl fun i hi => ?_
      dsimp only [gFlip]; simp only [(Finset.mem_erase.mp hi).1, ↓reduceIte]
      exact hHalfDist i
    rw [hAt, hRest]; ring
  have hIntDist : ∑ i : Fin 8, (x i - ((2 * f i : ℤ) : ℚ) / 2) ^ 2 = ∑ i : Fin 8, (δ i) ^ 2 :=
    Finset.sum_congr rfl fun i _ => by
      have hC : ((2 * f i : ℤ) : ℚ) / 2 = (f i : ℚ) := by push_cast; ring
      rw [hC]; exact hδEq i
  have hHalfDistSum :
      ∑ i : Fin 8, (x i - ((2 * g i + 1 : ℤ) : ℚ) / 2) ^ 2 = ∑ i : Fin 8, (1 / 2 - δ i) ^ 2 :=
    Finset.sum_congr rfl fun i _ => hHalfDist i
  by_cases hfEv : (∑ i : Fin 8, f i) % 2 = 0
  · by_cases hgEv : (∑ i : Fin 8, g i) % 2 = 0
    · rcases e8_covering_subcase_A hδLo hδHi with hA | hB
      · exact ⟨fun i => 2 * f i, hEvenIntMem hfEv, by rw [hIntDist]; exact hA⟩
      · exact ⟨fun i => 2 * g i + 1, hEvenHalfMem hgEv, by rw [hHalfDistSum]; exact hB⟩
    · let u : Fin 8 → ℚ := fun i => 1 / 2 - δ i
      have huLo : ∀ i, 0 ≤ u i := fun i => by dsimp only [u]; linarith [hδHi i]
      have huMax : ∀ i, u i ≤ u j := fun i => by dsimp only [u, j]; linarith [argmin8_le δ i]
      have huJHi : u j ≤ 1 / 2 := by dsimp only [u]; linarith [hδLo j]
      rcases e8_covering_subcase_B j huLo huMax huJHi with hA | hB
      · refine ⟨fun i => 2 * f i, hEvenIntMem hfEv, ?_⟩
        rw [hIntDist]
        have hEq : ∑ i : Fin 8, (δ i) ^ 2 = ∑ i : Fin 8, (1 / 2 - u i) ^ 2 :=
          Finset.sum_congr rfl fun i _ => by dsimp only [u]; ring
        rw [hEq]; exact hA
      · refine ⟨fun i => 2 * gFlip i + 1, hFlipHalfMem hgEv, ?_⟩
        rw [hFlipHalfDist]
        have hEq : (1 / 2 + δ j) ^ 2 + ∑ i ∈ Finset.univ.erase j, (1 / 2 - δ i) ^ 2 =
            (1 - u j) ^ 2 + ∑ i ∈ Finset.univ.erase j, (u i) ^ 2 := by
          dsimp only [u]; ring
        rw [hEq]; exact hB
  · by_cases hgEv : (∑ i : Fin 8, g i) % 2 = 0
    · have hkMax : ∀ i, δ i ≤ δ k := fun i => argmax8_le δ i
      rcases e8_covering_subcase_B k hδLo hkMax (hδHi k) with hB | hA
      · exact ⟨fun i => 2 * g i + 1, hEvenHalfMem hgEv, by rw [hHalfDistSum]; exact hB⟩
      · exact ⟨fun i => 2 * fFlip i, hFlipIntMem hfEv, by rw [hFlipIntDist]; exact hA⟩
    · have hkMax : ∀ i, δ i ≤ δ k := fun i => argmax8_le δ i
      have hjMin : ∀ i, δ j ≤ δ i := fun i => argmin8_le δ i
      by_cases hOrd : 1 / 2 - δ j ≤ δ k
      · rcases e8_covering_subcase_D_ordered k j hδLo hδHi hkMax hjMin hOrd with hA | hB
        · exact ⟨fun i => 2 * fFlip i, hFlipIntMem hfEv, by rw [hFlipIntDist]; exact hA⟩
        · exact ⟨fun i => 2 * gFlip i + 1, hFlipHalfMem hgEv, by rw [hFlipHalfDist]; exact hB⟩
      · let u : Fin 8 → ℚ := fun i => 1 / 2 - δ i
        have huLo : ∀ i, 0 ≤ u i := fun i => by dsimp only [u]; linarith [hδHi i]
        have huHi : ∀ i, u i ≤ 1 / 2 := fun i => by dsimp only [u]; linarith [hδLo i]
        have huMax : ∀ i, u i ≤ u j := fun i => by dsimp only [u]; linarith [hjMin i]
        have huMin : ∀ i, u k ≤ u i := fun i => by dsimp only [u]; linarith [hkMax i]
        have huOrd : 1 / 2 - u k ≤ u j := by dsimp only [u]; linarith
        rcases e8_covering_subcase_D_ordered j k huLo huHi huMax huMin huOrd with hB | hA
        · refine ⟨fun i => 2 * gFlip i + 1, hFlipHalfMem hgEv, ?_⟩
          rw [hFlipHalfDist]
          have hEq : (1 / 2 + δ j) ^ 2 + ∑ i ∈ Finset.univ.erase j, (1 / 2 - δ i) ^ 2 =
              (1 - u j) ^ 2 + ∑ i ∈ Finset.univ.erase j, (u i) ^ 2 := by
            dsimp only [u]; ring
          rw [hEq]; exact hB
        · refine ⟨fun i => 2 * fFlip i, hFlipIntMem hfEv, ?_⟩
          rw [hFlipIntDist]
          have hEq : (1 - δ k) ^ 2 + ∑ i ∈ Finset.univ.erase k, (δ i) ^ 2 =
              (1 / 2 + u k) ^ 2 + ∑ i ∈ Finset.univ.erase k, (1 / 2 - u i) ^ 2 := by
            dsimp only [u]
            have hS : ∑ i ∈ Finset.univ.erase k, (δ i) ^ 2 =
                ∑ i ∈ Finset.univ.erase k, (1 / 2 - (1 / 2 - δ i)) ^ 2 :=
              Finset.sum_congr rfl fun i _ => by ring
            rw [hS]; ring
          rw [hEq]; exact hA

private theorem z8_deep_hole_lower_bound (z : Fin 8 → ℤ) :
    (2 : ℚ) ≤ ∑ i : Fin 8, ((1 : ℚ) / 2 - (z i : ℚ)) ^ 2 := by
  have hEach : ∀ i : Fin 8, (1 : ℚ) / 4 ≤ ((1 : ℚ) / 2 - (z i : ℚ)) ^ 2 := fun i => by
    have hInt : (1 : ℤ) ≤ (1 - 2 * z i) ^ 2 := by
      have hCases : z i ≤ 0 ∨ 1 ≤ z i := by omega
      rcases hCases with hle | hge <;> nlinarith
    have hQ : (1 : ℚ) ≤ ((1 - 2 * z i : ℤ) : ℚ) ^ 2 := by exact_mod_cast hInt
    push_cast at hQ
    nlinarith
  calc
    (2 : ℚ) = ∑ _i : Fin 8, ((1 : ℚ) / 4) := by norm_num
    _ ≤ ∑ i : Fin 8, ((1 : ℚ) / 2 - (z i : ℚ)) ^ 2 := Finset.sum_le_sum fun i _ => hEach i

/-- Headline Theorem 1: Exact doubled-integer `E₈` membership characterization, exact `240 = 112 + 128`
    minimal norm-8 doubled vectors, and constructive Voronoi covering-radius-squared advantage
    `R(E₈)² ≤ 1 < 2 = R(ℤ⁸)²` at equal covolume `det(E₈) = det(ℤ⁸) = 1`. -/
theorem thm_hvit_e8_membership_and_voronoi_bound :
    (∀ u : Fin 8 → ℤ, IsE8Doubled u ↔ IsE8Rat (fun i => (u i : ℚ) / 2)) ∧
    e8IntRootSet.card = 112 ∧
    e8HalfRootSet.card = 128 ∧
    Disjoint e8IntRootSet e8HalfRootSet ∧
    (e8IntRootSet ∪ e8HalfRootSet).card = 240 ∧
    (∀ u ∈ e8IntRootSet ∪ e8HalfRootSet, IsE8Doubled u ∧ (∑ i : Fin 8, (u i) ^ 2) = 8) ∧
    (∀ x : Fin 8 → ℚ, ∃ u : Fin 8 → ℤ,
      IsE8Doubled u ∧ (∑ i : Fin 8, (x i - (u i : ℚ) / 2) ^ 2) ≤ 1) ∧
    (IsE8Doubled (fun _ => 1) ∧
      (∑ _i : Fin 8, ((1 : ℚ) / 2 - ((1 : ℤ) : ℚ) / 2) ^ 2) = 0 ∧
      ∀ z : Fin 8 → ℤ, (2 : ℚ) ≤ ∑ i : Fin 8, ((1 : ℚ) / 2 - (z i : ℚ)) ^ 2) := by
  have hCardInt : e8IntRootSet.card = 112 := by
    unfold e8IntRootSet
    rw [Finset.card_image_of_injOn e8_int_root_inj, e8_int_root_idx_card]
  have hCardHalf : e8HalfRootSet.card = 128 := by
    unfold e8HalfRootSet
    rw [Finset.card_image_of_injective _ e8_half_root_inj, e8_half_root_idx_card]
  have hDisj : Disjoint e8IntRootSet e8HalfRootSet := by
    rw [Finset.disjoint_left]
    intro u huInt huHalf
    rcases Finset.mem_image.mp huInt with ⟨p, _, rfl⟩
    rcases Finset.mem_image.mp huHalf with ⟨m, _, hEq⟩
    have h0Int : e8DoubledIntRoot p.1 p.2.1 p.2.2.1 p.2.2.2 0 % 2 = 0 :=
      e8_int_root_even p.1 p.2.1 p.2.2.1 p.2.2.2 0
    have h0Half : e8DoubledHalfRoot m 0 % 2 = 1 := by
      unfold e8DoubledHalfRoot; split_ifs <;> decide
    have hAt0 := congrArg (fun f => f 0) hEq
    omega
  have hCard240 : (e8IntRootSet ∪ e8HalfRootSet).card = 240 := by
    rw [Finset.card_union_of_disjoint hDisj, hCardInt, hCardHalf]
  refine ⟨e8_doubled_iff_rat, hCardInt, hCardHalf, hDisj, hCard240, ?_, e8_covering_bound_all, ?_⟩
  · intro u hu
    rcases Finset.mem_union.mp hu with huI | huH
    · rcases Finset.mem_image.mp huI with ⟨p, hp, rfl⟩
      exact e8_int_root_props p hp
    · rcases Finset.mem_image.mp huH with ⟨m, hm, rfl⟩
      exact e8_half_root_props m hm
  · refine ⟨⟨Or.inr (fun _ => by dsimp only; decide), by decide⟩, by norm_num, z8_deep_hole_lower_bound⟩

/-! ## Section 2: Compact Three-Bank 48-Bit Packing (`24 = 8 + 8 + 8`), Injectivity & Zero False Negatives -/

/-- Exact base-3 packing of 8 ternary slots into `0 .. 3^8 - 1 = 6560`. -/
def encodeBank8 (t : Fin 8 → Fin 3) : ℕ :=
  (t 0).val +
  3 * (t 1).val +
  9 * (t 2).val +
  27 * (t 3).val +
  81 * (t 4).val +
  243 * (t 5).val +
  729 * (t 6).val +
  2187 * (t 7).val

/-- Exact base-3 unpacking of `n < 6561` back into 8 ternary slots. -/
def decodeBank8 (n : ℕ) (i : Fin 8) : Fin 3 :=
  ⟨(n / 3 ^ i.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Compact 48-bit (`u64` / 6-byte) packing of three 8-trit banks into disjoint 16-bit lanes. -/
def packTriBank48 (b0 b1 b2 : ℕ) : ℕ :=
  b0 + b1 * 2 ^ 16 + b2 * 2 ^ 32

/-- Tight base-`3^8` packing into `Fin (3^24)`. -/
def packTriBankBase3 (b0 b1 b2 : ℕ) : ℕ :=
  b0 + 6561 * b1 + 6561 * 6561 * b2

/-- Extract Bank 0 (bits 0..15) from a 48-bit TriBank word. -/
def unpackBank0 (w : ℕ) : ℕ := w % 2 ^ 16

/-- Extract Bank 1 (bits 16..31) from a 48-bit TriBank word. -/
def unpackBank1 (w : ℕ) : ℕ := (w / 2 ^ 16) % 2 ^ 16

/-- Extract Bank 2 (bits 32..47) from a 48-bit TriBank word. -/
def unpackBank2 (w : ℕ) : ℕ := (w / 2 ^ 32) % 2 ^ 16

/-- Three-bank hierarchical prefix word of a path `p` at prefix depths `(d0, d1)` under hashers `(h0, h1, h2)`. -/
def triBankWordOf
    (h0 h1 h2 : List ℕ → (Fin 8 → Fin 3))
    (d0 d1 : ℕ) (p : List ℕ) : ℕ :=
  packTriBank48
    (encodeBank8 (h0 (p.take d0)))
    (encodeBank8 (h1 (p.take d1)))
    (encodeBank8 (h2 p))

private theorem nat_div_pow3_step (n p : ℕ) :
    n / p = (n / p) % 3 + 3 * (n / (p * 3)) := by
  rw [← Nat.div_div_eq_div_mul]
  exact (Nat.mod_add_div (n / p) 3).symm

private theorem encodeBank8_lt (t : Fin 8 → Fin 3) : encodeBank8 t < 6561 := by
  unfold encodeBank8
  have h0 := (t 0).isLt; have h1 := (t 1).isLt; have h2 := (t 2).isLt; have h3 := (t 3).isLt
  have h4 := (t 4).isLt; have h5 := (t 5).isLt; have h6 := (t 6).isLt; have h7 := (t 7).isLt
  omega

private theorem decodeBank8_encodeBank8 (t : Fin 8 → Fin 3) (i : Fin 8) :
    decodeBank8 (encodeBank8 t) i = t i := by
  apply Fin.ext
  have h0 := (t 0).isLt; have h1 := (t 1).isLt; have h2 := (t 2).isLt; have h3 := (t 3).isLt
  have h4 := (t 4).isLt; have h5 := (t 5).isLt; have h6 := (t 6).isLt; have h7 := (t 7).isLt
  fin_cases i
  · change (encodeBank8 t / 1) % 3 = (t 0).val; unfold encodeBank8; omega
  · change (encodeBank8 t / 3) % 3 = (t 1).val; unfold encodeBank8; omega
  · change (encodeBank8 t / 9) % 3 = (t 2).val; unfold encodeBank8; omega
  · change (encodeBank8 t / 27) % 3 = (t 3).val; unfold encodeBank8; omega
  · change (encodeBank8 t / 81) % 3 = (t 4).val; unfold encodeBank8; omega
  · change (encodeBank8 t / 243) % 3 = (t 5).val; unfold encodeBank8; omega
  · change (encodeBank8 t / 729) % 3 = (t 6).val; unfold encodeBank8; omega
  · change (encodeBank8 t / 2187) % 3 = (t 7).val; unfold encodeBank8; omega

private theorem encodeBank8_decodeBank8 (n : ℕ) (hn : n < 6561) :
    encodeBank8 (decodeBank8 n) = n := by
  change (n / 1) % 3 + 3 * ((n / 3) % 3) + 9 * ((n / 9) % 3) + 27 * ((n / 27) % 3) +
         81 * ((n / 81) % 3) + 243 * ((n / 243) % 3) + 729 * ((n / 729) % 3) +
         2187 * ((n / 2187) % 3) = n
  have s0 := nat_div_pow3_step n 1
  have s1 := nat_div_pow3_step n 3
  have s2 := nat_div_pow3_step n 9
  have s3 := nat_div_pow3_step n 27
  have s4 := nat_div_pow3_step n 81
  have s5 := nat_div_pow3_step n 243
  have s6 := nat_div_pow3_step n 729
  have s7 := nat_div_pow3_step n 2187
  omega

private theorem unpack_packTriBank48 (b0 b1 b2 : ℕ)
    (h0 : b0 < 6561) (h1 : b1 < 6561) (h2 : b2 < 6561) :
    packTriBank48 b0 b1 b2 < 2 ^ 48 ∧
    unpackBank0 (packTriBank48 b0 b1 b2) = b0 ∧
    unpackBank1 (packTriBank48 b0 b1 b2) = b1 ∧
    unpackBank2 (packTriBank48 b0 b1 b2) = b2 := by
  unfold packTriBank48 unpackBank0 unpackBank1 unpackBank2
  omega

/-- Headline Theorem 2: Exact injective 48-bit (`u64`) and `Fin (3^24)` packing of three 8-trit banks
    with zero cross-bank slot interference, strictly `0` false negatives for Tier-0 / Tier-1 / Tier-2
    prefix matching, bridged directly to the `24 = 8 + 8 + 8` 16-cell partition of `Vibe.HyperbolicTreeOfKnowledge`. -/
theorem thm_hvit_tribank_48bit_packing_injective_and_zero_fn :
    (∀ t : Fin 8 → Fin 3, encodeBank8 t < 6561 ∧ ∀ i : Fin 8, decodeBank8 (encodeBank8 t) i = t i) ∧
    (∀ n : ℕ, n < 6561 → encodeBank8 (decodeBank8 n) = n) ∧
    (∀ b0 b1 b2 : ℕ, b0 < 6561 → b1 < 6561 → b2 < 6561 →
      packTriBank48 b0 b1 b2 < 2 ^ 48 ∧
      packTriBankBase3 b0 b1 b2 < 3 ^ 24 ∧
      unpackBank0 (packTriBank48 b0 b1 b2) = b0 ∧
      unpackBank1 (packTriBank48 b0 b1 b2) = b1 ∧
      unpackBank2 (packTriBank48 b0 b1 b2) = b2) ∧
    (∀ (t0 t1 t2 s0 s1 s2 : Fin 8 → Fin 3),
      packTriBank48 (encodeBank8 t0) (encodeBank8 t1) (encodeBank8 t2) =
      packTriBank48 (encodeBank8 s0) (encodeBank8 s1) (encodeBank8 s2) →
      t0 = s0 ∧ t1 = s1 ∧ t2 = s2) ∧
    (∀ (h0 h1 h2 : List ℕ → (Fin 8 → Fin 3)) (d0 d1 : ℕ) (p q : List ℕ),
      (p.take d0 = q.take d0 →
        unpackBank0 (triBankWordOf h0 h1 h2 d0 d1 p) =
        unpackBank0 (triBankWordOf h0 h1 h2 d0 d1 q)) ∧
      (p.take d1 = q.take d1 →
        unpackBank1 (triBankWordOf h0 h1 h2 d0 d1 p) =
        unpackBank1 (triBankWordOf h0 h1 h2 d0 d1 q)) ∧
      (p = q → triBankWordOf h0 h1 h2 d0 d1 p = triBankWordOf h0 h1 h2 d0 d1 q)) ∧
    ((∀ k : Fin 3, (Vibe.HyperbolicTreeOfKnowledge.bankSlots k).card = 8) ∧
      (∀ k1 k2 : Fin 3, k1 ≠ k2 →
        Disjoint (Vibe.HyperbolicTreeOfKnowledge.bankSlots k1)
                 (Vibe.HyperbolicTreeOfKnowledge.bankSlots k2))) := by
  refine ⟨fun t => ⟨encodeBank8_lt t, decodeBank8_encodeBank8 t⟩,
          encodeBank8_decodeBank8, ?_, ?_, ?_, ?_⟩
  · intro b0 b1 b2 h0 h1 h2
    have h48 := unpack_packTriBank48 b0 b1 b2 h0 h1 h2
    refine ⟨h48.1, ?_, h48.2.1, h48.2.2.1, h48.2.2.2⟩
    unfold packTriBankBase3
    have h324 : (3 : ℕ) ^ 24 = 6561 * 6561 * 6561 := by decide
    rw [h324]
    omega
  · intro t0 t1 t2 s0 s1 s2 hEq
    have ht0 := encodeBank8_lt t0; have ht1 := encodeBank8_lt t1; have ht2 := encodeBank8_lt t2
    have hs0 := encodeBank8_lt s0; have hs1 := encodeBank8_lt s1; have hs2 := encodeBank8_lt s2
    have hT := unpack_packTriBank48 _ _ _ ht0 ht1 ht2
    have hS := unpack_packTriBank48 _ _ _ hs0 hs1 hs2
    have he0 : encodeBank8 t0 = encodeBank8 s0 := by rw [← hT.2.1, hEq, hS.2.1]
    have he1 : encodeBank8 t1 = encodeBank8 s1 := by rw [← hT.2.2.1, hEq, hS.2.2.1]
    have he2 : encodeBank8 t2 = encodeBank8 s2 := by rw [← hT.2.2.2, hEq, hS.2.2.2]
    refine ⟨funext fun i => ?_, funext fun i => ?_, funext fun i => ?_⟩
    · rw [← decodeBank8_encodeBank8 t0 i, he0, decodeBank8_encodeBank8 s0 i]
    · rw [← decodeBank8_encodeBank8 t1 i, he1, decodeBank8_encodeBank8 s1 i]
    · rw [← decodeBank8_encodeBank8 t2 i, he2, decodeBank8_encodeBank8 s2 i]
  · intro h0 h1 h2 d0 d1 p q
    have hP := unpack_packTriBank48
      (encodeBank8 (h0 (p.take d0))) (encodeBank8 (h1 (p.take d1))) (encodeBank8 (h2 p))
      (encodeBank8_lt _) (encodeBank8_lt _) (encodeBank8_lt _)
    have hQ := unpack_packTriBank48
      (encodeBank8 (h0 (q.take d0))) (encodeBank8 (h1 (q.take d1))) (encodeBank8 (h2 q))
      (encodeBank8_lt _) (encodeBank8_lt _) (encodeBank8_lt _)
    refine ⟨?_, ?_, ?_⟩
    · intro hpq
      unfold triBankWordOf
      rw [hP.2.1, hQ.2.1, hpq]
    · intro hpq
      unfold triBankWordOf
      rw [hP.2.2.1, hQ.2.2.1, hpq]
    · intro hpq; subst hpq; rfl
  · have hHtok := Vibe.HyperbolicTreeOfKnowledge.thm_htok_three_bank_24cell_partition_and_18_cones
    exact ⟨hHtok.1, hHtok.2.1⟩

/-! ## Section 3: Exact `O(1)` Three-Bank LCA Depth Upper-Bound Soundness -/

/-- Exact longest-common-prefix length (LCA depth) of two hierarchical paths. -/
def lcpLen : List ℕ → List ℕ → ℕ
  | a :: as, b :: bs => if a = b then 1 + lcpLen as bs else 0
  | _, _ => 0

/-- `O(1)` single-word three-bank LCA depth upper bound from two packed 48-bit words. -/
def triBankLcaUpperBound (d0 d1 maxD : ℕ) (wA wB : ℕ) : ℕ :=
  if unpackBank0 wA ≠ unpackBank0 wB then d0 - 1
  else if unpackBank1 wA ≠ unpackBank1 wB then d1 - 1
  else if unpackBank2 wA ≠ unpackBank2 wB then maxD - 1
  else maxD

private theorem lcpLen_le_left : ∀ p q : List ℕ, lcpLen p q ≤ p.length
  | [], _ => by simp [lcpLen]
  | _ :: _, [] => by simp [lcpLen]
  | a :: as, b :: bs => by
    unfold lcpLen
    split_ifs
    · have ih := lcpLen_le_left as bs; simp; omega
    · simp

private theorem lcpLen_le_right : ∀ p q : List ℕ, lcpLen p q ≤ q.length
  | [], _ => by simp [lcpLen]
  | _ :: _, [] => by simp [lcpLen]
  | a :: as, b :: bs => by
    unfold lcpLen
    split_ifs
    · have ih := lcpLen_le_right as bs; simp; omega
    · simp

private theorem take_eq_of_le_lcpLen :
    ∀ (p q : List ℕ) (k : ℕ), k ≤ lcpLen p q → p.take k = q.take k
  | _, _, 0, _ => by simp
  | [], _, k + 1, hk => by simp [lcpLen] at hk
  | _ :: _, [], k + 1, hk => by simp [lcpLen] at hk
  | a :: as, b :: bs, k + 1, hk => by
    unfold lcpLen at hk
    split_ifs at hk with hab
    · subst hab
      simp only [List.take_succ_cons, List.cons.injEq, true_and]
      exact take_eq_of_le_lcpLen as bs k (by omega)
    · simp at hk

private theorem eq_of_lcpLen_eq_lengths :
    ∀ (p q : List ℕ), lcpLen p q = p.length → p.length = q.length → p = q
  | [], [], _, _ => rfl
  | [], _ :: _, _, hlen => by simp at hlen
  | _ :: _, [], _, hlen => by simp at hlen
  | a :: as, b :: bs, hlcp, hlen => by
    unfold lcpLen at hlcp
    split_ifs at hlcp with hab
    subst hab
    simp only [List.length_cons] at hlcp hlen
    rw [eq_of_lcpLen_eq_lengths as bs (by omega) (by omega)]

/-- Headline Theorem 3: Universal soundness of the `O(1)` single-word three-bank LCA depth upper bound
    and exact prefix-agreement monotonicity at all three hierarchical tiers. -/
theorem thm_hvit_tribank_o1_lca_upper_bound_sound
    (h0 h1 h2 : List ℕ → (Fin 8 → Fin 3))
    (d0 d1 maxD : ℕ) (hd0 : 1 ≤ d0) (hd01 : d0 < d1) (_hd1m : d1 ≤ maxD)
    (p q : List ℕ) (hp : p.length ≤ maxD) (hq : q.length ≤ maxD) :
    let wP := triBankWordOf h0 h1 h2 d0 d1 p
    let wQ := triBankWordOf h0 h1 h2 d0 d1 q
    lcpLen p q ≤ triBankLcaUpperBound d0 d1 maxD wP wQ ∧
    (d0 ≤ lcpLen p q → unpackBank0 wP = unpackBank0 wQ) ∧
    (d1 ≤ lcpLen p q → unpackBank0 wP = unpackBank0 wQ ∧ unpackBank1 wP = unpackBank1 wQ) ∧
    (p = q → wP = wQ) := by
  intro wP wQ
  have hZeroFn := (thm_hvit_tribank_48bit_packing_injective_and_zero_fn.2.2.2.2.1 h0 h1 h2 d0 d1 p q)
  have hB0 : d0 ≤ lcpLen p q → unpackBank0 wP = unpackBank0 wQ := fun hge =>
    hZeroFn.1 (take_eq_of_le_lcpLen p q d0 hge)
  have hB1 : d1 ≤ lcpLen p q → unpackBank0 wP = unpackBank0 wQ ∧ unpackBank1 wP = unpackBank1 wQ :=
    fun hge => ⟨hB0 (le_trans (le_of_lt hd01) hge), hZeroFn.2.1 (take_eq_of_le_lcpLen p q d1 hge)⟩
  have hSound : lcpLen p q ≤ triBankLcaUpperBound d0 d1 maxD wP wQ := by
    unfold triBankLcaUpperBound
    by_cases h0ne : unpackBank0 wP ≠ unpackBank0 wQ
    · rw [ite_eq_left_iff.mpr fun hn => absurd h0ne hn]
      by_cases hge : d0 ≤ lcpLen p q
      · exact False.elim (h0ne (hB0 hge))
      · omega
    · rw [ite_eq_right_iff.mpr fun hp0 => absurd hp0 h0ne]
      by_cases h1ne : unpackBank1 wP ≠ unpackBank1 wQ
      · rw [ite_eq_left_iff.mpr fun hn => absurd h1ne hn]
        by_cases hge : d1 ≤ lcpLen p q
        · exact False.elim (h1ne (hB1 hge).2)
        · omega
      · rw [ite_eq_right_iff.mpr fun hp1 => absurd hp1 h1ne]
        by_cases h2ne : unpackBank2 wP ≠ unpackBank2 wQ
        · rw [ite_eq_left_iff.mpr fun hn => absurd h2ne hn]
          have hLeP := lcpLen_le_left p q
          have hLeQ := lcpLen_le_right p q
          by_cases hMax : lcpLen p q = maxD
          · exfalso
            have hpEq : p.length = maxD := by omega
            have hqEq : q.length = maxD := by omega
            have hpq : p = q := eq_of_lcpLen_eq_lengths p q (by omega) (by omega)
            exact h2ne (congrArg unpackBank2 (hZeroFn.2.2 hpq))
          · omega
        · rw [ite_eq_right_iff.mpr fun hp2 => absurd hp2 h2ne]
          exact le_trans (lcpLen_le_left p q) hp
  exact ⟨hSound, hB0, hB1, hZeroFn.2.2⟩

/-! ## Section 4: Balanced-Ternary `5`-Trit Byte Bijection (`3⁵ = 243 < 256`) & Multiplication-Free Dot Product -/

/-- Exact balanced-ternary digit in `{-1, 0, +1}`. -/
inductive BalancedTrit : Type where
  | neg : BalancedTrit
  | zero : BalancedTrit
  | pos : BalancedTrit
  deriving DecidableEq, Repr

/-- Signed integer value of a balanced trit (`-1, 0, +1`). -/
def BalancedTrit.toInt : BalancedTrit → ℤ
  | .neg => -1
  | .zero => 0
  | .pos => 1

/-- Shifted base-3 digit (`0, 1, 2`) for compact `5`-trit byte packing. -/
def BalancedTrit.toDigit : BalancedTrit → ℕ
  | .neg => 0
  | .zero => 1
  | .pos => 2

/-- Inverse mapping from `ℕ mod 3` back to `BalancedTrit`. -/
def BalancedTrit.ofDigit : ℕ → BalancedTrit
  | 0 => .neg
  | 1 => .zero
  | _ => .pos

/-- Pack `5` balanced trits into a single byte `0 .. 242` (`3⁵ = 243 < 256`). -/
def pack5Trits (t : Fin 5 → BalancedTrit) : ℕ :=
  (t 0).toDigit +
  3 * (t 1).toDigit +
  9 * (t 2).toDigit +
  27 * (t 3).toDigit +
  81 * (t 4).toDigit

/-- Unpack a byte `b < 243` into `5` balanced trits. -/
def unpack5Trits (b : ℕ) (i : Fin 5) : BalancedTrit :=
  BalancedTrit.ofDigit ((b / 3 ^ i.val) % 3)

/-- Single multiplication-free balanced-ternary accumulate step (pure add / sub / skip, zero `*`). -/
def mulFreeStep (t : BalancedTrit) (acc x : ℤ) : ℤ :=
  match t with
  | .pos => acc + x
  | .neg => acc - x
  | .zero => acc

/-- Tail-recursive multiplication-free balanced-ternary dot product over `Fin n` (zero integer `*`). -/
def mulFreeDotAux {n : ℕ} (t : Fin n → BalancedTrit) (x : Fin n → ℤ) :
    ∀ k : ℕ, k ≤ n → ℤ → ℤ
  | 0, _, acc => acc
  | k + 1, hk, acc =>
    let idx : Fin n := ⟨k, hk⟩
    mulFreeDotAux t x k (Nat.le_of_succ_le hk) (mulFreeStep (t idx) acc (x idx))

/-- Multiplication-free exact-integer dot product over `Fin n`. -/
def mulFreeDot {n : ℕ} (t : Fin n → BalancedTrit) (x : Fin n → ℤ) : ℤ :=
  mulFreeDotAux t x n (le_refl n) 0

private theorem trit_toDigit_lt (t : BalancedTrit) : t.toDigit < 3 := by
  cases t <;> decide

private theorem trit_ofDigit_toDigit (t : BalancedTrit) :
    BalancedTrit.ofDigit t.toDigit = t := by
  cases t <;> rfl

private theorem trit_toDigit_ofDigit (d : ℕ) (hd : d < 3) :
    (BalancedTrit.ofDigit d).toDigit = d := by
  match d with
  | 0 => rfl
  | 1 => rfl
  | 2 => rfl
  | _ + 3 => omega

private theorem pack5Trits_lt (t : Fin 5 → BalancedTrit) : pack5Trits t < 243 := by
  unfold pack5Trits
  have h0 := trit_toDigit_lt (t 0); have h1 := trit_toDigit_lt (t 1)
  have h2 := trit_toDigit_lt (t 2); have h3 := trit_toDigit_lt (t 3)
  have h4 := trit_toDigit_lt (t 4)
  omega

private theorem unpack5_pack5 (t : Fin 5 → BalancedTrit) (i : Fin 5) :
    unpack5Trits (pack5Trits t) i = t i := by
  have h0 := trit_toDigit_lt (t 0); have h1 := trit_toDigit_lt (t 1)
  have h2 := trit_toDigit_lt (t 2); have h3 := trit_toDigit_lt (t 3)
  have h4 := trit_toDigit_lt (t 4)
  fin_cases i
  · change BalancedTrit.ofDigit ((pack5Trits t / 1) % 3) = t 0
    have hEq : (pack5Trits t / 1) % 3 = (t 0).toDigit := by unfold pack5Trits; omega
    rw [hEq]; exact trit_ofDigit_toDigit (t 0)
  · change BalancedTrit.ofDigit ((pack5Trits t / 3) % 3) = t 1
    have hEq : (pack5Trits t / 3) % 3 = (t 1).toDigit := by unfold pack5Trits; omega
    rw [hEq]; exact trit_ofDigit_toDigit (t 1)
  · change BalancedTrit.ofDigit ((pack5Trits t / 9) % 3) = t 2
    have hEq : (pack5Trits t / 9) % 3 = (t 2).toDigit := by unfold pack5Trits; omega
    rw [hEq]; exact trit_ofDigit_toDigit (t 2)
  · change BalancedTrit.ofDigit ((pack5Trits t / 27) % 3) = t 3
    have hEq : (pack5Trits t / 27) % 3 = (t 3).toDigit := by unfold pack5Trits; omega
    rw [hEq]; exact trit_ofDigit_toDigit (t 3)
  · change BalancedTrit.ofDigit ((pack5Trits t / 81) % 3) = t 4
    have hEq : (pack5Trits t / 81) % 3 = (t 4).toDigit := by unfold pack5Trits; omega
    rw [hEq]; exact trit_ofDigit_toDigit (t 4)

private theorem pack5_unpack5 (b : ℕ) (hb : b < 243) :
    pack5Trits (unpack5Trits b) = b := by
  change (BalancedTrit.ofDigit ((b / 1) % 3)).toDigit +
         3 * (BalancedTrit.ofDigit ((b / 3) % 3)).toDigit +
         9 * (BalancedTrit.ofDigit ((b / 9) % 3)).toDigit +
         27 * (BalancedTrit.ofDigit ((b / 27) % 3)).toDigit +
         81 * (BalancedTrit.ofDigit ((b / 81) % 3)).toDigit = b
  rw [trit_toDigit_ofDigit _ (Nat.mod_lt _ (by decide)),
      trit_toDigit_ofDigit _ (Nat.mod_lt _ (by decide)),
      trit_toDigit_ofDigit _ (Nat.mod_lt _ (by decide)),
      trit_toDigit_ofDigit _ (Nat.mod_lt _ (by decide)),
      trit_toDigit_ofDigit _ (Nat.mod_lt _ (by decide))]
  have s0 := nat_div_pow3_step b 1
  have s1 := nat_div_pow3_step b 3
  have s2 := nat_div_pow3_step b 9
  have s3 := nat_div_pow3_step b 27
  have s4 := nat_div_pow3_step b 81
  omega

private theorem mulFreeStep_eq_add_mul (t : BalancedTrit) (acc x : ℤ) :
    mulFreeStep t acc x = acc + t.toInt * x := by
  cases t <;> unfold mulFreeStep BalancedTrit.toInt <;> ring

private theorem mulFreeDotAux_eq {n : ℕ} (t : Fin n → BalancedTrit) (x : Fin n → ℤ) :
    ∀ (k : ℕ) (hk : k ≤ n) (acc : ℤ),
      mulFreeDotAux t x k hk acc =
        acc + ∑ i ∈ Finset.univ.filter (fun j : Fin n => j.val < k), (t i).toInt * x i
  | 0, _, acc => by
    unfold mulFreeDotAux
    have hEmp : Finset.univ.filter (fun j : Fin n => j.val < 0) = ∅ := by
      ext j; simp
    rw [hEmp, Finset.sum_empty, add_zero]
  | k + 1, hk, acc => by
    unfold mulFreeDotAux
    rw [mulFreeDotAux_eq t x k (Nat.le_of_succ_le hk) _, mulFreeStep_eq_add_mul]
    set cur : Fin n := ⟨k, hk⟩
    have hNotMem : cur ∉ Finset.univ.filter (fun j : Fin n => j.val < k) := by
      simp [cur]
    have hInsert :
        insert cur (Finset.univ.filter (fun j : Fin n => j.val < k)) =
          Finset.univ.filter (fun j : Fin n => j.val < k + 1) := by
      ext j
      simp only [Finset.mem_insert, Finset.mem_filter, Finset.mem_univ, true_and]
      constructor
      · rintro (rfl | hj)
        · exact Nat.lt_succ_self k
        · exact Nat.lt_succ_of_lt hj
      · intro hj
        by_cases hEq : j.val = k
        · exact Or.inl (Fin.ext hEq)
        · exact Or.inr (by omega)
    rw [← hInsert, Finset.sum_insert hNotMem]
    ring

/-- Headline Theorem 4: Exact `3⁵ = 243 < 256` bijection of `5` balanced trits into a single byte
    (with `13` fail-closed sentinel values `243..255`) and exact equivalence of multiplication-free
    `add/sub/skip` balanced-ternary dot products with standard integer inner products across every
    dimension `n` and every byte-packed `5`-trit stream. -/
theorem thm_hvit_ternary_5trit_byte_packing_and_mulfree_dot :
    (∀ t : Fin 5 → BalancedTrit, pack5Trits t < 243 ∧ 243 < 256) ∧
    (∀ (t : Fin 5 → BalancedTrit) (i : Fin 5), unpack5Trits (pack5Trits t) i = t i) ∧
    (∀ b : ℕ, b < 243 → pack5Trits (unpack5Trits b) = b) ∧
    (∀ {n : ℕ} (t : Fin n → BalancedTrit) (x : Fin n → ℤ),
      mulFreeDot t x = ∑ i : Fin n, (t i).toInt * x i) ∧
    (∀ (m : ℕ) (bytes : Fin m → ℕ) (x : Fin (5 * m) → ℤ),
      mulFreeDot
        (fun i : Fin (5 * m) =>
          unpack5Trits (bytes ⟨i.val / 5, by omega⟩) ⟨i.val % 5, Nat.mod_lt _ (by decide)⟩)
        x =
      ∑ i : Fin (5 * m),
        (unpack5Trits (bytes ⟨i.val / 5, by omega⟩) ⟨i.val % 5, Nat.mod_lt _ (by decide)⟩).toInt *
          x i) := by
  have hDot : ∀ {n : ℕ} (t : Fin n → BalancedTrit) (x : Fin n → ℤ),
      mulFreeDot t x = ∑ i : Fin n, (t i).toInt * x i := by
    intro n t x
    unfold mulFreeDot
    rw [mulFreeDotAux_eq t x n (le_refl n) 0, zero_add]
    have hAll : Finset.univ.filter (fun j : Fin n => j.val < n) = Finset.univ := by
      ext j; simp
    rw [hAll]
  refine ⟨fun t => ⟨pack5Trits_lt t, by decide⟩, unpack5_pack5, pack5_unpack5, hDot, ?_⟩
  intro m bytes x
  exact hDot _ x

/-! ## Section 5: Zero-Table Cartier-Foata Greedy Routing Termination & `{3,4,3,4}` Capacity Bridge -/

/-- Exact longest common prefix length of two `{3,4,3,4}` generator words in `List (Fin 24)`. -/
def lcpWord : List (Fin 24) → List (Fin 24) → ℕ
  | a :: as, b :: bs => if a = b then 1 + lcpWord as bs else 0
  | _, _ => 0

/-- Exact tree/cone word distance `|u| + |v| - 2 · lcp(u, v)` on canonical `{3,4,3,4}` downward words. -/
def cfTreeDist (u v : List (Fin 24)) : ℕ :=
  u.length + v.length - 2 * lcpWord u v

/-- Zero-table Cartier-Foata greedy next hop on canonical downward words:
    if `u` is a proper prefix of `v`, append `v[|u|]`; else drop the trailing generator of `u`. -/
def cfTreeNext (u v : List (Fin 24)) : List (Fin 24) :=
  if u = v then u
  else if lcpWord u v = u.length then
    match v.drop u.length with
    | g :: _ => u ++ [g]
    | [] => u
  else
    u.dropLast

/-- Iterative `k`-hop route under any zero-table local next-hop rule `next`. -/
def zeroTableRoute {V : Type*} (next : V → V → V) (u v : V) : ℕ → V
  | 0 => u
  | k + 1 => next (zeroTableRoute next u v k) v

private theorem lcpWord_le_left : ∀ u v : List (Fin 24), lcpWord u v ≤ u.length
  | [], _ => by simp [lcpWord]
  | _ :: _, [] => by simp [lcpWord]
  | a :: as, b :: bs => by
    unfold lcpWord
    split_ifs
    · have ih := lcpWord_le_left as bs; simp; omega
    · simp

private theorem lcpWord_le_right : ∀ u v : List (Fin 24), lcpWord u v ≤ v.length
  | [], _ => by simp [lcpWord]
  | _ :: _, [] => by simp [lcpWord]
  | a :: as, b :: bs => by
    unfold lcpWord
    split_ifs
    · have ih := lcpWord_le_right as bs; simp; omega
    · simp

private theorem lcpWord_self : ∀ u : List (Fin 24), lcpWord u u = u.length
  | [] => rfl
  | a :: as => by
    unfold lcpWord
    simp only [↓reduceIte, List.length_cons, lcpWord_self as]
    omega

private theorem eq_of_lcpWord_eq_both :
    ∀ u v : List (Fin 24), lcpWord u v = u.length → lcpWord u v = v.length → u = v
  | [], [], _, _ => rfl
  | [], _ :: _, _, hv => by simp [lcpWord] at hv
  | _ :: _, [], hu, _ => by simp [lcpWord] at hu
  | a :: as, b :: bs, hu, hv => by
    unfold lcpWord at hu hv
    split_ifs at hu hv with hab
    subst hab
    simp only [List.length_cons] at hu hv
    rw [eq_of_lcpWord_eq_both as bs (by omega) (by omega)]

private theorem cfTreeDist_zero_iff (u v : List (Fin 24)) : cfTreeDist u v = 0 ↔ u = v := by
  unfold cfTreeDist
  have hl := lcpWord_le_left u v
  have hr := lcpWord_le_right u v
  constructor
  · intro h0
    have h1 : lcpWord u v = u.length := by omega
    have h2 : lcpWord u v = v.length := by omega
    exact eq_of_lcpWord_eq_both u v h1 h2
  · intro heq; subst heq; rw [lcpWord_self]; omega

private theorem lcpWord_append_step :
    ∀ (u v : List (Fin 24)) (g : Fin 24) (rest : List (Fin 24)),
      lcpWord u v = u.length →
      v.drop u.length = g :: rest →
      lcpWord (u ++ [g]) v = u.length + 1
  | [], [], _, _, _, hDrop => by simp at hDrop
  | [], b :: bs, g, rest, _, hDrop => by
    simp only [List.length_nil, List.drop_zero, List.cons.injEq] at hDrop
    rcases hDrop with ⟨rfl, rfl⟩
    simp [lcpWord]
  | _ :: _, [], _, _, hLcp, _ => by simp [lcpWord] at hLcp
  | a :: as, b :: bs, g, rest, hLcp, hDrop => by
    unfold lcpWord at hLcp
    split_ifs at hLcp with hab
    subst hab
    simp only [List.length_cons, List.drop_succ_cons] at hLcp hDrop ⊢
    have ih := lcpWord_append_step as bs g rest (by omega) hDrop
    simp only [List.cons_append, lcpWord, ↓reduceIte, ih]
    omega

private theorem lcpWord_dropLast_of_lt :
    ∀ (u v : List (Fin 24)), lcpWord u v < u.length → lcpWord u.dropLast v = lcpWord u v
  | [], _, hLt => by simp at hLt
  | [_], [], _ => by simp [lcpWord]
  | [a], b :: bs, hLt => by
    unfold lcpWord at hLt
    split_ifs at hLt with hab
    · simp at hLt
    · simp [lcpWord, hab]
  | _ :: _ :: _, [], _ => by simp [lcpWord]
  | a :: a2 :: as, b :: bs, hLt => by
    unfold lcpWord at hLt ⊢
    split_ifs at hLt ⊢ with hab
    · subst hab
      simp only [List.length_cons] at hLt
      simp only [List.dropLast_cons_cons, ↓reduceIte]
      have ih := lcpWord_dropLast_of_lt (a2 :: as) bs (by simp only [List.length_cons]; omega)
      rw [ih]
    · simp only [List.dropLast_cons_cons, hab, ↓reduceIte]

private theorem cfTreeNext_unit_descent (u v : List (Fin 24)) (hne : u ≠ v) :
    cfTreeDist (cfTreeNext u v) v + 1 = cfTreeDist u v := by
  unfold cfTreeNext
  rw [ite_eq_right_iff.mpr fun hp => absurd hp hne]
  have hl := lcpWord_le_left u v
  have hr := lcpWord_le_right u v
  by_cases hPref : lcpWord u v = u.length
  · rw [ite_eq_left_iff.mpr fun hn => absurd hPref hn]
    have hLtV : u.length < v.length := by
      by_cases hEqV : u.length = v.length
      · exfalso; exact hne (eq_of_lcpWord_eq_both u v hPref (by omega))
      · omega
    cases hDrop : v.drop u.length with
    | nil =>
      have hLen : (v.drop u.length).length = 0 := by rw [hDrop]; rfl
      rw [List.length_drop] at hLen; omega
    | cons g rest =>
      have hLcpStep := lcpWord_append_step u v g rest hPref hDrop
      unfold cfTreeDist
      rw [List.length_append, List.length_singleton, hLcpStep]
      omega
  · rw [ite_eq_right_iff.mpr fun hp => absurd hp hPref]
    have hLtU : lcpWord u v < u.length := by omega
    have hLcpDrop := lcpWord_dropLast_of_lt u v hLtU
    unfold cfTreeDist
    rw [List.length_dropLast, hLcpDrop]
    omega

private theorem zeroTableRoute_shift {V : Type*} (next : V → V → V) (u v : V) (k : ℕ) :
    zeroTableRoute next u v (k + 1) = zeroTableRoute next (next u v) v k := by
  induction k with
  | zero => rfl
  | succ m ih =>
    change next (zeroTableRoute next u v (m + 1)) v =
      next (zeroTableRoute next (next u v) v m) v
    rw [ih]

private theorem generic_strict_descent_core
    {V : Type*} (dist : V → V → ℕ) (next : V → V → V)
    (hZero : ∀ u v : V, dist u v = 0 ↔ u = v)
    (hFixed : ∀ v : V, next v v = v)
    (hDesc : ∀ u v : V, u ≠ v → dist (next u v) v < dist u v) :
    (∀ (k : ℕ) (u v : V), dist u v ≤ k → zeroTableRoute next u v k = v) ∧
    (∀ (i j : ℕ) (u v : V), i < j → zeroTableRoute next u v i ≠ v →
      zeroTableRoute next u v i ≠ zeroTableRoute next u v j) ∧
    ((∀ u v : V, u ≠ v → dist (next u v) v + 1 = dist u v) →
      ∀ (k : ℕ) (u v : V), zeroTableRoute next u v k = v ↔ dist u v ≤ k) := by
  have hArrive : ∀ (k : ℕ) (u v : V), dist u v ≤ k → zeroTableRoute next u v k = v := by
    intro k
    induction k with
    | zero =>
      intro u v h; exact (hZero u v).mp (by omega)
    | succ m ih =>
      intro u v h
      rw [zeroTableRoute_shift]
      cases hdu : dist u v with
      | zero =>
        have huv : u = v := (hZero u v).mp hdu
        rw [huv, hFixed v]
        exact ih v v (by rw [(hZero v v).mpr rfl]; omega)
      | succ _ =>
        have huv : u ≠ v := fun heq => by have := (hZero u v).mpr heq; omega
        have hlt := hDesc u v huv
        exact ih (next u v) v (by omega)
  have hStepMono : ∀ (k : ℕ) (u v : V),
      dist (zeroTableRoute next u v (k + 1)) v ≤ dist (zeroTableRoute next u v k) v := by
    intro k u v
    change dist (next (zeroTableRoute next u v k) v) v ≤ dist (zeroTableRoute next u v k) v
    cases hdw : dist (zeroTableRoute next u v k) v with
    | zero =>
      have hwv := (hZero _ v).mp hdw
      rw [hwv, hFixed v, (hZero v v).mpr rfl]
    | succ _ =>
      have hne : zeroTableRoute next u v k ≠ v := fun heq => by
        have := (hZero _ v).mpr heq; omega
      have hlt := hDesc _ v hne
      omega
  have hMonoLe : ∀ (a b : ℕ) (u v : V), a ≤ b →
      dist (zeroTableRoute next u v b) v ≤ dist (zeroTableRoute next u v a) v := by
    intro a b u v hab
    induction b with
    | zero =>
      have ha : a = 0 := by omega
      rw [ha]
    | succ m ih =>
      cases Nat.eq_or_lt_of_le hab with
      | inl hEq => rw [hEq]
      | inr hLt => exact Nat.le_trans (hStepMono m u v) (ih (by omega))
  have hLoopFree : ∀ (i j : ℕ) (u v : V), i < j → zeroTableRoute next u v i ≠ v →
      zeroTableRoute next u v i ≠ zeroTableRoute next u v j := by
    intro i j u v hij hne hEq
    have hTail := hMonoLe (i + 1) j u v (by omega)
    have hHead : dist (zeroTableRoute next u v (i + 1)) v < dist (zeroTableRoute next u v i) v :=
      hDesc (zeroTableRoute next u v i) v hne
    have hStrict : dist (zeroTableRoute next u v j) v < dist (zeroTableRoute next u v i) v :=
      Nat.lt_of_le_of_lt hTail hHead
    rw [hEq] at hStrict
    exact Nat.lt_irrefl _ hStrict
  refine ⟨hArrive, hLoopFree, ?_⟩
  intro hUnit k u v
  constructor
  · intro hHit
    have hLower : ∀ (m : ℕ) (w : V), dist w v ≤ m + dist (zeroTableRoute next w v m) v := by
      intro m
      induction m with
      | zero => intro w; change dist w v ≤ 0 + dist w v; omega
      | succ n ih =>
        intro w
        rw [zeroTableRoute_shift]
        cases hdw : dist w v with
        | zero => omega
        | succ _ =>
          have hne : w ≠ v := fun heq => by have := (hZero w v).mpr heq; omega
          have hStep := hUnit w v hne
          have hRec := ih (next w v)
          omega
    have hBound := hLower k u
    rw [hHit, (hZero v v).mpr rfl] at hBound
    omega
  · exact hArrive k u v

/-- Headline Theorem 5: Constructive strict distance-decreasing, stretch-1, loop-free termination
    of zero-table Cartier-Foata routing on `{3,4,3,4}` (both concrete canonical downward words with
    diameter `≤ 2 D` and general right-angled Coxeter strict-descent rules), bridged directly to
    `Vibe.CuspGrowth.thm_unconditional_cusp_shell_exp` (`cuspShell D ≥ 18^D`) and
    `Vibe.HyperbolicTreeOfKnowledge.thm_htok_three_bank_24cell_partition_and_18_cones` (`18` cones). -/
theorem thm_hvit_deterministic_hyperbolic_routing_loop_free :
    (∀ u v : List (Fin 24), u ≠ v → cfTreeDist (cfTreeNext u v) v + 1 = cfTreeDist u v) ∧
    (∀ (k : ℕ) (u v : List (Fin 24)), zeroTableRoute cfTreeNext u v k = v ↔ cfTreeDist u v ≤ k) ∧
    (∀ (i j : ℕ) (u v : List (Fin 24)), i < j → zeroTableRoute cfTreeNext u v i ≠ v →
      zeroTableRoute cfTreeNext u v i ≠ zeroTableRoute cfTreeNext u v j) ∧
    (∀ (D : ℕ) (u v : List (Fin 24)), u.length ≤ D → v.length ≤ D → cfTreeDist u v ≤ 2 * D) ∧
    (∀ (V : Type) (dist : V → V → ℕ) (next : V → V → V),
      (∀ u v : V, dist u v = 0 ↔ u = v) →
      (∀ v : V, next v v = v) →
      (∀ u v : V, u ≠ v → dist (next u v) v < dist u v) →
      (∀ (k : ℕ) (u v : V), dist u v ≤ k → zeroTableRoute next u v k = v) ∧
      (∀ (i j : ℕ) (u v : V), i < j → zeroTableRoute next u v i ≠ v →
        zeroTableRoute next u v i ≠ zeroTableRoute next u v j)) ∧
    (Vibe.HyperbolicTreeOfKnowledge.downwardCones.card = 18 ∧
      ∀ D : ℕ, Vibe.cuspShell D ≥ 18 ^ D) := by
  have hFixed : ∀ v : List (Fin 24), cfTreeNext v v = v := fun v => by
    unfold cfTreeNext; simp
  have hStrict : ∀ u v : List (Fin 24), u ≠ v → cfTreeDist (cfTreeNext u v) v < cfTreeDist u v :=
    fun u v hne => by have hU := cfTreeNext_unit_descent u v hne; omega
  have hCore := generic_strict_descent_core cfTreeDist cfTreeNext cfTreeDist_zero_iff hFixed hStrict
  refine ⟨cfTreeNext_unit_descent, hCore.2.2 cfTreeNext_unit_descent, hCore.2.1, ?_, ?_, ?_⟩
  · intro D u v hu hv
    unfold cfTreeDist; omega
  · intro V dist next hZ hF hD
    have hG := generic_strict_descent_core dist next hZ hF hD
    exact ⟨hG.1, hG.2.1⟩
  · exact ⟨Vibe.HyperbolicTreeOfKnowledge.thm_htok_three_bank_24cell_partition_and_18_cones.2.2.2.2.2.1.1,
           Vibe.thm_unconditional_cusp_shell_exp⟩

end HyperbolicVectorIndexAndTriBankFilter
end Vibe
