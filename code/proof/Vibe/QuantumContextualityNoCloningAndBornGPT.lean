module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Card
public import Mathlib.Data.Fintype.Prod

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Peres-Mermin Contextuality, 18-Ray D_4 Kochen-Specker, Unitary No-Cloning, Multipartite Born GPT Uniqueness, and Yu-Oh Qutrit Contextuality

Scope: State-independent Peres-Mermin magic square contextuality on exact integer `4 x 4` Pauli
observables with classical upper bound `<= 4` vs quantum `6` (`Theorem 1`); exact Cabello 18-ray
Kochen-Specker obstruction in `Z^4` using 9 primal `D_4` 24-cell roots (`norm^2 = 2`) and 9 dual
24-cell vertices (`norm^2 = 4`) across 9 orthogonal tetrads (`Theorem 2`); standalone unitary
no-cloning and state-independent no-deleting over arbitrary finite-dimensional complex spaces with
an explicit `Z[zeta_9][1/6]` qutrit half-coin witness `overlap = 3/4` (`Theorem 3`); exact closure
of the single-party `mu_sq` (`q = 4`) Born countermodel via bipartite marginal consistency and
1-hop no-signaling, with exact rational defect `351/4081 != 0` on Vibe's `Z[zeta_9][1/6]` half-coin
state, exact Hadamard defect `1/3 != 0`, and strict `L^q` uniqueness `q = 2` (`Theorem 4`); and
exact Yu-Oh 13-ray qutrit (`C^3`) state-independent contextuality (`C_YO = (25/3) I_3` vs classical
`<= 8`, triad-complete bound `<= 4` vs quantum `13/3`) paired with connected certificates and a
conservative-expansion Tier C single-shot actualization boundary (`Theorem 5`).

Does not prove: A derivation of single-shot actualization (`Key 8` / Born outcome selection) or the
experience-first premise (`AxiomE`) from contextuality, no-cloning, and Born `q = 2` uniqueness
alone, nor any empirical test of super-quantum GPTs.

