module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Notation
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.RealAnalysis
public import Vibe.Base.Spectral
public import Vibe.Base.Spin10

import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Discrete Flavor, Gauge Couplings, Electroweak Stability, Strong-CP Protection, and Neutrino Bounds

Lean `4.35.0` + Mathlib `v4.35.0` formalization establishing six machine-checked headline
theorems across the five Standard Model parameter-origin directions on `{3,4,3,4}` / `D_4` /
`W(F_4)` / `Z[zeta_9]` together with an explicit epistemic closure boundary:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open imports):**
  1. **`Vibe.DiscreteFlavorCouplingsAndStrongCP.thm_dfc_d4_gauge_coupling_rg_sensitivity`**:
     Exact 1-loop RG semigroup composition and invariant conservation
     `alpha_i^{-1}(mu) = alpha_i^{-1}(M_Z) - (b_i / (2 pi)) ln(mu / M_Z)`, exact `Spin(10)`
     GUT Weinberg normalization `sin^2 theta_W(M_GUT) = 3 / 8` bridged directly to
     `Vibe.Base.Spin10.weinberg_three_eighths`, exact positive UV-scale logarithmic sensitivity
     `d(alpha_em^{-1}(M_Z)) / d(ln(M_X / M_Z)) = 11 / (6 pi) > 0` via Mathlib `HasDerivAt`,
     exact discrete bare-coupling shift `8 / 3`, and exact dimension-6 proton lifetime scaling
     `tau_p proportional to M_X^4 / alpha_GUT^2` (doubling `M_X` raises `tau_p` by `16x`).
  2. **`Vibe.DiscreteFlavorCouplingsAndStrongCP.thm_dfc_higgs_veltman_custodial_tuning_floor`**:
     Exact 1-loop quadratic Higgs mass correction
     `delta m_H^2 = (Lambda_UV^2 / (16 pi^2)) * C_Veltman` with
     `C_Veltman = 6 lambda_H + (9/4) g_2^2 + (3/4) g_1^2 - 6 y_t^2 + (1/2) lambda_HS`, exact
     cancellation equivalence `delta m_H^2 = 0 <-> C_Veltman = 0`, exact mass-form reduction and
     strict negativity `C_Veltman < -3 < 0` in the pure SM at measured `(m_H, m_t, m_W, m_Z)`,
     exact composite Higgs Barbieri-Giudice tuning floor `Delta_BG = 2 (1 - xi) / xi >= 1 / (2 xi)`
     on `0 < xi <= 3 / 4` with unbounded divergence as `xi -> 0+`, and exact custodial `SO(4)`
     `rho = 1` protection.
  3. **`Vibe.DiscreteFlavorCouplingsAndStrongCP.thm_dfc_discrete_flavor_geodesic_hierarchy_bound`**:
     Exact `{3,4,3,4}` geodesic step `r = 3 - 2 sqrt(2) = (sqrt(2) - 1)^2` bounds
     (`1 / 6 < r < 1 / 5` and `r^7 < 1 / 200000 < r^6`), exact `Z_3`-symmetric Brannen-Koide
     invariant `Q = 2 / 3` for ALL `M != 0` and ALL `theta : ℝ`, exact `2 x 2` Gatto-Sartori-Tonin
     `sin^2 theta_C = m_d / (m_d + m_s)` and `tan^2 theta_C = m_d / m_s` bridged to
     `Vibe.Base.Spectral.gst_sym2_diag`, and an explicit algebraic discreteness wall proving
     that pure integer powers `r^m` quantize ratios into constant-step intervals `(r^{k+1}, r^k)`
     unreachable without `O(1)` continuous moduli.
  4. **`Vibe.DiscreteFlavorCouplingsAndStrongCP.thm_dfc_strong_cp_z18_axion_and_nelson_barr_protection`**:
     Exact chiral-basis invariance of `theta_bar = theta_0 + arg det(M_u M_d)`, arbitrary-dimension
     determinant multiplicativity `(M_u * M_d).det = M_u.det * M_d.det` and `3 x 3` chiral phase
     scaling, exact `Z_n` Planck-suppression monotonicity (`Z_18 < Z_14`) with strict clearance
     `< 10^{-46}` at `f_a = 10^{12} GeV` and `< 10^{-64}` at `f_a = 10^{11} GeV` vs `Z_5` failure
     `> 10^{40}`, and exact `4 x 4` complex block-triangular Nelson-Barr real-determinant vanishing
     `(det M_NB).im = 0` paired with the Dine-Draper radiative portal threshold equivalence.
  5. **`Vibe.DiscreteFlavorCouplingsAndStrongCP.thm_dfc_neutrino_seesaw_and_inverted_majorana_floor`**:
     Exact `2 x 2` Type-I seesaw determinant `-m_D^2`, eigenvalue product `m_light * m_heavy = m_D^2`,
     and hierarchy `0 < m_light < m_D^2 / M_R`, exact complex reverse-triangle-inequality lower
     bound on `|m_beta_beta|` for arbitrary Majorana phases `(alpha_21, alpha_31)` yielding both
     the canonical `c_12^2 = 2/3, s_12^2 = 1/3, c_13^2 >= 97/100` floor `> 15 meV` and the full
     all-`m_3 >= 0` NuFIT 6.0 IO floor `> 17 meV > 15 meV`, exact Dirac separation `|m_bb|_Dirac = 0`,
     and exact `sum m_nu` lower floors (`58 < NO_min < 59 meV`, `72 < 98 < IO_min`).
  6. **`Vibe.DiscreteFlavorCouplingsAndStrongCP.thm_dfc_sm_parameter_origin_honesty_boundary`**:
     Synthesizes all five structural results above while formally proving explicit underdetermination
     witnesses separating those structural laws from the four remaining continuous UV / experimental
     inputs (`alpha(0)`, electroweak scale `v`, `O(1)` Yukawa moduli, and experimental neutrino
     ordering and Majorana nature).

- **Tier B (Deterministic Pure-Rust Engine & Standalone TypeScript Verifier):**
  4D `D_4` vs `Z^4` lattice tadpole integrals (`L = 8, 12, 16, 24`) with Richardson extrapolation,
  2-loop Machacek-Vaughn `Spin(10)` threshold matching and proton decay, 2-loop 7-coupling SM plus
  `W(F_4)`-singlet portal `(M_S, lambda_HS)` phase map, exhaustive discrete Froggatt-Nielsen and
  Fritzsch NNI sweeps, KSVZ/DFSZ axion couplings and 1-loop/2-loop Nelson-Barr portal flow, and
  `q`-series `Gamma_3 = A_4` / `Gamma_4 = S_4` Type-I seesaw Takagi SVD plus dense Majorana phase
  scans live in `code/compute/physics/discrete-flavor-couplings-strongcp-rust/` and
  `test/verify/discrete-flavor-couplings-strongcp.ts`.

- **Tier C (Explicitly Open Continuous UV & Experimental Inputs):**
  Zero-parameter determination of `alpha(0)`, the absolute electroweak scale `v = 246.22 GeV`,
  continuous `O(1)` Yukawa moduli, and empirical neutrino mass ordering and Majorana nature
  (targeted by JUNO, DUNE, LEGEND-1000, and Hyper-Kamiokande) remain explicitly open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace DiscreteFlavorCouplingsAndStrongCP

open scoped Matrix

/-! ## Section 1: 1-Loop Gauge RG Flow, `Spin(10)` `3/8` Normalization, and Proton Decay Scaling -/

/-- Exact 1-loop gauge coupling evolution `alpha_i^{-1}(mu) = a_0 - (b / (2 pi)) ln(mu / M_Z)`. -/
noncomputable def dfcAlphaInv1Loop (a0 b mu mz : ℝ) : ℝ :=
  a0 - (b / (2 * Real.pi)) * Real.log (mu / mz)

/-- GUT-normalized electromagnetic inverse coupling `alpha_em^{-1} = (5 / 3) alpha_1^{-1} + alpha_2^{-1}`. -/
noncomputable def dfcAlphaEmInv (a1 a2 : ℝ) : ℝ :=
  (5 / 3 : ℝ) * a1 + a2

/-- Downward 1-loop SM electromagnetic inverse coupling at `M_Z` from a unified `alpha_GUT^{-1}`
    set at log-scale `t_UV = ln(M_X / M_Z)` using `b_1 = 41 / 10` and `b_2 = -19 / 6`. -/
noncomputable def dfcAlphaEmDownFromGut (aGut tUv : ℝ) : ℝ :=
  dfcAlphaEmInv
    (aGut + ((41 / 10 : ℝ) / (2 * Real.pi)) * tUv)
    (aGut + ((-(19 / 6) : ℝ) / (2 * Real.pi)) * tUv)

/-- Dimension-6 GUT proton lifetime scaling `tau_p(c_0, M_X, alpha_GUT) = c_0 * M_X^4 / alpha_GUT^2`. -/
noncomputable def dfcProtonLifetime (c0 mX alphaGut : ℝ) : ℝ :=
  c0 * mX ^ 4 / alphaGut ^ 2

private theorem dfc_alpha_em_down_closed (aGut tUv : ℝ) :
    dfcAlphaEmDownFromGut aGut tUv = (8 / 3 : ℝ) * aGut + (11 / (6 * Real.pi)) * tUv := by
  unfold dfcAlphaEmDownFromGut dfcAlphaEmInv
  have hPi : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
  field_simp [hPi]
  ring

