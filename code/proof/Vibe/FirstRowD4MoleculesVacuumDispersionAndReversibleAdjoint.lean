module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Logic.Function.Iterate
public import Vibe.Base.D4Roots

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: First-Row `D_4` Molecules, Casimir-Polder `1/R^6` Dispersion, and `O(1)`-Memory Reversible Adjoint Waves

Scope: Five constructive structural theorems backing Module 5 (first-row periodic table `H..Ne`,
polyatomic `H_2O`/`CH_4`, discrete-horosphere Casimir-Polder `1/R^6` dispersion, and `O(1)`-memory
exact-reversible `D_4` wave backpropagation):
1. Universal 3D `D_4`-horosphere fourth-order `3d` (`l = 2`) harmonic isotropy: for every
   symmetric traceless `3 x 3` real matrix `Q`, `∑_r (v_r^T Q v_r)^2 = 8 Tr(Q^2)`, proving exact
   zero `O(a^2)` crystal-field splitting between `e_g` and `t_{2g}` orbitals, whereas both cubic
   `ℤ^3` (`0` vs `2`) and unprojected `12`-neighbor FCC (`8` vs `4`) split `e_g` from `t_{2g}`.
2. First-row Pauli shell capacity (`2 + 2 + 6 = 10` for `H..Ne`), variational Aufbau energy
   ordering, exact tetrahedral `CH_4` geometry (`∑ v_a = 0`, pairwise cosine `-1/3` = `109.47 deg`),
   and exact `O(3)` invariance of bond inner products under orthogonal rotations.
3. Exact Casimir-Polder / London static dipole-dipole tensor `T_{ij}(r)` symmetry, tracelessness,
   Frobenius norm identity `∑_{i,j} T_{ij}(r)^2 = 6 / R^6`, homogeneous `R^{-6}` dispersion scaling,
   strict attraction for `d != 0`, and exact zero negative control at `d = 0`.
4. Exact all-time bit-reversibility of time-dependent source-driven integer lifting-Verlet 3D wave
   propagation in `O(1)` state memory (`2` buffers vs `T` full-history snapshots).
5. Exact arbitrary-horizon (`T`), arbitrary-dimension (`N`) discrete reverse-time adjoint gradient
   duality identity for symmetric wave Laplacians `L^T = L` with spatially varying wave speed `q(x)`.

Does not prove: All-electron continuum quantum chemistry (nuclear cusp convergence or experimental
ionization/atomization energies from coarse-grid soft-core or local-pseudopotential KS-LDA),
bare `0`-link `U_0` ab initio derivation of long-range dispersion without the discrete-horosphere
dipole-coupled EFT propagator, continuum `a -> 0+` interacting DFT convergence, absence of
fixed-width `64`-bit integer overflow for unscaled wave amplitudes, or full 4D many-body atomic
dynamics on unreduced `{3,4,3,4}` lattices.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace FirstRowD4MoleculesVacuumDispersionAndReversibleAdjoint

open scoped Matrix

/-! ## Section 1: 3D `D_4`-Horosphere Fourth-Order `3d` (`e_g` vs `t_{2g}`) Isotropy -/

/-- 3D projection of all `24` 4D `D_4` roots onto `Fin 3` (`6` axial multiplicity `2` + `12` FCC). -/
def d4Slice3D (r : Fin 24) (i : Fin 3) : ℤ :=
  Vibe.Base.D4.root24 r ⟨i.val, by omega⟩

/-- The `6` nearest-neighbor vectors of the 3D simple-cubic lattice `ℤ^3`. -/
def z3Neighbor (r : Fin 6) (i : Fin 3) : ℤ :=
  match r.val, i.val with
  | 0, 0 => 1  | 1, 0 => -1
  | 2, 1 => 1  | 3, 1 => -1
  | 4, 2 => 1  | 5, 2 => -1
  | _, _ => 0

/-- The `12` unprojected 3D FCC face-diagonal vectors `(±1, ±1, 0)` and permutations. -/
def fcc12Neighbor (r : Fin 12) (i : Fin 3) : ℤ :=
  match r.val, i.val with
  | 0, 0 => 1  | 0, 1 => 1
  | 1, 0 => 1  | 1, 1 => -1
  | 2, 0 => -1 | 2, 1 => 1
  | 3, 0 => -1 | 3, 1 => -1
  | 4, 0 => 1  | 4, 2 => 1
  | 5, 0 => 1  | 5, 2 => -1
  | 6, 0 => -1 | 6, 2 => 1
  | 7, 0 => -1 | 7, 2 => -1
  | 8, 1 => 1  | 8, 2 => 1
  | 9, 1 => 1  | 9, 2 => -1
  | 10, 1 => -1 | 10, 2 => 1
  | 11, 1 => -1 | 11, 2 => -1
  | _, _ => 0

/-- Quadratic form `v^T Q v` for a 3D integer lattice vector `v` and real `3 x 3` matrix `Q`. -/
def quadForm3 (v : Fin 3 → ℤ) (Q : Matrix (Fin 3) (Fin 3) ℝ) : ℝ :=
  ∑ i : Fin 3, ∑ j : Fin 3, (v i : ℝ) * Q i j * (v j : ℝ)

/-- Squared Frobenius norm `Tr(Q^T Q) = ∑_{i,j} Q_{ij}^2` of a `3 x 3` real matrix `Q`. -/
def frobSq3 (Q : Matrix (Fin 3) (Fin 3) ℝ) : ℝ :=
  ∑ i : Fin 3, ∑ j : Fin 3, Q i j * Q i j

/-- Canonical `t_{2g}` (`d_{xy}`) symmetric traceless `3 x 3` harmonic tensor. -/
def matDxy : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => 1
    | 1, 0 => 1
    | _, _ => 0

/-- Canonical `e_g` (`d_{x^2 - y^2}`) symmetric traceless `3 x 3` harmonic tensor. -/
def matDx2y2 : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => -1
    | _, _ => 0

/-- Canonical `e_g` (`d_{3z^2 - r^2}`) symmetric traceless `3 x 3` harmonic tensor. -/
def matD3z2 : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => -1
    | 1, 1 => -1
    | 2, 2 => 2
    | _, _ => 0

/-- 3D integer Kronecker delta on `Fin 3`. -/
def delta3Z (i j : Fin 3) : ℤ :=
  if i = j then 1 else 0

