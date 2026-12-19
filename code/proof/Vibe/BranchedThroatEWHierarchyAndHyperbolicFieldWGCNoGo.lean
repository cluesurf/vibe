module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Nat.Fib.Basic
public import Mathlib.NumberTheory.Real.GoldenRatio

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Branched Two-Throat Electroweak Hierarchy and Hyperbolic Field-Space / N-Flation WGC No-Go

Scope: Three explicit, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) the discrete `{3, 3, 3, 4, 3}` golden-ratio electroweak depth ladder (`w = φ⁻² = (3 - √5) / 2`,
    exact Fibonacci and Lucas reductions for `w³⁴` and `w³⁵`, certified `M_IR`, `ΔS`, `ΔT_bare`,
    custodial `SO(5)` necessity, `> 2 × 10²⁴×` tuning reduction with honest residual `Δ_v > 380`
    at `ΔD = 34` and `Δ_v > 1050` at `ΔD = 35`, exact `O(1)` Goldberger-Wise bulk-mass bounds
    `1 / 4 < m_Φ² / k² < 4 / 10` for `ΔD ∈ {34, 35, 36, 37}`, non-tautological bulk fermion profile
    `f_IR(c, w)² = (1 - 2 c) / (1 - w^{1 - 2 c})` proton-decay localization no-go at `ΔD = 34`
    (`Λ_eff < 2.2 × 10⁸ GeV`) and `ΔD = 35` (`Λ_eff < 4.8 × 10⁸ GeV`), and branched two-throat
    UV `M_Pl²` doubling).
(2) exact Poincaré `ℍ²` metric derivation from `K(y) = -3 log(2 y)` via Mathlib `HasDerivAt`,
    non-stipulated constant negative Gaussian curvature `K_G = -e^{-2 σ} ∂²σ / ∂y² = -1 / L²` and
    Ricci scalar `R_field = -4 / (3 M_Pl²)`, `SL(2, ℤ)` fundamental-domain ceiling `1 / y ≤ 2 / √3`,
    non-tautological holomorphic instanton identity linked to `poincareMetricCoeff`, exact `ℍ²`
    angular EOM `r' = -(3 - ε) L` forcing native-`L` slow-roll `ε_r = 27 / 4` and all-`ε < 1`
    obstruction `ε_r > 3` (forcing `L < M_Pl / √2`), exact single-exponential `ℍ²` scaling
    attractor tachyonic no-go (`ε = 3 λ_r L / (2 + λ_r L) < 1 ↔ λ_r L < 1 → m_eff² / H² < 0 ∧ c_s² < -1 / 3`,
    and slow-roll `ε < 3 / 4 ↔ λ_r L < 2 / 3 → c_s² < -1 / 2`), and exact Friedmann steep-wall
    theorem linking `λ_eff = V'(r₀) / V(r₀)` (`V_floor / (V_floor + V_wall) ≥ 175 / 177 > 98.8%`
    at `κ = 3, ε_max = 1 / 20`).
(3) exact `N`-dimensional cross-polytope (`ℓ₁` unit ball) Euclidean inradius `1 / √N` and diagonal
    tightness witness for all `N ≥ 1`, universal `N`-flation Convex-Hull WGC cancellation
    `f_eff ≤ f_WGC` for every `N ≥ 1`, species-scale comparison, exact `(steps + 1)`-site zero-mode
    geometric-sum identity for `clockworkKaplanRattazziPrefactor`, and sharp separation against
    `{3, 3, 3, 4, 3}` Warped Golden-Ratio Clockwork (`φ¹² / √7 > 121`, `N₀ φ¹² / √7 > 130`).

Does not prove: Exact `AdS₅` Bessel roots (`x_{(+,+)} = 2.453`, `x_{G,1} = 3.8317`), two-loop
Machacek-Vaughn renormalization-group integration, exact two-field numerical Goldberger-Wise
radion minimization, the continuum Super-Kamiokande proton-lifetime conversion (`Λ_eff ≳ 10¹⁶ GeV`
for `τ_p ≥ 2.4 × 10³⁴ yr`, which is an external phenomenological benchmark), coupled curved-manifold
Friedmann and covariant geodesic adaptive RK4 cosmological trajectories from `z = 10,000` to `z = 0`,
resolution of the residual electroweak little hierarchy (`Δ_v ≈ 395` to `1,080`), or satisfaction
of the Strong Single-Dominant-Instanton Weak Gravity Conjecture by warped golden-ratio clockwork.

Headline theorems:
1. `Vibe.BranchedThroatEWHierarchyAndHyperbolicFieldWGCNoGo.thm_bteh_branched_two_throat_ew_hierarchy_custodial_so5_and_gw_stabilization`
2. `Vibe.BranchedThroatEWHierarchyAndHyperbolicFieldWGCNoGo.thm_bteh_poincare_h2_fundamental_domain_and_rapid_turn_tachyonic_nogo`
3. `Vibe.BranchedThroatEWHierarchyAndHyperbolicFieldWGCNoGo.thm_bteh_nflation_convex_hull_wgc_cancellation_vs_warped_clockwork`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace BranchedThroatEWHierarchyAndHyperbolicFieldWGCNoGo

open scoped BigOperators

/-! ## Section 1: Branched Two-Throat `{3, 3, 3, 4, 3}` Electroweak Hierarchy, Custodial `SO(5)`, Goldberger-Wise Stabilization, and Proton-Decay Localization No-Go -/

/-- Exact radial expansion factor `q = φ² = (3 + √5) / 2` per cell step in `{3, 3, 3, 4, 3}`. -/
def goldenWarpQ : ℝ :=
  Real.goldenRatio ^ 2

/-- Exact radial energy warp factor `w = φ⁻² = (3 - √5) / 2` per cell step in `{3, 3, 3, 4, 3}`. -/
def goldenWarpStep : ℝ :=
  Real.goldenRatio ^ (-2 : ℤ)

/-- Discrete `AdS₅` warp length `k L = ΔD · ln(φ²)` at depth `ΔD`. -/
def ads5WarpLength (deltaD : ℕ) : ℝ :=
  (deltaD : ℝ) * Real.log goldenWarpQ

/-- Warped infrared scale `M_IR(Λ_UV, ΔD) = Λ_UV · w^{ΔD}` at depth `ΔD`. -/
def warpedIrScale (lambdaUv : ℝ) (deltaD : ℕ) : ℝ :=
  lambdaUv * goldenWarpStep ^ deltaD

/-- Canonical perturbative `AdS₅` curvature UV anchor `k = 5.626 × 10¹⁷ GeV` (`≈ 0.231 M_{Pl,red}`). -/
def uvCurvatureAnchorGeV : ℝ :=
  5626 * (10 : ℝ) ^ 14

/-- Canonical spectral UV anchor `Λ_spec = 9.09 × 10¹⁷ GeV` (`M_{Pl,full} / √(4 α_GUT⁻¹)`). -/
def uvSpectralAnchorGeV : ℝ :=
  (909 : ℝ) / 1000 * (10 : ℝ) ^ 18

/-- Canonical reduced Planck UV anchor `M_{Pl,red} = 2.435 × 10¹⁸ GeV`. -/
def uvPlanckAnchorGeV : ℝ :=
  (2435 : ℝ) / 1000 * (10 : ℝ) ^ 18

/-- Electroweak Higgs vacuum expectation value `v = 246.22 GeV`. -/
def ewVevGeV : ℝ :=
  24622 / 100

/-- Weak mixing angle `cos² θ_W = 1 - 0.23122 = 0.76878` at `M_Z`. -/
def cosSqThetaW : ℝ :=
  1 - 23122 / 100000

/-- Conservative tree-level Peskin-Takeuchi `ΔS = 6 π (v / M_IR)²`. -/
def ewDeltaS (v mIr : ℝ) : ℝ :=
  6 * Real.pi * (v / mIr) ^ 2

/-- Non-custodial tree-level Peskin-Takeuchi `ΔT_bare = (π k L / (2 cos² θ_W)) (v / M_IR)²`. -/
def ewDeltaTBare (kL cos2Tw v mIr : ℝ) : ℝ :=
  (Real.pi * kL / (2 * cos2Tw)) * (v / mIr) ^ 2

/-- Residual electroweak little-hierarchy tuning measure `Δ_v = 2 (M_IR / v)²`. -/
def ewFineTuningV (v mIr : ℝ) : ℝ :=
  2 * (mIr / v) ^ 2

/-- Electroweak fine-tuning reduction factor `(M_GUT / v)² / (2 (M_IR / v)²)` relative to a 4D GUT. -/
def ewTuningReduction (mGut mIr v : ℝ) : ℝ :=
  (mGut / v) ^ 2 / ewFineTuningV v mIr

/-- Goldberger-Wise anomalous dimension `ε_GW(k L, r) = ln(r) / (k L)` for VEV ratio `r = v_UV / v_IR`. -/
def gwEpsilon (kL r : ℝ) : ℝ :=
  Real.log r / kL

/-- Exact bulk scalar mass-squared ratio `m_Φ² / k² = ε (4 + ε)` solving `ν = 2 + ε = √(4 + m_Φ² / k²)`. -/
def gwMassSqOverKSq (eps : ℝ) : ℝ :=
  eps * (4 + eps)

/-- Squared bulk fermion zero-mode profile `f_IR(c, w)² = (1 - 2 c) / (1 - w^{1 - 2 c})`
    on the TeV infrared brane for warp factor `w ∈ (0, 1)` and bulk mass parameter `c ≠ 1 / 2`. -/
def fermionIrProfileSq (c w : ℝ) : ℝ :=
  (1 - 2 * c) / (1 - w ^ (1 - 2 * c))

/-- Effective dimension-6 proton-decay suppression scale `Λ_eff = M_IR / f_IR²` on a TeV brane. -/
def dim6EffScale (mIr fIr : ℝ) : ℝ :=
  mIr / fIr ^ 2

/-- Single-throat 4D effective Planck mass squared `M_{Pl,1}² = (M₅³ / k) (1 - w^{2 ΔD})`. -/
def singleThroatPlanckSq (m5CubeOverK : ℝ) (deltaD : ℕ) : ℝ :=
  m5CubeOverK * (1 - goldenWarpStep ^ (2 * deltaD))

/-- Branched two-throat 4D effective Planck mass squared summing Throat 1 and Throat 2 UV volumes. -/
def branchedTwoThroatPlanckSq (m5CubeOverK : ℝ) (deltaD1 deltaD2 : ℕ) : ℝ :=
  singleThroatPlanckSq m5CubeOverK deltaD1 + singleThroatPlanckSq m5CubeOverK deltaD2

private theorem sqrt5_certified_bounds :
    (2236067977 : ℝ) / 10 ^ 9 < Real.sqrt 5 ∧ Real.sqrt 5 < (2236067978 : ℝ) / 10 ^ 9 := by
  have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hNonneg : 0 ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
  constructor <;> nlinarith [hSq5]

private theorem goldenRatio_certified_bounds :
    (16180339885 : ℝ) / 10 ^ 10 < Real.goldenRatio ∧
    Real.goldenRatio < (1618033989 : ℝ) / 10 ^ 9 := by
  have hs := sqrt5_certified_bounds
  constructor <;> (unfold Real.goldenRatio; linarith)

private theorem golden_warp_algebra :
    goldenWarpQ = (3 + Real.sqrt 5) / 2 ∧
    goldenWarpStep = (3 - Real.sqrt 5) / 2 ∧
    goldenWarpStep * goldenWarpQ = 1 ∧
    (∀ n : ℕ, goldenWarpStep ^ n = (Real.goldenRatio ^ (2 * n))⁻¹) ∧
    (∀ n : ℕ, Real.goldenRatio ^ (n + 1) = (Nat.fib (n + 1) : ℝ) * Real.goldenRatio + (Nat.fib n : ℝ)) := by
  have hPhiPos : (0 : ℝ) < Real.goldenRatio := by linarith [goldenRatio_certified_bounds.1]
  have hPhiNe : Real.goldenRatio ≠ 0 := ne_of_gt hPhiPos
  have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hQ : goldenWarpQ = (3 + Real.sqrt 5) / 2 := by
    unfold goldenWarpQ
    rw [Real.goldenRatio_sq]
    unfold Real.goldenRatio
    ring
  have hProd : ((3 - Real.sqrt 5) / 2) * ((3 + Real.sqrt 5) / 2) = 1 := by
    nlinarith [hSq5]
  have hWInv : goldenWarpStep = (Real.goldenRatio ^ 2)⁻¹ := by
    unfold goldenWarpStep
    rw [show (-2 : ℤ) = -((2 : ℕ) : ℤ) by norm_num, zpow_neg, zpow_natCast]
  have hW : goldenWarpStep = (3 - Real.sqrt 5) / 2 := by
    rw [hWInv]
    symm
    apply eq_inv_of_mul_eq_one_left
    change ((3 - Real.sqrt 5) / 2) * goldenWarpQ = 1
    rw [hQ]
    exact hProd
  have hWQ : goldenWarpStep * goldenWarpQ = 1 := by
    rw [hW, hQ]
    exact hProd
  have hPow : ∀ n : ℕ, goldenWarpStep ^ n = (Real.goldenRatio ^ (2 * n))⁻¹ := by
    intro n
    rw [hWInv, inv_pow, ← pow_mul]
  have hFib : ∀ n : ℕ,
      Real.goldenRatio ^ (n + 1) = (Nat.fib (n + 1) : ℝ) * Real.goldenRatio + (Nat.fib n : ℝ) := by
    intro n
    induction n with
    | zero =>
      simp
    | succ k ih =>
      calc
        Real.goldenRatio ^ (k + 2)
            = Real.goldenRatio ^ (k + 1) * Real.goldenRatio := by ring
        _ = ((Nat.fib (k + 1) : ℝ) * Real.goldenRatio + (Nat.fib k : ℝ)) * Real.goldenRatio := by
            rw [ih]
        _ = (Nat.fib (k + 1) : ℝ) * Real.goldenRatio ^ 2 + (Nat.fib k : ℝ) * Real.goldenRatio := by
            ring
        _ = (Nat.fib (k + 1) : ℝ) * (Real.goldenRatio + 1) + (Nat.fib k : ℝ) * Real.goldenRatio := by
            rw [Real.goldenRatio_sq]
        _ = ((Nat.fib k + Nat.fib (k + 1) : ℕ) : ℝ) * Real.goldenRatio + (Nat.fib (k + 1) : ℝ) := by
            push_cast
            ring
        _ = (Nat.fib (k + 2) : ℝ) * Real.goldenRatio + (Nat.fib (k + 1) : ℝ) := by
            rw [← Nat.fib_add_two]
  exact ⟨hQ, hW, hWQ, hPow, hFib⟩

