module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Card
public import Mathlib.Data.Fintype.Pi
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Notation
public import Mathlib.LinearAlgebra.Matrix.PosDef
public import Vibe.Base.MathlibBridges
public import Vibe.Base.RealAnalysis
public import Vibe.Base.Spectral
public import Vibe.EmpiricalHumanEEGValidation
public import Vibe.EmpiricalValence
public import Vibe.QualiaIndependence

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Logic.Equiv.Defs
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Multi-Cohort Human EEG, Perturbational Complexity (`PCI_st`), and Exact Nonparametric Calibration

Lean `4.35.0` + Mathlib `v4.35.0` formalization reusing `Vibe.EmpiricalHumanEEGValidation`,
`Vibe.Base.RealAnalysis`, `Vibe.Base.Spectral`, and `Vibe.Base.MathlibBridges` to establish six
machine-checked headline theorems governing real-human TMS-EEG perturbational complexity (`PCI_st`),
exact dynamic-programming Wilcoxon signed-rank inference for arbitrary sample sizes `N`, multi-trial
evoked-potential averaging, inverse-variance Stouffer meta-analysis, paired concordance bounds, and
honest Tier-C epistemic separation:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Formal Theorems Below, with `0 sorry`, `0 native_decide`,
  `0 unsafe`, `0 implemented_by`, `0 open Classical`):**
  1. **`Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_pci_st_nonneg_zero_baseline_and_monotonicity`**:
     Comolatti et al. (2019) state-transition perturbational complexity
     `PCI_st = ∑_n T_r * max(0, max_ε (NST_resp(ε) - k_st * NST_base(ε)))` with exact recurrence
     transition rate `NST(ε) = (1 / T^2) ∑_{i, j} |R_{i,j}(ε) - R_{i+1,j}(ε)|`: proves exact
     nonnegativity `0 ≤ PCI_st`, exact vanishing `PCI_st = 0` on every constant/flat zero-response
     TEP (`∀ t, x(t) = c`), exact component additivity and strict monotonicity when adjoining an
     active response mode, and exact positive gain scale-invariance under `(x, ε) ↦ (α x, α ε)`.
  2. **`Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_wilcoxon_signed_rank_exact_dp_symmetry`**:
     Exact zero-PRNG Wilcoxon signed-rank combinatorics over all `2^N` sign assignments
     (`Fin N → Bool`) under the tie-free strictly positive continuous-difference precondition
     (`0 < |d_1| < ... < |d_N|` giving integer ranks `1..N`) plus general integer-weight symmetry
     covering doubled tied mid-ranks `r2_i`: proves `0 ≤ W_+(s) ≤ N(N + 1)/2`, reflection symmetry
     `W_+(!s) = N(N + 1)/2 - W_+(s)`, exact uniform mean `(1 / 2^N) ∑_s W_+(s) = N(N + 1)/4`,
     exact dynamic-programming fiber identity `dp(N, w) = #{s | W_+(s) = w}` summing to `2^N`,
     reflection symmetry `dp(N, S_N - w) = dp(N, w)`, and exact finite-sample Type-I validity
     `P_null(p_DP ≤ α) ≤ α` for EVERY `N : ℕ` (including `N = 19` and `N = 31`).
  3. **`Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_tep_trial_averaging_snr_and_baseline_invariance`**:
     Exact `K`-trial evoked-potential signal preservation, uncorrelated noise variance reduction
     `Var(bar_e) = σ^2 / K`, power-SNR linearity `K * (s^2 / σ^2)`, strict monotonicity in `K`,
     exact DC baseline-shift invariance of centered TEP and sample covariance estimators, and
     exact common-mode cancellation under common-average referencing (CAR).
  4. **`Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_stouffer_and_fisher_meta_z_calibration`**:
     Exact Stouffer weighted `Z`-combination `Z_meta = (∑ w_j Z_j) / √(∑ w_j^2)`: proves exact unit
     variance `∑ (w_j / √(∑ w^2))^2 = 1`, general Cauchy-Schwarz envelope `Z_meta^2 ≤ ∑ Z_j^2` and
     unweighted `ℓ¹` bound via `Vibe.Base.Spectral.cauchy_schwarz_fin_sq`, positive weight scale
     invariance, signal-proportional optimality, and exact inverse-variance estimator optimality.
  5. **`Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_paired_pci_vs_boundary_concordance_bounds`**:
     Exact Pearson correlation bounds `-1 ≤ r ≤ 1`, genuine Mathlib `Matrix.PosDef` for the `2 × 2`
     correlation Gram matrix via `Vibe.Base.MathlibBridges.posDef_fin2_real_sylvester`, affine
     invariance and sign-reversal oddness, exact Kendall `τ ∈ [-1, 1]` over all `N(N - 1)/2`
     ordered pairs, and exact rank-biserial effect size `r_rb = (W_+ - W_-) / (N(N + 1)/2) ∈ [-1, 1]`.
  6. **`Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_tier_c_observational_tms_and_prospective_n84_boundary`**:
     Honest Tier-C epistemic separation distinguishing completed open-access observational human
     TMS-EEG `PCI_st` (`ds005620`, `N = 12`), full propofol resting EEG (`ds005620`, `N = 19`), and
     full affective music EEG (`ds002721`, `N = 31`) from a single prospective preregistered `N = 84`
     simultaneous TMS-EEG-plus-valence laboratory trial (`12, 19, 31 < 84`) and the independent
     psychophysical bridge postulate `AxiomE`.

- **Tier B (Deterministic Pure-Rust Multi-Cohort EEG & TMS-EEG `PCI_st` Engine):**
  `code/compute/physics/multicohort-human-eeg-pci-rust/` evaluating the three SHA-256-provenanced
  datasets in `note/data/eeg/` with zero external crates and zero PRNG.
- **Tier C (Explicitly Open Prospective & Ontological Boundaries):**
  Single-cohort prospective preregistered `N = 84` simultaneous TMS-EEG-plus-valence trial and the
  independent psychophysical bridge postulate `AxiomE`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace MultiCohortHumanEEGAndPCI

open scoped Matrix

/-! ## Section 1: Comolatti et al. (2019) Perturbational Complexity (`PCI_st`) -/

/-- Recurrence indicator `R_{i, j}(ε) = 1_{|x(i) - x(j)| ≤ ε}`. -/
noncomputable def mheRecMatrix {T : ℕ} (x : Fin T → ℝ) (eps : ℝ) (i j : Fin T) : ℝ :=
  if |x i - x j| ≤ eps then 1 else 0

/-- Exact recurrence-matrix state-transition rate
    `NST(x, ε) = (1 / (T + 1)^2) ∑_{i < T} ∑_{j ≤ T} |R_{i, j}(ε) - R_{i + 1, j}(ε)|`. -/
noncomputable def mheNST {T : ℕ} (x : Fin (T + 1) → ℝ) (eps : ℝ) : ℝ :=
  (1 / (((T + 1 : ℕ) : ℝ) ^ 2)) *
    ∑ i : Fin T, ∑ j : Fin (T + 1),
      |mheRecMatrix x eps i.castSucc j - mheRecMatrix x eps i.succ j|

/-- Deterministic recursive maximum floored at zero: `max(0, max_{m < M} f m)`. -/
noncomputable def mheMaxZeroAux : (M : ℕ) → (Fin M → ℝ) → ℝ
  | 0, _ => 0
  | M + 1, f => max (mheMaxZeroAux M (fun i => f i.castSucc)) (f (Fin.last M))

/-- Single-component Comolatti et al. (2019) state-transition complexity contribution:
    `ΔNST = T_r * max(0, max_m (NST_resp(ε_m) - k_st * NST_base(ε_m)))`. -/
noncomputable def mheCompPCI {Tb Tr M : ℕ}
    (base : Fin (Tb + 1) → ℝ) (resp : Fin (Tr + 1) → ℝ)
    (kSt : ℝ) (epsGrid : Fin M → ℝ) : ℝ :=
  ((Tr + 1 : ℕ) : ℝ) *
    mheMaxZeroAux M (fun m => mheNST resp (epsGrid m) - kSt * mheNST base (epsGrid m))

/-- Total multi-component Comolatti et al. (2019) perturbational complexity `PCI_st`. -/
noncomputable def mhePCIst {Nc Tb Tr M : ℕ}
    (bases : Fin Nc → Fin (Tb + 1) → ℝ)
    (resps : Fin Nc → Fin (Tr + 1) → ℝ)
    (kSt : ℝ) (epsGrids : Fin Nc → Fin M → ℝ) : ℝ :=
  ∑ n : Fin Nc, mheCompPCI (bases n) (resps n) kSt (epsGrids n)

private theorem mhe_maxZeroAux_nonneg : ∀ (M : ℕ) (f : Fin M → ℝ), 0 ≤ mheMaxZeroAux M f
  | 0, _ => le_refl 0
  | M + 1, f => le_trans (mhe_maxZeroAux_nonneg M (fun i => f i.castSucc)) (le_max_left _ _)

private theorem mhe_maxZeroAux_le : ∀ (M : ℕ) (f : Fin M → ℝ) (B : ℝ),
    0 ≤ B → (∀ m : Fin M, f m ≤ B) → mheMaxZeroAux M f ≤ B
  | 0, _, _, hB, _ => hB
  | M + 1, f, B, hB, hf =>
      max_le (mhe_maxZeroAux_le M (fun i => f i.castSucc) B hB (fun i => hf i.castSucc))
        (hf (Fin.last M))

private theorem mhe_le_maxZeroAux : ∀ (M : ℕ) (f : Fin M → ℝ) (m : Fin M),
    f m ≤ mheMaxZeroAux M f
  | 0, _, m => Fin.elim0 m
  | M + 1, f, m =>
      Fin.lastCases
        (le_max_right _ _)
        (fun i => le_trans (mhe_le_maxZeroAux M (fun j => f j.castSucc) i) (le_max_left _ _))
        m

private theorem mhe_maxZeroAux_congr : ∀ (M : ℕ) (f g : Fin M → ℝ),
    (∀ m : Fin M, f m = g m) → mheMaxZeroAux M f = mheMaxZeroAux M g
  | 0, _, _, _ => rfl
  | M + 1, f, g, hfg => by
      unfold mheMaxZeroAux
      rw [mhe_maxZeroAux_congr M (fun i => f i.castSucc) (fun i => g i.castSucc)
        (fun i => hfg i.castSucc), hfg (Fin.last M)]

private theorem mhe_maxZeroAux_zero_of_nonpos {M : ℕ} (f : Fin M → ℝ)
    (hf : ∀ m : Fin M, f m ≤ 0) : mheMaxZeroAux M f = 0 :=
  le_antisymm (mhe_maxZeroAux_le M f 0 (le_refl 0) hf) (mhe_maxZeroAux_nonneg M f)

private theorem mhe_nst_nonneg {T : ℕ} (x : Fin (T + 1) → ℝ) (eps : ℝ) :
    0 ≤ mheNST x eps := by
  unfold mheNST
  refine mul_nonneg (by positivity) ?_
  exact Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => abs_nonneg _

private theorem mhe_nst_const {T : ℕ} (c eps : ℝ) :
    mheNST (fun _ : Fin (T + 1) => c) eps = 0 := by
  unfold mheNST mheRecMatrix
  have hZero :
      ∑ i : Fin T, ∑ j : Fin (T + 1),
        |(if |c - c| ≤ eps then (1 : ℝ) else 0) - (if |c - c| ≤ eps then (1 : ℝ) else 0)| = 0 := by
    refine Finset.sum_eq_zero fun _ _ => Finset.sum_eq_zero fun _ _ => ?_
    simp
  rw [hZero, mul_zero]

