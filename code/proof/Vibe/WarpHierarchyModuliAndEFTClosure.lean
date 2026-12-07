module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Add
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Deriv
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic

import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Joint Warp-Hierarchy Moduli Stabilization and Cross-Sector EFT Consistency Closure

Scope: Symbolic Barbieri-Giudice tuning floors and real-calculus Goldberger-Wise warp sensitivity with exact transcendental log brackets on `eta_0 = log (3 + 2 sqrt 2)`, algebraic `{3,4,3,4}` warp-power brackets and symbolic spin-1 vs spin-2 KK oblique `(j11 / j01)^2` and Goldberger-Wise backreaction scaling, correlated Peskin-Takeuchi `(S, T)` ellipsoid Schur positivity and custodial RS1 `k pi R` decoupling, quartic `m_rad^(-4)` and RS1 bulk-gluon `(1 - 1 / L)^2` radion scaling plus inelastic kinematic threshold dichotomy, and exact `4 x 4` complex block-triangular Nelson-Barr determinant reality plus symbolic `Delta N_eff` entropy dilution and two-flavor leptogenesis coercivity with same-sign Davidson-Ibarra capping.
Does not prove: Zero-input derivation of `(alpha, v, m_H, Lambda_int)`, dynamical selection of discrete warp depth `k_EW` or `delta_m` from the bare rule, rational Bessel zero values `(j_{0,1}, j_{1,1})` or observational anchors `(M_Pl, PDG 2024, HEPData LZ 2024, Planck 2018)`, or stiff numerical Boltzmann ODE integration inside Lean.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of five public headline theorems paired with
`code/compute/physics/warp-hierarchy-eft-closure-rust/` and
`test/verify/warp-hierarchy-moduli-and-eft-closure.ts`:

1. `Vibe.WarpHierarchyModuliAndEFTClosure.thm_whme_barbieri_giudice_tuning_lower_bounds`:
   Composite-Higgs Barbieri-Giudice lower bounds from LHC and oblique constraints, exact
   `HasDerivAt` Goldberger-Wise warp sensitivity, and transcendental log brackets on the exact
   `{3,4,3,4}` exponent `whmeEta0 = Real.log (3 + 2 * Real.sqrt 2)`.
2. `Vibe.WarpHierarchyModuliAndEFTClosure.thm_whme_kk_bessel_ratio_and_lhc_hierarchy_bounds`:
   Exact `{3,4,3,4}` warp-power identities and rational bracket on `(3 + 2 sqrt 2)^(-20)`,
   symbolic spin-1 vs spin-2 KK mass ordering and oblique `(j11 / j01)^2` substitution ratio, and
   Goldberger-Wise small-backreaction threshold scaling in `m_rad / Lambda_IR`.
3. `Vibe.WarpHierarchyModuliAndEFTClosure.thm_whme_oblique_st_ellipsoid_and_decoupling`:
   Positive-definiteness and marginal bounds of the correlated Peskin-Takeuchi `(S, T)` form,
   inverse-square decoupling with exact ADMS `S_RS = 2 pi (v / Lambda_IR)^2` identity, and
   custodial vs non-custodial RS1 `T` protection ratio including `k pi R`, `cos^2 theta_W`, and `j01^2`.
4. `Vibe.WarpHierarchyModuliAndEFTClosure.thm_whme_radion_dm_exclusion_and_stiff_window`:
   Quartic `(Lambda_rad * m_rad)^(-4)` radion cross-section scaling, monotonic lift suppression,
   exact RS1 bulk-gluon trace-anomaly coupling `(1 - 1 / L)^2`, and the sharp inelastic kinematic
   cutoff dichotomy around `(1 / 2) mu_Xe v_max^2`.
5. `Vibe.WarpHierarchyModuliAndEFTClosure.thm_whme_cross_sector_nelson_barr_delta_neff_and_leptogenesis_locks`:
   Exact vanishing of `(det M_NB).im` for arbitrary `4 x 4` complex block-triangular Nelson-Barr
   matrices, symbolic `Delta N_eff` `(g_1 / g_2)^4` entropy dilution, and two-flavor leptogenesis
   washout coercivity plus strict same-sign Davidson-Ibarra sum tightening.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace WarpHierarchyModuliAndEFTClosure

open Matrix

/-! ## Elementary Private Helpers -/

private theorem whme_pow_lt_pow {a b : ℝ} (ha : 0 ≤ a) (hab : a < b) :
    ∀ n : ℕ, 1 ≤ n → a ^ n < b ^ n := by
  intro n hn
  induction n with
  | zero => exact absurd hn (by decide)
  | succ k ih =>
    cases k with
    | zero =>
      change a ^ 1 < b ^ 1
      rw [pow_one, pow_one]
      exact hab
    | succ m =>
      have hk : 1 ≤ m + 1 := Nat.succ_le_succ (Nat.zero_le m)
      have hPrev : a ^ (m + 1) < b ^ (m + 1) := ih hk
      have hbPos : 0 < b := lt_of_le_of_lt ha hab
      have haPowNonneg : 0 ≤ a ^ (m + 1) := pow_nonneg ha (m + 1)
      have h1 : a ^ (m + 1) * a ≤ a ^ (m + 1) * b :=
        mul_le_mul_of_nonneg_left (le_of_lt hab) haPowNonneg
      have h2 : a ^ (m + 1) * b < b ^ (m + 1) * b :=
        mul_lt_mul_of_pos_right hPrev hbPos
      rw [pow_succ a (m + 1), pow_succ b (m + 1)]
      exact lt_of_le_of_lt h1 h2

private theorem whme_sqrt2_bounds :
    (1414 / 1000 : ℝ) < Real.sqrt 2 ∧ Real.sqrt 2 < 1415 / 1000 := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hPos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  constructor
  · have h1 : (1414 / 1000 : ℝ) ^ 2 < Real.sqrt 2 ^ 2 := by rw [hSq2]; norm_num
    nlinarith
  · have h2 : Real.sqrt 2 ^ 2 < (1415 / 1000 : ℝ) ^ 2 := by rw [hSq2]; norm_num
    nlinarith

/-! ## Section 1: Barbieri-Giudice Tuning Floors and Goldberger-Wise Calculus Sensitivity -/

/-- Exact `{3,4,3,4}` horosphere cell-hop warp factor `lambda = 3 + 2 sqrt 2`. -/
noncomputable def whmeLambdaHoro : ℝ :=
  3 + 2 * Real.sqrt 2

/-- Exact `{3,4,3,4}` single-shell logarithmic warp exponent `eta_0 = log (3 + 2 sqrt 2)`. -/
noncomputable def whmeEta0 : ℝ :=
  Real.log whmeLambdaHoro

/-- Warped suppression factor `lambda^(-k) = (1 / (3 + 2 sqrt 2))^k`. -/
noncomputable def whmeWarpPow (k : ℕ) : ℝ :=
  (1 / whmeLambdaHoro) ^ k

/-- Composite-Higgs / IR-scale Barbieri-Giudice electroweak tuning `Delta_BG(v, f) = f^2 / (2 v^2)`. -/
noncomputable def whmeBarbieriGiudice (v f : ℝ) : ℝ :=
  f ^ 2 / (2 * v ^ 2)