private theorem golden_ratio_exact_powers :
    Real.goldenRatio ^ (10 : ℕ) = 55 * Real.goldenRatio + 34 ∧
    Real.goldenRatio ^ (12 : ℕ) = 144 * Real.goldenRatio + 89 ∧
    Real.goldenRatio ^ (68 : ℕ) = 72723460248141 * Real.goldenRatio + 44945570212853 ∧
    Real.goldenRatio ^ (70 : ℕ) = 190392490709135 * Real.goldenRatio + 117669030460994 := by
  have h2 : Real.goldenRatio ^ (2 : ℕ) = Real.goldenRatio + 1 := Real.goldenRatio_sq
  have h4 : Real.goldenRatio ^ (4 : ℕ) = 3 * Real.goldenRatio + 2 := by
    calc
      Real.goldenRatio ^ (4 : ℕ) = (Real.goldenRatio ^ 2) ^ 2 := by ring
      _ = (Real.goldenRatio + 1) ^ 2 := by rw [h2]
      _ = Real.goldenRatio ^ 2 + 2 * Real.goldenRatio + 1 := by ring
      _ = (Real.goldenRatio + 1) + 2 * Real.goldenRatio + 1 := by rw [h2]
      _ = 3 * Real.goldenRatio + 2 := by ring
  have h6 : Real.goldenRatio ^ (6 : ℕ) = 8 * Real.goldenRatio + 5 := by
    calc
      Real.goldenRatio ^ (6 : ℕ) = Real.goldenRatio ^ 4 * Real.goldenRatio ^ 2 := by ring
      _ = (3 * Real.goldenRatio + 2) * (Real.goldenRatio + 1) := by rw [h4, h2]
      _ = 3 * Real.goldenRatio ^ 2 + 5 * Real.goldenRatio + 2 := by ring
      _ = 3 * (Real.goldenRatio + 1) + 5 * Real.goldenRatio + 2 := by rw [h2]
      _ = 8 * Real.goldenRatio + 5 := by ring
  have h8 : Real.goldenRatio ^ (8 : ℕ) = 21 * Real.goldenRatio + 13 := by
    calc
      Real.goldenRatio ^ (8 : ℕ) = (Real.goldenRatio ^ 4) ^ 2 := by ring
      _ = (3 * Real.goldenRatio + 2) ^ 2 := by rw [h4]
      _ = 9 * Real.goldenRatio ^ 2 + 12 * Real.goldenRatio + 4 := by ring
      _ = 9 * (Real.goldenRatio + 1) + 12 * Real.goldenRatio + 4 := by rw [h2]
      _ = 21 * Real.goldenRatio + 13 := by ring
  have h10 : Real.goldenRatio ^ (10 : ℕ) = 55 * Real.goldenRatio + 34 := by
    calc
      Real.goldenRatio ^ (10 : ℕ) = Real.goldenRatio ^ 8 * Real.goldenRatio ^ 2 := by ring
      _ = (21 * Real.goldenRatio + 13) * (Real.goldenRatio + 1) := by rw [h8, h2]
      _ = 21 * Real.goldenRatio ^ 2 + 34 * Real.goldenRatio + 13 := by ring
      _ = 21 * (Real.goldenRatio + 1) + 34 * Real.goldenRatio + 13 := by rw [h2]
      _ = 55 * Real.goldenRatio + 34 := by ring
  have h12 : Real.goldenRatio ^ (12 : ℕ) = 144 * Real.goldenRatio + 89 := by
    calc
      Real.goldenRatio ^ (12 : ℕ) = (Real.goldenRatio ^ 6) ^ 2 := by ring
      _ = (8 * Real.goldenRatio + 5) ^ 2 := by rw [h6]
      _ = 64 * Real.goldenRatio ^ 2 + 80 * Real.goldenRatio + 25 := by ring
      _ = 64 * (Real.goldenRatio + 1) + 80 * Real.goldenRatio + 25 := by rw [h2]
      _ = 144 * Real.goldenRatio + 89 := by ring
  have h16 : Real.goldenRatio ^ (16 : ℕ) = 987 * Real.goldenRatio + 610 := by
    calc
      Real.goldenRatio ^ (16 : ℕ) = (Real.goldenRatio ^ 8) ^ 2 := by ring
      _ = (21 * Real.goldenRatio + 13) ^ 2 := by rw [h8]
      _ = 441 * Real.goldenRatio ^ 2 + 546 * Real.goldenRatio + 169 := by ring
      _ = 441 * (Real.goldenRatio + 1) + 546 * Real.goldenRatio + 169 := by rw [h2]
      _ = 987 * Real.goldenRatio + 610 := by ring
  have h17 : Real.goldenRatio ^ (17 : ℕ) = 1597 * Real.goldenRatio + 987 := by
    calc
      Real.goldenRatio ^ (17 : ℕ) = Real.goldenRatio ^ 16 * Real.goldenRatio := by ring
      _ = (987 * Real.goldenRatio + 610) * Real.goldenRatio := by rw [h16]
      _ = 987 * Real.goldenRatio ^ 2 + 610 * Real.goldenRatio := by ring
      _ = 987 * (Real.goldenRatio + 1) + 610 * Real.goldenRatio := by rw [h2]
      _ = 1597 * Real.goldenRatio + 987 := by ring
  have h34 : Real.goldenRatio ^ (34 : ℕ) = 5702887 * Real.goldenRatio + 3524578 := by
    calc
      Real.goldenRatio ^ (34 : ℕ) = (Real.goldenRatio ^ 17) ^ 2 := by ring
      _ = (1597 * Real.goldenRatio + 987) ^ 2 := by rw [h17]
      _ = 2550409 * Real.goldenRatio ^ 2 + 3152478 * Real.goldenRatio + 974169 := by ring
      _ = 2550409 * (Real.goldenRatio + 1) + 3152478 * Real.goldenRatio + 974169 := by rw [h2]
      _ = 5702887 * Real.goldenRatio + 3524578 := by ring
  have h68 : Real.goldenRatio ^ (68 : ℕ) = 72723460248141 * Real.goldenRatio + 44945570212853 := by
    calc
      Real.goldenRatio ^ (68 : ℕ) = (Real.goldenRatio ^ 34) ^ 2 := by ring
      _ = (5702887 * Real.goldenRatio + 3524578) ^ 2 := by rw [h34]
      _ = 32522920134769 * Real.goldenRatio ^ 2 + 40200540113372 * Real.goldenRatio +
          12422650078084 := by ring
      _ = 32522920134769 * (Real.goldenRatio + 1) + 40200540113372 * Real.goldenRatio +
          12422650078084 := by rw [h2]
      _ = 72723460248141 * Real.goldenRatio + 44945570212853 := by ring
  have h70 : Real.goldenRatio ^ (70 : ℕ) = 190392490709135 * Real.goldenRatio + 117669030460994 := by
    calc
      Real.goldenRatio ^ (70 : ℕ) = Real.goldenRatio ^ 68 * Real.goldenRatio ^ 2 := by ring
      _ = (72723460248141 * Real.goldenRatio + 44945570212853) * (Real.goldenRatio + 1) := by
          rw [h68, h2]
      _ = 72723460248141 * Real.goldenRatio ^ 2 + 117669030460994 * Real.goldenRatio +
          44945570212853 := by ring
      _ = 72723460248141 * (Real.goldenRatio + 1) + 117669030460994 * Real.goldenRatio +
          44945570212853 := by rw [h2]
      _ = 190392490709135 * Real.goldenRatio + 117669030460994 := by ring
  exact ⟨h10, h12, h68, h70⟩

private theorem golden_warp_lucas_and_brackets :
    goldenWarpStep ^ (34 : ℕ) = (72723460248141 * Real.goldenRatio + 44945570212853)⁻¹ ∧
    goldenWarpStep ^ (34 : ℕ) = 117669030460994 - 72723460248141 * Real.goldenRatio ∧
    Real.goldenRatio ^ (68 : ℕ) + goldenWarpStep ^ (34 : ℕ) = 162614600673847 ∧
    goldenWarpStep ^ (35 : ℕ) = (190392490709135 * Real.goldenRatio + 117669030460994)⁻¹ ∧
    goldenWarpStep ^ (35 : ℕ) = 308061521170129 - 190392490709135 * Real.goldenRatio ∧
    Real.goldenRatio ^ (70 : ℕ) + goldenWarpStep ^ (35 : ℕ) = 425730551631123 ∧
    ((61495093 : ℝ) / 10 ^ 22 < goldenWarpStep ^ (34 : ℕ) ∧
     goldenWarpStep ^ (34 : ℕ) < (61495094 : ℝ) / 10 ^ 22) ∧
    ((23489035 : ℝ) / 10 ^ 22 < goldenWarpStep ^ (35 : ℕ) ∧
     goldenWarpStep ^ (35 : ℕ) < (23489036 : ℝ) / 10 ^ 22) ∧
    ((8130618 : ℝ) / 10 ^ 9 < goldenWarpStep ^ (5 : ℕ) ∧
     goldenWarpStep ^ (5 : ℕ) < (8130619 : ℝ) / 10 ^ 9) := by
  have hAlg := golden_warp_algebra
  have hP := golden_ratio_exact_powers
  have hPhiB := goldenRatio_certified_bounds
  have h2 : Real.goldenRatio ^ (2 : ℕ) = Real.goldenRatio + 1 := Real.goldenRatio_sq
  have hw34Inv : goldenWarpStep ^ (34 : ℕ) =
      (72723460248141 * Real.goldenRatio + 44945570212853)⁻¹ := by
    rw [hAlg.2.2.2.1 34]
    norm_num
    rw [hP.2.2.1]
  have hw35Inv : goldenWarpStep ^ (35 : ℕ) =
      (190392490709135 * Real.goldenRatio + 117669030460994)⁻¹ := by
    rw [hAlg.2.2.2.1 35]
    norm_num
    rw [hP.2.2.2]
  have hw5Inv : goldenWarpStep ^ (5 : ℕ) = (55 * Real.goldenRatio + 34)⁻¹ := by
    rw [hAlg.2.2.2.1 5]
    norm_num
    rw [hP.1]
  have hw34Lin : goldenWarpStep ^ (34 : ℕ) =
      117669030460994 - 72723460248141 * Real.goldenRatio := by
    rw [hw34Inv]
    symm
    apply eq_inv_of_mul_eq_one_left
    calc
      (117669030460994 - 72723460248141 * Real.goldenRatio) *
          (72723460248141 * Real.goldenRatio + 44945570212853)
          = -(72723460248141 : ℝ) ^ 2 * (Real.goldenRatio ^ 2 - Real.goldenRatio - 1) + 1 := by
            ring
      _ = 1 := by rw [h2]; ring
  have hw35Lin : goldenWarpStep ^ (35 : ℕ) =
      308061521170129 - 190392490709135 * Real.goldenRatio := by
    rw [hw35Inv]
    symm
    apply eq_inv_of_mul_eq_one_left
    calc
      (308061521170129 - 190392490709135 * Real.goldenRatio) *
          (190392490709135 * Real.goldenRatio + 117669030460994)
          = -(190392490709135 : ℝ) ^ 2 * (Real.goldenRatio ^ 2 - Real.goldenRatio - 1) + 1 := by
            ring
      _ = 1 := by rw [h2]; ring
  have hLuc68 : Real.goldenRatio ^ (68 : ℕ) + goldenWarpStep ^ (34 : ℕ) = 162614600673847 := by
    rw [hP.2.2.1, hw34Lin]; ring
  have hLuc70 : Real.goldenRatio ^ (70 : ℕ) + goldenWarpStep ^ (35 : ℕ) = 425730551631123 := by
    rw [hP.2.2.2, hw35Lin]; ring
  have hD68Pos : (0 : ℝ) < 72723460248141 * Real.goldenRatio + 44945570212853 := by
    linarith [hPhiB.1]
  have hD70Pos : (0 : ℝ) < 190392490709135 * Real.goldenRatio + 117669030460994 := by
    linarith [hPhiB.1]
  have hD10Pos : (0 : ℝ) < 55 * Real.goldenRatio + 34 := by
    linarith [hPhiB.1]
  have hw34Lo : (61495093 : ℝ) / 10 ^ 22 < goldenWarpStep ^ (34 : ℕ) := by
    rw [hw34Inv, inv_eq_one_div, lt_div_iff₀ hD68Pos]
    nlinarith [hPhiB.2]
  have hw34Hi : goldenWarpStep ^ (34 : ℕ) < (61495094 : ℝ) / 10 ^ 22 := by
    rw [hw34Inv, inv_eq_one_div, div_lt_iff₀ hD68Pos]
    nlinarith [hPhiB.1]
  have hw35Lo : (23489035 : ℝ) / 10 ^ 22 < goldenWarpStep ^ (35 : ℕ) := by
    rw [hw35Inv, inv_eq_one_div, lt_div_iff₀ hD70Pos]
    nlinarith [hPhiB.2]
  have hw35Hi : goldenWarpStep ^ (35 : ℕ) < (23489036 : ℝ) / 10 ^ 22 := by
    rw [hw35Inv, inv_eq_one_div, div_lt_iff₀ hD70Pos]
    nlinarith [hPhiB.1]
  have hw5Lo : (8130618 : ℝ) / 10 ^ 9 < goldenWarpStep ^ (5 : ℕ) := by
    rw [hw5Inv, inv_eq_one_div, lt_div_iff₀ hD10Pos]
    nlinarith [hPhiB.2]
  have hw5Hi : goldenWarpStep ^ (5 : ℕ) < (8130619 : ℝ) / 10 ^ 9 := by
    rw [hw5Inv, inv_eq_one_div, div_lt_iff₀ hD10Pos]
    nlinarith [hPhiB.1]
  exact ⟨hw34Inv, hw34Lin, hLuc68, hw35Inv, hw35Lin, hLuc70,
    ⟨hw34Lo, hw34Hi⟩, ⟨hw35Lo, hw35Hi⟩, ⟨hw5Lo, hw5Hi⟩⟩

private theorem log10_and_log_goldenWarpQ_bounds :
    Real.log goldenWarpQ = 2 * Real.log Real.goldenRatio ∧
    (2302585 : ℝ) / 1000000 < Real.log 10 ∧
    Real.log 10 < (2302586 : ℝ) / 1000000 ∧
    (957 : ℝ) / 1000 < Real.log goldenWarpQ ∧
    Real.log goldenWarpQ < (964 : ℝ) / 1000 := by
  have hLog2Lo := Real.log_two_gt_d9
  have hLog2Hi := Real.log_two_lt_d9
  have hLog3Lo := Real.log_three_gt_d9
  have hLog3Hi := Real.log_three_lt_d9
  have hLog5Lo := Real.log_five_gt_d9
  have hLog5Hi := Real.log_five_lt_d9
  have hLogQEq : Real.log goldenWarpQ = 2 * Real.log Real.goldenRatio := by
    unfold goldenWarpQ
    rw [Real.log_pow]
    norm_num
  have hLog10Eq : Real.log (10 : ℝ) = Real.log 2 + Real.log 5 := by
    rw [show (10 : ℝ) = 2 * 5 by norm_num, Real.log_mul (by norm_num) (by norm_num)]
  have hLog10Lo : (2302585 : ℝ) / 1000000 < Real.log 10 := by linarith
  have hLog10Hi : Real.log 10 < (2302586 : ℝ) / 1000000 := by linarith
  have hQEq := golden_warp_algebra.1
  have hs := sqrt5_certified_bounds
  have hQLo : (125 : ℝ) / 48 < goldenWarpQ := by rw [hQEq]; linarith
  have hQHi : goldenWarpQ < (8192 : ℝ) / 3125 := by rw [hQEq]; linarith
  have hQPos : (0 : ℝ) < goldenWarpQ := by linarith
  have hLog125_48 : Real.log ((125 : ℝ) / 48) = 3 * Real.log 5 - 4 * Real.log 2 - Real.log 3 := by
    rw [Real.log_div (by norm_num) (by norm_num),
      show (125 : ℝ) = (5 : ℝ) ^ 3 by norm_num,
      show (48 : ℝ) = (2 : ℝ) ^ 4 * 3 by norm_num,
      Real.log_mul (by norm_num) (by norm_num),
      Real.log_pow, Real.log_pow]
    push_cast
    ring
  have hLog8192_3125 : Real.log ((8192 : ℝ) / 3125) = 13 * Real.log 2 - 5 * Real.log 5 := by
    rw [Real.log_div (by norm_num) (by norm_num),
      show (8192 : ℝ) = (2 : ℝ) ^ 13 by norm_num,
      show (3125 : ℝ) = (5 : ℝ) ^ 5 by norm_num,
      Real.log_pow, Real.log_pow]
    push_cast
    ring
  have hLogQLo : (957 : ℝ) / 1000 < Real.log goldenWarpQ := by
    have hStep : Real.log ((125 : ℝ) / 48) < Real.log goldenWarpQ :=
      Real.log_lt_log (by norm_num) hQLo
    linarith
  have hLogQHi : Real.log goldenWarpQ < (964 : ℝ) / 1000 := by
    have hStep : Real.log goldenWarpQ < Real.log ((8192 : ℝ) / 3125) :=
      Real.log_lt_log hQPos hQHi
    linarith
  exact ⟨hLogQEq, hLog10Lo, hLog10Hi, hLogQLo, hLogQHi⟩

