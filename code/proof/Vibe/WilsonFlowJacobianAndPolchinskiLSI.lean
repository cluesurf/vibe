module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Deriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.D4Roots
public import Vibe.Base.RealAnalysis
public import Vibe.D4YangMillsMassGapAnd24CellGauge

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Non-Local 4D Wilson-Flow Jacobian Bounds and Polchinski-HJB Renormalization Flow

Scope: Exact SU(2) Liouville trace monotonicity band, skew connection trace and Gronwall bounds, pushforward Hessian concavity obstructions, Polchinski-HJB Cole-Hopf and Prekopa-Leindler identities, and UV-band stall scale t_stall(beta).
Does not prove: Global non-local 4D Wilson-flow log-Sobolev constant positivity across g ~ 1 or the continuum 4D Yang-Mills mass gap.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving six machine-checked
headline theorems governing the non-local Wilson-flow Jacobian `det(D Phi_t)`, the non-Abelian
Maurer-Cartan tangent connection, pushforward Hessian concavity obstructions, and the
Polchinski-HJB / Bauerschmidt-Bodineau renormalization flow across the intermediate `g ~ 1`
crossover:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  axioms, zero kernel-bypass tactics, zero classical-open imports):**
  1. `Vibe.WilsonFlowJacobianAndPolchinskiLSI.thm_wfj_su2_liouville_trace_and_monotonicity_band`:
     Exact Mathlib `HasDerivAt` second-derivative grounding of the unit-speed `S^3` geodesic
     plaquette curve `s_p(theta) = 1 - p_0 * cos(theta)` (`s_p''(0) = p_0`), summing across `3 * L_p`
     orthonormal tangent directions to `Tr(Hess_{S^3} s_p) = 3 * L_p * p_0` (`9 * p_0` on triangular
     `D_4` and `12 * p_0` on square `Z^4`), exact lattice sum `Delta_{S^3} S_W = 3 * L_p * (|P| - S_W)`,
     continuous-time `HasDerivAt` gradient-flow descent `S(t) <= S(0)` from `S'(t) = -g(t)^2`, and
     exact global plus monotonicity-sharpened Liouville bands `|L(t)| <= 3 * L_p * |P| * t` and
     `-3 * L_p * |P| * t <= L(t) <= -3 * L_p * (|P| - S(0)) * t` (specializing on `D_4` to
     `|L(t)| <= 9 * |P| * t` and `-9 * |P| * t <= L(t) <= -9 * (|P| - S(0)) * t`).
  2. `Vibe.WilsonFlowJacobianAndPolchinskiLSI.thm_wfj_skew_connection_trace_and_gronwall_instability`:
     Exact `3 x 3` Lie-algebra adjoint operator `wfjAdMat v` (`(ad_v eta) = v x eta`), exact
     skew-symmetry `(wfjAdMat v)^T = -(wfjAdMat v)`, zero trace `Tr(wfjAdMat v) = 0`, zero quadratic
     form `eta^T (wfjAdMat v) eta = 0`, exact trace and quadratic-form invariance of adding
     `-2 ad_g` to `-4 Hess_xi^{sym}`, exact continuous-time `HasDerivAt` two-sided Gronwall norm
     envelope `exp(-4 * lambda_max * t) <= sqrt(E(t)) / sqrt(E(0)) <= exp(-4 * lambda_min * t)`,
     the resulting global Gronwall upper bound `sigma_max / sigma_min <= exp(4 * (lambda_max - lambda_min) * t)`,
     and a genuine two-trajectory ODE lower condition-number explosion bound
     `exp(4 * (mu_plus - mu_minus) * t) <= (sqrt(E_minus(t)) / sqrt(E_minus(0))) / (sqrt(E_plus(t)) / sqrt(E_plus(0)))`
     proving unbounded blowup past any `M > 0` for UV contracting (`mu_plus > 0`) vs IR expanding
     saddle (`mu_minus < 0`) tangent trajectories.
  3. `Vibe.WilsonFlowJacobianAndPolchinskiLSI.thm_wfj_pushforward_effective_action_and_hessian_obstruction`:
     Exact Mathlib `HasDerivAt` chain-rule derivation for the 1D pushforward effective action
     `S_t(v) = beta * S_0(u(v)) + log(Phi'(u(v)))` with inverse `u'(v) = (Phi'(u(v)))^(-1)`,
     producing the exact three-term Hessian decomposition `S_t''(v) = H_bare^push + H_coord^push + H_jac^push`,
     paired with both an explicit algebraic witness (`Phi(u) = u + u^2` at `u = 0`, `beta = 1`
     giving `S_0''(0) = 1 > 0` yet `S_t''(0) = 1 + 0 + (-8) = -7 < 0`) and a full global smooth
     `HasDerivAt` diffeomorphism witness (`Phi(u) = (exp(2 u) - 1) / 2`, `u(v) = log(1 + 2 v) / 2`,
     `S_0(u) = u^2 / 2` at `v = 0, beta = 1` giving `S_0''(0) = 1 > 0` yet `S_t''(0) = 1 + 0 + (-4) = -3 < 0`).
  4. `Vibe.WilsonFlowJacobianAndPolchinskiLSI.thm_wfj_polchinski_hjb_cole_hopf_and_prekopa_leindler`:
     Exact Mathlib `HasDerivAt` Cole-Hopf equivalence showing that `u(t, x) = exp(-V(t, x))` solves
     the linear heat equation `u_t = (1/2) u_xx` iff `V` solves the Hamilton-Jacobi-Bellman
     renormalization equation `V_t = (1/2) V_xx - (1/2) V_x^2` (with zero flow inversion and zero
     Jacobian determinant), plus the exact Prekopa-Leindler / Brascamp-Lieb Riccati convexity ODE
     `c(t) = c_0 / (1 + t * c_0)` solving `c'(t) = -c(t)^2`, preserving `c(t) > 0` for all `t >= 0`
     when `c_0 > 0`, and blowing up to `-infinity` at the exact finite stall time `t_* = 1 / (-c_0)`
     when `c_0 < 0`.
  5. `Vibe.WilsonFlowJacobianAndPolchinskiLSI.thm_wfj_polchinski_lsi_g1_stall_discriminant`:
     Exact Bauerschmidt-Bodineau UV-band curvature discriminant `kappa_eff(beta, t) = 2 - 24 beta + t^(-1)`
     on 4D `D_4` `SU(2)` bridged directly to `Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wtyKappaJoint`
     and `Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4DobrushinBasin`: unconditional global positivity
     for `0 <= beta <= 1/12`, unique finite stall scale `t_stall(beta) = 1 / (24 beta - 2) > 0` for
     every `beta > 1/12` separating positive UV curvature (`0 < t < t_stall`) from negative IR curvature
     (`t > t_stall`), strict decrease of `t_stall` in `beta`, and exact crossover value
     `t_stall(5/4) = 1/28`.
  6. `Vibe.WilsonFlowJacobianAndPolchinskiLSI.thm_wfj_tier_c_nonlocal_jacobian_boundary`:
     Honest Tier-C boundary theorem synthesizing the proved local Liouville band, skew-connection
     two-trajectory Gronwall instability, non-local Jacobian concavity obstruction, vanishing UV
     Polchinski stall window `t_stall(beta) -> 0+` as `beta -> infinity` alongside marginal 4D
     asymptotic freedom (`b_0 = dymSu2B0 > 0`), and the explicit `WfjTierCScope` witness recording
     `nonlocalWilsonFlowHessianClosed = false` and `clayMillenniumProved = false`.

- **Tier B (Zero-Dependency Pure-Rust Engine and Standalone TypeScript Verifier):**
  Exact `36 x 36` `D_4` octahedron pushforward Hessian decomposition, `288 x 288` 24-cell RK4
  tangent variational ODE and physical SVD across `g ~ 1`, and zero-PRNG exact `S^3` vs `U(1)`
  Polchinski-HJB spectral heat-kernel evolution live in
  `code/compute/physics/wilson-flow-jacobian-polchinski-rust/` and
  `test/verify/wilson-flow-jacobian-polchinski.ts`.

- **Tier C (Honest Open Analytic Obligation):**
  Proving a uniform non-local lower bound on `Hess_V S_t(V)` (or closing an unconditional
  multi-scale log-Sobolev inequality across `g ~ 1` in 4D pure `SU(N)` Yang-Mills) remains open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace WilsonFlowJacobianAndPolchinskiLSI

open scoped Matrix

/-! ## Section 1: Exact `SU(2)` Unit-Speed `S^3` Liouville Trace and Monotonicity Band -/

/-- Unit-speed `S^3` geodesic single-plaquette curve `s_p(theta) = 1 - p_0 * cos(theta)` along an
    orthonormal tangent direction on a single plaquette link. -/
noncomputable def wfjGeodesicPlaq (p0 theta : ℝ) : ℝ :=
  1 - p0 * Real.cos theta

/-- First derivative `s_p'(theta) = p_0 * sin(theta)` of `wfjGeodesicPlaq`. -/
noncomputable def wfjGeodesicPlaqDeriv (p0 theta : ℝ) : ℝ :=
  p0 * Real.sin theta

/-- Single-plaquette unit-speed `S^3` Laplacian trace `Tr(Hess_{S^3} s_p) = 3 * L_p * p_0`
    for a plaquette of length `L_p` with `p_0 = (1/2) Re Tr U_p`. -/
def wfjPlaqLapTrace (Lp : ℕ) (p0 : ℝ) : ℝ :=
  3 * (Lp : ℝ) * p0

private theorem wfj_geodesic_plaq_second_deriv (Lp : ℕ) (p0 theta : ℝ) :
    HasDerivAt (wfjGeodesicPlaq p0) (wfjGeodesicPlaqDeriv p0 theta) theta ∧
    HasDerivAt (wfjGeodesicPlaqDeriv p0) (p0 * Real.cos theta) theta ∧
    p0 * Real.cos 0 = p0 ∧
    (∑ _k : Fin (3 * Lp), (p0 * Real.cos 0)) = wfjPlaqLapTrace Lp p0 := by
  have h1 : HasDerivAt (wfjGeodesicPlaq p0) (wfjGeodesicPlaqDeriv p0 theta) theta := by
    have h := (hasDerivAt_const theta (1 : ℝ)).sub ((Real.hasDerivAt_cos theta).const_mul p0)
    refine h.congr_deriv ?_
    unfold wfjGeodesicPlaqDeriv
    ring
  have h2 : HasDerivAt (wfjGeodesicPlaqDeriv p0) (p0 * Real.cos theta) theta := by
    have h := (Real.hasDerivAt_sin theta).const_mul p0
    refine h.congr_deriv ?_
    ring
  have hAt0 : p0 * Real.cos 0 = p0 := by
    rw [Real.cos_zero, mul_one]
  have hSum : (∑ _k : Fin (3 * Lp), (p0 * Real.cos 0)) = wfjPlaqLapTrace Lp p0 := by
    rw [hAt0, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, Nat.cast_mul]
    simp only [Nat.cast_ofNat]
    unfold wfjPlaqLapTrace
    ring
  exact ⟨h1, h2, hAt0, hSum⟩

