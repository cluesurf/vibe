module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Add
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Calculus.Deriv.Comp
public import Mathlib.Analysis.Calculus.Deriv.Mul
public import Mathlib.Analysis.Calculus.Deriv.Pow
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Deriv
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.BinaryTetrahedral

import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Discrete Hyperbolic Radion Stabilization and Modular Flavor Fixed-Point Obstructions

Scope: Constructive Lean 4.35.0 formalization of (1) exact finite-slab tridiagonal 1-loop Casimir
determinant recurrence, bulk-boundary log-determinant decomposition, and strict bosonic/fermionic
monotonic runaway with zero interior minimum; (2) exact discrete warped `{3,4,3,4}` Goldberger-Wise
BVP profile, Euler-Lagrange satisfaction, negative-well sign flip at the matched locus, massless
`m_Phi = 0` positive runaway, and equal-boundary constant-field zero stabilization; (3) exact
`{3,4,3,4}` warp-factor algebra and `log (3 + 2 sqrt 2)` bracket, Mathlib `HasDerivAt` stationarity
and strict positive radion curvature `V''(x_*) > 0` at `x_* = log(R / u_min) / (eps * eta_0)`, and
exact `O(1)` logarithmic naturalness sensitivity `R * (dx_*/dR) / x_* = 1 / log(R / u_min)`;
(4) exact `A_4` triplet `tau = i` obstructions forcing `det M_e(i) = 0`, `rho_S M_nu(i) = -M_nu(i) rho_S`,
`det M_nu(i) = 0`, and `M_nu(i)^3 = 18 (2 - sqrt 3) c^2 M_nu(i)` (`(0, m, m)` degeneracy); and
(5) exact `tau = omega` `Z_3^{ST}` commutation `[H_e(omega), H_nu(omega)] = 0` and
`[H_u(omega), H_d(omega)] = 0`, exact `(9/4, 9/4, 9)` neutrino spectrum degeneracy, `|U_{e3}| = 0`
orthogonality, `N_dof = N_obs - N_params` predictive identifiability, and Kähler rescaling shifts.
Does not prove: Zero-free-parameter derivation of `k_EW = 19` without a Goldberger-Wise `(eps_Phi, v_0 / v_k)`
pair, convergent analytic `q`-series evaluation inside Lean (verified to `< 1e-13` in companion
Rust/TS), dynamical modulus stabilization of `tau`, or UV control of the Kähler potential (Tier C).