private theorem ew_hierarchy_ladder_bounds :
    (3400 < warpedIrScale uvCurvatureAnchorGeV 34 ∧
     warpedIrScale uvCurvatureAnchorGeV 34 < 3520 ∧
     ewDeltaS ewVevGeV (warpedIrScale uvCurvatureAnchorGeV 34) < 12 / 100 ∧
     30 / 100 < ewDeltaTBare (ads5WarpLength 34) cosSqThetaW ewVevGeV (warpedIrScale uvCurvatureAnchorGeV 34) ∧
     2 * (10 : ℝ) ^ 24 < ewTuningReduction (warpedIrScale uvSpectralAnchorGeV 5) (warpedIrScale uvCurvatureAnchorGeV 34) ewVevGeV ∧
     380 < ewFineTuningV ewVevGeV (warpedIrScale uvCurvatureAnchorGeV 34)) ∧
    (5650 < warpedIrScale uvPlanckAnchorGeV 35 ∧
     warpedIrScale uvPlanckAnchorGeV 35 < 5800 ∧
     ewDeltaS ewVevGeV (warpedIrScale uvPlanckAnchorGeV 35) < 4 / 100 ∧
     12 / 100 < ewDeltaTBare (ads5WarpLength 35) cosSqThetaW ewVevGeV (warpedIrScale uvPlanckAnchorGeV 35) ∧
     8 * (10 : ℝ) ^ 23 < ewTuningReduction (warpedIrScale uvSpectralAnchorGeV 5) (warpedIrScale uvPlanckAnchorGeV 35) ewVevGeV ∧
     1050 < ewFineTuningV ewVevGeV (warpedIrScale uvPlanckAnchorGeV 35)) ∧
    (warpedIrScale uvCurvatureAnchorGeV 35 < 1350 ∧
     60 / 100 < ewDeltaS ewVevGeV (warpedIrScale uvCurvatureAnchorGeV 35)) ∧
    (7 * (10 : ℝ) ^ 15 < warpedIrScale uvSpectralAnchorGeV 5) := by
  have hB := golden_warp_lucas_and_brackets
  have hLog := log10_and_log_goldenWarpQ_bounds
  have hPiLo : (3.141592 : ℝ) < Real.pi := Real.pi_gt_d6
  have hPiHi : Real.pi < (3.141593 : ℝ) := Real.pi_lt_d6
  have hPiPos : (0 : ℝ) < Real.pi := by linarith
  have hw34Lo : (61495093 : ℝ) / 10 ^ 22 < goldenWarpStep ^ (34 : ℕ) := hB.2.2.2.2.2.2.1.1
  have hw34Hi : goldenWarpStep ^ (34 : ℕ) < (61495094 : ℝ) / 10 ^ 22 := hB.2.2.2.2.2.2.1.2
  have hw35Lo : (23489035 : ℝ) / 10 ^ 22 < goldenWarpStep ^ (35 : ℕ) := hB.2.2.2.2.2.2.2.1.1
  have hw35Hi : goldenWarpStep ^ (35 : ℕ) < (23489036 : ℝ) / 10 ^ 22 := hB.2.2.2.2.2.2.2.1.2
  have hw5Lo : (8130618 : ℝ) / 10 ^ 9 < goldenWarpStep ^ (5 : ℕ) := hB.2.2.2.2.2.2.2.2.1
  -- Throat 1 GUT scale at Delta_D = 5
  have hMGutLo : 739 * (10 : ℝ) ^ 13 < warpedIrScale uvSpectralAnchorGeV 5 := by
    unfold warpedIrScale uvSpectralAnchorGeV
    nlinarith only [hw5Lo]
  have hMGut7 : 7 * (10 : ℝ) ^ 15 < warpedIrScale uvSpectralAnchorGeV 5 := by linarith only [hMGutLo]
  -- (A) Delta_D = 34 at k-anchor
  set m34k := warpedIrScale uvCurvatureAnchorGeV 34
  have hm34kTightLo : (3459 : ℝ) < m34k := by
    dsimp only [m34k]; unfold warpedIrScale uvCurvatureAnchorGeV; nlinarith only [hw34Lo]
  have hm34kTightHi : m34k < (3461 : ℝ) := by
    dsimp only [m34k]; unfold warpedIrScale uvCurvatureAnchorGeV; nlinarith only [hw34Hi]
  have hm34kLo : (3400 : ℝ) < m34k := by linarith only [hm34kTightLo]
  have hm34kHi : m34k < (3520 : ℝ) := by linarith only [hm34kTightHi]
  have hm34kPos : (0 : ℝ) < m34k := by linarith only [hm34kTightLo]
  have hDS34k : ewDeltaS ewVevGeV m34k < 12 / 100 := by
    unfold ewDeltaS ewVevGeV
    rw [div_pow, mul_div_assoc', div_lt_iff₀ (by positivity : (0 : ℝ) < m34k ^ 2)]
    nlinarith only [hPiHi, hm34kTightLo]
  have hDT34k : 30 / 100 < ewDeltaTBare (ads5WarpLength 34) cosSqThetaW ewVevGeV m34k := by
    unfold ewDeltaTBare ads5WarpLength cosSqThetaW ewVevGeV
    rw [show ((34 : ℕ) : ℝ) = 34 by norm_num]
    have hKL : (34 : ℝ) * (957 / 1000) < (34 : ℝ) * Real.log goldenWarpQ := by
      nlinarith only [hLog.2.2.2.1]
    have hDenPos : (0 : ℝ) < 2 * (1 - 23122 / 100000) * m34k ^ 2 := by positivity
    have hRew :
        Real.pi * ((34 : ℝ) * Real.log goldenWarpQ) / (2 * (1 - 23122 / 100000)) *
          ((24622 / 100 : ℝ) / m34k) ^ 2 =
        Real.pi * ((34 : ℝ) * Real.log goldenWarpQ) * (24622 / 100 : ℝ) ^ 2 /
          (2 * (1 - 23122 / 100000) * m34k ^ 2) := by
      field_simp [ne_of_gt hm34kPos]
    rw [hRew, lt_div_iff₀ hDenPos]
    have hNumLo : (3.141592 : ℝ) * ((34 : ℝ) * (957 / 1000)) <
        Real.pi * ((34 : ℝ) * Real.log goldenWarpQ) :=
      mul_lt_mul'' hPiLo hKL (by norm_num) (by norm_num)
    nlinarith only [hNumLo, hm34kTightHi, hm34kPos]
  have hDV34k : 380 < ewFineTuningV ewVevGeV m34k := by
    unfold ewFineTuningV ewVevGeV
    rw [div_pow, mul_div_assoc', lt_div_iff₀ (by norm_num : (0 : ℝ) < (24622 / 100 : ℝ) ^ 2)]
    nlinarith only [hm34kTightLo]
  have hRed34k : 2 * (10 : ℝ) ^ 24 <
      ewTuningReduction (warpedIrScale uvSpectralAnchorGeV 5) m34k ewVevGeV := by
    unfold ewTuningReduction ewFineTuningV
    have hvNe : ewVevGeV ≠ 0 := by unfold ewVevGeV; norm_num
    have hSimp :
        (warpedIrScale uvSpectralAnchorGeV 5 / ewVevGeV) ^ 2 / (2 * (m34k / ewVevGeV) ^ 2) =
        (warpedIrScale uvSpectralAnchorGeV 5) ^ 2 / (2 * m34k ^ 2) := by
      field_simp [hvNe, ne_of_gt hm34kPos]
    rw [hSimp, lt_div_iff₀ (by positivity : (0 : ℝ) < 2 * m34k ^ 2)]
    nlinarith only [hMGutLo, hm34kTightHi, hm34kPos]
  -- (B) Delta_D = 35 at M_Pl-anchor
  set m35p := warpedIrScale uvPlanckAnchorGeV 35
  have hm35pTightLo : (5718 : ℝ) < m35p := by
    dsimp only [m35p]; unfold warpedIrScale uvPlanckAnchorGeV; nlinarith only [hw35Lo]
  have hm35pTightHi : m35p < (5721 : ℝ) := by
    dsimp only [m35p]; unfold warpedIrScale uvPlanckAnchorGeV; nlinarith only [hw35Hi]
  have hm35pLo : (5650 : ℝ) < m35p := by linarith only [hm35pTightLo]
  have hm35pHi : m35p < (5800 : ℝ) := by linarith only [hm35pTightHi]
  have hm35pPos : (0 : ℝ) < m35p := by linarith only [hm35pTightLo]
  have hDS35p : ewDeltaS ewVevGeV m35p < 4 / 100 := by
    unfold ewDeltaS ewVevGeV
    rw [div_pow, mul_div_assoc', div_lt_iff₀ (by positivity : (0 : ℝ) < m35p ^ 2)]
    nlinarith only [hPiHi, hm35pTightLo]
  have hDT35p : 12 / 100 < ewDeltaTBare (ads5WarpLength 35) cosSqThetaW ewVevGeV m35p := by
    unfold ewDeltaTBare ads5WarpLength cosSqThetaW ewVevGeV
    rw [show ((35 : ℕ) : ℝ) = 35 by norm_num]
    have hKL : (35 : ℝ) * (957 / 1000) < (35 : ℝ) * Real.log goldenWarpQ := by
      nlinarith only [hLog.2.2.2.1]
    have hDenPos : (0 : ℝ) < 2 * (1 - 23122 / 100000) * m35p ^ 2 := by positivity
    have hRew :
        Real.pi * ((35 : ℝ) * Real.log goldenWarpQ) / (2 * (1 - 23122 / 100000)) *
          ((24622 / 100 : ℝ) / m35p) ^ 2 =
        Real.pi * ((35 : ℝ) * Real.log goldenWarpQ) * (24622 / 100 : ℝ) ^ 2 /
          (2 * (1 - 23122 / 100000) * m35p ^ 2) := by
      field_simp [ne_of_gt hm35pPos]
    rw [hRew, lt_div_iff₀ hDenPos]
    have hNumLo : (3.141592 : ℝ) * ((35 : ℝ) * (957 / 1000)) <
        Real.pi * ((35 : ℝ) * Real.log goldenWarpQ) :=
      mul_lt_mul'' hPiLo hKL (by norm_num) (by norm_num)
    nlinarith only [hNumLo, hm35pTightHi, hm35pPos]
  have hDV35p : 1050 < ewFineTuningV ewVevGeV m35p := by
    unfold ewFineTuningV ewVevGeV
    rw [div_pow, mul_div_assoc', lt_div_iff₀ (by norm_num : (0 : ℝ) < (24622 / 100 : ℝ) ^ 2)]
    nlinarith only [hm35pTightLo]
  have hRed35p : 8 * (10 : ℝ) ^ 23 <
      ewTuningReduction (warpedIrScale uvSpectralAnchorGeV 5) m35p ewVevGeV := by
    unfold ewTuningReduction ewFineTuningV
    have hvNe : ewVevGeV ≠ 0 := by unfold ewVevGeV; norm_num
    have hSimp :
        (warpedIrScale uvSpectralAnchorGeV 5 / ewVevGeV) ^ 2 / (2 * (m35p / ewVevGeV) ^ 2) =
        (warpedIrScale uvSpectralAnchorGeV 5) ^ 2 / (2 * m35p ^ 2) := by
      field_simp [hvNe, ne_of_gt hm35pPos]
    rw [hSimp, lt_div_iff₀ (by positivity : (0 : ℝ) < 2 * m35p ^ 2)]
    nlinarith only [hMGutLo, hm35pTightHi, hm35pPos]
  -- (C) One step deeper: Delta_D = 35 at k-anchor
  set m35k := warpedIrScale uvCurvatureAnchorGeV 35
  have hm35kPos : (0 : ℝ) < m35k := by
    dsimp only [m35k]; unfold warpedIrScale uvCurvatureAnchorGeV; nlinarith only [hw35Lo]
  have hm35kHi : m35k < 1350 := by
    dsimp only [m35k]; unfold warpedIrScale uvCurvatureAnchorGeV; nlinarith only [hw35Hi]
  have hDS35k : 60 / 100 < ewDeltaS ewVevGeV m35k := by
    unfold ewDeltaS ewVevGeV
    rw [div_pow, mul_div_assoc', lt_div_iff₀ (by positivity : (0 : ℝ) < m35k ^ 2)]
    nlinarith only [hPiLo, hm35kHi, hm35kPos]
  exact ⟨⟨hm34kLo, hm34kHi, hDS34k, hDT34k, hRed34k, hDV34k⟩,
    ⟨hm35pLo, hm35pHi, hDS35p, hDT35p, hRed35p, hDV35p⟩,
    ⟨hm35kHi, hDS35k⟩, hMGut7⟩

private theorem gw_stabilization_naturalness_bounds :
    (∀ eps : ℝ, (2 + eps) ^ 2 - 4 = gwMassSqOverKSq eps) ∧
    (∀ eps : ℝ, 0 < eps → Real.sqrt (4 + gwMassSqOverKSq eps) - 2 = eps) ∧
    (∀ d : ℕ, 34 ≤ d → d ≤ 37 →
      (1 : ℝ) / 4 < gwMassSqOverKSq (gwEpsilon (ads5WarpLength d) 10) ∧
      gwMassSqOverKSq (gwEpsilon (ads5WarpLength d) 10) < (4 : ℝ) / 10 ∧
      (1 : ℝ) / 2 < Real.sqrt (gwMassSqOverKSq (gwEpsilon (ads5WarpLength d) 10)) ∧
      Real.sqrt (gwMassSqOverKSq (gwEpsilon (ads5WarpLength d) 10)) < (633 : ℝ) / 1000) := by
  have hAlg : ∀ eps : ℝ, (2 + eps) ^ 2 - 4 = gwMassSqOverKSq eps := by
    intro eps; unfold gwMassSqOverKSq; ring
  have hRoot : ∀ eps : ℝ, 0 < eps → Real.sqrt (4 + gwMassSqOverKSq eps) - 2 = eps := by
    intro eps heps
    have hEq : 4 + gwMassSqOverKSq eps = (2 + eps) ^ 2 := by unfold gwMassSqOverKSq; ring
    rw [hEq, Real.sqrt_sq (by linarith)]
    ring
  have hNat : ∀ d : ℕ, 34 ≤ d → d ≤ 37 →
      (1 : ℝ) / 4 < gwMassSqOverKSq (gwEpsilon (ads5WarpLength d) 10) ∧
      gwMassSqOverKSq (gwEpsilon (ads5WarpLength d) 10) < (4 : ℝ) / 10 ∧
      (1 : ℝ) / 2 < Real.sqrt (gwMassSqOverKSq (gwEpsilon (ads5WarpLength d) 10)) ∧
      Real.sqrt (gwMassSqOverKSq (gwEpsilon (ads5WarpLength d) 10)) < (633 : ℝ) / 1000 := by
    intro d hdLo hdHi
    have hLogs := log10_and_log_goldenWarpQ_bounds
    have hdLoR : (34 : ℝ) ≤ (d : ℝ) := by exact_mod_cast hdLo
    have hdHiR : (d : ℝ) ≤ (37 : ℝ) := by exact_mod_cast hdHi
    have hLogQPos : (0 : ℝ) < Real.log goldenWarpQ := by linarith [hLogs.2.2.2.1]
    have hkLPos : (0 : ℝ) < ads5WarpLength d := by
      unfold ads5WarpLength; positivity
    have hkLLo : (34 : ℝ) * (957 / 1000) < ads5WarpLength d := by
      unfold ads5WarpLength; nlinarith [hLogs.2.2.2.1]
    have hkLHi : ads5WarpLength d < (37 : ℝ) * (964 / 1000) := by
      unfold ads5WarpLength; nlinarith [hLogs.2.2.2.2]
    set eps := gwEpsilon (ads5WarpLength d) 10
    have hepsLo : (645 : ℝ) / 10000 < eps := by
      dsimp only [eps]; unfold gwEpsilon
      rw [lt_div_iff₀ hkLPos]
      nlinarith [hLogs.2.1, hkLHi]
    have hepsHi : eps < (708 : ℝ) / 10000 := by
      dsimp only [eps]; unfold gwEpsilon
      rw [div_lt_iff₀ hkLPos]
      nlinarith [hLogs.2.2.1, hkLLo]
    have hm2Lo : (1 : ℝ) / 4 < gwMassSqOverKSq eps := by
      unfold gwMassSqOverKSq; nlinarith [hepsLo]
    have hm2Hi : gwMassSqOverKSq eps < (4 : ℝ) / 10 := by
      unfold gwMassSqOverKSq; nlinarith [hepsLo, hepsHi]
    have hmLo : (1 : ℝ) / 2 < Real.sqrt (gwMassSqOverKSq eps) := by
      rw [Real.lt_sqrt (by norm_num)]; linarith
    have hmHi : Real.sqrt (gwMassSqOverKSq eps) < (633 : ℝ) / 1000 := by
      rw [Real.sqrt_lt' (by norm_num)]; linarith
    exact ⟨hm2Lo, hm2Hi, hmLo, hmHi⟩
  exact ⟨hAlg, hRoot, hNat⟩

private theorem proton_decay_localization_nogo_and_two_throat_planck :
    (((4 : ℝ) / 1000) ^ 2 < fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (34 : ℕ)) ∧
     dim6EffScale (warpedIrScale uvCurvatureAnchorGeV 34)
       (Real.sqrt (fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (34 : ℕ)))) < 22 * (10 : ℝ) ^ 7 ∧
     ((35 : ℝ) / 10000) ^ 2 < fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (35 : ℕ)) ∧
     dim6EffScale (warpedIrScale uvPlanckAnchorGeV 35)
       (Real.sqrt (fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (35 : ℕ)))) < 48 * (10 : ℝ) ^ 7) ∧
    (∀ m5CubeOverK : ℝ, ∀ d : ℕ,
      branchedTwoThroatPlanckSq m5CubeOverK d d = 2 * singleThroatPlanckSq m5CubeOverK d) ∧
    (∀ m5CubeOverK : ℝ, 0 < m5CubeOverK →
      2 < branchedTwoThroatPlanckSq m5CubeOverK 5 34 / singleThroatPlanckSq m5CubeOverK 5 ∧
      branchedTwoThroatPlanckSq m5CubeOverK 5 34 / singleThroatPlanckSq m5CubeOverK 5 < 2001 / 1000) := by
  have hB := golden_warp_lucas_and_brackets
  have hw34Lo : (61495093 : ℝ) / 10 ^ 22 < goldenWarpStep ^ (34 : ℕ) := hB.2.2.2.2.2.2.1.1
  have hw34Hi : goldenWarpStep ^ (34 : ℕ) < (61495094 : ℝ) / 10 ^ 22 := hB.2.2.2.2.2.2.1.2
  have hw35Lo : (23489035 : ℝ) / 10 ^ 22 < goldenWarpStep ^ (35 : ℕ) := hB.2.2.2.2.2.2.2.1.1
  have hw35Hi : goldenWarpStep ^ (35 : ℕ) < (23489036 : ℝ) / 10 ^ 22 := hB.2.2.2.2.2.2.2.1.2
  have hFermionLower : ∀ w a : ℝ, 0 < w → w < 1 → 0 < a → a ^ (10 : ℕ) < w ^ (3 : ℕ) →
      (3 / 10 : ℝ) * a < fermionIrProfileSq (13 / 20) w := by
    intro w a hwPos hwLt1 haPos haPow
    set u : ℝ := w ^ ((3 : ℝ) / 10)
    have huPos : 0 < u := Real.rpow_pos_of_pos hwPos _
    have huPow10 : u ^ (10 : ℕ) = w ^ (3 : ℕ) := by
      dsimp only [u]
      rw [← Real.rpow_natCast (w ^ ((3 : ℝ) / 10)) 10, ← Real.rpow_mul (le_of_lt hwPos)]
      norm_num
      exact Real.rpow_natCast w 3
    have haLtU : a < u := by
      by_contra hLe
      push_neg at hLe
      have hPowLe : u ^ (10 : ℕ) ≤ a ^ (10 : ℕ) := pow_le_pow_left₀ (le_of_lt huPos) hLe 10
      linarith
    have huLt1 : u < 1 := by
      by_contra hGe
      push_neg at hGe
      have hPowGe : (1 : ℝ) ^ (10 : ℕ) ≤ u ^ (10 : ℕ) := pow_le_pow_left₀ (by norm_num) hGe 10
      have hw3Lt1 : w ^ (3 : ℕ) < 1 := pow_lt_one₀ (le_of_lt hwPos) hwLt1 (by norm_num)
      linarith [one_pow (10 : ℕ)]
    have hOneSubPos : 0 < 1 - u := sub_pos.mpr huLt1
    have hExpNeg : w ^ (1 - 2 * (13 / 20 : ℝ)) = u⁻¹ := by
      rw [show (1 - 2 * (13 / 20 : ℝ)) = -((3 : ℝ) / 10) by norm_num, Real.rpow_neg (le_of_lt hwPos)]
    have hForm : fermionIrProfileSq (13 / 20) w = (3 / 10 : ℝ) * u / (1 - u) := by
      unfold fermionIrProfileSq
      rw [hExpNeg]
      field_simp [ne_of_gt huPos, ne_of_gt hOneSubPos]
      ring
    rw [hForm, lt_div_iff₀ hOneSubPos]
    nlinarith
  have hF34Sq : ((4 : ℝ) / 1000) ^ 2 < fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (34 : ℕ)) := by
    have hw34Pos : (0 : ℝ) < goldenWarpStep ^ (34 : ℕ) := by linarith
    have hw34Lt1 : goldenWarpStep ^ (34 : ℕ) < 1 := by linarith
    have haPow : ((54 : ℝ) / 10 ^ 6) ^ (10 : ℕ) < (goldenWarpStep ^ (34 : ℕ)) ^ (3 : ℕ) := by
      have h1 : ((54 : ℝ) / 10 ^ 6) ^ (10 : ℕ) < ((61495093 : ℝ) / 10 ^ 22) ^ (3 : ℕ) := by norm_num
      have h2 : ((61495093 : ℝ) / 10 ^ 22) ^ (3 : ℕ) < (goldenWarpStep ^ (34 : ℕ)) ^ (3 : ℕ) :=
        pow_lt_pow_left₀ hw34Lo (by norm_num) (by norm_num)
      linarith
    have hStep := hFermionLower (goldenWarpStep ^ (34 : ℕ)) ((54 : ℝ) / 10 ^ 6) hw34Pos hw34Lt1 (by norm_num) haPow
    linarith
  have hLam34 : dim6EffScale (warpedIrScale uvCurvatureAnchorGeV 34)
      (Real.sqrt (fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (34 : ℕ)))) < 22 * (10 : ℝ) ^ 7 := by
    have hF34Pos : (0 : ℝ) < fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (34 : ℕ)) := by linarith [hF34Sq]
    have hm34Hi : warpedIrScale uvCurvatureAnchorGeV 34 < 3461 := by
      unfold warpedIrScale uvCurvatureAnchorGeV; nlinarith only [hw34Hi]
    unfold dim6EffScale
    rw [Real.sq_sqrt (le_of_lt hF34Pos), div_lt_iff₀ hF34Pos]
    nlinarith [hF34Sq, hm34Hi]
  have hF35Sq : ((35 : ℝ) / 10000) ^ 2 < fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (35 : ℕ)) := by
    have hw35Pos : (0 : ℝ) < goldenWarpStep ^ (35 : ℕ) := by linarith
    have hw35Lt1 : goldenWarpStep ^ (35 : ℕ) < 1 := by linarith
    have haPow : ((4084 : ℝ) / 10 ^ 8) ^ (10 : ℕ) < (goldenWarpStep ^ (35 : ℕ)) ^ (3 : ℕ) := by
      have h1 : ((4084 : ℝ) / 10 ^ 8) ^ (10 : ℕ) < ((23489035 : ℝ) / 10 ^ 22) ^ (3 : ℕ) := by norm_num
      have h2 : ((23489035 : ℝ) / 10 ^ 22) ^ (3 : ℕ) < (goldenWarpStep ^ (35 : ℕ)) ^ (3 : ℕ) :=
        pow_lt_pow_left₀ hw35Lo (by norm_num) (by norm_num)
      linarith
    have hStep := hFermionLower (goldenWarpStep ^ (35 : ℕ)) ((4084 : ℝ) / 10 ^ 8) hw35Pos hw35Lt1 (by norm_num) haPow
    linarith
  have hLam35 : dim6EffScale (warpedIrScale uvPlanckAnchorGeV 35)
      (Real.sqrt (fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (35 : ℕ)))) < 48 * (10 : ℝ) ^ 7 := by
    have hF35Pos : (0 : ℝ) < fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (35 : ℕ)) := by linarith [hF35Sq]
    have hm35Hi : warpedIrScale uvPlanckAnchorGeV 35 < 5721 := by
      unfold warpedIrScale uvPlanckAnchorGeV; nlinarith only [hw35Hi]
    unfold dim6EffScale
    rw [Real.sq_sqrt (le_of_lt hF35Pos), div_lt_iff₀ hF35Pos]
    nlinarith [hF35Sq, hm35Hi]
  have hProton :
      ((4 : ℝ) / 1000) ^ 2 < fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (34 : ℕ)) ∧
      dim6EffScale (warpedIrScale uvCurvatureAnchorGeV 34)
        (Real.sqrt (fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (34 : ℕ)))) < 22 * (10 : ℝ) ^ 7 ∧
      ((35 : ℝ) / 10000) ^ 2 < fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (35 : ℕ)) ∧
      dim6EffScale (warpedIrScale uvPlanckAnchorGeV 35)
        (Real.sqrt (fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (35 : ℕ)))) < 48 * (10 : ℝ) ^ 7 :=
    ⟨hF34Sq, hLam34, hF35Sq, hLam35⟩
  have hDouble : ∀ m5CubeOverK : ℝ, ∀ d : ℕ,
      branchedTwoThroatPlanckSq m5CubeOverK d d = 2 * singleThroatPlanckSq m5CubeOverK d := by
    intro m d; unfold branchedTwoThroatPlanckSq; ring
  have hRatio : ∀ m5CubeOverK : ℝ, 0 < m5CubeOverK →
      2 < branchedTwoThroatPlanckSq m5CubeOverK 5 34 / singleThroatPlanckSq m5CubeOverK 5 ∧
      branchedTwoThroatPlanckSq m5CubeOverK 5 34 / singleThroatPlanckSq m5CubeOverK 5 < 2001 / 1000 := by
    intro m hmPos
    have hw5Lo : (8130618 : ℝ) / 10 ^ 9 < goldenWarpStep ^ (5 : ℕ) := hB.2.2.2.2.2.2.2.2.1
    have hw5Hi : goldenWarpStep ^ (5 : ℕ) < (8130619 : ℝ) / 10 ^ 9 := hB.2.2.2.2.2.2.2.2.2
    have hw10Eq : goldenWarpStep ^ (2 * 5) = (goldenWarpStep ^ 5) ^ 2 := by ring
    have hw68Eq : goldenWarpStep ^ (2 * 34) = (goldenWarpStep ^ 34) ^ 2 := by ring
    have hw10Pos : (0 : ℝ) < goldenWarpStep ^ (2 * 5) := by rw [hw10Eq]; nlinarith [hw5Lo]
    have hw10Lo : (66 : ℝ) / 10 ^ 6 < goldenWarpStep ^ (2 * 5) := by rw [hw10Eq]; nlinarith [hw5Lo]
    have hw10Hi : goldenWarpStep ^ (2 * 5) < (67 : ℝ) / 10 ^ 6 := by rw [hw10Eq]; nlinarith [hw5Hi, hw5Lo]
    have hw68Pos : (0 : ℝ) < goldenWarpStep ^ (2 * 34) := by rw [hw68Eq]; nlinarith [hw34Lo]
    have hw68Hi : goldenWarpStep ^ (2 * 34) < (1 : ℝ) / 10 ^ 20 := by rw [hw68Eq]; nlinarith [hw34Hi, hw34Lo]
    have hDenPos : (0 : ℝ) < 1 - goldenWarpStep ^ (2 * 5) := by linarith
    have hEq :
        branchedTwoThroatPlanckSq m 5 34 / singleThroatPlanckSq m 5 =
        (2 - goldenWarpStep ^ (2 * 5) - goldenWarpStep ^ (2 * 34)) / (1 - goldenWarpStep ^ (2 * 5)) := by
      unfold branchedTwoThroatPlanckSq singleThroatPlanckSq
      have hmNe : m ≠ 0 := ne_of_gt hmPos
      field_simp [hmNe, ne_of_gt hDenPos]
      ring
    rw [hEq]
    constructor
    · rw [lt_div_iff₀ hDenPos]; linarith
    · rw [div_lt_iff₀ hDenPos]; linarith
  exact ⟨hProton, hDouble, hRatio⟩

