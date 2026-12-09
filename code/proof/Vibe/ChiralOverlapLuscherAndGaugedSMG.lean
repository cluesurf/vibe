module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.BigOperators.Ring.Finset
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D `D_4` Neuberger Overlap Index, Luscher Chiral Measure Curvature, and Gauged `SU(2) x Spin(7)` SMG

Scope: Five constructive algebraic, spectral, geometric, and symplectic theorems pairing with the
4D `D_4` Neuberger overlap, Luscher Berry curvature, and simultaneously dynamically gauged
`SU(2) x Spin(7)` unquenched chiral SMG engine (`code/compute/physics/chiral-overlap-luscher-smg-rust/`)
and independent TypeScript cross-parity verifier (`test/verify/chiral-overlap-luscher-measure-and-gauged-smg.ts`):
(1) Exact Neuberger overlap `gamma_5`-Hermiticity, exact Ginsparg-Wilson relation
`gamma_5 D_ov + D_ov gamma_5 = a D_ov gamma_5 D_ov`, exact Luscher modified chiral generator
`gamma_hat_5 = gamma_5 (I - a D_ov) = -S` (`gamma_hat_5^2 = I`, `D_ov gamma_hat_5 + gamma_5 D_ov = 0`),
and exact chiral projector idempotency and block intertwining `P_- D_ov = D_ov P_hat_+`;
(2) Exact Luscher Atiyah-Singer index trace identities `Tr(P_hat_+ - P_+) = (1/2) Tr(gamma_hat_5 - gamma_5)`,
exact zero-mode chirality alignment (`D_ov v = 0 -> gamma_hat_5 v = gamma_5 v`), exact `2/a`-doubler
chirality reversal, integer index parity `2 | sum_i s_i` for any even-dimensional `+-1` sign spectrum,
and explicit `Q_top in {-1, 0, +1}` witness realization;
(3) Exact Luscher Berry curvature `F(P, d1P, d2P) = i Tr(P [d1P, d2P])` antisymmetry, strict reality
for arbitrary Hermitian `(P, d1P, d2P)`, exact unitary gauge invariance, complementary-chirality sign
reversal `F(1 - P, -d1P, -d2P) = -F(P, d1P, d2P)` (vector-like cancellation), and exact algebraic
anomaly cancellation for 2D `3-4-5-0` and the full 16-Weyl Standard Model hypercharge representation
(`sum q = 0`, `sum q^3 = 0`) vs anomalous Weyl controls;
(4) Exact `SU(2)` quaternion group closure, exact Wilson plaquette gauge invariance
`(1/2) Re Tr(U'_{01} U'_{12} U'_{23} U'_{30}) = (1/2) Re Tr(U_{01} U_{12} U_{23} U_{30})`,
exact `2n x 2n` gauged Kramers symmetry and non-negative paired determinant product, and `U(2)`
sign-problem negative control;
(5) Exact coupled symplectic leapfrog time-reversibility and unit Jacobian volume preservation for
simultaneous gauge + rotor + fermion HMC, paired with exact `Spin(7)` `Z_2^3` vanishing of all
`28 = C(8, 2)` Majorana bilinears vs Golterman-Shamir explicit breaking.

Does not prove: Existence of an infinite-volume (`L -> infinity`) or continuum (`a -> 0+`)
3+1D non-Abelian chiral lattice gauge theory, non-perturbative existence of a local Luscher gauge
measure current for general non-Abelian groups on infinite lattices (which remains Tier C open),
or dynamical 3+1D composite mirror bound-state decoupling.

Five public headline theorems:
1. `Vibe.ChiralOverlapLuscherAndGaugedSMG.thm_colg_overlap_ginsparg_wilson_and_luscher_chiral_algebra`
2. `Vibe.ChiralOverlapLuscherAndGaugedSMG.thm_colg_atiyah_singer_index_trace_and_mode_pairing`
3. `Vibe.ChiralOverlapLuscherAndGaugedSMG.thm_colg_luscher_berry_curvature_antisymmetry_reality_and_anomaly_cancellation`
4. `Vibe.ChiralOverlapLuscherAndGaugedSMG.thm_colg_gauged_su2_kramers_positivity_and_wilson_plaquette_invariance`
5. `Vibe.ChiralOverlapLuscherAndGaugedSMG.thm_colg_gauged_symplectic_hmc_reversibility_and_smg_bilinear_protection`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ChiralOverlapLuscherAndGaugedSMG

open scoped Matrix

/-! ## Section 1: Neuberger Overlap, Ginsparg-Wilson Relation, and Luscher Chiral Projectors -/

