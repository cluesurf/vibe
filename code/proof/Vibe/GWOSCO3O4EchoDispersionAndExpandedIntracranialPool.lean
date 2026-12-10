module

public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# GWOSC O1-O4 Echo/Dispersion Audit and Expanded Multi-Site Intracranial Neural Pool

Scope: Constructive Lean `4.35.0` formalization of five structural theorems accompanying
`code/compute/physics/gwosc-o3o4-and-expanded-intracranial-rust/`,
`code/compute/physics/gwosc-o3o4-and-expanded-intracranial.ts`, and
`test/verify/gwosc-o3o4-and-expanded-intracranial.ts`:
1. Exact `D_4` quartic `O(E^4 / M_Pl^4)` gravitational-wave dispersion suppression over
   generic quadratic `O(E^2 / M_Pl^2)` dispersion (`deltaPhi4 / deltaPhi2 = (alpha4 / alpha2) *
   (E / M_Pl)^2`), quantitative LIGO-band suppression (`<= 10^{-60}` whenever `E / M_Pl <= 10^{-30}`),
   and strict monotonicity of the 95% CL upper bound `alpha4_upper` in luminosity distance and
   frequency.
2. Exact Kerr horizon radius `r_+(M, chi) = M * (1 + sqrt(1 - chi^2))` bounds and spin
   monotonicity, strict monotonicity of the tortoise-cavity echo delay `deltaT_echo(M, chi, L_cav)`
   in both remnant mass `M` and spin `chi`, exact harmonic echo-comb periodicity
   `cos(2 * pi * f_echo * (t + n * deltaT_echo)) = cos(2 * pi * f_echo * t)`, and exact
   Phipson-Smyth time-slide empirical p-value bounds `(k + 1) / (N_slides + 1) in (0, 1]`.
3. Exact multi-site Stouffer inverse-variance/sample-size weight normalization (`sum w_i^2 = 1`),
   exact sample-size expansion SNR gain (`sqrt(N_expanded / N_base) > sqrt(2)` for `N_expanded >= 40`
   over `N_base = 19`), and exact subject-duplication variance-inflation obstruction proving that
   sharing `m > 0` positively correlated subjects (`rho > 0`) strictly inflates null Stouffer
   variance to `1 + 2 * (m / (n1 + n2)) * rho > 1` whereas exact deduplication (`m = 0`) restores
   exact unit variance `1`.
4. Exact Cochran's `Q` weighted least-squares decomposition
   `sum w_i (y_i - mu)^2 = Q + (sum w_i) * (mu - y_bar)^2`, non-negativity and zero-iff-equality
   characterization of `Q`, and exact Higgins `I^2(Q, df) = max(0, (Q - df) / Q)` bounds in `[0, 1)`
   with strict monotonicity for `Q > df`.
5. Constructive countermodel independence proof showing that (a) a non-detection GWOSC upper bound
   `0 <= A_echo <= A_upper` is consistent with both classical GR (`A_echo = 0`) and sub-threshold
   Planckian horizon reflectivity (`0 < A_echo <= A_upper`), and (b) retrospective multi-site
   intracranial and TMS-EEG cohorts do not uniquely determine un-ingested prospective surgical
   callosotomy TMS-EEG outcomes.

Does not prove: Empirical detection of gravitational-wave horizon echoes in LIGO/Virgo O1-O4 data
(our audit reports `echo_detected = false` with frequentist synthetic-injection 95% CL upper bounds),
non-Gaussian detector glitch distributions outside the empirical H1-L1 time-slide null, cross-paradigm
effect-size homogeneity across propofol anesthesia (`ds004370`, `ds005620`), awake focal motor DCS
(`ds006519`), and epileptic ictal onset (`ds003029`), or completion of prospective human surgical
callosotomy TMS-EEG enrollment (`prospective_callosotomy_tms_eeg_ingested = false`).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace GWOSCO3O4EchoDispersionAndExpandedIntracranialPool

open scoped BigOperators

/-! ## Section 1: Exact `D_4` Quartic `O(E^4/M_Pl^4)` Dispersion Suppression Over Quadratic `O(E^2/M_Pl^2)` -/

/-- Leading quadratic `O(E^2 / M_Pl^2)` gravitational-wave dispersion phase shift across
    effective propagation baseline `D` at graviton energy `E` and Planck scale `MPl`. -/
noncomputable def gwDispersionPhase2 (alpha2 D E MPl : ℝ) : ℝ :=
  alpha2 * D * (E / MPl) ^ 2

/-- `D_4`-isotropic quartic `O(E^4 / M_Pl^4)` gravitational-wave dispersion phase shift across
    effective propagation baseline `D` at graviton energy `E` and Planck scale `MPl`. -/
noncomputable def gwDispersionPhase4 (alpha4 D E MPl : ℝ) : ℝ :=
  alpha4 * D * (E / MPl) ^ 4

/-- Exact upper bound on the quartic dispersion coefficient `alpha_4` implied by a phase-residual
    ceiling `sigmaPhi` over baseline `D` at energy `E`. -/
noncomputable def gwAlpha4UpperBound (sigmaPhi D E MPl : ℝ) : ℝ :=
  sigmaPhi / (D * (E / MPl) ^ 4)

