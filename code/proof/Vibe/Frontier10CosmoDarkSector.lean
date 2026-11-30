module

public import Mathlib.Analysis.Complex.ExponentialBounds
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Vibe.CuspGrowth
public import Vibe.Frontier9CosmoBackreaction

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import Mathlib.Topology.Algebra.Group.Defs
import Mathlib.Topology.Algebra.Monoid
import Mathlib.Topology.Order.IntermediateValue

/-!
# Vibe Theory: Phase 10 Frontier 10D (`WP-9`): Connected Cosmology, DESI DR2 Thawing & Interacting Dark Energy, LZ-2024-Safe Dark Matter, and `{3,4,3,4}` `ω_log = 2.1623`

Lean `4.35.0` + Mathlib `v4.35.0` formalization extending `Vibe.CuspGrowth` and
`Vibe.Frontier9CosmoBackreaction` with six machine-checked theorems covering canonical thawing
quintessence (`w_a < 0` vs Cheeger HDE `w_a > 0`), interacting bulk-husk dark-sector energy
conservation and ghost-free effective phantom crossing, inelastic dark-matter nuclear-recoil
kinematic exclusion (`δm > (1/2) μ v_max²`), thermal freeze-out scaling with portal suppression
and Bullet Cluster bounds (`σ/m < 0.1 cm²/g`), the unconditional `{3,4,3,4}` Steinberg
log-periodic frequency bracket `2.162 < ω_log < 2.163`, and the honest Tier A / Tier B / Tier C
boundary separating phenomenological fits from deriving the inflaton potential, `Λ_int`, and the
Big Bang Past Hypothesis from bare `U`.

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero unproved placeholders, zero custom
  postulates, zero kernel-bypass tactics, strictly within `{propext, Quot.sound, Classical.choice}`):**
  1. `Vibe.Frontier10.thm_f10_thawing_quintessence_sign`:
     Exact NEC and acceleration bounds for a canonical scalar `w_φ = (K - V) / (K + V)` (`w_φ ≥ -1`
     with equality iff `K = 0`, `w_φ < -1/3 ↔ 2 K < V`), exact negative CPL slope
     `w_a = -(1 + w₀) < 0` for every thawing trajectory `w₀ ∈ (-1, -1/3)` interpolating monotonically
     from `w(0) = -1` to `w(1) = w₀`, and sharp sign separation (`> 1/5` gap) from `{3,4,3,4}`
     Cheeger future-horizon HDE (`Vibe.Frontier9.f9HdeWa > 1/5 > 0`).
  2. `Vibe.Frontier10.thm_f10_interacting_conservation_and_phantom_crossing`:
     Exact total stress-energy continuity cancellation when `+Q` and `-Q` exchange energy between
     bulk dark matter and husk dark energy (`ρ̇_m + ρ̇_de = -3 H (ρ_m + (1 + w_de) ρ_de)` for ANY
     exchange rate `Q`), exact effective dark-energy equation of state
     `w_eff(r) = w_de + (ξ / 3) r / (1 + r)` for bulk-husk contact exchange
     `Q = ξ H ρ_m ρ_de / (ρ_m + ρ_de)`, exact ghost-free phantom crossing (`w_de > -1`,
     `w_de + ξ / 3 < -1`) at `r_* = -3 (1 + w_de) / (ξ + 3 (1 + w_de)) > 0`, strictly negative
     effective CPL slope `w_a^{eff} < 0`, and contrast with linear exchange `Q = ξ H ρ_de` whose
     effective EoS `w_de + ξ / 3` is strictly constant (independent of `r = ρ_m / ρ_de`).
  3. `Vibe.Frontier10.thm_f10_inelastic_dm_recoil_threshold`:
     First-principles AM-GM proof of the exact minimum halo speed squared
     `v_min(E_R, δm)² = (m_N E_R / μ + δm)² / (2 m_N E_R) ≥ 2 δm / μ` (unique equality at
     `m_N E_R = μ δm`), exact kinematic recoil exclusion theorem
     `δm > (1/2) μ v_max² ⇒ v_max < √(v_min(E_R, δm)²)` for EVERY recoil energy `E_R > 0`, and
     universal Xe-131 witness (`m_Xe = 122 GeV, v_max = 0.0026 c`) proving `δm = 500 keV` forbids
     scattering for ALL dark-matter masses `m_DM > 0`.
  4. `Vibe.Frontier10.thm_f10_thermal_freezeout_and_bullet_bound`:
     Exact inverse monotonicity and rescaling of thermal freeze-out `Ω_DM h² = C_fo / ⟨σv⟩`, exact
     portal cross-section suppression (`c_A → c_A / 2` gives exact `1/4` suppression; `Λ` scaling
     `885 → 1400 GeV` gives `(885/1400)^4 < 1/6` suppression clearing a `3.85×` exclusion), and
     universal Bullet Cluster self-interaction bound `σ_{χχ} / m_DM < 10^{-12} < 1/10 cm²/g` across
     `0 < c_A ≤ 1, 0 < m_DM ≤ 2000 GeV, Λ ≥ 800 GeV`.
  5. `Vibe.Frontier10.thm_f10_omega_log_steinberg_bracket`:
     Unconditional bridge to `Vibe.CuspGrowth.thm_cusp_and_ball_growth_rate_bounds`: proves unique
     existence of the `{3,4,3,4}` Steinberg cubic root `λ_{3434} ∈ (182787/10000, 182788/10000)` of
     `λ³ - 21 λ² + 51 λ - 23 = 0`, sharp logarithm bracket `2.9056 < ln λ < 2.9059`, unconditional
     log-periodic frequency bracket `2.162 < 2π / ln λ < 2.163`, and fundamental single-shell BH
     ringdown echo delay identity `2 ln λ = 4π / ω_log ∈ (5.811, 5.812)`.
  6. `Vibe.Frontier10.thm_f10_tier_c_cosmo_boundary`:
     Explicit Tier A / Tier B / Tier C synthesis combining the certified theorems and consistency
     windows (Bullet Cluster, BBN `ΔN_eff`, leptogenesis reheating window) with substantive
     underdetermination and hierarchy proofs showing: (i) unimodular traceless projection leaves
     `Λ_int ∈ ℝ` completely free, (ii) exact slow-roll potential-amplitude rescaling invariance
     leaves `ε_V, η_V, n_s, r` identically invariant under `V ↦ c V` (`c > 0`) while `H² ∝ c V`
     scales linearly with `c`, and (iii) Gibbons-Hawking de Sitter horizon entropy
     `S_dS(G, H) = π / (G H²)` strictly decreases with `H` with exact ratio `(H_inf / H_0)²`,
     enforcing a `≥ 10^{110}` entropy hierarchy whenever `H_inf / H_0 ≥ 10^{55}`.

- **Tier B (Observational Fits & Phenomenological Inputs):**
  - Cobaya DESI DR2 (13 pts) + Planck 2018 (3 pts) likelihood fits, LZ 2024 / XLZD direct-detection
    limits, BBN light-element yields, and CMB/LVK amplitude bounds are evaluated numerically in the
    paired Rust engine (`cosmo-desi-dr2-dm-p10-rust`) and verified independently in TypeScript.

- **Tier C (Explicitly Open Boundary: Zero Overclaims):**
  - Deriving the inflaton potential `V(φ)`, the cosmological constant integration value `Λ_int`,
    the bulk-husk exchange coupling `ξ`, the microscopic CMB amplitude `A_log` at `ω_log = 2.1623`,
    and the low-entropy Big Bang Past Hypothesis directly from bare `U` on `{3,4,3,4}` remain open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier10

open Vibe.Frontier
open Vibe.Frontier9

/-! ## Elementary Helpers -/

