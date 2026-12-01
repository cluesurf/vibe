module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Shared Gaussian-Integer & Quaternion Group `Q_8 < SU(2)` Base Module

Canonical exact arithmetic for Gaussian integers `ℤ[i]` (`ℤ × ℤ`), the 8-element non-Abelian
quaternion group `Q_8 = {±1, ±i, ±j, ±k}` on `Fin 8`, its faithful unitary `2 × 2` complex
representation `mat : Fin 8 → Matrix (Fin 2) (Fin 2) ℂ`, and reusable non-Abelian triangular
plaquette, square plaquette, and covariant matter-link gauge-invariance lemmas.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace Q8

open scoped Matrix

/-! ## Section 1: Exact Gaussian-Integer Arithmetic (`ℤ × ℤ`) -/

/-- Exact Gaussian-integer addition `(a, b) + (c, d) = (a + c, b + d)`. -/
def gAdd (x y : ℤ × ℤ) : ℤ × ℤ :=
  (x.1 + y.1, x.2 + y.2)

/-- Exact Gaussian-integer subtraction `(a, b) - (c, d) = (a - c, b - d)`. -/
def gSub (x y : ℤ × ℤ) : ℤ × ℤ :=
  (x.1 - y.1, x.2 - y.2)

/-- Exact Gaussian-integer multiplication `(a + b i)(c + d i)`. -/
def gMul (x y : ℤ × ℤ) : ℤ × ℤ :=
  (x.1 * y.1 - x.2 * y.2, x.1 * y.2 + x.2 * y.1)

/-- Exact Gaussian-integer conjugation `(a, b) ↦ (a, -b)`. -/
def gConj (x : ℤ × ℤ) : ℤ × ℤ :=
  (x.1, -x.2)

/-- Exact Gaussian-integer multiplication by `i`: `(a, b) ↦ (-b, a)`. -/
def gMulI (x : ℤ × ℤ) : ℤ × ℤ :=
  (-x.2, x.1)

/-- Exact Gaussian-integer scaling by `k : ℤ`. -/
def gScale (k : ℤ) (x : ℤ × ℤ) : ℤ × ℤ :=
  (k * x.1, k * x.2)

/-- Canonical embedding `ℤ × ℤ → ℂ`, `(a, b) ↦ a + b i`. -/
noncomputable def gToC (z : ℤ × ℤ) : ℂ :=
  (z.1 : ℂ) + (z.2 : ℂ) * Complex.I

/-- `gToC` preserves Gaussian-integer addition. -/
-- [helper]
theorem gToC_add (x y : ℤ × ℤ) : gToC (gAdd x y) = gToC x + gToC y := by
  simp only [gToC, gAdd, Int.cast_add]
  ring

/-- `gToC` preserves Gaussian-integer subtraction. -/
-- [helper]
theorem gToC_sub (x y : ℤ × ℤ) : gToC (gSub x y) = gToC x - gToC y := by
  simp only [gToC, gSub, Int.cast_sub]
  ring

/-- `gToC` preserves Gaussian-integer multiplication. -/
-- [helper]
theorem gToC_mul (x y : ℤ × ℤ) : gToC (gMul x y) = gToC x * gToC y := by
  simp only [gToC, gMul, Int.cast_sub, Int.cast_add, Int.cast_mul]
  linear_combination -(x.2 : ℂ) * (y.2 : ℂ) * Complex.I_sq

/-- `gToC` intertwines Gaussian-integer conjugation with `star` on `ℂ`. -/
-- [helper]
theorem gToC_conj (x : ℤ × ℤ) : gToC (gConj x) = star (gToC x) := by
  rw [Complex.star_def]
  apply Complex.ext <;> simp [gToC, gConj]

/-- `gToC` intertwines `gMulI` with multiplication by `Complex.I`. -/
-- [helper]
theorem gToC_mulI (x : ℤ × ℤ) : gToC (gMulI x) = Complex.I * gToC x := by
  apply Complex.ext <;> simp [gToC, gMulI]

/-- `gToC` intertwines integer scaling with multiplication by `(k : ℂ)`. -/
-- [helper]
theorem gToC_scale (k : ℤ) (x : ℤ × ℤ) : gToC (gScale k x) = (k : ℂ) * gToC x := by
  simp only [gToC, gScale, Int.cast_mul]
  ring