/-- Headline Theorem 1 (1-Loop Gauge RG Invariance, `Spin(10)` `3/8` Normalization, Positive
    Logarithmic Sensitivity, and Quartic Proton-Decay Scaling):
    1. Exact 1-loop RG semigroup composition and invariant conservation for all positive scales.
    2. Exact `Spin(10)` 16-Weyl GUT Weinberg angle `sin^2 theta_W = 3 / 8` bridged directly to
       `Vibe.Base.Spin10.weinberg_three_eighths`, together with `alpha_em^{-1} = (8 / 3) alpha_GUT^{-1}`.
    3. Exact Mathlib `HasDerivAt` positive logarithmic UV-scale sensitivity
       `d(alpha_em^{-1}(M_Z)) / d(ln(M_X / M_Z)) = 11 / (6 pi) > 0`, strict monotonicity in
       `ln(M_X / M_Z)`, and exact discrete bare-coupling step `8 / 3`.
    4. Exact dimension-6 proton-decay scaling `tau_p(s M_X) = s^4 tau_p(M_X)`, doubling `M_X`
       raises `tau_p` by exact `16x`, and doubling `alpha_GUT` cuts `tau_p` to `1 / 4`. -/
theorem thm_dfc_d4_gauge_coupling_rg_sensitivity :
    (∀ (a0 b mu1 mu2 mz : ℝ), 0 < mz → 0 < mu1 → 0 < mu2 →
      dfcAlphaInv1Loop (dfcAlphaInv1Loop a0 b mu1 mz) b mu2 mu1 =
        dfcAlphaInv1Loop a0 b mu2 mz ∧
      dfcAlphaInv1Loop a0 b mu1 mz + (b / (2 * Real.pi)) * Real.log (mu1 / mz) = a0) ∧
    (((∑ f : Fin 16, Vibe.Base.Spin10.weakT3 f ^ 2) /
        (∑ f : Fin 16, Vibe.Base.Spin10.chargeQ f ^ 2) = (3 / 8 : ℚ)) ∧
      (∀ aGut : ℝ, 0 < aGut →
        dfcAlphaEmInv aGut aGut = (8 / 3 : ℝ) * aGut ∧
        aGut / dfcAlphaEmInv aGut aGut = (3 / 8 : ℝ))) ∧
    ((∀ aGut tUv : ℝ,
      dfcAlphaEmDownFromGut aGut tUv = (8 / 3 : ℝ) * aGut + (11 / (6 * Real.pi)) * tUv ∧
      HasDerivAt (fun t => dfcAlphaEmDownFromGut aGut t) (11 / (6 * Real.pi)) tUv) ∧
      (0 < (11 : ℝ) / (6 * Real.pi)) ∧
      (∀ aGut t1 t2 : ℝ, t1 < t2 →
        dfcAlphaEmDownFromGut aGut t1 < dfcAlphaEmDownFromGut aGut t2) ∧
      (∀ aGut tUv : ℝ,
        dfcAlphaEmDownFromGut (aGut + 1) tUv - dfcAlphaEmDownFromGut aGut tUv = (8 / 3 : ℝ))) ∧
    (∀ c0 mX alphaGut s : ℝ, 0 < c0 → 0 < mX → 0 < alphaGut → 0 < s →
      dfcProtonLifetime c0 (s * mX) alphaGut = s ^ 4 * dfcProtonLifetime c0 mX alphaGut ∧
      dfcProtonLifetime c0 (2 * mX) alphaGut = 16 * dfcProtonLifetime c0 mX alphaGut ∧
      dfcProtonLifetime c0 mX (2 * alphaGut) = (1 / 4 : ℝ) * dfcProtonLifetime c0 mX alphaGut) := by
  have hSensPos : (0 : ℝ) < 11 / (6 * Real.pi) :=
    div_pos (by norm_num) (mul_pos (by norm_num) Real.pi_pos)
  refine ⟨?_, ⟨Vibe.Base.Spin10.weinberg_three_eighths, ?_⟩, ⟨?_, hSensPos, ?_, ?_⟩, ?_⟩
  · intro a0 b mu1 mu2 mz hmz hmu1 hmu2
    refine ⟨?_, by unfold dfcAlphaInv1Loop; ring⟩
    unfold dfcAlphaInv1Loop
    rw [Real.log_div (ne_of_gt hmu1) (ne_of_gt hmz),
      Real.log_div (ne_of_gt hmu2) (ne_of_gt hmu1),
      Real.log_div (ne_of_gt hmu2) (ne_of_gt hmz)]
    ring
  · intro aGut haGut
    have hNe : aGut ≠ 0 := ne_of_gt haGut
    refine ⟨by unfold dfcAlphaEmInv; ring, ?_⟩
    unfold dfcAlphaEmInv
    field_simp [hNe]
    ring
  · intro aGut tUv
    refine ⟨dfc_alpha_em_down_closed aGut tUv, ?_⟩
    have hEqFn : (fun t : ℝ => dfcAlphaEmDownFromGut aGut t) =
        (fun t : ℝ => (8 / 3 : ℝ) * aGut + (11 / (6 * Real.pi)) * t) := by
      funext t
      exact dfc_alpha_em_down_closed aGut t
    rw [hEqFn]
    have hRaw := (hasDerivAt_const tUv ((8 / 3 : ℝ) * aGut)).add
      ((hasDerivAt_const tUv ((11 : ℝ) / (6 * Real.pi))).mul (hasDerivAt_id tUv))
    exact hRaw.congr_deriv (by ring)
  · intro aGut t1 t2 ht
    rw [dfc_alpha_em_down_closed, dfc_alpha_em_down_closed]
    nlinarith
  · intro aGut tUv
    rw [dfc_alpha_em_down_closed, dfc_alpha_em_down_closed]
    ring
  · intro c0 mX alphaGut s _ _ hAlpha _
    have hANe : alphaGut ≠ 0 := ne_of_gt hAlpha
    refine ⟨by unfold dfcProtonLifetime; ring, by unfold dfcProtonLifetime; ring, ?_⟩
    unfold dfcProtonLifetime
    field_simp [hANe]
    ring

/-! ## Section 2: Veltman Quadratic Radiative Correction, Barbieri-Giudice Floor, and Custodial `rho = 1` -/

/-- Exact 1-loop Veltman quadratic Higgs mass-squared coefficient
    `C_Veltman = 6 lambda_H + (9/4) g_2^2 + (3/4) g_1^2 - 6 y_t^2 + (1/2) lambda_HS`
    (with hypercharge coupling `g_1 = g_Y = g'`). -/
noncomputable def dfcVeltmanCoeff (lamH g2 g1 yt lamHS : ℝ) : ℝ :=
  6 * lamH + (9 / 4 : ℝ) * g2 ^ 2 + (3 / 4 : ℝ) * g1 ^ 2 - 6 * yt ^ 2 + (1 / 2 : ℝ) * lamHS

/-- Exact 1-loop quadratic radiative Higgs mass-squared correction
    `delta m_H^2 = (Lambda_UV^2 / (16 pi^2)) * C_Veltman`. -/
noncomputable def dfcDeltaMH2 (lamUV lamH g2 g1 yt lamHS : ℝ) : ℝ :=
  (lamUV ^ 2 / (16 * Real.pi ^ 2)) * dfcVeltmanCoeff lamH g2 g1 yt lamHS

/-- Composite `SO(5)/SO(4)` Barbieri-Giudice fine-tuning measure `Delta_BG(xi) = 2 (1 - xi) / xi`. -/
noncomputable def dfcTuningBG (xi : ℝ) : ℝ :=
  2 * (1 - xi) / xi

/-- Electroweak custodial parameter `rho = m_W^2 / (m_Z^2 * cos^2 theta_W)`. -/
noncomputable def dfcCustodialRho (mW mZ cosW : ℝ) : ℝ :=
  mW ^ 2 / (mZ ^ 2 * cosW ^ 2)

/-- Headline Theorem 2 (Veltman Quadratic Cancellation Criterion, Pure-SM Negativity,
    Barbieri-Giudice Tuning Floor, and Custodial `rho = 1` Protection):
    1. Exact cancellation equivalence: for every UV cutoff `Lambda_UV > 0`,
       `delta m_H^2 = 0 <-> C_Veltman = 0` and `delta m_H^2 < 0 <-> C_Veltman < 0`.
    2. Exact mass-form reduction `C_Veltman(SM) = (3 m_H^2 + 6 m_W^2 + 3 m_Z^2 - 12 m_t^2) / v^2`,
       strictly negative at physical PDG 2024 `(m_H, m_W, m_Z, m_t)` (`C_Veltman < -3 < 0`), so
       exact tree-scale Veltman cancellation via a real singlet requires `lambda_HS > 6`.
    3. Exact Barbieri-Giudice tuning floor `1 / (2 xi) <= Delta_BG(xi)` for all `xi in (0, 3/4]`,
       sharpening to `1 / xi <= Delta_BG(xi)` on `(0, 1/2]`, with unbounded divergence as `xi -> 0+`.
    4. Exact custodial `SO(4)` protection `rho = 1` for all `g_2 > 0, v > 0, g_Y : ℝ`. -/