/-- Warped IR scale `Lambda_IR(M_Pl, y) = M_Pl * exp (-y)` as a function of warp exponent `y = k * eta_0`. -/
noncomputable def whmeWarpedScale (mPl y : ℝ) : ℝ :=
  mPl * Real.exp (-y)

/-- Oblique `S` shift `S_KK(c_S, v, m_KK) = c_S * (v / m_KK)^2`. -/
noncomputable def whmeObliqueS (cS v mKK : ℝ) : ℝ :=
  cS * (v / mKK) ^ 2

/-- Goldberger-Wise backreaction product `l * eps = (sqrt 3 / 2) * (m_rad / Lambda_IR)`. -/
noncomputable def whmeGwBackreaction (mRad lamIR : ℝ) : ℝ :=
  (Real.sqrt 3 / 2) * (mRad / lamIR)

private theorem whme_eta0_bounds :
    (7 / 4 : ℝ) < whmeEta0 ∧ whmeEta0 < 9 / 5 := by
  have ⟨hSqLo, hSqHi⟩ := whme_sqrt2_bounds
  have hLamLo : (5828 / 1000 : ℝ) < whmeLambdaHoro := by
    unfold whmeLambdaHoro
    linarith
  have hLamHi : whmeLambdaHoro < 583 / 100 := by
    unfold whmeLambdaHoro
    linarith
  have hLamPos : 0 < whmeLambdaHoro := by linarith
  have hExpPos1 : 0 < Real.exp 1 := Real.exp_pos 1
  have hExpLo : (2718 / 1000 : ℝ) < Real.exp 1 :=
    lt_trans (by norm_num) Real.exp_one_gt_d9
  have hExpHi : Real.exp 1 < 2719 / 1000 :=
    lt_trans Real.exp_one_lt_d9 (by norm_num)
  constructor
  · unfold whmeEta0
    rw [Real.lt_log_iff_exp_lt hLamPos]
    have hPowEq : Real.exp (7 / 4 : ℝ) ^ 4 = Real.exp 1 ^ 7 := by
      have h1 : Real.exp (((4 : ℕ) : ℝ) * (7 / 4 : ℝ)) = Real.exp (7 / 4 : ℝ) ^ 4 :=
        Real.exp_nat_mul (7 / 4 : ℝ) 4
      have h2 : Real.exp (((7 : ℕ) : ℝ) * (1 : ℝ)) = Real.exp 1 ^ 7 :=
        Real.exp_nat_mul (1 : ℝ) 7
      have hArg : ((4 : ℕ) : ℝ) * (7 / 4 : ℝ) = ((7 : ℕ) : ℝ) * (1 : ℝ) := by norm_num
      rw [← h1, ← h2, hArg]
    have hExp7Hi : Real.exp 1 ^ 7 < (2719 / 1000 : ℝ) ^ 7 :=
      whme_pow_lt_pow (le_of_lt hExpPos1) hExpHi 7 (by decide)
    have hLam4Lo : (5828 / 1000 : ℝ) ^ 4 < whmeLambdaHoro ^ 4 :=
      whme_pow_lt_pow (by norm_num) hLamLo 4 (by decide)
    have hGap : (2719 / 1000 : ℝ) ^ 7 < (5828 / 1000 : ℝ) ^ 4 := by norm_num
    have hPowLt : Real.exp (7 / 4 : ℝ) ^ 4 < whmeLambdaHoro ^ 4 := by
      rw [hPowEq]
      linarith
    rcases lt_or_ge (Real.exp (7 / 4 : ℝ)) whmeLambdaHoro with hLt | hGe
    · exact hLt
    · exfalso
      have hLe : whmeLambdaHoro ^ 4 ≤ Real.exp (7 / 4 : ℝ) ^ 4 := by
        rcases eq_or_lt_of_le hGe with hEq | hStrict
        · rw [hEq]
          exact le_rfl
        · exact le_of_lt (whme_pow_lt_pow (le_of_lt hLamPos) hStrict 4 (by decide))
      linarith
  · unfold whmeEta0
    rw [Real.log_lt_iff_lt_exp hLamPos]
    have hE95Pos : 0 < Real.exp (9 / 5 : ℝ) := Real.exp_pos (9 / 5)
    have hPowEq : Real.exp (9 / 5 : ℝ) ^ 5 = Real.exp 1 ^ 9 := by
      have h1 : Real.exp (((5 : ℕ) : ℝ) * (9 / 5 : ℝ)) = Real.exp (9 / 5 : ℝ) ^ 5 :=
        Real.exp_nat_mul (9 / 5 : ℝ) 5
      have h2 : Real.exp (((9 : ℕ) : ℝ) * (1 : ℝ)) = Real.exp 1 ^ 9 :=
        Real.exp_nat_mul (1 : ℝ) 9
      have hArg : ((5 : ℕ) : ℝ) * (9 / 5 : ℝ) = ((9 : ℕ) : ℝ) * (1 : ℝ) := by norm_num
      rw [← h1, ← h2, hArg]
    have hExp9Lo : (2718 / 1000 : ℝ) ^ 9 < Real.exp 1 ^ 9 :=
      whme_pow_lt_pow (by norm_num) hExpLo 9 (by decide)
    have hLam5Hi : whmeLambdaHoro ^ 5 < (583 / 100 : ℝ) ^ 5 :=
      whme_pow_lt_pow (le_of_lt hLamPos) hLamHi 5 (by decide)
    have hGap : (583 / 100 : ℝ) ^ 5 < (2718 / 1000 : ℝ) ^ 9 := by norm_num
    have hPowLt : whmeLambdaHoro ^ 5 < Real.exp (9 / 5 : ℝ) ^ 5 := by
      rw [hPowEq]
      linarith
    rcases lt_or_ge whmeLambdaHoro (Real.exp (9 / 5 : ℝ)) with hLt | hGe
    · exact hLt
    · exfalso
      have hLe : Real.exp (9 / 5 : ℝ) ^ 5 ≤ whmeLambdaHoro ^ 5 := by
        rcases eq_or_lt_of_le hGe with hEq | hStrict
        · rw [hEq]
          exact le_rfl
        · exact le_of_lt (whme_pow_lt_pow (le_of_lt hE95Pos) hStrict 5 (by decide))
      linarith

/-- Headline Theorem 1 (Barbieri-Giudice Tuning Lower Bounds and Goldberger-Wise Sensitivity):
    1. For any `v > 0`, `0 < f_1 < f_2`, `Delta_BG(v, f)` is strictly positive and strictly increasing.
    2. Coupling `m_KK = j * Lambda_IR >= M_LHC` forces `Delta_BG(v, Lambda_IR) >= M_LHC^2 / (2 j^2 v^2)`.
    3. Any oblique bound `S_KK(c_S, v, m_KK) <= S_max` forces `Delta_BG(v, m_KK) >= c_S / (2 S_max)`.
    4. Exact Goldberger-Wise logarithmic warp sensitivity `HasDerivAt (log (M_Pl exp (-u))) (-1) y`
       and `|y * (-1)| = y` for every `y > 0`.
    5. Exact transcendental brackets on the `{3,4,3,4}` single-shell warp exponent
       `whmeEta0 = Real.log (3 + 2 * Real.sqrt 2)`: `7 / 4 < whmeEta0 < 9 / 5`, forcing
       `33 < 19 * whmeEta0 < 35` at `k = 19` and `35 < 20 * whmeEta0 < 36` at `k = 20`. -/
