module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Basic.Real.Basic
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Shared 4D `D_4` Root System & `ℤ^4` Stencil Moment Base Module

Canonical integer coordinate tables, exact rank-1/2/3/4 tensor moment identities, and polymorphic
`[CommRing R]` `O(4)` isotropic polynomial contractions for:
- the `12` positive `D_4` roots `e_μ ± e_ν` (`0 ≤ μ < ν ≤ 3`),
- the `24` `D_4` roots in 4-block coordinate-pair order (`root24`),
- the `24` `D_4` roots in positive-then-negative pair order (`root24PosNeg`), and
- the `8` hypercubic `ℤ^4` nearest-neighbor axial vectors `±e_μ` (`z4Neighbor`).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace D4

/-! ## Section 1: Kronecker Deltas & Canonical Lattice Coordinate Tables -/

/-- Integer Kronecker delta `δ_{μν}` on `Fin 4`. -/
def deltaZ (μ ν : Fin 4) : ℤ :=
  if μ = ν then 1 else 0

/-- Real Kronecker delta `δ_{μν}` on `Fin 4`. -/
def deltaR (μ ν : Fin 4) : ℝ :=
  if μ = ν then 1 else 0

/-- Casting the integer Kronecker delta to `ℝ` recovers `deltaR`. -/
-- [helper]
theorem deltaZ_cast (μ ν : Fin 4) : (deltaZ μ ν : ℝ) = deltaR μ ν := by
  unfold deltaZ deltaR
  by_cases h : μ = ν
  · simp only [h, ↓reduceIte, Int.cast_one]
  · simp only [h, ↓reduceIte, Int.cast_zero]

/-- Exact integer coordinates of the `12` positive `D_4` roots `e_μ ± e_ν` (`0 ≤ μ < ν ≤ 3`). -/
def posRoot (k : Fin 12) (μ : Fin 4) : ℤ :=
  match k.val, μ.val with
  | 0, 0 => 1  | 0, 1 => 1
  | 1, 0 => 1  | 1, 1 => -1
  | 2, 0 => 1  | 2, 2 => 1
  | 3, 0 => 1  | 3, 2 => -1
  | 4, 0 => 1  | 4, 3 => 1
  | 5, 0 => 1  | 5, 3 => -1
  | 6, 1 => 1  | 6, 2 => 1
  | 7, 1 => 1  | 7, 2 => -1
  | 8, 1 => 1  | 8, 3 => 1
  | 9, 1 => 1  | 9, 3 => -1
  | 10, 2 => 1 | 10, 3 => 1
  | 11, 2 => 1 | 11, 3 => -1
  | _, _ => 0

/-- Exact integer coordinates of all `24` `D_4` roots `(±1, ±1, 0, 0)` in 4-block coordinate-pair
    order. -/
def root24 (r : Fin 24) (μ : Fin 4) : ℤ :=
  match r.val, μ.val with
  | 0, 0 => 1  | 0, 1 => 1
  | 1, 0 => 1  | 1, 1 => -1
  | 2, 0 => -1 | 2, 1 => 1
  | 3, 0 => -1 | 3, 1 => -1
  | 4, 0 => 1  | 4, 2 => 1
  | 5, 0 => 1  | 5, 2 => -1
  | 6, 0 => -1 | 6, 2 => 1
  | 7, 0 => -1 | 7, 2 => -1
  | 8, 0 => 1  | 8, 3 => 1
  | 9, 0 => 1  | 9, 3 => -1
  | 10, 0 => -1 | 10, 3 => 1
  | 11, 0 => -1 | 11, 3 => -1
  | 12, 1 => 1  | 12, 2 => 1
  | 13, 1 => 1  | 13, 2 => -1
  | 14, 1 => -1 | 14, 2 => 1
  | 15, 1 => -1 | 15, 2 => -1
  | 16, 1 => 1  | 16, 3 => 1
  | 17, 1 => 1  | 17, 3 => -1
  | 18, 1 => -1 | 18, 3 => 1
  | 19, 1 => -1 | 19, 3 => -1
  | 20, 2 => 1  | 20, 3 => 1
  | 21, 2 => 1  | 21, 3 => -1
  | 22, 2 => -1 | 22, 3 => 1
  | 23, 2 => -1 | 23, 3 => -1
  | _, _ => 0

