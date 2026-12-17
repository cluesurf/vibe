module

public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D `D_4` Yang-Mills Decimation Contraction and Honest Crossover Boundary

Scope: Five constructive theorems for `OP-11` (4D `D_4` lattice Yang-Mills reflection-positive
decimation, `SU(2)` character-ratio contraction, effective string tension monotonicity, and the
exact mathematical distinction between Migdal-Kadanoff upper-bound decimation and the unsolved
Tomboulis transverse-fluctuation Clay Millennium obstruction across `(0.2375, 40.0)`):

1. `thm_vibe_ymp_tomboulis_decimation_gap_inheritance`: If a reflection-positive decimation step
   satisfies `m β ≥ m (step β) / λ` with `λ > 0` and `k` steps map `β` into a certified gapped
   basin `m (step^[k] β) ≥ m₀ > 0`, then `m β ≥ m₀ / λ ^ k > 0` unconditionally.
2. `thm_vibe_ymp_su2_character_ratio_strict_contraction`: For any `0 < u < 1` and decimation power
   `r ≥ 2`, `u ^ r < u` and `∀ k, u ^ (r ^ k) ≤ u ^ (2 ^ k)` (doubly-exponential suppression into
   the strong-coupling basin), contrasted with the deconfinement fixed point `1 ^ (r ^ k) = 1`.
3. `thm_vibe_ymp_string_tension_positivity_and_monotonicity`: For `σ(u) = -Real.log u` on
   `0 < u < 1`, `σ(u) > 0`, strict anti-monotonicity `u₁ < u₂ → σ(u₂) < σ(u₁)`, and exact
   decimation scaling `σ(u ^ r) = r * σ(u)`.
4. `thm_vibe_ymp_honest_crossover_gap_reduction_and_clay_wall`: Formalizes the exact distinction
   between (a) Migdal-Kadanoff upper-bound decimation (which drives every `0 < u < 1` below any
   Dobrushin threshold `0 < u_D < 1` in finitely many steps) and (b) the exact Tomboulis
   lower-bound obstruction `m β ≥ m (step β) / λ - δ_trans β`, proving both conditional closure
   when `δ_trans β < m (step β) / λ` and an explicit zero-gap countermodel when
   `δ_trans β = m (step β) / λ`.
5. `thm_vibe_ymp_master_certificate_and_scope_boundary`: Combines Theorems 1–4 with an explicit
   candid scope boundary over the crossover window `(0.2375, 40.0)`.

Does not prove: Infinite-volume 4D `SU(2)` or `SU(3)` continuum Yang-Mills mass gap across the
intermediate crossover window `(0.2375, 40.0)` without uncontrolled bond-moving approximations,
nor an analytical upper bound `δ_trans(β) < m(step β) / λ` inside `(0.2375, 40.0)`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4YangMillsDecimationAndCrossoverPush

/-! ## Section 1: Reflection-Positive Decimation Gap Inheritance -/

/-- **Headline Theorem 1 (Tomboulis Decimation Gap Inheritance):**
    If a reflection-positive decimation step satisfies `m β' ≥ m (step β') / lam` with `lam > 0`
    for every coupling `β'`, and `k` iterations of `step` carry `β` into a certified gapped basin
    `m (step^[k] β) ≥ m₀ > 0`, then `m β ≥ m₀ / lam ^ k > 0` unconditionally. -/
theorem thm_vibe_ymp_tomboulis_decimation_gap_inheritance
    (m step : ℝ → ℝ) (lam m₀ : ℝ) (hlam : 0 < lam) (hm₀ : 0 < m₀)
    (hstep : ∀ β' : ℝ, m (step β') / lam ≤ m β') :
    ∀ (k : ℕ) (β : ℝ), m₀ ≤ m (step^[k] β) →
      m₀ / lam ^ k ≤ m β ∧ 0 < m₀ / lam ^ k := by
  intro k
  induction k with
  | zero =>
      intro β hbase
      refine ⟨?_, ?_⟩
      · simpa using hbase
      · simpa using hm₀
  | succ k ih =>
      intro β hbase
      have hbase' : m₀ ≤ m (step^[k] (step β)) := by
        simpa [Function.iterate_succ_apply] using hbase
      have ⟨hle, _⟩ := ih (step β) hbase'
      have hdiv : (m₀ / lam ^ k) / lam ≤ m (step β) / lam :=
        div_le_div_of_nonneg_right hle hlam.le
      have hchain : (m₀ / lam ^ k) / lam ≤ m β :=
        le_trans hdiv (hstep β)
      have hpow : (m₀ / lam ^ k) / lam = m₀ / lam ^ (k + 1) := by
        rw [div_div, pow_succ]
      refine ⟨?_, ?_⟩
      · rwa [hpow] at hchain
      · positivity

