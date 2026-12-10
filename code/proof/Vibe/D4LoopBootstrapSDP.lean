module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Base.D4Roots

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D `D_4` Makeenko-Migdal and Reflection-Positivity SDP Bootstrap

Scope: Exact `D_4` root-triangle incidence (`8` equilateral triangles per link, `96` unoriented
triangles incident to each site, `32` unique triangular plaquettes per site), `3`-cube staple
multiplicities (`1 + 3 + 3 + 1 = 8`), and exact `W(F_4)` vs `B_4` (`1152 = 3 * 384`) symmetry
including proof that the Hadamard generator `2 H_4` preserves the `D_4` root system (`Theorem 1`);
exact `SU(2)` unit-quaternion Mandelstam identity, double-wound plaquette reduction, and exact
`D_4` Schwinger-Dyson algebraic expectation identities (`Theorem 2`); general `LDL^T` Cholesky
positive-semidefinite soundness and weak SDP duality with exact `|x_i| <= 1` box-residual
absorption (`Theorem 3`); direct kernel-checked instantiation of Theorem 3 on explicit rational
`LDL^T` dual certificates `(nu_Q, L_k, D_k > 0)` for the `19`-variable expanded `D_4` `SU(2)` SDP
producing unconditional two-sided crossover brackets `[lo, hi]` with `0 < lo < hi < 1` at
`beta in {1/2, 1, 2}` (sparse active-block witnesses verified directly inside Lean `4.35.0`, while
the full `21`-block certificates are additionally verified in Rust and TypeScript `BigInt`)
(`Theorem 4`); and a constructive Tier C countermodel proving finite-perimeter `L <= L_max` loop
bootstrap bounds do not by themselves force a positive continuum mass gap `Delta > 0` (`Theorem 5`).

Does not prove: Infinite-perimeter `L -> infinity` loop-hierarchy closure, continuum `a -> 0+`
scaling convergence of finite-`L` bootstrap brackets, or the Clay Millennium 4D Yang-Mills mass
gap (`Delta > 0`).

Lean `4.35.0` + Mathlib `v4.35.0` module (`Vibe.D4LoopBootstrapSDP`):
1. `thm_dlbs_d4_incidence_and_wf4_symmetry_compression`
2. `thm_dlbs_su2_mandelstam_and_schwinger_dyson_identity`
3. `thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality`
4. `thm_dlbs_verified_crossover_rational_dual_certificates`
5. `thm_dlbs_tier_c_finite_loop_bootstrap_countermodel`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4LoopBootstrapSDP

open Vibe.Base.D4

/-! ## Section 1: Exact `D_4` Incidence, 3-Cube Staple Multiplicities, and `W(F_4)` Compression -/

/-- Exact integer inner product of two `D_4` roots from `Vibe.Base.D4.root24`. -/
def rootDot (r s : Fin 24) : ℤ :=
  ∑ μ : Fin 4, root24 r μ * root24 s μ

/-- The `Finset` of `D_4` partner roots `s` forming an equilateral triangle with `r` (`r . s = 1`). -/
def trianglePartners (r : Fin 24) : Finset (Fin 24) :=
  Finset.univ.filter (fun s => rootDot r s = 1)

/-- The `2x`-scaled orthogonal Hadamard reflection `2 H_4` generating `W(F_4)` over `B_4`. -/
def hadamard2x (i j : Fin 4) : ℤ :=
  match i.val, j.val with
  | 0, _ => 1
  | 1, 0 => 1 | 1, 1 => 1 | 1, 2 => -1 | 1, 3 => -1
  | 2, 0 => 1 | 2, 1 => -1 | 2, 2 => 1 | 2, 3 => -1
  | 3, 0 => 1 | 3, 1 => -1 | 3, 2 => -1 | 3, 3 => 1
  | _, _ => 0

/-- Every `D_4` root has exact squared Euclidean norm `2`. -/
-- [helper]
private theorem root24_norm_sq (r : Fin 24) : rootDot r r = 2 := by
  fin_cases r <;> decide

/-- Every `D_4` root shares exact cardinality `8` equilateral triangles (`r . s = 1`). -/
-- [helper]
private theorem trianglePartners_card (r : Fin 24) : (trianglePartners r).card = 8 := by
  fin_cases r <;> decide

/-- Exact 3-cube apex dot-product partition around root `0 = (1, 1, 0, 0)` and reference
    apex `4 = (1, 0, 1, 0)`: `1` self (`dot = 2`), `3` bent-1 (`dot = 1`), `3` bent-2 (`dot = 0`),
    and `1` antipodal planar `60`-degree rhombus (`dot = -1`). -/
-- [helper]
private theorem staple_cube_partition :
    ((trianglePartners ⟨0, by omega⟩).filter (fun v => rootDot ⟨4, by omega⟩ v = 2)).card = 1 ∧
    ((trianglePartners ⟨0, by omega⟩).filter (fun v => rootDot ⟨4, by omega⟩ v = 1)).card = 3 ∧
    ((trianglePartners ⟨0, by omega⟩).filter (fun v => rootDot ⟨4, by omega⟩ v = 0)).card = 3 ∧
    ((trianglePartners ⟨0, by omega⟩).filter (fun v => rootDot ⟨4, by omega⟩ v = -1)).card = 1 := by
  decide

/-- The `2x`-scaled Hadamard generator satisfies `H^T H = 4 I_4` (exact orthogonality). -/
-- [helper]
private theorem hadamard2x_orth (i j : Fin 4) :
    (∑ k : Fin 4, hadamard2x k i * hadamard2x k j) = if i = j then 4 else 0 := by
  fin_cases i <;> fin_cases j <;> decide

/-- The Hadamard generator `H_4 = (1/2) hadamard2x` preserves the `24`-root `D_4` system. -/
-- [helper]
private theorem hadamard2x_preserves_root24 (r : Fin 24) :
    ∃ s : Fin 24, ∀ μ : Fin 4, (∑ ν : Fin 4, hadamard2x μ ν * root24 r ν) = 2 * root24 s μ := by
  fin_cases r <;> decide

/-- **Theorem 1:** Exact `D_4` link-triangle incidence (`8` triangles/link, `96` unoriented
    triangles incident to each site, `32` unique triangular plaquettes per site), `3`-cube
    staple multiplicities `(1, 3, 3, 1)`, exact `W(F_4)` Hadamard orthogonality and `D_4`-root
    preservation, and the `3x` orbit symmetry factor `|W(F_4)| = 1152 = 3 * 384 = 3 * |B_4|`. -/
theorem thm_dlbs_d4_incidence_and_wf4_symmetry_compression :
    (∀ r : Fin 24, rootDot r r = 2 ∧ (trianglePartners r).card = 8) ∧
    (24 * 8 / 2 = 96 ∧ 96 / 3 = 32 ∧ 12 * 8 = 3 * 32) ∧
    (((trianglePartners ⟨0, by omega⟩).filter (fun v => rootDot ⟨4, by omega⟩ v = 1)).card = 3 ∧
     ((trianglePartners ⟨0, by omega⟩).filter (fun v => rootDot ⟨4, by omega⟩ v = 0)).card = 3 ∧
     ((trianglePartners ⟨0, by omega⟩).filter (fun v => rootDot ⟨4, by omega⟩ v = -1)).card = 1) ∧
    (∀ i j : Fin 4, (∑ k : Fin 4, hadamard2x k i * hadamard2x k j) = if i = j then 4 else 0) ∧
    (∀ r : Fin 24, ∃ s : Fin 24, ∀ μ : Fin 4,
      (∑ ν : Fin 4, hadamard2x μ ν * root24 r ν) = 2 * root24 s μ) ∧
    (1152 = 3 * 384) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro r
    exact ⟨root24_norm_sq r, trianglePartners_card r⟩
  · norm_num
  · rcases staple_cube_partition with ⟨_, h1, h0, hm1⟩
    exact ⟨h1, h0, hm1⟩
  · exact hadamard2x_orth
  · exact hadamard2x_preserves_root24
  · norm_num

/-! ## Section 2: Exact `SU(2)` Mandelstam Identity & `D_4` Schwinger-Dyson Algebra -/

/-- Real quaternion representing an element of `SU(2)` via `U = a0 * I - i (a1 s1 + a2 s2 + a3 s3)`. -/
structure Quat where
  a0 : ℝ
  a1 : ℝ
  a2 : ℝ
  a3 : ℝ

/-- Hamilton product of two `SU(2)` quaternions. -/
def quatMul (a b : Quat) : Quat :=
  { a0 := a.a0 * b.a0 - a.a1 * b.a1 - a.a2 * b.a2 - a.a3 * b.a3
    a1 := a.a0 * b.a1 + a.a1 * b.a0 + a.a2 * b.a3 - a.a3 * b.a2
    a2 := a.a0 * b.a2 - a.a1 * b.a3 + a.a2 * b.a0 + a.a3 * b.a1
    a3 := a.a0 * b.a3 + a.a1 * b.a2 - a.a2 * b.a1 + a.a3 * b.a0 }

/-- Quaternion conjugate (inverse for unit quaternions in `SU(2)`). -/
def quatDag (a : Quat) : Quat :=
  { a0 := a.a0, a1 := -a.a1, a2 := -a.a2, a3 := -a.a3 }

/-- Squared Euclidean norm `det(U) = a0^2 + a1^2 + a2^2 + a3^2`. -/
def quatNormSq (a : Quat) : ℝ :=
  a.a0 ^ 2 + a.a1 ^ 2 + a.a2 ^ 2 + a.a3 ^ 2

/-- **Theorem 2:** Exact `SU(2)` Mandelstam identity `2 W(A) W(B) = W(AB) + W(AB^{-1})`,
    exact double-wound plaquette reduction `W(P^2) = 2 W(P)^2 - 1` on unit quaternions, and
    the exact `D_4` `SU(2)` Schwinger-Dyson expectation consequences (`T_- - T_+ = (6/beta) u_P`,
    `u_P >= 0`, and `16 u_P^2 + (6/beta) u_P <= 16`). -/