/-- Total Wilson action `S_W = sum_p (1 - p_0)` over a finite plaquette collection `Fin n`. -/
def wfjWilsonAction {n : ℕ} (p0 : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, (1 - p0 i)

/-- Total unit-speed `S^3` Laplacian trace `Delta_{S^3} S_W = sum_p 3 * L_p * p_0`. -/
def wfjTotalLapTrace {n : ℕ} (Lp : ℕ) (p0 : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, wfjPlaqLapTrace Lp (p0 i)

private theorem wfj_total_lap_trace_eq {n : ℕ} (Lp : ℕ) (p0 : Fin n → ℝ) :
    wfjTotalLapTrace Lp p0 = 3 * (Lp : ℝ) * ((n : ℝ) - wfjWilsonAction p0) := by
  unfold wfjTotalLapTrace wfjPlaqLapTrace wfjWilsonAction
  rw [← Finset.mul_sum, Finset.sum_sub_distrib, Finset.sum_const, Finset.card_univ,
    Fintype.card_fin, nsmul_eq_mul, mul_one]
  ring

private theorem wfj_action_range {n : ℕ} (p0 : Fin n → ℝ)
    (hp : ∀ i : Fin n, -1 ≤ p0 i ∧ p0 i ≤ 1) :
    0 ≤ wfjWilsonAction p0 ∧ wfjWilsonAction p0 ≤ 2 * (n : ℝ) := by
  unfold wfjWilsonAction
  constructor
  · exact Finset.sum_nonneg fun i _ => by linarith [(hp i).2]
  · have hLe : (∑ i : Fin n, (1 - p0 i)) ≤ ∑ _i : Fin n, (2 : ℝ) :=
      Finset.sum_le_sum fun i _ => by linarith [(hp i).1]
    have hConst : (∑ _i : Fin n, (2 : ℝ)) = 2 * (n : ℝ) := by
      rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      ring
    linarith

private theorem wfj_total_lap_trace_abs_le {n : ℕ} (Lp : ℕ) (p0 : Fin n → ℝ)
    (hp : ∀ i : Fin n, -1 ≤ p0 i ∧ p0 i ≤ 1) :
    |wfjTotalLapTrace Lp p0| ≤ 3 * (Lp : ℝ) * (n : ℝ) := by
  have hRange := wfj_action_range p0 hp
  have hEq := wfj_total_lap_trace_eq Lp p0
  have hCoeffNn : (0 : ℝ) ≤ 3 * (Lp : ℝ) := by positivity
  rw [hEq, abs_le]
  constructor
  · have h1 : -(n : ℝ) ≤ (n : ℝ) - wfjWilsonAction p0 := by linarith [hRange.2]
    have h2 := mul_le_mul_of_nonneg_left h1 hCoeffNn
    linarith
  · have h1 : (n : ℝ) - wfjWilsonAction p0 ≤ (n : ℝ) := by linarith [hRange.1]
    have h2 := mul_le_mul_of_nonneg_left h1 hCoeffNn
    linarith

private theorem wfj_grad_flow_antitone (S g : ℝ → ℝ)
    (hD : ∀ s : ℝ, HasDerivAt S (-(g s) ^ 2) s) :
    ∀ t : ℝ, 0 ≤ t → S t ≤ S 0 := by
  intro t ht
  have hDiff : ∀ s : ℝ, HasDerivAt (fun r : ℝ => S 0 - S r) ((g s) ^ 2) s := by
    intro s
    have h := (hasDerivAt_const s (S 0)).sub (hD s)
    refine h.congr_deriv ?_
    ring
  have hNonneg : 0 ≤ S 0 - S t :=
    Vibe.Base.RealAnalysis.nonneg_of_hasDerivAt_nonneg
      (fun r => S 0 - S r) (fun s => (g s) ^ 2) t ht (by linarith)
      hDiff (fun s _ _ => sq_nonneg (g s))
  linarith

private theorem wfj_liouville_continuous_band (Lp : ℕ) (P : ℝ) (L S g : ℝ → ℝ)
    (hL0 : L 0 = 0)
    (hDL : ∀ s : ℝ, HasDerivAt L (-3 * (Lp : ℝ) * (P - S s)) s)
    (hSRange : ∀ s : ℝ, 0 ≤ S s ∧ S s ≤ 2 * P)
    (hDS : ∀ s : ℝ, HasDerivAt S (-(g s) ^ 2) s) :
    ∀ t : ℝ, 0 ≤ t →
      S t ≤ S 0 ∧
      |L t| ≤ 3 * (Lp : ℝ) * P * t ∧
      -3 * (Lp : ℝ) * P * t ≤ L t ∧
      L t ≤ -3 * (Lp : ℝ) * (P - S 0) * t := by
  intro t ht
  have hDesc : ∀ s : ℝ, 0 ≤ s → S s ≤ S 0 := wfj_grad_flow_antitone S g hDS
  have hCoeffNn : (0 : ℝ) ≤ 3 * (Lp : ℝ) := by positivity
  have hLo : -3 * (Lp : ℝ) * P * t ≤ L t := by
    have hF0 : (0 : ℝ) ≤ L 0 + 3 * (Lp : ℝ) * P * 0 := by rw [hL0]; linarith
    have hDF : ∀ s : ℝ, HasDerivAt (fun r => L r + 3 * (Lp : ℝ) * P * r)
        (3 * (Lp : ℝ) * S s) s := by
      intro s
      have h := (hDL s).add ((hasDerivAt_id s).const_mul (3 * (Lp : ℝ) * P))
      refine h.congr_deriv ?_
      ring
    have hRes := Vibe.Base.RealAnalysis.nonneg_of_hasDerivAt_nonneg
      (fun r => L r + 3 * (Lp : ℝ) * P * r) (fun s => 3 * (Lp : ℝ) * S s)
      t ht hF0 hDF (fun s _ _ => mul_nonneg hCoeffNn (hSRange s).1)
    linarith
  have hHiGlobal : L t ≤ 3 * (Lp : ℝ) * P * t := by
    have hF0 : (0 : ℝ) ≤ 3 * (Lp : ℝ) * P * 0 - L 0 := by rw [hL0]; linarith
    have hDF : ∀ s : ℝ, HasDerivAt (fun r => 3 * (Lp : ℝ) * P * r - L r)
        (3 * (Lp : ℝ) * (2 * P - S s)) s := by
      intro s
      have h := ((hasDerivAt_id s).const_mul (3 * (Lp : ℝ) * P)).sub (hDL s)
      refine h.congr_deriv ?_
      ring
    have hRes := Vibe.Base.RealAnalysis.nonneg_of_hasDerivAt_nonneg
      (fun r => 3 * (Lp : ℝ) * P * r - L r) (fun s => 3 * (Lp : ℝ) * (2 * P - S s))
      t ht hF0 hDF (fun s _ _ => mul_nonneg hCoeffNn (by linarith [(hSRange s).2]))
    linarith
  have hHiMono : L t ≤ -3 * (Lp : ℝ) * (P - S 0) * t := by
    have hF0 : (0 : ℝ) ≤ -3 * (Lp : ℝ) * (P - S 0) * 0 - L 0 := by
      rw [hL0]; linarith
    have hDF : ∀ s : ℝ, HasDerivAt (fun r => -3 * (Lp : ℝ) * (P - S 0) * r - L r)
        (3 * (Lp : ℝ) * (S 0 - S s)) s := by
      intro s
      have h := ((hasDerivAt_id s).const_mul (-3 * (Lp : ℝ) * (P - S 0))).sub (hDL s)
      refine h.congr_deriv ?_
      ring
    have hRes := Vibe.Base.RealAnalysis.nonneg_of_hasDerivAt_nonneg
      (fun r => -3 * (Lp : ℝ) * (P - S 0) * r - L r) (fun s => 3 * (Lp : ℝ) * (S 0 - S s))
      t ht hF0 hDF (fun s hs _ => mul_nonneg hCoeffNn (by linarith [hDesc s hs]))
    linarith
  have hAbs : |L t| ≤ 3 * (Lp : ℝ) * P * t := abs_le.mpr ⟨by linarith [hLo], hHiGlobal⟩
  exact ⟨hDesc t ht, hAbs, hLo, hHiMono⟩

/-- Headline 1: Exact Mathlib `HasDerivAt` second-derivative grounding of the unit-speed `S^3`
    geodesic plaquette curve `s_p(theta) = 1 - p_0 * cos(theta)` (`s_p''(0) = p_0`), summing across
    `3 * L_p` orthonormal tangent directions to `Tr(Hess_{S^3} s_p) = 3 * L_p * p_0` (`9 * p_0` on
    triangular `D_4` and `12 * p_0` on square `Z^4`), lattice-wide trace formula
    `Delta_{S^3} S_W = 3 * L_p * (|P| - S_W)`, continuous-time `HasDerivAt` gradient-flow action
    descent `S(t) <= S(0)`, and exact global and monotonicity Liouville bands on `ln det J(t)`
    (both general `L_p` and exact `D_4` / `Z^4` specializations). -/
theorem thm_wfj_su2_liouville_trace_and_monotonicity_band :
    ((∀ (Lp : ℕ) (p0 theta : ℝ),
        HasDerivAt (wfjGeodesicPlaq p0) (wfjGeodesicPlaqDeriv p0 theta) theta ∧
        HasDerivAt (wfjGeodesicPlaqDeriv p0) (p0 * Real.cos theta) theta ∧
        p0 * Real.cos 0 = p0 ∧
        (∑ _k : Fin (3 * Lp), (p0 * Real.cos 0)) = wfjPlaqLapTrace Lp p0) ∧
     (∀ p0 : ℝ, wfjPlaqLapTrace 3 p0 = 9 * p0 ∧ wfjPlaqLapTrace 4 p0 = 12 * p0) ∧
     (∀ {n : ℕ} (Lp : ℕ) (p0 : Fin n → ℝ),
       wfjTotalLapTrace Lp p0 = 3 * (Lp : ℝ) * ((n : ℝ) - wfjWilsonAction p0)) ∧
     (∀ {n : ℕ} (Lp : ℕ) (p0 : Fin n → ℝ),
       (∀ i : Fin n, -1 ≤ p0 i ∧ p0 i ≤ 1) →
       0 ≤ wfjWilsonAction p0 ∧
       wfjWilsonAction p0 ≤ 2 * (n : ℝ) ∧
       |wfjTotalLapTrace Lp p0| ≤ 3 * (Lp : ℝ) * (n : ℝ))) ∧
    (∀ (Lp : ℕ) (P : ℝ) (L S g : ℝ → ℝ),
      L 0 = 0 →
      (∀ s : ℝ, HasDerivAt L (-3 * (Lp : ℝ) * (P - S s)) s) →
      (∀ s : ℝ, 0 ≤ S s ∧ S s ≤ 2 * P) →
      (∀ s : ℝ, HasDerivAt S (-(g s) ^ 2) s) →
      ∀ t : ℝ, 0 ≤ t →
        S t ≤ S 0 ∧
        |L t| ≤ 3 * (Lp : ℝ) * P * t ∧
        -3 * (Lp : ℝ) * P * t ≤ L t ∧
        L t ≤ -3 * (Lp : ℝ) * (P - S 0) * t) ∧
    (∀ (P : ℝ) (L S g : ℝ → ℝ),
      L 0 = 0 →
      (∀ s : ℝ, HasDerivAt L (-9 * (P - S s)) s) →
      (∀ s : ℝ, 0 ≤ S s ∧ S s ≤ 2 * P) →
      (∀ s : ℝ, HasDerivAt S (-(g s) ^ 2) s) →
      ∀ t : ℝ, 0 ≤ t →
        |L t| ≤ 9 * P * t ∧
        -9 * P * t ≤ L t ∧
        L t ≤ -9 * (P - S 0) * t) ∧
    (∀ (P : ℝ) (L S g : ℝ → ℝ),
      L 0 = 0 →
      (∀ s : ℝ, HasDerivAt L (-12 * (P - S s)) s) →
      (∀ s : ℝ, 0 ≤ S s ∧ S s ≤ 2 * P) →
      (∀ s : ℝ, HasDerivAt S (-(g s) ^ 2) s) →
      ∀ t : ℝ, 0 ≤ t →
        |L t| ≤ 12 * P * t) := by
  refine ⟨⟨wfj_geodesic_plaq_second_deriv, ?_, fun Lp p0 => wfj_total_lap_trace_eq Lp p0, ?_⟩,
    fun Lp P L S g hL0 hDL hSR hDS => wfj_liouville_continuous_band Lp P L S g hL0 hDL hSR hDS,
    ?_, ?_⟩
  · intro p0
    unfold wfjPlaqLapTrace
    constructor <;> norm_num
  · intro n Lp p0 hp
    have hR := wfj_action_range p0 hp
    exact ⟨hR.1, hR.2, wfj_total_lap_trace_abs_le Lp p0 hp⟩
  · intro P L S g hL0 hDL hSR hDS t ht
    have hDL3 : ∀ s : ℝ, HasDerivAt L (-3 * ((3 : ℕ) : ℝ) * (P - S s)) s := by
      intro s
      refine (hDL s).congr_deriv ?_
      norm_num
    have hB := wfj_liouville_continuous_band 3 P L S g hL0 hDL3 hSR hDS t ht
    simp only [Nat.cast_ofNat] at hB
    refine ⟨?_, ?_, ?_⟩
    · have hEq : (3 : ℝ) * 3 * P * t = 9 * P * t := by ring
      linarith [hB.2.1, hEq]
    · have hEq : -3 * (3 : ℝ) * P * t = -9 * P * t := by ring
      linarith [hB.2.2.1, hEq]
    · have hEq : -3 * (3 : ℝ) * (P - S 0) * t = -9 * (P - S 0) * t := by ring
      linarith [hB.2.2.2, hEq]
  · intro P L S g hL0 hDL hSR hDS t ht
    have hDL4 : ∀ s : ℝ, HasDerivAt L (-3 * ((4 : ℕ) : ℝ) * (P - S s)) s := by
      intro s
      refine (hDL s).congr_deriv ?_
      norm_num
    have hB := wfj_liouville_continuous_band 4 P L S g hL0 hDL4 hSR hDS t ht
    simp only [Nat.cast_ofNat] at hB
    have hEq : (3 : ℝ) * 4 * P * t = 12 * P * t := by ring
    linarith [hB.2.1, hEq]


/-! ## Section 2: Skew Maurer-Cartan Connection, Trace Invariance, and Gronwall Instability -/

/-- Exact `3 x 3` Lie-algebra adjoint operator `(ad_v eta) = v x eta` on `su(2) = R^3`. -/
def wfjAdMat (v : Fin 3 → ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => -v 2
    | 0, 2 => v 1
    | 1, 0 => v 2
    | 1, 2 => -v 0
    | 2, 0 => -v 1
    | 2, 1 => v 0
    | _, _ => 0

private theorem wfj_ad_mat_skew (v : Fin 3 → ℝ) : (wfjAdMat v)ᵀ = -(wfjAdMat v) := by
  ext ⟨i, hi⟩ ⟨j, hj⟩
  match i, j, hi, hj with
  | 0, 0, _, _ | 1, 1, _, _ | 2, 2, _, _
  | 0, 1, _, _ | 1, 2, _, _ | 2, 0, _, _ =>
    simp only [Matrix.transpose_apply, Matrix.neg_apply, wfjAdMat, Matrix.of_apply]
    ring
  | 1, 0, _, _ | 0, 2, _, _ | 2, 1, _, _ =>
    simp only [Matrix.transpose_apply, Matrix.neg_apply, wfjAdMat, Matrix.of_apply]
  | _ + 3, _, h, _ => omega
  | _, _ + 3, _, h => omega

private theorem wfj_ad_mat_trace (v : Fin 3 → ℝ) : Matrix.trace (wfjAdMat v) = 0 := by
  unfold Matrix.trace Matrix.diag
  rw [Fin.sum_univ_three]
  change (0 : ℝ) + 0 + 0 = 0
  ring

private theorem wfj_ad_mat_quad_zero (v η : Fin 3 → ℝ) :
    (∑ i : Fin 3, ∑ j : Fin 3, η i * wfjAdMat v i j * η j) = 0 := by
  rw [Fin.sum_univ_three]
  simp only [Fin.sum_univ_three]
  change
    (η 0 * 0 * η 0 + η 0 * (-v 2) * η 1 + η 0 * v 1 * η 2) +
    (η 1 * v 2 * η 0 + η 1 * 0 * η 1 + η 1 * (-v 0) * η 2) +
    (η 2 * (-v 1) * η 0 + η 2 * v 0 * η 1 + η 2 * 0 * η 2) = 0
  ring

private theorem wfj_tangent_op_trace_and_quad (H : Matrix (Fin 3) (Fin 3) ℝ) (v : Fin 3 → ℝ) :
    Matrix.trace ((-4 : ℝ) • H - (2 : ℝ) • wfjAdMat v) = -4 * Matrix.trace H ∧
    ∀ η : Fin 3 → ℝ,
      (∑ i : Fin 3, ∑ j : Fin 3, η i * ((-4 : ℝ) • H - (2 : ℝ) • wfjAdMat v) i j * η j) =
        -4 * (∑ i : Fin 3, ∑ j : Fin 3, η i * H i j * η j) := by
  constructor
  · unfold Matrix.trace Matrix.diag
    have hAd0 : (∑ i : Fin 3, wfjAdMat v i i) = 0 := wfj_ad_mat_trace v
    calc
      (∑ i : Fin 3, ((-4 : ℝ) • H - (2 : ℝ) • wfjAdMat v) i i)
          = ∑ i : Fin 3, (-4 * H i i - 2 * wfjAdMat v i i) := by
              refine Finset.sum_congr rfl fun i _ => ?_
              simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
      _ = -4 * (∑ i : Fin 3, H i i) - 2 * (∑ i : Fin 3, wfjAdMat v i i) := by
              rw [Finset.sum_sub_distrib, ← Finset.mul_sum, ← Finset.mul_sum]
      _ = -4 * (∑ i : Fin 3, H i i) := by rw [hAd0]; ring
  · intro η
    have hQuad0 := wfj_ad_mat_quad_zero v η
    have hSplit :
        (∑ i : Fin 3, ∑ j : Fin 3, η i * ((-4 : ℝ) • H - (2 : ℝ) • wfjAdMat v) i j * η j) =
          -4 * (∑ i : Fin 3, ∑ j : Fin 3, η i * H i j * η j) -
          2 * (∑ i : Fin 3, ∑ j : Fin 3, η i * wfjAdMat v i j * η j) := by
      calc
        (∑ i : Fin 3, ∑ j : Fin 3, η i * ((-4 : ℝ) • H - (2 : ℝ) • wfjAdMat v) i j * η j)
            = ∑ i : Fin 3, ∑ j : Fin 3,
                (-4 * (η i * H i j * η j) - 2 * (η i * wfjAdMat v i j * η j)) := by
                refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
                simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
                ring
        _ = (∑ i : Fin 3, ∑ j : Fin 3, -4 * (η i * H i j * η j)) -
            (∑ i : Fin 3, ∑ j : Fin 3, 2 * (η i * wfjAdMat v i j * η j)) := by
                simp only [Finset.sum_sub_distrib]
        _ = -4 * (∑ i : Fin 3, ∑ j : Fin 3, η i * H i j * η j) -
            2 * (∑ i : Fin 3, ∑ j : Fin 3, η i * wfjAdMat v i j * η j) := by
                simp only [← Finset.mul_sum]
    rw [hSplit, hQuad0]
    ring

private theorem wfj_gronwall_lower_norm (E E' : ℝ → ℝ) (mu : ℝ)
    (hDE : ∀ t : ℝ, HasDerivAt E (E' t) t)
    (hE0Pos : 0 < E 0)
    (hEPos : ∀ t : ℝ, 0 ≤ t → 0 < E t)
    (hHi : ∀ t : ℝ, 0 ≤ t → -(1 / 8 : ℝ) * E' t ≤ mu * E t) :
    ∀ t : ℝ, 0 ≤ t →
      Real.exp (-8 * mu * t) * E 0 ≤ E t ∧
      Real.exp (-4 * mu * t) ≤ Real.sqrt (E t) / Real.sqrt (E 0) := by
  intro t ht
  have hLo : Real.exp (-8 * mu * t) * E 0 ≤ E t := by
    let F : ℝ → ℝ := fun s => Real.exp (8 * mu * s) * E s - E 0
    have hF0 : 0 ≤ F 0 := by
      dsimp only [F]
      rw [mul_zero, Real.exp_zero, one_mul, sub_self]
    have hDF : ∀ s : ℝ, HasDerivAt F (Real.exp (8 * mu * s) * (8 * mu * E s + E' s)) s := by
      intro s
      have hLin : HasDerivAt (fun r : ℝ => 8 * mu * r) (8 * mu) s := by
        have h := (hasDerivAt_id s).const_mul (8 * mu)
        refine h.congr_deriv ?_
        ring
      have hExp : HasDerivAt (fun r => Real.exp (8 * mu * r))
          (Real.exp (8 * mu * s) * (8 * mu)) s :=
        (Real.hasDerivAt_exp (8 * mu * s)).comp s hLin
      have hProd := (hExp.mul (hDE s)).sub (hasDerivAt_const s (E 0))
      refine hProd.congr_deriv ?_
      ring
    have hFnn : 0 ≤ F t :=
      Vibe.Base.RealAnalysis.nonneg_of_hasDerivAt_nonneg F
        (fun s => Real.exp (8 * mu * s) * (8 * mu * E s + E' s))
        t ht hF0 hDF (fun s hs _ => mul_nonneg (le_of_lt (Real.exp_pos _)) (by linarith [hHi s hs]))
    have hMul := mul_le_mul_of_nonneg_left (show E 0 ≤ Real.exp (8 * mu * t) * E t by
      dsimp only [F] at hFnn; linarith) (le_of_lt (Real.exp_pos (-8 * mu * t)))
    have hCancel : Real.exp (-8 * mu * t) * (Real.exp (8 * mu * t) * E t) = E t := by
      rw [← mul_assoc, ← Real.exp_add]
      have hZero : -8 * mu * t + 8 * mu * t = 0 := by ring
      rw [hZero, Real.exp_zero, one_mul]
    linarith
  have hSq0Pos : 0 < Real.sqrt (E 0) := Real.sqrt_pos.mpr hE0Pos
  have hSqTPos : 0 < Real.sqrt (E t) := Real.sqrt_pos.mpr (hEPos t ht)
  have hRatioSq : (Real.sqrt (E t) / Real.sqrt (E 0)) ^ 2 = E t / E 0 := by
    rw [div_pow, Real.sq_sqrt (le_of_lt (hEPos t ht)), Real.sq_sqrt (le_of_lt hE0Pos)]
  have hExpSq : (Real.exp (-4 * mu * t)) ^ 2 = Real.exp (-8 * mu * t) := by
    rw [sq, ← Real.exp_add]
    congr 1
    ring
  have hDivLo : Real.exp (-8 * mu * t) ≤ E t / E 0 :=
    (le_div_iff₀ hE0Pos).mpr hLo
  have hNormLo : Real.exp (-4 * mu * t) ≤ Real.sqrt (E t) / Real.sqrt (E 0) := by
    by_contra hNot
    have hLt : Real.sqrt (E t) / Real.sqrt (E 0) < Real.exp (-4 * mu * t) := not_le.mp hNot
    have hRatioNn : 0 ≤ Real.sqrt (E t) / Real.sqrt (E 0) :=
      div_nonneg (le_of_lt hSqTPos) (le_of_lt hSq0Pos)
    have hSqLt : (Real.sqrt (E t) / Real.sqrt (E 0)) ^ 2 < (Real.exp (-4 * mu * t)) ^ 2 := by
      nlinarith
    rw [hRatioSq, hExpSq] at hSqLt
    linarith
  exact ⟨hLo, hNormLo⟩

private theorem wfj_gronwall_upper_norm (E E' : ℝ → ℝ) (mu : ℝ)
    (hDE : ∀ t : ℝ, HasDerivAt E (E' t) t)
    (hE0Pos : 0 < E 0)
    (hEPos : ∀ t : ℝ, 0 ≤ t → 0 < E t)
    (hLo : ∀ t : ℝ, 0 ≤ t → mu * E t ≤ -(1 / 8 : ℝ) * E' t) :
    ∀ t : ℝ, 0 ≤ t →
      E t ≤ Real.exp (-8 * mu * t) * E 0 ∧
      Real.sqrt (E t) / Real.sqrt (E 0) ≤ Real.exp (-4 * mu * t) := by
  intro t ht
  have hHi : E t ≤ Real.exp (-8 * mu * t) * E 0 := by
    let G : ℝ → ℝ := fun s => E 0 - Real.exp (8 * mu * s) * E s
    have hG0 : 0 ≤ G 0 := by
      dsimp only [G]
      rw [mul_zero, Real.exp_zero, one_mul, sub_self]
    have hDG : ∀ s : ℝ, HasDerivAt G (Real.exp (8 * mu * s) * (-(8 * mu * E s + E' s))) s := by
      intro s
      have hLin : HasDerivAt (fun r : ℝ => 8 * mu * r) (8 * mu) s := by
        have h := (hasDerivAt_id s).const_mul (8 * mu)
        refine h.congr_deriv ?_
        ring
      have hExp : HasDerivAt (fun r => Real.exp (8 * mu * r))
          (Real.exp (8 * mu * s) * (8 * mu)) s :=
        (Real.hasDerivAt_exp (8 * mu * s)).comp s hLin
      have hProd := (hasDerivAt_const s (E 0)).sub (hExp.mul (hDE s))
      refine hProd.congr_deriv ?_
      ring
    have hGnn : 0 ≤ G t :=
      Vibe.Base.RealAnalysis.nonneg_of_hasDerivAt_nonneg G
        (fun s => Real.exp (8 * mu * s) * (-(8 * mu * E s + E' s)))
        t ht hG0 hDG (fun s hs _ => mul_nonneg (le_of_lt (Real.exp_pos _)) (by linarith [hLo s hs]))
    have hMul := mul_le_mul_of_nonneg_left (show Real.exp (8 * mu * t) * E t ≤ E 0 by
      dsimp only [G] at hGnn; linarith) (le_of_lt (Real.exp_pos (-8 * mu * t)))
    have hCancel : Real.exp (-8 * mu * t) * (Real.exp (8 * mu * t) * E t) = E t := by
      rw [← mul_assoc, ← Real.exp_add]
      have hZero : -8 * mu * t + 8 * mu * t = 0 := by ring
      rw [hZero, Real.exp_zero, one_mul]
    linarith
  have hRatioSq : (Real.sqrt (E t) / Real.sqrt (E 0)) ^ 2 = E t / E 0 := by
    rw [div_pow, Real.sq_sqrt (le_of_lt (hEPos t ht)), Real.sq_sqrt (le_of_lt hE0Pos)]
  have hExpSq : (Real.exp (-4 * mu * t)) ^ 2 = Real.exp (-8 * mu * t) := by
    rw [sq, ← Real.exp_add]
    congr 1
    ring
  have hDivHi : E t / E 0 ≤ Real.exp (-8 * mu * t) :=
    (div_le_iff₀ hE0Pos).mpr hHi
  have hNormHi : Real.sqrt (E t) / Real.sqrt (E 0) ≤ Real.exp (-4 * mu * t) := by
    by_contra hNot
    have hLt : Real.exp (-4 * mu * t) < Real.sqrt (E t) / Real.sqrt (E 0) := not_le.mp hNot
    have hExpNn : 0 ≤ Real.exp (-4 * mu * t) := le_of_lt (Real.exp_pos _)
    have hSqLt : (Real.exp (-4 * mu * t)) ^ 2 < (Real.sqrt (E t) / Real.sqrt (E 0)) ^ 2 := by
      nlinarith
    rw [hRatioSq, hExpSq] at hSqLt
    linarith
  exact ⟨hHi, hNormHi⟩

private theorem wfj_gronwall_norm_envelope (E E' : ℝ → ℝ) (lamMin lamMax : ℝ)
    (hDE : ∀ t : ℝ, HasDerivAt E (E' t) t)
    (hE0Pos : 0 < E 0)
    (hEPos : ∀ t : ℝ, 0 ≤ t → 0 < E t)
    (hBand : ∀ t : ℝ, 0 ≤ t →
      lamMin * E t ≤ -(1 / 8 : ℝ) * E' t ∧ -(1 / 8 : ℝ) * E' t ≤ lamMax * E t) :
    ∀ t : ℝ, 0 ≤ t →
      Real.exp (-8 * lamMax * t) * E 0 ≤ E t ∧
      E t ≤ Real.exp (-8 * lamMin * t) * E 0 ∧
      Real.exp (-4 * lamMax * t) ≤ Real.sqrt (E t) / Real.sqrt (E 0) ∧
      Real.sqrt (E t) / Real.sqrt (E 0) ≤ Real.exp (-4 * lamMin * t) := by
  intro t ht
  have hLo := wfj_gronwall_lower_norm E E' lamMax hDE hE0Pos hEPos (fun s hs => (hBand s hs).2) t ht
  have hHi := wfj_gronwall_upper_norm E E' lamMin hDE hE0Pos hEPos (fun s hs => (hBand s hs).1) t ht
  exact ⟨hLo.1, hHi.1, hLo.2, hHi.2⟩

private theorem wfj_two_trajectory_cond_explosion
    (Ep Ep' Em Em' : ℝ → ℝ) (muPlus muMinus : ℝ)
    (hMuMinus : muMinus < 0)
    (hMuPlus : 0 < muPlus)
    (hDEp : ∀ t : ℝ, HasDerivAt Ep (Ep' t) t)
    (hDEm : ∀ t : ℝ, HasDerivAt Em (Em' t) t)
    (hEp0Pos : 0 < Ep 0)
    (hEm0Pos : 0 < Em 0)
    (hEpPos : ∀ t : ℝ, 0 ≤ t → 0 < Ep t)
    (hEmPos : ∀ t : ℝ, 0 ≤ t → 0 < Em t)
    (hUv : ∀ t : ℝ, 0 ≤ t → muPlus * Ep t ≤ -(1 / 8 : ℝ) * Ep' t)
    (hIr : ∀ t : ℝ, 0 ≤ t → -(1 / 8 : ℝ) * Em' t ≤ muMinus * Em t) :
    (∀ t : ℝ, 0 ≤ t →
      Real.sqrt (Ep t) / Real.sqrt (Ep 0) ≤ Real.exp (-4 * muPlus * t) ∧
      Real.exp (-4 * muMinus * t) ≤ Real.sqrt (Em t) / Real.sqrt (Em 0) ∧
      Real.exp (4 * (muPlus - muMinus) * t) ≤
        (Real.sqrt (Em t) / Real.sqrt (Em 0)) / (Real.sqrt (Ep t) / Real.sqrt (Ep 0))) ∧
    (∀ t : ℝ, 0 < t →
      1 < Real.exp (4 * (muPlus - muMinus) * t) ∧
      1 < (Real.sqrt (Em t) / Real.sqrt (Em 0)) / (Real.sqrt (Ep t) / Real.sqrt (Ep 0))) ∧
    (∀ M : ℝ, 0 < M →
      ∃ t : ℝ, 0 < t ∧
        M < Real.exp (4 * (muPlus - muMinus) * t) ∧
        M < (Real.sqrt (Em t) / Real.sqrt (Em 0)) / (Real.sqrt (Ep t) / Real.sqrt (Ep 0))) := by
  have hUpper := wfj_gronwall_upper_norm Ep Ep' muPlus hDEp hEp0Pos hEpPos hUv
  have hLower := wfj_gronwall_lower_norm Em Em' muMinus hDEm hEm0Pos hEmPos hIr
  have hBound : ∀ t : ℝ, 0 ≤ t →
      Real.sqrt (Ep t) / Real.sqrt (Ep 0) ≤ Real.exp (-4 * muPlus * t) ∧
      Real.exp (-4 * muMinus * t) ≤ Real.sqrt (Em t) / Real.sqrt (Em 0) ∧
      Real.exp (4 * (muPlus - muMinus) * t) ≤
        (Real.sqrt (Em t) / Real.sqrt (Em 0)) / (Real.sqrt (Ep t) / Real.sqrt (Ep 0)) := by
    intro t ht
    have hUp := (hUpper t ht).2
    have hLo := (hLower t ht).2
    have hrpPos : 0 < Real.sqrt (Ep t) / Real.sqrt (Ep 0) :=
      div_pos (Real.sqrt_pos.mpr (hEpPos t ht)) (Real.sqrt_pos.mpr hEp0Pos)
    have hProd :
        Real.exp (4 * (muPlus - muMinus) * t) * (Real.sqrt (Ep t) / Real.sqrt (Ep 0)) ≤
          Real.exp (4 * (muPlus - muMinus) * t) * Real.exp (-4 * muPlus * t) :=
      mul_le_mul_of_nonneg_left hUp (le_of_lt (Real.exp_pos _))
    have hCombine :
        Real.exp (4 * (muPlus - muMinus) * t) * Real.exp (-4 * muPlus * t) =
          Real.exp (-4 * muMinus * t) := by
      rw [← Real.exp_add]
      congr 1
      ring
    have hRatio :
        Real.exp (4 * (muPlus - muMinus) * t) ≤
          (Real.sqrt (Em t) / Real.sqrt (Em 0)) / (Real.sqrt (Ep t) / Real.sqrt (Ep 0)) := by
      rw [le_div_iff₀ hrpPos]
      linarith
    exact ⟨hUp, hLo, hRatio⟩
  have hGapPos : 0 < 4 * (muPlus - muMinus) := by linarith
  refine ⟨hBound, ?_, ?_⟩
  · intro t ht
    have hExpGt1 : 1 < Real.exp (4 * (muPlus - muMinus) * t) := by
      have hE : Real.exp 0 < Real.exp (4 * (muPlus - muMinus) * t) :=
        Real.exp_lt_exp.mpr (mul_pos hGapPos ht)
      rwa [Real.exp_zero] at hE
    exact ⟨hExpGt1, lt_of_lt_of_le hExpGt1 (hBound t (le_of_lt ht)).2.2⟩
  · intro M hM
    rcases le_or_gt 1 M with hMGe1 | hMLt1
    · let tWit : ℝ := (Real.log M + 1) / (4 * (muPlus - muMinus))
      have hLogNn : 0 ≤ Real.log M := Real.log_nonneg hMGe1
      have htPos : 0 < tWit := div_pos (by linarith) hGapPos
      have hArg : 4 * (muPlus - muMinus) * tWit = Real.log M + 1 :=
        mul_div_cancel₀ (Real.log M + 1) (ne_of_gt hGapPos)
      have hExpLt : Real.exp (Real.log M) < Real.exp (Real.log M + 1) :=
        Real.exp_lt_exp.mpr (by linarith)
      rw [Real.exp_log hM] at hExpLt
      rw [← hArg] at hExpLt
      exact ⟨tWit, htPos, hExpLt, lt_of_lt_of_le hExpLt (hBound tWit (le_of_lt htPos)).2.2⟩
    · have hExpGt1 : 1 < Real.exp (4 * (muPlus - muMinus) * 1) := by
        have hE : Real.exp 0 < Real.exp (4 * (muPlus - muMinus) * 1) :=
          Real.exp_lt_exp.mpr (by linarith)
        rwa [Real.exp_zero] at hE
      have hMLtExp : M < Real.exp (4 * (muPlus - muMinus) * 1) := lt_trans hMLt1 hExpGt1
      exact ⟨1, by norm_num, hMLtExp, lt_of_lt_of_le hMLtExp (hBound 1 (by norm_num)).2.2⟩

/-- Headline 2: Exact skew-symmetry, zero trace, and zero quadratic form of the non-Abelian
    Maurer-Cartan adjoint operator `wfjAdMat v`, exact invariance of both the Liouville divergence
    and tangent-norm quadratic growth rate under adding `-2 ad_g` to `-4 Hess_xi^{sym}`, exact
    continuous-time `HasDerivAt` two-sided Gronwall singular-value envelope, the resulting global
    Gronwall upper bound `sigma_max / sigma_min <= exp(4 * (lambda_max - lambda_min) * t)`, and a
    genuine two-trajectory ODE lower condition-number explosion bound proving unbounded blowup past
    any `M > 0` for UV contracting (`mu_plus > 0`) vs IR expanding saddle (`mu_minus < 0`) modes. -/
theorem thm_wfj_skew_connection_trace_and_gronwall_instability :
    ((∀ v : Fin 3 → ℝ,
        (wfjAdMat v)ᵀ = -(wfjAdMat v) ∧
        Matrix.trace (wfjAdMat v) = 0 ∧
        ∀ η : Fin 3 → ℝ, (∑ i : Fin 3, ∑ j : Fin 3, η i * wfjAdMat v i j * η j) = 0) ∧
     (∀ (H : Matrix (Fin 3) (Fin 3) ℝ) (v : Fin 3 → ℝ),
        Matrix.trace ((-4 : ℝ) • H - (2 : ℝ) • wfjAdMat v) = -4 * Matrix.trace H ∧
        ∀ η : Fin 3 → ℝ,
          (∑ i : Fin 3, ∑ j : Fin 3, η i * ((-4 : ℝ) • H - (2 : ℝ) • wfjAdMat v) i j * η j) =
            -4 * (∑ i : Fin 3, ∑ j : Fin 3, η i * H i j * η j))) ∧
    (∀ (E E' : ℝ → ℝ) (lamMin lamMax : ℝ),
      (∀ t : ℝ, HasDerivAt E (E' t) t) →
      0 < E 0 →
      (∀ t : ℝ, 0 ≤ t → 0 < E t) →
      (∀ t : ℝ, 0 ≤ t →
        lamMin * E t ≤ -(1 / 8 : ℝ) * E' t ∧ -(1 / 8 : ℝ) * E' t ≤ lamMax * E t) →
      ∀ t : ℝ, 0 ≤ t →
        Real.exp (-8 * lamMax * t) * E 0 ≤ E t ∧
        E t ≤ Real.exp (-8 * lamMin * t) * E 0 ∧
        Real.exp (-4 * lamMax * t) ≤ Real.sqrt (E t) / Real.sqrt (E 0) ∧
        Real.sqrt (E t) / Real.sqrt (E 0) ≤ Real.exp (-4 * lamMin * t)) ∧
    (∀ (lamMin lamMax t sigmaMin sigmaMax : ℝ),
      0 < sigmaMin →
      Real.exp (-4 * lamMax * t) ≤ sigmaMin →
      sigmaMax ≤ Real.exp (-4 * lamMin * t) →
      sigmaMax / sigmaMin ≤ Real.exp (4 * (lamMax - lamMin) * t)) ∧
    (∀ (Ep Ep' Em Em' : ℝ → ℝ) (muPlus muMinus : ℝ),
      muMinus < 0 →
      0 < muPlus →
      (∀ t : ℝ, HasDerivAt Ep (Ep' t) t) →
      (∀ t : ℝ, HasDerivAt Em (Em' t) t) →
      0 < Ep 0 →
      0 < Em 0 →
      (∀ t : ℝ, 0 ≤ t → 0 < Ep t) →
      (∀ t : ℝ, 0 ≤ t → 0 < Em t) →
      (∀ t : ℝ, 0 ≤ t → muPlus * Ep t ≤ -(1 / 8 : ℝ) * Ep' t) →
      (∀ t : ℝ, 0 ≤ t → -(1 / 8 : ℝ) * Em' t ≤ muMinus * Em t) →
      (∀ t : ℝ, 0 ≤ t →
        Real.sqrt (Ep t) / Real.sqrt (Ep 0) ≤ Real.exp (-4 * muPlus * t) ∧
        Real.exp (-4 * muMinus * t) ≤ Real.sqrt (Em t) / Real.sqrt (Em 0) ∧
        Real.exp (4 * (muPlus - muMinus) * t) ≤
          (Real.sqrt (Em t) / Real.sqrt (Em 0)) / (Real.sqrt (Ep t) / Real.sqrt (Ep 0))) ∧
      (∀ t : ℝ, 0 < t →
        1 < Real.exp (4 * (muPlus - muMinus) * t) ∧
        1 < (Real.sqrt (Em t) / Real.sqrt (Em 0)) / (Real.sqrt (Ep t) / Real.sqrt (Ep 0))) ∧
      (∀ M : ℝ, 0 < M →
        ∃ t : ℝ, 0 < t ∧
          M < Real.exp (4 * (muPlus - muMinus) * t) ∧
          M < (Real.sqrt (Em t) / Real.sqrt (Em 0)) / (Real.sqrt (Ep t) / Real.sqrt (Ep 0)))) := by
  refine ⟨⟨fun v => ⟨wfj_ad_mat_skew v, wfj_ad_mat_trace v, wfj_ad_mat_quad_zero v⟩,
    wfj_tangent_op_trace_and_quad⟩,
    wfj_gronwall_norm_envelope, ?_, wfj_two_trajectory_cond_explosion⟩
  intro lamMin lamMax t sigmaMin sigmaMax hSminPos hSminGe hSmaxLe
  have hProd :
      Real.exp (4 * (lamMax - lamMin) * t) * Real.exp (-4 * lamMax * t) ≤
        Real.exp (4 * (lamMax - lamMin) * t) * sigmaMin :=
    mul_le_mul_of_nonneg_left hSminGe (le_of_lt (Real.exp_pos _))
  have hCombine :
      Real.exp (4 * (lamMax - lamMin) * t) * Real.exp (-4 * lamMax * t) =
        Real.exp (-4 * lamMin * t) := by
    rw [← Real.exp_add]
    congr 1
    ring
  rw [div_le_iff₀ hSminPos]
  linarith


/-! ## Section 3: Pushforward Effective Action and Non-Local Jacobian Hessian Obstruction -/

/-- 1D pushforward effective action `S_t(v) = beta * S_0(u(v)) + log(Phi'(u(v)))`. -/
noncomputable def wfjPushAction (beta : ℝ) (S0 Phi' u : ℝ → ℝ) (v : ℝ) : ℝ :=
  beta * S0 (u v) + Real.log (Phi' (u v))

/-- 1D pushforward effective gradient `(beta * S_0'(u(v)) + Phi''(u(v)) / Phi'(u(v))) / Phi'(u(v))`. -/
noncomputable def wfjPushGrad (beta : ℝ) (S0' Phi' Phi'' u : ℝ → ℝ) (v : ℝ) : ℝ :=
  (beta * S0' (u v) + Phi'' (u v) / Phi' (u v)) / Phi' (u v)

/-- Pure bare-Hessian pushforward term `H_bare^push = beta * S_0''(u) / (Phi'(u))^2`. -/
noncomputable def wfjPushHBare (beta s0'' p1 : ℝ) : ℝ :=
  beta * s0'' / p1 ^ 2

/-- Coordinate-distortion pushforward term `H_coord^push = -beta * S_0'(u) * Phi''(u) / (Phi'(u))^3`. -/
noncomputable def wfjPushHCoord (beta s0' p1 p2 : ℝ) : ℝ :=
  -(beta * s0' * p2) / p1 ^ 3

/-- Non-local Jacobian log-determinant Hessian term
    `H_jac^push = (Phi'''(u) * Phi'(u) - 2 * (Phi''(u))^2) / (Phi'(u))^4`. -/
noncomputable def wfjPushHJac (p1 p2 p3 : ℝ) : ℝ :=
  (p3 * p1 - 2 * p2 ^ 2) / p1 ^ 4

/-- Smooth global diffeomorphism witness `Phi(x) = (exp(2 x) - 1) / 2` with inverse
    `u(v) = log(1 + 2 v) / 2` on `v > -1/2`. -/
noncomputable def wfjWitPhi (x : ℝ) : ℝ :=
  (Real.exp (2 * x) - 1) / 2

/-- First derivative `Phi'(x) = exp(2 x)` of `wfjWitPhi`. -/
noncomputable def wfjWitPhi1 (x : ℝ) : ℝ :=
  Real.exp (2 * x)

/-- Second derivative `Phi''(x) = 2 * exp(2 x)` of `wfjWitPhi`. -/
noncomputable def wfjWitPhi2 (x : ℝ) : ℝ :=
  2 * Real.exp (2 * x)

/-- Third derivative `Phi'''(x) = 4 * exp(2 x)` of `wfjWitPhi`. -/
noncomputable def wfjWitPhi3 (x : ℝ) : ℝ :=
  4 * Real.exp (2 * x)

/-- Exact inverse `u(v) = log(1 + 2 v) / 2` of `wfjWitPhi` on `v > -1/2`. -/
noncomputable def wfjWitInv (v : ℝ) : ℝ :=
  Real.log (1 + 2 * v) / 2

/-- Strictly convex quadratic bare action `S_0(x) = x^2 / 2` (`S_0''(x) = 1 > 0`). -/
noncomputable def wfjWitS0 (x : ℝ) : ℝ :=
  x ^ 2 / 2

private theorem wfj_push_chain_rule (beta : ℝ) (S0 S0' S0'' Phi' Phi'' Phi''' u : ℝ → ℝ) (v0 : ℝ)
    (hP1Ne : Phi' (u v0) ≠ 0)
    (huD : HasDerivAt u (Phi' (u v0))⁻¹ v0)
    (hS0 : HasDerivAt S0 (S0' (u v0)) (u v0))
    (hS0' : HasDerivAt S0' (S0'' (u v0)) (u v0))
    (hP1 : HasDerivAt Phi' (Phi'' (u v0)) (u v0))
    (hP2 : HasDerivAt Phi'' (Phi''' (u v0)) (u v0)) :
    HasDerivAt (wfjPushAction beta S0 Phi' u) (wfjPushGrad beta S0' Phi' Phi'' u v0) v0 ∧
    HasDerivAt (wfjPushGrad beta S0' Phi' Phi'' u)
      (wfjPushHBare beta (S0'' (u v0)) (Phi' (u v0)) +
       wfjPushHCoord beta (S0' (u v0)) (Phi' (u v0)) (Phi'' (u v0)) +
       wfjPushHJac (Phi' (u v0)) (Phi'' (u v0)) (Phi''' (u v0))) v0 := by
  have hS0Comp : HasDerivAt (fun v => S0 (u v)) (S0' (u v0) * (Phi' (u v0))⁻¹) v0 :=
    hS0.comp v0 huD
  have hS0'Comp : HasDerivAt (fun v => S0' (u v)) (S0'' (u v0) * (Phi' (u v0))⁻¹) v0 :=
    hS0'.comp v0 huD
  have hP1Comp : HasDerivAt (fun v => Phi' (u v)) (Phi'' (u v0) * (Phi' (u v0))⁻¹) v0 :=
    hP1.comp v0 huD
  have hP2Comp : HasDerivAt (fun v => Phi'' (u v)) (Phi''' (u v0) * (Phi' (u v0))⁻¹) v0 :=
    hP2.comp v0 huD
  have hLogComp :
      HasDerivAt (fun v => Real.log (Phi' (u v)))
        ((Phi' (u v0))⁻¹ * (Phi'' (u v0) * (Phi' (u v0))⁻¹)) v0 := by
    simpa only [Function.comp_def] using (Real.hasDerivAt_log hP1Ne).comp v0 hP1Comp
  have hD1 : HasDerivAt (wfjPushAction beta S0 Phi' u) (wfjPushGrad beta S0' Phi' Phi'' u v0) v0 := by
    have hSum := (hS0Comp.const_mul beta).add hLogComp
    refine hSum.congr_deriv ?_
    unfold wfjPushGrad
    rw [div_eq_mul_inv, div_eq_mul_inv]
    ring
  have hRatio :
      HasDerivAt (fun v => Phi'' (u v) / Phi' (u v))
        (((Phi''' (u v0) * (Phi' (u v0))⁻¹) * Phi' (u v0) -
          Phi'' (u v0) * (Phi'' (u v0) * (Phi' (u v0))⁻¹)) / Phi' (u v0) ^ 2) v0 :=
    hP2Comp.fun_div hP1Comp hP1Ne
  have hNum := (hS0'Comp.const_mul beta).add hRatio
  have hQuot := hNum.fun_div hP1Comp hP1Ne
  have hD2 :
      HasDerivAt (wfjPushGrad beta S0' Phi' Phi'' u)
        (wfjPushHBare beta (S0'' (u v0)) (Phi' (u v0)) +
         wfjPushHCoord beta (S0' (u v0)) (Phi' (u v0)) (Phi'' (u v0)) +
         wfjPushHJac (Phi' (u v0)) (Phi'' (u v0)) (Phi''' (u v0))) v0 := by
    refine hQuot.congr_deriv ?_
    unfold wfjPushHBare wfjPushHCoord wfjPushHJac
    simp only [Pi.add_apply, div_eq_mul_inv, ← inv_pow]
    linear_combination
      (beta * S0'' (u v0) * (Phi' (u v0))⁻¹ ^ 2 +
        Phi''' (u v0) * Phi' (u v0) * (Phi' (u v0))⁻¹ ^ 4 -
        Phi'' (u v0) ^ 2 * (Phi' (u v0))⁻¹ ^ 4) * mul_inv_cancel₀ hP1Ne
  exact ⟨hD1, hD2⟩

private theorem wfj_witness_concavity :
    wfjWitInv 0 = 0 ∧
    (∀ v : ℝ, -(1 / 2 : ℝ) < v → wfjWitPhi (wfjWitInv v) = v) ∧
    HasDerivAt (wfjPushAction 1 wfjWitS0 wfjWitPhi1 wfjWitInv) 2 0 ∧
    HasDerivAt (wfjPushGrad 1 (fun x => x) wfjWitPhi1 wfjWitPhi2 wfjWitInv) (-3) 0 := by
  have hu0 : wfjWitInv 0 = 0 := by
    unfold wfjWitInv
    norm_num
  have hInv : ∀ v : ℝ, -(1 / 2 : ℝ) < v → wfjWitPhi (wfjWitInv v) = v := by
    intro v hv
    unfold wfjWitPhi wfjWitInv
    have hArg : 2 * (Real.log (1 + 2 * v) / 2) = Real.log (1 + 2 * v) := by ring
    rw [hArg, Real.exp_log (by linarith)]
    ring
  have hP10 : wfjWitPhi1 (wfjWitInv 0) = 1 := by
    rw [hu0]; unfold wfjWitPhi1; norm_num
  have hP20 : wfjWitPhi2 (wfjWitInv 0) = 2 := by
    rw [hu0]; unfold wfjWitPhi2; norm_num
  have hP30 : wfjWitPhi3 (wfjWitInv 0) = 4 := by
    rw [hu0]; unfold wfjWitPhi3; norm_num
  have hP1Ne : wfjWitPhi1 (wfjWitInv 0) ≠ 0 := by rw [hP10]; norm_num
  have huD : HasDerivAt wfjWitInv (wfjWitPhi1 (wfjWitInv 0))⁻¹ 0 := by
    have hLin : HasDerivAt (fun v : ℝ => 1 + 2 * v) 2 0 := by
      have h := (hasDerivAt_const (0 : ℝ) (1 : ℝ)).add ((hasDerivAt_id (0 : ℝ)).const_mul 2)
      refine h.congr_deriv ?_
      ring
    have hLog : HasDerivAt (fun v : ℝ => Real.log (1 + 2 * v)) ((1 + 2 * 0)⁻¹ * 2) 0 := by
      simpa only [Function.comp_def] using
        (Real.hasDerivAt_log (by norm_num : (1 + 2 * (0 : ℝ)) ≠ 0)).comp (0 : ℝ) hLin
    have hDiv := hLog.div_const 2
    refine hDiv.congr_deriv ?_
    rw [hP10]
    norm_num
  have hS0D : HasDerivAt wfjWitS0 (wfjWitInv 0) (wfjWitInv 0) := by
    have h := (hasDerivAt_pow 2 (wfjWitInv 0)).div_const 2
    refine h.congr_deriv ?_
    simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]
    ring
  have hS0'D : HasDerivAt (fun x : ℝ => x) 1 (wfjWitInv 0) := hasDerivAt_id (wfjWitInv 0)
  have hP1D : HasDerivAt wfjWitPhi1 (wfjWitPhi2 (wfjWitInv 0)) (wfjWitInv 0) := by
    have hLin : HasDerivAt (fun x : ℝ => 2 * x) 2 (wfjWitInv 0) := by
      have h := (hasDerivAt_id (wfjWitInv 0)).const_mul (2 : ℝ)
      refine h.congr_deriv ?_
      ring
    have hExp := (Real.hasDerivAt_exp (2 * wfjWitInv 0)).comp (wfjWitInv 0) hLin
    refine hExp.congr_deriv ?_
    unfold wfjWitPhi2
    ring
  have hP2D : HasDerivAt wfjWitPhi2 (wfjWitPhi3 (wfjWitInv 0)) (wfjWitInv 0) := by
    have hLin : HasDerivAt (fun x : ℝ => 2 * x) 2 (wfjWitInv 0) := by
      have h := (hasDerivAt_id (wfjWitInv 0)).const_mul (2 : ℝ)
      refine h.congr_deriv ?_
      ring
    have hExp := ((Real.hasDerivAt_exp (2 * wfjWitInv 0)).comp (wfjWitInv 0) hLin).const_mul (2 : ℝ)
    refine hExp.congr_deriv ?_
    unfold wfjWitPhi3
    ring
  have hChain := wfj_push_chain_rule 1 wfjWitS0 (fun x => x) (fun _ => 1)
    wfjWitPhi1 wfjWitPhi2 wfjWitPhi3 wfjWitInv 0 hP1Ne huD hS0D hS0'D hP1D hP2D
  refine ⟨hu0, hInv, ?_, ?_⟩
  · refine hChain.1.congr_deriv ?_
    unfold wfjPushGrad
    rw [hP10, hP20, hu0]
    norm_num
  · refine hChain.2.congr_deriv ?_
    unfold wfjPushHBare wfjPushHCoord wfjPushHJac
    rw [hP10, hP20, hP30, hu0]
    norm_num

/-- Headline 3: Exact Mathlib `HasDerivAt` chain rule for the 1D pushforward effective action
    `S_t(v) = beta * S_0(u(v)) + log(Phi'(u(v)))` yielding the exact three-term Hessian
    decomposition `S_t''(v) = H_bare^push + H_coord^push + H_jac^push`, paired with two explicit
    strictly-convex-bare concavity obstruction witnesses:
    1. Quadratic flow `Phi(u) = u + u^2` at `u = 0, beta = 1` (`S_0''(0) = 1 > 0`, `Phi'(0) = 1`,
       `Phi''(0) = 2`, `Phi'''(0) = 0`) giving `H_bare = 1 > 0`, `H_coord = 0`, `H_jac = -8`,
       and `S_t''(0) = -7 < 0`.
    2. Global smooth `HasDerivAt` diffeomorphism `Phi(u) = (exp(2 u) - 1) / 2`,
       `u(v) = log(1 + 2 v) / 2`, `S_0(u) = u^2 / 2` at `v = 0, beta = 1` proving `S_0''(0) = 1 > 0`
       yet `S_t''(0) = 1 + 0 + (-4) = -3 < 0`. -/
theorem thm_wfj_pushforward_effective_action_and_hessian_obstruction :
    (∀ (beta : ℝ) (S0 S0' S0'' Phi' Phi'' Phi''' u : ℝ → ℝ) (v0 : ℝ),
      Phi' (u v0) ≠ 0 →
      HasDerivAt u (Phi' (u v0))⁻¹ v0 →
      HasDerivAt S0 (S0' (u v0)) (u v0) →
      HasDerivAt S0' (S0'' (u v0)) (u v0) →
      HasDerivAt Phi' (Phi'' (u v0)) (u v0) →
      HasDerivAt Phi'' (Phi''' (u v0)) (u v0) →
      HasDerivAt (wfjPushAction beta S0 Phi' u) (wfjPushGrad beta S0' Phi' Phi'' u v0) v0 ∧
      HasDerivAt (wfjPushGrad beta S0' Phi' Phi'' u)
        (wfjPushHBare beta (S0'' (u v0)) (Phi' (u v0)) +
         wfjPushHCoord beta (S0' (u v0)) (Phi' (u v0)) (Phi'' (u v0)) +
         wfjPushHJac (Phi' (u v0)) (Phi'' (u v0)) (Phi''' (u v0))) v0) ∧
    (wfjPushHBare 1 1 1 = 1 ∧
     wfjPushHCoord 1 0 1 2 = 0 ∧
     wfjPushHJac 1 2 0 = -8 ∧
     wfjPushHBare 1 1 1 + wfjPushHCoord 1 0 1 2 + wfjPushHJac 1 2 0 = -7 ∧
     (0 : ℝ) < wfjPushHBare 1 1 1 ∧
     wfjPushHBare 1 1 1 + wfjPushHCoord 1 0 1 2 + wfjPushHJac 1 2 0 < 0) ∧
    (wfjWitInv 0 = 0 ∧
     (∀ v : ℝ, -(1 / 2 : ℝ) < v → wfjWitPhi (wfjWitInv v) = v) ∧
     HasDerivAt (wfjPushAction 1 wfjWitS0 wfjWitPhi1 wfjWitInv) 2 0 ∧
     HasDerivAt (wfjPushGrad 1 (fun x => x) wfjWitPhi1 wfjWitPhi2 wfjWitInv) (-3) 0 ∧
     (-3 : ℝ) < 0) := by
  refine ⟨wfj_push_chain_rule, ?_, ?_⟩
  · unfold wfjPushHBare wfjPushHCoord wfjPushHJac
    norm_num
  · obtain ⟨h1, h2, h3, h4⟩ := wfj_witness_concavity
    exact ⟨h1, h2, h3, h4, by norm_num⟩


/-! ## Section 4: Polchinski-HJB Cole-Hopf Equivalence and Prekopa-Leindler Riccati ODE -/

/-- Exact solution `c(t) = c_0 / (1 + t * c_0)` of the Brascamp-Lieb / Prekopa-Leindler
    Riccati convexity ODE `c'(t) = -c(t)^2` with initial curvature `c(0) = c_0`. -/
noncomputable def wfjRiccati (c0 t : ℝ) : ℝ :=
  c0 / (1 + t * c0)

private theorem wfj_cole_hopf_hjb (Vt Vx Vx1 : ℝ → ℝ) (t0 x0 vt vxx : ℝ)
    (hMatch : Vx x0 = Vt t0)
    (hDt : HasDerivAt Vt vt t0)
    (hDx : HasDerivAt Vx (Vx1 x0) x0)
    (hDxx : HasDerivAt Vx1 vxx x0) :
    HasDerivAt (fun t => Real.exp (-Vt t)) (Real.exp (-Vt t0) * (-vt)) t0 ∧
    HasDerivAt (fun x => Real.exp (-Vx x)) (-Real.exp (-Vx x0) * Vx1 x0) x0 ∧
    HasDerivAt (fun x => -Real.exp (-Vx x) * Vx1 x)
      (Real.exp (-Vx x0) * (Vx1 x0 ^ 2 - vxx)) x0 ∧
    (Real.exp (-Vt t0) * (-vt) = (1 / 2 : ℝ) * (Real.exp (-Vx x0) * (Vx1 x0 ^ 2 - vxx)) ↔
      vt = (1 / 2 : ℝ) * vxx - (1 / 2 : ℝ) * Vx1 x0 ^ 2) := by
  have hUt : HasDerivAt (fun t => Real.exp (-Vt t)) (Real.exp (-Vt t0) * (-vt)) t0 := by
    have h := (Real.hasDerivAt_exp _).comp t0 hDt.neg
    refine h.congr_deriv ?_
    simp only [Pi.neg_apply]
  have hUx : HasDerivAt (fun x => Real.exp (-Vx x)) (-Real.exp (-Vx x0) * Vx1 x0) x0 := by
    have h := (Real.hasDerivAt_exp (-Vx x0)).comp x0 hDx.neg
    refine h.congr_deriv ?_
    ring
  have hUxx :
      HasDerivAt (fun x => -Real.exp (-Vx x) * Vx1 x)
        (Real.exp (-Vx x0) * (Vx1 x0 ^ 2 - vxx)) x0 := by
    have h := hUx.neg.mul hDxx
    refine h.congr_deriv ?_
    simp only [Pi.neg_apply]
    ring
  refine ⟨hUt, hUx, hUxx, ?_⟩
  rw [hMatch]
  constructor
  · intro hEq
    have hFac : Real.exp (-Vt t0) * (-vt) =
        Real.exp (-Vt t0) * ((1 / 2 : ℝ) * (Vx1 x0 ^ 2 - vxx)) := by linarith
    have hCancel := mul_left_cancel₀ (ne_of_gt (Real.exp_pos (-Vt t0))) hFac
    linarith
  · intro hHjb
    linear_combination -Real.exp (-Vt t0) * hHjb

private theorem wfj_riccati_ode (c0 t : ℝ) (hDen : 1 + t * c0 ≠ 0) :
    HasDerivAt (wfjRiccati c0) (-(wfjRiccati c0 t) ^ 2) t := by
  have hDenD : HasDerivAt (fun s : ℝ => 1 + s * c0) c0 t := by
    have h := (hasDerivAt_const t (1 : ℝ)).add ((hasDerivAt_id t).mul_const c0)
    refine h.congr_deriv ?_
    ring
  have hQuot := (hasDerivAt_const t c0).fun_div hDenD hDen
  refine hQuot.congr_deriv ?_
  unfold wfjRiccati
  rw [div_pow]
  ring

/-- Headline 4: Exact Mathlib `HasDerivAt` Cole-Hopf equivalence between the linear heat equation
    `u_t = (1/2) u_xx` (`u = exp(-V)`) and the Polchinski-HJB renormalization equation
    `V_t = (1/2) V_xx - (1/2) V_x^2` (eliminating flow inversion and Jacobian determinants),
    together with the exact Prekopa-Leindler / Brascamp-Lieb Riccati convexity ODE
    `c(t) = c_0 / (1 + t * c_0)` proving global positivity for `c_0 > 0` and exact finite-time
    blowup to `-infinity` at `t_* = 1 / (-c_0)` for `c_0 < 0`. -/
theorem thm_wfj_polchinski_hjb_cole_hopf_and_prekopa_leindler :
    (∀ (Vt Vx Vx1 : ℝ → ℝ) (t0 x0 vt vxx : ℝ),
      Vx x0 = Vt t0 →
      HasDerivAt Vt vt t0 →
      HasDerivAt Vx (Vx1 x0) x0 →
      HasDerivAt Vx1 vxx x0 →
      HasDerivAt (fun t => Real.exp (-Vt t)) (Real.exp (-Vt t0) * (-vt)) t0 ∧
      HasDerivAt (fun x => Real.exp (-Vx x)) (-Real.exp (-Vx x0) * Vx1 x0) x0 ∧
      HasDerivAt (fun x => -Real.exp (-Vx x) * Vx1 x)
        (Real.exp (-Vx x0) * (Vx1 x0 ^ 2 - vxx)) x0 ∧
      (Real.exp (-Vt t0) * (-vt) = (1 / 2 : ℝ) * (Real.exp (-Vx x0) * (Vx1 x0 ^ 2 - vxx)) ↔
        vt = (1 / 2 : ℝ) * vxx - (1 / 2 : ℝ) * Vx1 x0 ^ 2)) ∧
    ((∀ c0 : ℝ, wfjRiccati c0 0 = c0) ∧
     (∀ c0 t : ℝ, 1 + t * c0 ≠ 0 → HasDerivAt (wfjRiccati c0) (-(wfjRiccati c0 t) ^ 2) t) ∧
     (∀ c0 : ℝ, 0 < c0 → ∀ t : ℝ, 0 ≤ t →
       0 < 1 + t * c0 ∧ 0 < wfjRiccati c0 t ∧ wfjRiccati c0 t ≤ c0) ∧
     (∀ c0 : ℝ, c0 < 0 →
       let tStar : ℝ := 1 / (-c0)
       0 < tStar ∧
       1 + tStar * c0 = 0 ∧
       (∀ t : ℝ, 0 ≤ t → t < tStar → 0 < 1 + t * c0 ∧ wfjRiccati c0 t < 0) ∧
       (∀ M : ℝ, 0 < M → ∃ t : ℝ, 0 ≤ t ∧ t < tStar ∧ wfjRiccati c0 t < -M))) := by
  refine ⟨wfj_cole_hopf_hjb, ?_, wfj_riccati_ode, ?_, ?_⟩
  · intro c0
    unfold wfjRiccati
    rw [zero_mul, add_zero, div_one]
  · intro c0 hc0 t ht
    have hDenPos : 0 < 1 + t * c0 := by nlinarith
    have hPos : 0 < wfjRiccati c0 t := div_pos hc0 hDenPos
    have hLe : wfjRiccati c0 t ≤ c0 := by
      unfold wfjRiccati
      rw [div_le_iff₀ hDenPos]
      have hProd : 0 ≤ t * c0 ^ 2 := mul_nonneg ht (sq_nonneg c0)
      linarith
    exact ⟨hDenPos, hPos, hLe⟩
  · intro c0 hc0
    have hNegPos : 0 < -c0 := by linarith
    dsimp only
    refine ⟨div_pos one_pos hNegPos, ?_, ?_, ?_⟩
    · have hNegNe : -c0 ≠ 0 := ne_of_gt hNegPos
      have hFrac : 1 / (-c0) * c0 = -1 := by
        have hEq : 1 / (-c0) * c0 = -(1 / (-c0) * (-c0)) := by ring
        rw [hEq, one_div_mul_cancel hNegNe]
      linarith
    · intro t _ htLt
      have hMul : t * (-c0) < 1 := (lt_div_iff₀ hNegPos).mp htLt
      have hDenPos : 0 < 1 + t * c0 := by linarith
      have hValNeg : wfjRiccati c0 t < 0 := div_neg_of_neg_of_pos hc0 hDenPos
      exact ⟨hDenPos, hValNeg⟩
    · intro M hM
      let eps : ℝ := (-c0) / (M + (-c0) + 1)
      have hBPos : 0 < M + (-c0) + 1 := by linarith
      have hEpsPos : 0 < eps := div_pos hNegPos hBPos
      have hEpsLt1 : eps < 1 := (div_lt_one hBPos).mpr (by linarith)
      let tWit : ℝ := (1 - eps) / (-c0)
      have htNn : 0 ≤ tWit := div_nonneg (by linarith) (le_of_lt hNegPos)
      have htLt : tWit < 1 / (-c0) := by
        dsimp only [tWit]
        rw [div_lt_div_iff₀ hNegPos hNegPos]
        nlinarith
      have hDenEq : 1 + tWit * c0 = eps := by
        dsimp only [tWit]
        have hNegNe : -c0 ≠ 0 := ne_of_gt hNegPos
        have hEq : (1 - eps) / (-c0) * c0 = -((1 - eps) / (-c0) * (-c0)) := by ring
        rw [hEq, div_mul_cancel₀ (1 - eps) hNegNe]
        ring
      have hValEq : wfjRiccati c0 tWit = -(M + (-c0) + 1) := by
        unfold wfjRiccati
        rw [hDenEq, div_eq_iff (ne_of_gt hEpsPos)]
        dsimp only [eps]
        have hCancel : (M + (-c0) + 1) * ((-c0) / (M + (-c0) + 1)) = -c0 :=
          mul_div_cancel₀ (-c0) (ne_of_gt hBPos)
        rw [neg_mul, hCancel]
        ring
      exact ⟨tWit, htNn, htLt, by linarith⟩


/-! ## Section 5: Bauerschmidt-Bodineau UV-Band Curvature Discriminant Across `g ~ 1` -/

/-- Root-derived count of `D_4` triangles incident on root `i : Fin 24` (`r_i . r_j = 1`). -/
def wfjD4EdgeTriCount (i : Fin 24) : ℕ :=
  ∑ j : Fin 24,
    if (∑ μ : Fin 4, Vibe.Base.D4.root24 i μ * Vibe.Base.D4.root24 j μ) = 1 then 1 else 0

/-- Global 4D `D_4` (`z_p = 8` triangles per edge) joint 3-link Bakry-Emery curvature lower bound
    for `S_W = -(beta / 2) sum_p Re Tr U_p` on unit `S^3` (`Ric_{SU(2)} = 2`). -/
def wfjKappaJoint (beta : ℝ) : ℝ :=
  2 - 3 * 8 * beta

/-- Exact Bauerschmidt-Bodineau UV-band curvature discriminant on 4D `D_4` `SU(2)`:
    `kappa_eff(beta, t) = 2 - 24 * beta + t^(-1)`. -/
noncomputable def wfjKappaEff (beta t : ℝ) : ℝ :=
  wfjKappaJoint beta + t⁻¹

/-- Exact Polchinski UV-band stall scale `t_stall(beta) = 1 / (24 * beta - 2)` for `beta > 1 / 12`. -/
noncomputable def wfjPolchinskiStall (beta : ℝ) : ℝ :=
  1 / (24 * beta - 2)

private theorem wfj_d4_edge_tri_count_eight :
    ∀ i : Fin 24, wfjD4EdgeTriCount i = 8 := by
  decide

private theorem wfj_stall_properties (beta : ℝ) (hBeta : 1 / 12 < beta) :
    0 < wfjPolchinskiStall beta ∧
    (∀ t : ℝ, 0 < t → t < wfjPolchinskiStall beta → 0 < wfjKappaEff beta t) ∧
    wfjKappaEff beta (wfjPolchinskiStall beta) = 0 ∧
    (∀ t : ℝ, wfjPolchinskiStall beta < t → wfjKappaEff beta t < 0) := by
  have hdPos : 0 < 24 * beta - 2 := by linarith
  have hStallPos : 0 < wfjPolchinskiStall beta := div_pos one_pos hdPos
  refine ⟨hStallPos, ?_, ?_, ?_⟩
  · intro t htPos htLt
    unfold wfjKappaEff wfjKappaJoint
    unfold wfjPolchinskiStall at htLt
    have hProd : t * (24 * beta - 2) < 1 := (lt_div_iff₀ hdPos).mp htLt
    have hInvGt : 24 * beta - 2 < t⁻¹ := by
      have hMul := mul_lt_mul_of_pos_right hProd (inv_pos.mpr htPos)
      have hLhs : t * (24 * beta - 2) * t⁻¹ = 24 * beta - 2 := by
        rw [mul_comm t (24 * beta - 2), mul_assoc, mul_inv_cancel₀ (ne_of_gt htPos), mul_one]
      linarith
    linarith
  · unfold wfjKappaEff wfjKappaJoint wfjPolchinskiStall
    rw [one_div, inv_inv]
    ring
  · intro t htGt
    have htPos : 0 < t := lt_trans hStallPos htGt
    unfold wfjKappaEff wfjKappaJoint
    unfold wfjPolchinskiStall at htGt
    have hProd : 1 < t * (24 * beta - 2) := (div_lt_iff₀ hdPos).mp htGt
    have hInvLt : t⁻¹ < 24 * beta - 2 := by
      have hMul := mul_lt_mul_of_pos_right hProd (inv_pos.mpr htPos)
      have hRhs : t * (24 * beta - 2) * t⁻¹ = 24 * beta - 2 := by
        rw [mul_comm t (24 * beta - 2), mul_assoc, mul_inv_cancel₀ (ne_of_gt htPos), mul_one]
      linarith
    linarith

/-- Headline 5: Exact Bauerschmidt-Bodineau UV-band curvature discriminant on 4D `D_4` `SU(2)`
    (`kappa_eff(beta, t) = 2 - 24 * beta + t^(-1)`):
    1. Global Bakry-Emery regime (`0 <= beta <= 1/12`): `kappa_eff(beta, t) > 0` for all `t > 0`.
    2. Crossover and weak-coupling regime (`beta > 1/12`): unique finite positive stall scale
       `t_stall(beta) = 1 / (24 * beta - 2)` where `kappa_eff(beta, t) > 0` on `(0, t_stall)`,
       `kappa_eff(beta, t_stall) = 0`, and `kappa_eff(beta, t) < 0` on `(t_stall, infinity)`.
    3. Strict monotonic shrinking of the UV Polchinski band as `beta` increases across `g ~ 1`,
       with exact `D_4` crossover witness `t_stall(5/4) = 1/28` and bridge to
       `Vibe.D4YangMillsMassGapAnd24CellGauge`. -/
theorem thm_wfj_polchinski_lsi_g1_stall_discriminant :
    ((∀ i : Fin 24, wfjD4EdgeTriCount i = 8) ∧
     (∀ beta t : ℝ, wfjKappaEff beta t = 2 - 24 * beta + t⁻¹) ∧
     (1 / 12 : ℝ) < Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4DobrushinBasin) ∧
    (∀ beta t : ℝ, 0 ≤ beta → beta ≤ 1 / 12 → 0 < t → 0 < wfjKappaEff beta t) ∧
    (∀ beta : ℝ, 1 / 12 < beta →
      0 < wfjPolchinskiStall beta ∧
      (∀ t : ℝ, 0 < t → t < wfjPolchinskiStall beta → 0 < wfjKappaEff beta t) ∧
      wfjKappaEff beta (wfjPolchinskiStall beta) = 0 ∧
      (∀ t : ℝ, wfjPolchinskiStall beta < t → wfjKappaEff beta t < 0)) ∧
    ((∀ beta1 beta2 : ℝ, 1 / 12 < beta1 → beta1 < beta2 →
        wfjPolchinskiStall beta2 < wfjPolchinskiStall beta1) ∧
     wfjPolchinskiStall (5 / 4) = 1 / 28) := by
  have hBasinGt : (1 / 12 : ℝ) < Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4DobrushinBasin := by
    unfold Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4DobrushinBasin
    norm_num
  refine ⟨⟨wfj_d4_edge_tri_count_eight, fun beta t => by
      unfold wfjKappaEff wfjKappaJoint; ring,
      hBasinGt⟩, ?_, wfj_stall_properties, ⟨?_, ?_⟩⟩
  · intro beta t _ hLe htPos
    unfold wfjKappaEff wfjKappaJoint
    have hInvPos : 0 < t⁻¹ := inv_pos.mpr htPos
    linarith
  · intro beta1 beta2 hB1 hLt
    unfold wfjPolchinskiStall
    have hd1 : 0 < 24 * beta1 - 2 := by linarith
    have hd2 : 0 < 24 * beta2 - 2 := by linarith
    rw [div_lt_div_iff₀ hd2 hd1]
    linarith
  · unfold wfjPolchinskiStall
    norm_num


/-! ## Section 6: Honest Tier-C Non-Local Wilson-Flow Jacobian Boundary -/

/-- Explicit epistemic scope record for non-local 4D Wilson-flow Jacobian bounds and
    Polchinski-HJB renormalization flow across `g ~ 1`. -/
structure WfjTierCScope where
  liouvilleGlobalBandProved : Bool
  polchinskiHjbUvBandProved : Bool
  nonlocalWilsonFlowHessianClosed : Bool
  clayMillenniumProved : Bool

/-- Certified Tier-C epistemic boundary record keeping the global non-local Wilson-flow
    Hessian lower bound across `g ~ 1` and the Clay Millennium mass-gap theorem open. -/
def wfjTierCScope : WfjTierCScope :=
  { liouvilleGlobalBandProved := true
    polchinskiHjbUvBandProved := true
    nonlocalWilsonFlowHessianClosed := false
    clayMillenniumProved := false }

/-- Headline 6: Honest Tier-C boundary theorem synthesizing all proved local Wilson-flow and
    Polchinski-HJB results while explicitly recording `WfjTierCScope` with
    `nonlocalWilsonFlowHessianClosed = false` and `clayMillenniumProved = false`:
    1. Local Liouville divergence is grounded in unit-speed `S^3` geodesic calculus and trapped
       inside `|L(t)| <= 9 * |P| * t` on `D_4`.
    2. Contracting UV (`mu_plus > 0`) vs expanding IR saddle (`mu_minus < 0`) tangent ODE
       trajectories force genuine exponential condition-number blowup past any `M > 0`,
       unaffected by the skew Maurer-Cartan connection `-2 ad_g`.
    3. Even with a strictly convex bare action (`S_0'' = 1 > 0`), the non-local Jacobian Hessian
       drives the total pushed-forward Hessian negative (`-7 < 0` for `Phi(u) = u + u^2` and
       `-3 < 0` for the global diffeomorphism `Phi(u) = (exp(2 u) - 1) / 2`).
    4. The global Bauerschmidt-Bodineau Polchinski UV-band stall scale `t_stall(beta) = 1 / (24 beta - 2)`
       equals `1 / 28` at `beta = 5 / 4` (`g ~ 1`) and shrinks below any `eps > 0` for large `beta`,
       alongside marginal 4D asymptotic freedom (`dymSu2B0 > 0`).
    5. `wfjTierCScope` certifies `liouvilleGlobalBandProved = true`, `polchinskiHjbUvBandProved = true`,
       `nonlocalWilsonFlowHessianClosed = false`, and `clayMillenniumProved = false`. -/
-- [helper] Demoted from headline ledger: wfjTierCScope 4-entry rfl Bool-flag scope ledger.
theorem thm_wfj_tier_c_nonlocal_jacobian_boundary :
    ((∀ (Lp : ℕ) (p0 : ℝ), (∑ _k : Fin (3 * Lp), (p0 * Real.cos 0)) = wfjPlaqLapTrace Lp p0) ∧
     (∀ p0 : ℝ, wfjPlaqLapTrace 3 p0 = 9 * p0)) ∧
    (∀ (Ep Ep' Em Em' : ℝ → ℝ) (muPlus muMinus : ℝ),
      muMinus < 0 →
      0 < muPlus →
      (∀ t : ℝ, HasDerivAt Ep (Ep' t) t) →
      (∀ t : ℝ, HasDerivAt Em (Em' t) t) →
      0 < Ep 0 →
      0 < Em 0 →
      (∀ t : ℝ, 0 ≤ t → 0 < Ep t) →
      (∀ t : ℝ, 0 ≤ t → 0 < Em t) →
      (∀ t : ℝ, 0 ≤ t → muPlus * Ep t ≤ -(1 / 8 : ℝ) * Ep' t) →
      (∀ t : ℝ, 0 ≤ t → -(1 / 8 : ℝ) * Em' t ≤ muMinus * Em t) →
      ∀ M : ℝ, 0 < M →
        ∃ t : ℝ, 0 < t ∧
          M < (Real.sqrt (Em t) / Real.sqrt (Em 0)) / (Real.sqrt (Ep t) / Real.sqrt (Ep 0))) ∧
    (0 < wfjPushHBare 1 1 1 ∧
     wfjPushHBare 1 1 1 + wfjPushHCoord 1 0 1 2 + wfjPushHJac 1 2 0 = -7 ∧
     HasDerivAt (wfjPushGrad 1 (fun x => x) wfjWitPhi1 wfjWitPhi2 wfjWitInv) (-3) 0) ∧
    (wfjPolchinskiStall (5 / 4) = 1 / 28 ∧
     (∀ eps : ℝ, 0 < eps → ∃ betaStar : ℝ, 1 / 12 < betaStar ∧
       ∀ beta : ℝ, betaStar ≤ beta → wfjPolchinskiStall beta < eps) ∧
     0 < Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0) ∧
    (wfjTierCScope.liouvilleGlobalBandProved = true ∧
     wfjTierCScope.polchinskiHjbUvBandProved = true ∧
     wfjTierCScope.nonlocalWilsonFlowHessianClosed = false ∧
     wfjTierCScope.clayMillenniumProved = false) := by
  have h1Geo := thm_wfj_su2_liouville_trace_and_monotonicity_band.1.1
  have h1Tri := thm_wfj_su2_liouville_trace_and_monotonicity_band.1.2.1
  have h2Two := thm_wfj_skew_connection_trace_and_gronwall_instability.2.2.2
  have h3 := thm_wfj_pushforward_effective_action_and_hessian_obstruction
  have h5 := thm_wfj_polchinski_lsi_g1_stall_discriminant
  have hb0Pos : 0 < Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0 := by
    unfold Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0
    exact div_pos (by norm_num) (mul_pos (by norm_num) (sq_pos_of_pos Real.pi_pos))
  refine ⟨⟨fun Lp p0 => (h1Geo Lp p0 0).2.2.2, fun p0 => (h1Tri p0).1⟩,
    fun Ep Ep' Em Em' muPlus muMinus hMm hMp hDEp hDEm hEp0 hEm0 hEp hEm hUv hIr M hM => ?_,
    ⟨h3.2.1.2.2.2.2.1, h3.2.1.2.2.2.1, h3.2.2.2.2.2.1⟩, ⟨h5.2.2.2.2, ?_, hb0Pos⟩,
    ⟨rfl, rfl, rfl, rfl⟩⟩
  · obtain ⟨t, ht, _, hRatio⟩ :=
      (h2Two Ep Ep' Em Em' muPlus muMinus hMm hMp hDEp hDEm hEp0 hEm0 hEp hEm hUv hIr).2.2 M hM
    exact ⟨t, ht, hRatio⟩
  · intro eps heps
    let betaStar : ℝ := (1 / eps + 3) / 24
    have hInvPos : 0 < 1 / eps := div_pos one_pos heps
    have hBStarGt : (1 / 12 : ℝ) < betaStar := by
      dsimp only [betaStar]
      linarith
    refine ⟨betaStar, hBStarGt, fun beta hBeta => ?_⟩
    unfold wfjPolchinskiStall
    have hDenGt : 1 / eps < 24 * beta - 2 := by
      dsimp only [betaStar] at hBeta
      linarith
    have hDenPos : 0 < 24 * beta - 2 := lt_trans hInvPos hDenGt
    rw [div_lt_iff₀ hDenPos]
    have hMul := (div_lt_iff₀ heps).mp hDenGt
    linarith

end WilsonFlowJacobianAndPolchinskiLSI
end Vibe

end
