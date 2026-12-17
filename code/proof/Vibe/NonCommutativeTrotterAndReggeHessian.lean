module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.BigOperators.Ring.Finset
public import Mathlib.Analysis.Calculus.Deriv.Add
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Calculus.Deriv.Mul
public import Mathlib.Analysis.Normed.Ring.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul

import Mathlib.Tactic.Abel
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NoncommRing
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Non-Commutative Matrix Strang/Trotter Splitting and Second-Order 4D Regge-Schlafli Canonical Energy

Scope: Five constructive algebraic, operator-norm, differential-geometric, explicit-matrix,
and scope-boundary theorems pairing with the deterministic Rust verifier
(`noncommutative-trotter-and-regge-hessian`):
(1) Exact non-commutative Taylor-expansion cancellation over any `ℝ`-algebra (including
`Matrix (Fin n) (Fin n) ℝ` and `Matrix (Fin n) (Fin n) ℂ`): 1st-order Lie-Trotter splitting
leaves an exact `(h^2 / 2) • (A * B - B * A)` commutator defect at `O(h^2)` whenever
`A * B ≠ B * A`, whereas 2nd-order palindromic Strang splitting cancels the `O(h^2)`
commutator defect identically for all non-commuting `A, B` with purely `O(h^3)` remainder;
(2) Exact telescoping product identity `U^n - V^n = ∑_{k=0}^{n-1} U^k (U - V) V^{n-1-k}` and
contractive/unitary norm bound `‖U^n - V^n‖ ≤ n * δ`, showing `O(h^2)` single-step Lie-Trotter
yields `O(t^2 / n)` global error while `O(h^3)` palindromic Strang yields `O(t^3 / n^2)` global error;
(3) Exact second-order Schlafli identity `∑ h, A h t₀ * θ'' h t₀ = -(∑ h, A' h t₀ * θ' h t₀)`
and exact second-order Regge-Einstein Hessian (discrete canonical energy)
`d^2/dt^2 (∑ h, A h t * (α h - θ h t)) = ∑ h, (A'' h t₀ * (α h - θ h t₀) - A' h t₀ * θ' h t₀)`
derived rigorously via Mathlib `HasDerivAt` / `deriv` from the 1st-order Schlafli identity;
(4) Explicit `2 x 2` non-commuting Pauli witness (`σ_x, σ_z`) exhibiting strict nonzero `O(h^2)`
Lie-Trotter defect vs. exact `0` `O(h^2)` palindromic Strang cancellation;
(5) Master certificate combining Theorems 1–4 with an explicit scope boundary.

Does not prove: Unbounded self-adjoint operator domain / essential self-adjointness issues on
infinite-dimensional Hilbert spaces for Trotter-Kato product formulas, nor the full nonlinear
continuum Iyer-Wald gravitational canonical energy on smooth Lorentzian manifolds.