/-- **Headline Theorem 1 (`thm_d4_quartic_dispersion_suppression_over_quadratic`):**
    Scope: Proves exact quartic-to-quadratic dispersion ratio `(alpha4 / alpha2) * (E / MPl)^2`,
    strict sub-Planckian suppression `0 < deltaPhi4 < deltaPhi2` whenever `0 < E < MPl` and
    `0 < alpha4 <= alpha2`, quantitative LIGO-band suppression `deltaPhi4 <= 10^{-60} * deltaPhi2`
    at `E / MPl <= 10^{-30}` (`alpha4 = alpha2`), exact recovery of `sigmaPhi` at
    `alpha4 = gwAlpha4UpperBound`, and strict tightening (monotone decrease) of `alpha4_upper`
    with both baseline distance `D` and graviton energy `E`.
    Does not prove: Detector noise calibration or waveform-systematic error budgets in GWOSC data. -/
theorem thm_d4_quartic_dispersion_suppression_over_quadratic :
    (∀ alpha2 alpha4 D E MPl : ℝ,
      0 < alpha2 → 0 < alpha4 → 0 < D → 0 < E → 0 < MPl →
      gwDispersionPhase4 alpha4 D E MPl / gwDispersionPhase2 alpha2 D E MPl =
        (alpha4 / alpha2) * (E / MPl) ^ 2) ∧
    (∀ alpha2 alpha4 D E MPl : ℝ,
      0 < alpha4 → alpha4 ≤ alpha2 → 0 < D → 0 < E → E < MPl →
      0 < gwDispersionPhase4 alpha4 D E MPl ∧
      gwDispersionPhase4 alpha4 D E MPl < gwDispersionPhase2 alpha2 D E MPl) ∧
    (∀ alpha D E MPl : ℝ,
      0 < alpha → 0 < D → 0 < E → 0 < MPl → E / MPl ≤ (1 : ℝ) / (10 : ℝ) ^ 30 →
      gwDispersionPhase4 alpha D E MPl ≤
        ((1 : ℝ) / (10 : ℝ) ^ 60) * gwDispersionPhase2 alpha D E MPl) ∧
    (∀ sigmaPhi D E MPl : ℝ,
      0 < sigmaPhi → 0 < D → 0 < E → 0 < MPl →
      gwDispersionPhase4 (gwAlpha4UpperBound sigmaPhi D E MPl) D E MPl = sigmaPhi) ∧
    (∀ sigmaPhi D1 D2 E1 E2 MPl : ℝ,
      0 < sigmaPhi → 0 < D1 → D1 < D2 → 0 < E1 → E1 < E2 → 0 < MPl →
      gwAlpha4UpperBound sigmaPhi D2 E1 MPl < gwAlpha4UpperBound sigmaPhi D1 E1 MPl ∧
      gwAlpha4UpperBound sigmaPhi D1 E2 MPl < gwAlpha4UpperBound sigmaPhi D1 E1 MPl) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro alpha2 alpha4 D E MPl ha2 ha4 hD hE hM
    unfold gwDispersionPhase4 gwDispersionPhase2
    have hEM : E / MPl ≠ 0 := ne_of_gt (div_pos hE hM)
    have hDNe : D ≠ 0 := ne_of_gt hD
    have ha2Ne : alpha2 ≠ 0 := ne_of_gt ha2
    field_simp [hEM, hDNe, ha2Ne]
  · intro alpha2 alpha4 D E MPl ha4 hle hD hE hEM
    have hM : 0 < MPl := lt_trans hE hEM
    have hRatioPos : 0 < E / MPl := div_pos hE hM
    have hRatioLt1 : E / MPl < 1 := (div_lt_one hM).2 hEM
    have hSqPos : 0 < (E / MPl) ^ 2 := sq_pos_of_pos hRatioPos
    have hSqLt1 : (E / MPl) ^ 2 < 1 := by nlinarith
    have hPow4Pos : 0 < (E / MPl) ^ 4 := by positivity
    unfold gwDispersionPhase4 gwDispersionPhase2
    refine ⟨by positivity, ?_⟩
    have hPow4Lt2 : (E / MPl) ^ 4 < (E / MPl) ^ 2 := by
      have hEq : (E / MPl) ^ 4 = (E / MPl) ^ 2 * (E / MPl) ^ 2 := by ring
      rw [hEq]
      nlinarith
    have hStep1 : alpha4 * D * (E / MPl) ^ 4 < alpha4 * D * (E / MPl) ^ 2 := by
      exact mul_lt_mul_of_pos_left hPow4Lt2 (mul_pos ha4 hD)
    have hStep2 : alpha4 * D * (E / MPl) ^ 2 ≤ alpha2 * D * (E / MPl) ^ 2 := by
      have hCoef : 0 ≤ D * (E / MPl) ^ 2 := by positivity
      nlinarith
    exact lt_of_lt_of_le hStep1 hStep2
  · intro alpha D E MPl ha hD hE hM hSmall
    have hRatioNonneg : 0 ≤ E / MPl := le_of_lt (div_pos hE hM)
    have hSqLe : (E / MPl) ^ 2 ≤ ((1 : ℝ) / (10 : ℝ) ^ 30) ^ 2 :=
      pow_le_pow_left₀ hRatioNonneg hSmall 2
    have hTen : ((1 : ℝ) / (10 : ℝ) ^ 30) ^ 2 = (1 : ℝ) / (10 : ℝ) ^ 60 := by norm_num
    rw [hTen] at hSqLe
    unfold gwDispersionPhase4 gwDispersionPhase2
    have hEq : alpha * D * (E / MPl) ^ 4 = (alpha * D * (E / MPl) ^ 2) * (E / MPl) ^ 2 := by ring
    rw [hEq]
    have hBasePos : 0 ≤ alpha * D * (E / MPl) ^ 2 := by positivity
    nlinarith
  · intro sigmaPhi D E MPl _hs hD hE hM
    unfold gwDispersionPhase4 gwAlpha4UpperBound
    have hDenNe : D * (E / MPl) ^ 4 ≠ 0 := ne_of_gt (mul_pos hD (pow_pos (div_pos hE hM) 4))
    field_simp [hDenNe]
  · intro sigmaPhi D1 D2 E1 E2 MPl hs hD1 hD12 hE1 hE12 hM
    have hE1Pos : 0 < (E1 / MPl) ^ 4 := pow_pos (div_pos hE1 hM) 4
    have hE2Pos : 0 < (E2 / MPl) ^ 4 := pow_pos (div_pos (lt_trans hE1 hE12) hM) 4
    have hE1LtE2 : E1 / MPl < E2 / MPl := div_lt_div_of_pos_right hE12 hM
    have hPow4Lt : (E1 / MPl) ^ 4 < (E2 / MPl) ^ 4 :=
      pow_lt_pow_left₀ hE1LtE2 (le_of_lt (div_pos hE1 hM)) (by decide)
    unfold gwAlpha4UpperBound
    refine ⟨?_, ?_⟩
    · rw [div_lt_div_iff₀ (mul_pos (lt_trans hD1 hD12) hE1Pos) (mul_pos hD1 hE1Pos)]
      have h1 : D1 * (E1 / MPl) ^ 4 < D2 * (E1 / MPl) ^ 4 := mul_lt_mul_of_pos_right hD12 hE1Pos
      exact mul_lt_mul_of_pos_left h1 hs
    · rw [div_lt_div_iff₀ (mul_pos hD1 hE2Pos) (mul_pos hD1 hE1Pos)]
      have h2 : D1 * (E1 / MPl) ^ 4 < D1 * (E2 / MPl) ^ 4 := mul_lt_mul_of_pos_left hPow4Lt hD1
      exact mul_lt_mul_of_pos_left h2 hs

