module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Nat.Factorial.Basic
public import Mathlib.LinearAlgebra.Matrix.NonsingularInverse
public import Vibe.Base.RealAnalysis

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Coupled 4D D4 Lorentz RG, Self-Synchronizing A4 Clocks, and Finite-j Link Gauge

Scope: Constructive proofs of (1) IR-attractive variable-coupling Lorentz RG contraction versus wrong-sign repulsive amplification and directed-Laplacian Ward shift invariance, (2) continuous-time Kuramoto phase-locking Lyapunov descent dV/dt = -sum (dV/dtheta_i)^2 <= 0 with dissipation energy balance, synchronization zero-potential criterion, and exact R_sync^2 = 1 restoration, (3) exact off-axis relativistic Lorentz contraction, time dilation, spacetime phase-area invariance T(v) L_par(v) = T_0 L_0, general unit-vector 3+1D boost metric invariance, and exact 4th-order iterated derivative Taylor jet on the explicit 18-neighbor 3D D4-projected cosine symbol versus 6-neighbor cubic Z3 cosine symbol, (4) exact finite-j Peter-Weyl SU(2) link Hilbert-space dimension 6 * sum_{m=0}^M (m+1)^2 = (M+1)(M+2)(2M+3), exact modified Bessel partial-sum factorial envelope, and explicit factorial-decay geometric tail bounds for M + 1 > beta, and (5) exact discrete Maxwell-Yee Gauss and Bianchi conservation for any commuting difference operators (including D4 face-averaged curl), exact 2-DOF transverse helicity Parseval completeness in R^3, and the exact source-free discrete Proca leapfrog longitudinal Klein-Gordon equation D_{n+1} - 2 D_n + D_{n-1} = dt^2 (Laplacian D_n - m^2 D_n) versus massless static Gauss conservation.
Does not prove: Non-perturbative all-order interacting 4D continuum Lorentz RG convergence, non-perturbative 4D Yang-Mills confinement or continuum mass gap from finite-j quantum links, full interacting 3+1D QED Bethe-Salpeter bound states, or spontaneous global synchronization across topologically wound periodic tori without vortex annihilation.