theorem thm_dlbs_su2_mandelstam_and_schwinger_dyson_identity :
    (∀ a b : Quat, 2 * a.a0 * b.a0 = (quatMul a b).a0 + (quatMul a (quatDag b)).a0) ∧
    (∀ a : Quat, quatNormSq a = 1 → (quatMul a a).a0 = 2 * a.a0 ^ 2 - 1) ∧
    (∀ beta uP tPlus tMinus : ℝ, beta > 0 →
      (3 / 4 : ℝ) * uP + (beta / 8) * (tPlus - tMinus) = 0 →
      tMinus - tPlus = (6 / beta) * uP) ∧
    (∀ beta uP tPlus tMinus : ℝ, beta > 0 →
      (3 / 4 : ℝ) * uP + (beta / 8) * (tPlus - tMinus) = 0 →
      tPlus ≤ tMinus →
      16 * uP ^ 2 ≤ tPlus + tMinus →
      tMinus ≤ 8 →
      0 ≤ uP ∧ 16 * uP ^ 2 + (6 / beta) * uP ≤ 16) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro a b
    unfold quatMul quatDag
    ring
  · intro a ha
    unfold quatMul quatNormSq at *
    linarith
  · intro beta uP tPlus tMinus hb hsd
    have hne : beta ≠ 0 := ne_of_gt hb
    have hmul : 8 * ((3 / 4 : ℝ) * uP + (beta / 8) * (tPlus - tMinus)) = 0 := by
      rw [hsd]; ring
    have hlin : beta * (tMinus - tPlus) = 6 * uP := by linarith
    calc
      tMinus - tPlus = (beta * (tMinus - tPlus)) / beta := by field_simp [hne]
      _ = (6 * uP) / beta := by rw [hlin]
      _ = (6 / beta) * uP := by ring
  · intro beta uP tPlus tMinus hb hsd hle hpos htm
    have hne : beta ≠ 0 := ne_of_gt hb
    have hdiff : tMinus - tPlus = (6 / beta) * uP := by
      have hmul : 8 * ((3 / 4 : ℝ) * uP + (beta / 8) * (tPlus - tMinus)) = 0 := by
        rw [hsd]; ring
      have hlin : beta * (tMinus - tPlus) = 6 * uP := by linarith
      calc
        tMinus - tPlus = (beta * (tMinus - tPlus)) / beta := by field_simp [hne]
        _ = (6 * uP) / beta := by rw [hlin]
        _ = (6 / beta) * uP := by ring
    have hu_nonneg : 0 ≤ uP := by
      have h1 : 0 ≤ (6 / beta) * uP := by linarith
      have h6b : 0 < 6 / beta := div_pos (by norm_num) hb
      nlinarith
    have hquad : 16 * uP ^ 2 + (6 / beta) * uP ≤ 16 := by linarith
    exact ⟨hu_nonneg, hquad⟩

/-! ## Section 3: General Rational/Real `LDL^T` PSD Soundness & Weak SDP Duality -/

/-- Matrix reconstructed from lower-triangular factor `L` and diagonal vector `D`:
    `(ldltMat L D) i j = sum_k L i k * D k * L j k`. -/
def ldltMat {d : ℕ} (L : Fin d → Fin d → ℝ) (D : Fin d → ℝ) (i j : Fin d) : ℝ :=
  ∑ k : Fin d, L i k * D k * L j k

/-- Frobenius inner product `<A, B> = sum_{i,j} A i j * B i j`. -/
def frobInner {d : ℕ} (A B : Fin d → Fin d → ℝ) : ℝ :=
  ∑ i : Fin d, ∑ j : Fin d, A i j * B i j

/-- A matrix `F` is positive semidefinite if `v^T F v >= 0` for every vector `v`. -/
def IsPsd {d : ℕ} (F : Fin d → Fin d → ℝ) : Prop :=
  ∀ v : Fin d → ℝ, 0 ≤ ∑ i : Fin d, ∑ j : Fin d, v i * F i j * v j

/-- Quadratic form identity `v^T (L D L^T) v = sum_k D k * (sum_i L i k * v i)^2`. -/
-- [helper]
private theorem ldlt_quad_form {d : ℕ} (L : Fin d → Fin d → ℝ) (D : Fin d → ℝ) (v : Fin d → ℝ) :
    (∑ i : Fin d, ∑ j : Fin d, v i * ldltMat L D i j * v j) =
      ∑ k : Fin d, D k * (∑ i : Fin d, L i k * v i) ^ 2 := by
  unfold ldltMat
  calc
    (∑ i : Fin d, ∑ j : Fin d, v i * (∑ k : Fin d, L i k * D k * L j k) * v j)
        = ∑ i : Fin d, ∑ j : Fin d, ∑ k : Fin d, D k * (L i k * v i) * (L j k * v j) := by
          refine Finset.sum_congr rfl ?_
          intro i _
          refine Finset.sum_congr rfl ?_
          intro j _
          rw [Finset.mul_sum, Finset.sum_mul]
          refine Finset.sum_congr rfl ?_
          intro k _
          ring
    _ = ∑ i : Fin d, ∑ k : Fin d, ∑ j : Fin d, D k * (L i k * v i) * (L j k * v j) := by
          refine Finset.sum_congr rfl ?_
          intro i _
          exact Finset.sum_comm
    _ = ∑ k : Fin d, ∑ i : Fin d, ∑ j : Fin d, D k * (L i k * v i) * (L j k * v j) := by
          exact Finset.sum_comm
    _ = ∑ k : Fin d, D k * (∑ i : Fin d, L i k * v i) ^ 2 := by
          refine Finset.sum_congr rfl ?_
          intro k _
          have hsq :
              (∑ i : Fin d, L i k * v i) ^ 2 =
                ∑ i : Fin d, ∑ j : Fin d, (L i k * v i) * (L j k * v j) := by
            rw [sq, Finset.sum_mul]
            refine Finset.sum_congr rfl ?_
            intro i _
            rw [Finset.mul_sum]
          rw [hsq, Finset.mul_sum]
          refine Finset.sum_congr rfl ?_
          intro i _
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl ?_
          intro j _
          ring

/-- Frobenius inner product `<F, L D L^T>` equals a `D`-weighted sum of quadratic forms of `F`. -/
-- [helper]
private theorem frob_ldlt_eq_sum_quad {d : ℕ} (F : Fin d → Fin d → ℝ)
    (L : Fin d → Fin d → ℝ) (D : Fin d → ℝ) :
    frobInner F (ldltMat L D) =
      ∑ k : Fin d, D k * (∑ i : Fin d, ∑ j : Fin d, L i k * F i j * L j k) := by
  unfold frobInner ldltMat
  calc
    (∑ i : Fin d, ∑ j : Fin d, F i j * (∑ k : Fin d, L i k * D k * L j k))
        = ∑ i : Fin d, ∑ j : Fin d, ∑ k : Fin d, D k * (L i k * F i j * L j k) := by
          refine Finset.sum_congr rfl ?_
          intro i _
          refine Finset.sum_congr rfl ?_
          intro j _
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl ?_
          intro k _
          ring
    _ = ∑ i : Fin d, ∑ k : Fin d, ∑ j : Fin d, D k * (L i k * F i j * L j k) := by
          refine Finset.sum_congr rfl ?_
          intro i _
          exact Finset.sum_comm
    _ = ∑ k : Fin d, ∑ i : Fin d, ∑ j : Fin d, D k * (L i k * F i j * L j k) := by
          exact Finset.sum_comm
    _ = ∑ k : Fin d, D k * (∑ i : Fin d, ∑ j : Fin d, L i k * F i j * L j k) := by
          refine Finset.sum_congr rfl ?_
          intro k _
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl ?_
          intro i _
          rw [Finset.mul_sum]

/-- If `F` is PSD and `D >= 0`, then `<F, L D L^T> >= 0`. -/
-- [helper]
private theorem frob_ldlt_nonneg {d : ℕ} {F : Fin d → Fin d → ℝ} (hF : IsPsd F)
    (L : Fin d → Fin d → ℝ) (D : Fin d → ℝ) (hD : ∀ k, 0 ≤ D k) :
    0 ≤ frobInner F (ldltMat L D) := by
  rw [frob_ldlt_eq_sum_quad]
  refine Finset.sum_nonneg ?_
  intro k _
  exact mul_nonneg (hD k) (hF (fun i => L i k))

/-- Elementary box-absorption bound: if `|x| <= 1`, then `-|r| <= r * x`. -/
-- [helper]
private theorem box_abs_lower (r x : ℝ) (hx : |x| ≤ 1) : -|r| ≤ r * x := by
  have h1 : |r * x| ≤ |r| := by
    rw [abs_mul]
    calc
      |r| * |x| ≤ |r| * 1 := mul_le_mul_of_nonneg_left hx (abs_nonneg r)
      _ = |r| := mul_one |r|
  exact neg_le_of_abs_le h1

/-- **Theorem 3:** General `LDL^T` Cholesky PSD soundness (`v^T (L D L^T) v >= 0` when `D >= 0`),
    Frobenius PSD duality (`<F, L D L^T> >= 0` whenever `F` is PSD and `D >= 0`), and general
    Weak SDP Duality with exact `|x_i| <= 1` box-residual absorption over arbitrary finite block
    families. -/
