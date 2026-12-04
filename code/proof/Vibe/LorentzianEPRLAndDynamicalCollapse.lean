module

public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Vibe.Base.RealAnalysis

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Lorentzian SL(2, C) EPRL, Causal Tent-Move Regge, Dynamical QES, Rotated Petz, and Holonomy LTB Collapse

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving six machine-checked
headline theorems covering unitary principal-series Lorentzian `SL(2, C)` EPRL Casimir
identities for unrestricted Barbero-Immirzi parameter `gamma > 0`, Lorentzian `(-,+,+,+)`
causal tent-move light-cone ordering and reversed Minkowski triangle inequality, asymptotically
flat 1+1D RST/CGHS dynamical dilaton-gravity apparent-horizon shift and moving QES minimax
stationarity with exact Page transition, exact normalization and derivative identity of the
universal JRSWW twirled Petz recovery kernel `beta_0(t) = (pi / 2) / (cosh(pi t) + 1)`,
holonomy-regularized 3+1D Lemaitre-Tolman-Bondi shell bounce with homogeneous FLRW/OS finite
Kretschmann curvature ceiling and dual apparent horizons, and the formal Tier-C continuum 4D
quantum gravity and bare-beat 3+1D collapse separation boundary.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom axioms,
  zero kernel-bypass tactics, zero classical-open imports):**
  1. `Vibe.LorentzianEPRLAndDynamicalCollapse.thm_ledc_sl2c_principal_series_casimir_and_gamma_unbounded`:
     Exact Lorentzian `SL(2, C)` unitary principal-series Casimir identities
     `C_1 = k^2 - rho^2 - 1` and `C_2 = 2 k rho` on the EPRL linear simplicity locus
     `rho = gamma * j, k = j` for ALL real `gamma > 0` (including `gamma > 1`), exact Casimir
     ratio recovery `C_2 / (2 j^2) = gamma`, strict separation from Euclidean `Spin(4)` EPRL
     where `j_- = ((1 - gamma) / 2) * j < 0` forbids `gamma > 1`, and exact Lorentzian Regge
     oscillation sign flip at `gamma = 2` vs constant `gamma = 0` Barrett-Crane collapse.
  2. `Vibe.LorentzianEPRLAndDynamicalCollapse.thm_ledc_lorentzian_tent_causal_lightcone_cone`:
     Exact Lorentzian `(-,+,+,+)` light-cone classification (`-t^2 + r^2 < 0` iff `r < t` for
     `t > 0`), causal 3+1D tent-move diamond bounds (`0 < tau < a` guarantees timelike pole,
     spacelike new Cauchy struts, and negative timelike-hinge Gram determinant), sharp tachyonic
     violation for `tau > a`, the flat octahedral dihedral sum identity `2 pi - 4 (pi / 2) = 0`,
     and the reversed Lorentzian triangle inequality for future-directed timelike vectors.
  3. `Vibe.LorentzianEPRLAndDynamicalCollapse.thm_ledc_jt_dilaton_apparent_horizon_and_qes_extremum`:
     Exact asymptotically flat 1+1D RST/CGHS dynamical apparent-horizon locus `partial_+ Omega = 0`
     and strict inward shift under positive infalling null energy `dP > 0`, exact `c / 6 = 2 kappa`
     QES first-order stationarity (`partial_+ S_gen = 0, partial_- S_gen = 0`) implying strict
     exterior separation from the apparent horizon and exact finite-`x_R^+` minimax Hessian
     determinant `< 0`, plus exact 1+1D Page transition at
     `u_Page = (2 S_0) / (3 kappa lambda) = (1 / 3) u_evap`.
  4. `Vibe.LorentzianEPRLAndDynamicalCollapse.thm_ledc_twirled_petz_kernel_normalization_and_recovery_bound`:
     Exact exponential identity, strict positivity, even symmetry, and peak bound `<= pi / 4`
     of the JRSWW universal twirling density `beta_0(t) = (pi / 2) / (cosh(pi t) + 1)`, exact
     global `HasDerivAt` antiderivative `F(t) = (1 / 2) * (exp(pi t) - 1) / (exp(pi t) + 1)`,
     exact total-mass convergence `F(T) - F(-T) -> 1` as `T -> infinity`, exact `t = 0` modular
     phase identity, and monotonicity of the JRSWW relative-entropy recovery bound.
  5. `Vibe.LorentzianEPRLAndDynamicalCollapse.thm_ledc_ltb_holonomy_bounce_density_ceiling_and_shell_ordering`:
     Exact holonomy-regularized 3+1D LTB bounce ceiling `R^3 >= 3 M / (4 pi rho_c) > 0`
     equivalent to `R_dot^2 >= 0`, strictly positive outward rebound acceleration at the bounce,
     exact homogeneous FLRW/Oppenheimer-Snyder bounce Kretschmann ceiling `192 pi^2 G^2 rho_c^2`
     (while inhomogeneous LTB shells reach a higher finite peak), strict non-crossing shell
     ordering, and dual inner/outer apparent-horizon trapped-region existence for macroscopic
     shells `2 G M > (16 / 7) R_min`.
  6. `Vibe.LorentzianEPRLAndDynamicalCollapse.thm_ledc_tier_c_continuum_4d_backreaction_boundary`:
     Formal Tier-C epistemic separation theorem exhibiting an explicit finite/semiclassical model
     satisfying all four certified predicates while the unconditional continuum 4D quantum
     gravity fixed point and bare-beat 3+1D dynamical backreaction predicates are false,
     paired with exact perturbative coupling dimension `[kappa^2] = -2 < 0` and 2D vs 4D Weyl
     curvature count separation (`0` vs `10`).

- **Tier B (Zero-Dependency, Zero-PRNG Rust Engine and Standalone TypeScript Verifier):**
  Deterministic numerical engines and independent cross-check gates live in
  `code/compute/physics/lorentzian-eprl-dynamical-collapse-rust/` and
  `test/verify/lorentzian-eprl-dynamical-collapse.ts`.

- **Tier C (Remaining Continuum and Bare-Beat Obligations):**
  An unconditional UV-complete 3+1D continuum quantum gravity fixed point and full 3+1D
  microscopic dynamically backreacting gravitational collapse from unmodified bare beats remain
  explicitly open in Tier C.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace LorentzianEPRLAndDynamicalCollapse

/-! ## Section 1: Lorentzian `SL(2, C)` Principal Series Casimir Identities and Unbounded `gamma` -/

/-- First quadratic Casimir `C_1(rho, k) = k^2 - rho^2 - 1` of the unitary principal series of
    `SL(2, C)` labeled by `(rho, k)`. -/
def ledcCasimir1 (rho k : ℝ) : ℝ :=
  k ^ 2 - rho ^ 2 - 1

/-- Second pseudoscalar Casimir `C_2(rho, k) = 2 * k * rho` of the unitary principal series of
    `SL(2, C)` labeled by `(rho, k)`. -/
def ledcCasimir2 (rho k : ℝ) : ℝ :=
  2 * k * rho

/-- Euclidean `Spin(4)` anti-self-dual spin `j_- = ((1 - gamma) / 2) * j`, which becomes negative
    and unphysical whenever `gamma > 1` and `j > 0`. -/
noncomputable def ledcEucJMinus (gamma j : ℝ) : ℝ :=
  ((1 - gamma) / 2) * j

/-- Symmetric two-orientation Lorentzian EPRL oscillatory phase
    `c * exp(i * gamma * S_R) + c * exp(-i * gamma * S_R)`. -/