Five public constructive Lean `4.35.0` headline theorems:
1. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_ir_attractive_lorentz_rg_contraction_and_repulsive_control`
2. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_kuramoto_phase_locking_lyapunov_descent_and_sync_restoration`
3. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_off_axis_lorentz_contraction_time_dilation_and_interval_invariance`
4. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_finite_j_peter_weyl_link_dimension_and_tail_truncation_bound`
5. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_discrete_maxwell_gauss_bianchi_and_transverse_helicity_rank`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace LorentzRGSelfSyncAndFiniteLinkGauge

open Matrix

/-! ## Section 1: Coupled Lorentz RG Contraction, Repulsive Control, and Ward Shift Null Mode -/

/-- Exact exponential RG trajectory `delta_c(t) = delta_c_0 * exp(gamma * t)`. -/
noncomputable def lrflRgFlow (dc0 gamma t : ℝ) : ℝ :=
  dc0 * Real.exp (gamma * t)

private theorem lrfl_rg_hasDerivAt (dc0 gamma t : ℝ) :
    HasDerivAt (lrflRgFlow dc0 gamma) (gamma * lrflRgFlow dc0 gamma t) t := by
  unfold lrflRgFlow
  have hLin : HasDerivAt (fun s : ℝ => gamma * s) gamma t := by
    simpa [mul_one] using (hasDerivAt_id t).const_mul gamma
  have hExp : HasDerivAt (fun s : ℝ => Real.exp (gamma * s)) (Real.exp (gamma * t) * gamma) t :=
    hLin.exp
  have hMul := hExp.const_mul dc0
  refine hMul.congr_deriv ?_
  ring

private theorem lrfl_variable_rg_gronwall (f gammaFn : ℝ → ℝ) (gammaMin tIr : ℝ)
    (hIr : tIr < 0)
    (hDeriv : ∀ t : ℝ, HasDerivAt f (gammaFn t * f t) t)
    (hGe : ∀ t : ℝ, tIr ≤ t → t ≤ 0 → gammaMin ≤ gammaFn t) :
    (f tIr) ^ 2 ≤ (f 0) ^ 2 * Real.exp (2 * gammaMin * tIr) := by
  -- Auxiliary energy g(u) = f(tIr + u)^2 * exp(-2 * gammaMin * (tIr + u)) on u in [0, -tIr]
  let g : ℝ → ℝ := fun u => (f (tIr + u)) ^ 2 * Real.exp (-2 * gammaMin * (tIr + u))
  let g' : ℝ → ℝ := fun u =>
    2 * (gammaFn (tIr + u) - gammaMin) * (f (tIr + u)) ^ 2 *
      Real.exp (-2 * gammaMin * (tIr + u))
  have hGDeriv : ∀ u : ℝ, HasDerivAt g (g' u) u := by
    intro u
    have hShift : HasDerivAt (fun s : ℝ => tIr + s) 1 u := by
      simpa using (hasDerivAt_id u).const_add tIr
    have hF : HasDerivAt (fun s : ℝ => f (tIr + s)) (gammaFn (tIr + u) * f (tIr + u)) u := by
      have hComp := (hDeriv (tIr + u)).comp u hShift
      simpa [Function.comp_def, mul_one] using hComp
    have hFSq : HasDerivAt (fun s : ℝ => (f (tIr + s)) ^ 2)
        (2 * f (tIr + u) * (gammaFn (tIr + u) * f (tIr + u))) u := by
      have h := hF.pow 2
      refine h.congr_deriv ?_
      ring
    have hArg : HasDerivAt (fun s : ℝ => -2 * gammaMin * (tIr + s)) (-2 * gammaMin) u := by
      simpa [mul_one] using hShift.const_mul (-2 * gammaMin)
    have hExp : HasDerivAt (fun s : ℝ => Real.exp (-2 * gammaMin * (tIr + s)))
        (Real.exp (-2 * gammaMin * (tIr + u)) * (-2 * gammaMin)) u := hArg.exp
    have hProd := hFSq.mul hExp
    refine hProd.congr_deriv ?_
    simp only [g']
    ring
  have hDiffDeriv : ∀ u : ℝ, HasDerivAt (fun s => g s - g 0) (g' u) u := fun u =>
    (hGDeriv u).sub_const (g 0)
  have hNonneg : 0 ≤ g (-tIr) - g 0 :=
    Vibe.Base.RealAnalysis.nonneg_of_hasDerivAt_nonneg
      (fun s => g s - g 0) g' (-tIr) (by linarith) (by ring_nf; exact le_rfl) hDiffDeriv
      (fun u hu0 hu1 => by
        have hGap : 0 ≤ gammaFn (tIr + u) - gammaMin := by
          have := hGe (tIr + u) (by linarith) (by linarith)
          linarith
        have hSq : 0 ≤ (f (tIr + u)) ^ 2 := sq_nonneg _
        have hExpPos : 0 ≤ Real.exp (-2 * gammaMin * (tIr + u)) := le_of_lt (Real.exp_pos _)
        simp only [g']
        exact mul_nonneg (mul_nonneg (mul_nonneg (by norm_num) hGap) hSq) hExpPos)
  have hGLe : g 0 ≤ g (-tIr) := by linarith
  simp only [g, add_zero, add_neg_cancel, mul_zero, Real.exp_zero, mul_one] at hGLe
  have hPos : 0 < Real.exp (2 * gammaMin * tIr) := Real.exp_pos _
  have hMul := mul_le_mul_of_nonneg_right hGLe (le_of_lt hPos)
  have hCancel :
      (f tIr) ^ 2 * Real.exp (-2 * gammaMin * tIr) * Real.exp (2 * gammaMin * tIr) = (f tIr) ^ 2 := by
    rw [mul_assoc, ← Real.exp_add]
    have hZero : -2 * gammaMin * tIr + 2 * gammaMin * tIr = 0 := by ring
    rw [hZero, Real.exp_zero, mul_one]
  linarith

/-- Headline 1: Exact IR-attractive Lorentz RG contraction (both exact exponential trajectories
    and variable-coupling nonlinear Gronwall decay `f(t_IR)^2 <= f(0)^2 * exp(2 gamma_min t_IR) < f(0)^2`
    for `gamma_min > 0`, `t_IR < 0`), exact wrong-sign repulsive amplification (`gamma < 0` gives
    `|delta_c(t_IR)| > |delta_c_0|`), and exact Ward coordinate-rescaling zero mode
    `L * (c, ..., c) = 0` for every row-sum-zero directed Laplacian matrix `L`. -/
theorem thm_lrfl_ir_attractive_lorentz_rg_contraction_and_repulsive_control :
    (∀ (dc0 gamma t : ℝ),
      HasDerivAt (lrflRgFlow dc0 gamma) (gamma * lrflRgFlow dc0 gamma t) t) ∧
    (∀ (dc0 gamma tIr : ℝ), 0 < gamma → tIr < 0 → dc0 ≠ 0 →
      |lrflRgFlow dc0 gamma tIr| < |dc0|) ∧
    (∀ (dc0 gamma tIr : ℝ), gamma < 0 → tIr < 0 → dc0 ≠ 0 →
      |dc0| < |lrflRgFlow dc0 gamma tIr|) ∧
    (∀ (f gammaFn : ℝ → ℝ) (gammaMin tIr : ℝ),
      0 < gammaMin → tIr < 0 → f 0 ≠ 0 →
      (∀ t : ℝ, HasDerivAt f (gammaFn t * f t) t) →
      (∀ t : ℝ, tIr ≤ t → t ≤ 0 → gammaMin ≤ gammaFn t) →
      (f tIr) ^ 2 ≤ (f 0) ^ 2 * Real.exp (2 * gammaMin * tIr) ∧
      (f tIr) ^ 2 < (f 0) ^ 2) ∧
    (∀ {n : ℕ} (L : Matrix (Fin n) (Fin n) ℝ) (c : ℝ),
      (∀ i : Fin n, (∑ j : Fin n, L i j) = 0) →
      L *ᵥ (fun _ : Fin n => c) = 0) := by
  refine ⟨lrfl_rg_hasDerivAt, ?_, ?_, ?_, ?_⟩
  · intro dc0 gamma tIr hGamma hIr hNe
    unfold lrflRgFlow
    rw [abs_mul, abs_of_pos (Real.exp_pos _)]
    have hExpLt : Real.exp (gamma * tIr) < 1 := Real.exp_lt_one_iff.mpr (mul_neg_of_pos_of_neg hGamma hIr)
    have hAbsPos : 0 < |dc0| := abs_pos.mpr hNe
    nlinarith
  · intro dc0 gamma tIr hGamma hIr hNe
    unfold lrflRgFlow
    rw [abs_mul, abs_of_pos (Real.exp_pos _)]
    have hExpGt : 1 < Real.exp (gamma * tIr) := Real.one_lt_exp_iff.mpr (mul_pos_of_neg_of_neg hGamma hIr)
    have hAbsPos : 0 < |dc0| := abs_pos.mpr hNe
    nlinarith
  · intro f gammaFn gammaMin tIr hMin hIr hF0 hD hGe
    have hBound := lrfl_variable_rg_gronwall f gammaFn gammaMin tIr hIr hD hGe
    have hExpLt : Real.exp (2 * gammaMin * tIr) < 1 :=
      Real.exp_lt_one_iff.mpr (by nlinarith)
    have hSqPos : 0 < (f 0) ^ 2 := sq_pos_of_ne_zero hF0
    exact ⟨hBound, by nlinarith⟩
  · intro n L c hRow
    ext i
    simp only [Matrix.mulVec, dotProduct, Pi.zero_apply]
    rw [← Finset.sum_mul, hRow i, zero_mul]

/-! ## Section 2: Kuramoto Phase-Locking Lyapunov Descent & Exact R_sync = 1 Restoration -/

/-- Kuramoto phase-locking potential `V(theta) = (1/2) sum_{i,j} K_{ij} (1 - cos(theta_i - theta_j))`. -/
noncomputable def lrflKuramotoPot {N : ℕ} (K : Fin N → Fin N → ℝ) (θ : Fin N → ℝ) : ℝ :=
  (1 / 2 : ℝ) * ∑ i : Fin N, ∑ j : Fin N, K i j * (1 - Real.cos (θ i - θ j))

/-- Kuramoto gradient component `g_i(theta) = sum_j K_{ij} sin(theta_i - theta_j)`. -/
noncomputable def lrflKuramotoGrad {N : ℕ} (K : Fin N → Fin N → ℝ) (θ : Fin N → ℝ) (i : Fin N) : ℝ :=
  ∑ j : Fin N, K i j * Real.sin (θ i - θ j)

/-- Squared Kuramoto order parameter `R_sync(theta)^2 = ((1/N) sum cos)^2 + ((1/N) sum sin)^2`. -/
noncomputable def lrflKuramotoOrderSq {N : ℕ} (θ : Fin N → ℝ) : ℝ :=
  ((1 / (N : ℝ)) * ∑ i : Fin N, Real.cos (θ i)) ^ 2 +
  ((1 / (N : ℝ)) * ∑ i : Fin N, Real.sin (θ i)) ^ 2

private theorem lrfl_kuramoto_pot_nonneg {N : ℕ} (K : Fin N → Fin N → ℝ)
    (hK : ∀ i j : Fin N, 0 ≤ K i j) (θ : Fin N → ℝ) :
    0 ≤ lrflKuramotoPot K θ := by
  unfold lrflKuramotoPot
  refine mul_nonneg (by norm_num) (Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ => ?_)
  exact mul_nonneg (hK i j) (by linarith [Real.cos_le_one (θ i - θ j)])

private theorem lrfl_kuramoto_pot_hasDerivAt {N : ℕ} (K : Fin N → Fin N → ℝ)
    (hSym : ∀ i j : Fin N, K i j = K j i)
    (θ : ℝ → Fin N → ℝ)
    (hFlow : ∀ (t : ℝ) (i : Fin N), HasDerivAt (fun s => θ s i) (-lrflKuramotoGrad K (θ t) i) t)
    (t : ℝ) :
    HasDerivAt (fun s => lrflKuramotoPot K (θ s))
      (-(∑ i : Fin N, (lrflKuramotoGrad K (θ t) i) ^ 2)) t := by
  unfold lrflKuramotoPot
  have hPair : ∀ i j : Fin N,
      HasDerivAt (fun s => K i j * (1 - Real.cos (θ s i - θ s j)))
        (K i j * (Real.sin (θ t i - θ t j) *
          (-lrflKuramotoGrad K (θ t) i - (-lrflKuramotoGrad K (θ t) j)))) t := by
    intro i j
    have hDiff : HasDerivAt (fun s => θ s i - θ s j)
        (-lrflKuramotoGrad K (θ t) i - (-lrflKuramotoGrad K (θ t) j)) t :=
      (hFlow t i).sub (hFlow t j)
    have hCos : HasDerivAt (fun s => Real.cos (θ s i - θ s j))
        (-Real.sin (θ t i - θ t j) * (-lrflKuramotoGrad K (θ t) i - (-lrflKuramotoGrad K (θ t) j))) t :=
      hDiff.cos
    have hOneSub : HasDerivAt (fun s => 1 - Real.cos (θ s i - θ s j))
        (Real.sin (θ t i - θ t j) * (-lrflKuramotoGrad K (θ t) i - (-lrflKuramotoGrad K (θ t) j))) t := by
      have h := (hasDerivAt_const t (1 : ℝ)).sub hCos
      refine h.congr_deriv ?_
      ring
    exact hOneSub.const_mul (K i j)
  have hInner : ∀ i : Fin N,
      HasDerivAt (fun s => ∑ j : Fin N, K i j * (1 - Real.cos (θ s i - θ s j)))
        (∑ j : Fin N, K i j * (Real.sin (θ t i - θ t j) *
          (-lrflKuramotoGrad K (θ t) i - (-lrflKuramotoGrad K (θ t) j)))) t := by
    intro i
    simpa using HasDerivAt.fun_sum (u := (Finset.univ : Finset (Fin N))) (fun j _ => hPair i j)
  have hOuter :
      HasDerivAt (fun s => ∑ i : Fin N, ∑ j : Fin N, K i j * (1 - Real.cos (θ s i - θ s j)))
        (∑ i : Fin N, ∑ j : Fin N, K i j * (Real.sin (θ t i - θ t j) *
          (-lrflKuramotoGrad K (θ t) i - (-lrflKuramotoGrad K (θ t) j)))) t := by
    simpa using HasDerivAt.fun_sum (u := (Finset.univ : Finset (Fin N))) (fun i _ => hInner i)
  have hScaled := hOuter.const_mul (1 / 2 : ℝ)
  refine hScaled.congr_deriv ?_
  have hSplit :
      (∑ i : Fin N, ∑ j : Fin N, K i j * (Real.sin (θ t i - θ t j) *
        (-lrflKuramotoGrad K (θ t) i - (-lrflKuramotoGrad K (θ t) j)))) =
      (∑ i : Fin N, ∑ j : Fin N, -(K i j * Real.sin (θ t i - θ t j) * lrflKuramotoGrad K (θ t) i)) +
      (∑ i : Fin N, ∑ j : Fin N, K i j * Real.sin (θ t i - θ t j) * lrflKuramotoGrad K (θ t) j) := by
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun j _ => ?_
    ring
  have hSwap :
      (∑ i : Fin N, ∑ j : Fin N, K i j * Real.sin (θ t i - θ t j) * lrflKuramotoGrad K (θ t) j) =
      (∑ i : Fin N, ∑ j : Fin N, -(K i j * Real.sin (θ t i - θ t j) * lrflKuramotoGrad K (θ t) i)) := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    rw [hSym j i]
    have hSin : Real.sin (θ t j - θ t i) = -Real.sin (θ t i - θ t j) := by
      have hNeg : θ t j - θ t i = -(θ t i - θ t j) := by ring
      rw [hNeg, Real.sin_neg]
    rw [hSin]
    ring
  have hFirst :
      (∑ i : Fin N, ∑ j : Fin N, -(K i j * Real.sin (θ t i - θ t j) * lrflKuramotoGrad K (θ t) i)) =
      -(∑ i : Fin N, (lrflKuramotoGrad K (θ t) i) ^ 2) := by
    rw [← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    have hFac :
        (∑ j : Fin N, -(K i j * Real.sin (θ t i - θ t j) * lrflKuramotoGrad K (θ t) i)) =
        -(∑ j : Fin N, K i j * Real.sin (θ t i - θ t j)) * lrflKuramotoGrad K (θ t) i := by
      rw [Finset.sum_neg_distrib, neg_mul, ← Finset.sum_mul]
    rw [hFac]
    simp only [lrflKuramotoGrad]
    ring
  rw [hSplit, hSwap, hFirst]
  ring

/-- Headline 2: Exact Kuramoto phase-locking Lyapunov potential nonnegativity `V(theta) >= 0`,
    exact continuous-time gradient-flow descent `dV/dt = -sum_i (dV/dtheta_i)^2 <= 0`,
    monotonic potential decrease `V(theta(t1)) <= V(theta(t0))` for all `t0 <= t1` with
    nonnegative outward bulk-sink energy `E_bulk = V(theta(t0)) - V(theta(t1)) >= 0`,
    exact zero-potential characterization (`V(theta) = 0` iff `cos(theta_i - theta_j) = 1` on
    every positive-coupling bond), and exact `R_sync^2 = 1` order-parameter restoration for any
    synchronized phase configuration `theta_i = theta_0`. -/
theorem thm_lrfl_kuramoto_phase_locking_lyapunov_descent_and_sync_restoration :
    (∀ {N : ℕ} (K : Fin N → Fin N → ℝ) (θ : Fin N → ℝ),
      (∀ i j : Fin N, 0 ≤ K i j) → 0 ≤ lrflKuramotoPot K θ) ∧
    (∀ {N : ℕ} (K : Fin N → Fin N → ℝ) (θ : ℝ → Fin N → ℝ),
      (∀ i j : Fin N, K i j = K j i) →
      (∀ (t : ℝ) (i : Fin N), HasDerivAt (fun s => θ s i) (-lrflKuramotoGrad K (θ t) i) t) →
      (∀ t : ℝ,
        HasDerivAt (fun s => lrflKuramotoPot K (θ s))
          (-(∑ i : Fin N, (lrflKuramotoGrad K (θ t) i) ^ 2)) t) ∧
      (∀ t0 t1 : ℝ, t0 ≤ t1 →
        lrflKuramotoPot K (θ t1) ≤ lrflKuramotoPot K (θ t0) ∧
        0 ≤ lrflKuramotoPot K (θ t0) - lrflKuramotoPot K (θ t1))) ∧
    (∀ {N : ℕ} (K : Fin N → Fin N → ℝ) (θ : Fin N → ℝ),
      (∀ i j : Fin N, 0 ≤ K i j) →
      (lrflKuramotoPot K θ = 0 ↔
        ∀ i j : Fin N, 0 < K i j → Real.cos (θ i - θ j) = 1)) ∧
    (∀ {N : ℕ}, 0 < N → ∀ (K : Fin N → Fin N → ℝ) (θ0 : ℝ),
      lrflKuramotoPot K (fun _ : Fin N => θ0) = 0 ∧
      lrflKuramotoOrderSq (fun _ : Fin N => θ0) = 1) := by
  refine ⟨fun K θ hK => lrfl_kuramoto_pot_nonneg K hK θ, ?_, ?_, ?_⟩
  · intro N K θ hSym hFlow
    have hD := fun t => lrfl_kuramoto_pot_hasDerivAt K hSym θ hFlow t
    refine ⟨hD, fun t0 t1 hLe => ?_⟩
    -- Apply nonneg_of_hasDerivAt_nonneg to F(u) = V(t0) - V(t0 + u) on u in [0, t1 - t0]
    let F : ℝ → ℝ := fun u => lrflKuramotoPot K (θ t0) - lrflKuramotoPot K (θ (t0 + u))
    let F' : ℝ → ℝ := fun u => ∑ i : Fin N, (lrflKuramotoGrad K (θ (t0 + u)) i) ^ 2
    have hFD : ∀ u : ℝ, HasDerivAt F (F' u) u := by
      intro u
      have hShift : HasDerivAt (fun s : ℝ => t0 + s) 1 u := by
        simpa using (hasDerivAt_id u).const_add t0
      have hComp := (hD (t0 + u)).comp u hShift
      have hSub := (hasDerivAt_const u (lrflKuramotoPot K (θ t0))).sub hComp
      refine hSub.congr_deriv ?_
      simp only [F']
      ring
    have hNn : 0 ≤ F (t1 - t0) :=
      Vibe.Base.RealAnalysis.nonneg_of_hasDerivAt_nonneg
        F F' (t1 - t0) (by linarith) (by simp [F]) hFD
        (fun u _ _ => Finset.sum_nonneg fun i _ => sq_nonneg _)
    have hEq : t0 + (t1 - t0) = t1 := by ring
    simp only [F, hEq] at hNn
    exact ⟨by linarith, hNn⟩
  · intro N K θ hK
    constructor
    · intro hZero i j hPos
      unfold lrflKuramotoPot at hZero
      have hSumZero : (∑ a : Fin N, ∑ b : Fin N, K a b * (1 - Real.cos (θ a - θ b))) = 0 := by
        linarith
      have hOuterTerm : (∑ b : Fin N, K i b * (1 - Real.cos (θ i - θ b))) = 0 :=
        (Finset.sum_eq_zero_iff_of_nonneg fun a _ =>
          Finset.sum_nonneg fun b _ =>
            mul_nonneg (hK a b) (by linarith [Real.cos_le_one (θ a - θ b)])).mp
          hSumZero i (Finset.mem_univ i)
      have hInnerTerm : K i j * (1 - Real.cos (θ i - θ j)) = 0 :=
        (Finset.sum_eq_zero_iff_of_nonneg fun b _ =>
          mul_nonneg (hK i b) (by linarith [Real.cos_le_one (θ i - θ b)])).mp
          hOuterTerm j (Finset.mem_univ j)
      have hSubZero : 1 - Real.cos (θ i - θ j) = 0 :=
        (mul_eq_zero.mp hInnerTerm).resolve_left (ne_of_gt hPos)
      linarith
    · intro hAll
      unfold lrflKuramotoPot
      have hSumZero : (∑ i : Fin N, ∑ j : Fin N, K i j * (1 - Real.cos (θ i - θ j))) = 0 := by
        refine Finset.sum_eq_zero fun i _ => Finset.sum_eq_zero fun j _ => ?_
        rcases eq_or_lt_of_le (hK i j) with hEq | hPos
        · rw [← hEq, zero_mul]
        · rw [hAll i j hPos, sub_self, mul_zero]
      rw [hSumZero, mul_zero]
  · intro N hN K θ0
    constructor
    · unfold lrflKuramotoPot
      simp [sub_self, Real.cos_zero]
    · unfold lrflKuramotoOrderSq
      have hNne : (N : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.ne_of_gt hN)
      simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      have hc : (1 / (N : ℝ)) * ((N : ℝ) * Real.cos θ0) = Real.cos θ0 := by field_simp [hNne]
      have hs : (1 / (N : ℝ)) * ((N : ℝ) * Real.sin θ0) = Real.sin θ0 := by field_simp [hNne]
      rw [hc, hs]
      exact Real.cos_sq_add_sin_sq θ0

/-! ## Section 3: Off-Axis Relativistic Lorentz Contraction, Time Dilation & 3D D4 Isotropy -/

/-- Relativistic Lorentz factor `gamma(v) = 1 / sqrt(1 - v^2)`. -/
noncomputable def lrflGamma (v : ℝ) : ℝ :=
  1 / Real.sqrt (1 - v ^ 2)

/-- General 3+1D off-axis Lorentz boost along any unit vector `n : Fin 3 -> ℝ` (time component). -/
noncomputable def lrflBoostT (v : ℝ) (n x : Fin 3 → ℝ) (t : ℝ) : ℝ :=
  lrflGamma v * (t - v * ∑ i : Fin 3, n i * x i)

/-- General 3+1D off-axis Lorentz boost along any unit vector `n : Fin 3 -> ℝ` (space component). -/
noncomputable def lrflBoostX (v : ℝ) (n x : Fin 3 → ℝ) (t : ℝ) (i : Fin 3) : ℝ :=
  x i + ((lrflGamma v - 1) * (∑ j : Fin 3, n j * x j) - lrflGamma v * v * t) * n i

/-- Quartic cubic invariant `I_4(k) = k_0^4 + k_1^4 + k_2^4` in `ℝ^3`. -/
def lrflI4_3d (k : Fin 3 → ℝ) : ℝ :=
  ∑ i : Fin 3, (k i) ^ 4

/-- Squared Euclidean norm `||k||^2 = k_0^2 + k_1^2 + k_2^2` in `ℝ^3`. -/
def lrflNormSq3 (k : Fin 3 → ℝ) : ℝ :=
  ∑ i : Fin 3, (k i) ^ 2

private theorem lrfl_boost_interval_invariance (v t : ℝ) (n x : Fin 3 → ℝ)
    (hv : v ^ 2 < 1) (hn : lrflNormSq3 n = 1) :
    (lrflBoostT v n x t) ^ 2 - lrflNormSq3 (lrflBoostX v n x t) = t ^ 2 - lrflNormSq3 x := by
  have h1mv : 0 < 1 - v ^ 2 := by linarith
  have hSqrtPos : 0 < Real.sqrt (1 - v ^ 2) := Real.sqrt_pos.mpr h1mv
  have hSqSqrt : (Real.sqrt (1 - v ^ 2)) ^ 2 = 1 - v ^ 2 := Real.sq_sqrt (le_of_lt h1mv)
  have hGammaSq : (lrflGamma v) ^ 2 * (1 - v ^ 2) = 1 := by
    unfold lrflGamma
    have hNe : Real.sqrt (1 - v ^ 2) ≠ 0 := ne_of_gt hSqrtPos
    rw [div_pow, one_pow, hSqSqrt]
    field_simp [ne_of_gt h1mv]
  let d : ℝ := ∑ i : Fin 3, n i * x i
  let g : ℝ := lrflGamma v
  let a : ℝ := (g - 1) * d - g * v * t
  have hXNorm : lrflNormSq3 (lrflBoostX v n x t) = lrflNormSq3 x + 2 * a * d + a ^ 2 := by
    unfold lrflNormSq3 lrflBoostX
    have hExpand : ∀ i : Fin 3, (x i + a * n i) ^ 2 = (x i) ^ 2 + 2 * a * (n i * x i) + a ^ 2 * (n i) ^ 2 := by
      intro i; ring
    have hEq : (∑ i : Fin 3, (x i + ((lrflGamma v - 1) * (∑ j : Fin 3, n j * x j) -
        lrflGamma v * v * t) * n i) ^ 2) =
        ∑ i : Fin 3, ((x i) ^ 2 + 2 * a * (n i * x i) + a ^ 2 * (n i) ^ 2) := by
      refine Finset.sum_congr rfl fun i _ => hExpand i
    rw [hEq, Finset.sum_add_distrib, Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.mul_sum]
    have hn' : (∑ i : Fin 3, (n i) ^ 2) = 1 := hn
    rw [hn', mul_one]
  rw [hXNorm]
  change (g * (t - v * d)) ^ 2 - (lrflNormSq3 x + 2 * a * d + a ^ 2) = t ^ 2 - lrflNormSq3 x
  have hKey : (g * (t - v * d)) ^ 2 - (2 * a * d + a ^ 2) =
      t ^ 2 + (g ^ 2 * (1 - v ^ 2) - 1) * (t ^ 2 - d ^ 2) := by
    simp only [a]
    ring
  rw [show (g * (t - v * d)) ^ 2 - (lrflNormSq3 x + 2 * a * d + a ^ 2) =
      ((g * (t - v * d)) ^ 2 - (2 * a * d + a ^ 2)) - lrflNormSq3 x by ring]
  rw [hKey, hGammaSq]
  ring

/-- Explicit 6-neighbor cubic `Z^3` cosine lattice Laplacian symbol. -/
noncomputable def lrflS1Cos (k : Fin 3 → ℝ) : ℝ :=
  2 * (1 - Real.cos (k 0)) + 2 * (1 - Real.cos (k 1)) + 2 * (1 - Real.cos (k 2))

/-- Explicit 12-neighbor FCC diagonal cosine lattice symbol. -/
noncomputable def lrflS2Cos (k : Fin 3 → ℝ) : ℝ :=
  2 * (1 - Real.cos (k 0 + k 1)) + 2 * (1 - Real.cos (k 0 - k 1)) +
  2 * (1 - Real.cos (k 1 + k 2)) + 2 * (1 - Real.cos (k 1 - k 2)) +
  2 * (1 - Real.cos (k 2 + k 0)) + 2 * (1 - Real.cos (k 2 - k 0))

/-- Explicit 18-neighbor 3D `D_4`-projected cosine lattice Laplacian symbol:
    `(1/3) S_1(k) + (1/6) S_2(k)`. -/
noncomputable def lrflD4Symbol (k : Fin 3 → ℝ) : ℝ :=
  (1 / 3 : ℝ) * lrflS1Cos k + (1 / 6 : ℝ) * lrflS2Cos k

private theorem lrfl_one_sub_cos_jet (a t : ℝ) :
    HasDerivAt (fun s => 1 - Real.cos (a * s)) (a * Real.sin (a * t)) t ∧
    HasDerivAt (fun s => a * Real.sin (a * s)) (a ^ 2 * Real.cos (a * t)) t ∧
    HasDerivAt (fun s => a ^ 2 * Real.cos (a * s)) (-(a ^ 3) * Real.sin (a * t)) t ∧
    HasDerivAt (fun s => -(a ^ 3) * Real.sin (a * s)) (-(a ^ 4) * Real.cos (a * t)) t := by
  have hLin : HasDerivAt (fun s : ℝ => a * s) a t := by
    simpa [mul_one] using (hasDerivAt_id t).const_mul a
  refine ⟨?_, ?_, ?_, ?_⟩
  · have h := (hasDerivAt_const t (1 : ℝ)).sub hLin.cos
    refine h.congr_deriv ?_; ring
  · have h := hLin.sin.const_mul a
    refine h.congr_deriv ?_; ring
  · have h := hLin.cos.const_mul (a ^ 2)
    refine h.congr_deriv ?_; ring
  · have h := hLin.sin.const_mul (-(a ^ 3))
    refine h.congr_deriv ?_; ring

private theorem lrfl_s1_cos_jet (k : Fin 3 → ℝ) :
    let f0 : ℝ → ℝ := fun t => lrflS1Cos (t • k)
    let f1 : ℝ → ℝ := fun t =>
      2 * (k 0 * Real.sin (k 0 * t)) + 2 * (k 1 * Real.sin (k 1 * t)) + 2 * (k 2 * Real.sin (k 2 * t))
    let f2 : ℝ → ℝ := fun t =>
      2 * ((k 0) ^ 2 * Real.cos (k 0 * t)) + 2 * ((k 1) ^ 2 * Real.cos (k 1 * t)) +
      2 * ((k 2) ^ 2 * Real.cos (k 2 * t))
    let f3 : ℝ → ℝ := fun t =>
      2 * (-((k 0) ^ 3) * Real.sin (k 0 * t)) + 2 * (-((k 1) ^ 3) * Real.sin (k 1 * t)) +
      2 * (-((k 2) ^ 3) * Real.sin (k 2 * t))
    let f4 : ℝ → ℝ := fun t =>
      2 * (-((k 0) ^ 4) * Real.cos (k 0 * t)) + 2 * (-((k 1) ^ 4) * Real.cos (k 1 * t)) +
      2 * (-((k 2) ^ 4) * Real.cos (k 2 * t))
    (∀ t : ℝ, HasDerivAt f0 (f1 t) t ∧ HasDerivAt f1 (f2 t) t ∧
              HasDerivAt f2 (f3 t) t ∧ HasDerivAt f3 (f4 t) t) ∧
    f0 0 = 0 ∧ f1 0 = 0 ∧ f2 0 = 2 * lrflNormSq3 k ∧ f3 0 = 0 ∧ f4 0 = -2 * lrflI4_3d k := by
  intro f0 f1 f2 f3 f4
  have hF0Eq : f0 = fun t =>
      2 * (1 - Real.cos (k 0 * t)) + 2 * (1 - Real.cos (k 1 * t)) + 2 * (1 - Real.cos (k 2 * t)) := by
    funext t
    simp only [f0, lrflS1Cos, Pi.smul_apply, smul_eq_mul, mul_comm]
  refine ⟨fun t => ?_, ?_, ?_, ?_, ?_, ?_⟩
  · have h0 := lrfl_one_sub_cos_jet (k 0) t
    have h1 := lrfl_one_sub_cos_jet (k 1) t
    have h2 := lrfl_one_sub_cos_jet (k 2) t
    refine ⟨?_, ?_, ?_, ?_⟩
    · rw [hF0Eq]
      exact ((h0.1.const_mul 2).add (h1.1.const_mul 2)).add (h2.1.const_mul 2)
    · exact ((h0.2.1.const_mul 2).add (h1.2.1.const_mul 2)).add (h2.2.1.const_mul 2)
    · exact ((h0.2.2.1.const_mul 2).add (h1.2.2.1.const_mul 2)).add (h2.2.2.1.const_mul 2)
    · exact ((h0.2.2.2.const_mul 2).add (h1.2.2.2.const_mul 2)).add (h2.2.2.2.const_mul 2)
  · simp [f0, lrflS1Cos, Real.cos_zero]
  · simp [f1, Real.sin_zero]
  · simp only [f2, mul_zero, Real.cos_zero, mul_one, lrflNormSq3, Fin.sum_univ_three]
    ring
  · simp [f3, Real.sin_zero]
  · simp only [f4, mul_zero, Real.cos_zero, mul_one, lrflI4_3d, Fin.sum_univ_three]
    ring

private theorem lrfl_s2_cos_jet (k : Fin 3 → ℝ) :
    let a1 := k 0 + k 1
    let a2 := k 0 - k 1
    let a3 := k 1 + k 2
    let a4 := k 1 - k 2
    let a5 := k 2 + k 0
    let a6 := k 2 - k 0
    let g0 : ℝ → ℝ := fun t => lrflS2Cos (t • k)
    let g1 : ℝ → ℝ := fun t =>
      2 * (a1 * Real.sin (a1 * t)) + 2 * (a2 * Real.sin (a2 * t)) +
      2 * (a3 * Real.sin (a3 * t)) + 2 * (a4 * Real.sin (a4 * t)) +
      2 * (a5 * Real.sin (a5 * t)) + 2 * (a6 * Real.sin (a6 * t))
    let g2 : ℝ → ℝ := fun t =>
      2 * (a1 ^ 2 * Real.cos (a1 * t)) + 2 * (a2 ^ 2 * Real.cos (a2 * t)) +
      2 * (a3 ^ 2 * Real.cos (a3 * t)) + 2 * (a4 ^ 2 * Real.cos (a4 * t)) +
      2 * (a5 ^ 2 * Real.cos (a5 * t)) + 2 * (a6 ^ 2 * Real.cos (a6 * t))
    let g3 : ℝ → ℝ := fun t =>
      2 * (-(a1 ^ 3) * Real.sin (a1 * t)) + 2 * (-(a2 ^ 3) * Real.sin (a2 * t)) +
      2 * (-(a3 ^ 3) * Real.sin (a3 * t)) + 2 * (-(a4 ^ 3) * Real.sin (a4 * t)) +
      2 * (-(a5 ^ 3) * Real.sin (a5 * t)) + 2 * (-(a6 ^ 3) * Real.sin (a6 * t))
    let g4 : ℝ → ℝ := fun t =>
      2 * (-(a1 ^ 4) * Real.cos (a1 * t)) + 2 * (-(a2 ^ 4) * Real.cos (a2 * t)) +
      2 * (-(a3 ^ 4) * Real.cos (a3 * t)) + 2 * (-(a4 ^ 4) * Real.cos (a4 * t)) +
      2 * (-(a5 ^ 4) * Real.cos (a5 * t)) + 2 * (-(a6 ^ 4) * Real.cos (a6 * t))
    (∀ t : ℝ, HasDerivAt g0 (g1 t) t ∧ HasDerivAt g1 (g2 t) t ∧
              HasDerivAt g2 (g3 t) t ∧ HasDerivAt g3 (g4 t) t) ∧
    g0 0 = 0 ∧ g1 0 = 0 ∧ g2 0 = 8 * lrflNormSq3 k ∧ g3 0 = 0 ∧
    g4 0 = -12 * (lrflNormSq3 k) ^ 2 + 4 * lrflI4_3d k := by
  intro a1 a2 a3 a4 a5 a6 g0 g1 g2 g3 g4
  have hG0Eq : g0 = fun t =>
      2 * (1 - Real.cos (a1 * t)) + 2 * (1 - Real.cos (a2 * t)) +
      2 * (1 - Real.cos (a3 * t)) + 2 * (1 - Real.cos (a4 * t)) +
      2 * (1 - Real.cos (a5 * t)) + 2 * (1 - Real.cos (a6 * t)) := by
    funext t
    simp only [g0, lrflS2Cos, Pi.smul_apply, smul_eq_mul, a1, a2, a3, a4, a5, a6]
    have e1 : t * k 0 + t * k 1 = (k 0 + k 1) * t := by ring
    have e2 : t * k 0 - t * k 1 = (k 0 - k 1) * t := by ring
    have e3 : t * k 1 + t * k 2 = (k 1 + k 2) * t := by ring
    have e4 : t * k 1 - t * k 2 = (k 1 - k 2) * t := by ring
    have e5 : t * k 2 + t * k 0 = (k 2 + k 0) * t := by ring
    have e6 : t * k 2 - t * k 0 = (k 2 - k 0) * t := by ring
    rw [e1, e2, e3, e4, e5, e6]
  refine ⟨fun t => ?_, ?_, ?_, ?_, ?_, ?_⟩
  · have h1 := lrfl_one_sub_cos_jet a1 t
    have h2 := lrfl_one_sub_cos_jet a2 t
    have h3 := lrfl_one_sub_cos_jet a3 t
    have h4 := lrfl_one_sub_cos_jet a4 t
    have h5 := lrfl_one_sub_cos_jet a5 t
    have h6 := lrfl_one_sub_cos_jet a6 t
    refine ⟨?_, ?_, ?_, ?_⟩
    · rw [hG0Eq]
      exact (((((h1.1.const_mul 2).add (h2.1.const_mul 2)).add (h3.1.const_mul 2)).add
        (h4.1.const_mul 2)).add (h5.1.const_mul 2)).add (h6.1.const_mul 2)
    · exact (((((h1.2.1.const_mul 2).add (h2.2.1.const_mul 2)).add (h3.2.1.const_mul 2)).add
        (h4.2.1.const_mul 2)).add (h5.2.1.const_mul 2)).add (h6.2.1.const_mul 2)
    · exact (((((h1.2.2.1.const_mul 2).add (h2.2.2.1.const_mul 2)).add (h3.2.2.1.const_mul 2)).add
        (h4.2.2.1.const_mul 2)).add (h5.2.2.1.const_mul 2)).add (h6.2.2.1.const_mul 2)
    · exact (((((h1.2.2.2.const_mul 2).add (h2.2.2.2.const_mul 2)).add (h3.2.2.2.const_mul 2)).add
        (h4.2.2.2.const_mul 2)).add (h5.2.2.2.const_mul 2)).add (h6.2.2.2.const_mul 2)
  · simp [g0, lrflS2Cos, Real.cos_zero]
  · simp [g1, Real.sin_zero]
  · simp only [g2, mul_zero, Real.cos_zero, mul_one, lrflNormSq3, Fin.sum_univ_three,
      a1, a2, a3, a4, a5, a6]
    ring
  · simp [g3, Real.sin_zero]
  · simp only [g4, mul_zero, Real.cos_zero, mul_one, lrflNormSq3, lrflI4_3d, Fin.sum_univ_three,
      a1, a2, a3, a4, a5, a6]
    ring

/-- Headline 3: Exact relativistic Lorentz contraction `L_par(v) = L_0 / gamma(v) <= L_0`
    (strict for `v != 0`), time dilation `T(v) = gamma(v) * T_0 >= T_0` (strict for `v != 0`),
    exact spacetime phase-area invariance `T(v) * L_par(v) = T_0 * L_0`, exact 3+1D off-axis
    Lorentz boost Minkowski interval invariance along ANY unit vector `n` (`||n||^2 = 1`),
    and exact 4th-order iterated-derivative Taylor jet directly on the explicit 18-neighbor 3D
    `D_4`-projected cosine symbol `lrflD4Symbol (t • k)` proving exact cancellation of the
    anisotropic `I_4(k)` quartic derivative (`d^4/dt^4|_{t=0} = -2 ||k||^4`, so quartic Taylor
    coefficient `-(1/12) ||k||^4`) contrasted directly against the 6-neighbor cubic `Z^3` cosine
    symbol `lrflS1Cos (t • k)` (`d^4/dt^4|_{t=0} = -2 I_4(k)` with `I_4(1,0,0) = 1 != 1/3`). -/
theorem thm_lrfl_off_axis_lorentz_contraction_time_dilation_and_interval_invariance :
    (∀ (v L0 T0 : ℝ), v ^ 2 < 1 → 0 < L0 → 0 < T0 →
      let g := lrflGamma v
      let Lpar := L0 / g
      let Tint := g * T0
      1 ≤ g ∧ (v ≠ 0 → 1 < g) ∧
      0 < Lpar ∧ Lpar ≤ L0 ∧ (v ≠ 0 → Lpar < L0) ∧
      T0 ≤ Tint ∧ (v ≠ 0 → T0 < Tint) ∧
      Tint * Lpar = T0 * L0) ∧
    (∀ (v t : ℝ) (n x : Fin 3 → ℝ), v ^ 2 < 1 → lrflNormSq3 n = 1 →
      (lrflBoostT v n x t) ^ 2 - lrflNormSq3 (lrflBoostX v n x t) = t ^ 2 - lrflNormSq3 x) ∧
    (∀ k : Fin 3 → ℝ,
      lrflS2Cos k =
        4 * (3 - Real.cos (k 0) * Real.cos (k 1) - Real.cos (k 1) * Real.cos (k 2) -
          Real.cos (k 2) * Real.cos (k 0)) ∧
      (∃ d1 d2 d3 d4 : ℝ → ℝ,
        (∀ t : ℝ, HasDerivAt (fun s => lrflD4Symbol (s • k)) (d1 t) t ∧
                  HasDerivAt d1 (d2 t) t ∧ HasDerivAt d2 (d3 t) t ∧ HasDerivAt d3 (d4 t) t) ∧
        lrflD4Symbol ((0 : ℝ) • k) = 0 ∧ d1 0 = 0 ∧ d2 0 = 2 * lrflNormSq3 k ∧
        d3 0 = 0 ∧ d4 0 = -2 * (lrflNormSq3 k) ^ 2) ∧
      (∃ z1 z2 z3 z4 : ℝ → ℝ,
        (∀ t : ℝ, HasDerivAt (fun s => lrflS1Cos (s • k)) (z1 t) t ∧
                  HasDerivAt z1 (z2 t) t ∧ HasDerivAt z2 (z3 t) t ∧ HasDerivAt z3 (z4 t) t) ∧
        lrflS1Cos ((0 : ℝ) • k) = 0 ∧ z1 0 = 0 ∧ z2 0 = 2 * lrflNormSq3 k ∧
        z3 0 = 0 ∧ z4 0 = -2 * lrflI4_3d k)) ∧
    (lrflNormSq3 (fun i : Fin 3 => match i with | 0 => 1 / Real.sqrt 6 | 1 => Real.sqrt 2 / Real.sqrt 6 | 2 => Real.sqrt 3 / Real.sqrt 6) = 1 ∧
     lrflI4_3d (fun i : Fin 3 => if i.val = 0 then (1 : ℝ) else 0) = 1 ∧
     lrflI4_3d (fun _ : Fin 3 => 1 / Real.sqrt 3) = 1 / 3) := by
  refine ⟨?_, lrfl_boost_interval_invariance, ?_, ?_⟩
  · intro v L0 T0 hv hL0 hT0
    have h1mv : 0 < 1 - v ^ 2 := by linarith
    have h1mvLe : 1 - v ^ 2 ≤ 1 := by linarith [sq_nonneg v]
    have hSqrtPos : 0 < Real.sqrt (1 - v ^ 2) := Real.sqrt_pos.mpr h1mv
    have hSqrtLe : Real.sqrt (1 - v ^ 2) ≤ 1 := by
      calc Real.sqrt (1 - v ^ 2) ≤ Real.sqrt 1 := Real.sqrt_le_sqrt h1mvLe
      _ = 1 := Real.sqrt_one
    have hGGe1 : 1 ≤ lrflGamma v := by
      unfold lrflGamma
      exact (le_div_iff₀ hSqrtPos).mpr (by linarith)
    have hGPos : 0 < lrflGamma v := lt_of_lt_of_le zero_lt_one hGGe1
    have hGGt1 : v ≠ 0 → 1 < lrflGamma v := by
      intro hNe
      unfold lrflGamma
      have hSqPos : 0 < v ^ 2 := sq_pos_of_ne_zero hNe
      have hSqrtLt : Real.sqrt (1 - v ^ 2) < 1 := by
        calc Real.sqrt (1 - v ^ 2) < Real.sqrt 1 := Real.sqrt_lt_sqrt (le_of_lt h1mv) (by linarith)
        _ = 1 := Real.sqrt_one
      exact (lt_div_iff₀ hSqrtPos).mpr (by linarith)
    refine ⟨hGGe1, hGGt1, div_pos hL0 hGPos, ?_, ?_, ?_, ?_, ?_⟩
    · exact (div_le_iff₀ hGPos).mpr (by nlinarith)
    · intro hNe
      have h1 := hGGt1 hNe
      exact (div_lt_iff₀ hGPos).mpr (by nlinarith)
    · nlinarith
    · intro hNe
      have h1 := hGGt1 hNe
      nlinarith
    · have hGne : lrflGamma v ≠ 0 := ne_of_gt hGPos
      field_simp [hGne]
  · intro k
    refine ⟨?_, ?_, ?_⟩
    · unfold lrflS2Cos
      rw [Real.cos_add, Real.cos_sub, Real.cos_add, Real.cos_sub, Real.cos_add, Real.cos_sub]
      ring
    · have hS1 := lrfl_s1_cos_jet k
      have hS2 := lrfl_s2_cos_jet k
      dsimp only at hS1 hS2
      refine ⟨
        fun t => (1 / 3 : ℝ) * (2 * (k 0 * Real.sin (k 0 * t)) + 2 * (k 1 * Real.sin (k 1 * t)) +
          2 * (k 2 * Real.sin (k 2 * t))) +
          (1 / 6 : ℝ) * (2 * ((k 0 + k 1) * Real.sin ((k 0 + k 1) * t)) +
            2 * ((k 0 - k 1) * Real.sin ((k 0 - k 1) * t)) +
            2 * ((k 1 + k 2) * Real.sin ((k 1 + k 2) * t)) +
            2 * ((k 1 - k 2) * Real.sin ((k 1 - k 2) * t)) +
            2 * ((k 2 + k 0) * Real.sin ((k 2 + k 0) * t)) +
            2 * ((k 2 - k 0) * Real.sin ((k 2 - k 0) * t))),
        fun t => (1 / 3 : ℝ) * (2 * ((k 0) ^ 2 * Real.cos (k 0 * t)) +
          2 * ((k 1) ^ 2 * Real.cos (k 1 * t)) + 2 * ((k 2) ^ 2 * Real.cos (k 2 * t))) +
          (1 / 6 : ℝ) * (2 * ((k 0 + k 1) ^ 2 * Real.cos ((k 0 + k 1) * t)) +
            2 * ((k 0 - k 1) ^ 2 * Real.cos ((k 0 - k 1) * t)) +
            2 * ((k 1 + k 2) ^ 2 * Real.cos ((k 1 + k 2) * t)) +
            2 * ((k 1 - k 2) ^ 2 * Real.cos ((k 1 - k 2) * t)) +
            2 * ((k 2 + k 0) ^ 2 * Real.cos ((k 2 + k 0) * t)) +
            2 * ((k 2 - k 0) ^ 2 * Real.cos ((k 2 - k 0) * t))),
        fun t => (1 / 3 : ℝ) * (2 * (-((k 0) ^ 3) * Real.sin (k 0 * t)) +
          2 * (-((k 1) ^ 3) * Real.sin (k 1 * t)) + 2 * (-((k 2) ^ 3) * Real.sin (k 2 * t))) +
          (1 / 6 : ℝ) * (2 * (-((k 0 + k 1) ^ 3) * Real.sin ((k 0 + k 1) * t)) +
            2 * (-((k 0 - k 1) ^ 3) * Real.sin ((k 0 - k 1) * t)) +
            2 * (-((k 1 + k 2) ^ 3) * Real.sin ((k 1 + k 2) * t)) +
            2 * (-((k 1 - k 2) ^ 3) * Real.sin ((k 1 - k 2) * t)) +
            2 * (-((k 2 + k 0) ^ 3) * Real.sin ((k 2 + k 0) * t)) +
            2 * (-((k 2 - k 0) ^ 3) * Real.sin ((k 2 - k 0) * t))),
        fun t => (1 / 3 : ℝ) * (2 * (-((k 0) ^ 4) * Real.cos (k 0 * t)) +
          2 * (-((k 1) ^ 4) * Real.cos (k 1 * t)) + 2 * (-((k 2) ^ 4) * Real.cos (k 2 * t))) +
          (1 / 6 : ℝ) * (2 * (-((k 0 + k 1) ^ 4) * Real.cos ((k 0 + k 1) * t)) +
            2 * (-((k 0 - k 1) ^ 4) * Real.cos ((k 0 - k 1) * t)) +
            2 * (-((k 1 + k 2) ^ 4) * Real.cos ((k 1 + k 2) * t)) +
            2 * (-((k 1 - k 2) ^ 4) * Real.cos ((k 1 - k 2) * t)) +
            2 * (-((k 2 + k 0) ^ 4) * Real.cos ((k 2 + k 0) * t)) +
            2 * (-((k 2 - k 0) ^ 4) * Real.cos ((k 2 - k 0) * t))),
        fun t => ⟨((hS1.1 t).1.const_mul (1 / 3 : ℝ)).add ((hS2.1 t).1.const_mul (1 / 6 : ℝ)),
                  ((hS1.1 t).2.1.const_mul (1 / 3 : ℝ)).add ((hS2.1 t).2.1.const_mul (1 / 6 : ℝ)),
                  ((hS1.1 t).2.2.1.const_mul (1 / 3 : ℝ)).add ((hS2.1 t).2.2.1.const_mul (1 / 6 : ℝ)),
                  ((hS1.1 t).2.2.2.const_mul (1 / 3 : ℝ)).add ((hS2.1 t).2.2.2.const_mul (1 / 6 : ℝ))⟩,
        ?_, ?_, ?_, ?_, ?_⟩
      · simp only [lrflD4Symbol, hS1.2.1, hS2.2.1]; ring
      · dsimp only; rw [hS1.2.2.1, hS2.2.2.1]; ring
      · dsimp only; rw [hS1.2.2.2.1, hS2.2.2.2.1]; ring
      · dsimp only; rw [hS1.2.2.2.2.1, hS2.2.2.2.2.1]; ring
      · dsimp only; rw [hS1.2.2.2.2.2, hS2.2.2.2.2.2]; ring
    · have hS1 := lrfl_s1_cos_jet k
      dsimp only at hS1
      exact ⟨_, _, _, _, hS1.1, hS1.2.1, hS1.2.2.1, hS1.2.2.2.1, hS1.2.2.2.2.1, hS1.2.2.2.2.2⟩
  · refine ⟨?_, ?_, ?_⟩
    · unfold lrflNormSq3
      rw [Fin.sum_univ_three]
      simp only [div_pow]
      rw [Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 6),
          Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2),
          Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)]
      norm_num
    · unfold lrflI4_3d
      rw [Fin.sum_univ_three]
      norm_num
    · unfold lrflI4_3d
      rw [Fin.sum_univ_three]
      have h4 : (1 / Real.sqrt 3) ^ 4 = 1 / 9 := by
        rw [div_pow, one_pow]
        have hsq : (Real.sqrt 3) ^ 4 = ((Real.sqrt 3) ^ 2) ^ 2 := by ring
        rw [hsq, Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)]
        norm_num
      rw [h4]
      norm_num

/-! ## Section 4: Finite-j Peter-Weyl SU(2) Link Dimension & Exponential Tail Bound -/

/-- Peter-Weyl truncated `SU(2)` local link Hilbert-space dimension in doubled spin `M = 2 j_max`:
    `dim_link(M) = sum_{m=0}^M (m + 1)^2`. -/
def lrflPwLinkDim (M : ℕ) : ℕ :=
  ∑ m ∈ Finset.range (M + 1), (m + 1) ^ 2

private theorem lrfl_pw_dim_closed_form (M : ℕ) :
    6 * lrflPwLinkDim M = (M + 1) * (M + 2) * (2 * M + 3) := by
  induction M with
  | zero =>
    simp [lrflPwLinkDim]
  | succ k ih =>
    unfold lrflPwLinkDim at ih ⊢
    rw [Finset.sum_range_succ, Nat.mul_add, ih]
    ring

private theorem lrfl_geom_sum_bound (r : ℝ) (K : ℕ) :
    (1 - r) * (∑ k ∈ Finset.range K, r ^ k) = 1 - r ^ K := by
  induction K with
  | zero =>
    simp
  | succ n ih =>
    rw [Finset.sum_range_succ, mul_add, ih]
    ring

/-- Explicit factorial character-tail weight `beta^m / m!` governing the leading `SU(2)`
    Peter-Weyl Bessel expansion term `I_m(2 beta)`. -/
noncomputable def lrflFactorialWeight (β : ℝ) (m : ℕ) : ℝ :=
  β ^ m / (Nat.factorial m : ℝ)

/-- Explicit `K`-term partial sum of the modified Bessel function `I_n(2 beta)`:
    `sum_{k=0}^{K-1} beta^{n + 2k} / (k! (n + k)!)`. -/
noncomputable def lrflBesselPartial (n K : ℕ) (β : ℝ) : ℝ :=
  ∑ k ∈ Finset.range K, β ^ (n + 2 * k) / ((Nat.factorial k : ℝ) * (Nat.factorial (n + k) : ℝ))

private theorem lrfl_factorial_weight_succ (β : ℝ) (m : ℕ) :
    lrflFactorialWeight β (m + 1) = (β / ((m + 1 : ℕ) : ℝ)) * lrflFactorialWeight β m := by
  unfold lrflFactorialWeight
  rw [pow_succ, Nat.factorial_succ, Nat.cast_mul]
  have h1 : ((m + 1 : ℕ) : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.succ_ne_zero m)
  have h2 : (Nat.factorial m : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.factorial_ne_zero m)
  field_simp [h1, h2]

private theorem lrfl_factorial_tail_step (β : ℝ) (M k : ℕ) (hβ : 0 ≤ β) :
    lrflFactorialWeight β (M + 1 + k) ≤
      lrflFactorialWeight β (M + 1) * (β / ((M + 1 : ℕ) : ℝ)) ^ k := by
  induction k with
  | zero =>
    simp
  | succ k ih =>
    have hIdx : M + 1 + (k + 1) = (M + 1 + k) + 1 := by omega
    rw [hIdx, lrfl_factorial_weight_succ, pow_succ]
    have hDenLe : ((M + 1 : ℕ) : ℝ) ≤ ((M + 1 + k + 1 : ℕ) : ℝ) := by
      exact_mod_cast (by omega : M + 1 ≤ M + 1 + k + 1)
    have hPosM : (0 : ℝ) < ((M + 1 : ℕ) : ℝ) := by positivity
    have hRatioLe : β / ((M + 1 + k + 1 : ℕ) : ℝ) ≤ β / ((M + 1 : ℕ) : ℝ) :=
      div_le_div_of_nonneg_left hβ hPosM hDenLe
    have hRatioNonneg : 0 ≤ β / ((M + 1 + k + 1 : ℕ) : ℝ) := by positivity
    have hWNonneg : 0 ≤ lrflFactorialWeight β (M + 1 + k) := by
      unfold lrflFactorialWeight
      positivity
    calc
      (β / ((M + 1 + k + 1 : ℕ) : ℝ)) * lrflFactorialWeight β (M + 1 + k)
          ≤ (β / ((M + 1 : ℕ) : ℝ)) * lrflFactorialWeight β (M + 1 + k) :=
            mul_le_mul_of_nonneg_right hRatioLe hWNonneg
      _ ≤ (β / ((M + 1 : ℕ) : ℝ)) * (lrflFactorialWeight β (M + 1) * (β / ((M + 1 : ℕ) : ℝ)) ^ k) :=
            mul_le_mul_of_nonneg_left ih (by positivity)
      _ = lrflFactorialWeight β (M + 1) * ((β / ((M + 1 : ℕ) : ℝ)) ^ k * (β / ((M + 1 : ℕ) : ℝ))) := by
            ring

private theorem lrfl_bessel_partial_factorial_bound (n K : ℕ) (β : ℝ) (hβ : 0 ≤ β) :
    0 ≤ lrflBesselPartial n K β ∧
    lrflBesselPartial n K β ≤
      lrflFactorialWeight β n * ∑ k ∈ Finset.range K, (β ^ 2) ^ k / (Nat.factorial k : ℝ) := by
  unfold lrflBesselPartial lrflFactorialWeight
  constructor
  · exact Finset.sum_nonneg fun k _ => by positivity
  · rw [Finset.mul_sum]
    refine Finset.sum_le_sum fun k _ => ?_
    have hFacLe : (Nat.factorial n : ℝ) ≤ (Nat.factorial (n + k) : ℝ) := by
      exact_mod_cast Nat.factorial_le (Nat.le_add_right n k)
    have hFacPos : (0 : ℝ) < (Nat.factorial n : ℝ) := by
      exact_mod_cast Nat.factorial_pos n
    have hKPos : (0 : ℝ) < (Nat.factorial k : ℝ) := by
      exact_mod_cast Nat.factorial_pos k
    have hDenLe : (Nat.factorial k : ℝ) * (Nat.factorial n : ℝ) ≤
        (Nat.factorial k : ℝ) * (Nat.factorial (n + k) : ℝ) :=
      mul_le_mul_of_nonneg_left hFacLe (le_of_lt hKPos)
    have hPowEq : β ^ (n + 2 * k) = β ^ n * (β ^ 2) ^ k := by
      rw [pow_add, pow_mul]
    have hRhsEq : (β ^ n / (Nat.factorial n : ℝ)) * ((β ^ 2) ^ k / (Nat.factorial k : ℝ)) =
        β ^ (n + 2 * k) / ((Nat.factorial k : ℝ) * (Nat.factorial n : ℝ)) := by
      rw [hPowEq]
      ring
    rw [hRhsEq]
    exact div_le_div_of_nonneg_left (by positivity) (mul_pos hKPos hFacPos) hDenLe

/-- Headline 4: Exact finite-dimensional Peter-Weyl `SU(2)` link Hilbert-space dimension identity
    `6 * sum_{m=0}^M (m + 1)^2 = (M + 1)(M + 2)(2 M + 3)` for every `M = 2 j_max : N`, exact
    evaluations at `j_max = 1/2, 1, 3/2, 2, 3` (`5, 14, 30, 55, 140`), strict monotonicity
    `dim(M) < dim(M + 1)`, exact modified Bessel `I_n(2 beta)` partial-sum factorial envelope
    `I_n^{(K)}(2 beta) <= (beta^n / n!) * sum_{k=0}^{K-1} (beta^2)^k / k!`, and explicit
    computable factorial-decay geometric tail bound for `beta < M + 1`:
    `beta^(M+1+k)/(M+1+k)! <= (beta^(M+1)/(M+1)!) * (beta/(M+1))^k` and
    `(1 - beta/(M+1)) * sum_{k=0}^{K-1} beta^(M+1+k)/(M+1+k)! <= beta^(M+1)/(M+1)!`. -/
theorem thm_lrfl_finite_j_peter_weyl_link_dimension_and_tail_truncation_bound :
    (∀ M : ℕ, 6 * lrflPwLinkDim M = (M + 1) * (M + 2) * (2 * M + 3)) ∧
    (lrflPwLinkDim 1 = 5 ∧ lrflPwLinkDim 2 = 14 ∧ lrflPwLinkDim 3 = 30 ∧
     lrflPwLinkDim 4 = 55 ∧ lrflPwLinkDim 6 = 140) ∧
    (∀ M : ℕ, 0 < lrflPwLinkDim M ∧ lrflPwLinkDim M < lrflPwLinkDim (M + 1)) ∧
    (∀ (n K : ℕ) (β : ℝ), 0 ≤ β →
      0 ≤ lrflBesselPartial n K β ∧
      lrflBesselPartial n K β ≤
        lrflFactorialWeight β n * ∑ k ∈ Finset.range K, (β ^ 2) ^ k / (Nat.factorial k : ℝ)) ∧
    (∀ (β : ℝ) (M K : ℕ), 0 ≤ β → β < ((M + 1 : ℕ) : ℝ) →
      (∀ k : ℕ, lrflFactorialWeight β (M + 1 + k) ≤
        lrflFactorialWeight β (M + 1) * (β / ((M + 1 : ℕ) : ℝ)) ^ k) ∧
      0 ≤ ∑ k ∈ Finset.range K, lrflFactorialWeight β (M + 1 + k) ∧
      (1 - β / ((M + 1 : ℕ) : ℝ)) * (∑ k ∈ Finset.range K, lrflFactorialWeight β (M + 1 + k)) ≤
        lrflFactorialWeight β (M + 1)) := by
  refine ⟨lrfl_pw_dim_closed_form, ?_, ?_, lrfl_bessel_partial_factorial_bound, ?_⟩
  · refine ⟨by decide, by decide, by decide, by decide, by decide⟩
  · intro M
    constructor
    · have h := lrfl_pw_dim_closed_form M
      have hPos : 0 < (M + 1) * (M + 2) * (2 * M + 3) := by positivity
      omega
    · have hStep : lrflPwLinkDim (M + 1) = lrflPwLinkDim M + (M + 2) ^ 2 := by
        unfold lrflPwLinkDim
        rw [Finset.sum_range_succ]
      have hSq : 0 < (M + 2) ^ 2 := by positivity
      omega
  · intro β M K hβ hLt
    let r : ℝ := β / ((M + 1 : ℕ) : ℝ)
    have hMpos : (0 : ℝ) < ((M + 1 : ℕ) : ℝ) := by positivity
    have hr0 : 0 ≤ r := div_nonneg hβ (le_of_lt hMpos)
    have hr1 : r < 1 := (div_lt_one hMpos).mpr hLt
    have h1mr : 0 < 1 - r := by linarith
    have hStep : ∀ k : ℕ, lrflFactorialWeight β (M + 1 + k) ≤ lrflFactorialWeight β (M + 1) * r ^ k :=
      fun k => lrfl_factorial_tail_step β M k hβ
    refine ⟨hStep, Finset.sum_nonneg fun k _ => by unfold lrflFactorialWeight; positivity, ?_⟩
    have hMaj :
        (∑ k ∈ Finset.range K, lrflFactorialWeight β (M + 1 + k)) ≤
        lrflFactorialWeight β (M + 1) * ∑ k ∈ Finset.range K, r ^ k := by
      rw [Finset.mul_sum]
      exact Finset.sum_le_sum fun k _ => hStep k
    have hMul := mul_le_mul_of_nonneg_left hMaj (le_of_lt h1mr)
    have hGeom := lrfl_geom_sum_bound r K
    have hRhs :
        (1 - r) * (lrflFactorialWeight β (M + 1) * ∑ k ∈ Finset.range K, r ^ k) =
        lrflFactorialWeight β (M + 1) * (1 - r ^ K) := by
      calc
        (1 - r) * (lrflFactorialWeight β (M + 1) * ∑ k ∈ Finset.range K, r ^ k)
            = lrflFactorialWeight β (M + 1) * ((1 - r) * ∑ k ∈ Finset.range K, r ^ k) := by ring
        _ = lrflFactorialWeight β (M + 1) * (1 - r ^ K) := by rw [hGeom]
    have hW0 : 0 ≤ lrflFactorialWeight β (M + 1) := by unfold lrflFactorialWeight; positivity
    have hRk : 0 ≤ r ^ K := pow_nonneg hr0 K
    have hLe1 : lrflFactorialWeight β (M + 1) * (1 - r ^ K) ≤ lrflFactorialWeight β (M + 1) := by
      nlinarith
    linarith

/-! ## Section 5: Discrete Maxwell-Yee Gauss/Bianchi Conservation & 2-DOF Transverse Helicity Rank -/

/-- Abstract discrete divergence for any 3 spatial difference operators `D`. -/
def lrflDiv {X : Type} (D : Fin 3 → (X → ℝ) → (X → ℝ)) (F : Fin 3 → X → ℝ) (x : X) : ℝ :=
  D 0 (F 0) x + D 1 (F 1) x + D 2 (F 2) x

/-- Abstract discrete curl for any 3 spatial difference operators `D`. -/
def lrflCurl {X : Type} (D : Fin 3 → (X → ℝ) → (X → ℝ)) (F : Fin 3 → X → ℝ) : Fin 3 → X → ℝ
  | ⟨0, _⟩ => fun x => D 1 (F 2) x - D 2 (F 1) x
  | ⟨1, _⟩ => fun x => D 2 (F 0) x - D 0 (F 2) x
  | ⟨2, _⟩ => fun x => D 0 (F 1) x - D 1 (F 0) x

private theorem lrfl_div_curl_zero {X : Type} (D : Fin 3 → (X → ℝ) → (X → ℝ))
    (hSub : ∀ (μ : Fin 3) (f g : X → ℝ) (x : X), D μ (fun y => f y - g y) x = D μ f x - D μ g x)
    (hComm : ∀ (μ ν : Fin 3) (f : X → ℝ) (x : X), D μ (D ν f) x = D ν (D μ f) x)
    (F : Fin 3 → X → ℝ) (x : X) :
    lrflDiv D (lrflCurl D F) x = 0 := by
  unfold lrflDiv lrflCurl
  rw [hSub 0 (D 1 (F 2)) (D 2 (F 1)) x,
      hSub 1 (D 2 (F 0)) (D 0 (F 2)) x,
      hSub 2 (D 0 (F 1)) (D 1 (F 0)) x]
  rw [hComm 0 1 (F 2) x, hComm 0 2 (F 1) x, hComm 1 2 (F 0) x]
  ring

private theorem lrfl_transverse_basis_parseval (k e1 e2 E : Fin 3 → ℝ)
    (hkPos : 0 < lrflNormSq3 k)
    (hKe1 : dotProduct k e1 = 0) (hKe2 : dotProduct k e2 = 0)
    (hE12 : dotProduct e1 e2 = 0)
    (hN1 : lrflNormSq3 e1 = 1) (hN2 : lrflNormSq3 e2 = 1) :
    let u : Fin 3 → ℝ := (1 / Real.sqrt (lrflNormSq3 k)) • k
    (∀ i : Fin 3, E i = dotProduct u E * u i + dotProduct e1 E * e1 i + dotProduct e2 E * e2 i) ∧
    lrflNormSq3 E = (dotProduct u E) ^ 2 + (dotProduct e1 E) ^ 2 + (dotProduct e2 E) ^ 2 := by
  intro u
  have hSpos : 0 < Real.sqrt (lrflNormSq3 k) := Real.sqrt_pos.mpr hkPos
  have hSne : Real.sqrt (lrflNormSq3 k) ≠ 0 := ne_of_gt hSpos
  have hSqS : (Real.sqrt (lrflNormSq3 k)) ^ 2 = lrflNormSq3 k := Real.sq_sqrt (le_of_lt hkPos)
  have hU_u : dotProduct u u = 1 := by
    simp only [u, dotProduct, Pi.smul_apply, smul_eq_mul]
    have hEq : (∑ i : Fin 3, (1 / Real.sqrt (lrflNormSq3 k) * k i) *
        (1 / Real.sqrt (lrflNormSq3 k) * k i)) =
        (1 / Real.sqrt (lrflNormSq3 k)) ^ 2 * lrflNormSq3 k := by
      unfold lrflNormSq3
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => by ring
    rw [hEq, div_pow, one_pow, hSqS]
    field_simp [ne_of_gt hkPos]
  have hU_e1 : dotProduct u e1 = 0 := by
    simp only [u, smul_dotProduct, smul_eq_mul, hKe1, mul_zero]
  have hU_e2 : dotProduct u e2 = 0 := by
    simp only [u, smul_dotProduct, smul_eq_mul, hKe2, mul_zero]
  have hE1_e1 : dotProduct e1 e1 = 1 := by
    simpa [dotProduct, lrflNormSq3, sq] using hN1
  have hE2_e2 : dotProduct e2 e2 = 1 := by
    simpa [dotProduct, lrflNormSq3, sq] using hN2
  -- Form 3x3 orthogonal matrix O with rows (u, e1, e2)
  let O : Matrix (Fin 3) (Fin 3) ℝ := Matrix.of fun r c =>
    match r with
    | ⟨0, _⟩ => u c
    | ⟨1, _⟩ => e1 c
    | ⟨2, _⟩ => e2 c
  have hOOT : O * Oᵀ = 1 := by
    ext r s
    fin_cases r <;> fin_cases s <;>
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.one_apply, O, Matrix.of_apply]
    · simpa [dotProduct] using hU_u
    · simpa [dotProduct] using hU_e1
    · simpa [dotProduct] using hU_e2
    · rw [← hU_e1]; simp only [dotProduct]; refine Finset.sum_congr rfl fun i _ => mul_comm _ _
    · simpa [dotProduct] using hE1_e1
    · simpa [dotProduct] using hE12
    · rw [← hU_e2]; simp only [dotProduct]; refine Finset.sum_congr rfl fun i _ => mul_comm _ _
    · rw [← hE12]; simp only [dotProduct]; refine Finset.sum_congr rfl fun i _ => mul_comm _ _
    · simpa [dotProduct] using hE2_e2
  have hUnitDet : IsUnit O.det := isUnit_iff_exists_inv.mpr ⟨Oᵀ.det, by
    rw [← Matrix.det_mul, hOOT, Matrix.det_one]⟩
  have hOTO : Oᵀ * O = 1 := by
    have hInv : O⁻¹ = Oᵀ := Matrix.inv_eq_right_inv hOOT
    rw [← hInv]
    exact Matrix.nonsing_inv_mul O hUnitDet
  have hRecon : ∀ i : Fin 3, E i = dotProduct u E * u i + dotProduct e1 E * e1 i + dotProduct e2 E * e2 i := by
    intro i
    have hVec := congrFun (congrArg (fun M : Matrix (Fin 3) (Fin 3) ℝ => M *ᵥ E) hOTO) i
    simp only [Matrix.one_mulVec, ← Matrix.mulVec_mulVec] at hVec
    have hLhs : (Oᵀ *ᵥ (O *ᵥ E)) i = dotProduct u E * u i + dotProduct e1 E * e1 i + dotProduct e2 E * e2 i := by
      simp only [Matrix.mulVec, dotProduct, Matrix.transpose_apply]
      rw [Fin.sum_univ_three]
      simp only [O, Matrix.of_apply]
      ring
    linarith
  have hParseval : lrflNormSq3 E = (dotProduct u E) ^ 2 + (dotProduct e1 E) ^ 2 + (dotProduct e2 E) ^ 2 := by
    have hDot : dotProduct (O *ᵥ E) (O *ᵥ E) = dotProduct E E := by
      calc
        dotProduct (O *ᵥ E) (O *ᵥ E)
            = dotProduct ((O *ᵥ E) ᵥ* O) E := by rw [Matrix.dotProduct_mulVec]
        _ = dotProduct (Oᵀ *ᵥ (O *ᵥ E)) E := by rw [← Matrix.mulVec_transpose]
        _ = dotProduct ((Oᵀ * O) *ᵥ E) E := by rw [Matrix.mulVec_mulVec]
        _ = dotProduct E E := by rw [hOTO, Matrix.one_mulVec]
    have hL : dotProduct (O *ᵥ E) (O *ᵥ E) =
        (dotProduct u E) ^ 2 + (dotProduct e1 E) ^ 2 + (dotProduct e2 E) ^ 2 := by
      simp only [dotProduct]
      rw [Fin.sum_univ_three]
      simp only [Matrix.mulVec, dotProduct, O, Matrix.of_apply]
      ring
    have hR : dotProduct E E = lrflNormSq3 E := by
      simp only [dotProduct, lrflNormSq3, sq]
    linarith
  exact ⟨hRecon, hParseval⟩

/-- Abstract discrete gradient for any 3 spatial difference operators `D`. -/
def lrflGrad {X : Type} (D : Fin 3 → (X → ℝ) → (X → ℝ)) (φ : X → ℝ) : Fin 3 → X → ℝ :=
  fun μ x => D μ φ x

/-- Abstract discrete scalar Laplacian `div_Dm(grad_Dp(phi))`. -/
def lrflLaplacian {X : Type} (Dm Dp : Fin 3 → (X → ℝ) → (X → ℝ)) (φ : X → ℝ) (x : X) : ℝ :=
  lrflDiv Dm (lrflGrad Dp φ) x

/-- Headline 5: Exact discrete vector-calculus identity `div(curl F) = 0` for any three pairwise
    commuting linear spatial difference operators (covering both cubic Yee and `D_4`-isotropic
    face-averaged Maxwell stencils identically), exact 1-step leapfrog Bianchi conservation
    `div B' = div B`, exact 1-step leapfrog Gauss conservation `div E' - rho' = div E - rho`
    under discrete continuity `rho' = rho - dt * div J`, exact 2-DOF transverse helicity basis
    completeness and Parseval identity in `R^3` (`k . E = 0 => E = (e1 . E) e1 + (e2 . E) e2`
    and `||E||^2 = (e1 . E)^2 + (e2 . E)^2`), and exact source-free discrete Proca leapfrog
    longitudinal Klein-Gordon equation `D_{n+1} - 2 D_n + D_{n-1} = dt^2 (Laplacian D_n - m^2 D_n)`
    for `D_n = div_-(E_n)` (`omega_L^2 = kappa^2 + m^2 > 0` for `m != 0`) versus exact static
    Gauss conservation `D_{n+1} - 2 D_n + D_{n-1} = 0` for massless Maxwell (`m = 0`). -/
