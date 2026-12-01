module

public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.UnitaryGroup
public import Vibe.Base.Q8

import Mathlib.Algebra.Order.Ring.Int
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Shared Binary Tetrahedral Group `2T = SL(2, 3)` & Hurwitz Unit Base Module

Canonical exact arithmetic and representations for the 24-element binary tetrahedral group
`2T = SL(2, 3)`:
- Exact Eisenstein-integer `ℤ[ω]` pair arithmetic (`ℤ × ℤ`) and complex embedding `eisToC`,
- Explicit 24-element matrix model `sl23Mat : Fin 24 → Matrix (Fin 2) (Fin 2) (ZMod 3)`,
  semidirect multiplication `sl23Mul`, inversion `sl23Inv`, 7 conjugacy classes, 7-irrep
  orthonormal character table `char2T`, 3D tetrahedral representation `rep3Int`, and faithful
  2D `SU(2)` spinor representation `rep2`,
- Exact 24-element doubled Hurwitz quaternion units `Quat2` (`2 q ∈ ℤ^4`) with closure,
  inversion, associativity, Boolean characterization `isHurwitz2T`, and `Fin 24` indexing.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace BinaryTetrahedral

open scoped Matrix

/-! ## Section 1: Eisenstein `ℤ[ω]` Pair Arithmetic & Complex Embedding -/

/-- Primitive cube root of unity `ω = -1/2 + i √3 / 2 ∈ ℂ`. -/
noncomputable def omegaC : ℂ :=
  ⟨-(1 / 2 : ℝ), Real.sqrt 3 / 2⟩

/-- Conjugate primitive cube root of unity `ω^2 = -1/2 - i √3 / 2 ∈ ℂ`. -/
noncomputable def omegaC2 : ℂ :=
  ⟨-(1 / 2 : ℝ), -(Real.sqrt 3 / 2)⟩

/-- Exact Eisenstein-integer addition `(a, b) + (c, d) = (a + c, b + d)`. -/
def eisAdd (x y : ℤ × ℤ) : ℤ × ℤ :=
  (x.1 + y.1, x.2 + y.2)

/-- Exact Eisenstein-integer subtraction `(a, b) - (c, d) = (a - c, b - d)`. -/
def eisSub (x y : ℤ × ℤ) : ℤ × ℤ :=
  (x.1 - y.1, x.2 - y.2)

/-- Exact Eisenstein-integer multiplication `(a + b ω)(c + d ω)` using `ω^2 = -1 - ω`. -/
def eisMul (x y : ℤ × ℤ) : ℤ × ℤ :=
  (x.1 * y.1 - x.2 * y.2, x.1 * y.2 + x.2 * y.1 - x.2 * y.2)

/-- Exact Eisenstein-integer conjugation `conj(a + b ω) = (a - b) - b ω`. -/
def eisConj (z : ℤ × ℤ) : ℤ × ℤ :=
  (z.1 - z.2, -z.2)

/-- Exact Eisenstein-integer scaling by `k : ℤ`. -/
def eisScale (k : ℤ) (z : ℤ × ℤ) : ℤ × ℤ :=
  (k * z.1, k * z.2)

/-- Componentwise sum of seven Eisenstein integer pairs. -/
def eisSum7 (f : Fin 7 → ℤ × ℤ) : ℤ × ℤ :=
  (∑ k : Fin 7, (f k).1, ∑ k : Fin 7, (f k).2)

/-- Canonical embedding `ℤ × ℤ → ℂ`, `(a, b) ↦ a + b ω`. -/
noncomputable def eisToC (z : ℤ × ℤ) : ℂ :=
  (z.1 : ℂ) + (z.2 : ℂ) * omegaC

/-- Squaring relation `ω^2 = omegaC2`. -/
-- [helper]
theorem omegaC_sq : omegaC ^ 2 = omegaC2 := by
  have hSq3 : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  apply Complex.ext <;> simp [omegaC, omegaC2, pow_two] <;> nlinarith [hSq3]

/-- Minimal cyclotomic relation `ω + ω^2 + 1 = 0`. -/
-- [helper]
theorem omegaC_sum : omegaC + omegaC2 + 1 = 0 := by
  apply Complex.ext
  · simp [omegaC, omegaC2]
    norm_num
  · simp [omegaC, omegaC2]

/-- Cube-root relation `ω^3 = 1`. -/
-- [helper]
theorem omegaC_cube : omegaC ^ 3 = 1 := by
  have hSq3 : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  rw [pow_succ, omegaC_sq]
  apply Complex.ext <;> simp [omegaC, omegaC2] <;> nlinarith [hSq3]

/-- Linear expression `ω^2 = -1 - ω`. -/
-- [helper]
theorem omegaC2_eq : omegaC2 = -1 - omegaC := by
  linear_combination omegaC_sum

/-- Squaring relation `(ω^2)^2 = ω`. -/
-- [helper]
theorem omegaC2_sq : omegaC2 ^ 2 = omegaC := by
  rw [← omegaC_sq, ← pow_mul, show 2 * 2 = 3 + 1 by rfl, pow_add, omegaC_cube, one_mul, pow_one]

/-- Cube relation `(ω^2)^3 = 1`. -/
-- [helper]
theorem omegaC2_cube : omegaC2 ^ 3 = 1 := by
  rw [← omegaC_sq, ← pow_mul, show 2 * 3 = 3 * 2 by rfl, pow_mul, omegaC_cube, one_pow]

/-- Complex conjugation maps `ω` to `ω^2`. -/
-- [helper]
theorem star_omegaC : star omegaC = omegaC2 := by
  rw [Complex.star_def]
  apply Complex.ext <;> simp [omegaC, omegaC2]

/-- `eisToC` preserves Eisenstein-integer addition. -/
-- [helper]
theorem eisToC_add (x y : ℤ × ℤ) : eisToC (eisAdd x y) = eisToC x + eisToC y := by
  simp only [eisToC, eisAdd, Int.cast_add]
  ring

/-- `eisToC` preserves Eisenstein-integer subtraction. -/
-- [helper]
theorem eisToC_sub (x y : ℤ × ℤ) : eisToC (eisSub x y) = eisToC x - eisToC y := by
  simp only [eisToC, eisSub, Int.cast_sub]
  ring

/-- `eisToC` preserves Eisenstein-integer multiplication. -/
-- [helper]
theorem eisToC_mul (x y : ℤ × ℤ) : eisToC (eisMul x y) = eisToC x * eisToC y := by
  have hWSq : omegaC ^ 2 = -1 - omegaC := by
    rw [omegaC_sq, omegaC2_eq]
  simp only [eisToC, eisMul, Int.cast_sub, Int.cast_add, Int.cast_mul]
  linear_combination -(x.2 : ℂ) * (y.2 : ℂ) * hWSq

/-- `eisToC` intertwines Eisenstein-integer conjugation with `star` on `ℂ`. -/
-- [helper]
theorem eisToC_conj (z : ℤ × ℤ) : eisToC (eisConj z) = star (eisToC z) := by
  have hConjW : starRingEnd ℂ omegaC = -1 - omegaC := by
    rw [← Complex.star_def, star_omegaC, omegaC2_eq]
  simp only [eisToC, eisConj, star_add, star_mul', Complex.star_def,
    map_intCast, hConjW, Int.cast_sub, Int.cast_neg]
  ring

/-- `eisToC` intertwines integer scaling with multiplication by `(k : ℂ)`. -/
-- [helper]
theorem eisToC_scale (k : ℤ) (z : ℤ × ℤ) : eisToC (eisScale k z) = (k : ℂ) * eisToC z := by
  simp only [eisToC, eisScale, Int.cast_mul]
  ring