Five public constructive Lean `4.35.0` headline theorems:
1. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_discrete_casimir_tridiagonal_monotone_runaway`
2. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_discrete_gw_action_and_negative_controls`
3. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_gw_stabilization_optimum_and_naturalness`
4. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_a4_fixed_point_tau_i_obstructions`
5. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_a4_fixed_point_tau_omega_and_dof_identifiability`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HyperbolicRadionAndModularFlavor

open Matrix
open Vibe.Base.BinaryTetrahedral

/-! ## Elementary Private Helpers -/

private theorem hrmf_pow_lt_pow {a b : ℝ} (ha : 0 ≤ a) (hab : a < b) :
    ∀ n : ℕ, 1 ≤ n → a ^ n < b ^ n := by
  intro n hn
  induction n with
  | zero => exact absurd hn (by decide)
  | succ k ih =>
    cases k with
    | zero =>
      change a ^ 1 < b ^ 1
      rw [pow_one, pow_one]
      exact hab
    | succ m =>
      have hk : 1 ≤ m + 1 := Nat.succ_le_succ (Nat.zero_le m)
      have hPrev : a ^ (m + 1) < b ^ (m + 1) := ih hk
      have hbPos : 0 < b := lt_of_le_of_lt ha hab
      have haPowNonneg : 0 ≤ a ^ (m + 1) := pow_nonneg ha (m + 1)
      have h1 : a ^ (m + 1) * a ≤ a ^ (m + 1) * b :=
        mul_le_mul_of_nonneg_left (le_of_lt hab) haPowNonneg
      have h2 : a ^ (m + 1) * b < b ^ (m + 1) * b :=
        mul_lt_mul_of_pos_right hPrev hbPos
      rw [pow_succ a (m + 1), pow_succ b (m + 1)]
      exact lt_of_le_of_lt h1 h2

private theorem hrmf_pow_lt_one {q : ℝ} (hq0 : 0 < q) (hq1 : q < 1) :
    ∀ n : ℕ, 1 ≤ n → q ^ n < 1 := by
  intro n hn
  have h := hrmf_pow_lt_pow (le_of_lt hq0) hq1 n hn
  simpa using h

private theorem hrmf_pow_strict_anti {q : ℝ} (hq0 : 0 < q) (hq1 : q < 1) (n : ℕ) :
    q ^ (n + 1) < q ^ n := by
  rw [pow_succ]
  have hPos : 0 < q ^ n := pow_pos hq0 n
  nlinarith

private theorem hrmf_sqrt2_bounds :
    (1414 / 1000 : ℝ) < Real.sqrt 2 ∧ Real.sqrt 2 < 1415 / 1000 := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hPos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  constructor
  · have h1 : (1414 / 1000 : ℝ) ^ 2 < Real.sqrt 2 ^ 2 := by rw [hSq2]; norm_num
    nlinarith
  · have h2 : Real.sqrt 2 ^ 2 < (1415 / 1000 : ℝ) ^ 2 := by rw [hSq2]; norm_num
    nlinarith

/-! ## Section 1: Discrete Finite-Slab Tridiagonal Casimir Determinant & Monotonic Runaway -/

/-- Exact determinant recurrence for the `k x k` symmetric Toeplitz tridiagonal slab operator
    with diagonal `d` and off-diagonal `-b`: `D_0 = 1`, `D_1 = d`, `D_{k+2} = d D_{k+1} - b^2 D_k`. -/
def hrmfTridiagDet (b d : ℝ) : ℕ → ℝ
  | 0 => 1
  | 1 => d
  | n + 2 => d * hrmfTridiagDet b d (n + 1) - b ^ 2 * hrmfTridiagDet b d n

/-- Bulk-and-boundary-subtracted discrete finite-slab 1-loop Casimir effective potential
    `V_Cas^{ren}(s, u, k) = (s / 2) * log(1 - u^(-2(k+1)))`, where `s = (-1)^F n_dof`. -/
noncomputable def hrmfCasimirRen (s u : ℝ) (k : ℕ) : ℝ :=
  (s / 2) * Real.log (1 - u⁻¹ ^ (2 * (k + 1)))

private theorem hrmf_tridiag_det_closed (b u : ℝ) (hu : 1 < u) :
    ∀ k : ℕ,
      hrmfTridiagDet b (b * (u + u⁻¹)) k =
        b ^ k * (u ^ (k + 1) - u⁻¹ ^ (k + 1)) / (u - u⁻¹) := by
  have huPos : 0 < u := by linarith
  have huNe : u ≠ 0 := ne_of_gt huPos
  have hInvLt : u⁻¹ < 1 := inv_lt_one_of_one_lt₀ hu
  have hDiffPos : 0 < u - u⁻¹ := by linarith
  have hDiffNe : u - u⁻¹ ≠ 0 := ne_of_gt hDiffPos
  have hPair : ∀ k : ℕ,
      hrmfTridiagDet b (b * (u + u⁻¹)) k =
        b ^ k * (u ^ (k + 1) - u⁻¹ ^ (k + 1)) / (u - u⁻¹) ∧
      hrmfTridiagDet b (b * (u + u⁻¹)) (k + 1) =
        b ^ (k + 1) * (u ^ (k + 2) - u⁻¹ ^ (k + 2)) / (u - u⁻¹) := by
    intro k
    induction k with
    | zero =>
      constructor
      · simp only [hrmfTridiagDet, pow_zero, one_mul, zero_add, pow_one]
        exact (div_self hDiffNe).symm
      · simp only [hrmfTridiagDet, pow_one]
        have hFac : u ^ 2 - u⁻¹ ^ 2 = (u + u⁻¹) * (u - u⁻¹) := by ring
        rw [hFac, mul_div_assoc, mul_div_cancel_right₀ _ hDiffNe]
    | succ m ih =>
      refine ⟨ih.2, ?_⟩
      change b * (u + u⁻¹) * hrmfTridiagDet b (b * (u + u⁻¹)) (m + 1) -
          b ^ 2 * hrmfTridiagDet b (b * (u + u⁻¹)) m =
        b ^ (m + 2) * (u ^ (m + 3) - u⁻¹ ^ (m + 3)) / (u - u⁻¹)
      rw [ih.1, ih.2]
      have hMulInv : u * u⁻¹ = 1 := mul_inv_cancel₀ huNe
      have hStep :
          (u + u⁻¹) * (u ^ (m + 2) - u⁻¹ ^ (m + 2)) - (u ^ (m + 1) - u⁻¹ ^ (m + 1)) =
            u ^ (m + 3) - u⁻¹ ^ (m + 3) := by
        have h1 : u⁻¹ * u ^ (m + 2) = u ^ (m + 1) := by
          rw [pow_succ', ← mul_assoc, mul_comm u⁻¹ u, hMulInv, one_mul]
        have h2 : u * u⁻¹ ^ (m + 2) = u⁻¹ ^ (m + 1) := by
          rw [pow_succ', ← mul_assoc, hMulInv, one_mul]
        have h3 : u * u ^ (m + 2) = u ^ (m + 3) := (pow_succ' u (m + 2)).symm
        have h4 : u⁻¹ * u⁻¹ ^ (m + 2) = u⁻¹ ^ (m + 3) := (pow_succ' u⁻¹ (m + 2)).symm
        linear_combination h3 - h2 + h1 - h4
      have hPow1 : b * b ^ (m + 1) = b ^ (m + 2) := (pow_succ' b (m + 1)).symm
      have hPow2 : b ^ 2 * b ^ m = b ^ (m + 2) := by rw [← pow_add, Nat.add_comm 2 m]
      rw [← mul_div_assoc, ← mul_div_assoc, ← sub_div]
      congr 1
      calc
        b * (u + u⁻¹) * (b ^ (m + 1) * (u ^ (m + 2) - u⁻¹ ^ (m + 2))) -
            b ^ 2 * (b ^ m * (u ^ (m + 1) - u⁻¹ ^ (m + 1)))
            = (b * b ^ (m + 1)) * ((u + u⁻¹) * (u ^ (m + 2) - u⁻¹ ^ (m + 2))) -
                (b ^ 2 * b ^ m) * (u ^ (m + 1) - u⁻¹ ^ (m + 1)) := by ring
        _ = b ^ (m + 2) * ((u + u⁻¹) * (u ^ (m + 2) - u⁻¹ ^ (m + 2)) -
              (u ^ (m + 1) - u⁻¹ ^ (m + 1))) := by rw [hPow1, hPow2]; ring
        _ = b ^ (m + 2) * (u ^ (m + 3) - u⁻¹ ^ (m + 3)) := by rw [hStep]
  exact fun k => (hPair k).1

/-- Headline Theorem 1 (Exact Finite-Slab Tridiagonal Casimir Determinant and Monotonic Runaway):
    For every discrete hopping `b > 0` and hyperbolic decay parameter `u > 1` (`d = b (u + u⁻¹)`):
    1. Exact closed-form determinant `D_k = b^k (u^{k+1} - u^{-(k+1)}) / (u - u⁻¹) > 0` for all `k : ℕ`.
    2. Exact bulk + boundary log-determinant decomposition:
       `log D_k - k log(b u) + log(1 - u^{-2}) = log(1 - u^{-2(k+1)})`.
    3. Bosonic fields (`s > 0`): `hrmfCasimirRen s u k < 0` and strictly INCREASING in `k`
       (pure attractive collapse to `k = 1`, zero interior minimum).
    4. Fermionic fields (`s < 0`): `0 < hrmfCasimirRen s u k` and strictly DECREASING in `k`
       (pure repulsive runaway to `k → ∞`, zero interior minimum). -/
theorem thm_hrmf_discrete_casimir_tridiagonal_monotone_runaway :
    (∀ b u : ℝ, 0 < b → 1 < u → ∀ k : ℕ,
      hrmfTridiagDet b (b * (u + u⁻¹)) k =
        b ^ k * (u ^ (k + 1) - u⁻¹ ^ (k + 1)) / (u - u⁻¹) ∧
      0 < hrmfTridiagDet b (b * (u + u⁻¹)) k ∧
      Real.log (hrmfTridiagDet b (b * (u + u⁻¹)) k) - (k : ℝ) * Real.log (b * u) +
          Real.log (1 - u⁻¹ ^ 2) =
        Real.log (1 - u⁻¹ ^ (2 * (k + 1)))) ∧
    (∀ s u : ℝ, 0 < s → 1 < u → ∀ k : ℕ,
      hrmfCasimirRen s u k < 0 ∧
      hrmfCasimirRen s u k < hrmfCasimirRen s u (k + 1)) ∧
    (∀ s u : ℝ, s < 0 → 1 < u → ∀ k : ℕ,
      0 < hrmfCasimirRen s u k ∧
      hrmfCasimirRen s u (k + 1) < hrmfCasimirRen s u k) := by
  refine ⟨?_, ?_, ?_⟩
  · intro b u hb hu k
    have huPos : 0 < u := by linarith
    have huNe : u ≠ 0 := ne_of_gt huPos
    have hInvPos : 0 < u⁻¹ := inv_pos.mpr huPos
    have hInvLt : u⁻¹ < 1 := inv_lt_one_of_one_lt₀ hu
    have hDiffPos : 0 < u - u⁻¹ := by linarith
    have hClosed := hrmf_tridiag_det_closed b u hu k
    have hPowLt : u⁻¹ ^ (k + 1) < u ^ (k + 1) :=
      hrmf_pow_lt_pow (le_of_lt hInvPos) (lt_trans hInvLt hu) (k + 1) (Nat.succ_pos k)
    have hNumPos : 0 < u ^ (k + 1) - u⁻¹ ^ (k + 1) := by linarith
    have hDetPos : 0 < hrmfTridiagDet b (b * (u + u⁻¹)) k := by
      rw [hClosed]
      exact div_pos (mul_pos (pow_pos hb k) hNumPos) hDiffPos
    refine ⟨hClosed, hDetPos, ?_⟩
    have hInv2Lt : u⁻¹ ^ 2 < 1 := hrmf_pow_lt_one hInvPos hInvLt 2 (by decide)
    have hInv2kLt : u⁻¹ ^ (2 * (k + 1)) < 1 :=
      hrmf_pow_lt_one hInvPos hInvLt (2 * (k + 1)) (by omega)
    have hOneSub2Pos : 0 < 1 - u⁻¹ ^ 2 := by linarith
    have hOneSub2kPos : 0 < 1 - u⁻¹ ^ (2 * (k + 1)) := by linarith
    have hFactorDet :
        hrmfTridiagDet b (b * (u + u⁻¹)) k * (1 - u⁻¹ ^ 2) =
          (b * u) ^ k * (1 - u⁻¹ ^ (2 * (k + 1))) := by
      rw [hClosed]
      have hMulInv : u * u⁻¹ = 1 := mul_inv_cancel₀ huNe
      have hDenEq : u - u⁻¹ = u * (1 - u⁻¹ ^ 2) := by
        calc
          u - u⁻¹ = u - u⁻¹ * 1 := by ring
          _ = u - u⁻¹ * (u * u⁻¹) := by rw [hMulInv]
          _ = u * (1 - u⁻¹ ^ 2) := by ring
      have hNumEq : u ^ (k + 1) - u⁻¹ ^ (k + 1) = u ^ (k + 1) * (1 - u⁻¹ ^ (2 * (k + 1))) := by
        have hProd : u ^ (k + 1) * u⁻¹ ^ (2 * (k + 1)) = u⁻¹ ^ (k + 1) := by
          have hSplit : u⁻¹ ^ (2 * (k + 1)) = u⁻¹ ^ (k + 1) * u⁻¹ ^ (k + 1) := by
            rw [← pow_add]
            congr 1
            omega
          rw [hSplit, ← mul_assoc, ← mul_pow, hMulInv, one_pow, one_mul]
        calc
          u ^ (k + 1) - u⁻¹ ^ (k + 1)
              = u ^ (k + 1) - u ^ (k + 1) * u⁻¹ ^ (2 * (k + 1)) := by rw [hProd]
          _ = u ^ (k + 1) * (1 - u⁻¹ ^ (2 * (k + 1))) := by ring
      rw [hDenEq, hNumEq]
      have hO2Ne : 1 - u⁻¹ ^ 2 ≠ 0 := ne_of_gt hOneSub2Pos
      rw [mul_pow, pow_succ]
      calc
        b ^ k * (u ^ k * u * (1 - u⁻¹ ^ (2 * (k + 1)))) / (u * (1 - u⁻¹ ^ 2)) * (1 - u⁻¹ ^ 2)
            = (b ^ k * u ^ k * (1 - u⁻¹ ^ (2 * (k + 1)))) * (u / u) * ((1 - u⁻¹ ^ 2) / (1 - u⁻¹ ^ 2)) := by
              ring
        _ = b ^ k * u ^ k * (1 - u⁻¹ ^ (2 * (k + 1))) := by
              rw [div_self huNe, div_self hO2Ne, mul_one, mul_one]
    have hLogEq := congrArg Real.log hFactorDet
    rw [Real.log_mul (ne_of_gt hDetPos) (ne_of_gt hOneSub2Pos),
      Real.log_mul (ne_of_gt (pow_pos (mul_pos hb huPos) k)) (ne_of_gt hOneSub2kPos),
      Real.log_pow] at hLogEq
    linarith
  · intro s u hs hu k
    unfold hrmfCasimirRen
    have huPos : 0 < u := by linarith
    have hInvPos : 0 < u⁻¹ := inv_pos.mpr huPos
    have hInvLt : u⁻¹ < 1 := inv_lt_one_of_one_lt₀ hu
    have hSqPos : 0 < u⁻¹ ^ 2 := pow_pos hInvPos 2
    have hSqLt : u⁻¹ ^ 2 < 1 := hrmf_pow_lt_one hInvPos hInvLt 2 (by decide)
    have hPow1 : u⁻¹ ^ (2 * (k + 1)) = (u⁻¹ ^ 2) ^ (k + 1) := by rw [← pow_mul]
    have hPow2 : u⁻¹ ^ (2 * (k + 1 + 1)) = (u⁻¹ ^ 2) ^ (k + 2) := by rw [← pow_mul]
    have hLt1 : (u⁻¹ ^ 2) ^ (k + 1) < 1 := hrmf_pow_lt_one hSqPos hSqLt (k + 1) (Nat.succ_pos k)
    have hPos1 : 0 < (u⁻¹ ^ 2) ^ (k + 1) := pow_pos hSqPos (k + 1)
    have hStrict : (u⁻¹ ^ 2) ^ (k + 2) < (u⁻¹ ^ 2) ^ (k + 1) :=
      hrmf_pow_strict_anti hSqPos hSqLt (k + 1)
    have hArg1Pos : 0 < 1 - u⁻¹ ^ (2 * (k + 1)) := by rw [hPow1]; linarith
    have hArg1Lt1 : 1 - u⁻¹ ^ (2 * (k + 1)) < 1 := by rw [hPow1]; linarith
    have hArgLt : 1 - u⁻¹ ^ (2 * (k + 1)) < 1 - u⁻¹ ^ (2 * (k + 1 + 1)) := by
      rw [hPow1, hPow2]; linarith
    have hLogNeg : Real.log (1 - u⁻¹ ^ (2 * (k + 1))) < 0 :=
      Real.log_neg hArg1Pos hArg1Lt1
    have hLogInc : Real.log (1 - u⁻¹ ^ (2 * (k + 1))) < Real.log (1 - u⁻¹ ^ (2 * (k + 1 + 1))) :=
      Real.log_lt_log hArg1Pos hArgLt
    exact ⟨mul_neg_of_pos_of_neg (by linarith) hLogNeg,
      mul_lt_mul_of_pos_left hLogInc (by linarith)⟩
  · intro s u hs hu k
    unfold hrmfCasimirRen
    have huPos : 0 < u := by linarith
    have hInvPos : 0 < u⁻¹ := inv_pos.mpr huPos
    have hInvLt : u⁻¹ < 1 := inv_lt_one_of_one_lt₀ hu
    have hSqPos : 0 < u⁻¹ ^ 2 := pow_pos hInvPos 2
    have hSqLt : u⁻¹ ^ 2 < 1 := hrmf_pow_lt_one hInvPos hInvLt 2 (by decide)
    have hPow1 : u⁻¹ ^ (2 * (k + 1)) = (u⁻¹ ^ 2) ^ (k + 1) := by rw [← pow_mul]
    have hPow2 : u⁻¹ ^ (2 * (k + 1 + 1)) = (u⁻¹ ^ 2) ^ (k + 2) := by rw [← pow_mul]
    have hLt1 : (u⁻¹ ^ 2) ^ (k + 1) < 1 := hrmf_pow_lt_one hSqPos hSqLt (k + 1) (Nat.succ_pos k)
    have hPos1 : 0 < (u⁻¹ ^ 2) ^ (k + 1) := pow_pos hSqPos (k + 1)
    have hStrict : (u⁻¹ ^ 2) ^ (k + 2) < (u⁻¹ ^ 2) ^ (k + 1) :=
      hrmf_pow_strict_anti hSqPos hSqLt (k + 1)
    have hArg1Pos : 0 < 1 - u⁻¹ ^ (2 * (k + 1)) := by rw [hPow1]; linarith
    have hArg1Lt1 : 1 - u⁻¹ ^ (2 * (k + 1)) < 1 := by rw [hPow1]; linarith
    have hArgLt : 1 - u⁻¹ ^ (2 * (k + 1)) < 1 - u⁻¹ ^ (2 * (k + 1 + 1)) := by
      rw [hPow1, hPow2]; linarith
    have hLogNeg : Real.log (1 - u⁻¹ ^ (2 * (k + 1))) < 0 :=
      Real.log_neg hArg1Pos hArg1Lt1
    have hLogInc : Real.log (1 - u⁻¹ ^ (2 * (k + 1))) < Real.log (1 - u⁻¹ ^ (2 * (k + 1 + 1))) :=
      Real.log_lt_log hArg1Pos hArgLt
    exact ⟨mul_pos_of_neg_of_neg (by linarith) hLogNeg,
      mul_lt_mul_of_neg_left hLogInc (by linarith)⟩

/-! ## Section 2: Discrete Warped Goldberger-Wise BVP, Action & Negative Controls -/

/-- Exact discrete warped Goldberger-Wise 2-point BVP profile on shell `z ∈ {0, ..., k}`
    with warp step `r = lambda_R^(-4) ∈ (0, 1)` and slow root `rhoM ∈ (0, 1]` (`rhoP = 1 / (r * rhoM)`). -/
noncomputable def hrmfGwPhi (r rhoM v0 vk : ℝ) (k z : ℕ) : ℝ :=
  let rhoP := 1 / (r * rhoM)
  ((v0 * rhoP ^ k - vk) * rhoM ^ z + (vk - v0 * rhoM ^ k) * rhoP ^ z) / (rhoP ^ k - rhoM ^ k)

/-- Exact discrete Goldberger-Wise effective potential (relative to the `k`-independent UV
    constant `(eps / 2) * v0^2`) on a `{3,4,3,4}` cusp slab of depth `k ≥ 1`. -/
noncomputable def hrmfGwDeltaPot (eps r rhoM v0 vk : ℝ) (k : ℕ) : ℝ :=
  (1 / 2 : ℝ) * r ^ k *
    (((4 + 2 * eps) / (1 - r ^ k * rhoM ^ (2 * k))) * (vk - v0 * rhoM ^ k) ^ 2 - eps * vk ^ 2)

/-- Headline Theorem 2 (Exact Discrete Warped Goldberger-Wise BVP and Negative Controls):
    For every warp step `0 < r < 1`, slow decay root `0 < rhoM ≤ 1`, `v0, vk : ℝ`, and `k ≥ 1`:
    1. Exact boundary matching `Phi(0) = v0`, `Phi(k) = vk`, and exact interior discrete
       Euler-Lagrange satisfaction `Phi(z+2) - (rhoP + rhoM) Phi(z+1) + r⁻¹ Phi(z) = 0` for all `z : ℕ`.
    2. Negative Control (a) — Massless `m_Phi = 0` (`eps = 0, rhoM = 1`):
       `hrmfGwDeltaPot 0 r 1 v0 vk k = 2 * r^k / (1 - r^k) * (vk - v0)^2`, strictly positive and
       strictly decreasing (`DeltaV(k+1) < DeltaV(k)`) whenever `vk ≠ v0` (pure monotonic runaway!).
    3. Negative Control (b) — Equal boundaries `vk = v0` with `m_Phi = 0`:
       `hrmfGwPhi r 1 v0 v0 k z = v0` identically for all `z` AND `hrmfGwDeltaPot 0 r 1 v0 v0 k = 0`
       identically for all `k ≥ 1` (zero stabilization!).
    4. Exact Stabilization Sign Flip: for `eps > 0` and `vk ≠ 0`, whenever `v0 * rhoM^k = vk`,
       `hrmfGwDeltaPot eps r rhoM v0 vk k = -(eps / 2) * r^k * vk^2 < 0`, dipping strictly below
       the `k → ∞` asymptote `0`! -/
theorem thm_hrmf_discrete_gw_action_and_negative_controls :
    (∀ r rhoM v0 vk : ℝ, 0 < r → r < 1 → 0 < rhoM → rhoM ≤ 1 → ∀ k : ℕ, 1 ≤ k →
      let rhoP := 1 / (r * rhoM)
      hrmfGwPhi r rhoM v0 vk k 0 = v0 ∧
      hrmfGwPhi r rhoM v0 vk k k = vk ∧
      ∀ z : ℕ,
        hrmfGwPhi r rhoM v0 vk k (z + 2) - (rhoP + rhoM) * hrmfGwPhi r rhoM v0 vk k (z + 1) +
          (1 / r) * hrmfGwPhi r rhoM v0 vk k z = 0) ∧
    (∀ r v0 vk : ℝ, 0 < r → r < 1 → vk ≠ v0 → ∀ k : ℕ, 1 ≤ k →
      hrmfGwDeltaPot 0 r 1 v0 vk k = (2 * r ^ k / (1 - r ^ k)) * (vk - v0) ^ 2 ∧
      0 < hrmfGwDeltaPot 0 r 1 v0 vk k ∧
      hrmfGwDeltaPot 0 r 1 v0 vk (k + 1) < hrmfGwDeltaPot 0 r 1 v0 vk k) ∧
    (∀ r v0 : ℝ, 0 < r → r < 1 → ∀ k : ℕ, 1 ≤ k →
      (∀ z : ℕ, hrmfGwPhi r 1 v0 v0 k z = v0) ∧
      hrmfGwDeltaPot 0 r 1 v0 v0 k = 0) ∧
    (∀ eps r rhoM v0 vk : ℝ, 0 < eps → 0 < r → r < 1 → 0 < rhoM → rhoM < 1 → vk ≠ 0 →
      ∀ k : ℕ, 1 ≤ k → v0 * rhoM ^ k = vk →
      hrmfGwDeltaPot eps r rhoM v0 vk k = -(eps / 2) * r ^ k * vk ^ 2 ∧
      hrmfGwDeltaPot eps r rhoM v0 vk k < 0) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro r rhoM v0 vk hr0 hr1 hrm0 hrm1 k hk
    dsimp only
    set rhoP : ℝ := 1 / (r * rhoM)
    have hrNe : r ≠ 0 := ne_of_gt hr0
    have hrmNe : rhoM ≠ 0 := ne_of_gt hrm0
    have hProd : rhoP * rhoM = 1 / r := by
      dsimp only [rhoP]
      field_simp [hrNe, hrmNe]
    have hRmLtRp : rhoM < rhoP := by
      dsimp only [rhoP]
      rw [lt_div_iff₀ (mul_pos hr0 hrm0)]
      have hSqLe : rhoM * rhoM ≤ 1 := by nlinarith
      nlinarith
    have hDenPos : 0 < rhoP ^ k - rhoM ^ k := by
      have hLt := hrmf_pow_lt_pow (le_of_lt hrm0) hRmLtRp k hk
      linarith
    have hDenNe : rhoP ^ k - rhoM ^ k ≠ 0 := ne_of_gt hDenPos
    have hPhiDef : ∀ n : ℕ,
        hrmfGwPhi r rhoM v0 vk k n =
          ((v0 * rhoP ^ k - vk) * rhoM ^ n + (vk - v0 * rhoM ^ k) * rhoP ^ n) /
            (rhoP ^ k - rhoM ^ k) := fun _ => rfl
    refine ⟨?_, ?_, ?_⟩
    · rw [hPhiDef 0, pow_zero, pow_zero, div_eq_iff hDenNe]
      ring
    · rw [hPhiDef k, div_eq_iff hDenNe]
      ring
    · intro z
      rw [hPhiDef (z + 2), hPhiDef (z + 1), hPhiDef z]
      set A : ℝ := v0 * rhoP ^ k - vk
      set B : ℝ := vk - v0 * rhoM ^ k
      have hM : rhoM ^ (z + 2) - (rhoP + rhoM) * rhoM ^ (z + 1) + (1 / r) * rhoM ^ z = 0 := by
        rw [pow_succ rhoM (z + 1), pow_succ rhoM z]
        have h1 : rhoP * (rhoM ^ z * rhoM) = (1 / r) * rhoM ^ z := by
          calc
            rhoP * (rhoM ^ z * rhoM) = (rhoP * rhoM) * rhoM ^ z := by ring
            _ = (1 / r) * rhoM ^ z := by rw [hProd]
        linear_combination -h1
      have hP : rhoP ^ (z + 2) - (rhoP + rhoM) * rhoP ^ (z + 1) + (1 / r) * rhoP ^ z = 0 := by
        rw [pow_succ rhoP (z + 1), pow_succ rhoP z]
        have h1 : rhoM * (rhoP ^ z * rhoP) = (1 / r) * rhoP ^ z := by
          calc
            rhoM * (rhoP ^ z * rhoP) = (rhoP * rhoM) * rhoP ^ z := by ring
            _ = (1 / r) * rhoP ^ z := by rw [hProd]
        linear_combination -h1
      rw [← mul_div_assoc, ← mul_div_assoc, ← sub_div, ← add_div, div_eq_zero_iff]
      left
      linear_combination A * hM + B * hP
  · intro r v0 vk hr0 hr1 hne k hk
    have hrkPos : 0 < r ^ k := pow_pos hr0 k
    have hrkLt : r ^ k < 1 := hrmf_pow_lt_one hr0 hr1 k hk
    have hrk1Pos : 0 < r ^ (k + 1) := pow_pos hr0 (k + 1)
    have hrk1Lt : r ^ (k + 1) < 1 := hrmf_pow_lt_one hr0 hr1 (k + 1) (by omega)
    have hOneSub : 0 < 1 - r ^ k := by linarith
    have hOneSub1 : 0 < 1 - r ^ (k + 1) := by linarith
    have hSqPos : 0 < (vk - v0) ^ 2 := sq_pos_of_ne_zero (sub_ne_zero.mpr hne)
    have hEq : ∀ m : ℕ, hrmfGwDeltaPot 0 r 1 v0 vk m = (2 * r ^ m / (1 - r ^ m)) * (vk - v0) ^ 2 := by
      intro m
      unfold hrmfGwDeltaPot
      simp only [one_pow, mul_one, mul_zero, add_zero, zero_mul, sub_zero]
      ring
    refine ⟨hEq k, ?_, ?_⟩
    · rw [hEq k]
      positivity
    · rw [hEq k, hEq (k + 1)]
      apply mul_lt_mul_of_pos_right _ hSqPos
      rw [div_lt_div_iff₀ hOneSub1 hOneSub]
      have hStep : r ^ (k + 1) < r ^ k := hrmf_pow_strict_anti hr0 hr1 k
      nlinarith
  · intro r v0 hr0 hr1 k hk
    have hrNe : r ≠ 0 := ne_of_gt hr0
    have hInvGt : 1 < 1 / r := (one_lt_div hr0).mpr hr1
    have hDenPos : 0 < (1 / r) ^ k - 1 := by
      have h := hrmf_pow_lt_pow (by norm_num) hInvGt k hk
      simpa using h
    have hDenNe : (1 / r) ^ k - 1 ≠ 0 := ne_of_gt hDenPos
    constructor
    · intro z
      unfold hrmfGwPhi
      simp only [mul_one, one_pow, sub_self, zero_mul, add_zero]
      rw [div_eq_iff hDenNe]
      ring
    · unfold hrmfGwDeltaPot
      simp only [one_pow, mul_one, sub_self, ne_eq, OfNat.ofNat_ne_zero, not_false_eq_true,
        zero_pow, mul_zero, zero_mul]
  · intro eps r rhoM v0 vk heps hr0 _hr1 _hrm0 _hrm1 hvk k _hk hMatch
    unfold hrmfGwDeltaPot
    rw [hMatch, sub_self]
    have hEq :
        (1 / 2 : ℝ) * r ^ k *
          ((4 + 2 * eps) / (1 - r ^ k * rhoM ^ (2 * k)) * 0 ^ 2 - eps * vk ^ 2) =
        -(eps / 2) * r ^ k * vk ^ 2 := by ring
    rw [hEq]
    have hVkSq : 0 < vk ^ 2 := sq_pos_of_ne_zero hvk
    have hRkPos : 0 < r ^ k := pow_pos hr0 k
    refine ⟨rfl, ?_⟩
    nlinarith [mul_pos heps (mul_pos hRkPos hVkSq)]

/-! ## Section 3: Continuous GW Optimum, Positive Curvature & O(1) Logarithmic Naturalness -/

/-- Exact `{3,4,3,4}` single-shell horosphere warp factor `lambda_R = 3 + 2 sqrt 2`. -/
noncomputable def hrmfLambdaR : ℝ :=
  3 + 2 * Real.sqrt 2

/-- Exact `{3,4,3,4}` logarithmic shell spacing `eta_0 = log (3 + 2 sqrt 2)`. -/
noncomputable def hrmfEta0 : ℝ :=
  Real.log hrmfLambdaR

/-- Exact continuous Goldberger-Wise stabilization potential (beyond the UV constant `(eps / 2) v0^2`):
    `V_GW(x) = (1 / 2) exp(-4 eta0 x) [ (4 + 2 eps) (vk - v0 exp(-eps eta0 x))^2 - eps vk^2 ]`. -/
noncomputable def hrmfGwCont (eta0 eps v0 vk x : ℝ) : ℝ :=
  (1 / 2 : ℝ) * Real.exp (-4 * eta0 * x) *
    ((4 + 2 * eps) * (vk - v0 * Real.exp (-eps * eta0 * x)) ^ 2 - eps * vk ^ 2)

/-- Exact first derivative `V_GW'(x)` of `hrmfGwCont`. -/
noncomputable def hrmfGwCont1 (eta0 eps v0 vk x : ℝ) : ℝ :=
  let u := v0 * Real.exp (-eps * eta0 * x)
  eta0 * Real.exp (-4 * eta0 * x) *
    (-2 * ((4 + 2 * eps) * (vk - u) ^ 2 - eps * vk ^ 2) +
      eps * (4 + 2 * eps) * (vk - u) * u)