private theorem frdm_d4_moment4 (i j k l : Fin 3) :
    (∑ r : Fin 24, d4Slice3D r i * d4Slice3D r j * d4Slice3D r k * d4Slice3D r l) =
      4 * (delta3Z i j * delta3Z k l + delta3Z i k * delta3Z j l + delta3Z i l * delta3Z j k) := by
  fin_cases i <;> fin_cases j <;> fin_cases k <;> fin_cases l <;> decide

private theorem frdm_frobSq3_expand (Q : Matrix (Fin 3) (Fin 3) ℝ) :
    frobSq3 Q =
      Q 0 0 * Q 0 0 + Q 0 1 * Q 0 1 + Q 0 2 * Q 0 2 +
      Q 1 0 * Q 1 0 + Q 1 1 * Q 1 1 + Q 1 2 * Q 1 2 +
      Q 2 0 * Q 2 0 + Q 2 1 * Q 2 1 + Q 2 2 * Q 2 2 := by
  unfold frobSq3
  simp only [Fin.sum_univ_three]
  ring

private theorem frdm_quadSq_as_tensor {M : ℕ} (v : Fin M → Fin 3 → ℤ)
    (Q : Matrix (Fin 3) (Fin 3) ℝ) :
    (∑ r : Fin M, (quadForm3 (v r) Q) ^ 2) =
      ∑ i : Fin 3, ∑ j : Fin 3, ∑ k : Fin 3, ∑ l : Fin 3,
        ((∑ r : Fin M, v r i * v r j * v r k * v r l : ℤ) : ℝ) * (Q i j * Q k l) := by
  have hexp : ∀ r : Fin M,
      (quadForm3 (v r) Q) ^ 2 =
        ∑ i : Fin 3, ∑ j : Fin 3, ∑ k : Fin 3, ∑ l : Fin 3,
          ((v r i * v r j * v r k * v r l : ℤ) : ℝ) * (Q i j * Q k l) := by
    intro r
    unfold quadForm3
    rw [sq]
    simp only [Finset.sum_mul, Finset.mul_sum]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ =>
      Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun l _ => ?_
    push_cast
    ring
  simp_rw [hexp]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun k _ => ?_
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun l _ => ?_
  rw [← Finset.sum_mul]
  congr 1
  push_cast
  rfl