/-! ## Section 2: Exact `Q_8` Multiplication Table & Faithful `SU(2)` Matrix Representation -/

/-- Exact `Q_8 = {+1, -1, +i, -i, +j, -j, +k, -k}` multiplication table on `Fin 8`
    (`0 = +1, 1 = -1, 2 = +i, 3 = -i, 4 = +j, 5 = -j, 6 = +k, 7 = -k`). -/
def mul (g h : Fin 8) : Fin 8 :=
  let sg := g.val % 2
  let sh := h.val % 2
  let ag := g.val / 2
  let ah := h.val / 2
  let pair : ℕ × ℕ :=
    match ag, ah with
    | 0, b => (0, b)
    | a, 0 => (0, a)
    | 1, 1 => (1, 0)
    | 2, 2 => (1, 0)
    | 3, 3 => (1, 0)
    | 1, 2 => (0, 3)
    | 2, 3 => (0, 1)
    | 3, 1 => (0, 2)
    | 2, 1 => (1, 3)
    | 3, 2 => (1, 1)
    | _, _ => (1, 2)
  let s := (sg + sh + pair.1) % 2
  ⟨(2 * pair.2 + s) % 8, Nat.mod_lt _ (by decide)⟩

/-- Exact inverse map on `Q_8` (`±1` self-inverse, `(±i)⁻¹ = ∓i`, `(±j)⁻¹ = ∓j`, `(±k)⁻¹ = ∓k`). -/
def inv (g : Fin 8) : Fin 8 :=
  match g.val with
  | 0 => ⟨0, by decide⟩
  | 1 => ⟨1, by decide⟩
  | 2 => ⟨3, by decide⟩
  | 3 => ⟨2, by decide⟩
  | 4 => ⟨5, by decide⟩
  | 5 => ⟨4, by decide⟩
  | 6 => ⟨7, by decide⟩
  | _ => ⟨6, by decide⟩

/-- Gaussian-integer `2 × 2` matrix table for the faithful `SU(2)` representation of `Q_8`. -/
def matInt (g : Fin 8) (i j : Fin 2) : ℤ × ℤ :=
  match g.val, i.val, j.val with
  | 0, 0, 0 => (1, 0)
  | 0, 1, 1 => (1, 0)
  | 1, 0, 0 => (-1, 0)
  | 1, 1, 1 => (-1, 0)
  | 2, 0, 0 => (0, 1)
  | 2, 1, 1 => (0, -1)
  | 3, 0, 0 => (0, -1)
  | 3, 1, 1 => (0, 1)
  | 4, 0, 1 => (1, 0)
  | 4, 1, 0 => (-1, 0)
  | 5, 0, 1 => (-1, 0)
  | 5, 1, 0 => (1, 0)
  | 6, 0, 1 => (0, 1)
  | 6, 1, 0 => (0, 1)
  | 7, 0, 1 => (0, -1)
  | 7, 1, 0 => (0, -1)
  | _, _, _ => (0, 0)

/-- Faithful unitary `2 × 2` complex matrix representation of `Q_8 < SU(2)`. -/
noncomputable def mat (g : Fin 8) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => gToC (matInt g i j)

/-- Exact Gaussian-integer matrix multiplication closure for `matInt`. -/
-- [helper]
theorem matInt_mul : ∀ (g h : Fin 8) (i j : Fin 2),
    gAdd (gMul (matInt g i 0) (matInt h 0 j))
         (gMul (matInt g i 1) (matInt h 1 j)) =
      matInt (mul g h) i j := by
  decide

/-- Exact Gaussian-integer conjugate transpose identity for `matInt`. -/
-- [helper]
theorem matInt_adj : ∀ (g : Fin 8) (i j : Fin 2),
    gConj (matInt g j i) = matInt (inv g) i j := by
  decide

/-- Left inverse identity on `Q_8`. -/
-- [helper]
theorem matInt_inv_left : ∀ g : Fin 8, mul (inv g) g = 0 := by
  decide

/-- Right inverse identity on `Q_8`. -/
-- [helper]
theorem matInt_inv_right : ∀ g : Fin 8, mul g (inv g) = 0 := by
  decide