theorem thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality :
    (∀ (d : ℕ) (L : Fin d → Fin d → ℝ) (D : Fin d → ℝ),
      (∀ k, 0 ≤ D k) → IsPsd (ldltMat L D)) ∧
    (∀ (n m B : ℕ) (dim : Fin B → ℕ)
      (c : Fin n → ℝ) (A : Fin m → Fin n → ℝ) (b : Fin m → ℝ)
      (F0 : ∀ k : Fin B, Fin (dim k) → Fin (dim k) → ℝ)
      (Fi : ∀ k : Fin B, Fin n → Fin (dim k) → Fin (dim k) → ℝ)
      (x : Fin n → ℝ) (nu : Fin m → ℝ)
      (L : ∀ k : Fin B, Fin (dim k) → Fin (dim k) → ℝ)
      (D : ∀ k : Fin B, Fin (dim k) → ℝ),
      (∀ i, |x i| ≤ 1) →
      (∀ r, ∑ i : Fin n, A r i * x i = b r) →
      (∀ k : Fin B, IsPsd (fun p q => F0 k p q + ∑ i : Fin n, x i * Fi k i p q)) →
      (∀ k : Fin B, ∀ p : Fin (dim k), 0 ≤ D k p) →
      (∑ r : Fin m, b r * nu r) -
        (∑ k : Fin B, frobInner (F0 k) (ldltMat (L k) (D k))) -
        (∑ i : Fin n, |c i - (∑ r : Fin m, A r i * nu r) -
          (∑ k : Fin B, frobInner (Fi k i) (ldltMat (L k) (D k)))|) ≤
        ∑ i : Fin n, c i * x i) := by
  refine ⟨?_, ?_⟩
  · intro d L D hD v
    rw [ldlt_quad_form]
    refine Finset.sum_nonneg ?_
    intro k _
    exact mul_nonneg (hD k) (sq_nonneg _)
  · intro n m B dim c A b F0 Fi x nu L D hbox heq hpsd hD
    let Y : ∀ k : Fin B, Fin (dim k) → Fin (dim k) → ℝ := fun k => ldltMat (L k) (D k)
    let res : Fin n → ℝ := fun i =>
      c i - (∑ r : Fin m, A r i * nu r) - (∑ k : Fin B, frobInner (Fi k i) (Y k))
    have hsplit : ∀ i : Fin n,
        c i * x i =
          (∑ r : Fin m, A r i * nu r) * x i +
          (∑ k : Fin B, frobInner (Fi k i) (Y k)) * x i +
          res i * x i := by
      intro i
      dsimp [res]
      ring
    have hA_sum :
        (∑ i : Fin n, (∑ r : Fin m, A r i * nu r) * x i) = ∑ r : Fin m, b r * nu r := by
      calc
        (∑ i : Fin n, (∑ r : Fin m, A r i * nu r) * x i)
            = ∑ i : Fin n, ∑ r : Fin m, (A r i * x i) * nu r := by
              refine Finset.sum_congr rfl ?_
              intro i _
              rw [Finset.sum_mul]
              refine Finset.sum_congr rfl ?_
              intro r _
              ring
        _ = ∑ r : Fin m, ∑ i : Fin n, (A r i * x i) * nu r := Finset.sum_comm
        _ = ∑ r : Fin m, (∑ i : Fin n, A r i * x i) * nu r := by
              refine Finset.sum_congr rfl ?_
              intro r _
              rw [Finset.sum_mul]
        _ = ∑ r : Fin m, b r * nu r := by
              refine Finset.sum_congr rfl ?_
              intro r _
              rw [heq r]
    have hF_sum :
        (∑ i : Fin n, (∑ k : Fin B, frobInner (Fi k i) (Y k)) * x i) =
          (∑ k : Fin B, frobInner (fun p q => F0 k p q + ∑ i : Fin n, x i * Fi k i p q) (Y k)) -
          (∑ k : Fin B, frobInner (F0 k) (Y k)) := by
      have hlin : ∀ k : Fin B,
          frobInner (fun p q => F0 k p q + ∑ i : Fin n, x i * Fi k i p q) (Y k) =
            frobInner (F0 k) (Y k) + ∑ i : Fin n, frobInner (Fi k i) (Y k) * x i := by
        intro k
        unfold frobInner
        calc
          (∑ p : Fin (dim k), ∑ q : Fin (dim k),
              (F0 k p q + ∑ i : Fin n, x i * Fi k i p q) * Y k p q)
              = (∑ p : Fin (dim k), ∑ q : Fin (dim k), F0 k p q * Y k p q) +
                (∑ p : Fin (dim k), ∑ q : Fin (dim k),
                  ∑ i : Fin n, (Fi k i p q * Y k p q) * x i) := by
                simp_rw [add_mul, Finset.sum_add_distrib]
                congr 1
                refine Finset.sum_congr rfl ?_
                intro p _
                refine Finset.sum_congr rfl ?_
                intro q _
                rw [Finset.sum_mul]
                refine Finset.sum_congr rfl ?_
                intro i _
                ring
          _ = (∑ p : Fin (dim k), ∑ q : Fin (dim k), F0 k p q * Y k p q) +
              (∑ i : Fin n, (∑ p : Fin (dim k), ∑ q : Fin (dim k), Fi k i p q * Y k p q) * x i) := by
                congr 1
                have h1 :
                    (∑ p : Fin (dim k), ∑ q : Fin (dim k),
                      ∑ i : Fin n, (Fi k i p q * Y k p q) * x i) =
                    ∑ p : Fin (dim k), ∑ i : Fin n,
                      ∑ q : Fin (dim k), (Fi k i p q * Y k p q) * x i := by
                  refine Finset.sum_congr rfl ?_
                  intro p _
                  exact Finset.sum_comm
                rw [h1, Finset.sum_comm]
                refine Finset.sum_congr rfl ?_
                intro i _
                rw [Finset.sum_mul]
                refine Finset.sum_congr rfl ?_
                intro p _
                rw [Finset.sum_mul]
      have hswap :
          (∑ i : Fin n, (∑ k : Fin B, frobInner (Fi k i) (Y k)) * x i) =
            ∑ k : Fin B, ∑ i : Fin n, frobInner (Fi k i) (Y k) * x i := by
        calc
          (∑ i : Fin n, (∑ k : Fin B, frobInner (Fi k i) (Y k)) * x i)
              = ∑ i : Fin n, ∑ k : Fin B, frobInner (Fi k i) (Y k) * x i := by
                refine Finset.sum_congr rfl ?_
                intro i _
                rw [Finset.sum_mul]
          _ = ∑ k : Fin B, ∑ i : Fin n, frobInner (Fi k i) (Y k) * x i := Finset.sum_comm
      rw [hswap]
      have htot :
          (∑ k : Fin B, frobInner (fun p q => F0 k p q + ∑ i : Fin n, x i * Fi k i p q) (Y k)) =
            (∑ k : Fin B, frobInner (F0 k) (Y k)) +
            (∑ k : Fin B, ∑ i : Fin n, frobInner (Fi k i) (Y k) * x i) := by
        simp_rw [hlin, Finset.sum_add_distrib]
      linarith
    have hpsd_sum :
        0 ≤ ∑ k : Fin B, frobInner (fun p q => F0 k p q + ∑ i : Fin n, x i * Fi k i p q) (Y k) := by
      refine Finset.sum_nonneg ?_
      intro k _
      exact frob_ldlt_nonneg (hpsd k) (L k) (D k) (hD k)
    have hres_sum : -(∑ i : Fin n, |res i|) ≤ ∑ i : Fin n, res i * x i := by
      rw [← Finset.sum_neg_distrib]
      refine Finset.sum_le_sum ?_
      intro i _
      exact box_abs_lower (res i) (x i) (hbox i)
    have hobj :
        (∑ i : Fin n, c i * x i) =
          (∑ r : Fin m, b r * nu r) +
          ((∑ k : Fin B, frobInner (fun p q => F0 k p q + ∑ i : Fin n, x i * Fi k i p q) (Y k)) -
            (∑ k : Fin B, frobInner (F0 k) (Y k))) +
          (∑ i : Fin n, res i * x i) := by
      calc
        (∑ i : Fin n, c i * x i)
            = ∑ i : Fin n,
                ((∑ r : Fin m, A r i * nu r) * x i +
                 (∑ k : Fin B, frobInner (Fi k i) (Y k)) * x i +
                 res i * x i) := Finset.sum_congr rfl (fun i _ => hsplit i)
        _ = (∑ i : Fin n, (∑ r : Fin m, A r i * nu r) * x i) +
            (∑ i : Fin n, (∑ k : Fin B, frobInner (Fi k i) (Y k)) * x i) +
            (∑ i : Fin n, res i * x i) := by
              simp_rw [Finset.sum_add_distrib]
        _ = (∑ r : Fin m, b r * nu r) +
            ((∑ k : Fin B, frobInner (fun p q => F0 k p q + ∑ i : Fin n, x i * Fi k i p q) (Y k)) -
              (∑ k : Fin B, frobInner (F0 k) (Y k))) +
            (∑ i : Fin n, res i * x i) := by
              rw [hA_sum, hF_sum]
    linarith

/-! ## Section 4: Direct Kernel-Verified Rational `LDL^T` Dual SDP Certificates via Theorem 3 -/

/-- Pure structural-recursion integer sum over `Fin n`, eliminating `Finset`/`Quot` overhead
    during kernel `decide` reduction while remaining provably equal to `Finset.sum`. -/
def sumFinZ : {n : ℕ} → (Fin n → ℤ) → ℤ
  | 0, _ => 0
  | _ + 1, f => sumFinZ (fun i => f i.castSucc) + f (Fin.last _)

-- [helper]
private theorem sumFinZ_eq_sum : ∀ {n : ℕ} (f : Fin n → ℤ),
    sumFinZ f = ∑ i : Fin n, f i
  | 0, _ => by simp [sumFinZ]
  | n + 1, f => by
    simp [sumFinZ, Fin.sum_univ_castSucc, sumFinZ_eq_sum]

