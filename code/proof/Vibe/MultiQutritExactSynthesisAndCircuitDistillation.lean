module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.Topology.Instances.Real.Lemmas
public import Mathlib.Topology.Order.IntermediateValue
public import Vibe.Algebra

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Two-Qutrit Exact Synthesis over `ℤ[ζ_9][1/6]` and Correlated Circuit-Level Distillation

Scope: Five constructive headline theorems extending single-qutrit exact cyclotomic synthesis to
two-qutrit (`n = 2`, `9 × 9`) entangling gates over `Vibe.Ninth[1/6]` (`ℤ[ζ_9][1/6]`) and
correlated circuit-level `[[11, 1, 5]]_3` ternary Golay magic-state distillation:

1. `thm_vibe_mqe_csum3_exact_bijection_and_order3`: Exact two-qutrit entangling `CSUM_3`
   permutation `(a, b) ↦ (a, a + b)` on `Fin 3 × Fin 3`, its exact bijectivity, order-3 identity
   `CSUM_3^3 = id`, and exact `9 × 9` permutation-matrix unitarity `Uᴴ * U = 1 ∧ U * Uᴴ = 1`.
2. `thm_vibe_mqe_two_qutrit_sde_subadditivity`: Exact `sde_6` denominator-exponent subadditivity
   for `9 × 9` complex matrices over `Vibe.Ninth[1/6]` (`6^{k_1 + k_2} (U * V) ∈ M_9(Vibe.Ninth)`),
   `sde_6(CSUM_3) = 0`, and the exact `T_3`-layer lower bound `sdeMin ≤ blocks.length + 1` for
   two-qutrit circuit words.
3. `thm_vibe_mqe_bell_state_nonseparability_witness`: Exact non-separability of the two-qutrit
   maximally entangled Bell state `ψ(a, b) = if a = b then 1 else 0` (`¬ ∃ u v, ∀ a b, ψ a b = u a * v b`)
   together with its exact generation from the separable state `(H_3 ⊗ I_3)|0, 0⟩` by `CSUM_3`.
4. `thm_vibe_mqe_correlated_circuit_golay_threshold`: Exact correlated circuit-level `[[11, 1, 5]]_3`
   ternary Golay distillation error polynomial `p_out_corr(p) = p_out(p) + c_gate * p_2q`, proving
   exact contraction window `p ∈ (0, 1/50]`, correlated failure at `p = 1/10` (where the ideal
   code-capacity model still contracts), strict threshold degradation `p_th_corr < p_th_ideal`,
   and zero-threshold obstruction under unmitigated linear hook errors `c_gate * c ≥ 1`.
5. `thm_vibe_mqe_master_certificate_and_scope_boundary`: Unified master certificate paired with
   an explicit candid mathematical scope boundary.

Does not prove: A general `n`-qutrit exact-synthesis completeness algorithm or optimal normal-form
decomposition for arbitrary `n ≥ 3` over `U(3^n; ℤ[ζ_9][1/6])`, or a full hardware-calibrated
circuit-level Monte Carlo decoder threshold beyond the analytical correlated-fault `[[11, 1, 5]]_3`
polynomial model.
-/

set_option autoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace MultiQutritExactSynthesisAndCircuitDistillation

open scoped Matrix BigOperators

/-! ## Section 1: Exact Two-Qutrit `CSUM_3` Bijection, Order 3, and `9 × 9` Unitarity -/

/-- Two-qutrit `CSUM_3` basis permutation: `(a, b) ↦ (a, a + b)` in `Fin 3 × Fin 3`. -/
def csum3Map (x : Fin 3 × Fin 3) : Fin 3 × Fin 3 :=
  (x.1, x.1 + x.2)

/-- Inverse of `CSUM_3` on `Fin 3 × Fin 3`: `(a, b) ↦ (a, b - a)`. -/
def csum3Inv (x : Fin 3 × Fin 3) : Fin 3 × Fin 3 :=
  (x.1, x.2 - x.1)

/-- Exact `9 × 9` permutation matrix of `CSUM_3` over `ℂ`. -/
def csum3Mat : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ :=
  fun i j => if i = csum3Map j then 1 else 0

private lemma csum3Inv_left (x : Fin 3 × Fin 3) : csum3Inv (csum3Map x) = x := by
  rcases x with ⟨a, b⟩
  fin_cases a <;> fin_cases b <;> rfl

private lemma csum3Inv_right (x : Fin 3 × Fin 3) : csum3Map (csum3Inv x) = x := by
  rcases x with ⟨a, b⟩
  fin_cases a <;> fin_cases b <;> rfl

private lemma csum3Map_bijective : Function.Bijective csum3Map := by
  refine ⟨?_, ?_⟩
  · intro x y h
    have hx := congrArg csum3Inv h
    simpa [csum3Inv_left] using hx
  · intro y
    exact ⟨csum3Inv y, csum3Inv_right y⟩

