module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Intracranial ECoG, Source-Localized EEG, and Callosotomy Audit

Scope: Constructive formalization of five mathematical theorems accompanying
`code/physics/intracranial-ecog-source-localized-eeg-and-callosotomy-audit.ts`,
`code/compute/physics/intracranial-ecog-eeg-rust/`,
`test/verify/intracranial-ecog-source-localized-eeg-and-callosotomy-audit.ts`, and
`note/intracranial-ecog-source-localized-eeg-and-callosotomy-audit.md`:
1. Exact algebraic annihilation of arbitrary common-reference / global volume-conducted drift
   under local bipolar re-referencing (`b_k = (c_{2k+1} + r) - (c_{2k} + r) = c_{2k+1} - c_{2k}`),
   contrasted against strictly positive monopolar common-reference correlation and MI inflation
   for independent channels.
2. Exact Tikhonov / eLORETA spectral filter factor bounds (`0 < s^2 / (s^2 + lambda) < 1`),
   strict monotonicity in regularization `lambda > 0`, exact noise-amplification ceiling
   `s / (s^2 + lambda) <= 1 / (2 * sqrt(lambda))`, and exact noiseless recovery at `lambda = 0`.
3. Exact complete-callosotomy split-brain theorem proving `I_cort(L; R) = 0` and exact
   two-component hemisphere autonomy (`u_hemi = 1`, `u_whole = 0`) at `kappa = 0`, whereas
   symmetric skull volume conduction `L(alpha) = [[1, alpha], [alpha, 1]]` with isotropic sensor
   noise `sigma_n^2 >= 0` injects strictly positive spurious scalp inter-hemispheric MI
   `I_scalp(L; R) > 0` for every nonzero non-singular `alpha`.
4. Exact callosal coupling monotonicity of cortical inter-hemispheric mutual information
   `I_cort(kappa) = -(1/2) * log(1 - (kappa * rho_0)^2)` on `kappa in [0, 1)` together with
   strict monotonicity of required clinical cohort size `N_req(d, C) = C / d^2` in effect size.
5. Exact orthogonal affective axis projection theorem proving unit Gram determinant and unit
   variance inflation factor (`VIF = 1`) for orthogonal valence/arousal axes versus strictly
   contracted Gram determinant `1 - c^2 < 1` and strictly inflated `VIF > 1` under collinear mixing.
Does not prove: Empirical clinical outcomes on prospective surgical callosotomy TMS-EEG cohorts
or prospective bipolar affective sEEG cohorts not yet ingested, nor non-Gaussian higher-cumulant
neural dependencies beyond the Gaussian covariance estimator class.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace IntracranialECoGSourceEEGAndCallosotomy

open scoped BigOperators

/-! ## Section 1: Bipolar Common-Reference Annihilation vs Monopolar Reference Inflation -/

/-- Exact 2-channel Gaussian mutual information `-(1/2) * log(1 - r^2)` in nats. -/
noncomputable def ieegGaussianMI2x2 (r : ℝ) : ℝ :=
  -(1 / 2 : ℝ) * Real.log (1 - r ^ 2)

/-- Exact general Gaussian mutual information `(1/2) * log((detA * detB) / detAB)` in nats. -/
noncomputable def ieegGaussianMI (detA detB detAB : ℝ) : ℝ :=
  (1 / 2 : ℝ) * Real.log ((detA * detB) / detAB)

/-- Monopolar signal recorded against a shared common reference `r`. -/
def monopolarChannel (c r : ℝ) : ℝ := c + r

/-- Local bipolar derivation between two adjacent contacts sharing reference `r`. -/
def bipolarDerivation (c1 c2 r : ℝ) : ℝ :=
  monopolarChannel c2 r - monopolarChannel c1 r

/-- Induced monopolar Pearson correlation between two independent channels of variance `v > 0`
    sharing a common reference / global volume-conduction component of variance `vr >= 0`. -/
noncomputable def monopolarCommonRefCorr (v vr : ℝ) : ℝ :=
  vr / (v + vr)

/-- **Headline Theorem 1 (`thm_ieeg_bipolar_common_reference_annihilation`):**
    Scope: Proves that local bipolar re-referencing cancels any time-varying common reference
    `r(t)` identically at every sample and channel (`b_k(t) = c_{2k+1}(t) - c_{2k}(t)`),
    leaves pairwise sample covariances completely invariant to `r`, whereas monopolar recording
    of independent channels of variance `v > 0` with common-reference variance `vr > 0` induces
    strictly positive spurious correlation `vr / (v + vr) in (0, 1)` and strictly positive
    spurious mutual information `ieegGaussianMI2x2 (vr / (v + vr)) > 0`.
    Does not prove: Cancellation of spatially non-uniform near-field cortical current gradients. -/