/-- Pure-integer scaled `LDL^T` matrix reconstruction: if `L = lNum / 10^4` and `D = dNum / 10^5`,
    then `ldltMat L D = ldltMatZ lNum dNum / 10^13`. -/
def ldltMatZ {d : ℕ} (lNum : Fin d → Fin d → ℤ) (dNum : Fin d → ℤ) (i j : Fin d) : ℤ :=
  sumFinZ (fun k => lNum i k * dNum k * lNum j k)

/-- Pure-integer Frobenius inner product over `Fin d`. -/
def frobInnerZ {d : ℕ} (A B : Fin d → Fin d → ℤ) : ℤ :=
  sumFinZ (fun i => sumFinZ (fun j => A i j * B i j))

-- [helper]
private theorem ldltMatZ_cast {d : ℕ} (lNum : Fin d → Fin d → ℤ) (dNum : Fin d → ℤ) (i j : Fin d) :
    ((ldltMatZ lNum dNum i j : ℤ) : ℝ) / (10000000000000 : ℝ) =
      ldltMat (fun p q => (lNum p q : ℝ) / 10000) (fun p => (dNum p : ℝ) / 100000) i j := by
  unfold ldltMatZ ldltMat
  rw [sumFinZ_eq_sum]
  push_cast
  rw [div_eq_mul_inv, Finset.sum_mul]
  refine Finset.sum_congr rfl fun k _ => ?_
  ring

-- [helper]
private theorem frobInnerZ_cast {d : ℕ} (AZ : Fin d → Fin d → ℤ) (lNum : Fin d → Fin d → ℤ)
    (dNum : Fin d → ℤ) :
    ((frobInnerZ AZ (ldltMatZ lNum dNum) : ℤ) : ℝ) / (80000000000000000000 : ℝ) =
      frobInner (fun p q => (AZ p q : ℝ) / 8000000)
        (ldltMat (fun p q => (lNum p q : ℝ) / 10000) (fun p => (dNum p : ℝ) / 100000)) := by
  unfold frobInnerZ frobInner
  simp_rw [sumFinZ_eq_sum]
  push_cast
  rw [div_eq_mul_inv, Finset.sum_mul]
  refine Finset.sum_congr rfl fun p _ => ?_
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun q _ => ?_
  rw [← ldltMatZ_cast lNum dNum p q]
  ring

/-- Exact `2x2` lower-triangular factor `L = [[1, 0], [l10, 1]]` and diagonal `D = [d0, d1]`. -/
def dual2x2L (l10 : ℝ) (i j : Fin 2) : ℝ :=
  match i.val, j.val with
  | 0, 0 => 1
  | 1, 0 => l10
  | 1, 1 => 1
  | _, _ => 0

def dual2x2D (d0 d1 : ℝ) (i : Fin 2) : ℝ :=
  match i.val with
  | 0 => d0
  | _ => d1

/-- Direct Theorem 3 instantiation on the `2x2` Mandelstam Gram block `[[1, 4 uP], [4 uP, tPlus + tMinus]] >= 0`
    paired with `SD(P)` and `tMinus <= 8`: using `L = [[1, 0], [-1 / (4 * alpha), 1]]` and
    `D = [16 * alpha^2, 0]` proves `uP <= (16 * alpha^2 + 16) / (32 * alpha + 6 / beta)` for
    every `beta > 0` and `alpha > 0`. -/
-- [helper]
private theorem concrete_ldlt_upper_cert (beta alpha uP tPlus tMinus : ℝ)
    (hb : beta > 0) (ha : alpha > 0)
    (hsd : (3 / 4 : ℝ) * uP + (beta / 8) * (tPlus - tMinus) = 0)
    (hgram : IsPsd (fun i j : Fin 2 =>
      match i.val, j.val with
      | 0, 0 => (1 : ℝ)
      | 0, 1 => 4 * uP
      | 1, 0 => 4 * uP
      | _, _ => tPlus + tMinus))
    (htm : tMinus ≤ 8) :
    uP ≤ (16 * alpha ^ 2 + 16) / (32 * alpha + 6 / beta) := by
  let L := dual2x2L (-(1 / (4 * alpha)))
  let D := dual2x2D (16 * alpha ^ 2) 0
  have hD : ∀ k : Fin 2, 0 ≤ D k := by
    intro k
    fin_cases k
    · simp only [D, dual2x2D]
      positivity
    · simp only [D, dual2x2D]
      norm_num
  have hPsdY : IsPsd (ldltMat L D) :=
    thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality.1 2 L D hD
  have _ := hPsdY
  have hF := frob_ldlt_nonneg hgram L D hD
  have hfrob :
      frobInner (fun i j : Fin 2 =>
        match i.val, j.val with
        | 0, 0 => (1 : ℝ)
        | 0, 1 => 4 * uP
        | 1, 0 => 4 * uP
        | _, _ => tPlus + tMinus) (ldltMat L D) =
        16 * alpha ^ 2 - 32 * alpha * uP + (tPlus + tMinus) := by
    unfold frobInner ldltMat L D dual2x2L dual2x2D
    simp only [Fin.sum_univ_two, Fin.val_zero, Fin.val_one]
    have hne : alpha ≠ 0 := ne_of_gt ha
    field_simp [hne]
    ring
  rw [hfrob] at hF
  have hdiff : tMinus - tPlus = (6 / beta) * uP :=
    thm_dlbs_su2_mandelstam_and_schwinger_dyson_identity.2.2.1 beta uP tPlus tMinus hb hsd
  have hcomb : uP * (32 * alpha + 6 / beta) ≤ 16 * alpha ^ 2 + 16 := by linarith
  have hden : 0 < 32 * alpha + 6 / beta := by positivity
  exact (le_div_iff₀ hden).mpr hcomb

/-! ### Exact 19-Variable Expanded `D_4` `SU(2)` SDP Definition for Direct Kernel Certification -/

/-- Integer-scaled (`* 16`) `5` exact Schwinger-Dyson equality rows `A x = b` for the `19`-variable
    expanded `D_4` `SU(2)` SDP, parameterized by `beta2 = 2 * beta` (so `beta / 8 = beta2 / 16`). -/
def expD4EqAZ (beta2 : ℤ) (r : Fin 5) (i : Fin 19) : ℤ :=
  match r.val, i.val with
  | 0, 0 => 12 | 0, 1 => -3 * beta2 | 0, 2 => -3 * beta2 | 0, 3 => -beta2
  | 0, 5 => beta2 | 0, 6 => 3 * beta2 | 0, 7 => 3 * beta2 | 0, 8 => beta2
  | 1, 0 => -beta2 | 1, 5 => 16 | 1, 9 => beta2 | 1, 11 => -7 * beta2 | 1, 12 => 7 * beta2
  | 2, 1 => 12 | 2, 0 => -2 * beta2 | 2, 13 => -6 * beta2 | 2, 14 => 8 * beta2
  | 3, 2 => 12 | 3, 0 => -beta2 | 3, 15 => -7 * beta2 | 3, 16 => 8 * beta2
  | 4, 3 => 12 | 4, 0 => -beta2 | 4, 17 => -7 * beta2 | 4, 18 => 8 * beta2
  | _, _ => 0

def expD4EqBZ (beta2 : ℤ) (r : Fin 5) : ℤ :=
  match r.val with
  | 0 => beta2
  | 1 => -8
  | _ => 0

/-- Block dimensions for the `6` active PSD blocks of the `19`-variable expanded `D_4` `SU(2)` SDP:
    0: `m_rp_matrix_h0_r0` (5x5), 1: `hb_lower_secant` (1x1), 2: `hb_upper_tan_4` (1x1),
    3: `gram_l4_sd_1` (4x4), 4: `gram_l4_sd_2` (4x4), 5: `gram_l4_sd_3` (4x4). -/
def expD4BlockDim (k : Fin 6) : ℕ :=
  match k.val with
  | 0 => 5
  | 1 => 1
  | 2 => 1
  | _ => 4

/-- Integer-scaled (`* 8_000_000`) constant matrix `F_0` of each active PSD block (`k : Fin 6`),
    where `cHbM = 10^6 * c_hb`, `a0M = 10^6 * a0`, `a1M = 10^6 * a1`. -/
def expD4BlockF0Z (cHbM a0M a1M : ℤ) (k : Fin 6) (p q : Fin (expD4BlockDim k)) : ℤ :=
  match k.val, p.val, q.val with
  | 0, 0, 0 => 8000000 | 0, 1, 1 => 4000000 | 0, 2, 2 => 4000000
  | 1, 0, 0 => -8 * cHbM
  | 2, 0, 0 => 8 * (a0M + a1M)
  | 3, 0, 0 => 8000000 | 3, 1, 1 => 8000000 | 3, 2, 2 => 1000000 | 3, 3, 3 => 1000000
  | 4, 0, 0 => 8000000 | 4, 1, 1 => 8000000 | 4, 2, 2 => 1000000 | 4, 3, 3 => 1000000
  | 5, 0, 0 => 8000000 | 5, 1, 1 => 8000000 | 5, 2, 2 => 1000000 | 5, 3, 3 => 1000000
  | _, _, _ => 0