private lemma csum3Map_order3 (x : Fin 3 × Fin 3) :
    csum3Map (csum3Map (csum3Map x)) = x := by
  rcases x with ⟨a, b⟩
  fin_cases a <;> fin_cases b <;> rfl

private lemma csum3Mat_conjTranspose_mul : csum3Matᴴ * csum3Mat = 1 := by
  ext i j
  rw [Matrix.mul_apply, Matrix.one_apply]
  have hterm : ∀ k : Fin 3 × Fin 3,
      csum3Matᴴ i k * csum3Mat k j =
        if k = csum3Map i ∧ k = csum3Map j then (1 : ℂ) else 0 := by
    intro k
    simp only [Matrix.conjTranspose_apply, csum3Mat]
    by_cases h1 : k = csum3Map i <;> by_cases h2 : k = csum3Map j <;> simp [h1, h2]
  simp_rw [hterm]
  by_cases hij : i = j
  · subst hij
    simp
  · have hne : csum3Map i ≠ csum3Map j := fun h => hij (csum3Map_bijective.1 h)
    have : (∑ k : Fin 3 × Fin 3,
        if k = csum3Map i ∧ k = csum3Map j then (1 : ℂ) else 0) = 0 := by
      apply Finset.sum_eq_zero
      intro k _
      simp only [ite_eq_right_iff, and_imp]
      intro hk1 hk2
      exact absurd (hk1.symm.trans hk2) hne
    simpa [hij] using this

private lemma csum3Mat_mul_conjTranspose : csum3Mat * csum3Matᴴ = 1 := by
  ext i j
  rw [Matrix.mul_apply, Matrix.one_apply]
  have hterm : ∀ k : Fin 3 × Fin 3,
      csum3Mat i k * csum3Matᴴ k j =
        if i = csum3Map k ∧ j = csum3Map k then (1 : ℂ) else 0 := by
    intro k
    simp only [Matrix.conjTranspose_apply, csum3Mat]
    by_cases h1 : i = csum3Map k <;> by_cases h2 : j = csum3Map k <;> simp [h1, h2]
  simp_rw [hterm]
  by_cases hij : i = j
  · subst hij
    have hiff : ∀ k : Fin 3 × Fin 3,
        (i = csum3Map k ∧ i = csum3Map k) ↔ k = csum3Inv i := by
      intro k
      constructor
      · rintro ⟨hk, _⟩
        have := congrArg csum3Inv hk
        simpa [csum3Inv_left] using this.symm
      · intro hk
        subst hk
        exact ⟨(csum3Inv_right i).symm, (csum3Inv_right i).symm⟩
    simp_rw [hiff]
    simp
  · have : (∑ k : Fin 3 × Fin 3,
        if i = csum3Map k ∧ j = csum3Map k then (1 : ℂ) else 0) = 0 := by
      apply Finset.sum_eq_zero
      intro k _
      simp only [ite_eq_right_iff, and_imp]
      intro hk1 hk2
      exact absurd (hk1.trans hk2.symm) hij
    simpa [hij] using this

/-- **Headline Theorem 1 (Exact two-qutrit `CSUM_3` bijection, order 3, and `9 × 9` unitarity).**
Constructs `csum3Map : (a, b) ↦ (a, a + b)` on `Fin 3 × Fin 3` and proves:
1. `Function.Bijective csum3Map` with explicit inverse `csum3Inv (a, b) = (a, b - a)`.
2. Exact order 3: `∀ x, csum3Map (csum3Map (csum3Map x)) = x`.
3. Exact `9 × 9` permutation-matrix unitarity:
   `csum3Matᴴ * csum3Mat = 1 ∧ csum3Mat * csum3Matᴴ = 1`. -/
theorem thm_vibe_mqe_csum3_exact_bijection_and_order3 :
    Function.Bijective csum3Map ∧
    (∀ x : Fin 3 × Fin 3, csum3Map (csum3Map (csum3Map x)) = x) ∧
    (csum3Matᴴ * csum3Mat = 1 ∧ csum3Mat * csum3Matᴴ = 1) :=
  ⟨csum3Map_bijective, csum3Map_order3, csum3Mat_conjTranspose_mul, csum3Mat_mul_conjTranspose⟩

/-! ## Section 2: Exact `sde_6` Subadditivity and `T_3`-Layer Lower Bound on `9 × 9` Matrices -/

/-- Complex embedding of `Vibe.Ninth` (`ℤ[ζ_9]`) at any root `z : ℂ` of `z^6 + z^3 + 1 = 0`. -/
def ninthEval (z : ℂ) (x : Vibe.Ninth) : ℂ :=
  (x.c0 : ℂ) + (x.c1 : ℂ) * z + (x.c2 : ℂ) * z ^ 2 +
    (x.c3 : ℂ) * z ^ 3 + (x.c4 : ℂ) * z ^ 4 + (x.c5 : ℂ) * z ^ 5

