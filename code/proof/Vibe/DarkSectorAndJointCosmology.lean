module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Complex.ExponentialBounds
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Vibe.Base.RealAnalysis
public import Vibe.CosmoDarkSector
public import Vibe.CosmologyRealDataAndBaryogenesis
public import Vibe.CuspGrowth
public import Vibe.LorentzYMUnimodularCC

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Dark-Sector Discriminators, Joint Multi-Probe Cosmology, and Polarization CMB Periodicity

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.Base.RealAnalysis`,
`Vibe.CosmoDarkSector`, `Vibe.CosmologyRealDataAndBaryogenesis`, `Vibe.CuspGrowth`, and
`Vibe.LorentzYMUnimodularCC` with six machine-checked headline theorems accompanying the
zero-dependency deterministic Rust engine (`code/compute/physics/dark-sector-joint-cosmology-rust/`)
and standalone verifier (`test/verify/dark-sector-joint-cosmology.ts`).

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero unproved placeholders,
  zero custom postulates, zero kernel-bypass tactics, zero classical-open imports):**
  1. `Vibe.DarkSectorAndJointCosmology.thm_dsc_dark_sector_relic_and_bullet_bounds`:
     Exact algebraic scaling and monotonicity of three dark-sector relic channels (KK-parity WIMP
     `Omega h^2 = c_fo * (m_KK / m_ref)^2 / sv_0`, `Z_3` SIMP self-interaction over mass
     `sigma / m = alpha_eff^2 * conv / (4 * pi * m_SIMP^3)` with universal Bullet Cluster cap
     `< 1 cm^2/g` for `0 < alpha_eff <= 3` and `m_SIMP >= 100 MeV`, and `Z_18` QCD axion mass
     `m_a = 5.7 / f_12` plus quadratic misalignment scaling) contrasted with thermal overclosure
     `Omega h^2 > 8` when `sv < c_fo / 8`.
  2. `Vibe.DarkSectorAndJointCosmology.thm_dsc_joint_chi2_cholesky_positivity_and_nec`:
     Exact nonnegativity, zero characterization, and additive monotonicity of Cholesky-whitened
     multi-probe `chi^2 = sum_p ||L_p^{-1} r_p||^2`, paired with the canonical thawing scalar
     Null Energy Condition identity `1 + w = phi_dot^2 / (phi_dot^2 / 2 + V) >= 0` versus the
     exact phantom ghost sign flip `1 + w < 0 <-> K < 0`.
  3. `Vibe.DarkSectorAndJointCosmology.thm_dsc_joint_tt_te_ee_fisher_variance_reduction`:
     Exact scalar and correlated `2 x 2` positive-definite Fisher variance reduction proving that
     adding independent positive-information polarization channels (`TE` and `EE`) strictly
     tightens both diagonal variances and `sigma_A` relative to `TT` alone.
  4. `Vibe.DarkSectorAndJointCosmology.thm_dsc_hyperbolic_horosphere_inflation_ns_r_and_entropy`:
     Exact plateau slow-roll laws conditional on the assumed Starobinsky / horosphere plateau
     potential (`n_s = 1 - 2 / N`, `r = 12 / N^2`, `r = 3 (1 - n_s)^2`, concrete `N = 58`
     brackets `n_s in (0.96, 0.97)` and `r in (0.003, 0.004)`), noting that deriving `V(phi)`
     from bare `U` remains open per Theorem 6, paired with the unconditional `{3,4,3,4}` Past
     Hypothesis cusp entropy step bound `Delta S >= Real.log 18 > 2.89` bridged to
     `Vibe.CuspGrowth` and `Vibe.CosmologyRealDataAndBaryogenesis`.
  5. `Vibe.DarkSectorAndJointCosmology.thm_dsc_exact_omega_log_periodicity_identity`:
     Universal scale-periodicity identity `cos(omega_log(lam) * log(lam * ell) + phi) =
     cos(omega_log(lam) * log(ell) + phi)` for all `lam > 1` and `ell > 0`, instantiated both on
     the `{3,4,3,4}` horosphere ratio `lambda_horo = 3 + 2 * sqrt 2 = (1 + sqrt 2)^2 in (5.82, 5.83)`
     and on the exact Steinberg ball-growth root `lambda_ball` (`omega_log in (2.162, 2.163)`).
  6. `Vibe.DarkSectorAndJointCosmology.thm_dsc_dark_sector_and_cosmology_honest_boundary`:
     Non-tautological scope boundary combining certified Tier-A anchors with exact underdetermination
     proofs for unimodular `Lambda_int`, slow-roll potential amplitude `V(phi)`, and multi-candidate
     dark-matter relic degeneracy, keeping dark matter identity, `Lambda_int ~ 10^{-122}`,
     microscopic `V(phi)` from bare `U`, primordial B-mode detection, and `H_0` tension resolution
     explicitly open.

- **Tier B (Deterministic Zero-Dep Rust Engine on Official Public Datasets):**
  Evaluates real NASA IRSA Planck 2018 PR3 `TT + TE + EE`, Cobaya DESI DR2 2025 BAO,
  20-bin GLS-compressed Pantheon+ SH0ES `STAT+SYS` SNe, SH0ES 2022 `H_0`, and HEPData LZ 2024
  280-live-day SI limits alongside Fermi-LAT dwarf gamma and Planck BBN `Delta N_eff` bounds.

- **Tier C (Explicitly Open Experimental and UV Boundaries):**
  Microscopic dark matter particle identity, cosmological constant integration value `Lambda_int`,
  inflaton potential `V(phi)` from bare `U`, primordial B-mode amplitude `r`, and resolution of
  the local versus early `H_0` tension remain open empirical and theoretical problems.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace DarkSectorAndJointCosmology

/-! ## Section 1: Multi-Channel Dark-Sector Relic, Self-Interaction, and Axion Scaling -/

/-- KK-parity WIMP thermal relic scaling `Omega h^2 = cFo * (mKk / mRef)^2 / sv0`. -/
noncomputable def dscKkRelicDensity (cFo sv0 mRef mKk : ℝ) : ℝ :=
  cFo * (mKk / mRef) ^ 2 / sv0

/-- `Z_3` SIMP elastic self-interaction cross section over mass
    `sigma / m = alphaEff^2 * conv / (4 * pi * mSimp^3)`, harmonized with the Rust engine. -/
noncomputable def dscSimpSelfOverMass (alphaEff mSimp conv : ℝ) : ℝ :=
  alphaEff ^ 2 * conv / (4 * Real.pi * mSimp ^ 3)

/-- `Z_18` QCD axion mass in micro-eV as a function of `f12 = f_a / (10^12 GeV)`. -/
noncomputable def dscAxionMassUeV (f12 : ℝ) : ℝ :=
  (57 / 10 : ℝ) / f12

/-- `Z_18` QCD axion misalignment relic proxy `cAx * f12 * thetaI^2`. -/
noncomputable def dscAxionMisalignRelic (cAx f12 thetaI : ℝ) : ℝ :=
  cAx * f12 * thetaI ^ 2

/-- Direct thermal freeze-out relic ratio `Omega h^2 = cFo / sv`. -/
noncomputable def dscThermalRelic (cFo sv : ℝ) : ℝ :=
  cFo / sv

private theorem dsc_cube_le_cube {a b : ℝ} (ha : 0 ≤ a) (hab : a ≤ b) : a ^ 3 ≤ b ^ 3 := by
  have hb : 0 ≤ b := le_trans ha hab
  have hsq : a ^ 2 ≤ b ^ 2 := by
    rw [sq, sq]
    exact mul_le_mul hab hab ha hb
  have h3 : a ^ 2 * a ≤ b ^ 2 * b := mul_le_mul hsq hab ha (sq_nonneg b)
  have ha3 : a ^ 3 = a ^ 2 * a := by ring
  have hb3 : b ^ 3 = b ^ 2 * b := by ring
  linarith

/-- Headline Theorem 1 (Dark-Sector Relic Scaling, Bullet Cluster Cap, and Overclosure Contrast):
    1. **KK-Parity WIMP Scaling:** For `cFo > 0, sv0 > 0, mRef > 0`, `dscKkRelicDensity` equals
       `cFo / sv0` at `mKk = mRef`, is strictly increasing in `mKk > 0`, and quadruples when
       `mKk` doubles.
    2. **`Z_3` SIMP Bullet Cluster Bound:** `dscSimpSelfOverMass` obeys exact cubic dilution
       `mSimp -> k * mSimp` divides `sigma / m` by `k^3`, and for ALL `0 < alphaEff <= 3` and
       `mSimp >= 1 / 10` (`100 MeV`), `dscSimpSelfOverMass alphaEff mSimp (22 / 100000) < 1`
       under the harmonized `1 / (4 * pi)` cross-section convention.
    3. **`Z_18` QCD Axion Mass and Misalignment Scaling:** For `f12 > 0`,
       `f12 * dscAxionMassUeV f12 = 57 / 10`, doubling `thetaI` quadruples misalignment relic
       density, and `f12 > 100 / 12` at `cAx = 12 / 100, thetaI = 1` drives overclosure `> 1`.
    4. **Thermal Overclosure Negative Control:** Whenever `0 < sv < cFo / 8`,
       `dscThermalRelic cFo sv > 8` (`> 8x` overclosure above unit closure density). -/
theorem thm_dsc_dark_sector_relic_and_bullet_bounds :
    (∀ (cFo sv0 mRef m1 m2 : ℝ), 0 < cFo → 0 < sv0 → 0 < mRef → 0 < m1 → m1 < m2 →
      dscKkRelicDensity cFo sv0 mRef mRef = cFo / sv0 ∧
      dscKkRelicDensity cFo sv0 mRef m1 < dscKkRelicDensity cFo sv0 mRef m2 ∧
      dscKkRelicDensity cFo sv0 mRef (2 * m1) = 4 * dscKkRelicDensity cFo sv0 mRef m1) ∧
    (∀ (alphaEff mSimp conv k : ℝ), 0 < alphaEff → 0 < mSimp → 0 < conv → 0 < k →
      dscSimpSelfOverMass alphaEff (k * mSimp) conv =
        dscSimpSelfOverMass alphaEff mSimp conv / k ^ 3) ∧
    (∀ (alphaEff mSimp : ℝ), 0 < alphaEff → alphaEff ≤ 3 → (1 / 10 : ℝ) ≤ mSimp →
      0 < dscSimpSelfOverMass alphaEff mSimp (22 / 100000) ∧
      dscSimpSelfOverMass alphaEff mSimp (22 / 100000) < 1) ∧
    (∀ (cAx f12 thetaI : ℝ), 0 < cAx → 0 < f12 →
      f12 * dscAxionMassUeV f12 = 57 / 10 ∧
      dscAxionMisalignRelic cAx f12 (2 * thetaI) = 4 * dscAxionMisalignRelic cAx f12 thetaI ∧
      ((100 / 12 : ℝ) < f12 → 1 < dscAxionMisalignRelic (12 / 100) f12 1)) ∧
    (∀ (cFo sv : ℝ), 0 < cFo → 0 < sv → sv < cFo / 8 →
      8 < dscThermalRelic cFo sv) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro cFo sv0 mRef m1 m2 hc hsv hmRef hm1 h12
    have hmRefNe : mRef ≠ 0 := ne_of_gt hmRef
    refine ⟨?_, ?_, ?_⟩
    · unfold dscKkRelicDensity
      rw [div_self hmRefNe]
      ring
    · unfold dscKkRelicDensity
      have hDivLt : m1 / mRef < m2 / mRef := by
        rw [div_lt_div_iff₀ hmRef hmRef]
        exact mul_lt_mul_of_pos_right h12 hmRef
      have hDivPos : 0 < m1 / mRef := div_pos hm1 hmRef
      have hSqLt : (m1 / mRef) ^ 2 < (m2 / mRef) ^ 2 := by nlinarith
      rw [div_lt_div_iff₀ hsv hsv]
      exact mul_lt_mul_of_pos_right (mul_lt_mul_of_pos_left hSqLt hc) hsv
    · unfold dscKkRelicDensity
      ring
  · intro alphaEff mSimp conv k _ hm _ hk
    have hDenPos : (0 : ℝ) < 4 * Real.pi * mSimp ^ 3 :=
      mul_pos (mul_pos (by norm_num) Real.pi_pos) (pow_pos hm 3)
    have hDenNe : 4 * Real.pi * mSimp ^ 3 ≠ 0 := ne_of_gt hDenPos
    have hk3Ne : k ^ 3 ≠ 0 := ne_of_gt (pow_pos hk 3)
    have hProdPos : (0 : ℝ) < 4 * Real.pi * (k * mSimp) ^ 3 :=
      mul_pos (mul_pos (by norm_num) Real.pi_pos) (pow_pos (mul_pos hk hm) 3)
    have hProdNe : 4 * Real.pi * (k * mSimp) ^ 3 ≠ 0 := ne_of_gt hProdPos
    unfold dscSimpSelfOverMass
    rw [div_eq_iff hProdNe]
    have hRearr :
        alphaEff ^ 2 * conv / (4 * Real.pi * mSimp ^ 3) / k ^ 3 *
            (4 * Real.pi * (k * mSimp) ^ 3) =
          (alphaEff ^ 2 * conv / (4 * Real.pi * mSimp ^ 3) *
            (4 * Real.pi * mSimp ^ 3)) * (k ^ 3 / k ^ 3) := by
      ring
    rw [hRearr, div_mul_cancel₀ _ hDenNe, div_self hk3Ne, mul_one]
  · intro alphaEff mSimp ha0 ha3 hm
    have hmPos : 0 < mSimp := by linarith
    have hm3Pos : 0 < mSimp ^ 3 := pow_pos hmPos 3
    have hPiGt3 : (3 : ℝ) < Real.pi := lt_trans (by norm_num : (3 : ℝ) < 3.14) Real.pi_gt_d2
    have hDenPos : 0 < 4 * Real.pi * mSimp ^ 3 :=
      mul_pos (mul_pos (by norm_num) Real.pi_pos) hm3Pos
    have hPos : 0 < dscSimpSelfOverMass alphaEff mSimp (22 / 100000) := by
      unfold dscSimpSelfOverMass
      exact div_pos (mul_pos (sq_pos_of_pos ha0) (by norm_num)) hDenPos
    have haSq : alphaEff ^ 2 ≤ 9 := by nlinarith
    have hCube : (1 / 10 : ℝ) ^ 3 ≤ mSimp ^ 3 := dsc_cube_le_cube (by norm_num) hm
    have hDenGe : (1 / 1000 : ℝ) ≤ mSimp ^ 3 := by
      have hPow : ((1 / 10 : ℝ) ^ 3) = 1 / 1000 := by norm_num
      linarith
    have hPiMul : (12 : ℝ) * mSimp ^ 3 < 4 * Real.pi * mSimp ^ 3 := by
      have h4 : (12 : ℝ) < 4 * Real.pi := by linarith
      exact mul_lt_mul_of_pos_right h4 hm3Pos
    have h4PiM3 : (12 / 1000 : ℝ) < 4 * Real.pi * mSimp ^ 3 := by linarith
    have hNumLe : alphaEff ^ 2 * (22 / 100000 : ℝ) ≤ 198 / 100000 := by linarith
    have hLt : dscSimpSelfOverMass alphaEff mSimp (22 / 100000) < 1 := by
      unfold dscSimpSelfOverMass
      rw [div_lt_iff₀ hDenPos]
      linarith
    exact ⟨hPos, hLt⟩
  · intro cAx f12 thetaI _ hf
    have hfNe : f12 ≠ 0 := ne_of_gt hf
    refine ⟨?_, ?_, ?_⟩
    · unfold dscAxionMassUeV
      rw [mul_comm, div_mul_cancel₀ _ hfNe]
    · unfold dscAxionMisalignRelic
      ring
    · intro hOver
      unfold dscAxionMisalignRelic
      linarith
  · intro cFo sv _ hsv hlt
    unfold dscThermalRelic
    rw [lt_div_iff₀ hsv]
    linarith


/-! ## Section 2: Joint Multi-Probe Cholesky Positivity and Canonical Scalar NEC vs Phantom Ghost -/

/-- Cholesky-whitened probe chi-squared `||L^{-1} r||^2 = sum_i y_i^2`. -/
def dscCholeskyChi2 {n : ℕ} (y : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, (y i) ^ 2

/-- Additive multi-probe joint chi-squared across three independent likelihood channels. -/
def dscMultiProbeChi2 {n1 n2 n3 : ℕ} (y1 : Fin n1 → ℝ) (y2 : Fin n2 → ℝ) (y3 : Fin n3 → ℝ) : ℝ :=
  dscCholeskyChi2 y1 + dscCholeskyChi2 y2 + dscCholeskyChi2 y3

/-- Canonical scalar dark-energy equation of state `w = (phiDot^2 / 2 - V) / (phiDot^2 / 2 + V)`. -/
noncomputable def dscScalarEoS (phiDot V : ℝ) : ℝ :=
  (phiDot ^ 2 / 2 - V) / (phiDot ^ 2 / 2 + V)

/-- General fluid equation of state `w = (K - V) / (K + V)` allowing negative kinetic term `K < 0`. -/
noncomputable def dscGeneralEoS (K V : ℝ) : ℝ :=
  (K - V) / (K + V)

private theorem dsc_cholesky_chi2_nonneg {n : ℕ} (y : Fin n → ℝ) : 0 ≤ dscCholeskyChi2 y := by
  unfold dscCholeskyChi2
  refine Finset.sum_nonneg ?_
  intro i _
  exact sq_nonneg (y i)

private theorem dsc_cholesky_chi2_pos_of_ne {n : ℕ} (y : Fin n → ℝ) (i0 : Fin n) (hNe : y i0 ≠ 0) :
    0 < dscCholeskyChi2 y := by
  have hSqPos : 0 < (y i0) ^ 2 := sq_pos_of_ne_zero hNe
  have hLe : (y i0) ^ 2 ≤ dscCholeskyChi2 y := by
    unfold dscCholeskyChi2
    exact Finset.single_le_sum (fun j _ => sq_nonneg (y j)) (Finset.mem_univ i0)
  linarith

/-- Headline Theorem 2 (Joint Cholesky Chi-Squared Positivity and NEC vs Phantom Ghost Sign Flip):
    1. **Single-Probe Cholesky Positivity and Zero Characterization:** `0 <= dscCholeskyChi2 y`,
       and `dscCholeskyChi2 y = 0 <-> ∀ i, y i = 0`.
    2. **Multi-Probe Monotonicity:** Adding independent CMB, DESI BAO, and Pantheon+ SN probes
       satisfies `dscCholeskyChi2 y1 <= dscMultiProbeChi2 y1 y2 y3`, with strict inequality
       whenever any whitened residual in `y2` or `y3` is nonzero.
    3. **Thawing Scalar NEC Identity:** For every real `phiDot` and `V > 0`,
       `1 + dscScalarEoS phiDot V = phiDot^2 / (phiDot^2 / 2 + V) >= 0`, with equality iff
       `phiDot = 0`, and `-1 <= dscScalarEoS phiDot V < 1`.
    4. **Phantom Ghost Kinetic Sign Flip:** For any energy density `rho = K + V > 0`,
       `1 + dscGeneralEoS K V = 2 * K / (K + V)`, so `dscGeneralEoS K V < -1 <-> K < 0`,
       proving phantom crossing strictly requires a wrong-sign ghost kinetic term. -/
theorem thm_dsc_joint_chi2_cholesky_positivity_and_nec :
    (∀ (n : ℕ) (y : Fin n → ℝ),
      0 ≤ dscCholeskyChi2 y ∧
      (dscCholeskyChi2 y = 0 ↔ ∀ i : Fin n, y i = 0)) ∧
    (∀ (n1 n2 n3 : ℕ) (y1 : Fin n1 → ℝ) (y2 : Fin n2 → ℝ) (y3 : Fin n3 → ℝ),
      0 ≤ dscMultiProbeChi2 y1 y2 y3 ∧
      dscCholeskyChi2 y1 ≤ dscMultiProbeChi2 y1 y2 y3 ∧
      ((∃ i : Fin n2, y2 i ≠ 0) ∨ (∃ j : Fin n3, y3 j ≠ 0) →
        dscCholeskyChi2 y1 < dscMultiProbeChi2 y1 y2 y3)) ∧
    (∀ (phiDot V : ℝ), 0 < V →
      1 + dscScalarEoS phiDot V = phiDot ^ 2 / (phiDot ^ 2 / 2 + V) ∧
      0 ≤ 1 + dscScalarEoS phiDot V ∧
      (1 + dscScalarEoS phiDot V = 0 ↔ phiDot = 0) ∧
      -(1 : ℝ) ≤ dscScalarEoS phiDot V ∧
      dscScalarEoS phiDot V < 1) ∧
    (∀ (K V : ℝ), 0 < K + V →
      1 + dscGeneralEoS K V = 2 * K / (K + V) ∧
      (dscGeneralEoS K V < -(1 : ℝ) ↔ K < 0)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n y
    refine ⟨dsc_cholesky_chi2_nonneg y, ?_⟩
    constructor
    · intro hZero i
      have hLe : (y i) ^ 2 ≤ dscCholeskyChi2 y := by
        unfold dscCholeskyChi2
        exact Finset.single_le_sum (fun j _ => sq_nonneg (y j)) (Finset.mem_univ i)
      have hSq0 : (y i) ^ 2 = 0 := by nlinarith [sq_nonneg (y i)]
      rw [sq] at hSq0
      exact mul_self_eq_zero.mp hSq0
    · intro hAll
      unfold dscCholeskyChi2
      simp [hAll]
  · intro n1 n2 n3 y1 y2 y3
    have h1 := dsc_cholesky_chi2_nonneg y1
    have h2 := dsc_cholesky_chi2_nonneg y2
    have h3 := dsc_cholesky_chi2_nonneg y3
    refine ⟨?_, ?_, ?_⟩
    · unfold dscMultiProbeChi2
      linarith
    · unfold dscMultiProbeChi2
      linarith
    · intro hSome
      unfold dscMultiProbeChi2
      rcases hSome with ⟨i, hi⟩ | ⟨j, hj⟩
      · have hPos2 := dsc_cholesky_chi2_pos_of_ne y2 i hi
        linarith
      · have hPos3 := dsc_cholesky_chi2_pos_of_ne y3 j hj
        linarith
  · intro phiDot V hV
    have hDenPos : 0 < phiDot ^ 2 / 2 + V := by positivity
    have hDenNe : phiDot ^ 2 / 2 + V ≠ 0 := ne_of_gt hDenPos
    have hOnePlus : 1 + dscScalarEoS phiDot V = phiDot ^ 2 / (phiDot ^ 2 / 2 + V) := by
      unfold dscScalarEoS
      rw [eq_div_iff hDenNe, add_mul, one_mul, div_mul_cancel₀ _ hDenNe]
      ring
    have hNN : 0 ≤ 1 + dscScalarEoS phiDot V := by
      rw [hOnePlus]
      positivity
    have hEq0 : 1 + dscScalarEoS phiDot V = 0 ↔ phiDot = 0 := by
      rw [hOnePlus, div_eq_zero_iff]
      constructor
      · intro hDisj
        rcases hDisj with hSq0 | hDen0
        · rw [sq] at hSq0
          exact mul_self_eq_zero.mp hSq0
        · exact absurd hDen0 hDenNe
      · intro h0
        left
        rw [h0]
        ring
    have hLt1 : dscScalarEoS phiDot V < 1 := by
      unfold dscScalarEoS
      rw [div_lt_iff₀ hDenPos]
      linarith
    exact ⟨hOnePlus, hNN, hEq0, by linarith, hLt1⟩
  · intro K V hRhoPos
    have hRhoNe : K + V ≠ 0 := ne_of_gt hRhoPos
    have hId : 1 + dscGeneralEoS K V = 2 * K / (K + V) := by
      unfold dscGeneralEoS
      rw [eq_div_iff hRhoNe, add_mul, one_mul, div_mul_cancel₀ _ hRhoNe]
      ring
    refine ⟨hId, ?_⟩
    constructor
    · intro hLt
      have hNeg : 2 * K / (K + V) < 0 := by linarith
      rw [div_lt_iff₀ hRhoPos] at hNeg
      linarith
    · intro hK
      have hNeg : 2 * K / (K + V) < 0 := by
        rw [div_lt_iff₀ hRhoPos]
        linarith
      linarith


/-! ## Section 3: Joint `TT + TE + EE` Fisher Information Variance Reduction -/

/-- Inverse scalar Fisher variance `sigma^2 = 1 / I`. -/
noncomputable def dscFisherVar (iInfo : ℝ) : ℝ :=
  1 / iInfo

/-- Marginal cosine variance `(G^{-1})_{11} = gSS / (gCC * gSS - gCS^2)` of a `2 x 2` GLS Gram matrix. -/
noncomputable def dscGramInv11 (gCC gCS gSS : ℝ) : ℝ :=
  gSS / (gCC * gSS - gCS ^ 2)

/-- Marginal sine variance `(G^{-1})_{22} = gCC / (gCC * gSS - gCS^2)` of a `2 x 2` GLS Gram matrix. -/
noncomputable def dscGramInv22 (gCC gCS gSS : ℝ) : ℝ :=
  gCC / (gCC * gSS - gCS ^ 2)

private theorem dsc_sqrt_lt_sqrt {a b : ℝ} (ha : 0 < a) (hab : a < b) :
    Real.sqrt a < Real.sqrt b := by
  have hb : 0 < b := lt_trans ha hab
  nlinarith [Real.sq_sqrt (le_of_lt ha), Real.sq_sqrt (le_of_lt hb),
    Real.sqrt_nonneg a, Real.sqrt_nonneg b]

/-- Headline Theorem 3 (Joint `TT + TE + EE` Fisher Variance Reduction):
    1. **Scalar Channel Additivity:** For all positive channel informations `iTT, iTE, iEE > 0`,
       `0 < 1 / (iTT + iTE + iEE) < 1 / (iTT + iTE) < 1 / iTT` and strictly smaller amplitude
       uncertainty `sqrt (1 / (iTT + iTE + iEE)) < sqrt (1 / iTT)`.
    2. **Correlated `2 x 2` Matrix Loewner Dominance:** For ANY symmetric positive-definite `2 x 2`
       `TT` Fisher matrix `[[a, b], [b, d]]` (`a > 0, d > 0, a d - b^2 > 0`) and ANY positive-definite
       polarization Fisher addition `[[da, db], [db, dd]]` (`da > 0, dd > 0, da dd - db^2 > 0`),
       the combined Fisher matrix `[[a + da, b + db], [b + db, d + dd]]` has strictly larger
       determinant and strictly smaller marginal variances in BOTH cosine and sine quadratures. -/
theorem thm_dsc_joint_tt_te_ee_fisher_variance_reduction :
    (∀ (iTT iTE iEE : ℝ), 0 < iTT → 0 < iTE → 0 < iEE →
      0 < dscFisherVar (iTT + iTE + iEE) ∧
      dscFisherVar (iTT + iTE + iEE) < dscFisherVar (iTT + iTE) ∧
      dscFisherVar (iTT + iTE) < dscFisherVar iTT ∧
      dscFisherVar (iTT + iTE + iEE) < dscFisherVar iTT ∧
      Real.sqrt (dscFisherVar (iTT + iTE + iEE)) < Real.sqrt (dscFisherVar iTT)) ∧
    (∀ (a b d da db dd : ℝ),
      0 < a → 0 < d → 0 < a * d - b ^ 2 →
      0 < da → 0 < dd → 0 < da * dd - db ^ 2 →
      let detTT := a * d - b ^ 2
      let detJoint := (a + da) * (d + dd) - (b + db) ^ 2
      detTT < detJoint ∧
      0 < detJoint ∧
      dscGramInv11 (a + da) (b + db) (d + dd) < dscGramInv11 a b d ∧
      dscGramInv22 (a + da) (b + db) (d + dd) < dscGramInv22 a b d) := by
  refine ⟨?_, ?_⟩
  · intro iTT iTE iEE hTT hTE hEE
    have h12 : 0 < iTT + iTE := by linarith
    have h123 : 0 < iTT + iTE + iEE := by linarith
    have hPos : 0 < dscFisherVar (iTT + iTE + iEE) := by
      unfold dscFisherVar
      exact div_pos (by norm_num) h123
    have hLt1 : dscFisherVar (iTT + iTE + iEE) < dscFisherVar (iTT + iTE) := by
      unfold dscFisherVar
      rw [div_lt_div_iff₀ h123 h12]
      linarith
    have hLt2 : dscFisherVar (iTT + iTE) < dscFisherVar iTT := by
      unfold dscFisherVar
      rw [div_lt_div_iff₀ h12 hTT]
      linarith
    have hLtAll : dscFisherVar (iTT + iTE + iEE) < dscFisherVar iTT := lt_trans hLt1 hLt2
    exact ⟨hPos, hLt1, hLt2, hLtAll, dsc_sqrt_lt_sqrt hPos hLtAll⟩
  · intro a b d da db dd ha hd hDetTT hda hdd hDetPol
    dsimp only
    have hDiffDet : ((a + da) * (d + dd) - (b + db) ^ 2) - (a * d - b ^ 2) =
        (da * dd - db ^ 2) + (a * dd + da * d - 2 * b * db) := by
      ring
    have hCrossPos : 0 < a * dd + da * d - 2 * b * db := by
      have hB2 : b ^ 2 < a * d := by linarith
      have hDb2 : db ^ 2 < da * dd := by linarith
      have hStep1 : b ^ 2 * db ^ 2 ≤ b ^ 2 * (da * dd) :=
        mul_le_mul_of_nonneg_left (le_of_lt hDb2) (sq_nonneg b)
      have hStep2 : b ^ 2 * (da * dd) < (a * d) * (da * dd) :=
        mul_lt_mul_of_pos_right hB2 (mul_pos hda hdd)
      have hStrict : b ^ 2 * db ^ 2 < (a * d) * (da * dd) := lt_of_le_of_lt hStep1 hStep2
      have hEqL : (b * db) ^ 2 = b ^ 2 * db ^ 2 := by ring
      have hEqR : (a * dd) * (da * d) = (a * d) * (da * dd) := by ring
      have hProd : (b * db) ^ 2 < (a * dd) * (da * d) := by linarith
      have hId : (a * dd + da * d) ^ 2 - (2 * b * db) ^ 2 =
          (a * dd - da * d) ^ 2 + 4 * ((a * dd) * (da * d) - (b * db) ^ 2) := by
        ring
      have hSqLt : (2 * b * db) ^ 2 < (a * dd + da * d) ^ 2 := by
        linarith [sq_nonneg (a * dd - da * d)]
      have hSPos : 0 < a * dd + da * d := by positivity
      nlinarith
    have hDetGt : a * d - b ^ 2 < (a + da) * (d + dd) - (b + db) ^ 2 := by linarith
    have hDetJointPos : 0 < (a + da) * (d + dd) - (b + db) ^ 2 := lt_trans hDetTT hDetGt
    have hInv11 : dscGramInv11 (a + da) (b + db) (d + dd) < dscGramInv11 a b d := by
      unfold dscGramInv11
      rw [div_lt_div_iff₀ hDetJointPos hDetTT]
      have hAlg : da * (d * ((a + da) * (d + dd) - (b + db) ^ 2) - (d + dd) * (a * d - b ^ 2)) =
          (da * d - b * db) ^ 2 + (d * da + b ^ 2) * (da * dd - db ^ 2) := by
        ring
      have hRhsPos : 0 < (da * d - b * db) ^ 2 + (d * da + b ^ 2) * (da * dd - db ^ 2) := by
        have h1 : 0 ≤ (da * d - b * db) ^ 2 := sq_nonneg _
        have h2 : 0 < d * da + b ^ 2 := by positivity
        have h3 : 0 < (d * da + b ^ 2) * (da * dd - db ^ 2) := mul_pos h2 hDetPol
        linarith
      have hMulPos :
          0 < da * (d * ((a + da) * (d + dd) - (b + db) ^ 2) - (d + dd) * (a * d - b ^ 2)) := by
        linarith
      have hDiffPos :
          0 < d * ((a + da) * (d + dd) - (b + db) ^ 2) - (d + dd) * (a * d - b ^ 2) :=
        pos_of_mul_pos_right hMulPos (le_of_lt hda)
      linarith
    have hInv22 : dscGramInv22 (a + da) (b + db) (d + dd) < dscGramInv22 a b d := by
      unfold dscGramInv22
      rw [div_lt_div_iff₀ hDetJointPos hDetTT]
      have hAlg : dd * (a * ((a + da) * (d + dd) - (b + db) ^ 2) - (a + da) * (a * d - b ^ 2)) =
          (dd * a - b * db) ^ 2 + (a * dd + b ^ 2) * (da * dd - db ^ 2) := by
        ring
      have hRhsPos : 0 < (dd * a - b * db) ^ 2 + (a * dd + b ^ 2) * (da * dd - db ^ 2) := by
        have h1 : 0 ≤ (dd * a - b * db) ^ 2 := sq_nonneg _
        have h2 : 0 < a * dd + b ^ 2 := by positivity
        have h3 : 0 < (a * dd + b ^ 2) * (da * dd - db ^ 2) := mul_pos h2 hDetPol
        linarith
      have hMulPos :
          0 < dd * (a * ((a + da) * (d + dd) - (b + db) ^ 2) - (a + da) * (a * d - b ^ 2)) := by
        linarith
      have hDiffPos :
          0 < a * ((a + da) * (d + dd) - (b + db) ^ 2) - (a + da) * (a * d - b ^ 2) :=
        pos_of_mul_pos_right hMulPos (le_of_lt hdd)
      linarith
    exact ⟨hDetGt, hDetJointPos, hInv11, hInv22⟩


/-! ## Section 4: Hyperbolic Horosphere Plateau Inflation (`n_s`, `r`) and Cusp Entropy Arrow -/

/-- Plateau slow-roll scalar spectral index `n_s(N) = 1 - 2 / N`. -/
noncomputable def dscSlowRollNs (N : ℝ) : ℝ :=
  1 - 2 / N

/-- Plateau slow-roll tensor-to-scalar ratio `r(N) = 12 / N^2`. -/
noncomputable def dscSlowRollR (N : ℝ) : ℝ :=
  12 / N ^ 2

private theorem dsc_log_18_gt_289 : (289 / 100 : ℝ) < Real.log 18 := by
  have hLog18 : Real.log (18 : ℝ) = Real.log 2 + Real.log 3 + Real.log 3 := by
    have h18 : (18 : ℝ) = 2 * (3 * 3) := by norm_num
    rw [h18, Real.log_mul (by norm_num) (by norm_num), Real.log_mul (by norm_num) (by norm_num)]
    ring
  have hLog2Lo : (6931471803 / 10000000000 : ℝ) < Real.log 2 :=
    lt_of_le_of_lt (by norm_num) Real.log_two_gt_d9
  have hLog3Lo : (10986122885 / 10000000000 : ℝ) < Real.log 3 :=
    lt_of_le_of_lt (by norm_num) Real.log_three_gt_d9
  linarith

/-- Headline Theorem 4 (Conditional Plateau Slow-Roll `n_s`, `r`, and Cusp Entropy Arrow):
    1. **Conditional Plateau Slow-Roll Consistency:** Conditional on the assumed Starobinsky /
       horosphere plateau potential `V(phi) = V_0 (1 - exp(-sqrt(2/3) phi / M_Pl))^2` (derivation
       of `V(phi)` from the bare `U` substrate remains open per Theorem 6), for every `N > 2`,
       `0 < dscSlowRollNs N < 1`, `0 < dscSlowRollR N`, and exact quadratic consistency
       `dscSlowRollR N = 3 * (1 - dscSlowRollNs N)^2`.
    2. **Planck and CMB-S4 Target Window (`N = 58` and `N in [50, 60]`):** Under the same assumed
       plateau slow-roll law, `dscSlowRollNs 58 in (96/100, 97/100)` (`= 28/29 ~ 0.9655`),
       `dscSlowRollR 58 in (3/1000, 4/1000)` (`= 3/841 ~ 0.00357`), and across all `N in [50, 60]`,
       `96/100 <= dscSlowRollNs N <= 97/100` and `3/1000 < dscSlowRollR N < 5/1000`.
    3. **Unconditional Past Hypothesis Cusp Entropy Step Arrow:** Bridged to `Vibe.CuspGrowth.ballShell`
       and `Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_past_hypothesis_cusp_horizon_entropy_arrow`:
       `Vibe.ballShell 0 = 1`, `S(0) = 0`, `(289 / 100 : ℝ) < Real.log 18`, and for every `r >= 1`,
       `289 / 100 < Real.log 18 <= S(r + 1) - S(r)`. -/
theorem thm_dsc_hyperbolic_horosphere_inflation_ns_r_and_entropy :
    (∀ N : ℝ, 2 < N →
      0 < dscSlowRollNs N ∧
      dscSlowRollNs N < 1 ∧
      0 < dscSlowRollR N ∧
      dscSlowRollR N = 3 * (1 - dscSlowRollNs N) ^ 2) ∧
    ((96 / 100 : ℝ) < dscSlowRollNs 58 ∧
      dscSlowRollNs 58 < (97 / 100 : ℝ) ∧
      (3 / 1000 : ℝ) < dscSlowRollR 58 ∧
      dscSlowRollR 58 < (4 / 1000 : ℝ)) ∧
    (∀ N : ℝ, 50 ≤ N → N ≤ 60 →
      (96 / 100 : ℝ) ≤ dscSlowRollNs N ∧
      dscSlowRollNs N ≤ (97 / 100 : ℝ) ∧
      (3 / 1000 : ℝ) < dscSlowRollR N ∧
      dscSlowRollR N < (5 / 1000 : ℝ)) ∧
    (Vibe.ballShell 0 = 1 ∧
      Vibe.CosmologyRealDataAndBaryogenesis.crbBallBoundaryEntropy 0 = 0 ∧
      (289 / 100 : ℝ) < Real.log 18 ∧
      ∀ r : ℕ, 1 ≤ r →
        Real.log 18 ≤
          Vibe.CosmologyRealDataAndBaryogenesis.crbBallBoundaryEntropy (r + 1) -
            Vibe.CosmologyRealDataAndBaryogenesis.crbBallBoundaryEntropy r ∧
        (289 / 100 : ℝ) <
          Vibe.CosmologyRealDataAndBaryogenesis.crbBallBoundaryEntropy (r + 1) -
            Vibe.CosmologyRealDataAndBaryogenesis.crbBallBoundaryEntropy r) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro N hN
    have hNPos : 0 < N := by linarith
    have hDivLt1 : 2 / N < 1 := by
      rw [div_lt_iff₀ hNPos]
      linarith
    have hDivPos : 0 < 2 / N := div_pos (by norm_num) hNPos
    refine ⟨?_, ?_, ?_, ?_⟩
    · unfold dscSlowRollNs
      linarith
    · unfold dscSlowRollNs
      linarith
    · unfold dscSlowRollR
      positivity
    · unfold dscSlowRollR dscSlowRollNs
      ring
  · unfold dscSlowRollNs dscSlowRollR
    refine ⟨by norm_num, by norm_num, by norm_num, by norm_num⟩
  · intro N hLo hHi
    have hNPos : 0 < N := by linarith
    have hN2Pos : 0 < N ^ 2 := by positivity
    have hNsLo : (96 / 100 : ℝ) ≤ dscSlowRollNs N := by
      unfold dscSlowRollNs
      have h1 : 2 / N ≤ 4 / 100 := by
        rw [div_le_iff₀ hNPos]
        linarith
      linarith
    have hNsHi : dscSlowRollNs N ≤ (97 / 100 : ℝ) := by
      unfold dscSlowRollNs
      have h1 : 3 / 100 ≤ 2 / N := by
        rw [le_div_iff₀ hNPos]
        linarith
      linarith
    have hRLo : (3 / 1000 : ℝ) < dscSlowRollR N := by
      unfold dscSlowRollR
      rw [lt_div_iff₀ hN2Pos]
      nlinarith
    have hRHi : dscSlowRollR N < (5 / 1000 : ℝ) := by
      unfold dscSlowRollR
      rw [div_lt_iff₀ hN2Pos]
      nlinarith
    exact ⟨hNsLo, hNsHi, hRLo, hRHi⟩
  · have hCusp := Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_past_hypothesis_cusp_horizon_entropy_arrow
    have hLog18 := dsc_log_18_gt_289
    refine ⟨Vibe.thm_foata_exact_initial_values.1.1, hCusp.1, hLog18, ?_⟩
    intro r hr
    have hStep := hCusp.2.2.2.1 r hr
    exact ⟨hStep, lt_of_lt_of_le hLog18 hStep⟩


/-! ## Section 5: Exact Discrete-Scale Log-Periodic Cosine Periodicity Identity -/

/-- `{3,4,3,4}` horosphere single-step dilation factor `lambda_horo = 3 + 2 * sqrt 2 = (1 + sqrt 2)^2`. -/
noncomputable def dscLambdaHoro : ℝ :=
  3 + 2 * Real.sqrt 2

/-- Log-periodic angular frequency `omega_log(lam) = 2 * pi / log(lam)`. -/
noncomputable def dscOmegaLog (lam : ℝ) : ℝ :=
  2 * Real.pi / Real.log lam

private theorem dsc_sqrt2_bounds :
    (1414 / 1000 : ℝ) < Real.sqrt 2 ∧ Real.sqrt 2 < (1415 / 1000 : ℝ) := by
  have hSq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hNN : 0 ≤ Real.sqrt 2 := Real.sqrt_nonneg 2
  constructor
  · nlinarith
  · nlinarith

private theorem dsc_log_pos_of_gt_one {x : ℝ} (hx : 1 < x) : 0 < Real.log x := by
  have h := Vibe.Base.RealAnalysis.log_lt_log_of_pos (by norm_num : (0 : ℝ) < 1) hx
  rw [Real.log_one] at h
  exact h

/-- Headline Theorem 5 (Exact `omega_log` Discrete-Scale Periodicity Identity):
    1. **Universal Scale Periodicity:** For EVERY dilation factor `lam > 1`, `ell > 0`, and real
       offset angle `phi`, `0 < Real.log lam`, `0 < dscOmegaLog lam`, and
       `Real.cos (dscOmegaLog lam * Real.log (lam * ell) + phi) =
       Real.cos (dscOmegaLog lam * Real.log ell + phi)`.
    2. **`{3,4,3,4}` Horosphere Ratio `lambda_horo = 3 + 2 * sqrt 2`:**
       `dscLambdaHoro = (1 + Real.sqrt 2)^2`, `582 / 100 < dscLambdaHoro < 583 / 100`,
       `1 < dscLambdaHoro`, `0 < dscOmegaLog dscLambdaHoro`, and exact periodicity under
       `ell -> (3 + 2 * sqrt 2) * ell`.
    3. **`{3,4,3,4}` Steinberg Ball-Growth Root `lambda_ball`:** Bridged directly to
       `Vibe.CosmoDarkSector.thm_cd_omega_log_steinberg_bracket`: there exists `lam` solving
       `cdSteinbergPoly lam = 0` with `2162 / 1000 < dscOmegaLog lam < 2163 / 1000` and exact
       scale periodicity under `ell -> lam * ell`. -/
theorem thm_dsc_exact_omega_log_periodicity_identity :
    (∀ (lam ell phi : ℝ), 1 < lam → 0 < ell →
      0 < Real.log lam ∧
      0 < dscOmegaLog lam ∧
      Real.cos (dscOmegaLog lam * Real.log (lam * ell) + phi) =
        Real.cos (dscOmegaLog lam * Real.log ell + phi)) ∧
    (dscLambdaHoro = (1 + Real.sqrt 2) ^ 2 ∧
      (582 / 100 : ℝ) < dscLambdaHoro ∧
      dscLambdaHoro < (583 / 100 : ℝ) ∧
      1 < dscLambdaHoro ∧
      0 < dscOmegaLog dscLambdaHoro ∧
      ∀ (ell phi : ℝ), 0 < ell →
        Real.cos (dscOmegaLog dscLambdaHoro * Real.log (dscLambdaHoro * ell) + phi) =
          Real.cos (dscOmegaLog dscLambdaHoro * Real.log ell + phi)) ∧
    (∃ lam : ℝ,
      Vibe.CosmoDarkSector.cdSteinbergPoly lam = 0 ∧
      (2162 / 1000 : ℝ) < dscOmegaLog lam ∧
      dscOmegaLog lam < (2163 / 1000 : ℝ) ∧
      ∀ (ell phi : ℝ), 0 < ell →
        Real.cos (dscOmegaLog lam * Real.log (lam * ell) + phi) =
          Real.cos (dscOmegaLog lam * Real.log ell + phi)) := by
  have hUniv : ∀ (lam ell phi : ℝ), 1 < lam → 0 < ell →
      0 < Real.log lam ∧
      0 < dscOmegaLog lam ∧
      Real.cos (dscOmegaLog lam * Real.log (lam * ell) + phi) =
        Real.cos (dscOmegaLog lam * Real.log ell + phi) := by
    intro lam ell phi hLam hEll
    have hLamPos : 0 < lam := by linarith
    have hLogPos : 0 < Real.log lam := dsc_log_pos_of_gt_one hLam
    have hLogNe : Real.log lam ≠ 0 := ne_of_gt hLogPos
    have hPiPos : 0 < Real.pi := Real.pi_pos
    have hOmPos : 0 < dscOmegaLog lam := by
      unfold dscOmegaLog
      exact div_pos (by linarith) hLogPos
    have hPer :
        Real.cos (dscOmegaLog lam * Real.log (lam * ell) + phi) =
          Real.cos (dscOmegaLog lam * Real.log ell + phi) := by
      rw [Real.log_mul (ne_of_gt hLamPos) (ne_of_gt hEll)]
      have hCancel : (2 * Real.pi / Real.log lam) * Real.log lam = 2 * Real.pi :=
        div_mul_cancel₀ (2 * Real.pi) hLogNe
      have hArg :
          dscOmegaLog lam * (Real.log lam + Real.log ell) + phi =
            (dscOmegaLog lam * Real.log ell + phi) + 2 * Real.pi := by
        unfold dscOmegaLog
        have hDist :
            2 * Real.pi / Real.log lam * (Real.log lam + Real.log ell) + phi =
              (2 * Real.pi / Real.log lam * Real.log ell + phi) +
                (2 * Real.pi / Real.log lam) * Real.log lam := by
          ring
        rw [hDist, hCancel]
      rw [hArg, Vibe.Base.RealAnalysis.cos_add_two_pi]
    exact ⟨hLogPos, hOmPos, hPer⟩
  refine ⟨hUniv, ?_, ?_⟩
  · have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hB := dsc_sqrt2_bounds
    have hSqId : dscLambdaHoro = (1 + Real.sqrt 2) ^ 2 := by
      unfold dscLambdaHoro
      have hExp : (1 + Real.sqrt 2) ^ 2 = 1 + 2 * Real.sqrt 2 + Real.sqrt 2 ^ 2 := by ring
      rw [hExp, hSq2]
      ring
    have hLo : (582 / 100 : ℝ) < dscLambdaHoro := by
      unfold dscLambdaHoro
      linarith [hB.1]
    have hHi : dscLambdaHoro < (583 / 100 : ℝ) := by
      unfold dscLambdaHoro
      linarith [hB.2]
    have hGt1 : 1 < dscLambdaHoro := by linarith
    have hOmPos : 0 < dscOmegaLog dscLambdaHoro := (hUniv dscLambdaHoro 1 0 hGt1 (by norm_num)).2.1
    refine ⟨hSqId, hLo, hHi, hGt1, hOmPos, ?_⟩
    intro ell phi hEll
    exact (hUniv dscLambdaHoro ell phi hGt1 hEll).2.2
  · rcases Vibe.CosmoDarkSector.thm_cd_omega_log_steinberg_bracket.2.2.2 with
      ⟨lam, hLamLo, _, hRoot, hOmLo, hOmHi⟩
    have hGt1 : 1 < lam := by linarith
    refine ⟨lam, hRoot, hOmLo, hOmHi, ?_⟩
    intro ell phi hEll
    exact (hUniv lam ell phi hGt1 hEll).2.2


/-! ## Section 6: Honest Dark-Sector and Cosmology Epistemic Scope Boundary -/

/-- Headline Theorem 6 (Honest Dark-Sector and Cosmology Epistemic Scope Boundary):
    Certifies the exact separation between unconditionally proved algebraic/kinematic theorems
    and open experimental or UV derivations:
    1. **Certified Tier-A Anchors:** Plateau `n_s(58) in (0.96, 0.97)`, `r(58) in (0.003, 0.004)`,
       cusp entropy step `> 2.89`, and Steinberg `omega_log in (2.162, 2.163)` with exact
       scale periodicity.
    2. **Unimodular `Lambda_int` Underdetermination:** Distinct cosmological constants `L1 != L2`
       map to the identical trace-free unimodular stress tensor `frUnimodCov`, leaving
       `Lambda_int ~ 10^{-122}` unfixed by trace-free equations alone.
    3. **Inflaton Potential Scale Underdetermination:** Positive amplitude rescaling `V -> c * V`
       leaves `n_s` and `r` identically unchanged while scaling `H^2 -> c * H^2` linearly,
       leaving the UV potential `V(phi)` from bare `U` open.
    4. **Dark-Sector Candidate Relic Multiplicity:** For any positive target relic density
       `omegaTarget > 0`, BOTH the KK-parity WIMP channel (`mKk > 0`) AND the `Z_18` QCD axion
       channel (`f12 > 0`) admit unique exact parameter realizations matching `omegaTarget`,
       certifying that relic abundance alone cannot select the dark-matter identity without
       multi-experiment direct, indirect, BBN, and haloscope discrimination. -/
theorem thm_dsc_dark_sector_and_cosmology_honest_boundary :
    (((96 / 100 : ℝ) < dscSlowRollNs 58 ∧ dscSlowRollNs 58 < (97 / 100 : ℝ)) ∧
      ((3 / 1000 : ℝ) < dscSlowRollR 58 ∧ dscSlowRollR 58 < (4 / 1000 : ℝ)) ∧
      ((289 / 100 : ℝ) < Real.log 18) ∧
      (∃ lam : ℝ,
        Vibe.CosmoDarkSector.cdSteinbergPoly lam = 0 ∧
        (2162 / 1000 : ℝ) < dscOmegaLog lam ∧
        dscOmegaLog lam < (2163 / 1000 : ℝ))) ∧
    (∀ (g gInv T : Matrix (Fin 4) (Fin 4) ℝ) (L1 L2 : ℝ),
      gInv * g = 1 →
      Vibe.LorentzYMUnimodularCC.frUnimodCov g gInv (T + L1 • g) =
        Vibe.LorentzYMUnimodularCC.frUnimodCov g gInv (T + L2 • g)) ∧
    (∀ (M_Pl V V' V'' c : ℝ), 0 < M_Pl → 0 < V → 0 < c →
      Vibe.CosmoDarkSector.cdSpectralTilt M_Pl (c * V) (c * V') (c * V'') =
        Vibe.CosmoDarkSector.cdSpectralTilt M_Pl V V' V'' ∧
      Vibe.CosmoDarkSector.cdTensorToScalar M_Pl (c * V) (c * V') =
        Vibe.CosmoDarkSector.cdTensorToScalar M_Pl V V' ∧
      Vibe.CosmoDarkSector.cdSlowRollHubbleSq M_Pl (c * V) =
        c * Vibe.CosmoDarkSector.cdSlowRollHubbleSq M_Pl V) ∧
    (∀ (omegaTarget cFo sv0 mRef cAx thetaI : ℝ),
      0 < omegaTarget → 0 < cFo → 0 < sv0 → 0 < mRef → 0 < cAx → 0 < thetaI →
      (∃! mKk : ℝ, 0 < mKk ∧ dscKkRelicDensity cFo sv0 mRef mKk = omegaTarget) ∧
      (∃! f12 : ℝ, 0 < f12 ∧ dscAxionMisalignRelic cAx f12 thetaI = omegaTarget)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · rcases thm_dsc_exact_omega_log_periodicity_identity.2.2 with ⟨lam, hRoot, hLo, hHi, _⟩
    exact ⟨⟨thm_dsc_hyperbolic_horosphere_inflation_ns_r_and_entropy.2.1.1,
        thm_dsc_hyperbolic_horosphere_inflation_ns_r_and_entropy.2.1.2.1⟩,
      ⟨thm_dsc_hyperbolic_horosphere_inflation_ns_r_and_entropy.2.1.2.2.1,
        thm_dsc_hyperbolic_horosphere_inflation_ns_r_and_entropy.2.1.2.2.2⟩,
      dsc_log_18_gt_289,
      ⟨lam, hRoot, hLo, hHi⟩⟩
  · intro g gInv T L1 L2 hInv
    exact Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_cosmology_empirical_scope_boundary.2.2.1
      g gInv T L1 L2 hInv
  · intro M_Pl V V' V'' c hM hV hc
    have hSR := Vibe.CosmoDarkSector.thm_cd_tier_c_cosmo_boundary.2.2.2.2.1 M_Pl V V' V'' c hM hV hc
    exact ⟨hSR.2.2.1, hSR.2.2.2.1, hSR.2.2.2.2⟩
  · intro omegaTarget cFo sv0 mRef cAx thetaI hOm hcFo hsv hmRef hcAx hTh
    have hcFoNe : cFo ≠ 0 := ne_of_gt hcFo
    have hsvNe : sv0 ≠ 0 := ne_of_gt hsv
    have hmRefNe : mRef ≠ 0 := ne_of_gt hmRef
    constructor
    · let mStar : ℝ := mRef * Real.sqrt (omegaTarget * sv0 / cFo)
      have hArgPos : 0 < omegaTarget * sv0 / cFo := by positivity
      have hSqrtPos : 0 < Real.sqrt (omegaTarget * sv0 / cFo) := Real.sqrt_pos.mpr hArgPos
      have hMStarPos : 0 < mStar := mul_pos hmRef hSqrtPos
      have hDivStar : mStar / mRef = Real.sqrt (omegaTarget * sv0 / cFo) := by
        rw [div_eq_iff hmRefNe]
        dsimp only [mStar]
        ring
      refine ⟨mStar, ⟨hMStarPos, ?_⟩, ?_⟩
      · unfold dscKkRelicDensity
        rw [hDivStar, Real.sq_sqrt (le_of_lt hArgPos), div_eq_iff hsvNe]
        have hRearr : cFo * (omegaTarget * sv0 / cFo) = (omegaTarget * sv0 / cFo) * cFo := by
          ring
        rw [hRearr, div_mul_cancel₀ _ hcFoNe]
      · intro m1 hM1
        have hEq1 := hM1.2
        unfold dscKkRelicDensity at hEq1
        have hSq1 : (m1 / mRef) ^ 2 = omegaTarget * sv0 / cFo := by
          have h1 : cFo * (m1 / mRef) ^ 2 = omegaTarget * sv0 := by
            rw [div_eq_iff hsvNe] at hEq1
            exact hEq1
          rw [eq_div_iff hcFoNe, mul_comm]
          exact h1
        have hSqStar : (mStar / mRef) ^ 2 = omegaTarget * sv0 / cFo := by
          rw [hDivStar, Real.sq_sqrt (le_of_lt hArgPos)]
        have hM1Pos : 0 < m1 / mRef := div_pos hM1.1 hmRef
        have hMSPos : 0 < mStar / mRef := div_pos hMStarPos hmRef
        have hSqDiff : (m1 / mRef) ^ 2 - (mStar / mRef) ^ 2 = 0 := by linarith
        have hFac : (m1 / mRef - mStar / mRef) * (m1 / mRef + mStar / mRef) =
            (m1 / mRef) ^ 2 - (mStar / mRef) ^ 2 := by
          ring
        have hProd0 : (m1 / mRef - mStar / mRef) * (m1 / mRef + mStar / mRef) = 0 := by
          rw [hFac]
          exact hSqDiff
        have hEqDiv : m1 / mRef = mStar / mRef := by
          rcases mul_eq_zero.mp hProd0 with hSub | hSum
          · linarith
          · linarith
        have hMul : m1 / mRef * mRef = mStar / mRef * mRef := by rw [hEqDiv]
        rw [div_mul_cancel₀ m1 hmRefNe, div_mul_cancel₀ mStar hmRefNe] at hMul
        exact hMul
    · let fStar : ℝ := omegaTarget / (cAx * thetaI ^ 2)
      have hDenPos : 0 < cAx * thetaI ^ 2 := by positivity
      have hDenNe : cAx * thetaI ^ 2 ≠ 0 := ne_of_gt hDenPos
      refine ⟨fStar, ⟨div_pos hOm hDenPos, ?_⟩, ?_⟩
      · unfold dscAxionMisalignRelic
        dsimp only [fStar]
        have hRearr :
            cAx * (omegaTarget / (cAx * thetaI ^ 2)) * thetaI ^ 2 =
              omegaTarget / (cAx * thetaI ^ 2) * (cAx * thetaI ^ 2) := by
          ring
        rw [hRearr, div_mul_cancel₀ omegaTarget hDenNe]
      · intro f1 hf1
        have hEq1 := hf1.2
        unfold dscAxionMisalignRelic at hEq1
        dsimp only [fStar]
        rw [eq_div_iff hDenNe, ← hEq1]
        ring

end DarkSectorAndJointCosmology
end Vibe

end