/--
Scope: Formalizes the exact `{3, 3, 3, 4, 3}` golden-ratio electroweak depth ladder, custodial
`SO(5)` necessity, Goldberger-Wise `O(1)` stabilization, non-tautological TeV-brane bulk-fermion
proton-decay localization no-go, and branched two-throat UV Planck-volume doubling:
1. Exact golden-ratio warp identities `q = φ² = (3 + √5) / 2`, `w = φ⁻² = (3 - √5) / 2`, `w q = 1`,
   general Fibonacci reduction `φ^{n+1} = F_{n+1} φ + F_n`, explicit Lucas/Fibonacci identities for
   `w³⁴` and `w³⁵`, and 8-digit rational brackets certified directly from
   `2236067977 / 10⁹ < √5 < 2236067978 / 10⁹`.
2. Certified electroweak observables across canonical UV anchors:
   - `ΔD = 34` (`k`-anchor `5.626 × 10¹⁷ GeV`): `3400 < M_IR < 3520`, `ΔS < 12 / 100` PASSES,
     non-custodial `ΔT_bare > 30 / 100` (`> 12 / 100`) FAILS (proving custodial `SO(5)` `ΔT_tree = 0`
     necessity), tuning reduction `> 2 × 10²⁴`, residual `Δ_v > 380`.
   - `ΔD = 35` (`M_{Pl,red}`-anchor `2.435 × 10¹⁸ GeV`): `5650 < M_IR < 5800`, `ΔS < 4 / 100` PASSES,
     non-custodial `ΔT_bare > 12 / 100` FAILS, tuning reduction `> 8 × 10²³`, residual `Δ_v > 1050`.
   - `ΔD = 35` (`k`-anchor, one step deeper): `M_IR < 1350` and `ΔS > 60 / 100` (`> 12 / 100`) FAILS.
3. Exact Goldberger-Wise root identity `(2 + ε)² - 4 = ε (4 + ε)` and certified `O(1)` bulk-mass
   brackets `1 / 4 < m_Φ² / k² < 4 / 10` (`1 / 2 < m_Φ / k < 633 / 1000`) for `r = 10` across all
   `ΔD ∈ {34, 35, 36, 37}`.
4. Non-tautological bulk fermion zero-mode profile `f_IR(c, w)² = (1 - 2 c) / (1 - w^{1 - 2 c})`
   proton-decay localization no-go at `c = 13 / 20` (`0.65`) for BOTH sweet spots:
   - `ΔD = 34` (`k`-anchor): `f_IR² > (4 / 1000)²`, forcing `Λ_eff < 2.2 × 10⁸ GeV` (`< 10⁹ GeV`);
   - `ΔD = 35` (`M_{Pl,red}`-anchor): `f_IR² > (35 / 10000)²`, forcing `Λ_eff < 4.8 × 10⁸ GeV` (`< 10⁹ GeV`);
   contrasted with Throat 1 `Spin(10)` breaking at `ΔD = 5` (`M_GUT > 7 × 10¹⁵ GeV`) and the
   branched two-throat UV `M_Pl²` volume doubling factor (`2×` equal-throat and `(2, 2.001)` at `(5, 34)`).