Lean `4.35.0` + Mathlib `v4.35.0` module (`Vibe.QuantumContextualityNoCloningAndBornGPT`):
1. `thm_qcnb_peres_mermin_magic_square_contextuality`
2. `thm_qcnb_cabello_18ray_d4_kochen_specker_obstruction`
3. `thm_qcnb_unitary_no_cloning_and_no_deleting`
4. `thm_qcnb_multipartite_gpt_marginal_consistency_excludes_mu_sq`
5. `thm_qcnb_qutrit_yu_oh_and_tier_c_contextuality_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace QuantumContextualityNoCloningAndBornGPT

/-! ## Section 1: Peres-Mermin Magic Square on Exact Integer `4 x 4` Pauli Observables -/

/-- Exact integer `4 x 4` matrix represented as a function `Fin 4 -> Fin 4 -> Int`. -/
abbrev Mat4Z := Fin 4 → Fin 4 → ℤ

/-- Matrix multiplication on `Mat4Z`. -/
def mat4Mul (A B : Mat4Z) : Mat4Z :=
  fun i j => ∑ k : Fin 4, A i k * B k j

/-- `4 x 4` identity matrix `+I_4`. -/
def mat4Id : Mat4Z :=
  fun i j => if i = j then 1 else 0

/-- `4 x 4` negated identity matrix `-I_4`. -/
def mat4NegId : Mat4Z :=
  fun i j => if i = j then -1 else 0

/-- Exact `2 x 2` integer Pauli factors `I, X, Z` plus the pure-integer two-qubit product `Y ⊗ Y`. -/
def pmObservable (r c : Fin 3) : Mat4Z :=
  match r.val, c.val with
  | 0, 0 => -- X ⊗ I
    fun i j =>
      match i.val, j.val with
      | 0, 2 | 1, 3 | 2, 0 | 3, 1 => 1
      | _, _ => 0
  | 0, 1 => -- I ⊗ X
    fun i j =>
      match i.val, j.val with
      | 0, 1 | 1, 0 | 2, 3 | 3, 2 => 1
      | _, _ => 0
  | 0, 2 => -- X ⊗ X
    fun i j =>
      match i.val, j.val with
      | 0, 3 | 1, 2 | 2, 1 | 3, 0 => 1
      | _, _ => 0
  | 1, 0 => -- I ⊗ Z
    fun i j =>
      match i.val, j.val with
      | 0, 0 | 2, 2 => 1
      | 1, 1 | 3, 3 => -1
      | _, _ => 0
  | 1, 1 => -- Z ⊗ I
    fun i j =>
      match i.val, j.val with
      | 0, 0 | 1, 1 => 1
      | 2, 2 | 3, 3 => -1
      | _, _ => 0
  | 1, 2 => -- Z ⊗ Z
    fun i j =>
      match i.val, j.val with
      | 0, 0 | 3, 3 => 1
      | 1, 1 | 2, 2 => -1
      | _, _ => 0
  | 2, 0 => -- X ⊗ Z
    fun i j =>
      match i.val, j.val with
      | 0, 2 | 2, 0 => 1
      | 1, 3 | 3, 1 => -1
      | _, _ => 0
  | 2, 1 => -- Z ⊗ X
    fun i j =>
      match i.val, j.val with
      | 0, 1 | 1, 0 => 1
      | 2, 3 | 3, 2 => -1
      | _, _ => 0
  | _, _ => -- Y ⊗ Y = [[0,0,0,-1],[0,0,1,0],[0,1,0,0],[-1,0,0,0]]
    fun i j =>
      match i.val, j.val with
      | 0, 3 | 3, 0 => -1
      | 1, 2 | 2, 1 => 1
      | _, _ => 0

/-- Row product `M(r,0) M(r,1) M(r,2)` of the Peres-Mermin magic square. -/
def pmRowProd (r : Fin 3) : Mat4Z :=
  mat4Mul (mat4Mul (pmObservable r 0) (pmObservable r 1)) (pmObservable r 2)

/-- Column product `M(0,c) M(1,c) M(2,c)` of the Peres-Mermin magic square. -/
def pmColProd (c : Fin 3) : Mat4Z :=
  mat4Mul (mat4Mul (pmObservable 0 c) (pmObservable 1 c)) (pmObservable 2 c)

/-- Classical Peres-Mermin score `R0 + R1 + R2 + C0 + C1 - C2` for an assignment `v : Fin 3 -> Fin 3 -> Int`. -/
def pmClassicalScore (v : Fin 3 → Fin 3 → ℤ) : ℤ :=
  (v 0 0 * v 0 1 * v 0 2) +
  (v 1 0 * v 1 1 * v 1 2) +
  (v 2 0 * v 2 1 * v 2 2) +
  (v 0 0 * v 1 0 * v 2 0) +
  (v 0 1 * v 1 1 * v 2 1) -
  (v 0 2 * v 1 2 * v 2 2)

/-- Helper: product of three `{-1, 1}` integers lies in `{-1, 1}`. -/
-- [helper]
private theorem pm_triple_pm1 {a b c : ℤ}
    (ha : a = 1 ∨ a = -1) (hb : b = 1 ∨ b = -1) (hc : c = 1 ∨ c = -1) :
    a * b * c = 1 ∨ a * b * c = -1 := by
  rcases ha with rfl | rfl <;> rcases hb with rfl | rfl <;> rcases hc with rfl | rfl <;> decide

/-- Helper: six signs in `{-1, 1}` whose product is `-1` sum to at most `4`. -/
-- [helper]
private theorem pm_six_signs_sum_le_four {s0 s1 s2 s3 s4 s5 : ℤ}
    (h0 : s0 = 1 ∨ s0 = -1) (h1 : s1 = 1 ∨ s1 = -1) (h2 : s2 = 1 ∨ s2 = -1)
    (h3 : s3 = 1 ∨ s3 = -1) (h4 : s4 = 1 ∨ s4 = -1) (h5 : s5 = 1 ∨ s5 = -1)
    (hprod : s0 * s1 * s2 * s3 * s4 * s5 = -1) :
    s0 + s1 + s2 + s3 + s4 + s5 ≤ 4 := by
  rcases h0 with rfl | rfl <;> rcases h1 with rfl | rfl <;>
    rcases h2 with rfl | rfl <;> rcases h3 with rfl | rfl <;>
    rcases h4 with rfl | rfl <;> rcases h5 with rfl | rfl <;> omega

/-- Theorem 1 (Peres-Mermin Magic Square State-Independent Contextuality):
    1. Every observable `M(r, c)` in the `3 x 3` Peres-Mermin square is a pure-integer `4 x 4`
       involution (`M(r, c)^2 = +I_4`).
    2. Observables in the same row commute (`M(r, c1) M(r, c2) = M(r, c2) M(r, c1)`) and
       observables in the same column commute (`M(r1, c) M(r2, c) = M(r2, c) M(r1, c)`).
    3. All three row products equal `+I_4`, columns 0 and 1 equal `+I_4`, and column 2 equals `-I_4`
       (so the quantum Peres-Mermin operator equals `+6 I_4` on every two-qubit state).
    4. No noncontextual assignment `v : Fin 3 -> Fin 3 -> Int` taking values in `{-1, 1}` satisfies
       all three `+1` row constraints and the `(+1, +1, -1)` column constraints.
    5. Every noncontextual `{-1, 1}` assignment obeys the quantitative Peres-Mermin bound
       `pmClassicalScore v <= 4 < 6`. -/
theorem thm_qcnb_peres_mermin_magic_square_contextuality :
    -- 1. All 9 observables are involutive: M(r, c)^2 = +I_4
    (∀ r c : Fin 3, mat4Mul (pmObservable r c) (pmObservable r c) = mat4Id) ∧
    -- 2. All row pairs and all column pairs commute
    (∀ r c1 c2 : Fin 3,
      mat4Mul (pmObservable r c1) (pmObservable r c2) =
        mat4Mul (pmObservable r c2) (pmObservable r c1)) ∧
    (∀ c r1 r2 : Fin 3,
      mat4Mul (pmObservable r1 c) (pmObservable r2 c) =
        mat4Mul (pmObservable r2 c) (pmObservable r1 c)) ∧
    -- 3. Exact row and column product operator identities
    (pmRowProd 0 = mat4Id ∧ pmRowProd 1 = mat4Id ∧ pmRowProd 2 = mat4Id ∧
     pmColProd 0 = mat4Id ∧ pmColProd 1 = mat4Id ∧ pmColProd 2 = mat4NegId) ∧
    -- 4. State-independent noncontextual assignment impossibility
    (¬ ∃ v : Fin 3 → Fin 3 → ℤ,
      (∀ r c : Fin 3, v r c = 1 ∨ v r c = -1) ∧
      v 0 0 * v 0 1 * v 0 2 = 1 ∧
      v 1 0 * v 1 1 * v 1 2 = 1 ∧
      v 2 0 * v 2 1 * v 2 2 = 1 ∧
      v 0 0 * v 1 0 * v 2 0 = 1 ∧
      v 0 1 * v 1 1 * v 2 1 = 1 ∧
      v 0 2 * v 1 2 * v 2 2 = -1) ∧
    -- 5. Quantitative Peres-Mermin classical upper bound <= 4 (vs quantum 6)
    (∀ v : Fin 3 → Fin 3 → ℤ,
      (∀ r c : Fin 3, v r c = 1 ∨ v r c = -1) →
      pmClassicalScore v ≤ 4) := by
  refine ⟨by decide, by decide, by decide,
          ⟨by decide, by decide, by decide, by decide, by decide, by decide⟩,
          ?_, ?_⟩
  · rintro ⟨v, _, hr0, hr1, hr2, hc0, hc1, hc2⟩
    have hrow : (v 0 0 * v 0 1 * v 0 2) * (v 1 0 * v 1 1 * v 1 2) * (v 2 0 * v 2 1 * v 2 2) = 1 := by
      rw [hr0, hr1, hr2]; norm_num
    have hcol : (v 0 0 * v 1 0 * v 2 0) * (v 0 1 * v 1 1 * v 2 1) * (v 0 2 * v 1 2 * v 2 2) = -1 := by
      rw [hc0, hc1, hc2]; norm_num
    have hsame :
        (v 0 0 * v 0 1 * v 0 2) * (v 1 0 * v 1 1 * v 1 2) * (v 2 0 * v 2 1 * v 2 2) =
        (v 0 0 * v 1 0 * v 2 0) * (v 0 1 * v 1 1 * v 2 1) * (v 0 2 * v 1 2 * v 2 2) := by
      ring
    linarith
  · intro v hv
    have hsq : ∀ r c : Fin 3, v r c * v r c = 1 := by
      intro r c
      rcases hv r c with h | h <;> rw [h] <;> norm_num
    set r0 := v 0 0 * v 0 1 * v 0 2
    set r1 := v 1 0 * v 1 1 * v 1 2
    set r2 := v 2 0 * v 2 1 * v 2 2
    set c0 := v 0 0 * v 1 0 * v 2 0
    set c1 := v 0 1 * v 1 1 * v 2 1
    set c2 := v 0 2 * v 1 2 * v 2 2
    have hr0 := pm_triple_pm1 (hv 0 0) (hv 0 1) (hv 0 2)
    have hr1 := pm_triple_pm1 (hv 1 0) (hv 1 1) (hv 1 2)
    have hr2 := pm_triple_pm1 (hv 2 0) (hv 2 1) (hv 2 2)
    have hc0 := pm_triple_pm1 (hv 0 0) (hv 1 0) (hv 2 0)
    have hc1 := pm_triple_pm1 (hv 0 1) (hv 1 1) (hv 2 1)
    have hc2_neg : -c2 = 1 ∨ -c2 = -1 := by
      rcases pm_triple_pm1 (hv 0 2) (hv 1 2) (hv 2 2) with h | h
      · right; simp only [c2, h]
      · left; simp only [c2, h]; norm_num
    have hprod : r0 * r1 * r2 * c0 * c1 * (-c2) = -1 := by
      have hall : r0 * r1 * r2 * c0 * c1 * c2 =
          (v 0 0 * v 0 0) * (v 0 1 * v 0 1) * (v 0 2 * v 0 2) *
          (v 1 0 * v 1 0) * (v 1 1 * v 1 1) * (v 1 2 * v 1 2) *
          (v 2 0 * v 2 0) * (v 2 1 * v 2 1) * (v 2 2 * v 2 2) := by
        simp only [r0, r1, r2, c0, c1, c2]; ring
      have h1 : r0 * r1 * r2 * c0 * c1 * c2 = 1 := by
        rw [hall, hsq 0 0, hsq 0 1, hsq 0 2, hsq 1 0, hsq 1 1, hsq 1 2,
            hsq 2 0, hsq 2 1, hsq 2 2]
        norm_num
      linarith
    have hsum := pm_six_signs_sum_le_four hr0 hr1 hr2 hc0 hc1 hc2_neg hprod
    unfold pmClassicalScore
    linarith

/-! ## Section 2: Cabello-Estebaranz-Garcia-Alcaine 18-Ray `D_4` Kochen-Specker Obstruction -/

/-- Exact integer 4-vector in `Z^4`. -/
structure Vec4Z where
  x0 : ℤ
  x1 : ℤ
  x2 : ℤ
  x3 : ℤ
  deriving DecidableEq, Repr

/-- Euclidean dot product on `Z^4`. -/
def vec4Dot (u v : Vec4Z) : ℤ :=
  u.x0 * v.x0 + u.x1 * v.x1 + u.x2 * v.x2 + u.x3 * v.x3

/-- Exact 18-ray Cabello-Estebaranz-Garcia-Alcaine Kochen-Specker set in `Z^4`:
    - Rays `3..11` (9 rays) are primal `D_4` 24-cell roots with `dot(v, v) = 2`.
    - Rays `0..2` and `12..17` (9 rays) are dual 24-cell (`2 * D_4*`) vertices with `dot(v, v) = 4`
      (where rays `0..2` are the `2x` rescaled coordinate axes `(0,0,0,2), (0,0,2,0), (0,2,0,0)` so
      all 9 dual 24-cell vertices share uniform squared norm `4`). -/
def cabelloRay (r : Fin 18) : Vec4Z :=
  match r.val with
  | 0  => ⟨ 0,  0,  0,  2⟩
  | 1  => ⟨ 0,  0,  2,  0⟩
  | 2  => ⟨ 0,  2,  0,  0⟩
  | 3  => ⟨ 1,  1,  0,  0⟩
  | 4  => ⟨ 1, -1,  0,  0⟩
  | 5  => ⟨ 1,  0,  1,  0⟩
  | 6  => ⟨ 1,  0, -1,  0⟩
  | 7  => ⟨ 1,  0,  0,  1⟩
  | 8  => ⟨ 1,  0,  0, -1⟩
  | 9  => ⟨ 0,  0,  1,  1⟩
  | 10 => ⟨ 0,  1,  0, -1⟩
  | 11 => ⟨ 0,  1, -1,  0⟩
  | 12 => ⟨ 1, -1,  1, -1⟩
  | 13 => ⟨ 1, -1, -1,  1⟩
  | 14 => ⟨ 1,  1,  1,  1⟩
  | 15 => ⟨ 1,  1, -1,  1⟩
  | 16 => ⟨ 1,  1,  1, -1⟩
  | _  => ⟨-1,  1,  1,  1⟩

/-- The 9 pairwise orthogonal tetrads of the Cabello 18-ray KS set. -/
def cabelloTetrad (t : Fin 9) (k : Fin 4) : Fin 18 :=
  match t.val, k.val with
  | 0, 0 => 0  | 0, 1 => 1  | 0, 2 => 3  | 0, 3 => 4
  | 1, 0 => 0  | 1, 1 => 2  | 1, 2 => 5  | 1, 3 => 6
  | 2, 0 => 12 | 2, 1 => 13 | 2, 2 => 3  | 2, 3 => 9
  | 3, 0 => 12 | 3, 1 => 14 | 3, 2 => 6  | 3, 3 => 10
  | 4, 0 => 1  | 4, 1 => 2  | 4, 2 => 7  | 4, 3 => 8
  | 5, 0 => 13 | 5, 1 => 14 | 5, 2 => 8  | 5, 3 => 11
  | 6, 0 => 15 | 6, 1 => 16 | 6, 2 => 4  | 6, 3 => 9
  | 7, 0 => 15 | 7, 1 => 17 | 7, 2 => 5  | 7, 3 => 10
  | _, 0 => 16 | _, 1 => 17 | _, 2 => 7  | _, _ => 11

/-- Multiplicity of ray `r` across all `(t, k) : Fin 9 x Fin 4` tetrad slots. -/
def cabelloRayMultiplicity (r : Fin 18) : ℕ :=
  ∑ t : Fin 9, ∑ k : Fin 4, if cabelloTetrad t k = r then 1 else 0

/-- Helper: double-counting identity over the 9 Cabello tetrads and 18 rays. -/
-- [helper]
private theorem cabello_double_count (c : Fin 18 → ℕ) :
    (∑ t : Fin 9, ∑ k : Fin 4, c (cabelloTetrad t k)) = 2 * ∑ r : Fin 18, c r := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, Fin.isValue, add_zero]
  change (c 0 + (c 1 + (c 3 + c 4))) +
         ((c 0 + (c 2 + (c 5 + c 6))) +
         ((c 12 + (c 13 + (c 3 + c 9))) +
         ((c 12 + (c 14 + (c 6 + c 10))) +
         ((c 1 + (c 2 + (c 7 + c 8))) +
         ((c 13 + (c 14 + (c 8 + c 11))) +
         ((c 15 + (c 16 + (c 4 + c 9))) +
         ((c 15 + (c 17 + (c 5 + c 10))) +
          (c 16 + (c 17 + (c 7 + c 11)))))))))) =
         2 * (c 0 + (c 1 + (c 2 + (c 3 + (c 4 + (c 5 + (c 6 + (c 7 + (c 8 +
             (c 9 + (c 10 + (c 11 + (c 12 + (c 13 + (c 14 + (c 15 + (c 16 + c 17)))))))))))))))))
  ring

/-- Theorem 2 (Cabello-Estebaranz-Garcia-Alcaine 18-Ray `D_4` Kochen-Specker Obstruction):
    1. Every ray in `cabelloRay` is nonzero with squared norm in `{2, 4}` (9 `D_4` 24-cell roots
       with `norm^2 = 2` and 9 dual 24-cell vertices with `norm^2 = 4`).
    2. Every one of the 9 tetrads consists of 4 pairwise orthogonal vectors in `Z^4`.
    3. Every ray appears with exact multiplicity `2` across the 9 tetrads, yielding the exact
       double-counting identity `sum_t sum_k c(tetrad t k) = 2 * sum_r c r`.
    4. Parity obstruction (`2 * sum c r = 9`, impossible over `N`): no Kochen-Specker coloring
       `c : Fin 18 -> N` taking values in `{0, 1}` assigns sum `= 1` to every orthogonal tetrad. -/
theorem thm_qcnb_cabello_18ray_d4_kochen_specker_obstruction :
    -- 1. All 18 rays have norm^2 in {2, 4} (9 primal D_4 roots, 9 dual 24-cell vertices)
    ((∀ r : Fin 18, vec4Dot (cabelloRay r) (cabelloRay r) = 2 ∨
                    vec4Dot (cabelloRay r) (cabelloRay r) = 4) ∧
     (∑ r : Fin 18, if vec4Dot (cabelloRay r) (cabelloRay r) = 2 then (1 : ℕ) else 0) = 9 ∧
     (∑ r : Fin 18, if vec4Dot (cabelloRay r) (cabelloRay r) = 4 then (1 : ℕ) else 0) = 9) ∧
    -- 2. All 9 tetrads are pairwise orthogonal in Z^4
    (∀ t : Fin 9, ∀ j k : Fin 4, j ≠ k →
      vec4Dot (cabelloRay (cabelloTetrad t j)) (cabelloRay (cabelloTetrad t k)) = 0) ∧
    -- 3. Every ray appears in exact multiplicity 2 across the 9 tetrads
    ((∀ r : Fin 18, cabelloRayMultiplicity r = 2) ∧
     (∀ c : Fin 18 → ℕ, (∑ t : Fin 9, ∑ k : Fin 4, c (cabelloTetrad t k)) = 2 * ∑ r : Fin 18, c r)) ∧
    -- 4. Impossibility of any Kochen-Specker {0, 1} coloring assigning sum = 1 to all 9 tetrads
    (¬ ∃ c : Fin 18 → ℕ,
      (∀ r : Fin 18, c r = 0 ∨ c r = 1) ∧
      ∀ t : Fin 9, (∑ k : Fin 4, c (cabelloTetrad t k)) = 1) := by
  refine ⟨⟨by decide, by decide, by decide⟩, by decide, ⟨by decide, cabello_double_count⟩, ?_⟩
  rintro ⟨c, _, htet⟩
  have hsum_left : (∑ t : Fin 9, ∑ k : Fin 4, c (cabelloTetrad t k)) = 9 := by
    have hconst : (∑ t : Fin 9, ∑ k : Fin 4, c (cabelloTetrad t k)) = ∑ _t : Fin 9, (1 : ℕ) :=
      Finset.sum_congr rfl (fun t _ => htet t)
    rw [hconst, Finset.sum_const, Finset.card_univ, Fintype.card_fin]
    norm_num
  have hdc := cabello_double_count c
  omega

/-! ## Section 3: Standalone Unitary No-Cloning & No-Deleting Theorems -/

/-- Complex Hermitian inner product `<u, v> = sum_k conj(u k) * v k` on any finite index type. -/
noncomputable def cInner {α : Type} [Fintype α] (u v : α → ℂ) : ℂ :=
  ∑ k : α, starRingEnd ℂ (u k) * v k

/-- Kronecker tensor product `(u ⊗ v)(a, b) = u a * v b` on finite-dimensional complex spaces. -/
def kron {α β : Type} (u : α → ℂ) (v : β → ℂ) : α × β → ℂ :=
  fun p => u p.1 * v p.2

/-- Exact multiplicativity of the complex inner product under tensor product:
    `<u1 ⊗ v1, u2 ⊗ v2> = <u1, u2> * <v1, v2>`. -/
-- [helper]
theorem cInner_kron {α β : Type} [Fintype α] [Fintype β]
    (u1 u2 : α → ℂ) (v1 v2 : β → ℂ) :
    cInner (kron u1 v1) (kron u2 v2) = cInner u1 u2 * cInner v1 v2 := by
  unfold cInner kron
  rw [Fintype.sum_prod_type, Finset.sum_mul_sum]
  refine Finset.sum_congr rfl (fun a _ => ?_)
  refine Finset.sum_congr rfl (fun b _ => ?_)
  rw [map_mul]
  ring

/-- Exact primitive cube root of unity `omega = zeta_9^3 = -1/2 + i sqrt(3)/2` inside `Z[zeta_9][1/6]`. -/
noncomputable def omegaZ9 : ℂ :=
  ⟨-(1 / 2 : ℝ), Real.sqrt 3 / 2⟩

/-- Exact `Z[zeta_9][1/6]` half-coin amplitudes `a = (2 + omega)/2` and `b = -omega/2`. -/
noncomputable def halfCoinA : ℂ := (2 + omegaZ9) / 2
noncomputable def halfCoinB : ℂ := -omegaZ9 / 2

/-- Helper: exact squared norms `|halfCoinA|^2 = 3/4` and `|halfCoinB|^2 = 1/4`. -/
-- [helper]
theorem halfCoin_norms :
    omegaZ9 ^ 2 + omegaZ9 + 1 = 0 ∧
    Complex.normSq halfCoinA = 3 / 4 ∧
    Complex.normSq halfCoinB = 1 / 4 ∧
    Complex.normSq halfCoinA + Complex.normSq halfCoinB = 1 := by
  have hs : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold omegaZ9
    apply Complex.ext
    · simp only [sq, Complex.add_re, Complex.mul_re, Complex.one_re, Complex.zero_re]
      nlinarith
    · simp only [sq, Complex.add_im, Complex.mul_im, Complex.one_im, Complex.zero_im]
      ring
  · unfold halfCoinA omegaZ9
    simp only [Complex.normSq_apply]
    norm_num
    nlinarith
  · unfold halfCoinB omegaZ9
    simp only [Complex.normSq_apply]
    norm_num
    nlinarith
  · unfold halfCoinA halfCoinB omegaZ9
    simp only [Complex.normSq_apply]
    norm_num
    nlinarith

/-- Explicit normalized `Z[zeta_9][1/6]` qutrit half-coin pair in `C^3` with exact inner product `3/4`. -/
noncomputable def halfCoinQutrit0 : Fin 3 → ℂ := fun k =>
  match k.val with
  | 0 => halfCoinA
  | 1 => halfCoinB
  | _ => 0

/-- Second normalized `Z[zeta_9][1/6]` qutrit half-coin state in `C^3` sharing slot 0 with `halfCoinQutrit0`. -/
noncomputable def halfCoinQutrit1 : Fin 3 → ℂ := fun k =>
  match k.val with
  | 0 => halfCoinA
  | 1 => 0
  | _ => halfCoinB

/-- Helper: exact inner products of `(halfCoinQutrit0, halfCoinQutrit1)`: normalized and overlap `3/4`. -/
-- [helper]
theorem halfCoinQutrit_inners :
    cInner halfCoinQutrit0 halfCoinQutrit0 = 1 ∧
    cInner halfCoinQutrit1 halfCoinQutrit1 = 1 ∧
    cInner halfCoinQutrit0 halfCoinQutrit1 = (3 / 4 : ℂ) := by
  have hA : starRingEnd ℂ halfCoinA * halfCoinA = (3 / 4 : ℂ) := by
    rw [mul_comm, Complex.mul_conj, halfCoin_norms.2.1]
    push_cast; rfl
  have hB : starRingEnd ℂ halfCoinB * halfCoinB = (1 / 4 : ℂ) := by
    rw [mul_comm, Complex.mul_conj, halfCoin_norms.2.2.1]
    push_cast; rfl
  refine ⟨?_, ?_, ?_⟩
  · unfold cInner halfCoinQutrit0
    rw [Fin.sum_univ_three]
    simp only [Fin.isValue, Fin.val_zero, Fin.val_one, Fin.val_two, map_zero, zero_mul, add_zero]
    rw [hA, hB]
    norm_num
  · unfold cInner halfCoinQutrit1
    rw [Fin.sum_univ_three]
    simp only [Fin.isValue, Fin.val_zero, Fin.val_one, Fin.val_two, map_zero, zero_mul, add_zero]
    rw [hA, hB]
    norm_num
  · unfold cInner halfCoinQutrit0 halfCoinQutrit1
    rw [Fin.sum_univ_three]
    simp only [Fin.isValue, Fin.val_zero, Fin.val_one, Fin.val_two, map_zero, mul_zero, zero_mul, add_zero]
    exact hA

/-- Theorem 3 (Standalone Unitary No-Cloning & No-Deleting over Finite-Dimensional Complex Spaces):
    1. Unitary No-Cloning: if an inner-product-preserving map `U` on `C^d ⊗ C^d` clones two states
       `psi, phi` using a normalized blank state `e` (`<e, e> = 1`), then `<psi, phi> = <psi, phi>^2`,
       forcing `<psi, phi> = 0` or `<psi, phi> = 1`.
    2. Unitary No-Deleting: if an inner-product-preserving map `U` on `C^d ⊗ C^d ⊗ C^a` deletes a
       copy of `psi, phi` into a normalized blank `e` with a state-independent normalized ancilla
       `aOut`, then `<psi, phi>^2 = <psi, phi>`, forcing `<psi, phi> = 0` or `<psi, phi> = 1`.
    3. Explicit Vibe `Z[zeta_9][1/6]` qutrit half-coin witness: `halfCoinQutrit0, halfCoinQutrit1`
       are normalized states in `C^3` with exact inner product `3/4 != 0, 1`, so no unitary cloner
       or state-independent deleter exists for this pair. -/
theorem thm_qcnb_unitary_no_cloning_and_no_deleting :
    -- 1. Standalone Unitary No-Cloning Theorem
    (∀ {d : ℕ} (U : (Fin d × Fin d → ℂ) → (Fin d × Fin d → ℂ))
      (ψ φ e : Fin d → ℂ),
      (∀ x y, cInner (U x) (U y) = cInner x y) →
      cInner e e = 1 →
      U (kron ψ e) = kron ψ ψ →
      U (kron φ e) = kron φ φ →
      cInner ψ φ = cInner ψ φ * cInner ψ φ ∧ (cInner ψ φ = 0 ∨ cInner ψ φ = 1)) ∧
    -- 2. Standalone Unitary No-Deleting Theorem (state-independent ancilla)
    (∀ {d a : ℕ} (U : ((Fin d × Fin d) × Fin a → ℂ) → ((Fin d × Fin d) × Fin a → ℂ))
      (ψ φ e : Fin d → ℂ) (a0 aOut : Fin a → ℂ),
      (∀ x y, cInner (U x) (U y) = cInner x y) →
      cInner e e = 1 →
      cInner a0 a0 = 1 →
      cInner aOut aOut = 1 →
      U (kron (kron ψ ψ) a0) = kron (kron ψ e) aOut →
      U (kron (kron φ φ) a0) = kron (kron φ e) aOut →
      cInner ψ φ * cInner ψ φ = cInner ψ φ ∧ (cInner ψ φ = 0 ∨ cInner ψ φ = 1)) ∧
    -- 3. Explicit Vibe Z[zeta_9][1/6] qutrit half-coin non-cloning/non-deleting witness
    (cInner halfCoinQutrit0 halfCoinQutrit0 = 1 ∧
     cInner halfCoinQutrit1 halfCoinQutrit1 = 1 ∧
     cInner halfCoinQutrit0 halfCoinQutrit1 = (3 / 4 : ℂ) ∧
     cInner halfCoinQutrit0 halfCoinQutrit1 ≠ 0 ∧
     cInner halfCoinQutrit0 halfCoinQutrit1 ≠ 1 ∧
     (∀ (U : (Fin 3 × Fin 3 → ℂ) → (Fin 3 × Fin 3 → ℂ)) (e : Fin 3 → ℂ),
       (∀ x y, cInner (U x) (U y) = cInner x y) →
       cInner e e = 1 →
       ¬ (U (kron halfCoinQutrit0 e) = kron halfCoinQutrit0 halfCoinQutrit0 ∧
          U (kron halfCoinQutrit1 e) = kron halfCoinQutrit1 halfCoinQutrit1))) := by
  have hClone :
      ∀ {d : ℕ} (U : (Fin d × Fin d → ℂ) → (Fin d × Fin d → ℂ))
        (ψ φ e : Fin d → ℂ),
        (∀ x y, cInner (U x) (U y) = cInner x y) →
        cInner e e = 1 →
        U (kron ψ e) = kron ψ ψ →
        U (kron φ e) = kron φ φ →
        cInner ψ φ = cInner ψ φ * cInner ψ φ ∧ (cInner ψ φ = 0 ∨ cInner ψ φ = 1) := by
    intro d U ψ φ e hiso he hψ hφ
    have hsq : cInner ψ φ = cInner ψ φ * cInner ψ φ := by
      calc
        cInner ψ φ = cInner ψ φ * cInner e e := by rw [he, mul_one]
        _ = cInner (kron ψ e) (kron φ e) := (cInner_kron ψ φ e e).symm
        _ = cInner (U (kron ψ e)) (U (kron φ e)) := (hiso _ _).symm
        _ = cInner (kron ψ ψ) (kron φ φ) := by rw [hψ, hφ]
        _ = cInner ψ φ * cInner ψ φ := cInner_kron ψ φ ψ φ
    have hfac : cInner ψ φ * (cInner ψ φ - 1) = 0 := by
      calc
        cInner ψ φ * (cInner ψ φ - 1) = cInner ψ φ * cInner ψ φ - cInner ψ φ := by ring
        _ = 0 := sub_eq_zero.mpr hsq.symm
    rcases mul_eq_zero.mp hfac with h0 | h1
    · exact ⟨hsq, Or.inl h0⟩
    · exact ⟨hsq, Or.inr (sub_eq_zero.mp h1)⟩
  refine ⟨hClone, ?_, ?_⟩
  · -- Part 2: Unitary No-Deleting
    intro d a U ψ φ e a0 aOut hiso he ha0 haOut hψ hφ
    have hsq : cInner ψ φ * cInner ψ φ = cInner ψ φ := by
      calc
        cInner ψ φ * cInner ψ φ
            = (cInner ψ φ * cInner ψ φ) * cInner a0 a0 := by rw [ha0, mul_one]
        _ = cInner (kron ψ ψ) (kron φ φ) * cInner a0 a0 := by rw [cInner_kron]
        _ = cInner (kron (kron ψ ψ) a0) (kron (kron φ φ) a0) := (cInner_kron _ _ _ _).symm
        _ = cInner (U (kron (kron ψ ψ) a0)) (U (kron (kron φ φ) a0)) := (hiso _ _).symm
        _ = cInner (kron (kron ψ e) aOut) (kron (kron φ e) aOut) := by rw [hψ, hφ]
        _ = cInner (kron ψ e) (kron φ e) * cInner aOut aOut := cInner_kron _ _ _ _
        _ = (cInner ψ φ * cInner e e) * cInner aOut aOut := by rw [cInner_kron]
        _ = cInner ψ φ := by rw [he, haOut, mul_one, mul_one]
    have hfac : cInner ψ φ * (cInner ψ φ - 1) = 0 := by
      calc
        cInner ψ φ * (cInner ψ φ - 1) = cInner ψ φ * cInner ψ φ - cInner ψ φ := by ring
        _ = 0 := sub_eq_zero.mpr hsq
    rcases mul_eq_zero.mp hfac with h0 | h1
    · exact ⟨hsq, Or.inl h0⟩
    · exact ⟨hsq, Or.inr (sub_eq_zero.mp h1)⟩
  · -- Part 3: Concrete Vibe Z[zeta_9][1/6] qutrit half-coin witness
    have hin := halfCoinQutrit_inners
    have hne0 : (3 / 4 : ℂ) ≠ 0 := by norm_num
    have hne1 : (3 / 4 : ℂ) ≠ 1 := by norm_num
    refine ⟨hin.1, hin.2.1, hin.2.2, hin.2.2 ▸ hne0, hin.2.2 ▸ hne1, ?_⟩
    rintro U e hiso he ⟨h0, h1⟩
    have hdisj := (hClone U halfCoinQutrit0 halfCoinQutrit1 e hiso he h0 h1).2
    rw [hin.2.2] at hdisj
    rcases hdisj with h | h
    · exact hne0 h
    · exact hne1 h

/-! ## Section 4: Multipartite GPT Marginal Consistency Excludes `mu_sq` and Forces Born `q = 2` -/

/-- Local unitary action `(I_2 ⊗ U_B)` on a bipartite two-qubit state `psi : Fin 2 x Fin 2 -> C`. -/
def localBobAction (U : Fin 2 → Fin 2 → ℂ) (ψ : Fin 2 × Fin 2 → ℂ) : Fin 2 × Fin 2 → ℂ :=
  fun p => ∑ k : Fin 2, U p.2 k * ψ (p.1, k)

/-- Column-orthonormality condition `U^dagger U = I_2` for a `2 x 2` unitary matrix on Bob. -/
def isUnitary2 (U : Fin 2 → Fin 2 → ℂ) : Prop :=
  ∀ j k : Fin 2, (∑ b : Fin 2, starRingEnd ℂ (U b j) * U b k) = if j = k then 1 else 0

/-- Born `q = 2` Alice marginal `P_A(a | U_B) = sum_b |(I ⊗ U_B) psi (a, b)|^2`. -/
noncomputable def bornAliceMarginal (ψ : Fin 2 × Fin 2 → ℂ) (a : Fin 2) : ℝ :=
  ∑ b : Fin 2, Complex.normSq (ψ (a, b))

/-- Exact `Z[zeta_9][1/6]` bipartite half-coin state:
    `|Psi_hc> = a |0>_A ⊗ (a |0>_B + b |1>_B) + b |1>_A ⊗ |0>_B`
    where `a = halfCoinA, b = halfCoinB` (`|a|^2 = 3/4, |b|^2 = 1/4`). -/
noncomputable def halfCoinBipartite : Fin 2 × Fin 2 → ℂ := fun p =>
  match p.1.val, p.2.val with
  | 0, 0 => halfCoinA * halfCoinA
  | 0, 1 => halfCoinA * halfCoinB
  | 1, 0 => halfCoinB
  | _, _ => 0

/-- Bob's exact `Z[zeta_9][1/6]` local unitary `U_hc^dagger` mapping `a|0> + b|1>` to `|0>`. -/
noncomputable def halfCoinBobUnitaryDag : Fin 2 → Fin 2 → ℂ := fun i j =>
  match i.val, j.val with
  | 0, 0 => starRingEnd ℂ halfCoinA
  | 0, 1 => starRingEnd ℂ halfCoinB
  | 1, 0 => -halfCoinB
  | _, _ => halfCoinA

/-- Helper: `halfCoinBobUnitaryDag` satisfies exact `2 x 2` unitarity `U^dagger U = I_2`. -/
-- [helper]
theorem halfCoinBobUnitaryDag_isUnitary : isUnitary2 halfCoinBobUnitaryDag := by
  intro j k
  have hA : starRingEnd ℂ halfCoinA * halfCoinA = (3 / 4 : ℂ) := by
    rw [mul_comm, Complex.mul_conj, halfCoin_norms.2.1]; push_cast; rfl
  have hB : starRingEnd ℂ halfCoinB * halfCoinB = (1 / 4 : ℂ) := by
    rw [mul_comm, Complex.mul_conj, halfCoin_norms.2.2.1]; push_cast; rfl
  fin_cases j <;> fin_cases k <;>
    simp only [halfCoinBobUnitaryDag, Fin.sum_univ_two, Fin.isValue, Fin.val_zero, Fin.val_one,
               map_neg, RingHomCompTriple.comp_apply, RingHom.id_apply,
               neg_mul, mul_neg, neg_neg, ite_true, ite_false,
               Fin.zero_eta, Fin.mk_one, Fin.reduceEq]
  · calc
      halfCoinA * starRingEnd ℂ halfCoinA + starRingEnd ℂ halfCoinB * halfCoinB
          = starRingEnd ℂ halfCoinA * halfCoinA + starRingEnd ℂ halfCoinB * halfCoinB := by ring
      _ = (3 / 4 : ℂ) + (1 / 4 : ℂ) := by rw [hA, hB]
      _ = 1 := by norm_num
  · ring
  · ring
  · calc
      halfCoinB * starRingEnd ℂ halfCoinB + starRingEnd ℂ halfCoinA * halfCoinA
          = starRingEnd ℂ halfCoinB * halfCoinB + starRingEnd ℂ halfCoinA * halfCoinA := by ring
      _ = (1 / 4 : ℂ) + (3 / 4 : ℂ) := by rw [hA, hB]
      _ = 1 := by norm_num

/-- Helper: universal Born `q = 2` bipartite 1-hop no-signaling and marginal consistency for ALL
    bipartite states `psi` and ALL `2 x 2` local unitaries `U` on Bob. -/
-- [helper]
theorem born_q2_universal_no_signaling (ψ : Fin 2 × Fin 2 → ℂ) (U : Fin 2 → Fin 2 → ℂ)
    (hU : isUnitary2 U) (a : Fin 2) :
    bornAliceMarginal (localBobAction U ψ) a = bornAliceMarginal ψ a := by
  have hC : (bornAliceMarginal (localBobAction U ψ) a : ℂ) = (bornAliceMarginal ψ a : ℂ) := by
    unfold bornAliceMarginal localBobAction
    rw [Complex.ofReal_sum, Complex.ofReal_sum]
    have hnorm : ∀ z : ℂ, (Complex.normSq z : ℂ) = starRingEnd ℂ z * z := by
      intro z; rw [mul_comm, Complex.mul_conj]
    simp_rw [hnorm, map_sum, map_mul]
    calc
      ∑ b : Fin 2, (∑ j : Fin 2, starRingEnd ℂ (U b j) * starRingEnd ℂ (ψ (a, j))) *
          (∑ k : Fin 2, U b k * ψ (a, k))
          = ∑ b : Fin 2, ∑ j : Fin 2, ∑ k : Fin 2,
              (starRingEnd ℂ (U b j) * U b k) * (starRingEnd ℂ (ψ (a, j)) * ψ (a, k)) := by
            refine Finset.sum_congr rfl (fun b _ => ?_)
            rw [Finset.sum_mul]
            refine Finset.sum_congr rfl (fun j _ => ?_)
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl (fun k _ => by ring)
      _ = ∑ j : Fin 2, ∑ k : Fin 2,
            (∑ b : Fin 2, starRingEnd ℂ (U b j) * U b k) *
              (starRingEnd ℂ (ψ (a, j)) * ψ (a, k)) := by
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl (fun j _ => ?_)
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl (fun k _ => ?_)
            rw [← Finset.sum_mul]
      _ = ∑ j : Fin 2, ∑ k : Fin 2,
            (if j = k then (1 : ℂ) else 0) * (starRingEnd ℂ (ψ (a, j)) * ψ (a, k)) := by
            refine Finset.sum_congr rfl (fun j _ => Finset.sum_congr rfl (fun k _ => ?_))
            rw [hU j k]
      _ = ∑ j : Fin 2, starRingEnd ℂ (ψ (a, j)) * ψ (a, j) := by
            refine Finset.sum_congr rfl (fun j _ => ?_)
            simp
  exact Complex.ofReal_injective hC

/-- Power-law `L^q` (`q : R`) Alice `0`-marginal on `halfCoinBipartite` when Bob measures `I_2`. -/
noncomputable def lqAliceMarginalBobI (q : ℝ) : ℝ :=
  let a := Real.sqrt 3 / 2
  let b := (1 / 2 : ℝ)
  let wa := Real.exp (q * Real.log a)
  let wb := Real.exp (q * Real.log b)
  (wa * (wa + wb)) / (wa * (wa + wb) + wb)

/-- Power-law `L^q` (`q : R`) Alice `0`-marginal on `halfCoinBipartite` when Bob applies `U_hc^dagger`. -/
noncomputable def lqAliceMarginalBobRot (q : ℝ) : ℝ :=
  let a := Real.sqrt 3 / 2
  let b := (1 / 2 : ℝ)
  let wa := Real.exp (q * Real.log a)
  let wb := Real.exp (q * Real.log b)
  wa / (wa + wb * (wa + wb))

/-- Power-law `L^q` (`q : R`) Alice `0`-marginal on the Hadamard state
    `|Phi> = (1/sqrt 2) |0>|+> + (1/sqrt 2) |1>|0>` when Bob measures `Z` vs `X` (`H`). -/
noncomputable def lqHadamardMarginalZ (q : ℝ) : ℝ :=
  let wHalf := Real.exp (q * Real.log (1 / 2))
  let wInvSqrt2 := Real.exp (q * Real.log (1 / Real.sqrt 2))
  (2 * wHalf) / (2 * wHalf + wInvSqrt2)

noncomputable def lqHadamardMarginalX (q : ℝ) : ℝ :=
  let wHalf := Real.exp (q * Real.log (1 / 2))
  let wInvSqrt2 := Real.exp (q * Real.log (1 / Real.sqrt 2))
  wInvSqrt2 / (wInvSqrt2 + 2 * wHalf)

/-- Exact squared-Born (`mu_sq`, `q = 4`) Alice `0`-marginal from a bipartite state `psi : Fin 2 x Fin 2 -> C`. -/
noncomputable def muSqAliceMarginal0 (ψ : Fin 2 × Fin 2 → ℂ) : ℝ :=
  let w0 := (Complex.normSq (ψ (0, 0))) ^ 2 + (Complex.normSq (ψ (0, 1))) ^ 2
  let w1 := (Complex.normSq (ψ (1, 0))) ^ 2 + (Complex.normSq (ψ (1, 1))) ^ 2
  w0 / (w0 + w1)

/-- Helper: exact evaluation of `muSqAliceMarginal0` on `halfCoinBipartite` before and after Bob's
    local `Z[zeta_9][1/6]` unitary `halfCoinBobUnitaryDag`: `45/53` vs `72/77` (defect `351/4081`). -/
-- [helper]
theorem muSq_halfCoin_exact_marginals :
    muSqAliceMarginal0 halfCoinBipartite = 45 / 53 ∧
    muSqAliceMarginal0 (localBobAction halfCoinBobUnitaryDag halfCoinBipartite) = 72 / 77 ∧
    bornAliceMarginal halfCoinBipartite 0 = 3 / 4 ∧
    bornAliceMarginal (localBobAction halfCoinBobUnitaryDag halfCoinBipartite) 0 = 3 / 4 := by
  have hA : Complex.normSq halfCoinA = 3 / 4 := halfCoin_norms.2.1
  have hB : Complex.normSq halfCoinB = 1 / 4 := halfCoin_norms.2.2.1
  have hA_conj : starRingEnd ℂ halfCoinA * halfCoinA = (3 / 4 : ℂ) := by
    rw [mul_comm, Complex.mul_conj, hA]; push_cast; rfl
  have hB_conj : starRingEnd ℂ halfCoinB * halfCoinB = (1 / 4 : ℂ) := by
    rw [mul_comm, Complex.mul_conj, hB]; push_cast; rfl
  -- Compute entries of rotated state explicitly
  have hr00 : localBobAction halfCoinBobUnitaryDag halfCoinBipartite (0, 0) = halfCoinA := by
    unfold localBobAction halfCoinBobUnitaryDag halfCoinBipartite
    rw [Fin.sum_univ_two]
    simp only [Fin.isValue, Fin.val_zero, Fin.val_one]
    calc
      starRingEnd ℂ halfCoinA * (halfCoinA * halfCoinA) +
          starRingEnd ℂ halfCoinB * (halfCoinA * halfCoinB)
          = halfCoinA * (starRingEnd ℂ halfCoinA * halfCoinA +
              starRingEnd ℂ halfCoinB * halfCoinB) := by ring
      _ = halfCoinA * ((3 / 4 : ℂ) + (1 / 4 : ℂ)) := by rw [hA_conj, hB_conj]
      _ = halfCoinA := by norm_num
  have hr01 : localBobAction halfCoinBobUnitaryDag halfCoinBipartite (0, 1) = 0 := by
    unfold localBobAction halfCoinBobUnitaryDag halfCoinBipartite
    rw [Fin.sum_univ_two]
    simp only [Fin.isValue, Fin.val_zero, Fin.val_one]
    ring
  have hr10 : localBobAction halfCoinBobUnitaryDag halfCoinBipartite (1, 0) =
      starRingEnd ℂ halfCoinA * halfCoinB := by
    unfold localBobAction halfCoinBobUnitaryDag halfCoinBipartite
    rw [Fin.sum_univ_two]
    simp only [Fin.isValue, Fin.val_zero, Fin.val_one, mul_zero, add_zero]
  have hr11 : localBobAction halfCoinBobUnitaryDag halfCoinBipartite (1, 1) =
      -(halfCoinB * halfCoinB) := by
    unfold localBobAction halfCoinBobUnitaryDag halfCoinBipartite
    rw [Fin.sum_univ_two]
    simp only [Fin.isValue, Fin.val_zero, Fin.val_one, mul_zero, add_zero, neg_mul]
  have hBorn0 : bornAliceMarginal halfCoinBipartite 0 = 3 / 4 := by
    unfold bornAliceMarginal halfCoinBipartite
    rw [Fin.sum_univ_two]
    simp only [Fin.isValue, Fin.val_zero, Fin.val_one, map_mul, hA, hB]
    norm_num
  have hBornRot : bornAliceMarginal (localBobAction halfCoinBobUnitaryDag halfCoinBipartite) 0 = 3 / 4 := by
    rw [born_q2_universal_no_signaling halfCoinBipartite halfCoinBobUnitaryDag
          halfCoinBobUnitaryDag_isUnitary 0, hBorn0]
  refine ⟨?_, ?_, hBorn0, hBornRot⟩
  · unfold muSqAliceMarginal0 halfCoinBipartite
    simp only [Fin.isValue, Fin.val_zero, Fin.val_one, map_mul, map_zero, hA, hB]
    norm_num
  · unfold muSqAliceMarginal0
    rw [hr00, hr01, hr10, hr11]
    simp only [map_zero, Complex.normSq_neg, map_mul, Complex.normSq_conj, hA, hB]
    norm_num

/-- Theorem 4 (Multipartite GPT Marginal Consistency Excludes `mu_sq` and Uniquely Forces Born `q = 2`):
    1. Universal Born `q = 2` no-signaling: for EVERY bipartite two-qubit state `psi` and EVERY
       local `2 x 2` unitary `U` on Bob (`U^dagger U = I_2`), Alice's Born marginal
       `sum_b |(I ⊗ U) psi (a, b)|^2` is strictly invariant (`= sum_b |psi (a, b)|^2`).
    2. Exact rational closure of the single-party `mu_sq` (`q = 4`) countermodel on Vibe's
       `Z[zeta_9][1/6]` half-coin bipartite state `halfCoinBipartite`:
       - Born `q = 2` gives `3/4` identically under both `I_2` and `U_hc^dagger`;
       - `mu_sq` (`q = 4`) gives `45/53` under `I_2` vs `72/77` under `U_hc^dagger`, breaking
         multipartite marginal consistency with exact rational defect `72/77 - 45/53 = 351/4081 != 0`.
    3. Exact rational Hadamard-rotation defect for `mu_sq` (`q = 4`): on `|Phi> = (1/sqrt 2)(|0>|+> + |1>|0>)`,
       `lqHadamardMarginalZ 4 = 1/3` vs `lqHadamardMarginalX 4 = 2/3` (defect `1/3 != 0`), while
       `lqHadamardMarginalZ 2 = 1/2 = lqHadamardMarginalX 2`.
    4. Strict `L^q` uniqueness over ALL `q : R`: bipartite marginal consistency on Vibe's
       `Z[zeta_9][1/6]` half-coin state holds if and only if `q = 2` (`lqAliceMarginalBobI q = lqAliceMarginalBobRot q <-> q = 2`). -/
theorem thm_qcnb_multipartite_gpt_marginal_consistency_excludes_mu_sq :
    -- 1. Universal Born q = 2 1-hop no-signaling and marginal consistency
    (∀ (ψ : Fin 2 × Fin 2 → ℂ) (U : Fin 2 → Fin 2 → ℂ),
      isUnitary2 U → ∀ a : Fin 2,
      bornAliceMarginal (localBobAction U ψ) a = bornAliceMarginal ψ a) ∧
    -- 2. Exact rational mu_sq (q = 4) violation on Vibe's Z[zeta_9][1/6] half-coin state
    (isUnitary2 halfCoinBobUnitaryDag ∧
     bornAliceMarginal halfCoinBipartite 0 = 3 / 4 ∧
     bornAliceMarginal (localBobAction halfCoinBobUnitaryDag halfCoinBipartite) 0 = 3 / 4 ∧
     muSqAliceMarginal0 halfCoinBipartite = 45 / 53 ∧
     muSqAliceMarginal0 (localBobAction halfCoinBobUnitaryDag halfCoinBipartite) = 72 / 77 ∧
     muSqAliceMarginal0 (localBobAction halfCoinBobUnitaryDag halfCoinBipartite) -
       muSqAliceMarginal0 halfCoinBipartite = 351 / 4081 ∧
     muSqAliceMarginal0 (localBobAction halfCoinBobUnitaryDag halfCoinBipartite) ≠
       muSqAliceMarginal0 halfCoinBipartite) ∧
    -- 3. Exact rational Hadamard rotation defect for mu_sq (q = 4): 2/3 - 1/3 = 1/3 != 0
    (lqHadamardMarginalZ 2 = 1 / 2 ∧
     lqHadamardMarginalX 2 = 1 / 2 ∧
     lqHadamardMarginalZ 4 = 1 / 3 ∧
     lqHadamardMarginalX 4 = 2 / 3 ∧
     lqHadamardMarginalX 4 - lqHadamardMarginalZ 4 = 1 / 3) ∧
    -- 4. Strict L^q uniqueness over all real q: marginal consistency on half-coin <-> q = 2
    (∀ q : ℝ, lqAliceMarginalBobI q = lqAliceMarginalBobRot q ↔ q = 2) := by
  refine ⟨born_q2_universal_no_signaling, ?_, ?_, ?_⟩
  · -- Part 2: Exact rational mu_sq violation on halfCoinBipartite
    have hm := muSq_halfCoin_exact_marginals
    refine ⟨halfCoinBobUnitaryDag_isUnitary, hm.2.2.1, hm.2.2.2, hm.1, hm.2.1, ?_, ?_⟩
    · rw [hm.1, hm.2.1]; norm_num
    · rw [hm.1, hm.2.1]; norm_num
  · -- Part 3: Hadamard rotation witness (q = 2 vs q = 4)
    have hHalfPos : (0 : ℝ) < 1 / 2 := by norm_num
    have hInvS2Pos : (0 : ℝ) < 1 / Real.sqrt 2 := by positivity
    have hS2sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hInvS2_2 : Real.exp (2 * Real.log (1 / Real.sqrt 2)) = 1 / 2 := by
      have h1 : Real.exp (2 * Real.log (1 / Real.sqrt 2)) = (1 / Real.sqrt 2) ^ 2 := by
        rw [show (2 : ℝ) * Real.log (1 / Real.sqrt 2) = ((2 : ℕ) : ℝ) * Real.log (1 / Real.sqrt 2) by norm_num,
            Real.exp_nat_mul, Real.exp_log hInvS2Pos]
      rw [h1, div_pow, one_pow, hS2sq]
    have hHalf_2 : Real.exp (2 * Real.log (1 / 2)) = 1 / 4 := by
      have h1 : Real.exp (2 * Real.log (1 / 2)) = (1 / 2 : ℝ) ^ 2 := by
        rw [show (2 : ℝ) * Real.log (1 / 2) = ((2 : ℕ) : ℝ) * Real.log (1 / 2) by norm_num,
            Real.exp_nat_mul, Real.exp_log hHalfPos]
      rw [h1]; norm_num
    have hInvS2_4 : Real.exp (4 * Real.log (1 / Real.sqrt 2)) = 1 / 4 := by
      have h1 : Real.exp (4 * Real.log (1 / Real.sqrt 2)) = (1 / Real.sqrt 2) ^ 4 := by
        rw [show (4 : ℝ) * Real.log (1 / Real.sqrt 2) = ((4 : ℕ) : ℝ) * Real.log (1 / Real.sqrt 2) by norm_num,
            Real.exp_nat_mul, Real.exp_log hInvS2Pos]
      rw [h1, show (1 / Real.sqrt 2) ^ 4 = ((1 / Real.sqrt 2) ^ 2) ^ 2 by ring,
          div_pow, one_pow, hS2sq]
      norm_num
    have hHalf_4 : Real.exp (4 * Real.log (1 / 2)) = 1 / 16 := by
      have h1 : Real.exp (4 * Real.log (1 / 2)) = (1 / 2 : ℝ) ^ 4 := by
        rw [show (4 : ℝ) * Real.log (1 / 2) = ((4 : ℕ) : ℝ) * Real.log (1 / 2) by norm_num,
            Real.exp_nat_mul, Real.exp_log hHalfPos]
      rw [h1]; norm_num
    unfold lqHadamardMarginalZ lqHadamardMarginalX
    dsimp only
    rw [hHalf_2, hInvS2_2, hHalf_4, hInvS2_4]
    norm_num
  · -- Part 4: Strict L^q uniqueness q = 2 via strict monotonicity of (sqrt 3 / 2)^q + (1/2)^q
    intro q
    unfold lqAliceMarginalBobI lqAliceMarginalBobRot
    dsimp only
    set r1 : ℝ := Real.sqrt 3 / 2
    set r2 : ℝ := 1 / 2
    set wa : ℝ := Real.exp (q * Real.log r1)
    set wb : ℝ := Real.exp (q * Real.log r2)
    have hwa_pos : 0 < wa := Real.exp_pos _
    have hwb_pos : 0 < wb := Real.exp_pos _
    have hsum_pos : 0 < wa + wb := by linarith
    have hd1_pos : 0 < wa * (wa + wb) + wb := by positivity
    have hd2_pos : 0 < wa + wb * (wa + wb) := by positivity
    have hr1_pos : 0 < r1 := by positivity
    have hr2_pos : 0 < r2 := by norm_num
    have hr1_lt1 : r1 < 1 := by
      have hs3 : Real.sqrt 3 < 2 := by
        rw [Real.sqrt_lt' (by norm_num)]
        norm_num
      change Real.sqrt 3 / 2 < 1
      linarith
    have hr2_lt1 : r2 < 1 := by norm_num
    have hlog1_neg : Real.log r1 < 0 := Real.log_neg hr1_pos hr1_lt1
    have hlog2_neg : Real.log r2 < 0 := Real.log_neg hr2_pos hr2_lt1
    have hval2 : Real.exp (2 * Real.log r1) + Real.exp (2 * Real.log r2) = 1 := by
      have h1 : Real.exp (2 * Real.log r1) = r1 ^ 2 := by
        rw [show (2 : ℝ) * Real.log r1 = ((2 : ℕ) : ℝ) * Real.log r1 by norm_num,
            Real.exp_nat_mul, Real.exp_log hr1_pos]
      have h2 : Real.exp (2 * Real.log r2) = r2 ^ 2 := by
        rw [show (2 : ℝ) * Real.log r2 = ((2 : ℕ) : ℝ) * Real.log r2 by norm_num,
            Real.exp_nat_mul, Real.exp_log hr2_pos]
      rw [h1, h2]
      change (Real.sqrt 3 / 2) ^ 2 + (1 / 2 : ℝ) ^ 2 = 1
      rw [div_pow, Real.sq_sqrt (by norm_num)]
      norm_num
    -- First show equality of fractions <-> (wa + wb) = 1
    have hfrac_iff : (wa * (wa + wb)) / (wa * (wa + wb) + wb) = wa / (wa + wb * (wa + wb)) ↔
        wa + wb = 1 := by
      rw [div_eq_div_iff (ne_of_gt hd1_pos) (ne_of_gt hd2_pos)]
      constructor
      · intro hcross
        have hfac : wa * wb * ((wa + wb) ^ 2 - 1) = 0 := by linarith
        have hwab_ne : wa * wb ≠ 0 := ne_of_gt (mul_pos hwa_pos hwb_pos)
        have hsq : (wa + wb) ^ 2 = 1 := by
          rcases mul_eq_zero.mp hfac with h0 | h1
          · exact absurd h0 hwab_ne
          · linarith
        nlinarith
      · intro h1
        rw [h1]
        ring
    rw [hfrac_iff]
    constructor
    · intro hsum1
      rcases lt_trichotomy q 2 with hlt | heq | hgt
      · have h1 : Real.exp (2 * Real.log r1) < wa := by
          apply Real.exp_lt_exp.mpr
          nlinarith
        have h2 : Real.exp (2 * Real.log r2) < wb := by
          apply Real.exp_lt_exp.mpr
          nlinarith
        linarith
      · exact heq
      · have h1 : wa < Real.exp (2 * Real.log r1) := by
          apply Real.exp_lt_exp.mpr
          nlinarith
        have h2 : wb < Real.exp (2 * Real.log r2) := by
          apply Real.exp_lt_exp.mpr
          nlinarith
        linarith
    · intro hq
      subst hq
      exact hval2

/-! ## Section 5: Yu-Oh 13-Ray Qutrit (`C^3`) Contextuality, Connected Certificates & Tier-C Boundary -/

/-- Exact integer 3-vector in `Z^3`. -/
structure Vec3Z where
  x0 : ℤ
  x1 : ℤ
  x2 : ℤ
  deriving DecidableEq, Repr

/-- Euclidean dot product on `Z^3`. -/
def vec3Dot (u v : Vec3Z) : ℤ :=
  u.x0 * v.x0 + u.x1 * v.x1 + u.x2 * v.x2

/-- Exact integer `3 x 3` matrix represented as `Fin 3 -> Fin 3 -> Int`. -/
abbrev Mat3Z := Fin 3 → Fin 3 → ℤ

/-- Matrix multiplication on `Mat3Z`. -/
def mat3Mul (A B : Mat3Z) : Mat3Z :=
  fun i j => ∑ k : Fin 3, A i k * B k j

/-- Scaled `3 x 3` identity matrix `s * I_3`. -/
def mat3ScaleId (s : ℤ) : Mat3Z :=
  fun i j => if i = j then s else 0

/-- The 13 exact integer Yu-Oh (2012) qutrit rays in `Z^3`:
    `0..2` = `{z1, z2, z3}` (`norm^2 = 1`),
    `3..8` = `{y1+, y1-, y2+, y2-, y3+, y3-}` (`norm^2 = 2`),
    `9..12` = `{h0, h1, h2, h3}` (`norm^2 = 3`). -/
def yuOhRay (i : Fin 13) : Vec3Z :=
  match i.val with
  | 0  => ⟨ 1,  0,  0⟩
  | 1  => ⟨ 0,  1,  0⟩
  | 2  => ⟨ 0,  0,  1⟩
  | 3  => ⟨ 0,  1,  1⟩
  | 4  => ⟨ 0,  1, -1⟩
  | 5  => ⟨ 1,  0,  1⟩
  | 6  => ⟨ 1,  0, -1⟩
  | 7  => ⟨ 1,  1,  0⟩
  | 8  => ⟨ 1, -1,  0⟩
  | 9  => ⟨ 1,  1,  1⟩
  | 10 => ⟨-1,  1,  1⟩
  | 11 => ⟨ 1, -1,  1⟩
  | _  => ⟨ 1,  1, -1⟩

/-- Component accessor for `Vec3Z`. -/
def vec3At (v : Vec3Z) (k : Fin 3) : ℤ :=
  match k.val with
  | 0 => v.x0
  | 1 => v.x1
  | _ => v.x2

/-- Exact 6-scaled rank-1 projector `6 * |v_i><v_i| / ||v_i||^2` in `Mat3Z`. -/
def yuOhProj6 (i : Fin 13) : Mat3Z :=
  let v := yuOhRay i
  let scale : ℤ :=
    if i.val < 3 then 6
    else if i.val < 9 then 3
    else 2
  fun r c => scale * vec3At v r * vec3At v c

/-- Exact 6-scaled Yu-Oh reflection observable `6 * A_i = 6 * (I_3 - 2 P_i)` in `Mat3Z`. -/
def yuOhObs6 (i : Fin 13) : Mat3Z :=
  fun r c => mat3ScaleId 6 r c - 2 * yuOhProj6 i r c

/-- Sum of 6-scaled Yu-Oh projectors `sum_i (6 P_i)` (equals `26 I_3`, i.e., `sum_i P_i = (13/3) I_3`). -/
def yuOhProjSum6 : Mat3Z :=
  fun r c => ∑ i : Fin 13, yuOhProj6 i r c

/-- Exact 72-scaled Yu-Oh contextuality operator `72 * C_YO = 12 * sum_i (6 A_i) - sum_{i<j, i~j} (6 A_i)(6 A_j)`
    (equals `600 I_3`, i.e., `C_YO = (25/3) I_3`). -/
def yuOhOperator72 : Mat3Z :=
  fun r c =>
    12 * (∑ i : Fin 13, yuOhObs6 i r c) -
    ∑ i : Fin 13, ∑ j : Fin 13,
      if i.val < j.val ∧ vec3Dot (yuOhRay i) (yuOhRay j) = 0 then
        mat3Mul (yuOhObs6 i) (yuOhObs6 j) r c
      else 0

/-- Twice the classical Yu-Oh operator value `2 * C_YO^{cl}(a) = 2 * sum_i a_i - sum_{i<j, i~j} a_i a_j`
    for any assignment `a : Fin 13 -> Int`. -/
def yuOhClassicalTwice (a : Fin 13 → ℤ) : ℤ :=
  2 * (∑ i : Fin 13, a i) -
  ∑ i : Fin 13, ∑ j : Fin 13,
    if i.val < j.val ∧ vec3Dot (yuOhRay i) (yuOhRay j) = 0 then a i * a j else 0

/-- Helper: exact decoupling upper bound on each `{y+, y-}` pair in the Yu-Oh graph. -/
-- [helper]
private theorem yuOh_pair_bound (z yp ym a b u v : ℤ)
    (hz : z = 0 ∨ z = 1) (hyp : yp = 0 ∨ yp = 1) (hym : ym = 0 ∨ ym = 1)
    (ha : a = 0 ∨ a = 1) (hb : b = 0 ∨ b = 1) (hu : u = 0 ∨ u = 1) (hv : v = 0 ∨ v = 1) :
    2 * yp + 2 * ym - 2 * (z * yp + z * ym + yp * ym + yp * a + yp * b + ym * u + ym * v) ≤
      if z = 0 ∧ (a + b = 0 ∨ u + v = 0) then 2 else 0 := by
  rcases hz with rfl | rfl <;> rcases hyp with rfl | rfl <;> rcases hym with rfl | rfl <;>
    rcases ha with rfl | rfl <;> rcases hb with rfl | rfl <;>
    rcases hu with rfl | rfl <;> rcases hv with rfl | rfl <;> decide

/-- Helper: finite 7-bit check (`2^7 = 128` cases) closing the decoupled Yu-Oh upper bound `<= 7`. -/
-- [helper]
private theorem yuOh_seven_bit_bound (c0 c1 c2 c9 c10 c11 c12 : Bool) :
    let b (x : Bool) : ℤ := if x then 1 else 0
    let z0 := b c0; let z1 := b c1; let z2 := b c2
    let h0 := b c9; let h1 := b c10; let h2 := b c11; let h3 := b c12
    2 * (z0 + z1 + z2 - z0 * z1 - z0 * z2 - z1 * z2) + (h0 + h1 + h2 + h3) +
      (if z0 = 0 ∧ (h2 + h3 = 0 ∨ h0 + h1 = 0) then (2 : ℤ) else 0) +
      (if z1 = 0 ∧ (h1 + h3 = 0 ∨ h0 + h2 = 0) then (2 : ℤ) else 0) +
      (if z2 = 0 ∧ (h1 + h2 = 0 ∨ h0 + h3 = 0) then (2 : ℤ) else 0) ≤ 7 := by
  revert c0 c1 c2 c9 c10 c11 c12
  decide

/-- Helper: explicit expansion of `yuOhClassicalTwice a` over all 24 orthogonality edges. -/
-- [helper]
private theorem yuOhClassicalTwice_expand (a : Fin 13 → ℤ) :
    yuOhClassicalTwice a =
      2 * (a 0 + a 1 + a 2 + a 3 + a 4 + a 5 + a 6 + a 7 + a 8 + a 9 + a 10 + a 11 + a 12) -
      (a 0 * a 1 + a 0 * a 2 + a 1 * a 2 +
       a 0 * a 3 + a 0 * a 4 + a 3 * a 4 +
       a 1 * a 5 + a 1 * a 6 + a 5 * a 6 +
       a 2 * a 7 + a 2 * a 8 + a 7 * a 8 +
       a 3 * a 11 + a 3 * a 12 + a 4 * a 9 + a 4 * a 10 +
       a 5 * a 10 + a 5 * a 12 + a 6 * a 9 + a 6 * a 11 +
       a 7 * a 10 + a 7 * a 11 + a 8 * a 9 + a 8 * a 12) := by
  unfold yuOhClassicalTwice
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, Fin.isValue, add_zero]
  change 2 * (a 0 + (a 1 + (a 2 + (a 3 + (a 4 + (a 5 + (a 6 + (a 7 + (a 8 +
           (a 9 + (a 10 + (a 11 + a 12)))))))))))) -
         ((0 + (a 0 * a 1 + (a 0 * a 2 + (a 0 * a 3 + (a 0 * a 4 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + 0)))))))))))) +
         ((0 + (0 + (a 1 * a 2 + (0 + (0 + (a 1 * a 5 + (a 1 * a 6 + (0 + (0 + (0 + (0 + (0 + 0)))))))))))) +
         ((0 + (0 + (0 + (0 + (0 + (0 + (0 + (a 2 * a 7 + (a 2 * a 8 + (0 + (0 + (0 + 0)))))))))))) +
         ((0 + (0 + (0 + (0 + (a 3 * a 4 + (0 + (0 + (0 + (0 + (0 + (0 + (a 3 * a 11 + a 3 * a 12)))))))))))) +
         ((0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (a 4 * a 9 + (a 4 * a 10 + (0 + 0)))))))))))) +
         ((0 + (0 + (0 + (0 + (0 + (0 + (a 5 * a 6 + (0 + (0 + (0 + (a 5 * a 10 + (0 + a 5 * a 12)))))))))))) +
         ((0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (a 6 * a 9 + (0 + (a 6 * a 11 + 0)))))))))))) +
         ((0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (a 7 * a 8 + (0 + (a 7 * a 10 + (a 7 * a 11 + 0)))))))))))) +
         ((0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (a 8 * a 9 + (0 + (0 + a 8 * a 12)))))))))))) +
         ((0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + 0)))))))))))) +
         ((0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + 0)))))))))))) +
         ((0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + 0)))))))))))) +
          (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + (0 + 0)))))))))))))))))))))))) = _
  ring

/-- Helper: unconditional classical upper bound `yuOhClassicalTwice a <= 16` (`C_YO^{cl} <= 8 < 25/3`)
    for ALL `2^{13}` assignments `a : Fin 13 -> {-1, 1}`. -/
-- [helper]
theorem yuOh_classical_bound (a : Fin 13 → ℤ) (ha : ∀ i : Fin 13, a i = 1 ∨ a i = -1) :
    yuOhClassicalTwice a ≤ 16 := by
  let c : Fin 13 → ℤ := fun i => if a i = 1 then 0 else 1
  have hc_rel : ∀ i : Fin 13, a i = 1 - 2 * c i := by
    intro i; rcases ha i with h | h <;> simp [c, h]
  have hc_01 : ∀ i : Fin 13, c i = 0 ∨ c i = 1 := by
    intro i; rcases ha i with h | h <;> simp [c, h]
  have h1 := yuOh_pair_bound (c 0) (c 3) (c 4) (c 11) (c 12) (c 9) (c 10)
    (hc_01 0) (hc_01 3) (hc_01 4) (hc_01 11) (hc_01 12) (hc_01 9) (hc_01 10)
  have h2 := yuOh_pair_bound (c 1) (c 5) (c 6) (c 10) (c 12) (c 9) (c 11)
    (hc_01 1) (hc_01 5) (hc_01 6) (hc_01 10) (hc_01 12) (hc_01 9) (hc_01 11)
  have h3 := yuOh_pair_bound (c 2) (c 7) (c 8) (c 10) (c 11) (c 9) (c 12)
    (hc_01 2) (hc_01 7) (hc_01 8) (hc_01 10) (hc_01 11) (hc_01 9) (hc_01 12)
  have h7 := yuOh_seven_bit_bound (a 0 != 1) (a 1 != 1) (a 2 != 1)
    (a 9 != 1) (a 10 != 1) (a 11 != 1) (a 12 != 1)
  have hcb : ∀ i : Fin 13, (if (a i != 1) = true then (1 : ℤ) else 0) = c i := by
    intro i; rcases ha i with h | h <;> simp [c, h]
  dsimp only at h7
  simp only [hcb] at h7
  have hexp := yuOhClassicalTwice_expand a
  rw [hc_rel 0, hc_rel 1, hc_rel 2, hc_rel 3, hc_rel 4, hc_rel 5, hc_rel 6,
      hc_rel 7, hc_rel 8, hc_rel 9, hc_rel 10, hc_rel 11, hc_rel 12] at hexp
  have halg :
      yuOhClassicalTwice a =
        2 + 2 * (
          2 * (c 0 + c 1 + c 2 - c 0 * c 1 - c 0 * c 2 - c 1 * c 2) +
          (c 9 + c 10 + c 11 + c 12) +
          (2 * c 3 + 2 * c 4 - 2 * (c 0 * c 3 + c 0 * c 4 + c 3 * c 4 + c 3 * c 11 + c 3 * c 12 + c 4 * c 9 + c 4 * c 10)) +
          (2 * c 5 + 2 * c 6 - 2 * (c 1 * c 5 + c 1 * c 6 + c 5 * c 6 + c 5 * c 10 + c 5 * c 12 + c 6 * c 9 + c 6 * c 11)) +
          (2 * c 7 + 2 * c 8 - 2 * (c 2 * c 7 + c 2 * c 8 + c 7 * c 8 + c 7 * c 10 + c 7 * c 11 + c 8 * c 9 + c 8 * c 12))) := by
    rw [hexp]; ring
  linarith

/-- Helper: triad-complete noncontextual bound on Yu-Oh 13 rays (`sum_i c i <= 4 < 13/3`). -/
-- [helper]
theorem yuOh_triad_complete_bound (c : Fin 13 → ℕ)
    (hc01 : ∀ i : Fin 13, c i = 0 ∨ c i = 1)
    (horth : ∀ i j : Fin 13, vec3Dot (yuOhRay i) (yuOhRay j) = 0 → c i + c j ≤ 1)
    (ht0 : c 0 + c 1 + c 2 = 1)
    (ht1 : c 0 + c 3 + c 4 = 1)
    (ht2 : c 1 + c 5 + c 6 = 1)
    (ht3 : c 2 + c 7 + c 8 = 1) :
    (∑ i : Fin 13, c i) ≤ 4 := by
  have hsum : (∑ i : Fin 13, c i) =
      (c 0 + c 3 + c 4) + (c 1 + c 5 + c 6) + (c 2 + c 7 + c 8) + (c 9 + c 10 + c 11 + c 12) := by
    simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, Fin.isValue, add_zero]
    change c 0 + (c 1 + (c 2 + (c 3 + (c 4 + (c 5 + (c 6 + (c 7 + (c 8 +
           (c 9 + (c 10 + (c 11 + c 12))))))))))) = _
    omega
  -- Extract the 12 y-h orthogonality bounds
  have e3_11 : c 3 + c 11 ≤ 1 := horth 3 11 (by decide)
  have e3_12 : c 3 + c 12 ≤ 1 := horth 3 12 (by decide)
  have e4_9  : c 4 + c 9  ≤ 1 := horth 4 9  (by decide)
  have e4_10 : c 4 + c 10 ≤ 1 := horth 4 10 (by decide)
  have e5_10 : c 5 + c 10 ≤ 1 := horth 5 10 (by decide)
  have e5_12 : c 5 + c 12 ≤ 1 := horth 5 12 (by decide)
  have e6_9  : c 6 + c 9  ≤ 1 := horth 6 9  (by decide)
  have e6_11 : c 6 + c 11 ≤ 1 := horth 6 11 (by decide)
  have e7_10 : c 7 + c 10 ≤ 1 := horth 7 10 (by decide)
  have e7_11 : c 7 + c 11 ≤ 1 := horth 7 11 (by decide)
  have e8_9  : c 8 + c 9  ≤ 1 := horth 8 9  (by decide)
  have e8_12 : c 8 + c 12 ≤ 1 := horth 8 12 (by decide)
  have h9  := hc01 9
  have h10 := hc01 10
  have h11 := hc01 11
  have h12 := hc01 12
  have h0  := hc01 0
  have h1  := hc01 1
  have h2  := hc01 2
  have h3  := hc01 3
  have h4  := hc01 4
  have h5  := hc01 5
  have h6  := hc01 6
  have h7  := hc01 7
  have h8  := hc01 8
  have hH_le1 : c 9 + c 10 + c 11 + c 12 ≤ 1 := by omega
  omega

/-- Two distinct ontological completions compatible with identical contextuality, no-cloning, and
    Born `q = 2` probability assignments: explicit single-shot actualization (`Key 8`) vs
    pure unitary relative-state branching. -/
inductive ContextualityActualizationMode where
  | singleShotActualization (selected : Fin 2)
  | relativeStateBranching

/-- Conservative-expansion operational interpretation pairing the realized `Z[zeta_9][1/6]`
    half-coin state, its Born `q = 2` no-signaling marginal `3/4`, and proof-linked Peres-Mermin,
    Cabello 18-ray `D_4`, and Yu-Oh 13-ray qutrit invariants with an explicit actualization datum.
    Scope: a conservative-expansion witness showing that fixing these third-person operational
    invariants leaves an added single-outcome selection datum unconstrained (`Key 8`). -/
structure ContextualityBornModel where
  state : Fin 2 × Fin 2 → ℂ
  marginal0 : ℝ
  hmarg0 : marginal0 = bornAliceMarginal state 0
  hpmCol2 : pmColProd 2 = mat4NegId
  hcabelloMult : ∀ r : Fin 18, cabelloRayMultiplicity r = 2
  hyuOhOp : yuOhOperator72 = mat3ScaleId 600
  actualization : ContextualityActualizationMode

/-- Predicate asserting single-shot actualization (`Key 8`). -/
def hasActualizedOutcome (m : ContextualityBornModel) : Prop :=
  ∃ o : Fin 2, m.actualization = ContextualityActualizationMode.singleShotActualization o

noncomputable def modelSingleShot (o : Fin 2) : ContextualityBornModel where
  state := halfCoinBipartite
  marginal0 := 3 / 4
  hmarg0 := muSq_halfCoin_exact_marginals.2.2.1.symm
  hpmCol2 := by decide
  hcabelloMult := by decide
  hyuOhOp := by decide
  actualization := ContextualityActualizationMode.singleShotActualization o

noncomputable def modelRelativeBranching : ContextualityBornModel where
  state := halfCoinBipartite
  marginal0 := 3 / 4
  hmarg0 := muSq_halfCoin_exact_marginals.2.2.1.symm
  hpmCol2 := by decide
  hcabelloMult := by decide
  hyuOhOp := by decide
  actualization := ContextualityActualizationMode.relativeStateBranching

/-- Theorem 5 (Yu-Oh 13-Ray Qutrit Contextuality, Definition-Connected Certificates & Tier C Boundary):
    1. Yu-Oh 13-ray qutrit (`C^3`) state-independent contextuality:
       - All 13 rays in `Z^3` have exact `6`-scaled projectors summing to `26 I_3` (`(13/3) I_3`);
       - Every triad-complete noncontextual `{0, 1}` valuation satisfies `sum c_i <= 4 < 13/3` (`3 * 4 < 13`);
       - Every Yu-Oh reflection `A_i = I - 2 P_i` satisfies `(6 A_i)^2 = 36 I_3` and orthogonal pairs commute;
       - The exact Yu-Oh operator satisfies `72 C_YO = 600 I_3` (`C_YO = (25/3) I_3`) while EVERY
         classical `{-1, 1}^{13}` assignment obeys `2 C_YO^{cl}(a) <= 16` (`C_YO^{cl} <= 8 < 25/3`, `3 * 8 < 25`).
    2. Definition-connected certificates tying Sections 1–4 directly to the Rust/TS artifacts:
       - Peres-Mermin 9 observables with `pmColProd 2 = mat4NegId`;
       - Cabello 18-ray `D_4` double-counting (`9` tetrads, `18` rays, exact multiplicity `2`);
       - Vibe `Z[zeta_9][1/6]` qutrit half-coin non-cloning overlap `3/4 != 0, 1`;
       - Exact rational `mu_sq` marginal defect `351/4081 != 0` vs Born `q = 2` invariance `3/4 = 3/4`.
    3. Conservative-expansion Tier C interpretation witness: exhibits two proof-linked
       `ContextualityBornModel` interpretations sharing the identical half-coin state, Born
       marginal `3/4`, and contextuality invariants while carrying opposite single-outcome
       selection data (`Key 8` stays an explicit operational postulate). -/
theorem thm_qcnb_qutrit_yu_oh_and_tier_c_contextuality_boundary :
    -- 1. Yu-Oh 13-ray qutrit (C^3) state-independent contextuality
    (yuOhProjSum6 = mat3ScaleId 26 ∧
     (∀ i : Fin 13, mat3Mul (yuOhObs6 i) (yuOhObs6 i) = mat3ScaleId 36) ∧
     (∀ i j : Fin 13, vec3Dot (yuOhRay i) (yuOhRay j) = 0 →
       mat3Mul (yuOhObs6 i) (yuOhObs6 j) = mat3Mul (yuOhObs6 j) (yuOhObs6 i)) ∧
     yuOhOperator72 = mat3ScaleId 600 ∧
     (∀ a : Fin 13 → ℤ, (∀ i : Fin 13, a i = 1 ∨ a i = -1) → yuOhClassicalTwice a ≤ 16) ∧
     (3 * 8 < 25) ∧
     (∀ c : Fin 13 → ℕ,
       (∀ i : Fin 13, c i = 0 ∨ c i = 1) →
       (∀ i j : Fin 13, vec3Dot (yuOhRay i) (yuOhRay j) = 0 → c i + c j ≤ 1) →
       c 0 + c 1 + c 2 = 1 → c 0 + c 3 + c 4 = 1 → c 1 + c 5 + c 6 = 1 → c 2 + c 7 + c 8 = 1 →
       (∑ i : Fin 13, c i) ≤ 4) ∧
     (3 * 4 < 13)) ∧
    -- 2. Definition-connected certificates tying Sections 1-4 directly to Rust/TS outputs
    (pmRowProd 0 = mat4Id ∧ pmColProd 2 = mat4NegId ∧
     (∀ r : Fin 18, cabelloRayMultiplicity r = 2) ∧
     cInner halfCoinQutrit0 halfCoinQutrit1 = (3 / 4 : ℂ) ∧
     muSqAliceMarginal0 (localBobAction halfCoinBobUnitaryDag halfCoinBipartite) -
       muSqAliceMarginal0 halfCoinBipartite = 351 / 4081) ∧
    -- 3. Conservative-expansion Tier C single-shot actualization witness
    (∃ (mSingle mBranch : ContextualityBornModel),
      mSingle.state = mBranch.state ∧
      mSingle.marginal0 = mBranch.marginal0 ∧
      hasActualizedOutcome mSingle ∧
      ¬ hasActualizedOutcome mBranch) := by
  refine ⟨⟨by decide, by decide, by decide, by decide,
           yuOh_classical_bound, by decide, yuOh_triad_complete_bound, by decide⟩,
          ⟨by decide, by decide, by decide, halfCoinQutrit_inners.2.2, ?_⟩,
          ⟨modelSingleShot 0, modelRelativeBranching, rfl, rfl, ⟨0, rfl⟩, ?_⟩⟩
  · have hm := muSq_halfCoin_exact_marginals
    rw [hm.1, hm.2.1]; norm_num
  · rintro ⟨o, ho⟩
    cases ho

end QuantumContextualityNoCloningAndBornGPT
end Vibe

end