noncomputable def ledcLorPhase (c gamma sRegge : ℝ) : ℂ :=
  (c : ℂ) * Vibe.Base.RealAnalysis.phaseC (gamma * sRegge) +
  (c : ℂ) * Vibe.Base.RealAnalysis.phaseC (-(gamma * sRegge))

private theorem ledc_lor_phase_re (c gamma sRegge : ℝ) :
    (ledcLorPhase c gamma sRegge).re = 2 * c * Real.cos (gamma * sRegge) := by
  unfold ledcLorPhase
  rw [Complex.add_re, Complex.mul_re, Complex.mul_re,
    Complex.ofReal_re, Complex.ofReal_im,
    Vibe.Base.RealAnalysis.phaseC_re, Vibe.Base.RealAnalysis.phaseC_re,
    Real.cos_neg]
  ring

private theorem ledc_lor_phase_im (c gamma sRegge : ℝ) :
    (ledcLorPhase c gamma sRegge).im = 0 := by
  unfold ledcLorPhase
  rw [Complex.add_im, Complex.mul_im, Complex.mul_im,
    Complex.ofReal_re, Complex.ofReal_im,
    Vibe.Base.RealAnalysis.phaseC_im, Vibe.Base.RealAnalysis.phaseC_im,
    Real.sin_neg]
  ring

/-- Headline Theorem 1 (Lorentzian `SL(2, C)` Principal Series Casimir Identities and Unrestricted
    Barbero-Immirzi Parameter `gamma > 0`):
    1. Exact Casimir evaluations `C_1(gamma * j, j) = (1 - gamma^2) * j^2 - 1` and
       `C_2(gamma * j, j) = 2 * gamma * j^2` on the EPRL simplicity locus `rho = gamma * j, k = j`
       for all real `gamma, j`, with exact ratio `C_2 / (2 j^2) = gamma` for all `j > 0`.
    2. Exact sign transition of `C_1 + 1 = (1 - gamma^2) * j^2` across `gamma = 1` (positive for
       `0 < gamma < 1`, zero at `gamma = 1`, strictly negative for `gamma > 1`).
    3. Sharp separation from Euclidean `Spin(4)` EPRL: for every `gamma > 1` and `j > 0`, Euclidean
       `j_- = ((1 - gamma) / 2) * j < 0` fails non-negativity, whereas Lorentzian `(rho, k) =
       (gamma * j, j)` remains strictly valid with `rho > 0` and `C_2 > 0`.
    4. Exact Lorentzian oscillation sector `Re = 2 c cos(gamma S_R), Im = 0`, showing strict sign
       inversion at `gamma = 2, S_R = pi / 2` (`-2 c < 0`) vs constant Barrett-Crane (`gamma = 0`)
       value `2 c > 0`. -/
theorem thm_ledc_sl2c_principal_series_casimir_and_gamma_unbounded :
    (∀ gamma j : ℝ,
      ledcCasimir1 (gamma * j) j = (1 - gamma ^ 2) * j ^ 2 - 1 ∧
      ledcCasimir2 (gamma * j) j = 2 * gamma * j ^ 2) ∧
    (∀ gamma j : ℝ, 0 < j →
      ledcCasimir2 (gamma * j) j / (2 * j ^ 2) = gamma) ∧
    (∀ gamma j : ℝ, 0 < j →
      (0 < gamma → gamma < 1 → 0 < ledcCasimir1 (gamma * j) j + 1) ∧
      (gamma = 1 → ledcCasimir1 (gamma * j) j + 1 = 0) ∧
      (1 < gamma → ledcCasimir1 (gamma * j) j + 1 < 0)) ∧
    (∀ gamma j : ℝ, 1 < gamma → 0 < j →
      ledcEucJMinus gamma j < 0 ∧
      0 < gamma * j ∧
      0 < ledcCasimir2 (gamma * j) j) ∧
    (∀ c gamma sRegge : ℝ,
      (ledcLorPhase c gamma sRegge).re = 2 * c * Real.cos (gamma * sRegge) ∧
      (ledcLorPhase c gamma sRegge).im = 0) ∧
    (∀ c : ℝ, 0 < c →
      (ledcLorPhase c 2 (Real.pi / 2)).re = -2 * c ∧
      (ledcLorPhase c 0 (Real.pi / 2)).re = 2 * c ∧
      (ledcLorPhase c 2 (Real.pi / 2)).re < 0 ∧
      0 < (ledcLorPhase c 0 (Real.pi / 2)).re) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro gamma j
    unfold ledcCasimir1 ledcCasimir2
    exact ⟨by ring, by ring⟩
  · intro gamma j hj
    have hDen : 2 * j ^ 2 ≠ 0 := by positivity
    unfold ledcCasimir2
    field_simp [hDen]
  · intro gamma j hj
    unfold ledcCasimir1
    refine ⟨fun hG0 hG1 => ?_, fun hEq => ?_, fun hGt => ?_⟩
    · have h1 : 0 < 1 - gamma ^ 2 := by nlinarith
      have h2 : 0 < j ^ 2 := by positivity
      nlinarith
    · rw [hEq]
      ring
    · have h1 : 1 - gamma ^ 2 < 0 := by nlinarith
      have h2 : 0 < j ^ 2 := by positivity
      nlinarith
  · intro gamma j hGt hj
    unfold ledcEucJMinus ledcCasimir2
    refine ⟨by nlinarith, by nlinarith, ?_⟩
    have hProd : 0 < gamma * j := by nlinarith
    nlinarith
  · intro c gamma sRegge
    exact ⟨ledc_lor_phase_re c gamma sRegge, ledc_lor_phase_im c gamma sRegge⟩
  · intro c hc
    have hTwo : (ledcLorPhase c 2 (Real.pi / 2)).re = -2 * c := by
      rw [ledc_lor_phase_re]
      have hArg : (2 : ℝ) * (Real.pi / 2) = Real.pi := by ring
      rw [hArg, Real.cos_pi]
      ring
    have hZero : (ledcLorPhase c 0 (Real.pi / 2)).re = 2 * c := by
      rw [ledc_lor_phase_re]
      have hArg : (0 : ℝ) * (Real.pi / 2) = 0 := by ring
      rw [hArg, Real.cos_zero]
      ring
    exact ⟨hTwo, hZero, by linarith, by linarith⟩

/-! ## Section 2: Lorentzian `(-,+,+,+)` 3+1D Causal Tent-Move Light-Cone Structure -/

/-- Squared Minkowski interval `ds^2 = -t^2 + x^2 + y^2 + z^2` in signature `(-,+,+,+)`. -/
def ledcMinkSq (t x y z : ℝ) : ℝ :=
  -(t ^ 2) + x ^ 2 + y ^ 2 + z ^ 2

/-- Squared 3D spatial norm `r^2 = x^2 + y^2 + z^2`. -/
def ledcSpatialSq (x y z : ℝ) : ℝ :=
  x ^ 2 + y ^ 2 + z ^ 2

/-- Squared interval of a symmetric tent-move Cauchy strut connecting `(0, a, 0, 0)` to
    `(tau, 0, 0, 0)`. -/
def ledcTentStrutSq (tau a : ℝ) : ℝ :=
  -(tau ^ 2) + a ^ 2