/-- `eisToC` intertwines natural-number scaling with multiplication by `(n : ℂ)`. -/
-- [helper]
theorem eisToC_scale_nat (n : ℕ) (z : ℤ × ℤ) :
    eisToC (eisScale (n : ℤ) z) = (n : ℂ) * eisToC z := by
  simp only [eisToC, eisScale, Int.cast_mul, Int.cast_natCast]
  ring

/-- `eisToC` preserves 7-term finite sums. -/
-- [helper]
theorem eisToC_sum7 (f : Fin 7 → ℤ × ℤ) :
    eisToC (eisSum7 f) = ∑ k : Fin 7, eisToC (f k) := by
  simp only [eisToC, eisSum7, Finset.sum_add_distrib, ← Finset.sum_mul, Int.cast_sum]

/-! ## Section 2: `2T = SL(2, 3)` Group (`Fin 24`), Conjugacy Classes, Characters & `SU(2)` Spinor Rep -/

/-- The 8 matrices of the normal quaternion subgroup `Q_8 ◁ SL(2, 3)` over `ZMod 3`:
    `I, -I, I_Q, -I_Q, J_Q, -J_Q, K_Q, -K_Q`. -/
def sl23Q8 (q : Fin 8) : Matrix (Fin 2) (Fin 2) (ZMod 3) :=
  match q.val with
  | 0 => !![1, 0; 0, 1]
  | 1 => !![2, 0; 0, 2]
  | 2 => !![0, 2; 1, 0]
  | 3 => !![0, 1; 2, 0]
  | 4 => !![1, 1; 1, 2]
  | 5 => !![2, 2; 2, 1]
  | 6 => !![2, 1; 1, 1]
  | _ => !![1, 2; 2, 2]

/-- Order-3 generator `T = [[1, 1], [0, 1]] ∈ SL(2, 3)` cycling `I_Q ↦ J_Q ↦ K_Q ↦ I_Q`. -/
def sl23T : Matrix (Fin 2) (Fin 2) (ZMod 3) :=
  !![1, 1; 0, 1]

/-- Explicit enumeration of all 24 matrices of `SL(2, 3) = Q_8 ⋊ ⟨T⟩` over `ZMod 3`,
    indexed as `g = 8 * k + q ↦ Q_8[q] * T^k` (`k ∈ {0, 1, 2}`, `q ∈ {0..7}`). -/
def sl23Mat (g : Fin 24) : Matrix (Fin 2) (Fin 2) (ZMod 3) :=
  let q : Fin 8 := ⟨g.val % 8, Nat.mod_lt _ (by decide)⟩
  match g.val / 8 with
  | 0 => sl23Q8 q
  | 1 => sl23Q8 q * sl23T
  | _ => sl23Q8 q * (sl23T * sl23T)

/-- Index-level quaternion multiplication on `Q_8` indices `0..7` (`{±1, ±I, ±J, ±K}`). -/
def q8IdxMul (a b : ℕ) : ℕ :=
  let sa := a % 2
  let sb := b % 2
  let ua := (a / 2) % 4
  let ub := (b / 2) % 4
  let (u, s) :=
    match ua, ub with
    | 0, x => (x, 0)
    | x, 0 => (x, 0)
    | 1, 1 => (0, 1)
    | 2, 2 => (0, 1)
    | 3, 3 => (0, 1)
    | 1, 2 => (3, 0)
    | 2, 1 => (3, 1)
    | 2, 3 => (1, 0)
    | 3, 2 => (1, 1)
    | 3, 1 => (2, 0)
    | _, _ => (2, 1)
  2 * u + ((sa + sb + s) % 2)

/-- Conjugation action `T^k q T^{-k}` on `Q_8` indices `0..7` cycling `I ↦ J ↦ K ↦ I`. -/
def q8IdxConjT (k q : ℕ) : ℕ :=
  let s := q % 2
  let u := (q / 2) % 4
  if u = 0 then s
  else
    let u' :=
      match k % 3 with
      | 0 => u
      | 1 => if u = 1 then 2 else if u = 2 then 3 else 1
      | _ => if u = 1 then 3 else if u = 2 then 1 else 2
    2 * u' + s

/-- Inverse on `Q_8` indices `0..7` (`±1` fixed, `±I, ±J, ±K` negated). -/
def q8IdxInv (q : ℕ) : ℕ :=
  if q < 2 then q else 2 * (q / 2) + (1 - q % 2)

/-- Exact semidirect-product group multiplication on `Fin 24` implementing `Q_8 ⋊ ⟨T⟩ ≅ SL(2, 3)`. -/
def sl23Mul (g h : Fin 24) : Fin 24 :=
  let k1 := g.val / 8
  let q1 := g.val % 8
  let k2 := h.val / 8
  let q2 := h.val % 8
  let k := (k1 + k2) % 3
  let q := q8IdxMul q1 (q8IdxConjT k1 q2)
  ⟨(8 * k + q) % 24, Nat.mod_lt _ (by decide)⟩

/-- Exact group inverse on `Fin 24` in `Q_8 ⋊ ⟨T⟩ ≅ SL(2, 3)`. -/
def sl23Inv (g : Fin 24) : Fin 24 :=
  let k := g.val / 8
  let q := g.val % 8
  let kInv := (3 - k) % 3
  let qInv := q8IdxConjT kInv (q8IdxInv q)
  ⟨(8 * kInv + qInv) % 24, Nat.mod_lt _ (by decide)⟩

/-- Conjugacy class of `rep : Fin 24` inside `SL(2, 3)`: `{h * rep * h⁻¹ | h ∈ SL(2, 3)}`. -/
def sl23ConjClass (rep : Fin 24) : Finset (Fin 24) :=
  ((List.finRange 24).map fun h => sl23Mul (sl23Mul h rep) (sl23Inv h)).toFinset

/-- Representatives of the 7 conjugacy classes of `SL(2, 3)` matching `char2T`'s columns:
    `I (1), -I (1), I_Q (6), T (4), T^2 (4), -T^2 (4), -T (4)`. -/
def sl23ClassRep : Fin 7 → Fin 24 :=
  ![⟨0, by decide⟩, ⟨1, by decide⟩, ⟨2, by decide⟩,
    ⟨8, by decide⟩, ⟨16, by decide⟩, ⟨17, by decide⟩, ⟨9, by decide⟩]

/-- Map sending each element `g ∈ SL(2, 3)` to its unique conjugacy-class index `c : Fin 7`. -/
def sl23ClassOf (g : Fin 24) : Fin 7 :=
  match g.val with
  | 0 => ⟨0, by decide⟩
  | 1 => ⟨1, by decide⟩
  | 2 | 3 | 4 | 5 | 6 | 7 => ⟨2, by decide⟩
  | 8 | 11 | 13 | 15 => ⟨3, by decide⟩
  | 16 | 18 | 20 | 22 => ⟨4, by decide⟩
  | 17 | 19 | 21 | 23 => ⟨5, by decide⟩
  | _ => ⟨6, by decide⟩

/-- Conjugacy-class sizes `(1, 1, 6, 4, 4, 4, 4)` of `2T = SL(2, 3)`. -/
def classSize2T : Fin 7 → ℕ :=
  ![1, 1, 6, 4, 4, 4, 4]