/-! ## Section 2: Kerr Horizon Echo Comb Periodicity and Empirical Time-Slide Null Floor -/

/-- Kerr outer horizon radius `r_+(M, chi) = M * (1 + sqrt(1 - chi^2))` in geometric units. -/
noncomputable def kerrHorizonRadius (M chi : ℝ) : ℝ :=
  M * (1 + Real.sqrt (1 - chi ^ 2))

/-- Kerr proper-Planck-distance tortoise-cavity horizon-echo round-trip delay
    `deltaT_echo(M, chi, L_cav) = 4 * M * (1 + 1 / sqrt(1 - chi^2)) * L_cav`,
    corresponding to proper wall distance `d_proper = l_Pl` (coordinate `Delta r ~ l_Pl^2 / (4 r_+)`)
    with logarithmic cavity depth `L_cav = log(r_+ / l_Pl) > 0`. -/
noncomputable def kerrEchoDelay (M chi Lcav : ℝ) : ℝ :=
  4 * M * (1 + 1 / Real.sqrt (1 - chi ^ 2)) * Lcav

/-- Fundamental harmonic echo-comb frequency `f_echo = 1 / deltaT_echo`. -/
noncomputable def kerrEchoCombFreq (deltaT : ℝ) : ℝ :=
  1 / deltaT

/-- Phipson-Smyth empirical permutation / time-slide p-value `(k + 1) / (N_slides + 1)`. -/
noncomputable def timeSlideEmpiricalP (kExceed nSlides : ℕ) : ℝ :=
  ((kExceed : ℝ) + 1) / ((nSlides : ℝ) + 1)

/-- **Headline Theorem 2 (`thm_kerr_echo_comb_periodicity_and_timeslide_false_alarm`):**
    Scope: Proves constructively that for every Kerr remnant with `M > 0` and `0 <= chi < 1`:
    1. `M < r_+(M, chi) <= 2 * M` with Schwarzschild limit `r_+(M, 0) = 2 * M` and strict decrease
       in spin `chi`.
    2. Echo delay `kerrEchoDelay M chi Lcav` is strictly positive and strictly increasing in both
       remnant mass `M` and spin `chi`.
    3. The echo comb cosine template `cos(2 * pi * f_echo * t)` is strictly periodic with period
       `deltaT_echo` for every natural harmonic index `n`.
    4. The empirical time-slide p-value `(k + 1) / (N_slides + 1)` lies strictly in `(0, 1]`,
       never collapses to `0`, and equals `1 / 101` at `k = 0, N_slides = 100`.
    Does not prove: Presence of reflective near-horizon boundary conditions in astrophysical black holes. -/