theorem thm_ieeg_bipolar_common_reference_annihilation :
    (∀ c1 c2 r : ℝ, bipolarDerivation c1 c2 r = c2 - c1) ∧
    (∀ (T : ℕ) (a1 a2 b1 b2 r : Fin T → ℝ),
      ∑ t : Fin T, bipolarDerivation (a1 t) (a2 t) (r t) *
          bipolarDerivation (b1 t) (b2 t) (r t) =
        ∑ t : Fin T, (a2 t - a1 t) * (b2 t - b1 t)) ∧
    (∀ v : ℝ, 0 < v →
      monopolarCommonRefCorr v 0 = 0 ∧ ieegGaussianMI2x2 (monopolarCommonRefCorr v 0) = 0) ∧
    (∀ v vr : ℝ, 0 < v → 0 < vr →
      0 < monopolarCommonRefCorr v vr ∧
      monopolarCommonRefCorr v vr < 1 ∧
      0 < ieegGaussianMI2x2 (monopolarCommonRefCorr v vr)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro c1 c2 r
    unfold bipolarDerivation monopolarChannel
    ring
  · intro T a1 a2 b1 b2 r
    refine Finset.sum_congr rfl fun t _ => ?_
    unfold bipolarDerivation monopolarChannel
    ring
  · intro v _hv
    unfold monopolarCommonRefCorr ieegGaussianMI2x2
    simp
  · intro v vr hv hvr
    have hDenPos : 0 < v + vr := by linarith
    have hCorrPos : 0 < monopolarCommonRefCorr v vr := by
      unfold monopolarCommonRefCorr
      exact div_pos hvr hDenPos
    have hCorrLt1 : monopolarCommonRefCorr v vr < 1 := by
      unfold monopolarCommonRefCorr
      rw [div_lt_one hDenPos]
      linarith
    have hSqPos : 0 < (monopolarCommonRefCorr v vr) ^ 2 := sq_pos_of_pos hCorrPos
    have hSqLt1 : (monopolarCommonRefCorr v vr) ^ 2 < 1 := by nlinarith
    have hOneMinusPos : 0 < 1 - (monopolarCommonRefCorr v vr) ^ 2 := by linarith
    have hOneMinusLt1 : 1 - (monopolarCommonRefCorr v vr) ^ 2 < 1 := by linarith
    have hLogNeg : Real.log (1 - (monopolarCommonRefCorr v vr) ^ 2) < 0 :=
      Real.log_neg hOneMinusPos hOneMinusLt1
    unfold ieegGaussianMI2x2
    exact ⟨hCorrPos, hCorrLt1, by linarith⟩

/-! ## Section 2: Tikhonov / eLORETA Spectral Resolution and Noise-Amplification Control -/

/-- Resolution filter factor `s^2 / (s^2 + lambda)` of a Tikhonov / eLORETA inverse operator
    on a lead-field singular mode of strength `s`. -/
noncomputable def tikhonovFilter (s lam : ℝ) : ℝ :=
  s ^ 2 / (s ^ 2 + lam)

/-- Inverse gain `s / (s^2 + lambda)` mapping sensor noise into cortical source space. -/
noncomputable def tikhonovGain (s lam : ℝ) : ℝ :=
  s / (s ^ 2 + lam)

/-- **Headline Theorem 2 (`thm_ieeg_tikhonov_eloreta_inverse_consistency`):**
    Scope: Proves that for every nonzero lead-field singular value `s > 0` and Tikhonov /
    eLORETA regularization `lam > 0`, the source resolution filter lies strictly in `(0, 1)`,
    equals `1` identically in the noiseless limit `lam = 0`, decreases strictly monotonically
    with `lam`, and obeys the exact AM-GM noise-amplification ceiling
    `tikhonovGain s lam <= 1 / (2 * sqrt(lam))` (tight at `s = sqrt(lam)`).
    Does not prove: Uniqueness of underdetermined cortical dipole inverse solutions when `m > p`. -/
theorem thm_ieeg_tikhonov_eloreta_inverse_consistency :
    (∀ s : ℝ, 0 < s → tikhonovFilter s 0 = 1) ∧
    (∀ s lam : ℝ, 0 < s → 0 < lam →
      0 < tikhonovFilter s lam ∧ tikhonovFilter s lam < 1) ∧
    (∀ s lam1 lam2 : ℝ, 0 < s → 0 ≤ lam1 → lam1 < lam2 →
      tikhonovFilter s lam2 < tikhonovFilter s lam1) ∧
    (∀ s lam : ℝ, 0 < s → 0 < lam →
      0 < tikhonovGain s lam ∧ tikhonovGain s lam ≤ 1 / (2 * Real.sqrt lam)) ∧
    (∀ lam : ℝ, 0 < lam →
      tikhonovGain (Real.sqrt lam) lam = 1 / (2 * Real.sqrt lam)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro s hs
    unfold tikhonovFilter
    have hs2 : s ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos hs)
    simp [hs2]
  · intro s lam hs hlam
    have hs2Pos : 0 < s ^ 2 := sq_pos_of_pos hs
    have hDenPos : 0 < s ^ 2 + lam := by linarith
    unfold tikhonovFilter
    refine ⟨div_pos hs2Pos hDenPos, ?_⟩
    rw [div_lt_one hDenPos]
    linarith
  · intro s lam1 lam2 hs hlam1 h12
    have hs2Pos : 0 < s ^ 2 := sq_pos_of_pos hs
    have hD1Pos : 0 < s ^ 2 + lam1 := by linarith
    have hD2Pos : 0 < s ^ 2 + lam2 := by linarith
    unfold tikhonovFilter
    rw [div_lt_div_iff₀ hD2Pos hD1Pos]
    nlinarith
  · intro s lam hs hlam
    have hs2Pos : 0 < s ^ 2 := sq_pos_of_pos hs
    have hDenPos : 0 < s ^ 2 + lam := by linarith
    have hSqrtPos : 0 < Real.sqrt lam := Real.sqrt_pos.mpr hlam
    have hTwoSqrtPos : 0 < 2 * Real.sqrt lam := by linarith
    unfold tikhonovGain
    refine ⟨div_pos hs hDenPos, ?_⟩
    rw [div_le_div_iff₀ hDenPos hTwoSqrtPos]
    have hSq : 0 ≤ (s - Real.sqrt lam) ^ 2 := sq_nonneg _
    have hSqrtSq : Real.sqrt lam ^ 2 = lam := Real.sq_sqrt (le_of_lt hlam)
    nlinarith
  · intro lam hlam
    have hSqrtPos : 0 < Real.sqrt lam := Real.sqrt_pos.mpr hlam
    have hSqrtNe0 : Real.sqrt lam ≠ 0 := ne_of_gt hSqrtPos
    have hSqrtSq : Real.sqrt lam ^ 2 = lam := Real.sq_sqrt (le_of_lt hlam)
    unfold tikhonovGain
    rw [hSqrtSq]
    have hTwoLam : lam + lam = 2 * lam := by ring
    rw [hTwoLam]
    field_simp [hSqrtNe0, ne_of_gt hlam]
    nlinarith [hSqrtSq]

/-! ## Section 3: Exact Split-Brain Callosotomy Cortical Zero vs Skull Volume-Conduction Leakage -/

/-- Graded unity score `max(0, (bInt - eExt) / bInt)`, equal to `0` at `bInt = 0` and equal
    to `1` at `eExt = 0` for any `bInt > 0`. -/
noncomputable def gradedUnity (bInt eExt : ℝ) : ℝ :=
  max (0 : ℝ) ((bInt - eExt) / bInt)

/-- Apparent inter-hemispheric scalp Pearson correlation when two completely independent
    hemispheres (`kappa = 0`, variances `vL, vR > 0`) are observed through symmetric skull
    lead-field `L(alpha) = [[1, alpha], [alpha, 1]]` plus isotropic sensor noise `sn2 >= 0`. -/
noncomputable def splitBrainScalpCorr (alpha vL vR sn2 : ℝ) : ℝ :=
  (alpha * (vL + vR)) /
    Real.sqrt ((vL + alpha ^ 2 * vR + sn2) * (alpha ^ 2 * vL + vR + sn2))

/-- **Headline Theorem 3 (`thm_ieeg_split_brain_cortical_zero_and_skull_leakage`):**
    Scope: Proves constructively that at complete callosotomy (`kappa = 0`, block-diagonal
    cortical covariance `det(Sigma_LR) = det(Sigma_L) * det(Sigma_R)`), intracranial cortical
    inter-hemispheric mutual information vanishes identically (`I_cort(L; R) = 0`), forcing
    whole-brain unity `gradedUnity 0 eExt = 0` for every `eExt` while every cohesive hemisphere
    (`bHemi > 0`) achieves exact unity `gradedUnity bHemi 0 = 1`, whereas passing independent
    hemispheres through symmetric skull lead-field `L(alpha)` (`alpha ≠ 0, alpha^2 ≠ 1`) with
    sensor noise `sn2 >= 0` produces strictly positive spurious scalp inter-hemispheric
    correlation squared in `(0, 1)` and strictly positive spurious scalp MI
    `ieegGaussianMI2x2 rho_scalp > 0`.
    Does not prove: Empirical EEG/ECoG values in surgical callosotomy patients. -/
theorem thm_ieeg_split_brain_cortical_zero_and_skull_leakage :
    (∀ detL detR : ℝ, 0 < detL → 0 < detR →
      ieegGaussianMI detL detR (detL * detR) = 0) ∧
    (∀ eExt : ℝ, gradedUnity 0 eExt = 0) ∧
    (∀ bHemi : ℝ, 0 < bHemi → gradedUnity bHemi 0 = 1) ∧
    (∀ alpha vL vR sn2 : ℝ, 0 < vL → 0 < vR → 0 ≤ sn2 → alpha ≠ 0 → alpha ^ 2 ≠ 1 →
      0 < (splitBrainScalpCorr alpha vL vR sn2) ^ 2 ∧
      (splitBrainScalpCorr alpha vL vR sn2) ^ 2 < 1 ∧
      0 < ieegGaussianMI2x2 (splitBrainScalpCorr alpha vL vR sn2)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro detL detR hL hR
    unfold ieegGaussianMI
    have hProd : detL * detR ≠ 0 := ne_of_gt (mul_pos hL hR)
    rw [div_self hProd, Real.log_one, mul_zero]
  · intro eExt
    unfold gradedUnity
    simp
  · intro bHemi hb
    unfold gradedUnity
    have hDiv : (bHemi - 0) / bHemi = 1 := by
      rw [sub_zero, div_self (ne_of_gt hb)]
    rw [hDiv]
    norm_num
  · intro alpha vL vR sn2 hvL hvR hsn2 hAlphaNe0 hAlphaSqNe1
    have hA : 0 < vL + alpha ^ 2 * vR + sn2 := by positivity
    have hB : 0 < alpha ^ 2 * vL + vR + sn2 := by positivity
    have hABPos : 0 < (vL + alpha ^ 2 * vR + sn2) * (alpha ^ 2 * vL + vR + sn2) := mul_pos hA hB
    have hNumNe0 : alpha * (vL + vR) ≠ 0 := mul_ne_zero hAlphaNe0 (by linarith)
    have hNumSqPos : 0 < (alpha * (vL + vR)) ^ 2 := sq_pos_of_ne_zero hNumNe0
    have hDenSqEq :
        (Real.sqrt ((vL + alpha ^ 2 * vR + sn2) * (alpha ^ 2 * vL + vR + sn2))) ^ 2 =
          (vL + alpha ^ 2 * vR + sn2) * (alpha ^ 2 * vL + vR + sn2) :=
      Real.sq_sqrt (le_of_lt hABPos)
    have hCorrSqEq :
        (splitBrainScalpCorr alpha vL vR sn2) ^ 2 =
          (alpha * (vL + vR)) ^ 2 /
            ((vL + alpha ^ 2 * vR + sn2) * (alpha ^ 2 * vL + vR + sn2)) := by
      unfold splitBrainScalpCorr
      rw [div_pow, hDenSqEq]
    have hDiffPos :
        0 < (vL + alpha ^ 2 * vR + sn2) * (alpha ^ 2 * vL + vR + sn2) -
          (alpha * (vL + vR)) ^ 2 := by
      have hId :
          (vL + alpha ^ 2 * vR + sn2) * (alpha ^ 2 * vL + vR + sn2) -
            (alpha * (vL + vR)) ^ 2 =
            vL * vR * (1 - alpha ^ 2) ^ 2 +
              sn2 * ((1 + alpha ^ 2) * (vL + vR) + sn2) := by ring
      rw [hId]
      have hTerm1 : 0 < vL * vR * (1 - alpha ^ 2) ^ 2 :=
        mul_pos (mul_pos hvL hvR) (sq_pos_of_ne_zero (sub_ne_zero.mpr (Ne.symm hAlphaSqNe1)))
      have hTerm2 : 0 ≤ sn2 * ((1 + alpha ^ 2) * (vL + vR) + sn2) := by positivity
      linarith
    have hCorrSqPos : 0 < (splitBrainScalpCorr alpha vL vR sn2) ^ 2 := by
      rw [hCorrSqEq]
      exact div_pos hNumSqPos hABPos
    have hCorrSqLt1 : (splitBrainScalpCorr alpha vL vR sn2) ^ 2 < 1 := by
      rw [hCorrSqEq, div_lt_one hABPos]
      linarith
    have hOneMinusPos : 0 < 1 - (splitBrainScalpCorr alpha vL vR sn2) ^ 2 := by linarith
    have hOneMinusLt1 : 1 - (splitBrainScalpCorr alpha vL vR sn2) ^ 2 < 1 := by linarith
    have hLogNeg : Real.log (1 - (splitBrainScalpCorr alpha vL vR sn2) ^ 2) < 0 :=
      Real.log_neg hOneMinusPos hOneMinusLt1
    unfold ieegGaussianMI2x2
    exact ⟨hCorrSqPos, hCorrSqLt1, by linarith⟩

/-! ## Section 4: Callosal Coupling Monotonicity and Clinical Cohort Power Bound -/

/-- Cortical inter-hemispheric mutual information under tunable callosal coupling `kappa`
    with intact-hemisphere baseline correlation `rho0 in (0, 1)`. -/
noncomputable def callosalCoupledMI (kappa rho0 : ℝ) : ℝ :=
  ieegGaussianMI2x2 (kappa * rho0)

/-- Continuous asymptotic clinical cohort size `C / d^2` for effect size `d > 0` and power
    constant `C = 2 * (z_alpha + z_beta)^2 > 0`. -/
noncomputable def requiredCohortSize (d C : ℝ) : ℝ :=
  C / (d ^ 2)

/-- **Headline Theorem 4 (`thm_ieeg_callosotomy_monotonic_coupling_and_power_bound`):**
    Scope: Proves that cortical inter-hemispheric mutual information `callosalCoupledMI kappa rho0`
    vanishes at complete callosotomy `kappa = 0`, is strictly positive for every partial/intact
    coupling `0 < kappa <= 1` when `0 < rho0 < 1`, increases strictly monotonically in `kappa`,
    and that required clinical sample size `C / d^2` is strictly positive and strictly decreasing
    in effect size `d > 0`.
    Does not prove: Finite-sample non-normal small-N power adjustments beyond the asymptotic bound. -/
theorem thm_ieeg_callosotomy_monotonic_coupling_and_power_bound :
    (∀ rho0 : ℝ, callosalCoupledMI 0 rho0 = 0) ∧
    (∀ kappa rho0 : ℝ, 0 < kappa → kappa ≤ 1 → 0 < rho0 → rho0 < 1 →
      0 < callosalCoupledMI kappa rho0) ∧
    (∀ k1 k2 rho0 : ℝ, 0 ≤ k1 → k1 < k2 → k2 ≤ 1 → 0 < rho0 → rho0 < 1 →
      callosalCoupledMI k1 rho0 < callosalCoupledMI k2 rho0) ∧
    (∀ d1 d2 C : ℝ, 0 < C → 0 < d1 → d1 < d2 →
      0 < requiredCohortSize d2 C ∧ requiredCohortSize d2 C < requiredCohortSize d1 C) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro rho0
    unfold callosalCoupledMI ieegGaussianMI2x2
    simp
  · intro kappa rho0 hkPos hkLe1 hrPos hrLt1
    have hProdPos : 0 < kappa * rho0 := mul_pos hkPos hrPos
    have hProdLt1 : kappa * rho0 < 1 := by nlinarith
    have hSqPos : 0 < (kappa * rho0) ^ 2 := sq_pos_of_pos hProdPos
    have hSqLt1 : (kappa * rho0) ^ 2 < 1 := by nlinarith
    have hLogNeg : Real.log (1 - (kappa * rho0) ^ 2) < 0 :=
      Real.log_neg (by linarith) (by linarith)
    unfold callosalCoupledMI ieegGaussianMI2x2
    linarith
  · intro k1 k2 rho0 hk1 h12 hk2 hrPos hrLt1
    have hP1Nonneg : 0 ≤ k1 * rho0 := mul_nonneg hk1 (le_of_lt hrPos)
    have hP1LtP2 : k1 * rho0 < k2 * rho0 := mul_lt_mul_of_pos_right h12 hrPos
    have hP2Lt1 : k2 * rho0 < 1 := by nlinarith
    have hSqLt : (k1 * rho0) ^ 2 < (k2 * rho0) ^ 2 := by nlinarith
    have hOneMinus2Pos : 0 < 1 - (k2 * rho0) ^ 2 := by nlinarith
    have hOneMinusLt : 1 - (k2 * rho0) ^ 2 < 1 - (k1 * rho0) ^ 2 := by linarith
    have hLogLt : Real.log (1 - (k2 * rho0) ^ 2) < Real.log (1 - (k1 * rho0) ^ 2) :=
      Real.log_lt_log hOneMinus2Pos hOneMinusLt
    unfold callosalCoupledMI ieegGaussianMI2x2
    linarith
  · intro d1 d2 C hC hd1 h12
    have hd2Pos : 0 < d2 := lt_trans hd1 h12
    have hSq1Pos : 0 < d1 ^ 2 := sq_pos_of_pos hd1
    have hSq2Pos : 0 < d2 ^ 2 := sq_pos_of_pos hd2Pos
    have hSqLt : d1 ^ 2 < d2 ^ 2 := by nlinarith
    unfold requiredCohortSize
    refine ⟨div_pos hC hSq2Pos, ?_⟩
    rw [div_lt_div_iff₀ hSq2Pos hSq1Pos]
    nlinarith

/-! ## Section 5: Orthogonal Affective Axis Projection and Collinearity Variance Inflation -/

/-- Gram determinant `1 - c^2` of two standardized neural/affective axes with inner product `c`. -/
def affectiveGramDet (c : ℝ) : ℝ := 1 - c ^ 2

/-- Variance inflation factor `1 / (1 - c^2)` for bivariate OLS regression on two standardized
    affective axes with correlation `c` (`|c| < 1`). -/
noncomputable def affectiveVIF (c : ℝ) : ℝ := 1 / (1 - c ^ 2)

/-- **Headline Theorem 5 (`thm_ieeg_orthogonal_affective_axis_projection`):**
    Scope: Proves that orthogonal standardized affective axes (`c = 0`) achieve unit Gram
    determinant (`1`) and minimal variance inflation factor (`VIF = 1`), whereas any nonzero
    collinear coupling (`c ≠ 0, c^2 < 1`) strictly contracts the Gram determinant (`0 < 1 - c^2 < 1`),
    strictly inflates `VIF > 1`, and increases `VIF` strictly monotonically with `|c|` on `[0, 1)`.
    Does not prove: Empirical orthogonality of human affective EEG ratings across arbitrary tasks. -/
theorem thm_ieeg_orthogonal_affective_axis_projection :
    (affectiveGramDet 0 = 1 ∧ affectiveVIF 0 = 1) ∧
    (∀ c : ℝ, c ≠ 0 → c ^ 2 < 1 →
      0 < affectiveGramDet c ∧ affectiveGramDet c < 1 ∧ 1 < affectiveVIF c) ∧
    (∀ c1 c2 : ℝ, 0 ≤ c1 → c1 < c2 → c2 < 1 →
      affectiveGramDet c2 < affectiveGramDet c1 ∧ affectiveVIF c1 < affectiveVIF c2) := by
  refine ⟨?_, ?_, ?_⟩
  · unfold affectiveGramDet affectiveVIF
    norm_num
  · intro c hcNe0 hc2Lt1
    have hc2Pos : 0 < c ^ 2 := sq_pos_of_ne_zero hcNe0
    have hDetPos : 0 < 1 - c ^ 2 := by linarith
    have hDetLt1 : 1 - c ^ 2 < 1 := by linarith
    unfold affectiveGramDet affectiveVIF
    refine ⟨hDetPos, hDetLt1, ?_⟩
    rw [one_lt_div hDetPos]
    exact hDetLt1
  · intro c1 c2 hc1 h12 hc2
    have hSqLt : c1 ^ 2 < c2 ^ 2 := by nlinarith
    have hDet2Pos : 0 < 1 - c2 ^ 2 := by nlinarith
    have hDet1Pos : 0 < 1 - c1 ^ 2 := by nlinarith
    unfold affectiveGramDet affectiveVIF
    refine ⟨by linarith, ?_⟩
    rw [div_lt_div_iff₀ hDet1Pos hDet2Pos]
    linarith

end IntracranialECoGSourceEEGAndCallosotomy
end Vibe
