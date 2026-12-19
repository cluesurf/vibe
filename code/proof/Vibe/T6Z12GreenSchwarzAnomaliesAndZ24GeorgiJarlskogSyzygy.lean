module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# `T⁶ / ℤ₁₂-I` Green-Schwarz Anomaly Universality and `Spin(10)` Abelian Georgi-Jarlskog Syzygy

Scope: Three constructive, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) the even integral `E₈ = D₈ ∪ (D₈ + (1 / 2)⁸)` lattice closure, general `E₈`-shift preservation
    of heterotic orbifold modular-invariance level matching, exact `T⁶ / ℤ₁₂-I` Calabi-Yau twist
    `v = (1 / 12, 4 / 12, -5 / 12)` (`12 v² = 7 / 2`), canonical shift
    `V = (0⁵, 1 / 12, 4 / 12, 19 / 12)` (`12 V² = 63 / 2`, `12 (V² - v²) = 28 ∈ 2 ℤ`), exact `E₈`
    lattice shift equivalence `V - V_standard = (0⁷, 2)` (norm-squared `4`, integral even coordinate
    sum `2`), and exact modular-invariance level matching for the three anomalous hidden-sector
    completions (`Order-6`, `Order-2`, `Order-3`),
(2) exact `Spin(10)` rational charge algebra `(q_X, Y, T_{3R}, B - L, I₁₀, I_color)` on all five
    Standard Model chiral fermion multiplets `(Q, uᶜ, dᶜ, L, eᶜ)` inside `16_L`, exact 3-dimensional
    Cartan basis span `{1, I₁₀, 2 T_{3R}}` (with linear independence proof), the universal Abelian
    Georgi-Jarlskog syzygy `n(Q) + n(dᶜ) = n(L) + n(eᶜ)` for arbitrary generation-dependent Abelian
    coefficients `(c₀, c_X, c_Y, c_R, c_{BL})`, the exact color-Casimir obstruction break
    `(n(Q) + n(dᶜ)) - (n(L) + n(eᶜ)) = 2 c_color` (raising the charge-space rank from `3` to `4`
    and nonzero iff `c_color ≠ 0`), and the explicit `ℤ / 24` benchmark obstruction witness across all
    three generations (`-2`, `+3`, `-1`),
(3) exact first-principles untwisted `(27, 3)` `A₂` multiplet trace derivation (`Tr(Q₈³) = -162`,
    `Tr(Q₃² Q₈) = 54`, `Tr(Q₃) = Tr(Q₈) = 0`), exact rational untwisted-plus-twisted sector-by-sector
    `A₂` anomaly cancellation (`-162 + 162 = 0`, `54 + (-54) = 0`) on both crystallographic
    `T⁶ / ℤ₁₂-I` lattices (`E₆` with `25 - 1 = 24` and `F₄ × A₂` with `29 - 5 = 24` net `E₆`
    generations), exact `ℚ¹⁶` orthogonal Cartan rotation `(Q₃, Q₈, Q_hidden) ↦ (Q_A, Q_non₁, Q_non₂)`
    with exact Kac-Moody normalizations `k = 2 ‖Q‖²`, the general symbolic Green-Schwarz universality
    rotation theorem, and exact verification of all Green-Schwarz universality ratios (including all
    7 ratios at `C_GS = 18` with `Tr(Q_A) = 432`, all 5 ratios at `C_GS = 72` with `Tr(Q_A) = 1728`,
    and all 6 ratios at `C_GS = 162` with `Tr(Q_A) = 3888`) together with identical vanishing of all
    non-anomalous gravitational, non-Abelian, and pure/mixed cubic traces.

Does not prove: Branch-and-bound lattice enumeration of individual twisted-sector states
`P + k V`, `P' + k V'` (`k = 1..11`), Smith Normal Form computation of the `GL(6, ℤ)` Coxeter
fixed-torus trace tables `χ̃(θᵏ, θˡ)`, right-moving `SO(8)` chirality/CPT pairing across twisted
oscillators, or numerical 18-observable PDG RGE + `2T` (`τ = ω`) Levenberg-Marquardt Yukawa fits
(all audited deterministically in exact `BigInt`/`BigRational` and double precision in the companion
TypeScript laboratory). In Section 3, the untwisted `(27, 3)` traces are derived directly from the
`A₂` triplet weights and `E₆` dimension `27`, while the per-sector twisted rational trace totals
(`k = 1..11`) and basis gauge traces are imported from that exact spectrum audit and proved to
satisfy exact sector-sum cancellation, orthogonal `ℚ¹⁶` basis rotation, Green-Schwarz universality,
and non-anomalous anomaly vanishing.

Headline theorems:
1. `Vibe.T6Z12GreenSchwarzAnomaliesAndZ24GeorgiJarlskogSyzygy.thm_t6_z12_modular_invariance_and_standard_embedding_shift`
2. `Vibe.T6Z12GreenSchwarzAnomaliesAndZ24GeorgiJarlskogSyzygy.thm_spin10_abelian_georgi_jarlskog_syzygy_and_color_casimir_break`
3. `Vibe.T6Z12GreenSchwarzAnomaliesAndZ24GeorgiJarlskogSyzygy.thm_t6_z12_green_schwarz_universality_and_anomaly_cancellation`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

namespace Vibe
namespace T6Z12GreenSchwarzAnomaliesAndZ24GeorgiJarlskogSyzygy

open scoped BigOperators

/-! ## Section 1: `E₈` Even Integral Lattice and `T⁶ / ℤ₁₂-I` Heterotic Level Matching -/

/-- Standard Euclidean inner product on `ℚⁿ`. -/
def rationalInnerProduct {dimension : ℕ} (left right : Fin dimension → ℚ) : ℚ :=
  ∑ index : Fin dimension, left index * right index

/-- Standard Euclidean squared norm `v · v` on `ℚⁿ`. -/
def rationalNormSquared {dimension : ℕ} (vector : Fin dimension → ℚ) : ℚ :=
  rationalInnerProduct vector vector

/-- Exact membership in the even self-dual `E₈ = D₈ ∪ (D₈ + (1 / 2)⁸)` lattice inside `ℚ⁸`:
    either all coordinates are integers with even sum, or all coordinates are half-integers
    `z_i + 1 / 2` with `∑ z_i` even (equivalently `∑ (z_i + 1 / 2) = ∑ z_i + 4` even). -/
def IsInE8Lattice (vector : Fin 8 → ℚ) : Prop :=
  (∃ coordinates : Fin 8 → ℤ,
      (∀ index : Fin 8, vector index = (coordinates index : ℚ)) ∧
      Even (∑ index : Fin 8, coordinates index)) ∨
  (∃ coordinates : Fin 8 → ℤ,
      (∀ index : Fin 8, vector index = (coordinates index : ℚ) + 1 / 2) ∧
      Even (∑ index : Fin 8, coordinates index))

/-- Exact heterotic orbifold modular-invariance level-matching condition of order `N`:
    `N V ∈ E₈`, `N V' ∈ E₈`, and `N (V² + V'² - v²) ∈ 2 ℤ`. -/
def IsModularInvariantLevelMatched (order : ℕ) (twist : Fin 3 → ℚ)
    (observableShift hiddenShift : Fin 8 → ℚ) : Prop :=
  IsInE8Lattice (fun index => (order : ℚ) * observableShift index) ∧
  IsInE8Lattice (fun index => (order : ℚ) * hiddenShift index) ∧
  ∃ integerHalfLevel : ℤ,
    (order : ℚ) *
      (rationalNormSquared observableShift +
        rationalNormSquared hiddenShift -
        rationalNormSquared twist) =
    ((2 * integerHalfLevel : ℤ) : ℚ)

/-- Canonical `T⁶ / ℤ₁₂-I` Calabi-Yau twist vector `v = (1 / 12, 4 / 12, -5 / 12)`. -/
def orbifoldTwistVector : Fin 3 → ℚ :=
  ![1 / 12, 4 / 12, -5 / 12]

/-- Canonical `T⁶ / ℤ₁₂-I` observable `E₈` gauge shift `V = (0⁵, 1 / 12, 4 / 12, 19 / 12)`. -/
def canonicalObservableShift : Fin 8 → ℚ :=
  ![0, 0, 0, 0, 0, 1 / 12, 4 / 12, 19 / 12]

/-- Standard-embedding `T⁶ / ℤ₁₂-I` observable `E₈` gauge shift `V_standard = (0⁵, 1 / 12, 4 / 12, -5 / 12)`. -/
def standardEmbeddingObservableShift : Fin 8 → ℚ :=
  ![0, 0, 0, 0, 0, 1 / 12, 4 / 12, -5 / 12]

/-- Zero hidden-sector `E₈'` shift `V' = (0⁸)`. -/
def zeroHiddenShift : Fin 8 → ℚ :=
  fun _ => 0

/-- Difference vector `V - V_standard = (0⁷, 2)` connecting the canonical and standard-embedding shifts. -/
def shiftDifferenceVector : Fin 8 → ℚ :=
  fun index => canonicalObservableShift index - standardEmbeddingObservableShift index

/-- Order-6 anomalous hidden-sector shift `V' = (0³, 1 / 6, 1 / 6, 1 / 6, 1 / 2, 1)` giving
    `E₆ × SO(10)' × SU(3)' × U(1)³` with `C_GS = 18`. -/
def hiddenShiftOrderSix : Fin 8 → ℚ :=
  ![0, 0, 0, 1 / 6, 1 / 6, 1 / 6, 1 / 2, 1]

/-- Order-2 anomalous hidden-sector shift `V' = (1, 0⁷)` giving `E₆ × SO(16)' × U(1)²`
    with `C_GS = 72`. -/
def hiddenShiftOrderTwo : Fin 8 → ℚ :=
  ![1, 0, 0, 0, 0, 0, 0, 0]

/-- Order-3 anomalous hidden-sector shift `V' = (1 / 3, 1 / 3, 2 / 3, 0⁵)` giving
    `E₆ × E₆' × SU(3)' × U(1)²` with `C_GS = 162`. -/
def hiddenShiftOrderThree : Fin 8 → ℚ :=
  ![1 / 3, 1 / 3, 2 / 3, 0, 0, 0, 0, 0]

private theorem even_integer_square_minus_self (value : ℤ) : Even (value * value - value) := by
  rcases Int.even_or_odd value with ⟨half, rfl⟩ | ⟨half, rfl⟩
  · refine ⟨2 * half * half - half, ?_⟩
    ring
  · refine ⟨2 * half * half + half, ?_⟩
    ring

private theorem even_integer_square_plus_self (value : ℤ) : Even (value * value + value) := by
  rcases Int.even_or_odd value with ⟨half, rfl⟩ | ⟨half, rfl⟩
  · refine ⟨2 * half * half + half, ?_⟩
    ring
  · refine ⟨2 * half * half + 3 * half + 1, ?_⟩
    ring

private theorem even_sum_of_even_terms {dimension : ℕ} (terms : Fin dimension → ℤ)
    (hEven : ∀ index : Fin dimension, Even (terms index)) :
    Even (∑ index : Fin dimension, terms index) := by
  choose halves hHalves using hEven
  refine ⟨∑ index : Fin dimension, halves index, ?_⟩
  rw [← Finset.sum_add_distrib]
  apply Finset.sum_congr rfl
  intro index _
  exact hHalves index

private theorem e8_lattice_norm_squared_even {vector : Fin 8 → ℚ} (hMember : IsInE8Lattice vector) :
    ∃ integerHalfNorm : ℤ, rationalNormSquared vector = ((2 * integerHalfNorm : ℤ) : ℚ) := by
  rcases hMember with ⟨coordinates, hCoord, hSumEven⟩ | ⟨coordinates, hCoord, hSumEven⟩
  · have hDiffEven :
        Even (∑ index : Fin 8, (coordinates index * coordinates index - coordinates index)) :=
      even_sum_of_even_terms _ (fun index => even_integer_square_minus_self (coordinates index))
    rcases hDiffEven with ⟨halfDiff, hHalfDiff⟩
    rcases hSumEven with ⟨halfSum, hHalfSum⟩
    have hSquareSum :
        ∑ index : Fin 8, coordinates index * coordinates index = 2 * (halfDiff + halfSum) := by
      have hSplit :
          ∑ index : Fin 8, (coordinates index * coordinates index - coordinates index) =
            (∑ index : Fin 8, coordinates index * coordinates index) -
              ∑ index : Fin 8, coordinates index :=
        Finset.sum_sub_distrib _ _
      linarith
    refine ⟨halfDiff + halfSum, ?_⟩
    unfold rationalNormSquared rationalInnerProduct
    have hCast :
        (∑ index : Fin 8, vector index * vector index) =
          ((∑ index : Fin 8, coordinates index * coordinates index : ℤ) : ℚ) := by
      push_cast
      apply Finset.sum_congr rfl
      intro index _
      rw [hCoord index]
    rw [hCast, hSquareSum]
  · have hPlusEven :
        Even (∑ index : Fin 8, (coordinates index * coordinates index + coordinates index)) :=
      even_sum_of_even_terms _ (fun index => even_integer_square_plus_self (coordinates index))
    rcases hPlusEven with ⟨halfPlus, hHalfPlus⟩
    refine ⟨halfPlus + 1, ?_⟩
    unfold rationalNormSquared rationalInnerProduct
    have hExpand :
        (∑ index : Fin 8, vector index * vector index) =
          ((∑ index : Fin 8, (coordinates index * coordinates index + coordinates index) : ℤ) : ℚ) + 2 := by
      have hQuarter : (∑ _index : Fin 8, (1 / 4 : ℚ)) = 2 := by
        simp
        norm_num
      calc
        ∑ index : Fin 8, vector index * vector index
            = ∑ index : Fin 8,
                (((coordinates index * coordinates index + coordinates index : ℤ) : ℚ) + 1 / 4) := by
              apply Finset.sum_congr rfl
              intro index _
              rw [hCoord index]
              push_cast
              ring
        _ = (∑ index : Fin 8,
                ((coordinates index * coordinates index + coordinates index : ℤ) : ℚ)) +
              ∑ _index : Fin 8, (1 / 4 : ℚ) := Finset.sum_add_distrib
        _ = ((∑ index : Fin 8, (coordinates index * coordinates index + coordinates index) : ℤ) : ℚ) + 2 := by
              rw [hQuarter]
              push_cast
              rfl
    rw [hExpand, hHalfPlus]
    push_cast
    ring