theorem thm_kerr_echo_comb_periodicity_and_timeslide_false_alarm :
    (∀ M chi : ℝ, 0 < M → 0 ≤ chi → chi < 1 →
      M < kerrHorizonRadius M chi ∧ kerrHorizonRadius M chi ≤ 2 * M ∧
      kerrHorizonRadius M 0 = 2 * M) ∧
    (∀ M chi1 chi2 : ℝ, 0 < M → 0 ≤ chi1 → chi1 < chi2 → chi2 < 1 →
      kerrHorizonRadius M chi2 < kerrHorizonRadius M chi1) ∧
    (∀ M1 M2 chi1 chi2 Lcav : ℝ,
      0 < M1 → M1 < M2 → 0 ≤ chi1 → chi1 < chi2 → chi2 < 1 → 0 < Lcav →
      0 < kerrEchoDelay M1 chi1 Lcav ∧
      kerrEchoDelay M1 chi1 Lcav < kerrEchoDelay M2 chi1 Lcav ∧
      kerrEchoDelay M1 chi1 Lcav < kerrEchoDelay M1 chi2 Lcav) ∧
    (∀ (deltaT t : ℝ) (n : ℕ), 0 < deltaT →
      Real.cos (2 * Real.pi * kerrEchoCombFreq deltaT * (t + (n : ℝ) * deltaT)) =
        Real.cos (2 * Real.pi * kerrEchoCombFreq deltaT * t)) ∧
    (∀ k N : ℕ, k ≤ N →
      0 < timeSlideEmpiricalP k N ∧
      timeSlideEmpiricalP k N ≤ 1 ∧
      timeSlideEmpiricalP 0 N ≤ timeSlideEmpiricalP k N) ∧
    timeSlideEmpiricalP 0 100 = (1 : ℝ) / 101 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro M chi hM hchi0 hchi1
    have h1SubPos : 0 < 1 - chi ^ 2 := by nlinarith
    have h1SubLe1 : 1 - chi ^ 2 ≤ 1 := by nlinarith
    have hSqrtPos : 0 < Real.sqrt (1 - chi ^ 2) := Real.sqrt_pos.mpr h1SubPos
    have hSqrtLe1 : Real.sqrt (1 - chi ^ 2) ≤ 1 := by
      calc Real.sqrt (1 - chi ^ 2) ≤ Real.sqrt 1 := Real.sqrt_le_sqrt h1SubLe1
        _ = 1 := Real.sqrt_one
    unfold kerrHorizonRadius
    refine ⟨by nlinarith, by nlinarith, ?_⟩
    norm_num
    ring
  · intro M chi1 chi2 hM hchi1 h12 hchi2
    have hSqLt : chi1 ^ 2 < chi2 ^ 2 := by nlinarith
    have hSubLt : 1 - chi2 ^ 2 < 1 - chi1 ^ 2 := by linarith
    have hSubPos2 : 0 ≤ 1 - chi2 ^ 2 := by nlinarith
    have hSqrtLt : Real.sqrt (1 - chi2 ^ 2) < Real.sqrt (1 - chi1 ^ 2) :=
      Real.sqrt_lt_sqrt hSubPos2 hSubLt
    unfold kerrHorizonRadius
    nlinarith
  · intro M1 M2 chi1 chi2 Lcav hM1 hM12 hchi1 h12 hchi2 hL
    have hSub1Pos : 0 < 1 - chi1 ^ 2 := by nlinarith
    have hSub2Pos : 0 < 1 - chi2 ^ 2 := by nlinarith
    have hSqrt1Pos : 0 < Real.sqrt (1 - chi1 ^ 2) := Real.sqrt_pos.mpr hSub1Pos
    have hSqrt2Pos : 0 < Real.sqrt (1 - chi2 ^ 2) := Real.sqrt_pos.mpr hSub2Pos
    have hSqrtLt : Real.sqrt (1 - chi2 ^ 2) < Real.sqrt (1 - chi1 ^ 2) :=
      Real.sqrt_lt_sqrt (le_of_lt hSub2Pos) (by nlinarith)
    have hInvLt : 1 / Real.sqrt (1 - chi1 ^ 2) < 1 / Real.sqrt (1 - chi2 ^ 2) := by
      rw [div_lt_div_iff₀ hSqrt1Pos hSqrt2Pos]
      linarith
    have hFactor1Pos : 0 < 1 + 1 / Real.sqrt (1 - chi1 ^ 2) := by positivity
    unfold kerrEchoDelay
    refine ⟨by positivity, ?_, ?_⟩
    · have hMul : 4 * M1 * (1 + 1 / Real.sqrt (1 - chi1 ^ 2)) <
          4 * M2 * (1 + 1 / Real.sqrt (1 - chi1 ^ 2)) := by nlinarith
      exact mul_lt_mul_of_pos_right hMul hL
    · have hMul : 4 * M1 * (1 + 1 / Real.sqrt (1 - chi1 ^ 2)) <
          4 * M1 * (1 + 1 / Real.sqrt (1 - chi2 ^ 2)) := by nlinarith
      exact mul_lt_mul_of_pos_right hMul hL
  · intro deltaT t n hdT
    unfold kerrEchoCombFreq
    have hdTNe : deltaT ≠ 0 := ne_of_gt hdT
    have hArg :
        2 * Real.pi * (1 / deltaT) * (t + (n : ℝ) * deltaT) =
          2 * Real.pi * (1 / deltaT) * t + (n : ℝ) * (2 * Real.pi) := by
      field_simp [hdTNe]
    rw [hArg]
    exact Real.cos_add_nat_mul_two_pi (2 * Real.pi * (1 / deltaT) * t) n
  · intro k N hkN
    unfold timeSlideEmpiricalP
    have hDenPos : 0 < (N : ℝ) + 1 := by positivity
    have hkLe : (k : ℝ) ≤ (N : ℝ) := by exact_mod_cast hkN
    refine ⟨by positivity, ?_, ?_⟩
    · rw [div_le_one hDenPos]
      linarith
    · rw [div_le_div_iff₀ hDenPos hDenPos]
      have hkNonneg : (0 : ℝ) ≤ (k : ℝ) := by positivity
      simp only [Nat.cast_zero, zero_add]
      nlinarith
  · unfold timeSlideEmpiricalP
    norm_num

