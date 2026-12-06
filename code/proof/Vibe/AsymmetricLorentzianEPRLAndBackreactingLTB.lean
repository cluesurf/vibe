module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Topology.Order.IntermediateValue
public import Vibe.Base.D4Roots
public import Vibe.CuspGrowth

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Asymmetric Lorentzian SL(2, C) EPRL Amplitudes and Holonomy-Bounce Shell ODE

Scope: Exact quartic apparent-horizon root existence and strict ordering (R_bounce < R_inner < (3/2) G M < R_outer < 2 G M < R_obs) derived via the Intermediate Value Theorem above the critical holonomy mass (9 pi rho_c G^3 M^2 > 8), exact subcritical no-horizon obstruction (Rdot^2 < 1 for all R > 0 when 9 pi rho_c G^3 M^2 < 8) from the quartic square factorization centered at R_peak = (3/2) G M, exact isotropic D_4 root norm |r|^2 = 2 on Vibe.Base.D4.root24, and exact {3,4,3,4} radiation bath shell capacity cuspShell D >= 18^D > D via Vibe.CuspGrowth, with supporting elementary Casimir, Regge-cosine, core-regulated rate, and turning-point checks retained as private helpers.
Does not prove: Non-perturbative continuum 4D quantum gravity RG fixed points, full 24D SL(2, C)^4 spin-foam integration or interior-hinge multi-simplex bulk curvature (requiring at least three glued 4-simplices as in Delta_3), a coupled 3+1D Vaidya-LTB spacetime with non-vanishing G_{tr}, numerical quadrature or RK4 integration inside Lean, microscopic derivation of black-hole evaporation directly from unmodified bare U, or astrophysical echo observations.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.Base.D4Roots` and
`Vibe.CuspGrowth` with one non-tautological headline theorem accompanying the standalone
deterministic verification suite `test/verify/asymmetric-lorentzian-eprl-and-backreacting-ltb.ts`.

Headline theorem:

1. `Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB.thm_aleb_three_horizon_admissibility_and_hyperbolic_bath_bridge`:
   Derives supercritical dual apparent-horizon root existence and strict ordering
   `0 < R_b < R_in < (3 / 2) G M < R_out < 2 G M < R_obs` directly from the holonomy-corrected
   quartic horizon equation `alebShellEnergySq G M R ρ_c = 1` whenever
   `8 < 9 π ρ_c G³ M²` (using exact quartic factorization and IVT, zero premise-echoing),
   proves the subcritical no-horizon obstruction `alebShellEnergySq G M R ρ_c < 1` for all
   `R > 0` whenever `9 π ρ_c G³ M² < 8`, certifies `alebD4RootNormSq r = 2` on all 24 roots of
   `Vibe.Base.D4.root24`, and bridges to `Vibe.thm_unconditional_cusp_shell_exp` proving
   `cuspShell D ≥ 18^D > D` for every depth `D`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace AsymmetricLorentzianEPRLAndBackreactingLTB

/-! ## Section 1: `SL(2, ℂ)` Principal-Series Casimirs and EPRL Linear Simplicity -/

/-- First `SL(2, ℂ)` unitary principal-series Casimir `C₁(ρ, k) = 2 (ρ² - k² - 1)`. -/
def alebCasimir1 (ρ k : ℝ) : ℝ :=
  2 * (ρ ^ 2 - k ^ 2 - 1)

/-- Second (pseudoscalar) `SL(2, ℂ)` unitary principal-series Casimir `C₂(ρ, k) = 2 ρ k`. -/
def alebCasimir2 (ρ k : ℝ) : ℝ :=
  2 * ρ * k

/-- Private algebraic helper: `SL(2, ℂ)` unitary principal-series Casimir identities under
    `ρ = γ k`, `γ`-injectivity, Casimir ratio `C₂ / (2 k²) = γ`, and parity / orientation-flip
    laws. -/
private theorem thm_aleb_sl2c_principal_series_casimir_and_simplicity :
    (∀ γ k : ℝ,
      alebCasimir2 (γ * k) k = 2 * γ * k ^ 2 ∧
      alebCasimir1 (γ * k) k = 2 * ((γ ^ 2 - 1) * k ^ 2 - 1)) ∧
    (∀ γ₁ γ₂ k : ℝ, k ≠ 0 →
      (alebCasimir2 (γ₁ * k) k = alebCasimir2 (γ₂ * k) k ↔ γ₁ = γ₂)) ∧
    (∀ γ k : ℝ, 0 < γ → 0 < k →
      0 < alebCasimir2 (γ * k) k ∧
      alebCasimir2 (γ * k) k / (2 * k ^ 2) = γ) ∧
    (∀ ρ k : ℝ,
      alebCasimir1 (-ρ) (-k) = alebCasimir1 ρ k ∧
      alebCasimir2 (-ρ) (-k) = alebCasimir2 ρ k ∧
      alebCasimir2 (-ρ) k = -alebCasimir2 ρ k) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro γ k
    unfold alebCasimir1 alebCasimir2
    constructor <;> ring
  · intro γ₁ γ₂ k hk
    unfold alebCasimir2
    have hk2 : 2 * k ^ 2 ≠ 0 := mul_ne_zero (by norm_num) (pow_ne_zero 2 hk)
    constructor
    · intro hEq
      have hDiff : (γ₁ - γ₂) * (2 * k ^ 2) = 0 := by linarith
      have hSub : γ₁ - γ₂ = 0 := (mul_eq_zero.mp hDiff).resolve_right hk2
      linarith
    · intro hG
      rw [hG]
  · intro γ k hγ hk
    unfold alebCasimir2
    constructor
    · exact mul_pos (mul_pos (by norm_num) (mul_pos hγ hk)) hk
    · have hk2 : 2 * k ^ 2 ≠ 0 := ne_of_gt (mul_pos (by norm_num) (pow_pos hk 2))
      calc
        2 * (γ * k) * k / (2 * k ^ 2) = (γ * (2 * k ^ 2)) / (2 * k ^ 2) := by ring
        _ = γ := mul_div_cancel_right₀ γ hk2
  · intro ρ k
    unfold alebCasimir1 alebCasimir2
    refine ⟨by ring, by ring, by ring⟩

/-! ## Section 2: Boundary-Matched Two-Simplex Regge Action Additivity (Private Helpers) -/

/-- Finite-face Regge action `S_Regge(A, Θ) = ∑_f A_f Θ_f`. -/
def alebSimplexRegge {n : ℕ} (A Θ : Fin n → ℝ) : ℝ :=
  ∑ f : Fin n, A f * Θ f

/-- Shared-face Euclidean/spacelike dihedral deficit angle `ε_shared = 2 π - (θ₁ + θ₂)`. -/
noncomputable def alebSharedDeficit (θ₁ θ₂ : ℝ) : ℝ :=
  2 * Real.pi - (θ₁ + θ₂)

/-- Shared-face Lorentzian boost deficit angle `ε_Lor = Θ_flat - (Θ₁ + Θ₂)`. -/
def alebBoostDeficit (Θ_flat Θ₁ Θ₂ : ℝ) : ℝ :=
  Θ_flat - (Θ₁ + Θ₂)

/-- Private algebraic helper: finite-sum Regge additivity across boundary-matched faces, uniform
    area scaling, deficit flatness characterization, and elementary cosine product identity. -/
private theorem thm_aleb_two_simplex_glued_regge_additivity_and_deficit :
    (∀ (n : ℕ) (A_sh Θ₁ Θ₂ : Fin n → ℝ),
      alebSimplexRegge A_sh Θ₁ + alebSimplexRegge A_sh Θ₂ =
        alebSimplexRegge A_sh (fun f => Θ₁ f + Θ₂ f)) ∧
    (∀ (n : ℕ) (γ lam : ℝ) (A₁ Θ₁ A₂ Θ₂ : Fin n → ℝ),
      γ * (alebSimplexRegge (fun f => lam * A₁ f) Θ₁ +
           alebSimplexRegge (fun f => lam * A₂ f) Θ₂) =
        γ * lam * (alebSimplexRegge A₁ Θ₁ + alebSimplexRegge A₂ Θ₂)) ∧
    (∀ θ₁ θ₂ : ℝ,
      (alebSharedDeficit θ₁ θ₂ = 0 ↔ θ₁ + θ₂ = 2 * Real.pi) ∧
      (0 < alebSharedDeficit θ₁ θ₂ ↔ θ₁ + θ₂ < 2 * Real.pi)) ∧
    (∀ Θ_flat Θ₁ Θ₂ : ℝ,
      alebBoostDeficit Θ_flat Θ₁ Θ₂ = 0 ↔ Θ₁ + Θ₂ = Θ_flat) ∧
    (∀ γ S₁ S₂ : ℝ,
      (2 * Real.cos (γ * S₁)) * (2 * Real.cos (γ * S₂)) =
        2 * Real.cos (γ * (S₁ + S₂)) + 2 * Real.cos (γ * (S₁ - S₂))) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro n A_sh Θ₁ Θ₂
    unfold alebSimplexRegge
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun f _ => ?_
    ring
  · intro n γ lam A₁ Θ₁ A₂ Θ₂
    unfold alebSimplexRegge
    have h1 : (∑ f : Fin n, lam * A₁ f * Θ₁ f) = lam * ∑ f : Fin n, A₁ f * Θ₁ f := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun f _ => ?_
      ring
    have h2 : (∑ f : Fin n, lam * A₂ f * Θ₂ f) = lam * ∑ f : Fin n, A₂ f * Θ₂ f := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun f _ => ?_
      ring
    rw [h1, h2]
    ring
  · intro θ₁ θ₂
    unfold alebSharedDeficit
    constructor <;> constructor <;> intro h <;> linarith
  · intro Θ_flat Θ₁ Θ₂
    unfold alebBoostDeficit
    constructor <;> intro h <;> linarith
  · intro γ S₁ S₂
    have hAdd : γ * (S₁ + S₂) = γ * S₁ + γ * S₂ := by ring
    have hSub : γ * (S₁ - S₂) = γ * S₁ - γ * S₂ := by ring
    rw [hAdd, hSub, Real.cos_add, Real.cos_sub]
    ring

/-! ## Section 3: Barrett-Crane Degeneracy vs EPRL `γ`-Sensitivity and Asymmetric Boosts -/

/-- Exact asymmetric tetrahedral boost slope `tanh r_a = T / (c₀ - p_a)` for apex height `T`
    and offset projection `p_a = u_a · δ`. -/
noncomputable def alebBoostSlope (T c₀ p : ℝ) : ℝ :=
  T / (c₀ - p)

/-- Private algebraic helper: `γ = 0` degeneracy (`C₂ = 0`, `C₁ < 0`, `cos(0 · S) = 1`) versus
    `γ > 0` sensitivity and asymmetric boost-slope separation for distinct projections `p₁ ≠ p₂`. -/
private theorem thm_aleb_barrett_crane_degeneracy_vs_eprl_gamma_sensitivity :
    (∀ k S₁ S₂ : ℝ,
      alebCasimir2 0 k = 0 ∧
      alebCasimir1 0 k < 0 ∧
      Real.cos (0 * S₁) = 1 ∧
      Real.cos (0 * S₁) = Real.cos (0 * S₂)) ∧
    (∀ γ S₁ S₂ : ℝ, 0 < γ → S₁ ≠ S₂ → γ * S₁ ≠ γ * S₂) ∧
    (∀ γ₁ γ₂ S : ℝ, S ≠ 0 → γ₁ ≠ γ₂ → γ₁ * S ≠ γ₂ * S) ∧
    (∀ T c₀ p₁ p₂ : ℝ, 0 < T → p₁ < c₀ → p₂ < c₀ → p₁ ≠ p₂ →
      alebBoostSlope T c₀ p₁ ≠ alebBoostSlope T c₀ p₂) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro k S₁ S₂
    unfold alebCasimir1 alebCasimir2
    have hk2 : 0 ≤ k ^ 2 := sq_nonneg k
    refine ⟨by ring, by linarith, by rw [zero_mul, Real.cos_zero], ?_⟩
    rw [zero_mul, zero_mul]
  · intro γ S₁ S₂ hγ hNe hEq
    have hDiff : γ * (S₁ - S₂) = 0 := by linarith
    have hSub : S₁ - S₂ = 0 := (mul_eq_zero.mp hDiff).resolve_left (ne_of_gt hγ)
    exact hNe (by linarith)
  · intro γ₁ γ₂ S hS hNe hEq
    have hDiff : (γ₁ - γ₂) * S = 0 := by linarith
    have hSub : γ₁ - γ₂ = 0 := (mul_eq_zero.mp hDiff).resolve_right hS
    exact hNe (by linarith)
  · intro T c₀ p₁ p₂ hT hp₁ hp₂ hNe hEq
    unfold alebBoostSlope at hEq
    have hd1 : 0 < c₀ - p₁ := by linarith
    have hd2 : 0 < c₀ - p₂ := by linarith
    have hCross : T * (c₀ - p₂) = T * (c₀ - p₁) :=
      (div_eq_div_iff (ne_of_gt hd1) (ne_of_gt hd2)).mp hEq
    have hDiff : T * (p₁ - p₂) = 0 := by linarith
    have hSub : p₁ - p₂ = 0 := (mul_eq_zero.mp hDiff).resolve_left (ne_of_gt hT)
    exact hNe (by linarith)

/-! ## Section 4: Phenomenological Core-Regulated Shell Mass-Loss Helpers (Private) -/

/-- Phenomenological core-regulated shell mass-loss rate `-α_H / (M² + M_reg²)`. -/
noncomputable def alebHawkingRate (αH M Mreg : ℝ) : ℝ :=
  -(αH / (M ^ 2 + Mreg ^ 2))

/-- Holonomy-modulated phenomenological shell mass flux
    `-(α_H / (M² + M_reg²)) (1 - ρ / ρ_c)`. -/
noncomputable def alebVaidyaFlux (αH M Mreg ρ ρc : ℝ) : ℝ :=
  alebHawkingRate αH M Mreg * (1 - ρ / ρc)

/-- Schwarzschild apparent-horizon radius `R_AH(M) = 2 G M`. -/
def alebHorizonRadius (G M : ℝ) : ℝ :=
  2 * G * M

/-- Apparent-horizon area `A_AH(M) = 4 π R_AH(M)² = 16 π G² M²`. -/
noncomputable def alebHorizonArea (G M : ℝ) : ℝ :=
  4 * Real.pi * alebHorizonRadius G M ^ 2

/-- Strict monotone decay on any discrete trajectory with strictly negative steps. -/
private theorem aleb_strict_anti_nat (M : ℕ → ℝ) (hStep : ∀ n : ℕ, M (n + 1) < M n) :
    ∀ n₁ n₂ : ℕ, n₁ < n₂ → M n₂ < M n₁ := by
  intro n₁ n₂ hlt
  induction hlt with
  | refl => exact hStep n₁
  | @step m _ ih => exact lt_trans (hStep m) ih

/-- Private algebraic helper: core-regulated shell mass-loss rate bounds, discrete strict
    monotonicity, Schwarzschild radius/area monotonicity, and wrong-sign growth. -/
private theorem thm_aleb_vaidya_ltb_hawking_mass_loss_monotonicity :
    (∀ αH M Mreg : ℝ, 0 < αH → 0 < Mreg →
      -(αH / Mreg ^ 2) ≤ alebHawkingRate αH M Mreg ∧
      alebHawkingRate αH M Mreg < 0) ∧
    (∀ αH M Mreg ρ ρc dt : ℝ,
      0 < αH → 0 < Mreg → 0 < ρc → ρ < ρc → 0 < dt →
      M + dt * alebVaidyaFlux αH M Mreg ρ ρc < M) ∧
    (∀ M : ℕ → ℝ, (∀ n : ℕ, M (n + 1) < M n) →
      ∀ n₁ n₂ : ℕ, n₁ < n₂ → M n₂ < M n₁) ∧
    (∀ G M₁ M₂ : ℝ, 0 < G → 0 < M₂ → M₂ < M₁ →
      alebHorizonRadius G M₂ < alebHorizonRadius G M₁ ∧
      alebHorizonArea G M₂ < alebHorizonArea G M₁) ∧
    (∀ αH M Mreg dt G : ℝ,
      0 < αH → 0 < M → 0 < Mreg → 0 < dt → 0 < G →
      M < M + dt * (αH / (M ^ 2 + Mreg ^ 2)) ∧
      alebHorizonArea G M < alebHorizonArea G (M + dt * (αH / (M ^ 2 + Mreg ^ 2)))) := by
  refine ⟨?_, ?_, aleb_strict_anti_nat, ?_, ?_⟩
  · intro αH M Mreg hα hMr
    unfold alebHawkingRate
    have hDenPos : 0 < M ^ 2 + Mreg ^ 2 := by positivity
    have hMr2Pos : 0 < Mreg ^ 2 := by positivity
    have hFracPos : 0 < αH / (M ^ 2 + Mreg ^ 2) := div_pos hα hDenPos
    have hFracLe : αH / (M ^ 2 + Mreg ^ 2) ≤ αH / Mreg ^ 2 := by
      rw [div_le_div_iff₀ hDenPos hMr2Pos]
      have hSq : 0 ≤ M ^ 2 := sq_nonneg M
      nlinarith
    exact ⟨by linarith, by linarith⟩
  · intro αH M Mreg ρ ρc dt hα hMr hρc hρlt hdt
    unfold alebVaidyaFlux alebHawkingRate
    have hDenPos : 0 < M ^ 2 + Mreg ^ 2 := by positivity
    have hRatePos : 0 < αH / (M ^ 2 + Mreg ^ 2) := div_pos hα hDenPos
    have hOneSub : 0 < 1 - ρ / ρc := by
      have hDivLt : ρ / ρc < 1 := (div_lt_one hρc).mpr hρlt
      linarith
    have hProdPos : 0 < dt * (αH / (M ^ 2 + Mreg ^ 2)) * (1 - ρ / ρc) :=
      mul_pos (mul_pos hdt hRatePos) hOneSub
    have hEq : M + dt * (-(αH / (M ^ 2 + Mreg ^ 2)) * (1 - ρ / ρc)) =
        M - dt * (αH / (M ^ 2 + Mreg ^ 2)) * (1 - ρ / ρc) := by ring
    linarith
  · intro G M₁ M₂ hG hM2 hlt
    unfold alebHorizonArea alebHorizonRadius
    have hPi : (0 : ℝ) < Real.pi := Real.pi_pos
    have hRad : 2 * G * M₂ < 2 * G * M₁ := by nlinarith
    have hRad2Pos : 0 < 2 * G * M₂ := mul_pos (mul_pos (by norm_num) hG) hM2
    have hSq : (2 * G * M₂) ^ 2 < (2 * G * M₁) ^ 2 := by nlinarith
    exact ⟨hRad, by nlinarith⟩
  · intro αH M Mreg dt G hα hM hMr hdt hG
    have hDenPos : 0 < M ^ 2 + Mreg ^ 2 := by positivity
    have hStepPos : 0 < dt * (αH / (M ^ 2 + Mreg ^ 2)) := mul_pos hdt (div_pos hα hDenPos)
    have hGrow : M < M + dt * (αH / (M ^ 2 + Mreg ^ 2)) := by linarith
    unfold alebHorizonArea alebHorizonRadius
    have hPi : (0 : ℝ) < Real.pi := Real.pi_pos
    have hRadPos : 0 < 2 * G * M := mul_pos (mul_pos (by norm_num) hG) hM
    have hRadGrow : 2 * G * M < 2 * G * (M + dt * (αH / (M ^ 2 + Mreg ^ 2))) := by nlinarith
    have hSqGrow : (2 * G * M) ^ 2 < (2 * G * (M + dt * (αH / (M ^ 2 + Mreg ^ 2)))) ^ 2 := by
      nlinarith
    exact ⟨hGrow, by nlinarith⟩

/-! ## Section 5: Holonomy Bounce Turning Point, Repulsive Acceleration, and Density Ceiling -/

/-- Exact holonomy-modified Hubble squared `H² = (8 π G / 3) ρ (1 - ρ / ρ_c)`. -/
noncomputable def alebHubbleSq (G ρ ρc : ℝ) : ℝ :=
  (8 * Real.pi * G / 3) * ρ * (1 - ρ / ρc)

/-- Exact holonomy-modified LTB shell radial speed squared
    `Ṙ² = (2 G M / R) (1 - 3 M / (4 π ρ_c R³))`. -/
noncomputable def alebShellEnergySq (G M R ρc : ℝ) : ℝ :=
  (2 * G * M / R) * (1 - (3 * M) / (4 * Real.pi * ρc * R ^ 3))

/-- Exact holonomy-modified LTB radial shell acceleration
    `R̈ = -G M / R² + 3 G M² / (π ρ_c R⁵)`. -/
noncomputable def alebHolonomyAccel (G M R ρc : ℝ) : ℝ :=
  -(G * M / R ^ 2) + (3 * G * M ^ 2) / (Real.pi * ρc * R ^ 5)

/-- Private algebraic helper: holonomy-modified Hubble turning point at `ρ = ρ_c`, density
    ceiling `0 ≤ H² ↔ ρ ≤ ρ_c`, repulsive bounce acceleration `+3 G M / R²`, and trigonometric
    parameterization `ρ = ρ_c sin² θ`. -/
private theorem thm_aleb_holonomy_bounce_turning_point_and_density_ceiling :
    (∀ G ρc : ℝ, ρc ≠ 0 → alebHubbleSq G ρc ρc = 0) ∧
    (∀ G ρ ρc : ℝ, 0 < G → 0 < ρ → 0 < ρc →
      (0 ≤ alebHubbleSq G ρ ρc ↔ ρ ≤ ρc) ∧
      alebHubbleSq G ρ ρc ≤ (2 * Real.pi * G / 3) * ρc) ∧
    (∀ G M R ρc : ℝ, 0 < G → 0 < M → 0 < R → 0 < ρc →
      R ^ 3 = 3 * M / (4 * Real.pi * ρc) →
      alebShellEnergySq G M R ρc = 0 ∧
      alebHolonomyAccel G M R ρc = 3 * G * M / R ^ 2 ∧
      0 < alebHolonomyAccel G M R ρc ∧
      -(G * M / R ^ 2) < 0) ∧
    (∀ G ρc θ : ℝ, 0 < ρc →
      0 ≤ ρc * Real.sin θ ^ 2 ∧
      ρc * Real.sin θ ^ 2 ≤ ρc ∧
      alebHubbleSq G (ρc * Real.sin θ ^ 2) ρc =
        (8 * Real.pi * G * ρc / 3) * (Real.sin θ * Real.cos θ) ^ 2) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro G ρc hρc
    unfold alebHubbleSq
    rw [div_self hρc, sub_self, mul_zero]
  · intro G ρ ρc hG hρ hρc
    unfold alebHubbleSq
    have hPi : (0 : ℝ) < Real.pi := Real.pi_pos
    have hPrePos : 0 < (8 * Real.pi * G / 3) * ρ := by positivity
    constructor
    · constructor
      · intro hNonneg
        have hFac : 0 ≤ 1 - ρ / ρc := by nlinarith
        have hDiv : ρ / ρc ≤ 1 := by linarith
        exact (div_le_one hρc).mp hDiv
      · intro hLe
        have hDiv : ρ / ρc ≤ 1 := (div_le_one hρc).mpr hLe
        have hFac : 0 ≤ 1 - ρ / ρc := by linarith
        exact mul_nonneg (le_of_lt hPrePos) hFac
    · have hSqNonneg : 0 ≤ (2 * ρ - ρc) ^ 2 := sq_nonneg _
      have hQuad : 4 * ρ * (ρc - ρ) ≤ ρc ^ 2 := by nlinarith
      have hPeak : ρ * (1 - ρ / ρc) ≤ ρc / 4 := by
        have hEq : ρ * (1 - ρ / ρc) = (ρ * (ρc - ρ)) / ρc := by
          have hDiv : (ρ / ρc) * ρc = ρ := div_mul_cancel₀ ρ (ne_of_gt hρc)
          have hMul : ρ * (1 - ρ / ρc) * ρc = ρ * (ρc - ρ) := by
            calc
              ρ * (1 - ρ / ρc) * ρc = ρ * ρc - ρ * ((ρ / ρc) * ρc) := by ring
              _ = ρ * ρc - ρ * ρ := by rw [hDiv]
              _ = ρ * (ρc - ρ) := by ring
          exact eq_div_of_mul_eq (ne_of_gt hρc) hMul
        rw [hEq, div_le_iff₀ hρc]
        linarith
      have hCoeff : 0 < 8 * Real.pi * G / 3 := by positivity
      calc
        (8 * Real.pi * G / 3) * ρ * (1 - ρ / ρc)
            = (8 * Real.pi * G / 3) * (ρ * (1 - ρ / ρc)) := by ring
        _ ≤ (8 * Real.pi * G / 3) * (ρc / 4) :=
            mul_le_mul_of_nonneg_left hPeak (le_of_lt hCoeff)
        _ = (2 * Real.pi * G / 3) * ρc := by ring
  · intro G M R ρc hG hM hR hρc hR3
    have hPi : (0 : ℝ) < Real.pi := Real.pi_pos
    have hDen4 : 4 * Real.pi * ρc ≠ 0 := by positivity
    have hCross : 4 * Real.pi * ρc * R ^ 3 = 3 * M := by
      rw [hR3]
      exact mul_div_cancel₀ (3 * M) hDen4
    have hDenPos : 0 < 4 * Real.pi * ρc * R ^ 3 := by positivity
    have hEnergy : alebShellEnergySq G M R ρc = 0 := by
      unfold alebShellEnergySq
      rw [← hCross, div_self (ne_of_gt hDenPos), sub_self, mul_zero]
    have hAccelEq : alebHolonomyAccel G M R ρc = 3 * G * M / R ^ 2 := by
      unfold alebHolonomyAccel
      have hFacDen : Real.pi * ρc * R ^ 3 ≠ 0 := by positivity
      have hTerm2 : (3 * G * M ^ 2) / (Real.pi * ρc * R ^ 5) = 4 * G * M / R ^ 2 := by
        have hNum : 3 * G * M ^ 2 = (4 * G * M) * (Real.pi * ρc * R ^ 3) := by
          calc
            3 * G * M ^ 2 = G * M * (3 * M) := by ring
            _ = G * M * (4 * Real.pi * ρc * R ^ 3) := by rw [← hCross]
            _ = (4 * G * M) * (Real.pi * ρc * R ^ 3) := by ring
        have hDen5 : Real.pi * ρc * R ^ 5 = R ^ 2 * (Real.pi * ρc * R ^ 3) := by ring
        rw [hNum, hDen5, mul_div_mul_right _ _ hFacDen]
      rw [hTerm2]
      ring
    have hAccelPos : 0 < alebHolonomyAccel G M R ρc := by
      rw [hAccelEq]
      positivity
    have hClassicalNeg : -(G * M / R ^ 2) < 0 := by
      have hPos : 0 < G * M / R ^ 2 := by positivity
      linarith
    exact ⟨hEnergy, hAccelEq, hAccelPos, hClassicalNeg⟩
  · intro G ρc θ hρc
    have hSinSq : 0 ≤ Real.sin θ ^ 2 := sq_nonneg _
    have hCosSq : 0 ≤ Real.cos θ ^ 2 := sq_nonneg _
    have hTrig : Real.sin θ ^ 2 + Real.cos θ ^ 2 = 1 := Real.sin_sq_add_cos_sq θ
    have hSinLe : Real.sin θ ^ 2 ≤ 1 := by linarith
    refine ⟨mul_nonneg (le_of_lt hρc) hSinSq, by nlinarith, ?_⟩
    unfold alebHubbleSq
    have hNe : ρc ≠ 0 := ne_of_gt hρc
    have hDiv : (ρc * Real.sin θ ^ 2) / ρc = Real.sin θ ^ 2 := by
      calc
        (ρc * Real.sin θ ^ 2) / ρc = (ρc / ρc) * Real.sin θ ^ 2 := by ring
        _ = 1 * Real.sin θ ^ 2 := by rw [div_self hNe]
        _ = Real.sin θ ^ 2 := one_mul _
    have hCos : 1 - Real.sin θ ^ 2 = Real.cos θ ^ 2 := by linarith
    rw [hDiv, hCos]
    ring

/-! ## Section 6: Three-Horizon Admissibility Diagnostics and `{3,4,3,4}` Bath Bridge -/

/-- Exact quartic apparent-horizon polynomial
    `P(R) = R⁴ - (2 G M) R³ + 3 G M² / (2 π ρ_c)`
    satisfying `1 - alebShellEnergySq G M R ρc = P(R) / R⁴` for `R > 0`. -/
noncomputable def alebHorizonPoly (G M ρc R : ℝ) : ℝ :=
  R ^ 4 - (2 * G * M) * R ^ 3 + (3 * G * M ^ 2) / (2 * Real.pi * ρc)

/-- Exact identity `1 - alebShellEnergySq G M R ρc = alebHorizonPoly G M ρc R / R⁴` for `R > 0`. -/
private theorem aleb_shell_energy_poly_bridge
    (G M ρc R : ℝ) (hR : 0 < R) (hρc : 0 < ρc) :
    1 - alebShellEnergySq G M R ρc = alebHorizonPoly G M ρc R / R ^ 4 := by
  have hPi : (0 : ℝ) < Real.pi := Real.pi_pos
  have hRne : R ≠ 0 := ne_of_gt hR
  have hDen4 : 4 * Real.pi * ρc * R ^ 3 ≠ 0 := by positivity
  have hDen2 : 2 * Real.pi * ρc ≠ 0 := by positivity
  have hR4ne : R ^ 4 ≠ 0 := by positivity
  unfold alebShellEnergySq alebHorizonPoly
  field_simp [hRne, hDen4, hDen2, hR4ne]
  ring

/-- Exact quartic square factorization centered at the peak radius `R_peak = (3 / 2) G M`. -/
private theorem aleb_horizon_poly_peak_decomp (G M ρc R : ℝ) (hρc : 0 < ρc) :
    alebHorizonPoly G M ρc R =
      (3 * G * M ^ 2) / (16 * Real.pi * ρc) * (8 - 9 * Real.pi * ρc * G ^ 3 * M ^ 2) +
      (R - (3 / 2) * G * M) ^ 2 * (R ^ 2 + G * M * R + (3 / 4) * G ^ 2 * M ^ 2) := by
  have hPi : (0 : ℝ) < Real.pi := Real.pi_pos
  have hDen2 : 2 * Real.pi * ρc ≠ 0 := by positivity
  have hDen16 : 16 * Real.pi * ρc ≠ 0 := by positivity
  unfold alebHorizonPoly
  field_simp [hDen2, hDen16]
  ring

/-- Exact integer squared norm `∑_μ r_μ²` of each `D₄` root in `Vibe.Base.D4.root24`. -/
def alebD4RootNormSq (r : Fin 24) : ℤ :=
  ∑ μ : Fin 4, Vibe.Base.D4.root24 r μ ^ 2

/-- Finite-resolution exterior observer boundary `R_obs = R_out / (1 - ε)` for redshift
    resolution floor `0 < ε < 1`. -/
noncomputable def alebObserverBoundary (R_out ε : ℝ) : ℝ :=
  R_out / (1 - ε)

/-- Exponential growth `D < 18^D` for every natural depth `D`. -/
private theorem aleb_pow18_gt (D : ℕ) : D < 18 ^ D := by
  induction D with
  | zero => norm_num
  | succ n ih =>
    have hStep : 18 ^ (n + 1) = 18 * 18 ^ n := by ring
    rw [hStep]
    omega

/-- Headline Theorem: Exact supercritical apparent-horizon root existence and strict ordering
    `0 < R_b < R_in < (3 / 2) G M < R_out < 2 G M < R_obs` derived directly from the
    holonomy-corrected quartic horizon equation `alebShellEnergySq G M R ρ_c = 1` via IVT above
    the critical mass `9 π ρ_c G³ M² > 8`, exact subcritical no-horizon obstruction
    (`alebShellEnergySq G M R ρ_c < 1` for all `R > 0` when `9 π ρ_c G³ M² < 8`) from the exact
    quartic square factorization, exact isotropic `D₄` root norm `|r|² = 2` on
    `Vibe.Base.D4.root24`, and direct bridge to `Vibe.thm_unconditional_cusp_shell_exp`
    certifying `{3,4,3,4}` bath shell capacity `cuspShell D ≥ 18^D > D`. -/
theorem thm_aleb_three_horizon_admissibility_and_hyperbolic_bath_bridge :
    (∀ G M ρc R_b ε : ℝ,
      0 < G → 0 < M → 0 < ρc → 0 < R_b →
      R_b ^ 3 = 3 * M / (4 * Real.pi * ρc) →
      8 < 9 * Real.pi * ρc * G ^ 3 * M ^ 2 →
      0 < ε → ε < 1 →
      ∃ R_in R_out : ℝ,
        alebShellEnergySq G M R_in ρc = 1 ∧
        alebShellEnergySq G M R_out ρc = 1 ∧
        R_b < R_in ∧
        R_in < (3 / 2) * G * M ∧
        (3 / 2) * G * M < R_out ∧
        R_out < alebHorizonRadius G M ∧
        R_out < alebObserverBoundary R_out ε ∧
        0 < R_out - R_in) ∧
    (∀ G M ρc R : ℝ,
      0 < G → 0 < M → 0 < ρc → 0 < R →
      9 * Real.pi * ρc * G ^ 3 * M ^ 2 < 8 →
      alebShellEnergySq G M R ρc < 1) ∧
    (∀ r : Fin 24, alebD4RootNormSq r = 2) ∧
    (∀ D : ℕ, 18 ^ D ≤ Vibe.cuspShell D ∧ D < Vibe.cuspShell D) := by
  refine ⟨?_, ?_, by decide, ?_⟩
  · intro G M ρc R_b ε hG hM hρc hRb hRb3 hSuper hε0 hε1
    have hPi : (0 : ℝ) < Real.pi := Real.pi_pos
    let R_peak : ℝ := (3 / 2) * G * M
    let R_S : ℝ := alebHorizonRadius G M
    have hPeakPos : 0 < R_peak := by
      dsimp only [R_peak]
      positivity
    have hDen4 : 4 * Real.pi * ρc ≠ 0 := by positivity
    have hDen2 : 2 * Real.pi * ρc ≠ 0 := by positivity
    have hCross : 4 * Real.pi * ρc * R_b ^ 3 = 3 * M := by
      rw [hRb3]
      exact mul_div_cancel₀ (3 * M) hDen4
    have hEqCube :
        8 * Real.pi * ρc * (R_peak ^ 3 - R_b ^ 3) =
        3 * M * (9 * Real.pi * ρc * G ^ 3 * M ^ 2 - 2) := by
      calc
        8 * Real.pi * ρc * (R_peak ^ 3 - R_b ^ 3)
            = 27 * Real.pi * ρc * G ^ 3 * M ^ 3 - 2 * (4 * Real.pi * ρc * R_b ^ 3) := by
                dsimp only [R_peak]
                ring
        _ = 27 * Real.pi * ρc * G ^ 3 * M ^ 3 - 2 * (3 * M) := by rw [hCross]
        _ = 3 * M * (9 * Real.pi * ρc * G ^ 3 * M ^ 2 - 2) := by ring
    have hRhsPos : 0 < 3 * M * (9 * Real.pi * ρc * G ^ 3 * M ^ 2 - 2) := by nlinarith
    have h8Pos : 0 < 8 * Real.pi * ρc := by positivity
    have hCubePos : 0 < R_peak ^ 3 - R_b ^ 3 := by nlinarith
    have hCubeFac : R_peak ^ 3 - R_b ^ 3 = (R_peak - R_b) * (R_peak ^ 2 + R_peak * R_b + R_b ^ 2) := by
      ring
    have hQuadPos : 0 < R_peak ^ 2 + R_peak * R_b + R_b ^ 2 := by positivity
    have hRbLtPeak : R_b < R_peak := by nlinarith
    have hPeakLtS : R_peak < R_S := by
      dsimp only [R_peak, R_S]
      unfold alebHorizonRadius
      have hGM : 0 < G * M := mul_pos hG hM
      linarith
    have hPolyRb : alebHorizonPoly G M ρc R_b = R_b ^ 4 := by
      unfold alebHorizonPoly
      have hCancel : (2 * G * M) * R_b ^ 3 = (3 * G * M ^ 2) / (2 * Real.pi * ρc) := by
        rw [hRb3]
        field_simp [hDen4, hDen2]
        ring
      linarith
    have hPolyRbPos : 0 < alebHorizonPoly G M ρc R_b := by
      rw [hPolyRb]
      positivity
    have hPolyPeakNeg : alebHorizonPoly G M ρc R_peak < 0 := by
      have hDec := aleb_horizon_poly_peak_decomp G M ρc R_peak hρc
      have hZeroSq : (R_peak - (3 / 2) * G * M) ^ 2 = 0 := by
        dsimp only [R_peak]
        ring
      rw [hZeroSq, zero_mul, add_zero] at hDec
      rw [hDec]
      have hPrePos : 0 < (3 * G * M ^ 2) / (16 * Real.pi * ρc) := by positivity
      have hGapNeg : 8 - 9 * Real.pi * ρc * G ^ 3 * M ^ 2 < 0 := by linarith
      exact mul_neg_of_pos_of_neg hPrePos hGapNeg
    have hPolySPos : 0 < alebHorizonPoly G M ρc R_S := by
      have hEqS : alebHorizonPoly G M ρc R_S = (3 * G * M ^ 2) / (2 * Real.pi * ρc) := by
        dsimp only [R_S]
        unfold alebHorizonPoly alebHorizonRadius
        ring
      rw [hEqS]
      positivity
    have hContPoly : Continuous (fun R : ℝ => alebHorizonPoly G M ρc R) := by
      unfold alebHorizonPoly
      exact ((continuous_pow 4).sub (continuous_const.mul (continuous_pow 3))).add continuous_const
    have hContNeg :
        ContinuousOn (fun R : ℝ => -alebHorizonPoly G M ρc R) (Set.Icc R_b R_peak) :=
      hContPoly.neg.continuousOn
    have h0MemIn :
        (0 : ℝ) ∈ Set.Icc (-alebHorizonPoly G M ρc R_b) (-alebHorizonPoly G M ρc R_peak) :=
      ⟨by linarith, by linarith⟩
    obtain ⟨R_in, ⟨hInLo, hInHi⟩, hInNegZero⟩ :=
      intermediate_value_Icc (le_of_lt hRbLtPeak) hContNeg h0MemIn
    have hInZero : alebHorizonPoly G M ρc R_in = 0 := by linarith
    have hInNeRb : R_in ≠ R_b := by
      intro hEq
      rw [hEq] at hInZero
      linarith
    have hInNePeak : R_in ≠ R_peak := by
      intro hEq
      rw [hEq] at hInZero
      linarith
    have hInGtRb : R_b < R_in := lt_of_le_of_ne hInLo hInNeRb.symm
    have hInLtPeak : R_in < R_peak := lt_of_le_of_ne hInHi hInNePeak
    have hInPos : 0 < R_in := lt_trans hRb hInGtRb
    have hInShell : alebShellEnergySq G M R_in ρc = 1 := by
      have hBr := aleb_shell_energy_poly_bridge G M ρc R_in hInPos hρc
      rw [hInZero, zero_div] at hBr
      linarith
    have hContOut :
        ContinuousOn (fun R : ℝ => alebHorizonPoly G M ρc R) (Set.Icc R_peak R_S) :=
      hContPoly.continuousOn
    have h0MemOut :
        (0 : ℝ) ∈ Set.Icc (alebHorizonPoly G M ρc R_peak) (alebHorizonPoly G M ρc R_S) :=
      ⟨le_of_lt hPolyPeakNeg, le_of_lt hPolySPos⟩
    obtain ⟨R_out, ⟨hOutLo, hOutHi⟩, hOutZero⟩ :=
      intermediate_value_Icc (le_of_lt hPeakLtS) hContOut h0MemOut
    dsimp only at hOutZero
    have hOutNePeak : R_out ≠ R_peak := by
      intro hEq
      rw [hEq] at hOutZero
      linarith
    have hOutNeS : R_out ≠ R_S := by
      intro hEq
      rw [hEq] at hOutZero
      linarith
    have hOutGtPeak : R_peak < R_out := lt_of_le_of_ne hOutLo hOutNePeak.symm
    have hOutLtS : R_out < R_S := lt_of_le_of_ne hOutHi hOutNeS
    have hOutPos : 0 < R_out := lt_trans hPeakPos hOutGtPeak
    have hOutShell : alebShellEnergySq G M R_out ρc = 1 := by
      have hBr := aleb_shell_energy_poly_bridge G M ρc R_out hOutPos hρc
      rw [hOutZero, zero_div] at hBr
      linarith
    have hDenEps : 0 < 1 - ε := by linarith
    have hObs : R_out < alebObserverBoundary R_out ε := by
      unfold alebObserverBoundary
      rw [lt_div_iff₀ hDenEps]
      nlinarith
    exact ⟨R_in, R_out, hInShell, hOutShell, hInGtRb, hInLtPeak, hOutGtPeak, hOutLtS, hObs, by linarith⟩
  · intro G M ρc R hG hM hρc hR hSub
    have hPi : (0 : ℝ) < Real.pi := Real.pi_pos
    have hDec := aleb_horizon_poly_peak_decomp G M ρc R hρc
    have hPrePos : 0 < (3 * G * M ^ 2) / (16 * Real.pi * ρc) := by positivity
    have hGapPos : 0 < 8 - 9 * Real.pi * ρc * G ^ 3 * M ^ 2 := by linarith
    have hMinPos : 0 < (3 * G * M ^ 2) / (16 * Real.pi * ρc) * (8 - 9 * Real.pi * ρc * G ^ 3 * M ^ 2) :=
      mul_pos hPrePos hGapPos
    have hQuadPos : 0 < R ^ 2 + G * M * R + (3 / 4) * G ^ 2 * M ^ 2 := by positivity
    have hSqNonneg : 0 ≤ (R - (3 / 2) * G * M) ^ 2 * (R ^ 2 + G * M * R + (3 / 4) * G ^ 2 * M ^ 2) :=
      mul_nonneg (sq_nonneg _) (le_of_lt hQuadPos)
    have hPolyPos : 0 < alebHorizonPoly G M ρc R := by linarith
    have hBr := aleb_shell_energy_poly_bridge G M ρc R hR hρc
    have hR4Pos : 0 < R ^ 4 := by positivity
    have hDivPos : 0 < alebHorizonPoly G M ρc R / R ^ 4 := div_pos hPolyPos hR4Pos
    linarith
  · intro D
    have hExp : 18 ^ D ≤ Vibe.cuspShell D := Vibe.thm_unconditional_cusp_shell_exp D
    have hGt : D < 18 ^ D := aleb_pow18_gt D
    exact ⟨hExp, lt_of_lt_of_le hGt hExp⟩

end AsymmetricLorentzianEPRLAndBackreactingLTB
end Vibe

end