Does not prove: Exact `AdS₅` Bessel roots, two-loop RGE unification integration, numerical two-field
radion minimization, the continuum Super-Kamiokande proton-lifetime conversion (`Λ_eff ≳ 10¹⁶ GeV`
for `τ_p ≥ 2.4 × 10³⁴ yr`, which is an external phenomenological benchmark), or resolution of the
residual electroweak little hierarchy (`Δ_v > 380`).
-/
theorem thm_bteh_branched_two_throat_ew_hierarchy_custodial_so5_and_gw_stabilization :
    -- (1) Exact golden-ratio warp factor, Fibonacci/Lucas identities, and certified w^34, w^35 brackets
    (goldenWarpQ = (3 + Real.sqrt 5) / 2 ∧
     goldenWarpStep = (3 - Real.sqrt 5) / 2 ∧
     goldenWarpStep * goldenWarpQ = 1 ∧
     (∀ n : ℕ, goldenWarpStep ^ n = (Real.goldenRatio ^ (2 * n))⁻¹) ∧
     (∀ n : ℕ, Real.goldenRatio ^ (n + 1) = (Nat.fib (n + 1) : ℝ) * Real.goldenRatio + (Nat.fib n : ℝ)) ∧
     goldenWarpStep ^ (34 : ℕ) = (72723460248141 * Real.goldenRatio + 44945570212853)⁻¹ ∧
     goldenWarpStep ^ (34 : ℕ) = 117669030460994 - 72723460248141 * Real.goldenRatio ∧
     Real.goldenRatio ^ (68 : ℕ) + goldenWarpStep ^ (34 : ℕ) = 162614600673847 ∧
     goldenWarpStep ^ (35 : ℕ) = (190392490709135 * Real.goldenRatio + 117669030460994)⁻¹ ∧
     goldenWarpStep ^ (35 : ℕ) = 308061521170129 - 190392490709135 * Real.goldenRatio ∧
     Real.goldenRatio ^ (70 : ℕ) + goldenWarpStep ^ (35 : ℕ) = 425730551631123 ∧
     ((61495093 : ℝ) / 10 ^ 22 < goldenWarpStep ^ (34 : ℕ) ∧
      goldenWarpStep ^ (34 : ℕ) < (61495094 : ℝ) / 10 ^ 22) ∧
     ((23489035 : ℝ) / 10 ^ 22 < goldenWarpStep ^ (35 : ℕ) ∧
      goldenWarpStep ^ (35 : ℕ) < (23489036 : ℝ) / 10 ^ 22)) ∧
    -- (2) Electroweak depth ladder: Delta_D = 34 (k), Delta_D = 35 (M_Pl), and Delta_D = 35 (k) failure
    ((3400 < warpedIrScale uvCurvatureAnchorGeV 34 ∧
      warpedIrScale uvCurvatureAnchorGeV 34 < 3520 ∧
      ewDeltaS ewVevGeV (warpedIrScale uvCurvatureAnchorGeV 34) < 12 / 100 ∧
      30 / 100 < ewDeltaTBare (ads5WarpLength 34) cosSqThetaW ewVevGeV (warpedIrScale uvCurvatureAnchorGeV 34) ∧
      2 * (10 : ℝ) ^ 24 < ewTuningReduction (warpedIrScale uvSpectralAnchorGeV 5) (warpedIrScale uvCurvatureAnchorGeV 34) ewVevGeV ∧
      380 < ewFineTuningV ewVevGeV (warpedIrScale uvCurvatureAnchorGeV 34)) ∧
     (5650 < warpedIrScale uvPlanckAnchorGeV 35 ∧
      warpedIrScale uvPlanckAnchorGeV 35 < 5800 ∧
      ewDeltaS ewVevGeV (warpedIrScale uvPlanckAnchorGeV 35) < 4 / 100 ∧
      12 / 100 < ewDeltaTBare (ads5WarpLength 35) cosSqThetaW ewVevGeV (warpedIrScale uvPlanckAnchorGeV 35) ∧
      8 * (10 : ℝ) ^ 23 < ewTuningReduction (warpedIrScale uvSpectralAnchorGeV 5) (warpedIrScale uvPlanckAnchorGeV 35) ewVevGeV ∧
      1050 < ewFineTuningV ewVevGeV (warpedIrScale uvPlanckAnchorGeV 35)) ∧
     (warpedIrScale uvCurvatureAnchorGeV 35 < 1350 ∧
      60 / 100 < ewDeltaS ewVevGeV (warpedIrScale uvCurvatureAnchorGeV 35))) ∧
    -- (3) Exact Goldberger-Wise bulk-mass algebra and natural O(1) bounds for Delta_D in {34, 35, 36, 37}
    ((∀ eps : ℝ, (2 + eps) ^ 2 - 4 = gwMassSqOverKSq eps) ∧
     (∀ eps : ℝ, 0 < eps → Real.sqrt (4 + gwMassSqOverKSq eps) - 2 = eps) ∧
     (∀ d : ℕ, 34 ≤ d → d ≤ 37 →
        (1 : ℝ) / 4 < gwMassSqOverKSq (gwEpsilon (ads5WarpLength d) 10) ∧
        gwMassSqOverKSq (gwEpsilon (ads5WarpLength d) 10) < (4 : ℝ) / 10 ∧
        (1 : ℝ) / 2 < Real.sqrt (gwMassSqOverKSq (gwEpsilon (ads5WarpLength d) 10)) ∧
        Real.sqrt (gwMassSqOverKSq (gwEpsilon (ads5WarpLength d) 10)) < (633 : ℝ) / 1000)) ∧
    -- (4) Non-tautological bulk fermion profile f_IR(c, w) proton-decay no-go at Delta_D = 34 and 35
    --     vs Branched 2-Throat GUT scale and 2x UV M_Pl^2 volume factor
    (((4 : ℝ) / 1000) ^ 2 < fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (34 : ℕ)) ∧
     dim6EffScale (warpedIrScale uvCurvatureAnchorGeV 34)
       (Real.sqrt (fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (34 : ℕ)))) < 22 * (10 : ℝ) ^ 7 ∧
     ((35 : ℝ) / 10000) ^ 2 < fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (35 : ℕ)) ∧
     dim6EffScale (warpedIrScale uvPlanckAnchorGeV 35)
       (Real.sqrt (fermionIrProfileSq (13 / 20) (goldenWarpStep ^ (35 : ℕ)))) < 48 * (10 : ℝ) ^ 7 ∧
     7 * (10 : ℝ) ^ 15 < warpedIrScale uvSpectralAnchorGeV 5 ∧
     (∀ m5CubeOverK : ℝ, ∀ d : ℕ,
        branchedTwoThroatPlanckSq m5CubeOverK d d = 2 * singleThroatPlanckSq m5CubeOverK d) ∧
     (∀ m5CubeOverK : ℝ, 0 < m5CubeOverK →
        2 < branchedTwoThroatPlanckSq m5CubeOverK 5 34 / singleThroatPlanckSq m5CubeOverK 5 ∧
        branchedTwoThroatPlanckSq m5CubeOverK 5 34 / singleThroatPlanckSq m5CubeOverK 5 < 2001 / 1000)) := by
  have hAlg := golden_warp_algebra
  have hLuc := golden_warp_lucas_and_brackets
  have hEW := ew_hierarchy_ladder_bounds
  have hGW := gw_stabilization_naturalness_bounds
  have hPr := proton_decay_localization_nogo_and_two_throat_planck
  exact ⟨⟨hAlg.1, hAlg.2.1, hAlg.2.2.1, hAlg.2.2.2.1, hAlg.2.2.2.2,
      hLuc.1, hLuc.2.1, hLuc.2.2.1, hLuc.2.2.2.1, hLuc.2.2.2.2.1,
      hLuc.2.2.2.2.2.1, hLuc.2.2.2.2.2.2.1, hLuc.2.2.2.2.2.2.2.1⟩,
    ⟨hEW.1, hEW.2.1, hEW.2.2.1⟩,
    hGW,
    ⟨hPr.1.1, hPr.1.2.1, hPr.1.2.2.1, hPr.1.2.2.2, hEW.2.2.2, hPr.2.1, hPr.2.2⟩⟩

/-! ## Section 2: Poincaré `ℍ²` Fundamental-Domain Bounds, Rapid-Turn Tachyonic Sound-Speed No-Go, and Monotonic Steep-Wall CC-Floor Theorem -/

/-- No-scale Kähler potential `K(y) = -3 log(2 y)` on the upper half-plane `y = Im τ > 0`. -/
def kahlerPoincare (y : ℝ) : ℝ :=
  -3 * Real.log (2 * y)

/-- Native Poincaré `ℍ²` curvature radius `L = √(3 / 2) M_Pl` induced by `K = -3 log(2 Im τ)`. -/
def poincareRadiusL (mPl : ℝ) : ℝ :=
  Real.sqrt (3 / 2) * mPl

/-- Canonical field-space kinetic coefficient `G_{xx} = G_{yy} = (1 / 2) M_Pl² ∂²K / ∂y²`. -/
def poincareMetricCoeff (mPl y : ℝ) : ℝ :=
  (1 / 2) * mPl ^ 2 * deriv (deriv kahlerPoincare) y

/-- Conformal metric exponent `σ(L, y) = log(L / y)` of `ds² = e^{2 σ} (dx² + dy²) = (L² / y²)(dx² + dy²)`. -/
def poincareConformalFactor (L y : ℝ) : ℝ :=
  Real.log (L / y)

/-- Exact 2D conformal Gaussian curvature `K_G = -e^{-2 σ} ∂²σ / ∂y² = -(y² / L²) ∂²σ / ∂y²`. -/
def poincareGaussianCurvature (L y : ℝ) : ℝ :=
  -(y ^ 2 / L ^ 2) * deriv (deriv (poincareConformalFactor L)) y

/-- Exact 2D field-space Ricci scalar `R_field = 2 K_G`. -/
def poincareRicciScalar (L y : ℝ) : ℝ :=
  2 * poincareGaussianCurvature L y

/-- Radial inward-drift slow-roll parameter `ε_r = (9 / 8) (L / M_Pl)²` sustaining rapid turn on `ℍ²`. -/
def rapidTurnRadialEpsilon (L mPl : ℝ) : ℝ :=
  (9 / 8) * (L / mPl) ^ 2

/-- Rapid-turn slow-roll parameter `ε_RT = (3 / 2) λ_r L` for single exponential `V = V₀ e^{λ_r r}`. -/
def rapidTurnExpEpsilon (lambdaR L : ℝ) : ℝ :=
  (3 / 2) * lambdaR * L

/-- Rapid-turn squared turning rate `Ω_turn² / H² = 3 λ_r / L` for single exponential `V = V₀ e^{λ_r r}`. -/
def rapidTurnExpOmegaSqRatio (lambdaR L : ℝ) : ℝ :=
  3 * lambdaR / L

/-- Rapid-turn entropic mass ratio `m_eff² / H² = (3 λ_r / L)(λ_r L - 2)` on `ℍ²`. -/
def rapidTurnExpMEffSqRatio (lambdaR L : ℝ) : ℝ :=
  (3 * lambdaR / L) * (lambdaR * L - 2)

/-- Effective adiabatic perturbation sound speed squared `c_s² = m_eff² / (m_eff² + 4 Ω_turn²)`. -/
def adiabaticSoundSpeedSq (mEffSq omegaTurnSq : ℝ) : ℝ :=
  mEffSq / (mEffSq + 4 * omegaTurnSq)

/-- Closed-form single-exponential rapid-turn sound speed squared `c_s² = (λ_r L - 2) / (λ_r L + 2)`. -/
def rapidTurnExpSoundSpeedSq (lambdaR L : ℝ) : ℝ :=
  (lambdaR * L - 2) / (lambdaR * L + 2)

/-- Monotonic steep-wall potential `V(r) = V_floor + V_wall exp(κ (r - r₀) / L)` on `ℍ²`. -/
def steepWallPotential (vFloor vWall kappa L r0 r : ℝ) : ℝ :=
  vFloor + vWall * Real.exp (kappa * (r - r0) / L)

/-- Rapid-turn slow-roll parameter `ε_RT = (3 / 2) (γ / (1 + γ)) κ` at `r = r₀` with `γ = V_wall / V_floor`. -/
def steepWallEpsilon (vFloor vWall kappa : ℝ) : ℝ :=
  (3 / 2) * ((vWall / vFloor) / (1 + vWall / vFloor)) * kappa

private theorem kahlerPoincare_first_and_second_deriv (y : ℝ) (hy : 0 < y) :
    HasDerivAt kahlerPoincare (-3 / y) y ∧
    deriv kahlerPoincare y = -3 / y ∧
    HasDerivAt (deriv kahlerPoincare) (3 / y ^ 2) y ∧
    deriv (deriv kahlerPoincare) y = 3 / y ^ 2 := by
  have hFirst : ∀ t : ℝ, 0 < t → HasDerivAt kahlerPoincare (-3 / t) t := by
    intro t ht
    unfold kahlerPoincare
    have hLin : HasDerivAt (fun u : ℝ => 2 * u) 2 t := by
      simpa using (hasDerivAt_id t).const_mul (2 : ℝ)
    have hLog : HasDerivAt (fun u : ℝ => Real.log (2 * u)) ((2 * t)⁻¹ * 2) t :=
      (Real.hasDerivAt_log (by positivity)).comp t hLin
    have hScaled := hLog.const_mul (-3 : ℝ)
    convert hScaled using 1
    field_simp [ne_of_gt ht]
  have h1 := hFirst y hy
  have h1Eq : deriv kahlerPoincare y = -3 / y := h1.deriv
  have hEv : deriv kahlerPoincare =ᶠ[nhds y] (fun t : ℝ => -3 / t) :=
    Filter.eventually_of_mem (Ioi_mem_nhds hy) fun t ht => (hFirst t ht).deriv
  have hInv : HasDerivAt (fun t : ℝ => -3 * t⁻¹) (3 / y ^ 2) y := by
    have h0 := (hasDerivAt_inv (ne_of_gt hy)).const_mul (-3 : ℝ)
    convert h0 using 1
    field_simp [ne_of_gt hy]
  have hFunEq : (fun t : ℝ => -3 / t) = (fun t : ℝ => -3 * t⁻¹) := by
    funext t; rw [div_eq_mul_inv]
  have h2Base : HasDerivAt (fun t : ℝ => -3 / t) (3 / y ^ 2) y := by
    rw [hFunEq]; exact hInv
  have h2 : HasDerivAt (deriv kahlerPoincare) (3 / y ^ 2) y :=
    h2Base.congr_of_eventuallyEq hEv
  exact ⟨h1, h1Eq, h2, h2.deriv⟩

private theorem poincare_metric_curvature_and_fund_dom :
    (∀ mPl y : ℝ, 0 < y →
      poincareMetricCoeff mPl y = (poincareRadiusL mPl) ^ 2 / y ^ 2) ∧
    (∀ L y : ℝ, 0 < L → 0 < y →
      poincareGaussianCurvature L y = -1 / L ^ 2 ∧
      poincareRicciScalar L y = -2 / L ^ 2) ∧
    (∀ mPl y : ℝ, 0 < mPl → 0 < y →
      poincareRicciScalar (poincareRadiusL mPl) y = -4 / (3 * mPl ^ 2)) ∧
    (∀ x y : ℝ, -(1 / 2 : ℝ) ≤ x → x ≤ 1 / 2 → 1 ≤ x ^ 2 + y ^ 2 → 0 < y →
      Real.sqrt 3 / 2 ≤ y ∧
      1 / y ≤ 2 / Real.sqrt 3 ∧
      (1 / y) ^ 2 ≤ 4 / 3 ∧
      ∀ mPl : ℝ, 0 < mPl → poincareRadiusL mPl / y ≤ Real.sqrt 2 * mPl) ∧
    (∀ L y : ℝ, 0 < L → 0 < y → (2 * Real.pi * y) * (L / (2 * Real.pi * y)) = L) := by
  have hSq32 : Real.sqrt (3 / 2 : ℝ) ^ 2 = 3 / 2 := Real.sq_sqrt (by norm_num)
  have hMetric : ∀ mPl y : ℝ, 0 < y →
      poincareMetricCoeff mPl y = (poincareRadiusL mPl) ^ 2 / y ^ 2 := by
    intro mPl y hy
    unfold poincareMetricCoeff poincareRadiusL
    rw [(kahlerPoincare_first_and_second_deriv y hy).2.2.2, mul_pow, hSq32]
    ring
  have hCurv : ∀ L y : ℝ, 0 < L → 0 < y →
      poincareGaussianCurvature L y = -1 / L ^ 2 ∧
      poincareRicciScalar L y = -2 / L ^ 2 := by
    intro L y hL hy
    have hFirst : ∀ t : ℝ, 0 < t → HasDerivAt (poincareConformalFactor L) (-1 / t) t := by
      intro t ht
      unfold poincareConformalFactor
      have hDiv : HasDerivAt (fun u : ℝ => L * u⁻¹) (L * (-1 / t ^ 2)) t := by
        have h0 := (hasDerivAt_inv (ne_of_gt ht)).const_mul L
        convert h0 using 1
        field_simp [ne_of_gt ht]
      have hDiv' : HasDerivAt (fun u : ℝ => L / u) (L * (-1 / t ^ 2)) t := by
        have hEq : (fun u : ℝ => L / u) = (fun u : ℝ => L * u⁻¹) := by
          funext u; rw [div_eq_mul_inv]
        rw [hEq]; exact hDiv
      have hLog : HasDerivAt (fun u : ℝ => Real.log (L / u))
          ((L / t)⁻¹ * (L * (-1 / t ^ 2))) t :=
        (Real.hasDerivAt_log (div_ne_zero (ne_of_gt hL) (ne_of_gt ht))).comp t hDiv'
      convert hLog using 1
      field_simp [ne_of_gt hL, ne_of_gt ht]
    have hEv : deriv (poincareConformalFactor L) =ᶠ[nhds y] (fun t : ℝ => -1 / t) :=
      Filter.eventually_of_mem (Ioi_mem_nhds hy) fun t ht => (hFirst t ht).deriv
    have h2Base : HasDerivAt (fun t : ℝ => -1 / t) (1 / y ^ 2) y := by
      have hEq : (fun t : ℝ => -1 / t) = (fun t : ℝ => (-1 : ℝ) * t⁻¹) := by
        funext t; rw [div_eq_mul_inv]
      rw [hEq]
      have h0 := (hasDerivAt_inv (ne_of_gt hy)).const_mul (-1 : ℝ)
      convert h0 using 1
      field_simp [ne_of_gt hy]
    have h2 : HasDerivAt (deriv (poincareConformalFactor L)) (1 / y ^ 2) y :=
      h2Base.congr_of_eventuallyEq hEv
    have hKG : poincareGaussianCurvature L y = -1 / L ^ 2 := by
      unfold poincareGaussianCurvature
      rw [h2.deriv]
      field_simp [ne_of_gt hL, ne_of_gt hy]
    have hRic : poincareRicciScalar L y = -2 / L ^ 2 := by
      unfold poincareRicciScalar
      rw [hKG]
      ring
    exact ⟨hKG, hRic⟩
  have hRicNative : ∀ mPl y : ℝ, 0 < mPl → 0 < y →
      poincareRicciScalar (poincareRadiusL mPl) y = -4 / (3 * mPl ^ 2) := by
    intro mPl y hmPl hy
    have hLPos : 0 < poincareRadiusL mPl := by
      unfold poincareRadiusL
      have hs : 0 < Real.sqrt (3 / 2) := Real.sqrt_pos.mpr (by norm_num)
      positivity
    rw [(hCurv (poincareRadiusL mPl) y hLPos hy).2]
    unfold poincareRadiusL
    rw [mul_pow, hSq32]
    field_simp [ne_of_gt hmPl]
    ring
  have hFund : ∀ x y : ℝ, -(1 / 2 : ℝ) ≤ x → x ≤ 1 / 2 → 1 ≤ x ^ 2 + y ^ 2 → 0 < y →
      Real.sqrt 3 / 2 ≤ y ∧
      1 / y ≤ 2 / Real.sqrt 3 ∧
      (1 / y) ^ 2 ≤ 4 / 3 ∧
      ∀ mPl : ℝ, 0 < mPl → poincareRadiusL mPl / y ≤ Real.sqrt 2 * mPl := by
    intro x y hxLo hxHi hNorm hy
    have hxSq : x ^ 2 ≤ 1 / 4 := by nlinarith
    have hySq : 3 / 4 ≤ y ^ 2 := by linarith
    have hs3Pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
    have hs3Sq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hyGe : Real.sqrt 3 / 2 ≤ y := by
      have hSqLe : (Real.sqrt 3 / 2) ^ 2 ≤ y ^ 2 := by
        rw [div_pow, hs3Sq]; norm_num; linarith
      nlinarith [hs3Pos]
    have hInvLe : 1 / y ≤ 2 / Real.sqrt 3 := by
      rw [div_le_div_iff₀ hy hs3Pos]
      linarith
    have hInvSqLe : (1 / y) ^ 2 ≤ 4 / 3 := by
      rw [div_pow, one_pow, div_le_div_iff₀ (by positivity : (0 : ℝ) < y ^ 2) (by norm_num : (0 : ℝ) < 3)]
      linarith
    have hMaxStretch : ∀ mPl : ℝ, 0 < mPl → poincareRadiusL mPl / y ≤ Real.sqrt 2 * mPl := by
      intro mPl hmPl
      unfold poincareRadiusL
      have hs2Pos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
      have hs2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
      have hRatio : Real.sqrt (3 / 2) * (2 / Real.sqrt 3) = Real.sqrt 2 := by
        have hLHSNonneg : 0 ≤ Real.sqrt (3 / 2) * (2 / Real.sqrt 3) := by positivity
        have hSqEq : (Real.sqrt (3 / 2) * (2 / Real.sqrt 3)) ^ 2 = Real.sqrt 2 ^ 2 := by
          rw [mul_pow, div_pow, hSq32, hs3Sq, hs2Sq]
          norm_num
        nlinarith [hs2Pos]
      calc
        Real.sqrt (3 / 2) * mPl / y
            = (Real.sqrt (3 / 2) * mPl) * (1 / y) := by ring
        _ ≤ (Real.sqrt (3 / 2) * mPl) * (2 / Real.sqrt 3) := by
            apply mul_le_mul_of_nonneg_left hInvLe
            positivity
        _ = (Real.sqrt (3 / 2) * (2 / Real.sqrt 3)) * mPl := by ring
        _ = Real.sqrt 2 * mPl := by rw [hRatio]
    exact ⟨hyGe, hInvLe, hInvSqLe, hMaxStretch⟩
  have hInst : ∀ L y : ℝ, 0 < L → 0 < y → (2 * Real.pi * y) * (L / (2 * Real.pi * y)) = L := by
    intro L y _ hy
    have hPiPos : (0 : ℝ) < Real.pi := Real.pi_pos
    have hNe : 2 * Real.pi * y ≠ 0 := by positivity
    field_simp [hNe]
  exact ⟨hMetric, hCurv, hRicNative, hFund, hInst⟩