/-! ## Section 3: Multi-Site Stouffer Pooling Variance and Subject-Deduplication Obstruction -/

/-- Exact null variance of naive 2-cohort Stouffer pooling (`w1 = sqrt(n1 / (n1 + n2))`,
    `w2 = sqrt(n2 / (n1 + n2))`) when `m` subjects overlap with positive within-subject
    correlation `rho`: `Var(w1 Z1 + w2 Z2) = 1 + 2 * (m / (n1 + n2)) * rho`. -/
noncomputable def stoufferNullVarianceWithOverlap (n1 n2 m rho : ℝ) : ℝ :=
  let w1 := Real.sqrt (n1 / (n1 + n2))
  let w2 := Real.sqrt (n2 / (n1 + n2))
  w1 ^ 2 + w2 ^ 2 + 2 * w1 * w2 * ((m / Real.sqrt (n1 * n2)) * rho)

/-- **Headline Theorem 3 (`thm_stouffer_multisite_pooling_variance_and_deduplication_obstruction`):**
    Scope: Proves constructively:
    1. Exact general `K`-site Stouffer weight normalization `sum_i (sqrt(n_i / N_tot))^2 = 1`
       whenever `n_i >= 0` and `N_tot = sum_i n_i > 0`.
    2. Exact subject-deduplication identity: for any two cohorts `n1, n2 > 0` sharing `m` subjects
       with correlation `rho`, `stoufferNullVarianceWithOverlap n1 n2 m rho = 1 + 2 * (m / (n1 + n2)) * rho`.
    3. Exact variance-inflation obstruction: `m = 0` (exact subject-ID deduplication) gives unit
       null variance `= 1`, whereas any un-deduplicated overlap `m > 0` with `rho > 0` strictly
       inflates null variance `> 1` (producing anti-conservative z-scores).
    4. Exact sample-size expansion SNR gain: expanding independent human subjects from `N_base = 19`
       to any `N_exp >= 40` increases expected Stouffer SNR `sqrt(N_exp / 19)` strictly above
       `sqrt(2)` (over `41%` sensitivity gain at fixed per-subject effect size).
    Does not prove: Homogeneity of effect sizes across heterogeneous recording paradigms. -/