private theorem e8_lattice_inner_product_integral {left right : Fin 8 → ℚ}
    (hLeft : IsInE8Lattice left) (hRight : IsInE8Lattice right) :
    ∃ integerDot : ℤ, rationalInnerProduct left right = (integerDot : ℚ) := by
  unfold rationalInnerProduct
  rcases hLeft with ⟨leftCoord, hLeftCoord, hLeftEven⟩ | ⟨leftCoord, hLeftCoord, hLeftEven⟩ <;>
  rcases hRight with ⟨rightCoord, hRightCoord, hRightEven⟩ | ⟨rightCoord, hRightCoord, hRightEven⟩
  · refine ⟨∑ index : Fin 8, leftCoord index * rightCoord index, ?_⟩
    push_cast
    apply Finset.sum_congr rfl
    intro index _
    rw [hLeftCoord index, hRightCoord index]
  · rcases hLeftEven with ⟨halfLeft, hHalfLeft⟩
    refine ⟨(∑ index : Fin 8, leftCoord index * rightCoord index) + halfLeft, ?_⟩
    have hSumLeft : (∑ index : Fin 8, (leftCoord index : ℚ)) = (2 * halfLeft : ℚ) := by
      have hInt : ((∑ index : Fin 8, leftCoord index : ℤ) : ℚ) = ((halfLeft + halfLeft : ℤ) : ℚ) := by
        rw [hHalfLeft]
      push_cast at hInt ⊢
      linarith
    calc
      ∑ index : Fin 8, left index * right index
          = ∑ index : Fin 8,
              ((leftCoord index : ℚ) * (rightCoord index : ℚ) + (1 / 2 : ℚ) * (leftCoord index : ℚ)) := by
            apply Finset.sum_congr rfl
            intro index _
            rw [hLeftCoord index, hRightCoord index]
            ring
      _ = (∑ index : Fin 8, (leftCoord index : ℚ) * (rightCoord index : ℚ)) +
            (1 / 2 : ℚ) * ∑ index : Fin 8, (leftCoord index : ℚ) := by
            rw [Finset.sum_add_distrib, ← Finset.mul_sum]
      _ = (((∑ index : Fin 8, leftCoord index * rightCoord index) + halfLeft : ℤ) : ℚ) := by
            rw [hSumLeft]
            push_cast
            ring
  · rcases hRightEven with ⟨halfRight, hHalfRight⟩
    refine ⟨(∑ index : Fin 8, leftCoord index * rightCoord index) + halfRight, ?_⟩
    have hSumRight : (∑ index : Fin 8, (rightCoord index : ℚ)) = (2 * halfRight : ℚ) := by
      have hInt : ((∑ index : Fin 8, rightCoord index : ℤ) : ℚ) = ((halfRight + halfRight : ℤ) : ℚ) := by
        rw [hHalfRight]
      push_cast at hInt ⊢
      linarith
    calc
      ∑ index : Fin 8, left index * right index
          = ∑ index : Fin 8,
              ((leftCoord index : ℚ) * (rightCoord index : ℚ) + (1 / 2 : ℚ) * (rightCoord index : ℚ)) := by
            apply Finset.sum_congr rfl
            intro index _
            rw [hLeftCoord index, hRightCoord index]
            ring
      _ = (∑ index : Fin 8, (leftCoord index : ℚ) * (rightCoord index : ℚ)) +
            (1 / 2 : ℚ) * ∑ index : Fin 8, (rightCoord index : ℚ) := by
            rw [Finset.sum_add_distrib, ← Finset.mul_sum]
      _ = (((∑ index : Fin 8, leftCoord index * rightCoord index) + halfRight : ℤ) : ℚ) := by
            rw [hSumRight]
            push_cast
            ring
  · rcases hLeftEven with ⟨halfLeft, hHalfLeft⟩
    rcases hRightEven with ⟨halfRight, hHalfRight⟩
    refine ⟨(∑ index : Fin 8, leftCoord index * rightCoord index) + halfLeft + halfRight + 2, ?_⟩
    have hSumLeft : (∑ index : Fin 8, (leftCoord index : ℚ)) = (2 * halfLeft : ℚ) := by
      have hInt : ((∑ index : Fin 8, leftCoord index : ℤ) : ℚ) = ((halfLeft + halfLeft : ℤ) : ℚ) := by
        rw [hHalfLeft]
      push_cast at hInt ⊢
      linarith
    have hSumRight : (∑ index : Fin 8, (rightCoord index : ℚ)) = (2 * halfRight : ℚ) := by
      have hInt : ((∑ index : Fin 8, rightCoord index : ℤ) : ℚ) = ((halfRight + halfRight : ℤ) : ℚ) := by
        rw [hHalfRight]
      push_cast at hInt ⊢
      linarith
    have hQuarter : (∑ _index : Fin 8, (1 / 4 : ℚ)) = 2 := by
      simp
      norm_num
    calc
      ∑ index : Fin 8, left index * right index
          = ∑ index : Fin 8,
              (((leftCoord index : ℚ) * (rightCoord index : ℚ) +
                (1 / 2 : ℚ) * (leftCoord index : ℚ) +
                (1 / 2 : ℚ) * (rightCoord index : ℚ)) + (1 / 4 : ℚ)) := by
            apply Finset.sum_congr rfl
            intro index _
            rw [hLeftCoord index, hRightCoord index]
            ring
      _ = ((∑ index : Fin 8, (leftCoord index : ℚ) * (rightCoord index : ℚ)) +
            (1 / 2 : ℚ) * ∑ index : Fin 8, (leftCoord index : ℚ) +
            (1 / 2 : ℚ) * ∑ index : Fin 8, (rightCoord index : ℚ)) +
            ∑ _index : Fin 8, (1 / 4 : ℚ) := by
            simp only [Finset.sum_add_distrib, ← Finset.mul_sum]
      _ = (((∑ index : Fin 8, leftCoord index * rightCoord index) + halfLeft + halfRight + 2 : ℤ) : ℚ) := by
            rw [hSumLeft, hSumRight, hQuarter]
            push_cast
            ring

private theorem e8_lattice_zero : IsInE8Lattice (fun _ => 0) := by
  left
  refine ⟨fun _ => 0, ?_, ?_⟩
  · intro index; simp
  · exact ⟨0, by simp⟩

private theorem e8_lattice_add_closed {left right : Fin 8 → ℚ}
    (hLeft : IsInE8Lattice left) (hRight : IsInE8Lattice right) :
    IsInE8Lattice (fun index => left index + right index) := by
  rcases hLeft with ⟨leftCoord, hLeftCoord, hLeftEven⟩ | ⟨leftCoord, hLeftCoord, hLeftEven⟩ <;>
  rcases hRight with ⟨rightCoord, hRightCoord, hRightEven⟩ | ⟨rightCoord, hRightCoord, hRightEven⟩
  · left
    refine ⟨fun index => leftCoord index + rightCoord index, ?_, ?_⟩
    · intro index
      dsimp only
      rw [hLeftCoord index, hRightCoord index]
      push_cast
      ring
    · rw [Finset.sum_add_distrib]
      exact hLeftEven.add hRightEven
  · right
    refine ⟨fun index => leftCoord index + rightCoord index, ?_, ?_⟩
    · intro index
      dsimp only
      rw [hLeftCoord index, hRightCoord index]
      push_cast
      ring
    · rw [Finset.sum_add_distrib]
      exact hLeftEven.add hRightEven
  · right
    refine ⟨fun index => leftCoord index + rightCoord index, ?_, ?_⟩
    · intro index
      dsimp only
      rw [hLeftCoord index, hRightCoord index]
      push_cast
      ring
    · rw [Finset.sum_add_distrib]
      exact hLeftEven.add hRightEven
  · left
    refine ⟨fun index => leftCoord index + rightCoord index + 1, ?_, ?_⟩
    · intro index
      dsimp only
      rw [hLeftCoord index, hRightCoord index]
      push_cast
      ring
    · rcases hLeftEven with ⟨halfLeft, hHalfLeft⟩
      rcases hRightEven with ⟨halfRight, hHalfRight⟩
      refine ⟨halfLeft + halfRight + 4, ?_⟩
      simp only [Finset.sum_add_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
        nsmul_eq_mul]
      omega

private theorem e8_lattice_scale_natural_closed (scale : ℕ) {vector : Fin 8 → ℚ}
    (hMember : IsInE8Lattice vector) :
    IsInE8Lattice (fun index => (scale : ℚ) * vector index) := by
  induction scale with
  | zero =>
    have hFun : (fun index : Fin 8 => ((0 : ℕ) : ℚ) * vector index) = fun _ => 0 := by
      funext index; simp
    rw [hFun]
    exact e8_lattice_zero
  | succ previous hPrevious =>
    have hFun :
        (fun index : Fin 8 => (((previous + 1 : ℕ) : ℚ) * vector index)) =
          fun index => (previous : ℚ) * vector index + vector index := by
      funext index
      push_cast
      ring
    rw [hFun]
    exact e8_lattice_add_closed hPrevious hMember

private theorem modular_invariance_preserved_by_e8_shift (order : ℕ)
    (twist : Fin 3 → ℚ) (baseShift hiddenShift latticeVector : Fin 8 → ℚ)
    (hBase : IsModularInvariantLevelMatched order twist baseShift hiddenShift)
    (hLattice : IsInE8Lattice latticeVector) :
    IsModularInvariantLevelMatched order twist
      (fun index => baseShift index + latticeVector index) hiddenShift := by
  rcases hBase with ⟨hBaseE8, hHiddenE8, ⟨halfBase, hLevelBase⟩⟩
  refine ⟨?_, hHiddenE8, ?_⟩
  · have hScaled :
        (fun index : Fin 8 => (order : ℚ) * (baseShift index + latticeVector index)) =
          fun index => (order : ℚ) * baseShift index + (order : ℚ) * latticeVector index := by
      funext index; ring
    rw [hScaled]
    exact e8_lattice_add_closed hBaseE8 (e8_lattice_scale_natural_closed order hLattice)
  · rcases e8_lattice_inner_product_integral hBaseE8 hLattice with ⟨dotInteger, hDotInteger⟩
    rcases e8_lattice_norm_squared_even hLattice with ⟨halfLatticeNorm, hLatticeNorm⟩
    refine ⟨halfBase + dotInteger + (order : ℤ) * halfLatticeNorm, ?_⟩
    have hNormExpand :
        rationalNormSquared (fun index => baseShift index + latticeVector index) =
          rationalNormSquared baseShift +
            2 * rationalInnerProduct baseShift latticeVector +
            rationalNormSquared latticeVector := by
      unfold rationalNormSquared rationalInnerProduct
      calc
        ∑ index : Fin 8, (baseShift index + latticeVector index) * (baseShift index + latticeVector index)
            = ∑ index : Fin 8,
                (baseShift index * baseShift index +
                  2 * (baseShift index * latticeVector index) +
                  latticeVector index * latticeVector index) := by
              apply Finset.sum_congr rfl
              intro index _
              ring
        _ = (∑ index : Fin 8, baseShift index * baseShift index) +
              2 * (∑ index : Fin 8, baseShift index * latticeVector index) +
              ∑ index : Fin 8, latticeVector index * latticeVector index := by
              simp only [Finset.sum_add_distrib, ← Finset.mul_sum]
    have hDotScale :
        (order : ℚ) * rationalInnerProduct baseShift latticeVector = (dotInteger : ℚ) := by
      rw [← hDotInteger]
      unfold rationalInnerProduct
      rw [Finset.mul_sum]
      apply Finset.sum_congr rfl
      intro index _
      ring
    calc
      (order : ℚ) *
          (rationalNormSquared (fun index => baseShift index + latticeVector index) +
            rationalNormSquared hiddenShift -
            rationalNormSquared twist)
          = (order : ℚ) *
              (rationalNormSquared baseShift + rationalNormSquared hiddenShift -
                rationalNormSquared twist) +
              2 * ((order : ℚ) * rationalInnerProduct baseShift latticeVector) +
              (order : ℚ) * rationalNormSquared latticeVector := by
            rw [hNormExpand]
            ring
      _ = ((2 * halfBase : ℤ) : ℚ) + 2 * (dotInteger : ℚ) +
            (order : ℚ) * ((2 * halfLatticeNorm : ℤ) : ℚ) := by
            rw [hLevelBase, hDotScale, hLatticeNorm]
      _ = ((2 * (halfBase + dotInteger + (order : ℤ) * halfLatticeNorm) : ℤ) : ℚ) := by
            push_cast
            ring

private theorem orbifold_twist_calabi_yau_and_norm :
    (∑ index : Fin 3, orbifoldTwistVector index) = 0 ∧
    12 * rationalNormSquared orbifoldTwistVector = 7 / 2 := by
  constructor
  · simp [orbifoldTwistVector, Fin.sum_univ_three]
    norm_num
  · simp [rationalNormSquared, rationalInnerProduct, orbifoldTwistVector, Fin.sum_univ_three]
    norm_num

private theorem canonical_and_standard_shift_level_matching :
    12 * rationalNormSquared canonicalObservableShift = 63 / 2 ∧
    12 * rationalNormSquared standardEmbeddingObservableShift = 7 / 2 ∧
    12 * (rationalNormSquared canonicalObservableShift - rationalNormSquared orbifoldTwistVector) = 28 ∧
    12 * (rationalNormSquared standardEmbeddingObservableShift - rationalNormSquared orbifoldTwistVector) = 0 := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · simp [rationalNormSquared, rationalInnerProduct, canonicalObservableShift, Fin.sum_univ_eight]
    norm_num
  · simp [rationalNormSquared, rationalInnerProduct, standardEmbeddingObservableShift, Fin.sum_univ_eight]
    norm_num
  · simp [rationalNormSquared, rationalInnerProduct, canonicalObservableShift, orbifoldTwistVector,
      Fin.sum_univ_eight, Fin.sum_univ_three]
    norm_num
  · simp [rationalNormSquared, rationalInnerProduct, standardEmbeddingObservableShift, orbifoldTwistVector,
      Fin.sum_univ_eight, Fin.sum_univ_three]