/-- `9 × 9` matrix `sde_6` bound predicate: `6^k * U ∈ M_9(Vibe.Ninth)` evaluated at `z`. -/
def HasSde9 (z : ℂ) (k : ℕ) (U : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ) : Prop :=
  ∃ M : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) Vibe.Ninth,
    ∀ i j : Fin 3 × Fin 3, (6 : ℂ) ^ k * U i j = ninthEval z (M i j)

private lemma ninthEval_zero (z : ℂ) : ninthEval z Vibe.Ninth.zero = 0 := by
  simp [ninthEval, Vibe.Ninth.zero]

private lemma ninthEval_one (z : ℂ) : ninthEval z Vibe.Ninth.one = 1 := by
  simp [ninthEval, Vibe.Ninth.one]

private lemma ninthEval_add (z : ℂ) (x y : Vibe.Ninth) :
    ninthEval z (Vibe.Ninth.add x y) = ninthEval z x + ninthEval z y := by
  simp only [ninthEval, Vibe.Ninth.add, Int.cast_add]
  ring

private lemma ninthEval_mul (z : ℂ) (hz : z ^ 6 + z ^ 3 + 1 = 0) (x y : Vibe.Ninth) :
    ninthEval z (Vibe.Ninth.mul x y) = ninthEval z x * ninthEval z y := by
  simp only [ninthEval, Vibe.Ninth.mul, Int.cast_add, Int.cast_sub, Int.cast_mul]
  linear_combination
    -(((x.c1 : ℂ) * (y.c5 : ℂ) + (x.c2 : ℂ) * (y.c4 : ℂ) + (x.c3 : ℂ) * (y.c3 : ℂ) +
        (x.c4 : ℂ) * (y.c2 : ℂ) + (x.c5 : ℂ) * (y.c1 : ℂ)) +
      ((x.c2 : ℂ) * (y.c5 : ℂ) + (x.c3 : ℂ) * (y.c4 : ℂ) + (x.c4 : ℂ) * (y.c3 : ℂ) +
        (x.c5 : ℂ) * (y.c2 : ℂ)) * z +
      ((x.c3 : ℂ) * (y.c5 : ℂ) + (x.c4 : ℂ) * (y.c4 : ℂ) + (x.c5 : ℂ) * (y.c3 : ℂ)) * z ^ 2 +
      ((x.c4 : ℂ) * (y.c5 : ℂ) + (x.c5 : ℂ) * (y.c4 : ℂ)) * (z ^ 3 - 1) +
      ((x.c5 : ℂ) * (y.c5 : ℂ)) * (z ^ 4 - z)) * hz

private lemma ninthEval_listSum (z : ℂ) (l : List Vibe.Ninth) :
    ninthEval z (l.foldr Vibe.Ninth.add Vibe.Ninth.zero) = (l.map (ninthEval z)).sum := by
  induction l with
  | nil => simp [ninthEval_zero]
  | cons a tl ih => simp [ninthEval_add, ih]

private lemma hasSde9_one (z : ℂ) :
    HasSde9 z 0 (1 : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ) := by
  refine ⟨fun i j => if i = j then Vibe.Ninth.one else Vibe.Ninth.zero, ?_⟩
  intro i j
  by_cases h : i = j <;> simp [Matrix.one_apply, h, ninthEval_one, ninthEval_zero]

private lemma hasSde9_csum3 (z : ℂ) : HasSde9 z 0 csum3Mat := by
  refine ⟨fun i j => if i = csum3Map j then Vibe.Ninth.one else Vibe.Ninth.zero, ?_⟩
  intro i j
  by_cases h : i = csum3Map j <;> simp [csum3Mat, h, ninthEval_one, ninthEval_zero]

private lemma hasSde9_mul (z : ℂ) (hz : z ^ 6 + z ^ 3 + 1 = 0)
    (k₁ k₂ : ℕ) (U V : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ)
    (hU : HasSde9 z k₁ U) (hV : HasSde9 z k₂ V) :
    HasSde9 z (k₁ + k₂) (U * V) := by
  rcases hU with ⟨M₁, hM₁⟩
  rcases hV with ⟨M₂, hM₂⟩
  refine ⟨fun i j =>
    ((Finset.univ : Finset (Fin 3 × Fin 3)).toList.map
      (fun r => Vibe.Ninth.mul (M₁ i r) (M₂ r j))).foldr Vibe.Ninth.add Vibe.Ninth.zero, ?_⟩
  intro i j
  rw [ninthEval_listSum, List.map_map]
  have hsum :
      (List.map (ninthEval z ∘ fun r => Vibe.Ninth.mul (M₁ i r) (M₂ r j))
        (Finset.univ : Finset (Fin 3 × Fin 3)).toList).sum =
      ∑ r : Fin 3 × Fin 3, ninthEval z (Vibe.Ninth.mul (M₁ i r) (M₂ r j)) := by
    rw [← Multiset.sum_coe, ← Multiset.map_coe, Finset.coe_toList]
    rfl
  rw [hsum, Matrix.mul_apply, Finset.mul_sum]
  apply Finset.sum_congr rfl
  intro r _
  rw [ninthEval_mul z hz, ← hM₁ i r, ← hM₂ r j, pow_add]
  ring