private theorem rapid_turn_native_and_tachyonic_nogo :
    (∀ mPl : ℝ, 0 < mPl →
      rapidTurnRadialEpsilon (poincareRadiusL mPl) mPl = 27 / 16 ∧
      1 < rapidTurnRadialEpsilon (poincareRadiusL mPl) mPl) ∧
    (∀ lambdaR L : ℝ, 0 < lambdaR → 0 < L →
      3 * lambdaR ^ 2 - rapidTurnExpOmegaSqRatio lambdaR L +
        rapidTurnExpEpsilon lambdaR L * (-2 / L ^ 2) = rapidTurnExpMEffSqRatio lambdaR L) ∧
    (∀ lambdaR L H : ℝ, 0 < lambdaR → 0 < L → 0 < H →
      adiabaticSoundSpeedSq
        (rapidTurnExpMEffSqRatio lambdaR L * H ^ 2)
        (rapidTurnExpOmegaSqRatio lambdaR L * H ^ 2) =
      rapidTurnExpSoundSpeedSq lambdaR L) ∧
    (∀ lambdaR L : ℝ, 0 < lambdaR → 0 < L → rapidTurnExpEpsilon lambdaR L < 1 →
      lambdaR * L < 2 / 3 ∧
      rapidTurnExpMEffSqRatio lambdaR L < 0 ∧
      rapidTurnExpSoundSpeedSq lambdaR L < -(1 / 2)) := by
  have hSq32 : Real.sqrt (3 / 2 : ℝ) ^ 2 = 3 / 2 := Real.sq_sqrt (by norm_num)
  have hNative : ∀ mPl : ℝ, 0 < mPl →
      rapidTurnRadialEpsilon (poincareRadiusL mPl) mPl = 27 / 16 ∧
      1 < rapidTurnRadialEpsilon (poincareRadiusL mPl) mPl := by
    intro mPl hmPl
    have hEq : rapidTurnRadialEpsilon (poincareRadiusL mPl) mPl = 27 / 16 := by
      unfold rapidTurnRadialEpsilon poincareRadiusL
      rw [mul_div_cancel_right₀ _ (ne_of_gt hmPl), hSq32]
      norm_num
    exact ⟨hEq, by linarith⟩
  have hMEffDeriv : ∀ lambdaR L : ℝ, 0 < lambdaR → 0 < L →
      3 * lambdaR ^ 2 - rapidTurnExpOmegaSqRatio lambdaR L +
        rapidTurnExpEpsilon lambdaR L * (-2 / L ^ 2) = rapidTurnExpMEffSqRatio lambdaR L := by
    intro lambdaR L _ hL
    unfold rapidTurnExpOmegaSqRatio rapidTurnExpEpsilon rapidTurnExpMEffSqRatio
    field_simp [ne_of_gt hL]
    ring
  have hCsDeriv : ∀ lambdaR L H : ℝ, 0 < lambdaR → 0 < L → 0 < H →
      adiabaticSoundSpeedSq
        (rapidTurnExpMEffSqRatio lambdaR L * H ^ 2)
        (rapidTurnExpOmegaSqRatio lambdaR L * H ^ 2) =
      rapidTurnExpSoundSpeedSq lambdaR L := by
    intro lambdaR L H hlam hL hH
    unfold adiabaticSoundSpeedSq rapidTurnExpMEffSqRatio rapidTurnExpOmegaSqRatio rapidTurnExpSoundSpeedSq
    have hDenPos : (0 : ℝ) < lambdaR * L + 2 := by positivity
    have hDenBig :
        (3 * lambdaR / L) * (lambdaR * L - 2) * H ^ 2 + 4 * ((3 * lambdaR / L) * H ^ 2) =
        (3 * lambdaR / L) * H ^ 2 * (lambdaR * L + 2) := by ring
    rw [hDenBig]
    have hFacNe : (3 * lambdaR / L) * H ^ 2 ≠ 0 := by positivity
    field_simp [hFacNe, ne_of_gt hDenPos, ne_of_gt hL]
  have hTach : ∀ lambdaR L : ℝ, 0 < lambdaR → 0 < L → rapidTurnExpEpsilon lambdaR L < 1 →
      lambdaR * L < 2 / 3 ∧
      rapidTurnExpMEffSqRatio lambdaR L < 0 ∧
      rapidTurnExpSoundSpeedSq lambdaR L < -(1 / 2) := by
    intro lambdaR L hlam hL hEps
    unfold rapidTurnExpEpsilon at hEps
    have hx : lambdaR * L < 2 / 3 := by linarith
    have hMEffNeg : rapidTurnExpMEffSqRatio lambdaR L < 0 := by
      unfold rapidTurnExpMEffSqRatio
      have hFac : (0 : ℝ) < 3 * lambdaR / L := by positivity
      have hNeg : lambdaR * L - 2 < 0 := by linarith
      nlinarith
    have hCsNeg : rapidTurnExpSoundSpeedSq lambdaR L < -(1 / 2) := by
      unfold rapidTurnExpSoundSpeedSq
      have hDenPos : (0 : ℝ) < lambdaR * L + 2 := by positivity
      rw [div_lt_iff₀ hDenPos]
      linarith
    exact ⟨hx, hMEffNeg, hCsNeg⟩
  exact ⟨hNative, hMEffDeriv, hCsDeriv, hTach⟩

private theorem steep_wall_stability_and_cc_floor_theorem :
    (∀ vFloor vWall kappa L r0 r : ℝ, 0 < vWall → 0 < kappa → 0 < L →
      deriv (steepWallPotential vFloor vWall kappa L r0) r =
        (kappa / L) * vWall * Real.exp (kappa * (r - r0) / L) ∧
      deriv (deriv (steepWallPotential vFloor vWall kappa L r0)) r =
        (kappa / L) ^ 2 * vWall * Real.exp (kappa * (r - r0) / L) ∧
      deriv (deriv (steepWallPotential vFloor vWall kappa L r0)) r /
        deriv (steepWallPotential vFloor vWall kappa L r0) r = kappa / L) ∧
    (∀ lamEff kappa L H : ℝ, 0 < lamEff → 0 < kappa → 0 < L → 0 < H →
      (kappa / L) * (3 * lamEff) - (3 * lamEff / L) + ((3 / 2) * lamEff * L) * (-2 / L ^ 2) =
        (3 * lamEff / L) * (kappa - 2) ∧
      adiabaticSoundSpeedSq
        (((3 * lamEff / L) * (kappa - 2)) * H ^ 2)
        ((3 * lamEff / L) * H ^ 2) =
        (kappa - 2) / (kappa + 2)) ∧
    ((∀ kappa : ℝ, 0 < kappa → (0 < (kappa - 2) / (kappa + 2) ↔ 2 < kappa)) ∧
     ((3 : ℝ) - 2) / ((3 : ℝ) + 2) = 1 / 5) ∧
    (∀ vFloor vWall kappa epsMax : ℝ,
      0 < vFloor → 0 < vWall → 2 < kappa → 0 < epsMax →
      steepWallEpsilon vFloor vWall kappa ≤ epsMax →
      1 - (2 * epsMax) / (3 * kappa) ≤ vFloor / (vFloor + vWall)) ∧
    (∀ vFloor vWall : ℝ, 0 < vFloor → 0 < vWall →
      steepWallEpsilon vFloor vWall 3 ≤ 1 / 20 →
      (89 : ℝ) / 90 ≤ vFloor / (vFloor + vWall) ∧
      (98 : ℝ) / 100 < vFloor / (vFloor + vWall)) := by
  have hDeriv : ∀ vFloor vWall kappa L r0 r : ℝ, 0 < vWall → 0 < kappa → 0 < L →
      deriv (steepWallPotential vFloor vWall kappa L r0) r =
        (kappa / L) * vWall * Real.exp (kappa * (r - r0) / L) ∧
      deriv (deriv (steepWallPotential vFloor vWall kappa L r0)) r =
        (kappa / L) ^ 2 * vWall * Real.exp (kappa * (r - r0) / L) ∧
      deriv (deriv (steepWallPotential vFloor vWall kappa L r0)) r /
        deriv (steepWallPotential vFloor vWall kappa L r0) r = kappa / L := by
    intro vFloor vWall kappa L r0 r hvW hK hL
    have hExpD : ∀ x : ℝ,
        HasDerivAt (fun t : ℝ => Real.exp (kappa * (t - r0) / L))
          ((kappa / L) * Real.exp (kappa * (x - r0) / L)) x := by
      intro x
      have hSub : HasDerivAt (fun t : ℝ => t - r0) 1 x := (hasDerivAt_id x).sub_const r0
      have hArg : HasDerivAt (fun t : ℝ => kappa * (t - r0) / L) (kappa / L) x := by
        have h1 := (hSub.const_mul kappa).div_const L
        convert h1 using 1; ring
      simpa [mul_comm] using hArg.exp
    have hD1Fun : deriv (steepWallPotential vFloor vWall kappa L r0) =
        fun x => (kappa / L) * vWall * Real.exp (kappa * (x - r0) / L) := by
      funext x
      unfold steepWallPotential
      have h0 := ((hExpD x).const_mul vWall).const_add vFloor
      rw [h0.deriv]
      ring
    have hD1At : deriv (steepWallPotential vFloor vWall kappa L r0) r =
        (kappa / L) * vWall * Real.exp (kappa * (r - r0) / L) := by
      rw [hD1Fun]
    have hD2At : deriv (deriv (steepWallPotential vFloor vWall kappa L r0)) r =
        (kappa / L) ^ 2 * vWall * Real.exp (kappa * (r - r0) / L) := by
      rw [hD1Fun]
      have h0 := (hExpD r).const_mul ((kappa / L) * vWall)
      rw [h0.deriv]
      ring
    have hRatio : deriv (deriv (steepWallPotential vFloor vWall kappa L r0)) r /
        deriv (steepWallPotential vFloor vWall kappa L r0) r = kappa / L := by
      rw [hD1At, hD2At]
      have hExpPos : 0 < Real.exp (kappa * (r - r0) / L) := Real.exp_pos _
      field_simp [ne_of_gt hK, ne_of_gt hL, ne_of_gt hvW, ne_of_gt hExpPos]
    exact ⟨hD1At, hD2At, hRatio⟩
  have hWallCs : ∀ lamEff kappa L H : ℝ, 0 < lamEff → 0 < kappa → 0 < L → 0 < H →
      (kappa / L) * (3 * lamEff) - (3 * lamEff / L) + ((3 / 2) * lamEff * L) * (-2 / L ^ 2) =
        (3 * lamEff / L) * (kappa - 2) ∧
      adiabaticSoundSpeedSq
        (((3 * lamEff / L) * (kappa - 2)) * H ^ 2)
        ((3 * lamEff / L) * H ^ 2) =
        (kappa - 2) / (kappa + 2) := by
    intro lamEff kappa L H hlam hK hL hH
    constructor
    · field_simp [ne_of_gt hL]; ring
    · unfold adiabaticSoundSpeedSq
      have hDen : ((3 * lamEff / L) * (kappa - 2)) * H ^ 2 + 4 * ((3 * lamEff / L) * H ^ 2) =
          (3 * lamEff / L) * H ^ 2 * (kappa + 2) := by ring
      rw [hDen]
      have hFacNe : (3 * lamEff / L) * H ^ 2 ≠ 0 := by positivity
      have hKp2 : kappa + 2 ≠ 0 := by linarith
      field_simp [hFacNe, hKp2, ne_of_gt hL]
  have hKappaSign : (∀ kappa : ℝ, 0 < kappa → (0 < (kappa - 2) / (kappa + 2) ↔ 2 < kappa)) ∧
      ((3 : ℝ) - 2) / ((3 : ℝ) + 2) = 1 / 5 := by
    refine ⟨?_, by norm_num⟩
    intro kappa hK
    have hDenPos : (0 : ℝ) < kappa + 2 := by linarith
    rw [lt_div_iff₀ hDenPos]
    constructor <;> intro h <;> linarith
  have hFloor : ∀ vFloor vWall kappa epsMax : ℝ,
      0 < vFloor → 0 < vWall → 2 < kappa → 0 < epsMax →
      steepWallEpsilon vFloor vWall kappa ≤ epsMax →
      1 - (2 * epsMax) / (3 * kappa) ≤ vFloor / (vFloor + vWall) := by
    intro vFloor vWall kappa epsMax hvF hvW hK _ hEps
    have hSumPos : (0 : ℝ) < vFloor + vWall := by linarith
    have hGamEq : (vWall / vFloor) / (1 + vWall / vFloor) = 1 - vFloor / (vFloor + vWall) := by
      have hOnePlus : 1 + vWall / vFloor = (vFloor + vWall) / vFloor := by
        field_simp [ne_of_gt hvF]
      rw [hOnePlus]
      field_simp [ne_of_gt hvF, ne_of_gt hSumPos]
      ring
    unfold steepWallEpsilon at hEps
    rw [hGamEq] at hEps
    have h3KPos : (0 : ℝ) < 3 * kappa := by linarith
    have hSubLe : 1 - vFloor / (vFloor + vWall) ≤ (2 * epsMax) / (3 * kappa) := by
      rw [le_div_iff₀ h3KPos]
      linarith
    linarith
  have hInst : ∀ vFloor vWall : ℝ, 0 < vFloor → 0 < vWall →
      steepWallEpsilon vFloor vWall 3 ≤ 1 / 20 →
      (89 : ℝ) / 90 ≤ vFloor / (vFloor + vWall) ∧
      (98 : ℝ) / 100 < vFloor / (vFloor + vWall) := by
    intro vFloor vWall hvF hvW hEps
    have h1 := hFloor vFloor vWall 3 (1 / 20) hvF hvW (by norm_num) (by norm_num) hEps
    have hEval : (1 : ℝ) - (2 * (1 / 20)) / (3 * 3) = 89 / 90 := by norm_num
    rw [hEval] at h1
    exact ⟨h1, by linarith⟩
  exact ⟨hDeriv, hWallCs, hKappaSign, hFloor, hInst⟩

