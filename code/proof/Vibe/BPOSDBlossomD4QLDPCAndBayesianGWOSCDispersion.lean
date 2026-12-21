module

public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Circuit-Level BP-OSD, Edmonds Blossom MWPM, and Bayesian GWOSC Dispersion Bounds

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) Periodic `V`-vertex 4D `D_4` / `{3, 3, 4, 3}` 16-cell 4-torus quotient `f`-vector
    `(V, 12V, 32V, 24V, 3V)`, exact Euler characteristic `f_0 - f_1 + f_2 - f_3 + f_4 = 0`,
    exact Betti homology `(1, 4, 6, 4, 1)` with size-invariant `k = b_2 = 6` (`V = 9, 16, 25`),
    local incidence double-counting (`3 f_2 = 4 f_3` weight-4 `H_Z`, `3 f_2 = 8 f_1` weight-8 `H_X`),
    and general 4-chain single-shot CSS and meta-check orthogonality over any `CommRing R`
    (specialized to `ZMod 3` with a nonzero 4-chain witness and corrupted-syndrome detection control),
(2) Edmonds Weighted Blossom primal-dual weak duality and complementary-slackness global optimality
    over finite types (direct pigeonhole bound `|{e in M : e subset S}| <= k_S` for odd `|S| = 2 k_S + 1`,
    minimum-weight internal-edge dual, maximum-weight dual with exact affine shift equivalence, and
    concrete 3-vertex triangle impossibility plus 6-vertex double-triangle prism odd-set gap `3 -> 6`),
(3) Exact `1 + d`-block symmetric Fisher information Schur complement `I_eff = I_cc - b^T A^{-1} b`,
    strict variance widening `w = sqrt(I_cc / I_eff) > 1` for nonzero cross-covariance `b != 0` with
    uncorrelated `b = 0` control `w = 1`, exact Gaussian-prior monotonicity `I_eff(A + P) > I_eff(A)`,
    and quartic `n = 4` dispersion scaling `(E_marg / E_fix)^4 = 1 / w` with exact rational brackets
    at `w = 188 / 100` and `w = 2289 / 100`.

Does not prove: Algorithmic code distances `d_X, d_Z` for specific `V = 9, 16, 25` 4D `D_4` parity-check
matrices, asymptotic circuit-level qLDPC decoding thresholds under qutrit leakage or atom loss,
polynomial-time convergence of the Edmonds Blossom shrinking algorithm, or full raw-strain precessing
higher-mode IMRPhenomXPHM GWOSC parameter estimation beyond the algebraic Fisher/Laplace model.

Headline theorems:
1. `Vibe.BPOSDBlossomD4QLDPCAndBayesianGWOSCDispersion.thm_d4_16cell_fvector_euler_zero_and_single_shot_homology_six`
2. `Vibe.BPOSDBlossomD4QLDPCAndBayesianGWOSCDispersion.thm_blossom_primal_dual_optimality_and_odd_set_gap`
3. `Vibe.BPOSDBlossomD4QLDPCAndBayesianGWOSCDispersion.thm_fisher_schur_marginalization_widening_and_quartic_scaling`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

namespace Vibe
namespace BPOSDBlossomD4QLDPCAndBayesianGWOSCDispersion

open scoped BigOperators Matrix

/-! ## Section 1: Periodic 4D `D_4` 16-Cell 4-Torus Homology and 4-Chain Single-Shot CSS -/

/-- Vertex count `f_0(V) = V` of a periodic `V`-vertex 4D `D_4` / `{3, 3, 4, 3}` 4-torus quotient. -/
def d4F0 (V : ℕ) : ℕ := V

/-- Edge count `f_1(V) = 12 V` (vertex figure `{3, 4, 3}` has 24 incident edges per vertex). -/
def d4F1 (V : ℕ) : ℕ := 12 * V

/-- Triangular 2-face count `f_2(V) = 32 V` (data qudits in the 4D 16-cell CSS code). -/
def d4F2 (V : ℕ) : ℕ := 32 * V

/-- Tetrahedral 3-cell count `f_3(V) = 24 V` (weight-4 Z-check stabilizers). -/
def d4F3 (V : ℕ) : ℕ := 24 * V

/-- 16-cell 4-face count `f_4(V) = 3 V` (weight-16 Z-meta-check generators). -/
def d4F4 (V : ℕ) : ℕ := 3 * V

/-- Exact alternating Euler characteristic `f_0 - f_1 + f_2 - f_3 + f_4` over `ℤ`. -/
def d4EulerChar (V : ℕ) : ℤ :=
  (d4F0 V : ℤ) - (d4F1 V : ℤ) + (d4F2 V : ℤ) - (d4F3 V : ℤ) + (d4F4 V : ℤ)

/-- Boundary rank `r_1(V) = V - 1` of `∂_1 : C_1 → C_0`. -/
def d4Rank1 (V : ℕ) : ℕ := V - 1

/-- Boundary rank `r_2(V) = 11 V - 3` of `∂_2 : C_2 → C_1` (`rank H_X`). -/
def d4Rank2 (V : ℕ) : ℕ := 11 * V - 3

/-- Boundary rank `r_3(V) = 21 V - 3` of `∂_3 : C_3 → C_2` (`rank H_Z`). -/
def d4Rank3 (V : ℕ) : ℕ := 21 * V - 3

/-- Boundary rank `r_4(V) = 3 V - 1` of `∂_4 : C_4 → C_3`. -/
def d4Rank4 (V : ℕ) : ℕ := 3 * V - 1

/-- Zeroth Betti number `b_0(V) = f_0 - r_1`. -/
def d4Betti0 (V : ℕ) : ℕ := d4F0 V - d4Rank1 V

/-- First Betti number `b_1(V) = f_1 - r_1 - r_2`. -/
def d4Betti1 (V : ℕ) : ℕ := d4F1 V - d4Rank1 V - d4Rank2 V

/-- Second Betti number `b_2(V) = k(V) = f_2 - r_2 - r_3` (logical qudit dimension). -/
def d4Betti2 (V : ℕ) : ℕ := d4F2 V - d4Rank2 V - d4Rank3 V

/-- Third Betti number `b_3(V) = f_3 - r_3 - r_4`. -/
def d4Betti3 (V : ℕ) : ℕ := d4F3 V - d4Rank3 V - d4Rank4 V

/-- Fourth Betti number `b_4(V) = f_4 - r_4`. -/
def d4Betti4 (V : ℕ) : ℕ := d4F4 V - d4Rank4 V

/-- X-check parity matrix `H_X = D_2` of a 4-chain CSS code. -/
def fourChainHX {R : Type*} {n1 n2 : ℕ} (D2 : Matrix (Fin n1) (Fin n2) R) :
    Matrix (Fin n1) (Fin n2) R := D2

/-- Z-check parity matrix `H_Z = D_3ᵀ` of a 4-chain CSS code. -/
def fourChainHZ {R : Type*} {n2 n3 : ℕ} (D3 : Matrix (Fin n2) (Fin n3) R) :
    Matrix (Fin n3) (Fin n2) R := D3ᵀ

/-- Single-shot X-syndrome meta-check matrix `M_X = D_1` of a 4-chain CSS code. -/
def fourChainMX {R : Type*} {n0 n1 : ℕ} (D1 : Matrix (Fin n0) (Fin n1) R) :
    Matrix (Fin n0) (Fin n1) R := D1

/-- Single-shot Z-syndrome meta-check matrix `M_Z = D_4ᵀ` of a 4-chain CSS code. -/
def fourChainMZ {R : Type*} {n3 n4 : ℕ} (D4 : Matrix (Fin n3) (Fin n4) R) :
    Matrix (Fin n4) (Fin n3) R := D4ᵀ

/-- Concrete nonzero `ZMod 3` boundary map `D_1 : C_1 → C_0` for the 4-chain non-vacuity witness. -/
def witnessZ3D1 : Matrix (Fin 1) (Fin 2) (ZMod 3) :=
  Matrix.of fun _ j => if j = 0 then 1 else 2

/-- Concrete nonzero `ZMod 3` boundary map `D_2 : C_2 → C_1` for the 4-chain non-vacuity witness. -/
def witnessZ3D2 : Matrix (Fin 2) (Fin 3) (ZMod 3) :=
  Matrix.of fun _ j => if j = 0 then 1 else if j = 2 then 2 else 0

/-- Concrete nonzero `ZMod 3` boundary map `D_3 : C_3 → C_2` for the 4-chain non-vacuity witness. -/
def witnessZ3D3 : Matrix (Fin 3) (Fin 2) (ZMod 3) :=
  Matrix.of fun i j => if j = 0 ∧ (i = 0 ∨ i = 2) then 1 else 0

/-- Concrete nonzero `ZMod 3` boundary map `D_4 : C_4 → C_3` for the 4-chain non-vacuity witness. -/
def witnessZ3D4 : Matrix (Fin 2) (Fin 1) (ZMod 3) :=
  Matrix.of fun i _ => if i = 1 then 1 else 0

/-- Concrete nonzero logical 2-cycle `[0, 1, 0]` in `ker H_X ∩ ker H_Z` over `ZMod 3`. -/
def witnessZ3Logical : Fin 3 → ZMod 3 :=
  fun i => if i = 1 then 1 else 0

/-- Concrete corrupted Z-syndrome `[0, 1]` detected by the meta-check `M_Z = witnessZ3D4ᵀ`. -/
def witnessZ3CorruptedSyndrome : Fin 2 → ZMod 3 :=
  fun i => if i = 1 then 1 else 0

private lemma d4_euler_and_incidence (V : ℕ) :
    d4EulerChar V = 0 ∧
    3 * d4F2 V = 4 * d4F3 V ∧
    3 * d4F2 V = 8 * d4F1 V ∧
    24 * d4F0 V = 2 * d4F1 V ∧
    16 * d4F4 V = 2 * d4F3 V := by
  unfold d4EulerChar d4F0 d4F1 d4F2 d4F3 d4F4
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · push_cast
    ring
  · omega
  · omega
  · omega
  · omega

private lemma d4_betti_numbers_exact (V : ℕ) (hV : 1 ≤ V) :
    d4Betti0 V = 1 ∧
    d4Betti1 V = 4 ∧
    d4Betti2 V = 6 ∧
    d4Betti3 V = 4 ∧
    d4Betti4 V = 1 ∧
    d4Rank1 V + 1 = d4F0 V ∧
    d4Rank1 V + d4Rank2 V + 4 = d4F1 V ∧
    d4Rank2 V + d4Rank3 V + 6 = d4F2 V ∧
    d4Rank3 V + d4Rank4 V + 4 = d4F3 V ∧
    d4Rank4 V + 1 = d4F4 V ∧
    (d4Betti0 V : ℤ) - (d4Betti1 V : ℤ) + (d4Betti2 V : ℤ) - (d4Betti3 V : ℤ) + (d4Betti4 V : ℤ) =
      d4EulerChar V := by
  have hEuler : d4EulerChar V = 0 := (d4_euler_and_incidence V).1
  unfold d4Betti0 d4Betti1 d4Betti2 d4Betti3 d4Betti4
    d4Rank1 d4Rank2 d4Rank3 d4Rank4 d4F0 d4F1 d4F2 d4F3 d4F4
  refine ⟨by omega, by omega, by omega, by omega, by omega,
    by omega, by omega, by omega, by omega, by omega, ?_⟩
  rw [hEuler]
  have hb0 : V - (V - 1) = 1 := by omega
  have hb1 : 12 * V - (V - 1) - (11 * V - 3) = 4 := by omega
  have hb2 : 32 * V - (11 * V - 3) - (21 * V - 3) = 6 := by omega
  have hb3 : 24 * V - (21 * V - 3) - (3 * V - 1) = 4 := by omega
  have hb4 : 3 * V - (3 * V - 1) = 1 := by omega
  rw [hb0, hb1, hb2, hb3, hb4]
  norm_num