/-- Exact integer coordinates of all `24` `D_4` roots ordered as the `12` positive roots followed
    by their `12` negatives. -/
def root24PosNeg (r : Fin 24) (μ : Fin 4) : ℤ :=
  if h : r.val < 12 then posRoot ⟨r.val, h⟩ μ
  else -posRoot ⟨r.val - 12, by omega⟩ μ

/-- Exact integer coordinates of the `8` hypercubic `ℤ^4` nearest-neighbor unit vectors `±e_μ`. -/
def z4Neighbor (i : Fin 8) (μ : Fin 4) : ℤ :=
  if i.val / 2 = μ.val then (if i.val % 2 = 0 then 1 else -1) else 0

/-! ## Section 2: Exact Integer Norm & Tensor Moment Identities -/

/-- Every positive `D_4` root has Euclidean squared norm `2`. -/
-- [helper]
theorem posRoot_normSq : ∀ k : Fin 12, (∑ μ : Fin 4, posRoot k μ ^ 2) = 2 := by
  decide

/-- Rank-2 isotropic tensor identity for the `12` positive `D_4` roots: `6 δ_{μν}`. -/
-- [helper]
theorem posRoot_moment2 :
    ∀ μ ν : Fin 4, (∑ k : Fin 12, posRoot k μ * posRoot k ν) = 6 * deltaZ μ ν := by
  decide

/-- Rank-4 isotropic tensor identity for the `12` positive `D_4` roots. -/
-- [helper]
theorem posRoot_moment4 :
    ∀ μ ν ρ σ : Fin 4,
      (∑ k : Fin 12, posRoot k μ * posRoot k ν * posRoot k ρ * posRoot k σ) =
        2 * (deltaZ μ ν * deltaZ ρ σ +
             deltaZ μ ρ * deltaZ ν σ +
             deltaZ μ σ * deltaZ ν ρ) := by
  intro μ
  fin_cases μ <;> decide

/-- Every `D_4` root in `root24` has Euclidean squared norm `2`. -/
-- [helper]
theorem root24_normSq : ∀ r : Fin 24, (∑ μ : Fin 4, root24 r μ ^ 2) = 2 := by
  decide

/-- Rank-1 odd-moment vanishing for `root24`. -/
-- [helper]
theorem root24_moment1 : ∀ μ : Fin 4, (∑ r : Fin 24, root24 r μ) = 0 := by
  decide

/-- Rank-2 isotropic tensor identity for `root24`: `12 δ_{μν}`. -/
-- [helper]
theorem root24_moment2 :
    ∀ μ ν : Fin 4, (∑ r : Fin 24, root24 r μ * root24 r ν) = 12 * deltaZ μ ν := by
  decide

/-- Rank-3 odd-moment vanishing for `root24`. -/
-- [helper]
theorem root24_moment3 :
    ∀ μ ν ρ : Fin 4, (∑ r : Fin 24, root24 r μ * root24 r ν * root24 r ρ) = 0 := by
  intro μ
  fin_cases μ <;> decide

/-- Rank-4 `O(4)` isotropic tensor identity for `root24`. -/
-- [helper]
theorem root24_moment4 :
    ∀ μ ν ρ σ : Fin 4,
      (∑ r : Fin 24, root24 r μ * root24 r ν * root24 r ρ * root24 r σ) =
        4 * (deltaZ μ ν * deltaZ ρ σ +
             deltaZ μ ρ * deltaZ ν σ +
             deltaZ μ σ * deltaZ ν ρ) := by
  intro μ
  fin_cases μ <;> decide

private theorem root24PosNeg_neg_pair (k : Fin 12) (μ : Fin 4) :
    root24PosNeg (Fin.castAdd 12 k) μ = posRoot k μ ∧
    root24PosNeg (Fin.natAdd 12 k) μ = -posRoot k μ := by
  constructor
  · unfold root24PosNeg
    have hk : (Fin.castAdd 12 k).val < 12 := k.isLt
    simp only [hk, ↓reduceDIte]
    rfl
  · unfold root24PosNeg
    have hGe : ¬ (Fin.natAdd 12 k).val < 12 := by
      simp only [Fin.val_natAdd]
      omega
    simp only [hGe, ↓reduceDIte]
    have hIdx : (⟨(Fin.natAdd 12 k).val - 12, by omega⟩ : Fin 12) = k := by
      ext
      simp only [Fin.val_natAdd]
      omega
    rw [hIdx]

