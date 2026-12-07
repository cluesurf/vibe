module

public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Archival Gravitational-Wave Ringdown Echo and Neural Audit Foundations

Scope: Exact Kerr tortoise echo delay spin monotonicity, Schwarzschild limit, extremal divergence, and comb harmonic spacing; exact PSD-weighted matched-filter Cauchy-Schwarz optimality and inverse ringdown-SNR reflectivity upper-bound scaling; exact linear-Gaussian transfer entropy and bipartite PCI surplus vanishing for independent split hemispheres with three-regime Split/Nested/Unified separation; and exact linear-Gaussian channel-SNR and z-test sample-size scaling between scalp EEG attenuation and bipolar intracranial sEEG retention.
Does not prove: Empirical astrophysical detection of black-hole horizon echoes, microscopic derivation of horizon reflectivity from the bare discrete rule, empirical human intracranial sEEG or clinical callosotomy experimental outcomes, a measure-theoretic proof of the Neyman-Pearson fundamental lemma, or non-Gaussian nonlinear neural connectivity estimators beyond the verified linear-Gaussian and algebraic scope.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of four substantive public headline theorems paired with
`test/verify/archival-empirical-gw-and-neural-audits.ts` and
`code/compute/physics/archival-gw-seeg-audit-rust`:

1. `Vibe.ArchivalEmpiricalGWAndNeuralAudits.thm_aegn_kerr_echo_delay_spin_monotonicity_and_comb_harmonics`:
   Proves exact Schwarzschild reduction `8 M lnRatio`, strict monotonicity of Kerr tortoise echo
   delay `4 M (1 + 1 / √(1 - a_*²)) lnRatio` across `0 ≤ a₁ < a₂ < 1`, unbounded divergence as
   `a_* → 1⁻`, and exact uniform comb harmonic spacing `f_{n+1} - f_n = 1 / Δt_echo`.
2. `Vibe.ArchivalEmpiricalGWAndNeuralAudits.thm_aegn_matched_filter_cauchy_schwarz_and_reflectivity_scaling`:
   Proves exact PSD-weighted inner-product Cauchy-Schwarz inequality over arbitrary `Fin N` grids,
   exact saturation at matched templates `x = c • y`, and exact inverse-SNR reflectivity upper-bound
   scaling `|R_90|(gain * SNR_rd) = |R_90|(SNR_rd) / gain` governing Einstein Telescope and Cosmic
   Explorer sensitivity projections.
3. `Vibe.ArchivalEmpiricalGWAndNeuralAudits.thm_aegn_callosotomy_unity_partition_and_regime_separation`:
   Proves exact transfer-entropy and bipartite `ΔPCI` vanishing for independent split hemispheres
   (`v_full = v_red`, `PCI_whole = PCI_L + PCI_R`), strict transfer-entropy positivity whenever
   cross-hemispheric conditioning reduces residual variance (`v_full < v_red`), and pairwise
   disjointness plus strict composite ordering of the `Split`, `Nested`, and `Unified` regimes.
4. `Vibe.ArchivalEmpiricalGWAndNeuralAudits.thm_aegn_neyman_pearson_sample_size_ratio_and_seeg_advantage`:
   Models linear-Gaussian scalp EEG and bipolar intracranial sEEG channels (`μ_scalp = μ_0 / A_att`,
   `μ_sEEG = R_ret * μ_0`, noise `σ > 0`, Cohen effect size `d_ch = μ_ch / σ`), proving exact
   channel SNR ratio `d_sEEG / d_scalp = A_att * R_ret`, the exact `N`-sample z-test threshold
   equivalence `√N · d ≥ z_sum ↔ N ≥ (z_sum / d)²`, exact required sample-size ratio
   `N_scalp / N_sEEG = (A_att * R_ret)²` (reducing to `A_att²` at unit retention), and the
   `≥ 400×` scalp-to-sEEG blowup for `A_att ≥ 20` and `R_ret ≥ 1`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ArchivalEmpiricalGWAndNeuralAudits

/-! ## Section 1: Rotating Kerr Echo Delay Spin Monotonicity and Comb Harmonics -/

/-- Rotating Kerr tortoise-coordinate echo delay `4 M (1 + 1 / √(1 - a_*²)) lnRatio`. -/
noncomputable def aegnKerrEchoDelay (M aStar lnRatio : ℝ) : ℝ :=
  4 * M * (1 + 1 / Real.sqrt (1 - aStar ^ 2)) * lnRatio

/-- Exact `n`-th echo comb harmonic frequency `f_n = n / Δt`. -/
noncomputable def aegnCombFreq (dt : ℝ) (n : ℕ) : ℝ :=
  (n : ℝ) / dt

