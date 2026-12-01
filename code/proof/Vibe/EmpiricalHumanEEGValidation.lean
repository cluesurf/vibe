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
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.PosDef
public import Mathlib.LinearAlgebra.Matrix.SchurComplement
public import Mathlib.Logic.Equiv.Defs
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.MathlibBridges
public import Vibe.Base.RealAnalysis
public import Vibe.Base.Spectral
public import Vibe.EmpiricalValence
public import Vibe.QualiaIndependence

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Empirical Human EEG Statistical, Information-Theoretic, and Parity Validation

Lean `4.35.0` + Mathlib `v4.35.0` formalization reusing `Vibe.Base.RealAnalysis`,
`Vibe.Base.Spectral`, `Vibe.Base.LinearAlgebra`, `Vibe.Base.MathlibBridges`,
`Vibe.EmpiricalValence`, and `Vibe.QualiaIndependence` to establish six machine-checked headline
theorems governing the statistical, covariance-SSA, environmental-margin, and parity structure of
empirical human EEG validation:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Formal Theorems Below; `0 sorry`, `0 native_decide`,
  `0 unsafe`, `0 implemented_by`, `0 open Classical`):**
  1. **`Vibe.EmpiricalHumanEEGValidation.thm_ehe_gaussian_cmi_ssa_nonneg_and_petz`**:
     Block Schur-complement positive-definiteness and determinant factorization
     `det(fromBlocks A B Bᴴ D) = det(A) * det(D - Bᴴ A⁻¹ B)` via
     `Vibe.Base.MathlibBridges.posDef_fromBlocks11`, `2 × 2` real Sylvester `Matrix.PosDef` and
     mutual information nonnegativity, exact `3 × 3` real SPD Sylvester `Matrix.PosDef` and
     Hadamard-Fischer identity `(a b - x^2)(b c - y^2) - b det(Σ) = (b z - x y)^2 ≥ 0` proving
     Gaussian Strong Subadditivity `I_G(A : C | B) ≥ 0` with exact Markov-blanket equality iff
     `b z - x y = 0`, and the scalar rotated-Petz recovery bound
     `0 ≤ 1 - F ≤ 1 - exp(-I_G(A : C | B) / 2) ≤ I_G(A : C | B) / 2`.
  2. **`Vibe.EmpiricalHumanEEGValidation.thm_ehe_autonomous_margin_env_channel_monotone`**:
     Exact block-diagonal peripheral independence (`Σ_{SE} = 0 ⇒ E_ext(S : E) = 0 ∧ M(S) = B_int(S)`),
     nonnegativity `E_ext(S : E) ≥ 0` and strict margin degradation `M(S) < B_int(S)` under
     nontrivial peripheral coupling (`VEOG, HEOG, EMG`), plus strict monotone degradation of the
     autonomous margin `M(ρ)` and graded unity index `u(M(ρ), cap)` in peripheral coupling `ρ`.
  3. **`Vibe.EmpiricalHumanEEGValidation.thm_ehe_two_by_two_arousal_cancellation_exact`**:
     Exact algebraic cancellation of additive arousal confounding `δ_A` and baseline `μ_0` by the
     balanced `2 × 2` valence contrast `Δ_V = ((μ_pH + μ_pL) - (μ_nH + μ_nL)) / 2 = 2 δ_V`,
     exact cancellation of valence `δ_V` by the balanced arousal contrast
     `Δ_A = ((μ_pH + μ_nH) - (μ_pL + μ_nL)) / 2 = 2 δ_A`, zero cross-interaction, invariance under
     arbitrary stratum-matched arousal offsets, and direct bridge to
     `Vibe.EmpiricalValence.thm_ev_factorial_double_dissociation_identifiability`.
  4. **`Vibe.EmpiricalHumanEEGValidation.thm_ehe_sign_flip_permutation_p_value_validity`**:
     Exact finite combinatorics of the exhaustive `2^N`-enumeration two-sided sign-flip permutation
     test (`N = 10 ⇒ 2^10 = 1024` sign vectors, zero PRNG): exact bounds `1 / 2^N ≤ p_perm ≤ 1`,
     exact tight two-sided floor `2 / 2^N ≤ p_perm` for `N ≥ 1` (because both `u` and `-u` tie
     `|T(x, u)|`, giving `2 / 1024 = 1 / 512` minimum two-sided p-value over the `1 / 1024`
     sign-space unit at `N = 10`), exact symmetry under global sign inversion `x ↦ -x`, exact orbit
     invariance under arbitrary sign realization `u ∈ {±1}^N`, exact Cauchy-Schwarz envelope
     `|T(s)|^2 ≤ N ∑ x_i^2`, and strict finite-sample Type-I calibration `P_null(p_perm ≤ α) ≤ α`
     for every `α ≥ 0`.
  5. **`Vibe.EmpiricalHumanEEGValidation.thm_ehe_c_odd_frontal_asymmetry_parity`**:
     Exact left-right electrode swap involution `P_LR : (F3 ↔ F4, F7 ↔ F8, T3 ↔ T4)` proving
     `FAA(P_LR s) = -FAA(s)` and `FT_bg(P_LR s) = -FT_bg(s)` (`IsCOdd`), total log-power
     `ln(P_R) + ln(P_L)` strictly even (`IsCEven`), exact confound cancellation bridged to
     `Vibe.EmpiricalValence.thm_ev_signed_valence_c_odd_confound_cancellation`, exact fixed-point
     neutrality, and exact algebraic orthogonality `∑ total * asym = 0` on `P_LR`-symmetric ensembles.
  6. **`Vibe.EmpiricalHumanEEGValidation.thm_ehe_tier_c_observational_eeg_vs_tms_pci_and_axiome`**:
     Honest Tier-C epistemic boundary linking `Vibe.QualiaIndependence` and `Vibe.EmpiricalValence`,
     separating completed open-access observational human EEG analysis (`ds005620` propofol sedation
     and `ds002721` affective music listening, `clinical_eeg_analyzed = true`) from still-prospective
     `N = 84` interventional TMS-EEG PCI acquisition and the non-mathematical psychophysical bridge
     postulate `AxiomE`.

- **Tier B (Deterministic Pure-Rust Empirical Human EEG Analyzer):**
  `code/compute/physics/empirical-human-eeg-rust/` evaluating SHA-256-provenanced open-access CC0
  human EEG cohorts (`note/data/eeg/ds005620-propofol-cov.json` and
  `note/data/eeg/ds002721-affective-valence.json`) with zero external crates and zero PRNG.
- **Tier C (Explicitly Open Empirical & Metaphysical Boundaries):**
  Prospective interventional `N = 84` TMS-EEG PCI testing (`note/registered-report-valence-pci.md`)
  and the psychophysical bridge postulate `AxiomE`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace EmpiricalHumanEEGValidation

open scoped Matrix

/-! ## Section 1: Gaussian Covariance SSA Nonnegativity, Sylvester `PosDef` & Petz Recovery -/