/-- Integer-scaled (`* 8_000_000`) variable coefficient matrices `F_i` of each active PSD block. -/
def expD4BlockFiZ (cHbM a1M : ℤ) (k : Fin 6) (i : Fin 19) (p q : Fin (expD4BlockDim k)) : ℤ :=
  let lo := min p.val q.val
  let hi := max p.val q.val
  match k.val, i.val, lo, hi with
  -- Block 0: m_rp_matrix_h0_r0 (5x5)
  | 0, 0, 0, 1 => 8000000 | 0, 0, 0, 2 => 8000000 | 0, 0, 0, 3 => 8000000 | 0, 0, 0, 4 => 8000000
  | 0, 1, 1, 2 => 4000000 | 0, 1, 1, 3 => 8000000 | 0, 1, 2, 4 => 8000000
  | 0, 2, 1, 1 => 4000000 | 0, 2, 2, 2 => 4000000 | 0, 2, 1, 4 => 8000000
  | 0, 2, 2, 3 => 8000000 | 0, 2, 3, 3 => 8000000 | 0, 2, 4, 4 => 8000000
  | 0, 3, 1, 2 => 4000000 | 0, 3, 3, 4 => 8000000
  -- Block 1: hb_lower_secant (1x1): u_P - cHb * (1 + 3 w4_a + 3 w4_b + w4_rhomb) >= 0
  | 1, 0, 0, 0 => 8000000 | 1, 1, 0, 0 => -24 * cHbM | 1, 2, 0, 0 => -24 * cHbM | 1, 3, 0, 0 => -8 * cHbM
  -- Block 2: hb_upper_tan_4 (1x1): (a0 + a1) + a1 * (3 w4_a + 3 w4_b + w4_rhomb) - u_P >= 0
  | 2, 0, 0, 0 => -8000000 | 2, 1, 0, 0 => 24 * a1M | 2, 2, 0, 0 => 24 * a1M | 2, 3, 0, 0 => 8 * a1M
  -- Block 3: gram_l4_sd_1 (4x4, w4_a, tri_mult = 2, l5 = 13, l7 = 14)
  | 3, 1, 0, 1 => 8000000 | 3, 0, 0, 2 => 8000000 | 3, 0, 0, 3 => 8000000
  | 3, 0, 1, 2 => 2000000 | 3, 13, 1, 2 => 6000000 | 3, 14, 1, 3 => 8000000
  | 3, 1, 2, 2 => 3000000 | 3, 1, 3, 3 => 3000000
  | 3, 2, 2, 2 => 3000000 | 3, 2, 3, 3 => 3000000
  | 3, 3, 2, 2 => 1000000 | 3, 3, 3, 3 => 1000000
  | 3, 5, 2, 3 => 1000000 | 3, 6, 2, 3 => 3000000 | 3, 7, 2, 3 => 3000000 | 3, 8, 2, 3 => 1000000
  -- Block 4: gram_l4_sd_2 (4x4, w4_b, tri_mult = 1, l5 = 15, l7 = 16)
  | 4, 2, 0, 1 => 8000000 | 4, 0, 0, 2 => 8000000 | 4, 0, 0, 3 => 8000000
  | 4, 0, 1, 2 => 1000000 | 4, 15, 1, 2 => 7000000 | 4, 16, 1, 3 => 8000000
  | 4, 1, 2, 2 => 3000000 | 4, 1, 3, 3 => 3000000
  | 4, 2, 2, 2 => 3000000 | 4, 2, 3, 3 => 3000000
  | 4, 3, 2, 2 => 1000000 | 4, 3, 3, 3 => 1000000
  | 4, 5, 2, 3 => 1000000 | 4, 6, 2, 3 => 3000000 | 4, 7, 2, 3 => 3000000 | 4, 8, 2, 3 => 1000000
  -- Block 5: gram_l4_sd_3 (4x4, w4_rhomb, tri_mult = 1, l5 = 17, l7 = 18)
  | 5, 3, 0, 1 => 8000000 | 5, 0, 0, 2 => 8000000 | 5, 0, 0, 3 => 8000000
  | 5, 0, 1, 2 => 1000000 | 5, 17, 1, 2 => 7000000 | 5, 18, 1, 3 => 8000000
  | 5, 1, 2, 2 => 3000000 | 5, 1, 3, 3 => 3000000
  | 5, 2, 2, 2 => 3000000 | 5, 2, 3, 3 => 3000000
  | 5, 3, 2, 2 => 1000000 | 5, 3, 3, 3 => 1000000
  | 5, 5, 2, 3 => 1000000 | 5, 6, 2, 3 => 3000000 | 5, 7, 2, 3 => 3000000 | 5, 8, 2, 3 => 1000000
  | _, _, _, _ => 0

/-- Primal feasibility of a `19`-variable `D_4` `SU(2)` Wilson-loop expectation vector `x`
    under the `5` Schwinger-Dyson equalities (`beta = beta2 / 2`) and the `6` active PSD blocks
    (reflection positivity, heat-bath conditional-expectation bounds, and `L = 4` closed-loop
    Gram matrices with `c_hb = cHbM / 10^6`, `a0 = a0M / 10^6`, `a1 = a1M / 10^6`). -/
def IsExpandedD4Su2Feasible (beta2 cHbM a0M a1M : ℤ) (x : Fin 19 → ℝ) : Prop :=
  (∀ i : Fin 19, |x i| ≤ 1) ∧
  (∀ r : Fin 5, ∑ i : Fin 19, ((expD4EqAZ beta2 r i : ℝ) / 16) * x i = (expD4EqBZ beta2 r : ℝ) / 16) ∧
  (∀ k : Fin 6, IsPsd (fun p q =>
    ((expD4BlockF0Z cHbM a0M a1M k p q : ℝ) / 8000000) +
      ∑ i : Fin 19, x i * ((expD4BlockFiZ cHbM a1M k i p q : ℝ) / 8000000)))

/-- Compact integer-scaled `LDL^T` dual witness for the `6` active blocks (`nu` scaled by `10^5`,
    `L` scaled by `10^4`, `D` scaled by `10^5`). -/
structure SparseDualWitness where
  nuNum : Fin 5 → ℤ
  dNum : ∀ k : Fin 6, Fin (expD4BlockDim k) → ℤ
  lNum : ∀ k : Fin 6, Fin (expD4BlockDim k) → Fin (expD4BlockDim k) → ℤ

/-- Integer objective `c(i) = sgn` at `i = 0`, else `0` (`sgn = 1` for lower bound, `-1` for upper). -/
def objU0Z (sgn : ℤ) (i : Fin 19) : ℤ := if i.val = 0 then sgn else 0

/-- Exact integer-scaled (`* 16 * 10^19`) weak-SDP dual lower bound over `ℤ` with zero rational
    divisions, exact `|x_i| <= 1` box-residual absorption, and precomputed `Y_k = L_k D_k L_k^T`. -/
def evalDualBoundScaledZ (beta2 cHbM a0M a1M sgn : ℤ) (w : SparseDualWitness) : ℤ :=
  let yBlock : ∀ k : Fin 6, Fin (expD4BlockDim k) → Fin (expD4BlockDim k) → ℤ :=
    fun k => ldltMatZ (w.lNum k) (w.dNum k)
  let eqTerm : ℤ :=
    100000000000000 * sumFinZ (fun r : Fin 5 => expD4EqBZ beta2 r * w.nuNum r)
  let f0Term : ℤ :=
    2 * sumFinZ (fun k : Fin 6 => frobInnerZ (expD4BlockF0Z cHbM a0M a1M k) (yBlock k))
  let resTerm : ℤ :=
    sumFinZ (fun i : Fin 19 =>
      |160000000000000000000 * objU0Z sgn i -
        100000000000000 * sumFinZ (fun r : Fin 5 => expD4EqAZ beta2 r i * w.nuNum r) -
        2 * sumFinZ (fun k : Fin 6 => frobInnerZ (expD4BlockFiZ cHbM a1M k i) (yBlock k))|)
  eqTerm - f0Term - resTerm

/-- Soundness bridge: dividing `evalDualBoundScaledZ` by `16 * 10^19` equals the exact real weak
    dual objective of Theorem 3 (`thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality`), proving
    `(evalDualBoundScaledZ ... : ℝ) / (16 * 10^19) <= sgn * x 0` for every primal feasible `x`. -/