/-- Neuberger overlap Dirac operator `D_ov = (1/a)(I + gamma_5 S)` for Hermitian involution `S = sgn(H_W)`. -/
noncomputable def overlapD {n : ℕ} (a : ℝ) (g5 S : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  ((a : ℂ)⁻¹) • ((1 : Matrix (Fin n) (Fin n) ℂ) + g5 * S)

/-- Luscher modified chiral generator `gamma_hat_5 = gamma_5 (I - a D_ov)`. -/
noncomputable def gammaHat5 {n : ℕ} (a : ℝ) (g5 S : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  g5 * ((1 : Matrix (Fin n) (Fin n) ℂ) - (a : ℂ) • overlapD a g5 S)

/-- Right-handed projector `P_+(G) = (1/2)(I + G)`. -/
noncomputable def projPlus {n : ℕ} (G : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  ((2 : ℂ)⁻¹) • ((1 : Matrix (Fin n) (Fin n) ℂ) + G)

/-- Left-handed projector `P_-(G) = (1/2)(I - G)`. -/
noncomputable def projMinus {n : ℕ} (G : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  ((2 : ℂ)⁻¹) • ((1 : Matrix (Fin n) (Fin n) ℂ) - G)

private theorem gammaHat5_eq_neg_sign {n : ℕ} (a : ℝ) (ha : a ≠ 0)
    (g5 S : Matrix (Fin n) (Fin n) ℂ) (hg5sq : g5 * g5 = 1) :
    gammaHat5 a g5 S = -S := by
  have haC : (a : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr ha
  unfold gammaHat5 overlapD
  rw [smul_smul, mul_inv_cancel₀ haC, one_smul]
  have hSub : (1 : Matrix (Fin n) (Fin n) ℂ) - (1 + g5 * S) = -(g5 * S) := by abel
  rw [hSub, Matrix.mul_neg, ← Matrix.mul_assoc, hg5sq, Matrix.one_mul]

/-- Headline Theorem 1: Exact Neuberger overlap `gamma_5`-Hermiticity, exact Ginsparg-Wilson
    relation `gamma_5 D_ov + D_ov gamma_5 = a D_ov gamma_5 D_ov`, exact Luscher modified chirality
    `gamma_hat_5 = -S` (`gamma_hat_5^dag = gamma_hat_5`, `gamma_hat_5^2 = I`,
    `D_ov gamma_hat_5 + gamma_5 D_ov = 0`), and exact chiral projector algebra and intertwining
    `P_- D_ov = D_ov P_hat_+` and `P_+ D_ov = D_ov P_hat_-`.

    Scope: Universal finite-dimensional matrix algebra over arbitrary `n : ℕ`, arbitrary Hermitian
    involutions `g5, S`, and arbitrary nonzero spacing `a : ℝ`.
    Does not prove: Spectral gap positivity `min |lambda(H_W)| > 0` on arbitrary rough gauge fields
    or locality decay rate in infinite volume. -/
theorem thm_colg_overlap_ginsparg_wilson_and_luscher_chiral_algebra :
    ∀ (n : ℕ) (a : ℝ) (g5 S : Matrix (Fin n) (Fin n) ℂ),
      a ≠ 0 →
      g5ᴴ = g5 → g5 * g5 = 1 →
      Sᴴ = S → S * S = 1 →
      (overlapD a g5 S)ᴴ = g5 * overlapD a g5 S * g5 ∧
      g5 * overlapD a g5 S + overlapD a g5 S * g5 =
        (a : ℂ) • (overlapD a g5 S * g5 * overlapD a g5 S) ∧
      gammaHat5 a g5 S = -S ∧
      (gammaHat5 a g5 S)ᴴ = gammaHat5 a g5 S ∧
      gammaHat5 a g5 S * gammaHat5 a g5 S = 1 ∧
      overlapD a g5 S * gammaHat5 a g5 S + g5 * overlapD a g5 S = 0 ∧
      projPlus (gammaHat5 a g5 S) * projPlus (gammaHat5 a g5 S) = projPlus (gammaHat5 a g5 S) ∧
      projMinus (gammaHat5 a g5 S) * projMinus (gammaHat5 a g5 S) = projMinus (gammaHat5 a g5 S) ∧
      projPlus (gammaHat5 a g5 S) * projMinus (gammaHat5 a g5 S) = 0 ∧
      projPlus (gammaHat5 a g5 S) + projMinus (gammaHat5 a g5 S) = 1 ∧
      (projPlus (gammaHat5 a g5 S))ᴴ = projPlus (gammaHat5 a g5 S) ∧
      projMinus g5 * overlapD a g5 S = overlapD a g5 S * projPlus (gammaHat5 a g5 S) ∧
      projPlus g5 * overlapD a g5 S = overlapD a g5 S * projMinus (gammaHat5 a g5 S) := by
  intro n a g5 S ha hg5H hg5sq hSH hSsq
  have haC : (a : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr ha
  have hgh : gammaHat5 a g5 S = -S := gammaHat5_eq_neg_sign a ha g5 S hg5sq
  have hInvStar : star ((a : ℂ)⁻¹) = (a : ℂ)⁻¹ := by
    rw [star_inv₀, Complex.star_def, Complex.conj_ofReal]
  have hTwoNe : (2 : ℂ) ≠ 0 := by norm_num
  have hHalfStar : star ((2 : ℂ)⁻¹) = (2 : ℂ)⁻¹ := by
    rw [star_inv₀]
    norm_num
  have hModChiral : overlapD a g5 S * gammaHat5 a g5 S + g5 * overlapD a g5 S = 0 := by
    rw [hgh]
    unfold overlapD
    rw [Matrix.smul_mul, Matrix.mul_smul, ← smul_add]
    have hInner : (1 + g5 * S) * (-S) + g5 * (1 + g5 * S) = 0 := by
      rw [Matrix.add_mul, Matrix.one_mul, Matrix.mul_neg, Matrix.mul_assoc, hSsq, Matrix.mul_one]
      rw [Matrix.mul_add, Matrix.mul_one, ← Matrix.mul_assoc, hg5sq, Matrix.one_mul]
      abel
    rw [hInner, smul_zero]
  refine ⟨?_, ?_, hgh, ?_, ?_, hModChiral, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · -- gamma_5-Hermiticity
    unfold overlapD
    rw [Matrix.conjTranspose_smul, hInvStar, Matrix.conjTranspose_add, Matrix.conjTranspose_one,
      Matrix.conjTranspose_mul, hSH, hg5H]
    rw [Matrix.mul_smul, Matrix.smul_mul]
    congr 1
    calc
      1 + S * g5 = g5 * g5 + g5 * (g5 * S) * g5 := by
        rw [hg5sq, ← Matrix.mul_assoc g5 g5 S, hg5sq, Matrix.one_mul]
      _ = g5 * (1 + g5 * S) * g5 := by
        rw [Matrix.mul_add, Matrix.mul_one, Matrix.add_mul]
  · -- Exact Ginsparg-Wilson relation
    unfold overlapD
    rw [Matrix.mul_smul, Matrix.smul_mul, Matrix.smul_mul, Matrix.mul_smul,
      smul_smul, smul_smul, mul_inv_cancel₀ haC, one_mul, ← smul_add]
    congr 1
    have hLeft : g5 * (g5 * S) = S := by rw [← Matrix.mul_assoc, hg5sq, Matrix.one_mul]
    have hQuad : g5 * S * g5 * (g5 * S) = g5 := by
      calc
        g5 * S * g5 * (g5 * S) = g5 * (S * ((g5 * g5) * S)) := by simp [Matrix.mul_assoc]
        _ = g5 * (S * S) := by rw [hg5sq, Matrix.one_mul]
        _ = g5 := by rw [hSsq, Matrix.mul_one]
    calc
      g5 * (1 + g5 * S) + (1 + g5 * S) * g5
          = g5 + g5 * (g5 * S) + (g5 + g5 * S * g5) := by
            rw [Matrix.mul_add, Matrix.mul_one, Matrix.add_mul, Matrix.one_mul]
      _ = g5 + S + (g5 + g5 * S * g5) := by rw [hLeft]
      _ = (g5 + S) + (g5 * S * g5 + g5) := by abel
      _ = (g5 + g5 * (g5 * S)) + (g5 * S * g5 + g5 * S * g5 * (g5 * S)) := by
            rw [hLeft, hQuad]
      _ = g5 * (1 + g5 * S) + g5 * S * g5 * (1 + g5 * S) := by
            rw [Matrix.mul_add, Matrix.mul_one, Matrix.mul_add, Matrix.mul_one]
      _ = (1 + g5 * S) * g5 * (1 + g5 * S) := by
            rw [Matrix.add_mul, Matrix.one_mul, Matrix.add_mul]
  · -- gamma_hat_5 Hermiticity
    rw [hgh, Matrix.conjTranspose_neg, hSH]
  · -- gamma_hat_5 involution
    rw [hgh, Matrix.neg_mul, Matrix.mul_neg, neg_neg, hSsq]
  · -- P_hat_+^2 = P_hat_+
    rw [hgh]
    unfold projPlus
    rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
    have hExp : (1 + -S) * (1 + -S) = (2 : ℂ) • (1 + -S) := by
      simp only [Matrix.add_mul, Matrix.mul_add, Matrix.one_mul, Matrix.mul_one,
        Matrix.neg_mul, Matrix.mul_neg, hSsq, two_smul]
      abel
    rw [hExp, smul_smul]
    have hC : ((2 : ℂ)⁻¹ * (2 : ℂ)⁻¹) * (2 : ℂ) = (2 : ℂ)⁻¹ := by
      field_simp [hTwoNe]
    rw [hC]
  · -- P_hat_-^2 = P_hat_-
    rw [hgh]
    unfold projMinus
    rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
    have hExp : (1 - -S) * (1 - -S) = (2 : ℂ) • (1 - -S) := by
      simp only [sub_neg_eq_add, Matrix.add_mul, Matrix.mul_add, Matrix.one_mul,
        Matrix.mul_one, hSsq, two_smul]
      abel
    rw [hExp, smul_smul]
    have hC : ((2 : ℂ)⁻¹ * (2 : ℂ)⁻¹) * (2 : ℂ) = (2 : ℂ)⁻¹ := by
      field_simp [hTwoNe]
    rw [hC]
  · -- P_hat_+ * P_hat_- = 0
    rw [hgh]
    unfold projPlus projMinus
    rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
    have hZero : (1 + -S) * (1 - -S) = 0 := by
      simp only [sub_neg_eq_add, Matrix.add_mul, Matrix.mul_add, Matrix.one_mul,
        Matrix.mul_one, Matrix.neg_mul, hSsq]
      abel
    rw [hZero, smul_zero]
  · -- P_hat_+ + P_hat_- = 1
    unfold projPlus projMinus
    rw [← smul_add]
    have hSum : (1 + gammaHat5 a g5 S) + (1 - gammaHat5 a g5 S) =
        (2 : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ) := by
      rw [two_smul]
      abel
    rw [hSum, smul_smul, inv_mul_cancel₀ hTwoNe, one_smul]
  · -- P_hat_+ Hermiticity
    rw [hgh]
    unfold projPlus
    rw [Matrix.conjTranspose_smul, hHalfStar, Matrix.conjTranspose_add, Matrix.conjTranspose_one,
      Matrix.conjTranspose_neg, hSH]
  · -- P_- D_ov = D_ov P_hat_+
    unfold projMinus projPlus
    rw [Matrix.smul_mul, Matrix.mul_smul]
    congr 1
    rw [Matrix.sub_mul, Matrix.one_mul, Matrix.mul_add, Matrix.mul_one]
    have hNeg : -(g5 * overlapD a g5 S) = overlapD a g5 S * gammaHat5 a g5 S :=
      (eq_neg_of_add_eq_zero_left hModChiral).symm
    rw [sub_eq_add_neg, hNeg]
  · -- P_+ D_ov = D_ov P_hat_-
    unfold projPlus projMinus
    rw [Matrix.smul_mul, Matrix.mul_smul]
    congr 1
    rw [Matrix.add_mul, Matrix.one_mul, Matrix.mul_sub, Matrix.mul_one]
    have hNeg : g5 * overlapD a g5 S = -(overlapD a g5 S * gammaHat5 a g5 S) :=
      eq_neg_of_add_eq_zero_right hModChiral
    rw [hNeg, sub_eq_add_neg]

/-! ## Section 2: Atiyah-Singer Index Trace Identities, Zero-Mode Alignment, and Integer Quantization -/

private theorem sign_sum_even :
    ∀ (m : ℕ) (s : Fin (2 * m) → ℤ),
      (∀ i, s i = 1 ∨ s i = -1) →
      ∃ q : ℤ, (∑ i : Fin (2 * m), s i) = 2 * q := by
  intro m s hs
  have hDiff : ∀ i : Fin (2 * m), ∃ k : ℤ, s i + 1 = 2 * k := by
    intro i
    rcases hs i with h1 | hm1
    · exact ⟨1, by omega⟩
    · exact ⟨0, by omega⟩
  have hSumEven : 2 ∣ ∑ i : Fin (2 * m), (s i + 1) := by
    refine Finset.dvd_sum fun i _ => ?_
    rcases hDiff i with ⟨k, hk⟩
    exact ⟨k, hk⟩
  rcases hSumEven with ⟨t, ht⟩
  have hSplit : (∑ i : Fin (2 * m), (s i + 1)) = (∑ i : Fin (2 * m), s i) + 2 * (m : ℤ) := by
    rw [Finset.sum_add_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin]
    simp only [nsmul_eq_mul, mul_one, Nat.cast_mul, Nat.cast_ofNat]
  refine ⟨t - (m : ℤ), ?_⟩
  linarith

/-- Explicit `4 x 4` diagonal witness sign matrices realizing `Q_top in {-1, 0, +1}` with `Tr(g5) = 0`. -/
def witnessGamma5 : Matrix (Fin 4) (Fin 4) ℂ :=
  !![1, 0, 0, 0; 0, 1, 0, 0; 0, 0, -1, 0; 0, 0, 0, -1]

def witnessSignQ (q : Int) : Matrix (Fin 4) (Fin 4) ℂ :=
  if q = 1 then !![-1, 0, 0, 0; 0, -1, 0, 0; 0, 0, -1, 0; 0, 0, 0, 1]
  else if q = -1 then !![1, 0, 0, 0; 0, 1, 0, 0; 0, 0, 1, 0; 0, 0, 0, -1]
  else !![-1, 0, 0, 0; 0, 1, 0, 0; 0, 0, 1, 0; 0, 0, 0, -1]

/-- Headline Theorem 2: Exact Luscher Atiyah-Singer index trace identities
    `Tr(P_hat_+ - P_+) = (1/2) Tr(gamma_hat_5 - gamma_5) = (1/2) Tr(gamma_hat_5) = -(1/2) Tr(S)`
    whenever `Tr(gamma_5) = 0`, exact zero-mode chirality alignment
    (`D_ov v = 0 -> gamma_hat_5 v = gamma_5 v`), exact `2/a`-doubler chirality reversal
    (`a D_ov v = 2 v -> gamma_hat_5 v = -gamma_5 v`), exact integer quantization of the spectral
    index for any even-dimensional `+-1` sign spectrum, and explicit `Q_top in {-1, 0, +1}` witness.

    Scope: Universal finite-dimensional matrix traces, eigenvectors, and integer parity.
    Does not prove: Continuum topological charge density convergence `Tr_x(gamma_hat_5) -> F ^ F / (8 pi^2)`
    as `a -> 0+` in infinite volume. -/
theorem thm_colg_atiyah_singer_index_trace_and_mode_pairing :
    (∀ (n : ℕ) (a : ℝ) (g5 S : Matrix (Fin n) (Fin n) ℂ),
      a ≠ 0 → g5 * g5 = 1 →
      Matrix.trace (projPlus (gammaHat5 a g5 S) - projPlus g5) =
        ((2 : ℂ)⁻¹) * Matrix.trace (gammaHat5 a g5 S - g5) ∧
      (Matrix.trace g5 = 0 →
        Matrix.trace (projPlus (gammaHat5 a g5 S) - projPlus g5) =
          ((2 : ℂ)⁻¹) * Matrix.trace (gammaHat5 a g5 S) ∧
        Matrix.trace (projPlus (gammaHat5 a g5 S) - projPlus g5) =
          -((2 : ℂ)⁻¹) * Matrix.trace S)) ∧
    (∀ (n : ℕ) (a : ℝ) (g5 S : Matrix (Fin n) (Fin n) ℂ) (v : Fin n → ℂ),
      (overlapD a g5 S *ᵥ v = 0 → gammaHat5 a g5 S *ᵥ v = g5 *ᵥ v) ∧
      ((a : ℂ) • (overlapD a g5 S *ᵥ v) = (2 : ℂ) • v →
        gammaHat5 a g5 S *ᵥ v = -(g5 *ᵥ v))) ∧
    (∀ (m : ℕ) (s : Fin (2 * m) → ℤ),
      (∀ i, s i = 1 ∨ s i = -1) →
      ∃ q : ℤ, (∑ i : Fin (2 * m), s i) = 2 * q) ∧
    (Matrix.trace witnessGamma5 = 0 ∧
      ((2 : ℂ)⁻¹) * Matrix.trace (gammaHat5 1 witnessGamma5 (witnessSignQ 1) - witnessGamma5) = 1 ∧
      ((2 : ℂ)⁻¹) * Matrix.trace (gammaHat5 1 witnessGamma5 (witnessSignQ (-1)) - witnessGamma5) = -1 ∧
      ((2 : ℂ)⁻¹) * Matrix.trace (gammaHat5 1 witnessGamma5 (witnessSignQ 0) - witnessGamma5) = 0) := by
  refine ⟨?_, ?_, sign_sum_even, ?_⟩
  · intro n a g5 S ha hg5sq
    have hDiff : projPlus (gammaHat5 a g5 S) - projPlus g5 =
        ((2 : ℂ)⁻¹) • (gammaHat5 a g5 S - g5) := by
      unfold projPlus
      rw [← smul_sub]
      congr 1
      abel
    have hTr1 : Matrix.trace (projPlus (gammaHat5 a g5 S) - projPlus g5) =
        ((2 : ℂ)⁻¹) * Matrix.trace (gammaHat5 a g5 S - g5) := by
      rw [hDiff, Matrix.trace_smul, smul_eq_mul]
    refine ⟨hTr1, ?_⟩
    intro hTr0
    have hgh : gammaHat5 a g5 S = -S := gammaHat5_eq_neg_sign a ha g5 S hg5sq
    rw [hTr1, Matrix.trace_sub, hTr0, sub_zero]
    refine ⟨rfl, ?_⟩
    rw [hgh, Matrix.trace_neg]
    ring
  · intro n a g5 S v
    refine ⟨?_, ?_⟩
    · intro hZero
      unfold gammaHat5
      rw [← Matrix.mulVec_mulVec, Matrix.sub_mulVec, Matrix.one_mulVec, Matrix.smul_mulVec,
        hZero, smul_zero, sub_zero]
    · intro hTwo
      unfold gammaHat5
      rw [← Matrix.mulVec_mulVec, Matrix.sub_mulVec, Matrix.one_mulVec, Matrix.smul_mulVec, hTwo]
      have hSub : v - (2 : ℂ) • v = -v := by
        funext i
        simp only [Pi.sub_apply, Pi.smul_apply, Pi.neg_apply, smul_eq_mul]
        ring
      rw [hSub, Matrix.mulVec_neg]
  · have hg5sq : witnessGamma5 * witnessGamma5 = 1 := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [witnessGamma5, Matrix.mul_apply, Fin.sum_univ_four]
    have hTrG5 : Matrix.trace witnessGamma5 = 0 := by
      simp [Matrix.trace, witnessGamma5, Fin.sum_univ_four]
    refine ⟨hTrG5, ?_, ?_, ?_⟩
    · rw [gammaHat5_eq_neg_sign 1 one_ne_zero witnessGamma5 (witnessSignQ 1) hg5sq,
        Matrix.trace_sub, hTrG5, sub_zero, Matrix.trace_neg]
      simp [Matrix.trace, witnessSignQ, Fin.sum_univ_four]
      norm_num
    · rw [gammaHat5_eq_neg_sign 1 one_ne_zero witnessGamma5 (witnessSignQ (-1)) hg5sq,
        Matrix.trace_sub, hTrG5, sub_zero, Matrix.trace_neg]
      simp [Matrix.trace, witnessSignQ, Fin.sum_univ_four]
      norm_num
    · rw [gammaHat5_eq_neg_sign 1 one_ne_zero witnessGamma5 (witnessSignQ 0) hg5sq,
        Matrix.trace_sub, hTrG5, sub_zero, Matrix.trace_neg]
      simp [Matrix.trace, witnessSignQ, Fin.sum_univ_four]

/-! ## Section 3: Luscher Chiral Fermion Measure Berry Curvature and Anomaly Cancellation -/

/-- Exact Luscher projector Berry curvature `F(P, d1P, d2P) = i Tr(P [d1P, d2P])`. -/
noncomputable def berryCurv {n : ℕ} (P d1P d2P : Matrix (Fin n) (Fin n) ℂ) : ℂ :=
  Complex.I * Matrix.trace (P * (d1P * d2P - d2P * d1P))

/-- Exact 16-Weyl Standard Model `6Y` integer hypercharge table (one generation including `nu_R`). -/
def sm16Hypercharge6Y (i : Fin 16) : ℤ :=
  match i.val with
  | 0 | 1 | 2 | 3 | 4 | 5 => 1
  | 6 | 7 | 8 => -4
  | 9 | 10 | 11 => 2
  | 12 | 13 => -3
  | 14 => 6
  | _ => 0

/-- Anomalous 15-Weyl control obtained by omitting `e_R^+` (`6Y = +6`). -/
def sm15Anomalous6Y (i : Fin 15) : ℤ :=
  match i.val with
  | 0 | 1 | 2 | 3 | 4 | 5 => 1
  | 6 | 7 | 8 => -4
  | 9 | 10 | 11 => 2
  | 12 | 13 => -3
  | _ => 0

private theorem trace_conjTranspose_eq_star {n : ℕ} (M : Matrix (Fin n) (Fin n) ℂ) :
    Matrix.trace Mᴴ = star (Matrix.trace M) := by
  simp [Matrix.trace, Matrix.conjTranspose_apply, star_sum]

private theorem berryCurv_im_eq_zero {n : ℕ} (P d1P d2P : Matrix (Fin n) (Fin n) ℂ)
    (hPH : Pᴴ = P) (h1H : d1Pᴴ = d1P) (h2H : d2Pᴴ = d2P) :
    (berryCurv P d1P d2P).im = 0 := by
  let T : ℂ := Matrix.trace (P * (d1P * d2P - d2P * d1P))
  have hStarT : star T = -T := by
    calc
      star T = Matrix.trace (P * (d1P * d2P - d2P * d1P))ᴴ := (trace_conjTranspose_eq_star _).symm
      _ = Matrix.trace ((d1P * d2P - d2P * d1P)ᴴ * Pᴴ) := by rw [Matrix.conjTranspose_mul]
      _ = Matrix.trace ((d2P * d1P - d1P * d2P) * P) := by
            rw [hPH, Matrix.conjTranspose_sub, Matrix.conjTranspose_mul, Matrix.conjTranspose_mul,
              h1H, h2H]
      _ = Matrix.trace (P * (d2P * d1P - d1P * d2P)) := Matrix.trace_mul_comm _ _
      _ = -Matrix.trace (P * (d1P * d2P - d2P * d1P)) := by
            have hNeg : d2P * d1P - d1P * d2P = -(d1P * d2P - d2P * d1P) := by abel
            rw [hNeg, Matrix.mul_neg, Matrix.trace_neg]
      _ = -T := rfl
  have hReZero : T.re = 0 := by
    have hEq := congrArg Complex.re hStarT
    simp at hEq
    linarith
  unfold berryCurv
  change (Complex.I * T).im = 0
  simp [Complex.mul_im, hReZero]

/-- Headline Theorem 3: Exact Luscher Berry curvature antisymmetry `F(P, d2P, d1P) = -F(P, d1P, d2P)`,
    strict reality `(F(P, d1P, d2P)).im = 0` for arbitrary Hermitian `(P, d1P, d2P)`, exact unitary
    gauge covariance `F(U P U^dag, U d1P U^dag, U d2P U^dag) = F(P, d1P, d2P)`, exact complementary
    chirality cancellation `F(1 - P, -d1P, -d2P) = -F(P, d1P, d2P)` for any projector (`P^2 = P`),
    and exact anomaly cancellation for 2D `3-4-5-0` (`3^2 + 4^2 - 5^2 + 0^2 = 0`) and the full
    16-Weyl Standard Model hypercharge representation (`sum 6Y = 0`, `sum (6Y)^3 = 0`) contrasted
    with the anomalous 15-Weyl control (`sum (6Y)^3 = -216 != 0`).

    Scope: Universal finite-dimensional projector curvature identities and exact integer anomaly
    sums for Abelian chiral charge sets.
    Does not prove: Existence of a local non-Abelian Luscher gauge measure current on infinite 4D
    lattices (Tier C open). -/
theorem thm_colg_luscher_berry_curvature_antisymmetry_reality_and_anomaly_cancellation :
    (∀ (n : ℕ) (P d1P d2P : Matrix (Fin n) (Fin n) ℂ),
      berryCurv P d2P d1P = -berryCurv P d1P d2P ∧
      berryCurv P d1P d1P = 0) ∧
    (∀ (n : ℕ) (P d1P d2P : Matrix (Fin n) (Fin n) ℂ),
      Pᴴ = P → d1Pᴴ = d1P → d2Pᴴ = d2P →
      (berryCurv P d1P d2P).im = 0) ∧
    (∀ (n : ℕ) (U P d1P d2P : Matrix (Fin n) (Fin n) ℂ),
      Uᴴ * U = 1 → U * Uᴴ = 1 →
      berryCurv (U * P * Uᴴ) (U * d1P * Uᴴ) (U * d2P * Uᴴ) = berryCurv P d1P d2P) ∧
    (∀ (n : ℕ) (P d1P d2P : Matrix (Fin n) (Fin n) ℂ),
      berryCurv (1 - P) (-d1P) (-d2P) = -berryCurv P d1P d2P) ∧
    ((3 : ℤ) ^ 2 + 4 ^ 2 - 5 ^ 2 + 0 ^ 2 = 0 ∧
      (3 : ℤ) ^ 2 + 4 ^ 2 - 4 ^ 2 + 0 ^ 2 ≠ 0 ∧
      (∑ i : Fin 16, sm16Hypercharge6Y i) = 0 ∧
      (∑ i : Fin 16, (sm16Hypercharge6Y i) ^ 3) = 0 ∧
      (∑ i : Fin 15, sm15Anomalous6Y i) = -6 ∧
      (∑ i : Fin 15, (sm15Anomalous6Y i) ^ 3) = -216) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro n P d1P d2P
    refine ⟨?_, ?_⟩
    · unfold berryCurv
      have hNeg : d2P * d1P - d1P * d2P = -(d1P * d2P - d2P * d1P) := by abel
      rw [hNeg, Matrix.mul_neg, Matrix.trace_neg, mul_neg]
    · unfold berryCurv
      rw [sub_self, Matrix.mul_zero, Matrix.trace_zero, mul_zero]
  · intro n P d1P d2P hPH h1H h2H
    exact berryCurv_im_eq_zero P d1P d2P hPH h1H h2H
  · intro n U P d1P d2P hU1 _hU2
    unfold berryCurv
    congr 1
    have hMul : ∀ A B : Matrix (Fin n) (Fin n) ℂ,
        (U * A * Uᴴ) * (U * B * Uᴴ) = U * (A * B) * Uᴴ := by
      intro A B
      calc
        (U * A * Uᴴ) * (U * B * Uᴴ) = U * A * (Uᴴ * U) * B * Uᴴ := by simp [Matrix.mul_assoc]
        _ = U * (A * B) * Uᴴ := by rw [hU1, Matrix.mul_one]; simp [Matrix.mul_assoc]
    rw [hMul d1P d2P, hMul d2P d1P]
    have hSub : U * (d1P * d2P) * Uᴴ - U * (d2P * d1P) * Uᴴ =
        U * (d1P * d2P - d2P * d1P) * Uᴴ := by
      rw [Matrix.mul_sub, Matrix.sub_mul]
    rw [hSub, hMul P (d1P * d2P - d2P * d1P)]
    rw [Matrix.trace_mul_comm (U * (P * (d1P * d2P - d2P * d1P))) Uᴴ]
    rw [← Matrix.mul_assoc, hU1, Matrix.one_mul]
  · intro n P d1P d2P
    unfold berryCurv
    have hNeg : (-d1P) * (-d2P) - (-d2P) * (-d1P) = d1P * d2P - d2P * d1P := by
      rw [Matrix.neg_mul, Matrix.mul_neg, neg_neg, Matrix.neg_mul, Matrix.mul_neg, neg_neg]
    rw [hNeg, Matrix.sub_mul, Matrix.one_mul, Matrix.trace_sub]
    have hComm0 : Matrix.trace (d1P * d2P - d2P * d1P) = 0 := by
      rw [Matrix.trace_sub, Matrix.trace_mul_comm, sub_self]
    rw [hComm0, zero_sub, mul_neg]
  · refine ⟨by norm_num, by norm_num, ?_, ?_, ?_, ?_⟩ <;> decide

/-! ## Section 4: Simultaneously Gauged `SU(2)` Plaquette Invariance and Kramers Positivity -/

/-- Exact `2 x 2` quaternion realization `U(a0, a1, a2, a3) = a0 I_2 + i (a1 sigma_1 + a2 sigma_2 + a3 sigma_3)`. -/
def su2Mat (a0 a1 a2 a3 : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![⟨a0, a3⟩, ⟨a2, a1⟩; ⟨-a2, a1⟩, ⟨a0, -a3⟩]

/-- Canonical `2 x 2` antisymmetric `SU(2)` charge-conjugation matrix `J = i sigma_2`. -/
def su2J : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, 1; -1, 0]

/-- General `2n x 2n` symplectic block Kramers matrix `J_{2n} = I_n ⊗ (i sigma_2)`. -/
def sympBlockJ (n : ℕ) : Matrix (Fin n × Fin 2) (Fin n × Fin 2) ℂ :=
  Matrix.of fun p q => if p.1 = q.1 then su2J p.2 q.2 else 0

/-- Entrywise complex conjugation on any finite square matrix. -/
def matConjIdx {ι : Type*} (M : Matrix ι ι ℂ) : Matrix ι ι ℂ :=
  M.map star

/-- Anti-unitary Kramers partner `K(v) = J_{2n} v^*`. -/
def kramersPartner {n : ℕ} (v : Fin n × Fin 2 → ℂ) : Fin n × Fin 2 → ℂ :=
  sympBlockJ n *ᵥ (fun p => star (v p))

/-- Determinant product of `n` Kramers-paired complex eigenvalues `prod_k (lam_k * lam_k^*)`. -/
def kramersPairedDet {n : ℕ} (eigs : Fin n → ℂ) : ℂ :=
  ∏ k : Fin n, (eigs k * star (eigs k))

/-- Explicit sign-problem negative-control matrix `i I_2 in U(2) \ SU(2)` with `det = -1 < 0`. -/
def u2SignControl : Matrix (Fin 2) (Fin 2) ℂ :=
  !![⟨0, 1⟩, 0; 0, ⟨0, 1⟩]

private theorem complex_mul_star_re (z : ℂ) :
    z * star z = ⟨z.re ^ 2 + z.im ^ 2, 0⟩ := by
  apply Complex.ext
  · simp [Complex.mul_re]; ring
  · simp [Complex.mul_im]; ring

private theorem matConjIdx_mulVec {ι : Type*} [Fintype ι]
    (M : Matrix ι ι ℂ) (v : ι → ℂ) :
    matConjIdx M *ᵥ (fun q => star (v q)) = fun p => star ((M *ᵥ v) p) := by
  funext p
  simp only [Matrix.mulVec, dotProduct, matConjIdx, Matrix.map_apply]
  rw [star_sum]
  refine Finset.sum_congr rfl fun q _ => ?_
  rw [star_mul']

/-- Headline Theorem 4: Exact `SU(2)` quaternion unitarity (`a0^2 + a1^2 + a2^2 + a3^2 = 1 -> U^dag U = 1`)
    and `SU(2)` pseudo-reality (`J U^* (-J) = U`, `det U = a0^2 + a1^2 + a2^2 + a3^2 >= 0`),
    exact Wilson plaquette gauge invariance under arbitrary local `SU(2)` gauge transformations
    `(g0, g1, g2, g3)`, exact `2n x 2n` Kramers conjugate-eigenpair symmetry and non-negative
    paired determinant product `prod_k (lam_k lam_k^*) >= 0`, and explicit `U(2)` sign-problem
    counterexample `det(i I_2) = -1 < 0`.

    Scope: Exact finite-dimensional `SU(2)` lattice gauge invariance and Kramers determinant reality.
    Does not prove: Continuum renormalization or infinite-volume confinement of 4D `SU(2)` Yang-Mills. -/
theorem thm_colg_gauged_su2_kramers_positivity_and_wilson_plaquette_invariance :
    (∀ a0 a1 a2 a3 : ℝ,
      a0 ^ 2 + a1 ^ 2 + a2 ^ 2 + a3 ^ 2 = 1 →
      (su2Mat a0 a1 a2 a3)ᴴ * su2Mat a0 a1 a2 a3 = 1 ∧
      su2Mat a0 a1 a2 a3 * (su2Mat a0 a1 a2 a3)ᴴ = 1) ∧
    (∀ a0 a1 a2 a3 : ℝ,
      su2J * matConjIdx (su2Mat a0 a1 a2 a3) * (-su2J) = su2Mat a0 a1 a2 a3 ∧
      ((su2Mat a0 a1 a2 a3).det).re = a0 ^ 2 + a1 ^ 2 + a2 ^ 2 + a3 ^ 2 ∧
      0 ≤ ((su2Mat a0 a1 a2 a3).det).re ∧
      ((su2Mat a0 a1 a2 a3).det).im = 0) ∧
    (∀ (g0 g1 g2 g3 U01 U12 U23 U30 : Matrix (Fin 2) (Fin 2) ℂ),
      g0ᴴ * g0 = 1 → g1ᴴ * g1 = 1 → g2ᴴ * g2 = 1 → g3ᴴ * g3 = 1 →
      Matrix.trace ((g0 * U01 * g1ᴴ) * (g1 * U12 * g2ᴴ) * (g2 * U23 * g3ᴴ) * (g3 * U30 * g0ᴴ)) =
        Matrix.trace (U01 * U12 * U23 * U30)) ∧
    (∀ (n : ℕ) (M : Matrix (Fin n × Fin 2) (Fin n × Fin 2) ℂ)
      (v : Fin n × Fin 2 → ℂ) (lam : ℂ),
      sympBlockJ n * matConjIdx M = M * sympBlockJ n →
      M *ᵥ v = lam • v →
      M *ᵥ kramersPartner v = (star lam) • kramersPartner v) ∧
    (∀ (n : ℕ) (eigs : Fin n → ℂ),
      (kramersPairedDet eigs).re = ∏ k : Fin n, ((eigs k).re ^ 2 + (eigs k).im ^ 2) ∧
      0 ≤ (kramersPairedDet eigs).re ∧
      (kramersPairedDet eigs).im = 0) ∧
    ((u2SignControl.det).re = -1 ∧
      su2J * matConjIdx u2SignControl * (-su2J) ≠ u2SignControl) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro a0 a1 a2 a3 hNorm
    refine ⟨?_, ?_⟩
    · ext i j
      fin_cases i <;> fin_cases j <;>
        (simp [su2Mat, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two];
         apply Complex.ext <;> simp [Complex.mul_re, Complex.mul_im] <;> linarith)
    · ext i j
      fin_cases i <;> fin_cases j <;>
        (simp [su2Mat, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two];
         apply Complex.ext <;> simp [Complex.mul_re, Complex.mul_im] <;> linarith)
  · intro a0 a1 a2 a3
    refine ⟨?_, ?_, ?_, ?_⟩
    · ext i j
      fin_cases i <;> fin_cases j <;>
        (simp [su2J, matConjIdx, su2Mat, Matrix.mul_apply, Matrix.vecMul, dotProduct,
          Fin.sum_univ_two]; apply Complex.ext <;> simp)
    · rw [Matrix.det_fin_two]
      simp [su2Mat, Complex.mul_re, Complex.sub_re]
      ring
    · rw [Matrix.det_fin_two]
      simp [su2Mat, Complex.mul_re, Complex.sub_re]
      nlinarith [sq_nonneg a0, sq_nonneg a1, sq_nonneg a2, sq_nonneg a3]
    · rw [Matrix.det_fin_two]
      simp [su2Mat, Complex.mul_im, Complex.sub_im]
      ring
  · intro g0 g1 g2 g3 U01 U12 U23 U30 hg0 hg1 hg2 hg3
    have hProd :
        (g0 * U01 * g1ᴴ) * (g1 * U12 * g2ᴴ) * (g2 * U23 * g3ᴴ) * (g3 * U30 * g0ᴴ) =
          g0 * (U01 * U12 * U23 * U30) * g0ᴴ := by
      calc
        (g0 * U01 * g1ᴴ) * (g1 * U12 * g2ᴴ) * (g2 * U23 * g3ᴴ) * (g3 * U30 * g0ᴴ)
            = g0 * U01 * (g1ᴴ * g1) * U12 * (g2ᴴ * g2) * U23 * (g3ᴴ * g3) * U30 * g0ᴴ := by
              simp [Matrix.mul_assoc]
        _ = g0 * (U01 * U12 * U23 * U30) * g0ᴴ := by
              rw [hg1, hg2, hg3]
              simp [Matrix.mul_assoc]
    rw [hProd, Matrix.trace_mul_comm (g0 * (U01 * U12 * U23 * U30)) g0ᴴ,
      ← Matrix.mul_assoc, hg0, Matrix.one_mul]
  · intro n M v lam hKramers hEig
    calc
      M *ᵥ kramersPartner v
          = M *ᵥ (sympBlockJ n *ᵥ (fun q => star (v q))) := rfl
      _ = (M * sympBlockJ n) *ᵥ (fun q => star (v q)) := by rw [Matrix.mulVec_mulVec]
      _ = (sympBlockJ n * matConjIdx M) *ᵥ (fun q => star (v q)) := by rw [← hKramers]
      _ = sympBlockJ n *ᵥ (matConjIdx M *ᵥ (fun q => star (v q))) := by rw [Matrix.mulVec_mulVec]
      _ = sympBlockJ n *ᵥ (fun p => star ((M *ᵥ v) p)) := by rw [matConjIdx_mulVec]
      _ = sympBlockJ n *ᵥ (fun p => star ((lam • v) p)) := by rw [hEig]
      _ = sympBlockJ n *ᵥ ((star lam) • (fun p => star (v p))) := by
            congr 1; funext p; simp only [Pi.smul_apply, smul_eq_mul, star_mul']
      _ = (star lam) • (sympBlockJ n *ᵥ (fun p => star (v p))) := by rw [Matrix.mulVec_smul]
      _ = (star lam) • kramersPartner v := rfl
  · intro n eigs
    have hDet : kramersPairedDet eigs =
        ((∏ k : Fin n, ((eigs k).re ^ 2 + (eigs k).im ^ 2) : ℝ) : ℂ) := by
      unfold kramersPairedDet
      have hTerm : ∀ k : Fin n, eigs k * star (eigs k) =
          (((eigs k).re ^ 2 + (eigs k).im ^ 2 : ℝ) : ℂ) := by
        intro k; rw [complex_mul_star_re]; rfl
      simp_rw [hTerm]
      rw [Complex.ofReal_prod]
    refine ⟨by rw [hDet, Complex.ofReal_re], ?_, by rw [hDet, Complex.ofReal_im]⟩
    rw [hDet, Complex.ofReal_re]
    exact Finset.prod_nonneg fun k _ => by positivity
  · refine ⟨?_, ?_⟩
    · rw [Matrix.det_fin_two]
      simp [u2SignControl, Complex.mul_re]
    · intro hEq
      have h00 := congrFun (congrFun hEq 0) 0
      simp [su2J, matConjIdx, u2SignControl, Matrix.mul_apply, Matrix.vecMul, dotProduct,
        Fin.sum_univ_two] at h00
      have hIm := congrArg Complex.im h00
      norm_num at hIm

/-! ## Section 5: Coupled Symplectic HMC Reversibility and `Spin(7)` Bilinear Protection -/

/-- Phase-space state `(q, p)` for `n`-dimensional coupled gauge + rotor HMC leapfrog. -/
structure PhaseState (n : ℕ) where
  q : Fin n → ℝ
  p : Fin n → ℝ

/-- Momentum-reversal involution `R(q, p) = (q, -p)`. -/
def revPhase {n : ℕ} (s : PhaseState n) : PhaseState n :=
  { q := s.q, p := fun i => -(s.p i) }

/-- Single symplectic Velocity-Verlet step `Phi_dt` for arbitrary force field `F`. -/
noncomputable def leapfrogStep {n : ℕ} (F : (Fin n → ℝ) → (Fin n → ℝ)) (dt : ℝ)
    (s : PhaseState n) : PhaseState n :=
  let pHalf : Fin n → ℝ := fun i => s.p i + (dt / 2) * F s.q i
  let qNext : Fin n → ℝ := fun i => s.q i + dt * pHalf i
  let pNext : Fin n → ℝ := fun i => pHalf i + (dt / 2) * F qNext i
  { q := qNext, p := pNext }

/-- Iterated `k`-step symplectic leapfrog trajectory `Phi_dt^[k]`. -/
noncomputable def leapfrogIter {n : ℕ} (F : (Fin n → ℝ) → (Fin n → ℝ)) (dt : ℝ) :
    ℕ → PhaseState n → PhaseState n
  | 0, s => s
  | k + 1, s => leapfrogIter F dt k (leapfrogStep F dt s)

/-- `2 x 2` kick and drift symplectic Jacobians. -/
def kickJac (h a : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![1, 0; h * a, 1]

def driftJac (dt : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![1, dt; 0, 1]

/-- Exact integer `Z_2^3` Walsh-Hadamard sign-flip character on `Fin 8`. -/
def z2CubeSignInt (g a : Fin 8) : ℤ :=
  let b0 := if (g.val % 2 = 1) ∧ (a.val % 2 = 1) then (-1 : ℤ) else 1
  let b1 := if ((g.val / 2) % 2 = 1) ∧ ((a.val / 2) % 2 = 1) then (-1 : ℤ) else 1
  let b2 := if ((g.val / 4) % 2 = 1) ∧ ((a.val / 4) % 2 = 1) then (-1 : ℤ) else 1
  b0 * b1 * b2

def z2CubeSign (g a : Fin 8) : ℝ :=
  (z2CubeSignInt g a : ℝ)

def majoranaBilinearPairs : Finset (Fin 8 × Fin 8) :=
  Finset.univ.filter fun p => p.1 < p.2

private theorem leapfrogStep_reversible {n : ℕ} (F : (Fin n → ℝ) → (Fin n → ℝ)) (dt : ℝ)
    (s : PhaseState n) :
    revPhase (leapfrogStep F dt (revPhase (leapfrogStep F dt s))) = s := by
  cases s with
  | mk q p =>
    unfold revPhase leapfrogStep
    dsimp only
    have hq : (fun i => q i + dt * (p i + dt / 2 * F q i) +
        dt * (-(p i + dt / 2 * F q i + dt / 2 * F (fun j => q j + dt * (p j + dt / 2 * F q j)) i) +
          dt / 2 * F (fun j => q j + dt * (p j + dt / 2 * F q j)) i)) = q := by
      funext i; ring
    have hp : (fun i => -(-(p i + dt / 2 * F q i + dt / 2 * F (fun j => q j + dt * (p j + dt / 2 * F q j)) i) +
        dt / 2 * F (fun j => q j + dt * (p j + dt / 2 * F q j)) i +
        dt / 2 * F (fun j => q j + dt * (p j + dt / 2 * F q j) +
          dt * (-(p j + dt / 2 * F q j + dt / 2 * F (fun l => q l + dt * (p l + dt / 2 * F q l)) j) +
            dt / 2 * F (fun l => q l + dt * (p l + dt / 2 * F q l)) j)) i)) = p := by
      rw [hq]
      funext i; ring
    exact congrArg₂ PhaseState.mk hq hp

private theorem leapfrogIter_reversible {n : ℕ} (F : (Fin n → ℝ) → (Fin n → ℝ)) (dt : ℝ) :
    ∀ (k : ℕ) (s : PhaseState n),
      revPhase (leapfrogIter F dt k (revPhase (leapfrogIter F dt k s))) = s := by
  have hInv : ∀ x : PhaseState n, revPhase (revPhase x) = x := by
    intro x; cases x; unfold revPhase; simp
  have hIterStep : ∀ (m : ℕ) (x : PhaseState n),
      leapfrogIter F dt (m + 1) x = leapfrogStep F dt (leapfrogIter F dt m x) := by
    intro m
    induction m with
    | zero => intro x; rfl
    | succ m ihm =>
      intro x
      exact ihm (leapfrogStep F dt x)
  intro k
  induction k with
  | zero =>
    intro s
    cases s
    simp [leapfrogIter, revPhase]
  | succ k ih =>
    intro s
    have hInner := ih (leapfrogStep F dt s)
    have hSwap : leapfrogIter F dt k (revPhase (leapfrogIter F dt k (leapfrogStep F dt s))) =
        revPhase (leapfrogStep F dt s) := by
      calc
        leapfrogIter F dt k (revPhase (leapfrogIter F dt k (leapfrogStep F dt s)))
            = revPhase (revPhase (leapfrogIter F dt k (revPhase (leapfrogIter F dt k (leapfrogStep F dt s))))) :=
              (hInv _).symm
        _ = revPhase (leapfrogStep F dt s) := by rw [hInner]
    calc
      revPhase (leapfrogIter F dt (k + 1) (revPhase (leapfrogIter F dt (k + 1) s)))
          = revPhase (leapfrogStep F dt (leapfrogIter F dt k (revPhase (leapfrogIter F dt k (leapfrogStep F dt s))))) := by
            rw [hIterStep k, leapfrogIter]
      _ = revPhase (leapfrogStep F dt (revPhase (leapfrogStep F dt s))) := by rw [hSwap]
      _ = s := leapfrogStep_reversible F dt s

private theorem z2CubeInt_separates :
    ∀ a b : Fin 8, a ≠ b → ∃ g : Fin 8, z2CubeSignInt g a * z2CubeSignInt g b = -1 := by
  decide

/-- Headline Theorem 5: Exact `k`-step coupled symplectic leapfrog time-reversibility for arbitrary
    force field `F` (`R o Phi_dt^[k] o R o Phi_dt^[k] = id`), exact unit Liouville Jacobian
    `det(K(dt/2, a2) D(dt) K(dt/2, a1)) = 1` guaranteeing Metropolis-Hastings detailed balance for
    simultaneous `SU(2)` gauge + `S^7` rotor + fermion HMC, paired with exact `28 = C(8, 2)`
    Majorana bilinear protection under `Z_2^3 subset Spin(7)` and explicit Golterman-Shamir
    symmetry-breaking violation (`m_break != 0`).

    Scope: Exact discrete symplectic integrator reversibility, Liouville volume preservation, and
    `Z_2^3` bilinear symmetry identity.
    Does not prove: Geometric ergodicity of finite-step HMC chains or absence of spontaneous
    symmetry breaking in the infinite-volume limit. -/
theorem thm_colg_gauged_symplectic_hmc_reversibility_and_smg_bilinear_protection :
    (∀ (n k : ℕ) (F : (Fin n → ℝ) → (Fin n → ℝ)) (dt : ℝ) (s : PhaseState n),
      revPhase (leapfrogIter F dt k (revPhase (leapfrogIter F dt k s))) = s) ∧
    (∀ dt a1 a2 : ℝ,
      (kickJac (dt / 2) a2 * driftJac dt * kickJac (dt / 2) a1).det = 1) ∧
    (majoranaBilinearPairs.card = 28) ∧
    (∀ (B : Fin 8 → Fin 8 → ℝ),
      (∀ g a b : Fin 8, B a b = z2CubeSign g a * z2CubeSign g b * B a b) →
      ∀ a b : Fin 8, a ≠ b → B a b = 0) ∧
    (∀ (m : ℝ) (B : Fin 8 → Fin 8 → ℝ),
      m ≠ 0 → B 0 1 = m →
      ¬ (∀ g a b : Fin 8, B a b = z2CubeSign g a * z2CubeSign g b * B a b)) := by
  refine ⟨?_, ?_, by decide, ?_, ?_⟩
  · intro n k F dt s
    exact leapfrogIter_reversible F dt k s
  · intro dt a1 a2
    rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_fin_two, Matrix.det_fin_two, Matrix.det_fin_two]
    simp [kickJac, driftJac]
  · intro B hInv a b hne
    rcases z2CubeInt_separates a b hne with ⟨g, hg⟩
    have hgR : z2CubeSign g a * z2CubeSign g b = -1 := by
      unfold z2CubeSign
      exact_mod_cast hg
    have hEq := hInv g a b
    rw [hgR] at hEq
    linarith
  · intro m B hm h01 hInv
    rcases z2CubeInt_separates 0 1 (by decide) with ⟨g, hg⟩
    have hgR : z2CubeSign g 0 * z2CubeSign g 1 = -1 := by
      unfold z2CubeSign
      exact_mod_cast hg
    have hEq := hInv g 0 1
    rw [hgR, h01] at hEq
    have hZero : m = 0 := by linarith
    exact hm hZero

end ChiralOverlapLuscherAndGaugedSMG
end Vibe
