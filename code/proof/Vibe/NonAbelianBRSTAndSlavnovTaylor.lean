module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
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
# Vibe Theory: Non-Abelian BRST Cohomology, Slavnov-Taylor Identities and Gribov Convexity

Scope: Exact arbitrary-dimension nilpotent exterior Grassmann algebra with graded Leibniz Berezin derivatives and top-form Berezin integration. Exact non-Abelian BRST differential nilpotency (`s² = 0`) and effective Lagrangian invariance (`s ℒ_eff = 0`) for arbitrary Lie algebras instantiated on `su(2)` and `su(3)` with wrong-factor and broken-Jacobi negative controls. Exact finite-dimensional Kugo-Ojima quartet BRST cohomology (`H⁰(Q_B) = ker Q_B / im Q_B`) with Krein norm positivity and Chevalley-Eilenberg Wess-Zumino consistency equivalence (`s ω = 0 ↔ δ_a A_b - δ_b A_a = f_{ab}^e A_e ↔ δ_α G(β) - δ_β G(α) = G([α, β])`). Exact tree-level non-Abelian Slavnov-Taylor 3-gluon vertex identity, electroweak `R_ξ` Goldstone Boson Equivalence residual scaling `O(M_W² / s)`, and convexity plus horizon crossing of the first Gribov region `Ω`.
Does not prove: Non-perturbative lattice BRST quantization bypassing the Neuberger `0/0` sign problem, continuum 4D Yang-Mills renormalization to all loop orders, or dynamical Gribov-Zwanziger gluon-propagator confinement in the infrared.

Lean `4.35.0` + Mathlib `v4.35.0` formalization accompanying the standalone deterministic
verification suite `test/verify/non-abelian-brst-and-slavnov-taylor.ts`.

Headline theorems:

1. `Vibe.NonAbelianBRSTAndSlavnovTaylor.thm_brst_exterior_grassmann_algebra_and_nilpotency`:
   Constructs the exact `2^n`-dimensional real exterior Grassmann algebra `Grassmann n` for every
   `n : ℕ` (cleanly separated from Clifford CAR operators), proving full associative unital algebra
   laws, exact anticommutativity `θ_i ∧ θ_j + θ_j ∧ θ_i = 0`, exact nilpotency `θ_i ∧ θ_i = 0`,
   exact graded Leibniz rule for the left Berezin derivative `∂/∂θ_i`, anticommutativity and
   nilpotency of Berezin derivatives, and `ℝ`-linearity, unit top-form normalization
   `∫ dθ_n ... dθ_1 (θ_1 ... θ_n) = 1`, and total-derivative vanishing `∫ ∂_i x = 0` of the
   Berezin integral.
2. `Vibe.NonAbelianBRSTAndSlavnovTaylor.thm_brst_nonabelian_nilpotency_and_effective_lagrangian`:
   For any Lie algebra with totally antisymmetric structure constants `f^{abc}` obeying the Jacobi
   identity (instantiated explicitly for `su(2)` `ε_{abc}` and `su(3)` Gell-Mann structure
   constants), proves exact Grassmann-valued BRST nilpotency `s² c = 0`, `s² A = 0`, full
   graded-Leibniz gauge-fixing nilpotency `s(s Ψ) = 0`, and exact effective Lagrangian invariance
   `s ℒ_eff = 0`, together with explicit negative controls showing that corrupting the ghost
   factor `1/2 → 1` breaks `s² A = 0` and breaking the Jacobi identity breaks `s² c = 0`.
3. `Vibe.NonAbelianBRSTAndSlavnovTaylor.thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency`:
   On the explicit `7`-dimensional gauge-ghost Fock space (vacuum + 2 physical transverse modes +
   4-state Kugo-Ojima quartet `(L, S, c, c̄)`) with indefinite Krein metric `η` (`η² = I`), proves
   `Q_B² = 0`, Krein-Hermiticity `Q_Bᵀ η = η Q_B`, exact homotopy decomposition
   `{Q_B, K} = P_quartet`, exact positivity `⟨v | η | v⟩ ≥ 0` on `ker Q_B` vanishing iff
   `v ∈ im Q_B`, norm invariance on `H⁰(Q_B) = ker Q_B / im Q_B`, negative-norm control on the
   unprojected timelike polarization, and exact three-way equivalence between BRST closure
   `s ω = 0`, bilinear Lie-bracket consistency `δ_α G(β) - δ_β G(α) = G([α, β])`, and component
   Wess-Zumino consistency `δ_a A_b - δ_b A_a = ∑ e, f_{ab}^e A_e`.
4. `Vibe.NonAbelianBRSTAndSlavnovTaylor.thm_brst_slavnov_taylor_and_goldstone_equivalence`:
   Proves the exact tree-level non-Abelian Slavnov-Taylor identity
   `k₁^μ (f^{abc} V_{μνρ}(k₁, k₂, k₃)) = f^{abc} (T_{νρ}(k₃) - T_{νρ}(k₂))` and transversality
   `k^ρ T_{νρ}(k) = 0`, proves the exact `R_ξ` longitudinal polarization decomposition
   `ε_L = k / M_W + v_rem` with `|v_rem| = M_W / (E + p) < M_W / E`, Ward-identity Goldstone
   equivalence bound `|ε_L · M - M_φ| ≤ (M_W / E)(|M₀| + |M₃|)`, and exact `O(M_W² / s)` Higgs +
   gauge cancellation in `W_L⁺ W_L⁻ → W_L⁺ W_L⁻`, and proves strict convexity of the first Gribov
   region `Ω = {A : div A = 0, M_FP(A) ≻ 0}` plus exact positive Gribov horizon crossing `α_*`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace NonAbelianBRSTAndSlavnovTaylor

open scoped Matrix

/-! ## Section 1: Arbitrary-Dimension Exterior Grassmann Algebra `Λ(ℝ^n)` and Berezin Calculus -/

/-- Inductive `2^n`-dimensional real exterior Grassmann algebra `Λ(ℝ^n)`:
    `base r` is a scalar in `Λ(ℝ^0) = ℝ`, and `step a b` represents `a + b ∧ θ_n` in
    `Λ(ℝ^{n+1}) = Λ(ℝ^n) ⊕ Λ(ℝ^n) ∧ θ_n`. -/
inductive Grassmann : ℕ → Type
  | base : ℝ → Grassmann 0
  | step {n : ℕ} : Grassmann n → Grassmann n → Grassmann (n + 1)

/-- Additive identity `0 ∈ Λ(ℝ^n)`. -/
def gZero : (n : ℕ) → Grassmann n
  | 0 => .base 0
  | n + 1 => .step (gZero n) (gZero n)

/-- Multiplicative identity `1 ∈ Λ(ℝ^n)`. -/
def gOne : (n : ℕ) → Grassmann n
  | 0 => .base 1
  | n + 1 => .step (gOne n) (gZero n)

/-- Addition in `Λ(ℝ^n)`. -/
def gAdd : {n : ℕ} → Grassmann n → Grassmann n → Grassmann n
  | 0, .base a, .base b => .base (a + b)
  | _ + 1, .step a1 b1, .step a2 b2 => .step (gAdd a1 a2) (gAdd b1 b2)

/-- Additive negation in `Λ(ℝ^n)`. -/
def gNeg : {n : ℕ} → Grassmann n → Grassmann n
  | 0, .base a => .base (-a)
  | _ + 1, .step a b => .step (gNeg a) (gNeg b)

/-- Subtraction in `Λ(ℝ^n)`. -/
def gSub {n : ℕ} (x y : Grassmann n) : Grassmann n :=
  gAdd x (gNeg y)

/-- Real scalar multiplication in `Λ(ℝ^n)`. -/
def gSmul : {n : ℕ} → ℝ → Grassmann n → Grassmann n
  | 0, r, .base a => .base (r * a)
  | _ + 1, r, .step a b => .step (gSmul r a) (gSmul r b)

/-- Grade-parity involution `α : Λ(ℝ^n) → Λ(ℝ^n)` sending homogeneous degree `k` to `(-1)^k`. -/
def gParity : {n : ℕ} → Grassmann n → Grassmann n
  | 0, .base a => .base a
  | _ + 1, .step a b => .step (gParity a) (gNeg (gParity b))

/-- Exterior wedge multiplication `(a + b ∧ θ_n) ∧ (c + d ∧ θ_n) = a ∧ c + (a ∧ d + b ∧ α(c)) ∧ θ_n`. -/
def gMul : {n : ℕ} → Grassmann n → Grassmann n → Grassmann n
  | 0, .base a, .base b => .base (a * b)
  | _ + 1, .step a b, .step c d => .step (gMul a c) (gAdd (gMul a d) (gMul b (gParity c)))

/-- Embedding `Λ(ℝ^n) ↪ Λ(ℝ^{n+1})` as elements independent of `θ_n`. -/
def gLift {n : ℕ} (x : Grassmann n) : Grassmann (n + 1) :=
  .step x (gZero n)

/-- Canonical odd Grassmann generators `θ_i ∈ Λ(ℝ^n)` for `i : Fin n`. -/
def gGen : {n : ℕ} → Fin n → Grassmann n
  | 0, i => Fin.elim0 i
  | n + 1, i =>
    if h : i.val < n then
      .step (gGen ⟨i.val, h⟩) (gZero n)
    else
      .step (gZero n) (gOne n)

/-- Left Berezin derivative `∂ / ∂θ_i : Λ(ℝ^n) → Λ(ℝ^n)` satisfying the graded Leibniz rule. -/
def gDeriv : {n : ℕ} → Fin n → Grassmann n → Grassmann n
  | 0, i, _ => Fin.elim0 i
  | n + 1, i, .step a b =>
    if h : i.val < n then
      .step (gDeriv ⟨i.val, h⟩ a) (gDeriv ⟨i.val, h⟩ b)
    else
      .step (gParity b) (gZero n)

/-- Scalar (degree-`0`) component extraction `Λ(ℝ^n) → ℝ`. -/
def gScalar : {n : ℕ} → Grassmann n → ℝ
  | 0, .base a => a
  | _ + 1, .step a _ => gScalar a

/-- Berezin top-form integral `∫ dθ_{n-1} ... dθ_0 : Λ(ℝ^n) → ℝ` extracting the `θ_0 ∧ ... ∧ θ_{n-1}` coefficient. -/
def gInt : {n : ℕ} → Grassmann n → ℝ
  | 0, .base a => a
  | _ + 1, .step _ b => gInt b

/-- Canonical ordered top form `θ_0 ∧ θ_1 ∧ ... ∧ θ_{n-1} ∈ Λ(ℝ^n)`. -/
def gTopProd : (n : ℕ) → Grassmann n
  | 0 => .base 1
  | n + 1 => .step (gZero n) (gTopProd n)

/-- Grassmann-even predicate (`α(x) = x`). -/
def gIsEven {n : ℕ} (x : Grassmann n) : Prop :=
  gParity x = x

/-- Grassmann-odd predicate (`α(x) = -x`). -/
def gIsOdd {n : ℕ} (x : Grassmann n) : Prop :=
  gParity x = gNeg x

private theorem gAdd_assoc : ∀ {n : ℕ} (x y z : Grassmann n),
    gAdd (gAdd x y) z = gAdd x (gAdd y z)
  | 0, .base _, .base _, .base _ => by simp only [gAdd, add_assoc]
  | _ + 1, .step _ _, .step _ _, .step _ _ => by
    simp only [gAdd, gAdd_assoc]

private theorem gAdd_comm : ∀ {n : ℕ} (x y : Grassmann n),
    gAdd x y = gAdd y x
  | 0, .base _, .base _ => by simp only [gAdd, add_comm]
  | _ + 1, .step a1 b1, .step a2 b2 => by
    simp only [gAdd]
    rw [gAdd_comm a1 a2, gAdd_comm b1 b2]

private theorem gZero_add : ∀ {n : ℕ} (x : Grassmann n),
    gAdd (gZero n) x = x
  | 0, .base _ => by simp only [gZero, gAdd, zero_add]
  | _ + 1, .step _ _ => by simp only [gZero, gAdd, gZero_add]

private theorem gAdd_zero : ∀ {n : ℕ} (x : Grassmann n),
    gAdd x (gZero n) = x
  | 0, .base _ => by simp only [gZero, gAdd, add_zero]
  | _ + 1, .step _ _ => by simp only [gZero, gAdd, gAdd_zero]

private theorem gAdd_neg : ∀ {n : ℕ} (x : Grassmann n),
    gAdd x (gNeg x) = gZero n
  | 0, .base a => by simp only [gZero, gAdd, gNeg, add_neg_cancel]
  | _ + 1, .step _ _ => by simp only [gZero, gAdd, gNeg, gAdd_neg]

private theorem gNeg_zero : ∀ (n : ℕ), gNeg (gZero n) = gZero n
  | 0 => by simp only [gZero, gNeg, neg_zero]
  | n + 1 => by simp only [gZero, gNeg, gNeg_zero n]

private theorem gNeg_neg : ∀ {n : ℕ} (x : Grassmann n), gNeg (gNeg x) = x
  | 0, .base _ => by simp only [gNeg, neg_neg]
  | _ + 1, .step _ _ => by simp only [gNeg, gNeg_neg]

private theorem gNeg_add : ∀ {n : ℕ} (x y : Grassmann n),
    gNeg (gAdd x y) = gAdd (gNeg x) (gNeg y)
  | 0, .base _, .base _ => by simp only [gAdd, gNeg, neg_add]
  | _ + 1, .step _ _, .step _ _ => by simp only [gAdd, gNeg, gNeg_add]

private theorem gSmul_zero : ∀ {n : ℕ} (r : ℝ), gSmul r (gZero n) = gZero n
  | 0, r => by simp only [gZero, gSmul, mul_zero]
  | _ + 1, r => by simp only [gZero, gSmul, gSmul_zero]

private theorem gZero_smul : ∀ {n : ℕ} (x : Grassmann n), gSmul 0 x = gZero n
  | 0, .base _ => by simp only [gZero, gSmul, zero_mul]
  | _ + 1, .step a b => by simp only [gZero, gSmul]; rw [gZero_smul a, gZero_smul b]

private theorem gOne_smul : ∀ {n : ℕ} (x : Grassmann n), gSmul 1 x = x
  | 0, .base _ => by simp only [gSmul, one_mul]
  | _ + 1, .step a b => by simp only [gSmul]; rw [gOne_smul a, gOne_smul b]

private theorem gNeg_one_smul : ∀ {n : ℕ} (x : Grassmann n), gSmul (-1) x = gNeg x
  | 0, .base _ => by simp only [gSmul, gNeg, neg_one_mul]
  | _ + 1, .step a b => by simp only [gSmul, gNeg]; rw [gNeg_one_smul a, gNeg_one_smul b]

private theorem gSmul_neg : ∀ {n : ℕ} (r : ℝ) (x : Grassmann n),
    gSmul r (gNeg x) = gNeg (gSmul r x)
  | 0, r, .base a => by simp only [gSmul, gNeg, mul_neg]
  | _ + 1, r, .step _ _ => by simp only [gSmul, gNeg, gSmul_neg]

private theorem gNeg_smul : ∀ {n : ℕ} (r : ℝ) (x : Grassmann n),
    gSmul (-r) x = gNeg (gSmul r x)
  | 0, _, .base _ => by simp only [gSmul, gNeg, neg_mul]
  | _ + 1, r, .step a b => by simp only [gSmul, gNeg]; rw [gNeg_smul r a, gNeg_smul r b]

private theorem gSmul_add : ∀ {n : ℕ} (r : ℝ) (x y : Grassmann n),
    gSmul r (gAdd x y) = gAdd (gSmul r x) (gSmul r y)
  | 0, r, .base a, .base b => by simp only [gSmul, gAdd, mul_add]
  | _ + 1, r, .step _ _, .step _ _ => by simp only [gSmul, gAdd, gSmul_add]

private theorem gAdd_smul : ∀ {n : ℕ} (r s : ℝ) (x : Grassmann n),
    gSmul (r + s) x = gAdd (gSmul r x) (gSmul s x)
  | 0, _, _, .base _ => by simp only [gSmul, gAdd, add_mul]
  | _ + 1, r, s, .step a b => by simp only [gSmul, gAdd]; rw [gAdd_smul r s a, gAdd_smul r s b]

private theorem gSmul_smul : ∀ {n : ℕ} (r s : ℝ) (x : Grassmann n),
    gSmul r (gSmul s x) = gSmul (r * s) x
  | 0, r, s, .base a => by simp only [gSmul, mul_assoc]
  | _ + 1, r, s, .step _ _ => by simp only [gSmul, gSmul_smul]

private theorem gParity_zero : ∀ (n : ℕ), gParity (gZero n) = gZero n
  | 0 => rfl
  | n + 1 => by simp only [gZero, gParity, gParity_zero n, gNeg_zero n]

private theorem gParity_one : ∀ (n : ℕ), gParity (gOne n) = gOne n
  | 0 => rfl
  | n + 1 => by simp only [gOne, gParity, gParity_one n, gParity_zero n, gNeg_zero n]

private theorem gParity_add : ∀ {n : ℕ} (x y : Grassmann n),
    gParity (gAdd x y) = gAdd (gParity x) (gParity y)
  | 0, .base _, .base _ => rfl
  | _ + 1, .step _ _, .step _ _ => by simp only [gAdd, gParity, gParity_add, gNeg_add]

private theorem gParity_neg : ∀ {n : ℕ} (x : Grassmann n),
    gParity (gNeg x) = gNeg (gParity x)
  | 0, .base _ => rfl
  | _ + 1, .step _ _ => by simp only [gNeg, gParity, gParity_neg]

private theorem gParity_smul : ∀ {n : ℕ} (r : ℝ) (x : Grassmann n),
    gParity (gSmul r x) = gSmul r (gParity x)
  | 0, _, .base _ => rfl
  | _ + 1, r, .step _ _ => by simp only [gSmul, gParity, gParity_smul, gSmul_neg]

private theorem gParity_invol : ∀ {n : ℕ} (x : Grassmann n),
    gParity (gParity x) = x
  | 0, .base _ => rfl
  | _ + 1, .step _ _ => by simp only [gParity, gParity_neg, gParity_invol, gNeg_neg]

private theorem gMul_zero : ∀ {n : ℕ} (x : Grassmann n), gMul x (gZero n) = gZero n
  | 0, .base _ => by simp only [gZero, gMul, mul_zero]
  | _ + 1, .step _ _ => by simp only [gZero, gMul, gParity_zero, gMul_zero, gZero_add]

private theorem gZero_mul : ∀ {n : ℕ} (x : Grassmann n), gMul (gZero n) x = gZero n
  | 0, .base _ => by simp only [gZero, gMul, zero_mul]
  | _ + 1, .step _ _ => by simp only [gZero, gMul, gZero_mul, gZero_add]

private theorem gOne_mul : ∀ {n : ℕ} (x : Grassmann n), gMul (gOne n) x = x
  | 0, .base _ => by simp only [gOne, gMul, one_mul]
  | _ + 1, .step _ _ => by simp only [gOne, gMul, gOne_mul, gZero_mul, gAdd_zero]

private theorem gMul_one : ∀ {n : ℕ} (x : Grassmann n), gMul x (gOne n) = x
  | 0, .base _ => by simp only [gOne, gMul, mul_one]
  | _ + 1, .step _ _ => by simp only [gOne, gMul, gParity_one, gMul_one, gMul_zero, gZero_add]

private theorem gMul_add : ∀ {n : ℕ} (x y z : Grassmann n),
    gMul x (gAdd y z) = gAdd (gMul x y) (gMul x z)
  | 0, .base a, .base b, .base c => by simp only [gMul, gAdd, mul_add]
  | _ + 1, .step a b, .step c1 d1, .step c2 d2 => by
    simp only [gMul, gAdd, gParity_add, gMul_add]
    congr 1
    rw [gAdd_assoc, gAdd_assoc]
    congr 1
    rw [← gAdd_assoc (gMul a d2), gAdd_comm (gMul a d2), gAdd_assoc]

private theorem gAdd_mul : ∀ {n : ℕ} (x y z : Grassmann n),
    gMul (gAdd x y) z = gAdd (gMul x z) (gMul y z)
  | 0, .base a, .base b, .base c => by simp only [gMul, gAdd, add_mul]
  | _ + 1, .step a1 b1, .step a2 b2, .step c d => by
    simp only [gMul, gAdd, gAdd_mul]
    congr 1
    rw [gAdd_assoc, gAdd_assoc]
    congr 1
    rw [← gAdd_assoc (gMul a2 d), gAdd_comm (gMul a2 d), gAdd_assoc]

private theorem gMul_neg : ∀ {n : ℕ} (x y : Grassmann n),
    gMul x (gNeg y) = gNeg (gMul x y)
  | 0, .base a, .base b => by simp only [gMul, gNeg, mul_neg]
  | _ + 1, .step a b, .step c d => by
    simp only [gMul, gNeg, gParity_neg, gMul_neg, gNeg_add]

private theorem gNeg_mul : ∀ {n : ℕ} (x y : Grassmann n),
    gMul (gNeg x) y = gNeg (gMul x y)
  | 0, .base a, .base b => by simp only [gMul, gNeg, neg_mul]
  | _ + 1, .step a b, .step c d => by
    simp only [gMul, gNeg, gNeg_mul, gNeg_add]

private theorem gSmul_mul : ∀ {n : ℕ} (r : ℝ) (x y : Grassmann n),
    gMul (gSmul r x) y = gSmul r (gMul x y)
  | 0, r, .base a, .base b => by simp only [gSmul, gMul, mul_assoc]
  | _ + 1, r, .step a b, .step c d => by
    simp only [gSmul, gMul, gSmul_mul, gSmul_add]

private theorem gMul_smul : ∀ {n : ℕ} (r : ℝ) (x y : Grassmann n),
    gMul x (gSmul r y) = gSmul r (gMul x y)
  | 0, r, .base a, .base b => by simp only [gSmul, gMul, Grassmann.base.injEq]; ring
  | _ + 1, r, .step a b, .step c d => by
    simp only [gSmul, gMul, gParity_smul, gMul_smul, gSmul_add]

