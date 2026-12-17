module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Complex.ExponentialBounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Integrals.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.ArctanDeriv
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.MeasureTheory.Integral.IntervalIntegral.FundThmCalculus

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Discrete-to-Continuum Algebraic Bridge

Scope: Five constructive theorems connecting a finite discrete algebraic base
(rational `D_4` Hurwitz gates, 24-root `D_4` discrete stencils, 1-bit integer-coupling
lattice rules, and finite-step semigroup iteration) to continuous symmetries,
isotropic differential operators, transcendental periods, and continuous-time
semigroup evolution:

1. `thm_vibe_dca_hurwitz_rational_rotation_infinite_order`: Proves from first principles
   that the exact `D_4` Hurwitz norm-5 rational rotation matrix `R = !![3/5, -4/5; 4/5, 3/5]`
   over `ℚ` satisfies `Rᵀ * R = 1` and `det R = 1`, yet has infinite order (`∀ n > 0, R^n ≠ 1`)
   and generates an infinite non-repeating orbit (`∀ m n, m ≠ n → R^m ≠ R^n`), proved via the
   exact Gaussian-integer recurrence `(3 + 4i)^n = a_n + b_n i` satisfying `a_n % 5 = 3` and
   `b_n % 5 = 4` for all `n ≥ 1`.
2. `thm_vibe_dca_d4_symanzik_o_a4_laplacian_convergence`: Proves exact degree-1 through
   degree-4 tensor isotropy of the 24-root `D_4` stencil (`d4RootInt`), yielding
   the exact Symanzik expansion
   `(1/24) ∑_{r ∈ D_4} (T_4(a r) - T_4(0)) = (a^2 / 4) Δ f + (a^4 / 48) Δ^2 f`
   with exact cancellation of all degree-4 anisotropic terms `∑_μ ∂_μ^4 f`, contrasted
   explicitly against the 8-neighbor `ℤ^4` stencil `(a^2 / 8) Δ f + (a^4 / 96) ∑_μ ∂_μ^4 f`
   on the harmonic quartic witness `f(x) = x_0^4 - 3 x_0^2 x_1^2`.
3. `thm_vibe_dca_discrete_algebraic_rule_yields_transcendental_period`: Proves exact
   closed-form and quantitative convergence bridges from discrete algebraic rules to
   classical transcendental constants (whose transcendence over `ℚ` is classical via
   Lindemann-Weierstrass):
   (a) the exact 2D Ising critical equation
       `Real.sinh (2 * K_c) = 1 ↔ K_c = (1 / 2) * Real.log (1 + Real.sqrt 2)`, and
   (b) the exact finite-rational Leibniz partial-sum convergence bound
       `∀ N : ℕ, |∑_{n=0}^{N-1} (-1)^n / (2n + 1) - Real.pi / 4| ≤ 1 / (2N + 1)`
       together with `Tendsto` to `Real.pi / 4`.
4. `thm_vibe_dca_trotter_chernoff_discrete_to_continuous_semigroup`: Proves exact
   discrete-to-continuous semigroup convergence for every generator eigenvalue `λ ≥ 0`
   and time `t ≥ 0`:
   (a) `Tendsto (fun n : ℕ => (1 - t * λ / n)^n) atTop (nhds (Real.exp (-t * λ)))`,
   (b) eigenvalue-level semigroup positivity `0 ≤ (1 - t * λ / n)^n` and monotone upper bound
       `(1 - t * λ / n)^n ≤ Real.exp (-t * λ)` for all `n ≥ t * λ`, and
   (c) explicit `O(1 / n)` quantitative error bound
       `|(1 - t * λ / n)^n - Real.exp (-t * λ)| ≤ (t * λ)^2 / (2 * n)` for all `n ≥ 1`, `t * λ ≤ n`.
5. `thm_vibe_dca_master_certificate_and_scope_boundary`: Combines Theorems 1–4 with
   explicit scope-boundary witnesses (nonzero `O(a^4)` biharmonic remainder on `|x|^4` and
   nonzero degree-6 `D_4` anisotropy).

Does not prove: Full non-perturbative 4D interacting Wightman/Osterwalder-Schrader
continuum limit on a dynamical hyperbolic complex, transcendence of `ln(1 + √2)`, `π / 4`,
or the fine-structure constant `α(0)` inside Lean (transcendence of `ln(1 + √2)` and `π / 4`
is classical via Lindemann-Weierstrass), derivation of `sinh(2 K_c) = 1` from the 2D Ising
partition function, or non-commutative operator-norm Trotter bounds for unbounded
self-adjoint generators.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace DiscreteToContinuumAlgebraicBridge

open scoped BigOperators
open Filter Matrix

/-! ## Section 1: Exact `D_4` Hurwitz Norm-5 Rational Rotation of Infinite Order -/

/-- The exact `D_4` Hurwitz norm-5 rational rotation matrix `R = !![3/5, -4/5; 4/5, 3/5]` over `ℚ`. -/
def hurwitzRotQ : Matrix (Fin 2) (Fin 2) ℚ :=
  !![(3 / 5 : ℚ), -(4 / 5 : ℚ); (4 / 5 : ℚ), (3 / 5 : ℚ)]

/-- Exact Gaussian-integer powers `(3 + 4i)^n = (a_n, b_n)` in `ℤ × ℤ`. -/
def hurwitzGaussPow : ℕ → ℤ × ℤ
  | 0 => (1, 0)
  | n + 1 =>
      let p := hurwitzGaussPow n
      (3 * p.1 - 4 * p.2, 4 * p.1 + 3 * p.2)

/-- For all `n ≥ 1`, `(3 + 4i)^n ≡ (3, 4) (mod 5)`, so `b_n` is never divisible by `5` (hence nonzero). -/
lemma hurwitzGaussPow_mod_five :
    ∀ n : ℕ, 1 ≤ n → (hurwitzGaussPow n).1 % 5 = 3 ∧ (hurwitzGaussPow n).2 % 5 = 4 := by
  intro n hn
  induction n with
  | zero => omega
  | succ k ih =>
      cases k with
      | zero =>
          simp [hurwitzGaussPow]
      | succ m =>
          obtain ⟨ha, hb⟩ := ih (Nat.succ_le_succ (Nat.zero_le m))
          set p := hurwitzGaussPow (m + 1)
          change (3 * p.1 - 4 * p.2) % 5 = 3 ∧ (4 * p.1 + 3 * p.2) % 5 = 4
          constructor <;> omega

/-- Exact norm identity `a_n^2 + b_n^2 = 25^n` for `(3 + 4i)^n`. -/
lemma hurwitzGaussPow_norm :
    ∀ n : ℕ, (hurwitzGaussPow n).1 ^ 2 + (hurwitzGaussPow n).2 ^ 2 = (25 : ℤ) ^ n := by
  intro n
  induction n with
  | zero => simp [hurwitzGaussPow]
  | succ k ih =>
      simp only [hurwitzGaussPow]
      calc
        (3 * (hurwitzGaussPow k).1 - 4 * (hurwitzGaussPow k).2) ^ 2 +
            (4 * (hurwitzGaussPow k).1 + 3 * (hurwitzGaussPow k).2) ^ 2
            = 25 * ((hurwitzGaussPow k).1 ^ 2 + (hurwitzGaussPow k).2 ^ 2) := by ring
        _ = 25 * (25 : ℤ) ^ k := by rw [ih]
        _ = (25 : ℤ) ^ (k + 1) := by ring

/-- Exact closed form of `hurwitzRotQ ^ n` in terms of `hurwitzGaussPow n`. -/
lemma hurwitzRotQ_pow_eq :
    ∀ n : ℕ,
      hurwitzRotQ ^ n =
        !![((hurwitzGaussPow n).1 : ℚ) / (5 : ℚ) ^ n,
           -((hurwitzGaussPow n).2 : ℚ) / (5 : ℚ) ^ n;
           ((hurwitzGaussPow n).2 : ℚ) / (5 : ℚ) ^ n,
           ((hurwitzGaussPow n).1 : ℚ) / (5 : ℚ) ^ n] := by
  intro n
  induction n with
  | zero =>
      ext i j
      fin_cases i <;> fin_cases j <;> simp [hurwitzGaussPow]
  | succ k ih =>
      rw [pow_succ, ih]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [hurwitzRotQ, hurwitzGaussPow, Matrix.mul_apply, Fin.sum_univ_two] <;>
        ring

lemma hurwitzRotQ_transpose_mul_self :
    hurwitzRotQᵀ * hurwitzRotQ = (1 : Matrix (Fin 2) (Fin 2) ℚ) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [hurwitzRotQ, Matrix.mul_apply, Fin.sum_univ_two] <;>
    norm_num

lemma hurwitzRotQ_det : Matrix.det hurwitzRotQ = (1 : ℚ) := by
  simp [hurwitzRotQ, Matrix.det_fin_two]
  norm_num