/-- Headline Theorem 1 (Kerr Echo Delay Spin Monotonicity, Extremal Divergence, and Comb Harmonics):
    1. At `a_* = 0`, `aegnKerrEchoDelay M 0 lnRatio = 8 * M * lnRatio`.
    2. For all `M > 0`, `lnRatio > 0`, and `0 ≤ a₁ < a₂ < 1`,
       `aegnKerrEchoDelay M a₁ lnRatio < aegnKerrEchoDelay M a₂ lnRatio`.
    3. For every bound `B : ℝ`, there exists `a_* ∈ (0, 1)` with `B < aegnKerrEchoDelay M a_* lnRatio`.
    4. For every `dt > 0` and `n : ℕ`, `aegnCombFreq dt (n + 1) - aegnCombFreq dt n = 1 / dt` and
       `aegnCombFreq dt n = (n : ℝ) * aegnCombFreq dt 1`. -/
theorem thm_aegn_kerr_echo_delay_spin_monotonicity_and_comb_harmonics :
    (∀ M lnRatio : ℝ,
      aegnKerrEchoDelay M 0 lnRatio = 8 * M * lnRatio) ∧
    (∀ M lnRatio a1 a2 : ℝ,
      0 < M → 0 < lnRatio → 0 ≤ a1 → a1 < a2 → a2 < 1 →
      aegnKerrEchoDelay M a1 lnRatio < aegnKerrEchoDelay M a2 lnRatio) ∧
    (∀ M lnRatio B : ℝ,
      0 < M → 0 < lnRatio →
      ∃ aStar : ℝ, 0 < aStar ∧ aStar < 1 ∧ B < aegnKerrEchoDelay M aStar lnRatio) ∧
    (∀ (dt : ℝ) (n : ℕ), 0 < dt →
      aegnCombFreq dt (n + 1) - aegnCombFreq dt n = 1 / dt ∧
      aegnCombFreq dt n = (n : ℝ) * aegnCombFreq dt 1) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro M lnRatio
    unfold aegnKerrEchoDelay
    have hEq : (1 : ℝ) - (0 : ℝ) ^ 2 = 1 := by ring
    rw [hEq, Real.sqrt_one]
    ring
  · intro M lnRatio a1 a2 hM hLn ha1 h12 ha2
    unfold aegnKerrEchoDelay
    have hDisc1 : 0 < 1 - a1 ^ 2 := by nlinarith
    have hDisc2 : 0 < 1 - a2 ^ 2 := by nlinarith
    have hDiscLt : 1 - a2 ^ 2 < 1 - a1 ^ 2 := by nlinarith
    have hr1Pos : 0 < Real.sqrt (1 - a1 ^ 2) := Real.sqrt_pos.mpr hDisc1
    have hr2Pos : 0 < Real.sqrt (1 - a2 ^ 2) := Real.sqrt_pos.mpr hDisc2
    have hr1Sq : Real.sqrt (1 - a1 ^ 2) ^ 2 = 1 - a1 ^ 2 := Real.sq_sqrt (le_of_lt hDisc1)
    have hr2Sq : Real.sqrt (1 - a2 ^ 2) ^ 2 = 1 - a2 ^ 2 := Real.sq_sqrt (le_of_lt hDisc2)
    have hrLt : Real.sqrt (1 - a2 ^ 2) < Real.sqrt (1 - a1 ^ 2) := by nlinarith
    have hInvLt : 1 / Real.sqrt (1 - a1 ^ 2) < 1 / Real.sqrt (1 - a2 ^ 2) := by
      rw [div_lt_div_iff₀ hr1Pos hr2Pos]
      linarith
    have hFacPos : 0 < 4 * M * lnRatio := by positivity
    have hSumLt : 1 + 1 / Real.sqrt (1 - a1 ^ 2) < 1 + 1 / Real.sqrt (1 - a2 ^ 2) := by linarith
    have hMul := mul_lt_mul_of_pos_left hSumLt hFacPos
    nlinarith
  · intro M lnRatio B hM hLn
    have hScalePos : 0 < 4 * M * lnRatio := by positivity
    let K : ℝ := max 2 (B / (4 * M * lnRatio) + 1)
    have hKGe2 : 2 ≤ K := le_max_left 2 _
    have hKPos : 0 < K := by linarith
    have hKGeB : B / (4 * M * lnRatio) + 1 ≤ K := le_max_right 2 _
    let s : ℝ := 1 / K
    have hsPos : 0 < s := by
      dsimp [s]
      positivity
    have hsLeHalf : s ≤ 1 / 2 := by
      dsimp [s]
      rw [div_le_div_iff₀ hKPos (by norm_num : (0 : ℝ) < 2)]
      linarith
    have h1SubS2Pos : 0 < 1 - s ^ 2 := by nlinarith
    let aStar : ℝ := Real.sqrt (1 - s ^ 2)
    have haPos : 0 < aStar := Real.sqrt_pos.mpr h1SubS2Pos
    have haSq : aStar ^ 2 = 1 - s ^ 2 := Real.sq_sqrt (le_of_lt h1SubS2Pos)
    have haLt1 : aStar < 1 := by nlinarith
    refine ⟨aStar, haPos, haLt1, ?_⟩
    unfold aegnKerrEchoDelay
    have hInner : 1 - aStar ^ 2 = s ^ 2 := by linarith
    rw [hInner, Real.sqrt_sq (le_of_lt hsPos)]
    have hInvS : 1 / s = K := by
      dsimp [s]
      have hKNe : K ≠ 0 := ne_of_gt hKPos
      field_simp [hKNe]
    rw [hInvS]
    have hBDiv : B < 4 * M * lnRatio * K := by
      have hSub : B / (4 * M * lnRatio) < K := by linarith
      have hMul := mul_lt_mul_of_pos_left hSub hScalePos
      have hScaleNe : 4 * M * lnRatio ≠ 0 := ne_of_gt hScalePos
      have hCancel : 4 * M * lnRatio * (B / (4 * M * lnRatio)) = B := by
        field_simp [hScaleNe]
      linarith
    nlinarith
  · intro dt n _hdt
    unfold aegnCombFreq
    constructor
    · rw [Nat.cast_add, Nat.cast_one, add_div]
      ring
    · rw [Nat.cast_one, mul_one_div]