private theorem gParity_mul : ∀ {n : ℕ} (x y : Grassmann n),
    gParity (gMul x y) = gMul (gParity x) (gParity y)
  | 0, .base _, .base _ => rfl
  | _ + 1, .step a b, .step c d => by
    simp only [gMul, gParity, gParity_mul, gParity_add, gNeg_add, gMul_neg, gNeg_mul]

private theorem gMul_assoc : ∀ {n : ℕ} (x y z : Grassmann n),
    gMul (gMul x y) z = gMul x (gMul y z)
  | 0, .base a, .base b, .base c => by simp only [gMul, mul_assoc]
  | _ + 1, .step a b, .step c d, .step e f => by
    simp only [gMul, gMul_assoc, gMul_add, gAdd_mul, gParity_mul, gAdd_assoc]

private theorem g_parity_comm_laws : ∀ (n : ℕ),
    (∀ x y : Grassmann n, gParity x = x → gMul x y = gMul y x) ∧
    (∀ x y : Grassmann n, gParity x = gNeg x → gParity y = gNeg y → gMul x y = gNeg (gMul y x))
  | 0 => by
    refine ⟨?_, ?_⟩
    · intro x y _
      cases x with | base a => cases y with | base b => simp only [gMul, mul_comm]
    · intro x y hx _
      cases x with
      | base a =>
        cases y with
        | base b =>
          simp only [gParity, gNeg, Grassmann.base.injEq] at hx
          simp only [gMul, gNeg, Grassmann.base.injEq]
          have ha : a = 0 := by linarith
          rw [ha]
          ring
  | n + 1 => by
    obtain ⟨hEven, hOdd⟩ := g_parity_comm_laws n
    have hOddAny : ∀ b c : Grassmann n, gParity b = gNeg b →
        gMul b (gParity c) = gMul c b := by
      intro b c hb
      let cEven := gSmul (1 / 2 : ℝ) (gAdd c (gParity c))
      let cOdd := gSmul (1 / 2 : ℝ) (gSub c (gParity c))
      have hcEq : c = gAdd cEven cOdd := by
        symm
        dsimp only [cEven, cOdd, gSub]
        rw [← gSmul_add, gAdd_assoc, ← gAdd_assoc (gParity c), gAdd_comm (gParity c) c,
          gAdd_assoc c (gParity c), gAdd_neg, gAdd_zero]
        have h2 : gAdd c c = gSmul (1 + 1) c := by rw [gAdd_smul, gOne_smul]
        have hHalf : (1 / 2 : ℝ) * (1 + 1) = 1 := by norm_num
        rw [h2, gSmul_smul, hHalf, gOne_smul]
      have hpcEq : gParity c = gSub cEven cOdd := by
        symm
        dsimp only [cEven, cOdd, gSub]
        rw [← gSmul_neg, ← gSmul_add, gNeg_add, gNeg_neg, gAdd_assoc,
          ← gAdd_assoc (gParity c), gAdd_comm (gParity c) (gNeg c), gAdd_assoc (gNeg c),
          ← gAdd_assoc c, gAdd_neg, gZero_add]
        have h2 : gAdd (gParity c) (gParity c) = gSmul (1 + 1) (gParity c) := by
          rw [gAdd_smul, gOne_smul]
        have hHalf : (1 / 2 : ℝ) * (1 + 1) = 1 := by norm_num
        rw [h2, gSmul_smul, hHalf, gOne_smul]
      have hEvenCE : gParity cEven = cEven := by
        dsimp only [cEven]
        rw [gParity_smul, gParity_add, gParity_invol, gAdd_comm]
      have hOddCO : gParity cOdd = gNeg cOdd := by
        dsimp only [cOdd, gSub]
        rw [gParity_smul, gParity_add, gParity_neg, gParity_invol, ← gSmul_neg, gNeg_add,
          gNeg_neg, gAdd_comm]
      calc gMul b (gParity c)
          = gMul b (gSub cEven cOdd) := by rw [hpcEq]
        _ = gAdd (gMul b cEven) (gNeg (gMul b cOdd)) := by
            simp only [gSub, gMul_add, gMul_neg]
        _ = gAdd (gMul cEven b) (gMul cOdd b) := by
            rw [← hEven cEven b hEvenCE, hOdd b cOdd hb hOddCO, gNeg_neg]
        _ = gMul (gAdd cEven cOdd) b := by rw [gAdd_mul]
        _ = gMul c b := by rw [← hcEq]
    refine ⟨?_, ?_⟩
    · intro x y hx
      cases x with
      | step a b =>
        cases y with
        | step c d =>
          simp only [gParity, Grassmann.step.injEq] at hx
          have ha : gParity a = a := hx.1
          have hb : gParity b = gNeg b := by
            have := congrArg gNeg hx.2
            simpa only [gNeg_neg] using this
          simp only [gMul, Grassmann.step.injEq]
          refine ⟨hEven a c ha, ?_⟩
          rw [hEven a d ha, hOddAny b c hb, ha, gAdd_comm]
    · intro x y hx hy
      cases x with
      | step a b =>
        cases y with
        | step c d =>
          simp only [gParity, gNeg, Grassmann.step.injEq] at hx hy
          have ha : gParity a = gNeg a := hx.1
          have hb : gParity b = b := by
            have := congrArg gNeg hx.2
            simpa only [gNeg_neg] using this
          have hc : gParity c = gNeg c := hy.1
          have hd : gParity d = d := by
            have := congrArg gNeg hy.2
            simpa only [gNeg_neg] using this
          simp only [gMul, gNeg, Grassmann.step.injEq]
          refine ⟨hOdd a c ha hc, ?_⟩
          rw [gNeg_add, hc, ha, gMul_neg, gMul_neg, gNeg_neg, ← hEven d a hd, hEven b c hb,
            gAdd_comm]

private theorem gEven_mul_comm {n : ℕ} (x y : Grassmann n) (hx : gIsEven x) :
    gMul x y = gMul y x :=
  (g_parity_comm_laws n).1 x y hx

private theorem gOdd_mul_anticomm {n : ℕ} (x y : Grassmann n) (hx : gIsOdd x) (hy : gIsOdd y) :
    gMul x y = gNeg (gMul y x) :=
  (g_parity_comm_laws n).2 x y hx hy

private theorem gGen_isOdd : ∀ {n : ℕ} (i : Fin n), gIsOdd (gGen i)
  | 0, i => Fin.elim0 i
  | n + 1, i => by
    unfold gIsOdd gGen
    split_ifs with h
    · simp only [gParity, gNeg, gParity_zero, gNeg_zero, Grassmann.step.injEq, and_true]
      exact gGen_isOdd ⟨i.val, h⟩
    · simp only [gParity, gNeg, gParity_zero, gNeg_zero, gParity_one]

private theorem gGen_anticomm {n : ℕ} (i j : Fin n) :
    gAdd (gMul (gGen i) (gGen j)) (gMul (gGen j) (gGen i)) = gZero n := by
  rw [gOdd_mul_anticomm (gGen i) (gGen j) (gGen_isOdd i) (gGen_isOdd j), gAdd_comm, gAdd_neg]

private theorem gTwo_smul_eq_zero {n : ℕ} (x : Grassmann n) (h : gAdd x x = gZero n) :
    x = gZero n := by
  have h2 : gSmul 2 x = gZero n := by
    have hEq : (2 : ℝ) = 1 + 1 := by norm_num
    rw [hEq, gAdd_smul, gOne_smul, h]
  have hHalf : (1 / 2 : ℝ) * 2 = 1 := by norm_num
  calc x = gSmul 1 x := (gOne_smul x).symm
    _ = gSmul ((1 / 2 : ℝ) * 2) x := by rw [hHalf]
    _ = gSmul (1 / 2 : ℝ) (gSmul 2 x) := (gSmul_smul _ _ _).symm
    _ = gSmul (1 / 2 : ℝ) (gZero n) := by rw [h2]
    _ = gZero n := gSmul_zero _

private theorem gThree_smul_eq_zero {n : ℕ} (x : Grassmann n)
    (h : gAdd (gAdd x x) x = gZero n) : x = gZero n := by
  have h3 : gSmul 3 x = gZero n := by
    have hEq : (3 : ℝ) = (1 + 1) + 1 := by norm_num
    rw [hEq, gAdd_smul, gAdd_smul, gOne_smul, h]
  have hThird : (1 / 3 : ℝ) * 3 = 1 := by norm_num
  calc x = gSmul 1 x := (gOne_smul x).symm
    _ = gSmul ((1 / 3 : ℝ) * 3) x := by rw [hThird]
    _ = gSmul (1 / 3 : ℝ) (gSmul 3 x) := (gSmul_smul _ _ _).symm
    _ = gSmul (1 / 3 : ℝ) (gZero n) := by rw [h3]
    _ = gZero n := gSmul_zero _

private theorem gGen_sq {n : ℕ} (i : Fin n) :
    gMul (gGen i) (gGen i) = gZero n :=
  gTwo_smul_eq_zero _ (gGen_anticomm i i)

private theorem gDeriv_zero : ∀ {n : ℕ} (i : Fin n), gDeriv i (gZero n) = gZero n
  | 0, i => Fin.elim0 i
  | n + 1, i => by
    simp only [gZero, gDeriv]
    split_ifs with h
    · simp only [gDeriv_zero]
    · simp only [gParity_zero]

private theorem gDeriv_one : ∀ {n : ℕ} (i : Fin n), gDeriv i (gOne n) = gZero n
  | 0, i => Fin.elim0 i
  | n + 1, i => by
    simp only [gOne, gZero, gDeriv]
    split_ifs with h
    · simp only [gDeriv_one, gDeriv_zero]
    · simp only [gParity_zero]

private theorem gDeriv_add : ∀ {n : ℕ} (i : Fin n) (x y : Grassmann n),
    gDeriv i (gAdd x y) = gAdd (gDeriv i x) (gDeriv i y)
  | 0, i, _, _ => Fin.elim0 i
  | n + 1, i, .step a1 b1, .step a2 b2 => by
    simp only [gAdd, gDeriv]
    split_ifs with h
    · simp only [gAdd, gDeriv_add]
    · simp only [gAdd, gParity_add, gZero_add]

private theorem gDeriv_neg : ∀ {n : ℕ} (i : Fin n) (x : Grassmann n),
    gDeriv i (gNeg x) = gNeg (gDeriv i x)
  | 0, i, _ => Fin.elim0 i
  | n + 1, i, .step a b => by
    simp only [gNeg, gDeriv]
    split_ifs with h
    · simp only [gNeg, gDeriv_neg]
    · simp only [gNeg, gParity_neg, gNeg_zero]

private theorem gDeriv_smul : ∀ {n : ℕ} (i : Fin n) (r : ℝ) (x : Grassmann n),
    gDeriv i (gSmul r x) = gSmul r (gDeriv i x)
  | 0, i, _, _ => Fin.elim0 i
  | n + 1, i, r, .step a b => by
    simp only [gSmul, gDeriv]
    split_ifs with h
    · simp only [gSmul, gDeriv_smul]
    · simp only [gSmul, gParity_smul, gSmul_zero]

private theorem gDeriv_parity : ∀ {n : ℕ} (i : Fin n) (x : Grassmann n),
    gDeriv i (gParity x) = gNeg (gParity (gDeriv i x))
  | 0, i, _ => Fin.elim0 i
  | n + 1, i, .step a b => by
    simp only [gParity, gDeriv]
    split_ifs with h
    · simp only [gParity, gNeg, gDeriv_neg, gDeriv_parity, gNeg_neg]
    · simp only [gParity_neg, gParity_invol, gParity, gNeg, gParity_zero, gNeg_zero]

private theorem gDeriv_leibniz : ∀ {n : ℕ} (i : Fin n) (x y : Grassmann n),
    gDeriv i (gMul x y) = gAdd (gMul (gDeriv i x) y) (gMul (gParity x) (gDeriv i y))
  | 0, i, _, _ => Fin.elim0 i
  | n + 1, i, .step a b, .step c d => by
    simp only [gMul, gParity, gDeriv]
    split_ifs with h
    · simp only [gDeriv_add, gDeriv_leibniz, gDeriv_parity, gMul, gAdd, gNeg_mul, gMul_neg]
      congr 1
      rw [gAdd_assoc, gAdd_assoc]
      congr 1
      rw [← gAdd_assoc (gMul (gParity a) _), gAdd_comm (gMul (gParity a) _), gAdd_assoc]
    · simp only [gParity_add, gParity_mul, gParity_invol, gMul, gAdd, gZero_mul, gMul_zero,
        gAdd_zero, gZero_add, gNeg_mul, gAdd_neg]
      rw [gAdd_comm]

private theorem gDeriv_gen : ∀ {n : ℕ} (i j : Fin n),
    gDeriv i (gGen j) = if i = j then gOne n else gZero n
  | 0, i, _ => Fin.elim0 i
  | n + 1, i, j => by
    by_cases hi : i.val < n <;> by_cases hj : j.val < n
    · simp only [gGen, gDeriv, hi, hj, ↓reduceDIte, gDeriv_zero]
      rw [gDeriv_gen ⟨i.val, hi⟩ ⟨j.val, hj⟩]
      by_cases hij : i = j
      · subst hij
        simp only [↓reduceIte, gOne]
      · have hne : (⟨i.val, hi⟩ : Fin n) ≠ ⟨j.val, hj⟩ := by
          intro hEq
          exact hij (Fin.ext (Fin.mk.inj hEq))
        simp only [hne, hij, ↓reduceIte, gZero]
    · have hij : i ≠ j := by
        intro hEq
        subst hEq
        exact hj hi
      simp only [gGen, gDeriv, hi, hj, hij, ↓reduceDIte, ↓reduceIte, gDeriv_zero, gDeriv_one, gZero]
    · have hij : i ≠ j := by
        intro hEq
        subst hEq
        exact hi hj
      simp only [gGen, gDeriv, hi, hj, hij, ↓reduceDIte, ↓reduceIte, gParity_zero, gZero]
    · have hij : i = j := by
        apply Fin.ext
        have := i.isLt
        have := j.isLt
        omega
      simp only [gGen, gDeriv, hj, hij, ↓reduceDIte, ↓reduceIte, gParity_one, gOne]

private theorem gDeriv_anticomm : ∀ {n : ℕ} (i j : Fin n) (x : Grassmann n),
    gAdd (gDeriv i (gDeriv j x)) (gDeriv j (gDeriv i x)) = gZero n
  | 0, i, _, _ => Fin.elim0 i
  | n + 1, i, j, .step a b => by
    by_cases hi : i.val < n <;> by_cases hj : j.val < n
    · simp only [gDeriv, hi, hj, ↓reduceDIte, gAdd, gDeriv_anticomm, gZero]
    · simp only [gDeriv, hi, hj, ↓reduceDIte, gDeriv_parity, gDeriv_zero, gAdd, gAdd_comm,
        gAdd_neg, gZero, gZero_add]
    · simp only [gDeriv, hi, hj, ↓reduceDIte, gDeriv_parity, gDeriv_zero, gAdd, gAdd_neg,
        gZero, gZero_add]
    · simp only [gDeriv, hi, hj, ↓reduceDIte, gParity_zero, gAdd, gZero, gZero_add]

private theorem gDeriv_sq {n : ℕ} (i : Fin n) (x : Grassmann n) :
    gDeriv i (gDeriv i x) = gZero n :=
  gTwo_smul_eq_zero _ (gDeriv_anticomm i i x)

private theorem gInt_add : ∀ {n : ℕ} (x y : Grassmann n),
    gInt (gAdd x y) = gInt x + gInt y
  | 0, .base _, .base _ => rfl
  | _ + 1, .step _ b1, .step _ b2 => gInt_add b1 b2

private theorem gInt_smul : ∀ {n : ℕ} (r : ℝ) (x : Grassmann n),
    gInt (gSmul r x) = r * gInt x
  | 0, _, .base _ => rfl
  | _ + 1, r, .step _ b => gInt_smul r b

private theorem gInt_zero : ∀ (n : ℕ), gInt (gZero n) = 0
  | 0 => rfl
  | n + 1 => gInt_zero n

private theorem gInt_topProd : ∀ (n : ℕ), gInt (gTopProd n) = 1
  | 0 => rfl
  | n + 1 => gInt_topProd n

private theorem gTopProd_step_eq (n : ℕ) :
    gTopProd (n + 1) = gMul (gLift (gTopProd n)) (gGen ⟨n, Nat.lt_succ_self n⟩) := by
  simp only [gTopProd, gLift, gGen, lt_irrefl, ↓reduceDIte, gMul, gMul_zero, gMul_one,
    gParity_zero, gAdd_zero]

private theorem gInt_deriv : ∀ {n : ℕ} (i : Fin n) (x : Grassmann n),
    gInt (gDeriv i x) = 0
  | 0, i, _ => Fin.elim0 i
  | n + 1, i, .step a b => by
    simp only [gDeriv]
    split_ifs with h
    · exact gInt_deriv ⟨i.val, h⟩ b
    · exact gInt_zero n

private theorem gScalar_zero : ∀ (n : ℕ), gScalar (gZero n) = 0
  | 0 => rfl
  | n + 1 => gScalar_zero n

private theorem gScalar_one : ∀ (n : ℕ), gScalar (gOne n) = 1
  | 0 => rfl
  | n + 1 => gScalar_one n

private theorem gScalar_smul : ∀ {n : ℕ} (r : ℝ) (x : Grassmann n),
    gScalar (gSmul r x) = r * gScalar x
  | 0, _, .base _ => rfl
  | _ + 1, r, .step a _ => gScalar_smul r a

/-- Headline Theorem 1 (Arbitrary-Dimension Exterior Grassmann Algebra `Λ(ℝ^n)` and Berezin Calculus):
    For every `n : ℕ`, certifies that `Grassmann n` is an associative unital exterior algebra whose
    generators satisfy exact anticommutativity `θ_i ∧ θ_j + θ_j ∧ θ_i = 0` and exact nilpotency
    `θ_i ∧ θ_i = 0`, whose left Berezin derivatives `∂/∂θ_i` satisfy the exact graded Leibniz rule,
    generator duality `∂_i θ_j = δ_{ij}`, anticommutativity, and nilpotency `∂_i² = 0`, and whose
    Berezin top-form integral is `ℝ`-linear, normalized to `1` on the ordered top form
    `θ_0 ∧ ... ∧ θ_{n-1}`, and annihilates every total Berezin derivative `∂_i x`. -/