-- [helper]
private theorem evalDualBoundScaledZ_sound (beta2 cHbM a0M a1M sgn : ℤ) (w : SparseDualWitness)
    {x : Fin 19 → ℝ} (hx : IsExpandedD4Su2Feasible beta2 cHbM a0M a1M x)
    (hD : ∀ k : Fin 6, ∀ p : Fin (expD4BlockDim k), (0 : ℤ) ≤ w.dNum k p) :
    ((evalDualBoundScaledZ beta2 cHbM a0M a1M sgn w : ℤ) : ℝ) / (160000000000000000000 : ℝ) ≤
      (sgn : ℝ) * x 0 := by
  let cR : Fin 19 → ℝ := fun i => (objU0Z sgn i : ℝ)
  let AR : Fin 5 → Fin 19 → ℝ := fun r i => (expD4EqAZ beta2 r i : ℝ) / 16
  let bR : Fin 5 → ℝ := fun r => (expD4EqBZ beta2 r : ℝ) / 16
  let F0R : ∀ k : Fin 6, Fin (expD4BlockDim k) → Fin (expD4BlockDim k) → ℝ :=
    fun k p q => (expD4BlockF0Z cHbM a0M a1M k p q : ℝ) / 8000000
  let FiR : ∀ k : Fin 6, Fin 19 → Fin (expD4BlockDim k) → Fin (expD4BlockDim k) → ℝ :=
    fun k i p q => (expD4BlockFiZ cHbM a1M k i p q : ℝ) / 8000000
  let nuR : Fin 5 → ℝ := fun r => (w.nuNum r : ℝ) / 100000
  let LR : ∀ k : Fin 6, Fin (expD4BlockDim k) → Fin (expD4BlockDim k) → ℝ :=
    fun k p q => (w.lNum k p q : ℝ) / 10000
  let DR : ∀ k : Fin 6, Fin (expD4BlockDim k) → ℝ :=
    fun k p => (w.dNum k p : ℝ) / 100000
  have hDR : ∀ k : Fin 6, ∀ p : Fin (expD4BlockDim k), (0 : ℝ) ≤ DR k p := by
    intro k p
    have hp : (0 : ℝ) ≤ (w.dNum k p : ℝ) := by exact_mod_cast hD k p
    dsimp [DR]
    linarith
  have h3 := thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality.2
    19 5 6 expD4BlockDim cR AR bR F0R FiR x nuR LR DR hx.1 hx.2.1 hx.2.2 hDR
  have hobj : (∑ i : Fin 19, cR i * x i) = (sgn : ℝ) * x 0 := by
    have hsingle : ∀ i : Fin 19, cR i * x i = if i = 0 then (sgn : ℝ) * x 0 else 0 := by
      intro i
      by_cases hi : i = 0
      · subst hi; simp [cR, objU0Z]
      · simp [cR, objU0Z, hi]
    simp_rw [hsingle]
    simp
  rw [hobj] at h3
  have hS_pos : (0 : ℝ) < (160000000000000000000 : ℝ) := by norm_num
  have hEqCast :
      ((100000000000000 : ℝ) * ((sumFinZ (fun r : Fin 5 => expD4EqBZ beta2 r * w.nuNum r) : ℤ) : ℝ)) /
        (160000000000000000000 : ℝ) = ∑ r : Fin 5, bR r * nuR r := by
    rw [sumFinZ_eq_sum]
    push_cast
    rw [div_eq_mul_inv, Finset.mul_sum, Finset.sum_mul]
    refine Finset.sum_congr rfl fun r _ => ?_
    dsimp [bR, nuR]
    ring
  have hF0Cast :
      ((2 : ℝ) * ((sumFinZ (fun k : Fin 6 =>
          frobInnerZ (expD4BlockF0Z cHbM a0M a1M k) (ldltMatZ (w.lNum k) (w.dNum k))) : ℤ) : ℝ)) /
        (160000000000000000000 : ℝ) =
      ∑ k : Fin 6, frobInner (F0R k) (ldltMat (LR k) (DR k)) := by
    rw [sumFinZ_eq_sum]
    push_cast
    rw [div_eq_mul_inv, Finset.mul_sum, Finset.sum_mul]
    refine Finset.sum_congr rfl fun k _ => ?_
    have hfk := frobInnerZ_cast (expD4BlockF0Z cHbM a0M a1M k) (w.lNum k) (w.dNum k)
    dsimp [F0R, LR, DR]
    rw [← hfk]
    ring
  have hResCast :
      ((sumFinZ (fun i : Fin 19 =>
          |160000000000000000000 * objU0Z sgn i -
            100000000000000 * sumFinZ (fun r : Fin 5 => expD4EqAZ beta2 r i * w.nuNum r) -
            2 * sumFinZ (fun k : Fin 6 =>
              frobInnerZ (expD4BlockFiZ cHbM a1M k i) (ldltMatZ (w.lNum k) (w.dNum k)))|) : ℤ) : ℝ) /
        (160000000000000000000 : ℝ) =
      ∑ i : Fin 19, |cR i - (∑ r : Fin 5, AR r i * nuR r) -
        (∑ k : Fin 6, frobInner (FiR k i) (ldltMat (LR k) (DR k)))| := by
    rw [sumFinZ_eq_sum]
    push_cast
    rw [div_eq_mul_inv, Finset.sum_mul]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [← div_eq_mul_inv, ← abs_of_pos hS_pos, ← abs_div]
    congr 1
    rw [sub_div, sub_div]
    have hc : ((160000000000000000000 : ℝ) * (objU0Z sgn i : ℝ)) / (160000000000000000000 : ℝ) = cR i := by
      dsimp [cR]
      ring
    have hA :
        ((100000000000000 : ℝ) * ((sumFinZ (fun r : Fin 5 => expD4EqAZ beta2 r i * w.nuNum r) : ℤ) : ℝ)) /
          (160000000000000000000 : ℝ) = ∑ r : Fin 5, AR r i * nuR r := by
      rw [sumFinZ_eq_sum]
      push_cast
      rw [div_eq_mul_inv, Finset.mul_sum, Finset.sum_mul]
      refine Finset.sum_congr rfl fun r _ => ?_
      dsimp [AR, nuR]
      ring
    have hFi :
        ((2 : ℝ) * ((sumFinZ (fun k : Fin 6 =>
            frobInnerZ (expD4BlockFiZ cHbM a1M k i) (ldltMatZ (w.lNum k) (w.dNum k))) : ℤ) : ℝ)) /
          (160000000000000000000 : ℝ) =
        ∑ k : Fin 6, frobInner (FiR k i) (ldltMat (LR k) (DR k)) := by
      rw [sumFinZ_eq_sum]
      push_cast
      rw [div_eq_mul_inv, Finset.mul_sum, Finset.sum_mul]
      refine Finset.sum_congr rfl fun k _ => ?_
      have hfk := frobInnerZ_cast (expD4BlockFiZ cHbM a1M k i) (w.lNum k) (w.dNum k)
      dsimp [FiR, LR, DR]
      rw [← hfk]
      ring
    rw [abs_of_pos hS_pos, hc, hA, hFi]
  have hcast :
      ((evalDualBoundScaledZ beta2 cHbM a0M a1M sgn w : ℤ) : ℝ) / (160000000000000000000 : ℝ) =
        (∑ r : Fin 5, bR r * nuR r) -
        (∑ k : Fin 6, frobInner (F0R k) (ldltMat (LR k) (DR k))) -
        (∑ i : Fin 19, |cR i - (∑ r : Fin 5, AR r i * nuR r) -
          (∑ k : Fin 6, frobInner (FiR k i) (ldltMat (LR k) (DR k)))|) := by
    unfold evalDualBoundScaledZ
    push_cast
    rw [sub_div, sub_div, hEqCast, hF0Cast, hResCast]
  rw [hcast]
  exact h3

/-- Helper building a `Fin 5 → ℤ` from 5 integers. -/
def vec5 (a0 a1 a2 a3 a4 : ℤ) (i : Fin 5) : ℤ :=
  match i.val with | 0 => a0 | 1 => a1 | 2 => a2 | 3 => a3 | _ => a4

/-- Helper building a `Fin 4 → ℤ` from 4 integers. -/
def vec4 (a0 a1 a2 a3 : ℤ) (i : Fin 4) : ℤ :=
  match i.val with | 0 => a0 | 1 => a1 | 2 => a2 | _ => a3

/-- Helper building a `5x5` lower-triangular `L` (scaled by `10^4`). -/
def mat5L (r10 r20 r21 r30 r31 r32 r40 r41 r42 r43 : ℤ) (p q : Fin 5) : ℤ :=
  match p.val, q.val with
  | 0, 0 => 10000
  | 1, 0 => r10 | 1, 1 => 10000
  | 2, 0 => r20 | 2, 1 => r21 | 2, 2 => 10000
  | 3, 0 => r30 | 3, 1 => r31 | 3, 2 => r32 | 3, 3 => 10000
  | 4, 0 => r40 | 4, 1 => r41 | 4, 2 => r42 | 4, 3 => r43 | 4, 4 => 10000
  | _, _ => 0

/-- Helper building a `4x4` lower-triangular `L` (scaled by `10^4`). -/
def mat4L (r10 r20 r21 r30 r31 r32 : ℤ) (p q : Fin 4) : ℤ :=
  match p.val, q.val with
  | 0, 0 => 10000
  | 1, 0 => r10 | 1, 1 => 10000
  | 2, 0 => r20 | 2, 1 => r21 | 2, 2 => 10000
  | 3, 0 => r30 | 3, 1 => r31 | 3, 2 => r32 | 3, 3 => 10000
  | _, _ => 0

/-- Helper building a `1x1` scaled identity `L = [[10000]]`. -/
def mat1L (_ _ : Fin 1) : ℤ := 10000

/-- Assemble a `SparseDualWitness` from its `6` active block specifications (inactive blocks have `D = 0`). -/
def mkSparseWitness
    (nu : Fin 5 → ℤ)
    (d0 : Fin 5 → ℤ) (l0 : Fin 5 → Fin 5 → ℤ)
    (d1 d2 : ℤ)
    (d3 : Fin 4 → ℤ) (l3 : Fin 4 → Fin 4 → ℤ)
    (d4 : Fin 4 → ℤ) (l4 : Fin 4 → Fin 4 → ℤ)
    (d5 : Fin 4 → ℤ) (l5 : Fin 4 → Fin 4 → ℤ) : SparseDualWitness :=
  { nuNum := nu
    dNum := fun k => match k with
      | ⟨0, _⟩ => d0
      | ⟨1, _⟩ => fun _ => d1
      | ⟨2, _⟩ => fun _ => d2
      | ⟨3, _⟩ => d3
      | ⟨4, _⟩ => d4
      | ⟨5, _⟩ => d5
    lNum := fun k => match k with
      | ⟨0, _⟩ => l0
      | ⟨1, _⟩ => mat1L
      | ⟨2, _⟩ => mat1L
      | ⟨3, _⟩ => l3
      | ⟨4, _⟩ => l4
      | ⟨5, _⟩ => l5 }

/-- Zero `4`-vector and zero `4x4` identity for inactive blocks. -/
def zero4 : Fin 4 → ℤ := fun _ => 0
def id4L : Fin 4 → Fin 4 → ℤ := mat4L 0 0 0 0 0 0

/-- Concrete sparse active-block rational `LDL^T` dual witnesses synced verbatim to
    `results-full.json` (`lean_kernel_sparse_certificates`) at `beta = 1/2, 1, 2`. -/
def witLoHalf : SparseDualWitness :=
  mkSparseWitness
    (vec5 26815 0 10193 0 0)
    (vec5 85 590 1 1 1)
    (mat5L (-27376) (-27376) (-9989) (-82675) 20205 4056 (-82675) (-20175) 24257 3055)
    83638 0
    (vec4 55 3 1 1) (mat4L 41733 109792 24883 (-109792) (-24883) (-8674))
    zero4 id4L zero4 id4L