/-! ## Section 2: PSD-Weighted Matched-Filter Cauchy-Schwarz and Reflectivity Bound Scaling -/

/-- PSD-weighted discrete frequency-domain inner product `∑_k w_k x_k y_k`. -/
def aegnPsdInner {N : ℕ} (w x y : Fin N → ℝ) : ℝ :=
  ∑ k : Fin N, w k * x k * y k

/-- PSD-weighted squared norm `⟨x | x⟩_w`. -/
def aegnPsdNormSq {N : ℕ} (w x : Fin N → ℝ) : ℝ :=
  aegnPsdInner w x x

/-- Calibrated 90% horizon reflectivity upper bound `ρ_90 / (g_geom * SNR_rd)`. -/
noncomputable def aegnReflectivityBound (rho90 gGeom snrRd : ℝ) : ℝ :=
  rho90 / (gGeom * snrRd)

private theorem aegn_weighted_quad_expand {N : ℕ} (w x y : Fin N → ℝ) (t : ℝ) :
    (∑ k : Fin N, w k * (t * x k - y k) ^ 2) =
      t ^ 2 * aegnPsdNormSq w x - 2 * t * aegnPsdInner w x y + aegnPsdNormSq w y := by
  unfold aegnPsdNormSq aegnPsdInner
  have hPoint : ∀ k : Fin N,
      w k * (t * x k - y k) ^ 2 =
        t ^ 2 * (w k * x k * x k) - 2 * t * (w k * x k * y k) + w k * y k * y k := by
    intro k
    ring
  calc
    (∑ k : Fin N, w k * (t * x k - y k) ^ 2)
        = ∑ k : Fin N,
            (t ^ 2 * (w k * x k * x k) - 2 * t * (w k * x k * y k) + w k * y k * y k) :=
          Finset.sum_congr rfl (fun k _ => hPoint k)
    _ = (∑ k : Fin N, (t ^ 2 * (w k * x k * x k) - 2 * t * (w k * x k * y k))) +
          ∑ k : Fin N, w k * y k * y k := Finset.sum_add_distrib
    _ = ((∑ k : Fin N, t ^ 2 * (w k * x k * x k)) -
          ∑ k : Fin N, 2 * t * (w k * x k * y k)) +
          ∑ k : Fin N, w k * y k * y k := by rw [Finset.sum_sub_distrib]
    _ = t ^ 2 * (∑ k : Fin N, w k * x k * x k) -
          2 * t * (∑ k : Fin N, w k * x k * y k) +
          ∑ k : Fin N, w k * y k * y k := by rw [← Finset.mul_sum, ← Finset.mul_sum]

/-- Headline Theorem 2 (Matched-Filter Cauchy-Schwarz Optimality and Reflectivity Scaling):
    1. For every nonnegative PSD weight vector `w : Fin N → ℝ` and arbitrary data/template spectra
       `x, y : Fin N → ℝ`, `(⟨x | y⟩_w)² ≤ ⟨x | x⟩_w ⟨y | y⟩_w`.
    2. Equality holds identically when the filter matches the signal template `x = c • y`.
    3. For every `rho90 > 0`, `gGeom > 0`, `snr1 > 0`, `snr2 > snr1`, and detector gain `gain > 0`,
       `aegnReflectivityBound` is strictly positive, strictly decreasing in ringdown SNR, and obeys
       exact inverse-gain scaling `aegnReflectivityBound rho90 gGeom (gain * snr1) =
       aegnReflectivityBound rho90 gGeom snr1 / gain`. -/