/-- Exact `ℤ[ω]` coordinate table `(a, b) ↦ a + b ω` backing the 7-irrep `2T` character table. -/
def char2TCoeff (i : Fin 7) : Fin 7 → ℤ × ℤ :=
  match i.val with
  | 0 => ![(1, 0), (1, 0),  (1, 0),  (1, 0),   (1, 0),   (1, 0),   (1, 0)]
  | 1 => ![(1, 0), (1, 0),  (1, 0),  (0, 1),   (-1, -1), (-1, -1), (0, 1)]
  | 2 => ![(1, 0), (1, 0),  (1, 0),  (-1, -1), (0, 1),   (0, 1),   (-1, -1)]
  | 3 => ![(3, 0), (3, 0),  (-1, 0), (0, 0),   (0, 0),   (0, 0),   (0, 0)]
  | 4 => ![(2, 0), (-2, 0), (0, 0),  (-1, 0),  (-1, 0),  (1, 0),   (1, 0)]
  | 5 => ![(2, 0), (-2, 0), (0, 0),  (0, -1),  (1, 1),   (-1, -1), (0, 1)]
  | _ => ![(2, 0), (-2, 0), (0, 0),  (1, 1),   (0, -1),  (0, 1),   (-1, -1)]

/-- Exact 7-irrep complex character table of `2T = SL(2, 3)` (`1, 1', 1'', 3, 2, 2', 2''`). -/
noncomputable def char2T : Fin 7 → Fin 7 → ℂ
  | ⟨0, _⟩ => ![1,  1,  1,  1,        1,         1,        1]
  | ⟨1, _⟩ => ![1,  1,  1,  omegaC,   omegaC2,   omegaC2,  omegaC]
  | ⟨2, _⟩ => ![1,  1,  1,  omegaC2,  omegaC,    omegaC,   omegaC2]
  | ⟨3, _⟩ => ![3,  3, -1,  0,        0,         0,        0]
  | ⟨4, _⟩ => ![2, -2,  0, -1,       -1,         1,        1]
  | ⟨5, _⟩ => ![2, -2,  0, -omegaC,  -omegaC2,   omegaC2,  omegaC]
  | ⟨6, _⟩ => ![2, -2,  0, -omegaC2, -omegaC,    omegaC,   omegaC2]

/-- Standard `2T` class-function Hermitian inner product
    `⟨χ, ψ⟩ = (1/24) ∑_c |C_c| conj(χ_c) ψ_c`. -/
noncomputable def charInner2T (chi psi : Fin 7 → ℂ) : ℂ :=
  (1 / 24 : ℂ) * ∑ c : Fin 7, (classSize2T c : ℂ) * star (chi c) * psi c

/-- Explicit integer 3D representation `3 : SL(2, 3) → SO(3, ℤ)` realizing `SL(2, 3)/{±I} ≅ A_4`. -/
def rep3Int (g : Fin 24) : Matrix (Fin 3) (Fin 3) ℤ :=
  let qMat : Matrix (Fin 3) (Fin 3) ℤ :=
    match g.val % 8 with
    | 0 | 1 => !![1, 0, 0; 0, 1, 0; 0, 0, 1]
    | 2 | 3 => !![1, 0, 0; 0, -1, 0; 0, 0, -1]
    | 4 | 5 => !![-1, 0, 0; 0, 1, 0; 0, 0, -1]
    | _     => !![-1, 0, 0; 0, -1, 0; 0, 0, 1]
  let tMat : Matrix (Fin 3) (Fin 3) ℤ := !![0, 0, 1; 1, 0, 0; 0, 1, 0]
  match g.val / 8 with
  | 0 => qMat
  | 1 => qMat * tMat
  | _ => qMat * (tMat * tMat)

/-- Scaled faithful 2D Hurwitz / `SU(2)` representation `2 · ρ_2(g)` with Gaussian-integer
    entries `(a, b) ↦ a + b i ∈ ℤ[i]`. -/
def rep2Int (g : Fin 24) : Fin 2 → Fin 2 → ℤ × ℤ :=
  match g.val with
  |  0 => ![![( 2,  0), ( 0,  0)], ![( 0,  0), ( 2,  0)]]
  |  1 => ![![(-2,  0), ( 0,  0)], ![( 0,  0), (-2,  0)]]
  |  2 => ![![( 0,  2), ( 0,  0)], ![( 0,  0), ( 0, -2)]]
  |  3 => ![![( 0, -2), ( 0,  0)], ![( 0,  0), ( 0,  2)]]
  |  4 => ![![( 0,  0), ( 2,  0)], ![(-2,  0), ( 0,  0)]]
  |  5 => ![![( 0,  0), (-2,  0)], ![( 2,  0), ( 0,  0)]]
  |  6 => ![![( 0,  0), ( 0,  2)], ![( 0,  2), ( 0,  0)]]
  |  7 => ![![( 0,  0), ( 0, -2)], ![( 0, -2), ( 0,  0)]]
  |  8 => ![![(-1, -1), (-1, -1)], ![( 1, -1), (-1,  1)]]
  |  9 => ![![( 1,  1), ( 1,  1)], ![(-1,  1), ( 1, -1)]]
  | 10 => ![![( 1, -1), ( 1, -1)], ![(-1, -1), ( 1,  1)]]
  | 11 => ![![(-1,  1), (-1,  1)], ![( 1,  1), (-1, -1)]]
  | 12 => ![![( 1, -1), (-1,  1)], ![( 1,  1), ( 1,  1)]]
  | 13 => ![![(-1,  1), ( 1, -1)], ![(-1, -1), (-1, -1)]]
  | 14 => ![![( 1,  1), (-1, -1)], ![( 1, -1), ( 1, -1)]]
  | 15 => ![![(-1, -1), ( 1,  1)], ![(-1,  1), (-1,  1)]]
  | 16 => ![![(-1,  1), ( 1,  1)], ![(-1,  1), (-1, -1)]]
  | 17 => ![![( 1, -1), (-1, -1)], ![( 1, -1), ( 1,  1)]]
  | 18 => ![![(-1, -1), (-1,  1)], ![( 1,  1), (-1,  1)]]
  | 19 => ![![( 1,  1), ( 1, -1)], ![(-1, -1), ( 1, -1)]]
  | 20 => ![![(-1,  1), (-1, -1)], ![( 1, -1), (-1, -1)]]
  | 21 => ![![( 1, -1), ( 1,  1)], ![(-1,  1), ( 1,  1)]]
  | 22 => ![![(-1, -1), ( 1, -1)], ![(-1, -1), (-1,  1)]]
  |  _ => ![![( 1,  1), (-1,  1)], ![( 1,  1), ( 1, -1)]]

/-- Explicit faithful 2D unitary spinor representation `2 : SL(2, 3) → SU(2) ⊂ GL(2, ℂ)`. -/
noncomputable def rep2 (g : Fin 24) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => (1 / 2 : ℂ) * Vibe.Base.Q8.gToC (rep2Int g i j)

private theorem sl23Mat_inj_dec : ∀ g h : Fin 24, sl23Mat g = sl23Mat h → g = h := by
  decide

private theorem sl23Mat_surj4 : ∀ a b c d : ZMod 3, a * d - b * c = 1 →
    ∃ g : Fin 24, sl23Mat g = !![a, b; c, d] := by
  decide

private theorem char2T_row_int : ∀ i j : Fin 7,
    eisSum7 (fun c =>
      eisMul (eisScale (classSize2T c : ℤ) (eisConj (char2TCoeff i c)))
        (char2TCoeff j c)) =
    if i = j then (24, 0) else (0, 0) := by
  decide

private theorem char2T_col_int : ∀ c1 c2 : Fin 7,
    eisSum7 (fun i =>
      eisMul (eisConj (char2TCoeff i c1)) (char2TCoeff i c2)) =
    if c1 = c2 then (((24 / classSize2T c1 : ℕ) : ℤ), (0 : ℤ)) else (0, 0) := by
  decide