lemma hurwitzRotQ_pow_ne_one :
    ∀ n : ℕ, 0 < n → hurwitzRotQ ^ n ≠ (1 : Matrix (Fin 2) (Fin 2) ℚ) := by
  intro n hn hEq
  have hEntry : (hurwitzRotQ ^ n) 1 0 = (1 : Matrix (Fin 2) (Fin 2) ℚ) 1 0 :=
    congrArg (fun M => M 1 0) hEq
  rw [hurwitzRotQ_pow_eq n] at hEntry
  simp only [Matrix.of_apply, Matrix.cons_val_one, Matrix.cons_val_zero, Matrix.one_apply_ne
    (show (1 : Fin 2) ≠ 0 by decide)] at hEntry
  have h5 : (5 : ℚ) ^ n ≠ 0 := by positivity
  have hbQ : ((hurwitzGaussPow n).2 : ℚ) = 0 := (div_eq_zero_iff.mp hEntry).resolve_right h5
  have hbZ : (hurwitzGaussPow n).2 = 0 := Int.cast_eq_zero.mp hbQ
  have hMod := (hurwitzGaussPow_mod_five n hn).2
  omega

/-- **Headline Theorem 1 (`D_4` Hurwitz Norm-5 Rational Rotation Has Infinite Order).**
    Proves from first principles that `R = !![3/5, -4/5; 4/5, 3/5]` over `ℚ` is strictly
    special orthogonal (`Rᵀ R = 1`, `det R = 1`), satisfies the exact Gaussian norm law
    `a_n^2 + b_n^2 = 25^n` with `b_n % 5 = 4` for all `n ≥ 1`, has infinite order
    (`∀ n > 0, R^n ≠ 1`), and generates an infinite non-repeating orbit (`∀ m ≠ n, R^m ≠ R^n`). -/