/-! ## Section 2: `SU(2)` Character-Ratio Strict Contraction -/

/-- **Headline Theorem 2 (`SU(2)` Character-Ratio Strict Contraction):**
    For any character ratio `0 < u < 1` and decimation power `r ≥ 2`:
    1. Single-step strict contraction `u ^ r < u`.
    2. Doubly-exponential domination `∀ k, u ^ (r ^ k) ≤ u ^ (2 ^ k)`.
    3. Persistence inside `(0, 1)` at every decimation depth `k`.
    4. Contrast with the zero-tension deconfinement fixed point `1 ^ (r ^ k) = 1`. -/
theorem thm_vibe_ymp_su2_character_ratio_strict_contraction
    (u : ℝ) (hu0 : 0 < u) (hu1 : u < 1) (r : ℕ) (hr : 2 ≤ r) :
    u ^ r < u ∧
    (∀ k : ℕ, u ^ (r ^ k) ≤ u ^ (2 ^ k)) ∧
    (∀ k : ℕ, 0 < u ^ (r ^ k) ∧ u ^ (r ^ k) < 1) ∧
    (∀ k : ℕ, (1 : ℝ) ^ (r ^ k) = 1) := by
  have hr1 : 1 < r := lt_of_lt_of_le (by norm_num) hr
  refine ⟨?_, ?_, ?_, ?_⟩
  · simpa using pow_lt_pow_right_of_lt_one₀ hu0 hu1 hr1
  · intro k
    have hpow_le : 2 ^ k ≤ r ^ k := Nat.pow_le_pow_left hr k
    exact pow_le_pow_of_le_one hu0.le hu1.le hpow_le
  · intro k
    have hrk_pos : 0 < r ^ k := Nat.pos_of_ne_zero (pow_ne_zero k (by omega))
    exact ⟨pow_pos hu0 (r ^ k), pow_lt_one₀ hu0.le hu1 (Nat.ne_of_gt hrk_pos)⟩
  · intro k
    exact one_pow (r ^ k)

/-! ## Section 3: Effective String Tension Positivity, Monotonicity, and Scaling -/

/-- Effective Migdal-Kadanoff string tension `σ(u) = -log u` for a character ratio `u > 0`. -/
noncomputable def stringTension (u : ℝ) : ℝ := -Real.log u

/-- **Headline Theorem 3 (String Tension Positivity, Monotonicity, and Decimation Scaling):**
    On `0 < u < 1`, the effective string tension `σ(u) = -log u` is strictly positive, strictly
    decreasing in `u`, and scales multiplicatively by `r` under `u ↦ u ^ r` (and by `r ^ k`
    under `k`-step decimation `u ↦ u ^ (r ^ k)`). -/
theorem thm_vibe_ymp_string_tension_positivity_and_monotonicity :
    (∀ u : ℝ, 0 < u → u < 1 → 0 < stringTension u) ∧
    (∀ u₁ u₂ : ℝ, 0 < u₁ → u₁ < u₂ → stringTension u₂ < stringTension u₁) ∧
    (∀ (u : ℝ) (r : ℕ), 0 < u → stringTension (u ^ r) = (r : ℝ) * stringTension u) ∧
    (∀ (u : ℝ) (r k : ℕ), 0 < u →
      stringTension (u ^ (r ^ k)) = ((r ^ k : ℕ) : ℝ) * stringTension u) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro u hu0 hu1
    unfold stringTension
    linarith [Real.log_neg hu0 hu1]
  · intro u₁ u₂ hu₁ hlt
    unfold stringTension
    linarith [Real.log_lt_log hu₁ hlt]
  · intro u r _hu0
    unfold stringTension
    rw [Real.log_pow]
    ring
  · intro u r k _hu0
    unfold stringTension
    rw [Real.log_pow]
    ring

/-! ## Section 4: Honest Crossover Gap Reduction and the Clay Millennium Wall -/

/-- Helper lemma: for any `k : ℕ`, `k ≤ 2 ^ k`. -/
private theorem nat_le_two_pow (k : ℕ) : k ≤ 2 ^ k := by
  induction k with
  | zero => norm_num
  | succ n ih =>
      have hpos : 1 ≤ 2 ^ n := Nat.one_le_pow n 2 (by norm_num)
      calc
        n + 1 ≤ 2 ^ n + 1 := Nat.add_le_add_right ih 1
        _ ≤ 2 ^ n + 2 ^ n := Nat.add_le_add_left hpos (2 ^ n)
        _ = 2 ^ (n + 1) := by ring