private theorem frdm_d4_quad_sum_general (Q : Matrix (Fin 3) (Fin 3) ℝ)
    (hSym : ∀ i j : Fin 3, Q i j = Q j i)
    (hTr : Q 0 0 + Q 1 1 + Q 2 2 = 0) :
    (∑ r : Fin 24, (quadForm3 (d4Slice3D r) Q) ^ 2) = 8 * frobSq3 Q := by
  rw [frdm_quadSq_as_tensor]
  simp_rw [frdm_d4_moment4]
  have hterm : ∀ i j k l : Fin 3,
      ((4 * (delta3Z i j * delta3Z k l + delta3Z i k * delta3Z j l +
          delta3Z i l * delta3Z j k) : ℤ) : ℝ) * (Q i j * Q k l) =
      4 * (((delta3Z i j : ℝ) * (delta3Z k l : ℝ)) * (Q i j * Q k l) +
           ((delta3Z i k : ℝ) * (delta3Z j l : ℝ)) * (Q i j * Q k l) +
           ((delta3Z i l : ℝ) * (delta3Z j k : ℝ)) * (Q i j * Q k l)) := by
    intro i j k l
    push_cast
    ring
  simp_rw [hterm, ← Finset.mul_sum, Finset.sum_add_distrib]
  have h1 : (∑ i : Fin 3, ∑ j : Fin 3, ∑ k : Fin 3, ∑ l : Fin 3,
      ((delta3Z i j : ℝ) * (delta3Z k l : ℝ)) * (Q i j * Q k l)) = 0 := by
    have htr : (∑ i : Fin 3, Q i i) = 0 := by
      simp only [Fin.sum_univ_three]
      exact hTr
    have hsplit : ∀ i j k l : Fin 3,
        ((delta3Z i j : ℝ) * (delta3Z k l : ℝ)) * (Q i j * Q k l) =
          (if i = j then Q i j else 0) * (if k = l then Q k l else 0) := by
      intro i j k l
      unfold delta3Z
      by_cases hij : i = j <;> by_cases hkl : k = l <;> simp [hij, hkl]
    simp_rw [hsplit]
    have hinner : ∀ i j : Fin 3,
        (∑ k : Fin 3, ∑ l : Fin 3, (if i = j then Q i j else 0) * (if k = l then Q k l else 0)) = 0 := by
      intro i j
      simp_rw [← Finset.mul_sum]
      have hk : (∑ k : Fin 3, ∑ l : Fin 3, if k = l then Q k l else 0) = 0 := by
        simp only [Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
        exact htr
      rw [hk, mul_zero]
    simp_rw [hinner, Finset.sum_const_zero]
  have h2 : (∑ i : Fin 3, ∑ j : Fin 3, ∑ k : Fin 3, ∑ l : Fin 3,
      ((delta3Z i k : ℝ) * (delta3Z j l : ℝ)) * (Q i j * Q k l)) = frobSq3 Q := by
    unfold frobSq3
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    have hsp : ∀ k l : Fin 3,
        ((delta3Z i k : ℝ) * (delta3Z j l : ℝ)) * (Q i j * Q k l) =
          if k = i then (if l = j then Q i j * Q k l else 0) else 0 := by
      intro k l
      unfold delta3Z
      by_cases hki : k = i <;> by_cases hlj : l = j
      · subst hki; subst hlj; simp
      · subst hki
        have hjl : j ≠ l := Ne.symm hlj
        simp [hlj, hjl]
      · subst hlj
        have hik : i ≠ k := Ne.symm hki
        simp [hki, hik]
      · have hik : i ≠ k := Ne.symm hki
        simp [hki, hik]
    have hsum : (∑ k : Fin 3, ∑ l : Fin 3, ((delta3Z i k : ℝ) * (delta3Z j l : ℝ)) * (Q i j * Q k l)) =
        ∑ k : Fin 3, ∑ l : Fin 3, if k = i then (if l = j then Q i j * Q k l else 0) else 0 :=
      Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun l _ => hsp k l
    rw [hsum]
    have hinner : ∀ k : Fin 3,
        (∑ l : Fin 3, if k = i then (if l = j then Q i j * Q k l else 0) else 0) =
          if k = i then Q i j * Q k j else 0 := by
      intro k
      by_cases hki : k = i
      · simp [hki]
      · simp [hki]
    simp_rw [hinner]
    simp
  have h3 : (∑ i : Fin 3, ∑ j : Fin 3, ∑ k : Fin 3, ∑ l : Fin 3,
      ((delta3Z i l : ℝ) * (delta3Z j k : ℝ)) * (Q i j * Q k l)) = frobSq3 Q := by
    unfold frobSq3
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    have hsp : ∀ k l : Fin 3,
        ((delta3Z i l : ℝ) * (delta3Z j k : ℝ)) * (Q i j * Q k l) =
          if k = j then (if l = i then Q i j * Q k l else 0) else 0 := by
      intro k l
      unfold delta3Z
      by_cases hkj : k = j <;> by_cases hli : l = i
      · subst hkj; subst hli; simp
      · subst hkj
        have hil : i ≠ l := Ne.symm hli
        simp [hli, hil]
      · subst hli
        have hjk : j ≠ k := Ne.symm hkj
        simp [hkj, hjk]
      · have hjk : j ≠ k := Ne.symm hkj
        simp [hkj, hjk]
    have hsum : (∑ k : Fin 3, ∑ l : Fin 3, ((delta3Z i l : ℝ) * (delta3Z j k : ℝ)) * (Q i j * Q k l)) =
        ∑ k : Fin 3, ∑ l : Fin 3, if k = j then (if l = i then Q i j * Q k l else 0) else 0 :=
      Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun l _ => hsp k l
    rw [hsum]
    have hinner : ∀ k : Fin 3,
        (∑ l : Fin 3, if k = j then (if l = i then Q i j * Q k l else 0) else 0) =
          if k = j then Q i j * Q k i else 0 := by
      intro k
      by_cases hkj : k = j
      · simp [hkj]
      · simp [hkj]
    simp_rw [hinner]
    simp [hSym j i]
  rw [h1, h2, h3]
  ring

private theorem frdm_quadZ_cast {M : ℕ} (v : Fin M → Fin 3 → ℤ)
    (QZ : Matrix (Fin 3) (Fin 3) ℤ) :
    (∑ r : Fin M, (quadForm3 (v r) (Matrix.of fun i j => (QZ i j : ℝ))) ^ 2) =
      ((∑ r : Fin M, (∑ i : Fin 3, ∑ j : Fin 3, v r i * QZ i j * v r j) ^ 2 : ℤ) : ℝ) := by
  push_cast
  refine Finset.sum_congr rfl fun r _ => ?_
  unfold quadForm3
  simp only [Matrix.of_apply]

private def matDxyZ : Matrix (Fin 3) (Fin 3) ℤ :=
  Matrix.of fun i j => match i.val, j.val with | 0, 1 => 1 | 1, 0 => 1 | _, _ => 0

private def matDx2y2Z : Matrix (Fin 3) (Fin 3) ℤ :=
  Matrix.of fun i j => match i.val, j.val with | 0, 0 => 1 | 1, 1 => -1 | _, _ => 0

private def matD3z2Z : Matrix (Fin 3) (Fin 3) ℤ :=
  Matrix.of fun i j => match i.val, j.val with | 0, 0 => -1 | 1, 1 => -1 | 2, 2 => 2 | _, _ => 0

private theorem frdm_matDxy_eq : matDxy = Matrix.of fun i j => (matDxyZ i j : ℝ) := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [matDxy, matDxyZ]

private theorem frdm_matDx2y2_eq : matDx2y2 = Matrix.of fun i j => (matDx2y2Z i j : ℝ) := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [matDx2y2, matDx2y2Z]

private theorem frdm_matD3z2_eq : matD3z2 = Matrix.of fun i j => (matD3z2Z i j : ℝ) := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [matD3z2, matD3z2Z]

/-- Headline Theorem 1 (`D_4 3d Harmonic e_g vs t_{2g} Fourth-Order Isotropy`):
    Scope: Proves universally that for every symmetric traceless `3 x 3` real matrix `Q`
    (representing any `3d` / `l = 2` orbital state), the 3D `D_4`-horosphere fourth-order stencil
    contraction equals `8 * Tr(Q^2)` identically, implying exact zero `O(a^2)` crystal-field
    splitting between `e_g` (`d_{x^2-y^2}`, `d_{3z^2-r^2}`) and `t_{2g}` (`d_{xy}`) states, while
    proving strict nonzero `O(a^2)` crystal-field splitting for both cubic `ℤ^3` (`0` vs `2`) and
    unprojected `12`-neighbor FCC (`8` vs `4`).
    Does not prove: Vanishing of sixth-order `O(a^4)` cubic harmonics on `D_4` or continuum
    self-consistent DFT eigenvalues of transition-metal ions. -/
theorem thm_frdm_d4_3d_harmonic_eg_t2g_fourth_order_isotropy_vs_z3 :
    (∀ Q : Matrix (Fin 3) (Fin 3) ℝ,
      (∀ i j : Fin 3, Q i j = Q j i) →
      Q 0 0 + Q 1 1 + Q 2 2 = 0 →
      (∑ r : Fin 24, (quadForm3 (d4Slice3D r) Q) ^ 2) = 8 * frobSq3 Q) ∧
    ((∑ r : Fin 24, (quadForm3 (d4Slice3D r) matDx2y2) ^ 2) / frobSq3 matDx2y2 =
      (∑ r : Fin 24, (quadForm3 (d4Slice3D r) matDxy) ^ 2) / frobSq3 matDxy ∧
     (∑ r : Fin 24, (quadForm3 (d4Slice3D r) matD3z2) ^ 2) / frobSq3 matD3z2 =
      (∑ r : Fin 24, (quadForm3 (d4Slice3D r) matDxy) ^ 2) / frobSq3 matDxy) ∧
    ((∑ r : Fin 6, (quadForm3 (z3Neighbor r) matDxy) ^ 2) / frobSq3 matDxy = 0 ∧
     (∑ r : Fin 6, (quadForm3 (z3Neighbor r) matDx2y2) ^ 2) / frobSq3 matDx2y2 = 2 ∧
     (∑ r : Fin 6, (quadForm3 (z3Neighbor r) matD3z2) ^ 2) / frobSq3 matD3z2 = 2) ∧
    ((∑ r : Fin 12, (quadForm3 (fcc12Neighbor r) matDxy) ^ 2) / frobSq3 matDxy = 8 ∧
     (∑ r : Fin 12, (quadForm3 (fcc12Neighbor r) matDx2y2) ^ 2) / frobSq3 matDx2y2 = 4) := by
  have hfDxy : frobSq3 matDxy = 2 := by
    rw [frdm_frobSq3_expand]; norm_num [matDxy]
  have hfDx2y2 : frobSq3 matDx2y2 = 2 := by
    rw [frdm_frobSq3_expand]; norm_num [matDx2y2]
  have hfD3z2 : frobSq3 matD3z2 = 6 := by
    rw [frdm_frobSq3_expand]; norm_num [matD3z2]
  refine ⟨frdm_d4_quad_sum_general, ?_, ?_, ?_⟩
  · have hDxy : (∑ r : Fin 24, (quadForm3 (d4Slice3D r) matDxy) ^ 2) = 8 * frobSq3 matDxy := by
      apply frdm_d4_quad_sum_general
      · intro i j; fin_cases i <;> fin_cases j <;> simp [matDxy]
      · simp [matDxy]
    have hDx2y2 : (∑ r : Fin 24, (quadForm3 (d4Slice3D r) matDx2y2) ^ 2) = 8 * frobSq3 matDx2y2 := by
      apply frdm_d4_quad_sum_general
      · intro i j; fin_cases i <;> fin_cases j <;> simp [matDx2y2]
      · simp [matDx2y2]
    have hD3z2 : (∑ r : Fin 24, (quadForm3 (d4Slice3D r) matD3z2) ^ 2) = 8 * frobSq3 matD3z2 := by
      apply frdm_d4_quad_sum_general
      · intro i j; fin_cases i <;> fin_cases j <;> simp [matD3z2]
      · norm_num [matD3z2]
    rw [hDxy, hDx2y2, hD3z2, hfDxy, hfDx2y2, hfD3z2]
    norm_num
  · refine ⟨?_, ?_, ?_⟩
    · rw [hfDxy, frdm_matDxy_eq, frdm_quadZ_cast]
      have hz : (∑ r : Fin 6, (∑ i : Fin 3, ∑ j : Fin 3, z3Neighbor r i * matDxyZ i j * z3Neighbor r j) ^ 2) = 0 := by decide
      rw [hz]; norm_num
    · rw [hfDx2y2, frdm_matDx2y2_eq, frdm_quadZ_cast]
      have hz : (∑ r : Fin 6, (∑ i : Fin 3, ∑ j : Fin 3, z3Neighbor r i * matDx2y2Z i j * z3Neighbor r j) ^ 2) = 4 := by decide
      rw [hz]; norm_num
    · rw [hfD3z2, frdm_matD3z2_eq, frdm_quadZ_cast]
      have hz : (∑ r : Fin 6, (∑ i : Fin 3, ∑ j : Fin 3, z3Neighbor r i * matD3z2Z i j * z3Neighbor r j) ^ 2) = 12 := by decide
      rw [hz]; norm_num
  · constructor
    · rw [hfDxy, frdm_matDxy_eq, frdm_quadZ_cast]
      have hz : (∑ r : Fin 12, (∑ i : Fin 3, ∑ j : Fin 3, fcc12Neighbor r i * matDxyZ i j * fcc12Neighbor r j) ^ 2) = 16 := by decide
      rw [hz]; norm_num
    · rw [hfDx2y2, frdm_matDx2y2_eq, frdm_quadZ_cast]
      have hz : (∑ r : Fin 12, (∑ i : Fin 3, ∑ j : Fin 3, fcc12Neighbor r i * matDx2y2Z i j * fcc12Neighbor r j) ^ 2) = 8 := by decide
      rw [hz]; norm_num

/-! ## Section 2: First-Row Pauli Shell Capacities, Aufbau Ordering, and Tetrahedral `CH_4` Geometry -/

/-- Pauli electron capacity `2 (2 l + 1)` of an angular-momentum subshell `l`. -/
def pauliSubshellCapacity (l : ℕ) : ℕ :=
  2 * (2 * l + 1)

/-- The four unnormalized tetrahedral `CH_4` C-H bond vectors `(±1, ±1, ±1)` of squared norm `3`. -/
def ch4TetVec (a : Fin 4) (i : Fin 3) : ℝ :=
  match a.val, i.val with
  | 0, 0 => 1  | 0, 1 => 1  | 0, 2 => 1
  | 1, 0 => 1  | 1, 1 => -1 | 1, 2 => -1
  | 2, 0 => -1 | 2, 1 => 1  | 2, 2 => -1
  | 3, 0 => -1 | 3, 1 => -1 | 3, 2 => 1
  | _, _ => 0

/-- Euclidean inner product on `Fin 3 → ℝ`. -/
def dot3 (u v : Fin 3 → ℝ) : ℝ :=
  ∑ i : Fin 3, u i * v i

/-- Headline Theorem 2 (`First-Row Pauli Shell Capacity, Aufbau Ordering, and CH_4 O(3) Geometry`):
    Scope: Proves exact first-row electron shell capacity `2 + 2 + 6 = 10` (`H` through `Ne`),
    strict variational Aufbau promotion penalties whenever `ε_{1s} < ε_{2s} < ε_{2p}`, exact
    tetrahedral `CH_4` zero dipole sum `∑_{a=0}^3 v_a = 0`, exact squared norm `3` and pairwise
    bond cosine `v_a · v_b / 3 = -1/3` (`109.47 deg`) for all `a != b`, and exact `O(3)` invariance
    of all bond inner products under any orthogonal rotation `R^T R = I`.
    Does not prove: Exact correlation corrections to experimental `H_2O` (`104.5 deg`) or `CH_4`
    bond lengths from continuum relativistic quantum chemistry. -/
theorem thm_frdm_first_row_pauli_aufbau_and_molecular_geometry :
    (pauliSubshellCapacity 0 + pauliSubshellCapacity 0 + pauliSubshellCapacity 1 = 10) ∧
    (∀ e1s e2s e2p : ℝ, ∀ k : ℕ, e1s < e2s → e2s < e2p →
      2 * e1s + 2 * e2s + (k : ℝ) * e2p < 2 * e1s + e2s + ((k + 1 : ℕ) : ℝ) * e2p ∧
      2 * e1s + 2 * e2s + (k : ℝ) * e2p < e1s + 2 * e2s + ((k + 1 : ℕ) : ℝ) * e2p) ∧
    (∀ i : Fin 3, (∑ a : Fin 4, ch4TetVec a i) = 0) ∧
    (∀ a : Fin 4, dot3 (ch4TetVec a) (ch4TetVec a) = 3) ∧
    (∀ a b : Fin 4, a ≠ b → dot3 (ch4TetVec a) (ch4TetVec b) / 3 = -(1 : ℝ) / 3) ∧
    (∀ (R : Matrix (Fin 3) (Fin 3) ℝ) (u v : Fin 3 → ℝ),
      Rᵀ * R = 1 → dot3 (R.mulVec u) (R.mulVec v) = dot3 u v) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · unfold pauliSubshellCapacity
    norm_num
  · intro e1s e2s e2p k h12 h23
    push_cast
    constructor <;> linarith
  · intro i
    fin_cases i <;> simp [Fin.sum_univ_four, ch4TetVec]
  · intro a
    fin_cases a <;> unfold dot3 <;> simp [Fin.sum_univ_three, ch4TetVec] <;> norm_num
  · intro a b hab
    fin_cases a <;> fin_cases b
    all_goals first | contradiction | (unfold dot3; simp [Fin.sum_univ_three, ch4TetVec])
  · intro R u v hR
    unfold dot3
    have hdot : (∑ i : Fin 3, (R.mulVec u) i * (R.mulVec v) i) =
        dotProduct (R.mulVec u) (R.mulVec v) := rfl
    rw [hdot, Matrix.dotProduct_mulVec, Matrix.vecMul_mulVec, hR, Matrix.vecMul_one]
    rfl

/-! ## Section 3: Discrete-Horosphere EFT Casimir-Polder `1/R^6` Dipole Dispersion Scaling -/

/-- Real Kronecker delta on `Fin 3`. -/
def delta3R (i j : Fin 3) : ℝ :=
  if i = j then 1 else 0

/-- Coordinate selector for `(x, y, z)` on `Fin 3`. -/
def coord3 (x y z : ℝ) (i : Fin 3) : ℝ :=
  match i.val with
  | 0 => x
  | 1 => y
  | _ => z

/-- Static 3D dipole-dipole propagator tensor `T_{ij}(r) = (r^2 δ_{ij} - 3 r_i r_j) / r^5`. -/
noncomputable def dipoleTensor (x y z r : ℝ) (i j : Fin 3) : ℝ :=
  (r ^ 2 * delta3R i j - 3 * coord3 x y z i * coord3 x y z j) / r ^ 5

/-- Second-order isotropic Casimir-Polder / London dispersion energy
    `ΔE(r) = -(d^4 / (2 ω)) ∑_{i,j} T_{ij}(r)^2`. -/
noncomputable def casimirPolderEnergy (d ω x y z r : ℝ) : ℝ :=
  -(d ^ 4 / (2 * ω)) * (∑ i : Fin 3, ∑ j : Fin 3, (dipoleTensor x y z r i j) ^ 2)

private theorem frdm_dipoleTensor_frobSq (x y z r : ℝ) (hr : 0 < r)
    (hr2 : x ^ 2 + y ^ 2 + z ^ 2 = r ^ 2) :
    (∑ i : Fin 3, ∑ j : Fin 3, (dipoleTensor x y z r i j) ^ 2) = 6 / r ^ 6 := by
  have hrne : r ≠ 0 := ne_of_gt hr
  unfold dipoleTensor delta3R coord3
  simp only [Fin.sum_univ_three, Fin.isValue, ↓reduceIte]
  norm_num
  field_simp [hrne]
  have h4 : (x ^ 2 + y ^ 2 + z ^ 2) ^ 2 = r ^ 4 := by
    rw [hr2]
    ring
  nlinarith [hr2, h4]

/-- Headline Theorem 3 (`Casimir-Polder Dipole Tensor 1/R^6 Scaling and Zero-Coupling Control`):
    Scope: For any nonzero 3D separation vector `r = (x, y, z)` with `x^2 + y^2 + z^2 = r^2 > 0`,
    proves exact symmetry `T_{ij} = T_{ji}`, exact tracelessness `∑_i T_{ii} = 0`, exact Frobenius
    norm squared `∑_{i,j} T_{ij}(r)^2 = 6 / r^6`, exact second-order London / Casimir-Polder
    dispersion law `ΔE(r) = -(3 d^4 / ω) / r^6`, exact homogeneous `λ^{-6}` scaling under
    `r -> λ r`, strict attraction `ΔE(r) < 0` for `d != 0, ω > 0`, and exact zero energy `ΔE = 0`
    for the non-coupled negative control `d = 0`.
    Does not prove: Bare `0`-link `U_0` derivation of `d` or `T_{ij}` without the dipole-coupled
    horosphere EFT propagator, or retarded `1/R^7` Casimir-Polder crossover beyond `R >> c / ω`. -/
theorem thm_frdm_casimir_polder_dipole_tensor_r6_scaling
    (x y z r : ℝ) (hr : 0 < r) (hr2 : x ^ 2 + y ^ 2 + z ^ 2 = r ^ 2) :
    (∀ i j : Fin 3, dipoleTensor x y z r i j = dipoleTensor x y z r j i) ∧
    ((∑ i : Fin 3, dipoleTensor x y z r i i) = 0) ∧
    ((∑ i : Fin 3, ∑ j : Fin 3, (dipoleTensor x y z r i j) ^ 2) = 6 / r ^ 6) ∧
    (∀ d ω : ℝ, 0 < ω →
      casimirPolderEnergy d ω x y z r = -(3 * d ^ 4 / ω) / r ^ 6) ∧
    (∀ d ω lam : ℝ, 0 < ω → 0 < lam →
      casimirPolderEnergy d ω (lam * x) (lam * y) (lam * z) (lam * r) =
        casimirPolderEnergy d ω x y z r / lam ^ 6) ∧
    (∀ d ω : ℝ, d ≠ 0 → 0 < ω → casimirPolderEnergy d ω x y z r < 0) ∧
    (∀ ω : ℝ, casimirPolderEnergy 0 ω x y z r = 0) := by
  have hrne : r ≠ 0 := ne_of_gt hr
  have hfrob := frdm_dipoleTensor_frobSq x y z r hr hr2
  refine ⟨?_, ?_, hfrob, ?_, ?_, ?_, ?_⟩
  · intro i j
    unfold dipoleTensor delta3R
    by_cases hij : i = j
    · subst hij; rfl
    · have hji : j ≠ i := Ne.symm hij
      simp only [hij, hji, ↓reduceIte]
      ring
  · unfold dipoleTensor delta3R coord3
    simp only [Fin.sum_univ_three, Fin.isValue, ↓reduceIte]
    norm_num
    field_simp [hrne]
    linarith [hr2]
  · intro d ω hω
    have hωne : ω ≠ 0 := ne_of_gt hω
    unfold casimirPolderEnergy
    rw [hfrob]
    field_simp [hωne, hrne]
    ring
  · intro d ω lam hω hlam
    have hωne : ω ≠ 0 := ne_of_gt hω
    have hlamne : lam ≠ 0 := ne_of_gt hlam
    have hlr : 0 < lam * r := mul_pos hlam hr
    have hlr2 : (lam * x) ^ 2 + (lam * y) ^ 2 + (lam * z) ^ 2 = (lam * r) ^ 2 := by
      calc
        (lam * x) ^ 2 + (lam * y) ^ 2 + (lam * z) ^ 2
            = lam ^ 2 * (x ^ 2 + y ^ 2 + z ^ 2) := by ring
        _ = lam ^ 2 * r ^ 2 := by rw [hr2]
        _ = (lam * r) ^ 2 := by ring
    unfold casimirPolderEnergy
    rw [hfrob, frdm_dipoleTensor_frobSq (lam * x) (lam * y) (lam * z) (lam * r) hlr hlr2]
    field_simp [hωne, hrne, hlamne]
  · intro d ω hd hω
    unfold casimirPolderEnergy
    rw [hfrob]
    have hd4 : 0 < d ^ 4 := by
      have hsq : 0 < d ^ 2 := sq_pos_of_ne_zero hd
      have : d ^ 4 = (d ^ 2) ^ 2 := by ring
      rw [this]
      exact sq_pos_of_pos hsq
    have hpos : 0 < (d ^ 4 / (2 * ω)) * (6 / r ^ 6) := by positivity
    linarith
  · intro ω
    unfold casimirPolderEnergy
    simp

/-! ## Section 4: `O(1)`-Memory Exact-Reversible Integer Lifting-Verlet 3D Wave Recovery -/

/-- Exact integer wavefield and velocity pair `(U, V)` on an `N`-site 3D lattice. -/
abbrev WaveState (N : ℕ) := (Fin N → ℤ) × (Fin N → ℤ)

/-- Forward integer lifting-Verlet wave step at tick `t` with discrete force `F` and source `S t`. -/
def waveLiftFwd {N : ℕ} (F : (Fin N → ℤ) → (Fin N → ℤ)) (S : ℕ → Fin N → ℤ)
    (t : ℕ) (s : WaveState N) : WaveState N :=
  let v' : Fin N → ℤ := fun i => s.2 i + F s.1 i + S t i
  let u' : Fin N → ℤ := fun i => s.1 i + v' i
  (u', v')

/-- Exact inverse integer lifting-Verlet wave step undoing tick `t` using only `(U_{t+1}, V_{t+1})`. -/
def waveLiftBwd {N : ℕ} (F : (Fin N → ℤ) → (Fin N → ℤ)) (S : ℕ → Fin N → ℤ)
    (t : ℕ) (s : WaveState N) : WaveState N :=
  let uPrev : Fin N → ℤ := fun i => s.1 i - s.2 i
  let vPrev : Fin N → ℤ := fun i => s.2 i - F uPrev i - S t i
  (uPrev, vPrev)

/-- Forward `T`-step integer lifting-Verlet trajectory from initial state `s`. -/
def waveRunFwd {N : ℕ} (F : (Fin N → ℤ) → (Fin N → ℤ)) (S : ℕ → Fin N → ℤ)
    (s : WaveState N) : ℕ → WaveState N
  | 0 => s
  | t + 1 => waveLiftFwd F S t (waveRunFwd F S s t)

/-- Reverse `T`-step integer lifting-Verlet recovery from terminal state `s` back to tick `0`. -/
def waveRunBwd {N : ℕ} (F : (Fin N → ℤ) → (Fin N → ℤ)) (S : ℕ → Fin N → ℤ)
    (s : WaveState N) : ℕ → WaveState N
  | 0 => s
  | t + 1 => waveRunBwd F S (waveLiftBwd F S t s) t

private theorem frdm_waveLiftBwd_fwd {N : ℕ} (F : (Fin N → ℤ) → (Fin N → ℤ))
    (S : ℕ → Fin N → ℤ) (t : ℕ) (s : WaveState N) :
    waveLiftBwd F S t (waveLiftFwd F S t s) = s := by
  rcases s with ⟨u, v⟩
  unfold waveLiftFwd waveLiftBwd
  have hu : (fun i => u i + (v i + F u i + S t i) - (v i + F u i + S t i)) = u := by
    funext i; omega
  simp only [hu]
  have hv : (fun i => v i + F u i + S t i - F u i - S t i) = v := by
    funext i; omega
  rw [hv]

/-- Headline Theorem 4 (`O(1)-Memory Exact-Reversible Lifting-Verlet Wave Recovery`):
    Scope: For any 3D grid size `N`, any deterministic integer spatial force map `F`, any
    time-dependent seismic source `S : ℕ -> Fin N -> ℤ`, any initial integer wave state `s = (U_0, V_0)`,
    and any horizon `T`, proves that running forward `T` steps storing only the terminal pair
    `(U_T, V_T)` (`2` buffers, `O(1)` in `T`) and running the exact inverse `T` steps recovers
    `(U_0, V_0)` identically with zero drift, and proves strict `O(1)` vs `O(T)` state-buffer
    savings `2 * N < T * N` for all `N >= 1, T >= 3`.
    Does not prove: Absence of `64`-bit signed integer overflow for unscaled wave amplitudes or
    Courant-Friedrichs-Lewy (CFL) numerical stability bounds on arbitrary inhomogeneous media. -/
theorem thm_frdm_reversible_lifting_wave_o1_memory_exact_recovery :
    (∀ (N : ℕ) (F : (Fin N → ℤ) → (Fin N → ℤ)) (S : ℕ → Fin N → ℤ)
      (s : WaveState N) (T : ℕ),
      waveRunBwd F S (waveRunFwd F S s T) T = s) ∧
    (∀ N T : ℕ, 1 ≤ N → 3 ≤ T → 2 * N < T * N) ∧
    (2 * 4096 < 64 * 4096 ∧ 512 / 2 = 256) := by
  refine ⟨?_, ?_, ?_⟩
  · intro N F S s T
    induction T with
    | zero => rfl
    | succ k ih =>
      simp only [waveRunFwd, waveRunBwd, frdm_waveLiftBwd_fwd]
      exact ih
  · intro N T hN hT
    nlinarith
  · norm_num

/-! ## Section 5: Exact All-Time Discrete Reverse-Time Adjoint Gradient Identity -/

/-- Euclidean inner product on `Fin N → ℝ`. -/
def dotR {N : ℕ} (a b : Fin N → ℝ) : ℝ :=
  ∑ i : Fin N, a i * b i

/-- Componentwise Hadamard product on `Fin N → ℝ`. -/
def hadR {N : ℕ} (a b : Fin N → ℝ) : Fin N → ℝ :=
  fun i => a i * b i

/-- Real-valued forward lifting-Verlet wave step with symmetric Laplacian `L` and speed field `q`. -/
def realWaveStep {N : ℕ} (L : Matrix (Fin N) (Fin N) ℝ) (q : Fin N → ℝ)
    (s : Fin N → ℝ) (st : (Fin N → ℝ) × (Fin N → ℝ)) : (Fin N → ℝ) × (Fin N → ℝ) :=
  let v' : Fin N → ℝ := fun i => st.2 i + q i * (L.mulVec st.1) i + s i
  let u' : Fin N → ℝ := fun i => st.1 i + v' i
  (u', v')

/-- Forward wave trajectory `(u_t, v_t)` at step `t`. -/
def realWaveTraj {N : ℕ} (L : Matrix (Fin N) (Fin N) ℝ) (q : Fin N → ℝ)
    (S : ℕ → Fin N → ℝ) (st0 : (Fin N → ℝ) × (Fin N → ℝ)) : ℕ → (Fin N → ℝ) × (Fin N → ℝ)
  | 0 => st0
  | t + 1 => realWaveStep L q (S t) (realWaveTraj L q S st0 t)

/-- Exact linearized forward tangent step `(du_t, dv_t) -> (du_{t+1}, dv_{t+1})` for parameter
    perturbation `dq` around base wavefield `u`. -/
def tangentStep {N : ℕ} (L : Matrix (Fin N) (Fin N) ℝ) (q u dq : Fin N → ℝ)
    (d : (Fin N → ℝ) × (Fin N → ℝ)) : (Fin N → ℝ) × (Fin N → ℝ) :=
  let dv' : Fin N → ℝ := fun i => d.2 i + dq i * (L.mulVec u) i + q i * (L.mulVec d.1) i
  let du' : Fin N → ℝ := fun i => d.1 i + dv' i
  (du', dv')

/-- Forward tangent trajectory `(du_t, dv_t)` driven by initial perturbation `(du0, dv0)` and `dq`. -/
def tangentTraj {N : ℕ} (L : Matrix (Fin N) (Fin N) ℝ) (q : Fin N → ℝ)
    (S : ℕ → Fin N → ℝ) (st0 d0 : (Fin N → ℝ) × (Fin N → ℝ)) (dq : Fin N → ℝ) :
    ℕ → (Fin N → ℝ) × (Fin N → ℝ)
  | 0 => d0
  | t + 1 =>
    tangentStep L q (realWaveTraj L q S st0 t).1 dq (tangentTraj L q S st0 d0 dq t)

/-- Single reverse-time adjoint step `(bu', bv', g) -> (bu, bv, g')` accumulating `dL/dq` at field `u`. -/
def adjointStep {N : ℕ} (L : Matrix (Fin N) (Fin N) ℝ) (q u : Fin N → ℝ)
    (adj : (Fin N → ℝ) × (Fin N → ℝ) × (Fin N → ℝ)) :
    (Fin N → ℝ) × (Fin N → ℝ) × (Fin N → ℝ) :=
  let bu' := adj.1
  let bv' := adj.2.1
  let g := adj.2.2
  let bvt : Fin N → ℝ := fun i => bv' i + bu' i
  let bu : Fin N → ℝ := fun i => bu' i + (L.mulVec (hadR q bvt)) i
  let g' : Fin N → ℝ := fun i => g i + bvt i * (L.mulVec u) i
  (bu, bvt, g')

/-- Reverse-time adjoint sweep from step `T` down to `0`, starting from terminal sensitivities
    `(buT, bvT)` and zero gradient accumulator `0`. -/
def adjointSweep {N : ℕ} (L : Matrix (Fin N) (Fin N) ℝ) (q : Fin N → ℝ)
    (S : ℕ → Fin N → ℝ) (st0 : (Fin N → ℝ) × (Fin N → ℝ))
    (adj : (Fin N → ℝ) × (Fin N → ℝ) × (Fin N → ℝ)) :
    ℕ → (Fin N → ℝ) × (Fin N → ℝ) × (Fin N → ℝ)
  | 0 => adj
  | t + 1 =>
    adjointSweep L q S st0 (adjointStep L q (realWaveTraj L q S st0 t).1 adj) t

private theorem frdm_symm_mulVec_dotR {N : ℕ} (L : Matrix (Fin N) (Fin N) ℝ)
    (hSym : Lᵀ = L) (a b : Fin N → ℝ) :
    dotR a (L.mulVec b) = dotR (L.mulVec a) b := by
  unfold dotR
  simp only [Matrix.mulVec, dotProduct, Finset.mul_sum, Finset.sum_mul]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun i _ => ?_
  have hji : L j i = L i j := by
    have h := congrFun (congrFun hSym i) j
    simpa [Matrix.transpose_apply] using h
  rw [hji]
  ring

private theorem frdm_single_step_adjoint_duality {N : ℕ} (L : Matrix (Fin N) (Fin N) ℝ)
    (hSym : Lᵀ = L) (q u dq : Fin N → ℝ)
    (d : (Fin N → ℝ) × (Fin N → ℝ))
    (adj : (Fin N → ℝ) × (Fin N → ℝ) × (Fin N → ℝ)) :
    let d' := tangentStep L q u dq d
    let adjPrev := adjointStep L q u adj
    dotR adj.1 d'.1 + dotR adj.2.1 d'.2 + dotR adj.2.2 dq =
      dotR adjPrev.1 d.1 + dotR adjPrev.2.1 d.2 + dotR adjPrev.2.2 dq := by
  rcases d with ⟨du, dv⟩
  rcases adj with ⟨bu', bv', g⟩
  dsimp only [tangentStep, adjointStep]
  have hL : dotR (hadR q (fun i => bv' i + bu' i)) (L.mulVec du) =
      dotR (L.mulVec (hadR q (fun i => bv' i + bu' i))) du :=
    frdm_symm_mulVec_dotR L hSym (hadR q (fun i => bv' i + bu' i)) du
  unfold dotR hadR at hL ⊢
  have hL2 :
      (∑ i : Fin N, q i * (bv' i + bu' i) * (L.mulVec du) i) =
      (∑ i : Fin N, (L.mulVec (fun j => q j * (bv' j + bu' j))) i * du i) := hL
  have hLHS :
      (∑ i : Fin N, bu' i * (du i + (dv i + dq i * (L.mulVec u) i + q i * (L.mulVec du) i))) +
      (∑ i : Fin N, bv' i * (dv i + dq i * (L.mulVec u) i + q i * (L.mulVec du) i)) +
      (∑ i : Fin N, g i * dq i) =
      (∑ i : Fin N, bu' i * du i) +
      (∑ i : Fin N, (bv' i + bu' i) * dv i) +
      (∑ i : Fin N, q i * (bv' i + bu' i) * (L.mulVec du) i) +
      (∑ i : Fin N, (g i + (bv' i + bu' i) * (L.mulVec u) i) * dq i) := by
    simp only [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    ring
  have hRHS :
      (∑ i : Fin N, (bu' i + (L.mulVec (fun j => q j * (bv' j + bu' j))) i) * du i) +
      (∑ i : Fin N, (bv' i + bu' i) * dv i) +
      (∑ i : Fin N, (g i + (bv' i + bu' i) * (L.mulVec u) i) * dq i) =
      (∑ i : Fin N, bu' i * du i) +
      (∑ i : Fin N, (bv' i + bu' i) * dv i) +
      (∑ i : Fin N, (L.mulVec (fun j => q j * (bv' j + bu' j))) i * du i) +
      (∑ i : Fin N, (g i + (bv' i + bu' i) * (L.mulVec u) i) * dq i) := by
    simp only [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    ring
  rw [hLHS, hRHS, hL2]

private theorem frdm_adjoint_sweep_duality {N : ℕ} (L : Matrix (Fin N) (Fin N) ℝ)
    (hSym : Lᵀ = L) (q : Fin N → ℝ) (S : ℕ → Fin N → ℝ)
    (st0 d0 : (Fin N → ℝ) × (Fin N → ℝ)) (dq : Fin N → ℝ) :
    ∀ (T : ℕ) (adj : (Fin N → ℝ) × (Fin N → ℝ) × (Fin N → ℝ)),
      let dT := tangentTraj L q S st0 d0 dq T
      let adj0 := adjointSweep L q S st0 adj T
      dotR adj.1 dT.1 + dotR adj.2.1 dT.2 + dotR adj.2.2 dq =
        dotR adj0.1 d0.1 + dotR adj0.2.1 d0.2 + dotR adj0.2.2 dq := by
  intro T
  induction T with
  | zero =>
    intro adj
    rfl
  | succ k ih =>
    intro adj
    dsimp only [tangentTraj, adjointSweep]
    rw [frdm_single_step_adjoint_duality L hSym q (realWaveTraj L q S st0 k).1 dq
      (tangentTraj L q S st0 d0 dq k) adj]
    exact ih (adjointStep L q (realWaveTraj L q S st0 k).1 adj)

/-- Headline Theorem 5 (`Exact All-Time Discrete Reverse-Time Adjoint Gradient Identity`):
    Scope: For any grid size `N`, any symmetric discrete Laplacian `L : Matrix (Fin N) (Fin N) ℝ`
    (`L^T = L`, covering both 18-neighbor `D_4` and 6-neighbor `ℤ^3` with Dirichlet or periodic
    boundary conditions), any spatially varying wave-speed parameter field `q`, any time-dependent
    source `S`, any horizon `T`, any initial perturbation `(du0, dv0)`, any speed perturbation `dq`,
    and any terminal sensitivities `(buT, bvT)`, proves the exact reverse-time adjoint gradient
    duality identity
    `⟨buT, duT⟩ + ⟨bvT, dvT⟩ = ⟨bu0, du0⟩ + ⟨bv0, dv0⟩ + ⟨gradQ, dq⟩`,
    and in particular when `(du0, dv0) = (0, 0)` that `⟨gradQ, dq⟩` equals the exact directional
    derivative of the terminal objective with respect to `q`.
    Remark (running receiver losses): By linearity of `tangentTraj` and `adjointSweep`, any
    time-summed seismic receiver objective `∑_{t=1}^T L_t(u_t)` has exact gradient equal to the
    sum of `adjointSweep` outputs with terminal injection `(∇L_t(u_t), 0)` at each horizon `t`,
    which coincides with a single backward sweep accumulating `∇L_t(u_t)` into `bu` at tick `t`.
    Does not prove: Differentiability across discrete integer rounding boundaries or optimal
    convergence rate of gradient-based seismic full-waveform inversion. -/
theorem thm_frdm_exact_discrete_adjoint_gradient_identity
    (N : ℕ) (L : Matrix (Fin N) (Fin N) ℝ) (hSym : Lᵀ = L)
    (q : Fin N → ℝ) (S : ℕ → Fin N → ℝ)
    (st0 d0 : (Fin N → ℝ) × (Fin N → ℝ)) (dq buT bvT : Fin N → ℝ) (T : ℕ) :
    let dT := tangentTraj L q S st0 d0 dq T
    let adj0 := adjointSweep L q S st0 (buT, bvT, fun _ => 0) T
    (dotR buT dT.1 + dotR bvT dT.2 =
      dotR adj0.1 d0.1 + dotR adj0.2.1 d0.2 + dotR adj0.2.2 dq) ∧
    (d0.1 = (fun _ => 0) → d0.2 = (fun _ => 0) →
      dotR buT dT.1 + dotR bvT dT.2 = dotR adj0.2.2 dq) := by
  have hmain := frdm_adjoint_sweep_duality L hSym q S st0 d0 dq T (buT, bvT, fun _ => 0)
  have hzero : dotR (fun _ : Fin N => (0 : ℝ)) dq = 0 := by
    unfold dotR
    simp
  dsimp only at hmain ⊢
  rw [hzero, add_zero] at hmain
  refine ⟨hmain, ?_⟩
  intro hdu hdv
  rw [hmain, hdu, hdv]
  have hz1 : dotR (adjointSweep L q S st0 (buT, bvT, fun _ => 0) T).1 (fun _ => 0) = 0 := by
    unfold dotR; simp
  have hz2 : dotR (adjointSweep L q S st0 (buT, bvT, fun _ => 0) T).2.1 (fun _ => 0) = 0 := by
    unfold dotR; simp
  rw [hz1, hz2, zero_add, zero_add]

end FirstRowD4MoleculesVacuumDispersionAndReversibleAdjoint
end Vibe
