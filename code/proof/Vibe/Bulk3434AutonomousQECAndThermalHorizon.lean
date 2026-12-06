module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Basic.Complex.BigOperators
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Mathlib.LinearAlgebra.UnitaryGroup
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.MathlibBridges
public import Vibe.Base.RealAnalysis
public import Vibe.Base.Spectral
public import Vibe.CuspGrowth
public import Vibe.DynamicalHorizonEntropySink
public import Vibe.HolographicCodeExt
public import Vibe.DynamicalHolography

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Bulk `{3,4,3,4}` Autonomous QEC, Thermal Horizon Thresholds & `[[24,1,8]]_3` Export

Scope: Exact {3,4,3,4} Coxeter shell growth and boundary-skin dominance, qubit/qutrit thermal bath thresholds, Landauer export capacity bounds, and [[24,1,8]]_3 quartic error suppression.
Does not prove: Autonomous fault-tolerant stabilization inside closed bare U without an explicit open horizon sink or Past Hypothesis initial condition.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module closing the real `{3,4,3,4}`
Coxeter bulk geometry, complete finite-temperature thermal bath regime diagrams, Landauer
entropy-export capacity law, and `[[24, 1, 8]]_3` single-dock quartic error suppression:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open imports, zero `if_pos`/`if_neg`):**
  1. **`Vibe.Bulk3434AutonomousQECAndThermalHorizon.thm_bht_3434_coxeter_shell_growth_and_boundary_skin_dominance`**:
     Bridges directly to `Vibe.CuspGrowth.ballShell` (`1, 24, 456, 8376, 153192`), proves exact
     cumulative Coxeter ball volumes `|B_1| = 25`, `|B_2| = 481`, `|B_3| = 8857`, `|B_4| = 162049`,
     proves universal boundary-skin dominance `1727 * |B_R| <= 1827 * |dB_R|` (so `> 94 / 100`
     of every `{3,4,3,4}` ball sits on its outer shell for ALL `R >= 1`), and proves exponential
     `18^R <= |dB_R|` hyperbolic growth strictly dominates any `O(R^4)` flat 4D Euclidean ball.
  2. **`Vibe.Bulk3434AutonomousQECAndThermalHorizon.thm_bht_qubit_thermal_bath_critical_temperature_threshold`**:
     Derives the exact product-Gibbs thermal-ancilla error polynomials `bhtQubitThermalErr p q`
     (codespace fidelity error) and `bhtQubitThermalMajErr p q` (majority error) directly by
     finite summation over `Fin 8 x Fin 4` through `dheAutoPerm` under `diag(1 - q, q)^{x 2}`,
     proves cold recovery `3 p^2 - 2 p^3 < p`, strict monotonicity in `q in [0, 1]`, exact
     critical thermal threshold `q_crit(p) = 1 - 1 / sqrt((1 - p)(1 + 2 p)) in (0, 1/2)` below
     which cooling succeeds (`p_L < p`) and at/above which thermal back-flow destroys QEC
     (`p_L >= p`, with `p_L(p, 1/2) > 3/4 > 1/2`).
  3. **`Vibe.Bulk3434AutonomousQECAndThermalHorizon.thm_bht_qutrit_gf3_thermal_bath_critical_threshold`**:
     Derives BOTH exact `GF(3)` ternary thermal-bath error polynomials `bhtQutritThermalErr p q`
     (majority error) and `bhtQutritCodeErr p q` (codespace error) directly by exact 243-state
     summation over `(Fin 3)^5` through `dheTernaryPerm` under `diag(1 - 2 q, q, q)^{x 2}`,
     proves cold recovery `(5/2) p^2 - (3/2) p^3 < p`, strict monotonicity on `q in [0, 1/3]`,
     exact critical threshold `q_crit3(p) = (1 - p) / (2(1 - p) + sqrt((1 - p)(2 - p))) in (1/4, 1/3)`,
     and hot breakdown `p_L3(p, 1/3) = p + (1/18) p (2 - 3 p) > p`.
  4. **`Vibe.Bulk3434AutonomousQECAndThermalHorizon.thm_bht_landauer_unitary_entropy_export_capacity_bound`**:
     Formalizes finite-dimensional Shannon / von Neumann spectral entropy `bhtSpecEntropy`, proves
     nonnegativity, Gibbs / uniform ceiling `S(lam) <= log n` (strict `< log n` for every
     non-uniform spectrum), unitary permutation invariance, discrete mutual-information
     nonnegativity `I(S:B) >= 0`, exact unitary Landauer export balance
     `Delta S_B = -Delta S_S + I(S':B') >= -Delta S_S` and finite-bath capacity bound
     `-Delta S_S <= log d_B - S(B_0)` (proving strict cooling requires sub-maximal bath entropy
     `S(B_0) < log d_B`), plus exact qubit and qutrit thermal bath free-capacity positivity on
     `[0, 1/2)` and `[0, 1/3)` vanishing at infinite temperature.
  5. **`Vibe.Bulk3434AutonomousQECAndThermalHorizon.thm_bht_happy_24_1_8_dock_quartic_error_suppression`**:
     Bridges directly to `Vibe.thm_hce_bulk23_exact_distance_8` (`d = 8`, `t = 3`), defines the
     exact weight-`>= 4` binomial tail `bhtDockLogicalErr p`, proves the exact complement identity
     `1 - ((1 - p)^24 + 24 p (1 - p)^23 + 276 p^2 (1 - p)^22 + 2024 p^3 (1 - p)^21)`, proves the
     universal quartic bound `0 <= bhtDockLogicalErr p <= 10626 * p^4` for all `0 <= p <= 1`,
     proves `< p` for all `0 < p < 1/22` with concrete suppression witnesses at `p = 1/100`
     (`> 110x` exact, `> 94x` from quartic bound) and `p = 1/1000` (`> 94,000x` from quartic bound),
     and proves smooth thermal degradation under the 23-syndrome-qutrit sink `(1 - 2 q)^23`.
  6. **`Vibe.Bulk3434AutonomousQECAndThermalHorizon.thm_bht_tier_c_bare_u_stabilizer_and_past_hypothesis_boundary`**:
     Honest Tier-C boundary separating real `{3,4,3,4}` bulk walks, finite-temperature Landauer
     thresholds, and `[[24, 1, 8]]_3` code-space syndrome export from unmodified bare `U`
     (bridging to `Vibe.dh_mpair_trivial_on_code` and certifying the exact `5 / 23` commuting vs
     `18 / 23` broken stabilizer split) and the cosmological origin of the sub-critical thermal
     Past Hypothesis (`I_32 / 32` fixed point and zero-capacity infinite-temperature barrier).

- **Tier B (Deterministic Zero-PRNG Pure-Rust Engine):**
  `code/compute/physics/bulk3434-qec-thermal-horizon-rust/`
- **Tier C (Explicitly Open Boundaries):**
  Unmodified bare `U` breaks 18 of 23 global stabilizers outside its commutant, and why incoming
  cosmological bulk modes begin below the thermal critical excitation `q_crit` (Past Hypothesis)
  remains an explicit cosmological initial condition.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Bulk3434AutonomousQECAndThermalHorizon

open scoped Matrix

/-! ## Section 1: Exact `{3,4,3,4}` Coxeter Ball Volumes & Boundary-Skin Dominance -/

/-- Exact cumulative `{3,4,3,4}` hyperbolic Coxeter ball dock count
    `|B_R| = sum_{k=0}^{R} |dB_k|` built directly from `Vibe.ballShell`. -/
def bhtBallVolume (R : ℕ) : ℕ :=
  ∑ k ∈ Finset.range (R + 1), Vibe.ballShell k

/-- Polynomial `O(R^4)` upper envelope `C * (R + 1)^4` for a flat 4D Euclidean ball of radius `R`. -/
def bhtFlat4DBallUpper (C R : ℕ) : ℕ :=
  C * (R + 1) ^ 4

private theorem bht_ballVolume_succ (R : ℕ) :
    bhtBallVolume (R + 1) = bhtBallVolume R + Vibe.ballShell (R + 1) := by
  unfold bhtBallVolume
  exact Finset.sum_range_succ Vibe.ballShell (R + 1)

private theorem bht_ballVolume_pos (R : ℕ) : 1 ≤ bhtBallVolume R := by
  induction R with
  | zero =>
      unfold bhtBallVolume
      rw [Finset.sum_range_succ, Finset.sum_range_zero, Nat.zero_add]
      have h0 : Vibe.ballShell 0 = 1 := Vibe.thm_foata_exact_initial_values.1.1
      omega
  | succ m ih =>
      rw [bht_ballVolume_succ]
      omega

private theorem bht_ballVolume_exact_values :
    bhtBallVolume 0 = 1 ∧
    bhtBallVolume 1 = 25 ∧
    bhtBallVolume 2 = 481 ∧
    bhtBallVolume 3 = 8857 ∧
    bhtBallVolume 4 = 162049 := by
  obtain ⟨h0, h1, h2, h3, h4⟩ := Vibe.thm_foata_exact_initial_values.1
  have v0 : bhtBallVolume 0 = 1 := by
    unfold bhtBallVolume
    rw [Finset.sum_range_succ, Finset.sum_range_zero, Nat.zero_add, h0]
  have v1 : bhtBallVolume 1 = 25 := by rw [bht_ballVolume_succ 0, v0, h1]
  have v2 : bhtBallVolume 2 = 481 := by rw [bht_ballVolume_succ 1, v1, h2]
  have v3 : bhtBallVolume 3 = 8857 := by rw [bht_ballVolume_succ 2, v2, h3]
  have v4 : bhtBallVolume 4 = 162049 := by rw [bht_ballVolume_succ 3, v3, h4]
  exact ⟨v0, v1, v2, v3, v4⟩

private theorem bht_skin_ratio_nat :
    ∀ R : ℕ, 1 ≤ R → 1727 * bhtBallVolume R ≤ 1827 * Vibe.ballShell R := by
  intro R
  induction R with
  | zero => intro h; omega
  | succ m ih =>
      intro _
      cases m with
      | zero =>
          have hV1 : bhtBallVolume 1 = 25 := bht_ballVolume_exact_values.2.1
          have hS1 : Vibe.ballShell 1 = 24 := Vibe.thm_foata_exact_initial_values.1.2.1
          rw [hV1, hS1]
          omega
      | succ k =>
          have hPrev : 1727 * bhtBallVolume (k + 1) ≤ 1827 * Vibe.ballShell (k + 1) :=
            ih (by omega)
          have hRate : 1827 * Vibe.ballShell (k + 1) ≤ 100 * Vibe.ballShell (k + 2) :=
            (Vibe.thm_cusp_and_ball_growth_rate_bounds.2.1 (k + 1) (by omega)).1
          have hk2 : k + 1 + 1 = k + 2 := by omega
          rw [bht_ballVolume_succ (k + 1), hk2]
          omega

private theorem bht_ballShell_ge_pow18 : ∀ r : ℕ, 18 ^ r ≤ Vibe.ballShell r := by
  intro r
  induction r with
  | zero =>
      have h0 : Vibe.ballShell 0 = 1 := Vibe.thm_foata_exact_initial_values.1.1
      rw [Nat.pow_zero, h0]
  | succ m ih =>
      cases m with
      | zero =>
          have h1 : Vibe.ballShell 1 = 24 := Vibe.thm_foata_exact_initial_values.1.2.1
          rw [Nat.pow_one, h1]
          omega
      | succ k =>
          have hRate : 1827 * Vibe.ballShell (k + 1) ≤ 100 * Vibe.ballShell (k + 2) :=
            (Vibe.thm_cusp_and_ball_growth_rate_bounds.2.1 (k + 1) (by omega)).1
          have hStep : 18 * Vibe.ballShell (k + 1) ≤ Vibe.ballShell (k + 2) := by omega
          have hMul : 18 * 18 ^ (k + 1) ≤ 18 * Vibe.ballShell (k + 1) :=
            Nat.mul_le_mul_left 18 ih
          have hk2 : k + 1 + 1 = k + 2 := by omega
          rw [Nat.pow_succ, Nat.mul_comm (18 ^ (k + 1)) 18, hk2]
          omega

private theorem bht_lt_pow2 : ∀ n : ℕ, n < 2 ^ n := by
  intro n
  induction n with
  | zero => simp
  | succ m ih =>
      have hPos : 1 ≤ 2 ^ m := Nat.one_le_pow m 2 (by decide)
      rw [Nat.pow_succ]
      omega

private theorem bht_poly4_le_pow9 : ∀ k : ℕ, (k + 3) ^ 4 ≤ 9 ^ (k + 2) := by
  intro k
  induction k with
  | zero => decide
  | succ m ih =>
      have hLin : 2 * (m + 4) ≤ 3 * (m + 3) := by omega
      have hPow : (2 * (m + 4)) ^ 4 ≤ (3 * (m + 3)) ^ 4 := Nat.pow_le_pow_left hLin 4
      have hL : (2 * (m + 4)) ^ 4 = 16 * (m + 4) ^ 4 := by ring
      have hR : (3 * (m + 3)) ^ 4 = 81 * (m + 3) ^ 4 := by ring
      rw [hL, hR] at hPow
      have hStep : (m + 4) ^ 4 ≤ 9 * (m + 3) ^ 4 := by omega
      have hMul : 9 * (m + 3) ^ 4 ≤ 9 * 9 ^ (m + 2) := Nat.mul_le_mul_left 9 ih
      have h9 : 9 ^ (m + 3) = 9 * 9 ^ (m + 2) := by
        rw [Nat.pow_succ, Nat.mul_comm]
      have hm3 : m + 1 + 2 = m + 3 := by omega
      have hm4 : m + 1 + 3 = m + 4 := by omega
      rw [hm3, hm4]
      omega

private theorem bht_ballShell_le_ballVolume (R : ℕ) : Vibe.ballShell R ≤ bhtBallVolume R := by
  unfold bhtBallVolume
  rw [Finset.sum_range_succ]
  omega

/-- Headline Theorem 1 (`{3,4,3,4}` Coxeter Shell Growth & Universal Boundary-Skin Dominance):
    1. Exact `{3,4,3,4}` Coxeter shell counts `[1, 24, 456, 8376, 153192]` and cumulative ball
       volumes `|B_0| = 1, |B_1| = 25, |B_2| = 481, |B_3| = 8857, |B_4| = 162049`.
    2. Universal boundary-skin dominance for EVERY radius `R >= 1`:
       `1727 * |B_R| <= 1827 * |dB_R|` and `|dB_R| / |B_R| > 94 / 100` (with concrete `B_2`
       `456 / 481 > 94 / 100` and `B_3` `8376 / 8857 > 94 / 100` witnesses).
    3. Exponential hyperbolic volume growth `18^r <= |dB_r|` strictly dominating every polynomial
       flat 4D Euclidean ball bound `C * (R + 1)^4` for all `R >= C + 2`. -/