private lemma d4_torus_quotient_instances :
    (d4F2 9 = 288 ∧ d4Rank2 9 = 96 ∧ d4Rank3 9 = 186 ∧ d4Betti2 9 = 6) ∧
    (d4F2 16 = 512 ∧ d4Rank2 16 = 173 ∧ d4Rank3 16 = 333 ∧ d4Betti2 16 = 6) ∧
    (d4F2 25 = 800 ∧ d4Rank2 25 = 272 ∧ d4Rank3 25 = 522 ∧ d4Betti2 25 = 6) := by
  unfold d4F2 d4Rank2 d4Rank3 d4Betti2
  decide

private lemma four_chain_css_and_metacheck_ring {R : Type*} [CommRing R]
    {n0 n1 n2 n3 n4 : ℕ}
    (D1 : Matrix (Fin n0) (Fin n1) R)
    (D2 : Matrix (Fin n1) (Fin n2) R)
    (D3 : Matrix (Fin n2) (Fin n3) R)
    (D4 : Matrix (Fin n3) (Fin n4) R)
    (hD12 : D1 * D2 = 0)
    (hD23 : D2 * D3 = 0)
    (hD34 : D3 * D4 = 0) :
    fourChainHX D2 * (fourChainHZ D3)ᵀ = 0 ∧
    fourChainHZ D3 * (fourChainHX D2)ᵀ = 0 ∧
    fourChainMX D1 * fourChainHX D2 = 0 ∧
    fourChainMZ D4 * fourChainHZ D3 = 0 ∧
    (∀ e : Fin n2 → R,
      (fourChainMX D1).mulVec ((fourChainHX D2).mulVec e) = 0 ∧
      (fourChainMZ D4).mulVec ((fourChainHZ D3).mulVec e) = 0) := by
  have hCSS : fourChainHX D2 * (fourChainHZ D3)ᵀ = 0 := by
    unfold fourChainHX fourChainHZ
    rw [Matrix.transpose_transpose, hD23]
  have hCSSDual : fourChainHZ D3 * (fourChainHX D2)ᵀ = 0 := by
    unfold fourChainHX fourChainHZ
    rw [← Matrix.transpose_mul, hD23, Matrix.transpose_zero]
  have hMX : fourChainMX D1 * fourChainHX D2 = 0 := by
    unfold fourChainMX fourChainHX
    exact hD12
  have hMZ : fourChainMZ D4 * fourChainHZ D3 = 0 := by
    unfold fourChainMZ fourChainHZ
    rw [← Matrix.transpose_mul, hD34, Matrix.transpose_zero]
  refine ⟨hCSS, hCSSDual, hMX, hMZ, ?_⟩
  intro e
  constructor
  · rw [Matrix.mulVec_mulVec, hMX, Matrix.zero_mulVec]
  · rw [Matrix.mulVec_mulVec, hMZ, Matrix.zero_mulVec]

private lemma witness_zmod3_four_chain_nonvacuous_and_control :
    witnessZ3D1 ≠ 0 ∧
    witnessZ3D2 ≠ 0 ∧
    witnessZ3D3 ≠ 0 ∧
    witnessZ3D4 ≠ 0 ∧
    witnessZ3D1 * witnessZ3D2 = 0 ∧
    witnessZ3D2 * witnessZ3D3 = 0 ∧
    witnessZ3D3 * witnessZ3D4 = 0 ∧
    witnessZ3Logical ≠ 0 ∧
    (fourChainHX witnessZ3D2).mulVec witnessZ3Logical = 0 ∧
    (fourChainHZ witnessZ3D3).mulVec witnessZ3Logical = 0 ∧
    (fourChainMZ witnessZ3D4).mulVec witnessZ3CorruptedSyndrome ≠ 0 := by
  have hD1Ne : witnessZ3D1 ≠ 0 := by
    intro h
    have h0 : witnessZ3D1 0 0 = (0 : Matrix (Fin 1) (Fin 2) (ZMod 3)) 0 0 :=
      congrFun (congrFun h 0) 0
    simp only [witnessZ3D1, Matrix.of_apply, Matrix.zero_apply] at h0
    exact absurd h0 (by decide)
  have hD2Ne : witnessZ3D2 ≠ 0 := by
    intro h
    have h0 : witnessZ3D2 0 0 = (0 : Matrix (Fin 2) (Fin 3) (ZMod 3)) 0 0 :=
      congrFun (congrFun h 0) 0
    simp only [witnessZ3D2, Matrix.of_apply, Matrix.zero_apply] at h0
    exact absurd h0 (by decide)
  have hD3Ne : witnessZ3D3 ≠ 0 := by
    intro h
    have h0 : witnessZ3D3 0 0 = (0 : Matrix (Fin 3) (Fin 2) (ZMod 3)) 0 0 :=
      congrFun (congrFun h 0) 0
    simp only [witnessZ3D3, Matrix.of_apply, Matrix.zero_apply] at h0
    exact absurd h0 (by decide)
  have hD4Ne : witnessZ3D4 ≠ 0 := by
    intro h
    have h0 : witnessZ3D4 1 0 = (0 : Matrix (Fin 2) (Fin 1) (ZMod 3)) 1 0 :=
      congrFun (congrFun h 1) 0
    simp only [witnessZ3D4, Matrix.of_apply, Matrix.zero_apply] at h0
    exact absurd h0 (by decide)
  have hD12 : witnessZ3D1 * witnessZ3D2 = 0 := by
    ext i j
    fin_cases i
    fin_cases j <;>
      simp only [witnessZ3D1, witnessZ3D2, Matrix.mul_apply, Fin.sum_univ_two,
        Matrix.of_apply, Matrix.zero_apply] <;> decide
  have hD23 : witnessZ3D2 * witnessZ3D3 = 0 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp only [witnessZ3D2, witnessZ3D3, Matrix.mul_apply, Fin.sum_univ_three,
        Matrix.of_apply, Matrix.zero_apply] <;> decide
  have hD34 : witnessZ3D3 * witnessZ3D4 = 0 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp only [witnessZ3D3, witnessZ3D4, Matrix.mul_apply, Fin.sum_univ_two,
        Matrix.of_apply, Matrix.zero_apply] <;> decide
  have hLogNe : witnessZ3Logical ≠ 0 := by
    intro h
    have h1 : witnessZ3Logical 1 = (0 : Fin 3 → ZMod 3) 1 := congrFun h 1
    simp only [witnessZ3Logical, Pi.zero_apply] at h1
    exact absurd h1 (by decide)
  have hLogHX : (fourChainHX witnessZ3D2).mulVec witnessZ3Logical = 0 := by
    ext i
    fin_cases i <;>
      simp only [fourChainHX, witnessZ3D2, witnessZ3Logical, Matrix.mulVec, dotProduct,
        Fin.sum_univ_three, Matrix.of_apply, Pi.zero_apply] <;> decide
  have hLogHZ : (fourChainHZ witnessZ3D3).mulVec witnessZ3Logical = 0 := by
    ext i
    fin_cases i <;>
      simp only [fourChainHZ, witnessZ3D3, witnessZ3Logical, Matrix.mulVec, dotProduct,
        Matrix.transpose_apply, Fin.sum_univ_three, Matrix.of_apply, Pi.zero_apply] <;> decide
  have hCorrupt : (fourChainMZ witnessZ3D4).mulVec witnessZ3CorruptedSyndrome ≠ 0 := by
    intro h
    have h0 : (fourChainMZ witnessZ3D4).mulVec witnessZ3CorruptedSyndrome 0 = 0 :=
      congrFun h 0
    simp only [fourChainMZ, witnessZ3D4, witnessZ3CorruptedSyndrome, Matrix.mulVec, dotProduct,
      Matrix.transpose_apply, Fin.sum_univ_two, Matrix.of_apply] at h0
    exact absurd h0 (by decide)
  exact ⟨hD1Ne, hD2Ne, hD3Ne, hD4Ne, hD12, hD23, hD34, hLogNe, hLogHX, hLogHZ, hCorrupt⟩

/-- **Headline Theorem 1 (`thm_d4_16cell_fvector_euler_zero_and_single_shot_homology_six`):**
    Scope: Proves for every periodic `V`-vertex 4D `D_4` / `{3, 3, 4, 3}` 16-cell 4-torus quotient
    with `f`-vector `(V, 12V, 32V, 24V, 3V)` and boundary ranks `(V - 1, 11V - 3, 21V - 3, 3V - 1)`:
    1. Exact Euler characteristic `f_0 - f_1 + f_2 - f_3 + f_4 = 0` over `ℤ` for all `V : ℕ` and
       exact local incidence double-counting `3 f_2 = 4 f_3` (weight-4 `H_Z`), `3 f_2 = 8 f_1`
       (weight-8 `H_X`), `24 f_0 = 2 f_1` (weight-24 `M_X`), and `16 f_4 = 2 f_3` (weight-16 `M_Z`).
    2. Exact Betti homology `(b_0, b_1, b_2, b_3, b_4) = (1, 4, 6, 4, 1)` without `ℕ`-truncation
       for all `V ≥ 1` (size-invariant `k = b_2 = 6` across `V = 9, 16, 25` with exact data-qudit
       and rank instantiations `(288, 96, 186)`, `(512, 173, 333)`, and `(800, 272, 522)`).
    3. General 4-chain CSS orthogonality `H_X H_Zᵀ = 0`, `H_Z H_Xᵀ = 0` and single-shot meta-check
       identities `M_X H_X = 0`, `M_Z H_Z = 0` (plus clean-syndrome annihilation `M_X (H_X e) = 0`,
       `M_Z (H_Z e) = 0`) over any `CommRing R`, specialized to `ZMod 3` with a concrete nonzero
       4-chain witness, nonzero logical 2-cycle, and corrupted-syndrome detection negative control.
    Does not prove: Exact `GF(3)` rank computation or minimum distance `d_X, d_Z` of the concrete
    `V = 9, 16, 25` quotient matrices (verified computationally in TypeScript), or circuit-level
    BP-OSD logical error thresholds. -/