/-- Identity element `0 ∈ Q_8` maps to `1 : Matrix (Fin 2) (Fin 2) ℂ`. -/
-- [helper]
theorem mat_zero : mat 0 = (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [mat, matInt, gToC]

/-- Exact group homomorphism property `mat (mul g h) = mat g * mat h`. -/
-- [helper]
theorem mat_mul (g h : Fin 8) : mat (mul g h) = mat g * mat h := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_two]
  simp only [mat, Matrix.of_apply, ← gToC_mul, ← gToC_add, matInt_mul]

/-- Exact adjoint-inverse intertwining `(mat g)ᴴ = mat (inv g)`. -/
-- [helper]
theorem mat_conjTranspose (g : Fin 8) : (mat g)ᴴ = mat (inv g) := by
  ext i j
  simp only [Matrix.conjTranspose_apply, mat, Matrix.of_apply]
  rw [← gToC_conj, matInt_adj]

/-- Left unitarity `(mat g)ᴴ * mat g = 1`. -/
-- [helper]
theorem mat_unit_left (g : Fin 8) : (mat g)ᴴ * mat g = 1 := by
  rw [mat_conjTranspose, ← mat_mul, matInt_inv_left, mat_zero]

/-- Right unitarity `mat g * (mat g)ᴴ = 1`. -/
-- [helper]
theorem mat_unit_right (g : Fin 8) : mat g * (mat g)ᴴ = 1 := by
  rw [mat_conjTranspose, ← mat_mul, matInt_inv_right, mat_zero]

/-- Explicit non-Abelian witness `i * j ≠ j * i` in `mat`. -/
-- [helper]
theorem mat_nonabelian : mat 2 * mat 4 ≠ mat 4 * mat 2 := by
  intro hEq
  rw [← mat_mul, ← mat_mul] at hEq
  have hEntry := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => (M 0 1).im) hEq
  have hMul24 : mul 2 4 = 6 := by decide
  have hMul42 : mul 4 2 = 7 := by decide
  rw [hMul24, hMul42] at hEntry
  have h6 : (mat 6 0 1).im = 1 := by
    have hInt : matInt 6 0 1 = (0, 1) := rfl
    simp only [mat, Matrix.of_apply, hInt, gToC]
    simp
  have h7 : (mat 7 0 1).im = -1 := by
    have hInt : matInt 7 0 1 = (0, -1) := rfl
    simp only [mat, Matrix.of_apply, hInt, gToC]
    simp
  rw [h6, h7] at hEntry
  norm_num at hEntry

/-! ## Section 3: Non-Abelian Plaquette Wilson-Loop & Matter-Link Gauge Invariance -/

/-- Exact local `Q_8` gauge invariance of any triangular Wilson plaquette trace. -/
-- [helper]
theorem plaq3_trace_inv (g h k : Fin 8) (U1 U2 U3 : Matrix (Fin 2) (Fin 2) ℂ) :
    Matrix.trace
      ((mat g * U1 * (mat h)ᴴ) *
       (mat h * U2 * (mat k)ᴴ) *
       (mat k * U3 * (mat g)ᴴ)) =
    Matrix.trace (U1 * U2 * U3) := by
  have hProd :
      (mat g * U1 * (mat h)ᴴ) *
      (mat h * U2 * (mat k)ᴴ) *
      (mat k * U3 * (mat g)ᴴ) =
      mat g * (U1 * U2 * U3) * (mat g)ᴴ := by
    calc (mat g * U1 * (mat h)ᴴ) *
         (mat h * U2 * (mat k)ᴴ) *
         (mat k * U3 * (mat g)ᴴ)
        = mat g * U1 * ((mat h)ᴴ * mat h) * U2 *
          ((mat k)ᴴ * mat k) * U3 * (mat g)ᴴ := by
            simp only [Matrix.mul_assoc]
      _ = mat g * U1 * 1 * U2 * 1 * U3 * (mat g)ᴴ := by
            rw [mat_unit_left h, mat_unit_left k]
      _ = mat g * (U1 * U2 * U3) * (mat g)ᴴ := by
            simp only [Matrix.mul_one, Matrix.mul_assoc]
  rw [hProd, Matrix.trace_mul_comm]
  calc Matrix.trace ((mat g)ᴴ * (mat g * (U1 * U2 * U3)))
      = Matrix.trace (((mat g)ᴴ * mat g) * (U1 * U2 * U3)) := by
          simp only [Matrix.mul_assoc]
    _ = Matrix.trace (1 * (U1 * U2 * U3)) := by rw [mat_unit_left g]
    _ = Matrix.trace (U1 * U2 * U3) := by rw [Matrix.one_mul]