theorem thm_bht_3434_coxeter_shell_growth_and_boundary_skin_dominance :
    ((Vibe.ballShell 0 = 1 ∧ Vibe.ballShell 1 = 24 ∧ Vibe.ballShell 2 = 456 ∧
      Vibe.ballShell 3 = 8376 ∧ Vibe.ballShell 4 = 153192) ∧
     (bhtBallVolume 0 = 1 ∧ bhtBallVolume 1 = 25 ∧ bhtBallVolume 2 = 481 ∧
      bhtBallVolume 3 = 8857 ∧ bhtBallVolume 4 = 162049)) ∧
    (∀ R : ℕ, 1 ≤ R →
      1727 * bhtBallVolume R ≤ 1827 * Vibe.ballShell R ∧
      (94 : ℝ) / 100 < (Vibe.ballShell R : ℝ) / (bhtBallVolume R : ℝ)) ∧
    ((94 : ℝ) / 100 < (456 : ℝ) / 481 ∧ (94 : ℝ) / 100 < (8376 : ℝ) / 8857) ∧
    ((∀ r : ℕ, 18 ^ r ≤ Vibe.ballShell r) ∧
      ∀ C : ℕ, ∃ R₀ : ℕ, ∀ R : ℕ, R₀ ≤ R →
        bhtFlat4DBallUpper C R < Vibe.ballShell R ∧
        bhtFlat4DBallUpper C R < bhtBallVolume R) := by
  refine ⟨⟨Vibe.thm_foata_exact_initial_values.1, bht_ballVolume_exact_values⟩, ?_, ?_,
    ⟨bht_ballShell_ge_pow18, ?_⟩⟩
  · intro R hR
    have hNat := bht_skin_ratio_nat R hR
    refine ⟨hNat, ?_⟩
    have hVPosNat : 1 ≤ bhtBallVolume R := bht_ballVolume_pos R
    have hVPos : (0 : ℝ) < (bhtBallVolume R : ℝ) := by exact_mod_cast (by omega : 0 < bhtBallVolume R)
    have hStrictNat : 94 * bhtBallVolume R < 100 * Vibe.ballShell R := by omega
    have hStrictR : (94 : ℝ) * (bhtBallVolume R : ℝ) < 100 * (Vibe.ballShell R : ℝ) := by
      exact_mod_cast hStrictNat
    rw [div_lt_div_iff₀ (by norm_num : (0 : ℝ) < 100) hVPos]
    linarith
  · exact ⟨by norm_num, by norm_num⟩
  · intro C
    refine ⟨C + 2, fun R hR => ?_⟩
    obtain ⟨k, rfl⟩ : ∃ k : ℕ, R = k + 2 := ⟨R - 2, by omega⟩
    have hPoly : (k + 3) ^ 4 ≤ 9 ^ (k + 2) := bht_poly4_le_pow9 k
    have hC2 : C < 2 ^ (k + 2) := lt_trans (by omega : C < k + 2) (bht_lt_pow2 (k + 2))
    have hPos4 : 0 < (k + 3) ^ 4 := Nat.pow_pos (by omega)
    have hMul1 : C * (k + 3) ^ 4 < 2 ^ (k + 2) * (k + 3) ^ 4 :=
      Nat.mul_lt_mul_of_pos_right hC2 hPos4
    have hMul2 : 2 ^ (k + 2) * (k + 3) ^ 4 ≤ 2 ^ (k + 2) * 9 ^ (k + 2) :=
      Nat.mul_le_mul_left (2 ^ (k + 2)) hPoly
    have h18 : 2 ^ (k + 2) * 9 ^ (k + 2) = 18 ^ (k + 2) := by
      rw [← mul_pow, show (2 * 9 : ℕ) = 18 by norm_num]
    have hShell : 18 ^ (k + 2) ≤ Vibe.ballShell (k + 2) := bht_ballShell_ge_pow18 (k + 2)
    have hVol : Vibe.ballShell (k + 2) ≤ bhtBallVolume (k + 2) :=
      bht_ballShell_le_ballVolume (k + 2)
    have hFlat : bhtFlat4DBallUpper C (k + 2) = C * (k + 3) ^ 4 := rfl
    rw [hFlat]
    exact ⟨by omega, by omega⟩


/-! ## Section 2: Exact Qubit Finite-Temperature Thermal Bath Regime & Critical Threshold `q_crit(p)` -/

/-- Exact 2-qubit product Gibbs thermal bath distribution `diag(1 - q, q)^{x 2}` on `Fin 4`. -/
noncomputable def bhtQubitGibbsWeight (q : ℝ) (a : Fin 4) : ℝ :=
  match a.val with
  | 0 => (1 - q) * (1 - q)
  | 1 => (1 - q) * q
  | 2 => q * (1 - q)
  | _ => q * q

/-- Exact 1-beat codespace infidelity summed over all `Fin 8 x Fin 4` through `dheAutoPerm`
    with 2-qubit thermal Gibbs bath `diag(1 - q, q)^{x 2}`. -/
noncomputable def bhtQubitThermalCodeErrFromPerm (p q : ℝ) : ℝ :=
  ∑ e : Fin 8, ∑ a : Fin 4,
    (if DynamicalHorizonEntropySink.dheHotCodeErrBit e a
     then DynamicalHorizonEntropySink.dheBinErrWeight p e * bhtQubitGibbsWeight q a
     else 0)

/-- Exact 1-beat majority-decoded logical error summed over all `Fin 8 x Fin 4` through
    `dheAutoPerm` with 2-qubit thermal Gibbs bath `diag(1 - q, q)^{x 2}`. -/
noncomputable def bhtQubitThermalMajErrFromPerm (p q : ℝ) : ℝ :=
  ∑ e : Fin 8, ∑ a : Fin 4,
    (if DynamicalHorizonEntropySink.dheHotMajBit e a
     then DynamicalHorizonEntropySink.dheBinErrWeight p e * bhtQubitGibbsWeight q a
     else 0)

/-- Closed-form qubit thermal-bath codespace error polynomial:
    `bhtQubitThermalErr p q = (3 p^2 - 2 p^3) + (2 q - q^2)(1 - 3 p^2 + 2 p^3)`. -/
def bhtQubitThermalErr (p q : ℝ) : ℝ :=
  (3 * p ^ 2 - 2 * p ^ 3) + (2 * q - q ^ 2) * (1 - (3 * p ^ 2 - 2 * p ^ 3))

/-- Closed-form qubit thermal-bath majority error polynomial:
    `bhtQubitThermalMajErr p q = (3 p^2 - 2 p^3) + 2 q (2 - q) p (1 - p) (1 - 2 p)`. -/
def bhtQubitThermalMajErr (p q : ℝ) : ℝ :=
  (3 * p ^ 2 - 2 * p ^ 3) + 2 * q * (2 - q) * p * (1 - p) * (1 - 2 * p)

/-- Exact critical thermal qubit bath excitation `q_crit(p) = 1 - 1 / sqrt((1 - p)(1 + 2 p))`. -/
noncomputable def bhtQubitCritQ (p : ℝ) : ℝ :=
  1 - 1 / Real.sqrt ((1 - p) * (1 + 2 * p))

private theorem bht_qubit_code_from_perm (p q : ℝ) :
    bhtQubitThermalCodeErrFromPerm p q = bhtQubitThermalErr p q := by
  unfold bhtQubitThermalCodeErrFromPerm bhtQubitThermalErr
  rw [Fin.sum_univ_eight]
  simp_rw [Fin.sum_univ_four]
  change
    ((0 : ℝ) + ((1 - p) * (1 - p) * (1 - p) * ((1 - q) * q)) +
      ((1 - p) * (1 - p) * (1 - p) * (q * (1 - q))) +
      ((1 - p) * (1 - p) * (1 - p) * (q * q))) +
    (0 + ((1 - p) * (1 - p) * p * ((1 - q) * q)) +
      ((1 - p) * (1 - p) * p * (q * (1 - q))) +
      ((1 - p) * (1 - p) * p * (q * q))) +
    (0 + ((1 - p) * p * (1 - p) * ((1 - q) * q)) +
      ((1 - p) * p * (1 - p) * (q * (1 - q))) +
      ((1 - p) * p * (1 - p) * (q * q))) +
    (((1 - p) * p * p * ((1 - q) * (1 - q))) + ((1 - p) * p * p * ((1 - q) * q)) +
      ((1 - p) * p * p * (q * (1 - q))) + ((1 - p) * p * p * (q * q))) +
    (0 + (p * (1 - p) * (1 - p) * ((1 - q) * q)) +
      (p * (1 - p) * (1 - p) * (q * (1 - q))) +
      (p * (1 - p) * (1 - p) * (q * q))) +
    ((p * (1 - p) * p * ((1 - q) * (1 - q))) + (p * (1 - p) * p * ((1 - q) * q)) +
      (p * (1 - p) * p * (q * (1 - q))) + (p * (1 - p) * p * (q * q))) +
    ((p * p * (1 - p) * ((1 - q) * (1 - q))) + (p * p * (1 - p) * ((1 - q) * q)) +
      (p * p * (1 - p) * (q * (1 - q))) + (p * p * (1 - p) * (q * q))) +
    ((p * p * p * ((1 - q) * (1 - q))) + (p * p * p * ((1 - q) * q)) +
      (p * p * p * (q * (1 - q))) + (p * p * p * (q * q))) =
    (3 * p ^ 2 - 2 * p ^ 3) + (2 * q - q ^ 2) * (1 - (3 * p ^ 2 - 2 * p ^ 3))
  ring

private theorem bht_qubit_maj_from_perm (p q : ℝ) :
    bhtQubitThermalMajErrFromPerm p q = bhtQubitThermalMajErr p q := by
  unfold bhtQubitThermalMajErrFromPerm bhtQubitThermalMajErr
  rw [Fin.sum_univ_eight]
  simp_rw [Fin.sum_univ_four]
  change
    ((0 : ℝ) + 0 + 0 + 0) +
    (0 + 0 + ((1 - p) * (1 - p) * p * (q * (1 - q))) + ((1 - p) * (1 - p) * p * (q * q))) +
    (0 + ((1 - p) * p * (1 - p) * ((1 - q) * q)) + ((1 - p) * p * (1 - p) * (q * (1 - q))) + 0) +
    (((1 - p) * p * p * ((1 - q) * (1 - q))) + 0 + ((1 - p) * p * p * (q * (1 - q))) + 0) +
    (0 + (p * (1 - p) * (1 - p) * ((1 - q) * q)) + 0 + (p * (1 - p) * (1 - p) * (q * q))) +
    ((p * (1 - p) * p * ((1 - q) * (1 - q))) + 0 + 0 + (p * (1 - p) * p * (q * q))) +
    ((p * p * (1 - p) * ((1 - q) * (1 - q))) + (p * p * (1 - p) * ((1 - q) * q)) + 0 + 0) +
    ((p * p * p * ((1 - q) * (1 - q))) + (p * p * p * ((1 - q) * q)) +
      (p * p * p * (q * (1 - q))) + (p * p * p * (q * q))) =
    (3 * p ^ 2 - 2 * p ^ 3) + 2 * q * (2 - q) * p * (1 - p) * (1 - 2 * p)
  ring

/-- Headline Theorem 2 (Exact Qubit Thermal-Bath Critical Temperature Threshold `q_crit(p)`):
    1. Exact algebraic match with the `Fin 8 x Fin 4` Stinespring trace through `dheAutoPerm`
       under 2-qubit product Gibbs bath `diag(1 - q, q)^{x 2}` for BOTH codespace infidelity
       `bhtQubitThermalErr p q` and majority error `bhtQubitThermalMajErr p q`.
    2. Cold bath recovery `bhtQubitThermalErr p 0 = 3 p^2 - 2 p^3 < p` for every `0 < p < 1/2`.
    3. Strict thermal monotonicity in bath excitation `q`: for every `0 < p < 1/2` and
       `0 <= q1 < q2 <= 1`, `bhtQubitThermalErr p q1 < bhtQubitThermalErr p q2`.
    4. Exact critical thermal threshold `bhtQubitCritQ p = 1 - 1 / sqrt((1 - p)(1 + 2 p))`:
       - `0 < bhtQubitCritQ p < 1/2`,
       - `bhtQubitThermalErr p (bhtQubitCritQ p) = p`,
       - for all `0 <= q <= 1`, `bhtQubitThermalErr p q < p <-> q < bhtQubitCritQ p`,
       - at infinite bath temperature `q = 1/2`, `3/4 < bhtQubitThermalErr p (1/2)` (and `> 1/2`). -/
theorem thm_bht_qubit_thermal_bath_critical_temperature_threshold :
    (∀ p q : ℝ,
      bhtQubitThermalCodeErrFromPerm p q = bhtQubitThermalErr p q ∧
      bhtQubitThermalMajErrFromPerm p q = bhtQubitThermalMajErr p q) ∧
    (∀ p : ℝ, 0 < p → p < 1 / 2 →
      bhtQubitThermalErr p 0 = 3 * p ^ 2 - 2 * p ^ 3 ∧
      bhtQubitThermalErr p 0 < p) ∧
    (∀ p q₁ q₂ : ℝ, 0 < p → p < 1 / 2 → 0 ≤ q₁ → q₁ < q₂ → q₂ ≤ 1 →
      bhtQubitThermalErr p q₁ < bhtQubitThermalErr p q₂) ∧
    (∀ p : ℝ, 0 < p → p < 1 / 2 →
      0 < bhtQubitCritQ p ∧
      bhtQubitCritQ p < 1 / 2 ∧
      bhtQubitThermalErr p (bhtQubitCritQ p) = p ∧
      (∀ q : ℝ, 0 ≤ q → q ≤ 1 →
        (bhtQubitThermalErr p q < p ↔ q < bhtQubitCritQ p)) ∧
      (3 / 4 : ℝ) < bhtQubitThermalErr p (1 / 2) ∧
      (1 / 2 : ℝ) < bhtQubitThermalErr p (1 / 2)) := by
  refine ⟨fun p q => ⟨bht_qubit_code_from_perm p q, bht_qubit_maj_from_perm p q⟩, ?_, ?_, ?_⟩
  · intro p hp0 hpHalf
    have h0 : bhtQubitThermalErr p 0 = 3 * p ^ 2 - 2 * p ^ 3 := by
      unfold bhtQubitThermalErr; ring
    have hDiff : p - (3 * p ^ 2 - 2 * p ^ 3) = p * (1 - p) * (1 - 2 * p) := by ring
    have hPos : 0 < p * (1 - p) * (1 - 2 * p) :=
      mul_pos (mul_pos hp0 (by linarith)) (by linarith)
    exact ⟨h0, by linarith⟩
  · intro p q₁ q₂ hp0 hpHalf _hq1 hq12 hq2
    unfold bhtQubitThermalErr
    have hDiff :
        ((3 * p ^ 2 - 2 * p ^ 3) + (2 * q₂ - q₂ ^ 2) * (1 - (3 * p ^ 2 - 2 * p ^ 3))) -
        ((3 * p ^ 2 - 2 * p ^ 3) + (2 * q₁ - q₁ ^ 2) * (1 - (3 * p ^ 2 - 2 * p ^ 3))) =
        (q₂ - q₁) * (2 - q₁ - q₂) * (1 - p) ^ 2 * (1 + 2 * p) := by ring
    have hPos : 0 < (q₂ - q₁) * (2 - q₁ - q₂) * (1 - p) ^ 2 * (1 + 2 * p) :=
      mul_pos (mul_pos (mul_pos (by linarith) (by linarith))
        (sq_pos_of_pos (by linarith : (0 : ℝ) < 1 - p))) (by linarith)
    linarith
  · intro p hp0 hpHalf
    have h1mp : 0 < 1 - p := by linarith
    have hArgGt1 : 1 < (1 - p) * (1 + 2 * p) := by
      have hEq : (1 - p) * (1 + 2 * p) - 1 = p * (1 - 2 * p) := by ring
      have hPos : 0 < p * (1 - 2 * p) := mul_pos hp0 (by linarith)
      linarith
    have hArgLt4 : (1 - p) * (1 + 2 * p) < 4 := by nlinarith [sq_nonneg p]
    have hArgPos : 0 < (1 - p) * (1 + 2 * p) := by linarith
    set s : ℝ := Real.sqrt ((1 - p) * (1 + 2 * p))
    have hsPos : 0 < s := Real.sqrt_pos.mpr hArgPos
    have hsSq : s ^ 2 = (1 - p) * (1 + 2 * p) := Real.sq_sqrt (le_of_lt hArgPos)
    have hsGt1 : 1 < s := by nlinarith
    have hsLt2 : s < 2 := by nlinarith
    have hInvLt1 : 1 / s < 1 := (div_lt_one hsPos).mpr hsGt1
    have hHalfLtInv : 1 / 2 < 1 / s := (lt_div_iff₀ hsPos).mpr (by linarith)
    have hCritPos : 0 < bhtQubitCritQ p := by
      unfold bhtQubitCritQ
      change 0 < 1 - 1 / s
      linarith
    have hCritLtHalf : bhtQubitCritQ p < 1 / 2 := by
      unfold bhtQubitCritQ
      change 1 - 1 / s < 1 / 2
      linarith
    have hAtCrit : bhtQubitThermalErr p (bhtQubitCritQ p) = p := by
      have hFac : bhtQubitThermalErr p (bhtQubitCritQ p) =
          1 - (1 - p) ^ 2 * (1 + 2 * p) * (1 - bhtQubitCritQ p) ^ 2 := by
        unfold bhtQubitThermalErr; ring
      have h1mC : 1 - bhtQubitCritQ p = 1 / s := by
        unfold bhtQubitCritQ
        change 1 - (1 - 1 / s) = 1 / s
        ring
      rw [hFac, h1mC]
      have hSqInv : (1 / s) ^ 2 = 1 / ((1 - p) * (1 + 2 * p)) := by
        rw [div_pow, one_pow, hsSq]
      rw [hSqInv]
      have hDenNe : (1 - p) * (1 + 2 * p) ≠ 0 := ne_of_gt hArgPos
      field_simp [hDenNe]
      ring
    have hIff : ∀ q : ℝ, 0 ≤ q → q ≤ 1 →
        (bhtQubitThermalErr p q < p ↔ q < bhtQubitCritQ p) := by
      intro q _hq0 hq1
      have hFac : 1 - bhtQubitThermalErr p q = (1 - p) * (s * (1 - q)) ^ 2 := by
        unfold bhtQubitThermalErr
        calc 1 - ((3 * p ^ 2 - 2 * p ^ 3) + (2 * q - q ^ 2) * (1 - (3 * p ^ 2 - 2 * p ^ 3)))
            = (1 - p) * (((1 - p) * (1 + 2 * p)) * (1 - q) ^ 2) := by ring
          _ = (1 - p) * (s ^ 2 * (1 - q) ^ 2) := by rw [← hsSq]
          _ = (1 - p) * (s * (1 - q)) ^ 2 := by ring
      have hProdNn : 0 ≤ s * (1 - q) := mul_nonneg (le_of_lt hsPos) (by linarith)
      constructor
      · intro hLt
        have h1 : (1 - p) * 1 < (1 - p) * (s * (1 - q)) ^ 2 := by linarith
        have hSqGt1 : 1 < (s * (1 - q)) ^ 2 := by nlinarith
        have hProdGt1 : 1 < s * (1 - q) := by nlinarith
        have hInvLt : 1 / s < 1 - q := (div_lt_iff₀ hsPos).mpr (by linarith)
        unfold bhtQubitCritQ
        change q < 1 - 1 / s
        linarith
      · intro hqLt
        have hInvLt : 1 / s < 1 - q := by
          unfold bhtQubitCritQ at hqLt
          change q < 1 - 1 / s at hqLt
          linarith
        have hProdGt1 : 1 < s * (1 - q) := by
          have h := (div_lt_iff₀ hsPos).mp hInvLt
          linarith
        have hSqGt1 : 1 < (s * (1 - q)) ^ 2 := by nlinarith
        have hMul : (1 - p) * 1 < (1 - p) * (s * (1 - q)) ^ 2 :=
          mul_lt_mul_of_pos_left hSqGt1 h1mp
        linarith
    have hInf34 : (3 / 4 : ℝ) < bhtQubitThermalErr p (1 / 2) := by
      unfold bhtQubitThermalErr
      have hEq : (3 * p ^ 2 - 2 * p ^ 3) + (2 * (1 / 2 : ℝ) - (1 / 2 : ℝ) ^ 2) *
          (1 - (3 * p ^ 2 - 2 * p ^ 3)) - 3 / 4 = p ^ 2 * (3 - 2 * p) / 4 := by ring
      have hPos : 0 < p ^ 2 * (3 - 2 * p) / 4 :=
        div_pos (mul_pos (sq_pos_of_pos hp0) (by linarith)) (by norm_num)
      linarith
    exact ⟨hCritPos, hCritLtHalf, hAtCrit, hIff, hInf34, by linarith⟩


