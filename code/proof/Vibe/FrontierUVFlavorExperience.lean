module

public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Rat.Defs
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Logic.Equiv.Defs
public import Vibe.Algebra
public import Vibe.StandardModelMathlib
public import Vibe.Tone
import Mathlib.Algebra.Field.Basic
import Mathlib.Algebra.GroupWithZero.Units.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Ring.Int.Defs
import Mathlib.Algebra.Ring.Rat
import Mathlib.Data.Int.Cast.Basic
import Mathlib.Data.Int.Cast.Lemmas
import Mathlib.Logic.Function.Iterate
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.SplitIfs
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.NormNum

/-!
# Vibe Theory: Six Frontiers Track B — Bare UV Coupling (`F-2`), Off-Diagonal Flavor & Lower Bounds (`F-4`), and Phenomenal Independence (`F-5`)

Lean `4.35.0` + Mathlib `v4.35.0` formalization of exact algebraic, dynamical, and model-theoretic
theorems for Frontiers `F-2`, `F-4`, and `F-5`, with strict scientific honesty on scope boundaries:

1. **`Vibe.Frontier.thm_f2_d4_non_self_duality_and_scheme_spread` (`F-2`):**
   Bridged directly to `Vibe.StandardModelMathlib.thm_ml_d4_honeycomb_duality_and_villain_sd`:
   - Exact non-self-duality of the 4D `D_4` lattice gauge action (`c_kin(D_4) = 2`,
     `c_kin(D_4^*) = 1/2`, `c_kin(D_4) * c_kin(D_4^*) = 1`, `c_kin(D_4) ≠ c_kin(D_4^*)`),
   - Continuum Villain self-dual coupling `α_sd⁻¹ = 2 ≠ 5016/1000` (and `≠ 63036/1000`),
   - Strict injectivity, shift preservation, and monotonicity of 1-loop RG running
     `1 / g^2(μ) = 1 / g_0^2 - 2 b₀ ln(μ / M_UV)` in `1 / g_0^2`, plus exact matching-scale
     shift `2 b₀ ln(μ₂ / μ₁) > 0`.
2. **`Vibe.Frontier.thm_f2_asymptotic_safety_fixed_point_bounds` (`F-2`):**
   Exact algebraic fixed-point and stability analysis for the 1-loop + gravitational
   asymptotic-safety gauge beta function `β_g(g) = -f_g g + b₀ g^3`:
   - For `f_g > 0, b₀ > 0`, strict existence and uniqueness of the positive interacting fixed point
     `g_* = √(f_g / b₀)` (`g_*^2 = f_g / b₀`), stability slope `β_g'(g_*) = 2 f_g > 0`
     (`β_g(g) < 0` on `(0, g_*)` and `β_g(g) > 0` on `(g_*, ∞)`),
   - Asymptotically-free no-go: for `f_g > 0, b₀ ≤ 0`, `β_g(g) < 0` for EVERY `g > 0` (no positive
     interacting fixed point exists in minimal asymptotically-free `SO(10)`),
   - Exact locking condition `1 / g_*^2 = 5016/1000 ↔ f_g = b₀ / (5016/1000)`, exact rational FRG
     window `f_g ∈ [5/1000, 50/1000] ↔ b₀ ∈ [2508/100000, 2508/10000]`, and `10×` spread
     `b₀ / (5/1000) = 10 * (b₀ / (50/1000))`.
3. **`Vibe.Frontier.thm_f4_offdiag_gst_clears_cabibbo_wall` (`F-4`):**
   - Exact diagonal-site `D_4 / 3 D_4` Cabibbo obstruction derived directly in Lean over `ℤ[ω]`
     (`Vibe.Eis`): exact 9-ray Hesse SIC-POVM (`⟨h_i, h_i⟩ = 2`, `|⟨h_i, h_j⟩|^2 = 1` for `i ≠ j`,
     so normalized `|⟨v_i, v_j⟩|^2 = 1/4`), exact orthogonal projection `2 P_{h_0^⊥}` onto `h_0^⊥`
     with Lagrange identity, exhaustive `Fin 9 × Fin 9` quantization of `sin^2 θ₁₂ ∈ {0, 1/3, 2/3, 1}`
     (and `{0, 2/3}` among the 8 projected Hesse rays alone), explicit `1/3` witness, and universal
     nonzero lower bound exceeding `(1/4)^2` and exceeding `0.225^2` by `> 6×`,
   - Exact `2 × 2` off-diagonal Fritzsch/Gatto-Sartori-Tonin (GST) texture theorem over
     `Matrix (Fin 2) (Fin 2) ℝ` (`M = [[0, √(m_d m_s)], [√(m_d m_s), m_s - m_d]]`, orthogonal
     diagonalization `Rᵀ M R = diag(-m_d, m_s)`, exact `tan^2 θ_C = m_d / m_s`),
   - Exact `m_d / m_s = 1/19` (`sin θ_C = √(1/20)`) and `m_d / m_s = 1/18` (`sin θ_C = √(1/19)`)
     benchmarks both strictly inside `(21/100, 23/100)` and clearing the `1/3` diagonal wall.
4. **`Vibe.Frontier.thm_f4_flavor_parameter_counting_lower_bound` (`F-4`):**
   Exact algebraic spectral-invariant dimension-counting theorem for `3 × 3` rank-3 mass matrices:
   - Exact `(tr M, tr M^2, det M)` and Newton-Vieta cubic factorization on `diag(m₁, m₂, m₃)`,
   - Exact Vandermonde Jacobian determinant `det J = 2 (m₂ - m₁)(m₃ - m₁)(m₃ - m₂) > 0` and strict
     uniqueness on ordered positive spectra `0 < m₁ < m₂ < m₃`,
   - Exact `3 → 2` constraint reductions for geometric ladders (`m₁ m₃ = m₂^2`) and Koide
     `Q = 2/3` (`(x₃ - 2(x₁ + x₂))^2 = 3(x₁^2 + x₂^2) + 12 x₁ x₂`),
   - Exact sector-wise and global continuous-moduli lower bounds `k_min ≥ n_obs - r_constraints`
     instantiated on the `19` real SM flavor observables (`11` mass + `8` mixing/CP including both
     `δ_CKM` and `δ_ν`).
5. **`Vibe.Frontier.thm_f5_phenomenal_independence_no_go` (`F-5`):**
   Formal Model-Theoretic Phenomenal Independence (Zombie / Isomorphism No-Go) Theorem:
   - For ANY `StructuralSystem` `(S, step, obs)`, constructs structurally isomorphic extensions
     `E_live` (`isExperiential = True`, non-trivial `val`), `E_zombie` (`isExperiential = False`,
     `val = 0`), and `E_flipped` (`isExperiential = True`, `val ↦ -val`) linked by exact all-time
     dynamical/observable isomorphisms `StructuralIso`, proving no purely structural proposition
     preserved by dynamical isomorphism can deduce `isExperiential`, fix `val`, or even fix valence
     polarity `val` when restricted to experiential extensions,
   - Proves non-vacuous consistency of Vibe's `C`-odd ternary base valence condition on `DockState`
     (witnessed explicitly by `slot0Valence` and `signumDockValence`), forcing `val v1Dock = 0`
     and exact conjugate determination `val (conjDock d) = -val d`.
6. **`Vibe.Frontier.thm_f5_valence_bridge_invariants_from_base` (`F-5`):**
   Exact finite-system symmetry consequences of Vibe's `C`-odd base valence condition:
   - Every `C`-fixed state (`C x = x`, including `v1Dock`) has exact zero valence `val x = 0`,
   - Every `C`-symmetric ensemble (`w (C x) = w x`) has exact zero mean valence `∑ w x * val x = 0`,
   - Exact antisymmetrization identity `2 ∑ w x * val x = ∑ (w x - w (C x)) * val x`, proving
     strictly nonzero net valence requires an asymmetric localized subject breaking `C`-invariance
     on its support (`∃ x, w x ≠ w (C x) ∧ C x ≠ x ∧ val x ≠ 0`), instantiated explicitly on
     `Vibe.Tone.DockState`.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier

open Matrix

/-! ## Section 1 (`F-2`): 4D `D_4` Non-Self-Duality, 1-Loop RG Injectivity & Asymptotic-Safety Fixed Point -/

/-- One-loop RG running of inverse squared gauge coupling `1 / g^2(μ) = invG0Sq - 2 b₀ ln(μ / M_UV)`. -/
noncomputable def rgeOneLoopInvGSq (invG0Sq b0 mu mUV : ℝ) : ℝ :=
  invG0Sq - 2 * b0 * Real.log (mu / mUV)

/-- Headline 1 (`F-2` — 4D `D_4` Non-Self-Duality & 1-Loop RG Injectivity / Scheme Spread):
    1. Directly linked to `Vibe.StandardModelMathlib.thm_ml_d4_honeycomb_duality_and_villain_sd`:
       for every coordinate 2-plane `μ < ν`, `mlCKinPrimal μ ν = 2`, `mlCKinDual μ ν = 1 / 2`,
       `mlCKinPrimal μ ν * mlCKinDual μ ν = 1`, and `mlCKinPrimal μ ν ≠ mlCKinDual μ ν`.
    2. At the continuum Villain self-dual pair `(β_sd, β*_sd) = (1/(4π), 1/π)`,
       `α_sd⁻¹ = 2 ≠ 5016/1000` (and `2 ≠ 63036/1000`).
    3. One-loop RG running `1 / g^2(μ) = 1 / g_0^2 - 2 b₀ ln(μ / M_UV)` is strictly injective
       and strictly monotone in `1 / g_0^2` (preserving shifts identically), and changing the
       matching scale from `μ₁` to `μ₂ > μ₁ > 0` shifts `1 / g^2` by `2 b₀ ln(μ₂ / μ₁) > 0`
       for `b₀ > 0`. -/
