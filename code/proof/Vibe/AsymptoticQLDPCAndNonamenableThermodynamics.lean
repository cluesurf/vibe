module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Vibe.CuspGrowth

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Asymptotic qLDPC Congruence Bounds and Non-Amenable Thermodynamics

Scope: Constructive Lean 4.35.0 formalization of five structural theorems accompanying
`code/physics/asymptotic-qldpc-and-nonamenable-thermodynamics.ts`,
`code/compute/physics/asymptotic-qldpc-thermo-rust/`, and
`test/verify/asymptotic-qldpc-and-nonamenable-thermodynamics.ts`:
1. Principal congruence subgroup `Gamma(p) <= SL(2, Z)` quadratic trace identity, universal
   non-parabolic trace lower bound `|tr(M)| >= p^2 - 2`, constructive sharpness witness
   achieving `|tr(M_sharp(p))| = p^2 - 2`, exact `5 x 5` orthogonal Lorentz congruence trace
   identity `2 tr(A) = -p tr(J A^T J A)` yielding `tr(I_5 + p A) = 5 + p^2 q` for odd `p`,
   and separated logarithmic systolic bounds `ln(p^2 - 2) >= (1/2) ln(|PSL(2, F_p)|)` (2D spinor)
   and `acosh((p^2 + 2)/2) >= (1/6) ln(|O(5, F_p)|)` (4D vector representation).
2. Exact Bethe/Cayley tree non-amenable thermodynamic threshold ordering `0 < beta_u < beta_SG`
   for `q = 2` Ising and `beta_lin < beta_SG` for `q = 3` Potts across every branching factor
   `b >= 2` (covering `b = 17` and `b = 23`), together with exact window collapse at `b = 1`.
3. Exact `24 = 6 + 18` horosphere lateral-versus-bulk port partition bridged to
   `Vibe.CuspGrowth`, proving unavoidable `O(1/R)` Landauer entropy saturation above
   `R_max = 6 C / s` for pure 3D Euclidean cavities versus uniform `O(1)` non-saturating
   keeping budgets for all `R > 0` when `0 < s <= 18 C`.
4. Exact Wilson binomial confidence-interval containment in `[0, 1]`, strict disjoint-interval
   ordering certification for single-shot threshold crossings, and exact half-width bound
   `wilsonHalfWidth <= z / (2 * sqrt(n + z^2))`.
5. Strong-subadditivity fragment mutual-information monotonicity `I(S : F_1) <= I(S : F_1 F_2)`,
   pure-state antisymmetric plateau conservation `I(S : F) + I(S : E') = 2 H(S)`, and exact
   matrix-level no-signaling of the reduced system density matrix `rho_S` under arbitrary
   environment-side unitaries `U_E` over any commutative star-ring `R`.

Does not prove: Polynomial homological 2-systole distance scaling `d = Theta(n^alpha)` (`alpha > 0`)
on compact 4D hyperbolic manifolds, infinite-volume interacting many-body KMS equilibrium states
on loopy `{3,4,3,4}` lattices beyond tree recursions and finite-patch controls, selective
autonomous cold-channel routing by a kept 4D QCA organism, or spontaneous pointer-basis emergence
without specified local link couplings.

