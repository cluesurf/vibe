module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Card
public import Mathlib.Data.Rat.Defs

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Nested Selves, Hierarchical Agency, and Synergistic Autonomy

Scope: Seven constructive theorems formalizing nested autonomous regions, phase-tuned hierarchies,
synergistic higher-order agency, and epistemic scope boundaries on the 24-port `D_4` substrate:
(1) exact telescoping nesting-margin bound `sum_j Delta(j) <= B(0) - E(k - 1)`, finite-margin depth
cap `k * eps <= B(0)`, and parent-child margin conservation under inter-child coupling shifts;
(2) exact 8-slot multi-slot combinatorics (`247` regions, `3,025` internal cuts), unit-modulus phase
modulation invariance, and exact 2-beat bare-beat return weights (`6561/65536`, `1/65536`, `65535/65536`);
(3) native Eisenstein bare-beat phase-selective antenna (`1` vs `1/4`, incoherent `5/8` at fixed
`(1/4, 3/4)` slot occupations) paired with the exact physical-closure no-hidden-channel theorem;
(4) concrete 3-way synergistic higher-order self (`z = (x + y) mod 3`: zero pairwise correlation,
full child privacy under relational readout), exact 0%-overlap carrier replacement conjugacy, and
fission non-uniqueness;
(5) directional outgoing agency vs symmetric autonomy divergence and self-prediction disclosure
impossibility for binary and `n >= 2` modular contrarians;
(6) 5-factor ego dissociation (independent ownership/agency, awareness under narrative quieting,
and scalar-projection impossibility) plus overlapping-team laminarity obstruction;
(7) passive dyadic geometric nesting control (`2 * c_n(r / 2) <= c_n(r) / 2 < c_n(r)`) paired with
the two-model structural-to-phenomenal subject multiplicity boundary (`QualiaIndependence`).

Does not prove: Psychophysical derivation of phenomenal subject multiplicity (`AxiomE`), empirical
neural calibration, or post-mortem personal survival.