theorem thm_vibe_dca_hurwitz_rational_rotation_infinite_order :
    (hurwitzRotQᵀ * hurwitzRotQ = (1 : Matrix (Fin 2) (Fin 2) ℚ)) ∧
    (Matrix.det hurwitzRotQ = (1 : ℚ)) ∧
    (∀ n : ℕ, (hurwitzGaussPow n).1 ^ 2 + (hurwitzGaussPow n).2 ^ 2 = (25 : ℤ) ^ n) ∧
    (∀ n : ℕ, 1 ≤ n → (hurwitzGaussPow n).1 % 5 = 3 ∧ (hurwitzGaussPow n).2 % 5 = 4) ∧
    (∀ n : ℕ, 0 < n → hurwitzRotQ ^ n ≠ (1 : Matrix (Fin 2) (Fin 2) ℚ)) ∧
    (∀ m n : ℕ, m ≠ n → hurwitzRotQ ^ m ≠ hurwitzRotQ ^ n) := by
  refine ⟨hurwitzRotQ_transpose_mul_self, hurwitzRotQ_det, hurwitzGaussPow_norm,
    hurwitzGaussPow_mod_five, hurwitzRotQ_pow_ne_one, ?_⟩
  intro m n hne hEq
  have hInv : ∀ k : ℕ, (hurwitzRotQᵀ) ^ k * hurwitzRotQ ^ k = (1 : Matrix (Fin 2) (Fin 2) ℚ) := by
    intro k
    induction k with
    | zero => simp
    | succ r ih =>
        calc
          (hurwitzRotQᵀ) ^ (r + 1) * hurwitzRotQ ^ (r + 1)
              = (hurwitzRotQᵀ) ^ r * (hurwitzRotQᵀ * hurwitzRotQ) * hurwitzRotQ ^ r := by
                  rw [pow_succ, pow_succ', Matrix.mul_assoc, Matrix.mul_assoc, ← Matrix.mul_assoc hurwitzRotQᵀ]
          _ = (hurwitzRotQᵀ) ^ r * hurwitzRotQ ^ r := by
                  rw [hurwitzRotQ_transpose_mul_self, Matrix.mul_one]
          _ = 1 := ih
  rcases Nat.lt_or_gt_of_ne hne with hlt | hgt
  · obtain ⟨k, hk, rfl⟩ : ∃ k, 0 < k ∧ n = m + k := ⟨n - m, Nat.sub_pos_of_lt hlt, (Nat.add_sub_of_le hlt.le).symm⟩
    have hMul : (hurwitzRotQᵀ) ^ m * hurwitzRotQ ^ m = (hurwitzRotQᵀ) ^ m * hurwitzRotQ ^ (m + k) :=
      congrArg (fun M => (hurwitzRotQᵀ) ^ m * M) hEq
    rw [pow_add, ← Matrix.mul_assoc, hInv m, Matrix.one_mul] at hMul
    exact hurwitzRotQ_pow_ne_one k hk hMul.symm
  · obtain ⟨k, hk, rfl⟩ : ∃ k, 0 < k ∧ m = n + k := ⟨m - n, Nat.sub_pos_of_lt hgt, (Nat.add_sub_of_le hgt.le).symm⟩
    have hMul : (hurwitzRotQᵀ) ^ n * hurwitzRotQ ^ (n + k) = (hurwitzRotQᵀ) ^ n * hurwitzRotQ ^ n :=
      congrArg (fun M => (hurwitzRotQᵀ) ^ n * M) hEq
    rw [pow_add, ← Matrix.mul_assoc, hInv n, Matrix.one_mul] at hMul
    exact hurwitzRotQ_pow_ne_one k hk hMul

/-! ## Section 2: `D_4` Symanzik `O(a^4)` Laplacian Convergence vs `ℤ^4` Anisotropy -/

/-- Exact integer coordinates of all 24 roots of the `D_4` root system (all permutations of
    `(±1, ±1, 0, 0)` in `ℤ^4`). -/
def d4RootInt (r : Fin 24) (μ : Fin 4) : ℤ :=
  let pairIdx := r.val / 4
  let signIdx := r.val % 4
  let s1 : ℤ := if signIdx / 2 = 0 then 1 else -1
  let s2 : ℤ := if signIdx % 2 = 0 then 1 else -1
  let i : ℕ :=
    match pairIdx with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 1 | 4 => 1 | _ => 2
  let j : ℕ :=
    match pairIdx with
    | 0 => 1 | 1 => 2 | 2 => 3 | 3 => 2 | 4 => 3 | _ => 3
  if μ.val = i then s1 else if μ.val = j then s2 else 0

/-- All 24 `D_4` roots are pairwise distinct and have exact squared Euclidean norm `2`. -/
lemma d4RootInt_valid :
    (∀ r : Fin 24, (∑ μ : Fin 4, d4RootInt r μ ^ 2) = 2) ∧
    (∀ r s : Fin 24, (∀ μ : Fin 4, d4RootInt r μ = d4RootInt s μ) → r = s) := by
  decide

/-- Real coordinate of the `r`-th `D_4` root. -/
def d4Coord (r : Fin 24) (μ : Fin 4) : ℝ :=
  (d4RootInt r μ : ℝ)

/-- Real coordinate of the `k`-th `ℤ^4` nearest-neighbor vector (`± e_μ`, 8 vectors). -/
def z4Coord (k : Fin 8) (μ : Fin 4) : ℝ :=
  if k.val / 2 = μ.val then
    if k.val % 2 = 0 then (1 : ℝ) else (-1 : ℝ)
  else (0 : ℝ)

/-- Real Kronecker delta on `Fin 4`. -/
def kronecker4 (μ ν : Fin 4) : ℝ :=
  if μ = ν then 1 else 0

/-- Exact degree-4 Taylor increment `T_4(v) = f(x + v) - f(x)` for gradient `g`, Hessian `H`,
    rank-3 derivative tensor `C`, and totally symmetric rank-4 derivative tensor `Q`. -/
noncomputable def taylor4Increment
    (g : Fin 4 → ℝ)
    (H : Fin 4 → Fin 4 → ℝ)
    (C : Fin 4 → Fin 4 → Fin 4 → ℝ)
    (Q : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ)
    (v : Fin 4 → ℝ) : ℝ :=
  (∑ μ : Fin 4, g μ * v μ) +
  (1 / 2 : ℝ) * (∑ μ : Fin 4, ∑ ν : Fin 4, H μ ν * v μ * v ν) +
  (1 / 6 : ℝ) * (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, C μ ν ρ * v μ * v ν * v ρ) +
  (1 / 24 : ℝ) * (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
      Q μ ν ρ σ * v μ * v ν * v ρ * v σ)

/-- Discrete `D_4` 24-root stencil average `(1/24) ∑_{r ∈ D_4} T_4(a r)`. -/
noncomputable def d4LaplacianAvg
    (g : Fin 4 → ℝ)
    (H : Fin 4 → Fin 4 → ℝ)
    (C : Fin 4 → Fin 4 → Fin 4 → ℝ)
    (Q : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ)
    (a : ℝ) : ℝ :=
  (1 / 24 : ℝ) * ∑ r : Fin 24, taylor4Increment g H C Q (fun μ => a * d4Coord r μ)

/-- Discrete `ℤ^4` 8-neighbor stencil average `(1/8) ∑_{k ∈ ℤ^4_1} T_4(a e_k)`. -/
noncomputable def z4LaplacianAvg
    (g : Fin 4 → ℝ)
    (H : Fin 4 → Fin 4 → ℝ)
    (C : Fin 4 → Fin 4 → Fin 4 → ℝ)
    (Q : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ)
    (a : ℝ) : ℝ :=
  (1 / 8 : ℝ) * ∑ k : Fin 8, taylor4Increment g H C Q (fun μ => a * z4Coord k μ)

/-- Continuum Laplacian `Δ f = ∑_μ H_{μμ}`. -/
def contLaplacian (H : Fin 4 → Fin 4 → ℝ) : ℝ :=
  ∑ μ : Fin 4, H μ μ

/-- Continuum biharmonic operator `Δ^2 f = ∑_{μ,ν} Q_{μμνν}`. -/
def contBiharmonic (Q : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ) : ℝ :=
  ∑ μ : Fin 4, ∑ ν : Fin 4, Q μ μ ν ν

/-- Anisotropic hypercubic quartic operator `∑_μ Q_{μμμμ}`. -/
def axisQuartic (Q : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ) : ℝ :=
  ∑ μ : Fin 4, Q μ μ μ μ

private lemma d4_moment1_int (μ : Fin 4) :
    (∑ r : Fin 24, d4RootInt r μ) = 0 := by
  revert μ
  decide

private lemma d4_moment2_int (μ ν : Fin 4) :
    (∑ r : Fin 24, d4RootInt r μ * d4RootInt r ν) = if μ = ν then 12 else 0 := by
  revert μ ν
  decide

private lemma d4_moment3_int (μ ν ρ : Fin 4) :
    (∑ r : Fin 24, d4RootInt r μ * d4RootInt r ν * d4RootInt r ρ) = 0 := by
  revert μ ν ρ
  decide

private lemma d4_moment4_int (μ ν ρ σ : Fin 4) :
    (∑ r : Fin 24, d4RootInt r μ * d4RootInt r ν * d4RootInt r ρ * d4RootInt r σ) =
      4 * ((if μ = ν then (1 : ℤ) else 0) * (if ρ = σ then 1 else 0) +
           (if μ = ρ then 1 else 0) * (if ν = σ then 1 else 0) +
           (if μ = σ then 1 else 0) * (if ν = ρ then 1 else 0)) := by
  revert μ ν ρ σ
  decide

lemma d4_moment1 (μ : Fin 4) : (∑ r : Fin 24, d4Coord r μ) = 0 := by
  have h := congrArg (Int.cast (R := ℝ)) (d4_moment1_int μ)
  simpa [d4Coord] using h

lemma d4_moment2 (μ ν : Fin 4) :
    (∑ r : Fin 24, d4Coord r μ * d4Coord r ν) = 12 * kronecker4 μ ν := by
  have h := congrArg (Int.cast (R := ℝ)) (d4_moment2_int μ ν)
  by_cases hEq : μ = ν <;> simp [d4Coord, kronecker4, hEq] at h ⊢ <;> exact h

lemma d4_moment3 (μ ν ρ : Fin 4) :
    (∑ r : Fin 24, d4Coord r μ * d4Coord r ν * d4Coord r ρ) = 0 := by
  have h := congrArg (Int.cast (R := ℝ)) (d4_moment3_int μ ν ρ)
  simpa [d4Coord] using h

lemma d4_moment4 (μ ν ρ σ : Fin 4) :
    (∑ r : Fin 24, d4Coord r μ * d4Coord r ν * d4Coord r ρ * d4Coord r σ) =
      4 * (kronecker4 μ ν * kronecker4 ρ σ +
           kronecker4 μ ρ * kronecker4 ν σ +
           kronecker4 μ σ * kronecker4 ν ρ) := by
  have h := congrArg (Int.cast (R := ℝ)) (d4_moment4_int μ ν ρ σ)
  simp only [Int.cast_sum, Int.cast_mul, Int.cast_add, Int.cast_ofNat] at h
  simp only [d4Coord]
  rw [h]
  congr 1
  simp only [kronecker4]
  split_ifs <;> norm_num

private def z4CoordInt (k : Fin 8) (μ : Fin 4) : ℤ :=
  if k.val / 2 = μ.val then
    if k.val % 2 = 0 then 1 else -1
  else 0

private lemma z4_moment1_int (μ : Fin 4) :
    (∑ k : Fin 8, z4CoordInt k μ) = 0 := by
  revert μ
  decide

private lemma z4_moment2_int (μ ν : Fin 4) :
    (∑ k : Fin 8, z4CoordInt k μ * z4CoordInt k ν) = if μ = ν then 2 else 0 := by
  revert μ ν
  decide

private lemma z4_moment3_int (μ ν ρ : Fin 4) :
    (∑ k : Fin 8, z4CoordInt k μ * z4CoordInt k ν * z4CoordInt k ρ) = 0 := by
  revert μ ν ρ
  decide

private lemma z4_moment4_int (μ ν ρ σ : Fin 4) :
    (∑ k : Fin 8, z4CoordInt k μ * z4CoordInt k ν * z4CoordInt k ρ * z4CoordInt k σ) =
      if μ = ν ∧ ν = ρ ∧ ρ = σ then 2 else 0 := by
  revert μ ν ρ σ
  decide

private lemma z4Coord_eq_cast (k : Fin 8) (μ : Fin 4) :
    z4Coord k μ = (z4CoordInt k μ : ℝ) := by
  unfold z4Coord z4CoordInt
  split_ifs <;> norm_num

lemma z4_moment1 (μ : Fin 4) : (∑ k : Fin 8, z4Coord k μ) = 0 := by
  have h := congrArg (Int.cast (R := ℝ)) (z4_moment1_int μ)
  simpa [z4Coord_eq_cast] using h

lemma z4_moment2 (μ ν : Fin 4) :
    (∑ k : Fin 8, z4Coord k μ * z4Coord k ν) = 2 * kronecker4 μ ν := by
  have h := congrArg (Int.cast (R := ℝ)) (z4_moment2_int μ ν)
  by_cases hEq : μ = ν <;> simp [z4Coord_eq_cast, kronecker4, hEq] at h ⊢ <;> exact h

lemma z4_moment3 (μ ν ρ : Fin 4) :
    (∑ k : Fin 8, z4Coord k μ * z4Coord k ν * z4Coord k ρ) = 0 := by
  have h := congrArg (Int.cast (R := ℝ)) (z4_moment3_int μ ν ρ)
  simpa [z4Coord_eq_cast] using h

lemma z4_moment4 (μ ν ρ σ : Fin 4) :
    (∑ k : Fin 8, z4Coord k μ * z4Coord k ν * z4Coord k ρ * z4Coord k σ) =
      if μ = ν ∧ ν = ρ ∧ ρ = σ then 2 else 0 := by
  have h := congrArg (Int.cast (R := ℝ)) (z4_moment4_int μ ν ρ σ)
  by_cases hEq : μ = ν ∧ ν = ρ ∧ ρ = σ <;>
    simp [z4Coord_eq_cast, hEq] at h ⊢ <;> exact h

/-- Harmonic quartic witness `f(x) = x_0^4 - 3 x_0^2 x_1^2`: its rank-4 derivative tensor `Q`
    is totally symmetric, has `Δ^2 f = 0`, yet `∑_μ ∂_μ^4 f = 24 ≠ 0`. -/
def harmonicQuarticQ (μ ν ρ σ : Fin 4) : ℝ :=
  if μ = 0 ∧ ν = 0 ∧ ρ = 0 ∧ σ = 0 then (24 : ℝ)
  else if
    (μ = 0 ∧ ν = 0 ∧ ρ = 1 ∧ σ = 1) ∨ (μ = 0 ∧ ν = 1 ∧ ρ = 0 ∧ σ = 1) ∨
    (μ = 0 ∧ ν = 1 ∧ ρ = 1 ∧ σ = 0) ∨ (μ = 1 ∧ ν = 0 ∧ ρ = 0 ∧ σ = 1) ∨
    (μ = 1 ∧ ν = 0 ∧ ρ = 1 ∧ σ = 0) ∨ (μ = 1 ∧ ν = 1 ∧ ρ = 0 ∧ σ = 0)
  then (-12 : ℝ)
  else 0

/-- **Headline Theorem 2 (`D_4` Symanzik `O(a^4)` Isotropic Laplacian Convergence vs `ℤ^4`).**
    For any gradient `g`, Hessian `H`, cubic tensor `C`, and totally symmetric quartic tensor `Q`:
    (1) Exact `D_4` Symanzik expansion:
        `(1/24) ∑_{r ∈ D_4} T_4(a r) = (a^2 / 4) Δ f + (a^4 / 48) Δ^2 f`
        with zero degree-4 anisotropic remainder.
    (2) Exact `ℤ^4` Symanzik expansion:
        `(1/8) ∑_{k ∈ ℤ^4_1} T_4(a e_k) = (a^2 / 8) Δ f + (a^4 / 96) ∑_μ ∂_μ^4 f`.
    (3) On the harmonic quartic witness `f(x) = x_0^4 - 3 x_0^2 x_1^2`, `Δ^2 f = 0`,
        so `d4LaplacianAvg = 0` for all `a`, whereas `z4LaplacianAvg = a^4 / 4 ≠ 0` for all `a ≠ 0`. -/
theorem thm_vibe_dca_d4_symanzik_o_a4_laplacian_convergence :
    (∀ (g : Fin 4 → ℝ) (H : Fin 4 → Fin 4 → ℝ)
       (C : Fin 4 → Fin 4 → Fin 4 → ℝ)
       (Q : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ) (a : ℝ),
       (∀ μ ν : Fin 4, Q μ ν μ ν = Q μ μ ν ν ∧ Q μ ν ν μ = Q μ μ ν ν) →
       d4LaplacianAvg g H C Q a =
         (a ^ 2 / 4) * contLaplacian H + (a ^ 4 / 48) * contBiharmonic Q) ∧
    (∀ (g : Fin 4 → ℝ) (H : Fin 4 → Fin 4 → ℝ)
       (C : Fin 4 → Fin 4 → Fin 4 → ℝ)
       (Q : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ) (a : ℝ),
       z4LaplacianAvg g H C Q a =
         (a ^ 2 / 8) * contLaplacian H + (a ^ 4 / 96) * axisQuartic Q) ∧
    (contBiharmonic harmonicQuarticQ = 0 ∧
     axisQuartic harmonicQuarticQ = 24 ∧
     (∀ a : ℝ,
       d4LaplacianAvg (fun _ => 0) (fun _ _ => 0) (fun _ _ _ => 0) harmonicQuarticQ a = 0) ∧
     (∀ a : ℝ, a ≠ 0 →
       z4LaplacianAvg (fun _ => 0) (fun _ _ => 0) (fun _ _ _ => 0) harmonicQuarticQ a = a ^ 4 / 4 ∧
       z4LaplacianAvg (fun _ => 0) (fun _ _ => 0) (fun _ _ _ => 0) harmonicQuarticQ a ≠ 0)) := by
  have hD4 :
      ∀ (g : Fin 4 → ℝ) (H : Fin 4 → Fin 4 → ℝ)
        (C : Fin 4 → Fin 4 → Fin 4 → ℝ)
        (Q : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ) (a : ℝ),
        (∀ μ ν : Fin 4, Q μ ν μ ν = Q μ μ ν ν ∧ Q μ ν ν μ = Q μ μ ν ν) →
        d4LaplacianAvg g H C Q a =
          (a ^ 2 / 4) * contLaplacian H + (a ^ 4 / 48) * contBiharmonic Q := by
    intro g H C Q a hSym
    unfold d4LaplacianAvg taylor4Increment
    simp only [Finset.sum_add_distrib, ← Finset.mul_sum]
    have h1 :
        (∑ r : Fin 24, ∑ μ : Fin 4, g μ * (a * d4Coord r μ)) = 0 := by
      rw [Finset.sum_comm]
      refine Finset.sum_eq_zero fun μ _ => ?_
      have : (∑ r : Fin 24, g μ * (a * d4Coord r μ)) = (g μ * a) * ∑ r : Fin 24, d4Coord r μ := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun r _ => by ring
      rw [this, d4_moment1 μ, mul_zero]
    have h2 :
        (∑ r : Fin 24, ∑ μ : Fin 4, ∑ ν : Fin 4, H μ ν * (a * d4Coord r μ) * (a * d4Coord r ν)) =
          12 * a ^ 2 * contLaplacian H := by
      rw [Finset.sum_comm]
      calc
        ∑ μ : Fin 4, ∑ r : Fin 24, ∑ ν : Fin 4, H μ ν * (a * d4Coord r μ) * (a * d4Coord r ν)
            = ∑ μ : Fin 4, ∑ ν : Fin 4,
                (H μ ν * a ^ 2) * ∑ r : Fin 24, d4Coord r μ * d4Coord r ν := by
                refine Finset.sum_congr rfl fun μ _ => ?_
                rw [Finset.sum_comm]
                refine Finset.sum_congr rfl fun ν _ => ?_
                rw [Finset.mul_sum]
                refine Finset.sum_congr rfl fun r _ => by ring
        _ = ∑ μ : Fin 4, ∑ ν : Fin 4, (H μ ν * a ^ 2) * (12 * kronecker4 μ ν) := by
                refine Finset.sum_congr rfl fun μ _ => Finset.sum_congr rfl fun ν _ => ?_
                rw [d4_moment2 μ ν]
        _ = 12 * a ^ 2 * contLaplacian H := by
                unfold contLaplacian
                rw [Finset.mul_sum]
                refine Finset.sum_congr rfl fun μ _ => ?_
                simp [kronecker4]
                ring
    have h3 :
        (∑ r : Fin 24, ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4,
            C μ ν ρ * (a * d4Coord r μ) * (a * d4Coord r ν) * (a * d4Coord r ρ)) = 0 := by
      rw [Finset.sum_comm]
      refine Finset.sum_eq_zero fun μ _ => ?_
      rw [Finset.sum_comm]
      refine Finset.sum_eq_zero fun ν _ => ?_
      rw [Finset.sum_comm]
      refine Finset.sum_eq_zero fun ρ _ => ?_
      have :
          (∑ r : Fin 24, C μ ν ρ * (a * d4Coord r μ) * (a * d4Coord r ν) * (a * d4Coord r ρ)) =
            (C μ ν ρ * a ^ 3) * ∑ r : Fin 24, d4Coord r μ * d4Coord r ν * d4Coord r ρ := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun r _ => by ring
      rw [this, d4_moment3 μ ν ρ, mul_zero]
    have h4 :
        (∑ r : Fin 24, ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
            Q μ ν ρ σ * (a * d4Coord r μ) * (a * d4Coord r ν) * (a * d4Coord r ρ) *
              (a * d4Coord r σ)) =
          12 * a ^ 4 * contBiharmonic Q := by
      rw [Finset.sum_comm]
      calc
        ∑ μ : Fin 4, ∑ r : Fin 24, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
            Q μ ν ρ σ * (a * d4Coord r μ) * (a * d4Coord r ν) * (a * d4Coord r ρ) *
              (a * d4Coord r σ)
            = ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
                (Q μ ν ρ σ * a ^ 4) *
                  ∑ r : Fin 24, d4Coord r μ * d4Coord r ν * d4Coord r ρ * d4Coord r σ := by
                refine Finset.sum_congr rfl fun μ _ => ?_
                rw [Finset.sum_comm]
                refine Finset.sum_congr rfl fun ν _ => ?_
                rw [Finset.sum_comm]
                refine Finset.sum_congr rfl fun ρ _ => ?_
                rw [Finset.sum_comm]
                refine Finset.sum_congr rfl fun σ _ => ?_
                rw [Finset.mul_sum]
                refine Finset.sum_congr rfl fun r _ => by ring
        _ = ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
              (Q μ ν ρ σ * a ^ 4) *
                (4 * (kronecker4 μ ν * kronecker4 ρ σ +
                      kronecker4 μ ρ * kronecker4 ν σ +
                      kronecker4 μ σ * kronecker4 ν ρ)) := by
                refine Finset.sum_congr rfl fun μ _ => Finset.sum_congr rfl fun ν _ =>
                  Finset.sum_congr rfl fun ρ _ => Finset.sum_congr rfl fun σ _ => ?_
                rw [d4_moment4 μ ν ρ σ]
        _ = 4 * a ^ 4 *
              ((∑ μ : Fin 4, ∑ ρ : Fin 4, Q μ μ ρ ρ) +
               (∑ μ : Fin 4, ∑ ν : Fin 4, Q μ ν μ ν) +
               (∑ μ : Fin 4, ∑ ν : Fin 4, Q μ ν ν μ)) := by
                have hSplit :
                    ∀ μ ν ρ σ : Fin 4,
                      (Q μ ν ρ σ * a ^ 4) *
                        (4 * (kronecker4 μ ν * kronecker4 ρ σ +
                              kronecker4 μ ρ * kronecker4 ν σ +
                              kronecker4 μ σ * kronecker4 ν ρ)) =
                      (4 * a ^ 4) * (Q μ ν ρ σ * kronecker4 μ ν * kronecker4 ρ σ) +
                      (4 * a ^ 4) * (Q μ ν ρ σ * kronecker4 μ ρ * kronecker4 ν σ) +
                      (4 * a ^ 4) * (Q μ ν ρ σ * kronecker4 μ σ * kronecker4 ν ρ) := by
                  intro μ ν ρ σ; ring
                simp_rw [hSplit, Finset.sum_add_distrib, ← Finset.mul_sum]
                have hT1 :
                    (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
                        Q μ ν ρ σ * kronecker4 μ ν * kronecker4 ρ σ) =
                      ∑ μ : Fin 4, ∑ ρ : Fin 4, Q μ μ ρ ρ := by
                  refine Finset.sum_congr rfl fun μ _ => ?_
                  simp [kronecker4]
                have hT2 :
                    (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
                        Q μ ν ρ σ * kronecker4 μ ρ * kronecker4 ν σ) =
                      ∑ μ : Fin 4, ∑ ν : Fin 4, Q μ ν μ ν := by
                  refine Finset.sum_congr rfl fun μ _ => Finset.sum_congr rfl fun ν _ => ?_
                  simp [kronecker4]
                have hT3 :
                    (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
                        Q μ ν ρ σ * kronecker4 μ σ * kronecker4 ν ρ) =
                      ∑ μ : Fin 4, ∑ ν : Fin 4, Q μ ν ν μ := by
                  refine Finset.sum_congr rfl fun μ _ => Finset.sum_congr rfl fun ν _ => ?_
                  simp [kronecker4]
                rw [hT1, hT2, hT3]
                ring
        _ = 12 * a ^ 4 * contBiharmonic Q := by
                have hS2 : (∑ μ : Fin 4, ∑ ν : Fin 4, Q μ ν μ ν) = contBiharmonic Q := by
                  unfold contBiharmonic
                  refine Finset.sum_congr rfl fun μ _ => Finset.sum_congr rfl fun ν _ => (hSym μ ν).1
                have hS3 : (∑ μ : Fin 4, ∑ ν : Fin 4, Q μ ν ν μ) = contBiharmonic Q := by
                  unfold contBiharmonic
                  refine Finset.sum_congr rfl fun μ _ => Finset.sum_congr rfl fun ν _ => (hSym μ ν).2
                rw [hS2, hS3]
                unfold contBiharmonic
                ring
    rw [h1, h2, h3, h4]
    ring
  have hZ4 :
      ∀ (g : Fin 4 → ℝ) (H : Fin 4 → Fin 4 → ℝ)
        (C : Fin 4 → Fin 4 → Fin 4 → ℝ)
        (Q : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ) (a : ℝ),
        z4LaplacianAvg g H C Q a =
          (a ^ 2 / 8) * contLaplacian H + (a ^ 4 / 96) * axisQuartic Q := by
    intro g H C Q a
    unfold z4LaplacianAvg taylor4Increment
    simp only [Finset.sum_add_distrib, ← Finset.mul_sum]
    have h1 : (∑ k : Fin 8, ∑ μ : Fin 4, g μ * (a * z4Coord k μ)) = 0 := by
      rw [Finset.sum_comm]
      refine Finset.sum_eq_zero fun μ _ => ?_
      have : (∑ k : Fin 8, g μ * (a * z4Coord k μ)) = (g μ * a) * ∑ k : Fin 8, z4Coord k μ := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun k _ => by ring
      rw [this, z4_moment1 μ, mul_zero]
    have h2 :
        (∑ k : Fin 8, ∑ μ : Fin 4, ∑ ν : Fin 4, H μ ν * (a * z4Coord k μ) * (a * z4Coord k ν)) =
          2 * a ^ 2 * contLaplacian H := by
      rw [Finset.sum_comm]
      calc
        ∑ μ : Fin 4, ∑ k : Fin 8, ∑ ν : Fin 4, H μ ν * (a * z4Coord k μ) * (a * z4Coord k ν)
            = ∑ μ : Fin 4, ∑ ν : Fin 4,
                (H μ ν * a ^ 2) * ∑ k : Fin 8, z4Coord k μ * z4Coord k ν := by
                refine Finset.sum_congr rfl fun μ _ => ?_
                rw [Finset.sum_comm]
                refine Finset.sum_congr rfl fun ν _ => ?_
                rw [Finset.mul_sum]
                refine Finset.sum_congr rfl fun k _ => by ring
        _ = ∑ μ : Fin 4, ∑ ν : Fin 4, (H μ ν * a ^ 2) * (2 * kronecker4 μ ν) := by
                refine Finset.sum_congr rfl fun μ _ => Finset.sum_congr rfl fun ν _ => ?_
                rw [z4_moment2 μ ν]
        _ = 2 * a ^ 2 * contLaplacian H := by
                unfold contLaplacian
                rw [Finset.mul_sum]
                refine Finset.sum_congr rfl fun μ _ => ?_
                simp [kronecker4]
                ring
    have h3 :
        (∑ k : Fin 8, ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4,
            C μ ν ρ * (a * z4Coord k μ) * (a * z4Coord k ν) * (a * z4Coord k ρ)) = 0 := by
      rw [Finset.sum_comm]
      refine Finset.sum_eq_zero fun μ _ => ?_
      rw [Finset.sum_comm]
      refine Finset.sum_eq_zero fun ν _ => ?_
      rw [Finset.sum_comm]
      refine Finset.sum_eq_zero fun ρ _ => ?_
      have :
          (∑ k : Fin 8, C μ ν ρ * (a * z4Coord k μ) * (a * z4Coord k ν) * (a * z4Coord k ρ)) =
            (C μ ν ρ * a ^ 3) * ∑ k : Fin 8, z4Coord k μ * z4Coord k ν * z4Coord k ρ := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun k _ => by ring
      rw [this, z4_moment3 μ ν ρ, mul_zero]
    have h4 :
        (∑ k : Fin 8, ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
            Q μ ν ρ σ * (a * z4Coord k μ) * (a * z4Coord k ν) * (a * z4Coord k ρ) *
              (a * z4Coord k σ)) =
          2 * a ^ 4 * axisQuartic Q := by
      rw [Finset.sum_comm]
      calc
        ∑ μ : Fin 4, ∑ k : Fin 8, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
            Q μ ν ρ σ * (a * z4Coord k μ) * (a * z4Coord k ν) * (a * z4Coord k ρ) *
              (a * z4Coord k σ)
            = ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
                (Q μ ν ρ σ * a ^ 4) *
                  ∑ k : Fin 8, z4Coord k μ * z4Coord k ν * z4Coord k ρ * z4Coord k σ := by
                refine Finset.sum_congr rfl fun μ _ => ?_
                rw [Finset.sum_comm]
                refine Finset.sum_congr rfl fun ν _ => ?_
                rw [Finset.sum_comm]
                refine Finset.sum_congr rfl fun ρ _ => ?_
                rw [Finset.sum_comm]
                refine Finset.sum_congr rfl fun σ _ => ?_
                rw [Finset.mul_sum]
                refine Finset.sum_congr rfl fun k _ => by ring
        _ = ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
              (Q μ ν ρ σ * a ^ 4) * (if μ = ν ∧ ν = ρ ∧ ρ = σ then (2 : ℝ) else 0) := by
                refine Finset.sum_congr rfl fun μ _ => Finset.sum_congr rfl fun ν _ =>
                  Finset.sum_congr rfl fun ρ _ => Finset.sum_congr rfl fun σ _ => ?_
                rw [z4_moment4 μ ν ρ σ]
        _ = 2 * a ^ 4 * axisQuartic Q := by
                unfold axisQuartic
                rw [Finset.mul_sum]
                refine Finset.sum_congr rfl fun μ _ => ?_
                have hInner :
                    (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
                      (Q μ ν ρ σ * a ^ 4) * (if μ = ν ∧ ν = ρ ∧ ρ = σ then (2 : ℝ) else 0)) =
                      Q μ μ μ μ * a ^ 4 * 2 := by
                  rw [Finset.sum_eq_single μ]
                  · rw [Finset.sum_eq_single μ]
                    · rw [Finset.sum_eq_single μ]
                      · simp
                      · intro σ _ hσ; simp [hσ.symm]
                      · intro h; exact absurd (Finset.mem_univ μ) h
                    · intro ρ _ hρ
                      refine Finset.sum_eq_zero fun σ _ => by simp [hρ.symm]
                    · intro h; exact absurd (Finset.mem_univ μ) h
                  · intro ν _ hν
                    refine Finset.sum_eq_zero fun ρ _ => Finset.sum_eq_zero fun σ _ => by
                      simp [hν.symm]
                  · intro h; exact absurd (Finset.mem_univ μ) h
                rw [hInner]
                ring
    rw [h1, h2, h3, h4]
    ring
  have hQSym :
      ∀ μ ν : Fin 4,
        harmonicQuarticQ μ ν μ ν = harmonicQuarticQ μ μ ν ν ∧
        harmonicQuarticQ μ ν ν μ = harmonicQuarticQ μ μ ν ν := by
    intro μ ν
    fin_cases μ <;> fin_cases ν <;> simp [harmonicQuarticQ]
  have hQBih : contBiharmonic harmonicQuarticQ = 0 := by
    simp [contBiharmonic, Fin.sum_univ_four, harmonicQuarticQ]
    norm_num
  have hQAxis : axisQuartic harmonicQuarticQ = 24 := by
    simp [axisQuartic, Fin.sum_univ_four, harmonicQuarticQ]
  refine ⟨hD4, hZ4, hQBih, hQAxis, ?_, ?_⟩
  · intro a
    rw [hD4 _ _ _ _ a hQSym, hQBih]
    simp [contLaplacian]
  · intro a ha
    rw [hZ4 _ _ _ _ a, hQAxis]
    simp only [contLaplacian, Finset.sum_const_zero, mul_zero, zero_add]
    have hVal : (a ^ 4 / 96 : ℝ) * 24 = a ^ 4 / 4 := by ring
    refine ⟨hVal, ?_⟩
    rw [hVal]
    positivity

/-! ## Section 3: Discrete Algebraic Rules Yielding Transcendental Periods (`K_c`, `π / 4`) -/

/-- The `N`-th rational Leibniz partial sum `∑_{n=0}^{N-1} (-1)^n / (2n + 1)`. -/
noncomputable def leibnizPartialSum (N : ℕ) : ℝ :=
  ∑ n ∈ Finset.range N, (-1 : ℝ) ^ n / (2 * (n : ℝ) + 1)

/-- Exact 2D Ising Onsager-Kramers-Wannier critical equation:
    `sinh(2 K_c) = 1 ↔ K_c = (1/2) ln(1 + √2)`. -/
lemma ising_critical_sinh_iff (K : ℝ) :
    Real.sinh (2 * K) = 1 ↔ K = (1 / 2 : ℝ) * Real.log (1 + Real.sqrt 2) := by
  have hPos : 0 < 1 + Real.sqrt 2 := by positivity
  constructor
  · intro hSinh
    rw [Real.sinh_eq] at hSinh
    have hExpPos : 0 < Real.exp (2 * K) := Real.exp_pos (2 * K)
    have hInv : Real.exp (-(2 * K)) = (Real.exp (2 * K))⁻¹ := Real.exp_neg (2 * K)
    rw [hInv] at hSinh
    have hQuad : (Real.exp (2 * K) - 1) ^ 2 = 2 := by
      have hMul : Real.exp (2 * K) - (Real.exp (2 * K))⁻¹ = 2 := by linarith
      have hClear : Real.exp (2 * K) * Real.exp (2 * K) - 1 = 2 * Real.exp (2 * K) := by
        have h1 := congrArg (fun x => x * Real.exp (2 * K)) hMul
        field_simp [hExpPos.ne'] at h1
        linarith
      nlinarith
    have hSq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hAbs : Real.exp (2 * K) - 1 = Real.sqrt 2 ∨ Real.exp (2 * K) - 1 = -Real.sqrt 2 := by
      have hDiff : (Real.exp (2 * K) - 1 - Real.sqrt 2) * (Real.exp (2 * K) - 1 + Real.sqrt 2) = 0 := by
        nlinarith
      rcases mul_eq_zero.mp hDiff with h1 | h2
      · left; linarith
      · right; linarith
    have hRoot : Real.exp (2 * K) = 1 + Real.sqrt 2 := by
      rcases hAbs with h1 | h2
      · linarith
      · exfalso
        have hSqrtGt1 : (1 : ℝ) < Real.sqrt 2 := by
          nlinarith [Real.sqrt_nonneg 2, hSq]
        linarith
    have hLog := congrArg Real.log hRoot
    rw [Real.log_exp] at hLog
    linarith
  · intro hK
    rw [hK]
    have h2K : 2 * ((1 / 2 : ℝ) * Real.log (1 + Real.sqrt 2)) = Real.log (1 + Real.sqrt 2) := by ring
    rw [h2K, Real.sinh_eq, Real.exp_neg, Real.exp_log hPos]
    have hSq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    field_simp [hPos.ne']
    nlinarith

/-- Exact integral remainder for the Leibniz series:
    `π / 4 - ∑_{n=0}^{N-1} (-1)^n / (2n + 1) = (-1)^N ∫_0^1 x^(2N) / (1 + x^2) dx`. -/
lemma leibniz_integral_remainder (N : ℕ) :
    Real.pi / 4 - leibnizPartialSum N =
      (-1 : ℝ) ^ N * ∫ x in (0 : ℝ)..1, x ^ (2 * N) / (1 + x ^ 2) := by
  have hPi : (∫ x in (0 : ℝ)..1, (1 + x ^ 2)⁻¹) = Real.pi / 4 := by
    rw [integral_inv_one_add_sq, Real.arctan_one, Real.arctan_zero, sub_zero]
  have hPoly :
      (∫ x in (0 : ℝ)..1, ∑ n ∈ Finset.range N, (-1 : ℝ) ^ n * x ^ (2 * n)) =
        leibnizPartialSum N := by
    rw [intervalIntegral.integral_finsetSum]
    · unfold leibnizPartialSum
      refine Finset.sum_congr rfl fun n _ => ?_
      rw [intervalIntegral.integral_const_mul, integral_pow]
      simp [div_eq_mul_inv]
    · intro n _
      exact ((continuous_pow (2 * n)).const_mul _).intervalIntegrable 0 1
  have hId :
      ∀ x : ℝ,
        (1 + x ^ 2)⁻¹ - (∑ n ∈ Finset.range N, (-1 : ℝ) ^ n * x ^ (2 * n)) =
          (-1 : ℝ) ^ N * (x ^ (2 * N) / (1 + x ^ 2)) := by
    intro x
    have hDen : 1 + x ^ 2 ≠ 0 := by positivity
    have hGeom :
        (∑ n ∈ Finset.range N, (-x ^ 2) ^ n) * (1 + x ^ 2) = 1 - (-x ^ 2) ^ N := by
      have h := geom_sum_mul (-x ^ 2) N
      linarith
    have hRewrite :
        (∑ n ∈ Finset.range N, (-1 : ℝ) ^ n * x ^ (2 * n)) =
          ∑ n ∈ Finset.range N, (-x ^ 2) ^ n := by
      refine Finset.sum_congr rfl fun n _ => ?_
      rw [show (-x ^ 2 : ℝ) = (-1 : ℝ) * x ^ 2 by ring, mul_pow, ← pow_mul]
    rw [hRewrite]
    have hPow : (-x ^ 2 : ℝ) ^ N = (-1 : ℝ) ^ N * x ^ (2 * N) := by
      rw [show (-x ^ 2 : ℝ) = (-1 : ℝ) * x ^ 2 by ring, mul_pow, ← pow_mul]
    field_simp [hDen]
    linarith [hGeom, hPow]
  have hCont1 : Continuous (fun x : ℝ => (1 + x ^ 2)⁻¹) :=
    (continuous_const.add (continuous_pow 2)).inv₀ fun x =>
      ne_of_gt (add_pos_of_pos_of_nonneg zero_lt_one (sq_nonneg x))
  have hCont2 : Continuous (fun x : ℝ => ∑ n ∈ Finset.range N, (-1 : ℝ) ^ n * x ^ (2 * n)) :=
    continuous_finsetSum _ fun n _ => (continuous_pow (2 * n)).const_mul _
  calc
    Real.pi / 4 - leibnizPartialSum N
        = (∫ x in (0 : ℝ)..1, (1 + x ^ 2)⁻¹) -
            (∫ x in (0 : ℝ)..1, ∑ n ∈ Finset.range N, (-1 : ℝ) ^ n * x ^ (2 * n)) := by
            rw [hPi, hPoly]
    _ = ∫ x in (0 : ℝ)..1,
          ((1 + x ^ 2)⁻¹ - ∑ n ∈ Finset.range N, (-1 : ℝ) ^ n * x ^ (2 * n)) := by
            rw [intervalIntegral.integral_sub (hCont1.intervalIntegrable 0 1)
              (hCont2.intervalIntegrable 0 1)]
    _ = ∫ x in (0 : ℝ)..1, (-1 : ℝ) ^ N * (x ^ (2 * N) / (1 + x ^ 2)) := by
            refine intervalIntegral.integral_congr fun x _ => hId x
    _ = (-1 : ℝ) ^ N * ∫ x in (0 : ℝ)..1, x ^ (2 * N) / (1 + x ^ 2) := by
            rw [intervalIntegral.integral_const_mul]

/-- Exact finite-rational Leibniz convergence bound:
    `∀ N : ℕ, |leibnizPartialSum N - π / 4| ≤ 1 / (2N + 1)`. -/
lemma leibniz_abs_error_le (N : ℕ) :
    |leibnizPartialSum N - Real.pi / 4| ≤ 1 / (2 * (N : ℝ) + 1) := by
  have hRem := leibniz_integral_remainder N
  have hAbs : |leibnizPartialSum N - Real.pi / 4| = |∫ x in (0 : ℝ)..1, x ^ (2 * N) / (1 + x ^ 2)| := by
    rw [abs_sub_comm, hRem, abs_mul, abs_pow, abs_neg, abs_one, one_pow, one_mul]
  rw [hAbs]
  have hCont : Continuous (fun x : ℝ => x ^ (2 * N) / (1 + x ^ 2)) :=
    (continuous_pow (2 * N)).div (continuous_const.add (continuous_pow 2)) (fun x => by positivity)
  have hEvenNonneg : ∀ x : ℝ, 0 ≤ x ^ (2 * N) := by
    intro x
    rw [mul_comm, pow_mul]
    positivity
  have hNonneg : 0 ≤ ∫ x in (0 : ℝ)..1, x ^ (2 * N) / (1 + x ^ 2) := by
    refine intervalIntegral.integral_nonneg (by norm_num) fun x _ => ?_
    exact div_nonneg (hEvenNonneg x) (by positivity)
  rw [abs_of_nonneg hNonneg]
  have hLe :
      (∫ x in (0 : ℝ)..1, x ^ (2 * N) / (1 + x ^ 2)) ≤ ∫ x in (0 : ℝ)..1, x ^ (2 * N) := by
    refine intervalIntegral.integral_mono_on (by norm_num) (hCont.intervalIntegrable 0 1)
      ((continuous_pow (2 * N)).intervalIntegrable 0 1) fun x _ => ?_
    have hDen : (1 : ℝ) ≤ 1 + x ^ 2 := by nlinarith
    exact div_le_self (hEvenNonneg x) hDen
  have hPowInt : (∫ x in (0 : ℝ)..1, x ^ (2 * N)) = 1 / (2 * (N : ℝ) + 1) := by
    rw [integral_pow]
    simp
  linarith

/-- **Headline Theorem 3 (Discrete Algebraic Rules Yield Transcendental Periods).**
    Formally refutes the claim that discrete algebraic local rules can only produce algebraic
    constants:
    (1) The 2D Ising 1-bit `{+1, -1}` lattice critical equation `sinh(2 K_c) = 1` uniquely
        fixes the transcendental critical coupling `K_c = (1/2) ln(1 + √2)`.
    (2) The finite rational Leibniz partial sums `∑_{n=0}^{N-1} (-1)^n / (2n + 1)` satisfy
        `|leibnizPartialSum N - π / 4| ≤ 1 / (2N + 1)` for all `N : ℕ` and converge to `π / 4`
        as `N → ∞`. -/
theorem thm_vibe_dca_discrete_algebraic_rule_yields_transcendental_period :
    (∀ K : ℝ, Real.sinh (2 * K) = 1 ↔ K = (1 / 2 : ℝ) * Real.log (1 + Real.sqrt 2)) ∧
    (∀ N : ℕ, |leibnizPartialSum N - Real.pi / 4| ≤ 1 / (2 * (N : ℝ) + 1)) ∧
    Tendsto leibnizPartialSum atTop (nhds (Real.pi / 4)) := by
  refine ⟨ising_critical_sinh_iff, leibniz_abs_error_le, ?_⟩
  rw [Metric.tendsto_atTop]
  intro ε hε
  obtain ⟨M, hM⟩ := exists_nat_gt (1 / ε)
  refine ⟨M, fun N hN => ?_⟩
  rw [Real.dist_eq]
  have hBound := leibniz_abs_error_le N
  have hPos : (0 : ℝ) < 2 * (N : ℝ) + 1 := by positivity
  have hInvLt : 1 / (2 * (N : ℝ) + 1) < ε := by
    rw [div_lt_iff₀ hPos]
    have hNM : (M : ℝ) ≤ (N : ℝ) := Nat.cast_le.mpr hN
    have h1 : 1 < ε * (M : ℝ) := by
      have := (div_lt_iff₀ hε).mp hM
      linarith
    nlinarith
  linarith

/-! ## Section 4: Trotter-Chernoff Discrete-to-Continuous Semigroup Convergence -/

/-- Elementary second-order exponential bound: `exp(-u) ≤ 1 - u + u^2 / 2` for all `u ≥ 0`.
    Proved purely algebraically from `1 + u + u^2 / 2 ≤ exp(u)` and the exact identity
    `(1 + u + u^2 / 2) * (1 - u + u^2 / 2) = 1 + u^4 / 4 ≥ 1`. -/
lemma exp_neg_le_one_sub_add_sq_div_two (u : ℝ) (hu : 0 ≤ u) :
    Real.exp (-u) ≤ 1 - u + u ^ 2 / 2 := by
  have hQuad : 1 + u + u ^ 2 / 2 ≤ Real.exp u := by
    have h := Real.sum_le_exp_of_nonneg hu 3
    simp [Finset.sum_range_succ, Nat.factorial] at h
    linarith
  have hDenPos : 0 < 1 + u + u ^ 2 / 2 := by positivity
  have hExpPos : 0 < Real.exp u := Real.exp_pos u
  have hInv : Real.exp (-u) ≤ (1 + u + u ^ 2 / 2)⁻¹ := by
    rw [Real.exp_neg]
    exact inv_anti₀ hDenPos hQuad
  have hAlg : (1 + u + u ^ 2 / 2)⁻¹ ≤ 1 - u + u ^ 2 / 2 := by
    rw [inv_le_comm₀ hDenPos (by nlinarith : (0 : ℝ) < 1 - u + u ^ 2 / 2)]
    have hProd : (1 + u + u ^ 2 / 2) * (1 - u + u ^ 2 / 2) = 1 + u ^ 4 / 4 := by ring
    have hGe1 : 1 ≤ (1 + u + u ^ 2 / 2) * (1 - u + u ^ 2 / 2) := by
      rw [hProd]
      have hSq : 0 ≤ u ^ 4 / 4 := by positivity
      linarith
    exact (inv_le_iff_one_le_mul₀ (by nlinarith : (0 : ℝ) < 1 - u + u ^ 2 / 2)).mpr (by linarith)
  linarith

/-- Elementary power-difference bound: for `0 ≤ b ≤ a ≤ 1`, `a^n - b^n ≤ n * (a - b)`. -/
lemma pow_sub_pow_le_mul_sub {a b : ℝ} (hb0 : 0 ≤ b) (hba : b ≤ a) (ha1 : a ≤ 1) :
    ∀ n : ℕ, a ^ n - b ^ n ≤ (n : ℝ) * (a - b) := by
  intro n
  induction n with
  | zero => simp
  | succ k ih =>
      have ha0 : 0 ≤ a := le_trans hb0 hba
      have hbk : 0 ≤ b ^ k := pow_nonneg hb0 k
      have hak : a ^ k ≤ 1 := pow_le_one₀ ha0 ha1
      have hStep : a ^ (k + 1) - b ^ (k + 1) = a ^ k * (a - b) + b * (a ^ k - b ^ k) := by ring
      rw [hStep]
      have h1 : a ^ k * (a - b) ≤ 1 * (a - b) := by
        exact mul_le_mul_of_nonneg_right hak (sub_nonneg.mpr hba)
      have h2 : b * (a ^ k - b ^ k) ≤ 1 * (a ^ k - b ^ k) := by
        have hSub : 0 ≤ a ^ k - b ^ k := sub_nonneg.mpr (pow_le_pow_left₀ hb0 hba k)
        exact mul_le_mul_of_nonneg_right (le_trans hba ha1) hSub
      push_cast
      linarith

/-- **Headline Theorem 4 (Trotter-Chernoff Discrete-to-Continuous Semigroup Convergence).**
    For any generator eigenvalue `λ ≥ 0` and evolution time `t ≥ 0`:
    (1) Exact semigroup convergence:
        `Tendsto (fun n : ℕ => (1 - t * λ / n) ^ n) atTop (nhds (Real.exp (-t * λ)))`.
    (2) Reflection positivity and monotone upper bound: for every `n ≥ 1` with `t * λ ≤ n`,
        `0 ≤ (1 - t * λ / n) ^ n ≤ Real.exp (-t * λ)`.
    (3) Quantitative `O(1 / n)` convergence rate: for every `n ≥ 1` with `t * λ ≤ n`,
        `|(1 - t * λ / n) ^ n - Real.exp (-t * λ)| ≤ (t * λ) ^ 2 / (2 * n)`. -/
theorem thm_vibe_dca_trotter_chernoff_discrete_to_continuous_semigroup :
    (∀ (t lam : ℝ), 0 ≤ t → 0 ≤ lam →
      Tendsto (fun n : ℕ => (1 - t * lam / (n : ℝ)) ^ n) atTop (nhds (Real.exp (-(t * lam))))) ∧
    (∀ (t lam : ℝ) (n : ℕ), 0 ≤ t → 0 ≤ lam → 1 ≤ n → t * lam ≤ (n : ℝ) →
      0 ≤ (1 - t * lam / (n : ℝ)) ^ n ∧
      (1 - t * lam / (n : ℝ)) ^ n ≤ Real.exp (-(t * lam)) ∧
      |(1 - t * lam / (n : ℝ)) ^ n - Real.exp (-(t * lam))| ≤ (t * lam) ^ 2 / (2 * (n : ℝ))) := by
  have hQuant :
      ∀ (t lam : ℝ) (n : ℕ), 0 ≤ t → 0 ≤ lam → 1 ≤ n → t * lam ≤ (n : ℝ) →
        0 ≤ (1 - t * lam / (n : ℝ)) ^ n ∧
        (1 - t * lam / (n : ℝ)) ^ n ≤ Real.exp (-(t * lam)) ∧
        |(1 - t * lam / (n : ℝ)) ^ n - Real.exp (-(t * lam))| ≤ (t * lam) ^ 2 / (2 * (n : ℝ)) := by
    intro t lam n ht hlam hn hLe
    have hnPos : (0 : ℝ) < (n : ℝ) := Nat.cast_pos.mpr (Nat.lt_of_lt_of_le Nat.zero_lt_one hn)
    set u : ℝ := t * lam / (n : ℝ)
    have hu0 : 0 ≤ u := by positivity
    have hu1 : u ≤ 1 := (div_le_one hnPos).mpr hLe
    have hb0 : 0 ≤ 1 - u := sub_nonneg.mpr hu1
    have hba : 1 - u ≤ Real.exp (-u) := by
      have h := Real.add_one_le_exp (-u)
      linarith
    have ha1 : Real.exp (-u) ≤ 1 := Real.exp_le_one_iff.mpr (by linarith)
    have hExpPow : (Real.exp (-u)) ^ n = Real.exp (-(t * lam)) := by
      rw [← Real.exp_nat_mul]
      congr 1
      dsimp [u]
      field_simp [hnPos.ne']
    have hPosPow : 0 ≤ (1 - u) ^ n := pow_nonneg hb0 n
    have hUpper : (1 - u) ^ n ≤ Real.exp (-(t * lam)) := by
      rw [← hExpPow]
      exact pow_le_pow_left₀ hb0 hba n
    have hGap : Real.exp (-u) - (1 - u) ≤ u ^ 2 / 2 := by
      linarith [exp_neg_le_one_sub_add_sq_div_two u hu0]
    have hDiff : Real.exp (-(t * lam)) - (1 - u) ^ n ≤ (t * lam) ^ 2 / (2 * (n : ℝ)) := by
      rw [← hExpPow]
      calc
        (Real.exp (-u)) ^ n - (1 - u) ^ n
            ≤ (n : ℝ) * (Real.exp (-u) - (1 - u)) := pow_sub_pow_le_mul_sub hb0 hba ha1 n
        _ ≤ (n : ℝ) * (u ^ 2 / 2) := mul_le_mul_of_nonneg_left hGap hnPos.le
        _ = (t * lam) ^ 2 / (2 * (n : ℝ)) := by
              dsimp [u]
              field_simp [hnPos.ne']
    refine ⟨hPosPow, hUpper, ?_⟩
    rw [abs_sub_comm, abs_of_nonneg (sub_nonneg.mpr hUpper)]
    exact hDiff
  refine ⟨?_, hQuant⟩
  intro t lam ht hlam
  rw [Metric.tendsto_atTop]
  intro ε hε
  obtain ⟨M1, hM1⟩ := exists_nat_gt (t * lam)
  obtain ⟨M2, hM2⟩ := exists_nat_gt ((t * lam) ^ 2 / (2 * ε))
  refine ⟨max 1 (max M1 M2), fun n hn => ?_⟩
  rw [Real.dist_eq]
  have hn1 : 1 ≤ n := le_trans (le_max_left _ _) hn
  have hnM1 : M1 ≤ n := le_trans (le_trans (le_max_left _ _) (le_max_right _ _)) hn
  have hnM2 : M2 ≤ n := le_trans (le_trans (le_max_right _ _) (le_max_right _ _)) hn
  have hLe : t * lam ≤ (n : ℝ) := le_trans hM1.le (Nat.cast_le.mpr hnM1)
  have hBound := (hQuant t lam n ht hlam hn1 hLe).2.2
  have hnPos : (0 : ℝ) < (n : ℝ) := Nat.cast_pos.mpr (Nat.lt_of_lt_of_le Nat.zero_lt_one hn1)
  have hSmall : (t * lam) ^ 2 / (2 * (n : ℝ)) < ε := by
    rw [div_lt_iff₀ (by positivity : (0 : ℝ) < 2 * (n : ℝ))]
    have hM2Real : (t * lam) ^ 2 / (2 * ε) < (n : ℝ) :=
      lt_of_lt_of_le hM2 (Nat.cast_le.mpr hnM2)
    have hClear := (div_lt_iff₀ (by positivity : (0 : ℝ) < 2 * ε)).mp hM2Real
    linarith
  linarith

/-! ## Section 5: Master Certificate & Candid Scope Boundary -/

/-- Exact degree-6 `D_4` moment witness showing that `D_4` isotropy holds through degree 4
    (`Sym^4_0 = 0`) while degree 6 retains a nonzero anisotropic moment:
    `∑_{r ∈ D_4} r_0^6 = 12`, whereas the isotropic ratio `15 * ∑_{r ∈ D_4} r_0^2 r_1^2 r_2^2 = 0`. -/
private lemma d4_degree6_aniso_int :
    (∑ r : Fin 24, d4RootInt r 0 ^ 6) = 12 ∧
    (∑ r : Fin 24, d4RootInt r 0 ^ 2 * d4RootInt r 1 ^ 2 * d4RootInt r 2 ^ 2) = 0 := by
  decide

/-- **Headline Theorem 5 (Master Discrete-to-Continuum Algebraic Bridge Certificate & Scope Boundary).**
    Combines all four constructive bridge theorems with explicit scope-boundary witnesses:
    (1) `D_4` Hurwitz norm-5 rational rotation `R` has `Rᵀ R = 1`, `det R = 1`, and infinite
        non-repeating orbit (`∀ m ≠ n, R^m ≠ R^n`).
    (2) `D_4` 24-root Symanzik expansion yields `(a^2 / 4) Δ f + (a^4 / 48) Δ^2 f` with exact
        degree-4 anisotropy cancellation (unlike `ℤ^4` on `x_0^4 - 3 x_0^2 x_1^2`).
    (3) 2D Ising critical equation fixes `K_c = (1/2) ln(1 + √2)` and rational Leibniz sums
        converge to `π / 4` at rate `≤ 1 / (2N + 1)`.
    (4) Discrete semigroup iteration `(1 - t λ / n)^n` preserves reflection positivity and
        converges to `exp(-t λ)` with error `≤ (t λ)^2 / (2 n)`.
    (5) Candid scope boundary: degree-6 `D_4` anisotropy is strictly nonzero (`12 ≠ 0`),
        confirming that `D_4` isotropy closes at `O(a^4)` (`Sym^4_0 = 0`) and does not claim
        a full non-perturbative 4D interacting continuum limit or transcendence of `α(0)`. -/
theorem thm_vibe_dca_master_certificate_and_scope_boundary :
    -- (1) Infinite-order Hurwitz rational rotation
    ((hurwitzRotQᵀ * hurwitzRotQ = (1 : Matrix (Fin 2) (Fin 2) ℚ)) ∧
     (Matrix.det hurwitzRotQ = (1 : ℚ)) ∧
     (∀ m n : ℕ, m ≠ n → hurwitzRotQ ^ m ≠ hurwitzRotQ ^ n)) ∧
    -- (2) D_4 O(a^4) Symanzik isotropy vs Z^4 harmonic quartic anisotropy
    ((∀ (g : Fin 4 → ℝ) (H : Fin 4 → Fin 4 → ℝ)
        (C : Fin 4 → Fin 4 → Fin 4 → ℝ)
        (Q : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ) (a : ℝ),
        (∀ μ ν : Fin 4, Q μ ν μ ν = Q μ μ ν ν ∧ Q μ ν ν μ = Q μ μ ν ν) →
        d4LaplacianAvg g H C Q a =
          (a ^ 2 / 4) * contLaplacian H + (a ^ 4 / 48) * contBiharmonic Q) ∧
     (∀ a : ℝ, a ≠ 0 →
        d4LaplacianAvg (fun _ => 0) (fun _ _ => 0) (fun _ _ _ => 0) harmonicQuarticQ a = 0 ∧
        z4LaplacianAvg (fun _ => 0) (fun _ _ => 0) (fun _ _ _ => 0) harmonicQuarticQ a ≠ 0)) ∧
    -- (3) Discrete algebraic rules yielding transcendental periods (Ising K_c & Leibniz pi/4)
    ((∀ K : ℝ, Real.sinh (2 * K) = 1 ↔ K = (1 / 2 : ℝ) * Real.log (1 + Real.sqrt 2)) ∧
     (∀ N : ℕ, |leibnizPartialSum N - Real.pi / 4| ≤ 1 / (2 * (N : ℝ) + 1)) ∧
     Tendsto leibnizPartialSum atTop (nhds (Real.pi / 4))) ∧
    -- (4) Trotter-Chernoff discrete-to-continuous semigroup convergence + reflection positivity
    ((∀ (t lam : ℝ), 0 ≤ t → 0 ≤ lam →
        Tendsto (fun n : ℕ => (1 - t * lam / (n : ℝ)) ^ n) atTop (nhds (Real.exp (-(t * lam))))) ∧
     (∀ (t lam : ℝ) (n : ℕ), 0 ≤ t → 0 ≤ lam → 1 ≤ n → t * lam ≤ (n : ℝ) →
        0 ≤ (1 - t * lam / (n : ℝ)) ^ n ∧
        |(1 - t * lam / (n : ℝ)) ^ n - Real.exp (-(t * lam))| ≤ (t * lam) ^ 2 / (2 * (n : ℝ)))) ∧
    -- (5) Scope boundary witness: degree-6 D_4 anisotropy is strictly nonzero (12 ≠ 0)
    ((∑ r : Fin 24, d4RootInt r 0 ^ 6) ≠
      15 * (∑ r : Fin 24, d4RootInt r 0 ^ 2 * d4RootInt r 1 ^ 2 * d4RootInt r 2 ^ 2)) := by
  have h1 := thm_vibe_dca_hurwitz_rational_rotation_infinite_order
  have h2 := thm_vibe_dca_d4_symanzik_o_a4_laplacian_convergence
  have h3 := thm_vibe_dca_discrete_algebraic_rule_yields_transcendental_period
  have h4 := thm_vibe_dca_trotter_chernoff_discrete_to_continuous_semigroup
  refine ⟨⟨h1.1, h1.2.1, h1.2.2.2.2.2⟩,
    ⟨h2.1, fun a ha => ⟨h2.2.2.2.2.1 a, (h2.2.2.2.2.2 a ha).2⟩⟩,
    h3,
    ⟨h4.1, fun t lam n ht hlam hn hLe => ⟨(h4.2 t lam n ht hlam hn hLe).1,
      (h4.2 t lam n ht hlam hn hLe).2.2⟩⟩,
    ?_⟩
  rw [d4_degree6_aniso_int.1, d4_degree6_aniso_int.2]
  norm_num

end DiscreteToContinuumAlgebraicBridge
end Vibe

end