theorem thm_whme_barbieri_giudice_tuning_lower_bounds :
    (∀ v f1 f2 : ℝ, 0 < v → 0 < f1 → f1 < f2 →
      0 < whmeBarbieriGiudice v f1 ∧
      whmeBarbieriGiudice v f1 < whmeBarbieriGiudice v f2) ∧
    (∀ v lamIR j mLHC : ℝ, 0 < v → 0 < lamIR → 0 < j → 0 < mLHC →
      mLHC ≤ j * lamIR →
      mLHC ^ 2 / (2 * j ^ 2 * v ^ 2) ≤ whmeBarbieriGiudice v lamIR) ∧
    (∀ cS v mKK sMax : ℝ, 0 < cS → 0 < v → 0 < mKK → 0 < sMax →
      whmeObliqueS cS v mKK ≤ sMax →
      0 < cS / (2 * sMax) ∧ cS / (2 * sMax) ≤ whmeBarbieriGiudice v mKK) ∧
    (∀ mPl y : ℝ, 0 < mPl →
      HasDerivAt (fun u : ℝ => Real.log (whmeWarpedScale mPl u)) (-1) y ∧
      (0 < y → |y * (-1 : ℝ)| = y)) ∧
    ((7 / 4 : ℝ) < whmeEta0 ∧ whmeEta0 < 9 / 5 ∧
      (33 : ℝ) < 19 * whmeEta0 ∧ 19 * whmeEta0 < 35 ∧
      (35 : ℝ) < 20 * whmeEta0 ∧ 20 * whmeEta0 < 36) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro v f1 f2 hv hf1 hlt
    unfold whmeBarbieriGiudice
    have hDen : 0 < 2 * v ^ 2 := by positivity
    constructor
    · positivity
    · rw [div_lt_div_iff₀ hDen hDen]
      have hSq : f1 ^ 2 < f2 ^ 2 := by nlinarith
      exact mul_lt_mul_of_pos_right hSq hDen
  · intro v lamIR j mLHC hv hLam hj hLhc hBound
    unfold whmeBarbieriGiudice
    have hDen1 : 0 < 2 * j ^ 2 * v ^ 2 := by positivity
    have hDen2 : 0 < 2 * v ^ 2 := by positivity
    rw [div_le_div_iff₀ hDen1 hDen2]
    have hSq : mLHC ^ 2 ≤ (j * lamIR) ^ 2 := by nlinarith
    have hMul : mLHC ^ 2 * (2 * v ^ 2) ≤ (j * lamIR) ^ 2 * (2 * v ^ 2) :=
      mul_le_mul_of_nonneg_right hSq (le_of_lt hDen2)
    have hEq : (j * lamIR) ^ 2 * (2 * v ^ 2) = lamIR ^ 2 * (2 * j ^ 2 * v ^ 2) := by ring
    linarith
  · intro cS v mKK sMax hcS hv hmKK hsMax hObl
    unfold whmeObliqueS whmeBarbieriGiudice at *
    have hvSq : 0 < v ^ 2 := sq_pos_of_pos hv
    have hmSq : 0 < mKK ^ 2 := sq_pos_of_pos hmKK
    have hProd : cS * v ^ 2 ≤ sMax * mKK ^ 2 := by
      have h1 : cS * (v ^ 2 / mKK ^ 2) ≤ sMax := by
        simpa [div_pow] using hObl
      have h2 : cS * v ^ 2 / mKK ^ 2 ≤ sMax := by
        simpa [mul_div_assoc] using h1
      exact (div_le_iff₀ hmSq).mp h2
    have hDen1 : 0 < 2 * sMax := by positivity
    have hDen2 : 0 < 2 * v ^ 2 := by positivity
    refine ⟨div_pos hcS hDen1, ?_⟩
    rw [div_le_div_iff₀ hDen1 hDen2]
    linarith
  · intro mPl y hMPl
    constructor
    · have hEqFun : (fun u : ℝ => Real.log (whmeWarpedScale mPl u)) =
          (fun u : ℝ => Real.log mPl - u) := by
        funext u
        unfold whmeWarpedScale
        rw [Real.log_mul (ne_of_gt hMPl) (ne_of_gt (Real.exp_pos (-u))), Real.log_exp]
        ring
      rw [hEqFun]
      have hConst : HasDerivAt (fun _ : ℝ => Real.log mPl) 0 y := hasDerivAt_const y (Real.log mPl)
      have hId : HasDerivAt (fun u : ℝ => u) 1 y := hasDerivAt_id y
      have hSub : HasDerivAt (fun u : ℝ => Real.log mPl - u) (0 - 1) y := hConst.sub hId
      simpa using hSub
    · intro hy
      rw [mul_neg_one, abs_neg, abs_of_pos hy]
  · have ⟨hLo, hHi⟩ := whme_eta0_bounds
    refine ⟨hLo, hHi, by linarith, by linarith, by linarith, by linarith⟩

/-! ## Section 2: {3,4,3,4} Warp-Power Brackets, Spin-1 vs Spin-2 KK Ratio, and GW Backreaction -/

/-- Headline Theorem 2 (`{3,4,3,4}` Warp-Power Brackets, Spin-1 vs Spin-2 Oblique Ratio, and GW Backreaction):
    1. Exact `{3,4,3,4}` warp-power step relations (`k = 19, 20, 21`) and algebraic bracket
       `48 / 10^17 < (3 + 2 sqrt 2)^(-20) < 49 / 10^17`.
    2. Symbolic spin-1 (`j01`) vs spin-2 (`j11 > j01 > 0`) KK tower separation:
       `j01 * lamIR < j11 * lamIR`, pinning `j01 * lamIR <= mDM` caps `j11 * lamIR <= (j11 / j01) * mDM`,
       and the bare spin-1 LHC floor `mLHC / j01` strictly exceeds the spin-2 floor `mLHC / j11`.
    3. Exact spin-1 vs spin-2 oblique substitution ratio: substituting spin-2 `j11 * lamIR` into
       `whmeObliqueS` instead of spin-1 `j01 * lamIR` suppresses `S` by the exact factor `(j11 / j01)^2 > 1`.
    4. Exact Goldberger-Wise backreaction scaling:
       `whmeGwBackreaction(m_rad, lamIR)^2 = (3 / 4) * (m_rad / lamIR)^2`, equivalence with
       `m_rad / lamIR <= rhoMax`, and strict reduction as `lamIR` increases. -/
