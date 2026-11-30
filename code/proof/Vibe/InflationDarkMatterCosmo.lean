module

public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.ZMod.Basic
public import Vibe.Frontier10CosmoDarkSector
public import Vibe.FrontierLorentzYMCC
public import Vibe.PlebanskiDarkFlux
public import Vibe.StandardModelMathlib

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phenomenological Starobinsky / Exponential-Plateau Inflation, Steinberg `ω_log` CMB Forecast, `ℤ₃ × 2T_R` Dark Matter & Past Hypothesis

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.StandardModelMathlib`,
`Vibe.PlebanskiDarkFlux`, `Vibe.FrontierLorentzYMCC`, and
`Vibe.Frontier10CosmoDarkSector` with six machine-checked headline theorems accompanying the
multi-core pure-Rust engine (`code/compute/frontiers/inflation-dm-cosmo-rust/`) and fail-closed
TypeScript verifier (`test/verify/inflation-dm-cosmo.ts`).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero unproved placeholders, zero custom
  postulates, zero kernel-bypass tactics, strictly within `{propext, Quot.sound, Classical.choice}`):**
  1. `Vibe.InflationDarkMatterCosmo.thm_idc_cusp_slow_roll_ns_and_r_bounds`:
     Exact Mathlib `HasDerivAt` first and second derivatives linking `idcPlateauV`, `idcPlateauV1`,
     and `idcPlateauV2` for the phenomenological Starobinsky / exponential-plateau potential
     `V(φ) = V₀ (1 - exp(-α φ))²`, exact `V₀`-independence and negative plateau curvature for
     `exp(-α φ) < 1/2`, exact leading-order Starobinsky bridge (`β² = (2/3) α_s²`), and exact
     `N_e ∈ [50, 60]` bounds placing `n_s = 1 - 2 / N_e ∈ [0.96, 0.967]` and
     `r = 12 / (α_s² N_e²) < 0.036` (clearing BICEP/Keck BK18 while remaining strictly above
     `3 σ_r` for LiteBIRD `σ_r = 0.001` at canonical Starobinsky `α_s = 1`).
  2. `Vibe.InflationDarkMatterCosmo.thm_idc_steinberg_cmb_fisher_amplitude_ceiling`:
     Bridges directly to `Vibe.Frontier10.thm_f10_omega_log_steinberg_bracket`
     (`2.162 < ω_log < 2.163`): proves exact primordial log-periodic modulation positivity
     `0 < 1 - |A_log| ≤ 1 + A_log cos(ω_log ln(k/k_*) + φ) ≤ 1 + |A_log|` for all `|A_log| < 1`
     (with null control `A_log = 0` yielding `1`), exact Fisher error scaling
     `σ(A_log) = 1 / √(F₀ N_modes)` with squared ratio `N₁ / N₂`, and strict sensitivity improvement
     expanding multipole count from Planck (`ℓ = 2..2500`, `6,254,997` modes) to CMB-S4
     (`ℓ = 2..4000`, `16,007,997` modes).
  3. `Vibe.InflationDarkMatterCosmo.thm_idc_z3_2tr_dark_matter_multiplet_stability`:
     Exact `ℤ₃^{DM} × 2T_R` dark-matter stability theorem: proves the `2T_R = SL(2, 3)` Burnside
     representation dimension sum `1² + 1² + 1² + 2² + 2² + 2² + 3² = 24 = |2T_R|` bridged to
     `Vibe.thm_ml_2tr_character_table_and_rank1_origin`, proves by structural induction on arbitrary
     finite Standard Model final-state lists that no `ℤ₃`-charged state (`q = 1, 2 ∈ ZMod 3`) can
     decay into any finite product of `ℤ₃`-neutral (`q = 0`) Standard Model states (while allowing
     `2 → 2` pair annihilation `1 + 2 = 0` and `3 → 2` cannibalization `1 + 1 + 1 = 0`), and
     bridges directly to `Vibe.thm_vq2_dark_sector_stability`.
  4. `Vibe.InflationDarkMatterCosmo.thm_idc_thermal_relic_lhc_lz_xlzd_window`:
     Exact s-channel narrow-width leptophobic `Z'` Breit-Wigner propagator positivity, resonance
     maximum at `s = M²`, exact resonance enhancement ratio `(M / Γ)²` over contact EFT, exact
     massive-phase-space narrow-width perturbativity `Γ / M < 0.15` (both massless `g_χ ≤ 1.5` and
     massive resonant `(1 - 4 m_DM² / M²)` axial window `g_χ ≤ 2.5, 4 m_DM² / M² ≥ 3/5`, covering
     all 8 viable benchmarks including XLZD `g_χ ≤ 2.4`), exact reduced-mass saturation and `M⁻⁴`
     mediator-mass scaling (`M₂ ≥ 2 M₁` yields `≥ 16×` SD suppression), non-vacuous inelastic
     evasion and XLZD discovery band `[σ_LZ / 20, σ_LZ)` existence, and universal Bullet Cluster
     compliance `σ / m < 10⁻¹² < 0.1 cm²/g` bridged to
     `Vibe.Frontier10.thm_f10_inelastic_dm_recoil_threshold` and
     `Vibe.Frontier10.thm_f10_thermal_freezeout_and_bullet_bound`.
  5. `Vibe.InflationDarkMatterCosmo.thm_idc_unimodular_lambda_and_past_entropy_arrow`:
     Exact covariant and mixed unimodular trace-free decoupling of arbitrary constant vacuum shifts
     `V_vac` bridged to `Vibe.Frontier.thm_f3_unimodular_24cell_ewsb_cc_decoupling`, exact
     Gibbons-Hawking horizon area & Bekenstein saturation identity
     `S_H(G, H) = A_H / (4 G) = 2 π (1 / H) (1 / (2 G H)) = π / (G H²)`, exact monotone horizon
     entropy growth `S_H(H(a₁)) < S_H(H(a₂))` whenever `H(a₁) > H(a₂) > 0`, and three-epoch
     inflation-to-radiation-to-de-Sitter monotonicity with `≥ 10¹¹⁰` entropy growth whenever
     `H_inf / H_dS ≥ 10⁵⁵`.
  6. `Vibe.InflationDarkMatterCosmo.thm_idc_tier_c_primordial_origin_boundary`:
     Formal honest Tier-C boundary proving explicit underdetermination witnesses for all four open
     primordial origins: (i) slow-roll shape invariance under `V₀ ↦ c V₀` (`c ≠ 1`) leaves the bare
     inflaton scale underdetermined, (ii) unimodular projection collapses genuinely distinct
     stress-energy tensors `T + Λ₁ • g ≠ T + Λ₂ • g`, leaving `Λ_int` underdetermined, (iii) any
     observational Fisher ceiling `A_ceil > 0` admits both `A_log = 0` and `A_log = A_ceil / 2 > 0`,
     (iv) late-time horizon monotonicity admits distinct inflationary initial scales
     `H_inf1 < H_inf2` with distinct initial entropies (Past Hypothesis open), and (v) thermal
     freeze-out scaling `(k C_fo, k ⟨σv⟩)` leaves microscopic couplings degenerate on a viable
     manifold rather than derived from bare `U`.

- **Tier B (Multi-Core Pure-Rust Numerical Integration & Observational Cross-Checks):**
  - Exact Klein-Gordon background ODE integration of phenomenological Starobinsky /
    exponential-plateau inflation, CMB multipole Fisher forecasts (`ℓ = 2..2500` Planck vs
    `ℓ = 2..4000` CMB-S4) with Bayesian phase marginalization, exact null control, and smooth
    spectral-running bias control, `ℤ₃ × 2T_R` singlet/doublet Lee-Weinberg Boltzmann freeze-out
    ODE scans against LHC Run-2, LZ-2024, XLZD, and Bullet Cluster bounds, and the 7-epoch cosmic
    entropy trajectory (`10¹² → 10⁸⁸ → 10¹²²`, with both instantaneous Hubble-sphere and present
    comoving-patch radiation entropies plus `~10¹⁰⁴` SMBH matter entropy dominance at `z = 0`) are
    computed deterministically in `inflation-dm-cosmo-rust` and audited fail-closed in
    `test/verify/inflation-dm-cosmo.ts`.

- **Tier C (Explicitly Open Boundary: Zero Overclaims):**
  - Deriving the bare inflaton potential `V(φ)`, the numerical value of `Λ_int`, the microscopic
    primordial oscillation amplitude `A_log` at `ω_log = 2.1623`, and the low-entropy Past
    Hypothesis initial condition directly from bare `U` on `{3,4,3,4}` remain open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace InflationDarkMatterCosmo

open Vibe.Frontier
open Vibe.Frontier10

/-! ## Elementary Constructive Helpers -/

private theorem idc_sqrt_pos {x : ℝ} (hx : 0 < x) : 0 < Real.sqrt x := by
  by_contra h
  have hLe : Real.sqrt x ≤ 0 := not_lt.mp h
  have h0 : 0 ≤ Real.sqrt x := Real.sqrt_nonneg x
  have hSq : (Real.sqrt x) ^ 2 = x := Real.sq_sqrt (le_of_lt hx)
  nlinarith

private theorem idc_sqrt_lt_sqrt {a b : ℝ} (ha : 0 ≤ a) (hab : a < b) :
    Real.sqrt a < Real.sqrt b := by
  by_contra h
  have hLe : Real.sqrt b ≤ Real.sqrt a := not_lt.mp h
  have h0b : 0 ≤ Real.sqrt b := Real.sqrt_nonneg b
  have hSqa : (Real.sqrt a) ^ 2 = a := Real.sq_sqrt ha
  have hSqb : (Real.sqrt b) ^ 2 = b := Real.sq_sqrt (le_of_lt (lt_of_le_of_lt ha hab))
  nlinarith


/-! ## Section 1: Phenomenological Exponential-Plateau / Starobinsky Slow-Roll Inflation -/

/-- Phenomenological exponential-plateau / Starobinsky inflaton potential
    `V(φ) = V₀ (1 - exp(-α φ))²`. -/
noncomputable def idcPlateauV (V0 α φ : ℝ) : ℝ :=
  V0 * (1 - Real.exp (-(α * φ))) ^ 2

/-- First derivative `V'(φ) = 2 V₀ α exp(-α φ) (1 - exp(-α φ))` of `idcPlateauV`. -/
noncomputable def idcPlateauV1 (V0 α φ : ℝ) : ℝ :=
  2 * V0 * α * Real.exp (-(α * φ)) * (1 - Real.exp (-(α * φ)))

/-- Second derivative `V''(φ) = 2 V₀ α² exp(-α φ) (2 exp(-α φ) - 1)` of `idcPlateauV`. -/
noncomputable def idcPlateauV2 (V0 α φ : ℝ) : ℝ :=
  2 * V0 * α ^ 2 * Real.exp (-(α * φ)) * (2 * Real.exp (-(α * φ)) - 1)

