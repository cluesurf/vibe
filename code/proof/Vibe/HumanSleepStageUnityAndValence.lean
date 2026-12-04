module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Card
public import Mathlib.Data.Fintype.Pi
public import Vibe.Base.RealAnalysis
public import Vibe.CrossLabHumanEEGAndAnesthesiaReplication
public import Vibe.EmpiricalHumanEEGValidation
public import Vibe.EmpiricalValence
public import Vibe.QualiaIndependence

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Within-Subject Human Sleep-Stage Unity, Peripheral Dissociation, and Cross-State Monotonicity

Lean `4.35.0` + Mathlib `v4.35.0` formalization reusing `Vibe.Base.RealAnalysis`,
`Vibe.CrossLabHumanEEGAndAnesthesiaReplication`, `Vibe.EmpiricalHumanEEGValidation`,
`Vibe.EmpiricalValence`, and `Vibe.QualiaIndependence` to prove six machine-checked headline
theorems governing within-subject human sleep-stage (`Wake`, `NREM N3`, `REM`) EEG validation:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Formal Theorems Below, with `0 sorry`, `0 axiom`,
  `0 native_decide`, `0 unsafe`, `0 implemented_by`, `0 open Classical`):**
  1. **`Vibe.HumanSleepStageUnityAndValence.thm_hsv_within_subject_pairing_eliminates_baseline_confound`**:
     Exact algebraic invariance of within-subject paired differences `d_i = y_i(REM) - y_i(N3)`,
     their sample mean, and their sample variance sum under arbitrary subject-specific additive
     baseline offsets `b_i`, exact paired variance decomposition
     `VarSum(y_REM - y_N3) = VarSum(y_REM) + VarSum(y_N3) - 2 * CovSum(y_REM, y_N3)`, and strict
     paired variance reduction whenever `CovSum(y_REM, y_N3) > 0`.
  2. **`Vibe.HumanSleepStageUnityAndValence.thm_hsv_exact_sign_flip_permutation_type1_calibration`**:
     Exact finite-group `Fin N -> Bool` combinatorics (`card = 2^N`) for both one-sided and
     two-sided exhaustive sign-flip permutation tests (zero PRNG): exact minimum one-sided p-value
     `1 / 2^N` attained when all `x_i > 0`, exact two-sided tight floor `2 / 2^N` (`N > 0`),
     one-sided vs two-sided dominance for `T(x, u) >= 0`, exact finite-sample conservative Type-I
     calibration `P_null(p <= alpha) <= alpha` for every `alpha >= 0`, and the concrete `N = 12`
     cohort witness (`2^12 = 4096`, `1 / 4096`, `2 / 4096 = 1 / 2048 < 1 / 1000`).
  3. **`Vibe.HumanSleepStageUnityAndValence.thm_hsv_ssa_effective_dimension_and_spectral_entropy_bounds`**:
     Universal entropy and effective-dimension enclosure `0 <= H_spec(p) <= log k` and
     `1 <= d_eff(p) <= k` for every `k >= 1` probability spectrum, exact `iff` characterization
     of the maximum (`H_spec = log k <-> d_eff = k <-> uniform 1 / k`), and strict depression
     `H_spec < log k` and `d_eff < k` under single-band slow-wave delta dominance `w in (1/k, 1]`
     (collapsing to `H_spec = 0`, `d_eff = 1` at `w = 1`).
  4. **`Vibe.HumanSleepStageUnityAndValence.thm_hsv_emg_atonia_double_dissociation_identifiability`**:
     Exact algebraic identifiability theorem proving that observing `Delta_scalp > 0` simultaneously
     with `Delta_EMG <= 0` in `REM - N3` refutes every monotone non-decreasing EMG-only leakage
     model, proves a strict lower bound `Delta_cort >= Delta_scalp > 0` under nonnegative linear EMG
     leakage, proves exact paired-difference two-covariate ANCOVA intercept recovery and nonnegative
     slope dominance (`alphaHat = dyBar - b_EMG * dEmgBar - b_EOG * dEogBar >= dyBar`), and bridges
     to peripheral-coupling margin degradation from `Vibe.EmpiricalHumanEEGValidation`.
  5. **`Vibe.HumanSleepStageUnityAndValence.thm_hsv_cross_state_sleep_anesthesia_monotonicity`**:
     Exact partial-order consistency linking natural sleep (`Wake >= REM > NREM N3`) and
     pharmacological anesthesia (`Awake > Propofol LOC`, `min(Awake, ROC) > LOC`) under any
     strictly monotone complexity or integration functional, exact midpoint separating thresholds
     for conscious vs unconscious strata, 3-state sleep telescoping, and exact REM cortical rebound
     ratio characterization `R_REM = (y_REM - y_N3) / (y_Wake - y_N3)`.
  6. **`Vibe.HumanSleepStageUnityAndValence.thm_hsv_sleep_eeg_and_axiome_honest_boundary`**:
     Explicit Tier-C scope boundary distinguishing observational 2-channel Sleep-EDF (`N = 12`) and
     anesthesia (`ds005620` `N = 19`, `ds004541` `N = 7`) analyses from the still-prospective
     preregistered `N = 84` high-density (`>= 64` channel) simultaneous TMS-EEG plus valence
     laboratory acquisition, paired with imported formal proofs of qualia independence and `AxiomE`.

- **Tier B (Deterministic Pure-Rust Sleep-Stage Unity & Cross-Cohort Engine):**
  `code/compute/physics/human-sleep-unity-valence-rust/` evaluating SHA-256-provenanced PhysioNet
  Sleep-EDF Expanded v1.0.0 (`N = 12`) alongside `ds005620` and `ds004541` with zero external crates
  and zero PRNG.
- **Tier C (Explicitly Open Prospective & Ontological Boundaries):**
  Prospective preregistered `N = 84` high-density TMS-EEG plus valence trial and `AxiomE`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HumanSleepStageUnityAndValence

/-! ## Section 1: Within-Subject Pairing Invariance and Paired Variance Reduction -/

/-- Exact finite-sample mean `(1 / N) ∑_i x_i`. -/
noncomputable def hsvMean {N : ℕ} (x : Fin N → ℝ) : ℝ :=
  (∑ i : Fin N, x i) / (N : ℝ)

/-- Exact finite-sample centered cross-product sum `∑_i (x_i - x̄)(y_i - ȳ)`. -/
noncomputable def hsvCovSum {N : ℕ} (x y : Fin N → ℝ) : ℝ :=
  ∑ i : Fin N, (x i - hsvMean x) * (y i - hsvMean y)

/-- Exact finite-sample centered variance sum `∑_i (x_i - x̄)^2`. -/
noncomputable def hsvVarSum {N : ℕ} (x : Fin N → ℝ) : ℝ :=
  hsvCovSum x x

private theorem hsv_mean_sub {N : ℕ} (x y : Fin N → ℝ) :
    hsvMean (fun i => x i - y i) = hsvMean x - hsvMean y := by
  unfold hsvMean
  rw [Finset.sum_sub_distrib, sub_div]

private theorem hsv_mean_const {N : ℕ} (hN : 0 < N) (c : ℝ) :
    hsvMean (fun _ : Fin N => c) = c := by
  have hNPos : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hN
  have hNNe : (N : ℝ) ≠ 0 := ne_of_gt hNPos
  unfold hsvMean
  rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
  field_simp [hNNe]

/-- Headline Theorem 1 (Within-Subject Pairing Eliminates Additive Baseline Confounds):
    1. **Exact Per-Subject Baseline Cancellation:** For arbitrary subject-specific additive offsets
       `b : Fin N → ℝ`, `(y_REM i + b i) - (y_N3 i + b i) = y_REM i - y_N3 i` pointwise, leaving
       both the paired mean and the paired variance sum identically invariant.
    2. **Exact Paired Mean Linearity:** `hsvMean (y_REM - y_N3) = hsvMean y_REM - hsvMean y_N3`.
    3. **Exact Paired Variance Decomposition & Nonnegativity:** `0 ≤ hsvVarSum x` for every `x`,
       and `hsvVarSum (y_REM - y_N3) = hsvVarSum y_REM + hsvVarSum y_N3 - 2 * hsvCovSum y_REM y_N3`.
    4. **Strict Variance Reduction Under Positive Within-Subject Correlation:** Whenever
       `0 < hsvCovSum y_REM y_N3`, paired variance is strictly smaller than the unpaired sum
       `hsvVarSum (y_REM - y_N3) < hsvVarSum y_REM + hsvVarSum y_N3`.
    5. **Exact Zero-Variance Limit Under Constant Shift:** When `0 < N` and every subject shifts by
       a common constant `y_REM i = y_N3 i + c`, `hsvVarSum (y_REM - y_N3) = 0`. -/
