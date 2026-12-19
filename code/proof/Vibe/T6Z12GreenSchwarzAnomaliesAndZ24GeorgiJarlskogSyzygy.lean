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

Scope: Three exact, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) the even self-dual `E₈ = D₈ ∪ (D₈ + (1 / 2)⁸)` lattice closure (`0 ∈ E₈`, additive closure,
    negation closure, even squared norm, integral inner product, and exact self-duality `E₈* = E₈`),
    general `E₈`-shift preservation of heterotic orbifold shift/norm level matching (with `order ≠ 0`),
    exact `T⁶ / ℤ₁₂-I` Calabi-Yau twist `v = (1 / 12, 4 / 12, -5 / 12)` (`12 v² = 7 / 2`), canonical
    shift `V = (0⁵, 1 / 12, 4 / 12, 19 / 12)` (`12 V² = 63 / 2`, `12 (V² - v²) = 28 ∈ 2 ℤ`), exact
    `E₈` lattice shift equivalence `V - V_standard = (0⁷, 2)` (norm-squared `4`, integral even
    coordinate sum `2`), and exact shift/norm level matching for the three anomalous hidden-sector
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
    `Tr(Q₃² Q₈) = 54`, `Tr(Q₃) = Tr(Q₈) = Tr(Q₃³) = Tr(Q₃ Q₈²) = 0`) wired definitionally into
    sector `0` of all five 12-sector tables, exact rational untwisted-plus-twisted sector-by-sector
    `A₂` anomaly cancellation (`-162 + 162 = 0`, `54 + (-54) = 0`, `Tr(Q₃³) = Tr(Q₃ Q₈²) = 0`) on
    both crystallographic `T⁶ / ℤ₁₂-I` lattices (`E₆` with `25 - 1 = 24` and `F₄ × A₂` with
    `29 - 5 = 24` net `E₆` generations), exact `ℚ¹⁶` orthogonal Cartan rotation
    `(Q₃, Q₈, Q_hidden) ↦ (Q_A, Q_non₁, Q_hidden)` with exact Kac-Moody normalizations `k = 2 ‖Q‖²`,
    exact algebraic orthogonality of `(Q₃, Q₈)` to every surviving observable `E₈` root of `V` and
    of `Q_hidden` to every surviving hidden `E₈'` root of `hiddenShiftOrderSix`, the explicit-hypothesis
    symbolic Green-Schwarz universality rotation theorem over abstract basis traces, and exact
    verification of all Green-Schwarz universality ratios (all 7 ratios at `C_GS = 18` with
    `Tr(Q_A) = 432`, all 5 ratios at `C_GS = 72` with `Tr(Q_A) = 1728`, and all 6 ratios at
    `C_GS = 162` with `Tr(Q_A) = 3888`) wired directly to 12-sector sums together with identical
    vanishing of all non-anomalous gravitational, non-Abelian, off-diagonal `Tr(Q_A Q_i Q_j)`
    (`i ≠ j`), and general multi-index `Tr(Q_i Q_j Q_k)` cubic traces.

Does not prove: Branch-and-bound lattice enumeration of individual twisted-sector states
`P + k V`, `P' + k V'` (`k = 1..11`) or hidden-sector untwisted states, Smith Normal Form
computation of the `GL(6, ℤ)` Coxeter fixed-torus trace tables `χ̃(θᵏ, θˡ)`, right-moving `SO(8)`
chirality/CPT pairing across twisted oscillators, unbroken non-Abelian simple-factor root-system
classification (`E₆`, `SO(10)'`, `SU(3)'`, `SO(16)'`, `E₆'`) or Kac-Moody level `k_G = 1` /
Dynkin-index derivation from surviving `E₈ × E₈'` roots, or numerical 18-observable PDG RGE + `2T`
(`τ = ω`) Levenberg-Marquardt Yukawa fits (all audited deterministically in exact
`BigInt`/`BigRational` and double precision in the companion TypeScript laboratory). In Section 3,
the untwisted (`k = 0`) observable `(27, 3)` traces are derived directly from the `A₂` triplet
weights and `E₆` dimension `27` and wired definitionally into sector `0` of every sector table,
while the per-sector twisted observable rational trace totals (`k = 1..11`), per-sector mixed
non-Abelian basis traces (`Tr(Q₃ T_G²)`, `Tr(Q₈ T_G²)`), Order-6 per-sector `Q_hidden` linear,
pure/mixed cubic, and mixed non-Abelian traces (`k = 0..11`), and the non-Abelian Kac-Moody levels
`k_G = 1` are imported from that exact spectrum audit and proved to satisfy exact sector-sum
cancellation, orthogonal `ℚ¹⁶` basis rotation, full Green-Schwarz universality, and vanishing of
all non-anomalous channels.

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

/-- Exact membership in the `E₈ = D₈ ∪ (D₈ + (1 / 2)⁸)` lattice inside `ℚ⁸`:
    either all coordinates are integers with even sum, or all coordinates are half-integers
    `z_i + 1 / 2` with `∑ z_i` even (equivalently `∑ (z_i + 1 / 2) = ∑ z_i + 4` even).
    Closure under `0`, addition, negation, even squared norms, integral inner products, and
    self-duality (`E₈* = E₈`) are proved in `thm_t6_z12_modular_invariance_and_standard_embedding_shift`. -/
def IsInE8Lattice (vector : Fin 8 → ℚ) : Prop :=
  (∃ coordinates : Fin 8 → ℤ,
      (∀ index : Fin 8, vector index = (coordinates index : ℚ)) ∧
      Even (∑ index : Fin 8, coordinates index)) ∨
  (∃ coordinates : Fin 8 → ℤ,
      (∀ index : Fin 8, vector index = (coordinates index : ℚ) + 1 / 2) ∧
      Even (∑ index : Fin 8, coordinates index))

/-- Exact membership in the `E₈` root system inside `ℚ⁸`: `α ∈ E₈` with squared norm `α · α = 2`. -/
def IsE8Root (root : Fin 8 → ℚ) : Prop :=
  IsInE8Lattice root ∧ rationalNormSquared root = 2

/-- Exact orbifold shift survival condition `α · shift ∈ ℤ` for an `E₈` root `α`. -/
def SurvivesOrbifoldShift (shift root : Fin 8 → ℚ) : Prop :=
  ∃ integerPairing : ℤ, rationalInnerProduct root shift = (integerPairing : ℚ)

/-- Exact heterotic orbifold shift/norm modular-invariance level-matching condition of order `N`:
    `N ≠ 0`, `N V ∈ E₈`, `N V' ∈ E₈`, and `N (V² + V'² - v²) ∈ 2 ℤ`.
    Scope: captures the shift and norm level-matching conditions for an order-`N` orbifold shift
    pair `(V, V')` against the twist `v` (not the full `SL(2, ℤ)` worldsheet partition function). -/
def IsModularInvariantLevelMatched (order : ℕ) (twist : Fin 3 → ℚ)
    (observableShift hiddenShift : Fin 8 → ℚ) : Prop :=
  order ≠ 0 ∧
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

