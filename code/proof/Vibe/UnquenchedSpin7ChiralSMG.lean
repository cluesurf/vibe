module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.BigOperators.Ring.Finset
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Unquenched `SU(2) x Spin(7)` Chiral-Mirror SMG Determinant Positivity, HMC Symplecticity, and Luttinger-Zero Identities

Scope: Five constructive algebraic, statistical, and symplectic theorems pairing with the
unquenched `SU(2) x Spin(7)` lattice HMC engine (`code/compute/physics/unquenched-spin7-smg-rust/`)
and independent TypeScript cross-parity verifier (`test/verify/unquenched-spin7-chiral-smg.ts`):
(1) General `2n x 2n` quaternionic Kramers symmetry (`J_{2n}^T = -J_{2n}`, `J_{2n}^2 = -I_{2n}`,
universal Kramers orthogonality `v^H J_{2n} v^* = 0`, norm preservation, involution `K^2 = -I`,
exact conjugate-eigenvalue pairing `J_{2n} M^* = M J_{2n} -> M v = lam v -> M (J_{2n} v^*) = lam^* (J_{2n} v^*)`,
paired-spectrum determinant product `∏_k (lam_k lam_k^*) in R_{>= 0}`), exact `det(M^H M) = |det M|^2 >= 0`,
exact `2 x 2` `SU(2)` quaternion determinant `|a|^2 + |b|^2 >= 0`, and `U(2)` sign-problem negative control;
(2) Exact `Spin(7)` `Cl(0, 7)` octonion Clifford algebra `{Gamma_m, Gamma_n} = -2 delta_{mn} I_8`,
exact `S^7` Yukawa orthogonality `Phi(phi)^T Phi(phi) = ||phi||^2 I_8`, exact `28 = C(8, 2)`
Majorana bilinear vanishing under the `Z_2^3` sign-flip subgroup, and Golterman-Shamir contrast;
(3) Exact unquenched determinant-reweighting identity, observable bounds, covariance backreaction
`avgUnq w O - avgQ O = covQ O w / avgQ w`, and Cauchy-Schwarz `0 < N_eff <= N`;
(4) Exact `n`-dimensional symplectic leapfrog time-reversibility for arbitrary `F` and step count `k`,
unit Jacobian `det J = 1`, `2 x 2` symplectic 2-form invariance, and `S^7` geodesic conservation;
(5) Exact Minkowski (`Sigma_M(omega) = +Delta^2 / omega`, `G_M(omega) = omega / (omega^2 - Delta^2)`)
and Euclidean Matsubara Luttinger-zero pole-zero identities contrasted with bilinear mass `Re G_mass(0) = 1 / m`.

Does not prove: Algebraic-multiplicity parity for general defective non-diagonalizable `2n x 2n`
Jordan blocks (cited from standard quaternionic linear algebra and verified numerically via
`|Im det M|` and `Re det M >= 0` across every HMC configuration), infinite-volume (`L -> infinity`)
or continuum (`a -> 0+`) existence of 3+1D non-Abelian chiral lattice gauge theory, or dynamical
3+1D composite mirror bound-state decoupling.

Five public headline theorems:
1. `Vibe.UnquenchedSpin7ChiralSMG.thm_usmg_kramers_determinant_nonneg_and_paired_positivity`
2. `Vibe.UnquenchedSpin7ChiralSMG.thm_usmg_spin7_28_bilinear_symmetry_cancellation`
3. `Vibe.UnquenchedSpin7ChiralSMG.thm_usmg_unquenched_reweighting_and_covariance_backreaction`
4. `Vibe.UnquenchedSpin7ChiralSMG.thm_usmg_symplectic_leapfrog_reversibility_and_volume_preservation`
5. `Vibe.UnquenchedSpin7ChiralSMG.thm_usmg_luttinger_zero_and_two_pole_gap`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace UnquenchedSpin7ChiralSMG

open scoped Matrix

/-! ## Section 1: Exact Kramers Symplectic Reality and Paired Determinant Positivity -/

/-- Canonical `2 x 2` antisymmetric `SU(2)` charge-conjugation matrix `J = i sigma_2`. -/
def su2J : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, 1; -1, 0]

/-- General `2n x 2n` symplectic block Kramers matrix `J_{2n} = I_n ⊗ (i sigma_2)`. -/
def sympBlockJ (n : ℕ) : Matrix (Fin n × Fin 2) (Fin n × Fin 2) ℂ :=
  Matrix.of fun p q => if p.1 = q.1 then su2J p.2 q.2 else 0