theorem thm_f2_d4_non_self_duality_and_scheme_spread :
    (∀ μ ν : Fin 4, μ < ν →
      mlCKinPrimal μ ν = 2 ∧
      mlCKinDual μ ν = 1 / 2 ∧
      mlCKinPrimal μ ν * mlCKinDual μ ν = 1 ∧
      mlCKinPrimal μ ν ≠ mlCKinDual μ ν ∧
      4 * Real.pi * mlCKinPrimal μ ν * (1 / (4 * Real.pi)) = 2 ∧
      4 * Real.pi * mlCKinPrimal μ ν * (1 / (4 * Real.pi)) ≠ (5016 : ℝ) / 1000 ∧
      4 * Real.pi * mlCKinPrimal μ ν * (1 / (4 * Real.pi)) ≠ (63036 : ℝ) / 1000) ∧
    (∀ b0 mu mUV : ℝ,
      Function.Injective (fun invG0Sq => rgeOneLoopInvGSq invG0Sq b0 mu mUV) ∧
      (∀ x₁ x₂ : ℝ,
        rgeOneLoopInvGSq x₂ b0 mu mUV - rgeOneLoopInvGSq x₁ b0 mu mUV = x₂ - x₁ ∧
        (x₁ < x₂ ↔ rgeOneLoopInvGSq x₁ b0 mu mUV < rgeOneLoopInvGSq x₂ b0 mu mUV))) ∧
    (∀ invG0Sq b0 mu₁ mu₂ mUV : ℝ, 0 < mu₁ → 0 < mu₂ → 0 < mUV →
      rgeOneLoopInvGSq invG0Sq b0 mu₁ mUV - rgeOneLoopInvGSq invG0Sq b0 mu₂ mUV =
        2 * b0 * Real.log (mu₂ / mu₁)) ∧
    (∀ invG0Sq b0 mu₁ mu₂ mUV : ℝ, 0 < b0 → 0 < mu₁ → mu₁ < mu₂ → 0 < mUV →
      0 < rgeOneLoopInvGSq invG0Sq b0 mu₁ mUV - rgeOneLoopInvGSq invG0Sq b0 mu₂ mUV) := by
  rcases thm_ml_d4_honeycomb_duality_and_villain_sd with ⟨_, _, hKin, _, ⟨_, hSd⟩, _⟩
  have hScale : ∀ invG0Sq b0 mu₁ mu₂ mUV : ℝ, 0 < mu₁ → 0 < mu₂ → 0 < mUV →
      rgeOneLoopInvGSq invG0Sq b0 mu₁ mUV - rgeOneLoopInvGSq invG0Sq b0 mu₂ mUV =
        2 * b0 * Real.log (mu₂ / mu₁) := by
    intro invG0Sq b0 mu₁ mu₂ mUV h1 h2 hUV
    unfold rgeOneLoopInvGSq
    rw [Real.log_div (ne_of_gt h1) (ne_of_gt hUV),
        Real.log_div (ne_of_gt h2) (ne_of_gt hUV),
        Real.log_div (ne_of_gt h2) (ne_of_gt h1)]
    ring
  refine ⟨?_, ?_, hScale, ?_⟩
  · intro μ ν hlt
    rcases hKin μ ν hlt with ⟨hP, hD, hProd⟩
    have hSd2 : 4 * Real.pi * mlCKinPrimal μ ν * (1 / (4 * Real.pi)) = 2 := (hSd μ ν hlt).2.2.1
    refine ⟨hP, hD, hProd, ?_, hSd2, ?_, ?_⟩
    · rw [hP, hD]; norm_num
    · rw [hSd2]; norm_num
    · rw [hSd2]; norm_num
  · intro b0 mu mUV
    refine ⟨?_, ?_⟩
    · intro x y h
      unfold rgeOneLoopInvGSq at h
      linarith
    · intro x₁ x₂
      unfold rgeOneLoopInvGSq
      exact ⟨by ring, ⟨fun h => by linarith, fun h => by linarith⟩⟩
  · intro invG0Sq b0 mu₁ mu₂ mUV hb h1 h12 hUV
    rw [hScale invG0Sq b0 mu₁ mu₂ mUV h1 (lt_trans h1 h12) hUV]
    have hGt1 : (1 : ℝ) < mu₂ / mu₁ := by
      rw [lt_div_iff₀ h1]
      linarith
    have hLogPos : 0 < Real.log (mu₂ / mu₁) := Real.log_pos hGt1
    positivity

/-- 1-loop + gravitational asymptotic-safety gauge beta function `β_g(g) = -f_g g + b₀ g^3`. -/
def asSafetyBetaG (f_g b₀ g : ℝ) : ℝ :=
  -f_g * g + b₀ * g ^ 3

/-- Derivative `β_g'(g) = -f_g + 3 b₀ g^2` governing fixed-point stability (`θ = -β_g'(g_*)`). -/
def asSafetyBetaDeriv (f_g b₀ g : ℝ) : ℝ :=
  -f_g + 3 * b₀ * g ^ 2

/-- Headline 2 (`F-2` — Gravitational Asymptotic-Safety Fixed Point & Rational FRG Window):
    For `β_g(g) = -f_g g + b₀ g^3`:
    1. When `f_g > 0, b₀ > 0`, `g_* = √(f_g / b₀) > 0` is the UNIQUE positive fixed point:
       `β_g(g) = 0 ↔ g^2 = f_g / b₀ ↔ g = √(f_g / b₀)`, with stability derivative
       `β_g'(g_*) = 2 f_g > 0` (`β_g(g) < 0` on `(0, g_*)` and `β_g(g) > 0` on `(g_*, ∞)`).
    2. Asymptotically-free no-go: when `f_g > 0` and `b₀ ≤ 0` (e.g. minimal `SO(10)` with
       `b₁ = -12 < 0`), `β_g(g) < 0` for EVERY `g > 0` (zero positive interacting fixed points).
    3. Exact locking equation `1 / g_*^2 = 5016/1000 ↔ f_g = b₀ / (5016/1000)`, exact rational
       FRG bracket `f_g ∈ [5/1000, 50/1000] ↔ b₀ ∈ [2508/100000, 2508/10000]`, and `10×`
       uncertainty spread `b₀ / (5/1000) = 10 * (b₀ / (50/1000))`. -/
theorem thm_f2_asymptotic_safety_fixed_point_bounds :
    (∀ f_g b₀ : ℝ, 0 < f_g → 0 < b₀ →
      let gStar := Real.sqrt (f_g / b₀)
      0 < gStar ∧
      asSafetyBetaG f_g b₀ gStar = 0 ∧
      asSafetyBetaDeriv f_g b₀ gStar = 2 * f_g ∧
      0 < asSafetyBetaDeriv f_g b₀ gStar ∧
      (∀ g : ℝ, 0 < g → (asSafetyBetaG f_g b₀ g = 0 ↔ g ^ 2 = f_g / b₀)) ∧
      (∀ g : ℝ, 0 < g → (asSafetyBetaG f_g b₀ g = 0 ↔ g = gStar)) ∧
      (∀ g : ℝ, 0 < g → g < gStar → asSafetyBetaG f_g b₀ g < 0) ∧
      (∀ g : ℝ, gStar < g → 0 < asSafetyBetaG f_g b₀ g)) ∧
    (∀ f_g b₀ g : ℝ, 0 < f_g → b₀ ≤ 0 → 0 < g → asSafetyBetaG f_g b₀ g < 0) ∧
    (∀ f_g b₀ : ℝ, 0 < f_g → 0 < b₀ →
      (1 / (Real.sqrt (f_g / b₀)) ^ 2 = (5016 : ℝ) / 1000 ↔
        f_g = b₀ / ((5016 : ℝ) / 1000))) ∧
    (∀ b₀ : ℝ, 0 < b₀ →
      (((5 : ℝ) / 1000 ≤ b₀ / ((5016 : ℝ) / 1000) ∧
        b₀ / ((5016 : ℝ) / 1000) ≤ (50 : ℝ) / 1000) ↔
       ((2508 : ℝ) / 100000 ≤ b₀ ∧ b₀ ≤ (2508 : ℝ) / 10000)) ∧
      b₀ / ((5 : ℝ) / 1000) = 10 * (b₀ / ((50 : ℝ) / 1000))) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro f_g b₀ hfg hb₀ gStar
    have hb₀Ne : b₀ ≠ 0 := ne_of_gt hb₀
    have hRatPos : 0 < f_g / b₀ := div_pos hfg hb₀
    have hgStarPos : 0 < gStar := Real.sqrt_pos.mpr hRatPos
    have hgStarSq : gStar ^ 2 = f_g / b₀ := Real.sq_sqrt (le_of_lt hRatPos)
    have hMulCancel : b₀ * (f_g / b₀) = f_g := by field_simp [hb₀Ne]
    have hFact : ∀ g : ℝ, asSafetyBetaG f_g b₀ g = g * (b₀ * g ^ 2 - f_g) := by
      intro g; unfold asSafetyBetaG; ring
    have hIffSq : ∀ g : ℝ, 0 < g → (asSafetyBetaG f_g b₀ g = 0 ↔ g ^ 2 = f_g / b₀) := by
      intro g hg
      rw [hFact g]
      constructor
      · intro h
        rcases mul_eq_zero.mp h with hg0 | hLin
        · linarith
        · have hBg : b₀ * g ^ 2 = f_g := by linarith
          calc g ^ 2 = (b₀ * g ^ 2) / b₀ := by field_simp [hb₀Ne]
            _ = f_g / b₀ := by rw [hBg]
      · intro h
        rw [h, hMulCancel]
        ring
    have hIffEq : ∀ g : ℝ, 0 < g → (asSafetyBetaG f_g b₀ g = 0 ↔ g = gStar) := by
      intro g hg
      rw [hIffSq g hg]
      constructor
      · intro h
        rw [← Real.sqrt_sq (le_of_lt hg), h]
      · intro h
        rw [h, hgStarSq]
    have hZero : asSafetyBetaG f_g b₀ gStar = 0 := (hIffEq gStar hgStarPos).mpr rfl
    have hDeriv : asSafetyBetaDeriv f_g b₀ gStar = 2 * f_g := by
      unfold asSafetyBetaDeriv
      rw [hgStarSq, show 3 * b₀ * (f_g / b₀) = 3 * (b₀ * (f_g / b₀)) by ring, hMulCancel]
      ring
    refine ⟨hgStarPos, hZero, hDeriv, by linarith, hIffSq, hIffEq, ?_, ?_⟩
    · intro g hg hlt
      rw [hFact g]
      have hSqLt : g ^ 2 < f_g / b₀ := by nlinarith [hgStarSq]
      have hSubNeg : b₀ * g ^ 2 - f_g < 0 := by nlinarith [hMulCancel]
      nlinarith
    · intro g hgt
      have hgPos : 0 < g := lt_trans hgStarPos hgt
      rw [hFact g]
      have hSqGt : f_g / b₀ < g ^ 2 := by nlinarith [hgStarSq]
      have hSubPos : 0 < b₀ * g ^ 2 - f_g := by nlinarith [hMulCancel]
      nlinarith
  · intro f_g b₀ g hfg hb₀ hg
    unfold asSafetyBetaG
    have hg3 : 0 < g ^ 3 := pow_pos hg 3
    nlinarith
  · intro f_g b₀ hfg hb₀
    have hRatPos : 0 < f_g / b₀ := div_pos hfg hb₀
    rw [Real.sq_sqrt (le_of_lt hRatPos)]
    have hfgNe : f_g ≠ 0 := ne_of_gt hfg
    have hb₀Ne : b₀ ≠ 0 := ne_of_gt hb₀
    constructor
    · intro h
      field_simp [hfgNe, hb₀Ne] at h ⊢
      linarith
    · intro h
      rw [h]
      field_simp [hb₀Ne]
  · intro b₀ _
    refine ⟨?_, by ring⟩
    constructor <;> rintro ⟨h1, h2⟩ <;> constructor <;> linarith


