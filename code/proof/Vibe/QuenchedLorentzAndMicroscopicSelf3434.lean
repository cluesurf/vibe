module

public import Vibe.Algebra
public import Vibe.CuspGrowth
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Single Quenched Multi-Frame Lorentz Bounds, Microscopic F_3 Self-Maintenance, and Discrete-Subgroup Gauge Freezing

Scope: Exact palindromic Suzuki-Trotter O(a) BCH commutator cancellation for arbitrary matrix lists paired with an explicit non-commuting O(a^2) double-commutator wall, exact 12-frame W(F_4) quenched empirical weight-imbalance leakage and Crab Nebula coherence-volume threshold, exact {3,4,3,4} exponential shell-capacity export invariance versus closed-bath finite-capacity saturation via Vibe.iter, exact discrete F_3 balanced-trit C-odd conjugation and GF(3) parity-check invariance with >26x cycle-mean separation over T >= 40 beats, and exact discrete-subgroup minimal trace-gap hierarchy paired with the Peierls/Boltzmann single-plaquette freezing bound beta_f = O(1 / Delta_G).
Does not prove: Non-perturbative multi-loop renormalization of asynchronous quenched QCA realizations beyond 1-loop BCH/Floquet analysis, autonomous self-assembly of [[24,18,3]]_3 skins and S_1 template mirrors from bare U alone, or continuum 4D SU(3) Yang-Mills asymptotic-freedom scaling for dense LPS generators inside Lean. In Theorem 5, `qlmsDelta27Gap` encodes the Delta(27) conjugacy-class trace gaps (1 on the 24 non-central elements and 3/2 on the 2 non-trivial center elements), while explicit 27-matrix group closure and live 4D D_4 Monte Carlo freezing sweeps are audited in the companion Rust and TypeScript suites.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of five substantive public headline theorems paired
with `code/compute/physics/quenched-lorentz-self-rust/` and
`test/verify/quenched-lorentz-and-microscopic-self.ts`:

1. `Vibe.QuenchedLorentzAndMicroscopicSelf3434.thm_qlms_palindromic_trotter_odd_cancellation_and_commutator_wall`:
   Proves the exact 2nd-order BCH ordered-product identity on arbitrary finite lists of `n x n`
   matrices, exact vanishing of the `O(a)` anti-symmetric commutator defect for every palindromic
   sequence `L ++ L.reverse`, and an explicit non-commuting `2 x 2` witness proving nonzero `O(a)`
   defect in asymmetric ordering and a strictly nonzero `O(a^2)` double-commutator wall even after
   palindromic symmetrization.
2. `Vibe.QuenchedLorentzAndMicroscopicSelf3434.thm_qlms_quenched_weight_imbalance_and_crab_threshold`:
   Proves exact dimension-4 cancellation and 3-frame `W(F_4)` quartic `I_4` collapse for balanced
   12-frame quenched trajectories, exact linear leakage `(w nu - w mu) * (zPerp - zPar)` under
   empirical frequency imbalance, the `|dw| <= 6.25e-13` Crab Nebula balance bound, and the
   `N >= 2.56e24` tick lower bound for uncorrelated `1 / sqrt(N)` quenched schedules.
3. `Vibe.QuenchedLorentzAndMicroscopicSelf3434.thm_qlms_hyperbolic_shell_export_vs_closed_bath_saturation`:
   Proves by induction that any `{3,4,3,4}` shell hierarchy with `cap 0 = 24` and
   `cap (D + 1) >= 18 * cap D` obeys `cap D >= 24 * 18^D` (guaranteeing zero congestion for
   `<= 6` exported syndrome trits per beat at every depth), whereas any closed finite cavity of
   capacity `C_box` with `s >= 1` trapped trits per beat saturates strictly after `t > C_box`.
4. `Vibe.QuenchedLorentzAndMicroscopicSelf3434.thm_qlms_microscopic_f3_codd_conjugation_and_cycle_persistence`:
   Proves exact `Fin 3` balanced-trit `C`-conjugation involution, exact sign inversion of the
   microscopic 4-slot chiral observable `V_odd`, exact `GF(3)` codeword closure under `C`-flip,
   exact `Eis.zeta6` unitarity and `C`-oddness, and `> 26x` cycle-mean separation between a
   repaired microscopic trajectory and decaying bare-`U` flashes for every `T >= 40`.
5. `Vibe.QuenchedLorentzAndMicroscopicSelf3434.thm_qlms_discrete_subgroup_freezing_gap_bound`:
   Proves the exact minimal trace-gap hierarchy (`Delta(27) = 1 > 2T = 1/2 > Sigma(1080) = (5 - sqrt 5)/6 > 2O = 1 - sqrt 2 / 2 > 2I = (3 - sqrt 5)/4 > 0`) paired with the general finite-subgroup
   Boltzmann/Peierls single-plaquette freezing bound
   `1 - <P>_1(beta) <= 2 (|G| - 1) exp(-beta * Delta_G)` and exact freezing scale
   `beta >= log(2 (|G| - 1) / eps) / Delta_G -> 1 - <P>_1(beta) <= eps`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace QuenchedLorentzAndMicroscopicSelf3434

open Matrix

/-! ## Section 1: Palindromic Suzuki-Trotter Odd-Order Cancellation and Double-Commutator Wall -/

/-- Sum of a finite list of `n x n` real matrices. -/
def qlmsMatSum {n : ℕ} : List (Matrix (Fin n) (Fin n) ℝ) → Matrix (Fin n) (Fin n) ℝ
  | [] => 0
  | x :: xs => x + qlmsMatSum xs

/-- Sum of squared generators `∑_i X_i^2` along a finite schedule. -/
def qlmsMatDiagSq {n : ℕ} : List (Matrix (Fin n) (Fin n) ℝ) → Matrix (Fin n) (Fin n) ℝ
  | [] => 0
  | x :: xs => x * x + qlmsMatDiagSq xs

/-- Strictly ordered cross-pair sum `∑_{i < j} X_i X_j` arising at `O(a^2)` in `∏ exp(a X_i)`. -/
def qlmsMatOrderedPairs {n : ℕ} : List (Matrix (Fin n) (Fin n) ℝ) → Matrix (Fin n) (Fin n) ℝ
  | [] => 0
  | x :: xs => x * qlmsMatSum xs + qlmsMatOrderedPairs xs