/--
Scope: Formalizes the exact Poincaré `ℍ²` geometry, `SL(2, ℤ)` fundamental-domain stretching ceiling,
and rapid-turn dark-energy no-go theorems:
1. Derives `∂K / ∂y = -3 / y` and `∂²K / ∂y² = 3 / y²` for `K(y) = -3 log(2 y)` (`y > 0`) using
   Mathlib `HasDerivAt`, linking to canonical kinetic coefficient `L² / y²` with `L = √(3 / 2) M_Pl`,
   derives constant negative Gaussian curvature `K_G = -1 / L²` and Ricci scalar
   `R_field = -2 / L² = -4 / (3 M_Pl²)` via `HasDerivAt` on the conformal factor `σ = log(L / y)`,
   proves the `SL(2, ℤ)` fundamental-domain stretching ceiling `y ≥ √3 / 2`, `1 / y ≤ 2 / √3`,
   `(1 / y)² ≤ 4 / 3`, `L / y ≤ √2 M_Pl`, and proves the exact `y`-independent holomorphic instanton
   product `(2 π y)(L / (2 π y)) = L`.
2. Proves the native-`L` rapid-turn obstruction `ε_r = (9 / 8) (L / M_Pl)² = 27 / 16 > 1`.
3. Derives `m_eff² / H² = (3 λ_r / L)(λ_r L - 2)` from `V_NN / H² - Ω_turn² / H² + ε_RT R_field`
   and `c_s² = m_eff² / (m_eff² + 4 Ω_turn²) = (λ_r L - 2) / (λ_r L + 2)`, and proves the universal
   single-exponential rapid-turn tachyonic no-go: for ALL `λ_r > 0, L > 0`,
   `ε_RT = (3 / 2) λ_r L < 1 → λ_r L < 2 / 3 ∧ m_eff² / H² < 0 ∧ c_s² < -1 / 2`.
4. Derives via `HasDerivAt` that monotonic steep-wall `V(r) = V_floor + V_wall exp(κ (r - r₀) / L)`
   satisfies `V'' / V' = κ / L`, `c_s² = (κ - 2) / (κ + 2)` (`c_s² > 0 ↔ κ > 2`, `c_s² = 1 / 5` at
   `κ = 3`), and forces `V_floor / (V_floor + V_wall) ≥ 1 - 2 ε_max / (3 κ)` whenever `ε_RT ≤ ε_max`
   (yielding `V_floor / (V_floor + V_wall) ≥ 89 / 90 > 98 / 100` at `κ = 3, ε_max = 1 / 20`).

Does not prove: Coupled two-field adaptive RK4 cosmological trajectories from `z = 10,000` to `z = 0`,
Hubble-friction kination wipeout time evolution, or non-perturbative Swampland Distance Conjecture
tower masses.
-/
theorem thm_bteh_poincare_h2_fundamental_domain_and_rapid_turn_tachyonic_nogo :
    -- (1) Exact Poincare H^2 calculus metric, constant curvature, SL(2, Z) ceiling, and instanton identity
    ((∀ y : ℝ, 0 < y →
        HasDerivAt kahlerPoincare (-3 / y) y ∧
        deriv kahlerPoincare y = -3 / y ∧
        HasDerivAt (deriv kahlerPoincare) (3 / y ^ 2) y ∧
        deriv (deriv kahlerPoincare) y = 3 / y ^ 2) ∧
     (∀ mPl y : ℝ, 0 < y → poincareMetricCoeff mPl y = (poincareRadiusL mPl) ^ 2 / y ^ 2) ∧
     (∀ L y : ℝ, 0 < L → 0 < y →
        poincareGaussianCurvature L y = -1 / L ^ 2 ∧
        poincareRicciScalar L y = -2 / L ^ 2) ∧
     (∀ mPl y : ℝ, 0 < mPl → 0 < y →
        poincareRicciScalar (poincareRadiusL mPl) y = -4 / (3 * mPl ^ 2)) ∧
     (∀ x y : ℝ, -(1 / 2 : ℝ) ≤ x → x ≤ 1 / 2 → 1 ≤ x ^ 2 + y ^ 2 → 0 < y →
        Real.sqrt 3 / 2 ≤ y ∧
        1 / y ≤ 2 / Real.sqrt 3 ∧
        (1 / y) ^ 2 ≤ 4 / 3 ∧
        ∀ mPl : ℝ, 0 < mPl → poincareRadiusL mPl / y ≤ Real.sqrt 2 * mPl) ∧
     (∀ L y : ℝ, 0 < L → 0 < y → (2 * Real.pi * y) * (L / (2 * Real.pi * y)) = L)) ∧
    -- (2) Native-L rapid-turn slow-roll obstruction (27/16 > 1)
    (∀ mPl : ℝ, 0 < mPl →
      rapidTurnRadialEpsilon (poincareRadiusL mPl) mPl = 27 / 16 ∧
      1 < rapidTurnRadialEpsilon (poincareRadiusL mPl) mPl) ∧
    -- (3) Exact single-exponential H^2 rapid-turn tachyonic sound-speed no-go (derived c_s^2 < -1/2)
    ((∀ lambdaR L : ℝ, 0 < lambdaR → 0 < L →
        3 * lambdaR ^ 2 - rapidTurnExpOmegaSqRatio lambdaR L +
          rapidTurnExpEpsilon lambdaR L * (-2 / L ^ 2) = rapidTurnExpMEffSqRatio lambdaR L) ∧
     (∀ lambdaR L H : ℝ, 0 < lambdaR → 0 < L → 0 < H →
        adiabaticSoundSpeedSq
          (rapidTurnExpMEffSqRatio lambdaR L * H ^ 2)
          (rapidTurnExpOmegaSqRatio lambdaR L * H ^ 2) =
        rapidTurnExpSoundSpeedSq lambdaR L) ∧
     (∀ lambdaR L : ℝ, 0 < lambdaR → 0 < L → rapidTurnExpEpsilon lambdaR L < 1 →
        lambdaR * L < 2 / 3 ∧
        rapidTurnExpMEffSqRatio lambdaR L < 0 ∧
        rapidTurnExpSoundSpeedSq lambdaR L < -(1 / 2))) ∧
    -- (4) Exact monotonic steep-wall stability vs CC-floor no-free-lunch theorem
    ((∀ vFloor vWall kappa L r0 r : ℝ, 0 < vWall → 0 < kappa → 0 < L →
        deriv (steepWallPotential vFloor vWall kappa L r0) r =
          (kappa / L) * vWall * Real.exp (kappa * (r - r0) / L) ∧
        deriv (deriv (steepWallPotential vFloor vWall kappa L r0)) r =
          (kappa / L) ^ 2 * vWall * Real.exp (kappa * (r - r0) / L) ∧
        deriv (deriv (steepWallPotential vFloor vWall kappa L r0)) r /
          deriv (steepWallPotential vFloor vWall kappa L r0) r = kappa / L) ∧
     (∀ lamEff kappa L H : ℝ, 0 < lamEff → 0 < kappa → 0 < L → 0 < H →
        (kappa / L) * (3 * lamEff) - (3 * lamEff / L) + ((3 / 2) * lamEff * L) * (-2 / L ^ 2) =
          (3 * lamEff / L) * (kappa - 2) ∧
        adiabaticSoundSpeedSq
          (((3 * lamEff / L) * (kappa - 2)) * H ^ 2)
          ((3 * lamEff / L) * H ^ 2) =
          (kappa - 2) / (kappa + 2)) ∧
     ((∀ kappa : ℝ, 0 < kappa → (0 < (kappa - 2) / (kappa + 2) ↔ 2 < kappa)) ∧
      ((3 : ℝ) - 2) / ((3 : ℝ) + 2) = 1 / 5) ∧
     (∀ vFloor vWall kappa epsMax : ℝ,
        0 < vFloor → 0 < vWall → 2 < kappa → 0 < epsMax →
        steepWallEpsilon vFloor vWall kappa ≤ epsMax →
        1 - (2 * epsMax) / (3 * kappa) ≤ vFloor / (vFloor + vWall)) ∧
     (∀ vFloor vWall : ℝ, 0 < vFloor → 0 < vWall →
        steepWallEpsilon vFloor vWall 3 ≤ 1 / 20 →
        (89 : ℝ) / 90 ≤ vFloor / (vFloor + vWall) ∧
        (98 : ℝ) / 100 < vFloor / (vFloor + vWall))) := by
  have hP := poincare_metric_curvature_and_fund_dom
  have hRT := rapid_turn_native_and_tachyonic_nogo
  have hSW := steep_wall_stability_and_cc_floor_theorem
  exact ⟨⟨fun y hy => kahlerPoincare_first_and_second_deriv y hy,
      hP.1, hP.2.1, hP.2.2.1, hP.2.2.2.1, hP.2.2.2.2⟩,
    hRT.1,
    ⟨hRT.2.1, hRT.2.2.1, hRT.2.2.2⟩,
    hSW⟩

/-! ## Section 3: Exact `N`-Flation Convex-Hull WGC Cancellation Versus `{3, 3, 3, 4, 3}` Warped Golden-Ratio Clockwork -/