private theorem idc_plateau_derivs (V0 α φ : ℝ) :
    HasDerivAt (idcPlateauV V0 α) (idcPlateauV1 V0 α φ) φ ∧
      HasDerivAt (idcPlateauV1 V0 α) (idcPlateauV2 V0 α φ) φ := by
  have hLin : HasDerivAt (fun t : ℝ => -α * t) (-α * 1) φ :=
    (hasDerivAt_id φ).const_mul (-α)
  have hExp :
      HasDerivAt (fun t : ℝ => Real.exp (-α * t))
        (Real.exp (-α * φ) * (-α * 1)) φ :=
    hLin.exp
  have hOneSub :
      HasDerivAt (fun t : ℝ => 1 - Real.exp (-α * t))
        (0 - Real.exp (-α * φ) * (-α * 1)) φ :=
    (hasDerivAt_const φ (1 : ℝ)).sub hExp
  constructor
  · have hSqMul :
        HasDerivAt (fun t : ℝ => (1 - Real.exp (-α * t)) * (1 - Real.exp (-α * t)))
          ((0 - Real.exp (-α * φ) * (-α * 1)) * (1 - Real.exp (-α * φ)) +
            (1 - Real.exp (-α * φ)) *
              (0 - Real.exp (-α * φ) * (-α * 1))) φ :=
      hOneSub.mul hOneSub
    have hV := hSqMul.const_mul V0
    have hFnEq :
        (fun t : ℝ => V0 * ((1 - Real.exp (-α * t)) * (1 - Real.exp (-α * t)))) =
        idcPlateauV V0 α := by
      funext t
      unfold idcPlateauV
      have hArg : -(α * t) = -α * t := by ring
      rw [hArg]
      ring
    rw [hFnEq] at hV
    refine hV.congr_deriv ?_
    unfold idcPlateauV1
    have hArg : -(α * φ) = -α * φ := by ring
    rw [hArg]
    ring
  · have hProd :
        HasDerivAt
          (fun t : ℝ => Real.exp (-α * t) * (1 - Real.exp (-α * t)))
          ((Real.exp (-α * φ) * (-α * 1)) * (1 - Real.exp (-α * φ)) +
            Real.exp (-α * φ) *
              (0 - Real.exp (-α * φ) * (-α * 1))) φ :=
      hExp.mul hOneSub
    have hScaled := hProd.const_mul (2 * V0 * α)
    have hFnEq :
        (fun t : ℝ => 2 * V0 * α * (Real.exp (-α * t) * (1 - Real.exp (-α * t)))) =
        idcPlateauV1 V0 α := by
      funext t
      unfold idcPlateauV1
      have hArg : -(α * t) = -α * t := by ring
      rw [hArg]
      ring
    rw [hFnEq] at hScaled
    refine hScaled.congr_deriv ?_
    unfold idcPlateauV2
    have hArg : -(α * φ) = -α * φ := by ring
    rw [hArg]
    ring

/-- Exact first potential slow-roll parameter `ε_V(α, φ) = 2 α² e^{-2 α φ} / (1 - e^{-α φ})²`
    in reduced Planck units `M_Pl = 1`. -/
noncomputable def idcPlateauEps (α φ : ℝ) : ℝ :=
  (2 * α ^ 2 * Real.exp (-(α * φ)) ^ 2) / (1 - Real.exp (-(α * φ))) ^ 2

/-- Exact second potential slow-roll parameter
    `η_V(α, φ) = 2 α² e^{-α φ} (2 e^{-α φ} - 1) / (1 - e^{-α φ})²` in `M_Pl = 1` units. -/
noncomputable def idcPlateauEta (α φ : ℝ) : ℝ :=
  (2 * α ^ 2 * Real.exp (-(α * φ)) * (2 * Real.exp (-(α * φ)) - 1)) /
    (1 - Real.exp (-(α * φ))) ^ 2

/-- Leading-order plateau scalar spectral tilt `n_s(N_e) = 1 - 2 / N_e`. -/
noncomputable def idcSlowRollNsLead (N_e : ℝ) : ℝ :=
  1 - 2 / N_e

/-- Leading-order Starobinsky-normalized tensor-to-scalar ratio `r(α_s, N_e) = 12 / (α_s² N_e²)`,
    matching `V(φ) = V₀ (1 - exp(-α_s √(2/3) φ))²` (`α_s = 1` is canonical Starobinsky). -/
noncomputable def idcSlowRollRStarobinsky (α_s N_e : ℝ) : ℝ :=
  12 / (α_s ^ 2 * N_e ^ 2)

/-- Leading-order running of the scalar spectral tilt `α_s(N_e) = dn_s / d(ln k) = -2 / N_e²`. -/
noncomputable def idcSlowRollAlphaS (N_e : ℝ) : ℝ :=
  -(2 / N_e ^ 2)

/-- Headline 1 (Phenomenological Starobinsky / Exponential-Plateau Slow-Roll Bounds):
    1. **Exact Potential Positivity, Mathlib `HasDerivAt` Calculus & `V₀`-Independent Reduction:**
       For EVERY `V₀ > 0`, `α > 0`, and `φ > 0`, `0 < exp(-α φ) < 1`, `V(φ) > 0`,
       `f10SlowRollEps 1 V V' = idcPlateauEps α φ > 0`, `f10SlowRollEta 1 V V'' = idcPlateauEta α φ`,
       `exp(-α φ) < 1 / 2 → idcPlateauEta α φ < 0`, and Mathlib `HasDerivAt` directly certifies
       `dV/dφ = idcPlateauV1` and `dV'/dφ = idcPlateauV2`.
    2. **Exact Leading-Order Starobinsky Bridge (`β² = (2/3) α_s²`):** Setting
       `x = 1 / (2 β² N_e)` yields `16 (2 β² x²) = 12 / (α_s² N_e²)` and
       `1 + 2 (-2 β² x) = 1 - 2 / N_e` identically for all `β > 0, α_s > 0, N_e > 0`.
    3. **Planck 2018, BK18 & LiteBIRD Window (`N_e ∈ [50, 60]`):** For EVERY `N_e ∈ [50, 60]`:
       - `0.96 ≤ n_s(N_e) ≤ 0.967` and `-0.001 < α_s(N_e) < 0`,
       - For EVERY `α_s` with `α_s² ≥ 2/3` (covering canonical Starobinsky `α_s = 1` and bare
         `β = 1`), `0 < r(α_s, N_e) < 0.036` (clearing BICEP/Keck BK18),
       - At canonical Starobinsky `α_s = 1`, `0.003 < r(1, N_e) < 0.005` (`> 3 σ_r` for LiteBIRD
         `σ_r = 0.001`). -/