private theorem e8_lattice_neg_closed {vector : Fin 8 → ℚ}
    (hMember : IsInE8Lattice vector) :
    IsInE8Lattice (fun index => -vector index) := by
  rcases hMember with ⟨coordinates, hCoord, ⟨halfSum, hHalfSum⟩⟩ |
    ⟨coordinates, hCoord, ⟨halfSum, hHalfSum⟩⟩
  · left
    refine ⟨fun index => -coordinates index, ?_, ?_⟩
    · intro index
      dsimp only
      rw [hCoord index]
      push_cast
      ring
    · refine ⟨-halfSum, ?_⟩
      rw [Finset.sum_neg_distrib, hHalfSum]
      ring
  · right
    refine ⟨fun index => -coordinates index - 1, ?_, ?_⟩
    · intro index
      dsimp only
      rw [hCoord index]
      push_cast
      ring
    · refine ⟨-halfSum - 4, ?_⟩
      simp only [Finset.sum_sub_distrib, Finset.sum_neg_distrib, Finset.sum_const,
        Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      omega

private theorem e8_lattice_self_dual (vector : Fin 8 → ℚ) :
    IsInE8Lattice vector ↔
      ∀ latticeVector : Fin 8 → ℚ, IsInE8Lattice latticeVector →
        ∃ integerDot : ℤ, rationalInnerProduct vector latticeVector = (integerDot : ℚ) := by
  constructor
  · intro hMember latticeVector hLattice
    exact e8_lattice_inner_product_integral hMember hLattice
  · intro hDual
    have hTwoInE8 : ∀ position : Fin 8,
        IsInE8Lattice (fun index => if index = position then (2 : ℚ) else 0) := by
      intro position
      left
      refine ⟨fun index => if index = position then 2 else 0, ?_, ?_⟩
      · intro index
        dsimp only
        split_ifs <;> simp
      · refine ⟨1, ?_⟩
        simp [Finset.sum_ite_eq']
    have hDoubledExists : ∀ position : Fin 8, ∃ doubledCoordinate : ℤ,
        2 * vector position = (doubledCoordinate : ℚ) := by
      intro position
      rcases hDual _ (hTwoInE8 position) with ⟨dotInteger, hDot⟩
      refine ⟨dotInteger, ?_⟩
      have hEval :
          rationalInnerProduct vector (fun index => if index = position then (2 : ℚ) else 0) =
            2 * vector position := by
        unfold rationalInnerProduct
        simp only [mul_ite, mul_zero, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]
        ring
      linarith
    choose doubledCoordinates hDoubled using hDoubledExists
    have hPairInE8 : ∀ first second : Fin 8,
        IsInE8Lattice (fun index =>
          (if index = first then (1 : ℚ) else 0) + (if index = second then (1 : ℚ) else 0)) := by
      intro first second
      left
      refine ⟨fun index => (if index = first then 1 else 0) + (if index = second then 1 else 0),
        ?_, ?_⟩
      · intro index
        push_cast
        split_ifs <;> ring
      · refine ⟨1, ?_⟩
        rw [Finset.sum_add_distrib]
        simp [Finset.sum_ite_eq']
    have hPairSumEven : ∀ position : Fin 8,
        ∃ pairSum : ℤ, doubledCoordinates 0 + doubledCoordinates position = 2 * pairSum := by
      intro position
      rcases hDual _ (hPairInE8 0 position) with ⟨dotInteger, hDot⟩
      refine ⟨dotInteger, ?_⟩
      have hEval :
          rationalInnerProduct vector
              (fun index => (if index = 0 then (1 : ℚ) else 0) +
                (if index = position then (1 : ℚ) else 0)) =
            vector 0 + vector position := by
        unfold rationalInnerProduct
        simp only [mul_add, Finset.sum_add_distrib, mul_ite, mul_one, mul_zero, Finset.sum_ite_eq',
          Finset.mem_univ, ↓reduceIte]
      have hRatEq :
          ((doubledCoordinates 0 + doubledCoordinates position : ℤ) : ℚ) =
            ((2 * dotInteger : ℤ) : ℚ) := by
        push_cast
        linarith [hDoubled 0, hDoubled position, hEval, hDot]
      exact Int.cast_injective hRatEq
    have hAllHalvesInE8 : IsInE8Lattice (fun _ : Fin 8 => (1 / 2 : ℚ)) := by
      right
      refine ⟨fun _ => 0, ?_, ⟨0, by simp⟩⟩
      intro index
      simp
    rcases hDual _ hAllHalvesInE8 with ⟨halfTotalDot, hHalfTotalDot⟩
    have hSumEval : (∑ index : Fin 8, vector index) = 2 * (halfTotalDot : ℚ) := by
      have hInner :
          rationalInnerProduct vector (fun _ : Fin 8 => (1 / 2 : ℚ)) =
            (∑ index : Fin 8, vector index) * (1 / 2) := by
        unfold rationalInnerProduct
        rw [← Finset.sum_mul]
      linarith
    rcases Int.even_or_odd (doubledCoordinates 0) with ⟨halfZero, hZeroEven⟩ | ⟨halfZero, hZeroOdd⟩
    · have hIntCoordsExists : ∀ position : Fin 8, ∃ coordinate : ℤ,
          vector position = (coordinate : ℚ) := by
        intro position
        rcases hPairSumEven position with ⟨pairSum, hPair⟩
        refine ⟨pairSum - halfZero, ?_⟩
        have hCoordEq : doubledCoordinates position = 2 * (pairSum - halfZero) := by omega
        have hRat : 2 * vector position = 2 * ((pairSum - halfZero : ℤ) : ℚ) := by
          rw [hDoubled position, hCoordEq]
          push_cast
          ring
        linarith
      choose coordinates hCoords using hIntCoordsExists
      left
      refine ⟨coordinates, hCoords, ⟨halfTotalDot, ?_⟩⟩
      have hSumRat : ((∑ index : Fin 8, coordinates index : ℤ) : ℚ) =
          ((halfTotalDot + halfTotalDot : ℤ) : ℚ) := by
        have hRewrite :
            (∑ index : Fin 8, vector index) = ((∑ index : Fin 8, coordinates index : ℤ) : ℚ) := by
          push_cast
          apply Finset.sum_congr rfl
          intro index _
          exact hCoords index
        rw [← hRewrite, hSumEval]
        push_cast
        ring
      exact Int.cast_injective hSumRat
    · have hHalfCoordsExists : ∀ position : Fin 8, ∃ coordinate : ℤ,
          vector position = (coordinate : ℚ) + 1 / 2 := by
        intro position
        rcases hPairSumEven position with ⟨pairSum, hPair⟩
        refine ⟨pairSum - halfZero - 1, ?_⟩
        have hCoordEq : doubledCoordinates position = 2 * (pairSum - halfZero - 1) + 1 := by omega
        have hRat : 2 * vector position = 2 * (((pairSum - halfZero - 1 : ℤ) : ℚ) + 1 / 2) := by
          rw [hDoubled position, hCoordEq]
          push_cast
          ring
        linarith
      choose coordinates hCoords using hHalfCoordsExists
      right
      refine ⟨coordinates, hCoords, ⟨halfTotalDot - 2, ?_⟩⟩
      have hSumRat : ((∑ index : Fin 8, coordinates index : ℤ) : ℚ) =
          (((halfTotalDot - 2) + (halfTotalDot - 2) : ℤ) : ℚ) := by
        have hHalfSumConst : (∑ _index : Fin 8, (1 / 2 : ℚ)) = 4 := by
          simp
          norm_num
        have hRewrite :
            (∑ index : Fin 8, vector index) =
              ((∑ index : Fin 8, coordinates index : ℤ) : ℚ) + 4 := by
          calc
            ∑ index : Fin 8, vector index
                = ∑ index : Fin 8, ((coordinates index : ℚ) + 1 / 2) := by
                  apply Finset.sum_congr rfl
                  intro index _
                  exact hCoords index
            _ = (∑ index : Fin 8, (coordinates index : ℚ)) + ∑ _index : Fin 8, (1 / 2 : ℚ) :=
                  Finset.sum_add_distrib
            _ = ((∑ index : Fin 8, coordinates index : ℤ) : ℚ) + 4 := by
                  rw [hHalfSumConst]
                  push_cast
                  rfl
        have hMinusFour : ((∑ index : Fin 8, coordinates index : ℤ) : ℚ) =
            2 * (halfTotalDot : ℚ) - 4 := by linarith
        rw [hMinusFour]
        push_cast
        ring
      exact Int.cast_injective hSumRat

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
  rcases hBase with ⟨hOrderNe, hBaseE8, hHiddenE8, ⟨halfBase, hLevelBase⟩⟩
  refine ⟨hOrderNe, ?_, hHiddenE8, ?_⟩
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
    refine ⟨by decide, ?_, ?_, ⟨0, ?_⟩⟩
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
    standard_and_canonical_shifts_modular_invariant.2.2.1
  refine ⟨⟨⟨by decide, hCanonE8, ?_, ⟨22, ?_⟩⟩, ?_⟩, ⟨⟨by decide, hCanonE8, ?_, ⟨20, ?_⟩⟩, ?_⟩,
    ⟨⟨by decide, hCanonE8, ?_, ⟨18, ?_⟩⟩, ?_⟩⟩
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
Scope: Formalizes the `E₈` even self-dual lattice closure (`0 ∈ E₈`, additive closure, negation
closure, even squared norm, integral inner product, and exact self-duality `E₈* = E₈`), general
`E₈`-shift invariance of heterotic shift/norm level matching (with `order ≠ 0`), exact
`T⁶ / ℤ₁₂-I` shift/norm level matching for `v = (1/12, 4/12, -5/12)` and
`V = (0⁵, 1/12, 4/12, 19/12)` (with `12 (v · v) = 7/2`, `12 (V · V) = 63/2`,
`12 (V · V - v · v) = 28` even integer), exact `E₈` lattice equivalence
`V - V_standard = (0⁷, 2)` (even norm-squared `4`, integral even coordinate sum `2`, member of `E₈`),
and exact shift/norm level matching for the three anomalous hidden-sector shifts
(`Order-6` mismatch `44`, `Order-2` mismatch `40`, `Order-3` mismatch `36`).

Does not prove: Full worldsheet one-loop partition-function modular invariance under `SL(2, ℤ)`
or discrete-torsion phase classification on twisted sectors.
-/
theorem thm_t6_z12_modular_invariance_and_standard_embedding_shift :
    -- (1) E_8 is an even self-dual lattice (0, +, -, even norm, integral dot, E_8* = E_8)
    --     and any E_8 shift preserves heterotic shift/norm level matching
    (IsInE8Lattice (fun _ => 0) ∧
     (∀ left right : Fin 8 → ℚ, IsInE8Lattice left → IsInE8Lattice right →
        IsInE8Lattice (fun index => left index + right index)) ∧
     (∀ vector : Fin 8 → ℚ, IsInE8Lattice vector →
        IsInE8Lattice (fun index => -vector index)) ∧
     (∀ vector : Fin 8 → ℚ, IsInE8Lattice vector →
        ∃ integerHalfNorm : ℤ, rationalNormSquared vector = ((2 * integerHalfNorm : ℤ) : ℚ)) ∧
     (∀ left right : Fin 8 → ℚ, IsInE8Lattice left → IsInE8Lattice right →
        ∃ integerDot : ℤ, rationalInnerProduct left right = (integerDot : ℚ)) ∧
     (∀ vector : Fin 8 → ℚ,
        IsInE8Lattice vector ↔
          ∀ latticeVector : Fin 8 → ℚ, IsInE8Lattice latticeVector →
            ∃ integerDot : ℤ, rationalInnerProduct vector latticeVector = (integerDot : ℚ)) ∧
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
    -- (3) Exact shift/norm level matching for the three anomalous hidden-sector shifts
    ((IsModularInvariantLevelMatched 12 orbifoldTwistVector canonicalObservableShift hiddenShiftOrderSix ∧
      12 * (rationalNormSquared canonicalObservableShift + rationalNormSquared hiddenShiftOrderSix -
        rationalNormSquared orbifoldTwistVector) = 44) ∧
     (IsModularInvariantLevelMatched 12 orbifoldTwistVector canonicalObservableShift hiddenShiftOrderTwo ∧
      12 * (rationalNormSquared canonicalObservableShift + rationalNormSquared hiddenShiftOrderTwo -
        rationalNormSquared orbifoldTwistVector) = 40) ∧
     (IsModularInvariantLevelMatched 12 orbifoldTwistVector canonicalObservableShift hiddenShiftOrderThree ∧
      12 * (rationalNormSquared canonicalObservableShift + rationalNormSquared hiddenShiftOrderThree -
        rationalNormSquared orbifoldTwistVector) = 36)) :=
  ⟨⟨e8_lattice_zero,
    fun _ _ h1 h2 => e8_lattice_add_closed h1 h2,
    fun _ h => e8_lattice_neg_closed h,
    fun _ h => e8_lattice_norm_squared_even h,
    fun _ _ h1 h2 => e8_lattice_inner_product_integral h1 h2,
    e8_lattice_self_dual,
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

/-- `SU(5)` `10`-multiplet indicator `I₁₀` (`1` on `Q, uᶜ, eᶜ` and `0` on `dᶜ, L`). -/
def indicatorSu5Ten : StandardModelFermionMultiplet → ℚ
  | .quarkDoublet => 1
  | .upAntiquark => 1
  | .downAntiquark => 0
  | .leptonDoublet => 0
  | .positronSinglet => 1

/-- Non-Abelian Pati-Salam / QCD color-triplet indicator `I_color` (`1` on `Q, uᶜ, dᶜ` and `0` on `L, eᶜ`),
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

/-- Exact `E₈ × E₈'` Cartan vector `Q₃ = 2 T₃ = (0⁵, 1, -1, 0 | 0⁸)` in `ℚ¹⁶`. -/
def observableCartanVectorThree : Fin 16 → ℚ :=
  ![0, 0, 0, 0, 0, 1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0]

/-- Exact `E₈ × E₈'` Cartan vector `Q₈ = 2 √3 T₈ = (0⁵, 1, 1, -2 | 0⁸)` in `ℚ¹⁶`. -/
def observableCartanVectorEight : Fin 16 → ℚ :=
  ![0, 0, 0, 0, 0, 1, 1, -2, 0, 0, 0, 0, 0, 0, 0, 0]

/-- Exact hidden-sector `U(1)` Cartan vector `Q_hidden = (0⁸ | 0, 0, 0, 1/12, 1/12, 1/12, -1/4, 0)`
    surviving in the Order-6 `SO(10)' × SU(3)' × U(1)'` completion. -/
def hiddenCartanVectorOrderSix : Fin 16 → ℚ :=
  ![0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1 / 12, 1 / 12, 1 / 12, -1 / 4, 0]

/-- Embedding of an observable `E₈` vector in `ℚ⁸` into the first 8 coordinates of `ℚ¹⁶`. -/
def embedObservableVector (vector : Fin 8 → ℚ) : Fin 16 → ℚ :=
  fun index => if h : index.val < 8 then vector ⟨index.val, h⟩ else 0

/-- Embedding of a hidden `E₈'` vector in `ℚ⁸` into the last 8 coordinates of `ℚ¹⁶`. -/
def embedHiddenVector (vector : Fin 8 → ℚ) : Fin 16 → ℚ :=
  fun index => if h : 8 ≤ index.val then vector ⟨index.val - 8, by omega⟩ else 0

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
    `Q_non₁ = (1 / 4) Q₃ + (1 / 4) Q₈ = (0⁵, 1 / 2, 0, -1 / 2 | 0⁸)`. -/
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

/-- Exact bilinear expansion of `Tr((a₁ Q₃ + b₁ Q₈)(a₂ Q₃ + b₂ Q₈) Q_hidden)` from the three
    basis mixed traces `(Tr(Q₃² Q_hidden), Tr(Q₃ Q₈ Q_hidden), Tr(Q₈² Q_hidden))`. -/
def expandObservableQuadraticHiddenTrace (a1 b1 a2 b2
    traceThreeSquaredHidden traceThreeEightHidden traceEightSquaredHidden : ℚ) : ℚ :=
  (a1 * a2) * traceThreeSquaredHidden +
    (a1 * b2 + b1 * a2) * traceThreeEightHidden +
    (b1 * b2) * traceEightSquaredHidden

/-- Exact linear expansion of `Tr((a₁ Q₃ + b₁ Q₈) Q_hidden²)` from the two basis mixed traces
    `(Tr(Q₃ Q_hidden²), Tr(Q₈ Q_hidden²))`. -/
def expandObservableLinearHiddenSquaredTrace (a1 b1
    traceThreeHiddenSquared traceEightHiddenSquared : ℚ) : ℚ :=
  a1 * traceThreeHiddenSquared + b1 * traceEightHiddenSquared

/-- Per-sector chiral multiplet counts and complete observable `A₂` Cartan anomaly traces
    (`Tr(Q₃)`, `Tr(Q₈)`, `Tr(Q₃³)`, `Tr(Q₃² Q₈)`, `Tr(Q₃ Q₈²)`, `Tr(Q₈³)`) for a `T⁶ / ℤ₁₂-I`
    orbifold spectrum (`k = 0..11`). -/
structure SectorAnomalyRecord where
  countFundamental27 : ℕ
  countAntifundamental27Bar : ℕ
  traceChargeThree : ℚ
  traceChargeEight : ℚ
  traceChargeThreeCubed : ℚ
  traceChargeThreeSquaredEight : ℚ
  traceChargeThreeEightSquared : ℚ
  traceChargeEightCubed : ℚ

/-- Untwisted (`k = 0`) observable `(27, 3)` sector record wired definitionally to the
    first-principles `untwistedMultipletTrace` derivation rather than bare rational literals. -/
def untwistedObservableSectorRecord : SectorAnomalyRecord where
  countFundamental27 := 3
  countAntifundamental27Bar := 0
  traceChargeThree := untwistedMultipletTrace (fun chargeThree _ => chargeThree)
  traceChargeEight := untwistedMultipletTrace (fun _ chargeEight => chargeEight)
  traceChargeThreeCubed := untwistedMultipletTrace (fun chargeThree _ => chargeThree ^ 3)
  traceChargeThreeSquaredEight :=
    untwistedMultipletTrace (fun chargeThree chargeEight => chargeThree ^ 2 * chargeEight)
  traceChargeThreeEightSquared :=
    untwistedMultipletTrace (fun chargeThree chargeEight => chargeThree * chargeEight ^ 2)
  traceChargeEightCubed := untwistedMultipletTrace (fun _ chargeEight => chargeEight ^ 3)

/-- Per-sector mixed non-Abelian gauge basis traces `(Tr(Q₃ T_G²), Tr(Q₈ T_G²))` across all
    surviving non-Abelian gauge factors (`k = 0..11`). -/
structure SectorMixedGaugeTraceRecord (factorCount : ℕ) where
  traceChargeThreeGauge : Fin factorCount → ℚ
  traceChargeEightGauge : Fin factorCount → ℚ

/-- Per-sector hidden `U(1)` basis traces (`Tr(Q_hidden)`, `Tr(Q_hidden³)`, mixed observable-hidden
    cubic traces, and mixed non-Abelian gauge traces `Tr(Q_hidden T_G²)`) for the Order-6
    completion (`k = 0..11`). -/
structure OrderSixHiddenSectorTraceRecord where
  traceHidden : ℚ
  traceHiddenCubed : ℚ
  traceChargeThreeHiddenSquared : ℚ
  traceChargeEightHiddenSquared : ℚ
  traceChargeThreeSquaredHidden : ℚ
  traceChargeThreeEightHidden : ℚ
  traceChargeEightSquaredHidden : ℚ
  traceHiddenGauge : Fin 3 → ℚ

/-- Exact 12-sector table for Standard Embedding on the non-factorizable `E₆` root lattice
    (`V = (0⁵, 1/12, 4/12, 19/12)`, `V' = 0`). Sector `0` is wired definitionally to
    `untwistedObservableSectorRecord`. -/
def standardEmbeddingE6SectorTable : Fin 12 → SectorAnomalyRecord
  | 0  => untwistedObservableSectorRecord
  | 1  => ⟨3, 0, -45 / 2, -123 / 2, -153 / 32, -543 / 32, -441 / 32, -1887 / 32⟩
  | 2  => ⟨3, 0, -75 / 2, 75 / 2, -147 / 8, 51 / 8, -147 / 8, 435 / 8⟩
  | 3  => ⟨1, 0, 13 / 2, -69 / 2, 1 / 32, -105 / 32, 225 / 32, -2025 / 32⟩
  | 4  => ⟨9, 0, 0, 0, 0, -42, 0, 126⟩
  | 5  => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 6  => ⟨2, 1, 27 / 2, -27 / 2, 27 / 8, -27 / 8, 27 / 8, -27 / 8⟩
  | 7  => ⟨3, 0, 39 / 2, 129 / 2, 255 / 32, 9 / 32, 543 / 32, 3081 / 32⟩
  | 8  => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 9  => ⟨1, 0, 41 / 2, 15 / 2, 377 / 32, 159 / 32, 153 / 32, 351 / 32⟩
  | 10 => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 11 => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩

/-- Exact 12-sector table for Standard Embedding on the factorizable `F₄ × A₂` root lattice
    (`V = (0⁵, 1/12, 4/12, 19/12)`, `V' = 0`). Sector `0` is wired definitionally to
    `untwistedObservableSectorRecord`. -/
def standardEmbeddingF4TimesA2SectorTable : Fin 12 → SectorAnomalyRecord
  | 0  => untwistedObservableSectorRecord
  | 1  => ⟨3, 0, -45 / 2, -123 / 2, -153 / 32, -543 / 32, -441 / 32, -1887 / 32⟩
  | 2  => ⟨3, 0, -75 / 2, 75 / 2, -147 / 8, 51 / 8, -147 / 8, 435 / 8⟩
  | 3  => ⟨2, 1, -15 / 2, -153 / 2, -483 / 32, -405 / 32, 477 / 32, -4725 / 32⟩
  | 4  => ⟨9, 0, 0, 0, 0, -42, 0, 126⟩
  | 5  => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 6  => ⟨4, 3, 27 / 2, -27 / 2, 27 / 8, -27 / 8, 27 / 8, -27 / 8⟩
  | 7  => ⟨3, 0, 39 / 2, 129 / 2, 255 / 32, 9 / 32, 543 / 32, 3081 / 32⟩
  | 8  => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 9  => ⟨2, 1, 69 / 2, 99 / 2, 861 / 32, 459 / 32, -99 / 32, 3051 / 32⟩
  | 10 => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 11 => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩

/-- Exact 12-sector observable table for the Order-6 anomalous hidden-sector completion
    `E₆ × SO(10)' × SU(3)' × U(1)³` on the `E₆` lattice (`C_GS = 18`, `Tr(Q₃) = 36`).
    Sector `0` is wired definitionally to `untwistedObservableSectorRecord`. -/
def orderSixAnomalousSectorTable : Fin 12 → SectorAnomalyRecord
  | 0  => untwistedObservableSectorRecord
  | 1  => ⟨0, 0, -9 / 4, 69 / 4, 63 / 64, -99 / 64, -9 / 64, 1221 / 64⟩
  | 2  => ⟨0, 0, 51 / 2, -51 / 2, 51 / 8, -51 / 8, 51 / 8, -51 / 8⟩
  | 3  => ⟨0, 0, 13 / 4, 39 / 4, 13 / 64, 39 / 64, 117 / 64, 351 / 64⟩
  | 4  => ⟨0, 0, 9, -9, 9, -45, 9, 99⟩
  | 5  => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 6  => ⟨2, 1, 27 / 2, -27 / 2, 27 / 8, -27 / 8, 27 / 8, -27 / 8⟩
  | 7  => ⟨0, 0, -39 / 4, -21 / 4, -111 / 64, -237 / 64, -39 / 64, -21 / 64⟩
  | 8  => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 9  => ⟨0, 0, -13 / 4, -39 / 4, -13 / 64, -39 / 64, -117 / 64, -351 / 64⟩
  | 10 => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 11 => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩

/-- Exact 12-sector mixed non-Abelian gauge trace table for the Order-6 completion
    (`0 = E₆`, `1 = SO(10)'`, `2 = SU(3)'`). -/
def orderSixMixedGaugeSectorTable : Fin 12 → SectorMixedGaugeTraceRecord 3
  | 0  => ⟨![0, 0, 0], ![0, 0, 0]⟩
  | 1  => ⟨![0, 0, -3 / 8], ![0, 0, 15 / 8]⟩
  | 2  => ⟨![0, 3 / 2, 3 / 2], ![0, -3 / 2, -3 / 2]⟩
  | 3  => ⟨![0, 1 / 4, 1 / 8], ![0, 3 / 4, 3 / 8]⟩
  | 4  => ⟨![0, 0, 3 / 2], ![0, 0, -3 / 2]⟩
  | 5  => ⟨![0, 0, 0], ![0, 0, 0]⟩
  | 6  => ⟨![3 / 2, 0, 0], ![-3 / 2, 0, 0]⟩
  | 7  => ⟨![0, 0, -9 / 8], ![0, 0, -3 / 8]⟩
  | 8  => ⟨![0, 0, 0], ![0, 0, 0]⟩
  | 9  => ⟨![0, -1 / 4, -1 / 8], ![0, -3 / 4, -3 / 8]⟩
  | 10 => ⟨![0, 0, 0], ![0, 0, 0]⟩
  | 11 => ⟨![0, 0, 0], ![0, 0, 0]⟩

/-- Exact 12-sector hidden `U(1)` trace table for the Order-6 completion across `k = 0..11`,
    capturing every non-trivial per-sector contribution to `Tr(Q_hidden)`, `Tr(Q_hidden³)`,
    mixed observable-hidden cubics, and `Tr(Q_hidden T_G²)`. -/
def orderSixHiddenSectorTable : Fin 12 → OrderSixHiddenSectorTraceRecord
  | 0  => ⟨4, 1 / 36, 0, 0, 0, 0, 0, ![0, 1 / 2, 2 / 3]⟩
  | 1  => ⟨1 / 2, 1 / 72, -1 / 16, 23 / 48, 9 / 32, -21 / 32, 49 / 32, ![0, 0, -1 / 4]⟩
  | 2  => ⟨-4, -1 / 36, 7 / 12, -7 / 12, -1, 1, -1, ![0, -1 / 2, 0]⟩
  | 3  => ⟨-1 / 2, -1 / 72, 1 / 48, 1 / 16, -1 / 32, -3 / 32, -9 / 32, ![0, 0, -1 / 12]⟩
  | 4  => ⟨0, 0, 0, 0, 0, 0, 0, ![0, 0, 0]⟩
  | 5  => ⟨0, 0, 0, 0, 0, 0, 0, ![0, 0, 0]⟩
  | 6  => ⟨0, 0, 0, 0, 0, 0, 0, ![0, 0, 0]⟩
  | 7  => ⟨1 / 2, 1 / 72, -13 / 48, -7 / 48, 25 / 32, -5 / 32, 1 / 32, ![0, 0, -1 / 4]⟩
  | 8  => ⟨0, 0, 0, 0, 0, 0, 0, ![0, 0, 0]⟩
  | 9  => ⟨-1 / 2, -1 / 72, -1 / 48, -1 / 16, -1 / 32, -3 / 32, -9 / 32, ![0, 0, -1 / 12]⟩
  | 10 => ⟨0, 0, 0, 0, 0, 0, 0, ![0, 0, 0]⟩
  | 11 => ⟨0, 0, 0, 0, 0, 0, 0, ![0, 0, 0]⟩

/-- Exact 12-sector observable table for the Order-2 anomalous hidden-sector completion
    `E₆ × SO(16)' × U(1)²` on the `E₆` lattice (`C_GS = 72`, `Tr(Q₃) = -72`).
    Sector `0` is wired definitionally to `untwistedObservableSectorRecord`. -/
def orderTwoAnomalousSectorTable : Fin 12 → SectorAnomalyRecord
  | 0  => untwistedObservableSectorRecord
  | 1  => ⟨0, 0, -12, 60, -3 / 4, 15 / 4, -75 / 4, 375 / 4⟩
  | 2  => ⟨3, 0, -75 / 2, 75 / 2, -147 / 8, 51 / 8, -147 / 8, 435 / 8⟩
  | 3  => ⟨0, 0, 4, 12, 1 / 4, 3 / 4, 9 / 4, 27 / 4⟩
  | 4  => ⟨9, 0, 0, 0, 0, -42, 0, 126⟩
  | 5  => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 6  => ⟨2, 1, 27 / 2, -27 / 2, 27 / 8, -27 / 8, 27 / 8, -27 / 8⟩
  | 7  => ⟨0, 0, -36, -12, -81 / 4, -27 / 4, -9 / 4, -3 / 4⟩
  | 8  => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 9  => ⟨0, 0, -4, -12, -1 / 4, -3 / 4, -9 / 4, -27 / 4⟩
  | 10 => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 11 => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩

/-- Exact 12-sector mixed non-Abelian gauge trace table for the Order-2 completion
    (`0 = E₆`, `1 = SO(16)'`). -/
def orderTwoMixedGaugeSectorTable : Fin 12 → SectorMixedGaugeTraceRecord 2
  | 0  => ⟨![0, 0], ![0, 0]⟩
  | 1  => ⟨![0, -3 / 4], ![0, 15 / 4]⟩
  | 2  => ⟨![-9 / 2, 0], ![9 / 2, 0]⟩
  | 3  => ⟨![0, 1 / 4], ![0, 3 / 4]⟩
  | 4  => ⟨![0, 0], ![0, 0]⟩
  | 5  => ⟨![0, 0], ![0, 0]⟩
  | 6  => ⟨![3 / 2, 0], ![-3 / 2, 0]⟩
  | 7  => ⟨![0, -9 / 4], ![0, -3 / 4]⟩
  | 8  => ⟨![0, 0], ![0, 0]⟩
  | 9  => ⟨![0, -1 / 4], ![0, -3 / 4]⟩
  | 10 => ⟨![0, 0], ![0, 0]⟩
  | 11 => ⟨![0, 0], ![0, 0]⟩

/-- Exact 12-sector observable table for the Order-3 anomalous hidden-sector completion
    `E₆ × E₆' × SU(3)' × U(1)²` on the `E₆` lattice (`C_GS = 162`, `Tr(Q₃) = 108`).
    Sector `0` is wired definitionally to `untwistedObservableSectorRecord`. -/
def orderThreeAnomalousSectorTable : Fin 12 → SectorAnomalyRecord
  | 0  => untwistedObservableSectorRecord
  | 1  => ⟨0, 0, 9 / 2, -9 / 2, 117 / 32, -261 / 32, 549 / 32, -981 / 32⟩
  | 2  => ⟨0, 0, 99 / 2, -99 / 2, 99 / 8, -99 / 8, 99 / 8, -99 / 8⟩
  | 3  => ⟨1, 0, 13 / 2, -69 / 2, 1 / 32, -105 / 32, 225 / 32, -2025 / 32⟩
  | 4  => ⟨0, 0, 9, -9, 9, -45, 9, 99⟩
  | 5  => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 6  => ⟨2, 1, 27 / 2, -27 / 2, 27 / 8, -27 / 8, 27 / 8, -27 / 8⟩
  | 7  => ⟨0, 0, 9 / 2, -9 / 2, 441 / 32, -153 / 32, 9 / 32, -9 / 32⟩
  | 8  => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 9  => ⟨1, 0, 41 / 2, 15 / 2, 377 / 32, 159 / 32, 153 / 32, 351 / 32⟩
  | 10 => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
  | 11 => ⟨0, 0, 0, 0, 0, 0, 0, 0⟩

/-- Exact 12-sector mixed non-Abelian gauge trace table for the Order-3 completion
    (`0 = E₆`, `1 = E₆'`, `2 = SU(3)'`). -/
def orderThreeMixedGaugeSectorTable : Fin 12 → SectorMixedGaugeTraceRecord 3
  | 0  => ⟨![0, 0, 0], ![0, 0, 0]⟩
  | 1  => ⟨![0, 0, 3 / 4], ![0, 0, -3 / 4]⟩
  | 2  => ⟨![0, 9 / 2, 3 / 2], ![0, -9 / 2, -3 / 2]⟩
  | 3  => ⟨![3 / 4, 0, 0], ![-15 / 4, 0, 0]⟩
  | 4  => ⟨![0, 0, 3 / 2], ![0, 0, -3 / 2]⟩
  | 5  => ⟨![0, 0, 0], ![0, 0, 0]⟩
  | 6  => ⟨![3 / 2, 0, 0], ![-3 / 2, 0, 0]⟩
  | 7  => ⟨![0, 0, 3 / 4], ![0, 0, -3 / 4]⟩
  | 8  => ⟨![0, 0, 0], ![0, 0, 0]⟩
  | 9  => ⟨![9 / 4, 0, 0], ![3 / 4, 0, 0]⟩
  | 10 => ⟨![0, 0, 0], ![0, 0, 0]⟩
  | 11 => ⟨![0, 0, 0], ![0, 0, 0]⟩

/-- Sum of twisted-sector (`k = 1..11`) values extracted from a 12-sector table. -/
def twistedSectorSum (table : Fin 12 → SectorAnomalyRecord)
    (selector : SectorAnomalyRecord → ℚ) : ℚ :=
  ∑ sector : Fin 12, if sector.val = 0 then 0 else selector (table sector)

/-- Total sum across all 12 sectors (`k = 0..11`) extracted from a 12-sector table. -/
def allSectorSum (table : Fin 12 → SectorAnomalyRecord)
    (selector : SectorAnomalyRecord → ℚ) : ℚ :=
  ∑ sector : Fin 12, selector (table sector)

/-- Exact Green-Schwarz universality audit record for an anomalous `U(1)_A` completion with
    arbitrary lists of non-Abelian factor `(level, trace)` pairs, non-anomalous `U(1)`
    `(level, trace)` pairs, and complete single-, two-, and three-index cubic anomaly tensors. -/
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
  nonAnomalousOffDiagonalAnomalousCubic : Fin nonAnomalousU1Count → Fin nonAnomalousU1Count → ℚ
  nonAnomalousGeneralCubic :
    Fin nonAnomalousU1Count → Fin nonAnomalousU1Count → Fin nonAnomalousU1Count → ℚ

/-- Exact Dine-Seiberg-Witten / Green-Schwarz universality equalities and vanishing of all
    non-anomalous gravitational, mixed-gauge, off-diagonal `Tr(Q_A Q_i Q_j)` (`i ≠ j`),
    and general multi-index `Tr(Q_i Q_j Q_k)` cubic traces. -/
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
        audit.nonAnomalousGaugeTrace index factor = 0) ∧
  (∀ firstIndex secondIndex : Fin audit.nonAnomalousU1Count,
      firstIndex ≠ secondIndex →
      audit.nonAnomalousOffDiagonalAnomalousCubic firstIndex secondIndex = 0) ∧
  (∀ firstIndex secondIndex thirdIndex : Fin audit.nonAnomalousU1Count,
      audit.nonAnomalousGeneralCubic firstIndex secondIndex thirdIndex = 0)

/-- Exact 7-ratio Green-Schwarz anomaly audit record for the Order-6
    `E₆ × SO(10)' × SU(3)' × U(1)³` completion (`C_GS = 18`, `Tr(Q_A) = 432`), wired directly
    to `allSectorSum` over `orderSixAnomalousSectorTable`, `orderSixMixedGaugeSectorTable`,
    and `orderSixHiddenSectorTable` via the exact `(Q₃, Q₈, Q_hidden) ↦ (Q_A, Q_non₁, Q_hidden)`
    basis rotation. -/
def orderSixGreenSchwarzAudit : GreenSchwarzAnomalyAuditData :=
  let traceThree := allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThree
  let traceEight := allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeEight
  let traceThreeCubed := allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeCubed
  let traceThreeSquaredEight :=
    allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight
  let traceThreeEightSquared :=
    allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeEightSquared
  let traceEightCubed := allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed
  let traceHidden := ∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceHidden
  let traceHiddenCubed := ∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceHiddenCubed
  let traceThreeHiddenSquared :=
    ∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeThreeHiddenSquared
  let traceEightHiddenSquared :=
    ∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeEightHiddenSquared
  let traceThreeSquaredHidden :=
    ∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeThreeSquaredHidden
  let traceThreeEightHidden :=
    ∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeThreeEightHidden
  let traceEightSquaredHidden :=
    ∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeEightSquaredHidden
  let coefficientAnomalousThree := traceThree / 4
  let coefficientAnomalousEight := traceEight / 12
  let gaugeThree (factor : Fin 3) : ℚ :=
    ∑ sector : Fin 12, (orderSixMixedGaugeSectorTable sector).traceChargeThreeGauge factor
  let gaugeEight (factor : Fin 3) : ℚ :=
    ∑ sector : Fin 12, (orderSixMixedGaugeSectorTable sector).traceChargeEightGauge factor
  let gaugeHidden (factor : Fin 3) : ℚ :=
    ∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceHiddenGauge factor
  { greenSchwarzConstant := 18
    anomalousKacMoodyLevel := kacMoodyNormalization (anomalousCartanVector traceThree)
    traceAnomalousGravitational :=
      coefficientAnomalousThree * traceThree + coefficientAnomalousEight * traceEight
    traceAnomalousCubed :=
      expandObservableCubicTrace coefficientAnomalousThree coefficientAnomalousEight
        coefficientAnomalousThree coefficientAnomalousEight
        coefficientAnomalousThree coefficientAnomalousEight
        traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
    nonAbelianFactorCount := 3
    nonAbelianFactorLevel := ![1, 1, 1]
    nonAbelianFactorTrace := fun factor =>
      coefficientAnomalousThree * gaugeThree factor + coefficientAnomalousEight * gaugeEight factor
    nonAnomalousU1Count := 2
    nonAnomalousU1Level :=
      ![kacMoodyNormalization nonAnomalousObservableCartanVector,
        kacMoodyNormalization hiddenCartanVectorOrderSix]
    nonAnomalousU1MixedTrace :=
      ![expandObservableCubicTrace coefficientAnomalousThree coefficientAnomalousEight
          (1 / 4) (1 / 4) (1 / 4) (1 / 4)
          traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed,
        expandObservableLinearHiddenSquaredTrace coefficientAnomalousThree coefficientAnomalousEight
          traceThreeHiddenSquared traceEightHiddenSquared]
    nonAnomalousGravitationalTrace :=
      ![(1 / 4) * traceThree + (1 / 4) * traceEight, traceHidden]
    nonAnomalousGaugeTrace := fun generatorIndex factor =>
      match generatorIndex with
      | 0 => (1 / 4) * gaugeThree factor + (1 / 4) * gaugeEight factor
      | 1 => gaugeHidden factor
    nonAnomalousMixedCubicAnomalousSquared :=
      ![expandObservableCubicTrace coefficientAnomalousThree coefficientAnomalousEight
          coefficientAnomalousThree coefficientAnomalousEight (1 / 4) (1 / 4)
          traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed,
        expandObservableQuadraticHiddenTrace coefficientAnomalousThree coefficientAnomalousEight
          coefficientAnomalousThree coefficientAnomalousEight
          traceThreeSquaredHidden traceThreeEightHidden traceEightSquaredHidden]
    nonAnomalousPureCubic :=
      ![expandObservableCubicTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
          traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed,
        traceHiddenCubed]
    nonAnomalousOffDiagonalAnomalousCubic := fun firstIndex secondIndex =>
      match firstIndex, secondIndex with
      | 0, 0 =>
        expandObservableCubicTrace coefficientAnomalousThree coefficientAnomalousEight
          (1 / 4) (1 / 4) (1 / 4) (1 / 4)
          traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
      | 0, 1 =>
        expandObservableQuadraticHiddenTrace coefficientAnomalousThree coefficientAnomalousEight
          (1 / 4) (1 / 4)
          traceThreeSquaredHidden traceThreeEightHidden traceEightSquaredHidden
      | 1, 0 =>
        expandObservableQuadraticHiddenTrace coefficientAnomalousThree coefficientAnomalousEight
          (1 / 4) (1 / 4)
          traceThreeSquaredHidden traceThreeEightHidden traceEightSquaredHidden
      | 1, 1 =>
        expandObservableLinearHiddenSquaredTrace coefficientAnomalousThree coefficientAnomalousEight
          traceThreeHiddenSquared traceEightHiddenSquared
    nonAnomalousGeneralCubic := fun firstIndex secondIndex thirdIndex =>
      match firstIndex, secondIndex, thirdIndex with
      | 0, 0, 0 =>
        expandObservableCubicTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
          traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
      | 0, 0, 1 | 0, 1, 0 | 1, 0, 0 =>
        expandObservableQuadraticHiddenTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4)
          traceThreeSquaredHidden traceThreeEightHidden traceEightSquaredHidden
      | 0, 1, 1 | 1, 0, 1 | 1, 1, 0 =>
        expandObservableLinearHiddenSquaredTrace (1 / 4) (1 / 4)
          traceThreeHiddenSquared traceEightHiddenSquared
      | 1, 1, 1 => traceHiddenCubed }

/-- Exact 5-ratio Green-Schwarz anomaly audit record for the Order-2
    `E₆ × SO(16)' × U(1)²` completion (`C_GS = 72`, `Tr(Q_A) = 1728`), wired directly
    to `allSectorSum` over `orderTwoAnomalousSectorTable` and `orderTwoMixedGaugeSectorTable`. -/
def orderTwoGreenSchwarzAudit : GreenSchwarzAnomalyAuditData :=
  let traceThree := allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThree
  let traceEight := allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeEight
  let traceThreeCubed := allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeCubed
  let traceThreeSquaredEight :=
    allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight
  let traceThreeEightSquared :=
    allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeEightSquared
  let traceEightCubed := allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed
  let coefficientAnomalousThree := traceThree / 4
  let coefficientAnomalousEight := traceEight / 12
  let gaugeThree (factor : Fin 2) : ℚ :=
    ∑ sector : Fin 12, (orderTwoMixedGaugeSectorTable sector).traceChargeThreeGauge factor
  let gaugeEight (factor : Fin 2) : ℚ :=
    ∑ sector : Fin 12, (orderTwoMixedGaugeSectorTable sector).traceChargeEightGauge factor
  { greenSchwarzConstant := 72
    anomalousKacMoodyLevel := kacMoodyNormalization (anomalousCartanVector traceThree)
    traceAnomalousGravitational :=
      coefficientAnomalousThree * traceThree + coefficientAnomalousEight * traceEight
    traceAnomalousCubed :=
      expandObservableCubicTrace coefficientAnomalousThree coefficientAnomalousEight
        coefficientAnomalousThree coefficientAnomalousEight
        coefficientAnomalousThree coefficientAnomalousEight
        traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
    nonAbelianFactorCount := 2
    nonAbelianFactorLevel := ![1, 1]
    nonAbelianFactorTrace := fun factor =>
      coefficientAnomalousThree * gaugeThree factor + coefficientAnomalousEight * gaugeEight factor
    nonAnomalousU1Count := 1
    nonAnomalousU1Level := ![kacMoodyNormalization nonAnomalousObservableCartanVector]
    nonAnomalousU1MixedTrace :=
      ![expandObservableCubicTrace coefficientAnomalousThree coefficientAnomalousEight
          (1 / 4) (1 / 4) (1 / 4) (1 / 4)
          traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed]
    nonAnomalousGravitationalTrace := ![(1 / 4) * traceThree + (1 / 4) * traceEight]
    nonAnomalousGaugeTrace := fun _ factor =>
      (1 / 4) * gaugeThree factor + (1 / 4) * gaugeEight factor
    nonAnomalousMixedCubicAnomalousSquared :=
      ![expandObservableCubicTrace coefficientAnomalousThree coefficientAnomalousEight
          coefficientAnomalousThree coefficientAnomalousEight (1 / 4) (1 / 4)
          traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed]
    nonAnomalousPureCubic :=
      ![expandObservableCubicTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
          traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed]
    nonAnomalousOffDiagonalAnomalousCubic := fun _ _ =>
      expandObservableCubicTrace coefficientAnomalousThree coefficientAnomalousEight
        (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
    nonAnomalousGeneralCubic := fun _ _ _ =>
      expandObservableCubicTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed }

/-- Exact 6-ratio Green-Schwarz anomaly audit record for the Order-3
    `E₆ × E₆' × SU(3)' × U(1)²` completion (`C_GS = 162`, `Tr(Q_A) = 3888`), wired directly
    to `allSectorSum` over `orderThreeAnomalousSectorTable` and `orderThreeMixedGaugeSectorTable`. -/
def orderThreeGreenSchwarzAudit : GreenSchwarzAnomalyAuditData :=
  let traceThree := allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThree
  let traceEight := allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeEight
  let traceThreeCubed := allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeCubed
  let traceThreeSquaredEight :=
    allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight
  let traceThreeEightSquared :=
    allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeEightSquared
  let traceEightCubed := allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed
  let coefficientAnomalousThree := traceThree / 4
  let coefficientAnomalousEight := traceEight / 12
  let gaugeThree (factor : Fin 3) : ℚ :=
    ∑ sector : Fin 12, (orderThreeMixedGaugeSectorTable sector).traceChargeThreeGauge factor
  let gaugeEight (factor : Fin 3) : ℚ :=
    ∑ sector : Fin 12, (orderThreeMixedGaugeSectorTable sector).traceChargeEightGauge factor
  { greenSchwarzConstant := 162
    anomalousKacMoodyLevel := kacMoodyNormalization (anomalousCartanVector traceThree)
    traceAnomalousGravitational :=
      coefficientAnomalousThree * traceThree + coefficientAnomalousEight * traceEight
    traceAnomalousCubed :=
      expandObservableCubicTrace coefficientAnomalousThree coefficientAnomalousEight
        coefficientAnomalousThree coefficientAnomalousEight
        coefficientAnomalousThree coefficientAnomalousEight
        traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
    nonAbelianFactorCount := 3
    nonAbelianFactorLevel := ![1, 1, 1]
    nonAbelianFactorTrace := fun factor =>
      coefficientAnomalousThree * gaugeThree factor + coefficientAnomalousEight * gaugeEight factor
    nonAnomalousU1Count := 1
    nonAnomalousU1Level := ![kacMoodyNormalization nonAnomalousObservableCartanVector]
    nonAnomalousU1MixedTrace :=
      ![expandObservableCubicTrace coefficientAnomalousThree coefficientAnomalousEight
          (1 / 4) (1 / 4) (1 / 4) (1 / 4)
          traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed]
    nonAnomalousGravitationalTrace := ![(1 / 4) * traceThree + (1 / 4) * traceEight]
    nonAnomalousGaugeTrace := fun _ factor =>
      (1 / 4) * gaugeThree factor + (1 / 4) * gaugeEight factor
    nonAnomalousMixedCubicAnomalousSquared :=
      ![expandObservableCubicTrace coefficientAnomalousThree coefficientAnomalousEight
          coefficientAnomalousThree coefficientAnomalousEight (1 / 4) (1 / 4)
          traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed]
    nonAnomalousPureCubic :=
      ![expandObservableCubicTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
          traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed]
    nonAnomalousOffDiagonalAnomalousCubic := fun _ _ =>
      expandObservableCubicTrace coefficientAnomalousThree coefficientAnomalousEight
        (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
    nonAnomalousGeneralCubic := fun _ _ _ =>
      expandObservableCubicTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed }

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

private theorem odd_integer_square_ge_one (value : ℤ) :
    1 ≤ (2 * value + 1) * (2 * value + 1) := by
  by_cases hNonneg : 0 ≤ value <;> nlinarith

private theorem odd_integer_square_le_one_bounds (value : ℤ)
    (hSquare : (2 * value + 1) * (2 * value + 1) ≤ 1) :
    -1 ≤ value ∧ value ≤ 0 := by
  constructor
  · by_contra hLt
    have hLe : value ≤ -2 := by omega
    nlinarith
  · by_contra hGt
    have hGe : 1 ≤ value := by omega
    nlinarith

private theorem e8_root_coordinate_characterization {root : Fin 8 → ℚ} (hRoot : IsE8Root root) :
    (∃ coordinates : Fin 8 → ℤ,
        (∀ index : Fin 8, root index = (coordinates index : ℚ)) ∧
        ∑ index : Fin 8, coordinates index * coordinates index = 2) ∨
    (∃ coordinates : Fin 8 → ℤ,
        (∀ index : Fin 8, root index = (coordinates index : ℚ) + 1 / 2) ∧
        ∀ index : Fin 8, -1 ≤ coordinates index ∧ coordinates index ≤ 0) := by
  rcases hRoot with ⟨hMember, hNorm⟩
  rcases hMember with ⟨coordinates, hCoord, _⟩ | ⟨coordinates, hCoord, _⟩
  · left
    refine ⟨coordinates, hCoord, ?_⟩
    have hSumRat :
        ((∑ index : Fin 8, coordinates index * coordinates index : ℤ) : ℚ) = ((2 : ℤ) : ℚ) := by
      have hRewrite :
          rationalNormSquared root =
            ((∑ index : Fin 8, coordinates index * coordinates index : ℤ) : ℚ) := by
        unfold rationalNormSquared rationalInnerProduct
        push_cast
        apply Finset.sum_congr rfl
        intro index _
        rw [hCoord index]
      rw [← hRewrite, hNorm]
      norm_num
    exact Int.cast_injective hSumRat
  · right
    refine ⟨coordinates, hCoord, ?_⟩
    have hOddSumRat :
        ((∑ index : Fin 8, (2 * coordinates index + 1) * (2 * coordinates index + 1) : ℤ) : ℚ) =
          ((8 : ℤ) : ℚ) := by
      have hRewrite :
          4 * rationalNormSquared root =
            ((∑ index : Fin 8, (2 * coordinates index + 1) * (2 * coordinates index + 1) : ℤ) : ℚ) := by
        unfold rationalNormSquared rationalInnerProduct
        rw [Finset.mul_sum]
        push_cast
        apply Finset.sum_congr rfl
        intro index _
        rw [hCoord index]
        ring
      rw [← hRewrite, hNorm]
      norm_num
    have hOddSum :
        ∑ index : Fin 8, (2 * coordinates index + 1) * (2 * coordinates index + 1) = 8 :=
      Int.cast_injective hOddSumRat
    simp [Fin.sum_univ_eight] at hOddSum
    have h0 := odd_integer_square_ge_one (coordinates 0)
    have h1 := odd_integer_square_ge_one (coordinates 1)
    have h2 := odd_integer_square_ge_one (coordinates 2)
    have h3 := odd_integer_square_ge_one (coordinates 3)
    have h4 := odd_integer_square_ge_one (coordinates 4)
    have h5 := odd_integer_square_ge_one (coordinates 5)
    have h6 := odd_integer_square_ge_one (coordinates 6)
    have h7 := odd_integer_square_ge_one (coordinates 7)
    intro index
    apply odd_integer_square_le_one_bounds
    match index with
    | 0 => linarith
    | 1 => linarith
    | 2 => linarith
    | 3 => linarith
    | 4 => linarith
    | 5 => linarith
    | 6 => linarith
    | 7 => linarith

private theorem e8_root_surviving_observable_orthogonal_to_cartans (root : Fin 8 → ℚ)
    (hRoot : IsE8Root root)
    (hSurvives : SurvivesOrbifoldShift canonicalObservableShift root) :
    rationalInnerProduct (embedObservableVector root) observableCartanVectorThree = 0 ∧
    rationalInnerProduct (embedObservableVector root) observableCartanVectorEight = 0 := by
  have hDotThree :
      rationalInnerProduct (embedObservableVector root) observableCartanVectorThree =
        root 5 - root 6 := by
    simp only [rationalInnerProduct, fin16_sum_expand, embedObservableVector,
      observableCartanVectorThree, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    norm_num
    ring
  have hDotEight :
      rationalInnerProduct (embedObservableVector root) observableCartanVectorEight =
        root 5 + root 6 - 2 * root 7 := by
    simp only [rationalInnerProduct, fin16_sum_expand, embedObservableVector,
      observableCartanVectorEight, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    norm_num
    ring
  rcases hSurvives with ⟨integerPairing, hPairing⟩
  have hShiftDot :
      rationalInnerProduct root canonicalObservableShift =
        root 5 * (1 / 12) + root 6 * (4 / 12) + root 7 * (19 / 12) := by
    simp only [rationalInnerProduct, Fin.sum_univ_eight, canonicalObservableShift,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring
  rcases e8_root_coordinate_characterization hRoot with ⟨coordinates, hCoord, hSumSq⟩ |
    ⟨coordinates, hCoord, hBounds⟩
  · simp [Fin.sum_univ_eight] at hSumSq
    have hTailSq :
        coordinates 5 * coordinates 5 + coordinates 6 * coordinates 6 +
          coordinates 7 * coordinates 7 ≤ 2 := by
      nlinarith [mul_self_nonneg (coordinates 0), mul_self_nonneg (coordinates 1),
        mul_self_nonneg (coordinates 2), mul_self_nonneg (coordinates 3),
        mul_self_nonneg (coordinates 4)]
    have hc5 : -1 ≤ coordinates 5 ∧ coordinates 5 ≤ 1 := by
      constructor <;> nlinarith [mul_self_nonneg (coordinates 6), mul_self_nonneg (coordinates 7)]
    have hc6 : -1 ≤ coordinates 6 ∧ coordinates 6 ≤ 1 := by
      constructor <;> nlinarith [mul_self_nonneg (coordinates 5), mul_self_nonneg (coordinates 7)]
    have hc7 : -1 ≤ coordinates 7 ∧ coordinates 7 ≤ 1 := by
      constructor <;> nlinarith [mul_self_nonneg (coordinates 5), mul_self_nonneg (coordinates 6)]
    have hOneZero : coordinates 5 = 0 ∨ coordinates 6 = 0 ∨ coordinates 7 = 0 := by
      by_contra hNone
      push Not at hNone
      have hSq5 : 1 ≤ coordinates 5 * coordinates 5 := by
        rcases lt_or_gt_of_ne hNone.1 with h | h <;> nlinarith
      have hSq6 : 1 ≤ coordinates 6 * coordinates 6 := by
        rcases lt_or_gt_of_ne hNone.2.1 with h | h <;> nlinarith
      have hSq7 : 1 ≤ coordinates 7 * coordinates 7 := by
        rcases lt_or_gt_of_ne hNone.2.2 with h | h <;> nlinarith
      linarith
    have hIntEqRat :
        ((coordinates 5 + 4 * coordinates 6 + 19 * coordinates 7 : ℤ) : ℚ) =
          ((12 * integerPairing : ℤ) : ℚ) := by
      have hExpand := hPairing
      rw [hShiftDot, hCoord 5, hCoord 6, hCoord 7] at hExpand
      push_cast
      linarith
    have hIntEq : coordinates 5 + 4 * coordinates 6 + 19 * coordinates 7 = 12 * integerPairing :=
      Int.cast_injective hIntEqRat
    have hAllZero : coordinates 5 = 0 ∧ coordinates 6 = 0 ∧ coordinates 7 = 0 := by
      rcases hOneZero with h5 | h6 | h7 <;> omega
    rw [hDotThree, hDotEight, hCoord 5, hCoord 6, hCoord 7, hAllZero.1, hAllZero.2.1, hAllZero.2.2]
    norm_num
  · have h5 := hBounds 5
    have h6 := hBounds 6
    have h7 := hBounds 7
    have hIntEqRat :
        ((coordinates 5 + 4 * coordinates 6 + 19 * coordinates 7 + 12 : ℤ) : ℚ) =
          ((12 * integerPairing : ℤ) : ℚ) := by
      have hExpand := hPairing
      rw [hShiftDot, hCoord 5, hCoord 6, hCoord 7] at hExpand
      push_cast
      linarith
    have hIntEq :
        coordinates 5 + 4 * coordinates 6 + 19 * coordinates 7 + 12 = 12 * integerPairing :=
      Int.cast_injective hIntEqRat
    have hEqual : coordinates 5 = coordinates 6 ∧ coordinates 6 = coordinates 7 := by
      have hCases7 : coordinates 7 = -1 ∨ coordinates 7 = 0 := by omega
      rcases hCases7 with h7Neg | h7Zero <;> constructor <;> omega
    rw [hDotThree, hDotEight, hCoord 5, hCoord 6, hCoord 7, hEqual.1, hEqual.2]
    constructor <;> ring

private theorem e8_root_surviving_hidden_order_six_orthogonal_to_cartan (root : Fin 8 → ℚ)
    (hRoot : IsE8Root root)
    (hSurvives : SurvivesOrbifoldShift hiddenShiftOrderSix root) :
    rationalInnerProduct (embedHiddenVector root) hiddenCartanVectorOrderSix = 0 := by
  have hDotHidden :
      rationalInnerProduct (embedHiddenVector root) hiddenCartanVectorOrderSix =
        (root 3 + root 4 + root 5 - 3 * root 6) / 12 := by
    simp only [rationalInnerProduct, fin16_sum_expand, embedHiddenVector,
      hiddenCartanVectorOrderSix, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    norm_num
    ring
  rcases hSurvives with ⟨integerPairing, hPairing⟩
  have hShiftDot :
      rationalInnerProduct root hiddenShiftOrderSix =
        root 3 * (1 / 6) + root 4 * (1 / 6) + root 5 * (1 / 6) +
          root 6 * (1 / 2) + root 7 * 1 := by
    simp only [rationalInnerProduct, Fin.sum_univ_eight, hiddenShiftOrderSix,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring
  rcases e8_root_coordinate_characterization hRoot with ⟨coordinates, hCoord, hSumSq⟩ |
    ⟨coordinates, hCoord, hBounds⟩
  · simp [Fin.sum_univ_eight] at hSumSq
    have hSubSq :
        coordinates 3 * coordinates 3 + coordinates 4 * coordinates 4 +
          coordinates 5 * coordinates 5 + coordinates 6 * coordinates 6 ≤ 2 := by
      nlinarith [mul_self_nonneg (coordinates 0), mul_self_nonneg (coordinates 1),
        mul_self_nonneg (coordinates 2), mul_self_nonneg (coordinates 7)]
    have hIntEqRat :
        ((coordinates 3 + coordinates 4 + coordinates 5 + 3 * coordinates 6 + 6 * coordinates 7 : ℤ) : ℚ) =
          ((6 * integerPairing : ℤ) : ℚ) := by
      have hExpand := hPairing
      rw [hShiftDot, hCoord 3, hCoord 4, hCoord 5, hCoord 6, hCoord 7] at hExpand
      push_cast
      linarith
    have hIntEq :
        coordinates 3 + coordinates 4 + coordinates 5 + 3 * coordinates 6 + 6 * coordinates 7 =
          6 * integerPairing :=
      Int.cast_injective hIntEqRat
    have hc6 : -1 ≤ coordinates 6 ∧ coordinates 6 ≤ 1 := by
      constructor <;>
        nlinarith [mul_self_nonneg (coordinates 3), mul_self_nonneg (coordinates 4),
          mul_self_nonneg (coordinates 5)]
    have hCauchy :
        (coordinates 3 + coordinates 4 + coordinates 5) *
          (coordinates 3 + coordinates 4 + coordinates 5) ≤
        3 * (coordinates 3 * coordinates 3 + coordinates 4 * coordinates 4 +
          coordinates 5 * coordinates 5) := by
      nlinarith [sq_nonneg (coordinates 3 - coordinates 4),
        sq_nonneg (coordinates 4 - coordinates 5),
        sq_nonneg (coordinates 5 - coordinates 3)]
    have hLinearZero : coordinates 3 + coordinates 4 + coordinates 5 - 3 * coordinates 6 = 0 := by
      have hCases : coordinates 6 = -1 ∨ coordinates 6 = 0 ∨ coordinates 6 = 1 := by omega
      rcases hCases with hNeg | hZero | hPos
      · have hSumBound :
            -1 ≤ coordinates 3 + coordinates 4 + coordinates 5 ∧
              coordinates 3 + coordinates 4 + coordinates 5 ≤ 1 := by
          constructor
          · by_contra hLt
            have hLe : coordinates 3 + coordinates 4 + coordinates 5 ≤ -2 := by omega
            nlinarith
          · by_contra hGt
            have hGe : 2 ≤ coordinates 3 + coordinates 4 + coordinates 5 := by omega
            nlinarith
        omega
      · have hSumBound :
            -2 ≤ coordinates 3 + coordinates 4 + coordinates 5 ∧
              coordinates 3 + coordinates 4 + coordinates 5 ≤ 2 := by
          constructor
          · by_contra hLt
            have hLe : coordinates 3 + coordinates 4 + coordinates 5 ≤ -3 := by omega
            nlinarith
          · by_contra hGt
            have hGe : 3 ≤ coordinates 3 + coordinates 4 + coordinates 5 := by omega
            nlinarith
        omega
      · have hSumBound :
            -1 ≤ coordinates 3 + coordinates 4 + coordinates 5 ∧
              coordinates 3 + coordinates 4 + coordinates 5 ≤ 1 := by
          constructor
          · by_contra hLt
            have hLe : coordinates 3 + coordinates 4 + coordinates 5 ≤ -2 := by omega
            nlinarith
          · by_contra hGt
            have hGe : 2 ≤ coordinates 3 + coordinates 4 + coordinates 5 := by omega
            nlinarith
        omega
    rw [hDotHidden, hCoord 3, hCoord 4, hCoord 5, hCoord 6]
    have hCastZero :
        ((coordinates 3 + coordinates 4 + coordinates 5 - 3 * coordinates 6 : ℤ) : ℚ) = 0 := by
      rw [hLinearZero]; simp
    push_cast at hCastZero
    linarith
  · have h3 := hBounds 3
    have h4 := hBounds 4
    have h5 := hBounds 5
    have h6 := hBounds 6
    have h7 := hBounds 7
    have hIntEqRat :
        ((coordinates 3 + coordinates 4 + coordinates 5 + 3 * coordinates 6 + 6 * coordinates 7 + 6 : ℤ) : ℚ) =
          ((6 * integerPairing : ℤ) : ℚ) := by
      have hExpand := hPairing
      rw [hShiftDot, hCoord 3, hCoord 4, hCoord 5, hCoord 6, hCoord 7] at hExpand
      push_cast
      linarith
    have hIntEq :
        coordinates 3 + coordinates 4 + coordinates 5 + 3 * coordinates 6 + 6 * coordinates 7 + 6 =
          6 * integerPairing :=
      Int.cast_injective hIntEqRat
    have hLinearZero : coordinates 3 + coordinates 4 + coordinates 5 - 3 * coordinates 6 = 0 := by
      omega
    rw [hDotHidden, hCoord 3, hCoord 4, hCoord 5, hCoord 6]
    have hCastZero :
        ((coordinates 3 + coordinates 4 + coordinates 5 - 3 * coordinates 6 : ℤ) : ℚ) = 0 := by
      rw [hLinearZero]; simp
    push_cast at hCastZero
    linarith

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

private theorem symbolic_green_schwarz_rotation_universality
    (traceThree traceEight traceThreeCubed traceThreeSquaredEight
      traceThreeEightSquared traceEightCubed traceGaugeThree traceGaugeEight : ℚ)
    (hNonzero : traceThree ≠ 0)
    (hTraceEight : traceEight = -traceThree)
    (hTraceThreeCubed : traceThreeCubed = traceThree / 2)
    (hTraceThreeSquaredEight : traceThreeSquaredEight = -traceThree / 6)
    (hTraceThreeEightSquared : traceThreeEightSquared = traceThree / 2)
    (hTraceEightCubed : traceEightCubed = -3 * traceThree / 2)
    (hTraceGaugeThree : traceGaugeThree = traceThree / 24)
    (hTraceGaugeEight : traceGaugeEight = -traceThree / 24) :
    let levelAnomalous := kacMoodyNormalization (anomalousCartanVector traceThree)
    let levelNonAnomalous := kacMoodyNormalization nonAnomalousObservableCartanVector
    let greenSchwarzConstant := traceThree ^ 2 / 72
    let traceAnomalousGravitational :=
      (traceThree / 4) * traceThree + (traceEight / 12) * traceEight
    let traceAnomalousCubed :=
      expandObservableCubicTrace (traceThree / 4) (traceEight / 12)
        (traceThree / 4) (traceEight / 12) (traceThree / 4) (traceEight / 12)
        traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
    let traceAnomalousGauge :=
      (traceThree / 4) * traceGaugeThree + (traceEight / 12) * traceGaugeEight
    let traceAnomalousNonAnomalousSquared :=
      expandObservableCubicTrace (traceThree / 4) (traceEight / 12)
        (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
    let traceNonAnomalousGravitational := (1 / 4) * traceThree + (1 / 4) * traceEight
    let traceNonAnomalousGauge := (1 / 4) * traceGaugeThree + (1 / 4) * traceGaugeEight
    let traceAnomalousSquaredNonAnomalous :=
      expandObservableCubicTrace (traceThree / 4) (traceEight / 12)
        (traceThree / 4) (traceEight / 12) (1 / 4) (1 / 4)
        traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
    let traceNonAnomalousCubed :=
      expandObservableCubicTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
        traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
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
  rw [hLevels.2.2.2.2.1, hLevels.2.2.2.1, hTraceEight, hTraceThreeCubed,
    hTraceThreeSquaredEight, hTraceThreeEightSquared, hTraceEightCubed,
    hTraceGaugeThree, hTraceGaugeEight]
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
      allSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeThreeCubed = 0 ∧
      allSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeThreeEightSquared = 0 ∧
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
      allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeThreeCubed = 0 ∧
      allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeThreeEightSquared = 0 ∧
      allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeThree = 0 ∧
      allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeEight = 0 ∧
      (∑ sector : Fin 12, (standardEmbeddingF4TimesA2SectorTable sector).countFundamental27) = 29 ∧
      (∑ sector : Fin 12, (standardEmbeddingF4TimesA2SectorTable sector).countAntifundamental27Bar) = 5) := by
  have hUntwisted := untwisted_multiplet_traces_exact
  constructor
  · refine ⟨hUntwisted.2.2.1, ?_, ?_, hUntwisted.2.2.2.1, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · simp only [twistedSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable,
        untwistedObservableSectorRecord, hUntwisted.2.2.1]; norm_num
    · simp only [twistedSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable,
        untwistedObservableSectorRecord, hUntwisted.2.2.2.1]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable,
        untwistedObservableSectorRecord, hUntwisted.2.2.2.2.1]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable,
        untwistedObservableSectorRecord, hUntwisted.2.2.2.2.2]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable,
        untwistedObservableSectorRecord, hUntwisted.1]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingE6SectorTable,
        untwistedObservableSectorRecord, hUntwisted.2.1]; norm_num
    · simp only [fin12_natural_sum_expand, standardEmbeddingE6SectorTable,
        untwistedObservableSectorRecord]
    · simp only [fin12_natural_sum_expand, standardEmbeddingE6SectorTable,
        untwistedObservableSectorRecord]
  · refine ⟨hUntwisted.2.2.1, ?_, ?_, hUntwisted.2.2.2.1, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · simp only [twistedSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable,
        untwistedObservableSectorRecord, hUntwisted.2.2.1]; norm_num
    · simp only [twistedSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable,
        untwistedObservableSectorRecord, hUntwisted.2.2.2.1]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable,
        untwistedObservableSectorRecord, hUntwisted.2.2.2.2.1]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable,
        untwistedObservableSectorRecord, hUntwisted.2.2.2.2.2]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable,
        untwistedObservableSectorRecord, hUntwisted.1]; norm_num
    · simp only [allSectorSum, fin12_sum_expand, standardEmbeddingF4TimesA2SectorTable,
        untwistedObservableSectorRecord, hUntwisted.2.1]; norm_num
    · simp only [fin12_natural_sum_expand, standardEmbeddingF4TimesA2SectorTable,
        untwistedObservableSectorRecord]
    · simp only [fin12_natural_sum_expand, standardEmbeddingF4TimesA2SectorTable,
        untwistedObservableSectorRecord]

private theorem anomalous_completions_sector_sums_match_basis_traces :
    (allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThree = 36 ∧
      allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeEight = -36 ∧
      allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeCubed = 18 ∧
      allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = -6 ∧
      allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeEightSquared = 18 ∧
      allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed = -54) ∧
    (allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThree = -72 ∧
      allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeEight = 72 ∧
      allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeCubed = -36 ∧
      allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = 12 ∧
      allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeEightSquared = -36 ∧
      allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed = 108) ∧
    (allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThree = 108 ∧
      allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeEight = -108 ∧
      allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeCubed = 54 ∧
      allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = -18 ∧
      allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeEightSquared = 54 ∧
      allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed = -162) := by
  have hUntwisted := untwisted_multiplet_traces_exact
  refine ⟨⟨?_, ?_, ?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_, ?_, ?_⟩⟩ <;>
    simp only [allSectorSum, fin12_sum_expand, orderSixAnomalousSectorTable,
      orderTwoAnomalousSectorTable, orderThreeAnomalousSectorTable,
      untwistedObservableSectorRecord, hUntwisted.1, hUntwisted.2.1, hUntwisted.2.2.1,
      hUntwisted.2.2.2.1, hUntwisted.2.2.2.2.1, hUntwisted.2.2.2.2.2] <;>
    norm_num

private theorem order_six_hidden_and_gauge_sector_sums :
    (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceHidden) = 0 ∧
    (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceHiddenCubed) = 0 ∧
    (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeThreeHiddenSquared) = 1 / 4 ∧
    (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeEightHiddenSquared) = -1 / 4 ∧
    (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeThreeSquaredHidden) = 0 ∧
    (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeThreeEightHidden) = 0 ∧
    (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeEightSquaredHidden) = 0 ∧
    (∀ factor : Fin 3,
      (∑ sector : Fin 12, (orderSixMixedGaugeSectorTable sector).traceChargeThreeGauge factor) = 3 / 2 ∧
      (∑ sector : Fin 12, (orderSixMixedGaugeSectorTable sector).traceChargeEightGauge factor) = -3 / 2 ∧
      (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceHiddenGauge factor) = 0) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · simp only [fin12_sum_expand, orderSixHiddenSectorTable]; norm_num
  · simp only [fin12_sum_expand, orderSixHiddenSectorTable]; norm_num
  · simp only [fin12_sum_expand, orderSixHiddenSectorTable]; norm_num
  · simp only [fin12_sum_expand, orderSixHiddenSectorTable]; norm_num
  · simp only [fin12_sum_expand, orderSixHiddenSectorTable]; norm_num
  · simp only [fin12_sum_expand, orderSixHiddenSectorTable]; norm_num
  · simp only [fin12_sum_expand, orderSixHiddenSectorTable]; norm_num
  · intro factor
    fin_cases factor <;>
      refine ⟨?_, ?_, ?_⟩ <;>
      simp only [fin12_sum_expand, orderSixMixedGaugeSectorTable, orderSixHiddenSectorTable] <;>
      norm_num

private theorem order_two_and_three_gauge_sector_sums :
    (∀ factor : Fin 2,
      (∑ sector : Fin 12, (orderTwoMixedGaugeSectorTable sector).traceChargeThreeGauge factor) = -3 ∧
      (∑ sector : Fin 12, (orderTwoMixedGaugeSectorTable sector).traceChargeEightGauge factor) = 3) ∧
    (∀ factor : Fin 3,
      (∑ sector : Fin 12, (orderThreeMixedGaugeSectorTable sector).traceChargeThreeGauge factor) = 9 / 2 ∧
      (∑ sector : Fin 12, (orderThreeMixedGaugeSectorTable sector).traceChargeEightGauge factor) = -9 / 2) := by
  constructor
  · intro factor
    fin_cases factor <;>
      refine ⟨?_, ?_⟩ <;>
      simp only [fin12_sum_expand, orderTwoMixedGaugeSectorTable] <;>
      norm_num
  · intro factor
    fin_cases factor <;>
      refine ⟨?_, ?_⟩ <;>
      simp only [fin12_sum_expand, orderThreeMixedGaugeSectorTable] <;>
      norm_num

private theorem order_six_completion_green_schwarz_exact :
    orderSixGreenSchwarzAudit.greenSchwarzConstant = 18 ∧
    orderSixGreenSchwarzAudit.anomalousKacMoodyLevel = 432 ∧
    orderSixGreenSchwarzAudit.traceAnomalousGravitational = 432 ∧
    orderSixGreenSchwarzAudit.traceAnomalousCubed = 23328 ∧
    orderSixGreenSchwarzAudit.nonAbelianFactorCount = 3 ∧
    orderSixGreenSchwarzAudit.nonAnomalousU1Count = 2 ∧
    SatisfiesGreenSchwarzUniversality orderSixGreenSchwarzAudit := by
  have hObs := anomalous_completions_sector_sums_match_basis_traces.1
  have hHid := order_six_hidden_and_gauge_sector_sums
  have hLevels := cartan_basis_orthogonality_and_levels 36
  have hLevelA : kacMoodyNormalization (anomalousCartanVector 36) = 432 := by
    rw [hLevels.2.2.2.2.1]; norm_num
  have hLevelNon1 : kacMoodyNormalization nonAnomalousObservableCartanVector = 1 :=
    hLevels.2.2.2.1
  have hLevelNon2 : kacMoodyNormalization hiddenCartanVectorOrderSix = 1 / 6 :=
    hLevels.2.2.1
  have hAuditLevel : orderSixGreenSchwarzAudit.anomalousKacMoodyLevel = 432 := by
    simp only [orderSixGreenSchwarzAudit, hObs.1, hLevelA]
  have hAuditGrav : orderSixGreenSchwarzAudit.traceAnomalousGravitational = 432 := by
    simp only [orderSixGreenSchwarzAudit, hObs.1, hObs.2.1]; norm_num
  have hAuditCubed : orderSixGreenSchwarzAudit.traceAnomalousCubed = 23328 := by
    simp only [orderSixGreenSchwarzAudit, expandObservableCubicTrace, hObs.1, hObs.2.1,
      hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
    norm_num
  refine ⟨rfl, hAuditLevel, hAuditGrav, hAuditCubed, rfl, rfl, ?_⟩
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · rw [hAuditLevel]; norm_num
  · rw [hAuditGrav]; simp only [orderSixGreenSchwarzAudit]; norm_num
  · rw [hAuditCubed, hAuditLevel]; simp only [orderSixGreenSchwarzAudit]; norm_num
  · intro factor
    have hFactor := hHid.2.2.2.2.2.2.2 factor
    have hLevelOne : orderSixGreenSchwarzAudit.nonAbelianFactorLevel factor = 1 := by
      fin_cases factor <;> simp [orderSixGreenSchwarzAudit]
    refine ⟨by rw [hLevelOne]; norm_num, ?_⟩
    rw [hLevelOne]
    simp only [orderSixGreenSchwarzAudit, hObs.1, hObs.2.1, hFactor.1, hFactor.2.1]
    norm_num
  · intro index
    fin_cases index
    · refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
      · simp only [orderSixGreenSchwarzAudit, hLevelNon1]; norm_num
      · simp only [orderSixGreenSchwarzAudit, expandObservableCubicTrace,
          hLevelNon1, hObs.1, hObs.2.1, hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
        norm_num
      · simp only [orderSixGreenSchwarzAudit, hObs.1, hObs.2.1]; norm_num
      · simp only [orderSixGreenSchwarzAudit, expandObservableCubicTrace,
          hObs.1, hObs.2.1, hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
        norm_num
      · simp only [orderSixGreenSchwarzAudit, expandObservableCubicTrace,
          hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
        norm_num
      · intro factor
        have hFactor := hHid.2.2.2.2.2.2.2 factor
        simp only [orderSixGreenSchwarzAudit, hFactor.1, hFactor.2.1]
        norm_num
    · refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
      · simp only [orderSixGreenSchwarzAudit, hLevelNon2]; norm_num
      · simp only [orderSixGreenSchwarzAudit, expandObservableLinearHiddenSquaredTrace,
          hLevelNon2, hObs.1, hObs.2.1, hHid.2.2.1, hHid.2.2.2.1]
        norm_num
      · simp only [orderSixGreenSchwarzAudit, hHid.1]; norm_num
      · simp only [orderSixGreenSchwarzAudit, expandObservableQuadraticHiddenTrace,
          hObs.1, hObs.2.1, hHid.2.2.2.2.1, hHid.2.2.2.2.2.1, hHid.2.2.2.2.2.2.1]
        norm_num
      · simp only [orderSixGreenSchwarzAudit, hHid.2.1]; norm_num
      · intro factor
        have hFactor := hHid.2.2.2.2.2.2.2 factor
        simp only [orderSixGreenSchwarzAudit, hFactor.2.2]
  · intro firstIndex secondIndex hNe
    fin_cases firstIndex <;> fin_cases secondIndex
    · exact absurd rfl hNe
    · simp only [orderSixGreenSchwarzAudit, expandObservableQuadraticHiddenTrace,
        hObs.1, hObs.2.1, hHid.2.2.2.2.1, hHid.2.2.2.2.2.1, hHid.2.2.2.2.2.2.1]
      norm_num
    · simp only [orderSixGreenSchwarzAudit, expandObservableQuadraticHiddenTrace,
        hObs.1, hObs.2.1, hHid.2.2.2.2.1, hHid.2.2.2.2.2.1, hHid.2.2.2.2.2.2.1]
      norm_num
    · exact absurd rfl hNe
  · intro firstIndex secondIndex thirdIndex
    fin_cases firstIndex <;> fin_cases secondIndex <;> fin_cases thirdIndex <;>
      simp only [orderSixGreenSchwarzAudit, expandObservableCubicTrace,
        expandObservableQuadraticHiddenTrace, expandObservableLinearHiddenSquaredTrace,
        hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2,
        hHid.2.1, hHid.2.2.1, hHid.2.2.2.1,
        hHid.2.2.2.2.1, hHid.2.2.2.2.2.1, hHid.2.2.2.2.2.2.1] <;>
      norm_num

private theorem order_two_completion_green_schwarz_exact :
    orderTwoGreenSchwarzAudit.greenSchwarzConstant = 72 ∧
    orderTwoGreenSchwarzAudit.anomalousKacMoodyLevel = 1728 ∧
    orderTwoGreenSchwarzAudit.traceAnomalousGravitational = 1728 ∧
    orderTwoGreenSchwarzAudit.traceAnomalousCubed = 373248 ∧
    orderTwoGreenSchwarzAudit.nonAbelianFactorCount = 2 ∧
    orderTwoGreenSchwarzAudit.nonAnomalousU1Count = 1 ∧
    SatisfiesGreenSchwarzUniversality orderTwoGreenSchwarzAudit := by
  have hObs := anomalous_completions_sector_sums_match_basis_traces.2.1
  have hGauge := order_two_and_three_gauge_sector_sums.1
  have hLevels := cartan_basis_orthogonality_and_levels (-72)
  have hLevelA : kacMoodyNormalization (anomalousCartanVector (-72)) = 1728 := by
    rw [hLevels.2.2.2.2.1]; norm_num
  have hLevelNon1 : kacMoodyNormalization nonAnomalousObservableCartanVector = 1 :=
    hLevels.2.2.2.1
  have hAuditLevel : orderTwoGreenSchwarzAudit.anomalousKacMoodyLevel = 1728 := by
    simp only [orderTwoGreenSchwarzAudit, hObs.1, hLevelA]
  have hAuditGrav : orderTwoGreenSchwarzAudit.traceAnomalousGravitational = 1728 := by
    simp only [orderTwoGreenSchwarzAudit, hObs.1, hObs.2.1]; norm_num
  have hAuditCubed : orderTwoGreenSchwarzAudit.traceAnomalousCubed = 373248 := by
    simp only [orderTwoGreenSchwarzAudit, expandObservableCubicTrace, hObs.1, hObs.2.1,
      hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
    norm_num
  refine ⟨rfl, hAuditLevel, hAuditGrav, hAuditCubed, rfl, rfl, ?_⟩
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · rw [hAuditLevel]; norm_num
  · rw [hAuditGrav]; simp only [orderTwoGreenSchwarzAudit]; norm_num
  · rw [hAuditCubed, hAuditLevel]; simp only [orderTwoGreenSchwarzAudit]; norm_num
  · intro factor
    have hFactor := hGauge factor
    have hLevelOne : orderTwoGreenSchwarzAudit.nonAbelianFactorLevel factor = 1 := by
      fin_cases factor <;> simp [orderTwoGreenSchwarzAudit]
    refine ⟨by rw [hLevelOne]; norm_num, ?_⟩
    rw [hLevelOne]
    simp only [orderTwoGreenSchwarzAudit, hObs.1, hObs.2.1, hFactor.1, hFactor.2]
    norm_num
  · intro index
    fin_cases index
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · simp only [orderTwoGreenSchwarzAudit, hLevelNon1]; norm_num
    · simp only [orderTwoGreenSchwarzAudit, expandObservableCubicTrace,
        hLevelNon1, hObs.1, hObs.2.1, hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
      norm_num
    · simp only [orderTwoGreenSchwarzAudit, hObs.1, hObs.2.1]; norm_num
    · simp only [orderTwoGreenSchwarzAudit, expandObservableCubicTrace,
        hObs.1, hObs.2.1, hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
      norm_num
    · simp only [orderTwoGreenSchwarzAudit, expandObservableCubicTrace,
        hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
      norm_num
    · intro factor
      have hFactor := hGauge factor
      simp only [orderTwoGreenSchwarzAudit, hFactor.1, hFactor.2]
      norm_num
  · intro firstIndex secondIndex hNe
    fin_cases firstIndex
    fin_cases secondIndex
    exact absurd rfl hNe
  · intro firstIndex secondIndex thirdIndex
    fin_cases firstIndex
    fin_cases secondIndex
    fin_cases thirdIndex
    simp only [orderTwoGreenSchwarzAudit, expandObservableCubicTrace,
      hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
    norm_num

private theorem order_three_completion_green_schwarz_exact :
    orderThreeGreenSchwarzAudit.greenSchwarzConstant = 162 ∧
    orderThreeGreenSchwarzAudit.anomalousKacMoodyLevel = 3888 ∧
    orderThreeGreenSchwarzAudit.traceAnomalousGravitational = 3888 ∧
    orderThreeGreenSchwarzAudit.traceAnomalousCubed = 1889568 ∧
    orderThreeGreenSchwarzAudit.nonAbelianFactorCount = 3 ∧
    orderThreeGreenSchwarzAudit.nonAnomalousU1Count = 1 ∧
    SatisfiesGreenSchwarzUniversality orderThreeGreenSchwarzAudit := by
  have hObs := anomalous_completions_sector_sums_match_basis_traces.2.2
  have hGauge := order_two_and_three_gauge_sector_sums.2
  have hLevels := cartan_basis_orthogonality_and_levels 108
  have hLevelA : kacMoodyNormalization (anomalousCartanVector 108) = 3888 := by
    rw [hLevels.2.2.2.2.1]; norm_num
  have hLevelNon1 : kacMoodyNormalization nonAnomalousObservableCartanVector = 1 :=
    hLevels.2.2.2.1
  have hAuditLevel : orderThreeGreenSchwarzAudit.anomalousKacMoodyLevel = 3888 := by
    simp only [orderThreeGreenSchwarzAudit, hObs.1, hLevelA]
  have hAuditGrav : orderThreeGreenSchwarzAudit.traceAnomalousGravitational = 3888 := by
    simp only [orderThreeGreenSchwarzAudit, hObs.1, hObs.2.1]; norm_num
  have hAuditCubed : orderThreeGreenSchwarzAudit.traceAnomalousCubed = 1889568 := by
    simp only [orderThreeGreenSchwarzAudit, expandObservableCubicTrace, hObs.1, hObs.2.1,
      hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
    norm_num
  refine ⟨rfl, hAuditLevel, hAuditGrav, hAuditCubed, rfl, rfl, ?_⟩
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · rw [hAuditLevel]; norm_num
  · rw [hAuditGrav]; simp only [orderThreeGreenSchwarzAudit]; norm_num
  · rw [hAuditCubed, hAuditLevel]; simp only [orderThreeGreenSchwarzAudit]; norm_num
  · intro factor
    have hFactor := hGauge factor
    have hLevelOne : orderThreeGreenSchwarzAudit.nonAbelianFactorLevel factor = 1 := by
      fin_cases factor <;> simp [orderThreeGreenSchwarzAudit]
    refine ⟨by rw [hLevelOne]; norm_num, ?_⟩
    rw [hLevelOne]
    simp only [orderThreeGreenSchwarzAudit, hObs.1, hObs.2.1, hFactor.1, hFactor.2]
    norm_num
  · intro index
    fin_cases index
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · simp only [orderThreeGreenSchwarzAudit, hLevelNon1]; norm_num
    · simp only [orderThreeGreenSchwarzAudit, expandObservableCubicTrace,
        hLevelNon1, hObs.1, hObs.2.1, hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
      norm_num
    · simp only [orderThreeGreenSchwarzAudit, hObs.1, hObs.2.1]; norm_num
    · simp only [orderThreeGreenSchwarzAudit, expandObservableCubicTrace,
        hObs.1, hObs.2.1, hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
      norm_num
    · simp only [orderThreeGreenSchwarzAudit, expandObservableCubicTrace,
        hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
      norm_num
    · intro factor
      have hFactor := hGauge factor
      simp only [orderThreeGreenSchwarzAudit, hFactor.1, hFactor.2]
      norm_num
  · intro firstIndex secondIndex hNe
    fin_cases firstIndex
    fin_cases secondIndex
    exact absurd rfl hNe
  · intro firstIndex secondIndex thirdIndex
    fin_cases firstIndex
    fin_cases secondIndex
    fin_cases thirdIndex
    simp only [orderThreeGreenSchwarzAudit, expandObservableCubicTrace,
      hObs.2.2.1, hObs.2.2.2.1, hObs.2.2.2.2.1, hObs.2.2.2.2.2]
    norm_num

/--
Scope: Formalizes in exact `ℚ` arithmetic:
1. First-principles untwisted `(27, 3)` `A₂` anomaly traces (`Tr(Q₈³) = -162`, `Tr(Q₃² Q₈) = 54`,
   and `Tr(Q₃) = Tr(Q₈) = Tr(Q₃³) = Tr(Q₃ Q₈²) = 0`) wired definitionally into sector `0` of all
   five 12-sector tables, together with exact sector-by-sector untwisted-plus-twisted cancellation
   (`-162 + 162 = 0`, `54 + (-54) = 0`, and total `Tr(Q₃) = Tr(Q₈) = Tr(Q₃³) = Tr(Q₃ Q₈²) = 0`)
   on BOTH standard-embedding `T⁶ / ℤ₁₂-I` crystallographic lattices (`E₆` root lattice with
   `25 × 27 + 1 × 27̄` and `F₄ × A₂` lattice with `29 × 27 + 5 × 27̄`).
2. Exact `ℚ¹⁶` orthogonal Cartan basis rotation `(Q₃, Q₈, Q_hidden) ↦ (Q_A(T), Q_non₁, Q_hidden)`,
   exact Kac-Moody normalizations `k = 2 ‖Q‖²` (`k₃ = 4`, `k₈ = 12`, `k_hidden = 1 / 6`,
   `k_non₁ = 1`, `k_A(T) = T² / 3`), universal algebraic orthogonality of `(Q₃, Q₈)` to every
   surviving observable `E₈` root of `V` and of `Q_hidden` to every surviving hidden `E₈'` root of
   `hiddenShiftOrderSix`, and the explicit-hypothesis symbolic Green-Schwarz rotation universality
   theorem over abstract basis trace variables `(t₃, t₈, t₃₃₃, t₃₃₈, t₃₈₈, t₈₈₈, g₃, g₈)`.
3. Complete 12-sector basis trace totals (all 6 observable traces across all 3 completions plus all
   Order-6 `Q_hidden` linear/cubic/mixed-gauge traces and all mixed non-Abelian `Q₃, Q₈` gauge
   traces) and full Green-Schwarz universality verification (including off-diagonal
   `Tr(Q_A Q_i Q_j) = 0` for `i ≠ j` and general multi-index `Tr(Q_i Q_j Q_k) = 0`) wired directly
   to 12-sector sums across all three anomalous `U(1)_A` hidden-sector completions:
   - Order-6 `E₆ × SO(10)' × SU(3)' × U(1)³` (`C_GS = 18`, `Tr(Q_A) = k_A = 432`,
     `Tr(Q_A³) = 23328`, all 7 Green-Schwarz ratios equal to `18`, and all non-anomalous traces `0`),
   - Order-2 `E₆ × SO(16)' × U(1)²` (`C_GS = 72`, `Tr(Q_A) = k_A = 1728`,
     `Tr(Q_A³) = 373248`, all 5 Green-Schwarz ratios equal to `72`, and all non-anomalous traces `0`),
   - Order-3 `E₆ × E₆' × SU(3)' × U(1)²` (`C_GS = 162`, `Tr(Q_A) = k_A = 3888`,
     `Tr(Q_A³) = 1889568`, all 6 Green-Schwarz ratios equal to `162`, and all non-anomalous traces `0`).

Does not prove: Lattice enumeration of individual twisted-sector weights `P + k V`, `P' + k V'`
(`k = 1..11`) or hidden-sector untwisted weights, Smith Normal Form computation of the `GL(6, ℤ)`
fixed-torus trace tables, right-moving `SO(8)` chirality/CPT pairing across twisted oscillators,
or unbroken simple-factor root-system classification (`E₆`, `SO(10)'`, `SU(3)'`, `SO(16)'`, `E₆'`)
and Kac-Moody level `k_G = 1` / Dynkin-index derivation from surviving `E₈ × E₈'` roots (all
audited in exact `BigInt`/`BigRational` arithmetic in the companion TypeScript laboratory).
Specifically, while sector `0` observable `(27, 3)` traces are derived directly from
`untwistedMultipletTrace` and Cartan orthogonality to surviving `E₈` roots is proved directly in
Lean, the per-sector twisted observable rational totals (`k = 1..11`), per-sector mixed
non-Abelian basis traces (`Tr(Q₃ T_G²)`, `Tr(Q₈ T_G²)`), Order-6 per-sector `Q_hidden`
linear/cubic/mixed-gauge totals (`k = 0..11`), and non-Abelian Kac-Moody levels `k_G = 1` are
imported from that exact spectrum audit.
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
       allSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeThreeCubed = 0 ∧
       allSectorSum standardEmbeddingE6SectorTable SectorAnomalyRecord.traceChargeThreeEightSquared = 0 ∧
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
       allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeThreeCubed = 0 ∧
       allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeThreeEightSquared = 0 ∧
       allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeThree = 0 ∧
       allSectorSum standardEmbeddingF4TimesA2SectorTable SectorAnomalyRecord.traceChargeEight = 0 ∧
       (∑ sector : Fin 12, (standardEmbeddingF4TimesA2SectorTable sector).countFundamental27) = 29 ∧
       (∑ sector : Fin 12, (standardEmbeddingF4TimesA2SectorTable sector).countAntifundamental27Bar) = 5))) ∧
    -- (2) Exact Q^16 Cartan orthogonality, Kac-Moody normalizations, surviving E_8 root orthogonality,
    --     and explicit-hypothesis symbolic GS rotation universality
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
     (∀ root : Fin 8 → ℚ, IsE8Root root → SurvivesOrbifoldShift canonicalObservableShift root →
        rationalInnerProduct (embedObservableVector root) observableCartanVectorThree = 0 ∧
        rationalInnerProduct (embedObservableVector root) observableCartanVectorEight = 0) ∧
     (∀ root : Fin 8 → ℚ, IsE8Root root → SurvivesOrbifoldShift hiddenShiftOrderSix root →
        rationalInnerProduct (embedHiddenVector root) hiddenCartanVectorOrderSix = 0) ∧
     (∀ (traceThree traceEight traceThreeCubed traceThreeSquaredEight
          traceThreeEightSquared traceEightCubed traceGaugeThree traceGaugeEight : ℚ),
        traceThree ≠ 0 →
        traceEight = -traceThree →
        traceThreeCubed = traceThree / 2 →
        traceThreeSquaredEight = -traceThree / 6 →
        traceThreeEightSquared = traceThree / 2 →
        traceEightCubed = -3 * traceThree / 2 →
        traceGaugeThree = traceThree / 24 →
        traceGaugeEight = -traceThree / 24 →
        let levelAnomalous := kacMoodyNormalization (anomalousCartanVector traceThree)
        let levelNonAnomalous := kacMoodyNormalization nonAnomalousObservableCartanVector
        let greenSchwarzConstant := traceThree ^ 2 / 72
        let traceAnomalousGravitational :=
          (traceThree / 4) * traceThree + (traceEight / 12) * traceEight
        let traceAnomalousCubed :=
          expandObservableCubicTrace (traceThree / 4) (traceEight / 12)
            (traceThree / 4) (traceEight / 12) (traceThree / 4) (traceEight / 12)
            traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
        let traceAnomalousGauge :=
          (traceThree / 4) * traceGaugeThree + (traceEight / 12) * traceGaugeEight
        let traceAnomalousNonAnomalousSquared :=
          expandObservableCubicTrace (traceThree / 4) (traceEight / 12)
            (1 / 4) (1 / 4) (1 / 4) (1 / 4)
            traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
        let traceNonAnomalousGravitational := (1 / 4) * traceThree + (1 / 4) * traceEight
        let traceNonAnomalousGauge := (1 / 4) * traceGaugeThree + (1 / 4) * traceGaugeEight
        let traceAnomalousSquaredNonAnomalous :=
          expandObservableCubicTrace (traceThree / 4) (traceEight / 12)
            (traceThree / 4) (traceEight / 12) (1 / 4) (1 / 4)
            traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
        let traceNonAnomalousCubed :=
          expandObservableCubicTrace (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4) (1 / 4)
            traceThreeCubed traceThreeSquaredEight traceThreeEightSquared traceEightCubed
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
    -- (3) Complete 12-sector sums and full Green-Schwarz universality across all three anomalous U(1)_A models
    ((((allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThree = 36 ∧
        allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeEight = -36 ∧
        allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeCubed = 18 ∧
        allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = -6 ∧
        allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeEightSquared = 18 ∧
        allSectorSum orderSixAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed = -54) ∧
       (allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThree = -72 ∧
        allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeEight = 72 ∧
        allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeCubed = -36 ∧
        allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = 12 ∧
        allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeEightSquared = -36 ∧
        allSectorSum orderTwoAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed = 108) ∧
       (allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThree = 108 ∧
        allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeEight = -108 ∧
        allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeCubed = 54 ∧
        allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeSquaredEight = -18 ∧
        allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeThreeEightSquared = 54 ∧
        allSectorSum orderThreeAnomalousSectorTable SectorAnomalyRecord.traceChargeEightCubed = -162)) ∧
      ((∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceHidden) = 0 ∧
       (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceHiddenCubed) = 0 ∧
       (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeThreeHiddenSquared) = 1 / 4 ∧
       (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeEightHiddenSquared) = -1 / 4 ∧
       (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeThreeSquaredHidden) = 0 ∧
       (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeThreeEightHidden) = 0 ∧
       (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceChargeEightSquaredHidden) = 0 ∧
       (∀ factor : Fin 3,
         (∑ sector : Fin 12, (orderSixMixedGaugeSectorTable sector).traceChargeThreeGauge factor) = 3 / 2 ∧
         (∑ sector : Fin 12, (orderSixMixedGaugeSectorTable sector).traceChargeEightGauge factor) = -3 / 2 ∧
         (∑ sector : Fin 12, (orderSixHiddenSectorTable sector).traceHiddenGauge factor) = 0)) ∧
      ((∀ factor : Fin 2,
         (∑ sector : Fin 12, (orderTwoMixedGaugeSectorTable sector).traceChargeThreeGauge factor) = -3 ∧
         (∑ sector : Fin 12, (orderTwoMixedGaugeSectorTable sector).traceChargeEightGauge factor) = 3) ∧
       (∀ factor : Fin 3,
         (∑ sector : Fin 12, (orderThreeMixedGaugeSectorTable sector).traceChargeThreeGauge factor) = 9 / 2 ∧
         (∑ sector : Fin 12, (orderThreeMixedGaugeSectorTable sector).traceChargeEightGauge factor) = -9 / 2))) ∧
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
    e8_root_surviving_observable_orthogonal_to_cartans,
    e8_root_surviving_hidden_order_six_orthogonal_to_cartan,
    symbolic_green_schwarz_rotation_universality⟩,
   ⟨⟨anomalous_completions_sector_sums_match_basis_traces,
     order_six_hidden_and_gauge_sector_sums,
     order_two_and_three_gauge_sector_sums⟩,
    order_six_completion_green_schwarz_exact,
    order_two_completion_green_schwarz_exact,
    order_three_completion_green_schwarz_exact⟩⟩

end T6Z12GreenSchwarzAnomaliesAndZ24GeorgiJarlskogSyzygy
end Vibe

end