/-- Every `D_4` root in `root24PosNeg` has Euclidean squared norm `2`. -/
-- [helper]
theorem root24PosNeg_normSq : ∀ r : Fin 24, (∑ μ : Fin 4, root24PosNeg r μ ^ 2) = 2 := by
  intro r
  by_cases hLt : r.val < 12
  · have hEq : (∑ μ : Fin 4, root24PosNeg r μ ^ 2) = ∑ μ : Fin 4, posRoot ⟨r.val, hLt⟩ μ ^ 2 := by
      refine Finset.sum_congr rfl fun μ _ => ?_
      unfold root24PosNeg
      simp only [hLt, ↓reduceDIte]
    rw [hEq]
    exact posRoot_normSq ⟨r.val, hLt⟩
  · have hEq :
        (∑ μ : Fin 4, root24PosNeg r μ ^ 2) =
          ∑ μ : Fin 4, posRoot ⟨r.val - 12, by omega⟩ μ ^ 2 := by
      refine Finset.sum_congr rfl fun μ _ => ?_
      unfold root24PosNeg
      simp only [hLt, ↓reduceDIte, neg_sq]
    rw [hEq]
    exact posRoot_normSq ⟨r.val - 12, by omega⟩

/-- Rank-1 odd-moment vanishing for `root24PosNeg`. -/
-- [helper]
theorem root24PosNeg_moment1 : ∀ μ : Fin 4, (∑ r : Fin 24, root24PosNeg r μ) = 0 := by
  intro μ
  rw [Fin.sum_univ_add (a := 12) (b := 12), ← Finset.sum_add_distrib]
  refine Finset.sum_eq_zero fun k _ => ?_
  obtain ⟨h1, h2⟩ := root24PosNeg_neg_pair k μ
  rw [h1, h2]
  ring

/-- Rank-2 isotropic tensor identity for `root24PosNeg`: `12 δ_{μν}`. -/
-- [helper]
theorem root24PosNeg_moment2 :
    ∀ μ ν : Fin 4, (∑ r : Fin 24, root24PosNeg r μ * root24PosNeg r ν) = 12 * deltaZ μ ν := by
  intro μ ν
  rw [Fin.sum_univ_add (a := 12) (b := 12), ← Finset.sum_add_distrib]
  have hPair :
      (∑ k : Fin 12,
        (root24PosNeg (Fin.castAdd 12 k) μ * root24PosNeg (Fin.castAdd 12 k) ν +
         root24PosNeg (Fin.natAdd 12 k) μ * root24PosNeg (Fin.natAdd 12 k) ν)) =
      2 * (∑ k : Fin 12, posRoot k μ * posRoot k ν) := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun k _ => ?_
    obtain ⟨hμ1, hμ2⟩ := root24PosNeg_neg_pair k μ
    obtain ⟨hν1, hν2⟩ := root24PosNeg_neg_pair k ν
    rw [hμ1, hμ2, hν1, hν2]
    ring
  rw [hPair, posRoot_moment2 μ ν]
  ring

/-- Rank-3 odd-moment vanishing for `root24PosNeg`. -/
-- [helper]
theorem root24PosNeg_moment3 :
    ∀ μ ν ρ : Fin 4,
      (∑ r : Fin 24, root24PosNeg r μ * root24PosNeg r ν * root24PosNeg r ρ) = 0 := by
  intro μ ν ρ
  rw [Fin.sum_univ_add (a := 12) (b := 12), ← Finset.sum_add_distrib]
  refine Finset.sum_eq_zero fun k _ => ?_
  obtain ⟨hμ1, hμ2⟩ := root24PosNeg_neg_pair k μ
  obtain ⟨hν1, hν2⟩ := root24PosNeg_neg_pair k ν
  obtain ⟨hρ1, hρ2⟩ := root24PosNeg_neg_pair k ρ
  rw [hμ1, hμ2, hν1, hν2, hρ1, hρ2]
  ring