theorem thm_aegn_matched_filter_cauchy_schwarz_and_reflectivity_scaling :
    (∀ (N : ℕ) (w x y : Fin N → ℝ),
      (∀ k : Fin N, 0 ≤ w k) →
      (aegnPsdInner w x y) ^ 2 ≤ aegnPsdNormSq w x * aegnPsdNormSq w y) ∧
    (∀ (N : ℕ) (w y : Fin N → ℝ) (c : ℝ),
      (aegnPsdInner w (fun k => c * y k) y) ^ 2 =
        aegnPsdNormSq w (fun k => c * y k) * aegnPsdNormSq w y) ∧
    (∀ rho90 gGeom snr1 snr2 gain : ℝ,
      0 < rho90 → 0 < gGeom → 0 < snr1 → snr1 < snr2 → 0 < gain →
      0 < aegnReflectivityBound rho90 gGeom snr1 ∧
      aegnReflectivityBound rho90 gGeom snr2 < aegnReflectivityBound rho90 gGeom snr1 ∧
      aegnReflectivityBound rho90 gGeom (gain * snr1) =
        aegnReflectivityBound rho90 gGeom snr1 / gain) := by
  refine ⟨?_, ?_, ?_⟩
  · intro N w x y hw
    have hQuadNonneg : ∀ t : ℝ,
        0 ≤ t ^ 2 * aegnPsdNormSq w x - 2 * t * aegnPsdInner w x y + aegnPsdNormSq w y := by
      intro t
      rw [← aegn_weighted_quad_expand w x y t]
      exact Finset.sum_nonneg (fun k _ => mul_nonneg (hw k) (sq_nonneg _))
    have hNxNonneg : 0 ≤ aegnPsdNormSq w x := by
      unfold aegnPsdNormSq aegnPsdInner
      exact Finset.sum_nonneg (fun k _ => by
        have hEq : w k * x k * x k = w k * (x k) ^ 2 := by ring
        rw [hEq]
        exact mul_nonneg (hw k) (sq_nonneg _))
    rcases lt_or_eq_of_le hNxNonneg with hNxPos | hNxZero
    · have hQ := hQuadNonneg (aegnPsdInner w x y / aegnPsdNormSq w x)
      have hNxNe : aegnPsdNormSq w x ≠ 0 := ne_of_gt hNxPos
      have hMul := mul_nonneg hQ (le_of_lt hNxPos)
      have hSimp :
          ((aegnPsdInner w x y / aegnPsdNormSq w x) ^ 2 * aegnPsdNormSq w x -
            2 * (aegnPsdInner w x y / aegnPsdNormSq w x) * aegnPsdInner w x y +
            aegnPsdNormSq w y) * aegnPsdNormSq w x =
          aegnPsdNormSq w x * aegnPsdNormSq w y - (aegnPsdInner w x y) ^ 2 := by
        field_simp [hNxNe]
        ring
      linarith
    · have hZero : aegnPsdNormSq w x = 0 := hNxZero.symm
      have hLin : ∀ t : ℝ, 0 ≤ -2 * t * aegnPsdInner w x y + aegnPsdNormSq w y := by
        intro t
        have hQ := hQuadNonneg t
        rw [hZero] at hQ
        linarith
      have hInnerZero : aegnPsdInner w x y = 0 := by
        rcases lt_trichotomy (aegnPsdInner w x y) 0 with hNeg | hEq | hPos
        · have h2Ne : 2 * aegnPsdInner w x y ≠ 0 := by linarith
          let tBad : ℝ := (aegnPsdNormSq w y + 1) / (2 * aegnPsdInner w x y)
          have hBad := hLin tBad
          have hEval : 2 * tBad * aegnPsdInner w x y = aegnPsdNormSq w y + 1 := by
            calc
              2 * tBad * aegnPsdInner w x y
                  = ((aegnPsdNormSq w y + 1) / (2 * aegnPsdInner w x y)) *
                      (2 * aegnPsdInner w x y) := by dsimp [tBad]; ring
              _ = aegnPsdNormSq w y + 1 := div_mul_cancel₀ _ h2Ne
          linarith
        · exact hEq
        · have h2Ne : 2 * aegnPsdInner w x y ≠ 0 := by linarith
          let tBad : ℝ := (aegnPsdNormSq w y + 1) / (2 * aegnPsdInner w x y)
          have hBad := hLin tBad
          have hEval : 2 * tBad * aegnPsdInner w x y = aegnPsdNormSq w y + 1 := by
            calc
              2 * tBad * aegnPsdInner w x y
                  = ((aegnPsdNormSq w y + 1) / (2 * aegnPsdInner w x y)) *
                      (2 * aegnPsdInner w x y) := by dsimp [tBad]; ring
              _ = aegnPsdNormSq w y + 1 := div_mul_cancel₀ _ h2Ne
          linarith
      rw [hZero, hInnerZero]
      norm_num
  · intro N w y c
    unfold aegnPsdNormSq aegnPsdInner
    have hIn : (∑ k : Fin N, w k * (c * y k) * y k) = c * ∑ k : Fin N, w k * y k * y k := by
      rw [Finset.mul_sum]
      exact Finset.sum_congr rfl (fun k _ => by ring)
    have hNorm :
        (∑ k : Fin N, w k * (c * y k) * (c * y k)) = c ^ 2 * ∑ k : Fin N, w k * y k * y k := by
      rw [Finset.mul_sum]
      exact Finset.sum_congr rfl (fun k _ => by ring)
    rw [hIn, hNorm]
    ring
  · intro rho90 gGeom snr1 snr2 gain hRho hG hS1 h12 hGain
    unfold aegnReflectivityBound
    have hS2 : 0 < snr2 := by linarith
    refine ⟨by positivity, ?_, ?_⟩
    · rw [div_lt_div_iff₀ (by positivity) (by positivity)]
      exact mul_lt_mul_of_pos_left (mul_lt_mul_of_pos_left h12 hG) hRho
    · rw [div_div, show gGeom * (gain * snr1) = gGeom * snr1 * gain by ring]

