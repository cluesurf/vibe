module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Block
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic
public import Mathlib.GroupTheory.Perm.Sign
public import Mathlib.LinearAlgebra.Matrix.Block
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Even Unimodular `E₁₀ = II_{9, 1}` Parent, `E₆ × A₂` Folding, and `II_{25, 1}` Borcherds Gluing

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing: (1) the exact
even unimodular `10 × 10` Cartan matrix `G_{E₁₀}` (`det = -1`, `ldltLE10Int.det = 2520¹⁰`,
signature `(9, 1)`, explicit `P ∈ GL(10, ℤ)` with `Pᵀ G_{E₁₀} P = G_{E₈} ⊕ U`), the general
unimodular primitive reflection-norm obstruction, the `ℤ₂`-folded primitive isometric embedding of
`{3, 3, 3, 4, 3}` inside `E₆^{++} ⊂ E₁₀` with pairwise distinct generators `R₀..R₅ ∈ W(E₁₀)`
(verified constructively via explicit simple-reflection descent words), all 15 exact Coxeter braid
orders (`(R₃ R₄)² ≠ 1`), and primitive `V_⊥ = D₄` with constructive `σ = -I_{D₄} ∈ W(D₄) ⊂ W(E₁₀)`
and `A₂ ⊕ A₂(2)` action, (2) the exact `240`-root `E₈` characterization (`↔`), `E₆` adjoint
`40 D₅ + 16̄_{+3} + 16_{-3}` with `D₅` minus-count parity, `U(1)_ψ` and `U(1)_X` branching
(`16 = 10_{+1} ⊕ 5̄_{-3} ⊕ 1_{+5}`, `10 = 5_{-2} ⊕ 5̄_{+2}`, vanishing `U(1)_X` anomaly traces),
`Nodup` `270`-triple Freudenthal cubic `↔` census with `∀ g₀ : Fin 3` same-generation obstruction,
`e8SimpleRootDoubled` isometry, `E₈` norm ceiling, and four `E₁₀` `ℓ = 1` real-root Higgs witnesses
with exact `D₅` and `A₂` Dynkin labels and constructive `W(E₁₀)` orbit descents, and (3) `ρ_{E₁₀}`
(`ρ² = -1240`), simplex vertices, `𝒢₂₄`, `Λ₂₄` (`det = +1`, pos-def, unconditional `N₂ = 0`),
Conway's null `ρ_{25, 1}`, all-shell `Spin(8)` triality bijections and `E₈` coset gluing over
`D₄ × D₄`, `Θ_{D₄}² + 3 q Θ_{D₄, s}² = E₄` through `q⁸`, and truncated univariate series `Δ = η²⁴`,
`E₄³ - 720 Δ`, and `(j - 744) Δ = E₄³ - 744 Δ` through `q⁵`.

Does not prove: (1) chiral projection from vector-like `E₈` (`(27, 3) ⊕ (27̄, 3̄)`) to chiral
`3 × 16_L` without an external orbifold or boundary condition, (2) dynamical mass splitting of the
infinite exotic and imaginary root towers accompanying `120_H` and `126̄_H` at `E₁₀` level
`ℓ_{E₉} = 1`, (3) selection of the `U(1)_X` bulk-flux slope `(5, 2, 8)` or `(5, 3, 7)`, the `14`
dimensionless Yukawa couplings, the flux polynomial `P(u) = 1 + 6u + 10u²`, or the weight-`-3`
factor `η(τ)⁻⁶` (`η(τ)⁻²⁴ = Δ(τ)⁻¹` has weight `-12`), (4) equality of `Θ_{E₈}` with `E₄` beyond
`q⁸`, equality of the truncated univariate series `E₄³ - 720 Δ` with the Leech lattice theta series
`Θ_{Λ₂₄}` at `q²` (`196,560`) and higher shells (only `N₀ = 1` and unconditional `N₂(Λ₂₄) = 0` are
proved on `Λ₂₄`), or modularity in `M₁₂(SL₂(ℤ))`, and (5) the bivariate Borcherds denominator
product identity `p⁻¹ ∏ (1 - p^m q^n)^{c(mn)} = j(p) - j(q)` (verified through `p⁴ q⁴` in the
companion TS lab, not formalized in Lean).

Headline theorems:
1. `Vibe.E10UnimodularParentE6A2FoldingAndBorcherdsGluing.thm_eubg_e10_unimodular_isomorphism_norm4_nogo_and_folded_33343_d4_embedding`
2. `Vibe.E10UnimodularParentE6A2FoldingAndBorcherdsGluing.thm_eubg_e8_e6_a2_240_root_decomposition_freudenthal_cubic_and_e10_level1_higgs`
3. `Vibe.E10UnimodularParentE6A2FoldingAndBorcherdsGluing.thm_eubg_e10_weyl_vector_leech_conway_null_and_d4_triality_e4_gluing`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

namespace Vibe
namespace E10UnimodularParentE6A2FoldingAndBorcherdsGluing

open scoped BigOperators Matrix
open Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding (gramV6 coxeter33343Gen)

/-! ## Section 0: General Matrix Determinant Lemma and Reflection Algebra -/

private theorem det_one_add_mul_comm {n m : ℕ} {R : Type*} [CommRing R]
    (A : Matrix (Fin n) (Fin m) R) (B : Matrix (Fin m) (Fin n) R) :
    (1 + A * B).det = (1 + B * A).det := by
  let M₁ : Matrix (Fin n ⊕ Fin m) (Fin n ⊕ Fin m) R := Matrix.fromBlocks 1 A (-B) 1
  let M₂ : Matrix (Fin n ⊕ Fin m) (Fin n ⊕ Fin m) R := Matrix.fromBlocks 1 (-A) 0 1
  have h12 : M₁ * M₂ = Matrix.fromBlocks 1 0 (-B) (1 + B * A) := by
    change Matrix.fromBlocks 1 A (-B) 1 * Matrix.fromBlocks 1 (-A) 0 1 = _
    rw [Matrix.fromBlocks_multiply]
    congr 1 <;> simp [add_comm]
  have h21 : M₂ * M₁ = Matrix.fromBlocks (1 + A * B) 0 (-B) 1 := by
    change Matrix.fromBlocks 1 (-A) 0 1 * Matrix.fromBlocks 1 A (-B) 1 = _
    rw [Matrix.fromBlocks_multiply]
    congr 1 <;> simp
  have hdet12 : (M₁ * M₂).det = (1 + B * A).det := by
    rw [h12, Matrix.det_fromBlocks_zero₁₂, Matrix.det_one, one_mul]
  have hdet21 : (M₂ * M₁).det = (1 + A * B).det := by
    rw [h21, Matrix.det_fromBlocks_zero₁₂, Matrix.det_one, mul_one]
  calc
    (1 + A * B).det = (M₂ * M₁).det := hdet21.symm
    _ = M₂.det * M₁.det := Matrix.det_mul M₂ M₁
    _ = M₁.det * M₂.det := mul_comm _ _
    _ = (M₁ * M₂).det := (Matrix.det_mul M₁ M₂).symm
    _ = (1 + B * A).det := hdet12

private theorem det_one_sub_vecMulVec {n : ℕ} {R : Type*} [CommRing R]
    (u v : Fin n → R) :
    (1 - Matrix.vecMulVec u v).det = 1 - u ⬝ᵥ v := by
  let A : Matrix (Fin n) (Fin 1) R := Matrix.of fun i _ => -u i
  let B : Matrix (Fin 1) (Fin n) R := Matrix.of fun _ j => v j
  have hAB : 1 + A * B = 1 - Matrix.vecMulVec u v := by
    ext i j
    simp [A, B, Matrix.mul_apply, Matrix.vecMulVec_apply, sub_eq_add_neg]
  have hBA : ((1 : Matrix (Fin 1) (Fin 1) R) + B * A) 0 0 = 1 - u ⬝ᵥ v := by
    simp only [Matrix.add_apply, Matrix.one_apply_eq, Matrix.mul_apply, A, B, Matrix.of_apply,
      dotProduct, sub_eq_add_neg]
    rw [← Finset.sum_neg_distrib]
    congr 1
    refine Finset.sum_congr rfl fun k _ => ?_
    ring
  rw [← hAB, det_one_add_mul_comm, Matrix.det_fin_one, hBA]

/-- Exact integer reflection matrix `s_r(x) = x - (rᵀ G x) r` across a norm-2 root `r` in a lattice
    with symmetric Gram matrix `G`. -/
def reflMat {n : ℕ} (G : Matrix (Fin n) (Fin n) ℤ) (r : Fin n → ℤ) : Matrix (Fin n) (Fin n) ℤ :=
  1 - Matrix.vecMulVec r (G.mulVec r)

private theorem reflMat_invol {n : ℕ} (G : Matrix (Fin n) (Fin n) ℤ) (r : Fin n → ℤ)
    (hnorm : r ⬝ᵥ G.mulVec r = 2) :
    reflMat G r * reflMat G r = 1 := by
  have hdot : (G.mulVec r) ⬝ᵥ r = 2 := by
    rw [dotProduct_comm]
    exact hnorm
  have hmul : Matrix.vecMulVec r (G.mulVec r) * Matrix.vecMulVec r (G.mulVec r) =
      (2 : ℤ) • Matrix.vecMulVec r (G.mulVec r) := by
    ext a b
    simp only [Matrix.mul_apply, Matrix.vecMulVec_apply, Matrix.smul_apply, smul_eq_mul]
    calc
      ∑ k : Fin n, r a * G.mulVec r k * (r k * G.mulVec r b)
          = (r a * G.mulVec r b) * ∑ k : Fin n, G.mulVec r k * r k := by
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun k _ => ?_
            ring
      _ = (r a * G.mulVec r b) * 2 := by rw [← dotProduct, hdot]
      _ = 2 * (r a * G.mulVec r b) := by ring
  unfold reflMat
  rw [mul_sub, sub_mul, sub_mul, one_mul, mul_one, one_mul, hmul]
  ext a b
  simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
  ring

private theorem reflMat_preserves_gram {n : ℕ} (G : Matrix (Fin n) (Fin n) ℤ)
    (hSymm : G.IsSymm) (r : Fin n → ℤ) (hnorm : r ⬝ᵥ G.mulVec r = 2) :
    (reflMat G r)ᵀ * G * reflMat G r = G := by
  have hGrT : (Matrix.vecMulVec r (G.mulVec r))ᵀ * G =
      Matrix.vecMulVec (G.mulVec r) (G.mulVec r) := by
    ext i j
    simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.vecMulVec_apply]
    calc
      ∑ k : Fin n, r k * G.mulVec r i * G k j
          = G.mulVec r i * ∑ k : Fin n, G j k * r k := by
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun k _ => ?_
            have hkj : G k j = G j k := by
              have := congrFun (congrFun hSymm.eq j) k
              simpa [Matrix.transpose_apply] using this
            rw [hkj]
            ring
      _ = G.mulVec r i * G.mulVec r j := by rfl
  have hGmul : G * Matrix.vecMulVec r (G.mulVec r) =
      Matrix.vecMulVec (G.mulVec r) (G.mulVec r) := by
    ext i j
    simp only [Matrix.mul_apply, Matrix.vecMulVec_apply]
    calc
      ∑ k : Fin n, G i k * (r k * G.mulVec r j)
          = (∑ k : Fin n, G i k * r k) * G.mulVec r j := by
            rw [Finset.sum_mul]
            refine Finset.sum_congr rfl fun k _ => ?_
            ring
      _ = G.mulVec r i * G.mulVec r j := by rfl
  have hquad : Matrix.vecMulVec (G.mulVec r) (G.mulVec r) * Matrix.vecMulVec r (G.mulVec r) =
      (2 : ℤ) • Matrix.vecMulVec (G.mulVec r) (G.mulVec r) := by
    ext i j
    simp only [Matrix.mul_apply, Matrix.vecMulVec_apply, Matrix.smul_apply, smul_eq_mul]
    calc
      ∑ k : Fin n, G.mulVec r i * G.mulVec r k * (r k * G.mulVec r j)
          = (G.mulVec r i * G.mulVec r j) * (r ⬝ᵥ G.mulVec r) := by
            rw [dotProduct, Finset.mul_sum]
            refine Finset.sum_congr rfl fun k _ => ?_
            ring
      _ = 2 * (G.mulVec r i * G.mulVec r j) := by rw [hnorm]; ring
  unfold reflMat
  rw [Matrix.transpose_sub, Matrix.transpose_one, sub_mul, one_mul, hGrT,
    mul_sub, mul_one, sub_mul, hGmul, hquad]
  ext i j
  simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
  ring

private theorem reflMat_det {n : ℕ} (G : Matrix (Fin n) (Fin n) ℤ) (r : Fin n → ℤ)
    (hnorm : r ⬝ᵥ G.mulVec r = 2) :
    (reflMat G r).det = -1 := by
  unfold reflMat
  rw [det_one_sub_vecMulVec, hnorm]
  norm_num

private theorem reflMat_comm_of_orth {n : ℕ} (G : Matrix (Fin n) (Fin n) ℤ)
    (hSymm : G.IsSymm) (r₁ r₂ : Fin n → ℤ) (horth : r₁ ⬝ᵥ G.mulVec r₂ = 0) :
    reflMat G r₁ * reflMat G r₂ = reflMat G r₂ * reflMat G r₁ := by
  have horth21 : r₂ ⬝ᵥ G.mulVec r₁ = 0 := by
    calc
      r₂ ⬝ᵥ G.mulVec r₁ = ∑ i : Fin n, r₂ i * ∑ j : Fin n, G i j * r₁ j := rfl
      _ = ∑ j : Fin n, r₁ j * ∑ i : Fin n, G j i * r₂ i := by
        simp_rw [Finset.mul_sum]
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun i _ => ?_
        have hij : G i j = G j i := by
          have := congrFun (congrFun hSymm.eq j) i
          simpa [Matrix.transpose_apply] using this
        rw [hij]
        ring
      _ = r₁ ⬝ᵥ G.mulVec r₂ := rfl
      _ = 0 := horth
  have h12 : Matrix.vecMulVec r₁ (G.mulVec r₁) * Matrix.vecMulVec r₂ (G.mulVec r₂) = 0 := by
    ext i j
    simp only [Matrix.mul_apply, Matrix.vecMulVec_apply, Matrix.zero_apply]
    calc
      ∑ k : Fin n, r₁ i * G.mulVec r₁ k * (r₂ k * G.mulVec r₂ j)
          = (r₁ i * G.mulVec r₂ j) * (r₂ ⬝ᵥ G.mulVec r₁) := by
            rw [dotProduct, Finset.mul_sum]
            refine Finset.sum_congr rfl fun k _ => ?_
            ring
      _ = 0 := by rw [horth21, mul_zero]
  have h21 : Matrix.vecMulVec r₂ (G.mulVec r₂) * Matrix.vecMulVec r₁ (G.mulVec r₁) = 0 := by
    ext i j
    simp only [Matrix.mul_apply, Matrix.vecMulVec_apply, Matrix.zero_apply]
    calc
      ∑ k : Fin n, r₂ i * G.mulVec r₂ k * (r₁ k * G.mulVec r₁ j)
          = (r₂ i * G.mulVec r₁ j) * (r₁ ⬝ᵥ G.mulVec r₂) := by
            rw [dotProduct, Finset.mul_sum]
            refine Finset.sum_congr rfl fun k _ => ?_
            ring
      _ = 0 := by rw [horth, mul_zero]
  unfold reflMat
  rw [sub_mul, mul_sub, mul_sub, h12, sub_mul, mul_sub, mul_sub, h21]
  simp only [one_mul, mul_one, sub_zero]
  abel

private theorem reflMat_neg {n : ℕ} (G : Matrix (Fin n) (Fin n) ℤ) (r : Fin n → ℤ) :
    reflMat G (-r) = reflMat G r := by
  ext i j
  simp only [reflMat, Matrix.sub_apply, Matrix.vecMulVec_apply, Pi.neg_apply, Matrix.mulVec_neg]
  ring

private theorem reflMat_mulVec {n : ℕ} (G : Matrix (Fin n) (Fin n) ℤ) (r x : Fin n → ℤ) :
    (reflMat G r).mulVec x = x - (G.mulVec r ⬝ᵥ x) • r := by
  unfold reflMat
  rw [Matrix.sub_mulVec, Matrix.one_mulVec]
  ext i
  simp only [Pi.sub_apply, Pi.smul_apply, smul_eq_mul, Matrix.mulVec, dotProduct,
    Matrix.vecMulVec_apply]
  congr 1
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun j _ => ?_
  ring

private theorem reflMat_conj {n : ℕ} (G g gInv : Matrix (Fin n) (Fin n) ℤ)
    (hIso : gᵀ * G * g = G) (hMulR : g * gInv = 1) (r : Fin n → ℤ) :
    g * reflMat G r * gInv = reflMat G (g.mulVec r) := by
  have hGmul : gInvᵀ * G = G * g := by
    calc
      gInvᵀ * G = gInvᵀ * (gᵀ * G * g) := by rw [hIso]
      _ = (gInvᵀ * gᵀ) * (G * g) := by simp [Matrix.mul_assoc]
      _ = (g * gInv)ᵀ * (G * g) := by rw [Matrix.transpose_mul]
      _ = G * g := by rw [hMulR, Matrix.transpose_one, Matrix.one_mul]
  have hrank : g * Matrix.vecMulVec r (G.mulVec r) * gInv =
      Matrix.vecMulVec (g.mulVec r) (G.mulVec (g.mulVec r)) := by
    ext i j
    simp only [Matrix.mul_apply, Matrix.vecMulVec_apply]
    have hGr : G.mulVec (g.mulVec r) j = ∑ b : Fin n, G.mulVec r b * gInv b j := by
      have h1 : G.mulVec (g.mulVec r) j = (gInvᵀ * G).mulVec r j := by
        rw [hGmul, Matrix.mulVec_mulVec]
      rw [h1, ← Matrix.mulVec_mulVec]
      simp only [Matrix.mulVec, dotProduct, Matrix.transpose_apply]
      refine Finset.sum_congr rfl fun b _ => mul_comm _ _
    rw [hGr]
    calc
      ∑ b : Fin n, (∑ a : Fin n, g i a * (r a * G.mulVec r b)) * gInv b j
          = ∑ b : Fin n, ((∑ a : Fin n, g i a * r a) * G.mulVec r b) * gInv b j := by
            refine Finset.sum_congr rfl fun b _ => ?_
            congr 1
            rw [Finset.sum_mul]
            refine Finset.sum_congr rfl fun a _ => ?_
            ring
      _ = (∑ a : Fin n, g i a * r a) * ∑ b : Fin n, G.mulVec r b * gInv b j := by
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun b _ => ?_
            ring
      _ = g.mulVec r i * ∑ b : Fin n, G.mulVec r b * gInv b j := rfl
  unfold reflMat
  rw [mul_sub, mul_one, sub_mul, hMulR, hrank]

private theorem even_quadratic_of_symm_even_diag {n : ℕ} (G : Matrix (Fin n) (Fin n) ℤ)
    (hSymm : G.IsSymm) (hDiag : ∀ i : Fin n, 2 ∣ G i i) (x : Fin n → ℤ) :
    2 ∣ x ⬝ᵥ G.mulVec x := by
  have hsplit : x ⬝ᵥ G.mulVec x =
      (∑ i : Fin n, x i * G i i * x i) +
      2 * (∑ i : Fin n, ∑ j ∈ Finset.univ.filter (fun j : Fin n => i < j), x i * G i j * x j) := by
    have hsum : x ⬝ᵥ G.mulVec x = ∑ i : Fin n, ∑ j : Fin n, x i * G i j * x j := by
      simp only [dotProduct, Matrix.mulVec, Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      ring
    rw [hsum]
    have hpart : ∀ i : Fin n,
        ∑ j : Fin n, x i * G i j * x j =
          x i * G i i * x i +
          (∑ j ∈ Finset.univ.filter (fun j : Fin n => i < j), x i * G i j * x j) +
          (∑ j ∈ Finset.univ.filter (fun j : Fin n => j < i), x i * G i j * x j) := by
      intro i
      have h1 : (Finset.univ : Finset (Fin n)) =
          {i} ∪ (Finset.univ.filter (fun j : Fin n => i < j) ∪
            Finset.univ.filter (fun j : Fin n => j < i)) := by
        ext j
        simp only [Finset.mem_univ, Finset.mem_union, Finset.mem_singleton, Finset.mem_filter,
          true_and, true_iff]
        rcases lt_trichotomy i j with hlt | heq | hgt
        · exact Or.inr (Or.inl hlt)
        · exact Or.inl heq.symm
        · exact Or.inr (Or.inr hgt)
      have hd1 : Disjoint ({i} : Finset (Fin n))
          (Finset.univ.filter (fun j : Fin n => i < j) ∪
            Finset.univ.filter (fun j : Fin n => j < i)) := by
        simp
      have hd2 : Disjoint (Finset.univ.filter (fun j : Fin n => i < j))
          (Finset.univ.filter (fun j : Fin n => j < i)) := by
        rw [Finset.disjoint_left]
        intro j hj1 hj2
        simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hj1 hj2
        exact lt_asymm hj1 hj2
      conv_lhs => rw [h1]
      rw [Finset.sum_union hd1, Finset.sum_union hd2, Finset.sum_singleton, add_assoc]
    simp_rw [hpart, Finset.sum_add_distrib]
    have hlow :
        ∑ i : Fin n, ∑ j ∈ Finset.univ.filter (fun j : Fin n => j < i), x i * G i j * x j =
        ∑ i : Fin n, ∑ j ∈ Finset.univ.filter (fun j : Fin n => i < j), x i * G i j * x j := by
      simp_rw [Finset.sum_filter]
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun i _ => ?_
      by_cases hlt : j < i
      · have hij : G i j = G j i := by
          have := congrFun (congrFun hSymm.eq j) i
          simpa [Matrix.transpose_apply] using this
        simp [hlt, hij]
        ring
      · simp [hlt]
    rw [hlow]
    ring
  rw [hsplit]
  refine dvd_add ?_ (dvd_mul_right 2 _)
  refine Finset.dvd_sum fun i _ => ?_
  rcases hDiag i with ⟨k, hk⟩
  refine ⟨x i * k * x i, ?_⟩
  rw [hk]
  ring

private theorem mat_eq_of_list_all {m n : ℕ} (A B : Matrix (Fin m) (Fin n) ℤ)
    (h : (List.finRange m).all (fun i => (List.finRange n).all (fun j => A i j == B i j)) = true) :
    A = B := by
  ext i j
  have hi := List.all_eq_true.mp h i (List.mem_finRange i)
  have hj := List.all_eq_true.mp hi j (List.mem_finRange j)
  exact beq_iff_eq.mp hj

private theorem forall_lt_zero_of_list_all {n : ℕ} (M : Matrix (Fin n) (Fin n) ℤ)
    (h : (List.finRange n).all (fun i => (List.finRange n).all (fun j =>
      !(decide (i.val < j.val)) || M i j == 0)) = true) :
    ∀ i j : Fin n, i < j → M i j = 0 := by
  intro i j hij
  have hi := List.all_eq_true.mp h i (List.mem_finRange i)
  have hj := List.all_eq_true.mp hi j (List.mem_finRange j)
  have hlt : decide (i.val < j.val) = true := decide_eq_true hij
  simp only [hlt, Bool.not_true, Bool.false_or, beq_iff_eq] at hj
  exact hj

private theorem forall_gt_zero_of_list_all {n : ℕ} (M : Matrix (Fin n) (Fin n) ℤ)
    (h : (List.finRange n).all (fun i => (List.finRange n).all (fun j =>
      !(decide (j.val < i.val)) || M i j == 0)) = true) :
    ∀ i j : Fin n, j < i → M i j = 0 := by
  intro i j hij
  have hi := List.all_eq_true.mp h i (List.mem_finRange i)
  have hj := List.all_eq_true.mp hi j (List.mem_finRange j)
  have hlt : decide (j.val < i.val) = true := decide_eq_true hij
  simp only [hlt, Bool.not_true, Bool.false_or, beq_iff_eq] at hj
  exact hj

/-! ## Section 1: Exact `E₁₀ = II_{9, 1}` Unimodular Isomorphism, Norm-4 No-Go, Folded `{3, 3, 3, 4, 3}`, and Transverse `D₄` -/

/-- Exact `10 × 10` Cartan matrix `G_{E₁₀}` of `E₁₀ = T_{2, 3, 7}` (spine `0-1-2-3-4-5-6-7-8` and
    branch node `9` attached to `6`). -/
def gramE10 : Matrix (Fin 10) (Fin 10) ℤ :=
  Matrix.of fun i j =>
    if i = j then 2
    else if (i.val + 1 = j.val ∧ j.val ≤ 8) ∨ (j.val + 1 = i.val ∧ i.val ≤ 8) then -1
    else if (i.val = 6 ∧ j.val = 9) ∨ (i.val = 9 ∧ j.val = 6) then -1
    else 0

/-- Exact integer inverse `G_{E₁₀}⁻¹ ∈ GL(10, ℤ)` of `gramE10`. -/
def gramE10Inv : Matrix (Fin 10) (Fin 10) ℤ :=
  !![ 0,  -1,  -2,  -3,  -4,  -5,  -6,  -4,  -2,  -3;
     -1,  -2,  -4,  -6,  -8, -10, -12,  -8,  -4,  -6;
     -2,  -4,  -6,  -9, -12, -15, -18, -12,  -6,  -9;
     -3,  -6,  -9, -12, -16, -20, -24, -16,  -8, -12;
     -4,  -8, -12, -16, -20, -25, -30, -20, -10, -15;
     -5, -10, -15, -20, -25, -30, -36, -24, -12, -18;
     -6, -12, -18, -24, -30, -36, -42, -28, -14, -21;
     -4,  -8, -12, -16, -20, -24, -28, -18,  -9, -14;
     -2,  -4,  -6,  -8, -10, -12, -14,  -9,  -4,  -7;
     -3,  -6,  -9, -12, -15, -18, -21, -14,  -7, -10]

/-- Exact integer-scaled (`2520 × L`) lower-triangular factor for `L * diag(D) * Lᵀ = 2520³ • gramE10`. -/
def ldltLE10Int : Matrix (Fin 10) (Fin 10) ℤ :=
  Matrix.of fun i j =>
    if i = j then 2520
    else if i.val = 1 ∧ j.val = 0 then -1260
    else if i.val = 2 ∧ j.val = 1 then -1680
    else if i.val = 3 ∧ j.val = 2 then -1890
    else if i.val = 4 ∧ j.val = 3 then -2016
    else if i.val = 5 ∧ j.val = 4 then -2100
    else if i.val = 6 ∧ j.val = 5 then -2160
    else if i.val = 7 ∧ j.val = 6 then -2205
    else if i.val = 8 ∧ j.val = 7 then -2240
    else if i.val = 9 ∧ j.val = 6 then -2205
    else if i.val = 9 ∧ j.val = 7 then -1960
    else if i.val = 9 ∧ j.val = 8 then -1764
    else 0

/-- Exact integer-scaled (`2520 × D`) diagonal factor of `gramE10` exhibiting signature `(9, 1)`
    and `det = -1`. -/
def ldltDE10Int : Fin 10 → ℤ :=
  ![5040, 3780, 3360, 3150, 3024, 2940, 2880, 2835, 2800, -252]

/-- Exact `10 × 10` block-diagonal Gram matrix `G_{E₈} ⊕ U`. -/
def gramE8PlusU : Matrix (Fin 10) (Fin 10) ℤ :=
  Matrix.of fun i j =>
    if hi : i.val < 8 then
      if hj : j.val < 8 then gramE10 ⟨i.val + 2, by omega⟩ ⟨j.val + 2, by omega⟩
      else 0
    else
      if (i.val = 8 ∧ j.val = 9) ∨ (i.val = 9 ∧ j.val = 8) then 1
      else 0

/-- Explicit unimodular change-of-basis matrix `P ∈ GL(10, ℤ)` sending `E₈ ⊕ U` to `E₁₀`
    simple-root coordinates (`Pᵀ G_{E₁₀} P = G_{E₈} ⊕ U`). -/
def basisP : Matrix (Fin 10) (Fin 10) ℤ :=
  !![0, 0, 0, 0, 0, 0, 0, 0, 0, -1;
     0, 0, 0, 0, 0, 0, 0, 0, 1, -1;
     1, 0, 0, 0, 0, 0, 0, 0, 2, -2;
     0, 1, 0, 0, 0, 0, 0, 0, 3, -3;
     0, 0, 1, 0, 0, 0, 0, 0, 4, -4;
     0, 0, 0, 1, 0, 0, 0, 0, 5, -5;
     0, 0, 0, 0, 1, 0, 0, 0, 6, -6;
     0, 0, 0, 0, 0, 1, 0, 0, 4, -4;
     0, 0, 0, 0, 0, 0, 1, 0, 2, -2;
     0, 0, 0, 0, 0, 0, 0, 1, 3, -3]

/-- Explicit integer inverse `P⁻¹ ∈ GL(10, ℤ)` of `basisP`. -/
def basisPInv : Matrix (Fin 10) (Fin 10) ℤ :=
  !![ 0, -2, 1, 0, 0, 0, 0, 0, 0, 0;
      0, -3, 0, 1, 0, 0, 0, 0, 0, 0;
      0, -4, 0, 0, 1, 0, 0, 0, 0, 0;
      0, -5, 0, 0, 0, 1, 0, 0, 0, 0;
      0, -6, 0, 0, 0, 0, 1, 0, 0, 0;
      0, -4, 0, 0, 0, 0, 0, 1, 0, 0;
      0, -2, 0, 0, 0, 0, 0, 0, 1, 0;
      0, -3, 0, 0, 0, 0, 0, 0, 0, 1;
     -1,  1, 0, 0, 0, 0, 0, 0, 0, 0;
     -1,  0, 0, 0, 0, 0, 0, 0, 0, 0]

/-- Row permutation turning `basisP` into an upper-triangular matrix with diagonal
    `[1, 1, 1, 1, 1, 1, 1, 1, 1, -1]`. -/
def basisPRowPerm : Equiv.Perm (Fin 10) where
  toFun i :=
    if h : i.val < 8 then ⟨i.val + 2, by omega⟩
    else if i.val = 8 then ⟨1, by omega⟩
    else ⟨0, by omega⟩
  invFun j :=
    if h : 2 ≤ j.val then ⟨j.val - 2, by omega⟩
    else if j.val = 1 then ⟨8, by omega⟩
    else ⟨9, by omega⟩
  left_inv i := by fin_cases i <;> rfl
  right_inv j := by fin_cases j <;> rfl

/-- Exact `E₁₀` simple-root coordinates of the primitive norm-4 vector `r₄ = α₄ + β₄` (`2 e₅` in
    `E₈`) witnessing the even-unimodular single-reflection obstruction. -/
def norm4WitnessE10 : Fin 10 → ℤ :=
  ![0, 0, 1, 2, 3, 2, 3, 2, 1, 2]

/-- Exact `E₁₀` simple-root coordinates of the `E₈` spinor vector `y = (1/2)⁸` satisfying
    `yᵀ G_{E₁₀} r₄ = 1`. -/
def spinorPairingWitnessE10 : Fin 10 → ℤ :=
  ![0, 0, 2, 3, 4, 5, 6, 4, 2, 3]

/-- Exact `8 × 8` Cartan matrix of over-extended hyperbolic `E₆^{++} = T_{3, 3, 4}`. -/
def gramE6pp : Matrix (Fin 8) (Fin 8) ℤ :=
  !![ 2, -1,  0,  0,  0,  0,  0,  0;
     -1,  2, -1,  0,  0,  0,  0,  0;
      0, -1,  2, -1,  0,  0,  0,  0;
      0,  0, -1,  2, -1, -1,  0,  0;
      0,  0,  0, -1,  2,  0, -1,  0;
      0,  0,  0, -1,  0,  2,  0, -1;
      0,  0,  0,  0, -1,  0,  2,  0;
      0,  0,  0,  0,  0, -1,  0,  2]

/-- Exact integer-scaled (`60 × L`) lower-triangular factor for `gramE6pp`. -/
def ldltLE6ppInt : Matrix (Fin 8) (Fin 8) ℤ :=
  !![ 60,   0,   0,   0,   0,   0,    0,  0;
     -30,  60,   0,   0,   0,   0,    0,  0;
       0, -40,  60,   0,   0,   0,    0,  0;
       0,   0, -45,  60,   0,   0,    0,  0;
       0,   0,   0, -48,  60,   0,    0,  0;
       0,   0,   0, -48, -40,  60,    0,  0;
       0,   0,   0,   0, -50, -60,   60,  0;
       0,   0,   0,   0,   0, -90, -120, 60]

/-- Exact integer-scaled (`60 × D`) diagonal factor for `gramE6pp` exhibiting signature `(7, 1)`
    and `det = -3`. -/
def ldltDE6ppInt : Fin 8 → ℤ :=
  ![120, 90, 80, 75, 72, 40, 30, -90]

/-- Eight parent norm-2 roots `γ₀, γ₁, γ₂, γ₃, α₄, β₄, α₅, β₅` spanning `E₆^{++} ⊂ E₁₀`. -/
def parentE6ppRoot : Fin 8 → (Fin 10 → ℤ)
  | 0 => ![0, 0, 0, 0, 0, 0, 0, 0, 1, 0]
  | 1 => ![0, 0, 0, 0, 0, 0, 0, 1, 0, 0]
  | 2 => ![0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
  | 3 => ![0, 0, 0, 0, 0, 1, 0, 0, 0, 0]
  | 4 => ![0, 0, 1, 2, 2, 2, 3, 2, 1, 2]
  | 5 => ![0, 0, 0, 0, 1, 0, 0, 0, 0, 0]
  | 6 => ![0, 1, 0, 0, 0, 0, 0, 0, 0, 0]
  | 7 => ![1, 1, 1, 1, 0, 0, 0, 0, 0, 0]

/-- `10 × 8` embedding matrix of `E₆^{++}` into `E₁₀`. -/
def parentE6ppMat : Matrix (Fin 10) (Fin 8) ℤ :=
  Matrix.of fun i j => parentE6ppRoot j i

/-- Exact `2 × 2` Cartan matrix of `A₂ = SU(3)_F`. -/
def gramA2 : Matrix (Fin 2) (Fin 2) ℤ :=
  !![2, -1; -1, 2]

/-- Two norm-2 roots `μ₁, μ₂` spanning the orthogonal complement `A₂ = (E₆^{++})^⊥ ∩ E₁₀`. -/
def a2OrthRoot : Fin 2 → (Fin 10 → ℤ)
  | 0 => ![-1, -1, -1, -3, -4, -5, -6, -4, -2, -3]
  | 1 => ![0, -1, -2, -3, -3, -3, -3, -2, -1, -1]

/-- `10 × 2` embedding matrix of `A₂ = SU(3)_F` inside `E₁₀`. -/
def a2OrthMat : Matrix (Fin 10) (Fin 2) ℤ :=
  Matrix.of fun i j => a2OrthRoot j i

/-- Six folded `{3, 3, 3, 4, 3}` simple roots inside `E₁₀` (`r₀..r₃ = γ₀..γ₃`, `r₄ = α₄ + β₄`,
    `r₅ = α₅ + β₅`). -/
def folded33343Root : Fin 6 → (Fin 10 → ℤ)
  | 0 => parentE6ppRoot 0
  | 1 => parentE6ppRoot 1
  | 2 => parentE6ppRoot 2
  | 3 => parentE6ppRoot 3
  | 4 => parentE6ppRoot 4 + parentE6ppRoot 5
  | 5 => parentE6ppRoot 6 + parentE6ppRoot 7

/-- `10 × 6` primitive integer embedding matrix `M_{E₁₀}` of `{3, 3, 3, 4, 3}` in `E₁₀`. -/
def emb33343E10 : Matrix (Fin 10) (Fin 6) ℤ :=
  Matrix.of fun i j => folded33343Root j i

/-- Explicit `6 × 10` integer left-inverse of `emb33343E10`, witnessing strict primitivity in `ℤ¹⁰`. -/
def emb33343LeftInv : Matrix (Fin 6) (Fin 10) ℤ :=
  !![ 1, 0, -1, 0, 0, 0, 0, 0, 1, 0;
      2, 0, -2, 0, 0, 0, 0, 1, 0, 0;
      3, 0, -3, 0, 0, 0, 1, 0, 0, 0;
      2, 0, -2, 0, 0, 1, 0, 0, 0, 0;
     -1, 0,  1, 0, 0, 0, 0, 0, 0, 0;
      1, 0,  0, 0, 0, 0, 0, 0, 0, 0]

/-- Six lifted `10 × 10` folded-Weyl generators `R₀..R₅ ∈ W(E₁₀) ⊂ GL(10, ℤ)`. -/
def liftedGen : Fin 6 → Matrix (Fin 10) (Fin 10) ℤ
  | 0 => reflMat gramE10 (parentE6ppRoot 0)
  | 1 => reflMat gramE10 (parentE6ppRoot 1)
  | 2 => reflMat gramE10 (parentE6ppRoot 2)
  | 3 => reflMat gramE10 (parentE6ppRoot 3)
  | 4 => reflMat gramE10 (parentE6ppRoot 4) * reflMat gramE10 (parentE6ppRoot 5)
  | 5 => reflMat gramE10 (parentE6ppRoot 6) * reflMat gramE10 (parentE6ppRoot 7)

/-- Exact `4 × 4` Cartan matrix of `D₄`. -/
def gramD4 : Matrix (Fin 4) (Fin 4) ℤ :=
  !![ 2, -1,  0,  0;
     -1,  2, -1, -1;
      0, -1,  2,  0;
      0, -1,  0,  2]

/-- Four simple roots `d₀, d₁, d₂, d₃` (`d₃ = -α₀`) of the orthogonal complement `V_⊥ = D₄`. -/
def d4PerpRoot : Fin 4 → (Fin 10 → ℤ)
  | 0 => ![0, 0, 0, 1, 1, 2, 3, 2, 1, 2]
  | 1 => ![1, 1, 2, 3, 3, 3, 3, 2, 1, 1]
  | 2 => ![-1, -2, -3, -6, -7, -8, -9, -6, -3, -4]
  | 3 => ![-1, 0, 0, 0, 0, 0, 0, 0, 0, 0]

/-- `10 × 4` primitive integer embedding matrix `M_⊥` of `V_⊥ = D₄` inside `E₁₀`. -/
def d4PerpMat : Matrix (Fin 10) (Fin 4) ℤ :=
  Matrix.of fun i j => d4PerpRoot j i

/-- Explicit `4 × 10` integer left-inverse of `d4PerpMat`, witnessing strict primitivity in `ℤ¹⁰`. -/
def d4PerpLeftInv : Matrix (Fin 4) (Fin 10) ℤ :=
  !![ 0, -3, 0, 1, 0, 0, 0, 0, 0, 0;
      0, -3, 2, 0, 0, 0, 0, 0, 0, 0;
      0, -2, 1, 0, 0, 0, 0, 0, 0, 0;
     -1, -1, 1, 0, 0, 0, 0, 0, 0, 0]

/-- Four pairwise orthogonal norm-2 roots in `V_⊥ = D₄` whose reflection product gives `σ = -I_{D₄}`. -/
def fourOrthD4Root : Fin 4 → (Fin 10 → ℤ)
  | 0 => ![0, 0, 1, 1, 0, 0, 0, 0, 0, 0]
  | 1 => ![0, 0, 0, 1, 1, 2, 3, 2, 1, 2]
  | 2 => ![-1, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  | 3 => ![-1, -2, -3, -6, -7, -8, -9, -6, -3, -4]

/-- Explicit `ℤ₂` folding involution `σ = -I_{D₄} ∈ W(D₄) ⊂ W(E₁₀)`. -/
def foldingSigma : Matrix (Fin 10) (Fin 10) ℤ :=
  reflMat gramE10 (fourOrthD4Root 0) * reflMat gramE10 (fourOrthD4Root 1) *
    reflMat gramE10 (fourOrthD4Root 2) * reflMat gramE10 (fourOrthD4Root 3)

/-- Scaled `A₂(2)` sublattice basis inside `V_⊥ = D₄`: `u₀ = α₄ - β₄`, `u₁ = α₅ - β₅`. -/
def a2TwoRoot : Fin 2 → (Fin 10 → ℤ)
  | 0 => parentE6ppRoot 4 - parentE6ppRoot 5
  | 1 => parentE6ppRoot 6 - parentE6ppRoot 7

/-- `10 × 2` matrix of `A₂(2) ⊂ D₄`. -/
def a2TwoMat : Matrix (Fin 10) (Fin 2) ℤ :=
  Matrix.of fun i j => a2TwoRoot j i

/-- `2 × 2` Weyl reflection generators of `S₃` acting on `A₂(2)`. -/
def s3A2TwoGen4 : Matrix (Fin 2) (Fin 2) ℤ :=
  !![-1, 1; 0, 1]

/-- Second `2 × 2` Weyl reflection generator of `S₃` acting on `A₂(2)`. -/
def s3A2TwoGen5 : Matrix (Fin 2) (Fin 2) ℤ :=
  !![1, 0; 1, -1]

/-- All six distinct `2 × 2` matrices of the `S₃` action generated by `R₄, R₅` on `A₂(2)`. -/
def s3A2TwoElements : Fin 6 → Matrix (Fin 2) (Fin 2) ℤ
  | 0 => 1
  | 1 => s3A2TwoGen4
  | 2 => s3A2TwoGen5
  | 3 => s3A2TwoGen4 * s3A2TwoGen5
  | 4 => s3A2TwoGen5 * s3A2TwoGen4
  | 5 => s3A2TwoGen4 * s3A2TwoGen5 * s3A2TwoGen4

/-- Simple reflection `S_k ∈ W(E₁₀)` across the `k`-th simple root `α_k = e_k` of `E₁₀`. -/
def e10SimpleRefl (k : Fin 10) : Matrix (Fin 10) (Fin 10) ℤ :=
  reflMat gramE10 (Pi.single k (1 : ℤ))

/-- Product `S_{k_0} ⋯ S_{k_{m-1}} ∈ W(E₁₀)` of simple reflections of `E₁₀`. -/
def e10WeylMat : List (Fin 10) → Matrix (Fin 10) (Fin 10) ℤ
  | [] => 1
  | k :: ks => e10SimpleRefl k * e10WeylMat ks

/-- Simple reflection `s_{d_k} ∈ W(D₄)` in `GL(10, ℤ)` across the `k`-th simple root of `V_⊥ = D₄`. -/
def d4PerpSimpleRefl (k : Fin 4) : Matrix (Fin 10) (Fin 10) ℤ :=
  reflMat gramE10 (d4PerpRoot k)

/-- Product `s_{d_{k_0}} ⋯ s_{d_{k_{m-1}}} ∈ W(D₄)` inside `GL(10, ℤ)`. -/
def d4PerpWeylMat : List (Fin 4) → Matrix (Fin 10) (Fin 10) ℤ
  | [] => 1
  | k :: ks => d4PerpSimpleRefl k * d4PerpWeylMat ks

private structure Vec10 where
  x0 : ℤ
  x1 : ℤ
  x2 : ℤ
  x3 : ℤ
  x4 : ℤ
  x5 : ℤ
  x6 : ℤ
  x7 : ℤ
  x8 : ℤ
  x9 : ℤ
  deriving DecidableEq

private def vec10ToFin (v : Vec10) : Fin 10 → ℤ :=
  ![v.x0, v.x1, v.x2, v.x3, v.x4, v.x5, v.x6, v.x7, v.x8, v.x9]

private def finToVec10 (v : Fin 10 → ℤ) : Vec10 :=
  ⟨v 0, v 1, v 2, v 3, v 4, v 5, v 6, v 7, v 8, v 9⟩

private def unitVec10 (k : Fin 10) : Vec10 :=
  finToVec10 (Pi.single k (1 : ℤ))

private def negVec10 (v : Vec10) : Vec10 :=
  ⟨-v.x0, -v.x1, -v.x2, -v.x3, -v.x4, -v.x5, -v.x6, -v.x7, -v.x8, -v.x9⟩

private def applyE10SimpleReflVec10 (k : Fin 10) (v : Vec10) : Vec10 :=
  match k.val with
  | 0 => { v with x0 := v.x1 - v.x0 }
  | 1 => { v with x1 := v.x0 + v.x2 - v.x1 }
  | 2 => { v with x2 := v.x1 + v.x3 - v.x2 }
  | 3 => { v with x3 := v.x2 + v.x4 - v.x3 }
  | 4 => { v with x4 := v.x3 + v.x5 - v.x4 }
  | 5 => { v with x5 := v.x4 + v.x6 - v.x5 }
  | 6 => { v with x6 := v.x5 + v.x7 + v.x9 - v.x6 }
  | 7 => { v with x7 := v.x6 + v.x8 - v.x7 }
  | 8 => { v with x8 := v.x7 - v.x8 }
  | _ => { v with x9 := v.x6 - v.x9 }

private def applyE10WeylWordVec10 (w : List (Fin 10)) (v : Vec10) : Vec10 :=
  w.foldl (fun acc k => applyE10SimpleReflVec10 k acc) v

private theorem gramE10_isSymm : gramE10.IsSymm := by
  ext i j
  fin_cases i <;> fin_cases j <;> decide

private theorem gramE10_diag : ∀ i : Fin 10, gramE10 i i = 2 := by
  intro i
  fin_cases i <;> decide

private theorem gramE10_mul_inv :
    gramE10 * gramE10Inv = 1 ∧ gramE10Inv * gramE10 = 1 := by
  constructor <;> (ext i j; fin_cases i <;> fin_cases j <;> decide)

private theorem gramE10_ldlt_eq :
    ldltLE10Int * Matrix.diagonal ldltDE10Int * ldltLE10Intᵀ =
      ((2520 : ℤ) ^ 3) • gramE10 := by
  ext i j
  fin_cases i <;> fin_cases j <;> decide

private theorem gramE10_det_and_sig :
    gramE10.det = -1 ∧
    ldltLE10Int.det = (2520 : ℤ) ^ 10 ∧
    (Finset.univ.filter fun i : Fin 10 => (0 : ℤ) < ldltDE10Int i).card = 9 ∧
    (Finset.univ.filter fun i : Fin 10 => ldltDE10Int i < (0 : ℤ)).card = 1 := by
  have hlow : ∀ i j : Fin 10, i < j → ldltLE10Int i j = 0 :=
    forall_lt_zero_of_list_all ldltLE10Int (by decide)
  have hL : ldltLE10Int.det = (2520 : ℤ) ^ 10 := by
    rw [Matrix.det_of_isLowerTriangular ldltLE10Int (fun i j hij => hlow i j hij)]
    decide
  have hD : (Matrix.diagonal ldltDE10Int).det = -((2520 : ℤ) ^ 10) := by
    rw [Matrix.det_diagonal]
    decide
  have hdet1 : (ldltLE10Int * Matrix.diagonal ldltDE10Int * ldltLE10Intᵀ).det =
      -((2520 : ℤ) ^ 30) := by
    rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_transpose, hL, hD]
    ring
  have hdet2 : (((2520 : ℤ) ^ 3) • gramE10).det = (2520 : ℤ) ^ 30 * gramE10.det := by
    rw [Matrix.det_smul, Fintype.card_fin]
    ring
  have hdetZ : gramE10.det = -1 := by
    rw [gramE10_ldlt_eq, hdet2] at hdet1
    have hmul : (2520 : ℤ) ^ 30 * gramE10.det = (2520 : ℤ) ^ 30 * (-1) := by
      rw [hdet1]; ring
    exact mul_left_cancel₀ (by norm_num : ((2520 : ℤ) ^ 30) ≠ 0) hmul
  refine ⟨hdetZ, hL, ?_, ?_⟩ <;> decide

private theorem e10SimpleRefl_norm (k : Fin 10) :
    (Pi.single k (1 : ℤ)) ⬝ᵥ gramE10.mulVec (Pi.single k (1 : ℤ)) = 2 := by
  fin_cases k <;> decide

private theorem e10SimpleRefl_invol (k : Fin 10) :
    e10SimpleRefl k * e10SimpleRefl k = 1 :=
  reflMat_invol gramE10 _ (e10SimpleRefl_norm k)

private theorem e10SimpleRefl_preserves_gram (k : Fin 10) :
    (e10SimpleRefl k)ᵀ * gramE10 * e10SimpleRefl k = gramE10 :=
  reflMat_preserves_gram gramE10 gramE10_isSymm _ (e10SimpleRefl_norm k)

private theorem e10WeylMat_append (w₁ w₂ : List (Fin 10)) :
    e10WeylMat (w₁ ++ w₂) = e10WeylMat w₁ * e10WeylMat w₂ := by
  induction w₁ with
  | nil => simp [e10WeylMat]
  | cons k ks ih => simp [e10WeylMat, ih, Matrix.mul_assoc]

private theorem e10WeylMat_preserves_gram (w : List (Fin 10)) :
    (e10WeylMat w)ᵀ * gramE10 * e10WeylMat w = gramE10 := by
  induction w with
  | nil => simp [e10WeylMat]
  | cons k ks ih =>
    simp only [e10WeylMat, Matrix.transpose_mul]
    calc
      (e10WeylMat ks)ᵀ * (e10SimpleRefl k)ᵀ * gramE10 * (e10SimpleRefl k * e10WeylMat ks)
          = (e10WeylMat ks)ᵀ * (((e10SimpleRefl k)ᵀ * gramE10 * e10SimpleRefl k) * e10WeylMat ks) := by
            simp [Matrix.mul_assoc]
      _ = (e10WeylMat ks)ᵀ * gramE10 * e10WeylMat ks := by
            rw [e10SimpleRefl_preserves_gram k]; simp [Matrix.mul_assoc]
      _ = gramE10 := ih

private theorem e10WeylMat_mul_reverse (w : List (Fin 10)) :
    e10WeylMat w * e10WeylMat w.reverse = 1 := by
  induction w with
  | nil => simp [e10WeylMat]
  | cons k ks ih =>
    simp only [e10WeylMat, List.reverse_cons, e10WeylMat_append]
    calc
      e10SimpleRefl k * e10WeylMat ks * (e10WeylMat ks.reverse * (e10SimpleRefl k * 1))
          = e10SimpleRefl k * (e10WeylMat ks * e10WeylMat ks.reverse) * e10SimpleRefl k := by
            simp [Matrix.mul_assoc]
      _ = e10SimpleRefl k * e10SimpleRefl k := by rw [ih, Matrix.mul_one]
      _ = 1 := e10SimpleRefl_invol k

private theorem vec10ToFin_finToVec10 (v : Fin 10 → ℤ) :
    vec10ToFin (finToVec10 v) = v := by
  ext i
  fin_cases i <;> rfl

private theorem vec10ToFin_unitVec10 (j : Fin 10) :
    vec10ToFin (unitVec10 j) = Pi.single j (1 : ℤ) :=
  vec10ToFin_finToVec10 _

private theorem vec10ToFin_negVec10 (v : Vec10) :
    vec10ToFin (negVec10 v) = -(vec10ToFin v) := by
  ext i
  fin_cases i <;> rfl

private theorem gramE10_mulVec_single_dot (k : Fin 10) (v : Vec10) :
    gramE10.mulVec (Pi.single k (1 : ℤ)) ⬝ᵥ vec10ToFin v =
      match k.val with
      | 0 => 2 * v.x0 - v.x1
      | 1 => 2 * v.x1 - v.x0 - v.x2
      | 2 => 2 * v.x2 - v.x1 - v.x3
      | 3 => 2 * v.x3 - v.x2 - v.x4
      | 4 => 2 * v.x4 - v.x3 - v.x5
      | 5 => 2 * v.x5 - v.x4 - v.x6
      | 6 => 2 * v.x6 - v.x5 - v.x7 - v.x9
      | 7 => 2 * v.x7 - v.x6 - v.x8
      | 8 => 2 * v.x8 - v.x7
      | _ => 2 * v.x9 - v.x6 := by
  have hcol : ∀ a : Fin 10, gramE10.mulVec (Pi.single a (1 : ℤ)) =
      match a.val with
      | 0 => ![2, -1, 0, 0, 0, 0, 0, 0, 0, 0]
      | 1 => ![-1, 2, -1, 0, 0, 0, 0, 0, 0, 0]
      | 2 => ![0, -1, 2, -1, 0, 0, 0, 0, 0, 0]
      | 3 => ![0, 0, -1, 2, -1, 0, 0, 0, 0, 0]
      | 4 => ![0, 0, 0, -1, 2, -1, 0, 0, 0, 0]
      | 5 => ![0, 0, 0, 0, -1, 2, -1, 0, 0, 0]
      | 6 => ![0, 0, 0, 0, 0, -1, 2, -1, 0, -1]
      | 7 => ![0, 0, 0, 0, 0, 0, -1, 2, -1, 0]
      | 8 => ![0, 0, 0, 0, 0, 0, 0, -1, 2, 0]
      | _ => ![0, 0, 0, 0, 0, 0, -1, 0, 0, 2] := by
    intro a; fin_cases a <;> (ext j; fin_cases j <;> decide)
  rw [hcol k]
  fin_cases k <;>
    (simp only [dotProduct, vec10ToFin, Fin.sum_univ_succ, Fin.sum_univ_zero, Matrix.cons_val_zero,
       Matrix.cons_val_succ] ; ring)

private theorem vec10ToFin_applyE10SimpleReflVec10 (k : Fin 10) (v : Vec10) :
    vec10ToFin (applyE10SimpleReflVec10 k v) = (e10SimpleRefl k).mulVec (vec10ToFin v) := by
  unfold e10SimpleRefl
  rw [reflMat_mulVec, gramE10_mulVec_single_dot]
  fin_cases k <;> (ext i; fin_cases i <;> simp [applyE10SimpleReflVec10, vec10ToFin, Pi.single])
  all_goals ring

private theorem vec10ToFin_applyE10WeylWordVec10 (w : List (Fin 10)) (v : Vec10) :
    vec10ToFin (applyE10WeylWordVec10 w v) = (e10WeylMat w.reverse).mulVec (vec10ToFin v) := by
  induction w generalizing v with
  | nil => simp [applyE10WeylWordVec10, e10WeylMat]
  | cons k ks ih =>
    have hstep : applyE10WeylWordVec10 (k :: ks) v =
        applyE10WeylWordVec10 ks (applyE10SimpleReflVec10 k v) := rfl
    rw [hstep, ih (applyE10SimpleReflVec10 k v), vec10ToFin_applyE10SimpleReflVec10]
    simp only [List.reverse_cons, e10WeylMat_append, e10WeylMat, Matrix.mul_one,
      Matrix.mulVec_mulVec]

private theorem e10_root_in_weyl_of_descent (r : Fin 10 → ℤ) (w : List (Fin 10)) (j : Fin 10)
    (s : ℤ) (hs : s = 1 ∨ s = -1)
    (hdesc : applyE10WeylWordVec10 w (finToVec10 r) =
      if s = 1 then unitVec10 j else negVec10 (unitVec10 j)) :
    (e10WeylMat w).mulVec (s • Pi.single j (1 : ℤ)) = r ∧
    reflMat gramE10 r = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse := by
  have hrev : (e10WeylMat w.reverse).mulVec r = s • Pi.single j (1 : ℤ) := by
    have h1 := congrArg vec10ToFin hdesc
    rw [vec10ToFin_applyE10WeylWordVec10, vec10ToFin_finToVec10] at h1
    rcases hs with rfl | rfl
    · simpa [vec10ToFin_unitVec10] using h1
    · simpa [vec10ToFin_negVec10, vec10ToFin_unitVec10] using h1
  have hfwd : (e10WeylMat w).mulVec (s • Pi.single j (1 : ℤ)) = r := by
    rw [← hrev, Matrix.mulVec_mulVec, e10WeylMat_mul_reverse, Matrix.one_mulVec]
  have hconj : e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse =
      reflMat gramE10 ((e10WeylMat w).mulVec (Pi.single j (1 : ℤ))) :=
    reflMat_conj gramE10 (e10WeylMat w) (e10WeylMat w.reverse)
      (e10WeylMat_preserves_gram w) (e10WeylMat_mul_reverse w) (Pi.single j (1 : ℤ))
  refine ⟨hfwd, ?_⟩
  rw [hconj]
  rcases hs with rfl | rfl
  · simp only [one_smul] at hfwd
    rw [hfwd]
  · simp only [neg_smul, one_smul, Matrix.mulVec_neg] at hfwd
    have hneg : (e10WeylMat w).mulVec (Pi.single j (1 : ℤ)) = -r := by
      rw [← hfwd, neg_neg]
    rw [hneg, reflMat_neg]

private theorem d4PerpSimpleRefl_norm (k : Fin 4) :
    d4PerpRoot k ⬝ᵥ gramE10.mulVec (d4PerpRoot k) = 2 := by
  fin_cases k <;> decide

private theorem d4PerpSimpleRefl_invol (k : Fin 4) :
    d4PerpSimpleRefl k * d4PerpSimpleRefl k = 1 :=
  reflMat_invol gramE10 _ (d4PerpSimpleRefl_norm k)

private theorem d4PerpSimpleRefl_preserves_gram (k : Fin 4) :
    (d4PerpSimpleRefl k)ᵀ * gramE10 * d4PerpSimpleRefl k = gramE10 :=
  reflMat_preserves_gram gramE10 gramE10_isSymm _ (d4PerpSimpleRefl_norm k)

private theorem d4PerpWeylMat_append (w₁ w₂ : List (Fin 4)) :
    d4PerpWeylMat (w₁ ++ w₂) = d4PerpWeylMat w₁ * d4PerpWeylMat w₂ := by
  induction w₁ with
  | nil => simp [d4PerpWeylMat]
  | cons k ks ih => simp [d4PerpWeylMat, ih, Matrix.mul_assoc]

private theorem d4PerpWeylMat_preserves_gram (w : List (Fin 4)) :
    (d4PerpWeylMat w)ᵀ * gramE10 * d4PerpWeylMat w = gramE10 := by
  induction w with
  | nil => simp [d4PerpWeylMat]
  | cons k ks ih =>
    simp only [d4PerpWeylMat, Matrix.transpose_mul]
    calc
      (d4PerpWeylMat ks)ᵀ * (d4PerpSimpleRefl k)ᵀ * gramE10 * (d4PerpSimpleRefl k * d4PerpWeylMat ks)
          = (d4PerpWeylMat ks)ᵀ * (((d4PerpSimpleRefl k)ᵀ * gramE10 * d4PerpSimpleRefl k) * d4PerpWeylMat ks) := by
            simp [Matrix.mul_assoc]
      _ = (d4PerpWeylMat ks)ᵀ * gramE10 * d4PerpWeylMat ks := by
            rw [d4PerpSimpleRefl_preserves_gram k]; simp [Matrix.mul_assoc]
      _ = gramE10 := ih

private theorem d4PerpWeylMat_mul_reverse (w : List (Fin 4)) :
    d4PerpWeylMat w * d4PerpWeylMat w.reverse = 1 := by
  induction w with
  | nil => simp [d4PerpWeylMat]
  | cons k ks ih =>
    simp only [d4PerpWeylMat, List.reverse_cons, d4PerpWeylMat_append]
    calc
      d4PerpSimpleRefl k * d4PerpWeylMat ks * (d4PerpWeylMat ks.reverse * (d4PerpSimpleRefl k * 1))
          = d4PerpSimpleRefl k * (d4PerpWeylMat ks * d4PerpWeylMat ks.reverse) * d4PerpSimpleRefl k := by
            simp [Matrix.mul_assoc]
      _ = d4PerpSimpleRefl k * d4PerpSimpleRefl k := by rw [ih, Matrix.mul_one]
      _ = 1 := d4PerpSimpleRefl_invol k

private theorem e10_parent_and_d4_constructive_weyl :
    (∀ k : Fin 8, ∃ (w : List (Fin 10)) (j : Fin 10),
      reflMat gramE10 (parentE6ppRoot k) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse) ∧
    (∀ i : Fin 6, ∃ w : List (Fin 10), liftedGen i = e10WeylMat w) ∧
    (∀ k : Fin 4, ∃ (w : List (Fin 10)) (j : Fin 10),
      reflMat gramE10 (d4PerpRoot k) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse) ∧
    (∀ k : Fin 4, ∃ (w : List (Fin 10)) (j : Fin 10),
      reflMat gramE10 (fourOrthD4Root k) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse) ∧
    d4PerpMat.mulVec ![1, 2, 1, 1] = fourOrthD4Root 0 ∧
    reflMat gramE10 (fourOrthD4Root 0) =
      d4PerpWeylMat [1, 0, 2, 3] * d4PerpSimpleRefl 1 * d4PerpWeylMat [3, 2, 0, 1] ∧
    foldingSigma = d4PerpWeylMat [1, 0, 2, 3, 1, 3, 2, 0, 1, 0, 3, 2] ∧
    (∃ we : List (Fin 10), foldingSigma = e10WeylMat we) := by
  have hp : ∀ k : Fin 8, ∃ (w : List (Fin 10)) (j : Fin 10),
      reflMat gramE10 (parentE6ppRoot k) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse := by
    intro k
    fin_cases k
    · exact ⟨[], 8, (e10_root_in_weyl_of_descent _ [] 8 1 (Or.inl rfl) (by decide)).2⟩
    · exact ⟨[], 7, (e10_root_in_weyl_of_descent _ [] 7 1 (Or.inl rfl) (by decide)).2⟩
    · exact ⟨[], 6, (e10_root_in_weyl_of_descent _ [] 6 1 (Or.inl rfl) (by decide)).2⟩
    · exact ⟨[], 5, (e10_root_in_weyl_of_descent _ [] 5 1 (Or.inl rfl) (by decide)).2⟩
    · exact ⟨[3, 2, 4, 3, 9, 6, 5, 4, 7, 6, 5, 8, 7, 6], 9,
        (e10_root_in_weyl_of_descent _ [3, 2, 4, 3, 9, 6, 5, 4, 7, 6, 5, 8, 7, 6] 9 1 (Or.inl rfl) (by decide)).2⟩
    · exact ⟨[], 4, (e10_root_in_weyl_of_descent _ [] 4 1 (Or.inl rfl) (by decide)).2⟩
    · exact ⟨[], 1, (e10_root_in_weyl_of_descent _ [] 1 1 (Or.inl rfl) (by decide)).2⟩
    · exact ⟨[0, 1, 2], 3, (e10_root_in_weyl_of_descent _ [0, 1, 2] 3 1 (Or.inl rfl) (by decide)).2⟩
  have hconj_word : ∀ (w : List (Fin 10)) (j : Fin 10),
      e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse = e10WeylMat (w ++ [j] ++ w.reverse) := by
    intro w j
    simp [e10WeylMat_append, e10WeylMat, Matrix.mul_assoc]
  have hgenW : ∀ i : Fin 6, ∃ w : List (Fin 10), liftedGen i = e10WeylMat w := by
    intro i
    fin_cases i
    · rcases hp 0 with ⟨w, j, hw⟩
      refine ⟨w ++ [j] ++ w.reverse, ?_⟩
      change reflMat gramE10 (parentE6ppRoot 0) = _
      rw [hw, hconj_word]
    · rcases hp 1 with ⟨w, j, hw⟩
      refine ⟨w ++ [j] ++ w.reverse, ?_⟩
      change reflMat gramE10 (parentE6ppRoot 1) = _
      rw [hw, hconj_word]
    · rcases hp 2 with ⟨w, j, hw⟩
      refine ⟨w ++ [j] ++ w.reverse, ?_⟩
      change reflMat gramE10 (parentE6ppRoot 2) = _
      rw [hw, hconj_word]
    · rcases hp 3 with ⟨w, j, hw⟩
      refine ⟨w ++ [j] ++ w.reverse, ?_⟩
      change reflMat gramE10 (parentE6ppRoot 3) = _
      rw [hw, hconj_word]
    · rcases hp 4 with ⟨w4, j4, hw4⟩
      rcases hp 5 with ⟨w5, j5, hw5⟩
      refine ⟨(w4 ++ [j4] ++ w4.reverse) ++ (w5 ++ [j5] ++ w5.reverse), ?_⟩
      change reflMat gramE10 (parentE6ppRoot 4) * reflMat gramE10 (parentE6ppRoot 5) = _
      rw [hw4, hw5, hconj_word, hconj_word, ← e10WeylMat_append]
    · rcases hp 6 with ⟨w6, j6, hw6⟩
      rcases hp 7 with ⟨w7, j7, hw7⟩
      refine ⟨(w6 ++ [j6] ++ w6.reverse) ++ (w7 ++ [j7] ++ w7.reverse), ?_⟩
      change reflMat gramE10 (parentE6ppRoot 6) * reflMat gramE10 (parentE6ppRoot 7) = _
      rw [hw6, hw7, hconj_word, hconj_word, ← e10WeylMat_append]
  have hd4 : ∀ k : Fin 4, ∃ (w : List (Fin 10)) (j : Fin 10),
      reflMat gramE10 (d4PerpRoot k) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse := by
    intro k
    fin_cases k
    · exact ⟨[3, 9, 6, 5, 4, 7, 6, 5, 8, 7, 6], 9,
        (e10_root_in_weyl_of_descent _ [3, 9, 6, 5, 4, 7, 6, 5, 8, 7, 6] 9 1 (Or.inl rfl) (by decide)).2⟩
    · exact ⟨[0, 3, 2, 1, 4, 3, 2, 5, 4, 3, 6, 5, 4, 7, 6, 5, 8, 7, 6], 9,
        (e10_root_in_weyl_of_descent _ [0, 3, 2, 1, 4, 3, 2, 5, 4, 3, 6, 5, 4, 7, 6, 5, 8, 7, 6] 9 1 (Or.inl rfl) (by decide)).2⟩
    · exact ⟨[3, 4, 5, 6, 7, 8, 9, 6, 5, 4, 3, 2, 1, 0, 7, 6, 5, 4, 3, 2, 1, 9, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 9, 6, 5, 4, 7, 6, 5, 8, 7, 6], 9,
        (e10_root_in_weyl_of_descent _ [3, 4, 5, 6, 7, 8, 9, 6, 5, 4, 3, 2, 1, 0, 7, 6, 5, 4, 3, 2, 1, 9, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 9, 6, 5, 4, 7, 6, 5, 8, 7, 6] 9 (-1) (Or.inr rfl) (by decide)).2⟩
    · exact ⟨[], 0, (e10_root_in_weyl_of_descent _ [] 0 (-1) (Or.inr rfl) (by decide)).2⟩
  have hfour : ∀ k : Fin 4, ∃ (w : List (Fin 10)) (j : Fin 10),
      reflMat gramE10 (fourOrthD4Root k) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse := by
    intro k
    fin_cases k
    · exact ⟨[2], 3, (e10_root_in_weyl_of_descent _ [2] 3 1 (Or.inl rfl) (by decide)).2⟩
    · exact hd4 0
    · exact hd4 3
    · exact hd4 2
  have hcomb : d4PerpMat.mulVec ![1, 2, 1, 1] = fourOrthD4Root 0 := by
    ext i; fin_cases i <;> decide
  have hd4_desc : (d4PerpWeylMat [1, 0, 2, 3]).mulVec (d4PerpRoot 1) = fourOrthD4Root 0 := by
    simp only [d4PerpWeylMat, Matrix.mul_one, ← Matrix.mulVec_mulVec, d4PerpSimpleRefl, reflMat_mulVec]
    ext i; fin_cases i <;> decide
  have horth0_d4 : reflMat gramE10 (fourOrthD4Root 0) =
      d4PerpWeylMat [1, 0, 2, 3] * d4PerpSimpleRefl 1 * d4PerpWeylMat [3, 2, 0, 1] := by
    have hconj := reflMat_conj gramE10 (d4PerpWeylMat [1, 0, 2, 3])
      (d4PerpWeylMat [1, 0, 2, 3].reverse)
      (d4PerpWeylMat_preserves_gram [1, 0, 2, 3])
      (d4PerpWeylMat_mul_reverse [1, 0, 2, 3]) (d4PerpRoot 1)
    rw [hd4_desc] at hconj
    exact hconj.symm
  have hsig_d4 : foldingSigma = d4PerpWeylMat [1, 0, 2, 3, 1, 3, 2, 0, 1, 0, 3, 2] := by
    have hr1 : reflMat gramE10 (fourOrthD4Root 1) = d4PerpSimpleRefl 0 := rfl
    have hr2 : reflMat gramE10 (fourOrthD4Root 2) = d4PerpSimpleRefl 3 := rfl
    have hr3 : reflMat gramE10 (fourOrthD4Root 3) = d4PerpSimpleRefl 2 := rfl
    unfold foldingSigma
    rw [horth0_d4, hr1, hr2, hr3]
    simp only [d4PerpWeylMat, Matrix.mul_one, Matrix.mul_assoc]
  have hsig_e10 : ∃ we : List (Fin 10), foldingSigma = e10WeylMat we := by
    rcases hfour 0 with ⟨w0, j0, hw0⟩
    rcases hfour 1 with ⟨w1, j1, hw1⟩
    rcases hfour 2 with ⟨w2, j2, hw2⟩
    rcases hfour 3 with ⟨w3, j3, hw3⟩
    refine ⟨(w0 ++ [j0] ++ w0.reverse) ++ (w1 ++ [j1] ++ w1.reverse) ++
      (w2 ++ [j2] ++ w2.reverse) ++ (w3 ++ [j3] ++ w3.reverse), ?_⟩
    unfold foldingSigma
    rw [hw0, hw1, hw2, hw3, hconj_word, hconj_word, hconj_word, hconj_word,
      ← e10WeylMat_append, ← e10WeylMat_append, ← e10WeylMat_append]
  exact ⟨hp, hgenW, hd4, hfour, hcomb, horth0_d4, hsig_d4, hsig_e10⟩

private theorem basisP_props :
    basisP * basisPInv = 1 ∧
    basisPInv * basisP = 1 ∧
    basisP.det = 1 ∧
    basisPᵀ * gramE10 * basisP = gramE8PlusU := by
  have h1 : basisP * basisPInv = 1 := mat_eq_of_list_all _ _ (by decide)
  have h2 : basisPInv * basisP = 1 := mat_eq_of_list_all _ _ (by decide)
  have h3 : basisP.det = 1 := by
    have hup : ∀ i j : Fin 10, j < i → (basisP.submatrix basisPRowPerm id) i j = 0 :=
      forall_gt_zero_of_list_all (basisP.submatrix basisPRowPerm id) (by decide)
    have hdetSub : (basisP.submatrix basisPRowPerm id).det = -1 := by
      rw [Matrix.det_of_isUpperTriangular (fun i j hij => hup i j hij)]
      decide
    have hsign : (Equiv.Perm.sign basisPRowPerm : ℤ) = -1 := by decide
    have hperm : (basisP.submatrix basisPRowPerm id).det =
        (Equiv.Perm.sign basisPRowPerm : ℤ) * basisP.det := by
      simpa using Matrix.det_permute basisPRowPerm basisP
    rw [hdetSub, hsign] at hperm
    linarith
  have h4 : basisPᵀ * gramE10 * basisP = gramE8PlusU := mat_eq_of_list_all _ _ (by decide)
  exact ⟨h1, h2, h3, h4⟩

private theorem general_unimodular_primitive_reflection_nogo {n : ℕ}
    (G G_inv : Matrix (Fin n) (Fin n) ℤ) (hSymm : G.IsSymm) (hInv : G * G_inv = 1)
    (r u : Fin n → ℤ) (hPrim : u ⬝ᵥ r = 1) (m : ℤ) (hm : 2 ≤ m)
    (_hNorm : r ⬝ᵥ G.mulVec r = 2 * m) :
    ∃ y : Fin n → ℤ,
      y ⬝ᵥ G.mulVec r = 1 ∧
      ¬ ∃ z : Fin n → ℤ, m • z = m • y - r := by
  refine ⟨G_inv.mulVec u, ?_, ?_⟩
  · calc
      (G_inv.mulVec u) ⬝ᵥ (G.mulVec r)
          = (u ᵥ* G_invᵀ) ⬝ᵥ (G.mulVec r) := by rw [Matrix.vecMul_transpose]
      _ = u ⬝ᵥ (G_invᵀ * G).mulVec r := by
            rw [← Matrix.dotProduct_mulVec, Matrix.mulVec_mulVec]
      _ = u ⬝ᵥ r := by
            have hT : G_invᵀ * G = 1 := by
              have htrans := congrArg Matrix.transpose hInv
              rw [Matrix.transpose_mul, hSymm.eq, Matrix.transpose_one] at htrans
              exact htrans
            rw [hT, Matrix.one_mulVec]
      _ = 1 := hPrim
  · rintro ⟨z, hz⟩
    have hdot := congrArg (fun v => u ⬝ᵥ v) hz
    simp only [dotProduct_smul, dotProduct_sub, smul_eq_mul, hPrim] at hdot
    have hdvd : m ∣ (1 : ℤ) := by
      refine ⟨u ⬝ᵥ G_inv.mulVec u - u ⬝ᵥ z, ?_⟩
      linarith
    have hle : m ≤ 1 := Int.le_of_dvd (by norm_num) hdvd
    omega

private theorem e10_norm4_witness_nogo :
    norm4WitnessE10 ⬝ᵥ gramE10.mulVec norm4WitnessE10 = 4 ∧
    spinorPairingWitnessE10 ⬝ᵥ gramE10.mulVec norm4WitnessE10 = 1 ∧
    ¬ ∃ z : Fin 10 → ℤ, (2 : ℤ) • z = (2 : ℤ) • spinorPairingWitnessE10 - norm4WitnessE10 := by
  refine ⟨by decide, by decide, ?_⟩
  rintro ⟨z, hz⟩
  have h2 := congrFun hz 2
  simp [spinorPairingWitnessE10, norm4WitnessE10] at h2
  omega

private theorem parent_e6pp_and_a2_props :
    parentE6ppMatᵀ * gramE10 * parentE6ppMat = gramE6pp ∧
    gramE6pp.det = -3 ∧
    a2OrthMatᵀ * gramE10 * a2OrthMat = gramA2 ∧
    gramA2.det = 3 ∧
    parentE6ppMatᵀ * gramE10 * a2OrthMat = 0 ∧
    emb33343E10ᵀ * gramE10 * emb33343E10 = gramV6 ∧
    emb33343LeftInv * emb33343E10 = 1 := by
  have h1 : parentE6ppMatᵀ * gramE10 * parentE6ppMat = gramE6pp :=
    mat_eq_of_list_all _ _ (by decide)
  have h2 : gramE6pp.det = -3 := by
    have hldlt : ldltLE6ppInt * Matrix.diagonal ldltDE6ppInt * ldltLE6ppIntᵀ =
        ((60 : ℤ) ^ 3) • gramE6pp :=
      mat_eq_of_list_all _ _ (by decide)
    have hlow : ∀ i j : Fin 8, i < j → ldltLE6ppInt i j = 0 :=
      forall_lt_zero_of_list_all ldltLE6ppInt (by decide)
    have hL : ldltLE6ppInt.det = (60 : ℤ) ^ 8 := by
      rw [Matrix.det_of_isLowerTriangular ldltLE6ppInt (fun i j hij => hlow i j hij)]
      decide
    have hD : (Matrix.diagonal ldltDE6ppInt).det = -3 * ((60 : ℤ) ^ 8) := by
      rw [Matrix.det_diagonal]; decide
    have hdet1 : (ldltLE6ppInt * Matrix.diagonal ldltDE6ppInt * ldltLE6ppIntᵀ).det =
        -3 * ((60 : ℤ) ^ 24) := by
      rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_transpose, hL, hD]
      ring
    have hdet2 : (((60 : ℤ) ^ 3) • gramE6pp).det = (60 : ℤ) ^ 24 * gramE6pp.det := by
      rw [Matrix.det_smul, Fintype.card_fin]
      ring
    rw [hldlt, hdet2] at hdet1
    have hmul : (60 : ℤ) ^ 24 * gramE6pp.det = (60 : ℤ) ^ 24 * (-3) := by
      rw [hdet1]; ring
    exact mul_left_cancel₀ (by norm_num : ((60 : ℤ) ^ 24) ≠ 0) hmul
  have h3 : a2OrthMatᵀ * gramE10 * a2OrthMat = gramA2 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have h4 : gramA2.det = 3 := by
    rw [Matrix.det_fin_two]; decide
  have h5 : parentE6ppMatᵀ * gramE10 * a2OrthMat = 0 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have h6 : emb33343E10ᵀ * gramE10 * emb33343E10 = gramV6 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have h7 : emb33343LeftInv * emb33343E10 = 1 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  exact ⟨h1, h2, h3, h4, h5, h6, h7⟩

/-- Explicit concrete `10 × 10` matrix tables for `R₀..R₅` avoiding redundant kernel multiplication. -/
def liftedGenMat : Fin 6 → Matrix (Fin 10) (Fin 10) ℤ
  | 0 => !![1, 0, 0, 0, 0, 0, 0, 0, 0, 0;
            0, 1, 0, 0, 0, 0, 0, 0, 0, 0;
            0, 0, 1, 0, 0, 0, 0, 0, 0, 0;
            0, 0, 0, 1, 0, 0, 0, 0, 0, 0;
            0, 0, 0, 0, 1, 0, 0, 0, 0, 0;
            0, 0, 0, 0, 0, 1, 0, 0, 0, 0;
            0, 0, 0, 0, 0, 0, 1, 0, 0, 0;
            0, 0, 0, 0, 0, 0, 0, 1, 0, 0;
            0, 0, 0, 0, 0, 0, 0, 1, -1, 0;
            0, 0, 0, 0, 0, 0, 0, 0, 0, 1]
  | 1 => !![1, 0, 0, 0, 0, 0, 0, 0, 0, 0;
            0, 1, 0, 0, 0, 0, 0, 0, 0, 0;
            0, 0, 1, 0, 0, 0, 0, 0, 0, 0;
            0, 0, 0, 1, 0, 0, 0, 0, 0, 0;
            0, 0, 0, 0, 1, 0, 0, 0, 0, 0;
            0, 0, 0, 0, 0, 1, 0, 0, 0, 0;
            0, 0, 0, 0, 0, 0, 1, 0, 0, 0;
            0, 0, 0, 0, 0, 0, 1, -1, 1, 0;
            0, 0, 0, 0, 0, 0, 0, 0, 1, 0;
            0, 0, 0, 0, 0, 0, 0, 0, 0, 1]
  | 2 => !![1, 0, 0, 0, 0, 0, 0, 0, 0, 0;
            0, 1, 0, 0, 0, 0, 0, 0, 0, 0;
            0, 0, 1, 0, 0, 0, 0, 0, 0, 0;
            0, 0, 0, 1, 0, 0, 0, 0, 0, 0;
            0, 0, 0, 0, 1, 0, 0, 0, 0, 0;
            0, 0, 0, 0, 0, 1, 0, 0, 0, 0;
            0, 0, 0, 0, 0, 1, -1, 1, 0, 1;
            0, 0, 0, 0, 0, 0, 0, 1, 0, 0;
            0, 0, 0, 0, 0, 0, 0, 0, 1, 0;
            0, 0, 0, 0, 0, 0, 0, 0, 0, 1]
  | 3 => !![1, 0, 0, 0, 0, 0, 0, 0, 0, 0;
            0, 1, 0, 0, 0, 0, 0, 0, 0, 0;
            0, 0, 1, 0, 0, 0, 0, 0, 0, 0;
            0, 0, 0, 1, 0, 0, 0, 0, 0, 0;
            0, 0, 0, 0, 1, 0, 0, 0, 0, 0;
            0, 0, 0, 0, 1, -1, 1, 0, 0, 0;
            0, 0, 0, 0, 0, 0, 1, 0, 0, 0;
            0, 0, 0, 0, 0, 0, 0, 1, 0, 0;
            0, 0, 0, 0, 0, 0, 0, 0, 1, 0;
            0, 0, 0, 0, 0, 0, 0, 0, 0, 1]
  | 4 => !![1, 0, 0, 0, 0, 0, 0, 0, 0, 0;
            0, 1, 0, 0, 0, 0, 0, 0, 0, 0;
            0, 1, 1, -1, 0, 1, 0, 0, 0, -1;
            0, 2, 0, -1, 0, 2, 0, 0, 0, -2;
            0, 2, 0, -1, -1, 3, 0, 0, 0, -2;
            0, 2, 0, -2, 0, 3, 0, 0, 0, -2;
            0, 3, 0, -3, 0, 3, 1, 0, 0, -3;
            0, 2, 0, -2, 0, 2, 0, 1, 0, -2;
            0, 1, 0, -1, 0, 1, 0, 0, 1, -1;
            0, 2, 0, -2, 0, 2, 0, 0, 0, -1]
  | 5 => !![ 0,  0, 0, -1, 1, 0, 0, 0, 0, 0;
             0, -1, 1, -1, 1, 0, 0, 0, 0, 0;
            -1,  0, 1, -1, 1, 0, 0, 0, 0, 0;
            -1,  0, 0,  0, 1, 0, 0, 0, 0, 0;
             0,  0, 0,  0, 1, 0, 0, 0, 0, 0;
             0,  0, 0,  0, 0, 1, 0, 0, 0, 0;
             0,  0, 0,  0, 0, 0, 1, 0, 0, 0;
             0,  0, 0,  0, 0, 0, 0, 1, 0, 0;
             0,  0, 0,  0, 0, 0, 0, 0, 1, 0;
             0,  0, 0,  0, 0, 0, 0, 0, 0, 1]

/-- Intermediate concrete matrix `s_{d0} * s_{d1}` for `foldingSigma`. -/
def sigmaS01Mat : Matrix (Fin 10) (Fin 10) ℤ :=
  !![1, 0, 0, 0, 0, 0, 0, 0, 0, 0;
     0, 1, 0, 0, 0, 0, 0, 0, 0, 0;
     0, 1, 0, -1, 1, 0, 0, 0, 0, 0;
     0, 1, 0, -1, 2, 0, 0, 0, 0, -1;
     0, 0, 1, -1, 2, 0, 0, 0, 0, -1;
     0, 0, 2, -2, 2, 1, 0, 0, 0, -2;
     0, 0, 3, -3, 3, 0, 1, 0, 0, -3;
     0, 0, 2, -2, 2, 0, 0, 1, 0, -2;
     0, 0, 1, -1, 1, 0, 0, 0, 1, -1;
     0, 0, 2, -2, 2, 0, 0, 0, 0, -1]

/-- Intermediate concrete matrix `s_{d2} * s_{d3}` for `foldingSigma`. -/
def sigmaS23Mat : Matrix (Fin 10) (Fin 10) ℤ :=
  !![-1, 1,  2,  -2, 0, 0, 0, 0, 0, 1;
      0, 1,  4,  -4, 0, 0, 0, 0, 0, 2;
      0, 0,  7,  -6, 0, 0, 0, 0, 0, 3;
      0, 0, 12, -11, 0, 0, 0, 0, 0, 6;
      0, 0, 14, -14, 1, 0, 0, 0, 0, 7;
      0, 0, 16, -16, 0, 1, 0, 0, 0, 8;
      0, 0, 18, -18, 0, 0, 1, 0, 0, 9;
      0, 0, 12, -12, 0, 0, 0, 1, 0, 6;
      0, 0,  6,  -6, 0, 0, 0, 0, 1, 3;
      0, 0,  8,  -8, 0, 0, 0, 0, 0, 5]

/-- Explicit concrete matrix equal to `foldingSigma`. -/
def foldingSigmaMat : Matrix (Fin 10) (Fin 10) ℤ :=
  !![-1, 1,  2,  -2, 0, 0, 0, 0, 0, 1;
      0, 1,  4,  -4, 0, 0, 0, 0, 0, 2;
      0, 1,  6,  -7, 1, 0, 0, 0, 0, 3;
      0, 1, 12, -13, 2, 0, 0, 0, 0, 5;
      0, 0, 15, -15, 2, 0, 0, 0, 0, 6;
      0, 0, 18, -18, 2, 1, 0, 0, 0, 6;
      0, 0, 21, -21, 3, 0, 1, 0, 0, 6;
      0, 0, 14, -14, 2, 0, 0, 1, 0, 4;
      0, 0,  7,  -7, 1, 0, 0, 0, 1, 2;
      0, 0, 10, -10, 2, 0, 0, 0, 0, 3]

/-- Concrete product `R₃ * R₄`. -/
def prod34Mat : Matrix (Fin 10) (Fin 10) ℤ :=
  !![1, 0, 0,  0,  0, 0, 0, 0, 0,  0;
     0, 1, 0,  0,  0, 0, 0, 0, 0,  0;
     0, 1, 1, -1,  0, 1, 0, 0, 0, -1;
     0, 2, 0, -1,  0, 2, 0, 0, 0, -2;
     0, 2, 0, -1, -1, 3, 0, 0, 0, -2;
     0, 3, 0, -2, -1, 3, 1, 0, 0, -3;
     0, 3, 0, -3,  0, 3, 1, 0, 0, -3;
     0, 2, 0, -2,  0, 2, 0, 1, 0, -2;
     0, 1, 0, -1,  0, 1, 0, 0, 1, -1;
     0, 2, 0, -2,  0, 2, 0, 0, 0, -1]

/-- Concrete product `R₄ * R₃`. -/
def prod43Mat : Matrix (Fin 10) (Fin 10) ℤ :=
  !![1, 0, 0,  0, 0,  0, 0, 0, 0,  0;
     0, 1, 0,  0, 0,  0, 0, 0, 0,  0;
     0, 1, 1, -1, 1, -1, 1, 0, 0, -1;
     0, 2, 0, -1, 2, -2, 2, 0, 0, -2;
     0, 2, 0, -1, 2, -3, 3, 0, 0, -2;
     0, 2, 0, -2, 3, -3, 3, 0, 0, -2;
     0, 3, 0, -3, 3, -3, 4, 0, 0, -3;
     0, 2, 0, -2, 2, -2, 2, 1, 0, -2;
     0, 1, 0, -1, 1, -1, 1, 0, 1, -1;
     0, 2, 0, -2, 2, -2, 2, 0, 0, -1]

/-- Concrete product `R₄ * R₅`. -/
def prod45Mat : Matrix (Fin 10) (Fin 10) ℤ :=
  !![0,  0, 0, -1, 1, 0, 0, 0, 0,  0;
     0, -1, 1, -1, 1, 0, 0, 0, 0,  0;
     0, -1, 2, -2, 1, 1, 0, 0, 0, -1;
     1, -2, 2, -2, 1, 2, 0, 0, 0, -2;
     1, -2, 2, -2, 0, 3, 0, 0, 0, -2;
     2, -2, 2, -2, 0, 3, 0, 0, 0, -2;
     3, -3, 3, -3, 0, 3, 1, 0, 0, -3;
     2, -2, 2, -2, 0, 2, 0, 1, 0, -2;
     1, -1, 1, -1, 0, 1, 0, 0, 1, -1;
     2, -2, 2, -2, 0, 2, 0, 0, 0, -1]

/-- Concrete product `R₅ * R₄`. -/
def prod54Mat : Matrix (Fin 10) (Fin 10) ℤ :=
  !![ 0, 0, 0,  0, -1, 1, 0, 0, 0,  0;
      0, 0, 1, -1, -1, 2, 0, 0, 0, -1;
     -1, 1, 1, -1, -1, 2, 0, 0, 0, -1;
     -1, 2, 0, -1, -1, 3, 0, 0, 0, -2;
      0, 2, 0, -1, -1, 3, 0, 0, 0, -2;
      0, 2, 0, -2,  0, 3, 0, 0, 0, -2;
      0, 3, 0, -3,  0, 3, 1, 0, 0, -3;
      0, 2, 0, -2,  0, 2, 0, 1, 0, -2;
      0, 1, 0, -1,  0, 1, 0, 0, 1, -1;
      0, 2, 0, -2,  0, 2, 0, 0, 0, -1]

/-- Concrete product `R₄ * M_⊥` (`10 × 4`) for fast verification of `(R₄ R₃ R₄) M_⊥ = M_⊥`. -/
def m4d4Mat : Matrix (Fin 10) (Fin 4) ℤ :=
  !![ 0, 1, -1, -1;
      0, 1, -2,  0;
     -1, 2, -3,  0;
     -1, 3, -6,  0;
      0, 3, -7,  0;
      0, 3, -8,  0;
      0, 3, -9,  0;
      0, 2, -6,  0;
      0, 1, -3,  0;
      0, 1, -4,  0]

private theorem liftedGen_eq_mat (i : Fin 6) : liftedGen i = liftedGenMat i := by
  fin_cases i <;> (ext a b; fin_cases a <;> fin_cases b <;> decide)

private theorem foldingSigma_eq_mat : foldingSigma = foldingSigmaMat := by
  have h01 : reflMat gramE10 (fourOrthD4Root 0) * reflMat gramE10 (fourOrthD4Root 1) =
      sigmaS01Mat := by ext a b; fin_cases a <;> fin_cases b <;> decide
  have h23 : reflMat gramE10 (fourOrthD4Root 2) * reflMat gramE10 (fourOrthD4Root 3) =
      sigmaS23Mat := by ext a b; fin_cases a <;> fin_cases b <;> decide
  have h0123 : sigmaS01Mat * sigmaS23Mat = foldingSigmaMat := by
    ext a b; fin_cases a <;> fin_cases b <;> decide
  unfold foldingSigma
  rw [Matrix.mul_assoc, h01, h23, h0123]

private theorem liftedGen_isometry_invol_det :
    (∀ i : Fin 6, (liftedGen i)ᵀ * gramE10 * liftedGen i = gramE10) ∧
    (∀ i : Fin 6, liftedGen i * liftedGen i = 1) ∧
    (∀ i : Fin 4, (liftedGen ⟨i.val, by omega⟩).det = -1) ∧
    (liftedGen 4).det = 1 ∧
    (liftedGen 5).det = 1 := by
  have hnorm : ∀ k : Fin 8, parentE6ppRoot k ⬝ᵥ gramE10.mulVec (parentE6ppRoot k) = 2 := by
    intro k; fin_cases k <;> decide
  have horth4 : parentE6ppRoot 4 ⬝ᵥ gramE10.mulVec (parentE6ppRoot 5) = 0 := by decide
  have horth5 : parentE6ppRoot 6 ⬝ᵥ gramE10.mulVec (parentE6ppRoot 7) = 0 := by decide
  have hcomm4 : reflMat gramE10 (parentE6ppRoot 4) * reflMat gramE10 (parentE6ppRoot 5) =
      reflMat gramE10 (parentE6ppRoot 5) * reflMat gramE10 (parentE6ppRoot 4) :=
    reflMat_comm_of_orth gramE10 gramE10_isSymm _ _ horth4
  have hcomm5 : reflMat gramE10 (parentE6ppRoot 6) * reflMat gramE10 (parentE6ppRoot 7) =
      reflMat gramE10 (parentE6ppRoot 7) * reflMat gramE10 (parentE6ppRoot 6) :=
    reflMat_comm_of_orth gramE10 gramE10_isSymm _ _ horth5
  have hiso : ∀ k : Fin 8,
      (reflMat gramE10 (parentE6ppRoot k))ᵀ * gramE10 * reflMat gramE10 (parentE6ppRoot k) = gramE10 :=
    fun k => reflMat_preserves_gram gramE10 gramE10_isSymm _ (hnorm k)
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro i
    fin_cases i
    · exact hiso 0
    · exact hiso 1
    · exact hiso 2
    · exact hiso 3
    · let s4 := reflMat gramE10 (parentE6ppRoot 4)
      let s5 := reflMat gramE10 (parentE6ppRoot 5)
      change (s4 * s5)ᵀ * gramE10 * (s4 * s5) = gramE10
      rw [Matrix.transpose_mul]
      calc
        s5ᵀ * s4ᵀ * gramE10 * (s4 * s5)
            = s5ᵀ * ((s4ᵀ * gramE10 * s4) * s5) := by simp [Matrix.mul_assoc]
        _ = s5ᵀ * gramE10 * s5 := by rw [hiso 4]; simp [Matrix.mul_assoc]
        _ = gramE10 := hiso 5
    · let s6 := reflMat gramE10 (parentE6ppRoot 6)
      let s7 := reflMat gramE10 (parentE6ppRoot 7)
      change (s6 * s7)ᵀ * gramE10 * (s6 * s7) = gramE10
      rw [Matrix.transpose_mul]
      calc
        s7ᵀ * s6ᵀ * gramE10 * (s6 * s7)
            = s7ᵀ * ((s6ᵀ * gramE10 * s6) * s7) := by simp [Matrix.mul_assoc]
        _ = s7ᵀ * gramE10 * s7 := by rw [hiso 6]; simp [Matrix.mul_assoc]
        _ = gramE10 := hiso 7
  · intro i
    fin_cases i
    · exact reflMat_invol gramE10 _ (hnorm 0)
    · exact reflMat_invol gramE10 _ (hnorm 1)
    · exact reflMat_invol gramE10 _ (hnorm 2)
    · exact reflMat_invol gramE10 _ (hnorm 3)
    · change (reflMat gramE10 (parentE6ppRoot 4) * reflMat gramE10 (parentE6ppRoot 5)) *
        (reflMat gramE10 (parentE6ppRoot 4) * reflMat gramE10 (parentE6ppRoot 5)) = 1
      calc
        _ = reflMat gramE10 (parentE6ppRoot 4) *
            (reflMat gramE10 (parentE6ppRoot 5) * reflMat gramE10 (parentE6ppRoot 4)) *
            reflMat gramE10 (parentE6ppRoot 5) := by simp [Matrix.mul_assoc]
        _ = (reflMat gramE10 (parentE6ppRoot 4) * reflMat gramE10 (parentE6ppRoot 4)) *
            (reflMat gramE10 (parentE6ppRoot 5) * reflMat gramE10 (parentE6ppRoot 5)) := by
            rw [← hcomm4]; simp [Matrix.mul_assoc]
        _ = 1 := by
            rw [reflMat_invol gramE10 _ (hnorm 4), reflMat_invol gramE10 _ (hnorm 5), mul_one]
    · change (reflMat gramE10 (parentE6ppRoot 6) * reflMat gramE10 (parentE6ppRoot 7)) *
        (reflMat gramE10 (parentE6ppRoot 6) * reflMat gramE10 (parentE6ppRoot 7)) = 1
      calc
        _ = reflMat gramE10 (parentE6ppRoot 6) *
            (reflMat gramE10 (parentE6ppRoot 7) * reflMat gramE10 (parentE6ppRoot 6)) *
            reflMat gramE10 (parentE6ppRoot 7) := by simp [Matrix.mul_assoc]
        _ = (reflMat gramE10 (parentE6ppRoot 6) * reflMat gramE10 (parentE6ppRoot 6)) *
            (reflMat gramE10 (parentE6ppRoot 7) * reflMat gramE10 (parentE6ppRoot 7)) := by
            rw [← hcomm5]; simp [Matrix.mul_assoc]
        _ = 1 := by
            rw [reflMat_invol gramE10 _ (hnorm 6), reflMat_invol gramE10 _ (hnorm 7), mul_one]
  · intro i
    fin_cases i
    · exact reflMat_det gramE10 _ (hnorm 0)
    · exact reflMat_det gramE10 _ (hnorm 1)
    · exact reflMat_det gramE10 _ (hnorm 2)
    · exact reflMat_det gramE10 _ (hnorm 3)
  · change (reflMat gramE10 (parentE6ppRoot 4) * reflMat gramE10 (parentE6ppRoot 5)).det = 1
    rw [Matrix.det_mul, reflMat_det gramE10 _ (hnorm 4), reflMat_det gramE10 _ (hnorm 5)]
    norm_num
  · change (reflMat gramE10 (parentE6ppRoot 6) * reflMat gramE10 (parentE6ppRoot 7)).det = 1
    rw [Matrix.det_mul, reflMat_det gramE10 _ (hnorm 6), reflMat_det gramE10 _ (hnorm 7)]
    norm_num

private theorem sq_eq_one_of_comm_invol {M : Type*} [Monoid M] {a b : M}
    (ha : a * a = 1) (hb : b * b = 1) (hcomm : a * b = b * a) :
    (a * b) ^ 2 = 1 := by
  rw [sq]
  calc
    a * b * (a * b) = a * (b * a) * b := by simp [mul_assoc]
    _ = a * (a * b) * b := by rw [← hcomm]
    _ = (a * a) * (b * b) := by simp [mul_assoc]
    _ = 1 := by rw [ha, hb, mul_one]

private theorem cube_eq_one_of_braid3_invol {M : Type*} [Monoid M] {a b : M}
    (ha : a * a = 1) (hb : b * b = 1) (hbraid : a * b * a = b * a * b) :
    (a * b) ^ 3 = 1 := by
  have hpow : (a * b) ^ 3 = (a * b * a) * (b * a * b) := by
    simp only [pow_succ, pow_zero, one_mul, mul_assoc]
  rw [hpow, hbraid]
  calc
    b * a * b * (b * a * b) = b * a * (b * b) * a * b := by simp [mul_assoc]
    _ = b * (a * a) * b := by rw [hb, mul_one]; simp [mul_assoc]
    _ = b * b := by rw [ha, mul_one]
    _ = 1 := hb

private theorem pow4_eq_one_of_braid4_invol {M : Type*} [Monoid M] {a b : M}
    (ha : a * a = 1) (hb : b * b = 1) (hbraid : a * b * a * b = b * a * b * a) :
    (a * b) ^ 4 = 1 := by
  have hpow : (a * b) ^ 4 = (a * b * a * b) * (a * b * a * b) := by
    simp only [pow_succ, pow_zero, one_mul, mul_assoc]
  rw [hpow, hbraid]
  calc
    b * a * b * a * (b * a * b * a) = b * a * b * (a * (b * a * b * a)) := by simp [mul_assoc]
    _ = b * a * b * (a * (a * b * a * b)) := by rw [← hbraid]
    _ = b * a * b * ((a * a) * b * a * b) := by simp [mul_assoc]
    _ = b * a * (b * b) * a * b := by rw [ha, one_mul]; simp [mul_assoc]
    _ = b * (a * a) * b := by rw [hb, mul_one]; simp [mul_assoc]
    _ = b * b := by rw [ha, mul_one]
    _ = 1 := hb

private theorem liftedGen_equivariant_and_braids :
    (∀ i : Fin 6, liftedGen i * emb33343E10 = emb33343E10 * coxeter33343Gen i) ∧
    (∀ i j : Fin 6, i ≠ j → liftedGen i ≠ liftedGen j) ∧
    (liftedGen 3 * liftedGen 4) ^ 2 ≠ 1 ∧
    ((liftedGen 0 * liftedGen 1) ^ 3 = 1 ∧
     (liftedGen 1 * liftedGen 2) ^ 3 = 1 ∧
     (liftedGen 2 * liftedGen 3) ^ 3 = 1 ∧
     (liftedGen 3 * liftedGen 4) ^ 4 = 1 ∧
     (liftedGen 4 * liftedGen 5) ^ 3 = 1 ∧
     (liftedGen 0 * liftedGen 2) ^ 2 = 1 ∧
     (liftedGen 0 * liftedGen 3) ^ 2 = 1 ∧
     (liftedGen 0 * liftedGen 4) ^ 2 = 1 ∧
     (liftedGen 0 * liftedGen 5) ^ 2 = 1 ∧
     (liftedGen 1 * liftedGen 3) ^ 2 = 1 ∧
     (liftedGen 1 * liftedGen 4) ^ 2 = 1 ∧
     (liftedGen 1 * liftedGen 5) ^ 2 = 1 ∧
     (liftedGen 2 * liftedGen 4) ^ 2 = 1 ∧
     (liftedGen 2 * liftedGen 5) ^ 2 = 1 ∧
     (liftedGen 3 * liftedGen 5) ^ 2 = 1) := by
  have hInv := liftedGen_isometry_invol_det.2.1
  have heq : ∀ i : Fin 6, liftedGen i * emb33343E10 = emb33343E10 * coxeter33343Gen i := by
    intro i
    rw [liftedGen_eq_mat i]
    fin_cases i <;> exact mat_eq_of_list_all _ _ (by decide)
  have hdistinct : ∀ i j : Fin 6, i ≠ j → liftedGen i ≠ liftedGen j := by
    intro i j hij
    rw [liftedGen_eq_mat i, liftedGen_eq_mat j]
    fin_cases i <;> fin_cases j <;> first | exact absurd rfl hij | decide
  have hcomm_of_pair : ∀ (i j : Fin 6),
      liftedGenMat i * liftedGenMat j = liftedGenMat j * liftedGenMat i →
      (liftedGen i * liftedGen j) ^ 2 = 1 := by
    intro i j hc
    have hc' : liftedGen i * liftedGen j = liftedGen j * liftedGen i := by
      rw [liftedGen_eq_mat i, liftedGen_eq_mat j]; exact hc
    exact sq_eq_one_of_comm_invol (hInv i) (hInv j) hc'
  have h01 : liftedGen 0 * liftedGen 1 * liftedGen 0 = liftedGen 1 * liftedGen 0 * liftedGen 1 := by
    rw [liftedGen_eq_mat 0, liftedGen_eq_mat 1]; exact mat_eq_of_list_all _ _ (by decide)
  have h12 : liftedGen 1 * liftedGen 2 * liftedGen 1 = liftedGen 2 * liftedGen 1 * liftedGen 2 := by
    rw [liftedGen_eq_mat 1, liftedGen_eq_mat 2]; exact mat_eq_of_list_all _ _ (by decide)
  have h23 : liftedGen 2 * liftedGen 3 * liftedGen 2 = liftedGen 3 * liftedGen 2 * liftedGen 3 := by
    rw [liftedGen_eq_mat 2, liftedGen_eq_mat 3]; exact mat_eq_of_list_all _ _ (by decide)
  have hp34 : liftedGenMat 3 * liftedGenMat 4 = prod34Mat := mat_eq_of_list_all _ _ (by decide)
  have h34_ne2 : (liftedGen 3 * liftedGen 4) ^ 2 ≠ 1 := by
    rw [liftedGen_eq_mat 3, liftedGen_eq_mat 4, sq, hp34]
    intro h
    have hentry : (prod34Mat * prod34Mat) 2 1 = (1 : Matrix (Fin 10) (Fin 10) ℤ) 2 1 :=
      congrFun (congrFun h 2) 1
    revert hentry; decide
  have h34 : liftedGen 3 * liftedGen 4 * liftedGen 3 * liftedGen 4 =
      liftedGen 4 * liftedGen 3 * liftedGen 4 * liftedGen 3 := by
    have hp43 : liftedGenMat 4 * liftedGenMat 3 = prod43Mat := mat_eq_of_list_all _ _ (by decide)
    have hsq : prod34Mat * prod34Mat = prod43Mat * prod43Mat := mat_eq_of_list_all _ _ (by decide)
    rw [liftedGen_eq_mat 3, liftedGen_eq_mat 4]
    calc
      liftedGenMat 3 * liftedGenMat 4 * liftedGenMat 3 * liftedGenMat 4
          = (liftedGenMat 3 * liftedGenMat 4) * (liftedGenMat 3 * liftedGenMat 4) := by
            simp [Matrix.mul_assoc]
      _ = prod34Mat * prod34Mat := by rw [hp34]
      _ = prod43Mat * prod43Mat := hsq
      _ = (liftedGenMat 4 * liftedGenMat 3) * (liftedGenMat 4 * liftedGenMat 3) := by rw [hp43]
      _ = liftedGenMat 4 * liftedGenMat 3 * liftedGenMat 4 * liftedGenMat 3 := by
            simp [Matrix.mul_assoc]
  have h45 : liftedGen 4 * liftedGen 5 * liftedGen 4 = liftedGen 5 * liftedGen 4 * liftedGen 5 := by
    have hp45 : liftedGenMat 4 * liftedGenMat 5 = prod45Mat := mat_eq_of_list_all _ _ (by decide)
    have hp54 : liftedGenMat 5 * liftedGenMat 4 = prod54Mat := mat_eq_of_list_all _ _ (by decide)
    have hm : prod45Mat * liftedGenMat 4 = prod54Mat * liftedGenMat 5 := mat_eq_of_list_all _ _ (by decide)
    rw [liftedGen_eq_mat 4, liftedGen_eq_mat 5, hp45, hp54]
    exact hm
  have hc02 : liftedGenMat 0 * liftedGenMat 2 = liftedGenMat 2 * liftedGenMat 0 := mat_eq_of_list_all _ _ (by decide)
  have hc03 : liftedGenMat 0 * liftedGenMat 3 = liftedGenMat 3 * liftedGenMat 0 := mat_eq_of_list_all _ _ (by decide)
  have hc04 : liftedGenMat 0 * liftedGenMat 4 = liftedGenMat 4 * liftedGenMat 0 := mat_eq_of_list_all _ _ (by decide)
  have hc05 : liftedGenMat 0 * liftedGenMat 5 = liftedGenMat 5 * liftedGenMat 0 := mat_eq_of_list_all _ _ (by decide)
  have hc13 : liftedGenMat 1 * liftedGenMat 3 = liftedGenMat 3 * liftedGenMat 1 := mat_eq_of_list_all _ _ (by decide)
  have hc14 : liftedGenMat 1 * liftedGenMat 4 = liftedGenMat 4 * liftedGenMat 1 := mat_eq_of_list_all _ _ (by decide)
  have hc15 : liftedGenMat 1 * liftedGenMat 5 = liftedGenMat 5 * liftedGenMat 1 := mat_eq_of_list_all _ _ (by decide)
  have hc24 : liftedGenMat 2 * liftedGenMat 4 = liftedGenMat 4 * liftedGenMat 2 := mat_eq_of_list_all _ _ (by decide)
  have hc25 : liftedGenMat 2 * liftedGenMat 5 = liftedGenMat 5 * liftedGenMat 2 := mat_eq_of_list_all _ _ (by decide)
  have hc35 : liftedGenMat 3 * liftedGenMat 5 = liftedGenMat 5 * liftedGenMat 3 := mat_eq_of_list_all _ _ (by decide)
  exact ⟨heq, hdistinct, h34_ne2,
    ⟨cube_eq_one_of_braid3_invol (hInv 0) (hInv 1) h01,
     cube_eq_one_of_braid3_invol (hInv 1) (hInv 2) h12,
     cube_eq_one_of_braid3_invol (hInv 2) (hInv 3) h23,
     pow4_eq_one_of_braid4_invol (hInv 3) (hInv 4) h34,
     cube_eq_one_of_braid3_invol (hInv 4) (hInv 5) h45,
     hcomm_of_pair 0 2 hc02,
     hcomm_of_pair 0 3 hc03,
     hcomm_of_pair 0 4 hc04,
     hcomm_of_pair 0 5 hc05,
     hcomm_of_pair 1 3 hc13,
     hcomm_of_pair 1 4 hc14,
     hcomm_of_pair 1 5 hc15,
     hcomm_of_pair 2 4 hc24,
     hcomm_of_pair 2 5 hc25,
     hcomm_of_pair 3 5 hc35⟩⟩

private theorem d4_perp_sigma_and_transverse_action :
    d4PerpMatᵀ * gramE10 * emb33343E10 = 0 ∧
    d4PerpMatᵀ * gramE10 * d4PerpMat = gramD4 ∧
    gramD4.det = 4 ∧
    d4PerpLeftInv * d4PerpMat = 1 ∧
    d4PerpRoot 3 = -(Pi.single 0 (1 : ℤ)) ∧
    (foldingSigma * foldingSigma = 1 ∧
     foldingSigmaᵀ * gramE10 * foldingSigma = gramE10 ∧
     foldingSigma.det = 1 ∧
     (∀ i : Fin 6, foldingSigma * liftedGen i = liftedGen i * foldingSigma) ∧
     foldingSigma * emb33343E10 = emb33343E10 ∧
     foldingSigma * d4PerpMat = -d4PerpMat) ∧
    (a2OrthMatᵀ * gramE10 * a2TwoMat = 0 ∧
     a2TwoMatᵀ * gramE10 * a2TwoMat = (2 : ℤ) • gramA2 ∧
     d4PerpMat * !![0, 0; 1, -1; 1, 0; 1, -1] = a2OrthMat ∧
     d4PerpMat * !![2, -1; 2, -2; 1, -1; 1, 0] = a2TwoMat ∧
     (∀ (i : Fin 6) (k : Fin 2), (liftedGen i).mulVec (a2OrthRoot k) = a2OrthRoot k) ∧
     (∀ i : Fin 4, liftedGen ⟨i.val, by omega⟩ * a2TwoMat = a2TwoMat) ∧
     liftedGen 4 * a2TwoMat = a2TwoMat * s3A2TwoGen4 ∧
     liftedGen 5 * a2TwoMat = a2TwoMat * s3A2TwoGen5 ∧
     Function.Injective s3A2TwoElements ∧
     s3A2TwoGen4 * s3A2TwoGen4 = 1 ∧
     s3A2TwoGen5 * s3A2TwoGen5 = 1 ∧
     (s3A2TwoGen4 * s3A2TwoGen5) ^ 3 = 1 ∧
     (∀ i : Fin 4, liftedGen ⟨i.val, by omega⟩ * d4PerpMat = d4PerpMat) ∧
     (liftedGen 4 * liftedGen 3 * liftedGen 4) * d4PerpMat = d4PerpMat) := by
  have hd_orth : d4PerpMatᵀ * gramE10 * emb33343E10 = 0 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hd_gram : d4PerpMatᵀ * gramE10 * d4PerpMat = gramD4 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hd_det : gramD4.det = 4 := by
    decide
  have hd_prim : d4PerpLeftInv * d4PerpMat = 1 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hd3 : d4PerpRoot 3 = -(Pi.single 0 (1 : ℤ)) := by
    ext i; fin_cases i <;> decide
  have hfnorm : ∀ k : Fin 4, fourOrthD4Root k ⬝ᵥ gramE10.mulVec (fourOrthD4Root k) = 2 := by
    intro k; fin_cases k <;> decide
  have hforth : ∀ a b : Fin 4, a ≠ b →
      fourOrthD4Root a ⬝ᵥ gramE10.mulVec (fourOrthD4Root b) = 0 := by
    intro a b hab; fin_cases a <;> fin_cases b <;> simp_all <;> decide
  have hs_comm : ∀ a b : Fin 4,
      reflMat gramE10 (fourOrthD4Root a) * reflMat gramE10 (fourOrthD4Root b) =
      reflMat gramE10 (fourOrthD4Root b) * reflMat gramE10 (fourOrthD4Root a) := by
    intro a b
    by_cases h : a = b
    · subst h; rfl
    · exact reflMat_comm_of_orth gramE10 gramE10_isSymm _ _ (hforth a b h)
  have hs_invol : ∀ k : Fin 4, reflMat gramE10 (fourOrthD4Root k) * reflMat gramE10 (fourOrthD4Root k) = 1 :=
    fun k => reflMat_invol gramE10 _ (hfnorm k)
  have hs_iso : ∀ k : Fin 4, (reflMat gramE10 (fourOrthD4Root k))ᵀ * gramE10 *
      reflMat gramE10 (fourOrthD4Root k) = gramE10 :=
    fun k => reflMat_preserves_gram gramE10 gramE10_isSymm _ (hfnorm k)
  have hsig_sq : foldingSigma * foldingSigma = 1 := by
    let s0 := reflMat gramE10 (fourOrthD4Root 0)
    let s1 := reflMat gramE10 (fourOrthD4Root 1)
    let s2 := reflMat gramE10 (fourOrthD4Root 2)
    let s3 := reflMat gramE10 (fourOrthD4Root 3)
    have c01 : s0 * s1 = s1 * s0 := hs_comm 0 1
    have c02 : s0 * s2 = s2 * s0 := hs_comm 0 2
    have c03 : s0 * s3 = s3 * s0 := hs_comm 0 3
    have c12 : s1 * s2 = s2 * s1 := hs_comm 1 2
    have c13 : s1 * s3 = s3 * s1 := hs_comm 1 3
    have c23 : s2 * s3 = s3 * s2 := hs_comm 2 3
    have i0 : s0 * s0 = 1 := hs_invol 0
    have i1 : s1 * s1 = 1 := hs_invol 1
    have i2 : s2 * s2 = 1 := hs_invol 2
    have i3 : s3 * s3 = 1 := hs_invol 3
    change (s0 * s1 * s2 * s3) * (s0 * s1 * s2 * s3) = 1
    calc
      (s0 * s1 * s2 * s3) * (s0 * s1 * s2 * s3)
          = (s0 * s1 * s2) * (s3 * s0) * (s1 * s2 * s3) := by simp [Matrix.mul_assoc]
      _ = (s0 * s1) * (s2 * s0) * (s3 * s1) * (s2 * s3) := by
          rw [← c03]; simp [Matrix.mul_assoc]
      _ = s0 * (s1 * s0) * (s2 * s1) * (s3 * s2) * s3 := by
          rw [← c02, ← c13]; simp [Matrix.mul_assoc]
      _ = (s0 * s0) * (s1 * s1) * (s2 * s2) * (s3 * s3) := by
          rw [← c01, ← c12, ← c23]; simp [Matrix.mul_assoc]
      _ = 1 := by rw [i0, i1, i2, i3]; simp
  have hsig_iso : foldingSigmaᵀ * gramE10 * foldingSigma = gramE10 := by
    let s0 := reflMat gramE10 (fourOrthD4Root 0)
    let s1 := reflMat gramE10 (fourOrthD4Root 1)
    let s2 := reflMat gramE10 (fourOrthD4Root 2)
    let s3 := reflMat gramE10 (fourOrthD4Root 3)
    change (s0 * s1 * s2 * s3)ᵀ * gramE10 * (s0 * s1 * s2 * s3) = gramE10
    rw [Matrix.transpose_mul, Matrix.transpose_mul, Matrix.transpose_mul]
    calc
      s3ᵀ * (s2ᵀ * (s1ᵀ * s0ᵀ)) * gramE10 * (s0 * s1 * s2 * s3)
          = s3ᵀ * (s2ᵀ * (s1ᵀ * ((s0ᵀ * gramE10 * s0) * s1) * s2) * s3) := by
            simp [Matrix.mul_assoc]
      _ = s3ᵀ * (s2ᵀ * ((s1ᵀ * gramE10 * s1) * s2) * s3) := by
            rw [hs_iso 0]; simp [Matrix.mul_assoc]
      _ = s3ᵀ * ((s2ᵀ * gramE10 * s2) * s3) := by
            rw [hs_iso 1]; simp [Matrix.mul_assoc]
      _ = s3ᵀ * gramE10 * s3 := by
            rw [hs_iso 2]; simp [Matrix.mul_assoc]
      _ = gramE10 := hs_iso 3
  have hsig_det : foldingSigma.det = 1 := by
    unfold foldingSigma
    rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_mul,
      reflMat_det gramE10 _ (hfnorm 0), reflMat_det gramE10 _ (hfnorm 1),
      reflMat_det gramE10 _ (hfnorm 2), reflMat_det gramE10 _ (hfnorm 3)]
    norm_num
  have hsig_comm : ∀ i : Fin 6, foldingSigma * liftedGen i = liftedGen i * foldingSigma := by
    intro i
    rw [foldingSigma_eq_mat, liftedGen_eq_mat i]
    fin_cases i <;> exact mat_eq_of_list_all _ _ (by decide)
  have hsig_M : foldingSigma * emb33343E10 = emb33343E10 := by
    rw [foldingSigma_eq_mat]; exact mat_eq_of_list_all _ _ (by decide)
  have hsig_D4 : foldingSigma * d4PerpMat = -d4PerpMat := by
    rw [foldingSigma_eq_mat]; exact mat_eq_of_list_all _ _ (by decide)
  have ha2_orth : a2OrthMatᵀ * gramE10 * a2TwoMat = 0 := mat_eq_of_list_all _ _ (by decide)
  have ha2two_gram : a2TwoMatᵀ * gramE10 * a2TwoMat = (2 : ℤ) • gramA2 := mat_eq_of_list_all _ _ (by decide)
  have ha2_in_d4 : d4PerpMat * !![0, 0; 1, -1; 1, 0; 1, -1] = a2OrthMat := mat_eq_of_list_all _ _ (by decide)
  have ha2two_in_d4 : d4PerpMat * !![2, -1; 2, -2; 1, -1; 1, 0] = a2TwoMat := mat_eq_of_list_all _ _ (by decide)
  have hfix_a2 : ∀ (i : Fin 6) (k : Fin 2), (liftedGen i).mulVec (a2OrthRoot k) = a2OrthRoot k := by
    intro i k
    rw [liftedGen_eq_mat i]
    fin_cases i <;> fin_cases k <;> (ext a; fin_cases a <;> decide)
  have hfix_a2two : ∀ i : Fin 4, liftedGen ⟨i.val, by omega⟩ * a2TwoMat = a2TwoMat := by
    intro i
    rw [liftedGen_eq_mat ⟨i.val, by omega⟩]
    fin_cases i <;> exact mat_eq_of_list_all _ _ (by decide)
  have hr4_a2two : liftedGen 4 * a2TwoMat = a2TwoMat * s3A2TwoGen4 := by
    rw [liftedGen_eq_mat 4]; exact mat_eq_of_list_all _ _ (by decide)
  have hr5_a2two : liftedGen 5 * a2TwoMat = a2TwoMat * s3A2TwoGen5 := by
    rw [liftedGen_eq_mat 5]; exact mat_eq_of_list_all _ _ (by decide)
  have hs3_inj : Function.Injective s3A2TwoElements := by
    intro a b hab
    fin_cases a <;> fin_cases b <;> first | rfl | (exfalso; revert hab; decide)
  have hs3_r4 : s3A2TwoGen4 * s3A2TwoGen4 = 1 := by decide
  have hs3_r5 : s3A2TwoGen5 * s3A2TwoGen5 = 1 := by decide
  have hs3_braid : (s3A2TwoGen4 * s3A2TwoGen5) ^ 3 = 1 := by decide
  have hwd5_03 : ∀ i : Fin 4, liftedGen ⟨i.val, by omega⟩ * d4PerpMat = d4PerpMat := by
    intro i
    rw [liftedGen_eq_mat ⟨i.val, by omega⟩]
    fin_cases i <;> exact mat_eq_of_list_all _ _ (by decide)
  have hwd5_5 : (liftedGen 4 * liftedGen 3 * liftedGen 4) * d4PerpMat = d4PerpMat := by
    rw [liftedGen_eq_mat 4, liftedGen_eq_mat 3]
    have hp43 : liftedGenMat 4 * liftedGenMat 3 = prod43Mat := mat_eq_of_list_all _ _ (by decide)
    have hm4 : liftedGenMat 4 * d4PerpMat = m4d4Mat := mat_eq_of_list_all _ _ (by decide)
    have hm : prod43Mat * m4d4Mat = d4PerpMat := mat_eq_of_list_all _ _ (by decide)
    rw [hp43, Matrix.mul_assoc, hm4]
    exact hm
  exact ⟨hd_orth, hd_gram, hd_det, hd_prim, hd3,
    ⟨hsig_sq, hsig_iso, hsig_det, hsig_comm, hsig_M, hsig_D4⟩,
    ⟨ha2_orth, ha2two_gram, ha2_in_d4, ha2two_in_d4, hfix_a2, hfix_a2two,
     hr4_a2two, hr5_a2two, hs3_inj, hs3_r4, hs3_r5, hs3_braid, hwd5_03, hwd5_5⟩⟩

/-- **Headline Theorem 1 (`E₁₀ = II_{9, 1}` Unimodular Isomorphism, Norm-4 No-Go, and Folded `{3, 3, 3, 4, 3} ⊕ D₄` Embedding):**
    Proves the exact `10 × 10` even unimodular `E₁₀` Cartan matrix (`det = -1`, `ldltLE10Int.det = 2520¹⁰`,
    signature `(9, 1)`, all diagonal entries `2`), explicit unimodular `P ∈ GL(10, ℤ)` diagonalizing
    `Pᵀ G_{E₁₀} P = G_{E₈} ⊕ U`, the general unimodular primitive reflection-norm obstruction (with
    concrete norm-4 witness `r₄` in `E₁₀`), the exact `8`-root `E₆^{++} = T_{3, 3, 4}` (`det = -3`)
    and orthogonal `A₂ = SU(3)_F` (`det = +3`), the primitive `10 × 6` isometric embedding `M_{E₁₀}`
    matching `gramV6`, the six pairwise distinct lifted generators `R₀..R₅ ∈ W(E₁₀) ⊂ GL(10, ℤ)`
    (verified constructively as explicit products of simple reflections `S₀..S₉`) preserving `G_{E₁₀}`
    with `R_i² = 1`, `det = (-1,-1,-1,-1,+1,+1)`, exact equivariance `R_i M_{E₁₀} = M_{E₁₀} s_i`, and
    all 15 exact `[3, 3, 3, 4, 3]` Coxeter braid orders (`(R₃ R₄)² ≠ 1`) globally in `GL(10, ℤ)`,
    and the primitive orthogonal complement `M_⊥` (`D₄`, `det = +4`, `d₃ = -α₀`) with constructive
    folding involution `σ = -I_{D₄} ∈ W(D₄) ⊂ W(E₁₀)` (`d4PerpWeylMat` length-12 word and
    `e10WeylMat` word) and exact transverse `A₂ ⊕ A₂(2) ⊂ D₄` action (`R₀..R₅` fix `A₂`, `R₄, R₅`
    generate order-6 `S₃` on `A₂(2)`, and `W(D₅)` fixes all of `D₄`). -/
theorem thm_eubg_e10_unimodular_isomorphism_norm4_nogo_and_folded_33343_d4_embedding :
    -- (1) Exact E₁₀ even unimodular Cartan matrix, signature (9, 1), and Pᵀ G_{E₁₀} P = G_{E₈} ⊕ U
    (gramE10.IsSymm ∧
     (∀ i : Fin 10, gramE10 i i = 2) ∧
     (∀ x : Fin 10 → ℤ, 2 ∣ x ⬝ᵥ gramE10.mulVec x) ∧
     gramE10.det = -1 ∧
     ldltLE10Int.det = (2520 : ℤ) ^ 10 ∧
     gramE10 * gramE10Inv = 1 ∧
     (Finset.univ.filter fun i : Fin 10 => (0 : ℤ) < ldltDE10Int i).card = 9 ∧
     (Finset.univ.filter fun i : Fin 10 => ldltDE10Int i < (0 : ℤ)).card = 1 ∧
     ldltLE10Int * Matrix.diagonal ldltDE10Int * ldltLE10Intᵀ = ((2520 : ℤ) ^ 3) • gramE10 ∧
     basisP * basisPInv = 1 ∧
     basisPInv * basisP = 1 ∧
     basisP.det = 1 ∧
     basisPᵀ * gramE10 * basisP = gramE8PlusU) ∧
    -- (2) General unimodular primitive norm-(2m) reflection obstruction (m ≥ 2) and concrete E₁₀ witness
    ((∀ {n : ℕ} (G G_inv : Matrix (Fin n) (Fin n) ℤ),
        G.IsSymm → G * G_inv = 1 →
        ∀ (r u : Fin n → ℤ), u ⬝ᵥ r = 1 → ∀ m : ℤ, 2 ≤ m → r ⬝ᵥ G.mulVec r = 2 * m →
          ∃ y : Fin n → ℤ, y ⬝ᵥ G.mulVec r = 1 ∧ ¬ ∃ z : Fin n → ℤ, m • z = m • y - r) ∧
     norm4WitnessE10 ⬝ᵥ gramE10.mulVec norm4WitnessE10 = 4 ∧
     spinorPairingWitnessE10 ⬝ᵥ gramE10.mulVec norm4WitnessE10 = 1 ∧
     ¬ ∃ z : Fin 10 → ℤ, (2 : ℤ) • z = (2 : ℤ) • spinorPairingWitnessE10 - norm4WitnessE10) ∧
    -- (3) E₆^{++} = T_{3,3,4} (det -3), orthogonal A₂ (det +3), and primitive isometric M_{E₁₀}
    (parentE6ppMatᵀ * gramE10 * parentE6ppMat = gramE6pp ∧
     gramE6pp.det = -3 ∧
     a2OrthMatᵀ * gramE10 * a2OrthMat = gramA2 ∧
     gramA2.det = 3 ∧
     parentE6ppMatᵀ * gramE10 * a2OrthMat = 0 ∧
     emb33343E10ᵀ * gramE10 * emb33343E10 = gramV6 ∧
     emb33343LeftInv * emb33343E10 = 1) ∧
    -- (4) Constructive W(E₁₀) generators R₀..R₅, equivariance, distinctness, and all 15 exact braids
    ((∀ i : Fin 6, (liftedGen i)ᵀ * gramE10 * liftedGen i = gramE10) ∧
     (∀ i : Fin 6, liftedGen i * liftedGen i = 1) ∧
     (∀ i : Fin 4, (liftedGen ⟨i.val, by omega⟩).det = -1) ∧
     (liftedGen 4).det = 1 ∧
     (liftedGen 5).det = 1 ∧
     (∀ k : Fin 8, ∃ (w : List (Fin 10)) (j : Fin 10),
       reflMat gramE10 (parentE6ppRoot k) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse) ∧
     (∀ i : Fin 6, ∃ w : List (Fin 10), liftedGen i = e10WeylMat w) ∧
     (∀ i : Fin 6, liftedGen i * emb33343E10 = emb33343E10 * coxeter33343Gen i) ∧
     (∀ i j : Fin 6, i ≠ j → liftedGen i ≠ liftedGen j) ∧
     (liftedGen 3 * liftedGen 4) ^ 2 ≠ 1 ∧
     ((liftedGen 0 * liftedGen 1) ^ 3 = 1 ∧
      (liftedGen 1 * liftedGen 2) ^ 3 = 1 ∧
      (liftedGen 2 * liftedGen 3) ^ 3 = 1 ∧
      (liftedGen 3 * liftedGen 4) ^ 4 = 1 ∧
      (liftedGen 4 * liftedGen 5) ^ 3 = 1 ∧
      (liftedGen 0 * liftedGen 2) ^ 2 = 1 ∧
      (liftedGen 0 * liftedGen 3) ^ 2 = 1 ∧
      (liftedGen 0 * liftedGen 4) ^ 2 = 1 ∧
      (liftedGen 0 * liftedGen 5) ^ 2 = 1 ∧
      (liftedGen 1 * liftedGen 3) ^ 2 = 1 ∧
      (liftedGen 1 * liftedGen 4) ^ 2 = 1 ∧
      (liftedGen 1 * liftedGen 5) ^ 2 = 1 ∧
      (liftedGen 2 * liftedGen 4) ^ 2 = 1 ∧
      (liftedGen 2 * liftedGen 5) ^ 2 = 1 ∧
      (liftedGen 3 * liftedGen 5) ^ 2 = 1)) ∧
    -- (5) Transverse V_⊥ = D₄ (det +4, d₃ = -α₀), constructive σ ∈ W(D₄) ⊂ W(E₁₀), and A₂ ⊕ A₂(2) action
    (d4PerpMatᵀ * gramE10 * emb33343E10 = 0 ∧
     d4PerpMatᵀ * gramE10 * d4PerpMat = gramD4 ∧
     gramD4.det = 4 ∧
     d4PerpLeftInv * d4PerpMat = 1 ∧
     d4PerpRoot 3 = -(Pi.single 0 (1 : ℤ)) ∧
     (∀ k : Fin 4, ∃ (w : List (Fin 10)) (j : Fin 10),
       reflMat gramE10 (d4PerpRoot k) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse) ∧
     (∀ k : Fin 4, ∃ (w : List (Fin 10)) (j : Fin 10),
       reflMat gramE10 (fourOrthD4Root k) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse) ∧
     d4PerpMat.mulVec ![1, 2, 1, 1] = fourOrthD4Root 0 ∧
     reflMat gramE10 (fourOrthD4Root 0) =
       d4PerpWeylMat [1, 0, 2, 3] * d4PerpSimpleRefl 1 * d4PerpWeylMat [3, 2, 0, 1] ∧
     foldingSigma = d4PerpWeylMat [1, 0, 2, 3, 1, 3, 2, 0, 1, 0, 3, 2] ∧
     (∃ we : List (Fin 10), foldingSigma = e10WeylMat we) ∧
     foldingSigma * foldingSigma = 1 ∧
     foldingSigmaᵀ * gramE10 * foldingSigma = gramE10 ∧
     foldingSigma.det = 1 ∧
     (∀ i : Fin 6, foldingSigma * liftedGen i = liftedGen i * foldingSigma) ∧
     foldingSigma * emb33343E10 = emb33343E10 ∧
     foldingSigma * d4PerpMat = -d4PerpMat ∧
     a2OrthMatᵀ * gramE10 * a2TwoMat = 0 ∧
     a2TwoMatᵀ * gramE10 * a2TwoMat = (2 : ℤ) • gramA2 ∧
     d4PerpMat * !![0, 0; 1, -1; 1, 0; 1, -1] = a2OrthMat ∧
     d4PerpMat * !![2, -1; 2, -2; 1, -1; 1, 0] = a2TwoMat ∧
     (∀ (i : Fin 6) (k : Fin 2), (liftedGen i).mulVec (a2OrthRoot k) = a2OrthRoot k) ∧
     (∀ i : Fin 4, liftedGen ⟨i.val, by omega⟩ * a2TwoMat = a2TwoMat) ∧
     liftedGen 4 * a2TwoMat = a2TwoMat * s3A2TwoGen4 ∧
     liftedGen 5 * a2TwoMat = a2TwoMat * s3A2TwoGen5 ∧
     Function.Injective s3A2TwoElements ∧
     s3A2TwoGen4 * s3A2TwoGen4 = 1 ∧
     s3A2TwoGen5 * s3A2TwoGen5 = 1 ∧
     (s3A2TwoGen4 * s3A2TwoGen5) ^ 3 = 1 ∧
     (∀ i : Fin 4, liftedGen ⟨i.val, by omega⟩ * d4PerpMat = d4PerpMat) ∧
     (liftedGen 4 * liftedGen 3 * liftedGen 4) * d4PerpMat = d4PerpMat) := by
  refine ⟨⟨gramE10_isSymm, gramE10_diag,
      fun x => even_quadratic_of_symm_even_diag gramE10 gramE10_isSymm
        (fun i => by rw [gramE10_diag i]) x,
      gramE10_det_and_sig.1, gramE10_det_and_sig.2.1, gramE10_mul_inv.1,
      gramE10_det_and_sig.2.2.1, gramE10_det_and_sig.2.2.2,
      gramE10_ldlt_eq, basisP_props.1, basisP_props.2.1, basisP_props.2.2.1, basisP_props.2.2.2⟩,
    ⟨fun G G_inv hS hI r u hP m hm hN =>
        general_unimodular_primitive_reflection_nogo G G_inv hS hI r u hP m hm hN,
      e10_norm4_witness_nogo.1, e10_norm4_witness_nogo.2.1, e10_norm4_witness_nogo.2.2⟩,
    parent_e6pp_and_a2_props,
    ⟨liftedGen_isometry_invol_det.1, liftedGen_isometry_invol_det.2.1,
      liftedGen_isometry_invol_det.2.2.1, liftedGen_isometry_invol_det.2.2.2.1,
      liftedGen_isometry_invol_det.2.2.2.2,
      e10_parent_and_d4_constructive_weyl.1, e10_parent_and_d4_constructive_weyl.2.1,
      liftedGen_equivariant_and_braids.1, liftedGen_equivariant_and_braids.2.1,
      liftedGen_equivariant_and_braids.2.2.1, liftedGen_equivariant_and_braids.2.2.2⟩,
    ⟨d4_perp_sigma_and_transverse_action.1, d4_perp_sigma_and_transverse_action.2.1,
      d4_perp_sigma_and_transverse_action.2.2.1, d4_perp_sigma_and_transverse_action.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.1,
      e10_parent_and_d4_constructive_weyl.2.2.1,
      e10_parent_and_d4_constructive_weyl.2.2.2.1,
      e10_parent_and_d4_constructive_weyl.2.2.2.2.1,
      e10_parent_and_d4_constructive_weyl.2.2.2.2.2.1,
      e10_parent_and_d4_constructive_weyl.2.2.2.2.2.2.1,
      e10_parent_and_d4_constructive_weyl.2.2.2.2.2.2.2,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.1.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.1.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.1.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.1.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.1.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.1.2.2.2.2.2,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.2.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.2.2.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.2.2.2.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1,
      d4_perp_sigma_and_transverse_action.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2⟩⟩

/-! ## Section 2: `E₈ ⊃ E₆ × A₂` Exact 240-Root Decomposition, Freudenthal Cubic, and `E₁₀` Level-1 Higgs -/

/-- Doubled integer vector `2x ∈ ℤ⁸` for exact arithmetic on `E₈` (so `‖2x‖² = 4 ‖x‖² = 8` for
    every norm-2 root of `E₈`). -/
structure Vec8 where
  x0 : ℤ
  x1 : ℤ
  x2 : ℤ
  x3 : ℤ
  x4 : ℤ
  x5 : ℤ
  x6 : ℤ
  x7 : ℤ
  deriving DecidableEq

/-- Zero vector in `ℤ⁸`. -/
def zero8 : Vec8 := ⟨0, 0, 0, 0, 0, 0, 0, 0⟩

/-- Componentwise addition on `Vec8`. -/
def add8 (a b : Vec8) : Vec8 :=
  ⟨a.x0 + b.x0, a.x1 + b.x1, a.x2 + b.x2, a.x3 + b.x3,
   a.x4 + b.x4, a.x5 + b.x5, a.x6 + b.x6, a.x7 + b.x7⟩

/-- Componentwise negation on `Vec8`. -/
def neg8 (a : Vec8) : Vec8 :=
  ⟨-a.x0, -a.x1, -a.x2, -a.x3, -a.x4, -a.x5, -a.x6, -a.x7⟩

/-- Euclidean dot product on doubled `ℤ⁸` vectors (equals `4 ⟨x, y⟩`). -/
def dot8 (a b : Vec8) : ℤ :=
  a.x0 * b.x0 + a.x1 * b.x1 + a.x2 * b.x2 + a.x3 * b.x3 +
  a.x4 * b.x4 + a.x5 * b.x5 + a.x6 * b.x6 + a.x7 * b.x7

/-- Squared Euclidean norm `‖2x‖² = 4 ‖x‖²` on `Vec8`. -/
def normSq8 (a : Vec8) : ℤ := dot8 a a

/-- `D₅ = Spin(10)` squared projection `4 ‖x|_{D₅}‖²` on the first five coordinates. -/
def d5NormSq4 (a : Vec8) : ℤ :=
  a.x0 * a.x0 + a.x1 * a.x1 + a.x2 * a.x2 + a.x3 * a.x3 + a.x4 * a.x4

/-- Sum of all eight doubled coordinates. -/
def sum8 (a : Vec8) : ℤ :=
  a.x0 + a.x1 + a.x2 + a.x3 + a.x4 + a.x5 + a.x6 + a.x7

/-- Exact `E₈` doubled-lattice membership predicate: all coordinates even with `4 ∣ sum`, or all
    coordinates odd with `4 ∣ sum`. -/
def isDoubledE8Vec (a : Vec8) : Bool :=
  let allEven := a.x0 % 2 == 0 && a.x1 % 2 == 0 && a.x2 % 2 == 0 && a.x3 % 2 == 0 &&
                 a.x4 % 2 == 0 && a.x5 % 2 == 0 && a.x6 % 2 == 0 && a.x7 % 2 == 0
  let allOdd  := a.x0 % 2 != 0 && a.x1 % 2 != 0 && a.x2 % 2 != 0 && a.x3 % 2 != 0 &&
                 a.x4 % 2 != 0 && a.x5 % 2 != 0 && a.x6 % 2 != 0 && a.x7 % 2 != 0
  (allEven || allOdd) && sum8 a % 4 == 0

/-- Exact `A₂ = SU(3)_F` Dynkin weight `(w₁, w₂) = (x₆ - x₇, x₇ - x₈)` on doubled coordinates. -/
def a2Weight1 (a : Vec8) : ℤ := (a.x5 - a.x6) / 2

/-- Second `A₂ = SU(3)_F` Dynkin weight `w₂ = x₇ - x₈` on doubled coordinates. -/
def a2Weight2 (a : Vec8) : ℤ := (a.x6 - a.x7) / 2

/-- `U(1)_ψ` charge `Q_ψ = -2(x₆ + x₇ + x₈) = -(2x₆ + 2x₇ + 2x₈)` from `E₆ ⊃ Spin(10) × U(1)_ψ`. -/
def qPsi (a : Vec8) : ℤ := -(a.x5 + a.x6 + a.x7)

/-- `U(1)_X` charge `Q_X = 2(x₁ + x₂ + x₃ - x₄ - x₅)` from `Spin(10) ⊃ SU(5) × U(1)_X`. -/
def qX (a : Vec8) : ℤ := a.x0 + a.x1 + a.x2 - a.x3 - a.x4

/-- Doubled `U(1)_ψ` Cartan generator vector. -/
def qPsiVec : Vec8 := ⟨0, 0, 0, 0, 0, -2, -2, -2⟩

/-- Doubled `U(1)_X` Cartan generator vector. -/
def qXVec : Vec8 := ⟨2, 2, 2, -2, -2, 0, 0, 0⟩

/-- Count of negative coordinates among the five `D₅ = Spin(10)` entries `(x₀..x₄)`. -/
def d5MinusCount (a : Vec8) : ℕ :=
  (if a.x0 < 0 then 1 else 0) + (if a.x1 < 0 then 1 else 0) + (if a.x2 < 0 then 1 else 0) +
  (if a.x3 < 0 then 1 else 0) + (if a.x4 < 0 then 1 else 0)

/-- Standard `D₅ = Spin(10)` simple roots `(e₁ - e₂, e₂ - e₃, e₃ - e₄, e₄ - e₅, e₄ + e₅)` in
    doubled coordinates. -/
def d5SimpleRootDoubled : Fin 5 → Vec8
  | 0 => ⟨2, -2, 0, 0, 0, 0, 0, 0⟩
  | 1 => ⟨0, 2, -2, 0, 0, 0, 0, 0⟩
  | 2 => ⟨0, 0, 2, -2, 0, 0, 0, 0⟩
  | 3 => ⟨0, 0, 0, 2, -2, 0, 0, 0⟩
  | 4 => ⟨0, 0, 0, 2, 2, 0, 0, 0⟩

/-- Exact `D₅ = Spin(10)` Dynkin labels `⟨w, α_i^{D₅}⟩` of a doubled weight `2w : Vec8`. -/
def d5DynkinLabels (w : Vec8) : Fin 5 → ℤ :=
  fun i => dot8 w (d5SimpleRootDoubled i) / 4

/-- Action of a permutation `π ∈ W(A₂) = S₃` on the flavor coordinates `(x₆, x₇, x₈)`. -/
def permA2 (π : Equiv.Perm (Fin 3)) (a : Vec8) : Vec8 :=
  let f : Fin 3 → ℤ := ![a.x5, a.x6, a.x7]
  ⟨a.x0, a.x1, a.x2, a.x3, a.x4, f (π 0), f (π 1), f (π 2)⟩

/-- Build a doubled `D₈` integer root `±2 e_i ± 2 e_j`. -/
def mkD8Root (i j : Fin 8) (si sj : ℤ) : Vec8 :=
  let v : Fin 8 → ℤ := fun k => if k = i then si else if k = j then sj else 0
  ⟨v 0, v 1, v 2, v 3, v 4, v 5, v 6, v 7⟩

/-- Explicit list of all `112` `D₈` integer roots in `E₈` (doubled coordinates). -/
def e8D8Roots : List Vec8 :=
  ((List.finRange 8).flatMap fun i =>
    (List.finRange 8).flatMap fun j =>
      if i.val < j.val then
        [mkD8Root i j 2 2, mkD8Root i j 2 (-2), mkD8Root i j (-2) 2, mkD8Root i j (-2) (-2)]
      else [])

/-- Explicit list of all `128` half-integer spinor roots `(±1)⁸` (even minus count) in `E₈`,
    built as a depth-7 binary product over `[1, -1]` for instant kernel reduction. -/
def e8SpinorRoots : List Vec8 :=
  ([1, -1] : List ℤ).flatMap fun b0 =>
  ([1, -1] : List ℤ).flatMap fun b1 =>
  ([1, -1] : List ℤ).flatMap fun b2 =>
  ([1, -1] : List ℤ).flatMap fun b3 =>
  ([1, -1] : List ℤ).flatMap fun b4 =>
  ([1, -1] : List ℤ).flatMap fun b5 =>
  ([1, -1] : List ℤ).map fun b6 =>
    ⟨b0, b1, b2, b3, b4, b5, b6, b0 * b1 * b2 * b3 * b4 * b5 * b6⟩

/-- Complete list of all `240` roots of `E₈` (`112` `D₈` + `128` spinor). -/
def e8AllRoots : List Vec8 :=
  e8D8Roots ++ e8SpinorRoots

/-- `72` roots of `E₆` orthogonal to `A₂` (`w₁ = w₂ = 0`). -/
def e6Roots : List Vec8 :=
  e8AllRoots.filter fun r => a2Weight1 r == 0 && a2Weight2 r == 0

/-- `6` roots of `A₂ = SU(3)_F`. -/
def a2Roots : List Vec8 :=
  e8AllRoots.filter fun r =>
    r.x0 == 0 && r.x1 == 0 && r.x2 == 0 && r.x3 == 0 && r.x4 == 0 && qPsi r == 0

/-- The three `27_g` generation blocks (`g ∈ {0, 1, 2}`) in `(27, 3) ⊂ E₈`. -/
def rep27Gen (g : Fin 3) : List Vec8 :=
  match g with
  | 0 => e8AllRoots.filter fun r => a2Weight1 r == 1 && a2Weight2 r == 0
  | 1 => e8AllRoots.filter fun r => a2Weight1 r == -1 && a2Weight2 r == 1
  | 2 => e8AllRoots.filter fun r => a2Weight1 r == 0 && a2Weight2 r == -1

/-- The three `27̄_g` conjugate generation blocks (`g ∈ {0, 1, 2}`) in `(27̄, 3̄) ⊂ E₈`. -/
def rep27BarGen (g : Fin 3) : List Vec8 :=
  match g with
  | 0 => e8AllRoots.filter fun r => a2Weight1 r == -1 && a2Weight2 r == 0
  | 1 => e8AllRoots.filter fun r => a2Weight1 r == 1 && a2Weight2 r == -1
  | 2 => e8AllRoots.filter fun r => a2Weight1 r == 0 && a2Weight2 r == 1

/-- Boolean predicate characterizing membership in `rep27Gen 2` (`27_8`). -/
def isRep27Gen2Bool (v : Vec8) : Bool :=
  normSq8 v == 8 && isDoubledE8Vec v && a2Weight1 v == 0 && a2Weight2 v == -1

/-- Exact Freudenthal cubic triples `(α, β, γ) ∈ 27_6 × 27_7 × 27_8` satisfying `α + β + γ = 0`. -/
def freudenthalTriples : List (Vec8 × Vec8 × Vec8) :=
  (rep27Gen 0).flatMap fun a =>
    (rep27Gen 1).flatMap fun b =>
      let c := neg8 (add8 a b)
      if isRep27Gen2Bool c then [(a, b, c)] else []

/-- Concrete 27-element list equal to `rep27Gen 0`, avoiding repeated `240`-root rescans in kernel checks. -/
def rep27Gen0List : List Vec8 := [
  ⟨2, 0, 0, 0, 0, 2, 0, 0⟩,
  ⟨-2, 0, 0, 0, 0, 2, 0, 0⟩,
  ⟨0, 2, 0, 0, 0, 2, 0, 0⟩,
  ⟨0, -2, 0, 0, 0, 2, 0, 0⟩,
  ⟨0, 0, 2, 0, 0, 2, 0, 0⟩,
  ⟨0, 0, -2, 0, 0, 2, 0, 0⟩,
  ⟨0, 0, 0, 2, 0, 2, 0, 0⟩,
  ⟨0, 0, 0, -2, 0, 2, 0, 0⟩,
  ⟨0, 0, 0, 0, 2, 2, 0, 0⟩,
  ⟨0, 0, 0, 0, -2, 2, 0, 0⟩,
  ⟨0, 0, 0, 0, 0, 0, -2, -2⟩,
  ⟨1, 1, 1, 1, 1, 1, -1, -1⟩,
  ⟨1, 1, 1, -1, -1, 1, -1, -1⟩,
  ⟨1, 1, -1, 1, -1, 1, -1, -1⟩,
  ⟨1, 1, -1, -1, 1, 1, -1, -1⟩,
  ⟨1, -1, 1, 1, -1, 1, -1, -1⟩,
  ⟨1, -1, 1, -1, 1, 1, -1, -1⟩,
  ⟨1, -1, -1, 1, 1, 1, -1, -1⟩,
  ⟨1, -1, -1, -1, -1, 1, -1, -1⟩,
  ⟨-1, 1, 1, 1, -1, 1, -1, -1⟩,
  ⟨-1, 1, 1, -1, 1, 1, -1, -1⟩,
  ⟨-1, 1, -1, 1, 1, 1, -1, -1⟩,
  ⟨-1, 1, -1, -1, -1, 1, -1, -1⟩,
  ⟨-1, -1, 1, 1, 1, 1, -1, -1⟩,
  ⟨-1, -1, 1, -1, -1, 1, -1, -1⟩,
  ⟨-1, -1, -1, 1, -1, 1, -1, -1⟩,
  ⟨-1, -1, -1, -1, 1, 1, -1, -1⟩
]

/-- Concrete 27-element list equal to `rep27Gen 1`, avoiding repeated `240`-root rescans in kernel checks. -/
def rep27Gen1List : List Vec8 := [
  ⟨2, 0, 0, 0, 0, 0, 2, 0⟩,
  ⟨-2, 0, 0, 0, 0, 0, 2, 0⟩,
  ⟨0, 2, 0, 0, 0, 0, 2, 0⟩,
  ⟨0, -2, 0, 0, 0, 0, 2, 0⟩,
  ⟨0, 0, 2, 0, 0, 0, 2, 0⟩,
  ⟨0, 0, -2, 0, 0, 0, 2, 0⟩,
  ⟨0, 0, 0, 2, 0, 0, 2, 0⟩,
  ⟨0, 0, 0, -2, 0, 0, 2, 0⟩,
  ⟨0, 0, 0, 0, 2, 0, 2, 0⟩,
  ⟨0, 0, 0, 0, -2, 0, 2, 0⟩,
  ⟨0, 0, 0, 0, 0, -2, 0, -2⟩,
  ⟨1, 1, 1, 1, 1, -1, 1, -1⟩,
  ⟨1, 1, 1, -1, -1, -1, 1, -1⟩,
  ⟨1, 1, -1, 1, -1, -1, 1, -1⟩,
  ⟨1, 1, -1, -1, 1, -1, 1, -1⟩,
  ⟨1, -1, 1, 1, -1, -1, 1, -1⟩,
  ⟨1, -1, 1, -1, 1, -1, 1, -1⟩,
  ⟨1, -1, -1, 1, 1, -1, 1, -1⟩,
  ⟨1, -1, -1, -1, -1, -1, 1, -1⟩,
  ⟨-1, 1, 1, 1, -1, -1, 1, -1⟩,
  ⟨-1, 1, 1, -1, 1, -1, 1, -1⟩,
  ⟨-1, 1, -1, 1, 1, -1, 1, -1⟩,
  ⟨-1, 1, -1, -1, -1, -1, 1, -1⟩,
  ⟨-1, -1, 1, 1, 1, -1, 1, -1⟩,
  ⟨-1, -1, 1, -1, -1, -1, 1, -1⟩,
  ⟨-1, -1, -1, 1, -1, -1, 1, -1⟩,
  ⟨-1, -1, -1, -1, 1, -1, 1, -1⟩
]

/-- Concrete 27-element list equal to `rep27Gen 2`, avoiding repeated `240`-root rescans in kernel checks. -/
def rep27Gen2List : List Vec8 := [
  ⟨2, 0, 0, 0, 0, 0, 0, 2⟩,
  ⟨-2, 0, 0, 0, 0, 0, 0, 2⟩,
  ⟨0, 2, 0, 0, 0, 0, 0, 2⟩,
  ⟨0, -2, 0, 0, 0, 0, 0, 2⟩,
  ⟨0, 0, 2, 0, 0, 0, 0, 2⟩,
  ⟨0, 0, -2, 0, 0, 0, 0, 2⟩,
  ⟨0, 0, 0, 2, 0, 0, 0, 2⟩,
  ⟨0, 0, 0, -2, 0, 0, 0, 2⟩,
  ⟨0, 0, 0, 0, 2, 0, 0, 2⟩,
  ⟨0, 0, 0, 0, -2, 0, 0, 2⟩,
  ⟨0, 0, 0, 0, 0, -2, -2, 0⟩,
  ⟨1, 1, 1, 1, 1, -1, -1, 1⟩,
  ⟨1, 1, 1, -1, -1, -1, -1, 1⟩,
  ⟨1, 1, -1, 1, -1, -1, -1, 1⟩,
  ⟨1, 1, -1, -1, 1, -1, -1, 1⟩,
  ⟨1, -1, 1, 1, -1, -1, -1, 1⟩,
  ⟨1, -1, 1, -1, 1, -1, -1, 1⟩,
  ⟨1, -1, -1, 1, 1, -1, -1, 1⟩,
  ⟨1, -1, -1, -1, -1, -1, -1, 1⟩,
  ⟨-1, 1, 1, 1, -1, -1, -1, 1⟩,
  ⟨-1, 1, 1, -1, 1, -1, -1, 1⟩,
  ⟨-1, 1, -1, 1, 1, -1, -1, 1⟩,
  ⟨-1, 1, -1, -1, -1, -1, -1, 1⟩,
  ⟨-1, -1, 1, 1, 1, -1, -1, 1⟩,
  ⟨-1, -1, 1, -1, -1, -1, -1, 1⟩,
  ⟨-1, -1, -1, 1, -1, -1, -1, 1⟩,
  ⟨-1, -1, -1, -1, 1, -1, -1, 1⟩
]

/-- Standard Bourbaki-aligned `E₈` simple roots in doubled Euclidean coordinates, matching
    `gramE8PlusU` on indices `0..7`. -/
def e8SimpleRootDoubled : Fin 8 → Vec8
  | 0 => ⟨0, 0, 0, 0, 0, 0, 2, 2⟩
  | 1 => ⟨0, 0, 0, 0, 0, 2, -2, 0⟩
  | 2 => ⟨0, 0, 0, 0, 2, -2, 0, 0⟩
  | 3 => ⟨0, 0, 0, 2, -2, 0, 0, 0⟩
  | 4 => ⟨0, 0, 2, -2, 0, 0, 0, 0⟩
  | 5 => ⟨0, 2, -2, 0, 0, 0, 0, 0⟩
  | 6 => ⟨2, -2, 0, 0, 0, 0, 0, 0⟩
  | 7 => ⟨-1, -1, -1, 1, 1, 1, 1, -1⟩

/-- Convert `E₈` simple-root coordinates `c : Fin 8 → ℤ` to a doubled Euclidean `Vec8`. -/
def e8SimpleCoordsToVec8 (c : Fin 8 → ℤ) : Vec8 :=
  let scale (k : ℤ) (v : Vec8) : Vec8 :=
    ⟨k * v.x0, k * v.x1, k * v.x2, k * v.x3, k * v.x4, k * v.x5, k * v.x6, k * v.x7⟩
  (List.finRange 8).foldl (fun acc k => add8 acc (scale (c k) (e8SimpleRootDoubled k))) zero8

/-- Four explicit `E₁₀` level `ℓ_{E₉} = 1` real roots (`γ² = +2`, `Q_ψ = -2`) witnessing
    `(120_H, 3)`, `(10_H, 6̄)`, `(126̄_H, 3)`, and `(126̄_H, 6̄)`. -/
def e10Level1HiggsRoot : Fin 4 → (Fin 10 → ℤ)
  | 0 => ![1, 2, 6, 10, 13, 17, 21, 14, 7, 10]
  | 1 => ![1, 2, 5, 6, 9, 11, 13, 9, 5, 6]
  | 2 => ![1, 3, 8, 13, 17, 23, 27, 18, 9, 13]
  | 3 => ![1, 4, 10, 14, 20, 26, 30, 20, 10, 14]

/-- Corresponding doubled `E₈` weights of the four `E₁₀` level `ℓ_{E₉} = 1` Higgs roots. -/
def e10Level1HiggsWeight : Fin 4 → Vec8
  | 0 => ⟨2, 2, 2, 0, 0, 2, 0, 0⟩
  | 1 => ⟨2, 0, 0, 0, 0, -2, 2, 2⟩
  | 2 => ⟨2, 2, 2, 2, -2, 2, 0, 0⟩
  | 3 => ⟨2, 2, 2, 2, -2, -2, 2, 2⟩

/-- Corresponding `(u, v)` coordinates in `U` of the four `E₁₀` level `ℓ_{E₉} = 1` Higgs roots. -/
def e10Level1HiggsUV : Fin 4 → ℤ × ℤ
  | 0 => (1, -1)
  | 1 => (1, -1)
  | 2 => (2, -1)
  | 3 => (3, -1)

private theorem e8_all_split (p : Vec8 → Bool)
    (hD8 : e8D8Roots.all p = true)
    (hSpLo : (e8SpinorRoots.take 64).all p = true)
    (hSpHi : (e8SpinorRoots.drop 64).all p = true) :
    e8AllRoots.all p = true := by
  unfold e8AllRoots
  rw [List.all_append, hD8, Bool.true_and]
  rw [← List.take_append_drop 64 e8SpinorRoots, List.all_append, hSpLo, hSpHi]
  rfl

private theorem e8_roots_240_nodup_and_norm :
    e8D8Roots.length = 112 ∧
    e8SpinorRoots.length = 128 ∧
    e8AllRoots.length = 240 ∧
    e8AllRoots.Nodup ∧
    (∀ r ∈ e8AllRoots, normSq8 r = 8 ∧ isDoubledE8Vec r = true) := by
  have hd8_len : e8D8Roots.length = 112 := by decide
  have hsp_len : e8SpinorRoots.length = 128 := by simp [e8SpinorRoots]
  have hall_len : e8AllRoots.length = 240 := by
    simp [e8AllRoots, hd8_len, hsp_len]
  have hcoord_mkD8 : ∀ (i j k : Fin 8) (si sj : ℤ),
      (match k.val with
       | 0 => (mkD8Root i j si sj).x0 | 1 => (mkD8Root i j si sj).x1
       | 2 => (mkD8Root i j si sj).x2 | 3 => (mkD8Root i j si sj).x3
       | 4 => (mkD8Root i j si sj).x4 | 5 => (mkD8Root i j si sj).x5
       | 6 => (mkD8Root i j si sj).x6 | _ => (mkD8Root i j si sj).x7) =
      if k = i then si else if k = j then sj else 0 := by
    intro i j k si sj
    fin_cases k <;> rfl
  have hd8_inj : ∀ (i1 j1 i2 j2 : Fin 8) (s1 t1 s2 t2 : ℤ),
      i1.val < j1.val → i2.val < j2.val → s1 ≠ 0 → t1 ≠ 0 → s2 ≠ 0 → t2 ≠ 0 →
      mkD8Root i1 j1 s1 t1 = mkD8Root i2 j2 s2 t2 →
      i1 = i2 ∧ j1 = j2 ∧ s1 = s2 ∧ t1 = t2 := by
    intro i1 j1 i2 j2 s1 t1 s2 t2 h1 h2 hs1 ht1 hs2 ht2 heq
    have hc : ∀ k : Fin 8,
        (if k = i1 then s1 else if k = j1 then t1 else 0) =
        (if k = i2 then s2 else if k = j2 then t2 else 0) := by
      intro k
      rw [← hcoord_mkD8 i1 j1 k s1 t1, ← hcoord_mkD8 i2 j2 k s2 t2, heq]
    have hne1 : i1 ≠ j1 := fun h => by omega
    have hne2 : i2 ≠ j2 := fun h => by omega
    have hi1_mem : i1 = i2 ∨ i1 = j2 := by
      have h := hc i1; simp only [↓reduceIte] at h
      by_contra hnot; push Not at hnot; simp [hnot.1, hnot.2] at h; exact hs1 h
    have hj1_mem : j1 = i2 ∨ j1 = j2 := by
      have h := hc j1; simp only [hne1.symm, ↓reduceIte] at h
      by_contra hnot; push Not at hnot; simp [hnot.1, hnot.2] at h; exact ht1 h
    have hi_eq : i1 = i2 := by
      rcases hi1_mem with rfl | rfl
      · rfl
      · rcases hj1_mem with rfl | rfl
        · omega
        · exact absurd rfl hne1
    have hj_eq : j1 = j2 := by
      subst hi_eq
      rcases hj1_mem with h | rfl
      · exact absurd h.symm hne1
      · rfl
    subst hi_eq; subst hj_eq
    have hs : s1 = s2 := by have h := hc i1; simpa using h
    have ht : t1 = t2 := by have h := hc j1; simpa [hne1.symm] using h
    exact ⟨rfl, rfl, hs, ht⟩
  have hd8_nodup : e8D8Roots.Nodup := by
    unfold e8D8Roots
    rw [List.nodup_flatMap]
    refine ⟨?_, ?_⟩
    · intro i _
      rw [List.nodup_flatMap]
      refine ⟨?_, ?_⟩
      · intro j _
        split_ifs with hlt
        · refine List.nodup_cons.mpr ⟨?_, List.nodup_cons.mpr ⟨?_, List.nodup_cons.mpr ⟨?_, List.nodup_singleton _⟩⟩⟩
          · simp only [List.mem_cons, List.not_mem_nil, or_false, not_or]
            refine ⟨?_, ?_, ?_⟩ <;> intro h <;>
              (have := hd8_inj i j i j _ _ _ _ hlt hlt (by norm_num) (by norm_num) (by norm_num) (by norm_num) h; omega)
          · simp only [List.mem_cons, List.not_mem_nil, or_false, not_or]
            refine ⟨?_, ?_⟩ <;> intro h <;>
              (have := hd8_inj i j i j _ _ _ _ hlt hlt (by norm_num) (by norm_num) (by norm_num) (by norm_num) h; omega)
          · simp only [List.mem_singleton]
            intro h
            have := hd8_inj i j i j _ _ _ _ hlt hlt (by norm_num) (by norm_num) (by norm_num) (by norm_num) h
            omega
        · exact List.nodup_nil
      · exact (List.nodup_finRange 8).imp fun {j1 j2} hne => by
          intro x hx1 hx2
          dsimp only at hx1 hx2
          split_ifs at hx1 hx2 with hlt1 hlt2
          · simp only [List.mem_cons, List.not_mem_nil, or_false] at hx1 hx2
            rcases hx1 with rfl | rfl | rfl | rfl <;> rcases hx2 with h | h | h | h <;>
              (have := hd8_inj i j1 i j2 _ _ _ _ hlt1 hlt2 (by norm_num) (by norm_num) (by norm_num) (by norm_num) h; exact hne this.2.1)
          · simp at hx2
          · simp at hx1
          · simp at hx1
    · exact (List.nodup_finRange 8).imp fun {i1 i2} hne => by
        intro x hx1 hx2
        rw [List.mem_flatMap] at hx1 hx2
        rcases hx1 with ⟨j1, _, hx1⟩
        rcases hx2 with ⟨j2, _, hx2⟩
        split_ifs at hx1 hx2 with hlt1 hlt2
        · simp only [List.mem_cons, List.not_mem_nil, or_false] at hx1 hx2
          rcases hx1 with rfl | rfl | rfl | rfl <;> rcases hx2 with h | h | h | h <;>
            (have := hd8_inj i1 j1 i2 j2 _ _ _ _ hlt1 hlt2 (by norm_num) (by norm_num) (by norm_num) (by norm_num) h; exact hne this.1)
        · simp at hx2
        · simp at hx1
        · simp at hx1
  have hsp_nodup : e8SpinorRoots.Nodup := by
    have hpair : ∀ (proj : Vec8 → ℤ) (f : ℤ → List Vec8),
        (∀ b : ℤ, (f b).Nodup) →
        (∀ (b : ℤ), ∀ x ∈ f b, proj x = b) →
        (([1, -1] : List ℤ).flatMap f).Nodup := by
      intro proj f hnd hproj
      simp only [List.flatMap_cons, List.flatMap_nil, List.append_nil]
      refine List.nodup_append.mpr ⟨hnd 1, hnd (-1), fun x hx y hy heq => ?_⟩
      have h1 := hproj 1 x hx
      have hm1 := hproj (-1) y hy
      rw [heq] at h1
      omega
    have hmem_f : ∀ (proj : Vec8 → ℤ) (c : ℤ) (g : ℤ → List Vec8),
        (∀ b, ∀ x ∈ g b, proj x = c) → ∀ x ∈ ([1, -1] : List ℤ).flatMap g, proj x = c := by
      intro proj c g hg x hx
      rw [List.mem_flatMap] at hx
      rcases hx with ⟨b, _, hxb⟩
      exact hg b x hxb
    have hleaf_nd : ∀ b0 b1 b2 b3 b4 b5 : ℤ,
        (([1, -1] : List ℤ).map fun b6 =>
          (⟨b0, b1, b2, b3, b4, b5, b6, b0 * b1 * b2 * b3 * b4 * b5 * b6⟩ : Vec8)).Nodup := by
      intro b0 b1 b2 b3 b4 b5
      exact (by decide : ([1, -1] : List ℤ).Nodup).map fun a b hab => congrArg Vec8.x6 hab
    have hleaf_p : ∀ (proj : Vec8 → ℤ) (c : ℤ) (b0 b1 b2 b3 b4 b5 : ℤ),
        (∀ b6 : ℤ, proj ⟨b0, b1, b2, b3, b4, b5, b6, b0 * b1 * b2 * b3 * b4 * b5 * b6⟩ = c) →
        ∀ x ∈ (([1, -1] : List ℤ).map fun b6 =>
          (⟨b0, b1, b2, b3, b4, b5, b6, b0 * b1 * b2 * b3 * b4 * b5 * b6⟩ : Vec8)), proj x = c := by
      intro proj c b0 b1 b2 b3 b4 b5 hp x hx
      rw [List.mem_map] at hx
      rcases hx with ⟨b6, _, rfl⟩
      exact hp b6
    unfold e8SpinorRoots
    refine hpair Vec8.x0 _ (fun b0 =>
      hpair Vec8.x1 _ (fun b1 =>
        hpair Vec8.x2 _ (fun b2 =>
          hpair Vec8.x3 _ (fun b3 =>
            hpair Vec8.x4 _ (fun b4 =>
              hpair Vec8.x5 _ (fun b5 => hleaf_nd b0 b1 b2 b3 b4 b5)
                (fun b5 => hleaf_p Vec8.x5 b5 b0 b1 b2 b3 b4 b5 fun _ => rfl))
              (fun b4 => hmem_f Vec8.x4 b4 _ fun b5 => hleaf_p Vec8.x4 b4 b0 b1 b2 b3 b4 b5 fun _ => rfl))
            (fun b3 => hmem_f Vec8.x3 b3 _ fun b4 => hmem_f Vec8.x3 b3 _ fun b5 =>
              hleaf_p Vec8.x3 b3 b0 b1 b2 b3 b4 b5 fun _ => rfl))
          (fun b2 => hmem_f Vec8.x2 b2 _ fun b3 => hmem_f Vec8.x2 b2 _ fun b4 =>
            hmem_f Vec8.x2 b2 _ fun b5 => hleaf_p Vec8.x2 b2 b0 b1 b2 b3 b4 b5 fun _ => rfl))
        (fun b1 => hmem_f Vec8.x1 b1 _ fun b2 => hmem_f Vec8.x1 b1 _ fun b3 =>
          hmem_f Vec8.x1 b1 _ fun b4 => hmem_f Vec8.x1 b1 _ fun b5 =>
            hleaf_p Vec8.x1 b1 b0 b1 b2 b3 b4 b5 fun _ => rfl))
      (fun b0 => hmem_f Vec8.x0 b0 _ fun b1 => hmem_f Vec8.x0 b0 _ fun b2 =>
        hmem_f Vec8.x0 b0 _ fun b3 => hmem_f Vec8.x0 b0 _ fun b4 =>
          hmem_f Vec8.x0 b0 _ fun b5 => hleaf_p Vec8.x0 b0 b0 b1 b2 b3 b4 b5 fun _ => rfl)
  have hdisj : ∀ r ∈ e8D8Roots, r ∉ e8SpinorRoots := by
    have hd8_even : e8D8Roots.all (fun r => r.x0 % 2 == 0) = true := by decide
    have hsp_odd : e8SpinorRoots.all (fun r => r.x0 % 2 != 0) = true := by
      rw [← List.take_append_drop 64 e8SpinorRoots, List.all_append]
      have h1 : (e8SpinorRoots.take 64).all (fun r => r.x0 % 2 != 0) = true := by decide
      have h2 : (e8SpinorRoots.drop 64).all (fun r => r.x0 % 2 != 0) = true := by decide
      rw [h1, h2]; rfl
    intro r hrD hrS
    have h1 : (r.x0 % 2 == 0) = true := List.all_eq_true.mp hd8_even r hrD
    have h2 : (r.x0 % 2 != 0) = true := List.all_eq_true.mp hsp_odd r hrS
    simp at h1 h2
    omega
  have hall_nodup : e8AllRoots.Nodup :=
    List.nodup_append.mpr ⟨hd8_nodup, hsp_nodup, fun a ha b hb heq => hdisj a ha (heq ▸ hb)⟩
  have hnorm_all : e8AllRoots.all (fun r => normSq8 r == 8 && isDoubledE8Vec r) = true :=
    e8_all_split _ (by decide) (by decide) (by decide)
  refine ⟨hd8_len, hsp_len, hall_len, hall_nodup, ?_⟩
  intro r hr
  have h := List.all_eq_true.mp hnorm_all r hr
  simp only [Bool.and_eq_true, beq_iff_eq] at h
  exact h

private theorem rep27Gen0_eq : rep27Gen 0 = rep27Gen0List := by decide

private theorem rep27Gen1_eq : rep27Gen 1 = rep27Gen1List := by decide

private theorem rep27Gen2_eq : rep27Gen 2 = rep27Gen2List := by decide

private theorem rep27Gen_eq :
    ∀ g : Fin 3, rep27Gen g = match g with | 0 => rep27Gen0List | 1 => rep27Gen1List | 2 => rep27Gen2List
  | ⟨0, _⟩ => rep27Gen0_eq
  | ⟨1, _⟩ => rep27Gen1_eq
  | ⟨2, _⟩ => rep27Gen2_eq

private theorem e8_e6_a2_partition_and_charges :
    (e6Roots.length = 72 ∧
     (e6Roots.filter fun r => qPsi r == 0).length = 40 ∧
     (e6Roots.filter fun r => qPsi r == 3).length = 16 ∧
     (e6Roots.filter fun r => qPsi r == -3).length = 16 ∧
     (∀ r ∈ e6Roots, qPsi r = 3 → d5MinusCount r % 2 = 1) ∧
     (∀ r ∈ e6Roots, qPsi r = -3 → d5MinusCount r % 2 = 0) ∧
     (∀ r ∈ rep27Gen 0, qPsi r = 1 → d5MinusCount r % 2 = 0) ∧
     a2Roots.length = 6 ∧
     (∀ g : Fin 3, (rep27Gen g).length = 27) ∧
     (∀ g : Fin 3, (rep27BarGen g).length = 27) ∧
     (∀ r ∈ e8AllRoots,
       r ∈ e6Roots ∨ r ∈ a2Roots ∨
       r ∈ rep27Gen 0 ∨ r ∈ rep27Gen 1 ∨ r ∈ rep27Gen 2 ∨
       r ∈ rep27BarGen 0 ∨ r ∈ rep27BarGen 1 ∨ r ∈ rep27BarGen 2)) ∧
    ((∀ g : Fin 3,
       ((rep27Gen g).filter fun r => qPsi r == 1).length = 16 ∧
       ((rep27Gen g).filter fun r => qPsi r == -2).length = 10 ∧
       ((rep27Gen g).filter fun r => qPsi r == 4).length = 1 ∧
       ((rep27Gen g).map qPsi).sum = 0 ∧
       ((rep27Gen g).map fun r => qPsi r ^ 3).sum = 0 ∧
       let s16 := (rep27Gen g).filter fun r => qPsi r == 1
       let s10 := (rep27Gen g).filter fun r => qPsi r == -2
       (s16.filter fun r => qX r == 1).length = 10 ∧
       (s16.filter fun r => qX r == -3).length = 5 ∧
       (s16.filter fun r => qX r == 5).length = 1 ∧
       (s10.filter fun r => qX r == -2).length = 5 ∧
       (s10.filter fun r => qX r == 2).length = 5 ∧
       (s16.map qX).sum = 0 ∧
       (s16.map fun r => qX r ^ 3).sum = 0 ∧
       (s16.map fun r => (r.x3 - r.x4) ^ 2 * qX r).sum = 0 ∧
       (s16.map fun r => (2 * (r.x0 + r.x1 + r.x2) + 3 * (r.x3 + r.x4)) ^ 2 * qX r).sum = 0) ∧
     dot8 qPsiVec qXVec = 0 ∧
     (∀ (π : Equiv.Perm (Fin 3)) (v : Vec8), qX (permA2 π v) = qX v) ∧
     (∀ (π : Equiv.Perm (Fin 3)) (r : Vec8), r ∈ e8AllRoots →
       normSq8 (permA2 π r) = 8 ∧ isDoubledE8Vec (permA2 π r) = true)) := by
  have he6 : e6Roots.length = 72 := by decide
  have he6_0 : (e6Roots.filter fun r => qPsi r == 0).length = 40 := by decide
  have he6_p : (e6Roots.filter fun r => qPsi r == 3).length = 16 := by decide
  have he6_m : (e6Roots.filter fun r => qPsi r == -3).length = 16 := by decide
  have he6_par_p : ∀ r ∈ e6Roots, qPsi r = 3 → d5MinusCount r % 2 = 1 := by
    have hall : e6Roots.all (fun r => !(qPsi r == 3) || d5MinusCount r % 2 == 1) = true := by decide
    intro r hr hq
    have h := List.all_eq_true.mp hall r hr
    simp [hq] at h
    exact h
  have he6_par_m : ∀ r ∈ e6Roots, qPsi r = -3 → d5MinusCount r % 2 = 0 := by
    have hall : e6Roots.all (fun r => !(qPsi r == -3) || d5MinusCount r % 2 == 0) = true := by decide
    intro r hr hq
    have h := List.all_eq_true.mp hall r hr
    simp [hq] at h
    exact h
  have h27_par16 : ∀ r ∈ rep27Gen 0, qPsi r = 1 → d5MinusCount r % 2 = 0 := by
    have hall : (rep27Gen 0).all (fun r => !(qPsi r == 1) || d5MinusCount r % 2 == 0) = true := by
      rw [rep27Gen0_eq]; decide
    intro r hr hq
    have h := List.all_eq_true.mp hall r hr
    simp [hq] at h
    exact h
  have ha2 : a2Roots.length = 6 := by decide
  have h27 : ∀ g : Fin 3, (rep27Gen g).length = 27 := by
    intro g
    rw [rep27Gen_eq g]
    fin_cases g <;> decide
  have h27b : ∀ g : Fin 3, (rep27BarGen g).length = 27 := by
    intro g; fin_cases g <;> decide
  have hcov_bool : e8AllRoots.all (fun r =>
      (a2Weight1 r == 0 && a2Weight2 r == 0) ||
      (r.x0 == 0 && r.x1 == 0 && r.x2 == 0 && r.x3 == 0 && r.x4 == 0 && qPsi r == 0) ||
      (a2Weight1 r == 1 && a2Weight2 r == 0) ||
      (a2Weight1 r == -1 && a2Weight2 r == 1) ||
      (a2Weight1 r == 0 && a2Weight2 r == -1) ||
      (a2Weight1 r == -1 && a2Weight2 r == 0) ||
      (a2Weight1 r == 1 && a2Weight2 r == -1) ||
      (a2Weight1 r == 0 && a2Weight2 r == 1)) = true :=
    e8_all_split _ (by decide) (by decide) (by decide)
  have hcov : ∀ r ∈ e8AllRoots,
      r ∈ e6Roots ∨ r ∈ a2Roots ∨
      r ∈ rep27Gen 0 ∨ r ∈ rep27Gen 1 ∨ r ∈ rep27Gen 2 ∨
      r ∈ rep27BarGen 0 ∨ r ∈ rep27BarGen 1 ∨ r ∈ rep27BarGen 2 := by
    intro r hr
    have h := List.all_eq_true.mp hcov_bool r hr
    simp only [Bool.or_eq_true] at h
    rcases h with (((((((h1 | h2) | h3) | h4) | h5) | h6) | h7) | h8)
    · exact Or.inl (List.mem_filter.mpr ⟨hr, h1⟩)
    · exact Or.inr (Or.inl (List.mem_filter.mpr ⟨hr, h2⟩))
    · exact Or.inr (Or.inr (Or.inl (List.mem_filter.mpr ⟨hr, h3⟩)))
    · exact Or.inr (Or.inr (Or.inr (Or.inl (List.mem_filter.mpr ⟨hr, h4⟩))))
    · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inl (List.mem_filter.mpr ⟨hr, h5⟩)))))
    · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inl (List.mem_filter.mpr ⟨hr, h6⟩))))))
    · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inl (List.mem_filter.mpr ⟨hr, h7⟩)))))))
    · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (List.mem_filter.mpr ⟨hr, h8⟩)))))))
  have h27q : ∀ g : Fin 3,
      ((rep27Gen g).filter fun r => qPsi r == 1).length = 16 ∧
      ((rep27Gen g).filter fun r => qPsi r == -2).length = 10 ∧
      ((rep27Gen g).filter fun r => qPsi r == 4).length = 1 ∧
      ((rep27Gen g).map qPsi).sum = 0 ∧
      ((rep27Gen g).map fun r => qPsi r ^ 3).sum = 0 ∧
      let s16 := (rep27Gen g).filter fun r => qPsi r == 1
      let s10 := (rep27Gen g).filter fun r => qPsi r == -2
      (s16.filter fun r => qX r == 1).length = 10 ∧
      (s16.filter fun r => qX r == -3).length = 5 ∧
      (s16.filter fun r => qX r == 5).length = 1 ∧
      (s10.filter fun r => qX r == -2).length = 5 ∧
      (s10.filter fun r => qX r == 2).length = 5 ∧
      (s16.map qX).sum = 0 ∧
      (s16.map fun r => qX r ^ 3).sum = 0 ∧
      (s16.map fun r => (r.x3 - r.x4) ^ 2 * qX r).sum = 0 ∧
      (s16.map fun r => (2 * (r.x0 + r.x1 + r.x2) + 3 * (r.x3 + r.x4)) ^ 2 * qX r).sum = 0 := by
    intro g
    rw [rep27Gen_eq g]
    fin_cases g <;> refine ⟨by decide, by decide, by decide, by decide, by decide,
      by decide, by decide, by decide, by decide, by decide,
      by decide, by decide, by decide, by decide⟩
  have horth_q : dot8 qPsiVec qXVec = 0 := by decide
  have hqx_inv : ∀ (π : Equiv.Perm (Fin 3)) (v : Vec8), qX (permA2 π v) = qX v := fun _ _ => rfl
  have hperm_e8 : ∀ (π : Equiv.Perm (Fin 3)) (r : Vec8), r ∈ e8AllRoots →
      normSq8 (permA2 π r) = 8 ∧ isDoubledE8Vec (permA2 π r) = true := by
    intro π r hr
    have hnorm := e8_roots_240_nodup_and_norm.2.2.2.2 r hr
    let f : Fin 3 → ℤ := ![r.x5, r.x6, r.x7]
    have hsum_sq : f (π 0) * f (π 0) + f (π 1) * f (π 1) + f (π 2) * f (π 2) =
        r.x5 * r.x5 + r.x6 * r.x6 + r.x7 * r.x7 := by
      have h := Equiv.sum_comp π (fun i => f i * f i)
      simpa [Fin.sum_univ_three, f] using h
    have hsum3 : f (π 0) + f (π 1) + f (π 2) = r.x5 + r.x6 + r.x7 := by
      have h := Equiv.sum_comp π f
      simpa [Fin.sum_univ_three, f] using h
    have h1 : normSq8 (permA2 π r) = normSq8 r := by
      change r.x0 * r.x0 + r.x1 * r.x1 + r.x2 * r.x2 + r.x3 * r.x3 + r.x4 * r.x4 +
          f (π 0) * f (π 0) + f (π 1) * f (π 1) + f (π 2) * f (π 2) =
          r.x0 * r.x0 + r.x1 * r.x1 + r.x2 * r.x2 + r.x3 * r.x3 + r.x4 * r.x4 +
          r.x5 * r.x5 + r.x6 * r.x6 + r.x7 * r.x7
      linarith
    have h2 : sum8 (permA2 π r) = sum8 r := by
      change r.x0 + r.x1 + r.x2 + r.x3 + r.x4 + f (π 0) + f (π 1) + f (π 2) =
          r.x0 + r.x1 + r.x2 + r.x3 + r.x4 + r.x5 + r.x6 + r.x7
      linarith
    refine ⟨h1.trans hnorm.1, ?_⟩
    have h3 := hnorm.2
    simp only [isDoubledE8Vec, h2, Bool.and_eq_true, Bool.or_eq_true, beq_iff_eq, bne_iff_ne] at h3 ⊢
    refine ⟨?_, h3.2⟩
    simp only [permA2]
    rcases h3.1 with hev | hodd
    · left
      have hf : ∀ i : Fin 3, f i % 2 = 0 := fun i => by fin_cases i <;> simp [f, hev]
      exact ⟨⟨⟨⟨⟨⟨⟨hev.1.1.1.1.1.1.1, hev.1.1.1.1.1.1.2⟩, hev.1.1.1.1.1.2⟩, hev.1.1.1.1.2⟩,
        hev.1.1.1.2⟩, hf (π 0)⟩, hf (π 1)⟩, hf (π 2)⟩
    · right
      have hf : ∀ i : Fin 3, f i % 2 ≠ 0 := fun i => by fin_cases i <;> simp [f, hodd]
      exact ⟨⟨⟨⟨⟨⟨⟨hodd.1.1.1.1.1.1.1, hodd.1.1.1.1.1.1.2⟩, hodd.1.1.1.1.1.2⟩, hodd.1.1.1.1.2⟩,
        hodd.1.1.1.2⟩, hf (π 0)⟩, hf (π 1)⟩, hf (π 2)⟩
  exact ⟨⟨he6, he6_0, he6_p, he6_m, he6_par_p, he6_par_m, h27_par16, ha2, h27, h27b, hcov⟩,
    ⟨h27q, horth_q, hqx_inv, hperm_e8⟩⟩

private theorem mem_e8AllRoots_iff (v : Vec8) :
    v ∈ e8AllRoots ↔ normSq8 v = 8 ∧ isDoubledE8Vec v = true := by
  constructor
  · exact e8_roots_240_nodup_and_norm.2.2.2.2 v
  · rintro ⟨hsq, his⟩
    change v.x0 * v.x0 + v.x1 * v.x1 + v.x2 * v.x2 + v.x3 * v.x3 +
           v.x4 * v.x4 + v.x5 * v.x5 + v.x6 * v.x6 + v.x7 * v.x7 = 8 at hsq
    simp only [isDoubledE8Vec, Bool.and_eq_true, Bool.or_eq_true, beq_iff_eq, bne_iff_ne] at his
    rcases his with ⟨hpar, hsum4⟩
    rcases hpar with heven | hodd
    · have hmemD8 : ∀ (a0 a1 a2 a3 a4 a5 a6 a7 : ℤ),
          a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3 +
          a4 * a4 + a5 * a5 + a6 * a6 + a7 * a7 = 2 →
          (⟨2 * a0, 2 * a1, 2 * a2, 2 * a3, 2 * a4, 2 * a5, 2 * a6, 2 * a7⟩ : Vec8) ∈ e8D8Roots := by
        intro a0 a1 a2 a3 a4 a5 a6 a7 ha
        have hb : ∀ x : ℤ, x * x ≤ 2 → x = -1 ∨ x = 0 ∨ x = 1 := by
          intro x hx
          have hlo : -1 ≤ x := by nlinarith
          have hhi : x ≤ 1 := by nlinarith
          omega
        have hs0 : 0 ≤ a0 * a0 := mul_self_nonneg a0
        have hs1 : 0 ≤ a1 * a1 := mul_self_nonneg a1
        have hs2 : 0 ≤ a2 * a2 := mul_self_nonneg a2
        have hs3 : 0 ≤ a3 * a3 := mul_self_nonneg a3
        have hs4 : 0 ≤ a4 * a4 := mul_self_nonneg a4
        have hs5 : 0 ≤ a5 * a5 := mul_self_nonneg a5
        have hs6 : 0 ≤ a6 * a6 := mul_self_nonneg a6
        have hs7 : 0 ≤ a7 * a7 := mul_self_nonneg a7
        have h0 : a0 = -1 ∨ a0 = 0 ∨ a0 = 1 := hb a0 (by linarith)
        have h1 : a1 = -1 ∨ a1 = 0 ∨ a1 = 1 := hb a1 (by linarith)
        have h2 : a2 = -1 ∨ a2 = 0 ∨ a2 = 1 := hb a2 (by linarith)
        have h3 : a3 = -1 ∨ a3 = 0 ∨ a3 = 1 := hb a3 (by linarith)
        have h4 : a4 = -1 ∨ a4 = 0 ∨ a4 = 1 := hb a4 (by linarith)
        have h5 : a5 = -1 ∨ a5 = 0 ∨ a5 = 1 := hb a5 (by linarith)
        have h6 : a6 = -1 ∨ a6 = 0 ∨ a6 = 1 := hb a6 (by linarith)
        have h7 : a7 = -1 ∨ a7 = 0 ∨ a7 = 1 := hb a7 (by linarith)
        let f : Fin 8 → ℤ := ![a0, a1, a2, a3, a4, a5, a6, a7]
        have hsqf : ∑ k : Fin 8, f k * f k = 2 := by
          simpa [f, Fin.sum_univ_eight] using ha
        have hf_vals : ∀ k : Fin 8, f k = 0 ∨ f k = 1 ∨ f k = -1 := by
          intro k
          fin_cases k
          · rcases h0 with h | h | h <;> simp [f, h]
          · rcases h1 with h | h | h <;> simp [f, h]
          · rcases h2 with h | h | h <;> simp [f, h]
          · rcases h3 with h | h | h <;> simp [f, h]
          · rcases h4 with h | h | h <;> simp [f, h]
          · rcases h5 with h | h | h <;> simp [f, h]
          · rcases h6 with h | h | h <;> simp [f, h]
          · rcases h7 with h | h | h <;> simp [f, h]
        clear h0 h1 h2 h3 h4 h5 h6 h7 hs0 hs1 hs2 hs3 hs4 hs5 hs6 hs7
        have hcard : (Finset.univ.filter fun k : Fin 8 => f k ≠ 0).card = 2 := by
          have hsum_card : ∑ k : Fin 8, f k * f k =
              ((Finset.univ.filter fun k : Fin 8 => f k ≠ 0).card : ℤ) := by
            rw [Finset.card_filter, Nat.cast_sum]
            refine Finset.sum_congr rfl fun k _ => ?_
            rcases hf_vals k with hk | hk | hk <;> simp [hk]
          omega
        rcases Finset.card_eq_two.mp hcard with ⟨i, j, hij, hset⟩
        have hmem_ij : ∀ k : Fin 8, f k ≠ 0 ↔ k = i ∨ k = j := by
          intro k
          have := Finset.ext_iff.mp hset k
          simpa using this
        wlog hlt : i.val < j.val generalizing i j
        · exact this j i hij.symm (by rw [Finset.pair_comm]; exact hset)
            (fun k => by rw [hmem_ij k]; exact or_comm) (by omega)
        have hveq : (⟨2 * a0, 2 * a1, 2 * a2, 2 * a3, 2 * a4, 2 * a5, 2 * a6, 2 * a7⟩ : Vec8) =
            mkD8Root i j (2 * f i) (2 * f j) := by
          have hcoord : ∀ k : Fin 8,
              2 * f k = if k = i then 2 * f i else if k = j then 2 * f j else 0 := by
            intro k
            by_cases hki : k = i
            · simp [hki]
            · by_cases hkj : k = j
              · have hji : j ≠ i := hij.symm
                simp [hkj, hji]
              · have hk0 : f k = 0 := by
                  by_contra hne
                  rcases (hmem_ij k).mp hne with rfl | rfl <;> contradiction
                simp [hki, hkj, hk0]
          have c0 := hcoord 0; have c1 := hcoord 1; have c2 := hcoord 2; have c3 := hcoord 3
          have c4 := hcoord 4; have c5 := hcoord 5; have c6 := hcoord 6; have c7 := hcoord 7
          simp only [f, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val] at c0 c1 c2 c3 c4 c5 c6 c7
          unfold mkD8Root
          simp only [c0, c1, c2, c3, c4, c5, c6, c7]
          rfl
        rw [hveq]
        have hfi : 2 * f i = 2 ∨ 2 * f i = -2 := by
          have hne : f i ≠ 0 := (hmem_ij i).mpr (Or.inl rfl)
          rcases hf_vals i with h0' | h1' | hm1'
          · exact absurd h0' hne
          · left; omega
          · right; omega
        have hfj : 2 * f j = 2 ∨ 2 * f j = -2 := by
          have hne : f j ≠ 0 := (hmem_ij j).mpr (Or.inr rfl)
          rcases hf_vals j with h0' | h1' | hm1'
          · exact absurd h0' hne
          · left; omega
          · right; omega
        unfold e8D8Roots
        rw [List.mem_flatMap]
        refine ⟨i, List.mem_finRange i, ?_⟩
        rw [List.mem_flatMap]
        refine ⟨j, List.mem_finRange j, ?_⟩
        simp only [hlt, ↓reduceIte]
        rcases hfi with hfi' | hfi' <;> rcases hfj with hfj' | hfj' <;> simp [hfi', hfj']
      have hdiv2 : ∀ x : ℤ, x % 2 = 0 → 2 * (x / 2) = x := fun x hx => by omega
      have e0 := hdiv2 v.x0 heven.1.1.1.1.1.1.1
      have e1 := hdiv2 v.x1 heven.1.1.1.1.1.1.2
      have e2 := hdiv2 v.x2 heven.1.1.1.1.1.2
      have e3 := hdiv2 v.x3 heven.1.1.1.1.2
      have e4 := hdiv2 v.x4 heven.1.1.1.2
      have e5 := hdiv2 v.x5 heven.1.1.2
      have e6 := hdiv2 v.x6 heven.1.2
      have e7 := hdiv2 v.x7 heven.2
      have hveq : v = ⟨2 * (v.x0 / 2), 2 * (v.x1 / 2), 2 * (v.x2 / 2), 2 * (v.x3 / 2),
          2 * (v.x4 / 2), 2 * (v.x5 / 2), 2 * (v.x6 / 2), 2 * (v.x7 / 2)⟩ := by
        cases v
        simp only [Vec8.mk.injEq]
        exact ⟨e0.symm, e1.symm, e2.symm, e3.symm, e4.symm, e5.symm, e6.symm, e7.symm⟩
      have ha : (v.x0 / 2) * (v.x0 / 2) + (v.x1 / 2) * (v.x1 / 2) +
          (v.x2 / 2) * (v.x2 / 2) + (v.x3 / 2) * (v.x3 / 2) +
          (v.x4 / 2) * (v.x4 / 2) + (v.x5 / 2) * (v.x5 / 2) +
          (v.x6 / 2) * (v.x6 / 2) + (v.x7 / 2) * (v.x7 / 2) = 2 := by
        have h4 : 4 * ((v.x0 / 2) * (v.x0 / 2) + (v.x1 / 2) * (v.x1 / 2) +
            (v.x2 / 2) * (v.x2 / 2) + (v.x3 / 2) * (v.x3 / 2) +
            (v.x4 / 2) * (v.x4 / 2) + (v.x5 / 2) * (v.x5 / 2) +
            (v.x6 / 2) * (v.x6 / 2) + (v.x7 / 2) * (v.x7 / 2)) =
            (2 * (v.x0 / 2)) * (2 * (v.x0 / 2)) + (2 * (v.x1 / 2)) * (2 * (v.x1 / 2)) +
            (2 * (v.x2 / 2)) * (2 * (v.x2 / 2)) + (2 * (v.x3 / 2)) * (2 * (v.x3 / 2)) +
            (2 * (v.x4 / 2)) * (2 * (v.x4 / 2)) + (2 * (v.x5 / 2)) * (2 * (v.x5 / 2)) +
            (2 * (v.x6 / 2)) * (2 * (v.x6 / 2)) + (2 * (v.x7 / 2)) * (2 * (v.x7 / 2)) := by ring
        rw [e0, e1, e2, e3, e4, e5, e6, e7] at h4
        linarith
      rw [hveq]
      exact List.mem_append_left _ (hmemD8 _ _ _ _ _ _ _ _ ha)
    · have hodd_sq : ∀ x : ℤ, x % 2 ≠ 0 → 1 ≤ x * x := by
        intro x hx
        have h : 1 ≤ x ∨ x ≤ -1 := by omega
        rcases h with h | h <;> nlinarith
      have hodd_one : ∀ x : ℤ, x % 2 ≠ 0 → x * x ≤ 1 → x = 1 ∨ x = -1 := by
        intro x hx hle
        have hlo : -1 ≤ x := by nlinarith
        have hhi : x ≤ 1 := by nlinarith
        omega
      have hx0 : v.x0 = 1 ∨ v.x0 = -1 := hodd_one v.x0 hodd.1.1.1.1.1.1.1 (by
        have := hodd_sq v.x1 hodd.1.1.1.1.1.1.2; have := hodd_sq v.x2 hodd.1.1.1.1.1.2
        have := hodd_sq v.x3 hodd.1.1.1.1.2; have := hodd_sq v.x4 hodd.1.1.1.2
        have := hodd_sq v.x5 hodd.1.1.2; have := hodd_sq v.x6 hodd.1.2; have := hodd_sq v.x7 hodd.2
        linarith)
      have hx1 : v.x1 = 1 ∨ v.x1 = -1 := hodd_one v.x1 hodd.1.1.1.1.1.1.2 (by
        have := hodd_sq v.x0 hodd.1.1.1.1.1.1.1; have := hodd_sq v.x2 hodd.1.1.1.1.1.2
        have := hodd_sq v.x3 hodd.1.1.1.1.2; have := hodd_sq v.x4 hodd.1.1.1.2
        have := hodd_sq v.x5 hodd.1.1.2; have := hodd_sq v.x6 hodd.1.2; have := hodd_sq v.x7 hodd.2
        linarith)
      have hx2 : v.x2 = 1 ∨ v.x2 = -1 := hodd_one v.x2 hodd.1.1.1.1.1.2 (by
        have := hodd_sq v.x0 hodd.1.1.1.1.1.1.1; have := hodd_sq v.x1 hodd.1.1.1.1.1.1.2
        have := hodd_sq v.x3 hodd.1.1.1.1.2; have := hodd_sq v.x4 hodd.1.1.1.2
        have := hodd_sq v.x5 hodd.1.1.2; have := hodd_sq v.x6 hodd.1.2; have := hodd_sq v.x7 hodd.2
        linarith)
      have hx3 : v.x3 = 1 ∨ v.x3 = -1 := hodd_one v.x3 hodd.1.1.1.1.2 (by
        have := hodd_sq v.x0 hodd.1.1.1.1.1.1.1; have := hodd_sq v.x1 hodd.1.1.1.1.1.1.2
        have := hodd_sq v.x2 hodd.1.1.1.1.1.2; have := hodd_sq v.x4 hodd.1.1.1.2
        have := hodd_sq v.x5 hodd.1.1.2; have := hodd_sq v.x6 hodd.1.2; have := hodd_sq v.x7 hodd.2
        linarith)
      have hx4 : v.x4 = 1 ∨ v.x4 = -1 := hodd_one v.x4 hodd.1.1.1.2 (by
        have := hodd_sq v.x0 hodd.1.1.1.1.1.1.1; have := hodd_sq v.x1 hodd.1.1.1.1.1.1.2
        have := hodd_sq v.x2 hodd.1.1.1.1.1.2; have := hodd_sq v.x3 hodd.1.1.1.1.2
        have := hodd_sq v.x5 hodd.1.1.2; have := hodd_sq v.x6 hodd.1.2; have := hodd_sq v.x7 hodd.2
        linarith)
      have hx5 : v.x5 = 1 ∨ v.x5 = -1 := hodd_one v.x5 hodd.1.1.2 (by
        have := hodd_sq v.x0 hodd.1.1.1.1.1.1.1; have := hodd_sq v.x1 hodd.1.1.1.1.1.1.2
        have := hodd_sq v.x2 hodd.1.1.1.1.1.2; have := hodd_sq v.x3 hodd.1.1.1.1.2
        have := hodd_sq v.x4 hodd.1.1.1.2; have := hodd_sq v.x6 hodd.1.2; have := hodd_sq v.x7 hodd.2
        linarith)
      have hx6 : v.x6 = 1 ∨ v.x6 = -1 := hodd_one v.x6 hodd.1.2 (by
        have := hodd_sq v.x0 hodd.1.1.1.1.1.1.1; have := hodd_sq v.x1 hodd.1.1.1.1.1.1.2
        have := hodd_sq v.x2 hodd.1.1.1.1.1.2; have := hodd_sq v.x3 hodd.1.1.1.1.2
        have := hodd_sq v.x4 hodd.1.1.1.2; have := hodd_sq v.x5 hodd.1.1.2; have := hodd_sq v.x7 hodd.2
        linarith)
      have hx7 : v.x7 = 1 ∨ v.x7 = -1 := hodd_one v.x7 hodd.2 (by
        have := hodd_sq v.x0 hodd.1.1.1.1.1.1.1; have := hodd_sq v.x1 hodd.1.1.1.1.1.1.2
        have := hodd_sq v.x2 hodd.1.1.1.1.1.2; have := hodd_sq v.x3 hodd.1.1.1.1.2
        have := hodd_sq v.x4 hodd.1.1.1.2; have := hodd_sq v.x5 hodd.1.1.2; have := hodd_sq v.x6 hodd.1.2
        linarith)
      let bitOf (x : ℤ) : ℕ := if x = -1 then 1 else 0
      have hbPow : ∀ x : ℤ, (x = 1 ∨ x = -1) → x = (-1 : ℤ) ^ (bitOf x) := by
        intro x hx; rcases hx with rfl | rfl <;> simp [bitOf]
      have hbLin : ∀ x : ℤ, (x = 1 ∨ x = -1) → x = 1 - 2 * (bitOf x : ℤ) := by
        intro x hx; rcases hx with rfl | rfl <;> simp [bitOf]
      let c0 := bitOf v.x0; let c1 := bitOf v.x1; let c2 := bitOf v.x2; let c3 := bitOf v.x3
      let c4 := bitOf v.x4; let c5 := bitOf v.x5; let c6 := bitOf v.x6; let c7 := bitOf v.x7
      have hprod7 : v.x0 * v.x1 * v.x2 * v.x3 * v.x4 * v.x5 * v.x6 = v.x7 := by
        have hevenC : Even (c0 + c1 + c2 + c3 + c4 + c5 + c6 + c7) := by
          have hs : sum8 v = 8 - 2 * ((c0 + c1 + c2 + c3 + c4 + c5 + c6 + c7 : ℕ) : ℤ) := by
            unfold sum8
            rw [hbLin v.x0 hx0, hbLin v.x1 hx1, hbLin v.x2 hx2, hbLin v.x3 hx3,
              hbLin v.x4 hx4, hbLin v.x5 hx5, hbLin v.x6 hx6, hbLin v.x7 hx7]
            push_cast
            ring
          rw [hs] at hsum4
          rw [Nat.even_iff]
          have hmod : ∀ n : ℕ, (8 - 2 * (n : ℤ)) % 4 = 0 → n % 2 = 0 := fun n hn => by omega
          exact hmod _ hsum4
        have hprod8 : v.x0 * v.x1 * v.x2 * v.x3 * v.x4 * v.x5 * v.x6 * v.x7 = 1 := by
          conv_lhs =>
            rw [hbPow v.x0 hx0, hbPow v.x1 hx1, hbPow v.x2 hx2, hbPow v.x3 hx3,
              hbPow v.x4 hx4, hbPow v.x5 hx5, hbPow v.x6 hx6, hbPow v.x7 hx7]
          rw [← pow_add, ← pow_add, ← pow_add, ← pow_add, ← pow_add, ← pow_add, ← pow_add]
          exact Even.neg_one_pow hevenC
        have hx7sq : v.x7 * v.x7 = 1 := by rcases hx7 with h | h <;> simp [h]
        calc
          v.x0 * v.x1 * v.x2 * v.x3 * v.x4 * v.x5 * v.x6
              = (v.x0 * v.x1 * v.x2 * v.x3 * v.x4 * v.x5 * v.x6 * v.x7) * v.x7 := by
                have hre : (v.x0 * v.x1 * v.x2 * v.x3 * v.x4 * v.x5 * v.x6 * v.x7) * v.x7 =
                    v.x0 * v.x1 * v.x2 * v.x3 * v.x4 * v.x5 * v.x6 * (v.x7 * v.x7) := by ring
                rw [hre, hx7sq, mul_one]
          _ = v.x7 := by rw [hprod8, one_mul]
      have hmem_s : ∀ x : ℤ, (x = 1 ∨ x = -1) → x ∈ ([1, -1] : List ℤ) := by
        intro x hx; rcases hx with rfl | rfl <;> simp
      refine List.mem_append_right _ ?_
      unfold e8SpinorRoots
      exact List.mem_flatMap.mpr ⟨v.x0, hmem_s _ hx0,
        List.mem_flatMap.mpr ⟨v.x1, hmem_s _ hx1,
        List.mem_flatMap.mpr ⟨v.x2, hmem_s _ hx2,
        List.mem_flatMap.mpr ⟨v.x3, hmem_s _ hx3,
        List.mem_flatMap.mpr ⟨v.x4, hmem_s _ hx4,
        List.mem_flatMap.mpr ⟨v.x5, hmem_s _ hx5,
        List.mem_map.mpr ⟨v.x6, hmem_s _ hx6, by rw [hprod7]⟩⟩⟩⟩⟩⟩⟩

private theorem isRep27Gen2Bool_iff_mem (v : Vec8) :
    isRep27Gen2Bool v = true ↔ v ∈ rep27Gen 2 := by
  constructor
  · intro hv
    simp only [isRep27Gen2Bool, Bool.and_eq_true, beq_iff_eq] at hv
    exact List.mem_filter.mpr ⟨(mem_e8AllRoots_iff v).mpr ⟨hv.1.1.1, hv.1.1.2⟩,
      by simp [hv.1.2, hv.2]⟩
  · intro hv
    have hall : (rep27Gen 2).all isRep27Gen2Bool = true := by rw [rep27Gen2_eq]; decide
    exact List.all_eq_true.mp hall v hv

private theorem freudenthal_count_total :
    (rep27Gen0List.map fun a =>
      (rep27Gen1List.map fun b =>
        if isRep27Gen2Bool (neg8 (add8 a b)) then 1 else 0).sum).sum = 270 := by
  decide

private theorem freudenthal_count_yuk :
    (rep27Gen0List.map fun a =>
      (rep27Gen1List.map fun b =>
        let c := neg8 (add8 a b)
        let q1 := qPsi a; let q2 := qPsi b; let q3 := qPsi c
        let ok := (q1 == 1 && q2 == 1 && q3 == -2) ||
                  (q1 == 1 && q2 == -2 && q3 == 1) ||
                  (q1 == -2 && q2 == 1 && q3 == 1)
        if isRep27Gen2Bool c && ok then 1 else 0).sum).sum = 240 := by
  decide

private theorem freudenthal_count_sing :
    (rep27Gen0List.map fun a =>
      (rep27Gen1List.map fun b =>
        let c := neg8 (add8 a b)
        let q1 := qPsi a; let q2 := qPsi b; let q3 := qPsi c
        let ok := (q1 == -2 && q2 == -2 && q3 == 4) ||
                  (q1 == -2 && q2 == 4 && q3 == -2) ||
                  (q1 == 4 && q2 == -2 && q3 == -2)
        if isRep27Gen2Bool c && ok then 1 else 0).sum).sum = 30 := by
  decide

private theorem freudenthal_cubic_and_same_gen_obstruction :
    freudenthalTriples.length = 270 ∧
    freudenthalTriples.Nodup ∧
    (freudenthalTriples.filter fun t =>
      let q1 := qPsi t.1; let q2 := qPsi t.2.1; let q3 := qPsi t.2.2
      (q1 == 1 && q2 == 1 && q3 == -2) ||
      (q1 == 1 && q2 == -2 && q3 == 1) ||
      (q1 == -2 && q2 == 1 && q3 == 1)).length = 240 ∧
    (freudenthalTriples.filter fun t =>
      let q1 := qPsi t.1; let q2 := qPsi t.2.1; let q3 := qPsi t.2.2
      (q1 == -2 && q2 == -2 && q3 == 4) ||
      (q1 == -2 && q2 == 4 && q3 == -2) ||
      (q1 == 4 && q2 == -2 && q3 == -2)).length = 30 ∧
    (∀ t : Vec8 × Vec8 × Vec8, t ∈ freudenthalTriples ↔
      t.1 ∈ rep27Gen 0 ∧ t.2.1 ∈ rep27Gen 1 ∧ t.2.2 ∈ rep27Gen 2 ∧
      add8 (add8 t.1 t.2.1) t.2.2 = zero8) ∧
    (∀ (g₀ : Fin 3), ∀ a ∈ rep27Gen g₀, ∀ b ∈ rep27Gen g₀, ∀ (g : Fin 3), ∀ c ∈ rep27Gen g,
      add8 (add8 a b) c ≠ zero8) := by
  have hlen_gen : ∀ l0 l1 : List Vec8,
      (l0.flatMap fun a => l1.flatMap fun b =>
        let c := neg8 (add8 a b)
        if isRep27Gen2Bool c then [(a, b, c)] else []).length =
      (l0.map fun a => (l1.map fun b =>
        if isRep27Gen2Bool (neg8 (add8 a b)) then 1 else 0).sum).sum := by
    intro l0 l1
    simp only [List.length_flatMap]
    apply congrArg List.sum
    refine List.map_congr_left fun a _ => ?_
    apply congrArg List.sum
    refine List.map_congr_left fun b _ => ?_
    cases isRep27Gen2Bool (neg8 (add8 a b)) <;> rfl
  have hlen : freudenthalTriples.length = 270 := by
    unfold freudenthalTriples
    rw [hlen_gen, rep27Gen0_eq, rep27Gen1_eq]
    exact freudenthal_count_total
  have hnodup : freudenthalTriples.Nodup := by
    have hnd0 : (rep27Gen 0).Nodup := by rw [rep27Gen0_eq]; decide
    have hnd1 : (rep27Gen 1).Nodup := by rw [rep27Gen1_eq]; decide
    unfold freudenthalTriples
    rw [List.nodup_flatMap]
    refine ⟨?_, ?_⟩
    · intro a _
      rw [List.nodup_flatMap]
      refine ⟨?_, ?_⟩
      · intro b _
        dsimp only
        split_ifs
        · exact List.nodup_singleton _
        · exact List.nodup_nil
      · exact hnd1.imp fun {b1 b2} hne t ht1 ht2 => by
          dsimp only at ht1 ht2
          split_ifs at ht1 ht2 with hc1 hc2
          · simp only [List.mem_singleton] at ht1 ht2
            have heq : (a, b1, neg8 (add8 a b1)) = (a, b2, neg8 (add8 a b2)) := ht1.symm.trans ht2
            exact hne (congrArg (fun p => p.2.1) heq)
          · simp at ht2
          · simp at ht1
          · simp at ht1
    · exact hnd0.imp fun {a1 a2} hne t ht1 ht2 => by
        rw [List.mem_flatMap] at ht1 ht2
        rcases ht1 with ⟨b1, _, ht1⟩
        rcases ht2 with ⟨b2, _, ht2⟩
        dsimp only at ht1 ht2
        split_ifs at ht1 ht2 with hc1 hc2
        · simp only [List.mem_singleton] at ht1 ht2
          have heq : (a1, b1, neg8 (add8 a1 b1)) = (a2, b2, neg8 (add8 a2 b2)) := ht1.symm.trans ht2
          exact hne (congrArg Prod.fst heq)
        · simp at ht2
        · simp at ht1
        · simp at ht1
  have hfilter_gen : ∀ (l0 l1 : List Vec8) (P : Vec8 × Vec8 × Vec8 → Bool),
      ((l0.flatMap fun a => l1.flatMap fun b =>
        let c := neg8 (add8 a b)
        if isRep27Gen2Bool c then [(a, b, c)] else []).filter P).length =
      (l0.map fun a => (l1.map fun b =>
        let c := neg8 (add8 a b)
        if isRep27Gen2Bool c && P (a, b, c) then 1 else 0).sum).sum := by
    intro l0 l1 P
    simp only [List.filter_flatMap, List.length_flatMap]
    apply congrArg List.sum
    refine List.map_congr_left fun a _ => ?_
    apply congrArg List.sum
    refine List.map_congr_left fun b _ => ?_
    cases h1 : isRep27Gen2Bool (neg8 (add8 a b)) <;> cases h2 : P (a, b, neg8 (add8 a b)) <;>
      simp [h2]
  have hyuk : (freudenthalTriples.filter fun t =>
      let q1 := qPsi t.1; let q2 := qPsi t.2.1; let q3 := qPsi t.2.2
      (q1 == 1 && q2 == 1 && q3 == -2) ||
      (q1 == 1 && q2 == -2 && q3 == 1) ||
      (q1 == -2 && q2 == 1 && q3 == 1)).length = 240 := by
    unfold freudenthalTriples
    rw [hfilter_gen, rep27Gen0_eq, rep27Gen1_eq]
    exact freudenthal_count_yuk
  have hsing : (freudenthalTriples.filter fun t =>
      let q1 := qPsi t.1; let q2 := qPsi t.2.1; let q3 := qPsi t.2.2
      (q1 == -2 && q2 == -2 && q3 == 4) ||
      (q1 == -2 && q2 == 4 && q3 == -2) ||
      (q1 == 4 && q2 == -2 && q3 == -2)).length = 30 := by
    unfold freudenthalTriples
    rw [hfilter_gen, rep27Gen0_eq, rep27Gen1_eq]
    exact freudenthal_count_sing
  have hiff : ∀ t : Vec8 × Vec8 × Vec8, t ∈ freudenthalTriples ↔
      t.1 ∈ rep27Gen 0 ∧ t.2.1 ∈ rep27Gen 1 ∧ t.2.2 ∈ rep27Gen 2 ∧
      add8 (add8 t.1 t.2.1) t.2.2 = zero8 := by
    intro t
    constructor
    · intro ht
      unfold freudenthalTriples at ht
      rw [List.mem_flatMap] at ht
      rcases ht with ⟨a, ha, ht⟩
      rw [List.mem_flatMap] at ht
      rcases ht with ⟨b, hb, ht⟩
      by_cases hc : isRep27Gen2Bool (neg8 (add8 a b)) = true
      · simp only [hc, ↓reduceIte, List.mem_singleton] at ht
        subst ht
        refine ⟨ha, hb, (isRep27Gen2Bool_iff_mem _).mp hc, ?_⟩
        simp [add8, neg8, zero8]
      · simp [hc] at ht
    · rcases t with ⟨a, b, c⟩
      rintro ⟨ha, hb, hc, hsum⟩
      have hc_eq : c = neg8 (add8 a b) := by
        cases a; cases b; cases c
        simp only [add8, neg8, zero8, Vec8.mk.injEq] at hsum ⊢
        omega
      subst hc_eq
      have hbool : isRep27Gen2Bool (neg8 (add8 a b)) = true :=
        (isRep27Gen2Bool_iff_mem _).mpr hc
      unfold freudenthalTriples
      rw [List.mem_flatMap]
      refine ⟨a, ha, List.mem_flatMap.mpr ⟨b, hb, ?_⟩⟩
      simp [hbool]
  have hsame : ∀ (g₀ : Fin 3), ∀ a ∈ rep27Gen g₀, ∀ b ∈ rep27Gen g₀,
      ∀ (g : Fin 3), ∀ c ∈ rep27Gen g, add8 (add8 a b) c ≠ zero8 := by
    have hd56_0 : (rep27Gen 0).all (fun r => r.x5 - r.x6 == 2) = true := by rw [rep27Gen0_eq]; decide
    have hd56_1 : (rep27Gen 1).all (fun r => r.x5 - r.x6 == -2) = true := by rw [rep27Gen1_eq]; decide
    have hd56_2 : (rep27Gen 2).all (fun r => r.x5 - r.x6 == 0) = true := by rw [rep27Gen2_eq]; decide
    have hd67_0 : (rep27Gen 0).all (fun r => r.x6 - r.x7 == 0) = true := by rw [rep27Gen0_eq]; decide
    have hd67_1 : (rep27Gen 1).all (fun r => r.x6 - r.x7 == 2) = true := by rw [rep27Gen1_eq]; decide
    have hd67_2 : (rep27Gen 2).all (fun r => r.x6 - r.x7 == -2) = true := by rw [rep27Gen2_eq]; decide
    intro g₀ a ha b hb g c hc hsum
    have h5 := congrArg Vec8.x5 hsum
    have h6 := congrArg Vec8.x6 hsum
    have h7 := congrArg Vec8.x7 hsum
    simp only [add8, zero8] at h5 h6 h7
    fin_cases g₀
    · have ha' : a.x5 - a.x6 = 2 := by simpa using List.all_eq_true.mp hd56_0 a ha
      have hb' : b.x5 - b.x6 = 2 := by simpa using List.all_eq_true.mp hd56_0 b hb
      fin_cases g
      · have hc' : c.x5 - c.x6 = 2 := by simpa using List.all_eq_true.mp hd56_0 c hc
        omega
      · have hc' : c.x5 - c.x6 = -2 := by simpa using List.all_eq_true.mp hd56_1 c hc
        omega
      · have hc' : c.x5 - c.x6 = 0 := by simpa using List.all_eq_true.mp hd56_2 c hc
        omega
    · have ha' : a.x5 - a.x6 = -2 := by simpa using List.all_eq_true.mp hd56_1 a ha
      have hb' : b.x5 - b.x6 = -2 := by simpa using List.all_eq_true.mp hd56_1 b hb
      fin_cases g
      · have hc' : c.x5 - c.x6 = 2 := by simpa using List.all_eq_true.mp hd56_0 c hc
        omega
      · have hc' : c.x5 - c.x6 = -2 := by simpa using List.all_eq_true.mp hd56_1 c hc
        omega
      · have hc' : c.x5 - c.x6 = 0 := by simpa using List.all_eq_true.mp hd56_2 c hc
        omega
    · have ha' : a.x6 - a.x7 = -2 := by simpa using List.all_eq_true.mp hd67_2 a ha
      have hb' : b.x6 - b.x7 = -2 := by simpa using List.all_eq_true.mp hd67_2 b hb
      fin_cases g
      · have hc' : c.x6 - c.x7 = 0 := by simpa using List.all_eq_true.mp hd67_0 c hc
        omega
      · have hc' : c.x6 - c.x7 = 2 := by simpa using List.all_eq_true.mp hd67_1 c hc
        omega
      · have hc' : c.x6 - c.x7 = -2 := by simpa using List.all_eq_true.mp hd67_2 c hc
        omega
  exact ⟨hlen, hnodup, hyuk, hsing, hiff, hsame⟩

private theorem applyE10WeylWordVec10_append (w₁ w₂ : List (Fin 10)) (v : Vec10) :
    applyE10WeylWordVec10 (w₁ ++ w₂) v = applyE10WeylWordVec10 w₂ (applyE10WeylWordVec10 w₁ v) :=
  List.foldl_append

private theorem higgs0_weyl_orbit :
    ∃ (w : List (Fin 10)) (j : Fin 10),
      (e10WeylMat w).mulVec (Pi.single j (1 : ℤ)) = e10Level1HiggsRoot 0 ∧
      reflMat gramE10 (e10Level1HiggsRoot 0) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse := by
  let c0 : List (Fin 10) := [3, 2, 6, 5, 4, 3, 7, 6, 5, 4, 8, 7, 6, 5, 9, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3]
  let c1 : List (Fin 10) := [8, 7, 6, 5, 4, 9, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 8, 7, 9, 6, 5, 4, 3, 2, 1]
  let c2 : List (Fin 10) := [0, 7, 6, 5, 8, 7, 6, 9, 6, 5, 4, 3, 2, 1, 7, 6, 5, 4, 3, 2, 8, 7, 6, 5, 4]
  let c3 : List (Fin 10) := [3, 9, 6, 5, 4, 7, 6, 5, 8, 7, 6]
  have h0 : finToVec10 (e10Level1HiggsRoot 0) = ⟨1, 2, 6, 10, 13, 17, 21, 14, 7, 10⟩ := by decide
  have s0 : applyE10WeylWordVec10 c0 ⟨1, 2, 6, 10, 13, 17, 21, 14, 7, 10⟩ = ⟨1, 2, 4, 6, 9, 12, 15, 10, 6, 8⟩ := by decide
  have s1 : applyE10WeylWordVec10 c1 ⟨1, 2, 4, 6, 9, 12, 15, 10, 6, 8⟩ = ⟨1, 1, 2, 3, 4, 6, 8, 6, 3, 4⟩ := by decide
  have s2 : applyE10WeylWordVec10 c2 ⟨1, 1, 2, 3, 4, 6, 8, 6, 3, 4⟩ = ⟨0, 0, 0, 1, 1, 2, 3, 2, 1, 2⟩ := by decide
  have s3 : applyE10WeylWordVec10 c3 ⟨0, 0, 0, 1, 1, 2, 3, 2, 1, 2⟩ = unitVec10 9 := by decide
  have hdesc : applyE10WeylWordVec10 (((c0 ++ c1) ++ c2) ++ c3) (finToVec10 (e10Level1HiggsRoot 0)) =
      if (1 : ℤ) = 1 then unitVec10 9 else negVec10 (unitVec10 9) := by
    rw [h0, applyE10WeylWordVec10_append, applyE10WeylWordVec10_append,
      applyE10WeylWordVec10_append, s0, s1, s2, s3]
    rfl
  have h := e10_root_in_weyl_of_descent (e10Level1HiggsRoot 0) (((c0 ++ c1) ++ c2) ++ c3) 9 1
    (Or.inl rfl) hdesc
  rw [one_smul] at h
  exact ⟨((c0 ++ c1) ++ c2) ++ c3, 9, h.1, h.2⟩

private theorem higgs1_weyl_orbit :
    ∃ (w : List (Fin 10)) (j : Fin 10),
      (e10WeylMat w).mulVec (Pi.single j (1 : ℤ)) = e10Level1HiggsRoot 1 ∧
      reflMat gramE10 (e10Level1HiggsRoot 1) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse := by
  let c0 : List (Fin 10) := [2, 4, 3, 5, 4, 6, 5, 7, 6, 8, 7, 6, 5, 4, 3, 9, 6, 5, 4, 3, 2, 1, 0, 7, 6]
  let c1 : List (Fin 10) := [5, 8, 7, 6, 9, 6, 5, 4, 3, 2, 1, 7, 6, 5, 4, 3, 2, 8, 7, 6, 5, 4, 3, 9, 6]
  let c2 : List (Fin 10) := [5, 4, 7, 6, 5, 8, 7, 6]
  have h0 : finToVec10 (e10Level1HiggsRoot 1) = ⟨1, 2, 5, 6, 9, 11, 13, 9, 5, 6⟩ := by decide
  have s0 : applyE10WeylWordVec10 c0 ⟨1, 2, 5, 6, 9, 11, 13, 9, 5, 6⟩ = ⟨0, 1, 2, 3, 4, 6, 7, 5, 3, 4⟩ := by decide
  have s1 : applyE10WeylWordVec10 c1 ⟨0, 1, 2, 3, 4, 6, 7, 5, 3, 4⟩ = ⟨0, 0, 0, 0, 1, 2, 2, 2, 1, 1⟩ := by decide
  have s2 : applyE10WeylWordVec10 c2 ⟨0, 0, 0, 0, 1, 2, 2, 2, 1, 1⟩ = unitVec10 9 := by decide
  have hdesc : applyE10WeylWordVec10 ((c0 ++ c1) ++ c2) (finToVec10 (e10Level1HiggsRoot 1)) =
      if (1 : ℤ) = 1 then unitVec10 9 else negVec10 (unitVec10 9) := by
    rw [h0, applyE10WeylWordVec10_append, applyE10WeylWordVec10_append, s0, s1, s2]
    rfl
  have h := e10_root_in_weyl_of_descent (e10Level1HiggsRoot 1) ((c0 ++ c1) ++ c2) 9 1
    (Or.inl rfl) hdesc
  rw [one_smul] at h
  exact ⟨(c0 ++ c1) ++ c2, 9, h.1, h.2⟩

private theorem higgs2_weyl_orbit :
    ∃ (w : List (Fin 10)) (j : Fin 10),
      (e10WeylMat w).mulVec (Pi.single j (1 : ℤ)) = e10Level1HiggsRoot 2 ∧
      reflMat gramE10 (e10Level1HiggsRoot 2) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse := by
  let c0 : List (Fin 10) := [3, 2, 5, 4, 3, 6, 5, 4, 7, 6, 5, 8, 7, 6, 9, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3]
  let c1 : List (Fin 10) := [8, 7, 6, 5, 4, 9, 6, 5, 4, 7, 6, 5, 8, 7, 6, 9, 6, 5, 4, 3, 2, 1, 0, 7, 6]
  let c2 : List (Fin 10) := [5, 4, 3, 2, 8, 7, 6, 5, 4, 3, 9, 6, 5, 4, 7, 6, 5, 8, 7, 6, 9, 6, 5, 4, 3]
  let c3 : List (Fin 10) := [2, 1, 7, 6, 5, 4, 3, 2, 8, 7, 6, 5, 4, 3, 9, 6, 5, 4, 7, 6, 5, 8, 7, 6]
  have h0 : finToVec10 (e10Level1HiggsRoot 2) = ⟨1, 3, 8, 13, 17, 23, 27, 18, 9, 13⟩ := by decide
  have s0 : applyE10WeylWordVec10 c0 ⟨1, 3, 8, 13, 17, 23, 27, 18, 9, 13⟩ = ⟨1, 3, 5, 7, 11, 15, 19, 13, 7, 10⟩ := by decide
  have s1 : applyE10WeylWordVec10 c1 ⟨1, 3, 5, 7, 11, 15, 19, 13, 7, 10⟩ = ⟨0, 1, 3, 5, 7, 9, 10, 7, 4, 5⟩ := by decide
  have s2 : applyE10WeylWordVec10 c2 ⟨0, 1, 3, 5, 7, 9, 10, 7, 4, 5⟩ = ⟨0, 1, 2, 2, 3, 4, 5, 4, 2, 2⟩ := by decide
  have s3 : applyE10WeylWordVec10 c3 ⟨0, 1, 2, 2, 3, 4, 5, 4, 2, 2⟩ = unitVec10 9 := by decide
  have hdesc : applyE10WeylWordVec10 (((c0 ++ c1) ++ c2) ++ c3) (finToVec10 (e10Level1HiggsRoot 2)) =
      if (1 : ℤ) = 1 then unitVec10 9 else negVec10 (unitVec10 9) := by
    rw [h0, applyE10WeylWordVec10_append, applyE10WeylWordVec10_append,
      applyE10WeylWordVec10_append, s0, s1, s2, s3]
    rfl
  have h := e10_root_in_weyl_of_descent (e10Level1HiggsRoot 2) (((c0 ++ c1) ++ c2) ++ c3) 9 1
    (Or.inl rfl) hdesc
  rw [one_smul] at h
  exact ⟨((c0 ++ c1) ++ c2) ++ c3, 9, h.1, h.2⟩

private theorem higgs3_weyl_orbit :
    ∃ (w : List (Fin 10)) (j : Fin 10),
      (e10WeylMat w).mulVec (Pi.single j (1 : ℤ)) = e10Level1HiggsRoot 3 ∧
      reflMat gramE10 (e10Level1HiggsRoot 3) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse := by
  let c0 : List (Fin 10) := [2, 5, 4, 3, 6, 5, 4, 7, 6, 5, 8, 7, 6, 9, 6, 5, 4, 3, 2, 1, 7, 6, 5, 4, 3]
  let c1 : List (Fin 10) := [2, 8, 7, 6, 5, 4, 3, 9, 6, 5, 4, 7, 6, 5, 8, 7, 6, 9, 6, 5, 4, 3, 2, 1, 0]
  let c2 : List (Fin 10) := [7, 6, 5, 4, 3, 2, 8, 7, 6, 5, 4, 3, 9, 6, 5, 4, 7, 6, 5, 8, 7, 6, 9, 6, 5]
  let c3 : List (Fin 10) := [4, 3, 2, 1, 7, 6, 5, 4, 3, 2, 8, 7, 6, 5, 4, 3, 9, 6, 5, 4, 7, 6, 5, 8, 7, 6]
  have h0 : finToVec10 (e10Level1HiggsRoot 3) = ⟨1, 4, 10, 14, 20, 26, 30, 20, 10, 14⟩ := by decide
  have s0 : applyE10WeylWordVec10 c0 ⟨1, 4, 10, 14, 20, 26, 30, 20, 10, 14⟩ = ⟨1, 3, 6, 8, 12, 16, 20, 14, 8, 10⟩ := by decide
  have s1 : applyE10WeylWordVec10 c1 ⟨1, 3, 6, 8, 12, 16, 20, 14, 8, 10⟩ = ⟨0, 1, 3, 5, 7, 9, 11, 8, 4, 5⟩ := by decide
  have s2 : applyE10WeylWordVec10 c2 ⟨0, 1, 3, 5, 7, 9, 11, 8, 4, 5⟩ = ⟨0, 1, 2, 3, 4, 4, 5, 4, 2, 2⟩ := by decide
  have s3 : applyE10WeylWordVec10 c3 ⟨0, 1, 2, 3, 4, 4, 5, 4, 2, 2⟩ = unitVec10 9 := by decide
  have hdesc : applyE10WeylWordVec10 (((c0 ++ c1) ++ c2) ++ c3) (finToVec10 (e10Level1HiggsRoot 3)) =
      if (1 : ℤ) = 1 then unitVec10 9 else negVec10 (unitVec10 9) := by
    rw [h0, applyE10WeylWordVec10_append, applyE10WeylWordVec10_append,
      applyE10WeylWordVec10_append, s0, s1, s2, s3]
    rfl
  have h := e10_root_in_weyl_of_descent (e10Level1HiggsRoot 3) (((c0 ++ c1) ++ c2) ++ c3) 9 1
    (Or.inl rfl) hdesc
  rw [one_smul] at h
  exact ⟨((c0 ++ c1) ++ c2) ++ c3, 9, h.1, h.2⟩

private theorem e8_norm_ceiling_and_e10_level1_higgs :
    (∀ i j : Fin 8,
      dot8 (e8SimpleRootDoubled i) (e8SimpleRootDoubled j) =
        4 * gramE8PlusU ⟨i.val, by omega⟩ ⟨j.val, by omega⟩) ∧
    (∀ i : Fin 8, isDoubledE8Vec (e8SimpleRootDoubled i) = true) ∧
    (∀ r : Vec8, normSq8 r = 8 → d5NormSq4 r ≤ 8) ∧
    d5NormSq4 ⟨2, 2, 2, 0, 0, 0, 0, 0⟩ = 12 ∧
    d5NormSq4 ⟨2, 2, 2, 2, -2, 0, 0, 0⟩ = 20 ∧
    (∀ k : Fin 4,
      (e10Level1HiggsRoot k) 0 = 1 ∧
      e10Level1HiggsRoot k ⬝ᵥ gramE10.mulVec (e10Level1HiggsRoot k) = 2 ∧
      isDoubledE8Vec (e10Level1HiggsWeight k) = true ∧
      qPsi (e10Level1HiggsWeight k) = -2 ∧
      e8SimpleCoordsToVec8 (fun i : Fin 8 => (basisPInv.mulVec (e10Level1HiggsRoot k)) ⟨i.val, by omega⟩) =
        e10Level1HiggsWeight k ∧
      (basisPInv.mulVec (e10Level1HiggsRoot k)) 8 = (e10Level1HiggsUV k).1 ∧
      (basisPInv.mulVec (e10Level1HiggsRoot k)) 9 = (e10Level1HiggsUV k).2 ∧
      (∀ i : Fin 5, dot8 (e10Level1HiggsWeight k) (d5SimpleRootDoubled i) =
        4 * d5DynkinLabels (e10Level1HiggsWeight k) i)) ∧
    d5NormSq4 (e10Level1HiggsWeight 0) = 12 ∧
    d5NormSq4 (e10Level1HiggsWeight 1) = 4 ∧
    d5NormSq4 (e10Level1HiggsWeight 2) = 20 ∧
    d5NormSq4 (e10Level1HiggsWeight 3) = 20 ∧
    d5DynkinLabels (e10Level1HiggsWeight 0) = ![0, 0, 1, 0, 0] ∧
    (a2Weight1 (e10Level1HiggsWeight 0), a2Weight2 (e10Level1HiggsWeight 0)) = (1, 0) ∧
    d5DynkinLabels (e10Level1HiggsWeight 1) = ![1, 0, 0, 0, 0] ∧
    (a2Weight1 (e10Level1HiggsWeight 1), a2Weight2 (e10Level1HiggsWeight 1)) = (-2, 0) ∧
    d5DynkinLabels (e10Level1HiggsWeight 2) = ![0, 0, 0, 2, 0] ∧
    (a2Weight1 (e10Level1HiggsWeight 2), a2Weight2 (e10Level1HiggsWeight 2)) = (1, 0) ∧
    d5DynkinLabels (e10Level1HiggsWeight 3) = ![0, 0, 0, 2, 0] ∧
    (a2Weight1 (e10Level1HiggsWeight 3), a2Weight2 (e10Level1HiggsWeight 3)) = (-2, 0) ∧
    (∀ k : Fin 4, ∃ (w : List (Fin 10)) (j : Fin 10),
      (e10WeylMat w).mulVec (Pi.single j (1 : ℤ)) = e10Level1HiggsRoot k ∧
      reflMat gramE10 (e10Level1HiggsRoot k) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse) := by
  have he8_iso : ∀ i j : Fin 8,
      dot8 (e8SimpleRootDoubled i) (e8SimpleRootDoubled j) =
        4 * gramE8PlusU ⟨i.val, by omega⟩ ⟨j.val, by omega⟩ := by
    intro i j; fin_cases i <;> fin_cases j <;> decide
  have he8_lat : ∀ i : Fin 8, isDoubledE8Vec (e8SimpleRootDoubled i) = true := by
    intro i; fin_cases i <;> decide
  have hceil : ∀ r : Vec8, normSq8 r = 8 → d5NormSq4 r ≤ 8 := by
    intro r hr
    unfold normSq8 dot8 at hr
    unfold d5NormSq4
    nlinarith
  have hw : ∀ k : Fin 4,
      (e10Level1HiggsRoot k) 0 = 1 ∧
      e10Level1HiggsRoot k ⬝ᵥ gramE10.mulVec (e10Level1HiggsRoot k) = 2 ∧
      isDoubledE8Vec (e10Level1HiggsWeight k) = true ∧
      qPsi (e10Level1HiggsWeight k) = -2 ∧
      e8SimpleCoordsToVec8 (fun i : Fin 8 => (basisPInv.mulVec (e10Level1HiggsRoot k)) ⟨i.val, by omega⟩) =
        e10Level1HiggsWeight k ∧
      (basisPInv.mulVec (e10Level1HiggsRoot k)) 8 = (e10Level1HiggsUV k).1 ∧
      (basisPInv.mulVec (e10Level1HiggsRoot k)) 9 = (e10Level1HiggsUV k).2 ∧
      (∀ i : Fin 5, dot8 (e10Level1HiggsWeight k) (d5SimpleRootDoubled i) =
        4 * d5DynkinLabels (e10Level1HiggsWeight k) i) := by
    intro k
    fin_cases k <;> refine ⟨by decide, by decide, by decide, by decide, by decide, by decide,
      by decide, fun i => by fin_cases i <;> decide⟩
  have hlbl0 : d5DynkinLabels (e10Level1HiggsWeight 0) = ![0, 0, 1, 0, 0] := by
    ext i; fin_cases i <;> decide
  have hlbl1 : d5DynkinLabels (e10Level1HiggsWeight 1) = ![1, 0, 0, 0, 0] := by
    ext i; fin_cases i <;> decide
  have hlbl2 : d5DynkinLabels (e10Level1HiggsWeight 2) = ![0, 0, 0, 2, 0] := by
    ext i; fin_cases i <;> decide
  have hlbl3 : d5DynkinLabels (e10Level1HiggsWeight 3) = ![0, 0, 0, 2, 0] := by
    ext i; fin_cases i <;> decide
  have hweyl : ∀ k : Fin 4, ∃ (w : List (Fin 10)) (j : Fin 10),
      (e10WeylMat w).mulVec (Pi.single j (1 : ℤ)) = e10Level1HiggsRoot k ∧
      reflMat gramE10 (e10Level1HiggsRoot k) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse := by
    intro k
    fin_cases k
    · exact higgs0_weyl_orbit
    · exact higgs1_weyl_orbit
    · exact higgs2_weyl_orbit
    · exact higgs3_weyl_orbit
  exact ⟨he8_iso, he8_lat, hceil, by decide, by decide, hw, by decide, by decide, by decide,
    by decide, hlbl0, by decide, hlbl1, by decide, hlbl2, by decide, hlbl3, by decide, hweyl⟩

/-- **Headline Theorem 2 (`E₈ ⊃ E₆ × A₂` 240-Root Decomposition, Freudenthal Cubic, and `E₁₀` Level-1 Higgs):**
    Proves the complete `240`-root characterization of `E₈` (`112` `D₈` + `128` spinor, pairwise
    distinct, `v ∈ e8AllRoots ↔ normSq8 v = 8 ∧ isDoubledE8Vec v = true`), its exact partition
    `72 (40 D₅ + 16̄_{+3} + 16_{-3}) + 6 A₂ + 81 (27, 3) + 81 (27̄, 3̄) = 240` with verified `D₅`
    minus-count parity (`odd` for `16̄_{+3}`, `even` for `16_{-3}` and `16_{+1} ⊂ 27`),
    per-generation `27 = 16_{+1} + 10_{-2} + 1_{+4}` with `Tr_{27}(Q_ψ) = Tr_{27}(Q_ψ³) = 0`,
    exact orthogonal `U(1)_X` branching `16 = 10_{+1} ⊕ 5̄_{-3} ⊕ 1_{+5}` and `10 = 5_{-2} ⊕ 5̄_{+2}`
    with vanishing `Tr_{16}(X) = Tr_{16}(X³) = Tr_{16}(T_{3L}² X) = Tr_{16}(Y² X) = 0`, exact
    `⟨Q_ψ, Q_X⟩ = 0` and `W(A₂)` invariance of `Q_X`, the exact `Nodup` `↔` Freudenthal cubic census
    `270 = 240 (16·16·10_H) + 30 (10_H·10_H·1_S)` (`= 6 × 45`) with `∀ g₀ : Fin 3` same-generation
    obstruction, the `e8SimpleRootDoubled` isometry matching `gramE8PlusU`, the universal `E₈`
    norm-ceiling no-go (`4 ‖α|_{D₅}‖² ≤ 8 < 12 < 20`) ruling out `120_H` and `126̄_H` in `E₈`, and
    four explicit `E₁₀` level `ℓ_{E₉} = 1` real roots (`γ² = +2`, `Q_ψ = -2`, constructively in
    `W(E₁₀)` orbits of simple roots) carrying exact `D₅` and `A₂` Dynkin labels for `(120_H, 3)`,
    `(10_H, 6̄)`, `(126̄_H, 3)`, and `(126̄_H, 6̄)`. -/
theorem thm_eubg_e8_e6_a2_240_root_decomposition_freudenthal_cubic_and_e10_level1_higgs :
    -- (1) Complete 240-root E₈ characterization (↔), E₆ × A₂ partition, and D₅ spinor chirality parity
    (e8D8Roots.length = 112 ∧
     e8SpinorRoots.length = 128 ∧
     e8AllRoots.length = 240 ∧
     e8AllRoots.Nodup ∧
     (∀ v : Vec8, v ∈ e8AllRoots ↔ normSq8 v = 8 ∧ isDoubledE8Vec v = true) ∧
     e6Roots.length = 72 ∧
     (e6Roots.filter fun r => qPsi r == 0).length = 40 ∧
     (e6Roots.filter fun r => qPsi r == 3).length = 16 ∧
     (e6Roots.filter fun r => qPsi r == -3).length = 16 ∧
     (∀ r ∈ e6Roots, qPsi r = 3 → d5MinusCount r % 2 = 1) ∧
     (∀ r ∈ e6Roots, qPsi r = -3 → d5MinusCount r % 2 = 0) ∧
     (∀ r ∈ rep27Gen 0, qPsi r = 1 → d5MinusCount r % 2 = 0) ∧
     a2Roots.length = 6 ∧
     (∀ g : Fin 3, (rep27Gen g).length = 27) ∧
     (∀ g : Fin 3, (rep27BarGen g).length = 27) ∧
     (∀ r ∈ e8AllRoots,
       r ∈ e6Roots ∨ r ∈ a2Roots ∨
       r ∈ rep27Gen 0 ∨ r ∈ rep27Gen 1 ∨ r ∈ rep27Gen 2 ∨
       r ∈ rep27BarGen 0 ∨ r ∈ rep27BarGen 1 ∨ r ∈ rep27BarGen 2)) ∧
    -- (2) Per-generation 27 = 16_{+1} + 10_{-2} + 1_{+4}, U(1)_X branching & anomalies, Q_ψ ⊥ Q_X, W(A₂) invariance
    ((∀ g : Fin 3,
       ((rep27Gen g).filter fun r => qPsi r == 1).length = 16 ∧
       ((rep27Gen g).filter fun r => qPsi r == -2).length = 10 ∧
       ((rep27Gen g).filter fun r => qPsi r == 4).length = 1 ∧
       ((rep27Gen g).map qPsi).sum = 0 ∧
       ((rep27Gen g).map fun r => qPsi r ^ 3).sum = 0 ∧
       let s16 := (rep27Gen g).filter fun r => qPsi r == 1
       let s10 := (rep27Gen g).filter fun r => qPsi r == -2
       (s16.filter fun r => qX r == 1).length = 10 ∧
       (s16.filter fun r => qX r == -3).length = 5 ∧
       (s16.filter fun r => qX r == 5).length = 1 ∧
       (s10.filter fun r => qX r == -2).length = 5 ∧
       (s10.filter fun r => qX r == 2).length = 5 ∧
       (s16.map qX).sum = 0 ∧
       (s16.map fun r => qX r ^ 3).sum = 0 ∧
       (s16.map fun r => (r.x3 - r.x4) ^ 2 * qX r).sum = 0 ∧
       (s16.map fun r => (2 * (r.x0 + r.x1 + r.x2) + 3 * (r.x3 + r.x4)) ^ 2 * qX r).sum = 0) ∧
     dot8 qPsiVec qXVec = 0 ∧
     (∀ (π : Equiv.Perm (Fin 3)) (v : Vec8), qX (permA2 π v) = qX v) ∧
     (∀ (π : Equiv.Perm (Fin 3)) (r : Vec8), r ∈ e8AllRoots →
       normSq8 (permA2 π r) = 8 ∧ isDoubledE8Vec (permA2 π r) = true)) ∧
    -- (3) Nodup Freudenthal cubic ↔ census 270 = 240 + 30 (= 6 × 45) and ∀ g₀ same-generation obstruction
    (freudenthalTriples.length = 270 ∧
     freudenthalTriples.Nodup ∧
     (freudenthalTriples.filter fun t =>
       let q1 := qPsi t.1; let q2 := qPsi t.2.1; let q3 := qPsi t.2.2
       (q1 == 1 && q2 == 1 && q3 == -2) ||
       (q1 == 1 && q2 == -2 && q3 == 1) ||
       (q1 == -2 && q2 == 1 && q3 == 1)).length = 240 ∧
     (freudenthalTriples.filter fun t =>
       let q1 := qPsi t.1; let q2 := qPsi t.2.1; let q3 := qPsi t.2.2
       (q1 == -2 && q2 == -2 && q3 == 4) ||
       (q1 == -2 && q2 == 4 && q3 == -2) ||
       (q1 == 4 && q2 == -2 && q3 == -2)).length = 30 ∧
     (∀ t : Vec8 × Vec8 × Vec8, t ∈ freudenthalTriples ↔
       t.1 ∈ rep27Gen 0 ∧ t.2.1 ∈ rep27Gen 1 ∧ t.2.2 ∈ rep27Gen 2 ∧
       add8 (add8 t.1 t.2.1) t.2.2 = zero8) ∧
     (∀ (g₀ : Fin 3), ∀ a ∈ rep27Gen g₀, ∀ b ∈ rep27Gen g₀, ∀ (g : Fin 3), ∀ c ∈ rep27Gen g,
       add8 (add8 a b) c ≠ zero8)) ∧
    -- (4) e8SimpleRootDoubled isometry, E₈ norm ceiling, and four E₁₀ level-1 Higgs witnesses with D₅/A₂ labels & W(E₁₀) descents
    ((∀ i j : Fin 8,
        dot8 (e8SimpleRootDoubled i) (e8SimpleRootDoubled j) =
          4 * gramE8PlusU ⟨i.val, by omega⟩ ⟨j.val, by omega⟩) ∧
     (∀ i : Fin 8, isDoubledE8Vec (e8SimpleRootDoubled i) = true) ∧
     (∀ r : Vec8, normSq8 r = 8 → d5NormSq4 r ≤ 8) ∧
     d5NormSq4 ⟨2, 2, 2, 0, 0, 0, 0, 0⟩ = 12 ∧
     d5NormSq4 ⟨2, 2, 2, 2, -2, 0, 0, 0⟩ = 20 ∧
     (∀ k : Fin 4,
       (e10Level1HiggsRoot k) 0 = 1 ∧
       e10Level1HiggsRoot k ⬝ᵥ gramE10.mulVec (e10Level1HiggsRoot k) = 2 ∧
       isDoubledE8Vec (e10Level1HiggsWeight k) = true ∧
       qPsi (e10Level1HiggsWeight k) = -2 ∧
       e8SimpleCoordsToVec8 (fun i : Fin 8 => (basisPInv.mulVec (e10Level1HiggsRoot k)) ⟨i.val, by omega⟩) =
         e10Level1HiggsWeight k ∧
       (basisPInv.mulVec (e10Level1HiggsRoot k)) 8 = (e10Level1HiggsUV k).1 ∧
       (basisPInv.mulVec (e10Level1HiggsRoot k)) 9 = (e10Level1HiggsUV k).2 ∧
       (∀ i : Fin 5, dot8 (e10Level1HiggsWeight k) (d5SimpleRootDoubled i) =
         4 * d5DynkinLabels (e10Level1HiggsWeight k) i)) ∧
     d5NormSq4 (e10Level1HiggsWeight 0) = 12 ∧
     d5NormSq4 (e10Level1HiggsWeight 1) = 4 ∧
     d5NormSq4 (e10Level1HiggsWeight 2) = 20 ∧
     d5NormSq4 (e10Level1HiggsWeight 3) = 20 ∧
     d5DynkinLabels (e10Level1HiggsWeight 0) = ![0, 0, 1, 0, 0] ∧
     (a2Weight1 (e10Level1HiggsWeight 0), a2Weight2 (e10Level1HiggsWeight 0)) = (1, 0) ∧
     d5DynkinLabels (e10Level1HiggsWeight 1) = ![1, 0, 0, 0, 0] ∧
     (a2Weight1 (e10Level1HiggsWeight 1), a2Weight2 (e10Level1HiggsWeight 1)) = (-2, 0) ∧
     d5DynkinLabels (e10Level1HiggsWeight 2) = ![0, 0, 0, 2, 0] ∧
     (a2Weight1 (e10Level1HiggsWeight 2), a2Weight2 (e10Level1HiggsWeight 2)) = (1, 0) ∧
     d5DynkinLabels (e10Level1HiggsWeight 3) = ![0, 0, 0, 2, 0] ∧
     (a2Weight1 (e10Level1HiggsWeight 3), a2Weight2 (e10Level1HiggsWeight 3)) = (-2, 0) ∧
     (∀ k : Fin 4, ∃ (w : List (Fin 10)) (j : Fin 10),
       (e10WeylMat w).mulVec (Pi.single j (1 : ℤ)) = e10Level1HiggsRoot k ∧
       reflMat gramE10 (e10Level1HiggsRoot k) = e10WeylMat w * e10SimpleRefl j * e10WeylMat w.reverse)) := by
  exact ⟨⟨e8_roots_240_nodup_and_norm.1, e8_roots_240_nodup_and_norm.2.1,
      e8_roots_240_nodup_and_norm.2.2.1, e8_roots_240_nodup_and_norm.2.2.2.1,
      mem_e8AllRoots_iff,
      e8_e6_a2_partition_and_charges.1.1, e8_e6_a2_partition_and_charges.1.2.1,
      e8_e6_a2_partition_and_charges.1.2.2.1, e8_e6_a2_partition_and_charges.1.2.2.2.1,
      e8_e6_a2_partition_and_charges.1.2.2.2.2.1, e8_e6_a2_partition_and_charges.1.2.2.2.2.2.1,
      e8_e6_a2_partition_and_charges.1.2.2.2.2.2.2.1,
      e8_e6_a2_partition_and_charges.1.2.2.2.2.2.2.2.1,
      e8_e6_a2_partition_and_charges.1.2.2.2.2.2.2.2.2.1,
      e8_e6_a2_partition_and_charges.1.2.2.2.2.2.2.2.2.2.1,
      e8_e6_a2_partition_and_charges.1.2.2.2.2.2.2.2.2.2.2⟩,
    e8_e6_a2_partition_and_charges.2,
    freudenthal_cubic_and_same_gen_obstruction,
    e8_norm_ceiling_and_e10_level1_higgs⟩

/-! ## Section 3: `E₁₀` Weyl Vector, Golay `𝒢₂₄`, Leech `Λ₂₄`, Conway Null `ρ_{25, 1}`, and `D₄` Triality `E₄` Gluing -/

/-- Exact `E₁₀` Weyl vector `ρ_{E₁₀} = -G_{E₁₀}⁻¹ (1, ..., 1)ᵀ` (`ρ² = -1240`). -/
def weylRhoE10 : Fin 10 → ℤ :=
  ![30, 61, 93, 126, 160, 195, 231, 153, 76, 115]

/-- Fundamental simplex vertex `w_k = -G_{E₁₀}⁻¹ e_k` opposite the `k`-th wall of `E₁₀`. -/
def simplexVertexE10 (k : Fin 10) : Fin 10 → ℤ :=
  fun i => -gramE10Inv i k

/-- Paley non-residue predicate for `N₁₁ = {0, 2, 6, 7, 8, 10} ⊂ ℤ/11ℤ`. -/
def isPaleyNonRes11 (d : ℕ) : Bool :=
  let r := d % 11
  r == 0 || r == 2 || r == 6 || r == 7 || r == 8 || r == 10

/-- Exact `12 × 24` generator bit of the extended binary Golay code `𝒢₂₄ = [I₁₂ | A]`. -/
def golayGenBool (i : Fin 12) (c : Fin 24) : Bool :=
  if i.val = 0 then
    c.val == 0 || (13 ≤ c.val)
  else
    if c.val < 12 then c.val == i.val
    else if c.val = 12 then true
    else isPaleyNonRes11 (c.val - 13 + 11 - (i.val - 1))

/-- Exact `12 × 24` generator matrix `G_{𝒢₂₄}` over `ZMod 2`. -/
def golayGenMat : Matrix (Fin 12) (Fin 24) (ZMod 2) :=
  Matrix.of fun i c => if golayGenBool i c then 1 else 0

/-- Flat 24-bit boolean word for fast kernel XOR and Hamming-weight enumeration of `𝒢₂₄`. -/
structure Bits24 where
  b0 : Bool
  b1 : Bool
  b2 : Bool
  b3 : Bool
  b4 : Bool
  b5 : Bool
  b6 : Bool
  b7 : Bool
  b8 : Bool
  b9 : Bool
  b10 : Bool
  b11 : Bool
  b12 : Bool
  b13 : Bool
  b14 : Bool
  b15 : Bool
  b16 : Bool
  b17 : Bool
  b18 : Bool
  b19 : Bool
  b20 : Bool
  b21 : Bool
  b22 : Bool
  b23 : Bool
  deriving DecidableEq

/-- Zero 24-bit word. -/
def zeroBits24 : Bits24 :=
  ⟨false, false, false, false, false, false, false, false, false, false, false, false,
   false, false, false, false, false, false, false, false, false, false, false, false⟩

/-- Extract bit `c : Fin 24` from a `Bits24` word. -/
def getBit24 (w : Bits24) (c : Fin 24) : Bool :=
  match c.val with
  | 0 => w.b0   | 1 => w.b1   | 2 => w.b2   | 3 => w.b3
  | 4 => w.b4   | 5 => w.b5   | 6 => w.b6   | 7 => w.b7
  | 8 => w.b8   | 9 => w.b9   | 10 => w.b10 | 11 => w.b11
  | 12 => w.b12 | 13 => w.b13 | 14 => w.b14 | 15 => w.b15
  | 16 => w.b16 | 17 => w.b17 | 18 => w.b18 | 19 => w.b19
  | 20 => w.b20 | 21 => w.b21 | 22 => w.b22 | _ => w.b23

/-- Bitwise XOR on `Bits24`. -/
def xorBits24 (a b : Bits24) : Bits24 :=
  ⟨xor a.b0 b.b0, xor a.b1 b.b1, xor a.b2 b.b2, xor a.b3 b.b3,
   xor a.b4 b.b4, xor a.b5 b.b5, xor a.b6 b.b6, xor a.b7 b.b7,
   xor a.b8 b.b8, xor a.b9 b.b9, xor a.b10 b.b10, xor a.b11 b.b11,
   xor a.b12 b.b12, xor a.b13 b.b13, xor a.b14 b.b14, xor a.b15 b.b15,
   xor a.b16 b.b16, xor a.b17 b.b17, xor a.b18 b.b18, xor a.b19 b.b19,
   xor a.b20 b.b20, xor a.b21 b.b21, xor a.b22 b.b22, xor a.b23 b.b23⟩

/-- Hamming weight of a `Bits24` word. -/
def weightBits24 (w : Bits24) : ℕ :=
  w.b0.toNat + w.b1.toNat + w.b2.toNat + w.b3.toNat +
  w.b4.toNat + w.b5.toNat + w.b6.toNat + w.b7.toNat +
  w.b8.toNat + w.b9.toNat + w.b10.toNat + w.b11.toNat +
  w.b12.toNat + w.b13.toNat + w.b14.toNat + w.b15.toNat +
  w.b16.toNat + w.b17.toNat + w.b18.toNat + w.b19.toNat +
  w.b20.toNat + w.b21.toNat + w.b22.toNat + w.b23.toNat

/-- Row `k` of `golayGenMat` packed as `Bits24`. -/
def golayRowBits (k : Fin 12) : Bits24 :=
  ⟨golayGenBool k 0, golayGenBool k 1, golayGenBool k 2, golayGenBool k 3,
   golayGenBool k 4, golayGenBool k 5, golayGenBool k 6, golayGenBool k 7,
   golayGenBool k 8, golayGenBool k 9, golayGenBool k 10, golayGenBool k 11,
   golayGenBool k 12, golayGenBool k 13, golayGenBool k 14, golayGenBool k 15,
   golayGenBool k 16, golayGenBool k 17, golayGenBool k 18, golayGenBool k 19,
   golayGenBool k 20, golayGenBool k 21, golayGenBool k 22, golayGenBool k 23⟩

/-- Weight histogram record `(w0, w8, w12, w16, w24, other)` for `𝒢₂₄`. -/
structure GolayHist where
  w0 : ℕ
  w8 : ℕ
  w12 : ℕ
  w16 : ℕ
  w24 : ℕ
  other : ℕ
  deriving DecidableEq

/-- Add two `GolayHist` counters. -/
def addHist (a b : GolayHist) : GolayHist :=
  ⟨a.w0 + b.w0, a.w8 + b.w8, a.w12 + b.w12, a.w16 + b.w16, a.w24 + b.w24, a.other + b.other⟩

/-- Classify a single codeword weight into `GolayHist`. -/
def histOfWeight (w : ℕ) : GolayHist :=
  match w with
  | 0 => ⟨1, 0, 0, 0, 0, 0⟩
  | 8 => ⟨0, 1, 0, 0, 0, 0⟩
  | 12 => ⟨0, 0, 1, 0, 0, 0⟩
  | 16 => ⟨0, 0, 0, 1, 0, 0⟩
  | 24 => ⟨0, 0, 0, 0, 1, 0⟩
  | _ => ⟨0, 0, 0, 0, 0, 1⟩

/-- Binary-tree traversal over all `2^k` linear combinations of the first `k` Golay generator rows. -/
def golayHistTree : (k : ℕ) → (hk : k ≤ 12) → Bits24 → GolayHist
  | 0, _, acc => histOfWeight (weightBits24 acc)
  | k + 1, hk, acc =>
    addHist
      (golayHistTree k (by omega) acc)
      (golayHistTree k (by omega) (xorBits24 acc (golayRowBits ⟨k, by omega⟩)))

/-- Evaluate a `k`-bit linear combination of the first `k` Golay rows starting from `acc`. -/
def golayEvalPrefix : (k : ℕ) → (hk : k ≤ 12) → Bits24 → (Fin 12 → Bool) → Bits24
  | 0, _, acc, _ => acc
  | k + 1, hk, acc, bits =>
    let nextAcc := if bits ⟨k, by omega⟩ then xorBits24 acc (golayRowBits ⟨k, by omega⟩) else acc
    golayEvalPrefix k (by omega) nextAcc bits

/-- Exact `24 × 24` upper-triangular scaled Leech lattice basis matrix `B_{Λ₂₄}` (`8 • G_{Λ₂₄} = B Bᵀ`,
    `det B = 8^{12}`). -/
def leechBasisMat : Matrix (Fin 24) (Fin 24) ℤ :=
  Matrix.of fun i j =>
    if i.val = 0 then
      if j.val = 23 then -3 else 1
    else if h : i.val ≤ 11 then
      if golayGenBool ⟨i.val, by omega⟩ j then 2 else 0
    else if i.val ≤ 22 then
      if j.val = i.val ∨ j.val = 23 then 4 else 0
    else
      if j.val = 23 then 8 else 0

/-- Exact `24 × 24` upper-triangular integer matrix `8 B_{Λ₂₄}⁻¹` (`B * Binv8 = 8 • I₂₄`). -/
def leechBasisInv8Mat : Matrix (Fin 24) (Fin 24) ℤ :=
  Matrix.of fun i j =>
    if i.val = 0 then
      if j.val = 0 then 8
      else if j.val ≤ 11 then -4
      else if j.val = 12 then 20
      else if j.val ≤ 22 then 10
      else -51
    else if h : i.val ≤ 11 then
      if j.val = i.val then 4
      else if 12 ≤ j.val ∧ j.val ≤ 22 then
        if golayGenBool ⟨i.val, by omega⟩ j then -2 else 0
      else if j.val = 23 then
        if golayGenBool ⟨i.val, by omega⟩ ⟨23, by omega⟩ then 5 else 7
      else 0
    else if i.val ≤ 22 then
      if j.val = i.val then 2
      else if j.val = 23 then -1
      else 0
    else
      if j.val = 23 then 1 else 0

/-- Exact `24 × 24` unimodular Leech lattice Gram matrix `G_{Λ₂₄} = (1/8) B Bᵀ`. -/
def gramLeech : Matrix (Fin 24) (Fin 24) ℤ :=
  Matrix.of fun i j => (leechBasisMat * leechBasisMatᵀ) i j / 8

/-- Exact `24 × 24` integer inverse `G_{Λ₂₄}⁻¹ = (1/8) (8 B⁻¹)ᵀ (8 B⁻¹)`. -/
def gramLeechInv : Matrix (Fin 24) (Fin 24) ℤ :=
  Matrix.of fun i j => (leechBasisInv8Matᵀ * leechBasisInv8Mat) i j / 8

/-- Lorentzian pairing on `II_{25, 1} = Λ₂₄ ⊕ U`: `⟨(λ₁ | u₁, v₁), (λ₂ | u₂, v₂)⟩`. -/
def ii251Pair (lam1 : Fin 24 → ℤ) (u1 v1 : ℤ) (lam2 : Fin 24 → ℤ) (u2 v2 : ℤ) : ℤ :=
  lam1 ⬝ᵥ gramLeech.mulVec lam2 + u1 * v2 + v1 * u2

/-- Conway's Leech root `r_λ = (λ | 1, 1 - λ² / 2)` in `II_{25, 1} = Λ₂₄ ⊕ U`. -/
def conwayLeechRootV (lam : Fin 24 → ℤ) : ℤ :=
  1 - (lam ⬝ᵥ gramLeech.mulVec lam) / 2

/-- Divisor-cube sum `σ₃(n) = ∑_{d ∣ n} d³`. -/
def sigma3 (n : ℕ) : ℕ :=
  ((List.range n).map (· + 1)).foldl (fun acc d => if n % d == 0 then acc + d * d * d else acc) 0

/-- Eisenstein series coefficient `[qⁿ] E₄(q)` (`1` for `n = 0`, `240 σ₃(n)` for `n ≥ 1`). -/
def e4Coeff (n : ℕ) : ℤ :=
  if n == 0 then 1 else 240 * (sigma3 n : ℤ)

/-- Truncated polynomial multiplication of integer coefficient lists through degree `deg`. -/
def polyMul (p q : List ℤ) (deg : ℕ) : List ℤ :=
  (List.range (deg + 1)).map fun k =>
    ((List.range (k + 1)).map fun i => (p.getD i 0) * (q.getD (k - i) 0)).sum

/-- Polynomial `1 - q^m` truncated to degree `deg`. -/
def oneSubPow (m deg : ℕ) : List ℤ :=
  (List.range (deg + 1)).map fun k => if k == 0 then 1 else if k == m then -1 else 0

/-- Exact 24th power `p^{24}` of a truncated integer power series via repeated squaring (`24 = 8 + 16`). -/
def polyPow24 (p : List ℤ) (deg : ℕ) : List ℤ :=
  let p2 := polyMul p p deg
  let p4 := polyMul p2 p2 deg
  let p8 := polyMul p4 p4 deg
  let p16 := polyMul p8 p8 deg
  polyMul p8 p16 deg

/-- Exact truncated Euler product `∏_{m=1}^{deg} (1 - q^m)^{24}` through degree `deg`. -/
def eulerProd24 (deg : ℕ) : List ℤ :=
  let init : List ℤ := 1 :: List.replicate deg 0
  ((List.range deg).map (· + 1)).foldl
    (fun acc m => polyMul acc (polyPow24 (oneSubPow m deg) deg) deg) init

/-- Exact cusp form `Δ(q) = q ∏ (1 - q^m)^{24}` coefficient list through degree `deg`. -/
def deltaSeries (deg : ℕ) : List ℤ :=
  0 :: (eulerProd24 (deg - 1)).take deg

/-- Count of integer pairs `(a, b) ∈ [-4, 4]²` with `a² + b² = s`. -/
def r2Count (s : ℕ) : ℕ :=
  let vals : List ℤ := [-4, -3, -2, -1, 0, 1, 2, 3, 4]
  (vals.flatMap fun a => vals.filter fun b => a * a + b * b == (s : ℤ)).length

/-- Count of doubled odd pairs `(a, b) ∈ {-7, -5, -3, -1, 1, 3, 5, 7}²` with `a² + b² = s` and
    `(a + b) mod 4 = rem`. -/
def r2OddCount (s : ℕ) (rem : ℤ) : ℕ :=
  let vals : List ℤ := [-7, -5, -3, -1, 1, 3, 5, 7]
  (vals.flatMap fun a =>
    vals.filter fun b => a * a + b * b == (s : ℤ) && ((a + b) % 4 + 4) % 4 == rem).length

/-- Exact `D₄` lattice shell count `#{x ∈ D₄ : ‖x‖² = 2n}` for `n ≤ 8` via 2D×2D `r₂`-convolution. -/
def d4ThetaCoeff (n : ℕ) : ℤ :=
  (((List.range (2 * n + 1)).map fun k => r2Count k * r2Count (2 * n - k)).sum : ℤ)

/-- Exact `D₄ + v` coset shell count `#{x ∈ D₄ + v : ‖x‖² = 2n + 1}` for `n ≤ 7` via 2D×2D
    `r₂`-convolution. -/
def d4VecCosetCoeff (n : ℕ) : ℤ :=
  (((List.range (2 * n + 2)).map fun k => r2Count k * r2Count (2 * n + 1 - k)).sum : ℤ)

/-- Exact `D₄ + s` spinor-coset shell count `#{y ∈ 2(D₄ + s) : ‖y‖² = 8n + 4}` for `n ≤ 7` via
    2D×2D `r₂`-convolution. -/
def d4SpinorSCoeff (n : ℕ) : ℤ :=
  let target := 8 * n + 4
  (((List.range (target + 1)).map fun k =>
      r2OddCount k 0 * r2OddCount (target - k) 0 +
      r2OddCount k 2 * r2OddCount (target - k) 2).sum : ℤ)

/-- Exact `D₄ + c` conjugate-spinor shell count `#{y ∈ 2(D₄ + c) : ‖y‖² = 8n + 4}` for `n ≤ 7` via
    2D×2D `r₂`-convolution. -/
def d4SpinorCCoeff (n : ℕ) : ℤ :=
  let target := 8 * n + 4
  (((List.range (target + 1)).map fun k =>
      r2OddCount k 0 * r2OddCount (target - k) 2 +
      r2OddCount k 2 * r2OddCount (target - k) 0).sum : ℤ)

/-- Unfactored 4D direct `[-2, 2]⁴` lattice-point enumeration of `D₄` shells for `n ≤ 3`
    (`‖x‖² = 2n`). -/
def d4DirectShellCount (n : ℕ) : ℕ :=
  let vals : List ℤ := [-2, -1, 0, 1, 2]
  (vals.flatMap fun a => vals.flatMap fun b => vals.flatMap fun c =>
    vals.filter fun d => a * a + b * b + c * c + d * d == (2 * n : ℤ) && (a + b + c + d) % 2 == 0).length

/-- Unfactored 4D direct `{-3, -1, 1, 3}⁴` lattice-point enumeration of `D₄ + s` shells for `n ≤ 2`
    (`‖2x‖² = 8n + 4`). -/
def d4SpinorDirectShellCount (n : ℕ) : ℕ :=
  let vals : List ℤ := [-3, -1, 1, 3]
  (vals.flatMap fun a => vals.flatMap fun b => vals.flatMap fun c =>
    vals.filter fun d => a * a + b * b + c * c + d * d == (8 * n + 4 : ℤ) && (a + b + c + d) % 4 == 0).length

/-- `Spin(8)` triality linear involution `2 T : ℤ⁴ → ℤ⁴` mapping `D₄ + v` bijectively onto
    `2 (D₄ + s)` while preserving `‖2 T x‖² = 4 ‖x‖²` at every shell `n : ℕ`. -/
def trialityVToS (x : Fin 4 → ℤ) : Fin 4 → ℤ :=
  ![x 0 + x 1 + x 2 + x 3, x 0 + x 1 - x 2 - x 3, x 0 - x 1 + x 2 - x 3, x 0 - x 1 - x 2 + x 3]

/-- Involutive sign-flip bijection `2(D₄ + s) ↔ 2(D₄ + c)` negating the fourth coordinate. -/
def trialitySToC (y : Fin 4 → ℤ) : Fin 4 → ℤ :=
  ![y 0, y 1, y 2, -y 3]

/-- Left 4-coordinate block `(x₀, x₁, x₂, x₃)` of a doubled `Vec8`. -/
def vec8Left (v : Vec8) : Fin 4 → ℤ :=
  ![v.x0, v.x1, v.x2, v.x3]

/-- Right 4-coordinate block `(x₄, x₅, x₆, x₇)` of a doubled `Vec8`. -/
def vec8Right (v : Vec8) : Fin 4 → ℤ :=
  ![v.x4, v.x5, v.x6, v.x7]

/-- Squared Euclidean norm `∑_{i=0}^3 x_i²` on `Fin 4 → ℤ`. -/
def normSq4 (x : Fin 4 → ℤ) : ℤ :=
  ∑ i : Fin 4, (x i) ^ 2

/-- Doubled `2 D₄` zero-coset predicate (all coordinates even, `4 ∣ ∑ u_i`). -/
def isDoubledD4Zero (u : Fin 4 → ℤ) : Prop :=
  (∀ i : Fin 4, u i % 2 = 0) ∧ (u 0 + u 1 + u 2 + u 3) % 4 = 0

/-- Doubled `2 (D₄ + v)` vector-coset predicate (all coordinates even, `∑ u_i ≡ 2 (mod 4)`). -/
def isDoubledD4Vec (u : Fin 4 → ℤ) : Prop :=
  (∀ i : Fin 4, u i % 2 = 0) ∧ (u 0 + u 1 + u 2 + u 3) % 4 = 2

/-- Doubled `2 (D₄ + s)` spinor-coset predicate (all coordinates odd, `4 ∣ ∑ u_i`). -/
def isDoubledD4SpinS (u : Fin 4 → ℤ) : Prop :=
  (∀ i : Fin 4, u i % 2 ≠ 0) ∧ (u 0 + u 1 + u 2 + u 3) % 4 = 0

/-- Doubled `2 (D₄ + c)` conjugate-spinor predicate (all coordinates odd, `∑ u_i ≡ 2 (mod 4)`). -/
def isDoubledD4SpinC (u : Fin 4 → ℤ) : Prop :=
  (∀ i : Fin 4, u i % 2 ≠ 0) ∧ (u 0 + u 1 + u 2 + u 3) % 4 = 2

/-- First `6` coefficients `[c(-1), c(0), c(1), c(2), c(3), c(4)]` of `j(q) - 744`. -/
def jMinus744First6 : List ℤ :=
  [1, 0, 196884, 21493760, 864299970, 20245856256]

private theorem e10_weyl_and_simplex_vertices :
    gramE10.mulVec weylRhoE10 = (fun _ => -1) ∧
    weylRhoE10 ⬝ᵥ gramE10.mulVec weylRhoE10 = -1240 ∧
    (∀ k j : Fin 10, (gramE10.mulVec (simplexVertexE10 k)) j = if j = k then -1 else 0) ∧
    (∀ k : Fin 10, simplexVertexE10 k ⬝ᵥ gramE10.mulVec (simplexVertexE10 k) = gramE10Inv k k) ∧
    (fun k : Fin 10 => gramE10Inv k k) = ![0, -2, -6, -12, -20, -30, -42, -18, -4, -10] ∧
    gramE10Inv 0 0 = 0 ∧
    (∀ k : Fin 10, k ≠ 0 → gramE10Inv k k < 0) := by
  have h1 : gramE10.mulVec weylRhoE10 = (fun _ => -1) := by
    ext i; fin_cases i <;> decide
  have h2 : weylRhoE10 ⬝ᵥ gramE10.mulVec weylRhoE10 = -1240 := by decide
  have h3 : ∀ k j : Fin 10, (gramE10.mulVec (simplexVertexE10 k)) j = if j = k then -1 else 0 := by
    intro k j; fin_cases k <;> fin_cases j <;> decide
  have h4 : ∀ k : Fin 10, simplexVertexE10 k ⬝ᵥ gramE10.mulVec (simplexVertexE10 k) = gramE10Inv k k := by
    intro k; fin_cases k <;> decide
  have h5 : (fun k : Fin 10 => gramE10Inv k k) = ![0, -2, -6, -12, -20, -30, -42, -18, -4, -10] := by
    ext k; fin_cases k <;> decide
  have h7 : ∀ k : Fin 10, k ≠ 0 → gramE10Inv k k < 0 := by
    intro k hk; fin_cases k <;> simp_all <;> decide
  exact ⟨h1, h2, h3, h4, h5, by decide, h7⟩

private theorem getBit24_xorBits24 (a b : Bits24) (c : Fin 24) :
    getBit24 (xorBits24 a b) c = xor (getBit24 a c) (getBit24 b c) := by
  fin_cases c <;> rfl

private theorem getBit24_golayRowBits (k : Fin 12) (c : Fin 24) :
    getBit24 (golayRowBits k) c = golayGenBool k c := by
  fin_cases c <;> rfl

private theorem weightBits24_eq_card (w : Bits24) :
    weightBits24 w = (Finset.univ.filter fun c : Fin 24 => getBit24 w c = true).card := by
  have hbool : ∀ b : Bool, (if b = true then 1 else 0) = b.toNat := by
    intro b; cases b <;> rfl
  rw [Finset.card_filter]
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, Fin.val_zero, Fin.val_succ, Nat.reduceAdd,
    getBit24, hbool, add_zero]
  unfold weightBits24
  omega

private theorem golayHistTree_sound :
    ∀ (k : ℕ) (hk : k ≤ 12) (acc : Bits24),
      (golayHistTree k hk acc).other = 0 →
      ∀ (bits : Fin 12 → Bool),
        let w := weightBits24 (golayEvalPrefix k hk acc bits)
        w = 0 ∨ w = 8 ∨ w = 12 ∨ w = 16 ∨ w = 24 := by
  intro k
  induction k with
  | zero =>
    intro hk acc hother bits
    change (histOfWeight (weightBits24 acc)).other = 0 at hother
    dsimp [golayEvalPrefix]
    generalize hw : weightBits24 acc = w at hother ⊢
    unfold histOfWeight at hother
    split at hother
    · exact Or.inl rfl
    · exact Or.inr (Or.inl rfl)
    · exact Or.inr (Or.inr (Or.inl rfl))
    · exact Or.inr (Or.inr (Or.inr (Or.inl rfl)))
    · exact Or.inr (Or.inr (Or.inr (Or.inr rfl)))
    · simp at hother
  | succ k ih =>
    intro hk acc hother bits
    simp only [golayHistTree, addHist] at hother
    have h0 : (golayHistTree k (by omega) acc).other = 0 := by omega
    have h1 : (golayHistTree k (by omega) (xorBits24 acc (golayRowBits ⟨k, by omega⟩))).other = 0 := by
      omega
    dsimp [golayEvalPrefix]
    by_cases hb : bits ⟨k, by omega⟩ = true
    · simp only [hb, ↓reduceIte]
      exact ih (by omega) _ h1 bits
    · simp only [hb, Bool.false_eq_true, ↓reduceIte]
      exact ih (by omega) _ h0 bits

private theorem golayEvalPrefix_zmod_bridge (x : Fin 12 → ZMod 2) (c : Fin 24) :
    ∀ (k : ℕ) (hk : k ≤ 12) (acc : Bits24),
      (if getBit24 (golayEvalPrefix k hk acc (fun i => decide (x i = 1))) c then (1 : ZMod 2) else 0) =
      (if getBit24 acc c then (1 : ZMod 2) else 0) +
        ∑ i : Fin k, x ⟨i.val, by omega⟩ * golayGenMat ⟨i.val, by omega⟩ c := by
  intro k
  induction k with
  | zero =>
    intro hk acc
    simp only [golayEvalPrefix, Finset.univ_eq_empty, Finset.sum_empty, add_zero]
    rfl
  | succ k ih =>
    intro hk acc
    rw [golayEvalPrefix, ih (by omega), Fin.sum_univ_castSucc]
    have hstep :
        (if getBit24
          (if decide (x ⟨k, by omega⟩ = 1) then xorBits24 acc (golayRowBits ⟨k, by omega⟩) else acc) c
         then (1 : ZMod 2) else 0) =
        (if getBit24 acc c then (1 : ZMod 2) else 0) +
          x ⟨k, by omega⟩ * golayGenMat ⟨k, by omega⟩ c := by
      have hx : x ⟨k, by omega⟩ = 0 ∨ x ⟨k, by omega⟩ = 1 := by
        generalize hz : x ⟨k, by omega⟩ = z
        fin_cases z
        · exact Or.inl rfl
        · exact Or.inr rfl
      rcases hx with hx0 | hx1
      · simp [hx0]
      · simp only [hx1, decide_true, ↓reduceIte, one_mul, getBit24_xorBits24,
          getBit24_golayRowBits, golayGenMat, Matrix.of_apply]
        cases getBit24 acc c <;> cases golayGenBool ⟨k, by omega⟩ c <;> decide
    rw [hstep]
    simp only [Fin.val_castSucc, Fin.val_last]
    ring

private def golayPrefix4 (b11 b10 b9 b8 : Bool) : Bits24 :=
  let a1 := if b11 then xorBits24 zeroBits24 (golayRowBits 11) else zeroBits24
  let a2 := if b10 then xorBits24 a1 (golayRowBits 10) else a1
  let a3 := if b9 then xorBits24 a2 (golayRowBits 9) else a2
  if b8 then xorBits24 a3 (golayRowBits 8) else a3

private theorem golayHist8_0 :
    golayHistTree 8 (by omega) (golayPrefix4 false false false false) = ⟨1, 130, 120, 5, 0, 0⟩ := by decide
private theorem golayHist8_1 :
    golayHistTree 8 (by omega) (golayPrefix4 false false false true) = ⟨0, 80, 160, 16, 0, 0⟩ := by decide
private theorem golayHist8_2 :
    golayHistTree 8 (by omega) (golayPrefix4 false false true false) = ⟨0, 80, 160, 16, 0, 0⟩ := by decide
private theorem golayHist8_3 :
    golayHistTree 8 (by omega) (golayPrefix4 false false true true) = ⟨0, 40, 176, 40, 0, 0⟩ := by decide
private theorem golayHist8_4 :
    golayHistTree 8 (by omega) (golayPrefix4 false true false false) = ⟨0, 80, 160, 16, 0, 0⟩ := by decide
private theorem golayHist8_5 :
    golayHistTree 8 (by omega) (golayPrefix4 false true false true) = ⟨0, 40, 176, 40, 0, 0⟩ := by decide
private theorem golayHist8_6 :
    golayHistTree 8 (by omega) (golayPrefix4 false true true false) = ⟨0, 40, 176, 40, 0, 0⟩ := by decide
private theorem golayHist8_7 :
    golayHistTree 8 (by omega) (golayPrefix4 false true true true) = ⟨0, 16, 160, 80, 0, 0⟩ := by decide
private theorem golayHist8_8 :
    golayHistTree 8 (by omega) (golayPrefix4 true false false false) = ⟨0, 80, 160, 16, 0, 0⟩ := by decide
private theorem golayHist8_9 :
    golayHistTree 8 (by omega) (golayPrefix4 true false false true) = ⟨0, 40, 176, 40, 0, 0⟩ := by decide
private theorem golayHist8_10 :
    golayHistTree 8 (by omega) (golayPrefix4 true false true false) = ⟨0, 40, 176, 40, 0, 0⟩ := by decide
private theorem golayHist8_11 :
    golayHistTree 8 (by omega) (golayPrefix4 true false true true) = ⟨0, 16, 160, 80, 0, 0⟩ := by decide
private theorem golayHist8_12 :
    golayHistTree 8 (by omega) (golayPrefix4 true true false false) = ⟨0, 40, 176, 40, 0, 0⟩ := by decide
private theorem golayHist8_13 :
    golayHistTree 8 (by omega) (golayPrefix4 true true false true) = ⟨0, 16, 160, 80, 0, 0⟩ := by decide
private theorem golayHist8_14 :
    golayHistTree 8 (by omega) (golayPrefix4 true true true false) = ⟨0, 16, 160, 80, 0, 0⟩ := by decide
private theorem golayHist8_15 :
    golayHistTree 8 (by omega) (golayPrefix4 true true true true) = ⟨0, 5, 120, 130, 1, 0⟩ := by decide

private theorem golayHist12_eq :
    golayHistTree 12 (le_refl 12) zeroBits24 = ⟨1, 759, 2576, 759, 1, 0⟩ := by
  change addHist
    (addHist
      (addHist (addHist (golayHistTree 8 (by omega) (golayPrefix4 false false false false))
                        (golayHistTree 8 (by omega) (golayPrefix4 false false false true)))
               (addHist (golayHistTree 8 (by omega) (golayPrefix4 false false true false))
                        (golayHistTree 8 (by omega) (golayPrefix4 false false true true))))
      (addHist (addHist (golayHistTree 8 (by omega) (golayPrefix4 false true false false))
                        (golayHistTree 8 (by omega) (golayPrefix4 false true false true)))
               (addHist (golayHistTree 8 (by omega) (golayPrefix4 false true true false))
                        (golayHistTree 8 (by omega) (golayPrefix4 false true true true)))))
    (addHist
      (addHist (addHist (golayHistTree 8 (by omega) (golayPrefix4 true false false false))
                        (golayHistTree 8 (by omega) (golayPrefix4 true false false true)))
               (addHist (golayHistTree 8 (by omega) (golayPrefix4 true false true false))
                        (golayHistTree 8 (by omega) (golayPrefix4 true false true true))))
      (addHist (addHist (golayHistTree 8 (by omega) (golayPrefix4 true true false false))
                        (golayHistTree 8 (by omega) (golayPrefix4 true true false true)))
               (addHist (golayHistTree 8 (by omega) (golayPrefix4 true true true false))
                        (golayHistTree 8 (by omega) (golayPrefix4 true true true true))))) =
    ⟨1, 759, 2576, 759, 1, 0⟩
  rw [golayHist8_0, golayHist8_1, golayHist8_2, golayHist8_3,
      golayHist8_4, golayHist8_5, golayHist8_6, golayHist8_7,
      golayHist8_8, golayHist8_9, golayHist8_10, golayHist8_11,
      golayHist8_12, golayHist8_13, golayHist8_14, golayHist8_15]
  rfl

private theorem golay_code_complete_props :
    golayGenMat * golayGenMatᵀ = 0 ∧
    (∀ x y : Fin 12 → ZMod 2, golayGenMatᵀ.mulVec x = golayGenMatᵀ.mulVec y → x = y) ∧
    golayHistTree 12 (le_refl 12) zeroBits24 = ⟨1, 759, 2576, 759, 1, 0⟩ ∧
    (∀ x : Fin 12 → ZMod 2,
      let w := (Finset.univ.filter fun c : Fin 24 => (golayGenMatᵀ.mulVec x) c ≠ 0).card
      (w = 0 ∨ w = 8 ∨ w = 12 ∨ w = 16 ∨ w = 24) ∧
      4 ∣ w ∧
      (x ≠ 0 → 8 ≤ w) ∧
      (2 * (w : ℤ) - 24) % 8 = 0) := by
  have hself : golayGenMat * golayGenMatᵀ = 0 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hleft : ∀ i j : Fin 12, golayGenMat i ⟨j.val, by omega⟩ = if i = j then 1 else 0 := by
    intro i j; fin_cases i <;> fin_cases j <;> decide
  have hinj : ∀ x y : Fin 12 → ZMod 2, golayGenMatᵀ.mulVec x = golayGenMatᵀ.mulVec y → x = y := by
    intro x y hxy
    ext j
    have hj := congrFun hxy ⟨j.val, by omega⟩
    simp only [Matrix.mulVec, dotProduct, Matrix.transpose_apply] at hj
    have heval : ∀ z : Fin 12 → ZMod 2,
        ∑ i : Fin 12, golayGenMat i ⟨j.val, by omega⟩ * z i = z j := by
      intro z
      simp_rw [hleft]
      simp
    rw [heval x, heval y] at hj
    exact hj
  have hhist : golayHistTree 12 (le_refl 12) zeroBits24 = ⟨1, 759, 2576, 759, 1, 0⟩ := golayHist12_eq
  have hword : ∀ x : Fin 12 → ZMod 2,
      let w := (Finset.univ.filter fun c : Fin 24 => (golayGenMatᵀ.mulVec x) c ≠ 0).card
      (w = 0 ∨ w = 8 ∨ w = 12 ∨ w = 16 ∨ w = 24) ∧
      4 ∣ w ∧
      (x ≠ 0 → 8 ≤ w) ∧
      (2 * (w : ℤ) - 24) % 8 = 0 := by
    intro x
    let cw := golayEvalPrefix 12 (le_refl 12) zeroBits24 (fun i => decide (x i = 1))
    have hbridge : ∀ c : Fin 24,
        (golayGenMatᵀ.mulVec x) c ≠ 0 ↔ getBit24 cw c = true := by
      intro c
      have h := golayEvalPrefix_zmod_bridge x c 12 (le_refl 12) zeroBits24
      have hzero : getBit24 zeroBits24 c = false := by fin_cases c <;> rfl
      simp only [hzero, Bool.false_eq_true, ↓reduceIte, zero_add] at h
      have hmul : (golayGenMatᵀ.mulVec x) c = ∑ i : Fin 12, x i * golayGenMat i c := by
        simp only [Matrix.mulVec, dotProduct, Matrix.transpose_apply]
        refine Finset.sum_congr rfl fun i _ => mul_comm _ _
      rw [hmul, ← h]
      cases getBit24 cw c <;> decide
    have hcard_eq : (Finset.univ.filter fun c : Fin 24 => (golayGenMatᵀ.mulVec x) c ≠ 0).card =
        weightBits24 cw := by
      rw [weightBits24_eq_card]
      congr 1
      ext c
      simp [hbridge c]
    have hvalid : weightBits24 cw = 0 ∨ weightBits24 cw = 8 ∨ weightBits24 cw = 12 ∨
        weightBits24 cw = 16 ∨ weightBits24 cw = 24 :=
      golayHistTree_sound 12 (le_refl 12) zeroBits24 (by rw [hhist]) (fun i => decide (x i = 1))
    rw [hcard_eq]
    refine ⟨hvalid, ?_, ?_, ?_⟩
    · rcases hvalid with h | h | h | h | h <;> rw [h] <;> decide
    · intro hx
      have hne0 : weightBits24 cw ≠ 0 := by
        rw [← hcard_eq]
        intro hzero
        have hall0 : golayGenMatᵀ.mulVec x = golayGenMatᵀ.mulVec 0 := by
          ext c
          have hmem : c ∉ Finset.univ.filter (fun c : Fin 24 => (golayGenMatᵀ.mulVec x) c ≠ 0) := by
            rw [Finset.card_eq_zero.mp hzero]; simp
          simp only [Finset.mem_filter, Finset.mem_univ, true_and, not_not] at hmem
          simp [hmem]
        exact hx (hinj x 0 hall0)
      rcases hvalid with h | h | h | h | h <;> omega
    · rcases hvalid with h | h | h | h | h <;> rw [h] <;> norm_num
  exact ⟨hself, hinj, hhist, hword⟩

private theorem leech_gram_base :
    (8 : ℤ) • gramLeech = leechBasisMat * leechBasisMatᵀ ∧
    gramLeech * gramLeechInv = 1 ∧
    gramLeechInv * gramLeech = 1 ∧
    gramLeech.det = 1 ∧
    gramLeech.IsSymm ∧
    (∀ i : Fin 24, 2 ∣ gramLeech i i) ∧
    (∀ x : Fin 24 → ℤ, 2 ∣ x ⬝ᵥ gramLeech.mulVec x) ∧
    (∀ x : Fin 24 → ℤ, 8 * (x ⬝ᵥ gramLeech.mulVec x) = ∑ c : Fin 24, (leechBasisMatᵀ.mulVec x c) ^ 2) ∧
    (∀ x : Fin 24 → ℤ, leechBasisMatᵀ.mulVec x = 0 → x = 0) := by
  have h8G : (8 : ℤ) • gramLeech = leechBasisMat * leechBasisMatᵀ := by
    ext i j
    simp only [Matrix.smul_apply, smul_eq_mul, gramLeech, Matrix.of_apply]
    have hdiv : ∀ a b : Fin 24, (leechBasisMat * leechBasisMatᵀ) a b % 8 = 0 := by decide
    have h := hdiv i j
    omega
  have h8Ginv : (8 : ℤ) • gramLeechInv = leechBasisInv8Matᵀ * leechBasisInv8Mat := by
    ext i j
    simp only [Matrix.smul_apply, smul_eq_mul, gramLeechInv, Matrix.of_apply]
    have hdiv : ∀ a b : Fin 24, (leechBasisInv8Matᵀ * leechBasisInv8Mat) a b % 8 = 0 := by decide
    have h := hdiv i j
    omega
  have hBinvR : leechBasisMat * leechBasisInv8Mat = (8 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ) :=
    mat_eq_of_list_all _ _ (by decide)
  have hBinvL : leechBasisInv8Mat * leechBasisMat = (8 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ) :=
    mat_eq_of_list_all _ _ (by decide)
  have hGinvR : gramLeech * gramLeechInv = 1 := by
    have h64 : (64 : ℤ) • (gramLeech * gramLeechInv) = (64 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ) := by
      calc
        (64 : ℤ) • (gramLeech * gramLeechInv)
            = ((8 : ℤ) • gramLeech) * ((8 : ℤ) • gramLeechInv) := by
              rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]; norm_num
        _ = (leechBasisMat * leechBasisMatᵀ) * (leechBasisInv8Matᵀ * leechBasisInv8Mat) := by
              rw [h8G, h8Ginv]
        _ = leechBasisMat * (leechBasisInv8Mat * leechBasisMat)ᵀ * leechBasisInv8Mat := by
              rw [Matrix.transpose_mul]; simp [Matrix.mul_assoc]
        _ = leechBasisMat * ((8 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ))ᵀ * leechBasisInv8Mat := by
              rw [hBinvL]
        _ = (8 : ℤ) • (leechBasisMat * leechBasisInv8Mat) := by
              rw [Matrix.transpose_smul, Matrix.transpose_one, Matrix.mul_smul, Matrix.mul_one,
                Matrix.smul_mul]
        _ = (64 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ) := by
              rw [hBinvR, smul_smul]; norm_num
    ext i j
    have hij := congrFun (congrFun h64 i) j
    simp only [Matrix.smul_apply, smul_eq_mul] at hij
    omega
  have hGsymm : gramLeech.IsSymm := by
    have h8T : ((8 : ℤ) • gramLeech)ᵀ = (8 : ℤ) • gramLeech := by
      rw [h8G, Matrix.transpose_mul, Matrix.transpose_transpose]
    ext i j
    have hij := congrFun (congrFun h8T i) j
    simp only [Matrix.transpose_apply, Matrix.smul_apply, smul_eq_mul] at hij ⊢
    omega
  have hGinvSymm : gramLeechInv.IsSymm := by
    have h8T : ((8 : ℤ) • gramLeechInv)ᵀ = (8 : ℤ) • gramLeechInv := by
      rw [h8Ginv, Matrix.transpose_mul, Matrix.transpose_transpose]
    ext i j
    have hij := congrFun (congrFun h8T i) j
    simp only [Matrix.transpose_apply, Matrix.smul_apply, smul_eq_mul] at hij ⊢
    omega
  have hGinvL : gramLeechInv * gramLeech = 1 := by
    have hT := congrArg Matrix.transpose hGinvR
    rw [Matrix.transpose_mul, hGsymm.eq, hGinvSymm.eq, Matrix.transpose_one] at hT
    exact hT
  have hBupper : ∀ i j : Fin 24, j < i → leechBasisMat i j = 0 :=
    forall_gt_zero_of_list_all leechBasisMat (by decide)
  have hdetB : leechBasisMat.det = (8 : ℤ) ^ 12 := by
    rw [Matrix.det_of_isUpperTriangular (fun i j hij => hBupper i j hij)]
    decide
  have hdetG : gramLeech.det = 1 := by
    have h1 : ((8 : ℤ) • gramLeech).det = (8 : ℤ) ^ 24 * gramLeech.det := by
      rw [Matrix.det_smul, Fintype.card_fin]
    have h2 : (leechBasisMat * leechBasisMatᵀ).det = (8 : ℤ) ^ 24 := by
      rw [Matrix.det_mul, Matrix.det_transpose, hdetB]
      ring
    rw [h8G] at h1
    have hmul : (8 : ℤ) ^ 24 * gramLeech.det = (8 : ℤ) ^ 24 * 1 := by
      rw [← h1, h2, mul_one]
    exact mul_left_cancel₀ (by norm_num : ((8 : ℤ) ^ 24) ≠ 0) hmul
  have hdiagEven : ∀ i : Fin 24, 2 ∣ gramLeech i i := by
    intro i
    have hdiag : ∀ k : Fin 24, gramLeech k k % 2 = 0 := by decide
    exact Int.dvd_of_emod_eq_zero (hdiag i)
  have hquadEven : ∀ x : Fin 24 → ℤ, 2 ∣ x ⬝ᵥ gramLeech.mulVec x :=
    fun x => even_quadratic_of_symm_even_diag gramLeech hGsymm hdiagEven x
  have hquadSum : ∀ x : Fin 24 → ℤ,
      8 * (x ⬝ᵥ gramLeech.mulVec x) = ∑ c : Fin 24, (leechBasisMatᵀ.mulVec x c) ^ 2 := by
    intro x
    calc
      8 * (x ⬝ᵥ gramLeech.mulVec x)
          = x ⬝ᵥ ((8 : ℤ) • gramLeech).mulVec x := by
            rw [Matrix.smul_mulVec, dotProduct_smul, smul_eq_mul]
      _ = x ⬝ᵥ (leechBasisMat * leechBasisMatᵀ).mulVec x := by rw [h8G]
      _ = (leechBasisMatᵀ.mulVec x) ⬝ᵥ (leechBasisMatᵀ.mulVec x) := by
            rw [← Matrix.mulVec_mulVec, Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose]
      _ = ∑ c : Fin 24, (leechBasisMatᵀ.mulVec x c) ^ 2 := by
            simp only [dotProduct, sq]
  have hBinj : ∀ x : Fin 24 → ℤ, leechBasisMatᵀ.mulVec x = 0 → x = 0 := by
    intro x hx
    have h8x : (8 : ℤ) • x = 0 := by
      calc
        (8 : ℤ) • x = ((8 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ))ᵀ.mulVec x := by
          rw [Matrix.transpose_smul, Matrix.transpose_one, Matrix.smul_mulVec, Matrix.one_mulVec]
        _ = (leechBasisMat * leechBasisInv8Mat)ᵀ.mulVec x := by rw [hBinvR]
        _ = leechBasisInv8Matᵀ.mulVec (leechBasisMatᵀ.mulVec x) := by
          rw [Matrix.transpose_mul, Matrix.mulVec_mulVec]
        _ = 0 := by rw [hx, Matrix.mulVec_zero]
    ext i
    have hi := congrFun h8x i
    change 8 * x i = 0 at hi
    change x i = 0
    omega
  exact ⟨h8G, hGinvR, hGinvL, hdetG, hGsymm, hdiagEven, hquadEven, hquadSum, hBinj⟩

private theorem sum_fin24_split_1_11_12 (f : Fin 24 → ℤ) :
    ∑ i : Fin 24, f i =
      f 0 + (∑ k : Fin 11, f ⟨k.val + 1, by omega⟩) + (∑ j : Fin 12, f ⟨j.val + 12, by omega⟩) := by
  have hmk : ∀ (n : ℕ) (k : ℕ) (h : k < n), Fin.succ (⟨k, h⟩ : Fin n) = ⟨k + 1, Nat.succ_lt_succ h⟩ :=
    fun _ _ _ => rfl
  have h0 : ∀ n : ℕ, (0 : Fin (n + 1)) = ⟨0, Nat.zero_lt_succ n⟩ := fun _ => rfl
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, h0, hmk, Nat.reduceAdd, add_zero]
  ring

private theorem leech_no_norm2 :
    ∀ x : Fin 24 → ℤ, x ≠ 0 → 4 ≤ x ⬝ᵥ gramLeech.mulVec x := by
  have hquadSum := leech_gram_base.2.2.2.2.2.2.2.1
  have hBinj := leech_gram_base.2.2.2.2.2.2.2.2
  have hsq_pos_of_ne : ∀ z : ℤ, z ≠ 0 → 1 ≤ z * z := fun z hz => by
    have h : 1 ≤ z ∨ z ≤ -1 := by omega
    rcases h with h | h <;> nlinarith
  intro x hx
  let v : Fin 24 → ℤ := leechBasisMatᵀ.mulVec x
  have hv_ne : v ≠ 0 := fun h => hx (hBinj x h)
  have hsum_sq : 8 * (x ⬝ᵥ gramLeech.mulVec x) = ∑ c : Fin 24, (v c) ^ 2 := hquadSum x
  have hrow_sum : ∀ i : Fin 24,
      (∑ c : Fin 24, leechBasisMat i c) % 8 = if i.val = 0 then 4 else 0 := by
    intro i; fin_cases i <;> decide
  have hv_sum_mod8 : (∑ c : Fin 24, v c) % 8 = (4 * x 0) % 8 := by
    have hswap : ∑ c : Fin 24, v c = ∑ i : Fin 24, x i * (∑ c : Fin 24, leechBasisMat i c) := by
      simp only [v, Matrix.mulVec, dotProduct, Matrix.transpose_apply]
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun c _ => mul_comm _ _
    rw [hswap]
    have hdvd : (8 : ℤ) ∣ (∑ i : Fin 24, x i * (∑ c : Fin 24, leechBasisMat i c)) - 4 * x 0 := by
      have hdecomp :
          (∑ i : Fin 24, x i * (∑ c : Fin 24, leechBasisMat i c)) - 4 * x 0 =
          x 0 * ((∑ c : Fin 24, leechBasisMat 0 c) - 4) +
          ∑ i ∈ Finset.univ.erase (0 : Fin 24), x i * (∑ c : Fin 24, leechBasisMat i c) := by
        rw [← Finset.add_sum_erase _ _ (Finset.mem_univ (0 : Fin 24))]
        ring
      rw [hdecomp]
      refine dvd_add ?_ ?_
      · have h0 := hrow_sum 0
        simp only [Fin.val_zero, ↓reduceIte] at h0
        exact dvd_mul_of_dvd_right (Int.dvd_of_emod_eq_zero (by omega)) _
      · refine Finset.dvd_sum fun i hi => ?_
        have hne : i.val ≠ 0 := by
          intro hv0
          exact (Finset.mem_erase.mp hi).1 (Fin.ext hv0)
        have hi0 := hrow_sum i
        simp only [hne, ↓reduceIte] at hi0
        exact dvd_mul_of_dvd_right (Int.dvd_of_emod_eq_zero hi0) _
    omega
  have hv_mod4 : ∀ c : Fin 24,
      (v c - (x 0 + 2 * ∑ k : Fin 11,
        x ⟨k.val + 1, by omega⟩ * (if golayGenBool ⟨k.val + 1, by omega⟩ c then 1 else 0))) % 4 = 0 := by
    intro c
    have hdvd4 : (4 : ℤ) ∣
        v c - (x 0 + 2 * ∑ k : Fin 11,
          x ⟨k.val + 1, by omega⟩ * (if golayGenBool ⟨k.val + 1, by omega⟩ c then 1 else 0)) := by
      have hsplit : v c =
          leechBasisMat 0 c * x 0 +
          (∑ k : Fin 11, leechBasisMat ⟨k.val + 1, by omega⟩ c * x ⟨k.val + 1, by omega⟩) +
          (∑ j : Fin 12, leechBasisMat ⟨j.val + 12, by omega⟩ c * x ⟨j.val + 12, by omega⟩) :=
        sum_fin24_split_1_11_12 (fun i => leechBasisMat i c * x i)
      rw [hsplit]
      have hmid : ∑ k : Fin 11, leechBasisMat ⟨k.val + 1, by omega⟩ c * x ⟨k.val + 1, by omega⟩ =
          2 * ∑ k : Fin 11,
            x ⟨k.val + 1, by omega⟩ * (if golayGenBool ⟨k.val + 1, by omega⟩ c then 1 else 0) := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun k _ => ?_
        have hle : k.val + 1 ≤ 11 := by omega
        have hne0 : k.val + 1 ≠ 0 := by omega
        simp only [leechBasisMat, Matrix.of_apply, hne0, hle, ↓reduceDIte, ↓reduceIte]
        cases golayGenBool ⟨k.val + 1, by omega⟩ c <;> simp
      rw [hmid]
      have hrewrite :
          leechBasisMat 0 c * x 0 +
            2 * ∑ k : Fin 11, x ⟨k.val + 1, by omega⟩ *
              (if golayGenBool ⟨k.val + 1, by omega⟩ c then 1 else 0) +
            ∑ j : Fin 12, leechBasisMat ⟨j.val + 12, by omega⟩ c * x ⟨j.val + 12, by omega⟩ -
          (x 0 + 2 * ∑ k : Fin 11, x ⟨k.val + 1, by omega⟩ *
              (if golayGenBool ⟨k.val + 1, by omega⟩ c then 1 else 0)) =
          (leechBasisMat 0 c - 1) * x 0 +
            ∑ j : Fin 12, leechBasisMat ⟨j.val + 12, by omega⟩ c * x ⟨j.val + 12, by omega⟩ := by
        ring
      rw [hrewrite]
      refine dvd_add ?_ ?_
      · have h0c : 4 ∣ (leechBasisMat 0 c - 1) := by
          fin_cases c <;> decide
        exact dvd_mul_of_dvd_left h0c _
      · refine Finset.dvd_sum fun j _ => ?_
        have hjc : 4 ∣ leechBasisMat ⟨j.val + 12, by omega⟩ c := by
          have hne0 : j.val + 12 ≠ 0 := by omega
          have hgt11 : ¬ (j.val + 12 ≤ 11) := by omega
          simp only [leechBasisMat, Matrix.of_apply, hne0, hgt11, ↓reduceDIte, ↓reduceIte]
          split_ifs <;> decide
        exact dvd_mul_of_dvd_left hjc _
    exact Int.emod_eq_zero_of_dvd hdvd4
  suffices hge32 : 32 ≤ ∑ c : Fin 24, (v c) ^ 2 by omega
  by_cases hx0_odd : x 0 % 2 ≠ 0
  · have hv_odd : ∀ c : Fin 24, v c % 2 ≠ 0 := by
      intro c; have h := hv_mod4 c; omega
    by_cases hex3 : ∃ c : Fin 24, 9 ≤ (v c) ^ 2
    · rcases hex3 with ⟨c0, hc0⟩
      have hrest : ∀ c ∈ Finset.univ.erase c0, (1 : ℤ) ≤ (v c) ^ 2 := by
        intro c _
        have hne : v c ≠ 0 := by have := hv_odd c; omega
        simpa [sq] using hsq_pos_of_ne (v c) hne
      have hsum_ge : 9 + 23 ≤ ∑ c : Fin 24, (v c) ^ 2 := by
        rw [← Finset.add_sum_erase _ _ (Finset.mem_univ c0)]
        have h23 : (23 : ℤ) ≤ ∑ c ∈ Finset.univ.erase c0, (v c) ^ 2 := by
          calc
            (23 : ℤ) = ∑ _c ∈ Finset.univ.erase c0, (1 : ℤ) := by
              simp [Finset.card_erase_of_mem (Finset.mem_univ c0)]
            _ ≤ ∑ c ∈ Finset.univ.erase c0, (v c) ^ 2 := Finset.sum_le_sum hrest
        linarith
      omega
    · exfalso
      have hv_pm1 : ∀ c : Fin 24, v c = 1 ∨ v c = -1 := by
        intro c
        have hlt9 : v c * v c < 9 := by
          by_contra hge
          exact hex3 ⟨c, by rw [sq]; linarith⟩
        have ho := hv_odd c
        have hlo : -2 ≤ v c := by nlinarith
        have hhi : v c ≤ 2 := by nlinarith
        omega
      let y : Fin 12 → ZMod 2 := fun k =>
        if h : k.val = 0 then 0 else (x ⟨k.val, by omega⟩ : ZMod 2)
      let s : ℤ := if x 0 % 4 = 1 then 1 else -1
      have hsupp : ∀ c : Fin 24,
          v c = (if (golayGenMatᵀ.mulVec y) c ≠ 0 then -s else s) := by
        intro c
        have hy_sum : (golayGenMatᵀ.mulVec y) c =
            ((∑ k : Fin 11, x ⟨k.val + 1, by omega⟩ *
              (if golayGenBool ⟨k.val + 1, by omega⟩ c then 1 else 0) : ℤ) : ZMod 2) := by
          simp only [Matrix.mulVec, dotProduct, Matrix.transpose_apply]
          rw [Fin.sum_univ_succ]
          simp only [y, Fin.val_zero, ↓reduceDIte, mul_zero, zero_add, Int.cast_sum]
          refine Finset.sum_congr rfl fun k _ => ?_
          have hksucc : (k.succ : Fin 12) = ⟨k.val + 1, by omega⟩ := Fin.ext (by simp)
          rw [hksucc]
          have hne0 : k.val + 1 ≠ 0 := by omega
          simp only [hne0, ↓reduceDIte, golayGenMat, Matrix.of_apply, Int.cast_mul]
          cases golayGenBool ⟨k.val + 1, by omega⟩ c <;> simp [mul_comm]
        have hpar : (golayGenMatᵀ.mulVec y) c ≠ 0 ↔
            (∑ k : Fin 11, x ⟨k.val + 1, by omega⟩ *
              (if golayGenBool ⟨k.val + 1, by omega⟩ c then 1 else 0)) % 2 ≠ 0 := by
          rw [hy_sum, ne_eq, ZMod.intCast_zmod_eq_zero_iff_dvd]
          omega
        have h4 := hv_mod4 c
        rcases hv_pm1 c with h1 | hm1 <;> dsimp [s] at *
        · by_cases hx1 : x 0 % 4 = 1
          · simp only [hx1, ↓reduceIte]
            by_cases hne : (golayGenMatᵀ.mulVec y) c ≠ 0
            · exfalso; have := hpar.mp hne; omega
            · simp [hne, h1]
          · simp only [hx1, ↓reduceIte]
            by_cases hne : (golayGenMatᵀ.mulVec y) c ≠ 0
            · simp [hne, h1]
            · exfalso
              have : (∑ k : Fin 11, x ⟨k.val + 1, by omega⟩ *
                (if golayGenBool ⟨k.val + 1, by omega⟩ c then 1 else 0)) % 2 = 0 := by
                by_contra hc; exact hne (hpar.mpr hc)
              omega
        · by_cases hx1 : x 0 % 4 = 1
          · simp only [hx1, ↓reduceIte]
            by_cases hne : (golayGenMatᵀ.mulVec y) c ≠ 0
            · simp [hne, hm1]
            · exfalso
              have : (∑ k : Fin 11, x ⟨k.val + 1, by omega⟩ *
                (if golayGenBool ⟨k.val + 1, by omega⟩ c then 1 else 0)) % 2 = 0 := by
                by_contra hc; exact hne (hpar.mpr hc)
              omega
          · simp only [hx1, ↓reduceIte]
            by_cases hne : (golayGenMatᵀ.mulVec y) c ≠ 0
            · exfalso; have := hpar.mp hne; omega
            · simp [hne, hm1]
      let S := Finset.univ.filter fun c : Fin 24 => (golayGenMatᵀ.mulVec y) c ≠ 0
      have hsum_v : ∑ c : Fin 24, v c = s * (24 - 2 * (S.card : ℤ)) := by
        have hrewrite : ∑ c : Fin 24, v c =
            ∑ c : Fin 24, (s - if (golayGenMatᵀ.mulVec y) c ≠ 0 then 2 * s else 0) := by
          refine Finset.sum_congr rfl fun c _ => ?_
          rw [hsupp c]
          split_ifs <;> ring
        rw [hrewrite, Finset.sum_sub_distrib, Finset.sum_const, Finset.card_fin,
          ← Finset.sum_filter, Finset.sum_const]
        simp only [nsmul_eq_mul, S]
        ring
      have h4w : 4 ∣ S.card := (golay_code_complete_props.2.2.2 y).2.1
      rcases h4w with ⟨q, hq⟩
      have hmod8_zero : (∑ c : Fin 24, v c) % 8 = 0 := by
        rw [hsum_v, hq]
        push_cast
        have : s * (24 - 2 * (4 * (q : ℤ))) = 8 * (s * (3 - q)) := by ring
        rw [this]
        omega
      omega
  · have hx0_even : x 0 % 2 = 0 := by omega
    have hv_even : ∀ c : Fin 24, v c % 2 = 0 := by
      intro c; have h := hv_mod4 c; omega
    have hall1 : ∀ c : Fin 24, (golayGenMatᵀ.mulVec (fun _ => (1 : ZMod 2))) c = 1 := by
      intro c; fin_cases c <;> decide
    let y : Fin 12 → ZMod 2 := fun k =>
      if h : k.val = 0 then ((x 0 / 2 : ℤ) : ZMod 2)
      else ((x 0 / 2 + x ⟨k.val, by omega⟩ : ℤ) : ZMod 2)
    have hmod4_bridge : ∀ c : Fin 24,
        (golayGenMatᵀ.mulVec y) c ≠ 0 ↔ v c % 4 ≠ 0 := by
      intro c
      have hy_decomp : y = ((x 0 / 2 : ℤ) : ZMod 2) • (fun _ => (1 : ZMod 2)) +
          (fun k : Fin 12 => if h : k.val = 0 then 0 else (x ⟨k.val, by omega⟩ : ZMod 2)) := by
        ext k
        by_cases hk : k = 0
        · subst hk; simp [y]
        · simp [y, hk]
      have hy_eval : (golayGenMatᵀ.mulVec y) c =
          ((x 0 / 2 + ∑ k : Fin 11, x ⟨k.val + 1, by omega⟩ *
            (if golayGenBool ⟨k.val + 1, by omega⟩ c then 1 else 0) : ℤ) : ZMod 2) := by
        rw [hy_decomp, Matrix.mulVec_add, Matrix.mulVec_smul, Pi.add_apply, Pi.smul_apply,
          hall1 c, smul_eq_mul, mul_one, Int.cast_add]
        congr 1
        simp only [Matrix.mulVec, dotProduct, Matrix.transpose_apply]
        rw [Fin.sum_univ_succ]
        simp only [Fin.val_zero, ↓reduceDIte, mul_zero, zero_add, Int.cast_sum]
        refine Finset.sum_congr rfl fun k _ => ?_
        have hksucc : (k.succ : Fin 12) = ⟨k.val + 1, by omega⟩ := Fin.ext (by simp)
        rw [hksucc]
        have hne0 : k.val + 1 ≠ 0 := by omega
        simp only [hne0, ↓reduceDIte, golayGenMat, Matrix.of_apply, Int.cast_mul]
        cases golayGenBool ⟨k.val + 1, by omega⟩ c <;> simp [mul_comm]
      rw [hy_eval, ne_eq, ZMod.intCast_zmod_eq_zero_iff_dvd]
      have h4 := hv_mod4 c
      omega
    let S := Finset.univ.filter fun c : Fin 24 => (golayGenMatᵀ.mulVec y) c ≠ 0
    by_cases hy0 : y = 0
    · have hv_div4 : ∀ c : Fin 24, v c % 4 = 0 := by
        intro c
        have h := (hmod4_bridge c).not.mp (by simp [hy0])
        omega
      have hex_nz : ∃ c0 : Fin 24, v c0 ≠ 0 := by
        by_contra hall
        push Not at hall
        exact hv_ne (funext hall)
      rcases hex_nz with ⟨c0, hc0⟩
      by_cases hbig : 32 ≤ (v c0) ^ 2
      · calc
          (32 : ℤ) ≤ (v c0) ^ 2 := hbig
          _ ≤ ∑ c : Fin 24, (v c) ^ 2 :=
            Finset.single_le_sum (fun c _ => sq_nonneg (v c)) (Finset.mem_univ c0)
      · have hvc0_4 : (v c0) ^ 2 = 16 := by
          have h4 := hv_div4 c0
          have h1 : 4 ∣ v c0 := Int.dvd_of_emod_eq_zero h4
          rcases h1 with ⟨q, hq⟩
          rw [hq] at hc0 hbig ⊢
          have hq0 : q ≠ 0 := by intro h; simp [h] at hc0
          have hq_lt : q * q < 2 := by
            have : 16 * (q * q) < 32 := by
              have hsq : (4 * q) ^ 2 = 16 * (q * q) := by ring
              linarith
            omega
          have hlo : -1 ≤ q := by nlinarith
          have hhi : q ≤ 1 := by nlinarith
          have hqpm : q = 1 ∨ q = -1 := by omega
          rcases hqpm with rfl | rfl <;> norm_num
        have hex_c1 : ∃ c1 : Fin 24, c1 ≠ c0 ∧ v c1 ≠ 0 := by
          by_contra hnone
          push Not at hnone
          have hsum_single : ∑ c : Fin 24, v c = v c0 := by
            rw [← Finset.add_sum_erase _ _ (Finset.mem_univ c0)]
            have hrest0 : ∑ c ∈ Finset.univ.erase c0, v c = 0 :=
              Finset.sum_eq_zero fun c hc => hnone c (Finset.mem_erase.mp hc).1
            linarith
          have hmod8 : v c0 % 8 = 0 := by rw [← hsum_single, hv_sum_mod8]; omega
          have hsq4 : v c0 * v c0 = 16 := by simpa [sq] using hvc0_4
          have hlo : -4 ≤ v c0 := by nlinarith
          have hhi : v c0 ≤ 4 := by nlinarith
          have h4sq : v c0 = 4 ∨ v c0 = -4 := by
            have h4 := hv_div4 c0
            omega
          rcases h4sq with h4p | h4m <;> omega
        rcases hex_c1 with ⟨c1, hc1_ne, hc1_nz⟩
        have hvc1_16 : 16 ≤ (v c1) ^ 2 := by
          have h4 := hv_div4 c1
          have h1 : 4 ∣ v c1 := Int.dvd_of_emod_eq_zero h4
          rcases h1 with ⟨q, hq⟩
          rw [hq] at hc1_nz ⊢
          have hq0 : q ≠ 0 := by intro h; simp [h] at hc1_nz
          have hq1 : 1 ≤ q * q := hsq_pos_of_ne q hq0
          have hsq : (4 * q) ^ 2 = 16 * (q * q) := by ring
          linarith
        have hpair : (v c0) ^ 2 + (v c1) ^ 2 ≤ ∑ c : Fin 24, (v c) ^ 2 := by
          have hsub : ({c0, c1} : Finset (Fin 24)) ⊆ Finset.univ := Finset.subset_univ _
          calc
            (v c0) ^ 2 + (v c1) ^ 2
                = ∑ c ∈ ({c0, c1} : Finset (Fin 24)), (v c) ^ 2 := by
                  rw [Finset.sum_pair hc1_ne.symm]
            _ ≤ ∑ c : Fin 24, (v c) ^ 2 :=
                  Finset.sum_le_sum_of_subset_of_nonneg hsub fun c _ _ => sq_nonneg (v c)
        linarith
    · have hS8 : 8 ≤ S.card := (golay_code_complete_props.2.2.2 y).2.2.1 hy0
      have hS4 : ∀ c ∈ S, (4 : ℤ) ≤ (v c) ^ 2 := by
        intro c hc
        have hne4 : v c % 4 ≠ 0 := (hmod4_bridge c).mp (Finset.mem_filter.mp hc).2
        have he := hv_even c
        have hne0 : v c ≠ 0 := by omega
        have hge2 : 2 ≤ v c ∨ v c ≤ -2 := by omega
        rcases hge2 with hp | hm
        · have : 4 ≤ v c * v c := by nlinarith
          simpa [sq] using this
        · have : 4 ≤ v c * v c := by nlinarith
          simpa [sq] using this
      calc
        (32 : ℤ) ≤ (S.card : ℤ) * 4 := by omega
        _ = ∑ _c ∈ S, (4 : ℤ) := by rw [Finset.sum_const, nsmul_eq_mul]
        _ ≤ ∑ c ∈ S, (v c) ^ 2 := Finset.sum_le_sum hS4
        _ ≤ ∑ c : Fin 24, (v c) ^ 2 :=
            Finset.sum_le_sum_of_subset_of_nonneg (Finset.subset_univ S)
              fun c _ _ => sq_nonneg (v c)

private theorem leech_unimodular_posdef_and_zero_norm2 :
    (8 : ℤ) • gramLeech = leechBasisMat * leechBasisMatᵀ ∧
    gramLeech * gramLeechInv = 1 ∧
    gramLeechInv * gramLeech = 1 ∧
    gramLeech.det = 1 ∧
    gramLeech.IsSymm ∧
    (∀ i : Fin 24, 2 ∣ gramLeech i i) ∧
    (∀ x : Fin 24 → ℤ, 2 ∣ x ⬝ᵥ gramLeech.mulVec x) ∧
    (∀ x : Fin 24 → ℤ, x ≠ 0 → 0 < x ⬝ᵥ gramLeech.mulVec x) ∧
    (∀ x : Fin 24 → ℤ, x ≠ 0 → 4 ≤ x ⬝ᵥ gramLeech.mulVec x) := by
  have hpos : ∀ x : Fin 24 → ℤ, x ≠ 0 → 0 < x ⬝ᵥ gramLeech.mulVec x :=
    fun x hx => by have := leech_no_norm2 x hx; omega
  exact ⟨leech_gram_base.1, leech_gram_base.2.1, leech_gram_base.2.2.1, leech_gram_base.2.2.2.1,
    leech_gram_base.2.2.2.2.1, leech_gram_base.2.2.2.2.2.1, leech_gram_base.2.2.2.2.2.2.1,
    hpos, leech_no_norm2⟩

private theorem conway_null_weyl_and_leech_roots :
    ii251Pair 0 0 (-1) 0 0 (-1) = 0 ∧
    (∀ lam : Fin 24 → ℤ,
      ii251Pair lam 1 (conwayLeechRootV lam) lam 1 (conwayLeechRootV lam) = 2 ∧
      ii251Pair 0 0 (-1) lam 1 (conwayLeechRootV lam) = -1) ∧
    (∀ lam mu : Fin 24 → ℤ,
      2 * ii251Pair lam 1 (conwayLeechRootV lam) mu 1 (conwayLeechRootV mu) =
        4 - (lam - mu) ⬝ᵥ gramLeech.mulVec (lam - mu)) ∧
    (∀ lam mu : Fin 24 → ℤ, lam ≠ mu →
      ii251Pair lam 1 (conwayLeechRootV lam) mu 1 (conwayLeechRootV mu) ≤ 0) := by
  have hSymm := leech_unimodular_posdef_and_zero_norm2.2.2.2.2.1
  have hEven := leech_unimodular_posdef_and_zero_norm2.2.2.2.2.2.2.1
  have hN2 := leech_unimodular_posdef_and_zero_norm2.2.2.2.2.2.2.2.2
  have hbilin : ∀ lam mu : Fin 24 → ℤ,
      (lam - mu) ⬝ᵥ gramLeech.mulVec (lam - mu) =
        lam ⬝ᵥ gramLeech.mulVec lam + mu ⬝ᵥ gramLeech.mulVec mu -
          2 * (lam ⬝ᵥ gramLeech.mulVec mu) := by
    intro lam mu
    have hcomm : mu ⬝ᵥ gramLeech.mulVec lam = lam ⬝ᵥ gramLeech.mulVec mu := by
      calc
        mu ⬝ᵥ gramLeech.mulVec lam = (gramLeechᵀ.mulVec mu) ⬝ᵥ lam := by
          rw [Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose]
        _ = (gramLeech.mulVec mu) ⬝ᵥ lam := by rw [hSymm.eq]
        _ = lam ⬝ᵥ gramLeech.mulVec mu := dotProduct_comm _ _
    rw [Matrix.mulVec_sub, sub_dotProduct, dotProduct_sub, dotProduct_sub, hcomm]
    ring
  have hangle : ∀ lam mu : Fin 24 → ℤ,
      2 * ii251Pair lam 1 (conwayLeechRootV lam) mu 1 (conwayLeechRootV mu) =
        4 - (lam - mu) ⬝ᵥ gramLeech.mulVec (lam - mu) := by
    intro lam mu
    unfold ii251Pair conwayLeechRootV
    have hl : 2 * ((lam ⬝ᵥ gramLeech.mulVec lam) / 2) = lam ⬝ᵥ gramLeech.mulVec lam :=
      Int.mul_ediv_cancel' (hEven lam)
    have hm : 2 * ((mu ⬝ᵥ gramLeech.mulVec mu) / 2) = mu ⬝ᵥ gramLeech.mulVec mu :=
      Int.mul_ediv_cancel' (hEven mu)
    rw [hbilin lam mu]
    linarith
  refine ⟨by simp [ii251Pair], ?_, hangle, ?_⟩
  · intro lam
    refine ⟨?_, ?_⟩
    · have h := hangle lam lam
      simp only [sub_self, Matrix.mulVec_zero, dotProduct_zero, sub_zero] at h
      omega
    · simp [ii251Pair]
  · intro lam mu hne
    have hdiff : lam - mu ≠ 0 := sub_ne_zero.mpr hne
    have h4 := hN2 (lam - mu) hdiff
    have h := hangle lam mu
    omega

private theorem d4_triality_e4_theta_and_j_identities :
    -- (1) Complete all-shell algebraic Spin(8) triality bijections D₄ + v ≃ D₄ + s ≃ D₄ + c and E₈ coset gluing
    ((∀ x : Fin 4 → ℤ,
      (x 0 + x 1 + x 2 + x 3) % 2 ≠ 0 →
      (∀ i : Fin 4, trialityVToS x i % 2 ≠ 0) ∧
      (trialityVToS x 0 + trialityVToS x 1 + trialityVToS x 2 + trialityVToS x 3) % 4 = 0 ∧
      normSq4 (trialityVToS x) = 4 * normSq4 x) ∧
     (∀ x : Fin 4 → ℤ, trialityVToS (trialityVToS x) = (4 : ℤ) • x) ∧
     (∀ y : Fin 4 → ℤ, isDoubledD4SpinS y →
      (∀ i : Fin 4, 4 ∣ trialityVToS y i) ∧
      let x : Fin 4 → ℤ := fun i => trialityVToS y i / 4
      (x 0 + x 1 + x 2 + x 3) % 2 ≠ 0 ∧
      trialityVToS x = y ∧
      4 * normSq4 x = normSq4 y) ∧
     (∀ y : Fin 4 → ℤ, trialitySToC (trialitySToC y) = y) ∧
     (∀ y : Fin 4 → ℤ, normSq4 (trialitySToC y) = normSq4 y) ∧
     (∀ y : Fin 4 → ℤ, isDoubledD4SpinS y ↔ isDoubledD4SpinC (trialitySToC y)) ∧
     (∀ v : Vec8,
      (isDoubledE8Vec v = true ↔
        (isDoubledD4Zero (vec8Left v) ∧ isDoubledD4Zero (vec8Right v)) ∨
        (isDoubledD4Vec (vec8Left v) ∧ isDoubledD4Vec (vec8Right v)) ∨
        (isDoubledD4SpinS (vec8Left v) ∧ isDoubledD4SpinS (vec8Right v)) ∨
        (isDoubledD4SpinC (vec8Left v) ∧ isDoubledD4SpinC (vec8Right v))) ∧
      normSq8 v = normSq4 (vec8Left v) + normSq4 (vec8Right v))) ∧
    -- (2) Unfactored 4D direct low-shell counts (n ≤ 3 / n ≤ 2) match 2D×2D r₂-convolved series (n ≤ 8 / n ≤ 7)
    ((∀ n : Fin 4, (d4DirectShellCount n.val : ℤ) = d4ThetaCoeff n.val) ∧
     (∀ n : Fin 3, (d4SpinorDirectShellCount n.val : ℤ) = d4SpinorSCoeff n.val) ∧
     (List.range 9).map d4ThetaCoeff = [1, 24, 24, 96, 24, 144, 96, 192, 24] ∧
     (List.range 8).map d4SpinorSCoeff = [8, 32, 48, 64, 104, 96, 112, 192] ∧
     (List.range 8).map d4VecCosetCoeff = (List.range 8).map d4SpinorSCoeff ∧
     (List.range 8).map d4SpinorCCoeff = (List.range 8).map d4SpinorSCoeff) ∧
    -- (3) Exact Θ_{D₄}² + 3 q Θ_{D₄, s}² = E₄ through q⁸
    (let thD4 := (List.range 9).map d4ThetaCoeff
     let thD4s := (List.range 8).map d4SpinorSCoeff
     let e4 := (List.range 9).map e4Coeff
     let d4Sq := polyMul thD4 thD4 8
     let d4sSq := 0 :: polyMul thD4s thD4s 7
     List.zipWith (fun a b => a + 3 * b) d4Sq d4sSq = e4 ∧
     e4.take 4 = [1, 240, 2160, 6720]) ∧
    -- (4) Truncated univariate series Δ = q ∏ (1 - qⁿ)²⁴, E₄³ - 720 Δ, and (j - 744) Δ = E₄³ - 744 Δ through q⁵
    (let e4 := (List.range 9).map e4Coeff
     let e4Cube := polyMul (polyMul e4 e4 8) e4 8
     let delta := deltaSeries 8
     let sLeech := List.zipWith (fun a b => a - 720 * b) e4Cube delta
     delta.take 8 = [0, 1, -24, 252, -1472, 4830, -6048, -16744] ∧
     sLeech.take 6 = [1, 0, 196560, 16773120, 398034000, 4629381120] ∧
     polyMul jMinus744First6 (eulerProd24 5) 5 =
       List.zipWith (fun a b => a - 744 * b) (e4Cube.take 6) (delta.take 6)) := by
  have htri1 : ∀ x : Fin 4 → ℤ,
      (x 0 + x 1 + x 2 + x 3) % 2 ≠ 0 →
      (∀ i : Fin 4, trialityVToS x i % 2 ≠ 0) ∧
      (trialityVToS x 0 + trialityVToS x 1 + trialityVToS x 2 + trialityVToS x 3) % 4 = 0 ∧
      normSq4 (trialityVToS x) = 4 * normSq4 x := by
    intro x hodd
    refine ⟨?_, ?_, ?_⟩
    · intro i; fin_cases i <;> simp [trialityVToS] <;> omega
    · simp only [trialityVToS, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      have h4 : (x 0 + x 1 + x 2 + x 3) + (x 0 + x 1 - x 2 - x 3) +
          (x 0 - x 1 + x 2 - x 3) + (x 0 - x 1 - x 2 + x 3) = 4 * x 0 := by ring
      omega
    · simp only [normSq4, Fin.sum_univ_four, trialityVToS, Matrix.cons_val_zero,
        Matrix.cons_val_one, Matrix.cons_val]
      ring
  have htri2 : ∀ x : Fin 4 → ℤ, trialityVToS (trialityVToS x) = (4 : ℤ) • x := by
    intro x
    ext i
    fin_cases i <;> simp [trialityVToS] <;> ring
  have htri_surj : ∀ y : Fin 4 → ℤ, isDoubledD4SpinS y →
      (∀ i : Fin 4, 4 ∣ trialityVToS y i) ∧
      let x : Fin 4 → ℤ := fun i => trialityVToS y i / 4
      (x 0 + x 1 + x 2 + x 3) % 2 ≠ 0 ∧
      trialityVToS x = y ∧
      4 * normSq4 x = normSq4 y := by
    intro y ⟨hodd, hsum4⟩
    have hy0 := hodd 0; have hy1 := hodd 1; have hy2 := hodd 2; have hy3 := hodd 3
    have hdvd : ∀ i : Fin 4, 4 ∣ trialityVToS y i := by
      intro i
      fin_cases i <;> simp [trialityVToS] <;> exact Int.dvd_of_emod_eq_zero (by omega)
    let x : Fin 4 → ℤ := fun i => trialityVToS y i / 4
    have h4x : ∀ i : Fin 4, 4 * x i = trialityVToS y i := fun i => Int.mul_ediv_cancel' (hdvd i)
    have hx_sum : x 0 + x 1 + x 2 + x 3 = y 0 := by
      have h0 := h4x 0; have h1 := h4x 1; have h2 := h4x 2; have h3 := h4x 3
      simp only [trialityVToS, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
        at h0 h1 h2 h3
      omega
    have hx_odd : (x 0 + x 1 + x 2 + x 3) % 2 ≠ 0 := by rw [hx_sum]; exact hy0
    have hinv : trialityVToS x = y := by
      have hscale : ∀ u : Fin 4 → ℤ, trialityVToS ((4 : ℤ) • u) = (4 : ℤ) • trialityVToS u := by
        intro u; ext i; fin_cases i <;> simp [trialityVToS] <;> ring
      have h4eq : (4 : ℤ) • x = trialityVToS y := by ext i; exact h4x i
      have h4tri : (4 : ℤ) • trialityVToS x = (4 : ℤ) • y := by
        rw [← hscale, h4eq, htri2]
      ext i
      have hi := congrFun h4tri i
      simp only [Pi.smul_apply, smul_eq_mul] at hi
      omega
    have hnorm : 4 * normSq4 x = normSq4 y := by
      have h := (htri1 x hx_odd).2.2
      rw [hinv] at h
      exact h.symm
    exact ⟨hdvd, hx_odd, hinv, hnorm⟩
  have hsc_invol : ∀ y : Fin 4 → ℤ, trialitySToC (trialitySToC y) = y := by
    intro y; ext i; fin_cases i <;> simp [trialitySToC]
  have hsc_norm : ∀ y : Fin 4 → ℤ, normSq4 (trialitySToC y) = normSq4 y := by
    intro y
    simp only [normSq4, Fin.sum_univ_four, trialitySToC, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val]
    ring
  have hsc_coset : ∀ y : Fin 4 → ℤ, isDoubledD4SpinS y ↔ isDoubledD4SpinC (trialitySToC y) := by
    intro y
    unfold isDoubledD4SpinS isDoubledD4SpinC
    constructor
    · rintro ⟨hodd, hsum4⟩
      have hy3 := hodd 3
      refine ⟨fun i => ?_, ?_⟩
      · fin_cases i <;> simp [trialitySToC]
        · have := hodd 0; omega
        · have := hodd 1; omega
        · have := hodd 2; omega
        · omega
      · simp only [trialitySToC, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
        omega
    · rintro ⟨hodd, hsum2⟩
      have hy3 : (-y 3) % 2 ≠ 0 := by simpa [trialitySToC] using hodd 3
      refine ⟨fun i => ?_, ?_⟩
      · fin_cases i
        · simpa [trialitySToC] using hodd 0
        · simpa [trialitySToC] using hodd 1
        · simpa [trialitySToC] using hodd 2
        · change y 3 % 2 ≠ 0
          omega
      · simp only [trialitySToC, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val] at hsum2
        omega
  have he8_glue : ∀ v : Vec8,
      (isDoubledE8Vec v = true ↔
        (isDoubledD4Zero (vec8Left v) ∧ isDoubledD4Zero (vec8Right v)) ∨
        (isDoubledD4Vec (vec8Left v) ∧ isDoubledD4Vec (vec8Right v)) ∨
        (isDoubledD4SpinS (vec8Left v) ∧ isDoubledD4SpinS (vec8Right v)) ∨
        (isDoubledD4SpinC (vec8Left v) ∧ isDoubledD4SpinC (vec8Right v))) ∧
      normSq8 v = normSq4 (vec8Left v) + normSq4 (vec8Right v) := by
    intro v
    have hnorm : normSq8 v = normSq4 (vec8Left v) + normSq4 (vec8Right v) := by
      simp only [normSq8, dot8, normSq4, Fin.sum_univ_four, vec8Left, vec8Right,
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      ring
    refine ⟨?_, hnorm⟩
    simp only [isDoubledE8Vec, sum8, Bool.and_eq_true, Bool.or_eq_true, beq_iff_eq, bne_iff_ne,
      isDoubledD4Zero, isDoubledD4Vec, isDoubledD4SpinS, isDoubledD4SpinC, vec8Left, vec8Right,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    constructor
    · rintro ⟨hpar, hsum⟩
      rcases hpar with hev | hodd
      · have hL : ∀ i : Fin 4, (![v.x0, v.x1, v.x2, v.x3] : Fin 4 → ℤ) i % 2 = 0 := by
          intro i; fin_cases i <;> simp [hev]
        have hR : ∀ i : Fin 4, (![v.x4, v.x5, v.x6, v.x7] : Fin 4 → ℤ) i % 2 = 0 := by
          intro i; fin_cases i <;> simp [hev]
        by_cases hL0 : (v.x0 + v.x1 + v.x2 + v.x3) % 4 = 0
        · exact Or.inl ⟨⟨hL, hL0⟩, ⟨hR, by omega⟩⟩
        · exact Or.inr (Or.inl ⟨⟨hL, by omega⟩, ⟨hR, by omega⟩⟩)
      · have hL : ∀ i : Fin 4, (![v.x0, v.x1, v.x2, v.x3] : Fin 4 → ℤ) i % 2 ≠ 0 := by
          intro i; fin_cases i <;> simp [hodd]
        have hR : ∀ i : Fin 4, (![v.x4, v.x5, v.x6, v.x7] : Fin 4 → ℤ) i % 2 ≠ 0 := by
          intro i; fin_cases i <;> simp [hodd]
        by_cases hL0 : (v.x0 + v.x1 + v.x2 + v.x3) % 4 = 0
        · exact Or.inr (Or.inr (Or.inl ⟨⟨hL, hL0⟩, ⟨hR, by omega⟩⟩))
        · exact Or.inr (Or.inr (Or.inr ⟨⟨hL, by omega⟩, ⟨hR, by omega⟩⟩))
    · intro h
      rcases h with ⟨⟨hL, sL⟩, ⟨hR, sR⟩⟩ | ⟨⟨hL, sL⟩, ⟨hR, sR⟩⟩ | ⟨⟨hL, sL⟩, ⟨hR, sR⟩⟩ | ⟨⟨hL, sL⟩, ⟨hR, sR⟩⟩
      · refine ⟨Or.inl ⟨⟨⟨⟨⟨⟨⟨hL 0, hL 1⟩, hL 2⟩, hL 3⟩, hR 0⟩, hR 1⟩, hR 2⟩, hR 3⟩, by omega⟩
      · refine ⟨Or.inl ⟨⟨⟨⟨⟨⟨⟨hL 0, hL 1⟩, hL 2⟩, hL 3⟩, hR 0⟩, hR 1⟩, hR 2⟩, hR 3⟩, by omega⟩
      · refine ⟨Or.inr ⟨⟨⟨⟨⟨⟨⟨hL 0, hL 1⟩, hL 2⟩, hL 3⟩, hR 0⟩, hR 1⟩, hR 2⟩, hR 3⟩, by omega⟩
      · refine ⟨Or.inr ⟨⟨⟨⟨⟨⟨⟨hL 0, hL 1⟩, hL 2⟩, hL 3⟩, hR 0⟩, hR 1⟩, hR 2⟩, hR 3⟩, by omega⟩
  have hd4_direct : ∀ n : Fin 4, (d4DirectShellCount n.val : ℤ) = d4ThetaCoeff n.val := by
    intro n; fin_cases n <;> decide
  have hd4s_direct : ∀ n : Fin 3, (d4SpinorDirectShellCount n.val : ℤ) = d4SpinorSCoeff n.val := by
    intro n; fin_cases n <;> decide
  refine ⟨⟨htri1, htri2, htri_surj, hsc_invol, hsc_norm, hsc_coset, he8_glue⟩,
    ⟨hd4_direct, hd4s_direct, by decide, by decide, by decide, by decide⟩,
    ⟨by decide, by decide⟩, ⟨by decide, by decide, by decide⟩⟩

/-- **Headline Theorem 3 (`E₁₀` Weyl Vector, Golay `𝒢₂₄`, Leech `Λ₂₄`, Conway Null `ρ_{25, 1}`, and `D₄` Triality `E₄` Gluing):**
    Proves the exact `E₁₀` Weyl vector `ρ_{E₁₀} = [30, 61, 93, 126, 160, 195, 231, 153, 76, 115]`
    (`⟨ρ_{E₁₀}, α_i⟩ = -1`, `ρ² = -1240 < 0`) and exact finite-covolume simplex vertex norm vector
    `[0, -2, -6, -12, -20, -30, -42, -18, -4, -10]` via `G_{E₁₀}⁻¹`, the self-orthogonal full-rank
    extended binary Golay code `𝒢₂₄` (`4,096` words with exact weight distribution
    `{0: 1, 8: 759, 12: 2576, 16: 759, 24: 1}`, minimum nonzero weight `8`, all weights divisible by `4`),
    the exact `24 × 24` Leech lattice `G_{Λ₂₄}` (`det = +1`, explicit integer inverse `G_{Λ₂₄} * G_{Λ₂₄}⁻¹ = 1`,
    even quadratic form, strictly positive definite, and unconditional algebraic `N₂(Λ₂₄) = 0` for all
    nonzero `x ∈ ℤ²⁴`), Conway's strictly null Weyl vector `ρ_{25, 1} = (0 | 0, -1)` in `Λ₂₄ ⊕ U`
    (`ρ² = 0`, `r_λ² = 2`, `⟨ρ, r_λ⟩ = -1`, `2 ⟨r_λ, r_μ⟩ = 4 - ‖λ - μ‖² ≤ 0` for all `λ ≠ μ`),
    complete all-shell `Spin(8)` triality bijections `D₄ + v ≃ D₄ + s ≃ D₄ + c` (both directions
    and norm preservation) plus exact all-shell `E₈` coset gluing over `D₄ × D₄`, exact agreement of
    unfactored 4D direct shell enumeration (`n ≤ 3` for `D₄`, `n ≤ 2` for `D₄ + s`) with exact 2D×2D
    `r₂`-convolution (`n ≤ 8` for `D₄`, `n ≤ 7` for `D₄ + v, D₄ + s, D₄ + c`), truncated gluing
    `Θ_{D₄}² + 3 q Θ_{D₄, s}² = E₄` through `q⁸`, and truncated univariate integer series identities
    for `Δ = q ∏ (1 - qⁿ)²⁴`, `E₄³ - 720 Δ` (matching `N₀ = 1` and unconditional `N₂(Λ₂₄) = 0`), and
    `(j - 744) Δ = E₄³ - 744 Δ` through `q⁵` (equality of `E₄³ - 720 Δ` with `Θ_{Λ₂₄}` at `q²` and
    higher shells, modularity in `M₁₂(SL₂(ℤ))`, and the bivariate Borcherds denominator identity are
    not proved in Lean). -/
theorem thm_eubg_e10_weyl_vector_leech_conway_null_and_d4_triality_e4_gluing :
    -- (1) Exact E₁₀ Weyl vector (ρ² = -1240) and finite-covolume simplex vertices via G_{E₁₀}⁻¹
    (gramE10 * gramE10Inv = 1 ∧
     gramE10.mulVec weylRhoE10 = (fun _ => -1) ∧
     weylRhoE10 ⬝ᵥ gramE10.mulVec weylRhoE10 = -1240 ∧
     (∀ k j : Fin 10, (gramE10.mulVec (simplexVertexE10 k)) j = if j = k then -1 else 0) ∧
     (∀ k : Fin 10, simplexVertexE10 k ⬝ᵥ gramE10.mulVec (simplexVertexE10 k) = gramE10Inv k k) ∧
     (fun k : Fin 10 => gramE10Inv k k) = ![0, -2, -6, -12, -20, -30, -42, -18, -4, -10] ∧
     gramE10Inv 0 0 = 0 ∧
     (∀ k : Fin 10, k ≠ 0 → gramE10Inv k k < 0)) ∧
    -- (2) Extended binary Golay code 𝒢₂₄ (self-orthogonal, full rank 12, exact weight distribution)
    (golayGenMat * golayGenMatᵀ = 0 ∧
     (∀ x y : Fin 12 → ZMod 2, golayGenMatᵀ.mulVec x = golayGenMatᵀ.mulVec y → x = y) ∧
     golayHistTree 12 (le_refl 12) zeroBits24 = ⟨1, 759, 2576, 759, 1, 0⟩ ∧
     (∀ x : Fin 12 → ZMod 2,
       let w := (Finset.univ.filter fun c : Fin 24 => (golayGenMatᵀ.mulVec x) c ≠ 0).card
       (w = 0 ∨ w = 8 ∨ w = 12 ∨ w = 16 ∨ w = 24) ∧
       4 ∣ w ∧
       (x ≠ 0 → 8 ≤ w) ∧
       (2 * (w : ℤ) - 24) % 8 = 0)) ∧
    -- (3) Exact 24 × 24 Leech lattice (det +1, explicit inverse, even, pos-def, N₂ = 0) & Conway null ρ
    ((8 : ℤ) • gramLeech = leechBasisMat * leechBasisMatᵀ ∧
     gramLeech * gramLeechInv = 1 ∧
     gramLeechInv * gramLeech = 1 ∧
     gramLeech.det = 1 ∧
     gramLeech.IsSymm ∧
     (∀ i : Fin 24, 2 ∣ gramLeech i i) ∧
     (∀ x : Fin 24 → ℤ, 2 ∣ x ⬝ᵥ gramLeech.mulVec x) ∧
     (∀ x : Fin 24 → ℤ, x ≠ 0 → 0 < x ⬝ᵥ gramLeech.mulVec x) ∧
     (∀ x : Fin 24 → ℤ, x ≠ 0 → 4 ≤ x ⬝ᵥ gramLeech.mulVec x) ∧
     ii251Pair 0 0 (-1) 0 0 (-1) = 0 ∧
     (∀ lam : Fin 24 → ℤ,
       ii251Pair lam 1 (conwayLeechRootV lam) lam 1 (conwayLeechRootV lam) = 2 ∧
       ii251Pair 0 0 (-1) lam 1 (conwayLeechRootV lam) = -1) ∧
     (∀ lam mu : Fin 24 → ℤ,
       2 * ii251Pair lam 1 (conwayLeechRootV lam) mu 1 (conwayLeechRootV mu) =
         4 - (lam - mu) ⬝ᵥ gramLeech.mulVec (lam - mu)) ∧
     (∀ lam mu : Fin 24 → ℤ, lam ≠ mu →
       ii251Pair lam 1 (conwayLeechRootV lam) mu 1 (conwayLeechRootV mu) ≤ 0)) ∧
    -- (4) Complete all-shell Spin(8) triality bijections, E₈ coset gluing, E₄, Δ, E₄³ - 720 Δ, and (j - 744) Δ
    (((∀ x : Fin 4 → ℤ,
       (x 0 + x 1 + x 2 + x 3) % 2 ≠ 0 →
       (∀ i : Fin 4, trialityVToS x i % 2 ≠ 0) ∧
       (trialityVToS x 0 + trialityVToS x 1 + trialityVToS x 2 + trialityVToS x 3) % 4 = 0 ∧
       normSq4 (trialityVToS x) = 4 * normSq4 x) ∧
      (∀ x : Fin 4 → ℤ, trialityVToS (trialityVToS x) = (4 : ℤ) • x) ∧
      (∀ y : Fin 4 → ℤ, isDoubledD4SpinS y →
       (∀ i : Fin 4, 4 ∣ trialityVToS y i) ∧
       let x : Fin 4 → ℤ := fun i => trialityVToS y i / 4
       (x 0 + x 1 + x 2 + x 3) % 2 ≠ 0 ∧
       trialityVToS x = y ∧
       4 * normSq4 x = normSq4 y) ∧
      (∀ y : Fin 4 → ℤ, trialitySToC (trialitySToC y) = y) ∧
      (∀ y : Fin 4 → ℤ, normSq4 (trialitySToC y) = normSq4 y) ∧
      (∀ y : Fin 4 → ℤ, isDoubledD4SpinS y ↔ isDoubledD4SpinC (trialitySToC y)) ∧
      (∀ v : Vec8,
       (isDoubledE8Vec v = true ↔
         (isDoubledD4Zero (vec8Left v) ∧ isDoubledD4Zero (vec8Right v)) ∨
         (isDoubledD4Vec (vec8Left v) ∧ isDoubledD4Vec (vec8Right v)) ∨
         (isDoubledD4SpinS (vec8Left v) ∧ isDoubledD4SpinS (vec8Right v)) ∨
         (isDoubledD4SpinC (vec8Left v) ∧ isDoubledD4SpinC (vec8Right v))) ∧
       normSq8 v = normSq4 (vec8Left v) + normSq4 (vec8Right v))) ∧
     ((∀ n : Fin 4, (d4DirectShellCount n.val : ℤ) = d4ThetaCoeff n.val) ∧
      (∀ n : Fin 3, (d4SpinorDirectShellCount n.val : ℤ) = d4SpinorSCoeff n.val) ∧
      (List.range 9).map d4ThetaCoeff = [1, 24, 24, 96, 24, 144, 96, 192, 24] ∧
      (List.range 8).map d4SpinorSCoeff = [8, 32, 48, 64, 104, 96, 112, 192] ∧
      (List.range 8).map d4VecCosetCoeff = (List.range 8).map d4SpinorSCoeff ∧
      (List.range 8).map d4SpinorCCoeff = (List.range 8).map d4SpinorSCoeff) ∧
     (let thD4 := (List.range 9).map d4ThetaCoeff
      let thD4s := (List.range 8).map d4SpinorSCoeff
      let e4 := (List.range 9).map e4Coeff
      let d4Sq := polyMul thD4 thD4 8
      let d4sSq := 0 :: polyMul thD4s thD4s 7
      List.zipWith (fun a b => a + 3 * b) d4Sq d4sSq = e4 ∧
      e4.take 4 = [1, 240, 2160, 6720]) ∧
     (let e4 := (List.range 9).map e4Coeff
      let e4Cube := polyMul (polyMul e4 e4 8) e4 8
      let delta := deltaSeries 8
      let sLeech := List.zipWith (fun a b => a - 720 * b) e4Cube delta
      delta.take 8 = [0, 1, -24, 252, -1472, 4830, -6048, -16744] ∧
      sLeech.take 6 = [1, 0, 196560, 16773120, 398034000, 4629381120] ∧
      polyMul jMinus744First6 (eulerProd24 5) 5 =
        List.zipWith (fun a b => a - 744 * b) (e4Cube.take 6) (delta.take 6))) := by
  exact ⟨⟨gramE10_mul_inv.1, e10_weyl_and_simplex_vertices.1, e10_weyl_and_simplex_vertices.2.1,
      e10_weyl_and_simplex_vertices.2.2.1, e10_weyl_and_simplex_vertices.2.2.2.1,
      e10_weyl_and_simplex_vertices.2.2.2.2.1, e10_weyl_and_simplex_vertices.2.2.2.2.2.1,
      e10_weyl_and_simplex_vertices.2.2.2.2.2.2⟩,
    golay_code_complete_props,
    ⟨leech_unimodular_posdef_and_zero_norm2.1, leech_unimodular_posdef_and_zero_norm2.2.1,
      leech_unimodular_posdef_and_zero_norm2.2.2.1, leech_unimodular_posdef_and_zero_norm2.2.2.2.1,
      leech_unimodular_posdef_and_zero_norm2.2.2.2.2.1,
      leech_unimodular_posdef_and_zero_norm2.2.2.2.2.2.1,
      leech_unimodular_posdef_and_zero_norm2.2.2.2.2.2.2.1,
      leech_unimodular_posdef_and_zero_norm2.2.2.2.2.2.2.2.1,
      leech_unimodular_posdef_and_zero_norm2.2.2.2.2.2.2.2.2,
      conway_null_weyl_and_leech_roots.1, conway_null_weyl_and_leech_roots.2.1,
      conway_null_weyl_and_leech_roots.2.2.1, conway_null_weyl_and_leech_roots.2.2.2⟩,
    d4_triality_e4_theta_and_j_identities⟩

end E10UnimodularParentE6A2FoldingAndBorcherdsGluing
end Vibe