theorem thm_whme_kk_bessel_ratio_and_lhc_hierarchy_bounds :
    (whmeWarpPow 19 = whmeWarpPow 20 * whmeLambdaHoro ∧
      whmeWarpPow 21 = whmeWarpPow 20 / whmeLambdaHoro ∧
      (48 : ℝ) / 10 ^ 17 < whmeWarpPow 20 ∧
      whmeWarpPow 20 < (49 : ℝ) / 10 ^ 17) ∧
    (∀ j01 j11 lamIR mDM mLHC : ℝ,
      0 < j01 → j01 < j11 → 0 < lamIR → 0 < mDM → 0 < mLHC →
      j01 * lamIR < j11 * lamIR ∧
      (j01 * lamIR ≤ mDM → j11 * lamIR ≤ (j11 / j01) * mDM) ∧
      mLHC / j11 < mLHC / j01) ∧
    (∀ cS v lamIR j01 j11 : ℝ,
      0 < cS → 0 < v → 0 < lamIR → 0 < j01 → j01 < j11 →
      whmeObliqueS cS v (j01 * lamIR) / whmeObliqueS cS v (j11 * lamIR) = (j11 / j01) ^ 2 ∧
      whmeObliqueS cS v (j11 * lamIR) < whmeObliqueS cS v (j01 * lamIR)) ∧
    (∀ mRad lamIR rhoMax : ℝ, 0 < mRad → 0 < lamIR →
      0 < whmeGwBackreaction mRad lamIR ∧
      whmeGwBackreaction mRad lamIR ^ 2 = (3 / 4 : ℝ) * (mRad / lamIR) ^ 2 ∧
      (mRad / lamIR ≤ rhoMax ↔ whmeGwBackreaction mRad lamIR ≤ (Real.sqrt 3 / 2) * rhoMax)) ∧
    (∀ mRad lam1 lam2 : ℝ, 0 < mRad → 0 < lam1 → lam1 < lam2 →
      whmeGwBackreaction mRad lam2 < whmeGwBackreaction mRad lam1) := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have ⟨hSqLo, _⟩ := whme_sqrt2_bounds
  have hLamLo : (5828 / 1000 : ℝ) < whmeLambdaHoro := by
    unfold whmeLambdaHoro
    linarith
  have hLamPos : 0 < whmeLambdaHoro := by linarith
  have hLamSqEq : whmeLambdaHoro ^ 2 = 17 + 12 * Real.sqrt 2 := by
    unfold whmeLambdaHoro
    calc
      (3 + 2 * Real.sqrt 2) ^ 2 = 9 + 12 * Real.sqrt 2 + 4 * Real.sqrt 2 ^ 2 := by ring
      _ = 17 + 12 * Real.sqrt 2 := by rw [hSq2]; ring
  have hLamSqLo : (3397 / 100 : ℝ) < whmeLambdaHoro ^ 2 := by
    rw [hLamSqEq]
    have h2 : (1697 / 100 : ℝ) ^ 2 < (12 * Real.sqrt 2) ^ 2 := by
      calc
        (1697 / 100 : ℝ) ^ 2 = 2879809 / 10000 := by norm_num
        _ < 288 := by norm_num
        _ = 144 * 2 := by norm_num
        _ = 144 * Real.sqrt 2 ^ 2 := by rw [hSq2]
        _ = (12 * Real.sqrt 2) ^ 2 := by ring
    have hSq2Pos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
    nlinarith
  have hLamSqHi : whmeLambdaHoro ^ 2 < 34 := by
    rw [hLamSqEq]
    have h2 : (12 * Real.sqrt 2) ^ 2 < (17 : ℝ) ^ 2 := by
      calc
        (12 * Real.sqrt 2) ^ 2 = 144 * Real.sqrt 2 ^ 2 := by ring
        _ = 144 * 2 := by rw [hSq2]
        _ < 17 ^ 2 := by norm_num
    have hSq2Pos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
    nlinarith
  have hInvSqLo : (1 / 34 : ℝ) < (1 / whmeLambdaHoro) ^ 2 := by
    rw [one_div_pow, div_lt_div_iff₀ (by norm_num) (pow_pos hLamPos 2)]
    linarith
  have hInvSqHi : (1 / whmeLambdaHoro) ^ 2 < 100 / 3397 := by
    rw [one_div_pow, div_lt_div_iff₀ (pow_pos hLamPos 2) (by norm_num)]
    linarith
  have hW20Eq : whmeWarpPow 20 = ((1 / whmeLambdaHoro) ^ 2) ^ 10 := by
    unfold whmeWarpPow
    rw [← pow_mul]
  have hW20Lo : (48 : ℝ) / 10 ^ 17 < whmeWarpPow 20 := by
    rw [hW20Eq]
    have h1 : (1 / 34 : ℝ) ^ 10 < ((1 / whmeLambdaHoro) ^ 2) ^ 10 :=
      whme_pow_lt_pow (by norm_num) hInvSqLo 10 (by decide)
    have h2 : (48 : ℝ) / 10 ^ 17 < (1 / 34 : ℝ) ^ 10 := by norm_num
    linarith
  have hW20Hi : whmeWarpPow 20 < (49 : ℝ) / 10 ^ 17 := by
    rw [hW20Eq]
    have h1 : ((1 / whmeLambdaHoro) ^ 2) ^ 10 < (100 / 3397 : ℝ) ^ 10 :=
      whme_pow_lt_pow (by positivity) hInvSqHi 10 (by decide)
    have h2 : (100 / 3397 : ℝ) ^ 10 < (49 : ℝ) / 10 ^ 17 := by norm_num
    linarith
  have hW21Eq : whmeWarpPow 21 = whmeWarpPow 20 / whmeLambdaHoro := by
    unfold whmeWarpPow
    rw [pow_succ]
    ring
  have hW19Eq : whmeWarpPow 19 = whmeWarpPow 20 * whmeLambdaHoro := by
    unfold whmeWarpPow
    have hNe : whmeLambdaHoro ≠ 0 := ne_of_gt hLamPos
    rw [pow_succ]
    field_simp [hNe]
  refine ⟨⟨hW19Eq, hW21Eq, hW20Lo, hW20Hi⟩, ?_, ?_, ?_, ?_⟩
  · intro j01 j11 lamIR mDM mLHC hj01 hjLt hLam hmDM hLhc
    have hj11 : 0 < j11 := lt_trans hj01 hjLt
    refine ⟨mul_lt_mul_of_pos_right hjLt hLam, ?_, ?_⟩
    · intro hPin
      have hMul : j11 * (j01 * lamIR) ≤ j11 * mDM :=
        mul_le_mul_of_nonneg_left hPin (le_of_lt hj11)
      have hEq1 : j11 * (j01 * lamIR) = (j11 * lamIR) * j01 := by ring
      have hDiv : j11 * lamIR ≤ (j11 * mDM) / j01 := by
        rw [le_div_iff₀ hj01]
        linarith
      have hEq2 : (j11 * mDM) / j01 = (j11 / j01) * mDM := by ring
      linarith
    · rw [div_lt_div_iff₀ hj11 hj01]
      exact mul_lt_mul_of_pos_left hjLt hLhc
  · intro cS v lamIR j01 j11 hcS hv hLam hj01 hjLt
    unfold whmeObliqueS
    have hj11 : 0 < j11 := lt_trans hj01 hjLt
    have hcNe : cS ≠ 0 := ne_of_gt hcS
    have hvNe : v ≠ 0 := ne_of_gt hv
    have hLamNe : lamIR ≠ 0 := ne_of_gt hLam
    have hj01Ne : j01 ≠ 0 := ne_of_gt hj01
    have hj11Ne : j11 ≠ 0 := ne_of_gt hj11
    constructor
    · field_simp [hcNe, hvNe, hLamNe, hj01Ne, hj11Ne] <;> ring
    · have hDenPos1 : 0 < (j01 * lamIR) ^ 2 := by positivity
      have hDenPos2 : 0 < (j11 * lamIR) ^ 2 := by positivity
      have hDenLt : (j01 * lamIR) ^ 2 < (j11 * lamIR) ^ 2 := by
        have hM : j01 * lamIR < j11 * lamIR := mul_lt_mul_of_pos_right hjLt hLam
        nlinarith
      have hDivLt : v ^ 2 / (j11 * lamIR) ^ 2 < v ^ 2 / (j01 * lamIR) ^ 2 := by
        rw [div_lt_div_iff₀ hDenPos2 hDenPos1]
        exact mul_lt_mul_of_pos_left hDenLt (sq_pos_of_pos hv)
      simpa [div_pow] using mul_lt_mul_of_pos_left hDivLt hcS
  · intro mRad lamIR rhoMax hmRad hLam
    unfold whmeGwBackreaction
    have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hSq3Pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
    have hFacPos : 0 < Real.sqrt 3 / 2 := by positivity
    refine ⟨by positivity, ?_, ?_⟩
    · calc
        (Real.sqrt 3 / 2 * (mRad / lamIR)) ^ 2
            = (Real.sqrt 3 ^ 2 / 4) * (mRad / lamIR) ^ 2 := by ring
        _ = (3 / 4 : ℝ) * (mRad / lamIR) ^ 2 := by rw [hSq3]
    · constructor
      · intro hLe
        exact mul_le_mul_of_nonneg_left hLe (le_of_lt hFacPos)
      · intro hLe
        nlinarith
  · intro mRad lam1 lam2 hmRad hL1 hL12
    unfold whmeGwBackreaction
    have hL2 : 0 < lam2 := lt_trans hL1 hL12
    have hFacPos : 0 < Real.sqrt 3 / 2 := by
      have : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
      positivity
    have hDivLt : mRad / lam2 < mRad / lam1 := by
      rw [div_lt_div_iff₀ hL2 hL1]
      exact mul_lt_mul_of_pos_left hL12 hmRad
    exact mul_lt_mul_of_pos_left hDivLt hFacPos