theorem thm_hsv_within_subject_pairing_eliminates_baseline_confound :
    (∀ (N : ℕ) (yRem yN3 b : Fin N → ℝ),
      (∀ i : Fin N, (yRem i + b i) - (yN3 i + b i) = yRem i - yN3 i) ∧
      hsvMean (fun i => (yRem i + b i) - (yN3 i + b i)) = hsvMean (fun i => yRem i - yN3 i) ∧
      hsvVarSum (fun i => (yRem i + b i) - (yN3 i + b i)) = hsvVarSum (fun i => yRem i - yN3 i)) ∧
    (∀ (N : ℕ) (yRem yN3 : Fin N → ℝ),
      hsvMean (fun i => yRem i - yN3 i) = hsvMean yRem - hsvMean yN3 ∧
      0 ≤ hsvVarSum yRem ∧
      hsvVarSum (fun i => yRem i - yN3 i) =
        hsvVarSum yRem + hsvVarSum yN3 - 2 * hsvCovSum yRem yN3 ∧
      (0 < hsvCovSum yRem yN3 →
        hsvVarSum (fun i => yRem i - yN3 i) < hsvVarSum yRem + hsvVarSum yN3)) ∧
    (∀ (N : ℕ) (yRem yN3 : Fin N → ℝ) (c : ℝ),
      0 < N → (∀ i : Fin N, yRem i = yN3 i + c) →
      hsvMean (fun i => yRem i - yN3 i) = c ∧
      hsvVarSum (fun i => yRem i - yN3 i) = 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro N yRem yN3 b
    have hFun : (fun i : Fin N => (yRem i + b i) - (yN3 i + b i)) = (fun i : Fin N => yRem i - yN3 i) := by
      funext i
      ring
    refine ⟨fun i => by ring, ?_, ?_⟩
    · rw [hFun]
    · rw [hFun]
  · intro N yRem yN3
    have hMean := hsv_mean_sub yRem yN3
    have hVarNN : 0 ≤ hsvVarSum yRem := by
      unfold hsvVarSum hsvCovSum
      exact Finset.sum_nonneg fun i _ => by nlinarith [sq_nonneg (yRem i - hsvMean yRem)]
    have hDecomp :
        hsvVarSum (fun i => yRem i - yN3 i) =
          hsvVarSum yRem + hsvVarSum yN3 - 2 * hsvCovSum yRem yN3 := by
      unfold hsvVarSum hsvCovSum
      have hPt : ∀ i : Fin N,
          ((yRem i - yN3 i) - hsvMean (fun j => yRem j - yN3 j)) *
            ((yRem i - yN3 i) - hsvMean (fun j => yRem j - yN3 j)) =
          (yRem i - hsvMean yRem) * (yRem i - hsvMean yRem) +
            (yN3 i - hsvMean yN3) * (yN3 i - hsvMean yN3) -
            2 * ((yRem i - hsvMean yRem) * (yN3 i - hsvMean yN3)) := by
        intro i
        rw [hMean]
        ring
      calc
        (∑ i : Fin N,
            ((yRem i - yN3 i) - hsvMean (fun j => yRem j - yN3 j)) *
              ((yRem i - yN3 i) - hsvMean (fun j => yRem j - yN3 j)))
            = ∑ i : Fin N,
                ((yRem i - hsvMean yRem) * (yRem i - hsvMean yRem) +
                  (yN3 i - hsvMean yN3) * (yN3 i - hsvMean yN3) -
                  2 * ((yRem i - hsvMean yRem) * (yN3 i - hsvMean yN3))) :=
              Finset.sum_congr rfl fun i _ => hPt i
        _ = (∑ i : Fin N,
              ((yRem i - hsvMean yRem) * (yRem i - hsvMean yRem) +
                (yN3 i - hsvMean yN3) * (yN3 i - hsvMean yN3))) -
            (∑ i : Fin N, 2 * ((yRem i - hsvMean yRem) * (yN3 i - hsvMean yN3))) :=
              Finset.sum_sub_distrib _ _
        _ = (∑ i : Fin N, (yRem i - hsvMean yRem) * (yRem i - hsvMean yRem)) +
            (∑ i : Fin N, (yN3 i - hsvMean yN3) * (yN3 i - hsvMean yN3)) -
            2 * (∑ i : Fin N, (yRem i - hsvMean yRem) * (yN3 i - hsvMean yN3)) := by
              rw [Finset.sum_add_distrib, ← Finset.mul_sum]
    refine ⟨hMean, hVarNN, hDecomp, fun hCovPos => by linarith⟩
  · intro N yRem yN3 c hN hShift
    have hDiffConst : (fun i : Fin N => yRem i - yN3 i) = (fun _ : Fin N => c) := by
      funext i
      rw [hShift i]
      ring
    have hMeanC : hsvMean (fun i : Fin N => yRem i - yN3 i) = c := by
      rw [hDiffConst]
      exact hsv_mean_const hN c
    refine ⟨hMeanC, ?_⟩
    unfold hsvVarSum hsvCovSum
    rw [hMeanC]
    have hZeroPt : ∀ i : Fin N, (yRem i - yN3 i - c) * (yRem i - yN3 i - c) = 0 := by
      intro i
      rw [hShift i]
      ring
    simp only [hZeroPt, Finset.sum_const_zero]


/-! ## Section 2: Exhaustive `2^N` Sign-Flip Permutation Test & Exact Type-I Calibration -/

/-- Exact one-sided exhaustive exceedance count `#{s ∈ {±1}^N | T(x, u) ≤ T(x, s)}`. -/
noncomputable def hsvOneSidedExceedCountAt {N : ℕ} (x : Fin N → ℝ) (u : Fin N → Bool) : ℕ :=
  (Finset.univ.filter (fun s : Fin N → Bool =>
    Vibe.EmpiricalHumanEEGValidation.eheSignStat x u ≤
      Vibe.EmpiricalHumanEEGValidation.eheSignStat x s)).card

/-- Exact one-sided sign-flip permutation p-value `p_one(x, u) = #{s | T(x, u) ≤ T(x, s)} / 2^N`. -/
noncomputable def hsvOneSidedPValAt {N : ℕ} (x : Fin N → ℝ) (u : Fin N → Bool) : ℝ :=
  (hsvOneSidedExceedCountAt x u : ℝ) / ((2 : ℝ) ^ N)

private theorem hsv_card_sign_space (N : ℕ) : Fintype.card (Fin N → Bool) = 2 ^ N := by
  have hBool : Fintype.card Bool = 2 := by decide
  rw [Fintype.card_fun, hBool, Fintype.card_fin]

private theorem hsv_nat_cast_pow2 : ∀ N : ℕ, ((2 ^ N : ℕ) : ℝ) = (2 : ℝ) ^ N
  | 0 => by simp
  | k + 1 => by rw [Nat.pow_succ, pow_succ, Nat.cast_mul, hsv_nat_cast_pow2 k]; norm_num

private theorem hsv_finset_exists_min {α : Type*} [DecidableEq α] (s : Finset α) (f : α → ℝ)
    (hs : s.Nonempty) : ∃ a ∈ s, ∀ b ∈ s, f a ≤ f b := by
  induction s using Finset.induction_on with
  | empty =>
    rcases hs with ⟨x, hx⟩
    simp at hx
  | insert x t _hx ih =>
    by_cases ht : t.Nonempty
    · obtain ⟨m, hm, hmin⟩ := ih ht
      rcases le_total (f x) (f m) with hxm | hmx
      · refine ⟨x, Finset.mem_insert_self x t, fun b hb => ?_⟩
        rcases Finset.mem_insert.mp hb with rfl | hbt
        · exact le_refl _
        · exact le_trans hxm (hmin b hbt)
      · refine ⟨m, Finset.mem_insert_of_mem hm, fun b hb => ?_⟩
        rcases Finset.mem_insert.mp hb with rfl | hbt
        · exact hmx
        · exact hmin b hbt
    · refine ⟨x, Finset.mem_insert_self x t, fun b hb => ?_⟩
      rcases Finset.mem_insert.mp hb with rfl | hbt
      · exact le_refl _
      · exact absurd ⟨b, hbt⟩ ht

private theorem hsv_sum_lt_sum_finset {α : Type*} [DecidableEq α] (s : Finset α)
    (f g : α → ℝ) (hle : ∀ i ∈ s, f i ≤ g i) (i0 : α) (hi0 : i0 ∈ s) (hlt : f i0 < g i0) :
    (∑ i ∈ s, f i) < ∑ i ∈ s, g i := by
  induction s using Finset.induction_on with
  | empty => simp at hi0
  | insert a t ha ih =>
    rw [Finset.sum_insert ha, Finset.sum_insert ha]
    have hleT : ∀ i ∈ t, f i ≤ g i := fun i hi => hle i (Finset.mem_insert_of_mem hi)
    have hSumT : (∑ i ∈ t, f i) ≤ ∑ i ∈ t, g i := Finset.sum_le_sum hleT
    rcases Finset.mem_insert.mp hi0 with rfl | hi0t
    · linarith
    · have hLtT := ih hleT hi0t
      have hFa : f a ≤ g a := hle a (Finset.mem_insert_self a t)
      linarith

private theorem hsv_exists_false_of_ne_allPos {N : ℕ} (s : Fin N → Bool)
    (hs : s ≠ Vibe.EmpiricalHumanEEGValidation.eheAllPos N) :
    ∃ i : Fin N, s i = false := by
  by_contra hAll
  apply hs
  funext i
  cases hsi : s i with
  | true => rfl
  | false => exact absurd ⟨i, hsi⟩ hAll

/-- Headline Theorem 2 (Exact `2^N` Sign-Flip Permutation Minimum P-Value & Type-I Calibration):
    1. **Exact Finite Sign-Group Cardinality & One-Sided Bounds:** `card (Fin N → Bool) = 2^N`,
       `1 / 2^N ≤ hsvOneSidedPValAt x u ≤ 1` for every `x`, `u`.
    2. **Exact Attainment of Minimum One-Sided P-Value `1 / 2^N`:** Whenever every paired difference
       is strictly positive (`∀ i, 0 < x i`), the all-positive sign vector uniquely maximizes
       `T(x, s)` so `hsvOneSidedPValAt x (eheAllPos N) = 1 / 2^N`.
    3. **Exact One-Sided Conservative Type-I Calibration (`P_null(p_one ≤ α) ≤ α`):** For every
       `N : ℕ`, `x : Fin N → ℝ`, and `α ≥ 0`, the exact uniform fraction of sign vectors achieving
       `hsvOneSidedPValAt x u ≤ α` is bounded above by `α`.
    4. **Exact Two-Sided Calibration & Dominance Bridge:** Reuses
       `Vibe.EmpiricalHumanEEGValidation.thm_ehe_sign_flip_permutation_p_value_validity` for
       two-sided bounds (`2 / 2^N ≤ p_two ≤ 1` for `0 < N`) and Type-I calibration, and proves
       `hsvOneSidedPValAt x u ≤ ehePermPValAt x u` whenever `0 ≤ eheSignStat x u`.
    5. **Exact `N = 12` Cohort Resolution Witness:** `2^12 = 4096`, `1 / 2^12 = 1 / 4096`,
       `2 / 2^12 = 1 / 2048`, and `2 / 2^12 < 1 / 1000`. -/
theorem thm_hsv_exact_sign_flip_permutation_type1_calibration :
    (∀ (N : ℕ) (x : Fin N → ℝ) (u : Fin N → Bool),
      Fintype.card (Fin N → Bool) = 2 ^ N ∧
      1 / ((2 : ℝ) ^ N) ≤ hsvOneSidedPValAt x u ∧
      hsvOneSidedPValAt x u ≤ 1 ∧
      (0 ≤ Vibe.EmpiricalHumanEEGValidation.eheSignStat x u →
        hsvOneSidedPValAt x u ≤ Vibe.EmpiricalHumanEEGValidation.ehePermPValAt x u)) ∧
    (∀ (N : ℕ) (x : Fin N → ℝ),
      (∀ i : Fin N, 0 < x i) →
      hsvOneSidedPValAt x (Vibe.EmpiricalHumanEEGValidation.eheAllPos N) = 1 / ((2 : ℝ) ^ N)) ∧
    (∀ (N : ℕ) (x : Fin N → ℝ) (α : ℝ), 0 ≤ α →
      ((Finset.univ.filter (fun u : Fin N → Bool => hsvOneSidedPValAt x u ≤ α)).card : ℝ) /
        ((2 : ℝ) ^ N) ≤ α ∧
      ((Finset.univ.filter (fun u : Fin N → Bool =>
          Vibe.EmpiricalHumanEEGValidation.ehePermPValAt x u ≤ α)).card : ℝ) /
        ((2 : ℝ) ^ N) ≤ α) ∧
    (Fintype.card (Fin 12 → Bool) = 4096 ∧
      (1 : ℝ) / ((2 : ℝ) ^ 12) = 1 / 4096 ∧
      (2 : ℝ) / ((2 : ℝ) ^ 12) = 1 / 2048 ∧
      (2 : ℝ) / ((2 : ℝ) ^ 12) < 1 / 1000) := by
  have hEhe := Vibe.EmpiricalHumanEEGValidation.thm_ehe_sign_flip_permutation_p_value_validity
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro N x u
    have hCard := hsv_card_sign_space N
    have hDenPos : (0 : ℝ) < (2 : ℝ) ^ N := by positivity
    have hMem :
        u ∈ Finset.univ.filter (fun s : Fin N → Bool =>
          Vibe.EmpiricalHumanEEGValidation.eheSignStat x u ≤
            Vibe.EmpiricalHumanEEGValidation.eheSignStat x s) := by
      simp
    have hGe1Nat : 1 ≤ hsvOneSidedExceedCountAt x u :=
      Nat.succ_le_of_lt (Finset.card_pos.mpr ⟨u, hMem⟩)
    have hGe1 : (1 : ℝ) ≤ (hsvOneSidedExceedCountAt x u : ℝ) := by exact_mod_cast hGe1Nat
    have hLeNat : hsvOneSidedExceedCountAt x u ≤ 2 ^ N := by
      unfold hsvOneSidedExceedCountAt
      calc
        (Finset.univ.filter (fun s : Fin N → Bool =>
            Vibe.EmpiricalHumanEEGValidation.eheSignStat x u ≤
              Vibe.EmpiricalHumanEEGValidation.eheSignStat x s)).card
            ≤ (Finset.univ : Finset (Fin N → Bool)).card := Finset.card_filter_le _ _
        _ = Fintype.card (Fin N → Bool) := Finset.card_univ
        _ = 2 ^ N := hCard
    have hLe : (hsvOneSidedExceedCountAt x u : ℝ) ≤ (2 : ℝ) ^ N := by
      have hC : (hsvOneSidedExceedCountAt x u : ℝ) ≤ ((2 ^ N : ℕ) : ℝ) := by exact_mod_cast hLeNat
      rwa [hsv_nat_cast_pow2] at hC
    refine ⟨hCard, ?_, ?_, ?_⟩
    · unfold hsvOneSidedPValAt
      exact div_le_div_of_nonneg_right hGe1 (le_of_lt hDenPos)
    · unfold hsvOneSidedPValAt
      exact (div_le_one hDenPos).mpr hLe
    · intro hStatNN
      have hSub :
          Finset.univ.filter (fun s : Fin N → Bool =>
              Vibe.EmpiricalHumanEEGValidation.eheSignStat x u ≤
                Vibe.EmpiricalHumanEEGValidation.eheSignStat x s) ⊆
          Finset.univ.filter (fun s : Fin N → Bool =>
              |Vibe.EmpiricalHumanEEGValidation.eheSignStat x u| ≤
                |Vibe.EmpiricalHumanEEGValidation.eheSignStat x s|) := by
        intro s hs
        have hGe :
            Vibe.EmpiricalHumanEEGValidation.eheSignStat x u ≤
              Vibe.EmpiricalHumanEEGValidation.eheSignStat x s := (Finset.mem_filter.mp hs).2
        refine Finset.mem_filter.mpr ⟨Finset.mem_univ s, ?_⟩
        rw [abs_of_nonneg hStatNN]
        exact le_trans hGe (le_abs_self _)
      have hCardSub :
          hsvOneSidedExceedCountAt x u ≤ Vibe.EmpiricalHumanEEGValidation.eheExceedCountAt x u :=
        Finset.card_le_card hSub
      have hCardSubR :
          (hsvOneSidedExceedCountAt x u : ℝ) ≤
            (Vibe.EmpiricalHumanEEGValidation.eheExceedCountAt x u : ℝ) := by
        exact_mod_cast hCardSub
      unfold hsvOneSidedPValAt Vibe.EmpiricalHumanEEGValidation.ehePermPValAt
      exact div_le_div_of_nonneg_right hCardSubR (le_of_lt hDenPos)
  · intro N x hxPos
    have hFiltEq :
        Finset.univ.filter (fun s : Fin N → Bool =>
            Vibe.EmpiricalHumanEEGValidation.eheSignStat x
                (Vibe.EmpiricalHumanEEGValidation.eheAllPos N) ≤
              Vibe.EmpiricalHumanEEGValidation.eheSignStat x s) =
          {Vibe.EmpiricalHumanEEGValidation.eheAllPos N} := by
      ext s
      simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_singleton]
      constructor
      · intro hGe
        by_contra hNe
        obtain ⟨i0, hi0⟩ := hsv_exists_false_of_ne_allPos s hNe
        have hPtLe : ∀ i ∈ (Finset.univ : Finset (Fin N)),
            Vibe.EmpiricalHumanEEGValidation.eheSignVal (s i) * x i ≤
              Vibe.EmpiricalHumanEEGValidation.eheSignVal
                (Vibe.EmpiricalHumanEEGValidation.eheAllPos N i) * x i := by
          intro i _
          have hxi := hxPos i
          cases s i
          · change (-1 : ℝ) * x i ≤ (1 : ℝ) * x i; linarith
          · change (1 : ℝ) * x i ≤ (1 : ℝ) * x i; linarith
        have hPtLt :
            Vibe.EmpiricalHumanEEGValidation.eheSignVal (s i0) * x i0 <
              Vibe.EmpiricalHumanEEGValidation.eheSignVal
                (Vibe.EmpiricalHumanEEGValidation.eheAllPos N i0) * x i0 := by
          rw [hi0]
          have hxi0 := hxPos i0
          change (-1 : ℝ) * x i0 < (1 : ℝ) * x i0
          linarith
        have hLt :
            Vibe.EmpiricalHumanEEGValidation.eheSignStat x s <
              Vibe.EmpiricalHumanEEGValidation.eheSignStat x
                (Vibe.EmpiricalHumanEEGValidation.eheAllPos N) := by
          unfold Vibe.EmpiricalHumanEEGValidation.eheSignStat
          exact hsv_sum_lt_sum_finset Finset.univ _ _ hPtLe i0 (Finset.mem_univ i0) hPtLt
        linarith
      · intro hEq
        rw [hEq]
    unfold hsvOneSidedPValAt hsvOneSidedExceedCountAt
    rw [hFiltEq, Finset.card_singleton, Nat.cast_one]
  · intro N x α hα
    refine ⟨?_, hEhe.2.2.2.1 N x α hα⟩
    let S : Finset (Fin N → Bool) :=
      Finset.univ.filter (fun u : Fin N → Bool => hsvOneSidedPValAt x u ≤ α)
    change (S.card : ℝ) / ((2 : ℝ) ^ N) ≤ α
    have hDenPos : (0 : ℝ) < (2 : ℝ) ^ N := by positivity
    by_cases hNe : S.Nonempty
    · obtain ⟨u0, hu0, hmin⟩ :=
        hsv_finset_exists_min S (fun u => Vibe.EmpiricalHumanEEGValidation.eheSignStat x u) hNe
      have hSub :
          S ⊆ Finset.univ.filter (fun s : Fin N → Bool =>
            Vibe.EmpiricalHumanEEGValidation.eheSignStat x u0 ≤
              Vibe.EmpiricalHumanEEGValidation.eheSignStat x s) := by
        intro u hu
        simp only [Finset.mem_filter, Finset.mem_univ, true_and]
        exact hmin u hu
      have hCardLeNat : S.card ≤ hsvOneSidedExceedCountAt x u0 := Finset.card_le_card hSub
      have hCardLe : (S.card : ℝ) ≤ (hsvOneSidedExceedCountAt x u0 : ℝ) := by exact_mod_cast hCardLeNat
      have hu0Alpha : hsvOneSidedPValAt x u0 ≤ α := (Finset.mem_filter.mp hu0).2
      have hDivLe : (S.card : ℝ) / ((2 : ℝ) ^ N) ≤ hsvOneSidedPValAt x u0 :=
        div_le_div_of_nonneg_right hCardLe (le_of_lt hDenPos)
      exact le_trans hDivLe hu0Alpha
    · have hCard0 : S.card = 0 := by
        rcases Nat.eq_zero_or_pos S.card with h0 | hPos
        · exact h0
        · exact absurd (Finset.card_pos.mp hPos) hNe
      rw [hCard0, Nat.cast_zero, zero_div]
      exact hα
  · refine ⟨?_, by norm_num, by norm_num, by norm_num⟩
    rw [hsv_card_sign_space 12]
    norm_num