theorem thm_stouffer_multisite_pooling_variance_and_deduplication_obstruction :
    (∀ {ι : Type} (s : Finset ι) (n : ι → ℝ),
      (∀ i ∈ s, 0 ≤ n i) → 0 < ∑ i ∈ s, n i →
      ∑ i ∈ s, (Real.sqrt (n i / ∑ j ∈ s, n j)) ^ 2 = 1) ∧
    (∀ n1 n2 m rho : ℝ, 0 < n1 → 0 < n2 →
      stoufferNullVarianceWithOverlap n1 n2 m rho = 1 + 2 * (m / (n1 + n2)) * rho) ∧
    (∀ n1 n2 rho : ℝ, 0 < n1 → 0 < n2 →
      stoufferNullVarianceWithOverlap n1 n2 0 rho = 1) ∧
    (∀ n1 n2 m rho : ℝ, 0 < n1 → 0 < n2 → 0 < m → 0 < rho →
      1 < stoufferNullVarianceWithOverlap n1 n2 m rho) ∧
    (∀ nExp : ℝ, (40 : ℝ) ≤ nExp →
      Real.sqrt 2 < Real.sqrt (nExp / 19)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro ι s n hn hSumPos
    have hCon :
        ∑ i ∈ s, (Real.sqrt (n i / ∑ j ∈ s, n j)) ^ 2 =
          ∑ i ∈ s, n i * (∑ j ∈ s, n j)⁻¹ := by
      refine Finset.sum_congr rfl fun i hi => ?_
      rw [Real.sq_sqrt (div_nonneg (hn i hi) (le_of_lt hSumPos)), div_eq_mul_inv]
    rw [hCon, ← Finset.sum_mul, mul_inv_cancel₀ (ne_of_gt hSumPos)]
  · intro n1 n2 m rho hn1 hn2
    have hSumPos : 0 < n1 + n2 := by linarith
    have hProdPos : 0 < n1 * n2 := mul_pos hn1 hn2
    have hSq1 : Real.sqrt (n1 / (n1 + n2)) ^ 2 = n1 / (n1 + n2) :=
      Real.sq_sqrt (div_nonneg (le_of_lt hn1) (le_of_lt hSumPos))
    have hSq2 : Real.sqrt (n2 / (n1 + n2)) ^ 2 = n2 / (n1 + n2) :=
      Real.sq_sqrt (div_nonneg (le_of_lt hn2) (le_of_lt hSumPos))
    have hProdSqrt :
        Real.sqrt (n1 / (n1 + n2)) * Real.sqrt (n2 / (n1 + n2)) =
          Real.sqrt (n1 * n2) / (n1 + n2) := by
      rw [← Real.sqrt_mul (div_nonneg (le_of_lt hn1) (le_of_lt hSumPos))]
      have hSumNe : n1 + n2 ≠ 0 := ne_of_gt hSumPos
      have hMulEq : (n1 / (n1 + n2)) * (n2 / (n1 + n2)) = (n1 * n2) / (n1 + n2) ^ 2 := by
        field_simp [hSumNe]
      rw [hMulEq, Real.sqrt_div (le_of_lt hProdPos), Real.sqrt_sq (le_of_lt hSumPos)]
    unfold stoufferNullVarianceWithOverlap
    dsimp only
    rw [hSq1, hSq2]
    have hCross :
        2 * Real.sqrt (n1 / (n1 + n2)) * Real.sqrt (n2 / (n1 + n2)) *
            (m / Real.sqrt (n1 * n2) * rho) =
          2 * (m / (n1 + n2)) * rho := by
      have hAssoc :
          2 * Real.sqrt (n1 / (n1 + n2)) * Real.sqrt (n2 / (n1 + n2)) =
            2 * (Real.sqrt (n1 / (n1 + n2)) * Real.sqrt (n2 / (n1 + n2))) := by ring
      rw [hAssoc, hProdSqrt]
      have hSqrtNe : Real.sqrt (n1 * n2) ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr hProdPos)
      have hSumNe : n1 + n2 ≠ 0 := ne_of_gt hSumPos
      field_simp [hSqrtNe, hSumNe]
    rw [hCross]
    have hSum1 : n1 / (n1 + n2) + n2 / (n1 + n2) = 1 := by
      have hSumNe : n1 + n2 ≠ 0 := ne_of_gt hSumPos
      field_simp [hSumNe]
    linarith
  · intro n1 n2 rho hn1 hn2
    have hSumPos : 0 < n1 + n2 := by linarith
    have hSq1 : Real.sqrt (n1 / (n1 + n2)) ^ 2 = n1 / (n1 + n2) :=
      Real.sq_sqrt (div_nonneg (le_of_lt hn1) (le_of_lt hSumPos))
    have hSq2 : Real.sqrt (n2 / (n1 + n2)) ^ 2 = n2 / (n1 + n2) :=
      Real.sq_sqrt (div_nonneg (le_of_lt hn2) (le_of_lt hSumPos))
    unfold stoufferNullVarianceWithOverlap
    dsimp only
    rw [hSq1, hSq2]
    have hSumNe : n1 + n2 ≠ 0 := ne_of_gt hSumPos
    field_simp [hSumNe]
    ring
  · intro n1 n2 m rho hn1 hn2 hm hrho
    have hSumPos : 0 < n1 + n2 := by linarith
    have hProdPos : 0 < n1 * n2 := mul_pos hn1 hn2
    have hSq1 : Real.sqrt (n1 / (n1 + n2)) ^ 2 = n1 / (n1 + n2) :=
      Real.sq_sqrt (div_nonneg (le_of_lt hn1) (le_of_lt hSumPos))
    have hSq2 : Real.sqrt (n2 / (n1 + n2)) ^ 2 = n2 / (n1 + n2) :=
      Real.sq_sqrt (div_nonneg (le_of_lt hn2) (le_of_lt hSumPos))
    unfold stoufferNullVarianceWithOverlap
    dsimp only
    rw [hSq1, hSq2]
    have hSum1 : n1 / (n1 + n2) + n2 / (n1 + n2) = 1 := by
      have hSumNe : n1 + n2 ≠ 0 := ne_of_gt hSumPos
      field_simp [hSumNe]
    have hTermPos :
        0 < 2 * Real.sqrt (n1 / (n1 + n2)) * Real.sqrt (n2 / (n1 + n2)) *
          (m / Real.sqrt (n1 * n2) * rho) := by
      have h1 : 0 < Real.sqrt (n1 / (n1 + n2)) := Real.sqrt_pos.mpr (div_pos hn1 hSumPos)
      have h2 : 0 < Real.sqrt (n2 / (n1 + n2)) := Real.sqrt_pos.mpr (div_pos hn2 hSumPos)
      have h3 : 0 < Real.sqrt (n1 * n2) := Real.sqrt_pos.mpr hProdPos
      positivity
    linarith
  · intro nExp hn
    have hGt : (2 : ℝ) < nExp / 19 := by linarith
    exact Real.sqrt_lt_sqrt (by norm_num) hGt