theorem thm_d4_16cell_fvector_euler_zero_and_single_shot_homology_six :
    (∀ V : ℕ,
      d4EulerChar V = 0 ∧
      3 * d4F2 V = 4 * d4F3 V ∧
      3 * d4F2 V = 8 * d4F1 V ∧
      24 * d4F0 V = 2 * d4F1 V ∧
      16 * d4F4 V = 2 * d4F3 V) ∧
    (∀ V : ℕ, 1 ≤ V →
      d4Betti0 V = 1 ∧
      d4Betti1 V = 4 ∧
      d4Betti2 V = 6 ∧
      d4Betti3 V = 4 ∧
      d4Betti4 V = 1 ∧
      d4Rank1 V + 1 = d4F0 V ∧
      d4Rank1 V + d4Rank2 V + 4 = d4F1 V ∧
      d4Rank2 V + d4Rank3 V + 6 = d4F2 V ∧
      d4Rank3 V + d4Rank4 V + 4 = d4F3 V ∧
      d4Rank4 V + 1 = d4F4 V ∧
      (d4Betti0 V : ℤ) - (d4Betti1 V : ℤ) + (d4Betti2 V : ℤ) - (d4Betti3 V : ℤ) + (d4Betti4 V : ℤ) =
        d4EulerChar V) ∧
    ((d4F2 9 = 288 ∧ d4Rank2 9 = 96 ∧ d4Rank3 9 = 186 ∧ d4Betti2 9 = 6) ∧
      (d4F2 16 = 512 ∧ d4Rank2 16 = 173 ∧ d4Rank3 16 = 333 ∧ d4Betti2 16 = 6) ∧
      (d4F2 25 = 800 ∧ d4Rank2 25 = 272 ∧ d4Rank3 25 = 522 ∧ d4Betti2 25 = 6)) ∧
    (∀ (R : Type) [CommRing R] (n0 n1 n2 n3 n4 : ℕ)
      (D1 : Matrix (Fin n0) (Fin n1) R)
      (D2 : Matrix (Fin n1) (Fin n2) R)
      (D3 : Matrix (Fin n2) (Fin n3) R)
      (D4 : Matrix (Fin n3) (Fin n4) R),
      D1 * D2 = 0 → D2 * D3 = 0 → D3 * D4 = 0 →
      fourChainHX D2 * (fourChainHZ D3)ᵀ = 0 ∧
      fourChainHZ D3 * (fourChainHX D2)ᵀ = 0 ∧
      fourChainMX D1 * fourChainHX D2 = 0 ∧
      fourChainMZ D4 * fourChainHZ D3 = 0 ∧
      ∀ e : Fin n2 → R,
        (fourChainMX D1).mulVec ((fourChainHX D2).mulVec e) = 0 ∧
        (fourChainMZ D4).mulVec ((fourChainHZ D3).mulVec e) = 0) ∧
    (∀ (n0 n1 n2 n3 n4 : ℕ)
      (D1 : Matrix (Fin n0) (Fin n1) (ZMod 3))
      (D2 : Matrix (Fin n1) (Fin n2) (ZMod 3))
      (D3 : Matrix (Fin n2) (Fin n3) (ZMod 3))
      (D4 : Matrix (Fin n3) (Fin n4) (ZMod 3)),
      D1 * D2 = 0 → D2 * D3 = 0 → D3 * D4 = 0 →
      fourChainHX D2 * (fourChainHZ D3)ᵀ = 0 ∧
      fourChainMX D1 * fourChainHX D2 = 0 ∧
      fourChainMZ D4 * fourChainHZ D3 = 0) ∧
    (witnessZ3D1 ≠ 0 ∧ witnessZ3D2 ≠ 0 ∧ witnessZ3D3 ≠ 0 ∧ witnessZ3D4 ≠ 0 ∧
      witnessZ3D1 * witnessZ3D2 = 0 ∧ witnessZ3D2 * witnessZ3D3 = 0 ∧
      witnessZ3D3 * witnessZ3D4 = 0 ∧ witnessZ3Logical ≠ 0 ∧
      (fourChainHX witnessZ3D2).mulVec witnessZ3Logical = 0 ∧
      (fourChainHZ witnessZ3D3).mulVec witnessZ3Logical = 0 ∧
      (fourChainMZ witnessZ3D4).mulVec witnessZ3CorruptedSyndrome ≠ 0) := by
  refine ⟨d4_euler_and_incidence, d4_betti_numbers_exact, d4_torus_quotient_instances,
    ?_, ?_, witness_zmod3_four_chain_nonvacuous_and_control⟩
  · intro R _ n0 n1 n2 n3 n4 D1 D2 D3 D4 h12 h23 h34
    exact four_chain_css_and_metacheck_ring D1 D2 D3 D4 h12 h23 h34
  · intro n0 n1 n2 n3 n4 D1 D2 D3 D4 h12 h23 h34
    have h := four_chain_css_and_metacheck_ring D1 D2 D3 D4 h12 h23 h34
    exact ⟨h.1, h.2.2.1, h.2.2.2.1⟩

/-! ## Section 2: Edmonds Weighted Blossom Primal-Dual Weak Duality and Odd-Set Gap -/

/-- A perfect matching on a finite vertex type `V`: a finite collection of pairwise disjoint
    2-element subsets (unordered edges) whose union covers `V`. -/
structure PerfectMatching (V : Type*) [Fintype V] [DecidableEq V] where
  edges : Finset (Finset V)
  card_eq_two : ∀ e ∈ edges, e.card = 2
  pairwise_disjoint : (edges : Set (Finset V)).PairwiseDisjoint id
  cover : edges.biUnion id = Finset.univ

/-- Left triangle `{0, 1, 2}` of the 6-vertex double-triangle prism witness. -/
def prismTriangleA : Finset (Fin 6) := {0, 1, 2}

/-- Right triangle `{3, 4, 5}` of the 6-vertex double-triangle prism witness. -/
def prismTriangleB : Finset (Fin 6) := {3, 4, 5}

/-- Edge cost on the 6-vertex double-triangle prism: weight `1` inside each `K_3` triangle and
    weight `4` across the bridge cut separating `{0, 1, 2}` from `{3, 4, 5}`. -/
def prismCost (e : Finset (Fin 6)) : ℚ :=
  if e ⊆ prismTriangleA ∨ e ⊆ prismTriangleB then 1 else 4

/-- Odd-set blossom family `{prismTriangleA, prismTriangleB}` certifying minimum cost `6`. -/
def prismOddSets : Finset (Finset (Fin 6)) := {prismTriangleA, prismTriangleB}

/-- Vertex potentials `y ≡ 2` for the tight odd-set MWPM dual on the 6-vertex prism. -/
def prismBlossomY : Fin 6 → ℚ := fun _ => 2

/-- Odd-set dual variables `z_A = z_B = 3` for the tight MWPM dual on the 6-vertex prism. -/
def prismBlossomZ : Finset (Fin 6) → ℚ := fun _ => 3

/-- Concrete minimum-weight perfect matching `{{0, 1}, {3, 4}, {2, 5}}` of total cost `6` on the
    6-vertex double-triangle prism. -/
def prismOptimalMatching : PerfectMatching (Fin 6) where
  edges := {{0, 1}, {3, 4}, {2, 5}}
  card_eq_two := by
    intro e he
    simp only [Finset.mem_insert, Finset.mem_singleton] at he
    rcases he with rfl | rfl | rfl <;> decide
  pairwise_disjoint := by
    intro e₁ he₁ e₂ he₂ hne
    simp only [Finset.mem_coe, Finset.mem_insert, Finset.mem_singleton] at he₁ he₂
    rcases he₁ with rfl | rfl | rfl <;> rcases he₂ with rfl | rfl | rfl
    · exact absurd rfl hne
    · decide
    · decide
    · decide
    · exact absurd rfl hne
    · decide
    · decide
    · decide
    · exact absurd rfl hne
  cover := by decide

private lemma perfect_matching_card_even {V : Type*} [Fintype V] [DecidableEq V]
    (M : PerfectMatching V) :
    Fintype.card V = 2 * M.edges.card := by
  have hUniv : (Finset.univ : Finset V).card = (M.edges.biUnion id).card := by
    rw [M.cover]
  rw [Finset.card_univ] at hUniv
  rw [hUniv, Finset.card_biUnion M.pairwise_disjoint]
  have hSum : ∑ e ∈ M.edges, (id e).card = ∑ _e ∈ M.edges, 2 :=
    Finset.sum_congr rfl fun e he => M.card_eq_two e he
  rw [hSum, Finset.sum_const, smul_eq_mul, mul_comm]

private lemma perfect_matching_odd_set_pigeonhole {V : Type*} [Fintype V] [DecidableEq V]
    (M : PerfectMatching V) (S : Finset V) (k : ℕ) (hCard : S.card = 2 * k + 1) :
    (M.edges.filter (fun e => e ⊆ S)).card ≤ k := by
  set internal : Finset (Finset V) := M.edges.filter (fun e => e ⊆ S)
  have hDisj : (internal : Set (Finset V)).PairwiseDisjoint id := by
    intro e₁ he₁ e₂ he₂ hne
    exact M.pairwise_disjoint
      (Finset.mem_coe.mpr (Finset.mem_filter.mp (Finset.mem_coe.mp he₁)).1)
      (Finset.mem_coe.mpr (Finset.mem_filter.mp (Finset.mem_coe.mp he₂)).1)
      hne
  have hSub : internal.biUnion id ⊆ S := by
    intro v hv
    rcases Finset.mem_biUnion.mp hv with ⟨e, he, hve⟩
    exact (Finset.mem_filter.mp he).2 hve
  have hUnionCard : (internal.biUnion id).card = 2 * internal.card := by
    rw [Finset.card_biUnion hDisj]
    have hSum : ∑ e ∈ internal, (id e).card = ∑ _e ∈ internal, 2 :=
      Finset.sum_congr rfl fun e he => M.card_eq_two e (Finset.mem_filter.mp he).1
    rw [hSum, Finset.sum_const, smul_eq_mul, mul_comm]
  have hLe : 2 * internal.card ≤ S.card := by
    rw [← hUnionCard]
    exact Finset.card_le_card hSub
  omega

private lemma matching_sum_vertices {V : Type*} [Fintype V] [DecidableEq V]
    (M : PerfectMatching V) (y : V → ℚ) :
    ∑ e ∈ M.edges, ∑ v ∈ e, y v = ∑ v : V, y v := by
  have h : ∑ v ∈ M.edges.biUnion id, y v = ∑ e ∈ M.edges, ∑ v ∈ id e, y v :=
    Finset.sum_biUnion M.pairwise_disjoint
  rw [M.cover] at h
  exact h.symm