/-- Exact Tomboulis lower-bound decimation inequality including the 4D transverse-fluctuation
    error term `δ_trans β`. -/
def TomboulisLowerBoundWithTransverseError
    (m step δ_trans : ℝ → ℝ) (lam : ℝ) : Prop :=
  ∀ β : ℝ, m (step β) / lam - δ_trans β ≤ m β

/-- **Headline Theorem 4 (Honest Crossover Gap Reduction and the Clay Millennium Wall):**
    Separates rigorously:
    1. **Migdal-Kadanoff upper-bound contraction:** Every `u ∈ (0, 1)` under `u ↦ u ^ r` (`r ≥ 2`)
       enters any Dobrushin strong-coupling basin `u_D ∈ (0, 1)` in finitely many steps `k`.
    2. **Conditional Tomboulis closure:** Whenever the exact 4D transverse-fluctuation error
       satisfies `δ_trans β < m (step β) / lam` under `TomboulisLowerBoundWithTransverseError`,
       the mass gap is strictly positive (`0 < m β`).
    3. **Exact Clay Millennium obstruction (countermodel witness):** Without an analytical bound
       controlling `δ_trans β < m (step β) / lam`, a strictly gapped coarse basin
       (`m_coarse = 1 > 0`, `lam = 2 > 0`) is mathematically compatible with a vanishing mass gap
       `m β = 0` when `δ_trans β = m (step β) / lam = 1/2`. -/