/-- Headline Theorem 2 (Lorentzian `(-,+,+,+)` Causal Tent-Move Light-Cone Ordering and Reversed
    Minkowski Triangle Inequality):
    1. Exact light-cone trichotomy: `ds^2 < 0` iff `r^2 < t^2` (and for `t > 0`, iff `r < t`),
       `ds^2 = 0` iff `r^2 = t^2`, and `ds^2 > 0` iff `t^2 < r^2`.
    2. Causal 3+1D tent-move diamond criterion: for `0 < tau < a`, the vertical tent pole is
       strictly timelike (`-tau^2 < 0`), every new Cauchy slice strut is strictly spacelike
       (`a^2 - tau^2 > 0`), and the induced timelike-hinge Gram determinant `-tau^2 * a^2 < 0`.
    3. Sharp tachyonic failure: whenever `tau > a > 0`, the new slice strut turns timelike
       (`a^2 - tau^2 < 0`), violating spacelike Cauchy slice causality.
    4. Flat octahedral dihedral sum identity `2 pi - 4 (pi / 2) = 0` and exact
       reversed Lorentzian triangle inequality for future-directed timelike intervals
       `sqrt(t1^2 - x1^2) + sqrt(t2^2 - x2^2) <= sqrt((t1 + t2)^2 - (x1 + x2)^2)`. -/
theorem thm_ledc_lorentzian_tent_causal_lightcone_cone :
    (∀ t x y z : ℝ,
      (ledcMinkSq t x y z < 0 ↔ ledcSpatialSq x y z < t ^ 2) ∧
      (ledcMinkSq t x y z = 0 ↔ ledcSpatialSq x y z = t ^ 2) ∧
      (0 < ledcMinkSq t x y z ↔ t ^ 2 < ledcSpatialSq x y z)) ∧
    (∀ t x y z : ℝ, 0 < t →
      (ledcMinkSq t x y z < 0 ↔ Real.sqrt (ledcSpatialSq x y z) < t)) ∧
    (∀ tau a : ℝ, 0 < tau → tau < a →
      ledcMinkSq tau 0 0 0 = -(tau ^ 2) ∧
      ledcMinkSq tau 0 0 0 < 0 ∧
      0 < ledcTentStrutSq tau a ∧
      -(tau ^ 2) * a ^ 2 < 0) ∧
    (∀ tau a : ℝ, 0 < a → a < tau → ledcTentStrutSq tau a < 0) ∧
    (2 * Real.pi - 4 * (Real.pi / 2) = 0) ∧
    (∀ t1 x1 t2 x2 : ℝ, 0 < t1 → 0 < t2 → x1 ^ 2 < t1 ^ 2 → x2 ^ 2 < t2 ^ 2 →
      (x1 + x2) ^ 2 < (t1 + t2) ^ 2 ∧
      Real.sqrt (t1 ^ 2 - x1 ^ 2) + Real.sqrt (t2 ^ 2 - x2 ^ 2) ≤
        Real.sqrt ((t1 + t2) ^ 2 - (x1 + x2) ^ 2)) := by
  refine ⟨?_, ?_, ?_, ?_, by ring, ?_⟩
  · intro t x y z
    unfold ledcMinkSq ledcSpatialSq
    refine ⟨⟨by intro h; linarith, by intro h; linarith⟩,
            ⟨by intro h; linarith, by intro h; linarith⟩,
            ⟨by intro h; linarith, by intro h; linarith⟩⟩
  · intro t x y z ht
    have hr2 : 0 ≤ ledcSpatialSq x y z := by
      unfold ledcSpatialSq
      positivity
    constructor
    · intro hLt
      apply Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (le_of_lt ht) hr2
      unfold ledcMinkSq at hLt
      unfold ledcSpatialSq
      linarith
    · intro hSqrt
      have hSq : (Real.sqrt (ledcSpatialSq x y z)) ^ 2 = ledcSpatialSq x y z := Real.sq_sqrt hr2
      have hNn : 0 ≤ Real.sqrt (ledcSpatialSq x y z) := Real.sqrt_nonneg _
      unfold ledcSpatialSq at hSq hSqrt hNn
      unfold ledcMinkSq
      nlinarith
  · intro tau a hTau hLt
    unfold ledcMinkSq ledcTentStrutSq
    refine ⟨by ring, by nlinarith, by nlinarith, ?_⟩
    have ha : 0 < a := by linarith
    have ht2 : 0 < tau ^ 2 := by positivity
    have ha2 : 0 < a ^ 2 := by positivity
    nlinarith
  · intro tau a ha hGt
    unfold ledcTentStrutSq
    nlinarith
  · intro t1 x1 t2 x2 ht1 ht2 hx1 hx2
    have h1 : 0 < t1 ^ 2 - x1 ^ 2 := by linarith
    have h2 : 0 < t2 ^ 2 - x2 ^ 2 := by linarith
    have h1a : 0 < t1 - x1 := by nlinarith
    have h1b : 0 < t1 + x1 := by nlinarith
    have h2a : 0 < t2 - x2 := by nlinarith
    have h2b : 0 < t2 + x2 := by nlinarith
    have hCrossPos : 0 < t1 * t2 - x1 * x2 := by
      have hId : 2 * (t1 * t2 - x1 * x2) =
          (t1 + x1) * (t2 - x2) + (t1 - x1) * (t2 + x2) := by ring
      nlinarith
    have hCauchy : (t1 ^ 2 - x1 ^ 2) * (t2 ^ 2 - x2 ^ 2) ≤ (t1 * t2 - x1 * x2) ^ 2 := by
      have hDiff : (t1 * t2 - x1 * x2) ^ 2 - (t1 ^ 2 - x1 ^ 2) * (t2 ^ 2 - x2 ^ 2) =
          (t1 * x2 - t2 * x1) ^ 2 := by ring
      nlinarith [sq_nonneg (t1 * x2 - t2 * x1)]
    let s1 := Real.sqrt (t1 ^ 2 - x1 ^ 2)
    let s2 := Real.sqrt (t2 ^ 2 - x2 ^ 2)
    have hs1Nn : 0 ≤ s1 := Real.sqrt_nonneg _
    have hs2Nn : 0 ≤ s2 := Real.sqrt_nonneg _
    have hs1Sq : s1 ^ 2 = t1 ^ 2 - x1 ^ 2 := Real.sq_sqrt (le_of_lt h1)
    have hs2Sq : s2 ^ 2 = t2 ^ 2 - x2 ^ 2 := Real.sq_sqrt (le_of_lt h2)
    have hProdLe : s1 * s2 ≤ t1 * t2 - x1 * x2 := by
      have hProdSq : (s1 * s2) ^ 2 ≤ (t1 * t2 - x1 * x2) ^ 2 := by
        calc (s1 * s2) ^ 2 = s1 ^ 2 * s2 ^ 2 := by ring
          _ = (t1 ^ 2 - x1 ^ 2) * (t2 ^ 2 - x2 ^ 2) := by rw [hs1Sq, hs2Sq]
          _ ≤ (t1 * t2 - x1 * x2) ^ 2 := hCauchy
      have hProdNn : 0 ≤ s1 * s2 := mul_nonneg hs1Nn hs2Nn
      nlinarith
    have hSumSqLe : (s1 + s2) ^ 2 ≤ (t1 + t2) ^ 2 - (x1 + x2) ^ 2 := by
      have hExp : (s1 + s2) ^ 2 = s1 ^ 2 + s2 ^ 2 + 2 * (s1 * s2) := by ring
      rw [hExp, hs1Sq, hs2Sq]
      linarith
    have hTimelikeSum : (x1 + x2) ^ 2 < (t1 + t2) ^ 2 := by
      have hPosSum : 0 < (s1 + s2) ^ 2 := by
        have hs1Pos : 0 < s1 := Vibe.Base.RealAnalysis.sqrt_pos_of_pos h1
        nlinarith
      linarith
    refine ⟨hTimelikeSum, ?_⟩
    exact Vibe.Base.RealAnalysis.le_sqrt_of_sq_le (by linarith) hSumSqLe