Seven public headline theorems:
1. `Vibe.NestedSelvesAndHierarchicalAgency.thm_nsha_telescoping_nesting_margin_bound`
2. `Vibe.NestedSelvesAndHierarchicalAgency.thm_nsha_phase_tuned_seven_self_and_two_beat_return`
3. `Vibe.NestedSelvesAndHierarchicalAgency.thm_nsha_phase_selective_antenna_and_physical_closure`
4. `Vibe.NestedSelvesAndHierarchicalAgency.thm_nsha_synergistic_higher_self_and_carrier_replacement`
5. `Vibe.NestedSelvesAndHierarchicalAgency.thm_nsha_directional_autonomy_vs_symmetric_binding_and_disclosure_nogo`
6. `Vibe.NestedSelvesAndHierarchicalAgency.thm_nsha_dissociable_ego_factors_and_nonoverlapping_team_obstruction`
7. `Vibe.NestedSelvesAndHierarchicalAgency.thm_nsha_passive_dyadic_nesting_control_and_subject_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace NestedSelvesAndHierarchicalAgency

/-! ## Section 1: Telescoping Nesting Margin Bound and Parent-Child Tradeoff -/

/-- Structural autonomy margin `Delta(j) = B(j) - E(j)` at chain level `j`. -/
def nestingMargin (B E : ℕ → ℚ) (j : ℕ) : ℚ :=
  B j - E j

private theorem telescoping_margin_sum_nat (B E : ℕ → ℚ) :
    ∀ n : ℕ,
      (∀ j : ℕ, j < n → B (j + 1) ≤ E j) →
      (∑ j ∈ Finset.range (n + 1), nestingMargin B E j) ≤ B 0 - E n := by
  intro n
  induction n with
  | zero =>
    intro _
    simp [nestingMargin]
  | succ m ih =>
    intro hstep
    have hm : ∀ j : ℕ, j < m → B (j + 1) ≤ E j :=
      fun j hj => hstep j (Nat.lt_succ_of_lt hj)
    have hprev := ih hm
    have hlast : B (m + 1) ≤ E m := hstep m (Nat.lt_succ_self m)
    rw [Finset.sum_range_succ]
    unfold nestingMargin at hprev ⊢
    linarith

private theorem telescoping_margin_sum_fin :
    ∀ {n : ℕ} (B E : Fin (n + 1) → ℚ),
      (∀ j : Fin n, B j.succ ≤ E j.castSucc) →
      (∑ j : Fin (n + 1), (B j - E j)) ≤ B 0 - E (Fin.last n) := by
  intro n
  induction n with
  | zero =>
    intro B E _
    rw [Fin.sum_univ_one]
    have h0 : Fin.last 0 = (0 : Fin 1) := Fin.ext (by simp)
    rw [h0]
  | succ m ih =>
    intro B E hstep
    rw [Fin.sum_univ_castSucc]
    have hprev :
        (∑ j : Fin (m + 1), (B j.castSucc - E j.castSucc)) ≤
          B 0 - E (Fin.last m).castSucc := by
      have h0 : (0 : Fin (m + 1)).castSucc = (0 : Fin (m + 2)) := Fin.ext (by simp)
      rw [← h0]
      refine ih (fun j => B j.castSucc) (fun j => E j.castSucc) ?_
      intro j
      have hsc : j.succ.castSucc = j.castSucc.succ := Fin.ext (by simp)
      rw [hsc]
      exact hstep j.castSucc
    have hlast : B (Fin.last (m + 1)) ≤ E (Fin.last m).castSucc := by
      have hls : Fin.last (m + 1) = (Fin.last m).succ := Fin.ext (by simp)
      rw [hls]
      exact hstep (Fin.last m)
    linarith

private theorem telescoping_depth_cap {n : ℕ} (B E : Fin (n + 1) → ℚ) (ε : ℚ)
    (hstep : ∀ j : Fin n, B j.succ ≤ E j.castSucc)
    (heps : ∀ j : Fin (n + 1), ε ≤ B j - E j)
    (hE : 0 ≤ E (Fin.last n)) :
    ((n + 1 : ℕ) : ℚ) * ε ≤ B 0 := by
  have h1 : (∑ _j : Fin (n + 1), ε) ≤ ∑ j : Fin (n + 1), (B j - E j) :=
    Finset.sum_le_sum fun j _ => heps j
  have h2 : (∑ _j : Fin (n + 1), ε) = ((n + 1 : ℕ) : ℚ) * ε := by
    rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
  have htel := telescoping_margin_sum_fin B E hstep
  linarith

/-- Theorem 1 (Telescoping Nesting Margin Bound, Depth Cap, and Parent-Child Coupling Tradeoff):
    For any finite laminar nesting chain `C_0 ⊂ C_1 ⊂ ... ⊂ C_n` satisfying the child-cut
    inequality `B(j + 1) ≤ E(j)` at every step:
    1. The margins telescope unconditionally: `∑_{j=0}^n (B(j) - E(j)) ≤ B(0) - E(n)`, stated both
       for `ℕ`-indexed ranges and `Fin (n + 1)` chains, together with explicit 3-level and 4-level
       specializations.
    2. If every level clears a uniform positive margin `ε` and `E(n) ≥ 0`, then
       `(n + 1) * ε ≤ B(0)`, capping finite-margin nesting depth by the microscopic capacity `B(0)`.
    3. Increasing inter-child coupling by `δ > 0` (`E_child → E_child + δ`, `B_parent → B_parent + δ`)
       strictly raises parent margin by `δ`, strictly lowers child margin by `δ`, and conserves
       their sum `Δ_child + Δ_parent`. -/
theorem thm_nsha_telescoping_nesting_margin_bound :
    (∀ (B E : ℕ → ℚ) (n : ℕ),
      (∀ j : ℕ, j < n → B (j + 1) ≤ E j) →
      (∑ j ∈ Finset.range (n + 1), nestingMargin B E j) ≤ B 0 - E n) ∧
    (∀ (n : ℕ) (B E : Fin (n + 1) → ℚ),
      (∀ j : Fin n, B j.succ ≤ E j.castSucc) →
      (∑ j : Fin (n + 1), (B j - E j)) ≤ B 0 - E (Fin.last n)) ∧
    (∀ (n : ℕ) (B E : Fin (n + 1) → ℚ) (ε : ℚ),
      (∀ j : Fin n, B j.succ ≤ E j.castSucc) →
      (∀ j : Fin (n + 1), ε ≤ B j - E j) →
      0 ≤ E (Fin.last n) →
      ((n + 1 : ℕ) : ℚ) * ε ≤ B 0) ∧
    (∀ (B0 E0 B1 E1 B2 E2 : ℚ),
      B1 ≤ E0 → B2 ≤ E1 →
      (B0 - E0) + (B1 - E1) + (B2 - E2) ≤ B0 - E2) ∧
    (∀ (B0 E0 B1 E1 B2 E2 B3 E3 : ℚ),
      B1 ≤ E0 → B2 ≤ E1 → B3 ≤ E2 →
      (B0 - E0) + (B1 - E1) + (B2 - E2) + (B3 - E3) ≤ B0 - E3) ∧
    (∀ (Bc Ec Bp Ep δ : ℚ),
      0 < δ →
      Bp - Ep < (Bp + δ) - Ep ∧
      Bc - (Ec + δ) < Bc - Ec ∧
      (Bc - (Ec + δ)) + ((Bp + δ) - Ep) = (Bc - Ec) + (Bp - Ep)) := by
  refine ⟨fun B E n h => telescoping_margin_sum_nat B E n h,
    fun _ B E h => telescoping_margin_sum_fin B E h,
    fun _ B E ε h1 h2 h3 => telescoping_depth_cap B E ε h1 h2 h3,
    ?_, ?_, ?_⟩
  · intro B0 E0 B1 E1 B2 E2 h1 h2
    linarith
  · intro B0 E0 B1 E1 B2 E2 B3 E3 h1 h2 h3
    linarith
  · intro Bc Ec Bp Ep δ hδ
    refine ⟨by linarith, by linarith, by ring⟩

/-! ## Section 2: Eight-Slot Combinatorics, Phase-Only Invariance, and Two-Beat Return -/

/-- Exact rational Eisenstein number `r + i ω` (`ω^2 + ω + 1 = 0`) represented as `(r, i) : ℚ × ℚ`. -/
abbrev QEis := ℚ × ℚ

/-- Addition in `ℚ(ω)`. -/
def qeisAdd (u v : QEis) : QEis :=
  (u.1 + v.1, u.2 + v.2)

/-- Negation in `ℚ(ω)`. -/
def qeisNeg (u : QEis) : QEis :=
  (-u.1, -u.2)

/-- Multiplication in `ℚ(ω)` modulo `ω^2 + ω + 1 = 0`. -/
def qeisMul (u v : QEis) : QEis :=
  (u.1 * v.1 - u.2 * v.2, u.1 * v.2 + u.2 * v.1 - u.2 * v.2)

/-- Complex conjugation in `ℚ(ω)`: `conj(r + i ω) = (r - i) - i ω` since `conj(ω) = -1 - ω`. -/
def qeisConj (u : QEis) : QEis :=
  (u.1 - u.2, -u.2)

/-- Exact squared modulus `|r + i ω|^2 = r^2 - r i + i^2` in `ℚ`. -/
def qeisNormSq (u : QEis) : ℚ :=
  u.1 * u.1 - u.1 * u.2 + u.2 * u.2

/-- Exact natural-number power in `ℚ(ω)`. -/
def qeisPow (z : QEis) : ℕ → QEis
  | 0 => (1, 0)
  | k + 1 => qeisMul z (qeisPow z k)

/-- Exact Eisenstein primitive cube root of unity `ω = (0, 1)`. -/
def qeisOmega : QEis := (0, 1)

/-- Exact binomial coefficient `C(n, k)` via Pascal's recurrence. -/
def binom : ℕ → ℕ → ℕ
  | _, 0 => 1
  | 0, _ + 1 => 0
  | n + 1, k + 1 => binom n k + binom n (k + 1)

/-- Number of multi-slot candidate subsets (`|A| ≥ 2`) inside an 8-slot configuration. -/
def multiSlotRegionCount8 : ℕ :=
  2 ^ 8 - 1 - 8

/-- Total distinct internal bipartitions across all multi-slot subsets (`2 ≤ |A| ≤ 8`). -/
def totalInternalBipartitions8 : ℕ :=
  ∑ s ∈ Finset.range 7, binom 8 (s + 2) * (2 ^ (s + 1) - 1)

/-- Phase-modulated 16-configuration amplitude `(1/4) * z^(3*(a*b + c*d) + m*b*c)` in `ℚ(ω)`. -/
def phaseTunedAmp (z : QEis) (m : ℕ) (a b c d : Fin 2) : QEis :=
  qeisMul (1 / 4, 0) (qeisPow z (3 * (a.val * b.val + c.val * d.val) + m * b.val * c.val))

private theorem qeisNormSq_mul (u v : QEis) :
    qeisNormSq (qeisMul u v) = qeisNormSq u * qeisNormSq v := by
  unfold qeisNormSq qeisMul
  ring

private theorem qeisNormSq_pow (z : QEis) (hz : qeisNormSq z = 1) :
    ∀ k : ℕ, qeisNormSq (qeisPow z k) = 1 := by
  intro k
  induction k with
  | zero =>
    unfold qeisPow qeisNormSq
    norm_num
  | succ m ih =>
    unfold qeisPow
    rw [qeisNormSq_mul, hz, ih]
    norm_num

private theorem phaseTunedAmp_prob_eq_one_sixteenth (z : QEis) (hz : qeisNormSq z = 1)
    (m : ℕ) (a b c d : Fin 2) :
    qeisNormSq (phaseTunedAmp z m a b c d) = 1 / 16 := by
  unfold phaseTunedAmp
  rw [qeisNormSq_mul, qeisNormSq_pow z hz]
  unfold qeisNormSq
  norm_num

private theorem phaseTuned_cross_interference_shift :
    qeisNormSq qeisOmega = 1 ∧
    phaseTunedAmp qeisOmega 1 0 1 1 0 ≠ phaseTunedAmp qeisOmega 0 0 1 1 0 := by
  constructor
  · unfold qeisNormSq qeisOmega
    norm_num
  · intro h
    have hfst : (phaseTunedAmp qeisOmega 1 0 1 1 0).1 = (phaseTunedAmp qeisOmega 0 0 1 1 0).1 :=
      congrArg Prod.fst h
    have he1 :
        3 * ((0 : Fin 2).val * (1 : Fin 2).val + (1 : Fin 2).val * (0 : Fin 2).val) +
          1 * (1 : Fin 2).val * (1 : Fin 2).val = 1 := by decide
    have he0 :
        3 * ((0 : Fin 2).val * (1 : Fin 2).val + (1 : Fin 2).val * (0 : Fin 2).val) +
          0 * (1 : Fin 2).val * (1 : Fin 2).val = 0 := by decide
    unfold phaseTunedAmp at hfst
    rw [he1, he0] at hfst
    simp only [qeisPow, qeisMul, qeisOmega] at hfst
    norm_num at hfst

/-- Theorem 2 (Eight-Slot Phase-Tuned Hierarchy Combinatorics, Phase Invariance, and Two-Beat Return):
    1. An 8-slot 4-pair `D_4` configuration contains exactly `247` multi-slot subsets (`|A| ≥ 2`)
       and exactly `3,025` distinct internal bipartitions.
    2. For every unit-modulus phase `z` (`|z|^2 = 1`) and every integer coupling `m : ℕ`, all 16
       basis configurations retain identical basis probability `1/16` (summing to `1`), while the
       central phase `z^(m b c)` strictly alters cross-cut relative amplitudes (witnessed at
       `z = ω, m = 1` vs `m = 0`).
    3. Under the bare 2-beat evolution (`4,096` total configurations across `16 × 2^8` paths with
       single-slot return `3/4` and escape `1/4`), exact whole-state return weight is
       `(3/4)^8 = 6561/65536 < 11/100`, exact zero-return weight is `(1/4)^8 = 1/65536`, and exact
       at-least-one-slot return weight is `1 - (1/4)^8 = 65535/65536 > 9999/10000`. -/
theorem thm_nsha_phase_tuned_seven_self_and_two_beat_return :
    (multiSlotRegionCount8 = 247 ∧ totalInternalBipartitions8 = 3025 ∧ 16 * 2 ^ 8 = 4096) ∧
    (∀ (z : QEis), qeisNormSq z = 1 → ∀ (m : ℕ) (a b c d : Fin 2),
      qeisNormSq (phaseTunedAmp z m a b c d) = 1 / 16) ∧
    (qeisNormSq qeisOmega = 1 ∧
      phaseTunedAmp qeisOmega 1 0 1 1 0 ≠ phaseTunedAmp qeisOmega 0 0 1 1 0) ∧
    (((3 : ℚ) / 4) ^ 8 = 6561 / 65536 ∧
      (6561 : ℚ) / 65536 < 11 / 100 ∧
      ((1 : ℚ) / 4) ^ 8 = 1 / 65536 ∧
      1 - ((1 : ℚ) / 4) ^ 8 = 65535 / 65536 ∧
      (9999 : ℚ) / 10000 < (65535 : ℚ) / 65536) := by
  refine ⟨⟨by decide, by decide, by decide⟩,
    phaseTunedAmp_prob_eq_one_sixteenth,
    phaseTuned_cross_interference_shift,
    ?_⟩
  norm_num

/-! ## Section 3: Bare-Beat Phase-Selective Antenna and Physical-Closure Theorem -/

/-- Bare-beat forward direction coin amplitude `a = (1 + ω) / 2` in `ℚ(ω)`. -/
def bareCoinA : QEis := (1 / 2, 1 / 2)

/-- Bare-beat reversal direction coin amplitude `b = (1 - ω) / 2` in `ℚ(ω)`. -/
def bareCoinB : QEis := (1 / 2, -1 / 2)

/-- Receiving-dock arrival amplitude for source preparation `(a*, +b*)`. -/
def antennaArrivalPlus : QEis :=
  qeisAdd (qeisMul bareCoinA (qeisConj bareCoinA)) (qeisMul bareCoinB (qeisConj bareCoinB))

/-- Receiving-dock arrival amplitude for source preparation `(a*, -b*)`. -/
def antennaArrivalMinus : QEis :=
  qeisAdd (qeisMul bareCoinA (qeisConj bareCoinA))
    (qeisMul bareCoinB (qeisNeg (qeisConj bareCoinB)))

/-- Off-diagonal coin orthogonality check `a b* + b a*`. -/
def bareCoinCross : QEis :=
  qeisAdd (qeisMul bareCoinA (qeisConj bareCoinB)) (qeisMul bareCoinB (qeisConj bareCoinA))

private theorem bare_antenna_identities :
    (qeisNormSq bareCoinA = 1 / 4 ∧
      qeisNormSq bareCoinB = 3 / 4 ∧
      bareCoinCross = (0, 0)) ∧
    (qeisNormSq (qeisConj bareCoinA) = 1 / 4 ∧
      qeisNormSq (qeisConj bareCoinB) = 3 / 4 ∧
      qeisNormSq (qeisNeg (qeisConj bareCoinB)) = 3 / 4) ∧
    (antennaArrivalPlus = (1, 0) ∧
      qeisNormSq antennaArrivalPlus = 1 ∧
      antennaArrivalMinus = (-1 / 2, 0) ∧
      qeisNormSq antennaArrivalMinus = 1 / 4 ∧
      (qeisNormSq antennaArrivalPlus + qeisNormSq antennaArrivalMinus) / 2 = 5 / 8) := by
  dsimp only [bareCoinCross, antennaArrivalPlus, antennaArrivalMinus, bareCoinA, bareCoinB,
    qeisAdd, qeisNeg, qeisMul, qeisConj, qeisNormSq]
  refine ⟨⟨by norm_num, by norm_num, Prod.ext (by norm_num) (by norm_num)⟩,
    ⟨by norm_num, by norm_num, by norm_num⟩,
    ⟨Prod.ext (by norm_num) (by norm_num), by norm_num,
      Prod.ext (by norm_num) (by norm_num), by norm_num, by norm_num⟩⟩

private theorem physical_closure_iter
    {State Obs : Type} (U : State → State) (proj : State → Obs) (T : Obs → Obs)
    (hclosed : ∀ x, proj (U x) = T (proj x)) :
    ∀ (k : ℕ) (x y : State), proj x = proj y → proj (U^[k] x) = proj (U^[k] y) := by
  intro k
  induction k with
  | zero =>
    intro x y hxy
    exact hxy
  | succ m ih =>
    intro x y hxy
    change proj (U^[m] (U x)) = proj (U^[m] (U y))
    apply ih
    rw [hclosed, hclosed, hxy]

/-- Theorem 3 (Phase-Selective Bare-Beat Antenna and Physical-Closure No-Hidden-Channel Theorem):
    1. In the exact Eisenstein field `ℚ(ω)` (`ω^2 + ω + 1 = 0`), the bare direction coin
       `a = (1 + ω)/2`, `b = (1 - ω)/2` is unitary (`|a|^2 = 1/4`, `|b|^2 = 3/4`, `a b* + b a* = 0`),
       and the two preparations `(a*, +b*)` and `(a*, -b*)` have identical local slot occupations
       `(1/4, 3/4)` yet yield exact receiver arrival probabilities `1` vs `1/4` (with incoherent
       average `5/8`).
    2. Physical-Closure No-Hidden-Channel Theorem: for arbitrary types `State` and `Obs`, any
       evolution `U : State → State`, physical projection `proj : State → Obs`, and closed local law
       `T : Obs → Obs` satisfying `∀ x, proj (U x) = T (proj x)`, identical initial physical states
       `proj x = proj y` produce identical physical trajectories `proj (U^[k] x) = proj (U^[k] y)`
       for every step `k : ℕ`. -/
theorem thm_nsha_phase_selective_antenna_and_physical_closure :
    ((qeisNormSq bareCoinA = 1 / 4 ∧
        qeisNormSq bareCoinB = 3 / 4 ∧
        bareCoinCross = (0, 0)) ∧
      (qeisNormSq (qeisConj bareCoinA) = 1 / 4 ∧
        qeisNormSq (qeisConj bareCoinB) = 3 / 4 ∧
        qeisNormSq (qeisNeg (qeisConj bareCoinB)) = 3 / 4) ∧
      (antennaArrivalPlus = (1, 0) ∧
        qeisNormSq antennaArrivalPlus = 1 ∧
        antennaArrivalMinus = (-1 / 2, 0) ∧
        qeisNormSq antennaArrivalMinus = 1 / 4 ∧
        (qeisNormSq antennaArrivalPlus + qeisNormSq antennaArrivalMinus) / 2 = 5 / 8)) ∧
    (∀ {State Obs : Type} (U : State → State) (proj : State → Obs) (T : Obs → Obs),
      (∀ x, proj (U x) = T (proj x)) →
      ∀ (x y : State), proj x = proj y → ∀ k : ℕ, proj (U^[k] x) = proj (U^[k] y)) :=
  ⟨bare_antenna_identities,
   fun U proj T hclosed x y hxy k => physical_closure_iter U proj T hclosed k x y hxy⟩

/-! ## Section 4: Synergistic Higher-Order Self, Carrier Replacement, and Fission -/

/-- Exact synergistic mod-3 relational invariant `R(x, y) = (x + y) mod 3` on private trits. -/
def tritRel (x y : Fin 3) : Fin 3 :=
  ⟨(x.val + y.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Four-slot microscopic carrier holding an active pair `(s0, s1)` and a disjoint spare pair
    `(s2, s3)` with `0%` slot overlap. -/
structure CarrierState4 where
  s0 : Fin 3
  s1 : Fin 3
  s2 : Fin 3
  s3 : Fin 3
  deriving DecidableEq

/-- Exact involution swapping the active pair `(0, 1)` onto the completely disjoint pair `(2, 3)`. -/
def carrierSwap (c : CarrierState4) : CarrierState4 where
  s0 := c.s2
  s1 := c.s3
  s2 := c.s0
  s3 := c.s1

/-- Relational invariant read from the active pair `(s0, s1)`. -/
def activeRel (c : CarrierState4) : Fin 3 :=
  tritRel c.s0 c.s1

/-- Relational invariant read from the replacement pair `(s2, s3)`. -/
def spareRel (c : CarrierState4) : Fin 3 :=
  tritRel c.s2 c.s3

/-- Symmetric fission map duplicating a logical state onto two distinct branches. -/
def symmetricFission (x : Fin 3) : Fin 2 → Fin 3 :=
  fun _ => x

private theorem carrierSwap_involutive (c : CarrierState4) :
    carrierSwap (carrierSwap c) = c := by
  cases c
  rfl

private theorem conjugacy_iter {α : Type} (U σ σInv : α → α)
    (hinv : ∀ s, σInv (σ s) = s) :
    ∀ (k : ℕ) (s : α),
      (fun x => σ (U (σInv x)))^[k] (σ s) = σ (U^[k] s) := by
  intro k
  induction k with
  | zero =>
    intro s
    rfl
  | succ m ih =>
    intro s
    change (fun x => σ (U (σInv x)))^[m] (σ (U (σInv (σ s)))) = σ (U^[m] (U s))
    rw [hinv s]
    exact ih (U s)

private theorem carrier_replacement_preserves_rel
    (U : CarrierState4 → CarrierState4) (c : CarrierState4) (k : ℕ) :
    spareRel ((fun x => carrierSwap (U (carrierSwap x)))^[k] (carrierSwap c)) =
      activeRel (U^[k] c) := by
  rw [conjugacy_iter U carrierSwap carrierSwap carrierSwap_involutive k c]
  rfl

/-- First trit coordinate `x` of a uniform pair index `p : Fin 9`. -/
def pairFirst3 (p : Fin 9) : Fin 3 :=
  ⟨p.val / 3, by have hp := p.isLt; omega⟩

/-- Second trit coordinate `y` of a uniform pair index `p : Fin 9`. -/
def pairSecond3 (p : Fin 9) : Fin 3 :=
  ⟨p.val % 3, Nat.mod_lt _ (by decide)⟩

private theorem tritRel_pure_synergy_and_privacy :
    (∀ u v : Fin 3,
      (Finset.univ.filter (fun p : Fin 9 =>
        pairFirst3 p = u ∧ tritRel (pairFirst3 p) (pairSecond3 p) = v)).card = 1 ∧
      (Finset.univ.filter (fun p : Fin 9 =>
        pairSecond3 p = u ∧ tritRel (pairFirst3 p) (pairSecond3 p) = v)).card = 1 ∧
      (Finset.univ.filter (fun p : Fin 9 =>
        pairFirst3 p = u ∧ pairSecond3 p = v)).card = 1) ∧
    (∀ x₁ y₁ x₂ y₂ : Fin 3,
      (x₁ = x₂ ∧ tritRel x₁ y₁ = tritRel x₂ y₂ → y₁ = y₂) ∧
      (y₁ = y₂ ∧ tritRel x₁ y₁ = tritRel x₂ y₂ → x₁ = x₂)) ∧
    (∀ r x : Fin 3,
      (Finset.univ.filter (fun y : Fin 3 => tritRel x y = r)).card = 1 ∧
      (Finset.univ.filter (fun p : Fin 9 =>
        tritRel (pairFirst3 p) (pairSecond3 p) = r)).card = 3) := by
  decide

/-- Theorem 4 (Synergistic Higher-Order Self, Child Privacy, Carrier Replacement, and Fission):
    1. Pure 3-way synergy: over all 9 uniform pairs `(x, y)` indexed by `p : Fin 9` with
       `z = (x + y) mod 3`, every pair `(x, z)`, `(y, z)`, `(x, y)` has exact uniform joint count
       `1` (zero pairwise correlation), while any two components uniquely determine the third.
    2. Child privacy under relational readout: every relational readout `r : Fin 3` leaves all 3
       values of child `A`'s private trit equally compatible (exact count `1` per `x`, `3` total).
    3. Microscopic carrier replacement continuity: conjugating any evolution `U` by `carrierSwap`
       (0% slot overlap `(0, 1) ↔ (2, 3)`) preserves the logical higher-self relational trajectory
       identically for every step `k : ℕ`, generalized to arbitrary bijections `(σ, σInv)`.
    4. Fission non-uniqueness: symmetric fission produces two distinct branches `0 ≠ 1 : Fin 2`
       with identical inherited state, so any predicate depending solely on state similarity holds
       identically on both branches. -/
theorem thm_nsha_synergistic_higher_self_and_carrier_replacement :
    ((∀ u v : Fin 3,
        (Finset.univ.filter (fun p : Fin 9 =>
          pairFirst3 p = u ∧ tritRel (pairFirst3 p) (pairSecond3 p) = v)).card = 1 ∧
        (Finset.univ.filter (fun p : Fin 9 =>
          pairSecond3 p = u ∧ tritRel (pairFirst3 p) (pairSecond3 p) = v)).card = 1 ∧
        (Finset.univ.filter (fun p : Fin 9 =>
          pairFirst3 p = u ∧ pairSecond3 p = v)).card = 1) ∧
      (∀ x₁ y₁ x₂ y₂ : Fin 3,
        (x₁ = x₂ ∧ tritRel x₁ y₁ = tritRel x₂ y₂ → y₁ = y₂) ∧
        (y₁ = y₂ ∧ tritRel x₁ y₁ = tritRel x₂ y₂ → x₁ = x₂)) ∧
      (∀ r x : Fin 3,
        (Finset.univ.filter (fun y : Fin 3 => tritRel x y = r)).card = 1 ∧
        (Finset.univ.filter (fun p : Fin 9 =>
          tritRel (pairFirst3 p) (pairSecond3 p) = r)).card = 3)) ∧
    (∀ (U : CarrierState4 → CarrierState4) (c : CarrierState4) (k : ℕ),
      spareRel ((fun x => carrierSwap (U (carrierSwap x)))^[k] (carrierSwap c)) =
        activeRel (U^[k] c)) ∧
    (∀ {α β : Type} (U σ σInv : α → α) (obs : α → β),
      (∀ s, σInv (σ s) = s) →
      ∀ (s : α) (k : ℕ),
        obs (σInv ((fun x => σ (U (σInv x)))^[k] (σ s))) = obs (U^[k] s)) ∧
    (∀ (P : Fin 3 → Prop) (x : Fin 3),
      ((0 : Fin 2) ≠ (1 : Fin 2)) ∧
      symmetricFission x 0 = symmetricFission x 1 ∧
      (P (symmetricFission x 0) ↔ P (symmetricFission x 1))) := by
  refine ⟨tritRel_pure_synergy_and_privacy, carrier_replacement_preserves_rel, ?_, ?_⟩
  · intro α β U σ σInv obs hinv s k
    rw [conjugacy_iter U σ σInv hinv k s, hinv]
  · intro P x
    exact ⟨by decide, rfl, Iff.rfl⟩

/-! ## Section 5: Directional Autonomy vs Symmetric Binding and Disclosure Impossibility -/

/-- Deterministic modular contrarian responder mapping any disclosed prediction `p : Fin n`
    (`n ≥ 2`) to `(p + 1) mod n`. -/
def contrarianMod {n : ℕ} (hn : 2 ≤ n) (p : Fin n) : Fin n :=
  ⟨(p.val + 1) % n, Nat.mod_lt _ (by omega)⟩

private theorem contrarianMod_ne_self {n : ℕ} (hn : 2 ≤ n) (p : Fin n) :
    contrarianMod hn p ≠ p := by
  intro h
  have hval : (p.val + 1) % n = p.val := congrArg Fin.val h
  have hp : p.val < n := p.isLt
  by_cases hlt : p.val + 1 < n
  · rw [Nat.mod_eq_of_lt hlt] at hval
    omega
  · have heq : p.val + 1 = n := by omega
    rw [heq, Nat.mod_self] at hval
    omega

/-- Theorem 5 (Directional Autonomy vs Symmetric Binding Divergence and Disclosure Impossibility):
    1. Recording an agent's decision `D` into the exterior (`E' = E + h_D`, `h_D > 0`) at fixed
       internal binding `B` strictly lowers the symmetric autonomy margin (`Δ' = Δ - h_D < Δ`),
       and flips symmetric autonomy strictly negative (`Δ' < 0`) whenever `h_D > B - E`, even
       while directional outgoing influence `Δ_out = h_D > 0` strictly exceeds incoming command
       `Δ_in = 0`.
    2. Self-Prediction Disclosure Impossibility: every disclosed binary prediction `p : Bool` is
       strictly falsified by `!p`, and every disclosed `n`-ary prediction `p : Fin n` (`n ≥ 2`) is
       strictly falsified by `contrarianMod hn p`. -/