/-- Exact local `Q_8` gauge invariance of any square Wilson plaquette trace. -/
-- [helper]
theorem plaq4_trace_inv (g0 g1 g2 g3 : Fin 8) (U1 U2 U3 U4 : Matrix (Fin 2) (Fin 2) ℂ) :
    Matrix.trace
      ((mat g0 * U1 * (mat g1)ᴴ) *
       (mat g1 * U2 * (mat g2)ᴴ) *
       (mat g2 * U3 * (mat g3)ᴴ) *
       (mat g3 * U4 * (mat g0)ᴴ)) =
    Matrix.trace (U1 * U2 * U3 * U4) := by
  have hProd :
      (mat g0 * U1 * (mat g1)ᴴ) *
      (mat g1 * U2 * (mat g2)ᴴ) *
      (mat g2 * U3 * (mat g3)ᴴ) *
      (mat g3 * U4 * (mat g0)ᴴ) =
      mat g0 * (U1 * U2 * U3 * U4) * (mat g0)ᴴ := by
    calc (mat g0 * U1 * (mat g1)ᴴ) *
         (mat g1 * U2 * (mat g2)ᴴ) *
         (mat g2 * U3 * (mat g3)ᴴ) *
         (mat g3 * U4 * (mat g0)ᴴ)
        = mat g0 * U1 * ((mat g1)ᴴ * mat g1) * U2 *
          ((mat g2)ᴴ * mat g2) * U3 *
          ((mat g3)ᴴ * mat g3) * U4 * (mat g0)ᴴ := by
            simp only [Matrix.mul_assoc]
      _ = mat g0 * U1 * 1 * U2 * 1 * U3 * 1 * U4 * (mat g0)ᴴ := by
            rw [mat_unit_left g1, mat_unit_left g2, mat_unit_left g3]
      _ = mat g0 * (U1 * U2 * U3 * U4) * (mat g0)ᴴ := by
            simp only [Matrix.mul_one, Matrix.mul_assoc]
  rw [hProd, Matrix.trace_mul_comm]
  calc Matrix.trace ((mat g0)ᴴ * (mat g0 * (U1 * U2 * U3 * U4)))
      = Matrix.trace (((mat g0)ᴴ * mat g0) * (U1 * U2 * U3 * U4)) := by
          simp only [Matrix.mul_assoc]
    _ = Matrix.trace (1 * (U1 * U2 * U3 * U4)) := by rw [mat_unit_left g0]
    _ = Matrix.trace (U1 * U2 * U3 * U4) := by rw [Matrix.one_mul]

/-- Exact local `Q_8` gauge invariance of the covariant matter-link hopping bilinear. -/
-- [helper]
theorem matter_link_cov (gu gv : Fin 8) (Ue : Matrix (Fin 2) (Fin 2) ℂ)
    (psiU psiV : Matrix (Fin 2) (Fin 1) ℂ) :
    (mat gu * psiU)ᴴ * (mat gu * Ue * (mat gv)ᴴ) * (mat gv * psiV) =
      psiUᴴ * Ue * psiV := by
  rw [Matrix.conjTranspose_mul]
  calc psiUᴴ * (mat gu)ᴴ * (mat gu * Ue * (mat gv)ᴴ) * (mat gv * psiV)
      = psiUᴴ * ((mat gu)ᴴ * mat gu) * Ue * ((mat gv)ᴴ * mat gv) * psiV := by
          simp only [Matrix.mul_assoc]
    _ = psiUᴴ * (1 : Matrix (Fin 2) (Fin 2) ℂ) * Ue *
        (1 : Matrix (Fin 2) (Fin 2) ℂ) * psiV := by
          rw [mat_unit_left gu, mat_unit_left gv]
    _ = psiUᴴ * Ue * psiV := by
          simp only [Matrix.mul_one]

end Q8
end Base
end Vibe