theorem thm_idc_cusp_slow_roll_ns_and_r_bounds :
    (∀ (V0 α φ : ℝ), 0 < V0 → 0 < α → 0 < φ →
      0 < Real.exp (-(α * φ)) ∧
      Real.exp (-(α * φ)) < 1 ∧
      0 < idcPlateauV V0 α φ ∧
      f10SlowRollEps 1 (idcPlateauV V0 α φ) (idcPlateauV1 V0 α φ) = idcPlateauEps α φ ∧
      f10SlowRollEta 1 (idcPlateauV V0 α φ) (idcPlateauV2 V0 α φ) = idcPlateauEta α φ ∧
      0 < idcPlateauEps α φ ∧
      (Real.exp (-(α * φ)) < (1 / 2 : ℝ) → idcPlateauEta α φ < 0) ∧
      HasDerivAt (idcPlateauV V0 α) (idcPlateauV1 V0 α φ) φ ∧
      HasDerivAt (idcPlateauV1 V0 α) (idcPlateauV2 V0 α φ) φ) ∧
    (∀ (β α_s N_e : ℝ), 0 < β → 0 < α_s → 0 < N_e → β ^ 2 = (2 / 3 : ℝ) * α_s ^ 2 →
      let x := 1 / (2 * β ^ 2 * N_e)
      16 * (2 * β ^ 2 * x ^ 2) = idcSlowRollRStarobinsky α_s N_e ∧
      1 + 2 * (-(2 * β ^ 2 * x)) = idcSlowRollNsLead N_e) ∧
    (∀ (N_e : ℝ), 50 ≤ N_e → N_e ≤ 60 →
      (96 / 100 : ℝ) ≤ idcSlowRollNsLead N_e ∧
      idcSlowRollNsLead N_e ≤ (967 / 1000 : ℝ) ∧
      idcSlowRollAlphaS N_e < 0 ∧
      -(1 / 1000 : ℝ) < idcSlowRollAlphaS N_e ∧
      (∀ (α_s : ℝ), (2 / 3 : ℝ) ≤ α_s ^ 2 →
        0 < idcSlowRollRStarobinsky α_s N_e ∧
        idcSlowRollRStarobinsky α_s N_e < (36 / 1000 : ℝ)) ∧
      (3 / 1000 : ℝ) < idcSlowRollRStarobinsky 1 N_e ∧
      idcSlowRollRStarobinsky 1 N_e < (5 / 1000 : ℝ)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro V0 α φ hV0 hα hφ
    have hExpPos : 0 < Real.exp (-(α * φ)) := Real.exp_pos _
    have hArgNeg : -(α * φ) < 0 := by nlinarith
    have hExpLt1 : Real.exp (-(α * φ)) < 1 := by
      rw [← Real.exp_zero]
      exact Real.exp_lt_exp.mpr hArgNeg
    have hOneSubPos : 0 < 1 - Real.exp (-(α * φ)) := by linarith
    have hOneSubNe : 1 - Real.exp (-(α * φ)) ≠ 0 := ne_of_gt hOneSubPos
    have hDenSqPos : 0 < (1 - Real.exp (-(α * φ))) ^ 2 := sq_pos_of_pos hOneSubPos
    have hDenSqNe : (1 - Real.exp (-(α * φ))) ^ 2 ≠ 0 := ne_of_gt hDenSqPos
    have hVPos : 0 < idcPlateauV V0 α φ := by
      unfold idcPlateauV
      exact mul_pos hV0 hDenSqPos
    have hVNe : V0 * (1 - Real.exp (-(α * φ))) ^ 2 ≠ 0 := ne_of_gt hVPos
    have hFrac1 : idcPlateauV1 V0 α φ / idcPlateauV V0 α φ =
        (2 * α * Real.exp (-(α * φ))) / (1 - Real.exp (-(α * φ))) := by
      unfold idcPlateauV1 idcPlateauV
      rw [div_eq_div_iff hVNe hOneSubNe]
      ring
    have hEpsEq :
        f10SlowRollEps 1 (idcPlateauV V0 α φ) (idcPlateauV1 V0 α φ) = idcPlateauEps α φ := by
      unfold f10SlowRollEps idcPlateauEps
      rw [hFrac1, div_pow]
      ring
    have hEtaEq :
        f10SlowRollEta 1 (idcPlateauV V0 α φ) (idcPlateauV2 V0 α φ) = idcPlateauEta α φ := by
      unfold f10SlowRollEta idcPlateauV idcPlateauV2 idcPlateauEta
      rw [one_pow, one_mul, div_eq_div_iff hVNe hDenSqNe]
      ring
    have hEpsPos : 0 < idcPlateauEps α φ := by
      unfold idcPlateauEps
      positivity
    have hEtaNeg : Real.exp (-(α * φ)) < (1 / 2 : ℝ) → idcPlateauEta α φ < 0 := by
      intro hHalf
      unfold idcPlateauEta
      have hNumNeg :
          2 * α ^ 2 * Real.exp (-(α * φ)) * (2 * Real.exp (-(α * φ)) - 1) < 0 := by
        have hFacPos : 0 < 2 * α ^ 2 * Real.exp (-(α * φ)) := by positivity
        have hSubNeg : 2 * Real.exp (-(α * φ)) - 1 < 0 := by linarith
        exact mul_neg_of_pos_of_neg hFacPos hSubNeg
      exact div_neg_of_neg_of_pos hNumNeg hDenSqPos
    have hDerivs := idc_plateau_derivs V0 α φ
    exact ⟨hExpPos, hExpLt1, hVPos, hEpsEq, hEtaEq, hEpsPos, hEtaNeg, hDerivs.1, hDerivs.2⟩
  · intro β α_s N_e hβ hα hN hRel
    dsimp only
    have hDenPos : 0 < 2 * β ^ 2 * N_e := by positivity
    have hDenNe : 2 * β ^ 2 * N_e ≠ 0 := ne_of_gt hDenPos
    have hαNe : α_s ≠ 0 := ne_of_gt hα
    have hNNe : N_e ≠ 0 := ne_of_gt hN
    constructor
    · unfold idcSlowRollRStarobinsky
      have hDenSqNe : (2 * β ^ 2 * N_e) ^ 2 ≠ 0 := pow_ne_zero 2 hDenNe
      have hRhsDenNe : α_s ^ 2 * N_e ^ 2 ≠ 0 :=
        mul_ne_zero (pow_ne_zero 2 hαNe) (pow_ne_zero 2 hNNe)
      have hLhsEq : 16 * (2 * β ^ 2 * (1 / (2 * β ^ 2 * N_e)) ^ 2) =
          (32 * β ^ 2) / (2 * β ^ 2 * N_e) ^ 2 := by
        rw [div_pow, one_pow]
        ring
      rw [hLhsEq, div_eq_div_iff hDenSqNe hRhsDenNe, hRel]
      ring
    · unfold idcSlowRollNsLead
      have hFrac : (4 * β ^ 2) / (2 * β ^ 2 * N_e) = 2 / N_e := by
        rw [div_eq_div_iff hDenNe hNNe]
        ring
      have hNeg : 2 * (-(2 * β ^ 2 * (1 / (2 * β ^ 2 * N_e)))) =
          -((4 * β ^ 2) / (2 * β ^ 2 * N_e)) := by ring
      rw [hNeg, hFrac]
      ring
  · intro N_e hNlo hNhi
    have hNPos : 0 < N_e := by linarith
    have hN2Pos : 0 < N_e ^ 2 := sq_pos_of_pos hNPos
    have hN2Lo : (2500 : ℝ) ≤ N_e ^ 2 := by nlinarith
    have hN2Hi : N_e ^ 2 ≤ (3600 : ℝ) := by nlinarith
    have hNsLo : (96 / 100 : ℝ) ≤ idcSlowRollNsLead N_e := by
      unfold idcSlowRollNsLead
      have hDivLe : 2 / N_e ≤ (4 / 100 : ℝ) := by
        rw [div_le_iff₀ hNPos]
        linarith
      linarith
    have hNsHi : idcSlowRollNsLead N_e ≤ (967 / 1000 : ℝ) := by
      unfold idcSlowRollNsLead
      have hDivGe : (33 / 1000 : ℝ) ≤ 2 / N_e := by
        rw [le_div_iff₀ hNPos]
        linarith
      linarith
    have hAlphaNeg : idcSlowRollAlphaS N_e < 0 := by
      unfold idcSlowRollAlphaS
      have hPos : 0 < 2 / N_e ^ 2 := div_pos (by norm_num) hN2Pos
      linarith
    have hAlphaGt : -(1 / 1000 : ℝ) < idcSlowRollAlphaS N_e := by
      unfold idcSlowRollAlphaS
      have hDivLt : 2 / N_e ^ 2 < (1 / 1000 : ℝ) := by
        rw [div_lt_iff₀ hN2Pos]
        linarith
      linarith
    have hRGen : ∀ (α_s : ℝ), (2 / 3 : ℝ) ≤ α_s ^ 2 →
        0 < idcSlowRollRStarobinsky α_s N_e ∧
        idcSlowRollRStarobinsky α_s N_e < (36 / 1000 : ℝ) := by
      intro α_s hα2
      have hDenPos : 0 < α_s ^ 2 * N_e ^ 2 := mul_pos (by linarith) hN2Pos
      have hDenGe : (5000 / 3 : ℝ) ≤ α_s ^ 2 * N_e ^ 2 := by nlinarith
      unfold idcSlowRollRStarobinsky
      refine ⟨div_pos (by norm_num) hDenPos, ?_⟩
      rw [div_lt_iff₀ hDenPos]
      linarith
    have hRLo1 : (3 / 1000 : ℝ) < idcSlowRollRStarobinsky 1 N_e := by
      unfold idcSlowRollRStarobinsky
      have hDenPos : 0 < (1 : ℝ) ^ 2 * N_e ^ 2 := by positivity
      rw [lt_div_iff₀ hDenPos]
      nlinarith
    have hRHi1 : idcSlowRollRStarobinsky 1 N_e < (5 / 1000 : ℝ) := by
      unfold idcSlowRollRStarobinsky
      have hDenPos : 0 < (1 : ℝ) ^ 2 * N_e ^ 2 := by positivity
      rw [div_lt_iff₀ hDenPos]
      nlinarith
    exact ⟨hNsLo, hNsHi, hAlphaNeg, hAlphaGt, hRGen, hRLo1, hRHi1⟩


/-! ## Section 2: Steinberg `ω_log` Primordial Power-Spectrum Positivity & CMB Fisher Scaling -/

/-- Primordial log-periodic modulation factor `1 + A_log cos(ω_log ln(k / k_*) + φ)`. -/
noncomputable def idcLogPeriodicMod (A_log ω_log k k_star φ : ℝ) : ℝ :=
  1 + A_log * Real.cos (ω_log * Real.log (k / k_star) + φ)

/-- Idealized CMB Fisher amplitude error `σ(A_log) = 1 / √(F₀ N_modes)` from per-mode Fisher
    information `F₀ > 0` and mode count `N_modes > 0`. -/
noncomputable def idcFisherSigma (F0 N_modes : ℝ) : ℝ :=
  1 / Real.sqrt (F0 * N_modes)

/-- Exact full-sky multipole mode count `∑_{ℓ = l_min}^{l_max} (2 ℓ + 1) = (l_max + 1)² - l_min²`. -/
def idcCmbModeCount (l_min l_max : ℕ) : ℕ :=
  (l_max + 1) ^ 2 - l_min ^ 2

/-- Headline 2 (Steinberg `ω_log` CMB Fisher Amplitude Ceiling):
    1. **Bridge to `Vibe.Frontier10.thm_f10_omega_log_steinberg_bracket`:** Certifies existence of
       the `{3,4,3,4}` Steinberg cubic root `λ_{3434} ∈ (18.2787, 18.2788)` with
       `2.162 < ω_log = 2π / ln λ_{3434} < 2.163`.
    2. **Exact Primordial Spectrum Positivity & Null Control:** For EVERY `|A_log| < 1` and ALL
       `ω_log, k, k_*, φ : ℝ`,
       `0 < 1 - |A_log| ≤ 1 + A_log cos(ω_log ln(k / k_*) + φ) ≤ 1 + |A_log|`,
       and at `A_log = 0` the modulation equals `1` identically.
    3. **Exact Fisher Scaling & Strict Multipole Sensitivity Improvement:** For ALL `F₀ > 0` and
       `0 < N₁ < N₂`, `0 < σ(F₀, N₂) < σ(F₀, N₁)`, `σ(F₀, N₁)² = 1 / (F₀ N₁)`, and
       `(σ(F₀, N₂) / σ(F₀, N₁))² = N₁ / N₂`.
    4. **Planck (`ℓ = 2..2500`) to CMB-S4 (`ℓ = 2..4000`) Mode Expansion:** Exact mode counts
       `6,254,997` vs `16,007,997` (`> 2.5×` raw mode gain and `> 2×` `f_sky × pol`-weighted gain)
       strictly tighten `σ(A_log)` for every `F₀ > 0`. -/
theorem thm_idc_steinberg_cmb_fisher_amplitude_ceiling :
    (∃ (lam : ℝ),
      (182787 / 10000 : ℝ) < lam ∧
      lam < (182788 / 10000 : ℝ) ∧
      f10SteinbergPoly lam = 0 ∧
      (2162 / 1000 : ℝ) < f10OmegaLog lam ∧
      f10OmegaLog lam < (2163 / 1000 : ℝ)) ∧
    (∀ (A_log ω_log k k_star φ : ℝ), |A_log| < 1 →
      0 < 1 - |A_log| ∧
      1 - |A_log| ≤ idcLogPeriodicMod A_log ω_log k k_star φ ∧
      idcLogPeriodicMod A_log ω_log k k_star φ ≤ 1 + |A_log| ∧
      0 < idcLogPeriodicMod A_log ω_log k k_star φ) ∧
    (∀ (ω_log k k_star φ : ℝ), idcLogPeriodicMod 0 ω_log k k_star φ = 1) ∧
    (∀ (F0 N1 N2 : ℝ), 0 < F0 → 0 < N1 → N1 < N2 →
      0 < idcFisherSigma F0 N2 ∧
      idcFisherSigma F0 N2 < idcFisherSigma F0 N1 ∧
      (idcFisherSigma F0 N1) ^ 2 = 1 / (F0 * N1) ∧
      (idcFisherSigma F0 N2 / idcFisherSigma F0 N1) ^ 2 = N1 / N2) ∧
    (idcCmbModeCount 2 2500 = 6254997 ∧
      idcCmbModeCount 2 4000 = 16007997 ∧
      2 * idcCmbModeCount 2 2500 < idcCmbModeCount 2 4000 ∧
      ∀ (F0 : ℝ), 0 < F0 →
        idcFisherSigma F0 (idcCmbModeCount 2 4000 : ℝ) <
          idcFisherSigma F0 (idcCmbModeCount 2 2500 : ℝ) ∧
        idcFisherSigma F0 ((40 / 100 : ℝ) * 2 * (idcCmbModeCount 2 4000 : ℝ)) <
          idcFisherSigma F0 ((70 / 100 : ℝ) * (135 / 100 : ℝ) * (idcCmbModeCount 2 2500 : ℝ))) := by
  have hFisher : ∀ (F0 N1 N2 : ℝ), 0 < F0 → 0 < N1 → N1 < N2 →
      0 < idcFisherSigma F0 N2 ∧
      idcFisherSigma F0 N2 < idcFisherSigma F0 N1 ∧
      (idcFisherSigma F0 N1) ^ 2 = 1 / (F0 * N1) ∧
      (idcFisherSigma F0 N2 / idcFisherSigma F0 N1) ^ 2 = N1 / N2 := by
    intro F0 N1 N2 hF0 hN1 hN12
    have hN2 : 0 < N2 := lt_trans hN1 hN12
    have hP1 : 0 < F0 * N1 := mul_pos hF0 hN1
    have hP2 : 0 < F0 * N2 := mul_pos hF0 hN2
    have hS1 : 0 < Real.sqrt (F0 * N1) := idc_sqrt_pos hP1
    have hS2 : 0 < Real.sqrt (F0 * N2) := idc_sqrt_pos hP2
    have hSlt : Real.sqrt (F0 * N1) < Real.sqrt (F0 * N2) :=
      idc_sqrt_lt_sqrt (le_of_lt hP1) (mul_lt_mul_of_pos_left hN12 hF0)
    have hPos2 : 0 < idcFisherSigma F0 N2 := by
      unfold idcFisherSigma
      exact div_pos one_pos hS2
    have hLt : idcFisherSigma F0 N2 < idcFisherSigma F0 N1 := by
      unfold idcFisherSigma
      rw [div_lt_div_iff₀ hS2 hS1]
      linarith
    have hSq1 : (idcFisherSigma F0 N1) ^ 2 = 1 / (F0 * N1) := by
      unfold idcFisherSigma
      rw [div_pow, one_pow, Real.sq_sqrt (le_of_lt hP1)]
    have hSqRatio : (idcFisherSigma F0 N2 / idcFisherSigma F0 N1) ^ 2 = N1 / N2 := by
      unfold idcFisherSigma
      rw [div_pow, div_pow, div_pow, one_pow,
        Real.sq_sqrt (le_of_lt hP1), Real.sq_sqrt (le_of_lt hP2)]
      have hN2Ne : N2 ≠ 0 := ne_of_gt hN2
      have hP1Ne : F0 * N1 ≠ 0 := ne_of_gt hP1
      have hP2Ne : F0 * N2 ≠ 0 := ne_of_gt hP2
      have hInvNe : (1 : ℝ) / (F0 * N1) ≠ 0 := div_ne_zero one_ne_zero hP1Ne
      rw [div_eq_iff hInvNe]
      have hRhs : N1 / N2 * (1 / (F0 * N1)) = N1 / (N2 * (F0 * N1)) := by ring
      rw [hRhs, div_eq_div_iff hP2Ne (mul_ne_zero hN2Ne hP1Ne)]
      ring
    exact ⟨hPos2, hLt, hSq1, hSqRatio⟩
  refine ⟨thm_f10_omega_log_steinberg_bracket.2.2.2, ?_, ?_, hFisher, ?_⟩
  · intro A_log ω_log k k_star φ hAbs
    unfold idcLogPeriodicMod
    have hCosLo : -1 ≤ Real.cos (ω_log * Real.log (k / k_star) + φ) := Real.neg_one_le_cos _
    have hCosHi : Real.cos (ω_log * Real.log (k / k_star) + φ) ≤ 1 := Real.cos_le_one _
    have hBounds :
        -|A_log| ≤ A_log * Real.cos (ω_log * Real.log (k / k_star) + φ) ∧
        A_log * Real.cos (ω_log * Real.log (k / k_star) + φ) ≤ |A_log| := by
      rcases le_total 0 A_log with hNonneg | hNonpos
      · rw [abs_of_nonneg hNonneg]
        constructor <;> nlinarith
      · rw [abs_of_nonpos hNonpos]
        constructor <;> nlinarith
    exact ⟨by linarith, by linarith, by linarith, by linarith⟩
  · intro ω_log k k_star φ
    unfold idcLogPeriodicMod
    ring
  · have hP : idcCmbModeCount 2 2500 = 6254997 := by unfold idcCmbModeCount; norm_num
    have hS : idcCmbModeCount 2 4000 = 16007997 := by unfold idcCmbModeCount; norm_num
    refine ⟨hP, hS, by rw [hP, hS]; norm_num, ?_⟩
    intro F0 hF0
    rw [hP, hS]
    refine ⟨(hFisher F0 (6254997 : ℝ) (16007997 : ℝ) hF0 (by norm_num) (by norm_num)).2.1, ?_⟩
    exact (hFisher F0 ((70 / 100 : ℝ) * (135 / 100 : ℝ) * (6254997 : ℝ))
      ((40 / 100 : ℝ) * 2 * (16007997 : ℝ)) hF0 (by norm_num) (by norm_num)).2.1


/-! ## Section 3: Exact `ℤ₃^{DM} × 2T_R` Dark-Matter Multiplet Stability -/

/-- Exact total `ℤ₃^{DM}` charge of an arbitrary finite list of final-state particles. -/
def idcSumZ3 : List (ZMod 3) → ZMod 3
  | [] => 0
  | q :: qs => q + idcSumZ3 qs

/-- Exact dimensions `(1, 1, 1, 3, 2, 2, 2)` of the seven irreducible representations
    `(1, 1', 1'', 3, 2, 2', 2'')` of the binary tetrahedral group `2T_R = SL(2, 3)`. -/
def idcIrrepDim2T : Fin 7 → ℕ :=
  ![1, 1, 1, 3, 2, 2, 2]

private theorem idc_sum_z3_zero_of_all_zero :
    ∀ (qs : List (ZMod 3)), (∀ q, q ∈ qs → q = 0) → idcSumZ3 qs = 0
  | [], _ => rfl
  | x :: xs, h => by
    have hx : x = 0 := h x (List.Mem.head xs)
    have hxs : idcSumZ3 xs = 0 :=
      idc_sum_z3_zero_of_all_zero xs (fun q hq => h q (List.Mem.tail x hq))
    simp [idcSumZ3, hx, hxs]

/-- Headline 3 (Exact `ℤ₃^{DM} × 2T_R` Dark-Matter Multiplet Stability):
    1. **Exact `2T_R = SL(2, 3)` Burnside Dimension Identity:**
       `1² + 1² + 1² + 2² + 2² + 2² + 3² = 24 = ∑ |C_c| = ∑ d_i² = |2T_R|`, bridged directly
       to `Vibe.thm_ml_2tr_character_table_and_rank1_origin`.
    2. **All-Order `ℤ₃^{DM}` Decay Selection Rule:** For EVERY finite list `sm_out : List (ZMod 3)`
       of `ℤ₃`-neutral Standard Model final states (`∀ q ∈ sm_out, q = 0`), `idcSumZ3 sm_out = 0`,
       so NO `ℤ₃`-charged state (`q_dm ≠ 0`, specifically `q_dm = 1` or `q_dm = 2` in `ZMod 3`)
       can decay into `sm_out` (`q_dm ≠ idcSumZ3 sm_out`).
    3. **Allowed Thermal Annihilation Channels:** Pair annihilation (`1 + 2 = 0`, `2 + 1 = 0`) and
       `3 → 2` self-annihilation (`1 + 1 + 1 = 0`, `2 + 2 + 2 = 0`) are charge-conserving.
    4. **Bridge to `Vibe.thm_vq2_dark_sector_stability`:** SM fermions `(1, 1)`, antifermions
       `(2, -1)`, bosons `(0, 0)`, and baryons `(0, 3)` have `darkChargeZ3 = 0`, while `V_{q=2}`
       dark states `(2, 1)` carry `darkChargeZ3 2 1 = 1 ≠ 0` with zero Dirac/Majorana mixing,
       exact `1'` 3-body stability, and `2 → 2` portal multiplicity `7`. -/
theorem thm_idc_z3_2tr_dark_matter_multiplet_stability :
    ((1 : ℕ) ^ 2 + 1 ^ 2 + 1 ^ 2 + 2 ^ 2 + 2 ^ 2 + 2 ^ 2 + 3 ^ 2 = 24 ∧
      (∑ i : Fin 7, (idcIrrepDim2T i) ^ 2) = 24 ∧
      (∑ c : Fin 7, mlClassSize2T c) = 24 ∧
      (∑ i : Fin 7, (mlChar2T i 0) ^ 2) = 24) ∧
    (∀ (sm_out : List (ZMod 3)), (∀ q, q ∈ sm_out → q = 0) → idcSumZ3 sm_out = 0) ∧
    (∀ (q_dm : ZMod 3), q_dm ≠ 0 →
      ∀ (sm_out : List (ZMod 3)), (∀ q, q ∈ sm_out → q = 0) → q_dm ≠ idcSumZ3 sm_out) ∧
    ((1 : ZMod 3) ≠ 0 ∧
      (2 : ZMod 3) ≠ 0 ∧
      (1 : ZMod 3) + 2 = 0 ∧
      (2 : ZMod 3) + 1 = 0 ∧
      (1 : ZMod 3) + 1 + 1 = 0 ∧
      (2 : ZMod 3) + 2 + 2 = 0) ∧
    ((darkChargeZ3 1 1 = 0 ∧
        darkChargeZ3 2 (-1) = 0 ∧
        darkChargeZ3 0 0 = 0 ∧
        darkChargeZ3 0 3 = 0 ∧
        darkChargeZ3 2 1 = 1) ∧
      (mlCharInner2T (fun c => star (mlChiV1 c) * mlChiV2 c) (mlChar2T 0) = 0 ∧
        mlCharInner2T (fun c => mlChiV1 c * mlChiV2 c) (mlChar2T 0) = 0 ∧
        mlCharInner2T
          (fun c => star (mlChar2T 1 c) * star (mlChiV1 c) * star (mlChiV1 c) * mlChiV1 c)
          (mlChar2T 0) = 0 ∧
        mlCharInner2T
          (fun c => star (mlChiV2 c) * mlChiV2 c * star (mlChiV1 c) * mlChiV1 c)
          (mlChar2T 0) = 7)) := by
  have h2T := thm_ml_2tr_character_table_and_rank1_origin.1
  have hStab := thm_vq2_dark_sector_stability
  refine ⟨⟨by norm_num, by decide, h2T.1, h2T.2⟩, idc_sum_z3_zero_of_all_zero, ?_, by decide, ?_⟩
  · intro q_dm hq sm_out hsm hEq
    rw [idc_sum_z3_zero_of_all_zero sm_out hsm] at hEq
    exact hq hEq
  · exact ⟨⟨hStab.1.1, hStab.1.2.1, hStab.1.2.2.1, hStab.1.2.2.2.1, hStab.1.2.2.2.2.1⟩,
      ⟨hStab.2.1, hStab.2.2.1, hStab.2.2.2.1, hStab.2.2.2.2.1⟩⟩


/-! ## Section 4: Narrow-Width Leptophobic `Z'` Breit-Wigner Window, LZ-2024, XLZD & Bullet Cluster -/

/-- Exact s-channel Breit-Wigner propagator modulus squared `((s - M²)² + M² Γ²)⁻¹`. -/
noncomputable def idcBreitWignerInv (s M Γ : ℝ) : ℝ :=
  1 / ((s - M ^ 2) ^ 2 + M ^ 2 * Γ ^ 2)

/-- Contact dim-6 EFT propagator modulus squared `M⁻⁴` (`s → 0, Γ → 0` limit). -/
noncomputable def idcContactInv (M : ℝ) : ℝ :=
  1 / M ^ 4

/-- Massless-limit upper bound on the leptophobic s-channel `Z'` decay width
    `Γ_max = (18 g_q² + n_fl g_χ²) M / (12 π)` (`6` quark flavors × `3` colors = `18`, `g_l = 0`). -/
noncomputable def idcLeptophobicWidth (M g_q g_chi n_fl : ℝ) : ℝ :=
  (18 * g_q ^ 2 + n_fl * g_chi ^ 2) * M / (12 * Real.pi)

/-- Massive-phase-space upper bound on the leptophobic axial s-channel `Z'` decay width
    `Γ_massive = (18 g_q² + n_fl g_χ² (1 - 4 m_DM² / M²)) M / (12 π)`. -/
noncomputable def idcLeptophobicMassiveWidth (M m_DM g_q g_chi n_fl : ℝ) : ℝ :=
  (18 * g_q ^ 2 + n_fl * g_chi ^ 2 * (1 - 4 * m_DM ^ 2 / M ^ 2)) * M / (12 * Real.pi)

/-- Exact axial dark-matter phase-space width upper bound
    `Γ_axial = (18 g_q² + n_fl g_χ² (1 - 4 m_DM² / M²) √(1 - 4 m_DM² / M²)) M / (12 π)`. -/
noncomputable def idcLeptophobicAxialWidth (M m_DM g_q g_chi n_fl : ℝ) : ℝ :=
  (18 * g_q ^ 2 +
      n_fl * g_chi ^ 2 * (1 - 4 * m_DM ^ 2 / M ^ 2) * Real.sqrt (1 - 4 * m_DM ^ 2 / M ^ 2)) *
    M / (12 * Real.pi)

/-- Spin-dependent elastic direct-detection cross-section scaling
    `σ_SD(C_SD, m_n, m_DM, c_A, M) = C_SD (m_n m_DM / (m_n + m_DM))² (c_A / M²)²`. -/
noncomputable def idcSigmaSdScaling (C_SD m_n m_DM c_A M : ℝ) : ℝ :=
  C_SD * (m_n * m_DM / (m_n + m_DM)) ^ 2 * (c_A / M ^ 2) ^ 2

/-- Positive s-channel annihilation cross-section kernel `C_kin (g_χ g_q)² / ((s - M²)² + M² Γ²)`. -/
noncomputable def idcSChannelCrossSection (C_kin g_chi g_q s M Γ : ℝ) : ℝ :=
  C_kin * (g_chi * g_q) ^ 2 * idcBreitWignerInv s M Γ

/-- Headline 4 (Thermal Relic, Narrow-Width Leptophobic `Z'`, LZ-2024, XLZD & Bullet Window):
    1. **Exact Breit-Wigner Positivity & Resonance Enhancement:** For ALL `M > 0, Γ > 0, s : ℝ`:
       - `0 < idcBreitWignerInv s M Γ ≤ idcBreitWignerInv (M²) M Γ = 1 / (M² Γ²)`,
       - For any `C_kin > 0, g_χ ≠ 0, g_q ≠ 0`: `0 < idcSChannelCrossSection C_kin g_χ g_q s M Γ`,
       - Whenever `Γ < M`: `idcContactInv M < idcBreitWignerInv (M²) M Γ` with exact enhancement
         ratio `idcBreitWignerInv (M²) M Γ / idcContactInv M = (M / Γ)²` (giving `≥ 100×` at
         `Γ / M ≤ 1 / 10`).
    2. **Exact Massive-Phase-Space Narrow-Width Perturbativity of the Leptophobic Window:**
       For ALL `M > 0, 0 ≤ m_DM, 2 m_DM ≤ M, 0 ≤ g_q ≤ 0.18, 0 ≤ g_χ, 0 ≤ n_fl ≤ 2`:
       - `idcLeptophobicAxialWidth ≤ idcLeptophobicMassiveWidth ≤ idcLeptophobicWidth`,
       - In the unconstrained massless-DM regime `g_χ ≤ 1.5`: `idcLeptophobicWidth / M < 0.15`,
       - In the resonant axial regime `g_χ ≤ 2.5` and `4 m_DM² / M² ≥ 3/5` (covering all 8 viable
         benchmarks including XLZD `g_χ ≤ 2.4`): both `idcLeptophobicMassiveWidth / M < 0.15` and
         `idcLeptophobicAxialWidth / M < 0.15`.
    3. **Direct-Detection Reduced-Mass Saturation, `M⁻⁴` Scaling & Inelastic XLZD Band:**
       - For ALL `C_SD, m_n, m_DM, M₁, M₂ > 0` and `c_A ≠ 0`: `0 < μ_n < m_n`,
         `0 < σ_SD(M₁) < C_SD m_n² (c_A / M₁²)²`, exact scaling
         `σ_SD(M₂) / σ_SD(M₁) = (M₁ / M₂)⁴`, and `2 M₁ ≤ M₂ → 16 σ_SD(M₂) ≤ σ_SD(M₁)`.
       - For ANY LZ-2024-excluded elastic rate `0 < σ_LZ ≤ σ_el`: zero recoil `η = 0` clears
         LZ-2024 unconditionally, there exists a non-empty XLZD suppression witness `η ∈ (0, 1)`
         placing `η σ_el ∈ [σ_LZ / 20, σ_LZ)`, and every `η ∈ [σ_LZ / (20 σ_el), σ_LZ / σ_el)`
         satisfies `η < 1` and `σ_LZ / 20 ≤ η σ_el < σ_LZ`.
    4. **Universal Xe-131 Kinematic Exclusion & Bullet Cluster Compliance:** Bridges directly to
       `Vibe.Frontier10.thm_f10_inelastic_dm_recoil_threshold` (`δm = 500 keV` forbids Xe-131
       recoil for ALL `m_DM > 0`) and `Vibe.Frontier10.thm_f10_thermal_freezeout_and_bullet_bound`
       (`σ / m < 10⁻¹² < 0.1 cm²/g` across `0 < c_A ≤ 1, 0 < m_DM ≤ 2000 GeV, Λ ≥ 800 GeV`). -/
theorem thm_idc_thermal_relic_lhc_lz_xlzd_window :
    (∀ (s M Γ : ℝ), 0 < M → 0 < Γ →
      0 < idcBreitWignerInv s M Γ ∧
      idcBreitWignerInv (M ^ 2) M Γ = 1 / (M ^ 2 * Γ ^ 2) ∧
      idcBreitWignerInv s M Γ ≤ idcBreitWignerInv (M ^ 2) M Γ ∧
      (∀ (C_kin g_chi g_q : ℝ), 0 < C_kin → g_chi ≠ 0 → g_q ≠ 0 →
        0 < idcSChannelCrossSection C_kin g_chi g_q s M Γ) ∧
      (Γ < M →
        idcContactInv M < idcBreitWignerInv (M ^ 2) M Γ ∧
        idcBreitWignerInv (M ^ 2) M Γ / idcContactInv M = (M / Γ) ^ 2)) ∧
    (∀ (M m_DM g_q g_chi n_fl : ℝ), 0 < M → 0 ≤ m_DM → 2 * m_DM ≤ M →
      0 ≤ g_q → g_q ≤ (18 / 100 : ℝ) →
      0 ≤ g_chi → 0 ≤ n_fl → n_fl ≤ 2 →
      idcLeptophobicAxialWidth M m_DM g_q g_chi n_fl ≤
        idcLeptophobicMassiveWidth M m_DM g_q g_chi n_fl ∧
      idcLeptophobicMassiveWidth M m_DM g_q g_chi n_fl ≤
        idcLeptophobicWidth M g_q g_chi n_fl ∧
      (g_chi ≤ (15 / 10 : ℝ) → idcLeptophobicWidth M g_q g_chi n_fl / M < (15 / 100 : ℝ)) ∧
      (g_chi ≤ (25 / 10 : ℝ) → (3 / 5 : ℝ) ≤ 4 * m_DM ^ 2 / M ^ 2 →
        idcLeptophobicMassiveWidth M m_DM g_q g_chi n_fl / M < (15 / 100 : ℝ) ∧
        idcLeptophobicAxialWidth M m_DM g_q g_chi n_fl / M < (15 / 100 : ℝ))) ∧
    ((∀ (C_SD m_n m_DM c_A M1 M2 : ℝ),
        0 < C_SD → 0 < m_n → 0 < m_DM → c_A ≠ 0 → 0 < M1 → 0 < M2 →
        0 < m_n * m_DM / (m_n + m_DM) ∧
        m_n * m_DM / (m_n + m_DM) < m_n ∧
        0 < idcSigmaSdScaling C_SD m_n m_DM c_A M1 ∧
        idcSigmaSdScaling C_SD m_n m_DM c_A M1 < C_SD * m_n ^ 2 * (c_A / M1 ^ 2) ^ 2 ∧
        idcSigmaSdScaling C_SD m_n m_DM c_A M2 / idcSigmaSdScaling C_SD m_n m_DM c_A M1 =
          (M1 / M2) ^ 4 ∧
        (2 * M1 ≤ M2 →
          16 * idcSigmaSdScaling C_SD m_n m_DM c_A M2 ≤
            idcSigmaSdScaling C_SD m_n m_DM c_A M1)) ∧
      (∀ (σ_el σ_LZ : ℝ), 0 < σ_LZ → σ_LZ ≤ σ_el →
        (0 : ℝ) * σ_el < σ_LZ ∧
        (∃ η : ℝ, 0 < η ∧ η < 1 ∧ σ_LZ / 20 ≤ η * σ_el ∧ η * σ_el < σ_LZ) ∧
        (∀ η : ℝ, σ_LZ / (20 * σ_el) ≤ η → η < σ_LZ / σ_el →
          η < 1 ∧ σ_LZ / 20 ≤ η * σ_el ∧ η * σ_el < σ_LZ))) ∧
    (∀ (m_DM E_R : ℝ), 0 < m_DM → 0 < E_R →
      let μ := m_DM * (122 : ℝ) / (m_DM + 122)
      let v_max := (26 : ℝ) / 10000
      let δm := (5 : ℝ) / 10000
      f10RecoilThreshold μ v_max < δm ∧
      v_max < Real.sqrt (f10InelasticVMinSq 122 μ E_R δm)) ∧
    (∀ (c_A m_DM Λ : ℝ), 0 < c_A → c_A ≤ 1 → 0 < m_DM → m_DM ≤ 2000 → 800 ≤ Λ →
      f10SelfScatterOverMass c_A m_DM Λ (2 / (10 : ℝ) ^ 5) < 1 / (10 : ℝ) ^ 12 ∧
      f10SelfScatterOverMass c_A m_DM Λ (2 / (10 : ℝ) ^ 5) < (1 / 10 : ℝ)) := by
  refine ⟨?_, ?_, ?_, thm_f10_inelastic_dm_recoil_threshold.2.2.2,
    thm_f10_thermal_freezeout_and_bullet_bound.2.2.2⟩
  · intro s M Γ hM hΓ
    have hPeakDen : 0 < M ^ 2 * Γ ^ 2 := by positivity
    have hSqNonneg : 0 ≤ (s - M ^ 2) ^ 2 := sq_nonneg _
    have hDenS : 0 < (s - M ^ 2) ^ 2 + M ^ 2 * Γ ^ 2 := by linarith
    have hBwPos : 0 < idcBreitWignerInv s M Γ := by
      unfold idcBreitWignerInv
      exact div_pos one_pos hDenS
    have hPeakEq : idcBreitWignerInv (M ^ 2) M Γ = 1 / (M ^ 2 * Γ ^ 2) := by
      unfold idcBreitWignerInv
      have hZ : (M ^ 2 - M ^ 2) ^ 2 + M ^ 2 * Γ ^ 2 = M ^ 2 * Γ ^ 2 := by ring
      rw [hZ]
    have hLePeak : idcBreitWignerInv s M Γ ≤ idcBreitWignerInv (M ^ 2) M Γ := by
      rw [hPeakEq]
      unfold idcBreitWignerInv
      rw [div_le_div_iff₀ hDenS hPeakDen]
      linarith
    have hXsecPos : ∀ (C_kin g_chi g_q : ℝ), 0 < C_kin → g_chi ≠ 0 → g_q ≠ 0 →
        0 < idcSChannelCrossSection C_kin g_chi g_q s M Γ := by
      intro C_kin g_chi g_q hC hgc hgq
      unfold idcSChannelCrossSection
      have hProdSq : 0 < (g_chi * g_q) ^ 2 := sq_pos_of_ne_zero (mul_ne_zero hgc hgq)
      exact mul_pos (mul_pos hC hProdSq) hBwPos
    have hResEnh : Γ < M →
        idcContactInv M < idcBreitWignerInv (M ^ 2) M Γ ∧
        idcBreitWignerInv (M ^ 2) M Γ / idcContactInv M = (M / Γ) ^ 2 := by
      intro hΓltM
      rw [hPeakEq]
      unfold idcContactInv
      have hM4Pos : 0 < M ^ 4 := by positivity
      have hMNe : M ≠ 0 := ne_of_gt hM
      have hΓNe : Γ ≠ 0 := ne_of_gt hΓ
      have hLt : 1 / M ^ 4 < 1 / (M ^ 2 * Γ ^ 2) := by
        rw [div_lt_div_iff₀ hM4Pos hPeakDen]
        have hΓ2LtM2 : Γ ^ 2 < M ^ 2 := by nlinarith
        have hM2Pos : 0 < M ^ 2 := sq_pos_of_pos hM
        have hMul : M ^ 2 * Γ ^ 2 < M ^ 2 * M ^ 2 := mul_lt_mul_of_pos_left hΓ2LtM2 hM2Pos
        have hM4Eq : M ^ 2 * M ^ 2 = M ^ 4 := by ring
        linarith
      have hRatio : (1 / (M ^ 2 * Γ ^ 2)) / (1 / M ^ 4) = (M / Γ) ^ 2 := by
        have hM4Ne : M ^ 4 ≠ 0 := pow_ne_zero 4 hMNe
        have hPeakNe : M ^ 2 * Γ ^ 2 ≠ 0 := ne_of_gt hPeakDen
        have hInvM4Ne : (1 : ℝ) / M ^ 4 ≠ 0 := div_ne_zero one_ne_zero hM4Ne
        have hΓ2Ne : Γ ^ 2 ≠ 0 := pow_ne_zero 2 hΓNe
        rw [div_pow, div_eq_iff hInvM4Ne]
        have hRhs : M ^ 2 / Γ ^ 2 * (1 / M ^ 4) = M ^ 2 / (Γ ^ 2 * M ^ 4) := by ring
        rw [hRhs, div_eq_div_iff hPeakNe (mul_ne_zero hΓ2Ne hM4Ne)]
        ring
      exact ⟨hLt, hRatio⟩
    exact ⟨hBwPos, hPeakEq, hLePeak, hXsecPos, hResEnh⟩
  · intro M m_DM g_q g_chi n_fl hM hm0 h2m hgq0 hgq1 hgc0 hn0 hn1
    have hPiLo : (3141592 / 1000000 : ℝ) < Real.pi :=
      lt_of_le_of_lt (by norm_num) Real.pi_gt_d6
    have h12PiPos : 0 < 12 * Real.pi := by linarith
    have h12PiNe : 12 * Real.pi ≠ 0 := ne_of_gt h12PiPos
    have hMNe : M ≠ 0 := ne_of_gt hM
    have hM2Pos : 0 < M ^ 2 := sq_pos_of_pos hM
    have hrNonneg : 0 ≤ 4 * m_DM ^ 2 / M ^ 2 := by positivity
    have hrLe1 : 4 * m_DM ^ 2 / M ^ 2 ≤ 1 := by
      rw [div_le_one hM2Pos]
      nlinarith
    have hOneSubNonneg : 0 ≤ 1 - 4 * m_DM ^ 2 / M ^ 2 := by linarith
    have hOneSubLe1 : 1 - 4 * m_DM ^ 2 / M ^ 2 ≤ 1 := by linarith
    have hSqrtLe1 : Real.sqrt (1 - 4 * m_DM ^ 2 / M ^ 2) ≤ 1 := by
      by_contra h
      have hGt : 1 < Real.sqrt (1 - 4 * m_DM ^ 2 / M ^ 2) := not_le.mp h
      have hSq : (Real.sqrt (1 - 4 * m_DM ^ 2 / M ^ 2)) ^ 2 = 1 - 4 * m_DM ^ 2 / M ^ 2 :=
        Real.sq_sqrt hOneSubNonneg
      nlinarith
    have hFacNonneg : 0 ≤ n_fl * g_chi ^ 2 := mul_nonneg hn0 (sq_nonneg g_chi)
    have hMassTermNonneg : 0 ≤ n_fl * g_chi ^ 2 * (1 - 4 * m_DM ^ 2 / M ^ 2) :=
      mul_nonneg hFacNonneg hOneSubNonneg
    have hAxLeMass :
        idcLeptophobicAxialWidth M m_DM g_q g_chi n_fl ≤
          idcLeptophobicMassiveWidth M m_DM g_q g_chi n_fl := by
      unfold idcLeptophobicAxialWidth idcLeptophobicMassiveWidth
      rw [div_le_div_iff₀ h12PiPos h12PiPos]
      have hTermLe :
          n_fl * g_chi ^ 2 * (1 - 4 * m_DM ^ 2 / M ^ 2) *
              Real.sqrt (1 - 4 * m_DM ^ 2 / M ^ 2) ≤
            n_fl * g_chi ^ 2 * (1 - 4 * m_DM ^ 2 / M ^ 2) := by
        nlinarith [hMassTermNonneg, hSqrtLe1]
      have hNumLe :
          18 * g_q ^ 2 +
              n_fl * g_chi ^ 2 * (1 - 4 * m_DM ^ 2 / M ^ 2) *
                Real.sqrt (1 - 4 * m_DM ^ 2 / M ^ 2) ≤
            18 * g_q ^ 2 + n_fl * g_chi ^ 2 * (1 - 4 * m_DM ^ 2 / M ^ 2) := by
        linarith
      exact mul_le_mul_of_nonneg_right (mul_le_mul_of_nonneg_right hNumLe (le_of_lt hM))
        (le_of_lt h12PiPos)
    have hMassLeBare :
        idcLeptophobicMassiveWidth M m_DM g_q g_chi n_fl ≤
          idcLeptophobicWidth M g_q g_chi n_fl := by
      unfold idcLeptophobicMassiveWidth idcLeptophobicWidth
      rw [div_le_div_iff₀ h12PiPos h12PiPos]
      have hTermLe : n_fl * g_chi ^ 2 * (1 - 4 * m_DM ^ 2 / M ^ 2) ≤ n_fl * g_chi ^ 2 := by
        nlinarith [hFacNonneg, hOneSubLe1]
      have hNumLe :
          18 * g_q ^ 2 + n_fl * g_chi ^ 2 * (1 - 4 * m_DM ^ 2 / M ^ 2) ≤
            18 * g_q ^ 2 + n_fl * g_chi ^ 2 := by
        linarith
      exact mul_le_mul_of_nonneg_right (mul_le_mul_of_nonneg_right hNumLe (le_of_lt hM))
        (le_of_lt h12PiPos)
    have hBareBound :
        g_chi ≤ (15 / 10 : ℝ) → idcLeptophobicWidth M g_q g_chi n_fl / M < (15 / 100 : ℝ) := by
      intro hgc1
      have hSimp :
          idcLeptophobicWidth M g_q g_chi n_fl / M =
            (18 * g_q ^ 2 + n_fl * g_chi ^ 2) / (12 * Real.pi) := by
        unfold idcLeptophobicWidth
        rw [div_div, div_eq_div_iff (mul_ne_zero h12PiNe hMNe) h12PiNe]
        ring
      rw [hSimp, div_lt_iff₀ h12PiPos]
      have hgq2 : g_q ^ 2 ≤ (18 / 100 : ℝ) ^ 2 := by nlinarith
      have hgc2 : g_chi ^ 2 ≤ (15 / 10 : ℝ) ^ 2 := by nlinarith
      have hnMul : n_fl * g_chi ^ 2 ≤ 2 * (15 / 10 : ℝ) ^ 2 :=
        mul_le_mul hn1 hgc2 (sq_nonneg g_chi) (by norm_num)
      linarith
    have hResBound :
        g_chi ≤ (25 / 10 : ℝ) → (3 / 5 : ℝ) ≤ 4 * m_DM ^ 2 / M ^ 2 →
          idcLeptophobicMassiveWidth M m_DM g_q g_chi n_fl / M < (15 / 100 : ℝ) ∧
          idcLeptophobicAxialWidth M m_DM g_q g_chi n_fl / M < (15 / 100 : ℝ) := by
      intro hgc25 hrLo
      have hSimpM :
          idcLeptophobicMassiveWidth M m_DM g_q g_chi n_fl / M =
            (18 * g_q ^ 2 + n_fl * g_chi ^ 2 * (1 - 4 * m_DM ^ 2 / M ^ 2)) / (12 * Real.pi) := by
        unfold idcLeptophobicMassiveWidth
        rw [div_div, div_eq_div_iff (mul_ne_zero h12PiNe hMNe) h12PiNe]
        ring
      have hMassLt : idcLeptophobicMassiveWidth M m_DM g_q g_chi n_fl / M < (15 / 100 : ℝ) := by
        rw [hSimpM, div_lt_iff₀ h12PiPos]
        have hgq2 : g_q ^ 2 ≤ (18 / 100 : ℝ) ^ 2 := by nlinarith
        have hgc2 : g_chi ^ 2 ≤ (25 / 10 : ℝ) ^ 2 := by nlinarith
        have hnMul : n_fl * g_chi ^ 2 ≤ 2 * (25 / 10 : ℝ) ^ 2 :=
          mul_le_mul hn1 hgc2 (sq_nonneg g_chi) (by norm_num)
        have hPhaseLe : 1 - 4 * m_DM ^ 2 / M ^ 2 ≤ (2 / 5 : ℝ) := by linarith
        have hProdLe :
            n_fl * g_chi ^ 2 * (1 - 4 * m_DM ^ 2 / M ^ 2) ≤
              2 * (25 / 10 : ℝ) ^ 2 * (2 / 5 : ℝ) :=
          mul_le_mul hnMul hPhaseLe hOneSubNonneg (by norm_num)
        linarith
      have hAxDivLe :
          idcLeptophobicAxialWidth M m_DM g_q g_chi n_fl / M ≤
            idcLeptophobicMassiveWidth M m_DM g_q g_chi n_fl / M := by
        rw [div_le_div_iff₀ hM hM]
        exact mul_le_mul_of_nonneg_right hAxLeMass (le_of_lt hM)
      exact ⟨hMassLt, lt_of_le_of_lt hAxDivLe hMassLt⟩
    exact ⟨hAxLeMass, hMassLeBare, hBareBound, hResBound⟩
  · constructor
    · intro C_SD m_n m_DM c_A M1 M2 hC hmn hmDM hcA hM1 hM2
      have hSumPos : 0 < m_n + m_DM := by linarith
      have hMuPos : 0 < m_n * m_DM / (m_n + m_DM) := div_pos (mul_pos hmn hmDM) hSumPos
      have hMuLt : m_n * m_DM / (m_n + m_DM) < m_n := by
        rw [div_lt_iff₀ hSumPos]
        nlinarith
      have hM1Ne : M1 ≠ 0 := ne_of_gt hM1
      have hM2Ne : M2 ≠ 0 := ne_of_gt hM2
      have hCsqPos : 0 < (c_A / M1 ^ 2) ^ 2 :=
        sq_pos_of_ne_zero (div_ne_zero hcA (pow_ne_zero 2 hM1Ne))
      have hSigPos : 0 < idcSigmaSdScaling C_SD m_n m_DM c_A M1 := by
        unfold idcSigmaSdScaling
        exact mul_pos (mul_pos hC (sq_pos_of_pos hMuPos)) hCsqPos
      have hSigLt :
          idcSigmaSdScaling C_SD m_n m_DM c_A M1 < C_SD * m_n ^ 2 * (c_A / M1 ^ 2) ^ 2 := by
        unfold idcSigmaSdScaling
        have hMuSqLt : (m_n * m_DM / (m_n + m_DM)) ^ 2 < m_n ^ 2 := by nlinarith
        exact mul_lt_mul_of_pos_right (mul_lt_mul_of_pos_left hMuSqLt hC) hCsqPos
      have hRatio :
          idcSigmaSdScaling C_SD m_n m_DM c_A M2 / idcSigmaSdScaling C_SD m_n m_DM c_A M1 =
            (M1 / M2) ^ 4 := by
        have hSig1Ne : idcSigmaSdScaling C_SD m_n m_DM c_A M1 ≠ 0 := ne_of_gt hSigPos
        unfold idcSigmaSdScaling at hSig1Ne ⊢
        have hM14Ne : M1 ^ 4 ≠ 0 := pow_ne_zero 4 hM1Ne
        have hM24Ne : M2 ^ 4 ≠ 0 := pow_ne_zero 4 hM2Ne
        have hF1 : (c_A / M1 ^ 2) ^ 2 = c_A ^ 2 / M1 ^ 4 := by
          rw [div_pow]
          ring
        have hF2 : (c_A / M2 ^ 2) ^ 2 = c_A ^ 2 / M2 ^ 4 := by
          rw [div_pow]
          ring
        rw [div_eq_iff hSig1Ne, div_pow, hF1, hF2]
        have hLhs :
            C_SD * (m_n * m_DM / (m_n + m_DM)) ^ 2 * (c_A ^ 2 / M2 ^ 4) =
              (C_SD * (m_n * m_DM / (m_n + m_DM)) ^ 2 * c_A ^ 2) / M2 ^ 4 := by
          ring
        have hRhs :
            M1 ^ 4 / M2 ^ 4 * (C_SD * (m_n * m_DM / (m_n + m_DM)) ^ 2 * (c_A ^ 2 / M1 ^ 4)) =
              (M1 ^ 4 * (C_SD * (m_n * m_DM / (m_n + m_DM)) ^ 2 * c_A ^ 2)) /
                (M2 ^ 4 * M1 ^ 4) := by
          ring
        rw [hLhs, hRhs, div_eq_div_iff hM24Ne (mul_ne_zero hM24Ne hM14Ne)]
        ring
      have h16x :
          2 * M1 ≤ M2 →
            16 * idcSigmaSdScaling C_SD m_n m_DM c_A M2 ≤
              idcSigmaSdScaling C_SD m_n m_DM c_A M1 := by
        intro h2M
        have hEq :
            idcSigmaSdScaling C_SD m_n m_DM c_A M2 =
              (M1 / M2) ^ 4 * idcSigmaSdScaling C_SD m_n m_DM c_A M1 :=
          (div_eq_iff (ne_of_gt hSigPos)).mp hRatio
        have hRatNonneg : 0 ≤ M1 / M2 := div_nonneg (le_of_lt hM1) (le_of_lt hM2)
        have hRatLe : M1 / M2 ≤ (1 / 2 : ℝ) := by
          rw [div_le_div_iff₀ hM2 (by norm_num)]
          linarith
        have hPow2 : (M1 / M2) ^ 2 ≤ (1 / 4 : ℝ) := by nlinarith
        have hPow4 : (M1 / M2) ^ 4 ≤ (1 / 16 : ℝ) := by
          have h4 : (M1 / M2) ^ 4 = ((M1 / M2) ^ 2) ^ 2 := by ring
          rw [h4]
          nlinarith
        rw [hEq]
        nlinarith
      exact ⟨hMuPos, hMuLt, hSigPos, hSigLt, hRatio, h16x⟩
    · intro σ_el σ_LZ hLZ hElGe
      have hElPos : 0 < σ_el := lt_of_lt_of_le hLZ hElGe
      have h2ElPos : 0 < 2 * σ_el := by linarith
      have h2ElNe : 2 * σ_el ≠ 0 := ne_of_gt h2ElPos
      have hWitProd : σ_LZ / (2 * σ_el) * σ_el = σ_LZ / 2 := by
        have hL : σ_LZ / (2 * σ_el) * σ_el = (σ_LZ * σ_el) / (2 * σ_el) := by ring
        rw [hL, div_eq_div_iff h2ElNe (by norm_num)]
        ring
      refine ⟨by linarith, ?_, ?_⟩
      · refine ⟨σ_LZ / (2 * σ_el), div_pos hLZ h2ElPos, ?_, ?_, ?_⟩
        · rw [div_lt_one h2ElPos]
          linarith
        · rw [hWitProd]
          linarith
        · rw [hWitProd]
          linarith
      · intro η hLo hHi
        have hRatLe1 : σ_LZ / σ_el ≤ 1 := by
          rw [div_le_one hElPos]
          exact hElGe
        have hEtaLt1 : η < 1 := lt_of_lt_of_le hHi hRatLe1
        have hProdLt : η * σ_el < σ_LZ := (lt_div_iff₀ hElPos).mp hHi
        have hRewrite : σ_LZ / (20 * σ_el) = (σ_LZ / 20) / σ_el := by rw [div_div]
        rw [hRewrite] at hLo
        have hProdGe : σ_LZ / 20 ≤ η * σ_el := (div_le_iff₀ hElPos).mp hLo
        exact ⟨hEtaLt1, hProdGe, hProdLt⟩


/-! ## Section 5: Unimodular `Λ_int` Decoupling & Gibbons-Hawking / Bekenstein Entropy Arrow -/

/-- Hubble horizon area `A_H(H) = 4 π / H²` (`c = 1`). -/
noncomputable def idcHorizonArea (H : ℝ) : ℝ :=
  4 * Real.pi / H ^ 2

/-- Gibbons-Hawking / Bekenstein-Hawking horizon entropy `S_H(G, H) = π / (G H²)`
    (`ħ = c = k_B = 1`). -/
noncomputable def idcHorizonEntropy (G H : ℝ) : ℝ :=
  Real.pi / (G * H ^ 2)

/-- Bekenstein universal entropy ceiling `S_B(R, E) = 2 π R E` (`ħ = c = k_B = 1`). -/
noncomputable def idcBekensteinBound (R E : ℝ) : ℝ :=
  2 * Real.pi * R * E

/-- Headline 5 (Unimodular `Λ_int` Decoupling & Past-Hypothesis Entropy Arrow):
    1. **Exact Unimodular Trace-Free Vacuum Decoupling:** For EVERY invertible `4 × 4` metric
       `g` (`gInv * g = 1`), EVERY stress-energy tensor `T`, and EVERY constant vacuum shift
       `V_vac ∈ ℝ`: `frUnimodCov g gInv (T + V_vac • g) = frUnimodCov g gInv T`,
       `frUnimodU (T + V_vac • 1) = frUnimodU T`, and any two cosmological constants `Λ₁, Λ₂`
       project identically under `frUnimodCov`.
    2. **Exact Gibbons-Hawking & Bekenstein Saturation Identity:** For EVERY `G > 0, H > 0`:
       `idcHorizonEntropy G H = idcHorizonArea H / (4 * G)` and
       `idcBekensteinBound (1 / H) (1 / (2 * G * H)) = idcHorizonEntropy G H`.
    3. **Thermodynamic Arrow of Time (Horizon Entropy Monotonicity):** For ANY Hubble evolution
       `H : ℝ → ℝ`, ANY `G > 0`, and ANY scale factors `a₁, a₂` with `0 < H a₂ < H a₁`:
       `0 < S_H(G, H a₁) < S_H(G, H a₂)` with exact growth ratio
       `S_H(G, H a₂) / S_H(G, H a₁) = (H a₁ / H a₂)² > 1`.
    4. **Three-Epoch Cosmic Entropy Chain (Inflation → Radiation/CMB → Future de Sitter):**
       For ALL `G > 0` and `0 < H_dS < H_rad < H_inf`,
       `0 < S_H(G, H_inf) < S_H(G, H_rad) < S_H(G, H_dS)`, and `10⁵⁵ H_dS ≤ H_inf` forces
       `10¹¹⁰ ≤ S_H(G, H_dS) / S_H(G, H_inf)`. -/
theorem thm_idc_unimodular_lambda_and_past_entropy_arrow :
    (∀ (g gInv T : Matrix (Fin 4) (Fin 4) ℝ) (V_vac : ℝ),
      gInv * g = 1 →
      frUnimodCov g gInv (T + V_vac • g) = frUnimodCov g gInv T ∧
      frUnimodU (T + V_vac • 1) = frUnimodU T) ∧
    (∀ (g gInv T_rad T_mat : Matrix (Fin 4) (Fin 4) ℝ) (Λ1 Λ2 : ℝ),
      gInv * g = 1 →
      frUnimodCov g gInv (Λ1 • g + T_rad + T_mat) =
        frUnimodCov g gInv (Λ2 • g + T_rad + T_mat)) ∧
    (∀ (G H : ℝ), 0 < G → 0 < H →
      idcHorizonEntropy G H = idcHorizonArea H / (4 * G) ∧
      idcBekensteinBound (1 / H) (1 / (2 * G * H)) = idcHorizonEntropy G H) ∧
    (∀ (H : ℝ → ℝ) (G a1 a2 : ℝ), 0 < G → 0 < H a2 → H a2 < H a1 →
      0 < idcHorizonEntropy G (H a1) ∧
      idcHorizonEntropy G (H a1) < idcHorizonEntropy G (H a2) ∧
      idcHorizonEntropy G (H a2) / idcHorizonEntropy G (H a1) = (H a1 / H a2) ^ 2 ∧
      1 < idcHorizonEntropy G (H a2) / idcHorizonEntropy G (H a1)) ∧
    (∀ (G H_dS H_rad H_inf : ℝ), 0 < G → 0 < H_dS → H_dS < H_rad → H_rad < H_inf →
      0 < idcHorizonEntropy G H_inf ∧
      idcHorizonEntropy G H_inf < idcHorizonEntropy G H_rad ∧
      idcHorizonEntropy G H_rad < idcHorizonEntropy G H_dS ∧
      ((10 : ℝ) ^ 55 * H_dS ≤ H_inf →
        (10 : ℝ) ^ 110 ≤ idcHorizonEntropy G H_dS / idcHorizonEntropy G H_inf)) := by
  have hUnim := thm_f3_unimodular_24cell_ewsb_cc_decoupling
  have hDs := thm_f10_tier_c_cosmo_boundary.2.2.2.2.2
  refine ⟨?_, thm_f10_tier_c_cosmo_boundary.2.2.2.1, ?_, ?_, ?_⟩
  · intro g gInv T V_vac hInv
    exact ⟨(hUnim.2.1 g gInv T V_vac hInv).1, (hUnim.1 T V_vac).2.2.2⟩
  · intro G H hG hH
    have hGNe : G ≠ 0 := ne_of_gt hG
    have hHNe : H ≠ 0 := ne_of_gt hH
    have hH2Ne : H ^ 2 ≠ 0 := pow_ne_zero 2 hHNe
    have hGH2Ne : G * H ^ 2 ≠ 0 := mul_ne_zero hGNe hH2Ne
    have h4GNe : 4 * G ≠ 0 := mul_ne_zero (by norm_num) hGNe
    have h2GHNe : 2 * G * H ≠ 0 := mul_ne_zero (mul_ne_zero (by norm_num) hGNe) hHNe
    unfold idcHorizonEntropy idcHorizonArea idcBekensteinBound
    constructor
    · rw [div_div, div_eq_div_iff hGH2Ne (mul_ne_zero hH2Ne h4GNe)]
      ring
    · have hLhs :
          2 * Real.pi * (1 / H) * (1 / (2 * G * H)) = (2 * Real.pi) / (H * (2 * G * H)) := by
        ring
      rw [hLhs, div_eq_div_iff (mul_ne_zero hHNe h2GHNe) hGH2Ne]
      ring
  · intro H G a1 a2 hG hHa2 hHlt
    have hStep := hDs G (H a2) (H a1) hG hHa2 hHlt
    have hEq1 : idcHorizonEntropy G (H a1) = f10DeSitterEntropy G (H a1) := rfl
    have hEq2 : idcHorizonEntropy G (H a2) = f10DeSitterEntropy G (H a2) := rfl
    rw [hEq1, hEq2]
    have hRatGt1 : 1 < (H a1 / H a2) ^ 2 := by
      have hGt1 : 1 < H a1 / H a2 := by
        rw [lt_div_iff₀ hHa2]
        linarith
      nlinarith
    exact ⟨hStep.1, hStep.2.1, hStep.2.2.1, by rw [hStep.2.2.1]; exact hRatGt1⟩
  · intro G H_dS H_rad H_inf hG hdS h1 h2
    have hRadPos : 0 < H_rad := lt_trans hdS h1
    have hStep1 := hDs G H_rad H_inf hG hRadPos h2
    have hStep2 := hDs G H_dS H_rad hG hdS h1
    have hStepFull := hDs G H_dS H_inf hG hdS (lt_trans h1 h2)
    have hEqInf : idcHorizonEntropy G H_inf = f10DeSitterEntropy G H_inf := rfl
    have hEqRad : idcHorizonEntropy G H_rad = f10DeSitterEntropy G H_rad := rfl
    have hEqDs : idcHorizonEntropy G H_dS = f10DeSitterEntropy G H_dS := rfl
    rw [hEqInf, hEqRad, hEqDs]
    exact ⟨hStep1.1, hStep1.2.1, hStep2.2.1, hStepFull.2.2.2⟩


/-! ## Section 6: Honest Tier-C Primordial Origin Boundary (Zero Overclaims) -/

/-- Headline 6 (Honest Tier-C Primordial Origin Boundary):
    Proves explicit mathematical underdetermination witnesses showing that slow-roll fits, CMB
    Fisher ceilings, unimodular decoupling, and `ℤ₃ × 2T_R` thermal-relic windows do NOT yet derive
    any of the four primordial origins directly from bare `U`:
    1. **Bare Inflaton Potential Scale `V₀` Underdetermination:** Rescaling `V₀ ↦ c V₀` (`c > 0`,
       `c ≠ 1`) leaves `ε_V` and `η_V` identically invariant while strictly shifting `V(φ)`.
    2. **Unimodular `Λ_int` Underdetermination:** Any two distinct cosmological constants `Λ₁ ≠ Λ₂`
       yield the exact same trace-free projection `frUnimodCov g gInv (T + Λ₁ • g) =
       frUnimodCov g gInv (T + Λ₂ • g)`.
    3. **Primordial Oscillation Amplitude `A_log` Underdetermination:** Every positive Fisher
       ceiling `A_ceil ∈ (0, 1]` simultaneously admits both the null universe (`A_log = 0`, unit
       modulation) and a strictly positive resonant amplitude (`A_log = A_ceil / 2 > 0`) with
       strictly positive primordial power spectrum.
    4. **Past Hypothesis Initial-Condition Underdetermination:** For every late-time Hubble rate
       `H₀ > 0`, any two distinct inflationary scales `H₀ < H_inf1 < H_inf2` satisfy late-time
       entropy monotonicity with strictly distinct initial entropies
       `0 < S_H(H_inf2) < S_H(H_inf1) < S_H(H₀)`.
    5. **Thermal-Relic Coupling Manifold Degeneracy:** Simultaneous rescaling `(k C_fo, k ⟨σv⟩)`
       leaves `f10RelicScaling` identically invariant, and EFT portal rescaling
       `(g_χ, g_q, M) ↦ (k g_χ, k g_q, k M)` leaves `((g_χ g_q) / M²)²` invariant for all `k > 0`. -/
theorem thm_idc_tier_c_primordial_origin_boundary :
    (∀ (V0 α φ c : ℝ), 0 < V0 → 0 < α → 0 < φ → 0 < c → c ≠ 1 →
      f10SlowRollEps 1 (idcPlateauV (c * V0) α φ) (idcPlateauV1 (c * V0) α φ) =
        f10SlowRollEps 1 (idcPlateauV V0 α φ) (idcPlateauV1 V0 α φ) ∧
      f10SlowRollEta 1 (idcPlateauV (c * V0) α φ) (idcPlateauV2 (c * V0) α φ) =
        f10SlowRollEta 1 (idcPlateauV V0 α φ) (idcPlateauV2 V0 α φ) ∧
      idcPlateauV (c * V0) α φ ≠ idcPlateauV V0 α φ) ∧
    (∀ (g gInv T : Matrix (Fin 4) (Fin 4) ℝ) (Λ1 Λ2 : ℝ),
      gInv * g = 1 → Λ1 ≠ Λ2 →
      frUnimodCov g gInv (T + Λ1 • g) = frUnimodCov g gInv (T + Λ2 • g) ∧
      T + Λ1 • g ≠ T + Λ2 • g) ∧
    (∀ (A_ceil ω_log k k_star φ : ℝ), 0 < A_ceil → A_ceil ≤ 1 →
      idcLogPeriodicMod 0 ω_log k k_star φ = 1 ∧
      0 < A_ceil / 2 ∧
      A_ceil / 2 < A_ceil ∧
      0 < idcLogPeriodicMod (A_ceil / 2) ω_log k k_star φ) ∧
    (∀ (G H_0 H_inf1 H_inf2 : ℝ), 0 < G → 0 < H_0 → H_0 < H_inf1 → H_inf1 < H_inf2 →
      0 < idcHorizonEntropy G H_inf2 ∧
      idcHorizonEntropy G H_inf2 < idcHorizonEntropy G H_inf1 ∧
      idcHorizonEntropy G H_inf1 < idcHorizonEntropy G H_0 ∧
      idcHorizonEntropy G H_inf2 ≠ idcHorizonEntropy G H_inf1) ∧
    (∀ (C_fo sv k g_chi g_q M : ℝ), 0 < C_fo → 0 < sv → 0 < k → 0 < M →
      f10RelicScaling (k * C_fo) (k * sv) = f10RelicScaling C_fo sv ∧
      ((k * g_chi) * (k * g_q) / (k * M) ^ 2) ^ 2 = ((g_chi * g_q) / M ^ 2) ^ 2) := by
  have hSR := thm_idc_cusp_slow_roll_ns_and_r_bounds.1
  have hUnim := thm_idc_unimodular_lambda_and_past_entropy_arrow.1
  have hMod := thm_idc_steinberg_cmb_fisher_amplitude_ceiling.2.1
  have hEnt := thm_idc_unimodular_lambda_and_past_entropy_arrow.2.2.2.2
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro V0 α φ c hV0 hα hφ hc hcNe1
    have hBase := hSR V0 α φ hV0 hα hφ
    have hScaled := hSR (c * V0) α φ (mul_pos hc hV0) hα hφ
    have hVPos : 0 < idcPlateauV V0 α φ := hBase.2.2.1
    have hVScale : idcPlateauV (c * V0) α φ = c * idcPlateauV V0 α φ := by
      unfold idcPlateauV
      ring
    have hVNe : idcPlateauV (c * V0) α φ ≠ idcPlateauV V0 α φ := by
      intro hEq
      rw [hVScale] at hEq
      have hSub : (c - 1) * idcPlateauV V0 α φ = 0 := by linarith
      rcases mul_eq_zero.mp hSub with hc0 | hV0'
      · exact hcNe1 (by linarith)
      · exact (ne_of_gt hVPos) hV0'
    exact ⟨hScaled.2.2.2.1.trans hBase.2.2.2.1.symm,
      hScaled.2.2.2.2.1.trans hBase.2.2.2.2.1.symm, hVNe⟩
  · intro g gInv T Λ1 Λ2 hInv hNe
    have h1 := (hUnim g gInv T Λ1 hInv).1
    have h2 := (hUnim g gInv T Λ2 hInv).1
    refine ⟨h1.trans h2.symm, ?_⟩
    intro hMatEq
    have hSc : Λ1 • g = Λ2 • g := add_left_cancel hMatEq
    have hMulEq : gInv * (Λ1 • g) = gInv * (Λ2 • g) := congrArg (gInv * ·) hSc
    rw [Matrix.mul_smul, Matrix.mul_smul, hInv] at hMulEq
    have h00 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℝ => M 0 0) hMulEq
    simp only [Matrix.smul_apply, Matrix.one_apply_eq, smul_eq_mul, mul_one] at h00
    exact hNe h00
  · intro A_ceil ω_log k k_star φ hPos hLe1
    have hHalfPos : 0 < A_ceil / 2 := by linarith
    have hHalfAbs : |A_ceil / 2| < 1 := by
      rw [abs_of_nonneg (le_of_lt hHalfPos)]
      linarith
    exact ⟨by unfold idcLogPeriodicMod; ring, hHalfPos, by linarith,
      (hMod (A_ceil / 2) ω_log k k_star φ hHalfAbs).2.2.2⟩
  · intro G H_0 H_inf1 H_inf2 hG h0 h1 h2
    have hChain := hEnt G H_0 H_inf1 H_inf2 hG h0 h1 h2
    exact ⟨hChain.1, hChain.2.1, hChain.2.2.1, ne_of_lt hChain.2.1⟩
  · intro C_fo sv k g_chi g_q M _ hsv hk hM
    have hkNe : k ≠ 0 := ne_of_gt hk
    have hSvNe : sv ≠ 0 := ne_of_gt hsv
    have hMNe : M ≠ 0 := ne_of_gt hM
    constructor
    · unfold f10RelicScaling
      rw [div_eq_div_iff (mul_ne_zero hkNe hSvNe) hSvNe]
      ring
    · have hInner : (k * g_chi) * (k * g_q) / (k * M) ^ 2 = (g_chi * g_q) / M ^ 2 := by
        rw [div_eq_div_iff (pow_ne_zero 2 (mul_ne_zero hkNe hMNe)) (pow_ne_zero 2 hMNe)]
        ring
      rw [hInner]

end InflationDarkMatterCosmo
end Vibe

end