private theorem mhe_nst_scale_invariant {T : ℕ} (x : Fin (T + 1) → ℝ) (α eps : ℝ) (hα : 0 < α) :
    mheNST (fun t => α * x t) (α * eps) = mheNST x eps := by
  unfold mheNST
  congr 1
  refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
  have hPt : ∀ u v : Fin (T + 1),
      mheRecMatrix (fun t => α * x t) (α * eps) u v = mheRecMatrix x eps u v := by
    intro u v
    unfold mheRecMatrix
    have hIff : |α * x u - α * x v| ≤ α * eps ↔ |x u - x v| ≤ eps := by
      have hSub : α * x u - α * x v = α * (x u - x v) := by ring
      rw [hSub, abs_mul, abs_of_pos hα]
      exact ⟨fun h => by nlinarith, fun h => by nlinarith⟩
    by_cases h : |x u - x v| ≤ eps
    · have h2 : |α * x u - α * x v| ≤ α * eps := hIff.mpr h
      simp only [h, h2, ↓reduceIte]
    · have h2 : ¬ (|α * x u - α * x v| ≤ α * eps) := fun hc => h (hIff.mp hc)
      simp only [h, h2, ↓reduceIte]
  rw [hPt i.castSucc j, hPt i.succ j]

/-- Headline Theorem 1 (Comolatti et al. 2019 `PCI_st` Nonnegativity, Zero-Response Vanishing,
    Component Monotonicity, and Uniform Positive Gain Scale-Invariance):
    1. **Exact Nonnegativity & Threshold Lower Bound:** `0 ≤ mheNST`, `0 ≤ mheCompPCI`,
       `0 ≤ mhePCIst`, and every threshold `ε_m` lower-bounds `mheCompPCI`.
    2. **Exact Flat/Zero-Response Vanishing:** Any constant TEP `∀ t, x(t) = c` yields
       `mheNST = 0`, `mheCompPCI = 0`, and `mhePCIst = 0` for every `k_st ≥ 0`.
    3. **Exact Component Additivity & Strict Monotonicity:** Adjoining component `Nc` decomposes
       `mhePCIst` additively (`≥` the prefix sum), with strict increase whenever the added
       component exceeds `k_st * NST_base` at some threshold `ε_m`.
    4. **Exact Uniform Positive Gain Scale-Invariance (`α > 0`):** Rescaling `(x, ε) ↦ (α x, α ε)`
       leaves `mheNST`, `mheCompPCI`, and `mhePCIst` strictly invariant. -/
theorem thm_mhe_pci_st_nonneg_zero_baseline_and_monotonicity :
    (∀ (Nc Tb Tr M : ℕ)
      (bases : Fin Nc → Fin (Tb + 1) → ℝ) (resps : Fin Nc → Fin (Tr + 1) → ℝ)
      (kSt : ℝ) (epsGrids : Fin Nc → Fin M → ℝ),
      0 ≤ mhePCIst bases resps kSt epsGrids ∧
      (∀ (n : Fin Nc) (m : Fin M),
        0 ≤ mheCompPCI (bases n) (resps n) kSt (epsGrids n) ∧
        ((Tr + 1 : ℕ) : ℝ) *
          (mheNST (resps n) (epsGrids n m) - kSt * mheNST (bases n) (epsGrids n m)) ≤
          mheCompPCI (bases n) (resps n) kSt (epsGrids n))) ∧
    (∀ (Nc Tb Tr M : ℕ)
      (bases : Fin Nc → Fin (Tb + 1) → ℝ) (c : Fin Nc → ℝ)
      (kSt : ℝ) (epsGrids : Fin Nc → Fin M → ℝ),
      0 ≤ kSt →
      mhePCIst bases (fun n (_ : Fin (Tr + 1)) => c n) kSt epsGrids = 0) ∧
    (∀ (Nc Tb Tr M : ℕ)
      (bases : Fin (Nc + 1) → Fin (Tb + 1) → ℝ) (resps : Fin (Nc + 1) → Fin (Tr + 1) → ℝ)
      (kSt : ℝ) (epsGrids : Fin (Nc + 1) → Fin M → ℝ),
      mhePCIst bases resps kSt epsGrids =
        mhePCIst (fun n => bases n.castSucc) (fun n => resps n.castSucc) kSt
          (fun n => epsGrids n.castSucc) +
        mheCompPCI (bases (Fin.last Nc)) (resps (Fin.last Nc)) kSt (epsGrids (Fin.last Nc)) ∧
      mhePCIst (fun n => bases n.castSucc) (fun n => resps n.castSucc) kSt
          (fun n => epsGrids n.castSucc) ≤
        mhePCIst bases resps kSt epsGrids ∧
      ((∃ m : Fin M,
          kSt * mheNST (bases (Fin.last Nc)) (epsGrids (Fin.last Nc) m) <
            mheNST (resps (Fin.last Nc)) (epsGrids (Fin.last Nc) m)) →
        mhePCIst (fun n => bases n.castSucc) (fun n => resps n.castSucc) kSt
            (fun n => epsGrids n.castSucc) <
          mhePCIst bases resps kSt epsGrids)) ∧
    (∀ (Nc Tb Tr M : ℕ)
      (bases : Fin Nc → Fin (Tb + 1) → ℝ) (resps : Fin Nc → Fin (Tr + 1) → ℝ)
      (kSt : ℝ) (epsGrids : Fin Nc → Fin M → ℝ) (α : ℝ),
      0 < α →
      mhePCIst (fun n t => α * bases n t) (fun n t => α * resps n t) kSt
          (fun n m => α * epsGrids n m) =
        mhePCIst bases resps kSt epsGrids) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro Nc Tb Tr M bases resps kSt epsGrids
    have hComp : ∀ (n : Fin Nc) (m : Fin M),
        0 ≤ mheCompPCI (bases n) (resps n) kSt (epsGrids n) ∧
        ((Tr + 1 : ℕ) : ℝ) *
          (mheNST (resps n) (epsGrids n m) - kSt * mheNST (bases n) (epsGrids n m)) ≤
          mheCompPCI (bases n) (resps n) kSt (epsGrids n) := by
      intro n m
      unfold mheCompPCI
      have hTr : (0 : ℝ) ≤ ((Tr + 1 : ℕ) : ℝ) := Nat.cast_nonneg _
      exact ⟨mul_nonneg hTr (mhe_maxZeroAux_nonneg _ _),
        mul_le_mul_of_nonneg_left
          (mhe_le_maxZeroAux M
            (fun j => mheNST (resps n) (epsGrids n j) - kSt * mheNST (bases n) (epsGrids n j)) m)
          hTr⟩
    refine ⟨?_, hComp⟩
    unfold mhePCIst
    exact Finset.sum_nonneg fun n _ =>
      mul_nonneg (Nat.cast_nonneg _) (mhe_maxZeroAux_nonneg _ _)
  · intro Nc Tb Tr M bases c kSt epsGrids hk
    unfold mhePCIst
    refine Finset.sum_eq_zero fun n _ => ?_
    unfold mheCompPCI
    have hZero :
        mheMaxZeroAux M
          (fun m => mheNST (fun _ : Fin (Tr + 1) => c n) (epsGrids n m) -
            kSt * mheNST (bases n) (epsGrids n m)) =
          0 := by
      refine mhe_maxZeroAux_zero_of_nonpos _ fun m => ?_
      rw [mhe_nst_const]
      have hB : 0 ≤ kSt * mheNST (bases n) (epsGrids n m) :=
        mul_nonneg hk (mhe_nst_nonneg _ _)
      linarith
    rw [hZero, mul_zero]
  · intro Nc Tb Tr M bases resps kSt epsGrids
    have hAdd :
        mhePCIst bases resps kSt epsGrids =
          mhePCIst (fun n => bases n.castSucc) (fun n => resps n.castSucc) kSt
            (fun n => epsGrids n.castSucc) +
          mheCompPCI (bases (Fin.last Nc)) (resps (Fin.last Nc)) kSt (epsGrids (Fin.last Nc)) := by
      unfold mhePCIst
      exact Fin.sum_univ_castSucc _
    have hLastNN :
        0 ≤ mheCompPCI (bases (Fin.last Nc)) (resps (Fin.last Nc)) kSt (epsGrids (Fin.last Nc)) :=
      mul_nonneg (Nat.cast_nonneg _) (mhe_maxZeroAux_nonneg _ _)
    refine ⟨hAdd, by linarith, fun hEx => ?_⟩
    rcases hEx with ⟨m, hm⟩
    have hPosMax :
        0 < mheMaxZeroAux M
          (fun j => mheNST (resps (Fin.last Nc)) (epsGrids (Fin.last Nc) j) -
            kSt * mheNST (bases (Fin.last Nc)) (epsGrids (Fin.last Nc) j)) :=
      lt_of_lt_of_le (by linarith) (mhe_le_maxZeroAux M _ m)
    have hTrPos : (0 : ℝ) < ((Tr + 1 : ℕ) : ℝ) := Nat.cast_pos.mpr (Nat.succ_pos Tr)
    have hLastPos :
        0 < mheCompPCI (bases (Fin.last Nc)) (resps (Fin.last Nc)) kSt (epsGrids (Fin.last Nc)) :=
      mul_pos hTrPos hPosMax
    linarith
  · intro Nc Tb Tr M bases resps kSt epsGrids α hα
    unfold mhePCIst
    refine Finset.sum_congr rfl fun n _ => ?_
    unfold mheCompPCI
    congr 1
    refine mhe_maxZeroAux_congr M _ _ fun m => ?_
    rw [mhe_nst_scale_invariant (resps n) α (epsGrids n m) hα,
      mhe_nst_scale_invariant (bases n) α (epsGrids n m) hα]


/-! ## Section 2: Exact Zero-PRNG Wilcoxon Signed-Rank Dynamic Programming & Type-I Validity -/

/-- Exact total rank sum `S_N = ∑_{i=0}^{N-1} (i + 1) = N (N + 1) / 2` for `N` tie-free
    strictly positive paired differences (`0 < |d_1| < ... < |d_N|`). -/
def mheRankSum (N : ℕ) : ℕ :=
  ∑ i : Fin N, (i.val + 1)

/-- Exact positive-signed rank sum `W_+(s) = ∑_{i=0}^{N-1} (i + 1) * 1_{s_i = true}` under the
    tie-free strictly positive continuous-difference precondition (`0 < |d_1| < ... < |d_N|`). -/
def mheWilcoxonWPlus {N : ℕ} (s : Fin N → Bool) : ℕ :=
  ∑ i : Fin N, if s i then (i.val + 1) else 0

/-- Exact negative-signed rank sum `W_-(s) = ∑_{i=0}^{N-1} (i + 1) * 1_{s_i = false}` under the
    tie-free strictly positive continuous-difference precondition. -/
def mheWilcoxonWMinus {N : ℕ} (s : Fin N → Bool) : ℕ :=
  ∑ i : Fin N, if s i then 0 else (i.val + 1)

/-- Generalized positive-signed integer-weight sum `∑_i r_i * 1_{s_i = true}`, covering both
    tie-free ranks `r_i = i + 1` and exact doubled tied mid-ranks `r2_i = (i + 1) + j`. -/
def mheWeightedWPlus {N : ℕ} (r : Fin N → ℕ) (s : Fin N → Bool) : ℕ :=
  ∑ i : Fin N, if s i then r i else 0

/-- Exact zero-PRNG `O(N^3)` Wilcoxon signed-rank dynamic programming counter
    `dp(N, w) = #{s : Fin N → Bool | W_+(s) = w}` for tie-free positive ranks `1..N`. -/
def mheWilcoxonDP : ℕ → ℕ → ℕ
  | 0, 0 => 1
  | 0, _ + 1 => 0
  | N + 1, w =>
      mheWilcoxonDP N w + (if N + 1 ≤ w then mheWilcoxonDP N (w - (N + 1)) else 0)

