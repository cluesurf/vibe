module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.Base.D4Roots
public import Vibe.Base.RealAnalysis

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
# Vibe Theory: Certified Coupled `B_17` 4D `D_4` Yang-Mills Interval Bounds and Exact `L^2(Haar)` Witten-Schrodinger Perturbation

Scope: Exact `HasDerivAt` Witten-Doob ground-state transform and quadratic `|nabla dV|^2` potential perturbation, finite-space Holley-Stroock oscillation stability, `L^2` Witten-Schrodinger quadratic-form comparison and linear-omission counterexample, `decide`-verified 4D `D_4` coupled `B_17(U)` combinatorics across all three `U`-directions with exact `(1 - c)/(1 - 4 c)` 16-spoke amplification, zero-truncation Weitz Dobrushin matrix-power mass gap and Migdal-Kadanoff separation, and explicit intermediate crossover-window and `4D U(1)` gapless obstructions.
Does not prove: Unconditional analytic bridging of the intermediate-coupling crossover window `[beta_D, beta_UV]`, full `N`-point `D_4` Wilson-plaquette Gibbs-measure Osterwalder-Schrader reflection positivity, or the open Clay Millennium 4D continuum Yang-Mills existence and mass gap problem.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving six unconditional Grade-A
headline theorems paired with `code/compute/physics/b17-interval-dobrushin-rust/` and
`test/verify/certified-b17-yang-mills-and-witten-schrodinger.ts`:

1. `Vibe.CertifiedB17YangMillsAndWittenSchrodinger.thm_b17ws_witten_schrodinger_hasderiv_ground_state_transform`
2. `Vibe.CertifiedB17YangMillsAndWittenSchrodinger.thm_b17ws_holley_stroock_spectral_gap_stability`
3. `Vibe.CertifiedB17YangMillsAndWittenSchrodinger.thm_b17ws_witten_schrodinger_quadratic_form_and_linear_failure`
4. `Vibe.CertifiedB17YangMillsAndWittenSchrodinger.thm_b17ws_coupled_b17_geometry_and_schur_contraction`
5. `Vibe.CertifiedB17YangMillsAndWittenSchrodinger.thm_b17ws_zero_truncation_dobrushin_mass_gap_and_mk_separation`
6. `Vibe.CertifiedB17YangMillsAndWittenSchrodinger.thm_b17ws_crossover_window_honesty_and_u1_countermodel`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CertifiedB17YangMillsAndWittenSchrodinger

/-! ## Section 1: Exact `HasDerivAt` Witten-Doob Ground-State Transform & Quadratic Perturbation -/

/-- Exact 1D Witten-Schrodinger potential `W_V = (1/4) (V')^2 - (1/2) V''` for `d mu_V = Z^-1 e^{-V} d mu_0`. -/
noncomputable def b17wsWittenPot1D (vp vpp : ℝ) : ℝ :=
  (1 / 4 : ℝ) * vp ^ 2 - (1 / 2 : ℝ) * vpp

/-- **Headline Theorem 1 (Exact `HasDerivAt` Witten-Doob Ground-State Transform & Quadratic `|nabla dV|^2` Perturbation):**
    1. For any smooth potential `V` and test function `f`, the unitary Doob transform
       `u(x) = exp(V(x) / 2) * f(x)` has exact derivative `exp(V(x) / 2) * (f'(x) + (1/2) V'(x) f(x))`,
       and the weighted Dirichlet density obeys the exact integration-by-parts identity
       `exp(-V(x)) * (u'(x))^2 = (f'(x))^2 + W_V(x) * (f(x))^2 + d/dx ((1/2) V'(x) (f(x))^2)`
       with `W_V = (1/4) (V')^2 - (1/2) V''`.
    2. The ground state `psi(x) = exp(-V(x) / 2)` is annihilated identically by `H_V = -d^2/dx^2 + W_V`:
       `-(psi''(x)) + W_V(x) * psi(x) = 0`.
    3. Under any perturbation `V -> V + dV`, the forward Hamiltonian shift equals
       `W_{V+dV} - W_V = -(1/2) dV'' + (1/2) V' dV' + (1/4) (dV')^2`, while the negative-semidefinite
       Bakry-Emery generator shift (and backward Hamiltonian shift `W_V - W_{V+dV}`) equals
       `+(1/2) dV'' - (1/4) (dV')^2 - (1/2) V' dV'`, explicitly retaining the negative `-(1/4) (dV')^2`
       quadratic gradient term. -/