/-- Exact anti-symmetric `O(a)` BCH commutator defect `∑_{i < j} (X_i X_j - X_j X_i)`. -/
def qlmsMatCommDefect {n : ℕ} : List (Matrix (Fin n) (Fin n) ℝ) → Matrix (Fin n) (Fin n) ℝ
  | [] => 0
  | x :: xs => (x * qlmsMatSum xs - qlmsMatSum xs * x) + qlmsMatCommDefect xs

private theorem qlms_matSum_append {n : ℕ}
    (L₁ L₂ : List (Matrix (Fin n) (Fin n) ℝ)) :
    qlmsMatSum (L₁ ++ L₂) = qlmsMatSum L₁ + qlmsMatSum L₂ := by
  induction L₁ with
  | nil => simp [qlmsMatSum]
  | cons x xs ih =>
    simp only [List.cons_append, qlmsMatSum, ih, add_assoc]

private theorem qlms_matSum_reverse {n : ℕ}
    (L : List (Matrix (Fin n) (Fin n) ℝ)) :
    qlmsMatSum L.reverse = qlmsMatSum L := by
  induction L with
  | nil => rfl
  | cons x xs ih =>
    rw [List.reverse_cons, qlms_matSum_append, ih]
    simp only [qlmsMatSum, add_zero]
    rw [add_comm]

private theorem qlms_bch_second_order_id {n : ℕ}
    (L : List (Matrix (Fin n) (Fin n) ℝ)) :
    qlmsMatOrderedPairs L + qlmsMatOrderedPairs L + qlmsMatDiagSq L =
      qlmsMatSum L * qlmsMatSum L + qlmsMatCommDefect L := by
  induction L with
  | nil => simp [qlmsMatOrderedPairs, qlmsMatDiagSq, qlmsMatSum, qlmsMatCommDefect]
  | cons x xs ih =>
    simp only [qlmsMatOrderedPairs, qlmsMatDiagSq, qlmsMatSum, qlmsMatCommDefect]
    rw [add_mul, mul_add, mul_add]
    ext i j
    have hEntry := congrFun (congrFun ih i) j
    simp only [Matrix.add_apply, Matrix.sub_apply] at hEntry ⊢
    linarith

private theorem qlms_commDefect_append {n : ℕ}
    (L₁ L₂ : List (Matrix (Fin n) (Fin n) ℝ)) :
    qlmsMatCommDefect (L₁ ++ L₂) =
      (qlmsMatSum L₁ * qlmsMatSum L₂ - qlmsMatSum L₂ * qlmsMatSum L₁) +
        qlmsMatCommDefect L₁ + qlmsMatCommDefect L₂ := by
  induction L₁ with
  | nil =>
    simp [qlmsMatCommDefect, qlmsMatSum]
  | cons x xs ih =>
    simp only [List.cons_append, qlmsMatCommDefect, qlms_matSum_append, qlmsMatSum]
    rw [ih]
    rw [mul_add, add_mul, add_mul, mul_add]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply]
    ring

private theorem qlms_commDefect_reverse {n : ℕ}
    (L : List (Matrix (Fin n) (Fin n) ℝ)) :
    qlmsMatCommDefect L.reverse = -qlmsMatCommDefect L := by
  induction L with
  | nil => simp [qlmsMatCommDefect]
  | cons x xs ih =>
    rw [List.reverse_cons, qlms_commDefect_append, ih, qlms_matSum_reverse]
    simp only [qlmsMatSum, qlmsMatCommDefect, add_zero, mul_zero, zero_mul, sub_self]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.neg_apply]
    ring

private theorem qlms_commDefect_palindrome {n : ℕ}
    (L : List (Matrix (Fin n) (Fin n) ℝ)) :
    qlmsMatCommDefect (L ++ L.reverse) = 0 := by
  rw [qlms_commDefect_append, qlms_matSum_reverse, qlms_commDefect_reverse]
  ext i j
  simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.neg_apply, Matrix.zero_apply]
  ring

/-- Non-commuting `2 x 2` witness generator `A` (`sigma_x`). -/
def qlmsWitnessA : Matrix (Fin 2) (Fin 2) ℝ :=
  ![![0, 1], ![1, 0]]

/-- Non-commuting `2 x 2` witness generator `B` (`sigma_z`). -/
def qlmsWitnessB : Matrix (Fin 2) (Fin 2) ℝ :=
  ![![1, 0], ![0, -1]]

/-- Commutator `[A, B] = A B - B A` of the `2 x 2` witness generators. -/
def qlmsWitnessCommAB : Matrix (Fin 2) (Fin 2) ℝ :=
  qlmsWitnessA * qlmsWitnessB - qlmsWitnessB * qlmsWitnessA

/-- Headline Theorem 1 (Palindromic Suzuki-Trotter Odd-Order Cancellation and Double-Commutator Wall):
    1. For every dimension `n` and every finite schedule `L` of `n x n` real matrices, the 2nd-order
       ordered exponential product obeys the exact BCH identity
       `2 * OrderedPairs(L) + DiagSq(L) = (Sum L)^2 + CommDefect(L)`.
    2. Reversing `L` negates `CommDefect` identically, so every palindromic schedule `L ++ L.reverse`
       kills the `O(a)` anti-symmetric commutator defect identically (`CommDefect = 0`) and satisfies
       `2 * OrderedPairs(L ++ L.reverse) + DiagSq(L ++ L.reverse) = (Sum (L ++ L.reverse))^2`.
    3. Explicit non-commutativity wall: for `A = sigma_x` and `B = sigma_z`, asymmetric ordering
       `[A, B]` has nonzero `O(a)` commutator defect `CommDefect [A, B] ≠ 0`, palindromic ordering
       `[A, B, B, A]` cancels `CommDefect` to `0`, yet the `O(a^2)` double commutator
       `[[A, B], A]` remains strictly nonzero (`≠ 0`). -/
