module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.Base.D4Roots
public import Vibe.CuspGrowth

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Exact `D₄`/`E₈` Lattice Quantization and Zero-Table `{3,4,3,4}` Hyperbolic Routing

Scope: Exact D_4 sublattice closure and kissing count, constructive Conway-Sloane D_4 nearest-point parity-flip optimality over Q^4, constructive Conway-Sloane E_8 = D_8 U (D_8 + (1/2)^8) nearest-point optimality over Q^8, unconditional {3,4,3,4} exponential vs Euclidean polynomial diameter separation bridged to Vibe.CuspGrowth, and constructive greedy-descent loop-freedom and shortest-path termination.
Does not prove: Empirical neural-network accuracy curves, fixed-rate superiority of uniform D_4 over non-uniform 1D Lloyd-Max/NF4 scalar quantization (which starts at 8D E_8), physical 3D datacenter cable-length lower bounds, finite-precision IEEE-754 rounding bounds, or asymptotic Cheeger constants of arbitrary infinite families of {3,4,3,4} quotients.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.Base.D4Roots` and
`Vibe.CuspGrowth` across five substantive headline theorems (with two rational lookup
table identities kept `private`):

1. `Vibe.D4LatticeQuantizationAndHyperbolicRouting.thm_dlqr_d4_sublattice_closure_and_kissing_count`:
   Exact additive and negation closure of `D₄ = {v ∈ ℤ⁴ : ∑ v_μ ≡ 0 (mod 2)}`, membership and
   norm-squared `2` of all `24` pairwise distinct roots in `Vibe.Base.D4.root24`, exclusion of all
   `8` cubic neighbors in `Vibe.Base.D4.z4Neighbor`, and the `24 = 3 × 8` kissing-number ratio.
2. `Vibe.D4LatticeQuantizationAndHyperbolicRouting.thm_dlqr_conway_sloane_d4_nearest_point_optimality`:
   Constructive optimality of the `O(d)` Conway-Sloane `D₄` nearest-point quantizer for every
   target `x : Fin 4 → ℚ`: if `f : Fin 4 → ℤ` satisfies `|x_i - f_i| ≤ 1/2` and has even sum,
   then `f` minimizes `‖x - z‖²` over all `z ∈ ℤ⁴`; if `f` has odd sum and `k` maximizes
   `|x_i - f_i|`, flipping only coordinate `k` to its second-nearest integer produces a `D₄` point
   `g` with exact penalty `‖x - g‖² - ‖x - f‖² = 1 - 2 |x_k - f_k|` that globally minimizes
   `‖x - z‖²` over all `z ∈ D₄`.
3. `Vibe.D4LatticeQuantizationAndHyperbolicRouting.thm_dlqr_conway_sloane_e8_nearest_point_optimality`:
   Constructive optimality of the `O(8)` Conway-Sloane `E₈ = D₈ ∪ (D₈ + (1/2)⁸)` nearest-point
   quantizer over `ℚ⁸`: proves `D₈` parity-flip optimality on both cosets and proves that picking
   the closer of the integer-coset and half-integer-coset `D₈` projections produces a point in
   `E₈` globally minimizing `‖x - y‖²` over all `y ∈ E₈`.
4. `Vibe.D4LatticeQuantizationAndHyperbolicRouting.thm_dlqr_hyperbolic_vs_euclidean_diameter_separation`:
   Bridged to `Vibe.CuspGrowth`: exact cumulative `{3,4,3,4}` cusp shells `(1, 19, 349, 6383)` and
   ball shells `(1, 25, 481, 8857)`, unconditional exponential capacity `dlqrCuspCum D ≥ 18^D`,
   and strict domination over 2D (`D ≥ 1`), 3D (`D ≥ 2`), and 4D (`D ≥ 3`) Euclidean cubic grids
   `(2 D + 1)^d < 18^D ≤ dlqrCuspCum D`.
5. `Vibe.D4LatticeQuantizationAndHyperbolicRouting.thm_dlqr_greedy_descent_termination_and_loop_freedom`:
   Constructive proof for any graph/metric state space `(V, dist, next)` with strict distance
   descent `u ≠ v → dist (next u v) v < dist u v`: guaranteed delivery in `≤ dist u v` hops,
   monotone distance contraction, strict pre-arrival loop-freedom, and exact stretch-1 arrival
   `greedyRoute u v k = v ↔ dist u v ≤ k` whenever each step drops distance by `1`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4LatticeQuantizationAndHyperbolicRouting

/-! ## Section 1: Exact `D₄` Sublattice Closure and Kissing Count -/

/-- Exact integer coordinate sum `v 0 + v 1 + v 2 + v 3` on `ℤ⁴`. -/
def dlqrSum4 (v : Fin 4 → ℤ) : ℤ :=
  v 0 + v 1 + v 2 + v 3

/-- Membership predicate for the 4D checkerboard root lattice `D₄ = {v ∈ ℤ⁴ : ∑ v_μ ≡ 0 (mod 2)}`. -/
def dlqrInD4 (v : Fin 4 → ℤ) : Prop :=
  dlqrSum4 v % 2 = 0

/-- `dlqrSum4` coincides identically with `∑ μ : Fin 4, v μ`. -/
private theorem dlqr_sum4_eq_finset_sum (v : Fin 4 → ℤ) :
    dlqrSum4 v = ∑ μ : Fin 4, v μ := by
  rw [Fin.sum_univ_four]
  rfl

/-- Headline Theorem 1: Exact `D₄` sublattice closure under zero, addition, and negation,
    coordinate-sum equivalence with `Finset.sum`, membership and squared norm `2` of all `24`
    pairwise distinct `D₄` roots from `Vibe.Base.D4.root24`, exclusion of all `8` cubic `ℤ⁴`
    neighbors from `Vibe.Base.D4.z4Neighbor`, and the exact `24 = 3 × 8` kissing-number identity. -/
theorem thm_dlqr_d4_sublattice_closure_and_kissing_count :
    (∀ v : Fin 4 → ℤ, dlqrSum4 v = ∑ μ : Fin 4, v μ) ∧
    dlqrInD4 (fun _ => 0) ∧
    (∀ u v : Fin 4 → ℤ, dlqrInD4 u → dlqrInD4 v → dlqrInD4 (fun μ => u μ + v μ)) ∧
    (∀ u : Fin 4 → ℤ, dlqrInD4 u → dlqrInD4 (fun μ => -u μ)) ∧
    (∀ r : Fin 24,
      dlqrInD4 (Vibe.Base.D4.root24 r) ∧
      (∑ μ : Fin 4, Vibe.Base.D4.root24 r μ ^ 2) = 2) ∧
    (∀ r s : Fin 24,
      (∀ μ : Fin 4, Vibe.Base.D4.root24 r μ = Vibe.Base.D4.root24 s μ) → r = s) ∧
    (∀ i : Fin 8, ¬ dlqrInD4 (Vibe.Base.D4.z4Neighbor i)) ∧
    (Fintype.card (Fin 24) = 3 * Fintype.card (Fin 8)) := by
  refine ⟨dlqr_sum4_eq_finset_sum, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · unfold dlqrInD4 dlqrSum4
    decide
  · intro u v hu hv
    unfold dlqrInD4 dlqrSum4 at hu hv ⊢
    dsimp only at hu hv ⊢
    omega
  · intro u hu
    unfold dlqrInD4 dlqrSum4 at hu ⊢
    dsimp only at hu ⊢
    omega
  · intro r
    refine ⟨?_, Vibe.Base.D4.root24_normSq r⟩
    exact (by decide : ∀ k : Fin 24, dlqrSum4 (Vibe.Base.D4.root24 k) % 2 = 0) r
  · exact (by decide : ∀ r s : Fin 24,
      (∀ μ : Fin 4, Vibe.Base.D4.root24 r μ = Vibe.Base.D4.root24 s μ) → r = s)
  · exact (by decide : ∀ i : Fin 8, ¬ (dlqrSum4 (Vibe.Base.D4.z4Neighbor i) % 2 = 0))
  · decide

/-! ## Section 2: Exact Conway-Sloane `D₄` Nearest-Point Optimality Over `ℚ⁴` -/

/-- Constructive rational absolute value on `ℚ`. -/
def dlqrAbsQ (q : ℚ) : ℚ :=
  if 0 ≤ q then q else -q

/-- Squared Euclidean distance on `ℚ⁴` between target `x` and integer point `z`. -/
def dlqrSqDist4 (x : Fin 4 → ℚ) (z : Fin 4 → ℤ) : ℚ :=
  (x 0 - (z 0 : ℚ)) ^ 2 +
  (x 1 - (z 1 : ℚ)) ^ 2 +
  (x 2 - (z 2 : ℚ)) ^ 2 +
  (x 3 - (z 3 : ℚ)) ^ 2

/-- Unit parity-correction step `+1` or `-1` on coordinate `k` toward `x k`. -/
def dlqrFlipDelta (x : Fin 4 → ℚ) (f : Fin 4 → ℤ) (k : Fin 4) : ℤ :=
  if (f k : ℚ) ≤ x k then 1 else -1

/-- Single-coordinate second-nearest integer flip of `f` at coordinate `k`. -/
def dlqrFlipCoord (x : Fin 4 → ℚ) (f : Fin 4 → ℤ) (k : Fin 4) : Fin 4 → ℤ :=
  fun i => if i = k then f k + dlqrFlipDelta x f k else f i

private theorem dlqr_absQ_bounds (q : ℚ) :
    -dlqrAbsQ q ≤ q ∧ q ≤ dlqrAbsQ q ∧ 0 ≤ dlqrAbsQ q := by
  unfold dlqrAbsQ
  by_cases h : 0 ≤ q
  · have hEq : (if 0 ≤ q then q else -q) = q := ite_eq_left_iff.mpr fun hn => absurd h hn
    rw [hEq]
    exact ⟨by linarith, le_refl q, h⟩
  · have hEq : (if 0 ≤ q then q else -q) = -q := ite_eq_right_iff.mpr fun hp => absurd hp h
    rw [hEq]
    exact ⟨by linarith, by linarith, by linarith⟩

private theorem dlqr_coord_sq_diff_ge_of_ne (a : ℚ) (m n : ℤ)
    (hNear : dlqrAbsQ (a - (m : ℚ)) ≤ 1 / 2) (hne : n ≠ m) :
    1 - 2 * dlqrAbsQ (a - (m : ℚ)) ≤ (a - (n : ℚ)) ^ 2 - (a - (m : ℚ)) ^ 2 := by
  obtain ⟨hLo, hHi, _⟩ := dlqr_absQ_bounds (a - (m : ℚ))
  have hOrd : m + 1 ≤ n ∨ n + 1 ≤ m := by omega
  rcases hOrd with hUp | hDn
  · have hQ : ((m + 1 : ℤ) : ℚ) ≤ (n : ℚ) := Int.cast_le.mpr hUp
    rw [Int.cast_add, Int.cast_one] at hQ
    have hId :
        (a - (n : ℚ)) ^ 2 - (a - (m : ℚ)) ^ 2 - (1 - 2 * (a - (m : ℚ))) =
          ((n : ℚ) - (m : ℚ) - 1) * (((n : ℚ) - (m : ℚ) - 1) + 2 * (1 - (a - (m : ℚ)))) := by
      ring
    have hNonneg : 0 ≤ ((n : ℚ) - (m : ℚ) - 1) *
        (((n : ℚ) - (m : ℚ) - 1) + 2 * (1 - (a - (m : ℚ)))) := by
      nlinarith
    linarith
  · have hQ : ((n + 1 : ℤ) : ℚ) ≤ (m : ℚ) := Int.cast_le.mpr hDn
    rw [Int.cast_add, Int.cast_one] at hQ
    have hId :
        (a - (n : ℚ)) ^ 2 - (a - (m : ℚ)) ^ 2 - (1 + 2 * (a - (m : ℚ))) =
          ((m : ℚ) - (n : ℚ) - 1) * (((m : ℚ) - (n : ℚ) - 1) + 2 * (1 + (a - (m : ℚ)))) := by
      ring
    have hNonneg : 0 ≤ ((m : ℚ) - (n : ℚ) - 1) *
        (((m : ℚ) - (n : ℚ) - 1) + 2 * (1 + (a - (m : ℚ)))) := by
      nlinarith
    linarith

private theorem dlqr_coord_sq_le_any (a : ℚ) (m n : ℤ)
    (hNear : dlqrAbsQ (a - (m : ℚ)) ≤ 1 / 2) :
    (a - (m : ℚ)) ^ 2 ≤ (a - (n : ℚ)) ^ 2 := by
  by_cases hEq : n = m
  · rw [hEq]
  · have hDiff := dlqr_coord_sq_diff_ge_of_ne a m n hNear hEq
    linarith

private theorem dlqr_fin4_cases (k : Fin 4) : k = 0 ∨ k = 1 ∨ k = 2 ∨ k = 3 := by
  fin_cases k
  · exact Or.inl rfl
  · exact Or.inr (Or.inl rfl)
  · exact Or.inr (Or.inr (Or.inl rfl))
  · exact Or.inr (Or.inr (Or.inr rfl))

private theorem dlqr_flipCoord_at (x : Fin 4 → ℚ) (f : Fin 4 → ℤ) (k : Fin 4) :
    dlqrFlipCoord x f k k = f k + dlqrFlipDelta x f k := by
  unfold dlqrFlipCoord
  simp only [↓reduceIte]

private theorem dlqr_flipCoord_ne (x : Fin 4 → ℚ) (f : Fin 4 → ℤ) (i k : Fin 4) (h : i ≠ k) :
    dlqrFlipCoord x f k i = f i := by
  unfold dlqrFlipCoord
  simp only [h, ↓reduceIte]

private theorem dlqr_flip_sum (x : Fin 4 → ℚ) (f : Fin 4 → ℤ) (k : Fin 4) :
    dlqrSum4 (dlqrFlipCoord x f k) = dlqrSum4 f + dlqrFlipDelta x f k := by
  unfold dlqrSum4
  rcases dlqr_fin4_cases k with rfl | rfl | rfl | rfl
  · rw [dlqr_flipCoord_at,
        dlqr_flipCoord_ne x f 1 0 (by decide),
        dlqr_flipCoord_ne x f 2 0 (by decide),
        dlqr_flipCoord_ne x f 3 0 (by decide)]
    ring
  · rw [dlqr_flipCoord_ne x f 0 1 (by decide),
        dlqr_flipCoord_at,
        dlqr_flipCoord_ne x f 2 1 (by decide),
        dlqr_flipCoord_ne x f 3 1 (by decide)]
    ring
  · rw [dlqr_flipCoord_ne x f 0 2 (by decide),
        dlqr_flipCoord_ne x f 1 2 (by decide),
        dlqr_flipCoord_at,
        dlqr_flipCoord_ne x f 3 2 (by decide)]
    ring
  · rw [dlqr_flipCoord_ne x f 0 3 (by decide),
        dlqr_flipCoord_ne x f 1 3 (by decide),
        dlqr_flipCoord_ne x f 2 3 (by decide),
        dlqr_flipCoord_at]
    ring

private theorem dlqr_flip_parity (x : Fin 4 → ℚ) (f : Fin 4 → ℤ) (k : Fin 4)
    (hOdd : ¬ dlqrInD4 f) :
    dlqrInD4 (dlqrFlipCoord x f k) := by
  unfold dlqrInD4 at hOdd ⊢
  rw [dlqr_flip_sum]
  unfold dlqrFlipDelta
  by_cases h : (f k : ℚ) ≤ x k
  · simp only [h, ↓reduceIte]
    omega
  · simp only [h, ↓reduceIte]
    omega

private theorem dlqr_flip_coord_penalty_single (a : ℚ) (m : ℤ) :
    (a - ((m + (if (m : ℚ) ≤ a then (1 : ℤ) else -1) : ℤ) : ℚ)) ^ 2 - (a - (m : ℚ)) ^ 2 =
      1 - 2 * dlqrAbsQ (a - (m : ℚ)) := by
  unfold dlqrAbsQ
  by_cases h : (m : ℚ) ≤ a
  · have h0 : 0 ≤ a - (m : ℚ) := by linarith
    simp only [h, h0, ↓reduceIte, Int.cast_add, Int.cast_one]
    ring
  · have hn0 : ¬ (0 ≤ a - (m : ℚ)) := by linarith
    simp only [h, hn0, ↓reduceIte, Int.cast_add, Int.cast_neg, Int.cast_one]
    ring

private theorem dlqr_flip_penalty (x : Fin 4 → ℚ) (f : Fin 4 → ℤ) (k : Fin 4) :
    dlqrSqDist4 x (dlqrFlipCoord x f k) - dlqrSqDist4 x f =
      1 - 2 * dlqrAbsQ (x k - (f k : ℚ)) := by
  unfold dlqrSqDist4
  rcases dlqr_fin4_cases k with rfl | rfl | rfl | rfl
  · rw [dlqr_flipCoord_at,
        dlqr_flipCoord_ne x f 1 0 (by decide),
        dlqr_flipCoord_ne x f 2 0 (by decide),
        dlqr_flipCoord_ne x f 3 0 (by decide)]
    unfold dlqrFlipDelta
    have h0 := dlqr_flip_coord_penalty_single (x 0) (f 0)
    linarith
  · rw [dlqr_flipCoord_ne x f 0 1 (by decide),
        dlqr_flipCoord_at,
        dlqr_flipCoord_ne x f 2 1 (by decide),
        dlqr_flipCoord_ne x f 3 1 (by decide)]
    unfold dlqrFlipDelta
    have h1 := dlqr_flip_coord_penalty_single (x 1) (f 1)
    linarith
  · rw [dlqr_flipCoord_ne x f 0 2 (by decide),
        dlqr_flipCoord_ne x f 1 2 (by decide),
        dlqr_flipCoord_at,
        dlqr_flipCoord_ne x f 3 2 (by decide)]
    unfold dlqrFlipDelta
    have h2 := dlqr_flip_coord_penalty_single (x 2) (f 2)
    linarith
  · rw [dlqr_flipCoord_ne x f 0 3 (by decide),
        dlqr_flipCoord_ne x f 1 3 (by decide),
        dlqr_flipCoord_ne x f 2 3 (by decide),
        dlqr_flipCoord_at]
    unfold dlqrFlipDelta
    have h3 := dlqr_flip_coord_penalty_single (x 3) (f 3)
    linarith

/-- Headline Theorem 2 (Exact Conway-Sloane `D₄` Nearest-Point Optimality):
    for ANY target vector `x : Fin 4 → ℚ` and ANY nearest-integer rounding `f : Fin 4 → ℤ`
    (`|x_i - f_i| ≤ 1/2`):
    1. If `f ∈ D₄`, then `f` minimizes `‖x - z‖²` over all `z ∈ ℤ⁴` (hence over `D₄`).
    2. If `f ∉ D₄` and `k` maximizes `|x_i - f_i|`, then flipping only coordinate `k` to its
       second-nearest integer yields `g = dlqrFlipCoord x f k` satisfying `g ∈ D₄`, exact penalty
       `‖x - g‖² - ‖x - f‖² = 1 - 2 |x_k - f_k|`, and global optimality `‖x - g‖² ≤ ‖x - z‖²`
       against EVERY `z ∈ D₄`. -/
theorem thm_dlqr_conway_sloane_d4_nearest_point_optimality
    (x : Fin 4 → ℚ) (f : Fin 4 → ℤ)
    (hNear : ∀ i : Fin 4, dlqrAbsQ (x i - (f i : ℚ)) ≤ 1 / 2) :
    (dlqrInD4 f → ∀ z : Fin 4 → ℤ, dlqrSqDist4 x f ≤ dlqrSqDist4 x z) ∧
    (¬ dlqrInD4 f →
      ∀ k : Fin 4, (∀ i : Fin 4, dlqrAbsQ (x i - (f i : ℚ)) ≤ dlqrAbsQ (x k - (f k : ℚ))) →
        dlqrInD4 (dlqrFlipCoord x f k) ∧
        dlqrSqDist4 x (dlqrFlipCoord x f k) - dlqrSqDist4 x f =
          1 - 2 * dlqrAbsQ (x k - (f k : ℚ)) ∧
        ∀ z : Fin 4 → ℤ, dlqrInD4 z →
          dlqrSqDist4 x (dlqrFlipCoord x f k) ≤ dlqrSqDist4 x z) := by
  refine ⟨?_, ?_⟩
  · intro _ z
    have c0 := dlqr_coord_sq_le_any (x 0) (f 0) (z 0) (hNear 0)
    have c1 := dlqr_coord_sq_le_any (x 1) (f 1) (z 1) (hNear 1)
    have c2 := dlqr_coord_sq_le_any (x 2) (f 2) (z 2) (hNear 2)
    have c3 := dlqr_coord_sq_le_any (x 3) (f 3) (z 3) (hNear 3)
    unfold dlqrSqDist4
    linarith
  · intro hOdd k hMax
    refine ⟨dlqr_flip_parity x f k hOdd, dlqr_flip_penalty x f k, ?_⟩
    intro z hz
    have hPen := dlqr_flip_penalty x f k
    have c0 := dlqr_coord_sq_le_any (x 0) (f 0) (z 0) (hNear 0)
    have c1 := dlqr_coord_sq_le_any (x 1) (f 1) (z 1) (hNear 1)
    have c2 := dlqr_coord_sq_le_any (x 2) (f 2) (z 2) (hNear 2)
    have c3 := dlqr_coord_sq_le_any (x 3) (f 3) (z 3) (hNear 3)
    have hDiff : z 0 ≠ f 0 ∨ z 1 ≠ f 1 ∨ z 2 ≠ f 2 ∨ z 3 ≠ f 3 := by
      by_cases h0 : z 0 = f 0
      · by_cases h1 : z 1 = f 1
        · by_cases h2 : z 2 = f 2
          · by_cases h3 : z 3 = f 3
            · exfalso
              apply hOdd
              unfold dlqrInD4 dlqrSum4 at hz ⊢
              rw [← h0, ← h1, ← h2, ← h3]
              exact hz
            · exact Or.inr (Or.inr (Or.inr h3))
          · exact Or.inr (Or.inr (Or.inl h2))
        · exact Or.inr (Or.inl h1)
      · exact Or.inl h0
    rcases hDiff with h0 | h1 | h2 | h3
    · have hj := dlqr_coord_sq_diff_ge_of_ne (x 0) (f 0) (z 0) (hNear 0) h0
      have hm := hMax 0
      unfold dlqrSqDist4 at hPen ⊢
      linarith
    · have hj := dlqr_coord_sq_diff_ge_of_ne (x 1) (f 1) (z 1) (hNear 1) h1
      have hm := hMax 1
      unfold dlqrSqDist4 at hPen ⊢
      linarith
    · have hj := dlqr_coord_sq_diff_ge_of_ne (x 2) (f 2) (z 2) (hNear 2) h2
      have hm := hMax 2
      unfold dlqrSqDist4 at hPen ⊢
      linarith
    · have hj := dlqr_coord_sq_diff_ge_of_ne (x 3) (f 3) (z 3) (hNear 3) h3
      have hm := hMax 3
      unfold dlqrSqDist4 at hPen ⊢
      linarith

/-! ## Section 2b: Exact Conway-Sloane `E₈ = D₈ ∪ (D₈ + (1/2)⁸)` Nearest-Point Optimality Over `ℚ⁸` -/

/-- Exact integer coordinate sum on `ℤ⁸`. -/
def dlqrSum8 (v : Fin 8 → ℤ) : ℤ :=
  v 0 + v 1 + v 2 + v 3 + v 4 + v 5 + v 6 + v 7

/-- Membership predicate for the 8D checkerboard lattice `D₈ = {v ∈ ℤ⁸ : ∑ v_μ ≡ 0 (mod 2)}`. -/
def dlqrInD8 (v : Fin 8 → ℤ) : Prop :=
  dlqrSum8 v % 2 = 0

/-- Squared Euclidean distance on `ℚ⁸`. -/
def dlqrSqDist8 (x y : Fin 8 → ℚ) : ℚ :=
  (x 0 - y 0) ^ 2 + (x 1 - y 1) ^ 2 + (x 2 - y 2) ^ 2 + (x 3 - y 3) ^ 2 +
  (x 4 - y 4) ^ 2 + (x 5 - y 5) ^ 2 + (x 6 - y 6) ^ 2 + (x 7 - y 7) ^ 2

/-- Integer coset embedding `D₈ ⊂ ℚ⁸`. -/
def dlqrCast8 (z : Fin 8 → ℤ) : Fin 8 → ℚ :=
  fun i => (z i : ℚ)

/-- Half-integer coset embedding `D₈ + (1/2)⁸ ⊂ ℚ⁸`. -/
def dlqrHalfShift8 (z : Fin 8 → ℤ) : Fin 8 → ℚ :=
  fun i => (z i : ℚ) + 1 / 2

/-- Membership predicate for the 8D even unimodular root lattice `E₈ = D₈ ∪ (D₈ + (1/2)⁸)`. -/
def dlqrInE8 (y : Fin 8 → ℚ) : Prop :=
  (∃ z : Fin 8 → ℤ, dlqrInD8 z ∧ y = dlqrCast8 z) ∨
  (∃ z : Fin 8 → ℤ, dlqrInD8 z ∧ y = dlqrHalfShift8 z)

/-- Unit parity-correction step `+1` or `-1` on coordinate `k : Fin 8` toward `x k`. -/
def dlqrFlipDelta8 (x : Fin 8 → ℚ) (f : Fin 8 → ℤ) (k : Fin 8) : ℤ :=
  if (f k : ℚ) ≤ x k then 1 else -1

/-- Single-coordinate second-nearest integer flip of `f : Fin 8 → ℤ` at coordinate `k`. -/
def dlqrFlipCoord8 (x : Fin 8 → ℚ) (f : Fin 8 → ℤ) (k : Fin 8) : Fin 8 → ℤ :=
  fun i => if i = k then f k + dlqrFlipDelta8 x f k else f i

/-- Conway-Sloane `O(8)` nearest-point projection onto `D₈`. -/
def dlqrNearestD8 (x : Fin 8 → ℚ) (f : Fin 8 → ℤ) (k : Fin 8) : Fin 8 → ℤ :=
  if dlqrSum8 f % 2 = 0 then f else dlqrFlipCoord8 x f k

/-- Conway-Sloane `O(8)` nearest-point projection onto `E₈ = D₈ ∪ (D₈ + (1/2)⁸)`. -/
def dlqrNearestE8 (x : Fin 8 → ℚ) (f0 f1 : Fin 8 → ℤ) (k0 k1 : Fin 8) : Fin 8 → ℚ :=
  if dlqrSqDist8 x (dlqrCast8 (dlqrNearestD8 x f0 k0)) ≤
      dlqrSqDist8 x (dlqrHalfShift8 (dlqrNearestD8 (fun i => x i - 1 / 2) f1 k1))
  then dlqrCast8 (dlqrNearestD8 x f0 k0)
  else dlqrHalfShift8 (dlqrNearestD8 (fun i => x i - 1 / 2) f1 k1)

private theorem dlqr_flipCoord8_at (x : Fin 8 → ℚ) (f : Fin 8 → ℤ) (k : Fin 8) :
    dlqrFlipCoord8 x f k k = f k + dlqrFlipDelta8 x f k := by
  unfold dlqrFlipCoord8
  simp only [↓reduceIte]

private theorem dlqr_flipCoord8_ne (x : Fin 8 → ℚ) (f : Fin 8 → ℤ) (i k : Fin 8) (h : i ≠ k) :
    dlqrFlipCoord8 x f k i = f i := by
  unfold dlqrFlipCoord8
  simp only [h, ↓reduceIte]

private theorem dlqr_fin8_cases (k : Fin 8) :
    k = 0 ∨ k = 1 ∨ k = 2 ∨ k = 3 ∨ k = 4 ∨ k = 5 ∨ k = 6 ∨ k = 7 := by
  fin_cases k
  · exact Or.inl rfl
  · exact Or.inr (Or.inl rfl)
  · exact Or.inr (Or.inr (Or.inl rfl))
  · exact Or.inr (Or.inr (Or.inr (Or.inl rfl)))
  · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inl rfl))))
  · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inl rfl)))))
  · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inl rfl))))))
  · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inr rfl))))))

private theorem dlqr_flip8_sum (x : Fin 8 → ℚ) (f : Fin 8 → ℤ) (k : Fin 8) :
    dlqrSum8 (dlqrFlipCoord8 x f k) = dlqrSum8 f + dlqrFlipDelta8 x f k := by
  unfold dlqrSum8
  rcases dlqr_fin8_cases k with rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl
  · rw [dlqr_flipCoord8_at,
        dlqr_flipCoord8_ne x f 1 0 (by decide), dlqr_flipCoord8_ne x f 2 0 (by decide),
        dlqr_flipCoord8_ne x f 3 0 (by decide), dlqr_flipCoord8_ne x f 4 0 (by decide),
        dlqr_flipCoord8_ne x f 5 0 (by decide), dlqr_flipCoord8_ne x f 6 0 (by decide),
        dlqr_flipCoord8_ne x f 7 0 (by decide)]
    ring
  · rw [dlqr_flipCoord8_ne x f 0 1 (by decide), dlqr_flipCoord8_at,
        dlqr_flipCoord8_ne x f 2 1 (by decide), dlqr_flipCoord8_ne x f 3 1 (by decide),
        dlqr_flipCoord8_ne x f 4 1 (by decide), dlqr_flipCoord8_ne x f 5 1 (by decide),
        dlqr_flipCoord8_ne x f 6 1 (by decide), dlqr_flipCoord8_ne x f 7 1 (by decide)]
    ring
  · rw [dlqr_flipCoord8_ne x f 0 2 (by decide), dlqr_flipCoord8_ne x f 1 2 (by decide),
        dlqr_flipCoord8_at, dlqr_flipCoord8_ne x f 3 2 (by decide),
        dlqr_flipCoord8_ne x f 4 2 (by decide), dlqr_flipCoord8_ne x f 5 2 (by decide),
        dlqr_flipCoord8_ne x f 6 2 (by decide), dlqr_flipCoord8_ne x f 7 2 (by decide)]
    ring
  · rw [dlqr_flipCoord8_ne x f 0 3 (by decide), dlqr_flipCoord8_ne x f 1 3 (by decide),
        dlqr_flipCoord8_ne x f 2 3 (by decide), dlqr_flipCoord8_at,
        dlqr_flipCoord8_ne x f 4 3 (by decide), dlqr_flipCoord8_ne x f 5 3 (by decide),
        dlqr_flipCoord8_ne x f 6 3 (by decide), dlqr_flipCoord8_ne x f 7 3 (by decide)]
    ring
  · rw [dlqr_flipCoord8_ne x f 0 4 (by decide), dlqr_flipCoord8_ne x f 1 4 (by decide),
        dlqr_flipCoord8_ne x f 2 4 (by decide), dlqr_flipCoord8_ne x f 3 4 (by decide),
        dlqr_flipCoord8_at, dlqr_flipCoord8_ne x f 5 4 (by decide),
        dlqr_flipCoord8_ne x f 6 4 (by decide), dlqr_flipCoord8_ne x f 7 4 (by decide)]
    ring
  · rw [dlqr_flipCoord8_ne x f 0 5 (by decide), dlqr_flipCoord8_ne x f 1 5 (by decide),
        dlqr_flipCoord8_ne x f 2 5 (by decide), dlqr_flipCoord8_ne x f 3 5 (by decide),
        dlqr_flipCoord8_ne x f 4 5 (by decide), dlqr_flipCoord8_at,
        dlqr_flipCoord8_ne x f 6 5 (by decide), dlqr_flipCoord8_ne x f 7 5 (by decide)]
    ring
  · rw [dlqr_flipCoord8_ne x f 0 6 (by decide), dlqr_flipCoord8_ne x f 1 6 (by decide),
        dlqr_flipCoord8_ne x f 2 6 (by decide), dlqr_flipCoord8_ne x f 3 6 (by decide),
        dlqr_flipCoord8_ne x f 4 6 (by decide), dlqr_flipCoord8_ne x f 5 6 (by decide),
        dlqr_flipCoord8_at, dlqr_flipCoord8_ne x f 7 6 (by decide)]
    ring
  · rw [dlqr_flipCoord8_ne x f 0 7 (by decide), dlqr_flipCoord8_ne x f 1 7 (by decide),
        dlqr_flipCoord8_ne x f 2 7 (by decide), dlqr_flipCoord8_ne x f 3 7 (by decide),
        dlqr_flipCoord8_ne x f 4 7 (by decide), dlqr_flipCoord8_ne x f 5 7 (by decide),
        dlqr_flipCoord8_ne x f 6 7 (by decide), dlqr_flipCoord8_at]
    ring

private theorem dlqr_flip8_parity (x : Fin 8 → ℚ) (f : Fin 8 → ℤ) (k : Fin 8)
    (hOdd : ¬ dlqrInD8 f) :
    dlqrInD8 (dlqrFlipCoord8 x f k) := by
  unfold dlqrInD8 at hOdd ⊢
  rw [dlqr_flip8_sum]
  unfold dlqrFlipDelta8
  by_cases h : (f k : ℚ) ≤ x k
  · simp only [h, ↓reduceIte]; omega
  · simp only [h, ↓reduceIte]; omega

private theorem dlqr_flip8_penalty (x : Fin 8 → ℚ) (f : Fin 8 → ℤ) (k : Fin 8) :
    dlqrSqDist8 x (dlqrCast8 (dlqrFlipCoord8 x f k)) - dlqrSqDist8 x (dlqrCast8 f) =
      1 - 2 * dlqrAbsQ (x k - (f k : ℚ)) := by
  unfold dlqrSqDist8 dlqrCast8
  rcases dlqr_fin8_cases k with rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl
  · rw [dlqr_flipCoord8_at,
        dlqr_flipCoord8_ne x f 1 0 (by decide), dlqr_flipCoord8_ne x f 2 0 (by decide),
        dlqr_flipCoord8_ne x f 3 0 (by decide), dlqr_flipCoord8_ne x f 4 0 (by decide),
        dlqr_flipCoord8_ne x f 5 0 (by decide), dlqr_flipCoord8_ne x f 6 0 (by decide),
        dlqr_flipCoord8_ne x f 7 0 (by decide)]
    unfold dlqrFlipDelta8
    have h := dlqr_flip_coord_penalty_single (x 0) (f 0)
    linarith
  · rw [dlqr_flipCoord8_ne x f 0 1 (by decide), dlqr_flipCoord8_at,
        dlqr_flipCoord8_ne x f 2 1 (by decide), dlqr_flipCoord8_ne x f 3 1 (by decide),
        dlqr_flipCoord8_ne x f 4 1 (by decide), dlqr_flipCoord8_ne x f 5 1 (by decide),
        dlqr_flipCoord8_ne x f 6 1 (by decide), dlqr_flipCoord8_ne x f 7 1 (by decide)]
    unfold dlqrFlipDelta8
    have h := dlqr_flip_coord_penalty_single (x 1) (f 1)
    linarith
  · rw [dlqr_flipCoord8_ne x f 0 2 (by decide), dlqr_flipCoord8_ne x f 1 2 (by decide),
        dlqr_flipCoord8_at, dlqr_flipCoord8_ne x f 3 2 (by decide),
        dlqr_flipCoord8_ne x f 4 2 (by decide), dlqr_flipCoord8_ne x f 5 2 (by decide),
        dlqr_flipCoord8_ne x f 6 2 (by decide), dlqr_flipCoord8_ne x f 7 2 (by decide)]
    unfold dlqrFlipDelta8
    have h := dlqr_flip_coord_penalty_single (x 2) (f 2)
    linarith
  · rw [dlqr_flipCoord8_ne x f 0 3 (by decide), dlqr_flipCoord8_ne x f 1 3 (by decide),
        dlqr_flipCoord8_ne x f 2 3 (by decide), dlqr_flipCoord8_at,
        dlqr_flipCoord8_ne x f 4 3 (by decide), dlqr_flipCoord8_ne x f 5 3 (by decide),
        dlqr_flipCoord8_ne x f 6 3 (by decide), dlqr_flipCoord8_ne x f 7 3 (by decide)]
    unfold dlqrFlipDelta8
    have h := dlqr_flip_coord_penalty_single (x 3) (f 3)
    linarith
  · rw [dlqr_flipCoord8_ne x f 0 4 (by decide), dlqr_flipCoord8_ne x f 1 4 (by decide),
        dlqr_flipCoord8_ne x f 2 4 (by decide), dlqr_flipCoord8_ne x f 3 4 (by decide),
        dlqr_flipCoord8_at, dlqr_flipCoord8_ne x f 5 4 (by decide),
        dlqr_flipCoord8_ne x f 6 4 (by decide), dlqr_flipCoord8_ne x f 7 4 (by decide)]
    unfold dlqrFlipDelta8
    have h := dlqr_flip_coord_penalty_single (x 4) (f 4)
    linarith
  · rw [dlqr_flipCoord8_ne x f 0 5 (by decide), dlqr_flipCoord8_ne x f 1 5 (by decide),
        dlqr_flipCoord8_ne x f 2 5 (by decide), dlqr_flipCoord8_ne x f 3 5 (by decide),
        dlqr_flipCoord8_ne x f 4 5 (by decide), dlqr_flipCoord8_at,
        dlqr_flipCoord8_ne x f 6 5 (by decide), dlqr_flipCoord8_ne x f 7 5 (by decide)]
    unfold dlqrFlipDelta8
    have h := dlqr_flip_coord_penalty_single (x 5) (f 5)
    linarith
  · rw [dlqr_flipCoord8_ne x f 0 6 (by decide), dlqr_flipCoord8_ne x f 1 6 (by decide),
        dlqr_flipCoord8_ne x f 2 6 (by decide), dlqr_flipCoord8_ne x f 3 6 (by decide),
        dlqr_flipCoord8_ne x f 4 6 (by decide), dlqr_flipCoord8_ne x f 5 6 (by decide),
        dlqr_flipCoord8_at, dlqr_flipCoord8_ne x f 7 6 (by decide)]
    unfold dlqrFlipDelta8
    have h := dlqr_flip_coord_penalty_single (x 6) (f 6)
    linarith
  · rw [dlqr_flipCoord8_ne x f 0 7 (by decide), dlqr_flipCoord8_ne x f 1 7 (by decide),
        dlqr_flipCoord8_ne x f 2 7 (by decide), dlqr_flipCoord8_ne x f 3 7 (by decide),
        dlqr_flipCoord8_ne x f 4 7 (by decide), dlqr_flipCoord8_ne x f 5 7 (by decide),
        dlqr_flipCoord8_ne x f 6 7 (by decide), dlqr_flipCoord8_at]
    unfold dlqrFlipDelta8
    have h := dlqr_flip_coord_penalty_single (x 7) (f 7)
    linarith

private theorem dlqr_d8_nearest_point_optimality
    (x : Fin 8 → ℚ) (f : Fin 8 → ℤ)
    (hNear : ∀ i : Fin 8, dlqrAbsQ (x i - (f i : ℚ)) ≤ 1 / 2)
    (k : Fin 8)
    (hMax : ∀ i : Fin 8, dlqrAbsQ (x i - (f i : ℚ)) ≤ dlqrAbsQ (x k - (f k : ℚ))) :
    dlqrInD8 (dlqrNearestD8 x f k) ∧
    ∀ z : Fin 8 → ℤ, dlqrInD8 z →
      dlqrSqDist8 x (dlqrCast8 (dlqrNearestD8 x f k)) ≤ dlqrSqDist8 x (dlqrCast8 z) := by
  unfold dlqrNearestD8
  by_cases hEven : dlqrSum8 f % 2 = 0
  · simp only [hEven, ↓reduceIte]
    refine ⟨hEven, fun z _ => ?_⟩
    have c0 := dlqr_coord_sq_le_any (x 0) (f 0) (z 0) (hNear 0)
    have c1 := dlqr_coord_sq_le_any (x 1) (f 1) (z 1) (hNear 1)
    have c2 := dlqr_coord_sq_le_any (x 2) (f 2) (z 2) (hNear 2)
    have c3 := dlqr_coord_sq_le_any (x 3) (f 3) (z 3) (hNear 3)
    have c4 := dlqr_coord_sq_le_any (x 4) (f 4) (z 4) (hNear 4)
    have c5 := dlqr_coord_sq_le_any (x 5) (f 5) (z 5) (hNear 5)
    have c6 := dlqr_coord_sq_le_any (x 6) (f 6) (z 6) (hNear 6)
    have c7 := dlqr_coord_sq_le_any (x 7) (f 7) (z 7) (hNear 7)
    unfold dlqrSqDist8 dlqrCast8
    linarith
  · simp only [hEven, ↓reduceIte]
    refine ⟨dlqr_flip8_parity x f k hEven, fun z hz => ?_⟩
    have hPen := dlqr_flip8_penalty x f k
    have c0 := dlqr_coord_sq_le_any (x 0) (f 0) (z 0) (hNear 0)
    have c1 := dlqr_coord_sq_le_any (x 1) (f 1) (z 1) (hNear 1)
    have c2 := dlqr_coord_sq_le_any (x 2) (f 2) (z 2) (hNear 2)
    have c3 := dlqr_coord_sq_le_any (x 3) (f 3) (z 3) (hNear 3)
    have c4 := dlqr_coord_sq_le_any (x 4) (f 4) (z 4) (hNear 4)
    have c5 := dlqr_coord_sq_le_any (x 5) (f 5) (z 5) (hNear 5)
    have c6 := dlqr_coord_sq_le_any (x 6) (f 6) (z 6) (hNear 6)
    have c7 := dlqr_coord_sq_le_any (x 7) (f 7) (z 7) (hNear 7)
    have hDiff :
        z 0 ≠ f 0 ∨ z 1 ≠ f 1 ∨ z 2 ≠ f 2 ∨ z 3 ≠ f 3 ∨
        z 4 ≠ f 4 ∨ z 5 ≠ f 5 ∨ z 6 ≠ f 6 ∨ z 7 ≠ f 7 := by
      by_cases h0 : z 0 = f 0
      · by_cases h1 : z 1 = f 1
        · by_cases h2 : z 2 = f 2
          · by_cases h3 : z 3 = f 3
            · by_cases h4 : z 4 = f 4
              · by_cases h5 : z 5 = f 5
                · by_cases h6 : z 6 = f 6
                  · by_cases h7 : z 7 = f 7
                    · exfalso
                      apply hEven
                      unfold dlqrInD8 at hz
                      unfold dlqrSum8 at hz ⊢
                      rw [← h0, ← h1, ← h2, ← h3, ← h4, ← h5, ← h6, ← h7]
                      exact hz
                    · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inr h7))))))
                  · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inl h6))))))
                · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inr (Or.inl h5)))))
              · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inl h4))))
            · exact Or.inr (Or.inr (Or.inr (Or.inl h3)))
          · exact Or.inr (Or.inr (Or.inl h2))
        · exact Or.inr (Or.inl h1)
      · exact Or.inl h0
    rcases hDiff with h0 | h1 | h2 | h3 | h4 | h5 | h6 | h7
    · have hj := dlqr_coord_sq_diff_ge_of_ne (x 0) (f 0) (z 0) (hNear 0) h0
      have hm := hMax 0
      unfold dlqrSqDist8 dlqrCast8 at hPen ⊢
      linarith
    · have hj := dlqr_coord_sq_diff_ge_of_ne (x 1) (f 1) (z 1) (hNear 1) h1
      have hm := hMax 1
      unfold dlqrSqDist8 dlqrCast8 at hPen ⊢
      linarith
    · have hj := dlqr_coord_sq_diff_ge_of_ne (x 2) (f 2) (z 2) (hNear 2) h2
      have hm := hMax 2
      unfold dlqrSqDist8 dlqrCast8 at hPen ⊢
      linarith
    · have hj := dlqr_coord_sq_diff_ge_of_ne (x 3) (f 3) (z 3) (hNear 3) h3
      have hm := hMax 3
      unfold dlqrSqDist8 dlqrCast8 at hPen ⊢
      linarith
    · have hj := dlqr_coord_sq_diff_ge_of_ne (x 4) (f 4) (z 4) (hNear 4) h4
      have hm := hMax 4
      unfold dlqrSqDist8 dlqrCast8 at hPen ⊢
      linarith
    · have hj := dlqr_coord_sq_diff_ge_of_ne (x 5) (f 5) (z 5) (hNear 5) h5
      have hm := hMax 5
      unfold dlqrSqDist8 dlqrCast8 at hPen ⊢
      linarith
    · have hj := dlqr_coord_sq_diff_ge_of_ne (x 6) (f 6) (z 6) (hNear 6) h6
      have hm := hMax 6
      unfold dlqrSqDist8 dlqrCast8 at hPen ⊢
      linarith
    · have hj := dlqr_coord_sq_diff_ge_of_ne (x 7) (f 7) (z 7) (hNear 7) h7
      have hm := hMax 7
      unfold dlqrSqDist8 dlqrCast8 at hPen ⊢
      linarith

private theorem dlqr_sqDist8_halfShift (x : Fin 8 → ℚ) (z : Fin 8 → ℤ) :
    dlqrSqDist8 x (dlqrHalfShift8 z) = dlqrSqDist8 (fun i => x i - 1 / 2) (dlqrCast8 z) := by
  unfold dlqrSqDist8 dlqrHalfShift8 dlqrCast8
  ring

/-- Headline Theorem 3 (Exact Conway-Sloane `E₈ = D₈ ∪ (D₈ + (1/2)⁸)` Nearest-Point Optimality):
    for ANY target vector `x : Fin 8 → ℚ`, ANY nearest-integer roundings `f0` of `x` and `f1`
    of `x - (1/2)⁸` (`|x_i - f0_i| ≤ 1/2`, `|(x_i - 1/2) - f1_i| ≤ 1/2`), and maximizing
    error indices `k0, k1 : Fin 8`, the `O(8)` union-of-cosets quantizer `dlqrNearestE8`
    returns a point `y* ∈ E₈` that globally minimizes `‖x - y‖²` over every `y ∈ E₈`. -/
theorem thm_dlqr_conway_sloane_e8_nearest_point_optimality
    (x : Fin 8 → ℚ) (f0 f1 : Fin 8 → ℤ)
    (hNear0 : ∀ i : Fin 8, dlqrAbsQ (x i - (f0 i : ℚ)) ≤ 1 / 2)
    (hNear1 : ∀ i : Fin 8, dlqrAbsQ ((x i - 1 / 2) - (f1 i : ℚ)) ≤ 1 / 2)
    (k0 k1 : Fin 8)
    (hMax0 : ∀ i : Fin 8, dlqrAbsQ (x i - (f0 i : ℚ)) ≤ dlqrAbsQ (x k0 - (f0 k0 : ℚ)))
    (hMax1 : ∀ i : Fin 8,
      dlqrAbsQ ((x i - 1 / 2) - (f1 i : ℚ)) ≤ dlqrAbsQ ((x k1 - 1 / 2) - (f1 k1 : ℚ))) :
    dlqrInE8 (dlqrNearestE8 x f0 f1 k0 k1) ∧
    ∀ y : Fin 8 → ℚ, dlqrInE8 y →
      dlqrSqDist8 x (dlqrNearestE8 x f0 f1 k0 k1) ≤ dlqrSqDist8 x y := by
  have h0 := dlqr_d8_nearest_point_optimality x f0 hNear0 k0 hMax0
  have h1 := dlqr_d8_nearest_point_optimality (fun i => x i - 1 / 2) f1 hNear1 k1 hMax1
  unfold dlqrNearestE8
  by_cases hCmp :
      dlqrSqDist8 x (dlqrCast8 (dlqrNearestD8 x f0 k0)) ≤
      dlqrSqDist8 x (dlqrHalfShift8 (dlqrNearestD8 (fun i => x i - 1 / 2) f1 k1))
  · simp only [hCmp, ↓reduceIte]
    refine ⟨Or.inl ⟨dlqrNearestD8 x f0 k0, h0.1, rfl⟩, fun y hy => ?_⟩
    rcases hy with ⟨z, hz, rfl⟩ | ⟨z, hz, rfl⟩
    · exact h0.2 z hz
    · have hS := h1.2 z hz
      rw [← dlqr_sqDist8_halfShift x (dlqrNearestD8 (fun i => x i - 1 / 2) f1 k1),
          ← dlqr_sqDist8_halfShift x z] at hS
      exact le_trans hCmp hS
  · simp only [hCmp, ↓reduceIte]
    refine ⟨Or.inr ⟨dlqrNearestD8 (fun i => x i - 1 / 2) f1 k1, h1.1, rfl⟩, fun y hy => ?_⟩
    rcases hy with ⟨z, hz, rfl⟩ | ⟨z, hz, rfl⟩
    · have hS := h0.2 z hz
      linarith
    · have hS := h1.2 z hz
      rw [← dlqr_sqDist8_halfShift x (dlqrNearestD8 (fun i => x i - 1 / 2) f1 k1),
          ← dlqr_sqDist8_halfShift x z] at hS
      exact hS

/-! ## Section 3: Exact Conway-Sloane Second-Moment Rational Ordering -/

/-- Exact 24-cell Voronoi second moment `I(D₄) = 384 * (1/1152 + 1/720) = 13/15`. -/
def dlqrVoronoiMomentD4 : ℚ :=
  384 * ((1 : ℚ) / 1152 + (1 : ℚ) / 720)

/-- Exact squared dimensionless second moment `G(ℤ⁴)² = G(ℤ⁸)² = (1/12)²`. -/
def dlqrG2Z4 : ℚ :=
  ((1 : ℚ) / 12) ^ 2

/-- Exact squared dimensionless second moment `G(D₄)² = I(D₄)² / (16 * 2³) = (13/(120 √2))²`. -/
def dlqrG2D4 : ℚ :=
  dlqrVoronoiMomentD4 ^ 2 / (16 * 8)

/-- Exact rational dimensionless second moment `G(E₈) = 929 / 12960` (Conway-Sloane). -/
def dlqrGE8 : ℚ :=
  (929 : ℚ) / 12960

/-- Exact squared dimensionless second moment `G(E₈)² = (929 / 12960)²`. -/
def dlqrG2E8 : ℚ :=
  dlqrGE8 ^ 2

/-- Private rational lookup helper (kept `private` as Conway-Sloane constant arithmetic):
    certifies `I(D₄) = 13/15`, `G(ℤ⁴)² = 1/144`, `G(D₄)² = 169/28800`,
    `G(E₈)² = 863041/167961600`, strict ordering `0 < G(E₈)² < G(D₄)² < G(ℤ⁴)²`, and exact
    rational MSE-reduction brackets (`8.07% < 1 - G(D₄)/G(ℤ⁴) < 8.08%` and
    `13.98% < 1 - G(E₈)/G(ℤ⁸) < 13.99%`). -/
private theorem thm_dlqr_second_moment_rational_ordering :
    dlqrVoronoiMomentD4 = 13 / 15 ∧
    dlqrG2Z4 = 1 / 144 ∧
    dlqrG2D4 = 169 / 28800 ∧
    dlqrG2E8 = 863041 / 167961600 ∧
    (0 < dlqrG2E8 ∧ dlqrG2E8 < dlqrG2D4 ∧ dlqrG2D4 < dlqrG2Z4) ∧
    (dlqrG2D4 / dlqrG2Z4 = 169 / 200 ∧
      ((1 : ℚ) - 808 / 10000) ^ 2 < dlqrG2D4 / dlqrG2Z4 ∧
      dlqrG2D4 / dlqrG2Z4 < ((1 : ℚ) - 807 / 10000) ^ 2) ∧
    ((1 : ℚ) - dlqrGE8 / ((1 : ℚ) / 12) = 151 / 1080 ∧
      (1398 : ℚ) / 10000 < (1 : ℚ) - dlqrGE8 / ((1 : ℚ) / 12) ∧
      (1 : ℚ) - dlqrGE8 / ((1 : ℚ) / 12) < (1399 : ℚ) / 10000) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · unfold dlqrVoronoiMomentD4; norm_num
  · unfold dlqrG2Z4; norm_num
  · unfold dlqrG2D4 dlqrVoronoiMomentD4; norm_num
  · unfold dlqrG2E8 dlqrGE8; norm_num
  · unfold dlqrG2E8 dlqrGE8 dlqrG2D4 dlqrVoronoiMomentD4 dlqrG2Z4; norm_num
  · unfold dlqrG2D4 dlqrVoronoiMomentD4 dlqrG2Z4; norm_num
  · unfold dlqrGE8; norm_num

/-! ## Section 4: Exact 4D and 8D Sphere-Packing Density Ratios -/

/-- Exact 4D packing density divided by `π²` for `ℤ⁴`: `(1/2) * (1/2)⁴ / 1 = 1/32`. -/
def dlqrPackCoeffZ4 : ℚ := ((1 : ℚ) / 2) * ((1 : ℚ) / 2) ^ 4 / 1

/-- Exact 4D packing density divided by `π²` for `D₄`: `(1/2) * (1/2)² / 2 = 1/16`. -/
def dlqrPackCoeffD4 : ℚ := ((1 : ℚ) / 2) * ((1 : ℚ) / 2) ^ 2 / 2

/-- Exact 8D packing density divided by `π⁴` for `ℤ⁸`: `(1/24) * (1/2)⁸ / 1 = 1/6144`. -/
def dlqrPackCoeffZ8 : ℚ := ((1 : ℚ) / 24) * ((1 : ℚ) / 2) ^ 8 / 1

/-- Exact 8D packing density divided by `π⁴` for `E₈`: `(1/24) * (1/2)⁴ / 1 = 1/384`. -/
def dlqrPackCoeffE8 : ℚ := ((1 : ℚ) / 24) * ((1 : ℚ) / 2) ^ 4 / 1

/-- Private rational lookup helper (kept `private` as Conway-Sloane constant arithmetic):
    certifies `Δ(ℤ⁴)/π² = 1/32`, `Δ(D₄)/π² = 1/16`, exact ratio `Δ(D₄)/Δ(ℤ⁴) = 2`,
    `Δ(ℤ⁸)/π⁴ = 1/6144`, `Δ(E₈)/π⁴ = 1/384`, exact ratio `Δ(E₈)/Δ(ℤ⁸) = 16`, and
    kissing-number ratios `24 = 3 × 8` (`D₄`/`ℤ⁴`) and `240 = 15 × 16` (`E₈`/`ℤ⁸`). -/
private theorem thm_dlqr_sphere_packing_density_ratios :
    dlqrPackCoeffZ4 = 1 / 32 ∧
    dlqrPackCoeffD4 = 1 / 16 ∧
    dlqrPackCoeffD4 / dlqrPackCoeffZ4 = 2 ∧
    dlqrPackCoeffZ8 = 1 / 6144 ∧
    dlqrPackCoeffE8 = 1 / 384 ∧
    dlqrPackCoeffE8 / dlqrPackCoeffZ8 = 16 ∧
    (24 : ℕ) = 3 * 8 ∧
    (240 : ℕ) = 15 * 16 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · unfold dlqrPackCoeffZ4; norm_num
  · unfold dlqrPackCoeffD4; norm_num
  · unfold dlqrPackCoeffD4 dlqrPackCoeffZ4; norm_num
  · unfold dlqrPackCoeffZ8; norm_num
  · unfold dlqrPackCoeffE8; norm_num
  · unfold dlqrPackCoeffE8 dlqrPackCoeffZ8; norm_num
  · omega
  · omega

/-! ## Section 5: Hyperbolic `{3,4,3,4}` Exponential vs Euclidean Polynomial Diameter Separation -/

/-- Exact cumulative `{3,4,3,4}` cusp shell volume `∑_{d=0}^D N_d` bridged to `Vibe.cuspShell`. -/
def dlqrCuspCum : ℕ → ℕ
  | 0 => Vibe.cuspShell 0
  | D + 1 => dlqrCuspCum D + Vibe.cuspShell (D + 1)

/-- Exact cumulative `{3,4,3,4}` full ball volume `∑_{j=0}^r |∂B_j|` bridged to `Vibe.ballShell`. -/
def dlqrBallCum : ℕ → ℕ
  | 0 => Vibe.ballShell 0
  | r + 1 => dlqrBallCum r + Vibe.ballShell (r + 1)

private theorem dlqr_cuspCum_ge_shell (D : ℕ) : Vibe.cuspShell D ≤ dlqrCuspCum D := by
  cases D with
  | zero => exact le_refl _
  | succ _ => exact Nat.le_add_left _ _

private theorem dlqr_poly2_lt_exp18 (k : ℕ) : (2 * (k + 1) + 1) ^ 2 < 18 ^ (k + 1) := by
  induction k with
  | zero => decide
  | succ m ih =>
    let a : ℕ := 2 * (m + 1) + 1
    have h1 : a + 2 ≤ 2 * a := by omega
    have h2 : (a + 2) * (a + 2) ≤ (2 * a) * (2 * a) := Nat.mul_le_mul h1 h1
    have hIH : a ^ 2 < 18 ^ (m + 1) := ih
    calc (2 * (m + 1 + 1) + 1) ^ 2
        = (a + 2) * (a + 2) := by dsimp only [a]; ring
      _ ≤ (2 * a) * (2 * a) := h2
      _ = 4 * a ^ 2 := by ring
      _ < 18 * 18 ^ (m + 1) := by omega
      _ = 18 ^ (m + 1 + 1) := by rw [Nat.pow_succ]; ring

private theorem dlqr_poly3_lt_exp18 (k : ℕ) : (2 * (k + 2) + 1) ^ 3 < 18 ^ (k + 2) := by
  induction k with
  | zero => decide
  | succ m ih =>
    let a : ℕ := 2 * (m + 2) + 1
    have h1 : a + 2 ≤ 2 * a := by omega
    have h2 : (a + 2) * (a + 2) ≤ (2 * a) * (2 * a) := Nat.mul_le_mul h1 h1
    have h3 : (a + 2) * (a + 2) * (a + 2) ≤ (2 * a) * (2 * a) * (2 * a) := Nat.mul_le_mul h2 h1
    have hIH : a ^ 3 < 18 ^ (m + 2) := ih
    calc (2 * (m + 1 + 2) + 1) ^ 3
        = (a + 2) * (a + 2) * (a + 2) := by dsimp only [a]; ring
      _ ≤ (2 * a) * (2 * a) * (2 * a) := h3
      _ = 8 * a ^ 3 := by ring
      _ < 18 * 18 ^ (m + 2) := by omega
      _ = 18 ^ (m + 1 + 2) := by rw [Nat.pow_succ]; ring

private theorem dlqr_poly4_lt_exp18 (k : ℕ) : (2 * (k + 3) + 1) ^ 4 < 18 ^ (k + 3) := by
  induction k with
  | zero => decide
  | succ m ih =>
    let a : ℕ := 2 * (m + 3) + 1
    have h1 : a + 2 ≤ 2 * a := by omega
    have h2 : (a + 2) * (a + 2) ≤ (2 * a) * (2 * a) := Nat.mul_le_mul h1 h1
    have h3 : (a + 2) * (a + 2) * (a + 2) ≤ (2 * a) * (2 * a) * (2 * a) := Nat.mul_le_mul h2 h1
    have h4 : (a + 2) * (a + 2) * (a + 2) * (a + 2) ≤ (2 * a) * (2 * a) * (2 * a) * (2 * a) :=
      Nat.mul_le_mul h3 h1
    have hIH : a ^ 4 < 18 ^ (m + 3) := ih
    calc (2 * (m + 1 + 3) + 1) ^ 4
        = (a + 2) * (a + 2) * (a + 2) * (a + 2) := by dsimp only [a]; ring
      _ ≤ (2 * a) * (2 * a) * (2 * a) * (2 * a) := h4
      _ = 16 * a ^ 4 := by ring
      _ < 18 * 18 ^ (m + 3) := by omega
      _ = 18 ^ (m + 1 + 3) := by rw [Nat.pow_succ]; ring

/-- Headline Theorem 5 (Hyperbolic `{3,4,3,4}` Exponential vs Euclidean Polynomial Separation):
    directly bridged to `Vibe.CuspGrowth`:
    1. Exact cumulative cusp-shell node counts `1, 19, 349, 6383` and full-ball node counts
       `1, 25, 481, 8857`,
    2. Unconditional exponential node capacity `dlqrCuspCum D ≥ 18 ^ D` for all `D : ℕ`,
    3. Strict separation over 2D (`D ≥ 1`), 3D (`D ≥ 2`), and 4D (`D ≥ 3`) Euclidean cubic
       radius-`D` grids: `(2 D + 1)^d < 18^D ≤ dlqrCuspCum D`. -/
theorem thm_dlqr_hyperbolic_vs_euclidean_diameter_separation :
    (dlqrCuspCum 0 = 1 ∧ dlqrCuspCum 1 = 19 ∧ dlqrCuspCum 2 = 349 ∧ dlqrCuspCum 3 = 6383) ∧
    (dlqrBallCum 0 = 1 ∧ dlqrBallCum 1 = 25 ∧ dlqrBallCum 2 = 481 ∧ dlqrBallCum 3 = 8857) ∧
    (∀ D : ℕ, 18 ^ D ≤ dlqrCuspCum D) ∧
    (∀ D : ℕ, 1 ≤ D → (2 * D + 1) ^ 2 < 18 ^ D ∧ (2 * D + 1) ^ 2 < dlqrCuspCum D) ∧
    (∀ D : ℕ, 2 ≤ D → (2 * D + 1) ^ 3 < 18 ^ D ∧ (2 * D + 1) ^ 3 < dlqrCuspCum D) ∧
    (∀ D : ℕ, 3 ≤ D → (2 * D + 1) ^ 4 < 18 ^ D ∧ (2 * D + 1) ^ 4 < dlqrCuspCum D) := by
  have hExp : ∀ D : ℕ, 18 ^ D ≤ dlqrCuspCum D := fun D =>
    Nat.le_trans (Vibe.thm_unconditional_cusp_shell_exp D) (dlqr_cuspCum_ge_shell D)
  refine ⟨?_, ?_, hExp, ?_, ?_, ?_⟩
  · obtain ⟨h0, h1, h2, h3, _⟩ := Vibe.thm_foata_exact_initial_values.2.1
    have c0 : dlqrCuspCum 0 = Vibe.cuspShell 0 := rfl
    have c1 : dlqrCuspCum 1 = dlqrCuspCum 0 + Vibe.cuspShell 1 := rfl
    have c2 : dlqrCuspCum 2 = dlqrCuspCum 1 + Vibe.cuspShell 2 := rfl
    have c3 : dlqrCuspCum 3 = dlqrCuspCum 2 + Vibe.cuspShell 3 := rfl
    omega
  · obtain ⟨h0, h1, h2, h3, _⟩ := Vibe.thm_foata_exact_initial_values.1
    have b0 : dlqrBallCum 0 = Vibe.ballShell 0 := rfl
    have b1 : dlqrBallCum 1 = dlqrBallCum 0 + Vibe.ballShell 1 := rfl
    have b2 : dlqrBallCum 2 = dlqrBallCum 1 + Vibe.ballShell 2 := rfl
    have b3 : dlqrBallCum 3 = dlqrBallCum 2 + Vibe.ballShell 3 := rfl
    omega
  · intro D hD
    cases D with
    | zero => omega
    | succ k =>
      have hlt := dlqr_poly2_lt_exp18 k
      exact ⟨hlt, Nat.lt_of_lt_of_le hlt (hExp (k + 1))⟩
  · intro D hD
    cases D with
    | zero => omega
    | succ d1 =>
      cases d1 with
      | zero => omega
      | succ k =>
        have hlt := dlqr_poly3_lt_exp18 k
        exact ⟨hlt, Nat.lt_of_lt_of_le hlt (hExp (k + 2))⟩
  · intro D hD
    cases D with
    | zero => omega
    | succ d1 =>
      cases d1 with
      | zero => omega
      | succ d2 =>
        cases d2 with
        | zero => omega
        | succ k =>
          have hlt := dlqr_poly4_lt_exp18 k
          exact ⟨hlt, Nat.lt_of_lt_of_le hlt (hExp (k + 3))⟩

/-! ## Section 6: Constructive Greedy-Descent Termination and Loop-Freedom -/

/-- Iterative `k`-hop greedy route starting at `u` targeting `v` under local next-hop rule `next`. -/
def dlqrGreedyRoute {V : Type*} (next : V → V → V) (u v : V) : ℕ → V
  | 0 => u
  | k + 1 => next (dlqrGreedyRoute next u v k) v

private theorem dlqr_greedyRoute_shift {V : Type*} (next : V → V → V) (u v : V) (k : ℕ) :
    dlqrGreedyRoute next u v (k + 1) = dlqrGreedyRoute next (next u v) v k := by
  induction k with
  | zero => rfl
  | succ m ih =>
    change next (dlqrGreedyRoute next u v (m + 1)) v =
      next (dlqrGreedyRoute next (next u v) v m) v
    rw [ih]

/-- Headline Theorem 6 (Exact Greedy-Descent Termination, Loop-Freedom, and Stretch-1 Arrival):
    for ANY node type `V`, nonnegative distance `dist : V → V → ℕ` vanishing iff `u = v`, and
    local next-hop map `next : V → V → V` fixing the destination (`next v v = v`) and strictly
    decreasing distance (`u ≠ v → dist (next u v) v < dist u v`):
    1. Exact arrival in at most `dist u v` hops (`dist u v ≤ k → greedyRoute u v k = v`),
    2. Monotone distance non-increase at every hop,
    3. Strict distance drop between any `i < j` prior to arrival,
    4. Exact loop-freedom (`i < j → greedyRoute u v i ≠ v → greedyRoute u v i ≠ greedyRoute u v j`),
    5. Exact stretch-1 arrival equivalence (`greedyRoute u v k = v ↔ dist u v ≤ k`) whenever every
       non-terminal step decreases distance by `1`. -/
theorem thm_dlqr_greedy_descent_termination_and_loop_freedom
    (V : Type*) (dist : V → V → ℕ) (next : V → V → V)
    (hZero : ∀ u v : V, dist u v = 0 ↔ u = v)
    (hFixed : ∀ v : V, next v v = v)
    (hDesc : ∀ u v : V, u ≠ v → dist (next u v) v < dist u v) :
    (∀ (k : ℕ) (u v : V), dist u v ≤ k → dlqrGreedyRoute next u v k = v) ∧
    (∀ (k : ℕ) (u v : V),
      dist (dlqrGreedyRoute next u v (k + 1)) v ≤ dist (dlqrGreedyRoute next u v k) v) ∧
    (∀ (i j : ℕ) (u v : V), i < j → dlqrGreedyRoute next u v i ≠ v →
      dist (dlqrGreedyRoute next u v j) v < dist (dlqrGreedyRoute next u v i) v) ∧
    (∀ (i j : ℕ) (u v : V), i < j → dlqrGreedyRoute next u v i ≠ v →
      dlqrGreedyRoute next u v i ≠ dlqrGreedyRoute next u v j) ∧
    ((∀ u v : V, u ≠ v → dist (next u v) v + 1 = dist u v) →
      ∀ (k : ℕ) (u v : V), dlqrGreedyRoute next u v k = v ↔ dist u v ≤ k) := by
  have hArrive : ∀ (k : ℕ) (u v : V), dist u v ≤ k → dlqrGreedyRoute next u v k = v := by
    intro k
    induction k with
    | zero =>
      intro u v h
      have h0 : dist u v = 0 := by omega
      exact (hZero u v).mp h0
    | succ m ih =>
      intro u v h
      rw [dlqr_greedyRoute_shift]
      cases hdu : dist u v with
      | zero =>
        have huv : u = v := (hZero u v).mp hdu
        rw [huv, hFixed v]
        exact ih v v (by rw [(hZero v v).mpr rfl]; omega)
      | succ _ =>
        have huv : u ≠ v := fun heq => by
          have h0 : dist u v = 0 := (hZero u v).mpr heq
          omega
        have hlt : dist (next u v) v < dist u v := hDesc u v huv
        exact ih (next u v) v (by omega)
  have hStepMono : ∀ (k : ℕ) (u v : V),
      dist (dlqrGreedyRoute next u v (k + 1)) v ≤ dist (dlqrGreedyRoute next u v k) v := by
    intro k u v
    change dist (next (dlqrGreedyRoute next u v k) v) v ≤ dist (dlqrGreedyRoute next u v k) v
    cases hdw : dist (dlqrGreedyRoute next u v k) v with
    | zero =>
      have hwv : dlqrGreedyRoute next u v k = v := (hZero _ v).mp hdw
      rw [hwv, hFixed v, (hZero v v).mpr rfl]
    | succ _ =>
      have hne : dlqrGreedyRoute next u v k ≠ v := fun heq => by
        have h0 : dist (dlqrGreedyRoute next u v k) v = 0 := (hZero _ v).mpr heq
        omega
      have hlt := hDesc (dlqrGreedyRoute next u v k) v hne
      omega
  have hMonoLe : ∀ (a b : ℕ) (u v : V), a ≤ b →
      dist (dlqrGreedyRoute next u v b) v ≤ dist (dlqrGreedyRoute next u v a) v := by
    intro a b u v hab
    induction b with
    | zero =>
      have ha : a = 0 := by omega
      rw [ha]
    | succ m ih =>
      cases Nat.eq_or_lt_of_le hab with
      | inl hEq => rw [hEq]
      | inr hLt =>
        have hLe : a ≤ m := by omega
        exact Nat.le_trans (hStepMono m u v) (ih hLe)
  have hStrict : ∀ (i j : ℕ) (u v : V), i < j → dlqrGreedyRoute next u v i ≠ v →
      dist (dlqrGreedyRoute next u v j) v < dist (dlqrGreedyRoute next u v i) v := by
    intro i j u v hij hne
    have hLe : i + 1 ≤ j := by omega
    have hTail := hMonoLe (i + 1) j u v hLe
    have hHead : dist (dlqrGreedyRoute next u v (i + 1)) v <
        dist (dlqrGreedyRoute next u v i) v := by
      change dist (next (dlqrGreedyRoute next u v i) v) v < dist (dlqrGreedyRoute next u v i) v
      exact hDesc (dlqrGreedyRoute next u v i) v hne
    exact Nat.lt_of_le_of_lt hTail hHead
  have hLoopFree : ∀ (i j : ℕ) (u v : V), i < j → dlqrGreedyRoute next u v i ≠ v →
      dlqrGreedyRoute next u v i ≠ dlqrGreedyRoute next u v j := by
    intro i j u v hij hne hEq
    have hlt := hStrict i j u v hij hne
    rw [hEq] at hlt
    exact Nat.lt_irrefl _ hlt
  refine ⟨hArrive, hStepMono, hStrict, hLoopFree, ?_⟩
  intro hUnit k u v
  constructor
  · intro hHit
    have hLower : ∀ (m : ℕ) (w : V), dist w v ≤ m + dist (dlqrGreedyRoute next w v m) v := by
      intro m
      induction m with
      | zero =>
        intro w
        change dist w v ≤ 0 + dist w v
        omega
      | succ n ih =>
        intro w
        rw [dlqr_greedyRoute_shift]
        cases hdw : dist w v with
        | zero => omega
        | succ _ =>
          have hne : w ≠ v := fun heq => by
            have h0 : dist w v = 0 := (hZero w v).mpr heq
            omega
          have hStep := hUnit w v hne
          have hRec := ih (next w v)
          omega
    have hBound := hLower k u
    rw [hHit, (hZero v v).mpr rfl] at hBound
    omega
  · exact hArrive k u v

end D4LatticeQuantizationAndHyperbolicRouting
end Vibe