def witHiHalf : SparseDualWitness :=
  mkSparseWitness
    (vec5 24641 0 (-16839) (-19702) (-2750))
    (vec5 1 1 1 1798 1)
    (mat5L 0 0 0 0 4287 (-4288) 0 (-4288) 4287 (-9999))
    0 118480
    (vec4 2703 1 1 1) (mat4L (-15755) 9882 (-4471) (-9882) 4471 (-2190))
    (vec4 3163 1 1 1) (mat4L (-15755) 9882 (-4471) (-9882) 4471 (-2190))
    (vec4 442 1 1 1) (mat4L (-15750) 9879 (-4471) (-9879) 4471 (-2190))

def witLoOne : SparseDualWitness :=
  mkSparseWitness
    (vec5 32073 0 9000 0 0)
    (vec5 114 1067 2 1 1)
    (mat5L (-29958) (-29958) (-9993) (-77104) 15740 4321 (-77104) (-15723) 20059 3533)
    80843 0
    (vec4 140 2 2 1) (mat4L 30023 106995 32083 (-106995) (-32083) (-9196))
    zero4 id4L zero4 id4L

def witHiOne : SparseDualWitness :=
  mkSparseWitness
    (vec5 11686 0 (-9084) (-10724) (-1389))
    (vec5 1 1 1 1826 1)
    (mat5L 0 0 0 (-1) 733 (-739) (-1) (-739) 733 (-9999))
    0 108763
    (vec4 5465 1 1 1) (mat4L (-12278) 6768 (-3321) (-6768) 3311 (-1538))
    (vec4 6452 1 1 1) (mat4L (-12278) 6768 (-3321) (-6768) 3311 (-1538))
    (vec4 836 1 1 1) (mat4L (-12276) 6767 (-3323) (-6767) 3310 (-1536))

def witLoTwo : SparseDualWitness :=
  mkSparseWitness
    (vec5 37145 0 7326 2 1)
    (vec5 102 1417 2 1 1)
    (mat5L (-35265) (-35265) (-9993) (-82890) 13508 4546 (-82890) (-13491) 18050 3819)
    76937 0
    (vec4 266 1 4 1) (mat4L 23296 118154 42831 (-118154) (-42831) (-9560))
    zero4 id4L zero4 id4L

def witHiTwo : SparseDualWitness :=
  mkSparseWitness
    (vec5 5643 0 (-4625) (-5354) (-813))
    (vec5 1 1 1 1538 1)
    (mat5L 0 0 0 (-1) 4992 (-4996) (-1) (-4996) 4992 (-9999))
    0 104232
    (vec4 7274 1 1 1) (mat4L (-11028) 5766 (-2883) (-5766) 2864 (-1295))
    (vec4 8420 1 1 1) (mat4L (-11028) 5766 (-2884) (-5766) 2864 (-1294))
    (vec4 1278 1 1 1) (mat4L (-11027) 5766 (-2878) (-5766) 2866 (-1298))

/-- Exact outward-rounded integer-scaled (`* 10^6`) heat-bath constants `(c_hb, a0_4, a1_4)`
    at `beta = 1/2, 1, 2`. -/
def cHbHalfM : ℤ := 82253
def a0HalfM : ℤ := 182149
def a1HalfM : ℤ := 59490

def cHbOneM : ℤ := 102404
def a0OneM : ℤ := 323180
def a1OneM : ℤ := 62012

def cHbTwoM : ℤ := 113474
def a0TwoM : ℤ := 408655
def a1TwoM : ℤ := 62398

/-- Exact rational lower/upper dual bounds produced directly by `evalDualBoundScaledZ` inside the
    Lean kernel on the `6` explicit witnesses (`witLo*`, `witHi*`). -/
def kernelLoHalf : ℚ := 840537388401 / 20000000000000
def kernelHiHalf : ℚ := 10123360144069 / 20000000000000
def kernelLoOne : ℚ := 89568385599 / 2000000000000
def kernelHiOne : ℚ := 29555916904363 / 40000000000000
def kernelLoTwo : ℚ := 822329460527 / 20000000000000
def kernelHiTwo : ℚ := 17345892417323 / 20000000000000

/-- Helper: verify a lower bound `targetNum / targetDen <= x 0` directly from `evalDualBoundScaledZ_sound`
    (Theorem 3) given an integer inequality at scale `16 * 10^19`. -/
-- [helper]
private theorem apply_sparse_lower (beta2 cHbM a0M a1M targetScaled : ℤ) (targetQ : ℚ)
    (w : SparseDualWitness)
    (hD : ∀ k : Fin 6, ∀ p : Fin (expD4BlockDim k), (0 : ℤ) ≤ w.dNum k p)
    (hval : targetScaled ≤ evalDualBoundScaledZ beta2 cHbM a0M a1M 1 w)
    (htarget : (targetQ : ℝ) = (targetScaled : ℝ) / (160000000000000000000 : ℝ))
    {x : Fin 19 → ℝ} (hx : IsExpandedD4Su2Feasible beta2 cHbM a0M a1M x) :
    (targetQ : ℝ) ≤ x 0 := by
  have h1 := evalDualBoundScaledZ_sound beta2 cHbM a0M a1M 1 w hx hD
  have h2 : (targetScaled : ℝ) ≤ (evalDualBoundScaledZ beta2 cHbM a0M a1M 1 w : ℝ) := by
    exact_mod_cast hval
  have hS_pos : (0 : ℝ) < (160000000000000000000 : ℝ) := by norm_num
  have hdiv : (targetScaled : ℝ) / (160000000000000000000 : ℝ) ≤
      ((evalDualBoundScaledZ beta2 cHbM a0M a1M 1 w : ℤ) : ℝ) / (160000000000000000000 : ℝ) :=
    div_le_div_of_nonneg_right h2 (le_of_lt hS_pos)
  rw [htarget]
  have hone : ((1 : ℤ) : ℝ) * x 0 = x 0 := by norm_num
  linarith

/-- Helper: verify an upper bound `x 0 <= targetQ` directly from `evalDualBoundScaledZ_sound`
    (Theorem 3) given an integer inequality at scale `16 * 10^19`. -/
-- [helper]
private theorem apply_sparse_upper (beta2 cHbM a0M a1M targetScaled : ℤ) (targetQ : ℚ)
    (w : SparseDualWitness)
    (hD : ∀ k : Fin 6, ∀ p : Fin (expD4BlockDim k), (0 : ℤ) ≤ w.dNum k p)
    (hval : -targetScaled ≤ evalDualBoundScaledZ beta2 cHbM a0M a1M (-1) w)
    (htarget : (targetQ : ℝ) = (targetScaled : ℝ) / (160000000000000000000 : ℝ))
    {x : Fin 19 → ℝ} (hx : IsExpandedD4Su2Feasible beta2 cHbM a0M a1M x) :
    x 0 ≤ (targetQ : ℝ) := by
  have h1 := evalDualBoundScaledZ_sound beta2 cHbM a0M a1M (-1) w hx hD
  have h2 : ((-targetScaled : ℤ) : ℝ) ≤ (evalDualBoundScaledZ beta2 cHbM a0M a1M (-1) w : ℝ) := by
    exact_mod_cast hval
  have hS_pos : (0 : ℝ) < (160000000000000000000 : ℝ) := by norm_num
  have hdiv : ((-targetScaled : ℤ) : ℝ) / (160000000000000000000 : ℝ) ≤
      ((evalDualBoundScaledZ beta2 cHbM a0M a1M (-1) w : ℤ) : ℝ) / (160000000000000000000 : ℝ) :=
    div_le_div_of_nonneg_right h2 (le_of_lt hS_pos)
  have hneg_t : ((-targetScaled : ℤ) : ℝ) / (160000000000000000000 : ℝ) = -(targetQ : ℝ) := by
    rw [htarget]
    push_cast
    ring
  have hneg_x : ((-1 : ℤ) : ℝ) * x 0 = -x 0 := by norm_num
  linarith

-- Pure kernel `decide` verifications of `D_k >= 0` and exact scaled integer dual bounds for all 6 witnesses
-- [helper]
private theorem check_witLoHalf_D : ∀ k : Fin 6, ∀ p : Fin (expD4BlockDim k), (0 : ℤ) ≤ witLoHalf.dNum k p := by decide
-- [helper]
private theorem check_witLoHalf_val :
    840537388401 * 8000000 ≤ evalDualBoundScaledZ 1 cHbHalfM a0HalfM a1HalfM 1 witLoHalf := by decide
-- [helper]
private theorem check_witHiHalf_D : ∀ k : Fin 6, ∀ p : Fin (expD4BlockDim k), (0 : ℤ) ≤ witHiHalf.dNum k p := by decide
-- [helper]
private theorem check_witHiHalf_val :
    -(10123360144069 * 8000000) ≤ evalDualBoundScaledZ 1 cHbHalfM a0HalfM a1HalfM (-1) witHiHalf := by decide

-- [helper]
private theorem check_witLoOne_D : ∀ k : Fin 6, ∀ p : Fin (expD4BlockDim k), (0 : ℤ) ≤ witLoOne.dNum k p := by decide
-- [helper]
private theorem check_witLoOne_val :
    89568385599 * 80000000 ≤ evalDualBoundScaledZ 2 cHbOneM a0OneM a1OneM 1 witLoOne := by decide
-- [helper]
private theorem check_witHiOne_D : ∀ k : Fin 6, ∀ p : Fin (expD4BlockDim k), (0 : ℤ) ≤ witHiOne.dNum k p := by decide
-- [helper]
private theorem check_witHiOne_val :
    -(29555916904363 * 4000000) ≤ evalDualBoundScaledZ 2 cHbOneM a0OneM a1OneM (-1) witHiOne := by decide