/-- Exact second derivative `V_GW''(x)` of `hrmfGwCont`. -/
noncomputable def hrmfGwCont2 (eta0 eps v0 vk x : ℝ) : ℝ :=
  let u := v0 * Real.exp (-eps * eta0 * x)
  eta0 ^ 2 * Real.exp (-4 * eta0 * x) *
    (8 * ((4 + 2 * eps) * (vk - u) ^ 2 - eps * vk ^ 2) -
      eps * (4 + 2 * eps) * ((8 + eps) * (vk - u) * u - eps * u ^ 2))

/-- Exact algebraic minimum offset `u_min(eps) = (4 + eps + sqrt(eps (4 + eps))) / (4 + 2 eps) > 1`. -/
noncomputable def hrmfGwUMin (eps : ℝ) : ℝ :=
  (4 + eps + Real.sqrt (eps * (4 + eps))) / (4 + 2 * eps)

/-- Exact continuous Goldberger-Wise minimum depth `x_*(eta0, eps, R) = log(R / u_min(eps)) / (eps eta0)`. -/
noncomputable def hrmfGwXStar (eta0 eps ratio : ℝ) : ℝ :=
  Real.log (ratio / hrmfGwUMin eps) / (eps * eta0)

private theorem hrmf_eta0_bounds :
    (7 / 4 : ℝ) < hrmfEta0 ∧ hrmfEta0 < 9 / 5 := by
  have ⟨hSqLo, hSqHi⟩ := hrmf_sqrt2_bounds
  have hLamLo : (5828 / 1000 : ℝ) < hrmfLambdaR := by unfold hrmfLambdaR; linarith
  have hLamHi : hrmfLambdaR < 583 / 100 := by unfold hrmfLambdaR; linarith
  have hLamPos : 0 < hrmfLambdaR := by linarith
  have hExpPos1 : 0 < Real.exp 1 := Real.exp_pos 1
  have hExpLo : (2718 / 1000 : ℝ) < Real.exp 1 := lt_trans (by norm_num) Real.exp_one_gt_d9
  have hExpHi : Real.exp 1 < 2719 / 1000 := lt_trans Real.exp_one_lt_d9 (by norm_num)
  constructor
  · unfold hrmfEta0
    rw [Real.lt_log_iff_exp_lt hLamPos]
    have hPowEq : Real.exp (7 / 4 : ℝ) ^ 4 = Real.exp 1 ^ 7 := by
      have h1 : Real.exp (((4 : ℕ) : ℝ) * (7 / 4 : ℝ)) = Real.exp (7 / 4 : ℝ) ^ 4 :=
        Real.exp_nat_mul (7 / 4 : ℝ) 4
      have h2 : Real.exp (((7 : ℕ) : ℝ) * (1 : ℝ)) = Real.exp 1 ^ 7 :=
        Real.exp_nat_mul (1 : ℝ) 7
      have hArg : ((4 : ℕ) : ℝ) * (7 / 4 : ℝ) = ((7 : ℕ) : ℝ) * (1 : ℝ) := by norm_num
      rw [← h1, ← h2, hArg]
    have hExp7Hi : Real.exp 1 ^ 7 < (2719 / 1000 : ℝ) ^ 7 :=
      hrmf_pow_lt_pow (le_of_lt hExpPos1) hExpHi 7 (by decide)
    have hLam4Lo : (5828 / 1000 : ℝ) ^ 4 < hrmfLambdaR ^ 4 :=
      hrmf_pow_lt_pow (by norm_num) hLamLo 4 (by decide)
    have hGap : (2719 / 1000 : ℝ) ^ 7 < (5828 / 1000 : ℝ) ^ 4 := by norm_num
    have hPowLt : Real.exp (7 / 4 : ℝ) ^ 4 < hrmfLambdaR ^ 4 := by rw [hPowEq]; linarith
    rcases lt_or_ge (Real.exp (7 / 4 : ℝ)) hrmfLambdaR with hLt | hGe
    · exact hLt
    · exfalso
      have hLe : hrmfLambdaR ^ 4 ≤ Real.exp (7 / 4 : ℝ) ^ 4 := by
        rcases eq_or_lt_of_le hGe with hEq | hStrict
        · rw [hEq]
        · exact le_of_lt (hrmf_pow_lt_pow (le_of_lt hLamPos) hStrict 4 (by decide))
      linarith
  · unfold hrmfEta0
    rw [Real.log_lt_iff_lt_exp hLamPos]
    have hE95Pos : 0 < Real.exp (9 / 5 : ℝ) := Real.exp_pos (9 / 5)
    have hPowEq : Real.exp (9 / 5 : ℝ) ^ 5 = Real.exp 1 ^ 9 := by
      have h1 : Real.exp (((5 : ℕ) : ℝ) * (9 / 5 : ℝ)) = Real.exp (9 / 5 : ℝ) ^ 5 :=
        Real.exp_nat_mul (9 / 5 : ℝ) 5
      have h2 : Real.exp (((9 : ℕ) : ℝ) * (1 : ℝ)) = Real.exp 1 ^ 9 :=
        Real.exp_nat_mul (1 : ℝ) 9
      have hArg : ((5 : ℕ) : ℝ) * (9 / 5 : ℝ) = ((9 : ℕ) : ℝ) * (1 : ℝ) := by norm_num
      rw [← h1, ← h2, hArg]
    have hExp9Lo : (2718 / 1000 : ℝ) ^ 9 < Real.exp 1 ^ 9 :=
      hrmf_pow_lt_pow (by norm_num) hExpLo 9 (by decide)
    have hLam5Hi : hrmfLambdaR ^ 5 < (583 / 100 : ℝ) ^ 5 :=
      hrmf_pow_lt_pow (le_of_lt hLamPos) hLamHi 5 (by decide)
    have hGap : (583 / 100 : ℝ) ^ 5 < (2718 / 1000 : ℝ) ^ 9 := by norm_num
    have hPowLt : hrmfLambdaR ^ 5 < Real.exp (9 / 5 : ℝ) ^ 5 := by rw [hPowEq]; linarith
    rcases lt_or_ge hrmfLambdaR (Real.exp (9 / 5 : ℝ)) with hLt | hGe
    · exact hLt
    · exfalso
      have hLe : Real.exp (9 / 5 : ℝ) ^ 5 ≤ hrmfLambdaR ^ 5 := by
        rcases eq_or_lt_of_le hGe with hEq | hStrict
        · rw [hEq]
        · exact le_of_lt (hrmf_pow_lt_pow (le_of_lt hE95Pos) hStrict 5 (by decide))
      linarith