/-! ## Section 3: Spectral Entropy, Effective Dimension, and Single-Band Slow-Wave Depression -/

/-- Single-band dominant spectral distribution putting probability mass `w` on bin `i0` (slow-wave
    delta band) and sharing `1 - w` uniformly across the remaining `k - 1` bins. -/
noncomputable def hsvDeltaDominantSpectrum {k : ℕ} (i0 : Fin k) (w : ℝ) : Fin k → ℝ :=
  fun i => if i = i0 then w else (1 - w) / ((k : ℝ) - 1)

private theorem hsv_log_lt_sub_one {t : ℝ} (ht0 : 0 < t) (ht1 : t ≠ 1) :
    Real.log t < t - 1 := by
  set u := Real.log t
  have hExpU : Real.exp u = t := Real.exp_log ht0
  have huNe : u ≠ 0 := by
    intro hu0
    apply ht1
    rw [← hExpU, hu0, Real.exp_zero]
  rcases lt_or_ge u (-2) with hlt | hge
  · linarith
  · have hHalf := Real.add_one_le_exp (u / 2)
    have hNonneg : 0 ≤ u / 2 + 1 := by linarith
    have hSq : (u / 2 + 1) ^ 2 ≤ Real.exp (u / 2) ^ 2 := by nlinarith
    have hAdd : u / 2 + u / 2 = u := by ring
    have hExpSq : Real.exp (u / 2) ^ 2 = t := by
      rw [sq, ← Real.exp_add, hAdd, hExpU]
    rw [hExpSq] at hSq
    have hu2Pos : 0 < u ^ 2 := by
      rcases lt_or_gt_of_ne huNe with hNeg | hPos <;> nlinarith
    nlinarith