/-! ## Section 3: Callosotomy Unity Partition and Three-Regime Discrimination -/

/-- Linear-Gaussian directional transfer entropy `TE = (1/2) ln(v_red / v_full)`. -/
noncomputable def aegnTransferEntropy (vRed vFull : ℝ) : ℝ :=
  (1 / 2 : ℝ) * Real.log (vRed / vFull)

/-- Bipartite perturbational complexity surplus `ΔPCI = PCI_whole - (PCI_L + PCI_R)`. -/
def aegnDeltaPci (pciWhole pciL pciR : ℝ) : ℝ :=
  pciWhole - (pciL + pciR)

/-- Composite three-observable callosotomy unity score. -/
def aegnUnityScore (te plv dPci wTe wPlv wPci : ℝ) : ℝ :=
  wTe * te + wPlv * plv + wPci * dPci

/-- Predicate for the `Split` callosotomy regime (`TE = 0`, `ΔPCI = 0`, `PLV ≤ pLo`). -/
def aegnIsSplit (te plv dPci pLo : ℝ) : Prop :=
  te = 0 ∧ dPci = 0 ∧ plv ≤ pLo

/-- Predicate for the `Nested (L, R ⊂ W)` regime (`0 < TE < tMid`, `0 < ΔPCI < pMid`, `pLo < PLV < pHi`). -/
def aegnIsNested (te plv dPci tMid pLo pHi dMid : ℝ) : Prop :=
  0 < te ∧ te < tMid ∧ 0 < dPci ∧ dPci < dMid ∧ pLo < plv ∧ plv < pHi

/-- Predicate for the `Unified (W)` regime (`tMid ≤ TE`, `dMid ≤ ΔPCI`, `pHi ≤ PLV`). -/
def aegnIsUnified (te plv dPci tMid pHi dMid : ℝ) : Prop :=
  tMid ≤ te ∧ dMid ≤ dPci ∧ pHi ≤ plv

/-- Headline Theorem 3 (Callosotomy Unity Partition and Three-Regime Separation):
    1. Independent split hemispheres (`v_full = v_red > 0`, `PCI_whole = PCI_L + PCI_R`) satisfy
       exact vanishing `TE = 0` and `ΔPCI = 0`.
    2. Whenever cross-hemispheric conditioning reduces or preserves residual variance
       (`0 < v_full ≤ v_red`), `0 ≤ aegnTransferEntropy v_red v_full`, with strict positivity iff
       `v_full < v_red`.
    3. For any positive regime thresholds `0 < tMid`, `0 < dMid`, `pLo < pHi` and positive weights
       `wTe, wPlv, wPci > 0`, the three regimes `Split`, `Nested`, and `Unified` are pairwise
       disjoint and strictly ordered in composite unity score `score(Split) < score(Nested) < score(Unified)`. -/