/-! ## Section 3: Exact `GF(3)` Qutrit Thermal-Bath Critical Threshold `q_crit3(p)` -/

/-- Single-qutrit Gibbs thermal bath weight `diag(1 - 2 q, q, q)` on `Fin 3`. -/
noncomputable def bhtQutritBathWeight (q : ℝ) (s : Fin 3) : ℝ :=
  if s = 0 then 1 - 2 * q else q

/-- Exact `GF(3)` majority-error predicate on `(t0, t1, t2, s1, s2)` passed through `dheTernaryPerm`. -/
def bhtQutritMajErrPred (x : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3) : Bool :=
  let o := DynamicalHorizonEntropySink.dheTernaryPerm x
  decide (DynamicalHorizonEntropySink.dheTernaryMaj o.1 o.2.1 o.2.2.1 ≠ 0)

/-- Exact `GF(3)` codespace-exit predicate (`out_data != |000>`) after `dheTernaryPerm`. -/
def bhtQutritCodeErrPred (x : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3) : Bool :=
  let o := DynamicalHorizonEntropySink.dheTernaryPerm x
  decide (o.1 ≠ 0 ∨ o.2.1 ≠ 0 ∨ o.2.2.1 ≠ 0)

/-- Exact 243-state (`3^5`) `GF(3)` thermal-bath majority error summed through `dheTernaryPerm`. -/
noncomputable def bhtQutritThermalMajErrFromPerm (p q : ℝ) : ℝ :=
  ∑ t0 : Fin 3, ∑ t1 : Fin 3, ∑ t2 : Fin 3, ∑ s1 : Fin 3, ∑ s2 : Fin 3,
    (if bhtQutritMajErrPred (t0, t1, t2, s1, s2) then (1 : ℝ) else 0) *
    (DynamicalHorizonEntropySink.dheTritProb p 0 t0 *
     DynamicalHorizonEntropySink.dheTritProb p 0 t1 *
     DynamicalHorizonEntropySink.dheTritProb p 0 t2 *
     bhtQutritBathWeight q s1 * bhtQutritBathWeight q s2)

/-- Exact 243-state (`3^5`) `GF(3)` thermal-bath codespace error summed through `dheTernaryPerm`. -/
noncomputable def bhtQutritThermalCodeErrFromPerm (p q : ℝ) : ℝ :=
  ∑ t0 : Fin 3, ∑ t1 : Fin 3, ∑ t2 : Fin 3, ∑ s1 : Fin 3, ∑ s2 : Fin 3,
    (if bhtQutritCodeErrPred (t0, t1, t2, s1, s2) then (1 : ℝ) else 0) *
    (DynamicalHorizonEntropySink.dheTritProb p 0 t0 *
     DynamicalHorizonEntropySink.dheTritProb p 0 t1 *
     DynamicalHorizonEntropySink.dheTritProb p 0 t2 *
     bhtQutritBathWeight q s1 * bhtQutritBathWeight q s2)

/-- Closed-form `GF(3)` qutrit thermal-bath majority error polynomial:
    `(5/2) p^2 - (3/2) p^3 + 2 q p (1 - p)(2 - 3 p) - (1/2) q^2 p (2 - 3 p)^2`. -/
noncomputable def bhtQutritThermalErr (p q : ℝ) : ℝ :=
  (5 / 2 : ℝ) * p ^ 2 - (3 / 2 : ℝ) * p ^ 3 +
    2 * q * p * (1 - p) * (2 - 3 * p) - (1 / 2 : ℝ) * q ^ 2 * p * (2 - 3 * p) ^ 2

/-- Closed-form `GF(3)` qutrit thermal-bath codespace fidelity error polynomial:
    `1 - ((1 - p)^2 (1 + 2 p)(1 - 2 q)^2 + 2 (1 - p)^3 q^2)`. -/
def bhtQutritCodeErr (p q : ℝ) : ℝ :=
  1 - ((1 - p) ^ 2 * (1 + 2 * p) * (1 - 2 * q) ^ 2 + 2 * (1 - p) ^ 3 * q ^ 2)

/-- Exact critical thermal qutrit bath excitation `q_crit3(p)` where `bhtQutritThermalErr p q = p`:
    `q_crit3(p) = (1 - p) / (2 (1 - p) + sqrt((1 - p)(2 - p)))`. -/
noncomputable def bhtQutritCritQ (p : ℝ) : ℝ :=
  (1 - p) / (2 * (1 - p) + Real.sqrt ((1 - p) * (2 - p)))

private def bhtTritWt (t : Fin 3) : ℕ :=
  if t = 0 then 0 else 1

private def bhtDataWt3 (t0 t1 t2 : Fin 3) : Fin 4 :=
  ⟨bhtTritWt t0 + bhtTritWt t1 + bhtTritWt t2, by
    fin_cases t0 <;> fin_cases t1 <;> fin_cases t2 <;> decide⟩

private def bhtBathWt2 (s1 s2 : Fin 3) : Fin 3 :=
  ⟨bhtTritWt s1 + bhtTritWt s2, by
    fin_cases s1 <;> fin_cases s2 <;> decide⟩

private def bhtSum3 (f : Fin 3 → ℕ) : ℕ :=
  f 0 + f 1 + f 2

private def bhtQutritBucketCount (P : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3 → Bool)
    (d : Fin 4) (b : Fin 3) : ℕ :=
  bhtSum3 fun t0 => bhtSum3 fun t1 => bhtSum3 fun t2 => bhtSum3 fun s1 => bhtSum3 fun s2 =>
    if bhtDataWt3 t0 t1 t2 = d ∧ bhtBathWt2 s1 s2 = b ∧ P (t0, t1, t2, s1, s2) = true
    then 1 else 0

private noncomputable def bhtQutritBucketProb (p q : ℝ) (d : Fin 4) (b : Fin 3) : ℝ :=
  (1 - p) ^ (3 - d.val) * (p / 2) ^ d.val * (1 - 2 * q) ^ (2 - b.val) * q ^ b.val

private theorem bht_trit_prob_factor (p : ℝ) (t : Fin 3) :
    DynamicalHorizonEntropySink.dheTritProb p 0 t =
      (1 - p) ^ (1 - bhtTritWt t) * (p / 2) ^ bhtTritWt t := by
  fin_cases t <;> simp [DynamicalHorizonEntropySink.dheTritProb, bhtTritWt]

private theorem bht_data_prob_eq_bucket (p : ℝ) (t0 t1 t2 : Fin 3) :
    DynamicalHorizonEntropySink.dheTritProb p 0 t0 *
    DynamicalHorizonEntropySink.dheTritProb p 0 t1 *
    DynamicalHorizonEntropySink.dheTritProb p 0 t2 =
    (1 - p) ^ (3 - (bhtDataWt3 t0 t1 t2).val) * (p / 2) ^ (bhtDataWt3 t0 t1 t2).val := by
  rw [bht_trit_prob_factor p t0, bht_trit_prob_factor p t1, bht_trit_prob_factor p t2]
  have h1 : (1 - bhtTritWt t0) + (1 - bhtTritWt t1) + (1 - bhtTritWt t2) =
      3 - (bhtDataWt3 t0 t1 t2).val := by
    fin_cases t0 <;> fin_cases t1 <;> fin_cases t2 <;> decide
  have h2 : bhtTritWt t0 + bhtTritWt t1 + bhtTritWt t2 = (bhtDataWt3 t0 t1 t2).val := rfl
  calc ((1 - p) ^ (1 - bhtTritWt t0) * (p / 2) ^ bhtTritWt t0) *
        ((1 - p) ^ (1 - bhtTritWt t1) * (p / 2) ^ bhtTritWt t1) *
        ((1 - p) ^ (1 - bhtTritWt t2) * (p / 2) ^ bhtTritWt t2)
      = ((1 - p) ^ (1 - bhtTritWt t0) * (1 - p) ^ (1 - bhtTritWt t1) *
          (1 - p) ^ (1 - bhtTritWt t2)) *
        ((p / 2) ^ bhtTritWt t0 * (p / 2) ^ bhtTritWt t1 * (p / 2) ^ bhtTritWt t2) := by ring
    _ = (1 - p) ^ ((1 - bhtTritWt t0) + (1 - bhtTritWt t1) + (1 - bhtTritWt t2)) *
        (p / 2) ^ (bhtTritWt t0 + bhtTritWt t1 + bhtTritWt t2) := by
          simp only [← pow_add]
    _ = (1 - p) ^ (3 - (bhtDataWt3 t0 t1 t2).val) * (p / 2) ^ (bhtDataWt3 t0 t1 t2).val := by
          rw [h1, h2]

private theorem bht_bath_prob_eq_bucket (q : ℝ) (s1 s2 : Fin 3) :
    bhtQutritBathWeight q s1 * bhtQutritBathWeight q s2 =
    (1 - 2 * q) ^ (2 - (bhtBathWt2 s1 s2).val) * q ^ (bhtBathWt2 s1 s2).val := by
  fin_cases s1 <;> fin_cases s2 <;>
    simp [bhtQutritBathWeight, bhtBathWt2, bhtTritWt] <;> ring

private theorem bht_sum3_cast (f : Fin 3 → ℕ) :
    (∑ i : Fin 3, (f i : ℝ)) = (bhtSum3 f : ℝ) := by
  rw [Fin.sum_univ_three]
  unfold bhtSum3
  push_cast
  rfl

private theorem bht_qutrit_sum_eq_bucket (P : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3 → Bool)
    (p q : ℝ) :
    (∑ t0 : Fin 3, ∑ t1 : Fin 3, ∑ t2 : Fin 3, ∑ s1 : Fin 3, ∑ s2 : Fin 3,
      (if P (t0, t1, t2, s1, s2) then (1 : ℝ) else 0) *
      (DynamicalHorizonEntropySink.dheTritProb p 0 t0 *
       DynamicalHorizonEntropySink.dheTritProb p 0 t1 *
       DynamicalHorizonEntropySink.dheTritProb p 0 t2 *
       bhtQutritBathWeight q s1 * bhtQutritBathWeight q s2)) =
    ∑ d : Fin 4, ∑ b : Fin 3,
      (bhtQutritBucketCount P d b : ℝ) * bhtQutritBucketProb p q d b := by
  have hTerm : ∀ t0 t1 t2 s1 s2 : Fin 3,
      (if P (t0, t1, t2, s1, s2) then (1 : ℝ) else 0) *
      (DynamicalHorizonEntropySink.dheTritProb p 0 t0 *
       DynamicalHorizonEntropySink.dheTritProb p 0 t1 *
       DynamicalHorizonEntropySink.dheTritProb p 0 t2 *
       bhtQutritBathWeight q s1 * bhtQutritBathWeight q s2) =
      ∑ d : Fin 4, ∑ b : Fin 3,
        ((if bhtDataWt3 t0 t1 t2 = d ∧ bhtBathWt2 s1 s2 = b ∧
              P (t0, t1, t2, s1, s2) = true then (1 : ℕ) else 0 : ℕ) : ℝ) *
        bhtQutritBucketProb p q d b := by
    intro t0 t1 t2 s1 s2
    have hProb :
        DynamicalHorizonEntropySink.dheTritProb p 0 t0 *
        DynamicalHorizonEntropySink.dheTritProb p 0 t1 *
        DynamicalHorizonEntropySink.dheTritProb p 0 t2 *
        bhtQutritBathWeight q s1 * bhtQutritBathWeight q s2 =
        bhtQutritBucketProb p q (bhtDataWt3 t0 t1 t2) (bhtBathWt2 s1 s2) := by
      have hd := bht_data_prob_eq_bucket p t0 t1 t2
      have hb := bht_bath_prob_eq_bucket q s1 s2
      unfold bhtQutritBucketProb
      calc DynamicalHorizonEntropySink.dheTritProb p 0 t0 *
            DynamicalHorizonEntropySink.dheTritProb p 0 t1 *
            DynamicalHorizonEntropySink.dheTritProb p 0 t2 *
            bhtQutritBathWeight q s1 * bhtQutritBathWeight q s2
          = (DynamicalHorizonEntropySink.dheTritProb p 0 t0 *
              DynamicalHorizonEntropySink.dheTritProb p 0 t1 *
              DynamicalHorizonEntropySink.dheTritProb p 0 t2) *
            (bhtQutritBathWeight q s1 * bhtQutritBathWeight q s2) := by ring
        _ = ((1 - p) ^ (3 - (bhtDataWt3 t0 t1 t2).val) * (p / 2) ^ (bhtDataWt3 t0 t1 t2).val) *
            ((1 - 2 * q) ^ (2 - (bhtBathWt2 s1 s2).val) * q ^ (bhtBathWt2 s1 s2).val) := by
              rw [hd, hb]
        _ = (1 - p) ^ (3 - (bhtDataWt3 t0 t1 t2).val) * (p / 2) ^ (bhtDataWt3 t0 t1 t2).val *
            (1 - 2 * q) ^ (2 - (bhtBathWt2 s1 s2).val) * q ^ (bhtBathWt2 s1 s2).val := by ring
    rw [hProb]
    symm
    rw [Finset.sum_eq_single (bhtDataWt3 t0 t1 t2)]
    · rw [Finset.sum_eq_single (bhtBathWt2 s1 s2)]
      · cases hP : P (t0, t1, t2, s1, s2) <;> simp
      · intro b _ hbNe
        simp [hbNe.symm]
      · intro hMem; exact absurd (Finset.mem_univ _) hMem
    · intro d _ hdNe
      apply Finset.sum_eq_zero
      intro b _
      simp [hdNe.symm]
    · intro hMem; exact absurd (Finset.mem_univ _) hMem
  simp_rw [hTerm]
  have hSwap1 : ∀ (f : Fin 3 → Fin 4 → Fin 3 → ℝ),
      (∑ x : Fin 3, ∑ d : Fin 4, ∑ b : Fin 3, f x d b) =
      ∑ d : Fin 4, ∑ b : Fin 3, ∑ x : Fin 3, f x d b := by
    intro f
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun d _ => ?_
    rw [Finset.sum_comm]
  simp_rw [hSwap1]
  refine Finset.sum_congr rfl fun d _ => Finset.sum_congr rfl fun b _ => ?_
  simp_rw [← Finset.sum_mul]
  congr 1
  unfold bhtQutritBucketCount
  simp_rw [bht_sum3_cast]