/-! ## Section 4: Cochran's `Q` Multi-Site Heterogeneity Decomposition and Higgins `I^2` Bounds -/

/-- Inverse-variance weighted mean `y_bar = (sum w_i y_i) / (sum w_i)` across a finite set of sites. -/
noncomputable def weightedSiteMean {ι : Type} (s : Finset ι) (w y : ι → ℝ) : ℝ :=
  (∑ i ∈ s, w i * y i) / (∑ i ∈ s, w i)

/-- Cochran's heterogeneity statistic `Q = sum_i w_i * (y_i - y_bar)^2`. -/
noncomputable def cochranQ {ι : Type} (s : Finset ι) (w y : ι → ℝ) : ℝ :=
  let yBar := weightedSiteMean s w y
  ∑ i ∈ s, w i * (y i - yBar) ^ 2

/-- Higgins' multi-site inconsistency index `I^2(Q, df) = max(0, (Q - df) / Q)`. -/
noncomputable def higginsISquared (Q df : ℝ) : ℝ :=
  max (0 : ℝ) ((Q - df) / Q)

/-- **Headline Theorem 4 (`thm_cochran_q_heterogeneity_and_i_squared_bounds`):**
    Scope: Proves constructively for any finite collection of clinical sites `s` with strictly
    positive weights `w i > 0` and site effects `y i`:
    1. Exact weighted least-squares orthogonality decomposition:
       `sum_i w_i (y_i - mu)^2 = cochranQ s w y + (sum_i w_i) * (mu - y_bar)^2`.
    2. Non-negativity `0 <= cochranQ s w y`, and `cochranQ s w y = 0` iff every site has identical
       effect `y_i = y_bar`.
    3. Exact Higgins `I^2(Q, df)` bounds: `0 <= higginsISquared Q df < 1` for all `Q > 0, df > 0`,
       `higginsISquared Q df = 0` whenever `Q <= df`, and strict monotone increase in `Q` for
       `df < Q1 < Q2`.
    Does not prove: Random-effects normality of between-site true effects `tau^2`. -/