/-- Rank-4 `O(4)` isotropic tensor identity for `root24PosNeg`. -/
-- [helper]
theorem root24PosNeg_moment4 :
    ∀ μ ν ρ σ : Fin 4,
      (∑ r : Fin 24,
        root24PosNeg r μ * root24PosNeg r ν * root24PosNeg r ρ * root24PosNeg r σ) =
        4 * (deltaZ μ ν * deltaZ ρ σ +
             deltaZ μ ρ * deltaZ ν σ +
             deltaZ μ σ * deltaZ ν ρ) := by
  intro μ ν ρ σ
  rw [Fin.sum_univ_add (a := 12) (b := 12), ← Finset.sum_add_distrib]
  have hPair :
      (∑ k : Fin 12,
        (root24PosNeg (Fin.castAdd 12 k) μ * root24PosNeg (Fin.castAdd 12 k) ν *
           root24PosNeg (Fin.castAdd 12 k) ρ * root24PosNeg (Fin.castAdd 12 k) σ +
         root24PosNeg (Fin.natAdd 12 k) μ * root24PosNeg (Fin.natAdd 12 k) ν *
           root24PosNeg (Fin.natAdd 12 k) ρ * root24PosNeg (Fin.natAdd 12 k) σ)) =
      2 * (∑ k : Fin 12, posRoot k μ * posRoot k ν * posRoot k ρ * posRoot k σ) := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun k _ => ?_
    obtain ⟨hμ1, hμ2⟩ := root24PosNeg_neg_pair k μ
    obtain ⟨hν1, hν2⟩ := root24PosNeg_neg_pair k ν
    obtain ⟨hρ1, hρ2⟩ := root24PosNeg_neg_pair k ρ
    obtain ⟨hσ1, hσ2⟩ := root24PosNeg_neg_pair k σ
    rw [hμ1, hμ2, hν1, hν2, hρ1, hρ2, hσ1, hσ2]
    ring
  rw [hPair, posRoot_moment4 μ ν ρ σ]
  ring

/-- Every hypercubic `ℤ^4` axial neighbor has Euclidean squared norm `1`. -/
-- [helper]
theorem z4Neighbor_normSq : ∀ i : Fin 8, (∑ μ : Fin 4, z4Neighbor i μ ^ 2) = 1 := by
  decide

/-- Rank-1 odd-moment vanishing for `z4Neighbor`. -/
-- [helper]
theorem z4Neighbor_moment1 : ∀ μ : Fin 4, (∑ i : Fin 8, z4Neighbor i μ) = 0 := by
  decide

/-- Rank-2 tensor identity for `z4Neighbor`: `2 δ_{μν}`. -/
-- [helper]
theorem z4Neighbor_moment2 :
    ∀ μ ν : Fin 4, (∑ i : Fin 8, z4Neighbor i μ * z4Neighbor i ν) = 2 * deltaZ μ ν := by
  decide

/-- Rank-4 anisotropic tensor identity for `z4Neighbor`: `2 δ_{μν} δ_{νρ} δ_{ρσ}`. -/
-- [helper]
theorem z4Neighbor_moment4 :
    ∀ μ ν ρ σ : Fin 4,
      (∑ i : Fin 8,
        z4Neighbor i μ * z4Neighbor i ν * z4Neighbor i ρ * z4Neighbor i σ) =
        2 * (deltaZ μ ν * deltaZ ν ρ * deltaZ ρ σ) := by
  intro μ
  fin_cases μ <;> decide

/-! ## Section 3: Polymorphic `[CommRing R]` Isotropic Polynomial Contractions -/

private theorem cast_deltaZ {R : Type*} [CommRing R] (μ ν : Fin 4) :
    (deltaZ μ ν : R) = if μ = ν then 1 else 0 := by
  unfold deltaZ
  by_cases h : μ = ν
  · simp only [h, ↓reduceIte, Int.cast_one]
  · simp only [h, ↓reduceIte, Int.cast_zero]

private theorem sum_delta_mul {R : Type*} [CommRing R] (f : Fin 4 → R) (i : Fin 4) :
    (∑ j : Fin 4, (if i = j then (1 : R) else 0) * f j) = f i := by
  rw [Finset.sum_eq_single i]
  · simp
  · intro j _ hji
    simp [Ne.symm hji]
  · intro h
    exact absurd (Finset.mem_univ i) h