theorem thm_nsha_directional_autonomy_vs_symmetric_binding_and_disclosure_nogo :
    (∀ (B E hD : ℚ),
      0 < hD →
      B - (E + hD) = (B - E) - hD ∧
      B - (E + hD) < B - E ∧
      (B - E < hD → B - (E + hD) < 0 ∧ (0 : ℚ) < hD)) ∧
    (((62 : ℚ) / 100 - 0 > 0) ∧
      ((62 : ℚ) / 100 - (0 + 1) < 0) ∧
      ((0 : ℚ) < 1)) ∧
    (∀ p : Bool, (!p) ≠ p) ∧
    (∀ (n : ℕ) (hn : 2 ≤ n) (p : Fin n), contrarianMod hn p ≠ p) := by
  refine ⟨?_, by norm_num, ?_, fun _ hn p => contrarianMod_ne_self hn p⟩
  · intro B E hD hhD
    refine ⟨by ring, by linarith, fun hlt => ⟨by linarith, hhD⟩⟩
  · intro p
    cases p <;> decide

/-! ## Section 6: Five-Factor Ego Dissociation and Overlapping-Team Obstruction -/

/-- Five-factor operational self-model profile separating ownership, agency, perspective,
    autobiographical narrative, and durable episodic retention. -/
structure EgoProfile where
  ownership : Bool
  agency : Bool
  perspective : Bool
  narrative : Bool
  retention : Bool
  deriving DecidableEq