private lemma matching_sum_odd_sets_le {V : Type*} [Fintype V] [DecidableEq V]
    (M : PerfectMatching V)
    (oddSets : Finset (Finset V))
    (z : Finset V → ℚ)
    (hOdd : ∀ S ∈ oddSets, S.card = 2 * (S.card / 2) + 1)
    (hz : ∀ S ∈ oddSets, 0 ≤ z S) :
    ∑ e ∈ M.edges, (∑ S ∈ oddSets, if e ⊆ S then z S else 0) ≤
      ∑ S ∈ oddSets, ((S.card / 2 : ℕ) : ℚ) * z S := by
  rw [Finset.sum_comm]
  refine Finset.sum_le_sum fun S hS => ?_
  have hFilter :
      ∑ e ∈ M.edges, (if e ⊆ S then z S else 0) =
        ((M.edges.filter (fun e => e ⊆ S)).card : ℚ) * z S := by
    rw [← Finset.sum_filter, Finset.sum_const, nsmul_eq_mul]
  rw [hFilter]
  have hPig : (M.edges.filter (fun e => e ⊆ S)).card ≤ S.card / 2 :=
    perfect_matching_odd_set_pigeonhole M S (S.card / 2) (hOdd S hS)
  have hPigQ : ((M.edges.filter (fun e => e ⊆ S)).card : ℚ) ≤ ((S.card / 2 : ℕ) : ℚ) :=
    Nat.cast_le.mpr hPig
  exact mul_le_mul_of_nonneg_right hPigQ (hz S hS)

private lemma blossom_mwpm_weak_duality {V : Type*} [Fintype V] [DecidableEq V]
    (y : V → ℚ) (oddSets : Finset (Finset V)) (z w : Finset V → ℚ)
    (hOdd : ∀ S ∈ oddSets, S.card = 2 * (S.card / 2) + 1)
    (hz : ∀ S ∈ oddSets, 0 ≤ z S)
    (hFeas : ∀ e : Finset V, e.card = 2 →
      (∑ v ∈ e, y v) - (∑ S ∈ oddSets, if e ⊆ S then z S else 0) ≤ w e)
    (M : PerfectMatching V) :
    (∑ v : V, y v) - (∑ S ∈ oddSets, ((S.card / 2 : ℕ) : ℚ) * z S) ≤
      ∑ e ∈ M.edges, w e := by
  have hEdgeSum :
      ∑ e ∈ M.edges, ((∑ v ∈ e, y v) - (∑ S ∈ oddSets, if e ⊆ S then z S else 0)) ≤
        ∑ e ∈ M.edges, w e :=
    Finset.sum_le_sum fun e he => hFeas e (M.card_eq_two e he)
  rw [Finset.sum_sub_distrib, matching_sum_vertices M y] at hEdgeSum
  have hOddBound := matching_sum_odd_sets_le M oddSets z hOdd hz
  linarith

private lemma blossom_max_weight_weak_duality {V : Type*} [Fintype V] [DecidableEq V]
    (y : V → ℚ) (oddSets : Finset (Finset V)) (z w : Finset V → ℚ)
    (hOdd : ∀ S ∈ oddSets, S.card = 2 * (S.card / 2) + 1)
    (hz : ∀ S ∈ oddSets, 0 ≤ z S)
    (hFeas : ∀ e : Finset V, e.card = 2 →
      w e ≤ (∑ v ∈ e, y v) + (∑ S ∈ oddSets, if e ⊆ S then z S else 0))
    (M : PerfectMatching V) :
    ∑ e ∈ M.edges, w e ≤
      (∑ v : V, y v) + (∑ S ∈ oddSets, ((S.card / 2 : ℕ) : ℚ) * z S) := by
  have hEdgeSum :
      ∑ e ∈ M.edges, w e ≤
        ∑ e ∈ M.edges, ((∑ v ∈ e, y v) + (∑ S ∈ oddSets, if e ⊆ S then z S else 0)) :=
    Finset.sum_le_sum fun e he => hFeas e (M.card_eq_two e he)
  rw [Finset.sum_add_distrib, matching_sum_vertices M y] at hEdgeSum
  have hOddBound := matching_sum_odd_sets_le M oddSets z hOdd hz
  linarith

private lemma blossom_affine_min_max_equivalence {V : Type*} [Fintype V] [DecidableEq V]
    (offset : ℚ) (c : Finset V → ℚ) (M : PerfectMatching V) :
    (∑ e ∈ M.edges, c e) + (∑ e ∈ M.edges, (offset - c e)) =
      (M.edges.card : ℚ) * offset := by
  rw [← Finset.sum_add_distrib]
  have hConst : ∑ e ∈ M.edges, (c e + (offset - c e)) = ∑ _e ∈ M.edges, offset :=
    Finset.sum_congr rfl fun _ _ => by ring
  rw [hConst, Finset.sum_const, nsmul_eq_mul]

private lemma unit_triangle_impossibility_and_bipartite_ceiling :
    (PerfectMatching (Fin 3) → False) ∧
    (∀ y : Fin 3 → ℚ, (∀ u v : Fin 3, u ≠ v → y u + y v ≤ 1) →
      ∑ v : Fin 3, y v ≤ 3 / 2) ∧
    ((∀ u v : Fin 3, u ≠ v → (1 / 2 : ℚ) + (1 / 2 : ℚ) ≤ 1) ∧
      ∑ _v : Fin 3, (1 / 2 : ℚ) = 3 / 2) := by
  refine ⟨?_, ?_, ?_⟩
  · intro M
    have hEven := perfect_matching_card_even M
    simp only [Fintype.card_fin] at hEven
    omega
  · intro y hy
    have h01 : y 0 + y 1 ≤ 1 := hy 0 1 (by decide)
    have h12 : y 1 + y 2 ≤ 1 := hy 1 2 (by decide)
    have h02 : y 0 + y 2 ≤ 1 := hy 0 2 (by decide)
    rw [Fin.sum_univ_three]
    linarith
  · constructor
    · intro _ _ _
      norm_num
    · rw [Fin.sum_univ_three]
      norm_num

private lemma prism_bipartite_ceiling_and_blossom_lift :
    (∀ y : Fin 6 → ℚ,
      (∀ e : Finset (Fin 6), e.card = 2 → ∑ v ∈ e, y v ≤ prismCost e) →
      ∑ v : Fin 6, y v ≤ 3 ∧ ∑ v : Fin 6, y v ≤ 5) ∧
    ((∀ e : Finset (Fin 6), e.card = 2 → ∑ _v ∈ e, (1 / 2 : ℚ) ≤ prismCost e) ∧
      ∑ _v : Fin 6, (1 / 2 : ℚ) = 3) ∧
    ((∀ S ∈ prismOddSets, S.card = 2 * (S.card / 2) + 1) ∧
      (∀ S ∈ prismOddSets, 0 ≤ prismBlossomZ S) ∧
      (∀ e : Finset (Fin 6), e.card = 2 →
        (∑ v ∈ e, prismBlossomY v) -
          (∑ S ∈ prismOddSets, if e ⊆ S then prismBlossomZ S else 0) ≤ prismCost e) ∧
      (∑ v : Fin 6, prismBlossomY v) -
        (∑ S ∈ prismOddSets, ((S.card / 2 : ℕ) : ℚ) * prismBlossomZ S) = 6 ∧
      ∑ e ∈ prismOptimalMatching.edges, prismCost e = 6 ∧
      ∀ M : PerfectMatching (Fin 6), 6 ≤ ∑ e ∈ M.edges, prismCost e) := by
  have hPairSum :
      ∀ (y : Fin 6 → ℚ) (a b : Fin 6), a ≠ b →
        ∑ v ∈ ({a, b} : Finset (Fin 6)), y v = y a + y b := by
    intro y a b hab
    rw [Finset.sum_pair hab]
  have hBip :
      ∀ y : Fin 6 → ℚ,
        (∀ e : Finset (Fin 6), e.card = 2 → ∑ v ∈ e, y v ≤ prismCost e) →
        ∑ v : Fin 6, y v ≤ 3 ∧ ∑ v : Fin 6, y v ≤ 5 := by
    intro y hy
    have h01 : y 0 + y 1 ≤ 1 := by
      have h := hy ({0, 1} : Finset (Fin 6)) (by decide)
      rw [hPairSum y 0 1 (by decide)] at h
      have hc : prismCost ({0, 1} : Finset (Fin 6)) = 1 := by unfold prismCost prismTriangleA; decide
      linarith
    have h12 : y 1 + y 2 ≤ 1 := by
      have h := hy ({1, 2} : Finset (Fin 6)) (by decide)
      rw [hPairSum y 1 2 (by decide)] at h
      have hc : prismCost ({1, 2} : Finset (Fin 6)) = 1 := by unfold prismCost prismTriangleA; decide
      linarith
    have h02 : y 0 + y 2 ≤ 1 := by
      have h := hy ({0, 2} : Finset (Fin 6)) (by decide)
      rw [hPairSum y 0 2 (by decide)] at h
      have hc : prismCost ({0, 2} : Finset (Fin 6)) = 1 := by unfold prismCost prismTriangleA; decide
      linarith
    have h34 : y 3 + y 4 ≤ 1 := by
      have h := hy ({3, 4} : Finset (Fin 6)) (by decide)
      rw [hPairSum y 3 4 (by decide)] at h
      have hc : prismCost ({3, 4} : Finset (Fin 6)) = 1 := by
        unfold prismCost prismTriangleA prismTriangleB; decide
      linarith
    have h45 : y 4 + y 5 ≤ 1 := by
      have h := hy ({4, 5} : Finset (Fin 6)) (by decide)
      rw [hPairSum y 4 5 (by decide)] at h
      have hc : prismCost ({4, 5} : Finset (Fin 6)) = 1 := by
        unfold prismCost prismTriangleA prismTriangleB; decide
      linarith
    have h35 : y 3 + y 5 ≤ 1 := by
      have h := hy ({3, 5} : Finset (Fin 6)) (by decide)
      rw [hPairSum y 3 5 (by decide)] at h
      have hc : prismCost ({3, 5} : Finset (Fin 6)) = 1 := by
        unfold prismCost prismTriangleA prismTriangleB; decide
      linarith
    have hSum6 : ∑ v : Fin 6, y v = y 0 + y 1 + y 2 + y 3 + y 4 + y 5 := by
      rw [Fin.sum_univ_six]
    rw [hSum6]
    constructor <;> linarith
  have hBipAttain :
      (∀ e : Finset (Fin 6), e.card = 2 → ∑ _v ∈ e, (1 / 2 : ℚ) ≤ prismCost e) ∧
      ∑ _v : Fin 6, (1 / 2 : ℚ) = 3 := by
    constructor
    · intro e he
      rw [Finset.sum_const, he, nsmul_eq_mul]
      unfold prismCost
      split_ifs <;> norm_num
    · rw [Fin.sum_univ_six]
      norm_num
  have hOdd : ∀ S ∈ prismOddSets, S.card = 2 * (S.card / 2) + 1 := by
    intro S hS
    simp only [prismOddSets, Finset.mem_insert, Finset.mem_singleton] at hS
    rcases hS with rfl | rfl <;> decide
  have hz : ∀ S ∈ prismOddSets, 0 ≤ prismBlossomZ S := by
    intro S _
    unfold prismBlossomZ
    norm_num
  have hABNe : prismTriangleA ≠ prismTriangleB := by decide
  have hABDisj : Disjoint prismTriangleA prismTriangleB := by decide
  have hBlossomFeas :
      ∀ e : Finset (Fin 6), e.card = 2 →
        (∑ v ∈ e, prismBlossomY v) -
          (∑ S ∈ prismOddSets, if e ⊆ S then prismBlossomZ S else 0) ≤ prismCost e := by
    intro e he
    have hYsum : ∑ v ∈ e, prismBlossomY v = 4 := by
      unfold prismBlossomY
      rw [Finset.sum_const, he, nsmul_eq_mul]
      norm_num
    have hOddSum :
        ∑ S ∈ prismOddSets, (if e ⊆ S then prismBlossomZ S else 0) =
          (if e ⊆ prismTriangleA then (3 : ℚ) else 0) +
            (if e ⊆ prismTriangleB then (3 : ℚ) else 0) := by
      unfold prismOddSets prismBlossomZ
      rw [Finset.sum_pair hABNe]
    have hNotBoth : ¬ (e ⊆ prismTriangleA ∧ e ⊆ prismTriangleB) := by
      rintro ⟨hA, hB⟩
      have hNonempty : e.Nonempty := Finset.card_pos.mp (by omega)
      rcases hNonempty with ⟨v, hv⟩
      exact Finset.disjoint_left.mp hABDisj (hA hv) (hB hv)
    rw [hYsum, hOddSum]
    unfold prismCost
    by_cases hA : e ⊆ prismTriangleA
    · have hB : ¬ e ⊆ prismTriangleB := fun hB => hNotBoth ⟨hA, hB⟩
      simp only [hA, hB, true_or, ite_true, ite_false]
      norm_num
    · by_cases hB : e ⊆ prismTriangleB
      · simp only [hA, hB, or_true, ite_true, ite_false]
        norm_num
      · simp only [hA, hB, or_self, ite_false]
        norm_num
  have hDualObj :
      (∑ v : Fin 6, prismBlossomY v) -
        (∑ S ∈ prismOddSets, ((S.card / 2 : ℕ) : ℚ) * prismBlossomZ S) = 6 := by
    have hY6 : ∑ v : Fin 6, prismBlossomY v = 12 := by
      unfold prismBlossomY
      rw [Fin.sum_univ_six]
      norm_num
    have hZ2 : ∑ S ∈ prismOddSets, ((S.card / 2 : ℕ) : ℚ) * prismBlossomZ S = 6 := by
      unfold prismOddSets prismBlossomZ
      rw [Finset.sum_pair hABNe]
      have hcA : prismTriangleA.card = 3 := by decide
      have hcB : prismTriangleB.card = 3 := by decide
      rw [hcA, hcB]
      norm_num
    linarith
  have hOptVal : ∑ e ∈ prismOptimalMatching.edges, prismCost e = 6 := by
    unfold prismOptimalMatching
    have h01_34 : ({0, 1} : Finset (Fin 6)) ≠ {3, 4} := by decide
    have h01_25 : ({0, 1} : Finset (Fin 6)) ≠ {2, 5} := by decide
    have h34_25 : ({3, 4} : Finset (Fin 6)) ≠ {2, 5} := by decide
    have h01NotMem : ({0, 1} : Finset (Fin 6)) ∉ ({{3, 4}, {2, 5}} : Finset (Finset (Fin 6))) := by
      simp only [Finset.mem_insert, Finset.mem_singleton, not_or]
      exact ⟨h01_34, h01_25⟩
    rw [Finset.sum_insert h01NotMem, Finset.sum_pair h34_25]
    have hc1 : prismCost ({0, 1} : Finset (Fin 6)) = 1 := by
      unfold prismCost prismTriangleA; decide
    have hc2 : prismCost ({3, 4} : Finset (Fin 6)) = 1 := by
      unfold prismCost prismTriangleA prismTriangleB; decide
    have hc3 : prismCost ({2, 5} : Finset (Fin 6)) = 4 := by
      unfold prismCost prismTriangleA prismTriangleB; decide
    rw [hc1, hc2, hc3]
    norm_num
  have hGlobalOpt : ∀ M : PerfectMatching (Fin 6), 6 ≤ ∑ e ∈ M.edges, prismCost e := by
    intro M
    have hWeak := blossom_mwpm_weak_duality prismBlossomY prismOddSets prismBlossomZ prismCost
      hOdd hz hBlossomFeas M
    linarith
  exact ⟨hBip, hBipAttain, hOdd, hz, hBlossomFeas, hDualObj, hOptVal, hGlobalOpt⟩