theorem thm_brst_exterior_grassmann_algebra_and_nilpotency :
    (∀ (n : ℕ) (x y z : Grassmann n),
      gMul (gMul x y) z = gMul x (gMul y z) ∧
      gMul (gOne n) x = x ∧
      gMul x (gOne n) = x) ∧
    (∀ (n : ℕ) (i j : Fin n),
      gAdd (gMul (gGen i) (gGen j)) (gMul (gGen j) (gGen i)) = gZero n ∧
      gMul (gGen i) (gGen i) = gZero n) ∧
    (∀ (n : ℕ) (i j : Fin n) (x y : Grassmann n),
      gDeriv i (gMul x y) = gAdd (gMul (gDeriv i x) y) (gMul (gParity x) (gDeriv i y)) ∧
      gDeriv i (gGen j) = (if i = j then gOne n else gZero n) ∧
      gAdd (gDeriv i (gDeriv j x)) (gDeriv j (gDeriv i x)) = gZero n ∧
      gDeriv i (gDeriv i x) = gZero n) ∧
    (∀ (n : ℕ) (r : ℝ) (x y : Grassmann n),
      gInt (gAdd x y) = gInt x + gInt y ∧
      gInt (gSmul r x) = r * gInt x ∧
      gInt (gTopProd n) = 1 ∧
      gTopProd (n + 1) = gMul (gLift (gTopProd n)) (gGen ⟨n, Nat.lt_succ_self n⟩) ∧
      (∀ i : Fin n, gInt (gDeriv i x) = 0)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n x y z
    exact ⟨gMul_assoc x y z, gOne_mul x, gMul_one x⟩
  · intro n i j
    exact ⟨gGen_anticomm i j, gGen_sq i⟩
  · intro n i j x y
    exact ⟨gDeriv_leibniz i x y, gDeriv_gen i j, gDeriv_anticomm i j x, gDeriv_sq i x⟩
  · intro n r x y
    exact ⟨gInt_add x y, gInt_smul r x, gInt_topProd n, gTopProd_step_eq n, fun i => gInt_deriv i x⟩

/-! ## Section 2: Finite Grassmann Summation, Lie Structure Constants (`su(2)`, `su(3)`) and BRST `s² = 0` -/

/-- Recursive finite sum over `Fin d` in `Grassmann n`. -/
def gSumAux {n d : ℕ} : (k : ℕ) → k ≤ d → (Fin d → Grassmann n) → Grassmann n
  | 0, _, _ => gZero n
  | k + 1, hk, f => gAdd (gSumAux k (Nat.le_of_succ_le hk) f) (f ⟨k, hk⟩)

/-- Finite sum `∑_{i : Fin d} f i` in `Grassmann n`. -/
def gSum {n d : ℕ} (f : Fin d → Grassmann n) : Grassmann n :=
  gSumAux d (Nat.le_refl d) f

private theorem gSumAux_congr {n d : ℕ} : ∀ (k : ℕ) (hk : k ≤ d) (f g : Fin d → Grassmann n),
    (∀ i, f i = g i) → gSumAux k hk f = gSumAux k hk g
  | 0, _, _, _, _ => rfl
  | k + 1, hk, f, g, h => by
    simp only [gSumAux, gSumAux_congr k (Nat.le_of_succ_le hk) f g h, h]

private theorem gSum_congr {n d : ℕ} (f g : Fin d → Grassmann n) (h : ∀ i, f i = g i) :
    gSum f = gSum g :=
  gSumAux_congr d (Nat.le_refl d) f g h

private theorem gSumAux_zero {n d : ℕ} : ∀ (k : ℕ) (hk : k ≤ d),
    gSumAux k hk (fun _ : Fin d => gZero n) = gZero n
  | 0, _ => rfl
  | k + 1, hk => by simp only [gSumAux, gSumAux_zero k (Nat.le_of_succ_le hk), gZero_add]

private theorem gSum_zero {n d : ℕ} :
    gSum (fun _ : Fin d => gZero n) = gZero n :=
  gSumAux_zero d (Nat.le_refl d)

private theorem gSumAux_add {n d : ℕ} : ∀ (k : ℕ) (hk : k ≤ d) (f g : Fin d → Grassmann n),
    gSumAux k hk (fun i => gAdd (f i) (g i)) = gAdd (gSumAux k hk f) (gSumAux k hk g)
  | 0, _, _, _ => by simp only [gSumAux, gZero_add]
  | k + 1, hk, f, g => by
    simp only [gSumAux, gSumAux_add k (Nat.le_of_succ_le hk) f g]
    rw [gAdd_assoc, gAdd_assoc]
    congr 1
    rw [← gAdd_assoc (gSumAux k _ g), gAdd_comm (gSumAux k _ g), gAdd_assoc]

private theorem gSum_add {n d : ℕ} (f g : Fin d → Grassmann n) :
    gSum (fun i => gAdd (f i) (g i)) = gAdd (gSum f) (gSum g) :=
  gSumAux_add d (Nat.le_refl d) f g

private theorem gSumAux_neg {n d : ℕ} : ∀ (k : ℕ) (hk : k ≤ d) (f : Fin d → Grassmann n),
    gSumAux k hk (fun i => gNeg (f i)) = gNeg (gSumAux k hk f)
  | 0, _, _ => by simp only [gSumAux, gNeg_zero]
  | k + 1, hk, f => by simp only [gSumAux, gSumAux_neg k (Nat.le_of_succ_le hk) f, gNeg_add]

private theorem gSum_neg {n d : ℕ} (f : Fin d → Grassmann n) :
    gSum (fun i => gNeg (f i)) = gNeg (gSum f) :=
  gSumAux_neg d (Nat.le_refl d) f

private theorem gSumAux_smul {n d : ℕ} : ∀ (k : ℕ) (hk : k ≤ d) (r : ℝ) (f : Fin d → Grassmann n),
    gSumAux k hk (fun i => gSmul r (f i)) = gSmul r (gSumAux k hk f)
  | 0, _, r, _ => by simp only [gSumAux, gSmul_zero]
  | k + 1, hk, r, f => by simp only [gSumAux, gSumAux_smul k (Nat.le_of_succ_le hk) r f, gSmul_add]

private theorem gSum_smul {n d : ℕ} (r : ℝ) (f : Fin d → Grassmann n) :
    gSum (fun i => gSmul r (f i)) = gSmul r (gSum f) :=
  gSumAux_smul d (Nat.le_refl d) r f

private theorem gSumAux_mul_left {n d : ℕ} : ∀ (k : ℕ) (hk : k ≤ d) (x : Grassmann n)
    (f : Fin d → Grassmann n),
    gMul x (gSumAux k hk f) = gSumAux k hk (fun i => gMul x (f i))
  | 0, _, x, _ => by simp only [gSumAux, gMul_zero]
  | k + 1, hk, x, f => by
    simp only [gSumAux, gMul_add, gSumAux_mul_left k (Nat.le_of_succ_le hk) x f]

private theorem gSum_mul_left {n d : ℕ} (x : Grassmann n) (f : Fin d → Grassmann n) :
    gMul x (gSum f) = gSum (fun i => gMul x (f i)) :=
  gSumAux_mul_left d (Nat.le_refl d) x f

private theorem gSumAux_mul_right {n d : ℕ} : ∀ (k : ℕ) (hk : k ≤ d)
    (f : Fin d → Grassmann n) (y : Grassmann n),
    gMul (gSumAux k hk f) y = gSumAux k hk (fun i => gMul (f i) y)
  | 0, _, _, y => by simp only [gSumAux, gZero_mul]
  | k + 1, hk, f, y => by
    simp only [gSumAux, gAdd_mul, gSumAux_mul_right k (Nat.le_of_succ_le hk) f y]

private theorem gSum_mul_right {n d : ℕ} (f : Fin d → Grassmann n) (y : Grassmann n) :
    gMul (gSum f) y = gSum (fun i => gMul (f i) y) :=
  gSumAux_mul_right d (Nat.le_refl d) f y

private theorem gSumAux_comm {n d1 d2 : ℕ} : ∀ (k : ℕ) (hk : k ≤ d1)
    (F : Fin d1 → Fin d2 → Grassmann n),
    gSumAux k hk (fun i => gSum (fun j => F i j)) =
      gSum (fun j => gSumAux k hk (fun i => F i j))
  | 0, _, _ => by simp only [gSumAux, gSum_zero]
  | k + 1, hk, F => by
    simp only [gSumAux, gSumAux_comm k (Nat.le_of_succ_le hk) F, ← gSum_add]

private theorem gSum_comm {n d1 d2 : ℕ} (F : Fin d1 → Fin d2 → Grassmann n) :
    gSum (fun i => gSum (fun j => F i j)) = gSum (fun j => gSum (fun i => F i j)) :=
  gSumAux_comm d1 (Nat.le_refl d1) F

private theorem gSumAux_parity {n d : ℕ} : ∀ (k : ℕ) (hk : k ≤ d) (f : Fin d → Grassmann n),
    gParity (gSumAux k hk f) = gSumAux k hk (fun i => gParity (f i))
  | 0, _, _ => by simp only [gSumAux, gParity_zero]
  | k + 1, hk, f => by simp only [gSumAux, gParity_add, gSumAux_parity k (Nat.le_of_succ_le hk) f]

private theorem gSum_parity {n d : ℕ} (f : Fin d → Grassmann n) :
    gParity (gSum f) = gSum (fun i => gParity (f i)) :=
  gSumAux_parity d (Nat.le_refl d) f

private theorem gSumAux_deriv {n d : ℕ} : ∀ (k : ℕ) (hk : k ≤ d) (p : Fin n)
    (f : Fin d → Grassmann n),
    gDeriv p (gSumAux k hk f) = gSumAux k hk (fun i => gDeriv p (f i))
  | 0, _, p, _ => by simp only [gSumAux, gDeriv_zero]
  | k + 1, hk, p, f => by simp only [gSumAux, gDeriv_add, gSumAux_deriv k (Nat.le_of_succ_le hk) p f]

private theorem gSum_deriv {n d : ℕ} (p : Fin n) (f : Fin d → Grassmann n) :
    gDeriv p (gSum f) = gSum (fun i => gDeriv p (f i)) :=
  gSumAux_deriv d (Nat.le_refl d) p f

private theorem gSumAux_scalar {n d : ℕ} : ∀ (k : ℕ) (hk : k ≤ d) (c : Fin d → ℝ) (x : Grassmann n),
    gSumAux k hk (fun i => gSmul (c i) x) =
      gSmul (∑ i : Fin k, c ⟨i.val, lt_of_lt_of_le i.isLt hk⟩) x
  | 0, _, _, x => by simp only [gSumAux, Fin.sum_univ_zero, gZero_smul]
  | k + 1, hk, c, x => by
    rw [gSumAux, gSumAux_scalar k (Nat.le_of_succ_le hk) c x, Fin.sum_univ_castSucc, gAdd_smul]
    rfl

private theorem gSum_scalar {n d : ℕ} (c : Fin d → ℝ) (x : Grassmann n) :
    gSum (fun i => gSmul (c i) x) = gSmul (∑ i : Fin d, c i) x :=
  gSumAux_scalar d (Nat.le_refl d) c x

private theorem gSumAux_single {n d : ℕ} : ∀ (k : ℕ) (hk : k ≤ d) (p : Fin d)
    (f : Fin d → Grassmann n),
    (∀ i : Fin d, i ≠ p → f i = gZero n) →
    gSumAux k hk f = if p.val < k then f p else gZero n
  | 0, _, p, _, _ => by simp only [gSumAux, Nat.not_lt_zero, ↓reduceIte]
  | k + 1, hk, p, f, hZero => by
    rw [gSumAux, gSumAux_single k (Nat.le_of_succ_le hk) p f hZero]
    by_cases hpk : p.val < k
    · have hlt : p.val < k + 1 := Nat.lt_succ_of_lt hpk
      have hne : (⟨k, hk⟩ : Fin d) ≠ p := by
        intro hEq
        have := congrArg Fin.val hEq
        dsimp only at this
        omega
      simp only [hpk, hlt, ↓reduceIte]
      rw [hZero _ hne, gAdd_zero]
    · by_cases hpeq : p.val = k
      · have hlt : p.val < k + 1 := by omega
        have hEq : (⟨k, hk⟩ : Fin d) = p := Fin.ext hpeq.symm
        simp only [hpk, hlt, ↓reduceIte]
        rw [hEq, gZero_add]
      · have hnot : ¬ (p.val < k + 1) := by omega
        have hne : (⟨k, hk⟩ : Fin d) ≠ p := by
          intro hEq
          exact hpeq (congrArg Fin.val hEq).symm
        simp only [hpk, hnot, ↓reduceIte]
        rw [hZero _ hne, gZero_add]

private theorem gSum_single {n d : ℕ} (p : Fin d) (f : Fin d → Grassmann n)
    (hZero : ∀ i : Fin d, i ≠ p → f i = gZero n) :
    gSum f = f p := by
  unfold gSum
  rw [gSumAux_single d (Nat.le_refl d) p f hZero]
  simp only [p.isLt, ↓reduceIte]

/-- Structure-constant axioms for a compact Lie algebra of dimension `d`:
    antisymmetry in `(a, b)`, total antisymmetry, and the Jacobi identity. -/
def IsCompactLieStructure {d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) : Prop :=
  (∀ a b c : Fin d, f a b c = -f b a c) ∧
  (∀ a b c : Fin d, f a b c = -f a c b) ∧
  (∀ a b c e : Fin d,
    ∑ x : Fin d, (f a b x * f x c e + f b c x * f x a e + f c a x * f x b e) = 0)

/-- Exact `su(2)` Levi-Civita structure constants `ε_{abc}` on `Fin 3`. -/
def su2Struct (a b c : Fin 3) : ℝ :=
  match a.val, b.val, c.val with
  | 0, 1, 2 => 1
  | 1, 2, 0 => 1
  | 2, 0, 1 => 1
  | 0, 2, 1 => -1
  | 2, 1, 0 => -1
  | 1, 0, 2 => -1
  | _, _, _ => 0

/-- Exact quadratic integer ring `ℤ[√3]` representing `p + q √3` for fast kernel verification of `su(3)`. -/
structure ZSqrt3 where
  p : ℤ
  q : ℤ
  deriving DecidableEq, Repr

def zs3Zero : ZSqrt3 := ⟨0, 0⟩
def zs3Add (x y : ZSqrt3) : ZSqrt3 := ⟨x.p + y.p, x.q + y.q⟩
def zs3Neg (x : ZSqrt3) : ZSqrt3 := ⟨-x.p, -x.q⟩
def zs3Mul (x y : ZSqrt3) : ZSqrt3 := ⟨x.p * y.p + 3 * x.q * y.q, x.p * y.q + x.q * y.p⟩

noncomputable def zs3ToR (x : ZSqrt3) : ℝ :=
  (x.p : ℝ) + (x.q : ℝ) * Real.sqrt 3

private theorem zs3ToR_zero : zs3ToR zs3Zero = 0 := by
  simp only [zs3ToR, zs3Zero, Int.cast_zero, zero_mul, add_zero]

private theorem zs3ToR_add (x y : ZSqrt3) : zs3ToR (zs3Add x y) = zs3ToR x + zs3ToR y := by
  simp only [zs3ToR, zs3Add, Int.cast_add]; ring

private theorem zs3ToR_neg (x : ZSqrt3) : zs3ToR (zs3Neg x) = -zs3ToR x := by
  simp only [zs3ToR, zs3Neg, Int.cast_neg]; ring

private theorem zs3ToR_mul (x y : ZSqrt3) : zs3ToR (zs3Mul x y) = zs3ToR x * zs3ToR y := by
  simp only [zs3ToR, zs3Mul, Int.cast_add, Int.cast_mul, Int.cast_ofNat]
  have hSq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  calc (x.p : ℝ) * (y.p : ℝ) + 3 * (x.q : ℝ) * (y.q : ℝ) +
        ((x.p : ℝ) * (y.q : ℝ) + (x.q : ℝ) * (y.p : ℝ)) * Real.sqrt 3
      = (x.p : ℝ) * (y.p : ℝ) + (x.q : ℝ) * (y.q : ℝ) * Real.sqrt 3 ^ 2 +
        ((x.p : ℝ) * (y.q : ℝ) + (x.q : ℝ) * (y.p : ℝ)) * Real.sqrt 3 := by rw [hSq]; ring
    _ = ((x.p : ℝ) + (x.q : ℝ) * Real.sqrt 3) * ((y.p : ℝ) + (y.q : ℝ) * Real.sqrt 3) := by ring

def su3FOrdInt (a b c : ℕ) : ZSqrt3 :=
  match a, b, c with
  | 0, 1, 2 => ⟨2, 0⟩
  | 0, 3, 6 => ⟨1, 0⟩
  | 0, 4, 5 => ⟨-1, 0⟩
  | 1, 3, 5 => ⟨1, 0⟩
  | 1, 4, 6 => ⟨1, 0⟩
  | 2, 3, 4 => ⟨1, 0⟩
  | 2, 5, 6 => ⟨-1, 0⟩
  | 3, 4, 7 => ⟨0, 1⟩
  | 5, 6, 7 => ⟨0, 1⟩
  | _, _, _ => zs3Zero

def su3FInt (a b c : Fin 8) : ZSqrt3 :=
  if a.val < b.val then
    if b.val < c.val then su3FOrdInt a.val b.val c.val
    else if a.val < c.val then zs3Neg (su3FOrdInt a.val c.val b.val)
    else su3FOrdInt c.val a.val b.val
  else
    if a.val < c.val then zs3Neg (su3FOrdInt b.val a.val c.val)
    else if b.val < c.val then su3FOrdInt b.val c.val a.val
    else zs3Neg (su3FOrdInt c.val b.val a.val)

/-- Exact real `su(3)` Gell-Mann structure constants `f_{abc}` (`a, b, c : Fin 8`). -/
noncomputable def su3Struct (a b c : Fin 8) : ℝ :=
  (1 / 2 : ℝ) * zs3ToR (su3FInt a b c)

private def su3Sum8 (F : Fin 8 → ZSqrt3) : ZSqrt3 :=
  zs3Add
    (zs3Add (zs3Add (F 0) (F 1)) (zs3Add (F 2) (F 3)))
    (zs3Add (zs3Add (F 4) (F 5)) (zs3Add (F 6) (F 7)))

private theorem su3Sum8_toR (F : Fin 8 → ZSqrt3) :
    zs3ToR (su3Sum8 F) = ∑ x : Fin 8, zs3ToR (F x) := by
  rw [Fin.sum_univ_eight]
  simp only [su3Sum8, zs3ToR_add]
  ring

private theorem su3FInt_anti12 : ∀ a b c : Fin 8, su3FInt a b c = zs3Neg (su3FInt b a c) := by
  decide

private theorem su3FInt_anti23 : ∀ a b c : Fin 8, su3FInt a b c = zs3Neg (su3FInt a c b) := by
  decide

private theorem zs3_ext {x y : ZSqrt3} (hp : x.p = y.p) (hq : x.q = y.q) : x = y := by
  cases x; cases y; simp_all

private theorem zs3Neg_add (x y : ZSqrt3) : zs3Neg (zs3Add x y) = zs3Add (zs3Neg x) (zs3Neg y) := by
  apply zs3_ext <;> dsimp [zs3Add, zs3Neg] <;> omega

private theorem zs3Neg_mul (x y : ZSqrt3) : zs3Mul (zs3Neg x) y = zs3Neg (zs3Mul x y) := by
  apply zs3_ext <;> dsimp [zs3Mul, zs3Neg] <;> ring

private theorem zs3Neg_neg (x : ZSqrt3) : zs3Neg (zs3Neg x) = x := by
  apply zs3_ext <;> dsimp [zs3Neg] <;> omega

private theorem zs3Neg_zero : zs3Neg zs3Zero = zs3Zero := rfl

private theorem zs3Neg_eq_self (x : ZSqrt3) (h : x = zs3Neg x) : x = zs3Zero := by
  have hp := congrArg ZSqrt3.p h
  have hq := congrArg ZSqrt3.q h
  dsimp [zs3Neg] at hp hq
  apply zs3_ext <;> dsimp [zs3Zero] <;> omega

private theorem su3Sum8_neg (F : Fin 8 → ZSqrt3) :
    su3Sum8 (fun x => zs3Neg (F x)) = zs3Neg (su3Sum8 F) := by
  simp only [su3Sum8, zs3Neg_add]

private def zs3MulFast (x y : ZSqrt3) : ZSqrt3 :=
  if x = zs3Zero then zs3Zero
  else if y = zs3Zero then zs3Zero
  else zs3Mul x y

private theorem zs3MulFast_eq (x y : ZSqrt3) : zs3MulFast x y = zs3Mul x y := by
  unfold zs3MulFast
  split_ifs with hx hy
  · subst hx; simp [zs3Mul, zs3Zero]
  · subst hy; simp [zs3Mul, zs3Zero]
  · rfl

private def zs3AddFast (x y : ZSqrt3) : ZSqrt3 :=
  if x = zs3Zero then y
  else if y = zs3Zero then x
  else zs3Add x y

private theorem zs3AddFast_eq (x y : ZSqrt3) : zs3AddFast x y = zs3Add x y := by
  unfold zs3AddFast
  split_ifs with hx hy
  · subst hx; cases y; simp [zs3Add, zs3Zero]
  · subst hy; cases x; simp [zs3Add, zs3Zero]
  · rfl

private def su3JacTerm (a b c e : Fin 8) : ZSqrt3 :=
  su3Sum8 (fun x =>
    zs3Add
      (zs3Add (zs3Mul (su3FInt a b x) (su3FInt x c e))
              (zs3Mul (su3FInt b c x) (su3FInt x a e)))
      (zs3Mul (su3FInt c a x) (su3FInt x b e)))

private def su3JacFast (a b c e : Fin 8) : ZSqrt3 :=
  su3Sum8 (fun x =>
    zs3AddFast
      (zs3AddFast (zs3MulFast (su3FInt a b x) (su3FInt x c e))
                  (zs3MulFast (su3FInt b c x) (su3FInt x a e)))
      (zs3MulFast (su3FInt c a x) (su3FInt x b e)))

private theorem su3JacTerm_eq_fast (a b c e : Fin 8) :
    su3JacTerm a b c e = su3JacFast a b c e := by
  unfold su3JacTerm su3JacFast
  simp only [zs3AddFast_eq, zs3MulFast_eq]

private theorem zs3_jac_swap12 (u1 u2 u3 v1 v2 v3 : ZSqrt3)
    (h1 : u1 = zs3Neg v1) (h2 : u2 = zs3Neg v3) (h3 : u3 = zs3Neg v2) :
    zs3Add (zs3Add u1 u2) u3 = zs3Neg (zs3Add (zs3Add v1 v2) v3) := by
  subst h1; subst h2; subst h3
  apply zs3_ext <;> dsimp [zs3Add, zs3Neg] <;> omega

private theorem zs3_jac_swap23 (u1 u2 u3 v1 v2 v3 : ZSqrt3)
    (h1 : u1 = zs3Neg v3) (h2 : u2 = zs3Neg v2) (h3 : u3 = zs3Neg v1) :
    zs3Add (zs3Add u1 u2) u3 = zs3Neg (zs3Add (zs3Add v1 v2) v3) := by
  subst h1; subst h2; subst h3
  apply zs3_ext <;> dsimp [zs3Add, zs3Neg] <;> omega

private theorem su3JacTerm_swap12 (a b c e : Fin 8) :
    su3JacTerm b a c e = zs3Neg (su3JacTerm a b c e) := by
  unfold su3JacTerm
  rw [← su3Sum8_neg]
  congr 1
  funext x
  exact zs3_jac_swap12 _ _ _ _ _ _
    ((congrArg (fun t => zs3Mul t (su3FInt x c e)) (su3FInt_anti12 b a x)).trans (zs3Neg_mul _ _))
    ((congrArg (fun t => zs3Mul t (su3FInt x b e)) (su3FInt_anti12 a c x)).trans (zs3Neg_mul _ _))
    ((congrArg (fun t => zs3Mul t (su3FInt x a e)) (su3FInt_anti12 c b x)).trans (zs3Neg_mul _ _))

private theorem su3JacTerm_swap23 (a b c e : Fin 8) :
    su3JacTerm a c b e = zs3Neg (su3JacTerm a b c e) := by
  unfold su3JacTerm
  rw [← su3Sum8_neg]
  congr 1
  funext x
  exact zs3_jac_swap23 _ _ _ _ _ _
    ((congrArg (fun t => zs3Mul t (su3FInt x b e)) (su3FInt_anti12 a c x)).trans (zs3Neg_mul _ _))
    ((congrArg (fun t => zs3Mul t (su3FInt x a e)) (su3FInt_anti12 c b x)).trans (zs3Neg_mul _ _))
    ((congrArg (fun t => zs3Mul t (su3FInt x c e)) (su3FInt_anti12 b a x)).trans (zs3Neg_mul _ _))

private theorem su3JacTerm_zero_of_eq12 (a c e : Fin 8) : su3JacTerm a a c e = zs3Zero :=
  zs3Neg_eq_self _ (su3JacTerm_swap12 a a c e)

private theorem su3JacTerm_zero_of_eq23 (a b e : Fin 8) : su3JacTerm a b b e = zs3Zero :=
  zs3Neg_eq_self _ (su3JacTerm_swap23 a b b e)

private theorem su3JacTerm_of_swap12 {a b c e : Fin 8} (h : su3JacTerm b a c e = zs3Zero) :
    su3JacTerm a b c e = zs3Zero := by
  have h1 := (su3JacTerm_swap12 a b c e).symm.trans h
  have h2 := congrArg zs3Neg h1
  rwa [zs3Neg_neg, zs3Neg_zero] at h2

private theorem su3JacTerm_of_swap23 {a b c e : Fin 8} (h : su3JacTerm a c b e = zs3Zero) :
    su3JacTerm a b c e = zs3Zero := by
  have h1 := (su3JacTerm_swap23 a b c e).symm.trans h
  have h2 := congrArg zs3Neg h1
  rwa [zs3Neg_neg, zs3Neg_zero] at h2

private theorem su3JacFast_ord_0a : ∀ (b c e : Fin 8), 0 < b.val → b.val < c.val → b.val ≤ 2 →
    su3JacFast 0 b c e = zs3Zero := by decide

private theorem su3JacFast_ord_0b : ∀ (b c e : Fin 8), 2 < b.val → b.val < c.val →
    su3JacFast 0 b c e = zs3Zero := by decide

private theorem su3JacFast_ord_1 : ∀ (b c e : Fin 8), 1 < b.val → b.val < c.val →
    su3JacFast 1 b c e = zs3Zero := by decide

private theorem su3JacFast_ord_2 : ∀ (b c e : Fin 8), 2 < b.val → b.val < c.val →
    su3JacFast 2 b c e = zs3Zero := by decide

private theorem su3JacFast_ord_3 : ∀ (b c e : Fin 8), 3 < b.val → b.val < c.val →
    su3JacFast 3 b c e = zs3Zero := by decide

private theorem su3JacFast_ord_4 : ∀ (b c e : Fin 8), 4 < b.val → b.val < c.val →
    su3JacFast 4 b c e = zs3Zero := by decide

private theorem su3JacFast_ord_5 : ∀ (b c e : Fin 8), 5 < b.val → b.val < c.val →
    su3JacFast 5 b c e = zs3Zero := by decide

private theorem su3JacTerm_ord (a b c e : Fin 8) (hab : a.val < b.val) (hbc : b.val < c.val) :
    su3JacTerm a b c e = zs3Zero := by
  rw [su3JacTerm_eq_fast]
  rcases a with ⟨av, hav⟩
  dsimp only at hab
  have hlt : av < 6 := by have := c.isLt; omega
  rcases av with _ | _ | _ | _ | _ | _ | av
  · by_cases hb : b.val ≤ 2
    · exact su3JacFast_ord_0a b c e hab hbc hb
    · exact su3JacFast_ord_0b b c e (by omega) hbc
  · exact su3JacFast_ord_1 b c e hab hbc
  · exact su3JacFast_ord_2 b c e hab hbc
  · exact su3JacFast_ord_3 b c e hab hbc
  · exact su3JacFast_ord_4 b c e hab hbc
  · exact su3JacFast_ord_5 b c e hab hbc
  · omega

private theorem su3FInt_jacobi : ∀ a b c e : Fin 8,
    su3Sum8 (fun x =>
      zs3Add
        (zs3Add (zs3Mul (su3FInt a b x) (su3FInt x c e))
                (zs3Mul (su3FInt b c x) (su3FInt x a e)))
        (zs3Mul (su3FInt c a x) (su3FInt x b e))) = zs3Zero := by
  intro a b c e
  change su3JacTerm a b c e = zs3Zero
  by_cases hab : a = b
  · subst hab; exact su3JacTerm_zero_of_eq12 a c e
  by_cases hbc : b = c
  · subst hbc; exact su3JacTerm_zero_of_eq23 a b e
  by_cases hac : a = c
  · subst hac; exact su3JacTerm_of_swap12 (su3JacTerm_zero_of_eq23 b a e)
  have hne1 : a.val ≠ b.val := fun h => hab (Fin.ext h)
  have hne2 : b.val ≠ c.val := fun h => hbc (Fin.ext h)
  have hne3 : a.val ≠ c.val := fun h => hac (Fin.ext h)
  rcases lt_or_gt_of_ne hne1 with h1 | h1 <;>
  rcases lt_or_gt_of_ne hne2 with h2 | h2 <;>
  rcases lt_or_gt_of_ne hne3 with h3 | h3
  · exact su3JacTerm_ord a b c e h1 h2
  · omega
  · exact su3JacTerm_of_swap23 (su3JacTerm_ord a c b e h3 h2)
  · exact su3JacTerm_of_swap23 (su3JacTerm_of_swap12 (su3JacTerm_ord c a b e h3 h1))
  · exact su3JacTerm_of_swap12 (su3JacTerm_ord b a c e h1 h3)
  · exact su3JacTerm_of_swap12 (su3JacTerm_of_swap23 (su3JacTerm_ord b c a e h2 h3))
  · omega
  · exact su3JacTerm_of_swap12 (su3JacTerm_of_swap23 (su3JacTerm_of_swap12 (su3JacTerm_ord c b a e h2 h1)))

private theorem su2_isCompactLie : IsCompactLieStructure su2Struct := by
  refine ⟨?_, ?_, ?_⟩
  · intro a b c; fin_cases a <;> fin_cases b <;> fin_cases c <;> simp [su2Struct]
  · intro a b c; fin_cases a <;> fin_cases b <;> fin_cases c <;> simp [su2Struct]
  · intro a b c e
    rw [Fin.sum_univ_three]
    fin_cases a <;> fin_cases b <;> fin_cases c <;> fin_cases e <;> simp [su2Struct]

private theorem su3_isCompactLie : IsCompactLieStructure su3Struct := by
  refine ⟨?_, ?_, ?_⟩
  · intro a b c
    unfold su3Struct
    rw [su3FInt_anti12 a b c, zs3ToR_neg]
    ring
  · intro a b c
    unfold su3Struct
    rw [su3FInt_anti23 a b c, zs3ToR_neg]
    ring
  · intro a b c e
    have hZero := congrArg zs3ToR (su3FInt_jacobi a b c e)
    rw [su3Sum8_toR, zs3ToR_zero] at hZero
    have hScale :
        ∑ x : Fin 8,
          (su3Struct a b x * su3Struct x c e + su3Struct b c x * su3Struct x a e +
            su3Struct c a x * su3Struct x b e) =
        (1 / 4 : ℝ) * ∑ x : Fin 8, zs3ToR
          (zs3Add
            (zs3Add (zs3Mul (su3FInt a b x) (su3FInt x c e))
                    (zs3Mul (su3FInt b c x) (su3FInt x a e)))
            (zs3Mul (su3FInt c a x) (su3FInt x b e))) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun x _ => ?_
      simp only [su3Struct, zs3ToR_add, zs3ToR_mul]
      ring
    rw [hScale, hZero, mul_zero]

/-- BRST variation `s c^a = -g κ ∑_{b,e} f^{bea} c^b c^e` (canonical `κ = 1/2`). -/
def brstSC {n d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (g κ : ℝ)
    (c : Fin d → Grassmann n) (a : Fin d) : Grassmann n :=
  gSmul (-(g * κ)) (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (c b) (c e)))

/-- BRST variation `s A^a = ∂ c^a + g ∑_{b,e} f^{bea} A^b c^e`. -/
def brstSA {n d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (g : ℝ)
    (A c dc : Fin d → Grassmann n) (a : Fin d) : Grassmann n :=
  gAdd (dc a) (gSmul g (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (A b) (c e))))

/-- BRST variation `s (∂ c^a) = -g κ ∑_{b,e} f^{bea} ((∂ c^b) c^e + c^b (∂ c^e))`. -/
def brstSDc {n d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (g κ : ℝ)
    (c dc : Fin d → Grassmann n) (a : Fin d) : Grassmann n :=
  gSmul (-(g * κ))
    (gSum fun b => gSum fun e =>
      gSmul (f b e a) (gAdd (gMul (dc b) (c e)) (gMul (c b) (dc e))))

/-- BRST variation `s c̄^a = B^a`. -/
def brstSCbar {n d : ℕ} (B : Fin d → Grassmann n) (a : Fin d) : Grassmann n :=
  B a

/-- BRST variation `s B^a = 0`. -/
def brstSB {n d : ℕ} (_ : Fin d) : Grassmann n :=
  gZero n

/-- BRST variation of the field strength `s F^a = g ∑_{b,e} f^{bea} F^b c^e`. -/
def brstSF {n d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (g : ℝ)
    (F c : Fin d → Grassmann n) (a : Fin d) : Grassmann n :=
  gSmul g (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (F b) (c e)))

/-- Second BRST variation `s² c^a` via the graded Leibniz rule on odd ghosts `c`. -/
def brstS2C {n d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (g κ : ℝ)
    (c : Fin d → Grassmann n) (a : Fin d) : Grassmann n :=
  gSmul (-(g * κ))
    (gSum fun b => gSum fun e =>
      gSmul (f b e a) (gSub (gMul (brstSC f g κ c b) (c e)) (gMul (c b) (brstSC f g κ c e))))

/-- Second BRST variation `s² A^a` via the full graded Leibniz rule `s(A^b c^e) = (s A^b) c^e + α(A^b) (s c^e)`. -/
def brstS2A {n d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (g κ : ℝ)
    (A c dc : Fin d → Grassmann n) (a : Fin d) : Grassmann n :=
  gAdd (brstSDc f g κ c dc a)
    (gSmul g
      (gSum fun b => gSum fun e =>
        gSmul (f b e a)
          (gAdd (gMul (brstSA f g A c dc b) (c e)) (gMul (gParity (A b)) (brstSC f g κ c e)))))

/-- BRST variation `s ℒ_YM = -(1/4) ∑_a ((s F^a) F^a + F^a (s F^a))`. -/
noncomputable def brstSLym {n d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (g : ℝ)
    (F c : Fin d → Grassmann n) : Grassmann n :=
  gSmul (-(1 / 4 : ℝ))
    (gSum fun a => gAdd (gMul (brstSF f g F c a) (F a)) (gMul (F a) (brstSF f g F c a)))

/-- Full graded-Leibniz second BRST variation `s(s Ψ)` of
    `s Ψ = ∑_a (B^a (divA^a + (ξ/2) B^a) - c̄^a s(divA^a))`, retaining all `(s B^a)` terms,
    parity involutions `α(B^a)` and `α(c̄^a)`, and `- α(c̄^a) (s² divA^a)`. -/
noncomputable def brstS2GaugeFix {n d : ℕ} (xi : ℝ)
    (B cbar divA sDivA s2DivA : Fin d → Grassmann n) : Grassmann n :=
  gSum fun a =>
    gSub
      (gAdd
        (gMul (brstSB a) (gAdd (divA a) (gSmul (xi / 2) (B a))))
        (gMul (gParity (B a)) (gAdd (sDivA a) (gSmul (xi / 2) (brstSB a)))))
      (gAdd
        (gMul (brstSCbar B a) (sDivA a))
        (gMul (gParity (cbar a)) (s2DivA a)))

/-- Total BRST variation `s ℒ_eff = s ℒ_YM + s(s Ψ)` of the gauge-fixed Yang-Mills Lagrangian. -/
noncomputable def brstSLeff {n d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (g xi : ℝ)
    (A c dc B cbar F : Fin d → Grassmann n) : Grassmann n :=
  gAdd (brstSLym f g F c)
    (brstS2GaugeFix xi B cbar A (brstSA f g A c dc) (brstS2A f g (1 / 2) A c dc))

/-- Broken-Jacobi antisymmetric 3-index control table on `Fin 3` (`f_{010} = 1`, `f_{022} = 1`). -/
def brokenJacobiStruct (a b c : Fin 3) : ℝ :=
  match a.val, b.val, c.val with
  | 0, 1, 0 => 1
  | 1, 0, 0 => -1
  | 0, 2, 2 => 1
  | 2, 0, 2 => -1
  | _, _, _ => 0

private theorem brstSC_isEven {n d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (g κ : ℝ)
    (c : Fin d → Grassmann n) (hc : ∀ a, gIsOdd (c a)) (a : Fin d) :
    gIsEven (brstSC f g κ c a) := by
  unfold gIsEven brstSC
  rw [gParity_smul, gSum_parity]
  congr 1
  refine gSum_congr _ _ fun b => ?_
  rw [gSum_parity]
  refine gSum_congr _ _ fun e => ?_
  rw [gParity_smul, gParity_mul, hc b, hc e, gNeg_mul, gMul_neg, gNeg_neg]

private theorem brstS2C_eq_zero_of_lie {n d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (g : ℝ)
    (hLie : IsCompactLieStructure f) (c : Fin d → Grassmann n) (hc : ∀ a, gIsOdd (c a))
    (a : Fin d) :
    brstS2C f g (1 / 2) c a = gZero n := by
  obtain ⟨hAnti12, _, hJac⟩ := hLie
  have hSwap : ∀ b e : Fin d,
      gMul (c b) (brstSC f g (1 / 2) c e) = gMul (brstSC f g (1 / 2) c e) (c b) :=
    fun b e => (gEven_mul_comm _ _ (brstSC_isEven f g (1 / 2) c hc e)).symm
  have hDouble :
      (gSum fun b => gSum fun e =>
        gSmul (f b e a) (gSub (gMul (brstSC f g (1 / 2) c b) (c e))
                              (gMul (c b) (brstSC f g (1 / 2) c e)))) =
      gAdd
        (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (brstSC f g (1 / 2) c b) (c e)))
        (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (brstSC f g (1 / 2) c b) (c e))) := by
    have hSplit :
        (gSum fun b => gSum fun e =>
          gSmul (f b e a) (gSub (gMul (brstSC f g (1 / 2) c b) (c e))
                                (gMul (c b) (brstSC f g (1 / 2) c e)))) =
        gAdd
          (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (brstSC f g (1 / 2) c b) (c e)))
          (gSum fun b => gSum fun e => gSmul (f b e a) (gNeg (gMul (c b) (brstSC f g (1 / 2) c e)))) := by
      rw [← gSum_add]
      refine gSum_congr _ _ fun b => ?_
      rw [← gSum_add]
      refine gSum_congr _ _ fun e => ?_
      simp only [gSub, gSmul_add]
    rw [hSplit]
    congr 1
    rw [gSum_comm]
    refine gSum_congr _ _ fun b => gSum_congr _ _ fun e => ?_
    rw [hSwap e b, hAnti12 e b a, gNeg_smul, gSmul_neg, gNeg_neg]
  have hCubeZero :
      (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (brstSC f g (1 / 2) c b) (c e))) =
        gZero n := by
    let T : Grassmann n :=
      gSum fun p => gSum fun q => gSum fun e =>
        gSmul (∑ b : Fin d, f p q b * f b e a) (gMul (gMul (c p) (c q)) (c e))
    have hReduce :
        (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (brstSC f g (1 / 2) c b) (c e))) =
          gSmul (-(g * (1 / 2 : ℝ))) T := by
      dsimp only [T]
      have hStep1 :
          (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (brstSC f g (1 / 2) c b) (c e))) =
          gSmul (-(g * (1 / 2 : ℝ)))
            (gSum fun b => gSum fun e => gSum fun p => gSum fun q =>
              gSmul (f p q b * f b e a) (gMul (gMul (c p) (c q)) (c e))) := by
        rw [← gSum_smul]
        refine gSum_congr _ _ fun b => ?_
        rw [← gSum_smul]
        refine gSum_congr _ _ fun e => ?_
        unfold brstSC
        rw [gSmul_mul, gSmul_smul, mul_comm (f b e a), ← gSmul_smul]
        congr 1
        rw [gSum_mul_right, ← gSum_smul]
        refine gSum_congr _ _ fun p => ?_
        rw [gSum_mul_right, ← gSum_smul]
        refine gSum_congr _ _ fun q => ?_
        rw [gSmul_mul, gSmul_smul, mul_comm (f b e a)]
      rw [hStep1]
      congr 1
      calc (gSum fun b => gSum fun e => gSum fun p => gSum fun q =>
              gSmul (f p q b * f b e a) (gMul (gMul (c p) (c q)) (c e)))
          = gSum fun e => gSum fun b => gSum fun p => gSum fun q =>
              gSmul (f p q b * f b e a) (gMul (gMul (c p) (c q)) (c e)) := gSum_comm _
        _ = gSum fun e => gSum fun p => gSum fun b => gSum fun q =>
              gSmul (f p q b * f b e a) (gMul (gMul (c p) (c q)) (c e)) :=
            gSum_congr _ _ fun e => gSum_comm _
        _ = gSum fun p => gSum fun e => gSum fun b => gSum fun q =>
              gSmul (f p q b * f b e a) (gMul (gMul (c p) (c q)) (c e)) := gSum_comm _
        _ = gSum fun p => gSum fun e => gSum fun q => gSum fun b =>
              gSmul (f p q b * f b e a) (gMul (gMul (c p) (c q)) (c e)) :=
            gSum_congr _ _ fun p => gSum_congr _ _ fun e => gSum_comm _
        _ = gSum fun p => gSum fun q => gSum fun e => gSum fun b =>
              gSmul (f p q b * f b e a) (gMul (gMul (c p) (c q)) (c e)) :=
            gSum_congr _ _ fun p => gSum_comm _
        _ = gSum fun p => gSum fun q => gSum fun e =>
              gSmul (∑ b : Fin d, f p q b * f b e a) (gMul (gMul (c p) (c q)) (c e)) :=
            gSum_congr _ _ fun p => gSum_congr _ _ fun q => gSum_congr _ _ fun e =>
              gSum_scalar _ _
    have hCycle : ∀ p q e : Fin d,
        gMul (gMul (c q) (c e)) (c p) = gMul (gMul (c p) (c q)) (c e) := by
      intro p q e
      have hEvenQE : gIsEven (gMul (c q) (c e)) := by
        unfold gIsEven
        rw [gParity_mul, hc q, hc e, gNeg_mul, gMul_neg, gNeg_neg]
      rw [gEven_mul_comm _ _ hEvenQE, ← gMul_assoc]
    have hT2 : T = gSum fun p => gSum fun q => gSum fun e =>
        gSmul (∑ b : Fin d, f q e b * f b p a) (gMul (gMul (c p) (c q)) (c e)) := by
      symm
      calc (gSum fun p => gSum fun q => gSum fun e =>
              gSmul (∑ b : Fin d, f q e b * f b p a) (gMul (gMul (c p) (c q)) (c e)))
          = gSum fun p => gSum fun q => gSum fun e =>
              gSmul (∑ b : Fin d, f q e b * f b p a) (gMul (gMul (c q) (c e)) (c p)) :=
            gSum_congr _ _ fun p => gSum_congr _ _ fun q => gSum_congr _ _ fun e => by
              rw [hCycle p q e]
        _ = gSum fun q => gSum fun p => gSum fun e =>
              gSmul (∑ b : Fin d, f q e b * f b p a) (gMul (gMul (c q) (c e)) (c p)) :=
            gSum_comm _
        _ = gSum fun q => gSum fun e => gSum fun p =>
              gSmul (∑ b : Fin d, f q e b * f b p a) (gMul (gMul (c q) (c e)) (c p)) :=
            gSum_congr _ _ fun q => gSum_comm _
        _ = T := rfl
    have hT3 : T = gSum fun p => gSum fun q => gSum fun e =>
        gSmul (∑ b : Fin d, f e p b * f b q a) (gMul (gMul (c p) (c q)) (c e)) := by
      symm
      calc (gSum fun p => gSum fun q => gSum fun e =>
              gSmul (∑ b : Fin d, f e p b * f b q a) (gMul (gMul (c p) (c q)) (c e)))
          = gSum fun p => gSum fun q => gSum fun e =>
              gSmul (∑ b : Fin d, f e p b * f b q a) (gMul (gMul (c e) (c p)) (c q)) :=
            gSum_congr _ _ fun p => gSum_congr _ _ fun q => gSum_congr _ _ fun e => by
              rw [← hCycle e p q]
        _ = gSum fun p => gSum fun e => gSum fun q =>
              gSmul (∑ b : Fin d, f e p b * f b q a) (gMul (gMul (c e) (c p)) (c q)) :=
            gSum_congr _ _ fun p => gSum_comm _
        _ = gSum fun e => gSum fun p => gSum fun q =>
              gSmul (∑ b : Fin d, f e p b * f b q a) (gMul (gMul (c e) (c p)) (c q)) :=
            gSum_comm _
        _ = T := rfl
    have h3T : gAdd (gAdd T T) T = gZero n := by
      conv_lhs =>
        arg 1
        arg 2
        rw [hT2]
      conv_lhs =>
        arg 2
        rw [hT3]
      dsimp only [T]
      rw [← gSum_add, ← gSum_add]
      have hInner :
          (gSum fun p => gAdd
            (gAdd
              (gSum fun q => gSum fun e =>
                gSmul (∑ b : Fin d, f p q b * f b e a) (gMul (gMul (c p) (c q)) (c e)))
              (gSum fun q => gSum fun e =>
                gSmul (∑ b : Fin d, f q e b * f b p a) (gMul (gMul (c p) (c q)) (c e))))
            (gSum fun q => gSum fun e =>
              gSmul (∑ b : Fin d, f e p b * f b q a) (gMul (gMul (c p) (c q)) (c e)))) =
          gSum fun _ : Fin d => gZero n := by
        refine gSum_congr _ _ fun p => ?_
        rw [← gSum_add, ← gSum_add]
        have hQ :
            (gSum fun q => gAdd
              (gAdd
                (gSum fun e =>
                  gSmul (∑ b : Fin d, f p q b * f b e a) (gMul (gMul (c p) (c q)) (c e)))
                (gSum fun e =>
                  gSmul (∑ b : Fin d, f q e b * f b p a) (gMul (gMul (c p) (c q)) (c e))))
              (gSum fun e =>
                gSmul (∑ b : Fin d, f e p b * f b q a) (gMul (gMul (c p) (c q)) (c e)))) =
            gSum fun _ : Fin d => gZero n := by
          refine gSum_congr _ _ fun q => ?_
          rw [← gSum_add, ← gSum_add]
          have hE :
              (gSum fun e => gAdd
                (gAdd
                  (gSmul (∑ b : Fin d, f p q b * f b e a) (gMul (gMul (c p) (c q)) (c e)))
                  (gSmul (∑ b : Fin d, f q e b * f b p a) (gMul (gMul (c p) (c q)) (c e))))
                (gSmul (∑ b : Fin d, f e p b * f b q a) (gMul (gMul (c p) (c q)) (c e)))) =
              gSum fun _ : Fin d => gZero n := by
            refine gSum_congr _ _ fun e => ?_
            rw [← gAdd_smul, ← gAdd_smul, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib,
              hJac p q e a, gZero_smul]
          rw [hE, gSum_zero]
        rw [hQ, gSum_zero]
      rw [hInner, gSum_zero]
    have hTZ : T = gZero n := gThree_smul_eq_zero T h3T
    rw [hReduce, hTZ, gSmul_zero]
  unfold brstS2C
  rw [hDouble, hCubeZero, gZero_add, gSmul_zero]

private theorem brstS2A_eq_zero_of_lie {n d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (g : ℝ)
    (hLie : IsCompactLieStructure f) (A c dc : Fin d → Grassmann n)
    (hA : ∀ a, gIsEven (A a)) (hc : ∀ a, gIsOdd (c a)) (hdc : ∀ a, gIsOdd (dc a))
    (a : Fin d) :
    brstS2A f g (1 / 2) A c dc a = gZero n := by
  obtain ⟨hAnti12, _, hJac⟩ := hLie
  have hSDcSimplify :
      brstSDc f g (1 / 2) c dc a =
        gNeg (gSmul g (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (dc b) (c e)))) := by
    unfold brstSDc
    have hSplit :
        (gSum fun b => gSum fun e =>
          gSmul (f b e a) (gAdd (gMul (dc b) (c e)) (gMul (c b) (dc e)))) =
        gAdd
          (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (dc b) (c e)))
          (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (dc b) (c e))) := by
      have h1 :
          (gSum fun b => gSum fun e =>
            gSmul (f b e a) (gAdd (gMul (dc b) (c e)) (gMul (c b) (dc e)))) =
          gAdd
            (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (dc b) (c e)))
            (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (c b) (dc e))) := by
        rw [← gSum_add]
        refine gSum_congr _ _ fun b => ?_
        rw [← gSum_add]
        refine gSum_congr _ _ fun e => gSmul_add _ _ _
      rw [h1]
      congr 1
      rw [gSum_comm]
      refine gSum_congr _ _ fun b => gSum_congr _ _ fun e => ?_
      rw [gOdd_mul_anticomm (c e) (dc b) (hc e) (hdc b), hAnti12 e b a, gNeg_smul, gSmul_neg,
        gNeg_neg]
    rw [hSplit]
    set X := gSum fun b => gSum fun e => gSmul (f b e a) (gMul (dc b) (c e))
    have h2X : gAdd X X = gSmul 2 X := by
      have hEq : (2 : ℝ) = 1 + 1 := by norm_num
      rw [hEq, gAdd_smul, gOne_smul]
    rw [h2X, gSmul_smul]
    have hCoeff : -(g * (1 / 2 : ℝ)) * 2 = -g := by ring
    rw [hCoeff, gNeg_smul]
  have hMainSplit :
      gSmul g
        (gSum fun b => gSum fun e =>
          gSmul (f b e a) (gAdd (gMul (brstSA f g A c dc b) (c e)) (gMul (gParity (A b)) (brstSC f g (1 / 2) c e)))) =
      gAdd
        (gSmul g (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (dc b) (c e))))
        (gSmul (g * g)
          (gAdd
            (gSum fun p => gSum fun q => gSum fun e =>
              gSmul (∑ b : Fin d, f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))))
            (gSmul (-(1 / 2 : ℝ))
              (gSum fun p => gSum fun q => gSum fun e =>
                gSmul (∑ b : Fin d, f p b a * f q e b) (gMul (A p) (gMul (c q) (c e))))))) := by
    have hSplit1 :
        (gSum fun b => gSum fun e =>
          gSmul (f b e a) (gAdd (gMul (brstSA f g A c dc b) (c e)) (gMul (gParity (A b)) (brstSC f g (1 / 2) c e)))) =
        gAdd
          (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (dc b) (c e)))
          (gAdd
            (gSum fun b => gSum fun e =>
              gSmul (f b e a)
                (gMul (gSmul g (gSum fun p => gSum fun q => gSmul (f p q b) (gMul (A p) (c q)))) (c e)))
            (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (A b) (brstSC f g (1 / 2) c e)))) := by
      rw [← gSum_add, ← gSum_add]
      refine gSum_congr _ _ fun b => ?_
      rw [← gSum_add, ← gSum_add]
      refine gSum_congr _ _ fun e => ?_
      unfold brstSA
      rw [hA b, gAdd_mul, gSmul_add, gSmul_add, gAdd_assoc]
    rw [hSplit1, gSmul_add]
    congr 1
    rw [gSmul_add, gSmul_add]
    congr 1
    · have hTerm1 :
          (gSum fun b => gSum fun e =>
            gSmul (f b e a)
              (gMul (gSmul g (gSum fun p => gSum fun q => gSmul (f p q b) (gMul (A p) (c q)))) (c e))) =
          gSmul g
            (gSum fun p => gSum fun q => gSum fun e =>
              gSmul (∑ b : Fin d, f p q b * f b e a) (gMul (A p) (gMul (c q) (c e)))) := by
        have hStep :
            (gSum fun b => gSum fun e =>
              gSmul (f b e a)
                (gMul (gSmul g (gSum fun p => gSum fun q => gSmul (f p q b) (gMul (A p) (c q)))) (c e))) =
            gSmul g
              (gSum fun b => gSum fun e => gSum fun p => gSum fun q =>
                gSmul (f p q b * f b e a) (gMul (A p) (gMul (c q) (c e)))) := by
          rw [← gSum_smul (r := g) (f := fun b => gSum fun e => gSum fun p => gSum fun q =>
            gSmul (f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))))]
          refine gSum_congr _ _ fun b => ?_
          rw [← gSum_smul (r := g) (f := fun e => gSum fun p => gSum fun q =>
            gSmul (f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))))]
          refine gSum_congr _ _ fun e => ?_
          rw [gSmul_mul, gSmul_smul, mul_comm (f b e a), ← gSmul_smul]
          congr 1
          rw [gSum_mul_right, ← gSum_smul]
          refine gSum_congr _ _ fun p => ?_
          rw [gSum_mul_right, ← gSum_smul]
          refine gSum_congr _ _ fun q => ?_
          rw [gSmul_mul, gSmul_smul, mul_comm (f b e a), gMul_assoc]
        rw [hStep]
        congr 1
        calc (gSum fun b => gSum fun e => gSum fun p => gSum fun q =>
                gSmul (f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))))
            = gSum fun e => gSum fun b => gSum fun p => gSum fun q =>
                gSmul (f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))) := gSum_comm _
          _ = gSum fun e => gSum fun p => gSum fun b => gSum fun q =>
                gSmul (f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))) :=
              gSum_congr _ _ fun e => gSum_comm _
          _ = gSum fun p => gSum fun e => gSum fun b => gSum fun q =>
                gSmul (f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))) := gSum_comm _
          _ = gSum fun p => gSum fun e => gSum fun q => gSum fun b =>
                gSmul (f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))) :=
              gSum_congr _ _ fun p => gSum_congr _ _ fun e => gSum_comm _
          _ = gSum fun p => gSum fun q => gSum fun e => gSum fun b =>
                gSmul (f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))) :=
              gSum_congr _ _ fun p => gSum_comm _
          _ = gSum fun p => gSum fun q => gSum fun e =>
                gSmul (∑ b : Fin d, f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))) :=
              gSum_congr _ _ fun p => gSum_congr _ _ fun q => gSum_congr _ _ fun e =>
                gSum_scalar _ _
      rw [hTerm1, gSmul_smul]
    · have hTerm2 :
          (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (A b) (brstSC f g (1 / 2) c e))) =
          gSmul (-(g * (1 / 2 : ℝ)))
            (gSum fun p => gSum fun q => gSum fun e =>
              gSmul (∑ b : Fin d, f p b a * f q e b) (gMul (A p) (gMul (c q) (c e)))) := by
        rw [← gSum_smul]
        refine gSum_congr _ _ fun p => ?_
        have hStep :
            (gSum fun b => gSmul (f p b a) (gMul (A p) (brstSC f g (1 / 2) c b))) =
            gSmul (-(g * (1 / 2 : ℝ)))
              (gSum fun b => gSum fun q => gSum fun e =>
                gSmul (f p b a * f q e b) (gMul (A p) (gMul (c q) (c e)))) := by
          rw [← gSum_smul]
          refine gSum_congr _ _ fun b => ?_
          unfold brstSC
          rw [gMul_smul, gSmul_smul, mul_comm (f p b a), ← gSmul_smul]
          congr 1
          rw [gSum_mul_left, ← gSum_smul]
          refine gSum_congr _ _ fun q => ?_
          rw [gSum_mul_left, ← gSum_smul]
          refine gSum_congr _ _ fun e => ?_
          rw [gMul_smul, gSmul_smul]
        rw [hStep]
        congr 1
        calc (gSum fun b => gSum fun q => gSum fun e =>
                gSmul (f p b a * f q e b) (gMul (A p) (gMul (c q) (c e))))
            = gSum fun q => gSum fun b => gSum fun e =>
                gSmul (f p b a * f q e b) (gMul (A p) (gMul (c q) (c e))) := gSum_comm _
          _ = gSum fun q => gSum fun e => gSum fun b =>
                gSmul (f p b a * f q e b) (gMul (A p) (gMul (c q) (c e))) :=
              gSum_congr _ _ fun q => gSum_comm _
          _ = gSum fun q => gSum fun e =>
                gSmul (∑ b : Fin d, f p b a * f q e b) (gMul (A p) (gMul (c q) (c e))) :=
              gSum_congr _ _ fun q => gSum_congr _ _ fun e => gSum_scalar _ _
      rw [hTerm2, gSmul_smul, gSmul_smul]
      congr 1
      ring
  have hQuadZero :
      gAdd
        (gSum fun p => gSum fun q => gSum fun e =>
          gSmul (∑ b : Fin d, f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))))
        (gSmul (-(1 / 2 : ℝ))
          (gSum fun p => gSum fun q => gSum fun e =>
            gSmul (∑ b : Fin d, f p b a * f q e b) (gMul (A p) (gMul (c q) (c e))))) =
      gZero n := by
    let S1 : Grassmann n :=
      gSum fun p => gSum fun q => gSum fun e =>
        gSmul (∑ b : Fin d, f p q b * f b e a) (gMul (A p) (gMul (c q) (c e)))
    let S2 : Grassmann n :=
      gSum fun p => gSum fun q => gSum fun e =>
        gSmul (∑ b : Fin d, f p b a * f q e b) (gMul (A p) (gMul (c q) (c e)))
    have hS1Swap :
        S1 = gSum fun p => gSum fun q => gSum fun e =>
          gSmul (∑ b : Fin d, f e p b * f b q a) (gMul (A p) (gMul (c q) (c e))) := by
      dsimp only [S1]
      refine gSum_congr _ _ fun p => ?_
      rw [gSum_comm]
      refine gSum_congr _ _ fun q => gSum_congr _ _ fun e => ?_
      rw [gOdd_mul_anticomm (c e) (c q) (hc e) (hc q), gMul_neg, gSmul_neg, ← gNeg_smul]
      congr 1
      rw [← Finset.sum_neg_distrib]
      refine Finset.sum_congr rfl fun b _ => ?_
      rw [hAnti12 p e b]
      ring
    have hS2Sign :
        gSmul (-1 : ℝ) S2 =
          gSum fun p => gSum fun q => gSum fun e =>
            gSmul (∑ b : Fin d, f q e b * f b p a) (gMul (A p) (gMul (c q) (c e))) := by
      dsimp only [S2]
      rw [← gSum_smul]
      refine gSum_congr _ _ fun p => ?_
      rw [← gSum_smul]
      refine gSum_congr _ _ fun q => ?_
      rw [← gSum_smul]
      refine gSum_congr _ _ fun e => ?_
      rw [gSmul_smul]
      congr 1
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun b _ => ?_
      rw [hAnti12 p b a]
      ring
    have hDoubleZero : gAdd (gAdd S1 (gSmul (-(1 / 2 : ℝ)) S2)) (gAdd S1 (gSmul (-(1 / 2 : ℝ)) S2)) = gZero n := by
      have hRearr :
          gAdd (gAdd S1 (gSmul (-(1 / 2 : ℝ)) S2)) (gAdd S1 (gSmul (-(1 / 2 : ℝ)) S2)) =
          gAdd (gAdd S1 S1) (gSmul (-1 : ℝ) S2) := by
        have hHalf2 : gAdd (gSmul (-(1 / 2 : ℝ)) S2) (gSmul (-(1 / 2 : ℝ)) S2) = gSmul (-1 : ℝ) S2 := by
          rw [← gAdd_smul]
          congr 1
          norm_num
        rw [← hHalf2]
        rw [gAdd_assoc, gAdd_assoc]
        congr 1
        rw [← gAdd_assoc (gSmul _ S2) S1, gAdd_comm (gSmul _ S2) S1, gAdd_assoc]
      rw [hRearr]
      conv_lhs =>
        arg 1
        arg 2
        rw [hS1Swap]
      rw [hS2Sign]
      dsimp only [S1]
      rw [← gSum_add, ← gSum_add]
      have hAllZero :
          (gSum fun p => gAdd
            (gAdd
              (gSum fun q => gSum fun e =>
                gSmul (∑ b : Fin d, f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))))
              (gSum fun q => gSum fun e =>
                gSmul (∑ b : Fin d, f e p b * f b q a) (gMul (A p) (gMul (c q) (c e)))))
            (gSum fun q => gSum fun e =>
              gSmul (∑ b : Fin d, f q e b * f b p a) (gMul (A p) (gMul (c q) (c e))))) =
          gSum fun _ : Fin d => gZero n := by
        refine gSum_congr _ _ fun p => ?_
        rw [← gSum_add, ← gSum_add]
        have hQ :
            (gSum fun q => gAdd
              (gAdd
                (gSum fun e =>
                  gSmul (∑ b : Fin d, f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))))
                (gSum fun e =>
                  gSmul (∑ b : Fin d, f e p b * f b q a) (gMul (A p) (gMul (c q) (c e)))))
              (gSum fun e =>
                gSmul (∑ b : Fin d, f q e b * f b p a) (gMul (A p) (gMul (c q) (c e))))) =
            gSum fun _ : Fin d => gZero n := by
          refine gSum_congr _ _ fun q => ?_
          rw [← gSum_add, ← gSum_add]
          have hE :
              (gSum fun e => gAdd
                (gAdd
                  (gSmul (∑ b : Fin d, f p q b * f b e a) (gMul (A p) (gMul (c q) (c e))))
                  (gSmul (∑ b : Fin d, f e p b * f b q a) (gMul (A p) (gMul (c q) (c e)))))
                (gSmul (∑ b : Fin d, f q e b * f b p a) (gMul (A p) (gMul (c q) (c e))))) =
              gSum fun _ : Fin d => gZero n := by
            refine gSum_congr _ _ fun e => ?_
            rw [← gAdd_smul, ← gAdd_smul, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
            have hJ : (∑ b : Fin d, (f p q b * f b e a + f e p b * f b q a + f q e b * f b p a)) = 0 := by
              rw [← hJac p q e a]
              refine Finset.sum_congr rfl fun b _ => by ring
            rw [hJ, gZero_smul]
          rw [hE, gSum_zero]
        rw [hQ, gSum_zero]
      rw [hAllZero, gSum_zero]
    exact gTwo_smul_eq_zero _ hDoubleZero
  unfold brstS2A
  rw [hSDcSimplify, hMainSplit, hQuadZero, gSmul_zero, gAdd_zero, gAdd_comm, gAdd_neg]

private theorem brstSLym_eq_zero_of_lie {n d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (g : ℝ)
    (hLie : IsCompactLieStructure f) (F c : Fin d → Grassmann n)
    (hF : ∀ a, gIsEven (F a)) :
    brstSLym f g F c = gZero n := by
  obtain ⟨hAnti12, hAnti23, _⟩ := hLie
  have hAnti13 : ∀ a b e : Fin d, f b e a = -f a e b := fun a b e => by
    calc f b e a = -f b a e := hAnti23 b e a
      _ = -(-f a b e) := by rw [hAnti12 b a e]
      _ = f a b e := by ring
      _ = -f a e b := hAnti23 a b e
  have hSumZero :
      (gSum fun a => gSum fun b => gSum fun e =>
        gSmul (f b e a) (gMul (gMul (F b) (c e)) (F a))) = gZero n := by
    let S : Grassmann n :=
      gSum fun a => gSum fun b => gSum fun e =>
        gSmul (f b e a) (gMul (gMul (F b) (c e)) (F a))
    have hNegS : S = gNeg S := by
      dsimp only [S]
      conv_lhs => rw [gSum_comm]
      rw [← gSum_neg]
      refine gSum_congr _ _ fun a => ?_
      rw [← gSum_neg]
      refine gSum_congr _ _ fun b => ?_
      rw [← gSum_neg]
      refine gSum_congr _ _ fun e => ?_
      have hComm : gMul (gMul (F a) (c e)) (F b) = gMul (gMul (F b) (c e)) (F a) := by
        calc gMul (gMul (F a) (c e)) (F b)
            = gMul (F b) (gMul (F a) (c e)) := (gEven_mul_comm (F b) _ (hF b)).symm
          _ = gMul (gMul (F b) (F a)) (c e) := (gMul_assoc _ _ _).symm
          _ = gMul (gMul (F a) (F b)) (c e) := by rw [gEven_mul_comm (F b) (F a) (hF b)]
          _ = gMul (F a) (gMul (F b) (c e)) := gMul_assoc _ _ _
          _ = gMul (gMul (F b) (c e)) (F a) := gEven_mul_comm (F a) _ (hF a)
      rw [hComm, hAnti13 b a e, gNeg_smul]
    apply gTwo_smul_eq_zero S
    conv_lhs => arg 2; rw [hNegS]
    exact gAdd_neg S
  unfold brstSLym
  have hFactor :
      (gSum fun a => gAdd (gMul (brstSF f g F c a) (F a)) (gMul (F a) (brstSF f g F c a))) =
      gSmul (2 * g)
        (gSum fun a => gSum fun b => gSum fun e =>
          gSmul (f b e a) (gMul (gMul (F b) (c e)) (F a))) := by
    have hEq2 : ∀ a,
        gAdd (gMul (brstSF f g F c a) (F a)) (gMul (F a) (brstSF f g F c a)) =
        gSmul (2 * g) (gSum fun b => gSum fun e => gSmul (f b e a) (gMul (gMul (F b) (c e)) (F a))) := by
      intro a
      rw [gEven_mul_comm (F a) _ (hF a)]
      have hTwo : ∀ x : Grassmann n, gAdd x x = gSmul 2 x := fun x => by
        have h : (2 : ℝ) = 1 + 1 := by norm_num
        rw [h, gAdd_smul, gOne_smul]
      rw [hTwo]
      unfold brstSF
      rw [gSmul_mul, gSmul_smul, gSum_mul_right]
      congr 1
      refine gSum_congr _ _ fun b => ?_
      rw [gSum_mul_right]
      refine gSum_congr _ _ fun e => gSmul_mul _ _ _
    rw [gSum_congr _ _ hEq2, gSum_smul]
  rw [hFactor, hSumZero, gSmul_zero, gSmul_zero]

private theorem brstS2GaugeFix_eq_zero {n d : ℕ} (xi : ℝ)
    (B cbar divA sDivA s2DivA : Fin d → Grassmann n)
    (hB : ∀ a, gIsEven (B a)) (hcbar : ∀ a, gIsOdd (cbar a))
    (hs2DivA : ∀ a, s2DivA a = gZero n) :
    brstS2GaugeFix xi B cbar divA sDivA s2DivA = gZero n := by
  unfold brstS2GaugeFix
  have hTerm : ∀ a : Fin d,
      gSub
        (gAdd
          (gMul (brstSB a) (gAdd (divA a) (gSmul (xi / 2) (B a))))
          (gMul (gParity (B a)) (gAdd (sDivA a) (gSmul (xi / 2) (brstSB a)))))
        (gAdd
          (gMul (brstSCbar B a) (sDivA a))
          (gMul (gParity (cbar a)) (s2DivA a))) =
      gZero n := by
    intro a
    unfold brstSB brstSCbar gSub
    rw [hB a, hcbar a, hs2DivA a, gZero_mul, gZero_add, gSmul_zero, gAdd_zero,
      gNeg_mul, gMul_zero, gNeg_zero n, gAdd_zero, gAdd_neg]
  rw [gSum_congr _ _ hTerm, gSum_zero]

/-- Headline Theorem 2 (Non-Abelian BRST Nilpotency `s² = 0` and Effective Lagrangian Invariance):
    1. Exact compact Lie structure axioms (total antisymmetry + Jacobi identity) for both `su(2)`
       (`ε_{abc}`) and `su(3)` (exact Gell-Mann `f_{abc}` over `ℤ[√3]`).
    2. For every compact Lie structure `f`, coupling `g`, gauge parameter `ξ`, and Grassmann-valued
       fields `(A, c, ∂c, B, c̄, F)` of canonical parity, exact algebraic nilpotency `s² c = 0`,
       `s² A = 0` (consuming `gIsEven A`), full graded-Leibniz gauge-fixing nilpotency `s(s Ψ) = 0`
       (consuming `gIsEven B`, `gIsOdd c̄`, and `s² A = 0`), and exact BRST invariance
       `s ℒ_eff = s ℒ_YM + s(s Ψ) = 0`.
    3. Explicit negative controls: replacing the ghost factor `1/2 → 1` breaks `s² A = 0` on `su(2)`,
       and breaking the Jacobi identity breaks `s² c = 0`. -/
theorem thm_brst_nonabelian_nilpotency_and_effective_lagrangian :
    IsCompactLieStructure su2Struct ∧
    IsCompactLieStructure su3Struct ∧
    (∀ (n d : ℕ) (f : Fin d → Fin d → Fin d → ℝ) (g xi : ℝ),
      IsCompactLieStructure f →
      ∀ (A c dc B cbar F : Fin d → Grassmann n),
        (∀ a, gIsEven (A a)) →
        (∀ a, gIsOdd (c a)) →
        (∀ a, gIsOdd (dc a)) →
        (∀ a, gIsEven (B a)) →
        (∀ a, gIsOdd (cbar a)) →
        (∀ a, gIsEven (F a)) →
        (∀ a, brstS2C f g (1 / 2) c a = gZero n) ∧
        (∀ a, brstS2A f g (1 / 2) A c dc a = gZero n) ∧
        brstS2GaugeFix xi B cbar A (brstSA f g A c dc) (brstS2A f g (1 / 2) A c dc) = gZero n ∧
        brstSLym f g F c = gZero n ∧
        brstSLeff f g xi A c dc B cbar F = gZero n) ∧
    (∃ (A c dc : Fin 3 → Grassmann 3),
      (∀ a, gIsEven (A a)) ∧ (∀ a, gIsOdd (c a)) ∧ (∀ a, gIsOdd (dc a)) ∧
      brstS2A su2Struct 1 1 A c dc ⟨1, by decide⟩ ≠ gZero 3) ∧
    (∃ (c : Fin 3 → Grassmann 3),
      (∀ a, gIsOdd (c a)) ∧
      brstS2C brokenJacobiStruct 1 (1 / 2) c ⟨2, by decide⟩ ≠ gZero 3) := by
  refine ⟨su2_isCompactLie, su3_isCompactLie, ?_, ?_, ?_⟩
  · intro n d f g xi hLie A c dc B cbar F hA hc hdc hB hcbar hF
    have hS2A := brstS2A_eq_zero_of_lie f g hLie A c dc hA hc hdc
    have hS2GF := brstS2GaugeFix_eq_zero xi B cbar A (brstSA f g A c dc)
      (brstS2A f g (1 / 2) A c dc) hB hcbar hS2A
    have hSLym := brstSLym_eq_zero_of_lie f g hLie F c hF
    refine ⟨brstS2C_eq_zero_of_lie f g hLie c hc, hS2A, hS2GF, hSLym, ?_⟩
    unfold brstSLeff
    rw [hSLym, hS2GF, gZero_add]
  · let A : Fin 3 → Grassmann 3 := fun a => if a.val = 0 then gOne 3 else gZero 3
    let c : Fin 3 → Grassmann 3 := fun a => gGen a
    let dc : Fin 3 → Grassmann 3 := fun _ => gZero 3
    refine ⟨A, c, dc, ?_, fun a => gGen_isOdd a, fun _ => (gParity_zero 3).trans (gNeg_zero 3).symm, ?_⟩
    · intro a
      dsimp only [A, gIsEven]
      split_ifs
      · exact gParity_one 3
      · exact gParity_zero 3
    · intro hEq
      have hIntEq := congrArg (fun x => gInt (gMul x (gGen ⟨2, by decide⟩))) hEq
      have hRhs : gInt (gMul (gZero 3) (gGen ⟨2, by decide⟩)) = 0 := by
        rw [gZero_mul, gInt_zero]
      have hLhs : gInt (gMul (brstS2A su2Struct 1 1 A c dc ⟨1, by decide⟩) (gGen ⟨2, by decide⟩)) = 1 := by
        norm_num [brstS2A, brstSDc, brstSA, brstSC, gSum, gSumAux, su2Struct, A, c, dc,
          gGen, gOne, gZero, gParity, gMul, gAdd, gSub, gNeg, gSmul, gInt]
      linarith
  · let c : Fin 3 → Grassmann 3 := fun a => gGen a
    refine ⟨c, fun a => gGen_isOdd a, ?_⟩
    intro hEq
    have hIntEq := congrArg gInt hEq
    have hRhs : gInt (gZero 3) = 0 := gInt_zero 3
    have hLhs : gInt (brstS2C brokenJacobiStruct 1 (1 / 2) c ⟨2, by decide⟩) = 1 := by
      norm_num [brstS2C, brstSC, gSum, gSumAux, brokenJacobiStruct, c,
        gGen, gOne, gZero, gParity, gMul, gAdd, gSub, gNeg, gSmul, gInt]
    linarith

/-! ## Section 3: Kugo-Ojima Quartet Cohomology `H⁰(Q_B)` and Wess-Zumino Consistency -/

/-- Indefinite Krein metric `η` on the 7-dimensional gauge-ghost Fock space
    `{|0⟩, |T₁⟩, |T₂⟩, |L⟩, |S⟩, |c⟩, |c̄⟩}`: positive definite on physical modes `0,1,2`,
    hyperbolic null pairing on `(L, S) = (3, 4)` and `(c, c̄) = (5, 6)`. -/
def koEta : Matrix (Fin 7) (Fin 7) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => 1
    | 2, 2 => 1
    | 3, 4 => 1
    | 4, 3 => 1
    | 5, 6 => 1
    | 6, 5 => 1
    | _, _ => 0

/-- Nilpotent BRST charge `Q_B` on the 7-state Fock space: `Q_B |L⟩ = |c⟩`, `Q_B |c̄⟩ = |S⟩`. -/
def koQB : Matrix (Fin 7) (Fin 7) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 5, 3 => 1
    | 4, 6 => 1
    | _, _ => 0

/-- Kugo-Ojima quartet homotopy operator `K`: `K |c⟩ = |L⟩`, `K |S⟩ = |c̄⟩`. -/
def koK : Matrix (Fin 7) (Fin 7) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 3, 5 => 1
    | 6, 4 => 1
    | _, _ => 0

/-- Projector onto the 4-state unphysical Kugo-Ojima quartet `{|L⟩, |S⟩, |c⟩, |c̄⟩}`. -/
def koPQuartet : Matrix (Fin 7) (Fin 7) ℝ :=
  Matrix.of fun i j =>
    if i = j ∧ 3 ≤ i.val then 1 else 0

/-- Projector onto the 3-state physical Hilbert space `{|0⟩, |T₁⟩, |T₂⟩}`. -/
def koPPhys : Matrix (Fin 7) (Fin 7) ℝ :=
  Matrix.of fun i j =>
    if i = j ∧ i.val < 3 then 1 else 0

/-- Krein indefinite inner product squared norm `⟨v | η | v⟩`. -/
def koKreinNorm (v : Fin 7 → ℝ) : ℝ :=
  ∑ i : Fin 7, ∑ j : Fin 7, v i * koEta i j * v j

/-- Timelike polarization vector `|a_0⟩ = |L⟩ - |S⟩` carrying strictly negative Krein norm `-2`. -/
def koTimelikeState : Fin 7 → ℝ := fun i =>
  match i.val with
  | 3 => 1
  | 4 => -1
  | _ => 0

/-- Lie bracket `[α, β]^e = ∑_{a,b} f_{ab}^e α^a β^b` on gauge parameters `Fin d → ℝ`. -/
def lieBracket {d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (α β : Fin d → ℝ) (e : Fin d) : ℝ :=
  ∑ a : Fin d, ∑ b : Fin d, f a b e * α a * β b

/-- Linear 1-cochain anomaly functional `G(α) = ∑_a α^a A_a`. -/
def wzAnomalyFunctional {d : ℕ} (A : Fin d → ℝ) (α : Fin d → ℝ) : ℝ :=
  ∑ a : Fin d, α a * A a

/-- Bilinear gauge variation `δ_α G(β) = ∑_{a,b} α^a β^b (δ_a A_b)`. -/
def wzAnomalyVariation {d : ℕ} (dA : Fin d → Fin d → ℝ) (α β : Fin d → ℝ) : ℝ :=
  ∑ a : Fin d, ∑ b : Fin d, α a * β b * dA a b

private theorem sum_basis_mul {d : ℕ} (p : Fin d) (g : Fin d → ℝ) :
    (∑ a : Fin d, (if a = p then (1 : ℝ) else 0) * g a) = g p := by
  have h1 : (∑ a : Fin d, (if a = p then (1 : ℝ) else 0) * g a) =
      (if p = p then (1 : ℝ) else 0) * g p :=
    Finset.sum_eq_single p
      (fun a _ hap => by rw [ite_eq_right hap, zero_mul])
      (fun hp => absurd (Finset.mem_univ p) hp)
  rw [h1, ite_eq_left rfl, one_mul]

private theorem wzAnomalyVariation_basis {d : ℕ} (dA : Fin d → Fin d → ℝ) (p q : Fin d) :
    wzAnomalyVariation dA (fun i => if i = p then 1 else 0) (fun i => if i = q then 1 else 0) =
      dA p q := by
  unfold wzAnomalyVariation
  have hInner : ∀ a : Fin d,
      (∑ b : Fin d, (if a = p then (1 : ℝ) else 0) * (if b = q then (1 : ℝ) else 0) * dA a b) =
      (if a = p then (1 : ℝ) else 0) * (∑ b : Fin d, (if b = q then (1 : ℝ) else 0) * dA a b) := by
    intro a
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun b _ => by ring
  rw [Finset.sum_congr rfl fun a _ => hInner a,
    sum_basis_mul p (fun a => ∑ b : Fin d, (if b = q then (1 : ℝ) else 0) * dA a b),
    sum_basis_mul q (fun b => dA p b)]

private theorem lieBracket_basis {d : ℕ} (f : Fin d → Fin d → Fin d → ℝ) (p q e : Fin d) :
    lieBracket f (fun i => if i = p then 1 else 0) (fun i => if i = q then 1 else 0) e =
      f p q e := by
  unfold lieBracket
  have hInner : ∀ a : Fin d,
      (∑ b : Fin d, f a b e * (if a = p then (1 : ℝ) else 0) * (if b = q then (1 : ℝ) else 0)) =
      (if a = p then (1 : ℝ) else 0) * (∑ b : Fin d, (if b = q then (1 : ℝ) else 0) * f a b e) := by
    intro a
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun b _ => by ring
  rw [Finset.sum_congr rfl fun a _ => hInner a,
    sum_basis_mul p (fun a => ∑ b : Fin d, (if b = q then (1 : ℝ) else 0) * f a b e),
    sum_basis_mul q (fun b => f p b e)]

private theorem wzFunctional_iff_component {d : ℕ} (f : Fin d → Fin d → Fin d → ℝ)
    (A : Fin d → ℝ) (dA : Fin d → Fin d → ℝ) :
    (∀ α β : Fin d → ℝ,
      wzAnomalyVariation dA α β - wzAnomalyVariation dA β α =
        wzAnomalyFunctional A (lieBracket f α β)) ↔
      (∀ a b : Fin d, dA a b - dA b a = ∑ e : Fin d, f a b e * A e) := by
  constructor
  · intro hFunc a b
    have hTest := hFunc (fun i => if i = a then 1 else 0) (fun i => if i = b then 1 else 0)
    rw [wzAnomalyVariation_basis dA a b, wzAnomalyVariation_basis dA b a] at hTest
    unfold wzAnomalyFunctional at hTest
    have hRhs :
        (∑ e : Fin d,
          lieBracket f (fun i => if i = a then 1 else 0) (fun i => if i = b then 1 else 0) e * A e) =
        ∑ e : Fin d, f a b e * A e :=
      Finset.sum_congr rfl fun e _ => by rw [lieBracket_basis f a b e]
    rw [hRhs] at hTest
    exact hTest
  · intro hComp α β
    unfold wzAnomalyVariation wzAnomalyFunctional lieBracket
    have hSwap :
        (∑ a : Fin d, ∑ b : Fin d, β a * α b * dA a b) =
        ∑ a : Fin d, ∑ b : Fin d, α a * β b * dA b a := by
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => by ring
    have hLhs :
        (∑ a : Fin d, ∑ b : Fin d, α a * β b * dA a b) -
          (∑ a : Fin d, ∑ b : Fin d, β a * α b * dA a b) =
        ∑ a : Fin d, ∑ b : Fin d, α a * β b * (dA a b - dA b a) := by
      rw [hSwap, sub_eq_add_neg, ← Finset.sum_neg_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun a _ => ?_
      rw [← Finset.sum_neg_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun b _ => by ring
    have hRhs :
        (∑ e : Fin d, (∑ a : Fin d, ∑ b : Fin d, f a b e * α a * β b) * A e) =
        ∑ a : Fin d, ∑ b : Fin d, α a * β b * (∑ e : Fin d, f a b e * A e) := by
      have hDist :
          (∑ e : Fin d, (∑ a : Fin d, ∑ b : Fin d, f a b e * α a * β b) * A e) =
          ∑ e : Fin d, ∑ a : Fin d, ∑ b : Fin d, α a * β b * (f a b e * A e) := by
        refine Finset.sum_congr rfl fun e _ => ?_
        rw [Finset.sum_mul]
        refine Finset.sum_congr rfl fun a _ => ?_
        rw [Finset.sum_mul]
        refine Finset.sum_congr rfl fun b _ => by ring
      rw [hDist]
      calc (∑ e : Fin d, ∑ a : Fin d, ∑ b : Fin d, α a * β b * (f a b e * A e))
          = ∑ a : Fin d, ∑ e : Fin d, ∑ b : Fin d, α a * β b * (f a b e * A e) := Finset.sum_comm
        _ = ∑ a : Fin d, ∑ b : Fin d, ∑ e : Fin d, α a * β b * (f a b e * A e) :=
            Finset.sum_congr rfl fun a _ => Finset.sum_comm
        _ = ∑ a : Fin d, ∑ b : Fin d, α a * β b * (∑ e : Fin d, f a b e * A e) :=
            Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => by rw [← Finset.mul_sum]
    rw [hLhs, hRhs]
    refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
    rw [hComp a b]

/-- Chevalley-Eilenberg BRST coboundary `s (∑_a c^a A_a)` of a 1-cochain anomaly functional
    with basis ghosts `c^a = θ_a ∈ Λ(ℝ^d)` and gauge variations `dA b a = δ_b A_a`. -/
noncomputable def wzBRSTCoboundary {d : ℕ} (f : Fin d → Fin d → Fin d → ℝ)
    (A : Fin d → ℝ) (dA : Fin d → Fin d → ℝ) : Grassmann d :=
  gSum fun a =>
    gSub
      (gMul (brstSC f 1 (1 / 2) gGen a) (gSmul (A a) (gOne d)))
      (gMul (gGen a) (gSum fun b => gSmul (dA b a) (gGen b)))

private theorem wzBRSTCoboundary_eq_half_form {d : ℕ} (f : Fin d → Fin d → Fin d → ℝ)
    (hAnti12 : ∀ a b c : Fin d, f a b c = -f b a c)
    (A : Fin d → ℝ) (dA : Fin d → Fin d → ℝ) :
    wzBRSTCoboundary f A dA =
      gSum fun a => gSum fun b =>
        gSmul ((1 / 2 : ℝ) * (dA a b - dA b a - ∑ e : Fin d, f a b e * A e))
          (gMul (gGen a) (gGen b)) := by
  unfold wzBRSTCoboundary brstSC gSub
  have hTerm1 :
      (gSum fun e =>
        gMul (gSmul (-(1 * (1 / 2 : ℝ)))
          (gSum fun a => gSum fun b => gSmul (f a b e) (gMul (gGen a) (gGen b))))
          (gSmul (A e) (gOne d))) =
      gSum fun a => gSum fun b =>
        gSmul (-(1 / 2 : ℝ) * ∑ e : Fin d, f a b e * A e) (gMul (gGen a) (gGen b)) := by
    have hInner :
        (gSum fun e =>
          gMul (gSmul (-(1 * (1 / 2 : ℝ)))
            (gSum fun a => gSum fun b => gSmul (f a b e) (gMul (gGen a) (gGen b))))
            (gSmul (A e) (gOne d))) =
        gSum fun e => gSum fun a => gSum fun b =>
          gSmul (-(1 / 2 : ℝ) * (f a b e * A e)) (gMul (gGen a) (gGen b)) := by
      refine gSum_congr _ _ fun e => ?_
      rw [gMul_smul, gMul_one, gSmul_smul, ← gSum_smul]
      refine gSum_congr _ _ fun a => ?_
      rw [← gSum_smul]
      refine gSum_congr _ _ fun b => ?_
      rw [gSmul_smul]
      congr 1
      ring
    rw [hInner]
    calc (gSum fun e => gSum fun a => gSum fun b =>
            gSmul (-(1 / 2 : ℝ) * (f a b e * A e)) (gMul (gGen a) (gGen b)))
        = gSum fun a => gSum fun e => gSum fun b =>
            gSmul (-(1 / 2 : ℝ) * (f a b e * A e)) (gMul (gGen a) (gGen b)) := gSum_comm _
      _ = gSum fun a => gSum fun b => gSum fun e =>
            gSmul (-(1 / 2 : ℝ) * (f a b e * A e)) (gMul (gGen a) (gGen b)) :=
          gSum_congr _ _ fun a => gSum_comm _
      _ = gSum fun a => gSum fun b =>
            gSmul (-(1 / 2 : ℝ) * ∑ e : Fin d, f a b e * A e) (gMul (gGen a) (gGen b)) :=
          gSum_congr _ _ fun a => gSum_congr _ _ fun b => by
            rw [gSum_scalar, Finset.mul_sum]
  have hTerm2 :
      (gSum fun a => gNeg (gMul (gGen a) (gSum fun b => gSmul (dA b a) (gGen b)))) =
      gSum fun a => gSum fun b =>
        gSmul ((1 / 2 : ℝ) * (dA a b - dA b a)) (gMul (gGen a) (gGen b)) := by
    let U : Grassmann d :=
      gSum fun a => gSum fun b => gSmul (-dA b a) (gMul (gGen a) (gGen b))
    have hU : (gSum fun a => gNeg (gMul (gGen a) (gSum fun b => gSmul (dA b a) (gGen b)))) = U := by
      dsimp only [U]
      refine gSum_congr _ _ fun a => ?_
      rw [gSum_mul_left, ← gSum_neg]
      refine gSum_congr _ _ fun b => ?_
      rw [gMul_smul, ← gNeg_smul]
    have hUSwap : U = gSum fun a => gSum fun b => gSmul (dA a b) (gMul (gGen a) (gGen b)) := by
      dsimp only [U]
      rw [gSum_comm]
      refine gSum_congr _ _ fun a => gSum_congr _ _ fun b => ?_
      rw [gOdd_mul_anticomm (gGen b) (gGen a) (gGen_isOdd b) (gGen_isOdd a), gSmul_neg,
        ← gNeg_smul, neg_neg]
    rw [hU]
    have hHalf : U = gSmul (1 / 2 : ℝ) (gAdd U U) := by
      have h2 : gAdd U U = gSmul 2 U := by
        have h : (2 : ℝ) = 1 + 1 := by norm_num
        rw [h, gAdd_smul, gOne_smul]
      rw [h2, gSmul_smul]
      have h1 : (1 / 2 : ℝ) * 2 = 1 := by norm_num
      rw [h1, gOne_smul]
    rw [hHalf]
    conv_lhs => arg 2; arg 1; rw [hUSwap]
    dsimp only [U]
    rw [← gSum_add, ← gSum_smul]
    refine gSum_congr _ _ fun a => ?_
    rw [← gSum_add, ← gSum_smul]
    refine gSum_congr _ _ fun b => ?_
    rw [← gAdd_smul, gSmul_smul, ← sub_eq_add_neg]
  rw [gSum_add, hTerm1, hTerm2, ← gSum_add]
  refine gSum_congr _ _ fun a => ?_
  rw [← gSum_add]
  refine gSum_congr _ _ fun b => ?_
  rw [← gAdd_smul]
  congr 1
  have _ := hAnti12
  ring

private theorem gDeriv_gen_pair {d : ℕ} (p q a b : Fin d) (hpq : p ≠ q) :
    gDeriv q (gDeriv p (gMul (gGen a) (gGen b))) =
      gAdd
        (if p = a ∧ q = b then gOne d else gZero d)
        (if q = a ∧ p = b then gNeg (gOne d) else gZero d) := by
  rw [gDeriv_leibniz, gDeriv_gen, gDeriv_gen, gGen_isOdd a, gDeriv_add]
  by_cases hpa : p = a <;> by_cases hpb : p = b
  · subst hpa; subst hpb
    have hqne : q ≠ p := hpq.symm
    simp only [↓reduceIte, gOne_mul, gMul_one, gDeriv_neg, gDeriv_gen, hqne, and_false, false_and,
      gNeg_zero, gZero_add]
  · subst hpa
    by_cases hqb : q = b
    · subst hqb
      simp only [hpb, ↓reduceIte, gOne_mul, gMul_zero, gDeriv_gen, gDeriv_zero, and_self,
        and_false, gAdd_zero]
    · simp only [hpb, hqb, ↓reduceIte, gOne_mul, gMul_zero, gDeriv_gen, gDeriv_zero, and_false,
        gAdd_zero]
  · subst hpb
    by_cases hqa : q = a
    · subst hqa
      simp only [hpa, ↓reduceIte, gZero_mul, gMul_one, gDeriv_zero, gDeriv_neg, gDeriv_gen,
        false_and, and_self, gZero_add]
    · simp only [hpa, hqa, ↓reduceIte, gZero_mul, gMul_one, gDeriv_zero, gDeriv_neg, gDeriv_gen,
        false_and, gNeg_zero, gZero_add]
  · simp only [hpa, hpb, ↓reduceIte, gZero_mul, gMul_zero, gDeriv_zero, false_and, and_false,
      gZero_add]

private theorem sum_fin7 (f : Fin 7 → ℝ) :
    ∑ i : Fin 7, f i = f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 := by
  rw [Fin.sum_univ_castSucc, Fin.sum_univ_castSucc, Fin.sum_univ_castSucc,
    Fin.sum_univ_castSucc, Fin.sum_univ_castSucc, Fin.sum_univ_castSucc, Fin.sum_univ_one]
  rfl

private theorem ko_norm_formula (v : Fin 7 → ℝ) :
    koKreinNorm v = (v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + 2 * v 3 * v 4 + 2 * v 5 * v 6 := by
  unfold koKreinNorm koEta
  simp only [sum_fin7, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
  norm_num
  ring

private theorem ko_qb_mulVec (v : Fin 7 → ℝ) :
    (koQB.mulVec v 0 = 0) ∧
    (koQB.mulVec v 1 = 0) ∧
    (koQB.mulVec v 2 = 0) ∧
    (koQB.mulVec v 3 = 0) ∧
    (koQB.mulVec v 4 = v 6) ∧
    (koQB.mulVec v 5 = v 3) ∧
    (koQB.mulVec v 6 = 0) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
    (simp only [Matrix.mulVec, dotProduct, sum_fin7, koQB, Matrix.of_apply];
      norm_num)

private def koEtaZ (i j : Fin 7) : ℤ :=
  match i.val, j.val with
  | 0, 0 => 1 | 1, 1 => 1 | 2, 2 => 1
  | 3, 4 => 1 | 4, 3 => 1 | 5, 6 => 1 | 6, 5 => 1
  | _, _ => 0

private def koQBZ (i j : Fin 7) : ℤ :=
  match i.val, j.val with
  | 5, 3 => 1 | 4, 6 => 1 | _, _ => 0

private def koKZ (i j : Fin 7) : ℤ :=
  match i.val, j.val with
  | 3, 5 => 1 | 6, 4 => 1 | _, _ => 0

private def koPQuartetZ (i j : Fin 7) : ℤ :=
  if i = j ∧ 3 ≤ i.val then 1 else 0

private def koPPhysZ (i j : Fin 7) : ℤ :=
  if i = j ∧ i.val < 3 then 1 else 0

private def sum7Z (f : Fin 7 → ℤ) : ℤ :=
  f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6

private theorem sum7Z_cast (f : Fin 7 → ℤ) :
    (sum7Z f : ℝ) = ∑ k : Fin 7, (f k : ℝ) := by
  rw [sum_fin7]
  simp only [sum7Z, Int.cast_add]

private theorem koEta_eq_cast (i j : Fin 7) : koEta i j = (koEtaZ i j : ℝ) := by
  unfold koEta koEtaZ
  simp only [Matrix.of_apply]
  rcases i with ⟨a, _⟩
  rcases j with ⟨b, _⟩
  dsimp only
  rcases a with _ | _ | _ | _ | _ | _ | _ | a <;>
  rcases b with _ | _ | _ | _ | _ | _ | _ | b <;>
  simp only [Int.cast_one, Int.cast_zero]

private theorem koQB_eq_cast (i j : Fin 7) : koQB i j = (koQBZ i j : ℝ) := by
  unfold koQB koQBZ
  simp only [Matrix.of_apply]
  rcases i with ⟨a, _⟩
  rcases j with ⟨b, _⟩
  dsimp only
  rcases a with _ | _ | _ | _ | _ | _ | _ | a <;>
  rcases b with _ | _ | _ | _ | _ | _ | _ | b <;>
  simp only [Int.cast_one, Int.cast_zero]

private theorem koK_eq_cast (i j : Fin 7) : koK i j = (koKZ i j : ℝ) := by
  unfold koK koKZ
  simp only [Matrix.of_apply]
  rcases i with ⟨a, _⟩
  rcases j with ⟨b, _⟩
  dsimp only
  rcases a with _ | _ | _ | _ | _ | _ | _ | a <;>
  rcases b with _ | _ | _ | _ | _ | _ | _ | b <;>
  simp only [Int.cast_one, Int.cast_zero]

private theorem koPQuartet_eq_cast (i j : Fin 7) : koPQuartet i j = (koPQuartetZ i j : ℝ) := by
  unfold koPQuartet koPQuartetZ
  simp only [Matrix.of_apply]
  split_ifs <;> simp only [Int.cast_one, Int.cast_zero]

private theorem koPPhys_eq_cast (i j : Fin 7) : koPPhys i j = (koPPhysZ i j : ℝ) := by
  unfold koPPhys koPPhysZ
  simp only [Matrix.of_apply]
  split_ifs <;> simp only [Int.cast_one, Int.cast_zero]

private theorem koEtaZ_symm : ∀ i j : Fin 7, koEtaZ j i = koEtaZ i j := by decide

private theorem koEtaZ_sq : ∀ i j : Fin 7,
    sum7Z (fun k => koEtaZ i k * koEtaZ k j) = if i = j then 1 else 0 := by decide

private theorem koQBZ_sq : ∀ i j : Fin 7,
    sum7Z (fun k => koQBZ i k * koQBZ k j) = 0 := by decide

private theorem koQBZ_krein_herm : ∀ i j : Fin 7,
    sum7Z (fun k => koQBZ k i * koEtaZ k j) = sum7Z (fun k => koEtaZ i k * koQBZ k j) := by decide

private theorem koQBZ_homotopy : ∀ i j : Fin 7,
    sum7Z (fun k => koQBZ i k * koKZ k j) + sum7Z (fun k => koKZ i k * koQBZ k j) =
      koPQuartetZ i j := by decide

private theorem koPZ_sum : ∀ i j : Fin 7,
    koPPhysZ i j + koPQuartetZ i j = if i = j then 1 else 0 := by decide

private theorem koEta_symm : koEtaᵀ = koEta := by
  ext i j
  rw [Matrix.transpose_apply, koEta_eq_cast, koEta_eq_cast, koEtaZ_symm]

private theorem koEta_sq : koEta * koEta = 1 := by
  ext i j
  rw [Matrix.mul_apply, Matrix.one_apply]
  have h := congrArg (Int.cast : ℤ → ℝ) (koEtaZ_sq i j)
  rw [sum7Z_cast] at h
  have hL : ∑ k : Fin 7, koEta i k * koEta k j = ∑ k : Fin 7, ((koEtaZ i k * koEtaZ k j : ℤ) : ℝ) :=
    Finset.sum_congr rfl fun k _ => by rw [koEta_eq_cast, koEta_eq_cast, Int.cast_mul]
  rw [hL, h]
  split_ifs <;> simp only [Int.cast_one, Int.cast_zero]

private theorem koQB_sq : koQB * koQB = 0 := by
  ext i j
  rw [Matrix.mul_apply, Matrix.zero_apply]
  have h := congrArg (Int.cast : ℤ → ℝ) (koQBZ_sq i j)
  rw [sum7Z_cast, Int.cast_zero] at h
  have hL : ∑ k : Fin 7, koQB i k * koQB k j = ∑ k : Fin 7, ((koQBZ i k * koQBZ k j : ℤ) : ℝ) :=
    Finset.sum_congr rfl fun k _ => by rw [koQB_eq_cast, koQB_eq_cast, Int.cast_mul]
  rw [hL, h]

private theorem koQB_krein_herm : koQBᵀ * koEta = koEta * koQB := by
  ext i j
  rw [Matrix.mul_apply, Matrix.mul_apply]
  have h := congrArg (Int.cast : ℤ → ℝ) (koQBZ_krein_herm i j)
  rw [sum7Z_cast, sum7Z_cast] at h
  have hL : ∑ k : Fin 7, koQBᵀ i k * koEta k j = ∑ k : Fin 7, ((koQBZ k i * koEtaZ k j : ℤ) : ℝ) :=
    Finset.sum_congr rfl fun k _ => by
      rw [Matrix.transpose_apply, koQB_eq_cast, koEta_eq_cast, Int.cast_mul]
  have hR : ∑ k : Fin 7, koEta i k * koQB k j = ∑ k : Fin 7, ((koEtaZ i k * koQBZ k j : ℤ) : ℝ) :=
    Finset.sum_congr rfl fun k _ => by
      rw [koEta_eq_cast, koQB_eq_cast, Int.cast_mul]
  rw [hL, hR, h]

private theorem koQB_homotopy : koQB * koK + koK * koQB = koPQuartet := by
  ext i j
  rw [Matrix.add_apply, Matrix.mul_apply, Matrix.mul_apply, koPQuartet_eq_cast]
  have h := congrArg (Int.cast : ℤ → ℝ) (koQBZ_homotopy i j)
  rw [Int.cast_add, sum7Z_cast, sum7Z_cast] at h
  have h1 : ∑ k : Fin 7, koQB i k * koK k j = ∑ k : Fin 7, ((koQBZ i k * koKZ k j : ℤ) : ℝ) :=
    Finset.sum_congr rfl fun k _ => by rw [koQB_eq_cast, koK_eq_cast, Int.cast_mul]
  have h2 : ∑ k : Fin 7, koK i k * koQB k j = ∑ k : Fin 7, ((koKZ i k * koQBZ k j : ℤ) : ℝ) :=
    Finset.sum_congr rfl fun k _ => by rw [koK_eq_cast, koQB_eq_cast, Int.cast_mul]
  rw [h1, h2, h]

private theorem koP_sum : koPPhys + koPQuartet = 1 := by
  ext i j
  rw [Matrix.add_apply, Matrix.one_apply, koPPhys_eq_cast, koPQuartet_eq_cast, ← Int.cast_add,
    koPZ_sum]
  split_ifs <;> simp only [Int.cast_one, Int.cast_zero]

private theorem ko_homotopy_mulVec (v : Fin 7 → ℝ) (hv : koQB.mulVec v = 0) :
    koPQuartet.mulVec v = koQB.mulVec (koK.mulVec v) := by
  funext i
  have h1 : koPQuartet.mulVec v i = ∑ j : Fin 7, (koQB * koK + koK * koQB) i j * v j := by
    rw [koQB_homotopy]; rfl
  rw [h1]
  have h2 : ∑ j : Fin 7, (koQB * koK + koK * koQB) i j * v j =
      (∑ j : Fin 7, (koQB * koK) i j * v j) + (∑ j : Fin 7, (koK * koQB) i j * v j) := by
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [Matrix.add_apply, add_mul]
  rw [h2]
  have hA : ∑ j : Fin 7, (koQB * koK) i j * v j = koQB.mulVec (koK.mulVec v) i := by
    simp only [Matrix.mul_apply, Matrix.mulVec, dotProduct, Finset.sum_mul, Finset.mul_sum]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun j _ => by ring
  have hB : ∑ j : Fin 7, (koK * koQB) i j * v j = koK.mulVec (koQB.mulVec v) i := by
    simp only [Matrix.mul_apply, Matrix.mulVec, dotProduct, Finset.sum_mul, Finset.mul_sum]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun j _ => by ring
  have hZ : koK.mulVec (koQB.mulVec v) i = 0 := by
    rw [hv]
    simp only [Matrix.mulVec, dotProduct, Pi.zero_apply, mul_zero, Finset.sum_const_zero]
  rw [hA, hB, hZ, add_zero]

private theorem koTimelikeState_eval :
    koTimelikeState 0 = 0 ∧ koTimelikeState 1 = 0 ∧ koTimelikeState 2 = 0 ∧
    koTimelikeState 3 = 1 ∧ koTimelikeState 4 = -1 ∧ koTimelikeState 5 = 0 ∧
    koTimelikeState 6 = 0 :=
  ⟨rfl, rfl, rfl, rfl, rfl, rfl, rfl⟩

private theorem wzBRST_iff_consistency (d : ℕ) (f : Fin d → Fin d → Fin d → ℝ)
    (hAnti12 : ∀ a b c : Fin d, f a b c = -f b a c)
    (A : Fin d → ℝ) (dA : Fin d → Fin d → ℝ) :
    wzBRSTCoboundary f A dA = gZero d ↔
      ∀ a b : Fin d, dA a b - dA b a = ∑ e : Fin d, f a b e * A e := by
  rw [wzBRSTCoboundary_eq_half_form f hAnti12 A dA]
  let M : Fin d → Fin d → ℝ := fun a b => dA a b - dA b a - ∑ e : Fin d, f a b e * A e
  have hMAnti : ∀ a b : Fin d, M b a = -M a b := fun a b => by
    dsimp only [M]
    have hSumNeg : ∑ e : Fin d, f b a e * A e = -(∑ e : Fin d, f a b e * A e) := by
      rw [← Finset.sum_neg_distrib]
      refine Finset.sum_congr rfl fun e _ => ?_
      rw [hAnti12 b a e]
      ring
    rw [hSumNeg]
    ring
  constructor
  · intro hZero p q
    by_cases hpq : p = q
    · subst hpq
      have hF0 : ∀ e : Fin d, f p p e = 0 := fun e => by
        have := hAnti12 p p e
        linarith
      simp only [sub_self]
      symm
      refine Finset.sum_eq_zero fun e _ => by rw [hF0 e, zero_mul]
    · have hD := congrArg (fun x => gDeriv q (gDeriv p x)) hZero
      rw [gDeriv_zero, gDeriv_zero] at hD
      rw [gSum_deriv, gSum_deriv] at hD
      have hEval :
          (gSum fun a => gDeriv q (gDeriv p (gSum fun b =>
            gSmul ((1 / 2 : ℝ) * M a b) (gMul (gGen a) (gGen b))))) =
          gSmul (M p q) (gOne d) := by
        have hStep :
            (gSum fun a => gDeriv q (gDeriv p (gSum fun b =>
              gSmul ((1 / 2 : ℝ) * M a b) (gMul (gGen a) (gGen b))))) =
            gAdd
              (gSum fun a => gSum fun b =>
                gSmul ((1 / 2 : ℝ) * M a b) (if p = a ∧ q = b then gOne d else gZero d))
              (gSum fun a => gSum fun b =>
                gSmul ((1 / 2 : ℝ) * M a b) (if q = a ∧ p = b then gNeg (gOne d) else gZero d)) := by
          rw [← gSum_add]
          refine gSum_congr _ _ fun a => ?_
          rw [gSum_deriv, gSum_deriv, ← gSum_add]
          refine gSum_congr _ _ fun b => ?_
          rw [gDeriv_smul, gDeriv_smul, gDeriv_gen_pair p q a b hpq, gSmul_add]
        rw [hStep]
        have hPart1 :
            (gSum fun a => gSum fun b =>
              gSmul ((1 / 2 : ℝ) * M a b) (if p = a ∧ q = b then gOne d else gZero d)) =
            gSmul ((1 / 2 : ℝ) * M p q) (gOne d) := by
          rw [gSum_single p]
          · rw [gSum_single q]
            · simp only [and_self, ↓reduceIte]
            · intro b hbq
              have hne : q ≠ b := hbq.symm
              simp only [hne, and_false, ↓reduceIte, gSmul_zero]
          · intro a hap
            have hZ : (gSum fun b => gSmul ((1 / 2 : ℝ) * M a b)
                (if p = a ∧ q = b then gOne d else gZero d)) = gSum fun _ : Fin d => gZero d := by
              refine gSum_congr _ _ fun b => ?_
              have hne : ¬ (p = a ∧ q = b) := fun h => hap h.1.symm
              simp only [hne, ↓reduceIte, gSmul_zero]
            rw [hZ, gSum_zero]
        have hPart2 :
            (gSum fun a => gSum fun b =>
              gSmul ((1 / 2 : ℝ) * M a b) (if q = a ∧ p = b then gNeg (gOne d) else gZero d)) =
            gSmul ((1 / 2 : ℝ) * M p q) (gOne d) := by
          rw [gSum_single q]
          · rw [gSum_single p]
            · simp only [and_self, ↓reduceIte]
              rw [gSmul_neg, ← gNeg_smul, hMAnti p q]
              congr 1
              ring
            · intro b hbp
              have hne : p ≠ b := hbp.symm
              simp only [hne, and_false, ↓reduceIte, gSmul_zero]
          · intro a haq
            have hZ : (gSum fun b => gSmul ((1 / 2 : ℝ) * M a b)
                (if q = a ∧ p = b then gNeg (gOne d) else gZero d)) = gSum fun _ : Fin d => gZero d := by
              refine gSum_congr _ _ fun b => ?_
              have hne : ¬ (q = a ∧ p = b) := fun h => haq h.1.symm
              simp only [hne, ↓reduceIte, gSmul_zero]
            rw [hZ, gSum_zero]
        rw [hPart1, hPart2, ← gAdd_smul]
        congr 1
        ring
      have hMpqZero : gSmul (M p q) (gOne d) = gZero d := by
        rw [← hEval]
        exact hD
      have hSc := congrArg gScalar hMpqZero
      rw [gScalar_smul, gScalar_one, gScalar_zero, mul_one] at hSc
      dsimp only [M] at hSc
      linarith
  · intro hWZ
    have hZ :
        (gSum fun a => gSum fun b =>
          gSmul ((1 / 2 : ℝ) * (dA a b - dA b a - ∑ e : Fin d, f a b e * A e))
            (gMul (gGen a) (gGen b))) = gSum fun _ : Fin d => gZero d := by
      refine gSum_congr _ _ fun a => ?_
      have hB :
          (gSum fun b =>
            gSmul ((1 / 2 : ℝ) * (dA a b - dA b a - ∑ e : Fin d, f a b e * A e))
              (gMul (gGen a) (gGen b))) = gSum fun _ : Fin d => gZero d := by
        refine gSum_congr _ _ fun b => ?_
        have hZeroCoeff : (1 / 2 : ℝ) * (dA a b - dA b a - ∑ e : Fin d, f a b e * A e) = 0 := by
          linarith [hWZ a b]
        rw [hZeroCoeff, gZero_smul]
      rw [hB, gSum_zero]
    rw [hZ, gSum_zero]

/-- Headline Theorem 3 (Kugo-Ojima Quartet Cohomology `H⁰(Q_B)` and Non-Abelian Wess-Zumino Consistency):
    1. Exact Kugo-Ojima algebraic identities on the 7-state gauge-ghost Fock space:
       `ηᵀ = η`, `η² = I`, `Q_B² = 0`, Krein-Hermiticity `Q_Bᵀ η = η Q_B`, and homotopy
       `{Q_B, K} = P_quartet` with `P_phys + P_quartet = I`.
    2. Exact physical cohomology `H⁰(Q_B) = ker Q_B / im Q_B`: every state `v ∈ ker Q_B` has exact
       quartet projection `P_quartet v = Q_B (K v) ∈ im Q_B`, strictly non-negative Krein norm
       `⟨v | η | v⟩ = v₀² + v₁² + v₂² ≥ 0`, null-norm characterization
       `⟨v | η | v⟩ = 0 ↔ v ∈ im Q_B`, and cohomology-class norm invariance
       `⟨v + Q_B w | η | v + Q_B w⟩ = ⟨v | η | v⟩`, contrasted against the negative-norm
       timelike state `⟨a_0 | η | a_0⟩ = -2 < 0` excluded from `ker Q_B`.
    3. Exact three-way Wess-Zumino equivalence tying the bilinear Lie-bracket variation
       `δ_α G(β) - δ_β G(α) = G([α, β])` (`wzAnomalyVariation` and `wzAnomalyFunctional` over
       `lieBracket f`), the component consistency equations `δ_a A_b - δ_b A_a = ∑_e f_{ab}^e A_e`,
       and Chevalley-Eilenberg BRST closure `wzBRSTCoboundary f A dA = 0`. -/
theorem thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency :
    (koEtaᵀ = koEta ∧
      koEta * koEta = 1 ∧
      koQB * koQB = 0 ∧
      koQBᵀ * koEta = koEta * koQB ∧
      koQB * koK + koK * koQB = koPQuartet ∧
      koPPhys + koPQuartet = 1) ∧
    (∀ v : Fin 7 → ℝ, koQB.mulVec v = 0 →
      koPQuartet.mulVec v = koQB.mulVec (koK.mulVec v) ∧
      koKreinNorm v = (v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 ∧
      0 ≤ koKreinNorm v ∧
      (koKreinNorm v = 0 ↔ ∃ w : Fin 7 → ℝ, v = koQB.mulVec w) ∧
      (∀ w : Fin 7 → ℝ, koKreinNorm (v + koQB.mulVec w) = koKreinNorm v)) ∧
    (koKreinNorm koTimelikeState = -2 ∧ koQB.mulVec koTimelikeState ≠ 0) ∧
    (∀ (d : ℕ) (f : Fin d → Fin d → Fin d → ℝ) (A : Fin d → ℝ) (dA : Fin d → Fin d → ℝ),
      (∀ α β : Fin d → ℝ,
        wzAnomalyVariation dA α β - wzAnomalyVariation dA β α =
          wzAnomalyFunctional A (lieBracket f α β)) ↔
        (∀ a b : Fin d, dA a b - dA b a = ∑ e : Fin d, f a b e * A e)) ∧
    (∀ (d : ℕ) (f : Fin d → Fin d → Fin d → ℝ),
      (∀ a b c : Fin d, f a b c = -f b a c) →
      ∀ (A : Fin d → ℝ) (dA : Fin d → Fin d → ℝ),
        (wzBRSTCoboundary f A dA = gZero d ↔
          ∀ a b : Fin d, dA a b - dA b a = ∑ e : Fin d, f a b e * A e) ∧
        (wzBRSTCoboundary f A dA = gZero d ↔
          ∀ α β : Fin d → ℝ,
            wzAnomalyVariation dA α β - wzAnomalyVariation dA β α =
              wzAnomalyFunctional A (lieBracket f α β))) := by
  refine ⟨⟨koEta_symm, koEta_sq, koQB_sq, koQB_krein_herm, koQB_homotopy, koP_sum⟩, ?_, ?_,
    fun _ f A dA => wzFunctional_iff_component f A dA, ?_⟩
  · intro v hv
    have hQB := ko_qb_mulVec v
    have hv3 : v 3 = 0 := by
      have h5 := congrFun hv 5
      simp only [Pi.zero_apply] at h5
      linarith [hQB.2.2.2.2.2.1]
    have hv6 : v 6 = 0 := by
      have h4 := congrFun hv 4
      simp only [Pi.zero_apply] at h4
      linarith [hQB.2.2.2.2.1]
    have hNormEq : koKreinNorm v = (v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 := by
      rw [ko_norm_formula, hv3, hv6]
      ring
    refine ⟨ko_homotopy_mulVec v hv, hNormEq, ?_, ?_, ?_⟩
    · rw [hNormEq]
      positivity
    · constructor
      · intro hZ
        rw [hNormEq] at hZ
        have h0 : v 0 = 0 := by nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2)]
        have h1 : v 1 = 0 := by nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2)]
        have h2 : v 2 = 0 := by nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2)]
        refine ⟨koK.mulVec v, ?_⟩
        have hK : koK.mulVec v 3 = v 5 ∧ koK.mulVec v 6 = v 4 := by
          constructor <;>
            (simp only [Matrix.mulVec, dotProduct, sum_fin7, koK, Matrix.of_apply];
              norm_num)
        have hQBK := ko_qb_mulVec (koK.mulVec v)
        funext i
        fin_cases i
        · exact h0.trans hQBK.1.symm
        · exact h1.trans hQBK.2.1.symm
        · exact h2.trans hQBK.2.2.1.symm
        · exact hv3.trans hQBK.2.2.2.1.symm
        · exact (hQBK.2.2.2.2.1.trans hK.2).symm
        · exact (hQBK.2.2.2.2.2.1.trans hK.1).symm
        · exact hv6.trans hQBK.2.2.2.2.2.2.symm
      · rintro ⟨w, rfl⟩
        have hW := ko_qb_mulVec w
        rw [ko_norm_formula, hW.1, hW.2.1, hW.2.2.1, hW.2.2.2.1, hW.2.2.2.2.2.2]
        ring
    · intro w
      have hW := ko_qb_mulVec w
      rw [ko_norm_formula (v + koQB.mulVec w), hNormEq]
      simp only [Pi.add_apply, hW.1, hW.2.1, hW.2.2.1, hW.2.2.2.1, hW.2.2.2.2.2.2, hv3, hv6]
      ring
  · refine ⟨?_, ?_⟩
    · have hT := koTimelikeState_eval
      rw [ko_norm_formula, hT.1, hT.2.1, hT.2.2.1, hT.2.2.2.1, hT.2.2.2.2.1,
        hT.2.2.2.2.2.1, hT.2.2.2.2.2.2]
      norm_num
    · intro hEq
      have h5 := congrFun hEq 5
      have hT := (ko_qb_mulVec koTimelikeState).2.2.2.2.2.1
      rw [koTimelikeState_eval.2.2.2.1] at hT
      simp only [Pi.zero_apply] at h5
      linarith
  · intro d f hAnti12 A dA
    exact ⟨wzBRST_iff_consistency d f hAnti12 A dA,
      (wzBRST_iff_consistency d f hAnti12 A dA).trans (wzFunctional_iff_component f A dA).symm⟩

/-! ## Section 4: Non-Abelian Slavnov-Taylor Identity, Goldstone Equivalence & First Gribov Region Convexity -/

/-- Minkowski metric diagonal `η = diag(+1, -1, -1, -1)`. -/
def minkMetric (μ : Fin 4) : ℝ :=
  if μ = 0 then 1 else -1

/-- Minkowski 4-vector inner product `p · q = η^{μν} p_μ q_ν`. -/
def minkDot (p q : Fin 4 → ℝ) : ℝ :=
  ∑ μ : Fin 4, minkMetric μ * p μ * q μ

/-- Yang-Mills 3-gluon Lorentz vertex tensor
    `V_{μνρ}(k₁, k₂, k₃) = η_{μν} (k₁ - k₂)_ρ + η_{νρ} (k₂ - k₃)_μ + η_{ρμ} (k₃ - k₁)_ν`. -/
def ymVertex3 (k1 k2 k3 : Fin 4 → ℝ) (μ ν ρ : Fin 4) : ℝ :=
  (if μ = ν then minkMetric μ else 0) * (k1 ρ - k2 ρ) +
  (if ν = ρ then minkMetric ν else 0) * (k2 μ - k3 μ) +
  (if ρ = μ then minkMetric ρ else 0) * (k3 ν - k1 ν)

/-- Transverse inverse gluon propagator tensor `T_{νρ}(k) = k² η_{νρ} - k_ν k_ρ`. -/
def invTransProp (k : Fin 4 → ℝ) (ν ρ : Fin 4) : ℝ :=
  minkDot k k * (if ν = ρ then minkMetric ν else 0) - k ν * k ρ

/-- On-shell massive `W` boson 4-momentum `k = (E, 0, 0, √(E² - M_W²))` along the `z`-axis. -/
noncomputable def wBosonMom (mw E : ℝ) : Fin 4 → ℝ := fun μ =>
  match μ.val with
  | 0 => E
  | 3 => Real.sqrt (E ^ 2 - mw ^ 2)
  | _ => 0

/-- On-shell longitudinal polarization vector `ε_L = (p / M_W, 0, 0, E / M_W)` for `p = √(E² - M_W²)`. -/
noncomputable def wLongPol (mw E : ℝ) : Fin 4 → ℝ := fun μ =>
  match μ.val with
  | 0 => Real.sqrt (E ^ 2 - mw ^ 2) / mw
  | 3 => E / mw
  | _ => 0

/-- High-energy longitudinal residual vector `v_rem = ε_L - k / M_W = O(M_W / E)`. -/
noncomputable def wLongRem (mw E : ℝ) : Fin 4 → ℝ := fun μ =>
  wLongPol mw E μ - wBosonMom mw E μ / mw

/-- Real quadratic form `wᵀ M w = ∑_{i,j} w_i M_{ij} w_j` for Faddeev-Popov positivity. -/
def realQuadForm {N : ℕ} (M : Matrix (Fin N) (Fin N) ℝ) (w : Fin N → ℝ) : ℝ :=
  ∑ i : Fin N, ∑ j : Fin N, w i * M i j * w j

/-- Affine Faddeev-Popov operator `M_FP(A) = L + K(A)` in Landau gauge (`∂ · A = 0`). -/
def fpOperator {N : ℕ} (L : Matrix (Fin N) (Fin N) ℝ)
    (K : (Fin N → ℝ) → Matrix (Fin N) (Fin N) ℝ) (A : Fin N → ℝ) : Matrix (Fin N) (Fin N) ℝ :=
  L + K A

/-- Membership in the first Gribov region `Ω = {A : div A = 0 ∧ ∀ w ∈ W, wᵀ M_FP(A) w > 0}`. -/
def InFirstGribovRegion {N : ℕ} (L : Matrix (Fin N) (Fin N) ℝ)
    (K : (Fin N → ℝ) → Matrix (Fin N) (Fin N) ℝ) (divA : (Fin N → ℝ) → ℝ)
    (W : (Fin N → ℝ) → Prop) (A : Fin N → ℝ) : Prop :=
  divA A = 0 ∧ ∀ w : Fin N → ℝ, W w → 0 < realQuadForm (fpOperator L K A) w

private theorem ymVertex3_slavnov_taylor (k1 k2 k3 : Fin 4 → ℝ)
    (hCons : ∀ μ : Fin 4, k1 μ + k2 μ + k3 μ = 0) (ν ρ : Fin 4) :
    ∑ μ : Fin 4, minkMetric μ * k1 μ * ymVertex3 k1 k2 k3 μ ν ρ =
      invTransProp k3 ν ρ - invTransProp k2 ν ρ := by
  have hk1 : ∀ μ : Fin 4, k1 μ = -(k2 μ + k3 μ) := fun μ => by linarith [hCons μ]
  unfold ymVertex3 invTransProp minkDot
  rw [Fin.sum_univ_four, Fin.sum_univ_four, Fin.sum_univ_four]
  simp only [hk1]
  fin_cases ν <;> fin_cases ρ <;> (simp [minkMetric]; ring)

private theorem invTransProp_transverse (k : Fin 4 → ℝ) (ν : Fin 4) :
    ∑ ρ : Fin 4, minkMetric ρ * k ρ * invTransProp k ν ρ = 0 := by
  unfold invTransProp minkDot
  rw [Fin.sum_univ_four, Fin.sum_univ_four]
  fin_cases ν <;> (simp [minkMetric]; ring)

private theorem wBosonMom_eval (mw E : ℝ) :
    wBosonMom mw E 0 = E ∧ wBosonMom mw E 1 = 0 ∧ wBosonMom mw E 2 = 0 ∧
    wBosonMom mw E 3 = Real.sqrt (E ^ 2 - mw ^ 2) :=
  ⟨rfl, rfl, rfl, rfl⟩

private theorem wLongPol_eval (mw E : ℝ) :
    wLongPol mw E 0 = Real.sqrt (E ^ 2 - mw ^ 2) / mw ∧ wLongPol mw E 1 = 0 ∧
    wLongPol mw E 2 = 0 ∧ wLongPol mw E 3 = E / mw :=
  ⟨rfl, rfl, rfl, rfl⟩

/-- Headline Theorem 4 (Non-Abelian Slavnov-Taylor Identity, Goldstone Equivalence Theorem & First Gribov Region Convexity):
    1. Exact tree-level non-Abelian Slavnov-Taylor identity
       `k₁^μ (f^{abc} V_{μνρ}(k₁, k₂, k₃)) = f^{abc} (T_{νρ}(k₃) - T_{νρ}(k₂))` for all conserved
       4-momenta `k₁ + k₂ + k₃ = 0`, together with exact transversality `k^ρ T_{νρ}(k) = 0`.
    2. Exact Electroweak Goldstone Boson Equivalence Theorem identities: on-shell `k² = M_W²`,
       `ε_L · k = 0`, `ε_L² = -1`, exact residual `v_rem = (-M_W / (E + p), 0, 0, M_W / (E + p))`
       bounded strictly by `M_W / E`, Ward-identity reduction
       `|ε_L · M - M_φ| ≤ (M_W / E) (|M 0| + |M 3|)`, and exact cancellation of `O(s² / M_W⁴)` and
       `O(s / M_W²)` terms in `W_L⁺ W_L⁻ → W_L⁺ W_L⁻` leaving an exact `O(M_W² / s)` residual.
    3. Exact convexity of the first Gribov region `Ω = {A : div A = 0, M_FP(A) ≻ 0}` from affine
       linearity of `M_FP(A) = L + K(A)` plus exact positive Gribov horizon crossing
       `α_* = -(wᵀ L w) / (wᵀ K(A) w) > 0` where `M_FP(α_* A)` develops a zero mode and becomes
       indefinite for `α > α_*`. -/
theorem thm_brst_slavnov_taylor_and_goldstone_equivalence :
    (∀ (d : ℕ) (f : Fin d → Fin d → Fin d → ℝ) (a b c : Fin d)
      (k1 k2 k3 : Fin 4 → ℝ),
      (∀ μ : Fin 4, k1 μ + k2 μ + k3 μ = 0) →
      ∀ ν ρ : Fin 4,
        ∑ μ : Fin 4, minkMetric μ * k1 μ * (f a b c * ymVertex3 k1 k2 k3 μ ν ρ) =
          f a b c * (invTransProp k3 ν ρ - invTransProp k2 ν ρ)) ∧
    (∀ (k : Fin 4 → ℝ) (ν : Fin 4),
      ∑ ρ : Fin 4, minkMetric ρ * k ρ * invTransProp k ν ρ = 0) ∧
    (∀ (mw E : ℝ), 0 < mw → mw < E →
      minkDot (wBosonMom mw E) (wBosonMom mw E) = mw ^ 2 ∧
      minkDot (wLongPol mw E) (wBosonMom mw E) = 0 ∧
      minkDot (wLongPol mw E) (wLongPol mw E) = -1 ∧
      wLongRem mw E 0 = -mw / (E + Real.sqrt (E ^ 2 - mw ^ 2)) ∧
      wLongRem mw E 3 = mw / (E + Real.sqrt (E ^ 2 - mw ^ 2)) ∧
      0 < mw / (E + Real.sqrt (E ^ 2 - mw ^ 2)) ∧
      mw / (E + Real.sqrt (E ^ 2 - mw ^ 2)) < mw / E ∧
      (∀ (M : Fin 4 → ℝ) (mPhi : ℝ),
        minkDot (wBosonMom mw E) M = mw * mPhi →
        minkDot (wLongPol mw E) M - mPhi = minkDot (wLongRem mw E) M ∧
        |minkDot (wLongPol mw E) M - mPhi| ≤ (mw / E) * (|M 0| + |M 3|))) ∧
    (∀ (s mw mh v : ℝ), 0 < v → mh ^ 2 < s →
      (s / v ^ 2 - (s - 2 * mw ^ 2) ^ 2 / (v ^ 2 * (s - mh ^ 2)) - 4 * mw ^ 2 / v ^ 2) -
        (-(mh ^ 2 / v ^ 2) * (s / (s - mh ^ 2))) =
      4 * mw ^ 2 * (mh ^ 2 - mw ^ 2) / (v ^ 2 * (s - mh ^ 2))) ∧
    (∀ (N : ℕ) (L : Matrix (Fin N) (Fin N) ℝ)
      (K : (Fin N → ℝ) → Matrix (Fin N) (Fin N) ℝ)
      (divA : (Fin N → ℝ) → ℝ) (W : (Fin N → ℝ) → Prop),
      (∀ t : ℝ, ∀ A1 A2 : Fin N → ℝ,
        K ((1 - t) • A1 + t • A2) = (1 - t) • K A1 + t • K A2) →
      (∀ t : ℝ, ∀ A1 A2 : Fin N → ℝ,
        divA ((1 - t) • A1 + t • A2) = (1 - t) * divA A1 + t * divA A2) →
      (∀ (A1 A2 : Fin N → ℝ) (t : ℝ),
        InFirstGribovRegion L K divA W A1 →
        InFirstGribovRegion L K divA W A2 →
        0 ≤ t → t ≤ 1 →
        InFirstGribovRegion L K divA W ((1 - t) • A1 + t • A2))) ∧
    (∀ (N : ℕ) (L : Matrix (Fin N) (Fin N) ℝ)
      (K : (Fin N → ℝ) → Matrix (Fin N) (Fin N) ℝ)
      (A w : Fin N → ℝ),
      (∀ α : ℝ, K (α • A) = α • K A) →
      0 < realQuadForm L w →
      realQuadForm (K A) w < 0 →
      let αStar := -(realQuadForm L w) / realQuadForm (K A) w
      0 < αStar ∧
      realQuadForm (fpOperator L K (αStar • A)) w = 0 ∧
      (∀ α : ℝ, αStar < α → realQuadForm (fpOperator L K (α • A)) w < 0)) := by
  refine ⟨?_, invTransProp_transverse, ?_, ?_, ?_, ?_⟩
  · intro d f a b c k1 k2 k3 hCons ν ρ
    have hFactor :
        (∑ μ : Fin 4, minkMetric μ * k1 μ * (f a b c * ymVertex3 k1 k2 k3 μ ν ρ)) =
        f a b c * ∑ μ : Fin 4, minkMetric μ * k1 μ * ymVertex3 k1 k2 k3 μ ν ρ := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun μ _ => by ring
    rw [hFactor, ymVertex3_slavnov_taylor k1 k2 k3 hCons ν ρ]
  · intro mw E hmw hE
    have hDiscPos : 0 < E ^ 2 - mw ^ 2 := by nlinarith
    have hpPos : 0 < Real.sqrt (E ^ 2 - mw ^ 2) := Real.sqrt_pos.mpr hDiscPos
    have hpSq : Real.sqrt (E ^ 2 - mw ^ 2) ^ 2 = E ^ 2 - mw ^ 2 := Real.sq_sqrt (le_of_lt hDiscPos)
    have hEPos : 0 < E := by linarith
    have hEpPos : 0 < E + Real.sqrt (E ^ 2 - mw ^ 2) := by linarith
    have hmwNe : mw ≠ 0 := ne_of_gt hmw
    have hEpNe : E + Real.sqrt (E ^ 2 - mw ^ 2) ≠ 0 := ne_of_gt hEpPos
    have hMom := wBosonMom_eval mw E
    have hPol := wLongPol_eval mw E
    have hRem0 : wLongRem mw E 0 = -mw / (E + Real.sqrt (E ^ 2 - mw ^ 2)) := by
      unfold wLongRem
      rw [hPol.1, hMom.1]
      field_simp [hmwNe, hEpNe]
      nlinarith [hpSq]
    have hRem3 : wLongRem mw E 3 = mw / (E + Real.sqrt (E ^ 2 - mw ^ 2)) := by
      unfold wLongRem
      rw [hPol.2.2.2, hMom.2.2.2]
      field_simp [hmwNe, hEpNe]
      nlinarith [hpSq]
    have hRem1 : wLongRem mw E 1 = 0 := by
      unfold wLongRem
      rw [hPol.2.1, hMom.2.1]
      ring
    have hRem2 : wLongRem mw E 2 = 0 := by
      unfold wLongRem
      rw [hPol.2.2.1, hMom.2.2.1]
      ring
    have hRemPos : 0 < mw / (E + Real.sqrt (E ^ 2 - mw ^ 2)) := div_pos hmw hEpPos
    have hRemLt : mw / (E + Real.sqrt (E ^ 2 - mw ^ 2)) < mw / E := by
      rw [div_lt_div_iff₀ hEpPos hEPos]
      nlinarith
    refine ⟨?_, ?_, ?_, hRem0, hRem3, hRemPos, hRemLt, ?_⟩
    · unfold minkDot
      rw [Fin.sum_univ_four, hMom.1, hMom.2.1, hMom.2.2.1, hMom.2.2.2]
      simp only [minkMetric, ↓reduceIte, Fin.reduceEq]
      nlinarith [hpSq]
    · unfold minkDot
      rw [Fin.sum_univ_four, hPol.1, hPol.2.1, hPol.2.2.1, hPol.2.2.2,
        hMom.1, hMom.2.1, hMom.2.2.1, hMom.2.2.2]
      simp only [minkMetric, ↓reduceIte, Fin.reduceEq]
      ring
    · unfold minkDot
      rw [Fin.sum_univ_four, hPol.1, hPol.2.1, hPol.2.2.1, hPol.2.2.2]
      simp only [minkMetric, ↓reduceIte, Fin.reduceEq]
      field_simp [hmwNe]
      nlinarith [hpSq]
    · intro M mPhi hWard
      have hSubDot : minkDot (wLongPol mw E) M - mPhi = minkDot (wLongRem mw E) M := by
        have hLin : minkDot (wLongPol mw E) M - minkDot (wBosonMom mw E) M / mw =
            minkDot (wLongRem mw E) M := by
          unfold minkDot wLongRem
          rw [Fin.sum_univ_four, Fin.sum_univ_four, Fin.sum_univ_four]
          field_simp [hmwNe]
          ring
        rw [hWard] at hLin
        have hDiv : mw * mPhi / mw = mPhi := by field_simp [hmwNe]
        rw [hDiv] at hLin
        exact hLin
      refine ⟨hSubDot, ?_⟩
      rw [hSubDot]
      have hRemDot : minkDot (wLongRem mw E) M =
          -(mw / (E + Real.sqrt (E ^ 2 - mw ^ 2))) * (M 0 + M 3) := by
        unfold minkDot
        rw [Fin.sum_univ_four, hRem0, hRem1, hRem2, hRem3]
        simp only [minkMetric, ↓reduceIte, Fin.reduceEq]
        ring
      rw [hRemDot, abs_mul, abs_neg, abs_of_pos hRemPos]
      have hTri : |M 0 + M 3| ≤ |M 0| + |M 3| := abs_add_le (M 0) (M 3)
      have hAbsNonneg : 0 ≤ |M 0| + |M 3| := add_nonneg (abs_nonneg _) (abs_nonneg _)
      calc (mw / (E + Real.sqrt (E ^ 2 - mw ^ 2))) * |M 0 + M 3|
          ≤ (mw / (E + Real.sqrt (E ^ 2 - mw ^ 2))) * (|M 0| + |M 3|) :=
            mul_le_mul_of_nonneg_left hTri (le_of_lt hRemPos)
        _ ≤ (mw / E) * (|M 0| + |M 3|) :=
            mul_le_mul_of_nonneg_right (le_of_lt hRemLt) hAbsNonneg
  · intro s mw mh v hv hs
    have hvNe : v ≠ 0 := ne_of_gt hv
    have hsNe : s - mh ^ 2 ≠ 0 := ne_of_gt (by linarith)
    field_simp [hvNe, hsNe]
    ring
  · intro N L K divA W hKLin hDivLin A1 A2 t hA1 hA2 ht0 ht1
    refine ⟨?_, ?_⟩
    · rw [hDivLin t A1 A2, hA1.1, hA2.1]
      ring
    · intro w hw
      have hQ1 : 0 < realQuadForm (fpOperator L K A1) w := hA1.2 w hw
      have hQ2 : 0 < realQuadForm (fpOperator L K A2) w := hA2.2 w hw
      have hAff :
          realQuadForm (fpOperator L K ((1 - t) • A1 + t • A2)) w =
            (1 - t) * realQuadForm (fpOperator L K A1) w +
            t * realQuadForm (fpOperator L K A2) w := by
        unfold realQuadForm fpOperator
        rw [hKLin t A1 A2, Finset.mul_sum, Finset.mul_sum, ← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun j _ => ?_
        simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
        ring
      rw [hAff]
      by_cases htZero : t = 0
      · subst htZero
        linarith
      · have htPos : 0 < t := lt_of_le_of_ne ht0 (Ne.symm htZero)
        have h1mt : 0 ≤ 1 - t := by linarith
        nlinarith
  · intro N L K A w hKScale hLPos hKNeg
    dsimp only
    have hKNe : realQuadForm (K A) w ≠ 0 := ne_of_lt hKNeg
    have hQuadScale : ∀ α : ℝ,
        realQuadForm (fpOperator L K (α • A)) w =
          realQuadForm L w + α * realQuadForm (K A) w := by
      intro α
      unfold realQuadForm fpOperator
      rw [hKScale α, Finset.mul_sum, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun j _ => ?_
      simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
      ring
    have hAlphaPos : 0 < -(realQuadForm L w) / realQuadForm (K A) w :=
      div_pos_of_neg_of_neg (by linarith) hKNeg
    refine ⟨hAlphaPos, ?_, ?_⟩
    · rw [hQuadScale]
      field_simp [hKNe]
      ring
    · intro α hGt
      rw [hQuadScale]
      have hMul := mul_lt_mul_of_neg_right hGt hKNeg
      have hCancel : -(realQuadForm L w) / realQuadForm (K A) w * realQuadForm (K A) w =
          -(realQuadForm L w) := by
        field_simp [hKNe]
      rw [hCancel] at hMul
      linarith

end NonAbelianBRSTAndSlavnovTaylor
end Vibe

end
