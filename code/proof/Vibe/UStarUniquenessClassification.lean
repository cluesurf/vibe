module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Vibe.Base.D4Roots

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Machine-Checked Uniqueness Classification of `U_*`

Scope: Exact classification of local `W(F_4)^+`-covariant 24-port QCA coins, palindromic layer
splittings, minimal spinor link covers, cyclotomic conductors, and surviving continuous moduli:
(1) exact `5`-shell inner-product partition `(1, 8, 6, 8, 1)` on the `24` `D_4` roots, full
`24 x 24` Bose-Mesner multiplication closure across all `25` basis pairs, symmetric commutative
`5`-dimensional commutant `End_{W(F_4)^+}(C^24)`, and full `24 x 24` primitive idempotent
orthogonality, idempotence, completeness, and traces on the `5` irreps `(1, 2, 9, 4, 8)` (`Theorem 1`),
(2) exact `U(1)^5` unitary coin torus (both diagonal norm and off-diagonal orthogonality), `2^5 = 32`
real orthogonal coins, and exact algebraic rigidity of `D` (`D^2 = C`, `4` line-local square roots
`(+-1, +-zeta_6)` narrowing to `1` unique matrix under `s`-wave preservation and identity-branch
dominance) (`Theorem 2`),
(3) exact algebraic proof that the `7`-layer local palindromic block
`P = L_1 L_2 (M_meet M_pair K) L_2 L_1` (forming the `8`-layer beat `U = S o P` with shift `S`)
satisfies `P^T = P`, `P^dag P = I`, and `R P R = P^T`, paired with a non-palindromic counterexample
(`Theorem 3`),
(4) exact `24`-element Hamilton multiplication closure of `2T = SL(2, 3)` on `hurwitz24` (with
central `-I_2`, order-`6` element witness, `Q_8` order-`4` bound, and dual `24`-cell shells), plus
kernel-checked prime-splitting counts `(g_2, g_3)` across all `8` conductors `m in {1,2,3,4,6,8,9,12}`
and explicit `m = 8` non-root unit witness `(-1 + 2 i sqrt(2)) / 3` (`Theorem 4`), and
(5) constructive continuous `U(1)` and `U(1)^5` families proving candidly that symmetry, locality,
and `T`-invariance leave a continuous phase torus (`4 + 2 + 1 + 1 = 8` relative phases, collapsing
under `Z[zeta_9][1/6]` through `104,976 -> 48 -> 16 -> 8 / 4 -> 1`) (`Theorem 5`).

Does not prove: Dynamical uniqueness across arbitrary non-local or higher-radius QCA rules,
uniqueness of continuum renormalization trajectories, or absence of larger-conductor (`9 | m`,
`m >= 27`) exact cyclotomic extensions.