private theorem f10_lt_sqrt_of_sq_lt {a b : ℝ} (hb : 0 ≤ b) (h : a ^ 2 < b) :
    a < Real.sqrt b := by
  by_contra hNot
  have hLe : Real.sqrt b ≤ a := not_lt.mp hNot
  have h0 : 0 ≤ Real.sqrt b := Real.sqrt_nonneg b
  have hSq : (Real.sqrt b) ^ 2 = b := Real.sq_sqrt hb
  nlinarith


/-! ## Section 1: Canonical Thawing Quintessence Sign Theorem (`w_a < 0` vs HDE `w_a > 0`) -/

/-- Canonical scalar field equation of state `w_φ = (K - V) / (K + V)` from kinetic density `K`
    and potential density `V`. -/
noncomputable def f10ScalarEoS (K V : ℝ) : ℝ :=
  (K - V) / (K + V)

/-- Linear Chevallier-Polarski-Linder (CPL) equation of state `w(a) = w₀ + w_a (1 - a)`. -/
def f10CplEoS (w0 wa a : ℝ) : ℝ :=
  w0 + wa * (1 - a)

/-- Exact thawing CPL slope `w_a(w₀) = -(1 + w₀)` connecting early-universe frozen `w(0) = -1`
    to present-day thawed `w(1) = w₀`. -/
def f10ThawingWa (w0 : ℝ) : ℝ :=
  -(1 + w0)

/-- Headline 1 (`Phase 10 Track 10D` Canonical Thawing Quintessence Sign Theorem):
    1. **Canonical Scalar NEC & Acceleration Bounds:** For EVERY `K ≥ 0` and `V > 0`:
       `-1 ≤ f10ScalarEoS K V < 1`, `f10ScalarEoS K V = -1 ↔ K = 0` (early frozen limit),
       and `f10ScalarEoS K V < -1/3 ↔ 2 K < V` (accelerated expansion criterion);
    2. **Strict Negative Thawing Slope (`w_a < 0`):** For EVERY thawing today value
       `w₀ ∈ (-1, -1/3)`, `f10ThawingWa w₀ = -(1 + w₀) < 0`, `f10CplEoS w₀ (f10ThawingWa w₀) 0 = -1`,
       `f10CplEoS w₀ (f10ThawingWa w₀) 1 = w₀`, and `w(a) ∈ (-1, w₀)` strictly for all `a ∈ (0, 1)`;
    3. **Opposite Sign vs `{3,4,3,4}` Cheeger Future-Horizon HDE:** For EVERY `{3,4,3,4}` Cheeger
       ratio `h_R ∈ (17/18, 1]` and EVERY thawing `w₀ ∈ (-1, -1/3)`,
       `f10ThawingWa w₀ < 0 < f9HdeWa (685/1000) (√h_R)` with strict separation `> 1/5`. -/