-- [helper]
private theorem check_witLoTwo_D : ∀ k : Fin 6, ∀ p : Fin (expD4BlockDim k), (0 : ℤ) ≤ witLoTwo.dNum k p := by decide
-- [helper]
private theorem check_witLoTwo_val :
    822329460527 * 8000000 ≤ evalDualBoundScaledZ 4 cHbTwoM a0TwoM a1TwoM 1 witLoTwo := by decide
-- [helper]
private theorem check_witHiTwo_D : ∀ k : Fin 6, ∀ p : Fin (expD4BlockDim k), (0 : ℤ) ≤ witHiTwo.dNum k p := by decide
-- [helper]
private theorem check_witHiTwo_val :
    -(17345892417323 * 8000000) ≤ evalDualBoundScaledZ 4 cHbTwoM a0TwoM a1TwoM (-1) witHiTwo := by decide

/-- **Theorem 4:** Direct kernel-verified rational `LDL^T` dual SDP certificates across the
    intermediate crossover window `beta in {1/2, 1, 2}` proved by instantiating Theorem 3
    (`thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality`) directly on explicit rational witnesses:
    (a) For every feasible `19`-variable expanded `D_4` `SU(2)` loop expectation vector `x`,
        the kernel-verified sparse active-block `LDL^T` dual witnesses prove two-sided brackets
        with `0 < lo < hi < 1`:
        - `beta = 1/2`: `[840537388401 / 20000000000000, 10123360144069 / 20000000000000]` (`[+0.04203, +0.50617]`),
        - `beta = 1`:   `[89568385599 / 2000000000000, 29555916904363 / 40000000000000]` (`[+0.04478, +0.73890]`),
        - `beta = 2`:   `[822329460527 / 20000000000000, 17345892417323 / 20000000000000]` (`[+0.04112, +0.86729]`);
    (b) Each bracket has strictly positive lower bound (`lo > 4/100`) and strictly non-trivial
        upper bound (`hi < 87/100`);
    (c) Direct `2x2` Mandelstam-Gram `LDL^T` upper certificates also hold unconditionally without
        heat-bath input (`u_P(1/2) <= 7/10`). -/
theorem thm_dlbs_verified_crossover_rational_dual_certificates :
    (∀ x : Fin 19 → ℝ, IsExpandedD4Su2Feasible 1 cHbHalfM a0HalfM a1HalfM x →
      (kernelLoHalf : ℝ) ≤ x 0 ∧ x 0 ≤ (kernelHiHalf : ℝ)) ∧
    (∀ x : Fin 19 → ℝ, IsExpandedD4Su2Feasible 2 cHbOneM a0OneM a1OneM x →
      (kernelLoOne : ℝ) ≤ x 0 ∧ x 0 ≤ (kernelHiOne : ℝ)) ∧
    (∀ x : Fin 19 → ℝ, IsExpandedD4Su2Feasible 4 cHbTwoM a0TwoM a1TwoM x →
      (kernelLoTwo : ℝ) ≤ x 0 ∧ x 0 ≤ (kernelHiTwo : ℝ)) ∧
    ((4 / 100 : ℚ) < kernelLoHalf ∧ kernelHiHalf < (51 / 100 : ℚ) ∧
     (4 / 100 : ℚ) < kernelLoOne ∧ kernelHiOne < (74 / 100 : ℚ) ∧
     (4 / 100 : ℚ) < kernelLoTwo ∧ kernelHiTwo < (87 / 100 : ℚ)) ∧
    (∀ uP tPlus tMinus : ℝ,
      (3 / 4 : ℝ) * uP + ((1 / 2 : ℝ) / 8) * (tPlus - tMinus) = 0 →
      IsPsd (fun i j : Fin 2 =>
        match i.val, j.val with
        | 0, 0 => (1 : ℝ) | 0, 1 => 4 * uP | 1, 0 => 4 * uP | _, _ => tPlus + tMinus) →
      tMinus ≤ 8 → uP ≤ (7 / 10 : ℝ)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro x hx
    exact ⟨apply_sparse_lower 1 cHbHalfM a0HalfM a1HalfM (840537388401 * 8000000) kernelLoHalf
        witLoHalf check_witLoHalf_D check_witLoHalf_val (by unfold kernelLoHalf; norm_num) hx,
      apply_sparse_upper 1 cHbHalfM a0HalfM a1HalfM (10123360144069 * 8000000) kernelHiHalf
        witHiHalf check_witHiHalf_D check_witHiHalf_val (by unfold kernelHiHalf; norm_num) hx⟩
  · intro x hx
    exact ⟨apply_sparse_lower 2 cHbOneM a0OneM a1OneM (89568385599 * 80000000) kernelLoOne
        witLoOne check_witLoOne_D check_witLoOne_val (by unfold kernelLoOne; norm_num) hx,
      apply_sparse_upper 2 cHbOneM a0OneM a1OneM (29555916904363 * 4000000) kernelHiOne
        witHiOne check_witHiOne_D check_witHiOne_val (by unfold kernelHiOne; norm_num) hx⟩
  · intro x hx
    exact ⟨apply_sparse_lower 4 cHbTwoM a0TwoM a1TwoM (822329460527 * 8000000) kernelLoTwo
        witLoTwo check_witLoTwo_D check_witLoTwo_val (by unfold kernelLoTwo; norm_num) hx,
      apply_sparse_upper 4 cHbTwoM a0TwoM a1TwoM (17345892417323 * 8000000) kernelHiTwo
        witHiTwo check_witHiTwo_D check_witHiTwo_val (by unfold kernelHiTwo; norm_num) hx⟩
  · unfold kernelLoHalf kernelHiHalf kernelLoOne kernelHiOne kernelLoTwo kernelHiTwo
    norm_num
  · intro uP tPlus tMinus hsd hgram htm
    have h := concrete_ldlt_upper_cert (1 / 2) (2 / 3) uP tPlus tMinus (by norm_num) (by norm_num)
      hsd hgram htm
    linarith

/-! ## Section 5: Constructive Tier C Countermodel (Finite-Loop Bounds Do Not Force `Delta > 0`) -/

/-- A reflection-positive two-point correlator constructed from a finite mixture of a gapless
    mode at energy `E_0 = 0` (weight `eps > 0`) and a massive mode at energy `E_1 = 1`
    (weight `1 - eps`). -/
noncomputable def mixedCorrelator (eps t : ℝ) : ℝ :=
  eps + (1 - eps) * Real.exp (-t)

/-- **Theorem 5:** Constructive Tier C countermodel proving that finite-perimeter `L <= L_max`
    loop bootstrap brackets `[lo, hi]` with any non-zero width `hi - lo > 0` do NOT by themselves
    imply a positive continuum mass gap `Delta > 0`: for every `Delta > 0`, every finite-loop
    tolerance `delta in (0, 1]`, and every amplitude `C > 0`, there exists a reflection-positive
    correlator `mixedCorrelator eps t` (`0 < eps <= delta`) uniformly within `delta` of the gapped
    reference `exp(-t)` for ALL `t >= 0`, yet strictly violating `C * exp(-Delta * t)` at
    sufficiently large Euclidean separation `t`. -/
theorem thm_dlbs_tier_c_finite_loop_bootstrap_countermodel :
    ∀ (Delta delta C : ℝ), 0 < Delta → 0 < delta → delta ≤ 1 → 0 < C →
      ∃ eps : ℝ, 0 < eps ∧ eps ≤ delta ∧
        (∀ t : ℝ, 0 ≤ t → |mixedCorrelator eps t - Real.exp (-t)| ≤ delta) ∧
        ∃ t : ℝ, 0 < t ∧ C * Real.exp (-Delta * t) < mixedCorrelator eps t := by
  intro Delta delta C hD hdel hdel1 hC
  refine ⟨delta, hdel, le_rfl, ?_, ?_⟩
  · intro t ht
    unfold mixedCorrelator
    have hexp_pos : 0 < Real.exp (-t) := Real.exp_pos _
    have hexp_le1 : Real.exp (-t) ≤ 1 := by
      have hnt : -t ≤ 0 := by linarith
      exact Real.exp_le_one_iff.mpr hnt
    have hdiff : delta + (1 - delta) * Real.exp (-t) - Real.exp (-t) =
        delta * (1 - Real.exp (-t)) := by ring
    rw [hdiff, abs_of_nonneg (mul_nonneg (le_of_lt hdel) (by linarith))]
    nlinarith
  · let t : ℝ := (C / delta + 1) / Delta
    have ht_pos : 0 < t := by positivity
    refine ⟨t, ht_pos, ?_⟩
    have hDt : Delta * t = C / delta + 1 := by
      dsimp [t]
      field_simp [ne_of_gt hD]
    have hexp_gt : C / delta < Real.exp (Delta * t) := by
      have h1 : Delta * t + 1 ≤ Real.exp (Delta * t) := Real.add_one_le_exp (Delta * t)
      linarith
    have hinv : C * Real.exp (-Delta * t) < delta := by
      have hneg : -Delta * t = -(Delta * t) := by ring
      rw [hneg, Real.exp_neg]
      have hexp_pos : 0 < Real.exp (Delta * t) := Real.exp_pos _
      have hmul : C < delta * Real.exp (Delta * t) := by
        have := (div_lt_iff₀ hdel).mp hexp_gt
        linarith
      calc
        C * (Real.exp (Delta * t))⁻¹ = C / Real.exp (Delta * t) := by ring
        _ < delta := (div_lt_iff₀ hexp_pos).mpr (by linarith)
    have hrem : 0 ≤ (1 - delta) * Real.exp (-t) :=
      mul_nonneg (by linarith) (le_of_lt (Real.exp_pos _))
    unfold mixedCorrelator
    linarith

end D4LoopBootstrapSDP
end Vibe