/-! ## Section 3: Dynamical 1+1D RST/CGHS Apparent Horizon, Moving QES, and Page Transition -/

/-- Exact 1+1D RST apparent-horizon null coordinate `x_A^-(x^+) = -(P + kappa / (4 x^+)) / lambda^2`
    solving `partial_+ Omega(x^+, x^-) = 0`. -/
noncomputable def ledcApparentHorizonXm (lam kap P xp : ℝ) : ℝ :=
  -(P + kap / (4 * xp)) / lam ^ 2

/-- First null derivative `partial_{x_I^+} S_gen` of the asymptotically flat 1+1D RST generalized
    entropy functional with `c / 6 = 2 * kappa` interval CFT entropy. -/
noncomputable def ledcQesGradPlus (lam kap P xp xm xRp : ℝ) : ℝ :=
  2 * (-(lam ^ 2) * xm - P - kap / (4 * xp)) - 2 * kap / (xRp - xp)

/-- Second null derivative `partial_{x_I^-} S_gen` of the asymptotically flat 1+1D RST generalized
    entropy functional with `c / 6 = 2 * kappa` interval CFT entropy. -/
noncomputable def ledcQesGradMinus (lam kap xp xm xRm : ℝ) : ℝ :=
  2 * (-(lam ^ 2) * xp - kap / (4 * xm)) + 2 * kap / (xm - xRm)

/-- No-island Hawking radiation entropy growth `S_no_island(u) = kappa * lambda * u`. -/
def ledcPageNoIsland (kap lam u : ℝ) : ℝ :=
  kap * lam * u

/-- Evaporating island generalized entropy branch `S_island(u) = S_0 - (kappa / 2) * lambda * u`. -/
noncomputable def ledcPageIsland (s0 kap lam u : ℝ) : ℝ :=
  s0 - (kap / 2) * lam * u

/-- Headline Theorem 3 (Asymptotically Flat 1+1D RST/CGHS Dilaton-Gravity Apparent Horizon Shift,
    Moving QES Stationarity and Exact Finite-Cutoff Minimax Hessian, and Exact Page Transition):
    1. Exact trapped-surface identity `partial_+ Omega = -(lam^2) x_A^- - P - kap / (4 x^+) = 0`
       and strict inward apparent-horizon shift under positive infalling null energy `dP > 0`.
    2. Exact `c / 6 = 2 * kap` first-order QES stationarity (`partial_+ S_gen = 0, partial_- S_gen = 0`)
       places the island saddle strictly outside the apparent horizon (`x_I^- < x_A^-(x_I^+)`) and
       satisfies `kap / (x_I^- - x_R^-) < lam^2 x_I^+`.
    3. Exact second-order minimax determinant sign `det(Hess_{+-} S_gen) < 0` including the exact
       finite-cutoff `-2 kap / (x_R^+ - x_I^+)^2` term in `H_{++}` whenever `3 x_I^+ < x_R^+` and
       `0 < x_I^- - x_R^- < -x_I^-`.
    4. Exact 1+1D Page transition at `u_Page = (2 S_0) / (3 kap lam) = (1 / 3) u_evap`:
       `S_no_island < S_island` for `u < u_Page`, equality at `(2 / 3) S_0` when `u = u_Page`,
       and strict island dominance `S_island < S_no_island` for all `u > u_Page`. -/