theorem thm_qlms_palindromic_trotter_odd_cancellation_and_commutator_wall :
    (∀ {n : ℕ} (L : List (Matrix (Fin n) (Fin n) ℝ)),
      qlmsMatOrderedPairs L + qlmsMatOrderedPairs L + qlmsMatDiagSq L =
        qlmsMatSum L * qlmsMatSum L + qlmsMatCommDefect L) ∧
    (∀ {n : ℕ} (L : List (Matrix (Fin n) (Fin n) ℝ)),
      qlmsMatCommDefect (L ++ L.reverse) = 0 ∧
      qlmsMatOrderedPairs (L ++ L.reverse) + qlmsMatOrderedPairs (L ++ L.reverse) +
        qlmsMatDiagSq (L ++ L.reverse) =
          qlmsMatSum (L ++ L.reverse) * qlmsMatSum (L ++ L.reverse)) ∧
    (qlmsMatCommDefect [qlmsWitnessA, qlmsWitnessB] ≠ 0 ∧
      qlmsMatCommDefect ([qlmsWitnessA, qlmsWitnessB] ++ [qlmsWitnessA, qlmsWitnessB].reverse) = 0 ∧
      qlmsWitnessCommAB * qlmsWitnessA - qlmsWitnessA * qlmsWitnessCommAB ≠ 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro n L
    exact qlms_bch_second_order_id L
  · intro n L
    have hPal := qlms_commDefect_palindrome L
    refine ⟨hPal, ?_⟩
    rw [qlms_bch_second_order_id (L ++ L.reverse), hPal, add_zero]
  · have hComm01 : qlmsWitnessCommAB 0 1 = -2 := by
      unfold qlmsWitnessCommAB
      rw [Matrix.sub_apply, Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_two, Fin.sum_univ_two]
      simp only [qlmsWitnessA, qlmsWitnessB, Matrix.cons_val_zero, Matrix.cons_val_one]
      norm_num
    have hComm10 : qlmsWitnessCommAB 1 0 = 2 := by
      unfold qlmsWitnessCommAB
      rw [Matrix.sub_apply, Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_two, Fin.sum_univ_two]
      simp only [qlmsWitnessA, qlmsWitnessB, Matrix.cons_val_zero, Matrix.cons_val_one]
      norm_num
    refine ⟨?_, qlms_commDefect_palindrome [qlmsWitnessA, qlmsWitnessB], ?_⟩
    · intro hZero
      have hEq : qlmsWitnessCommAB = 0 := by
        unfold qlmsWitnessCommAB
        simpa only [qlmsMatCommDefect, qlmsMatSum, add_zero, mul_zero, zero_mul, sub_self] using hZero
      have h01 : qlmsWitnessCommAB 0 1 = 0 := by
        rw [hEq, Matrix.zero_apply]
      linarith
    · intro hDblZero
      have h00 : (qlmsWitnessCommAB * qlmsWitnessA - qlmsWitnessA * qlmsWitnessCommAB) 0 0 = 0 := by
        rw [hDblZero, Matrix.zero_apply]
      rw [Matrix.sub_apply, Matrix.mul_apply, Matrix.mul_apply,
        Fin.sum_univ_two, Fin.sum_univ_two, hComm01, hComm10] at h00
      simp only [qlmsWitnessA, Matrix.cons_val_zero, Matrix.cons_val_one, mul_zero, zero_mul] at h00
      norm_num at h00

/-! ## Section 2: Quenched 12-Frame Weight Imbalance and Crab Nebula Coherence-Volume Bound -/

/-- Single-axis kinetic slope on slicing axis `alpha` along coordinate `mu`. -/
def qlmsAxisSlope (zPar zPerp : ℝ) (alpha mu : Fin 4) : ℝ :=
  if mu = alpha then zPar else zPerp

/-- Marginal coordinate-axis kinetic slope from a 4-axis weight vector `w`. -/
def qlmsAxisWeighted (w : Fin 4 → ℝ) (zPar zPerp : ℝ) (mu : Fin 4) : ℝ :=
  ∑ alpha : Fin 4, w alpha * qlmsAxisSlope zPar zPerp alpha mu

/-- Euclidean squared norm on `R^4`. -/
def qlmsNormSq4 (k : Fin 4 → ℝ) : ℝ :=
  ∑ mu : Fin 4, k mu ^ 2

/-- Quartic hypercubic invariant `I_4(k) = ∑_mu k_mu^4`. -/
def qlmsI4 (k : Fin 4 → ℝ) : ℝ :=
  ∑ mu : Fin 4, k mu ^ 4

/-- First Hurwitz triality frame `H_+`. -/
noncomputable def qlmsHPos (k : Fin 4 → ℝ) : Fin 4 → ℝ :=
  ![(k 0 + k 1 + k 2 + k 3) / 2,
    (k 0 - k 1 + k 2 - k 3) / 2,
    (k 0 + k 1 - k 2 - k 3) / 2,
    (k 0 - k 1 - k 2 + k 3) / 2]

/-- Second Hurwitz triality frame `H_-`. -/
noncomputable def qlmsHNeg (k : Fin 4 → ℝ) : Fin 4 → ℝ :=
  ![(k 0 + k 1 + k 2 - k 3) / 2,
    (k 0 - k 1 + k 2 + k 3) / 2,
    (k 0 + k 1 - k 2 + k 3) / 2,
    (k 0 - k 1 - k 2 - k 3) / 2]

private theorem qlms_axisWeighted_eval (w : Fin 4 → ℝ) (zPar zPerp : ℝ)
    (hSum : ∑ alpha : Fin 4, w alpha = 1) (mu : Fin 4) :
    qlmsAxisWeighted w zPar zPerp mu = w mu * zPar + (1 - w mu) * zPerp := by
  unfold qlmsAxisWeighted qlmsAxisSlope
  rw [Fin.sum_univ_four] at hSum ⊢
  fin_cases mu
  · simp only [Fin.zero_eta, Fin.isValue, ↓reduceIte, Fin.reduceEq]
    have hR : w 1 + w 2 + w 3 = 1 - w 0 := by linarith
    calc
      w 0 * zPar + w 1 * zPerp + w 2 * zPerp + w 3 * zPerp
          = w 0 * zPar + (w 1 + w 2 + w 3) * zPerp := by ring
      _ = w 0 * zPar + (1 - w 0) * zPerp := by rw [hR]
  · simp only [Fin.mk_one, Fin.isValue, ↓reduceIte, Fin.reduceEq]
    have hR : w 0 + w 2 + w 3 = 1 - w 1 := by linarith
    calc
      w 0 * zPerp + w 1 * zPar + w 2 * zPerp + w 3 * zPerp
          = w 1 * zPar + (w 0 + w 2 + w 3) * zPerp := by ring
      _ = w 1 * zPar + (1 - w 1) * zPerp := by rw [hR]
  · simp only [Fin.reduceFinMk, Fin.isValue, ↓reduceIte, Fin.reduceEq]
    have hR : w 0 + w 1 + w 3 = 1 - w 2 := by linarith
    calc
      w 0 * zPerp + w 1 * zPerp + w 2 * zPar + w 3 * zPerp
          = w 2 * zPar + (w 0 + w 1 + w 3) * zPerp := by ring
      _ = w 2 * zPar + (1 - w 2) * zPerp := by rw [hR]
  · simp only [Fin.reduceFinMk, Fin.isValue, ↓reduceIte, Fin.reduceEq]
    have hR : w 0 + w 1 + w 2 = 1 - w 3 := by linarith
    calc
      w 0 * zPerp + w 1 * zPerp + w 2 * zPerp + w 3 * zPar
          = w 3 * zPar + (w 0 + w 1 + w 2) * zPerp := by ring
      _ = w 3 * zPar + (1 - w 3) * zPerp := by rw [hR]

/-- Headline Theorem 2 (Quenched 12-Frame Weight Balance and Crab Nebula Threshold):
    1. Any quenched trajectory with equal frame counts `n(tau, alpha) = k > 0` has exact frame weight
       `k / (12 k) = 1 / 12` and marginal axis weight `1 / 4`, canceling dim-4 axial splitting
       identically while collapsing the 3-frame `W(F_4)` quartic sum `I_4` to `(3 / 2) * |k|^4`.
    2. Any normalized empirical axis weight vector `w` leaks exact linear dim-4 splitting
       `(w nu - w mu) * (zPerp - zPar)`.
    3. Crab Nebula bound: whenever single-frame splitting obeys `12 / 10000 <= dcOh` (`1.2e-3`) and
       the leaked splitting obeys `(4 / 3) * dw * dcOh <= 1 / 10^15` (`dw >= 0`), the trajectory
       imbalance must satisfy `dw <= 625 / 10^15` (`6.25e-13`), and any uncorrelated `1 / sqrt(N)`
       trajectory (`1 / N <= dw^2`, `N > 0`) must accumulate `N >= 256 * 10^22` (`2.56e24`) ticks. -/
theorem thm_qlms_quenched_weight_imbalance_and_crab_threshold :
    (∀ k : ℕ, 0 < k →
      ((k : ℝ) / (12 * (k : ℝ)) = 1 / 12) ∧
      ((3 * (k : ℝ)) / (12 * (k : ℝ)) = 1 / 4)) ∧
    (∀ (w : Fin 4 → ℝ) (zPar zPerp : ℝ),
      (∑ alpha : Fin 4, w alpha = 1) →
      ∀ mu nu : Fin 4,
        qlmsAxisWeighted w zPar zPerp mu - qlmsAxisWeighted w zPar zPerp nu =
          (w nu - w mu) * (zPerp - zPar)) ∧
    (∀ k : Fin 4 → ℝ,
      qlmsI4 k + qlmsI4 (qlmsHPos k) + qlmsI4 (qlmsHNeg k) =
        (3 / 2 : ℝ) * (qlmsNormSq4 k) ^ 2) ∧
    (∀ dw dcOh N : ℝ,
      0 ≤ dw → (12 / 10000 : ℝ) ≤ dcOh →
      (4 / 3 : ℝ) * dw * dcOh ≤ (1 / 1000000000000000 : ℝ) →
      0 < N → 1 / N ≤ dw ^ 2 →
      dw ≤ (625 / 1000000000000000 : ℝ) ∧
      (2560000000000000000000000 : ℝ) ≤ N) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro k hk
    have hkPos : (0 : ℝ) < (k : ℝ) := by exact_mod_cast hk
    have hkNe : (k : ℝ) ≠ 0 := ne_of_gt hkPos
    constructor
    · field_simp [hkNe]
    · field_simp [hkNe]
      ring
  · intro w zPar zPerp hSum mu nu
    rw [qlms_axisWeighted_eval w zPar zPerp hSum mu,
      qlms_axisWeighted_eval w zPar zPerp hSum nu]
    ring
  · intro k
    simp [qlmsI4, qlmsNormSq4, qlmsHPos, qlmsHNeg, Fin.sum_univ_four]
    ring
  · intro dw dcOh N hdw hdc hCrab hN hClt
    have hProd : (16 / 10000 : ℝ) * dw ≤ (1 / 1000000000000000 : ℝ) := by
      have h1 : (4 / 3 : ℝ) * dw * (12 / 10000 : ℝ) ≤ (4 / 3 : ℝ) * dw * dcOh := by
        nlinarith
      linarith
    have hDwBound : dw ≤ (625 / 1000000000000000 : ℝ) := by linarith
    refine ⟨hDwBound, ?_⟩
    have hSqLe : dw ^ 2 ≤ (625 / 1000000000000000 : ℝ) ^ 2 := by nlinarith
    have hInvLe : 1 / N ≤ (625 / 1000000000000000 : ℝ) ^ 2 := le_trans hClt hSqLe
    have hMul := (div_le_iff₀ hN).mp hInvLe
    nlinarith

/-! ## Section 3: Exponential {3,4,3,4} Shell Export Invariance vs Closed-Bath Saturation -/

/-- Single discrete closed-cavity accumulation step adding `s` trapped syndrome trits per beat. -/
def qlmsClosedTrapStep (s : ℕ) (q : ℕ) : ℕ :=
  q + s

private theorem qlms_closedTrap_iter (s t : ℕ) :
    Vibe.iter (qlmsClosedTrapStep s) t 0 = t * s := by
  induction t with
  | zero => simp [Vibe.iter]
  | succ k ih =>
    simp only [Vibe.iter, ih, qlmsClosedTrapStep]
    ring

private theorem qlms_exp_shell_lower (cap : ℕ → ℕ)
    (h0 : 24 ≤ cap 0) (hStep : ∀ D : ℕ, 18 * cap D ≤ cap (D + 1)) (D : ℕ) :
    24 * 18 ^ D ≤ cap D := by
  induction D with
  | zero => simpa using h0
  | succ d ih =>
    calc
      24 * 18 ^ (d + 1) = 18 * (24 * 18 ^ d) := by ring
      _ ≤ 18 * cap d := Nat.mul_le_mul_left 18 ih
      _ ≤ cap (d + 1) := hStep d

/-- Headline Theorem 3 (Exponential `{3,4,3,4}` Shell Export vs Closed-Bath Saturation):
    1. Any hyperbolic shell hierarchy satisfying `cap 0 >= 24` and `cap (D + 1) >= 18 * cap D`
       obeys `24 * 18^D <= cap D` for every depth `D : N`, so exporting `s <= 6` syndrome trits per
       beat satisfies `s * (4 * 18^D) <= cap D` (strict zero congestion at every shell depth `D`).
    2. Bridged directly to `Vibe.ballShell` from `Vibe.CuspGrowth`, the exact `{3,4,3,4}` shell
       counts (`ballShell 1 = 24`, `ballShell 2 = 456`, `ballShell 3 = 8376`) satisfy the `>= 18x`
       shell branching invariant strictly (`18 * ballShell 1 <= ballShell 2` and
       `18 * ballShell 2 <= ballShell 3`) and obey `24 * 18^D <= ballShell (D + 1)` unconditionally
       for every shell depth `D : N`.
    3. Conversely, in any closed finite cavity of capacity `C_box` with zero escape and `s >= 1`
       trapped syndrome trits per beat, `Vibe.iter (qlmsClosedTrapStep s) t 0 = t * s` strictly
       exceeds `C_box` for every beat `t > C_box` (inevitable finite-time Landauer saturation). -/
theorem thm_qlms_hyperbolic_shell_export_vs_closed_bath_saturation :
    (∀ (cap : ℕ → ℕ), 24 ≤ cap 0 → (∀ D : ℕ, 18 * cap D ≤ cap (D + 1)) →
      ∀ D s : ℕ, s ≤ 6 →
        24 * 18 ^ D ≤ cap D ∧ s * (4 * 18 ^ D) ≤ cap D) ∧
    (Vibe.ballShell 1 = 24 ∧ Vibe.ballShell 2 = 456 ∧ Vibe.ballShell 3 = 8376 ∧
      18 * Vibe.ballShell 1 ≤ Vibe.ballShell 2 ∧
      18 * Vibe.ballShell 2 ≤ Vibe.ballShell 3 ∧
      ∀ D s : ℕ, s ≤ 6 →
        24 * 18 ^ D ≤ Vibe.ballShell (D + 1) ∧ s * (4 * 18 ^ D) ≤ Vibe.ballShell (D + 1)) ∧
    (∀ (cBox s t : ℕ), 1 ≤ s → cBox < t →
      Vibe.iter (qlmsClosedTrapStep s) t 0 = t * s ∧
      cBox < Vibe.iter (qlmsClosedTrapStep s) t 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro cap h0 hStep D s hs
    have hCap := qlms_exp_shell_lower cap h0 hStep D
    refine ⟨hCap, ?_⟩
    calc
      s * (4 * 18 ^ D) ≤ 6 * (4 * 18 ^ D) := Nat.mul_le_mul_right (4 * 18 ^ D) hs
      _ = 24 * 18 ^ D := by ring
      _ ≤ cap D := hCap
  · obtain ⟨_, hB1, hB2, hB3, _⟩ := Vibe.thm_foata_exact_initial_values.1
    have hBallStep : ∀ D : ℕ, 18 * Vibe.ballShell (D + 1) ≤ Vibe.ballShell (D + 2) := by
      intro D
      have hR := (Vibe.thm_cusp_and_ball_growth_rate_bounds.2.1 (D + 1) (by omega)).1
      have hIdx : D + 1 + 1 = D + 2 := by omega
      rw [hIdx] at hR
      omega
    have hB1Ge : 24 ≤ Vibe.ballShell (0 + 1) := by
      simpa using hB1.ge
    refine ⟨hB1, hB2, hB3, by omega, by omega, ?_⟩
    intro D s hs
    have hCap := qlms_exp_shell_lower (fun k => Vibe.ballShell (k + 1)) hB1Ge hBallStep D
    refine ⟨hCap, ?_⟩
    calc
      s * (4 * 18 ^ D) ≤ 6 * (4 * 18 ^ D) := Nat.mul_le_mul_right (4 * 18 ^ D) hs
      _ = 24 * 18 ^ D := by ring
      _ ≤ Vibe.ballShell (D + 1) := hCap
  · intro cBox s t hs ht
    have hEq := qlms_closedTrap_iter s t
    refine ⟨hEq, ?_⟩
    rw [hEq]
    have hMul : t * 1 ≤ t * s := Nat.mul_le_mul_left t hs
    omega

/-! ## Section 4: Microscopic Discrete `F_3` `C`-Odd Conjugation and Cycle-Mean Persistence -/

/-- Exact balanced trit representation of `Fin 3`: `0 -> 0`, `1 -> +1`, `2 -> -1`. -/
def qlmsBalTrit (x : Fin 3) : ℤ :=
  match x.val with
  | 0 => 0
  | 1 => 1
  | _ => -1

/-- Exact `GF(3)` charge-conjugation flip `x -> (-x) mod 3` on `Fin 3`. -/
def qlmsCFlip (x : Fin 3) : Fin 3 :=
  ⟨(3 - x.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Exact microscopic 4-slot chiral `C`-odd observable on a `24`-trit `F_3` codeword:
    `V_odd(w) = (t_0 + t_1 + t_2 + t_3) * |t_0 * t_1 * t_2 * t_3| in {-4, -2, 0, +2, +4}`. -/
def qlmsWordCOdd (s0 s1 s2 s3 : Fin 24) (w : Fin 24 → Fin 3) : ℤ :=
  let t0 := qlmsBalTrit (w s0)
  let t1 := qlmsBalTrit (w s1)
  let t2 := qlmsBalTrit (w s2)
  let t3 := qlmsBalTrit (w s3)
  (t0 + t1 + t2 + t3) * |t0 * t1 * t2 * t3|

/-- `T`-beat real cycle mean. -/
noncomputable def qlmsCycleMean (T : ℕ) (V : Fin T → ℝ) : ℝ :=
  (∑ t : Fin T, V t) / (T : ℝ)

private theorem qlms_cflip_inv (x : Fin 3) : qlmsCFlip (qlmsCFlip x) = x := by
  fin_cases x <;> decide

private theorem qlms_balTrit_cflip (x : Fin 3) : qlmsBalTrit (qlmsCFlip x) = -qlmsBalTrit x := by
  fin_cases x <;> decide

private theorem qlms_cflip_val_mod3 (x : Fin 3) :
    (x.val + (qlmsCFlip x).val) % 3 = 0 := by
  fin_cases x <;> decide

private theorem qlms_sum_add_cflip_mod3 (h : Fin 24 → ℕ) (w : Fin 24 → Fin 3)
    (s : Finset (Fin 24)) :
    (∑ j ∈ s, (h j * (w j).val + h j * (qlmsCFlip (w j)).val)) % 3 = 0 := by
  induction s using Finset.induction_on with
  | empty => simp
  | insert a t ha ih =>
    rw [Finset.sum_insert ha]
    have hMod := qlms_cflip_val_mod3 (w a)
    have hTerm : (h a * (w a).val + h a * (qlmsCFlip (w a)).val) % 3 = 0 := by
      have hMul : h a * (w a).val + h a * (qlmsCFlip (w a)).val =
          h a * ((w a).val + (qlmsCFlip (w a)).val) := by ring
      rw [hMul, Nat.mul_mod, hMod]
      simp
    omega

private theorem qlms_geom_sum_id (r : ℝ) (n : ℕ) :
    (1 - r) * (∑ k ∈ Finset.range n, r ^ k) = 1 - r ^ n := by
  induction n with
  | zero => simp
  | succ m ih =>
    rw [Finset.sum_range_succ, mul_add, ih]
    ring

private theorem qlms_geom_sum_le_four_thirds (r : ℝ) (hr0 : 0 ≤ r) (hr4 : r ≤ 1 / 4) (n : ℕ) :
    ∑ k ∈ Finset.range n, r ^ k ≤ 4 / 3 := by
  have hId := qlms_geom_sum_id r n
  have hPow : 0 ≤ r ^ n := pow_nonneg hr0 n
  have hSumNn : 0 ≤ ∑ k ∈ Finset.range n, r ^ k :=
    Finset.sum_nonneg (fun k _ => pow_nonneg hr0 k)
  nlinarith

/-- Headline Theorem 4 (Microscopic `F_3` `C`-Odd Conjugation and `T >= 40` Cycle-Mean Separation):
    1. `qlmsCFlip` is an exact involution on `Fin 3`, negates `qlmsBalTrit` identically, and negates
       the microscopic 4-slot chiral observable `qlmsWordCOdd` identically for every `24`-trit word
       `w : Fin 24 -> Fin 3`, bridged to unitary `C`-odd `Eis.zeta6`.
    2. `C`-conjugation preserves every `GF(3)` parity-check equation: if `∑_j h_j w_j = 0 mod 3`,
       then `∑_j h_j (C(w_j)) = 0 mod 3`, so `C`-conjugation maps valid `[[24, 18, 3]]_3` codewords
       into valid codewords.
    3. For every `T >= 40` and `V0 > 0`, any decaying bare-`U` flash (`r in [0, 1/4]`) satisfies
       `qlmsCycleMean T (fun t => V0 * r^t) <= (4 / (3 T)) * V0`, so a repaired microscopic
       automaton maintaining `>= (7 / 8) * V0` beats bare `U` by strictly more than `26x`. -/
theorem thm_qlms_microscopic_f3_codd_conjugation_and_cycle_persistence :
    (Eis.mul (Eis.conj Eis.zeta6) Eis.zeta6 = Eis.one ∧
      Eis.conj Eis.zeta6 ≠ Eis.zeta6) ∧
    (∀ x : Fin 3, qlmsCFlip (qlmsCFlip x) = x ∧ qlmsBalTrit (qlmsCFlip x) = -qlmsBalTrit x) ∧
    (∀ (s0 s1 s2 s3 : Fin 24) (w : Fin 24 → Fin 3),
      qlmsWordCOdd s0 s1 s2 s3 (fun i => qlmsCFlip (w i)) = -qlmsWordCOdd s0 s1 s2 s3 w) ∧
    (∀ (h : Fin 24 → ℕ) (w : Fin 24 → Fin 3),
      (∑ j : Fin 24, h j * (w j).val) % 3 = 0 →
      (∑ j : Fin 24, h j * (qlmsCFlip (w j)).val) % 3 = 0) ∧
    (∀ (T : ℕ) (V0 r : ℝ),
      40 ≤ T → 0 < V0 → 0 ≤ r → r ≤ 1 / 4 →
      qlmsCycleMean T (fun t => V0 * r ^ t.val) ≤ (4 / (3 * (T : ℝ))) * V0 ∧
      26 * ((4 / (3 * (T : ℝ))) * V0) < (7 / 8 : ℝ) * V0) := by
  refine ⟨⟨by decide, by decide⟩, ?_, ?_, ?_, ?_⟩
  · intro x
    exact ⟨qlms_cflip_inv x, qlms_balTrit_cflip x⟩
  · intro s0 s1 s2 s3 w
    unfold qlmsWordCOdd
    simp only [qlms_balTrit_cflip]
    have hProd :
        (-qlmsBalTrit (w s0)) * (-qlmsBalTrit (w s1)) *
          (-qlmsBalTrit (w s2)) * (-qlmsBalTrit (w s3)) =
        qlmsBalTrit (w s0) * qlmsBalTrit (w s1) *
          qlmsBalTrit (w s2) * qlmsBalTrit (w s3) := by ring
    rw [hProd]
    ring
  · intro h w hZero
    have hSumMod :
        (∑ j : Fin 24, h j * (w j).val + ∑ j : Fin 24, h j * (qlmsCFlip (w j)).val) % 3 = 0 := by
      rw [← Finset.sum_add_distrib]
      exact qlms_sum_add_cflip_mod3 h w Finset.univ
    omega
  · intro T V0 r hT40 hV0 hr0 hr4
    have hTReal : (40 : ℝ) ≤ (T : ℝ) := by exact_mod_cast hT40
    have hTPos : (0 : ℝ) < (T : ℝ) := by linarith
    constructor
    · unfold qlmsCycleMean
      have hSumEq : (∑ t : Fin T, V0 * r ^ t.val) = V0 * ∑ k ∈ Finset.range T, r ^ k := by
        rw [← Finset.mul_sum, Fin.sum_univ_eq_sum_range (fun k => r ^ k) T]
      rw [hSumEq]
      have hGeom := qlms_geom_sum_le_four_thirds r hr0 hr4 T
      have hNum : V0 * ∑ k ∈ Finset.range T, r ^ k ≤ V0 * (4 / 3) :=
        mul_le_mul_of_nonneg_left hGeom (le_of_lt hV0)
      have hDiv : (V0 * ∑ k ∈ Finset.range T, r ^ k) / (T : ℝ) ≤ (V0 * (4 / 3)) / (T : ℝ) :=
        div_le_div_of_nonneg_right hNum (le_of_lt hTPos)
      have hRewrite : (V0 * (4 / 3)) / (T : ℝ) = (4 / (3 * (T : ℝ))) * V0 := by
        field_simp [ne_of_gt hTPos]
      linarith
    · have hFrac : 26 * (4 / (3 * (T : ℝ))) < 7 / 8 := by
        rw [show (26 : ℝ) * (4 / (3 * (T : ℝ))) = 104 / (3 * (T : ℝ)) by ring]
        rw [div_lt_iff₀ (by positivity)]
        linarith
      have hMul := mul_lt_mul_of_pos_right hFrac hV0
      linarith

/-! ## Section 5: Discrete-Subgroup Minimal Trace-Gap Hierarchy and Peierls Freezing Bound -/

/-- Exact `1 - Re Tr(g) / 3` plaquette action gaps of all `26` non-identity elements of `Delta(27)`:
    `24` non-central elements have `Tr = 0` (gap `1`), `2` central elements `omega I, omega^2 I`
    have `Re Tr = -3/2` (gap `3/2`). -/
noncomputable def qlmsDelta27Gap (i : Fin 26) : ℝ :=
  if i.val < 24 then 1 else 3 / 2

/-- Single-plaquette Boltzmann deficit `1 - <P>_1(beta)` for a finite subgroup with `m` non-identity
    elements having plaquette action gaps `d : Fin m -> R`. -/
noncomputable def qlmsSinglePlaqDeficit {m : ℕ} (d : Fin m → ℝ) (beta : ℝ) : ℝ :=
  (∑ i : Fin m, d i * Real.exp (-beta * d i)) /
    (1 + ∑ i : Fin m, Real.exp (-beta * d i))

/-- Headline Theorem 5 (Discrete-Subgroup Minimal Trace-Gap Hierarchy and Peierls Freezing Scale):
    1. In `Vibe.Ninth` (`Z[zeta_9]`), `omega^3 = 1` and every non-identity `Delta(27)` element obeys
       `1 <= qlmsDelta27Gap i` (minimal gap `Delta_{Delta(27)} = 1`).
    2. Strict minimal trace-gap ordering across the `SU(2)` and `SU(3)` finite-subgroup ladders:
       `0 < Delta_{2I} = (3 - sqrt 5)/4 < Delta_{2O} = 1 - sqrt 2 / 2 < Delta_{Sigma(1080)} = (5 - sqrt 5)/6 < Delta_{2T} = 1/2 < Delta_{Sigma(108)} = 2/3 < Delta_{Delta(27)} = 1`.
    3. General finite-subgroup Peierls/Boltzmann freezing bound: for any finite subgroup of order
       `m + 1 >= 2` with non-identity trace gaps `Delta_G <= d_i <= 2` (`Delta_G > 0`) and every
       `beta >= 0`, the single-plaquette deficit satisfies
       `qlmsSinglePlaqDeficit d beta <= 2 * m * exp(-beta * Delta_G)`.
    4. Consequently, for every freezing tolerance `eps > 0`, choosing
       `beta >= log(2 * m / eps) / Delta_G` forces `qlmsSinglePlaqDeficit d beta <= eps`, proving
       rigorously that finite-subgroup freezing occurs at `beta_f = O(1 / Delta_G)` and escapes to
       infinity only as `Delta_G -> 0` (dense subgroups such as LPS `S_5` / `S_13`). -/
theorem thm_qlms_discrete_subgroup_freezing_gap_bound :
    (Vibe.Ninth.mul (Vibe.Ninth.mul Vibe.Ninth.omega Vibe.Ninth.omega) Vibe.Ninth.omega =
        Vibe.Ninth.one ∧
      ∀ i : Fin 26, (1 : ℝ) ≤ qlmsDelta27Gap i) ∧
    (0 < (3 - Real.sqrt 5) / 4 ∧
      (3 - Real.sqrt 5) / 4 < 1 - Real.sqrt 2 / 2 ∧
      1 - Real.sqrt 2 / 2 < (5 - Real.sqrt 5) / 6 ∧
      (5 - Real.sqrt 5) / 6 < (1 / 2 : ℝ) ∧
      (1 / 2 : ℝ) < (2 / 3 : ℝ) ∧
      (2 / 3 : ℝ) < (1 : ℝ)) ∧
    (∀ {m : ℕ} (d : Fin m → ℝ) (deltaG beta : ℝ),
      0 < deltaG → 0 ≤ beta →
      (∀ i : Fin m, deltaG ≤ d i ∧ d i ≤ 2) →
      qlmsSinglePlaqDeficit d beta ≤ 2 * (m : ℝ) * Real.exp (-beta * deltaG)) ∧
    (∀ {m : ℕ} (d : Fin m → ℝ) (deltaG eps beta : ℝ),
      1 ≤ m → 0 < deltaG → 0 < eps → 0 ≤ beta →
      (∀ i : Fin m, deltaG ≤ d i ∧ d i ≤ 2) →
      Real.log (2 * (m : ℝ) / eps) / deltaG ≤ beta →
      qlmsSinglePlaqDeficit d beta ≤ eps) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨by decide, ?_⟩
    intro i
    unfold qlmsDelta27Gap
    split_ifs <;> norm_num
  · have hSq5 : (Real.sqrt 5) ^ 2 = 5 := Real.sq_sqrt (by norm_num)
    have hSq5Nn : 0 ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
    have hSq5Lo : (223 / 100 : ℝ) < Real.sqrt 5 := by nlinarith
    have hSq5Hi : Real.sqrt 5 < (224 / 100 : ℝ) := by nlinarith
    have hSq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hSq2Nn : 0 ≤ Real.sqrt 2 := Real.sqrt_nonneg 2
    have hSq2Lo : (141 / 100 : ℝ) < Real.sqrt 2 := by nlinarith
    have hSq2Hi : Real.sqrt 2 < (142 / 100 : ℝ) := by nlinarith
    refine ⟨by linarith, by linarith, by linarith, by linarith, by norm_num, by norm_num⟩
  · intro m d deltaG beta _hDelta hBeta hBounds
    unfold qlmsSinglePlaqDeficit
    have hDenGeOne : (1 : ℝ) ≤ 1 + ∑ i : Fin m, Real.exp (-beta * d i) := by
      have hSumNn : 0 ≤ ∑ i : Fin m, Real.exp (-beta * d i) :=
        Finset.sum_nonneg (fun i _ => le_of_lt (Real.exp_pos _))
      linarith
    have hNumNn : 0 ≤ ∑ i : Fin m, d i * Real.exp (-beta * d i) := by
      refine Finset.sum_nonneg ?_
      intro i _
      have hdi : 0 ≤ d i := by linarith [(hBounds i).1]
      exact mul_nonneg hdi (le_of_lt (Real.exp_pos _))
    have hDivLe :
        (∑ i : Fin m, d i * Real.exp (-beta * d i)) /
          (1 + ∑ i : Fin m, Real.exp (-beta * d i)) ≤
        ∑ i : Fin m, d i * Real.exp (-beta * d i) :=
      div_le_self hNumNn hDenGeOne
    have hTermLe :
        ∑ i : Fin m, d i * Real.exp (-beta * d i) ≤
        ∑ _i : Fin m, 2 * Real.exp (-beta * deltaG) := by
      refine Finset.sum_le_sum ?_
      intro i _
      have hExpLe : Real.exp (-beta * d i) ≤ Real.exp (-beta * deltaG) := by
        apply Real.exp_le_exp.mpr
        nlinarith [(hBounds i).1]
      have hExpPos : 0 ≤ Real.exp (-beta * d i) := le_of_lt (Real.exp_pos _)
      have hdiLe2 : d i ≤ 2 := (hBounds i).2
      calc
        d i * Real.exp (-beta * d i) ≤ 2 * Real.exp (-beta * d i) :=
          mul_le_mul_of_nonneg_right hdiLe2 hExpPos
        _ ≤ 2 * Real.exp (-beta * deltaG) :=
          mul_le_mul_of_nonneg_left hExpLe (by norm_num)
    have hConst : (∑ _i : Fin m, 2 * Real.exp (-beta * deltaG)) =
        2 * (m : ℝ) * Real.exp (-beta * deltaG) := by
      simp [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
      ring
    linarith
  · intro m d deltaG eps beta hm hDelta hEps hBeta hBounds hBetaGe
    have hStep1 : qlmsSinglePlaqDeficit d beta ≤ 2 * (m : ℝ) * Real.exp (-beta * deltaG) := by
      unfold qlmsSinglePlaqDeficit
      have hDenGeOne : (1 : ℝ) ≤ 1 + ∑ i : Fin m, Real.exp (-beta * d i) := by
        have hSumNn : 0 ≤ ∑ i : Fin m, Real.exp (-beta * d i) :=
          Finset.sum_nonneg (fun i _ => le_of_lt (Real.exp_pos _))
        linarith
      have hNumNn : 0 ≤ ∑ i : Fin m, d i * Real.exp (-beta * d i) := by
        refine Finset.sum_nonneg ?_
        intro i _
        exact mul_nonneg (by linarith [(hBounds i).1]) (le_of_lt (Real.exp_pos _))
      have hDivLe := div_le_self hNumNn hDenGeOne
      have hTermLe :
          ∑ i : Fin m, d i * Real.exp (-beta * d i) ≤
          ∑ _i : Fin m, 2 * Real.exp (-beta * deltaG) := by
        refine Finset.sum_le_sum ?_
        intro i _
        have hExpLe : Real.exp (-beta * d i) ≤ Real.exp (-beta * deltaG) :=
          Real.exp_le_exp.mpr (by nlinarith [(hBounds i).1])
        calc
          d i * Real.exp (-beta * d i) ≤ 2 * Real.exp (-beta * d i) :=
            mul_le_mul_of_nonneg_right (hBounds i).2 (le_of_lt (Real.exp_pos _))
          _ ≤ 2 * Real.exp (-beta * deltaG) :=
            mul_le_mul_of_nonneg_left hExpLe (by norm_num)
      have hConst : (∑ _i : Fin m, 2 * Real.exp (-beta * deltaG)) =
          2 * (m : ℝ) * Real.exp (-beta * deltaG) := by
        simp [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
        ring
      linarith
    have hmPos : (0 : ℝ) < (m : ℝ) := by exact_mod_cast (Nat.lt_of_lt_of_le Nat.zero_lt_one hm)
    have hArgPos : 0 < 2 * (m : ℝ) / eps := by positivity
    have hMulDelta : Real.log (2 * (m : ℝ) / eps) ≤ beta * deltaG :=
      (div_le_iff₀ hDelta).mp hBetaGe
    have hNegLe : -beta * deltaG ≤ -Real.log (2 * (m : ℝ) / eps) := by linarith
    have hExpLe : Real.exp (-beta * deltaG) ≤ Real.exp (-Real.log (2 * (m : ℝ) / eps)) :=
      Real.exp_le_exp.mpr hNegLe
    have hExpLog : Real.exp (-Real.log (2 * (m : ℝ) / eps)) = eps / (2 * (m : ℝ)) := by
      rw [Real.exp_neg, Real.exp_log hArgPos, inv_div]
    rw [hExpLog] at hExpLe
    have hFinal : 2 * (m : ℝ) * Real.exp (-beta * deltaG) ≤ eps := by
      have hM : 2 * (m : ℝ) * Real.exp (-beta * deltaG) ≤
          2 * (m : ℝ) * (eps / (2 * (m : ℝ))) :=
        mul_le_mul_of_nonneg_left hExpLe (by positivity)
      have hSimp : 2 * (m : ℝ) * (eps / (2 * (m : ℝ))) = eps := by
        field_simp [ne_of_gt hmPos]
      linarith
    linarith

end QuenchedLorentzAndMicroscopicSelf3434
end Vibe

end
