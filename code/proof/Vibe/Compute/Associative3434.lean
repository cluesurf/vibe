import Vibe.Tone
import Vibe.CuspGrowth

/-!
# Vibe Computation Lab: Formal Associative Computing & SIMD Bitplane Proofs on `{3,4,3,4}`

Formal Lean 4 verification of the five core mathematical pillars for associative (Potter-style)
bit-slice computing and `{3,4,3,4}` SIMD acceleration:

1. **`thm_asc_bit_slice_maxdex_exact`**: Exact global extremum & tie-preservation of Potter's
   MSB-to-LSB bit-slice responder-mask algorithms (`maxdex` and dual `mindex`) over ANY nonempty
   finite table `vals : Fin n → Nat` bounded by `< 2 ^ w` and ANY nonempty active mask `act`.
2. **`thm_asc_sibdex_hole_skip_exact`**: Exact 3-way active partition (`< q`, `= q`, `> q`) and
   hole-skipping tightest lower/upper active-neighbor recovery for Potter's `sibdex` (`prvdex`,
   `eqdex`, `nxtdex`) over ANY table `codes : Fin n → Nat`, ANY arbitrary hole mask `busy`, and
   ANY query `q`.
3. **`thm_asc_corner_turn_involution_and_match`**: Lossless involution `cornerTurn (cornerTurn M) = M`
   of bit-matrix corner turning and exact equivalence between word-serial masked row matching and
   column-slice responder-mask intersection (`bitSliceMatch (cornerTurn M) = wordSerialMatch M`).
4. **`thm_asc_hyperbolic_capacity_and_log_diameter`**: Bridged directly to
   `Vibe.CuspGrowth.thm_cusp_growth_ge_18`, proving `18 ^ D ≤ cuspShell D`, exact cumulative
   geometric-series lower bound `17 * cuspBallCapacity D + 1 ≥ 18 ^ (D + 1)`, logarithmic diameter
   packing, and unconditional exponential domination over 4D flat grids `(2 * r + 1) ^ 4 < 18 ^ r ≤ cuspShell r`
   for ALL `r ≥ 3` (with explicit concrete witness at `r = 4`: `6,561 < 104,976 < 110,298`).
5. **`thm_asc_ternary_bitplane_simd_exact`**: Exact bijection between `Vibe.Tone` (`{-1, 0, +1}`)
   and valid 2-bitplane pairs `{(p, n) : Bool × Bool // !(p && n)}` together with branchless
   bitwise SIMD correctness for negation, ternary HDC binding multiplication, Kleene `min`, and
   Kleene `max` across all `3 × 3 = 9` tone pairs.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `unsafe`, zero `open Classical`.
-/

set_option autoImplicit false

namespace Vibe

namespace Compute

namespace Associative3434

/-! ## Section 1: Bit-Slice `maxdex` & `mindex` Extremum Algorithms -/

/-- Bit `k` (0 = LSB) of a natural number `v`. -/
def bitAt (v k : Nat) : Bool :=
  decide ((v / 2 ^ k) % 2 = 1)

/-- Whether any currently active responder has bit `k` equal to `1`. -/
def maxdexHasOne {n : Nat} (vals : Fin n → Nat) (k : Nat) (resp : Fin n → Bool) : Bool :=
  (List.finRange n).any (fun i => resp i && bitAt (vals i) k)

/-- One MSB-to-LSB `BNR` pass of Potter's bit-slice `maxdex` at bit position `k`. -/
def maxdexStep {n : Nat} (vals : Fin n → Nat) (k : Nat) (resp : Fin n → Bool) : Fin n → Bool :=
  if maxdexHasOne vals k resp then
    fun i => resp i && bitAt (vals i) k
  else
    resp

/-- Full `w`-bit MSB-to-LSB bit-slice `maxdex` responder mask (bits `w - 1` down to `0`). -/
def maxdexMask {n : Nat} (vals : Fin n → Nat) (act : Fin n → Bool) : Nat → (Fin n → Bool)
  | 0 => act
  | w + 1 => maxdexMask vals (maxdexStep vals w act) w

/-- Whether any currently active responder has bit `k` equal to `0`. -/
def mindexHasZero {n : Nat} (vals : Fin n → Nat) (k : Nat) (resp : Fin n → Bool) : Bool :=
  (List.finRange n).any (fun i => resp i && !(bitAt (vals i) k))

/-- One MSB-to-LSB `BNR` pass of Potter's dual bit-slice `mindex` at bit position `k`. -/
def mindexStep {n : Nat} (vals : Fin n → Nat) (k : Nat) (resp : Fin n → Bool) : Fin n → Bool :=
  if mindexHasZero vals k resp then
    fun i => resp i && !(bitAt (vals i) k)
  else
    resp

/-- Full `w`-bit MSB-to-LSB bit-slice `mindex` responder mask (bits `w - 1` down to `0`). -/
def mindexMask {n : Nat} (vals : Fin n → Nat) (act : Fin n → Bool) : Nat → (Fin n → Bool)
  | 0 => act
  | w + 1 => mindexMask vals (mindexStep vals w act) w

private theorem lt_of_div_lt {a b d : Nat} (h : a / d < b / d) : a < b := by
  by_cases hba : b ≤ a
  · have hdiv := Nat.div_le_div_right (c := d) hba
    omega
  · omega

private theorem div_pow_split (v k : Nat) :
    v / 2 ^ k = 2 * (v / 2 ^ (k + 1)) + (v / 2 ^ k) % 2 := by
  have h1 : v / 2 ^ (k + 1) = (v / 2 ^ k) / 2 := by
    rw [Nat.pow_succ, ← Nat.div_div_eq_div_mul]
  rw [h1]
  exact (Nat.div_add_mod (v / 2 ^ k) 2).symm

private theorem bitAt_true_iff (v k : Nat) : bitAt v k = true ↔ (v / 2 ^ k) % 2 = 1 := by
  simp [bitAt]

private theorem bitAt_false_iff (v k : Nat) : bitAt v k = false ↔ (v / 2 ^ k) % 2 = 0 := by
  unfold bitAt
  have hlt : (v / 2 ^ k) % 2 < 2 := Nat.mod_lt _ (by decide)
  constructor
  · intro h
    have hne : (v / 2 ^ k) % 2 ≠ 1 := of_decide_eq_false h
    omega
  · intro h
    exact decide_eq_false (by omega)