/-! ## Section 2 (`F-4`): Off-Diagonal Fritzsch/GST Cabibbo Wall Clearing & Flavor Parameter Lower Bounds -/

/-- Three-component vector over the Eisenstein integers `ℤ[ω]`. -/
structure EisVec3 where
  x : Eis
  y : Eis
  z : Eis
  deriving DecidableEq, Repr

/-- Exact Hermitian inner product `⟨u, v⟩ = ū_x v_x + ū_y v_y + ū_z v_z` over `ℤ[ω]`. -/
def eisDot3 (u v : EisVec3) : Eis :=
  Eis.add (Eis.add (Eis.mul (Eis.conj u.x) v.x) (Eis.mul (Eis.conj u.y) v.y))
    (Eis.mul (Eis.conj u.z) v.z)

/-- Exact unnormalized 9-ray Hesse SIC-POVM in `ℤ[ω]^3`: every ray satisfies `⟨h_i, h_i⟩ = 2`,
    so the normalized unit rays `v_i = h_i / √2 ∈ ℂ^3` satisfy `|⟨v_i, v_j⟩|^2 = 1/4` for `i ≠ j`. -/
def hesseRay : Fin 9 → EisVec3
  | ⟨0, _⟩ => ⟨Eis.zero, Eis.one, Eis.neg Eis.one⟩
  | ⟨1, _⟩ => ⟨Eis.neg Eis.one, Eis.zero, Eis.one⟩
  | ⟨2, _⟩ => ⟨Eis.one, Eis.neg Eis.one, Eis.zero⟩
  | ⟨3, _⟩ => ⟨Eis.zero, Eis.one, Eis.neg Eis.omega⟩
  | ⟨4, _⟩ => ⟨Eis.neg Eis.omega, Eis.zero, Eis.one⟩
  | ⟨5, _⟩ => ⟨Eis.one, Eis.neg Eis.omega, Eis.zero⟩
  | ⟨6, _⟩ => ⟨Eis.zero, Eis.one, Eis.neg Eis.omega2⟩
  | ⟨7, _⟩ => ⟨Eis.neg Eis.omega2, Eis.zero, Eis.one⟩
  | ⟨8, _⟩ => ⟨Eis.one, Eis.neg Eis.omega2, Eis.zero⟩

/-- Twice the exact orthogonal projection `2 P_{h_0^⊥}(w) = 2 w - ⟨h_0, w⟩ h_0` onto `h_0^⊥`
    (`h_0 = (0, 1, -1)` with `⟨h_0, h_0⟩ = 2`), staying strictly inside `ℤ[ω]^3`:
    `projH0Perp2 (x, y, z) = (2 x, y + z, y + z)`. -/
def projH0Perp2 (w : EisVec3) : EisVec3 :=
  ⟨Eis.add w.x w.x, Eis.add w.y w.z, Eis.add w.y w.z⟩

/-- Exact integer squared norm `‖2 P_{h_0^⊥}(u)‖^2 = (⟨2 P u, 2 P u⟩).a` (imaginary part is `0`). -/
def projNorm2Int (u : EisVec3) : Int :=
  (eisDot3 (projH0Perp2 u) (projH0Perp2 u)).a

/-- Exact integer squared overlap `|⟨2 P_{h_0^⊥}(u), 2 P_{h_0^⊥}(v)⟩|^2`. -/
def projOverlapSqInt (u v : EisVec3) : Int :=
  Eis.normSq (eisDot3 (projH0Perp2 u) (projH0Perp2 v))

/-- Exact `2 × 2` wedge determinant in `h_0^⊥`: `u_x (v_y + v_z) - (u_y + u_z) v_x ∈ ℤ[ω]`. -/
def projWedgeDet (u v : EisVec3) : Eis :=
  Eis.sub (Eis.mul u.x (Eis.add v.y v.z)) (Eis.mul (Eis.add u.y u.z) v.x)

/-- Exact scale-invariant rational projected squared sine
    `sin^2 θ(P_{h_0^⊥} u, P_{h_0^⊥} v) = 1 - |⟨2 P u, 2 P v⟩|^2 / (‖2 P u‖^2 ‖2 P v‖^2)`.
    Uniform scalar factors (`2` in `2 P_{h_0^⊥}` and `1/√2` normalizing `v_i = h_i / √2`) cancel
    identically between numerator and denominator, so this matches the continuum `ℂ^3` ratio. -/
def diagProjSinSq (u v : EisVec3) : ℚ :=
  1 - (projOverlapSqInt u v : ℚ) / ((projNorm2Int u : ℚ) * (projNorm2Int v : ℚ))

/-- The 9 diagonal-site rays on `D_4 / 3 D_4` in `h_0^⊥`:
    index `0` is the non-fixed torus axis `b_1 = (1, 0, 0) ∈ h_0^⊥`, and
    indices `1..8` are the remaining 8 Hesse SIC-POVM rays `hesseRay 1 .. hesseRay 8`. -/
def diagSiteRay : Fin 9 → EisVec3
  | ⟨0, _⟩ => ⟨Eis.one, Eis.zero, Eis.zero⟩
  | ⟨k + 1, hk⟩ => hesseRay ⟨k + 1, hk⟩

private theorem hesseRay_sic_povm :
    (∀ i : Fin 9, eisDot3 (hesseRay i) (hesseRay i) = Eis.ofInt 2) ∧
    (∀ i j : Fin 9, i ≠ j → Eis.normSq (eisDot3 (hesseRay i) (hesseRay j)) = 1) := by
  decide

private theorem hesseRay_zero :
    hesseRay ⟨0, by decide⟩ = ⟨Eis.zero, Eis.one, Eis.neg Eis.one⟩ := rfl

private theorem projH0Perp2_orth (u : EisVec3) :
    eisDot3 (hesseRay ⟨0, by decide⟩) (projH0Perp2 u) = Eis.zero := by
  rw [hesseRay_zero]
  rcases u with ⟨⟨uxa, uxb⟩, ⟨uya, uyb⟩, ⟨uza, uzb⟩⟩
  apply Eis.ext <;>
    dsimp [projH0Perp2, eisDot3, Eis.add, Eis.mul, Eis.conj, Eis.neg, Eis.one, Eis.zero] <;>
    ring

private theorem projH0Perp2_decomp (u : EisVec3) :
    let c := eisDot3 (hesseRay ⟨0, by decide⟩) u
    let h0 := hesseRay ⟨0, by decide⟩
    Eis.add (projH0Perp2 u).x (Eis.mul c h0.x) = Eis.add u.x u.x ∧
    Eis.add (projH0Perp2 u).y (Eis.mul c h0.y) = Eis.add u.y u.y ∧
    Eis.add (projH0Perp2 u).z (Eis.mul c h0.z) = Eis.add u.z u.z := by
  intro c h0
  dsimp only [c, h0]
  rw [hesseRay_zero]
  rcases u with ⟨⟨uxa, uxb⟩, ⟨uya, uyb⟩, ⟨uza, uzb⟩⟩
  refine ⟨?_, ?_, ?_⟩ <;>
    (apply Eis.ext <;>
      dsimp [projH0Perp2, eisDot3, Eis.add, Eis.mul, Eis.conj, Eis.neg, Eis.one, Eis.zero] <;>
      ring)

private theorem projH0Perp2_dot_eq (u0 u1 v0 v1 : Eis) :
    eisDot3 ⟨Eis.add u0 u0, u1, u1⟩ ⟨Eis.add v0 v0, v1, v1⟩ =
      Eis.add (Eis.scale 4 (Eis.mul (Eis.conj u0) v0))
        (Eis.scale 2 (Eis.mul (Eis.conj u1) v1)) := by
  rcases u0 with ⟨a, b⟩; rcases u1 with ⟨c, d⟩; rcases v0 with ⟨e, f⟩; rcases v1 with ⟨g, h⟩
  apply Eis.ext <;> dsimp [eisDot3, Eis.add, Eis.mul, Eis.conj, Eis.scale] <;> ring

private theorem projNorm2Int_aux (u0 u1 : Eis) :
    (eisDot3 ⟨Eis.add u0 u0, u1, u1⟩ ⟨Eis.add u0 u0, u1, u1⟩).a =
      4 * Eis.normSq u0 + 2 * Eis.normSq u1 := by
  rcases u0 with ⟨a, b⟩; rcases u1 with ⟨c, d⟩
  dsimp [eisDot3, Eis.add, Eis.mul, Eis.conj, Eis.normSq]
  ring

private theorem eis_lagrange_weighted (u0 u1 v0 v1 : Eis) :
    (4 * Eis.normSq u0 + 2 * Eis.normSq u1) * (4 * Eis.normSq v0 + 2 * Eis.normSq v1) -
      Eis.normSq (Eis.add (Eis.scale 4 (Eis.mul (Eis.conj u0) v0))
        (Eis.scale 2 (Eis.mul (Eis.conj u1) v1))) =
      8 * Eis.normSq (Eis.sub (Eis.mul u0 v1) (Eis.mul u1 v0)) := by
  rcases u0 with ⟨a, b⟩; rcases u1 with ⟨c, d⟩; rcases v0 with ⟨e, f⟩; rcases v1 with ⟨g, h⟩
  dsimp [Eis.normSq, Eis.add, Eis.sub, Eis.mul, Eis.conj, Eis.scale]
  ring