theorem thm_dfc_higgs_veltman_custodial_tuning_floor :
    (∀ lamUV lamH g2 g1 yt lamHS : ℝ, 0 < lamUV →
      (dfcDeltaMH2 lamUV lamH g2 g1 yt lamHS = 0 ↔
        dfcVeltmanCoeff lamH g2 g1 yt lamHS = 0) ∧
      (dfcDeltaMH2 lamUV lamH g2 g1 yt lamHS < 0 ↔
        dfcVeltmanCoeff lamH g2 g1 yt lamHS < 0)) ∧
    ((∀ v mH mW mZ mt : ℝ, 0 < v → 0 ≤ mW → mW ≤ mZ →
      dfcVeltmanCoeff (mH ^ 2 / (2 * v ^ 2)) (2 * mW / v)
        (2 * Real.sqrt (mZ ^ 2 - mW ^ 2) / v) (Real.sqrt 2 * mt / v) 0 =
        (3 * mH ^ 2 + 6 * mW ^ 2 + 3 * mZ ^ 2 - 12 * mt ^ 2) / v ^ 2) ∧
      (3 * (12525 / 100 : ℝ) ^ 2 + 6 * (8037 / 100 : ℝ) ^ 2 +
        3 * (9119 / 100 : ℝ) ^ 2 - 12 * (1726 / 10 : ℝ) ^ 2 < -200000) ∧
      (dfcVeltmanCoeff (12628 / 100000) (64779 / 100000) (35830 / 100000) (9355 / 10000) 0 < -3) ∧
      (6 < -2 * dfcVeltmanCoeff (12628 / 100000) (64779 / 100000) (35830 / 100000) (9355 / 10000) 0)) ∧
    ((∀ xi : ℝ, 0 < xi → xi ≤ 3 / 4 → 1 / (2 * xi) ≤ dfcTuningBG xi) ∧
      (∀ xi : ℝ, 0 < xi → xi ≤ 1 / 2 → 1 / xi ≤ dfcTuningBG xi) ∧
      (∀ B : ℝ, ∃ xi : ℝ, 0 < xi ∧ xi ≤ 3 / 4 ∧ B < dfcTuningBG xi)) ∧
    (∀ g2 gY v : ℝ, 0 < g2 → 0 < v →
      dfcCustodialRho (g2 * v / 2) (Real.sqrt (g2 ^ 2 + gY ^ 2) * v / 2)
        (g2 / Real.sqrt (g2 ^ 2 + gY ^ 2)) = 1) := by
  refine ⟨?_, ⟨?_, by norm_num, by unfold dfcVeltmanCoeff; norm_num, by unfold dfcVeltmanCoeff; norm_num⟩,
    ⟨?_, ?_, ?_⟩, ?_⟩
  · intro lamUV lamH g2 g1 yt lamHS hUV
    have hPrefPos : 0 < lamUV ^ 2 / (16 * Real.pi ^ 2) :=
      div_pos (pow_pos hUV 2) (mul_pos (by norm_num) (pow_pos Real.pi_pos 2))
    refine ⟨?_, ?_⟩
    · unfold dfcDeltaMH2
      rw [mul_eq_zero]
      exact ⟨fun h => h.resolve_left (ne_of_gt hPrefPos), fun h => Or.inr h⟩
    · unfold dfcDeltaMH2
      constructor <;> intro h <;> nlinarith
  · intro v mH mW mZ mt hv hmW hmWZ
    have hvNe : v ≠ 0 := ne_of_gt hv
    have hDiffNN : 0 ≤ mZ ^ 2 - mW ^ 2 := by nlinarith
    have hSqDiff : Real.sqrt (mZ ^ 2 - mW ^ 2) ^ 2 = mZ ^ 2 - mW ^ 2 := Real.sq_sqrt hDiffNN
    have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    unfold dfcVeltmanCoeff
    simp only [div_pow, mul_pow, hSqDiff, hSq2]
    field_simp [hvNe]
    ring
  · intro xi hxi hle
    have hNe : xi ≠ 0 := ne_of_gt hxi
    unfold dfcTuningBG
    have hDiff : 2 * (1 - xi) / xi - 1 / (2 * xi) = (3 - 4 * xi) / (2 * xi) := by
      field_simp [hNe]
      ring
    have hNonneg : 0 ≤ (3 - 4 * xi) / (2 * xi) := div_nonneg (by linarith) (by linarith)
    linarith
  · intro xi hxi hle
    have hNe : xi ≠ 0 := ne_of_gt hxi
    unfold dfcTuningBG
    have hDiff : 2 * (1 - xi) / xi - 1 / xi = (1 - 2 * xi) / xi := by
      field_simp [hNe]
      ring
    have hNonneg : 0 ≤ (1 - 2 * xi) / xi := div_nonneg (by linarith) (le_of_lt hxi)
    linarith
  · intro B
    let K : ℝ := max B 0 + 3
    have hKPos : 0 < K := by
      have h0 : 0 ≤ max B 0 := le_max_right B 0
      linarith
    have hKNe : K ≠ 0 := ne_of_gt hKPos
    refine ⟨1 / K, by positivity, ?_, ?_⟩
    · have h0 : 0 ≤ max B 0 := le_max_right B 0
      rw [div_le_iff₀ hKPos]
      linarith
    · unfold dfcTuningBG
      have hSimp : 2 * (1 - 1 / K) / (1 / K) = 2 * K - 2 := by
        field_simp [hKNe]
      rw [hSimp]
      have hB : B ≤ max B 0 := le_max_left B 0
      have h0 : 0 ≤ max B 0 := le_max_right B 0
      linarith
  · intro g2 gY v hg2 hv
    have hSumPos : 0 < g2 ^ 2 + gY ^ 2 := by positivity
    have hSumNe : g2 ^ 2 + gY ^ 2 ≠ 0 := ne_of_gt hSumPos
    have hSq : Real.sqrt (g2 ^ 2 + gY ^ 2) ^ 2 = g2 ^ 2 + gY ^ 2 :=
      Real.sq_sqrt (le_of_lt hSumPos)
    have hg2Ne : g2 ≠ 0 := ne_of_gt hg2
    have hvNe : v ≠ 0 := ne_of_gt hv
    unfold dfcCustodialRho
    simp only [div_pow, mul_pow, hSq]
    field_simp [hg2Ne, hvNe, hSumNe]

/-! ## Section 3: `{3,4,3,4}` Geodesic Step, Koide `2/3` Invariant, GST Relation, and Discreteness Wall -/

/-- Exact `{3,4,3,4}` hyperbolic geodesic step parameter `r = 3 - 2 sqrt(2) = (sqrt(2) - 1)^2`. -/
noncomputable def dfcGeoStep : ℝ :=
  3 - 2 * Real.sqrt 2

/-- Koide mass ratio `Q(a, b, c) = (a^2 + b^2 + c^2) / (a + b + c)^2`. -/
noncomputable def dfcKoideQ (a b c : ℝ) : ℝ :=
  (a ^ 2 + b ^ 2 + c ^ 2) / (a + b + c) ^ 2

/-- `Z_3`-symmetric Brannen square-root mass spectrum
    `r_k(M, theta) = M (1 + sqrt(2) cos(theta + 2 pi k / 3))`. -/
noncomputable def dfcBrannenRoot (M theta : ℝ) (k : Fin 3) : ℝ :=
  M * (1 + Real.sqrt 2 * Real.cos (theta + 2 * Real.pi * (k.val : ℝ) / 3))