/-- Headline Theorem 3 (Goldberger-Wise Stabilization Optimum, Strict Positive Curvature, and O(1) Naturalness):
    1. Exact `{3,4,3,4}` warp algebra: `(3 + 2 sqrt 2)(3 - 2 sqrt 2) = 1`,
       `(3 + 2 sqrt 2) + (3 - 2 sqrt 2) = 6`, and `7 / 4 < log (3 + 2 sqrt 2) < 9 / 5`.
    2. For all `eps > 0`: `1 < hrmfGwUMin eps` and the minimum IR well is strictly negative:
       `(4 + 2 eps) (1 - u_min)^2 - eps = -(eps * sqrt(eps (4 + eps))) / (2 + eps) < 0`.
    3. For all `eta0 > 0, eps > 0, vk > 0, v0 > u_min * vk`:
       - Mathlib `HasDerivAt` first and second derivatives hold everywhere on `ℝ`,
       - `x_* = hrmfGwXStar eta0 eps (v0 / vk) > 0` is an exact stationary point `HasDerivAt V 0 x_*`,
       - Strict positive radion curvature `0 < V''(x_*)` holds via `HasDerivAt V' (V''(x_*)) x_*`.
    4. Exact `O(1)` logarithmic naturalness sensitivity via `HasDerivAt` in `R = v0 / vk`:
       `HasDerivAt (hrmfGwXStar eta0 eps) (1 / (eps * eta0 * R)) R` and
       `R * (1 / (eps * eta0 * R)) / x_* = 1 / log (R / u_min(eps))`! -/