private theorem shift_difference_in_e8_lattice :
    shiftDifferenceVector = ![0, 0, 0, 0, 0, 0, 0, 2] ∧
    rationalNormSquared shiftDifferenceVector = 4 ∧
    (∑ index : Fin 8, shiftDifferenceVector index) = 2 ∧
    IsInE8Lattice shiftDifferenceVector := by
  have hEq : shiftDifferenceVector = ![0, 0, 0, 0, 0, 0, 0, 2] := by
    funext index
    fin_cases index <;>
      (simp [shiftDifferenceVector, canonicalObservableShift, standardEmbeddingObservableShift];
        try norm_num)
  refine ⟨hEq, ?_, ?_, ?_⟩
  · rw [hEq]
    simp [rationalNormSquared, rationalInnerProduct, Fin.sum_univ_eight]
    norm_num
  · rw [hEq]
    simp [Fin.sum_univ_eight]
  · left
    refine ⟨![0, 0, 0, 0, 0, 0, 0, 2], ?_, ?_⟩
    · intro index
      rw [hEq]
      fin_cases index <;> simp
    · refine ⟨1, ?_⟩
      simp [Fin.sum_univ_eight]

private theorem standard_and_canonical_shifts_modular_invariant :
    IsModularInvariantLevelMatched 12 orbifoldTwistVector standardEmbeddingObservableShift zeroHiddenShift ∧
    IsModularInvariantLevelMatched 12 orbifoldTwistVector canonicalObservableShift zeroHiddenShift := by
  have hStandard :
      IsModularInvariantLevelMatched 12 orbifoldTwistVector
        standardEmbeddingObservableShift zeroHiddenShift := by
    refine ⟨?_, ?_, ⟨0, ?_⟩⟩
    · left
      refine ⟨![0, 0, 0, 0, 0, 1, 4, -5], ?_, ⟨0, by simp [Fin.sum_univ_eight]⟩⟩
      intro index
      fin_cases index <;> simp [standardEmbeddingObservableShift] <;> norm_num
    · have hZero : (fun index : Fin 8 => ((12 : ℕ) : ℚ) * zeroHiddenShift index) = fun _ => 0 := by
        funext index; simp [zeroHiddenShift]
      rw [hZero]
      exact e8_lattice_zero
    · simp [rationalNormSquared, rationalInnerProduct, standardEmbeddingObservableShift,
        zeroHiddenShift, orbifoldTwistVector, Fin.sum_univ_eight, Fin.sum_univ_three]
  have hCanonicalEq :
      canonicalObservableShift =
        fun index => standardEmbeddingObservableShift index + shiftDifferenceVector index := by
    funext index
    unfold shiftDifferenceVector
    ring
  refine ⟨hStandard, ?_⟩
  rw [hCanonicalEq]
  exact modular_invariance_preserved_by_e8_shift 12 orbifoldTwistVector
    standardEmbeddingObservableShift zeroHiddenShift shiftDifferenceVector
    hStandard shift_difference_in_e8_lattice.2.2.2

private theorem anomalous_hidden_shifts_modular_invariant :
    (IsModularInvariantLevelMatched 12 orbifoldTwistVector canonicalObservableShift hiddenShiftOrderSix ∧
      12 * (rationalNormSquared canonicalObservableShift + rationalNormSquared hiddenShiftOrderSix -
        rationalNormSquared orbifoldTwistVector) = 44) ∧
    (IsModularInvariantLevelMatched 12 orbifoldTwistVector canonicalObservableShift hiddenShiftOrderTwo ∧
      12 * (rationalNormSquared canonicalObservableShift + rationalNormSquared hiddenShiftOrderTwo -
        rationalNormSquared orbifoldTwistVector) = 40) ∧
    (IsModularInvariantLevelMatched 12 orbifoldTwistVector canonicalObservableShift hiddenShiftOrderThree ∧
      12 * (rationalNormSquared canonicalObservableShift + rationalNormSquared hiddenShiftOrderThree -
        rationalNormSquared orbifoldTwistVector) = 36) := by
  have hCanonE8 : IsInE8Lattice (fun index => ((12 : ℕ) : ℚ) * canonicalObservableShift index) :=
    standard_and_canonical_shifts_modular_invariant.2.1
  refine ⟨⟨⟨hCanonE8, ?_, ⟨22, ?_⟩⟩, ?_⟩, ⟨⟨hCanonE8, ?_, ⟨20, ?_⟩⟩, ?_⟩,
    ⟨⟨hCanonE8, ?_, ⟨18, ?_⟩⟩, ?_⟩⟩
  · left
    refine ⟨![0, 0, 0, 2, 2, 2, 6, 12], ?_, ⟨12, by simp [Fin.sum_univ_eight]⟩⟩
    intro index
    fin_cases index <;> simp [hiddenShiftOrderSix] <;> norm_num
  · simp [rationalNormSquared, rationalInnerProduct, canonicalObservableShift, hiddenShiftOrderSix,
      orbifoldTwistVector, Fin.sum_univ_eight, Fin.sum_univ_three]
    norm_num
  · simp [rationalNormSquared, rationalInnerProduct, canonicalObservableShift, hiddenShiftOrderSix,
      orbifoldTwistVector, Fin.sum_univ_eight, Fin.sum_univ_three]
    norm_num
  · left
    refine ⟨![12, 0, 0, 0, 0, 0, 0, 0], ?_, ⟨6, by simp [Fin.sum_univ_eight]⟩⟩
    intro index
    fin_cases index <;> simp [hiddenShiftOrderTwo]
  · simp [rationalNormSquared, rationalInnerProduct, canonicalObservableShift, hiddenShiftOrderTwo,
      orbifoldTwistVector, Fin.sum_univ_eight, Fin.sum_univ_three]
    norm_num
  · simp [rationalNormSquared, rationalInnerProduct, canonicalObservableShift, hiddenShiftOrderTwo,
      orbifoldTwistVector, Fin.sum_univ_eight, Fin.sum_univ_three]
    norm_num
  · left
    refine ⟨![4, 4, 8, 0, 0, 0, 0, 0], ?_, ⟨8, by simp [Fin.sum_univ_eight]⟩⟩
    intro index
    fin_cases index <;> simp [hiddenShiftOrderThree] <;> norm_num
  · simp [rationalNormSquared, rationalInnerProduct, canonicalObservableShift, hiddenShiftOrderThree,
      orbifoldTwistVector, Fin.sum_univ_eight, Fin.sum_univ_three]
    norm_num
  · simp [rationalNormSquared, rationalInnerProduct, canonicalObservableShift, hiddenShiftOrderThree,
      orbifoldTwistVector, Fin.sum_univ_eight, Fin.sum_univ_three]
    norm_num

/--
Scope: Formalizes the `E₈` even integral lattice closure, general `E₈`-shift invariance of heterotic
level matching, exact `T⁶ / ℤ₁₂-I` modular-invariance level matching for `v = (1/12, 4/12, -5/12)`
and `V = (0⁵, 1/12, 4/12, 19/12)` (with `12 (v · v) = 7/2`, `12 (V · V) = 63/2`,
`12 (V · V - v · v) = 28` even integer), exact `E₈` lattice equivalence
`V - V_standard = (0⁷, 2)` (even norm-squared `4`, integral even coordinate sum `2`, member of `E₈`),
and exact modular-invariance level matching for the three anomalous hidden-sector shifts
(`Order-6` mismatch `44`, `Order-2` mismatch `40`, `Order-3` mismatch `36`).

Does not prove: Full worldsheet one-loop partition-function modular invariance under `SL(2, ℤ)`
or discrete-torsion phase classification on twisted sectors.
-/
theorem thm_t6_z12_modular_invariance_and_standard_embedding_shift :
    -- (1) E_8 is an even integral lattice and any E_8 shift preserves heterotic level matching
    ((∀ vector : Fin 8 → ℚ, IsInE8Lattice vector →
        ∃ integerHalfNorm : ℤ, rationalNormSquared vector = ((2 * integerHalfNorm : ℤ) : ℚ)) ∧
     (∀ left right : Fin 8 → ℚ, IsInE8Lattice left → IsInE8Lattice right →
        ∃ integerDot : ℤ, rationalInnerProduct left right = (integerDot : ℚ)) ∧
     (∀ (order : ℕ) (twist : Fin 3 → ℚ) (baseShift hiddenShift latticeVector : Fin 8 → ℚ),
        IsModularInvariantLevelMatched order twist baseShift hiddenShift →
        IsInE8Lattice latticeVector →
        IsModularInvariantLevelMatched order twist
          (fun index => baseShift index + latticeVector index) hiddenShift)) ∧
    -- (2) Exact T^6 / Z_12-I twist and canonical vs standard-embedding shift identities
    (((∑ index : Fin 3, orbifoldTwistVector index) = 0 ∧
      12 * rationalNormSquared orbifoldTwistVector = 7 / 2) ∧
     (12 * rationalNormSquared canonicalObservableShift = 63 / 2 ∧
      12 * rationalNormSquared standardEmbeddingObservableShift = 7 / 2 ∧
      12 * (rationalNormSquared canonicalObservableShift - rationalNormSquared orbifoldTwistVector) = 28 ∧
      12 * (rationalNormSquared standardEmbeddingObservableShift - rationalNormSquared orbifoldTwistVector) = 0) ∧
     (shiftDifferenceVector = ![0, 0, 0, 0, 0, 0, 0, 2] ∧
      rationalNormSquared shiftDifferenceVector = 4 ∧
      (∑ index : Fin 8, shiftDifferenceVector index) = 2 ∧
      IsInE8Lattice shiftDifferenceVector) ∧
     (IsModularInvariantLevelMatched 12 orbifoldTwistVector standardEmbeddingObservableShift zeroHiddenShift ∧
      IsModularInvariantLevelMatched 12 orbifoldTwistVector canonicalObservableShift zeroHiddenShift)) ∧
    -- (3) Exact modular-invariance level matching for the three anomalous hidden-sector shifts
    ((IsModularInvariantLevelMatched 12 orbifoldTwistVector canonicalObservableShift hiddenShiftOrderSix ∧
      12 * (rationalNormSquared canonicalObservableShift + rationalNormSquared hiddenShiftOrderSix -
        rationalNormSquared orbifoldTwistVector) = 44) ∧
     (IsModularInvariantLevelMatched 12 orbifoldTwistVector canonicalObservableShift hiddenShiftOrderTwo ∧
      12 * (rationalNormSquared canonicalObservableShift + rationalNormSquared hiddenShiftOrderTwo -
        rationalNormSquared orbifoldTwistVector) = 40) ∧
     (IsModularInvariantLevelMatched 12 orbifoldTwistVector canonicalObservableShift hiddenShiftOrderThree ∧
      12 * (rationalNormSquared canonicalObservableShift + rationalNormSquared hiddenShiftOrderThree -
        rationalNormSquared orbifoldTwistVector) = 36)) :=
  ⟨⟨fun _ h => e8_lattice_norm_squared_even h,
    fun _ _ h1 h2 => e8_lattice_inner_product_integral h1 h2,
    modular_invariance_preserved_by_e8_shift⟩,
   ⟨orbifold_twist_calabi_yau_and_norm,
    canonical_and_standard_shift_level_matching,
    shift_difference_in_e8_lattice,
    standard_and_canonical_shifts_modular_invariant⟩,
   anomalous_hidden_shifts_modular_invariant⟩


/-! ## Section 2: `Spin(10)` Abelian Georgi-Jarlskog Syzygy and QCD Color-Casimir Break -/

/-- The five left-handed Standard Model Weyl fermion multiplets inside the `16_L` spinor of `Spin(10)`:
    `Q`, `uᶜ`, `dᶜ`, `L`, and `eᶜ`. -/
inductive StandardModelFermionMultiplet : Type
  | quarkDoublet
  | upAntiquark
  | downAntiquark
  | leptonDoublet
  | positronSinglet
  deriving DecidableEq

/-- `U(1)_X` charge inside `Spin(10) ⊃ SU(5) × U(1)_X` (`+1` on `10`, `-3` on `5̄`). -/
def chargeSpin10X : StandardModelFermionMultiplet → ℚ
  | .quarkDoublet => 1
  | .upAntiquark => 1
  | .downAntiquark => -3
  | .leptonDoublet => -3
  | .positronSinglet => 1

/-- Standard Model weak hypercharge `Y` (`1/6, -2/3, 1/3, -1/2, 1`). -/
def chargeHypercharge : StandardModelFermionMultiplet → ℚ
  | .quarkDoublet => 1 / 6
  | .upAntiquark => -2 / 3
  | .downAntiquark => 1 / 3
  | .leptonDoublet => -1 / 2
  | .positronSinglet => 1

/-- Pati-Salam / left-right `SU(2)_R` third isospin component `T_{3R}` (`0, -1/2, 1/2, 0, 1/2`). -/
def chargeRightWeakIsospin : StandardModelFermionMultiplet → ℚ
  | .quarkDoublet => 0
  | .upAntiquark => -1 / 2
  | .downAntiquark => 1 / 2
  | .leptonDoublet => 0
  | .positronSinglet => 1 / 2

/-- Gauged baryon-minus-lepton charge `B - L` (`1/3, -1/3, -1/3, -1, 1`). -/
def chargeBaryonMinusLepton : StandardModelFermionMultiplet → ℚ
  | .quarkDoublet => 1 / 3
  | .upAntiquark => -1 / 3
  | .downAntiquark => -1 / 3
  | .leptonDoublet => -1
  | .positronSinglet => 1

/-- `SU(5)` `10`-multiplet indicator `I₁₀` (`1` on `Q, uᶜ, eᶜ`; `0` on `dᶜ, L`). -/
def indicatorSu5Ten : StandardModelFermionMultiplet → ℚ
  | .quarkDoublet => 1
  | .upAntiquark => 1
  | .downAntiquark => 0
  | .leptonDoublet => 0
  | .positronSinglet => 1

/-- Non-Abelian Pati-Salam / QCD color-triplet indicator `I_color` (`1` on `Q, uᶜ, dᶜ`; `0` on `L, eᶜ`),
    proportional to the quadratic Casimir `C₂(SU(3)_C)` (`4 / 3` on triplets/antitriplets, `0` on singlets). -/