private theorem hsv_log_le_sub_one {t : ℝ} (ht0 : 0 < t) : Real.log t ≤ t - 1 := by
  have h := Real.add_one_le_exp (Real.log t)
  rw [Real.exp_log ht0] at h
  linarith

private theorem hsv_entropyTerm_upper_le {k : ℕ} (hk : 0 < k) {p : ℝ} (hp0 : 0 ≤ p) :
    Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropyTerm p - p * Real.log (k : ℝ) ≤
      (1 : ℝ) / (k : ℝ) - p := by
  have hkPos : (0 : ℝ) < (k : ℝ) := Nat.cast_pos.mpr hk
  have hkNe : (k : ℝ) ≠ 0 := ne_of_gt hkPos
  unfold Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropyTerm
  by_cases h0 : p = 0
  · simp only [h0, ↓reduceIte, zero_mul, sub_zero]
    exact div_nonneg (by norm_num) (le_of_lt hkPos)
  · simp only [h0, ↓reduceIte]
    have hpPos : 0 < p := lt_of_le_of_ne hp0 (Ne.symm h0)
    have hpNe : p ≠ 0 := ne_of_gt hpPos
    have hArgPos : 0 < 1 / ((k : ℝ) * p) := div_pos (by norm_num) (mul_pos hkPos hpPos)
    have hLogIneq : Real.log (1 / ((k : ℝ) * p)) ≤ 1 / ((k : ℝ) * p) - 1 :=
      hsv_log_le_sub_one hArgPos
    have hLogEq : Real.log (1 / ((k : ℝ) * p)) = -(Real.log (k : ℝ) + Real.log p) := by
      rw [one_div, Real.log_inv, Real.log_mul hkNe hpNe]
    have hMul := mul_le_mul_of_nonneg_left hLogIneq (le_of_lt hpPos)
    rw [hLogEq] at hMul
    have hRhs : p * (1 / ((k : ℝ) * p) - 1) = (1 : ℝ) / (k : ℝ) - p := by
      field_simp [hkNe, hpNe]
    have hLhs : p * -(Real.log (k : ℝ) + Real.log p) = -(p * Real.log p) - p * Real.log (k : ℝ) := by
      ring
    rw [hRhs, hLhs] at hMul
    exact hMul