private theorem dfc_cos_two_pi_div_three : Real.cos (2 * Real.pi / 3) = -(1 / 2 : ℝ) := by
  have h1 : (2 * Real.pi / 3 : ℝ) = 2 * (Real.pi / 3) := by ring
  have hsq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  rw [h1, Real.cos_two_mul', Real.cos_pi_div_three, Real.sin_pi_div_three, div_pow, div_pow, hsq]
  norm_num

private theorem dfc_sin_two_pi_div_three : Real.sin (2 * Real.pi / 3) = Real.sqrt 3 / 2 := by
  have h1 : (2 * Real.pi / 3 : ℝ) = 2 * (Real.pi / 3) := by ring
  rw [h1, Real.sin_two_mul, Real.sin_pi_div_three, Real.cos_pi_div_three]
  ring

private theorem dfc_cos_four_pi_div_three : Real.cos (4 * Real.pi / 3) = -(1 / 2 : ℝ) := by
  have h1 : (4 * Real.pi / 3 : ℝ) = Real.pi / 3 + Real.pi := by ring
  rw [h1, Real.cos_add_pi, Real.cos_pi_div_three]

private theorem dfc_sin_four_pi_div_three : Real.sin (4 * Real.pi / 3) = -(Real.sqrt 3 / 2) := by
  have h1 : (4 * Real.pi / 3 : ℝ) = Real.pi / 3 + Real.pi := by ring
  rw [h1, Real.sin_add_pi, Real.sin_pi_div_three]

private theorem dfc_geo_step_bracket :
    (1714 / 10000 : ℝ) < dfcGeoStep ∧ dfcGeoStep < (1716 / 10000 : ℝ) := by
  have hLo : (14142 / 10000 : ℝ) < Real.sqrt 2 :=
    Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hHi : Real.sqrt 2 < (14143 / 10000 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  unfold dfcGeoStep
  exact ⟨by linarith, by linarith⟩

/-- Headline Theorem 3 (`{3,4,3,4}` Geodesic Step Bounds, Exact Koide `2/3` Invariant, Exact
    `2 x 2` GST Relation, and Algebraic Discreteness Quantization Wall):
    1. Exact algebraic identities `r = (sqrt(2) - 1)^2`, `(3 + 2 sqrt(2)) r = 1`, and rational
       enclosures `1 / 6 < r < 1 / 5` and `r^7 < 1 / 200000 < r^6`.
    2. Exact `Z_3`-symmetric Brannen-Koide identity `Q = 2 / 3` for ALL `M != 0` and ALL `theta : ℝ`.
    3. Exact `2 x 2` symmetric texture-zero Gatto-Sartori-Tonin diagonalization
       (`sin^2 theta_C = m_d / (m_d + m_s)`, `tan^2 theta_C = m_d / m_s`) bridged to
       `Vibe.Base.Spectral.gst_sym2_diag`.
    4. Explicit algebraic discreteness wall: `r^{k+1} / r^k = r` for all `k`, NO integer power
       `r^m` can enter ANY open inter-step interval `(r^{k+1}, r^k)`, and concretely `r^m != 1 / 2`
       for every `m : ℕ`. -/
theorem thm_dfc_discrete_flavor_geodesic_hierarchy_bound :
    (dfcGeoStep = (Real.sqrt 2 - 1) ^ 2 ∧
      (3 + 2 * Real.sqrt 2) * dfcGeoStep = 1 ∧
      (1 / 6 : ℝ) < dfcGeoStep ∧ dfcGeoStep < (1 / 5 : ℝ) ∧
      dfcGeoStep ^ 7 < (1 / 200000 : ℝ) ∧ (1 / 200000 : ℝ) < dfcGeoStep ^ 6) ∧
    (∀ M theta : ℝ, M ≠ 0 →
      dfcKoideQ (dfcBrannenRoot M theta 0) (dfcBrannenRoot M theta 1)
        (dfcBrannenRoot M theta 2) = (2 / 3 : ℝ)) ∧
    (∀ m_d m_s : ℝ, 0 < m_d → 0 < m_s →
      let b : ℝ := Real.sqrt (m_d * m_s)
      let c : ℝ := m_s - m_d
      let cosT : ℝ := Real.sqrt (m_s / (m_d + m_s))
      let sinT : ℝ := Real.sqrt (m_d / (m_d + m_s))
      let R : Matrix (Fin 2) (Fin 2) ℝ := !![cosT, sinT; -sinT, cosT]
      Rᵀ * R = 1 ∧
      Rᵀ * !![0, b; b, c] * R = !![-m_d, 0; 0, m_s] ∧
      sinT ^ 2 = m_d / (m_d + m_s) ∧
      (sinT / cosT) ^ 2 = m_d / m_s) ∧
    ((∀ k : ℕ, dfcGeoStep ^ (k + 1) / dfcGeoStep ^ k = dfcGeoStep) ∧
      (∀ (k : ℕ) (y : ℝ), dfcGeoStep ^ (k + 1) < y → y < dfcGeoStep ^ k →
        ∀ m : ℕ, dfcGeoStep ^ m ≠ y) ∧
      (¬ ∃ m : ℕ, dfcGeoStep ^ m = (1 / 2 : ℝ))) := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  rcases dfc_geo_step_bracket with ⟨hLo, hHi⟩
  have hStepPos : 0 < dfcGeoStep := by linarith
  have hStepLt1 : dfcGeoStep < 1 := by linarith
  have hWall : ∀ (k : ℕ) (y : ℝ), dfcGeoStep ^ (k + 1) < y → y < dfcGeoStep ^ k →
      ∀ m : ℕ, dfcGeoStep ^ m ≠ y := by
    intro k y hyLo hyHi m hEq
    rcases le_or_gt m k with hmk | hkm
    · have hGe : dfcGeoStep ^ k ≤ dfcGeoStep ^ m :=
        Vibe.Base.LA.pow_antitone_exp_real (le_of_lt hStepPos) (le_of_lt hStepLt1) hmk
      linarith
    · have hLe : dfcGeoStep ^ m ≤ dfcGeoStep ^ (k + 1) :=
        Vibe.Base.LA.pow_antitone_exp_real (le_of_lt hStepPos) (le_of_lt hStepLt1) (by omega)
      linarith
  refine ⟨⟨?_, ?_, by linarith, by linarith, ?_, ?_⟩, ?_, ?_, ⟨?_, hWall, ?_⟩⟩
  · unfold dfcGeoStep
    linear_combination -hSq2
  · unfold dfcGeoStep
    linear_combination -4 * hSq2
  · have hPow7 : dfcGeoStep ^ 7 < (1716 / 10000 : ℝ) ^ 7 :=
      Vibe.Base.LA.pow_lt_pow_of_lt_real (le_of_lt hStepPos) hHi (by decide)
    have hNum7 : (1716 / 10000 : ℝ) ^ 7 < (1 / 200000 : ℝ) := by norm_num
    exact lt_trans hPow7 hNum7
  · have hPow6 : (1714 / 10000 : ℝ) ^ 6 < dfcGeoStep ^ 6 :=
      Vibe.Base.LA.pow_lt_pow_of_lt_real (by norm_num) hLo (by decide)
    have hNum6 : (1 / 200000 : ℝ) < (1714 / 10000 : ℝ) ^ 6 := by norm_num
    exact lt_trans hNum6 hPow6
  · intro M theta hMNe
    have hc1 : Real.cos (theta + 2 * Real.pi / 3) =
        -(1 / 2 : ℝ) * Real.cos theta - (Real.sqrt 3 / 2) * Real.sin theta := by
      rw [Real.cos_add, dfc_cos_two_pi_div_three, dfc_sin_two_pi_div_three]
      ring
    have hc2 : Real.cos (theta + 4 * Real.pi / 3) =
        -(1 / 2 : ℝ) * Real.cos theta + (Real.sqrt 3 / 2) * Real.sin theta := by
      rw [Real.cos_add, dfc_cos_four_pi_div_three, dfc_sin_four_pi_div_three]
      ring
    have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hPyth : Real.cos theta ^ 2 + Real.sin theta ^ 2 = 1 := Real.cos_sq_add_sin_sq theta
    have hSumCos : Real.cos theta + Real.cos (theta + 2 * Real.pi / 3) +
        Real.cos (theta + 4 * Real.pi / 3) = 0 := by
      rw [hc1, hc2]
      ring
    have hSumCosSq : Real.cos theta ^ 2 + Real.cos (theta + 2 * Real.pi / 3) ^ 2 +
        Real.cos (theta + 4 * Real.pi / 3) ^ 2 = 3 / 2 := by
      rw [hc1, hc2]
      linear_combination (Real.sin theta ^ 2 / 2) * hSq3 + (3 / 2 : ℝ) * hPyth
    have hr0 : dfcBrannenRoot M theta 0 = M * (1 + Real.sqrt 2 * Real.cos theta) := by
      unfold dfcBrannenRoot
      have hArg : theta + 2 * Real.pi * ((0 : Fin 3).val : ℝ) / 3 = theta := by
        change theta + 2 * Real.pi * ((0 : ℕ) : ℝ) / 3 = theta
        simp
      rw [hArg]
    have hr1 : dfcBrannenRoot M theta 1 =
        M * (1 + Real.sqrt 2 * Real.cos (theta + 2 * Real.pi / 3)) := by
      unfold dfcBrannenRoot
      have hArg : theta + 2 * Real.pi * ((1 : Fin 3).val : ℝ) / 3 = theta + 2 * Real.pi / 3 := by
        change theta + 2 * Real.pi * ((1 : ℕ) : ℝ) / 3 = theta + 2 * Real.pi / 3
        push_cast
        ring
      rw [hArg]
    have hr2 : dfcBrannenRoot M theta 2 =
        M * (1 + Real.sqrt 2 * Real.cos (theta + 4 * Real.pi / 3)) := by
      unfold dfcBrannenRoot
      have hArg : theta + 2 * Real.pi * ((2 : Fin 3).val : ℝ) / 3 = theta + 4 * Real.pi / 3 := by
        change theta + 2 * Real.pi * ((2 : ℕ) : ℝ) / 3 = theta + 4 * Real.pi / 3
        push_cast
        ring
      rw [hArg]
    have hSum : dfcBrannenRoot M theta 0 + dfcBrannenRoot M theta 1 +
        dfcBrannenRoot M theta 2 = 3 * M := by
      rw [hr0, hr1, hr2]
      linear_combination M * Real.sqrt 2 * hSumCos
    have hSumSq : dfcBrannenRoot M theta 0 ^ 2 + dfcBrannenRoot M theta 1 ^ 2 +
        dfcBrannenRoot M theta 2 ^ 2 = 6 * M ^ 2 := by
      rw [hr0, hr1, hr2]
      linear_combination
        (2 * M ^ 2 * Real.sqrt 2) * hSumCos +
        (2 * M ^ 2) * hSumCosSq +
        (M ^ 2 * (Real.cos theta ^ 2 + Real.cos (theta + 2 * Real.pi / 3) ^ 2 +
          Real.cos (theta + 4 * Real.pi / 3) ^ 2)) * hSq2
    unfold dfcKoideQ
    rw [hSum, hSumSq]
    field_simp [hMNe]
    ring
  · intro m_d m_s hmd hms
    rcases Vibe.Base.Spectral.gst_sym2_diag m_d m_s hmd hms with
      ⟨hOrth, _, _, hDiag, hSin2, hTan2, _⟩
    exact ⟨hOrth, hDiag, hSin2, hTan2⟩
  · intro k
    have hPowNe : dfcGeoStep ^ k ≠ 0 := pow_ne_zero k (ne_of_gt hStepPos)
    rw [pow_succ, mul_div_cancel_left₀ _ hPowNe]
  · rintro ⟨m, hm⟩
    have hLo0 : dfcGeoStep ^ (0 + 1) < (1 / 2 : ℝ) := by
      simp only [zero_add, pow_one]
      linarith
    have hHi0 : (1 / 2 : ℝ) < dfcGeoStep ^ 0 := by
      simp only [pow_zero]
      norm_num
    exact hWall 0 (1 / 2) hLo0 hHi0 m hm

/-! ## Section 4: Chiral-Basis Invariance, `Z_18` Axion Quality, and `4 x 4` Nelson-Barr Protection -/

/-- Strong-CP observable `theta_bar = theta_0 + arg det M_u + arg det M_d`. -/
def dfcThetaBar (theta0 argMu argMd : ℝ) : ℝ :=
  theta0 + argMu + argMd

/-- Planck-suppressed `Z_n` Peccei-Quinn quality shift `(M_Pl^4 / l_QCD^4) * (f_a / M_Pl)^n`. -/
noncomputable def dfcAxionShift (fA mPl lQcd : ℝ) (n : ℕ) : ℝ :=
  (mPl ^ 4 / lQcd ^ 4) * (fA / mPl) ^ n

/-- General `4 x 4` complex lower-block-triangular Nelson-Barr mass matrix `[[A, 0], [B, D]]`. -/
noncomputable def dfcNbBlock4 (A : Matrix (Fin 3) (Fin 3) ℝ) (B : Fin 3 → ℂ) (D : ℝ) :
    Matrix (Fin 4) (Fin 4) ℂ :=
  !![(A 0 0 : ℂ), (A 0 1 : ℂ), (A 0 2 : ℂ), 0;
     (A 1 0 : ℂ), (A 1 1 : ℂ), (A 1 2 : ℂ), 0;
     (A 2 0 : ℂ), (A 2 1 : ℂ), (A 2 2 : ℂ), 0;
     B 0,         B 1,         B 2,         (D : ℂ)]

/-- Dine-Draper radiative Nelson-Barr strong-CP portal shift `delta theta = c_1 * lam_portal + c_2`
    combining the 1-loop Higgs-portal term `c_1 * lam_portal` and the 2-loop Yukawa floor `c_2`. -/
def dfcDineDraperTheta (c1 c2 lamPortal : ℝ) : ℝ :=
  c1 * lamPortal + c2

private theorem dfc_axion_env (fA mPl lQcd r C : ℝ) (n : ℕ)
    (hfA : 0 ≤ fA) (hmPl : 0 < mPl) (hlQcd : 0 < lQcd)
    (hr : fA / mPl ≤ r) (hC : mPl ^ 4 / lQcd ^ 4 ≤ C) :
    dfcAxionShift fA mPl lQcd n ≤ C * r ^ n := by
  unfold dfcAxionShift
  have hqNN : 0 ≤ fA / mPl := div_nonneg hfA (le_of_lt hmPl)
  have hPowLe : (fA / mPl) ^ n ≤ r ^ n := Vibe.Base.LA.pow_mono_base_real hqNN hr n
  have hPrefNN : 0 ≤ mPl ^ 4 / lQcd ^ 4 := by positivity
  exact mul_le_mul hC hPowLe (pow_nonneg hqNN n) (le_trans hPrefNN hC)

/-- Headline Theorem 4 (Chiral-Basis Invariance of `theta_bar`, `Z_18` Axion Quality Clearance,
    and `4 x 4` Nelson-Barr Real-Determinant Protection with Radiative Portal Bound):
    1. Exact chiral-rotation invariance of `theta_bar = theta_0 + arg det(M_u M_d)`, exact
       determinant multiplicativity `(M_u * M_d).det = M_u.det * M_d.det` in every dimension,
       and exact `3 x 3` chiral phase determinant law `det(e^{i alpha} M) = e^{3 i alpha} det M`.
    2. Exact `Z_n` exponential Planck suppression (`n1 < n2` implies strictly smaller shift,
       hence `Z_18 < Z_14`), strict physical clearance at `n = 18` (`< 10^{-46}` at `f_a = 10^{12}`
       and `< 10^{-64}` at `f_a = 10^{11}` GeV), contrasted with `Z_5` failure (`> 10^{40}`).
    3. Exact `4 x 4` Nelson-Barr real-determinant vanishing `(dfcNbBlock4 A B D).det = A.det * D`
       with zero imaginary part for ALL real `(A, D)` and arbitrary complex `B`, paired with the
       exact Dine-Draper radiative portal threshold equivalence. -/
theorem thm_dfc_strong_cp_z18_axion_and_nelson_barr_protection :
    ((∀ theta0 argMu argMd au ad : ℝ,
      dfcThetaBar (theta0 - au - ad) (argMu + au) (argMd + ad) =
        dfcThetaBar theta0 argMu argMd) ∧
      (∀ (n : ℕ) (Mu Md : Matrix (Fin n) (Fin n) ℂ), (Mu * Md).det = Mu.det * Md.det) ∧
      (∀ (alpha : ℝ) (M : Matrix (Fin 3) (Fin 3) ℂ),
        (Vibe.Base.RealAnalysis.phaseC alpha • M).det =
          Vibe.Base.RealAnalysis.phaseC (3 * alpha) * M.det)) ∧
    ((∀ fA mPl lQcd : ℝ, ∀ n1 n2 : ℕ, 0 < fA → fA < mPl → 0 < lQcd → n1 < n2 →
      dfcAxionShift fA mPl lQcd n2 < dfcAxionShift fA mPl lQcd n1) ∧
      (∀ fA mPl lQcd : ℝ, 0 < fA → fA < mPl → 0 < lQcd →
        dfcAxionShift fA mPl lQcd 18 < dfcAxionShift fA mPl lQcd 14) ∧
      (dfcAxionShift ((10 : ℝ) ^ 12) ((122089 : ℝ) * (10 : ℝ) ^ 14) (755 / 10000) 18 <
        (1 / (10 : ℝ) ^ 46)) ∧
      (dfcAxionShift ((10 : ℝ) ^ 11) ((122089 : ℝ) * (10 : ℝ) ^ 14) (755 / 10000) 18 <
        (1 / (10 : ℝ) ^ 64)) ∧
      ((10 : ℝ) ^ 40 <
        dfcAxionShift ((10 : ℝ) ^ 11) ((122089 : ℝ) * (10 : ℝ) ^ 14) (755 / 10000) 5)) ∧
    ((∀ (A : Matrix (Fin 3) (Fin 3) ℝ) (B : Fin 3 → ℂ) (D : ℝ),
      (dfcNbBlock4 A B D).det = ((A.det * D : ℝ) : ℂ) ∧
      ((dfcNbBlock4 A B D).det).im = 0) ∧
      (∀ c1 c2 thetaMax lamPortal : ℝ, 0 < c1 →
        (dfcDineDraperTheta c1 c2 lamPortal < thetaMax ↔ lamPortal < (thetaMax - c2) / c1))) := by
  have hMono : ∀ fA mPl lQcd : ℝ, ∀ n1 n2 : ℕ, 0 < fA → fA < mPl → 0 < lQcd → n1 < n2 →
      dfcAxionShift fA mPl lQcd n2 < dfcAxionShift fA mPl lQcd n1 := by
    intro fA mPl lQcd n1 n2 hfA hlt hlQcd hn
    have hmPlPos : 0 < mPl := lt_trans hfA hlt
    have hqPos : 0 < fA / mPl := div_pos hfA hmPlPos
    have hqLt1 : fA / mPl < 1 := (div_lt_one hmPlPos).mpr hlt
    have hPow := Vibe.Base.LA.pow_lt_pow_of_lt_one_real hqPos hqLt1 hn
    have hPrefPos : 0 < mPl ^ 4 / lQcd ^ 4 := by positivity
    unfold dfcAxionShift
    exact mul_lt_mul_of_pos_left hPow hPrefPos
  have hZ18Fa12 :
      dfcAxionShift ((10 : ℝ) ^ 12) ((122089 : ℝ) * (10 : ℝ) ^ 14) (755 / 10000) 18 <
        (1 / (10 : ℝ) ^ 46) := by
    have hEnv := dfc_axion_env ((10 : ℝ) ^ 12) ((122089 : ℝ) * (10 : ℝ) ^ 14) (755 / 10000)
      (82 / (10 : ℝ) ^ 9) ((7 : ℝ) * (10 : ℝ) ^ 80) 18
      (by norm_num) (by norm_num) (by norm_num) (by norm_num) (by norm_num)
    have hNum : ((7 : ℝ) * (10 : ℝ) ^ 80) * (82 / (10 : ℝ) ^ 9) ^ 18 < (1 / (10 : ℝ) ^ 46) := by
      norm_num
    exact lt_of_le_of_lt hEnv hNum
  have hZ18Fa11 :
      dfcAxionShift ((10 : ℝ) ^ 11) ((122089 : ℝ) * (10 : ℝ) ^ 14) (755 / 10000) 18 <
        (1 / (10 : ℝ) ^ 64) := by
    have hEnv := dfc_axion_env ((10 : ℝ) ^ 11) ((122089 : ℝ) * (10 : ℝ) ^ 14) (755 / 10000)
      (82 / (10 : ℝ) ^ 10) ((7 : ℝ) * (10 : ℝ) ^ 80) 18
      (by norm_num) (by norm_num) (by norm_num) (by norm_num) (by norm_num)
    have hNum : ((7 : ℝ) * (10 : ℝ) ^ 80) * (82 / (10 : ℝ) ^ 10) ^ 18 < (1 / (10 : ℝ) ^ 64) := by
      norm_num
    exact lt_of_le_of_lt hEnv hNum
  have hZ5Neg :
      (10 : ℝ) ^ 40 <
        dfcAxionShift ((10 : ℝ) ^ 11) ((122089 : ℝ) * (10 : ℝ) ^ 14) (755 / 10000) 5 := by
    unfold dfcAxionShift
    norm_num
  refine ⟨⟨fun _ _ _ _ _ => by unfold dfcThetaBar; ring, fun _ Mu Md => Matrix.det_mul Mu Md, ?_⟩,
    ⟨hMono, fun fA mPl lQcd hfA hlt hlQcd => hMono fA mPl lQcd 14 18 hfA hlt hlQcd (by decide),
      hZ18Fa12, hZ18Fa11, hZ5Neg⟩, ⟨?_, ?_⟩⟩
  · intro alpha M
    rw [Matrix.det_fin_three, Matrix.det_fin_three]
    simp only [Matrix.smul_apply, smul_eq_mul]
    have hPow3 : Vibe.Base.RealAnalysis.phaseC alpha ^ 3 =
        Vibe.Base.RealAnalysis.phaseC (3 * alpha) := by
      simpa only [Nat.cast_ofNat] using Vibe.Base.RealAnalysis.phaseC_pow alpha 3
    rw [← hPow3]
    ring
  · intro A B D
    have hDet : (dfcNbBlock4 A B D).det = ((A.det * D : ℝ) : ℂ) := by
      rw [Vibe.Base.LA.det_fin4_eq_sum, Matrix.det_fin_three A]
      simp [dfcNbBlock4]
      ring
    exact ⟨hDet, by rw [hDet, Complex.ofReal_im]⟩
  · intro c1 c2 thetaMax lamPortal hc1
    unfold dfcDineDraperTheta
    constructor
    · intro h
      rw [lt_div_iff₀ hc1]
      linarith
    · intro h
      rw [lt_div_iff₀ hc1] at h
      linarith

/-! ## Section 5: Type-I Seesaw Eigenvalue Product, IO `|m_bb|` Triangle Floor, and `sum m_nu` Bounds -/

/-- Exact `2 x 2` real symmetric Type-I seesaw neutrino mass matrix `[[0, m_D], [m_D, M_R]]`. -/
def dfcSeesawMat2 (mD mR : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![0,  mD;
     mD, mR]

/-- Light Type-I seesaw eigenvalue magnitude `m_light = (sqrt(M_R^2 + 4 m_D^2) - M_R) / 2`. -/
noncomputable def dfcSeesawLight (mD mR : ℝ) : ℝ :=
  (Real.sqrt (mR ^ 2 + 4 * mD ^ 2) - mR) / 2

/-- Heavy Type-I seesaw eigenvalue magnitude `m_heavy = (sqrt(M_R^2 + 4 m_D^2) + M_R) / 2`. -/
noncomputable def dfcSeesawHeavy (mD mR : ℝ) : ℝ :=
  (Real.sqrt (mR ^ 2 + 4 * mD ^ 2) + mR) / 2

/-- Complex neutrinoless double-beta decay amplitude
    `m_bb = m_1 c_13^2 c_12^2 + m_2 c_13^2 s_12^2 e^{i a_21} + m_3 s_13^2 e^{i a_31}`. -/
noncomputable def dfcMbbComplex (m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 : ℝ) : ℂ :=
  ((m1 * c13sq * c12sq : ℝ) : ℂ) +
  ((m2 * c13sq * s12sq : ℝ) : ℂ) * Vibe.Base.RealAnalysis.phaseC a21 +
  ((m3 * s13sq : ℝ) : ℂ) * Vibe.Base.RealAnalysis.phaseC a31

/-- Effective Majorana mass magnitude `|m_bb| = sqrt(normSq(m_bb))`. -/
noncomputable def dfcMbbAbs (m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 : ℝ) : ℝ :=
  Real.sqrt (Complex.normSq (dfcMbbComplex m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31))

/-- Sector-parameterized neutrinoless double-beta decay amplitude `kappa_Maj * m_bb`
    where `kappa_Maj = 0` encodes Dirac lepton-number conservation and `kappa_Maj = 1`
    encodes Majorana neutrinos. -/
noncomputable def dfcMbbSectorComplex
    (kappaMaj m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 : ℝ) : ℂ :=
  (kappaMaj : ℂ) * dfcMbbComplex m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31

/-- Sector-parameterized neutrinoless double-beta decay magnitude `|m_bb|` (`0` for Dirac
    at ALL nonzero masses `m_1, m_2, m_3`, and equal to `dfcMbbAbs` for Majorana). -/
noncomputable def dfcMbbSectorAbs
    (kappaMaj m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 : ℝ) : ℝ :=
  Real.sqrt (Complex.normSq (dfcMbbSectorComplex kappaMaj m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31))

/-- Normal Ordering neutrino mass sum `m_1 + sqrt(m_1^2 + dm21) + sqrt(m_1^2 + dm31)`. -/
noncomputable def dfcSumMnuNO (m1 dm21 dm31 : ℝ) : ℝ :=
  m1 + Real.sqrt (m1 ^ 2 + dm21) + Real.sqrt (m1 ^ 2 + dm31)

/-- Inverted Ordering neutrino mass sum `m_3 + sqrt(m_3^2 + (dm32 - dm21)) + sqrt(m_3^2 + dm32)`
    using exact NuFIT convention `m_2^2 = m_3^2 + |Delta m_{32}^2|` and
    `m_1^2 = m_2^2 - Delta m_{21}^2 = m_3^2 + (|Delta m_{32}^2| - Delta m_{21}^2)`. -/
noncomputable def dfcSumMnuIO (m3 dm32 dm21 : ℝ) : ℝ :=
  m3 + Real.sqrt (m3 ^ 2 + (dm32 - dm21)) + Real.sqrt (m3 ^ 2 + dm32)

private theorem dfc_sqrt_mono {a b : ℝ} (ha : 0 ≤ a) (hab : a ≤ b) :
    Real.sqrt a ≤ Real.sqrt b :=
  Vibe.Base.RealAnalysis.le_sqrt_of_sq_le (le_trans ha hab) (by rw [Real.sq_sqrt ha]; exact hab)

private theorem dfc_mbb_reverse_triangle (m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 : ℝ)
    (hm2 : 0 ≤ m2) (hm3 : 0 ≤ m3) (hs12 : 0 ≤ s12sq) (hc13 : 0 ≤ c13sq) (hs13 : 0 ≤ s13sq)
    (hDiffNN : 0 ≤ m1 * c13sq * c12sq - m2 * c13sq * s12sq - m3 * s13sq) :
    m1 * c13sq * c12sq - m2 * c13sq * s12sq - m3 * s13sq ≤
      dfcMbbAbs m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 := by
  let w : ℂ := dfcMbbComplex m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31
  have hRe : w.re = m1 * c13sq * c12sq + m2 * c13sq * s12sq * Real.cos a21 +
      m3 * s13sq * Real.cos a31 := by
    dsimp only [w]
    unfold dfcMbbComplex
    simp only [Complex.add_re, Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im,
      Vibe.Base.RealAnalysis.phaseC_re, Vibe.Base.RealAnalysis.phaseC_im]
    ring
  have hc21 : -1 ≤ Real.cos a21 := by
    nlinarith [Real.sin_sq_add_cos_sq a21, sq_nonneg (Real.sin a21)]
  have hc31 : -1 ≤ Real.cos a31 := by
    nlinarith [Real.sin_sq_add_cos_sq a31, sq_nonneg (Real.sin a31)]
  have hw2NN : 0 ≤ m2 * c13sq * s12sq := by positivity
  have hw3NN : 0 ≤ m3 * s13sq := by positivity
  have hReGe : m1 * c13sq * c12sq - m2 * c13sq * s12sq - m3 * s13sq ≤ w.re := by
    rw [hRe]
    nlinarith
  have hNormNN : 0 ≤ Complex.normSq w := by
    rw [Complex.normSq_apply]
    nlinarith [mul_self_nonneg w.re, mul_self_nonneg w.im]
  have hNormGe : (m1 * c13sq * c12sq - m2 * c13sq * s12sq - m3 * s13sq) ^ 2 ≤
      Complex.normSq w := by
    rw [Complex.normSq_apply]
    nlinarith [mul_self_nonneg w.im, hDiffNN, hReGe]
  exact Vibe.Base.RealAnalysis.le_sqrt_of_sq_le hNormNN hNormGe

/-- Headline Theorem 5 (Type-I Seesaw Product, Inverted-Ordering `|m_bb|` Majorana Floor,
    Dirac Vanishing Separation, and `sum m_nu` Cosmological Floors):
    1. Exact `2 x 2` Type-I seesaw: `det = -m_D^2`, `m_light * m_heavy = m_D^2`,
       `m_heavy - m_light = M_R`, and `0 < m_light < m_D^2 / M_R` for all `M_R > 0, m_D != 0`.
    2. Exact complex reverse-triangle-inequality lower bound on `|m_bb|` across ALL Majorana
       phases `(a_21, a_31)`, yielding BOTH the canonical TBM-benchmark bound
       `15 < sqrt(dm31) * (c_13^2 * (2/3 - 1/3))` for `c_13^2 >= 97/100, dm31 >= 2401` AND the
       full all-`m_3 >= 0` NuFIT 6.0 IO Majorana floor `17 < |m_bb|_IO` (`> 15 meV`).
    3. Exact Dirac separation `dfcMbbSectorAbs 0 m1 m2 m3 ... = 0` for ALL nonzero neutrino
       masses `(m_1, m_2, m_3)` vs Majorana reduction `dfcMbbSectorAbs 1 ... = dfcMbbAbs ...`.
    4. Exact `sum m_nu` lower floors (`NO >= sqrt(dm21) + sqrt(dm31) in (58, 59) meV`,
       `IO >= sqrt(dm32 - dm21) + sqrt(dm32) in (98, 99) meV > 72 meV` above DESI DR2). -/
theorem thm_dfc_neutrino_seesaw_and_inverted_majorana_floor :
    (∀ mD mR : ℝ, 0 < mR → mD ≠ 0 →
      (dfcSeesawMat2 mD mR).det = -(mD ^ 2) ∧
      dfcSeesawLight mD mR * dfcSeesawHeavy mD mR = mD ^ 2 ∧
      dfcSeesawHeavy mD mR - dfcSeesawLight mD mR = mR ∧
      0 < dfcSeesawLight mD mR ∧
      dfcSeesawLight mD mR < mD ^ 2 / mR) ∧
    ((∀ m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 : ℝ,
      0 ≤ m2 → 0 ≤ m3 → 0 ≤ s12sq → 0 ≤ c13sq → 0 ≤ s13sq →
      0 ≤ m1 * c13sq * c12sq - m2 * c13sq * s12sq - m3 * s13sq →
      m1 * c13sq * c12sq - m2 * c13sq * s12sq - m3 * s13sq ≤
        dfcMbbAbs m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31) ∧
      (∀ dm31 c13sq : ℝ, 2401 ≤ dm31 → (97 / 100 : ℝ) ≤ c13sq →
        (15 : ℝ) < Real.sqrt dm31 * (c13sq * ((2 / 3 : ℝ) - (1 / 3 : ℝ)))) ∧
      (∀ m3 a21 a31 : ℝ, 0 ≤ m3 →
        (17 : ℝ) < dfcMbbAbs (Real.sqrt (m3 ^ 2 + 2409)) (Real.sqrt (m3 ^ 2 + 2484)) m3
          (692 / 1000) (308 / 1000) (977 / 1000) (23 / 1000) a21 a31)) ∧
    ((∀ m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 : ℝ,
      dfcMbbSectorAbs 0 m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 = 0) ∧
      (∀ m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 : ℝ,
        dfcMbbSectorAbs 1 m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 =
          dfcMbbAbs m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31)) ∧
    ((∀ m1 dm21 dm31 : ℝ, 0 ≤ m1 → 0 < dm21 → 0 < dm31 →
      Real.sqrt dm21 + Real.sqrt dm31 ≤ dfcSumMnuNO m1 dm21 dm31) ∧
      (∀ m3 dm32 dm21 : ℝ, 0 ≤ m3 → 0 < dm21 → dm21 < dm32 →
        Real.sqrt (dm32 - dm21) + Real.sqrt dm32 ≤ dfcSumMnuIO m3 dm32 dm21) ∧
      ((58 : ℝ) < Real.sqrt (749 / 10) + Real.sqrt 2513 ∧
        Real.sqrt (749 / 10) + Real.sqrt 2513 < (59 : ℝ)) ∧
      ((72 : ℝ) < 98 ∧ (98 : ℝ) < Real.sqrt 2409 + Real.sqrt 2484 ∧
        Real.sqrt 2409 + Real.sqrt 2484 < (99 : ℝ))) := by
  refine ⟨?_, ⟨dfc_mbb_reverse_triangle, ?_, ?_⟩,
    ⟨fun _ _ _ _ _ _ _ _ _ => by simp [dfcMbbSectorAbs, dfcMbbSectorComplex],
      fun _ _ _ _ _ _ _ _ _ => by simp [dfcMbbSectorAbs, dfcMbbSectorComplex, dfcMbbAbs]⟩,
    ⟨?_, ?_, ?_, ?_⟩⟩
  · intro mD mR hmR hmD
    have hmD2 : 0 < mD ^ 2 := by
      rcases lt_or_gt_of_ne hmD with h | h <;> nlinarith
    have hDiscSq : Real.sqrt (mR ^ 2 + 4 * mD ^ 2) ^ 2 = mR ^ 2 + 4 * mD ^ 2 :=
      Real.sq_sqrt (by positivity)
    have hRtGt : mR < Real.sqrt (mR ^ 2 + 4 * mD ^ 2) :=
      Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by positivity) (by nlinarith)
    have hDet : (dfcSeesawMat2 mD mR).det = -(mD ^ 2) := by
      rw [Matrix.det_fin_two]
      simp [dfcSeesawMat2]
      ring
    have hProd : dfcSeesawLight mD mR * dfcSeesawHeavy mD mR = mD ^ 2 := by
      unfold dfcSeesawLight dfcSeesawHeavy
      linear_combination hDiscSq / 4
    have hDiff : dfcSeesawHeavy mD mR - dfcSeesawLight mD mR = mR := by
      unfold dfcSeesawHeavy dfcSeesawLight
      ring
    have hLightPos : 0 < dfcSeesawLight mD mR := by
      unfold dfcSeesawLight
      linarith
    have hHeavyGt : mR < dfcSeesawHeavy mD mR := by
      unfold dfcSeesawHeavy
      linarith
    have hLightLt : dfcSeesawLight mD mR < mD ^ 2 / mR := by
      rw [lt_div_iff₀ hmR]
      nlinarith
    exact ⟨hDet, hProd, hDiff, hLightPos, hLightLt⟩
  · intro dm31 c13sq hdm hc13
    have hRt : (49 : ℝ) ≤ Real.sqrt dm31 :=
      Vibe.Base.RealAnalysis.le_sqrt_of_sq_le (by linarith) (by linarith)
    nlinarith
  · intro m3 a21 a31 hm3
    let m1 : ℝ := Real.sqrt (m3 ^ 2 + 2409)
    let m2 : ℝ := Real.sqrt (m3 ^ 2 + 2484)
    have hm1Ge49 : (49 : ℝ) ≤ m1 :=
      Vibe.Base.RealAnalysis.le_sqrt_of_sq_le (by positivity) (by nlinarith)
    have hm3LeM1 : m3 ≤ m1 :=
      Vibe.Base.RealAnalysis.le_sqrt_of_sq_le (by positivity) (by nlinarith)
    have hm2NN : 0 ≤ m2 := Real.sqrt_nonneg _
    have hm1Sq : m1 ^ 2 = m3 ^ 2 + 2409 := Real.sq_sqrt (by positivity)
    have hm2Sq : m2 ^ 2 = m3 ^ 2 + 2484 := Real.sq_sqrt (by positivity)
    have hm2Le : m2 ≤ (1016 / 1000 : ℝ) * m1 := by
      have hSqLe : m2 ^ 2 ≤ ((1016 / 1000 : ℝ) * m1) ^ 2 := by
        rw [hm2Sq, mul_pow, hm1Sq]
        nlinarith [sq_nonneg m3]
      by_contra hNot
      have hLt : (1016 / 1000 : ℝ) * m1 < m2 := not_le.mp hNot
      nlinarith
    have hLinGt17 :
        (17 : ℝ) < m1 * (977 / 1000) * (692 / 1000) -
          m2 * (977 / 1000) * (308 / 1000) - m3 * (23 / 1000) := by
      nlinarith
    have hRev := dfc_mbb_reverse_triangle m1 m2 m3
      (692 / 1000) (308 / 1000) (977 / 1000) (23 / 1000) a21 a31
      hm2NN hm3 (by norm_num) (by norm_num) (by norm_num) (by linarith)
    exact lt_of_lt_of_le hLinGt17 hRev
  · intro m1 dm21 dm31 hm1 h21 h31
    unfold dfcSumMnuNO
    have h1 := dfc_sqrt_mono (le_of_lt h21) (by nlinarith : dm21 ≤ m1 ^ 2 + dm21)
    have h2 := dfc_sqrt_mono (le_of_lt h31) (by nlinarith : dm31 ≤ m1 ^ 2 + dm31)
    linarith
  · intro m3 dm32 dm21 hm3 h21 hlt
    unfold dfcSumMnuIO
    have hDiffNN : 0 ≤ dm32 - dm21 := by linarith
    have h32NN : 0 ≤ dm32 := by linarith
    have h1 := dfc_sqrt_mono hDiffNN (by nlinarith : dm32 - dm21 ≤ m3 ^ 2 + (dm32 - dm21))
    have h2 := dfc_sqrt_mono h32NN (by nlinarith : dm32 ≤ m3 ^ 2 + dm32)
    linarith
  · have h21Lo : (86 / 10 : ℝ) < Real.sqrt (749 / 10) :=
      Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
    have h21Hi : Real.sqrt (749 / 10) < (87 / 10 : ℝ) :=
      Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
    have h31Lo : (501 / 10 : ℝ) < Real.sqrt 2513 :=
      Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
    have h31Hi : Real.sqrt 2513 < (502 / 10 : ℝ) :=
      Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
    exact ⟨by linarith, by linarith⟩
  · have h1Lo : (49 : ℝ) < Real.sqrt 2409 :=
      Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
    have h1Hi : Real.sqrt 2409 < (491 / 10 : ℝ) :=
      Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
    have h2Lo : (498 / 10 : ℝ) < Real.sqrt 2484 :=
      Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
    have h2Hi : Real.sqrt 2484 < (499 / 10 : ℝ) :=
      Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
    exact ⟨by norm_num, by linarith, by linarith⟩

/-! ## Section 6: Epistemic Closure Boundary Separating Structural Derivations from Open UV Inputs -/

/-- Headline Theorem 6 (Epistemic Closure Boundary for Standard Model Parameter Origins):
    1. **Verified structural derivations (Tier A):** combines `Spin(10)` `sin^2 theta_W = 3/8`,
       exact `Z_3` Koide `Q = 2/3`, `Z_18` axion quality `< 10^{-46}` at `f_a = 10^{12} GeV`,
       all-phase IO Majorana floor `|m_bb| > 17 meV > 15 meV`, and the exact Veltman cancellation
       criterion `delta m_H^2 = 0 <-> C_Veltman = 0`.
    2. **Open continuous UV bare coupling (`alpha(0)`):** distinct bare `alpha_GUT^{-1}` values
       `a1 != a2` at fixed `t_UV` map injectively to distinct IR `alpha_em^{-1}(M_Z)` with exact
       slope `8 / 3`, leaving the bare UV coupling an open continuous input.
    3. **Open electroweak scale (`v = 246.22 GeV`):** any positive scale dilation `s > 0` acting on
       `(v, m_H, m_W, m_Z, m_t)` leaves all dimensionless SM couplings and `C_Veltman` strictly
       invariant while scaling `v` arbitrarily.
    4. **Open `O(1)` continuous Yukawa moduli:** every open geodesic gap `(r^{k+1}, r^k)` admits
       real mass ratios unreachable by pure integer powers `r^m`, yet realized uniquely by a
       continuous `O(1)` prefactor `c = y / r^k in (r, 1)`.
    5. **Open experimental neutrino ordering and Majorana nature:** NO (`sum m_nu in (58, 59) < 72`)
       vs IO (`sum m_nu > 98 > 72`) and Dirac (`|m_bb| = 0`) vs IO Majorana (`|m_bb| > 17 meV`)
       remain distinct algebraically viable branches awaiting JUNO, DUNE, LEGEND-1000, and Hyper-K. -/
theorem thm_dfc_sm_parameter_origin_honesty_boundary :
    (((∑ f : Fin 16, Vibe.Base.Spin10.weakT3 f ^ 2) /
        (∑ f : Fin 16, Vibe.Base.Spin10.chargeQ f ^ 2) = (3 / 8 : ℚ)) ∧
      (∀ M theta : ℝ, M ≠ 0 →
        dfcKoideQ (dfcBrannenRoot M theta 0) (dfcBrannenRoot M theta 1)
          (dfcBrannenRoot M theta 2) = (2 / 3 : ℝ)) ∧
      (dfcAxionShift ((10 : ℝ) ^ 12) ((122089 : ℝ) * (10 : ℝ) ^ 14) (755 / 10000) 18 <
        (1 / (10 : ℝ) ^ 46)) ∧
      (∀ m3 a21 a31 : ℝ, 0 ≤ m3 →
        (15 : ℝ) < dfcMbbAbs (Real.sqrt (m3 ^ 2 + 2409)) (Real.sqrt (m3 ^ 2 + 2484)) m3
          (692 / 1000) (308 / 1000) (977 / 1000) (23 / 1000) a21 a31) ∧
      (∀ lamUV lamH g2 g1 yt lamHS : ℝ, 0 < lamUV →
        (dfcDeltaMH2 lamUV lamH g2 g1 yt lamHS = 0 ↔
          dfcVeltmanCoeff lamH g2 g1 yt lamHS = 0))) ∧
    (∀ a1 a2 tUv : ℝ, a1 ≠ a2 →
      dfcAlphaEmDownFromGut a1 tUv ≠ dfcAlphaEmDownFromGut a2 tUv ∧
      dfcAlphaEmDownFromGut a2 tUv - dfcAlphaEmDownFromGut a1 tUv = (8 / 3 : ℝ) * (a2 - a1)) ∧
    (∀ s v mH mW mZ mt : ℝ, 0 < s → 0 < v →
      (3 * (s * mH) ^ 2 + 6 * (s * mW) ^ 2 + 3 * (s * mZ) ^ 2 - 12 * (s * mt) ^ 2) /
          (s * v) ^ 2 =
        (3 * mH ^ 2 + 6 * mW ^ 2 + 3 * mZ ^ 2 - 12 * mt ^ 2) / v ^ 2) ∧
    (∀ (k : ℕ) (y : ℝ), dfcGeoStep ^ (k + 1) < y → y < dfcGeoStep ^ k →
      (∀ m : ℕ, dfcGeoStep ^ m ≠ y) ∧
      (∃ c : ℝ, dfcGeoStep < c ∧ c < 1 ∧ c * dfcGeoStep ^ k = y)) ∧
    ((Real.sqrt (749 / 10) + Real.sqrt 2513 < (72 : ℝ)) ∧
      ((72 : ℝ) < Real.sqrt 2409 + Real.sqrt 2484) ∧
      (∀ m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 : ℝ,
        dfcMbbSectorAbs 0 m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 = 0)) := by
  rcases thm_dfc_d4_gauge_coupling_rg_sensitivity with ⟨_, ⟨hWein, _⟩, _, _⟩
  rcases thm_dfc_higgs_veltman_custodial_tuning_floor with ⟨hVelt, _, _, _⟩
  rcases thm_dfc_discrete_flavor_geodesic_hierarchy_bound with
    ⟨⟨_, _, hStepGt, _, _, _⟩, hKoide, _, ⟨_, hWall, _⟩⟩
  rcases thm_dfc_strong_cp_z18_axion_and_nelson_barr_protection with
    ⟨_, ⟨_, _, hZ18Fa12, _, _⟩, _⟩
  rcases thm_dfc_neutrino_seesaw_and_inverted_majorana_floor with
    ⟨_, ⟨_, _, hIo17⟩, ⟨hDirac0, _⟩, ⟨_, _, ⟨_, hNoLt59⟩, ⟨_, hIoGt98, _⟩⟩⟩
  have hStepPos : 0 < dfcGeoStep := by linarith
  refine ⟨⟨hWein, hKoide, hZ18Fa12, ?_, fun lamUV lamH g2 g1 yt lamHS hUV => (hVelt lamUV lamH g2 g1 yt lamHS hUV).1⟩,
    ?_, ?_, ?_, ⟨by linarith, by linarith, hDirac0⟩⟩
  · intro m3 a21 a31 hm3
    linarith [hIo17 m3 a21 a31 hm3]
  · intro a1 a2 tUv hne
    rw [dfc_alpha_em_down_closed, dfc_alpha_em_down_closed]
    refine ⟨?_, by ring⟩
    intro hEq
    exact hne (by linarith)
  · intro s v mH mW mZ mt hs hv
    have hsNe : s ≠ 0 := ne_of_gt hs
    have hvNe : v ≠ 0 := ne_of_gt hv
    field_simp [hsNe, hvNe]
  · intro k y hyLo hyHi
    refine ⟨hWall k y hyLo hyHi, ?_⟩
    have hPowPos : 0 < dfcGeoStep ^ k := pow_pos hStepPos k
    have hPowNe : dfcGeoStep ^ k ≠ 0 := ne_of_gt hPowPos
    refine ⟨y / dfcGeoStep ^ k, ?_, ?_, div_mul_cancel₀ y hPowNe⟩
    · rw [lt_div_iff₀ hPowPos]
      have hMul : dfcGeoStep * dfcGeoStep ^ k = dfcGeoStep ^ (k + 1) := by
        rw [pow_succ]
        ring
      linarith
    · exact (div_lt_one hPowPos).mpr hyHi

end DiscreteFlavorCouplingsAndStrongCP
end Vibe

end