/-- Additive scalar count of active factors in an `EgoProfile` (`0..5`). -/
def egoFactorSum (p : EgoProfile) : ℕ :=
  (if p.ownership then 1 else 0) +
  (if p.agency then 1 else 0) +
  (if p.perspective then 1 else 0) +
  (if p.narrative then 1 else 0) +
  (if p.retention then 1 else 0)

/-- Baseline waking self-model profile with all five factors active. -/
def egoNormal : EgoProfile := ⟨true, true, true, true, true⟩

/-- Meditative or present-centered absorption: narrative quiets while perspective and retention hold. -/
def egoMeditativeQuieting : EgoProfile := ⟨true, true, true, false, true⟩

/-- Passive moving rubber-hand illusion: ownership present without felt motor agency. -/
def egoRubberHand : EgoProfile := ⟨true, false, true, true, true⟩

/-- Incongruent active control: felt motor agency without limb ownership. -/
def egoIncongruentControl : EgoProfile := ⟨false, true, true, true, true⟩

/-- Anarchic or disowned limb profile: neither limb ownership nor motor agency attributed. -/
def egoAnarchicHand : EgoProfile := ⟨false, false, true, true, true⟩

/-- Severe anterograde amnesia (H.M. profile): momentary perspective intact, durable retention absent. -/
def egoAmnesiaHM : EgoProfile := ⟨true, true, true, true, false⟩