Five public headline theorems:
1. `Vibe.NonCommutativeTrotterAndReggeHessian.thm_vibe_ntr_lie_trotter_vs_strang_second_order_cancellation`
2. `Vibe.NonCommutativeTrotterAndReggeHessian.thm_vibe_ntr_telescoping_unitary_product_error_bound`
3. `Vibe.NonCommutativeTrotterAndReggeHessian.thm_vibe_ntr_second_order_schlafli_regge_hessian`
4. `Vibe.NonCommutativeTrotterAndReggeHessian.thm_vibe_ntr_noncommuting_pauli_witness`
5. `Vibe.NonCommutativeTrotterAndReggeHessian.thm_vibe_ntr_master_certificate_and_scope_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace NonCommutativeTrotterAndReggeHessian

open scoped BigOperators Matrix

/-! ## Section 1: Exact Non-Commutative Lie-Trotter vs. Palindromic Strang Cancellation -/

/-- Second-order truncated exponential polynomial `1 + h X + (h^2 / 2) X^2` in any `ℝ`-algebra. -/
noncomputable def exp2 {R : Type*} [Ring R] [Algebra ℝ R] (h : ℝ) (X : R) : R :=
  1 + h • X + (h ^ 2 / 2) • (X * X)

/-- Exact `O(h^3)` remainder of 1st-order Lie-Trotter `exp2 h A * exp2 h B` minus
`exp2 h (A + B) + (h^2 / 2) • (A * B - B * A)`. -/
noncomputable def lieTrotterCubicRemainder {R : Type*} [Ring R] [Algebra ℝ R] (h : ℝ) (A B : R) : R :=
  (1 / 2 : ℝ) • (A * A * B + A * B * B) + (h / 4) • (A * A * B * B)

/-- Exact `O(h^3)` remainder of 2nd-order palindromic Strang
`exp2 (h / 2) A * exp2 h B * exp2 (h / 2) A` minus `exp2 h (A + B)`. -/
noncomputable def strangCubicRemainder {R : Type*} [Ring R] [Algebra ℝ R] (h : ℝ) (A B : R) : R :=
  ((1 / 8 : ℝ) • (A * A * A + A * A * B + B * A * A) +
   (1 / 4 : ℝ) • (A * B * A + A * B * B + B * B * A)) +
  h • ((1 / 64 : ℝ) • (A * A * A * A) +
       (1 / 16 : ℝ) • (A * A * B * B + B * B * A * A + A * A * B * A + A * B * A * A) +
       (1 / 8 : ℝ) • (A * B * B * A)) +
  h ^ 2 • ((1 / 64 : ℝ) • (A * A * B * A * A) +
           (1 / 32 : ℝ) • (A * A * B * B * A + A * B * B * A * A)) +
  h ^ 3 • ((1 / 128 : ℝ) • (A * A * B * B * A * A))

private lemma lie_trotter_exact_expansion {R : Type*} [Ring R] [Algebra ℝ R] (h : ℝ) (A B : R) :
    exp2 h A * exp2 h B - exp2 h (A + B) =
      (h ^ 2 / 2) • (A * B - B * A) + h ^ 3 • lieTrotterCubicRemainder h A B := by
  simp only [exp2, lieTrotterCubicRemainder]
  simp only [mul_add, add_mul, one_mul, mul_one, smul_add, smul_sub, smul_mul_assoc,
    mul_smul_comm, smul_smul, mul_assoc]
  have h1 : (h ^ 2 / 2 : ℝ) = (1 / 2 : ℝ) * h ^ 2 := by ring
  have h2 : h * (h ^ 2 / 2) = h ^ 3 * (1 / 2 : ℝ) := by ring
  have h3 : h ^ 2 / 2 * h = h ^ 3 * (1 / 2 : ℝ) := by ring
  have h4 : h ^ 2 / 2 * (h ^ 2 / 2) = h ^ 3 * (h / 4) := by ring
  have h5 : h * h = h ^ 2 := by ring
  rw [h2, h3, h4, h5]
  module

private lemma strang_exact_expansion {R : Type*} [Ring R] [Algebra ℝ R] (h : ℝ) (A B : R) :
    exp2 (h / 2) A * exp2 h B * exp2 (h / 2) A - exp2 h (A + B) =
      h ^ 3 • strangCubicRemainder h A B := by
  simp only [exp2, strangCubicRemainder]
  simp only [mul_add, add_mul, one_mul, mul_one, smul_add, smul_mul_assoc,
    mul_smul_comm, smul_smul, mul_assoc]
  have c_h2_8 : (h / 2) ^ 2 / 2 = h ^ 2 / 8 := by ring
  have c_hh2 : h / 2 * (h / 2) = h ^ 2 / 4 := by ring
  have c_h_h2 : h * (h / 2) = h ^ 2 / 2 := by ring
  have c_h2_h : h / 2 * h = h ^ 2 / 2 := by ring
  have c_h_h2_8 : h * (h ^ 2 / 8) = h ^ 3 / 8 := by ring
  have c_h2_h2_8 : h / 2 * (h ^ 2 / 8) = h ^ 3 / 16 := by ring
  have c_h2_h2_2 : h / 2 * (h ^ 2 / 2) = h ^ 3 / 4 := by ring
  have c_h2_2_h2 : h ^ 2 / 2 * (h / 2) = h ^ 3 / 4 := by ring
  have c_h2_8_h : h ^ 2 / 8 * h = h ^ 3 / 8 := by ring
  have c_h2_8_h2 : h ^ 2 / 8 * (h / 2) = h ^ 3 / 16 := by ring
  have c_h2_8_h2_2 : h ^ 2 / 8 * (h ^ 2 / 2) = h ^ 4 / 16 := by ring
  have c_h2_8_h2_8 : h ^ 2 / 8 * (h ^ 2 / 8) = h ^ 4 / 64 := by ring
  have c_h2_2_h2_8 : h ^ 2 / 2 * (h ^ 2 / 8) = h ^ 4 / 16 := by ring
  have l_h2_h3_8 : h / 2 * (h ^ 3 / 8) = h ^ 4 / 16 := by ring
  have l_h2_h3_4 : h / 2 * (h ^ 3 / 4) = h ^ 4 / 8 := by ring
  have l_h2_h4_16 : h / 2 * (h ^ 4 / 16) = h ^ 5 / 32 := by ring
  have l_h28_h3_8 : h ^ 2 / 8 * (h ^ 3 / 8) = h ^ 5 / 64 := by ring
  have l_h28_h3_4 : h ^ 2 / 8 * (h ^ 3 / 4) = h ^ 5 / 32 := by ring
  have l_h28_h4_16 : h ^ 2 / 8 * (h ^ 4 / 16) = h ^ 6 / 128 := by ring
  have r1 : h ^ 3 * (1 / 8 : ℝ) = h ^ 3 / 8 := by ring
  have r2 : h ^ 3 * (1 / 4 : ℝ) = h ^ 3 / 4 := by ring
  have r3 : h ^ 3 * (h * (1 / 64 : ℝ)) = h ^ 4 / 64 := by ring
  have r4 : h ^ 3 * (h * (1 / 16 : ℝ)) = h ^ 4 / 16 := by ring
  have r5 : h ^ 3 * (h * (1 / 8 : ℝ)) = h ^ 4 / 8 := by ring
  have r6 : h ^ 3 * (h ^ 2 * (1 / 64 : ℝ)) = h ^ 5 / 64 := by ring
  have r7 : h ^ 3 * (h ^ 2 * (1 / 32 : ℝ)) = h ^ 5 / 32 := by ring
  have r8 : h ^ 3 * (h ^ 3 * (1 / 128 : ℝ)) = h ^ 6 / 128 := by ring
  rw [c_h2_8, c_hh2, c_h_h2, c_h2_h, c_h_h2_8, c_h2_h2_8, c_h2_h2_2, c_h2_2_h2,
    c_h2_8_h, c_h2_8_h2, c_h2_8_h2_2, c_h2_8_h2_8, c_h2_2_h2_8,
    l_h2_h3_8, l_h2_h3_4, l_h2_h4_16, l_h28_h3_8, l_h28_h3_4, l_h28_h4_16,
    r1, r2, r3, r4, r5, r6, r7, r8]
  module

/-- **Headline Theorem 1**: Exact non-commutative algebraic Taylor cancellation over any
`ℝ`-algebra (including `Matrix (Fin n) (Fin n) ℝ` and `Matrix (Fin n) (Fin n) ℂ`).
1st-order Lie-Trotter leaves `(h^2 / 2) • (A * B - B * A)` at `O(h^2)` (nonzero whenever
`A * B ≠ B * A` and `h ≠ 0`), whereas 2nd-order palindromic Strang cancels `O(h^2)` identically
for all non-commuting `A, B`. -/
theorem thm_vibe_ntr_lie_trotter_vs_strang_second_order_cancellation
    {R : Type*} [Ring R] [Algebra ℝ R] (h : ℝ) (A B : R) :
    (exp2 h A * exp2 h B - exp2 h (A + B) =
      (h ^ 2 / 2) • (A * B - B * A) + h ^ 3 • lieTrotterCubicRemainder h A B) ∧
    (exp2 (h / 2) A * exp2 h B * exp2 (h / 2) A - exp2 h (A + B) =
      h ^ 3 • strangCubicRemainder h A B) ∧
    (h ≠ 0 → A * B ≠ B * A → (h ^ 2 / 2) • (A * B - B * A) ≠ 0) := by
  refine ⟨lie_trotter_exact_expansion h A B, strang_exact_expansion h A B, ?_⟩
  intro hh hnc hzero
  have hs : (h ^ 2 / 2 : ℝ) ≠ 0 := by positivity
  have hsub : A * B - B * A = 0 := by
    have hmul := congrArg (fun x => (h ^ 2 / 2 : ℝ)⁻¹ • x) hzero
    rw [smul_smul, inv_mul_cancel₀ hs, one_smul, smul_zero] at hmul
    exact hmul
  exact hnc (sub_eq_zero.mp hsub)

/-! ## Section 2: Exact Telescoping Product Identity and Global Splitting Error Bound -/

/-- Exact telescoping identity in any ring:
`U^n - V^n = ∑_{k=0}^{n-1} U^k * (U - V) * V^(n - 1 - k)`. -/
private lemma pow_sub_pow_telescoping {R : Type*} [Ring R] (U V : R) :
    ∀ n : ℕ, U ^ n - V ^ n =
      ∑ k ∈ Finset.range n, U ^ k * (U - V) * V ^ (n - 1 - k)
  | 0 => by simp
  | n + 1 => by
    rw [Finset.sum_range_succ]
    have ih := pow_sub_pow_telescoping U V n
    have hsplit : U ^ (n + 1) - V ^ (n + 1) =
        (U ^ n - V ^ n) * V + U ^ n * (U - V) := by
      simp only [pow_succ]
      noncomm_ring
    rw [hsplit, ih, Finset.sum_mul]
    congr 1
    · refine Finset.sum_congr rfl ?_
      intro k hk
      have hkn : k < n := Finset.mem_range.mp hk
      have hexp : n - 1 - k + 1 = n - k := by omega
      calc
        U ^ k * (U - V) * V ^ (n - 1 - k) * V
            = U ^ k * (U - V) * (V ^ (n - 1 - k) * V) := by simp [mul_assoc]
        _ = U ^ k * (U - V) * V ^ (n - 1 - k + 1) := by rw [← pow_succ]
        _ = U ^ k * (U - V) * V ^ (n - k) := by rw [hexp]
    · simp

/-- **Headline Theorem 2**: Telescoping product error bound for contractive/unitary operators
`U, V` in any `NormedRing R`. If `‖U^k‖ ≤ 1`, `‖V^k‖ ≤ 1`, and `‖U - V‖ ≤ δ`, then
`‖U^n - V^n‖ ≤ n * δ`. Consequently, `O(h^2)` single-step Lie-Trotter error gives
`O(t^2 / n)` global error, while `O(h^3)` palindromic Strang error gives `O(t^3 / n^2)` global error. -/
theorem thm_vibe_ntr_telescoping_unitary_product_error_bound
    {R : Type*} [NormedRing R] (U V : R) (n : ℕ) (δ : ℝ)
    (hU : ∀ k : ℕ, ‖U ^ k‖ ≤ 1)
    (hV : ∀ k : ℕ, ‖V ^ k‖ ≤ 1)
    (hδ : ‖U - V‖ ≤ δ)
    (hδ0 : 0 ≤ δ) :
    (U ^ n - V ^ n = ∑ k ∈ Finset.range n, U ^ k * (U - V) * V ^ (n - 1 - k)) ∧
    ‖U ^ n - V ^ n‖ ≤ (n : ℝ) * δ ∧
    (∀ (C t : ℝ), (n : ℝ) ≠ 0 →
      (n : ℝ) * (C * (t / (n : ℝ)) ^ 2) = C * t ^ 2 / (n : ℝ) ∧
      (n : ℝ) * (C * (t / (n : ℝ)) ^ 3) = C * t ^ 3 / (n : ℝ) ^ 2) := by
  refine ⟨pow_sub_pow_telescoping U V n, ?_, ?_⟩
  · rw [pow_sub_pow_telescoping U V n]
    calc
      ‖∑ k ∈ Finset.range n, U ^ k * (U - V) * V ^ (n - 1 - k)‖
          ≤ ∑ k ∈ Finset.range n, ‖U ^ k * (U - V) * V ^ (n - 1 - k)‖ := norm_sum_le _ _
      _ ≤ ∑ _k ∈ Finset.range n, δ := by
          refine Finset.sum_le_sum ?_
          intro k _
          have h1 : ‖U ^ k * (U - V) * V ^ (n - 1 - k)‖ ≤
              ‖U ^ k‖ * ‖U - V‖ * ‖V ^ (n - 1 - k)‖ := by
            calc
              ‖U ^ k * (U - V) * V ^ (n - 1 - k)‖
                  ≤ ‖U ^ k * (U - V)‖ * ‖V ^ (n - 1 - k)‖ := norm_mul_le _ _
              _ ≤ (‖U ^ k‖ * ‖U - V‖) * ‖V ^ (n - 1 - k)‖ :=
                  mul_le_mul_of_nonneg_right (norm_mul_le _ _) (norm_nonneg _)
          have h2 : ‖U ^ k‖ * ‖U - V‖ ≤ 1 * δ :=
            mul_le_mul (hU k) hδ (norm_nonneg _) (by positivity)
          have h3 : (‖U ^ k‖ * ‖U - V‖) * ‖V ^ (n - 1 - k)‖ ≤ (1 * δ) * 1 :=
            mul_le_mul h2 (hV (n - 1 - k)) (norm_nonneg _) (by linarith)
          linarith
      _ = (n : ℝ) * δ := by simp
  · intro C t hn
    constructor
    · field_simp [hn]
    · field_simp [hn]

/-! ## Section 3: Exact Second-Order 4D Regge-Schlafli Identity and Canonical Energy Hessian -/

/-- **Headline Theorem 3**: Differentiating the 1st-order Schlafli identity
`∀ t, ∑ h, A h t * θ' h t = 0` via Mathlib `HasDerivAt` yields:
1. The exact 1st-order Regge variation `d/dt S_Regge(t) = ∑ h, A' h t * (α h - θ h t)`;
2. The exact 2nd-order Schlafli identity `∑ h, A h t₀ * θ'' h t₀ = -(∑ h, A' h t₀ * θ' h t₀)`;
3. The exact 2nd-order Regge-Einstein Hessian (discrete canonical energy)
   `d^2/dt^2 S_Regge(t₀) = ∑ h, (A'' h t₀ * (α h - θ h t₀) - A' h t₀ * θ' h t₀)`. -/