/-- **Headline Theorem 2 (`thm_blossom_primal_dual_optimality_and_odd_set_gap`):**
    Scope: Proves over arbitrary finite vertex types `V` with `[Fintype V] [DecidableEq V]`:
    1. Exact parity and pigeonhole bounds for every `M : PerfectMatching V`: `|V| = 2 |M|` and
       `|{e ∈ M : e ⊆ S}| ≤ k` for every odd subset `S ⊆ V` with `|S| = 2 k + 1`.
    2. Exact Edmonds Weighted Blossom primal-dual weak duality and complementary-slackness global
       optimality over `ℚ`, in both the minimum-weight internal-edge form
       (`(∑_{v ∈ e} y v) - ∑_{e ⊆ S} z S ≤ w e ⇒ ∑_v y v - ∑_S k_S z S ≤ ∑_{e ∈ M} w e`) and the
       maximum-weight Edmonds form (`w e ≤ (∑_{v ∈ e} y v) + ∑_{e ⊆ S} z S ⇒ ∑_{e ∈ M} w e ≤ ∑_v y v + ∑_S k_S z S`),
       linked by the exact affine cost-to-weight identity `(∑ c e) + (∑ (offset - c e)) = |M| · offset`.
    3. Concrete odd-cycle negative controls: no perfect matching exists on the 3-vertex unit triangle
       and bipartite vertex duals alone achieve at most `3 / 2`; on the 6-vertex double-triangle prism
       (`K_3 + K_3` joined by weight-`4` bridges), vertex duals alone are bounded by `3` (`≤ 5 < 6`),
       whereas adding the two odd-set blossom duals `{0, 1, 2}` and `{3, 4, 5}` lifts the dual bound
       to `6`, certifying global optimality of `{{0, 1}, {3, 4}, {2, 5}}`.
    Does not prove: Polynomial-time `O(|V|^3)` termination of Edmonds Blossom shrinking/expansion or
    integrality of the blossom polytope for arbitrary graphs without an explicit dual certificate. -/
theorem thm_blossom_primal_dual_optimality_and_odd_set_gap :
    (∀ {V : Type} [Fintype V] [DecidableEq V] (M : PerfectMatching V),
      Fintype.card V = 2 * M.edges.card ∧
      ∀ (S : Finset V) (k : ℕ), S.card = 2 * k + 1 →
        (M.edges.filter (fun e => e ⊆ S)).card ≤ k) ∧
    (∀ {V : Type} [Fintype V] [DecidableEq V]
      (y : V → ℚ) (oddSets : Finset (Finset V)) (z w : Finset V → ℚ),
      (∀ S ∈ oddSets, S.card = 2 * (S.card / 2) + 1) →
      (∀ S ∈ oddSets, 0 ≤ z S) →
      (∀ e : Finset V, e.card = 2 →
        (∑ v ∈ e, y v) - (∑ S ∈ oddSets, if e ⊆ S then z S else 0) ≤ w e) →
      (∀ M : PerfectMatching V,
        (∑ v : V, y v) - (∑ S ∈ oddSets, ((S.card / 2 : ℕ) : ℚ) * z S) ≤
          ∑ e ∈ M.edges, w e) ∧
      (∀ M_star : PerfectMatching V,
        (∑ v : V, y v) - (∑ S ∈ oddSets, ((S.card / 2 : ℕ) : ℚ) * z S) =
          ∑ e ∈ M_star.edges, w e →
        ∀ M : PerfectMatching V, ∑ e ∈ M_star.edges, w e ≤ ∑ e ∈ M.edges, w e)) ∧
    (∀ {V : Type} [Fintype V] [DecidableEq V]
      (y : V → ℚ) (oddSets : Finset (Finset V)) (z w : Finset V → ℚ),
      (∀ S ∈ oddSets, S.card = 2 * (S.card / 2) + 1) →
      (∀ S ∈ oddSets, 0 ≤ z S) →
      (∀ e : Finset V, e.card = 2 →
        w e ≤ (∑ v ∈ e, y v) + (∑ S ∈ oddSets, if e ⊆ S then z S else 0)) →
      (∀ M : PerfectMatching V,
        ∑ e ∈ M.edges, w e ≤
          (∑ v : V, y v) + (∑ S ∈ oddSets, ((S.card / 2 : ℕ) : ℚ) * z S)) ∧
      (∀ M_star : PerfectMatching V,
        ∑ e ∈ M_star.edges, w e =
          (∑ v : V, y v) + (∑ S ∈ oddSets, ((S.card / 2 : ℕ) : ℚ) * z S) →
        ∀ M : PerfectMatching V, ∑ e ∈ M.edges, w e ≤ ∑ e ∈ M_star.edges, w e)) ∧
    (∀ {V : Type} [Fintype V] [DecidableEq V] (offset : ℚ) (c : Finset V → ℚ)
      (M : PerfectMatching V),
      (∑ e ∈ M.edges, c e) + (∑ e ∈ M.edges, (offset - c e)) = (M.edges.card : ℚ) * offset) ∧
    ((PerfectMatching (Fin 3) → False) ∧
      (∀ y : Fin 3 → ℚ, (∀ u v : Fin 3, u ≠ v → y u + y v ≤ 1) →
        ∑ v : Fin 3, y v ≤ 3 / 2) ∧
      ((∀ u v : Fin 3, u ≠ v → (1 / 2 : ℚ) + (1 / 2 : ℚ) ≤ 1) ∧
        ∑ _v : Fin 3, (1 / 2 : ℚ) = 3 / 2)) ∧
    ((∀ y : Fin 6 → ℚ,
        (∀ e : Finset (Fin 6), e.card = 2 → ∑ v ∈ e, y v ≤ prismCost e) →
        ∑ v : Fin 6, y v ≤ 3 ∧ ∑ v : Fin 6, y v ≤ 5) ∧
      ((∀ e : Finset (Fin 6), e.card = 2 → ∑ _v ∈ e, (1 / 2 : ℚ) ≤ prismCost e) ∧
        ∑ _v : Fin 6, (1 / 2 : ℚ) = 3) ∧
      ((∀ S ∈ prismOddSets, S.card = 2 * (S.card / 2) + 1) ∧
        (∀ S ∈ prismOddSets, 0 ≤ prismBlossomZ S) ∧
        (∀ e : Finset (Fin 6), e.card = 2 →
          (∑ v ∈ e, prismBlossomY v) -
            (∑ S ∈ prismOddSets, if e ⊆ S then prismBlossomZ S else 0) ≤ prismCost e) ∧
        (∑ v : Fin 6, prismBlossomY v) -
          (∑ S ∈ prismOddSets, ((S.card / 2 : ℕ) : ℚ) * prismBlossomZ S) = 6 ∧
        ∑ e ∈ prismOptimalMatching.edges, prismCost e = 6 ∧
        ∀ M : PerfectMatching (Fin 6), 6 ≤ ∑ e ∈ M.edges, prismCost e)) := by
  refine ⟨?_, ?_, ?_, ?_, unit_triangle_impossibility_and_bipartite_ceiling,
    prism_bipartite_ceiling_and_blossom_lift⟩
  · intro V _ _ M
    exact ⟨perfect_matching_card_even M, fun S k hCard =>
      perfect_matching_odd_set_pigeonhole M S k hCard⟩
  · intro V _ _ y oddSets z w hOdd hz hFeas
    refine ⟨fun M => blossom_mwpm_weak_duality y oddSets z w hOdd hz hFeas M, ?_⟩
    intro M_star hEq M
    have hWeak := blossom_mwpm_weak_duality y oddSets z w hOdd hz hFeas M
    linarith
  · intro V _ _ y oddSets z w hOdd hz hFeas
    refine ⟨fun M => blossom_max_weight_weak_duality y oddSets z w hOdd hz hFeas M, ?_⟩
    intro M_star hEq M
    have hWeak := blossom_max_weight_weak_duality y oddSets z w hOdd hz hFeas M
    linarith
  · intro V _ _ offset c M
    exact blossom_affine_min_max_equivalence offset c M