/-- Five distinct empirical dissociation profiles indexed by `Fin 5`. -/
def fiveEgoProfiles : Fin 5 → EgoProfile
  | ⟨0, _⟩ => egoNormal
  | ⟨1, _⟩ => egoMeditativeQuieting
  | ⟨2, _⟩ => egoRubberHand
  | ⟨3, _⟩ => egoAnarchicHand
  | ⟨4, _⟩ => egoAmnesiaHM

/-- Laminarity predicate on a family of subsets of a 3-person universe `Fin 3`:
    every pair of members is disjoint (`A ∩ B = ∅`) or nested (`A ⊆ B` or `B ⊆ A`). -/
def IsLaminar3 (F : Finset (Finset (Fin 3))) : Prop :=
  ∀ A ∈ F, ∀ B ∈ F, (∀ x : Fin 3, ¬ (x ∈ A ∧ x ∈ B)) ∨ A ⊆ B ∨ B ⊆ A

/-- First team `{0, 1}` sharing member `1` with `groupTeamB`. -/
def groupTeamA : Finset (Fin 3) :=
  Finset.univ.filter (fun x : Fin 3 => x = 0 ∨ x = 1)

/-- Second team `{1, 2}` sharing member `1` with `groupTeamA`. -/
def groupTeamB : Finset (Fin 3) :=
  Finset.univ.filter (fun x : Fin 3 => x = 1 ∨ x = 2)