/-- Exact two-sided Wilcoxon DP tail exceedance count at observed rank sum `wObs`. -/
noncomputable def mheWilcoxonExceedDP (N wObs : ℕ) : ℕ :=
  ∑ w ∈ (Finset.range (mheRankSum N + 1)).filter
      (fun w : ℕ =>
        |2 * (wObs : ℝ) - (mheRankSum N : ℝ)| ≤ |2 * (w : ℝ) - (mheRankSum N : ℝ)|),
    mheWilcoxonDP N w

/-- Exact two-sided Wilcoxon signed-rank DP p-value `p_DP(N, wObs) = exceed_DP(N, wObs) / 2^N`. -/
noncomputable def mheWilcoxonPValDP (N wObs : ℕ) : ℝ :=
  (mheWilcoxonExceedDP N wObs : ℝ) / ((2 : ℝ) ^ N)

private def mheSnoc {k : ℕ} (s : Fin k → Bool) (b : Bool) : Fin (k + 1) → Bool :=
  fun j => if h : j.val < k then s ⟨j.val, h⟩ else b

private theorem mhe_snoc_castSucc {k : ℕ} (s : Fin k → Bool) (b : Bool) (i : Fin k) :
    mheSnoc s b i.castSucc = s i := by
  unfold mheSnoc
  simp only [Fin.val_castSucc, i.isLt, ↓reduceDIte, Fin.eta]

private theorem mhe_snoc_last {k : ℕ} (s : Fin k → Bool) (b : Bool) :
    mheSnoc s b (Fin.last k) = b := by
  unfold mheSnoc
  have hNot : ¬ ((Fin.last k).val < k) := by simp
  simp only [hNot, ↓reduceDIte]

private theorem mhe_snoc_eta {k : ℕ} (t : Fin (k + 1) → Bool) :
    mheSnoc (fun i : Fin k => t i.castSucc) (t (Fin.last k)) = t := by
  funext j
  unfold mheSnoc
  by_cases h : j.val < k
  · simp only [h, ↓reduceDIte]
    have hEq : (⟨j.val, h⟩ : Fin k).castSucc = j := Fin.ext rfl
    rw [hEq]
  · simp only [h, ↓reduceDIte]
    have hj := j.isLt
    have hEq : Fin.last k = j := Fin.ext (by simp; omega)
    rw [hEq]

private theorem mhe_rankSum_mul_two : ∀ N : ℕ, 2 * mheRankSum N = N * (N + 1)
  | 0 => by simp [mheRankSum]
  | k + 1 => by
      have hStep : mheRankSum (k + 1) = mheRankSum k + (k + 1) := by
        unfold mheRankSum
        rw [Fin.sum_univ_castSucc]
        simp
      have ih := mhe_rankSum_mul_two k
      rw [hStep]
      nlinarith

private theorem mhe_rankSum_cast_real (N : ℕ) :
    (mheRankSum N : ℝ) = (N : ℝ) * ((N : ℝ) + 1) / 2 := by
  have h2 : (2 : ℝ) * (mheRankSum N : ℝ) = (N : ℝ) * ((N : ℝ) + 1) := by
    exact_mod_cast mhe_rankSum_mul_two N
  linarith

private theorem mhe_wPlus_add_wMinus {N : ℕ} (s : Fin N → Bool) :
    mheWilcoxonWPlus s + mheWilcoxonWMinus s = mheRankSum N := by
  unfold mheWilcoxonWPlus mheWilcoxonWMinus mheRankSum
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun i _ => ?_
  cases s i <;> simp

private theorem mhe_wPlus_negSign {N : ℕ} (s : Fin N → Bool) :
    mheWilcoxonWPlus (Vibe.EmpiricalHumanEEGValidation.eheNegSign s) = mheWilcoxonWMinus s := by
  unfold mheWilcoxonWPlus mheWilcoxonWMinus Vibe.EmpiricalHumanEEGValidation.eheNegSign
  refine Finset.sum_congr rfl fun i _ => ?_
  cases s i <;> rfl

private theorem mhe_negSign_invol {N : ℕ} (s : Fin N → Bool) :
    Vibe.EmpiricalHumanEEGValidation.eheNegSign (Vibe.EmpiricalHumanEEGValidation.eheNegSign s) = s := by
  funext i
  unfold Vibe.EmpiricalHumanEEGValidation.eheNegSign
  cases s i <;> rfl

private theorem mhe_card_sign_space (N : ℕ) : Fintype.card (Fin N → Bool) = 2 ^ N := by
  have hBool : Fintype.card Bool = 2 := by decide
  rw [Fintype.card_fun, hBool, Fintype.card_fin]

private theorem mhe_nat_cast_pow2 : ∀ N : ℕ, ((2 ^ N : ℕ) : ℝ) = (2 : ℝ) ^ N
  | 0 => by simp
  | k + 1 => by rw [Nat.pow_succ, pow_succ, Nat.cast_mul, mhe_nat_cast_pow2 k]; norm_num

private theorem mhe_wPlus_succ {k : ℕ} (t : Fin (k + 1) → Bool) :
    mheWilcoxonWPlus t =
      mheWilcoxonWPlus (fun i : Fin k => t i.castSucc) + (if t (Fin.last k) then k + 1 else 0) := by
  unfold mheWilcoxonWPlus
  rw [Fin.sum_univ_castSucc]
  simp

private theorem mhe_dp_eq_card_filter : ∀ (N w : ℕ),
    mheWilcoxonDP N w =
      (Finset.univ.filter (fun s : Fin N → Bool => mheWilcoxonWPlus s = w)).card
  | 0, 0 => by
      have hAll :
          Finset.univ.filter (fun s : Fin 0 → Bool => mheWilcoxonWPlus s = 0) =
            (Finset.univ : Finset (Fin 0 → Bool)) := by
        ext s
        simp [mheWilcoxonWPlus]
      rw [hAll, Finset.card_univ, mhe_card_sign_space 0]
      rfl
  | 0, w + 1 => by
      have hEmpty :
          Finset.univ.filter (fun s : Fin 0 → Bool => mheWilcoxonWPlus s = w + 1) = ∅ := by
        ext s
        simp [mheWilcoxonWPlus]
      rw [hEmpty, Finset.card_empty]
      rfl
  | k + 1, w => by
      let A : Finset (Fin (k + 1) → Bool) :=
        Finset.univ.filter (fun s : Fin (k + 1) → Bool => mheWilcoxonWPlus s = w)
      let A0 : Finset (Fin (k + 1) → Bool) := A.filter (fun s => s (Fin.last k) = false)
      let A1 : Finset (Fin (k + 1) → Bool) := A.filter (fun s => s (Fin.last k) = true)
      have hUnion : A0 ∪ A1 = A := by
        ext s
        simp only [A0, A1, Finset.mem_union, Finset.mem_filter]
        cases s (Fin.last k) <;> simp
      have hDisj : Disjoint A0 A1 := by
        rw [Finset.disjoint_left]
        intro s hs0 hs1
        have hF : s (Fin.last k) = false := (Finset.mem_filter.mp hs0).2
        have hT : s (Fin.last k) = true := (Finset.mem_filter.mp hs1).2
        rw [hF] at hT
        exact Bool.noConfusion hT
      have hSplit : A.card = A0.card + A1.card := by
        rw [← hUnion, Finset.card_union_of_disjoint hDisj]
      have hCard0 :
          A0.card = (Finset.univ.filter (fun s : Fin k → Bool => mheWilcoxonWPlus s = w)).card := by
        symm
        refine Finset.card_bij (fun (s : Fin k → Bool) _ => mheSnoc s false) ?_ ?_ ?_
        · intro s hs
          have hSw : mheWilcoxonWPlus s = w := (Finset.mem_filter.mp hs).2
          have hSnocW : mheWilcoxonWPlus (mheSnoc s false) = w := by
            rw [mhe_wPlus_succ, mhe_snoc_last]
            have hPre : (fun i : Fin k => mheSnoc s false i.castSucc) = s := by
              funext i; exact mhe_snoc_castSucc s false i
            rw [hPre, hSw]
            simp
          simp only [A0, A, Finset.mem_filter, Finset.mem_univ, true_and, mhe_snoc_last]
          exact ⟨hSnocW, trivial⟩
        · intro s1 _ s2 _ hEq
          funext i
          have h := congrFun hEq i.castSucc
          rwa [mhe_snoc_castSucc, mhe_snoc_castSucc] at h
        · intro t ht
          have hTw : mheWilcoxonWPlus t = w := (Finset.mem_filter.mp (Finset.mem_filter.mp ht).1).2
          have hLast : t (Fin.last k) = false := (Finset.mem_filter.mp ht).2
          refine ⟨fun i : Fin k => t i.castSucc, ?_, ?_⟩
          · simp only [Finset.mem_filter, Finset.mem_univ, true_and]
            have hS := mhe_wPlus_succ t
            rw [hLast] at hS
            simp only [Bool.false_eq_true, ↓reduceIte, Nat.add_zero] at hS
            omega
          · rw [← hLast]
            exact mhe_snoc_eta t
      have hCard1 :
          A1.card =
            if k + 1 ≤ w then
              (Finset.univ.filter
                (fun s : Fin k → Bool => mheWilcoxonWPlus s = w - (k + 1))).card
            else 0 := by
        by_cases hLe : k + 1 ≤ w
        · simp only [hLe, ↓reduceIte]
          symm
          refine Finset.card_bij (fun (s : Fin k → Bool) _ => mheSnoc s true) ?_ ?_ ?_
          · intro s hs
            have hSw : mheWilcoxonWPlus s = w - (k + 1) := (Finset.mem_filter.mp hs).2
            have hSnocW : mheWilcoxonWPlus (mheSnoc s true) = w := by
              rw [mhe_wPlus_succ, mhe_snoc_last]
              have hPre : (fun i : Fin k => mheSnoc s true i.castSucc) = s := by
                funext i; exact mhe_snoc_castSucc s true i
              rw [hPre, hSw]
              simp only [↓reduceIte]
              omega
            simp only [A1, A, Finset.mem_filter, Finset.mem_univ, true_and, mhe_snoc_last]
            exact ⟨hSnocW, trivial⟩
          · intro s1 _ s2 _ hEq
            funext i
            have h := congrFun hEq i.castSucc
            rwa [mhe_snoc_castSucc, mhe_snoc_castSucc] at h
          · intro t ht
            have hTw : mheWilcoxonWPlus t = w :=
              (Finset.mem_filter.mp (Finset.mem_filter.mp ht).1).2
            have hLast : t (Fin.last k) = true := (Finset.mem_filter.mp ht).2
            refine ⟨fun i : Fin k => t i.castSucc, ?_, ?_⟩
            · simp only [Finset.mem_filter, Finset.mem_univ, true_and]
              have hS := mhe_wPlus_succ t
              rw [hLast] at hS
              simp only [↓reduceIte] at hS
              omega
            · rw [← hLast]
              exact mhe_snoc_eta t
        · simp only [hLe, ↓reduceIte]
          have hEmpty : A1 = ∅ := by
            ext t
            constructor
            · intro ht
              have hTw : mheWilcoxonWPlus t = w :=
                (Finset.mem_filter.mp (Finset.mem_filter.mp ht).1).2
              have hLast : t (Fin.last k) = true := (Finset.mem_filter.mp ht).2
              have hS := mhe_wPlus_succ t
              rw [hLast] at hS
              simp only [↓reduceIte] at hS
              omega
            · intro ht
              exact absurd ht (by simp)
          rw [hEmpty, Finset.card_empty]
      unfold mheWilcoxonDP
      change mheWilcoxonDP k w + (if k + 1 ≤ w then mheWilcoxonDP k (w - (k + 1)) else 0) = A.card
      rw [hSplit, hCard0, hCard1, mhe_dp_eq_card_filter k w]
      by_cases hLe : k + 1 ≤ w
      · simp only [hLe, ↓reduceIte, mhe_dp_eq_card_filter k (w - (k + 1))]
      · simp only [hLe, ↓reduceIte]