def indicatorColorTriplet : StandardModelFermionMultiplet → ℚ
  | .quarkDoublet => 1
  | .upAntiquark => 1
  | .downAntiquark => 1
  | .leptonDoublet => 0
  | .positronSinglet => 0

/-- General purely Abelian `Spin(10)` linear bulk-flux law on the five Standard Model multiplets:
    `n(r) = c₀ + c_X q_X(r) + c_Y Y(r) + c_R T_{3R}(r) + c_{BL} (B - L)(r)`. -/
def abelianLinearFlux (coefficientConstant coefficientX coefficientHypercharge
    coefficientRightIsospin coefficientBaryonMinusLepton : ℚ)
    (multiplet : StandardModelFermionMultiplet) : ℚ :=
  coefficientConstant +
    coefficientX * chargeSpin10X multiplet +
    coefficientHypercharge * chargeHypercharge multiplet +
    coefficientRightIsospin * chargeRightWeakIsospin multiplet +
    coefficientBaryonMinusLepton * chargeBaryonMinusLepton multiplet

/-- Color-Casimir extended bulk-flux law adding `c_color I_color(r)` to an arbitrary purely
    Abelian `Spin(10)` flux law. -/
def colorExtendedLinearFlux (coefficientConstant coefficientX coefficientHypercharge
    coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor : ℚ)
    (multiplet : StandardModelFermionMultiplet) : ℚ :=
  abelianLinearFlux coefficientConstant coefficientX coefficientHypercharge
    coefficientRightIsospin coefficientBaryonMinusLepton multiplet +
    coefficientColor * indicatorColorTriplet multiplet

/-- Canonical `ℤ / 24` bulk localization benchmark integers `(Q, uᶜ, dᶜ, L, eᶜ)` across the three
    generations (`g = 0, 1, 2` for generations `1, 2, 3`). -/
def benchmarkLocalizationInteger : Fin 3 → StandardModelFermionMultiplet → ℚ
  | 0, .quarkDoublet => 17
  | 1, .quarkDoublet => 15
  | 2, .quarkDoublet => 11
  | 0, .upAntiquark => 17
  | 1, .upAntiquark => 13
  | 2, .upAntiquark => 6
  | 0, .downAntiquark => 14
  | 1, .downAntiquark => 16
  | 2, .downAntiquark => 14
  | 0, .leptonDoublet => 13
  | 1, .leptonDoublet => 11
  | 2, .leptonDoublet => 12
  | 0, .positronSinglet => 20
  | 1, .positronSinglet => 17
  | 2, .positronSinglet => 14

private theorem spin10_cartan_basis_identities (multiplet : StandardModelFermionMultiplet) :
    6 * chargeHypercharge multiplet =
      4 * indicatorSu5Ten multiplet + 5 * (2 * chargeRightWeakIsospin multiplet) - 3 ∧
    3 * chargeBaryonMinusLepton multiplet =
      4 * indicatorSu5Ten multiplet + 2 * (2 * chargeRightWeakIsospin multiplet) - 3 ∧
    chargeSpin10X multiplet = 4 * indicatorSu5Ten multiplet - 3 ∧
    chargeHypercharge multiplet =
      chargeRightWeakIsospin multiplet + chargeBaryonMinusLepton multiplet / 2 ∧
    3 * chargeSpin10X multiplet =
      5 * (3 * chargeBaryonMinusLepton multiplet) - 2 * (6 * chargeHypercharge multiplet) := by
  cases multiplet <;>
    simp [chargeHypercharge, indicatorSu5Ten, chargeRightWeakIsospin,
      chargeBaryonMinusLepton, chargeSpin10X] <;>
    norm_num

private theorem abelian_flux_exact_cartan_basis_reduction
    (coefficientConstant coefficientX coefficientHypercharge
      coefficientRightIsospin coefficientBaryonMinusLepton : ℚ) :
    ∃ basisConstant basisTen basisRight : ℚ,
      ∀ multiplet : StandardModelFermionMultiplet,
        abelianLinearFlux coefficientConstant coefficientX coefficientHypercharge
          coefficientRightIsospin coefficientBaryonMinusLepton multiplet =
        basisConstant + basisTen * indicatorSu5Ten multiplet +
          basisRight * (2 * chargeRightWeakIsospin multiplet) := by
  refine
    ⟨coefficientConstant - 3 * coefficientX - coefficientHypercharge / 2 -
        coefficientBaryonMinusLepton,
     4 * coefficientX + 2 * coefficientHypercharge / 3 +
        4 * coefficientBaryonMinusLepton / 3,
     5 * coefficientHypercharge / 6 + coefficientRightIsospin / 2 +
        2 * coefficientBaryonMinusLepton / 3,
     ?_⟩
  intro multiplet
  cases multiplet <;>
    simp [abelianLinearFlux, chargeSpin10X, chargeHypercharge, chargeRightWeakIsospin,
      chargeBaryonMinusLepton, indicatorSu5Ten] <;>
    ring

private theorem color_extended_basis_linear_independence
    (basisConstant basisTen basisRight basisColor : ℚ)
    (hZero : ∀ multiplet : StandardModelFermionMultiplet,
      basisConstant + basisTen * indicatorSu5Ten multiplet +
        basisRight * (2 * chargeRightWeakIsospin multiplet) +
        basisColor * indicatorColorTriplet multiplet = 0) :
    basisConstant = 0 ∧ basisTen = 0 ∧ basisRight = 0 ∧ basisColor = 0 := by
  have hQ := hZero .quarkDoublet
  have hU := hZero .upAntiquark
  have hD := hZero .downAntiquark
  have hL := hZero .leptonDoublet
  have hE := hZero .positronSinglet
  simp [indicatorSu5Ten, chargeRightWeakIsospin, indicatorColorTriplet] at hQ hU hD hL hE
  refine ⟨by linarith, by linarith, by linarith, by linarith⟩

private theorem abelian_linear_flux_universal_syzygy
    (coefficientConstant coefficientX coefficientHypercharge
      coefficientRightIsospin coefficientBaryonMinusLepton : ℚ) :
    abelianLinearFlux coefficientConstant coefficientX coefficientHypercharge
      coefficientRightIsospin coefficientBaryonMinusLepton .quarkDoublet +
    abelianLinearFlux coefficientConstant coefficientX coefficientHypercharge
      coefficientRightIsospin coefficientBaryonMinusLepton .downAntiquark =
    abelianLinearFlux coefficientConstant coefficientX coefficientHypercharge
      coefficientRightIsospin coefficientBaryonMinusLepton .leptonDoublet +
    abelianLinearFlux coefficientConstant coefficientX coefficientHypercharge
      coefficientRightIsospin coefficientBaryonMinusLepton .positronSinglet := by
  simp [abelianLinearFlux, chargeSpin10X, chargeHypercharge, chargeRightWeakIsospin,
    chargeBaryonMinusLepton]
  ring

private theorem color_extended_linear_flux_syzygy_break
    (coefficientConstant coefficientX coefficientHypercharge
      coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor : ℚ) :
    ((colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
        coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .quarkDoublet +
      colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
        coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .downAntiquark) -
     (colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
        coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .leptonDoublet +
      colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
        coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .positronSinglet) =
      2 * coefficientColor) ∧
    (((colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
        coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .quarkDoublet +
      colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
        coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .downAntiquark) ≠
     (colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
        coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .leptonDoublet +
      colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
        coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .positronSinglet)) ↔
      coefficientColor ≠ 0) := by
  have hDiff :
      (colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
          coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .quarkDoublet +
        colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
          coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .downAntiquark) -
      (colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
          coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .leptonDoublet +
        colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
          coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .positronSinglet) =
      2 * coefficientColor := by
    simp [colorExtendedLinearFlux, abelianLinearFlux, chargeSpin10X, chargeHypercharge,
      chargeRightWeakIsospin, chargeBaryonMinusLepton, indicatorColorTriplet]
    ring
  refine ⟨hDiff, ?_⟩
  constructor
  · intro hNe hColorZero
    apply hNe
    have hZeroDiff :
        (colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
            coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .quarkDoublet +
          colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
            coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .downAntiquark) -
        (colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
            coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .leptonDoublet +
          colorExtendedLinearFlux coefficientConstant coefficientX coefficientHypercharge
            coefficientRightIsospin coefficientBaryonMinusLepton coefficientColor .positronSinglet) = 0 := by
      rw [hDiff, hColorZero]
      ring
    linarith
  · intro hColorNe hEq
    have hZero : 2 * coefficientColor = 0 := by
      rw [← hDiff, hEq]
      ring
    apply hColorNe
    linarith

private theorem benchmark_z24_syzygy_obstruction_witness :
    (benchmarkLocalizationInteger 0 .quarkDoublet + benchmarkLocalizationInteger 0 .downAntiquark -
      benchmarkLocalizationInteger 0 .leptonDoublet - benchmarkLocalizationInteger 0 .positronSinglet = -2) ∧
    (benchmarkLocalizationInteger 1 .quarkDoublet + benchmarkLocalizationInteger 1 .downAntiquark -
      benchmarkLocalizationInteger 1 .leptonDoublet - benchmarkLocalizationInteger 1 .positronSinglet = 3) ∧
    (benchmarkLocalizationInteger 2 .quarkDoublet + benchmarkLocalizationInteger 2 .downAntiquark -
      benchmarkLocalizationInteger 2 .leptonDoublet - benchmarkLocalizationInteger 2 .positronSinglet = -1) ∧
    (∀ (generation : Fin 3) (c0 cX cY cR cBL : ℚ),
      ∃ multiplet : StandardModelFermionMultiplet,
        abelianLinearFlux c0 cX cY cR cBL multiplet ≠
          benchmarkLocalizationInteger generation multiplet) := by
  have hGen0 :
      benchmarkLocalizationInteger 0 .quarkDoublet + benchmarkLocalizationInteger 0 .downAntiquark -
        benchmarkLocalizationInteger 0 .leptonDoublet - benchmarkLocalizationInteger 0 .positronSinglet = -2 := by
    simp [benchmarkLocalizationInteger]; norm_num
  have hGen1 :
      benchmarkLocalizationInteger 1 .quarkDoublet + benchmarkLocalizationInteger 1 .downAntiquark -
        benchmarkLocalizationInteger 1 .leptonDoublet - benchmarkLocalizationInteger 1 .positronSinglet = 3 := by
    simp [benchmarkLocalizationInteger]; norm_num
  have hGen2 :
      benchmarkLocalizationInteger 2 .quarkDoublet + benchmarkLocalizationInteger 2 .downAntiquark -
        benchmarkLocalizationInteger 2 .leptonDoublet - benchmarkLocalizationInteger 2 .positronSinglet = -1 := by
    simp [benchmarkLocalizationInteger]; norm_num
  refine ⟨hGen0, hGen1, hGen2, ?_⟩
  intro generation c0 cX cY cR cBL
  by_contra hAllEq
  push Not at hAllEq
  have hSyz := abelian_linear_flux_universal_syzygy c0 cX cY cR cBL
  rw [hAllEq .quarkDoublet, hAllEq .downAntiquark, hAllEq .leptonDoublet,
    hAllEq .positronSinglet] at hSyz
  fin_cases generation
  · simp only [Fin.zero_eta, Fin.isValue] at hSyz; linarith
  · simp only [Fin.mk_one, Fin.isValue] at hSyz; linarith
  · simp only [Fin.reduceFinMk, Fin.isValue] at hSyz; linarith

/--
Scope: Formalizes the exact `Spin(10)` Cartan charge algebra on all five Standard Model Weyl
fermion multiplets `(Q, uᶜ, dᶜ, L, eᶜ)` inside `16_L`, proving:
1. Exact Cartan basis spans `6 Y = 4 I₁₀ + 5 (2 T_{3R}) - 3`,
   `3 (B - L) = 4 I₁₀ + 2 (2 T_{3R}) - 3`, `q_X = 4 I₁₀ - 3`, `Y = T_{3R} + (B - L) / 2`, and
   `3 q_X = 5 (3 (B - L)) - 2 (6 Y)` on every multiplet, together with reduction of every purely
   Abelian linear flux to the 3-dimensional span `{1, I₁₀, 2 T_{3R}}` and linear independence of
   the 4-dimensional color-extended basis `{1, I₁₀, 2 T_{3R}, I_color}`.
2. Universal Abelian Georgi-Jarlskog Syzygy: for ANY generation type `α` and ANY generation-dependent
   Abelian flux coefficients `(c₀, c_X, c_Y, c_R, c_{BL} : α → ℚ)`, the linear flux
   `n(g, r) = c₀(g) + c_X(g) q_X(r) + c_Y(g) Y(r) + c_R(g) T_{3R}(r) + c_{BL}(g) (B - L)(r)`
   satisfies `n(g, Q) + n(g, dᶜ) = n(g, L) + n(g, eᶜ)` identically for every `g : α`.
3. Exact Color-Casimir Obstruction Break: adding `c_color I_color(r)` shifts
   `(n(Q) + n(dᶜ)) - (n(L) + n(eᶜ))` identically to `2 c_color`, breaking the syzygy if and only if
   `c_color ≠ 0`.
4. Explicit `ℤ / 24` benchmark obstruction: the canonical 15-integer `ℤ / 24` localization set has
   `n(Q) + n(dᶜ) - n(L) - n(eᶜ) = (-2, +3, -1)` across the three generations, so no purely Abelian
   `Spin(10)` flux law can reproduce it in any generation.