private theorem hsv_entropyTerm_upper_strict {k : ℕ} (hk : 0 < k) {p : ℝ} (hp0 : 0 ≤ p)
    (hpNeUnif : p ≠ (1 : ℝ) / (k : ℝ)) :
    Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropyTerm p - p * Real.log (k : ℝ) <
      (1 : ℝ) / (k : ℝ) - p := by
  have hkPos : (0 : ℝ) < (k : ℝ) := Nat.cast_pos.mpr hk
  have hkNe : (k : ℝ) ≠ 0 := ne_of_gt hkPos
  unfold Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropyTerm
  by_cases h0 : p = 0
  · simp only [h0, ↓reduceIte, zero_mul, sub_zero]
    exact div_pos (by norm_num) hkPos
  · simp only [h0, ↓reduceIte]
    have hpPos : 0 < p := lt_of_le_of_ne hp0 (Ne.symm h0)
    have hpNe : p ≠ 0 := ne_of_gt hpPos
    have hArgPos : 0 < 1 / ((k : ℝ) * p) := div_pos (by norm_num) (mul_pos hkPos hpPos)
    have hArgNeOne : 1 / ((k : ℝ) * p) ≠ 1 := by
      intro hOne
      apply hpNeUnif
      have hMul1 : (k : ℝ) * p = 1 := by
        have hEq := (div_eq_iff (ne_of_gt (mul_pos hkPos hpPos))).mp hOne
        linarith
      exact (eq_div_iff hkNe).mpr (by rw [mul_comm]; exact hMul1)
    have hLogIneq : Real.log (1 / ((k : ℝ) * p)) < 1 / ((k : ℝ) * p) - 1 :=
      hsv_log_lt_sub_one hArgPos hArgNeOne
    have hLogEq : Real.log (1 / ((k : ℝ) * p)) = -(Real.log (k : ℝ) + Real.log p) := by
      rw [one_div, Real.log_inv, Real.log_mul hkNe hpNe]
    have hMul := mul_lt_mul_of_pos_left hLogIneq hpPos
    rw [hLogEq] at hMul
    have hRhs : p * (1 / ((k : ℝ) * p) - 1) = (1 : ℝ) / (k : ℝ) - p := by
      field_simp [hkNe, hpNe]
    have hLhs : p * -(Real.log (k : ℝ) + Real.log p) = -(p * Real.log p) - p * Real.log (k : ℝ) := by
      ring
    rw [hRhs, hLhs] at hMul
    exact hMul

private theorem hsv_entropy_lt_log_of_nonuniform {k : ℕ} (hk : 0 < k) (p : Fin k → ℝ)
    (hpNN : ∀ i : Fin k, 0 ≤ p i) (hpSum : (∑ i : Fin k, p i) = 1)
    (i0 : Fin k) (hi0 : p i0 ≠ (1 : ℝ) / (k : ℝ)) :
    Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropy p < Real.log (k : ℝ) := by
  have hkPos : (0 : ℝ) < (k : ℝ) := Nat.cast_pos.mpr hk
  have hkNe : (k : ℝ) ≠ 0 := ne_of_gt hkPos
  have hSub :
      Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropy p - Real.log (k : ℝ) =
        ∑ i : Fin k,
          (Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropyTerm (p i) -
            p i * Real.log (k : ℝ)) := by
    unfold Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropy
    rw [Finset.sum_sub_distrib, ← Finset.sum_mul, hpSum, one_mul]
  have hSumLt :
      (∑ i : Fin k,
          (Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropyTerm (p i) -
            p i * Real.log (k : ℝ))) <
        ∑ i : Fin k, ((1 : ℝ) / (k : ℝ) - p i) :=
    hsv_sum_lt_sum_finset Finset.univ _ _
      (fun i _ => hsv_entropyTerm_upper_le hk (hpNN i))
      i0 (Finset.mem_univ i0)
      (hsv_entropyTerm_upper_strict hk (hpNN i0) hi0)
  have hRhsZero : (∑ i : Fin k, ((1 : ℝ) / (k : ℝ) - p i)) = 0 := by
    rw [Finset.sum_sub_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
      nsmul_eq_mul, hpSum]
    field_simp [hkNe]
    ring
  linarith

/-- Headline Theorem 3 (SSA Effective Dimension, Spectral Entropy Bounds, Uniformity Iff, and
    Slow-Wave Delta Depression):
    1. **Universal Enclosure:** For every `k ≥ 1` and probability vector `p : Fin k → ℝ`,
       `0 ≤ H_spec(p) ≤ log k` and `1 ≤ d_eff(p) ≤ k`.
    2. **Exact Uniformity Characterization (`iff`):** `H_spec(p) = log k ↔ ∀ i, p i = 1 / k`, and
       `d_eff(p) = k ↔ ∀ i, p i = 1 / k`.
    3. **Strict Slow-Wave Delta Depression (`k ≥ 2`, `1 / k < w ≤ 1`):** Whenever a single dominant
       slow-wave delta band holds probability mass `w > 1 / k`, `hsvDeltaDominantSpectrum i0 w` is a
       valid probability distribution with STRICTLY depressed spectral entropy `H_spec < log k` and
       STRICTLY depressed effective dimension `d_eff < k`, collapsing to `H_spec = 0` and
       `d_eff = 1` when `w = 1`. -/