Five unconditional public headline theorems:
1. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_congruence_trace_systole_lower_bound`
2. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_bethe_uniqueness_vs_reconstruction_ordering`
3. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_husk_bulk_landauer_keeping_budget`
4. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_wilson_interval_and_threshold_crossing`
5. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_pointer_fragment_cmi_monotonicity_and_no_signaling`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace AsymptoticQLDPCAndNonamenableThermodynamics

open scoped Matrix

/-! ## Section 1: Principal Congruence Subgroup Trace and Logarithmic Systole Lower Bounds -/

/-- Determinant of a `2 x 2` integer matrix. -/
def det2 (M : Matrix (Fin 2) (Fin 2) ℤ) : ℤ :=
  M 0 0 * M 1 1 - M 0 1 * M 1 0

/-- Trace of a `2 x 2` integer matrix. -/
def tr2 (M : Matrix (Fin 2) (Fin 2) ℤ) : ℤ :=
  M 0 0 + M 1 1

/-- Congruence-level perturbation matrix `I_2 + p * A`. -/
def congruenceLift (p : ℤ) (A : Matrix (Fin 2) (Fin 2) ℤ) : Matrix (Fin 2) (Fin 2) ℤ :=
  Matrix.of fun i j => (if i = j then (1 : ℤ) else 0) + p * A i j

/-- Sharp hyperbolic witness `M_sharp(p) = [[1 - p^2, -p], [p, 1]]` in `Gamma(p) <= SL(2, Z)`. -/
def sharpWitnessA (p : ℤ) : Matrix (Fin 2) (Fin 2) ℤ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => -p
    | 0, 1 => -1
    | 1, 0 => 1
    | _, _ => 0

/-- Exact group order formula for `PSL(2, F_p)` (real-valued for logarithmic comparison). -/
noncomputable def psl2OrderReal (p : ℝ) : ℝ :=
  p * (p ^ 2 - 1) / 2

/-- Exact group order formula for `O(5, F_p)` (real-valued for logarithmic comparison). -/
def o5OrderReal (p : ℝ) : ℝ :=
  2 * p ^ 4 * (p ^ 2 - 1) * (p ^ 4 - 1)

/-- Diagonal `5 x 5` Lorentz metric `J = diag(-1, 1, 1, 1, 1)` on `Z^{4,1}`. -/
def lorentzJ : Matrix (Fin 5) (Fin 5) ℤ :=
  Matrix.of fun i j => if i = j then (if i = 0 then -1 else 1) else 0

/-- Trace of a `5 x 5` integer matrix. -/
def tr5 (M : Matrix (Fin 5) (Fin 5) ℤ) : ℤ :=
  ∑ i : Fin 5, M i i

/-- Congruence-level `5 x 5` perturbation matrix `I_5 + p * A`. -/
def congruenceLift5 (p : ℤ) (A : Matrix (Fin 5) (Fin 5) ℤ) : Matrix (Fin 5) (Fin 5) ℤ :=
  Matrix.of fun i j => (if i = j then (1 : ℤ) else 0) + p * A i j

/-- Explicit `p = 7` integer perturbation matrix `A_7` giving
    `M_7 = I_5 + 7 A_7 = [[99,70,70],[70,50,49],[70,49,50]] (+) I_2 in Gamma_4(7) <= SO^+(4,1; Z)`. -/
def o41WitnessA7 : Matrix (Fin 5) (Fin 5) ℤ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 14
    | 0, 1 => 10
    | 0, 2 => 10
    | 1, 0 => 10
    | 1, 1 => 7
    | 1, 2 => 7
    | 2, 0 => 10
    | 2, 1 => 7
    | 2, 2 => 7
    | _, _ => 0

private theorem aqnt_congruence_det_trace (p : ℤ) (A : Matrix (Fin 2) (Fin 2) ℤ)
    (hDet : det2 (congruenceLift p A) = 1) :
    p * tr2 A = -p ^ 2 * det2 A := by
  have h01 : ((0 : Fin 2) = 1) = False := by decide
  have h10 : ((1 : Fin 2) = 0) = False := by decide
  unfold det2 tr2 congruenceLift at *
  simp only [Matrix.of_apply, h01, h10, ↓reduceIte, zero_add] at hDet
  linarith

private theorem aqnt_congruence_trace_formula (p : ℤ)
    (A : Matrix (Fin 2) (Fin 2) ℤ) (hDet : det2 (congruenceLift p A) = 1) :
    tr2 (congruenceLift p A) = 2 - p ^ 2 * det2 A := by
  have h1 := aqnt_congruence_det_trace p A hDet
  unfold tr2 congruenceLift at *
  simp only [Matrix.of_apply, ↓reduceIte]
  linarith

private theorem aqnt_orth5_diag_entry (p : ℤ) (A : Matrix (Fin 5) (Fin 5) ℤ)
    (hOrth : (congruenceLift5 p A)ᵀ * lorentzJ * congruenceLift5 p A = lorentzJ) :
    2 * p * tr5 A = -p ^ 2 * tr5 (lorentzJ * Aᵀ * lorentzJ * A) := by
  have h0 := congr_fun (congr_fun hOrth 0) 0
  have h1 := congr_fun (congr_fun hOrth 1) 1
  have h2 := congr_fun (congr_fun hOrth 2) 2
  have h3 := congr_fun (congr_fun hOrth 3) 3
  have h4 := congr_fun (congr_fun hOrth 4) 4
  simp only [Matrix.mul_apply, Matrix.transpose_apply, congruenceLift5, lorentzJ,
    Matrix.of_apply, Fin.sum_univ_five] at h0 h1 h2 h3 h4
  norm_num at h0 h1 h2 h3 h4
  unfold tr5
  simp only [Matrix.mul_apply, Matrix.transpose_apply, lorentzJ, Matrix.of_apply,
    Fin.sum_univ_five]
  norm_num
  linarith

private theorem aqnt_orth5_congruence_trace (p : ℤ) (A : Matrix (Fin 5) (Fin 5) ℤ)
    (hp : 3 ≤ p)
    (hOrth : (congruenceLift5 p A)ᵀ * lorentzJ * congruenceLift5 p A = lorentzJ) :
    2 * tr5 A = -p * tr5 (lorentzJ * Aᵀ * lorentzJ * A) ∧
    (p % 2 = 1 → ∃ q : ℤ, tr5 A = p * q ∧ tr5 (congruenceLift5 p A) = 5 + p ^ 2 * q) := by
  have hMul := aqnt_orth5_diag_entry p A hOrth
  have hFac : p * (2 * tr5 A + p * tr5 (lorentzJ * Aᵀ * lorentzJ * A)) = 0 := by linarith
  have hpNe : p ≠ 0 := by omega
  have hZero : 2 * tr5 A + p * tr5 (lorentzJ * Aᵀ * lorentzJ * A) = 0 :=
    (mul_eq_zero.mp hFac).resolve_left hpNe
  have hMain : 2 * tr5 A = -p * tr5 (lorentzJ * Aᵀ * lorentzJ * A) := by linarith
  refine ⟨hMain, ?_⟩
  intro hOdd
  set Q : ℤ := -tr5 (lorentzJ * Aᵀ * lorentzJ * A)
  have hEq : 2 * tr5 A = p * Q := by linarith
  have hQEven : Q % 2 = 0 := by
    have hMod : (p * Q) % 2 = 0 := by omega
    rw [Int.mul_emod, hOdd] at hMod
    omega
  refine ⟨Q / 2, ?_, ?_⟩
  · have hQ2 : Q = 2 * (Q / 2) := by omega
    have h2 : 2 * tr5 A = 2 * (p * (Q / 2)) := by
      calc
        2 * tr5 A = p * Q := hEq
        _ = p * (2 * (Q / 2)) := by rw [← hQ2]
        _ = 2 * (p * (Q / 2)) := by ring
    omega
  · have hQ2 : Q = 2 * (Q / 2) := by omega
    have hTrA : tr5 A = p * (Q / 2) := by
      have h2 : 2 * tr5 A = 2 * (p * (Q / 2)) := by
        calc
          2 * tr5 A = p * Q := hEq
          _ = p * (2 * (Q / 2)) := by rw [← hQ2]
          _ = 2 * (p * (Q / 2)) := by ring
      omega
    have hLiftTr : tr5 (congruenceLift5 p A) = 5 + p * tr5 A := by
      unfold tr5 congruenceLift5
      simp only [Matrix.of_apply, Fin.sum_univ_five, ↓reduceIte]
      ring
    rw [hLiftTr, hTrA]
    ring

/-- Headline Theorem 1 (`thm_aqnt_congruence_trace_systole_lower_bound`):
    1. Every matrix `M = I_2 + p A` in `Gamma(p) <= SL(2, Z)` (`p >= 3`) satisfies the exact
       quadratic trace identity `tr2 M = 2 - p^2 * det2 A`.
    2. Every non-parabolic element (`tr2 M != 2` and `tr2 M != -2`) satisfies the universal
       trace-norm lower bound `|tr2 M| >= p^2 - 2`.
    3. The constructive witness `congruenceLift p (sharpWitnessA p)` lies in `Gamma(p)` with
       `det2 = 1` and achieves the bound sharply (`|tr2| = p^2 - 2`).
    4. Every `5 x 5` orthogonal Lorentz congruence matrix `M = I_5 + p A` satisfying
       `M^T J M = J` (`J = diag(-1, 1, 1, 1, 1)`, `p >= 3`) obeys the exact orthogonal trace
       identity `2 * tr5 A = -p * tr5 (J A^T J A)`, forcing `p | tr5 A` and
       `tr5 (I_5 + p A) = 5 + p^2 * q` for every odd `p` (verified concretely on the `p = 7`
       witness `M_7 = I_5 + 7 o41WitnessA7` with `tr5 M_7 = 201 = 5 + 4 * 49`).
    5. For every real level `p >= 3`, the 2D `SL(2, Z)` spinor bound and the 4D `O^+(4, 1; Z)`
       vector-representation bound `acosh((p^2 + 2) / 2)` stay cleanly separated and beat their
       respective finite-group logarithms:
       `(1 / 2) * Real.log (psl2OrderReal p) <= Real.log (p^2 - 2)` and
       `(1 / 6) * Real.log (o5OrderReal p) <= Real.log ((p^2 + 2) / 2 + sqrt(((p^2 + 2) / 2)^2 - 1))`.

    Scope: Exact algebraic trace identities, sharpness/Lorentz witnesses, and separated
    logarithmic group-order bounds for `Gamma(p) <= SL(2, Z)` (spinor) and
    `Gamma_4(p) <= O^+(4, 1; Z)` (vector representation).
    Does not prove: Polynomial homological 2-systole distance scaling `d = Theta(n^alpha)`
    (`alpha > 0`) on compact 4D hyperbolic manifolds. -/
theorem thm_aqnt_congruence_trace_systole_lower_bound :
    (∀ (p : ℤ) (A : Matrix (Fin 2) (Fin 2) ℤ), 3 ≤ p →
      det2 (congruenceLift p A) = 1 →
      tr2 (congruenceLift p A) = 2 - p ^ 2 * det2 A) ∧
    (∀ (p : ℤ) (A : Matrix (Fin 2) (Fin 2) ℤ), 3 ≤ p →
      det2 (congruenceLift p A) = 1 →
      tr2 (congruenceLift p A) ≠ 2 →
      tr2 (congruenceLift p A) ≠ -2 →
      p ^ 2 - 2 ≤ |tr2 (congruenceLift p A)|) ∧
    (∀ p : ℤ, 3 ≤ p →
      det2 (congruenceLift p (sharpWitnessA p)) = 1 ∧
      |tr2 (congruenceLift p (sharpWitnessA p))| = p ^ 2 - 2) ∧
    ((∀ (p : ℤ) (A : Matrix (Fin 5) (Fin 5) ℤ), 3 ≤ p →
      (congruenceLift5 p A)ᵀ * lorentzJ * congruenceLift5 p A = lorentzJ →
      2 * tr5 A = -p * tr5 (lorentzJ * Aᵀ * lorentzJ * A) ∧
      (p % 2 = 1 → ∃ q : ℤ, tr5 A = p * q ∧ tr5 (congruenceLift5 p A) = 5 + p ^ 2 * q)) ∧
      ((congruenceLift5 7 o41WitnessA7)ᵀ * lorentzJ * congruenceLift5 7 o41WitnessA7 = lorentzJ ∧
        tr5 (congruenceLift5 7 o41WitnessA7) = 201)) ∧
    (∀ p : ℝ, 3 ≤ p →
      (1 / 2 : ℝ) * Real.log (psl2OrderReal p) ≤ Real.log (p ^ 2 - 2) ∧
      (1 / 6 : ℝ) * Real.log (o5OrderReal p) ≤
        Real.log ((p ^ 2 + 2) / 2 + Real.sqrt (((p ^ 2 + 2) / 2) ^ 2 - 1))) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro p A _ hDet
    exact aqnt_congruence_trace_formula p A hDet
  · intro p A hp hDet hNe2 _
    have hTr := aqnt_congruence_trace_formula p A hDet
    have hDetANe : det2 A ≠ 0 := by
      intro hZ
      rw [hZ, mul_zero, sub_zero] at hTr
      exact hNe2 hTr
    have hp2 : 9 ≤ p ^ 2 := by nlinarith
    rcases lt_or_gt_of_ne hDetANe with hNeg | hPos
    · have hLeNeg1 : det2 A ≤ -1 := by omega
      have hGe : 2 + p ^ 2 ≤ tr2 (congruenceLift p A) := by nlinarith
      have hNonneg : 0 ≤ tr2 (congruenceLift p A) := by linarith
      rw [abs_of_nonneg hNonneg]
      linarith
    · have hGe1 : 1 ≤ det2 A := by omega
      have hLe : tr2 (congruenceLift p A) ≤ 2 - p ^ 2 := by nlinarith
      have hNonpos : tr2 (congruenceLift p A) ≤ 0 := by linarith
      rw [abs_of_nonpos hNonpos]
      linarith
  · intro p hp
    have h01 : ((0 : Fin 2) = 1) = False := by decide
    have h10 : ((1 : Fin 2) = 0) = False := by decide
    have hDet : det2 (congruenceLift p (sharpWitnessA p)) = 1 := by
      unfold det2 congruenceLift sharpWitnessA
      simp only [Matrix.of_apply, Fin.val_zero, Fin.val_one, h01, h10, ↓reduceIte, zero_add]
      ring
    have hTr : tr2 (congruenceLift p (sharpWitnessA p)) = 2 - p ^ 2 := by
      unfold tr2 congruenceLift sharpWitnessA
      simp only [Matrix.of_apply, Fin.val_zero, Fin.val_one, ↓reduceIte]
      ring
    have hp2 : 9 ≤ p ^ 2 := by nlinarith
    refine ⟨hDet, ?_⟩
    rw [hTr, abs_of_nonpos (by linarith)]
    ring
  · refine ⟨?_, ?_, ?_⟩
    · intro p A hp hOrth
      exact aqnt_orth5_congruence_trace p A hp hOrth
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [Matrix.mul_apply, Matrix.transpose_apply, congruenceLift5, lorentzJ, o41WitnessA7,
          Fin.sum_univ_five]
    · simp [tr5, congruenceLift5, o41WitnessA7, Fin.sum_univ_five]
  · intro p hp
    have hpPos : 0 < p := by linarith
    have hp2Ge9 : 9 ≤ p ^ 2 := by nlinarith
    have hBasePos : 0 < p ^ 2 - 2 := by linarith
    have hPslPos : 0 < psl2OrderReal p := by
      unfold psl2OrderReal
      have h1 : 0 < p ^ 2 - 1 := by linarith
      positivity
    have hO5Pos : 0 < o5OrderReal p := by
      unfold o5OrderReal
      have h1 : 0 < p ^ 2 - 1 := by linarith
      have h2 : 0 < p ^ 4 - 1 := by nlinarith
      positivity
    constructor
    · have hPow : psl2OrderReal p ≤ (p ^ 2 - 2) ^ 2 := by
        unfold psl2OrderReal
        have h3 : p ^ 3 ≤ p ^ 4 := by
          have : 0 ≤ p ^ 3 := by positivity
          nlinarith
        nlinarith
      have hLog := Real.log_le_log hPslPos hPow
      rw [Real.log_pow] at hLog
      push_cast at hLog
      linarith
    · have hO5LeP12 : o5OrderReal p ≤ (p ^ 2) ^ 6 := by
        unfold o5OrderReal
        have hA : (p ^ 2 - 1) * (p ^ 4 - 1) ≤ p ^ 6 := by nlinarith
        have hUpper : 2 * p ^ 4 * (p ^ 2 - 1) * (p ^ 4 - 1) ≤ 2 * p ^ 10 := by
          nlinarith [pow_nonneg (le_of_lt hpPos) 4]
        have hTwo : 2 * p ^ 10 ≤ p ^ 12 := by
          have : 2 ≤ p ^ 2 := by linarith
          nlinarith [pow_nonneg (le_of_lt hpPos) 10]
        calc
          2 * p ^ 4 * (p ^ 2 - 1) * (p ^ 4 - 1) ≤ 2 * p ^ 10 := hUpper
          _ ≤ p ^ 12 := hTwo
          _ = (p ^ 2) ^ 6 := by ring
      have hLog1 := Real.log_le_log hO5Pos hO5LeP12
      rw [Real.log_pow] at hLog1
      push_cast at hLog1
      have hP2Pos : 0 < p ^ 2 := by positivity
      have hRadGe : (p ^ 2 / 2) ^ 2 ≤ ((p ^ 2 + 2) / 2) ^ 2 - 1 := by nlinarith
      have hSqrtGe : p ^ 2 / 2 ≤ Real.sqrt (((p ^ 2 + 2) / 2) ^ 2 - 1) := by
        have hS := Real.sqrt_le_sqrt hRadGe
        rw [Real.sqrt_sq (by positivity)] at hS
        exact hS
      have hArgGe : p ^ 2 ≤ (p ^ 2 + 2) / 2 + Real.sqrt (((p ^ 2 + 2) / 2) ^ 2 - 1) := by
        linarith
      have hLog2 := Real.log_le_log hP2Pos hArgGe
      linarith

/-! ## Section 2: Bethe/Cayley Tree Uniqueness vs Reconstruction Threshold Ordering -/

/-- Inverse hyperbolic tangent `atanh(x) = (1/2) * ln((1 + x) / (1 - x))`. -/
noncomputable def betheAtanh (x : ℝ) : ℝ :=
  (1 / 2 : ℝ) * Real.log ((1 + x) / (1 - x))

/-- Exact `q = 3` Potts inverse temperature `beta(theta) = ln((1 + 2 theta) / (1 - theta))`
    corresponding to broadcast eigenvalue `theta = (e^beta - 1) / (e^beta + 2)`. -/
noncomputable def potts3BetaOfTheta (θ : ℝ) : ℝ :=
  Real.log ((1 + 2 * θ) / (1 - θ))

/-- Headline Theorem 2 (`thm_aqnt_bethe_uniqueness_vs_reconstruction_ordering`):
    For EVERY tree branching factor `b >= 2` (covering `b = 17` and `b = 23` in `{3,4,3,4}`):
    1. The exact eigenvalue ordering `0 < 1/b < 1/sqrt(b) < 1` holds unconditionally.
    2. In `q = 2` Ising, the wired-vs-free uniqueness threshold `beta_u = atanh(1/b)` lies
       strictly below the spin-glass/reconstruction threshold `beta_SG = atanh(1/sqrt(b))`:
       `0 < beta_u < beta_SG`.
    3. In `q = 3` Potts, the linear instability threshold `beta_lin = potts3BetaOfTheta(1/b)`
       lies strictly below the Kesten-Stigum reconstruction threshold
       `beta_SG = potts3BetaOfTheta(1/sqrt(b))`.
    4. At the amenable 1D limit `b = 1`, `1 / b = 1 / sqrt(b)`, collapsing the non-amenable
       coexistence window to empty.

    Scope: Exact analytic Bethe/Cayley tree threshold ordering for arbitrary real branching
    `b >= 2` and collapse at `b = 1`.
    Does not prove: Exact critical inverse temperatures of loopy infinite-volume interacting
    4D `{3,4,3,4}` spin models beyond Bethe tree bounds. -/
theorem thm_aqnt_bethe_uniqueness_vs_reconstruction_ordering :
    (∀ b : ℝ, 2 ≤ b →
      0 < 1 / b ∧ 1 / b < 1 / Real.sqrt b ∧ 1 / Real.sqrt b < 1) ∧
    (∀ b : ℝ, 2 ≤ b →
      0 < betheAtanh (1 / b) ∧ betheAtanh (1 / b) < betheAtanh (1 / Real.sqrt b)) ∧
    (∀ b : ℝ, 2 ≤ b →
      0 < potts3BetaOfTheta (1 / b) ∧
      potts3BetaOfTheta (1 / b) < potts3BetaOfTheta (1 / Real.sqrt b)) ∧
    ((1 : ℝ) / 1 = 1 / Real.sqrt 1) := by
  have hOrder : ∀ b : ℝ, 2 ≤ b →
      0 < 1 / b ∧ 1 / b < 1 / Real.sqrt b ∧ 1 / Real.sqrt b < 1 := by
    intro b hb
    have hbPos : 0 < b := by linarith
    have hSqrtPos : 0 < Real.sqrt b := Real.sqrt_pos.mpr hbPos
    have hSqrtGt1 : 1 < Real.sqrt b := by
      have h1 : Real.sqrt 1 < Real.sqrt b := Real.sqrt_lt_sqrt (by norm_num) (by linarith)
      simpa using h1
    have hSqrtLtB : Real.sqrt b < b := by
      have hSq : Real.sqrt b * Real.sqrt b = b := Real.mul_self_sqrt (le_of_lt hbPos)
      nlinarith
    refine ⟨by positivity, ?_, ?_⟩
    · exact one_div_lt_one_div_of_lt hSqrtPos hSqrtLtB
    · rw [div_lt_one hSqrtPos]
      exact hSqrtGt1
  refine ⟨hOrder, ?_, ?_, ?_⟩
  · intro b hb
    rcases hOrder b hb with ⟨h1Pos, h1Lt2, h2Lt1⟩
    set x1 : ℝ := 1 / b
    set x2 : ℝ := 1 / Real.sqrt b
    have h1Lt1 : x1 < 1 := lt_trans h1Lt2 h2Lt1
    have hD1 : 0 < 1 - x1 := by linarith
    have hD2 : 0 < 1 - x2 := by linarith
    have hR1Gt1 : 1 < (1 + x1) / (1 - x1) := by
      rw [one_lt_div hD1]
      linarith
    have hR1LtR2 : (1 + x1) / (1 - x1) < (1 + x2) / (1 - x2) := by
      rw [div_lt_div_iff₀ hD1 hD2]
      nlinarith
    constructor
    · unfold betheAtanh
      have hLogPos : 0 < Real.log ((1 + x1) / (1 - x1)) := Real.log_pos hR1Gt1
      linarith
    · unfold betheAtanh
      have hLogLt := Real.log_lt_log (by linarith) hR1LtR2
      linarith
  · intro b hb
    rcases hOrder b hb with ⟨h1Pos, h1Lt2, h2Lt1⟩
    set x1 : ℝ := 1 / b
    set x2 : ℝ := 1 / Real.sqrt b
    have h1Lt1 : x1 < 1 := lt_trans h1Lt2 h2Lt1
    have hD1 : 0 < 1 - x1 := by linarith
    have hD2 : 0 < 1 - x2 := by linarith
    have hR1Gt1 : 1 < (1 + 2 * x1) / (1 - x1) := by
      rw [one_lt_div hD1]
      linarith
    have hR1LtR2 : (1 + 2 * x1) / (1 - x1) < (1 + 2 * x2) / (1 - x2) := by
      rw [div_lt_div_iff₀ hD1 hD2]
      nlinarith
    constructor
    · unfold potts3BetaOfTheta
      exact Real.log_pos hR1Gt1
    · unfold potts3BetaOfTheta
      exact Real.log_lt_log (by linarith) hR1LtR2
  · simp

/-! ## Section 3: Exact `24 = 6 + 18` Husk-vs-Bulk Landauer Keeping Budgets -/

/-- Pure 3D Euclidean `{4,3,4}` cavity lateral boundary export capacity `6 * C * R^2`. -/
def euclidExportCap (C R : ℝ) : ℝ :=
  6 * C * R ^ 2

/-- Bulk-coupled 3D `{4,3,4}` husk export capacity `(18 * R^3 + 6 * R^2) * C` from the
    exact `{3,4,3,4}` `24 = 6 + 18` port split. -/
def huskBulkExportCap (C R : ℝ) : ℝ :=
  (18 * R ^ 3 + 6 * R ^ 2) * C

/-- Volume entropy generation rate `s * R^3` inside a 3D cavity of side `R`. -/
def cavityEntropyGen (s R : ℝ) : ℝ :=
  s * R ^ 3

/-- Headline Theorem 3 (`thm_aqnt_husk_bulk_landauer_keeping_budget`):
    1. Exact `{3,4,3,4}` port split bridged to `Vibe.CuspGrowth`: `Fin 24` splits into `6`
       horosphere lateral layer facets (`isLayerFacet = true`) and `18` downward bulk facets
       (`isLayerFacet = false`), with exponential cusp shell growth `18^D <= cuspShell D`.
    2. Pure 3D Euclidean saturation bound: for EVERY port capacity `C > 0`, EVERY per-block
       entropy generation rate `s > 0`, and EVERY cavity side `R > 6 * C / s`, the lateral
       export capacity is strictly insufficient (`euclidExportCap C R < cavityEntropyGen s R`),
       forcing strictly positive excess accumulation `s - 6 * C / R > 0`.
    3. Non-saturating `{3,4,3,4}` husk keeping bound: for EVERY `C > 0`, EVERY `s` with
       `0 < s <= 18 * C`, and EVERY cavity side `R > 0`, the `24 = 6 + 18` husk-plus-bulk
       export capacity strictly exceeds volume entropy generation
       (`cavityEntropyGen s R < huskBulkExportCap C R`) with uniform `O(1)` headroom
       `1 < huskBulkExportCap C R / cavityEntropyGen s R`.

    Scope: Exact port-count and Landauer capacity-balance comparison between 3D Euclidean
    boundary export and `{3,4,3,4}` `24 = 6 + 18` husk-plus-bulk export.
    Does not prove: Autonomous microscopic cold-channel routing by an unconstrained self-kept
    4D QCA organism or continuum radiative transport inside curved bulk spacetime. -/
theorem thm_aqnt_husk_bulk_landauer_keeping_budget :
    ((Finset.univ.filter (fun a : Fin 24 => Vibe.isLayerFacet a = true)).card = 6 ∧
      (Finset.univ.filter (fun a : Fin 24 => Vibe.isLayerFacet a = false)).card = 18 ∧
      ∀ D : ℕ, 18 ^ D ≤ Vibe.cuspShell D) ∧
    (∀ C s R : ℝ, 0 < C → 0 < s → 6 * C / s < R →
      euclidExportCap C R < cavityEntropyGen s R ∧ 0 < s - 6 * C / R) ∧
    (∀ C s R : ℝ, 0 < C → 0 < s → s ≤ 18 * C → 0 < R →
      cavityEntropyGen s R < huskBulkExportCap C R ∧
      1 < huskBulkExportCap C R / cavityEntropyGen s R) := by
  refine ⟨?_, ?_, ?_⟩
  · refine ⟨?_, ?_, Vibe.thm_unconditional_cusp_shell_exp⟩
    · exact (by decide : (Finset.univ.filter (fun a : Fin 24 => Vibe.isLayerFacet a = true)).card = 6)
    · exact (by decide : (Finset.univ.filter (fun a : Fin 24 => Vibe.isLayerFacet a = false)).card = 18)
  · intro C s R hC hs hR
    have hRPos : 0 < R := lt_trans (by positivity) hR
    have h6CLt : 6 * C < s * R := by
      have hMul := mul_lt_mul_of_pos_right hR hs
      have hsNe : s ≠ 0 := ne_of_gt hs
      field_simp [hsNe] at hMul
      linarith
    have hR2Pos : 0 < R ^ 2 := by positivity
    constructor
    · unfold euclidExportCap cavityEntropyGen
      have hMul := mul_lt_mul_of_pos_right h6CLt hR2Pos
      linarith
    · have hDivLt : 6 * C / R < s := by
        rw [div_lt_iff₀ hRPos]
        linarith
      linarith
  · intro C s R hC hs hsLe hR
    have hR3Pos : 0 < R ^ 3 := by positivity
    have hGenPos : 0 < cavityEntropyGen s R := by
      unfold cavityEntropyGen
      positivity
    have hStrict : cavityEntropyGen s R < huskBulkExportCap C R := by
      unfold cavityEntropyGen huskBulkExportCap
      have h1 : s * R ^ 3 ≤ 18 * C * R ^ 3 := mul_le_mul_of_nonneg_right hsLe (le_of_lt hR3Pos)
      have h2 : 0 < 6 * R ^ 2 * C := by positivity
      linarith
    refine ⟨hStrict, ?_⟩
    rw [one_lt_div hGenPos]
    exact hStrict

/-! ## Section 4: Wilson Binomial Confidence Interval and Threshold-Crossing Certification -/

/-- Exact Wilson binomial confidence-interval center `(n p + z^2 / 2) / (n + z^2)`. -/
noncomputable def wilsonCenter (p n z : ℝ) : ℝ :=
  (n * p + z ^ 2 / 2) / (n + z ^ 2)

/-- Exact Wilson binomial confidence-interval half-width
    `(z / (n + z^2)) * sqrt(n p (1 - p) + z^2 / 4)`. -/
noncomputable def wilsonHalfWidth (p n z : ℝ) : ℝ :=
  z * Real.sqrt (n * p * (1 - p) + z ^ 2 / 4) / (n + z ^ 2)

/-- Exact Wilson lower bound `center - halfWidth`. -/
noncomputable def wilsonLower (p n z : ℝ) : ℝ :=
  wilsonCenter p n z - wilsonHalfWidth p n z

/-- Exact Wilson upper bound `center + halfWidth`. -/
noncomputable def wilsonUpper (p n z : ℝ) : ℝ :=
  wilsonCenter p n z + wilsonHalfWidth p n z

private theorem aqnt_wilson_quad_le (p n z : ℝ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1)
    (hn : 0 < n) (hz : 0 < z) :
    z * Real.sqrt (n * p * (1 - p) + z ^ 2 / 4) ≤ n * p + z ^ 2 / 2 ∧
    z * Real.sqrt (n * p * (1 - p) + z ^ 2 / 4) ≤ n * (1 - p) + z ^ 2 / 2 := by
  have hRadNonneg : 0 ≤ n * p * (1 - p) + z ^ 2 / 4 := by
    have : 0 ≤ n * p * (1 - p) := by
      have : 0 ≤ 1 - p := by linarith
      positivity
    positivity
  have hLhsNonneg : 0 ≤ z * Real.sqrt (n * p * (1 - p) + z ^ 2 / 4) := by positivity
  constructor
  · have hRhsNonneg : 0 ≤ n * p + z ^ 2 / 2 := by positivity
    have hSq : (z * Real.sqrt (n * p * (1 - p) + z ^ 2 / 4)) ^ 2 ≤ (n * p + z ^ 2 / 2) ^ 2 := by
      rw [mul_pow, Real.sq_sqrt hRadNonneg]
      have hP2 : 0 ≤ n ^ 2 * p ^ 2 := by positivity
      have hDiff : (n * p + z ^ 2 / 2) ^ 2 - z ^ 2 * (n * p * (1 - p) + z ^ 2 / 4) =
          n * p ^ 2 * (n + z ^ 2) := by ring
      have hNonneg : 0 ≤ n * p ^ 2 * (n + z ^ 2) := by positivity
      linarith
    nlinarith
  · have h1mP : 0 ≤ 1 - p := by linarith
    have hRhsNonneg : 0 ≤ n * (1 - p) + z ^ 2 / 2 := by positivity
    have hSq : (z * Real.sqrt (n * p * (1 - p) + z ^ 2 / 4)) ^ 2 ≤
        (n * (1 - p) + z ^ 2 / 2) ^ 2 := by
      rw [mul_pow, Real.sq_sqrt hRadNonneg]
      have hDiff : (n * (1 - p) + z ^ 2 / 2) ^ 2 - z ^ 2 * (n * p * (1 - p) + z ^ 2 / 4) =
          n * (1 - p) ^ 2 * (n + z ^ 2) := by ring
      have hNonneg : 0 ≤ n * (1 - p) ^ 2 * (n + z ^ 2) := by positivity
      linarith
    nlinarith

private theorem aqnt_wilson_contains_p (p n z : ℝ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1)
    (hn : 0 < n) (hz : 0 < z) :
    wilsonLower p n z ≤ p ∧ p ≤ wilsonUpper p n z := by
  have hDenPos : 0 < n + z ^ 2 := by positivity
  have hRadNonneg : 0 ≤ n * p * (1 - p) + z ^ 2 / 4 := by
    have : 0 ≤ 1 - p := by linarith
    positivity
  have hBound : |z ^ 2 * (1 / 2 - p)| ≤ z * Real.sqrt (n * p * (1 - p) + z ^ 2 / 4) := by
    have hRhsNonneg : 0 ≤ z * Real.sqrt (n * p * (1 - p) + z ^ 2 / 4) := by positivity
    have hSq : (z ^ 2 * (1 / 2 - p)) ^ 2 ≤ (z * Real.sqrt (n * p * (1 - p) + z ^ 2 / 4)) ^ 2 := by
      have hRhsEq : (z * Real.sqrt (n * p * (1 - p) + z ^ 2 / 4)) ^ 2 =
          z ^ 2 * (n * p * (1 - p) + z ^ 2 / 4) := by
        rw [mul_pow, Real.sq_sqrt hRadNonneg]
      rw [hRhsEq]
      have hDiff : z ^ 2 * (n * p * (1 - p) + z ^ 2 / 4) - (z ^ 2 * (1 / 2 - p)) ^ 2 =
          z ^ 2 * (n + z ^ 2) * p * (1 - p) := by ring
      have h1mP : 0 ≤ 1 - p := by linarith
      have hNonneg : 0 ≤ z ^ 2 * (n + z ^ 2) * p * (1 - p) := by positivity
      linarith
    have hAbsSq : |z ^ 2 * (1 / 2 - p)| ^ 2 ≤ (z * Real.sqrt (n * p * (1 - p) + z ^ 2 / 4)) ^ 2 := by
      rw [sq_abs]
      exact hSq
    nlinarith [abs_nonneg (z ^ 2 * (1 / 2 - p))]
  rcases abs_le.mp hBound with ⟨hLo, hHi⟩
  constructor
  · unfold wilsonLower wilsonCenter wilsonHalfWidth
    rw [← sub_div, div_le_iff₀ hDenPos]
    linarith
  · unfold wilsonUpper wilsonCenter wilsonHalfWidth
    rw [← add_div, le_div_iff₀ hDenPos]
    linarith

/-- Headline Theorem 4 (`thm_aqnt_wilson_interval_and_threshold_crossing`):
    For EVERY empirical failure rate `p in [0, 1]`, sample size `n > 0`, and normal quantile
    `z > 0`:
    1. Exact containment: `0 <= wilsonLower p n z <= p <= wilsonUpper p n z <= 1`.
    2. Exact `O(1 / sqrt(n + z^2))` half-width ceiling:
       `wilsonHalfWidth p n z <= z / (2 * Real.sqrt (n + z^2))`.
    3. Strict disjoint-interval crossing certification: if two single-shot regimes `(p1, n1)`
       and `(p2, n2)` satisfy `wilsonUpper p1 n1 z < wilsonLower p2 n2 z`, then `p1 < p2`
       strictly (certifying separated threshold crossing across system sizes `L`).

    Scope: Exact algebraic properties of the Wilson binomial confidence interval used to
    certify finite-size single-shot qLDPC threshold crossings.
    Does not prove: Asymptotic normal approximation error bounds at finite sample size `n`
    or an infinite-volume circuit-level qLDPC threshold theorem. -/
theorem thm_aqnt_wilson_interval_and_threshold_crossing :
    (∀ p n z : ℝ, 0 ≤ p → p ≤ 1 → 0 < n → 0 < z →
      0 ≤ wilsonLower p n z ∧ wilsonLower p n z ≤ p ∧
      p ≤ wilsonUpper p n z ∧ wilsonUpper p n z ≤ 1) ∧
    (∀ p n z : ℝ, 0 ≤ p → p ≤ 1 → 0 < n → 0 < z →
      wilsonHalfWidth p n z ≤ z / (2 * Real.sqrt (n + z ^ 2))) ∧
    (∀ p1 p2 n1 n2 z : ℝ, 0 ≤ p1 → p1 ≤ 1 → 0 ≤ p2 → p2 ≤ 1 →
      0 < n1 → 0 < n2 → 0 < z →
      wilsonUpper p1 n1 z < wilsonLower p2 n2 z → p1 < p2) := by
  refine ⟨?_, ?_, ?_⟩
  · intro p n z hp0 hp1 hn hz
    have hDenPos : 0 < n + z ^ 2 := by positivity
    rcases aqnt_wilson_quad_le p n z hp0 hp1 hn hz with ⟨hQ1, hQ2⟩
    rcases aqnt_wilson_contains_p p n z hp0 hp1 hn hz with ⟨hC1, hC2⟩
    refine ⟨?_, hC1, hC2, ?_⟩
    · unfold wilsonLower wilsonCenter wilsonHalfWidth
      rw [← sub_div]
      exact div_nonneg (by linarith) (le_of_lt hDenPos)
    · unfold wilsonUpper wilsonCenter wilsonHalfWidth
      rw [← add_div, div_le_one hDenPos]
      linarith
  · intro p n z _ _ hn hz
    have hDenPos : 0 < n + z ^ 2 := by positivity
    have hSqrtDenPos : 0 < Real.sqrt (n + z ^ 2) := Real.sqrt_pos.mpr hDenPos
    have hPProd : p * (1 - p) ≤ 1 / 4 := by nlinarith [sq_nonneg (p - 1 / 2)]
    have hRadLe : n * p * (1 - p) + z ^ 2 / 4 ≤ (n + z ^ 2) / 4 := by nlinarith
    have hSqrtLe : Real.sqrt (n * p * (1 - p) + z ^ 2 / 4) ≤ Real.sqrt (n + z ^ 2) / 2 := by
      have h1 := Real.sqrt_le_sqrt hRadLe
      have hEq : Real.sqrt ((n + z ^ 2) / 4) = Real.sqrt (n + z ^ 2) / 2 := by
        rw [Real.sqrt_div (le_of_lt hDenPos)]
        have hS4 : Real.sqrt (4 : ℝ) = 2 := by
          rw [show (4 : ℝ) = 2 ^ 2 by norm_num, Real.sqrt_sq (by norm_num)]
        rw [hS4]
      linarith
    unfold wilsonHalfWidth
    have hMul : z * Real.sqrt (n * p * (1 - p) + z ^ 2 / 4) ≤
        z * (Real.sqrt (n + z ^ 2) / 2) :=
      mul_le_mul_of_nonneg_left hSqrtLe (le_of_lt hz)
    have hDiv : z * Real.sqrt (n * p * (1 - p) + z ^ 2 / 4) / (n + z ^ 2) ≤
        z * (Real.sqrt (n + z ^ 2) / 2) / (n + z ^ 2) :=
      div_le_div_of_nonneg_right hMul (le_of_lt hDenPos)
    have hSimp : z * (Real.sqrt (n + z ^ 2) / 2) / (n + z ^ 2) =
        z / (2 * Real.sqrt (n + z ^ 2)) := by
      have hSq : Real.sqrt (n + z ^ 2) * Real.sqrt (n + z ^ 2) = n + z ^ 2 :=
        Real.mul_self_sqrt (le_of_lt hDenPos)
      have hNe : Real.sqrt (n + z ^ 2) ≠ 0 := ne_of_gt hSqrtDenPos
      have hDenNe : n + z ^ 2 ≠ 0 := ne_of_gt hDenPos
      field_simp [hNe, hDenNe]
      linarith
    linarith
  · intro p1 p2 n1 n2 z hp10 hp11 hp20 hp21 hn1 hn2 hz hSep
    have h1 := (aqnt_wilson_contains_p p1 n1 z hp10 hp11 hn1 hz).2
    have h2 := (aqnt_wilson_contains_p p2 n2 z hp20 hp21 hn2 hz).1
    linarith

/-! ## Section 5: Pointer-Fragment CMI Monotonicity and Exact Algebraic No-Signaling -/

/-- Mutual information `I(A : B) = H(A) + H(B) - H(AB)`. -/
def mutualInfo (hA hB hAB : ℝ) : ℝ :=
  hA + hB - hAB

/-- Conditional mutual information `I(S : F_2 | F_1) = H(S F_1) + H(F_1 F_2) - H(S F_1 F_2) - H(F_1)`. -/
def condMutualInfo (hSF1 hF1F2 hSF1F2 hF1 : ℝ) : ℝ :=
  hSF1 + hF1F2 - hSF1F2 - hF1

/-- Action of an environment-side operator `I_S x U_E` on a bipartite state amplitude matrix
    `psi : Fin dS -> Fin dE -> R` over an arbitrary commutative star-ring `R`. -/
def applyEnvOp {R : Type} [CommRing R] {dS dE : ℕ}
    (U : Matrix (Fin dE) (Fin dE) R) (psi : Fin dS → Fin dE → R) : Fin dS → Fin dE → R :=
  fun s e => ∑ e' : Fin dE, U e e' * psi s e'

/-- Exact reduced system density matrix `rho_S(s1, s2) = sum_e psi(s1, e) * star(psi(s2, e))`
    over an arbitrary commutative star-ring `R`. -/
def reducedSystemRho {R : Type} [CommRing R] [StarRing R] {dS dE : ℕ}
    (psi : Fin dS → Fin dE → R) (s1 s2 : Fin dS) : R :=
  ∑ e : Fin dE, psi s1 e * star (psi s2 e)

/-- Headline Theorem 5 (`thm_aqnt_pointer_fragment_cmi_monotonicity_and_no_signaling`):
    1. Exact chain rule and fragment mutual-information monotonicity: for any entropy values
       satisfying Strong Subadditivity `H(S F_1) + H(F_1 F_2) >= H(S F_1 F_2) + H(F_1)`,
       `I(S : F_1 F_2) = I(S : F_1) + I(S : F_2 | F_1)` and `I(S : F_1) <= I(S : F_1 F_2)`.
    2. Exact pure-state antisymmetric conservation: whenever `H(S F) = H(E')` and
       `H(F) = H(S E')`, `I(S : F) + I(S : E') = 2 * H(S)`, and a classical plateau
       `I(S : F) = H(S)` implies `I(S : E') = H(S)` identically.
    3. Exact algebraic no-signaling over ANY commutative star-ring `R`: for EVERY system
       dimension `dS`, EVERY environment dimension `dE`, EVERY bipartite amplitude `psi`, and
       EVERY environment unitary `U` satisfying `U^H * U = 1`, the reduced system density
       matrix `rho_S` is identically invariant under `I_S x U`.

    Scope: Exact information-theoretic chain rule, pure-state Darwinism conservation, and
    ring-generic unitary partial-trace no-signaling for bipartite system-environment evolution.
    Does not prove: Dynamical emergence of pointer selection without specified local
    system-environment link couplings. -/
theorem thm_aqnt_pointer_fragment_cmi_monotonicity_and_no_signaling :
    (∀ hS hF1 hF1F2 hSF1 hSF1F2 : ℝ,
      hSF1F2 + hF1 ≤ hSF1 + hF1F2 →
      mutualInfo hS hF1F2 hSF1F2 =
        mutualInfo hS hF1 hSF1 + condMutualInfo hSF1 hF1F2 hSF1F2 hF1 ∧
      0 ≤ condMutualInfo hSF1 hF1F2 hSF1F2 hF1 ∧
      mutualInfo hS hF1 hSF1 ≤ mutualInfo hS hF1F2 hSF1F2) ∧
    (∀ hS hF hE' hSF hSE' : ℝ,
      hSF = hE' → hF = hSE' →
      mutualInfo hS hF hSF + mutualInfo hS hE' hSE' = 2 * hS ∧
      (mutualInfo hS hF hSF = hS → mutualInfo hS hE' hSE' = hS)) ∧
    (∀ {R : Type} [CommRing R] [StarRing R] {dS dE : ℕ}
      (U : Matrix (Fin dE) (Fin dE) R) (psi : Fin dS → Fin dE → R),
      Uᴴ * U = 1 →
      ∀ s1 s2 : Fin dS,
        reducedSystemRho (applyEnvOp U psi) s1 s2 = reducedSystemRho psi s1 s2) := by
  refine ⟨?_, ?_, ?_⟩
  · intro hS hF1 hF1F2 hSF1 hSF1F2 hSSA
    unfold mutualInfo condMutualInfo
    refine ⟨by ring, by linarith, by linarith⟩
  · intro hS hF hE' hSF hSE' h1 h2
    unfold mutualInfo
    refine ⟨by linarith, fun hPlat => by linarith⟩
  · intro R _ _ dS dE U psi hUnit s1 s2
    unfold reducedSystemRho applyEnvOp
    have hExpand :
        (∑ e : Fin dE, (∑ j : Fin dE, U e j * psi s1 j) * star (∑ k : Fin dE, U e k * psi s2 k)) =
        ∑ j : Fin dE, ∑ k : Fin dE,
          (∑ e : Fin dE, star (U e k) * U e j) * (psi s1 j * star (psi s2 k)) := by
      calc
        (∑ e : Fin dE, (∑ j : Fin dE, U e j * psi s1 j) * star (∑ k : Fin dE, U e k * psi s2 k))
            = ∑ e : Fin dE, ∑ j : Fin dE, ∑ k : Fin dE,
                (star (U e k) * U e j) * (psi s1 j * star (psi s2 k)) := by
              refine Finset.sum_congr rfl (fun e _ => ?_)
              rw [star_sum, Finset.sum_mul]
              refine Finset.sum_congr rfl (fun j _ => ?_)
              rw [Finset.mul_sum]
              refine Finset.sum_congr rfl (fun k _ => ?_)
              rw [star_mul]
              ring
        _ = ∑ j : Fin dE, ∑ e : Fin dE, ∑ k : Fin dE,
              (star (U e k) * U e j) * (psi s1 j * star (psi s2 k)) := by
              rw [Finset.sum_comm]
        _ = ∑ j : Fin dE, ∑ k : Fin dE, ∑ e : Fin dE,
              (star (U e k) * U e j) * (psi s1 j * star (psi s2 k)) := by
              refine Finset.sum_congr rfl (fun j _ => Finset.sum_comm)
        _ = ∑ j : Fin dE, ∑ k : Fin dE,
              (∑ e : Fin dE, star (U e k) * U e j) * (psi s1 j * star (psi s2 k)) := by
              refine Finset.sum_congr rfl (fun j _ => ?_)
              refine Finset.sum_congr rfl (fun k _ => ?_)
              rw [Finset.sum_mul]
    rw [hExpand]
    refine Finset.sum_congr rfl (fun j _ => ?_)
    have hKron : ∀ k : Fin dE, (∑ e : Fin dE, star (U e k) * U e j) = if k = j then 1 else 0 := by
      intro k
      have hEntry := congr_fun (congr_fun hUnit k) j
      simpa [Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.one_apply] using hEntry
    simp_rw [hKron]
    rw [Finset.sum_eq_single j]
    · simp
    · intro k _ hkj
      simp [hkj]
    · intro hmem
      exact absurd (Finset.mem_univ j) hmem

end AsymptoticQLDPCAndNonamenableThermodynamics
end Vibe