Does not prove: Numerical 18-observable RGE + `2T` (`τ = ω`) Yukawa `χ²` minimization or dynamical
origin of the `SU(4)_C` / QCD bulk color-Casimir flux profile.
-/
theorem thm_spin10_abelian_georgi_jarlskog_syzygy_and_color_casimir_break :
    -- (1) Exact Spin(10) Cartan spans and 4D linear independence with I_color
    ((∀ multiplet : StandardModelFermionMultiplet,
        6 * chargeHypercharge multiplet =
          4 * indicatorSu5Ten multiplet + 5 * (2 * chargeRightWeakIsospin multiplet) - 3 ∧
        3 * chargeBaryonMinusLepton multiplet =
          4 * indicatorSu5Ten multiplet + 2 * (2 * chargeRightWeakIsospin multiplet) - 3 ∧
        chargeSpin10X multiplet = 4 * indicatorSu5Ten multiplet - 3 ∧
        chargeHypercharge multiplet =
          chargeRightWeakIsospin multiplet + chargeBaryonMinusLepton multiplet / 2 ∧
        3 * chargeSpin10X multiplet =
          5 * (3 * chargeBaryonMinusLepton multiplet) - 2 * (6 * chargeHypercharge multiplet)) ∧
     (∀ c0 cX cY cR cBL : ℚ,
        ∃ b0 bTen bRight : ℚ,
          ∀ multiplet : StandardModelFermionMultiplet,
            abelianLinearFlux c0 cX cY cR cBL multiplet =
              b0 + bTen * indicatorSu5Ten multiplet +
                bRight * (2 * chargeRightWeakIsospin multiplet)) ∧
     (∀ b0 bTen bRight bColor : ℚ,
        (∀ multiplet : StandardModelFermionMultiplet,
          b0 + bTen * indicatorSu5Ten multiplet +
            bRight * (2 * chargeRightWeakIsospin multiplet) +
            bColor * indicatorColorTriplet multiplet = 0) →
        b0 = 0 ∧ bTen = 0 ∧ bRight = 0 ∧ bColor = 0)) ∧
    -- (2) Universal generation-dependent Abelian Georgi-Jarlskog syzygy
    (∀ (Generation : Type) (c0 cX cY cR cBL : Generation → ℚ) (generation : Generation),
        abelianLinearFlux (c0 generation) (cX generation) (cY generation)
          (cR generation) (cBL generation) .quarkDoublet +
        abelianLinearFlux (c0 generation) (cX generation) (cY generation)
          (cR generation) (cBL generation) .downAntiquark =
        abelianLinearFlux (c0 generation) (cX generation) (cY generation)
          (cR generation) (cBL generation) .leptonDoublet +
        abelianLinearFlux (c0 generation) (cX generation) (cY generation)
          (cR generation) (cBL generation) .positronSinglet) ∧
    -- (3) Exact color-Casimir break = 2 * c_color (nonzero iff c_color != 0)
    (∀ c0 cX cY cR cBL cColor : ℚ,
        ((colorExtendedLinearFlux c0 cX cY cR cBL cColor .quarkDoublet +
          colorExtendedLinearFlux c0 cX cY cR cBL cColor .downAntiquark) -
         (colorExtendedLinearFlux c0 cX cY cR cBL cColor .leptonDoublet +
          colorExtendedLinearFlux c0 cX cY cR cBL cColor .positronSinglet) = 2 * cColor) ∧
        (((colorExtendedLinearFlux c0 cX cY cR cBL cColor .quarkDoublet +
           colorExtendedLinearFlux c0 cX cY cR cBL cColor .downAntiquark) ≠
          (colorExtendedLinearFlux c0 cX cY cR cBL cColor .leptonDoublet +
           colorExtendedLinearFlux c0 cX cY cR cBL cColor .positronSinglet)) ↔
          cColor ≠ 0)) ∧
    -- (4) Concrete Z/24 benchmark obstruction across all three generations
    ((benchmarkLocalizationInteger 0 .quarkDoublet + benchmarkLocalizationInteger 0 .downAntiquark -
        benchmarkLocalizationInteger 0 .leptonDoublet - benchmarkLocalizationInteger 0 .positronSinglet = -2) ∧
     (benchmarkLocalizationInteger 1 .quarkDoublet + benchmarkLocalizationInteger 1 .downAntiquark -
        benchmarkLocalizationInteger 1 .leptonDoublet - benchmarkLocalizationInteger 1 .positronSinglet = 3) ∧
     (benchmarkLocalizationInteger 2 .quarkDoublet + benchmarkLocalizationInteger 2 .downAntiquark -
        benchmarkLocalizationInteger 2 .leptonDoublet - benchmarkLocalizationInteger 2 .positronSinglet = -1) ∧
     (∀ (generation : Fin 3) (c0 cX cY cR cBL : ℚ),
        ∃ multiplet : StandardModelFermionMultiplet,
          abelianLinearFlux c0 cX cY cR cBL multiplet ≠
            benchmarkLocalizationInteger generation multiplet)) :=
  ⟨⟨spin10_cartan_basis_identities,
    abelian_flux_exact_cartan_basis_reduction,
    color_extended_basis_linear_independence⟩,
   fun _ c0 cX cY cR cBL generation =>
     abelian_linear_flux_universal_syzygy (c0 generation) (cX generation) (cY generation)
       (cR generation) (cBL generation),
   color_extended_linear_flux_syzygy_break,
   benchmark_z24_syzygy_obstruction_witness⟩


/-! ## Section 3: `T⁶ / ℤ₁₂-I` Untwisted + Twisted `A₂` Anomaly Cancellation and Green-Schwarz Universality -/

/-- The three untwisted `A₂` triplet weights (`(27, 3)` of `E₆ × SU(3)` with `ℤ₁₂-I` residues `1, 4, 7`). -/
inductive UntwistedTripletWeight : Type
  | firstGeneration
  | secondGeneration
  | thirdGeneration
  deriving DecidableEq

/-- `Q₃ = 2 T₃` charge on the three untwisted `A₂` triplet weights `(1, -1, 0)`. -/
def untwistedWeightChargeThree : UntwistedTripletWeight → ℚ
  | .firstGeneration => 1
  | .secondGeneration => -1
  | .thirdGeneration => 0

/-- `Q₈ = 2 √3 T₈` charge on the three untwisted `A₂` triplet weights `(1, 1, -2)`. -/
def untwistedWeightChargeEight : UntwistedTripletWeight → ℚ
  | .firstGeneration => 1
  | .secondGeneration => 1
  | .thirdGeneration => -2

/-- Dimension `27` of the fundamental `E₆` matter representation. -/
def e6FundamentalDimension : ℚ := 27

/-- Exact untwisted (`k = 0`) sum of a charge functional `f(Q₃, Q₈)` over the `(27, 3)` multiplet. -/
def untwistedMultipletTrace (observable : ℚ → ℚ → ℚ) : ℚ :=
  e6FundamentalDimension *
    (observable (untwistedWeightChargeThree .firstGeneration) (untwistedWeightChargeEight .firstGeneration) +
     observable (untwistedWeightChargeThree .secondGeneration) (untwistedWeightChargeEight .secondGeneration) +
     observable (untwistedWeightChargeThree .thirdGeneration) (untwistedWeightChargeEight .thirdGeneration))

/-- Exact `E₈ × E₈'` Cartan vector `Q₃ = 2 T₃ = (0⁵, 1, -1, 0; 0⁸)` in `ℚ¹⁶`. -/
def observableCartanVectorThree : Fin 16 → ℚ :=
  ![0, 0, 0, 0, 0, 1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0]

/-- Exact `E₈ × E₈'` Cartan vector `Q₈ = 2 √3 T₈ = (0⁵, 1, 1, -2; 0⁸)` in `ℚ¹⁶`. -/
def observableCartanVectorEight : Fin 16 → ℚ :=
  ![0, 0, 0, 0, 0, 1, 1, -2, 0, 0, 0, 0, 0, 0, 0, 0]

/-- Exact hidden-sector `U(1)` Cartan vector `Q_hidden = (0⁸; 0, 0, 0, 1/12, 1/12, 1/12, -1/4, 0)`
    surviving in the Order-6 `SO(10)' × SU(3)' × U(1)'` completion. -/
def hiddenCartanVectorOrderSix : Fin 16 → ℚ :=
  ![0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1 / 12, 1 / 12, 1 / 12, -1 / 4, 0]

/-- Heterotic Kac-Moody normalization `k_U = 2 (Q_U · Q_U)` for a `U(1)` Cartan vector in `ℚ¹⁶`. -/
def kacMoodyNormalization (generator : Fin 16 → ℚ) : ℚ :=
  2 * rationalNormSquared generator

/-- Canonical anomalous `U(1)_A` Cartan vector `Q_A(T) = (T / 4) Q₃ - (T / 12) Q₈` produced by the
    gravitational-trace projection `∑_i (Tr(Q_i) / k_i) Q_i` when `Tr(Q₃) = T` and `Tr(Q₈) = -T`. -/
def anomalousCartanVector (traceThree : ℚ) : Fin 16 → ℚ :=
  fun index =>
    (traceThree / 4) * observableCartanVectorThree index -
      (traceThree / 12) * observableCartanVectorEight index

/-- Orthogonal non-anomalous observable `U(1)` Cartan vector
    `Q_non₁ = (1 / 4) Q₃ + (1 / 4) Q₈ = (0⁵, 1 / 2, 0, -1 / 2; 0⁸)`. -/
def nonAnomalousObservableCartanVector : Fin 16 → ℚ :=
  fun index =>
    (1 / 4) * observableCartanVectorThree index +
      (1 / 4) * observableCartanVectorEight index

/-- Exact trilinear expansion of `Tr((a₁ Q₃ + b₁ Q₈)(a₂ Q₃ + b₂ Q₈)(a₃ Q₃ + b₃ Q₈))`
    from the four `(Q₃, Q₈)` basis cubic traces `(Tr(Q₃³), Tr(Q₃² Q₈), Tr(Q₃ Q₈²), Tr(Q₈³))`. -/
def expandObservableCubicTrace (a1 b1 a2 b2 a3 b3
    traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed : ℚ) : ℚ :=
  (a1 * a2 * a3) * traceThreeCubed +
    (a1 * a2 * b3 + a1 * b2 * a3 + b1 * a2 * a3) * traceThreeSquaredEight +
    (a1 * b2 * b3 + b1 * a2 * b3 + b1 * b2 * a3) * traceThreeEightSquared +
    (b1 * b2 * b3) * traceEightCubed

/-- Per-sector chiral multiplet counts and `A₂` Cartan anomaly traces for a `T⁶ / ℤ₁₂-I` orbifold
    spectrum (`k = 0..11`). -/
structure SectorAnomalyRecord where
  countFundamental27 : ℕ
  countAntifundamental27Bar : ℕ
  traceChargeThree : ℚ
  traceChargeEight : ℚ
  traceChargeEightCubed : ℚ
  traceChargeThreeSquaredEight : ℚ

/-- Exact 12-sector table for Standard Embedding on the non-factorizable `E₆` root lattice
    (`V = (0⁵, 1/12, 4/12, 19/12)`, `V' = 0`). -/
def standardEmbeddingE6SectorTable : Fin 12 → SectorAnomalyRecord
  | 0  => ⟨3, 0, 0, 0, -162, 54⟩
  | 1  => ⟨3, 0, -45 / 2, -123 / 2, -1887 / 32, -543 / 32⟩
  | 2  => ⟨3, 0, -75 / 2, 75 / 2, 435 / 8, 51 / 8⟩
  | 3  => ⟨1, 0, 13 / 2, -69 / 2, -2025 / 32, -105 / 32⟩
  | 4  => ⟨9, 0, 0, 0, 126, -42⟩
  | 5  => ⟨0, 0, 0, 0, 0, 0⟩
  | 6  => ⟨2, 1, 27 / 2, -27 / 2, -27 / 8, -27 / 8⟩
  | 7  => ⟨3, 0, 39 / 2, 129 / 2, 3081 / 32, 9 / 32⟩
  | 8  => ⟨0, 0, 0, 0, 0, 0⟩
  | 9  => ⟨1, 0, 41 / 2, 15 / 2, 351 / 32, 159 / 32⟩
  | 10 => ⟨0, 0, 0, 0, 0, 0⟩
  | 11 => ⟨0, 0, 0, 0, 0, 0⟩

/-- Exact 12-sector table for Standard Embedding on the factorizable `F₄ × A₂` root lattice
    (`V = (0⁵, 1/12, 4/12, 19/12)`, `V' = 0`). -/
def standardEmbeddingF4TimesA2SectorTable : Fin 12 → SectorAnomalyRecord
  | 0  => ⟨3, 0, 0, 0, -162, 54⟩
  | 1  => ⟨3, 0, -45 / 2, -123 / 2, -1887 / 32, -543 / 32⟩
  | 2  => ⟨3, 0, -75 / 2, 75 / 2, 435 / 8, 51 / 8⟩
  | 3  => ⟨2, 1, -15 / 2, -153 / 2, -4725 / 32, -405 / 32⟩
  | 4  => ⟨9, 0, 0, 0, 126, -42⟩
  | 5  => ⟨0, 0, 0, 0, 0, 0⟩
  | 6  => ⟨4, 3, 27 / 2, -27 / 2, -27 / 8, -27 / 8⟩
  | 7  => ⟨3, 0, 39 / 2, 129 / 2, 3081 / 32, 9 / 32⟩
  | 8  => ⟨0, 0, 0, 0, 0, 0⟩
  | 9  => ⟨2, 1, 69 / 2, 99 / 2, 3051 / 32, 459 / 32⟩
  | 10 => ⟨0, 0, 0, 0, 0, 0⟩
  | 11 => ⟨0, 0, 0, 0, 0, 0⟩

/-- Exact 12-sector table for the Order-6 anomalous hidden-sector completion
    `E₆ × SO(10)' × SU(3)' × U(1)³` on the `E₆` lattice (`C_GS = 18`, `Tr(Q₃) = 36`). -/
def orderSixAnomalousSectorTable : Fin 12 → SectorAnomalyRecord
  | 0  => ⟨3, 0, 0, 0, -162, 54⟩
  | 1  => ⟨0, 0, -9 / 4, 69 / 4, 1221 / 64, -99 / 64⟩
  | 2  => ⟨0, 0, 51 / 2, -51 / 2, -51 / 8, -51 / 8⟩
  | 3  => ⟨0, 0, 13 / 4, 39 / 4, 351 / 64, 39 / 64⟩
  | 4  => ⟨0, 0, 9, -9, 99, -45⟩
  | 5  => ⟨0, 0, 0, 0, 0, 0⟩
  | 6  => ⟨2, 1, 27 / 2, -27 / 2, -27 / 8, -27 / 8⟩
  | 7  => ⟨0, 0, -39 / 4, -21 / 4, -21 / 64, -237 / 64⟩
  | 8  => ⟨0, 0, 0, 0, 0, 0⟩
  | 9  => ⟨0, 0, -13 / 4, -39 / 4, -351 / 64, -39 / 64⟩
  | 10 => ⟨0, 0, 0, 0, 0, 0⟩
  | 11 => ⟨0, 0, 0, 0, 0, 0⟩

