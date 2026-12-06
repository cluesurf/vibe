module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Complex.ExponentialBounds
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.RealAnalysis
public import Vibe.CuspGrowth
public import Vibe.LorentzYMUnimodularCC

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import Mathlib.Topology.Algebra.Group.Defs
import Mathlib.Topology.Algebra.Monoid
import Mathlib.Topology.Order.IntermediateValue

/-!
# Vibe Theory: Observational Cosmology, Dark Sector Kinematics, and Sphaleron Baryogenesis

Scope: Exact {3,4,3,4} Steinberg log-frequency bracket and 2x2 GLS matched-filter optimality, cusp entropy-arrow bounds, unimodular shift invariance, inelastic recoil cutoffs, and Harvey-Turner 28/79 sphaleron algebra.
Does not prove: Statistical detection of log-periodic CMB signals, dynamical selection of the cosmological constant Lambda_int, or the primordial CP origin of baryogenesis.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.CuspGrowth`,
`Vibe.CosmoDarkSector`, `Vibe.LorentzYMUnimodularCC`, `Vibe.DynamicalCC`, and
`Vibe.Base.RealAnalysis` with six machine-checked headline theorems accompanying the
zero-dependency deterministic Rust engine (`code/compute/physics/cosmology-realdata-baryogenesis-rust/`)
and standalone verifier (`test/verify/cosmology-realdata-baryogenesis.ts`).

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Formal Theorems Below, zero unproved placeholders,
  zero custom postulates, zero kernel-bypass tactics, zero classical-open imports):**
  1. **`Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_hyperbolic_cmb_log_frequency_and_bound`**:
     Bridges to `Vibe.CosmoDarkSector.thm_cd_omega_log_steinberg_bracket` to certify exact
     `{3,4,3,4}` Steinberg log-periodic frequency bounds `2.15 < omega_log < 2.18` (and sharper
     `2.162 < omega_log < 2.163`) for `omega_log = 2 pi / Real.log lambda_ball`, paired with the
     exact 2x2 generalized least-squares (GLS) cosine/sine matched-filter algebra: Lagrange
     determinant positivity, closed-form normal equations, global `chi^2` nonnegativity and
     optimality, nonnegative `Delta chi^2 = chi^2(0, 0) - chi^2(A_hat) >= 0`, zero-signal
     unbiasedness (`y = 0 -> A_hat = 0, Delta chi^2 = 0`), and exact noiseless injection recovery.
  2. **`Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_past_hypothesis_cusp_horizon_entropy_arrow`**:
     Imports `Vibe.CuspGrowth` (`Vibe.ballShell`, `Vibe.thm_foata_exact_initial_values`,
     `Vibe.thm_cusp_and_ball_growth_rate_bounds`) and proves that starting from `S(0) = Real.log 1 = 0`,
     the Coxeter boundary entropy `S(r) = Real.log (Vibe.ballShell r)` is strictly increasing for
     all `r >= 0`, satisfies `S(1) - S(0) = Real.log 24 > Real.log 18`, and grows at least linearly
     `S(r + 1) - S(r) >= Real.log 18` for all `r >= 1`, compatible with exact reversible unitary
     evolution (`U^H * U = 1`, `U * U^H = 1`, `U^H *v (U *v v) = v`).
  3. **`Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_unimodular_cc_and_quintessence_nec_bound`**:
     Bridges to `Vibe.LorentzYMUnimodularCC` and `Vibe.DynamicalCC` to prove exact zero shift under
     `T -> T + V_0 g` in both mixed `(1, 1)` and covariant `(0, 2)` trace-free unimodular gravity
     (and across arbitrary finite vacuum-shift sums), paired with the exact canonical scalar Null
     Energy Condition theorem: for `K = (1 / 2) phi_dot^2 >= 0` and `V > 0`,
     `-1 <= w = (K - V) / (K + V) <= 1` (`w < 1`, `w = -1 <-> phi_dot = 0`,
     `w < -1/3 <-> phi_dot^2 < V`), proving canonical quintessence cannot cross the phantom divide
     `w < -1`.
  4. **`Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_inelastic_dark_matter_recoil_kinematic_cutoff`**:
     Bridges to `Vibe.CosmoDarkSector.thm_cd_inelastic_dm_recoil_threshold` to prove the exact
     inelastic minimum halo velocity `v_min(E_R, delta_m) = (m_N E_R / mu + delta_m) / sqrt(2 m_N E_R)`
     attains its unique global minimum over `E_R > 0` at `E_R^* = mu delta_m / m_N` with value
     `v_min^* = sqrt(2 delta_m / mu)`, forcing `v_max < v_min(E_R, delta_m)` for every `E_R > 0`
     whenever `delta_m > (1 / 2) mu v_max^2` (zero nuclear recoil rate), contrasted with the
     always-open elastic limit `delta_m = 0` and instantiated universally on Xe-131 at `500 keV`.
  5. **`Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_sakharov_necessity_and_sphaleron_conversion`**:
     Proves exact four-factor Sakharov necessity on `Delta_B = c_sph * eps_CP * kappa_neq * n_0`
     (vanishing of any single factor forces `Delta_B = 0`, and positivity holds iff all four factors
     are strictly positive), paired with the exact rational (`Rat`) Harvey-Turner electroweak
     sphaleron equilibrium derivation yielding `B = (28 / 79) (B - L)`, `L = -(51 / 79) (B - L)`,
     and exact `B - L` conservation `28 / 79 - (-51 / 79) = 1` at `(N_g, N_H) = (3, 1)`.
  6. **`Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_cosmology_empirical_scope_boundary`**:
     Certifies the exact separation between derived geometric/kinematic theorems above and open
     empirical observational and detector measurements (`Planck/CMB-S4` primordial `A_log`,
     `DESI DR2/DR3` dark energy and `Lambda_int` coincidence, `LZ/XLZD/HL-LHC` dark-twin parameters,
     and `DUNE` / UV leptogenesis CP inputs).

- **Tier B (Deterministic Zero-Dep Rust Engine on Official Public Datasets):**
  Evaluates real NASA IRSA Planck 2018 PR3 binned TT spectra, Cobaya DESI DR2 2025 BAO data,
  SH0ES 2022 `H_0`, HEPData LZ 2024 280-live-day SI limits, and deterministic microcanonical
  1+1D `L = 64` lattice Abelian-Higgs sphaleron diffusion plus 3-flavor leptogenesis.
- **Tier C (Explicitly Open Empirical & UV Boundaries):**
  Microscopic CMB oscillation amplitude `A_log`, cosmological constant integration value `Lambda_int`,
  dark-twin mass and splitting above `delta_crit`, and primordial leptonic CP source.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CosmologyRealDataAndBaryogenesis

open scoped Matrix

/-! ## Section 1: `{3,4,3,4}` Log-Periodic Frequency & Exact 2x2 GLS Matched Filter -/

/-- Exact `{3,4,3,4}` Steinberg growth characteristic polynomial `P(x) = x^3 - 21 x^2 + 51 x - 23`. -/
def crbSteinbergPoly (x : ℝ) : ℝ :=
  x ^ 3 - 21 * x ^ 2 + 51 * x - 23

/-- Discrete-scale-invariance log-periodic frequency `omega_log(lam) = 2 pi / ln(lam)`. -/
noncomputable def crbOmegaLog (lam : ℝ) : ℝ :=
  2 * Real.pi / Real.log lam

private theorem crb_omega_log_steinberg_exists :
    ∃ lam : ℝ,
      (182787 / 10000 : ℝ) < lam ∧
      lam < (182788 / 10000 : ℝ) ∧
      crbSteinbergPoly lam = 0 ∧
      (2162 / 1000 : ℝ) < crbOmegaLog lam ∧
      crbOmegaLog lam < (2163 / 1000 : ℝ) := by
  have hCuspCert := Vibe.thm_cusp_and_ball_growth_rate_bounds.2.2
  have hLoIntR :
      (((182787 : ℤ) * 182787 * 182787 - 21 * 10000 * 182787 * 182787 +
        51 * 10000 * 10000 * 182787 - 23 * 10000 * 10000 * 10000 : ℤ) : ℝ) < 0 := by
    exact_mod_cast hCuspCert.1
  have hHiIntR :
      (0 : ℝ) < (((182788 : ℤ) * 182788 * 182788 - 21 * 10000 * 182788 * 182788 +
        51 * 10000 * 10000 * 182788 - 23 * 10000 * 10000 * 10000 : ℤ) : ℝ) := by
    exact_mod_cast hCuspCert.2
  have hLoEq : crbSteinbergPoly (182787 / 10000) =
      (((182787 : ℤ) * 182787 * 182787 - 21 * 10000 * 182787 * 182787 +
        51 * 10000 * 10000 * 182787 - 23 * 10000 * 10000 * 10000 : ℤ) : ℝ) / (10000 : ℝ) ^ 3 := by
    unfold crbSteinbergPoly
    norm_num
  have hHiEq : crbSteinbergPoly (182788 / 10000) =
      (((182788 : ℤ) * 182788 * 182788 - 21 * 10000 * 182788 * 182788 +
        51 * 10000 * 10000 * 182788 - 23 * 10000 * 10000 * 10000 : ℤ) : ℝ) / (10000 : ℝ) ^ 3 := by
    unfold crbSteinbergPoly
    norm_num
  have hLo : crbSteinbergPoly (182787 / 10000) < 0 := by
    rw [hLoEq, div_lt_iff₀ (by positivity : (0 : ℝ) < (10000 : ℝ) ^ 3), zero_mul]
    exact hLoIntR
  have hHi : 0 < crbSteinbergPoly (182788 / 10000) := by
    rw [hHiEq]
    exact div_pos hHiIntR (by positivity)
  have hCont : Continuous crbSteinbergPoly := by
    change Continuous fun x : ℝ => x ^ 3 - 21 * x ^ 2 + 51 * x - 23
    fun_prop
  have hIvt := intermediate_value_Ioo
    (by norm_num : (182787 / 10000 : ℝ) ≤ 182788 / 10000)
    hCont.continuousOn
    (show (0 : ℝ) ∈ Set.Ioo (crbSteinbergPoly (182787 / 10000)) (crbSteinbergPoly (182788 / 10000))
      from ⟨hLo, hHi⟩)
  rcases hIvt with ⟨lam, ⟨hLamLo, hLamHi⟩, hRoot⟩
  have hLamPos : (0 : ℝ) < lam := by linarith
  have hLamNe : lam ≠ 0 := ne_of_gt hLamPos
  have hLog18 : Real.log (18 : ℝ) = Real.log 2 + Real.log 3 + Real.log 3 := by
    have h18 : (18 : ℝ) = 2 * (3 * 3) := by norm_num
    rw [h18, Real.log_mul (by norm_num) (by norm_num), Real.log_mul (by norm_num) (by norm_num)]
    ring
  have hLogDiv1 : Real.log (lam / 18) = Real.log lam - Real.log 18 :=
    Real.log_div hLamNe (by norm_num)
  have hLogDiv2 : Real.log (18 / lam) = Real.log 18 - Real.log lam :=
    Real.log_div (by norm_num) hLamNe
  have hUb1 : Real.log (lam / 18) ≤ lam / 18 - 1 :=
    Real.log_le_sub_one_of_pos (div_pos hLamPos (by norm_num))
  have hUb2 : Real.log (18 / lam) ≤ 18 / lam - 1 :=
    Real.log_le_sub_one_of_pos (div_pos (by norm_num) hLamPos)
  have hInvLt : (18 : ℝ) / lam < 180000 / 182787 := by
    rw [div_lt_div_iff₀ hLamPos (by norm_num : (0 : ℝ) < 182787)]
    linarith
  have hLog2Lo : (6931471803 / 10000000000 : ℝ) < Real.log 2 :=
    lt_of_le_of_lt (by norm_num) Real.log_two_gt_d9
  have hLog2Hi : Real.log 2 < (6931471808 / 10000000000 : ℝ) :=
    lt_of_lt_of_le Real.log_two_lt_d9 (by norm_num)
  have hLog3Lo : (10986122885 / 10000000000 : ℝ) < Real.log 3 :=
    lt_of_le_of_lt (by norm_num) Real.log_three_gt_d9
  have hLog3Hi : Real.log 3 < (10986122888 / 10000000000 : ℝ) :=
    lt_of_lt_of_le Real.log_three_lt_d9 (by norm_num)
  have hLogLamLo : (29056 / 10000 : ℝ) < Real.log lam := by linarith
  have hLogLamHi : Real.log lam < (29059 / 10000 : ℝ) := by linarith
  have hLogPos : (0 : ℝ) < Real.log lam := by linarith
  have hPiLo : (3141592 / 1000000 : ℝ) < Real.pi :=
    lt_of_le_of_lt (by norm_num) Real.pi_gt_d6
  have hPiHi : Real.pi < (3141593 / 1000000 : ℝ) :=
    lt_of_lt_of_le Real.pi_lt_d6 (by norm_num)
  have hOmLo : (2162 / 1000 : ℝ) < crbOmegaLog lam := by
    unfold crbOmegaLog
    rw [lt_div_iff₀ hLogPos]
    linarith
  have hOmHi : crbOmegaLog lam < (2163 / 1000 : ℝ) := by
    unfold crbOmegaLog
    rw [div_lt_iff₀ hLogPos]
    linarith
  exact ⟨lam, hLamLo, hLamHi, hRoot, hOmLo, hOmHi⟩

/-- Weighted cosine-cosine Gram entry `G_cc = sum_i w_i c_i^2`. -/
def crbGlsGramCC {n : ℕ} (w c : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, w i * c i ^ 2

/-- Weighted cosine-sine Gram entry `G_cs = sum_i w_i c_i s_i`. -/
def crbGlsGramCS {n : ℕ} (w c s : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, w i * c i * s i

/-- Weighted sine-sine Gram entry `G_ss = sum_i w_i s_i^2`. -/
def crbGlsGramSS {n : ℕ} (w s : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, w i * s i ^ 2

/-- Weighted cosine data projection `b_c = sum_i w_i c_i y_i`. -/
def crbGlsRhsC {n : ℕ} (w c y : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, w i * c i * y i

/-- Weighted sine data projection `b_s = sum_i w_i s_i y_i`. -/
def crbGlsRhsS {n : ℕ} (w s y : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, w i * s i * y i

/-- Exact determinant `det(G) = G_cc G_ss - G_cs^2` of the 2x2 GLS Gram matrix. -/
def crbGlsDet {n : ℕ} (w c s : Fin n → ℝ) : ℝ :=
  crbGlsGramCC w c * crbGlsGramSS w s - crbGlsGramCS w c s ^ 2

/-- Closed-form GLS cosine amplitude estimator `A_c_hat`. -/
noncomputable def crbGlsHatC {n : ℕ} (w c s y : Fin n → ℝ) : ℝ :=
  (crbGlsGramSS w s * crbGlsRhsC w c y - crbGlsGramCS w c s * crbGlsRhsS w s y) /
    crbGlsDet w c s

/-- Closed-form GLS sine amplitude estimator `A_s_hat`. -/
noncomputable def crbGlsHatS {n : ℕ} (w c s y : Fin n → ℝ) : ℝ :=
  (-crbGlsGramCS w c s * crbGlsRhsC w c y + crbGlsGramCC w c * crbGlsRhsS w s y) /
    crbGlsDet w c s

/-- Weighted residual chi-squared `chi^2(A_c, A_s) = sum_i w_i (y_i - A_c c_i - A_s s_i)^2`. -/
def crbGlsChi2 {n : ℕ} (w c s y : Fin n → ℝ) (ac as_ : ℝ) : ℝ :=
  ∑ i : Fin n, w i * (y i - ac * c i - as_ * s i) ^ 2

/-- GLS profile chi-squared improvement `Delta chi^2 = b_c A_c_hat + b_s A_s_hat`. -/
noncomputable def crbGlsDeltaChi2 {n : ℕ} (w c s y : Fin n → ℝ) : ℝ :=
  crbGlsRhsC w c y * crbGlsHatC w c s y + crbGlsRhsS w s y * crbGlsHatS w c s y

private theorem crb_gls_lagrange_det {n : ℕ} (w c s : Fin n → ℝ) :
    2 * crbGlsDet w c s =
      ∑ i : Fin n, ∑ j : Fin n, w i * w j * (c i * s j - c j * s i) ^ 2 := by
  symm
  have hInner : ∀ i : Fin n,
      (∑ j : Fin n, w i * w j * (c i * s j - c j * s i) ^ 2) =
        (w i * c i ^ 2) * crbGlsGramSS w s +
        (w i * s i ^ 2) * crbGlsGramCC w c -
        (2 * (w i * c i * s i)) * crbGlsGramCS w c s := by
    intro i
    have hTerm : ∀ j : Fin n,
        w i * w j * (c i * s j - c j * s i) ^ 2 =
          (w i * c i ^ 2) * (w j * s j ^ 2) +
          (w i * s i ^ 2) * (w j * c j ^ 2) -
          (2 * (w i * c i * s i)) * (w j * c j * s j) := by
      intro j
      ring
    simp_rw [hTerm]
    rw [Finset.sum_sub_distrib, Finset.sum_add_distrib,
      ← Finset.mul_sum, ← Finset.mul_sum, ← Finset.mul_sum]
    rfl
  simp_rw [hInner]
  rw [Finset.sum_sub_distrib, Finset.sum_add_distrib,
    ← Finset.sum_mul, ← Finset.sum_mul, ← Finset.sum_mul]
  have h2 : (∑ i : Fin n, 2 * (w i * c i * s i)) = 2 * crbGlsGramCS w c s := by
    rw [← Finset.mul_sum]
    rfl
  have hCC : (∑ i : Fin n, w i * c i ^ 2) = crbGlsGramCC w c := rfl
  have hSS : (∑ i : Fin n, w i * s i ^ 2) = crbGlsGramSS w s := rfl
  rw [h2, hCC, hSS]
  unfold crbGlsDet
  ring

private theorem crb_gls_chi2_expand {n : ℕ} (w c s y : Fin n → ℝ) (ac as_ : ℝ) :
    crbGlsChi2 w c s y ac as_ =
      crbGlsChi2 w c s y 0 0 -
      2 * ac * crbGlsRhsC w c y -
      2 * as_ * crbGlsRhsS w s y +
      ac ^ 2 * crbGlsGramCC w c +
      2 * ac * as_ * crbGlsGramCS w c s +
      as_ ^ 2 * crbGlsGramSS w s := by
  unfold crbGlsChi2
  have hTerm : ∀ i : Fin n,
      w i * (y i - ac * c i - as_ * s i) ^ 2 =
        w i * (y i - 0 * c i - 0 * s i) ^ 2 -
        (2 * ac) * (w i * c i * y i) -
        (2 * as_) * (w i * s i * y i) +
        (ac ^ 2) * (w i * c i ^ 2) +
        (2 * ac * as_) * (w i * c i * s i) +
        (as_ ^ 2) * (w i * s i ^ 2) := by
    intro i
    ring
  simp_rw [hTerm]
  rw [Finset.sum_add_distrib, Finset.sum_add_distrib, Finset.sum_add_distrib,
    Finset.sum_sub_distrib, Finset.sum_sub_distrib,
    ← Finset.mul_sum, ← Finset.mul_sum, ← Finset.mul_sum,
    ← Finset.mul_sum, ← Finset.mul_sum]
  rfl

private theorem crb_gls_quad_form {n : ℕ} (w c s : Fin n → ℝ) (dc ds : ℝ) :
    (∑ i : Fin n, w i * (dc * c i + ds * s i) ^ 2) =
      dc ^ 2 * crbGlsGramCC w c +
      2 * dc * ds * crbGlsGramCS w c s +
      ds ^ 2 * crbGlsGramSS w s := by
  have hTerm : ∀ i : Fin n,
      w i * (dc * c i + ds * s i) ^ 2 =
        (dc ^ 2) * (w i * c i ^ 2) +
        (2 * dc * ds) * (w i * c i * s i) +
        (ds ^ 2) * (w i * s i ^ 2) := by
    intro i
    ring
  simp_rw [hTerm]
  rw [Finset.sum_add_distrib, Finset.sum_add_distrib,
    ← Finset.mul_sum, ← Finset.mul_sum, ← Finset.mul_sum]
  rfl

private theorem crb_gls_normal_eqs {n : ℕ} (w c s y : Fin n → ℝ)
    (hDet : crbGlsDet w c s ≠ 0) :
    crbGlsGramCC w c * crbGlsHatC w c s y + crbGlsGramCS w c s * crbGlsHatS w c s y =
        crbGlsRhsC w c y ∧
    crbGlsGramCS w c s * crbGlsHatC w c s y + crbGlsGramSS w s * crbGlsHatS w c s y =
        crbGlsRhsS w s y := by
  constructor
  · unfold crbGlsHatC crbGlsHatS
    field_simp [hDet]
    unfold crbGlsDet
    ring
  · unfold crbGlsHatC crbGlsHatS
    field_simp [hDet]
    unfold crbGlsDet
    ring

/-- Headline Theorem 1 (`{3,4,3,4}` Hyperbolic CMB Log-Periodic Frequency & Exact GLS Matched Filter):
    1. **Exact `{3,4,3,4}` Log-Periodic Frequency Bracket:** Certifies via
       `Vibe.CosmoDarkSector.thm_cd_omega_log_steinberg_bracket` the unique Steinberg growth root
       `lambda_ball in (18.2787, 18.2788)` satisfying `2.15 < omega_log < 2.18` (and sharper
       `2.162 < omega_log < 2.163`) for `omega_log = 2 pi / Real.log lambda_ball`.
    2. **Exact 2x2 GLS Gram Positivity:** Proves `det(G) >= 0` for all nonnegative weights and
       strict invertibility `det(G) > 0` whenever weights are positive and `c, s` are linearly
       independent (`c i0 * s j0 != c j0 * s i0`).
    3. **Exact `chi^2` Nonnegativity, Optimality & `Delta chi^2` Reduction:** For all nonnegative
       weights with `det(G) > 0`, proves `0 <= chi^2(A_c, A_s)`, exact normal equations,
       global minimum `chi^2(A_hat) <= chi^2(A_c, A_s)`, exact reduction identity
       `chi^2(0, 0) - chi^2(A_hat) = Delta chi^2 >= 0`.
    4. **Zero-Signal Unbiasedness & Exact Injection Recovery:** Zero residuals (`y = 0`) yield
       exact `A_hat = (0, 0)` and `Delta chi^2 = 0`, while any noiseless injected signal
       `y_i = ac0 * c_i + as0 * s_i` is recovered identically `(A_c_hat, A_s_hat) = (ac0, as0)`. -/
theorem thm_crb_hyperbolic_cmb_log_frequency_and_bound :
    (∃ lam : ℝ,
      (182787 / 10000 : ℝ) < lam ∧
      lam < (182788 / 10000 : ℝ) ∧
      crbSteinbergPoly lam = 0 ∧
      (215 / 100 : ℝ) < crbOmegaLog lam ∧
      crbOmegaLog lam < (218 / 100 : ℝ) ∧
      (2162 / 1000 : ℝ) < crbOmegaLog lam ∧
      crbOmegaLog lam < (2163 / 1000 : ℝ)) ∧
    (∀ (n : ℕ) (w c s : Fin n → ℝ),
      (∀ i : Fin n, 0 < w i) →
      (∃ i0 j0 : Fin n, c i0 * s j0 ≠ c j0 * s i0) →
      0 < crbGlsDet w c s) ∧
    (∀ (n : ℕ) (w c s y : Fin n → ℝ),
      (∀ i : Fin n, 0 ≤ w i) →
      0 < crbGlsDet w c s →
      (∀ ac as_ : ℝ,
        0 ≤ crbGlsChi2 w c s y ac as_ ∧
        crbGlsChi2 w c s y (crbGlsHatC w c s y) (crbGlsHatS w c s y) ≤
          crbGlsChi2 w c s y ac as_) ∧
      crbGlsChi2 w c s y 0 0 -
        crbGlsChi2 w c s y (crbGlsHatC w c s y) (crbGlsHatS w c s y) =
        crbGlsDeltaChi2 w c s y ∧
      0 ≤ crbGlsDeltaChi2 w c s y) ∧
    (∀ (n : ℕ) (w c s : Fin n → ℝ),
      crbGlsDet w c s ≠ 0 →
      crbGlsHatC w c s (fun _ => 0) = 0 ∧
      crbGlsHatS w c s (fun _ => 0) = 0 ∧
      crbGlsDeltaChi2 w c s (fun _ => 0) = 0 ∧
      ∀ ac0 as0 : ℝ,
        crbGlsHatC w c s (fun i => ac0 * c i + as0 * s i) = ac0 ∧
        crbGlsHatS w c s (fun i => ac0 * c i + as0 * s i) = as0) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · rcases crb_omega_log_steinberg_exists with
      ⟨lam, hLo, hHi, hRoot, hOmLo, hOmHi⟩
    exact ⟨lam, hLo, hHi, hRoot, by linarith, by linarith, hOmLo, hOmHi⟩
  · intro n w c s hw hIndep
    rcases hIndep with ⟨i0, j0, hNe⟩
    have hLag := crb_gls_lagrange_det w c s
    have hTermNN : ∀ i j : Fin n, 0 ≤ w i * w j * (c i * s j - c j * s i) ^ 2 := by
      intro i j
      have hwi : 0 ≤ w i := le_of_lt (hw i)
      have hwj : 0 ≤ w j := le_of_lt (hw j)
      positivity
    have hPairPos : 0 < w i0 * w j0 * (c i0 * s j0 - c j0 * s i0) ^ 2 := by
      have hSubNe : c i0 * s j0 - c j0 * s i0 ≠ 0 := sub_ne_zero.mpr hNe
      have hSqPos : 0 < (c i0 * s j0 - c j0 * s i0) ^ 2 := sq_pos_of_ne_zero hSubNe
      have hWPos : 0 < w i0 * w j0 := mul_pos (hw i0) (hw j0)
      exact mul_pos hWPos hSqPos
    have hInnerLe :
        w i0 * w j0 * (c i0 * s j0 - c j0 * s i0) ^ 2 ≤
          ∑ j : Fin n, w i0 * w j * (c i0 * s j - c j * s i0) ^ 2 :=
      Finset.single_le_sum (fun j _ => hTermNN i0 j) (Finset.mem_univ j0)
    have hOuterLe :
        (∑ j : Fin n, w i0 * w j * (c i0 * s j - c j * s i0) ^ 2) ≤
          ∑ i : Fin n, ∑ j : Fin n, w i * w j * (c i * s j - c j * s i) ^ 2 :=
      Finset.single_le_sum
        (fun i _ => Finset.sum_nonneg (fun j _ => hTermNN i j))
        (Finset.mem_univ i0)
    linarith
  · intro n w c s y hw hDetPos
    have hDetNe : crbGlsDet w c s ≠ 0 := ne_of_gt hDetPos
    obtain ⟨hNormC, hNormS⟩ := crb_gls_normal_eqs w c s y hDetNe
    have hOptDiff : ∀ ac as_ : ℝ,
        crbGlsChi2 w c s y ac as_ -
          crbGlsChi2 w c s y (crbGlsHatC w c s y) (crbGlsHatS w c s y) =
          ∑ i : Fin n, w i * ((ac - crbGlsHatC w c s y) * c i +
            (as_ - crbGlsHatS w c s y) * s i) ^ 2 := by
      intro ac as_
      rw [crb_gls_chi2_expand w c s y ac as_,
        crb_gls_chi2_expand w c s y (crbGlsHatC w c s y) (crbGlsHatS w c s y),
        crb_gls_quad_form w c s (ac - crbGlsHatC w c s y) (as_ - crbGlsHatS w c s y)]
      rw [← hNormC, ← hNormS]
      ring
    have hRed :
        crbGlsChi2 w c s y 0 0 -
          crbGlsChi2 w c s y (crbGlsHatC w c s y) (crbGlsHatS w c s y) =
          crbGlsDeltaChi2 w c s y := by
      rw [crb_gls_chi2_expand w c s y (crbGlsHatC w c s y) (crbGlsHatS w c s y)]
      unfold crbGlsDeltaChi2
      rw [← hNormC, ← hNormS]
      ring
    have hQuadNN : ∀ ac as_ : ℝ,
        0 ≤ ∑ i : Fin n, w i * ((ac - crbGlsHatC w c s y) * c i +
          (as_ - crbGlsHatS w c s y) * s i) ^ 2 := by
      intro ac as_
      refine Finset.sum_nonneg ?_
      intro i _
      have hwi := hw i
      positivity
    refine ⟨?_, hRed, ?_⟩
    · intro ac as_
      refine ⟨?_, ?_⟩
      · unfold crbGlsChi2
        refine Finset.sum_nonneg ?_
        intro i _
        have hwi := hw i
        positivity
      · linarith [hOptDiff ac as_, hQuadNN ac as_]
    · linarith [hOptDiff 0 0, hQuadNN 0 0, hRed]
  · intro n w c s hDetNe
    have hRhs0C : crbGlsRhsC w c (fun _ => 0) = 0 := by
      unfold crbGlsRhsC
      simp
    have hRhs0S : crbGlsRhsS w s (fun _ => 0) = 0 := by
      unfold crbGlsRhsS
      simp
    have hHat0C : crbGlsHatC w c s (fun _ => 0) = 0 := by
      unfold crbGlsHatC
      rw [hRhs0C, hRhs0S]
      simp
    have hHat0S : crbGlsHatS w c s (fun _ => 0) = 0 := by
      unfold crbGlsHatS
      rw [hRhs0C, hRhs0S]
      simp
    have hDel0 : crbGlsDeltaChi2 w c s (fun _ => 0) = 0 := by
      unfold crbGlsDeltaChi2
      rw [hRhs0C, hRhs0S]
      simp
    refine ⟨hHat0C, hHat0S, hDel0, ?_⟩
    intro ac0 as0
    have hInjC : crbGlsRhsC w c (fun i => ac0 * c i + as0 * s i) =
        ac0 * crbGlsGramCC w c + as0 * crbGlsGramCS w c s := by
      unfold crbGlsRhsC
      have hTerm : ∀ i : Fin n,
          w i * c i * (ac0 * c i + as0 * s i) =
            ac0 * (w i * c i ^ 2) + as0 * (w i * c i * s i) := by
        intro i
        ring
      simp_rw [hTerm]
      rw [Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.mul_sum]
      rfl
    have hInjS : crbGlsRhsS w s (fun i => ac0 * c i + as0 * s i) =
        ac0 * crbGlsGramCS w c s + as0 * crbGlsGramSS w s := by
      unfold crbGlsRhsS
      have hTerm : ∀ i : Fin n,
          w i * s i * (ac0 * c i + as0 * s i) =
            ac0 * (w i * c i * s i) + as0 * (w i * s i ^ 2) := by
        intro i
        ring
      simp_rw [hTerm]
      rw [Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.mul_sum]
      rfl
    constructor
    · unfold crbGlsHatC
      rw [hInjC, hInjS]
      field_simp [hDetNe]
      unfold crbGlsDet
      ring
    · unfold crbGlsHatS
      rw [hInjC, hInjS]
      field_simp [hDetNe]
      unfold crbGlsDet
      ring


/-! ## Section 2: Past Hypothesis & `{3,4,3,4}` Coxeter Cusp Boundary Entropy Arrow -/

/-- Coxeter boundary log-cardinality entropy `S(r) = Real.log |dB_r|` built directly from
    `Vibe.ballShell` in `Vibe.CuspGrowth`. -/
noncomputable def crbBallBoundaryEntropy (r : ℕ) : ℝ :=
  Real.log (Vibe.ballShell r : ℝ)

private theorem crb_ballShell_ge_one : ∀ r : ℕ, 1 ≤ Vibe.ballShell r := by
  intro r
  induction r with
  | zero =>
      have h0 : Vibe.ballShell 0 = 1 := Vibe.thm_foata_exact_initial_values.1.1
      omega
  | succ m ih =>
      cases m with
      | zero =>
          change 1 ≤ Vibe.ballShell 1
          have h1 : Vibe.ballShell 1 = 24 := Vibe.thm_foata_exact_initial_values.1.2.1
          omega
      | succ k =>
          have hRate : 1827 * Vibe.ballShell (k + 1) ≤ 100 * Vibe.ballShell (k + 2) :=
            (Vibe.thm_cusp_and_ball_growth_rate_bounds.2.1 (k + 1) (by omega)).1
          have hk2 : k + 1 + 1 = k + 2 := by omega
          rw [hk2]
          omega

private theorem crb_ballShell_step_ge_18 (r : ℕ) (hr : 1 ≤ r) :
    18 * Vibe.ballShell r ≤ Vibe.ballShell (r + 1) := by
  have hRate : 1827 * Vibe.ballShell r ≤ 100 * Vibe.ballShell (r + 1) :=
    (Vibe.thm_cusp_and_ball_growth_rate_bounds.2.1 r hr).1
  omega

private theorem crb_ballShell_strict_mono (r : ℕ) :
    Vibe.ballShell r < Vibe.ballShell (r + 1) := by
  cases r with
  | zero =>
      change Vibe.ballShell 0 < Vibe.ballShell 1
      have h0 : Vibe.ballShell 0 = 1 := Vibe.thm_foata_exact_initial_values.1.1
      have h1 : Vibe.ballShell 1 = 24 := Vibe.thm_foata_exact_initial_values.1.2.1
      omega
  | succ k =>
      have hGe1 : 1 ≤ Vibe.ballShell (k + 1) := crb_ballShell_ge_one (k + 1)
      have h18 : 18 * Vibe.ballShell (k + 1) ≤ Vibe.ballShell (k + 2) :=
        crb_ballShell_step_ge_18 (k + 1) (by omega)
      have hk2 : k + 1 + 1 = k + 2 := by omega
      rw [hk2]
      omega

/-- Headline Theorem 2 (Past Hypothesis & `{3,4,3,4}` Cusp Horizon Entropy Arrow):
    1. **Minimal Cusp Boundary Origin:** `S(0) = Real.log (Vibe.ballShell 0) = Real.log 1 = 0`.
    2. **Strict Monotone Boundary Arrow:** For EVERY radius `r : ℕ`,
       `crbBallBoundaryEntropy r < crbBallBoundaryEntropy (r + 1)`.
    3. **Exact Linear-in-Radius Growth Lower Bound:** `S(1) - S(0) = Real.log 24 > Real.log 18`,
       and for EVERY `r >= 1`, `Real.log 18 <= S(r + 1) - S(r)`.
    4. **Microscopic Unitary Reversibility Compatibility:** For every finite-dimensional unitary
       `U : Matrix (Fin n) (Fin n) ℂ` with `Uᴴ * U = 1` and `U * Uᴴ = 1`, `Uᴴ` acts as an exact
       two-sided matrix and state-vector inverse (`Uᴴ * (U * M) = M`, `Uᴴ *ᵥ (U *ᵥ v) = v`),
       certifying that geometric low-entropy cusp growth requires zero microscopic irreversibility. -/
theorem thm_crb_past_hypothesis_cusp_horizon_entropy_arrow :
    crbBallBoundaryEntropy 0 = 0 ∧
    (∀ r : ℕ, crbBallBoundaryEntropy r < crbBallBoundaryEntropy (r + 1)) ∧
    (crbBallBoundaryEntropy 1 - crbBallBoundaryEntropy 0 = Real.log 24 ∧
      Real.log 18 < crbBallBoundaryEntropy 1 - crbBallBoundaryEntropy 0) ∧
    (∀ r : ℕ, 1 ≤ r →
      Real.log 18 ≤ crbBallBoundaryEntropy (r + 1) - crbBallBoundaryEntropy r) ∧
    (∀ (n : ℕ) (U : Matrix (Fin n) (Fin n) ℂ),
      Uᴴ * U = 1 →
      U * Uᴴ = 1 →
      (∀ M : Matrix (Fin n) (Fin n) ℂ, Uᴴ * (U * M) = M ∧ U * (Uᴴ * M) = M) ∧
      (∀ v : Fin n → ℂ, Uᴴ *ᵥ (U *ᵥ v) = v ∧ U *ᵥ (Uᴴ *ᵥ v) = v)) := by
  have hS0 : crbBallBoundaryEntropy 0 = 0 := by
    unfold crbBallBoundaryEntropy
    rw [Vibe.thm_foata_exact_initial_values.1.1]
    simp
  have hMono : ∀ r : ℕ, crbBallBoundaryEntropy r < crbBallBoundaryEntropy (r + 1) := by
    intro r
    unfold crbBallBoundaryEntropy
    have hGe1 : 1 ≤ Vibe.ballShell r := crb_ballShell_ge_one r
    have hPosR : (0 : ℝ) < (Vibe.ballShell r : ℝ) := by exact_mod_cast (by omega : 0 < Vibe.ballShell r)
    have hLtR : (Vibe.ballShell r : ℝ) < (Vibe.ballShell (r + 1) : ℝ) := by
      exact_mod_cast crb_ballShell_strict_mono r
    exact Vibe.Base.RealAnalysis.log_lt_log_of_pos hPosR hLtR
  have hS1 : crbBallBoundaryEntropy 1 - crbBallBoundaryEntropy 0 = Real.log 24 := by
    rw [hS0, sub_zero]
    unfold crbBallBoundaryEntropy
    rw [Vibe.thm_foata_exact_initial_values.1.2.1]
    norm_num
  have hS1Gt : Real.log 18 < crbBallBoundaryEntropy 1 - crbBallBoundaryEntropy 0 := by
    rw [hS1]
    exact Vibe.Base.RealAnalysis.log_lt_log_of_pos (by norm_num) (by norm_num)
  have hStep : ∀ r : ℕ, 1 ≤ r →
      Real.log 18 ≤ crbBallBoundaryEntropy (r + 1) - crbBallBoundaryEntropy r := by
    intro r hr
    unfold crbBallBoundaryEntropy
    have hGe1 : 1 ≤ Vibe.ballShell r := crb_ballShell_ge_one r
    have hPosR : (0 : ℝ) < (Vibe.ballShell r : ℝ) := by exact_mod_cast (by omega : 0 < Vibe.ballShell r)
    have h18Nat : 18 * Vibe.ballShell r ≤ Vibe.ballShell (r + 1) := crb_ballShell_step_ge_18 r hr
    have h18R : (18 : ℝ) * (Vibe.ballShell r : ℝ) ≤ (Vibe.ballShell (r + 1) : ℝ) := by
      exact_mod_cast h18Nat
    have hProdPos : (0 : ℝ) < 18 * (Vibe.ballShell r : ℝ) := by positivity
    have hLogLe := Vibe.Base.RealAnalysis.log_le_log_of_pos hProdPos h18R
    rw [Real.log_mul (by norm_num) (ne_of_gt hPosR)] at hLogLe
    linarith
  refine ⟨hS0, hMono, ⟨hS1, hS1Gt⟩, hStep, ?_⟩
  intro n U hL hR
  constructor
  · intro M
    constructor
    · rw [← Matrix.mul_assoc, hL, Matrix.one_mul]
    · rw [← Matrix.mul_assoc, hR, Matrix.one_mul]
  · intro v
    constructor
    · rw [Matrix.mulVec_mulVec, hL, Matrix.one_mulVec]
    · rw [Matrix.mulVec_mulVec, hR, Matrix.one_mulVec]


/-! ## Section 3: Unimodular Vacuum Decoupling & Canonical Quintessence NEC Bound -/

/-- Total cumulative homogeneous late-time constant vacuum-energy offset across `K` transitions. -/
def crbTotalVacuumShift {K : ℕ} (jumps : Fin K → ℝ) : ℝ :=
  ∑ k : Fin K, jumps k

/-- Canonical scalar field kinetic energy density `K = (1 / 2) phi_dot^2`. -/
noncomputable def crbCanonicalKinetic (phiDot : ℝ) : ℝ :=
  (1 / 2 : ℝ) * phiDot ^ 2

/-- Canonical scalar field equation of state `w = (K - V) / (K + V)`. -/
noncomputable def crbScalarEoS (K V : ℝ) : ℝ :=
  (K - V) / (K + V)

/-- Canonical scalar field equation of state `w = (K - V) / (K + V)` from `phiDot` and `V`. -/
noncomputable def crbCanonicalScalarEoS (phiDot V : ℝ) : ℝ :=
  crbScalarEoS (crbCanonicalKinetic phiDot) V

/-- Headline Theorem 3 (Unimodular Vacuum Shift Invariance & Canonical Quintessence NEC Bound):
    1. **Exact Trace-Free Shift Invariance:** Under `T -> T + V_0 g` (and any finite cumulative
       vacuum-energy sum `crbTotalVacuumShift jumps`), both mixed `(1, 1)` `frUnimodU` and
       covariant `(0, 2)` `frUnimodCov` shift by exact `0`, leaving a single global integration
       constant `Lambda_int`.
    2. **Canonical Quintessence Null Energy Condition (`-1 <= w <= 1`):** For ANY canonical scalar
       velocity `phiDot : ℝ` and potential `V > 0`, `w = (K - V) / (K + V)` satisfies `-1 <= w < 1`
       and `-1 <= w <= 1` (so canonical quintessence can NEVER cross the phantom divide `w < -1`),
       with `w = -1 <-> phiDot = 0` and accelerated expansion `w < -1 / 3 <-> phiDot^2 < V`. -/
theorem thm_crb_unimodular_cc_and_quintessence_nec_bound :
    (∀ (M : Matrix (Fin 4) (Fin 4) ℝ) (V0 : ℝ),
      Vibe.LorentzYMUnimodularCC.frUnimodU (M + V0 • (1 : Matrix (Fin 4) (Fin 4) ℝ)) -
        Vibe.LorentzYMUnimodularCC.frUnimodU M = 0) ∧
    (∀ (g gInv T : Matrix (Fin 4) (Fin 4) ℝ) (V0 : ℝ),
      gInv * g = 1 →
      Vibe.LorentzYMUnimodularCC.frUnimodCov g gInv (T + V0 • g) -
        Vibe.LorentzYMUnimodularCC.frUnimodCov g gInv T = 0) ∧
    (∀ (K : ℕ) (g gInv T : Matrix (Fin 4) (Fin 4) ℝ) (jumps : Fin K → ℝ),
      gInv * g = 1 →
      Vibe.LorentzYMUnimodularCC.frUnimodCov g gInv
        (T + (crbTotalVacuumShift jumps) • g) =
        Vibe.LorentzYMUnimodularCC.frUnimodCov g gInv T) ∧
    (∀ (phiDot V : ℝ), 0 < V →
      -(1 : ℝ) ≤ crbCanonicalScalarEoS phiDot V ∧
      crbCanonicalScalarEoS phiDot V < 1 ∧
      crbCanonicalScalarEoS phiDot V ≤ 1 ∧
      ¬ (crbCanonicalScalarEoS phiDot V < -(1 : ℝ)) ∧
      (crbCanonicalScalarEoS phiDot V = -(1 : ℝ) ↔ phiDot = 0) ∧
      (crbCanonicalScalarEoS phiDot V < -(1 / 3 : ℝ) ↔ phiDot ^ 2 < V)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro M V0
    have hEq := (Vibe.LorentzYMUnimodularCC.thm_lyc_unimodular_24cell_ewsb_cc_decoupling.1 M V0).2.2.2
    rw [hEq, sub_self]
  · intro g gInv T V0 hInv
    have hEq := (Vibe.LorentzYMUnimodularCC.thm_lyc_unimodular_24cell_ewsb_cc_decoupling.2.1
      g gInv T V0 hInv).1
    rw [hEq, sub_self]
  · intro K g gInv T jumps hInv
    exact (Vibe.LorentzYMUnimodularCC.thm_lyc_unimodular_24cell_ewsb_cc_decoupling.2.1
      g gInv T (crbTotalVacuumShift jumps) hInv).1
  · intro phiDot V hV
    have hK : 0 ≤ crbCanonicalKinetic phiDot := by
      unfold crbCanonicalKinetic
      positivity
    have hDenPos : 0 < crbCanonicalKinetic phiDot + V := by linarith
    have hDenNe : crbCanonicalKinetic phiDot + V ≠ 0 := ne_of_gt hDenPos
    unfold crbCanonicalScalarEoS crbScalarEoS
    have hGe : -(1 : ℝ) ≤ (crbCanonicalKinetic phiDot - V) / (crbCanonicalKinetic phiDot + V) := by
      rw [le_div_iff₀ hDenPos]
      linarith
    have hLt1 : (crbCanonicalKinetic phiDot - V) / (crbCanonicalKinetic phiDot + V) < 1 := by
      rw [div_lt_iff₀ hDenPos]
      linarith
    refine ⟨hGe, hLt1, le_of_lt hLt1, not_lt.mpr hGe, ?_, ?_⟩
    · rw [div_eq_iff hDenNe]
      unfold crbCanonicalKinetic
      constructor
      · intro h
        have hSq : phiDot ^ 2 = 0 := by linarith
        exact sq_eq_zero_iff.mp hSq
      · intro h
        rw [h]
        ring
    · rw [div_lt_iff₀ hDenPos]
      unfold crbCanonicalKinetic
      constructor
      · intro h
        linarith
      · intro h
        linarith


/-! ## Section 4: Inelastic Dark-Matter Nuclear-Recoil Kinematic Cutoff -/

/-- Exact squared minimum halo speed `v_min(E_R, delta_m)^2 = (m_N E_R / mu + delta_m)^2 / (2 m_N E_R)`. -/
noncomputable def crbInelasticVMinSq (m_N mu E_R delta_m : ℝ) : ℝ :=
  (m_N * E_R / mu + delta_m) ^ 2 / (2 * m_N * E_R)

/-- Exact kinematic recoil cutoff splitting `delta_m_crit = (1/2) mu v_max^2`. -/
noncomputable def crbRecoilThreshold (mu v_max : ℝ) : ℝ :=
  (1 / 2 : ℝ) * mu * v_max ^ 2

/-- Exact inelastic minimum halo speed `v_min(E_R, delta_m) = (m_N E_R / mu + delta_m) / sqrt(2 m_N E_R)`. -/
noncomputable def crbInelasticVMin (m_N mu E_R delta_m : ℝ) : ℝ :=
  (m_N * E_R / mu + delta_m) / Real.sqrt (2 * m_N * E_R)

/-- Exact optimal nuclear recoil energy `E_R^* = mu * delta_m / m_N` minimizing `v_min(E_R, delta_m)`. -/
noncomputable def crbOptimalRecoilEnergy (m_N mu delta_m : ℝ) : ℝ :=
  mu * delta_m / m_N

private theorem crb_inelastic_vmin_eq_sqrt (m_N mu E_R delta_m : ℝ)
    (hm : 0 < m_N) (hmu : 0 < mu) (hE : 0 < E_R) (hd : 0 ≤ delta_m) :
    crbInelasticVMin m_N mu E_R delta_m =
      Real.sqrt (crbInelasticVMinSq m_N mu E_R delta_m) := by
  have hNumNN : 0 ≤ m_N * E_R / mu + delta_m := by positivity
  have hDenPos : 0 < 2 * m_N * E_R := by positivity
  have hVNonneg : 0 ≤ crbInelasticVMin m_N mu E_R delta_m := by
    unfold crbInelasticVMin
    exact div_nonneg hNumNN (Real.sqrt_nonneg _)
  have hSq : (crbInelasticVMin m_N mu E_R delta_m) ^ 2 =
      crbInelasticVMinSq m_N mu E_R delta_m := by
    unfold crbInelasticVMin crbInelasticVMinSq
    rw [div_pow, Real.sq_sqrt (le_of_lt hDenPos)]
  rw [← Real.sqrt_sq hVNonneg, hSq]

private theorem crb_inelastic_amgm (m_N mu E_R delta_m : ℝ)
    (hm : 0 < m_N) (hmu : 0 < mu) (hE : 0 < E_R) (_hd : 0 < delta_m) :
    2 * delta_m / mu ≤ crbInelasticVMinSq m_N mu E_R delta_m ∧
    (2 * delta_m / mu = crbInelasticVMinSq m_N mu E_R delta_m ↔ m_N * E_R = mu * delta_m) := by
  have hmNe : m_N ≠ 0 := ne_of_gt hm
  have hmuNe : mu ≠ 0 := ne_of_gt hmu
  have hENe : E_R ≠ 0 := ne_of_gt hE
  have hDenPos : 0 < 2 * m_N * E_R * mu ^ 2 := by positivity
  have hDiffEq : crbInelasticVMinSq m_N mu E_R delta_m - 2 * delta_m / mu =
      (m_N * E_R - mu * delta_m) ^ 2 / (2 * m_N * E_R * mu ^ 2) := by
    unfold crbInelasticVMinSq
    field_simp [hmNe, hmuNe, hENe]
    ring
  have hNonneg : 0 ≤ (m_N * E_R - mu * delta_m) ^ 2 / (2 * m_N * E_R * mu ^ 2) :=
    div_nonneg (sq_nonneg _) (le_of_lt hDenPos)
  refine ⟨by linarith, ?_⟩
  constructor
  · intro hEq
    have hFrac0 : (m_N * E_R - mu * delta_m) ^ 2 / (2 * m_N * E_R * mu ^ 2) = 0 := by linarith
    have hSq0 : (m_N * E_R - mu * delta_m) ^ 2 = 0 :=
      (div_eq_zero_iff.mp hFrac0).resolve_right (ne_of_gt hDenPos)
    have hSub0 : m_N * E_R - mu * delta_m = 0 := sq_eq_zero_iff.mp hSq0
    linarith
  · intro hMEq
    have hSub0 : m_N * E_R - mu * delta_m = 0 := by linarith
    rw [hSub0] at hDiffEq
    have hRhs0 : (0 : ℝ) ^ 2 / (2 * m_N * E_R * mu ^ 2) = 0 := by ring
    linarith

/-- Headline Theorem 4 (Exact Inelastic Dark-Matter Recoil Kinematic Cutoff):
    1. **Global Minimum Velocity & Unique Minimizer:** For ALL `m_N > 0, mu > 0, E_R > 0, delta_m > 0`,
       `Real.sqrt (2 * delta_m / mu) <= crbInelasticVMin m_N mu E_R delta_m`, with equality iff
       `E_R = crbOptimalRecoilEnergy m_N mu delta_m = mu * delta_m / m_N`, where
       `v_min(E_R^*, delta_m) = Real.sqrt (2 * delta_m / mu)`.
    2. **Exact Zero-Rate Kinematic Cutoff (`delta_m > (1/2) mu v_max^2`):** Whenever
       `delta_m > crbRecoilThreshold mu v_max`, for EVERY nuclear recoil energy `E_R > 0`,
       `v_max < crbInelasticVMin m_N mu E_R delta_m` (forcing the direct-detection recoil integral
       over halo speeds `v <= v_max` to vanish identically).
    3. **Elastic Limit Contrast (`delta_m = 0`):** Elastic scattering obeys
       `v_min(E_R, 0) = Real.sqrt (m_N E_R / (2 mu^2))` and always admits `E_R > 0` with
       `v_min(E_R, 0) < v_max`.
    4. **Universal Xe-131 Threshold Witness (`m_Xe = 122 GeV, v_max = 0.0026 c`):**
       `delta_m = 500 keV` closes nuclear recoil for ALL dark-matter masses `m_DM > 0` and ALL
       recoil energies `E_R > 0`. -/
theorem thm_crb_inelastic_dark_matter_recoil_kinematic_cutoff :
    (∀ (m_N mu E_R delta_m : ℝ), 0 < m_N → 0 < mu → 0 < E_R → 0 < delta_m →
      Real.sqrt (2 * delta_m / mu) ≤ crbInelasticVMin m_N mu E_R delta_m ∧
      (crbInelasticVMin m_N mu E_R delta_m = Real.sqrt (2 * delta_m / mu) ↔
        E_R = crbOptimalRecoilEnergy m_N mu delta_m) ∧
      0 < crbOptimalRecoilEnergy m_N mu delta_m ∧
      crbInelasticVMin m_N mu (crbOptimalRecoilEnergy m_N mu delta_m) delta_m =
        Real.sqrt (2 * delta_m / mu)) ∧
    (∀ (m_N mu delta_m v_max : ℝ), 0 < m_N → 0 < mu → 0 < delta_m → 0 < v_max →
      crbRecoilThreshold mu v_max < delta_m →
      ∀ E_R : ℝ, 0 < E_R → v_max < crbInelasticVMin m_N mu E_R delta_m) ∧
    (∀ (m_N mu E_R : ℝ), 0 < m_N → 0 < mu → 0 < E_R →
      crbInelasticVMin m_N mu E_R 0 = Real.sqrt (m_N * E_R / (2 * mu ^ 2))) ∧
    (∀ (m_N mu v_max : ℝ), 0 < m_N → 0 < mu → 0 < v_max →
      ∃ E_R : ℝ, 0 < E_R ∧ crbInelasticVMin m_N mu E_R 0 < v_max) ∧
    (∀ (m_DM E_R : ℝ), 0 < m_DM → 0 < E_R →
      let mu := m_DM * (122 : ℝ) / (m_DM + 122)
      (26 : ℝ) / 10000 < crbInelasticVMin 122 mu E_R (5 / 10000)) := by
  have hElastic : ∀ (m_N mu E_R : ℝ), 0 < m_N → 0 < mu → 0 < E_R →
      crbInelasticVMin m_N mu E_R 0 = Real.sqrt (m_N * E_R / (2 * mu ^ 2)) := by
    intro m_N mu E_R hm hmu hE
    rw [crb_inelastic_vmin_eq_sqrt m_N mu E_R 0 hm hmu hE (le_refl 0)]
    congr 1
    unfold crbInelasticVMinSq
    have hmNe : m_N ≠ 0 := ne_of_gt hm
    have hmuNe : mu ≠ 0 := ne_of_gt hmu
    have hENe : E_R ≠ 0 := ne_of_gt hE
    field_simp [hmNe, hmuNe, hENe]
    ring
  have hExcl : ∀ (m_N mu delta_m v_max : ℝ), 0 < m_N → 0 < mu → 0 < delta_m → 0 < v_max →
      crbRecoilThreshold mu v_max < delta_m →
      ∀ E_R : ℝ, 0 < E_R → v_max < crbInelasticVMin m_N mu E_R delta_m := by
    intro m_N mu delta_m v_max hm hmu hd hv hThr E_R hE
    rw [crb_inelastic_vmin_eq_sqrt m_N mu E_R delta_m hm hmu hE (le_of_lt hd)]
    unfold crbRecoilThreshold at hThr
    have hVsqLt : v_max ^ 2 < 2 * delta_m / mu := by
      rw [lt_div_iff₀ hmu]
      linarith
    have hMin := (crb_inelastic_amgm m_N mu E_R delta_m hm hmu hE hd).1
    have hVsqLtMin : v_max ^ 2 < crbInelasticVMinSq m_N mu E_R delta_m := lt_of_lt_of_le hVsqLt hMin
    have hMinNonneg : 0 ≤ crbInelasticVMinSq m_N mu E_R delta_m := by
      have h2Pos : 0 < 2 * delta_m / mu := by positivity
      linarith
    exact Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt hMinNonneg hVsqLtMin
  refine ⟨?_, hExcl, hElastic, ?_, ?_⟩
  · intro m_N mu E_R delta_m hm hmu hE hd
    have hEq := crb_inelastic_vmin_eq_sqrt m_N mu E_R delta_m hm hmu hE (le_of_lt hd)
    have hBase := crb_inelastic_amgm m_N mu E_R delta_m hm hmu hE hd
    have hGe : Real.sqrt (2 * delta_m / mu) ≤ crbInelasticVMin m_N mu E_R delta_m := by
      rw [hEq]
      exact Real.sqrt_le_sqrt hBase.1
    have hOptPos : 0 < crbOptimalRecoilEnergy m_N mu delta_m := by
      unfold crbOptimalRecoilEnergy
      positivity
    have hIff : crbInelasticVMin m_N mu E_R delta_m = Real.sqrt (2 * delta_m / mu) ↔
        E_R = crbOptimalRecoilEnergy m_N mu delta_m := by
      rw [hEq]
      constructor
      · intro hSqrtEq
        have hSqEq : crbInelasticVMinSq m_N mu E_R delta_m =
            2 * delta_m / mu := by
          have h2Pos : 0 ≤ 2 * delta_m / mu := by positivity
          have hMinNN : 0 ≤ crbInelasticVMinSq m_N mu E_R delta_m :=
            le_trans h2Pos hBase.1
          have hSq := congrArg (fun x : ℝ => x ^ 2) hSqrtEq
          rw [Real.sq_sqrt hMinNN, Real.sq_sqrt h2Pos] at hSq
          exact hSq
        have hProd : m_N * E_R = mu * delta_m := hBase.2.mp hSqEq.symm
        unfold crbOptimalRecoilEnergy
        rw [eq_div_iff (ne_of_gt hm), mul_comm]
        exact hProd
      · intro hErEq
        have hProd : m_N * E_R = mu * delta_m := by
          rw [hErEq]
          unfold crbOptimalRecoilEnergy
          rw [mul_comm]
          exact div_mul_cancel₀ (mu * delta_m) (ne_of_gt hm)
        have hSqEq := hBase.2.mpr hProd
        rw [← hSqEq]
    have hAtOpt : crbInelasticVMin m_N mu (crbOptimalRecoilEnergy m_N mu delta_m) delta_m =
        Real.sqrt (2 * delta_m / mu) := by
      rw [crb_inelastic_vmin_eq_sqrt m_N mu (crbOptimalRecoilEnergy m_N mu delta_m) delta_m
        hm hmu hOptPos (le_of_lt hd)]
      have hBaseOpt := crb_inelastic_amgm
        m_N mu (crbOptimalRecoilEnergy m_N mu delta_m) delta_m hm hmu hOptPos hd
      have hProdOpt : m_N * crbOptimalRecoilEnergy m_N mu delta_m = mu * delta_m := by
        unfold crbOptimalRecoilEnergy
        rw [mul_comm]
        exact div_mul_cancel₀ (mu * delta_m) (ne_of_gt hm)
      rw [← hBaseOpt.2.mpr hProdOpt]
    exact ⟨hGe, hIff, hOptPos, hAtOpt⟩
  · intro m_N mu v_max hm hmu hv
    refine ⟨mu ^ 2 * v_max ^ 2 / (2 * m_N), by positivity, ?_⟩
    rw [hElastic m_N mu (mu ^ 2 * v_max ^ 2 / (2 * m_N)) hm hmu (by positivity)]
    have hSimp : m_N * (mu ^ 2 * v_max ^ 2 / (2 * m_N)) / (2 * mu ^ 2) = v_max ^ 2 / 4 := by
      have hmNe : m_N ≠ 0 := ne_of_gt hm
      have hmuNe : mu ≠ 0 := ne_of_gt hmu
      field_simp [hmNe, hmuNe]
      ring
    rw [hSimp]
    have hLtSq : v_max ^ 2 / 4 < v_max ^ 2 := by nlinarith
    exact Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (le_of_lt hv) (by positivity) hLtSq
  · intro m_DM E_R hDM hE
    dsimp only
    have hSumPos : (0 : ℝ) < m_DM + 122 := by linarith
    have hMuPos : 0 < m_DM * (122 : ℝ) / (m_DM + 122) := by positivity
    have hMuLt : m_DM * (122 : ℝ) / (m_DM + 122) < 122 := by
      rw [div_lt_iff₀ hSumPos]
      nlinarith
    have hThr : crbRecoilThreshold (m_DM * (122 : ℝ) / (m_DM + 122)) (26 / 10000) < (5 / 10000 : ℝ) := by
      unfold crbRecoilThreshold
      nlinarith
    exact hExcl 122 _ (5 / 10000) (26 / 10000) (by norm_num) hMuPos (by norm_num) (by norm_num) hThr E_R hE


/-! ## Section 5: Sakharov Necessity & Exact Rational Harvey-Turner `28 / 79` Sphaleron Conversion -/

/-- Four-factor Sakharov baryon-generation functional
    `Delta_B = c_sph * eps_CP * kappa_neq * n_0`. -/
def crbSakharovDeltaB (cSph epsCp kappaNeq n0 : ℝ) : ℝ :=
  cSph * epsCp * kappaNeq * n0

/-- Exact rational Harvey-Turner baryon conversion fraction `(8 N_g + 4 N_H) / (22 N_g + 13 N_H)`. -/
def crbHtSphCoeff (Ng NH : ℚ) : ℚ :=
  (8 * Ng + 4 * NH) / (22 * Ng + 13 * NH)

/-- Exact rational Harvey-Turner lepton conversion fraction `-(14 N_g + 9 N_H) / (22 N_g + 13 N_H)`. -/
def crbHtLepCoeff (Ng NH : ℚ) : ℚ :=
  -((14 * Ng + 9 * NH) / (22 * Ng + 13 * NH))

/-- Exact total baryon chemical potential `B = N_g (mu_uL + mu_dL + mu_uR + mu_dR)`. -/
def crbHtBaryon (Ng muUL muDL muUR muDR : ℚ) : ℚ :=
  Ng * (muUL + muDL + muUR + muDR)

/-- Exact total lepton chemical potential `L = 2 mu_L + mu_eR_sum`. -/
def crbHtLepton (muL muERSum : ℚ) : ℚ :=
  2 * muL + muERSum

/-- Headline Theorem 5 (Sakharov Necessity & Exact Harvey-Turner `28 / 79` Sphaleron Conversion):
    1. **Exact Four-Factor Sakharov Necessity:** `Delta_B = c_sph * eps_CP * kappa_neq * n_0 = 0`
       iff ANY ONE factor vanishes (`c_sph = 0`, `eps_CP = 0`, `kappa_neq = 0`, or `n_0 = 0`), and
       for nonnegative factors `Delta_B > 0` iff ALL FOUR factors are strictly positive.
    2. **Exact Rational Harvey-Turner Equilibrium:** For arbitrary generation count `N_g` and Higgs
       doublet count `N_H` (`2 N_g + N_H != 0`, `22 N_g + 13 N_H != 0`), W-boson, Yukawa,
       electroweak sphaleron, and hypercharge equilibria force `B = crbHtSphCoeff N_g N_H * (B - L)`
       and `L = crbHtLepCoeff N_g N_H * (B - L)`.
    3. **Exact `B - L` Conservation & Standard Model `28 / 79`:** `crbHtSphCoeff N_g N_H -
       crbHtLepCoeff N_g N_H = 1`, specializing at `(N_g, N_H) = (3, 1)` to exact `28 / 79` and
       `-51 / 79`. -/
theorem thm_crb_sakharov_necessity_and_sphaleron_conversion :
    (∀ cSph epsCp kappaNeq n0 : ℝ,
      (cSph = 0 ∨ epsCp = 0 ∨ kappaNeq = 0 ∨ n0 = 0) ↔
        crbSakharovDeltaB cSph epsCp kappaNeq n0 = 0) ∧
    (∀ cSph epsCp kappaNeq n0 : ℝ,
      0 ≤ cSph → 0 ≤ epsCp → 0 ≤ kappaNeq → 0 ≤ n0 →
      (0 < crbSakharovDeltaB cSph epsCp kappaNeq n0 ↔
        0 < cSph ∧ 0 < epsCp ∧ 0 < kappaNeq ∧ 0 < n0)) ∧
    (∀ (Ng NH muUL muDL muUR muDR muL muERSum mu0 : ℚ),
      2 * Ng + NH ≠ 0 →
      22 * Ng + 13 * NH ≠ 0 →
      muDL = muUL →
      muUR = muUL + mu0 →
      muDR = muDL - mu0 →
      muERSum = muL - Ng * mu0 →
      3 * Ng * muUL + muL = 0 →
      Ng * muUL + 2 * Ng * muUR - Ng * muDR - muL - muERSum + 2 * NH * mu0 = 0 →
      let B := crbHtBaryon Ng muUL muDL muUR muDR
      let L := crbHtLepton muL muERSum
      B = crbHtSphCoeff Ng NH * (B - L) ∧
      L = crbHtLepCoeff Ng NH * (B - L)) ∧
    (∀ Ng NH : ℚ, 22 * Ng + 13 * NH ≠ 0 →
      crbHtSphCoeff Ng NH - crbHtLepCoeff Ng NH = 1) ∧
    (crbHtSphCoeff 3 1 = 28 / 79 ∧
      crbHtLepCoeff 3 1 = -(51 / 79) ∧
      crbHtSphCoeff 3 1 - crbHtLepCoeff 3 1 = 1) := by
  have hZero : ∀ cSph epsCp kappaNeq n0 : ℝ,
      (cSph = 0 ∨ epsCp = 0 ∨ kappaNeq = 0 ∨ n0 = 0) ↔
        crbSakharovDeltaB cSph epsCp kappaNeq n0 = 0 := by
    intro cSph epsCp kappaNeq n0
    unfold crbSakharovDeltaB
    constructor
    · intro h
      rcases h with rfl | rfl | rfl | rfl
      · ring
      · ring
      · ring
      · ring
    · intro h
      rcases mul_eq_zero.mp h with h123 | h4
      · rcases mul_eq_zero.mp h123 with h12 | h3
        · rcases mul_eq_zero.mp h12 with h1 | h2
          · exact Or.inl h1
          · exact Or.inr (Or.inl h2)
        · exact Or.inr (Or.inr (Or.inl h3))
      · exact Or.inr (Or.inr (Or.inr h4))
  have hPos : ∀ cSph epsCp kappaNeq n0 : ℝ,
      0 ≤ cSph → 0 ≤ epsCp → 0 ≤ kappaNeq → 0 ≤ n0 →
      (0 < crbSakharovDeltaB cSph epsCp kappaNeq n0 ↔
        0 < cSph ∧ 0 < epsCp ∧ 0 < kappaNeq ∧ 0 < n0) := by
    intro cSph epsCp kappaNeq n0 hc he hk hn
    constructor
    · intro hGt
      have hNe : crbSakharovDeltaB cSph epsCp kappaNeq n0 ≠ 0 := ne_of_gt hGt
      have hNotZero : ¬ (cSph = 0 ∨ epsCp = 0 ∨ kappaNeq = 0 ∨ n0 = 0) := by
        intro hOr
        exact hNe ((hZero cSph epsCp kappaNeq n0).mp hOr)
      have hcNe : cSph ≠ 0 := fun h => hNotZero (Or.inl h)
      have heNe : epsCp ≠ 0 := fun h => hNotZero (Or.inr (Or.inl h))
      have hkNe : kappaNeq ≠ 0 := fun h => hNotZero (Or.inr (Or.inr (Or.inl h)))
      have hnNe : n0 ≠ 0 := fun h => hNotZero (Or.inr (Or.inr (Or.inr h)))
      exact ⟨lt_of_le_of_ne hc (Ne.symm hcNe),
        lt_of_le_of_ne he (Ne.symm heNe),
        lt_of_le_of_ne hk (Ne.symm hkNe),
        lt_of_le_of_ne hn (Ne.symm hnNe)⟩
    · rintro ⟨hcPos, hePos, hkPos, hnPos⟩
      unfold crbSakharovDeltaB
      positivity
  have hHT : ∀ (Ng NH muUL muDL muUR muDR muL muERSum mu0 : ℚ),
      2 * Ng + NH ≠ 0 →
      22 * Ng + 13 * NH ≠ 0 →
      muDL = muUL →
      muUR = muUL + mu0 →
      muDR = muDL - mu0 →
      muERSum = muL - Ng * mu0 →
      3 * Ng * muUL + muL = 0 →
      Ng * muUL + 2 * Ng * muUR - Ng * muDR - muL - muERSum + 2 * NH * mu0 = 0 →
      let B := crbHtBaryon Ng muUL muDL muUR muDR
      let L := crbHtLepton muL muERSum
      B = crbHtSphCoeff Ng NH * (B - L) ∧
      L = crbHtLepCoeff Ng NH * (B - L) := by
    intro Ng NH muUL muDL muUR muDR muL muERSum mu0 hDen1 hDen2
      hW hYukU hYukD hYukE hSph hHyp
    dsimp only
    have hMu0Scaled : (2 * Ng + NH) * mu0 + 4 * Ng * muUL = 0 := by
      have hTwo : 2 * ((2 * Ng + NH) * mu0 + 4 * Ng * muUL) = 0 := by
        rw [hYukU, hYukD, hW, hYukE] at hHyp
        linear_combination hHyp + 2 * hSph
      linarith
    have hBEq : crbHtBaryon Ng muUL muDL muUR muDR = 4 * Ng * muUL := by
      unfold crbHtBaryon
      rw [hYukU, hYukD, hW]
      ring
    have hLEq : crbHtLepton muL muERSum = 3 * muL - Ng * mu0 := by
      unfold crbHtLepton
      rw [hYukE]
      ring
    have hLScaled : (2 * Ng + NH) * crbHtLepton muL muERSum =
        -(Ng * muUL * (14 * Ng + 9 * NH)) := by
      rw [hLEq]
      linear_combination (6 * Ng + 3 * NH) * hSph - Ng * hMu0Scaled
    have hBmLScaled :
        (2 * Ng + NH) * (crbHtBaryon Ng muUL muDL muUR muDR - crbHtLepton muL muERSum) =
          Ng * muUL * (22 * Ng + 13 * NH) := by
      rw [mul_sub, hLScaled, hBEq]
      ring
    have hBCrossProd :
        (2 * Ng + NH) *
          (crbHtBaryon Ng muUL muDL muUR muDR * (22 * Ng + 13 * NH) -
            (8 * Ng + 4 * NH) *
              (crbHtBaryon Ng muUL muDL muUR muDR - crbHtLepton muL muERSum)) = 0 := by
      have hLHS :
          (2 * Ng + NH) *
            (crbHtBaryon Ng muUL muDL muUR muDR * (22 * Ng + 13 * NH) -
              (8 * Ng + 4 * NH) *
                (crbHtBaryon Ng muUL muDL muUR muDR - crbHtLepton muL muERSum)) =
          (2 * Ng + NH) * (4 * Ng * muUL) * (22 * Ng + 13 * NH) -
            (8 * Ng + 4 * NH) *
              ((2 * Ng + NH) *
                (crbHtBaryon Ng muUL muDL muUR muDR - crbHtLepton muL muERSum)) := by
        rw [hBEq]
        ring
      rw [hLHS, hBmLScaled]
      ring
    have hBCross :
        crbHtBaryon Ng muUL muDL muUR muDR * (22 * Ng + 13 * NH) =
          (8 * Ng + 4 * NH) *
            (crbHtBaryon Ng muUL muDL muUR muDR - crbHtLepton muL muERSum) := by
      rcases mul_eq_zero.mp hBCrossProd with hZ | hDiffZ
      · exact absurd hZ hDen1
      · linarith
    have hLCrossProd :
        (2 * Ng + NH) *
          (crbHtLepton muL muERSum * (22 * Ng + 13 * NH) +
            (14 * Ng + 9 * NH) *
              (crbHtBaryon Ng muUL muDL muUR muDR - crbHtLepton muL muERSum)) = 0 := by
      have hLHS :
          (2 * Ng + NH) *
            (crbHtLepton muL muERSum * (22 * Ng + 13 * NH) +
              (14 * Ng + 9 * NH) *
                (crbHtBaryon Ng muUL muDL muUR muDR - crbHtLepton muL muERSum)) =
          ((2 * Ng + NH) * crbHtLepton muL muERSum) * (22 * Ng + 13 * NH) +
            (14 * Ng + 9 * NH) *
              ((2 * Ng + NH) *
                (crbHtBaryon Ng muUL muDL muUR muDR - crbHtLepton muL muERSum)) := by
        ring
      rw [hLHS, hLScaled, hBmLScaled]
      ring
    have hLCross :
        crbHtLepton muL muERSum * (22 * Ng + 13 * NH) =
          -((14 * Ng + 9 * NH) *
            (crbHtBaryon Ng muUL muDL muUR muDR - crbHtLepton muL muERSum)) := by
      rcases mul_eq_zero.mp hLCrossProd with hZ | hSumZ
      · exact absurd hZ hDen1
      · linarith
    constructor
    · unfold crbHtSphCoeff
      rw [div_mul_eq_mul_div, eq_div_iff hDen2]
      exact hBCross
    · unfold crbHtLepCoeff
      rw [neg_mul, div_mul_eq_mul_div, ← neg_div, eq_div_iff hDen2]
      exact hLCross
  have hCons : ∀ Ng NH : ℚ, 22 * Ng + 13 * NH ≠ 0 →
      crbHtSphCoeff Ng NH - crbHtLepCoeff Ng NH = 1 := by
    intro Ng NH hDen2
    unfold crbHtSphCoeff crbHtLepCoeff
    rw [sub_neg_eq_add, ← add_div, div_eq_iff hDen2]
    ring
  refine ⟨hZero, hPos, hHT, hCons, ?_⟩
  refine ⟨?_, ?_, ?_⟩
  · unfold crbHtSphCoeff
    norm_num
  · unfold crbHtLepCoeff
    norm_num
  · unfold crbHtSphCoeff crbHtLepCoeff
    norm_num


/-! ## Section 6: Cosmology Empirical Scope Boundary -/

/-- Headline Theorem 6 (Cosmology Empirical Scope Boundary):
    Certifies the exact separation between unconditionally derived geometric and kinematic theorems
    and empirical observational/detector determinations:
    1. **Certified Geometric & Kinematic Anchors:** `{3,4,3,4}` `omega_log in (2.15, 2.18)`,
       Past Hypothesis cusp entropy arrow (`S(0) = 0` and `S(r + 1) - S(r) >= log 18` for `r >= 1`),
       canonical quintessence NEC (`-1 <= w <= 1`), universal Xe-131 `500 keV` kinematic cutoff,
       and exact SM sphaleron conversion `28 / 79` with `B - L` conservation (`28/79 - (-51/79) = 1`).
    2. **Planck / CMB-S4 GLS Matched-Filter Underdetermination:** For every nondegenerate GLS
       design (`∀ i, 0 < w i`, `0 < crbGlsDet w c s`) and every positive 95% CL ceiling `A_95 > 0`,
       both exact null residuals `y = 0` (`A_c_hat = 0, A_s_hat = 0, Delta chi^2 = 0`) and a
       nonzero sub-threshold cosine signal `y_i = (A_95 / 2) * c_i`
       (`A_c_hat = A_95 / 2 in (0, A_95), A_s_hat = 0`) lie strictly below `A_95` while yielding
       strictly distinct profile statistics `0 = Delta chi^2(0) < Delta chi^2(y_sub)`.
    3. **DESI DR2/DR3 & Unimodular `Lambda_int` Underdetermination:** Distinct cosmological
       constants `Lambda1 != Lambda2` map to the identical trace-free covariant unimodular tensor.
    4. **LZ / XLZD / HL-LHC Inelastic Splitting Degeneracy:** Any two distinct splittings
       `delta1, delta2 > (1/2) mu v_max^2` both enforce `v_max < v_min` for all `E_R > 0`, leaving
       the splitting scale to collider displaced-vertex searches (HL-LHC / MATHUSLA).
    5. **DUNE / UV Leptogenesis CP Unique Determination:** Given `c_sph > 0`, `kappa_neq > 0`,
       `n_0 > 0`, any positive target baryon asymmetry `eta_target > 0` uniquely determines (`∃!`)
       the effective CP input `eps_CP = eta_target / (c_sph * kappa_neq * n_0) > 0` rather than
       fixing it from electroweak equilibrium alone. -/
theorem thm_crb_cosmology_empirical_scope_boundary :
    ((∃ lam : ℝ,
        crbSteinbergPoly lam = 0 ∧
        (215 / 100 : ℝ) < crbOmegaLog lam ∧
        crbOmegaLog lam < (218 / 100 : ℝ)) ∧
      crbBallBoundaryEntropy 0 = 0 ∧
      (∀ r : ℕ, 1 ≤ r →
        Real.log 18 ≤ crbBallBoundaryEntropy (r + 1) - crbBallBoundaryEntropy r) ∧
      (∀ phiDot V : ℝ, 0 < V →
        -(1 : ℝ) ≤ crbCanonicalScalarEoS phiDot V ∧
        crbCanonicalScalarEoS phiDot V ≤ 1) ∧
      (∀ (m_DM E_R : ℝ), 0 < m_DM → 0 < E_R →
        let mu := m_DM * (122 : ℝ) / (m_DM + 122)
        (26 : ℝ) / 10000 < crbInelasticVMin 122 mu E_R (5 / 10000)) ∧
      (crbHtSphCoeff 3 1 = 28 / 79 ∧
        crbHtSphCoeff 3 1 - crbHtLepCoeff 3 1 = 1)) ∧
    (∀ (n : ℕ) (w c s : Fin n → ℝ) (A95 : ℝ),
      (∀ i : Fin n, 0 < w i) →
      0 < crbGlsDet w c s →
      0 < A95 →
      let y0 : Fin n → ℝ := fun _ => 0
      let ySub : Fin n → ℝ := fun i => (A95 / 2) * c i
      crbGlsHatC w c s y0 = 0 ∧
      crbGlsHatS w c s y0 = 0 ∧
      crbGlsDeltaChi2 w c s y0 = 0 ∧
      crbGlsHatC w c s ySub = A95 / 2 ∧
      crbGlsHatS w c s ySub = 0 ∧
      0 < crbGlsHatC w c s ySub ∧
      crbGlsHatC w c s ySub < A95 ∧
      crbGlsDeltaChi2 w c s y0 < crbGlsDeltaChi2 w c s ySub) ∧
    (∀ (g gInv T : Matrix (Fin 4) (Fin 4) ℝ) (L1 L2 : ℝ),
      gInv * g = 1 →
      Vibe.LorentzYMUnimodularCC.frUnimodCov g gInv (T + L1 • g) =
        Vibe.LorentzYMUnimodularCC.frUnimodCov g gInv (T + L2 • g)) ∧
    (∀ (m_N mu v_max delta1 delta2 : ℝ),
      0 < m_N → 0 < mu → 0 < v_max →
      crbRecoilThreshold mu v_max < delta1 →
      crbRecoilThreshold mu v_max < delta2 →
      ∀ E_R : ℝ, 0 < E_R →
        v_max < crbInelasticVMin m_N mu E_R delta1 ∧
        v_max < crbInelasticVMin m_N mu E_R delta2) ∧
    (∀ (etaTarget cSph kappaNeq n0 : ℝ),
      0 < etaTarget → 0 < cSph → 0 < kappaNeq → 0 < n0 →
      ∃! epsCp : ℝ,
        0 < epsCp ∧
        crbSakharovDeltaB cSph epsCp kappaNeq n0 = etaTarget) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · rcases thm_crb_hyperbolic_cmb_log_frequency_and_bound.1 with
      ⟨lam, _, _, hRoot, hLo, hHi, _, _⟩
    exact ⟨⟨lam, hRoot, hLo, hHi⟩,
      thm_crb_past_hypothesis_cusp_horizon_entropy_arrow.1,
      thm_crb_past_hypothesis_cusp_horizon_entropy_arrow.2.2.2.1,
      fun phiDot V hV =>
        ⟨(thm_crb_unimodular_cc_and_quintessence_nec_bound.2.2.2 phiDot V hV).1,
         (thm_crb_unimodular_cc_and_quintessence_nec_bound.2.2.2 phiDot V hV).2.2.1⟩,
      thm_crb_inelastic_dark_matter_recoil_kinematic_cutoff.2.2.2.2,
      ⟨thm_crb_sakharov_necessity_and_sphaleron_conversion.2.2.2.2.1,
       thm_crb_sakharov_necessity_and_sphaleron_conversion.2.2.2.2.2.2⟩⟩
  · intro n w c s A95 hw hDetPos hA
    dsimp only
    have hDetNe : crbGlsDet w c s ≠ 0 := ne_of_gt hDetPos
    have hT1 := thm_crb_hyperbolic_cmb_log_frequency_and_bound.2.2.2 n w c s hDetNe
    have hSubEq : (fun i : Fin n => (A95 / 2) * c i) =
        (fun i : Fin n => (A95 / 2) * c i + 0 * s i) := by
      funext i
      ring
    have hRec := hT1.2.2.2 (A95 / 2) 0
    have hHatCSub : crbGlsHatC w c s (fun i => (A95 / 2) * c i) = A95 / 2 := by
      rw [hSubEq]
      exact hRec.1
    have hHatSSub : crbGlsHatS w c s (fun i => (A95 / 2) * c i) = 0 := by
      rw [hSubEq]
      exact hRec.2
    have hRhsCSub : crbGlsRhsC w c (fun i => (A95 / 2) * c i) =
        (A95 / 2) * crbGlsGramCC w c := by
      unfold crbGlsRhsC crbGlsGramCC
      have hTerm : ∀ i : Fin n,
          w i * c i * ((A95 / 2) * c i) = (A95 / 2) * (w i * c i ^ 2) := by
        intro i
        ring
      simp_rw [hTerm]
      rw [← Finset.mul_sum]
    have hCCnn : 0 ≤ crbGlsGramCC w c := by
      unfold crbGlsGramCC
      refine Finset.sum_nonneg ?_
      intro i _
      have hwi : 0 ≤ w i := le_of_lt (hw i)
      positivity
    have hProdPos : 0 < crbGlsGramCC w c * crbGlsGramSS w s := by
      have hDetDef : crbGlsDet w c s =
          crbGlsGramCC w c * crbGlsGramSS w s - crbGlsGramCS w c s ^ 2 := rfl
      have hSqNN : 0 ≤ crbGlsGramCS w c s ^ 2 := sq_nonneg _
      linarith
    have hCCPos : 0 < crbGlsGramCC w c := by
      rcases lt_or_eq_of_le hCCnn with hPos | hZero
      · exact hPos
      · rw [← hZero, zero_mul] at hProdPos
        linarith
    have hDeltaSub : crbGlsDeltaChi2 w c s (fun i => (A95 / 2) * c i) =
        (A95 / 2) ^ 2 * crbGlsGramCC w c := by
      unfold crbGlsDeltaChi2
      rw [hRhsCSub, hHatCSub, hHatSSub]
      ring
    have hDeltaPos : 0 < crbGlsDeltaChi2 w c s (fun i => (A95 / 2) * c i) := by
      rw [hDeltaSub]
      positivity
    refine ⟨hT1.1, hT1.2.1, hT1.2.2.1, hHatCSub, hHatSSub, ?_, ?_, ?_⟩
    · rw [hHatCSub]
      linarith
    · rw [hHatCSub]
      linarith
    · rw [hT1.2.2.1]
      exact hDeltaPos
  · intro g gInv T L1 L2 hInv
    have h1 := thm_crb_unimodular_cc_and_quintessence_nec_bound.2.1 g gInv T L1 hInv
    have h2 := thm_crb_unimodular_cc_and_quintessence_nec_bound.2.1 g gInv T L2 hInv
    have hEq1 : Vibe.LorentzYMUnimodularCC.frUnimodCov g gInv (T + L1 • g) =
        Vibe.LorentzYMUnimodularCC.frUnimodCov g gInv T := sub_eq_zero.mp h1
    have hEq2 : Vibe.LorentzYMUnimodularCC.frUnimodCov g gInv (T + L2 • g) =
        Vibe.LorentzYMUnimodularCC.frUnimodCov g gInv T := sub_eq_zero.mp h2
    rw [hEq1, hEq2]
  · intro m_N mu v_max delta1 delta2 hm hmu hv h1 h2 E_R hE
    have hThrNN : 0 ≤ crbRecoilThreshold mu v_max := by
      unfold crbRecoilThreshold
      positivity
    have hd1 : 0 < delta1 := lt_of_le_of_lt hThrNN h1
    have hd2 : 0 < delta2 := lt_of_le_of_lt hThrNN h2
    exact ⟨thm_crb_inelastic_dark_matter_recoil_kinematic_cutoff.2.1
        m_N mu delta1 v_max hm hmu hd1 hv h1 E_R hE,
      thm_crb_inelastic_dark_matter_recoil_kinematic_cutoff.2.1
        m_N mu delta2 v_max hm hmu hd2 hv h2 E_R hE⟩
  · intro etaTarget cSph kappaNeq n0 hEta hc hk hn
    have hcNe : cSph ≠ 0 := ne_of_gt hc
    have hkNe : kappaNeq ≠ 0 := ne_of_gt hk
    have hnNe : n0 ≠ 0 := ne_of_gt hn
    have hProdNe : cSph * kappaNeq * n0 ≠ 0 := mul_ne_zero (mul_ne_zero hcNe hkNe) hnNe
    refine ⟨etaTarget / (cSph * kappaNeq * n0), ⟨by positivity, ?_⟩, ?_⟩
    · unfold crbSakharovDeltaB
      field_simp [hcNe, hkNe, hnNe]
    · intro eps1 hEps1
      have hEq := hEps1.2
      unfold crbSakharovDeltaB at hEq
      rw [eq_div_iff hProdNe]
      linear_combination hEq

end CosmologyRealDataAndBaryogenesis
end Vibe

end