private theorem rep2Int_mul : ∀ (g h : Fin 24) (i j : Fin 2),
    Vibe.Base.Q8.gAdd
      (Vibe.Base.Q8.gMul (rep2Int g i 0) (rep2Int h 0 j))
      (Vibe.Base.Q8.gMul (rep2Int g i 1) (rep2Int h 1 j)) =
    Vibe.Base.Q8.gScale 2 (rep2Int (sl23Mul g h) i j) := by
  intro g
  fin_cases g <;> decide

private theorem rep2Int_unit : ∀ (g : Fin 24) (i j : Fin 2),
    Vibe.Base.Q8.gAdd
      (Vibe.Base.Q8.gMul (Vibe.Base.Q8.gConj (rep2Int g 0 i)) (rep2Int g 0 j))
      (Vibe.Base.Q8.gMul (Vibe.Base.Q8.gConj (rep2Int g 1 i)) (rep2Int g 1 j)) =
    if i = j then (4, 0) else (0, 0) := by
  decide

private theorem rep2Int_det : ∀ g : Fin 24,
    Vibe.Base.Q8.gSub
      (Vibe.Base.Q8.gMul (rep2Int g 0 0) (rep2Int g 1 1))
      (Vibe.Base.Q8.gMul (rep2Int g 0 1) (rep2Int g 1 0)) = (4, 0) := by
  decide

private theorem rep2Int_trace : ∀ g : Fin 24,
    Vibe.Base.Q8.gAdd (rep2Int g 0 0) (rep2Int g 1 1) =
      match (sl23ClassOf g).val with
      | 0 => (4, 0)
      | 1 => (-4, 0)
      | 2 => (0, 0)
      | 3 | 4 => (-2, 0)
      | _ => (2, 0) := by
  decide

/-- Every matrix `sl23Mat g` has determinant `1` over `ZMod 3`. -/
-- [helper]
theorem sl23Mat_det_one (g : Fin 24) : (sl23Mat g).det = 1 := by
  rw [Matrix.det_fin_two]
  revert g
  decide

/-- `sl23Mat : Fin 24 → Matrix (Fin 2) (Fin 2) (ZMod 3)` is injective. -/
-- [helper]
theorem sl23Mat_inj : Function.Injective sl23Mat :=
  fun g h hgh => sl23Mat_inj_dec g h hgh

/-- Every `2 × 2` matrix over `ZMod 3` with determinant `1` lies in the image of `sl23Mat`. -/
-- [helper]
theorem sl23Mat_surj (M : Matrix (Fin 2) (Fin 2) (ZMod 3)) (hM : M.det = 1) :
    ∃ g : Fin 24, sl23Mat g = M := by
  rw [Matrix.det_fin_two] at hM
  obtain ⟨g, hg⟩ := sl23Mat_surj4 (M 0 0) (M 0 1) (M 1 0) (M 1 1) hM
  refine ⟨g, ?_⟩
  rw [hg]
  ext i j
  fin_cases i <;> fin_cases j <;> rfl

/-- Identity element `0 : Fin 24` maps to the identity matrix over `ZMod 3`. -/
-- [helper]
theorem sl23Mat_zero : sl23Mat 0 = 1 := by
  decide

/-- `sl23Mat` intertwines `sl23Mul` with matrix multiplication over `ZMod 3`. -/
-- [helper]
theorem sl23Mat_mul : ∀ g h : Fin 24, sl23Mat (sl23Mul g h) = sl23Mat g * sl23Mat h := by
  decide

/-- `sl23Mat (sl23Inv g)` is the left matrix inverse of `sl23Mat g`. -/
-- [helper]
theorem sl23Mat_inv_left : ∀ g : Fin 24, sl23Mat (sl23Inv g) * sl23Mat g = 1 := by
  decide

/-- Group associativity of `sl23Mul` on `Fin 24`. -/
-- [helper]
theorem sl23Mul_assoc (g h k : Fin 24) :
    sl23Mul (sl23Mul g h) k = sl23Mul g (sl23Mul h k) := by
  apply sl23Mat_inj
  rw [sl23Mat_mul, sl23Mat_mul, sl23Mat_mul, sl23Mat_mul, Matrix.mul_assoc]

/-- Left identity law `sl23Mul 0 g = g`. -/
-- [helper]
theorem sl23Mul_zero_left : ∀ g : Fin 24, sl23Mul 0 g = g := by
  decide

/-- Right identity law `sl23Mul g 0 = g`. -/
-- [helper]
theorem sl23Mul_zero_right : ∀ g : Fin 24, sl23Mul g 0 = g := by
  decide

/-- Left inverse law `sl23Mul (sl23Inv g) g = 0`. -/
-- [helper]
theorem sl23Mul_inv_left : ∀ g : Fin 24, sl23Mul (sl23Inv g) g = 0 := by
  decide

/-- Right inverse law `sl23Mul g (sl23Inv g) = 0`. -/
-- [helper]
theorem sl23Mul_inv_right : ∀ g : Fin 24, sl23Mul g (sl23Inv g) = 0 := by
  decide

/-- Exact conjugacy-class cardinalities `|C_c| = classSize2T c` across all 7 classes. -/
-- [helper]
theorem sl23ConjClass_card : ∀ c : Fin 7,
    (sl23ConjClass (sl23ClassRep c)).card = classSize2T c := by
  decide

/-- Distinct conjugacy classes of `SL(2, 3)` are pairwise disjoint. -/
-- [helper]
theorem sl23ConjClass_disjoint (c1 c2 : Fin 7) (hne : c1 ≠ c2) :
    Disjoint (sl23ConjClass (sl23ClassRep c1)) (sl23ConjClass (sl23ClassRep c2)) := by
  rw [Finset.disjoint_left]
  revert c1 c2 hne
  decide

/-- Membership in `sl23ConjClass (sl23ClassRep c)` coincides with `sl23ClassOf g = c`. -/
-- [helper]
theorem sl23ConjClass_mem_iff : ∀ (g : Fin 24) (c : Fin 7),
    g ∈ sl23ConjClass (sl23ClassRep c) ↔ sl23ClassOf g = c := by
  decide

/-- Conjugacy-class sizes sum to `|SL(2, 3)| = 24`. -/
-- [helper]
theorem classSize2T_sum : (∑ c : Fin 7, classSize2T c) = 24 := by
  decide

/-- Every entry of `char2T` equals `eisToC` of its exact `ℤ[ω]` coordinate `char2TCoeff`. -/
-- [helper]
theorem char2T_eq_eisToC (i c : Fin 7) : char2T i c = eisToC (char2TCoeff i c) := by
  fin_cases i <;> fin_cases c <;>
    simp [char2T, char2TCoeff, eisToC, omegaC2_eq] <;> ring

/-- Exact row orthonormality `⟨χ_i, χ_j⟩ = δ_{ij}` across all 7 irreps of `2T = SL(2, 3)`. -/
-- [helper]
theorem char2T_orthonormal (i j : Fin 7) :
    charInner2T (char2T i) (char2T j) = if i = j then 1 else 0 := by
  simp only [charInner2T, char2T_eq_eisToC, ← eisToC_conj, ← eisToC_scale_nat,
    ← eisToC_mul, ← eisToC_sum7, char2T_row_int]
  split_ifs <;> simp [eisToC]

/-- Exact column orthogonality `∑_i conj(χ_i(c_1)) χ_i(c_2) = (24 / |C_{c_1}|) δ_{c_1 c_2}`. -/
-- [helper]
theorem char2T_col_orth (c1 c2 : Fin 7) :
    (∑ i : Fin 7, star (char2T i c1) * char2T i c2) =
      if c1 = c2 then (24 : ℂ) / (classSize2T c1 : ℂ) else 0 := by
  simp only [char2T_eq_eisToC, ← eisToC_conj, ← eisToC_mul, ← eisToC_sum7, char2T_col_int]
  split_ifs
  · simp only [eisToC, Int.cast_natCast, Int.cast_zero, zero_mul, add_zero]
    fin_cases c1 <;> simp [classSize2T] <;> norm_num
  · simp [eisToC]