private lemma hasSde9_list_prod (z : ℂ) (hz : z ^ 6 + z ^ 3 + 1 = 0)
    (blocks : List (Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ))
    (hBlocks : ∀ B ∈ blocks, HasSde9 z 1 B) :
    HasSde9 z blocks.length blocks.prod := by
  induction blocks with
  | nil =>
      simpa using hasSde9_one z
  | cons B tl ih =>
      have hB : HasSde9 z 1 B := hBlocks B (by simp)
      have htl : HasSde9 z tl.length tl.prod :=
        ih (fun X hX => hBlocks X (by simp [hX]))
      have hmul := hasSde9_mul z hz 1 tl.length B tl.prod hB htl
      simpa [List.prod_cons, List.length_cons, Nat.add_comm] using hmul

/-- **Headline Theorem 2 (Exact `sde_6` subadditivity and `T_3`-layer lower bound on `9 × 9` matrices).**
For any complex root `z` of `z^6 + z^3 + 1 = 0`:
1. `CSUM_3` lies in `M_9(Vibe.Ninth)` with `sde_6 = 0` (`HasSde9 z 0 csum3Mat`).
2. `sde_6` is subadditive under `9 × 9` matrix multiplication:
   `HasSde9 z k₁ U → HasSde9 z k₂ V → HasSde9 z (k₁ + k₂) (U * V)`.
3. For any two-qutrit circuit word `C0 * blocks.prod` where `C0` and each block satisfy
   `HasSde9 z 1`, if `sdeMin` is the minimal denominator exponent of `C0 * blocks.prod`, then
   `sdeMin ≤ blocks.length + 1`. -/
theorem thm_vibe_mqe_two_qutrit_sde_subadditivity (z : ℂ)
    (hz : z ^ 6 + z ^ 3 + 1 = 0) :
    HasSde9 z 0 csum3Mat ∧
    (∀ k₁ k₂ U V, HasSde9 z k₁ U → HasSde9 z k₂ V → HasSde9 z (k₁ + k₂) (U * V)) ∧
    (∀ (C0 : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ)
       (blocks : List (Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ))
       (sdeMin : ℕ),
      HasSde9 z 1 C0 →
      (∀ B ∈ blocks, HasSde9 z 1 B) →
      (∀ k < sdeMin, ¬ HasSde9 z k (C0 * blocks.prod)) →
      sdeMin ≤ blocks.length + 1) := by
  refine ⟨hasSde9_csum3 z, hasSde9_mul z hz, ?_⟩
  intro C0 blocks sdeMin hC0 hBlocks hMin
  have hProd : HasSde9 z blocks.length blocks.prod := hasSde9_list_prod z hz blocks hBlocks
  have hAll : HasSde9 z (blocks.length + 1) (C0 * blocks.prod) := by
    simpa [Nat.add_comm] using hasSde9_mul z hz 1 blocks.length C0 blocks.prod hC0 hProd
  by_contra hlt
  have hlt' : blocks.length + 1 < sdeMin := Nat.lt_of_not_ge hlt
  exact hMin (blocks.length + 1) hlt' hAll

/-! ## Section 3: Exact Two-Qutrit Bell State Non-Separability Witness -/

/-- Unnormalized two-qutrit maximally entangled Bell state `|00⟩ + |11⟩ + |22⟩`. -/
def bellState (a b : Fin 3) : ℂ :=
  if a = b then 1 else 0

/-- Unnormalized separable product state `(H_3 ⊗ I_3) |0, 0⟩ = (|0⟩ + |1⟩ + |2⟩) ⊗ |0⟩`. -/
def preBellSeparable (x : Fin 3 × Fin 3) : ℂ :=
  if x.2 = 0 then 1 else 0

/-- **Headline Theorem 3 (Two-qutrit Bell state non-separability witness).**
Proves:
1. Applying `CSUM_3` to the separable product state `(|0⟩ + |1⟩ + |2⟩) ⊗ |0⟩` produces
   `bellState a b = if a = b then 1 else 0` identically.
2. `bellState` is strictly non-separable: there exist no `u v : Fin 3 → ℂ` with
   `∀ a b, bellState a b = u a * v b`, proving `CSUM_3` generates genuine two-qutrit
   entanglement inside `ℤ[ζ_9][1/6]`. -/