theorem thm_hrmf_gw_stabilization_optimum_and_naturalness :
    (hrmfLambdaR * (3 - 2 * Real.sqrt 2) = 1 ∧
      hrmfLambdaR + (3 - 2 * Real.sqrt 2) = 6 ∧
      (7 / 4 : ℝ) < hrmfEta0 ∧ hrmfEta0 < 9 / 5) ∧
    (∀ eps : ℝ, 0 < eps →
      1 < hrmfGwUMin eps ∧
      (4 + 2 * eps) * (1 - hrmfGwUMin eps) ^ 2 - eps =
        -(eps * Real.sqrt (eps * (4 + eps))) / (2 + eps) ∧
      (4 + 2 * eps) * (1 - hrmfGwUMin eps) ^ 2 - eps < 0) ∧
    (∀ eta0 eps v0 vk : ℝ, 0 < eta0 → 0 < eps → 0 < vk → hrmfGwUMin eps * vk < v0 →
      let xStar := hrmfGwXStar eta0 eps (v0 / vk)
      0 < xStar ∧
      (∀ x : ℝ,
        HasDerivAt (hrmfGwCont eta0 eps v0 vk) (hrmfGwCont1 eta0 eps v0 vk x) x ∧
        HasDerivAt (hrmfGwCont1 eta0 eps v0 vk) (hrmfGwCont2 eta0 eps v0 vk x) x) ∧
      HasDerivAt (hrmfGwCont eta0 eps v0 vk) 0 xStar ∧
      0 < hrmfGwCont2 eta0 eps v0 vk xStar) ∧
    (∀ eta0 eps R : ℝ, 0 < eta0 → 0 < eps → hrmfGwUMin eps < R →
      HasDerivAt (hrmfGwXStar eta0 eps) (1 / (eps * eta0 * R)) R ∧
      R * (1 / (eps * eta0 * R)) / hrmfGwXStar eta0 eps R =
        1 / Real.log (R / hrmfGwUMin eps)) := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hLamPart :
      hrmfLambdaR * (3 - 2 * Real.sqrt 2) = 1 ∧
      hrmfLambdaR + (3 - 2 * Real.sqrt 2) = 6 ∧
      (7 / 4 : ℝ) < hrmfEta0 ∧ hrmfEta0 < 9 / 5 := by
    have ⟨hLo, hHi⟩ := hrmf_eta0_bounds
    refine ⟨?_, ?_, hLo, hHi⟩
    · unfold hrmfLambdaR
      nlinarith [hSq2]
    · unfold hrmfLambdaR
      ring
  have hUMinPart : ∀ eps : ℝ, 0 < eps →
      1 < hrmfGwUMin eps ∧
      (4 + 2 * eps) * (1 - hrmfGwUMin eps) ^ 2 - eps =
        -(eps * Real.sqrt (eps * (4 + eps))) / (2 + eps) ∧
      (4 + 2 * eps) * (1 - hrmfGwUMin eps) ^ 2 - eps < 0 := by
    intro eps heps
    set m : ℝ := Real.sqrt (eps * (4 + eps))
    have hmPos : 0 < m := Real.sqrt_pos.mpr (by positivity)
    have hmSq : m ^ 2 = eps * (4 + eps) := Real.sq_sqrt (by positivity)
    have hmGtEps : eps < m := by
      have hSqLt : eps ^ 2 < m ^ 2 := by rw [hmSq]; nlinarith
      nlinarith
    have hDenPos : 0 < 4 + 2 * eps := by linarith
    have hDenNe : 4 + 2 * eps ≠ 0 := ne_of_gt hDenPos
    have h2eNe : 2 + eps ≠ 0 := by linarith
    have hUgt : 1 < hrmfGwUMin eps := by
      unfold hrmfGwUMin
      rw [one_lt_div hDenPos]
      linarith
    have hWellEq :
        (4 + 2 * eps) * (1 - hrmfGwUMin eps) ^ 2 - eps = -(eps * m) / (2 + eps) := by
      unfold hrmfGwUMin
      change (4 + 2 * eps) * (1 - (4 + eps + m) / (4 + 2 * eps)) ^ 2 - eps =
        -(eps * m) / (2 + eps)
      field_simp [hDenNe, h2eNe]
      linear_combination (2 + eps) * hmSq
    have hWellNeg : -(eps * m) / (2 + eps) < 0 := by
      have hNum : 0 < eps * m := mul_pos heps hmPos
      have hD : 0 < 2 + eps := by linarith
      exact div_neg_of_neg_of_pos (by linarith) hD
    exact ⟨hUgt, hWellEq, by rw [hWellEq]; exact hWellNeg⟩
  refine ⟨hLamPart, hUMinPart, ?_, ?_⟩
  · intro eta0 eps v0 vk heta heps hvk hv0
    dsimp only
    set m : ℝ := Real.sqrt (eps * (4 + eps))
    have hmPos : 0 < m := Real.sqrt_pos.mpr (by positivity)
    have hmSq : m ^ 2 = eps * (4 + eps) := Real.sq_sqrt (by positivity)
    have hUgt : 1 < hrmfGwUMin eps := (hUMinPart eps heps).1
    have hUPos : 0 < hrmfGwUMin eps := by linarith
    have hRatioGt : 1 < (v0 / vk) / hrmfGwUMin eps := by
      rw [one_lt_div hUPos, lt_div_iff₀ hvk]
      exact hv0
    have hLogPos : 0 < Real.log ((v0 / vk) / hrmfGwUMin eps) := Real.log_pos hRatioGt
    have hXStarPos : 0 < hrmfGwXStar eta0 eps (v0 / vk) := by
      unfold hrmfGwXStar
      exact div_pos hLogPos (mul_pos heps heta)
    have hDerivAll : ∀ x : ℝ,
        HasDerivAt (hrmfGwCont eta0 eps v0 vk) (hrmfGwCont1 eta0 eps v0 vk x) x ∧
        HasDerivAt (hrmfGwCont1 eta0 eps v0 vk) (hrmfGwCont2 eta0 eps v0 vk x) x := by
      intro x
      have hA : HasDerivAt (fun t : ℝ => -4 * eta0 * t) (-4 * eta0) x := by
        simpa using (hasDerivAt_id' x).const_mul (-4 * eta0)
      have hE4 : HasDerivAt (fun t : ℝ => Real.exp (-4 * eta0 * t))
          (Real.exp (-4 * eta0 * x) * (-4 * eta0)) x := hA.exp
      have hB : HasDerivAt (fun t : ℝ => -eps * eta0 * t) (-eps * eta0) x := by
        simpa using (hasDerivAt_id' x).const_mul (-eps * eta0)
      have hEe : HasDerivAt (fun t : ℝ => Real.exp (-eps * eta0 * t))
          (Real.exp (-eps * eta0 * x) * (-eps * eta0)) x := hB.exp
      have hU : HasDerivAt (fun t : ℝ => v0 * Real.exp (-eps * eta0 * t))
          (v0 * (Real.exp (-eps * eta0 * x) * (-eps * eta0))) x := hEe.const_mul v0
      have hSub : HasDerivAt (fun t : ℝ => vk - v0 * Real.exp (-eps * eta0 * t))
          (0 - v0 * (Real.exp (-eps * eta0 * x) * (-eps * eta0))) x :=
        (hasDerivAt_const x vk).sub hU
      have hSq : HasDerivAt (fun t : ℝ => (vk - v0 * Real.exp (-eps * eta0 * t)) ^ 2)
          (2 * (vk - v0 * Real.exp (-eps * eta0 * x)) *
            (0 - v0 * (Real.exp (-eps * eta0 * x) * (-eps * eta0)))) x := by
        have hEq : (fun t : ℝ => (vk - v0 * Real.exp (-eps * eta0 * t)) ^ 2) =
            (fun t : ℝ => (vk - v0 * Real.exp (-eps * eta0 * t)) *
              (vk - v0 * Real.exp (-eps * eta0 * t))) := by
          ext t; ring
        rw [hEq]
        exact (hSub.fun_mul hSub).congr_deriv (by ring)
      have hBrack : HasDerivAt
          (fun t : ℝ => (4 + 2 * eps) * (vk - v0 * Real.exp (-eps * eta0 * t)) ^ 2 - eps * vk ^ 2)
          ((4 + 2 * eps) * (2 * (vk - v0 * Real.exp (-eps * eta0 * x)) *
            (0 - v0 * (Real.exp (-eps * eta0 * x) * (-eps * eta0)))) - 0) x :=
        (hSq.const_mul (4 + 2 * eps)).sub (hasDerivAt_const x (eps * vk ^ 2))
      constructor
      · have hProd := (hE4.const_mul (1 / 2 : ℝ)).fun_mul hBrack
        refine hProd.congr_deriv ?_
        unfold hrmfGwCont1
        dsimp only
        ring
      · have hProdUU := hSub.fun_mul hU
        have hInner := (hBrack.const_mul (-2 : ℝ)).fun_add (hProdUU.const_mul (eps * (4 + 2 * eps)))
        have hFull := (hE4.const_mul eta0).fun_mul hInner
        have hEqV1 : hrmfGwCont1 eta0 eps v0 vk =
            (fun t : ℝ =>
              eta0 * Real.exp (-4 * eta0 * t) *
                (-2 * ((4 + 2 * eps) * (vk - v0 * Real.exp (-eps * eta0 * t)) ^ 2 - eps * vk ^ 2) +
                  eps * (4 + 2 * eps) *
                    ((vk - v0 * Real.exp (-eps * eta0 * t)) *
                      (v0 * Real.exp (-eps * eta0 * t))))) := by
          ext t
          unfold hrmfGwCont1
          dsimp only
          ring
        rw [hEqV1]
        refine hFull.congr_deriv ?_
        unfold hrmfGwCont2
        dsimp only
        ring
    set xStar : ℝ := hrmfGwXStar eta0 eps (v0 / vk)
    have hUAtStar : v0 * Real.exp (-eps * eta0 * xStar) = hrmfGwUMin eps * vk := by
      have hArg : -eps * eta0 * xStar = -Real.log ((v0 / vk) / hrmfGwUMin eps) := by
        unfold xStar hrmfGwXStar
        have heNe : eps ≠ 0 := ne_of_gt heps
        have hEtNe : eta0 ≠ 0 := ne_of_gt heta
        field_simp [heNe, hEtNe]
      rw [hArg, Real.exp_neg, Real.exp_log (by positivity)]
      have hv0Ne : v0 ≠ 0 := by linarith [mul_pos hUPos hvk]
      have hvkNe : vk ≠ 0 := ne_of_gt hvk
      have hUNe : hrmfGwUMin eps ≠ 0 := ne_of_gt hUPos
      field_simp [hv0Ne, hvkNe, hUNe]
    have hDenNe : 4 + 2 * eps ≠ 0 := by linarith
    have hQuadZero :
        -2 * ((4 + 2 * eps) * (1 - hrmfGwUMin eps) ^ 2 - eps) +
          eps * (4 + 2 * eps) * (1 - hrmfGwUMin eps) * hrmfGwUMin eps = 0 := by
      unfold hrmfGwUMin
      change -2 * ((4 + 2 * eps) * (1 - (4 + eps + m) / (4 + 2 * eps)) ^ 2 - eps) +
        eps * (4 + 2 * eps) * (1 - (4 + eps + m) / (4 + 2 * eps)) *
          ((4 + eps + m) / (4 + 2 * eps)) = 0
      field_simp [hDenNe]
      linear_combination -(2 + eps) * (3 + eps) * hmSq
    have hV1Zero : hrmfGwCont1 eta0 eps v0 vk xStar = 0 := by
      unfold hrmfGwCont1
      dsimp only
      rw [hUAtStar]
      have hFac :
          -2 * ((4 + 2 * eps) * (vk - hrmfGwUMin eps * vk) ^ 2 - eps * vk ^ 2) +
            eps * (4 + 2 * eps) * (vk - hrmfGwUMin eps * vk) * (hrmfGwUMin eps * vk) =
          vk ^ 2 * (-2 * ((4 + 2 * eps) * (1 - hrmfGwUMin eps) ^ 2 - eps) +
            eps * (4 + 2 * eps) * (1 - hrmfGwUMin eps) * hrmfGwUMin eps) := by ring
      rw [hFac, hQuadZero, mul_zero, mul_zero]
    have hStat : HasDerivAt (hrmfGwCont eta0 eps v0 vk) 0 xStar := by
      have h := (hDerivAll xStar).1
      rw [hV1Zero] at h
      exact h
    have hCurvPos : 0 < hrmfGwCont2 eta0 eps v0 vk xStar := by
      unfold hrmfGwCont2
      dsimp only
      rw [hUAtStar]
      have hLinU : (4 + 2 * eps) * hrmfGwUMin eps - (4 + eps) = m := by
        unfold hrmfGwUMin
        change (4 + 2 * eps) * ((4 + eps + m) / (4 + 2 * eps)) - (4 + eps) = m
        rw [mul_div_cancel₀ _ hDenNe]
        ring
      have hBrackEq :
          8 * ((4 + 2 * eps) * (vk - hrmfGwUMin eps * vk) ^ 2 - eps * vk ^ 2) -
            eps * (4 + 2 * eps) *
              ((8 + eps) * (vk - hrmfGwUMin eps * vk) * (hrmfGwUMin eps * vk) -
                eps * (hrmfGwUMin eps * vk) ^ 2) =
          vk ^ 2 * eps * hrmfGwUMin eps * (4 + 2 * eps) * m := by
        have hStep1 :
            8 * ((4 + 2 * eps) * (vk - hrmfGwUMin eps * vk) ^ 2 - eps * vk ^ 2) -
              eps * (4 + 2 * eps) *
                ((8 + eps) * (vk - hrmfGwUMin eps * vk) * (hrmfGwUMin eps * vk) -
                  eps * (hrmfGwUMin eps * vk) ^ 2) =
            vk ^ 2 * (-4 * (-2 * ((4 + 2 * eps) * (1 - hrmfGwUMin eps) ^ 2 - eps) +
                eps * (4 + 2 * eps) * (1 - hrmfGwUMin eps) * hrmfGwUMin eps) +
              eps * hrmfGwUMin eps * (4 + 2 * eps) *
                ((4 + 2 * eps) * hrmfGwUMin eps - (4 + eps))) := by ring
        rw [hStep1, hQuadZero, hLinU]
        ring
      rw [hBrackEq]
      have hEPos : 0 < Real.exp (-4 * eta0 * xStar) := Real.exp_pos _
      positivity
    exact ⟨hXStarPos, hDerivAll, hStat, hCurvPos⟩
  · intro eta0 eps R heta heps hRgt
    have hUgt : 1 < hrmfGwUMin eps := (hUMinPart eps heps).1
    have hUPos : 0 < hrmfGwUMin eps := by linarith
    have hRPos : 0 < R := lt_trans hUPos hRgt
    have hDivPos : 0 < R / hrmfGwUMin eps := div_pos hRPos hUPos
    have hDivGt1 : 1 < R / hrmfGwUMin eps := (one_lt_div hUPos).mpr hRgt
    have hLogPos : 0 < Real.log (R / hrmfGwUMin eps) := Real.log_pos hDivGt1
    have hD1 : HasDerivAt (fun r : ℝ => r / hrmfGwUMin eps) (1 / hrmfGwUMin eps) R :=
      (hasDerivAt_id' R).div_const (hrmfGwUMin eps)
    have hD2 : HasDerivAt (fun r : ℝ => Real.log (r / hrmfGwUMin eps))
        ((1 / hrmfGwUMin eps) / (R / hrmfGwUMin eps)) R :=
      hD1.log (ne_of_gt hDivPos)
    have hD3 : HasDerivAt (hrmfGwXStar eta0 eps)
        (((1 / hrmfGwUMin eps) / (R / hrmfGwUMin eps)) / (eps * eta0)) R := by
      unfold hrmfGwXStar
      exact hD2.div_const (eps * eta0)
    have hUNe : hrmfGwUMin eps ≠ 0 := ne_of_gt hUPos
    have hRNe : R ≠ 0 := ne_of_gt hRPos
    have heNe : eps ≠ 0 := ne_of_gt heps
    have hEtNe : eta0 ≠ 0 := ne_of_gt heta
    have hLogNe : Real.log (R / hrmfGwUMin eps) ≠ 0 := ne_of_gt hLogPos
    refine ⟨hD3.congr_deriv (by field_simp [hUNe, hRNe, heNe, hEtNe]), ?_⟩
    unfold hrmfGwXStar
    field_simp [hRNe, heNe, hEtNe, hLogNe]

/-! ## Section 4: Finite-Group `Γ_3 ≅ A_4` Modular Triplet Obstructions at `τ = i` -/

/-- Exact unitary `A_4` triplet generator `rho(S)` in the Altarelli-Feruglio `T`-diagonal basis. -/
noncomputable def hrmfRhoS : Matrix (Fin 3) (Fin 3) ℂ :=
  !![-(1 : ℂ) / 3, (2 : ℂ) / 3, (2 : ℂ) / 3;
     (2 : ℂ) / 3, -(1 : ℂ) / 3, (2 : ℂ) / 3;
     (2 : ℂ) / 3, (2 : ℂ) / 3, -(1 : ℂ) / 3]

/-- Exact unitary `A_4` triplet generator `rho(T) = diag(1, omega, omega^2)`. -/
noncomputable def hrmfRhoT : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.diagonal (![(1 : ℂ), omegaC, omegaC2])

/-- Exact normalized weight-2 `A_4` triplet at the self-dual fixed point `tau = i`:
    `Y(i) / Y_1(i) = (1, 1 - sqrt 3, -2 + sqrt 3)`. -/
noncomputable def hrmfYVecI : Fin 3 → ℂ :=
  ![(1 : ℂ), ((1 - Real.sqrt 3 : ℝ) : ℂ), ((-2 + Real.sqrt 3 : ℝ) : ℂ)]

/-- Exact normalized weight-2 `A_4` triplet at the Eisenstein fixed point `tau = omega`:
    `Y(omega) / Y_1(omega) = (1, omega, -omega^2 / 2)`. -/
noncomputable def hrmfYVecOmega : Fin 3 → ℂ :=
  ![(1 : ℂ), omegaC, -(omegaC2 / 2)]

/-- `A_4` circulant charged-fermion Yukawa texture `M_f(alpha, Y) = diag(alpha) * C(Y)`. -/
def hrmfCircYukawa (a : Fin 3 → ℝ) (y : Fin 3 → ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  !![(a 0 : ℂ) * y 0, (a 0 : ℂ) * y 2, (a 0 : ℂ) * y 1;
     (a 1 : ℂ) * y 1, (a 1 : ℂ) * y 0, (a 1 : ℂ) * y 2;
     (a 2 : ℂ) * y 2, (a 2 : ℂ) * y 1, (a 2 : ℂ) * y 0]

/-- `A_4` symmetric Weinberg Majorana neutrino mass matrix `M_nu(Y)`. -/
def hrmfNuWeinberg (y : Fin 3 → ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  !![2 * y 0, -y 2, -y 1;
     -y 2, 2 * y 1, -y 0;
     -y 1, -y 0, 2 * y 2]

/-- All-ones vector `(1, 1, 1)^T` spanning the `+1` eigenspace of `hrmfRhoS`. -/
def hrmfOnesVec : Fin 3 → ℂ :=
  ![(1 : ℂ), 1, 1]

/-- Headline Theorem 4 (Exact `A_4` Modular Fixed-Point Obstructions at `τ = i`):
    1. Exact `A_4` presentation (`rho_S^2 = 1`, `rho_T^3 = 1`, `(rho_S rho_T)^3 = 1`) and
       exact `tau = i` triplet identities: `rho_S *ᵥ Y(i) = -Y(i)`, `Y_1 + Y_2 + Y_3 = 0`,
       level-3 relation `Y_2^2 + 2 Y_1 Y_3 = 0`, weight-6 singlet vanishing
       `Y_1^3 + Y_2^3 + Y_3^3 - 3 Y_1 Y_2 Y_3 = 0`, and weight-4 relation `Y_1^{(4)}(i) + Y_{1'}^{(4)}(i) = 0`.
    2. Exact Charged-Lepton / Quark Zero-Mass Obstruction at `τ = i`:
       for EVERY real diagonal Yukawa triple `a : Fin 3 → ℝ` and EVERY scalar `c : ℂ`,
       `M_f(a, c • Y(i)) *ᵥ (1, 1, 1) = 0` AND `det M_f(a, c • Y(i)) = 0` (exact massless fermion!).
    3. Exact Neutrino Anticommutation and `(0, m, m)` Degeneracy Obstruction at `τ = i`:
       for EVERY scalar `c : ℂ`, `M_nu = hrmfNuWeinberg (c • hrmfYVecI)` satisfies
       `rho_S * M_nu = -(M_nu * rho_S)`, `det M_nu = 0`, `trace M_nu = 0`, and the exact cubic
       minimal identity `M_nu ^ 3 = ((18 * (2 - Real.sqrt 3) : ℝ) * c ^ 2) • M_nu`, certifying
       exact eigenvalues `{+λ, 0, -λ}` and physical mass degeneracy `(0, |λ|, |λ|)`! -/
theorem thm_hrmf_a4_fixed_point_tau_i_obstructions :
    (hrmfRhoS * hrmfRhoS = 1 ∧
      hrmfRhoT ^ 3 = 1 ∧
      (hrmfRhoS * hrmfRhoT) ^ 3 = 1 ∧
      hrmfRhoS *ᵥ hrmfYVecI = -hrmfYVecI ∧
      hrmfYVecI 0 + hrmfYVecI 1 + hrmfYVecI 2 = 0 ∧
      hrmfYVecI 1 ^ 2 + 2 * hrmfYVecI 0 * hrmfYVecI 2 = 0 ∧
      hrmfYVecI 0 ^ 3 + hrmfYVecI 1 ^ 3 + hrmfYVecI 2 ^ 3 -
        3 * hrmfYVecI 0 * hrmfYVecI 1 * hrmfYVecI 2 = 0 ∧
      (hrmfYVecI 0 ^ 2 + 2 * hrmfYVecI 1 * hrmfYVecI 2) +
        (hrmfYVecI 2 ^ 2 + 2 * hrmfYVecI 0 * hrmfYVecI 1) = 0) ∧
    (∀ (a : Fin 3 → ℝ) (c : ℂ),
      hrmfCircYukawa a (c • hrmfYVecI) *ᵥ hrmfOnesVec = 0 ∧
      Matrix.det (hrmfCircYukawa a (c • hrmfYVecI)) = 0) ∧
    (∀ c : ℂ,
      let M := hrmfNuWeinberg (c • hrmfYVecI)
      hrmfRhoS * M = -(M * hrmfRhoS) ∧
      Matrix.det M = 0 ∧
      Matrix.trace M = 0 ∧
      M ^ 3 = (((18 * (2 - Real.sqrt 3) : ℝ) : ℂ) * c ^ 2) • M) := by
  have hSq3R : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hSq3C : ((Real.sqrt 3 : ℝ) : ℂ) ^ 2 = 3 := by
    exact_mod_cast hSq3R
  have hW3 : omegaC ^ 3 = 1 := omegaC_cube
  have hW2Eq : omegaC2 = -1 - omegaC := omegaC2_eq
  have hQuad : omegaC ^ 2 + omegaC + 1 = 0 := by
    rw [omegaC_sq]
    linear_combination omegaC_sum
  have hS2 : hrmfRhoS * hrmfRhoS = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hrmfRhoS, Matrix.mul_apply, Fin.sum_univ_three] <;> norm_num
  have hT3 : hrmfRhoT ^ 3 = 1 := by
    rw [pow_succ, pow_two]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hrmfRhoT, Matrix.mul_apply, Matrix.diagonal_apply]
    · linear_combination hW3
    · rw [← omegaC_sq]
      linear_combination (omegaC ^ 3 + 1) * hW3
  have hSTMat : hrmfRhoS * hrmfRhoT =
      !![-(1 : ℂ) / 3, (2 : ℂ) / 3 * omegaC, (2 : ℂ) / 3 * omegaC2;
         (2 : ℂ) / 3, -(1 : ℂ) / 3 * omegaC, (2 : ℂ) / 3 * omegaC2;
         (2 : ℂ) / 3, (2 : ℂ) / 3 * omegaC, -(1 : ℂ) / 3 * omegaC2] := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hrmfRhoS, hrmfRhoT, Matrix.mul_apply, Matrix.diagonal_apply]
  have hST3 : (hrmfRhoS * hrmfRhoT) ^ 3 = 1 := by
    have hTInv : Matrix.diagonal (![(1 : ℂ), omegaC2, omegaC]) * hrmfRhoT = 1 := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [hrmfRhoT, Matrix.mul_apply, Matrix.diagonal_apply, hW2Eq]
      · linear_combination -hQuad
      · linear_combination -hQuad
    have hSq : (hrmfRhoS * hrmfRhoT) * (hrmfRhoS * hrmfRhoT) =
        Matrix.diagonal (![(1 : ℂ), omegaC2, omegaC]) * hrmfRhoS := by
      rw [hSTMat]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [hrmfRhoS, Matrix.mul_apply, Matrix.diagonal_apply, Fin.sum_univ_three, hW2Eq]
      · ring
      · linear_combination -(2 / 3 : ℂ) * hQuad
      · linear_combination -(2 / 3 : ℂ) * hQuad
      · ring
      · linear_combination -(1 / 3 : ℂ) * hQuad
      · ring
      · ring
      · ring
      · linear_combination -(1 / 3 : ℂ) * hQuad
    calc (hrmfRhoS * hrmfRhoT) ^ 3
        = ((hrmfRhoS * hrmfRhoT) * (hrmfRhoS * hrmfRhoT)) * (hrmfRhoS * hrmfRhoT) := by
          rw [pow_succ, pow_two]
      _ = (Matrix.diagonal (![(1 : ℂ), omegaC2, omegaC]) * hrmfRhoS) * (hrmfRhoS * hrmfRhoT) := by
          rw [hSq]
      _ = Matrix.diagonal (![(1 : ℂ), omegaC2, omegaC]) * (hrmfRhoS * hrmfRhoS) * hrmfRhoT := by
          simp only [mul_assoc]
      _ = 1 := by rw [hS2, mul_one, hTInv]
  have hSumZero : hrmfYVecI 0 + hrmfYVecI 1 + hrmfYVecI 2 = 0 := by
    simp [hrmfYVecI]
    ring
  have hEigI : hrmfRhoS *ᵥ hrmfYVecI = -hrmfYVecI := by
    ext i
    fin_cases i <;>
      simp [hrmfRhoS, hrmfYVecI, Matrix.mulVec, dotProduct, Fin.sum_univ_three] <;> ring
  have hAlgI : hrmfYVecI 1 ^ 2 + 2 * hrmfYVecI 0 * hrmfYVecI 2 = 0 := by
    simp [hrmfYVecI]
    linear_combination hSq3C
  have hW6Zero :
      hrmfYVecI 0 ^ 3 + hrmfYVecI 1 ^ 3 + hrmfYVecI 2 ^ 3 -
        3 * hrmfYVecI 0 * hrmfYVecI 1 * hrmfYVecI 2 = 0 := by
    have hFac :
        hrmfYVecI 0 ^ 3 + hrmfYVecI 1 ^ 3 + hrmfYVecI 2 ^ 3 -
          3 * hrmfYVecI 0 * hrmfYVecI 1 * hrmfYVecI 2 =
        (hrmfYVecI 0 + hrmfYVecI 1 + hrmfYVecI 2) *
          (hrmfYVecI 0 ^ 2 + hrmfYVecI 1 ^ 2 + hrmfYVecI 2 ^ 2 -
            hrmfYVecI 0 * hrmfYVecI 1 - hrmfYVecI 1 * hrmfYVecI 2 - hrmfYVecI 2 * hrmfYVecI 0) := by
      ring
    rw [hFac, hSumZero, zero_mul]
  have hW4Sum :
      (hrmfYVecI 0 ^ 2 + 2 * hrmfYVecI 1 * hrmfYVecI 2) +
        (hrmfYVecI 2 ^ 2 + 2 * hrmfYVecI 0 * hrmfYVecI 1) = 0 := by
    simp [hrmfYVecI]
    linear_combination -hSq3C
  refine ⟨⟨hS2, hT3, hST3, hEigI, hSumZero, hAlgI, hW6Zero, hW4Sum⟩, ?_, ?_⟩
  · intro a c
    constructor
    · ext i
      fin_cases i <;>
        simp [hrmfCircYukawa, hrmfOnesVec, hrmfYVecI, Matrix.mulVec, dotProduct,
          Fin.sum_univ_three, Pi.smul_apply, smul_eq_mul] <;> ring
    · rw [Matrix.det_fin_three]
      simp [hrmfCircYukawa, hrmfYVecI, Pi.smul_apply, smul_eq_mul]
      ring
  · intro c
    dsimp only
    set M := hrmfNuWeinberg (c • hrmfYVecI)
    have hAnti : hrmfRhoS * M = -(M * hrmfRhoS) := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [M, hrmfRhoS, hrmfNuWeinberg, hrmfYVecI, Matrix.mul_apply,
          Fin.sum_univ_three, Pi.smul_apply, smul_eq_mul] <;> ring
    have hDet : Matrix.det M = 0 := by
      rw [Matrix.det_fin_three]
      simp [M, hrmfNuWeinberg, hrmfYVecI, Pi.smul_apply, smul_eq_mul]
      ring
    have hTr : Matrix.trace M = 0 := by
      simp [M, hrmfNuWeinberg, hrmfYVecI, Matrix.trace, Matrix.diag,
        Fin.sum_univ_three, Pi.smul_apply, smul_eq_mul]
      ring
    have hCube : M ^ 3 = (((18 * (2 - Real.sqrt 3) : ℝ) : ℂ) * c ^ 2) • M := by
      have hM2 : M ^ 3 = M * (M * M) := by rw [pow_succ, pow_two, mul_assoc]
      rw [hM2]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [M, hrmfNuWeinberg, hrmfYVecI, Matrix.mul_apply, Fin.sum_univ_three,
          Pi.smul_apply, smul_eq_mul]
      · linear_combination (12 * c ^ 3) * hSq3C
      · linear_combination ((12 - 6 * ((Real.sqrt 3 : ℝ) : ℂ)) * c ^ 3) * hSq3C
      · linear_combination ((-6 + 6 * ((Real.sqrt 3 : ℝ) : ℂ)) * c ^ 3) * hSq3C
      · linear_combination ((12 - 6 * ((Real.sqrt 3 : ℝ) : ℂ)) * c ^ 3) * hSq3C
      · linear_combination ((12 - 12 * ((Real.sqrt 3 : ℝ) : ℂ)) * c ^ 3) * hSq3C
      · linear_combination (-6 * c ^ 3) * hSq3C
      · linear_combination ((-6 + 6 * ((Real.sqrt 3 : ℝ) : ℂ)) * c ^ 3) * hSq3C
      · linear_combination (-6 * c ^ 3) * hSq3C
      · linear_combination ((-24 + 12 * ((Real.sqrt 3 : ℝ) : ℂ)) * c ^ 3) * hSq3C
    exact ⟨hAnti, hDet, hTr, hCube⟩

/-! ## Section 5: Eisenstein `τ = ω` `ℤ_3^{ST}` Commutation, `(1, 1, 2)` Degeneracy, DOF & Kähler Ambiguity -/

/-- Headline Theorem 5 (Exact `τ = ω` `ℤ_3^{ST}` Commutation, Degeneracy, DOF & Kähler Ambiguity):
    1. Exact `ST`-invariance of BOTH `H_f(ω) = M_f(ω)ᴴ M_f(ω)` and `H_ν(ω) = M_ν(ω)ᴴ M_ν(ω)`:
       for EVERY real diagonal Yukawa triple `a : Fin 3 → ℝ` and scalar `c : ℂ`,
       `ρ_{ST}ᴴ H_f(ω) ρ_{ST} = H_f(ω)` AND `ρ_{ST}ᵀ M_ν(ω) ρ_{ST} = ω² • M_ν(ω)`
       implying `ρ_{ST}ᴴ H_ν(ω) ρ_{ST} = H_ν(ω)`.
    2. Exact Simultaneous Commutation (Zero CKM / Block-Diagonal PMNS):
       `[H_f(a, ω), H_ν(ω)] = 0` AND `[H_f(a, ω), H_f(b, ω)] = 0` for ALL `(a, b : Fin 3 → ℝ)`.
    3. Exact `(9/4, 9/4, 9)` Neutrino Mass-Squared Degeneracy at `τ = ω` (`c = 1`):
       `(H_ν - (9/4) • 1) * (H_ν - 9 • 1) = 0`, `trace H_ν = 27 / 2`, `det H_ν = 729 / 16`
       (forcing `m_1 = m_2 = (1/2) m_3`, `Δm²_21 = 0`!).
    4. Exact Reactor-Angle Orthogonality: any eigenvector `u` of `ρ_{ST}` with eigenvalue `1` or `ω`
       is strictly orthogonal to the `ω²`-eigenvector `hrmfYVecOmega` (`dotProduct (star Y(ω)) u = 0`).
    5. Exact `N_dof = N_obs - N_params` Identifiability and Chen-Ramos-Ratz Kähler Shift:
       `N_obs - N_params > 0 ↔ N_params < N_obs` (`N_params ≥ N_obs → N_obs - N_params ≤ 0`), and
       diagonal Kähler metric renormalization `diag(z_1, z_2)` with `z_1 ≠ z_2 > 0` strictly alters
       physical mass-squared ratios `(m_1^2 / z_1) / (m_2^2 / z_2) ≠ m_1^2 / m_2^2`. -/
theorem thm_hrmf_a4_fixed_point_tau_omega_and_dof_identifiability :
    (∀ (a : Fin 3 → ℝ) (c : ℂ),
      let ST := hrmfRhoS * hrmfRhoT
      let Hf := (hrmfCircYukawa a (c • hrmfYVecOmega))ᴴ * hrmfCircYukawa a (c • hrmfYVecOmega)
      let Mnu := hrmfNuWeinberg (c • hrmfYVecOmega)
      let Hnu := Mnuᴴ * Mnu
      STᴴ * Hf * ST = Hf ∧
      STᵀ * Mnu * ST = omegaC2 • Mnu ∧
      STᴴ * Hnu * ST = Hnu ∧
      Hf * Hnu = Hnu * Hf) ∧
    (∀ (a b : Fin 3 → ℝ) (c1 c2 : ℂ),
      let Ha := (hrmfCircYukawa a (c1 • hrmfYVecOmega))ᴴ * hrmfCircYukawa a (c1 • hrmfYVecOmega)
      let Hb := (hrmfCircYukawa b (c2 • hrmfYVecOmega))ᴴ * hrmfCircYukawa b (c2 • hrmfYVecOmega)
      Ha * Hb = Hb * Ha) ∧
    (let H0 := (hrmfNuWeinberg hrmfYVecOmega)ᴴ * hrmfNuWeinberg hrmfYVecOmega
      ((H0 - ((9 / 4 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ))) *
        (H0 - ((9 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ))) = 0 ∧
      Matrix.trace H0 = 27 / 2 ∧
      Matrix.det H0 = 729 / 16)) ∧
    (∀ u : Fin 3 → ℂ,
      ((hrmfRhoS * hrmfRhoT) *ᵥ u = u ∨ (hrmfRhoS * hrmfRhoT) *ᵥ u = omegaC • u) →
      dotProduct (star hrmfYVecOmega) u = 0) ∧
    ((∀ nParams nObs : ℤ,
        (0 < nObs - nParams ↔ nParams < nObs) ∧
        (nObs ≤ nParams → nObs - nParams ≤ 0)) ∧
      (∀ m1 m2 z1 z2 : ℝ, 0 < m1 → 0 < m2 → 0 < z1 → 0 < z2 → z1 ≠ z2 →
        (m1 ^ 2 / z1) / (m2 ^ 2 / z2) ≠ m1 ^ 2 / m2 ^ 2)) := by
  have hW2Eq : omegaC2 = -1 - omegaC := omegaC2_eq
  have hQuad : omegaC ^ 2 + omegaC + 1 = 0 := by
    rw [omegaC_sq]
    linear_combination omegaC_sum
  have hStarW : star omegaC = omegaC2 := star_omegaC
  have hStarW2 : star omegaC2 = omegaC := by
    rw [← star_omegaC, star_star]
  have hSTMat : hrmfRhoS * hrmfRhoT =
      !![-(1 : ℂ) / 3, (2 : ℂ) / 3 * omegaC, (2 : ℂ) / 3 * omegaC2;
         (2 : ℂ) / 3, -(1 : ℂ) / 3 * omegaC, (2 : ℂ) / 3 * omegaC2;
         (2 : ℂ) / 3, (2 : ℂ) / 3 * omegaC, -(1 : ℂ) / 3 * omegaC2] := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hrmfRhoS, hrmfRhoT, Matrix.mul_apply, Matrix.diagonal_apply]
  have hSTDagMat : (hrmfRhoS * hrmfRhoT)ᴴ =
      !![-(1 : ℂ) / 3, (2 : ℂ) / 3, (2 : ℂ) / 3;
         (2 : ℂ) / 3 * omegaC2, -(1 : ℂ) / 3 * omegaC2, (2 : ℂ) / 3 * omegaC2;
         (2 : ℂ) / 3 * omegaC, (2 : ℂ) / 3 * omegaC, -(1 : ℂ) / 3 * omegaC] := by
    rw [hSTMat]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.conjTranspose_apply, hStarW, hStarW2] <;> ring
  have hSTUnit : (hrmfRhoS * hrmfRhoT)ᴴ * (hrmfRhoS * hrmfRhoT) = 1 := by
    rw [hSTDagMat, hSTMat]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_three, hW2Eq]
    · norm_num
    · norm_num
    · norm_num
    · ring
    · linear_combination -hQuad
    · ring
    · ring
    · ring
    · linear_combination -hQuad
  have hSTUnitR : (hrmfRhoS * hrmfRhoT) * (hrmfRhoS * hrmfRhoT)ᴴ = 1 := by
    rw [hSTMat, hSTDagMat]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_three, hW2Eq]
    · linear_combination -(8 / 9 : ℂ) * hQuad
    · linear_combination -(2 / 9 : ℂ) * hQuad
    · linear_combination -(2 / 9 : ℂ) * hQuad
    · linear_combination -(2 / 9 : ℂ) * hQuad
    · linear_combination -(8 / 9 : ℂ) * hQuad
    · linear_combination -(2 / 9 : ℂ) * hQuad
    · linear_combination -(2 / 9 : ℂ) * hQuad
    · linear_combination -(2 / 9 : ℂ) * hQuad
    · linear_combination -(8 / 9 : ℂ) * hQuad
  -- Explicit formula for H0 = M_nu(Y_omega)^dag * M_nu(Y_omega)
  have hH0Mat : (hrmfNuWeinberg hrmfYVecOmega)ᴴ * hrmfNuWeinberg hrmfYVecOmega =
      !![(21 : ℂ) / 4, 3 * omegaC2, -(3 : ℂ) / 2 * omegaC;
         3 * omegaC, (21 : ℂ) / 4, -(3 : ℂ) / 2 * omegaC2;
         -(3 : ℂ) / 2 * omegaC2, -(3 : ℂ) / 2 * omegaC, 3] := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hrmfNuWeinberg, hrmfYVecOmega, Matrix.mul_apply, Matrix.conjTranspose_apply,
        Fin.sum_univ_three, hStarW, hStarW2, hW2Eq]
    · linear_combination -(5 / 4 : ℂ) * hQuad
    · linear_combination -(1 / 2 : ℂ) * hQuad
    · linear_combination (1 / 2 : ℂ) * hQuad
    · linear_combination -(1 / 2 : ℂ) * hQuad
    · linear_combination -(17 / 4 : ℂ) * hQuad
    · linear_combination (1 / 2 : ℂ) * hQuad
    · linear_combination (1 / 2 : ℂ) * hQuad
    · linear_combination (1 / 2 : ℂ) * hQuad
    · linear_combination -hQuad
  -- Explicit ST-covariance of C(Y_omega) * ST = diag(omega, omega^2, 1) * C(Y_omega)
  have hCircST : ∀ (a : Fin 3 → ℝ) (c : ℂ),
      hrmfCircYukawa a (c • hrmfYVecOmega) * (hrmfRhoS * hrmfRhoT) =
        Matrix.diagonal (![omegaC, omegaC2, (1 : ℂ)]) * hrmfCircYukawa a (c • hrmfYVecOmega) := by
    intro a c
    rw [hSTMat]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hrmfCircYukawa, hrmfYVecOmega, Matrix.mul_apply, Matrix.diagonal_apply,
        Fin.sum_univ_three, Pi.smul_apply, smul_eq_mul, hW2Eq]
    · linear_combination -(1 / 3 : ℂ) * (a 0 : ℂ) * c * hQuad
    · linear_combination -(1 / 3 : ℂ) * (a 0 : ℂ) * c * hQuad
    · linear_combination -(1 / 3 : ℂ) * (a 0 : ℂ) * c * hQuad
    · linear_combination (2 / 3 : ℂ) * (a 1 : ℂ) * c * hQuad
    · linear_combination -(1 / 3 : ℂ) * (a 1 : ℂ) * c * hQuad
    · linear_combination (2 / 3 : ℂ) * (a 1 : ℂ) * c * hQuad
    · linear_combination (2 / 3 : ℂ) * (a 2 : ℂ) * c * hQuad
    · linear_combination (2 / 3 : ℂ) * (a 2 : ℂ) * c * hQuad
    · linear_combination (2 / 3 : ℂ) * (a 2 : ℂ) * c * hQuad
  have hDiagDagDiag :
      (Matrix.diagonal (![omegaC, omegaC2, (1 : ℂ)]))ᴴ *
        Matrix.diagonal (![omegaC, omegaC2, (1 : ℂ)]) = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.diagonal_apply,
        hStarW, hStarW2, hW2Eq]
    · linear_combination -hQuad
    · linear_combination -hQuad
  -- Explicit formula for H_f = M_f(a, c • Y_omega)^dag * M_f(a, c • Y_omega)
  have hHfInv : ∀ (a : Fin 3 → ℝ) (c : ℂ),
      (hrmfRhoS * hrmfRhoT)ᴴ *
          ((hrmfCircYukawa a (c • hrmfYVecOmega))ᴴ * hrmfCircYukawa a (c • hrmfYVecOmega)) *
          (hrmfRhoS * hrmfRhoT) =
        (hrmfCircYukawa a (c • hrmfYVecOmega))ᴴ * hrmfCircYukawa a (c • hrmfYVecOmega) := by
    intro a c
    set M := hrmfCircYukawa a (c • hrmfYVecOmega)
    set D := Matrix.diagonal (![omegaC, omegaC2, (1 : ℂ)])
    have hEq := hCircST a c
    calc (hrmfRhoS * hrmfRhoT)ᴴ * (Mᴴ * M) * (hrmfRhoS * hrmfRhoT)
        = (M * (hrmfRhoS * hrmfRhoT))ᴴ * (M * (hrmfRhoS * hrmfRhoT)) := by
          simp only [Matrix.conjTranspose_mul, Matrix.mul_assoc]
      _ = (D * M)ᴴ * (D * M) := by rw [hEq]
      _ = Mᴴ * (Dᴴ * D) * M := by simp only [Matrix.conjTranspose_mul, Matrix.mul_assoc]
      _ = Mᴴ * M := by rw [hDiagDagDiag, Matrix.mul_one]
  -- Verify ST^T * M_nu(c • Y_omega) * ST = omega^2 • M_nu(c • Y_omega)
  have hNuST : ∀ c : ℂ,
      (hrmfRhoS * hrmfRhoT)ᵀ * hrmfNuWeinberg (c • hrmfYVecOmega) * (hrmfRhoS * hrmfRhoT) =
        omegaC2 • hrmfNuWeinberg (c • hrmfYVecOmega) := by
    intro c
    rw [hSTMat]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hrmfNuWeinberg, hrmfYVecOmega, Matrix.mul_apply, Matrix.transpose_apply,
        Fin.sum_univ_three, Pi.smul_apply, smul_eq_mul, hW2Eq]
    · linear_combination -(4 / 3 : ℂ) * c * hQuad
    · linear_combination -(1 / 6 : ℂ) * c * hQuad
    · linear_combination -(1 / 3 : ℂ) * c * hQuad
    · linear_combination -(1 / 6 : ℂ) * c * hQuad
    · linear_combination (2 / 3 : ℂ) * c * hQuad
    · linear_combination (2 / 3 : ℂ) * c * hQuad
    · linear_combination -(1 / 3 : ℂ) * c * hQuad
    · linear_combination (2 / 3 : ℂ) * c * hQuad
    · linear_combination (1 / 6 : ℂ) * c * hQuad
  have hHnuInv : ∀ c : ℂ,
      (hrmfRhoS * hrmfRhoT)ᴴ *
          ((hrmfNuWeinberg (c • hrmfYVecOmega))ᴴ * hrmfNuWeinberg (c • hrmfYVecOmega)) *
          (hrmfRhoS * hrmfRhoT) =
        (hrmfNuWeinberg (c • hrmfYVecOmega))ᴴ * hrmfNuWeinberg (c • hrmfYVecOmega) := by
    intro c
    set ST := hrmfRhoS * hrmfRhoT
    set M := hrmfNuWeinberg (c • hrmfYVecOmega)
    -- From ST^T * M * ST = omega^2 • M, take conjTranspose on left using ST^* = (ST^T)^dag
    have hM := hNuST c
    have hSTSymUnit : (STᵀ)ᴴ * STᵀ = 1 := by
      have h1 : (STᵀ)ᴴ * STᵀ = (ST * STᴴ)ᵀ := by
        rw [Matrix.transpose_mul, Matrix.conjTranspose_transpose]
        rfl
      rw [h1, hSTUnitR, Matrix.transpose_one]
    have hStarW2Mul : star omegaC2 * omegaC2 = 1 := by
      rw [hStarW2, hW2Eq]
      linear_combination -hQuad
    calc STᴴ * (Mᴴ * M) * ST
        = STᴴ * (Mᴴ * ((STᵀ)ᴴ * STᵀ) * M) * ST := by rw [hSTSymUnit, Matrix.mul_one]
      _ = (STᵀ * M * ST)ᴴ * (STᵀ * M * ST) := by
          simp only [Matrix.conjTranspose_mul, Matrix.mul_assoc]
      _ = (omegaC2 • M)ᴴ * (omegaC2 • M) := by rw [hM]
      _ = (star omegaC2 * omegaC2) • (Mᴴ * M) := by
          simp only [Matrix.conjTranspose_smul, Matrix.smul_mul, Matrix.mul_smul, smul_smul]
      _ = Mᴴ * M := by rw [hStarW2Mul, one_smul]
  -- Explicit scaling extraction: M_f(a, c • y) = c • M_f(a, y) and M_nu(c • y) = c • M_nu(y)
  have hCircSmul : ∀ (a : Fin 3 → ℝ) (c : ℂ) (y : Fin 3 → ℂ),
      hrmfCircYukawa a (c • y) = c • hrmfCircYukawa a y := by
    intro a c y
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hrmfCircYukawa, Pi.smul_apply, smul_eq_mul] <;> ring
  have hNuSmul : ∀ (c : ℂ) (y : Fin 3 → ℂ),
      hrmfNuWeinberg (c • y) = c • hrmfNuWeinberg y := by
    intro c y
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hrmfNuWeinberg, Pi.smul_apply, smul_eq_mul] <;> ring
  -- Explicit orthogonal row factorization of C(Y_omega) giving simultaneous diagonalization of H_f(a) and H_f(b)
  have hCircRowOrth :
      hrmfCircYukawa (fun _ => 1) hrmfYVecOmega * (hrmfCircYukawa (fun _ => 1) hrmfYVecOmega)ᴴ =
        (9 / 4 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ) := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hrmfCircYukawa, hrmfYVecOmega, Matrix.mul_apply, Matrix.conjTranspose_apply,
        Fin.sum_univ_three, hStarW, hStarW2, hW2Eq]
    · linear_combination -(5 / 4 : ℂ) * hQuad
    · linear_combination -(1 / 2 : ℂ) * hQuad
    · linear_combination -(1 / 2 : ℂ) * hQuad
    · linear_combination -(1 / 2 : ℂ) * hQuad
    · linear_combination -(5 / 4 : ℂ) * hQuad
    · linear_combination -(1 / 2 : ℂ) * hQuad
    · linear_combination -(1 / 2 : ℂ) * hQuad
    · linear_combination -(1 / 2 : ℂ) * hQuad
    · linear_combination -(5 / 4 : ℂ) * hQuad
  have hCircFactor : ∀ (a : Fin 3 → ℝ),
      hrmfCircYukawa a hrmfYVecOmega =
        Matrix.diagonal (fun i : Fin 3 => (a i : ℂ)) * hrmfCircYukawa (fun _ => 1) hrmfYVecOmega := by
    intro a
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hrmfCircYukawa, Matrix.mul_apply, Matrix.diagonal_apply]
  have hCircCommCirc : ∀ (a b : Fin 3 → ℝ),
      ((hrmfCircYukawa a hrmfYVecOmega)ᴴ * hrmfCircYukawa a hrmfYVecOmega) *
          ((hrmfCircYukawa b hrmfYVecOmega)ᴴ * hrmfCircYukawa b hrmfYVecOmega) =
        ((hrmfCircYukawa b hrmfYVecOmega)ᴴ * hrmfCircYukawa b hrmfYVecOmega) *
          ((hrmfCircYukawa a hrmfYVecOmega)ᴴ * hrmfCircYukawa a hrmfYVecOmega) := by
    intro a b
    set C := hrmfCircYukawa (fun _ => 1) hrmfYVecOmega
    set Da := Matrix.diagonal (fun i : Fin 3 => (a i : ℂ))
    set Db := Matrix.diagonal (fun i : Fin 3 => (b i : ℂ))
    have hDa : hrmfCircYukawa a hrmfYVecOmega = Da * C := hCircFactor a
    have hDb : hrmfCircYukawa b hrmfYVecOmega = Db * C := hCircFactor b
    have hDaDb : (Daᴴ * Da) * (Dbᴴ * Db) = (Dbᴴ * Db) * (Daᴴ * Da) := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [Da, Db, Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.diagonal_apply] <;> ring
    rw [hDa, hDb]
    calc ((Da * C)ᴴ * (Da * C)) * ((Db * C)ᴴ * (Db * C))
        = Cᴴ * (Daᴴ * Da) * (C * Cᴴ) * (Dbᴴ * Db) * C := by
          simp only [Matrix.conjTranspose_mul, Matrix.mul_assoc]
      _ = Cᴴ * (Daᴴ * Da) * ((9 / 4 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) * (Dbᴴ * Db) * C := by
          rw [hCircRowOrth]
      _ = (9 / 4 : ℂ) • (Cᴴ * ((Daᴴ * Da) * (Dbᴴ * Db)) * C) := by
          simp only [Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one, Matrix.mul_assoc]
      _ = (9 / 4 : ℂ) • (Cᴴ * ((Dbᴴ * Db) * (Daᴴ * Da)) * C) := by rw [hDaDb]
      _ = Cᴴ * (Dbᴴ * Db) * ((9 / 4 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) * (Daᴴ * Da) * C := by
          simp only [Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one, Matrix.mul_assoc]
      _ = Cᴴ * (Dbᴴ * Db) * (C * Cᴴ) * (Daᴴ * Da) * C := by rw [hCircRowOrth]
      _ = ((Db * C)ᴴ * (Db * C)) * ((Da * C)ᴴ * (Da * C)) := by
          simp only [Matrix.conjTranspose_mul, Matrix.mul_assoc]
  have hH0DiagInC :
      hrmfCircYukawa (fun _ => 1) hrmfYVecOmega *
          ((hrmfNuWeinberg hrmfYVecOmega)ᴴ * hrmfNuWeinberg hrmfYVecOmega) *
          (hrmfCircYukawa (fun _ => 1) hrmfYVecOmega)ᴴ =
        Matrix.diagonal (![(81 / 16 : ℂ), (81 / 16 : ℂ), (81 / 4 : ℂ)]) := by
    rw [hH0Mat]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hrmfCircYukawa, hrmfYVecOmega, Matrix.mul_apply, Matrix.conjTranspose_apply,
        Matrix.diagonal_apply, Fin.sum_univ_three, hStarW, hStarW2, hW2Eq]
    · linear_combination -(45 / 16 : ℂ) * hQuad
    · linear_combination -(45 / 16 : ℂ) * hQuad
    · linear_combination (45 / 8 : ℂ) * hQuad
    · linear_combination -(45 / 16 : ℂ) * hQuad
    · linear_combination -(45 / 16 : ℂ) * hQuad
    · linear_combination (45 / 8 : ℂ) * hQuad
    · linear_combination (45 / 8 : ℂ) * hQuad
    · linear_combination (45 / 8 : ℂ) * hQuad
    · linear_combination -(45 / 4 : ℂ) * hQuad
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro a c
    dsimp only
    have hComm1 :
        ((hrmfCircYukawa a (c • hrmfYVecOmega))ᴴ * hrmfCircYukawa a (c • hrmfYVecOmega)) *
            ((hrmfNuWeinberg (c • hrmfYVecOmega))ᴴ * hrmfNuWeinberg (c • hrmfYVecOmega)) =
          ((hrmfNuWeinberg (c • hrmfYVecOmega))ᴴ * hrmfNuWeinberg (c • hrmfYVecOmega)) *
            ((hrmfCircYukawa a (c • hrmfYVecOmega))ᴴ * hrmfCircYukawa a (c • hrmfYVecOmega)) := by
      rw [hCircSmul, hNuSmul]
      simp only [Matrix.conjTranspose_smul, Matrix.smul_mul, Matrix.mul_smul, smul_smul]
      congr 1
      -- Use C * C^dag = (9/4) I and C * H0 * C^dag = diag(81/16, 81/16, 81/4)!
      set C := hrmfCircYukawa (fun _ => 1) hrmfYVecOmega
      set Da := Matrix.diagonal (fun i : Fin 3 => (a i : ℂ))
      set H0 := (hrmfNuWeinberg hrmfYVecOmega)ᴴ * hrmfNuWeinberg hrmfYVecOmega
      set D0 := Matrix.diagonal (![(81 / 16 : ℂ), (81 / 16 : ℂ), (81 / 4 : ℂ)])
      have hCInv : Cᴴ * C = (9 / 4 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ) := by
        ext i j
        fin_cases i <;> fin_cases j <;>
          simp [C, hrmfCircYukawa, hrmfYVecOmega, Matrix.mul_apply, Matrix.conjTranspose_apply,
            Fin.sum_univ_three, hStarW, hStarW2, hW2Eq]
        · linear_combination -(5 / 4 : ℂ) * hQuad
        · linear_combination -(1 / 2 : ℂ) * hQuad
        · linear_combination -(1 / 2 : ℂ) * hQuad
        · linear_combination -(1 / 2 : ℂ) * hQuad
        · linear_combination -(5 / 4 : ℂ) * hQuad
        · linear_combination -(1 / 2 : ℂ) * hQuad
        · linear_combination -(1 / 2 : ℂ) * hQuad
        · linear_combination -(1 / 2 : ℂ) * hQuad
        · linear_combination -(5 / 4 : ℂ) * hQuad
      have hH0FromD0 : ((9 / 4 : ℂ) * (9 / 4 : ℂ)) • H0 = Cᴴ * D0 * C := by
        calc ((9 / 4 : ℂ) * (9 / 4 : ℂ)) • H0
            = ((9 / 4 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) * H0 *
                ((9 / 4 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) := by
              simp only [Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one, smul_smul]
          _ = (Cᴴ * C) * H0 * (Cᴴ * C) := by rw [hCInv]
          _ = Cᴴ * (C * H0 * Cᴴ) * C := by simp only [Matrix.mul_assoc]
          _ = Cᴴ * D0 * C := by rw [hH0DiagInC]
      have hDaD0 : (Daᴴ * Da) * D0 = D0 * (Daᴴ * Da) := by
        ext i j
        fin_cases i <;> fin_cases j <;>
          simp [Da, D0, Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.diagonal_apply] <;> ring
      have hScaleNe : ((9 / 4 : ℂ) * (9 / 4 : ℂ)) ≠ 0 := by norm_num
      have hScaledEq :
          ((9 / 4 : ℂ) * (9 / 4 : ℂ)) • (((Da * C)ᴴ * (Da * C)) * H0) =
            ((9 / 4 : ℂ) * (9 / 4 : ℂ)) • (H0 * ((Da * C)ᴴ * (Da * C))) := by
        calc ((9 / 4 : ℂ) * (9 / 4 : ℂ)) • (((Da * C)ᴴ * (Da * C)) * H0)
            = ((Da * C)ᴴ * (Da * C)) * (((9 / 4 : ℂ) * (9 / 4 : ℂ)) • H0) := by
              rw [Matrix.mul_smul]
          _ = Cᴴ * (Daᴴ * Da) * (C * Cᴴ) * D0 * C := by
              rw [hH0FromD0]; simp only [Matrix.conjTranspose_mul, Matrix.mul_assoc]
          _ = (9 / 4 : ℂ) • (Cᴴ * ((Daᴴ * Da) * D0) * C) := by
              rw [hCircRowOrth]
              simp only [Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one, Matrix.mul_assoc]
          _ = (9 / 4 : ℂ) • (Cᴴ * (D0 * (Daᴴ * Da)) * C) := by rw [hDaD0]
          _ = Cᴴ * D0 * (C * Cᴴ) * (Daᴴ * Da) * C := by
              rw [hCircRowOrth]
              simp only [Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one, Matrix.mul_assoc]
          _ = (((9 / 4 : ℂ) * (9 / 4 : ℂ)) • H0) * ((Da * C)ᴴ * (Da * C)) := by
              rw [hH0FromD0]; simp only [Matrix.conjTranspose_mul, Matrix.mul_assoc]
          _ = ((9 / 4 : ℂ) * (9 / 4 : ℂ)) • (H0 * ((Da * C)ᴴ * (Da * C))) := by
              rw [Matrix.smul_mul]
      rw [hCircFactor a]
      exact smul_right_injective _ hScaleNe hScaledEq
    exact ⟨hHfInv a c, hNuST c, hHnuInv c, hComm1⟩
  · intro a b c1 c2
    dsimp only
    rw [hCircSmul a c1, hCircSmul b c2]
    simp only [Matrix.conjTranspose_smul, Matrix.smul_mul, Matrix.mul_smul, smul_smul]
    rw [show star c1 * c1 * (star c2 * c2) = star c2 * c2 * (star c1 * c1) by ring,
      hCircCommCirc a b]
  · dsimp only
    rw [hH0Mat]
    refine ⟨?_, ?_, ?_⟩
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [Matrix.mul_apply, Matrix.sub_apply, Matrix.smul_apply, Matrix.one_apply,
          Fin.sum_univ_three, hW2Eq]
      · linear_combination -(45 / 4 : ℂ) * hQuad
      · linear_combination (9 / 4 : ℂ) * hQuad
      · linear_combination -(9 / 4 : ℂ) * hQuad
      · linear_combination (9 / 4 : ℂ) * hQuad
      · linear_combination -(45 / 4 : ℂ) * hQuad
      · linear_combination -(9 / 4 : ℂ) * hQuad
      · linear_combination -(9 / 4 : ℂ) * hQuad
      · linear_combination -(9 / 4 : ℂ) * hQuad
      · linear_combination -(9 / 2 : ℂ) * hQuad
    · simp [Matrix.trace, Matrix.diag, Fin.sum_univ_three]
      norm_num
    · rw [Matrix.det_fin_three]
      simp [hW2Eq]
      linear_combination -(27 / 2 : ℂ) * (4 + omegaC) * hQuad
  · intro u hu
    have hEigOm : (hrmfRhoS * hrmfRhoT) *ᵥ hrmfYVecOmega = omegaC2 • hrmfYVecOmega := by
      rw [hSTMat]
      ext i
      fin_cases i <;>
        simp [hrmfYVecOmega, Matrix.mulVec, dotProduct, Pi.smul_apply, smul_eq_mul,
          Fin.sum_univ_three, hW2Eq]
      · linear_combination (1 / 3 : ℂ) * hQuad
      · linear_combination (1 / 3 : ℂ) * hQuad
      · linear_combination (4 / 3 : ℂ) * hQuad
    have hLeft : (hrmfRhoS * hrmfRhoT)ᴴ *ᵥ hrmfYVecOmega = omegaC • hrmfYVecOmega := by
      calc (hrmfRhoS * hrmfRhoT)ᴴ *ᵥ hrmfYVecOmega
          = (hrmfRhoS * hrmfRhoT)ᴴ *ᵥ (omegaC • (omegaC2 • hrmfYVecOmega)) := by
            rw [smul_smul]
            have h1 : omegaC * omegaC2 = 1 := by rw [hW2Eq]; linear_combination -hQuad
            rw [h1, one_smul]
        _ = omegaC • ((hrmfRhoS * hrmfRhoT)ᴴ *ᵥ ((hrmfRhoS * hrmfRhoT) *ᵥ hrmfYVecOmega)) := by
            rw [← hEigOm, Matrix.mulVec_smul]
        _ = omegaC • (((hrmfRhoS * hrmfRhoT)ᴴ * (hrmfRhoS * hrmfRhoT)) *ᵥ hrmfYVecOmega) := by
            rw [Matrix.mulVec_mulVec]
        _ = omegaC • hrmfYVecOmega := by rw [hSTUnit, Matrix.one_mulVec]
    have hDirect :
        dotProduct (star hrmfYVecOmega) ((hrmfRhoS * hrmfRhoT) *ᵥ u) =
          omegaC2 * dotProduct (star hrmfYVecOmega) u := by
      have hRow : (hrmfRhoS * hrmfRhoT)ᵀ *ᵥ (star hrmfYVecOmega) =
          omegaC2 • star hrmfYVecOmega := by
        have hStar := congrArg star hLeft
        have hLHS : star ((hrmfRhoS * hrmfRhoT)ᴴ *ᵥ hrmfYVecOmega) =
            (hrmfRhoS * hrmfRhoT)ᵀ *ᵥ star hrmfYVecOmega := by
          ext i
          simp [Matrix.mulVec, dotProduct, Matrix.conjTranspose_apply, Matrix.transpose_apply,
            Fin.sum_univ_three]
        rw [hLHS, star_smul, hStarW] at hStar
        exact hStar
      rw [← Matrix.dotProduct_mulVec, Matrix.vecMul_eq_mulVec_transpose, hRow, smul_dotProduct,
        smul_eq_mul]
    have hOmNe1 : omegaC2 - 1 ≠ 0 := by
      intro h0
      have hIm := congrArg Complex.im h0
      simp [omegaC2] at hIm
      exact (ne_of_gt (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 3))) hIm
    have hOmNeW : omegaC2 - omegaC ≠ 0 := by
      intro h0
      have hIm := congrArg Complex.im h0
      simp [omegaC, omegaC2] at hIm
      linarith [Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 3)]
    rcases hu with hu1 | huW
    · rw [hu1] at hDirect
      have hFac : (omegaC2 - 1) * dotProduct (star hrmfYVecOmega) u = 0 := by
        linear_combination -hDirect
      exact (mul_eq_zero.mp hFac).resolve_left hOmNe1
    · rw [huW, dotProduct_smul, smul_eq_mul] at hDirect
      have hFac : (omegaC2 - omegaC) * dotProduct (star hrmfYVecOmega) u = 0 := by
        linear_combination -hDirect
      exact (mul_eq_zero.mp hFac).resolve_left hOmNeW
  · refine ⟨?_, ?_⟩
    · intro nParams nObs
      exact ⟨by omega, by omega⟩
    · intro m1 m2 z1 z2 hm1 hm2 hz1 hz2 hne hEq
      have hm1Sq : m1 ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos hm1)
      have hm2Sq : m2 ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos hm2)
      have hz1Ne : z1 ≠ 0 := ne_of_gt hz1
      have hz2Ne : z2 ≠ 0 := ne_of_gt hz2
      have hCross : (m1 ^ 2 / z1) * m2 ^ 2 = (m2 ^ 2 / z2) * m1 ^ 2 := by
        have h := congrArg (fun x => x * (m2 ^ 2 / z2) * m2 ^ 2) hEq
        field_simp [hm2Sq, hz1Ne, hz2Ne] at hEq
        field_simp [hz1Ne, hz2Ne]
        nlinarith [hEq]
      field_simp [hz1Ne, hz2Ne] at hCross
      have hDiff : (m1 ^ 2 * m2 ^ 2) * (z2 - z1) = 0 := by linarith
      rcases mul_eq_zero.mp hDiff with hM | hZ
      · exact mul_ne_zero hm1Sq hm2Sq hM
      · exact hne (by linarith)

end HyperbolicRadionAndModularFlavor
end Vibe

end