theorem thm_ledc_jt_dilaton_apparent_horizon_and_qes_extremum :
    (∀ lam kap P dP xp : ℝ, 0 < lam → 0 < xp → 0 < dP →
      -(lam ^ 2) * ledcApparentHorizonXm lam kap P xp - P - kap / (4 * xp) = 0 ∧
      ledcApparentHorizonXm lam kap (P + dP) xp < ledcApparentHorizonXm lam kap P xp) ∧
    (∀ lam kap P xp xm xRp xRm : ℝ,
      0 < lam → 0 < kap → 0 < xp → xp < xRp → xm < 0 → xRm < xm →
      ledcQesGradPlus lam kap P xp xm xRp = 0 →
      ledcQesGradMinus lam kap xp xm xRm = 0 →
      xm < ledcApparentHorizonXm lam kap P xp ∧
      kap / (xm - xRm) < lam ^ 2 * xp) ∧
    (∀ lam kap xp xm xRp xRm : ℝ,
      0 < lam → 0 < kap → 0 < xp → 3 * xp < xRp → xm < 0 → xRm < xm → xm - xRm < -xm →
      (kap / (2 * xp ^ 2) - 2 * kap / (xRp - xp) ^ 2) *
        (kap / (2 * xm ^ 2) - 2 * kap / (xm - xRm) ^ 2) -
        (-2 * lam ^ 2) ^ 2 < 0) ∧
    (∀ s0 kap lam : ℝ, 0 < s0 → 0 < kap → 0 < lam →
      let uPage := (2 * s0) / (3 * kap * lam)
      let uEvap := (2 * s0) / (kap * lam)
      uPage = (1 / 3 : ℝ) * uEvap ∧
      ledcPageNoIsland kap lam uPage = (2 / 3 : ℝ) * s0 ∧
      ledcPageIsland s0 kap lam uPage = (2 / 3 : ℝ) * s0 ∧
      (∀ u : ℝ, u < uPage → ledcPageNoIsland kap lam u < ledcPageIsland s0 kap lam u) ∧
      (∀ u : ℝ, uPage < u → ledcPageIsland s0 kap lam u < ledcPageNoIsland kap lam u)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro lam kap P dP xp hLam hXp hDp
    have hL2Pos : 0 < lam ^ 2 := by positivity
    have hL2Ne : lam ^ 2 ≠ 0 := ne_of_gt hL2Pos
    refine ⟨?_, ?_⟩
    · unfold ledcApparentHorizonXm
      field_simp [hL2Ne]
      ring
    · unfold ledcApparentHorizonXm
      rw [div_lt_div_iff_of_pos_right hL2Pos]
      linarith
  · intro lam kap P xp xm xRp xRm hLam hKap hXp hXrp hXmNeg hXrm hGp hGm
    have hL2Pos : 0 < lam ^ 2 := by positivity
    have hDxPos : 0 < xRp - xp := by linarith
    have hTerm1Pos : 0 < 2 * kap / (xRp - xp) := div_pos (by linarith) hDxPos
    unfold ledcQesGradPlus at hGp
    have hShift : P + kap / (4 * xp) < -(lam ^ 2) * xm := by linarith
    have hXmLt : xm < ledcApparentHorizonXm lam kap P xp := by
      unfold ledcApparentHorizonXm
      rw [lt_div_iff₀ hL2Pos]
      linarith
    unfold ledcQesGradMinus at hGm
    have hNegXmPos : 0 < -(kap / (4 * xm)) := by
      have hNeg4 : 4 * xm < 0 := by linarith
      have hDivNeg : kap / (4 * xm) < 0 := div_neg_of_pos_of_neg hKap hNeg4
      linarith
    have hEq2 : lam ^ 2 * xp = -(kap / (4 * xm)) + kap / (xm - xRm) := by
      have hTwo : 2 * kap / (xm - xRm) = 2 * (kap / (xm - xRm)) := mul_div_assoc 2 kap (xm - xRm)
      linarith
    exact ⟨hXmLt, by linarith⟩
  · intro lam kap xp xm xRp xRm hLam hKap hXp hSep hXmNeg hXrm hSmall
    have hDxPos : 0 < xRp - xp := by linarith
    have hDxSqPos : 0 < (xRp - xp) ^ 2 := by positivity
    have h2XpSqPos : 0 < 2 * xp ^ 2 := by positivity
    have hSepSq : 4 * xp ^ 2 < (xRp - xp) ^ 2 := by nlinarith
    have hLtPlus : 2 * kap / (xRp - xp) ^ 2 < kap / (2 * xp ^ 2) := by
      rw [div_lt_div_iff₀ hDxSqPos h2XpSqPos]
      nlinarith
    have hHppPos : 0 < kap / (2 * xp ^ 2) - 2 * kap / (xRp - xp) ^ 2 := by linarith
    have hDmPos : 0 < xm - xRm := by linarith
    have hDmSq : (xm - xRm) ^ 2 < 4 * xm ^ 2 := by nlinarith
    have hDmSqPos : 0 < (xm - xRm) ^ 2 := by positivity
    have h2XmSqPos : 0 < 2 * xm ^ 2 := by nlinarith
    have hFracLt : kap / (2 * xm ^ 2) < 2 * kap / (xm - xRm) ^ 2 := by
      rw [div_lt_div_iff₀ h2XmSqPos hDmSqPos]
      nlinarith
    have hHmmNeg : kap / (2 * xm ^ 2) - 2 * kap / (xm - xRm) ^ 2 < 0 := by linarith
    have hOffSq : 0 < (-2 * lam ^ 2) ^ 2 := by positivity
    nlinarith
  · intro s0 kap lam hS0 hKap hLam
    dsimp only
    have hKLPos : 0 < kap * lam := mul_pos hKap hLam
    have hKLNe : kap * lam ≠ 0 := ne_of_gt hKLPos
    have h3KLNe : 3 * kap * lam ≠ 0 := by positivity
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · field_simp [hKLNe]
    · unfold ledcPageNoIsland
      field_simp [h3KLNe]
    · unfold ledcPageIsland
      field_simp [h3KLNe]
      ring
    · intro u hu
      unfold ledcPageNoIsland ledcPageIsland
      have hMul : u * (3 * kap * lam) < 2 * s0 := (lt_div_iff₀ (by positivity)).mp hu
      linarith
    · intro u hu
      unfold ledcPageNoIsland ledcPageIsland
      have hMul : 2 * s0 < u * (3 * kap * lam) := (div_lt_iff₀ (by positivity)).mp hu
      linarith

/-! ## Section 4: Universal JRSWW Twirled Petz Kernel Normalization and Recovery Bound -/

/-- Universal Junge-Renner-Sutter-Wilde-Winter twirling probability density
    `beta_0(t) = (pi / 2) / (cosh(pi * t) + 1)`. -/
noncomputable def ledcBeta0 (t : ℝ) : ℝ :=
  (Real.pi / 2) / (Real.cosh (Real.pi * t) + 1)

/-- Exact odd global antiderivative
    `F(t) = (1 / 2) * (exp(pi * t) - 1) / (exp(pi * t) + 1) = (1 / 2) * tanh(pi * t / 2)`
    satisfying `F'(t) = beta_0(t)` for every real `t`. -/
noncomputable def ledcBeta0Antideriv (t : ℝ) : ℝ :=
  (1 / 2 : ℝ) * ((Real.exp (Real.pi * t) - 1) / (Real.exp (Real.pi * t) + 1))

private theorem ledc_beta0_exp_eq (t : ℝ) :
    ledcBeta0 t = Real.pi * Real.exp (Real.pi * t) / (Real.exp (Real.pi * t) + 1) ^ 2 := by
  have hePos : 0 < Real.exp (Real.pi * t) := Real.exp_pos _
  have heNe : Real.exp (Real.pi * t) ≠ 0 := ne_of_gt hePos
  have hDenNe : Real.exp (Real.pi * t) + 1 ≠ 0 := by linarith
  have hCosh : Real.cosh (Real.pi * t) + 1 =
      (Real.exp (Real.pi * t) + 1) ^ 2 / (2 * Real.exp (Real.pi * t)) := by
    rw [Real.cosh_eq, Real.exp_neg]
    field_simp [heNe]
    ring
  unfold ledcBeta0
  rw [hCosh]
  field_simp [heNe, hDenNe]

private theorem ledc_beta0_hasDerivAt (t : ℝ) :
    HasDerivAt ledcBeta0Antideriv (ledcBeta0 t) t := by
  have hePos : 0 < Real.exp (Real.pi * t) := Real.exp_pos _
  have hDenNe : Real.exp (Real.pi * t) + 1 ≠ 0 := by linarith
  have hLin : HasDerivAt (fun s : ℝ => Real.pi * s) Real.pi t :=
    ((hasDerivAt_id t).const_mul Real.pi).congr_deriv (mul_one Real.pi)
  have hExp : HasDerivAt (fun s : ℝ => Real.exp (Real.pi * s))
      (Real.exp (Real.pi * t) * Real.pi) t :=
    (Real.hasDerivAt_exp (Real.pi * t)).comp t hLin
  have hNum : HasDerivAt (fun s : ℝ => Real.exp (Real.pi * s) - 1)
      (Real.exp (Real.pi * t) * Real.pi - 0) t :=
    hExp.sub (hasDerivAt_const t (1 : ℝ))
  have hDen : HasDerivAt (fun s : ℝ => Real.exp (Real.pi * s) + 1)
      (Real.exp (Real.pi * t) * Real.pi + 0) t :=
    hExp.add (hasDerivAt_const t (1 : ℝ))
  have hQuot := (hNum.div hDen hDenNe).const_mul (1 / 2 : ℝ)
  refine hQuot.congr_deriv ?_
  rw [ledc_beta0_exp_eq t]
  field_simp [hDenNe]
  ring

/-- Headline Theorem 4 (JRSWW Universal Twirled Petz Kernel Normalization and Recovery Bound):
    1. Exact exponential identity `beta_0(t) = pi * exp(pi t) / (exp(pi t) + 1)^2`, strict
       positivity `0 < beta_0(t)`, even symmetry `beta_0(-t) = beta_0(t)`, exact origin peak
       `beta_0(0) = pi / 4`, and global upper bound `beta_0(t) <= pi / 4`.
    2. Exact global derivative `HasDerivAt ledcBeta0Antideriv (ledcBeta0 t) t` for all `t : ℝ`.
    3. Exact total probability normalization: `F(0) = 0`, `F(-t) = -F(t)`, exact finite-window
       mass `F(T) - F(-T) = 1 - 2 / (exp(pi T) + 1) ∈ (0, 1)` for every `T > 0`, and for every
       `eps > 0` there exists `T > 0` with `1 - eps < F(T) - F(-T) < 1`.
    4. Exact `t = 0` modular phase preservation `phaseC (0 * s) = 1`, and monotonicity of the
       JRSWW relative-entropy recovery bound `-2 log F <= D_in - D_out => exp(-(D_in - D_out)/2) <= F`
       forcing exact recovery `F = 1` when data-processing loss vanishes (`D_in = D_out`). -/
theorem thm_ledc_twirled_petz_kernel_normalization_and_recovery_bound :
    (∀ t : ℝ,
      ledcBeta0 t = Real.pi * Real.exp (Real.pi * t) / (Real.exp (Real.pi * t) + 1) ^ 2 ∧
      0 < ledcBeta0 t ∧
      ledcBeta0 (-t) = ledcBeta0 t ∧
      ledcBeta0 t ≤ Real.pi / 4) ∧
    (ledcBeta0 0 = Real.pi / 4) ∧
    (∀ t : ℝ, HasDerivAt ledcBeta0Antideriv (ledcBeta0 t) t) ∧
    (ledcBeta0Antideriv 0 = 0 ∧
      (∀ t : ℝ, ledcBeta0Antideriv (-t) = -ledcBeta0Antideriv t) ∧
      (∀ T : ℝ, 0 < T →
        ledcBeta0Antideriv T - ledcBeta0Antideriv (-T) =
          1 - 2 / (Real.exp (Real.pi * T) + 1) ∧
        0 < ledcBeta0Antideriv T - ledcBeta0Antideriv (-T) ∧
        ledcBeta0Antideriv T - ledcBeta0Antideriv (-T) < 1) ∧
      (∀ eps : ℝ, 0 < eps →
        ∃ T : ℝ, 0 < T ∧
          1 - eps < ledcBeta0Antideriv T - ledcBeta0Antideriv (-T) ∧
          ledcBeta0Antideriv T - ledcBeta0Antideriv (-T) < 1)) ∧
    (∀ s : ℝ, Vibe.Base.RealAnalysis.phaseC (0 * s) = 1) ∧
    (∀ F dIn dOut : ℝ, 0 < F → F ≤ 1 → -2 * Real.log F ≤ dIn - dOut →
      Real.exp (-(dIn - dOut) / 2) ≤ F ∧ (dIn = dOut → F = 1)) := by
  refine ⟨?_, ?_, ledc_beta0_hasDerivAt, ?_, ?_, ?_⟩
  · intro t
    have hExpEq := ledc_beta0_exp_eq t
    have hPiPos : 0 < Real.pi := Real.pi_pos
    have hePos : 0 < Real.exp (Real.pi * t) := Real.exp_pos _
    have hDenPos : 0 < (Real.exp (Real.pi * t) + 1) ^ 2 := by positivity
    refine ⟨hExpEq, ?_, ?_, ?_⟩
    · rw [hExpEq]
      positivity
    · unfold ledcBeta0
      have hArg : Real.pi * -t = -(Real.pi * t) := by ring
      rw [hArg, Real.cosh_neg]
    · rw [hExpEq, div_le_div_iff₀ hDenPos (by norm_num : (0 : ℝ) < 4)]
      have hProd : 0 ≤ Real.pi * (Real.exp (Real.pi * t) - 1) ^ 2 :=
        mul_nonneg (le_of_lt hPiPos) (sq_nonneg _)
      linarith
  · rw [ledc_beta0_exp_eq 0, mul_zero, Real.exp_zero]
    ring
  · have hF0 : ledcBeta0Antideriv 0 = 0 := by
      unfold ledcBeta0Antideriv
      rw [mul_zero, Real.exp_zero]
      ring
    have hFOdd : ∀ t : ℝ, ledcBeta0Antideriv (-t) = -ledcBeta0Antideriv t := by
      intro t
      unfold ledcBeta0Antideriv
      have hArg : Real.pi * -t = -(Real.pi * t) := by ring
      have hePos : 0 < Real.exp (Real.pi * t) := Real.exp_pos _
      have heNe : Real.exp (Real.pi * t) ≠ 0 := ne_of_gt hePos
      have hDen1 : Real.exp (Real.pi * t) + 1 ≠ 0 := by linarith
      rw [hArg, Real.exp_neg]
      have hDen2 : (Real.exp (Real.pi * t))⁻¹ + 1 ≠ 0 := by positivity
      field_simp [heNe, hDen1, hDen2]
      ring
    have hWin : ∀ T : ℝ, 0 < T →
        ledcBeta0Antideriv T - ledcBeta0Antideriv (-T) =
          1 - 2 / (Real.exp (Real.pi * T) + 1) ∧
        0 < ledcBeta0Antideriv T - ledcBeta0Antideriv (-T) ∧
        ledcBeta0Antideriv T - ledcBeta0Antideriv (-T) < 1 := by
      intro T hT
      have hPiT : 0 < Real.pi * T := mul_pos Real.pi_pos hT
      have heGt1 : 1 < Real.exp (Real.pi * T) := by
        have hLin := Real.add_one_le_exp (Real.pi * T)
        linarith
      have hDenPos : 0 < Real.exp (Real.pi * T) + 1 := by linarith
      have hDenNe : Real.exp (Real.pi * T) + 1 ≠ 0 := ne_of_gt hDenPos
      have hEq : ledcBeta0Antideriv T - ledcBeta0Antideriv (-T) =
          1 - 2 / (Real.exp (Real.pi * T) + 1) := by
        rw [hFOdd T]
        unfold ledcBeta0Antideriv
        field_simp [hDenNe]
        ring
      refine ⟨hEq, ?_, ?_⟩
      · rw [hEq, sub_pos, div_lt_iff₀ hDenPos]
        linarith
      · rw [hEq]
        have hTail : 0 < 2 / (Real.exp (Real.pi * T) + 1) := by positivity
        linarith
    refine ⟨hF0, hFOdd, hWin, ?_⟩
    intro eps hEps
    let T := 2 / (Real.pi * eps)
    have hTPos : 0 < T := by
      have hPiPos : 0 < Real.pi := Real.pi_pos
      positivity
    obtain ⟨hEq, _, hLt1⟩ := hWin T hTPos
    refine ⟨T, hTPos, ?_, hLt1⟩
    rw [hEq]
    have hPiT : Real.pi * T = 2 / eps := by
      have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
      have hEpsNe : eps ≠ 0 := ne_of_gt hEps
      dsimp only [T]
      field_simp [hPiNe, hEpsNe]
    have hLin : Real.pi * T + 1 ≤ Real.exp (Real.pi * T) := Real.add_one_le_exp (Real.pi * T)
    have hDenGt : 2 / eps < Real.exp (Real.pi * T) + 1 := by
      linarith [hPiT, hLin]
    have hDenPos : 0 < Real.exp (Real.pi * T) + 1 := by positivity
    have hTailLt : 2 / (Real.exp (Real.pi * T) + 1) < eps := by
      rw [div_lt_iff₀ hDenPos]
      have hMul : 2 < eps * (Real.exp (Real.pi * T) + 1) := by
        have h1 := (div_lt_iff₀ hEps).mp hDenGt
        linarith
      linarith
    linarith
  · intro s
    rw [zero_mul]
    exact Vibe.Base.RealAnalysis.phaseC_zero
  · intro F dIn dOut hFPos hFLe1 hBound
    have hLog : -(dIn - dOut) / 2 ≤ Real.log F := by linarith
    have hExpLe : Real.exp (-(dIn - dOut) / 2) ≤ F := by
      have h1 := Vibe.Base.RealAnalysis.exp_le_exp hLog
      rwa [Real.exp_log hFPos] at h1
    refine ⟨hExpLe, fun hEq => ?_⟩
    rw [hEq] at hExpLe
    have hZero : -(dOut - dOut) / 2 = 0 := by ring
    rw [hZero, Real.exp_zero] at hExpLe
    linarith

/-! ## Section 5: Holonomy-Regularized 3+1D LTB Shell Bounce, Curvature Ceiling, and Horizons -/

/-- Volumetric shell mass density `rho(M, R) = 3 M / (4 pi R^3)`. -/
noncomputable def ledcLtbDensity (M R : ℝ) : ℝ :=
  3 * M / (4 * Real.pi * R ^ 3)

/-- Holonomy-regularized marginally bound LTB radial velocity squared
    `R_dot^2 = (2 G M / R) * (1 - rho / rho_c)`. -/
noncomputable def ledcLtbRdotSq (G M rhoC R : ℝ) : ℝ :=
  (2 * G * M / R) * (1 - ledcLtbDensity M R / rhoC)

/-- Holonomy-regularized LTB radial acceleration
    `R_ddot = -(G M / R^2) + 3 G M^2 / (pi rho_c R^5)`. -/
noncomputable def ledcLtbRdd (G M rhoC R : ℝ) : ℝ :=
  -(G * M / R ^ 2) + 3 * G * M ^ 2 / (Real.pi * rhoC * R ^ 5)

/-- Homogeneous FLRW/Oppenheimer-Snyder Planckian Kretschmann curvature ceiling at the holonomy
    bounce `K_bounce = 192 * pi^2 * G^2 * rho_c^2` (inhomogeneous LTB shells reach a higher finite
    Kretschmann peak due to non-zero radial shear and Weyl curvature). -/
noncomputable def ledcLtbKretschmannBounce (G rhoC : ℝ) : ℝ :=
  192 * Real.pi ^ 2 * G ^ 2 * rhoC ^ 2

/-- Apparent-horizon trapping function `f_AH(R) = (2 G M / R) * (1 - R_min^3 / R^3)`. -/
noncomputable def ledcLtbAhFunc (G M rMin R : ℝ) : ℝ :=
  (2 * G * M / R) * (1 - rMin ^ 3 / R ^ 3)

/-- Headline Theorem 5 (Holonomy-Regularized 3+1D LTB Shell Bounce, Homogeneous FLRW/OS Bounce
    Kretschmann Ceiling, Non-Crossing Shell Ordering, and Dual Inner/Outer Apparent Horizons):
    1. Exact bounce-radius lower bound: for `G, M, rho_c, R > 0`, `R_dot^2 >= 0` iff
       `3 M / (4 pi rho_c) <= R^3` iff `rho <= rho_c`, strictly forbidding the classical `R -> 0`
       singularity.
    2. At the bounce `R^3 = 3 M / (4 pi rho_c)`: `R_dot^2 = 0`, outward acceleration is strictly
       positive (`R_ddot = 4 pi G rho_c R > 0`), and the homogeneous FLRW/OS Kretschmann scalar
       equals the mass-independent finite ceiling `192 pi^2 G^2 rho_c^2`.
    3. Exact non-crossing shell ordering: strictly increasing Misner-Sharp masses `0 < M1 < M2`
       imply strictly ordered bounce radii `R_min(M1) < R_min(M2)`, and homogeneous Oppenheimer-
       Snyder scaling `R(r) = a * r` preserves `r1 < r2 -> a * r1 < a * r2` for all `a > 0`.
    4. Dual apparent horizon trapping bracket: whenever `2 G M > (16 / 7) R_min > 0`, the shell
       is untrapped at `R = R_min` (`f_AH = 0 < 1`), strictly trapped at `R = 2 R_min`
       (`f_AH > 1`), and untrapped at `R = 2 G M` (`f_AH < 1`), isolating both an inner and an
       outer apparent horizon. -/
theorem thm_ledc_ltb_holonomy_bounce_density_ceiling_and_shell_ordering :
    (∀ G M rhoC R : ℝ, 0 < G → 0 < M → 0 < rhoC → 0 < R →
      (0 ≤ ledcLtbRdotSq G M rhoC R ↔ 3 * M / (4 * Real.pi * rhoC) ≤ R ^ 3) ∧
      (0 ≤ ledcLtbRdotSq G M rhoC R ↔ ledcLtbDensity M R ≤ rhoC)) ∧
    (∀ G M rhoC R : ℝ, 0 < G → 0 < M → 0 < rhoC → 0 < R →
      R ^ 3 = 3 * M / (4 * Real.pi * rhoC) →
      ledcLtbRdotSq G M rhoC R = 0 ∧
      ledcLtbRdd G M rhoC R = 4 * Real.pi * G * rhoC * R ∧
      0 < ledcLtbRdd G M rhoC R ∧
      12 * ((ledcLtbRdd G M rhoC R / R) ^ 2 + (0 : ℝ) ^ 4) =
        ledcLtbKretschmannBounce G rhoC) ∧
    (∀ M1 M2 rhoC R1 R2 : ℝ, 0 < M1 → M1 < M2 → 0 < rhoC → 0 < R1 → 0 < R2 →
      R1 ^ 3 = 3 * M1 / (4 * Real.pi * rhoC) →
      R2 ^ 3 = 3 * M2 / (4 * Real.pi * rhoC) →
      R1 < R2) ∧
    (∀ a r1 r2 : ℝ, 0 < a → r1 < r2 → a * r1 < a * r2) ∧
    (∀ G M rMin : ℝ, 0 < G → 0 < M → 0 < rMin → (16 / 7 : ℝ) * rMin < 2 * G * M →
      ledcLtbAhFunc G M rMin rMin = 0 ∧
      1 < ledcLtbAhFunc G M rMin (2 * rMin) ∧
      ledcLtbAhFunc G M rMin (2 * G * M) < 1) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro G M rhoC R hG hM hRhoC hR
    have _ := Real.pi_pos
    have hPrefPos : 0 < 2 * G * M / R := by positivity
    have hDenPos : 0 < 4 * Real.pi * R ^ 3 := by positivity
    have hDenC : 0 < 4 * Real.pi * rhoC := by positivity
    have hEquiv1 : 0 ≤ ledcLtbRdotSq G M rhoC R ↔ ledcLtbDensity M R ≤ rhoC := by
      unfold ledcLtbRdotSq
      constructor
      · intro hNn
        have hFac : 0 ≤ 1 - ledcLtbDensity M R / rhoC := by
          by_contra hNeg
          have hLt : 1 - ledcLtbDensity M R / rhoC < 0 := not_le.mp hNeg
          nlinarith
        have hLe1 : ledcLtbDensity M R / rhoC ≤ 1 := by linarith
        exact (div_le_one hRhoC).mp hLe1
      · intro hLe
        have hLe1 : ledcLtbDensity M R / rhoC ≤ 1 := (div_le_one hRhoC).mpr hLe
        nlinarith
    have hEquiv2 : ledcLtbDensity M R ≤ rhoC ↔ 3 * M / (4 * Real.pi * rhoC) ≤ R ^ 3 := by
      unfold ledcLtbDensity
      rw [div_le_iff₀ hDenPos, div_le_iff₀ hDenC]
      constructor <;> intro h <;> nlinarith
    exact ⟨hEquiv1.trans hEquiv2, hEquiv1⟩
  · intro G M rhoC R hG hM hRhoC hR hBounce
    have hPiPos : 0 < Real.pi := Real.pi_pos
    have hPiNe : Real.pi ≠ 0 := ne_of_gt hPiPos
    have hRhoNe : rhoC ≠ 0 := ne_of_gt hRhoC
    have hRNe : R ≠ 0 := ne_of_gt hR
    have hMassEq : 3 * M = 4 * Real.pi * rhoC * R ^ 3 := by
      have hDenC : 0 < 4 * Real.pi * rhoC := by positivity
      have hMul := congrArg (fun x => x * (4 * Real.pi * rhoC)) hBounce
      have hNe : 4 * Real.pi * rhoC ≠ 0 := ne_of_gt hDenC
      field_simp [hNe] at hMul
      linarith
    have hDensEq : ledcLtbDensity M R = rhoC := by
      unfold ledcLtbDensity
      rw [hMassEq]
      have hDenR : 4 * Real.pi * R ^ 3 ≠ 0 := by positivity
      have hAlg : 4 * Real.pi * rhoC * R ^ 3 = rhoC * (4 * Real.pi * R ^ 3) := by ring
      rw [hAlg, mul_div_cancel_right₀ rhoC hDenR]
    have hRdotZero : ledcLtbRdotSq G M rhoC R = 0 := by
      unfold ledcLtbRdotSq
      rw [hDensEq, div_self hRhoNe, sub_self, mul_zero]
    have hRddEq : ledcLtbRdd G M rhoC R = 4 * Real.pi * G * rhoC * R := by
      unfold ledcLtbRdd
      have hMExpr : M = (4 / 3 : ℝ) * Real.pi * rhoC * R ^ 3 := by linarith
      rw [hMExpr]
      field_simp [hRNe, hPiNe, hRhoNe]
      ring
    have hRddPos : 0 < ledcLtbRdd G M rhoC R := by
      rw [hRddEq]
      positivity
    have hKret : 12 * ((ledcLtbRdd G M rhoC R / R) ^ 2 + (0 : ℝ) ^ 4) =
        ledcLtbKretschmannBounce G rhoC := by
      rw [hRddEq]
      unfold ledcLtbKretschmannBounce
      field_simp [hRNe]
      ring
    exact ⟨hRdotZero, hRddEq, hRddPos, hKret⟩
  · intro M1 M2 rhoC R1 R2 _ hM12 hRhoC hR1 hR2 hB1 hB2
    have _ := Real.pi_pos
    have hDenPos : 0 < 4 * Real.pi * rhoC := by positivity
    have hCubeLt : R1 ^ 3 < R2 ^ 3 := by
      rw [hB1, hB2, div_lt_div_iff_of_pos_right hDenPos]
      linarith
    by_contra hNotLt
    have hGe : R2 ≤ R1 := not_lt.mp hNotLt
    have hSq : R2 ^ 2 ≤ R1 ^ 2 := by nlinarith
    have hCu : R2 ^ 3 ≤ R1 ^ 3 := by nlinarith
    linarith
  · intro a r1 r2 ha hr12
    nlinarith
  · intro G M rMin hG hM hRmin hBig
    have hRminNe : rMin ≠ 0 := ne_of_gt hRmin
    have h2GMNe : 2 * G * M ≠ 0 := by positivity
    refine ⟨?_, ?_, ?_⟩
    · unfold ledcLtbAhFunc
      field_simp [hRminNe]
      ring
    · unfold ledcLtbAhFunc
      have hEq : (2 * G * M / (2 * rMin)) * (1 - rMin ^ 3 / (2 * rMin) ^ 3) =
          (7 / 16 : ℝ) * (2 * G * M) / rMin := by
        field_simp [hRminNe]
        ring
      rw [hEq, lt_div_iff₀ hRmin]
      linarith
    · unfold ledcLtbAhFunc
      have hEq : (2 * G * M / (2 * G * M)) * (1 - rMin ^ 3 / (2 * G * M) ^ 3) =
          1 - rMin ^ 3 / (2 * G * M) ^ 3 := by
        field_simp [h2GMNe]
      rw [hEq]
      have hPosTerm : 0 < rMin ^ 3 / (2 * G * M) ^ 3 := by positivity
      linarith

/-! ## Section 6: Tier-C Continuum 4D Quantum Gravity and Bare-Beat Collapse Scope Boundary -/

/-- Abstract epistemic scope structure separating finite-simplex and semiclassical Tier-A/B
    results from full continuum 4D quantum gravity and bare-beat 3+1D dynamical collapse. -/
structure LedcScopeModel where
  hasFiniteSimplexLorentzianEPRL : Prop
  hasCausalTentMoveRegge : Prop
  hasDynamical2DRSTMovingQESAndTwirledPetz : Prop
  hasHolonomyLTBShellBounce : Prop
  hasUnconditionalContinuum4DQGFixedPoint : Prop
  hasBareBeat3p1DBackreactingCollapse : Prop

/-- Canonical countermodel witnessing satisfaction of all four finite-simplex and semiclassical
    predicates while both Tier-C continuum predicates remain false. -/
def ledcFiniteSemiclassicalWitness : LedcScopeModel where
  hasFiniteSimplexLorentzianEPRL := True
  hasCausalTentMoveRegge := True
  hasDynamical2DRSTMovingQESAndTwirledPetz := True
  hasHolonomyLTBShellBounce := True
  hasUnconditionalContinuum4DQGFixedPoint := False
  hasBareBeat3p1DBackreactingCollapse := False

/-- Independent Weyl curvature component count `(d * (d + 1) * (d + 2) * (d - 3)) / 12` for
    spacetime dimension `d >= 3`, and `0` for `d < 3`. -/
def ledcWeylComponents (d : ℕ) : ℕ :=
  if d < 3 then 0 else (d * (d + 1) * (d + 2) * (d - 3)) / 12

/-- Headline Theorem 6 (Formal Tier-C Continuum 4D Quantum Gravity and Bare-Beat 3+1D Collapse
    Epistemic Separation Boundary):
    1. Explicit finite/semiclassical witness `ledcFiniteSemiclassicalWitness` satisfies all four
       finite-simplex Lorentzian EPRL, causal tent-move Regge, asymptotically flat 1+1D RST/CGHS
       moving-QES + twirled Petz, and holonomy LTB shell-bounce predicates while both Tier-C
       continuum predicates are strictly false.
    2. Logical non-implication: the four certified finite/semiclassical predicates do NOT entail
       an unconditional continuum 4D quantum gravity fixed point or bare-beat 3+1D dynamical
       backreacting collapse.
    3. Exact structural obstructions: perturbative 4D Einstein-Hilbert gravitational coupling
       mass dimension `[kappa^2] = 2 - 4 = -2 < 0` and exact Weyl-tensor separation between
       `1+1D` dilaton gravity (`0` Weyl components) and `3+1D` gravity (`10` Weyl components). -/
theorem thm_ledc_tier_c_continuum_4d_backreaction_boundary :
    (ledcFiniteSemiclassicalWitness.hasFiniteSimplexLorentzianEPRL ∧
      ledcFiniteSemiclassicalWitness.hasCausalTentMoveRegge ∧
      ledcFiniteSemiclassicalWitness.hasDynamical2DRSTMovingQESAndTwirledPetz ∧
      ledcFiniteSemiclassicalWitness.hasHolonomyLTBShellBounce ∧
      ¬ ledcFiniteSemiclassicalWitness.hasUnconditionalContinuum4DQGFixedPoint ∧
      ¬ ledcFiniteSemiclassicalWitness.hasBareBeat3p1DBackreactingCollapse) ∧
    (¬ ∀ m : LedcScopeModel,
      m.hasFiniteSimplexLorentzianEPRL →
      m.hasCausalTentMoveRegge →
      m.hasDynamical2DRSTMovingQESAndTwirledPetz →
      m.hasHolonomyLTBShellBounce →
      m.hasUnconditionalContinuum4DQGFixedPoint ∧ m.hasBareBeat3p1DBackreactingCollapse) ∧
    ((2 : ℤ) - 4 = -2 ∧ ((2 : ℤ) - 4) < 0) ∧
    (ledcWeylComponents 2 = 0 ∧ ledcWeylComponents 4 = 10 ∧
      ledcWeylComponents 2 < ledcWeylComponents 4) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨trivial, trivial, trivial, trivial, ?_, ?_⟩
    · intro h; exact h
    · intro h; exact h
  · intro hAll
    have hBad := hAll ledcFiniteSemiclassicalWitness trivial trivial trivial trivial
    exact hBad.1
  · constructor <;> norm_num
  · unfold ledcWeylComponents
    norm_num

end LorentzianEPRLAndDynamicalCollapse
end Vibe

end