/-- The `ℓ₁` norm `∑ i, |x i|` on `ℝ^n`. -/
def l1Norm {n : ℕ} (x : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, |x i|

/-- The squared Euclidean `ℓ₂` norm `∑ i, (x i)²` on `ℝ^n`. -/
def l2NormSq {n : ℕ} (x : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, (x i) ^ 2

/-- Unit diagonal vector `x_diag(i) = 1 / √n` in `ℝ^n`. -/
def diagUnitVec (n : ℕ) : Fin n → ℝ :=
  fun _ => 1 / Real.sqrt (n : ℝ)

/-- Euclidean inradius `R_CH(n) = 1 / √n` of the `n`-dimensional cross-polytope (`ℓ₁` unit ball). -/
def nflationInradius (n : ℕ) : ℝ :=
  1 / Real.sqrt (n : ℝ)

/-- Assisted diagonal decay constant `f_eff = √n · f_UV` of `n` identical axions. -/
def nflationEffectiveDecay (n : ℕ) (fUv : ℝ) : ℝ :=
  Real.sqrt (n : ℝ) * fUv

/-- Quantum-gravity species scale `Λ_sp(M_Pl, n) = M_Pl / √n` for `n` light fields. -/
def speciesScale (mPl : ℝ) (n : ℕ) : ℝ :=
  mPl / Real.sqrt (n : ℝ)

/-- Exact Kaplan-Rattazzi clockwork zero-mode normalization prefactor
    `N₀(q, Δ) = √((q² - q^{-2 Δ}) / (q² - 1))`. -/
def clockworkKaplanRattazziPrefactor (q : ℝ) (steps : ℕ) : ℝ :=
  Real.sqrt ((q ^ 2 - q ^ (-(2 * (steps : ℤ)))) / (q ^ 2 - 1))

/-- Exponential-over-convex-hull net clockwork enhancement `q^{Δ} / √K` for a `K`-site chain. -/
def clockworkConvexHullNetFactor (q : ℝ) (steps K : ℕ) : ℝ :=
  q ^ steps / Real.sqrt (K : ℝ)

private theorem cauchy_schwarz_l1_l2 (n : ℕ) (x : Fin n → ℝ) :
    (l1Norm x) ^ 2 ≤ (n : ℝ) * l2NormSq x := by
  have hNonneg : (0 : ℝ) ≤ ∑ i : Fin n, ∑ j : Fin n, (|x i| - |x j|) ^ 2 :=
    Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ => sq_nonneg _
  have hExpand :
      (∑ i : Fin n, ∑ j : Fin n, (|x i| - |x j|) ^ 2) =
      2 * ((n : ℝ) * l2NormSq x - (l1Norm x) ^ 2) := by
    have hTerm : ∀ i j : Fin n,
        (|x i| - |x j|) ^ 2 = (x i) ^ 2 - 2 * |x i| * |x j| + (x j) ^ 2 := by
      intro i j
      have h1 : |x i| ^ 2 = (x i) ^ 2 := sq_abs (x i)
      have h2 : |x j| ^ 2 = (x j) ^ 2 := sq_abs (x j)
      nlinarith
    simp_rw [hTerm, Finset.sum_add_distrib, Finset.sum_sub_distrib]
    have hA : (∑ i : Fin n, ∑ _j : Fin n, (x i) ^ 2) = (n : ℝ) * l2NormSq x := by
      unfold l2NormSq
      simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      rw [← Finset.mul_sum]
    have hC : (∑ _i : Fin n, ∑ j : Fin n, (x j) ^ 2) = (n : ℝ) * l2NormSq x := by
      unfold l2NormSq
      simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    have hB : (∑ i : Fin n, ∑ j : Fin n, 2 * |x i| * |x j|) = 2 * (l1Norm x) ^ 2 := by
      unfold l1Norm
      have h1 : ∀ i : Fin n,
          (∑ j : Fin n, 2 * |x i| * |x j|) = 2 * |x i| * (∑ j : Fin n, |x j|) := by
        intro i; rw [Finset.mul_sum]
      simp_rw [h1, ← Finset.sum_mul, ← Finset.mul_sum]
      ring
    rw [hA, hB, hC]
    ring
  linarith

private theorem cross_polytope_inradius_and_tightness (n : ℕ) (hn : 0 < n) :
    (∀ x : Fin n → ℝ, l2NormSq x ≤ 1 / (n : ℝ) → l1Norm x ≤ 1) ∧
    l2NormSq (diagUnitVec n) = 1 ∧
    l1Norm (diagUnitVec n) = Real.sqrt (n : ℝ) ∧
    (∀ R : ℝ, 1 / Real.sqrt (n : ℝ) < R →
      l2NormSq (fun i => R * diagUnitVec n i) = R ^ 2 ∧
      1 < l1Norm (fun i => R * diagUnitVec n i)) := by
  have hnPos : (0 : ℝ) < (n : ℝ) := by exact_mod_cast hn
  have hSqrtPos : (0 : ℝ) < Real.sqrt (n : ℝ) := Real.sqrt_pos.mpr hnPos
  have hSqrtSq : Real.sqrt (n : ℝ) ^ 2 = (n : ℝ) := Real.sq_sqrt (le_of_lt hnPos)
  have hContain : ∀ x : Fin n → ℝ, l2NormSq x ≤ 1 / (n : ℝ) → l1Norm x ≤ 1 := by
    intro x hx
    have hCS := cauchy_schwarz_l1_l2 n x
    have hMul : (n : ℝ) * l2NormSq x ≤ (n : ℝ) * (1 / (n : ℝ)) :=
      mul_le_mul_of_nonneg_left hx (le_of_lt hnPos)
    have hProd1 : (n : ℝ) * (1 / (n : ℝ)) = 1 := by field_simp [ne_of_gt hnPos]
    have hSqLe : (l1Norm x) ^ 2 ≤ 1 := by linarith
    have hNonneg : 0 ≤ l1Norm x := Finset.sum_nonneg fun i _ => abs_nonneg _
    nlinarith
  have hDiagL2 : l2NormSq (diagUnitVec n) = 1 := by
    unfold l2NormSq diagUnitVec
    simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, div_pow, one_pow,
      hSqrtSq]
    field_simp [ne_of_gt hnPos]
  have hDiagL1 : l1Norm (diagUnitVec n) = Real.sqrt (n : ℝ) := by
    unfold l1Norm diagUnitVec
    have hAbs : |1 / Real.sqrt (n : ℝ)| = 1 / Real.sqrt (n : ℝ) := abs_of_pos (by positivity)
    simp only [hAbs, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    field_simp [ne_of_gt hSqrtPos]
    exact hSqrtSq.symm
  have hEscape : ∀ R : ℝ, 1 / Real.sqrt (n : ℝ) < R →
      l2NormSq (fun i => R * diagUnitVec n i) = R ^ 2 ∧
      1 < l1Norm (fun i => R * diagUnitVec n i) := by
    intro R hR
    have hRPos : 0 < R := by
      have hInvPos : (0 : ℝ) < 1 / Real.sqrt (n : ℝ) := by positivity
      linarith
    have hL2 : l2NormSq (fun i => R * diagUnitVec n i) = R ^ 2 := by
      unfold l2NormSq
      have hTerm : ∀ i : Fin n, (R * diagUnitVec n i) ^ 2 = R ^ 2 * (diagUnitVec n i) ^ 2 := by
        intro i; ring
      simp_rw [hTerm, ← Finset.mul_sum]
      change R ^ 2 * l2NormSq (diagUnitVec n) = R ^ 2
      rw [hDiagL2, mul_one]
    have hL1 : 1 < l1Norm (fun i => R * diagUnitVec n i) := by
      unfold l1Norm
      have hTerm : ∀ i : Fin n, |R * diagUnitVec n i| = R * |diagUnitVec n i| := by
        intro i; rw [abs_mul, abs_of_pos hRPos]
      simp_rw [hTerm, ← Finset.mul_sum]
      change 1 < R * l1Norm (diagUnitVec n)
      rw [hDiagL1]
      have hMul := mul_lt_mul_of_pos_right hR hSqrtPos
      have hOne : (1 / Real.sqrt (n : ℝ)) * Real.sqrt (n : ℝ) = 1 := by
        field_simp [ne_of_gt hSqrtPos]
      linarith
    exact ⟨hL2, hL1⟩
  exact ⟨hContain, hDiagL2, hDiagL1, hEscape⟩

private theorem nflation_wgc_cancellation_and_clockwork_separation :
    (∀ (n : ℕ), 0 < n → ∀ fWgc fUv : ℝ, 0 < fWgc → 0 < fUv →
      Real.sqrt (n : ℝ) * nflationInradius n = 1 ∧
      (nflationInradius n * (fWgc / fUv) ≥ 1 → nflationEffectiveDecay n fUv ≤ fWgc) ∧
      (nflationEffectiveDecay n fUv = fWgc ↔ fUv = fWgc / Real.sqrt (n : ℝ))) ∧
    (speciesScale uvPlanckAnchorGeV 104937 < 76 * (10 : ℝ) ^ 14 ∧
     9 * (10 : ℝ) ^ 17 < speciesScale uvPlanckAnchorGeV 7) ∧
    (goldenWarpQ ^ (6 : ℕ) = Real.goldenRatio ^ (12 : ℕ) ∧
     Real.goldenRatio ^ (12 : ℕ) = 144 * Real.goldenRatio + 89 ∧
     321 < Real.goldenRatio ^ (12 : ℕ) ∧
     Real.goldenRatio ^ (12 : ℕ) < 322 ∧
     121 < clockworkConvexHullNetFactor goldenWarpQ 6 7 ∧
     100 < clockworkConvexHullNetFactor goldenWarpQ 6 7 ∧
     1 < clockworkKaplanRattazziPrefactor goldenWarpQ 6 ∧
     130 < clockworkKaplanRattazziPrefactor goldenWarpQ 6 * clockworkConvexHullNetFactor goldenWarpQ 6 7 ∧
     120 < clockworkKaplanRattazziPrefactor goldenWarpQ 6 * clockworkConvexHullNetFactor goldenWarpQ 6 7) := by
  have hCancel : ∀ (n : ℕ), 0 < n → ∀ fWgc fUv : ℝ, 0 < fWgc → 0 < fUv →
      Real.sqrt (n : ℝ) * nflationInradius n = 1 ∧
      (nflationInradius n * (fWgc / fUv) ≥ 1 → nflationEffectiveDecay n fUv ≤ fWgc) ∧
      (nflationEffectiveDecay n fUv = fWgc ↔ fUv = fWgc / Real.sqrt (n : ℝ)) := by
    intro n hn fWgc fUv _ hfUv
    have hnPos : (0 : ℝ) < (n : ℝ) := by exact_mod_cast hn
    have hSqrtPos : (0 : ℝ) < Real.sqrt (n : ℝ) := Real.sqrt_pos.mpr hnPos
    have hProd : Real.sqrt (n : ℝ) * nflationInradius n = 1 := by
      unfold nflationInradius
      field_simp [ne_of_gt hSqrtPos]
    have hBound : nflationInradius n * (fWgc / fUv) ≥ 1 → nflationEffectiveDecay n fUv ≤ fWgc := by
      intro hCH
      unfold nflationInradius at hCH
      unfold nflationEffectiveDecay
      have hMul : (1 / Real.sqrt (n : ℝ)) * (fWgc / fUv) = fWgc / (Real.sqrt (n : ℝ) * fUv) := by
        ring
      rw [hMul] at hCH
      have hDenPos : 0 < Real.sqrt (n : ℝ) * fUv := by positivity
      exact (one_le_div hDenPos).mp hCH
    have hEqIff : nflationEffectiveDecay n fUv = fWgc ↔ fUv = fWgc / Real.sqrt (n : ℝ) := by
      unfold nflationEffectiveDecay
      constructor
      · intro h
        rw [eq_div_iff (ne_of_gt hSqrtPos)]
        linarith
      · intro h
        rw [h]
        field_simp [ne_of_gt hSqrtPos]
    exact ⟨hProd, hBound, hEqIff⟩
  have hSpecies :
      speciesScale uvPlanckAnchorGeV 104937 < 76 * (10 : ℝ) ^ 14 ∧
      9 * (10 : ℝ) ^ 17 < speciesScale uvPlanckAnchorGeV 7 := by
    unfold speciesScale uvPlanckAnchorGeV
    rw [show ((104937 : ℕ) : ℝ) = 104937 by norm_num, show ((7 : ℕ) : ℝ) = 7 by norm_num]
    have hsBigPos : (0 : ℝ) < Real.sqrt (104937 : ℝ) := Real.sqrt_pos.mpr (by norm_num)
    have hsBigLo : (323 : ℝ) < Real.sqrt (104937 : ℝ) := by
      rw [Real.lt_sqrt (by norm_num)]; norm_num
    have hs7Pos : (0 : ℝ) < Real.sqrt (7 : ℝ) := Real.sqrt_pos.mpr (by norm_num)
    have hs7Hi : Real.sqrt (7 : ℝ) < (265 : ℝ) / 100 := by
      rw [Real.sqrt_lt' (by norm_num)]; norm_num
    constructor
    · rw [div_lt_iff₀ hsBigPos]; nlinarith
    · rw [lt_div_iff₀ hs7Pos]; nlinarith
  have hP := golden_ratio_exact_powers
  have hPhiB := goldenRatio_certified_bounds
  have hQ6Eq : goldenWarpQ ^ (6 : ℕ) = Real.goldenRatio ^ (12 : ℕ) := by
    unfold goldenWarpQ; ring
  have hPhi12Lo : (321 : ℝ) < Real.goldenRatio ^ (12 : ℕ) := by
    rw [hP.2.1]; linarith [hPhiB.1]
  have hPhi12Hi : Real.goldenRatio ^ (12 : ℕ) < (322 : ℝ) := by
    rw [hP.2.1]; linarith [hPhiB.2]
  have hs7Pos : (0 : ℝ) < Real.sqrt (7 : ℝ) := Real.sqrt_pos.mpr (by norm_num)
  have hs7Sq : Real.sqrt (7 : ℝ) ^ 2 = 7 := Real.sq_sqrt (by norm_num)
  have hNet121 : 121 < clockworkConvexHullNetFactor goldenWarpQ 6 7 := by
    unfold clockworkConvexHullNetFactor
    rw [show ((7 : ℕ) : ℝ) = 7 by norm_num, hQ6Eq, lt_div_iff₀ hs7Pos]
    have hSq : (121 * Real.sqrt 7) ^ 2 < 321 ^ 2 := by
      rw [mul_pow, hs7Sq]; norm_num
    nlinarith [hPhi12Lo, hs7Pos]
  have hNet100 : 100 < clockworkConvexHullNetFactor goldenWarpQ 6 7 := by linarith
  -- Kaplan-Rattazzi prefactor N_0(q, 6) = sqrt((q^2 - q^{-12}) / (q^2 - 1)) > 108/100 > 1
  have hQ2Eq : goldenWarpQ ^ 2 = 3 * Real.goldenRatio + 2 := by
    unfold goldenWarpQ
    calc
      (Real.goldenRatio ^ 2) ^ 2 = Real.goldenRatio ^ 4 := by ring
      _ = (Real.goldenRatio ^ 2) ^ 2 := by ring
      _ = (Real.goldenRatio + 1) ^ 2 := by rw [Real.goldenRatio_sq]
      _ = Real.goldenRatio ^ 2 + 2 * Real.goldenRatio + 1 := by ring
      _ = (Real.goldenRatio + 1) + 2 * Real.goldenRatio + 1 := by rw [Real.goldenRatio_sq]
      _ = 3 * Real.goldenRatio + 2 := by ring
  have hQ2Lo : (685 : ℝ) / 100 < goldenWarpQ ^ 2 := by rw [hQ2Eq]; linarith [hPhiB.1]
  have hQ2Hi : goldenWarpQ ^ 2 < (686 : ℝ) / 100 := by rw [hQ2Eq]; linarith [hPhiB.2]
  have hQNeg12 : goldenWarpQ ^ (-(2 * (6 : ℤ))) < (1 : ℝ) / 10000 := by
    have hEq : goldenWarpQ ^ (-(2 * (6 : ℤ))) = ((Real.goldenRatio ^ (12 : ℕ)) ^ 2)⁻¹ := by
      rw [show -(2 * (6 : ℤ)) = -((12 : ℕ) : ℤ) by norm_num, zpow_neg, zpow_natCast]
      congr 1
      unfold goldenWarpQ
      ring
    rw [hEq, inv_eq_one_div, div_lt_iff₀ (by positivity : (0 : ℝ) < (Real.goldenRatio ^ (12 : ℕ)) ^ 2)]
    nlinarith [hPhi12Lo]
  have hN0Lo : (108 : ℝ) / 100 < clockworkKaplanRattazziPrefactor goldenWarpQ 6 := by
    unfold clockworkKaplanRattazziPrefactor
    rw [Real.lt_sqrt (by norm_num)]
    have hDenPos : (0 : ℝ) < goldenWarpQ ^ 2 - 1 := by linarith
    rw [lt_div_iff₀ hDenPos]
    nlinarith [hQ2Lo, hQ2Hi, hQNeg12]
  have hN0Gt1 : 1 < clockworkKaplanRattazziPrefactor goldenWarpQ 6 := by linarith
  have hFull130 : 130 < clockworkKaplanRattazziPrefactor goldenWarpQ 6 *
      clockworkConvexHullNetFactor goldenWarpQ 6 7 := by
    nlinarith [hN0Lo, hNet121]
  have hFull120 : 120 < clockworkKaplanRattazziPrefactor goldenWarpQ 6 *
      clockworkConvexHullNetFactor goldenWarpQ 6 7 := by linarith
  exact ⟨hCancel, hSpecies,
    ⟨hQ6Eq, hP.2.1, hPhi12Lo, hPhi12Hi, hNet121, hNet100, hN0Gt1, hFull130, hFull120⟩⟩

/--
Scope: Formalizes the exact `N`-dimensional cross-polytope (`ℓ₁` unit ball) inradius, universal
`N`-flation Convex-Hull WGC cancellation, and sharp separation against `{3, 3, 3, 4, 3}` Warped
Golden-Ratio Clockwork:
1. Proves for ALL `n : ℕ` (`0 < n`) the exact Cauchy-Schwarz inequality `(∑ |x_i|)² ≤ n ∑ x_i²`,
   containment of the Euclidean ball of radius `1 / √n` inside the `ℓ₁` unit ball (`l2NormSq x ≤ 1 / n → l1Norm x ≤ 1`),
   and tightness via the unit diagonal witness `x_diag(i) = 1 / √n` (`l2NormSq = 1`, `l1Norm = √n`,
   so every Euclidean sphere of radius `R > 1 / √n` strictly escapes the `ℓ₁` unit ball).
2. Proves the exact universal `N`-flation Convex-Hull WGC cancellation theorem for ALL `n ≥ 1`,
   `f_WGC > 0`, `f_UV > 0`: requiring `(1 / √n)(f_WGC / f_UV) ≥ 1` forces `f_eff = √n f_UV ≤ f_WGC`
   (with equality iff `f_UV = f_WGC / √n`), granting zero net enhancement over `f_WGC` for every `N ≥ 1`,
   alongside species-scale collapse at `N = 104,937` (`< 7.6 × 10¹⁵ GeV`) versus `K = 7` (`> 9 × 10¹⁷ GeV`).
3. Proves sharp separation for `{3, 3, 3, 4, 3}` Warped Golden-Ratio Clockwork (`K = 7, ΔD = 6, q = φ²`):
   `q⁶ = φ¹² = 144 φ + 89 ∈ (321, 322)`, net convex-hull ratio `φ¹² / √7 > 121 > 100`, and with
   Kaplan-Rattazzi prefactor `N₀ > 1`, `N₀ φ¹² / √7 > 130 > 120` versus `≤ 1` for `N`-flation.

Does not prove: Satisfaction of the Strong Single-Dominant-Instanton Weak Gravity Conjecture by
warped golden-ratio clockwork, or dynamical cosmological evolution of multi-axion potentials.
-/
theorem thm_bteh_nflation_convex_hull_wgc_cancellation_vs_warped_clockwork :
    -- (1) Exact N-dimensional cross-polytope Euclidean inradius 1 / sqrt(n) and tightness witness
    ((∀ (n : ℕ) (x : Fin n → ℝ), (l1Norm x) ^ 2 ≤ (n : ℝ) * l2NormSq x) ∧
     (∀ (n : ℕ), 0 < n →
        (∀ x : Fin n → ℝ, l2NormSq x ≤ 1 / (n : ℝ) → l1Norm x ≤ 1) ∧
        l2NormSq (diagUnitVec n) = 1 ∧
        l1Norm (diagUnitVec n) = Real.sqrt (n : ℝ) ∧
        (∀ R : ℝ, 1 / Real.sqrt (n : ℝ) < R →
          l2NormSq (fun i => R * diagUnitVec n i) = R ^ 2 ∧
          1 < l1Norm (fun i => R * diagUnitVec n i)))) ∧
    -- (2) Exact universal N-flation Convex-Hull WGC cancellation for all n >= 1 and species-scale contrast
    ((∀ (n : ℕ), 0 < n → ∀ fWgc fUv : ℝ, 0 < fWgc → 0 < fUv →
        Real.sqrt (n : ℝ) * nflationInradius n = 1 ∧
        (nflationInradius n * (fWgc / fUv) ≥ 1 → nflationEffectiveDecay n fUv ≤ fWgc) ∧
        (nflationEffectiveDecay n fUv = fWgc ↔ fUv = fWgc / Real.sqrt (n : ℝ))) ∧
     (speciesScale uvPlanckAnchorGeV 104937 < 76 * (10 : ℝ) ^ 14 ∧
      9 * (10 : ℝ) ^ 17 < speciesScale uvPlanckAnchorGeV 7)) ∧
    -- (3) Sharp separation vs {3, 3, 3, 4, 3} Warped Golden-Ratio Clockwork (K = 7, Delta_D = 6, q = phi^2)
    (goldenWarpQ ^ (6 : ℕ) = Real.goldenRatio ^ (12 : ℕ) ∧
     Real.goldenRatio ^ (12 : ℕ) = 144 * Real.goldenRatio + 89 ∧
     321 < Real.goldenRatio ^ (12 : ℕ) ∧
     Real.goldenRatio ^ (12 : ℕ) < 322 ∧
     121 < clockworkConvexHullNetFactor goldenWarpQ 6 7 ∧
     100 < clockworkConvexHullNetFactor goldenWarpQ 6 7 ∧
     1 < clockworkKaplanRattazziPrefactor goldenWarpQ 6 ∧
     130 < clockworkKaplanRattazziPrefactor goldenWarpQ 6 * clockworkConvexHullNetFactor goldenWarpQ 6 7 ∧
     120 < clockworkKaplanRattazziPrefactor goldenWarpQ 6 * clockworkConvexHullNetFactor goldenWarpQ 6 7) := by
  have hSep := nflation_wgc_cancellation_and_clockwork_separation
  exact ⟨⟨cauchy_schwarz_l1_l2, fun n hn => cross_polytope_inradius_and_tightness n hn⟩,
    ⟨hSep.1, hSep.2.1⟩,
    hSep.2.2⟩

end BranchedThroatEWHierarchyAndHyperbolicFieldWGCNoGo
end Vibe

end
end