/-- Sum of squared irrep dimensions `∑ d_i^2 = 1^2 + 1^2 + 1^2 + 3^2 + 2^2 + 2^2 + 2^2 = 24`. -/
-- [helper]
theorem char2T_sum_dim_sq : (∑ i : Fin 7, (char2T i 0) ^ 2) = 24 := by
  simp [char2T, Fin.sum_univ_seven]
  norm_num

/-- Identity preservation `rep3Int 0 = 1`. -/
-- [helper]
theorem rep3Int_zero : rep3Int 0 = 1 := by
  decide

/-- Homomorphism law `rep3Int (sl23Mul g h) = rep3Int g * rep3Int h`. -/
-- [helper]
theorem rep3Int_mul : ∀ g h : Fin 24, rep3Int (sl23Mul g h) = rep3Int g * rep3Int h := by
  decide

/-- Identity preservation `rep2 0 = 1`. -/
-- [helper]
theorem rep2_zero : rep2 0 = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [rep2, rep2Int, Vibe.Base.Q8.gToC]

/-- Exact group homomorphism `rep2 (sl23Mul g h) = rep2 g * rep2 h`. -/
-- [helper]
theorem rep2_mul (g h : Fin 24) : rep2 (sl23Mul g h) = rep2 g * rep2 h := by
  ext i j
  simp only [Matrix.mul_apply, Fin.sum_univ_two, rep2, Matrix.of_apply]
  have hRHS :
      (1 / 2 : ℂ) * Vibe.Base.Q8.gToC (rep2Int g i 0) *
        ((1 / 2 : ℂ) * Vibe.Base.Q8.gToC (rep2Int h 0 j)) +
      (1 / 2 : ℂ) * Vibe.Base.Q8.gToC (rep2Int g i 1) *
        ((1 / 2 : ℂ) * Vibe.Base.Q8.gToC (rep2Int h 1 j)) =
      (1 / 4 : ℂ) * Vibe.Base.Q8.gToC
        (Vibe.Base.Q8.gAdd
          (Vibe.Base.Q8.gMul (rep2Int g i 0) (rep2Int h 0 j))
          (Vibe.Base.Q8.gMul (rep2Int g i 1) (rep2Int h 1 j))) := by
    rw [Vibe.Base.Q8.gToC_add, Vibe.Base.Q8.gToC_mul, Vibe.Base.Q8.gToC_mul]
    ring
  rw [hRHS, rep2Int_mul g h i j, Vibe.Base.Q8.gToC_scale]
  simp only [Int.cast_ofNat]
  ring