theorem thm_vibe_ymp_honest_crossover_gap_reduction_and_clay_wall :
    -- (1) Migdal-Kadanoff upper-bound decimation contracts every u ∈ (0, 1) into any basin u_D ∈ (0, 1)
    (∀ (u u_D : ℝ) (r : ℕ), 0 < u → u < 1 → 0 < u_D → u_D < 1 → 2 ≤ r →
      ∃ k : ℕ, u ^ (r ^ k) ≤ u_D) ∧
    -- (2) Conditional Tomboulis closure when transverse fluctuation error is strictly dominated
    (∀ (m step δ_trans : ℝ → ℝ) (lam β : ℝ),
      TomboulisLowerBoundWithTransverseError m step δ_trans lam →
      δ_trans β < m (step β) / lam → 0 < m β) ∧
    -- (3) Exact Clay Millennium obstruction: gapped coarse basin + uncontrolled δ_trans allows m = 0
    (∃ (m step δ_trans : ℝ → ℝ) (lam β : ℝ),
      0 < lam ∧
      0 < m (step β) ∧
      TomboulisLowerBoundWithTransverseError m step δ_trans lam ∧
      δ_trans β = m (step β) / lam ∧
      m β = 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro u u_D r hu0 hu1 huD0 huD1 hr
    have hσu : 0 < stringTension u :=
      (thm_vibe_ymp_string_tension_positivity_and_monotonicity).1 u hu0 hu1
    have hσD : 0 < stringTension u_D :=
      (thm_vibe_ymp_string_tension_positivity_and_monotonicity).1 u_D huD0 huD1
    obtain ⟨k, hk⟩ := exists_nat_gt (stringTension u_D / stringTension u)
    refine ⟨k, ?_⟩
    have hkle : (k : ℝ) ≤ ((r ^ k : ℕ) : ℝ) := by
      exact_mod_cast le_trans (nat_le_two_pow k) (Nat.pow_le_pow_left hr k)
    have hmul : stringTension u_D ≤ ((r ^ k : ℕ) : ℝ) * stringTension u := by
      have h1 : stringTension u_D < (k : ℝ) * stringTension u :=
        (div_lt_iff₀ hσu).mp hk
      have h2 : (k : ℝ) * stringTension u ≤ ((r ^ k : ℕ) : ℝ) * stringTension u :=
        mul_le_mul_of_nonneg_right hkle hσu.le
      linarith
    have hscale :
        stringTension (u ^ (r ^ k)) = ((r ^ k : ℕ) : ℝ) * stringTension u :=
      (thm_vibe_ymp_string_tension_positivity_and_monotonicity).2.2.2 u r k hu0
    have hlog : Real.log (u ^ (r ^ k)) ≤ Real.log u_D := by
      unfold stringTension at hmul hscale
      linarith
    have hpow_pos : 0 < u ^ (r ^ k) := pow_pos hu0 (r ^ k)
    exact (Real.log_le_log_iff hpow_pos huD0).mp hlog
  · intro m step δ_trans lam β htomb hdom
    have hlb := htomb β
    linarith
  · refine ⟨fun x => if x = 0 then 0 else 1, fun _ => 1, fun x => if x = 0 then (1 / 2 : ℝ) else 0,
      2, 0, by norm_num, by norm_num, ?_, ?_, ?_⟩
    · intro x
      by_cases hx : x = 0
      · subst hx
        norm_num
      · simp [hx]
        norm_num
    · norm_num
    · norm_num

/-! ## Section 5: Master Certificate and Candid Scope Boundary -/

/-- Canonical crossover window endpoints `(β_Dobrushin, β_Balaban) = (0.2375, 40.0)`. -/
def dobrushinBetaThreshold : ℝ := 0.2375
def balabanWeakThreshold : ℝ := 40.0

/-- **Headline Theorem 5 (Master Certificate and Honest Scope Boundary):**
    Unifies Theorems 1–4 with the explicit non-empty crossover window
    `0 < 0.2375 < 40.0`.

    Does not prove: Closing the infinite-volume 4D `SU(2)` or `SU(3)` continuum Yang-Mills mass
    gap across `(0.2375, 40.0)` without uncontrolled bond-moving approximations. -/
theorem thm_vibe_ymp_master_certificate_and_scope_boundary :
    (0 < dobrushinBetaThreshold ∧ dobrushinBetaThreshold < balabanWeakThreshold) ∧
    (∀ (m step : ℝ → ℝ) (lam m₀ : ℝ), 0 < lam → 0 < m₀ →
      (∀ β' : ℝ, m (step β') / lam ≤ m β') →
      ∀ (k : ℕ) (β : ℝ), m₀ ≤ m (step^[k] β) →
        m₀ / lam ^ k ≤ m β ∧ 0 < m₀ / lam ^ k) ∧
    (∀ (u : ℝ) (r : ℕ), 0 < u → u < 1 → 2 ≤ r →
      u ^ r < u ∧
      (∀ k : ℕ, u ^ (r ^ k) ≤ u ^ (2 ^ k)) ∧
      (∀ k : ℕ, 0 < u ^ (r ^ k) ∧ u ^ (r ^ k) < 1) ∧
      (∀ k : ℕ, (1 : ℝ) ^ (r ^ k) = 1)) ∧
    ((∀ u : ℝ, 0 < u → u < 1 → 0 < stringTension u) ∧
      (∀ u₁ u₂ : ℝ, 0 < u₁ → u₁ < u₂ → stringTension u₂ < stringTension u₁) ∧
      (∀ (u : ℝ) (r : ℕ), 0 < u → stringTension (u ^ r) = (r : ℝ) * stringTension u) ∧
      (∀ (u : ℝ) (r k : ℕ), 0 < u →
        stringTension (u ^ (r ^ k)) = ((r ^ k : ℕ) : ℝ) * stringTension u)) ∧
    ((∀ (u u_D : ℝ) (r : ℕ), 0 < u → u < 1 → 0 < u_D → u_D < 1 → 2 ≤ r →
        ∃ k : ℕ, u ^ (r ^ k) ≤ u_D) ∧
      (∀ (m step δ_trans : ℝ → ℝ) (lam β : ℝ),
        TomboulisLowerBoundWithTransverseError m step δ_trans lam →
        δ_trans β < m (step β) / lam → 0 < m β) ∧
      (∃ (m step δ_trans : ℝ → ℝ) (lam β : ℝ),
        0 < lam ∧ 0 < m (step β) ∧
        TomboulisLowerBoundWithTransverseError m step δ_trans lam ∧
        δ_trans β = m (step β) / lam ∧ m β = 0)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · unfold dobrushinBetaThreshold balabanWeakThreshold
    norm_num
  · intro m step lam m₀ hlam hm₀ hstep
    exact thm_vibe_ymp_tomboulis_decimation_gap_inheritance m step lam m₀ hlam hm₀ hstep
  · intro u r hu0 hu1 hr
    exact thm_vibe_ymp_su2_character_ratio_strict_contraction u hu0 hu1 r hr
  · exact thm_vibe_ymp_string_tension_positivity_and_monotonicity
  · exact thm_vibe_ymp_honest_crossover_gap_reduction_and_clay_wall

end D4YangMillsDecimationAndCrossoverPush
end Vibe