/-- Exact 12-sector table for the Order-2 anomalous hidden-sector completion
    `E₆ × SO(16)' × U(1)²` on the `E₆` lattice (`C_GS = 72`, `Tr(Q₃) = -72`). -/
def orderTwoAnomalousSectorTable : Fin 12 → SectorAnomalyRecord
  | 0  => ⟨3, 0, 0, 0, -162, 54⟩
  | 1  => ⟨0, 0, -12, 60, 375 / 4, 15 / 4⟩
  | 2  => ⟨3, 0, -75 / 2, 75 / 2, 435 / 8, 51 / 8⟩
  | 3  => ⟨0, 0, 4, 12, 27 / 4, 3 / 4⟩
  | 4  => ⟨9, 0, 0, 0, 126, -42⟩
  | 5  => ⟨0, 0, 0, 0, 0, 0⟩
  | 6  => ⟨2, 1, 27 / 2, -27 / 2, -27 / 8, -27 / 8⟩
  | 7  => ⟨0, 0, -36, -12, -3 / 4, -27 / 4⟩
  | 8  => ⟨0, 0, 0, 0, 0, 0⟩
  | 9  => ⟨0, 0, -4, -12, -27 / 4, -3 / 4⟩
  | 10 => ⟨0, 0, 0, 0, 0, 0⟩
  | 11 => ⟨0, 0, 0, 0, 0, 0⟩

/-- Exact 12-sector table for the Order-3 anomalous hidden-sector completion
    `E₆ × E₆' × SU(3)' × U(1)²` on the `E₆` lattice (`C_GS = 162`, `Tr(Q₃) = 108`). -/
def orderThreeAnomalousSectorTable : Fin 12 → SectorAnomalyRecord
  | 0  => ⟨3, 0, 0, 0, -162, 54⟩
  | 1  => ⟨0, 0, 9 / 2, -9 / 2, -981 / 32, -261 / 32⟩
  | 2  => ⟨0, 0, 99 / 2, -99 / 2, -99 / 8, -99 / 8⟩
  | 3  => ⟨1, 0, 13 / 2, -69 / 2, -2025 / 32, -105 / 32⟩
  | 4  => ⟨0, 0, 9, -9, 99, -45⟩
  | 5  => ⟨0, 0, 0, 0, 0, 0⟩
  | 6  => ⟨2, 1, 27 / 2, -27 / 2, -27 / 8, -27 / 8⟩
  | 7  => ⟨0, 0, 9 / 2, -9 / 2, -9 / 32, -153 / 32⟩
  | 8  => ⟨0, 0, 0, 0, 0, 0⟩
  | 9  => ⟨1, 0, 41 / 2, 15 / 2, 351 / 32, 159 / 32⟩
  | 10 => ⟨0, 0, 0, 0, 0, 0⟩
  | 11 => ⟨0, 0, 0, 0, 0, 0⟩

/-- Sum of twisted-sector (`k = 1..11`) values extracted from a 12-sector table. -/
def twistedSectorSum (table : Fin 12 → SectorAnomalyRecord)
    (selector : SectorAnomalyRecord → ℚ) : ℚ :=
  ∑ sector : Fin 12, if sector.val = 0 then 0 else selector (table sector)

/-- Total sum across all 12 sectors (`k = 0..11`) extracted from a 12-sector table. -/
def allSectorSum (table : Fin 12 → SectorAnomalyRecord)
    (selector : SectorAnomalyRecord → ℚ) : ℚ :=
  ∑ sector : Fin 12, selector (table sector)

/-- Exact Green-Schwarz universality predicate for an anomalous `U(1)_A` completion with
    arbitrary lists of non-Abelian factor `(level, trace)` pairs and non-anomalous `U(1)`
    `(level, trace)` pairs, plus explicit zero-trace certificates for non-anomalous channels. -/
structure GreenSchwarzAnomalyAuditData where
  greenSchwarzConstant : ℚ
  anomalousKacMoodyLevel : ℚ
  traceAnomalousGravitational : ℚ
  traceAnomalousCubed : ℚ
  nonAbelianFactorCount : ℕ
  nonAbelianFactorLevel : Fin nonAbelianFactorCount → ℚ
  nonAbelianFactorTrace : Fin nonAbelianFactorCount → ℚ
  nonAnomalousU1Count : ℕ
  nonAnomalousU1Level : Fin nonAnomalousU1Count → ℚ
  nonAnomalousU1MixedTrace : Fin nonAnomalousU1Count → ℚ
  nonAnomalousGravitationalTrace : Fin nonAnomalousU1Count → ℚ
  nonAnomalousGaugeTrace : Fin nonAnomalousU1Count → Fin nonAbelianFactorCount → ℚ
  nonAnomalousMixedCubicAnomalousSquared : Fin nonAnomalousU1Count → ℚ
  nonAnomalousPureCubic : Fin nonAnomalousU1Count → ℚ

/-- Exact Dine-Seiberg-Witten / Green-Schwarz universality equalities and vanishing of all
    non-anomalous gravitational, mixed-gauge, and pure/mixed cubic traces. -/
def SatisfiesGreenSchwarzUniversality (audit : GreenSchwarzAnomalyAuditData) : Prop :=
  audit.anomalousKacMoodyLevel ≠ 0 ∧
  audit.traceAnomalousGravitational / 24 = audit.greenSchwarzConstant ∧
  audit.traceAnomalousCubed / (3 * audit.anomalousKacMoodyLevel) = audit.greenSchwarzConstant ∧
  (∀ index : Fin audit.nonAbelianFactorCount,
      audit.nonAbelianFactorLevel index ≠ 0 ∧
      audit.nonAbelianFactorTrace index / audit.nonAbelianFactorLevel index =
        audit.greenSchwarzConstant) ∧
  (∀ index : Fin audit.nonAnomalousU1Count,
      audit.nonAnomalousU1Level index ≠ 0 ∧
      audit.nonAnomalousU1MixedTrace index / audit.nonAnomalousU1Level index =
        audit.greenSchwarzConstant ∧
      audit.nonAnomalousGravitationalTrace index = 0 ∧
      audit.nonAnomalousMixedCubicAnomalousSquared index = 0 ∧
      audit.nonAnomalousPureCubic index = 0 ∧
      ∀ factor : Fin audit.nonAbelianFactorCount,
        audit.nonAnomalousGaugeTrace index factor = 0)

/-- Exact 7-ratio Green-Schwarz anomaly audit record for the Order-6
    `E₆ × SO(10)' × SU(3)' × U(1)³` completion (`C_GS = 18`, `Tr(Q_A) = 432`), built directly
    from the rotated `ℚ¹⁶` Cartan generators `(Q_A(36), Q_non₁, Q_hidden)` and basis traces. -/
def orderSixGreenSchwarzAudit : GreenSchwarzAnomalyAuditData where
  greenSchwarzConstant := 18
  anomalousKacMoodyLevel := kacMoodyNormalization (anomalousCartanVector 36)
  traceAnomalousGravitational := (36 / 4) * 36 - (36 / 12) * (-36)
  traceAnomalousCubed :=
    expandObservableCubicTrace (36 / 4) (-(36 / 12)) (36 / 4) (-(36 / 12)) (36 / 4) (-(36 / 12))
      18 (-6) 18 (-54)
  nonAbelianFactorCount := 3
  nonAbelianFactorLevel := ![1, 1, 1]
  nonAbelianFactorTrace :=
    ![(36 / 4) * (3 / 2) - (36 / 12) * (-3 / 2),
      (36 / 4) * (3 / 2) - (36 / 12) * (-3 / 2),
      (36 / 4) * (3 / 2) - (36 / 12) * (-3 / 2)]
  nonAnomalousU1Count := 2
  nonAnomalousU1Level :=
    ![kacMoodyNormalization nonAnomalousObservableCartanVector,
      kacMoodyNormalization hiddenCartanVectorOrderSix]
  nonAnomalousU1MixedTrace :=
    ![expandObservableCubicTrace (36 / 4) (-(36 / 12)) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        18 (-6) 18 (-54),
      (36 / 4) * (1 / 4) - (36 / 12) * (-1 / 4)]
  nonAnomalousGravitationalTrace :=
    ![(1 / 4) * 36 + (1 / 4) * (-36), 0]
  nonAnomalousGaugeTrace :=
    fun generatorIndex _ =>
      match generatorIndex with
      | 0 => (1 / 4) * (3 / 2) + (1 / 4) * (-3 / 2)
      | 1 => 0
  nonAnomalousMixedCubicAnomalousSquared :=
    ![expandObservableCubicTrace (36 / 4) (-(36 / 12)) (36 / 4) (-(36 / 12)) (1 / 4) (1 / 4)
        18 (-6) 18 (-54),
      0]
  nonAnomalousPureCubic :=
    ![expandObservableCubicTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        18 (-6) 18 (-54),
      0]

/-- Exact 5-ratio Green-Schwarz anomaly audit record for the Order-2
    `E₆ × SO(16)' × U(1)²` completion (`C_GS = 72`, `Tr(Q_A) = 1728`), built directly from the
    rotated `ℚ¹⁶` Cartan generators `(Q_A(-72), Q_non₁)` and basis traces. -/
def orderTwoGreenSchwarzAudit : GreenSchwarzAnomalyAuditData where
  greenSchwarzConstant := 72
  anomalousKacMoodyLevel := kacMoodyNormalization (anomalousCartanVector (-72))
  traceAnomalousGravitational := ((-72) / 4) * (-72) - ((-72) / 12) * 72
  traceAnomalousCubed :=
    expandObservableCubicTrace ((-72) / 4) (-((-72) / 12)) ((-72) / 4) (-((-72) / 12))
      ((-72) / 4) (-((-72) / 12)) (-36) 12 (-36) 108
  nonAbelianFactorCount := 2
  nonAbelianFactorLevel := ![1, 1]
  nonAbelianFactorTrace :=
    ![((-72) / 4) * (-3) - ((-72) / 12) * 3,
      ((-72) / 4) * (-3) - ((-72) / 12) * 3]
  nonAnomalousU1Count := 1
  nonAnomalousU1Level := ![kacMoodyNormalization nonAnomalousObservableCartanVector]
  nonAnomalousU1MixedTrace :=
    ![expandObservableCubicTrace ((-72) / 4) (-((-72) / 12)) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        (-36) 12 (-36) 108]
  nonAnomalousGravitationalTrace := ![(1 / 4) * (-72) + (1 / 4) * 72]
  nonAnomalousGaugeTrace := fun _ _ => (1 / 4) * (-3) + (1 / 4) * 3
  nonAnomalousMixedCubicAnomalousSquared :=
    ![expandObservableCubicTrace ((-72) / 4) (-((-72) / 12)) ((-72) / 4) (-((-72) / 12))
        (1 / 4) (1 / 4) (-36) 12 (-36) 108]
  nonAnomalousPureCubic :=
    ![expandObservableCubicTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        (-36) 12 (-36) 108]

/-- Exact 6-ratio Green-Schwarz anomaly audit record for the Order-3
    `E₆ × E₆' × SU(3)' × U(1)²` completion (`C_GS = 162`, `Tr(Q_A) = 3888`), built directly from
    the rotated `ℚ¹⁶` Cartan generators `(Q_A(108), Q_non₁)` and basis traces. -/
def orderThreeGreenSchwarzAudit : GreenSchwarzAnomalyAuditData where
  greenSchwarzConstant := 162
  anomalousKacMoodyLevel := kacMoodyNormalization (anomalousCartanVector 108)
  traceAnomalousGravitational := (108 / 4) * 108 - (108 / 12) * (-108)
  traceAnomalousCubed :=
    expandObservableCubicTrace (108 / 4) (-(108 / 12)) (108 / 4) (-(108 / 12))
      (108 / 4) (-(108 / 12)) 54 (-18) 54 (-162)
  nonAbelianFactorCount := 3
  nonAbelianFactorLevel := ![1, 1, 1]
  nonAbelianFactorTrace :=
    ![(108 / 4) * (9 / 2) - (108 / 12) * (-9 / 2),
      (108 / 4) * (9 / 2) - (108 / 12) * (-9 / 2),
      (108 / 4) * (9 / 2) - (108 / 12) * (-9 / 2)]
  nonAnomalousU1Count := 1
  nonAnomalousU1Level := ![kacMoodyNormalization nonAnomalousObservableCartanVector]
  nonAnomalousU1MixedTrace :=
    ![expandObservableCubicTrace (108 / 4) (-(108 / 12)) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        54 (-18) 54 (-162)]
  nonAnomalousGravitationalTrace := ![(1 / 4) * 108 + (1 / 4) * (-108)]
  nonAnomalousGaugeTrace := fun _ _ => (1 / 4) * (9 / 2) + (1 / 4) * (-9 / 2)
  nonAnomalousMixedCubicAnomalousSquared :=
    ![expandObservableCubicTrace (108 / 4) (-(108 / 12)) (108 / 4) (-(108 / 12))
        (1 / 4) (1 / 4) 54 (-18) 54 (-162)]
  nonAnomalousPureCubic :=
    ![expandObservableCubicTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        54 (-18) 54 (-162)]

private theorem untwisted_multiplet_traces_exact :
    untwistedMultipletTrace (fun q3 _ => q3) = 0 ∧
    untwistedMultipletTrace (fun _ q8 => q8) = 0 ∧
    untwistedMultipletTrace (fun _ q8 => q8 ^ 3) = -162 ∧
    untwistedMultipletTrace (fun q3 q8 => q3 ^ 2 * q8) = 54 ∧
    untwistedMultipletTrace (fun q3 _ => q3 ^ 3) = 0 ∧
    untwistedMultipletTrace (fun q3 q8 => q3 * q8 ^ 2) = 0 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
    simp [untwistedMultipletTrace, e6FundamentalDimension,
      untwistedWeightChargeThree, untwistedWeightChargeEight] <;>
    norm_num