/-- Unitarity `rep2 g ∈ Matrix.unitaryGroup (Fin 2) ℂ` for every `g : Fin 24`. -/
-- [helper]
theorem rep2_unitary (g : Fin 24) : rep2 g ∈ Matrix.unitaryGroup (Fin 2) ℂ := by
  rw [Matrix.mem_unitaryGroup_iff', Matrix.star_eq_conjTranspose]
  ext i j
  simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two, rep2,
    Matrix.of_apply, star_mul', star_div₀, star_one, star_ofNat]
  have hRHS :
      (1 / 2 : ℂ) * star (Vibe.Base.Q8.gToC (rep2Int g 0 i)) *
        ((1 / 2 : ℂ) * Vibe.Base.Q8.gToC (rep2Int g 0 j)) +
      (1 / 2 : ℂ) * star (Vibe.Base.Q8.gToC (rep2Int g 1 i)) *
        ((1 / 2 : ℂ) * Vibe.Base.Q8.gToC (rep2Int g 1 j)) =
      (1 / 4 : ℂ) * Vibe.Base.Q8.gToC
        (Vibe.Base.Q8.gAdd
          (Vibe.Base.Q8.gMul (Vibe.Base.Q8.gConj (rep2Int g 0 i)) (rep2Int g 0 j))
          (Vibe.Base.Q8.gMul (Vibe.Base.Q8.gConj (rep2Int g 1 i)) (rep2Int g 1 j))) := by
    rw [Vibe.Base.Q8.gToC_add, Vibe.Base.Q8.gToC_mul, Vibe.Base.Q8.gToC_mul,
      Vibe.Base.Q8.gToC_conj, Vibe.Base.Q8.gToC_conj]
    ring
  rw [hRHS, rep2Int_unit g i j]
  split_ifs with hij
  · subst hij
    simp [Vibe.Base.Q8.gToC]
  · simp [Vibe.Base.Q8.gToC, hij]

/-- Unit determinant `(rep2 g).det = 1` for every `g : Fin 24`. -/
-- [helper]
theorem rep2_det_one (g : Fin 24) : (rep2 g).det = 1 := by
  rw [Matrix.det_fin_two]
  simp only [rep2, Matrix.of_apply]
  have hDet :
      (1 / 2 : ℂ) * Vibe.Base.Q8.gToC (rep2Int g 0 0) *
        ((1 / 2 : ℂ) * Vibe.Base.Q8.gToC (rep2Int g 1 1)) -
      (1 / 2 : ℂ) * Vibe.Base.Q8.gToC (rep2Int g 0 1) *
        ((1 / 2 : ℂ) * Vibe.Base.Q8.gToC (rep2Int g 1 0)) =
      (1 / 4 : ℂ) * Vibe.Base.Q8.gToC
        (Vibe.Base.Q8.gSub
          (Vibe.Base.Q8.gMul (rep2Int g 0 0) (rep2Int g 1 1))
          (Vibe.Base.Q8.gMul (rep2Int g 0 1) (rep2Int g 1 0))) := by
    rw [Vibe.Base.Q8.gToC_sub, Vibe.Base.Q8.gToC_mul, Vibe.Base.Q8.gToC_mul]
    ring
  rw [hDet, rep2Int_det g]
  simp [Vibe.Base.Q8.gToC]

/-- Every spinor matrix `rep2 g` lies in Mathlib's `Matrix.specialUnitaryGroup (Fin 2) ℂ`. -/
-- [helper]
theorem rep2_mem_specialUnitaryGroup (g : Fin 24) :
    rep2 g ∈ Matrix.specialUnitaryGroup (Fin 2) ℂ :=
  Matrix.mem_specialUnitaryGroup_iff.mpr ⟨rep2_unitary g, rep2_det_one g⟩

/-- Trace of `rep2 g` equals the spinor character `char2T 4 (sl23ClassOf g)`. -/
-- [helper]
theorem rep2_trace (g : Fin 24) : Matrix.trace (rep2 g) = char2T 4 (sl23ClassOf g) := by
  have hEval : Matrix.trace (rep2 g) =
      (1 / 2 : ℂ) * Vibe.Base.Q8.gToC (Vibe.Base.Q8.gAdd (rep2Int g 0 0) (rep2Int g 1 1)) := by
    simp only [Matrix.trace, Matrix.diag, Fin.sum_univ_two, rep2, Matrix.of_apply]
    rw [Vibe.Base.Q8.gToC_add]
    ring
  rw [hEval, rep2Int_trace g]
  generalize sl23ClassOf g = c
  fin_cases c <;> simp [char2T, Vibe.Base.Q8.gToC] <;> norm_num

/-! ## Section 3: 24-Element Hurwitz Quaternion Units (`Quat2`, `2 q ∈ ℤ^4`) -/

/-- Exact doubled integer quaternion `2 q = (a, b, c, d) ∈ ℤ^4` representing
    `(a + b i + c j + d k) / 2`. Hurwitz integers have uniform mod-2 parity. -/
structure Quat2 where
  a : ℤ
  b : ℤ
  c : ℤ
  d : ℤ
  deriving DecidableEq, Repr

/-- Multiplicative identity `1 = (2, 0, 0, 0) / 2` in `Quat2`. -/
def quat2One : Quat2 :=
  ⟨2, 0, 0, 0⟩

/-- Additive negation `-q` in `Quat2`. -/
def quat2Neg (x : Quat2) : Quat2 :=
  ⟨-x.a, -x.b, -x.c, -x.d⟩

/-- Quaternion conjugation `conj(a + bi + cj + dk)/2 = (a - bi - cj - dk)/2`. -/
def quat2Conj (x : Quat2) : Quat2 :=
  ⟨x.a, -x.b, -x.c, -x.d⟩

/-- Doubled Euclidean inner product `4 (x · y)` on `Quat2`. -/
def quat2Dot (x y : Quat2) : ℤ :=
  x.a * y.a + x.b * y.b + x.c * y.c + x.d * y.d

/-- Scaled squared norm `4 |q|^2 = a^2 + b^2 + c^2 + d^2` (equals `4` for Hurwitz units). -/
def quat2Norm4 (x : Quat2) : ℤ :=
  quat2Dot x x

/-- Unnormalized integer Hamilton product `(2 x) * (2 y) = 4 (x y)` in `ℤ^4`. -/
def quat2RawMul (x y : Quat2) : Quat2 :=
  ⟨x.a * y.a - x.b * y.b - x.c * y.c - x.d * y.d,
   x.a * y.b + x.b * y.a + x.c * y.d - x.d * y.c,
   x.a * y.c - x.b * y.d + x.c * y.a + x.d * y.b,
   x.a * y.d + x.b * y.c - x.c * y.b + x.d * y.a⟩

/-- Parity check asserting all four coordinates of a `Quat2` are even (exact division by 2). -/
def quat2IsEven (x : Quat2) : Bool :=
  decide (x.a % 2 = 0 ∧ x.b % 2 = 0 ∧ x.c % 2 = 0 ∧ x.d % 2 = 0)

/-- Exact Hurwitz multiplication `2 (x y) = ((2 x)(2 y)) / 2`. -/
def quat2Mul (x y : Quat2) : Quat2 :=
  let r := quat2RawMul x y
  ⟨r.a / 2, r.b / 2, r.c / 2, r.d / 2⟩

/-- Half-integer order-6 generator `h = (1 + i + j + k) / 2` (`h^3 = -1`). -/
def quat2HGen : Quat2 :=
  ⟨1, 1, 1, 1⟩

/-- Axial unit `i = (0, 2, 0, 0) / 2`. -/
def quat2QI : Quat2 :=
  ⟨0, 2, 0, 0⟩

/-- Axial unit `j = (0, 0, 2, 0) / 2`. -/
def quat2QJ : Quat2 :=
  ⟨0, 0, 2, 0⟩

/-- Axial unit `k = (0, 0, 0, 2) / 2`. -/
def quat2QK : Quat2 :=
  ⟨0, 0, 0, 2⟩

/-- Conjugation `h * x * conj(h)` cycling `i ↦ j ↦ k ↦ i`. -/
def quat2ConjByH (x : Quat2) : Quat2 :=
  quat2Mul (quat2Mul quat2HGen x) (quat2Conj quat2HGen)

/-- The 8 axial quaternion units `Q_8 = {±1, ±i, ±j, ±k}` doubled to `±2 e_μ`. -/
def q8UnitsList : List Quat2 :=
  [ ⟨ 2, 0, 0, 0⟩, ⟨-2, 0, 0, 0⟩, ⟨0,  2, 0, 0⟩, ⟨0, -2, 0, 0⟩,
    ⟨ 0, 0, 2, 0⟩, ⟨ 0, 0,-2, 0⟩, ⟨0,  0, 0, 2⟩, ⟨0,  0, 0,-2⟩ ]

/-- The 16 balanced half-integer Hurwitz units `(±1 ± i ± j ± k) / 2`. -/
def halfUnits2TList : List Quat2 :=
  [ ⟨ 1, 1, 1, 1⟩, ⟨ 1, 1, 1,-1⟩, ⟨ 1, 1,-1, 1⟩, ⟨ 1, 1,-1,-1⟩,
    ⟨ 1,-1, 1, 1⟩, ⟨ 1,-1, 1,-1⟩, ⟨ 1,-1,-1, 1⟩, ⟨ 1,-1,-1,-1⟩,
    ⟨-1, 1, 1, 1⟩, ⟨-1, 1, 1,-1⟩, ⟨-1, 1,-1, 1⟩, ⟨-1, 1,-1,-1⟩,
    ⟨-1,-1, 1, 1⟩, ⟨-1,-1, 1,-1⟩, ⟨-1,-1,-1, 1⟩, ⟨-1,-1,-1,-1⟩ ]

/-- Full 24-element binary tetrahedral Hurwitz unit list `2T = Q_8 ∪ (2T \ Q_8)`. -/
def hurwitz2TList : List Quat2 :=
  q8UnitsList ++ halfUnits2TList

/-- Exact Boolean predicate characterizing the 24 Hurwitz units: `4 |q|^2 = 4` with uniform
    mod-2 parity across all four coordinates. -/
def isHurwitz2T (q : Quat2) : Bool :=
  decide (quat2Norm4 q = 4 ∧ q.a % 2 = q.b % 2 ∧ q.b % 2 = q.c % 2 ∧ q.c % 2 = q.d % 2)

/-- Exact `Fin 24` indexing of the 24 Hurwitz units matching `hurwitz2TList`. -/
def hurwitz2T (i : Fin 24) : Quat2 :=
  match i.val with
  |  0 => ⟨ 2,  0,  0,  0⟩
  |  1 => ⟨-2,  0,  0,  0⟩
  |  2 => ⟨ 0,  2,  0,  0⟩
  |  3 => ⟨ 0, -2,  0,  0⟩
  |  4 => ⟨ 0,  0,  2,  0⟩
  |  5 => ⟨ 0,  0, -2,  0⟩
  |  6 => ⟨ 0,  0,  0,  2⟩
  |  7 => ⟨ 0,  0,  0, -2⟩
  |  8 => ⟨ 1,  1,  1,  1⟩
  |  9 => ⟨ 1,  1,  1, -1⟩
  | 10 => ⟨ 1,  1, -1,  1⟩
  | 11 => ⟨ 1,  1, -1, -1⟩
  | 12 => ⟨ 1, -1,  1,  1⟩
  | 13 => ⟨ 1, -1,  1, -1⟩
  | 14 => ⟨ 1, -1, -1,  1⟩
  | 15 => ⟨ 1, -1, -1, -1⟩
  | 16 => ⟨-1,  1,  1,  1⟩
  | 17 => ⟨-1,  1,  1, -1⟩
  | 18 => ⟨-1,  1, -1,  1⟩
  | 19 => ⟨-1,  1, -1, -1⟩
  | 20 => ⟨-1, -1,  1,  1⟩
  | 21 => ⟨-1, -1,  1, -1⟩
  | 22 => ⟨-1, -1, -1,  1⟩
  |  _ => ⟨-1, -1, -1, -1⟩

private theorem forall_mem_hurwitz2T {p : Quat2 → Prop} [DecidablePred p]
    (h : hurwitz2TList.all (fun x => decide (p x)) = true) :
    ∀ x ∈ hurwitz2TList, p x :=
  fun x hx => of_decide_eq_true (List.all_eq_true.mp h x hx)

private theorem forall2_mem_hurwitz2T {p : Quat2 → Quat2 → Prop} [∀ x y, Decidable (p x y)]
    (h : hurwitz2TList.all (fun x => hurwitz2TList.all (fun y => decide (p x y))) = true) :
    ∀ x ∈ hurwitz2TList, ∀ y ∈ hurwitz2TList, p x y :=
  fun x hx y hy => of_decide_eq_true (List.all_eq_true.mp (List.all_eq_true.mp h x hx) y hy)

private theorem quat2RawMul_assoc (x y z : Quat2) :
    quat2RawMul (quat2RawMul x y) z = quat2RawMul x (quat2RawMul y z) := by
  cases x
  cases y
  cases z
  simp only [quat2RawMul, Quat2.mk.injEq]
  exact ⟨by ring, by ring, by ring, by ring⟩

private theorem hurwitz2T_inj_dec : ∀ i j : Fin 24, hurwitz2T i = hurwitz2T j → i = j := by
  decide

private theorem int_sq_le_four_bounds {x : ℤ} (h : x * x ≤ 4) : -2 ≤ x ∧ x ≤ 2 := by
  refine ⟨?_, ?_⟩
  · by_contra hlt
    have hx : x ≤ -3 := by omega
    have h0 : 0 ≤ (x + 3) * (x + 3) := mul_self_nonneg (x + 3)
    have h1 : (x + 3) * (x + 3) = x * x + 6 * x + 9 := by ring
    linarith
  · by_contra hlt
    have hx : 3 ≤ x := by omega
    have h0 : 0 ≤ (x - 3) * (x - 3) := mul_self_nonneg (x - 3)
    have h1 : (x - 3) * (x - 3) = x * x - 6 * x + 9 := by ring
    linarith

private theorem int_eq_zero_of_sq_le_zero {x : ℤ} (h : x * x ≤ 0) : x = 0 := by
  have h0 : 0 ≤ x * x := mul_self_nonneg x
  have heq : x * x = 0 := by linarith
  rcases mul_eq_zero.mp heq with hzero | hzero <;> exact hzero

/-- `hurwitz2TList` has exact length `24`. -/
-- [helper]
theorem hurwitz2TList_length : hurwitz2TList.length = 24 := rfl

/-- `hurwitz2TList` coincides with `(List.finRange 24).map hurwitz2T`. -/
-- [helper]
theorem hurwitz2TList_eq_map : hurwitz2TList = (List.finRange 24).map hurwitz2T := by
  decide

/-- The `Fin 24` indexing `hurwitz2T` is injective. -/
-- [helper]
theorem hurwitz2T_inj : Function.Injective hurwitz2T :=
  fun i j hij => hurwitz2T_inj_dec i j hij

/-- All 24 entries of `hurwitz2TList` are pairwise distinct (`Nodup`). -/
-- [helper]
theorem hurwitz2TList_nodup : hurwitz2TList.Nodup := by
  rw [hurwitz2TList_eq_map]
  exact (List.nodup_finRange 24).map hurwitz2T_inj

/-- Every indexed element `hurwitz2T i` belongs to `hurwitz2TList`. -/
-- [helper]
theorem hurwitz2T_mem (i : Fin 24) : hurwitz2T i ∈ hurwitz2TList := by
  rw [hurwitz2TList_eq_map]
  exact List.mem_map_of_mem (List.mem_finRange i)

/-- Every member of `hurwitz2TList` has an index `i : Fin 24` with `hurwitz2T i = q`. -/
-- [helper]
theorem hurwitz2T_idx_exists (q : Quat2) (hq : q ∈ hurwitz2TList) :
    ∃ i : Fin 24, hurwitz2T i = q := by
  rw [hurwitz2TList_eq_map, List.mem_map] at hq
  obtain ⟨i, _, hi⟩ := hq
  exact ⟨i, hi⟩

/-- `isHurwitz2T q = true` holds if and only if `q ∈ hurwitz2TList`. -/
-- [helper]
theorem isHurwitz2T_iff_mem (q : Quat2) : isHurwitz2T q = true ↔ q ∈ hurwitz2TList := by
  constructor
  · intro h
    cases q with
    | mk a b c d =>
      unfold isHurwitz2T quat2Norm4 quat2Dot at h
      have ⟨hNorm, hab, hbc, hcd⟩ := of_decide_eq_true h
      dsimp only at hNorm hab hbc hcd
      have haB := int_sq_le_four_bounds (x := a)
        (by linarith [mul_self_nonneg b, mul_self_nonneg c, mul_self_nonneg d])
      have hbB := int_sq_le_four_bounds (x := b)
        (by linarith [mul_self_nonneg a, mul_self_nonneg c, mul_self_nonneg d])
      have hcB := int_sq_le_four_bounds (x := c)
        (by linarith [mul_self_nonneg a, mul_self_nonneg b, mul_self_nonneg d])
      have hdB := int_sq_le_four_bounds (x := d)
        (by linarith [mul_self_nonneg a, mul_self_nonneg b, mul_self_nonneg c])
      by_cases hEven : a % 2 = 0
      · have haCases : a = -2 ∨ a = 0 ∨ a = 2 := by omega
        rcases haCases with rfl | rfl | rfl
        · have hb0 : b = 0 := int_eq_zero_of_sq_le_zero
            (by linarith [mul_self_nonneg c, mul_self_nonneg d])
          subst hb0
          have hc0 : c = 0 := int_eq_zero_of_sq_le_zero (by linarith [mul_self_nonneg d])
          subst hc0
          have hd0 : d = 0 := int_eq_zero_of_sq_le_zero (by linarith)
          subst hd0
          decide
        · have hbCases : b = -2 ∨ b = 0 ∨ b = 2 := by omega
          rcases hbCases with rfl | rfl | rfl
          · have hc0 : c = 0 := int_eq_zero_of_sq_le_zero (by linarith [mul_self_nonneg d])
            subst hc0
            have hd0 : d = 0 := int_eq_zero_of_sq_le_zero (by linarith)
            subst hd0
            decide
          · have hcCases : c = -2 ∨ c = 0 ∨ c = 2 := by omega
            rcases hcCases with rfl | rfl | rfl
            · have hd0 : d = 0 := int_eq_zero_of_sq_le_zero (by linarith)
              subst hd0
              decide
            · have hdCases : d = -2 ∨ d = 0 ∨ d = 2 := by omega
              rcases hdCases with rfl | rfl | rfl
              · decide
              · linarith
              · decide
            · have hd0 : d = 0 := int_eq_zero_of_sq_le_zero (by linarith)
              subst hd0
              decide
          · have hc0 : c = 0 := int_eq_zero_of_sq_le_zero (by linarith [mul_self_nonneg d])
            subst hc0
            have hd0 : d = 0 := int_eq_zero_of_sq_le_zero (by linarith)
            subst hd0
            decide
        · have hb0 : b = 0 := int_eq_zero_of_sq_le_zero
            (by linarith [mul_self_nonneg c, mul_self_nonneg d])
          subst hb0
          have hc0 : c = 0 := int_eq_zero_of_sq_le_zero (by linarith [mul_self_nonneg d])
          subst hc0
          have hd0 : d = 0 := int_eq_zero_of_sq_le_zero (by linarith)
          subst hd0
          decide
      · have haCases : a = -1 ∨ a = 1 := by omega
        have hbCases : b = -1 ∨ b = 1 := by omega
        have hcCases : c = -1 ∨ c = 1 := by omega
        have hdCases : d = -1 ∨ d = 1 := by omega
        rcases haCases with rfl | rfl <;>
        rcases hbCases with rfl | rfl <;>
        rcases hcCases with rfl | rfl <;>
        rcases hdCases with rfl | rfl <;> decide
  · intro h
    have hall : ∀ x ∈ hurwitz2TList, isHurwitz2T x = true :=
      forall_mem_hurwitz2T (by decide)
    exact hall q h

/-- Identity `quat2One` belongs to `hurwitz2TList`. -/
-- [helper]
theorem hurwitz2T_one_mem : quat2One ∈ hurwitz2TList :=
  List.Mem.head _

/-- Every Hurwitz unit has scaled squared norm `quat2Norm4 q = 4`. -/
-- [helper]
theorem hurwitz2T_norm4 : ∀ q ∈ hurwitz2TList, quat2Norm4 q = 4 :=
  forall_mem_hurwitz2T (by decide)

/-- Every product of two Hurwitz units has exact even raw coordinates (zero mod-2 remainder). -/
-- [helper]
theorem hurwitz2T_mul_even :
    ∀ x ∈ hurwitz2TList, ∀ y ∈ hurwitz2TList, quat2IsEven (quat2RawMul x y) = true :=
  forall2_mem_hurwitz2T (by decide)

/-- Closure of `hurwitz2TList` under `quat2Mul`. -/
-- [helper]
theorem hurwitz2T_mul_mem :
    ∀ x ∈ hurwitz2TList, ∀ y ∈ hurwitz2TList, quat2Mul x y ∈ hurwitz2TList :=
  forall2_mem_hurwitz2T (by decide)

/-- Closure of `hurwitz2TList` under `quat2Conj`. -/
-- [helper]
theorem hurwitz2T_conj_mem : ∀ q ∈ hurwitz2TList, quat2Conj q ∈ hurwitz2TList :=
  forall_mem_hurwitz2T (by decide)

/-- Left identity law `quat2Mul quat2One q = q` on `hurwitz2TList`. -/
-- [helper]
theorem hurwitz2T_one_mul : ∀ q ∈ hurwitz2TList, quat2Mul quat2One q = q :=
  forall_mem_hurwitz2T (by decide)

/-- Right identity law `quat2Mul q quat2One = q` on `hurwitz2TList`. -/
-- [helper]
theorem hurwitz2T_mul_one : ∀ q ∈ hurwitz2TList, quat2Mul q quat2One = q :=
  forall_mem_hurwitz2T (by decide)

/-- Left inverse law `quat2Mul (quat2Conj q) q = quat2One` on `hurwitz2TList`. -/
-- [helper]
theorem hurwitz2T_inv_left : ∀ q ∈ hurwitz2TList, quat2Mul (quat2Conj q) q = quat2One :=
  forall_mem_hurwitz2T (by decide)

/-- Right inverse law `quat2Mul q (quat2Conj q) = quat2One` on `hurwitz2TList`. -/
-- [helper]
theorem hurwitz2T_inv_right : ∀ q ∈ hurwitz2TList, quat2Mul q (quat2Conj q) = quat2One :=
  forall_mem_hurwitz2T (by decide)

/-- Exact associativity of `quat2Mul` on `hurwitz2TList`. -/
-- [helper]
theorem hurwitz2T_mul_assoc (x y z : Quat2)
    (hx : x ∈ hurwitz2TList) (hy : y ∈ hurwitz2TList) (hz : z ∈ hurwitz2TList) :
    quat2Mul (quat2Mul x y) z = quat2Mul x (quat2Mul y z) := by
  have hEven : ∀ r : Quat2, quat2IsEven r = true →
      r = ⟨2 * (r.a / 2), 2 * (r.b / 2), 2 * (r.c / 2), 2 * (r.d / 2)⟩ := fun r hr => by
    cases r with
    | mk ra rb rc rd =>
      unfold quat2IsEven at hr
      have ⟨h1, h2, h3, h4⟩ := of_decide_eq_true hr
      dsimp only at h1 h2 h3 h4 ⊢
      simp only [Quat2.mk.injEq]
      exact ⟨by omega, by omega, by omega, by omega⟩
  have hD1 : quat2RawMul x y =
      ⟨2 * (quat2Mul x y).a, 2 * (quat2Mul x y).b,
       2 * (quat2Mul x y).c, 2 * (quat2Mul x y).d⟩ :=
    hEven (quat2RawMul x y) (hurwitz2T_mul_even x hx y hy)
  have hD2 : quat2RawMul y z =
      ⟨2 * (quat2Mul y z).a, 2 * (quat2Mul y z).b,
       2 * (quat2Mul y z).c, 2 * (quat2Mul y z).d⟩ :=
    hEven (quat2RawMul y z) (hurwitz2T_mul_even y hy z hz)
  have hL : ∀ p q : Quat2, quat2RawMul ⟨2 * p.a, 2 * p.b, 2 * p.c, 2 * p.d⟩ q =
      ⟨2 * (quat2RawMul p q).a, 2 * (quat2RawMul p q).b,
       2 * (quat2RawMul p q).c, 2 * (quat2RawMul p q).d⟩ := fun p q => by
    cases p
    cases q
    simp only [quat2RawMul, Quat2.mk.injEq]
    exact ⟨by ring, by ring, by ring, by ring⟩
  have hR : ∀ p q : Quat2, quat2RawMul p ⟨2 * q.a, 2 * q.b, 2 * q.c, 2 * q.d⟩ =
      ⟨2 * (quat2RawMul p q).a, 2 * (quat2RawMul p q).b,
       2 * (quat2RawMul p q).c, 2 * (quat2RawMul p q).d⟩ := fun p q => by
    cases p
    cases q
    simp only [quat2RawMul, Quat2.mk.injEq]
    exact ⟨by ring, by ring, by ring, by ring⟩
  have hEq := quat2RawMul_assoc x y z
  rw [hD1, hD2, hL, hR] at hEq
  simp only [Quat2.mk.injEq] at hEq
  rcases hEq with ⟨ha, hb, hc, hd⟩
  have hMk : ∀ p q : Quat2, p.a = q.a → p.b = q.b → p.c = q.c → p.d = q.d → p = q :=
    fun p q h1 h2 h3 h4 => by
      cases p
      cases q
      simp only [Quat2.mk.injEq]
      exact ⟨h1, h2, h3, h4⟩
  have hRaw : quat2RawMul (quat2Mul x y) z = quat2RawMul x (quat2Mul y z) :=
    hMk _ _ (by omega) (by omega) (by omega) (by omega)
  exact congrArg
    (fun r : Quat2 => ({ a := r.a / 2, b := r.b / 2, c := r.c / 2, d := r.d / 2 } : Quat2))
    hRaw

/-- Boolean closure of `isHurwitz2T` at `quat2One`. -/
-- [helper]
theorem isHurwitz2T_one : isHurwitz2T quat2One = true :=
  (isHurwitz2T_iff_mem quat2One).mpr hurwitz2T_one_mem

/-- Boolean closure of `isHurwitz2T` under `quat2Mul`. -/
-- [helper]
theorem isHurwitz2T_mul (x y : Quat2) (hx : isHurwitz2T x = true) (hy : isHurwitz2T y = true) :
    isHurwitz2T (quat2Mul x y) = true :=
  (isHurwitz2T_iff_mem _).mpr
    (hurwitz2T_mul_mem x ((isHurwitz2T_iff_mem x).mp hx) y ((isHurwitz2T_iff_mem y).mp hy))

/-- Boolean closure of `isHurwitz2T` under `quat2Conj`. -/
-- [helper]
theorem isHurwitz2T_conj (q : Quat2) (hq : isHurwitz2T q = true) :
    isHurwitz2T (quat2Conj q) = true :=
  (isHurwitz2T_iff_mem _).mpr (hurwitz2T_conj_mem q ((isHurwitz2T_iff_mem q).mp hq))

end BinaryTetrahedral
end Base
end Vibe