/-- Real symmetric `2 × 2` covariance matrix `[[a, b], [b, d]]`. -/
def eheCov2 (a d b : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![a, b; b, d]

/-- Exact `2 × 2` Gaussian mutual information `I_G(X : Y) = (1/2) ln((a d) / det Σ)` in nats. -/
noncomputable def eheGaussMI2 (a d b : ℝ) : ℝ :=
  (1 / 2 : ℝ) * Real.log ((a * d) / (eheCov2 a d b).det)

/-- Real symmetric `3 × 3` covariance matrix with variances `(a, b, c)` and off-diagonal
    covariances `x = Σ_{AB}`, `y = Σ_{BC}`, `z = Σ_{AC}`. -/
def eheCov3 (a b c x y z : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  !![a, x, z; x, b, y; z, y, c]

/-- Exact `3 × 3` Gaussian conditional mutual information `I_G(A : C | B)` in nats. -/
noncomputable def eheGaussCMI3 (a b c x y z : ℝ) : ℝ :=
  (1 / 2 : ℝ) * Real.log (((a * b - x ^ 2) * (b * c - y ^ 2)) / (b * (eheCov3 a b c x y z).det))

private theorem ehe_cov2_det (a d b : ℝ) : (eheCov2 a d b).det = a * d - b ^ 2 := by
  rw [Matrix.det_fin_two]
  simp [eheCov2]
  ring

private theorem ehe_cov3_det (a b c x y z : ℝ) :
    (eheCov3 a b c x y z).det =
      a * b * c + 2 * x * y * z - a * y ^ 2 - b * z ^ 2 - c * x ^ 2 := by
  rw [Matrix.det_fin_three]
  simp [eheCov3]
  ring

private theorem ehe_cov3_isHermitian (a b c x y z : ℝ) : (eheCov3 a b c x y z).IsHermitian := by
  ext i j
  rw [Matrix.conjTranspose_apply, star_trivial]
  fin_cases i <;> fin_cases j <;> simp [eheCov3]

private theorem ehe_petz_scalar_bound (I_cmi F : ℝ)
    (hI : 0 ≤ I_cmi) (hF0 : 0 ≤ F) (hF1 : F ≤ 1) (hPetz : Real.exp (-I_cmi / 2) ≤ F) :
    0 ≤ 1 - F ∧
    1 - F ≤ 1 ∧
    0 ≤ 1 - Real.exp (-I_cmi / 2) ∧
    1 - F ≤ 1 - Real.exp (-I_cmi / 2) ∧
    1 - Real.exp (-I_cmi / 2) ≤ I_cmi / 2 ∧
    (I_cmi = 0 → F = 1) := by
  have hExpLe1 : Real.exp (-I_cmi / 2) ≤ 1 := by
    rw [← Real.exp_zero]
    exact Vibe.Base.RealAnalysis.exp_le_exp (by linarith)
  have hLin : -I_cmi / 2 + 1 ≤ Real.exp (-I_cmi / 2) := Real.add_one_le_exp (-I_cmi / 2)
  refine ⟨by linarith, by linarith, by linarith, by linarith, by linarith, ?_⟩
  intro hZero
  rw [hZero] at hPetz
  have hArg : (-(0 : ℝ) / 2) = 0 := by norm_num
  rw [hArg, Real.exp_zero] at hPetz
  linarith

/-- Headline Theorem 1 (Gaussian Covariance SSA Nonnegativity, Sylvester `Matrix.PosDef` &
    Rotated-Petz Recovery Bound):
    1. **General `2 × 2` Block SPD Covariance Schur Factorization:** For arbitrary finite block
       dimensions `m, n`, if `A : Matrix m m ℝ` and Schur complement `D - Bᴴ A⁻¹ B` are `PosDef`,
       then `fromBlocks A B Bᴴ D` is `Matrix.PosDef` (`Vibe.Base.MathlibBridges.posDef_fromBlocks11`)
       and `det(fromBlocks A B Bᴴ D) = det(A) * det(D - Bᴴ A⁻¹ B)`.
    2. **Exact `2 × 2` Real Sylvester `Matrix.PosDef` & Mutual Information Nonnegativity:**
       Whenever `0 < a` and `0 < a d - b^2`, `eheCov2 a d b` is `Matrix.PosDef`,
       `det(Σ) ≤ a d`, `0 ≤ I_G(X : Y)`, and `I_G(X : Y) = 0 ↔ b = 0`.
    3. **Exact `3 × 3` Real SPD Sylvester `Matrix.PosDef` & Gaussian SSA:**
       `(a b - x^2)(b c - y^2) - b det(Σ) = (b z - x y)^2 ≥ 0`; under the three Sylvester
       positivity conditions (`0 < a`, `0 < a b - x^2`, `0 < det Σ`, plus `0 < b`, `0 < b c - y^2`),
       `eheCov3 a b c x y z` is genuine Mathlib `Matrix.PosDef`, `b * det(Σ) ≤ (a b - x^2)(b c - y^2)`,
       `0 ≤ I_G(A : C | B)`, and `I_G(A : C | B) = 0 ↔ b z - x y = 0`.
    4. **Rotated-Petz Recovery Bound:** For every root fidelity `F ∈ [0, 1]` obeying
       `exp(-I_G(A : C | B) / 2) ≤ F`, `0 ≤ 1 - F ≤ 1 - exp(-I_G(A : C | B) / 2) ≤ I_G(A : C | B) / 2`,
       and exact conditional independence (`b z - x y = 0`) forces `F = 1`. -/
theorem thm_ehe_gaussian_cmi_ssa_nonneg_and_petz :
    (∀ {m n : Type*} [Fintype m] [DecidableEq m] [Fintype n] [DecidableEq n]
      (A : Matrix m m ℝ) (B : Matrix m n ℝ) (D : Matrix n n ℝ),
      A.PosDef → (D - Bᴴ * A⁻¹ * B).PosDef →
      (Matrix.fromBlocks A B Bᴴ D).PosDef ∧
      (Matrix.fromBlocks A B Bᴴ D).det = A.det * (D - Bᴴ * A⁻¹ * B).det) ∧
    (∀ a d b : ℝ, 0 < a → 0 < a * d - b ^ 2 →
      (eheCov2 a d b).PosDef ∧
      0 < (eheCov2 a d b).det ∧
      (eheCov2 a d b).det ≤ a * d ∧
      0 ≤ eheGaussMI2 a d b ∧
      (eheGaussMI2 a d b = 0 ↔ b = 0)) ∧
    (∀ a b c x y z : ℝ,
      (a * b - x ^ 2) * (b * c - y ^ 2) - b * (eheCov3 a b c x y z).det = (b * z - x * y) ^ 2 ∧
      (0 < a → 0 < b → 0 < a * b - x ^ 2 → 0 < b * c - y ^ 2 → 0 < (eheCov3 a b c x y z).det →
        (eheCov3 a b c x y z).PosDef ∧
        b * (eheCov3 a b c x y z).det ≤ (a * b - x ^ 2) * (b * c - y ^ 2) ∧
        0 ≤ eheGaussCMI3 a b c x y z ∧
        (eheGaussCMI3 a b c x y z = 0 ↔ b * z - x * y = 0) ∧
        (∀ F : ℝ, 0 ≤ F → F ≤ 1 → Real.exp (-eheGaussCMI3 a b c x y z / 2) ≤ F →
          0 ≤ 1 - F ∧
          1 - F ≤ 1 - Real.exp (-eheGaussCMI3 a b c x y z / 2) ∧
          1 - Real.exp (-eheGaussCMI3 a b c x y z / 2) ≤ eheGaussCMI3 a b c x y z / 2 ∧
          (b * z - x * y = 0 → F = 1)))) := by
  refine ⟨?_, ?_, ?_⟩
  · intro m n _ _ _ _ A B D hA hS
    refine ⟨Vibe.Base.MathlibBridges.posDef_fromBlocks11 B D hA hS, ?_⟩
    let _ : Invertible A := hA.isUnit.invertible
    rw [Matrix.det_fromBlocks₁₁, Matrix.invOf_eq_nonsing_inv]
  · intro a d b ha hdet
    have hPD : (eheCov2 a d b).PosDef := by
      refine Vibe.Base.MathlibBridges.posDef_fin2_real_sylvester (eheCov2 a d b) ?_ ?_ ?_
      · simp [eheCov2]
      · simp [eheCov2]; exact ha
      · simp [eheCov2]; nlinarith
    have hDetEq : (eheCov2 a d b).det = a * d - b ^ 2 := ehe_cov2_det a d b
    have hDetPos : 0 < (eheCov2 a d b).det := by rw [hDetEq]; exact hdet
    have hDetLe : (eheCov2 a d b).det ≤ a * d := by rw [hDetEq]; nlinarith [sq_nonneg b]
    have hRatioGe1 : 1 ≤ (a * d) / (eheCov2 a d b).det := by
      rw [le_div_iff₀ hDetPos]
      linarith
    have hMI0 : 0 ≤ eheGaussMI2 a d b := by
      unfold eheGaussMI2
      linarith [Real.log_nonneg hRatioGe1]
    refine ⟨hPD, hDetPos, hDetLe, hMI0, ?_⟩
    constructor
    · intro hZero
      by_contra hbNe
      have hbSqPos : 0 < b ^ 2 := sq_pos_of_ne_zero hbNe
      have hRatioGt1 : 1 < (a * d) / (eheCov2 a d b).det := by
        rw [lt_div_iff₀ hDetPos, hDetEq]
        linarith
      have hLogPos : 0 < Real.log ((a * d) / (eheCov2 a d b).det) := Real.log_pos hRatioGt1
      unfold eheGaussMI2 at hZero
      linarith
    · intro hb0
      unfold eheGaussMI2
      have hNum : a * d = (eheCov2 a d b).det := by rw [hDetEq, hb0]; ring
      rw [hNum, div_self (ne_of_gt hDetPos), Real.log_one, mul_zero]
  · intro a b c x y z
    have hId :
        (a * b - x ^ 2) * (b * c - y ^ 2) - b * (eheCov3 a b c x y z).det = (b * z - x * y) ^ 2 := by
      rw [ehe_cov3_det]
      ring
    refine ⟨hId, fun ha hb hAB _hBC hDet => ?_⟩
    have hPD : (eheCov3 a b c x y z).PosDef := by
      refine Vibe.Base.MathlibBridges.posDef_fin3_sylvester (eheCov3 a b c x y z)
        (ehe_cov3_isHermitian a b c x y z) ?_ ?_ hDet
      · simp [eheCov3]; exact ha
      · simp [eheCov3]; nlinarith
    have hDenPos : 0 < b * (eheCov3 a b c x y z).det := mul_pos hb hDet
    have hProdLe : b * (eheCov3 a b c x y z).det ≤ (a * b - x ^ 2) * (b * c - y ^ 2) := by
      linarith [sq_nonneg (b * z - x * y)]
    have hRatioGe1 :
        1 ≤ ((a * b - x ^ 2) * (b * c - y ^ 2)) / (b * (eheCov3 a b c x y z).det) := by
      rw [le_div_iff₀ hDenPos]
      linarith
    have hCmi0 : 0 ≤ eheGaussCMI3 a b c x y z := by
      unfold eheGaussCMI3
      linarith [Real.log_nonneg hRatioGe1]
    have hIff : eheGaussCMI3 a b c x y z = 0 ↔ b * z - x * y = 0 := by
      constructor
      · intro hZero
        by_contra hNe
        have hSqPos : 0 < (b * z - x * y) ^ 2 := sq_pos_of_ne_zero hNe
        have hRatioGt1 :
            1 < ((a * b - x ^ 2) * (b * c - y ^ 2)) / (b * (eheCov3 a b c x y z).det) := by
          rw [lt_div_iff₀ hDenPos]
          linarith
        have hLogPos :
            0 < Real.log (((a * b - x ^ 2) * (b * c - y ^ 2)) / (b * (eheCov3 a b c x y z).det)) :=
          Real.log_pos hRatioGt1
        unfold eheGaussCMI3 at hZero
        linarith
      · intro hMark
        unfold eheGaussCMI3
        have hNumEq : (a * b - x ^ 2) * (b * c - y ^ 2) = b * (eheCov3 a b c x y z).det := by
          rw [hMark] at hId
          linarith
        rw [hNumEq, div_self (ne_of_gt hDenPos), Real.log_one, mul_zero]
    refine ⟨hPD, hProdLe, hCmi0, hIff, fun F hF0 hF1 hPetz => ?_⟩
    have hP := ehe_petz_scalar_bound (eheGaussCMI3 a b c x y z) F hCmi0 hF0 hF1 hPetz
    exact ⟨hP.1, hP.2.2.2.1, hP.2.2.2.2.1, fun hMark => hP.2.2.2.2.2 (hIff.mpr hMark)⟩


/-! ## Section 2: Autonomous Margin & Peripheral Environment Channel Monotonicity -/

/-- Block Gaussian exterior mutual information `E_ext(S : E) = (1/2) ln((det Σ_S det Σ_E) / det Σ_{SE})`. -/
noncomputable def eheBlockExtMI (detS detE detSE : ℝ) : ℝ :=
  (1 / 2 : ℝ) * Real.log ((detS * detE) / detSE)

/-- Autonomous boundary margin `M(S) = B_int(S) - E_ext(S : E)`. -/
def eheMargin (bInt eExt : ℝ) : ℝ :=
  bInt - eExt

/-- Capacity-normalized graded unity index `u(M, cap) = max(0, min(1, M / cap))`. -/
noncomputable def eheGradedUnity (bInt eExt cap : ℝ) : ℝ :=
  max 0 (min 1 ((bInt - eExt) / cap))

/-- Exact exterior leakage `E_ext(ρ) = -(1/2) ln(1 - ρ^2)` for normalized scalp-peripheral
    coupling `ρ ∈ (-1, 1)`. -/
noncomputable def eheCoupledEnvMI (rho : ℝ) : ℝ :=
  -(1 / 2 : ℝ) * Real.log (1 - rho ^ 2)

/-- Headline Theorem 2 (Autonomous Boundary Margin & Peripheral Environment Channel Monotonicity):
    1. **Block-Diagonal Independent Peripheral Noise (`Σ_{SE} = 0`) & Block Schur-Complement
       Fischer Bound:** For arbitrary block dimensions `m, n` and SPD blocks `Σ_S`, `Σ_E`
       (`0 < det Σ_S`, `0 < det Σ_E`), zero scalp-peripheral cross-covariance forces
       `det(fromBlocks Σ_S 0 0 Σ_E) = det Σ_S * det Σ_E`, hence `E_ext(S : E) = 0` and exact margin
       preservation `M(S) = B_int(S)`. For any coupled block `B` whose Schur complement satisfies
       `0 < det(Σ_E - Bᴴ Σ_S⁻¹ B) ≤ det Σ_E`, block factorization yields Fischer's inequality
       `det(fromBlocks Σ_S B Bᴴ Σ_E) ≤ det Σ_S * det Σ_E`, `0 ≤ E_ext(S : E)`, and `M(S) ≤ B_int(S)`.
    2. **Explicit `2 × 2` SPD Fischer Inequality & General Block Coupling Degradation:** For any
       `2 × 2` real SPD covariance `eheCov2 a d b` (`0 < a`, `0 < d`, `0 < a d - b^2`),
       `det(eheCov2 a d b) ≤ a * d` directly proves `0 ≤ E_ext` and strict margin degradation
       `M(S) < B_int(S)` whenever `b ≠ 0`, matching the general scalar block bound whenever
       `0 < det Σ_{SE} ≤ det Σ_S * det Σ_E`.
    3. **Strict Monotonicity in Peripheral Coupling Strength `ρ`:** For `0 ≤ B_int`, `0 < cap`,
       and `0 ≤ ρ_1 < ρ_2 < 1`, `E_ext(0) = 0`, `M(0) = B_int`, `0 ≤ E_ext(ρ_1) < E_ext(ρ_2)`,
       `M(ρ_2) < M(ρ_1)` (fuller peripheral coupling strictly degrades the autonomous margin),
       and `0 < eheGradedUnity B_int (E_ext ρ) cap ↔ E_ext ρ < B_int`. -/
theorem thm_ehe_autonomous_margin_env_channel_monotone :
    (∀ {m n : Type*} [Fintype m] [DecidableEq m] [Fintype n] [DecidableEq n]
      (S_mat : Matrix m m ℝ) (E_mat : Matrix n n ℝ) (bInt : ℝ),
      0 ≤ bInt → 0 < S_mat.det → 0 < E_mat.det →
      (Matrix.fromBlocks S_mat (0 : Matrix m n ℝ) (0 : Matrix n m ℝ) E_mat).det =
        S_mat.det * E_mat.det ∧
      eheBlockExtMI S_mat.det E_mat.det
        (Matrix.fromBlocks S_mat (0 : Matrix m n ℝ) (0 : Matrix n m ℝ) E_mat).det = 0 ∧
      eheMargin bInt (eheBlockExtMI S_mat.det E_mat.det
        (Matrix.fromBlocks S_mat (0 : Matrix m n ℝ) (0 : Matrix n m ℝ) E_mat).det) = bInt ∧
      (∀ (B : Matrix m n ℝ), S_mat.PosDef →
        0 < (E_mat - Bᴴ * S_mat⁻¹ * B).det →
        (E_mat - Bᴴ * S_mat⁻¹ * B).det ≤ E_mat.det →
        (Matrix.fromBlocks S_mat B Bᴴ E_mat).det =
          S_mat.det * (E_mat - Bᴴ * S_mat⁻¹ * B).det ∧
        (Matrix.fromBlocks S_mat B Bᴴ E_mat).det ≤ S_mat.det * E_mat.det ∧
        0 ≤ eheBlockExtMI S_mat.det E_mat.det (Matrix.fromBlocks S_mat B Bᴴ E_mat).det ∧
        eheMargin bInt
          (eheBlockExtMI S_mat.det E_mat.det (Matrix.fromBlocks S_mat B Bᴴ E_mat).det) ≤ bInt)) ∧
    ((∀ a d b bInt : ℝ, 0 < a → 0 < d → 0 < a * d - b ^ 2 →
        (eheCov2 a d b).PosDef ∧
        (eheCov2 a d b).det ≤ a * d ∧
        0 ≤ eheBlockExtMI a d (eheCov2 a d b).det ∧
        (b ≠ 0 →
          0 < eheBlockExtMI a d (eheCov2 a d b).det ∧
          eheMargin bInt (eheBlockExtMI a d (eheCov2 a d b).det) < bInt)) ∧
     (∀ detS detE detSE bInt : ℝ,
        0 ≤ bInt → 0 < detS → 0 < detE → 0 < detSE → detSE ≤ detS * detE →
        0 ≤ eheBlockExtMI detS detE detSE ∧
        eheMargin bInt (eheBlockExtMI detS detE detSE) ≤ bInt ∧
        (detSE < detS * detE →
          0 < eheBlockExtMI detS detE detSE ∧
          eheMargin bInt (eheBlockExtMI detS detE detSE) < bInt))) ∧
    (∀ bInt cap : ℝ, 0 ≤ bInt → 0 < cap →
      eheCoupledEnvMI 0 = 0 ∧
      eheMargin bInt (eheCoupledEnvMI 0) = bInt ∧
      (∀ rho1 rho2 : ℝ, 0 ≤ rho1 → rho1 < rho2 → rho2 < 1 →
        0 ≤ eheCoupledEnvMI rho1 ∧
        eheCoupledEnvMI rho1 < eheCoupledEnvMI rho2 ∧
        eheMargin bInt (eheCoupledEnvMI rho2) < eheMargin bInt (eheCoupledEnvMI rho1)) ∧
      (∀ eExt : ℝ,
        0 ≤ eheGradedUnity bInt eExt cap ∧
        eheGradedUnity bInt eExt cap ≤ 1 ∧
        (0 < eheGradedUnity bInt eExt cap ↔ eExt < bInt))) := by
  refine ⟨?_, ?_, ?_⟩
  · intro m n _ _ _ _ S_mat E_mat bInt _hb hS hE
    have hDet :
        (Matrix.fromBlocks S_mat (0 : Matrix m n ℝ) (0 : Matrix n m ℝ) E_mat).det =
          S_mat.det * E_mat.det :=
      Matrix.det_fromBlocks_zero₁₂ S_mat (0 : Matrix n m ℝ) E_mat
    have hProdPos : 0 < S_mat.det * E_mat.det := mul_pos hS hE
    have hExt0 :
        eheBlockExtMI S_mat.det E_mat.det
          (Matrix.fromBlocks S_mat (0 : Matrix m n ℝ) (0 : Matrix n m ℝ) E_mat).det = 0 := by
      unfold eheBlockExtMI
      rw [hDet, div_self (ne_of_gt hProdPos), Real.log_one, mul_zero]
    refine ⟨hDet, hExt0, by unfold eheMargin; rw [hExt0]; ring, ?_⟩
    intro B hSPos hSchurPos hSchurLe
    let _ : Invertible S_mat := hSPos.isUnit.invertible
    have hBlockDet :
        (Matrix.fromBlocks S_mat B Bᴴ E_mat).det = S_mat.det * (E_mat - Bᴴ * S_mat⁻¹ * B).det := by
      rw [Matrix.det_fromBlocks₁₁, Matrix.invOf_eq_nonsing_inv]
    have hBlockPos : 0 < (Matrix.fromBlocks S_mat B Bᴴ E_mat).det := by
      rw [hBlockDet]
      exact mul_pos hS hSchurPos
    have hFischer : (Matrix.fromBlocks S_mat B Bᴴ E_mat).det ≤ S_mat.det * E_mat.det := by
      rw [hBlockDet]
      exact mul_le_mul_of_nonneg_left hSchurLe (le_of_lt hS)
    have hRatioGe1 :
        1 ≤ (S_mat.det * E_mat.det) / (Matrix.fromBlocks S_mat B Bᴴ E_mat).det :=
      (le_div_iff₀ hBlockPos).mpr (by linarith)
    have hExtNonneg :
        0 ≤ eheBlockExtMI S_mat.det E_mat.det (Matrix.fromBlocks S_mat B Bᴴ E_mat).det := by
      unfold eheBlockExtMI
      linarith [Real.log_nonneg hRatioGe1]
    exact ⟨hBlockDet, hFischer, hExtNonneg, by unfold eheMargin; linarith⟩
  · constructor
    · intro a d b bInt ha _hd hdet
      have hPD : (eheCov2 a d b).PosDef := by
        refine Vibe.Base.MathlibBridges.posDef_fin2_real_sylvester (eheCov2 a d b) ?_ ?_ ?_
        · simp [eheCov2]
        · simp [eheCov2]; exact ha
        · simp [eheCov2]; nlinarith
      have hDetEq : (eheCov2 a d b).det = a * d - b ^ 2 := ehe_cov2_det a d b
      have hDetPos : 0 < (eheCov2 a d b).det := by rw [hDetEq]; exact hdet
      have hFischer2 : (eheCov2 a d b).det ≤ a * d := by rw [hDetEq]; nlinarith [sq_nonneg b]
      have hRatioGe1 : 1 ≤ (a * d) / (eheCov2 a d b).det := (le_div_iff₀ hDetPos).mpr (by linarith)
      have hExt0 : 0 ≤ eheBlockExtMI a d (eheCov2 a d b).det := by
        unfold eheBlockExtMI
        linarith [Real.log_nonneg hRatioGe1]
      refine ⟨hPD, hFischer2, hExt0, fun hbNe => ?_⟩
      have hbSqPos : 0 < b ^ 2 := sq_pos_of_ne_zero hbNe
      have hRatioGt1 : 1 < (a * d) / (eheCov2 a d b).det := by
        rw [lt_div_iff₀ hDetPos, hDetEq]
        linarith
      have hExtPos : 0 < eheBlockExtMI a d (eheCov2 a d b).det := by
        unfold eheBlockExtMI
        linarith [Real.log_pos hRatioGt1]
      exact ⟨hExtPos, by unfold eheMargin; linarith⟩
    · intro detS detE detSE bInt _hb _hS _hE hSE hLe
      have hRatioGe1 : 1 ≤ (detS * detE) / detSE := (le_div_iff₀ hSE).mpr (by linarith)
      have hExt0 : 0 ≤ eheBlockExtMI detS detE detSE := by
        unfold eheBlockExtMI
        linarith [Real.log_nonneg hRatioGe1]
      refine ⟨hExt0, by unfold eheMargin; linarith, fun hLt => ?_⟩
      have hRatioGt1 : 1 < (detS * detE) / detSE := (lt_div_iff₀ hSE).mpr (by linarith)
      have hExtPos : 0 < eheBlockExtMI detS detE detSE := by
        unfold eheBlockExtMI
        linarith [Real.log_pos hRatioGt1]
      exact ⟨hExtPos, by unfold eheMargin; linarith⟩
  · intro bInt cap _hb hCap
    have h0 : eheCoupledEnvMI 0 = 0 := by
      unfold eheCoupledEnvMI
      have h1 : (1 : ℝ) - (0 : ℝ) ^ 2 = 1 := by norm_num
      rw [h1, Real.log_one, mul_zero]
    refine ⟨h0, by unfold eheMargin; rw [h0]; ring, ?_, ?_⟩
    · intro rho1 rho2 h01 h12 h21
      have hSqLt : rho1 ^ 2 < rho2 ^ 2 := by nlinarith
      have h2Pos : 0 < 1 - rho2 ^ 2 := by nlinarith
      have h1Le1 : 1 - rho1 ^ 2 ≤ 1 := by nlinarith [sq_nonneg rho1]
      have h1Pos : 0 < 1 - rho1 ^ 2 := by linarith
      have hLog1Le0 : Real.log (1 - rho1 ^ 2) ≤ 0 := by
        rw [← Real.log_one]
        exact Vibe.Base.RealAnalysis.log_le_log_of_pos h1Pos h1Le1
      have hLogLt : Real.log (1 - rho2 ^ 2) < Real.log (1 - rho1 ^ 2) :=
        Vibe.Base.RealAnalysis.log_lt_log_of_pos h2Pos (by linarith)
      unfold eheCoupledEnvMI eheMargin
      exact ⟨by linarith, by linarith, by linarith⟩
    · intro eExt
      unfold eheGradedUnity
      refine ⟨le_max_left 0 _, max_le (by norm_num) (min_le_left 1 _), ?_⟩
      constructor
      · intro hPos
        have hMinPos : 0 < min 1 ((bInt - eExt) / cap) := by
          by_contra hNot
          have hLe : min 1 ((bInt - eExt) / cap) ≤ 0 := not_lt.mp hNot
          have hMaxLe : max 0 (min 1 ((bInt - eExt) / cap)) ≤ 0 := max_le (le_refl 0) hLe
          linarith
        have hDivPos : 0 < (bInt - eExt) / cap := lt_of_lt_of_le hMinPos (min_le_right _ _)
        have hSubPos : 0 < bInt - eExt := by
          have hMul := mul_pos hDivPos hCap
          rwa [div_mul_cancel₀ _ (ne_of_gt hCap)] at hMul
        linarith
      · intro hLt
        have hDivPos : 0 < (bInt - eExt) / cap := div_pos (by linarith) hCap
        have hMinPos : 0 < min 1 ((bInt - eExt) / cap) := lt_min (by norm_num) hDivPos
        exact lt_of_lt_of_le hMinPos (le_max_right _ _)


/-! ## Section 3: Exact `2 × 2` Valence-by-Arousal Confound Cancellation -/

/-- Balanced `2 × 2` valence main-effect contrast `Δ_V = ((μ_pH + μ_pL) - (μ_nH + μ_nL)) / 2`. -/
noncomputable def eheValenceContrast (mu_pH mu_pL mu_nH mu_nL : ℝ) : ℝ :=
  ((mu_pH + mu_pL) - (mu_nH + mu_nL)) / 2

/-- Balanced `2 × 2` arousal main-effect contrast `Δ_A = ((μ_pH + μ_nH) - (μ_pL + μ_nL)) / 2`. -/
noncomputable def eheArousalContrast (mu_pH mu_pL mu_nH mu_nL : ℝ) : ℝ :=
  ((mu_pH + mu_nH) - (mu_pL + mu_nL)) / 2

/-- `2 × 2` valence-by-arousal interaction contrast `(μ_pH - μ_nH) - (μ_pL - μ_nL)`. -/
def eheInteractionContrast (mu_pH mu_pL mu_nH mu_nL : ℝ) : ℝ :=
  (mu_pH - mu_nH) - (mu_pL - mu_nL)

/-- Additive `2 × 2` cell mean model `μ_{v, a} = μ_0 + v * δ_V + a * δ_A`. -/
def eheAdditiveCell (mu_0 delta_V delta_A v a : ℝ) : ℝ :=
  mu_0 + v * delta_V + a * delta_A

/-- Headline Theorem 3 (Exact `2 × 2` Valence-by-Arousal Confound Cancellation):
    1. **Symmetric `{+1, -1} × {+1, -1}` Cancellation:** For ANY baseline `μ_0`, valence slope
       `δ_V`, and arbitrarily large arousal confound `δ_A`, `Δ_V = 2 δ_V` (exact annihilation of
       `δ_A` and `μ_0`), `Δ_A = 2 δ_A` (exact annihilation of `δ_V` and `μ_0`), and zero
       cross-interaction.
    2. **General Asymmetric Level Scaling:** For arbitrary valence levels `(v_pos, v_neg)` and
       arousal levels `(a_hi, a_lo)`, `Δ_V = (v_pos - v_neg) * δ_V` and `Δ_A = (a_hi - a_lo) * δ_A`.
    3. **Non-Parametric Stratum-Offset Invariance:** Adding ANY arbitrary arousal-stratum shifts
       `(c_H, c_L)` to ANY empirical cell means `(μ_pH, μ_pL, μ_nH, μ_nL)` leaves `Δ_V` and the
       interaction contrast strictly invariant, while shifting `Δ_A` by exactly `c_H - c_L`.
    4. **Direct Bridge to `Vibe.EmpiricalValence`:** Connects directly to the `2 × 2` double-
       dissociation Jacobian identifiability theorem
       `Vibe.EmpiricalValence.thm_ev_factorial_double_dissociation_identifiability`. -/
theorem thm_ehe_two_by_two_arousal_cancellation_exact :
    (∀ mu_0 delta_V delta_A : ℝ,
      let mu_pH := eheAdditiveCell mu_0 delta_V delta_A 1 1
      let mu_pL := eheAdditiveCell mu_0 delta_V delta_A 1 (-1)
      let mu_nH := eheAdditiveCell mu_0 delta_V delta_A (-1) 1
      let mu_nL := eheAdditiveCell mu_0 delta_V delta_A (-1) (-1)
      eheValenceContrast mu_pH mu_pL mu_nH mu_nL = 2 * delta_V ∧
      eheArousalContrast mu_pH mu_pL mu_nH mu_nL = 2 * delta_A ∧
      eheInteractionContrast mu_pH mu_pL mu_nH mu_nL = 0) ∧
    (∀ mu_0 delta_V delta_A v_pos v_neg a_hi a_lo : ℝ,
      let mu_pH := eheAdditiveCell mu_0 delta_V delta_A v_pos a_hi
      let mu_pL := eheAdditiveCell mu_0 delta_V delta_A v_pos a_lo
      let mu_nH := eheAdditiveCell mu_0 delta_V delta_A v_neg a_hi
      let mu_nL := eheAdditiveCell mu_0 delta_V delta_A v_neg a_lo
      eheValenceContrast mu_pH mu_pL mu_nH mu_nL = (v_pos - v_neg) * delta_V ∧
      eheArousalContrast mu_pH mu_pL mu_nH mu_nL = (a_hi - a_lo) * delta_A ∧
      eheInteractionContrast mu_pH mu_pL mu_nH mu_nL = 0) ∧
    (∀ mu_pH mu_pL mu_nH mu_nL c_H c_L : ℝ,
      eheValenceContrast (mu_pH + c_H) (mu_pL + c_L) (mu_nH + c_H) (mu_nL + c_L) =
        eheValenceContrast mu_pH mu_pL mu_nH mu_nL ∧
      eheArousalContrast (mu_pH + c_H) (mu_pL + c_L) (mu_nH + c_H) (mu_nL + c_L) =
        eheArousalContrast mu_pH mu_pL mu_nH mu_nL + (c_H - c_L) ∧
      eheInteractionContrast (mu_pH + c_H) (mu_pL + c_L) (mu_nH + c_H) (mu_nL + c_L) =
        eheInteractionContrast mu_pH mu_pL mu_nH mu_nL) ∧
    (∀ (m : Vibe.EmpiricalValence.ReadoutModel2x2) (A_lo A_hi V_neg V_pos : ℝ),
      eheValenceContrast (m.evalAff A_hi V_pos) (m.evalAff A_lo V_pos)
        (m.evalAff A_hi V_neg) (m.evalAff A_lo V_neg) = m.bV * (V_pos - V_neg) ∧
      eheArousalContrast (m.evalAff A_hi V_pos) (m.evalAff A_lo V_pos)
        (m.evalAff A_hi V_neg) (m.evalAff A_lo V_neg) = m.bI * (A_hi - A_lo)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro mu_0 delta_V delta_A
    dsimp only
    unfold eheAdditiveCell eheValenceContrast eheArousalContrast eheInteractionContrast
    exact ⟨by ring, by ring, by ring⟩
  · intro mu_0 delta_V delta_A v_pos v_neg a_hi a_lo
    dsimp only
    unfold eheAdditiveCell eheValenceContrast eheArousalContrast eheInteractionContrast
    exact ⟨by ring, by ring, by ring⟩
  · intro mu_pH mu_pL mu_nH mu_nL c_H c_L
    unfold eheValenceContrast eheArousalContrast eheInteractionContrast
    exact ⟨by ring, by ring, by ring⟩
  · intro m A_lo A_hi V_neg V_pos
    have hEV := Vibe.EmpiricalValence.thm_ev_factorial_double_dissociation_identifiability.1
      m A_lo A_hi V_neg V_pos
    unfold eheValenceContrast eheArousalContrast
    have h1 :
        ((m.evalAff A_hi V_pos + m.evalAff A_lo V_pos) -
          (m.evalAff A_hi V_neg + m.evalAff A_lo V_neg)) / 2 =
        (m.evalAff A_hi V_pos + m.evalAff A_lo V_pos -
          m.evalAff A_hi V_neg - m.evalAff A_lo V_neg) / 2 := by ring
    have h2 :
        ((m.evalAff A_hi V_pos + m.evalAff A_hi V_neg) -
          (m.evalAff A_lo V_pos + m.evalAff A_lo V_neg)) / 2 =
        (m.evalAff A_hi V_pos + m.evalAff A_hi V_neg -
          m.evalAff A_lo V_pos - m.evalAff A_lo V_neg) / 2 := by ring
    rw [h1, h2]
    exact ⟨hEV.2.2.2.1, hEV.2.2.1⟩


/-! ## Section 4: Exact Finite-Sample Exhaustive Sign-Flip Permutation Test Validity -/

/-- Exact sign map `{true, false} → {+1, -1}`. -/
def eheSignVal : Bool → ℝ
  | true => 1
  | false => -1

/-- All-positive sign assignment `(+1, ..., +1)` corresponding to the observed paired differences. -/
def eheAllPos (N : ℕ) : Fin N → Bool :=
  fun _ => true

/-- Pointwise sign-product involution `(s ⊙ u)_i = (s_i == u_i)` satisfying
    `eheSignVal (s i == u i) = eheSignVal (s i) * eheSignVal (u i)`. -/
def eheMulSign {N : ℕ} (u s : Fin N → Bool) : Fin N → Bool :=
  fun i => (s i == u i)

/-- Exact paired sign-flip sum statistic `T(x, s) = ∑_{i=0}^{N-1} s_i x_i`. -/
def eheSignStat {N : ℕ} (x : Fin N → ℝ) (s : Fin N → Bool) : ℝ :=
  ∑ i : Fin N, eheSignVal (s i) * x i

/-- Exact exhaustive exceedance count `#{s ∈ {±1}^N | |T(x, u)| ≤ |T(x, s)|}`. -/
noncomputable def eheExceedCountAt {N : ℕ} (x : Fin N → ℝ) (u : Fin N → Bool) : ℕ :=
  (Finset.univ.filter (fun s : Fin N → Bool => |eheSignStat x u| ≤ |eheSignStat x s|)).card

/-- Exact two-sided sign-flip permutation p-value at sign realization `u`:
    `p_perm(x, u) = #{s ∈ {±1}^N | |T(x, u)| ≤ |T(x, s)|} / 2^N`. -/
noncomputable def ehePermPValAt {N : ℕ} (x : Fin N → ℝ) (u : Fin N → Bool) : ℝ :=
  (eheExceedCountAt x u : ℝ) / ((2 : ℝ) ^ N)

/-- Observed exact two-sided sign-flip permutation p-value (`u = +1^N`). -/
noncomputable def ehePermPVal {N : ℕ} (x : Fin N → ℝ) : ℝ :=
  ehePermPValAt x (eheAllPos N)

private theorem ehe_signVal_mul (a b : Bool) :
    eheSignVal (a == b) = eheSignVal a * eheSignVal b := by
  cases a <;> cases b <;> norm_num [eheSignVal]

private theorem ehe_signVal_abs (b : Bool) : |eheSignVal b| = 1 := by
  cases b <;> norm_num [eheSignVal]

private theorem ehe_mulSign_invol {N : ℕ} (u s : Fin N → Bool) :
    eheMulSign u (eheMulSign u s) = s := by
  funext i
  unfold eheMulSign
  cases s i <;> cases u i <;> rfl

private theorem ehe_card_sign_space (N : ℕ) : Fintype.card (Fin N → Bool) = 2 ^ N := by
  have hBool : Fintype.card Bool = 2 := by decide
  rw [Fintype.card_fun, hBool, Fintype.card_fin]

private theorem ehe_nat_cast_pow2 : ∀ N : ℕ, ((2 ^ N : ℕ) : ℝ) = (2 : ℝ) ^ N
  | 0 => by simp
  | k + 1 => by rw [Nat.pow_succ, pow_succ, Nat.cast_mul, ehe_nat_cast_pow2 k]; norm_num

private theorem ehe_finset_exists_min {α : Type*} [DecidableEq α] (s : Finset α) (f : α → ℝ)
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

private theorem ehe_abs_sum_fin_le {N : ℕ} (f : Fin N → ℝ) :
    |∑ i : Fin N, f i| ≤ ∑ i : Fin N, |f i| := by
  have hAux : ∀ s : Finset (Fin N), |∑ i ∈ s, f i| ≤ ∑ i ∈ s, |f i| := by
    intro s
    induction s using Finset.induction_on with
    | empty => simp
    | insert a t ha ih =>
      rw [Finset.sum_insert ha, Finset.sum_insert ha]
      linarith [abs_add_le (f a) (∑ i ∈ t, f i)]
  exact hAux Finset.univ

private theorem ehe_signStat_neg {N : ℕ} (x : Fin N → ℝ) (s : Fin N → Bool) :
    eheSignStat (fun i => -x i) s = -eheSignStat x s := by
  unfold eheSignStat
  rw [← Finset.sum_neg_distrib]
  refine Finset.sum_congr rfl fun i _ => by ring

private theorem ehe_signStat_mulSign {N : ℕ} (x : Fin N → ℝ) (u s : Fin N → Bool) :
    eheSignStat (fun i => eheSignVal (u i) * x i) s = eheSignStat x (eheMulSign u s) := by
  unfold eheSignStat eheMulSign
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [ehe_signVal_mul]
  ring

/-- Global sign-negation involution `(-u)_i = !u_i`. -/
def eheNegSign {N : ℕ} (u : Fin N → Bool) : Fin N → Bool :=
  fun i => !(u i)

private theorem ehe_signVal_not (b : Bool) : eheSignVal (!b) = -eheSignVal b := by
  cases b
  · change (1 : ℝ) = -(-1); norm_num
  · change (-1 : ℝ) = -(1); norm_num

private theorem ehe_signStat_negSign {N : ℕ} (x : Fin N → ℝ) (u : Fin N → Bool) :
    eheSignStat x (eheNegSign u) = -eheSignStat x u := by
  unfold eheSignStat eheNegSign
  rw [← Finset.sum_neg_distrib]
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [ehe_signVal_not]
  ring

private theorem ehe_negSign_ne {N : ℕ} (hN : 0 < N) (u : Fin N → Bool) :
    eheNegSign u ≠ u := by
  intro hEq
  have h0 : (!(u ⟨0, hN⟩)) = u ⟨0, hN⟩ := congrFun hEq ⟨0, hN⟩
  cases h : u ⟨0, hN⟩
  · rw [h] at h0; exact Bool.noConfusion h0
  · rw [h] at h0; exact Bool.noConfusion h0

private theorem ehe_mulSign_allPos {N : ℕ} (u : Fin N → Bool) :
    eheMulSign u (eheAllPos N) = u := by
  funext i
  unfold eheMulSign eheAllPos
  cases u i <;> rfl

/-- Headline Theorem 4 (Exact Finite-Sample Exhaustive Sign-Flip Permutation P-Value Validity):
    For EVERY sample size `N : ℕ` (with zero PRNG, exhaustive over all `2^N` sign flips):
    1. **Exact Cardinality & Bounds:** `Fintype.card (Fin N → Bool) = 2^N`,
       `1 / 2^N ≤ ehePermPValAt x u ≤ 1` for every `x` and `u`, AND the exact tight two-sided
       floor `2 / 2^N ≤ ehePermPValAt x u` whenever `0 < N` (since both `u` and `-u = eheNegSign u`
       are distinct sign vectors achieving `|T(x, s)| = |T(x, u)|`); at `N = 10`,
       `Fintype.card (Fin 10 → Bool) = 1024`, so the underlying sign-space unit is `1 / 1024`
       while the exact minimum achievable two-sided p-value is `2 / 1024 = 1 / 512`.
    2. **Exact Global Sign-Flip Symmetry (`x ↦ -x`):**
       `ehePermPVal (fun i => -x i) = ehePermPVal x`.
    3. **Exact Sign-Orbit Equivariance:** For any realized null sign vector `u ∈ {±1}^N`,
       `ehePermPVal (fun i => eheSignVal (u i) * x i) = ehePermPValAt x u`.
    4. **Strict Finite-Sample Type-I Null Calibration (`P_null(p_perm ≤ α) ≤ α`):**
       For EVERY `x : Fin N → ℝ` and EVERY significance level `α ≥ 0`, the exact uniform fraction
       of sign assignments `u ∈ {±1}^N` yielding `ehePermPValAt x u ≤ α` is bounded above by `α`.
    5. **Exact Cauchy-Schwarz Envelope:** Using `Vibe.Base.Spectral.cauchy_schwarz_fin_sq`,
       `eheSignStat x s ^ 2 ≤ N * ∑ i, x i ^ 2` for every `s`. -/
theorem thm_ehe_sign_flip_permutation_p_value_validity :
    (∀ (N : ℕ) (x : Fin N → ℝ) (u : Fin N → Bool),
      Fintype.card (Fin N → Bool) = 2 ^ N ∧
      1 / ((2 : ℝ) ^ N) ≤ ehePermPValAt x u ∧
      (0 < N → 2 / ((2 : ℝ) ^ N) ≤ ehePermPValAt x u) ∧
      ehePermPValAt x u ≤ 1) ∧
    (∀ (N : ℕ) (x : Fin N → ℝ),
      ehePermPVal (fun i => -x i) = ehePermPVal x) ∧
    (∀ (N : ℕ) (x : Fin N → ℝ) (u : Fin N → Bool),
      ehePermPVal (fun i => eheSignVal (u i) * x i) = ehePermPValAt x u) ∧
    (∀ (N : ℕ) (x : Fin N → ℝ) (α : ℝ), 0 ≤ α →
      ((Finset.univ.filter (fun u : Fin N → Bool => ehePermPValAt x u ≤ α)).card : ℝ) /
        ((2 : ℝ) ^ N) ≤ α) ∧
    (∀ (N : ℕ) (x : Fin N → ℝ) (s : Fin N → Bool),
      eheSignStat x s ^ 2 ≤ (N : ℝ) * ∑ i : Fin N, x i ^ 2) ∧
    (Fintype.card (Fin 10 → Bool) = 1024 ∧
      (1 : ℝ) / ((2 : ℝ) ^ 10) = 1 / 1024 ∧
      (2 : ℝ) / ((2 : ℝ) ^ 10) = 1 / 512) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro N x u
    have hCard := ehe_card_sign_space N
    have hDenPos : (0 : ℝ) < (2 : ℝ) ^ N := by positivity
    have hMem : u ∈ Finset.univ.filter (fun s : Fin N → Bool => |eheSignStat x u| ≤ |eheSignStat x s|) := by
      simp
    have hGe1Nat : 1 ≤ eheExceedCountAt x u :=
      Nat.succ_le_of_lt (Finset.card_pos.mpr ⟨u, hMem⟩)
    have hGe1 : (1 : ℝ) ≤ (eheExceedCountAt x u : ℝ) := by exact_mod_cast hGe1Nat
    have hLeNat : eheExceedCountAt x u ≤ 2 ^ N := by
      unfold eheExceedCountAt
      calc (Finset.univ.filter (fun s : Fin N → Bool => |eheSignStat x u| ≤ |eheSignStat x s|)).card
          ≤ (Finset.univ : Finset (Fin N → Bool)).card := Finset.card_filter_le _ _
        _ = Fintype.card (Fin N → Bool) := Finset.card_univ
        _ = 2 ^ N := hCard
    have hLe : (eheExceedCountAt x u : ℝ) ≤ (2 : ℝ) ^ N := by
      have hC : (eheExceedCountAt x u : ℝ) ≤ ((2 ^ N : ℕ) : ℝ) := by exact_mod_cast hLeNat
      rwa [ehe_nat_cast_pow2] at hC
    refine ⟨hCard, ?_, ?_, ?_⟩
    · unfold ehePermPValAt
      exact div_le_div_of_nonneg_right hGe1 (le_of_lt hDenPos)
    · intro hN
      have hMemNeg :
          eheNegSign u ∈
            Finset.univ.filter (fun s : Fin N → Bool => |eheSignStat x u| ≤ |eheSignStat x s|) :=
        Finset.mem_filter.mpr ⟨Finset.mem_univ _, by
          rw [ehe_signStat_negSign, abs_neg]⟩
      have hPairSub :
          ({u, eheNegSign u} : Finset (Fin N → Bool)) ⊆
            Finset.univ.filter (fun s : Fin N → Bool => |eheSignStat x u| ≤ |eheSignStat x s|) := by
        intro s hs
        rcases Finset.mem_insert.mp hs with rfl | hs2
        · exact hMem
        · rw [Finset.mem_singleton.mp hs2]
          exact hMemNeg
      have hNotMem : u ∉ ({eheNegSign u} : Finset (Fin N → Bool)) := by
        intro hIn
        exact ehe_negSign_ne hN u (Finset.mem_singleton.mp hIn).symm
      have hCardPair : ({u, eheNegSign u} : Finset (Fin N → Bool)).card = 2 := by
        rw [Finset.card_insert_of_notMem hNotMem, Finset.card_singleton]
      have hGe2Nat : 2 ≤ eheExceedCountAt x u := by
        unfold eheExceedCountAt
        calc 2 = ({u, eheNegSign u} : Finset (Fin N → Bool)).card := hCardPair.symm
          _ ≤ (Finset.univ.filter (fun s : Fin N → Bool => |eheSignStat x u| ≤ |eheSignStat x s|)).card :=
              Finset.card_le_card hPairSub
      have hGe2 : (2 : ℝ) ≤ (eheExceedCountAt x u : ℝ) := by exact_mod_cast hGe2Nat
      unfold ehePermPValAt
      exact div_le_div_of_nonneg_right hGe2 (le_of_lt hDenPos)
    · unfold ehePermPValAt
      exact (div_le_one hDenPos).mpr hLe
  · intro N x
    unfold ehePermPVal ehePermPValAt eheExceedCountAt
    congr 1
    have hSetEq :
        Finset.univ.filter (fun s : Fin N → Bool =>
            |eheSignStat (fun i => -x i) (eheAllPos N)| ≤ |eheSignStat (fun i => -x i) s|) =
        Finset.univ.filter (fun s : Fin N → Bool =>
            |eheSignStat x (eheAllPos N)| ≤ |eheSignStat x s|) := by
      ext s
      simp only [Finset.mem_filter, Finset.mem_univ, true_and, ehe_signStat_neg, abs_neg]
    rw [hSetEq]
  · intro N x u
    unfold ehePermPVal ehePermPValAt eheExceedCountAt
    congr 1
    have hCardEq :
        (Finset.univ.filter (fun s : Fin N → Bool =>
            |eheSignStat (fun i => eheSignVal (u i) * x i) (eheAllPos N)| ≤
              |eheSignStat (fun i => eheSignVal (u i) * x i) s|)).card =
        (Finset.univ.filter (fun s : Fin N → Bool =>
            |eheSignStat x u| ≤ |eheSignStat x s|)).card := by
      refine Finset.card_bij (fun s _ => eheMulSign u s) ?_ ?_ ?_
      · intro s hs
        simp only [Finset.mem_filter, Finset.mem_univ, true_and, ehe_signStat_mulSign,
          ehe_mulSign_allPos] at hs ⊢
        exact hs
      · intro s1 _ s2 _ hEq
        have h := congrArg (eheMulSign u) hEq
        rwa [ehe_mulSign_invol, ehe_mulSign_invol] at h
      · intro t ht
        refine ⟨eheMulSign u t, ?_, ehe_mulSign_invol u t⟩
        simp only [Finset.mem_filter, Finset.mem_univ, true_and, ehe_signStat_mulSign,
          ehe_mulSign_allPos, ehe_mulSign_invol] at ht ⊢
        exact ht
    rw [hCardEq]
  · intro N x α hα
    let S : Finset (Fin N → Bool) :=
      Finset.univ.filter (fun u : Fin N → Bool => ehePermPValAt x u ≤ α)
    change (S.card : ℝ) / ((2 : ℝ) ^ N) ≤ α
    have hDenPos : (0 : ℝ) < (2 : ℝ) ^ N := by positivity
    by_cases hNe : S.Nonempty
    · obtain ⟨u0, hu0, hmin⟩ := ehe_finset_exists_min S (fun u => |eheSignStat x u|) hNe
      have hSub :
          S ⊆ Finset.univ.filter (fun s : Fin N → Bool => |eheSignStat x u0| ≤ |eheSignStat x s|) := by
        intro u hu
        simp only [Finset.mem_filter, Finset.mem_univ, true_and]
        exact hmin u hu
      have hCardLeNat : S.card ≤ eheExceedCountAt x u0 := Finset.card_le_card hSub
      have hCardLe : (S.card : ℝ) ≤ (eheExceedCountAt x u0 : ℝ) := by exact_mod_cast hCardLeNat
      have hu0Alpha : ehePermPValAt x u0 ≤ α := (Finset.mem_filter.mp hu0).2
      have hDivLe : (S.card : ℝ) / ((2 : ℝ) ^ N) ≤ ehePermPValAt x u0 :=
        div_le_div_of_nonneg_right hCardLe (le_of_lt hDenPos)
      exact le_trans hDivLe hu0Alpha
    · have hCard0 : S.card = 0 := by
        rcases Nat.eq_zero_or_pos S.card with h0 | hPos
        · exact h0
        · exact absurd (Finset.card_pos.mp hPos) hNe
      rw [hCard0, Nat.cast_zero, zero_div]
      exact hα
  · intro N x s
    have hAbs : |eheSignStat x s| ≤ ∑ i : Fin N, |x i| := by
      unfold eheSignStat
      calc |∑ i : Fin N, eheSignVal (s i) * x i|
          ≤ ∑ i : Fin N, |eheSignVal (s i) * x i| := ehe_abs_sum_fin_le _
        _ = ∑ i : Fin N, |x i| := by
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [abs_mul, ehe_signVal_abs, one_mul]
    have hSumNonneg : 0 ≤ ∑ i : Fin N, |x i| := Finset.sum_nonneg fun i _ => abs_nonneg (x i)
    have hSqLe : eheSignStat x s ^ 2 ≤ (∑ i : Fin N, |x i|) ^ 2 := by
      rw [← sq_abs (eheSignStat x s)]
      nlinarith [abs_nonneg (eheSignStat x s)]
    exact le_trans hSqLe (Vibe.Base.Spectral.cauchy_schwarz_fin_sq x)
  · refine ⟨?_, by norm_num, by norm_num⟩
    rw [ehe_card_sign_space 10]
    norm_num


/-! ## Section 5: `C`-Odd Frontal Alpha & Frontotemporal Beta/Gamma Parity Orthogonality -/

/-- Six-electrode bilateral scalp bandpower state `(F3, F4, F7, F8, T3, T4)`. -/
structure BilateralPowerState where
  pF3 : ℝ
  pF4 : ℝ
  pF7 : ℝ
  pF8 : ℝ
  pT3 : ℝ
  pT4 : ℝ

/-- Exact left-right hemisphere electrode swap involution `P_LR : (F3 ↔ F4, F7 ↔ F8, T3 ↔ T4)`. -/
def eheSwapLR (s : BilateralPowerState) : BilateralPowerState where
  pF3 := s.pF4
  pF4 := s.pF3
  pF7 := s.pF8
  pF8 := s.pF7
  pT3 := s.pT4
  pT4 := s.pT3

/-- Frontal alpha asymmetry `FAA = ln(P_alpha, F4) - ln(P_alpha, F3)` (`C`-odd / parity-odd). -/
noncomputable def eheFAA (s : BilateralPowerState) : ℝ :=
  Real.log s.pF4 - Real.log s.pF3

/-- Frontotemporal beta/gamma asymmetry `FT_bg = ln(P_bg, F8 + P_bg, T4) - ln(P_bg, F7 + P_bg, T3)`. -/
noncomputable def eheFTbg (s : BilateralPowerState) : ℝ :=
  Real.log (s.pF8 + s.pT4) - Real.log (s.pF7 + s.pT3)

/-- Total bilateral frontal alpha log-power `ln(P_alpha, F4) + ln(P_alpha, F3)` (`C`-even). -/
noncomputable def eheTotalAlpha (s : BilateralPowerState) : ℝ :=
  Real.log s.pF4 + Real.log s.pF3

/-- Total bilateral frontotemporal beta/gamma log-power `ln(P_R) + ln(P_L)` (`C`-even). -/
noncomputable def eheTotalFTbg (s : BilateralPowerState) : ℝ :=
  Real.log (s.pF8 + s.pT4) + Real.log (s.pF7 + s.pT3)

/-- Headline Theorem 5 (Left-Right Electrode Swap Parity & Algebraic Orthogonality of
    Frontal/Frontotemporal Asymmetry):
    1. **Exact Involution:** `P_LR (P_LR s) = s` for every `BilateralPowerState`.
    2. **Exact Parity Classification (`IsCOdd` vs `IsCEven`):**
       `FAA(P_LR s) = -FAA(s)` and `FT_bg(P_LR s) = -FT_bg(s)` (`IsCOdd`), while
       `eheTotalAlpha(P_LR s) = eheTotalAlpha s` and `eheTotalFTbg(P_LR s) = eheTotalFTbg s` (`IsCEven`).
    3. **Exact Total-Power Confound Cancellation & Fixed-Point Neutrality:** Bridged directly to
       `Vibe.EmpiricalValence.thm_ev_signed_valence_c_odd_confound_cancellation`, the paired
       contrast annihilates total log-power identically to recover `FAA` and `FT_bg`, and every
       left-right symmetric state (`eheSwapLR s = s`) satisfies `FAA(s) = 0 ∧ FT_bg(s) = 0`.
    4. **Exact Algebraic Orthogonality:** Over EVERY finite `P_LR`-symmetric ensemble `(ι, F, s)`,
       `∑ i, eheTotalAlpha (s i) * eheFAA (s i) = 0` and
       `∑ i, eheTotalFTbg (s i) * eheFTbg (s i) = 0`. -/
theorem thm_ehe_c_odd_frontal_asymmetry_parity :
    (∀ s : BilateralPowerState, eheSwapLR (eheSwapLR s) = s) ∧
    (Vibe.EmpiricalValence.IsCOdd eheSwapLR eheFAA ∧
     Vibe.EmpiricalValence.IsCOdd eheSwapLR eheFTbg ∧
     Vibe.EmpiricalValence.IsCEven eheSwapLR eheTotalAlpha ∧
     Vibe.EmpiricalValence.IsCEven eheSwapLR eheTotalFTbg) ∧
    (∀ s : BilateralPowerState,
      Vibe.EmpiricalValence.pairedContrast eheSwapLR (fun y => eheTotalAlpha y + eheFAA y) s =
        eheFAA s ∧
      Vibe.EmpiricalValence.pairedContrast eheSwapLR (fun y => eheTotalFTbg y + eheFTbg y) s =
        eheFTbg s ∧
      (eheSwapLR s = s → eheFAA s = 0 ∧ eheFTbg s = 0)) ∧
    (∀ {ι : Type} [Fintype ι] (F : ι → ι) (s : ι → BilateralPowerState),
      (∀ i : ι, F (F i) = i) →
      (∀ i : ι, s (F i) = eheSwapLR (s i)) →
      (∑ i : ι, eheTotalAlpha (s i) * eheFAA (s i) = 0) ∧
      (∑ i : ι, eheTotalFTbg (s i) * eheFTbg (s i) = 0)) := by
  have hInv : ∀ s : BilateralPowerState, eheSwapLR (eheSwapLR s) = s := by
    intro s
    cases s
    rfl
  have hFaaOdd : Vibe.EmpiricalValence.IsCOdd eheSwapLR eheFAA := by
    intro s
    unfold eheFAA eheSwapLR
    dsimp only
    ring
  have hFtOdd : Vibe.EmpiricalValence.IsCOdd eheSwapLR eheFTbg := by
    intro s
    unfold eheFTbg eheSwapLR
    dsimp only
    ring
  have hAlphaEven : Vibe.EmpiricalValence.IsCEven eheSwapLR eheTotalAlpha := by
    intro s
    unfold eheTotalAlpha eheSwapLR
    dsimp only
    ring
  have hFtEven : Vibe.EmpiricalValence.IsCEven eheSwapLR eheTotalFTbg := by
    intro s
    unfold eheTotalFTbg eheSwapLR
    dsimp only
    ring
  refine ⟨hInv, ⟨hFaaOdd, hFtOdd, hAlphaEven, hFtEven⟩, ?_, ?_⟩
  · intro s
    have h1 := Vibe.EmpiricalValence.thm_ev_signed_valence_c_odd_confound_cancellation.2.1
      eheSwapLR eheTotalAlpha eheFAA hAlphaEven hFaaOdd
    have h2 := Vibe.EmpiricalValence.thm_ev_signed_valence_c_odd_confound_cancellation.2.1
      eheSwapLR eheTotalFTbg eheFTbg hFtEven hFtOdd
    exact ⟨h1.2.2.1 s, h2.2.2.1 s, fun hFix => ⟨(h1.2.2.2.2 s hFix).1, (h2.2.2.2.2 s hFix).1⟩⟩
  · intro ι _ F s hFinv hSwap
    let eF : ι ≃ ι := ⟨F, F, hFinv, hFinv⟩
    constructor
    · have hShift :
          ∑ i : ι, eheTotalAlpha (s (F i)) * eheFAA (s (F i)) =
            ∑ i : ι, eheTotalAlpha (s i) * eheFAA (s i) :=
        Equiv.sum_comp eF (fun i => eheTotalAlpha (s i) * eheFAA (s i))
      have hNeg :
          ∑ i : ι, eheTotalAlpha (s (F i)) * eheFAA (s (F i)) =
            -(∑ i : ι, eheTotalAlpha (s i) * eheFAA (s i)) := by
        rw [← Finset.sum_neg_distrib]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [hSwap i, hAlphaEven (s i), hFaaOdd (s i)]
        ring
      linarith
    · have hShift :
          ∑ i : ι, eheTotalFTbg (s (F i)) * eheFTbg (s (F i)) =
            ∑ i : ι, eheTotalFTbg (s i) * eheFTbg (s i) :=
        Equiv.sum_comp eF (fun i => eheTotalFTbg (s i) * eheFTbg (s i))
      have hNeg :
          ∑ i : ι, eheTotalFTbg (s (F i)) * eheFTbg (s (F i)) =
            -(∑ i : ι, eheTotalFTbg (s i) * eheFTbg (s i)) := by
        rw [← Finset.sum_neg_distrib]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [hSwap i, hFtEven (s i), hFtOdd (s i)]
        ring
      linarith


/-! ## Section 6: Honest Tier-C Epistemic Boundary (Observational EEG vs TMS-EEG PCI vs `AxiomE`) -/

/-- Explicit classification of empirical and ontological validation domains. -/
inductive EheEvidenceDomain
  | observationalPropofolDs005620
  | observationalAffectiveDs002721
  | prospectiveTmsPciN84
  | psychophysicalPostulateAxiomE
  deriving DecidableEq, Repr

/-- Honest indicator: completed open-access observational human EEG analysis
    (`clinical_eeg_analyzed = true` for `ds005620` and `ds002721`, `false` for prospective
    `N = 84` interventional TMS-EEG PCI and the metaphysical postulate `AxiomE`). -/
def eheClinicalEegAnalyzed : EheEvidenceDomain → Bool
  | .observationalPropofolDs005620 => true
  | .observationalAffectiveDs002721 => true
  | .prospectiveTmsPciN84 => false
  | .psychophysicalPostulateAxiomE => false

/-- Honest indicator: prospective `N = 84` interventional TMS-EEG PCI laboratory execution remains
    uncollected and outside completed observational EEG analysis. -/
def eheInterventionalTmsCompleted : EheEvidenceDomain → Bool
  | .observationalPropofolDs005620 => false
  | .observationalAffectiveDs002721 => false
  | .prospectiveTmsPciN84 => false
  | .psychophysicalPostulateAxiomE => false

/-- Honest kernel-scope indicator: neither empirical EEG observations nor the psychophysical
    postulate `AxiomE` is derived from third-person formal structure inside the Lean kernel. -/
def eheDerivedPurelyInKernel : EheEvidenceDomain → Bool
  | .observationalPropofolDs005620 => false
  | .observationalAffectiveDs002721 => false
  | .prospectiveTmsPciN84 => false
  | .psychophysicalPostulateAxiomE => false

/-- Headline Theorem 6 (Honest Tier-C Epistemic Boundary: Observational Human EEG vs Prospective
    TMS-EEG PCI vs `AxiomE`):
    1. **Explicit Domain Separation:** Open-access observational human EEG cohorts (`ds005620`
       propofol sedation and `ds002721` affective music listening) carry `eheClinicalEegAnalyzed = true`,
       whereas prospective `N = 84` interventional TMS-EEG PCI testing and `AxiomE` remain
       `false` on observational EEG completion, all domains have `eheInterventionalTmsCompleted = false`,
       and none is derived purely inside the formal kernel.
    2. **Hard-Problem Model-Theoretic Independence (`Vibe.QualiaIndependence`):** No third-person
       isomorphism-invariant physical theory `Φ` (including all statistical EEG observables) can
       entail canonical qualia or refute inverted (`M_inv`) or zombie (`M_null`) models without
       adjoining `AxiomE`.
    3. **Calibrated `AxiomE` Uniqueness (`Vibe.QualiaIndependence`):** Once calibrated against a
       `C`-odd observable, `AxiomE` uniquely determines `Q` and strictly refutes `M_inv` and `M_null`.
    4. **Three-Axis Non-Reduction (`Vibe.EmpiricalValence`):** No function `V = f(I)` or `E = g(I)`
       collapses Vibe's `(E, V, I)` axes. -/
theorem thm_ehe_tier_c_observational_eeg_vs_tms_pci_and_axiome :
    (eheClinicalEegAnalyzed .observationalPropofolDs005620 = true ∧
     eheClinicalEegAnalyzed .observationalAffectiveDs002721 = true ∧
     eheClinicalEegAnalyzed .prospectiveTmsPciN84 = false ∧
     eheClinicalEegAnalyzed .psychophysicalPostulateAxiomE = false ∧
     (∀ d : EheEvidenceDomain, eheInterventionalTmsCompleted d = false) ∧
     (∀ d : EheEvidenceDomain, eheDerivedPurelyInKernel d = false)) ∧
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
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨rfl, rfl, rfl, rfl, ?_, ?_⟩
    · intro d; cases d <;> rfl
    · intro d; cases d <;> rfl
  · intro Φ hPhys hPos
    have hInd := (Vibe.QualiaIndependence.thm_qi_hard_problem_independence_theorem.2 Φ hPhys).2.2 hPos
    exact ⟨hInd.1, hInd.2.1, hInd.2.2.1⟩
  · have hAx := Vibe.QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration.2.2.2
    exact ⟨hAx.1, hAx.2.1, hAx.2.2.1⟩
  · have hEV := Vibe.EmpiricalValence.thm_ev_three_axis_orthogonal_dissociation
    exact ⟨hEV.2.2.1, hEV.2.2.2.2⟩

end EmpiricalHumanEEGValidation
end Vibe