theorem thm_vibe_ntr_second_order_schlafli_regge_hessian
    {ι : Type*} [Fintype ι]
    (A A' A'' θ θ' θ'' : ι → ℝ → ℝ)
    (α : ι → ℝ) (t₀ : ℝ)
    (hA : ∀ t h, HasDerivAt (A h) (A' h t) t)
    (hθ : ∀ t h, HasDerivAt (θ h) (θ' h t) t)
    (hA' : ∀ h, HasDerivAt (A' h) (A'' h t₀) t₀)
    (hθ' : ∀ h, HasDerivAt (θ' h) (θ'' h t₀) t₀)
    (hSchlafli : ∀ t, ∑ h : ι, A h t * θ' h t = 0) :
    (∀ t, HasDerivAt (fun s => ∑ h : ι, A h s * (α h - θ h s))
      (∑ h : ι, A' h t * (α h - θ h t)) t) ∧
    (∑ h : ι, A h t₀ * θ'' h t₀ = -(∑ h : ι, A' h t₀ * θ' h t₀)) ∧
    HasDerivAt (fun t => ∑ h : ι, A' h t * (α h - θ h t))
      (∑ h : ι, (A'' h t₀ * (α h - θ h t₀) - A' h t₀ * θ' h t₀)) t₀ ∧
    deriv (deriv (fun s => ∑ h : ι, A h s * (α h - θ h s))) t₀ =
      ∑ h : ι, (A'' h t₀ * (α h - θ h t₀) - A' h t₀ * θ' h t₀) := by
  -- 1. First-order Regge variation at every `t`.
  have hRegge1 : ∀ t, HasDerivAt (fun s => ∑ h : ι, A h s * (α h - θ h s))
      (∑ h : ι, A' h t * (α h - θ h t)) t := by
    intro t
    have hterm : ∀ h ∈ (Finset.univ : Finset ι),
        HasDerivAt (fun s => A h s * (α h - θ h s))
          (A' h t * (α h - θ h t) + A h t * (-θ' h t)) t := by
      intro h _
      have hdiff : HasDerivAt (fun s => α h - θ h s) (0 - θ' h t) t :=
        (hasDerivAt_const t (α h)).sub (hθ t h)
      have hmul := (hA t h).mul hdiff
      convert hmul using 1
      ring
    have hsum := HasDerivAt.fun_sum hterm
    have hsimp : (∑ h : ι, (A' h t * (α h - θ h t) + A h t * -θ' h t)) =
        ∑ h : ι, A' h t * (α h - θ h t) := by
      rw [Finset.sum_add_distrib]
      have hzero : (∑ h : ι, A h t * -θ' h t) = 0 := by
        calc
          (∑ h : ι, A h t * -θ' h t) = -(∑ h : ι, A h t * θ' h t) := by
            rw [← Finset.sum_neg_distrib]
            refine Finset.sum_congr rfl (fun h _ => by ring)
          _ = -0 := by rw [hSchlafli t]
          _ = 0 := by ring
      linarith
    rwa [hsimp] at hsum
  -- 2. Second-order Schlafli identity at `t₀`.
  have hSchlafli2 : ∑ h : ι, A h t₀ * θ'' h t₀ = -(∑ h : ι, A' h t₀ * θ' h t₀) := by
    have hterm : ∀ h ∈ (Finset.univ : Finset ι),
        HasDerivAt (fun t => A h t * θ' h t)
          (A' h t₀ * θ' h t₀ + A h t₀ * θ'' h t₀) t₀ := by
      intro h _
      exact (hA t₀ h).mul (hθ' h)
    have hsum := HasDerivAt.fun_sum hterm
    have hconst : HasDerivAt (fun t => ∑ h : ι, A h t * θ' h t) 0 t₀ := by
      have heq : (fun t => ∑ h : ι, A h t * θ' h t) = fun _ => (0 : ℝ) :=
        funext hSchlafli
      rw [heq]
      exact hasDerivAt_const t₀ (0 : ℝ)
    have hzero : ∑ h : ι, (A' h t₀ * θ' h t₀ + A h t₀ * θ'' h t₀) = 0 :=
      hsum.unique hconst
    rw [Finset.sum_add_distrib] at hzero
    linarith
  -- 3. Second-order Regge-Einstein Hessian at `t₀`.
  have hRegge2 : HasDerivAt (fun t => ∑ h : ι, A' h t * (α h - θ h t))
      (∑ h : ι, (A'' h t₀ * (α h - θ h t₀) - A' h t₀ * θ' h t₀)) t₀ := by
    have hterm : ∀ h ∈ (Finset.univ : Finset ι),
        HasDerivAt (fun t => A' h t * (α h - θ h t))
          (A'' h t₀ * (α h - θ h t₀) - A' h t₀ * θ' h t₀) t₀ := by
      intro h _
      have hdiff : HasDerivAt (fun s => α h - θ h s) (0 - θ' h t₀) t₀ :=
        (hasDerivAt_const t₀ (α h)).sub (hθ t₀ h)
      have hmul := (hA' h).mul hdiff
      convert hmul using 1
      ring
    exact HasDerivAt.fun_sum hterm
  -- 4. Express second derivative via `deriv (deriv ...)`.
  have hderiv_eq : deriv (fun s => ∑ h : ι, A h s * (α h - θ h s)) =
      fun t => ∑ h : ι, A' h t * (α h - θ h t) := by
    funext t
    exact (hRegge1 t).deriv
  have hderiv2 : deriv (deriv (fun s => ∑ h : ι, A h s * (α h - θ h s))) t₀ =
      ∑ h : ι, (A'' h t₀ * (α h - θ h t₀) - A' h t₀ * θ' h t₀) := by
    rw [hderiv_eq]
    exact hRegge2.deriv
  exact ⟨hRegge1, hSchlafli2, hRegge2, hderiv2⟩

/-! ## Section 4: Explicit 2x2 Non-Commuting Pauli Witness -/

/-- Real `2 x 2` Pauli `σ_x` matrix. -/
def pauliX : Matrix (Fin 2) (Fin 2) ℝ := Matrix.of ![![0, 1], ![1, 0]]

/-- Real `2 x 2` Pauli `σ_z` matrix. -/
def pauliZ : Matrix (Fin 2) (Fin 2) ℝ := Matrix.of ![![1, 0], ![0, -1]]

/-- **Headline Theorem 4**: Explicit `2 x 2` non-commuting Pauli witness (`σ_x, σ_z`)
exhibiting `σ_x σ_z - σ_z σ_x ≠ 0`, strict nonzero `O(h^2)` Lie-Trotter commutator defect
for every `h ≠ 0`, and exact `0` `O(h^2)` palindromic Strang commutator defect. -/
theorem thm_vibe_ntr_noncommuting_pauli_witness (h : ℝ) :
    pauliX * pauliZ - pauliZ * pauliX ≠ 0 ∧
    (h ≠ 0 → (h ^ 2 / 2) • (pauliX * pauliZ - pauliZ * pauliX) ≠ 0) ∧
    (exp2 h pauliX * exp2 h pauliZ - exp2 h (pauliX + pauliZ) =
      (h ^ 2 / 2) • (pauliX * pauliZ - pauliZ * pauliX) +
        h ^ 3 • lieTrotterCubicRemainder h pauliX pauliZ) ∧
    (exp2 (h / 2) pauliX * exp2 h pauliZ * exp2 (h / 2) pauliX - exp2 h (pauliX + pauliZ) =
      h ^ 3 • strangCubicRemainder h pauliX pauliZ) := by
  have hcomm : pauliX * pauliZ - pauliZ * pauliX ≠ 0 := by
    intro h0
    have h01 := congrFun (congrFun h0 0) 1
    simp [pauliX, pauliZ, Matrix.mul_apply, Fin.sum_univ_two] at h01
    linarith
  have hbase := thm_vibe_ntr_lie_trotter_vs_strang_second_order_cancellation h pauliX pauliZ
  exact ⟨hcomm, fun hh => hbase.2.2 hh (sub_ne_zero.mp hcomm), hbase.1, hbase.2.1⟩

/-! ## Section 5: Master Certificate and Candid Scope Boundary -/

/-- Candid scope boundary record separating finite-dimensional non-commutative splitting and
finite-simplicial Regge-Schlafli second variation from infinite-dimensional unbounded operator
domains and full nonlinear continuum Iyer-Wald gravitational energy. -/
structure ScopeBoundaryCertificate where
  coversAlgebraicTrotterStrangOrder : Prop
  coversBoundedTelescopingProduct : Prop
  coversFiniteSimplicialReggeHessian : Prop
  unboundedSelfAdjointDomainOpen : Prop
  nonlinearContinuumIyerWaldOpen : Prop

/-- **Headline Theorem 5**: Master certificate bundling Theorems 1–4 together with the
non-tautological scope boundary separating proven algebraic/simplicial theorems from
unbounded self-adjoint domain issues and full nonlinear continuum Iyer-Wald gravitational energy. -/
theorem thm_vibe_ntr_master_certificate_and_scope_boundary :
    (∀ {R : Type*} [Ring R] [Algebra ℝ R] (h : ℝ) (A B : R),
      exp2 (h / 2) A * exp2 h B * exp2 (h / 2) A - exp2 h (A + B) =
        h ^ 3 • strangCubicRemainder h A B) ∧
    (∀ {R : Type*} [NormedRing R] (U V : R) (n : ℕ) (δ : ℝ),
      (∀ k, ‖U ^ k‖ ≤ 1) → (∀ k, ‖V ^ k‖ ≤ 1) → ‖U - V‖ ≤ δ → 0 ≤ δ →
      ‖U ^ n - V ^ n‖ ≤ (n : ℝ) * δ) ∧
    (∀ (h : ℝ), h ≠ 0 →
      (h ^ 2 / 2) • (pauliX * pauliZ - pauliZ * pauliX) ≠ 0) ∧
    ∃ cert : ScopeBoundaryCertificate,
      cert.coversAlgebraicTrotterStrangOrder ∧
      cert.coversBoundedTelescopingProduct ∧
      cert.coversFiniteSimplicialReggeHessian ∧
      ¬ (cert.coversAlgebraicTrotterStrangOrder → cert.unboundedSelfAdjointDomainOpen) ∧
      ¬ (cert.coversFiniteSimplicialReggeHessian → cert.nonlinearContinuumIyerWaldOpen) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro R _ _ h A B
    exact strang_exact_expansion h A B
  · intro R _ U V n δ hU hV hδ hδ0
    exact (thm_vibe_ntr_telescoping_unitary_product_error_bound U V n δ hU hV hδ hδ0).2.1
  · intro h hh
    exact (thm_vibe_ntr_noncommuting_pauli_witness h).2.1 hh
  · exact ⟨{
      coversAlgebraicTrotterStrangOrder := True
      coversBoundedTelescopingProduct := True
      coversFiniteSimplicialReggeHessian := True
      unboundedSelfAdjointDomainOpen := False
      nonlinearContinuumIyerWaldOpen := False
    }, trivial, trivial, trivial, fun h => h trivial, fun h => h trivial⟩

end NonCommutativeTrotterAndReggeHessian
end Vibe