private theorem projH0Perp2_lagrange (u v : EisVec3) :
    projNorm2Int u * projNorm2Int v - projOverlapSqInt u v =
      8 * Eis.normSq (projWedgeDet u v) := by
  unfold projNorm2Int projOverlapSqInt projWedgeDet projH0Perp2
  rw [projNorm2Int_aux, projNorm2Int_aux, projH0Perp2_dot_eq]
  exact eis_lagrange_weighted u.x (Eis.add u.y u.z) v.x (Eis.add v.y v.z)

private theorem one_sub_div_eq_of_int_rel (o d : ℤ) (c : ℚ) (hd : d ≠ 0)
    (h : ((d - o : ℤ) : ℚ) = c * (d : ℚ)) :
    1 - (o : ℚ) / (d : ℚ) = c := by
  have hdQ : (d : ℚ) ≠ 0 := Int.cast_ne_zero.mpr hd
  have h1 : 1 - (o : ℚ) / (d : ℚ) = ((d : ℚ) - (o : ℚ)) / (d : ℚ) := by
    rw [sub_div, div_self hdQ]
  rw [h1, div_eq_iff hdQ]
  rw [Int.cast_sub] at h
  exact h

private theorem diagProjSinSq_eq_of_three_mul (u v : EisVec3) (k : ℤ)
    (hPosU : 0 < projNorm2Int u) (hPosV : 0 < projNorm2Int v)
    (hRel : 3 * (projNorm2Int u * projNorm2Int v - projOverlapSqInt u v) =
      k * (projNorm2Int u * projNorm2Int v)) :
    diagProjSinSq u v = (k : ℚ) / 3 := by
  unfold diagProjSinSq
  rw [← Int.cast_mul]
  have hdNe : projNorm2Int u * projNorm2Int v ≠ 0 := mul_ne_zero (ne_of_gt hPosU) (ne_of_gt hPosV)
  apply one_sub_div_eq_of_int_rel _ _ _ hdNe
  have hCast : ((3 * (projNorm2Int u * projNorm2Int v - projOverlapSqInt u v) : ℤ) : ℚ) =
      ((k * (projNorm2Int u * projNorm2Int v) : ℤ) : ℚ) :=
    congrArg (Int.cast : ℤ → ℚ) hRel
  simp only [Int.cast_mul, Int.cast_sub, Int.cast_three] at hCast
  simp only [Int.cast_mul, Int.cast_sub]
  have hDiv : (k : ℚ) / 3 * ((projNorm2Int u : ℚ) * (projNorm2Int v : ℚ)) =
      (k : ℚ) * ((projNorm2Int u : ℚ) * (projNorm2Int v : ℚ)) / 3 := by ring
  rw [hDiv]
  linarith

private theorem diagSiteRay_norm_pos :
    (∀ i : Fin 9, 0 < projNorm2Int (diagSiteRay i)) ∧
    (∀ i : Fin 9, (eisDot3 (projH0Perp2 (diagSiteRay i)) (projH0Perp2 (diagSiteRay i))).b = 0) := by
  decide

private theorem diagSiteRay_quant_int :
    (∀ i j : Fin 9,
      3 * (projNorm2Int (diagSiteRay i) * projNorm2Int (diagSiteRay j) -
        projOverlapSqInt (diagSiteRay i) (diagSiteRay j)) = 0 ∨
      3 * (projNorm2Int (diagSiteRay i) * projNorm2Int (diagSiteRay j) -
        projOverlapSqInt (diagSiteRay i) (diagSiteRay j)) =
        projNorm2Int (diagSiteRay i) * projNorm2Int (diagSiteRay j) ∨
      3 * (projNorm2Int (diagSiteRay i) * projNorm2Int (diagSiteRay j) -
        projOverlapSqInt (diagSiteRay i) (diagSiteRay j)) =
        2 * (projNorm2Int (diagSiteRay i) * projNorm2Int (diagSiteRay j)) ∨
      3 * (projNorm2Int (diagSiteRay i) * projNorm2Int (diagSiteRay j) -
        projOverlapSqInt (diagSiteRay i) (diagSiteRay j)) =
        3 * (projNorm2Int (diagSiteRay i) * projNorm2Int (diagSiteRay j))) ∧
    (∀ i j : Fin 9, i ≠ ⟨0, by decide⟩ → j ≠ ⟨0, by decide⟩ →
      3 * (projNorm2Int (diagSiteRay i) * projNorm2Int (diagSiteRay j) -
        projOverlapSqInt (diagSiteRay i) (diagSiteRay j)) = 0 ∨
      3 * (projNorm2Int (diagSiteRay i) * projNorm2Int (diagSiteRay j) -
        projOverlapSqInt (diagSiteRay i) (diagSiteRay j)) =
        2 * (projNorm2Int (diagSiteRay i) * projNorm2Int (diagSiteRay j))) ∧
    (3 * (projNorm2Int (diagSiteRay ⟨0, by decide⟩) * projNorm2Int (diagSiteRay ⟨1, by decide⟩) -
        projOverlapSqInt (diagSiteRay ⟨0, by decide⟩) (diagSiteRay ⟨1, by decide⟩)) =
      projNorm2Int (diagSiteRay ⟨0, by decide⟩) * projNorm2Int (diagSiteRay ⟨1, by decide⟩)) := by
  decide