private theorem ownership_agency_four_corners :
    ∀ bOwn bAg : Bool,
      ∃ p : EgoProfile,
        (p = egoNormal ∨ p = egoRubberHand ∨ p = egoIncongruentControl ∨ p = egoAnarchicHand) ∧
        p.ownership = bOwn ∧ p.agency = bAg := by
  intro bOwn bAg
  cases bOwn <;> cases bAg
  · exact ⟨egoAnarchicHand, Or.inr (Or.inr (Or.inr rfl)), rfl, rfl⟩
  · exact ⟨egoIncongruentControl, Or.inr (Or.inr (Or.inl rfl)), rfl, rfl⟩
  · exact ⟨egoRubberHand, Or.inr (Or.inl rfl), rfl, rfl⟩
  · exact ⟨egoNormal, Or.inl rfl, rfl, rfl⟩

private theorem fiveEgoProfiles_injective :
    ∀ i j : Fin 5, fiveEgoProfiles i = fiveEgoProfiles j → i = j := by
  decide

private theorem no_scalar_bool_separates_five_ego (f : EgoProfile → Bool) :
    ∃ i j : Fin 5, i ≠ j ∧ f (fiveEgoProfiles i) = f (fiveEgoProfiles j) := by
  cases h0 : f (fiveEgoProfiles 0) <;>
  cases h1 : f (fiveEgoProfiles 1) <;>
  cases h2 : f (fiveEgoProfiles 2)
  · exact ⟨0, 1, by decide, by rw [h0, h1]⟩
  · exact ⟨0, 1, by decide, by rw [h0, h1]⟩
  · exact ⟨0, 2, by decide, by rw [h0, h2]⟩
  · exact ⟨1, 2, by decide, by rw [h1, h2]⟩
  · exact ⟨1, 2, by decide, by rw [h1, h2]⟩
  · exact ⟨0, 2, by decide, by rw [h0, h2]⟩
  · exact ⟨0, 1, by decide, by rw [h0, h1]⟩
  · exact ⟨0, 1, by decide, by rw [h0, h1]⟩

private theorem overlapping_groups_not_laminar :
    ∀ F : Finset (Finset (Fin 3)), IsLaminar3 F →
      ¬ (groupTeamA ∈ F ∧ groupTeamB ∈ F) := by
  intro F hlam ⟨hA, hB⟩
  rcases hlam groupTeamA hA groupTeamB hB with hdisj | hsub1 | hsub2
  · have h1A : (1 : Fin 3) ∈ groupTeamA := by decide
    have h1B : (1 : Fin 3) ∈ groupTeamB := by decide
    exact hdisj 1 ⟨h1A, h1B⟩
  · have h0A : (0 : Fin 3) ∈ groupTeamA := by decide
    have h0B : (0 : Fin 3) ∉ groupTeamB := by decide
    exact h0B (hsub1 h0A)
  · have h2B : (2 : Fin 3) ∈ groupTeamB := by decide
    have h2A : (2 : Fin 3) ∉ groupTeamA := by decide
    exact h2A (hsub2 h2B)