/-! ## Section 3: Correlated Peskin-Takeuchi (S, T) Ellipsoid and Custodial Decoupling -/

/-- Correlated 2-dof Peskin-Takeuchi chi-squared quadratic form:
    `chi2_ST = (dS^2 - 2 rho dS dT + dT^2) / (1 - rho^2)`. -/
noncomputable def whmeChi2ST (dS dT rho : ℝ) : ℝ :=
  (dS ^ 2 - 2 * rho * dS * dT + dT ^ 2) / (1 - rho ^ 2)

/-- 1-loop custodial-protected top-partner `T` coefficient `c_T^{1L} = 9 y_t^4 / (16 pi^2 alpha_0)`. -/
noncomputable def whmeCoeffT1L (yT alpha0 : ℝ) : ℝ :=
  (9 * yT ^ 4) / (16 * Real.pi ^ 2 * alpha0)

/-- Unprotected tree-level RS1 non-custodial `T` coefficient (relative to `(v / m_KK^vec)^2`)
    including the exact warp volume factor `k pi R` and `cos^2 theta_W`:
    `c_T^{no-cust,RS} = pi * (k pi R) * j_{0,1}^2 / (2 * cos^2 theta_W)`. -/
noncomputable def whmeCoeffTNoCustRS (kPiR j01 cW2 : ℝ) : ℝ :=
  (Real.pi * kPiR * j01 ^ 2) / (2 * cW2)

/-- Headline Theorem 3 (Correlated Peskin-Takeuchi `(S, T)` Ellipsoid and Custodial RS1 Decoupling):
    1. For every `rho` with `rho^2 < 1`, `whmeChi2ST dS dT rho >= dS^2 >= 0`,
       `whmeChi2ST dS dT rho >= dT^2 >= 0`, and `whmeChi2ST dS dT rho = 0 ↔ dS = 0 ∧ dT = 0`.
    2. Exact inverse-square oblique decoupling `whmeObliqueS cS v (r * mKK) = whmeObliqueS cS v mKK / r^2`,
       and exact ADMS warped `S_RS` identity `whmeObliqueS (2 pi j01^2) v (j01 * lamIR) = 2 pi (v / lamIR)^2`.
    3. Exact custodial `SO(4)` RS1 protection ratio including `k pi R` and `cos^2 theta_W`:
       `c_T^{no-cust,RS} / c_T^{1L} = 8 pi^3 alpha_0 (k pi R) j_{0,1}^2 / (9 c_W^2 y_t^4)`,
       strictly exceeding `25` whenever `0 < y_t <= 1`, `0 < c_W^2 <= 1`, and `1 <= alpha_0 (k pi R) j_{0,1}^2`. -/