private theorem maxdexHasOne_true_iff {n : Nat} (vals : Fin n → Nat) (k : Nat)
    (resp : Fin n → Bool) :
    maxdexHasOne vals k resp = true ↔ ∃ i : Fin n, resp i = true ∧ bitAt (vals i) k = true := by
  unfold maxdexHasOne
  rw [List.any_eq_true]
  constructor
  · rintro ⟨i, _, hi⟩
    rw [Bool.and_eq_true] at hi
    exact ⟨i, hi⟩
  · rintro ⟨i, hr, hb⟩
    exact ⟨i, List.mem_finRange i, by rw [Bool.and_eq_true]; exact ⟨hr, hb⟩⟩

private theorem maxdexHasOne_false_iff {n : Nat} (vals : Fin n → Nat) (k : Nat)
    (resp : Fin n → Bool) :
    maxdexHasOne vals k resp = false ↔ ∀ i : Fin n, resp i = true → bitAt (vals i) k = false := by
  constructor
  · intro h i hr
    cases hb : bitAt (vals i) k with
    | false => rfl
    | true =>
      have ht : maxdexHasOne vals k resp = true :=
        (maxdexHasOne_true_iff vals k resp).2 ⟨i, hr, hb⟩
      rw [h] at ht
      cases ht
  · intro hall
    cases h : maxdexHasOne vals k resp with
    | false => rfl
    | true =>
      obtain ⟨i, hr, hb⟩ := (maxdexHasOne_true_iff vals k resp).1 h
      have hf := hall i hr
      rw [hf] at hb
      cases hb