/-- Theorem 6 (Five-Factor Ego Dissociation and Overlapping-Team Laminarity Obstruction):
    1. Ownership and agency are mutually independent across explicit empirical profiles (all 4
       combinations realized), narrative identity can drop to `false` while perspective and
       retention remain `true` (`egoMeditativeQuieting`), durable retention can drop to `false`
       while perspective remains `true` (`egoAmnesiaHM`), four pairwise-distinct profiles share
       identical additive factor sum `egoFactorSum = 4` (with `egoAnarchicHand` at `3`), proving
       no additive scalar sum separates them, and no single boolean projection distinguishes the 5
       pairwise-distinct profiles.
    2. Two overlapping non-nested groups `groupTeamA = {0, 1}` and `groupTeamB = {1, 2}` sharing
       member `1` with distinct exclusive members `0` and `2` cannot simultaneously belong to any
       laminar family of autonomous boundaries in the same factorization. -/
theorem thm_nsha_dissociable_ego_factors_and_nonoverlapping_team_obstruction :
    (∀ bOwn bAg : Bool,
      ∃ p : EgoProfile,
        (p = egoNormal ∨ p = egoRubberHand ∨ p = egoIncongruentControl ∨ p = egoAnarchicHand) ∧
        p.ownership = bOwn ∧ p.agency = bAg) ∧
    (egoMeditativeQuieting.narrative = false ∧
      egoMeditativeQuieting.perspective = true ∧
      egoMeditativeQuieting.retention = true ∧
      egoAmnesiaHM.retention = false ∧
      egoAmnesiaHM.perspective = true) ∧
    (egoFactorSum egoMeditativeQuieting = 4 ∧
      egoFactorSum egoRubberHand = 4 ∧
      egoFactorSum egoIncongruentControl = 4 ∧
      egoFactorSum egoAmnesiaHM = 4 ∧
      egoFactorSum egoAnarchicHand = 3 ∧
      egoMeditativeQuieting ≠ egoRubberHand ∧
      egoMeditativeQuieting ≠ egoIncongruentControl ∧
      egoMeditativeQuieting ≠ egoAmnesiaHM ∧
      egoRubberHand ≠ egoIncongruentControl ∧
      egoRubberHand ≠ egoAmnesiaHM ∧
      egoIncongruentControl ≠ egoAmnesiaHM) ∧
    ((∀ i j : Fin 5, fiveEgoProfiles i = fiveEgoProfiles j → i = j) ∧
      ∀ f : EgoProfile → Bool,
        ∃ i j : Fin 5, i ≠ j ∧ f (fiveEgoProfiles i) = f (fiveEgoProfiles j)) ∧
    (((1 : Fin 3) ∈ groupTeamA ∧ (1 : Fin 3) ∈ groupTeamB ∧
        (0 : Fin 3) ∈ groupTeamA ∧ (0 : Fin 3) ∉ groupTeamB ∧
        (2 : Fin 3) ∈ groupTeamB ∧ (2 : Fin 3) ∉ groupTeamA) ∧
      ∀ F : Finset (Finset (Fin 3)), IsLaminar3 F →
        ¬ (groupTeamA ∈ F ∧ groupTeamB ∈ F)) :=
  ⟨ownership_agency_four_corners,
   ⟨rfl, rfl, rfl, rfl, rfl⟩,
   by decide,
   ⟨fiveEgoProfiles_injective, no_scalar_bool_separates_five_ego⟩,
   ⟨by decide, overlapping_groups_not_laminar⟩⟩

/-! ## Section 7: Passive Dyadic Nesting Control and Subject-Multiplicity Scope Boundary -/

/-- Exact `n`-th term `c_n(r) = r^(2n) / (2n (2n - 1))` of the binary symmetric edge mutual
    information series `C(r) = (1 / ln 2) ∑_{n ≥ 1} c_n(r)`. -/
def dyadicSeriesTerm (r : ℚ) (n : ℕ) : ℚ :=
  r ^ (2 * n) / ((2 * (n : ℚ)) * (2 * (n : ℚ) - 1))

private theorem nat_cast_nonneg_rat : ∀ k : ℕ, (0 : ℚ) ≤ (k : ℚ) := by
  intro k
  induction k with
  | zero => norm_num
  | succ m ih =>
    rw [Nat.cast_succ]
    linarith

private theorem rat_pow_pos (r : ℚ) (hr : 0 < r) : ∀ m : ℕ, 0 < r ^ m := by
  intro m
  induction m with
  | zero =>
    rw [pow_zero]
    norm_num
  | succ k ih =>
    rw [pow_succ]
    exact mul_pos ih hr

private theorem rat_pow_nonneg (r : ℚ) (hr : 0 ≤ r) : ∀ m : ℕ, 0 ≤ r ^ m := by
  intro m
  induction m with
  | zero =>
    rw [pow_zero]
    norm_num
  | succ k ih =>
    rw [pow_succ]
    exact mul_nonneg ih hr

private theorem half_pow_le_pow (r : ℚ) (hr : 0 < r) :
    ∀ k : ℕ, (r / 2) ^ (2 * k) ≤ r ^ (2 * k) := by
  intro k
  induction k with
  | zero =>
    norm_num
  | succ m ih =>
    have hExp : 2 * (m + 1) = 2 * m + 2 := by omega
    rw [hExp, pow_add, pow_add]
    have hsq : 0 ≤ r ^ 2 := by
      rw [sq]
      exact mul_self_nonneg r
    have hsqHalf : 0 ≤ (r / 2) ^ 2 := by
      rw [sq]
      exact mul_self_nonneg (r / 2)
    have hstep : (r / 2) ^ 2 ≤ r ^ 2 := by
      have hEq : (r / 2) ^ 2 = r ^ 2 / 4 := by ring
      linarith
    exact mul_le_mul ih hstep hsqHalf (rat_pow_nonneg r (le_of_lt hr) (2 * m))

private theorem half_pow_le_quarter_pow (r : ℚ) (hr : 0 < r) (n : ℕ) (hn : 1 ≤ n) :
    (r / 2) ^ (2 * n) ≤ r ^ (2 * n) / 4 := by
  cases n with
  | zero => omega
  | succ k =>
    have hExp : 2 * (k + 1) = 2 * k + 2 := by omega
    rw [hExp, pow_add, pow_add]
    have hk := half_pow_le_pow r hr k
    have hsq : 0 ≤ r ^ 2 := by
      rw [sq]
      exact mul_self_nonneg r
    have hr2 : 0 ≤ r ^ 2 / 4 := by linarith
    have hEq : (r / 2) ^ 2 = r ^ 2 / 4 := by ring
    have hR : r ^ (2 * k) * r ^ 2 / 4 = r ^ (2 * k) * (r ^ 2 / 4) := by ring
    rw [hEq, hR]
    exact mul_le_mul_of_nonneg_right hk hr2

private theorem dyadic_denom_pos (n : ℕ) (hn : 1 ≤ n) :
    0 < (2 * (n : ℚ)) * (2 * (n : ℚ) - 1) := by
  cases n with
  | zero => omega
  | succ k =>
    have hk := nat_cast_nonneg_rat k
    rw [Nat.cast_succ]
    exact mul_pos (by linarith) (by linarith)