theorem thm_whme_oblique_st_ellipsoid_and_decoupling :
    (∀ dS dT rho : ℝ, rho ^ 2 < 1 →
      0 ≤ whmeChi2ST dS dT rho ∧
      dS ^ 2 ≤ whmeChi2ST dS dT rho ∧
      dT ^ 2 ≤ whmeChi2ST dS dT rho ∧
      (whmeChi2ST dS dT rho = 0 ↔ dS = 0 ∧ dT = 0)) ∧
    (∀ cS v mKK r : ℝ, 0 < mKK → 0 < r →
      whmeObliqueS cS v (r * mKK) = whmeObliqueS cS v mKK / r ^ 2) ∧
    (∀ v lamIR j01 : ℝ, 0 < lamIR → 0 < j01 →
      whmeObliqueS (2 * Real.pi * j01 ^ 2) v (j01 * lamIR) = 2 * Real.pi * (v / lamIR) ^ 2) ∧
    (∀ yT alpha0 kPiR j01 cW2 : ℝ,
      0 < yT → 0 < alpha0 → 0 < kPiR → 0 < j01 → 0 < cW2 →
      whmeCoeffTNoCustRS kPiR j01 cW2 / whmeCoeffT1L yT alpha0 =
        (8 * Real.pi ^ 3 * alpha0 * kPiR * j01 ^ 2) / (9 * cW2 * yT ^ 4) ∧
      (yT ≤ 1 → cW2 ≤ 1 → 1 ≤ alpha0 * kPiR * j01 ^ 2 →
        (25 : ℝ) < whmeCoeffTNoCustRS kPiR j01 cW2 / whmeCoeffT1L yT alpha0)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro dS dT rho hRho
    unfold whmeChi2ST
    have hDen : 0 < 1 - rho ^ 2 := by linarith
    have hId1 : dS ^ 2 - 2 * rho * dS * dT + dT ^ 2 = (1 - rho ^ 2) * dS ^ 2 + (dT - rho * dS) ^ 2 := by
      ring
    have hId2 : dS ^ 2 - 2 * rho * dS * dT + dT ^ 2 = (1 - rho ^ 2) * dT ^ 2 + (dS - rho * dT) ^ 2 := by
      ring
    have hGeDS : dS ^ 2 ≤ (dS ^ 2 - 2 * rho * dS * dT + dT ^ 2) / (1 - rho ^ 2) := by
      rw [le_div_iff₀ hDen, hId1]
      nlinarith [sq_nonneg (dT - rho * dS)]
    have hGeDT : dT ^ 2 ≤ (dS ^ 2 - 2 * rho * dS * dT + dT ^ 2) / (1 - rho ^ 2) := by
      rw [le_div_iff₀ hDen, hId2]
      nlinarith [sq_nonneg (dS - rho * dT)]
    refine ⟨le_trans (sq_nonneg dS) hGeDS, hGeDS, hGeDT, ?_⟩
    constructor
    · intro hZero
      have hSsq : dS ^ 2 ≤ 0 := hZero ▸ hGeDS
      have hTsq : dT ^ 2 ≤ 0 := hZero ▸ hGeDT
      exact ⟨by nlinarith, by nlinarith⟩
    · rintro ⟨rfl, rfl⟩
      simp
  · intro cS v mKK r hm hr
    unfold whmeObliqueS
    have hmNe : mKK ≠ 0 := ne_of_gt hm
    have hrNe : r ≠ 0 := ne_of_gt hr
    field_simp [hmNe, hrNe]
  · intro v lamIR j01 hLam hj01
    unfold whmeObliqueS
    have hLamNe : lamIR ≠ 0 := ne_of_gt hLam
    have hjNe : j01 ≠ 0 := ne_of_gt hj01
    field_simp [hLamNe, hjNe] <;> ring
  · intro yT alpha0 kPiR j01 cW2 hyT hAlpha _hkPiR _hj01 hcW2
    unfold whmeCoeffTNoCustRS whmeCoeffT1L
    have hyNe : yT ≠ 0 := ne_of_gt hyT
    have hAlphaNe : alpha0 ≠ 0 := ne_of_gt hAlpha
    have hcWNe : cW2 ≠ 0 := ne_of_gt hcW2
    have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
    have hEq :
        ((Real.pi * kPiR * j01 ^ 2) / (2 * cW2)) /
          ((9 * yT ^ 4) / (16 * Real.pi ^ 2 * alpha0)) =
        (8 * Real.pi ^ 3 * alpha0 * kPiR * j01 ^ 2) / (9 * cW2 * yT ^ 4) := by
      field_simp [hyNe, hAlphaNe, hcWNe, hPiNe] <;> ring
    refine ⟨hEq, ?_⟩
    intro hyLe hcWLe hProdGe
    rw [hEq]
    have hPiLo : (314 / 100 : ℝ) < Real.pi := by
      have h := Real.pi_gt_d2
      linarith
    have hPiSq : (985 / 100 : ℝ) < Real.pi ^ 2 := by nlinarith
    have hPiCube : (30 : ℝ) < Real.pi ^ 3 := by nlinarith
    have hy4Pos : 0 < yT ^ 4 := pow_pos hyT 4
    have hyPow : yT ^ 4 ≤ 1 := by
      have h2 : yT ^ 2 ≤ 1 := by nlinarith
      nlinarith
    have hDenPos : 0 < 9 * cW2 * yT ^ 4 := by positivity
    have hDenLe : 9 * cW2 * yT ^ 4 ≤ 9 := by nlinarith
    have hNumGt : (240 : ℝ) < 8 * Real.pi ^ 3 * alpha0 * kPiR * j01 ^ 2 := by
      have hAssoc : 8 * Real.pi ^ 3 * alpha0 * kPiR * j01 ^ 2 =
          (8 * Real.pi ^ 3) * (alpha0 * kPiR * j01 ^ 2) := by ring
      rw [hAssoc]
      nlinarith
    rw [lt_div_iff₀ hDenPos]
    nlinarith

/-! ## Section 4: Quartic Radion Direct-Detection Suppression and Inelastic Threshold Dichotomy -/

/-- Radion-mediated spin-independent nucleon cross section in natural units:
    `sigma_rad = (mu_N^2 / pi) * (c_rad * f_N * m_N * m_DM / (Lambda_rad^2 * m_rad^2))^2`. -/
noncomputable def whmeSigmaRadion (muN cRad fN mN mDM lamRad mRad : ℝ) : ℝ :=
  (muN ^ 2 / Real.pi) * ((cRad * fN * mN * mDM) / (lamRad ^ 2 * mRad ^ 2)) ^ 2

/-- RS1 bulk-gluon trace-anomaly radion-nucleon coupling `f_rad_bulk(L) = 1 - 1 / L` (`L = k pi r_c`). -/
noncomputable def whmeFRadBulk (kPiR : ℝ) : ℝ :=
  1 - 1 / kPiR

/-- Inelastic nuclear recoil kinematic discriminant `v_rel^2 - 2 delta_m / mu_Xe`. -/
noncomputable def whmeInelasticDisc (muXe vRel deltaM : ℝ) : ℝ :=
  vRel ^ 2 - (2 * deltaM) / muXe

/-- Headline Theorem 4 (Quartic `m_rad^(-4)` Suppression, RS1 Bulk-Gluon Coupling, and Inelastic Window):
    1. Exact quartic scaling in `Lambda_rad` and `m_rad`:
       `sigma_rad(t * Lambda_rad, s * m_rad) = sigma_rad(Lambda_rad, m_rad) / (t^4 * s^4)`.
    2. Symbolic monotonic quartic lift bound: for any `r > 0` and `r * m1 <= m2`,
       `r^4 * sigma_rad(m2) <= sigma_rad(m1)`.
    3. Exact RS1 bulk-gluon trace-anomaly scaling `whmeFRadBulk L = 1 - 1 / L`: for every `L > 1`,
       `0 < whmeFRadBulk L < 1`, `sigma_rad(f_bulk) = (1 - 1 / L)^2 * sigma_rad(1)`, and
       `whmeFRadBulk L` increases strictly with `L`.
    4. Sharp inelastic kinematic threshold dichotomy around `(1 / 2) * mu_Xe * v_max^2`. -/
theorem thm_whme_radion_dm_exclusion_and_stiff_window :
    (∀ muN cRad fN mN mDM lamRad mRad s t : ℝ,
      0 < lamRad → 0 < mRad → 0 < s → 0 < t →
      whmeSigmaRadion muN cRad fN mN mDM (t * lamRad) (s * mRad) =
        whmeSigmaRadion muN cRad fN mN mDM lamRad mRad / (t ^ 4 * s ^ 4)) ∧
    (∀ muN cRad fN mN mDM lamRad m1 m2 r : ℝ,
      0 < muN → 0 < cRad → 0 < fN → 0 < mN → 0 < mDM → 0 < lamRad → 0 < m1 → 0 < r →
      r * m1 ≤ m2 →
      0 < whmeSigmaRadion muN cRad fN mN mDM lamRad m2 ∧
      r ^ 4 * whmeSigmaRadion muN cRad fN mN mDM lamRad m2 ≤
        whmeSigmaRadion muN cRad fN mN mDM lamRad m1) ∧
    (∀ muN cRad mN mDM lamRad mRad L1 L2 : ℝ,
      1 < L1 → L1 < L2 →
      0 < whmeFRadBulk L1 ∧ whmeFRadBulk L1 < 1 ∧
      whmeFRadBulk L1 < whmeFRadBulk L2 ∧
      whmeSigmaRadion muN cRad (whmeFRadBulk L1) mN mDM lamRad mRad =
        whmeFRadBulk L1 ^ 2 * whmeSigmaRadion muN cRad 1 mN mDM lamRad mRad) ∧
    (∀ muXe vMax dm1 dm2 : ℝ,
      0 < muXe → 0 < vMax →
      dm1 < (1 / 2 : ℝ) * muXe * vMax ^ 2 →
      (1 / 2 : ℝ) * muXe * vMax ^ 2 < dm2 →
      0 < (1 / 2 : ℝ) * muXe * vMax ^ 2 ∧
      0 < whmeInelasticDisc muXe vMax dm1 ∧
      ∀ vRel : ℝ, 0 ≤ vRel → vRel ≤ vMax → whmeInelasticDisc muXe vRel dm2 < 0) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro muN cRad fN mN mDM lamRad mRad s t hLam hRad hs ht
    unfold whmeSigmaRadion
    have hLamNe : lamRad ≠ 0 := ne_of_gt hLam
    have hRadNe : mRad ≠ 0 := ne_of_gt hRad
    have hsNe : s ≠ 0 := ne_of_gt hs
    have htNe : t ≠ 0 := ne_of_gt ht
    have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
    field_simp [hLamNe, hRadNe, hsNe, htNe, hPiNe]
  · intro muN cRad fN mN mDM lamRad m1 m2 r hMu hC hF hN hDM hLam hm1 hr hLift
    unfold whmeSigmaRadion
    have hPiPos : 0 < Real.pi := Real.pi_pos
    have hrm1Pos : 0 < r * m1 := mul_pos hr hm1
    have hm2Pos : 0 < m2 := lt_of_lt_of_le hrm1Pos hLift
    refine ⟨by positivity, ?_⟩
    have hPow4 : r ^ 4 * m1 ^ 4 ≤ m2 ^ 4 := by
      have h1 : (r * m1) ^ 2 ≤ m2 ^ 2 := by nlinarith
      have h2 : (r * m1) ^ 4 ≤ m2 ^ 4 := by nlinarith
      linarith [show (r * m1) ^ 4 = r ^ 4 * m1 ^ 4 by ring]
    have hNumNonneg : 0 ≤ (muN ^ 2 / Real.pi) * (cRad * fN * mN * mDM) ^ 2 / lamRad ^ 4 := by
      positivity
    have hLHS : r ^ 4 * ((muN ^ 2 / Real.pi) * (cRad * fN * mN * mDM / (lamRad ^ 2 * m2 ^ 2)) ^ 2) =
        ((muN ^ 2 / Real.pi) * (cRad * fN * mN * mDM) ^ 2 / lamRad ^ 4) * (r ^ 4 / m2 ^ 4) := by
      ring
    have hRHS : (muN ^ 2 / Real.pi) * (cRad * fN * mN * mDM / (lamRad ^ 2 * m1 ^ 2)) ^ 2 =
        ((muN ^ 2 / Real.pi) * (cRad * fN * mN * mDM) ^ 2 / lamRad ^ 4) * (1 / m1 ^ 4) := by
      ring
    rw [hLHS, hRHS]
    apply mul_le_mul_of_nonneg_left _ hNumNonneg
    rw [div_le_div_iff₀ (pow_pos hm2Pos 4) (pow_pos hm1 4)]
    linarith
  · intro muN cRad mN mDM lamRad mRad L1 L2 hL1 hL12
    have hL1Pos : 0 < L1 := by linarith
    have hL2Pos : 0 < L2 := by linarith
    have hInv1Lt : 1 / L1 < 1 := (div_lt_iff₀ hL1Pos).mpr (by linarith)
    have hInv1Pos : 0 < 1 / L1 := by positivity
    have hInvMono : 1 / L2 < 1 / L1 := by
      rw [div_lt_div_iff₀ hL2Pos hL1Pos]
      linarith
    refine ⟨by unfold whmeFRadBulk; linarith, by unfold whmeFRadBulk; linarith,
      by unfold whmeFRadBulk; linarith, ?_⟩
    unfold whmeSigmaRadion
    ring
  · intro muXe vMax dm1 dm2 hMu hV hDm1 hDm2
    refine ⟨by positivity, ?_, ?_⟩
    · unfold whmeInelasticDisc
      have h1 : (2 * dm1) / muXe < vMax ^ 2 := by
        rw [div_lt_iff₀ hMu]
        linarith
      linarith
    · intro vRel hV0 hVLe
      unfold whmeInelasticDisc
      have hVsq : vRel ^ 2 ≤ vMax ^ 2 := by nlinarith
      have h1 : vRel ^ 2 < (2 * dm2) / muXe := by
        rw [lt_div_iff₀ hMu]
        nlinarith
      linarith

/-! ## Section 5: Nelson-Barr 4x4 Complex Determinant, BBN Delta N_eff, and 2-Flavor Leptogenesis -/

/-- General `4 x 4` complex block-triangular Nelson-Barr down-quark mass matrix
    `[[M_d, 0], [B, M_Q]]` with real `3 x 3` Yukawa block `M_d`, real heavy mass `M_Q`,
    and arbitrary complex `1 x 3` CP-breaking mixing vector `(b0, b1, b2)`. -/
def whmeNelsonBarrMat (m : Fin 3 → Fin 3 → ℝ) (b : Fin 3 → ℂ) (mQ : ℝ) :
    Matrix (Fin 4) (Fin 4) ℂ :=
  ![![(m 0 0 : ℂ), (m 0 1 : ℂ), (m 0 2 : ℂ), 0],
    ![(m 1 0 : ℂ), (m 1 1 : ℂ), (m 1 2 : ℂ), 0],
    ![(m 2 0 : ℂ), (m 2 1 : ℂ), (m 2 2 : ℂ), 0],
    ![b 0, b 1, b 2, (mQ : ℂ)]]

/-- Real `3 x 3` determinant of the light down-quark block `M_d`. -/
def whmeDet3Real (m : Fin 3 → Fin 3 → ℝ) : ℝ :=
  m 0 0 * (m 1 1 * m 2 2 - m 1 2 * m 2 1) -
  m 0 1 * (m 1 0 * m 2 2 - m 1 2 * m 2 0) +
  m 0 2 * (m 1 0 * m 2 1 - m 1 1 * m 2 0)

/-- Algebraic cube of the thermal spin-0 radiation shift `Delta N_eff^3 = (4/7)^3 (g_0 / g)^4`. -/
noncomputable def whmeDeltaNeffCubed (g0 g : ℝ) : ℝ :=
  (64 / 343 : ℝ) * (g0 / g) ^ 4

/-- Symmetrized quadratic form of the 2-flavor (`tau + perp`) leptogenesis coupling matrix
    `C = [[417/589, -120/589], [-30/589, 390/589]]`. -/
noncomputable def whmeTwoFlavorQuad (x y : ℝ) : ℝ :=
  (417 / 589 : ℝ) * x ^ 2 - (150 / 589 : ℝ) * x * y + (390 / 589 : ℝ) * y ^ 2

private theorem whme_nb_det_eq (m : Fin 3 → Fin 3 → ℝ) (b : Fin 3 → ℂ) (mQ : ℝ) :
    Matrix.det (whmeNelsonBarrMat m b mQ) = ((whmeDet3Real m * mQ : ℝ) : ℂ) := by
  rw [Matrix.det_succ_column (whmeNelsonBarrMat m b mQ) 3]
  simp only [Fin.sum_univ_four, whmeNelsonBarrMat, Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons,
    zero_mul, mul_zero, zero_add, add_zero]
  have hMat :
      Matrix.submatrix (![![(m 0 0 : ℂ), (m 0 1 : ℂ), (m 0 2 : ℂ), 0],
        ![(m 1 0 : ℂ), (m 1 1 : ℂ), (m 1 2 : ℂ), 0],
        ![(m 2 0 : ℂ), (m 2 1 : ℂ), (m 2 2 : ℂ), 0],
        ![b 0, b 1, b 2, (mQ : ℂ)]]) (Fin.succAbove 3) (Fin.succAbove 3) =
      Matrix.of (fun i j : Fin 3 => (m i j : ℂ)) := by
    ext i j
    fin_cases i <;> fin_cases j <;> rfl
  rw [hMat, Matrix.det_fin_three]
  simp only [Matrix.of_apply, whmeDet3Real, Fin.isValue,
    Complex.ofReal_mul, Complex.ofReal_add, Complex.ofReal_sub]
  norm_num
  ring

/-- Headline Theorem 5 (Cross-Sector Nelson-Barr Reality, Symbolic `Delta N_eff` Dilution, and 2-Flavor Leptogenesis):
    1. For EVERY real `3 x 3` block `M_d`, real `M_Q`, and arbitrary complex mixing vector
       `B = (b_0, b_1, b_2)`, `det(whmeNelsonBarrMat M_d B M_Q) = det(M_d) * M_Q` has
       identically ZERO imaginary part (`(det M_NB).im = 0`), locking `theta_bar_tree = 0`.
    2. Symbolic BBN/CMB `Delta N_eff` entropy-dilution monotonicity: for all `0 < g_0`, `0 < g_1 < g_2`,
       `whmeDeltaNeffCubed g_0 g_2 < whmeDeltaNeffCubed g_0 g_1` with exact ratio `(g_1 / g_2)^4`,
       and `whmeDeltaNeffCubed g_0 (r * g_0) = (64 / 343) / r^4` for all `r > 0`.
    3. Two-flavor (`tau + perp`) leptogenesis coupling matrix `C = [[417/589, -120/589], [-30/589, 390/589]]`
       has exact determinant `270 / 589`, strict coercivity `whmeTwoFlavorQuad x y >= (1/2) (x^2 + y^2)`,
       strict weight sum `sqrt p + sqrt (1 - p) > 1`, and same-sign Davidson-Ibarra tightening:
       `alpha * (sqrt p + sqrt (1 - p)) <= epsMax → alpha < epsMax`. -/
theorem thm_whme_cross_sector_nelson_barr_delta_neff_and_leptogenesis_locks :
    (∀ (m : Fin 3 → Fin 3 → ℝ) (b : Fin 3 → ℂ) (mQ : ℝ),
      Matrix.det (whmeNelsonBarrMat m b mQ) = ((whmeDet3Real m * mQ : ℝ) : ℂ) ∧
      (Matrix.det (whmeNelsonBarrMat m b mQ)).im = 0) ∧
    (∀ g0 g1 g2 r : ℝ, 0 < g0 → 0 < g1 → g1 < g2 → 0 < r →
      0 < whmeDeltaNeffCubed g0 g2 ∧
      whmeDeltaNeffCubed g0 g2 < whmeDeltaNeffCubed g0 g1 ∧
      whmeDeltaNeffCubed g0 g2 / whmeDeltaNeffCubed g0 g1 = (g1 / g2) ^ 4 ∧
      whmeDeltaNeffCubed g0 (r * g0) = (64 / 343 : ℝ) / r ^ 4) ∧
    (((417 / 589 : ℝ) * (390 / 589) - (-120 / 589) * (-30 / 589) = 270 / 589) ∧
      (∀ x y : ℝ, (1 / 2 : ℝ) * (x ^ 2 + y ^ 2) ≤ whmeTwoFlavorQuad x y) ∧
      (∀ p alpha epsMax : ℝ, 0 < p → p < 1 → 0 < alpha →
        1 < Real.sqrt p + Real.sqrt (1 - p) ∧
        (alpha * (Real.sqrt p + Real.sqrt (1 - p)) ≤ epsMax → alpha < epsMax))) := by
  refine ⟨?_, ?_, ?_⟩
  · intro m b mQ
    have hDet := whme_nb_det_eq m b mQ
    exact ⟨hDet, by rw [hDet]; simp⟩
  · intro g0 g1 g2 r hg0 hg1 hg12 hr
    unfold whmeDeltaNeffCubed
    have hg2 : 0 < g2 := lt_trans hg1 hg12
    have hRatioLt : g0 / g2 < g0 / g1 := by
      rw [div_lt_div_iff₀ hg2 hg1]
      exact mul_lt_mul_of_pos_left hg12 hg0
    have hRatioNonneg : 0 ≤ g0 / g2 := by positivity
    have hPowLt : (g0 / g2) ^ 4 < (g0 / g1) ^ 4 :=
      whme_pow_lt_pow hRatioNonneg hRatioLt 4 (by decide)
    have hg0Ne : g0 ≠ 0 := ne_of_gt hg0
    have hg1Ne : g1 ≠ 0 := ne_of_gt hg1
    have hg2Ne : g2 ≠ 0 := ne_of_gt hg2
    have hrNe : r ≠ 0 := ne_of_gt hr
    refine ⟨by positivity, by nlinarith, ?_, ?_⟩
    · field_simp [hg0Ne, hg1Ne, hg2Ne] <;> ring
    · field_simp [hg0Ne, hrNe] <;> ring
  · refine ⟨by norm_num, ?_, ?_⟩
    · intro x y
      unfold whmeTwoFlavorQuad
      have hDiff :
          (417 / 589 : ℝ) * x ^ 2 - (150 / 589 : ℝ) * x * y + (390 / 589 : ℝ) * y ^ 2 -
            (1 / 2 : ℝ) * (x ^ 2 + y ^ 2) =
          (245 / 1178 : ℝ) * (x - (150 / 245 : ℝ) * y) ^ 2 +
            (24295 / 288610 : ℝ) * y ^ 2 := by ring
      nlinarith [sq_nonneg (x - (150 / 245 : ℝ) * y), sq_nonneg y]
    · intro p alpha epsMax hp0 hp1 hAlpha
      have h1mp : 0 < 1 - p := by linarith
      have hSp : 0 < Real.sqrt p := Real.sqrt_pos.mpr hp0
      have hS1 : 0 < Real.sqrt (1 - p) := Real.sqrt_pos.mpr h1mp
      have hSq : (Real.sqrt p + Real.sqrt (1 - p)) ^ 2 = 1 + 2 * Real.sqrt p * Real.sqrt (1 - p) := by
        calc
          (Real.sqrt p + Real.sqrt (1 - p)) ^ 2
              = Real.sqrt p ^ 2 + Real.sqrt (1 - p) ^ 2 + 2 * Real.sqrt p * Real.sqrt (1 - p) := by ring
          _ = p + (1 - p) + 2 * Real.sqrt p * Real.sqrt (1 - p) := by
              rw [Real.sq_sqrt (le_of_lt hp0), Real.sq_sqrt (le_of_lt h1mp)]
          _ = 1 + 2 * Real.sqrt p * Real.sqrt (1 - p) := by ring
      have hGt1 : 1 < (Real.sqrt p + Real.sqrt (1 - p)) ^ 2 := by nlinarith
      have hSumGt1 : 1 < Real.sqrt p + Real.sqrt (1 - p) := by nlinarith
      refine ⟨hSumGt1, ?_⟩
      intro hCap
      have hMul : alpha < alpha * (Real.sqrt p + Real.sqrt (1 - p)) := by nlinarith
      linarith

end WarpHierarchyModuliAndEFTClosure
end Vibe

end