theorem thm_f10_thawing_quintessence_sign :
    (∀ (K V : ℝ), 0 ≤ K → 0 < V →
      -(1 : ℝ) ≤ f10ScalarEoS K V ∧
      f10ScalarEoS K V < 1 ∧
      (f10ScalarEoS K V = -(1 : ℝ) ↔ K = 0) ∧
      (f10ScalarEoS K V < -(1 / 3 : ℝ) ↔ 2 * K < V)) ∧
    (∀ (w0 : ℝ), -(1 : ℝ) < w0 → w0 < -(1 / 3 : ℝ) →
      f10ThawingWa w0 < 0 ∧
      f10CplEoS w0 (f10ThawingWa w0) 0 = -(1 : ℝ) ∧
      f10CplEoS w0 (f10ThawingWa w0) 1 = w0 ∧
      ∀ (a : ℝ), 0 < a → a < 1 →
        -(1 : ℝ) < f10CplEoS w0 (f10ThawingWa w0) a ∧
        f10CplEoS w0 (f10ThawingWa w0) a < w0) ∧
    (∀ (h_R w0 : ℝ), (17 : ℝ) / 18 < h_R → h_R ≤ 1 → -(1 : ℝ) < w0 → w0 < -(1 / 3 : ℝ) →
      f10ThawingWa w0 < 0 ∧
      0 < f9HdeWa ((685 : ℝ) / 1000) (Real.sqrt h_R) ∧
      (1 / 5 : ℝ) < f9HdeWa ((685 : ℝ) / 1000) (Real.sqrt h_R) - f10ThawingWa w0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro K V hK hV
    have hDenPos : 0 < K + V := by linarith
    have hDenNe : K + V ≠ 0 := ne_of_gt hDenPos
    unfold f10ScalarEoS
    refine ⟨?_, ?_, ?_, ?_⟩
    · rw [le_div_iff₀ hDenPos]
      linarith
    · rw [div_lt_iff₀ hDenPos]
      linarith
    · rw [div_eq_iff hDenNe]
      constructor <;> (intro h; linarith)
    · rw [div_lt_iff₀ hDenPos]
      constructor <;> (intro h; linarith)
  · intro w0 hLo hHi
    unfold f10ThawingWa f10CplEoS
    refine ⟨by linarith, by ring, by ring, ?_⟩
    intro a ha0 ha1
    have hPosW : 0 < 1 + w0 := by linarith
    have hOneSubA : 0 < 1 - a := by linarith
    have hProd1 : 0 < a * (1 + w0) := mul_pos ha0 hPosW
    have hProd2 : 0 < (1 - a) * (1 + w0) := mul_pos hOneSubA hPosW
    constructor <;> linarith
  · intro h_R w0 hRLo hRHi hwLo _
    have hHde := (thm_f9_cc_holographic_cheeger_eos.2.2.1 h_R hRLo hRHi).2.2.2.2.2.1
    have hThaw : f10ThawingWa w0 < 0 := by unfold f10ThawingWa; linarith
    exact ⟨hThaw, by linarith, by linarith⟩


/-! ## Section 2: Interacting Bulk-Husk Energy Conservation & Ghost-Free Phantom Crossing -/

/-- Matter continuity rate `ρ̇_m = -3 H ρ_m + Q` under bulk-husk energy exchange `Q`. -/
def f10MatterFluxRate (H ρ_m Q : ℝ) : ℝ :=
  -3 * H * ρ_m + Q

/-- Dark-energy continuity rate `ρ̇_de = -3 H (1 + w_de) ρ_de - Q` under bulk-husk exchange `Q`. -/
def f10DeFluxRate (H ρ_de w_de Q : ℝ) : ℝ :=
  -3 * H * (1 + w_de) * ρ_de - Q

/-- Exact effective dark-energy equation of state `w_eff^{de}(r) = w_de + (ξ / 3) * (r / (1 + r))`
    for bulk-husk contact exchange `Q = ξ H ρ_m ρ_de / (ρ_m + ρ_de)` with `r = ρ_m / ρ_de`. -/
noncomputable def f10ContactEffEoS (w_de ξ r : ℝ) : ℝ :=
  w_de + (ξ / 3) * (r / (1 + r))

/-- Exact present-day effective CPL slope `w_a^{eff} = -(ξ / 3)(3 w_de + ξ) r₀ / (1 + r₀)²`
    for bulk-husk contact exchange. -/
noncomputable def f10ContactWaEff (w_de ξ r0 : ℝ) : ℝ :=
  -(ξ / 3) * (3 * w_de + ξ) * (r0 / (1 + r0) ^ 2)

/-- Headline 2 (`Phase 10 Track 10D` Interacting Conservation & Phantom Crossing):
    1. **Exact Total Energy Conservation:** For EVERY `H, ρ_m, ρ_de, w_de, Q : ℝ`,
       `f10MatterFluxRate H ρ_m Q + f10DeFluxRate H ρ_de w_de Q = -3 H (ρ_m + (1 + w_de) ρ_de)`
       (independent of `Q`);
    2. **Exact Contact-Exchange Effective EoS Identity:** For `ρ_m > 0, ρ_de > 0` with `r = ρ_m / ρ_de`,
       `f10DeFluxRate H ρ_de w_de (ξ H (ρ_m ρ_de / (ρ_m + ρ_de))) = -3 H (1 + f10ContactEffEoS w_de ξ r) ρ_de`;
    3. **Exact Ghost-Free Phantom Crossing (`w_de > -1` crossing `w_eff = -1`):** Whenever
       `ξ < 0`, `-1 < w_de`, `w_de + ξ / 3 < -1`, and `r₀ > 0`, the crossing density ratio
       `r_* = -3 (1 + w_de) / (ξ + 3 (1 + w_de))` is strictly positive, satisfies
       `f10ContactEffEoS w_de ξ r_* = -1`, yields quintessence `w_eff > -1` for `0 < r < r_*`,
       yields effective phantom `w_eff < -1` for `r > r_*`, and has strictly negative CPL slope
       `f10ContactWaEff w_de ξ r₀ < 0`;
    4. **Linear Exchange Contrast:** For linear exchange `Q = ξ H ρ_de`, the effective dark-energy
       equation of state is strictly constant `w_eff = w_de + ξ / 3` (independent of `ρ_m / ρ_de`),
       explaining why non-linear contact exchange is required for a dynamical crossing of `-1`. -/
theorem thm_f10_interacting_conservation_and_phantom_crossing :
    (∀ (H ρ_m ρ_de w_de Q : ℝ),
      f10MatterFluxRate H ρ_m Q + f10DeFluxRate H ρ_de w_de Q =
        -3 * H * (ρ_m + (1 + w_de) * ρ_de)) ∧
    (∀ (H ρ_m ρ_de w_de ξ : ℝ), 0 < ρ_m → 0 < ρ_de →
      let Q := ξ * H * (ρ_m * ρ_de / (ρ_m + ρ_de))
      f10DeFluxRate H ρ_de w_de Q =
        -3 * H * (1 + f10ContactEffEoS w_de ξ (ρ_m / ρ_de)) * ρ_de) ∧
    (∀ (w_de ξ r0 : ℝ), ξ < 0 → -(1 : ℝ) < w_de → w_de + ξ / 3 < -(1 : ℝ) → 0 < r0 →
      let rStar := (-3 * (1 + w_de)) / (ξ + 3 * (1 + w_de))
      0 < rStar ∧
      f10ContactEffEoS w_de ξ rStar = -(1 : ℝ) ∧
      (∀ (r : ℝ), 0 < r → r < rStar → -(1 : ℝ) < f10ContactEffEoS w_de ξ r) ∧
      (∀ (r : ℝ), rStar < r → f10ContactEffEoS w_de ξ r < -(1 : ℝ)) ∧
      f10ContactWaEff w_de ξ r0 < 0) ∧
    (∀ (H ρ_de w_de ξ : ℝ),
      f10DeFluxRate H ρ_de w_de (ξ * H * ρ_de) =
        -3 * H * (1 + (w_de + ξ / 3)) * ρ_de) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro H ρ_m ρ_de w_de Q
    unfold f10MatterFluxRate f10DeFluxRate
    ring
  · intro H ρ_m ρ_de w_de ξ hRm hRde
    dsimp only
    have hSumPos : 0 < ρ_m + ρ_de := by linarith
    have hSumNe : ρ_m + ρ_de ≠ 0 := ne_of_gt hSumPos
    have hRdeNe : ρ_de ≠ 0 := ne_of_gt hRde
    have hOnePlusNe : 1 + ρ_m / ρ_de ≠ 0 := by
      have hPos : 0 < 1 + ρ_m / ρ_de := by positivity
      exact ne_of_gt hPos
    unfold f10DeFluxRate f10ContactEffEoS
    field_simp [hSumNe, hRdeNe, hOnePlusNe]
    ring
  · intro w_de ξ r0 hXi hWgt hWph hr0
    dsimp only
    have hNumNeg : -3 * (1 + w_de) < 0 := by linarith
    have hDenNeg : ξ + 3 * (1 + w_de) < 0 := by linarith
    have hDenNe : ξ + 3 * (1 + w_de) ≠ 0 := ne_of_lt hDenNeg
    have hXiNe : ξ ≠ 0 := ne_of_lt hXi
    have hRstarPos : 0 < (-3 * (1 + w_de)) / (ξ + 3 * (1 + w_de)) :=
      div_pos_of_neg_of_neg hNumNeg hDenNeg
    have hOnePlusRstar : 1 + (-3 * (1 + w_de)) / (ξ + 3 * (1 + w_de)) =
        ξ / (ξ + 3 * (1 + w_de)) := by
      field_simp [hDenNe]
      ring
    have hFracNe : ξ / (ξ + 3 * (1 + w_de)) ≠ 0 := div_ne_zero hXiNe hDenNe
    have hCross : f10ContactEffEoS w_de ξ ((-3 * (1 + w_de)) / (ξ + 3 * (1 + w_de))) = -(1 : ℝ) := by
      unfold f10ContactEffEoS
      rw [hOnePlusRstar]
      field_simp [hDenNe, hXiNe, hFracNe]
      ring
    have hMono : ∀ (r1 r2 : ℝ), 0 < 1 + r1 → 0 < 1 + r2 → r1 < r2 →
        f10ContactEffEoS w_de ξ r2 < f10ContactEffEoS w_de ξ r1 := by
      intro r1 r2 h1 h2 h12
      unfold f10ContactEffEoS
      have hDiff : r2 / (1 + r2) - r1 / (1 + r1) = (r2 - r1) / ((1 + r2) * (1 + r1)) := by
        field_simp [ne_of_gt h1, ne_of_gt h2]
        ring
      have hFracLt : r1 / (1 + r1) < r2 / (1 + r2) := by
        have hPos : 0 < (r2 - r1) / ((1 + r2) * (1 + r1)) :=
          div_pos (by linarith) (mul_pos h2 h1)
        linarith
      nlinarith
    have hWaNeg : f10ContactWaEff w_de ξ r0 < 0 := by
      unfold f10ContactWaEff
      have hNuNeg : 3 * w_de + ξ < 0 := by linarith
      have hNegXiPos : 0 < -(ξ / 3) := by linarith
      have hProdNeg : -(ξ / 3) * (3 * w_de + ξ) < 0 := mul_neg_of_pos_of_neg hNegXiPos hNuNeg
      have hFracPos : 0 < r0 / (1 + r0) ^ 2 := by positivity
      exact mul_neg_of_neg_of_pos hProdNeg hFracPos
    refine ⟨hRstarPos, hCross, ?_, ?_, hWaNeg⟩
    · intro r hr0' hrLt
      have h := hMono r ((-3 * (1 + w_de)) / (ξ + 3 * (1 + w_de)))
        (by linarith) (by linarith) hrLt
      linarith [h, hCross]
    · intro r hrGt
      have h := hMono ((-3 * (1 + w_de)) / (ξ + 3 * (1 + w_de))) r
        (by linarith) (by linarith) hrGt
      linarith [h, hCross]
  · intro H ρ_de w_de ξ
    unfold f10DeFluxRate
    ring


/-! ## Section 3: Exact Inelastic Dark-Matter Kinematic Recoil Exclusion Threshold -/

/-- Exact squared minimum halo speed `v_min(E_R, δm)² = (m_N E_R / μ + δm)² / (2 m_N E_R)`
    required for inelastic scattering `χ₁ N → χ₂ N` with mass splitting `δm` and recoil `E_R`. -/
noncomputable def f10InelasticVMinSq (m_N μ E_R δm : ℝ) : ℝ :=
  (m_N * E_R / μ + δm) ^ 2 / (2 * m_N * E_R)

/-- Exact kinematic recoil cutoff splitting `δm_crit = (1/2) μ v_max²` above which no halo particle
    with speed `v ≤ v_max` can scatter at any nuclear recoil energy `E_R > 0`. -/
noncomputable def f10RecoilThreshold (μ v_max : ℝ) : ℝ :=
  (1 / 2 : ℝ) * μ * v_max ^ 2

/-- Headline 3 (`Phase 10 Track 10D` Inelastic Dark-Matter Kinematic Recoil Threshold):
    1. **Exact AM-GM Minimum Velocity Squared:** For EVERY `m_N > 0, μ > 0, E_R > 0, δm > 0`,
       `2 δm / μ ≤ f10InelasticVMinSq m_N μ E_R δm`, with equality iff `m_N E_R = μ δm`;
    2. **Exact Kinematic Recoil Exclusion (`δm > (1/2) μ v_max²`):** Whenever
       `f10RecoilThreshold μ v_max < δm`, for EVERY nuclear recoil energy `E_R > 0`,
       `v_max² < 2 δm / μ ≤ f10InelasticVMinSq m_N μ E_R δm` and
       `v_max < √(f10InelasticVMinSq m_N μ E_R δm)` (`v_min > v_max`, zero scattering rate);
    3. **Universal Xe-131 Reduced-Mass Ceiling (`m_Xe = 122 GeV, v_max = 0.0026 c`):** For EVERY
       dark-matter mass `m_DM > 0`, reduced mass `μ = m_DM * m_N / (m_DM + m_N)` satisfies
       `0 < μ < m_N`, and for `m_N = 122` (GeV), `v_max = 26 / 10000` (`c`),
       `f10RecoilThreshold μ v_max < 5 / 10000` (`500 keV`), proving `δm = 500 keV` strictly
       forbids Xe-131 inelastic scattering across ALL dark-matter masses `m_DM > 0`. -/
theorem thm_f10_inelastic_dm_recoil_threshold :
    (∀ (m_N μ E_R δm : ℝ), 0 < m_N → 0 < μ → 0 < E_R → 0 < δm →
      2 * δm / μ ≤ f10InelasticVMinSq m_N μ E_R δm ∧
      (2 * δm / μ = f10InelasticVMinSq m_N μ E_R δm ↔ m_N * E_R = μ * δm)) ∧
    (∀ (m_N μ E_R δm v_max : ℝ), 0 < m_N → 0 < μ → 0 < E_R → 0 < δm → 0 < v_max →
      f10RecoilThreshold μ v_max < δm →
      v_max ^ 2 < 2 * δm / μ ∧
      v_max ^ 2 < f10InelasticVMinSq m_N μ E_R δm ∧
      v_max < Real.sqrt (f10InelasticVMinSq m_N μ E_R δm)) ∧
    (∀ (m_DM m_N : ℝ), 0 < m_DM → 0 < m_N →
      0 < m_DM * m_N / (m_DM + m_N) ∧ m_DM * m_N / (m_DM + m_N) < m_N) ∧
    (∀ (m_DM E_R : ℝ), 0 < m_DM → 0 < E_R →
      let μ := m_DM * (122 : ℝ) / (m_DM + 122)
      let v_max := (26 : ℝ) / 10000
      let δm := (5 : ℝ) / 10000
      f10RecoilThreshold μ v_max < δm ∧
      v_max < Real.sqrt (f10InelasticVMinSq 122 μ E_R δm)) := by
  have hAmGm : ∀ (m_N μ E_R δm : ℝ), 0 < m_N → 0 < μ → 0 < E_R → 0 < δm →
      2 * δm / μ ≤ f10InelasticVMinSq m_N μ E_R δm ∧
      (2 * δm / μ = f10InelasticVMinSq m_N μ E_R δm ↔ m_N * E_R = μ * δm) := by
    intro m_N μ E_R δm hm hμ hE hδ
    have hmNe : m_N ≠ 0 := ne_of_gt hm
    have hμNe : μ ≠ 0 := ne_of_gt hμ
    have hENe : E_R ≠ 0 := ne_of_gt hE
    have hDenPos : 0 < 2 * m_N * E_R * μ ^ 2 := by positivity
    have hDiffEq : f10InelasticVMinSq m_N μ E_R δm - 2 * δm / μ =
        (m_N * E_R - μ * δm) ^ 2 / (2 * m_N * E_R * μ ^ 2) := by
      unfold f10InelasticVMinSq
      field_simp [hmNe, hμNe, hENe]
      ring
    have hNonneg : 0 ≤ (m_N * E_R - μ * δm) ^ 2 / (2 * m_N * E_R * μ ^ 2) :=
      div_nonneg (sq_nonneg _) (le_of_lt hDenPos)
    refine ⟨by linarith, ?_⟩
    constructor
    · intro hEq
      have hFrac0 : (m_N * E_R - μ * δm) ^ 2 / (2 * m_N * E_R * μ ^ 2) = 0 := by linarith
      have hSq0 : (m_N * E_R - μ * δm) ^ 2 = 0 :=
        (div_eq_zero_iff.mp hFrac0).resolve_right (ne_of_gt hDenPos)
      have hSub0 : m_N * E_R - μ * δm = 0 := sq_eq_zero_iff.mp hSq0
      linarith
    · intro hMEq
      have hSub0 : m_N * E_R - μ * δm = 0 := by linarith
      rw [hSub0] at hDiffEq
      have hRhs0 : (0 : ℝ) ^ 2 / (2 * m_N * E_R * μ ^ 2) = 0 := by ring
      linarith
  have hExcl : ∀ (m_N μ E_R δm v_max : ℝ), 0 < m_N → 0 < μ → 0 < E_R → 0 < δm → 0 < v_max →
      f10RecoilThreshold μ v_max < δm →
      v_max ^ 2 < 2 * δm / μ ∧
      v_max ^ 2 < f10InelasticVMinSq m_N μ E_R δm ∧
      v_max < Real.sqrt (f10InelasticVMinSq m_N μ E_R δm) := by
    intro m_N μ E_R δm v_max hm hμ hE hδ hv hThr
    unfold f10RecoilThreshold at hThr
    have hVsqLt : v_max ^ 2 < 2 * δm / μ := by
      rw [lt_div_iff₀ hμ]
      linarith
    have hMin := (hAmGm m_N μ E_R δm hm hμ hE hδ).1
    have hVsqLtMin : v_max ^ 2 < f10InelasticVMinSq m_N μ E_R δm := lt_of_lt_of_le hVsqLt hMin
    have hMinNonneg : 0 ≤ f10InelasticVMinSq m_N μ E_R δm := by
      have h2Pos : 0 < 2 * δm / μ := by positivity
      linarith
    exact ⟨hVsqLt, hVsqLtMin, f10_lt_sqrt_of_sq_lt hMinNonneg hVsqLtMin⟩
  have hRedMass : ∀ (m_DM m_N : ℝ), 0 < m_DM → 0 < m_N →
      0 < m_DM * m_N / (m_DM + m_N) ∧ m_DM * m_N / (m_DM + m_N) < m_N := by
    intro m_DM m_N hDM hN
    have hSumPos : 0 < m_DM + m_N := by linarith
    refine ⟨by positivity, ?_⟩
    rw [div_lt_iff₀ hSumPos]
    nlinarith
  refine ⟨hAmGm, hExcl, hRedMass, ?_⟩
  intro m_DM E_R hDM hE
  dsimp only
  have hμBounds := hRedMass m_DM 122 hDM (by norm_num)
  have hThr : f10RecoilThreshold (m_DM * 122 / (m_DM + 122)) (26 / 10000) < (5 / 10000 : ℝ) := by
    unfold f10RecoilThreshold
    have hLt := hμBounds.2
    nlinarith
  exact ⟨hThr, (hExcl 122 _ E_R (5 / 10000) (26 / 10000) (by norm_num) hμBounds.1 hE
    (by norm_num) (by norm_num) hThr).2.2⟩


/-! ## Section 4: Thermal Freeze-Out Scaling, Portal Suppression & Bullet Cluster Bound -/

/-- Inverse thermal freeze-out relic density scaling `Ω_DM h² = C_fo / ⟨σv⟩`. -/
noncomputable def f10RelicScaling (C_fo sv : ℝ) : ℝ :=
  C_fo / sv

/-- Axial-vector EFT portal scattering cross section scaling `σ_SD = k_norm * c_A² / Λ⁴`. -/
noncomputable def f10PortalCrossSection (k_norm c_A Λ : ℝ) : ℝ :=
  k_norm * c_A ^ 2 / Λ ^ 4

/-- Dark-matter self-interaction cross section per unit mass `σ_{χχ} / m_DM = (c_A² m_DM / Λ⁴) * conv`. -/
noncomputable def f10SelfScatterOverMass (c_A m_DM Λ conv : ℝ) : ℝ :=
  (c_A ^ 2 * m_DM / Λ ^ 4) * conv

/-- Headline 4 (`Phase 10 Track 10D` Thermal Freeze-Out Scaling & Bullet Cluster Bound):
    1. **Exact Inverse Freeze-Out Monotonicity:** For `C_fo > 0` and `0 < sv₁ < sv₂`,
       `0 < f10RelicScaling C_fo sv₂ < f10RelicScaling C_fo sv₁`, and rescaling `sv ↦ k * sv`
       scales relic density by `1 / k`;
    2. **Exact Portal Suppression Clearing `3.85×` LZ 2024:** For `k_norm > 0, c_A > 0, Λ > 0`:
       halving `c_A → c_A / 2` cuts `σ_SD` by exactly `1 / 4`, and raising `Λ → (1400 / 885) * Λ`
       cuts `σ_SD` by `(885 / 1400)^4 < 1 / 6` (clearing a `3.85×` exclusion with `> 1.5×` margin);
    3. **Universal Bullet Cluster Self-Interaction Bound (`σ/m < 0.1 cm²/g`):** For EVERY
       `0 < c_A ≤ 1`, `0 < m_DM ≤ 2000` (GeV), and `Λ ≥ 800` (GeV), with conservative conversion
       constant `conv = 2 / 10^5 GeV³ cm²/g` (strictly exceeding `(ħ c)² / (4π m_gram)`),
       `f10SelfScatterOverMass c_A m_DM Λ (2 / 10 ^ 5) < 1 / 10 ^ 12 < 1 / 10`. -/
theorem thm_f10_thermal_freezeout_and_bullet_bound :
    (∀ (C_fo sv1 sv2 : ℝ), 0 < C_fo → 0 < sv1 → sv1 < sv2 →
      0 < f10RelicScaling C_fo sv2 ∧ f10RelicScaling C_fo sv2 < f10RelicScaling C_fo sv1) ∧
    (∀ (C_fo sv k : ℝ), 0 < sv → 0 < k →
      f10RelicScaling C_fo (k * sv) = f10RelicScaling C_fo sv / k) ∧
    (∀ (k_norm c_A Λ : ℝ), 0 < k_norm → 0 < c_A → 0 < Λ →
      f10PortalCrossSection k_norm (c_A / 2) Λ = f10PortalCrossSection k_norm c_A Λ / 4 ∧
      f10PortalCrossSection k_norm c_A ((1400 / 885 : ℝ) * Λ) <
        f10PortalCrossSection k_norm c_A Λ / 6) ∧
    (∀ (c_A m_DM Λ : ℝ), 0 < c_A → c_A ≤ 1 → 0 < m_DM → m_DM ≤ 2000 → 800 ≤ Λ →
      f10SelfScatterOverMass c_A m_DM Λ (2 / (10 : ℝ) ^ 5) < 1 / (10 : ℝ) ^ 12 ∧
      f10SelfScatterOverMass c_A m_DM Λ (2 / (10 : ℝ) ^ 5) < (1 / 10 : ℝ)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro C_fo sv1 sv2 hC h1 h12
    have h2 : 0 < sv2 := lt_trans h1 h12
    unfold f10RelicScaling
    refine ⟨div_pos hC h2, ?_⟩
    rw [div_lt_div_iff₀ h2 h1]
    nlinarith
  · intro C_fo sv k hsv hk
    unfold f10RelicScaling
    field_simp [ne_of_gt hsv, ne_of_gt hk]
  · intro k_norm c_A Λ hk hc hL
    have hLne : Λ ≠ 0 := ne_of_gt hL
    unfold f10PortalCrossSection
    constructor
    · field_simp [hLne]
      ring
    · have hEq : k_norm * c_A ^ 2 / ((1400 / 885 : ℝ) * Λ) ^ 4 =
          ((885 / 1400 : ℝ) ^ 4) * (k_norm * c_A ^ 2 / Λ ^ 4) := by
        field_simp [hLne]
      have hFac : (885 / 1400 : ℝ) ^ 4 < (1 / 6 : ℝ) := by norm_num
      have hBasePos : 0 < k_norm * c_A ^ 2 / Λ ^ 4 := by positivity
      rw [hEq]
      nlinarith
  · intro c_A m_DM Λ hc0 hc1 hm0 hm1 hL
    have hLPos : 0 < Λ := by linarith
    have hL4Ge : (800 : ℝ) ^ 4 ≤ Λ ^ 4 := by
      have h2 : (800 : ℝ) ^ 2 ≤ Λ ^ 2 := by nlinarith
      have h4a : (800 : ℝ) ^ 4 = (800 : ℝ) ^ 2 * (800 : ℝ) ^ 2 := by ring
      have h4b : Λ ^ 4 = Λ ^ 2 * Λ ^ 2 := by ring
      rw [h4a, h4b]
      exact mul_le_mul h2 h2 (by norm_num) (sq_nonneg Λ)
    have hC2Le : c_A ^ 2 ≤ 1 := by nlinarith
    have hNumLe : c_A ^ 2 * m_DM ≤ 2000 := by nlinarith
    have hL4Pos : 0 < Λ ^ 4 := by positivity
    have hDivLe : c_A ^ 2 * m_DM / Λ ^ 4 ≤ 2000 / (800 : ℝ) ^ 4 := by
      rw [div_le_div_iff₀ hL4Pos (by norm_num : (0 : ℝ) < (800 : ℝ) ^ 4)]
      exact mul_le_mul hNumLe hL4Ge (by norm_num) (by norm_num)
    have hBound : f10SelfScatterOverMass c_A m_DM Λ (2 / (10 : ℝ) ^ 5) < 1 / (10 : ℝ) ^ 12 := by
      unfold f10SelfScatterOverMass
      have hNum : (2000 / (800 : ℝ) ^ 4) * (2 / (10 : ℝ) ^ 5) < 1 / (10 : ℝ) ^ 12 := by norm_num
      nlinarith
    exact ⟨hBound, lt_trans hBound (by norm_num)⟩


/-! ## Section 5: Unconditional `{3,4,3,4}` Steinberg Log-Periodic Frequency Bracket `ω_log ∈ (2.162, 2.163)` -/

/-- Exact `{3,4,3,4}` Steinberg growth characteristic polynomial `P(x) = x³ - 21 x² + 51 x - 23`. -/
def f10SteinbergPoly (x : ℝ) : ℝ :=
  x ^ 3 - 21 * x ^ 2 + 51 * x - 23

/-- Discrete-scale-invariance log-periodic frequency `ω_log(λ) = 2π / ln(λ)`. -/
noncomputable def f10OmegaLog (lam : ℝ) : ℝ :=
  2 * Real.pi / Real.log lam

/-- Headline 5 (`Phase 10 Track 10D` Exact `{3,4,3,4}` Log-Periodic Frequency Bracket):
    Bridging directly to `Vibe.CuspGrowth.thm_cusp_and_ball_growth_rate_bounds`:
    1. **Sign Change & Unique Existence of `λ_{3434}`:** Casts `thm_cusp_and_ball_growth_rate_bounds.2.2`
       to `ℝ` (`P(18.2787) < 0 < P(18.2788)`) and proves via IVT (`intermediate_value_Ioo`) and
       strict monotonicity on `(18, ∞)` that a UNIQUE real root `λ_{3434} ∈ (18.2787, 18.2788)`
       solves `λ³ - 21 λ² + 51 λ - 23 = 0`;
    2. **Unconditional Logarithm, Frequency & BH Echo Brackets:** For EVERY `λ ∈ (18.2787, 18.2788)`:
       - `2.9056 < Real.log λ < 2.9059`,
       - `2.162 < f10OmegaLog λ < 2.163` (`ω_log = 2π / ln λ ≈ 2.1623`),
       - `2 * Real.log λ = 4 * Real.pi / f10OmegaLog λ` and `5.811 < 2 * Real.log λ < 5.812`
         (fundamental single-shell tortoise ringdown echo delay `Δt_echo^{(1)} / (2 G M / c³)`);
    3. **Combined `{3,4,3,4}` Existence Witness:** There exists `λ` solving `f10SteinbergPoly λ = 0`
       with `18.2787 < λ < 18.2788` and `2.162 < f10OmegaLog λ < 2.163`. -/
theorem thm_f10_omega_log_steinberg_bracket :
    (f10SteinbergPoly (182787 / 10000) < 0 ∧ 0 < f10SteinbergPoly (182788 / 10000)) ∧
    (∀ (x y : ℝ), 18 < x → x < y → f10SteinbergPoly x < f10SteinbergPoly y) ∧
    (∀ (lam : ℝ), (182787 / 10000 : ℝ) < lam → lam < (182788 / 10000 : ℝ) →
      (29056 / 10000 : ℝ) < Real.log lam ∧
      Real.log lam < (29059 / 10000 : ℝ) ∧
      (2162 / 1000 : ℝ) < f10OmegaLog lam ∧
      f10OmegaLog lam < (2163 / 1000 : ℝ) ∧
      2 * Real.log lam = 4 * Real.pi / f10OmegaLog lam ∧
      (5811 / 1000 : ℝ) < 2 * Real.log lam ∧
      2 * Real.log lam < (5812 / 1000 : ℝ)) ∧
    (∃ (lam : ℝ),
      (182787 / 10000 : ℝ) < lam ∧
      lam < (182788 / 10000 : ℝ) ∧
      f10SteinbergPoly lam = 0 ∧
      (2162 / 1000 : ℝ) < f10OmegaLog lam ∧
      f10OmegaLog lam < (2163 / 1000 : ℝ)) := by
  have hCuspCert := thm_cusp_and_ball_growth_rate_bounds.2.2
  have hLoIntZ :
      (182787 : ℤ) * 182787 * 182787 - 21 * 10000 * 182787 * 182787 +
        51 * 10000 * 10000 * 182787 - 23 * 10000 * 10000 * 10000 < 0 := hCuspCert.1
  have hHiIntZ :
      (0 : ℤ) < (182788 : ℤ) * 182788 * 182788 - 21 * 10000 * 182788 * 182788 +
        51 * 10000 * 10000 * 182788 - 23 * 10000 * 10000 * 10000 := hCuspCert.2
  have hLoIntR :
      (((182787 : ℤ) * 182787 * 182787 - 21 * 10000 * 182787 * 182787 +
        51 * 10000 * 10000 * 182787 - 23 * 10000 * 10000 * 10000 : ℤ) : ℝ) < 0 := by
    exact_mod_cast hLoIntZ
  have hHiIntR :
      (0 : ℝ) < (((182788 : ℤ) * 182788 * 182788 - 21 * 10000 * 182788 * 182788 +
        51 * 10000 * 10000 * 182788 - 23 * 10000 * 10000 * 10000 : ℤ) : ℝ) := by
    exact_mod_cast hHiIntZ
  have hLoEq : f10SteinbergPoly (182787 / 10000) =
      (((182787 : ℤ) * 182787 * 182787 - 21 * 10000 * 182787 * 182787 +
        51 * 10000 * 10000 * 182787 - 23 * 10000 * 10000 * 10000 : ℤ) : ℝ) / (10000 : ℝ) ^ 3 := by
    unfold f10SteinbergPoly
    norm_num
  have hHiEq : f10SteinbergPoly (182788 / 10000) =
      (((182788 : ℤ) * 182788 * 182788 - 21 * 10000 * 182788 * 182788 +
        51 * 10000 * 10000 * 182788 - 23 * 10000 * 10000 * 10000 : ℤ) : ℝ) / (10000 : ℝ) ^ 3 := by
    unfold f10SteinbergPoly
    norm_num
  have hLo : f10SteinbergPoly (182787 / 10000) < 0 := by
    rw [hLoEq, div_lt_iff₀ (by positivity : (0 : ℝ) < (10000 : ℝ) ^ 3), zero_mul]
    exact hLoIntR
  have hHi : 0 < f10SteinbergPoly (182788 / 10000) := by
    rw [hHiEq]
    exact div_pos hHiIntR (by positivity)
  have hMono : ∀ (x y : ℝ), 18 < x → x < y → f10SteinbergPoly x < f10SteinbergPoly y := by
    intro x y hx hxy
    have hy : 18 < y := lt_trans hx hxy
    have hDiff : f10SteinbergPoly y - f10SteinbergPoly x =
        (y - x) * (x ^ 2 + x * y + y ^ 2 - 21 * (x + y) + 51) := by
      unfold f10SteinbergPoly
      ring
    have hQuadPos : 0 < x ^ 2 + x * y + y ^ 2 - 21 * (x + y) + 51 := by
      have hQuadId : x ^ 2 + x * y + y ^ 2 - 21 * (x + y) + 51 =
          (x - 18) ^ 2 + (x - 18) * (y - 18) + (y - 18) ^ 2 +
            33 * (x - 18) + 33 * (y - 18) + 267 := by ring
      have hx0 : 0 < x - 18 := by linarith
      have hy0 : 0 < y - 18 := by linarith
      have hsq1 : 0 ≤ (x - 18) ^ 2 := sq_nonneg _
      have hsq2 : 0 ≤ (y - 18) ^ 2 := sq_nonneg _
      have hmul : 0 < (x - 18) * (y - 18) := mul_pos hx0 hy0
      linarith
    have hProdPos : 0 < (y - x) * (x ^ 2 + x * y + y ^ 2 - 21 * (x + y) + 51) :=
      mul_pos (by linarith) hQuadPos
    linarith
  have hBracket : ∀ (lam : ℝ), (182787 / 10000 : ℝ) < lam → lam < (182788 / 10000 : ℝ) →
      (29056 / 10000 : ℝ) < Real.log lam ∧
      Real.log lam < (29059 / 10000 : ℝ) ∧
      (2162 / 1000 : ℝ) < f10OmegaLog lam ∧
      f10OmegaLog lam < (2163 / 1000 : ℝ) ∧
      2 * Real.log lam = 4 * Real.pi / f10OmegaLog lam ∧
      (5811 / 1000 : ℝ) < 2 * Real.log lam ∧
      2 * Real.log lam < (5812 / 1000 : ℝ) := by
    intro lam hLamLo hLamHi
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
    have hOmLo : (2162 / 1000 : ℝ) < f10OmegaLog lam := by
      unfold f10OmegaLog
      rw [lt_div_iff₀ hLogPos]
      linarith
    have hOmHi : f10OmegaLog lam < (2163 / 1000 : ℝ) := by
      unfold f10OmegaLog
      rw [div_lt_iff₀ hLogPos]
      linarith
    have hEchoId : 2 * Real.log lam = 4 * Real.pi / f10OmegaLog lam := by
      unfold f10OmegaLog
      have hPiNe : Real.pi ≠ 0 := by linarith
      have hLogNe : Real.log lam ≠ 0 := ne_of_gt hLogPos
      have hOmNe : 2 * Real.pi / Real.log lam ≠ 0 :=
        div_ne_zero (mul_ne_zero two_ne_zero hPiNe) hLogNe
      field_simp [hPiNe, hLogNe, hOmNe]
      ring
    exact ⟨hLogLamLo, hLogLamHi, hOmLo, hOmHi, hEchoId, by linarith, by linarith⟩
  have hCont : Continuous f10SteinbergPoly := by
    change Continuous fun x : ℝ => x ^ 3 - 21 * x ^ 2 + 51 * x - 23
    fun_prop
  have hIvt := intermediate_value_Ioo
    (by norm_num : (182787 / 10000 : ℝ) ≤ 182788 / 10000)
    hCont.continuousOn
    (show (0 : ℝ) ∈ Set.Ioo (f10SteinbergPoly (182787 / 10000)) (f10SteinbergPoly (182788 / 10000))
      from ⟨hLo, hHi⟩)
  rcases hIvt with ⟨lam0, ⟨hLam0Lo, hLam0Hi⟩, hRoot0⟩
  have hBr0 := hBracket lam0 hLam0Lo hLam0Hi
  exact ⟨⟨hLo, hHi⟩, hMono, hBracket, ⟨lam0, hLam0Lo, hLam0Hi, hRoot0, hBr0.2.2.1, hBr0.2.2.2.1⟩⟩


/-! ## Section 6: Honest Tier A / Tier B / Tier C Connected-Cosmology Boundary -/

/-- First potential slow-roll parameter `ε_V = (M_Pl² / 2) * (V' / V)²`. -/
noncomputable def f10SlowRollEps (M_Pl V V' : ℝ) : ℝ :=
  (M_Pl ^ 2 / 2) * (V' / V) ^ 2

/-- Second potential slow-roll parameter `η_V = M_Pl² * (V'' / V)`. -/
noncomputable def f10SlowRollEta (M_Pl V V'' : ℝ) : ℝ :=
  M_Pl ^ 2 * (V'' / V)

/-- Slow-roll scalar spectral tilt `n_s = 1 - 6 ε_V + 2 η_V`. -/
noncomputable def f10SpectralTilt (M_Pl V V' V'' : ℝ) : ℝ :=
  1 - 6 * f10SlowRollEps M_Pl V V' + 2 * f10SlowRollEta M_Pl V V''

/-- Slow-roll tensor-to-scalar ratio `r = 16 ε_V`. -/
noncomputable def f10TensorToScalar (M_Pl V V' : ℝ) : ℝ :=
  16 * f10SlowRollEps M_Pl V V'

/-- Slow-roll Friedmann Hubble rate squared `H²(V) = V / (3 M_Pl²)`. -/
noncomputable def f10SlowRollHubbleSq (M_Pl V : ℝ) : ℝ :=
  V / (3 * M_Pl ^ 2)

/-- Gibbons-Hawking de Sitter horizon entropy `S_dS(G, H) = π / (G H²)`. -/
noncomputable def f10DeSitterEntropy (G H : ℝ) : ℝ :=
  Real.pi / (G * H ^ 2)

/-- Headline 6 (`Phase 10 Track 10D` Honest Tier-C Connected-Cosmology Boundary):
    Cleanly separates what is machine-proved (Tier A) and phenomenologically viable (Tier B) from
    what remains explicitly open (Tier C, zero overclaims):
    1. **Tier A Certified Core:** Canonical thawing slope `w_a < 0` opposes `{3,4,3,4}` Cheeger HDE
       `w_a > 1/5`, and the unique `{3,4,3,4}` Steinberg root satisfies `ω_log ∈ (2.162, 2.163)`;
    2. **Tier B Phenomenological Consistency Windows:** BBN decoupled-scalar `ΔN_eff` cube-power
       bound `(4/7)³ (1075/10675)⁴ < (5/100)³` (`ΔN_eff < 0.05`), a `> 5`-decade leptogenesis-to-BK18
       reheating window (`5 × 10^{10} * 10^5 < 5.7 × 10^{15}`), and Starobinsky `r(56) < 0.036`;
    3. **Tier C Explicit Open-Frontier Underdetermination & Holographic Entropy Hierarchy:**
       - **Unimodular `Λ_int` Underdetermination:** For ANY two distinct cosmological constants
         `Λ₁ ≠ Λ₂`, `frUnimodCov g gInv (Λ₁ • g + T_rad + T_mat) = frUnimodCov g gInv (Λ₂ • g + T_rad + T_mat)`
         identically, proving unimodular projection alone does not fix `Λ_int`;
       - **Exact Slow-Roll Potential-Amplitude Rescaling Invariance:** For ANY `M_Pl > 0`, `V > 0`,
         arbitrary derivatives `(V', V'')`, and ANY positive amplitude rescaling `c > 0`,
         `ε_V(c V, c V') = ε_V(V, V')`, `η_V(c V, c V'') = η_V(V, V'')`,
         `n_s(c V, c V', c V'') = n_s(V, V', V'')`, and `r(c V, c V') = r(V, V')`, while the
         inflationary energy scale `H²(c V) = c * H²(V)` scales linearly with `c` (proving dimensionless
         shape observables alone underdetermine the inflationary energy scale);
       - **Gibbons-Hawking Holographic Entropy Hierarchy:** For ANY `G > 0` and `0 < H_0 < H_inf`,
         `0 < S_dS(G, H_inf) < S_dS(G, H_0)` with exact ratio
         `S_dS(G, H_0) / S_dS(G, H_inf) = (H_inf / H_0)²`, so `H_inf / H_0 ≥ 10^{55}` enforces
         `S_dS(G, H_0) / S_dS(G, H_inf) ≥ 10^{110}` (leaving the low-entropy Big Bang Past Hypothesis
         explicitly open at Tier C). -/
theorem thm_f10_tier_c_cosmo_boundary :
    (∀ (h_R w0 : ℝ), (17 : ℝ) / 18 < h_R → h_R ≤ 1 → -(1 : ℝ) < w0 → w0 < -(1 / 3 : ℝ) →
      f10ThawingWa w0 < 0 ∧ 0 < f9HdeWa ((685 : ℝ) / 1000) (Real.sqrt h_R)) ∧
    (∃ (lam : ℝ),
      (182787 / 10000 : ℝ) < lam ∧ lam < (182788 / 10000 : ℝ) ∧
      f10SteinbergPoly lam = 0 ∧
      (2162 / 1000 : ℝ) < f10OmegaLog lam ∧ f10OmegaLog lam < (2163 / 1000 : ℝ)) ∧
    (((4 / 7 : ℝ) ^ 3 * (1075 / 10675 : ℝ) ^ 4 < (5 / 100 : ℝ) ^ 3) ∧
      ((5 : ℝ) * (10 : ℝ) ^ 10 * (10 : ℝ) ^ 5 < (57 : ℝ) * (10 : ℝ) ^ 14) ∧
      ((12 : ℝ) / (56 : ℝ) ^ 2 < (36 / 1000 : ℝ))) ∧
    (∀ (g gInv T_rad T_mat : Matrix (Fin 4) (Fin 4) ℝ) (Λ1 Λ2 : ℝ),
      gInv * g = 1 →
      frUnimodCov g gInv (Λ1 • g + T_rad + T_mat) =
        frUnimodCov g gInv (Λ2 • g + T_rad + T_mat)) ∧
    (∀ (M_Pl V V' V'' c : ℝ), 0 < M_Pl → 0 < V → 0 < c →
      f10SlowRollEps M_Pl (c * V) (c * V') = f10SlowRollEps M_Pl V V' ∧
      f10SlowRollEta M_Pl (c * V) (c * V'') = f10SlowRollEta M_Pl V V'' ∧
      f10SpectralTilt M_Pl (c * V) (c * V') (c * V'') = f10SpectralTilt M_Pl V V' V'' ∧
      f10TensorToScalar M_Pl (c * V) (c * V') = f10TensorToScalar M_Pl V V' ∧
      f10SlowRollHubbleSq M_Pl (c * V) = c * f10SlowRollHubbleSq M_Pl V) ∧
    (∀ (G H_0 H_inf : ℝ), 0 < G → 0 < H_0 → H_0 < H_inf →
      0 < f10DeSitterEntropy G H_inf ∧
      f10DeSitterEntropy G H_inf < f10DeSitterEntropy G H_0 ∧
      f10DeSitterEntropy G H_0 / f10DeSitterEntropy G H_inf = (H_inf / H_0) ^ 2 ∧
      ((10 : ℝ) ^ 55 * H_0 ≤ H_inf →
        (10 : ℝ) ^ 110 ≤ f10DeSitterEntropy G H_0 / f10DeSitterEntropy G H_inf)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro h_R w0 hRLo hRHi hwLo hwHi
    have h := thm_f10_thawing_quintessence_sign.2.2 h_R w0 hRLo hRHi hwLo hwHi
    exact ⟨h.1, h.2.1⟩
  · exact thm_f10_omega_log_steinberg_bracket.2.2.2
  · exact ⟨by norm_num, by norm_num, by norm_num⟩
  · intro g gInv T_rad T_mat Λ1 Λ2 hInv
    have h1 := (thm_f9_cc_unimodular_covariant_conservation_split.1 g gInv T_rad T_mat Λ1 hInv).2
    have h2 := (thm_f9_cc_unimodular_covariant_conservation_split.1 g gInv T_rad T_mat Λ2 hInv).2
    rw [h1, h2]
  · intro M_Pl V V' V'' c hM hV hc
    have hVne : V ≠ 0 := ne_of_gt hV
    have hcne : c ≠ 0 := ne_of_gt hc
    have hDenHPos : 0 < 3 * M_Pl ^ 2 := by positivity
    have hDenHNe : 3 * M_Pl ^ 2 ≠ 0 := ne_of_gt hDenHPos
    have hDiv : ∀ (a : ℝ), (c * a) / (c * V) = a / V := by
      intro a
      rw [div_eq_iff (mul_ne_zero hcne hVne)]
      calc
        c * a = c * ((a / V) * V) := by rw [div_mul_cancel₀ a hVne]
        _ = (a / V) * (c * V) := by ring
    have hEps : f10SlowRollEps M_Pl (c * V) (c * V') = f10SlowRollEps M_Pl V V' := by
      unfold f10SlowRollEps
      rw [hDiv V']
    have hEta : f10SlowRollEta M_Pl (c * V) (c * V'') = f10SlowRollEta M_Pl V V'' := by
      unfold f10SlowRollEta
      rw [hDiv V'']
    have hNs : f10SpectralTilt M_Pl (c * V) (c * V') (c * V'') = f10SpectralTilt M_Pl V V' V'' := by
      unfold f10SpectralTilt
      rw [hEps, hEta]
    have hR : f10TensorToScalar M_Pl (c * V) (c * V') = f10TensorToScalar M_Pl V V' := by
      unfold f10TensorToScalar
      rw [hEps]
    have hH : f10SlowRollHubbleSq M_Pl (c * V) = c * f10SlowRollHubbleSq M_Pl V := by
      unfold f10SlowRollHubbleSq
      rw [div_eq_iff hDenHNe]
      calc
        c * V = c * (V / (3 * M_Pl ^ 2) * (3 * M_Pl ^ 2)) := by rw [div_mul_cancel₀ V hDenHNe]
        _ = c * (V / (3 * M_Pl ^ 2)) * (3 * M_Pl ^ 2) := by ring
    exact ⟨hEps, hEta, hNs, hR, hH⟩
  · intro G H_0 H_inf hG hH0 hHlt
    have hHinf : 0 < H_inf := lt_trans hH0 hHlt
    have hPiPos : (0 : ℝ) < Real.pi := by linarith [Real.pi_gt_d6]
    have hDen0 : 0 < G * H_0 ^ 2 := by positivity
    have hDenInf : 0 < G * H_inf ^ 2 := by positivity
    have hSInfPos : 0 < f10DeSitterEntropy G H_inf := by
      unfold f10DeSitterEntropy
      exact div_pos hPiPos hDenInf
    have hSLt : f10DeSitterEntropy G H_inf < f10DeSitterEntropy G H_0 := by
      unfold f10DeSitterEntropy
      rw [div_lt_div_iff₀ hDenInf hDen0]
      have hSqLt : H_0 ^ 2 < H_inf ^ 2 := by nlinarith
      have hGLt : G * H_0 ^ 2 < G * H_inf ^ 2 := mul_lt_mul_of_pos_left hSqLt hG
      exact mul_lt_mul_of_pos_left hGLt hPiPos
    have hRatio : f10DeSitterEntropy G H_0 / f10DeSitterEntropy G H_inf = (H_inf / H_0) ^ 2 := by
      unfold f10DeSitterEntropy
      have hH0Ne : H_0 ≠ 0 := ne_of_gt hH0
      have hDen0Ne : G * H_0 ^ 2 ≠ 0 := ne_of_gt hDen0
      have hDenInfNe : G * H_inf ^ 2 ≠ 0 := ne_of_gt hDenInf
      have hSInfNe : Real.pi / (G * H_inf ^ 2) ≠ 0 := div_ne_zero (ne_of_gt hPiPos) hDenInfNe
      have hSqCancel : (H_inf / H_0) ^ 2 * H_0 ^ 2 = H_inf ^ 2 := by
        calc
          (H_inf / H_0) ^ 2 * H_0 ^ 2 = (H_inf / H_0 * H_0) * (H_inf / H_0 * H_0) := by ring
          _ = H_inf * H_inf := by rw [div_mul_cancel₀ H_inf hH0Ne]
          _ = H_inf ^ 2 := by ring
      rw [div_eq_iff hSInfNe, div_eq_iff hDen0Ne]
      calc
        Real.pi = Real.pi / (G * H_inf ^ 2) * (G * H_inf ^ 2) :=
          (div_mul_cancel₀ Real.pi hDenInfNe).symm
        _ = Real.pi / (G * H_inf ^ 2) * (G * ((H_inf / H_0) ^ 2 * H_0 ^ 2)) := by
          rw [hSqCancel]
        _ = (H_inf / H_0) ^ 2 * (Real.pi / (G * H_inf ^ 2)) * (G * H_0 ^ 2) := by ring
    refine ⟨hSInfPos, hSLt, hRatio, ?_⟩
    intro hGap
    have hRatGe : (10 : ℝ) ^ 55 ≤ H_inf / H_0 := by
      rw [le_div_iff₀ hH0]
      exact hGap
    have h10Nonneg : (0 : ℝ) ≤ (10 : ℝ) ^ 55 := by positivity
    have hRatNonneg : (0 : ℝ) ≤ H_inf / H_0 := le_trans h10Nonneg hRatGe
    have hSqGe : ((10 : ℝ) ^ 55) ^ 2 ≤ (H_inf / H_0) ^ 2 := by
      rw [sq, sq]
      exact mul_le_mul hRatGe hRatGe h10Nonneg hRatNonneg
    have h110 : ((10 : ℝ) ^ 55) ^ 2 = (10 : ℝ) ^ 110 := by
      rw [← pow_mul]
    rw [hRatio, ← h110]
    exact hSqGe

end Frontier10
end Vibe

end