/-! ## Section 3: Fisher Schur Marginalization Widening, Prior Monotonicity, and Quartic Scaling -/

/-- Effective Fisher information `I_eff = I_cc - bᵀ A⁻¹ b` obtained by Schur-complement
    marginalization over `n` nuisance parameters with inverse nuisance Fisher block `Ainv`. -/
def schurEffectiveInfo {n : ℕ} (I_cc : ℝ) (Ainv : Matrix (Fin n) (Fin n) ℝ) (b : Fin n → ℝ) : ℝ :=
  I_cc - b ⬝ᵥ (Ainv *ᵥ b)

/-- Standard-error widening factor `w = √(I_cc / I_eff)` caused by nuisance marginalization. -/
noncomputable def fisherSeWidening (I_cc I_eff : ℝ) : ℝ :=
  Real.sqrt (I_cc / I_eff)

private lemma symm_dotProduct_mulVec {n : ℕ} (A : Matrix (Fin n) (Fin n) ℝ)
    (hSym : Aᵀ = A) (x y : Fin n → ℝ) :
    x ⬝ᵥ (A *ᵥ y) = (A *ᵥ x) ⬝ᵥ y := by
  simp only [dotProduct, Matrix.mulVec]
  calc
    ∑ i : Fin n, x i * ∑ j : Fin n, A i j * y j
      = ∑ i : Fin n, ∑ j : Fin n, x i * (A i j * y j) :=
          Finset.sum_congr rfl fun i _ => Finset.mul_sum _ _ _
    _ = ∑ j : Fin n, ∑ i : Fin n, x i * (A i j * y j) := Finset.sum_comm
    _ = ∑ j : Fin n, (∑ i : Fin n, A j i * x i) * y j := by
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Finset.sum_mul]
          refine Finset.sum_congr rfl fun i _ => ?_
          have hij : A i j = A j i := by
            have h := congrFun (congrFun hSym j) i
            simpa only [Matrix.transpose_apply] using h
          rw [hij]
          ring

private lemma pos_def_implies_nonneg {n : ℕ} (M : Matrix (Fin n) (Fin n) ℝ)
    (hPos : ∀ x : Fin n → ℝ, x ≠ 0 → 0 < x ⬝ᵥ (M *ᵥ x)) (x : Fin n → ℝ) :
    0 ≤ x ⬝ᵥ (M *ᵥ x) := by
  by_cases hx : x = 0
  · subst hx
    simp only [Matrix.mulVec_zero, dotProduct_zero, le_refl]
  · exact le_of_lt (hPos x hx)

private lemma quad_form_inv_pos {n : ℕ} (A Ainv : Matrix (Fin n) (Fin n) ℝ)
    (hPos : ∀ x : Fin n → ℝ, x ≠ 0 → 0 < x ⬝ᵥ (A *ᵥ x))
    (hInv : A * Ainv = 1) (b : Fin n → ℝ) (hb : b ≠ 0) :
    0 < b ⬝ᵥ (Ainv *ᵥ b) := by
  set u : Fin n → ℝ := Ainv *ᵥ b
  have hAu : A *ᵥ u = b := by
    dsimp [u]
    rw [Matrix.mulVec_mulVec, hInv, Matrix.one_mulVec]
  have huNe : u ≠ 0 := by
    intro hu0
    rw [hu0, Matrix.mulVec_zero] at hAu
    exact hb hAu.symm
  have hEq : b ⬝ᵥ u = u ⬝ᵥ (A *ᵥ u) := by
    rw [← hAu, dotProduct_comm]
  rw [hEq]
  exact hPos u huNe

private lemma schur_uncorrelated_control {n : ℕ} (I_cc : ℝ) (Ainv : Matrix (Fin n) (Fin n) ℝ)
    (hIcc : 0 < I_cc) :
    schurEffectiveInfo I_cc Ainv 0 = I_cc ∧
    fisherSeWidening I_cc (schurEffectiveInfo I_cc Ainv 0) = 1 := by
  have hEff : schurEffectiveInfo I_cc Ainv 0 = I_cc := by
    unfold schurEffectiveInfo
    simp only [Matrix.mulVec_zero, dotProduct_zero, sub_zero]
  refine ⟨hEff, ?_⟩
  rw [hEff]
  unfold fisherSeWidening
  rw [div_self (ne_of_gt hIcc), Real.sqrt_one]

private lemma schur_marginalization_strict_widening {n : ℕ}
    (I_cc : ℝ) (A Ainv : Matrix (Fin n) (Fin n) ℝ) (b : Fin n → ℝ)
    (hPos : ∀ x : Fin n → ℝ, x ≠ 0 → 0 < x ⬝ᵥ (A *ᵥ x))
    (hInv : A * Ainv = 1) (hb : b ≠ 0)
    (hEffPos : 0 < schurEffectiveInfo I_cc Ainv b) :
    0 < b ⬝ᵥ (Ainv *ᵥ b) ∧
    schurEffectiveInfo I_cc Ainv b < I_cc ∧
    0 < I_cc ∧
    1 / I_cc < 1 / schurEffectiveInfo I_cc Ainv b ∧
    1 < fisherSeWidening I_cc (schurEffectiveInfo I_cc Ainv b) ∧
    (fisherSeWidening I_cc (schurEffectiveInfo I_cc Ainv b)) ^ 2 =
      I_cc / schurEffectiveInfo I_cc Ainv b := by
  have hQuadPos : 0 < b ⬝ᵥ (Ainv *ᵥ b) := quad_form_inv_pos A Ainv hPos hInv b hb
  have hLt : schurEffectiveInfo I_cc Ainv b < I_cc := by
    unfold schurEffectiveInfo
    linarith
  have hIccPos : 0 < I_cc := lt_trans hEffPos hLt
  have hVarGt : 1 / I_cc < 1 / schurEffectiveInfo I_cc Ainv b :=
    one_div_lt_one_div_of_lt hEffPos hLt
  have hRatioGt1 : 1 < I_cc / schurEffectiveInfo I_cc Ainv b :=
    (one_lt_div hEffPos).mpr hLt
  have hWidenGt1 : 1 < fisherSeWidening I_cc (schurEffectiveInfo I_cc Ainv b) := by
    unfold fisherSeWidening
    rw [← Real.sqrt_one]
    exact Real.sqrt_lt_sqrt zero_le_one hRatioGt1
  have hWidenSq :
      (fisherSeWidening I_cc (schurEffectiveInfo I_cc Ainv b)) ^ 2 =
        I_cc / schurEffectiveInfo I_cc Ainv b := by
    unfold fisherSeWidening
    exact Real.sq_sqrt (le_of_lt (lt_trans zero_lt_one hRatioGt1))
  exact ⟨hQuadPos, hLt, hIccPos, hVarGt, hWidenGt1, hWidenSq⟩

private lemma prior_quadratic_difference_identity {n : ℕ}
    (A P Ainv APinv : Matrix (Fin n) (Fin n) ℝ) (b : Fin n → ℝ)
    (hAsym : Aᵀ = A) (hAinv : A * Ainv = 1) (hAPinv : (A + P) * APinv = 1) :
    b ⬝ᵥ (Ainv *ᵥ b) - b ⬝ᵥ (APinv *ᵥ b) =
      (Ainv *ᵥ b - APinv *ᵥ b) ⬝ᵥ (A *ᵥ (Ainv *ᵥ b - APinv *ᵥ b)) +
        (APinv *ᵥ b) ⬝ᵥ (P *ᵥ (APinv *ᵥ b)) := by
  set u : Fin n → ℝ := Ainv *ᵥ b
  set v : Fin n → ℝ := APinv *ᵥ b
  have hAu : A *ᵥ u = b := by
    dsimp [u]
    rw [Matrix.mulVec_mulVec, hAinv, Matrix.one_mulVec]
  have hAPv : A *ᵥ v + P *ᵥ v = b := by
    have h : (A + P) *ᵥ v = b := by
      dsimp [v]
      rw [Matrix.mulVec_mulVec, hAPinv, Matrix.one_mulVec]
    rwa [Matrix.add_mulVec] at h
  have h_uAu : u ⬝ᵥ (A *ᵥ u) = b ⬝ᵥ u := by
    rw [hAu, dotProduct_comm]
  have h_vAu : v ⬝ᵥ (A *ᵥ u) = b ⬝ᵥ v := by
    rw [hAu, dotProduct_comm]
  have h_uAv : u ⬝ᵥ (A *ᵥ v) = b ⬝ᵥ v := by
    rw [symm_dotProduct_mulVec A hAsym u v, hAu]
  have h_vAPv : v ⬝ᵥ (A *ᵥ v) + v ⬝ᵥ (P *ᵥ v) = b ⬝ᵥ v := by
    rw [← dotProduct_add, hAPv, dotProduct_comm]
  have hExpand :
      (u - v) ⬝ᵥ (A *ᵥ (u - v)) =
        u ⬝ᵥ (A *ᵥ u) - u ⬝ᵥ (A *ᵥ v) - v ⬝ᵥ (A *ᵥ u) + v ⬝ᵥ (A *ᵥ v) := by
    rw [Matrix.mulVec_sub, sub_dotProduct, dotProduct_sub, dotProduct_sub]
    ring
  rw [hExpand, h_uAu, h_uAv, h_vAu]
  linarith