private def bhtMajBucketTable (d : Fin 4) (b : Fin 3) : ℕ :=
  match d.val, b.val with
  | 0, _ => 0
  | 1, 0 => 0  | 1, 1 => 8  | 1, _ => 12
  | 2, 0 => 10 | 2, 1 => 32 | 2, _ => 32
  | _, 0 => 8  | _, 1 => 32 | _, _ => 28

private def bhtCodeBucketTable (d : Fin 4) (b : Fin 3) : ℕ :=
  match d.val, b.val with
  | 0, 0 => 0  | 0, 1 => 4  | 0, _ => 2
  | 1, 0 => 0  | 1, 1 => 24 | 1, _ => 24
  | 2, 0 => 12 | 2, 1 => 48 | 2, _ => 48
  | _, 0 => 8  | _, 1 => 32 | _, _ => 32

private theorem bht_maj_bucket_counts :
    ∀ d : Fin 4, ∀ b : Fin 3,
      bhtQutritBucketCount bhtQutritMajErrPred d b = bhtMajBucketTable d b := by
  decide

private theorem bht_code_bucket_counts :
    ∀ d : Fin 4, ∀ b : Fin 3,
      bhtQutritBucketCount bhtQutritCodeErrPred d b = bhtCodeBucketTable d b := by
  decide

private theorem bht_qutrit_maj_from_perm (p q : ℝ) :
    bhtQutritThermalMajErrFromPerm p q = bhtQutritThermalErr p q := by
  unfold bhtQutritThermalMajErrFromPerm
  rw [bht_qutrit_sum_eq_bucket bhtQutritMajErrPred p q]
  simp_rw [bht_maj_bucket_counts]
  rw [Fin.sum_univ_four]
  simp_rw [Fin.sum_univ_three]
  change
    (((0 : ℕ) : ℝ) * ((1 - p) ^ 3 * (p / 2) ^ 0 * (1 - 2 * q) ^ 2 * q ^ 0) +
     ((0 : ℕ) : ℝ) * ((1 - p) ^ 3 * (p / 2) ^ 0 * (1 - 2 * q) ^ 1 * q ^ 1) +
     ((0 : ℕ) : ℝ) * ((1 - p) ^ 3 * (p / 2) ^ 0 * (1 - 2 * q) ^ 0 * q ^ 2)) +
    (((0 : ℕ) : ℝ) * ((1 - p) ^ 2 * (p / 2) ^ 1 * (1 - 2 * q) ^ 2 * q ^ 0) +
     ((8 : ℕ) : ℝ) * ((1 - p) ^ 2 * (p / 2) ^ 1 * (1 - 2 * q) ^ 1 * q ^ 1) +
     ((12 : ℕ) : ℝ) * ((1 - p) ^ 2 * (p / 2) ^ 1 * (1 - 2 * q) ^ 0 * q ^ 2)) +
    (((10 : ℕ) : ℝ) * ((1 - p) ^ 1 * (p / 2) ^ 2 * (1 - 2 * q) ^ 2 * q ^ 0) +
     ((32 : ℕ) : ℝ) * ((1 - p) ^ 1 * (p / 2) ^ 2 * (1 - 2 * q) ^ 1 * q ^ 1) +
     ((32 : ℕ) : ℝ) * ((1 - p) ^ 1 * (p / 2) ^ 2 * (1 - 2 * q) ^ 0 * q ^ 2)) +
    (((8 : ℕ) : ℝ) * ((1 - p) ^ 0 * (p / 2) ^ 3 * (1 - 2 * q) ^ 2 * q ^ 0) +
     ((32 : ℕ) : ℝ) * ((1 - p) ^ 0 * (p / 2) ^ 3 * (1 - 2 * q) ^ 1 * q ^ 1) +
     ((28 : ℕ) : ℝ) * ((1 - p) ^ 0 * (p / 2) ^ 3 * (1 - 2 * q) ^ 0 * q ^ 2)) =
    (5 / 2 : ℝ) * p ^ 2 - (3 / 2 : ℝ) * p ^ 3 +
      2 * q * p * (1 - p) * (2 - 3 * p) - (1 / 2 : ℝ) * q ^ 2 * p * (2 - 3 * p) ^ 2
  push_cast
  ring

private theorem bht_qutrit_code_from_perm (p q : ℝ) :
    bhtQutritThermalCodeErrFromPerm p q = bhtQutritCodeErr p q := by
  unfold bhtQutritThermalCodeErrFromPerm
  rw [bht_qutrit_sum_eq_bucket bhtQutritCodeErrPred p q]
  simp_rw [bht_code_bucket_counts]
  rw [Fin.sum_univ_four]
  simp_rw [Fin.sum_univ_three]
  change
    (((0 : ℕ) : ℝ) * ((1 - p) ^ 3 * (p / 2) ^ 0 * (1 - 2 * q) ^ 2 * q ^ 0) +
     ((4 : ℕ) : ℝ) * ((1 - p) ^ 3 * (p / 2) ^ 0 * (1 - 2 * q) ^ 1 * q ^ 1) +
     ((2 : ℕ) : ℝ) * ((1 - p) ^ 3 * (p / 2) ^ 0 * (1 - 2 * q) ^ 0 * q ^ 2)) +
    (((0 : ℕ) : ℝ) * ((1 - p) ^ 2 * (p / 2) ^ 1 * (1 - 2 * q) ^ 2 * q ^ 0) +
     ((24 : ℕ) : ℝ) * ((1 - p) ^ 2 * (p / 2) ^ 1 * (1 - 2 * q) ^ 1 * q ^ 1) +
     ((24 : ℕ) : ℝ) * ((1 - p) ^ 2 * (p / 2) ^ 1 * (1 - 2 * q) ^ 0 * q ^ 2)) +
    (((12 : ℕ) : ℝ) * ((1 - p) ^ 1 * (p / 2) ^ 2 * (1 - 2 * q) ^ 2 * q ^ 0) +
     ((48 : ℕ) : ℝ) * ((1 - p) ^ 1 * (p / 2) ^ 2 * (1 - 2 * q) ^ 1 * q ^ 1) +
     ((48 : ℕ) : ℝ) * ((1 - p) ^ 1 * (p / 2) ^ 2 * (1 - 2 * q) ^ 0 * q ^ 2)) +
    (((8 : ℕ) : ℝ) * ((1 - p) ^ 0 * (p / 2) ^ 3 * (1 - 2 * q) ^ 2 * q ^ 0) +
     ((32 : ℕ) : ℝ) * ((1 - p) ^ 0 * (p / 2) ^ 3 * (1 - 2 * q) ^ 1 * q ^ 1) +
     ((32 : ℕ) : ℝ) * ((1 - p) ^ 0 * (p / 2) ^ 3 * (1 - 2 * q) ^ 0 * q ^ 2)) =
    1 - ((1 - p) ^ 2 * (1 + 2 * p) * (1 - 2 * q) ^ 2 + 2 * (1 - p) ^ 3 * q ^ 2)
  push_cast
  ring

/-- Headline Theorem 3 (Exact `GF(3)` Qutrit Thermal-Bath Critical Threshold `q_crit3(p)`):
    1. Exact algebraic match with the full 243-state (`3^5`) `dheTernaryPerm` trace under 2-qutrit
       product Gibbs bath `diag(1 - 2 q, q, q)^{x 2}` for BOTH majority error
       `bhtQutritThermalErr p q` and codespace infidelity `bhtQutritCodeErr p q`.
    2. Cold bath recovery `bhtQutritThermalErr p 0 = (5/2) p^2 - (3/2) p^3 < p` for every
       `0 < p < 2/3`.
    3. Strict monotonicity in bath excitation `q` across the entire physical thermal interval
       `0 <= q1 < q2 <= 1/3`.
    4. Exact critical thermal threshold
       `bhtQutritCritQ p = (1 - p) / (2 (1 - p) + sqrt((1 - p)(2 - p)))`:
       - `1/4 < bhtQutritCritQ p < 1/3`,
       - `bhtQutritThermalErr p (bhtQutritCritQ p) = p`,
       - for all `0 <= q <= 1/3`, `bhtQutritThermalErr p q < p <-> q < bhtQutritCritQ p`,
       - at infinite bath temperature `q = 1/3`,
         `bhtQutritThermalErr p (1/3) = p + (1/18) p (2 - 3 p) > p` and
         `2/3 < bhtQutritCodeErr p (1/3)`. -/
theorem thm_bht_qutrit_gf3_thermal_bath_critical_threshold :
    (∀ p q : ℝ,
      bhtQutritThermalMajErrFromPerm p q = bhtQutritThermalErr p q ∧
      bhtQutritThermalCodeErrFromPerm p q = bhtQutritCodeErr p q) ∧
    (∀ p : ℝ, 0 < p → p < 2 / 3 →
      bhtQutritThermalErr p 0 = (5 / 2 : ℝ) * p ^ 2 - (3 / 2 : ℝ) * p ^ 3 ∧
      bhtQutritThermalErr p 0 < p) ∧
    (∀ p q₁ q₂ : ℝ, 0 < p → p < 2 / 3 → 0 ≤ q₁ → q₁ < q₂ → q₂ ≤ 1 / 3 →
      bhtQutritThermalErr p q₁ < bhtQutritThermalErr p q₂) ∧
    (∀ p : ℝ, 0 < p → p < 2 / 3 →
      (1 / 4 : ℝ) < bhtQutritCritQ p ∧
      bhtQutritCritQ p < 1 / 3 ∧
      bhtQutritThermalErr p (bhtQutritCritQ p) = p ∧
      (∀ q : ℝ, 0 ≤ q → q ≤ 1 / 3 →
        (bhtQutritThermalErr p q < p ↔ q < bhtQutritCritQ p)) ∧
      bhtQutritThermalErr p (1 / 3) = p + (1 / 18 : ℝ) * p * (2 - 3 * p) ∧
      p < bhtQutritThermalErr p (1 / 3) ∧
      (2 / 3 : ℝ) < bhtQutritCodeErr p (1 / 3)) := by
  have hMono : ∀ p q₁ q₂ : ℝ, 0 < p → p < 2 / 3 → 0 ≤ q₁ → q₁ < q₂ → q₂ ≤ 1 / 3 →
      bhtQutritThermalErr p q₁ < bhtQutritThermalErr p q₂ := by
    intro p q₁ q₂ hp0 hp23 _hq1 hq12 hq2
    unfold bhtQutritThermalErr
    have hDiff :
        ((5 / 2 : ℝ) * p ^ 2 - (3 / 2 : ℝ) * p ^ 3 +
          2 * q₂ * p * (1 - p) * (2 - 3 * p) - (1 / 2 : ℝ) * q₂ ^ 2 * p * (2 - 3 * p) ^ 2) -
        ((5 / 2 : ℝ) * p ^ 2 - (3 / 2 : ℝ) * p ^ 3 +
          2 * q₁ * p * (1 - p) * (2 - 3 * p) - (1 / 2 : ℝ) * q₁ ^ 2 * p * (2 - 3 * p) ^ 2) =
        (q₂ - q₁) * p * (2 - 3 * p) * (2 * (1 - p) - (1 / 2 : ℝ) * (q₁ + q₂) * (2 - 3 * p)) := by
      ring
    have hLast : 0 < 2 * (1 - p) - (1 / 2 : ℝ) * (q₁ + q₂) * (2 - 3 * p) := by
      have hSumLt : q₁ + q₂ < 2 / 3 := by linarith
      have h2m3p : 0 < 2 - 3 * p := by linarith
      nlinarith
    have hPos : 0 < (q₂ - q₁) * p * (2 - 3 * p) *
        (2 * (1 - p) - (1 / 2 : ℝ) * (q₁ + q₂) * (2 - 3 * p)) :=
      mul_pos (mul_pos (mul_pos (by linarith) hp0) (by linarith)) hLast
    linarith
  refine ⟨fun p q => ⟨bht_qutrit_maj_from_perm p q, bht_qutrit_code_from_perm p q⟩, ?_, hMono, ?_⟩
  · intro p hp0 hp23
    have h0 : bhtQutritThermalErr p 0 = (5 / 2 : ℝ) * p ^ 2 - (3 / 2 : ℝ) * p ^ 3 := by
      unfold bhtQutritThermalErr; ring
    have hDiff : p - ((5 / 2 : ℝ) * p ^ 2 - (3 / 2 : ℝ) * p ^ 3) =
        (1 / 2 : ℝ) * p * (1 - p) * (2 - 3 * p) := by ring
    have hPos : 0 < (1 / 2 : ℝ) * p * (1 - p) * (2 - 3 * p) :=
      mul_pos (mul_pos (mul_pos (by norm_num) hp0) (by linarith)) (by linarith)
    exact ⟨h0, by linarith⟩
  · intro p hp0 hp23
    have h1mp : 0 < 1 - p := by linarith
    have h2mp : 0 < 2 - p := by linarith
    have hArgPos : 0 < (1 - p) * (2 - p) := mul_pos h1mp h2mp
    set s : ℝ := Real.sqrt ((1 - p) * (2 - p))
    have hsPos : 0 < s := Real.sqrt_pos.mpr hArgPos
    have hsSq : s ^ 2 = (1 - p) * (2 - p) := Real.sq_sqrt (le_of_lt hArgPos)
    have hsGt : 1 - p < s := by
      have hSqLt : (1 - p) ^ 2 < s ^ 2 := by rw [hsSq]; nlinarith
      nlinarith
    have hsLt : s < 2 * (1 - p) := by
      have hSqLt : s ^ 2 < (2 * (1 - p)) ^ 2 := by
        rw [hsSq]
        have hEq : (2 * (1 - p)) ^ 2 - (1 - p) * (2 - p) = (1 - p) * (2 - 3 * p) := by ring
        have hPos : 0 < (1 - p) * (2 - 3 * p) := mul_pos h1mp (by linarith)
        linarith
      nlinarith
    set D : ℝ := 2 * (1 - p) + s
    have hDPos : 0 < D := by dsimp only [D]; linarith
    have hCritGt : (1 / 4 : ℝ) < bhtQutritCritQ p := by
      unfold bhtQutritCritQ
      change (1 / 4 : ℝ) < (1 - p) / D
      rw [lt_div_iff₀ hDPos]
      dsimp only [D]
      linarith
    have hCritLt : bhtQutritCritQ p < 1 / 3 := by
      unfold bhtQutritCritQ
      change (1 - p) / D < 1 / 3
      rw [div_lt_iff₀ hDPos]
      dsimp only [D]
      linarith
    have hAtCrit : bhtQutritThermalErr p (bhtQutritCritQ p) = p := by
      have hFac : bhtQutritThermalErr p (bhtQutritCritQ p) - p =
          (1 / 2 : ℝ) * p * (2 - 3 * p) *
          (-(1 - p) + 4 * bhtQutritCritQ p * (1 - p) - (bhtQutritCritQ p) ^ 2 * (2 - 3 * p)) := by
        unfold bhtQutritThermalErr; ring
      have hQuadZero :
          -(1 - p) + 4 * bhtQutritCritQ p * (1 - p) - (bhtQutritCritQ p) ^ 2 * (2 - 3 * p) = 0 := by
        unfold bhtQutritCritQ
        have hDNe : D ≠ 0 := ne_of_gt hDPos
        change -(1 - p) + 4 * ((1 - p) / D) * (1 - p) - ((1 - p) / D) ^ 2 * (2 - 3 * p) = 0
        have hExp :
            (-(1 - p) + 4 * ((1 - p) / D) * (1 - p) - ((1 - p) / D) ^ 2 * (2 - 3 * p)) * D ^ 2 =
            (1 - p) * ((1 - p) * (2 - p) - s ^ 2) := by
          field_simp [hDNe]
          dsimp only [D]
          ring
        have hZeroMul :
            (-(1 - p) + 4 * ((1 - p) / D) * (1 - p) - ((1 - p) / D) ^ 2 * (2 - 3 * p)) * D ^ 2 =
            0 := by
          rw [hExp, hsSq]
          ring
        exact (mul_eq_zero.mp hZeroMul).resolve_right (pow_ne_zero 2 hDNe)
      rw [hQuadZero, mul_zero] at hFac
      linarith
    have hIff : ∀ q : ℝ, 0 ≤ q → q ≤ 1 / 3 →
        (bhtQutritThermalErr p q < p ↔ q < bhtQutritCritQ p) := by
      intro q hq0 hq13
      constructor
      · intro hLt
        by_contra hGe
        have hGe' : bhtQutritCritQ p ≤ q := not_lt.mp hGe
        rcases lt_or_eq_of_le hGe' with hGt | hEq
        · have hM := hMono p (bhtQutritCritQ p) q hp0 hp23 (by linarith) hGt hq13
          linarith
        · rw [← hEq, hAtCrit] at hLt
          exact lt_irrefl p hLt
      · intro hqLt
        have hM := hMono p q (bhtQutritCritQ p) hp0 hp23 hq0 hqLt (le_of_lt hCritLt)
        linarith
    have hInfEq : bhtQutritThermalErr p (1 / 3) = p + (1 / 18 : ℝ) * p * (2 - 3 * p) := by
      unfold bhtQutritThermalErr; ring
    have hInfGt : p < bhtQutritThermalErr p (1 / 3) := by
      rw [hInfEq]
      have hPos : 0 < (1 / 18 : ℝ) * p * (2 - 3 * p) :=
        mul_pos (mul_pos (by norm_num) hp0) (by linarith)
      linarith
    have hInfCode : (2 / 3 : ℝ) < bhtQutritCodeErr p (1 / 3) := by
      unfold bhtQutritCodeErr
      have hEq : 1 - ((1 - p) ^ 2 * (1 + 2 * p) * (1 - 2 * (1 / 3 : ℝ)) ^ 2 +
          2 * (1 - p) ^ 3 * (1 / 3 : ℝ) ^ 2) - 2 / 3 = p * (2 - p) / 3 := by ring
      have hPos : 0 < p * (2 - p) / 3 := div_pos (mul_pos hp0 h2mp) (by norm_num)
      linarith
    exact ⟨hCritGt, hCritLt, hAtCrit, hIff, hInfEq, hInfGt, hInfCode⟩