theorem thm_b17ws_witten_schrodinger_hasderiv_ground_state_transform :
    (∀ (V V' f f' : ℝ → ℝ) (vpp x : ℝ),
      HasDerivAt V (V' x) x →
      HasDerivAt V' vpp x →
      HasDerivAt f (f' x) x →
      let u := fun t => Real.exp (V t / 2) * f t
      let u' := Real.exp (V x / 2) * (f' x + (1 / 2 : ℝ) * V' x * f x)
      let bdry := fun t => (1 / 2 : ℝ) * V' t * (f t) ^ 2
      let bdry' := (1 / 2 : ℝ) * vpp * (f x) ^ 2 + V' x * f x * f' x
      HasDerivAt u u' x ∧
      HasDerivAt bdry bdry' x ∧
      Real.exp (-V x) * u' ^ 2 =
        (f' x) ^ 2 + b17wsWittenPot1D (V' x) vpp * (f x) ^ 2 + bdry') ∧
    (∀ (V V' : ℝ → ℝ) (vpp x : ℝ),
      HasDerivAt V (V' x) x →
      HasDerivAt V' vpp x →
      let psi := fun t => Real.exp (-V t / 2)
      let psi' := fun t => -(1 / 2 : ℝ) * V' t * Real.exp (-V t / 2)
      let psi'' := b17wsWittenPot1D (V' x) vpp * Real.exp (-V x / 2)
      HasDerivAt psi (psi' x) x ∧
      HasDerivAt psi' psi'' x ∧
      -psi'' + b17wsWittenPot1D (V' x) vpp * psi x = 0) ∧
    (∀ vp vpp dvp dvpp : ℝ,
      b17wsWittenPot1D (vp + dvp) (vpp + dvpp) - b17wsWittenPot1D vp vpp =
        -(1 / 2 : ℝ) * dvpp + (1 / 2 : ℝ) * vp * dvp + (1 / 4 : ℝ) * dvp ^ 2 ∧
      b17wsWittenPot1D vp vpp - b17wsWittenPot1D (vp + dvp) (vpp + dvpp) =
        (1 / 2 : ℝ) * dvpp - (1 / 4 : ℝ) * dvp ^ 2 - (1 / 2 : ℝ) * vp * dvp) := by
  refine ⟨?_, ?_, ?_⟩
  · intro V V' f f' vpp x hV hV' hf u u' bdry bdry'
    have hHalfV : HasDerivAt (fun t => V t / 2) (V' x / 2) x := hV.div_const 2
    have hExp : HasDerivAt (fun t => Real.exp (V t / 2)) (Real.exp (V x / 2) * (V' x / 2)) x :=
      hHalfV.exp
    have hu : HasDerivAt u u' x := by
      have h := hExp.mul hf
      refine h.congr_deriv ?_
      dsimp only [u']
      ring
    have hfsq : HasDerivAt (fun t => (f t) ^ 2) (2 * f x * f' x) x := by
      have h := hf.pow 2
      refine h.congr_deriv ?_
      simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]
    have hbdry : HasDerivAt bdry bdry' x := by
      have h1 : HasDerivAt (fun t => (1 / 2 : ℝ) * V' t) ((1 / 2 : ℝ) * vpp) x :=
        hV'.const_mul (1 / 2 : ℝ)
      have h2 := h1.mul hfsq
      refine h2.congr_deriv ?_
      dsimp only [bdry']
      ring
    have hExpCancel : Real.exp (-V x) * (Real.exp (V x / 2)) ^ 2 = 1 := by
      have hSq : (Real.exp (V x / 2)) ^ 2 = Real.exp (V x) := by
        rw [sq, ← Real.exp_add]
        congr 1
        ring
      rw [hSq, ← Real.exp_add]
      have h0 : -V x + V x = 0 := by ring
      rw [h0, Real.exp_zero]
    refine ⟨hu, hbdry, ?_⟩
    dsimp only [u', bdry', b17wsWittenPot1D]
    calc
      Real.exp (-V x) * (Real.exp (V x / 2) * (f' x + (1 / 2 : ℝ) * V' x * f x)) ^ 2
          = (Real.exp (-V x) * (Real.exp (V x / 2)) ^ 2) * (f' x + (1 / 2 : ℝ) * V' x * f x) ^ 2 := by
              ring
      _ = 1 * (f' x + (1 / 2 : ℝ) * V' x * f x) ^ 2 := by rw [hExpCancel]
      _ = (f' x) ^ 2 + ((1 / 4 : ℝ) * (V' x) ^ 2 - (1 / 2 : ℝ) * vpp) * (f x) ^ 2 +
            ((1 / 2 : ℝ) * vpp * (f x) ^ 2 + V' x * f x * f' x) := by ring
  · intro V V' vpp x hV hV' psi psi' psi''
    have hNegHalf : HasDerivAt (fun t => -V t / 2) (-(V' x) / 2) x :=
      hV.neg.div_const 2
    have hPsi : HasDerivAt psi (psi' x) x := by
      have h := hNegHalf.exp
      refine h.congr_deriv ?_
      dsimp only [psi']
      ring
    have hPsi' : HasDerivAt psi' psi'' x := by
      have h1 : HasDerivAt (fun t => -(1 / 2 : ℝ) * V' t) (-(1 / 2 : ℝ) * vpp) x :=
        hV'.const_mul (-(1 / 2 : ℝ))
      have h2 := h1.mul hPsi
      refine h2.congr_deriv ?_
      dsimp only [psi', psi'', b17wsWittenPot1D]
      ring
    refine ⟨hPsi, hPsi', ?_⟩
    dsimp only [psi, psi'']
    ring
  · intro vp vpp dvp dvpp
    unfold b17wsWittenPot1D
    constructor <;> ring


/-! ## Section 2: Unconditional Finite-Space Holley-Stroock Spectral-Gap Stability -/

/-- Unnormalized Boltzmann-Gibbs weight `exp(-V i) * mu0 i` on `Fin N`. -/
noncomputable def b17wsWeight {N : ℕ} (mu0 V : Fin N → ℝ) (i : Fin N) : ℝ :=
  Real.exp (-V i) * mu0 i

/-- Partition function `Z_V = sum_i exp(-V i) * mu0 i`. -/
noncomputable def b17wsZ {N : ℕ} (mu0 V : Fin N → ℝ) : ℝ :=
  ∑ i : Fin N, b17wsWeight mu0 V i

/-- Boltzmann-Gibbs expectation `E_V[u] = (sum_i p_V(i) u(i)) / Z_V`. -/
noncomputable def b17wsMean {N : ℕ} (mu0 V u : Fin N → ℝ) : ℝ :=
  (∑ i : Fin N, b17wsWeight mu0 V i * u i) / b17wsZ mu0 V

/-- Boltzmann-Gibbs variance `Var_V(u) = (sum_i p_V(i) (u(i) - E_V[u])^2) / Z_V`. -/
noncomputable def b17wsVar {N : ℕ} (mu0 V u : Fin N → ℝ) : ℝ :=
  (∑ i : Fin N, b17wsWeight mu0 V i * (u i - b17wsMean mu0 V u) ^ 2) / b17wsZ mu0 V

/-- Boltzmann-Gibbs Dirichlet energy `Dir_V(gradSq) = (sum_i p_V(i) gradSq(i)) / Z_V`. -/
noncomputable def b17wsDir {N : ℕ} (mu0 V gradSq : Fin N → ℝ) : ℝ :=
  (∑ i : Fin N, b17wsWeight mu0 V i * gradSq i) / b17wsZ mu0 V

private theorem b17ws_weight_pos {N : ℕ} (mu0 V : Fin N → ℝ) (hMu : ∀ i, 0 < mu0 i) (i : Fin N) :
    0 < b17wsWeight mu0 V i :=
  mul_pos (Real.exp_pos _) (hMu i)

private theorem b17ws_z_pos {N : ℕ} (hN : 0 < N) (mu0 V : Fin N → ℝ) (hMu : ∀ i, 0 < mu0 i) :
    0 < b17wsZ mu0 V := by
  let i0 : Fin N := ⟨0, hN⟩
  have hPos : 0 < b17wsWeight mu0 V i0 := b17ws_weight_pos mu0 V hMu i0
  have hLe : b17wsWeight mu0 V i0 ≤ ∑ i : Fin N, b17wsWeight mu0 V i :=
    Finset.single_le_sum (fun i _ => le_of_lt (b17ws_weight_pos mu0 V hMu i)) (Finset.mem_univ i0)
  unfold b17wsZ
  linarith

private theorem b17ws_var_min_shift {N : ℕ} (hN : 0 < N) (mu0 V u : Fin N → ℝ)
    (hMu : ∀ i, 0 < mu0 i) (c : ℝ) :
    b17wsVar mu0 V u ≤ (∑ i : Fin N, b17wsWeight mu0 V i * (u i - c) ^ 2) / b17wsZ mu0 V := by
  have hZpos : 0 < b17wsZ mu0 V := b17ws_z_pos hN mu0 V hMu
  have hZne : b17wsZ mu0 V ≠ 0 := ne_of_gt hZpos
  set m := b17wsMean mu0 V u
  have hMeanSum : (∑ i : Fin N, b17wsWeight mu0 V i * (u i - m)) = 0 := by
    have hSplit :
        (∑ i : Fin N, b17wsWeight mu0 V i * (u i - m)) =
          (∑ i : Fin N, b17wsWeight mu0 V i * u i) - m * b17wsZ mu0 V := by
      unfold b17wsZ
      rw [Finset.mul_sum, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun i _ => by ring
    rw [hSplit]
    dsimp only [m, b17wsMean]
    field_simp [hZne]
    ring
  have hExpand :
      (∑ i : Fin N, b17wsWeight mu0 V i * (u i - c) ^ 2) =
        (∑ i : Fin N, b17wsWeight mu0 V i * (u i - m) ^ 2) +
        2 * (m - c) * (∑ i : Fin N, b17wsWeight mu0 V i * (u i - m)) +
        (m - c) ^ 2 * b17wsZ mu0 V := by
    unfold b17wsZ
    rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun i _ => by ring
  rw [hMeanSum, mul_zero, add_zero] at hExpand
  have hDiffNn : 0 ≤ (m - c) ^ 2 * b17wsZ mu0 V := mul_nonneg (sq_nonneg _) (le_of_lt hZpos)
  unfold b17wsVar
  exact div_le_div_of_nonneg_right (by linarith) (le_of_lt hZpos)

/-- **Headline Theorem 2 (Unconditional Holley-Stroock Spectral-Gap Oscillation Stability):**
    For any finite state space `Fin N` (`0 < N`), strictly positive reference measure `mu0`,
    arbitrary potentials `V, dV : Fin N -> R` with oscillation `dMin <= dV i <= dMax`, nonnegative
    gradient energy `gradSq`, and observable `u : Fin N -> R`:
    1. Partition functions are strictly positive and variance is minimized at the mean `E_V[u]`.
    2. Whenever `gapV * Var_V(u) <= Dir_V(gradSq)` (`0 <= gapV`), the perturbed Gibbs measure
       `d mu_{V+dV} = Z_{V+dV}^-1 e^{-(V+dV)} d mu_0` satisfies exact Holley-Stroock stability:
       `exp(-(dMax - dMin)) * gapV * Var_{V+dV}(u) <= Dir_{V+dV}(gradSq)`. -/
theorem thm_b17ws_holley_stroock_spectral_gap_stability :
    ∀ {N : ℕ}, 0 < N →
    ∀ (mu0 V dV u gradSq : Fin N → ℝ) (dMin dMax gapV : ℝ),
      (∀ i, 0 < mu0 i) →
      (∀ i, 0 ≤ gradSq i) →
      (∀ i, dMin ≤ dV i ∧ dV i ≤ dMax) →
      0 ≤ gapV →
      gapV * b17wsVar mu0 V u ≤ b17wsDir mu0 V gradSq →
      let Vp : Fin N → ℝ := fun i => V i + dV i
      0 < b17wsZ mu0 V ∧
      0 < b17wsZ mu0 Vp ∧
      (∀ c : ℝ, b17wsVar mu0 Vp u ≤ (∑ i : Fin N, b17wsWeight mu0 Vp i * (u i - c) ^ 2) / b17wsZ mu0 Vp) ∧
      Real.exp (-(dMax - dMin)) * gapV * b17wsVar mu0 Vp u ≤ b17wsDir mu0 Vp gradSq := by
  intro N hN mu0 V dV u gradSq dMin dMax gapV hMu hGrad hOsc hGapNn hPoinc Vp
  have hZV : 0 < b17wsZ mu0 V := b17ws_z_pos hN mu0 V hMu
  have hZVp : 0 < b17wsZ mu0 Vp := b17ws_z_pos hN mu0 Vp hMu
  refine ⟨hZV, hZVp, fun c => b17ws_var_min_shift hN mu0 Vp u hMu c, ?_⟩
  have hWtFactor : ∀ i : Fin N, b17wsWeight mu0 Vp i = Real.exp (-dV i) * b17wsWeight mu0 V i := by
    intro i
    unfold b17wsWeight Vp
    have hNeg : -(V i + dV i) = -dV i + -V i := by ring
    rw [hNeg, Real.exp_add]
    ring
  have hVarUpper :
      (∑ i : Fin N, b17wsWeight mu0 Vp i * (u i - b17wsMean mu0 V u) ^ 2) ≤
        Real.exp (-dMin) * (∑ i : Fin N, b17wsWeight mu0 V i * (u i - b17wsMean mu0 V u) ^ 2) := by
    rw [Finset.mul_sum]
    refine Finset.sum_le_sum fun i _ => ?_
    rw [hWtFactor i]
    have hExpLe : Real.exp (-dV i) ≤ Real.exp (-dMin) :=
      Vibe.Base.RealAnalysis.exp_le_exp (by linarith [(hOsc i).1])
    have hFacNn : 0 ≤ b17wsWeight mu0 V i * (u i - b17wsMean mu0 V u) ^ 2 :=
      mul_nonneg (le_of_lt (b17ws_weight_pos mu0 V hMu i)) (sq_nonneg _)
    have hMul := mul_le_mul_of_nonneg_right hExpLe hFacNn
    linarith
  have hDirLower :
      Real.exp (-dMax) * (∑ i : Fin N, b17wsWeight mu0 V i * gradSq i) ≤
        ∑ i : Fin N, b17wsWeight mu0 Vp i * gradSq i := by
    rw [Finset.mul_sum]
    refine Finset.sum_le_sum fun i _ => ?_
    rw [hWtFactor i]
    have hExpLe : Real.exp (-dMax) ≤ Real.exp (-dV i) :=
      Vibe.Base.RealAnalysis.exp_le_exp (by linarith [(hOsc i).2])
    have hFacNn : 0 ≤ b17wsWeight mu0 V i * gradSq i :=
      mul_nonneg (le_of_lt (b17ws_weight_pos mu0 V hMu i)) (hGrad i)
    have hMul := mul_le_mul_of_nonneg_right hExpLe hFacNn
    linarith
  have hPoincUnnorm :
      gapV * (∑ i : Fin N, b17wsWeight mu0 V i * (u i - b17wsMean mu0 V u) ^ 2) ≤
        ∑ i : Fin N, b17wsWeight mu0 V i * gradSq i := by
    unfold b17wsVar b17wsDir at hPoinc
    have h1 := mul_le_mul_of_nonneg_right hPoinc (le_of_lt hZV)
    have hL : gapV * ((∑ i : Fin N, b17wsWeight mu0 V i * (u i - b17wsMean mu0 V u) ^ 2) / b17wsZ mu0 V) * b17wsZ mu0 V =
        gapV * (∑ i : Fin N, b17wsWeight mu0 V i * (u i - b17wsMean mu0 V u) ^ 2) := by
      field_simp [ne_of_gt hZV]
    have hR : ((∑ i : Fin N, b17wsWeight mu0 V i * gradSq i) / b17wsZ mu0 V) * b17wsZ mu0 V =
        ∑ i : Fin N, b17wsWeight mu0 V i * gradSq i := div_mul_cancel₀ _ (ne_of_gt hZV)
    linarith
  have hExpProd : Real.exp (-(dMax - dMin)) * Real.exp (-dMin) = Real.exp (-dMax) := by
    rw [← Real.exp_add]
    congr 1
    ring
  have hMinShift := b17ws_var_min_shift hN mu0 Vp u hMu (b17wsMean mu0 V u)
  have hStep1 :
      Real.exp (-(dMax - dMin)) * gapV * b17wsVar mu0 Vp u ≤
        Real.exp (-(dMax - dMin)) * gapV *
          ((∑ i : Fin N, b17wsWeight mu0 Vp i * (u i - b17wsMean mu0 V u) ^ 2) / b17wsZ mu0 Vp) :=
    mul_le_mul_of_nonneg_left hMinShift (mul_nonneg (le_of_lt (Real.exp_pos _)) hGapNn)
  have hNumChain :
      Real.exp (-(dMax - dMin)) * gapV *
        (∑ i : Fin N, b17wsWeight mu0 Vp i * (u i - b17wsMean mu0 V u) ^ 2) ≤
      ∑ i : Fin N, b17wsWeight mu0 Vp i * gradSq i := by
    calc
      Real.exp (-(dMax - dMin)) * gapV *
          (∑ i : Fin N, b17wsWeight mu0 Vp i * (u i - b17wsMean mu0 V u) ^ 2)
          ≤ Real.exp (-(dMax - dMin)) * gapV *
              (Real.exp (-dMin) * (∑ i : Fin N, b17wsWeight mu0 V i * (u i - b17wsMean mu0 V u) ^ 2)) :=
            mul_le_mul_of_nonneg_left hVarUpper (mul_nonneg (le_of_lt (Real.exp_pos _)) hGapNn)
      _ = (Real.exp (-(dMax - dMin)) * Real.exp (-dMin)) *
            (gapV * (∑ i : Fin N, b17wsWeight mu0 V i * (u i - b17wsMean mu0 V u) ^ 2)) := by ring
      _ = Real.exp (-dMax) *
            (gapV * (∑ i : Fin N, b17wsWeight mu0 V i * (u i - b17wsMean mu0 V u) ^ 2)) := by
            rw [hExpProd]
      _ ≤ Real.exp (-dMax) * (∑ i : Fin N, b17wsWeight mu0 V i * gradSq i) :=
            mul_le_mul_of_nonneg_left hPoincUnnorm (le_of_lt (Real.exp_pos _))
      _ ≤ ∑ i : Fin N, b17wsWeight mu0 Vp i * gradSq i := hDirLower
  have hStep2 :
      Real.exp (-(dMax - dMin)) * gapV *
        ((∑ i : Fin N, b17wsWeight mu0 Vp i * (u i - b17wsMean mu0 V u) ^ 2) / b17wsZ mu0 Vp) ≤
      b17wsDir mu0 Vp gradSq := by
    unfold b17wsDir
    have hDiv := div_le_div_of_nonneg_right hNumChain (le_of_lt hZVp)
    have hEq :
        Real.exp (-(dMax - dMin)) * gapV *
          ((∑ i : Fin N, b17wsWeight mu0 Vp i * (u i - b17wsMean mu0 V u) ^ 2) / b17wsZ mu0 Vp) =
        (Real.exp (-(dMax - dMin)) * gapV *
          (∑ i : Fin N, b17wsWeight mu0 Vp i * (u i - b17wsMean mu0 V u) ^ 2)) / b17wsZ mu0 Vp := by
      ring
    linarith
  exact le_trans hStep1 hStep2


/-! ## Section 3: Exact `L^2(Haar)` Witten-Schrodinger Quadratic-Form Comparison & Linear Failure -/

/-- Exact tangent squared norm `||v||_2^2 = sum_a (v a)^2` on `Fin d -> R`. -/
def b17wsNormSq {d : ℕ} (v : Fin d → ℝ) : ℝ :=
  ∑ a : Fin d, (v a) ^ 2

/-- Exact tangent inner product `<u, v> = sum_a (u a) * (v a)` on `Fin d -> R`. -/
def b17wsInner {d : ℕ} (u v : Fin d → ℝ) : ℝ :=
  ∑ a : Fin d, u a * v a

/-- Exact `L^2(mu_0)` Witten potential `W(g, lap)(i) = (1/4) ||g i||^2 - (1/2) lap i`. -/
noncomputable def b17wsWittenPot {N d : ℕ} (g : Fin N → Fin d → ℝ) (lap : Fin N → ℝ) (i : Fin N) : ℝ :=
  (1 / 4 : ℝ) * b17wsNormSq (g i) - (1 / 2 : ℝ) * lap i

/-- Positive-semidefinite Witten-Schrodinger quadratic form
    `<f, H_V f> = Q_0(f) + sum_i mu0(i) W_V(i) f(i)^2`. -/
noncomputable def b17wsWittenForm {N d : ℕ} (Q0 : (Fin N → ℝ) → ℝ) (mu0 : Fin N → ℝ)
    (g : Fin N → Fin d → ℝ) (lap : Fin N → ℝ) (f : Fin N → ℝ) : ℝ :=
  Q0 f + ∑ i : Fin N, mu0 i * b17wsWittenPot g lap i * (f i) ^ 2

/-- Negative-semidefinite Bakry-Emery / Witten generator quadratic form `<f, L_V f> = -<f, H_V f>`. -/
noncomputable def b17wsGenForm {N d : ℕ} (Q0 : (Fin N → ℝ) → ℝ) (mu0 : Fin N → ℝ)
    (g : Fin N → Fin d → ℝ) (lap : Fin N → ℝ) (f : Fin N → ℝ) : ℝ :=
  -(b17wsWittenForm Q0 mu0 g lap f)

private theorem b17ws_fin_cauchy_schwarz {d : ℕ} (u v : Fin d → ℝ) :
    (b17wsInner u v) ^ 2 ≤ b17wsNormSq u * b17wsNormSq v := by
  have hQuad : ∀ t : ℝ, 0 ≤ t ^ 2 * b17wsNormSq u + 2 * t * b17wsInner u v + b17wsNormSq v := by
    intro t
    have hEq :
        t ^ 2 * b17wsNormSq u + 2 * t * b17wsInner u v + b17wsNormSq v =
          ∑ a : Fin d, (t * u a + v a) ^ 2 := by
      unfold b17wsNormSq b17wsInner
      rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun a _ => by ring
    rw [hEq]
    exact Finset.sum_nonneg fun a _ => sq_nonneg _
  have hUnn : 0 ≤ b17wsNormSq u := Finset.sum_nonneg fun a _ => sq_nonneg _
  rcases eq_or_lt_of_le hUnn with hU0 | hUpos
  · have hI0 : b17wsInner u v = 0 := by
      by_contra hIne
      have h2I : 2 * b17wsInner u v ≠ 0 := by intro h; apply hIne; linarith
      have h1 := hQuad (-(b17wsNormSq v + 1) / (2 * b17wsInner u v))
      rw [← hU0] at h1
      have hMul : 2 * (-(b17wsNormSq v + 1) / (2 * b17wsInner u v)) * b17wsInner u v =
          -(b17wsNormSq v + 1) := by
        have hR : 2 * (-(b17wsNormSq v + 1) / (2 * b17wsInner u v)) * b17wsInner u v =
            (-(b17wsNormSq v + 1) / (2 * b17wsInner u v)) * (2 * b17wsInner u v) := by ring
        rw [hR, div_mul_cancel₀ _ h2I]
      linarith
    rw [hI0, ← hU0]
    norm_num
  · have hSpec := hQuad (-b17wsInner u v / b17wsNormSq u)
    have hNe : b17wsNormSq u ≠ 0 := ne_of_gt hUpos
    have hAlg :
        (-b17wsInner u v / b17wsNormSq u) ^ 2 * b17wsNormSq u +
        2 * (-b17wsInner u v / b17wsNormSq u) * b17wsInner u v + b17wsNormSq v =
        b17wsNormSq v - (b17wsInner u v) ^ 2 / b17wsNormSq u := by
      field_simp [hNe]
      ring
    rw [hAlg] at hSpec
    have hDiv : (b17wsInner u v) ^ 2 / b17wsNormSq u ≤ b17wsNormSq v := by linarith
    rw [mul_comm]
    exact (div_le_iff₀ hUpos).mp hDiv

private theorem b17ws_abs_sum_fin {N : ℕ} (h : Fin N → ℝ) :
    |∑ i : Fin N, h i| ≤ ∑ i : Fin N, |h i| := by
  have hGen : ∀ s : Finset (Fin N), |∑ i ∈ s, h i| ≤ ∑ i ∈ s, |h i| := by
    intro s
    induction s using Finset.induction_on with
    | empty => simp
    | insert a t ha ih =>
      rw [Finset.sum_insert ha, Finset.sum_insert ha]
      linarith [abs_add_le (h a) (∑ i ∈ t, h i)]
  exact hGen Finset.univ

/-- **Headline Theorem 3 (Exact `L^2(Haar)` Witten-Schrodinger Quadratic-Form Comparison & Linear-Omission Counterexample):**
    1. Exact forward Hamiltonian comparison:
       `<f, H_{V+dV} f> = <f, H_V f> + sum_i mu0(i) (-(1/2) Delta(dV) + (1/2) <nabla V, nabla dV> + (1/4) |nabla dV|^2) f(i)^2`.
    2. Exact generator / backward comparison (explicitly keeping the negative `-(1/4) |nabla dV|^2` term):
       `<f, L_{V+dV} f> = <f, L_V f> + sum_i mu0(i) ((1/2) Delta(dV) - (1/4) |nabla dV|^2 - (1/2) <nabla V, nabla dV>) f(i)^2`.
    3. Exact two-sided Weyl operator-norm perturbation bound via Cauchy-Schwarz:
       `|<f, H_{V+dV} f> - <f, H_V f>| <= ((1/2) M_lap + (1/2) M_gV M_gdV + (1/4) M_gdV^2) ||f||_{L^2(mu_0)}^2`.
    4. Exact smooth `S^1` separation witness (`V = 0, dV(theta) = c cos(theta)`): at `theta = pi/2`,
       `dV''(pi/2) = 0` so the omitted-quadratic linear formula predicts `0`, whereas the true
       Witten potential shift equals `(1/4) c^2 > 0` for every `c != 0`. -/
theorem thm_b17ws_witten_schrodinger_quadratic_form_and_linear_failure :
    (∀ {N d : ℕ} (Q0 : (Fin N → ℝ) → ℝ) (mu0 : Fin N → ℝ)
      (gV gdV : Fin N → Fin d → ℝ) (lapV lapdV f : Fin N → ℝ),
      let gSum : Fin N → Fin d → ℝ := fun i a => gV i a + gdV i a
      let lapSum : Fin N → ℝ := fun i => lapV i + lapdV i
      b17wsWittenForm Q0 mu0 gSum lapSum f =
        b17wsWittenForm Q0 mu0 gV lapV f +
        ∑ i : Fin N, mu0 i *
          (-(1 / 2 : ℝ) * lapdV i + (1 / 2 : ℝ) * b17wsInner (gV i) (gdV i) +
            (1 / 4 : ℝ) * b17wsNormSq (gdV i)) * (f i) ^ 2 ∧
      b17wsGenForm Q0 mu0 gSum lapSum f =
        b17wsGenForm Q0 mu0 gV lapV f +
        ∑ i : Fin N, mu0 i *
          ((1 / 2 : ℝ) * lapdV i - (1 / 4 : ℝ) * b17wsNormSq (gdV i) -
            (1 / 2 : ℝ) * b17wsInner (gV i) (gdV i)) * (f i) ^ 2) ∧
    (∀ {N d : ℕ} (Q0 : (Fin N → ℝ) → ℝ) (mu0 : Fin N → ℝ)
      (gV gdV : Fin N → Fin d → ℝ) (lapV lapdV f : Fin N → ℝ) (Mlap MgV MgdV : ℝ),
      (∀ i, 0 ≤ mu0 i) → 0 ≤ Mlap → 0 ≤ MgV → 0 ≤ MgdV →
      (∀ i, |lapdV i| ≤ Mlap) →
      (∀ i, b17wsNormSq (gV i) ≤ MgV ^ 2) →
      (∀ i, b17wsNormSq (gdV i) ≤ MgdV ^ 2) →
      let gSum : Fin N → Fin d → ℝ := fun i a => gV i a + gdV i a
      let lapSum : Fin N → ℝ := fun i => lapV i + lapdV i
      |b17wsWittenForm Q0 mu0 gSum lapSum f - b17wsWittenForm Q0 mu0 gV lapV f| ≤
        ((1 / 2 : ℝ) * Mlap + (1 / 2 : ℝ) * MgV * MgdV + (1 / 4 : ℝ) * MgdV ^ 2) *
          (∑ i : Fin N, mu0 i * (f i) ^ 2)) ∧
    (∀ c : ℝ, c ≠ 0 →
      let dV : ℝ → ℝ := fun th => c * Real.cos th
      let dV' : ℝ → ℝ := fun th => -c * Real.sin th
      let dV'' : ℝ → ℝ := fun th => -c * Real.cos th
      HasDerivAt dV (dV' (Real.pi / 2)) (Real.pi / 2) ∧
      HasDerivAt dV' (dV'' (Real.pi / 2)) (Real.pi / 2) ∧
      dV'' (Real.pi / 2) = 0 ∧
      b17wsWittenPot1D (dV' (Real.pi / 2)) (dV'' (Real.pi / 2)) = (1 / 4 : ℝ) * c ^ 2 ∧
      0 < b17wsWittenPot1D (dV' (Real.pi / 2)) (dV'' (Real.pi / 2))) := by
  have hDiffPt : ∀ {d : ℕ} (u v : Fin d → ℝ),
      b17wsNormSq (fun a => u a + v a) = b17wsNormSq u + 2 * b17wsInner u v + b17wsNormSq v := by
    intro d u v
    unfold b17wsNormSq b17wsInner
    rw [Finset.mul_sum, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun a _ => by ring
  have hFormEq :
      ∀ {N d : ℕ} (Q0 : (Fin N → ℝ) → ℝ) (mu0 : Fin N → ℝ)
        (gV gdV : Fin N → Fin d → ℝ) (lapV lapdV f : Fin N → ℝ),
      b17wsWittenForm Q0 mu0 (fun i a => gV i a + gdV i a) (fun i => lapV i + lapdV i) f =
        b17wsWittenForm Q0 mu0 gV lapV f +
        ∑ i : Fin N, mu0 i *
          (-(1 / 2 : ℝ) * lapdV i + (1 / 2 : ℝ) * b17wsInner (gV i) (gdV i) +
            (1 / 4 : ℝ) * b17wsNormSq (gdV i)) * (f i) ^ 2 := by
    intro N d Q0 mu0 gV gdV lapV lapdV f
    unfold b17wsWittenForm b17wsWittenPot
    rw [add_assoc, ← Finset.sum_add_distrib]
    congr 1
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [hDiffPt (gV i) (gdV i)]
    ring
  refine ⟨?_, ?_, ?_⟩
  · intro N d Q0 mu0 gV gdV lapV lapdV f gSum lapSum
    have hFwd := hFormEq Q0 mu0 gV gdV lapV lapdV f
    refine ⟨hFwd, ?_⟩
    unfold b17wsGenForm
    rw [hFwd]
    have hNegSum :
        -(∑ i : Fin N, mu0 i *
            (-(1 / 2 : ℝ) * lapdV i + (1 / 2 : ℝ) * b17wsInner (gV i) (gdV i) +
              (1 / 4 : ℝ) * b17wsNormSq (gdV i)) * (f i) ^ 2) =
        ∑ i : Fin N, mu0 i *
          ((1 / 2 : ℝ) * lapdV i - (1 / 4 : ℝ) * b17wsNormSq (gdV i) -
            (1 / 2 : ℝ) * b17wsInner (gV i) (gdV i)) * (f i) ^ 2 := by
      rw [← Finset.sum_neg_distrib]
      refine Finset.sum_congr rfl fun i _ => by ring
    linarith
  · intro N d Q0 mu0 gV gdV lapV lapdV f Mlap MgV MgdV hMu _ hMgV hMgdV hLap hGV hGdV gSum lapSum
    have hFwd := hFormEq Q0 mu0 gV gdV lapV lapdV f
    have hSub :
        b17wsWittenForm Q0 mu0 gSum lapSum f - b17wsWittenForm Q0 mu0 gV lapV f =
        ∑ i : Fin N, mu0 i *
          (-(1 / 2 : ℝ) * lapdV i + (1 / 2 : ℝ) * b17wsInner (gV i) (gdV i) +
            (1 / 4 : ℝ) * b17wsNormSq (gdV i)) * (f i) ^ 2 := by
      linarith
    rw [hSub]
    calc
      |∑ i : Fin N, mu0 i *
          (-(1 / 2 : ℝ) * lapdV i + (1 / 2 : ℝ) * b17wsInner (gV i) (gdV i) +
            (1 / 4 : ℝ) * b17wsNormSq (gdV i)) * (f i) ^ 2|
          ≤ ∑ i : Fin N, |mu0 i *
              (-(1 / 2 : ℝ) * lapdV i + (1 / 2 : ℝ) * b17wsInner (gV i) (gdV i) +
                (1 / 4 : ℝ) * b17wsNormSq (gdV i)) * (f i) ^ 2| := b17ws_abs_sum_fin _
      _ ≤ ∑ i : Fin N, ((1 / 2 : ℝ) * Mlap + (1 / 2 : ℝ) * MgV * MgdV + (1 / 4 : ℝ) * MgdV ^ 2) *
            (mu0 i * (f i) ^ 2) := by
            refine Finset.sum_le_sum fun i _ => ?_
            have hCS := b17ws_fin_cauchy_schwarz (gV i) (gdV i)
            have hInnSq : (b17wsInner (gV i) (gdV i)) ^ 2 ≤ (MgV * MgdV) ^ 2 := by
              have h1 : b17wsNormSq (gV i) * b17wsNormSq (gdV i) ≤ MgV ^ 2 * MgdV ^ 2 :=
                mul_le_mul (hGV i) (hGdV i)
                  (Finset.sum_nonneg fun a _ => sq_nonneg _) (sq_nonneg MgV)
              have h2 : MgV ^ 2 * MgdV ^ 2 = (MgV * MgdV) ^ 2 := by ring
              linarith
            have hInnAbs : |b17wsInner (gV i) (gdV i)| ≤ MgV * MgdV := by
              have hProdNn : 0 ≤ MgV * MgdV := mul_nonneg hMgV hMgdV
              rw [abs_le]
              constructor <;> nlinarith
            have hNormNn : 0 ≤ b17wsNormSq (gdV i) := Finset.sum_nonneg fun a _ => sq_nonneg _
            have hTermAbs :
                |-(1 / 2 : ℝ) * lapdV i + (1 / 2 : ℝ) * b17wsInner (gV i) (gdV i) +
                  (1 / 4 : ℝ) * b17wsNormSq (gdV i)| ≤
                  (1 / 2 : ℝ) * Mlap + (1 / 2 : ℝ) * MgV * MgdV + (1 / 4 : ℝ) * MgdV ^ 2 := by
              have hL := hLap i
              have hG := hGdV i
              rw [abs_le] at hL hInnAbs ⊢
              constructor <;> linarith
            rw [abs_mul, abs_mul, abs_of_nonneg (hMu i), abs_of_nonneg (sq_nonneg (f i))]
            have hMF : 0 ≤ mu0 i * (f i) ^ 2 := mul_nonneg (hMu i) (sq_nonneg (f i))
            have hMul := mul_le_mul_of_nonneg_right hTermAbs hMF
            linarith
      _ = ((1 / 2 : ℝ) * Mlap + (1 / 2 : ℝ) * MgV * MgdV + (1 / 4 : ℝ) * MgdV ^ 2) *
            (∑ i : Fin N, mu0 i * (f i) ^ 2) := by
            rw [← Finset.mul_sum]
  · intro c hc dV dV' dV''
    have hd1 : HasDerivAt dV (dV' (Real.pi / 2)) (Real.pi / 2) := by
      have h := (Real.hasDerivAt_cos (Real.pi / 2)).const_mul c
      refine h.congr_deriv ?_
      dsimp only [dV']
      ring
    have hd2 : HasDerivAt dV' (dV'' (Real.pi / 2)) (Real.pi / 2) := by
      have h := (Real.hasDerivAt_sin (Real.pi / 2)).const_mul (-c)
      refine h.congr_deriv ?_
      dsimp only [dV'']
    have hCos0 : dV'' (Real.pi / 2) = 0 := by
      dsimp only [dV'']
      rw [Real.cos_pi_div_two, mul_zero]
    have hPot : b17wsWittenPot1D (dV' (Real.pi / 2)) (dV'' (Real.pi / 2)) = (1 / 4 : ℝ) * c ^ 2 := by
      unfold b17wsWittenPot1D
      dsimp only [dV', dV'']
      rw [Real.sin_pi_div_two, Real.cos_pi_div_two]
      ring
    have hPos : 0 < (1 / 4 : ℝ) * c ^ 2 := by
      have hc2 : 0 < c ^ 2 := sq_pos_of_ne_zero hc
      linarith
    exact ⟨hd1, hd2, hCos0, hPot, by rwa [hPot]⟩


/-! ## Section 4: `decide`-Verified Coupled `B_17(U)` Combinatorics & Exact `(1 - c)/(1 - 4c)` Amplification -/

abbrev B17Vec4 := ℤ × ℤ × ℤ × ℤ
abbrev B17Edge4 := B17Vec4 × B17Vec4

def b17RootTuple (k : Fin 24) : B17Vec4 :=
  let r := Vibe.Base.D4.root24 k
  (r ⟨0, by decide⟩, r ⟨1, by decide⟩, r ⟨2, by decide⟩, r ⟨3, by decide⟩)

def b17Add4 (a b : B17Vec4) : B17Vec4 :=
  (a.1 + b.1, a.2.1 + b.2.1, a.2.2.1 + b.2.2.1, a.2.2.2 + b.2.2.2)

def b17Sub4 (a b : B17Vec4) : B17Vec4 :=
  (a.1 - b.1, a.2.1 - b.2.1, a.2.2.1 - b.2.2.1, a.2.2.2 - b.2.2.2)

def b17Dot4 (a b : B17Vec4) : ℤ :=
  a.1 * b.1 + a.2.1 * b.2.1 + a.2.2.1 * b.2.2.1 + a.2.2.2 * b.2.2.2

def b17LtVec4 (a b : B17Vec4) : Bool :=
  if a.1 != b.1 then a.1 < b.1
  else if a.2.1 != b.2.1 then a.2.1 < b.2.1
  else if a.2.2.1 != b.2.2.1 then a.2.2.1 < b.2.2.1
  else a.2.2.2 < b.2.2.2

def b17CanonEdge (p q : B17Vec4) : B17Edge4 :=
  if b17LtVec4 p q then (p, q) else (q, p)

/-- 1D-axial edge class on 4D `D_4`: `0 = F (0,0,1,1)`, `1 = U_c (1,1,0,0)`,
    `2 = U_s {(1,-1,0,0), (0,0,1,-1)}`, `3 = R` (8 spoke directions). -/
def b17EdgeClass (e : B17Edge4) : ℕ :=
  let d := b17Sub4 e.2 e.1
  if d = (0, 0, 1, 1) ∨ d = (0, 0, -1, -1) then 0
  else if d = (1, 1, 0, 0) ∨ d = (-1, -1, 0, 0) then 1
  else if d = (1, -1, 0, 0) ∨ d = (-1, 1, 0, 0) ∨ d = (0, 0, 1, -1) ∨ d = (0, 0, -1, 1) then 2
  else 3

/-- The three `U`-class directions orthogonal to frozen `F = (0, 0, 1, 1)`. -/
def b17UDirs3 : List B17Vec4 :=
  [(1, 1, 0, 0), (1, -1, 0, 0), (0, 0, 1, -1)]

/-- All `8` `Q_3` apices of hub `(0, uDir)` on 4D `D_4`. -/
def b17Apices (uDir : B17Vec4) : List B17Vec4 :=
  ((List.finRange 24).map b17RootTuple).filter fun r => decide (b17Dot4 uDir r = 1)

/-- The `16` spoke edges of `B_17(0, uDir)`. -/
def b17Spokes (uDir : B17Vec4) : List B17Edge4 :=
  let o : B17Vec4 := (0, 0, 0, 0)
  (b17Apices uDir).flatMap fun q => [b17CanonEdge o q, b17CanonEdge q uDir]

/-- All `17` edges of `B_17(0, uDir)`. -/
def b17Edges (uDir : B17Vec4) : List B17Edge4 :=
  b17CanonEdge (0, 0, 0, 0) uDir :: b17Spokes uDir

/-- Exact counts `(cubeF, cubeU)` of frozen-`F` and active-`U` cube edges among the `12` edges of `Q_3`. -/
def b17CubeEdgeCounts (uDir : B17Vec4) : ℕ × ℕ :=
  let ap := b17Apices uDir
  let pairs := ap.flatMap fun p =>
    ap.filterMap fun q =>
      if b17LtVec4 p q && decide (b17Dot4 (b17Sub4 q p) (b17Sub4 q p) = 2) then
        some (b17CanonEdge p q)
      else none
  let nF := (pairs.filter fun e => b17EdgeClass e == 0).length
  let nU := (pairs.filter fun e => b17EdgeClass e == 1 || b17EdgeClass e == 2).length
  (nF, nU)

/-- Exact `(internalSpokeDeg, extU, extR)` active triangle-neighbor counts for a spoke `e` in `B_17(0, uDir)`. -/
def b17SpokeProfile (uDir : B17Vec4) (e : B17Edge4) : ℕ × ℕ × ℕ :=
  let hub := b17CanonEdge (0, 0, 0, 0) uDir
  let blk := b17Edges uDir
  let d := b17Sub4 e.2 e.1
  let nbrs := (List.finRange 24).flatMap fun k =>
    let z := b17RootTuple k
    if b17Dot4 d z = 1 then
      let mid := b17Add4 e.1 z
      [b17CanonEdge e.1 mid, b17CanonEdge mid e.2]
    else []
  let active := nbrs.filter fun f => b17EdgeClass f != 0
  let nInt := (active.filter fun f => blk.elem f && f != hub).length
  let nExtU := (active.filter fun f => !(blk.elem f) && (b17EdgeClass f == 1 || b17EdgeClass f == 2)).length
  let nExtR := (active.filter fun f => !(blk.elem f) && b17EdgeClass f == 3).length
  (nInt, nExtU, nExtR)

/-- Exact external active neighbor count of the central hub `(0, uDir)` outside `B_17(0, uDir)`. -/
def b17HubExtCount (uDir : B17Vec4) : ℕ :=
  let blk := b17Edges uDir
  let nbrs := (List.finRange 24).flatMap fun k =>
    let z := b17RootTuple k
    if b17Dot4 uDir z = 1 then
      [b17CanonEdge (0, 0, 0, 0) z, b17CanonEdge z uDir]
    else []
  (nbrs.filter fun f => b17EdgeClass f != 0 && !(blk.elem f)).length

private theorem b17_all_u_dirs_combinatorics_decide :
    ∀ u ∈ b17UDirs3,
      (b17Apices u).length = 8 ∧
      (b17Spokes u).length = 16 ∧
      (b17Edges u).length = 17 ∧
      (∀ e ∈ b17Spokes u, b17EdgeClass e = 3) ∧
      b17CubeEdgeCounts u = (4, 8) ∧
      b17HubExtCount u = 0 ∧
      (∀ e ∈ b17Spokes u, b17SpokeProfile u e = (4, 5, 4)) := by
  decide

/-- **Headline Theorem 4 (Coupled `B_17(U)` Combinatorics Across All Three `U`-Directions & Exact `16 x 16` Amplification):**
    1. Directly via `decide` on `Vibe.Base.D4.root24`, for EVERY ONE of the three `U`-directions
       `U_c = (1,1,0,0)` and `U_s = (1,-1,0,0), (0,0,1,-1)`, the 4-octahedron star `B_17(0, u)`
       has `8` `Q_3` apices, `16` `R`-class spokes, `17` edges total, `4` frozen `F` matching cube
       edges (`8` frozen cube triangles) plus `8` active `U`-class cube edges (`16` active cube
       triangles), `0` direct external active neighbors on the central hub, and EVERY spoke has
       exact internal spoke degree `4` (`1` arm partner + `3` cube neighbors) and external profile
       `(5 U, 4 R)` (totals `80 U, 64 R`).
    2. For every single-link sensitivity `0 < c < 1/4`, the exact zero-truncation 16-spoke
       Dobrushin amplification factor satisfies `1 + 3 c / (1 - 4 c) = (1 - c) / (1 - 4 c)` and
       strictly dominates the uncertified `1 / (1 - 3 c)` heuristic by exact positive gap
       `3 c^2 / ((1 - 3 c) * (1 - 4 c)) > 0`.
    3. Every finite-horizon Neumann sum of the degree-4 internal 16-spoke matrix `A_16` (`4 c < 1`)
       stays strictly below `1 / (1 - 4 c)`. -/
theorem thm_b17ws_coupled_b17_geometry_and_schur_contraction :
    ((∀ u ∈ b17UDirs3,
        (b17Apices u).length = 8 ∧
        (b17Spokes u).length = 16 ∧
        (b17Edges u).length = 17 ∧
        (∀ e ∈ b17Spokes u, b17EdgeClass e = 3) ∧
        b17CubeEdgeCounts u = (4, 8) ∧
        b17HubExtCount u = 0 ∧
        (∀ e ∈ b17Spokes u, b17SpokeProfile u e = (4, 5, 4))) ∧
      16 * 5 = 80 ∧ 16 * 4 = 64 ∧ 2 * 4 = 8 ∧ 2 * 8 = 16) ∧
    (∀ c : ℝ, 0 < c → 4 * c < 1 →
      1 + 3 * c / (1 - 4 * c) = (1 - c) / (1 - 4 * c) ∧
      (1 - c) / (1 - 4 * c) - 1 / (1 - 3 * c) = 3 * c ^ 2 / ((1 - 3 * c) * (1 - 4 * c)) ∧
      1 / (1 - 3 * c) < (1 - c) / (1 - 4 * c) ∧
      ∀ N : ℕ, Vibe.Base.RealAnalysis.geomPartialSumReal (4 * c) N < 1 / (1 - 4 * c)) := by
  refine ⟨⟨b17_all_u_dirs_combinatorics_decide, by norm_num, by norm_num, by norm_num, by norm_num⟩, ?_⟩
  intro c hc h4c
  have h1m4 : 0 < 1 - 4 * c := by linarith
  have h1m3 : 0 < 1 - 3 * c := by linarith
  have hne4 : (1 - 4 * c : ℝ) ≠ 0 := ne_of_gt h1m4
  have hne3 : (1 - 3 * c : ℝ) ≠ 0 := ne_of_gt h1m3
  have hEq1 : 1 + 3 * c / (1 - 4 * c) = (1 - c) / (1 - 4 * c) := by
    rw [eq_div_iff hne4]
    have hMul : (1 + 3 * c / (1 - 4 * c)) * (1 - 4 * c) = (1 - 4 * c) + 3 * c := by
      rw [add_mul, one_mul, div_mul_cancel₀ _ hne4]
    linarith
  have hGap : (1 - c) / (1 - 4 * c) - 1 / (1 - 3 * c) = 3 * c ^ 2 / ((1 - 3 * c) * (1 - 4 * c)) := by
    have hneProd : ((1 - 3 * c) * (1 - 4 * c) : ℝ) ≠ 0 := mul_ne_zero hne3 hne4
    rw [eq_div_iff hneProd]
    have h1 : (1 - c) / (1 - 4 * c) * ((1 - 3 * c) * (1 - 4 * c)) = (1 - c) * (1 - 3 * c) := by
      have hComm : (1 - c) / (1 - 4 * c) * ((1 - 3 * c) * (1 - 4 * c)) =
          ((1 - c) / (1 - 4 * c) * (1 - 4 * c)) * (1 - 3 * c) := by ring
      rw [hComm, div_mul_cancel₀ _ hne4]
    have h2 : 1 / (1 - 3 * c) * ((1 - 3 * c) * (1 - 4 * c)) = 1 - 4 * c := by
      have hComm : 1 / (1 - 3 * c) * ((1 - 3 * c) * (1 - 4 * c)) =
          (1 / (1 - 3 * c) * (1 - 3 * c)) * (1 - 4 * c) := by ring
      rw [hComm, div_mul_cancel₀ _ hne3, one_mul]
    rw [sub_mul, h1, h2]
    ring
  have hGapPos : 0 < 3 * c ^ 2 / ((1 - 3 * c) * (1 - 4 * c)) := by
    have hNum : 0 < 3 * c ^ 2 := by positivity
    have hDen : 0 < (1 - 3 * c) * (1 - 4 * c) := mul_pos h1m3 h1m4
    exact div_pos hNum hDen
  refine ⟨hEq1, hGap, by linarith, fun N => ?_⟩
  have hTel := Vibe.Base.RealAnalysis.geomPartialSum_mul (4 * c) N
  have hPowPos : 0 < (4 * c) ^ N := pow_pos (by linarith) N
  rw [lt_div_iff₀ h1m4]
  linarith


/-! ## Section 5: Zero-Truncation Dobrushin Matrix-Power Mass Gap & Migdal-Kadanoff Separation -/

/-- Exact `n`-th power of a `k x k` real Dobrushin interdependence matrix. -/
def b17wsMatPow {k : ℕ} (C : Fin k → Fin k → ℝ) : ℕ → Fin k → Fin k → ℝ
  | 0, i, j => if i = j then 1 else 0
  | n + 1, i, j => ∑ m : Fin k, C i m * b17wsMatPow C n m j

/-- Zero-truncation multi-link Dobrushin matrix retaining direct 3-link, generated 4-link,
    generated 6-link, and higher-order remainders. -/
def b17wsZeroTruncMat {k : ℕ} (C3 C4 C6 Crem : Fin k → Fin k → ℝ) (i j : Fin k) : ℝ :=
  C3 i j + C4 i j + C6 i j + Crem i j

/-- Exact rational Collatz-Wielandt certificate predicate for the `2 x 2` coupled `B_17(U)` Weitz matrix
    `[[80 * d0a17, 64 * d0a17], [m10, m11]]` with positive eigenvector `[wu, 1]`. -/
def b17wsCheckCoupledB17Mat2 (d0a17 m10 m11 wu rho : ℚ) : Prop :=
  0 ≤ d0a17 ∧ 0 ≤ m10 ∧ 0 ≤ m11 ∧
  0 < wu ∧ 0 < rho ∧ rho < 1 ∧
  (80 * d0a17) * wu + (64 * d0a17) ≤ rho * wu ∧
  m10 * wu + m11 ≤ rho

/-- Real `2 x 2` coupled `B_17(U)` Weitz matrix `[[80 * d0a17, 64 * d0a17], [m10, m11]]`. -/
def b17wsCoupledB17Mat2 (d0a17 m10 m11 : ℚ) : Fin 2 → Fin 2 → ℝ :=
  ![![(80 * (d0a17 : ℝ)), (64 * (d0a17 : ℝ))], ![(m10 : ℝ), (m11 : ℝ)]]

/-- Positive `2`-component Collatz-Wielandt eigenvector `[wu, 1]`. -/
def b17wsCoupledB17Vec2 (wu : ℚ) : Fin 2 → ℝ :=
  ![(wu : ℝ), 1]

private theorem b17ws_matpow_decay {k : ℕ} (C : Fin k → Fin k → ℝ) (w : Fin k → ℝ) (rho : ℝ)
    (hC : ∀ i j, 0 ≤ C i j) (_hw : ∀ i, 0 < w i) (hRhoNN : 0 ≤ rho)
    (hRow : ∀ i, (∑ j : Fin k, C i j * w j) ≤ rho * w i) :
    ∀ n : ℕ, ∀ i : Fin k,
      (∀ j : Fin k, 0 ≤ b17wsMatPow C n i j) ∧
      (∑ j : Fin k, b17wsMatPow C n i j * w j) ≤ rho ^ n * w i := by
  intro n
  induction n with
  | zero =>
    intro i
    constructor
    · intro j
      unfold b17wsMatPow
      by_cases hij : i = j <;> simp [hij]
    · simp only [b17wsMatPow, pow_zero, one_mul]
      rw [Finset.sum_eq_single i]
      · simp
      · intro j _ hjNe
        have hNe : i ≠ j := fun h => hjNe h.symm
        simp [hNe]
      · intro hNot; exact absurd (Finset.mem_univ i) hNot
  | succ n ih =>
    intro i
    constructor
    · intro j
      unfold b17wsMatPow
      exact Finset.sum_nonneg fun m _ => mul_nonneg (hC i m) ((ih m).1 j)
    · calc
        (∑ j : Fin k, b17wsMatPow C (n + 1) i j * w j)
            = ∑ j : Fin k, (∑ m : Fin k, C i m * b17wsMatPow C n m j) * w j := rfl
        _ = ∑ j : Fin k, ∑ m : Fin k, C i m * (b17wsMatPow C n m j * w j) := by
              refine Finset.sum_congr rfl fun j _ => ?_
              rw [Finset.sum_mul]
              refine Finset.sum_congr rfl fun m _ => by ring
        _ = ∑ m : Fin k, ∑ j : Fin k, C i m * (b17wsMatPow C n m j * w j) := Finset.sum_comm
        _ = ∑ m : Fin k, C i m * (∑ j : Fin k, b17wsMatPow C n m j * w j) := by
              refine Finset.sum_congr rfl fun m _ => by rw [← Finset.mul_sum]
        _ ≤ ∑ m : Fin k, C i m * (rho ^ n * w m) :=
              Finset.sum_le_sum fun m _ => mul_le_mul_of_nonneg_left (ih m).2 (hC i m)
        _ = rho ^ n * (∑ m : Fin k, C i m * w m) := by
              rw [Finset.mul_sum]
              refine Finset.sum_congr rfl fun m _ => by ring
        _ ≤ rho ^ n * (rho * w i) :=
              mul_le_mul_of_nonneg_left (hRow i) (pow_nonneg hRhoNN n)
        _ = rho ^ (n + 1) * w i := by ring

/-- **Headline Theorem 5 (Zero-Truncation Dobrushin Mass Gap, Migdal-Kadanoff Failure & Coupled `B_17` Rational Certificates):**
    1. For any zero-truncation multi-link Dobrushin matrix `C_tot = C_3 + C_4 + C_6 + C_rem` with
       Collatz-Wielandt contraction `C_tot w <= rho w` (`0 < rho < 1`), proves `C_3 <= C_tot`
       (strict whenever any multi-link entry is positive), strictly positive mass gap
       `m_D = -log(rho) / R_blk > 0`, geometric exponential clustering
       `sum_j C_tot^n(i, j) w_j <= exp(-m_D * n * R_blk) * w_i`, and uniform susceptibility bound
       `< 1 / (1 - rho)`.
    2. Concrete Migdal-Kadanoff failure witness at `beta = 26 / 100` (`c = 13 / 200`): on both `O_6`
       and `C_24`, MK truncation falsely predicts `rho_MK < 1` while true zero-truncation Neumann
       satisfies `rho_true > 1`.
    3. Genuine bridge from `b17wsCheckCoupledB17Mat2` to Conjunct 1's Collatz-Wielandt matrix-power
       mass gap and susceptibility theorem on the concrete `2 x 2` coupled `B_17(U)` matrix
       `[[80 * d0a17, 64 * d0a17], [m10, m11]]` with positive eigenvector `[wu, 1]`, instantiated
       by `norm_num` on the certified rational bounds for both `SU(2)` (`beta = 317/1000 > 311/1000`)
       and `SU(3)` (`beta = 601/1000 > 589/1000`). -/
theorem thm_b17ws_zero_truncation_dobrushin_mass_gap_and_mk_separation :
    (∀ {k : ℕ} (C3 C4 C6 Crem : Fin k → Fin k → ℝ) (w : Fin k → ℝ) (rho Rblk : ℝ),
      (∀ i j, 0 ≤ C3 i j) → (∀ i j, 0 ≤ C4 i j) → (∀ i j, 0 ≤ C6 i j) → (∀ i j, 0 ≤ Crem i j) →
      (∀ i, 0 < w i) → 0 < rho → rho < 1 → 0 < Rblk →
      (∀ i, (∑ j : Fin k, b17wsZeroTruncMat C3 C4 C6 Crem i j * w j) ≤ rho * w i) →
      let Ctot := b17wsZeroTruncMat C3 C4 C6 Crem
      let mD := -Real.log rho / Rblk
      (∀ i j, C3 i j ≤ Ctot i j) ∧
      (∀ i j, 0 < C4 i j + C6 i j + Crem i j → C3 i j < Ctot i j) ∧
      0 < mD ∧
      (∀ n : ℕ, ∀ i : Fin k,
        (∀ j : Fin k, 0 ≤ b17wsMatPow Ctot n i j) ∧
        (∑ j : Fin k, b17wsMatPow Ctot n i j * w j) ≤ Real.exp (-(mD * ((n : ℝ) * Rblk))) * w i) ∧
      (∀ N : ℕ, Vibe.Base.RealAnalysis.geomPartialSumReal rho N < 1 / (1 - rho))) ∧
    (let c : ℚ := 13 / 200
     12 * c < 1 ∧ 1 < (12 * c) / (1 - 4 * c) ∧
     10 * c < 1 ∧ 1 < (10 * c) / (1 - 6 * c)) ∧
    ((∀ (d0a17 m10 m11 wu rho : ℚ) (Rblk : ℝ),
      b17wsCheckCoupledB17Mat2 d0a17 m10 m11 wu rho →
      0 < Rblk →
      let C := b17wsCoupledB17Mat2 d0a17 m10 m11
      let w := b17wsCoupledB17Vec2 wu
      let mD := -Real.log (rho : ℝ) / Rblk
      (∀ i : Fin 2, (∑ j : Fin 2, C i j * w j) ≤ (rho : ℝ) * w i) ∧
      0 < mD ∧
      (∀ n : ℕ, ∀ i : Fin 2,
        (∀ j : Fin 2, 0 ≤ b17wsMatPow C n i j) ∧
        (∑ j : Fin 2, b17wsMatPow C n i j * w j) ≤ Real.exp (-(mD * ((n : ℝ) * Rblk))) * w i) ∧
      (∀ N : ℕ, Vibe.Base.RealAnalysis.geomPartialSumReal (rho : ℝ) N < 1 / (1 - (rho : ℝ)))) ∧
     ((311 / 1000 : ℚ) < 317 / 1000 ∧
      b17wsCheckCoupledB17Mat2 (6724056 / 1000000000) (4167519 / 10000000) (6113110 / 10000000)
        (93193 / 100000) (999698 / 1000000) ∧
      (589 / 1000 : ℚ) < 601 / 1000 ∧
      b17wsCheckCoupledB17Mat2 (6893473 / 1000000000) (4047071 / 10000000) (5932159 / 10000000)
        (9938 / 10000) (995415 / 1000000))) := by
  have hGeneral :
      ∀ {k : ℕ} (C3 C4 C6 Crem : Fin k → Fin k → ℝ) (w : Fin k → ℝ) (rho Rblk : ℝ),
        (∀ i j, 0 ≤ C3 i j) → (∀ i j, 0 ≤ C4 i j) → (∀ i j, 0 ≤ C6 i j) → (∀ i j, 0 ≤ Crem i j) →
        (∀ i, 0 < w i) → 0 < rho → rho < 1 → 0 < Rblk →
        (∀ i, (∑ j : Fin k, b17wsZeroTruncMat C3 C4 C6 Crem i j * w j) ≤ rho * w i) →
        let Ctot := b17wsZeroTruncMat C3 C4 C6 Crem
        let mD := -Real.log rho / Rblk
        (∀ i j, C3 i j ≤ Ctot i j) ∧
        (∀ i j, 0 < C4 i j + C6 i j + Crem i j → C3 i j < Ctot i j) ∧
        0 < mD ∧
        (∀ n : ℕ, ∀ i : Fin k,
          (∀ j : Fin k, 0 ≤ b17wsMatPow Ctot n i j) ∧
          (∑ j : Fin k, b17wsMatPow Ctot n i j * w j) ≤ Real.exp (-(mD * ((n : ℝ) * Rblk))) * w i) ∧
        (∀ N : ℕ, Vibe.Base.RealAnalysis.geomPartialSumReal rho N < 1 / (1 - rho)) := by
    intro k C3 C4 C6 Crem w rho Rblk h3 h4 h6 hr hw hRhoPos hRhoLt1 hRblk hRow Ctot mD
    have hCtotNN : ∀ i j, 0 ≤ Ctot i j := fun i j => by
      dsimp only [Ctot, b17wsZeroTruncMat]
      linarith [h3 i j, h4 i j, h6 i j, hr i j]
    have hDecay := b17ws_matpow_decay Ctot w rho hCtotNN hw (le_of_lt hRhoPos) hRow
    have hLogNeg : Real.log rho < 0 := Vibe.Base.RealAnalysis.log_neg_of_pos_lt_one hRhoPos hRhoLt1
    have hmDPos : 0 < mD := div_pos (by linarith) hRblk
    have h1mr : 0 < 1 - rho := by linarith
    refine ⟨fun i j => by dsimp only [Ctot, b17wsZeroTruncMat]; linarith [h4 i j, h6 i j, hr i j],
      fun i j hPos => by dsimp only [Ctot, b17wsZeroTruncMat]; linarith,
      hmDPos,
      fun n i => ⟨(hDecay n i).1, ?_⟩,
      fun N => ?_⟩
    · have hExp := Vibe.Base.RealAnalysis.pow_eq_exp_neg_mass hRhoPos hRblk n
      have hBound := (hDecay n i).2
      rwa [hExp] at hBound
    · have hTel := Vibe.Base.RealAnalysis.geomPartialSum_mul rho N
      have hPowPos : 0 < rho ^ N := pow_pos hRhoPos N
      rw [lt_div_iff₀ h1mr]
      linarith
  refine ⟨hGeneral, by norm_num, ?_, ?_⟩
  · intro d0a17 m10 m11 wu rho Rblk hCert hRblk C w mD
    rcases hCert with ⟨hd0, hm10, hm11, hWu, hRhoPosQ, hRhoLt1Q, hRow0Q, hRow1Q⟩
    have hRhoPosR : (0 : ℝ) < (rho : ℝ) := by exact_mod_cast hRhoPosQ
    have hRhoLt1R : (rho : ℝ) < 1 := by exact_mod_cast hRhoLt1Q
    have hRow0R : (80 * (d0a17 : ℝ)) * (wu : ℝ) + (64 * (d0a17 : ℝ)) ≤ (rho : ℝ) * (wu : ℝ) := by
      exact_mod_cast hRow0Q
    have hRow1R : (m10 : ℝ) * (wu : ℝ) + (m11 : ℝ) ≤ (rho : ℝ) := by
      exact_mod_cast hRow1Q
    have hCNN : ∀ i j : Fin 2, 0 ≤ C i j := by
      intro i j
      fin_cases i <;> fin_cases j <;> simp [C, b17wsCoupledB17Mat2]
      · exact hd0
      · exact hd0
      · exact hm10
      · exact hm11
    have hWPos : ∀ i : Fin 2, 0 < w i := by
      intro i
      fin_cases i <;> simp [w, b17wsCoupledB17Vec2]
      exact hWu
    have hRow : ∀ i : Fin 2, (∑ j : Fin 2, C i j * w j) ≤ (rho : ℝ) * w i := by
      intro i
      rw [Fin.sum_univ_two]
      fin_cases i <;> simp [C, w, b17wsCoupledB17Mat2, b17wsCoupledB17Vec2]
      · exact hRow0R
      · exact hRow1R
    have hZeroMat : b17wsZeroTruncMat C (fun _ _ => 0) (fun _ _ => 0) (fun _ _ => 0) = C := by
      funext i j
      simp [b17wsZeroTruncMat]
    have hZeroRow :
        ∀ i : Fin 2,
          (∑ j : Fin 2, b17wsZeroTruncMat C (fun _ _ => 0) (fun _ _ => 0) (fun _ _ => 0) i j * w j) ≤
            (rho : ℝ) * w i := by
      rw [hZeroMat]
      exact hRow
    have hApplied := hGeneral C (fun _ _ => 0) (fun _ _ => 0) (fun _ _ => 0) w (rho : ℝ) Rblk
      hCNN (fun _ _ => le_refl 0) (fun _ _ => le_refl 0) (fun _ _ => le_refl 0)
      hWPos hRhoPosR hRhoLt1R hRblk hZeroRow
    rw [hZeroMat] at hApplied
    exact ⟨hRow, hApplied.2.2.1, hApplied.2.2.2.1, hApplied.2.2.2.2⟩
  · refine ⟨by norm_num, ?_, by norm_num, ?_⟩
    · unfold b17wsCheckCoupledB17Mat2
      norm_num
    · unfold b17wsCheckCoupledB17Mat2
      norm_num


/-! ## Section 6: Explicit Crossover-Window Honesty & `4D U(1)` Gapless Countermodel -/

/-- Exact 4D `D_4` lattice site `{ x : Fin 4 -> Z // even coordinate sum }`. -/
abbrev B17D4Site := { x : Fin 4 → ℤ // (x 0 + x 1 + x 2 + x 3) % 2 = 0 }

/-- Squared Euclidean distance on `B17D4Site`. -/
def b17wsDistSq (x y : B17D4Site) : ℤ :=
  ∑ μ : Fin 4, (x.val μ - y.val μ) ^ 2

/-- Temporal separation `|x_0 - y_0|` on `B17D4Site`. -/
def b17wsTimeSep (x y : B17D4Site) : ℤ :=
  |x.val 0 - y.val 0|

/-- Gapless `4D U(1)` Coulomb rational decay profile `1 / (1 + |x - y|^2)` on `D_4`. -/
noncomputable def b17wsU1RationalS2 (x y : B17D4Site) : ℝ :=
  1 / (1 + (b17wsDistSq x y : ℝ))

/-- Continuous nonnegative gap profile positive on `(0, beta_D]` and `[beta_UV, infty)`
    yet vanishing at the crossover midpoint `(beta_D + beta_UV) / 2`. -/
noncomputable def b17wsCrossoverZeroGap (betaD betaUV b0 beta : ℝ) : ℝ :=
  (beta - (betaD + betaUV) / 2) ^ 2 * Real.exp (-beta / (2 * b0))

private def b17wsOrigin : B17D4Site :=
  ⟨fun _ => 0, by decide⟩

private def b17wsTimeSite (k : ℕ) : B17D4Site :=
  ⟨fun μ => if μ.val = 0 then (2 * k : ℤ) else 0, by
    have h1 : (1 : Fin 4).val ≠ 0 := by decide
    have h2 : (2 : Fin 4).val ≠ 0 := by decide
    have h3 : (3 : Fin 4).val ≠ 0 := by decide
    simp only [Fin.val_zero, ↓reduceIte, h1, h2, h3]
    omega⟩

private theorem b17ws_cube_div27_le_exp (u : ℝ) (hu : 0 ≤ u) :
    u ^ 3 / 27 ≤ Real.exp u := by
  have h1 : 1 + u / 3 ≤ Real.exp (u / 3) := by
    linarith [Real.add_one_le_exp (u / 3)]
  have hPos : 0 ≤ 1 + u / 3 := by linarith
  have hCube : (1 + u / 3) ^ 3 ≤ (Real.exp (u / 3)) ^ 3 := by
    have hSq : (1 + u / 3) ^ 2 ≤ (Real.exp (u / 3)) ^ 2 := by nlinarith
    have hExpNn : 0 ≤ Real.exp (u / 3) := le_of_lt (Real.exp_pos _)
    nlinarith
  have hExp3 : (Real.exp (u / 3)) ^ 3 = Real.exp u := by
    have hSum : u / 3 + u / 3 + u / 3 = u := by ring
    calc
      (Real.exp (u / 3)) ^ 3 = Real.exp (u / 3) * Real.exp (u / 3) * Real.exp (u / 3) := by ring
      _ = Real.exp (u / 3 + u / 3) * Real.exp (u / 3) := by rw [← Real.exp_add]
      _ = Real.exp (u / 3 + u / 3 + u / 3) := by rw [← Real.exp_add]
      _ = Real.exp u := by rw [hSum]
  rw [hExp3] at hCube
  have hPoly : u ^ 3 / 27 ≤ (1 + u / 3) ^ 3 := by
    have hExpand : (1 + u / 3) ^ 3 - u ^ 3 / 27 = 1 + u + u ^ 2 / 3 := by ring
    nlinarith [sq_nonneg u]
  linarith

/-- **Headline Theorem 6 (Crossover-Window Honesty & `4D U(1)` Gapless Countermodel):**
    1. Strictly improving `beta_B9 < beta_B17 < beta_UV` strictly narrows the open crossover window
       in both `beta` and bare coupling `g^2 = N_c / beta`, while leaving `0 < beta_UV - beta_B17`.
    2. For every `0 < beta_D < beta_UV` and `b_0 > 0`, `b17wsCrossoverZeroGap beta_D beta_UV b_0` is
       nonnegative everywhere, strictly positive on `(-infty, beta_D]` and `[beta_UV, infty)`, yet
       vanishes at `beta_* = (beta_D + beta_UV) / 2 in (beta_D, beta_UV)`.
    3. The `4D U(1)` rational decay profile `1 / (1 + |x - y|^2)` on `D_4` is strictly positive
       everywhere yet violates exponential clustering for EVERY `(C, m) > 0`. -/
theorem thm_b17ws_crossover_window_honesty_and_u1_countermodel :
    (∀ Nc betaB9 betaB17 betaUV : ℝ,
      0 < Nc → 0 < betaB9 → betaB9 < betaB17 → betaB17 < betaUV →
      0 < betaUV - betaB17 ∧
      betaUV - betaB17 < betaUV - betaB9 ∧
      0 < Nc / betaB17 - Nc / betaUV ∧
      Nc / betaB17 - Nc / betaUV < Nc / betaB9 - Nc / betaUV) ∧
    (∀ betaD betaUV b0 : ℝ,
      0 < betaD → betaD < betaUV → 0 < b0 →
      let mLat := b17wsCrossoverZeroGap betaD betaUV b0
      let betaStar := (betaD + betaUV) / 2
      (∀ beta : ℝ, 0 ≤ mLat beta) ∧
      (∀ beta : ℝ, beta ≤ betaD → 0 < mLat beta) ∧
      (∀ beta : ℝ, betaUV ≤ beta → 0 < mLat beta) ∧
      betaD < betaStar ∧ betaStar < betaUV ∧ mLat betaStar = 0) ∧
    ((∀ x y : B17D4Site, 0 < b17wsU1RationalS2 x y) ∧
     (∀ C m : ℝ, 0 < C → 0 < m →
       ∃ x y : B17D4Site,
         C * Real.exp (-m * ((b17wsTimeSep x y : ℤ) : ℝ)) < b17wsU1RationalS2 x y)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro Nc betaB9 betaB17 betaUV hNc h9 h917 h17UV
    have h17 : 0 < betaB17 := lt_trans h9 h917
    have hUV : 0 < betaUV := lt_trans h17 h17UV
    have hInv1 : Nc / betaUV < Nc / betaB17 := (div_lt_div_iff₀ hUV h17).mpr (by nlinarith)
    have hInv2 : Nc / betaB17 < Nc / betaB9 := (div_lt_div_iff₀ h17 h9).mpr (by nlinarith)
    exact ⟨by linarith, by linarith, by linarith, by linarith⟩
  · intro betaD betaUV b0 _ hLt _ mLat betaStar
    refine ⟨?_, ?_, ?_, by dsimp only [betaStar]; linarith, by dsimp only [betaStar]; linarith, ?_⟩
    · intro beta
      exact mul_nonneg (sq_nonneg _) (le_of_lt (Real.exp_pos _))
    · intro beta hLe
      have hNe : beta - (betaD + betaUV) / 2 ≠ 0 := by linarith
      exact mul_pos (sq_pos_of_ne_zero hNe) (Real.exp_pos _)
    · intro beta hGe
      have hNe : beta - (betaD + betaUV) / 2 ≠ 0 := by linarith
      exact mul_pos (sq_pos_of_ne_zero hNe) (Real.exp_pos _)
    · dsimp only [mLat, betaStar, b17wsCrossoverZeroGap]
      ring
  · constructor
    · intro x y
      unfold b17wsU1RationalS2 b17wsDistSq
      have hSqNn : (0 : ℤ) ≤ ∑ μ : Fin 4, (x.val μ - y.val μ) ^ 2 :=
        Finset.sum_nonneg fun μ _ => sq_nonneg _
      have hSqR : (0 : ℝ) ≤ ((∑ μ : Fin 4, (x.val μ - y.val μ) ^ 2 : ℤ) : ℝ) := by
        exact_mod_cast hSqNn
      exact div_pos one_pos (by linarith)
    · intro C m hC hm
      have hDenPos : 0 < 8 * m ^ 3 := by positivity
      obtain ⟨k0, hk0⟩ := exists_nat_gt (135 * C / (8 * m ^ 3))
      let k : ℕ := k0 + 1
      refine ⟨b17wsOrigin, b17wsTimeSite k, ?_⟩
      have hk1 : (1 : ℝ) ≤ (k : ℝ) := by
        dsimp only [k]; rw [Nat.cast_succ]; linarith [Nat.cast_nonneg (α := ℝ) k0]
      have hkGt : 135 * C / (8 * m ^ 3) < (k : ℝ) := by
        dsimp only [k]; rw [Nat.cast_succ]; linarith
      have hDist : b17wsDistSq b17wsOrigin (b17wsTimeSite k) = 4 * (k : ℤ) ^ 2 := by
        unfold b17wsDistSq b17wsOrigin b17wsTimeSite
        simp only [Fin.sum_univ_four, Fin.val_zero, ↓reduceIte]
        have h1 : (1 : Fin 4).val ≠ 0 := by decide
        have h2 : (2 : Fin 4).val ≠ 0 := by decide
        have h3 : (3 : Fin 4).val ≠ 0 := by decide
        simp only [h1, h2, h3, ↓reduceIte]
        ring
      have hSep : b17wsTimeSep b17wsOrigin (b17wsTimeSite k) = (2 * k : ℤ) := by
        unfold b17wsTimeSep b17wsOrigin b17wsTimeSite
        simp only [Fin.val_zero, ↓reduceIte]
        have hLe : (0 : ℤ) - (2 * k : ℤ) ≤ 0 := by omega
        rw [abs_of_nonpos hLe]
        omega
      unfold b17wsU1RationalS2
      rw [hDist, hSep]
      push_cast
      have hDenKPos : (0 : ℝ) < 1 + 4 * (k : ℝ) ^ 2 := by positivity
      have hExpPos : 0 < Real.exp (m * (2 * (k : ℝ))) := Real.exp_pos _
      have hCube := b17ws_cube_div27_le_exp (m * (2 * (k : ℝ))) (by positivity)
      have h135 : 135 * C < 8 * m ^ 3 * (k : ℝ) := by
        have := (div_lt_iff₀ hDenPos).mp hkGt
        linarith
      have h5k2 : 1 + 4 * (k : ℝ) ^ 2 ≤ 5 * (k : ℝ) ^ 2 := by nlinarith
      have hK2Pos : (0 : ℝ) < (k : ℝ) ^ 2 := by positivity
      have hStrict : C * (1 + 4 * (k : ℝ) ^ 2) < Real.exp (m * (2 * (k : ℝ))) := by
        have h1 : C * (1 + 4 * (k : ℝ) ^ 2) ≤ 5 * C * (k : ℝ) ^ 2 := by nlinarith
        have h2 : 5 * C * (k : ℝ) ^ 2 < (8 / 27 : ℝ) * m ^ 3 * (k : ℝ) ^ 3 := by
          have hMulK2 : 135 * C * (k : ℝ) ^ 2 < 8 * m ^ 3 * (k : ℝ) * (k : ℝ) ^ 2 :=
            mul_lt_mul_of_pos_right h135 hK2Pos
          linarith
        have hEq : (m * (2 * (k : ℝ))) ^ 3 / 27 = (8 / 27 : ℝ) * m ^ 3 * (k : ℝ) ^ 3 := by ring
        linarith
      have hExpProd :
          Real.exp (-m * (2 * (k : ℝ))) * Real.exp (m * (2 * (k : ℝ))) = 1 := by
        rw [← Real.exp_add]
        have h0 : -m * (2 * (k : ℝ)) + m * (2 * (k : ℝ)) = 0 := by ring
        rw [h0, Real.exp_zero]
      rw [lt_div_iff₀ hDenKPos]
      have hMul := mul_lt_mul_of_pos_left hStrict (Real.exp_pos (-m * (2 * (k : ℝ))))
      have hL : Real.exp (-m * (2 * (k : ℝ))) * (C * (1 + 4 * (k : ℝ) ^ 2)) =
          C * Real.exp (-m * (2 * (k : ℝ))) * (1 + 4 * (k : ℝ) ^ 2) := by ring
      linarith

end CertifiedB17YangMillsAndWittenSchrodinger
end Vibe