/-- Exact `2 × 2` off-diagonal Fritzsch/GST mass texture `M(b, c) = [[0, b], [b, c]]`. -/
def gstMatrix (b c : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![0, b; b, c]

/-- `2 × 2` orthogonal rotation matrix `R(ct, st) = [[ct, st], [-st, ct]]`. -/
def rot2Mat (ct st : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![ct, st; -st, ct]

/-- Headline 3 (`F-4` — Diagonal `D_4 / 3 D_4` Cabibbo Wall & Off-Diagonal GST Resolution):
    1. **Diagonal-site `D_4 / 3 D_4` Cabibbo obstruction derived directly over `ℤ[ω]` (`Eis`):**
       - The 9 Hesse SIC-POVM rays `hesseRay : Fin 9 → EisVec3` satisfy `⟨h_i, h_i⟩ = 2` and
         `|⟨h_i, h_j⟩|^2 = 1` for all `i ≠ j` (normalized `|⟨v_i, v_j⟩|^2 = 1/4`),
       - `projH0Perp2 u = 2 P_{h_0^⊥}(u)` is an exact orthogonal projection onto `h_0^⊥`
         (`2 u = projH0Perp2 u + ⟨h_0, u⟩ h_0`, `⟨h_0, projH0Perp2 u⟩ = 0`) satisfying the exact
         Lagrange wedge-determinant identity `‖2 P u‖^2 ‖2 P v‖^2 - |⟨2 P u, 2 P v⟩|^2 = 8 |det_2|^2`
         (uniform rescaling factors `2` and `1/√2` cancel identically in the ratio `diagProjSinSq`),
       - Exhaustively across all `9 × 9 = 81` pairs of `diagSiteRay` (`b_1` plus `h_1..h_8`),
         `sin^2 θ₁₂ ∈ {0, 1/3, 2/3, 1}` (`∈ {0, 2/3}` among `h_1..h_8` alone), `1/3` is realized
         at `(0, 1)`, and EVERY nonzero pair satisfies `1/3 ≤ sin^2 θ₁₂`, `(1/4)^2 < sin^2 θ₁₂`,
         and `6 * (225/1000)^2 < sin^2 θ₁₂`.
    2. **Exact `2 × 2` off-diagonal Fritzsch/GST texture theorem:** for ANY `m_d > 0, m_s > 0`,
       setting `b = √(m_d m_s)`, `c = m_s - m_d`, `ct = √(m_s / (m_d + m_s))`,
       `st = √(m_d / (m_d + m_s))` yields exact orthogonality `Rᵀ R = R Rᵀ = 1`, exact
       diagonalization `Rᵀ M R = diag(-m_d, m_s)`, `tr M = m_s - m_d`, `det M = -m_d m_s`, and
       exact GST mixing `sin^2 θ_C = m_d / (m_d + m_s)`, `tan^2 θ_C = m_d / m_s`.
    3. **Benchmarks clearing the Cabibbo wall:** both `m_d / m_s = 1/19` (`sin^2 θ_C = 1/20`)
       and the native `N_1 = 18` shell ratio `m_d / m_s = 1/18` (`sin^2 θ_C = 1/19`) give
       `21/100 < sin θ_C < 23/100` and `sin^2 θ_C < 1/3`. -/
theorem thm_f4_offdiag_gst_clears_cabibbo_wall :
    ((∀ i : Fin 9, eisDot3 (hesseRay i) (hesseRay i) = Eis.ofInt 2) ∧
     (∀ i j : Fin 9, i ≠ j → Eis.normSq (eisDot3 (hesseRay i) (hesseRay j)) = 1) ∧
     (∀ u : EisVec3, eisDot3 (hesseRay ⟨0, by decide⟩) (projH0Perp2 u) = Eis.zero) ∧
     (∀ u : EisVec3,
       let c := eisDot3 (hesseRay ⟨0, by decide⟩) u
       let h0 := hesseRay ⟨0, by decide⟩
       Eis.add (projH0Perp2 u).x (Eis.mul c h0.x) = Eis.add u.x u.x ∧
       Eis.add (projH0Perp2 u).y (Eis.mul c h0.y) = Eis.add u.y u.y ∧
       Eis.add (projH0Perp2 u).z (Eis.mul c h0.z) = Eis.add u.z u.z) ∧
     (∀ u v : EisVec3,
       projNorm2Int u * projNorm2Int v - projOverlapSqInt u v =
         8 * Eis.normSq (projWedgeDet u v)) ∧
     (∀ i : Fin 9, 0 < projNorm2Int (diagSiteRay i)) ∧
     (∀ i j : Fin 9,
       diagProjSinSq (diagSiteRay i) (diagSiteRay j) = 0 ∨
       diagProjSinSq (diagSiteRay i) (diagSiteRay j) = 1 / 3 ∨
       diagProjSinSq (diagSiteRay i) (diagSiteRay j) = 2 / 3 ∨
       diagProjSinSq (diagSiteRay i) (diagSiteRay j) = 1) ∧
     (∀ i j : Fin 9, i ≠ ⟨0, by decide⟩ → j ≠ ⟨0, by decide⟩ →
       diagProjSinSq (diagSiteRay i) (diagSiteRay j) = 0 ∨
       diagProjSinSq (diagSiteRay i) (diagSiteRay j) = 2 / 3) ∧
     diagProjSinSq (diagSiteRay ⟨0, by decide⟩) (diagSiteRay ⟨1, by decide⟩) = 1 / 3 ∧
     (∀ i j : Fin 9, diagProjSinSq (diagSiteRay i) (diagSiteRay j) ≠ 0 →
       (1 : ℚ) / 3 ≤ diagProjSinSq (diagSiteRay i) (diagSiteRay j) ∧
       ((1 : ℚ) / 4) ^ 2 < diagProjSinSq (diagSiteRay i) (diagSiteRay j) ∧
       6 * ((225 : ℚ) / 1000) ^ 2 < diagProjSinSq (diagSiteRay i) (diagSiteRay j))) ∧
    (∀ m_d m_s : ℝ, 0 < m_d → 0 < m_s →
      let b : ℝ := Real.sqrt (m_d * m_s)
      let c : ℝ := m_s - m_d
      let ct : ℝ := Real.sqrt (m_s / (m_d + m_s))
      let st : ℝ := Real.sqrt (m_d / (m_d + m_s))
      let M := gstMatrix b c
      let R := rot2Mat ct st
      Rᵀ * R = 1 ∧
      R * Rᵀ = 1 ∧
      Rᵀ * M * R = (!![-m_d, 0; 0, m_s] : Matrix (Fin 2) (Fin 2) ℝ) ∧
      Matrix.trace M = m_s - m_d ∧
      Matrix.det M = -(m_d * m_s) ∧
      st ^ 2 = m_d / (m_d + m_s) ∧
      ct ^ 2 = m_s / (m_d + m_s) ∧
      st ^ 2 / ct ^ 2 = m_d / m_s) ∧
    (∀ m_d m_s : ℝ, 0 < m_d → 0 < m_s → m_d / m_s = 1 / 19 →
      let st : ℝ := Real.sqrt (m_d / (m_d + m_s))
      st ^ 2 = 1 / 20 ∧
      (21 : ℝ) / 100 < st ∧ st < (23 : ℝ) / 100 ∧ st ^ 2 < 1 / 3) ∧
    (∀ m_d m_s : ℝ, 0 < m_d → 0 < m_s → m_d / m_s = 1 / 18 →
      let st : ℝ := Real.sqrt (m_d / (m_d + m_s))
      st ^ 2 = 1 / 19 ∧
      (21 : ℝ) / 100 < st ∧ st < (23 : ℝ) / 100 ∧ st ^ 2 < 1 / 3) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · rcases hesseRay_sic_povm with ⟨hDiag, hOff⟩
    rcases diagSiteRay_norm_pos with ⟨hPos, _⟩
    rcases diagSiteRay_quant_int with ⟨hQInt, hHInt, hWInt⟩
    have hQuant : ∀ i j : Fin 9,
        diagProjSinSq (diagSiteRay i) (diagSiteRay j) = 0 ∨
        diagProjSinSq (diagSiteRay i) (diagSiteRay j) = 1 / 3 ∨
        diagProjSinSq (diagSiteRay i) (diagSiteRay j) = 2 / 3 ∨
        diagProjSinSq (diagSiteRay i) (diagSiteRay j) = 1 := by
      intro i j
      rcases hQInt i j with h0 | h1 | h2 | h3
      · left
        have h := diagProjSinSq_eq_of_three_mul (diagSiteRay i) (diagSiteRay j) 0
          (hPos i) (hPos j) (by rw [zero_mul]; exact h0)
        rw [h]; norm_num
      · right; left
        have h := diagProjSinSq_eq_of_three_mul (diagSiteRay i) (diagSiteRay j) 1
          (hPos i) (hPos j) (by rw [one_mul]; exact h1)
        rw [h]; norm_num
      · right; right; left
        have h := diagProjSinSq_eq_of_three_mul (diagSiteRay i) (diagSiteRay j) 2
          (hPos i) (hPos j) h2
        rw [h]; norm_num
      · right; right; right
        have h := diagProjSinSq_eq_of_three_mul (diagSiteRay i) (diagSiteRay j) 3
          (hPos i) (hPos j) h3
        rw [h]; norm_num
    have hHesseOnly : ∀ i j : Fin 9, i ≠ ⟨0, by decide⟩ → j ≠ ⟨0, by decide⟩ →
        diagProjSinSq (diagSiteRay i) (diagSiteRay j) = 0 ∨
        diagProjSinSq (diagSiteRay i) (diagSiteRay j) = 2 / 3 := by
      intro i j hi hj
      rcases hHInt i j hi hj with h0 | h2
      · left
        have h := diagProjSinSq_eq_of_three_mul (diagSiteRay i) (diagSiteRay j) 0
          (hPos i) (hPos j) (by rw [zero_mul]; exact h0)
        rw [h]; norm_num
      · right
        have h := diagProjSinSq_eq_of_three_mul (diagSiteRay i) (diagSiteRay j) 2
          (hPos i) (hPos j) h2
        rw [h]; norm_num
    have hWit : diagProjSinSq (diagSiteRay ⟨0, by decide⟩) (diagSiteRay ⟨1, by decide⟩) = 1 / 3 := by
      have h := diagProjSinSq_eq_of_three_mul (diagSiteRay ⟨0, by decide⟩) (diagSiteRay ⟨1, by decide⟩) 1
        (hPos ⟨0, by decide⟩) (hPos ⟨1, by decide⟩) (by rw [one_mul]; exact hWInt)
      rw [h]; norm_num
    have hWall : ∀ i j : Fin 9, diagProjSinSq (diagSiteRay i) (diagSiteRay j) ≠ 0 →
        (1 : ℚ) / 3 ≤ diagProjSinSq (diagSiteRay i) (diagSiteRay j) ∧
        ((1 : ℚ) / 4) ^ 2 < diagProjSinSq (diagSiteRay i) (diagSiteRay j) ∧
        6 * ((225 : ℚ) / 1000) ^ 2 < diagProjSinSq (diagSiteRay i) (diagSiteRay j) := by
      intro i j hNe
      rcases hQuant i j with h0 | h1 | h2 | h3
      · exact absurd h0 hNe
      · rw [h1]; refine ⟨by norm_num, by norm_num, by norm_num⟩
      · rw [h2]; refine ⟨by norm_num, by norm_num, by norm_num⟩
      · rw [h3]; refine ⟨by norm_num, by norm_num, by norm_num⟩
    exact ⟨hDiag, hOff, projH0Perp2_orth, projH0Perp2_decomp, projH0Perp2_lagrange,
      hPos, hQuant, hHesseOnly, hWit, hWall⟩
  · intro m_d m_s hmd hms b c ct st M R
    have hSumPos : 0 < m_d + m_s := by linarith
    have hSumNe : m_d + m_s ≠ 0 := ne_of_gt hSumPos
    have hmsNe : m_s ≠ 0 := ne_of_gt hms
    have hCtSq : ct ^ 2 = m_s / (m_d + m_s) :=
      Real.sq_sqrt (div_nonneg (le_of_lt hms) (le_of_lt hSumPos))
    have hStSq : st ^ 2 = m_d / (m_d + m_s) :=
      Real.sq_sqrt (div_nonneg (le_of_lt hmd) (le_of_lt hSumPos))
    have hBSq : b ^ 2 = m_d * m_s :=
      Real.sq_sqrt (mul_nonneg (le_of_lt hmd) (le_of_lt hms))
    have hCtStSum : ct ^ 2 + st ^ 2 = 1 := by
      rw [hCtSq, hStSq]
      field_simp [hSumNe]; ring
    have hStCt : st * ct = b / (m_d + m_s) := by
      have hStNn : 0 ≤ st := Real.sqrt_nonneg _
      have hCtNn : 0 ≤ ct := Real.sqrt_nonneg _
      have hBPos : 0 < b := Real.sqrt_pos.mpr (mul_pos hmd hms)
      have hRhsPos : 0 < b / (m_d + m_s) := div_pos hBPos hSumPos
      have hSqEq : (st * ct) ^ 2 = (b / (m_d + m_s)) ^ 2 := by
        rw [mul_pow, div_pow, hStSq, hCtSq, hBSq]
        field_simp [hSumNe]
      have hProd0 : (st * ct - b / (m_d + m_s)) * (st * ct + b / (m_d + m_s)) = 0 := by
        linear_combination hSqEq
      rcases mul_eq_zero.mp hProd0 with hSub | hAdd
      · linarith
      · have hLhsNn : 0 ≤ st * ct := mul_nonneg hStNn hCtNn
        linarith
    have hOrtL : Rᵀ * R = 1 := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [R, rot2Mat, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two] <;>
        first | ring | linear_combination hCtStSum
    have hOrtR : R * Rᵀ = 1 := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [R, rot2Mat, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two] <;>
        first | ring | linear_combination hCtStSum
    have h00_aux : -m_d * ct ^ 2 + m_s * st ^ 2 = 0 := by
      rw [hCtSq, hStSq]; field_simp [hSumNe]; ring
    have h01_aux : (m_d + m_s) * (st * ct) = b := by
      rw [hStCt]; field_simp [hSumNe]
    have h11_aux : -m_d * st ^ 2 + m_s * ct ^ 2 = m_s - m_d := by
      rw [hStSq, hCtSq]; field_simp [hSumNe]; ring
    have hRecon : R * (!![-m_d, 0; 0, m_s] : Matrix (Fin 2) (Fin 2) ℝ) * Rᵀ = M := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [R, M, rot2Mat, gstMatrix, c, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two] <;>
        first | linear_combination h00_aux | linear_combination h01_aux | linear_combination h11_aux
    have hDiag : Rᵀ * M * R = (!![-m_d, 0; 0, m_s] : Matrix (Fin 2) (Fin 2) ℝ) := by
      calc Rᵀ * M * R
          = Rᵀ * (R * (!![-m_d, 0; 0, m_s] : Matrix (Fin 2) (Fin 2) ℝ) * Rᵀ) * R := by rw [hRecon]
        _ = (Rᵀ * R) * (!![-m_d, 0; 0, m_s] : Matrix (Fin 2) (Fin 2) ℝ) * (Rᵀ * R) := by
            simp only [Matrix.mul_assoc]
        _ = 1 * (!![-m_d, 0; 0, m_s] : Matrix (Fin 2) (Fin 2) ℝ) * 1 := by rw [hOrtL]
        _ = (!![-m_d, 0; 0, m_s] : Matrix (Fin 2) (Fin 2) ℝ) := by simp
    have hTr : Matrix.trace M = m_s - m_d := by
      simp [M, gstMatrix, c, Matrix.trace, Matrix.diag, Fin.sum_univ_two]
    have hDet : Matrix.det M = -(m_d * m_s) := by
      simp [M, gstMatrix, Matrix.det_fin_two, ← sq, hBSq]
    have hTan : st ^ 2 / ct ^ 2 = m_d / m_s := by
      rw [hStSq, hCtSq]
      field_simp [hSumNe, hmsNe]
    exact ⟨hOrtL, hOrtR, hDiag, hTr, hDet, hStSq, hCtSq, hTan⟩
  · intro m_d m_s hmd hms hRat st
    have hmsNe : m_s ≠ 0 := ne_of_gt hms
    have hSumPos : 0 < m_d + m_s := by linarith
    have hRel : m_s = 19 * m_d := by
      field_simp [hmsNe] at hRat
      linarith
    have hStSq : st ^ 2 = 1 / 20 := by
      dsimp only [st]
      rw [Real.sq_sqrt (div_nonneg (le_of_lt hmd) (le_of_lt hSumPos)), hRel]
      have hDenNe : m_d + 19 * m_d ≠ 0 := by linarith
      field_simp [hDenNe]; ring
    have hStNn : 0 ≤ st := Real.sqrt_nonneg _
    exact ⟨hStSq, by nlinarith, by nlinarith, by linarith⟩
  · intro m_d m_s hmd hms hRat st
    have hmsNe : m_s ≠ 0 := ne_of_gt hms
    have hSumPos : 0 < m_d + m_s := by linarith
    have hRel : m_s = 18 * m_d := by
      field_simp [hmsNe] at hRat
      linarith
    have hStSq : st ^ 2 = 1 / 19 := by
      dsimp only [st]
      rw [Real.sq_sqrt (div_nonneg (le_of_lt hmd) (le_of_lt hSumPos)), hRel]
      have hDenNe : m_d + 18 * m_d ≠ 0 := by linarith
      field_simp [hDenNe]; ring
    have hStNn : 0 ≤ st := Real.sqrt_nonneg _
    exact ⟨hStSq, by nlinarith, by nlinarith, by linarith⟩

/-- Explicit `3 × 3` diagonal mass matrix `diag(m₁, m₂, m₃)` over `ℝ`. -/
def diag3Mat (m₁ m₂ m₃ : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  !![m₁, 0, 0; 0, m₂, 0; 0, 0, m₃]

/-- Exact Jacobian matrix `∂(tr M, tr M^2, det M) / ∂(m₁, m₂, m₃)` on `3 × 3` rank-3 spectra. -/
def spectralJacobian3 (m₁ m₂ m₃ : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  !![1,       1,       1;
     2 * m₁,  2 * m₂,  2 * m₃;
     m₂ * m₃, m₁ * m₃, m₁ * m₂]

/-- Flavor observable sector decomposition (`nMass = nUp + nDown + nLep + nNu`,
    `nMix = nCkm + nPmns`, `total = nMass + nMix`). -/
structure FlavorObsSpec where
  nUp : ℕ
  nDown : ℕ
  nLep : ℕ
  nNu : ℕ
  nCkm : ℕ
  nPmns : ℕ

/-- Total mass-sector observables across up, down, charged-lepton, and neutrino sectors. -/
def FlavorObsSpec.nMass (s : FlavorObsSpec) : ℕ :=
  s.nUp + s.nDown + s.nLep + s.nNu

/-- Total mixing and CP-phase observables across CKM and PMNS sectors. -/
def FlavorObsSpec.nMix (s : FlavorObsSpec) : ℕ :=
  s.nCkm + s.nPmns

/-- Total real flavor observables `nMass + nMix`. -/
def FlavorObsSpec.total (s : FlavorObsSpec) : ℕ :=
  s.nMass + s.nMix

/-- Standard Model 19 real flavor observables fitted in `χ²_19`: `6` quark masses (`3 + 3`),
    `3` charged lepton masses, `2` neutrino mass-squared splittings (`Δm²_21, Δm²_31`),
    `4` CKM observables (including `δ_CKM`), and `4` PMNS observables (including `δ_ν`).
    Restricting Yukawa phases to a discrete group (such as `ℤ_18`) removes continuous phase
    parameters, NOT the `2` physical CP-phase observables `δ_CKM` and `δ_ν`. -/
def smFlavorObs : FlavorObsSpec :=
  ⟨3, 3, 3, 2, 4, 4⟩

/-- Headline 4 (`F-4` — Algebraic Flavor Parameter-Counting Lower Bound):
    1. For ANY `M = diag(m₁, m₂, m₃)`, the three spectral invariants `(tr M, tr M^2, det M)`
       equal `(m₁ + m₂ + m₃, m₁^2 + m₂^2 + m₃^2, m₁ m₂ m₃)` and reconstruct the exact
       characteristic polynomial `(t - m₁)(t - m₂)(t - m₃)` via Newton-Vieta identities.
    2. Exact Vandermonde Jacobian determinant `det J = 2 (m₂ - m₁)(m₃ - m₁)(m₃ - m₂) > 0` for
       every strictly ordered spectrum `0 < m₁ < m₂ < m₃` (full rank `3`, locally invertible),
       and global injectivity on ordered spectra: identical `(tr M, tr M^2, det M)` forces
       `(m₁, m₂, m₃) = (n₁, n₂, n₃)`.
    3. Exact `3 → 2` constraint reductions:
       - Geometric ladder `m_k = m₀ r^k` satisfies `m₁ m₃ = m₂^2` (`m₃ = m₂^2 / m₁`),
       - Koide `Q = 2/3` (`3(x₁^2 + x₂^2 + x₃^2) = 2(x₁ + x₂ + x₃)^2`) forces
         `(x₃ - 2(x₁ + x₂))^2 = 3(x₁^2 + x₂^2) + 12 x₁ x₂`.
    4. Exact sector-wise and global continuous-moduli lower bounds: for any `FlavorObsSpec`
       with `s.nMass` mass observables and `s.nMix` mixing/CP observables, `k_min ≥ n_obs - r`
       holds per sector and globally, strict overdetermination (`k + r < n_obs`) leaves at least
       `n_obs - (k + r) > 0` unconstrained observables, and instantiating on `smFlavorObs`
       (`11` mass + `8` mixing/CP = `19` real SM flavor observables, with `δ_CKM` and `δ_ν`
       retained among the `19`) yields `19 - r ≤ kModuli` (so `kModuli ≤ 12` requires `r ≥ 7`
       exact inter-observable relations). -/
theorem thm_f4_flavor_parameter_counting_lower_bound :
    (∀ m₁ m₂ m₃ : ℝ,
      let M := diag3Mat m₁ m₂ m₃
      Matrix.trace M = m₁ + m₂ + m₃ ∧
      Matrix.trace (M * M) = m₁ ^ 2 + m₂ ^ 2 + m₃ ^ 2 ∧
      Matrix.det M = m₁ * m₂ * m₃ ∧
      (∀ t : ℝ,
        t ^ 3 - Matrix.trace M * t ^ 2 +
          ((Matrix.trace M ^ 2 - Matrix.trace (M * M)) / 2) * t - Matrix.det M =
          (t - m₁) * (t - m₂) * (t - m₃)) ∧
      Matrix.det (spectralJacobian3 m₁ m₂ m₃) = 2 * (m₂ - m₁) * (m₃ - m₁) * (m₃ - m₂)) ∧
    (∀ m₁ m₂ m₃ : ℝ, 0 < m₁ → m₁ < m₂ → m₂ < m₃ →
      0 < Matrix.det (spectralJacobian3 m₁ m₂ m₃) ∧
      Matrix.det (spectralJacobian3 m₁ m₂ m₃) ≠ 0) ∧
    (∀ m₁ m₂ m₃ n₁ n₂ n₃ : ℝ,
      m₁ < m₂ → m₂ < m₃ → n₁ < n₂ → n₂ < n₃ →
      Matrix.trace (diag3Mat m₁ m₂ m₃) = Matrix.trace (diag3Mat n₁ n₂ n₃) →
      Matrix.trace (diag3Mat m₁ m₂ m₃ * diag3Mat m₁ m₂ m₃) =
        Matrix.trace (diag3Mat n₁ n₂ n₃ * diag3Mat n₁ n₂ n₃) →
      Matrix.det (diag3Mat m₁ m₂ m₃) = Matrix.det (diag3Mat n₁ n₂ n₃) →
      m₁ = n₁ ∧ m₂ = n₂ ∧ m₃ = n₃) ∧
    (∀ m₀ r : ℝ, 0 < m₀ →
      let m₁ := m₀
      let m₂ := m₀ * r
      let m₃ := m₀ * r ^ 2
      m₁ * m₃ = m₂ ^ 2 ∧ m₃ = m₂ ^ 2 / m₁) ∧
    (∀ x₁ x₂ x₃ : ℝ,
      3 * (x₁ ^ 2 + x₂ ^ 2 + x₃ ^ 2) = 2 * (x₁ + x₂ + x₃) ^ 2 →
      x₁ ^ 2 + x₂ ^ 2 + x₃ ^ 2 = 4 * (x₁ * x₂ + x₂ * x₃ + x₃ * x₁) ∧
      (x₃ - 2 * (x₁ + x₂)) ^ 2 = 3 * (x₁ ^ 2 + x₂ ^ 2) + 12 * x₁ * x₂) ∧
    (∀ (s : FlavorObsSpec) (kMass kMix rMass rMix : ℕ),
      s.nMass ≤ kMass + rMass → s.nMix ≤ kMix + rMix →
      s.nMass - rMass ≤ kMass ∧
      s.nMix - rMix ≤ kMix ∧
      s.total - (rMass + rMix) ≤ kMass + kMix) ∧
    (∀ (s : FlavorObsSpec) (kModuli r : ℕ),
      (s.total ≤ kModuli + r → s.total - r ≤ kModuli) ∧
      (kModuli + r < s.total → 0 < s.total - (kModuli + r))) ∧
    (∀ kModuli r : ℕ,
      smFlavorObs.total ≤ kModuli + r →
      smFlavorObs.nMass = 11 ∧
      smFlavorObs.nMix = 8 ∧
      smFlavorObs.total = 19 ∧
      19 - r ≤ kModuli ∧
      (kModuli ≤ 12 → 7 ≤ r)) := by
  have hInv : ∀ m₁ m₂ m₃ : ℝ,
      Matrix.trace (diag3Mat m₁ m₂ m₃) = m₁ + m₂ + m₃ ∧
      Matrix.trace (diag3Mat m₁ m₂ m₃ * diag3Mat m₁ m₂ m₃) = m₁ ^ 2 + m₂ ^ 2 + m₃ ^ 2 ∧
      Matrix.det (diag3Mat m₁ m₂ m₃) = m₁ * m₂ * m₃ ∧
      Matrix.det (spectralJacobian3 m₁ m₂ m₃) = 2 * (m₂ - m₁) * (m₃ - m₁) * (m₃ - m₂) := by
    intro m₁ m₂ m₃
    refine ⟨?_, ?_, ?_, ?_⟩
    · simp [diag3Mat, Matrix.trace, Matrix.diag, Fin.sum_univ_three]
    · simp [diag3Mat, Matrix.trace, Matrix.diag, Matrix.mul_apply, Fin.sum_univ_three]; ring
    · simp [diag3Mat, Matrix.det_fin_three]
    · simp [spectralJacobian3, Matrix.det_fin_three]; ring
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro m₁ m₂ m₃ M
    rcases hInv m₁ m₂ m₃ with ⟨h1, h2, h3, hJ⟩
    refine ⟨h1, h2, h3, ?_, hJ⟩
    intro t
    dsimp only [M]
    rw [h1, h2, h3]
    ring
  · intro m₁ m₂ m₃ _ hm12 hm23
    rw [(hInv m₁ m₂ m₃).2.2.2]
    have hPos : 0 < 2 * (m₂ - m₁) * (m₃ - m₁) * (m₃ - m₂) := by
      have h1 : 0 < m₂ - m₁ := by linarith
      have h2 : 0 < m₃ - m₁ := by linarith
      have h3 : 0 < m₃ - m₂ := by linarith
      positivity
    exact ⟨hPos, ne_of_gt hPos⟩
  · intro m₁ m₂ m₃ n₁ n₂ n₃ hm12 hm23 hn12 hn23 hTr1 hTr2 hDet
    rcases hInv m₁ m₂ m₃ with ⟨hm1, hm2, hm3, _⟩
    rcases hInv n₁ n₂ n₃ with ⟨hn1, hn2, hn3, _⟩
    rw [hm1, hn1] at hTr1
    rw [hm2, hn2] at hTr2
    rw [hm3, hn3] at hDet
    have hPoly : ∀ t : ℝ,
        (t - m₁) * (t - m₂) * (t - m₃) = (t - n₁) * (t - n₂) * (t - n₃) := by
      intro t
      linear_combination
        -(t ^ 2) * hTr1 + (t * (m₁ + m₂ + m₃ + n₁ + n₂ + n₃) / 2) * hTr1 - (t / 2) * hTr2 - hDet
    have hm1Ge : n₁ ≤ m₁ := by
      have h0 := hPoly m₁
      have hProd : (m₁ - n₁) * (m₁ - n₂) * (m₁ - n₃) = 0 := by linear_combination -h0
      rcases mul_eq_zero.mp hProd with h12 | h3
      · rcases mul_eq_zero.mp h12 with h1 | h2
        · linarith
        · linarith
      · linarith
    have hn1Ge : m₁ ≤ n₁ := by
      have h0 := hPoly n₁
      have hProd : (n₁ - m₁) * (n₁ - m₂) * (n₁ - m₃) = 0 := by linear_combination h0
      rcases mul_eq_zero.mp hProd with h12 | h3
      · rcases mul_eq_zero.mp h12 with h1 | h2
        · linarith
        · linarith
      · linarith
    have hEq1 : m₁ = n₁ := le_antisymm hn1Ge hm1Ge
    have hSum23 : m₂ + m₃ = n₂ + n₃ := by linarith
    have hSq23 : m₂ ^ 2 + m₃ ^ 2 = n₂ ^ 2 + n₃ ^ 2 := by
      rw [hEq1] at hTr2
      linarith
    have hDiffSq : (m₃ - m₂) ^ 2 = (n₃ - n₂) ^ 2 := by
      linear_combination 2 * hSq23 - (m₂ + m₃ + n₂ + n₃) * hSum23
    have hDiffEq : m₃ - m₂ = n₃ - n₂ := by
      have hProd : ((m₃ - m₂) - (n₃ - n₂)) * ((m₃ - m₂) + (n₃ - n₂)) = 0 := by
        linear_combination hDiffSq
      rcases mul_eq_zero.mp hProd with h1 | h2 <;> linarith
    exact ⟨hEq1, by linarith, by linarith⟩
  · intro m₀ r hm₀ m₁ m₂ m₃
    have hm₀Ne : m₀ ≠ 0 := ne_of_gt hm₀
    refine ⟨by dsimp only [m₁, m₂, m₃]; ring, ?_⟩
    dsimp only [m₁, m₂, m₃]
    field_simp [hm₀Ne]
  · intro x₁ x₂ x₃ hK
    exact ⟨by linear_combination hK, by linear_combination hK⟩
  · intro s kMass kMix rMass rMix hMass hMix
    dsimp only [FlavorObsSpec.total]
    exact ⟨by omega, by omega, by omega⟩
  · intro s kModuli r
    exact ⟨fun h => by omega, fun h => by omega⟩
  · intro kModuli r h
    dsimp only [FlavorObsSpec.total, FlavorObsSpec.nMass, FlavorObsSpec.nMix, smFlavorObs] at h ⊢
    exact ⟨by omega, by omega, by omega, by omega, fun hLe => by omega⟩


/-! ## Section 3 (`F-5`): Model-Theoretic Phenomenal Independence & Base-Valence Symmetry Bridge -/

/-- Purely structural-functional discrete dynamical system `(S, step, obs)`. -/
structure StructuralSystem (S O : Type) where
  step : S → S
  obs : S → O

/-- Experiential extension equipping a `StructuralSystem` with an experiential status
    `isExperiential : Prop` and a phenomenal valence field `val : S → Int`. -/
structure ExperientialExtension (S O : Type) where
  base : StructuralSystem S O
  isExperiential : Prop
  val : S → Int

/-- Exact dynamical and observable isomorphism between two `ExperientialExtension`s. -/
structure StructuralIso {S₁ S₂ O : Type}
    (E₁ : ExperientialExtension S₁ O) (E₂ : ExperientialExtension S₂ O) where
  equiv : S₁ ≃ S₂
  comm_step : ∀ x : S₁, equiv (E₁.base.step x) = E₂.base.step (equiv x)
  pres_obs : ∀ x : S₁, E₂.base.obs (equiv x) = E₁.base.obs x

/-- A property `P` of `ExperientialExtension`s is purely structural iff it is preserved across
    every dynamical and observable isomorphism `StructuralIso`. -/
def IsPurelyStructural {S O : Type} (P : ExperientialExtension S O → Prop) : Prop :=
  ∀ E₁ E₂ : ExperientialExtension S O, Nonempty (StructuralIso E₁ E₂) → (P E₁ ↔ P E₂)

private theorem structuralIso_iterate {S₁ S₂ O : Type}
    {E₁ : ExperientialExtension S₁ O} {E₂ : ExperientialExtension S₂ O}
    (iso : StructuralIso E₁ E₂) :
    ∀ t : ℕ, ∀ x : S₁,
      iso.equiv (E₁.base.step^[t] x) = E₂.base.step^[t] (iso.equiv x) ∧
      E₂.base.obs (E₂.base.step^[t] (iso.equiv x)) = E₁.base.obs (E₁.base.step^[t] x) := by
  intro t
  induction t with
  | zero =>
    intro x
    exact ⟨rfl, iso.pres_obs x⟩
  | succ t ih =>
    intro x
    have hStep : iso.equiv (E₁.base.step^[t + 1] x) = E₂.base.step^[t + 1] (iso.equiv x) := by
      rw [Function.iterate_succ_apply', Function.iterate_succ_apply', iso.comm_step, (ih x).1]
    refine ⟨hStep, ?_⟩
    rw [← hStep, iso.pres_obs]

/-- Vibe base valence condition on a 24-slot `DockState`: ternary values in `{-1, 0, +1}` and
    exact charge-conjugation oddness `val (conjDock d) = -val d`. -/
def IsVibeBaseValence (val : DockState → Int) : Prop :=
  (∀ d : DockState, val d = -1 ∨ val d = 0 ∨ val d = 1) ∧
  (∀ d : DockState, val (conjDock d) = -val d)

/-- Concrete `C`-odd ternary dock valence witnessing slot `0`. -/
def slot0Valence (d : DockState) : Int :=
  (d ⟨0, by decide⟩).value

/-- Concrete `C`-odd ternary dock valence given by the sign of total dock charge `dockCharge d`. -/
def signumDockValence (d : DockState) : Int :=
  if 0 < dockCharge d then 1 else if dockCharge d < 0 then -1 else 0

/-- Localized positive 24-slot dock state (`+1` on all 24 slots). -/
def posDock : DockState := fun _ => .pos

private theorem slot0Valence_isBase : IsVibeBaseValence slot0Valence := by
  refine ⟨?_, ?_⟩
  · intro d
    unfold slot0Valence
    cases d ⟨0, by decide⟩ <;> simp [Tone.value]
  · intro d
    unfold slot0Valence conjDock
    cases d ⟨0, by decide⟩ <;> decide

private theorem signumDockValence_isBase : IsVibeBaseValence signumDockValence := by
  refine ⟨?_, ?_⟩
  · intro d
    unfold signumDockValence
    split_ifs <;> simp
  · intro d
    unfold signumDockValence
    rw [dockCharge_conj]
    split_ifs <;> omega

/-- Headline 5 (`F-5` — Formal Model-Theoretic Phenomenal Independence Theorem):
    1. **Structural Isomorphism Preservation (Zombie & Valence-Sign Independence):**
       For ANY `StructuralSystem` `M` on `(S, O)` and ANY valence assignment `v : S → Int`,
       there exist three extensions `E_live` (`isExperiential = True`, `val = v`), `E_zombie`
       (`isExperiential = False`, `val = 0`), and `E_flipped` (`isExperiential = True`,
       `val = -v`) linked by exact all-time dynamical/observable isomorphisms `StructuralIso`.
       Consequently, NO purely structural property `P` (`IsPurelyStructural P`) satisfied by
       `E_live` can ever entail `isExperiential`, fix `val`, or even fix valence polarity `val`
       when restricted to experiential extensions `E.isExperiential` (whenever `∃ x, v x ≠ 0`).
    2. **Non-Vacuous Base-Postulate Consistency on `DockState`:**
       Vibe's `C`-odd ternary base valence condition `IsVibeBaseValence` is constructively
       inhabited by non-trivial models (`slot0Valence` and `signumDockValence`), AND forces
       strict vacuum neutrality `val v1Dock = 0` and exact conjugate determination
       `val (conjDock d) = -val d` (`val d + val (conjDock d) = 0`) for EVERY model. -/
theorem thm_f5_phenomenal_independence_no_go :
    (∀ {S O : Type} (M : StructuralSystem S O) (v : S → Int),
      ∃ (E_live E_zombie E_flipped : ExperientialExtension S O)
        (isoZ : StructuralIso E_live E_zombie)
        (isoF : StructuralIso E_live E_flipped),
        E_live.base = M ∧ E_zombie.base = M ∧ E_flipped.base = M ∧
        E_live.isExperiential ∧ ¬ E_zombie.isExperiential ∧ E_flipped.isExperiential ∧
        E_live.val = v ∧ E_zombie.val = (fun _ => 0) ∧ E_flipped.val = (fun x => -v x) ∧
        (∀ t : ℕ, ∀ x : S,
          isoZ.equiv (E_live.base.step^[t] x) = E_zombie.base.step^[t] (isoZ.equiv x) ∧
          E_zombie.base.obs (E_zombie.base.step^[t] (isoZ.equiv x)) =
            E_live.base.obs (E_live.base.step^[t] x)) ∧
        (∀ t : ℕ, ∀ x : S,
          isoF.equiv (E_live.base.step^[t] x) = E_flipped.base.step^[t] (isoF.equiv x) ∧
          E_flipped.base.obs (E_flipped.base.step^[t] (isoF.equiv x)) =
            E_live.base.obs (E_live.base.step^[t] x)) ∧
        (∀ P : ExperientialExtension S O → Prop,
          IsPurelyStructural P → P E_live →
          P E_zombie ∧ P E_flipped ∧
          ¬ (∀ E : ExperientialExtension S O, P E → E.isExperiential) ∧
          ((∃ x : S, v x ≠ 0) →
            ¬ (∀ E : ExperientialExtension S O, P E → E.val = v) ∧
            ¬ (∀ E : ExperientialExtension S O, P E → E.isExperiential → E.val = v)))) ∧
    (IsVibeBaseValence slot0Valence ∧
      IsVibeBaseValence signumDockValence ∧
      slot0Valence posDock = 1 ∧
      signumDockValence posDock = 1 ∧
      ∀ val : DockState → Int, IsVibeBaseValence val →
        val v1Dock = 0 ∧
        ∀ d : DockState, val (conjDock d) = -val d ∧ val d + val (conjDock d) = 0) := by
  refine ⟨?_, slot0Valence_isBase, signumDockValence_isBase, rfl, by decide, ?_⟩
  · intro S O M v
    let E_live : ExperientialExtension S O := ⟨M, True, v⟩
    let E_zombie : ExperientialExtension S O := ⟨M, False, fun _ => 0⟩
    let E_flipped : ExperientialExtension S O := ⟨M, True, fun x => -v x⟩
    let isoZ : StructuralIso E_live E_zombie := ⟨Equiv.refl S, fun _ => rfl, fun _ => rfl⟩
    let isoF : StructuralIso E_live E_flipped := ⟨Equiv.refl S, fun _ => rfl, fun _ => rfl⟩
    refine ⟨E_live, E_zombie, E_flipped, isoZ, isoF,
      rfl, rfl, rfl, trivial, id, trivial, rfl, rfl, rfl,
      structuralIso_iterate isoZ, structuralIso_iterate isoF, ?_⟩
    intro P hStruct hPLive
    have hPZombie : P E_zombie := (hStruct E_live E_zombie ⟨isoZ⟩).mp hPLive
    have hPFlipped : P E_flipped := (hStruct E_live E_flipped ⟨isoF⟩).mp hPLive
    refine ⟨hPZombie, hPFlipped, ?_, ?_⟩
    · intro hDeduce
      exact hDeduce E_zombie hPZombie
    · rintro ⟨x, hx⟩
      refine ⟨?_, ?_⟩
      · intro hFixVal
        have hEq := congrFun (hFixVal E_zombie hPZombie) x
        exact hx hEq.symm
      · intro hFixExpVal
        have hEq : -v x = v x := congrFun (hFixExpVal E_flipped hPFlipped trivial) x
        omega
  · intro val ⟨_, hOdd⟩
    have hVac : val v1Dock = 0 := by
      have h := hOdd v1Dock
      rw [conjDock_fixes_v1] at h
      omega
    refine ⟨hVac, fun d => ⟨hOdd d, by have := hOdd d; omega⟩⟩

/-- Headline 6 (`F-5` — Valence-Bridge Invariants Forced by Vibe's `C`-Odd Base Postulate):
    Given any finite state space `S`, involution `C : S → S` (`C (C x) = x`), and `C`-odd
    valence field `val : S → ℚ` (`val (C x) = -val x`):
    1. Every `C`-fixed state (`C x = x`, including the calm vacuum) has strictly zero valence
       `val x = 0`.
    2. Exact antisymmetrization identity `2 ∑ w x * val x = ∑ (w x - w (C x)) * val x`, so
       EVERY `C`-symmetric ensemble (`w (C x) = w x`) has exact zero mean valence.
    3. Strictly nonzero net valence (`∑ w x * val x ≠ 0`) requires an asymmetric localized
       subject breaking `C`-invariance on its support (`∃ x, w x ≠ w (C x) ∧ C x ≠ x ∧ val x ≠ 0`).
    4. Concrete `DockState` instantiation: `v1Dock` is `C`-fixed with `0` valence, the
       `C`-symmetric pair `(1/2) posDock + (1/2) (conjDock posDock)` has exact `0` mean valence,
       while the localized subject `posDock` breaks `C`-invariance with valence `+1 ≠ 0`. -/
theorem thm_f5_valence_bridge_invariants_from_base :
    (∀ {S : Type} [Fintype S] (C : S → S) (val : S → ℚ),
      (∀ x : S, C (C x) = x) →
      (∀ x : S, val (C x) = -val x) →
      (∀ x : S, C x = x → val x = 0) ∧
      (∀ w : S → ℚ, 2 * (∑ x : S, w x * val x) = ∑ x : S, (w x - w (C x)) * val x) ∧
      (∀ w : S → ℚ, (∀ x : S, w (C x) = w x) → ∑ x : S, w x * val x = 0) ∧
      (∀ w : S → ℚ, (∑ x : S, w x * val x ≠ 0) →
        ∃ x : S, w x ≠ w (C x) ∧ C x ≠ x ∧ val x ≠ 0)) ∧
    (conjDock v1Dock = v1Dock ∧
      conjDock posDock ≠ posDock ∧
      (slot0Valence v1Dock : ℚ) = 0 ∧
      (1 / 2 : ℚ) * (slot0Valence posDock : ℚ) +
        (1 / 2 : ℚ) * (slot0Valence (conjDock posDock) : ℚ) = 0 ∧
      (slot0Valence posDock : ℚ) = 1 ∧
      (slot0Valence posDock : ℚ) ≠ 0) := by
  have hVac0 : slot0Valence v1Dock = 0 := rfl
  have hPos1 : slot0Valence posDock = 1 := rfl
  have hNeg1 : slot0Valence (conjDock posDock) = -1 := rfl
  refine ⟨?_, conjDock_fixes_v1, ?_, by rw [hVac0]; norm_num,
    by rw [hPos1, hNeg1]; norm_num, by rw [hPos1]; norm_num, by rw [hPos1]; norm_num⟩
  · intro S _ C val hInv hOdd
    have hFix : ∀ x : S, C x = x → val x = 0 := by
      intro x hx
      have h := hOdd x
      rw [hx] at h
      linarith
    have hAnti : ∀ w : S → ℚ,
        2 * (∑ x : S, w x * val x) = ∑ x : S, (w x - w (C x)) * val x := by
      intro w
      let eC : S ≃ S := ⟨C, C, hInv, hInv⟩
      have hComp : ∑ x : S, w (C x) * val (C x) = ∑ x : S, w x * val x :=
        Equiv.sum_comp eC (fun x => w x * val x)
      have hNeg : ∑ x : S, w (C x) * val (C x) = -(∑ x : S, w (C x) * val x) := by
        rw [← Finset.sum_neg_distrib]
        refine Finset.sum_congr rfl fun x _ => ?_
        rw [hOdd x]
        ring
      have hSub : ∑ x : S, (w x - w (C x)) * val x =
          (∑ x : S, w x * val x) - ∑ x : S, w (C x) * val x := by
        rw [← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl fun x _ => by ring
      linarith
    have hSymZero : ∀ w : S → ℚ, (∀ x : S, w (C x) = w x) → ∑ x : S, w x * val x = 0 := by
      intro w hSym
      have hA := hAnti w
      have hZ : ∑ x : S, (w x - w (C x)) * val x = 0 :=
        Finset.sum_eq_zero fun x _ => by rw [hSym x]; ring
      linarith
    refine ⟨hFix, hAnti, hSymZero, ?_⟩
    intro w hNe
    have hA := hAnti w
    have hSumNe : ∑ x : S, (w x - w (C x)) * val x ≠ 0 := by
      intro h0
      apply hNe
      linarith
    obtain ⟨x, _, hx⟩ := Finset.exists_ne_zero_of_sum_ne_zero hSumNe
    have hWne : w x ≠ w (C x) := by
      intro hEq
      apply hx
      rw [hEq]
      ring
    have hVne : val x ≠ 0 := by
      intro hEq
      apply hx
      rw [hEq]
      ring
    have hCne : C x ≠ x := by
      intro hEq
      exact hVne (hFix x hEq)
    exact ⟨x, hWne, hCne, hVne⟩
  · intro hEq
    have h0 := congrFun hEq ⟨0, by decide⟩
    simp [conjDock, posDock, Tone.dual] at h0

end Frontier
end Vibe

end