private lemma schur_prior_monotonicity {n : ℕ}
    (I_cc : ℝ) (A P Ainv APinv : Matrix (Fin n) (Fin n) ℝ) (b : Fin n → ℝ)
    (hAsym : Aᵀ = A)
    (hApos : ∀ x : Fin n → ℝ, x ≠ 0 → 0 < x ⬝ᵥ (A *ᵥ x))
    (hPpos : ∀ x : Fin n → ℝ, x ≠ 0 → 0 < x ⬝ᵥ (P *ᵥ x))
    (hAinv : A * Ainv = 1) (hAPinv : (A + P) * APinv = 1) :
    schurEffectiveInfo I_cc Ainv b ≤ schurEffectiveInfo I_cc APinv b ∧
    (b ≠ 0 →
      schurEffectiveInfo I_cc Ainv b < schurEffectiveInfo I_cc APinv b ∧
      schurEffectiveInfo I_cc APinv b < I_cc ∧
      (0 < schurEffectiveInfo I_cc Ainv b →
        1 < fisherSeWidening I_cc (schurEffectiveInfo I_cc APinv b) ∧
        fisherSeWidening I_cc (schurEffectiveInfo I_cc APinv b) <
          fisherSeWidening I_cc (schurEffectiveInfo I_cc Ainv b))) := by
  have hDiff := prior_quadratic_difference_identity A P Ainv APinv b hAsym hAinv hAPinv
  have hANonneg := pos_def_implies_nonneg A hApos (Ainv *ᵥ b - APinv *ᵥ b)
  have hPNonneg := pos_def_implies_nonneg P hPpos (APinv *ᵥ b)
  have hWeak : schurEffectiveInfo I_cc Ainv b ≤ schurEffectiveInfo I_cc APinv b := by
    unfold schurEffectiveInfo
    linarith
  refine ⟨hWeak, ?_⟩
  intro hb
  set v : Fin n → ℝ := APinv *ᵥ b
  have hvNe : v ≠ 0 := by
    intro hv0
    have h : (A + P) *ᵥ v = b := by
      dsimp [v]
      rw [Matrix.mulVec_mulVec, hAPinv, Matrix.one_mulVec]
    rw [hv0, Matrix.mulVec_zero] at h
    exact hb h.symm
  have hPvPos : 0 < v ⬝ᵥ (P *ᵥ v) := hPpos v hvNe
  have hStrict : schurEffectiveInfo I_cc Ainv b < schurEffectiveInfo I_cc APinv b := by
    unfold schurEffectiveInfo
    linarith
  have hAPPos : ∀ x : Fin n → ℝ, x ≠ 0 → 0 < x ⬝ᵥ ((A + P) *ᵥ x) := by
    intro x hx
    rw [Matrix.add_mulVec, dotProduct_add]
    exact add_pos (hApos x hx) (hPpos x hx)
  have hQuadAPPos : 0 < b ⬝ᵥ (APinv *ᵥ b) := quad_form_inv_pos (A + P) APinv hAPPos hAPinv b hb
  have hLtIcc : schurEffectiveInfo I_cc APinv b < I_cc := by
    unfold schurEffectiveInfo
    linarith
  refine ⟨hStrict, hLtIcc, ?_⟩
  intro hEffFlatPos
  have hEffPriorPos : 0 < schurEffectiveInfo I_cc APinv b := lt_trans hEffFlatPos hStrict
  have hIccPos : 0 < I_cc := lt_trans hEffPriorPos hLtIcc
  have hPriorGt1 : 1 < fisherSeWidening I_cc (schurEffectiveInfo I_cc APinv b) := by
    unfold fisherSeWidening
    rw [← Real.sqrt_one]
    exact Real.sqrt_lt_sqrt zero_le_one ((one_lt_div hEffPriorPos).mpr hLtIcc)
  have hPriorLtFlat :
      fisherSeWidening I_cc (schurEffectiveInfo I_cc APinv b) <
        fisherSeWidening I_cc (schurEffectiveInfo I_cc Ainv b) := by
    unfold fisherSeWidening
    have hRatioLt :
        I_cc / schurEffectiveInfo I_cc APinv b < I_cc / schurEffectiveInfo I_cc Ainv b :=
      div_lt_div_of_pos_left hIccPos hEffFlatPos hStrict
    exact Real.sqrt_lt_sqrt (le_of_lt (div_pos hIccPos hEffPriorPos)) hRatioLt
  exact ⟨hPriorGt1, hPriorLtFlat⟩

private lemma fisher_prior_nonvacuous_witness :
    let A : Matrix (Fin 2) (Fin 2) ℝ := 1
    let P : Matrix (Fin 2) (Fin 2) ℝ := 1
    let Ainv : Matrix (Fin 2) (Fin 2) ℝ := 1
    let APinv : Matrix (Fin 2) (Fin 2) ℝ := (1 / 2 : ℝ) • (1 : Matrix (Fin 2) (Fin 2) ℝ)
    let b : Fin 2 → ℝ := fun i => if i = 0 then 1 else 0
    Aᵀ = A ∧
    (∀ x : Fin 2 → ℝ, x ≠ 0 → 0 < x ⬝ᵥ (A *ᵥ x)) ∧
    A * Ainv = 1 ∧
    (A + P) * APinv = 1 ∧
    b ≠ 0 ∧
    schurEffectiveInfo 2 Ainv b = 1 ∧
    schurEffectiveInfo 2 APinv b = 3 / 2 ∧
    1 < fisherSeWidening 2 (schurEffectiveInfo 2 APinv b) ∧
    fisherSeWidening 2 (schurEffectiveInfo 2 APinv b) <
      fisherSeWidening 2 (schurEffectiveInfo 2 Ainv b) := by
  dsimp only
  set A : Matrix (Fin 2) (Fin 2) ℝ := 1
  set P : Matrix (Fin 2) (Fin 2) ℝ := 1
  set Ainv : Matrix (Fin 2) (Fin 2) ℝ := 1
  set APinv : Matrix (Fin 2) (Fin 2) ℝ := (1 / 2 : ℝ) • (1 : Matrix (Fin 2) (Fin 2) ℝ)
  set b : Fin 2 → ℝ := fun i => if i = 0 then 1 else 0
  have hSym : Aᵀ = A := Matrix.transpose_one
  have hPos : ∀ x : Fin 2 → ℝ, x ≠ 0 → 0 < x ⬝ᵥ (A *ᵥ x) := by
    intro x hx
    dsimp [A]
    rw [Matrix.one_mulVec]
    simp only [dotProduct, Fin.sum_univ_two]
    by_cases h0 : x 0 = 0
    · have h1 : x 1 ≠ 0 := by
        intro h1
        apply hx
        ext i
        fin_cases i
        · exact h0
        · exact h1
      have hSq1 : 0 < x 1 * x 1 := mul_self_pos.mpr h1
      rw [h0]
      linarith
    · have hSq0 : 0 < x 0 * x 0 := mul_self_pos.mpr h0
      have hSq1 : 0 ≤ x 1 * x 1 := mul_self_nonneg (x 1)
      linarith
  have hAinv : A * Ainv = 1 := mul_one 1
  have hAPinv : (A + P) * APinv = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp only [A, P, APinv, Matrix.mul_apply, Matrix.add_apply, Matrix.smul_apply,
        Matrix.one_apply, smul_eq_mul, Fin.sum_univ_two] <;> norm_num
  have hbNe : b ≠ 0 := by
    intro h
    have h0 : b 0 = 0 := congrFun h 0
    simp only [b, ite_true] at h0
    norm_num at h0
  have hEffFlat : schurEffectiveInfo 2 Ainv b = 1 := by
    unfold schurEffectiveInfo
    dsimp [Ainv, b]
    rw [Matrix.one_mulVec]
    simp only [dotProduct, Fin.sum_univ_two]
    norm_num
  have hEffPrior : schurEffectiveInfo 2 APinv b = 3 / 2 := by
    unfold schurEffectiveInfo
    dsimp [APinv, b]
    simp only [dotProduct, Matrix.mulVec, Matrix.smul_apply, Matrix.one_apply,
      smul_eq_mul, Fin.sum_univ_two]
    norm_num
  have hMono := (schur_prior_monotonicity 2 A P Ainv APinv b hSym hPos hPos hAinv hAPinv).2 hbNe
  have hWid := hMono.2.2 (by rw [hEffFlat]; norm_num)
  exact ⟨hSym, hPos, hAinv, hAPinv, hbNe, hEffFlat, hEffPrior, hWid.1, hWid.2⟩

private lemma pos_pow4_lt_iff {a b : ℝ} (ha : 0 < a) (hb : 0 < b) :
    a ^ 4 < b ^ 4 ↔ a < b := by
  constructor
  · intro hPow
    rcases lt_or_ge a b with hLt | hGe
    · exact hLt
    · have hSq : b ^ 2 ≤ a ^ 2 := by nlinarith
      have hFour : b ^ 4 ≤ a ^ 4 := by
        have hb2 : 0 ≤ b ^ 2 := by positivity
        have ha2 : 0 ≤ a ^ 2 := by positivity
        nlinarith
      linarith
  · intro hLt
    have hSq : a ^ 2 < b ^ 2 := by nlinarith
    have hSqPos : 0 < a ^ 2 := by positivity
    nlinarith