/-- Quaternionic `2 x 2` matrix `U(a0, a1, a2, a3) = a0 I_2 + i (a1 sigma_1 + a2 sigma_2 + a3 sigma_3)`. -/
def su2Quat (a0 a1 a2 a3 : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![⟨a0, a3⟩, ⟨a2, a1⟩; ⟨-a2, a1⟩, ⟨a0, -a3⟩]

/-- Complex-conjugate entrywise map on any finite square matrix. -/
def matConjIdx {ι : Type*} (M : Matrix ι ι ℂ) : Matrix ι ι ℂ :=
  M.map star

/-- Complex-conjugate entrywise map on an `n x n` matrix. -/
def matConj {n : ℕ} (M : Matrix (Fin n) (Fin n) ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  matConjIdx M

/-- Anti-unitary `2n`-dimensional Kramers partner `K(v) = J_{2n} v^*`. -/
def kramersPartner {n : ℕ} (v : Fin n × Fin 2 → ℂ) : Fin n × Fin 2 → ℂ :=
  sympBlockJ n *ᵥ (fun p => star (v p))

/-- Determinant product of `n` Kramers-paired complex eigenvalues `∏_k (lam_k * lam_k^*)`. -/
def kramersPairedDet {n : ℕ} (eigs : Fin n → ℂ) : ℂ :=
  ∏ k : Fin n, (eigs k * star (eigs k))

/-- Explicit sign-problem negative-control matrix `i I_2 in U(2) \ SU(2)` with `det = -1 < 0`. -/
def u2SignControl : Matrix (Fin 2) (Fin 2) ℂ :=
  !![⟨0, 1⟩, 0; 0, ⟨0, 1⟩]

private theorem complex_star_mul_self (z : ℂ) :
    star z * z = ⟨z.re ^ 2 + z.im ^ 2, 0⟩ := by
  apply Complex.ext
  · simp [Complex.mul_re]
    ring
  · simp [Complex.mul_im]
    ring

private theorem complex_mul_star_self (z : ℂ) :
    z * star z = ⟨z.re ^ 2 + z.im ^ 2, 0⟩ := by
  rw [mul_comm, complex_star_mul_self]

private theorem det_conjTranspose_eq_star {n : ℕ} (M : Matrix (Fin n) (Fin n) ℂ) :
    Mᴴ.det = star M.det := by
  rw [Matrix.det_conjTranspose]

private theorem sympBlockJ_transpose (n : ℕ) : (sympBlockJ n)ᵀ = -sympBlockJ n := by
  ext p q
  rcases p with ⟨p1, p2⟩
  rcases q with ⟨q1, q2⟩
  simp only [Matrix.transpose_apply, Matrix.neg_apply, sympBlockJ, Matrix.of_apply]
  by_cases h : q1 = p1
  · subst h
    fin_cases p2 <;> fin_cases q2 <;> simp [su2J]
  · have h' : p1 ≠ q1 := fun he => h he.symm
    simp [h, h']

private theorem sympBlockJ_sq (n : ℕ) :
    sympBlockJ n * sympBlockJ n = -(1 : Matrix (Fin n × Fin 2) (Fin n × Fin 2) ℂ) := by
  ext p q
  rcases p with ⟨p1, p2⟩
  rcases q with ⟨q1, q2⟩
  simp only [Matrix.mul_apply, Matrix.neg_apply, Matrix.one_apply, sympBlockJ, Matrix.of_apply,
    Fintype.sum_prod_type]
  by_cases h : p1 = q1
  · subst h
    have hOuter : (∑ r1 : Fin n, ∑ r2 : Fin 2,
        (if p1 = r1 then su2J p2 r2 else 0) * (if r1 = p1 then su2J r2 q2 else 0)) =
        ∑ r2 : Fin 2, su2J p2 r2 * su2J r2 q2 := by
      rw [Finset.sum_eq_single p1]
      · simp
      · intro r1 _ hne
        have hne' : p1 ≠ r1 := fun he => hne he.symm
        simp [hne, hne']
      · intro hAbs
        exact absurd (Finset.mem_univ p1) hAbs
    rw [hOuter]
    fin_cases p2 <;> fin_cases q2 <;> simp [su2J, Fin.sum_univ_two]
  · have hZero : (∑ r1 : Fin n, ∑ r2 : Fin 2,
        (if p1 = r1 then su2J p2 r2 else 0) * (if r1 = q1 then su2J r2 q2 else 0)) = 0 := by
      refine Finset.sum_eq_zero fun r1 _ => Finset.sum_eq_zero fun r2 _ => ?_
      by_cases h1 : p1 = r1
      · subst h1
        simp [h]
      · simp [h1]
    rw [hZero]
    have hNe : (p1, p2) ≠ (q1, q2) := fun he => h (congrArg Prod.fst he)
    simp [hNe]

private theorem kramersPartner_zero {n : ℕ} (v : Fin n × Fin 2 → ℂ) (k : Fin n) :
    kramersPartner v (k, 0) = star (v (k, 1)) := by
  unfold kramersPartner
  simp only [Matrix.mulVec, dotProduct, sympBlockJ, Matrix.of_apply, Fintype.sum_prod_type]
  rw [Finset.sum_eq_single k]
  · simp [su2J, Fin.sum_univ_two]
  · intro r1 _ hne
    have hne' : k ≠ r1 := fun he => hne he.symm
    simp [hne']
  · intro hAbs
    exact absurd (Finset.mem_univ k) hAbs

private theorem kramersPartner_one {n : ℕ} (v : Fin n × Fin 2 → ℂ) (k : Fin n) :
    kramersPartner v (k, 1) = -star (v (k, 0)) := by
  unfold kramersPartner
  simp only [Matrix.mulVec, dotProduct, sympBlockJ, Matrix.of_apply, Fintype.sum_prod_type]
  rw [Finset.sum_eq_single k]
  · simp [su2J, Fin.sum_univ_two]
  · intro r1 _ hne
    have hne' : k ≠ r1 := fun he => hne he.symm
    simp [hne']
  · intro hAbs
    exact absurd (Finset.mem_univ k) hAbs

private theorem kramersPartner_orth {n : ℕ} (v : Fin n × Fin 2 → ℂ) :
    (∑ p : Fin n × Fin 2, star (v p) * kramersPartner v p) = 0 := by
  rw [Fintype.sum_prod_type]
  refine Finset.sum_eq_zero fun k _ => ?_
  rw [Fin.sum_univ_two, kramersPartner_zero, kramersPartner_one]
  ring

private theorem kramersPartner_involution {n : ℕ} (v : Fin n × Fin 2 → ℂ) :
    kramersPartner (kramersPartner v) = -v := by
  funext p
  rcases p with ⟨k, j⟩
  fin_cases j
  · simp [kramersPartner_zero, kramersPartner_one]
  · simp [kramersPartner_zero, kramersPartner_one]

private theorem kramersPartner_norm_sq {n : ℕ} (v : Fin n × Fin 2 → ℂ) :
    (∑ p : Fin n × Fin 2, (star (kramersPartner v p) * kramersPartner v p).re) =
      (∑ p : Fin n × Fin 2, (star (v p) * v p).re) := by
  rw [Fintype.sum_prod_type, Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun k _ => ?_
  rw [Fin.sum_univ_two, Fin.sum_univ_two, kramersPartner_zero, kramersPartner_one]
  simp only [star_neg, star_star, neg_mul, mul_neg, neg_neg]
  rw [mul_comm (v (k, 1)) (star (v (k, 1))), mul_comm (v (k, 0)) (star (v (k, 0)))]
  ring

private theorem matConjIdx_mulVec {ι : Type*} [Fintype ι]
    (M : Matrix ι ι ℂ) (v : ι → ℂ) :
    matConjIdx M *ᵥ (fun q => star (v q)) = fun p => star ((M *ᵥ v) p) := by
  funext p
  simp only [Matrix.mulVec, dotProduct, matConjIdx, Matrix.map_apply]
  rw [star_sum]
  refine Finset.sum_congr rfl fun q _ => ?_
  rw [star_mul']

private theorem kramers_eigenpair_2n {n : ℕ}
    (M : Matrix (Fin n × Fin 2) (Fin n × Fin 2) ℂ)
    (v : Fin n × Fin 2 → ℂ) (lam : ℂ)
    (hKramers : sympBlockJ n * matConjIdx M = M * sympBlockJ n)
    (hEig : M *ᵥ v = lam • v) :
    M *ᵥ kramersPartner v = (star lam) • kramersPartner v := by
  calc
    M *ᵥ kramersPartner v
        = M *ᵥ (sympBlockJ n *ᵥ (fun q => star (v q))) := rfl
    _ = (M * sympBlockJ n) *ᵥ (fun q => star (v q)) := by rw [Matrix.mulVec_mulVec]
    _ = (sympBlockJ n * matConjIdx M) *ᵥ (fun q => star (v q)) := by rw [← hKramers]
    _ = sympBlockJ n *ᵥ (matConjIdx M *ᵥ (fun q => star (v q))) := by rw [Matrix.mulVec_mulVec]
    _ = sympBlockJ n *ᵥ (fun p => star ((M *ᵥ v) p)) := by rw [matConjIdx_mulVec]
    _ = sympBlockJ n *ᵥ (fun p => star ((lam • v) p)) := by rw [hEig]
    _ = sympBlockJ n *ᵥ ((star lam) • (fun p => star (v p))) := by
          congr 1
          funext p
          simp only [Pi.smul_apply, smul_eq_mul, star_mul']
    _ = (star lam) • (sympBlockJ n *ᵥ (fun p => star (v p))) := by rw [Matrix.mulVec_smul]
    _ = (star lam) • kramersPartner v := rfl

private theorem kramersPairedDet_eq_ofReal {n : ℕ} (eigs : Fin n → ℂ) :
    kramersPairedDet eigs = ((∏ k : Fin n, ((eigs k).re ^ 2 + (eigs k).im ^ 2) : ℝ) : ℂ) := by
  unfold kramersPairedDet
  have hTerm : ∀ k : Fin n, eigs k * star (eigs k) = (((eigs k).re ^ 2 + (eigs k).im ^ 2 : ℝ) : ℂ) := by
    intro k
    rw [complex_mul_star_self]
    rfl
  simp_rw [hTerm]
  rw [Complex.ofReal_prod]

private theorem kramers_antisym_orthogonality {n : ℕ}
    (J : Matrix (Fin n) (Fin n) ℝ) (v : Fin n → ℂ) (hAnti : Jᵀ = -J) :
    (∑ i : Fin n, ∑ j : Fin n, star (v i) * (J i j : ℂ) * star (v j)) = 0 := by
  let S : ℂ := ∑ i : Fin n, ∑ j : Fin n, star (v i) * (J i j : ℂ) * star (v j)
  have hNeg : S = -S := by
    calc
      S = ∑ j : Fin n, ∑ i : Fin n, star (v i) * (J i j : ℂ) * star (v j) := Finset.sum_comm
      _ = ∑ i : Fin n, ∑ j : Fin n, star (v j) * (J j i : ℂ) * star (v i) := rfl
      _ = ∑ i : Fin n, ∑ j : Fin n, -(star (v i) * (J i j : ℂ) * star (v j)) := by
            refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
            have hJI : J j i = -J i j := by
              have hEntry := congrFun (congrFun hAnti i) j
              simpa [Matrix.transpose_apply, Matrix.neg_apply] using hEntry
            rw [hJI, Complex.ofReal_neg]
            ring
      _ = -S := by
            simp only [Finset.sum_neg_distrib]
            rfl
  have hTwo : (2 : ℂ) * S = 0 := by
    calc
      (2 : ℂ) * S = S + S := by ring
      _ = S + (-S) := by nth_rw 2 [hNeg]
      _ = 0 := by ring
  exact (mul_eq_zero.mp hTwo).resolve_left (by norm_num)

/-- Headline Theorem 1: General `2n x 2n` quaternionic Kramers symmetry (`J_{2n}^T = -J_{2n}`,
    `J_{2n}^2 = -I_{2n}`, universal Kramers orthogonality `v^H J_{2n} v^* = 0`, involution
    `K(K(v)) = -v`, norm preservation, exact conjugate-eigenvalue pairing
    `M (J_{2n} v^*) = lam^* (J_{2n} v^*)` for any `J_{2n} M^* = M J_{2n}`, and exact
    non-negativity of any `2n`-eigenvalue Kramers-paired determinant product `∏_k (lam_k lam_k^*)`),
    paired with exact `det(M^H M) = |det M|^2 >= 0`, exact `2 x 2` `SU(2)` quaternion determinant
    positivity, general real antisymmetric orthogonality, and the explicit `U(2)` sign-problem
    negative control where `det(i I_2) = -1 < 0` and Kramers reality fails. -/
theorem thm_usmg_kramers_determinant_nonneg_and_paired_positivity :
    (∀ (n : ℕ),
      (sympBlockJ n)ᵀ = -sympBlockJ n ∧
      sympBlockJ n * sympBlockJ n = -(1 : Matrix (Fin n × Fin 2) (Fin n × Fin 2) ℂ)) ∧
    (∀ (n : ℕ) (v : Fin n × Fin 2 → ℂ),
      (∑ p : Fin n × Fin 2, star (v p) * kramersPartner v p) = 0 ∧
      kramersPartner (kramersPartner v) = -v ∧
      (∑ p : Fin n × Fin 2, (star (kramersPartner v p) * kramersPartner v p).re) =
        (∑ p : Fin n × Fin 2, (star (v p) * v p).re)) ∧
    (∀ (n : ℕ) (M : Matrix (Fin n × Fin 2) (Fin n × Fin 2) ℂ)
      (v : Fin n × Fin 2 → ℂ) (lam : ℂ),
      sympBlockJ n * matConjIdx M = M * sympBlockJ n →
      M *ᵥ v = lam • v →
      M *ᵥ kramersPartner v = (star lam) • kramersPartner v ∧
      (∑ p : Fin n × Fin 2, star (v p) * kramersPartner v p) = 0) ∧
    (∀ (n : ℕ) (eigs : Fin n → ℂ),
      (kramersPairedDet eigs).re = ∏ k : Fin n, ((eigs k).re ^ 2 + (eigs k).im ^ 2) ∧
      0 ≤ (kramersPairedDet eigs).re ∧
      (kramersPairedDet eigs).im = 0) ∧
    (∀ (n : ℕ) (M : Matrix (Fin n) (Fin n) ℂ),
      ((Mᴴ * M).det).re = M.det.re ^ 2 + M.det.im ^ 2 ∧
      0 ≤ ((Mᴴ * M).det).re ∧
      ((Mᴴ * M).det).im = 0) ∧
    (∀ a0 a1 a2 a3 : ℝ,
      su2J * matConj (su2Quat a0 a1 a2 a3) * (-su2J) = su2Quat a0 a1 a2 a3 ∧
      ((su2Quat a0 a1 a2 a3).det).re = a0 ^ 2 + a1 ^ 2 + a2 ^ 2 + a3 ^ 2 ∧
      0 ≤ ((su2Quat a0 a1 a2 a3).det).re ∧
      ((su2Quat a0 a1 a2 a3).det).im = 0) ∧
    (∀ (n : ℕ) (J : Matrix (Fin n) (Fin n) ℝ) (v : Fin n → ℂ),
      Jᵀ = -J →
      (∑ i : Fin n, ∑ j : Fin n, star (v i) * (J i j : ℂ) * star (v j)) = 0) ∧
    ((u2SignControl.det).re = -1 ∧
      su2J * matConj u2SignControl * (-su2J) ≠ u2SignControl) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro n
    exact ⟨sympBlockJ_transpose n, sympBlockJ_sq n⟩
  · intro n v
    exact ⟨kramersPartner_orth v, kramersPartner_involution v, kramersPartner_norm_sq v⟩
  · intro n M v lam hKramers hEig
    exact ⟨kramers_eigenpair_2n M v lam hKramers hEig, kramersPartner_orth v⟩
  · intro n eigs
    have hDet := kramersPairedDet_eq_ofReal eigs
    refine ⟨?_, ?_, ?_⟩
    · rw [hDet, Complex.ofReal_re]
    · rw [hDet, Complex.ofReal_re]
      exact Finset.prod_nonneg fun k _ => by positivity
    · rw [hDet, Complex.ofReal_im]
  · intro n M
    have hDet : (Mᴴ * M).det = ⟨M.det.re ^ 2 + M.det.im ^ 2, 0⟩ := by
      rw [Matrix.det_mul, det_conjTranspose_eq_star, complex_star_mul_self]
    refine ⟨?_, ?_, ?_⟩
    · rw [hDet]
    · rw [hDet]
      dsimp
      positivity
    · rw [hDet]
  · intro a0 a1 a2 a3
    refine ⟨?_, ?_, ?_, ?_⟩
    · ext i j
      fin_cases i <;> fin_cases j <;>
        (simp [su2J, matConj, matConjIdx, su2Quat, Matrix.mul_apply, Matrix.vecMul, dotProduct,
          Fin.sum_univ_two]; apply Complex.ext <;> simp)
    · rw [Matrix.det_fin_two]
      simp [su2Quat, Complex.mul_re, Complex.sub_re]
      ring
    · rw [Matrix.det_fin_two]
      simp [su2Quat, Complex.mul_re, Complex.sub_re]
      nlinarith [sq_nonneg a0, sq_nonneg a1, sq_nonneg a2, sq_nonneg a3]
    · rw [Matrix.det_fin_two]
      simp [su2Quat, Complex.mul_im, Complex.sub_im]
      ring
  · intro n J v hAnti
    exact kramers_antisym_orthogonality J v hAnti
  · refine ⟨?_, ?_⟩
    · rw [Matrix.det_fin_two]
      simp [u2SignControl, Complex.mul_re]
    · intro hEq
      have h00 := congrFun (congrFun hEq 0) 0
      simp [su2J, matConj, matConjIdx, u2SignControl, Matrix.mul_apply, Matrix.vecMul, dotProduct,
        Fin.sum_univ_two] at h00
      have hIm := congrArg Complex.im h00
      norm_num at hIm

/-! ## Section 2: `Spin(7)` `Cl(0, 7)` Octonion Yukawa Algebra and `28 / 28` Bilinear Vanishing -/

/-- Exact integer `Z_2^3` Walsh-Hadamard sign-flip character on `Fin 8`. -/
def z2CubeSignInt (g a : Fin 8) : ℤ :=
  let b0 := if (g.val % 2 = 1) ∧ (a.val % 2 = 1) then (-1 : ℤ) else 1
  let b1 := if ((g.val / 2) % 2 = 1) ∧ ((a.val / 2) % 2 = 1) then (-1 : ℤ) else 1
  let b2 := if ((g.val / 4) % 2 = 1) ∧ ((a.val / 4) % 2 = 1) then (-1 : ℤ) else 1
  b0 * b1 * b2

/-- Exact `Z_2^3` Walsh-Hadamard sign-flip character on the `8`-Majorana flavor basis (`Fin 8`). -/
def z2CubeSign (g a : Fin 8) : ℝ :=
  (z2CubeSignInt g a : ℝ)

/-- Exact `7` real antisymmetric `8 x 8` `Spin(7)` octonion left-multiplication matrices `Gamma_1..Gamma_7`. -/
def octGammaInt (m : Fin 7) (i j : Fin 8) : ℤ :=
  match m.val, i.val, j.val with
  -- Gamma_1 (Fano lines (1,2,3), (1,4,5), (1,7,6))
  | 0, 1, 0 => 1 | 0, 0, 1 => -1
  | 0, 3, 2 => 1 | 0, 2, 3 => -1
  | 0, 5, 4 => 1 | 0, 4, 5 => -1
  | 0, 6, 7 => 1 | 0, 7, 6 => -1
  -- Gamma_2 (Fano lines (1,2,3), (2,4,6), (2,5,7))
  | 1, 2, 0 => 1 | 1, 0, 2 => -1
  | 1, 1, 3 => 1 | 1, 3, 1 => -1
  | 1, 6, 4 => 1 | 1, 4, 6 => -1
  | 1, 7, 5 => 1 | 1, 5, 7 => -1
  -- Gamma_3 (Fano lines (1,2,3), (3,4,7), (3,6,5))
  | 2, 3, 0 => 1 | 2, 0, 3 => -1
  | 2, 2, 1 => 1 | 2, 1, 2 => -1
  | 2, 7, 4 => 1 | 2, 4, 7 => -1
  | 2, 5, 6 => 1 | 2, 6, 5 => -1
  -- Gamma_4 (Fano lines (1,4,5), (2,4,6), (3,4,7))
  | 3, 4, 0 => 1 | 3, 0, 4 => -1
  | 3, 1, 5 => 1 | 3, 5, 1 => -1
  | 3, 2, 6 => 1 | 3, 6, 2 => -1
  | 3, 3, 7 => 1 | 3, 7, 3 => -1
  -- Gamma_5 (Fano lines (1,4,5), (2,5,7), (3,6,5))
  | 4, 5, 0 => 1 | 4, 0, 5 => -1
  | 4, 4, 1 => 1 | 4, 1, 4 => -1
  | 4, 2, 7 => 1 | 4, 7, 2 => -1
  | 4, 6, 3 => 1 | 4, 3, 6 => -1
  -- Gamma_6 (Fano lines (1,7,6), (2,4,6), (3,6,5))
  | 5, 6, 0 => 1 | 5, 0, 6 => -1
  | 5, 7, 1 => 1 | 5, 1, 7 => -1
  | 5, 4, 2 => 1 | 5, 2, 4 => -1
  | 5, 3, 5 => 1 | 5, 5, 3 => -1
  -- Gamma_7 (Fano lines (1,7,6), (2,5,7), (3,4,7))
  | 6, 7, 0 => 1 | 6, 0, 7 => -1
  | 6, 1, 6 => 1 | 6, 6, 1 => -1
  | 6, 5, 2 => 1 | 6, 2, 5 => -1
  | 6, 4, 3 => 1 | 6, 3, 4 => -1
  | _, _, _ => 0

/-- Real `8 x 8` matrix realization of `Gamma_m` (`m in Fin 7`). -/
def octGamma (m : Fin 7) : Matrix (Fin 8) (Fin 8) ℝ :=
  Matrix.of fun i j => (octGammaInt m i j : ℝ)

/-- Exact `S^7` octonion Yukawa matrix `Phi(phi) = phi_0 I_8 + sum_{m=1}^7 phi_m Gamma_m`. -/
def octYukawa (phi : Fin 8 → ℝ) : Matrix (Fin 8) (Fin 8) ℝ :=
  phi 0 • (1 : Matrix (Fin 8) (Fin 8) ℝ) +
    ∑ m : Fin 7, phi m.succ • octGamma m

/-- Pair set `{ (a, b) in Fin 8 x Fin 8 | a < b }` indexing all `28` Majorana bilinears. -/
def majoranaBilinearPairs : Finset (Fin 8 × Fin 8) :=
  Finset.univ.filter fun p => p.1 < p.2

private theorem octGammaInt_antisym : ∀ (m : Fin 7) (i j : Fin 8),
    octGammaInt m j i = -octGammaInt m i j := by
  decide

private theorem octGammaInt_clifford : ∀ (m n : Fin 7) (i j : Fin 8),
    (∑ k : Fin 8, (octGammaInt m i k * octGammaInt n k j + octGammaInt n i k * octGammaInt m k j)) =
      if m = n ∧ i = j then -2 else 0 := by
  decide

private theorem octGamma_transpose (m : Fin 7) : (octGamma m)ᵀ = -octGamma m := by
  ext i j
  simp only [Matrix.transpose_apply, Matrix.neg_apply, octGamma, Matrix.of_apply]
  have h := octGammaInt_antisym m i j
  exact_mod_cast h

private theorem octGamma_clifford (m n : Fin 7) :
    octGamma m * octGamma n + octGamma n * octGamma m =
      if m = n then (-2 : ℝ) • (1 : Matrix (Fin 8) (Fin 8) ℝ) else 0 := by
  ext i j
  have hInt := octGammaInt_clifford m n i j
  have hCast : ((∑ k : Fin 8,
      (octGammaInt m i k * octGammaInt n k j + octGammaInt n i k * octGammaInt m k j) : ℤ) : ℝ) =
      ((if m = n ∧ i = j then (-2 : ℤ) else 0 : ℤ) : ℝ) := by
    exact_mod_cast hInt
  simp only [Matrix.add_apply, Matrix.mul_apply, octGamma, Matrix.of_apply]
  rw [← Finset.sum_add_distrib]
  have hL : (∑ k : Fin 8, ((octGammaInt m i k : ℝ) * (octGammaInt n k j : ℝ) +
      (octGammaInt n i k : ℝ) * (octGammaInt m k j : ℝ))) =
      ((∑ k : Fin 8, (octGammaInt m i k * octGammaInt n k j +
        octGammaInt n i k * octGammaInt m k j) : ℤ) : ℝ) := by
    push_cast
    rfl
  rw [hL, hCast]
  by_cases hmn : m = n <;> by_cases hij : i = j <;> simp [hmn, hij]

private theorem octYukawa_transpose_mul_self (phi : Fin 8 → ℝ) :
    (octYukawa phi)ᵀ * octYukawa phi =
      (∑ k : Fin 8, (phi k) ^ 2) • (1 : Matrix (Fin 8) (Fin 8) ℝ) := by
  let S : Matrix (Fin 8) (Fin 8) ℝ := ∑ m : Fin 7, phi m.succ • octGamma m
  have hST : Sᵀ = -S := by
    simp only [S, Matrix.transpose_sum, Matrix.transpose_smul, octGamma_transpose,
      smul_neg, Finset.sum_neg_distrib]
  have hSS : S * S = (-(∑ m : Fin 7, (phi m.succ) ^ 2)) • (1 : Matrix (Fin 8) (Fin 8) ℝ) := by
    have hPair : 2 • (S * S) =
        ∑ m : Fin 7, ∑ n : Fin 7,
          (phi m.succ * phi n.succ) • (octGamma m * octGamma n + octGamma n * octGamma m) := by
      have h1 : S * S = ∑ m : Fin 7, ∑ n : Fin 7,
          (phi m.succ * phi n.succ) • (octGamma m * octGamma n) := by
        calc
          S * S = ∑ m : Fin 7, (phi m.succ • octGamma m) * S := Finset.sum_mul ..
          _ = ∑ m : Fin 7, ∑ n : Fin 7, (phi m.succ • octGamma m) * (phi n.succ • octGamma n) := by
                refine Finset.sum_congr rfl fun m _ => Finset.mul_sum ..
          _ = ∑ m : Fin 7, ∑ n : Fin 7,
                (phi m.succ * phi n.succ) • (octGamma m * octGamma n) := by
                refine Finset.sum_congr rfl fun m _ => Finset.sum_congr rfl fun n _ => ?_
                rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
      have h2 : S * S = ∑ m : Fin 7, ∑ n : Fin 7,
          (phi m.succ * phi n.succ) • (octGamma n * octGamma m) := by
        rw [h1, Finset.sum_comm]
        refine Finset.sum_congr rfl fun m _ => Finset.sum_congr rfl fun n _ => ?_
        rw [mul_comm (phi n.succ) (phi m.succ)]
      calc
        2 • (S * S) = S * S + S * S := two_nsmul (S * S)
        _ = (∑ m : Fin 7, ∑ n : Fin 7, (phi m.succ * phi n.succ) • (octGamma m * octGamma n)) +
            (∑ m : Fin 7, ∑ n : Fin 7, (phi m.succ * phi n.succ) • (octGamma n * octGamma m)) := by
              nth_rw 1 [h1]
              nth_rw 1 [h2]
        _ = ∑ m : Fin 7, ∑ n : Fin 7,
              (phi m.succ * phi n.succ) • (octGamma m * octGamma n + octGamma n * octGamma m) := by
              rw [← Finset.sum_add_distrib]
              refine Finset.sum_congr rfl fun m _ => ?_
              rw [← Finset.sum_add_distrib]
              refine Finset.sum_congr rfl fun n _ => (smul_add ..).symm
    have hSimp : 2 • (S * S) =
        (-2 * ∑ m : Fin 7, (phi m.succ) ^ 2) • (1 : Matrix (Fin 8) (Fin 8) ℝ) := by
      rw [hPair]
      have hInner : ∀ m : Fin 7,
          (∑ n : Fin 7,
            (phi m.succ * phi n.succ) • (octGamma m * octGamma n + octGamma n * octGamma m)) =
          (-2 * (phi m.succ) ^ 2) • (1 : Matrix (Fin 8) (Fin 8) ℝ) := by
        intro m
        rw [Finset.sum_eq_single m]
        · rw [octGamma_clifford m m]
          simp only [↓reduceIte, smul_smul]
          congr 1
          ring
        · intro n _ hne
          rw [octGamma_clifford m n]
          simp [hne.symm]
        · intro h
          exact absurd (Finset.mem_univ m) h
      simp_rw [hInner]
      rw [← Finset.sum_smul, ← Finset.mul_sum]
    ext i j
    have hEntry := congrFun (congrFun hSimp i) j
    simp only [two_nsmul, Matrix.smul_apply, smul_eq_mul] at hEntry ⊢
    linarith
  have hY : octYukawa phi = phi 0 • (1 : Matrix (Fin 8) (Fin 8) ℝ) + S := rfl
  have hYT : (octYukawa phi)ᵀ = phi 0 • (1 : Matrix (Fin 8) (Fin 8) ℝ) - S := by
    rw [hY, Matrix.transpose_add, Matrix.transpose_smul, Matrix.transpose_one, hST, sub_eq_add_neg]
  rw [hYT, hY, sub_mul, mul_add, mul_add]
  rw [Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, smul_smul]
  rw [Matrix.smul_mul, Matrix.one_mul, Matrix.mul_smul, Matrix.mul_one, hSS]
  have hSum8 : (∑ k : Fin 8, (phi k) ^ 2) = (phi 0) ^ 2 + ∑ m : Fin 7, (phi m.succ) ^ 2 :=
    Fin.sum_univ_succ (fun k : Fin 8 => (phi k) ^ 2)
  rw [hSum8]
  ext i j
  simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
  ring

private theorem z2CubeInt_separates_all_pairs :
    ∀ a b : Fin 8, a ≠ b → ∃ g : Fin 8, z2CubeSignInt g a * z2CubeSignInt g b = -1 := by
  decide

private theorem z2Cube_separates_all_pairs (a b : Fin 8) (hne : a ≠ b) :
    ∃ g : Fin 8, z2CubeSign g a * z2CubeSign g b = -1 := by
  rcases z2CubeInt_separates_all_pairs a b hne with ⟨g, hg⟩
  refine ⟨g, ?_⟩
  unfold z2CubeSign
  exact_mod_cast hg

/-- Headline Theorem 2: Exact `Spin(7)` `Cl(0, 7)` octonion Clifford algebra, exact `S^7` Yukawa
    orthogonality `Phi(phi)^T Phi(phi) = ||phi||^2 I_8`, exact cardinality `28 = C(8, 2)` of
    antisymmetric Majorana bilinear pairs, exact vanishing of all `28 / 28` bilinears under
    unbroken `Z_2^3` sign-flip symmetry, and explicit Golterman-Shamir symmetry-breaking contrast. -/
theorem thm_usmg_spin7_28_bilinear_symmetry_cancellation :
    (∀ m : Fin 7, (octGamma m)ᵀ = -octGamma m) ∧
    (∀ m n : Fin 7, octGamma m * octGamma n + octGamma n * octGamma m =
      if m = n then (-2 : ℝ) • (1 : Matrix (Fin 8) (Fin 8) ℝ) else 0) ∧
    (∀ phi : Fin 8 → ℝ,
      (octYukawa phi)ᵀ * octYukawa phi =
        (∑ k : Fin 8, (phi k) ^ 2) • (1 : Matrix (Fin 8) (Fin 8) ℝ)) ∧
    (majoranaBilinearPairs.card = 28) ∧
    (∀ (B : Fin 8 → Fin 8 → ℝ),
      (∀ g a b : Fin 8, B a b = z2CubeSign g a * z2CubeSign g b * B a b) →
      ∀ a b : Fin 8, a ≠ b → B a b = 0) ∧
    (∀ (m : ℝ) (B : Fin 8 → Fin 8 → ℝ),
      m ≠ 0 → B 0 1 = m →
      ¬ (∀ g a b : Fin 8, B a b = z2CubeSign g a * z2CubeSign g b * B a b)) := by
  refine ⟨octGamma_transpose, octGamma_clifford, octYukawa_transpose_mul_self, by decide, ?_, ?_⟩
  · intro B hInv a b hne
    rcases z2Cube_separates_all_pairs a b hne with ⟨g, hg⟩
    have hEq := hInv g a b
    rw [hg] at hEq
    linarith
  · intro m B hm h01 hInv
    rcases z2Cube_separates_all_pairs 0 1 (by decide) with ⟨g, hg⟩
    have hEq := hInv g 0 1
    rw [hg, h01] at hEq
    have hZero : m = 0 := by linarith
    exact hm hZero

/-! ## Section 3: Exact Unquenched Determinant Reweighting and Covariance Backreaction -/

/-- Quenched uniform ensemble average `avgQ O = (1 / N) sum_i O_i`. -/
noncomputable def avgQ {N : ℕ} (O : Fin N → ℝ) : ℝ :=
  (∑ i : Fin N, O i) / (N : ℝ)

/-- Unquenched determinant-reweighted average `avgUnq w O = (sum_i w_i O_i) / (sum_i w_i)`. -/
noncomputable def avgUnq {N : ℕ} (w O : Fin N → ℝ) : ℝ :=
  (∑ i : Fin N, w i * O i) / (∑ i : Fin N, w i)

/-- Quenched covariance `covQ O w = avgQ ((O - avgQ O) (w - avgQ w))`. -/
noncomputable def covQ {N : ℕ} (O w : Fin N → ℝ) : ℝ :=
  avgQ (fun i => (O i - avgQ O) * (w i - avgQ w))

/-- Reweighting effective sample size `N_eff(w) = (sum_i w_i)^2 / (sum_i w_i^2)`. -/
noncomputable def effSampleSize {N : ℕ} (w : Fin N → ℝ) : ℝ :=
  (∑ i : Fin N, w i) ^ 2 / (∑ i : Fin N, (w i) ^ 2)

private theorem sum_pos_of_pos {N : ℕ} (hN : 0 < N) (w : Fin N → ℝ) (hw : ∀ i, 0 < w i) :
    0 < ∑ i : Fin N, w i := by
  have i0 : Fin N := ⟨0, hN⟩
  have h0 : 0 < w i0 := hw i0
  have hLe : w i0 ≤ ∑ i : Fin N, w i :=
    Finset.single_le_sum (fun i _ => le_of_lt (hw i)) (Finset.mem_univ i0)
  linarith

private theorem sum_sq_pos_of_pos {N : ℕ} (hN : 0 < N) (w : Fin N → ℝ) (hw : ∀ i, 0 < w i) :
    0 < ∑ i : Fin N, (w i) ^ 2 := by
  exact sum_pos_of_pos hN (fun i => (w i) ^ 2) (fun i => sq_pos_of_pos (hw i))

private theorem cauchy_schwarz_ones {N : ℕ} (w : Fin N → ℝ) :
    (∑ i : Fin N, w i) ^ 2 ≤ (N : ℝ) * ∑ i : Fin N, (w i) ^ 2 := by
  have hNonneg : 0 ≤ ∑ i : Fin N, ∑ j : Fin N, (w i - w j) ^ 2 :=
    Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ => sq_nonneg _
  have hExpand : (∑ i : Fin N, ∑ j : Fin N, (w i - w j) ^ 2) =
      2 * ((N : ℝ) * ∑ i : Fin N, (w i) ^ 2 - (∑ i : Fin N, w i) ^ 2) := by
    have hStep : ∀ i : Fin N, (∑ j : Fin N, (w i - w j) ^ 2) =
        (N : ℝ) * (w i) ^ 2 - 2 * w i * (∑ j : Fin N, w j) + ∑ j : Fin N, (w j) ^ 2 := by
      intro i
      have hSq : ∀ j : Fin N, (w i - w j) ^ 2 = (w i) ^ 2 + (-(2 * w i * w j)) + (w j) ^ 2 := by
        intro j; ring
      simp_rw [hSq, Finset.sum_add_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
        nsmul_eq_mul, Finset.sum_neg_distrib, ← Finset.mul_sum]
      ring
    have hMid : (∑ i : Fin N, 2 * w i * ∑ j : Fin N, w j) =
        2 * (∑ i : Fin N, w i) ^ 2 := by
      rw [← Finset.sum_mul, ← Finset.mul_sum]
      ring
    simp_rw [hStep]
    rw [Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.mul_sum, hMid,
      Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    ring
  linarith

/-- Headline Theorem 3: Exact unquenched determinant reweighting positivity, observable bounds,
    exact covariance backreaction identity `avgUnq w O - avgQ O = covQ O w / avgQ w`, exact
    vanishing for quenched constant weights, and Cauchy-Schwarz effective sample size ceiling
    `0 < N_eff(w) <= N`. -/
theorem thm_usmg_unquenched_reweighting_and_covariance_backreaction :
    (∀ (N : ℕ) (w O : Fin N → ℝ), 0 < N → (∀ i, 0 < w i) →
      0 < ∑ i : Fin N, w i ∧
      0 < avgQ w ∧
      avgUnq w O - avgQ O = covQ O w / avgQ w ∧
      (avgUnq w O = avgQ O ↔ covQ O w = 0) ∧
      0 < effSampleSize w ∧
      effSampleSize w ≤ (N : ℝ)) ∧
    (∀ (N : ℕ) (w O : Fin N → ℝ) (lo hi : ℝ), 0 < N → (∀ i, 0 < w i) →
      (∀ i, lo ≤ O i ∧ O i ≤ hi) →
      lo ≤ avgUnq w O ∧ avgUnq w O ≤ hi) ∧
    (∀ (N : ℕ) (O : Fin N → ℝ) (c : ℝ), 0 < N → 0 < c →
      avgUnq (fun _ : Fin N => c) O = avgQ O ∧ effSampleSize (fun _ : Fin N => c) = (N : ℝ)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro N w O hN hw
    have hNPos : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hN
    have hNNe : (N : ℝ) ≠ 0 := ne_of_gt hNPos
    have hWPos : 0 < ∑ i : Fin N, w i := sum_pos_of_pos hN w hw
    have hWNe : (∑ i : Fin N, w i) ≠ 0 := ne_of_gt hWPos
    have hAvgWPos : 0 < avgQ w := div_pos hWPos hNPos
    have hAvgWNe : avgQ w ≠ 0 := ne_of_gt hAvgWPos
    have hCovEq : covQ O w = avgQ (fun i => O i * w i) - avgQ O * avgQ w := by
      unfold covQ avgQ
      have hSum : (∑ i : Fin N, (O i - (∑ k : Fin N, O k) / (N : ℝ)) *
          (w i - (∑ k : Fin N, w k) / (N : ℝ))) =
          (∑ i : Fin N, O i * w i) -
            ((∑ i : Fin N, O i) * (∑ i : Fin N, w i)) / (N : ℝ) := by
        have hTerm : ∀ i : Fin N,
            (O i - (∑ k : Fin N, O k) / (N : ℝ)) * (w i - (∑ k : Fin N, w k) / (N : ℝ)) =
            O i * w i + (-(O i * ((∑ k : Fin N, w k) / (N : ℝ)))) +
            (-(((∑ k : Fin N, O k) / (N : ℝ)) * w i)) +
            (((∑ k : Fin N, O k) / (N : ℝ)) * ((∑ k : Fin N, w k) / (N : ℝ))) := by
          intro i; ring
        simp_rw [hTerm, Finset.sum_add_distrib, Finset.sum_neg_distrib,
          ← Finset.sum_mul, ← Finset.mul_sum, Finset.sum_const, Finset.card_univ,
          Fintype.card_fin, nsmul_eq_mul]
        field_simp [hNNe]
        ring
      rw [hSum]
      field_simp [hNNe]
    have hShift : avgUnq w O - avgQ O = covQ O w / avgQ w := by
      rw [hCovEq]
      unfold avgUnq avgQ
      have hComm : (∑ i : Fin N, w i * O i) = ∑ i : Fin N, O i * w i :=
        Finset.sum_congr rfl fun i _ => mul_comm (w i) (O i)
      rw [hComm]
      field_simp [hWNe, hNNe]
    have hIff : avgUnq w O = avgQ O ↔ covQ O w = 0 := by
      constructor
      · intro hEq
        have h0 : covQ O w / avgQ w = 0 := by linarith [hShift]
        exact (div_eq_zero_iff.mp h0).resolve_right hAvgWNe
      · intro h0
        rw [h0, zero_div] at hShift
        linarith
    have hSqPos : 0 < ∑ i : Fin N, (w i) ^ 2 := sum_sq_pos_of_pos hN w hw
    have hNeffPos : 0 < effSampleSize w := div_pos (sq_pos_of_pos hWPos) hSqPos
    have hNeffLe : effSampleSize w ≤ (N : ℝ) := by
      unfold effSampleSize
      rw [div_le_iff₀ hSqPos]
      have hCS := cauchy_schwarz_ones w
      linarith
    exact ⟨hWPos, hAvgWPos, hShift, hIff, hNeffPos, hNeffLe⟩
  · intro N w O lo hi hN hw hBounds
    have hWPos : 0 < ∑ i : Fin N, w i := sum_pos_of_pos hN w hw
    unfold avgUnq
    refine ⟨?_, ?_⟩
    · rw [le_div_iff₀ hWPos, Finset.mul_sum]
      refine Finset.sum_le_sum fun i _ => ?_
      have hLo := (hBounds i).1
      have hwi := le_of_lt (hw i)
      nlinarith
    · rw [div_le_iff₀ hWPos, Finset.mul_sum]
      refine Finset.sum_le_sum fun i _ => ?_
      have hHi := (hBounds i).2
      have hwi := le_of_lt (hw i)
      nlinarith
  · intro N O c hN hc
    have hNPos : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hN
    have hNNe : (N : ℝ) ≠ 0 := ne_of_gt hNPos
    have hcNe : c ≠ 0 := ne_of_gt hc
    refine ⟨?_, ?_⟩
    · unfold avgUnq avgQ
      rw [← Finset.mul_sum, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      field_simp [hcNe, hNNe]
    · unfold effSampleSize
      simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      field_simp [hcNe, hNNe]

/-! ## Section 4: Exact Symplectic Leapfrog Reversibility, Volume Preservation, and `S^7` Geodesics -/

/-- Phase-space state `(q, p)` for `n`-dimensional HMC leapfrog dynamics. -/
structure PhaseState (n : ℕ) where
  q : Fin n → ℝ
  p : Fin n → ℝ

/-- Momentum-reversal involution `R(q, p) = (q, -p)`. -/
def revPhase {n : ℕ} (s : PhaseState n) : PhaseState n :=
  { q := s.q, p := fun i => -(s.p i) }

/-- Single symplectic Velocity-Verlet / leapfrog step `Phi_dt` for an arbitrary force field `F`. -/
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

/-- `2 x 2` kick Jacobian `[[1, 0], [h a, 1]]`, drift Jacobian `[[1, dt], [0, 1]]`, and canonical `Omega`. -/
def kickJac (h a : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![1, 0; h * a, 1]

def driftJac (dt : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![1, dt; 0, 1]

def sympOmega : Matrix (Fin 2) (Fin 2) ℝ :=
  !![0, 1; -1, 0]

/-- Exact Riemannian geodesic flow on `S^7` (`theta = v * dt`, unit tangent `u = omega / v`). -/
noncomputable def sphereGeodesicPhi (phi u : Fin 8 → ℝ) (theta : ℝ) : Fin 8 → ℝ :=
  fun i => Real.cos theta * phi i + Real.sin theta * u i

noncomputable def sphereGeodesicOmega (phi u : Fin 8 → ℝ) (v theta : ℝ) : Fin 8 → ℝ :=
  fun i => -(v * Real.sin theta) * phi i + (v * Real.cos theta) * u i

private theorem dot8_geodesic_norms (phi u : Fin 8 → ℝ) (v theta : ℝ)
    (hPhi : (∑ i : Fin 8, (phi i) ^ 2) = 1)
    (hU : (∑ i : Fin 8, (u i) ^ 2) = 1)
    (hOrth : (∑ i : Fin 8, phi i * u i) = 0) :
    (∑ i : Fin 8, (sphereGeodesicPhi phi u theta i) ^ 2) = 1 ∧
    (∑ i : Fin 8, sphereGeodesicPhi phi u theta i * sphereGeodesicOmega phi u v theta i) = 0 ∧
    (∑ i : Fin 8, (sphereGeodesicOmega phi u v theta i) ^ 2) = v ^ 2 := by
  have hCS : (Real.cos theta) ^ 2 + (Real.sin theta) ^ 2 = 1 := Real.cos_sq_add_sin_sq theta
  refine ⟨?_, ?_, ?_⟩
  · unfold sphereGeodesicPhi
    have hExp : ∀ i : Fin 8, (Real.cos theta * phi i + Real.sin theta * u i) ^ 2 =
        (Real.cos theta) ^ 2 * (phi i) ^ 2 +
        (2 * Real.cos theta * Real.sin theta) * (phi i * u i) +
        (Real.sin theta) ^ 2 * (u i) ^ 2 := by intro i; ring
    simp_rw [hExp, Finset.sum_add_distrib, ← Finset.mul_sum, hPhi, hU, hOrth]
    nlinarith [hCS]
  · unfold sphereGeodesicPhi sphereGeodesicOmega
    have hExp : ∀ i : Fin 8,
        (Real.cos theta * phi i + Real.sin theta * u i) *
          (-(v * Real.sin theta) * phi i + (v * Real.cos theta) * u i) =
        (-(v * Real.cos theta * Real.sin theta)) * (phi i) ^ 2 +
        (v * ((Real.cos theta) ^ 2 - (Real.sin theta) ^ 2)) * (phi i * u i) +
        (v * Real.sin theta * Real.cos theta) * (u i) ^ 2 := by intro i; ring
    simp_rw [hExp, Finset.sum_add_distrib, ← Finset.mul_sum, hPhi, hU, hOrth]
    ring
  · unfold sphereGeodesicOmega
    have hExp : ∀ i : Fin 8,
        (-(v * Real.sin theta) * phi i + (v * Real.cos theta) * u i) ^ 2 =
        (v ^ 2 * (Real.sin theta) ^ 2) * (phi i) ^ 2 +
        (-(2 * v ^ 2 * Real.sin theta * Real.cos theta)) * (phi i * u i) +
        (v ^ 2 * (Real.cos theta) ^ 2) * (u i) ^ 2 := by intro i; ring
    simp_rw [hExp, Finset.sum_add_distrib, ← Finset.mul_sum, hPhi, hU, hOrth]
    nlinarith [hCS]

private theorem leapfrogStep_reversible {n : ℕ}
    (F : (Fin n → ℝ) → (Fin n → ℝ)) (dt : ℝ) (s : PhaseState n) :
    revPhase (leapfrogStep F dt (revPhase (leapfrogStep F dt s))) = s := by
  cases s with
  | mk q p =>
    simp only [revPhase, leapfrogStep, PhaseState.mk.injEq]
    have hQ : (fun i => q i + dt * (p i + dt / 2 * F q i) +
        dt * (-(p i + dt / 2 * F q i + dt / 2 * F (fun j => q j + dt * (p j + dt / 2 * F q j)) i) +
          dt / 2 * F (fun j => q j + dt * (p j + dt / 2 * F q j)) i)) = q := by
      funext i
      ring
    refine ⟨hQ, ?_⟩
    funext i
    rw [hQ]
    ring

private theorem leapfrogIter_step_right {n : ℕ}
    (F : (Fin n → ℝ) → (Fin n → ℝ)) (dt : ℝ) (k : ℕ) (s : PhaseState n) :
    leapfrogIter F dt (k + 1) s = leapfrogStep F dt (leapfrogIter F dt k s) := by
  induction k generalizing s with
  | zero => rfl
  | succ m ih =>
    simpa [leapfrogIter] using ih (leapfrogStep F dt s)

private theorem leapfrogIter_reversible {n : ℕ}
    (F : (Fin n → ℝ) → (Fin n → ℝ)) (dt : ℝ) (k : ℕ) (s : PhaseState n) :
    revPhase (leapfrogIter F dt k (revPhase (leapfrogIter F dt k s))) = s := by
  induction k generalizing s with
  | zero =>
    cases s with
    | mk q p =>
      simp only [leapfrogIter, revPhase]
      congr 1
      funext i
      ring
  | succ m ih =>
    rw [leapfrogIter_step_right F dt m s, leapfrogIter]
    have hMid := leapfrogStep_reversible F dt (leapfrogIter F dt m s)
    have hRevInv : ∀ u : PhaseState n, revPhase (revPhase u) = u := by
      intro u
      cases u with
      | mk q p =>
        simp only [revPhase]
        congr 1
        funext i
        ring
    have hStep : leapfrogStep F dt (revPhase (leapfrogStep F dt (leapfrogIter F dt m s))) =
        revPhase (leapfrogIter F dt m s) := by
      calc
        leapfrogStep F dt (revPhase (leapfrogStep F dt (leapfrogIter F dt m s)))
            = revPhase (revPhase (leapfrogStep F dt (revPhase (leapfrogStep F dt (leapfrogIter F dt m s))))) :=
              (hRevInv _).symm
        _ = revPhase (leapfrogIter F dt m s) := by rw [hMid]
    rw [hStep]
    exact ih s

/-- Headline Theorem 4: Exact `n`-dimensional symplectic leapfrog time-reversibility for every
    force field `F`, step size `dt`, and trajectory length `k`, exact unit phase-space Jacobian
    determinant `det(J_leapfrog) = 1` and symplectic 2-form invariance `J^T Omega J = Omega`,
    plus exact `S^7` Riemannian geodesic norm, tangency, and kinetic-energy conservation. -/
theorem thm_usmg_symplectic_leapfrog_reversibility_and_volume_preservation :
    (∀ (n : ℕ) (F : (Fin n → ℝ) → (Fin n → ℝ)) (dt : ℝ) (k : ℕ) (s : PhaseState n),
      revPhase (leapfrogIter F dt k (revPhase (leapfrogIter F dt k s))) = s) ∧
    (∀ (dt a0 a1 : ℝ),
      let J := kickJac (dt / 2) a1 * driftJac dt * kickJac (dt / 2) a0
      J.det = 1 ∧ Jᵀ * sympOmega * J = sympOmega) ∧
    (∀ (phi u : Fin 8 → ℝ) (v theta : ℝ),
      (∑ i : Fin 8, (phi i) ^ 2) = 1 →
      (∑ i : Fin 8, (u i) ^ 2) = 1 →
      (∑ i : Fin 8, phi i * u i) = 0 →
      (∑ i : Fin 8, (sphereGeodesicPhi phi u theta i) ^ 2) = 1 ∧
      (∑ i : Fin 8, sphereGeodesicPhi phi u theta i * sphereGeodesicOmega phi u v theta i) = 0 ∧
      (∑ i : Fin 8, (sphereGeodesicOmega phi u v theta i) ^ 2) = v ^ 2) := by
  refine ⟨?_, ?_, ?_⟩
  · intro n F dt k s
    exact leapfrogIter_reversible F dt k s
  · intro dt a0 a1
    dsimp only
    refine ⟨?_, ?_⟩
    · rw [Matrix.det_mul, Matrix.det_mul]
      simp [kickJac, driftJac, Matrix.det_fin_two]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [kickJac, driftJac, sympOmega, Matrix.mul_apply, Matrix.transpose_apply,
          Fin.sum_univ_two] <;> ring
  · intro phi u v theta hPhi hU hOrth
    exact dot8_geodesic_norms phi u v theta hPhi hU hOrth

/-! ## Section 5: Exact Luttinger-Zero Self-Energy Pole and Two-Pole Gap Theorem -/

/-- Minkowski self-energy pole `Sigma_M(omega; Delta) = Delta^2 / omega`. -/
noncomputable def sigmaMink (omega Delta : ℝ) : ℝ :=
  Delta ^ 2 / omega

/-- Minkowski Luttinger Green's function `G_M(omega; Delta) = (omega - Sigma_M(omega; Delta))^-1`. -/
noncomputable def greenMink (omega Delta : ℝ) : ℝ :=
  (omega - sigmaMink omega Delta)⁻¹

/-- Analytic continuation `G_M_cont(omega; Delta) = omega / (omega^2 - Delta^2)`. -/
noncomputable def greenMinkCont (omega Delta : ℝ) : ℝ :=
  omega / (omega ^ 2 - Delta ^ 2)

/-- Euclidean Matsubara self-energy pole `Sigma_E(i omega; Delta) = Delta^2 / (i omega) = -i Delta^2 / omega`
    and Green's function `G_E(omega; Delta) = (i omega - Sigma_E(i omega; Delta))^-1`. -/
noncomputable def greenEuclidLuttinger (omega Delta : ℝ) : ℂ :=
  (⟨0, omega⟩ - ((⟨Delta ^ 2, 0⟩ : ℂ) / ⟨0, omega⟩))⁻¹

/-- Analytic continuation `G_E_cont(omega; Delta) = -i omega / (omega^2 + Delta^2)`. -/
noncomputable def greenEuclidLuttingerCont (omega Delta : ℝ) : ℂ :=
  ⟨0, -(omega / (omega ^ 2 + Delta ^ 2))⟩

/-- Symmetry-breaking Euclidean bilinear mass propagator `G_mass(omega; m) = (i omega + m)^-1`. -/
noncomputable def greenEuclidMass (omega m : ℝ) : ℂ :=
  ⟨m, omega⟩⁻¹

private theorem greenMink_eq_cont (omega Delta : ℝ) (hw : omega ≠ 0) :
    greenMink omega Delta = greenMinkCont omega Delta := by
  unfold greenMink greenMinkCont sigmaMink
  have hSub : omega - Delta ^ 2 / omega = (omega ^ 2 - Delta ^ 2) / omega := by
    rw [eq_div_iff hw, sub_mul, div_mul_cancel₀ (Delta ^ 2) hw]
    ring
  rw [hSub, inv_div]

private theorem greenEuclidLuttinger_eq_cont (omega Delta : ℝ) (hw : omega ≠ 0) (hD : 0 < Delta) :
    greenEuclidLuttinger omega Delta = greenEuclidLuttingerCont omega Delta := by
  unfold greenEuclidLuttinger greenEuclidLuttingerCont
  have hDenPos : 0 < omega ^ 2 + Delta ^ 2 := by positivity
  have hDenNe : omega ^ 2 + Delta ^ 2 ≠ 0 := ne_of_gt hDenPos
  have hIomegaNe : (⟨0, omega⟩ : ℂ) ≠ 0 := by
    intro h0
    have := congrArg Complex.im h0
    exact hw this
  have hInvEq : (⟨0, omega⟩ - ((⟨Delta ^ 2, 0⟩ : ℂ) / ⟨0, omega⟩)) *
      (⟨0, -(omega / (omega ^ 2 + Delta ^ 2))⟩ : ℂ) = 1 := by
    have hDiv : ((⟨Delta ^ 2, 0⟩ : ℂ) / ⟨0, omega⟩) = ⟨0, -(Delta ^ 2 / omega)⟩ := by
      rw [div_eq_iff hIomegaNe]
      apply Complex.ext
      · simp [Complex.mul_re]
        field_simp [hw]
      · simp [Complex.mul_im]
    rw [hDiv]
    apply Complex.ext
    · simp [Complex.mul_re, Complex.sub_re, Complex.sub_im]
      field_simp [hw, hDenNe]
    · simp [Complex.mul_im, Complex.sub_re, Complex.sub_im]
  exact inv_eq_of_mul_eq_one_right hInvEq

/-- Headline Theorem 5: Exact Luttinger-zero self-energy pole theorem in both Minkowski
    (`G_M(omega) = omega / (omega^2 - Delta^2)`) and Euclidean (`G_E(omega) = -i omega / (omega^2 + Delta^2)`)
    conventions: exact zero `G(0) = 0`, exact two-pole gap `± Delta` with zero poles inside
    `|omega| < Delta`, exact vanishing `Re G_E(omega) = 0` and ceiling `|Im G_E(omega)| <= 1 / (2 Delta)`,
    contrasted against a symmetry-breaking bilinear mass where `Re G_mass(0) = 1 / m != 0`. -/
theorem thm_usmg_luttinger_zero_and_two_pole_gap :
    (∀ omega Delta : ℝ, omega ≠ 0 → greenMink omega Delta = greenMinkCont omega Delta) ∧
    (∀ Delta : ℝ, greenMinkCont 0 Delta = 0) ∧
    (∀ omega Delta : ℝ, 0 < Delta →
      (omega ^ 2 - Delta ^ 2 = 0 ↔ omega = Delta ∨ omega = -Delta) ∧
      (|omega| < Delta → omega ^ 2 - Delta ^ 2 < 0)) ∧
    (∀ omega Delta : ℝ, omega ≠ 0 → 0 < Delta →
      greenEuclidLuttinger omega Delta = greenEuclidLuttingerCont omega Delta ∧
      (greenEuclidLuttinger omega Delta).re = 0 ∧
      |(greenEuclidLuttinger omega Delta).im| ≤ 1 / (2 * Delta)) ∧
    (∀ Delta : ℝ, greenEuclidLuttingerCont 0 Delta = 0) ∧
    (∀ m : ℝ, m ≠ 0 →
      (greenEuclidMass 0 m).re = 1 / m ∧ (greenEuclidMass 0 m).re ≠ 0) := by
  refine ⟨greenMink_eq_cont, ?_, ?_, ?_, ?_, ?_⟩
  · intro Delta
    unfold greenMinkCont
    rw [zero_div]
  · intro omega Delta hD
    refine ⟨?_, ?_⟩
    · constructor
      · intro h0
        have hFac : (omega - Delta) * (omega + Delta) = 0 := by linarith
        rcases mul_eq_zero.mp hFac with h1 | h2
        · exact Or.inl (by linarith)
        · exact Or.inr (by linarith)
      · rintro (rfl | rfl) <;> ring
    · intro hAbs
      have hB := abs_lt.mp hAbs
      nlinarith
  · intro omega Delta hw hD
    have hEq := greenEuclidLuttinger_eq_cont omega Delta hw hD
    refine ⟨hEq, ?_, ?_⟩
    · rw [hEq]
      rfl
    · rw [hEq]
      dsimp only [greenEuclidLuttingerCont]
      rw [abs_neg, abs_div]
      have hDenPos : 0 < omega ^ 2 + Delta ^ 2 := by positivity
      have hTwoDPos : 0 < 2 * Delta := by positivity
      rw [abs_of_pos hDenPos, div_le_div_iff₀ hDenPos hTwoDPos]
      have hSq : 0 ≤ (|omega| - Delta) ^ 2 := sq_nonneg _
      have hAbsSq : |omega| ^ 2 = omega ^ 2 := sq_abs omega
      nlinarith
  · intro Delta
    unfold greenEuclidLuttingerCont
    apply Complex.ext <;> simp
  · intro m hm
    have hEq : greenEuclidMass 0 m = ⟨1 / m, 0⟩ := by
      unfold greenEuclidMass
      apply inv_eq_of_mul_eq_one_right
      apply Complex.ext
      · simp [Complex.mul_re]
        field_simp [hm]
      · simp [Complex.mul_im]
    rw [hEq]
    refine ⟨rfl, one_div_ne_zero hm⟩

end UnquenchedSpin7ChiralSMG
end Vibe