private theorem mhe_dp_filter_sum_eq_card (N : ℕ) (P : ℕ → Prop) [DecidablePred P] :
    (∑ w ∈ (Finset.range (mheRankSum N + 1)).filter P, mheWilcoxonDP N w) =
      (Finset.univ.filter (fun s : Fin N → Bool => P (mheWilcoxonWPlus s))).card := by
  have hEqCongr :
      (∑ w ∈ (Finset.range (mheRankSum N + 1)).filter P, mheWilcoxonDP N w) =
        ∑ w ∈ (Finset.range (mheRankSum N + 1)).filter P,
          (Finset.univ.filter (fun s : Fin N → Bool => mheWilcoxonWPlus s = w)).card :=
    Finset.sum_congr rfl fun w _ => mhe_dp_eq_card_filter N w
  rw [hEqCongr, ← Finset.card_biUnion]
  · congr 1
    ext s
    simp only [Finset.mem_biUnion, Finset.mem_filter, Finset.mem_range, Finset.mem_univ, true_and]
    constructor
    · rintro ⟨w, ⟨_, hPw⟩, rfl⟩
      exact hPw
    · intro hPs
      refine ⟨mheWilcoxonWPlus s, ⟨?_, hPs⟩, rfl⟩
      have hLe : mheWilcoxonWPlus s ≤ mheRankSum N := by
        have hSum := mhe_wPlus_add_wMinus s
        omega
      omega
  · intro w1 _ w2 _ hNe
    rw [Function.onFun, Finset.disjoint_left]
    intro s hs1 hs2
    have h1 : mheWilcoxonWPlus s = w1 := (Finset.mem_filter.mp hs1).2
    have h2 : mheWilcoxonWPlus s = w2 := (Finset.mem_filter.mp hs2).2
    exact hNe (h1.symm.trans h2)

private theorem mhe_finset_exists_min {α : Type*} [DecidableEq α] (s : Finset α) (f : α → ℝ)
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

/-- Headline Theorem 2 (Exact Zero-PRNG Wilcoxon Signed-Rank DP, Symmetry & Finite-Sample
    Type-I Calibration for Arbitrary `N : ℕ`, Tie-Free Positive-Rank Precondition & Tied-Rank
    Weight Symmetry):
    Assumes the standard tie-free strictly positive continuous-difference precondition
    (`0 < |d_1| < ... < |d_N|`) assigning exact integer ranks `1..N` in conjuncts 1..4, and
    additionally certifies exact reflection symmetry for arbitrary integer rank weights `r : Fin N → ℕ`
    (covering exact doubled mid-ranks `r2_i` when ties occur).
    1. **Exact Range & Reflection Symmetry:** For every `N` and `s : Fin N → Bool`,
       `mheWilcoxonWPlus s ≤ mheRankSum N`, `2 * mheRankSum N = N * (N + 1)`, and
       `(W_+(!s) : ℝ) = N(N + 1)/2 - (W_+(s) : ℝ)`.
    2. **Exact Null Mean:** `(∑ s, (W_+(s) : ℝ)) / 2^N = N(N + 1) / 4`.
    3. **Exact Dynamic Programming Fiber Recurrence & Normalization:** For EVERY `N, w : ℕ`,
       `mheWilcoxonDP N w = #{s : Fin N → Bool | W_+(s) = w}`,
       `∑_{w ≤ S_N} mheWilcoxonDP N w = 2^N`, and for `w ≤ S_N`,
       `mheWilcoxonDP N (S_N - w) = mheWilcoxonDP N w`.
    4. **Exact Finite-Sample Type-I Null Calibration (All `N`, Zero PRNG):** For EVERY `N : ℕ`
       and EVERY `α ≥ 0`, `P_null(mheWilcoxonPValDP N (W_+(u)) ≤ α) ≤ α`, including `N = 19`
       (`S_19 = 190`) and `N = 31` (`S_31 = 496`) where exhaustive `2^31` enumeration is avoided
       by exact `O(N^3)` DP.
    5. **Generalized Tied Mid-Rank Reflection Symmetry:** For ANY integer weight vector
       `r : Fin N → ℕ` (including doubled mid-ranks `r2_i`),
       `mheWeightedWPlus r s + mheWeightedWPlus r (!s) = ∑ i, r i`. -/
theorem thm_mhe_wilcoxon_signed_rank_exact_dp_symmetry :
    (∀ (N : ℕ) (s : Fin N → Bool),
      mheWilcoxonWPlus s ≤ mheRankSum N ∧
      2 * mheRankSum N = N * (N + 1) ∧
      (mheWilcoxonWPlus (Vibe.EmpiricalHumanEEGValidation.eheNegSign s) : ℝ) =
        (N : ℝ) * ((N : ℝ) + 1) / 2 - (mheWilcoxonWPlus s : ℝ)) ∧
    (∀ N : ℕ,
      (∑ s : Fin N → Bool, (mheWilcoxonWPlus s : ℝ)) / ((2 : ℝ) ^ N) =
        (N : ℝ) * ((N : ℝ) + 1) / 4) ∧
    (∀ N : ℕ,
      (∀ w : ℕ,
        mheWilcoxonDP N w =
          (Finset.univ.filter (fun s : Fin N → Bool => mheWilcoxonWPlus s = w)).card) ∧
      (∑ w ∈ Finset.range (mheRankSum N + 1), mheWilcoxonDP N w) = 2 ^ N ∧
      (∀ w : ℕ, w ≤ mheRankSum N → mheWilcoxonDP N (mheRankSum N - w) = mheWilcoxonDP N w)) ∧
    (∀ (N : ℕ) (α : ℝ), 0 ≤ α →
      ((Finset.univ.filter
          (fun u : Fin N → Bool => mheWilcoxonPValDP N (mheWilcoxonWPlus u) ≤ α)).card : ℝ) /
        ((2 : ℝ) ^ N) ≤ α) ∧
    (mheRankSum 19 = 190 ∧ mheRankSum 31 = 496) ∧
    (∀ (N : ℕ) (r : Fin N → ℕ) (s : Fin N → Bool),
      mheWeightedWPlus r s + mheWeightedWPlus r (Vibe.EmpiricalHumanEEGValidation.eheNegSign s) =
        ∑ i : Fin N, r i) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro N s
    have hAdd := mhe_wPlus_add_wMinus s
    have hNeg := mhe_wPlus_negSign s
    have hSumR := mhe_rankSum_cast_real N
    have hAddR : (mheWilcoxonWPlus s : ℝ) +
        (mheWilcoxonWPlus (Vibe.EmpiricalHumanEEGValidation.eheNegSign s) : ℝ) =
        (mheRankSum N : ℝ) := by
      rw [hNeg]
      exact_mod_cast hAdd
    exact ⟨by omega, mhe_rankSum_mul_two N, by linarith⟩
  · intro N
    let eNeg : (Fin N → Bool) ≃ (Fin N → Bool) :=
      ⟨Vibe.EmpiricalHumanEEGValidation.eheNegSign,
       Vibe.EmpiricalHumanEEGValidation.eheNegSign,
       mhe_negSign_invol, mhe_negSign_invol⟩
    have hShift :
        (∑ s : Fin N → Bool, (mheWilcoxonWPlus (Vibe.EmpiricalHumanEEGValidation.eheNegSign s) : ℝ)) =
          ∑ s : Fin N → Bool, (mheWilcoxonWPlus s : ℝ) :=
      Equiv.sum_comp eNeg (fun s => (mheWilcoxonWPlus s : ℝ))
    have hSumPair :
        (∑ s : Fin N → Bool,
            ((mheWilcoxonWPlus s : ℝ) +
              (mheWilcoxonWPlus (Vibe.EmpiricalHumanEEGValidation.eheNegSign s) : ℝ))) =
          ((2 : ℝ) ^ N) * (mheRankSum N : ℝ) := by
      have hPt : ∀ s : Fin N → Bool,
          (mheWilcoxonWPlus s : ℝ) +
            (mheWilcoxonWPlus (Vibe.EmpiricalHumanEEGValidation.eheNegSign s) : ℝ) =
            (mheRankSum N : ℝ) := by
        intro s
        rw [mhe_wPlus_negSign]
        exact_mod_cast mhe_wPlus_add_wMinus s
      rw [Finset.sum_congr rfl fun s _ => hPt s, Finset.sum_const, Finset.card_univ,
        mhe_card_sign_space N, nsmul_eq_mul, mhe_nat_cast_pow2]
    rw [Finset.sum_add_distrib, hShift] at hSumPair
    have hPos : (0 : ℝ) < (2 : ℝ) ^ N := by positivity
    rw [div_eq_iff (ne_of_gt hPos)]
    have hR := mhe_rankSum_cast_real N
    rw [hR] at hSumPair
    have hMul :
        ((2 : ℝ) ^ N) * ((N : ℝ) * ((N : ℝ) + 1) / 2) =
          2 * ((N : ℝ) * ((N : ℝ) + 1) / 4 * ((2 : ℝ) ^ N)) := by ring
    linarith
  · intro N
    refine ⟨mhe_dp_eq_card_filter N, ?_, ?_⟩
    · have hAll := mhe_dp_filter_sum_eq_card N (fun _ => True)
      have hF1 : (Finset.range (mheRankSum N + 1)).filter (fun _ => True) =
          Finset.range (mheRankSum N + 1) := by ext w; simp
      have hF2 : (Finset.univ : Finset (Fin N → Bool)).filter (fun _ => True) = Finset.univ := by
        ext s; simp
      rw [hF1, hF2, Finset.card_univ, mhe_card_sign_space N] at hAll
      exact hAll
    · intro w hw
      rw [mhe_dp_eq_card_filter, mhe_dp_eq_card_filter]
      refine Finset.card_bij (fun (s : Fin N → Bool) _ =>
          Vibe.EmpiricalHumanEEGValidation.eheNegSign s) ?_ ?_ ?_
      · intro s hs
        have hEq : mheWilcoxonWPlus s = mheRankSum N - w := (Finset.mem_filter.mp hs).2
        simp only [Finset.mem_filter, Finset.mem_univ, true_and, mhe_wPlus_negSign]
        have hAdd := mhe_wPlus_add_wMinus s
        omega
      · intro s1 _ s2 _ hEq
        have h := congrArg Vibe.EmpiricalHumanEEGValidation.eheNegSign hEq
        rwa [mhe_negSign_invol, mhe_negSign_invol] at h
      · intro t ht
        have hEq : mheWilcoxonWPlus t = w := (Finset.mem_filter.mp ht).2
        refine ⟨Vibe.EmpiricalHumanEEGValidation.eheNegSign t, ?_, mhe_negSign_invol t⟩
        simp only [Finset.mem_filter, Finset.mem_univ, true_and, mhe_wPlus_negSign]
        have hAdd := mhe_wPlus_add_wMinus t
        omega
  · intro N α hα
    let dev : (Fin N → Bool) → ℝ :=
      fun u => |2 * (mheWilcoxonWPlus u : ℝ) - (mheRankSum N : ℝ)|
    let S : Finset (Fin N → Bool) :=
      Finset.univ.filter (fun u : Fin N → Bool => mheWilcoxonPValDP N (mheWilcoxonWPlus u) ≤ α)
    change (S.card : ℝ) / ((2 : ℝ) ^ N) ≤ α
    have hDenPos : (0 : ℝ) < (2 : ℝ) ^ N := by positivity
    by_cases hNe : S.Nonempty
    · obtain ⟨u0, hu0, hmin⟩ := mhe_finset_exists_min S dev hNe
      have hSub :
          S ⊆ Finset.univ.filter (fun s : Fin N → Bool => dev u0 ≤ dev s) := by
        intro u hu
        simp only [Finset.mem_filter, Finset.mem_univ, true_and]
        exact hmin u hu
      have hExceedEq :
          mheWilcoxonExceedDP N (mheWilcoxonWPlus u0) =
            (Finset.univ.filter (fun s : Fin N → Bool => dev u0 ≤ dev s)).card := by
        unfold mheWilcoxonExceedDP
        exact mhe_dp_filter_sum_eq_card N
          (fun w : ℕ => |2 * (mheWilcoxonWPlus u0 : ℝ) - (mheRankSum N : ℝ)| ≤
            |2 * (w : ℝ) - (mheRankSum N : ℝ)|)
      have hCardLeNat : S.card ≤ mheWilcoxonExceedDP N (mheWilcoxonWPlus u0) := by
        rw [hExceedEq]
        exact Finset.card_le_card hSub
      have hCardLe : (S.card : ℝ) ≤ (mheWilcoxonExceedDP N (mheWilcoxonWPlus u0) : ℝ) := by
        exact_mod_cast hCardLeNat
      have hu0Alpha : mheWilcoxonPValDP N (mheWilcoxonWPlus u0) ≤ α := (Finset.mem_filter.mp hu0).2
      have hDivLe : (S.card : ℝ) / ((2 : ℝ) ^ N) ≤ mheWilcoxonPValDP N (mheWilcoxonWPlus u0) := by
        unfold mheWilcoxonPValDP
        exact div_le_div_of_nonneg_right hCardLe (le_of_lt hDenPos)
      exact le_trans hDivLe hu0Alpha
    · have hCard0 : S.card = 0 := by
        rcases Nat.eq_zero_or_pos S.card with h0 | hPos
        · exact h0
        · exact absurd (Finset.card_pos.mp hPos) hNe
      rw [hCard0, Nat.cast_zero, zero_div]
      exact hα
  · have h19 := mhe_rankSum_mul_two 19
    have h31 := mhe_rankSum_mul_two 31
    omega
  · intro N r s
    unfold mheWeightedWPlus Vibe.EmpiricalHumanEEGValidation.eheNegSign
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    cases s i <;> simp