private theorem sum_delta_pair_sq {R : Type*} [CommRing R] (k : Fin 4 → R) :
    (∑ μ : Fin 4, ∑ ν : Fin 4, (if μ = ν then (1 : R) else 0) * (k μ * k ν)) =
      ∑ μ : Fin 4, k μ ^ 2 := by
  refine Finset.sum_congr rfl fun μ _ => ?_
  have hFac :
      (∑ ν : Fin 4, (if μ = ν then (1 : R) else 0) * (k μ * k ν)) =
        k μ * ∑ ν : Fin 4, (if μ = ν then (1 : R) else 0) * k ν := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ν _ => by ring
  rw [hFac, sum_delta_mul]
  ring

private theorem sum_dot_sq_of_moment2 {ι R : Type*} [Fintype ι] [CommRing R]
    (v : ι → Fin 4 → ℤ) (c : ℤ)
    (hm2 : ∀ μ ν : Fin 4, (∑ r : ι, v r μ * v r ν) = c * deltaZ μ ν)
    (k : Fin 4 → R) :
    (∑ r : ι, (∑ μ : Fin 4, (v r μ : R) * k μ) ^ 2) =
      (c : R) * ∑ μ : Fin 4, k μ ^ 2 := by
  have hExpand : ∀ r : ι,
      (∑ μ : Fin 4, (v r μ : R) * k μ) ^ 2 =
        ∑ μ : Fin 4, ∑ ν : Fin 4, ((v r μ : R) * (v r ν : R)) * (k μ * k ν) := by
    intro r
    rw [sq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ν _ => by ring
  simp_rw [hExpand]
  rw [Finset.sum_comm]
  have hSwap :
      (∑ μ : Fin 4, ∑ r : ι, ∑ ν : Fin 4, ((v r μ : R) * (v r ν : R)) * (k μ * k ν)) =
      ∑ μ : Fin 4, ∑ ν : Fin 4, (∑ r : ι, (v r μ : R) * (v r ν : R)) * (k μ * k ν) := by
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ν _ => by rw [Finset.sum_mul]
  rw [hSwap]
  have hCast : ∀ μ ν : Fin 4,
      (∑ r : ι, (v r μ : R) * (v r ν : R)) = (c : R) * (if μ = ν then (1 : R) else 0) := by
    intro μ ν
    have hz := congrArg (Int.cast : ℤ → R) (hm2 μ ν)
    simp only [Int.cast_sum, Int.cast_mul, cast_deltaZ] at hz
    exact hz
  simp_rw [hCast]
  calc (∑ μ : Fin 4, ∑ ν : Fin 4, ((c : R) * (if μ = ν then (1 : R) else 0)) * (k μ * k ν))
      = (c : R) * ∑ μ : Fin 4, ∑ ν : Fin 4, (if μ = ν then (1 : R) else 0) * (k μ * k ν) := by
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun μ _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun ν _ => by ring
    _ = (c : R) * ∑ μ : Fin 4, k μ ^ 2 := by
          rw [sum_delta_pair_sq]

private theorem sum_dot_pow4_of_moment4 {ι R : Type*} [Fintype ι] [CommRing R]
    (v : ι → Fin 4 → ℤ) (c : ℤ)
    (hm4 : ∀ μ ν ρ σ : Fin 4,
      (∑ r : ι, v r μ * v r ν * v r ρ * v r σ) =
        c * (deltaZ μ ν * deltaZ ρ σ +
             deltaZ μ ρ * deltaZ ν σ +
             deltaZ μ σ * deltaZ ν ρ))
    (k : Fin 4 → R) :
    (∑ r : ι, (∑ μ : Fin 4, (v r μ : R) * k μ) ^ 4) =
      (3 * (c : R)) * (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
  have hSq : ∀ a : Fin 4 → R,
      (∑ μ : Fin 4, a μ) ^ 2 = ∑ μ : Fin 4, ∑ ν : Fin 4, a μ * a ν := by
    intro a
    rw [sq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => Finset.mul_sum _ _ _
  have hExpand : ∀ r : ι,
      (∑ μ : Fin 4, (v r μ : R) * k μ) ^ 4 =
        ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          ((v r μ : R) * (v r ν : R) * (v r ρ : R) * (v r σ : R)) *
            (k μ * k ν * k ρ * k σ) := by
    intro r
    have hPow4 :
        (∑ μ : Fin 4, (v r μ : R) * k μ) ^ 4 =
          ((∑ μ : Fin 4, (v r μ : R) * k μ) ^ 2) * ((∑ μ : Fin 4, (v r μ : R) * k μ) ^ 2) := by
      ring
    rw [hPow4, hSq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ρ _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun σ _ => by ring
  simp_rw [hExpand]
  rw [Finset.sum_comm]
  have hSwap :
      (∑ μ : Fin 4, ∑ r : ι, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          ((v r μ : R) * (v r ν : R) * (v r ρ : R) * (v r σ : R)) *
            (k μ * k ν * k ρ * k σ)) =
      ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        (∑ r : ι, (v r μ : R) * (v r ν : R) * (v r ρ : R) * (v r σ : R)) *
          (k μ * k ν * k ρ * k σ) := by
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ρ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun σ _ => by rw [Finset.sum_mul]
  rw [hSwap]
  let d : Fin 4 → Fin 4 → R := fun a b => if a = b then 1 else 0
  have hCast : ∀ μ ν ρ σ : Fin 4,
      (∑ r : ι, (v r μ : R) * (v r ν : R) * (v r ρ : R) * (v r σ : R)) =
        (c : R) * (d μ ν * d ρ σ + d μ ρ * d ν σ + d μ σ * d ν ρ) := by
    intro μ ν ρ σ
    have hz := congrArg (Int.cast : ℤ → R) (hm4 μ ν ρ σ)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_add, cast_deltaZ] at hz
    exact hz
  simp_rw [hCast]
  have hPairProd :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (d μ ν * d ρ σ) * (k μ * k ν * k ρ * k σ)) =
        (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
    have hSep :
        (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
            (d μ ν * d ρ σ) * (k μ * k ν * k ρ * k σ)) =
          (∑ μ : Fin 4, ∑ ν : Fin 4, d μ ν * (k μ * k ν)) *
          (∑ ρ : Fin 4, ∑ σ : Fin 4, d ρ σ * (k ρ * k σ)) := by
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun μ _ => ?_
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun ν _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun ρ _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun σ _ => by ring
    rw [hSep, sum_delta_pair_sq, sq]
  have hT2 :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (d μ ρ * d ν σ) * (k μ * k ν * k ρ * k σ)) =
        (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
    calc (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
            (d μ ρ * d ν σ) * (k μ * k ν * k ρ * k σ))
        = ∑ μ : Fin 4, ∑ ρ : Fin 4, ∑ ν : Fin 4, ∑ σ : Fin 4,
            (d μ ρ * d ν σ) * (k μ * k ρ * k ν * k σ) := by
            refine Finset.sum_congr rfl fun μ _ => ?_
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun ρ _ => Finset.sum_congr rfl fun ν _ =>
              Finset.sum_congr rfl fun σ _ => by ring
      _ = (∑ μ : Fin 4, k μ ^ 2) ^ 2 := hPairProd
  have hT3 :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (d μ σ * d ν ρ) * (k μ * k ν * k ρ * k σ)) =
        (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
    calc (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
            (d μ σ * d ν ρ) * (k μ * k ν * k ρ * k σ))
        = ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ σ : Fin 4, ∑ ρ : Fin 4,
            (d μ σ * d ν ρ) * (k μ * k ν * k ρ * k σ) := by
            refine Finset.sum_congr rfl fun μ _ => Finset.sum_congr rfl fun ν _ => Finset.sum_comm
      _ = ∑ μ : Fin 4, ∑ σ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4,
            (d μ σ * d ν ρ) * (k μ * k σ * k ν * k ρ) := by
            refine Finset.sum_congr rfl fun μ _ => ?_
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun σ _ => Finset.sum_congr rfl fun ν _ =>
              Finset.sum_congr rfl fun ρ _ => by ring
      _ = (∑ μ : Fin 4, k μ ^ 2) ^ 2 := hPairProd
  have hSplit :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          ((c : R) * (d μ ν * d ρ σ + d μ ρ * d ν σ + d μ σ * d ν ρ)) *
            (k μ * k ν * k ρ * k σ)) =
        (c : R) *
          ((∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
              (d μ ν * d ρ σ) * (k μ * k ν * k ρ * k σ)) +
           (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
              (d μ ρ * d ν σ) * (k μ * k ν * k ρ * k σ)) +
           (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
              (d μ σ * d ν ρ) * (k μ * k ν * k ρ * k σ))) := by
    have hStep : ∀ μ ν ρ σ : Fin 4,
        ((c : R) * (d μ ν * d ρ σ + d μ ρ * d ν σ + d μ σ * d ν ρ)) *
          (k μ * k ν * k ρ * k σ) =
        (c : R) * ((d μ ν * d ρ σ) * (k μ * k ν * k ρ * k σ) +
                   (d μ ρ * d ν σ) * (k μ * k ν * k ρ * k σ) +
                   (d μ σ * d ν ρ) * (k μ * k ν * k ρ * k σ)) := by
      intro μ ν ρ σ
      ring
    simp_rw [hStep, ← Finset.mul_sum, Finset.sum_add_distrib]
  rw [hSplit, hPairProd, hT2, hT3]
  ring

/-- Quadratic `SO(4)` isotropic contraction over any commutative ring `R` for `root24`. -/
-- [helper]
theorem root24_sum_dot_sq {R : Type*} [CommRing R] (k : Fin 4 → R) :
    (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : R) * k μ) ^ 2) =
      12 * ∑ μ : Fin 4, k μ ^ 2 := by
  simpa only [Int.cast_ofNat] using sum_dot_sq_of_moment2 root24 12 root24_moment2 k