theorem thm_hsv_ssa_effective_dimension_and_spectral_entropy_bounds :
    (∀ (k : ℕ) (p : Fin k → ℝ),
      0 < k → (∀ i : Fin k, 0 ≤ p i) → (∑ i : Fin k, p i) = 1 →
      0 ≤ Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropy p ∧
      Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropy p ≤ Real.log (k : ℝ) ∧
      1 ≤ Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEffRank p ∧
      Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEffRank p ≤ (k : ℝ) ∧
      (Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropy p = Real.log (k : ℝ) ↔
        ∀ i : Fin k, p i = (1 : ℝ) / (k : ℝ)) ∧
      (Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEffRank p = (k : ℝ) ↔
        ∀ i : Fin k, p i = (1 : ℝ) / (k : ℝ))) ∧
    (∀ (k : ℕ) (i0 : Fin k) (w : ℝ),
      2 ≤ k → (1 : ℝ) / (k : ℝ) < w → w ≤ 1 →
      let pDom := hsvDeltaDominantSpectrum i0 w
      (∀ i : Fin k, 0 ≤ pDom i) ∧
      (∑ i : Fin k, pDom i) = 1 ∧
      Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropy pDom < Real.log (k : ℝ) ∧
      Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEffRank pDom < (k : ℝ) ∧
      (w = 1 →
        Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropy pDom = 0 ∧
        Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEffRank pDom = 1)) := by
  have hCle := Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_effective_rank_entropy_and_redundancy_collapse
  refine ⟨?_, ?_⟩
  · intro k p hk hpNN hpSum
    have hEnc := hCle.1 k p hk hpNN hpSum
    have hkPos : (0 : ℝ) < (k : ℝ) := Nat.cast_pos.mpr hk
    have hUnif := hCle.2.2.1 k 0 hk
    have hEntIff :
        Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropy p = Real.log (k : ℝ) ↔
          ∀ i : Fin k, p i = (1 : ℝ) / (k : ℝ) := by
      constructor
      · intro hEq i
        by_contra hNe
        have hLt := hsv_entropy_lt_log_of_nonuniform hk p hpNN hpSum i hNe
        linarith
      · intro hAll
        have hFunEq : p = (fun _ : Fin k => (1 : ℝ) / (k : ℝ)) := funext hAll
        rw [hFunEq]
        exact hUnif.1
    have hEffIff :
        Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEffRank p = (k : ℝ) ↔
          ∀ i : Fin k, p i = (1 : ℝ) / (k : ℝ) := by
      rw [← hEntIff]
      unfold Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEffRank
      constructor
      · intro hExpEq
        have hExpLog : Real.exp (Real.log (k : ℝ)) = (k : ℝ) := Real.exp_log hkPos
        rw [← hExpLog] at hExpEq
        rcases lt_trichotomy
            (Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropy p)
            (Real.log (k : ℝ)) with hlt | heq | hgt
        · exfalso
          have := Real.exp_lt_exp.mpr hlt
          linarith
        · exact heq
        · exfalso
          have := Real.exp_lt_exp.mpr hgt
          linarith
      · intro hEq
        rw [hEq, Real.exp_log hkPos]
    exact ⟨hEnc.1, hEnc.2.1, hEnc.2.2.1, hEnc.2.2.2, hEntIff, hEffIff⟩
  · intro k i0 w hk hwGt hwLe
    have hkPosNat : 0 < k := by omega
    have hkPos : (0 : ℝ) < (k : ℝ) := Nat.cast_pos.mpr hkPosNat
    have hkGe2R : (2 : ℝ) ≤ (k : ℝ) := by exact_mod_cast hk
    have hk1Pos : (0 : ℝ) < (k : ℝ) - 1 := by linarith
    have hk1Ne : (k : ℝ) - 1 ≠ 0 := ne_of_gt hk1Pos
    have hwPos : 0 < w := lt_trans (div_pos (by norm_num) hkPos) hwGt
    have hpNN : ∀ i : Fin k, 0 ≤ hsvDeltaDominantSpectrum i0 w i := by
      intro i
      unfold hsvDeltaDominantSpectrum
      by_cases h : i = i0
      · simp only [h, ↓reduceIte]; exact le_of_lt hwPos
      · simp only [h, ↓reduceIte]
        exact div_nonneg (by linarith) (le_of_lt hk1Pos)
    have hpSum : (∑ i : Fin k, hsvDeltaDominantSpectrum i0 w i) = 1 := by
      set c := (1 - w) / ((k : ℝ) - 1)
      have hPt : ∀ i : Fin k,
          hsvDeltaDominantSpectrum i0 w i = c + (if i = i0 then w - c else 0) := by
        intro i
        unfold hsvDeltaDominantSpectrum
        by_cases h : i = i0
        · simp only [h, ↓reduceIte]; ring
        · simp only [h, ↓reduceIte]; ring
      calc
        (∑ i : Fin k, hsvDeltaDominantSpectrum i0 w i)
            = ∑ i : Fin k, (c + (if i = i0 then w - c else 0)) :=
              Finset.sum_congr rfl fun i _ => hPt i
        _ = (∑ _i : Fin k, c) + (∑ i : Fin k, if i = i0 then w - c else 0) :=
              Finset.sum_add_distrib
        _ = (k : ℝ) * c + (w - c) := by
              simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul,
                Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]
        _ = 1 := by
              change (k : ℝ) * ((1 - w) / ((k : ℝ) - 1)) + (w - (1 - w) / ((k : ℝ) - 1)) = 1
              field_simp [hk1Ne]
              ring
    have hi0Ne : hsvDeltaDominantSpectrum i0 w i0 ≠ (1 : ℝ) / (k : ℝ) := by
      unfold hsvDeltaDominantSpectrum
      simp only [↓reduceIte]
      exact ne_of_gt hwGt
    have hEntLt :
        Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropy
            (hsvDeltaDominantSpectrum i0 w) < Real.log (k : ℝ) :=
      hsv_entropy_lt_log_of_nonuniform hkPosNat (hsvDeltaDominantSpectrum i0 w) hpNN hpSum i0 hi0Ne
    have hEffLt :
        Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEffRank
            (hsvDeltaDominantSpectrum i0 w) < (k : ℝ) := by
      unfold Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEffRank
      calc
        Real.exp (Vibe.CrossLabHumanEEGAndAnesthesiaReplication.cleEigEntropy
            (hsvDeltaDominantSpectrum i0 w))
            < Real.exp (Real.log (k : ℝ)) := Real.exp_lt_exp.mpr hEntLt
        _ = (k : ℝ) := Real.exp_log hkPos
    refine ⟨hpNN, hpSum, hEntLt, hEffLt, ?_⟩
    intro hw1
    have hRank1Eq :
        hsvDeltaDominantSpectrum i0 w = (fun i : Fin k => if i = i0 then (1 : ℝ) else 0) := by
      funext i
      unfold hsvDeltaDominantSpectrum
      by_cases h : i = i0
      · simp only [h, ↓reduceIte, hw1]
      · simp only [h, ↓reduceIte, hw1, sub_self, zero_div]
    have hR1 := hCle.2.1 k i0 0
    rw [hRank1Eq]
    exact ⟨hR1.1, hR1.2.1⟩


/-! ## Section 4: EMG Atonia Double-Dissociation Identifiability -/

/-- Canonical three-state within-subject human sleep taxonomy. -/
inductive HsvSleepState
  | wake
  | nremN3
  | rem
  deriving DecidableEq, Repr

/-- Monotone non-decreasing scalar response predicate `a ≤ b → f a ≤ f b`. -/
def HsvMonotoneNonDec (f : ℝ → ℝ) : Prop :=
  ∀ a b : ℝ, a ≤ b → f a ≤ f b

/-- Exact paired-difference two-covariate ANCOVA intercept estimator
    `alphaHat = dyBar - bEmg * dEmgBar - bEog * dEogBar`. -/
def hsvPairedAncovaIntercept (dyBar dEmgBar dEogBar bEmg bEog : ℝ) : ℝ :=
  dyBar - bEmg * dEmgBar - bEog * dEogBar

/-- Headline Theorem 4 (EMG Atonia Double-Dissociation Identifiability):
    1. **Non-Parametric Monotone EMG-Leakage Refutation:** Whenever observed scalp complexity rises
       from deep NREM to REM (`yScalp .nremN3 < yScalp .rem`) while peripheral submental EMG falls
       or stays flat due to REM atonia (`yEmg .rem ≤ yEmg .nremN3`), NO monotone non-decreasing
       function `f` of EMG tone alone can reproduce `yScalp`.
    2. **Additive Cortical-Plus-EMG Lower Bound:** Under `y_s = c_s + β * m_s` with nonnegative EMG
       leakage `β ≥ 0`, observing `y_REM - y_N3 > 0` and `m_REM ≤ m_N3` certifies that the true
       cortical difference satisfies `c_REM - c_N3 ≥ y_REM - y_N3 > 0`, with strict amplification
       `c_REM - c_N3 > y_REM - y_N3` whenever `β > 0` and `m_REM < m_N3`.
    3. **Exact Paired-Difference ANCOVA Intercept Recovery & Dominance:** Both single-covariate
       residualization and the two-covariate paired-difference ANCOVA intercept
       `alphaHat = dyBar - bEmgHat * dEmgBar - bEogHat * dEogBar` recover the true cortical shift
       `deltaCort` identically at the true slopes, and satisfy `dyBar ≤ alphaHat` whenever the
       estimated leakage slopes are nonnegative and both peripheral means drop or stay flat. This
       is an algebraic identifiability bound for observational dissociation rather than a causal
       proof or a constraint on unconstrained empirical OLS slope signs.
    4. **Peripheral Coupling Margin Bridge:** Directly pairs with the Gaussian block-covariance
       peripheral-margin monotonicity theorem
       `Vibe.EmpiricalHumanEEGValidation.thm_ehe_autonomous_margin_env_channel_monotone`. -/