private theorem fin16_sum_expand (values : Fin 16 → ℚ) :
    (∑ index : Fin 16, values index) =
      values 0 + values 1 + values 2 + values 3 +
      values 4 + values 5 + values 6 + values 7 +
      values 8 + values 9 + values 10 + values 11 +
      values 12 + values 13 + values 14 + values 15 := by
  simp [Fin.sum_univ_succ]
  ring

private theorem fin12_sum_expand (values : Fin 12 → ℚ) :
    (∑ index : Fin 12, values index) =
      values 0 + values 1 + values 2 + values 3 +
      values 4 + values 5 + values 6 + values 7 +
      values 8 + values 9 + values 10 + values 11 := by
  simp [Fin.sum_univ_succ]
  ring

private theorem fin12_natural_sum_expand (values : Fin 12 → ℕ) :
    (∑ index : Fin 12, values index) =
      values 0 + values 1 + values 2 + values 3 +
      values 4 + values 5 + values 6 + values 7 +
      values 8 + values 9 + values 10 + values 11 := by
  simp [Fin.sum_univ_succ]
  omega

private theorem cartan_basis_orthogonality_and_levels (traceThree : ℚ) :
    kacMoodyNormalization observableCartanVectorThree = 4 ∧
    kacMoodyNormalization observableCartanVectorEight = 12 ∧
    kacMoodyNormalization hiddenCartanVectorOrderSix = 1 / 6 ∧
    kacMoodyNormalization nonAnomalousObservableCartanVector = 1 ∧
    kacMoodyNormalization (anomalousCartanVector traceThree) = traceThree ^ 2 / 3 ∧
    rationalInnerProduct observableCartanVectorThree observableCartanVectorEight = 0 ∧
    rationalInnerProduct (anomalousCartanVector traceThree) nonAnomalousObservableCartanVector = 0 ∧
    rationalInnerProduct (anomalousCartanVector traceThree) hiddenCartanVectorOrderSix = 0 ∧
    rationalInnerProduct nonAnomalousObservableCartanVector hiddenCartanVectorOrderSix = 0 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
    simp only [kacMoodyNormalization, rationalNormSquared, rationalInnerProduct, fin16_sum_expand,
      observableCartanVectorThree, observableCartanVectorEight, hiddenCartanVectorOrderSix,
      anomalousCartanVector, nonAnomalousObservableCartanVector, Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val] <;>
    ring