private theorem mindexHasZero_true_iff {n : Nat} (vals : Fin n → Nat) (k : Nat)
    (resp : Fin n → Bool) :
    mindexHasZero vals k resp = true ↔ ∃ i : Fin n, resp i = true ∧ bitAt (vals i) k = false := by
  unfold mindexHasZero
  rw [List.any_eq_true]
  constructor
  · rintro ⟨i, _, hi⟩
    rw [Bool.and_eq_true, Bool.not_eq_true'] at hi
    exact ⟨i, hi⟩
  · rintro ⟨i, hr, hb⟩
    exact ⟨i, List.mem_finRange i, by rw [Bool.and_eq_true, Bool.not_eq_true']; exact ⟨hr, hb⟩⟩

private theorem mindexHasZero_false_iff {n : Nat} (vals : Fin n → Nat) (k : Nat)
    (resp : Fin n → Bool) :
    mindexHasZero vals k resp = false ↔ ∀ i : Fin n, resp i = true → bitAt (vals i) k = true := by
  constructor
  · intro h i hr
    cases hb : bitAt (vals i) k with
    | true => rfl
    | false =>
      have ht : mindexHasZero vals k resp = true :=
        (mindexHasZero_true_iff vals k resp).2 ⟨i, hr, hb⟩
      rw [h] at ht
      cases ht
  · intro hall
    cases h : mindexHasZero vals k resp with
    | false => rfl
    | true =>
      obtain ⟨i, hr, hb⟩ := (mindexHasZero_true_iff vals k resp).1 h
      have ht := hall i hr
      rw [ht] at hb
      cases hb

private theorem maxdexMask_invariant {n : Nat} (vals : Fin n → Nat) :
    ∀ (w : Nat) (resp : Fin n → Bool),
      (∃ i, resp i = true) →
      (∀ i j, resp i = true → resp j = true → vals i / 2 ^ w = vals j / 2 ^ w) →
      (∃ i, maxdexMask vals resp w i = true) ∧
      (∀ i, maxdexMask vals resp w i = true → resp i = true) ∧
      (∀ i j, maxdexMask vals resp w i = true → resp j = true → vals j ≤ vals i) ∧
      (∀ i, resp i = true → (∀ j, resp j = true → vals j ≤ vals i) →
        maxdexMask vals resp w i = true) := by
  intro w
  induction w with
  | zero =>
    intro resp hNon hPref
    refine ⟨hNon, fun _ h => h, ?_, fun _ h _ => h⟩
    intro i j hi hj
    have hEq := hPref i j hi hj
    simp only [Nat.pow_zero, Nat.div_one] at hEq
    omega
  | succ k ih =>
    intro resp hNon hPref
    let resp' := maxdexStep vals k resp
    have hStepSub : ∀ i, resp' i = true → resp i = true := by
      intro i hi
      dsimp only [resp', maxdexStep] at hi
      cases hHas : maxdexHasOne vals k resp with
      | true =>
        simp only [hHas, ↓reduceIte, Bool.and_eq_true] at hi
        exact hi.1
      | false =>
        simp only [hHas, Bool.false_eq_true, ↓reduceIte] at hi
        exact hi
    have hStepNon : ∃ i, resp' i = true := by
      cases hHas : maxdexHasOne vals k resp with
      | true =>
        obtain ⟨i0, hr0, hb0⟩ := (maxdexHasOne_true_iff vals k resp).1 hHas
        refine ⟨i0, ?_⟩
        dsimp only [resp', maxdexStep]
        simp only [hHas, ↓reduceIte, Bool.and_eq_true]
        exact ⟨hr0, hb0⟩
      | false =>
        obtain ⟨i0, hr0⟩ := hNon
        refine ⟨i0, ?_⟩
        dsimp only [resp', maxdexStep]
        simp only [hHas, Bool.false_eq_true, ↓reduceIte]
        exact hr0
    have hStepPref : ∀ i j, resp' i = true → resp' j = true → vals i / 2 ^ k = vals j / 2 ^ k := by
      intro i j hi hj
      have hUp := hPref i j (hStepSub i hi) (hStepSub j hj)
      rw [div_pow_split (vals i) k, div_pow_split (vals j) k, hUp]
      cases hHas : maxdexHasOne vals k resp with
      | true =>
        dsimp only [resp', maxdexStep] at hi hj
        simp only [hHas, ↓reduceIte, Bool.and_eq_true] at hi hj
        rw [(bitAt_true_iff _ _).1 hi.2, (bitAt_true_iff _ _).1 hj.2]
      | false =>
        have hAll := (maxdexHasOne_false_iff vals k resp).1 hHas
        rw [(bitAt_false_iff _ _).1 (hAll i (hStepSub i hi)),
            (bitAt_false_iff _ _).1 (hAll j (hStepSub j hj))]
    obtain ⟨ihNon, ihSub, ihMax, ihTie⟩ := ih resp' hStepNon hStepPref
    refine ⟨ihNon, fun i hi => hStepSub i (ihSub i hi), ?_, ?_⟩
    · intro i j hi hj
      have hi' : resp' i = true := ihSub i hi
      cases hj' : resp' j with
      | true => exact ihMax i j hi hj'
      | false =>
        cases hHas : maxdexHasOne vals k resp with
        | false =>
          dsimp only [resp', maxdexStep] at hj'
          simp only [hHas, Bool.false_eq_true, ↓reduceIte] at hj'
          rw [hj] at hj'
          cases hj'
        | true =>
          dsimp only [resp', maxdexStep] at hi' hj'
          simp only [hHas, ↓reduceIte, Bool.and_eq_true] at hi'
          simp only [hHas, ↓reduceIte, hj, Bool.true_and] at hj'
          have hBi : (vals i / 2 ^ k) % 2 = 1 := (bitAt_true_iff _ _).1 hi'.2
          have hBj : (vals j / 2 ^ k) % 2 = 0 := (bitAt_false_iff _ _).1 hj'
          have hUp : vals i / 2 ^ (k + 1) = vals j / 2 ^ (k + 1) := hPref i j hi'.1 hj
          have hDivLt : vals j / 2 ^ k < vals i / 2 ^ k := by
            rw [div_pow_split (vals i) k, div_pow_split (vals j) k, hUp, hBi, hBj]
            omega
          exact Nat.le_of_lt (lt_of_div_lt hDivLt)
    · intro i hi hMaxI
      have hi' : resp' i = true := by
        dsimp only [resp', maxdexStep]
        cases hHas : maxdexHasOne vals k resp with
        | false =>
          simp only [Bool.false_eq_true, ↓reduceIte]
          exact hi
        | true =>
          simp only [↓reduceIte, Bool.and_eq_true]
          refine ⟨hi, ?_⟩
          cases hbi : bitAt (vals i) k with
          | true => rfl
          | false =>
            obtain ⟨j0, hj0, hbj0⟩ := (maxdexHasOne_true_iff vals k resp).1 hHas
            have hUp := hPref i j0 hi hj0
            have hDivLt : vals i / 2 ^ k < vals j0 / 2 ^ k := by
              rw [div_pow_split (vals i) k, div_pow_split (vals j0) k, hUp,
                  (bitAt_false_iff _ _).1 hbi, (bitAt_true_iff _ _).1 hbj0]
              omega
            have hLt : vals i < vals j0 := lt_of_div_lt hDivLt
            have hLe : vals j0 ≤ vals i := hMaxI j0 hj0
            omega
      exact ihTie i hi' (fun j hj' => hMaxI j (hStepSub j hj'))

private theorem mindexMask_invariant {n : Nat} (vals : Fin n → Nat) :
    ∀ (w : Nat) (resp : Fin n → Bool),
      (∃ i, resp i = true) →
      (∀ i j, resp i = true → resp j = true → vals i / 2 ^ w = vals j / 2 ^ w) →
      (∃ i, mindexMask vals resp w i = true) ∧
      (∀ i, mindexMask vals resp w i = true → resp i = true) ∧
      (∀ i j, mindexMask vals resp w i = true → resp j = true → vals i ≤ vals j) ∧
      (∀ i, resp i = true → (∀ j, resp j = true → vals i ≤ vals j) →
        mindexMask vals resp w i = true) := by
  intro w
  induction w with
  | zero =>
    intro resp hNon hPref
    refine ⟨hNon, fun _ h => h, ?_, fun _ h _ => h⟩
    intro i j hi hj
    have hEq := hPref i j hi hj
    simp only [Nat.pow_zero, Nat.div_one] at hEq
    omega
  | succ k ih =>
    intro resp hNon hPref
    let resp' := mindexStep vals k resp
    have hStepSub : ∀ i, resp' i = true → resp i = true := by
      intro i hi
      dsimp only [resp', mindexStep] at hi
      cases hHas : mindexHasZero vals k resp with
      | true =>
        simp only [hHas, ↓reduceIte, Bool.and_eq_true] at hi
        exact hi.1
      | false =>
        simp only [hHas, Bool.false_eq_true, ↓reduceIte] at hi
        exact hi
    have hStepNon : ∃ i, resp' i = true := by
      cases hHas : mindexHasZero vals k resp with
      | true =>
        obtain ⟨i0, hr0, hb0⟩ := (mindexHasZero_true_iff vals k resp).1 hHas
        refine ⟨i0, ?_⟩
        dsimp only [resp', mindexStep]
        simp only [hHas, ↓reduceIte, Bool.and_eq_true, Bool.not_eq_true']
        exact ⟨hr0, hb0⟩
      | false =>
        obtain ⟨i0, hr0⟩ := hNon
        refine ⟨i0, ?_⟩
        dsimp only [resp', mindexStep]
        simp only [hHas, Bool.false_eq_true, ↓reduceIte]
        exact hr0
    have hStepPref : ∀ i j, resp' i = true → resp' j = true → vals i / 2 ^ k = vals j / 2 ^ k := by
      intro i j hi hj
      have hUp := hPref i j (hStepSub i hi) (hStepSub j hj)
      rw [div_pow_split (vals i) k, div_pow_split (vals j) k, hUp]
      cases hHas : mindexHasZero vals k resp with
      | true =>
        dsimp only [resp', mindexStep] at hi hj
        simp only [hHas, ↓reduceIte, Bool.and_eq_true, Bool.not_eq_true'] at hi hj
        rw [(bitAt_false_iff _ _).1 hi.2, (bitAt_false_iff _ _).1 hj.2]
      | false =>
        have hAll := (mindexHasZero_false_iff vals k resp).1 hHas
        rw [(bitAt_true_iff _ _).1 (hAll i (hStepSub i hi)),
            (bitAt_true_iff _ _).1 (hAll j (hStepSub j hj))]
    obtain ⟨ihNon, ihSub, ihMin, ihTie⟩ := ih resp' hStepNon hStepPref
    refine ⟨ihNon, fun i hi => hStepSub i (ihSub i hi), ?_, ?_⟩
    · intro i j hi hj
      have hi' : resp' i = true := ihSub i hi
      cases hj' : resp' j with
      | true => exact ihMin i j hi hj'
      | false =>
        cases hHas : mindexHasZero vals k resp with
        | false =>
          dsimp only [resp', mindexStep] at hj'
          simp only [hHas, Bool.false_eq_true, ↓reduceIte] at hj'
          rw [hj] at hj'
          cases hj'
        | true =>
          dsimp only [resp', mindexStep] at hi' hj'
          simp only [hHas, ↓reduceIte, Bool.and_eq_true, Bool.not_eq_true'] at hi'
          simp only [hHas, ↓reduceIte, hj, Bool.true_and, Bool.not_eq_false'] at hj'
          have hBi : (vals i / 2 ^ k) % 2 = 0 := (bitAt_false_iff _ _).1 hi'.2
          have hBj : (vals j / 2 ^ k) % 2 = 1 := (bitAt_true_iff _ _).1 hj'
          have hUp : vals i / 2 ^ (k + 1) = vals j / 2 ^ (k + 1) := hPref i j hi'.1 hj
          have hDivLt : vals i / 2 ^ k < vals j / 2 ^ k := by
            rw [div_pow_split (vals i) k, div_pow_split (vals j) k, hUp, hBi, hBj]
            omega
          exact Nat.le_of_lt (lt_of_div_lt hDivLt)
    · intro i hi hMinI
      have hi' : resp' i = true := by
        dsimp only [resp', mindexStep]
        cases hHas : mindexHasZero vals k resp with
        | false =>
          simp only [Bool.false_eq_true, ↓reduceIte]
          exact hi
        | true =>
          simp only [↓reduceIte, Bool.and_eq_true, Bool.not_eq_true']
          refine ⟨hi, ?_⟩
          cases hbi : bitAt (vals i) k with
          | false => rfl
          | true =>
            obtain ⟨j0, hj0, hbj0⟩ := (mindexHasZero_true_iff vals k resp).1 hHas
            have hUp := hPref i j0 hi hj0
            have hDivLt : vals j0 / 2 ^ k < vals i / 2 ^ k := by
              rw [div_pow_split (vals i) k, div_pow_split (vals j0) k, hUp,
                  (bitAt_true_iff _ _).1 hbi, (bitAt_false_iff _ _).1 hbj0]
              omega
            have hLt : vals j0 < vals i := lt_of_div_lt hDivLt
            have hLe : vals i ≤ vals j0 := hMinI j0 hj0
            omega
      exact ihTie i hi' (fun j hj' => hMinI j (hStepSub j hj'))

private theorem maxdexMask_subset {n : Nat} (vals : Fin n → Nat) :
    ∀ (w : Nat) (resp : Fin n → Bool) (i : Fin n),
      maxdexMask vals resp w i = true → resp i = true := by
  intro w
  induction w with
  | zero => intro _ _ h; exact h
  | succ k ih =>
    intro resp i h
    have h' := ih (maxdexStep vals k resp) i h
    unfold maxdexStep at h'
    cases hHas : maxdexHasOne vals k resp with
    | true =>
      simp only [hHas, ↓reduceIte, Bool.and_eq_true] at h'
      exact h'.1
    | false =>
      simp only [hHas, Bool.false_eq_true, ↓reduceIte] at h'
      exact h'

private theorem mindexMask_subset {n : Nat} (vals : Fin n → Nat) :
    ∀ (w : Nat) (resp : Fin n → Bool) (i : Fin n),
      mindexMask vals resp w i = true → resp i = true := by
  intro w
  induction w with
  | zero => intro _ _ h; exact h
  | succ k ih =>
    intro resp i h
    have h' := ih (mindexStep vals k resp) i h
    unfold mindexStep at h'
    cases hHas : mindexHasZero vals k resp with
    | true =>
      simp only [hHas, ↓reduceIte, Bool.and_eq_true] at h'
      exact h'.1
    | false =>
      simp only [hHas, Bool.false_eq_true, ↓reduceIte] at h'
      exact h'

/-- Headline Theorem 1 (Exact Bit-Slice `maxdex` & Dual `mindex` Global Extremum Theorem):
    For ANY finite table `vals : Fin n → Nat` bounded by `< 2 ^ w` on active cells and ANY
    nonempty active mask `act : Fin n → Bool`:
    - `maxdexMask vals act w` leaves at least one survivor, every survivor was initially active,
      every survivor attains the exact global maximum across all initially active cells, and
      every active cell attaining that maximum survives (exact tie preservation);
    - Dually, `mindexMask vals act w` leaves at least one survivor, every survivor was initially
      active, every survivor attains the exact global minimum, and every active minimizer survives. -/
theorem thm_asc_bit_slice_maxdex_exact {n : Nat} (vals : Fin n → Nat) (act : Fin n → Bool) (w : Nat)
    (hBound : ∀ i, act i = true → vals i < 2 ^ w)
    (hNonempty : ∃ i, act i = true) :
    ((∃ i, maxdexMask vals act w i = true) ∧
     (∀ i, maxdexMask vals act w i = true → act i = true) ∧
     (∀ i j, maxdexMask vals act w i = true → act j = true → vals j ≤ vals i) ∧
     (∀ i, act i = true → (∀ j, act j = true → vals j ≤ vals i) →
       maxdexMask vals act w i = true)) ∧
    ((∃ i, mindexMask vals act w i = true) ∧
     (∀ i, mindexMask vals act w i = true → act i = true) ∧
     (∀ i j, mindexMask vals act w i = true → act j = true → vals i ≤ vals j) ∧
     (∀ i, act i = true → (∀ j, act j = true → vals i ≤ vals j) →
       mindexMask vals act w i = true)) := by
  have hPref : ∀ i j, act i = true → act j = true → vals i / 2 ^ w = vals j / 2 ^ w := by
    intro i j hi hj
    rw [Nat.div_eq_of_lt (hBound i hi), Nat.div_eq_of_lt (hBound j hj)]
  exact ⟨maxdexMask_invariant vals w act hNonempty hPref,
         mindexMask_invariant vals w act hNonempty hPref⟩


/-! ## Section 2: Potter's `sibdex` (`prvdex`, `eqdex`, `nxtdex`) Exact Hole-Skipping -/

/-- Active cells strictly below query `q`. -/
def ltMask {n : Nat} (codes : Fin n → Nat) (busy : Fin n → Bool) (q : Nat) : Fin n → Bool :=
  fun i => busy i && decide (codes i < q)

/-- Active cells equal to query `q` (`eqdex`). -/
def eqdexMask {n : Nat} (codes : Fin n → Nat) (busy : Fin n → Bool) (q : Nat) : Fin n → Bool :=
  fun i => busy i && decide (codes i = q)

/-- Active cells strictly above query `q`. -/
def gtMask {n : Nat} (codes : Fin n → Nat) (busy : Fin n → Bool) (q : Nat) : Fin n → Bool :=
  fun i => busy i && decide (q < codes i)

/-- Potter's `prvdex`: bit-slice `maxdex` over active codes strictly `< q` (skips arbitrary holes). -/
def prvdexMask {n : Nat} (codes : Fin n → Nat) (busy : Fin n → Bool) (q w : Nat) : Fin n → Bool :=
  maxdexMask codes (ltMask codes busy q) w

/-- Potter's `nxtdex`: bit-slice `mindex` over active codes strictly `> q` (skips arbitrary holes). -/
def nxtdexMask {n : Nat} (codes : Fin n → Nat) (busy : Fin n → Bool) (q w : Nat) : Fin n → Bool :=
  mindexMask codes (gtMask codes busy q) w

/-- Headline Theorem 2 (Exact `sibdex` 3-Way Partition & Arbitrary-Hole-Skipping Neighbor Recovery):
    For ANY finite code table `codes : Fin n → Nat` bounded by `< 2 ^ w` on active cells, ANY
    arbitrary busy/hole mask `busy : Fin n → Bool`, and ANY query `q : Nat`:
    1. `(ltMask, eqdexMask, gtMask)` forms an exact disjoint complete 3-way partition of active
       cells and excludes all holes (`busy i = false`).
    2. `prvdexMask` never selects a hole, and whenever any active cell has `codes j < q`, it
       returns nonempty tightest lower active neighbor(s) `codes j ≤ codes i < q`.
    3. `nxtdexMask` never selects a hole, and whenever any active cell has `q < codes j`, it
       returns nonempty tightest upper active neighbor(s) `q < codes i ≤ codes j`. -/
theorem thm_asc_sibdex_hole_skip_exact {n : Nat} (codes : Fin n → Nat) (busy : Fin n → Bool)
    (q w : Nat) (hBound : ∀ i, busy i = true → codes i < 2 ^ w) :
    (∀ i : Fin n, busy i = true →
      ltMask codes busy q i = true ∨ eqdexMask codes busy q i = true ∨ gtMask codes busy q i = true) ∧
    (∀ i : Fin n,
      ¬(ltMask codes busy q i = true ∧ eqdexMask codes busy q i = true) ∧
      ¬(ltMask codes busy q i = true ∧ gtMask codes busy q i = true) ∧
      ¬(eqdexMask codes busy q i = true ∧ gtMask codes busy q i = true)) ∧
    (∀ i : Fin n, busy i = false →
      ltMask codes busy q i = false ∧ eqdexMask codes busy q i = false ∧
      gtMask codes busy q i = false ∧ prvdexMask codes busy q w i = false ∧
      nxtdexMask codes busy q w i = false) ∧
    ((∃ j, busy j = true ∧ codes j < q) →
      (∃ i, prvdexMask codes busy q w i = true) ∧
      (∀ i, prvdexMask codes busy q w i = true →
        busy i = true ∧ codes i < q ∧
        ∀ j, busy j = true → codes j < q → codes j ≤ codes i)) ∧
    ((∃ j, busy j = true ∧ q < codes j) →
      (∃ i, nxtdexMask codes busy q w i = true) ∧
      (∀ i, nxtdexMask codes busy q w i = true →
        busy i = true ∧ q < codes i ∧
        ∀ j, busy j = true → q < codes j → codes i ≤ codes j)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro i hb
    unfold ltMask eqdexMask gtMask
    by_cases hlt : codes i < q
    · exact Or.inl (by rw [hb, Bool.true_and, decide_eq_true hlt])
    · by_cases heq : codes i = q
      · exact Or.inr (Or.inl (by rw [hb, Bool.true_and, decide_eq_true heq]))
      · have hgt : q < codes i := by omega
        exact Or.inr (Or.inr (by rw [hb, Bool.true_and, decide_eq_true hgt]))
  · intro i
    unfold ltMask eqdexMask gtMask
    refine ⟨?_, ?_, ?_⟩
    · rintro ⟨h1, h2⟩
      rw [Bool.and_eq_true, decide_eq_true_eq] at h1 h2
      omega
    · rintro ⟨h1, h2⟩
      rw [Bool.and_eq_true, decide_eq_true_eq] at h1 h2
      omega
    · rintro ⟨h1, h2⟩
      rw [Bool.and_eq_true, decide_eq_true_eq] at h1 h2
      omega
  · intro i hHole
    have hltF : ltMask codes busy q i = false := by unfold ltMask; rw [hHole]; rfl
    have heqF : eqdexMask codes busy q i = false := by unfold eqdexMask; rw [hHole]; rfl
    have hgtF : gtMask codes busy q i = false := by unfold gtMask; rw [hHole]; rfl
    have hprvF : prvdexMask codes busy q w i = false := by
      cases hp : prvdexMask codes busy q w i with
      | false => rfl
      | true =>
        have hSub := maxdexMask_subset codes w (ltMask codes busy q) i hp
        rw [hltF] at hSub
        cases hSub
    have hnxtF : nxtdexMask codes busy q w i = false := by
      cases hn : nxtdexMask codes busy q w i with
      | false => rfl
      | true =>
        have hSub := mindexMask_subset codes w (gtMask codes busy q) i hn
        rw [hgtF] at hSub
        cases hSub
    exact ⟨hltF, heqF, hgtF, hprvF, hnxtF⟩
  · rintro ⟨j0, hbj0, hltj0⟩
    have hLtNon : ∃ j, ltMask codes busy q j = true :=
      ⟨j0, by unfold ltMask; rw [hbj0, Bool.true_and, decide_eq_true hltj0]⟩
    have hLtBound : ∀ i, ltMask codes busy q i = true → codes i < 2 ^ w := by
      intro i hi
      unfold ltMask at hi
      rw [Bool.and_eq_true] at hi
      exact hBound i hi.1
    obtain ⟨⟨hEx, hSub, hMax, _⟩, _⟩ :=
      thm_asc_bit_slice_maxdex_exact codes (ltMask codes busy q) w hLtBound hLtNon
    refine ⟨hEx, fun i hi => ?_⟩
    have hiLt := hSub i hi
    unfold ltMask at hiLt
    rw [Bool.and_eq_true, decide_eq_true_eq] at hiLt
    refine ⟨hiLt.1, hiLt.2, fun j hbj hltj => ?_⟩
    have hjLt : ltMask codes busy q j = true := by
      unfold ltMask; rw [hbj, Bool.true_and, decide_eq_true hltj]
    exact hMax i j hi hjLt
  · rintro ⟨j0, hbj0, hgtj0⟩
    have hGtNon : ∃ j, gtMask codes busy q j = true :=
      ⟨j0, by unfold gtMask; rw [hbj0, Bool.true_and, decide_eq_true hgtj0]⟩
    have hGtBound : ∀ i, gtMask codes busy q i = true → codes i < 2 ^ w := by
      intro i hi
      unfold gtMask at hi
      rw [Bool.and_eq_true] at hi
      exact hBound i hi.1
    obtain ⟨_, ⟨hEx, hSub, hMin, _⟩⟩ :=
      thm_asc_bit_slice_maxdex_exact codes (gtMask codes busy q) w hGtBound hGtNon
    refine ⟨hEx, fun i hi => ?_⟩
    have hiGt := hSub i hi
    unfold gtMask at hiGt
    rw [Bool.and_eq_true, decide_eq_true_eq] at hiGt
    refine ⟨hiGt.1, hiGt.2, fun j hbj hgtj => ?_⟩
    have hjGt : gtMask codes busy q j = true := by
      unfold gtMask; rw [hbj, Bool.true_and, decide_eq_true hgtj]
    exact hMin i j hi hjGt


/-! ## Section 3: Bit-Matrix Corner Turning & Column-Slice Masked Matching -/

/-- Exact bit-matrix transpose (corner turning) between word-serial `Fin n → Fin w → Bool`
    and bit-slice `Fin w → Fin n → Bool` representations. -/
def cornerTurn {n w : Nat} (M : Fin n → Fin w → Bool) : Fin w → Fin n → Bool :=
  fun b c => M c b

/-- Word-serial masked equality test on row `c` of `M`. -/
def wordSerialMatch {n w : Nat} (M : Fin n → Fin w → Bool) (mask query : Fin w → Bool)
    (c : Fin n) : Bool :=
  (List.finRange w).all (fun b => !(mask b) || (M c b == query b))

/-- Single bit-slice responder-mask intersection step across all `n` associative cells in parallel. -/
def sliceIntersectStep {n : Nat} (slice : Fin n → Bool) (m q : Bool) (resp : Fin n → Bool) :
    Fin n → Bool :=
  if m then fun c => resp c && (slice c == q) else resp

/-- Full column-slice masked match over bit-sliced storage `S : Fin w → Fin n → Bool`. -/
def bitSliceMatch {n w : Nat} (S : Fin w → Fin n → Bool) (mask query : Fin w → Bool) :
    Fin n → Bool :=
  (List.finRange w).foldl
    (fun resp b => sliceIntersectStep (S b) (mask b) (query b) resp)
    (fun _ => true)

private theorem foldl_sliceIntersect_eval {n w : Nat} (S : Fin w → Fin n → Bool)
    (mask query : Fin w → Bool) (bs : List (Fin w)) (init : Fin n → Bool) (c : Fin n) :
    (bs.foldl (fun resp b => sliceIntersectStep (S b) (mask b) (query b) resp) init) c =
      (init c && bs.all (fun b => !(mask b) || (S b c == query b))) := by
  induction bs generalizing init with
  | nil =>
    simp only [List.foldl_nil, List.all_nil, Bool.and_true]
  | cons b rest ih =>
    rw [List.foldl_cons, ih, List.all_cons]
    unfold sliceIntersectStep
    cases hm : mask b with
    | true =>
      simp only [↓reduceIte, Bool.not_true, Bool.false_or, Bool.and_assoc]
    | false =>
      simp only [Bool.false_eq_true, ↓reduceIte, Bool.not_false, Bool.true_or, Bool.true_and]

/-- Headline Theorem 3 (Exact Corner-Turning Involution & Column-Slice Match Equivalence):
    1. `cornerTurn (cornerTurn M) = M` identically (exact lossless involution).
    2. Word-serial masked equality `wordSerialMatch M mask query c = true` holds iff
       `∀ b, mask b = true → M c b = query b`.
    3. Parallel bit-slice column intersection on `cornerTurn M` agrees bit-for-bit with
       word-serial matching for EVERY cell `c`, mask `mask`, and query `query`, and equivalently
       tests `∀ b, mask b = true → cornerTurn M b c = query b`. -/
theorem thm_asc_corner_turn_involution_and_match {n w : Nat}
    (M : Fin n → Fin w → Bool) (mask query : Fin w → Bool) :
    cornerTurn (cornerTurn M) = M ∧
    (∀ c : Fin n,
      wordSerialMatch M mask query c = true ↔
        ∀ b : Fin w, mask b = true → M c b = query b) ∧
    (∀ c : Fin n,
      bitSliceMatch (cornerTurn M) mask query c = wordSerialMatch M mask query c) ∧
    (∀ c : Fin n,
      bitSliceMatch (cornerTurn M) mask query c = true ↔
        ∀ b : Fin w, mask b = true → cornerTurn M b c = query b) := by
  have hInv : cornerTurn (cornerTurn M) = M := rfl
  have hSerial : ∀ c : Fin n,
      wordSerialMatch M mask query c = true ↔
        ∀ b : Fin w, mask b = true → M c b = query b := by
    intro c
    unfold wordSerialMatch
    rw [List.all_eq_true]
    constructor
    · intro h b hmb
      have hb := h b (List.mem_finRange b)
      rw [hmb, Bool.not_true, Bool.false_or, beq_iff_eq] at hb
      exact hb
    · intro h b _
      cases hmb : mask b with
      | false => simp
      | true =>
        simp only [Bool.not_true, Bool.false_or, beq_iff_eq]
        exact h b hmb
  have hEq : ∀ c : Fin n,
      bitSliceMatch (cornerTurn M) mask query c = wordSerialMatch M mask query c := by
    intro c
    unfold bitSliceMatch wordSerialMatch cornerTurn
    rw [foldl_sliceIntersect_eval, Bool.true_and]
  refine ⟨hInv, hSerial, hEq, fun c => ?_⟩
  rw [hEq c, hSerial c]
  rfl


/-! ## Section 4: `{3,4,3,4}` Exponential Associative Capacity & Logarithmic Diameter -/

/-- Cumulative number of `{3,4,3,4}` cusp cells within depth `D` (`∑_{k=0}^D cuspShell k`). -/
def cuspBallCapacity : Nat → Nat
  | 0 => cuspShell 0
  | D + 1 => cuspBallCapacity D + cuspShell (D + 1)

/-- Volume of a `d`-dimensional flat Euclidean box `[-r, r]^d` of radius `r`: `(2 r + 1) ^ d`. -/
def flatGridCapacity (d r : Nat) : Nat :=
  (2 * r + 1) ^ d

private theorem cuspShell_le_cuspBallCapacity (D : Nat) : cuspShell D ≤ cuspBallCapacity D := by
  cases D with
  | zero => exact Nat.le_refl _
  | succ k =>
    unfold cuspBallCapacity
    omega

private theorem cuspBallCapacity_geom_lower :
    ∀ D : Nat, 17 * cuspBallCapacity D + 1 ≥ 18 ^ (D + 1) := by
  intro D
  induction D with
  | zero =>
    unfold cuspBallCapacity
    rw [thm_cusp_growth_ge_18.1]
    decide
  | succ k ih =>
    have hShell : cuspShell (k + 1) ≥ 18 ^ (k + 1) := thm_unconditional_cusp_shell_exp (k + 1)
    change 17 * (cuspBallCapacity k + cuspShell (k + 1)) + 1 ≥ 18 ^ (k + 2)
    rw [Nat.pow_succ]
    omega

private theorem flat4_lt_pow18_all_ge_3 :
    ∀ r : Nat, r ≥ 3 → flatGridCapacity 4 r < 18 ^ r := by
  intro r hr
  induction r with
  | zero => omega
  | succ k ih =>
    by_cases hk : k < 3
    · have hk3 : k = 2 := by omega
      subst hk3
      decide
    · have hkGe : k ≥ 3 := by omega
      have hPrev := ih hkGe
      unfold flatGridCapacity at hPrev ⊢
      have hStepLin : 2 * (k + 1) + 1 ≤ 2 * (2 * k + 1) := by omega
      have hPow4 : (2 * (k + 1) + 1) ^ 4 ≤ 16 * (2 * k + 1) ^ 4 := by
        calc (2 * (k + 1) + 1) ^ 4
            ≤ (2 * (2 * k + 1)) ^ 4 := Nat.pow_le_pow_left hStepLin 4
          _ = 2 ^ 4 * (2 * k + 1) ^ 4 := Nat.mul_pow 2 (2 * k + 1) 4
          _ = 16 * (2 * k + 1) ^ 4 := rfl
      have hMul16 : 16 * (2 * k + 1) ^ 4 < 16 * 18 ^ k := by omega
      have h18 : 16 * 18 ^ k ≤ 18 ^ (k + 1) := by
        rw [Nat.pow_succ]
        omega
      omega

private theorem le_pow18_self : ∀ n : Nat, n ≤ 18 ^ n := by
  intro n
  induction n with
  | zero => decide
  | succ k ih =>
    rw [Nat.pow_succ]
    have hPos : 18 ^ k ≥ 1 := Nat.one_le_pow k 18 (by decide)
    omega

/-- Headline Theorem 4 (`{3,4,3,4}` Exponential Associative Capacity & Logarithmic Diameter):
    Bridged unconditionally to `Vibe.CuspGrowth.thm_cusp_growth_ge_18`:
    1. Every shell satisfies `18 ^ D ≤ cuspShell D` and every cumulative ball satisfies
       `17 * cuspBallCapacity D + 1 ≥ 18 ^ (D + 1)` (i.e. `(18 ^ (D + 1) - 1) / 17 ≤ cuspBallCapacity D`).
    2. Any record table of size `N ≤ 18 ^ D` fits inside `{3,4,3,4}` radius `D`, and every finite
       `N : Nat` fits inside some hyperbolic radius `D ≤ N`.
    3. For EVERY radius `r ≥ 3`, 4D flat Euclidean capacity `(2 r + 1) ^ 4` is strictly dominated by
       both `18 ^ r` and `cuspShell r`, with explicit `r = 4` witness `6,561 < 104,976 < 110,298`. -/
theorem thm_asc_hyperbolic_capacity_and_log_diameter :
    (∀ D : Nat, 18 ^ D ≤ cuspShell D) ∧
    (∀ D : Nat, 17 * cuspBallCapacity D + 1 ≥ 18 ^ (D + 1) ∧
      (18 ^ (D + 1) - 1) / 17 ≤ cuspBallCapacity D) ∧
    (∀ N D : Nat, N ≤ 18 ^ D → N ≤ cuspShell D ∧ N ≤ cuspBallCapacity D) ∧
    (∀ N : Nat, ∃ D : Nat, D ≤ N ∧ N ≤ cuspBallCapacity D) ∧
    (∀ r : Nat, r ≥ 3 → flatGridCapacity 4 r < 18 ^ r ∧ flatGridCapacity 4 r < cuspShell r) ∧
    (flatGridCapacity 4 4 = 6561 ∧ 18 ^ 4 = 104976 ∧ cuspShell 4 = 110298 ∧
      flatGridCapacity 4 4 < 18 ^ 4 ∧ 18 ^ 4 < cuspShell 4) := by
  refine ⟨thm_unconditional_cusp_shell_exp, ?_, ?_, ?_, ?_, ?_⟩
  · intro D
    have hG := cuspBallCapacity_geom_lower D
    refine ⟨hG, ?_⟩
    have hSub : 18 ^ (D + 1) - 1 ≤ 17 * cuspBallCapacity D := by omega
    have hDiv := Nat.div_le_div_right (c := 17) hSub
    rw [Nat.mul_div_cancel_left (cuspBallCapacity D) (by decide : 0 < 17)] at hDiv
    exact hDiv
  · intro N D hN
    have hShell := thm_unconditional_cusp_shell_exp D
    have hBall := cuspShell_le_cuspBallCapacity D
    exact ⟨Nat.le_trans hN hShell, Nat.le_trans (Nat.le_trans hN hShell) hBall⟩
  · intro N
    refine ⟨N, Nat.le_refl N, ?_⟩
    exact Nat.le_trans (Nat.le_trans (le_pow18_self N) (thm_unconditional_cusp_shell_exp N))
      (cuspShell_le_cuspBallCapacity N)
  · intro r hr
    have h1 := flat4_lt_pow18_all_ge_3 r hr
    exact ⟨h1, Nat.lt_of_lt_of_le h1 (thm_unconditional_cusp_shell_exp r)⟩
  · refine ⟨by decide, by decide, thm_foata_exact_initial_values.2.1.2.2.2.2, by decide, ?_⟩
    rw [thm_foata_exact_initial_values.2.1.2.2.2.2]
    decide


/-! ## Section 5: 2-Bitplane SIMD Ternary Algebra Exactness -/

/-- Exact signed ternary multiplication / HDC binding on `Vibe.Tone` (`{-1, 0, +1}`). -/
def toneMul : Tone → Tone → Tone
  | .pos, .pos => .pos
  | .neg, .neg => .pos
  | .pos, .neg => .neg
  | .neg, .pos => .neg
  | _, _ => .zero

/-- Exact Kleene strong `min` on `Vibe.Tone` (`-1 < 0 < +1`). -/
def toneMin : Tone → Tone → Tone
  | .neg, _ => .neg
  | _, .neg => .neg
  | .pos, .pos => .pos
  | _, _ => .zero

/-- Exact Kleene strong `max` on `Vibe.Tone` (`-1 < 0 < +1`). -/
def toneMax : Tone → Tone → Tone
  | .pos, _ => .pos
  | _, .pos => .pos
  | .neg, .neg => .neg
  | _, _ => .zero

/-- Encode a ternary `Tone` into two 1-bit SIMD planes `(pos, neg)`:
    `pos ↦ (true, false)`, `neg ↦ (false, true)`, `zero ↦ (false, false)`. -/
def toneToPlanes : Tone → Bool × Bool
  | .pos => (true, false)
  | .neg => (false, true)
  | .zero => (false, false)

/-- Validity predicate ruling out the forbidden `(true, true)` bitplane combination. -/
def validPlanes (pn : Bool × Bool) : Bool :=
  !(pn.1 && pn.2)

/-- Decode a 2-bitplane pair back to `Tone`. -/
def planesToTone (pn : Bool × Bool) : Tone :=
  if pn.1 then .pos else if pn.2 then .neg else .zero

/-- Branchless SIMD bitplane negation `(p, n) ↦ (n, p)`. -/
def planesNeg (pn : Bool × Bool) : Bool × Bool :=
  (pn.2, pn.1)

/-- Branchless SIMD bitplane ternary multiplication / HDC binding. -/
def planesMul (a b : Bool × Bool) : Bool × Bool :=
  ((a.1 && b.1) || (a.2 && b.2), (a.1 && b.2) || (a.2 && b.1))

/-- Branchless SIMD bitplane Kleene `min`. -/
def planesMin (a b : Bool × Bool) : Bool × Bool :=
  (a.1 && b.1, a.2 || b.2)

/-- Branchless SIMD bitplane Kleene `max`. -/
def planesMax (a b : Bool × Bool) : Bool × Bool :=
  (a.1 || b.1, a.2 && b.2)

/-- Headline Theorem 5 (Exact 2-Bitplane SIMD Ternary Algebra Bijection & Homomorphism):
    1. `toneToPlanes` and `planesToTone` form an exact bijection between `Vibe.Tone` and
       `{pn : Bool × Bool // validPlanes pn = true}`.
    2. Branchless bitwise `planesNeg`, `planesMul`, `planesMin`, and `planesMax` preserve
       `validPlanes` on ALL valid pairs and commute identically with `Tone.dual`, `toneMul`,
       `toneMin`, and `toneMax` across ALL `3 × 3 = 9` tone pairs (matching integer arithmetic
       on `Tone.value` identically). -/
theorem thm_asc_ternary_bitplane_simd_exact :
    (∀ t : Tone, validPlanes (toneToPlanes t) = true) ∧
    (∀ t : Tone, planesToTone (toneToPlanes t) = t) ∧
    (∀ pn : Bool × Bool, validPlanes pn = true → toneToPlanes (planesToTone pn) = pn) ∧
    (∀ a b : Bool × Bool, validPlanes a = true → validPlanes b = true →
      validPlanes (planesNeg a) = true ∧
      validPlanes (planesMul a b) = true ∧
      validPlanes (planesMin a b) = true ∧
      validPlanes (planesMax a b) = true) ∧
    (∀ t : Tone, planesNeg (toneToPlanes t) = toneToPlanes t.dual) ∧
    (∀ a b : Tone,
      planesMul (toneToPlanes a) (toneToPlanes b) = toneToPlanes (toneMul a b) ∧
      planesMin (toneToPlanes a) (toneToPlanes b) = toneToPlanes (toneMin a b) ∧
      planesMax (toneToPlanes a) (toneToPlanes b) = toneToPlanes (toneMax a b) ∧
      (toneMul a b).value = a.value * b.value ∧
      (toneMin a b).value = min a.value b.value ∧
      (toneMax a b).value = max a.value b.value) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro t; cases t <;> rfl
  · intro t; cases t <;> rfl
  · rintro ⟨p, n⟩ hv
    cases p <;> cases n <;> simp_all [validPlanes, planesToTone, toneToPlanes]
  · rintro ⟨p1, n1⟩ ⟨p2, n2⟩ ha hb
    cases p1 <;> cases n1 <;> cases p2 <;> cases n2 <;>
      simp_all [validPlanes, planesNeg, planesMul, planesMin, planesMax]
  · intro t; cases t <;> rfl
  · intro a b
    cases a <;> cases b <;> decide

end Associative3434

end Compute

end Vibe