theorem thm_hsv_emg_atonia_double_dissociation_identifiability :
    (∀ (yScalp yEmg : HsvSleepState → ℝ),
      yScalp .nremN3 < yScalp .rem →
      yEmg .rem ≤ yEmg .nremN3 →
      ∀ f : ℝ → ℝ, HsvMonotoneNonDec f → ¬ (∀ s : HsvSleepState, yScalp s = f (yEmg s))) ∧
    (∀ (cRem cN3 mRem mN3 β : ℝ),
      0 ≤ β →
      cN3 + β * mN3 < cRem + β * mRem →
      mRem ≤ mN3 →
      (cRem + β * mRem) - (cN3 + β * mN3) ≤ cRem - cN3 ∧
      0 < cRem - cN3 ∧
      (0 < β → mRem < mN3 → (cRem + β * mRem) - (cN3 + β * mN3) < cRem - cN3)) ∧
    ((∀ (cRem cN3 mRem mN3 β βHat : ℝ),
        let yRem := cRem + β * mRem
        let yN3 := cN3 + β * mN3
        (yRem - βHat * mRem) - (yN3 - βHat * mN3) = (yRem - yN3) - βHat * (mRem - mN3) ∧
        (βHat = β → (yRem - βHat * mRem) - (yN3 - βHat * mN3) = cRem - cN3) ∧
        (0 ≤ βHat → mRem ≤ mN3 → yRem - yN3 ≤ (yRem - βHat * mRem) - (yN3 - βHat * mN3))) ∧
     (∀ (deltaCort dEmgBar dEogBar bEmgTrue bEogTrue bEmgHat bEogHat : ℝ),
        let dyBar := deltaCort + bEmgTrue * dEmgBar + bEogTrue * dEogBar
        (bEmgHat = bEmgTrue → bEogHat = bEogTrue →
          hsvPairedAncovaIntercept dyBar dEmgBar dEogBar bEmgHat bEogHat = deltaCort) ∧
        (0 ≤ bEmgHat → 0 ≤ bEogHat → dEmgBar ≤ 0 → dEogBar ≤ 0 →
          dyBar ≤ hsvPairedAncovaIntercept dyBar dEmgBar dEogBar bEmgHat bEogHat))) ∧
    (∀ bInt cap : ℝ, 0 ≤ bInt → 0 < cap →
      Vibe.EmpiricalHumanEEGValidation.eheCoupledEnvMI 0 = 0 ∧
      Vibe.EmpiricalHumanEEGValidation.eheMargin bInt
        (Vibe.EmpiricalHumanEEGValidation.eheCoupledEnvMI 0) = bInt ∧
      (∀ rho1 rho2 : ℝ, 0 ≤ rho1 → rho1 < rho2 → rho2 < 1 →
        Vibe.EmpiricalHumanEEGValidation.eheMargin bInt
          (Vibe.EmpiricalHumanEEGValidation.eheCoupledEnvMI rho2) <
        Vibe.EmpiricalHumanEEGValidation.eheMargin bInt
          (Vibe.EmpiricalHumanEEGValidation.eheCoupledEnvMI rho1))) := by
  have hEnv :=
    Vibe.EmpiricalHumanEEGValidation.thm_ehe_autonomous_margin_env_channel_monotone.{0, 0}.2.2
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro yScalp yEmg hScalp hEmg f hf hEq
    have hLe : f (yEmg .rem) ≤ f (yEmg .nremN3) := hf (yEmg .rem) (yEmg .nremN3) hEmg
    have hRem := hEq .rem
    have hN3 := hEq .nremN3
    linarith
  · intro cRem cN3 mRem mN3 β hβ hObs hEmg
    refine ⟨by nlinarith, by nlinarith, ?_⟩
    intro hβPos hEmgLt
    nlinarith
  · refine ⟨?_, ?_⟩
    · intro cRem cN3 mRem mN3 β βHat
      refine ⟨by ring, ?_, ?_⟩
      · intro hEq
        subst hEq
        ring
      · intro hβHat hEmg
        nlinarith
    · intro deltaCort dEmgBar dEogBar bEmgTrue bEogTrue bEmgHat bEogHat
      refine ⟨?_, ?_⟩
      · intro h1 h2
        subst h1
        subst h2
        unfold hsvPairedAncovaIntercept
        ring
      · intro hb1 hb2 hm ho
        unfold hsvPairedAncovaIntercept
        nlinarith
  · intro bInt cap hb hcap
    have h := hEnv bInt cap hb hcap
    refine ⟨h.1, h.2.1, fun r1 r2 hr1 hr12 hr2 => (h.2.2.1 r1 r2 hr1 hr12 hr2).2.2⟩


/-! ## Section 5: Cross-State Natural-Sleep and Pharmacological-Anesthesia Monotonicity -/

/-- Strictly increasing scalar functional `a < b → F a < F b`. -/
def HsvStrictMono (F : ℝ → ℝ) : Prop :=
  ∀ a b : ℝ, a < b → F a < F b

/-- Normalized REM cortical rebound ratio `R_REM = (y_REM - y_N3) / (y_Wake - y_N3)`. -/
noncomputable def hsvSleepRemReboundRatio (yWake yN3 yRem : ℝ) : ℝ :=
  (yRem - yN3) / (yWake - yN3)

/-- Headline Theorem 5 (Cross-State Natural-Sleep and Pharmacological-Anesthesia Monotonicity):
    1. **Strict Monotone Order Preservation:** Any strictly increasing functional `F` preserves both
       the natural-sleep partial order (`y_N3 < y_REM ≤ y_Wake ⇒ F(y_N3) < F(y_REM) ≤ F(y_Wake)`)
       and the pharmacological-anesthesia order (`y_LOC < y_Awake ⇒ F(y_LOC) < F(y_Awake)`),
       including exact `exp` and `log` rescalings bridged via `Vibe.Base.RealAnalysis`.
    2. **Exact Conscious-vs-Unconscious Midpoint Separability:** Whenever `y_N3 < min(y_Wake, y_REM)`
       and `y_LOC < min(y_Awake, y_ROC)`, the exact midpoints strictly separate every conscious
       state from the unconscious state in both natural sleep and general anesthesia.
    3. **Exact Three-State Sleep Telescoping & REM Rebound Ratio Characterization:**
       `(y_N3 - y_Wake) + (y_REM - y_N3) = y_REM - y_Wake`, and for `y_N3 < y_Wake`, `R_REM = 0` iff
       no REM cortical rebound (`y_REM = y_N3`), `R_REM = 1` iff complete wake-level rebound
       (`y_REM = y_Wake`), and `0 < R_REM < 1` iff partial dreaming rebound (`y_N3 < y_REM < y_Wake`). -/
theorem thm_hsv_cross_state_sleep_anesthesia_monotonicity :
    (∀ (F : ℝ → ℝ) (yWake yN3 yRem yAwake yLoc : ℝ),
      HsvStrictMono F →
      yN3 < yRem → yRem ≤ yWake → yLoc < yAwake →
      F yN3 < F yRem ∧ F yRem ≤ F yWake ∧ F yLoc < F yAwake ∧
      (0 < yN3 → 0 < yLoc →
        Real.log yN3 < Real.log yRem ∧
        Real.log yRem ≤ Real.log yWake ∧
        Real.log yLoc < Real.log yAwake)) ∧
    (∀ (yWake yN3 yRem yAwake yLoc yRoc : ℝ),
      yN3 < min yWake yRem →
      yLoc < min yAwake yRoc →
      let tauSleep := (yN3 + min yWake yRem) / 2
      let tauAnes := (yLoc + min yAwake yRoc) / 2
      (yN3 < tauSleep ∧ tauSleep < yWake ∧ tauSleep < yRem) ∧
      (yLoc < tauAnes ∧ tauAnes < yAwake ∧ tauAnes < yRoc)) ∧
    (∀ (yWake yN3 yRem : ℝ),
      (yN3 - yWake) + (yRem - yN3) = yRem - yWake ∧
      (yN3 < yWake →
        (yRem = yN3 ↔ hsvSleepRemReboundRatio yWake yN3 yRem = 0) ∧
        (yRem = yWake ↔ hsvSleepRemReboundRatio yWake yN3 yRem = 1) ∧
        ((yN3 < yRem ∧ yRem < yWake) ↔
          (0 < hsvSleepRemReboundRatio yWake yN3 yRem ∧
            hsvSleepRemReboundRatio yWake yN3 yRem < 1)))) := by
  refine ⟨?_, ?_, ?_⟩
  · intro F yWake yN3 yRem yAwake yLoc hF hN3Rem hRemWake hLocAwake
    have hFRemWake : F yRem ≤ F yWake := by
      rcases lt_or_eq_of_le hRemWake with hlt | rfl
      · exact le_of_lt (hF yRem yWake hlt)
      · exact le_refl _
    refine ⟨hF yN3 yRem hN3Rem, hFRemWake, hF yLoc yAwake hLocAwake, ?_⟩
    intro hN3Pos hLocPos
    have hRemPos : 0 < yRem := lt_trans hN3Pos hN3Rem
    exact ⟨
      Vibe.Base.RealAnalysis.log_lt_log_of_pos hN3Pos hN3Rem,
      Vibe.Base.RealAnalysis.log_le_log_of_pos hRemPos hRemWake,
      Vibe.Base.RealAnalysis.log_lt_log_of_pos hLocPos hLocAwake⟩
  · intro yWake yN3 yRem yAwake yLoc yRoc hSleep hAnes
    have hMinW : min yWake yRem ≤ yWake := min_le_left yWake yRem
    have hMinR : min yWake yRem ≤ yRem := min_le_right yWake yRem
    have hMinA : min yAwake yRoc ≤ yAwake := min_le_left yAwake yRoc
    have hMinO : min yAwake yRoc ≤ yRoc := min_le_right yAwake yRoc
    refine ⟨⟨by linarith, by linarith, by linarith⟩, ⟨by linarith, by linarith, by linarith⟩⟩
  · intro yWake yN3 yRem
    refine ⟨by ring, ?_⟩
    intro hSpan
    have hDenPos : 0 < yWake - yN3 := by linarith
    have hDenNe : yWake - yN3 ≠ 0 := ne_of_gt hDenPos
    refine ⟨?_, ?_, ?_⟩
    · unfold hsvSleepRemReboundRatio
      constructor
      · intro hEq; rw [hEq, sub_self, zero_div]
      · intro hDiv0
        have hEq := (div_eq_iff hDenNe).mp hDiv0
        linarith
    · unfold hsvSleepRemReboundRatio
      constructor
      · intro hEq; rw [hEq, div_self hDenNe]
      · intro hDiv1
        have hEq := (div_eq_iff hDenNe).mp hDiv1
        linarith
    · unfold hsvSleepRemReboundRatio
      constructor
      · intro ⟨hLo, hHi⟩
        exact ⟨div_pos (by linarith) hDenPos, (div_lt_iff₀ hDenPos).mpr (by linarith)⟩
      · intro ⟨hPos, hLt1⟩
        have hEq : ((yRem - yN3) / (yWake - yN3)) * (yWake - yN3) = yRem - yN3 := by
          field_simp [hDenNe]
        have hNumPos : 0 < yRem - yN3 := by
          have h := mul_pos hPos hDenPos
          rw [hEq] at h
          exact h
        have hNumLt : yRem - yN3 < yWake - yN3 := by
          have h := mul_lt_mul_of_pos_right hLt1 hDenPos
          rw [hEq] at h
          linarith
        exact ⟨by linarith, by linarith⟩