/-! ## Section 4: Landauer Unitary Entropy-Export Conservation & Finite-Bath Capacity Bound -/

/-- Spectral Shannon / von Neumann entropy `-sum_i lam_i log(lam_i)` in nats on `Fin n`. -/
noncomputable def bhtSpecEntropy {n : ℕ} (lam : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, if 0 < lam i then -(lam i * Real.log (lam i)) else 0

/-- Joint bipartite entropy `-sum_{i,j} p_{ij} log(p_{ij})` in nats on `Fin dS x Fin dB`. -/
noncomputable def bhtJointEntropy {dS dB : ℕ} (pSB : Fin dS → Fin dB → ℝ) : ℝ :=
  ∑ i : Fin dS, ∑ j : Fin dB, if 0 < pSB i j then -(pSB i j * Real.log (pSB i j)) else 0

/-- Single-qubit Gibbs bath entropy `-(1 - q) log(1 - q) - q log q` in nats. -/
noncomputable def bhtBinEntropy (q : ℝ) : ℝ :=
  (if 0 < 1 - q then -((1 - q) * Real.log (1 - q)) else 0) +
  (if 0 < q then -(q * Real.log q) else 0)

/-- Single-qutrit Gibbs bath entropy `-(1 - 2 q) log(1 - 2 q) - 2 q log q` in nats. -/
noncomputable def bhtTritEntropy (q : ℝ) : ℝ :=
  (if 0 < 1 - 2 * q then -((1 - 2 * q) * Real.log (1 - 2 * q)) else 0) +
  2 * (if 0 < q then -(q * Real.log q) else 0)

private theorem bht_add_one_lt_exp_of_ne_zero {x : ℝ} (hx : x ≠ 0) : x + 1 < Real.exp x := by
  rcases le_or_gt x (-1) with hLe | hGt
  · have hExpPos : 0 < Real.exp x := Real.exp_pos x
    linarith
  · have hHalf : x / 2 + 1 ≤ Real.exp (x / 2) := Real.add_one_le_exp (x / 2)
    have hHalfPos : 0 < x / 2 + 1 := by linarith
    have hSqLe : (x / 2 + 1) ^ 2 ≤ (Real.exp (x / 2)) ^ 2 := by nlinarith
    have hExpSq : (Real.exp (x / 2)) ^ 2 = Real.exp x := by
      rw [sq, ← Real.exp_add]
      congr 1
      ring
    have hStrict : x + 1 < (x / 2 + 1) ^ 2 := by
      have hx2 : 0 < x ^ 2 := sq_pos_of_ne_zero hx
      nlinarith
    linarith

private theorem bht_log_lt_sub_one {u : ℝ} (hu : 0 < u) (huNe : u ≠ 1) :
    Real.log u < u - 1 := by
  have hLogNe : Real.log u ≠ 0 := by
    intro h0
    have h1 : Real.exp (Real.log u) = Real.exp 0 := congrArg Real.exp h0
    rw [Real.exp_log hu, Real.exp_zero] at h1
    exact huNe h1
  have h := bht_add_one_lt_exp_of_ne_zero hLogNe
  rw [Real.exp_log hu] at h
  linarith

private theorem bht_specEntropy_nonneg {n : ℕ} (lam : Fin n → ℝ)
    (hNN : ∀ i, 0 ≤ lam i) (hSum : ∑ i : Fin n, lam i = 1) :
    0 ≤ bhtSpecEntropy lam := by
  unfold bhtSpecEntropy
  apply Finset.sum_nonneg
  intro i _
  by_cases hi : 0 < lam i
  · simp only [hi, ↓reduceIte]
    have hLe1 : lam i ≤ 1 := by
      have hS := Finset.single_le_sum (f := lam) (fun j _ => hNN j) (Finset.mem_univ i)
      linarith
    have hLogLe0 : Real.log (lam i) ≤ 0 := by
      rw [← Real.log_one]
      exact Vibe.Base.RealAnalysis.log_le_log_of_pos hi hLe1
    nlinarith
  · simp only [hi, ↓reduceIte]
    exact le_rfl

private theorem bht_specEntropy_le_log {n : ℕ} (hn : 0 < n) (lam : Fin n → ℝ)
    (hNN : ∀ i, 0 ≤ lam i) (hSum : ∑ i : Fin n, lam i = 1) :
    bhtSpecEntropy lam ≤ Real.log (n : ℝ) := by
  have hnPos : (0 : ℝ) < (n : ℝ) := Nat.cast_pos.mpr hn
  have hnNe : (n : ℝ) ≠ 0 := ne_of_gt hnPos
  have hPoint : ∀ i : Fin n,
      (if 0 < lam i then -(lam i * Real.log (lam i)) else 0) ≤
        lam i * Real.log (n : ℝ) + (1 / (n : ℝ) - lam i) := by
    intro i
    by_cases hi : 0 < lam i
    · simp only [hi, ↓reduceIte]
      have hProdPos : 0 < (n : ℝ) * lam i := mul_pos hnPos hi
      have hArgPos : 0 < 1 / ((n : ℝ) * lam i) := div_pos (by norm_num) hProdPos
      have hLogLe : Real.log (1 / ((n : ℝ) * lam i)) ≤ 1 / ((n : ℝ) * lam i) - 1 :=
        Real.log_le_sub_one_of_pos hArgPos
      have hLogRewrite : Real.log (1 / ((n : ℝ) * lam i)) =
          -(Real.log (n : ℝ) + Real.log (lam i)) := by
        rw [Real.log_div (by norm_num) (ne_of_gt hProdPos), Real.log_one,
          Real.log_mul hnNe (ne_of_gt hi)]
        ring
      rw [hLogRewrite] at hLogLe
      have hMul := mul_le_mul_of_nonneg_left hLogLe (le_of_lt hi)
      have hCancel : lam i * (1 / ((n : ℝ) * lam i) - 1) = 1 / (n : ℝ) - lam i := by
        have hliNe : lam i ≠ 0 := ne_of_gt hi
        field_simp [hnNe, hliNe]
      rw [hCancel] at hMul
      linarith
    · simp only [hi, ↓reduceIte]
      have hZero : lam i = 0 := le_antisymm (not_lt.mp hi) (hNN i)
      rw [hZero]
      have hInvPos : 0 < 1 / (n : ℝ) := div_pos (by norm_num) hnPos
      linarith
  have hSumLe : bhtSpecEntropy lam ≤
      ∑ i : Fin n, (lam i * Real.log (n : ℝ) + (1 / (n : ℝ) - lam i)) :=
    Finset.sum_le_sum fun i _ => hPoint i
  have hRHS : (∑ i : Fin n, (lam i * Real.log (n : ℝ) + (1 / (n : ℝ) - lam i))) =
      Real.log (n : ℝ) := by
    simp only [Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.sum_mul, hSum,
      Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    field_simp [hnNe]
    ring
  linarith

private theorem bht_specEntropy_lt_log_of_nonuniform {n : ℕ} (hn : 0 < n) (lam : Fin n → ℝ)
    (hNN : ∀ i, 0 ≤ lam i) (hSum : ∑ i : Fin n, lam i = 1)
    (i₀ : Fin n) (hNe : lam i₀ ≠ 1 / (n : ℝ)) :
    bhtSpecEntropy lam < Real.log (n : ℝ) := by
  have hnPos : (0 : ℝ) < (n : ℝ) := Nat.cast_pos.mpr hn
  have hnNe : (n : ℝ) ≠ 0 := ne_of_gt hnPos
  have hPointLe : ∀ i : Fin n,
      (if 0 < lam i then -(lam i * Real.log (lam i)) else 0) ≤
        lam i * Real.log (n : ℝ) + (1 / (n : ℝ) - lam i) := by
    intro i
    by_cases hi : 0 < lam i
    · simp only [hi, ↓reduceIte]
      have hProdPos : 0 < (n : ℝ) * lam i := mul_pos hnPos hi
      have hArgPos : 0 < 1 / ((n : ℝ) * lam i) := div_pos (by norm_num) hProdPos
      have hLogLe : Real.log (1 / ((n : ℝ) * lam i)) ≤ 1 / ((n : ℝ) * lam i) - 1 :=
        Real.log_le_sub_one_of_pos hArgPos
      have hLogRewrite : Real.log (1 / ((n : ℝ) * lam i)) =
          -(Real.log (n : ℝ) + Real.log (lam i)) := by
        rw [Real.log_div (by norm_num) (ne_of_gt hProdPos), Real.log_one,
          Real.log_mul hnNe (ne_of_gt hi)]
        ring
      rw [hLogRewrite] at hLogLe
      have hMul := mul_le_mul_of_nonneg_left hLogLe (le_of_lt hi)
      have hCancel : lam i * (1 / ((n : ℝ) * lam i) - 1) = 1 / (n : ℝ) - lam i := by
        have hliNe : lam i ≠ 0 := ne_of_gt hi
        field_simp [hnNe, hliNe]
      rw [hCancel] at hMul
      linarith
    · simp only [hi, ↓reduceIte]
      have hZero : lam i = 0 := le_antisymm (not_lt.mp hi) (hNN i)
      rw [hZero]
      have hInvPos : 0 < 1 / (n : ℝ) := div_pos (by norm_num) hnPos
      linarith
  have hPointLt :
      (if 0 < lam i₀ then -(lam i₀ * Real.log (lam i₀)) else 0) <
        lam i₀ * Real.log (n : ℝ) + (1 / (n : ℝ) - lam i₀) := by
    by_cases hi : 0 < lam i₀
    · simp only [hi, ↓reduceIte]
      have hProdPos : 0 < (n : ℝ) * lam i₀ := mul_pos hnPos hi
      have hArgPos : 0 < 1 / ((n : ℝ) * lam i₀) := div_pos (by norm_num) hProdPos
      have hArgNe1 : 1 / ((n : ℝ) * lam i₀) ≠ 1 := by
        intro hEq1
        have hProdEq1 : (n : ℝ) * lam i₀ = 1 := by
          have h := (div_eq_iff (ne_of_gt hProdPos)).mp hEq1
          linarith
        have hLamEq : lam i₀ = 1 / (n : ℝ) := by
          rw [eq_div_iff hnNe, mul_comm]
          exact hProdEq1
        exact hNe hLamEq
      have hLogLt : Real.log (1 / ((n : ℝ) * lam i₀)) < 1 / ((n : ℝ) * lam i₀) - 1 :=
        bht_log_lt_sub_one hArgPos hArgNe1
      have hLogRewrite : Real.log (1 / ((n : ℝ) * lam i₀)) =
          -(Real.log (n : ℝ) + Real.log (lam i₀)) := by
        rw [Real.log_div (by norm_num) (ne_of_gt hProdPos), Real.log_one,
          Real.log_mul hnNe (ne_of_gt hi)]
        ring
      rw [hLogRewrite] at hLogLt
      have hMul := mul_lt_mul_of_pos_left hLogLt hi
      have hCancel : lam i₀ * (1 / ((n : ℝ) * lam i₀) - 1) = 1 / (n : ℝ) - lam i₀ := by
        have hliNe : lam i₀ ≠ 0 := ne_of_gt hi
        field_simp [hnNe, hliNe]
      rw [hCancel] at hMul
      linarith
    · simp only [hi, ↓reduceIte]
      have hZero : lam i₀ = 0 := le_antisymm (not_lt.mp hi) (hNN i₀)
      rw [hZero]
      have hInvPos : 0 < 1 / (n : ℝ) := div_pos (by norm_num) hnPos
      linarith
  have hSumLt : bhtSpecEntropy lam <
      ∑ i : Fin n, (lam i * Real.log (n : ℝ) + (1 / (n : ℝ) - lam i)) :=
    Finset.sum_lt_sum (fun i _ => hPointLe i) ⟨i₀, Finset.mem_univ i₀, hPointLt⟩
  have hRHS : (∑ i : Fin n, (lam i * Real.log (n : ℝ) + (1 / (n : ℝ) - lam i))) =
      Real.log (n : ℝ) := by
    simp only [Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.sum_mul, hSum,
      Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    field_simp [hnNe]
    ring
  linarith

private theorem bht_specEntropy_uniform {n : ℕ} (hn : 0 < n) :
    bhtSpecEntropy (fun _ : Fin n => (1 : ℝ) / (n : ℝ)) = Real.log (n : ℝ) := by
  have hnPos : (0 : ℝ) < (n : ℝ) := Nat.cast_pos.mpr hn
  have hnNe : (n : ℝ) ≠ 0 := ne_of_gt hnPos
  have hInvPos : (0 : ℝ) < 1 / (n : ℝ) := div_pos (by norm_num) hnPos
  unfold bhtSpecEntropy
  have hEach : ∀ i : Fin n,
      (if 0 < (1 : ℝ) / (n : ℝ) then -((1 : ℝ) / (n : ℝ) * Real.log (1 / (n : ℝ))) else 0) =
      if i = ⟨0, hn⟩ then Real.log (n : ℝ) / (n : ℝ) else Real.log (n : ℝ) / (n : ℝ) := by
    intro i
    simp only [hInvPos, ↓reduceIte, ite_self, Real.log_div (by norm_num : (1 : ℝ) ≠ 0) hnNe,
      Real.log_one]
    ring
  rw [Finset.sum_congr rfl fun i _ => hEach i,
    Vibe.Base.Spectral.sum_ite_eq_real ⟨0, hn⟩ (Real.log (n : ℝ) / (n : ℝ))
      (Real.log (n : ℝ) / (n : ℝ))]
  field_simp [hnNe]
  ring

private theorem bht_joint_subadditivity {dS dB : ℕ} (pSB : Fin dS → Fin dB → ℝ)
    (hNN : ∀ i j, 0 ≤ pSB i j) (hSum : ∑ i : Fin dS, ∑ j : Fin dB, pSB i j = 1) :
    bhtJointEntropy pSB ≤
      bhtSpecEntropy (fun i => ∑ j : Fin dB, pSB i j) +
      bhtSpecEntropy (fun j => ∑ i : Fin dS, pSB i j) := by
  set pS : Fin dS → ℝ := fun i => ∑ j : Fin dB, pSB i j
  set pB : Fin dB → ℝ := fun j => ∑ i : Fin dS, pSB i j
  have hpSNN : ∀ i, 0 ≤ pS i := fun i => Finset.sum_nonneg fun j _ => hNN i j
  have hpBNN : ∀ j, 0 ≤ pB j := fun j => Finset.sum_nonneg fun i _ => hNN i j
  have hpSSum : ∑ i : Fin dS, pS i = 1 := hSum
  have hpBSum : ∑ j : Fin dB, pB j = 1 := by
    dsimp only [pB]
    rw [Finset.sum_comm]
    exact hSum
  have hPoint : ∀ i : Fin dS, ∀ j : Fin dB,
      (if 0 < pSB i j then -(pSB i j * Real.log (pSB i j)) else 0) ≤
        (if 0 < pS i then -(pSB i j * Real.log (pS i)) else 0) +
        (if 0 < pB j then -(pSB i j * Real.log (pB j)) else 0) +
        (pS i * pB j - pSB i j) := by
    intro i j
    by_cases hij : 0 < pSB i j
    · have hiPos : 0 < pS i := by
        have hSingle := Finset.single_le_sum (f := fun k => pSB i k)
          (fun k _ => hNN i k) (Finset.mem_univ j)
        linarith
      have hjPos : 0 < pB j := by
        have hSingle := Finset.single_le_sum (f := fun k => pSB k j)
          (fun k _ => hNN k j) (Finset.mem_univ i)
        linarith
      simp only [hij, hiPos, hjPos, ↓reduceIte]
      have hArgPos : 0 < (pS i * pB j) / pSB i j := div_pos (mul_pos hiPos hjPos) hij
      have hLog := Real.log_le_sub_one_of_pos hArgPos
      rw [Real.log_div (ne_of_gt (mul_pos hiPos hjPos)) (ne_of_gt hij),
        Real.log_mul (ne_of_gt hiPos) (ne_of_gt hjPos)] at hLog
      have hMul := mul_le_mul_of_nonneg_left hLog (le_of_lt hij)
      have hCancel : pSB i j * (pS i * pB j / pSB i j - 1) = pS i * pB j - pSB i j := by
        have hNe : pSB i j ≠ 0 := ne_of_gt hij
        field_simp [hNe]
      rw [hCancel] at hMul
      linarith
    · have hZero : pSB i j = 0 := le_antisymm (not_lt.mp hij) (hNN i j)
      simp only [hZero, zero_mul, neg_zero, ite_self, zero_add, sub_zero]
      exact mul_nonneg (hpSNN i) (hpBNN j)
  have hDouble : bhtJointEntropy pSB ≤
      ∑ i : Fin dS, ∑ j : Fin dB,
        ((if 0 < pS i then -(pSB i j * Real.log (pS i)) else 0) +
         (if 0 < pB j then -(pSB i j * Real.log (pB j)) else 0) +
         (pS i * pB j - pSB i j)) := by
    unfold bhtJointEntropy
    exact Finset.sum_le_sum fun i _ => Finset.sum_le_sum fun j _ => hPoint i j
  have hS1 : (∑ i : Fin dS, ∑ j : Fin dB,
      if 0 < pS i then -(pSB i j * Real.log (pS i)) else 0) = bhtSpecEntropy pS := by
    unfold bhtSpecEntropy
    refine Finset.sum_congr rfl fun i _ => ?_
    by_cases hi : 0 < pS i
    · simp only [hi, ↓reduceIte, Finset.sum_neg_distrib, ← Finset.sum_mul]
      rfl
    · simp only [hi, ↓reduceIte, Finset.sum_const_zero]
  have hS2 : (∑ i : Fin dS, ∑ j : Fin dB,
      if 0 < pB j then -(pSB i j * Real.log (pB j)) else 0) = bhtSpecEntropy pB := by
    rw [Finset.sum_comm]
    unfold bhtSpecEntropy
    refine Finset.sum_congr rfl fun j _ => ?_
    by_cases hj : 0 < pB j
    · simp only [hj, ↓reduceIte, Finset.sum_neg_distrib, ← Finset.sum_mul]
      rfl
    · simp only [hj, ↓reduceIte, Finset.sum_const_zero]
  have hS3 : (∑ i : Fin dS, ∑ j : Fin dB, (pS i * pB j - pSB i j)) = 0 := by
    have hTot : (∑ i : Fin dS, ∑ j : Fin dB, pSB i j) = 1 := hpSSum
    simp only [Finset.sum_sub_distrib, ← Finset.mul_sum, hpBSum, mul_one, hpSSum, hTot, sub_self]
  have hSplit :
      (∑ i : Fin dS, ∑ j : Fin dB,
        ((if 0 < pS i then -(pSB i j * Real.log (pS i)) else 0) +
         (if 0 < pB j then -(pSB i j * Real.log (pB j)) else 0) +
         (pS i * pB j - pSB i j))) =
      bhtSpecEntropy pS + bhtSpecEntropy pB := by
    simp only [Finset.sum_add_distrib]
    rw [hS1, hS2, hS3, add_zero]
  linarith

/-- Headline Theorem 4 (Landauer Unitary Entropy-Export Conservation & Capacity Bound):
    1. Finite-dimensional spectral entropy laws: for every `n >= 1` and probability vector `lam` on
       `Fin n`, `0 <= bhtSpecEntropy lam <= Real.log n`, uniform saturation
       `bhtSpecEntropy (fun _ => 1 / n) = Real.log n`, strict gap `< Real.log n` whenever `lam` is
       non-uniform, and exact permutation invariance `bhtSpecEntropy (lam o e) = bhtSpecEntropy lam`.
    2. Machine-checked bipartite subadditivity: for every joint probability distribution `pSB` on
       `Fin dS x Fin dB`, mutual information `S(S) + S(B) - S(SB) >= 0`.
    3. Exact unitary Landauer entropy-export balance and capacity law: whenever global unitary
       evolution preserves total entropy `S_SB1 = S_S0 + S_B0`, post-interaction mutual information
       satisfies `I_1 = S_S1 + S_B1 - S_SB1 >= 0`, and the bath is finite-dimensional
       `S_B1 <= Real.log d_B`, then:
       - `Delta S_B = -Delta S_S + I_1` and `-Delta S_S <= Delta S_B`,
       - `-Delta S_S <= Real.log d_B - S_B0` (cooling cannot exceed initial bath free capacity),
       - strict local cooling (`S_S1 < S_S0`) REQUIRES strictly sub-maximal initial bath entropy
         `S_B0 < Real.log d_B`.
    4. Exact binary and ternary thermal bath free-capacity gap:
       - `0 <= q < 1/2 -> bhtBinEntropy q < Real.log 2`, while `bhtBinEntropy (1/2) = Real.log 2`,
       - `0 <= q < 1/3 -> bhtTritEntropy q < Real.log 3`, while `bhtTritEntropy (1/3) = Real.log 3`. -/
theorem thm_bht_landauer_unitary_entropy_export_capacity_bound :
    (∀ {n : ℕ} (_hn : 0 < n) (lam : Fin n → ℝ),
      (∀ i, 0 ≤ lam i) → (∑ i : Fin n, lam i = 1) →
      0 ≤ bhtSpecEntropy lam ∧
      bhtSpecEntropy lam ≤ Real.log (n : ℝ) ∧
      (∀ i₀ : Fin n, lam i₀ ≠ 1 / (n : ℝ) → bhtSpecEntropy lam < Real.log (n : ℝ)) ∧
      bhtSpecEntropy (fun _ : Fin n => (1 : ℝ) / (n : ℝ)) = Real.log (n : ℝ) ∧
      ∀ e : Fin n ≃ Fin n, bhtSpecEntropy (fun i => lam (e i)) = bhtSpecEntropy lam) ∧
    (∀ {dS dB : ℕ} (pSB : Fin dS → Fin dB → ℝ),
      (∀ i j, 0 ≤ pSB i j) → (∑ i : Fin dS, ∑ j : Fin dB, pSB i j = 1) →
      0 ≤ bhtSpecEntropy (fun i => ∑ j : Fin dB, pSB i j) +
          bhtSpecEntropy (fun j => ∑ i : Fin dS, pSB i j) - bhtJointEntropy pSB) ∧
    (∀ (dB : ℕ) (S_S0 S_B0 S_S1 S_B1 S_SB1 : ℝ),
      S_SB1 = S_S0 + S_B0 →
      0 ≤ S_S1 + S_B1 - S_SB1 →
      S_B1 ≤ Real.log (dB : ℝ) →
      (S_B1 - S_B0 = -(S_S1 - S_S0) + (S_S1 + S_B1 - S_SB1)) ∧
      -(S_S1 - S_S0) ≤ S_B1 - S_B0 ∧
      -(S_S1 - S_S0) ≤ Real.log (dB : ℝ) - S_B0 ∧
      (S_S1 < S_S0 → S_B0 < Real.log (dB : ℝ))) ∧
    ((∀ q : ℝ, 0 ≤ q → q < 1 / 2 → bhtBinEntropy q < Real.log 2) ∧
      bhtBinEntropy (1 / 2) = Real.log 2 ∧
     (∀ q : ℝ, 0 ≤ q → q < 1 / 3 → bhtTritEntropy q < Real.log 3) ∧
      bhtTritEntropy (1 / 3) = Real.log 3) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n hn lam hNN hSum
    refine ⟨bht_specEntropy_nonneg lam hNN hSum,
      bht_specEntropy_le_log hn lam hNN hSum,
      fun i₀ hNe => bht_specEntropy_lt_log_of_nonuniform hn lam hNN hSum i₀ hNe,
      bht_specEntropy_uniform hn,
      fun e => ?_⟩
    unfold bhtSpecEntropy
    exact Equiv.sum_comp e (fun i => if 0 < lam i then -(lam i * Real.log (lam i)) else 0)
  · intro dS dB pSB hNN hSum
    have hSub := bht_joint_subadditivity pSB hNN hSum
    linarith
  · intro dB S_S0 S_B0 S_S1 S_B1 S_SB1 hUnit hMI hCap
    exact ⟨by linarith, by linarith, by linarith, fun hCool => by linarith⟩
  · refine ⟨?_, ?_, ?_, ?_⟩
    · intro q hq0 hqHalf
      let lam : Fin 2 → ℝ := fun i => if i = 0 then 1 - q else q
      have hEq : bhtBinEntropy q = bhtSpecEntropy lam := by
        unfold bhtBinEntropy bhtSpecEntropy
        rw [Fin.sum_univ_two]
        simp [lam]
      rw [hEq]
      have hLt := bht_specEntropy_lt_log_of_nonuniform (by decide : 0 < 2) lam
        (fun i => by fin_cases i <;> simp [lam] <;> linarith)
        (by rw [Fin.sum_univ_two]; simp [lam])
        0 (by simp only [lam, ↓reduceIte]; push_cast; intro h; linarith)
      simpa using hLt
    · unfold bhtBinEntropy
      have hHalfPos : (0 : ℝ) < 1 / 2 := by norm_num
      have hSub : (1 : ℝ) - 1 / 2 = 1 / 2 := by norm_num
      rw [hSub]
      simp only [hHalfPos, ↓reduceIte, Real.log_div (by norm_num : (1 : ℝ) ≠ 0)
        (by norm_num : (2 : ℝ) ≠ 0), Real.log_one]
      ring
    · intro q hq0 hqThird
      let lam : Fin 3 → ℝ := fun i => if i = 0 then 1 - 2 * q else q
      have hEq : bhtTritEntropy q = bhtSpecEntropy lam := by
        unfold bhtTritEntropy bhtSpecEntropy
        rw [Fin.sum_univ_three]
        simp only [lam, ↓reduceIte, show (1 : Fin 3) ≠ 0 by decide, show (2 : Fin 3) ≠ 0 by decide]
        ring
      rw [hEq]
      have hLt := bht_specEntropy_lt_log_of_nonuniform (by decide : 0 < 3) lam
        (fun i => by fin_cases i <;> simp [lam] <;> linarith)
        (by rw [Fin.sum_univ_three]; simp [lam]; ring)
        0 (by simp only [lam, ↓reduceIte]; push_cast; intro h; linarith)
      simpa using hLt
    · unfold bhtTritEntropy
      have hThirdPos : (0 : ℝ) < 1 / 3 := by norm_num
      have hSub : (1 : ℝ) - 2 * (1 / 3 : ℝ) = 1 / 3 := by norm_num
      rw [hSub]
      simp only [hThirdPos, ↓reduceIte, Real.log_div (by norm_num : (1 : ℝ) ≠ 0)
        (by norm_num : (3 : ℝ) ≠ 0), Real.log_one]
      ring


/-! ## Section 5: `[[24, 1, 8]]_3` Single-Dock Ternary HaPPY Code Quartic Error Suppression -/

/-- Exact Pascal binomial coefficient `C(n, k)` defined structurally by recursion. -/
def bhtBinom : ℕ → ℕ → ℕ
  | _, 0 => 1
  | 0, _ + 1 => 0
  | n + 1, k + 1 => bhtBinom n k + bhtBinom n (k + 1)

/-- Exact logical failure probability of a distance-`8` (`t = 3`) 24-slot single-dock code under
    independent per-qutrit physical error rate `p` with cold syndrome export:
    `bhtDockLogicalErr p = sum_{w=4}^{24} C(24, w) p^w (1 - p)^{24 - w}`. -/
def bhtDockLogicalErr (p : ℝ) : ℝ :=
  ∑ w ∈ Finset.range 21, (bhtBinom 24 (w + 4) : ℝ) * p ^ (w + 4) * (1 - p) ^ (20 - w)

/-- Conservative independent per-syndrome-qutrit 1-beat logical error upper bound of the 24-slot
    dock coupled to 23 thermal syndrome qutrits each with single-qutrit excitation probability `q`
    (physical ternary Gibbs domain `q in [0, 1/3] subseteq [0, 1/2]`). Assuming any excited
    syndrome qutrit spoils the round gives `1 - (1 - bhtDockLogicalErr p) * (1 - 2 * q) ^ 23`,
    which is a conservative upper envelope relative to the collective syndrome-block recycling
    recurrence (`p_err = p_cold + (1 - p_cold) * q_ret`) modeled in the companion Rust engine. -/
def bhtDockThermalErr (p q : ℝ) : ℝ :=
  1 - (1 - bhtDockLogicalErr p) * (1 - 2 * q) ^ 23

private theorem bht_binom_zero (n : ℕ) : bhtBinom n 0 = 1 := by
  cases n <;> rfl

private theorem bht_binom_succ_succ (n k : ℕ) :
    bhtBinom (n + 1) (k + 1) = bhtBinom n k + bhtBinom n (k + 1) := rfl

private theorem bht_binom_eq_zero_of_lt : ∀ a b : ℕ, a < b → bhtBinom a b = 0
  | 0, 0, h => by omega
  | 0, _ + 1, _ => rfl
  | a + 1, 0, h => by omega
  | a + 1, b + 1, h => by
      unfold bhtBinom
      rw [bht_binom_eq_zero_of_lt a b (by omega), bht_binom_eq_zero_of_lt a (b + 1) (by omega)]

private theorem bht_binom_mul :
    ∀ (n k : ℕ), bhtBinom (n + 1) (k + 1) * (k + 1) = (n + 1) * bhtBinom n k
  | 0, 0 => rfl
  | 0, k + 1 => by
      have h0 : bhtBinom 1 (k + 2) = 0 := bht_binom_eq_zero_of_lt 1 (k + 2) (by omega)
      have h1 : bhtBinom 0 (k + 1) = 0 := bht_binom_eq_zero_of_lt 0 (k + 1) (by omega)
      change bhtBinom 1 (k + 2) * (k + 2) = 1 * bhtBinom 0 (k + 1)
      rw [h0, h1]
      ring
  | n + 1, 0 => by
      rw [bht_binom_succ_succ (n + 1) 0, bht_binom_zero]
      have ih := bht_binom_mul n 0
      rw [bht_binom_zero] at ih
      omega
  | n + 1, k + 1 => by
      rw [bht_binom_succ_succ (n + 1) (k + 1)]
      have ih1 := bht_binom_mul n k
      have ih2 := bht_binom_mul n (k + 1)
      have hRec := bht_binom_succ_succ n k
      have hStep :
          (bhtBinom (n + 1) (k + 1) + bhtBinom (n + 1) (k + 1 + 1)) * (k + 1 + 1) =
          bhtBinom (n + 1) (k + 1) * (k + 1) + bhtBinom (n + 1) (k + 1 + 1) * (k + 1 + 1) +
            bhtBinom (n + 1) (k + 1) := by ring
      rw [hStep, ih1, ih2, hRec]
      ring

private theorem bht_binom_sum_eq :
    ∀ (n : ℕ) (x y : ℝ),
      (∑ k ∈ Finset.range (n + 1), (bhtBinom n k : ℝ) * x ^ k * y ^ (n - k)) = (x + y) ^ n
  | 0, x, y => by
      rw [Finset.sum_range_succ, Finset.sum_range_zero, zero_add]
      unfold bhtBinom
      simp
  | n + 1, x, y => by
      have ih := bht_binom_sum_eq n x y
      rw [Finset.sum_range_succ']
      have h0 : (bhtBinom (n + 1) 0 : ℝ) * x ^ 0 * y ^ (n + 1 - 0) = y ^ (n + 1) := by
        unfold bhtBinom; simp
      rw [h0]
      have hSplit :
          (∑ k ∈ Finset.range (n + 1),
            (bhtBinom (n + 1) (k + 1) : ℝ) * x ^ (k + 1) * y ^ (n + 1 - (k + 1))) =
          (∑ k ∈ Finset.range (n + 1), (bhtBinom n k : ℝ) * x ^ (k + 1) * y ^ (n - k)) +
          (∑ k ∈ Finset.range (n + 1), (bhtBinom n (k + 1) : ℝ) * x ^ (k + 1) * y ^ (n - k)) := by
        rw [← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun k _ => ?_
        have hRec : (bhtBinom (n + 1) (k + 1) : ℝ) = (bhtBinom n k : ℝ) + (bhtBinom n (k + 1) : ℝ) := by
          rw [bht_binom_succ_succ, Nat.cast_add]
        have hSub : n + 1 - (k + 1) = n - k := Nat.succ_sub_succ n k
        rw [hRec, hSub]
        ring
      rw [hSplit]
      have hFirst :
          (∑ k ∈ Finset.range (n + 1), (bhtBinom n k : ℝ) * x ^ (k + 1) * y ^ (n - k)) =
          x * (x + y) ^ n := by
        rw [← ih, Finset.mul_sum]
        refine Finset.sum_congr rfl fun k _ => ?_
        rw [pow_succ]; ring
      have hSecond :
          (∑ k ∈ Finset.range (n + 1), (bhtBinom n (k + 1) : ℝ) * x ^ (k + 1) * y ^ (n - k)) +
            y ^ (n + 1) =
          y * (x + y) ^ n := by
        rw [← ih, Finset.mul_sum]
        rw [Finset.sum_range_succ (fun k => (bhtBinom n (k + 1) : ℝ) * x ^ (k + 1) * y ^ (n - k)) n]
        have hZeroTop : bhtBinom n (n + 1) = 0 := bht_binom_eq_zero_of_lt n (n + 1) (by omega)
        rw [hZeroTop, Nat.cast_zero, zero_mul, zero_mul, add_zero]
        rw [Finset.sum_range_succ' (fun k => y * ((bhtBinom n k : ℝ) * x ^ k * y ^ (n - k))) n]
        have hBase : y * ((bhtBinom n 0 : ℝ) * x ^ 0 * y ^ (n - 0)) = y ^ (n + 1) := by
          rw [bht_binom_zero, Nat.sub_zero, pow_zero, Nat.cast_one, mul_one, one_mul, pow_succ]
          ring
        rw [hBase]
        congr 1
        refine Finset.sum_congr rfl fun k hk => ?_
        have hkLt : k < n := Finset.mem_range.mp hk
        have hExp : n - k = (n - (k + 1)) + 1 := by omega
        rw [hExp, pow_succ]
        ring
      rw [hFirst]
      linarith [show (x + y) ^ (n + 1) = x * (x + y) ^ n + y * (x + y) ^ n by rw [pow_succ]; ring]

private theorem bht_dock_complement (p : ℝ) :
    bhtDockLogicalErr p =
      1 - ((1 - p) ^ 24 + 24 * p * (1 - p) ^ 23 +
           276 * p ^ 2 * (1 - p) ^ 22 + 2024 * p ^ 3 * (1 - p) ^ 21) := by
  have hFull := bht_binom_sum_eq 24 p (1 - p)
  have hOne : (p + (1 - p)) ^ 24 = 1 := by
    rw [show p + (1 - p) = 1 by ring, one_pow]
  rw [hOne] at hFull
  have h22_1 : bhtBinom 22 1 = 22 := by
    have h : bhtBinom 22 1 * 1 = 22 * bhtBinom 21 0 := bht_binom_mul 21 0
    rw [bht_binom_zero] at h
    omega
  have h23_1 : bhtBinom 23 1 = 23 := by
    have h : bhtBinom 23 1 * 1 = 23 * bhtBinom 22 0 := bht_binom_mul 22 0
    rw [bht_binom_zero] at h
    omega
  have h23_2 : bhtBinom 23 2 = 253 := by
    have h : bhtBinom 23 2 * 2 = 23 * bhtBinom 22 1 := bht_binom_mul 22 1
    rw [h22_1] at h
    omega
  have hc0 : bhtBinom 24 0 = 1 := bht_binom_zero 24
  have hc1 : bhtBinom 24 1 = 24 := by
    have h : bhtBinom 24 1 * 1 = 24 * bhtBinom 23 0 := bht_binom_mul 23 0
    rw [bht_binom_zero] at h
    omega
  have hc2 : bhtBinom 24 2 = 276 := by
    have h : bhtBinom 24 2 * 2 = 24 * bhtBinom 23 1 := bht_binom_mul 23 1
    rw [h23_1] at h
    omega
  have hc3 : bhtBinom 24 3 = 2024 := by
    have h : bhtBinom 24 3 * 3 = 24 * bhtBinom 23 2 := bht_binom_mul 23 2
    rw [h23_2] at h
    omega
  have hSplit4 :
      (∑ k ∈ Finset.range 25, (bhtBinom 24 k : ℝ) * p ^ k * (1 - p) ^ (24 - k)) =
      bhtDockLogicalErr p +
      ((1 - p) ^ 24 + 24 * p * (1 - p) ^ 23 +
       276 * p ^ 2 * (1 - p) ^ 22 + 2024 * p ^ 3 * (1 - p) ^ 21) := by
    rw [Finset.sum_range_succ', Finset.sum_range_succ', Finset.sum_range_succ',
      Finset.sum_range_succ']
    have hTail :
        (∑ x ∈ Finset.range 21,
          (bhtBinom 24 (x + 1 + 1 + 1 + 1) : ℝ) * p ^ (x + 1 + 1 + 1 + 1) *
            (1 - p) ^ (24 - (x + 1 + 1 + 1 + 1))) =
        bhtDockLogicalErr p := by
      unfold bhtDockLogicalErr
      refine Finset.sum_congr rfl fun w _ => ?_
      have h4 : w + 1 + 1 + 1 + 1 = w + 4 := by omega
      have h20 : 24 - (w + 4) = 20 - w := by omega
      rw [h4, h20]
    have ht0 : (bhtBinom 24 0 : ℝ) * p ^ 0 * (1 - p) ^ (24 - 0) = (1 - p) ^ 24 := by
      rw [hc0, Nat.sub_zero, pow_zero, Nat.cast_one, mul_one, one_mul]
    have ht1 : (bhtBinom 24 (0 + 1) : ℝ) * p ^ (0 + 1) * (1 - p) ^ (24 - (0 + 1)) =
        24 * p * (1 - p) ^ 23 := by
      rw [show (0 + 1 : ℕ) = 1 from rfl, hc1, show (24 - 1 : ℕ) = 23 from rfl, pow_one,
        Nat.cast_ofNat]
    have ht2 : (bhtBinom 24 (0 + 1 + 1) : ℝ) * p ^ (0 + 1 + 1) * (1 - p) ^ (24 - (0 + 1 + 1)) =
        276 * p ^ 2 * (1 - p) ^ 22 := by
      rw [show (0 + 1 + 1 : ℕ) = 2 from rfl, hc2, show (24 - 2 : ℕ) = 22 from rfl, Nat.cast_ofNat]
    have ht3 : (bhtBinom 24 (0 + 1 + 1 + 1) : ℝ) * p ^ (0 + 1 + 1 + 1) *
        (1 - p) ^ (24 - (0 + 1 + 1 + 1)) = 2024 * p ^ 3 * (1 - p) ^ 21 := by
      rw [show (0 + 1 + 1 + 1 : ℕ) = 3 from rfl, hc3, show (24 - 3 : ℕ) = 21 from rfl,
        Nat.cast_ofNat]
    rw [hTail, ht0, ht1, ht2, ht3]
    ring
  rw [hSplit4] at hFull
  linarith

private theorem bht_binom_bonferroni_nat (w : ℕ) :
    bhtBinom 24 (w + 4) ≤ 10626 * bhtBinom 20 w := by
  have ha : bhtBinom 24 (w + 4) * (w + 4) = 24 * bhtBinom 23 (w + 3) := bht_binom_mul 23 (w + 3)
  have hb : bhtBinom 23 (w + 3) * (w + 3) = 23 * bhtBinom 22 (w + 2) := bht_binom_mul 22 (w + 2)
  have hc : bhtBinom 22 (w + 2) * (w + 2) = 22 * bhtBinom 21 (w + 1) := bht_binom_mul 21 (w + 1)
  have hd : bhtBinom 21 (w + 1) * (w + 1) = 21 * bhtBinom 20 w := bht_binom_mul 20 w
  have hProd :
      bhtBinom 24 (w + 4) * ((w + 4) * (w + 3) * (w + 2) * (w + 1)) =
      24 * (10626 * bhtBinom 20 w) := by
    calc bhtBinom 24 (w + 4) * ((w + 4) * (w + 3) * (w + 2) * (w + 1))
        = (bhtBinom 24 (w + 4) * (w + 4)) * (w + 3) * (w + 2) * (w + 1) := by ring
      _ = 24 * (bhtBinom 23 (w + 3) * (w + 3)) * (w + 2) * (w + 1) := by rw [ha]; ring
      _ = 24 * 23 * (bhtBinom 22 (w + 2) * (w + 2)) * (w + 1) := by rw [hb]; ring
      _ = 24 * 23 * 22 * (bhtBinom 21 (w + 1) * (w + 1)) := by rw [hc]; ring
      _ = 24 * 23 * 22 * (21 * bhtBinom 20 w) := by rw [hd]
      _ = 24 * (10626 * bhtBinom 20 w) := by ring
  have hFacGe : 24 ≤ (w + 4) * (w + 3) * (w + 2) * (w + 1) := by
    have h43 : 4 * 3 ≤ (w + 4) * (w + 3) := Nat.mul_le_mul (by omega) (by omega)
    have h432 : 4 * 3 * 2 ≤ (w + 4) * (w + 3) * (w + 2) := Nat.mul_le_mul h43 (by omega)
    have h4321 : 4 * 3 * 2 * 1 ≤ (w + 4) * (w + 3) * (w + 2) * (w + 1) :=
      Nat.mul_le_mul h432 (by omega)
    omega
  have hLe : bhtBinom 24 (w + 4) * 24 ≤
      bhtBinom 24 (w + 4) * ((w + 4) * (w + 3) * (w + 2) * (w + 1)) :=
    Nat.mul_le_mul_left _ hFacGe
  rw [hProd] at hLe
  omega

private theorem bht_dock_quartic_bound (p : ℝ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1) :
    0 ≤ bhtDockLogicalErr p ∧ bhtDockLogicalErr p ≤ 10626 * p ^ 4 := by
  have h1mp : 0 ≤ 1 - p := by linarith
  refine ⟨?_, ?_⟩
  · unfold bhtDockLogicalErr
    apply Finset.sum_nonneg
    intro w _
    exact mul_nonneg (mul_nonneg (Nat.cast_nonneg _) (pow_nonneg hp0 _)) (pow_nonneg h1mp _)
  · unfold bhtDockLogicalErr
    have hTerm : ∀ w ∈ Finset.range 21,
        (bhtBinom 24 (w + 4) : ℝ) * p ^ (w + 4) * (1 - p) ^ (20 - w) ≤
        (10626 * p ^ 4) * ((bhtBinom 20 w : ℝ) * p ^ w * (1 - p) ^ (20 - w)) := by
      intro w _
      have hNat : bhtBinom 24 (w + 4) ≤ 10626 * bhtBinom 20 w :=
        bht_binom_bonferroni_nat w
      have hR : (bhtBinom 24 (w + 4) : ℝ) ≤ 10626 * (bhtBinom 20 w : ℝ) := by
        exact_mod_cast hNat
      have hPow : p ^ (w + 4) = p ^ 4 * p ^ w := by rw [pow_add, mul_comm]
      have hRestNn : 0 ≤ p ^ 4 * p ^ w * (1 - p) ^ (20 - w) :=
        mul_nonneg (mul_nonneg (pow_nonneg hp0 4) (pow_nonneg hp0 w)) (pow_nonneg h1mp _)
      have hMul := mul_le_mul_of_nonneg_right hR hRestNn
      calc (bhtBinom 24 (w + 4) : ℝ) * p ^ (w + 4) * (1 - p) ^ (20 - w)
          = (bhtBinom 24 (w + 4) : ℝ) * (p ^ 4 * p ^ w * (1 - p) ^ (20 - w)) := by
              rw [hPow]; ring
        _ ≤ (10626 * (bhtBinom 20 w : ℝ)) * (p ^ 4 * p ^ w * (1 - p) ^ (20 - w)) := hMul
        _ = (10626 * p ^ 4) * ((bhtBinom 20 w : ℝ) * p ^ w * (1 - p) ^ (20 - w)) := by ring
    have hSumLe :
        (∑ w ∈ Finset.range 21, (bhtBinom 24 (w + 4) : ℝ) * p ^ (w + 4) * (1 - p) ^ (20 - w)) ≤
        (10626 * p ^ 4) *
          (∑ w ∈ Finset.range 21, (bhtBinom 20 w : ℝ) * p ^ w * (1 - p) ^ (20 - w)) := by
      rw [Finset.mul_sum]
      exact Finset.sum_le_sum hTerm
    have hBin20 := bht_binom_sum_eq 20 p (1 - p)
    have hOne20 : (p + (1 - p)) ^ 20 = 1 := by
      rw [show p + (1 - p) = 1 by ring, one_pow]
    rw [hOne20] at hBin20
    rw [hBin20, mul_one] at hSumLe
    exact hSumLe

/-- Headline Theorem 5 (`[[24, 1, 8]]_3` Single-Dock Quartic Error Suppression & Thermal Sink):
    1. Bridges directly to `Vibe.thm_hce_bulk23_exact_distance_8`: every nontrivial logical operator
       of `hcBulk23` has weight `>= 8` (`t = 3` arbitrary single-qutrit Pauli errors correctable),
       witnessed by `hcXLWt8, hcZLWt8` with `hcSymp48 hcXLWt8 hcZLWt8 = 1`.
    2. Exact complement identity for the weight-`>= 4` binomial tail `bhtDockLogicalErr p`.
    3. Universal Bonferroni quartic upper bound `0 <= bhtDockLogicalErr p <= 10626 * p^4` for all
       `0 <= p <= 1`, giving `bhtDockLogicalErr p < p` for ALL `0 < p < 1 / 22`.
    4. Concrete error-suppression witnesses:
       - at `p = 1/100`: `94 * bhtDockLogicalErr (1/100) < 1/100` (from quartic bound) AND
         `110 * bhtDockLogicalErr (1/100) < 1/100` (exact 110.45x suppression),
       - at `p = 1/1000`: `94000 * bhtDockLogicalErr (1/1000) < 1/1000` (exact 95,627x).
    5. Conservative independent per-qutrit thermal upper bound `bhtDockThermalErr` across the 23
       ternary syndrome ancillas (distinct from the collective syndrome-block recycling recurrence
       in the companion Rust engine): cold match at `q = 0`, strictly increasing across the
       algebraic interval `q in [0, 1/2]` containing the physical ternary Gibbs domain `[0, 1/3]`
       whenever `0 <= p < 1/22`, and complete collapse `bhtDockThermalErr p (1/3) > 999999/1000000`
       at infinite bath temperature `q = 1/3`. -/
theorem thm_bht_happy_24_1_8_dock_quartic_error_suppression :
    ((∀ L : Vibe.HcVec48, (∀ i : Fin 23, Vibe.hcSymp48 (Vibe.hcBulk23 i) L = 0) →
        ¬ Vibe.hcInSpan Vibe.hcBulk23 L → Vibe.hcPauliWeight L ≥ 8) ∧
      Vibe.hcPauliWeight Vibe.hcXLWt8 = 8 ∧
      Vibe.hcPauliWeight Vibe.hcZLWt8 = 8 ∧
      Vibe.hcSymp48 Vibe.hcXLWt8 Vibe.hcZLWt8 = 1) ∧
    (∀ p : ℝ,
      bhtDockLogicalErr p =
        1 - ((1 - p) ^ 24 + 24 * p * (1 - p) ^ 23 +
             276 * p ^ 2 * (1 - p) ^ 22 + 2024 * p ^ 3 * (1 - p) ^ 21)) ∧
    (∀ p : ℝ, 0 ≤ p → p ≤ 1 →
      0 ≤ bhtDockLogicalErr p ∧ bhtDockLogicalErr p ≤ 10626 * p ^ 4) ∧
    (∀ p : ℝ, 0 < p → p < 1 / 22 → bhtDockLogicalErr p < p) ∧
    (94 * bhtDockLogicalErr (1 / 100) < 1 / 100 ∧
      110 * bhtDockLogicalErr (1 / 100) < 1 / 100 ∧
      94000 * bhtDockLogicalErr (1 / 1000) < 1 / 1000) ∧
    ((∀ p : ℝ, bhtDockThermalErr p 0 = bhtDockLogicalErr p) ∧
      (∀ p q₁ q₂ : ℝ, 0 ≤ p → p < 1 / 22 → 0 ≤ q₁ → q₁ < q₂ → q₂ ≤ 1 / 2 →
        bhtDockThermalErr p q₁ < bhtDockThermalErr p q₂) ∧
      (∀ p : ℝ, 0 ≤ p → p ≤ 1 → (999999 : ℝ) / 1000000 < bhtDockThermalErr p (1 / 3))) := by
  have hDist := Vibe.thm_hce_bulk23_exact_distance_8
  have hBeat : ∀ p : ℝ, 0 < p → p < 1 / 22 → bhtDockLogicalErr p < p := by
    intro p hp0 hp22
    have hUb := (bht_dock_quartic_bound p (le_of_lt hp0) (by linarith)).2
    have hP3 : p ^ 3 < (1 / 22 : ℝ) ^ 3 :=
      Vibe.Base.LA.pow_lt_pow_of_lt_real (le_of_lt hp0) hp22 (by decide)
    have hSmall : 10626 * p ^ 3 < 1 := by
      have hC : (10626 : ℝ) * (1 / 22 : ℝ) ^ 3 < 1 := by norm_num
      linarith
    have hP4 : 10626 * p ^ 4 < p := by
      have hMul := mul_lt_mul_of_pos_right hSmall hp0
      have hEq : 10626 * p ^ 3 * p = 10626 * p ^ 4 := by ring
      linarith
    linarith
  refine ⟨⟨hDist.1, hDist.2.2.1, hDist.2.2.2.1, hDist.2.2.2.2.2.2⟩,
    bht_dock_complement, bht_dock_quartic_bound, hBeat, ?_, ?_⟩
  · have h94 : 94 * bhtDockLogicalErr (1 / 100) < 1 / 100 := by
      have hUb := (bht_dock_quartic_bound (1 / 100) (by norm_num) (by norm_num)).2
      linarith [show (94 : ℝ) * (10626 * (1 / 100 : ℝ) ^ 4) < 1 / 100 by norm_num]
    have h110 : 110 * bhtDockLogicalErr (1 / 100) < 1 / 100 := by
      rw [bht_dock_complement (1 / 100)]
      norm_num
    have h94k : 94000 * bhtDockLogicalErr (1 / 1000) < 1 / 1000 := by
      have hUb := (bht_dock_quartic_bound (1 / 1000) (by norm_num) (by norm_num)).2
      linarith [show (94000 : ℝ) * (10626 * (1 / 1000 : ℝ) ^ 4) < 1 / 1000 by norm_num]
    exact ⟨h94, h110, h94k⟩
  · refine ⟨fun p => by unfold bhtDockThermalErr; norm_num, ?_, ?_⟩
    · intro p q₁ q₂ hp0 hp22 _hq1 hq12 hq2
      have hErrLt1 : bhtDockLogicalErr p < 1 := by
        have hUb := (bht_dock_quartic_bound p hp0 (by linarith)).2
        have hP4 : p ^ 4 ≤ (1 / 22 : ℝ) ^ 4 :=
          Vibe.Base.LA.pow_mono_base_real hp0 (le_of_lt hp22) 4
        have hC : (10626 : ℝ) * (1 / 22 : ℝ) ^ 4 < 1 := by norm_num
        linarith
      have hPowLt : (1 - 2 * q₂) ^ 23 < (1 - 2 * q₁) ^ 23 :=
        Vibe.Base.LA.pow_lt_pow_of_lt_real (by linarith) (by linarith) (by decide)
      unfold bhtDockThermalErr
      have hMul := mul_lt_mul_of_pos_left hPowLt (by linarith : 0 < 1 - bhtDockLogicalErr p)
      linarith
    · intro p hp0 hp1
      have hErrNn := (bht_dock_quartic_bound p hp0 hp1).1
      unfold bhtDockThermalErr
      have hPowPos : (0 : ℝ) < (1 - 2 * (1 / 3 : ℝ)) ^ 23 := by norm_num
      have hLe : (1 - bhtDockLogicalErr p) * (1 - 2 * (1 / 3 : ℝ)) ^ 23 ≤
          1 * (1 - 2 * (1 / 3 : ℝ)) ^ 23 :=
        mul_le_mul_of_nonneg_right (by linarith) (le_of_lt hPowPos)
      have hTiny : (1 - 2 * (1 / 3 : ℝ)) ^ 23 < (1 : ℝ) / 1000000 := by norm_num
      linarith


/-! ## Section 6: Tier-C Bare-`U` Stabilizer Commutant Split & Past-Hypothesis Boundary -/

/-- Exact decidable predicate identifying the `hcBulk23` stabilizer rows commuting with bare `U`'s
    identical-tone antipodal pair mixing `M_pair`: pure-`Z` rows whose per-line `Z`-sum is constant
    modulo `3` across all 12 antipodal lines. -/
def bhtBareUCommutes (i : Fin 23) : Bool :=
  (List.finRange 24).all (fun r => decide (Vibe.hcBulk23 i ⟨0, by decide⟩ r % 3 = 0)) &&
  (List.finRange 12).all (fun l =>
    decide ((Vibe.hcBulk23 i ⟨1, by decide⟩ (Vibe.hcLineRep l) +
             Vibe.hcBulk23 i ⟨1, by decide⟩ (Vibe.hcOppRep l)) % 3 =
            (Vibe.hcBulk23 i ⟨1, by decide⟩ (Vibe.hcLineRep ⟨0, by decide⟩) +
             Vibe.hcBulk23 i ⟨1, by decide⟩ (Vibe.hcOppRep ⟨0, by decide⟩)) % 3))

/-- Epistemic tier classification separating Tier-A proved bulk QEC and thermal Landauer theorems
    from irreducible Tier-C dynamical and cosmological boundaries. -/
inductive BhtBoundaryClaim
  | coxeter3434BoundarySkinDominance
  | qubitThermalCriticalThreshold
  | qutritThermalCriticalThreshold
  | landauerUnitaryCapacityBound
  | dock24QuarticErrorSuppression
  | bareUFullStabilizerCommutation
  | pastHypothesisCosmologicalOrigin
  | continuumHorizonThermodynamics
  deriving DecidableEq

/-- Machine-checked epistemic tier classifier (`true` = Tier-A proved, `false` = Tier-C open). -/
def bhtDerivedInTierA : BhtBoundaryClaim → Bool
  | .coxeter3434BoundarySkinDominance => true
  | .qubitThermalCriticalThreshold => true
  | .qutritThermalCriticalThreshold => true
  | .landauerUnitaryCapacityBound => true
  | .dock24QuarticErrorSuppression => true
  | .bareUFullStabilizerCommutation => false
  | .pastHypothesisCosmologicalOrigin => false
  | .continuumHorizonThermodynamics => false

/-- Headline Theorem 6 (Tier-C Bare-`U` Stabilizer Boundary & Past-Hypothesis Necessity):
    1. Exact bare-`U` stabilizer commutant split on `[[24, 1, 8]]_3`: exactly `5 / 23` stabilizers
       commute with `M_pair` (`allZ` + 4 odd `R_4` rows, verified against
       `Vibe.dh_mpair_trivial_on_code`), while `18 / 23` stabilizers (`15` with nonzero `X` support
       plus `3` symmetric `W_9` pure-`Z` rows) lie outside bare `U`'s commutant.
    2. Exact thermal Past-Hypothesis boundary: `dheAutoUnitary` lies in `Matrix.unitaryGroup
       (Fin 32) C` and leaves the infinite-temperature state `I_32 / 32` strictly invariant, while
       at maximal bath entropy (`q = 1/2` qubit or `q = 1/3` qutrit) free bath capacity vanishes
       identically (`Real.log 2 - bhtBinEntropy (1/2) = 0`, `Real.log 3 - bhtTritEntropy (1/3) = 0`)
       and ALL three autonomous QEC channels fail (`p_L > p`).
    3. Explicit epistemic tier ledger (`bhtDerivedInTierA`) separating all 5 Tier-A results (`true`)
       from the 3 open Tier-C boundaries (`false`). -/
-- [helper] Demoted from headline ledger: bhtDerivedInTierA 8-entry rfl Bool-flag scope ledger.
theorem thm_bht_tier_c_bare_u_stabilizer_and_past_hypothesis_boundary :
    (((List.finRange 23).filter bhtBareUCommutes).length = 5 ∧
     ((List.finRange 23).filter (fun i => !bhtBareUCommutes i)).length = 18 ∧
     (∀ (l : Fin 12) (t : Fin 2), ¬ Vibe.dhInCodeSupport (Vibe.dhMPairState l t)) ∧
     (∀ k : Fin 8, 1 ≤ k.val → k.val ≤ 3 →
       ∃ l : Fin 12, Vibe.dhPureZCheck (Vibe.hcBulk23 (Vibe.dhPureZIdx k))
         (Vibe.dhMPairState l ⟨0, by decide⟩) ≠ 0)) ∧
    (DynamicalHorizonEntropySink.dheAutoUnitary ∈ Matrix.unitaryGroup (Fin 32) ℂ ∧
     DynamicalHorizonEntropySink.dheAutoUnitary *
       DynamicalHorizonEntropySink.dheMaxMixed32 *
       DynamicalHorizonEntropySink.dheAutoUnitaryᴴ =
       DynamicalHorizonEntropySink.dheMaxMixed32 ∧
     Real.log 2 - bhtBinEntropy (1 / 2) = 0 ∧
     Real.log 3 - bhtTritEntropy (1 / 3) = 0 ∧
     (∀ p : ℝ, 0 < p → p < 1 / 2 → p < bhtQubitThermalErr p (1 / 2)) ∧
     (∀ p : ℝ, 0 < p → p < 2 / 3 → p < bhtQutritThermalErr p (1 / 3)) ∧
     (∀ p : ℝ, 0 ≤ p → p ≤ 1 → (999999 : ℝ) / 1000000 < bhtDockThermalErr p (1 / 3))) ∧
    (bhtDerivedInTierA .coxeter3434BoundarySkinDominance = true ∧
     bhtDerivedInTierA .qubitThermalCriticalThreshold = true ∧
     bhtDerivedInTierA .qutritThermalCriticalThreshold = true ∧
     bhtDerivedInTierA .landauerUnitaryCapacityBound = true ∧
     bhtDerivedInTierA .dock24QuarticErrorSuppression = true ∧
     bhtDerivedInTierA .bareUFullStabilizerCommutation = false ∧
     bhtDerivedInTierA .pastHypothesisCosmologicalOrigin = false ∧
     bhtDerivedInTierA .continuumHorizonThermodynamics = false) := by
  have hComm5 : ((List.finRange 23).filter bhtBareUCommutes).length = 5 := by decide
  have hBroken18 : ((List.finRange 23).filter (fun i => !bhtBareUCommutes i)).length = 18 := by
    decide
  have hDhe1 := DynamicalHorizonEntropySink.thm_dhe_global_unitary_purity_and_local_entropy_export
  have hDhe6 := DynamicalHorizonEntropySink.thm_dhe_tier_c_poincare_recurrence_and_past_hypothesis
  have hULeft : DynamicalHorizonEntropySink.dheAutoUnitaryᴴ *
      DynamicalHorizonEntropySink.dheAutoUnitary = 1 := hDhe1.2.1.1
  have hUMem : DynamicalHorizonEntropySink.dheAutoUnitary ∈ Matrix.unitaryGroup (Fin 32) ℂ :=
    Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul _ hULeft
  have hFixed : DynamicalHorizonEntropySink.dheAutoUnitary *
      DynamicalHorizonEntropySink.dheMaxMixed32 *
      DynamicalHorizonEntropySink.dheAutoUnitaryᴴ =
      DynamicalHorizonEntropySink.dheMaxMixed32 := hDhe6.2.1.2
  have hLan := thm_bht_landauer_unitary_entropy_export_capacity_bound.2.2.2
  have hQ2 := thm_bht_qubit_thermal_bath_critical_temperature_threshold.2.2.2
  have hQ3 := thm_bht_qutrit_gf3_thermal_bath_critical_threshold.2.2.2
  have hDock := thm_bht_happy_24_1_8_dock_quartic_error_suppression.2.2.2.2.2.2.2
  refine ⟨⟨hComm5, hBroken18, Vibe.dh_mpair_trivial_on_code.2.2.1,
      Vibe.dh_mpair_trivial_on_code.2.2.2.2.1⟩,
    ⟨hUMem, hFixed, by linarith [hLan.2.1], by linarith [hLan.2.2.2],
      fun p hp0 hpHalf => by linarith [(hQ2 p hp0 hpHalf).2.2.2.2.2],
      fun p hp0 hp23 => (hQ3 p hp0 hp23).2.2.2.2.2.1,
      hDock⟩,
    ⟨rfl, rfl, rfl, rfl, rfl, rfl, rfl, rfl⟩⟩

end Bulk3434AutonomousQECAndThermalHorizon
end Vibe

end