/-- Quartic `SO(4)` isotropic contraction over any commutative ring `R` for `root24`. -/
-- [helper]
theorem root24_sum_dot_pow4 {R : Type*} [CommRing R] (k : Fin 4 → R) :
    (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : R) * k μ) ^ 4) =
      12 * (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
  have h := sum_dot_pow4_of_moment4 root24 4 root24_moment4 k
  rw [h]
  simp only [Int.cast_ofNat]
  ring

/-- Quadratic `SO(4)` isotropic contraction over any commutative ring `R` for `posRoot`. -/
-- [helper]
theorem posRoot_sum_dot_sq {R : Type*} [CommRing R] (k : Fin 4 → R) :
    (∑ r : Fin 12, (∑ μ : Fin 4, (posRoot r μ : R) * k μ) ^ 2) =
      6 * ∑ μ : Fin 4, k μ ^ 2 := by
  simpa only [Int.cast_ofNat] using sum_dot_sq_of_moment2 posRoot 6 posRoot_moment2 k

/-- Quartic `SO(4)` isotropic contraction over any commutative ring `R` for `posRoot`. -/
-- [helper]
theorem posRoot_sum_dot_pow4 {R : Type*} [CommRing R] (k : Fin 4 → R) :
    (∑ r : Fin 12, (∑ μ : Fin 4, (posRoot r μ : R) * k μ) ^ 4) =
      6 * (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
  have h := sum_dot_pow4_of_moment4 posRoot 2 posRoot_moment4 k
  rw [h]
  simp only [Int.cast_ofNat]
  ring

/-- Quadratic `SO(4)` isotropic contraction over any commutative ring `R` for `root24PosNeg`. -/
-- [helper]
theorem root24PosNeg_sum_dot_sq {R : Type*} [CommRing R] (k : Fin 4 → R) :
    (∑ r : Fin 24, (∑ μ : Fin 4, (root24PosNeg r μ : R) * k μ) ^ 2) =
      12 * ∑ μ : Fin 4, k μ ^ 2 := by
  simpa only [Int.cast_ofNat] using sum_dot_sq_of_moment2 root24PosNeg 12 root24PosNeg_moment2 k

/-- Quartic `SO(4)` isotropic contraction over any commutative ring `R` for `root24PosNeg`. -/
-- [helper]
theorem root24PosNeg_sum_dot_pow4 {R : Type*} [CommRing R] (k : Fin 4 → R) :
    (∑ r : Fin 24, (∑ μ : Fin 4, (root24PosNeg r μ : R) * k μ) ^ 4) =
      12 * (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
  have h := sum_dot_pow4_of_moment4 root24PosNeg 4 root24PosNeg_moment4 k
  rw [h]
  simp only [Int.cast_ofNat]
  ring

end D4
end Base
end Vibe