private theorem symbolic_green_schwarz_rotation_universality (traceThree : ℚ) (hNonzero : traceThree ≠ 0) :
    let levelAnomalous := kacMoodyNormalization (anomalousCartanVector traceThree)
    let levelNonAnomalous := kacMoodyNormalization nonAnomalousObservableCartanVector
    let greenSchwarzConstant := traceThree ^ 2 / 72
    let traceAnomalousGravitational := (traceThree / 4) * traceThree - (traceThree / 12) * (-traceThree)
    let traceAnomalousCubed :=
      expandObservableCubicTrace (traceThree / 4) (-(traceThree / 12))
        (traceThree / 4) (-(traceThree / 12)) (traceThree / 4) (-(traceThree / 12))
        (traceThree / 2) (-traceThree / 6) (traceThree / 2) (-3 * traceThree / 2)
    let traceAnomalousGauge := (traceThree / 4) * (traceThree / 24) - (traceThree / 12) * (-traceThree / 24)
    let traceAnomalousNonAnomalousSquared :=
      expandObservableCubicTrace (traceThree / 4) (-(traceThree / 12))
        (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        (traceThree / 2) (-traceThree / 6) (traceThree / 2) (-3 * traceThree / 2)
    let traceNonAnomalousGravitational := (1 / 4) * traceThree + (1 / 4) * (-traceThree)
    let traceNonAnomalousGauge := (1 / 4) * (traceThree / 24) + (1 / 4) * (-traceThree / 24)
    let traceAnomalousSquaredNonAnomalous :=
      expandObservableCubicTrace (traceThree / 4) (-(traceThree / 12))
        (traceThree / 4) (-(traceThree / 12)) (1 / 4) (1 / 4)
        (traceThree / 2) (-traceThree / 6) (traceThree / 2) (-3 * traceThree / 2)
    let traceNonAnomalousCubed :=
      expandObservableCubicTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        (traceThree / 2) (-traceThree / 6) (traceThree / 2) (-3 * traceThree / 2)
    levelAnomalous = traceThree ^ 2 / 3 ∧
    traceAnomalousGravitational = traceThree ^ 2 / 3 ∧
    traceAnomalousCubed = traceThree ^ 4 / 72 ∧
    traceAnomalousGravitational / 24 = greenSchwarzConstant ∧
    traceAnomalousCubed / (3 * levelAnomalous) = greenSchwarzConstant ∧
    traceAnomalousGauge = greenSchwarzConstant ∧
    traceAnomalousNonAnomalousSquared / levelNonAnomalous = greenSchwarzConstant ∧
    traceNonAnomalousGravitational = 0 ∧
    traceNonAnomalousGauge = 0 ∧
    traceAnomalousSquaredNonAnomalous = 0 ∧
    traceNonAnomalousCubed = 0 := by
  have hLevels := cartan_basis_orthogonality_and_levels traceThree
  have hSqNe : traceThree ^ 2 ≠ 0 := pow_ne_zero 2 hNonzero
  dsimp only
  rw [hLevels.2.2.2.2.1, hLevels.2.2.2.1]
  refine ⟨rfl, by ring, ?_, by ring, ?_, by ring, ?_, by ring, by ring, ?_, ?_⟩
  · unfold expandObservableCubicTrace; ring
  · unfold expandObservableCubicTrace
    field_simp [hSqNe]
    ring
  · unfold expandObservableCubicTrace; ring
  · unfold expandObservableCubicTrace; ring
  · unfold expandObservableCubicTrace; ring

private theorem standard_embedding_anomaly_cancellation_both_lattices :
    ((standardEmbeddingE6SectorTable 0).traceChargeEightCubed = -162 ∧
      twistedSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeEightCubed = 162 ∧
      allSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeEightCubed = 0 ∧
      (standardEmbeddingE6SectorTable 0).traceChargeThreeSquaredEight = 54 ∧
      twistedSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = -54 ∧
      allSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = 0 ∧
      allSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeThree = 0 ∧
      allSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeEight = 0 ∧
      (∑ sector : Fin 12, (standardEmbeddingE6SectorTable sector).countFundamental27) = 25 ∧
      (∑ sector : Fin 12, (standardEmbeddingE6SectorTable sector).countAntifundamental27Bar) = 1) ∧
    ((standardEmbeddingF4TimesA2SectorTable 0).traceChargeEightCubed = -162 ∧
      twistedSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeEightCubed = 162 ∧
      allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeEightCubed = 0 ∧
      (standardEmbeddingF4TimesA2SectorTable 0).traceChargeThreeSquaredEight = 54 ∧
      twistedSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = -54 ∧
      allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = 0 ∧
      allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeThree = 0 ∧
      allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeEight = 0 ∧
      (∑ sector : Fin 12, (standardEmbeddingF4TimesA2SectorTable sector).countFundamental27) = 29 ∧
      (∑ sector : Fin 12, (standardEmbeddingF4TimesA2SectorTable sector).countAntifundamental27Bar) = 5) := by
  constructor
  · refine ⟨rfl, ?_, ?_, rfl, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · simp only [twistedSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable]; norm_num
    · simp only [twistedSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable]; norm_num
    · simp only [fin12_natural_sum_expand, standardEmbeddingE6SectorTable]
    · simp only [fin12_natural_sum_expand, standardEmbeddingE6SectorTable]
  · refine ⟨rfl, ?_, ?_, rfl, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · simp only [twistedSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable]; norm_num
    · simp only [twistedSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable]; norm_num
    · simp only [fin12_natural_sum_expand, standardEmbeddingF4TimesA2SectorTable]
    · simp only [fin12_natural_sum_expand, standardEmbeddingF4TimesA2SectorTable]

private theorem anomalous_completions_sector_sums_match_basis_traces :
    (allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThree = 36 ∧
      allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeEight = -36 ∧
      allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed = -54 ∧
      allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = -6) ∧
    (allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThree = -72 ∧
      allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeEight = 72 ∧
      allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed = 108 ∧
      allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = 12) ∧
    (allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThree = 108 ∧
      allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeEight = -108 ∧
      allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed = -162 ∧
      allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = -18) := by
  refine ⟨⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩⟩ <;>
    simp only [allSectorSum, fin12_sum_expand, orderSixAnomalousSectorTable,
      orderTwoAnomalousSectorTable, orderThreeAnomalousSectorTable] <;>
    norm_num

private theorem order_six_completion_green_schwarz_exact :
    orderSixGreenSchwarzAudit.greenSchwarzConstant = 18 ∧
    orderSixGreenSchwarzAudit.anomalousKacMoodyLevel = 432 ∧
    orderSixGreenSchwarzAudit.traceAnomalousGravitational = 432 ∧
    orderSixGreenSchwarzAudit.traceAnomalousCubed = 23328 ∧
    orderSixGreenSchwarzAudit.nonAbelianFactorCount = 3 ∧
    orderSixGreenSchwarzAudit.nonAnomalousU1Count = 2 ∧
    SatisfiesGreenSchwarzUniversality orderSixGreenSchwarzAudit := by
  have hLevels := cartan_basis_orthogonality_and_levels 36
  have hLevelA : kacMoodyNormalization (anomalousCartanVector 36) = 432 := by
    rw [hLevels.2.2.2.2.1]; norm_num
  have hLevelNon1 : kacMoodyNormalization nonAnomalousObservableCartanVector = 1 :=
    hLevels.2.2.2.1
  have hLevelNon2 : kacMoodyNormalization hiddenCartanVectorOrderSix = 1 / 6 :=
    hLevels.2.2.1
  refine ⟨rfl, hLevelA, by simp [orderSixGreenSchwarzAudit]; norm_num,
    by simp [orderSixGreenSchwarzAudit, expandObservableCubicTrace]; norm_num, rfl, rfl, ?_⟩
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · change kacMoodyNormalization (anomalousCartanVector 36) ≠ 0
    rw [hLevelA]; norm_num
  · simp [orderSixGreenSchwarzAudit]; norm_num
  · change orderSixGreenSchwarzAudit.traceAnomalousCubed /
        (3 * kacMoodyNormalization (anomalousCartanVector 36)) = 18
    rw [hLevelA]
    simp [orderSixGreenSchwarzAudit, expandObservableCubicTrace]
    norm_num
  · intro index
    fin_cases index <;> simp [orderSixGreenSchwarzAudit] <;> norm_num
  · intro index
    fin_cases index
    · refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
      · simp only [orderSixGreenSchwarzAudit]
        rw [hLevelNon1]; norm_num
      · simp only [orderSixGreenSchwarzAudit]
        rw [hLevelNon1]
        simp only [expandObservableCubicTrace]
        norm_num
      · simp [orderSixGreenSchwarzAudit]
      · simp [orderSixGreenSchwarzAudit, expandObservableCubicTrace]; norm_num
      · simp [orderSixGreenSchwarzAudit, expandObservableCubicTrace]; norm_num
      · intro factor; simp [orderSixGreenSchwarzAudit]; norm_num
    · refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
      · simp only [orderSixGreenSchwarzAudit]
        rw [hLevelNon2]; norm_num
      · simp only [orderSixGreenSchwarzAudit]
        rw [hLevelNon2]
        norm_num
      · simp [orderSixGreenSchwarzAudit]
      · simp [orderSixGreenSchwarzAudit]
      · simp [orderSixGreenSchwarzAudit]
      · intro factor; simp [orderSixGreenSchwarzAudit]

private theorem order_two_completion_green_schwarz_exact :
    orderTwoGreenSchwarzAudit.greenSchwarzConstant = 72 ∧
    orderTwoGreenSchwarzAudit.anomalousKacMoodyLevel = 1728 ∧
    orderTwoGreenSchwarzAudit.traceAnomalousGravitational = 1728 ∧
    orderTwoGreenSchwarzAudit.traceAnomalousCubed = 373248 ∧
    orderTwoGreenSchwarzAudit.nonAbelianFactorCount = 2 ∧
    orderTwoGreenSchwarzAudit.nonAnomalousU1Count = 1 ∧
    SatisfiesGreenSchwarzUniversality orderTwoGreenSchwarzAudit := by
  have hLevels := cartan_basis_orthogonality_and_levels (-72)
  have hLevelA : kacMoodyNormalization (anomalousCartanVector (-72)) = 1728 := by
    rw [hLevels.2.2.2.2.1]; norm_num
  have hLevelNon1 : kacMoodyNormalization nonAnomalousObservableCartanVector = 1 :=
    hLevels.2.2.2.1
  refine ⟨rfl, hLevelA, by simp [orderTwoGreenSchwarzAudit]; norm_num,
    by simp [orderTwoGreenSchwarzAudit, expandObservableCubicTrace]; norm_num, rfl, rfl, ?_⟩
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · change kacMoodyNormalization (anomalousCartanVector (-72)) ≠ 0
    rw [hLevelA]; norm_num
  · simp [orderTwoGreenSchwarzAudit]; norm_num
  · change orderTwoGreenSchwarzAudit.traceAnomalousCubed /
        (3 * kacMoodyNormalization (anomalousCartanVector (-72))) = 72
    rw [hLevelA]
    simp [orderTwoGreenSchwarzAudit, expandObservableCubicTrace]
    norm_num
  · intro index
    fin_cases index <;> simp [orderTwoGreenSchwarzAudit] <;> norm_num
  · intro index
    fin_cases index
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · simp only [orderTwoGreenSchwarzAudit]
      rw [hLevelNon1]; norm_num
    · simp only [orderTwoGreenSchwarzAudit]
      rw [hLevelNon1]
      simp only [expandObservableCubicTrace]
      norm_num
    · simp [orderTwoGreenSchwarzAudit]
    · simp [orderTwoGreenSchwarzAudit, expandObservableCubicTrace]; norm_num
    · simp [orderTwoGreenSchwarzAudit, expandObservableCubicTrace]; norm_num
    · intro factor; simp [orderTwoGreenSchwarzAudit]

private theorem order_three_completion_green_schwarz_exact :
    orderThreeGreenSchwarzAudit.greenSchwarzConstant = 162 ∧
    orderThreeGreenSchwarzAudit.anomalousKacMoodyLevel = 3888 ∧
    orderThreeGreenSchwarzAudit.traceAnomalousGravitational = 3888 ∧
    orderThreeGreenSchwarzAudit.traceAnomalousCubed = 1889568 ∧
    orderThreeGreenSchwarzAudit.nonAbelianFactorCount = 3 ∧
    orderThreeGreenSchwarzAudit.nonAnomalousU1Count = 1 ∧
    SatisfiesGreenSchwarzUniversality orderThreeGreenSchwarzAudit := by
  have hLevels := cartan_basis_orthogonality_and_levels 108
  have hLevelA : kacMoodyNormalization (anomalousCartanVector 108) = 3888 := by
    rw [hLevels.2.2.2.2.1]; norm_num
  have hLevelNon1 : kacMoodyNormalization nonAnomalousObservableCartanVector = 1 :=
    hLevels.2.2.2.1
  refine ⟨rfl, hLevelA, by simp [orderThreeGreenSchwarzAudit]; norm_num,
    by simp [orderThreeGreenSchwarzAudit, expandObservableCubicTrace]; norm_num, rfl, rfl, ?_⟩
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · change kacMoodyNormalization (anomalousCartanVector 108) ≠ 0
    rw [hLevelA]; norm_num
  · simp [orderThreeGreenSchwarzAudit]; norm_num
  · change orderThreeGreenSchwarzAudit.traceAnomalousCubed /
        (3 * kacMoodyNormalization (anomalousCartanVector 108)) = 162
    rw [hLevelA]
    simp [orderThreeGreenSchwarzAudit, expandObservableCubicTrace]
    norm_num
  · intro index
    fin_cases index <;> simp [orderThreeGreenSchwarzAudit] <;> norm_num
  · intro index
    fin_cases index
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · simp only [orderThreeGreenSchwarzAudit]
      rw [hLevelNon1]; norm_num
    · simp only [orderThreeGreenSchwarzAudit]
      rw [hLevelNon1]
      simp only [expandObservableCubicTrace]
      norm_num
    · simp [orderThreeGreenSchwarzAudit]
    · simp [orderThreeGreenSchwarzAudit, expandObservableCubicTrace]; norm_num
    · simp [orderThreeGreenSchwarzAudit, expandObservableCubicTrace]; norm_num
    · intro factor; simp [orderThreeGreenSchwarzAudit]; norm_num

/--
Scope: Formalizes in exact `ℚ` arithmetic:
1. First-principles untwisted `(27, 3)` `A₂` anomaly traces (`Tr(Q₈³) = -162`, `Tr(Q₃² Q₈) = 54`,
   and `Tr(Q₃) = Tr(Q₈) = Tr(Q₃³) = Tr(Q₃ Q₈²) = 0`) together with exact sector-by-sector
   untwisted-plus-twisted cancellation (`-162 + 162 = 0`, `54 + (-54) = 0`, total `Tr(Q₃) = 0`,
   total `Tr(Q₈) = 0`) on BOTH standard-embedding `T⁶ / ℤ₁₂-I` crystallographic lattices
   (`E₆` root lattice with `25 × 27 + 1 × 27̄` and `F₄ × A₂` lattice with `29 × 27 + 5 × 27̄`).
2. Exact `ℚ¹⁶` orthogonal Cartan basis rotation `(Q₃, Q₈, Q_hidden) ↦ (Q_A(T), Q_non₁, Q_hidden)`,
   exact Kac-Moody normalizations `k = 2 ‖Q‖²` (`k₃ = 4`, `k₈ = 12`, `k_hidden = 1 / 6`,
   `k_non₁ = 1`, `k_A(T) = T² / 3`), and the general symbolic Green-Schwarz rotation universality
   theorem for any nonzero `T : ℚ`.
3. Exact sector-by-sector basis trace totals and full Green-Schwarz universality verification for
   all three verified anomalous `U(1)_A` hidden-sector completions:
   - Order-6 `E₆ × SO(10)' × SU(3)' × U(1)³` (`C_GS = 18`, `Tr(Q_A) = k_A = 432`,
     `Tr(Q_A³) = 23328`, all **7** Green-Schwarz ratios equal to `18`, and all non-anomalous traces `0`),
   - Order-2 `E₆ × SO(16)' × U(1)²` (`C_GS = 72`, `Tr(Q_A) = k_A = 1728`,
     `Tr(Q_A³) = 373248`, all **5** Green-Schwarz ratios equal to `72`, and all non-anomalous traces `0`),
   - Order-3 `E₆ × E₆' × SU(3)' × U(1)²` (`C_GS = 162`, `Tr(Q_A) = k_A = 3888`,
     `Tr(Q_A³) = 1889568`, all **6** Green-Schwarz ratios equal to `162`, and all non-anomalous traces `0`).

Does not prove: Lattice enumeration of individual twisted-sector weights `P + k V`, `P' + k V'`
(`k = 1..11`) or Smith Normal Form computation of the `GL(6, ℤ)` fixed-torus trace tables (audited
in exact `BigInt`/`BigRational` arithmetic in the companion TypeScript laboratory); the per-sector
twisted rational totals (`k = 1..11`) and mixed gauge basis traces are taken from that exact audit.
-/
theorem thm_t6_z12_green_schwarz_universality_and_anomaly_cancellation :
    -- (1) First-principles untwisted (27, 3) traces and exact untwisted + twisted cancellation on E_6 and F_4 x A_2
    ((untwistedMultipletTrace (fun q3 _ => q3) = 0 ∧
      untwistedMultipletTrace (fun _ q8 => q8) = 0 ∧
      untwistedMultipletTrace (fun _ q8 => q8 ^ 3) = -162 ∧
      untwistedMultipletTrace (fun q3 q8 => q3 ^ 2 * q8) = 54 ∧
      untwistedMultipletTrace (fun q3 _ => q3 ^ 3) = 0 ∧
      untwistedMultipletTrace (fun q3 q8 => q3 * q8 ^ 2) = 0) ∧
     (((standardEmbeddingE6SectorTable 0).traceChargeEightCubed = -162 ∧
       twistedSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeEightCubed = 162 ∧
       allSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeEightCubed = 0 ∧
       (standardEmbeddingE6SectorTable 0).traceChargeThreeSquaredEight = 54 ∧
       twistedSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = -54 ∧
       allSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = 0 ∧
       allSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeThree = 0 ∧
       allSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeEight = 0 ∧
       (∑ sector : Fin 12, (standardEmbeddingE6SectorTable sector).countFundamental27) = 25 ∧
       (∑ sector : Fin 12, (standardEmbeddingE6SectorTable sector).countAntifundamental27Bar) = 1) ∧
      ((standardEmbeddingF4TimesA2SectorTable 0).traceChargeEightCubed = -162 ∧
       twistedSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeEightCubed = 162 ∧
       allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeEightCubed = 0 ∧
       (standardEmbeddingF4TimesA2SectorTable 0).traceChargeThreeSquaredEight = 54 ∧
       twistedSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = -54 ∧
       allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = 0 ∧
       allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeThree = 0 ∧
       allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeEight = 0 ∧
       (∑ sector : Fin 12, (standardEmbeddingF4TimesA2SectorTable sector).countFundamental27) = 29 ∧
       (∑ sector : Fin 12, (standardEmbeddingF4TimesA2SectorTable sector).countAntifundamental27Bar) = 5))) ∧
    -- (2) Exact Q^16 Cartan orthogonality, Kac-Moody normalizations, and symbolic GS rotation universality
    ((∀ traceThree : ℚ,
        kacMoodyNormalization observableCartanVectorThree = 4 ∧
        kacMoodyNormalization observableCartanVectorEight = 12 ∧
        kacMoodyNormalization hiddenCartanVectorOrderSix = 1 / 6 ∧
        kacMoodyNormalization nonAnomalousObservableCartanVector = 1 ∧
        kacMoodyNormalization (anomalousCartanVector traceThree) = traceThree ^ 2 / 3 ∧
        rationalInnerProduct observableCartanVectorThree observableCartanVectorEight = 0 ∧
        rationalInnerProduct (anomalousCartanVector traceThree) nonAnomalousObservableCartanVector = 0 ∧
        rationalInnerProduct (anomalousCartanVector traceThree) hiddenCartanVectorOrderSix = 0 ∧
        rationalInnerProduct nonAnomalousObservableCartanVector hiddenCartanVectorOrderSix = 0) ∧
     (∀ traceThree : ℚ, traceThree ≠ 0 →
        let levelAnomalous := kacMoodyNormalization (anomalousCartanVector traceThree)
        let levelNonAnomalous := kacMoodyNormalization nonAnomalousObservableCartanVector
        let greenSchwarzConstant := traceThree ^ 2 / 72
        let traceAnomalousGravitational := (traceThree / 4) * traceThree - (traceThree / 12) * (-traceThree)
        let traceAnomalousCubed :=
          expandObservableCubicTrace (traceThree / 4) (-(traceThree / 12))
            (traceThree / 4) (-(traceThree / 12)) (traceThree / 4) (-(traceThree / 12))
            (traceThree / 2) (-traceThree / 6) (traceThree / 2) (-3 * traceThree / 2)
        let traceAnomalousGauge :=
          (traceThree / 4) * (traceThree / 24) - (traceThree / 12) * (-traceThree / 24)
        let traceAnomalousNonAnomalousSquared :=
          expandObservableCubicTrace (traceThree / 4) (-(traceThree / 12))
            (1 / 4) (1 / 4) (1 / 4) (1 / 4)
            (traceThree / 2) (-traceThree / 6) (traceThree / 2) (-3 * traceThree / 2)
        let traceNonAnomalousGravitational := (1 / 4) * traceThree + (1 / 4) * (-traceThree)
        let traceNonAnomalousGauge := (1 / 4) * (traceThree / 24) + (1 / 4) * (-traceThree / 24)
        let traceAnomalousSquaredNonAnomalous :=
          expandObservableCubicTrace (traceThree / 4) (-(traceThree / 12))
            (traceThree / 4) (-(traceThree / 12)) (1 / 4) (1 / 4)
            (traceThree / 2) (-traceThree / 6) (traceThree / 2) (-3 * traceThree / 2)
        let traceNonAnomalousCubed :=
          expandObservableCubicTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
            (traceThree / 2) (-traceThree / 6) (traceThree / 2) (-3 * traceThree / 2)
        levelAnomalous = traceThree ^ 2 / 3 ∧
        traceAnomalousGravitational = traceThree ^ 2 / 3 ∧
        traceAnomalousCubed = traceThree ^ 4 / 72 ∧
        traceAnomalousGravitational / 24 = greenSchwarzConstant ∧
        traceAnomalousCubed / (3 * levelAnomalous) = greenSchwarzConstant ∧
        traceAnomalousGauge = greenSchwarzConstant ∧
        traceAnomalousNonAnomalousSquared / levelNonAnomalous = greenSchwarzConstant ∧
        traceNonAnomalousGravitational = 0 ∧
        traceNonAnomalousGauge = 0 ∧
        traceAnomalousSquaredNonAnomalous = 0 ∧
        traceNonAnomalousCubed = 0)) ∧
    -- (3) Exact sector sums and full Green-Schwarz universality across all three anomalous U(1)_A models
    (((allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThree = 36 ∧
       allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeEight = -36 ∧
       allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed = -54 ∧
       allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = -6) ∧
      (allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThree = -72 ∧
       allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeEight = 72 ∧
       allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed = 108 ∧
       allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = 12) ∧
      (allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThree = 108 ∧
       allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeEight = -108 ∧
       allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed = -162 ∧
       allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = -18)) ∧
     (orderSixGreenSchwarzAudit.greenSchwarzConstant = 18 ∧
      orderSixGreenSchwarzAudit.anomalousKacMoodyLevel = 432 ∧
      orderSixGreenSchwarzAudit.traceAnomalousGravitational = 432 ∧
      orderSixGreenSchwarzAudit.traceAnomalousCubed = 23328 ∧
      orderSixGreenSchwarzAudit.nonAbelianFactorCount = 3 ∧
      orderSixGreenSchwarzAudit.nonAnomalousU1Count = 2 ∧
      SatisfiesGreenSchwarzUniversality orderSixGreenSchwarzAudit) ∧
     (orderTwoGreenSchwarzAudit.greenSchwarzConstant = 72 ∧
      orderTwoGreenSchwarzAudit.anomalousKacMoodyLevel = 1728 ∧
      orderTwoGreenSchwarzAudit.traceAnomalousGravitational = 1728 ∧
      orderTwoGreenSchwarzAudit.traceAnomalousCubed = 373248 ∧
      orderTwoGreenSchwarzAudit.nonAbelianFactorCount = 2 ∧
      orderTwoGreenSchwarzAudit.nonAnomalousU1Count = 1 ∧
      SatisfiesGreenSchwarzUniversality orderTwoGreenSchwarzAudit) ∧
     (orderThreeGreenSchwarzAudit.greenSchwarzConstant = 162 ∧
      orderThreeGreenSchwarzAudit.anomalousKacMoodyLevel = 3888 ∧
      orderThreeGreenSchwarzAudit.traceAnomalousGravitational = 3888 ∧
      orderThreeGreenSchwarzAudit.traceAnomalousCubed = 1889568 ∧
      orderThreeGreenSchwarzAudit.nonAbelianFactorCount = 3 ∧
      orderThreeGreenSchwarzAudit.nonAnomalousU1Count = 1 ∧
      SatisfiesGreenSchwarzUniversality orderThreeGreenSchwarzAudit)) :=
  ⟨⟨untwisted_multiplet_traces_exact,
    standard_embedding_anomaly_cancellation_both_lattices⟩,
   ⟨cartan_basis_orthogonality_and_levels,
    symbolic_green_schwarz_rotation_universality⟩,
   ⟨anomalous_completions_sector_sums_match_basis_traces,
    order_six_completion_green_schwarz_exact,
    order_two_completion_green_schwarz_exact,
    order_three_completion_green_schwarz_exact⟩⟩

end T6Z12GreenSchwarzAnomaliesAndZ24GeorgiJarlskogSyzygy
end Vibe

end