theorem thm_cochran_q_heterogeneity_and_i_squared_bounds :
    (∀ {ι : Type} (s : Finset ι) (w y : ι → ℝ) (mu : ℝ),
      0 < ∑ i ∈ s, w i →
      ∑ i ∈ s, w i * (y i - mu) ^ 2 =
        cochranQ s w y + (∑ i ∈ s, w i) * (mu - weightedSiteMean s w y) ^ 2) ∧
    (∀ {ι : Type} (s : Finset ι) (w y : ι → ℝ),
      (∀ i ∈ s, 0 < w i) →
      0 ≤ cochranQ s w y ∧
      (cochranQ s w y = 0 ↔ ∀ i ∈ s, y i = weightedSiteMean s w y)) ∧
    (∀ Q df : ℝ, 0 < Q → 0 < df →
      0 ≤ higginsISquared Q df ∧ higginsISquared Q df < 1) ∧
    (∀ Q df : ℝ, 0 < Q → Q ≤ df → higginsISquared Q df = 0) ∧
    (∀ Q1 Q2 df : ℝ, 0 < df → df < Q1 → Q1 < Q2 →
      0 < higginsISquared Q1 df ∧ higginsISquared Q1 df < higginsISquared Q2 df) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro ι s w y mu hWPos
    set yBar := weightedSiteMean s w y
    have hCrossZero : ∑ i ∈ s, w i * (y i - yBar) = 0 := by
      have hSplit : ∑ i ∈ s, w i * (y i - yBar) =
          (∑ i ∈ s, w i * y i) - (∑ i ∈ s, w i) * yBar := by
        rw [Finset.sum_mul]
        rw [← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl fun i _ => ?_
        ring
      rw [hSplit]
      change (∑ i ∈ s, w i * y i) - (∑ i ∈ s, w i) * ((∑ i ∈ s, w i * y i) / (∑ i ∈ s, w i)) = 0
      have hWNe : ∑ i ∈ s, w i ≠ 0 := ne_of_gt hWPos
      field_simp [hWNe]
      ring
    have hExpand :
        ∑ i ∈ s, w i * (y i - mu) ^ 2 =
          ∑ i ∈ s, (w i * (y i - yBar) ^ 2 +
            2 * (yBar - mu) * (w i * (y i - yBar)) +
            w i * (mu - yBar) ^ 2) := by
      refine Finset.sum_congr rfl fun i _ => ?_
      ring
    rw [hExpand, Finset.sum_add_distrib, Finset.sum_add_distrib, ← Finset.mul_sum,
        ← Finset.sum_mul, hCrossZero, mul_zero, add_zero]
    rfl
  · intro ι s w y hw
    have hTermNonneg : ∀ i ∈ s, 0 ≤ w i * (y i - weightedSiteMean s w y) ^ 2 := by
      intro i hi
      exact mul_nonneg (le_of_lt (hw i hi)) (sq_nonneg _)
    refine ⟨Finset.sum_nonneg hTermNonneg, ?_⟩
    constructor
    · intro hZero i hi
      have hTermZero : w i * (y i - weightedSiteMean s w y) ^ 2 = 0 :=
        (Finset.sum_eq_zero_iff_of_nonneg hTermNonneg).mp hZero i hi
      have hSqZero : (y i - weightedSiteMean s w y) ^ 2 = 0 := by
        rcases mul_eq_zero.mp hTermZero with hw0 | hsq0
        · exact absurd hw0 (ne_of_gt (hw i hi))
        · exact hsq0
      have hSubZero : y i - weightedSiteMean s w y = 0 := sq_eq_zero_iff.mp hSqZero
      linarith
    · intro hAll
      unfold cochranQ
      dsimp only
      refine Finset.sum_eq_zero fun i hi => ?_
      rw [hAll i hi, sub_self, zero_pow (by decide), mul_zero]
  · intro Q df hQ hdf
    unfold higginsISquared
    refine ⟨le_max_left _ _, max_lt (by norm_num) ?_⟩
    rw [div_lt_one hQ]
    linarith
  · intro Q df hQ hLe
    unfold higginsISquared
    have hDivNonpos : (Q - df) / Q ≤ 0 := div_nonpos_of_nonpos_of_nonneg (by linarith) (le_of_lt hQ)
    exact max_eq_left hDivNonpos
  · intro Q1 Q2 df hdf h1 h12
    have hQ1Pos : 0 < Q1 := lt_trans hdf h1
    have hQ2Pos : 0 < Q2 := lt_trans hQ1Pos h12
    have hPos1 : 0 < (Q1 - df) / Q1 := div_pos (by linarith) hQ1Pos
    have hPos2 : 0 < (Q2 - df) / Q2 := div_pos (by linarith) hQ2Pos
    unfold higginsISquared
    rw [max_eq_right (le_of_lt hPos1), max_eq_right (le_of_lt hPos2)]
    refine ⟨hPos1, ?_⟩
    rw [div_lt_div_iff₀ hQ1Pos hQ2Pos]
    nlinarith

/-! ## Section 5: Null Echo Upper-Bound & Prospective Clinical Boundary Independence -/

/-- Joint epistemic state recording an astrophysical horizon-echo amplitude `A_echo`,
    a retrospective multi-site intracranial pool summary `retroZ`, and an un-ingested
    prospective surgical callosotomy TMS-EEG unity contrast `prospCallosotomySplit`. -/
structure EmpiricalBoundaryState where
  echoAmplitude : ℝ
  retroPoolZ : ℝ
  prospCallosotomySplit : ℝ

/-- **Headline Theorem 5 (`thm_empirical_null_echo_and_clinical_boundary_independence`):**
    Scope: Constructive countermodel independence proof establishing two strict scientific-candor
    boundaries:
    1. For every strictly positive empirical 95% CL echo upper bound `A_upper > 0`, there exist
       two distinct valid physical models (`echoAmplitude = 0`, classical GR black hole, and
       `echoAmplitude = A_upper / 2 > 0`, sub-threshold Planckian reflectivity) that BOTH satisfy
       `0 <= echoAmplitude <= A_upper` and agree on all retrospective neural data.
    2. For every fixed retrospective pooled `Z` statistic `z0`, there exist two distinct clinical
       worlds agreeing identically on `(echoAmplitude, retroPoolZ)` while realizing opposite
       outcomes (`prospCallosotomySplit = 1` vs `prospCallosotomySplit = 0`) on un-ingested
       prospective surgical callosotomy TMS-EEG trials.
    Does not prove: Any empirical prediction of future LIGO O5 / Einstein Telescope or prospective
    surgical callosotomy trials. -/
theorem thm_empirical_null_echo_and_clinical_boundary_independence
    (Aupper z0 : ℝ) (hA : 0 < Aupper) :
    (∃ mGR mSub : EmpiricalBoundaryState,
      mGR.echoAmplitude = 0 ∧
      0 < mSub.echoAmplitude ∧
      mSub.echoAmplitude ≤ Aupper ∧
      mGR.echoAmplitude ≤ Aupper ∧
      mGR.retroPoolZ = z0 ∧ mSub.retroPoolZ = z0 ∧
      mGR.echoAmplitude ≠ mSub.echoAmplitude) ∧
    (∃ mPos mNull : EmpiricalBoundaryState,
      mPos.echoAmplitude = 0 ∧ mNull.echoAmplitude = 0 ∧
      mPos.retroPoolZ = z0 ∧ mNull.retroPoolZ = z0 ∧
      mPos.prospCallosotomySplit = 1 ∧
      mNull.prospCallosotomySplit = 0 ∧
      mPos.prospCallosotomySplit ≠ mNull.prospCallosotomySplit) := by
  refine ⟨?_, ?_⟩
  · refine ⟨⟨0, z0, 0⟩, ⟨Aupper / 2, z0, 0⟩, rfl, by linarith, by linarith, le_of_lt hA, rfl, rfl, ?_⟩
    linarith
  · refine ⟨⟨0, z0, 1⟩, ⟨0, z0, 0⟩, rfl, rfl, rfl, rfl, rfl, rfl, ?_⟩
    norm_num

end GWOSCO3O4EchoDispersionAndExpandedIntracranialPool
end Vibe