/-! ## Section 3: Evoked-Potential `K`-Trial SNR Averaging & Baseline/CAR Invariance -/

/-- Exact `K`-trial arithmetic average `(1 / K) ∑_{k < K} y k`. -/
noncomputable def mheTrialAvg {K : ℕ} (y : Fin K → ℝ) : ℝ :=
  (∑ k : Fin K, y k) / (K : ℝ)

/-- Exact variance of a `K`-trial average given pairwise trial noise covariance `cov j k`. -/
noncomputable def mheAvgNoiseVar (K : ℕ) (cov : Fin K → Fin K → ℝ) : ℝ :=
  (∑ j : Fin K, ∑ k : Fin K, cov j k) / ((K : ℝ) ^ 2)

/-- Baseline-corrected evoked potential subtracting the pre-stimulus mean over `Fin B`. -/
noncomputable def mheBaselineCorrect {T B : ℕ} (x : Fin T → ℝ) (base : Fin B → ℝ) (t : Fin T) : ℝ :=
  x t - (∑ b : Fin B, base b) / (B : ℝ)

/-- Unbiased sample covariance estimator `(1 / (T - 1)) ∑_t (x_t - x̄)(y_t - ȳ)`. -/
noncomputable def mheSampleCov {T : ℕ} (x y : Fin T → ℝ) : ℝ :=
  let mx := (∑ t : Fin T, x t) / (T : ℝ)
  let my := (∑ t : Fin T, y t) / (T : ℝ)
  (∑ t : Fin T, (x t - mx) * (y t - my)) / ((T : ℝ) - 1)

/-- Multi-channel Common Average Reference (CAR) projection `x_c(t) - (1 / C) ∑_{j < C} x_j(t)`. -/
noncomputable def mheCAR {C : ℕ} (x : Fin C → ℝ) (c : Fin C) : ℝ :=
  x c - (∑ j : Fin C, x j) / (C : ℝ)