theorem thm_lrfl_discrete_maxwell_gauss_bianchi_and_transverse_helicity_rank :
    (∀ {X : Type} (D : Fin 3 → (X → ℝ) → (X → ℝ)),
      (∀ (μ : Fin 3) (f g : X → ℝ) (x : X), D μ (fun y => f y + g y) x = D μ f x + D μ g x) →
      (∀ (μ : Fin 3) (f g : X → ℝ) (x : X), D μ (fun y => f y - g y) x = D μ f x - D μ g x) →
      (∀ (μ : Fin 3) (c : ℝ) (f : X → ℝ) (x : X), D μ (fun y => c * f y) x = c * D μ f x) →
      (∀ (μ ν : Fin 3) (f : X → ℝ) (x : X), D μ (D ν f) x = D ν (D μ f) x) →
      (∀ (F : Fin 3 → X → ℝ) (x : X), lrflDiv D (lrflCurl D F) x = 0) ∧
      (∀ (E B : Fin 3 → X → ℝ) (dt : ℝ) (x : X),
        let B' : Fin 3 → X → ℝ := fun μ y => B μ y - dt * lrflCurl D E μ y
        lrflDiv D B' x = lrflDiv D B x) ∧
      (∀ (E B J : Fin 3 → X → ℝ) (ρ : X → ℝ) (dt : ℝ) (x : X),
        let E' : Fin 3 → X → ℝ := fun μ y => E μ y + dt * (lrflCurl D B μ y - J μ y)
        let ρ' : X → ℝ := fun y => ρ y - dt * lrflDiv D J y
        lrflDiv D E' x - ρ' x = lrflDiv D E x - ρ x)) ∧
    (∀ (k e1 e2 E : Fin 3 → ℝ),
      0 < lrflNormSq3 k →
      dotProduct k e1 = 0 → dotProduct k e2 = 0 →
      dotProduct e1 e2 = 0 →
      lrflNormSq3 e1 = 1 → lrflNormSq3 e2 = 1 →
      dotProduct k E = 0 →
      (∀ i : Fin 3, E i = dotProduct e1 E * e1 i + dotProduct e2 E * e2 i) ∧
      lrflNormSq3 E = (dotProduct e1 E) ^ 2 + (dotProduct e2 E) ^ 2) ∧
    (∀ {X : Type} (Dm Dp : Fin 3 → (X → ℝ) → (X → ℝ)),
      (∀ (μ : Fin 3) (f g : X → ℝ) (x : X), Dm μ (fun y => f y + g y) x = Dm μ f x + Dm μ g x) →
      (∀ (μ : Fin 3) (f g : X → ℝ) (x : X), Dm μ (fun y => f y - g y) x = Dm μ f x - Dm μ g x) →
      (∀ (μ : Fin 3) (c : ℝ) (f : X → ℝ) (x : X), Dm μ (fun y => c * f y) x = c * Dm μ f x) →
      (∀ (μ ν : Fin 3) (f : X → ℝ) (x : X), Dm μ (Dm ν f) x = Dm ν (Dm μ f) x) →
      (∀ (μ : Fin 3) (c : ℝ) (f : X → ℝ) (x : X), Dp μ (fun y => c * f y) x = c * Dp μ f x) →
      (∀ (Eprev Ecur Bprev Bnext Aprev : Fin 3 → X → ℝ) (m dt : ℝ) (x : X),
        m ≠ 0 →
        (∀ μ y, Ecur μ y = Eprev μ y + dt * (lrflCurl Dm Bprev μ y + m ^ 2 * Aprev μ y)) →
        let A0 : X → ℝ := fun y => -(1 / m ^ 2) * lrflDiv Dm Ecur y
        let Anext : Fin 3 → X → ℝ := fun μ y => Aprev μ y + dt * (-Ecur μ y - lrflGrad Dp A0 μ y)
        let Enext : Fin 3 → X → ℝ := fun μ y => Ecur μ y + dt * (lrflCurl Dm Bnext μ y + m ^ 2 * Anext μ y)
        lrflDiv Dm Enext x - 2 * lrflDiv Dm Ecur x + lrflDiv Dm Eprev x =
          dt ^ 2 * (lrflLaplacian Dm Dp (lrflDiv Dm Ecur) x - m ^ 2 * lrflDiv Dm Ecur x)) ∧
      (∀ (Eprev Ecur Bprev Bnext : Fin 3 → X → ℝ) (dt : ℝ) (x : X),
        (∀ μ y, Ecur μ y = Eprev μ y + dt * lrflCurl Dm Bprev μ y) →
        let Enext : Fin 3 → X → ℝ := fun μ y => Ecur μ y + dt * lrflCurl Dm Bnext μ y
        lrflDiv Dm Enext x - 2 * lrflDiv Dm Ecur x + lrflDiv Dm Eprev x = 0)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro X D hAdd hSub hScale hComm
    refine ⟨lrfl_div_curl_zero D hSub hComm, ?_, ?_⟩
    · intro E B dt x B'
      have hStep : ∀ μ : Fin 3,
          D μ (fun y => B μ y - dt * lrflCurl D E μ y) x =
          D μ (B μ) x - dt * D μ (lrflCurl D E μ) x := by
        intro μ
        rw [hSub μ (B μ) (fun y => dt * lrflCurl D E μ y) x, hScale μ dt (lrflCurl D E μ) x]
      have hZero := lrfl_div_curl_zero D hSub hComm E x
      unfold lrflDiv at hZero ⊢
      dsimp only [B']
      rw [hStep 0, hStep 1, hStep 2]
      calc
        D 0 (B 0) x - dt * D 0 (lrflCurl D E 0) x +
            (D 1 (B 1) x - dt * D 1 (lrflCurl D E 1) x) +
            (D 2 (B 2) x - dt * D 2 (lrflCurl D E 2) x)
            = D 0 (B 0) x + D 1 (B 1) x + D 2 (B 2) x -
              dt * (D 0 (lrflCurl D E 0) x + D 1 (lrflCurl D E 1) x + D 2 (lrflCurl D E 2) x) := by
              ring
        _ = D 0 (B 0) x + D 1 (B 1) x + D 2 (B 2) x := by rw [hZero]; ring
    · intro E B J ρ dt x E' ρ'
      have hStep : ∀ μ : Fin 3,
          D μ (fun y => E μ y + dt * (lrflCurl D B μ y - J μ y)) x =
          D μ (E μ) x + dt * (D μ (lrflCurl D B μ) x - D μ (J μ) x) := by
        intro μ
        rw [hAdd μ (E μ) (fun y => dt * (lrflCurl D B μ y - J μ y)) x,
            hScale μ dt (fun y => lrflCurl D B μ y - J μ y) x,
            hSub μ (lrflCurl D B μ) (J μ) x]
      have hZero := lrfl_div_curl_zero D hSub hComm B x
      unfold lrflDiv at hZero ⊢
      dsimp only [E', ρ']
      unfold lrflDiv
      rw [hStep 0, hStep 1, hStep 2]
      calc
        D 0 (E 0) x + dt * (D 0 (lrflCurl D B 0) x - D 0 (J 0) x) +
            (D 1 (E 1) x + dt * (D 1 (lrflCurl D B 1) x - D 1 (J 1) x)) +
            (D 2 (E 2) x + dt * (D 2 (lrflCurl D B 2) x - D 2 (J 2) x)) -
            (ρ x - dt * (D 0 (J 0) x + D 1 (J 1) x + D 2 (J 2) x))
            = D 0 (E 0) x + D 1 (E 1) x + D 2 (E 2) x - ρ x +
              dt * (D 0 (lrflCurl D B 0) x + D 1 (lrflCurl D B 1) x + D 2 (lrflCurl D B 2) x) := by
              ring
        _ = D 0 (E 0) x + D 1 (E 1) x + D 2 (E 2) x - ρ x := by rw [hZero]; ring
  · intro k e1 e2 E hkPos hKe1 hKe2 hE12 hN1 hN2 hKE
    have ⟨hRecon, hPars⟩ := lrfl_transverse_basis_parseval k e1 e2 E hkPos hKe1 hKe2 hE12 hN1 hN2
    have huE : dotProduct ((1 / Real.sqrt (lrflNormSq3 k)) • k) E = 0 := by
      rw [smul_dotProduct, hKE, smul_zero]
    constructor
    · intro i
      have hi := hRecon i
      rw [huE, zero_mul, zero_add] at hi
      exact hi
    · rw [huE] at hPars
      linarith
  · intro X Dm Dp hAdd hSub hScale hComm hScaleP
    have hDivAdd : ∀ (F G : Fin 3 → X → ℝ) (y : X),
        lrflDiv Dm (fun μ z => F μ z + G μ z) y = lrflDiv Dm F y + lrflDiv Dm G y := by
      intro F G y
      unfold lrflDiv
      rw [hAdd 0 (F 0) (G 0) y, hAdd 1 (F 1) (G 1) y, hAdd 2 (F 2) (G 2) y]
      ring
    have hDivSub : ∀ (F G : Fin 3 → X → ℝ) (y : X),
        lrflDiv Dm (fun μ z => F μ z - G μ z) y = lrflDiv Dm F y - lrflDiv Dm G y := by
      intro F G y
      unfold lrflDiv
      rw [hSub 0 (F 0) (G 0) y, hSub 1 (F 1) (G 1) y, hSub 2 (F 2) (G 2) y]
      ring
    have hDivScale : ∀ (c : ℝ) (F : Fin 3 → X → ℝ) (y : X),
        lrflDiv Dm (fun μ z => c * F μ z) y = c * lrflDiv Dm F y := by
      intro c F y
      unfold lrflDiv
      rw [hScale 0 c (F 0) y, hScale 1 c (F 1) y, hScale 2 c (F 2) y]
      ring
    have hDivNeg : ∀ (F : Fin 3 → X → ℝ) (y : X),
        lrflDiv Dm (fun μ z => -(F μ z)) y = -lrflDiv Dm F y := by
      intro F y
      have hEq : (fun μ z => -(F μ z)) = (fun μ z => (-1 : ℝ) * F μ z) := by
        funext μ z; ring
      rw [hEq, hDivScale (-1) F y]
      ring
    constructor
    · intro Eprev Ecur Bprev Bnext Aprev m dt x hm hPrev A0 Anext Enext
      have hM2ne : m ^ 2 ≠ 0 := pow_ne_zero 2 hm
      have hEcurEq : Ecur = fun μ y => Eprev μ y + dt * (lrflCurl Dm Bprev μ y + m ^ 2 * Aprev μ y) := by
        funext μ y; exact hPrev μ y
      have hDivCur : lrflDiv Dm Ecur x = lrflDiv Dm Eprev x + dt * (m ^ 2 * lrflDiv Dm Aprev x) := by
        conv_lhs => rw [hEcurEq]
        rw [hDivAdd, hDivScale, hDivAdd, lrfl_div_curl_zero Dm hSub hComm Bprev x, zero_add, hDivScale]
      have hDivNext : lrflDiv Dm Enext x = lrflDiv Dm Ecur x + dt * (m ^ 2 * lrflDiv Dm Anext x) := by
        dsimp only [Enext]
        rw [hDivAdd, hDivScale, hDivAdd, lrfl_div_curl_zero Dm hSub hComm Bnext x, zero_add, hDivScale]
      have hGradA0 : lrflGrad Dp A0 = fun μ y => (-(1 / m ^ 2)) * lrflGrad Dp (lrflDiv Dm Ecur) μ y := by
        funext μ y
        unfold lrflGrad
        exact hScaleP μ (-(1 / m ^ 2)) (lrflDiv Dm Ecur) y
      have hDivAnext : lrflDiv Dm Anext x =
          lrflDiv Dm Aprev x + dt * (-lrflDiv Dm Ecur x + (1 / m ^ 2) * lrflLaplacian Dm Dp (lrflDiv Dm Ecur) x) := by
        dsimp only [Anext]
        rw [hDivAdd, hDivScale, hDivSub, hDivNeg, hGradA0, hDivScale]
        unfold lrflLaplacian
        ring
      rw [hDivNext, hDivAnext]
      have hDiffPrev : lrflDiv Dm Ecur x - lrflDiv Dm Eprev x = dt * (m ^ 2 * lrflDiv Dm Aprev x) := by
        linarith
      calc
        lrflDiv Dm Ecur x +
            dt * (m ^ 2 * (lrflDiv Dm Aprev x +
              dt * (-lrflDiv Dm Ecur x + (1 / m ^ 2) * lrflLaplacian Dm Dp (lrflDiv Dm Ecur) x))) -
            2 * lrflDiv Dm Ecur x + lrflDiv Dm Eprev x
            = -(lrflDiv Dm Ecur x - lrflDiv Dm Eprev x) + dt * (m ^ 2 * lrflDiv Dm Aprev x) +
              dt ^ 2 * ((m ^ 2 * (1 / m ^ 2)) * lrflLaplacian Dm Dp (lrflDiv Dm Ecur) x -
                m ^ 2 * lrflDiv Dm Ecur x) := by ring
        _ = dt ^ 2 * ((m ^ 2 * (1 / m ^ 2)) * lrflLaplacian Dm Dp (lrflDiv Dm Ecur) x -
              m ^ 2 * lrflDiv Dm Ecur x) := by rw [hDiffPrev]; ring
        _ = dt ^ 2 * (lrflLaplacian Dm Dp (lrflDiv Dm Ecur) x - m ^ 2 * lrflDiv Dm Ecur x) := by
              have hOne : m ^ 2 * (1 / m ^ 2) = 1 := by field_simp [hM2ne]
              rw [hOne, one_mul]
    · intro Eprev Ecur Bprev Bnext dt x hPrev Enext
      have hEcurEq : Ecur = fun μ y => Eprev μ y + dt * lrflCurl Dm Bprev μ y := by
        funext μ y; exact hPrev μ y
      have hDivCur : lrflDiv Dm Ecur x = lrflDiv Dm Eprev x := by
        conv_lhs => rw [hEcurEq]
        rw [hDivAdd, hDivScale, lrfl_div_curl_zero Dm hSub hComm Bprev x, mul_zero, add_zero]
      have hDivNext : lrflDiv Dm Enext x = lrflDiv Dm Ecur x := by
        dsimp only [Enext]
        rw [hDivAdd, hDivScale, lrfl_div_curl_zero Dm hSub hComm Bnext x, mul_zero, add_zero]
      linarith

end LorentzRGSelfSyncAndFiniteLinkGauge
end Vibe