private theorem dyadicSeriesTerm_quarter_bound (r : ℚ) (hr : 0 < r) (n : ℕ) (hn : 1 ≤ n) :
    0 < dyadicSeriesTerm r n ∧
    dyadicSeriesTerm (r / 2) n ≤ dyadicSeriesTerm r n / 4 ∧
    2 * dyadicSeriesTerm (r / 2) n ≤ dyadicSeriesTerm r n / 2 ∧
    2 * dyadicSeriesTerm (r / 2) n < dyadicSeriesTerm r n := by
  have hD := dyadic_denom_pos n hn
  have hnumPos : 0 < r ^ (2 * n) := rat_pow_pos r hr (2 * n)
  have htermPos : 0 < dyadicSeriesTerm r n := div_pos hnumPos hD
  have hpow := half_pow_le_quarter_pow r hr n hn
  have hdiv :
      dyadicSeriesTerm (r / 2) n ≤ (r ^ (2 * n) / 4) / ((2 * (n : ℚ)) * (2 * (n : ℚ) - 1)) :=
    div_le_div_of_nonneg_right hpow (le_of_lt hD)
  have hEq :
      (r ^ (2 * n) / 4) / ((2 * (n : ℚ)) * (2 * (n : ℚ) - 1)) = dyadicSeriesTerm r n / 4 := by
    unfold dyadicSeriesTerm
    ring
  rw [hEq] at hdiv
  exact ⟨htermPos, hdiv, by linarith, by linarith⟩

/-- Competing phenomenal bridge commitments regarding how many first-person subjects correspond to
    a structurally nested hierarchy and turnover-continuous organization. -/
inductive SubjectOntologyPolicy where
  | experientialManySubjects
  | functionalSingleOrZeroSubject
  deriving DecidableEq

/-- Complete structural nested-agency model fixing every finite-information invariant, routing
    weight, relational synergy map, carrier swap, and ego-dissociation table alongside an explicit
    subject-multiplicity bridge policy. -/
structure NestedAgencyModel where
  multiSlotCount : ℕ
  bipartitionCount : ℕ
  antennaPlusWeight : ℚ
  antennaMinusWeight : ℚ
  synergyMap : Fin 3 → Fin 3 → Fin 3
  carrierSwapMap : CarrierState4 → CarrierState4
  egoTable : Fin 5 → EgoProfile
  subjectPolicy : SubjectOntologyPolicy

/-- Model A: structural hierarchy paired with an experiential multi-subject bridge axiom. -/
def modelExperientialManySubjects : NestedAgencyModel where
  multiSlotCount := multiSlotRegionCount8
  bipartitionCount := totalInternalBipartitions8
  antennaPlusWeight := qeisNormSq antennaArrivalPlus
  antennaMinusWeight := qeisNormSq antennaArrivalMinus
  synergyMap := tritRel
  carrierSwapMap := carrierSwap
  egoTable := fiveEgoProfiles
  subjectPolicy := SubjectOntologyPolicy.experientialManySubjects

/-- Model B: identical structural hierarchy paired with a functional single/zero-subject reading. -/
def modelFunctionalSingleOrZero : NestedAgencyModel where
  multiSlotCount := multiSlotRegionCount8
  bipartitionCount := totalInternalBipartitions8
  antennaPlusWeight := qeisNormSq antennaArrivalPlus
  antennaMinusWeight := qeisNormSq antennaArrivalMinus
  synergyMap := tritRel
  carrierSwapMap := carrierSwap
  egoTable := fiveEgoProfiles
  subjectPolicy := SubjectOntologyPolicy.functionalSingleOrZeroSubject

/-- Theorem 7 (Passive Dyadic Nesting Control and Structural-to-Phenomenal Scope Boundary):
    1. Passive Dyadic Geometric Nesting Control: on the Maclaurin convergence domain `0 < r < 1`
       of the binary symmetric mutual-information series `C(r) = (1 / ln 2) ∑_{n ≥ 1} c_n(r)`
       (evaluated at `r = 2^{-h} ∈ (0, 1)` for every dyadic scale `h ≥ 1`), every series index
       `n ≥ 1` satisfies `c_n(r / 2) ≤ c_n(r) / 4`, hence `2 * c_n(r / 2) ≤ c_n(r) / 2 < c_n(r)`
       strictly at every order; arbitrarily deep positive autonomy margins therefore arise in
       passive diagonal classical chains with zero agency or perception.
    2. Structural-to-Phenomenal Scope Boundary (`QualiaIndependence`): `modelExperientialManySubjects`
       and `modelFunctionalSingleOrZero` agree identically on every structural count, routing weight,
       synergistic relation, carrier-replacement map, and ego-dissociation table while differing on
       phenomenal subject ontology, proving that structural nesting and turnover continuity do not
       logically determine phenomenal subject count or post-mortem survival without an explicit
       bridge axiom. -/
theorem thm_nsha_passive_dyadic_nesting_control_and_subject_boundary :
    (∀ (r : ℚ), 0 < r → r < 1 → ∀ (n : ℕ), 1 ≤ n →
      0 < dyadicSeriesTerm r n ∧
      dyadicSeriesTerm (r / 2) n ≤ dyadicSeriesTerm r n / 4 ∧
      2 * dyadicSeriesTerm (r / 2) n ≤ dyadicSeriesTerm r n / 2 ∧
      2 * dyadicSeriesTerm (r / 2) n < dyadicSeriesTerm r n) ∧
    (modelExperientialManySubjects.multiSlotCount = modelFunctionalSingleOrZero.multiSlotCount ∧
      modelExperientialManySubjects.bipartitionCount = modelFunctionalSingleOrZero.bipartitionCount ∧
      modelExperientialManySubjects.antennaPlusWeight = modelFunctionalSingleOrZero.antennaPlusWeight ∧
      modelExperientialManySubjects.antennaMinusWeight = modelFunctionalSingleOrZero.antennaMinusWeight ∧
      modelExperientialManySubjects.synergyMap = modelFunctionalSingleOrZero.synergyMap ∧
      modelExperientialManySubjects.carrierSwapMap = modelFunctionalSingleOrZero.carrierSwapMap ∧
      modelExperientialManySubjects.egoTable = modelFunctionalSingleOrZero.egoTable ∧
      modelExperientialManySubjects.subjectPolicy ≠ modelFunctionalSingleOrZero.subjectPolicy) := by
  refine ⟨fun r hr _ n hn => dyadicSeriesTerm_quarter_bound r hr n hn,
    ⟨rfl, rfl, rfl, rfl, rfl, rfl, rfl, ?_⟩⟩
  decide

end NestedSelvesAndHierarchicalAgency
end Vibe