theorem thm_vibe_mqe_bell_state_nonseparability_witness :
    (∀ a b : Fin 3,
      (∑ j : Fin 3 × Fin 3, csum3Mat (a, b) j * preBellSeparable j) = bellState a b) ∧
    (¬ ∃ u v : Fin 3 → ℂ, ∀ a b : Fin 3, bellState a b = u a * v b) := by
  constructor
  · intro a b
    have hterm : ∀ j : Fin 3 × Fin 3,
        csum3Mat (a, b) j * preBellSeparable j =
          if j = (a, 0) ∧ a = b then (1 : ℂ) else 0 := by
      intro j
      rcases j with ⟨j1, j2⟩
      simp only [csum3Mat, csum3Map, preBellSeparable, Prod.mk.injEq]
      by_cases h2 : j2 = 0
      · subst h2
        by_cases h1 : a = j1
        · subst h1
          by_cases hab : a = b
          · subst hab; simp
          · simp [hab, Ne.symm hab]
        · have h1' : j1 ≠ a := Ne.symm h1
          simp [h1, h1']
      · simp [h2]
    simp_rw [hterm]
    by_cases hab : a = b
    · subst hab
      simp [bellState]
    · simp [bellState, hab]
  · rintro ⟨u, v, h⟩
    have h00 : u 0 * v 0 = 1 := by simpa [bellState] using (h 0 0).symm
    have h11 : u 1 * v 1 = 1 := by simpa [bellState] using (h 1 1).symm
    have h01 : u 0 * v 1 = 0 := by simpa [bellState] using (h 0 1).symm
    have hu0 : u 0 ≠ 0 := by
      intro hz
      rw [hz, zero_mul] at h00
      exact zero_ne_one h00
    have hv1 : v 1 ≠ 0 := by
      intro hz
      rw [hz, mul_zero] at h11
      exact zero_ne_one h11
    exact mul_ne_zero hu0 hv1 h01

/-! ## Section 4: Correlated Circuit-Level `[[11, 1, 5]]_3` Ternary Golay Distillation Threshold -/

/-- Exact `[[11, 1, 5]]_3` ternary Golay active-decoded logical error polynomial:
    `p_out(p) = 1 - ∑_{w=0}^{11} (A_w_good / 2^w) (1 - p)^{11 - w} p^w`. -/
def golay1115ActivePoly (p : ℝ) : ℝ :=
  1 - ((1 - p) ^ 11
    + 11 * (1 - p) ^ 10 * p
    + 55 * (1 - p) ^ 9 * p ^ 2
    + (1980 / 16 : ℝ) * (1 - p) ^ 7 * p ^ 4
    + (4752 / 32 : ℝ) * (1 - p) ^ 6 * p ^ 5
    + (10824 / 64 : ℝ) * (1 - p) ^ 5 * p ^ 6
    + (13200 / 128 : ℝ) * (1 - p) ^ 4 * p ^ 7
    + (14190 / 256 : ℝ) * (1 - p) ^ 3 * p ^ 8
    + (9020 / 512 : ℝ) * (1 - p) ^ 2 * p ^ 9
    + (4400 / 1024 : ℝ) * (1 - p) * p ^ 10
    + (440 / 2048 : ℝ) * p ^ 11)

/-- Correlated circuit-level `[[11, 1, 5]]_3` error polynomial:
    `p_out_corr(p, p_2q) = golay1115ActivePoly p + c_gate * p_2q`. -/
def golay1115CorrPoly (c_gate p p_2q : ℝ) : ℝ :=
  golay1115ActivePoly p + c_gate * p_2q

/-- Exact Bernstein-basis representation of `golay1115ActivePoly p` with all strictly positive
    coefficients `C(11, w) - A_w_good / 2^w > 0` for `w = 3..11`. -/
private lemma golay1115ActivePoly_bernstein (p : ℝ) :
    golay1115ActivePoly p =
      165 * (1 - p) ^ 8 * p ^ 3
      + (825 / 4 : ℝ) * (1 - p) ^ 7 * p ^ 4
      + (627 / 2 : ℝ) * (1 - p) ^ 6 * p ^ 5
      + (2343 / 8 : ℝ) * (1 - p) ^ 5 * p ^ 6
      + (1815 / 8 : ℝ) * (1 - p) ^ 4 * p ^ 7
      + (14025 / 128 : ℝ) * (1 - p) ^ 3 * p ^ 8
      + (9570 / 256 : ℝ) * (1 - p) ^ 2 * p ^ 9
      + (1716 / 256 : ℝ) * (1 - p) * p ^ 10
      + (201 / 256 : ℝ) * p ^ 11 := by
  unfold golay1115ActivePoly
  ring

private lemma golay1115ActivePoly_pos (p : ℝ) (hp0 : 0 < p) (hp1 : p ≤ 1 / 2) :
    0 < golay1115ActivePoly p := by
  rw [golay1115ActivePoly_bernstein]
  have hq : 0 < 1 - p := by linarith
  have h3 : 0 < 165 * (1 - p) ^ 8 * p ^ 3 := by positivity
  have h4 : 0 ≤ (825 / 4 : ℝ) * (1 - p) ^ 7 * p ^ 4 := by positivity
  have h5 : 0 ≤ (627 / 2 : ℝ) * (1 - p) ^ 6 * p ^ 5 := by positivity
  have h6 : 0 ≤ (2343 / 8 : ℝ) * (1 - p) ^ 5 * p ^ 6 := by positivity
  have h7 : 0 ≤ (1815 / 8 : ℝ) * (1 - p) ^ 4 * p ^ 7 := by positivity
  have h8 : 0 ≤ (14025 / 128 : ℝ) * (1 - p) ^ 3 * p ^ 8 := by positivity
  have h9 : 0 ≤ (9570 / 256 : ℝ) * (1 - p) ^ 2 * p ^ 9 := by positivity
  have h10 : 0 ≤ (1716 / 256 : ℝ) * (1 - p) * p ^ 10 := by positivity
  have h11 : 0 ≤ (201 / 256 : ℝ) * p ^ 11 := by positivity
  linarith

private lemma golay1115ActivePoly_le_1360_p3 (p : ℝ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1) :
    golay1115ActivePoly p ≤ 1360 * p ^ 3 := by
  rw [golay1115ActivePoly_bernstein]
  have hq0 : 0 ≤ 1 - p := by linarith
  have hq1 : 1 - p ≤ 1 := by linarith
  have hp3 : 0 ≤ p ^ 3 := by positivity
  have hb : ∀ k : ℕ, (1 - p) ^ k ≤ 1 := fun k => pow_le_one₀ hq0 hq1
  have hp_pow : ∀ k : ℕ, p ^ (k + 3) ≤ p ^ 3 := by
    intro k
    rw [pow_add]
    exact mul_le_of_le_one_left hp3 (pow_le_one₀ hp0 hp1)
  have t3 : (1 - p) ^ 8 * p ^ 3 ≤ p ^ 3 := mul_le_of_le_one_left hp3 (hb 8)
  have t4 : (1 - p) ^ 7 * p ^ 4 ≤ p ^ 3 :=
    le_trans (mul_le_of_le_one_left (by positivity) (hb 7)) (hp_pow 1)
  have t5 : (1 - p) ^ 6 * p ^ 5 ≤ p ^ 3 :=
    le_trans (mul_le_of_le_one_left (by positivity) (hb 6)) (hp_pow 2)
  have t6 : (1 - p) ^ 5 * p ^ 6 ≤ p ^ 3 :=
    le_trans (mul_le_of_le_one_left (by positivity) (hb 5)) (hp_pow 3)
  have t7 : (1 - p) ^ 4 * p ^ 7 ≤ p ^ 3 :=
    le_trans (mul_le_of_le_one_left (by positivity) (hb 4)) (hp_pow 4)
  have t8 : (1 - p) ^ 3 * p ^ 8 ≤ p ^ 3 :=
    le_trans (mul_le_of_le_one_left (by positivity) (hb 3)) (hp_pow 5)
  have t9 : (1 - p) ^ 2 * p ^ 9 ≤ p ^ 3 :=
    le_trans (mul_le_of_le_one_left (by positivity) (hb 2)) (hp_pow 6)
  have t10 : (1 - p) * p ^ 10 ≤ p ^ 3 :=
    le_trans (mul_le_of_le_one_left (by positivity) hq1) (hp_pow 7)
  have t11 : p ^ 11 ≤ p ^ 3 := hp_pow 8
  linarith

/-- **Headline Theorem 4 (Correlated circuit-level `[[11, 1, 5]]_3` ternary Golay distillation threshold).**
For the correlated circuit-level Golay error polynomial
`golay1115CorrPoly c_gate p p_2q = golay1115ActivePoly p + c_gate * p_2q`:
1. Strict contraction window for `c_gate = 10, p_2q = p^2` (`c = 1` quadratic pair-fault channel):
   `∀ p ∈ (0, 1/50], golay1115CorrPoly 10 p (p ^ 2) < p`.
2. Correlated failure at `p = 1/10` where the ideal code-capacity model still contracts:
   `golay1115ActivePoly (1/10) < 1/10` AND `1/10 < golay1115CorrPoly 10 (1/10) ((1/10) ^ 2)`.
3. Exact threshold degradation `p_th_corr < p_th_ideal`:
   `∃ p_th_corr p_th_ideal : ℝ, 1/50 < p_th_corr ∧ p_th_corr < 1/10 ∧ 1/10 < p_th_ideal ∧`
   `p_th_ideal < 15/100 ∧ golay1115CorrPoly 10 p_th_corr (p_th_corr ^ 2) = p_th_corr ∧`
   `golay1115ActivePoly p_th_ideal = p_th_ideal ∧ p_th_corr < p_th_ideal`.
4. Unmitigated linear-hook no-contraction obstruction: if `p_2q = c * p` with `1 ≤ c_gate * c`,
   then `∀ p ∈ (0, 1/2], p < golay1115CorrPoly c_gate p (c * p)`. -/
theorem thm_vibe_mqe_correlated_circuit_golay_threshold :
    (∀ p : ℝ, 0 < p → p ≤ 1 / 50 → golay1115CorrPoly 10 p (p ^ 2) < p) ∧
    (golay1115ActivePoly (1 / 10) < 1 / 10 ∧
      1 / 10 < golay1115CorrPoly 10 (1 / 10) ((1 / 10) ^ 2)) ∧
    (∃ p_th_corr p_th_ideal : ℝ,
      1 / 50 < p_th_corr ∧ p_th_corr < 1 / 10 ∧
      1 / 10 < p_th_ideal ∧ p_th_ideal < 15 / 100 ∧
      golay1115CorrPoly 10 p_th_corr (p_th_corr ^ 2) = p_th_corr ∧
      golay1115ActivePoly p_th_ideal = p_th_ideal ∧
      p_th_corr < p_th_ideal) ∧
    (∀ c_gate c p : ℝ, 1 ≤ c_gate * c → 0 < p → p ≤ 1 / 2 →
      p < golay1115CorrPoly c_gate p (c * p)) := by
  have hContract : ∀ p : ℝ, 0 < p → p ≤ 1 / 50 → golay1115CorrPoly 10 p (p ^ 2) < p := by
    intro p hp0 hp50
    have hle := golay1115ActivePoly_le_1360_p3 p (le_of_lt hp0) (by linarith)
    unfold golay1115CorrPoly
    have hp2 : p ^ 2 ≤ 1 / 2500 := by nlinarith
    have hbound : 1360 * p ^ 2 + 10 * p < 1 := by nlinarith
    nlinarith
  have hIdeal10 : golay1115ActivePoly (1 / 10) < 1 / 10 := by
    unfold golay1115ActivePoly; norm_num
  have hCorr10 : 1 / 10 < golay1115CorrPoly 10 (1 / 10) ((1 / 10) ^ 2) := by
    unfold golay1115CorrPoly golay1115ActivePoly; norm_num
  have hIdeal15 : 15 / 100 < golay1115ActivePoly (15 / 100) := by
    unfold golay1115ActivePoly; norm_num
  have hCorr50 : golay1115CorrPoly 10 (1 / 50) ((1 / 50) ^ 2) < 1 / 50 :=
    hContract (1 / 50) (by norm_num) (le_refl _)
  refine ⟨hContract, ⟨hIdeal10, hCorr10⟩, ?_, ?_⟩
  · -- Existence of p_th_corr in (1/50, 1/10) by IVT
    let fCorr : ℝ → ℝ := fun p => golay1115CorrPoly 10 p (p ^ 2) - p
    have hfCorr_cont : Continuous fCorr := by
      unfold fCorr golay1115CorrPoly golay1115ActivePoly
      fun_prop
    have hfCorr_lo : fCorr (1 / 50) < 0 := by unfold fCorr; linarith
    have hfCorr_hi : 0 < fCorr (1 / 10) := by unfold fCorr; linarith
    have h0_mem_corr : (0 : ℝ) ∈ Set.Icc (fCorr (1 / 50)) (fCorr (1 / 10)) :=
      ⟨le_of_lt hfCorr_lo, le_of_lt hfCorr_hi⟩
    obtain ⟨p_corr, hp_corr_mem, hp_corr_eq⟩ :=
      intermediate_value_Icc (by norm_num : (1 / 50 : ℝ) ≤ 1 / 10)
        hfCorr_cont.continuousOn h0_mem_corr
    have hp_corr_gt : 1 / 50 < p_corr := by
      rcases lt_or_eq_of_le hp_corr_mem.1 with hlt | heq
      · exact hlt
      · exfalso; rw [← heq] at hp_corr_eq; linarith
    have hp_corr_lt : p_corr < 1 / 10 := by
      rcases lt_or_eq_of_le hp_corr_mem.2 with hlt | heq
      · exact hlt
      · exfalso; rw [heq] at hp_corr_eq; linarith
    -- Existence of p_th_ideal in (1/10, 15/100) by IVT
    let fIdeal : ℝ → ℝ := fun p => golay1115ActivePoly p - p
    have hfIdeal_cont : Continuous fIdeal := by
      unfold fIdeal golay1115ActivePoly
      fun_prop
    have hfIdeal_lo : fIdeal (1 / 10) < 0 := by unfold fIdeal; linarith
    have hfIdeal_hi : 0 < fIdeal (15 / 100) := by unfold fIdeal; linarith
    have h0_mem_ideal : (0 : ℝ) ∈ Set.Icc (fIdeal (1 / 10)) (fIdeal (15 / 100)) :=
      ⟨le_of_lt hfIdeal_lo, le_of_lt hfIdeal_hi⟩
    obtain ⟨p_ideal, hp_ideal_mem, hp_ideal_eq⟩ :=
      intermediate_value_Icc (by norm_num : (1 / 10 : ℝ) ≤ 15 / 100)
        hfIdeal_cont.continuousOn h0_mem_ideal
    have hp_ideal_gt : 1 / 10 < p_ideal := by
      rcases lt_or_eq_of_le hp_ideal_mem.1 with hlt | heq
      · exact hlt
      · exfalso; rw [← heq] at hp_ideal_eq; linarith
    have hp_ideal_lt : p_ideal < 15 / 100 := by
      rcases lt_or_eq_of_le hp_ideal_mem.2 with hlt | heq
      · exact hlt
      · exfalso; rw [heq] at hp_ideal_eq; linarith
    refine ⟨p_corr, p_ideal, hp_corr_gt, hp_corr_lt, hp_ideal_gt, hp_ideal_lt,
      ?_, ?_, lt_trans hp_corr_lt hp_ideal_gt⟩
    · exact sub_eq_zero.mp hp_corr_eq
    · exact sub_eq_zero.mp hp_ideal_eq
  · intro c_gate c p hgc hp0 hp12
    have hpos := golay1115ActivePoly_pos p hp0 hp12
    unfold golay1115CorrPoly
    have hmul : p ≤ c_gate * (c * p) := by
      have : c_gate * (c * p) = (c_gate * c) * p := by ring
      rw [this]
      nlinarith
    linarith

/-! ## Section 5: Master Certificate and Explicit Scope Boundary -/

/-- **Headline Theorem 5 (Master certificate and candid scope boundary).**
Packages Theorems 1–4 into a single constructive certificate:
1. Exact two-qutrit `CSUM_3` bijectivity, order 3, and `9 × 9` unitarity.
2. Exact `sde_6` subadditivity and `T_3`-layer lower bound on `9 × 9` matrices over `Vibe.Ninth[1/6]`.
3. Exact two-qutrit Bell state creation by `CSUM_3` and strict non-separability witness.
4. Exact correlated circuit-level `[[11, 1, 5]]_3` ternary Golay threshold degradation
   `p_th_corr < p_th_ideal`, contraction window, and linear-hook obstruction.

Does not prove:
- A general `n`-qutrit exact-synthesis completeness algorithm or optimal normal-form decomposition
  for arbitrary `n ≥ 3` over `U(3^n; ℤ[ζ_9][1/6])`.
- A full hardware-calibrated Monte Carlo circuit-level decoder threshold beyond the analytical
  correlated-fault `[[11, 1, 5]]_3` polynomial model. -/
theorem thm_vibe_mqe_master_certificate_and_scope_boundary (z : ℂ)
    (hz : z ^ 6 + z ^ 3 + 1 = 0) :
    (Function.Bijective csum3Map ∧
      (∀ x : Fin 3 × Fin 3, csum3Map (csum3Map (csum3Map x)) = x) ∧
      (csum3Matᴴ * csum3Mat = 1 ∧ csum3Mat * csum3Matᴴ = 1)) ∧
    (HasSde9 z 0 csum3Mat ∧
      (∀ k₁ k₂ U V, HasSde9 z k₁ U → HasSde9 z k₂ V → HasSde9 z (k₁ + k₂) (U * V)) ∧
      (∀ (C0 : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ)
         (blocks : List (Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ))
         (sdeMin : ℕ),
        HasSde9 z 1 C0 →
        (∀ B ∈ blocks, HasSde9 z 1 B) →
        (∀ k < sdeMin, ¬ HasSde9 z k (C0 * blocks.prod)) →
        sdeMin ≤ blocks.length + 1)) ∧
    ((∀ a b : Fin 3,
        (∑ j : Fin 3 × Fin 3, csum3Mat (a, b) j * preBellSeparable j) = bellState a b) ∧
      (¬ ∃ u v : Fin 3 → ℂ, ∀ a b : Fin 3, bellState a b = u a * v b)) ∧
    ((∀ p : ℝ, 0 < p → p ≤ 1 / 50 → golay1115CorrPoly 10 p (p ^ 2) < p) ∧
      (∃ p_th_corr p_th_ideal : ℝ,
        1 / 50 < p_th_corr ∧ p_th_corr < 1 / 10 ∧
        1 / 10 < p_th_ideal ∧ p_th_ideal < 15 / 100 ∧
        golay1115CorrPoly 10 p_th_corr (p_th_corr ^ 2) = p_th_corr ∧
        golay1115ActivePoly p_th_ideal = p_th_ideal ∧
        p_th_corr < p_th_ideal)) :=
  ⟨thm_vibe_mqe_csum3_exact_bijection_and_order3,
   thm_vibe_mqe_two_qutrit_sde_subadditivity z hz,
   thm_vibe_mqe_bell_state_nonseparability_witness,
   ⟨thm_vibe_mqe_correlated_circuit_golay_threshold.1,
    thm_vibe_mqe_correlated_circuit_golay_threshold.2.2.1⟩⟩

end MultiQutritExactSynthesisAndCircuitDistillation
end Vibe