private lemma quartic_dispersion_scaling_and_brackets :
    (∀ E_fix E_marg w : ℝ,
      0 < E_fix → 0 < E_marg → 1 < w → (E_marg / E_fix) ^ 4 = 1 / w →
      E_marg < E_fix) ∧
    (∀ E_fix E_prior E_flat w_prior w_flat : ℝ,
      0 < E_fix → 0 < E_prior → 0 < E_flat → 1 < w_prior → w_prior < w_flat →
      (E_prior / E_fix) ^ 4 = 1 / w_prior → (E_flat / E_fix) ^ 4 = 1 / w_flat →
      E_flat < E_prior ∧ E_prior < E_fix) ∧
    ((100 / 118 : ℝ) ^ 4 < (100 / 188 : ℝ) ∧ (100 / 188 : ℝ) < (100 / 117 : ℝ) ^ 4) ∧
    ((100 / 219 : ℝ) ^ 4 < (100 / 2289 : ℝ) ∧ (100 / 2289 : ℝ) < (100 / 218 : ℝ) ^ 4) ∧
    (∀ E_fix E_marg : ℝ,
      0 < E_fix → 0 < E_marg → (E_marg / E_fix) ^ 4 = 100 / 188 →
      (100 / 118 : ℝ) * E_fix < E_marg ∧ E_marg < (100 / 117 : ℝ) * E_fix) := by
  have hShrink :
      ∀ E_fix E_marg w : ℝ,
        0 < E_fix → 0 < E_marg → 1 < w → (E_marg / E_fix) ^ 4 = 1 / w →
        E_marg < E_fix := by
    intro E_fix E_marg w hFix hMarg hw hEq
    have hwPos : 0 < w := lt_trans zero_lt_one hw
    have hRatioPos : 0 < E_marg / E_fix := div_pos hMarg hFix
    have hPowLt1 : (E_marg / E_fix) ^ 4 < (1 : ℝ) ^ 4 := by
      rw [hEq, one_pow]
      exact (div_lt_one hwPos).mpr hw
    have hRatioLt1 : E_marg / E_fix < 1 := (pos_pow4_lt_iff hRatioPos one_pos).mp hPowLt1
    exact (div_lt_one hFix).mp hRatioLt1
  have hOrder :
      ∀ E_fix E_prior E_flat w_prior w_flat : ℝ,
        0 < E_fix → 0 < E_prior → 0 < E_flat → 1 < w_prior → w_prior < w_flat →
        (E_prior / E_fix) ^ 4 = 1 / w_prior → (E_flat / E_fix) ^ 4 = 1 / w_flat →
        E_flat < E_prior ∧ E_prior < E_fix := by
    intro E_fix E_prior E_flat w_prior w_flat hFix hPrior hFlat hwp hLt hEqP hEqF
    have hPriorLtFix : E_prior < E_fix := hShrink E_fix E_prior w_prior hFix hPrior hwp hEqP
    have hwpPos : 0 < w_prior := lt_trans zero_lt_one hwp
    have hPowLt : (E_flat / E_fix) ^ 4 < (E_prior / E_fix) ^ 4 := by
      rw [hEqF, hEqP]
      exact one_div_lt_one_div_of_lt hwpPos hLt
    have hRatioLt : E_flat / E_fix < E_prior / E_fix :=
      (pos_pow4_lt_iff (div_pos hFlat hFix) (div_pos hPrior hFix)).mp hPowLt
    have hFlatLtPrior : E_flat < E_prior := (div_lt_div_iff_of_pos_right hFix).mp hRatioLt
    exact ⟨hFlatLtPrior, hPriorLtFix⟩
  have hBr188 : (100 / 118 : ℝ) ^ 4 < (100 / 188 : ℝ) ∧ (100 / 188 : ℝ) < (100 / 117 : ℝ) ^ 4 := by
    constructor <;> norm_num
  have hBr2289 : (100 / 219 : ℝ) ^ 4 < (100 / 2289 : ℝ) ∧ (100 / 2289 : ℝ) < (100 / 218 : ℝ) ^ 4 := by
    constructor <;> norm_num
  have hScale188 :
      ∀ E_fix E_marg : ℝ,
        0 < E_fix → 0 < E_marg → (E_marg / E_fix) ^ 4 = 100 / 188 →
        (100 / 118 : ℝ) * E_fix < E_marg ∧ E_marg < (100 / 117 : ℝ) * E_fix := by
    intro E_fix E_marg hFix hMarg hEq
    have hRatioPos : 0 < E_marg / E_fix := div_pos hMarg hFix
    have hLoRatio : (100 / 118 : ℝ) < E_marg / E_fix := by
      refine (pos_pow4_lt_iff (by norm_num) hRatioPos).mp ?_
      rw [hEq]
      exact hBr188.1
    have hHiRatio : E_marg / E_fix < (100 / 117 : ℝ) := by
      refine (pos_pow4_lt_iff hRatioPos (by norm_num)).mp ?_
      rw [hEq]
      exact hBr188.2
    exact ⟨(lt_div_iff₀ hFix).mp hLoRatio, (div_lt_iff₀ hFix).mp hHiRatio⟩
  exact ⟨hShrink, hOrder, hBr188, hBr2289, hScale188⟩

/-- **Headline Theorem 3 (`thm_fisher_schur_marginalization_widening_and_quartic_scaling`):**
    Scope: Proves over arbitrary nuisance dimension `n : ℕ` on `Fin n → ℝ`:
    1. Exact uncorrelated control (`b = 0`): `schurEffectiveInfo I_cc Ainv 0 = I_cc` and
       `fisherSeWidening I_cc (schurEffectiveInfo I_cc Ainv 0) = 1` for `I_cc > 0`.
    2. Strict marginalization widening for any nonzero cross-covariance `b ≠ 0`, positive-definite
       nuisance Fisher matrix `A` with `A * Ainv = 1`, and positive Schur complement `I_eff > 0`:
       `0 < bᵀ A⁻¹ b`, `I_eff < I_cc`, `1 / I_cc < 1 / I_eff`, `fisherSeWidening I_cc I_eff > 1`,
       and `(fisherSeWidening I_cc I_eff)^2 = I_cc / I_eff`.
    3. Exact Gaussian-prior monotonicity via the algebraic quadratic-form difference identity
       `bᵀ A⁻¹ b - bᵀ (A + P)⁻¹ b = (u - v)ᵀ A (u - v) + vᵀ P v`: adding a positive-definite
       prior `P > 0` increases `I_eff` (`I_eff(A) ≤ I_eff(A + P)`, strictly `<` whenever `b ≠ 0`)
       and strictly reduces SE widening (`1 < w(A + P) < w(A)`), paired with an explicit `2 × 2`
       non-vacuity witness.
    4. Exact quartic `n = 4` dispersion scaling: `(E_marg / E_fix)^4 = 1 / w` with `w > 1` implies
       `E_marg < E_fix`, `1 < w_prior < w_flat` implies `E_flat < E_prior < E_fix`, and exact
       rational brackets `(100 / 118)^4 < 100 / 188 < (100 / 117)^4` (giving
       `(100 / 118) E_fix < E_marg < (100 / 117) E_fix` for `w = 1.88`) and
       `(100 / 219)^4 < 100 / 2289 < (100 / 218)^4` (flat-prior `w = 22.89`).
    Does not prove: Full non-Gaussian MCMC posterior convergence, precessing higher-mode
    IMRPhenomXPHM waveform agreement on heavy mergers, or astrophysical detection of Lorentz
    invariance violation in LIGO/Virgo O1-O4b strain. -/
theorem thm_fisher_schur_marginalization_widening_and_quartic_scaling :
    (∀ (n : ℕ) (I_cc : ℝ) (Ainv : Matrix (Fin n) (Fin n) ℝ),
      0 < I_cc →
      schurEffectiveInfo I_cc Ainv 0 = I_cc ∧
      fisherSeWidening I_cc (schurEffectiveInfo I_cc Ainv 0) = 1) ∧
    (∀ (n : ℕ) (I_cc : ℝ) (A Ainv : Matrix (Fin n) (Fin n) ℝ) (b : Fin n → ℝ),
      (∀ x : Fin n → ℝ, x ≠ 0 → 0 < x ⬝ᵥ (A *ᵥ x)) →
      A * Ainv = 1 → b ≠ 0 → 0 < schurEffectiveInfo I_cc Ainv b →
      0 < b ⬝ᵥ (Ainv *ᵥ b) ∧
      schurEffectiveInfo I_cc Ainv b < I_cc ∧
      0 < I_cc ∧
      1 / I_cc < 1 / schurEffectiveInfo I_cc Ainv b ∧
      1 < fisherSeWidening I_cc (schurEffectiveInfo I_cc Ainv b) ∧
      (fisherSeWidening I_cc (schurEffectiveInfo I_cc Ainv b)) ^ 2 =
        I_cc / schurEffectiveInfo I_cc Ainv b) ∧
    (∀ (n : ℕ) (I_cc : ℝ) (A P Ainv APinv : Matrix (Fin n) (Fin n) ℝ) (b : Fin n → ℝ),
      Aᵀ = A →
      (∀ x : Fin n → ℝ, x ≠ 0 → 0 < x ⬝ᵥ (A *ᵥ x)) →
      (∀ x : Fin n → ℝ, x ≠ 0 → 0 < x ⬝ᵥ (P *ᵥ x)) →
      A * Ainv = 1 → (A + P) * APinv = 1 →
      schurEffectiveInfo I_cc Ainv b ≤ schurEffectiveInfo I_cc APinv b ∧
      (b ≠ 0 →
        schurEffectiveInfo I_cc Ainv b < schurEffectiveInfo I_cc APinv b ∧
        schurEffectiveInfo I_cc APinv b < I_cc ∧
        (0 < schurEffectiveInfo I_cc Ainv b →
          1 < fisherSeWidening I_cc (schurEffectiveInfo I_cc APinv b) ∧
          fisherSeWidening I_cc (schurEffectiveInfo I_cc APinv b) <
            fisherSeWidening I_cc (schurEffectiveInfo I_cc Ainv b)))) ∧
    (∃ (A P Ainv APinv : Matrix (Fin 2) (Fin 2) ℝ) (b : Fin 2 → ℝ),
      Aᵀ = A ∧
      (∀ x : Fin 2 → ℝ, x ≠ 0 → 0 < x ⬝ᵥ (A *ᵥ x)) ∧
      A * Ainv = 1 ∧ (A + P) * APinv = 1 ∧ b ≠ 0 ∧
      schurEffectiveInfo 2 Ainv b = 1 ∧
      schurEffectiveInfo 2 APinv b = 3 / 2 ∧
      1 < fisherSeWidening 2 (schurEffectiveInfo 2 APinv b) ∧
      fisherSeWidening 2 (schurEffectiveInfo 2 APinv b) <
        fisherSeWidening 2 (schurEffectiveInfo 2 Ainv b)) ∧
    ((∀ E_fix E_marg w : ℝ,
        0 < E_fix → 0 < E_marg → 1 < w → (E_marg / E_fix) ^ 4 = 1 / w →
        E_marg < E_fix) ∧
      (∀ E_fix E_prior E_flat w_prior w_flat : ℝ,
        0 < E_fix → 0 < E_prior → 0 < E_flat → 1 < w_prior → w_prior < w_flat →
        (E_prior / E_fix) ^ 4 = 1 / w_prior → (E_flat / E_fix) ^ 4 = 1 / w_flat →
        E_flat < E_prior ∧ E_prior < E_fix) ∧
      ((100 / 118 : ℝ) ^ 4 < (100 / 188 : ℝ) ∧ (100 / 188 : ℝ) < (100 / 117 : ℝ) ^ 4) ∧
      ((100 / 219 : ℝ) ^ 4 < (100 / 2289 : ℝ) ∧ (100 / 2289 : ℝ) < (100 / 218 : ℝ) ^ 4) ∧
      (∀ E_fix E_marg : ℝ,
        0 < E_fix → 0 < E_marg → (E_marg / E_fix) ^ 4 = 100 / 188 →
        (100 / 118 : ℝ) * E_fix < E_marg ∧ E_marg < (100 / 117 : ℝ) * E_fix)) := by
  refine ⟨?_, ?_, ?_, ?_, quartic_dispersion_scaling_and_brackets⟩
  · intro n I_cc Ainv hIcc
    exact schur_uncorrelated_control I_cc Ainv hIcc
  · intro n I_cc A Ainv b hPos hInv hb hEffPos
    exact schur_marginalization_strict_widening I_cc A Ainv b hPos hInv hb hEffPos
  · intro n I_cc A P Ainv APinv b hAsym hApos hPpos hAinv hAPinv
    exact schur_prior_monotonicity I_cc A P Ainv APinv b hAsym hApos hPpos hAinv hAPinv
  · exact ⟨1, 1, 1, (1 / 2 : ℝ) • 1, fun i => if i = 0 then 1 else 0,
      fisher_prior_nonvacuous_witness⟩

end BPOSDBlossomD4QLDPCAndBayesianGWOSCDispersion
end Vibe

end