theorem thm_aegn_callosotomy_unity_partition_and_regime_separation :
    (∀ vRed pciL pciR : ℝ, 0 < vRed →
      aegnTransferEntropy vRed vRed = 0 ∧
      aegnDeltaPci (pciL + pciR) pciL pciR = 0) ∧
    (∀ vRed vFull : ℝ, 0 < vFull → vFull ≤ vRed →
      0 ≤ aegnTransferEntropy vRed vFull ∧
      (0 < aegnTransferEntropy vRed vFull ↔ vFull < vRed)) ∧
    (∀ tMid pLo pHi dMid wTe wPlv wPci : ℝ,
      0 < tMid → 0 < dMid → pLo < pHi → 0 < wTe → 0 < wPlv → 0 < wPci →
      (∀ te plv dPci : ℝ,
        ¬(aegnIsSplit te plv dPci pLo ∧ aegnIsNested te plv dPci tMid pLo pHi dMid) ∧
        ¬(aegnIsNested te plv dPci tMid pLo pHi dMid ∧ aegnIsUnified te plv dPci tMid pHi dMid) ∧
        ¬(aegnIsSplit te plv dPci pLo ∧ aegnIsUnified te plv dPci tMid pHi dMid)) ∧
      (∀ teS plvS dS teN plvN dN teU plvU dU : ℝ,
        aegnIsSplit teS plvS dS pLo →
        aegnIsNested teN plvN dN tMid pLo pHi dMid →
        aegnIsUnified teU plvU dU tMid pHi dMid →
        aegnUnityScore teS plvS dS wTe wPlv wPci < aegnUnityScore teN plvN dN wTe wPlv wPci ∧
        aegnUnityScore teN plvN dN wTe wPlv wPci < aegnUnityScore teU plvU dU wTe wPlv wPci)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro vRed pciL pciR hvPos
    unfold aegnTransferEntropy aegnDeltaPci
    rw [div_self (ne_of_gt hvPos), Real.log_one]
    constructor <;> ring
  · intro vRed vFull hFull hLe
    unfold aegnTransferEntropy
    have hPosOfLt : vFull < vRed → 0 < (1 / 2 : ℝ) * Real.log (vRed / vFull) := by
      intro hLt
      have hGt1 : 1 < vRed / vFull := by
        rw [one_lt_div hFull]
        exact hLt
      have hLogPos : 0 < Real.log (vRed / vFull) := Real.log_pos hGt1
      linarith
    rcases lt_or_eq_of_le hLe with hLt | hEq
    · have hPos := hPosOfLt hLt
      exact ⟨le_of_lt hPos, ⟨fun _ => hLt, fun _ => hPos⟩⟩
    · rw [← hEq, div_self (ne_of_gt hFull), Real.log_one]
      constructor
      · norm_num
      · constructor
        · intro hBad
          linarith
        · intro hBad
          linarith
  · intro tMid pLo pHi dMid wTe wPlv wPci hTM hDM hP hWTe hWPlv hWPci
    constructor
    · intro te plv dPci
      unfold aegnIsSplit aegnIsNested aegnIsUnified
      refine ⟨?_, ?_, ?_⟩
      · rintro ⟨⟨hTe0, _, _⟩, ⟨hTePos, _, _, _, _, _⟩⟩
        linarith
      · rintro ⟨⟨_, hTeLt, _, _, _, _⟩, ⟨hTeGe, _, _⟩⟩
        linarith
      · rintro ⟨⟨hTe0, _, _⟩, ⟨hTeGe, _, _⟩⟩
        linarith
    · intro teS plvS dS teN plvN dN teU plvU dU hS hN hU
      unfold aegnIsSplit at hS
      unfold aegnIsNested at hN
      unfold aegnIsUnified at hU
      unfold aegnUnityScore
      obtain ⟨hTeS, hDS, hPlvS⟩ := hS
      obtain ⟨hTeN0, hTeNLt, hDN0, hDNLt, hPlvNLo, hPlvNHi⟩ := hN
      obtain ⟨hTeU, hDU, hPlvU⟩ := hU
      constructor
      · have h1 : wTe * teS < wTe * teN := by rw [hTeS]; nlinarith
        have h2 : wPlv * plvS < wPlv * plvN := by nlinarith
        have h3 : wPci * dS < wPci * dN := by rw [hDS]; nlinarith
        linarith
      · have h1 : wTe * teN < wTe * teU := by nlinarith
        have h2 : wPlv * plvN < wPlv * plvU := by nlinarith
        have h3 : wPci * dN < wPci * dU := by nlinarith
        linarith

/-! ## Section 4: Linear-Gaussian Channel SNR and Z-Test Sample-Size Scaling (`N_scalp / N_sEEG = (A_att * R_ret)²`) -/

/-- Linear-Gaussian signal-plus-noise channel model with cortical signal amplitude `mu0`,
    channel gain `gain`, and additive Gaussian noise standard deviation `sigma`. -/
structure AegnGaussianChannel where
  mu0 : ℝ
  gain : ℝ
  sigma : ℝ

/-- Observed channel signal mean `mu_ch = gain * mu_0`. -/
def aegnChannelMean (ch : AegnGaussianChannel) : ℝ :=
  ch.gain * ch.mu0

/-- Channel Cohen effect size (single-trial amplitude SNR) `d_ch = mu_ch / sigma`. -/
noncomputable def aegnChannelSnr (ch : AegnGaussianChannel) : ℝ :=
  aegnChannelMean ch / ch.sigma

/-- Scalp EEG channel (`mu_scalp = mu_0 / att`) under skull and folded-sulcus attenuation `att`. -/
noncomputable def aegnScalpChannel (mu0 att sigma : ℝ) : AegnGaussianChannel :=
  ⟨mu0, 1 / att, sigma⟩

/-- Bipolar intracranial sEEG channel (`mu_seeg = ret * mu_0`) under bipolar retention `ret`. -/
def aegnSeegChannel (mu0 ret sigma : ℝ) : AegnGaussianChannel :=
  ⟨mu0, ret, sigma⟩

/-- `N`-sample Gaussian z-test statistic `Z_N = √N · d_eff`. -/
noncomputable def aegnZTestStat (N dEff : ℝ) : ℝ :=
  Real.sqrt N * dEff

/-- Required sample size `(z_α + z_β)² / d_eff²` for a Gaussian z-test at threshold `zSum = z_α + z_β`. -/
noncomputable def aegnSampleSize (zSum dEff : ℝ) : ℝ :=
  (zSum / dEff) ^ 2

private theorem aegn_channel_snr_ratio (mu0 sigma att ret : ℝ)
    (hMu : 0 < mu0) (hSig : 0 < sigma) (hAtt : 0 < att) :
    aegnChannelSnr (aegnSeegChannel mu0 ret sigma) /
      aegnChannelSnr (aegnScalpChannel mu0 att sigma) = att * ret := by
  unfold aegnChannelSnr aegnChannelMean aegnScalpChannel aegnSeegChannel
  dsimp only
  have hAttNe : att ≠ 0 := ne_of_gt hAtt
  have hDenNe : 1 / att * mu0 / sigma ≠ 0 := by positivity
  rw [div_eq_iff hDenNe]
  calc
    ret * mu0 / sigma
        = att * ret * (1 / att) * mu0 / sigma := by
            rw [show att * ret * (1 / att) = ret * (att * (1 / att)) by ring,
              mul_one_div_cancel hAttNe, mul_one]
    _ = att * ret * (1 / att * mu0 / sigma) := by ring

private theorem aegn_sampleSize_ratio_eq_inv_snr_sq (zSum d1 d2 : ℝ)
    (hZ : 0 < zSum) (_h1 : 0 < d1) (h2 : 0 < d2) :
    aegnSampleSize zSum d1 / aegnSampleSize zSum d2 = (d2 / d1) ^ 2 := by
  unfold aegnSampleSize
  have hDenNe : (zSum / d2) ^ 2 ≠ 0 := by positivity
  rw [div_eq_iff hDenNe]
  have hBase : zSum / d1 = (d2 / d1) * (zSum / d2) := by
    have h2Ne : d2 ≠ 0 := ne_of_gt h2
    calc
      zSum / d1 = (zSum / d1) * (d2 / d2) := by rw [div_self h2Ne, mul_one]
      _ = (d2 / d1) * (zSum / d2) := by ring
  calc
    (zSum / d1) ^ 2 = ((d2 / d1) * (zSum / d2)) ^ 2 := by rw [hBase]
    _ = (d2 / d1) ^ 2 * (zSum / d2) ^ 2 := by ring

/-- Headline Theorem 4 (Linear-Gaussian Channel SNR and Z-Test Sample-Size Scaling):
    For a linear-Gaussian signal-plus-noise channel (`mu_scalp = mu_0 / att`, `mu_seeg = ret * mu_0`,
    noise `sigma > 0`, Cohen effect size `d_ch = mu_ch / sigma`):
    1. Exact channel means and SNR ratio: `d_sEEG / d_scalp = att * ret`.
    2. Exact `N`-sample Gaussian z-test threshold equivalence from `Real.sqrt` monotonicity:
       `√N · d_eff ≥ zSum ↔ N ≥ (zSum / d_eff)²` for all `N, d_eff, zSum > 0`.
    3. Exact required sample-size ratio `N_scalp / N_sEEG = (att * ret)²`, reducing at unit
       bipolar retention (`ret = 1`) to `att² > 1`.
    4. Monotonicity lower bound: for folded-sulcus scalp attenuation `att ≥ 20` and bipolar
       retention `ret ≥ 1`, `400 ≤ (att * ret)² = N_scalp / N_sEEG` (matching `11,831 / 28 = 422.5×`). -/
theorem thm_aegn_neyman_pearson_sample_size_ratio_and_seeg_advantage :
    (∀ mu0 sigma att ret : ℝ,
      0 < mu0 → 0 < sigma → 0 < att → 0 < ret →
      aegnChannelMean (aegnScalpChannel mu0 att sigma) = mu0 / att ∧
      aegnChannelMean (aegnSeegChannel mu0 ret sigma) = ret * mu0 ∧
      aegnChannelSnr (aegnSeegChannel mu0 ret sigma) /
        aegnChannelSnr (aegnScalpChannel mu0 att sigma) = att * ret) ∧
    (∀ N dEff zSum : ℝ,
      0 < N → 0 < dEff → 0 < zSum →
      (aegnZTestStat N dEff ≥ zSum ↔ N ≥ aegnSampleSize zSum dEff)) ∧
    (∀ mu0 sigma zSum att ret : ℝ,
      0 < mu0 → 0 < sigma → 0 < zSum → 1 < att → 0 < ret →
      aegnSampleSize zSum (aegnChannelSnr (aegnScalpChannel mu0 att sigma)) /
        aegnSampleSize zSum (aegnChannelSnr (aegnSeegChannel mu0 ret sigma)) =
          (att * ret) ^ 2 ∧
      aegnSampleSize zSum (aegnChannelSnr (aegnScalpChannel mu0 att sigma)) /
        aegnSampleSize zSum (aegnChannelSnr (aegnSeegChannel mu0 1 sigma)) = att ^ 2 ∧
      1 < att ^ 2) ∧
    (∀ mu0 sigma zSum att ret : ℝ,
      0 < mu0 → 0 < sigma → 0 < zSum → 20 ≤ att → 1 ≤ ret →
      400 ≤ (att * ret) ^ 2 ∧
      400 ≤ aegnSampleSize zSum (aegnChannelSnr (aegnScalpChannel mu0 att sigma)) /
        aegnSampleSize zSum (aegnChannelSnr (aegnSeegChannel mu0 ret sigma))) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro mu0 sigma att ret hMu hSig hAtt _hRet
    refine ⟨?_, rfl, aegn_channel_snr_ratio mu0 sigma att ret hMu hSig hAtt⟩
    unfold aegnChannelMean aegnScalpChannel
    dsimp only
    ring
  · intro N dEff zSum hN hD hZ
    unfold aegnZTestStat aegnSampleSize
    have hRatioNn : 0 ≤ zSum / dEff := div_nonneg (le_of_lt hZ) (le_of_lt hD)
    have hSqrtNn : 0 ≤ Real.sqrt N := Real.sqrt_nonneg N
    have hSqrtSq : Real.sqrt N ^ 2 = N := Real.sq_sqrt (le_of_lt hN)
    constructor
    · intro hGe
      have hDivLe : zSum / dEff ≤ Real.sqrt N := (div_le_iff₀ hD).mpr hGe
      have hSqLe : (zSum / dEff) ^ 2 ≤ Real.sqrt N ^ 2 := by nlinarith
      linarith
    · intro hGe
      have hDivLe : zSum / dEff ≤ Real.sqrt N := by
        rw [← Real.sqrt_sq hRatioNn]
        exact Real.sqrt_le_sqrt hGe
      exact (div_le_iff₀ hD).mp hDivLe
  · intro mu0 sigma zSum att ret hMu hSig hZ hAtt hRet
    have hAttPos : 0 < att := by linarith
    have hScalpPos : 0 < aegnChannelSnr (aegnScalpChannel mu0 att sigma) := by
      unfold aegnChannelSnr aegnChannelMean aegnScalpChannel
      exact div_pos (mul_pos (div_pos zero_lt_one hAttPos) hMu) hSig
    have hSeegPos : 0 < aegnChannelSnr (aegnSeegChannel mu0 ret sigma) := by
      unfold aegnChannelSnr aegnChannelMean aegnSeegChannel
      exact div_pos (mul_pos hRet hMu) hSig
    have hSeeg1Pos : 0 < aegnChannelSnr (aegnSeegChannel mu0 1 sigma) := by
      unfold aegnChannelSnr aegnChannelMean aegnSeegChannel
      exact div_pos (mul_pos zero_lt_one hMu) hSig
    refine ⟨?_, ?_, by nlinarith⟩
    · rw [aegn_sampleSize_ratio_eq_inv_snr_sq zSum _ _ hZ hScalpPos hSeegPos,
        aegn_channel_snr_ratio mu0 sigma att ret hMu hSig hAttPos]
    · rw [aegn_sampleSize_ratio_eq_inv_snr_sq zSum _ _ hZ hScalpPos hSeeg1Pos,
        aegn_channel_snr_ratio mu0 sigma att 1 hMu hSig hAttPos]
      ring
  · intro mu0 sigma zSum att ret hMu hSig hZ hAtt hRet
    have hAttPos : 0 < att := by linarith
    have hRetPos : 0 < ret := by linarith
    have hScalpPos : 0 < aegnChannelSnr (aegnScalpChannel mu0 att sigma) := by
      unfold aegnChannelSnr aegnChannelMean aegnScalpChannel
      exact div_pos (mul_pos (div_pos zero_lt_one hAttPos) hMu) hSig
    have hSeegPos : 0 < aegnChannelSnr (aegnSeegChannel mu0 ret sigma) := by
      unfold aegnChannelSnr aegnChannelMean aegnSeegChannel
      exact div_pos (mul_pos hRetPos hMu) hSig
    have hProd : 20 ≤ att * ret := by nlinarith
    have hSq : 400 ≤ (att * ret) ^ 2 := by nlinarith
    refine ⟨hSq, ?_⟩
    rw [aegn_sampleSize_ratio_eq_inv_snr_sq zSum _ _ hZ hScalpPos hSeegPos,
      aegn_channel_snr_ratio mu0 sigma att ret hMu hSig hAttPos]
    exact hSq

end ArchivalEmpiricalGWAndNeuralAudits
end Vibe

end