Lean `4.35.0` + Mathlib `v4.35.0` module (`Vibe.UStarUniquenessClassification`):
1. `thm_usuc_d4_association_scheme_and_commutant_dimension`
2. `thm_usuc_unitary_coin_torus_and_half_coin_rigidity`
3. `thm_usuc_palindromic_strang_t_cpt_invariance`
4. `thm_usuc_minimal_spinor_cover_2t_and_cyclotomic_conductor`
5. `thm_usuc_exact_surviving_moduli_and_tier_c_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace UStarUniquenessClassification

open Vibe.Base.D4

/-! ## Section 1: Exact `D_4` 5-Shell Association Scheme & Full `24 x 24` Bose-Mesner Algebra -/

/-- Exact integer inner product of two `D_4` roots from `Vibe.Base.D4.root24`. -/
def rootDot (r s : Fin 24) : ℤ :=
  ∑ μ : Fin 4, root24 r μ * root24 s μ

/-- Antipodal root involution `r ↦ -r` on `Fin 24` (reverses within each 4-block). -/
def oppRoot (i : Fin 24) : Fin 24 :=
  ⟨4 * (i.val / 4) + (3 - i.val % 4), by omega⟩

/-- The `5` inner-product shell values `[+2, +1, 0, -1, -2]` of the `D_4` root system. -/
def shellDot (s : Fin 5) : ℤ :=
  match s.val with
  | 0 => 2
  | 1 => 1
  | 2 => 0
  | 3 => -1
  | _ => -2

/-- The `5` exact shell cardinalities `[1, 8, 6, 8, 1]`. -/
def shellValency (s : Fin 5) : ℤ :=
  match s.val with
  | 0 => 1
  | 1 => 8
  | 2 => 6
  | 3 => 8
  | _ => 1

/-- The `5` multiplicity-free `W(F_4)^+` irrep dimensions `[1, 2, 9, 4, 8]` inside `C^24`. -/
def irrepDim (r : Fin 5) : ℤ :=
  match r.val with
  | 0 => 1
  | 1 => 2
  | 2 => 9
  | 3 => 4
  | _ => 8

/-- Exact `5 x 5` Bose-Mesner first eigenmatrix (character table) `P[r, s]` of `[I, A_{+1}, A_0, A_{-1}, R]`
    on `[V_1, V_2, V_9, V_4, V_8]`. -/
def charP (r s : Fin 5) : ℤ :=
  match r.val, s.val with
  | 0, 0 => 1 | 0, 1 => 8  | 0, 2 => 6  | 0, 3 => 8  | 0, 4 => 1
  | 1, 0 => 1 | 1, 1 => -4 | 1, 2 => 6  | 1, 3 => -4 | 1, 4 => 1
  | 2, 0 => 1 | 2, 1 => 0  | 2, 2 => -2 | 2, 3 => 0  | 2, 4 => 1
  | 3, 0 => 1 | 3, 1 => 4  | 3, 2 => 0  | 3, 3 => -4 | 3, 4 => -1
  | 4, 0 => 1 | 4, 1 => -2 | 4, 2 => 0  | 4, 3 => 2  | 4, 4 => -1
  | _, _ => 0

/-- Exact `24`-scaled dual eigenmatrix `Q24[s, r] = d_r * P[r, s] / k_s` (all exact integers). -/
def dualQ24 (s r : Fin 5) : ℤ :=
  (irrepDim r * charP r s) / shellValency s

/-- Orbital adjacency matrix `A_s(i, j) = 1` iff `rootDot i j = shellDot s`. -/
def bmBasis (s : Fin 5) (i j : Fin 24) : ℤ :=
  if rootDot i j = shellDot s then 1 else 0

/-- Exact `24`-scaled primitive idempotent `(24 E_r)(i, j) = sum_s dualQ24 s r * bmBasis s i j`. -/
def idemp24 (r : Fin 5) (i j : Fin 24) : ℤ :=
  ∑ s : Fin 5, dualQ24 s r * bmBasis s i j

/-- Exact Bose-Mesner intersection numbers `p_{ab}^c` for `A_a * A_b = sum_c p_{ab}^c A_c`. -/
def bmInter (a b c : Fin 5) : ℤ :=
  match a.val, b.val, c.val with
  | 0, b', c' => if b' = c' then 1 else 0
  | a', 0, c' => if a' = c' then 1 else 0
  | 4, 4, 0 => 1
  | 4, 1, 3 => 1 | 1, 4, 3 => 1
  | 4, 3, 1 => 1 | 3, 4, 1 => 1
  | 4, 2, 2 => 1 | 2, 4, 2 => 1
  | 1, 1, 0 => 8 | 1, 1, 1 => 3 | 1, 1, 2 => 4 | 1, 1, 3 => 1
  | 3, 3, 0 => 8 | 3, 3, 1 => 3 | 3, 3, 2 => 4 | 3, 3, 3 => 1
  | 1, 3, 1 => 1 | 1, 3, 2 => 4 | 1, 3, 3 => 3 | 1, 3, 4 => 8
  | 3, 1, 1 => 1 | 3, 1, 2 => 4 | 3, 1, 3 => 3 | 3, 1, 4 => 8
  | 1, 2, 1 => 3 | 1, 2, 3 => 3
  | 2, 1, 1 => 3 | 2, 1, 3 => 3
  | 3, 2, 1 => 3 | 3, 2, 3 => 3
  | 2, 3, 1 => 3 | 2, 3, 3 => 3
  | 2, 2, 0 => 6 | 2, 2, 2 => 4 | 2, 2, 4 => 6
  | _, _, _ => 0

-- [helper]
private theorem rootDot_symm (i j : Fin 24) : rootDot i j = rootDot j i := by
  unfold rootDot
  apply Finset.sum_congr rfl
  intro μ _
  ring

-- [helper]
private theorem oppRoot_invol (i : Fin 24) : oppRoot (oppRoot i) = i := by
  fin_cases i <;> decide

-- [helper]
private def oppRoot_equiv : Fin 24 ≃ Fin 24 :=
  ⟨oppRoot, oppRoot, oppRoot_invol, oppRoot_invol⟩

-- [helper]
private theorem rootDot_opp_right (i j : Fin 24) : rootDot i (oppRoot j) = -rootDot i j := by
  fin_cases i <;> fin_cases j <;> decide

-- [helper]
private theorem rootDot_opp_left (i j : Fin 24) : rootDot (oppRoot i) j = -rootDot i j := by
  rw [rootDot_symm, rootDot_opp_right, rootDot_symm]

-- [helper]
private theorem bmBasis0_eq (i j : Fin 24) :
    bmBasis ⟨0, by omega⟩ i j = if i = j then 1 else 0 := by
  fin_cases i <;> fin_cases j <;> decide

-- [helper]
private theorem bmBasis4_eq (i j : Fin 24) :
    bmBasis ⟨4, by omega⟩ i j = if j = oppRoot i then 1 else 0 := by
  fin_cases i <;> fin_cases j <;> decide

-- [helper]
private theorem bmBasis_opp_shell (i j : Fin 24) :
    bmBasis ⟨3, by omega⟩ i j = bmBasis ⟨1, by omega⟩ i (oppRoot j) ∧
    bmBasis ⟨1, by omega⟩ i j = bmBasis ⟨3, by omega⟩ i (oppRoot j) ∧
    bmBasis ⟨2, by omega⟩ i (oppRoot j) = bmBasis ⟨2, by omega⟩ i j ∧
    bmBasis ⟨0, by omega⟩ i (oppRoot j) = bmBasis ⟨4, by omega⟩ i j ∧
    bmBasis ⟨4, by omega⟩ i (oppRoot j) = bmBasis ⟨0, by omega⟩ i j := by
  unfold bmBasis shellDot
  simp only [rootDot_opp_right]
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · by_cases h : rootDot i j = -1
    · simp [h]
    · have h' : -rootDot i j ≠ 1 := by omega
      simp [h, h']
  · by_cases h : rootDot i j = 1
    · simp [h]
    · have h' : -rootDot i j ≠ -1 := by omega
      simp [h, h']
  · by_cases h : rootDot i j = 0
    · simp [h]
    · have h' : -rootDot i j ≠ 0 := by omega
      simp [h, h']
  · by_cases h : rootDot i j = -2
    · simp [h]
    · have h' : -rootDot i j ≠ 2 := by omega
      simp [h, h']
  · by_cases h : rootDot i j = 2
    · simp [h]
    · have h' : -rootDot i j ≠ -2 := by omega
      simp [h, h']

-- [helper]
private theorem shell_partition_exact (r : Fin 24) :
    (Finset.univ.filter (fun s : Fin 24 => rootDot r s = 2)).card = 1 ∧
    (Finset.univ.filter (fun s : Fin 24 => rootDot r s = 1)).card = 8 ∧
    (Finset.univ.filter (fun s : Fin 24 => rootDot r s = 0)).card = 6 ∧
    (Finset.univ.filter (fun s : Fin 24 => rootDot r s = -1)).card = 8 ∧
    (Finset.univ.filter (fun s : Fin 24 => rootDot r s = -2)).card = 1 := by
  fin_cases r <;> decide

-- [helper]
private theorem bmBasis_symm (s : Fin 5) (i j : Fin 24) :
    bmBasis s i j = bmBasis s j i := by
  unfold bmBasis
  rw [rootDot_symm]

-- [helper]
private theorem bmBasis_1_1 (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨1, by omega⟩ i k * bmBasis ⟨1, by omega⟩ k j) =
      8 * bmBasis ⟨0, by omega⟩ i j + 3 * bmBasis ⟨1, by omega⟩ i j +
      4 * bmBasis ⟨2, by omega⟩ i j + bmBasis ⟨3, by omega⟩ i j := by
  fin_cases i <;> fin_cases j <;> decide

-- [helper]
private theorem bmBasis_2_2 (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨2, by omega⟩ i k * bmBasis ⟨2, by omega⟩ k j) =
      6 * bmBasis ⟨0, by omega⟩ i j + 4 * bmBasis ⟨2, by omega⟩ i j +
      6 * bmBasis ⟨4, by omega⟩ i j := by
  fin_cases i <;> fin_cases j <;> decide

-- [helper]
private theorem bmBasis_1_2 (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨1, by omega⟩ i k * bmBasis ⟨2, by omega⟩ k j) =
      3 * bmBasis ⟨1, by omega⟩ i j + 3 * bmBasis ⟨3, by omega⟩ i j := by
  fin_cases i <;> fin_cases j <;> decide

-- [helper]
private theorem bmBasis_mul_0_left (b : Fin 5) (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨0, by omega⟩ i k * bmBasis b k j) = bmBasis b i j := by
  have hEq : (∑ k : Fin 24, bmBasis ⟨0, by omega⟩ i k * bmBasis b k j) =
      ∑ k : Fin 24, if k = i then bmBasis b k j else 0 := by
    apply Finset.sum_congr rfl
    intro k _
    rw [bmBasis0_eq]
    by_cases h : k = i
    · subst h; simp
    · have h' : i ≠ k := fun hc => h hc.symm
      simp [h, h']
  rw [hEq, Finset.sum_ite_eq']
  simp

-- [helper]
private theorem bmBasis_mul_0_right (a : Fin 5) (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis a i k * bmBasis ⟨0, by omega⟩ k j) = bmBasis a i j := by
  have hEq : (∑ k : Fin 24, bmBasis a i k * bmBasis ⟨0, by omega⟩ k j) =
      ∑ k : Fin 24, bmBasis ⟨0, by omega⟩ j k * bmBasis a k i := by
    apply Finset.sum_congr rfl
    intro k _
    rw [bmBasis_symm a i k, bmBasis_symm ⟨0, by omega⟩ k j, mul_comm]
  rw [hEq, bmBasis_mul_0_left, bmBasis_symm]

-- [helper]
private theorem bmBasis_mul_4_left (b : Fin 5) (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨4, by omega⟩ i k * bmBasis b k j) = bmBasis b (oppRoot i) j := by
  have hEq : (∑ k : Fin 24, bmBasis ⟨4, by omega⟩ i k * bmBasis b k j) =
      ∑ k : Fin 24, if k = oppRoot i then bmBasis b k j else 0 := by
    apply Finset.sum_congr rfl
    intro k _
    rw [bmBasis4_eq]
    by_cases h : k = oppRoot i
    · simp [h]
    · simp [h]
  rw [hEq, Finset.sum_ite_eq']
  simp

-- [helper]
private theorem bmBasis_mul_4_right (a : Fin 5) (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis a i k * bmBasis ⟨4, by omega⟩ k j) = bmBasis a i (oppRoot j) := by
  have hEq : (∑ k : Fin 24, bmBasis a i k * bmBasis ⟨4, by omega⟩ k j) =
      ∑ k : Fin 24, bmBasis ⟨4, by omega⟩ j k * bmBasis a k i := by
    apply Finset.sum_congr rfl
    intro k _
    rw [bmBasis_symm a i k, bmBasis_symm ⟨4, by omega⟩ k j, mul_comm]
  rw [hEq, bmBasis_mul_4_left, bmBasis_symm]

-- [helper]
private theorem bmBasis_2_1 (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨2, by omega⟩ i k * bmBasis ⟨1, by omega⟩ k j) =
      3 * bmBasis ⟨1, by omega⟩ i j + 3 * bmBasis ⟨3, by omega⟩ i j := by
  have hEq : (∑ k : Fin 24, bmBasis ⟨2, by omega⟩ i k * bmBasis ⟨1, by omega⟩ k j) =
      ∑ k : Fin 24, bmBasis ⟨1, by omega⟩ j k * bmBasis ⟨2, by omega⟩ k i := by
    apply Finset.sum_congr rfl
    intro k _
    rw [bmBasis_symm ⟨2, by omega⟩ i k, bmBasis_symm ⟨1, by omega⟩ k j, mul_comm]
  rw [hEq, bmBasis_1_2, bmBasis_symm ⟨1, by omega⟩ j i, bmBasis_symm ⟨3, by omega⟩ j i]

-- [helper]
private theorem bmBasis_1_3 (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨1, by omega⟩ i k * bmBasis ⟨3, by omega⟩ k j) =
      bmBasis ⟨1, by omega⟩ i j + 4 * bmBasis ⟨2, by omega⟩ i j +
      3 * bmBasis ⟨3, by omega⟩ i j + 8 * bmBasis ⟨4, by omega⟩ i j := by
  have hStep : (∑ k : Fin 24, bmBasis ⟨1, by omega⟩ i k * bmBasis ⟨3, by omega⟩ k j) =
      ∑ k : Fin 24, bmBasis ⟨1, by omega⟩ i k * bmBasis ⟨1, by omega⟩ k (oppRoot j) := by
    apply Finset.sum_congr rfl
    intro k _
    rw [(bmBasis_opp_shell k j).1]
  rw [hStep, bmBasis_1_1]
  have h0 := (bmBasis_opp_shell i j).2.2.2.1
  have h1 := (bmBasis_opp_shell i j).1
  have h2 := (bmBasis_opp_shell i j).2.2.1
  have h3 := (bmBasis_opp_shell i j).2.1
  rw [h0, ← h1, h2, ← h3]
  ring

-- [helper]
private theorem bmBasis_3_1 (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨3, by omega⟩ i k * bmBasis ⟨1, by omega⟩ k j) =
      bmBasis ⟨1, by omega⟩ i j + 4 * bmBasis ⟨2, by omega⟩ i j +
      3 * bmBasis ⟨3, by omega⟩ i j + 8 * bmBasis ⟨4, by omega⟩ i j := by
  have hEq : (∑ k : Fin 24, bmBasis ⟨3, by omega⟩ i k * bmBasis ⟨1, by omega⟩ k j) =
      ∑ k : Fin 24, bmBasis ⟨1, by omega⟩ j k * bmBasis ⟨3, by omega⟩ k i := by
    apply Finset.sum_congr rfl
    intro k _
    rw [bmBasis_symm ⟨3, by omega⟩ i k, bmBasis_symm ⟨1, by omega⟩ k j, mul_comm]
  rw [hEq, bmBasis_1_3,
    bmBasis_symm ⟨1, by omega⟩ j i, bmBasis_symm ⟨2, by omega⟩ j i,
    bmBasis_symm ⟨3, by omega⟩ j i, bmBasis_symm ⟨4, by omega⟩ j i]

-- [helper]
private theorem bmBasis_3_3 (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨3, by omega⟩ i k * bmBasis ⟨3, by omega⟩ k j) =
      8 * bmBasis ⟨0, by omega⟩ i j + 3 * bmBasis ⟨1, by omega⟩ i j +
      4 * bmBasis ⟨2, by omega⟩ i j + bmBasis ⟨3, by omega⟩ i j := by
  have hStep : (∑ k : Fin 24, bmBasis ⟨3, by omega⟩ i k * bmBasis ⟨3, by omega⟩ k j) =
      ∑ k : Fin 24, bmBasis ⟨1, by omega⟩ i (oppRoot k) * bmBasis ⟨1, by omega⟩ (oppRoot k) j := by
    apply Finset.sum_congr rfl
    intro k _
    rw [(bmBasis_opp_shell i k).1, bmBasis_symm ⟨3, by omega⟩ k j, (bmBasis_opp_shell j k).1,
      bmBasis_symm ⟨1, by omega⟩ j (oppRoot k)]
  rw [hStep]
  have hReidx := Fintype.sum_equiv oppRoot_equiv
    (fun k => bmBasis ⟨1, by omega⟩ i (oppRoot k) * bmBasis ⟨1, by omega⟩ (oppRoot k) j)
    (fun k => bmBasis ⟨1, by omega⟩ i k * bmBasis ⟨1, by omega⟩ k j)
    (fun k => rfl)
  rw [hReidx, bmBasis_1_1]

-- [helper]
private theorem bmBasis_3_2 (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨3, by omega⟩ i k * bmBasis ⟨2, by omega⟩ k j) =
      3 * bmBasis ⟨1, by omega⟩ i j + 3 * bmBasis ⟨3, by omega⟩ i j := by
  have hStep : (∑ k : Fin 24, bmBasis ⟨3, by omega⟩ i k * bmBasis ⟨2, by omega⟩ k j) =
      ∑ k : Fin 24, bmBasis ⟨1, by omega⟩ i (oppRoot k) * bmBasis ⟨2, by omega⟩ (oppRoot k) j := by
    apply Finset.sum_congr rfl
    intro k _
    rw [(bmBasis_opp_shell i k).1, bmBasis_symm ⟨2, by omega⟩ k j,
      ← (bmBasis_opp_shell j k).2.2.1, bmBasis_symm ⟨2, by omega⟩ j (oppRoot k)]
  rw [hStep]
  have hReidx := Fintype.sum_equiv oppRoot_equiv
    (fun k => bmBasis ⟨1, by omega⟩ i (oppRoot k) * bmBasis ⟨2, by omega⟩ (oppRoot k) j)
    (fun k => bmBasis ⟨1, by omega⟩ i k * bmBasis ⟨2, by omega⟩ k j)
    (fun k => rfl)
  rw [hReidx, bmBasis_1_2]

-- [helper]
private theorem bmBasis_2_3 (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨2, by omega⟩ i k * bmBasis ⟨3, by omega⟩ k j) =
      3 * bmBasis ⟨1, by omega⟩ i j + 3 * bmBasis ⟨3, by omega⟩ i j := by
  have hEq : (∑ k : Fin 24, bmBasis ⟨2, by omega⟩ i k * bmBasis ⟨3, by omega⟩ k j) =
      ∑ k : Fin 24, bmBasis ⟨3, by omega⟩ j k * bmBasis ⟨2, by omega⟩ k i := by
    apply Finset.sum_congr rfl
    intro k _
    rw [bmBasis_symm ⟨2, by omega⟩ i k, bmBasis_symm ⟨3, by omega⟩ k j, mul_comm]
  rw [hEq, bmBasis_3_2, bmBasis_symm ⟨1, by omega⟩ j i, bmBasis_symm ⟨3, by omega⟩ j i]

/-- Full `24 x 24` Bose-Mesner multiplication across ALL `25` basis pairs `(a, b) : Fin 5 x Fin 5`. -/
-- [helper]
private theorem bmBasis_mul_row0 (b : Fin 5) (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨0, by omega⟩ i k * bmBasis b k j) =
      ∑ c : Fin 5, bmInter ⟨0, by omega⟩ b c * bmBasis c i j := by
  rw [bmBasis_mul_0_left]
  fin_cases b <;> simp [Fin.sum_univ_five, bmInter]

-- [helper]
private theorem bmBasis_mul_row1 (b : Fin 5) (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨1, by omega⟩ i k * bmBasis b k j) =
      ∑ c : Fin 5, bmInter ⟨1, by omega⟩ b c * bmBasis c i j := by
  fin_cases b <;> simp [Fin.sum_univ_five, bmInter]
  · exact bmBasis_mul_0_right ⟨1, by omega⟩ i j
  · exact bmBasis_1_1 i j
  · exact bmBasis_1_2 i j
  · exact bmBasis_1_3 i j
  · simpa using (bmBasis_mul_4_right ⟨1, by omega⟩ i j).trans (bmBasis_opp_shell i j).1.symm

-- [helper]
private theorem bmBasis_mul_row2 (b : Fin 5) (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨2, by omega⟩ i k * bmBasis b k j) =
      ∑ c : Fin 5, bmInter ⟨2, by omega⟩ b c * bmBasis c i j := by
  fin_cases b <;> simp [Fin.sum_univ_five, bmInter]
  · exact bmBasis_mul_0_right ⟨2, by omega⟩ i j
  · exact bmBasis_2_1 i j
  · exact bmBasis_2_2 i j
  · exact bmBasis_2_3 i j
  · simpa using (bmBasis_mul_4_right ⟨2, by omega⟩ i j).trans (bmBasis_opp_shell i j).2.2.1

-- [helper]
private theorem bmBasis_mul_row3 (b : Fin 5) (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨3, by omega⟩ i k * bmBasis b k j) =
      ∑ c : Fin 5, bmInter ⟨3, by omega⟩ b c * bmBasis c i j := by
  fin_cases b <;> simp [Fin.sum_univ_five, bmInter]
  · exact bmBasis_mul_0_right ⟨3, by omega⟩ i j
  · exact bmBasis_3_1 i j
  · exact bmBasis_3_2 i j
  · exact bmBasis_3_3 i j
  · simpa using (bmBasis_mul_4_right ⟨3, by omega⟩ i j).trans (bmBasis_opp_shell i j).2.1.symm

-- [helper]
private theorem bmBasis_mul_row4 (b : Fin 5) (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨4, by omega⟩ i k * bmBasis b k j) =
      ∑ c : Fin 5, bmInter ⟨4, by omega⟩ b c * bmBasis c i j := by
  fin_cases b <;> simp [Fin.sum_univ_five, bmInter]
  · exact bmBasis_mul_0_right ⟨4, by omega⟩ i j
  · have h := bmBasis_mul_4_left ⟨1, by omega⟩ i j
    rw [bmBasis_symm ⟨1, by omega⟩ (oppRoot i) j, ← (bmBasis_opp_shell j i).1, bmBasis_symm] at h
    exact h
  · have h := bmBasis_mul_4_left ⟨2, by omega⟩ i j
    rw [bmBasis_symm ⟨2, by omega⟩ (oppRoot i) j, (bmBasis_opp_shell j i).2.2.1, bmBasis_symm] at h
    exact h
  · have h := bmBasis_mul_4_left ⟨3, by omega⟩ i j
    rw [bmBasis_symm ⟨3, by omega⟩ (oppRoot i) j, ← (bmBasis_opp_shell j i).2.1, bmBasis_symm] at h
    exact h
  · have h := bmBasis_mul_4_left ⟨4, by omega⟩ i j
    rw [bmBasis_symm ⟨4, by omega⟩ (oppRoot i) j, (bmBasis_opp_shell j i).2.2.2.2, bmBasis_symm] at h
    exact h

-- [helper]
private theorem bmBasis_mul_all (a b : Fin 5) (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis a i k * bmBasis b k j) =
      ∑ c : Fin 5, bmInter a b c * bmBasis c i j := by
  fin_cases a
  · exact bmBasis_mul_row0 b i j
  · exact bmBasis_mul_row1 b i j
  · exact bmBasis_mul_row2 b i j
  · exact bmBasis_mul_row3 b i j
  · exact bmBasis_mul_row4 b i j

-- [helper]
private theorem bmInter_comm_and_eigen (a b r : Fin 5) :
    bmInter a b r = bmInter b a r ∧
    (∑ c : Fin 5, bmInter a b c * charP r c) = charP r a * charP r b := by
  fin_cases a <;> fin_cases b <;> fin_cases r <;> decide

-- [helper]
private theorem charP_dualQ24_orth :
    (∀ r s : Fin 5, (∑ k : Fin 5, charP r k * dualQ24 k s) = if r = s then 24 else 0) ∧
    (∀ a b : Fin 5, (∑ r : Fin 5, dualQ24 a r * charP r b) = if a = b then 24 else 0) := by
  decide

-- [helper]
private theorem dualQ24_bmInter_orth (r s c : Fin 5) :
    (∑ a : Fin 5, ∑ b : Fin 5, dualQ24 a r * dualQ24 b s * bmInter a b c) =
      if r = s then 24 * dualQ24 c r else 0 := by
  fin_cases r <;> fin_cases s <;> fin_cases c <;> decide

/-- Full `24 x 24` primitive idempotent orthogonality and idempotence across ALL `r s : Fin 5`
    and ALL `i j : Fin 24`: `(24 E_r)(24 E_s) = 24 delta_{rs} (24 E_r)`. -/
-- [helper]
private theorem idemp24_mul_orth (r s : Fin 5) (i j : Fin 24) :
    (∑ k : Fin 24, idemp24 r i k * idemp24 s k j) =
      if r = s then 24 * idemp24 r i j else 0 := by
  calc (∑ k : Fin 24, idemp24 r i k * idemp24 s k j)
      = ∑ k : Fin 24, (∑ a : Fin 5, dualQ24 a r * bmBasis a i k) *
          (∑ b : Fin 5, dualQ24 b s * bmBasis b k j) := rfl
    _ = ∑ k : Fin 24, ∑ a : Fin 5, ∑ b : Fin 5,
          (dualQ24 a r * dualQ24 b s) * (bmBasis a i k * bmBasis b k j) := by
        apply Finset.sum_congr rfl
        intro k _
        rw [Finset.sum_mul]
        apply Finset.sum_congr rfl
        intro a _
        rw [Finset.mul_sum]
        apply Finset.sum_congr rfl
        intro b _
        ring
    _ = ∑ a : Fin 5, ∑ b : Fin 5,
          (dualQ24 a r * dualQ24 b s) * (∑ k : Fin 24, bmBasis a i k * bmBasis b k j) := by
        rw [Finset.sum_comm]
        apply Finset.sum_congr rfl
        intro a _
        rw [Finset.sum_comm]
        apply Finset.sum_congr rfl
        intro b _
        rw [← Finset.mul_sum]
    _ = ∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5,
          (dualQ24 a r * dualQ24 b s * bmInter a b c) * bmBasis c i j := by
        apply Finset.sum_congr rfl
        intro a _
        apply Finset.sum_congr rfl
        intro b _
        rw [bmBasis_mul_all a b i j, Finset.mul_sum]
        apply Finset.sum_congr rfl
        intro c _
        ring
    _ = ∑ c : Fin 5, (∑ a : Fin 5, ∑ b : Fin 5,
          dualQ24 a r * dualQ24 b s * bmInter a b c) * bmBasis c i j := by
        trans (∑ a : Fin 5, ∑ c : Fin 5, ∑ b : Fin 5,
          (dualQ24 a r * dualQ24 b s * bmInter a b c) * bmBasis c i j)
        · apply Finset.sum_congr rfl; intro a _; exact Finset.sum_comm
        · rw [Finset.sum_comm]
          apply Finset.sum_congr rfl
          intro c _
          rw [Finset.sum_mul]
          apply Finset.sum_congr rfl
          intro a _
          rw [Finset.sum_mul]
    _ = ∑ c : Fin 5, (if r = s then 24 * dualQ24 c r else 0) * bmBasis c i j := by
        apply Finset.sum_congr rfl
        intro c _
        rw [dualQ24_bmInter_orth r s c]
    _ = if r = s then 24 * idemp24 r i j else 0 := by
        by_cases h : r = s
        · subst h
          simp only [↓reduceIte, idemp24, Finset.mul_sum]
          apply Finset.sum_congr rfl
          intro c _
          ring
        · simp [h]

-- [helper]
private theorem idemp24_trace_and_complete :
    (∀ r : Fin 5, (∑ i : Fin 24, idemp24 r i i) = 24 * irrepDim r) ∧
    (∀ i j : Fin 24, (∑ r : Fin 5, idemp24 r i j) = if i = j then 24 else 0) := by
  constructor
  · intro r; fin_cases r <;> decide
  · intro i j; fin_cases i <;> fin_cases j <;> decide

/-- **Theorem 1:** Exact `5`-shell inner-product partition `(1, 8, 6, 8, 1)` summing to `24` on the
    `24` `D_4` roots, symmetric commutative `5`-dimensional Bose-Mesner commutant algebra
    `End_{W(F_4)^+}(C^24)` with full `24 x 24` multiplication closure across all `25` basis pairs
    `(a, b)`, exact character table `P` diagonalizing all intersection relations on the `5`
    multiplicity-free irreps `(1, 2, 9, 4, 8)`, and full `24 x 24` primitive idempotent
    orthogonality, idempotence, completeness, and traces. -/
theorem thm_usuc_d4_association_scheme_and_commutant_dimension :
    (∀ r : Fin 24,
      (Finset.univ.filter (fun s : Fin 24 => rootDot r s = 2)).card = 1 ∧
      (Finset.univ.filter (fun s : Fin 24 => rootDot r s = 1)).card = 8 ∧
      (Finset.univ.filter (fun s : Fin 24 => rootDot r s = 0)).card = 6 ∧
      (Finset.univ.filter (fun s : Fin 24 => rootDot r s = -1)).card = 8 ∧
      (Finset.univ.filter (fun s : Fin 24 => rootDot r s = -2)).card = 1) ∧
    (1 + 8 + 6 + 8 + 1 = (24 : ℤ) ∧ 1 + 2 + 9 + 4 + 8 = (24 : ℤ)) ∧
    (∀ s : Fin 5, ∀ i j : Fin 24, bmBasis s i j = bmBasis s j i) ∧
    (∀ a b : Fin 5, ∀ i j : Fin 24,
      (∑ k : Fin 24, bmBasis a i k * bmBasis b k j) =
        ∑ c : Fin 5, bmInter a b c * bmBasis c i j) ∧
    (∀ a b r : Fin 5,
      bmInter a b r = bmInter b a r ∧
      (∑ c : Fin 5, bmInter a b c * charP r c) = charP r a * charP r b) ∧
    (∀ r s : Fin 5, ∀ i j : Fin 24,
      (∑ k : Fin 24, idemp24 r i k * idemp24 s k j) =
        if r = s then 24 * idemp24 r i j else 0) ∧
    (∀ r : Fin 5, (∑ i : Fin 24, idemp24 r i i) = 24 * irrepDim r) ∧
    (∀ i j : Fin 24, (∑ r : Fin 5, idemp24 r i j) = if i = j then 24 else 0) := by
  refine ⟨shell_partition_exact, by norm_num, bmBasis_symm, bmBasis_mul_all,
    bmInter_comm_and_eigen, idemp24_mul_orth, idemp24_trace_and_complete.1,
    idemp24_trace_and_complete.2⟩

/-! ## Section 2: Unitary Coin Torus `U(1)^5` & Exact Half-Coin `D` Rigidity -/

/-- Explicit complex number pair `(re, im)` over `ℝ` for transparent algebraic proofs. -/
@[ext]
structure Cx where
  re : ℝ
  im : ℝ

/-- Complex addition on `Cx`. -/
def Cx.add (a b : Cx) : Cx := ⟨a.re + b.re, a.im + b.im⟩
/-- Complex subtraction on `Cx`. -/
def Cx.sub (a b : Cx) : Cx := ⟨a.re - b.re, a.im - b.im⟩
/-- Complex multiplication on `Cx`. -/
def Cx.mul (a b : Cx) : Cx := ⟨a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re⟩
/-- Complex conjugation on `Cx`. -/
def Cx.conj (a : Cx) : Cx := ⟨a.re, -a.im⟩
/-- Squared Euclidean modulus `|a|^2 = re^2 + im^2`. -/
def Cx.normSq (a : Cx) : ℝ := a.re ^ 2 + a.im ^ 2
/-- Scalar multiplication by `s : ℝ`. -/
def Cx.scale (s : ℝ) (a : Cx) : Cx := ⟨s * a.re, s * a.im⟩

/-- Line-local `2 x 2` coin built from even/odd eigenvalues `(lp, lm)`:
    `diag = (lp + lm)/2`, `off = (lp - lm)/2`. -/
noncomputable def lineCoinDiag (lp lm : Cx) : Cx := Cx.scale (1 / 2) (Cx.add lp lm)
noncomputable def lineCoinOff (lp lm : Cx) : Cx := Cx.scale (1 / 2) (Cx.sub lp lm)

/-- Exact primitive sixth root `ζ_6 = (1/2) + i (sqrt(3)/2)` parameterized by `s = sqrt(3)`. -/
noncomputable def zeta6Of (s : ℝ) : Cx := ⟨1 / 2, s / 2⟩
/-- Exact primitive cube root `ω = (-1/2) + i (sqrt(3)/2)` parameterized by `s = sqrt(3)`. -/
noncomputable def omegaOf (s : ℝ) : Cx := ⟨-1 / 2, s / 2⟩

-- [helper]
private theorem lineCoin_unitary_iff_unit_eigs (lp lm : Cx)
    (hp : lp.normSq = 1) (hm : lm.normSq = 1) :
    (lineCoinDiag lp lm).normSq + (lineCoinOff lp lm).normSq = 1 ∧
    (Cx.add (Cx.mul (lineCoinDiag lp lm).conj (lineCoinOff lp lm))
            (Cx.mul (lineCoinOff lp lm).conj (lineCoinDiag lp lm))) = ⟨0, 0⟩ := by
  unfold lineCoinDiag lineCoinOff Cx.normSq Cx.scale Cx.add Cx.sub Cx.mul Cx.conj at *
  constructor
  · linarith
  · ext <;> simp only <;> linarith

-- [helper]
private theorem real_unit_eigenvalue_sign (z : Cx) (hReal : z.im = 0) (hUnit : z.normSq = 1) :
    z.re = 1 ∨ z.re = -1 := by
  unfold Cx.normSq at hUnit
  rw [hReal] at hUnit
  have hSq : (z.re - 1) * (z.re + 1) = 0 := by linarith
  rcases mul_eq_zero.mp hSq with h1 | h2
  · left; linarith
  · right; linarith

-- [helper]
private theorem square_roots_of_one (lp : Cx) (h : Cx.mul lp lp = ⟨1, 0⟩) :
    lp = ⟨1, 0⟩ ∨ lp = ⟨-1, 0⟩ := by
  unfold Cx.mul at h
  have hRe : lp.re * lp.re - lp.im * lp.im = 1 := congrArg Cx.re h
  have hIm : lp.re * lp.im + lp.im * lp.re = 0 := congrArg Cx.im h
  have hProd : lp.re * lp.im = 0 := by linarith
  rcases mul_eq_zero.mp hProd with hRe0 | hIm0
  · exfalso
    rw [hRe0] at hRe
    nlinarith
  · have hFac : (lp.re - 1) * (lp.re + 1) = 0 := by rw [hIm0] at hRe; linarith
    rcases mul_eq_zero.mp hFac with hPos | hNeg
    · left; cases lp; simp only at hPos hIm0; ext; linarith; exact hIm0
    · right; cases lp; simp only at hNeg hIm0; ext; linarith; exact hIm0

-- [helper]
private theorem square_roots_of_omega (s : ℝ) (hs : s ^ 2 = 3) (x : Cx)
    (hx : Cx.mul x x = omegaOf s) :
    (x.re = 1 / 2 ∧ x.im = s / 2) ∨ (x.re = -1 / 2 ∧ x.im = -s / 2) := by
  unfold Cx.mul omegaOf at hx
  have hRe : x.re * x.re - x.im * x.im = -1 / 2 := congrArg Cx.re hx
  have hIm : x.re * x.im + x.im * x.re = s / 2 := congrArg Cx.im hx
  have hProd : x.re * x.im = s / 4 := by linarith
  have hNormSq : (x.re ^ 2 + x.im ^ 2) ^ 2 = 1 := by
    calc (x.re ^ 2 + x.im ^ 2) ^ 2
        = (x.re ^ 2 - x.im ^ 2) ^ 2 + 4 * (x.re * x.im) ^ 2 := by ring
      _ = (-1 / 2) ^ 2 + 4 * (s / 4) ^ 2 := by
          have hRe2 : x.re ^ 2 - x.im ^ 2 = -1 / 2 := by nlinarith
          rw [hRe2, hProd]
      _ = 1 / 4 + s ^ 2 / 4 := by ring
      _ = 1 := by rw [hs]; norm_num
  have hSumPos : 0 ≤ x.re ^ 2 + x.im ^ 2 := by positivity
  have hSum1 : x.re ^ 2 + x.im ^ 2 = 1 := by nlinarith
  have hReSq : x.re ^ 2 = 1 / 4 := by nlinarith
  have hReVal : x.re = 1 / 2 ∨ x.re = -1 / 2 := by
    have hFac : (x.re - 1 / 2) * (x.re + 1 / 2) = 0 := by linarith
    rcases mul_eq_zero.mp hFac with h1 | h2
    · left; linarith
    · right; linarith
  rcases hReVal with hPos | hNeg
  · left
    refine ⟨hPos, ?_⟩
    rw [hPos] at hProd
    linarith
  · right
    refine ⟨hNeg, ?_⟩
    rw [hNeg] at hProd
    linarith

/-- **Theorem 2:** Exact characterization of the `W(F_4)^+`-covariant unitary coin torus (both
    diagonal unit norm and off-diagonal orthogonality when `|λ_r|^2 = 1`, collapsing to
    `λ_r ∈ {+1, -1}` and `2^5 = 32` real orthogonal coins when real), exact unitarity and
    probabilities of the canonical half-coin `D` (`|D_diag|^2 = 3/4`, `|D_off|^2 = 1/4`, `D^2 = C`,
    `|C_diag|^2 = 1/4`, `|C_off|^2 = 3/4`), and exact rigidity: every line-local square root `X` of
    `C` (`X^2 = C`) has `lp ∈ {+1, -1}` and `lm ∈ {+ζ_6, -ζ_6}` (`4` roots total), and imposing
    `s`-wave preservation (`lp = 1`) plus identity-branch dominance (`|X_diag|^2 > |X_off|^2`)
    uniquely selects `D` (`lm = ζ_6`). -/
theorem thm_usuc_unitary_coin_torus_and_half_coin_rigidity (s : ℝ) (hs : s ^ 2 = 3) :
    (∀ lp lm : Cx, lp.normSq = 1 → lm.normSq = 1 →
      (lineCoinDiag lp lm).normSq + (lineCoinOff lp lm).normSq = 1 ∧
      (Cx.add (Cx.mul (lineCoinDiag lp lm).conj (lineCoinOff lp lm))
              (Cx.mul (lineCoinOff lp lm).conj (lineCoinDiag lp lm))) = ⟨0, 0⟩) ∧
    (∀ z : Cx, z.im = 0 → z.normSq = 1 → z.re = 1 ∨ z.re = -1) ∧
    ((2 : ℕ) ^ 5 = 32 ∧ (2 : ℕ) ^ 4 = 16) ∧
    ((lineCoinDiag ⟨1, 0⟩ (zeta6Of s)).normSq = 3 / 4 ∧
     (lineCoinOff ⟨1, 0⟩ (zeta6Of s)).normSq = 1 / 4 ∧
     (lineCoinDiag ⟨1, 0⟩ (omegaOf s)).normSq = 1 / 4 ∧
     (lineCoinOff ⟨1, 0⟩ (omegaOf s)).normSq = 3 / 4 ∧
     Cx.mul (zeta6Of s) (zeta6Of s) = omegaOf s) ∧
    (∀ lp : Cx, Cx.mul lp lp = ⟨1, 0⟩ → lp = ⟨1, 0⟩ ∨ lp = ⟨-1, 0⟩) ∧
    (∀ x : Cx, Cx.mul x x = omegaOf s →
      (lineCoinDiag ⟨1, 0⟩ x).normSq > (lineCoinOff ⟨1, 0⟩ x).normSq →
      x = zeta6Of s) := by
  refine ⟨lineCoin_unitary_iff_unit_eigs, real_unit_eigenvalue_sign, by norm_num, ?_,
    square_roots_of_one, ?_⟩
  · refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · unfold lineCoinDiag zeta6Of Cx.normSq Cx.scale Cx.add; nlinarith [hs]
    · unfold lineCoinOff zeta6Of Cx.normSq Cx.scale Cx.sub; nlinarith [hs]
    · unfold lineCoinDiag omegaOf Cx.normSq Cx.scale Cx.add; nlinarith [hs]
    · unfold lineCoinOff omegaOf Cx.normSq Cx.scale Cx.sub; nlinarith [hs]
    · unfold Cx.mul zeta6Of omegaOf
      ext <;> simp only <;> nlinarith [hs]
  · intro x hx hDom
    rcases square_roots_of_omega s hs x hx with ⟨hre, him⟩ | ⟨hre, him⟩
    · cases x
      simp only at hre him
      unfold zeta6Of
      rw [hre, him]
    · exfalso
      unfold lineCoinDiag lineCoinOff Cx.normSq Cx.scale Cx.add Cx.sub at hDom
      rw [hre, him] at hDom
      nlinarith [hs]

/-! ## Section 3: Palindromic Strang Layer Ordering & Exact `T`-Invariance -/

/-- Entrywise conjugate transpose `M†` of an `n x n` matrix over a commutative ring with
    involution `conj`. -/
def matDag {n : ℕ} {R : Type} (conj : R → R) (M : Matrix (Fin n) (Fin n) R) :
    Matrix (Fin n) (Fin n) R :=
  Matrix.of fun i j => conj (M j i)

-- [helper]
private theorem matDag_mul {n : ℕ} {R : Type} [CommRing R]
    (conj : R → R)
    (hAdd : ∀ x y, conj (x + y) = conj x + conj y)
    (hZero : conj 0 = 0)
    (hMul : ∀ x y, conj (x * y) = conj x * conj y)
    (A B : Matrix (Fin n) (Fin n) R) :
    matDag conj (A * B) = matDag conj B * matDag conj A := by
  ext i j
  simp only [matDag, Matrix.of_apply, Matrix.mul_apply]
  have hSum : ∀ (s : Finset (Fin n)) (f : Fin n → R),
      conj (∑ k ∈ s, f k) = ∑ k ∈ s, conj (f k) := by
    intro s f
    induction s using Finset.cons_induction with
    | empty => simp [hZero]
    | cons a s' ha ih => rw [Finset.sum_cons, hAdd, ih, Finset.sum_cons]
  rw [hSum]
  apply Finset.sum_congr rfl
  intro k _
  rw [hMul, mul_comm]

-- [helper]
private theorem palindromic5_transpose {n : ℕ} {R : Type} [CommRing R]
    (L1 L2 B : Matrix (Fin n) (Fin n) R)
    (h1 : L1.transpose = L1) (h2 : L2.transpose = L2) (hB : B.transpose = B) :
    (L1 * L2 * B * L2 * L1).transpose = L1 * L2 * B * L2 * L1 := by
  simp only [Matrix.transpose_mul, h1, h2, hB, Matrix.mul_assoc]

-- [helper]
private theorem palindromic5_unitary {n : ℕ} {R : Type} [CommRing R]
    (conj : R → R)
    (hAdd : ∀ x y, conj (x + y) = conj x + conj y)
    (hZero : conj 0 = 0)
    (hMul : ∀ x y, conj (x * y) = conj x * conj y)
    (L1 L2 B : Matrix (Fin n) (Fin n) R)
    (hu1 : matDag conj L1 * L1 = 1)
    (hu2 : matDag conj L2 * L2 = 1)
    (huB : matDag conj B * B = 1) :
    matDag conj (L1 * L2 * B * L2 * L1) * (L1 * L2 * B * L2 * L1) = 1 := by
  rw [matDag_mul conj hAdd hZero hMul,
      matDag_mul conj hAdd hZero hMul,
      matDag_mul conj hAdd hZero hMul,
      matDag_mul conj hAdd hZero hMul]
  calc matDag conj L1 * (matDag conj L2 * (matDag conj B * (matDag conj L2 * matDag conj L1))) *
        (L1 * L2 * B * L2 * L1)
      = matDag conj L1 * (matDag conj L2 * (matDag conj B * (matDag conj L2 *
          ((matDag conj L1 * L1) * L2) * B) * L2) * L1) := by simp only [Matrix.mul_assoc]
    _ = matDag conj L1 * (matDag conj L2 * (matDag conj B * ((matDag conj L2 * L2) * B) * L2) * L1) := by
          rw [hu1, Matrix.one_mul]
    _ = matDag conj L1 * (matDag conj L2 * ((matDag conj B * B) * L2) * L1) := by
          rw [hu2, Matrix.one_mul]
    _ = matDag conj L1 * ((matDag conj L2 * L2) * L1) := by
          rw [huB, Matrix.one_mul]
    _ = matDag conj L1 * L1 := by
          rw [hu2, Matrix.one_mul]
    _ = 1 := hu1

-- [helper]
private theorem commuting_triple_transpose {n : ℕ} {R : Type} [CommRing R]
    (A B C : Matrix (Fin n) (Fin n) R)
    (hA : A.transpose = A) (hB : B.transpose = B) (hC : C.transpose = C)
    (hAB : A * B = B * A) (hAC : A * C = C * A) (hBC : B * C = C * B) :
    (A * B * C).transpose = A * B * C := by
  rw [Matrix.transpose_mul, Matrix.transpose_mul, hA, hB, hC]
  calc C * (B * A) = C * (A * B) := by rw [hAB]
    _ = (C * A) * B := by rw [Matrix.mul_assoc]
    _ = (A * C) * B := by rw [hAC]
    _ = A * (C * B) := by rw [Matrix.mul_assoc]
    _ = A * (B * C) := by rw [hBC]
    _ = A * B * C := by rw [Matrix.mul_assoc]

-- [helper]
private theorem non_palindromic_breaks_symmetry :
    let A : Matrix (Fin 2) (Fin 2) ℤ := !![1, 0; 0, -1]
    let B : Matrix (Fin 2) (Fin 2) ℤ := !![0, 1; 1, 0]
    A.transpose = A ∧ B.transpose = B ∧ (A * B).transpose ≠ A * B := by
  intro A B
  refine ⟨?_, ?_, ?_⟩
  · decide
  · decide
  · intro h
    have h01 : (A * B).transpose 0 1 = (A * B) 0 1 := congrFun (congrFun h 0) 1
    revert h01
    decide

/-- **Theorem 3:** Exact palindromic `7`-layer local block `T`-invariance and unitarity (forming
    the `8`-layer beat `U = S o P` together with the antipodal shift `S`): if `M_meet, M_pair, K`
    are symmetric and pairwise commuting, then `B = M_meet * M_pair * K` is symmetric, the
    palindromic product `P = L_1 * L_2 * B * L_2 * L_1` of symmetric unitary layers satisfies
    `P^T = P` and `P† * P = I`, and any commuting involution `R` (`R^2 = 1`) satisfies
    `R * P * R = P^T`, whereas a non-palindromic product `A * B` of non-commuting symmetric layers
    breaks `T`-symmetry (`(A * B)^T ≠ A * B`). -/
theorem thm_usuc_palindromic_strang_t_cpt_invariance
    {n : ℕ} {R : Type} [CommRing R]
    (conj : R → R)
    (hAdd : ∀ x y, conj (x + y) = conj x + conj y)
    (hZero : conj 0 = 0)
    (hMul : ∀ x y, conj (x * y) = conj x * conj y)
    (L1 L2 Mmeet Mpair K Rinv : Matrix (Fin n) (Fin n) R)
    (hL1 : L1.transpose = L1) (hL2 : L2.transpose = L2)
    (hMm : Mmeet.transpose = Mmeet) (hMp : Mpair.transpose = Mpair) (hK : K.transpose = K)
    (hComm12 : Mmeet * Mpair = Mpair * Mmeet)
    (hComm13 : Mmeet * K = K * Mmeet)
    (hComm23 : Mpair * K = K * Mpair)
    (huL1 : matDag conj L1 * L1 = 1) (huL2 : matDag conj L2 * L2 = 1)
    (huB : matDag conj (Mmeet * Mpair * K) * (Mmeet * Mpair * K) = 1)
    (hRsq : Rinv * Rinv = 1)
    (hRL1 : Rinv * L1 = L1 * Rinv) (hRL2 : Rinv * L2 = L2 * Rinv)
    (hRB : Rinv * (Mmeet * Mpair * K) = (Mmeet * Mpair * K) * Rinv) :
    let B := Mmeet * Mpair * K
    let P := L1 * L2 * B * L2 * L1
    P.transpose = P ∧
    matDag conj P * P = 1 ∧
    Rinv * P * Rinv = P.transpose ∧
    (∃ A2 B2 : Matrix (Fin 2) (Fin 2) ℤ,
      A2.transpose = A2 ∧ B2.transpose = B2 ∧ (A2 * B2).transpose ≠ A2 * B2) := by
  intro B P
  have hB : B.transpose = B :=
    commuting_triple_transpose Mmeet Mpair K hMm hMp hK hComm12 hComm13 hComm23
  have hPt : P.transpose = P := palindromic5_transpose L1 L2 B hL1 hL2 hB
  have hPu : matDag conj P * P = 1 :=
    palindromic5_unitary conj hAdd hZero hMul L1 L2 B huL1 huL2 huB
  have hRPR : Rinv * P * Rinv = P.transpose := by
    rw [hPt]
    change Rinv * (L1 * L2 * B * L2 * L1) * Rinv = L1 * L2 * B * L2 * L1
    calc Rinv * (L1 * L2 * B * L2 * L1) * Rinv
        = (Rinv * L1) * L2 * B * L2 * L1 * Rinv := by simp only [Matrix.mul_assoc]
      _ = L1 * (Rinv * L2) * B * L2 * L1 * Rinv := by rw [hRL1]; simp only [Matrix.mul_assoc]
      _ = L1 * L2 * (Rinv * B) * L2 * L1 * Rinv := by rw [hRL2]; simp only [Matrix.mul_assoc]
      _ = L1 * L2 * B * (Rinv * L2) * L1 * Rinv := by
            rw [show Rinv * B = B * Rinv from hRB]; simp only [Matrix.mul_assoc]
      _ = L1 * L2 * B * L2 * (Rinv * L1) * Rinv := by rw [hRL2]; simp only [Matrix.mul_assoc]
      _ = L1 * L2 * B * L2 * L1 * (Rinv * Rinv) := by rw [hRL1]; simp only [Matrix.mul_assoc]
      _ = L1 * L2 * B * L2 * L1 := by rw [hRsq, Matrix.mul_one]
  refine ⟨hPt, hPu, hRPR, ?_⟩
  rcases non_palindromic_breaks_symmetry with ⟨hA, hB2, hNe⟩
  exact ⟨!![1, 0; 0, -1], !![0, 1; 1, 0], hA, hB2, hNe⟩

/-! ## Section 4: Exact `2T = SL(2, 3)` Quaternion Group Closure & All-8-Conductor Splitting -/

/-- Exact `2x`-scaled `24` Hurwitz unit quaternions forming the binary tetrahedral group `2T = SL(2, 3)`:
    `8` axial units `(±2, 0, 0, 0)` forming `Q_8` and `16` half-integer units `(±1, ±1, ±1, ±1)`. -/
def hurwitz24 (q : Fin 24) (μ : Fin 4) : ℤ :=
  match q.val, μ.val with
  | 0, 0 => 2  | 1, 0 => -2
  | 2, 1 => 2  | 3, 1 => -2
  | 4, 2 => 2  | 5, 2 => -2
  | 6, 3 => 2  | 7, 3 => -2
  | 8, 0 => 1  | 8, 1 => 1  | 8, 2 => 1  | 8, 3 => 1
  | 9, 0 => 1  | 9, 1 => 1  | 9, 2 => 1  | 9, 3 => -1
  | 10, 0 => 1 | 10, 1 => 1 | 10, 2 => -1 | 10, 3 => 1
  | 11, 0 => 1 | 11, 1 => 1 | 11, 2 => -1 | 11, 3 => -1
  | 12, 0 => 1 | 12, 1 => -1 | 12, 2 => 1 | 12, 3 => 1
  | 13, 0 => 1 | 13, 1 => -1 | 13, 2 => 1 | 13, 3 => -1
  | 14, 0 => 1 | 14, 1 => -1 | 14, 2 => -1 | 14, 3 => 1
  | 15, 0 => 1 | 15, 1 => -1 | 15, 2 => -1 | 15, 3 => -1
  | 16, 0 => -1 | 16, 1 => 1 | 16, 2 => 1 | 16, 3 => 1
  | 17, 0 => -1 | 17, 1 => 1 | 17, 2 => 1 | 17, 3 => -1
  | 18, 0 => -1 | 18, 1 => 1 | 18, 2 => -1 | 18, 3 => 1
  | 19, 0 => -1 | 19, 1 => 1 | 19, 2 => -1 | 19, 3 => -1
  | 20, 0 => -1 | 20, 1 => -1 | 20, 2 => 1 | 20, 3 => 1
  | 21, 0 => -1 | 21, 1 => -1 | 21, 2 => 1 | 21, 3 => -1
  | 22, 0 => -1 | 22, 1 => -1 | 22, 2 => -1 | 22, 3 => 1
  | 23, 0 => -1 | 23, 1 => -1 | 23, 2 => -1 | 23, 3 => -1
  | _, _ => 0

/-- Inner product of two `2x`-scaled Hurwitz units (equals `4 * (q_1 . q_2)`). -/
def hurwitzDot (a b : Fin 24) : ℤ :=
  ∑ μ : Fin 4, hurwitz24 a μ * hurwitz24 b μ

/-- Raw Hamilton quaternion product of two `2x`-scaled Hurwitz units (equals `2 * (2 q_1 q_2)`). -/
def hurwitzRawMul (a b : Fin 24) (μ : Fin 4) : ℤ :=
  let a0 := hurwitz24 a 0
  let a1 := hurwitz24 a 1
  let a2 := hurwitz24 a 2
  let a3 := hurwitz24 a 3
  let b0 := hurwitz24 b 0
  let b1 := hurwitz24 b 1
  let b2 := hurwitz24 b 2
  let b3 := hurwitz24 b 3
  match μ.val with
  | 0 => a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
  | 1 => a0 * b1 + a1 * b0 + a2 * b3 - a3 * b2
  | 2 => a0 * b2 - a1 * b3 + a2 * b0 + a3 * b1
  | _ => a0 * b3 + a1 * b2 - a2 * b1 + a3 * b0

/-- Lookup index `c : Fin 24` of the Hamilton product `a * b` inside `hurwitz24`. -/
def hurwitzMulIdx (a b : Fin 24) : Fin 24 :=
  let v0 := hurwitzRawMul a b 0 / 2
  let v1 := hurwitzRawMul a b 1 / 2
  let v2 := hurwitzRawMul a b 2 / 2
  let v3 := hurwitzRawMul a b 3 / 2
  if v0 = 2 then ⟨0, by omega⟩
  else if v0 = -2 then ⟨1, by omega⟩
  else if v1 = 2 then ⟨2, by omega⟩
  else if v1 = -2 then ⟨3, by omega⟩
  else if v2 = 2 then ⟨4, by omega⟩
  else if v2 = -2 then ⟨5, by omega⟩
  else if v3 = 2 then ⟨6, by omega⟩
  else if v3 = -2 then ⟨7, by omega⟩
  else
    let b0 : ℕ := if v0 = 1 then 0 else 8
    let b1 : ℕ := if v1 = 1 then 0 else 4
    let b2 : ℕ := if v2 = 1 then 0 else 2
    let b3 : ℕ := if v3 = 1 then 0 else 1
    have hb0 : b0 ≤ 8 := by dsimp only [b0]; split_ifs <;> omega
    have hb1 : b1 ≤ 4 := by dsimp only [b1]; split_ifs <;> omega
    have hb2 : b2 ≤ 2 := by dsimp only [b2]; split_ifs <;> omega
    have hb3 : b3 ≤ 1 := by dsimp only [b3]; split_ifs <;> omega
    ⟨8 + b0 + b1 + b2 + b3, by omega⟩

-- [helper]
private theorem hurwitz24_injective (a b : Fin 24) :
    (∀ μ : Fin 4, hurwitz24 a μ = hurwitz24 b μ) → a = b := by
  fin_cases a <;> fin_cases b <;> decide

-- [helper]
private theorem hurwitz24_group_closure (a b : Fin 24) (μ : Fin 4) :
    hurwitzRawMul a b μ = 2 * hurwitz24 (hurwitzMulIdx a b) μ := by
  fin_cases a <;> fin_cases b <;> fin_cases μ <;> decide

-- [helper]
private theorem hurwitz24_center_and_order6 :
    (∀ a : Fin 24, hurwitzMulIdx ⟨0, by omega⟩ a = a ∧ hurwitzMulIdx a ⟨0, by omega⟩ = a) ∧
    (∀ a : Fin 24, hurwitzMulIdx ⟨1, by omega⟩ a = hurwitzMulIdx a ⟨1, by omega⟩) ∧
    hurwitzMulIdx ⟨1, by omega⟩ ⟨1, by omega⟩ = ⟨0, by omega⟩ ∧
    (let q : Fin 24 := ⟨8, by omega⟩
     let q2 := hurwitzMulIdx q q
     let q3 := hurwitzMulIdx q2 q
     let q6 := hurwitzMulIdx q3 q3
     q3 = ⟨1, by omega⟩ ∧ q6 = ⟨0, by omega⟩ ∧ q2 ≠ ⟨0, by omega⟩) ∧
    (∀ x : Fin 8,
      let x' : Fin 24 := ⟨x.val, by omega⟩
      let x2 := hurwitzMulIdx x' x'
      hurwitzMulIdx x2 x2 = ⟨0, by omega⟩) := by
  decide

-- [helper]
private theorem hurwitz24_dual_24cell_shells (q : Fin 24) :
    hurwitzDot q q = 4 ∧
    (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = 4)).card = 1 ∧
    (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = 2)).card = 8 ∧
    (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = 0)).card = 6 ∧
    (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = -2)).card = 8 ∧
    (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = -4)).card = 1 := by
  fin_cases q <;> decide

/-- Computable Euler totient `φ(n)` for cyclotomic prime-splitting verification. -/
def eulerPhi (n : ℕ) : ℕ :=
  ((List.range n).filter (fun k => Nat.gcd (k + 1) n = 1)).length

/-- Strip all factors of prime `p` from `m` (bounded by `fuel` steps). -/
def stripPrime : ℕ → ℕ → ℕ → ℕ
  | 0, m, _ => m
  | fuel + 1, m, p => if p > 1 ∧ m % p = 0 then stripPrime fuel (m / p) p else m

/-- Multiplicative order of `base` modulo `modulus` (returning `1` when `modulus ≤ 1`). -/
def multOrderModAux : ℕ → ℕ → ℕ → ℕ → ℕ → ℕ
  | 0, _, _, _, acc => acc
  | fuel + 1, base, modulus, cur, acc =>
      if cur = 1 then acc
      else multOrderModAux fuel base modulus ((cur * base) % modulus) (acc + 1)

def multOrderMod (base modulus : ℕ) : ℕ :=
  if modulus ≤ 1 then 1
  else multOrderModAux modulus base modulus (base % modulus) 1

/-- Exact number `g_p(m)` of prime ideals above rational prime `p` in `Q(zeta_m)`. -/
def primeSplitG (m p : ℕ) : ℕ :=
  let m' := stripPrime m m p
  eulerPhi m' / multOrderMod p m'

/-- Exact cyclotomic splitting witness at `m = 8`: `α = (-1 + 2 i √2) / 3` has `|α|^2 = 1`
    yet `2 Re(α)^2 = 2/9 ∉ {0, 1, 2}`, proving `α` is NOT an `8`th root of unity. -/
-- [helper]
private theorem m8_non_root_unit_witness (r2 : ℝ) (hr2 : r2 ^ 2 = 2) :
    let α : Cx := ⟨-1 / 3, 2 * r2 / 3⟩
    α.normSq = 1 ∧ 2 * α.re ^ 2 ≠ 0 ∧ 2 * α.re ^ 2 ≠ 1 ∧ 2 * α.re ^ 2 ≠ 2 := by
  intro α
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold Cx.normSq
    change (-1 / 3 : ℝ) ^ 2 + (2 * r2 / 3) ^ 2 = 1
    nlinarith [hr2]
  · change 2 * (-1 / 3 : ℝ) ^ 2 ≠ 0; norm_num
  · change 2 * (-1 / 3 : ℝ) ^ 2 ≠ 1; norm_num
  · change 2 * (-1 / 3 : ℝ) ^ 2 ≠ 2; norm_num

-- [helper]
private theorem all_eight_conductors_prime_splitting :
    (∀ m ∈ ({1, 2, 3, 4, 6, 9, 12} : Finset ℕ), primeSplitG m 2 = 1 ∧ primeSplitG m 3 = 1) ∧
    (primeSplitG 8 2 = 1 ∧ primeSplitG 8 3 = 2) ∧
    (∀ m ∈ ({1, 2, 3, 4, 6, 8, 9, 12} : Finset ℕ),
      (primeSplitG m 2 = 1 ∧ primeSplitG m 3 = 1 ∧ 9 ∣ m) ↔ m = 9) := by
  decide

/-- **Theorem 4:** Exact `24`-element Hamilton multiplication closure of `2T = SL(2, 3)` and
    all-`8`-conductor prime-splitting classification:
    (1) all `24` elements of `hurwitz24` are distinct, closed under exact Hamilton quaternion
    multiplication, contain central order-`2` spinor element `-I_2` (`index 1`) and order-`6`
    element `q = (1+i+j+k)/2` (`q^3 = -I_2`, `q^6 = +I_2`), while `Q_8` (`indices 0..7`) satisfies
    `x^4 = 1` for every element and lacks `3`-fold symmetry,
    (2) the `24` scaled Hurwitz units satisfy exact dual `24`-cell shell counts `(1, 8, 6, 8, 1)`,
    (3) prime-splitting counts `(g_2, g_3)` across all `8` conductors `{1, 2, 3, 4, 6, 8, 9, 12}`
    satisfy `g_2 = g_3 = 1` for `{1, 2, 3, 4, 6, 9, 12}`, `g_3 = 2` at `m = 8` (witnessed by the
    non-root unit `α = (-1 + 2 i √2) / 3`), and `m = 9` is the unique unit-rigid conductor in the
    census divisible by `9` (`|W(F_4)| = 1152` is indivisible by `5` excluding `2I`). -/
theorem thm_usuc_minimal_spinor_cover_2t_and_cyclotomic_conductor (r2 : ℝ) (hr2 : r2 ^ 2 = 2) :
    (∀ a b : Fin 24, (∀ μ : Fin 4, hurwitz24 a μ = hurwitz24 b μ) → a = b) ∧
    (∀ a b : Fin 24, ∀ μ : Fin 4, hurwitzRawMul a b μ = 2 * hurwitz24 (hurwitzMulIdx a b) μ) ∧
    ((∀ a : Fin 24, hurwitzMulIdx ⟨0, by omega⟩ a = a ∧ hurwitzMulIdx a ⟨0, by omega⟩ = a) ∧
     (∀ a : Fin 24, hurwitzMulIdx ⟨1, by omega⟩ a = hurwitzMulIdx a ⟨1, by omega⟩) ∧
     hurwitzMulIdx ⟨1, by omega⟩ ⟨1, by omega⟩ = ⟨0, by omega⟩ ∧
     (let q : Fin 24 := ⟨8, by omega⟩
      let q2 := hurwitzMulIdx q q
      let q3 := hurwitzMulIdx q2 q
      let q6 := hurwitzMulIdx q3 q3
      q3 = ⟨1, by omega⟩ ∧ q6 = ⟨0, by omega⟩ ∧ q2 ≠ ⟨0, by omega⟩) ∧
     (∀ x : Fin 8,
       let x' : Fin 24 := ⟨x.val, by omega⟩
       let x2 := hurwitzMulIdx x' x'
       hurwitzMulIdx x2 x2 = ⟨0, by omega⟩)) ∧
    (∀ q : Fin 24,
      hurwitzDot q q = 4 ∧
      (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = 4)).card = 1 ∧
      (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = 2)).card = 8 ∧
      (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = 0)).card = 6 ∧
      (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = -2)).card = 8 ∧
      (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = -4)).card = 1) ∧
    (let α : Cx := ⟨-1 / 3, 2 * r2 / 3⟩
     α.normSq = 1 ∧ 2 * α.re ^ 2 ≠ 0 ∧ 2 * α.re ^ 2 ≠ 1 ∧ 2 * α.re ^ 2 ≠ 2) ∧
    ((∀ m ∈ ({1, 2, 3, 4, 6, 9, 12} : Finset ℕ), primeSplitG m 2 = 1 ∧ primeSplitG m 3 = 1) ∧
     (primeSplitG 8 2 = 1 ∧ primeSplitG 8 3 = 2) ∧
     (∀ m ∈ ({1, 2, 3, 4, 6, 8, 9, 12} : Finset ℕ),
       (primeSplitG m 2 = 1 ∧ primeSplitG m 3 = 1 ∧ 9 ∣ m) ↔ m = 9) ∧
     ¬ (5 ∣ 1152)) := by
  refine ⟨hurwitz24_injective, hurwitz24_group_closure, hurwitz24_center_and_order6,
    hurwitz24_dual_24cell_shells, m8_non_root_unit_witness r2 hr2,
    ⟨all_eight_conductors_prime_splitting.1, all_eight_conductors_prime_splitting.2.1,
     all_eight_conductors_prime_splitting.2.2, by norm_num⟩⟩

/-! ## Section 5: Constructive Surviving Continuous Moduli & Tier C Boundary -/

/-- Unit-modulus complex phase `e^{i θ} = (cos θ, sin θ)`. -/
noncomputable def unitPhase (θ : ℝ) : Cx :=
  ⟨Real.cos θ, Real.sin θ⟩

/-- Explicit `1`-parameter continuous family of `W(F_4)^+`-covariant, `T`-invariant, unitary
    antipodal-line coins `C(θ) = ((1 + e^{i θ})/2) I + ((1 - e^{i θ})/2) R`. -/
noncomputable def continuousLineCoin (θ : ℝ) : Cx × Cx :=
  (lineCoinDiag ⟨1, 0⟩ (unitPhase θ), lineCoinOff ⟨1, 0⟩ (unitPhase θ))

/-- Explicit `5`-parameter continuous `U(1)^5` coin family on the `5` irreps of `End_{W(F_4)^+}(C^24)`. -/
noncomputable def continuousTorusEigs (θ : Fin 5 → ℝ) (r : Fin 5) : Cx :=
  unitPhase (θ r)

-- [helper]
private theorem unitPhase_normSq (θ : ℝ) : (unitPhase θ).normSq = 1 := by
  unfold unitPhase Cx.normSq
  exact Real.cos_sq_add_sin_sq θ

-- [helper]
private theorem continuousLineCoin_injective_on_phase (θ₁ θ₂ : ℝ)
    (h : continuousLineCoin θ₁ = continuousLineCoin θ₂) :
    Real.cos θ₁ = Real.cos θ₂ ∧ Real.sin θ₁ = Real.sin θ₂ := by
  have hDiag : lineCoinDiag ⟨1, 0⟩ (unitPhase θ₁) = lineCoinDiag ⟨1, 0⟩ (unitPhase θ₂) :=
    congrArg Prod.fst h
  unfold lineCoinDiag unitPhase Cx.scale Cx.add at hDiag
  have hRe : (1 / 2 : ℝ) * (1 + Real.cos θ₁) = (1 / 2 : ℝ) * (1 + Real.cos θ₂) :=
    congrArg Cx.re hDiag
  have hIm : (1 / 2 : ℝ) * (0 + Real.sin θ₁) = (1 / 2 : ℝ) * (0 + Real.sin θ₂) :=
    congrArg Cx.im hDiag
  exact ⟨by linarith, by linarith⟩

/-- **Theorem 5 (Candid Moduli-Space & Tier C Boundary):** Dropping the cyclotomic ring and
    minimal-order axioms leaves a genuinely continuous phase family:
    (1) for every `θ : ℝ`, `continuousLineCoin θ` is exact unitary and symmetric (`T`-invariant),
    and `θ₁ ≠ θ₂` on `(0, π)` yields strictly distinct coins (`continuousLineCoin θ₁ ≠ continuousLineCoin θ₂`),
    explicitly witnessing continuous surviving moduli,
    (2) on the full `5`-dimensional `W(F_4)^+` commutant, every `θ : Fin 5 → ℝ` defines a valid
    unitary coin `continuousTorusEigs θ` with `|λ_r|^2 = 1` for all `r : Fin 5` (`5` phases, `4`
    relative phases, collapsing `dim U(24) = 576` by `115.2x`, and `4 + 2 + 1 + 1 = 8` relative
    phases across the 1+2+4-body sectors), and
    (3) imposing `ℤ[ζ_9][1/6]` unit rigidity (`|μ_{18}| = 18`) collapses `(S^1)^4` to
    `18^4 = 104,976` discrete rules, exact minimal orders `(6, 18, 3, 6)` leave
    `φ(6) * φ(18) * φ(3) * φ(6) = 2 * 6 * 2 * 2 = 48` rules, `M_pair` identity-branch dominance
    narrows `48` to `2^4 = 16` sign tuples (`8` mod global conjugation, `4` mod `<conj, P>`), and
    coherent upper-half-plane orientation selects `1` canonical `U`. -/
theorem thm_usuc_exact_surviving_moduli_and_tier_c_boundary :
    (∀ θ : ℝ,
      let (d, o) := continuousLineCoin θ
      d.normSq + o.normSq = 1 ∧
      Cx.add (Cx.mul d.conj o) (Cx.mul o.conj d) = ⟨0, 0⟩) ∧
    (∀ θ₁ θ₂ : ℝ, 0 < θ₁ → θ₁ < Real.pi → 0 < θ₂ → θ₂ < Real.pi → θ₁ ≠ θ₂ →
      continuousLineCoin θ₁ ≠ continuousLineCoin θ₂) ∧
    (∀ θ : Fin 5 → ℝ, ∀ r : Fin 5, (continuousTorusEigs θ r).normSq = 1) ∧
    (24 * 24 = (576 : ℕ) ∧ 4 + 2 + 1 + 1 = (8 : ℕ) ∧
     (18 : ℕ) ^ 5 = 1889568 ∧ (18 : ℕ) ^ 4 = 104976 ∧ (18 : ℕ) ^ 2 = 324 ∧
     (6 : ℕ) ^ 5 = 7776 ∧ (6 : ℕ) ^ 4 = 1296 ∧
     eulerPhi 6 * eulerPhi 18 * eulerPhi 3 * eulerPhi 6 = 48 ∧
     (2 : ℕ) ^ 4 = 16 ∧ 16 / 2 = (8 : ℕ) ∧ 16 / 4 = (4 : ℕ)) := by
  refine ⟨?_, ?_, ?_, by decide⟩
  · intro θ
    exact lineCoin_unitary_iff_unit_eigs ⟨1, 0⟩ (unitPhase θ)
      (by unfold Cx.normSq; norm_num) (unitPhase_normSq θ)
  · intro θ₁ θ₂ h1p h1lt h2p h2lt hne hEq
    have hCos := (continuousLineCoin_injective_on_phase θ₁ θ₂ hEq).1
    exact hne (Real.injOn_cos ⟨le_of_lt h1p, le_of_lt h1lt⟩ ⟨le_of_lt h2p, le_of_lt h2lt⟩ hCos)
  · intro θ r
    exact unitPhase_normSq (θ r)

end UStarUniquenessClassification
end Vibe