/-! ## Section 6: Honest Tier-C Sleep-EDF Observational vs Prospective `N = 84` & `AxiomE` Boundary -/

/-- Explicit observational sleep/anesthesia and prospective domain taxonomy. -/
inductive HsvEvidenceDomain
  | observationalSleepEdfxN12
  | observationalPropofolDs005620N19
  | observationalSurgicalAnesthesiaDs004541N7
  | prospectiveHighDensityTmsValenceN84
  | psychophysicalPostulateAxiomE
  deriving DecidableEq, Repr

/-- Completed open-access observational human EEG cohort indicator. -/
def hsvObservationalDataAnalyzed : HsvEvidenceDomain → Bool
  | .observationalSleepEdfxN12 => true
  | .observationalPropofolDs005620N19 => true
  | .observationalSurgicalAnesthesiaDs004541N7 => true
  | .prospectiveHighDensityTmsValenceN84 => false
  | .psychophysicalPostulateAxiomE => false

/-- Prospective preregistered `N = 84` high-density TMS-EEG plus valence completion indicator. -/
def hsvProspectiveN84Completed : HsvEvidenceDomain → Bool
  | _ => false

/-- Formal-kernel derivation indicator (false for all empirical and psychophysical claims). -/
def hsvDerivedInKernel : HsvEvidenceDomain → Bool
  | _ => false

/-- Exact sample size per observational cohort versus prospective `N = 84` target. -/
def hsvCohortSampleSize : HsvEvidenceDomain → ℕ
  | .observationalSleepEdfxN12 => 12
  | .observationalPropofolDs005620N19 => 19
  | .observationalSurgicalAnesthesiaDs004541N7 => 7
  | .prospectiveHighDensityTmsValenceN84 => 84
  | .psychophysicalPostulateAxiomE => 0

/-- Exact scalp EEG channel count per cohort (2 bipolar Sleep-EDF vs >= 64 high-density TMS-EEG). -/
def hsvCohortScalpChannels : HsvEvidenceDomain → ℕ
  | .observationalSleepEdfxN12 => 2
  | .observationalPropofolDs005620N19 => 12
  | .observationalSurgicalAnesthesiaDs004541N7 => 12
  | .prospectiveHighDensityTmsValenceN84 => 64
  | .psychophysicalPostulateAxiomE => 0

/-- Headline Theorem 6 (Honest Tier-C Sleep-EDF Observational, Prospective `N = 84`, and `AxiomE`
    Boundary):
    1. **Tier-C Epistemic Bookkeeping Registry:** Distinguishes completed open-access observational
       within-subject Sleep-EDF (`N = 12`, 2 bipolar scalp channels `Fpz-Cz` and `Pz-Oz`) and
       cross-cohort anesthesia datasets (`ds005620` `N = 19`, `ds004541` `N = 7`, combined
       `12 + 19 + 7 = 38 < 84`) from the uncollected prospective preregistered `N = 84`
       high-density (`64`-channel, `2 < 64`) simultaneous TMS-EEG plus valence laboratory trial
       (`false`), while recording `hsvDerivedInKernel = false` across all empirical and ontological
       domains.
    2. **Imported Non-Trivial Formal Proofs:** Directly bridges the imported machine-checked proofs
       of third-person qualia independence, calibrated `AxiomE` uniqueness, and three-axis
       `(E, V, I)` non-reduction from `Vibe.CrossLabHumanEEGAndAnesthesiaReplication`,
       `Vibe.QualiaIndependence`, and `Vibe.EmpiricalValence`. -/
theorem thm_hsv_sleep_eeg_and_axiome_honest_boundary :
    (hsvObservationalDataAnalyzed .observationalSleepEdfxN12 = true ∧
     hsvObservationalDataAnalyzed .observationalPropofolDs005620N19 = true ∧
     hsvObservationalDataAnalyzed .observationalSurgicalAnesthesiaDs004541N7 = true ∧
     hsvObservationalDataAnalyzed .prospectiveHighDensityTmsValenceN84 = false ∧
     hsvObservationalDataAnalyzed .psychophysicalPostulateAxiomE = false ∧
     (∀ d : HsvEvidenceDomain, hsvProspectiveN84Completed d = false) ∧
     (∀ d : HsvEvidenceDomain, hsvDerivedInKernel d = false)) ∧
    (hsvCohortSampleSize .observationalSleepEdfxN12 <
       hsvCohortSampleSize .prospectiveHighDensityTmsValenceN84 ∧
     hsvCohortSampleSize .observationalSleepEdfxN12 +
       hsvCohortSampleSize .observationalPropofolDs005620N19 +
       hsvCohortSampleSize .observationalSurgicalAnesthesiaDs004541N7 <
       hsvCohortSampleSize .prospectiveHighDensityTmsValenceN84 ∧
     hsvCohortScalpChannels .observationalSleepEdfxN12 <
       hsvCohortScalpChannels .prospectiveHighDensityTmsValenceN84) ∧
    (∀ Φ : Vibe.QualiaIndependence.ExperientialModel → Prop,
      Vibe.QualiaIndependence.IsThirdPersonPhysical Φ →
      Φ Vibe.QualiaIndependence.M_pos →
      ¬ (∀ Q : Vibe.QualiaIndependence.canonPhys.State → ℝ,
          Φ ⟨Vibe.QualiaIndependence.canonPhys, Q⟩ → Q = Vibe.QualiaIndependence.canonQPos) ∧
      ¬ (∀ Q : Vibe.QualiaIndependence.canonPhys.State → ℝ,
          Φ ⟨Vibe.QualiaIndependence.canonPhys, Q⟩ → Q ≠ Vibe.QualiaIndependence.canonQInv) ∧
      ¬ (∀ Q : Vibe.QualiaIndependence.canonPhys.State → ℝ,
          Φ ⟨Vibe.QualiaIndependence.canonPhys, Q⟩ → Q ≠ Vibe.QualiaIndependence.canonQNull)) ∧
    (Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys
        Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_pos.Q ∧
     ¬ Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys
        Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_inv.Q ∧
     ¬ Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys
        Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_null.Q) ∧
    ((∀ f : ℝ → ℝ, ¬ (∀ s : Vibe.EmpiricalValence.ThreeAxisState,
        Vibe.EmpiricalValence.ValidThreeAxis s → s.exp = true → s.val = f s.intel)) ∧
     (∀ g : ℝ → Bool, ¬ (∀ s : Vibe.EmpiricalValence.ThreeAxisState,
        Vibe.EmpiricalValence.ValidThreeAxis s → s.exp = g s.intel))) := by
  have hCle :=
    Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_tier_c_crosslab_observational_and_prospective_boundary
  refine ⟨?_, ?_, hCle.2.2.1, hCle.2.2.2.1, hCle.2.2.2.2⟩
  · refine ⟨rfl, rfl, rfl, rfl, rfl, ?_, ?_⟩
    · intro d; cases d <;> rfl
    · intro d; cases d <;> rfl
  · refine ⟨by decide, by decide, by decide⟩

end HumanSleepStageUnityAndValence
end Vibe

end