private theorem mhe_avg_add_const {N : ℕ} (hN : 0 < N) (f : Fin N → ℝ) (c : ℝ) :
    (∑ i : Fin N, (f i + c)) / (N : ℝ) = (∑ i : Fin N, f i) / (N : ℝ) + c := by
  have hPos : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hN
  have hNe : (N : ℝ) ≠ 0 := ne_of_gt hPos
  rw [Finset.sum_add_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
  field_simp [hNe]

/-- Headline Theorem 3 (Evoked-Potential `K`-Trial SNR Averaging & Exact Baseline/CAR Invariance):
    1. **Exact Signal Preservation & Uncorrelated Noise Variance Reduction:** For `K > 0`,
       `mheTrialAvg (s + e) = s + mheTrialAvg e`, uncorrelated homoscedastic noise `cov j k = σ^2 δ_{jk}`
       reduces variance to `mheAvgNoiseVar K cov = σ^2 / K`, power SNR scales linearly as
       `s^2 / (σ^2 / K) = K * (s^2 / σ^2)`, and `K_1 < K_2 → σ^2 / K_2 < σ^2 / K_1` strictly.
    2. **Exact DC Baseline-Shift Invariance:** Shifting signal and baseline by ANY constant DC
       offset `c` leaves `mheBaselineCorrect` strictly unchanged, and shifting any channel pair `(x, y)`
       by arbitrary DC offsets `(c_x, c_y)` leaves `mheSampleCov` strictly unchanged.
    3. **Exact Common-Average-Reference (CAR) Mode Cancellation:** Adding ANY common reference
       signal `r` across all `C > 0` channels cancels identically under `mheCAR`. -/
theorem thm_mhe_tep_trial_averaging_snr_and_baseline_invariance :
    (∀ (K : ℕ) (s σ : ℝ) (e : Fin K → ℝ), 0 < K →
      mheTrialAvg (fun k => s + e k) = s + mheTrialAvg e ∧
      mheAvgNoiseVar K (fun j k => if j = k then σ ^ 2 else 0) = σ ^ 2 / (K : ℝ) ∧
      (0 < σ → s ^ 2 / (σ ^ 2 / (K : ℝ)) = (K : ℝ) * (s ^ 2 / σ ^ 2))) ∧
    (∀ (K1 K2 : ℕ) (σ : ℝ), 0 < σ → 0 < K1 → K1 < K2 →
      σ ^ 2 / (K2 : ℝ) < σ ^ 2 / (K1 : ℝ)) ∧
    (∀ (T B : ℕ) (x : Fin T → ℝ) (base : Fin B → ℝ) (c : ℝ) (t : Fin T), 0 < B →
      mheBaselineCorrect (fun i => x i + c) (fun b => base b + c) t =
        mheBaselineCorrect x base t) ∧
    (∀ (T : ℕ) (x y : Fin T → ℝ) (cx cy : ℝ), 0 < T →
      mheSampleCov (fun t => x t + cx) (fun t => y t + cy) = mheSampleCov x y) ∧
    (∀ (C : ℕ) (x : Fin C → ℝ) (r : ℝ) (c : Fin C), 0 < C →
      mheCAR (fun j => x j + r) c = mheCAR x c) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro K s σ e hK
    have hKPos : (0 : ℝ) < (K : ℝ) := Nat.cast_pos.mpr hK
    have hKNe : (K : ℝ) ≠ 0 := ne_of_gt hKPos
    refine ⟨?_, ?_, ?_⟩
    · unfold mheTrialAvg
      have hComm : (∑ k : Fin K, (s + e k)) = ∑ k : Fin K, (e k + s) :=
        Finset.sum_congr rfl fun _ _ => add_comm _ _
      rw [hComm, mhe_avg_add_const hK e s]
      ring
    · unfold mheAvgNoiseVar
      have hInner : ∀ j : Fin K, (∑ k : Fin K, if j = k then σ ^ 2 else 0) = σ ^ 2 := by
        intro j
        rw [Finset.sum_eq_single j]
        · simp only [↓reduceIte]
        · intro k _ hkj
          have hjk : j ≠ k := Ne.symm hkj
          simp only [hjk, ↓reduceIte]
        · intro hj; exact absurd (Finset.mem_univ j) hj
      rw [Finset.sum_congr rfl fun j _ => hInner j, Finset.sum_const, Finset.card_univ,
        Fintype.card_fin, nsmul_eq_mul]
      field_simp [hKNe]
    · intro hσ
      have hσNe : σ ≠ 0 := ne_of_gt hσ
      field_simp [hKNe, hσNe]
  · intro K1 K2 σ hσ hK1 hLt
    have hK1Pos : (0 : ℝ) < (K1 : ℝ) := Nat.cast_pos.mpr hK1
    have hK2Pos : (0 : ℝ) < (K2 : ℝ) := Nat.cast_pos.mpr (lt_trans hK1 hLt)
    have hLtR : (K1 : ℝ) < (K2 : ℝ) := by exact_mod_cast hLt
    have hSqPos : 0 < σ ^ 2 := sq_pos_of_pos hσ
    rw [div_lt_div_iff₀ hK2Pos hK1Pos]
    exact mul_lt_mul_of_pos_left hLtR hSqPos
  · intro T B x base c t hB
    unfold mheBaselineCorrect
    rw [mhe_avg_add_const hB base c]
    ring
  · intro T x y cx cy hT
    unfold mheSampleCov
    dsimp only
    rw [mhe_avg_add_const hT x cx, mhe_avg_add_const hT y cy]
    congr 1
    refine Finset.sum_congr rfl fun t _ => by ring
  · intro C x r c hC
    unfold mheCAR
    rw [mhe_avg_add_const hC x r]
    ring


/-! ## Section 4: Stouffer Weighted `Z` & Inverse-Variance Meta-Analysis Calibration -/

/-- Exact Stouffer weighted `Z`-combination `Z_meta = (∑ w_j Z_j) / √(∑ w_j^2)`. -/
noncomputable def mheStoufferZ {K : ℕ} (w z : Fin K → ℝ) : ℝ :=
  (∑ j : Fin K, w j * z j) / Real.sqrt (∑ j : Fin K, w j ^ 2)

/-- Normalized Stouffer weight `w_j / √(∑ w_i^2)`. -/
noncomputable def mheStoufferNormW {K : ℕ} (w : Fin K → ℝ) (j : Fin K) : ℝ :=
  w j / Real.sqrt (∑ i : Fin K, w i ^ 2)

private theorem mhe_sum_div {K : ℕ} (f : Fin K → ℝ) (d : ℝ) :
    (∑ j : Fin K, f j / d) = (∑ j : Fin K, f j) / d := by
  calc
    (∑ j : Fin K, f j / d)
        = ∑ j : Fin K, f j * d⁻¹ := Finset.sum_congr rfl fun j _ => div_eq_mul_inv (f j) d
    _ = (∑ j : Fin K, f j) * d⁻¹ := (Finset.sum_mul ..).symm
    _ = (∑ j : Fin K, f j) / d := (div_eq_mul_inv _ d).symm

private theorem mhe_cauchy_schwarz_bilinear {K : ℕ} (a b : Fin K → ℝ) :
    (∑ j : Fin K, a j * b j) ^ 2 ≤ (∑ j : Fin K, a j ^ 2) * (∑ j : Fin K, b j ^ 2) := by
  have hNonneg :
      0 ≤ ∑ i : Fin K, ∑ j : Fin K, (a i * b j - a j * b i) ^ 2 :=
    Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => sq_nonneg _
  have hExpand :
      (∑ i : Fin K, ∑ j : Fin K, (a i * b j - a j * b i) ^ 2) =
        (∑ i : Fin K, ∑ j : Fin K, a i ^ 2 * b j ^ 2) -
        (∑ i : Fin K, ∑ j : Fin K, 2 * (a i * b i) * (a j * b j)) +
        (∑ i : Fin K, ∑ j : Fin K, a j ^ 2 * b i ^ 2) := by
    calc
      (∑ i : Fin K, ∑ j : Fin K, (a i * b j - a j * b i) ^ 2)
          = ∑ i : Fin K, ∑ j : Fin K,
              (a i ^ 2 * b j ^ 2 - 2 * (a i * b i) * (a j * b j) + a j ^ 2 * b i ^ 2) := by
            refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => by ring
      _ = ∑ i : Fin K,
            ((∑ j : Fin K, a i ^ 2 * b j ^ 2) -
              (∑ j : Fin K, 2 * (a i * b i) * (a j * b j)) +
              (∑ j : Fin K, a j ^ 2 * b i ^ 2)) := by
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [Finset.sum_add_distrib, Finset.sum_sub_distrib]
      _ = _ := by
            rw [Finset.sum_add_distrib, Finset.sum_sub_distrib]
  have hT1 :
      (∑ i : Fin K, ∑ j : Fin K, a i ^ 2 * b j ^ 2) =
        (∑ i : Fin K, a i ^ 2) * (∑ j : Fin K, b j ^ 2) := by
    calc
      (∑ i : Fin K, ∑ j : Fin K, a i ^ 2 * b j ^ 2)
          = ∑ i : Fin K, a i ^ 2 * (∑ j : Fin K, b j ^ 2) :=
            Finset.sum_congr rfl fun i _ => (Finset.mul_sum ..).symm
      _ = (∑ i : Fin K, a i ^ 2) * (∑ j : Fin K, b j ^ 2) := (Finset.sum_mul ..).symm
  have hT3 :
      (∑ i : Fin K, ∑ j : Fin K, a j ^ 2 * b i ^ 2) =
        (∑ j : Fin K, a j ^ 2) * (∑ i : Fin K, b i ^ 2) := by
    rw [Finset.sum_comm]
    calc
      (∑ j : Fin K, ∑ i : Fin K, a j ^ 2 * b i ^ 2)
          = ∑ j : Fin K, a j ^ 2 * (∑ i : Fin K, b i ^ 2) :=
            Finset.sum_congr rfl fun j _ => (Finset.mul_sum ..).symm
      _ = (∑ j : Fin K, a j ^ 2) * (∑ i : Fin K, b i ^ 2) := (Finset.sum_mul ..).symm
  have hT2 :
      (∑ i : Fin K, ∑ j : Fin K, 2 * (a i * b i) * (a j * b j)) =
        2 * (∑ j : Fin K, a j * b j) ^ 2 := by
    calc
      (∑ i : Fin K, ∑ j : Fin K, 2 * (a i * b i) * (a j * b j))
          = ∑ i : Fin K, (2 * (a i * b i)) * (∑ j : Fin K, a j * b j) :=
            Finset.sum_congr rfl fun i _ => (Finset.mul_sum ..).symm
      _ = (∑ i : Fin K, 2 * (a i * b i)) * (∑ j : Fin K, a j * b j) := (Finset.sum_mul ..).symm
      _ = (2 * ∑ i : Fin K, a i * b i) * (∑ j : Fin K, a j * b j) := by rw [← Finset.mul_sum]
      _ = 2 * (∑ j : Fin K, a j * b j) ^ 2 := by ring
  linarith [hNonneg, hExpand, hT1, hT2, hT3]

/-- Headline Theorem 4 (Stouffer Weighted `Z` & Inverse-Variance Meta-Analysis Calibration):
    1. **Exact Unit Variance & Cauchy-Schwarz Envelope:** Whenever `0 < ∑ w_j^2`, the normalized
       Stouffer weights satisfy `∑ (w_j / √(∑ w^2))^2 = 1`, `Z_meta^2 ≤ ∑ Z_j^2`, and positive
       weight rescaling `w ↦ α w` (`α > 0`) leaves `Z_meta` strictly invariant.
    2. **Unweighted `ℓ¹` Envelope via `Vibe.Base.Spectral.cauchy_schwarz_fin_sq`:** For `K > 0`,
       `(∑ |Z_j|)^2 / K ≤ ∑ Z_j^2`.
    3. **Signal-Proportional Stouffer Optimality:** For any cohort signal strengths `s : Fin K → ℝ`
       with `0 < ∑ s^2` and common effect `μ`, choosing `w = s` achieves the sharp global maximum
       `mheStoufferZ w (μ * s)^2 ≤ mheStoufferZ s (μ * s)^2 = μ^2 * ∑ s_j^2`.
    4. **Exact Inverse-Variance Meta-Estimator Minimum Variance:** Among all unbiased linear
       combinations (`∑ a_j = 1`) of independent estimators with positive variances `v_j > 0`,
       `1 / (∑ 1 / v_j) ≤ ∑ a_j^2 * v_j`, attained identically by the inverse-variance weights
       `a_opt j = (1 / v_j) / (∑ 1 / v_i)`. -/
theorem thm_mhe_stouffer_and_fisher_meta_z_calibration :
    (∀ (K : ℕ) (w z : Fin K → ℝ), 0 < ∑ j : Fin K, w j ^ 2 →
      (∑ j : Fin K, mheStoufferNormW w j ^ 2) = 1 ∧
      mheStoufferZ w z ^ 2 ≤ ∑ j : Fin K, z j ^ 2 ∧
      (∀ α : ℝ, 0 < α → mheStoufferZ (fun j => α * w j) z = mheStoufferZ w z)) ∧
    (∀ (K : ℕ) (z : Fin K → ℝ), 0 < K →
      (∑ j : Fin K, |z j|) ^ 2 / (K : ℝ) ≤ ∑ j : Fin K, z j ^ 2) ∧
    (∀ (K : ℕ) (w s : Fin K → ℝ) (μ : ℝ),
      0 < ∑ j : Fin K, w j ^ 2 → 0 < ∑ j : Fin K, s j ^ 2 →
      mheStoufferZ w (fun j => μ * s j) ^ 2 ≤ mheStoufferZ s (fun j => μ * s j) ^ 2 ∧
      mheStoufferZ s (fun j => μ * s j) ^ 2 = μ ^ 2 * ∑ j : Fin K, s j ^ 2) ∧
    (∀ (K : ℕ) (v a : Fin K → ℝ),
      (∀ j : Fin K, 0 < v j) → 0 < ∑ j : Fin K, 1 / v j → (∑ j : Fin K, a j) = 1 →
      1 / (∑ j : Fin K, 1 / v j) ≤ ∑ j : Fin K, a j ^ 2 * v j ∧
      (let aOpt : Fin K → ℝ := fun j => (1 / v j) / (∑ i : Fin K, 1 / v i)
       (∑ j : Fin K, aOpt j) = 1 ∧
       (∑ j : Fin K, aOpt j ^ 2 * v j) = 1 / (∑ j : Fin K, 1 / v j))) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro K w z hW2
    have hSqrtPos : 0 < Real.sqrt (∑ j : Fin K, w j ^ 2) :=
      Vibe.Base.RealAnalysis.sqrt_pos_of_pos hW2
    have hSq : Real.sqrt (∑ j : Fin K, w j ^ 2) ^ 2 = ∑ j : Fin K, w j ^ 2 :=
      Real.sq_sqrt (le_of_lt hW2)
    refine ⟨?_, ?_, ?_⟩
    · unfold mheStoufferNormW
      have hPt : ∀ j : Fin K,
          (w j / Real.sqrt (∑ i : Fin K, w i ^ 2)) ^ 2 =
            w j ^ 2 / (∑ i : Fin K, w i ^ 2) := by
        intro j
        rw [div_pow, hSq]
      rw [Finset.sum_congr rfl fun j _ => hPt j, mhe_sum_div, div_self (ne_of_gt hW2)]
    · unfold mheStoufferZ
      rw [div_pow, hSq, div_le_iff₀ hW2, mul_comm]
      exact mhe_cauchy_schwarz_bilinear w z
    · intro α hα
      unfold mheStoufferZ
      have hNum : (∑ j : Fin K, (α * w j) * z j) = α * (∑ j : Fin K, w j * z j) := by
        rw [Finset.mul_sum]
        exact Finset.sum_congr rfl fun j _ => by ring
      have hDenSq : (∑ j : Fin K, (α * w j) ^ 2) = α ^ 2 * (∑ j : Fin K, w j ^ 2) := by
        rw [Finset.mul_sum]
        exact Finset.sum_congr rfl fun j _ => by ring
      have hDen :
          Real.sqrt (∑ j : Fin K, (α * w j) ^ 2) = α * Real.sqrt (∑ j : Fin K, w j ^ 2) := by
        rw [hDenSq, Real.sqrt_mul (sq_nonneg α), Real.sqrt_sq (le_of_lt hα)]
      rw [hNum, hDen]
      have hαNe : α ≠ 0 := ne_of_gt hα
      have hSqrtNe : Real.sqrt (∑ j : Fin K, w j ^ 2) ≠ 0 := ne_of_gt hSqrtPos
      field_simp [hαNe, hSqrtNe]
  · intro K z hK
    have hKPos : (0 : ℝ) < (K : ℝ) := Nat.cast_pos.mpr hK
    rw [div_le_iff₀ hKPos, mul_comm]
    exact Vibe.Base.Spectral.cauchy_schwarz_fin_sq z
  · intro K w s μ hW2 hS2
    have hSqW : Real.sqrt (∑ j : Fin K, w j ^ 2) ^ 2 = ∑ j : Fin K, w j ^ 2 :=
      Real.sq_sqrt (le_of_lt hW2)
    have hSqS : Real.sqrt (∑ j : Fin K, s j ^ 2) ^ 2 = ∑ j : Fin K, s j ^ 2 :=
      Real.sq_sqrt (le_of_lt hS2)
    have hOptEq :
        mheStoufferZ s (fun j => μ * s j) ^ 2 = μ ^ 2 * ∑ j : Fin K, s j ^ 2 := by
      unfold mheStoufferZ
      have hNum : (∑ j : Fin K, s j * (μ * s j)) = μ * ∑ j : Fin K, s j ^ 2 := by
        rw [Finset.mul_sum]
        exact Finset.sum_congr rfl fun j _ => by ring
      rw [div_pow, hSqS, hNum, mul_pow]
      have hSNe : (∑ j : Fin K, s j ^ 2) ≠ 0 := ne_of_gt hS2
      field_simp [hSNe]
    refine ⟨?_, hOptEq⟩
    rw [hOptEq]
    unfold mheStoufferZ
    rw [div_pow, hSqW, div_le_iff₀ hW2, mul_comm]
    have hSumZ : (∑ j : Fin K, (μ * s j) ^ 2) = μ ^ 2 * ∑ j : Fin K, s j ^ 2 := by
      rw [Finset.mul_sum]
      exact Finset.sum_congr rfl fun j _ => by ring
    have hCS := mhe_cauchy_schwarz_bilinear w (fun j => μ * s j)
    rw [hSumZ] at hCS
    exact hCS
  · intro K v a hv hPrecPos hSumA
    have hCS := mhe_cauchy_schwarz_bilinear
      (fun j => a j * Real.sqrt (v j))
      (fun j => 1 / Real.sqrt (v j))
    have hProd : (∑ j : Fin K, (a j * Real.sqrt (v j)) * (1 / Real.sqrt (v j))) = 1 := by
      have hPt : ∀ j : Fin K, (a j * Real.sqrt (v j)) * (1 / Real.sqrt (v j)) = a j := by
        intro j
        have hSp : Real.sqrt (v j) ≠ 0 :=
          ne_of_gt (Vibe.Base.RealAnalysis.sqrt_pos_of_pos (hv j))
        field_simp [hSp]
      rw [Finset.sum_congr rfl fun j _ => hPt j, hSumA]
    have hA2V :
        (∑ j : Fin K, (a j * Real.sqrt (v j)) ^ 2) = ∑ j : Fin K, a j ^ 2 * v j := by
      refine Finset.sum_congr rfl fun j _ => ?_
      rw [mul_pow, Real.sq_sqrt (le_of_lt (hv j))]
    have hInvV :
        (∑ j : Fin K, (1 / Real.sqrt (v j)) ^ 2) = ∑ j : Fin K, 1 / v j := by
      refine Finset.sum_congr rfl fun j _ => ?_
      rw [div_pow, one_pow, Real.sq_sqrt (le_of_lt (hv j))]
    rw [hProd, one_pow, hA2V, hInvV] at hCS
    have hLB : 1 / (∑ j : Fin K, 1 / v j) ≤ ∑ j : Fin K, a j ^ 2 * v j :=
      (div_le_iff₀ hPrecPos).mpr (by linarith)
    refine ⟨hLB, ?_⟩
    dsimp only
    have hPrecNe : (∑ i : Fin K, 1 / v i) ≠ 0 := ne_of_gt hPrecPos
    refine ⟨?_, ?_⟩
    · rw [mhe_sum_div, div_self hPrecNe]
    · have hPt : ∀ j : Fin K,
          ((1 / v j) / (∑ i : Fin K, 1 / v i)) ^ 2 * v j =
            (1 / v j) / ((∑ i : Fin K, 1 / v i) ^ 2) := by
        intro j
        have hvNe : v j ≠ 0 := ne_of_gt (hv j)
        field_simp [hvNe, hPrecNe]
      rw [Finset.sum_congr rfl fun j _ => hPt j, mhe_sum_div]
      field_simp [hPrecNe]


/-! ## Section 5: Paired Concordance Bounds (Pearson, Kendall `τ`, Rank-Biserial `r_rb`) -/

/-- Exact sample Pearson correlation `r(x, y)`. -/
noncomputable def mhePearsonR {N : ℕ} (x y : Fin N → ℝ) : ℝ :=
  let mx := (∑ i : Fin N, x i) / (N : ℝ)
  let my := (∑ i : Fin N, y i) / (N : ℝ)
  (∑ i : Fin N, (x i - mx) * (y i - my)) /
    Real.sqrt ((∑ i : Fin N, (x i - mx) ^ 2) * (∑ i : Fin N, (y i - my) ^ 2))

/-- Exact sign difference `sgn(b - a) ∈ {-1, 0, +1}` for Kendall concordance. -/
noncomputable def mheSignDiff (a b : ℝ) : ℝ :=
  if a < b then 1 else if b < a then -1 else 0

/-- Exact Kendall `τ` concordance over all `N (N - 1) / 2` ordered pairs `i < j`. -/
noncomputable def mheKendallTau {N : ℕ} (x y : Fin N → ℝ) : ℝ :=
  (∑ i : Fin N, ∑ j : Fin N,
      if i.val < j.val then mheSignDiff (x i) (x j) * mheSignDiff (y i) (y j) else 0) /
    ((N : ℝ) * ((N : ℝ) - 1) / 2)

/-- Exact rank-biserial correlation `r_rb = (W_+ - W_-) / S_N ∈ [-1, 1]`. -/
noncomputable def mheRankBiserial {N : ℕ} (s : Fin N → Bool) : ℝ :=
  ((mheWilcoxonWPlus s : ℝ) - (mheWilcoxonWMinus s : ℝ)) / (mheRankSum N : ℝ)

private theorem mhe_signDiff_bounds (a b : ℝ) :
    -1 ≤ mheSignDiff a b ∧ mheSignDiff a b ≤ 1 := by
  unfold mheSignDiff
  by_cases h1 : a < b
  · simp only [h1, ↓reduceIte]; constructor <;> norm_num
  · by_cases h2 : b < a
    · simp only [h1, h2, ↓reduceIte]; constructor <;> norm_num
    · simp only [h1, h2, ↓reduceIte]; constructor <;> norm_num

private theorem mhe_signDiff_mul_bounds (a b c d : ℝ) :
    -1 ≤ mheSignDiff a b * mheSignDiff c d ∧ mheSignDiff a b * mheSignDiff c d ≤ 1 := by
  have h1 := mhe_signDiff_bounds a b
  have h2 := mhe_signDiff_bounds c d
  exact ⟨by nlinarith, by nlinarith⟩

private theorem mhe_ordered_pair_count : ∀ N : ℕ,
    (∑ i : Fin N, ∑ j : Fin N, if i.val < j.val then (1 : ℝ) else 0) =
      (N : ℝ) * ((N : ℝ) - 1) / 2
  | 0 => by simp
  | k + 1 => by
      rw [Fin.sum_univ_castSucc]
      have hLastRow :
          (∑ j : Fin (k + 1), if (Fin.last k).val < j.val then (1 : ℝ) else 0) = 0 := by
        refine Finset.sum_eq_zero fun j _ => ?_
        have hNot : ¬ ((Fin.last k).val < j.val) := by
          have hj := j.isLt
          simp only [Fin.val_last]
          omega
        simp only [hNot, ↓reduceIte]
      have hPrevRows :
          (∑ i : Fin k, ∑ j : Fin (k + 1), if i.castSucc.val < j.val then (1 : ℝ) else 0) =
            (∑ i : Fin k, ∑ j : Fin k, if i.val < j.val then (1 : ℝ) else 0) + (k : ℝ) := by
        have hEach : ∀ i : Fin k,
            (∑ j : Fin (k + 1), if i.castSucc.val < j.val then (1 : ℝ) else 0) =
              (∑ j : Fin k, if i.val < j.val then (1 : ℝ) else 0) + 1 := by
          intro i
          rw [Fin.sum_univ_castSucc]
          have hLtLast : i.val < (Fin.last k).val := by
            simp only [Fin.val_last]
            exact i.isLt
          simp only [Fin.val_castSucc, hLtLast, ↓reduceIte]
        rw [Finset.sum_congr rfl fun i _ => hEach i, Finset.sum_add_distrib, Finset.sum_const,
          Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, mul_one]
      rw [hLastRow, add_zero, hPrevRows, mhe_ordered_pair_count k, Nat.cast_succ]
      ring

/-- Headline Theorem 5 (Paired Concordance Bounds: Pearson `r`, `2 × 2` SPD Gram Matrix,
    Kendall `τ`, and Exact Rank-Biserial Effect Size `r_rb`):
    1. **Pearson Correlation Bounds & Mathlib `Matrix.PosDef`:** Whenever `S_xx > 0` and
       `S_yy > 0`, `(mhePearsonR x y)^2 ≤ 1`, `-1 ≤ mhePearsonR x y ≤ 1`, sign negation flips
       `mhePearsonR x (-y) = -mhePearsonR x y`, and whenever `|r| < 1`, the `2 × 2` correlation
       matrix `!![1, r; r, 1]` is genuine Mathlib `Matrix.PosDef` via
       `Vibe.Base.MathlibBridges.posDef_fin2_real_sylvester`.
    2. **Kendall `τ` Bounds:** For every `2 ≤ N` and paired vectors `(x, y)`,
       `-1 ≤ mheKendallTau x y ≤ 1`.
    3. **Exact Rank-Biserial Effect Size Bounds:** For every `0 < N` and sign assignment `s`,
       `-1 ≤ mheRankBiserial s ≤ 1`, `mheRankBiserial (!s) = -mheRankBiserial s`,
       `mheRankBiserial (fun _ => true) = 1`, and `mheRankBiserial (fun _ => false) = -1`. -/
theorem thm_mhe_paired_pci_vs_boundary_concordance_bounds :
    (∀ (N : ℕ) (x y : Fin N → ℝ),
      let mx := (∑ i : Fin N, x i) / (N : ℝ)
      let my := (∑ i : Fin N, y i) / (N : ℝ)
      0 < ∑ i : Fin N, (x i - mx) ^ 2 →
      0 < ∑ i : Fin N, (y i - my) ^ 2 →
      mhePearsonR x y ^ 2 ≤ 1 ∧
      -1 ≤ mhePearsonR x y ∧
      mhePearsonR x y ≤ 1 ∧
      mhePearsonR x (fun i => -y i) = -mhePearsonR x y ∧
      (|mhePearsonR x y| < 1 →
        (!![(1 : ℝ), mhePearsonR x y; mhePearsonR x y, 1] : Matrix (Fin 2) (Fin 2) ℝ).PosDef)) ∧
    (∀ (N : ℕ) (x y : Fin N → ℝ), 2 ≤ N →
      -1 ≤ mheKendallTau x y ∧ mheKendallTau x y ≤ 1) ∧
    (∀ (N : ℕ) (s : Fin N → Bool), 0 < N →
      -1 ≤ mheRankBiserial s ∧
      mheRankBiserial s ≤ 1 ∧
      mheRankBiserial (Vibe.EmpiricalHumanEEGValidation.eheNegSign s) = -mheRankBiserial s ∧
      mheRankBiserial (fun _ : Fin N => true) = 1 ∧
      mheRankBiserial (fun _ : Fin N => false) = -1) := by
  refine ⟨?_, ?_, ?_⟩
  · intro N x y mx my hSxx hSyy
    have hProdPos :
        0 < (∑ i : Fin N, (x i - mx) ^ 2) * (∑ i : Fin N, (y i - my) ^ 2) :=
      mul_pos hSxx hSyy
    have hSqSqrt :
        Real.sqrt ((∑ i : Fin N, (x i - mx) ^ 2) * (∑ i : Fin N, (y i - my) ^ 2)) ^ 2 =
          (∑ i : Fin N, (x i - mx) ^ 2) * (∑ i : Fin N, (y i - my) ^ 2) :=
      Real.sq_sqrt (le_of_lt hProdPos)
    have hR2 : mhePearsonR x y ^ 2 ≤ 1 := by
      unfold mhePearsonR
      dsimp only
      rw [div_pow, hSqSqrt, div_le_one hProdPos]
      exact mhe_cauchy_schwarz_bilinear (fun i => x i - mx) (fun i => y i - my)
    have hLo : -1 ≤ mhePearsonR x y := by nlinarith
    have hHi : mhePearsonR x y ≤ 1 := by nlinarith
    have hNeg : mhePearsonR x (fun i => -y i) = -mhePearsonR x y := by
      unfold mhePearsonR
      dsimp only
      have hMyNeg : (∑ i : Fin N, -y i) / (N : ℝ) = -my := by
        change (∑ i : Fin N, -y i) / (N : ℝ) = -((∑ i : Fin N, y i) / (N : ℝ))
        rw [Finset.sum_neg_distrib, neg_div]
      have hNumNeg :
          (∑ i : Fin N, (x i - mx) * (-y i - -my)) =
            -(∑ i : Fin N, (x i - mx) * (y i - my)) := by
        rw [← Finset.sum_neg_distrib]
        refine Finset.sum_congr rfl fun i _ => by ring
      have hDenEq :
          (∑ i : Fin N, (-y i - -my) ^ 2) = ∑ i : Fin N, (y i - my) ^ 2 :=
        Finset.sum_congr rfl fun i _ => by ring
      change (∑ i : Fin N, (x i - mx) * (-y i - (∑ j : Fin N, -y j) / (N : ℝ))) /
          Real.sqrt ((∑ i : Fin N, (x i - mx) ^ 2) *
            (∑ i : Fin N, (-y i - (∑ j : Fin N, -y j) / (N : ℝ)) ^ 2)) =
        -((∑ i : Fin N, (x i - mx) * (y i - my)) /
          Real.sqrt ((∑ i : Fin N, (x i - mx) ^ 2) * (∑ i : Fin N, (y i - my) ^ 2)))
      rw [hMyNeg, hNumNeg, hDenEq, neg_div]
    refine ⟨hR2, hLo, hHi, hNeg, fun hStrict => ?_⟩
    have hR2Lt : mhePearsonR x y ^ 2 < 1 := by
      have hAbs : |mhePearsonR x y| ^ 2 < 1 ^ 2 := by
        nlinarith [abs_nonneg (mhePearsonR x y), hStrict]
      rwa [sq_abs, one_pow] at hAbs
    refine Vibe.Base.MathlibBridges.posDef_fin2_real_sylvester
      !![(1 : ℝ), mhePearsonR x y; mhePearsonR x y, 1] ?_ ?_ ?_
    · simp
    · simp
    · simp; nlinarith
  · intro N x y hN
    unfold mheKendallTau
    have hN2 : (2 : ℝ) ≤ (N : ℝ) := by exact_mod_cast hN
    have hDenPos : 0 < (N : ℝ) * ((N : ℝ) - 1) / 2 := by nlinarith
    have hCnt := mhe_ordered_pair_count N
    have hUpperSum :
        (∑ i : Fin N, ∑ j : Fin N,
          if i.val < j.val then mheSignDiff (x i) (x j) * mheSignDiff (y i) (y j) else 0) ≤
        (N : ℝ) * ((N : ℝ) - 1) / 2 := by
      rw [← hCnt]
      refine Finset.sum_le_sum fun i _ => Finset.sum_le_sum fun j _ => ?_
      by_cases h : i.val < j.val
      · simp only [h, ↓reduceIte]
        exact (mhe_signDiff_mul_bounds (x i) (x j) (y i) (y j)).2
      · simp only [h, ↓reduceIte]; exact le_refl 0
    have hLowerSum :
        -((N : ℝ) * ((N : ℝ) - 1) / 2) ≤
        (∑ i : Fin N, ∑ j : Fin N,
          if i.val < j.val then mheSignDiff (x i) (x j) * mheSignDiff (y i) (y j) else 0) := by
      have hNegCnt :
          -((N : ℝ) * ((N : ℝ) - 1) / 2) =
            ∑ i : Fin N, ∑ j : Fin N, if i.val < j.val then (-1 : ℝ) else 0 := by
        rw [← hCnt, ← Finset.sum_neg_distrib]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [← Finset.sum_neg_distrib]
        refine Finset.sum_congr rfl fun j _ => ?_
        by_cases h : i.val < j.val
        · simp only [h, ↓reduceIte]
        · simp only [h, ↓reduceIte, neg_zero]
      rw [hNegCnt]
      refine Finset.sum_le_sum fun i _ => Finset.sum_le_sum fun j _ => ?_
      by_cases h : i.val < j.val
      · simp only [h, ↓reduceIte]
        exact (mhe_signDiff_mul_bounds (x i) (x j) (y i) (y j)).1
      · simp only [h, ↓reduceIte]; exact le_refl 0
    exact ⟨(le_div_iff₀ hDenPos).mpr (by linarith), (div_le_iff₀ hDenPos).mpr (by linarith)⟩
  · intro N s hN
    have hSumPosNat : 0 < mheRankSum N := by
      have h2 := mhe_rankSum_mul_two N
      have hProd : 2 ≤ N * (N + 1) := by nlinarith
      omega
    have hSumPos : (0 : ℝ) < (mheRankSum N : ℝ) := Nat.cast_pos.mpr hSumPosNat
    have hSumNe : (mheRankSum N : ℝ) ≠ 0 := ne_of_gt hSumPos
    have hAddR : (mheWilcoxonWPlus s : ℝ) + (mheWilcoxonWMinus s : ℝ) = (mheRankSum N : ℝ) := by
      exact_mod_cast mhe_wPlus_add_wMinus s
    have hWpNN : (0 : ℝ) ≤ (mheWilcoxonWPlus s : ℝ) := Nat.cast_nonneg _
    have hWmNN : (0 : ℝ) ≤ (mheWilcoxonWMinus s : ℝ) := Nat.cast_nonneg _
    have hLo : -1 ≤ mheRankBiserial s := by
      unfold mheRankBiserial
      rw [le_div_iff₀ hSumPos]
      linarith
    have hHi : mheRankBiserial s ≤ 1 := by
      unfold mheRankBiserial
      rw [div_le_iff₀ hSumPos]
      linarith
    have hOdd :
        mheRankBiserial (Vibe.EmpiricalHumanEEGValidation.eheNegSign s) = -mheRankBiserial s := by
      unfold mheRankBiserial
      have h1 := mhe_wPlus_negSign s
      have h2 :
          mheWilcoxonWMinus (Vibe.EmpiricalHumanEEGValidation.eheNegSign s) =
            mheWilcoxonWPlus s := by
        have hA1 := mhe_wPlus_add_wMinus (Vibe.EmpiricalHumanEEGValidation.eheNegSign s)
        have hA2 := mhe_wPlus_add_wMinus s
        rw [h1] at hA1
        omega
      rw [h1, h2]
      ring
    have hAllT : mheRankBiserial (fun _ : Fin N => true) = 1 := by
      unfold mheRankBiserial
      have hP : mheWilcoxonWPlus (fun _ : Fin N => true) = mheRankSum N := by
        unfold mheWilcoxonWPlus mheRankSum
        simp
      have hM : mheWilcoxonWMinus (fun _ : Fin N => true) = 0 := by
        unfold mheWilcoxonWMinus
        simp
      rw [hP, hM, Nat.cast_zero, sub_zero, div_self hSumNe]
    have hAllF : mheRankBiserial (fun _ : Fin N => false) = -1 := by
      unfold mheRankBiserial
      have hP : mheWilcoxonWPlus (fun _ : Fin N => false) = 0 := by
        unfold mheWilcoxonWPlus
        simp
      have hM : mheWilcoxonWMinus (fun _ : Fin N => false) = mheRankSum N := by
        unfold mheWilcoxonWMinus mheRankSum
        simp
      rw [hP, hM, Nat.cast_zero, zero_sub, neg_div, div_self hSumNe]
    exact ⟨hLo, hHi, hOdd, hAllT, hAllF⟩


/-! ## Section 6: Honest Tier-C Epistemic Boundary (Observational TMS-EEG vs Prospective `N = 84` & `AxiomE`) -/

/-- Explicit multi-cohort empirical and ontological domain classification. -/
inductive MheEvidenceDomain
  | observationalTmsPciDs005620
  | observationalPropofolRestDs005620
  | observationalAffectiveMusicDs002721
  | prospectiveSimultaneousTmsValenceN84
  | psychophysicalPostulateAxiomE
  deriving DecidableEq, Repr

/-- Honest indicator: completed open-access observational human EEG or TMS-EEG analysis. -/
def mheObservationalDataAnalyzed : MheEvidenceDomain → Bool
  | .observationalTmsPciDs005620 => true
  | .observationalPropofolRestDs005620 => true
  | .observationalAffectiveMusicDs002721 => true
  | .prospectiveSimultaneousTmsValenceN84 => false
  | .psychophysicalPostulateAxiomE => false

/-- Honest indicator: real human TMS-EEG `PCI_st` analyzed from open-access `ds005620`. -/
def mheObservationalTmsPciAnalyzed : MheEvidenceDomain → Bool
  | .observationalTmsPciDs005620 => true
  | .observationalPropofolRestDs005620 => false
  | .observationalAffectiveMusicDs002721 => false
  | .prospectiveSimultaneousTmsValenceN84 => false
  | .psychophysicalPostulateAxiomE => false

/-- Honest indicator: single-cohort prospective preregistered `N = 84` simultaneous TMS-EEG-plus-
    valence laboratory acquisition remains uncollected (`false` across every domain). -/
def mheProspectiveN84SimultaneousCompleted : MheEvidenceDomain → Bool
  | .observationalTmsPciDs005620 => false
  | .observationalPropofolRestDs005620 => false
  | .observationalAffectiveMusicDs002721 => false
  | .prospectiveSimultaneousTmsValenceN84 => false
  | .psychophysicalPostulateAxiomE => false

/-- Honest kernel-scope indicator: neither observational human EEG cohorts nor `AxiomE` is
    deduced purely inside the formal Lean kernel. -/
def mheDerivedInKernel : MheEvidenceDomain → Bool
  | .observationalTmsPciDs005620 => false
  | .observationalPropofolRestDs005620 => false
  | .observationalAffectiveMusicDs002721 => false
  | .prospectiveSimultaneousTmsValenceN84 => false
  | .psychophysicalPostulateAxiomE => false

/-- Exact subject counts across the three observational open-access cohorts vs prospective `N = 84`. -/
def mheCohortSampleSize : MheEvidenceDomain → ℕ
  | .observationalTmsPciDs005620 => 12
  | .observationalPropofolRestDs005620 => 19
  | .observationalAffectiveMusicDs002721 => 31
  | .prospectiveSimultaneousTmsValenceN84 => 84
  | .psychophysicalPostulateAxiomE => 0

/-- Headline Theorem 6 (Honest Tier-C Observational TMS-EEG `PCI_st` vs Prospective `N = 84`
    Simultaneous Trial & `AxiomE` Boundary):
    1. **Explicit Multi-Cohort Status Separation:** Observational human TMS-EEG `PCI_st`
       (`ds005620`, `N = 12`), full propofol resting EEG (`ds005620`, `N = 19`), and full
       affective music EEG (`ds002721`, `N = 31`) are analyzed observational datasets, while the
       prospective preregistered `N = 84` simultaneous TMS-EEG-plus-valence laboratory trial
       remains uncollected (`false`) with strictly larger target sample size (`12, 19, 31 < 84`),
       and no empirical or psychophysical claim is derived purely in-kernel.
    2. **Direct Bridge to `Vibe.EmpiricalHumanEEGValidation` & `Vibe.QualiaIndependence`:**
       Preserves exact hard-problem independence of third-person EEG/TMS-EEG statistics from
       canonical qualia, calibrated `AxiomE` uniqueness, and three-axis `(E, V, I)` non-reduction. -/
theorem thm_mhe_tier_c_observational_tms_and_prospective_n84_boundary :
    (mheObservationalDataAnalyzed .observationalTmsPciDs005620 = true ∧
     mheObservationalDataAnalyzed .observationalPropofolRestDs005620 = true ∧
     mheObservationalDataAnalyzed .observationalAffectiveMusicDs002721 = true ∧
     mheObservationalDataAnalyzed .prospectiveSimultaneousTmsValenceN84 = false ∧
     mheObservationalDataAnalyzed .psychophysicalPostulateAxiomE = false ∧
     mheObservationalTmsPciAnalyzed .observationalTmsPciDs005620 = true ∧
     (∀ d : MheEvidenceDomain, mheProspectiveN84SimultaneousCompleted d = false) ∧
     (∀ d : MheEvidenceDomain, mheDerivedInKernel d = false)) ∧
    (mheCohortSampleSize .observationalTmsPciDs005620 <
       mheCohortSampleSize .prospectiveSimultaneousTmsValenceN84 ∧
     mheCohortSampleSize .observationalPropofolRestDs005620 <
       mheCohortSampleSize .prospectiveSimultaneousTmsValenceN84 ∧
     mheCohortSampleSize .observationalAffectiveMusicDs002721 <
       mheCohortSampleSize .prospectiveSimultaneousTmsValenceN84) ∧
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
  have hBase := Vibe.EmpiricalHumanEEGValidation.thm_ehe_tier_c_observational_eeg_vs_tms_pci_and_axiome
  refine ⟨?_, ?_, hBase.2.1, hBase.2.2.1, hBase.2.2.2⟩
  · refine ⟨rfl, rfl, rfl, rfl, rfl, rfl, ?_, ?_⟩
    · intro d; cases d <;> rfl
    · intro d; cases d <;> rfl
  · refine ⟨by decide, by decide, by decide⟩

end MultiCohortHumanEEGAndPCI
end Vibe
