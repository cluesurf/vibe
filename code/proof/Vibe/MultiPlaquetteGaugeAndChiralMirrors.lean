module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Prod
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Algebra
public import Vibe.Base.BinaryTetrahedral

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.IntervalCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Multi-Plaquette `Δ(27) × 2T` Linked QCA, Freezing Escape, and Chiral Mirror Audits

Scope: Five exact algebraic, combinatorial, gauge-theoretic, quantum-information, and statistical-mechanics theorems: (1) exact `Δ(27)` order-27 Heisenberg-Weyl group axioms (`X^3 = Z^3 = ω^3 = 1`, `Z X = ω X Z`, faithful `ℤ[ζ₉]` and `ℂ` `SU(3)` matrices) and exact order-648 `Δ(27) × 2T` direct-product group closure with faithful injective `6 × 6` unitary representation, (2) exact octahedral 2-sphere combinatorics (`V = 6`, `E = 12`, `F = 8`, Euler characteristic `6 - 12 + 8 = 2`, uniform degree `4` and `4` triangles per vertex, balanced edge orientation) and universal discrete non-Abelian Bianchi product cancellation around the closed 2-sphere boundary for arbitrary groups `G`, with explicit non-commuting counterexample when dropping the transport stem, (3) exact multi-vertex Gauss-law gauge covariance (`U'_{uv} = g_u U_{uv} g_vᴴ`, `ψ'_u = g_u ψ_u`) proving strict invariance of all closed triangle holonomy traces and both 1-hop and 2-hop meson bilinears plus 3-quark Levi-Civita baryon invariance, (4) exact CHSH visibility dephasing threshold `S(γ) = 2 √2 (1 - γ) > 2 ↔ γ < 1 - 1 / √2` (bracketed in `(0.29289, 0.29290)`) with exact unconditioned Garg-Mermin arrival-loss extension, and (5) exact finite-subgroup single-plaquette Boltzmann freezing bound `Z_{≠1} / (1 + Z_{≠1}) ≤ (|G| - 1) exp(-β Δ_G)` (linking `mpgcD27TwiceReTr` directly to `Tr(mpgcD27MatNinth g)` and `Tr(mpgcD27MatC g)` with exact `Δ_{Δ(27)} = 1`) contrasted with an explicit continuous `SU(3)` family `U(θ) = diag(e^{i θ}, e^{-i θ}, 1)` proving zero trace gap `inf_{g ≠ 1} (1 - Re Tr(g) / 3) = 0`.
Does not prove: Continuum 4D `SU(3)` Yang-Mills `β → ∞` scaling, infinite-volume unquenched 3+1D chiral lattice gauge theory closure, Monte Carlo Markov-chain sampling or Lanczos diagonalization inside Lean, or emergence of dynamical gauge links from unmodified zero-link bare `U`.

Lean `4.35.0` + Mathlib `v4.35.0` formalization accompanying the deterministic pure-Rust engine
`code/compute/physics/multi-plaq-gauge-chiral-rust/` and standalone TypeScript verifier
`test/verify/multi-plaquette-gauge-and-chiral-mirrors.ts` with five machine-checked public
headline theorems:

1. `Vibe.MultiPlaquetteGaugeAndChiralMirrors.thm_mpgc_delta27_heisenberg_weyl_and_product_648`
2. `Vibe.MultiPlaquetteGaugeAndChiralMirrors.thm_mpgc_octahedral_combinatorics_and_nonabelian_bianchi`
3. `Vibe.MultiPlaquetteGaugeAndChiralMirrors.thm_mpgc_multi_vertex_gauss_covariance_and_invariance`
4. `Vibe.MultiPlaquetteGaugeAndChiralMirrors.thm_mpgc_chsh_dephasing_threshold`
5. `Vibe.MultiPlaquetteGaugeAndChiralMirrors.thm_mpgc_finite_subgroup_peierls_freezing_vs_continuous_sun`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace MultiPlaquetteGaugeAndChiralMirrors

open scoped Matrix

/-! ## Section 1: Exact `Δ(27)` Heisenberg-Weyl Presentation and Order-648 Product `Δ(27) × 2T` -/

/-- Cube-root-of-unity power `ω^{k mod 3}` inside `ℤ[ζ₉]` (`Vibe.Ninth`). -/
def mpgcOmegaNinth (k : ℕ) : Vibe.Ninth :=
  match k % 3 with
  | 0 => Vibe.Ninth.one
  | 1 => Vibe.Ninth.omega
  | _ => Vibe.Ninth.mul Vibe.Ninth.omega Vibe.Ninth.omega

/-- Complex cube-root-of-unity power `ω^{k mod 3} ∈ ℂ`. -/
noncomputable def mpgcOmegaC (k : ℕ) : ℂ :=
  match k % 3 with
  | 0 => 1
  | 1 => Vibe.Base.BinaryTetrahedral.omegaC
  | _ => Vibe.Base.BinaryTetrahedral.omegaC2

/-- Clock exponent `a ∈ {0, 1, 2}` of `g = 9 c + 3 a + b ∈ Fin 27` (`ω^c Z^a X^b`). -/
def mpgcD27A (g : Fin 27) : ℕ :=
  (g.val / 3) % 3

/-- Shift exponent `b ∈ {0, 1, 2}` of `g = 9 c + 3 a + b ∈ Fin 27` (`ω^c Z^a X^b`). -/
def mpgcD27B (g : Fin 27) : ℕ :=
  g.val % 3

/-- Central phase exponent `c ∈ {0, 1, 2}` of `g = 9 c + 3 a + b ∈ Fin 27` (`ω^c Z^a X^b`). -/
def mpgcD27C (g : Fin 27) : ℕ :=
  g.val / 9

/-- Exact group multiplication on `Fin 27` realizing the Heisenberg-Weyl presentation
    `Δ(27) = ⟨X, Z, ω | X^3 = Z^3 = ω^3 = 1, Z X = ω X Z⟩`:
    `(ω^{c₁} Z^{a₁} X^{b₁}) (ω^{c₂} Z^{a₂} X^{b₂}) = ω^{c₁ + c₂ + 2 b₁ a₂} Z^{a₁ + a₂} X^{b₁ + b₂}`
    (since `X Z = ω² Z X`). -/
def mpgcD27Mul (g h : Fin 27) : Fin 27 :=
  let a := (mpgcD27A g + mpgcD27A h) % 3
  let b := (mpgcD27B g + mpgcD27B h) % 3
  let c := (mpgcD27C g + mpgcD27C h + 2 * mpgcD27B g * mpgcD27A h) % 3
  ⟨9 * c + 3 * a + b, by omega⟩

/-- Exact group inverse on `Fin 27`:
    `(ω^c Z^a X^b)⁻¹ = ω^{(-c + 2 a b) mod 3} Z^{(-a) mod 3} X^{(-b) mod 3}`. -/
def mpgcD27Inv (g : Fin 27) : Fin 27 :=
  let a := (3 - mpgcD27A g) % 3
  let b := (3 - mpgcD27B g) % 3
  let c := (3 - mpgcD27C g + 2 * mpgcD27A g * mpgcD27B g) % 3
  ⟨9 * c + 3 * a + b, by omega⟩

/-- Shift generator `X` (`(X)_{i, j} = δ_{i, (j + 1) mod 3}`, index `1`). -/
def mpgcGenX : Fin 27 := ⟨1, by decide⟩

/-- Clock generator `Z = diag(1, ω, ω²)` (index `3`). -/
def mpgcGenZ : Fin 27 := ⟨3, by decide⟩

/-- Central generator `ω I₃` (index `9`). -/
def mpgcGenW : Fin 27 := ⟨9, by decide⟩

/-- Faithful `3 × 3` matrix representation of `Δ(27)` over `ℤ[ζ₉]` (`Vibe.Ninth`):
    `(ω^c Z^a X^b)_{i, j} = δ_{(i + 3 - b) mod 3, j} · ω^{(c + a i) mod 3}`. -/
def mpgcD27MatNinth (g : Fin 27) : Matrix (Fin 3) (Fin 3) Vibe.Ninth :=
  Matrix.of fun i j =>
    if (i.val + 3 - mpgcD27B g) % 3 = j.val then mpgcOmegaNinth (mpgcD27C g + mpgcD27A g * i.val)
    else 0

/-- Faithful `3 × 3` complex `SU(3)` representation of `Δ(27)`. -/
noncomputable def mpgcD27MatC (g : Fin 27) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j =>
    if (i.val + 3 - mpgcD27B g) % 3 = j.val then mpgcOmegaC (mpgcD27C g + mpgcD27A g * i.val)
    else 0

/-- Direct-product group carrier `Δ(27) × 2T` of exact order `27 × 24 = 648`. -/
abbrev MpgcProd648 := Fin 27 × Fin 24

/-- Componentwise multiplication on `Δ(27) × 2T`. -/
def mpgcProd648Mul (x y : MpgcProd648) : MpgcProd648 :=
  (mpgcD27Mul x.1 y.1, Vibe.Base.BinaryTetrahedral.sl23Mul x.2 y.2)

/-- Componentwise inverse on `Δ(27) × 2T`. -/
def mpgcProd648Inv (x : MpgcProd648) : MpgcProd648 :=
  (mpgcD27Inv x.1, Vibe.Base.BinaryTetrahedral.sl23Inv x.2)

/-- Weak projection `Fin 6 → Fin 2` (`0, 1, 2 ↦ 0` and `3, 4, 5 ↦ 1`). -/
def mpgcFin6Weak (k : Fin 6) : Fin 2 :=
  match k.val with
  | 0 | 1 | 2 => 0
  | _ => 1

/-- Color projection `Fin 6 → Fin 3` (`0, 3 ↦ 0`, `1, 4 ↦ 1`, and `2, 5 ↦ 2`). -/
def mpgcFin6Color (k : Fin 6) : Fin 3 :=
  match k.val with
  | 0 | 3 => 0
  | 1 | 4 => 1
  | _ => 2

/-- Faithful `6 × 6` unitary representation of `Δ(27) × 2T` on `ℂ²_weak ⊗ ℂ³_color`. -/
noncomputable def mpgcProd648Rep6 (x : MpgcProd648) : Matrix (Fin 6) (Fin 6) ℂ :=
  Matrix.of fun i j =>
    Vibe.Base.BinaryTetrahedral.rep2 x.2 (mpgcFin6Weak i) (mpgcFin6Weak j) *
      mpgcD27MatC x.1 (mpgcFin6Color i) (mpgcFin6Color j)

private theorem mpgc_omegaNinth_eq_of_mod {p q : ℕ} (h : p % 3 = q % 3) :
    mpgcOmegaNinth p = mpgcOmegaNinth q := by
  unfold mpgcOmegaNinth; rw [h]

private theorem mpgc_omegaC_eq_of_mod {p q : ℕ} (h : p % 3 = q % 3) :
    mpgcOmegaC p = mpgcOmegaC q := by
  unfold mpgcOmegaC; rw [h]

private theorem mpgc_omegaNinth_mul (p q : ℕ) :
    mpgcOmegaNinth p * mpgcOmegaNinth q = mpgcOmegaNinth (p + q) := by
  have hMod : (p + q) % 3 = (p % 3 + q % 3) % 3 := Nat.add_mod p q 3
  have hp : p % 3 < 3 := Nat.mod_lt p (by decide)
  have hq : q % 3 < 3 := Nat.mod_lt q (by decide)
  unfold mpgcOmegaNinth; rw [hMod]
  revert hp hq; generalize p % 3 = r; generalize q % 3 = s
  intro hr hs; interval_cases r <;> interval_cases s <;> decide

private theorem mpgc_omegaNinth_star (p : ℕ) :
    star (mpgcOmegaNinth p) = mpgcOmegaNinth (3 - p % 3) := by
  have hp : p % 3 < 3 := Nat.mod_lt p (by decide)
  unfold mpgcOmegaNinth; revert hp; generalize p % 3 = r
  intro hr; interval_cases r <;> decide

private theorem mpgc_omegaC_mul (p q : ℕ) :
    mpgcOmegaC p * mpgcOmegaC q = mpgcOmegaC (p + q) := by
  have hMod : (p + q) % 3 = (p % 3 + q % 3) % 3 := Nat.add_mod p q 3
  have hp : p % 3 < 3 := Nat.mod_lt p (by decide)
  have hq : q % 3 < 3 := Nat.mod_lt q (by decide)
  unfold mpgcOmegaC; rw [hMod]
  have hW2 : Vibe.Base.BinaryTetrahedral.omegaC * Vibe.Base.BinaryTetrahedral.omegaC =
      Vibe.Base.BinaryTetrahedral.omegaC2 := by
    rw [← sq, Vibe.Base.BinaryTetrahedral.omegaC_sq]
  have hW3 : Vibe.Base.BinaryTetrahedral.omegaC * Vibe.Base.BinaryTetrahedral.omegaC2 = 1 := by
    rw [← Vibe.Base.BinaryTetrahedral.omegaC_sq, ← pow_succ', Vibe.Base.BinaryTetrahedral.omegaC_cube]
  have hW3' : Vibe.Base.BinaryTetrahedral.omegaC2 * Vibe.Base.BinaryTetrahedral.omegaC = 1 := by
    rw [mul_comm, hW3]
  have hW4 : Vibe.Base.BinaryTetrahedral.omegaC2 * Vibe.Base.BinaryTetrahedral.omegaC2 =
      Vibe.Base.BinaryTetrahedral.omegaC := by
    rw [← sq, Vibe.Base.BinaryTetrahedral.omegaC2_sq]
  revert hp hq; generalize p % 3 = r; generalize q % 3 = s
  intro hr hs; interval_cases r <;> interval_cases s <;> simp [hW2, hW3, hW3', hW4]

private theorem mpgc_omegaC_star (p : ℕ) :
    star (mpgcOmegaC p) = mpgcOmegaC (3 - p % 3) := by
  have hp : p % 3 < 3 := Nat.mod_lt p (by decide)
  unfold mpgcOmegaC
  have hStarW2 : star Vibe.Base.BinaryTetrahedral.omegaC2 = Vibe.Base.BinaryTetrahedral.omegaC := by
    rw [← Vibe.Base.BinaryTetrahedral.star_omegaC, star_star]
  revert hp; generalize p % 3 = r
  intro hr; interval_cases r <;> simp [Vibe.Base.BinaryTetrahedral.star_omegaC, hStarW2]

private theorem mpgc_omegaC_det_prod (c a : ℕ) :
    mpgcOmegaC c * mpgcOmegaC (c + a) * mpgcOmegaC (c + a * 2) = 1 := by
  rw [mpgc_omegaC_mul, mpgc_omegaC_mul]
  have h3 : (c + (c + a) + (c + a * 2)) % 3 = 0 := by omega
  unfold mpgcOmegaC; rw [h3]; rfl

private theorem mpgc_d27Mul_zero_left : ∀ g : Fin 27, mpgcD27Mul 0 g = g := by decide
private theorem mpgc_d27Mul_zero_right : ∀ g : Fin 27, mpgcD27Mul g 0 = g := by decide
private theorem mpgc_d27Mul_inv_left : ∀ g : Fin 27, mpgcD27Mul (mpgcD27Inv g) g = 0 := by decide
private theorem mpgc_d27Mul_inv_right : ∀ g : Fin 27, mpgcD27Mul g (mpgcD27Inv g) = 0 := by decide
private theorem mpgc_d27Mul_assoc : ∀ g h k : Fin 27,
    mpgcD27Mul (mpgcD27Mul g h) k = mpgcD27Mul g (mpgcD27Mul h k) := by
  intro g; fin_cases g <;> decide

private theorem mpgc_ite_sum3 {α : Type*} [AddMonoid α] (x : Fin 3) (v : α) :
    (if (0 : Fin 3) = x then v else 0) +
    (if (1 : Fin 3) = x then v else 0) +
    (if (2 : Fin 3) = x then v else 0) = v := by
  fin_cases x <;> simp

private theorem mpgc_d27MatNinth_zero : mpgcD27MatNinth 0 = 1 := by
  apply Matrix.ext; intro i j; fin_cases i <;> fin_cases j <;> decide

private theorem mpgc_d27MatNinth_mul (g h : Fin 27) :
    mpgcD27MatNinth (mpgcD27Mul g h) = mpgcD27MatNinth g * mpgcD27MatNinth h := by
  apply Matrix.ext; intro i j
  rw [Matrix.mul_apply, Fin.sum_univ_three]
  set k0 : Fin 3 := ⟨(i.val + 3 - mpgcD27B g) % 3, Nat.mod_lt _ (by decide)⟩
  have hModShift :
      ((i.val + 3 - mpgcD27B g) % 3 + 3 - mpgcD27B h) % 3 =
        (i.val + 3 - (mpgcD27B g + mpgcD27B h) % 3) % 3 := by
    have hb1 : mpgcD27B g < 3 := Nat.mod_lt _ (by decide)
    have hb2 : mpgcD27B h < 3 := Nat.mod_lt _ (by decide)
    have hi : i.val < 3 := i.isLt
    omega
  have hExpEq :
      (mpgcD27C g + mpgcD27A g * i.val +
        (mpgcD27C h + mpgcD27A h * ((i.val + 3 - mpgcD27B g) % 3))) % 3 =
      ((mpgcD27C g + mpgcD27C h + 2 * mpgcD27B g * mpgcD27A h) % 3 +
        ((mpgcD27A g + mpgcD27A h) % 3) * i.val) % 3 := by
    have hb1 : mpgcD27B g < 3 := Nat.mod_lt _ (by decide)
    have hi : i.val < 3 := i.isLt
    revert hb1 hi
    generalize mpgcD27B g = b1; generalize i.val = iv
    intro hb1 hi; interval_cases b1 <;> interval_cases iv <;> omega
  have hTerm : ∀ k : Fin 3,
      mpgcD27MatNinth g i k * mpgcD27MatNinth h k j =
        if k = k0 then
          if (i.val + 3 - (mpgcD27B g + mpgcD27B h) % 3) % 3 = j.val then
            mpgcOmegaNinth ((mpgcD27C g + mpgcD27C h + 2 * mpgcD27B g * mpgcD27A h) % 3 +
              ((mpgcD27A g + mpgcD27A h) % 3) * i.val)
          else 0
        else 0 := by
    intro k
    unfold mpgcD27MatNinth
    simp only [Matrix.of_apply]
    by_cases hk : k = k0
    · subst hk
      simp only [k0, ↓reduceIte]
      rw [hModShift]
      by_cases hj : (i.val + 3 - (mpgcD27B g + mpgcD27B h) % 3) % 3 = j.val
      · simp only [hj, ↓reduceIte, mpgc_omegaNinth_mul]
        exact mpgc_omegaNinth_eq_of_mod hExpEq
      · simp only [hj, ↓reduceIte, mul_zero]
    · have hNe : (i.val + 3 - mpgcD27B g) % 3 ≠ k.val := fun hEq => hk (Fin.ext hEq.symm)
      simp only [hk, hNe, ↓reduceIte, zero_mul]
  rw [hTerm 0, hTerm 1, hTerm 2, mpgc_ite_sum3]
  unfold mpgcD27MatNinth mpgcD27Mul mpgcD27A mpgcD27B mpgcD27C
  simp only [Matrix.of_apply]
  have hA : ((9 * ((g.val / 9 + h.val / 9 + 2 * (g.val % 3) * (h.val / 3 % 3)) % 3) +
      3 * ((g.val / 3 % 3 + h.val / 3 % 3) % 3) + (g.val % 3 + h.val % 3) % 3) / 3 % 3) =
      (g.val / 3 % 3 + h.val / 3 % 3) % 3 := by omega
  have hB : (9 * ((g.val / 9 + h.val / 9 + 2 * (g.val % 3) * (h.val / 3 % 3)) % 3) +
      3 * ((g.val / 3 % 3 + h.val / 3 % 3) % 3) + (g.val % 3 + h.val % 3) % 3) % 3 =
      (g.val % 3 + h.val % 3) % 3 := by omega
  have hC : (9 * ((g.val / 9 + h.val / 9 + 2 * (g.val % 3) * (h.val / 3 % 3)) % 3) +
      3 * ((g.val / 3 % 3 + h.val / 3 % 3) % 3) + (g.val % 3 + h.val % 3) % 3) / 9 =
      (g.val / 9 + h.val / 9 + 2 * (g.val % 3) * (h.val / 3 % 3)) % 3 := by omega
  rw [hA, hB, hC]

private theorem mpgc_d27A_inv : ∀ g : Fin 27, mpgcD27A (mpgcD27Inv g) = (3 - mpgcD27A g) % 3 := by
  decide
private theorem mpgc_d27B_inv : ∀ g : Fin 27, mpgcD27B (mpgcD27Inv g) = (3 - mpgcD27B g) % 3 := by
  decide
private theorem mpgc_d27C_inv : ∀ g : Fin 27,
    mpgcD27C (mpgcD27Inv g) = (3 - mpgcD27C g + 2 * mpgcD27A g * mpgcD27B g) % 3 := by
  decide

private theorem mpgc_d27MatNinth_conjTranspose (g : Fin 27) :
    (mpgcD27MatNinth g)ᴴ = mpgcD27MatNinth (mpgcD27Inv g) := by
  apply Matrix.ext; intro i j
  simp only [Matrix.conjTranspose_apply, mpgcD27MatNinth, Matrix.of_apply,
    mpgc_d27A_inv, mpgc_d27B_inv, mpgc_d27C_inv]
  have hIff : (j.val + 3 - mpgcD27B g) % 3 = i.val ↔
      (i.val + 3 - (3 - mpgcD27B g) % 3) % 3 = j.val := by
    have hb : mpgcD27B g < 3 := Nat.mod_lt _ (by decide)
    have hi : i.val < 3 := i.isLt
    have hj : j.val < 3 := j.isLt
    omega
  by_cases hCond : (j.val + 3 - mpgcD27B g) % 3 = i.val
  · have hCond2 : (i.val + 3 - (3 - mpgcD27B g) % 3) % 3 = j.val := hIff.mp hCond
    simp only [hCond, hCond2, ↓reduceIte, mpgc_omegaNinth_star]
    apply mpgc_omegaNinth_eq_of_mod
    have ha : mpgcD27A g < 3 := Nat.mod_lt _ (by decide)
    have hb : mpgcD27B g < 3 := Nat.mod_lt _ (by decide)
    have hc : mpgcD27C g < 3 := by unfold mpgcD27C; omega
    have hi : i.val < 3 := i.isLt
    have hj : j.val < 3 := j.isLt
    revert hb hi hj hCond
    generalize mpgcD27B g = b; generalize i.val = iv; generalize j.val = jv
    intro hb hi hj hCond
    interval_cases b <;> interval_cases iv <;> interval_cases jv <;> omega
  · have hCond2 : ¬ ((i.val + 3 - (3 - mpgcD27B g) % 3) % 3 = j.val) := fun h => hCond (hIff.mpr h)
    simp only [hCond, hCond2, ↓reduceIte, star_zero]

private theorem mpgc_d27MatNinth_unit_left (g : Fin 27) :
    (mpgcD27MatNinth g)ᴴ * mpgcD27MatNinth g = 1 := by
  rw [mpgc_d27MatNinth_conjTranspose, ← mpgc_d27MatNinth_mul, mpgc_d27Mul_inv_left,
    mpgc_d27MatNinth_zero]

private theorem mpgc_d27MatNinth_det (g : Fin 27) : (mpgcD27MatNinth g).det = 1 := by
  rw [Matrix.det_fin_three]; revert g; decide

private theorem mpgc_d27MatC_zero : mpgcD27MatC 0 = 1 := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [mpgcD27MatC, mpgcD27A, mpgcD27B, mpgcD27C, mpgcOmegaC]

private theorem mpgc_d27MatC_mul (g h : Fin 27) :
    mpgcD27MatC (mpgcD27Mul g h) = mpgcD27MatC g * mpgcD27MatC h := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_three]
  set k0 : Fin 3 := ⟨(i.val + 3 - mpgcD27B g) % 3, Nat.mod_lt _ (by decide)⟩
  have hModShift :
      ((i.val + 3 - mpgcD27B g) % 3 + 3 - mpgcD27B h) % 3 =
        (i.val + 3 - (mpgcD27B g + mpgcD27B h) % 3) % 3 := by
    have hb1 : mpgcD27B g < 3 := Nat.mod_lt _ (by decide)
    have hb2 : mpgcD27B h < 3 := Nat.mod_lt _ (by decide)
    have hi : i.val < 3 := i.isLt
    omega
  have hExpEq :
      (mpgcD27C g + mpgcD27A g * i.val +
        (mpgcD27C h + mpgcD27A h * ((i.val + 3 - mpgcD27B g) % 3))) % 3 =
      ((mpgcD27C g + mpgcD27C h + 2 * mpgcD27B g * mpgcD27A h) % 3 +
        ((mpgcD27A g + mpgcD27A h) % 3) * i.val) % 3 := by
    have hb1 : mpgcD27B g < 3 := Nat.mod_lt _ (by decide)
    have hi : i.val < 3 := i.isLt
    revert hb1 hi
    generalize mpgcD27B g = b1; generalize i.val = iv
    intro hb1 hi; interval_cases b1 <;> interval_cases iv <;> omega
  have hTerm : ∀ k : Fin 3,
      mpgcD27MatC g i k * mpgcD27MatC h k j =
        if k = k0 then
          if (i.val + 3 - (mpgcD27B g + mpgcD27B h) % 3) % 3 = j.val then
            mpgcOmegaC ((mpgcD27C g + mpgcD27C h + 2 * mpgcD27B g * mpgcD27A h) % 3 +
              ((mpgcD27A g + mpgcD27A h) % 3) * i.val)
          else 0
        else 0 := by
    intro k
    unfold mpgcD27MatC; simp only [Matrix.of_apply]
    by_cases hk : k = k0
    · subst hk; simp only [k0, ↓reduceIte]; rw [hModShift]
      by_cases hj : (i.val + 3 - (mpgcD27B g + mpgcD27B h) % 3) % 3 = j.val
      · simp only [hj, ↓reduceIte, mpgc_omegaC_mul]
        exact mpgc_omegaC_eq_of_mod hExpEq
      · simp only [hj, ↓reduceIte, mul_zero]
    · have hNe : (i.val + 3 - mpgcD27B g) % 3 ≠ k.val := fun hEq => hk (Fin.ext hEq.symm)
      simp only [hk, hNe, ↓reduceIte, zero_mul]
  rw [hTerm 0, hTerm 1, hTerm 2, mpgc_ite_sum3]
  unfold mpgcD27MatC mpgcD27Mul mpgcD27A mpgcD27B mpgcD27C
  simp only [Matrix.of_apply]
  have hA : ((9 * ((g.val / 9 + h.val / 9 + 2 * (g.val % 3) * (h.val / 3 % 3)) % 3) +
      3 * ((g.val / 3 % 3 + h.val / 3 % 3) % 3) + (g.val % 3 + h.val % 3) % 3) / 3 % 3) =
      (g.val / 3 % 3 + h.val / 3 % 3) % 3 := by omega
  have hB : (9 * ((g.val / 9 + h.val / 9 + 2 * (g.val % 3) * (h.val / 3 % 3)) % 3) +
      3 * ((g.val / 3 % 3 + h.val / 3 % 3) % 3) + (g.val % 3 + h.val % 3) % 3) % 3 =
      (g.val % 3 + h.val % 3) % 3 := by omega
  have hC : (9 * ((g.val / 9 + h.val / 9 + 2 * (g.val % 3) * (h.val / 3 % 3)) % 3) +
      3 * ((g.val / 3 % 3 + h.val / 3 % 3) % 3) + (g.val % 3 + h.val % 3) % 3) / 9 =
      (g.val / 9 + h.val / 9 + 2 * (g.val % 3) * (h.val / 3 % 3)) % 3 := by omega
  rw [hA, hB, hC]

private theorem mpgc_d27MatC_conjTranspose (g : Fin 27) :
    (mpgcD27MatC g)ᴴ = mpgcD27MatC (mpgcD27Inv g) := by
  ext i j
  simp only [Matrix.conjTranspose_apply, mpgcD27MatC, Matrix.of_apply,
    mpgc_d27A_inv, mpgc_d27B_inv, mpgc_d27C_inv]
  have hIff : (j.val + 3 - mpgcD27B g) % 3 = i.val ↔
      (i.val + 3 - (3 - mpgcD27B g) % 3) % 3 = j.val := by
    have hb : mpgcD27B g < 3 := Nat.mod_lt _ (by decide)
    have hi : i.val < 3 := i.isLt
    have hj : j.val < 3 := j.isLt
    omega
  by_cases hCond : (j.val + 3 - mpgcD27B g) % 3 = i.val
  · have hCond2 : (i.val + 3 - (3 - mpgcD27B g) % 3) % 3 = j.val := hIff.mp hCond
    simp only [hCond, hCond2, ↓reduceIte, mpgc_omegaC_star]
    apply mpgc_omegaC_eq_of_mod
    have ha : mpgcD27A g < 3 := Nat.mod_lt _ (by decide)
    have hb : mpgcD27B g < 3 := Nat.mod_lt _ (by decide)
    have hc : mpgcD27C g < 3 := by unfold mpgcD27C; omega
    have hi : i.val < 3 := i.isLt
    have hj : j.val < 3 := j.isLt
    revert hb hi hj hCond
    generalize mpgcD27B g = b; generalize i.val = iv; generalize j.val = jv
    intro hb hi hj hCond
    interval_cases b <;> interval_cases iv <;> interval_cases jv <;> omega
  · have hCond2 : ¬ ((i.val + 3 - (3 - mpgcD27B g) % 3) % 3 = j.val) := fun h => hCond (hIff.mpr h)
    simp only [hCond, hCond2, ↓reduceIte, star_zero]

private theorem mpgc_d27MatC_det (g : Fin 27) : (mpgcD27MatC g).det = 1 := by
  rw [Matrix.det_fin_three]
  have hb : mpgcD27B g < 3 := Nat.mod_lt _ (by decide)
  unfold mpgcD27MatC
  simp only [Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
  revert hb; generalize mpgcD27B g = b; intro hb
  interval_cases b <;> simp [mpgc_omegaC_det_prod]

private theorem mpgc_rep2_conjTranspose (w : Fin 24) :
    (Vibe.Base.BinaryTetrahedral.rep2 w)ᴴ =
      Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv w) := by
  have hRight : Vibe.Base.BinaryTetrahedral.rep2 w * (Vibe.Base.BinaryTetrahedral.rep2 w)ᴴ = 1 := by
    have hU := Matrix.mem_unitaryGroup_iff.mp (Vibe.Base.BinaryTetrahedral.rep2_unitary w)
    rwa [Matrix.star_eq_conjTranspose] at hU
  have hInv :
      Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv w) *
        Vibe.Base.BinaryTetrahedral.rep2 w = 1 := by
    rw [← Vibe.Base.BinaryTetrahedral.rep2_mul, Vibe.Base.BinaryTetrahedral.sl23Mul_inv_left,
      Vibe.Base.BinaryTetrahedral.rep2_zero]
  calc (Vibe.Base.BinaryTetrahedral.rep2 w)ᴴ
      = 1 * (Vibe.Base.BinaryTetrahedral.rep2 w)ᴴ := (Matrix.one_mul _).symm
    _ = (Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv w) *
          Vibe.Base.BinaryTetrahedral.rep2 w) * (Vibe.Base.BinaryTetrahedral.rep2 w)ᴴ := by rw [hInv]
    _ = Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv w) *
          (Vibe.Base.BinaryTetrahedral.rep2 w * (Vibe.Base.BinaryTetrahedral.rep2 w)ᴴ) := by
        rw [Matrix.mul_assoc]
    _ = Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv w) := by
        rw [hRight, Matrix.mul_one]

private theorem mpgc_prod648Rep6_zero : mpgcProd648Rep6 (0, 0) = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [mpgcProd648Rep6, mpgcFin6Weak, mpgcFin6Color, Vibe.Base.BinaryTetrahedral.rep2_zero,
      mpgc_d27MatC_zero]

private theorem mpgc_prod648Rep6_mul (x y : MpgcProd648) :
    mpgcProd648Rep6 (mpgcProd648Mul x y) = mpgcProd648Rep6 x * mpgcProd648Rep6 y := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_six]
  simp only [mpgcProd648Rep6, mpgcProd648Mul, Matrix.of_apply,
    Vibe.Base.BinaryTetrahedral.rep2_mul, mpgc_d27MatC_mul,
    Matrix.mul_apply, Fin.sum_univ_two, Fin.sum_univ_three]
  have hW0 : mpgcFin6Weak 0 = 0 := rfl
  have hW1 : mpgcFin6Weak 1 = 0 := rfl
  have hW2 : mpgcFin6Weak 2 = 0 := rfl
  have hW3 : mpgcFin6Weak 3 = 1 := rfl
  have hW4 : mpgcFin6Weak 4 = 1 := rfl
  have hW5 : mpgcFin6Weak 5 = 1 := rfl
  have hC0 : mpgcFin6Color 0 = 0 := rfl
  have hC1 : mpgcFin6Color 1 = 1 := rfl
  have hC2 : mpgcFin6Color 2 = 2 := rfl
  have hC3 : mpgcFin6Color 3 = 0 := rfl
  have hC4 : mpgcFin6Color 4 = 1 := rfl
  have hC5 : mpgcFin6Color 5 = 2 := rfl
  rw [hW0, hW1, hW2, hW3, hW4, hW5, hC0, hC1, hC2, hC3, hC4, hC5]
  ring

private theorem mpgc_prod648Rep6_conjTranspose (x : MpgcProd648) :
    (mpgcProd648Rep6 x)ᴴ = mpgcProd648Rep6 (mpgcProd648Inv x) := by
  ext i j
  simp only [Matrix.conjTranspose_apply, mpgcProd648Rep6, mpgcProd648Inv, Matrix.of_apply, star_mul']
  have h2 := congrFun (congrFun (mpgc_rep2_conjTranspose x.2) (mpgcFin6Weak i)) (mpgcFin6Weak j)
  have h3 := congrFun (congrFun (mpgc_d27MatC_conjTranspose x.1) (mpgcFin6Color i)) (mpgcFin6Color j)
  simp only [Matrix.conjTranspose_apply] at h2 h3
  rw [h2, h3, mul_comm]

private theorem mpgc_omegaC_ne_zero (k : ℕ) : mpgcOmegaC k ≠ 0 := by
  have hk : k % 3 < 3 := Nat.mod_lt k (by decide)
  unfold mpgcOmegaC
  revert hk; generalize k % 3 = r; intro hr
  interval_cases r
  · exact one_ne_zero
  · intro hEq
    have hre := congrArg Complex.re hEq
    simp [Vibe.Base.BinaryTetrahedral.omegaC] at hre
  · intro hEq
    have hre := congrArg Complex.re hEq
    simp [Vibe.Base.BinaryTetrahedral.omegaC2] at hre

private theorem mpgc_omegaC_eq_one_mod (k : ℕ) (hEq : mpgcOmegaC k = 1) : k % 3 = 0 := by
  have hk : k % 3 < 3 := Nat.mod_lt k (by decide)
  unfold mpgcOmegaC at hEq
  generalize k % 3 = r at hk hEq
  interval_cases r
  · rfl
  · exfalso
    have hre := congrArg Complex.re hEq
    simp [Vibe.Base.BinaryTetrahedral.omegaC] at hre
    norm_num at hre
  · exfalso
    have hre := congrArg Complex.re hEq
    simp [Vibe.Base.BinaryTetrahedral.omegaC2] at hre
    norm_num at hre

private theorem mpgc_d27MatC_eq_one_imp (g : Fin 27) (h : mpgcD27MatC g = 1) : g = 0 := by
  have h00 := congrFun (congrFun h 0) 0
  simp only [mpgcD27MatC, Matrix.of_apply, Matrix.one_apply_eq, Fin.val_zero, mul_zero, add_zero] at h00
  have hbCond : (0 + 3 - mpgcD27B g) % 3 = 0 := by
    by_contra hne
    simp only [hne, ↓reduceIte] at h00
    exact zero_ne_one h00
  have hb0 : mpgcD27B g = 0 := by
    have hb : mpgcD27B g < 3 := Nat.mod_lt _ (by decide)
    omega
  simp only [hbCond, ↓reduceIte] at h00
  have hc0 : mpgcD27C g = 0 := by
    have hmod := mpgc_omegaC_eq_one_mod (mpgcD27C g) h00
    have hc : mpgcD27C g < 3 := by unfold mpgcD27C; omega
    omega
  have h11 := congrFun (congrFun h 1) 1
  simp only [mpgcD27MatC, Matrix.of_apply, Matrix.one_apply_eq, Fin.val_one, mul_one, hb0, hc0,
    zero_add, ↓reduceIte] at h11
  have ha0 : mpgcD27A g = 0 := by
    have hmod := mpgc_omegaC_eq_one_mod (mpgcD27A g) h11
    have ha : mpgcD27A g < 3 := Nat.mod_lt _ (by decide)
    omega
  apply Fin.ext
  unfold mpgcD27A at ha0
  unfold mpgcD27B at hb0
  unfold mpgcD27C at hc0
  omega

private theorem mpgc_rep2Int_eq_zero_dec :
    ∀ w : Fin 24,
      (∀ i j : Fin 2, Vibe.Base.BinaryTetrahedral.rep2Int w i j =
        Vibe.Base.BinaryTetrahedral.rep2Int 0 i j) → w = 0 := by
  decide

private theorem mpgc_gToC_inj : Function.Injective Vibe.Base.Q8.gToC := by
  intro x y h
  have hre := congrArg Complex.re h
  have him := congrArg Complex.im h
  simp only [Vibe.Base.Q8.gToC, Complex.add_re, Complex.intCast_re, Complex.mul_re,
    Complex.I_re, mul_zero, Complex.intCast_im, Complex.I_im, mul_one, sub_zero, add_zero,
    Complex.add_im, Complex.mul_im, zero_add] at hre him
  exact Prod.ext (Int.cast_injective (α := ℝ) hre) (Int.cast_injective (α := ℝ) him)

private theorem mpgc_rep2_eq_one_imp (w : Fin 24) (h : Vibe.Base.BinaryTetrahedral.rep2 w = 1) :
    w = 0 := by
  rw [← Vibe.Base.BinaryTetrahedral.rep2_zero] at h
  apply mpgc_rep2Int_eq_zero_dec w
  intro i j
  have hij := congrFun (congrFun h i) j
  simp only [Vibe.Base.BinaryTetrahedral.rep2, Matrix.of_apply] at hij
  have hHalf : (1 / 2 : ℂ) ≠ 0 := by norm_num
  exact mpgc_gToC_inj (mul_left_cancel₀ hHalf hij)

private theorem mpgc_prod648Rep6_eq_one (x : MpgcProd648) (h : mpgcProd648Rep6 x = 1) :
    x = (0, 0) := by
  rcases x with ⟨g, w⟩
  set j0 : Fin 3 := ⟨(3 - mpgcD27B g) % 3, Nat.mod_lt _ (by decide)⟩
  have hMat0j0 : mpgcD27MatC g 0 j0 ≠ 0 := by
    unfold mpgcD27MatC
    simp only [Matrix.of_apply, Fin.val_zero, zero_add, mul_zero, add_zero, j0, ↓reduceIte]
    exact mpgc_omegaC_ne_zero (mpgcD27C g)
  set k0 : Fin 6 := ⟨j0.val, by omega⟩
  set k3 : Fin 6 := ⟨3 + j0.val, by omega⟩
  have hWk0 : mpgcFin6Weak k0 = 0 := by
    have hj : j0.val < 3 := j0.isLt
    unfold mpgcFin6Weak; dsimp only [k0]; interval_cases j0.val <;> rfl
  have hCk0 : mpgcFin6Color k0 = j0 := by
    apply Fin.ext
    have hj : j0.val < 3 := j0.isLt
    unfold mpgcFin6Color; dsimp only [k0]; interval_cases j0.val <;> rfl
  have hWk3 : mpgcFin6Weak k3 = 1 := by
    have hj : j0.val < 3 := j0.isLt
    unfold mpgcFin6Weak; dsimp only [k3]; interval_cases j0.val <;> rfl
  have hCk3 : mpgcFin6Color k3 = j0 := by
    apply Fin.ext
    have hj : j0.val < 3 := j0.isLt
    unfold mpgcFin6Color; dsimp only [k3]; interval_cases j0.val <;> rfl
  have h01 : Vibe.Base.BinaryTetrahedral.rep2 w 0 1 = 0 := by
    have hEnt := congrFun (congrFun h 0) k3
    have hNe : (0 : Fin 6) ≠ k3 := by
      intro heq
      have hv := congrArg Fin.val heq
      dsimp only [Fin.val_zero, k3] at hv
      omega
    rw [Matrix.one_apply_ne hNe] at hEnt
    simp only [mpgcProd648Rep6, Matrix.of_apply, hWk3, hCk3] at hEnt
    have hW0 : mpgcFin6Weak 0 = 0 := rfl
    have hC0 : mpgcFin6Color 0 = 0 := rfl
    rw [hW0, hC0] at hEnt
    exact (mul_eq_zero.mp hEnt).resolve_right hMat0j0
  have h10 : Vibe.Base.BinaryTetrahedral.rep2 w 1 0 = 0 := by
    have hEnt := congrFun (congrFun h 3) k0
    have hNe : (3 : Fin 6) ≠ k0 := by
      intro heq
      have hv := congrArg Fin.val heq
      dsimp only [k0] at hv
      have hj : j0.val < 3 := j0.isLt
      omega
    rw [Matrix.one_apply_ne hNe] at hEnt
    simp only [mpgcProd648Rep6, Matrix.of_apply, hWk0, hCk0] at hEnt
    have hW3 : mpgcFin6Weak 3 = 1 := rfl
    have hC3 : mpgcFin6Color 3 = 0 := rfl
    rw [hW3, hC3] at hEnt
    exact (mul_eq_zero.mp hEnt).resolve_right hMat0j0
  have h00Ent := congrFun (congrFun h 0) 0
  rw [Matrix.one_apply_eq] at h00Ent
  simp only [mpgcProd648Rep6, Matrix.of_apply] at h00Ent
  have hW0 : mpgcFin6Weak 0 = 0 := rfl
  have hC0 : mpgcFin6Color 0 = 0 := rfl
  rw [hW0, hC0] at h00Ent
  have hMat00Ne : mpgcD27MatC g 0 0 ≠ 0 := right_ne_zero_of_mul_eq_one h00Ent
  have h33Ent := congrFun (congrFun h 3) 3
  rw [Matrix.one_apply_eq] at h33Ent
  simp only [mpgcProd648Rep6, Matrix.of_apply] at h33Ent
  have hW3 : mpgcFin6Weak 3 = 1 := rfl
  have hC3 : mpgcFin6Color 3 = 0 := rfl
  rw [hW3, hC3] at h33Ent
  have hDiagEq : Vibe.Base.BinaryTetrahedral.rep2 w 1 1 =
      Vibe.Base.BinaryTetrahedral.rep2 w 0 0 :=
    mul_right_cancel₀ hMat00Ne (h33Ent.trans h00Ent.symm)
  set lam : ℂ := Vibe.Base.BinaryTetrahedral.rep2 w 0 0
  have hLamSq : lam * lam = 1 := by
    have hDet := Vibe.Base.BinaryTetrahedral.rep2_det_one w
    rw [Matrix.det_fin_two, h01, h10, hDiagEq] at hDet
    simpa [lam] using hDet
  have hSmulOne : lam • mpgcD27MatC g = 1 := by
    ext p q
    set ip : Fin 6 := ⟨p.val, by omega⟩
    set jq : Fin 6 := ⟨q.val, by omega⟩
    have hWip : mpgcFin6Weak ip = 0 := by
      have hp : p.val < 3 := p.isLt
      unfold mpgcFin6Weak; dsimp only [ip]; interval_cases p.val <;> rfl
    have hWjq : mpgcFin6Weak jq = 0 := by
      have hq : q.val < 3 := q.isLt
      unfold mpgcFin6Weak; dsimp only [jq]; interval_cases q.val <;> rfl
    have hCip : mpgcFin6Color ip = p := by
      apply Fin.ext
      have hp : p.val < 3 := p.isLt
      unfold mpgcFin6Color; dsimp only [ip]; interval_cases p.val <;> rfl
    have hCjq : mpgcFin6Color jq = q := by
      apply Fin.ext
      have hq : q.val < 3 := q.isLt
      unfold mpgcFin6Color; dsimp only [jq]; interval_cases q.val <;> rfl
    have hEnt := congrFun (congrFun h ip) jq
    simp only [mpgcProd648Rep6, Matrix.of_apply, hWip, hWjq, hCip, hCjq] at hEnt
    simp only [Matrix.smul_apply, smul_eq_mul]
    rw [show lam = Vibe.Base.BinaryTetrahedral.rep2 w 0 0 from rfl, hEnt]
    by_cases hpq : p = q
    · subst hpq
      have hij : ip = jq := Fin.ext rfl
      rw [hij, Matrix.one_apply_eq, Matrix.one_apply_eq]
    · have hij : ip ≠ jq := fun heq => hpq (Fin.ext (@congrArg (Fin 6) ℕ ip jq Fin.val heq))
      rw [Matrix.one_apply_ne hij, Matrix.one_apply_ne hpq]
  have hLamCube : lam ^ 3 = 1 := by
    have hDet := congrArg Matrix.det hSmulOne
    rw [Matrix.det_smul, Fintype.card_fin, mpgc_d27MatC_det g, mul_one, Matrix.det_one] at hDet
    exact hDet
  have hLamOne : lam = 1 := by
    calc lam = lam * 1 := (mul_one lam).symm
      _ = lam * (lam * lam) := by rw [hLamSq]
      _ = lam ^ 3 := by ring
      _ = 1 := hLamCube
  have hWOne : Vibe.Base.BinaryTetrahedral.rep2 w = 1 := by
    ext i j
    fin_cases i <;> fin_cases j
    · simpa [lam] using hLamOne
    · simp [h01]
    · simp [h10]
    · simpa [hDiagEq, lam] using hLamOne
  have hGOne : mpgcD27MatC g = 1 := by
    simpa [hLamOne] using hSmulOne
  exact Prod.ext (mpgc_d27MatC_eq_one_imp g hGOne) (mpgc_rep2_eq_one_imp w hWOne)

private theorem mpgc_prod648Rep6_inj : Function.Injective mpgcProd648Rep6 := by
  intro x y hxy
  have hProdId : ∀ z : MpgcProd648,
      mpgcProd648Mul (0, 0) z = z ∧ mpgcProd648Mul z (0, 0) = z ∧
      mpgcProd648Mul (mpgcProd648Inv z) z = (0, 0) ∧
      mpgcProd648Mul z (mpgcProd648Inv z) = (0, 0) := fun z =>
    ⟨Prod.ext (mpgc_d27Mul_zero_left z.1) (Vibe.Base.BinaryTetrahedral.sl23Mul_zero_left z.2),
     Prod.ext (mpgc_d27Mul_zero_right z.1) (Vibe.Base.BinaryTetrahedral.sl23Mul_zero_right z.2),
     Prod.ext (mpgc_d27Mul_inv_left z.1) (Vibe.Base.BinaryTetrahedral.sl23Mul_inv_left z.2),
     Prod.ext (mpgc_d27Mul_inv_right z.1) (Vibe.Base.BinaryTetrahedral.sl23Mul_inv_right z.2)⟩
  have hProdAssoc : ∀ a b c : MpgcProd648,
      mpgcProd648Mul (mpgcProd648Mul a b) c = mpgcProd648Mul a (mpgcProd648Mul b c) := fun a b c =>
    Prod.ext (mpgc_d27Mul_assoc a.1 b.1 c.1)
      (Vibe.Base.BinaryTetrahedral.sl23Mul_assoc a.2 b.2 c.2)
  have hKer : mpgcProd648Rep6 (mpgcProd648Mul x (mpgcProd648Inv y)) = 1 := by
    rw [mpgc_prod648Rep6_mul, hxy, ← mpgc_prod648Rep6_mul, (hProdId y).2.2.2, mpgc_prod648Rep6_zero]
  have hEq0 : mpgcProd648Mul x (mpgcProd648Inv y) = (0, 0) :=
    mpgc_prod648Rep6_eq_one _ hKer
  calc x = mpgcProd648Mul x (0, 0) := ((hProdId x).2.1).symm
    _ = mpgcProd648Mul x (mpgcProd648Mul (mpgcProd648Inv y) y) := by rw [(hProdId y).2.2.1]
    _ = mpgcProd648Mul (mpgcProd648Mul x (mpgcProd648Inv y)) y := (hProdAssoc x _ y).symm
    _ = mpgcProd648Mul (0, 0) y := by rw [hEq0]
    _ = y := (hProdId y).1

/-- Headline Theorem 1: Exact `Δ(27)` order-27 Heisenberg-Weyl group axioms
    (`X^3 = Z^3 = ω^3 = 1`, `Z X = ω X Z`, `[Z, X] ≠ 0`, faithful unitary `det = 1` matrices
    over `ℤ[ζ₉]`) and exact direct-product group closure of `Δ(27) × 2T` (`|G| = 648`) with
    faithful injective `6 × 6` unitary representation on `ℂ²_weak ⊗ ℂ³_color`. -/
theorem thm_mpgc_delta27_heisenberg_weyl_and_product_648 :
    (Fintype.card (Fin 27) = 27 ∧
      (∀ g : Fin 27, mpgcD27Mul 0 g = g ∧ mpgcD27Mul g 0 = g ∧
        mpgcD27Mul (mpgcD27Inv g) g = 0 ∧ mpgcD27Mul g (mpgcD27Inv g) = 0) ∧
      (∀ g h k : Fin 27, mpgcD27Mul (mpgcD27Mul g h) k = mpgcD27Mul g (mpgcD27Mul h k))) ∧
    (mpgcD27MatNinth mpgcGenX * mpgcD27MatNinth mpgcGenX * mpgcD27MatNinth mpgcGenX = 1 ∧
      mpgcD27MatNinth mpgcGenZ * mpgcD27MatNinth mpgcGenZ * mpgcD27MatNinth mpgcGenZ = 1 ∧
      mpgcD27MatNinth mpgcGenW * mpgcD27MatNinth mpgcGenW * mpgcD27MatNinth mpgcGenW = 1 ∧
      mpgcD27MatNinth mpgcGenZ * mpgcD27MatNinth mpgcGenX =
        Vibe.Ninth.omega • (mpgcD27MatNinth mpgcGenX * mpgcD27MatNinth mpgcGenZ) ∧
      mpgcD27MatNinth mpgcGenZ * mpgcD27MatNinth mpgcGenX ≠
        mpgcD27MatNinth mpgcGenX * mpgcD27MatNinth mpgcGenZ) ∧
    (Function.Injective mpgcD27MatNinth ∧
      (∀ g h : Fin 27, mpgcD27MatNinth (mpgcD27Mul g h) = mpgcD27MatNinth g * mpgcD27MatNinth h) ∧
      (∀ g : Fin 27, (mpgcD27MatNinth g)ᴴ * mpgcD27MatNinth g = 1 ∧ (mpgcD27MatNinth g).det = 1)) ∧
    (Fintype.card MpgcProd648 = 648 ∧
      Function.Injective mpgcProd648Rep6 ∧
      (∀ x : MpgcProd648, mpgcProd648Mul (0, 0) x = x ∧ mpgcProd648Mul x (0, 0) = x ∧
        mpgcProd648Mul (mpgcProd648Inv x) x = (0, 0) ∧
        mpgcProd648Mul x (mpgcProd648Inv x) = (0, 0)) ∧
      (∀ x y z : MpgcProd648,
        mpgcProd648Mul (mpgcProd648Mul x y) z = mpgcProd648Mul x (mpgcProd648Mul y z)) ∧
      (∀ x y : MpgcProd648, mpgcProd648Rep6 (mpgcProd648Mul x y) = mpgcProd648Rep6 x * mpgcProd648Rep6 y) ∧
      (∀ x : MpgcProd648, (mpgcProd648Rep6 x)ᴴ * mpgcProd648Rep6 x = 1 ∧
        mpgcProd648Rep6 x * (mpgcProd648Rep6 x)ᴴ = 1)) := by
  have hInj : Function.Injective mpgcD27MatNinth := by
    have hDec : ∀ g h : Fin 27, mpgcD27MatNinth g = mpgcD27MatNinth h → g = h := by decide
    exact hDec
  have hCard648 : Fintype.card MpgcProd648 = 648 := by
    rw [Fintype.card_prod, Fintype.card_fin, Fintype.card_fin]
  have hProdId : ∀ x : MpgcProd648,
      mpgcProd648Mul (0, 0) x = x ∧ mpgcProd648Mul x (0, 0) = x ∧
      mpgcProd648Mul (mpgcProd648Inv x) x = (0, 0) ∧
      mpgcProd648Mul x (mpgcProd648Inv x) = (0, 0) := fun x =>
    ⟨Prod.ext (mpgc_d27Mul_zero_left x.1) (Vibe.Base.BinaryTetrahedral.sl23Mul_zero_left x.2),
     Prod.ext (mpgc_d27Mul_zero_right x.1) (Vibe.Base.BinaryTetrahedral.sl23Mul_zero_right x.2),
     Prod.ext (mpgc_d27Mul_inv_left x.1) (Vibe.Base.BinaryTetrahedral.sl23Mul_inv_left x.2),
     Prod.ext (mpgc_d27Mul_inv_right x.1) (Vibe.Base.BinaryTetrahedral.sl23Mul_inv_right x.2)⟩
  have hProdAssoc : ∀ x y z : MpgcProd648,
      mpgcProd648Mul (mpgcProd648Mul x y) z = mpgcProd648Mul x (mpgcProd648Mul y z) := fun x y z =>
    Prod.ext (mpgc_d27Mul_assoc x.1 y.1 z.1)
      (Vibe.Base.BinaryTetrahedral.sl23Mul_assoc x.2 y.2 z.2)
  have hProdUnit : ∀ x : MpgcProd648,
      (mpgcProd648Rep6 x)ᴴ * mpgcProd648Rep6 x = 1 ∧
      mpgcProd648Rep6 x * (mpgcProd648Rep6 x)ᴴ = 1 := fun x => by
    constructor
    · rw [mpgc_prod648Rep6_conjTranspose, ← mpgc_prod648Rep6_mul, (hProdId x).2.2.1,
        mpgc_prod648Rep6_zero]
    · rw [mpgc_prod648Rep6_conjTranspose, ← mpgc_prod648Rep6_mul, (hProdId x).2.2.2,
        mpgc_prod648Rep6_zero]
  exact ⟨⟨Fintype.card_fin 27,
      fun g => ⟨mpgc_d27Mul_zero_left g, mpgc_d27Mul_zero_right g,
        mpgc_d27Mul_inv_left g, mpgc_d27Mul_inv_right g⟩,
      mpgc_d27Mul_assoc⟩,
    ⟨by decide, by decide, by decide, by decide, by decide⟩,
    ⟨hInj, mpgc_d27MatNinth_mul,
      fun g => ⟨mpgc_d27MatNinth_unit_left g, mpgc_d27MatNinth_det g⟩⟩,
    ⟨hCard648, mpgc_prod648Rep6_inj, hProdId, hProdAssoc, mpgc_prod648Rep6_mul, hProdUnit⟩⟩

/-! ## Section 2: Octahedral 2-Sphere Combinatorics and Exact Non-Abelian Bianchi Cancellation -/

/-- The 12 oriented edges `(src, dst)` of the regular octahedron (`V = 6`, `E = 12`, `F = 8`):
    `0` north pole, `1..4` equatorial cycle, `5` south pole. -/
def mpgcOctEdge (e : Fin 12) : Fin 6 × Fin 6 :=
  match e.val with
  | 0 => (0, 1)
  | 1 => (0, 2)
  | 2 => (0, 3)
  | 3 => (0, 4)
  | 4 => (1, 2)
  | 5 => (2, 3)
  | 6 => (3, 4)
  | 7 => (4, 1)
  | 8 => (1, 5)
  | 9 => (2, 5)
  | 10 => (3, 5)
  | _ => (4, 5)

/-- The 8 oriented triangular plaquettes of the octahedron as ordered triples of vertices
    `(v0, v1, v2)` around the outward-oriented 2-sphere boundary. -/
def mpgcOctFaceVerts (f : Fin 8) : Fin 6 × Fin 6 × Fin 6 :=
  match f.val with
  | 0 => (0, 1, 2)
  | 1 => (0, 2, 3)
  | 2 => (0, 3, 4)
  | 3 => (0, 4, 1)
  | 4 => (5, 2, 1)
  | 5 => (5, 3, 2)
  | 6 => (5, 4, 3)
  | _ => (5, 1, 4)

/-- The 8 oriented triangular faces as ordered edge-sign triples `((e0, fwd0), (e1, fwd1), (e2, fwd2))`. -/
def mpgcOctFaceEdges (f : Fin 8) : (Fin 12 × Bool) × (Fin 12 × Bool) × (Fin 12 × Bool) :=
  match f.val with
  | 0 => ((⟨0, by decide⟩, true), (⟨4, by decide⟩, true), (⟨1, by decide⟩, false))
  | 1 => ((⟨1, by decide⟩, true), (⟨5, by decide⟩, true), (⟨2, by decide⟩, false))
  | 2 => ((⟨2, by decide⟩, true), (⟨6, by decide⟩, true), (⟨3, by decide⟩, false))
  | 3 => ((⟨3, by decide⟩, true), (⟨7, by decide⟩, true), (⟨0, by decide⟩, false))
  | 4 => ((⟨9, by decide⟩, false), (⟨4, by decide⟩, false), (⟨8, by decide⟩, true))
  | 5 => ((⟨10, by decide⟩, false), (⟨5, by decide⟩, false), (⟨9, by decide⟩, true))
  | 6 => ((⟨11, by decide⟩, false), (⟨6, by decide⟩, false), (⟨10, by decide⟩, true))
  | _ => ((⟨8, by decide⟩, false), (⟨7, by decide⟩, false), (⟨11, by decide⟩, true))

/-- Vertex degree in the octahedron graph. -/
def mpgcOctVertDeg (v : Fin 6) : ℕ :=
  (Finset.univ.filter fun e : Fin 12 => (mpgcOctEdge e).1 = v ∨ (mpgcOctEdge e).2 = v).card

/-- Number of triangular plaquettes incident to vertex `v`. -/
def mpgcOctVertFaces (v : Fin 6) : ℕ :=
  (Finset.univ.filter fun f : Fin 8 =>
    let t := mpgcOctFaceVerts f
    t.1 = v ∨ t.2.1 = v ∨ t.2.2 = v).card

/-- Count of occurrences of oriented edge `(e, dir)` across all 8 faces. -/
def mpgcOctEdgeDirCount (e : Fin 12) (dir : Bool) : ℕ :=
  ∑ f : Fin 8,
    let fe := mpgcOctFaceEdges f
    (if fe.1 = (e, dir) then 1 else 0) +
    (if fe.2.1 = (e, dir) then 1 else 0) +
    (if fe.2.2 = (e, dir) then 1 else 0)

/-- Oriented link element `u e` if `fwd = true`, or `(u e)⁻¹` if `fwd = false`, in any group `G`. -/
def mpgcStepG {G : Type*} [Group G] (u : Fin 12 → G) (s : Fin 12 × Bool) : G :=
  if s.2 then u s.1 else (u s.1)⁻¹

/-- Face holonomy `W_f = U(step2) * U(step1) * U(step0)` for face `f : Fin 8` in any group `G`. -/
def mpgcFaceHolG {G : Type*} [Group G] (u : Fin 12 → G) (f : Fin 8) : G :=
  let fe := mpgcOctFaceEdges f
  mpgcStepG u fe.2.2 * mpgcStepG u fe.2.1 * mpgcStepG u fe.1

/-- Non-Abelian octahedral 2-sphere Bianchi product rooted at the north pole `v = 0`:
    `(P_3 P_2 P_1 P_0) * (S_4 S_5 S_6 S_7)` where `S_k = T Q_k T⁻¹` parallel-transports each
    southern face from `v = 5` back to `v = 0` via the stem `T = (u 0)⁻¹ * (u 8)⁻¹`. -/
def mpgcOctBianchiProd {G : Type*} [Group G] (u : Fin 12 → G) : G :=
  let p0 := mpgcFaceHolG u ⟨0, by decide⟩
  let p1 := mpgcFaceHolG u ⟨1, by decide⟩
  let p2 := mpgcFaceHolG u ⟨2, by decide⟩
  let p3 := mpgcFaceHolG u ⟨3, by decide⟩
  let q4 := mpgcFaceHolG u ⟨4, by decide⟩
  let q5 := mpgcFaceHolG u ⟨5, by decide⟩
  let q6 := mpgcFaceHolG u ⟨6, by decide⟩
  let q7 := mpgcFaceHolG u ⟨7, by decide⟩
  let stem := (u ⟨0, by decide⟩)⁻¹ * (u ⟨8, by decide⟩)⁻¹
  let s4 := stem * q4 * stem⁻¹
  let s5 := stem * q5 * stem⁻¹
  let s6 := stem * q6 * stem⁻¹
  let s7 := stem * q7 * stem⁻¹
  (p3 * p2 * p1 * p0) * (s4 * s5 * s6 * s7)

/-- Concrete `Δ(27)` link configuration on the 12 octahedral edges for the non-Abelian stem test. -/
def mpgcRefD27Links (e : Fin 12) : Fin 27 :=
  match e.val with
  | 0 => ⟨1, by decide⟩
  | 1 => ⟨3, by decide⟩
  | 2 => ⟨4, by decide⟩
  | 3 => ⟨7, by decide⟩
  | 4 => ⟨11, by decide⟩
  | 5 => ⟨13, by decide⟩
  | 6 => ⟨16, by decide⟩
  | 7 => ⟨19, by decide⟩
  | 8 => ⟨22, by decide⟩
  | 9 => ⟨5, by decide⟩
  | 10 => ⟨14, by decide⟩
  | _ => ⟨25, by decide⟩

/-- Face holonomy inside `Δ(27)` (`Fin 27`). -/
def mpgcFaceHolD27 (u : Fin 12 → Fin 27) (f : Fin 8) : Fin 27 :=
  let fe := mpgcOctFaceEdges f
  let s0 := if fe.1.2 then u fe.1.1 else mpgcD27Inv (u fe.1.1)
  let s1 := if fe.2.1.2 then u fe.2.1.1 else mpgcD27Inv (u fe.2.1.1)
  let s2 := if fe.2.2.2 then u fe.2.2.1 else mpgcD27Inv (u fe.2.2.1)
  mpgcD27Mul s2 (mpgcD27Mul s1 s0)

/-- Headline Theorem 2: Exact octahedral 2-sphere combinatorics (`V = 6`, `E = 12`, `F = 8`,
    Euler characteristic `6 - 12 + 8 = 2`, uniform vertex degree `4`, `4` triangles per vertex,
    every edge appearing once forward and once backward across the 8 faces) and exact universal
    non-Abelian discrete Bianchi cancellation `(P_3 P_2 P_1 P_0) * (S_4 S_5 S_6 S_7) = 1` for
    EVERY group `G` and EVERY 12-edge link configuration `u : Fin 12 → G`, contrasted with a
    concrete `Δ(27)` witness proving that dropping the transport stem `T` breaks closure. -/
theorem thm_mpgc_octahedral_combinatorics_and_nonabelian_bianchi :
    (Fintype.card (Fin 6) = 6 ∧ Fintype.card (Fin 12) = 12 ∧ Fintype.card (Fin 8) = 8 ∧
      ((6 : ℤ) - 12 + 8 = 2) ∧
      (∀ v : Fin 6, mpgcOctVertDeg v = 4 ∧ mpgcOctVertFaces v = 4) ∧
      (∀ e : Fin 12, mpgcOctEdgeDirCount e true = 1 ∧ mpgcOctEdgeDirCount e false = 1)) ∧
    (∀ {G : Type*} [Group G] (u : Fin 12 → G), mpgcOctBianchiProd u = 1) ∧
    (let p0 := mpgcFaceHolD27 mpgcRefD27Links ⟨0, by decide⟩
     let p1 := mpgcFaceHolD27 mpgcRefD27Links ⟨1, by decide⟩
     let p2 := mpgcFaceHolD27 mpgcRefD27Links ⟨2, by decide⟩
     let p3 := mpgcFaceHolD27 mpgcRefD27Links ⟨3, by decide⟩
     let q4 := mpgcFaceHolD27 mpgcRefD27Links ⟨4, by decide⟩
     let q5 := mpgcFaceHolD27 mpgcRefD27Links ⟨5, by decide⟩
     let q6 := mpgcFaceHolD27 mpgcRefD27Links ⟨6, by decide⟩
     let q7 := mpgcFaceHolD27 mpgcRefD27Links ⟨7, by decide⟩
     let north := mpgcD27Mul p3 (mpgcD27Mul p2 (mpgcD27Mul p1 p0))
     let south := mpgcD27Mul q4 (mpgcD27Mul q5 (mpgcD27Mul q6 q7))
     mpgcD27Mul north south ≠ 0) := by
  refine ⟨⟨Fintype.card_fin 6, Fintype.card_fin 12, Fintype.card_fin 8, by decide,
      by decide, by decide⟩, ?_, by decide⟩
  intro G _ u
  simp only [mpgcOctBianchiProd, mpgcFaceHolG, mpgcOctFaceEdges, mpgcStepG,
    Bool.false_eq_true, ↓reduceIte, mul_assoc, mul_inv_rev, inv_inv,
    inv_mul_cancel_left, mul_inv_cancel_left, inv_mul_cancel]

/-! ## Section 3: Exact Multi-Vertex Gauss-Law Gauge Covariance, Holonomy, Meson & Baryon Invariance -/

/-- Local link gauge transformation `U'_{uv} = g_u * U_{uv} * g_vᴴ`. -/
def mpgcGaugeLink {d : ℕ} (gu gv Uuv : Matrix (Fin d) (Fin d) ℂ) : Matrix (Fin d) (Fin d) ℂ :=
  gu * Uuv * gvᴴ

/-- Local matter spinor transformation `ψ'_u = g_u *ᵥ ψ_u`. -/
def mpgcGaugeSpinor {d : ℕ} (gu : Matrix (Fin d) (Fin d) ℂ) (psi : Fin d → ℂ) : Fin d → ℂ :=
  fun a => ∑ k : Fin d, gu a k * psi k

/-- Gauge-dressed quark-antiquark meson bilinear `ψ_u^† U_{uv} ψ_v = ∑_{a, b} (ψ_u a)^* U_{uv, a b} ψ_v b`. -/
def mpgcMesonBilinear {d : ℕ} (psiU psiV : Fin d → ℂ) (Uuv : Matrix (Fin d) (Fin d) ℂ) : ℂ :=
  ∑ a : Fin d, ∑ b : Fin d, star (psiU a) * Uuv a b * psiV b

/-- Exact 3-color Levi-Civita tensor `ε_{abc}` on `Fin 3`. -/
def mpgcLeviCivita3 (a b c : Fin 3) : ℂ :=
  match a.val, b.val, c.val with
  | 0, 1, 2 | 1, 2, 0 | 2, 0, 1 => 1
  | 0, 2, 1 | 2, 1, 0 | 1, 0, 2 => -1
  | _, _, _ => 0

/-- Action of `M ⊗ M ⊗ M` on the 3-quark baryon singlet `ε_{abc}`. -/
def mpgcBaryonAction (M : Matrix (Fin 3) (Fin 3) ℂ) (a b c : Fin 3) : ℂ :=
  ∑ i : Fin 3, ∑ j : Fin 3, ∑ k : Fin 3, M a i * M b j * M c k * mpgcLeviCivita3 i j k

private theorem mpgc_meson_bilinear_invariant {d : ℕ}
    (gu gv Uuv : Matrix (Fin d) (Fin d) ℂ) (psiU psiV : Fin d → ℂ)
    (hgu : guᴴ * gu = 1) (hgv : gvᴴ * gv = 1) :
    mpgcMesonBilinear (mpgcGaugeSpinor gu psiU) (mpgcGaugeSpinor gv psiV) (mpgcGaugeLink gu gv Uuv) =
      mpgcMesonBilinear psiU psiV Uuv := by
  unfold mpgcMesonBilinear mpgcGaugeSpinor mpgcGaugeLink
  have hInner : ∀ a : Fin d,
      ∑ b : Fin d, star (∑ i : Fin d, gu a i * psiU i) * (gu * Uuv * gvᴴ) a b *
        (∑ j : Fin d, gv b j * psiV j) =
      ∑ i : Fin d, ∑ j : Fin d,
        star (psiU i) * (star (gu a i) * ((gu * Uuv * gvᴴ * gv) a j)) * psiV j := by
    intro a
    have hMul : ∀ k : Fin d,
        ∑ b : Fin d, (gu * Uuv * gvᴴ) a b * (gv b k) = (gu * Uuv * gvᴴ * gv) a k := by
      intro k; rw [Matrix.mul_apply]
    calc
      ∑ b : Fin d, star (∑ i : Fin d, gu a i * psiU i) * (gu * Uuv * gvᴴ) a b *
          (∑ j : Fin d, gv b j * psiV j)
        = ∑ b : Fin d, ∑ i : Fin d, ∑ j : Fin d,
            star (psiU i) * (star (gu a i) * ((gu * Uuv * gvᴴ) a b * gv b j)) * psiV j := by
          refine Finset.sum_congr rfl fun b _ => ?_
          rw [star_sum, Finset.sum_mul, Finset.sum_mul]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [star_mul']; ring
      _ = ∑ i : Fin d, ∑ j : Fin d,
            ∑ b : Fin d, star (psiU i) * (star (gu a i) * ((gu * Uuv * gvᴴ) a b * gv b j)) * psiV j := by
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Finset.sum_comm]
      _ = ∑ i : Fin d, ∑ j : Fin d,
            star (psiU i) * (star (gu a i) * ((gu * Uuv * gvᴴ * gv) a j)) * psiV j := by
          refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
          have hFac :
              (∑ b : Fin d, star (psiU i) * (star (gu a i) * ((gu * Uuv * gvᴴ) a b * gv b j)) * psiV j) =
                star (psiU i) * (star (gu a i) * (∑ b : Fin d, (gu * Uuv * gvᴴ) a b * gv b j)) * psiV j := by
            rw [Finset.mul_sum, Finset.mul_sum, Finset.sum_mul]
          rw [hFac, hMul j]
  simp_rw [hInner]
  have hGvCancel : gu * Uuv * gvᴴ * gv = gu * Uuv := by
    calc gu * Uuv * gvᴴ * gv = gu * Uuv * (gvᴴ * gv) := by simp only [Matrix.mul_assoc]
      _ = gu * Uuv * 1 := by rw [hgv]
      _ = gu * Uuv := Matrix.mul_one _
  rw [hGvCancel]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => ?_
  have hGuSum :
      (∑ a : Fin d, star (psiU i) * (star (gu a i) * (gu * Uuv) a j) * psiV j) =
        star (psiU i) * ((guᴴ * (gu * Uuv)) i j) * psiV j := by
    rw [Matrix.mul_apply, Finset.mul_sum, Finset.sum_mul]
    refine Finset.sum_congr rfl fun a _ => ?_
    simp only [Matrix.conjTranspose_apply]
  rw [hGuSum]
  have hGuCancel : guᴴ * (gu * Uuv) = Uuv := by
    rw [← Matrix.mul_assoc, hgu, Matrix.one_mul]
  rw [hGuCancel]

private theorem mpgc_baryon_eval (M : Matrix (Fin 3) (Fin 3) ℂ) (a b c : Fin 3) :
    mpgcBaryonAction M a b c =
      M a 0 * M b 1 * M c 2 + M a 1 * M b 2 * M c 0 + M a 2 * M b 0 * M c 1 -
      M a 0 * M b 2 * M c 1 - M a 2 * M b 1 * M c 0 - M a 1 * M b 0 * M c 2 := by
  unfold mpgcBaryonAction
  simp only [Fin.sum_univ_three, mpgcLeviCivita3, Fin.val_zero, Fin.val_one, Fin.val_two]
  ring

/-- Headline Theorem 3: Exact multi-vertex Gauss-law gauge covariance and observable invariance:
    for ANY dimension `d`, ANY unitary vertex gauge matrices `g_u, g_v, g_w`, ANY link matrices
    `U_{uv}, U_{vw}, U_{wu}`, and ANY site fermions `ψ_u, ψ_v`:
    under `U'_{uv} = g_u U_{uv} g_vᴴ` and `ψ'_u = g_u ψ_u`:
    (a) every closed triangle holonomy transforms covariantly `U'_{uv} U'_{vw} U'_{wu} = g_u (U_{uv} U_{vw} U_{wu}) g_uᴴ`.
    (b) every closed triangle holonomy trace `Tr(U'_{uv} U'_{vw} U'_{wu}) = Tr(U_{uv} U_{vw} U_{wu})` is strictly invariant.
    (c) every 2-hop open Wilson line transforms covariantly `U'_{uv} U'_{vw} = g_u (U_{uv} U_{vw}) g_wᴴ`.
    (d) both 1-hop (`ψ'_u^† U'_{uv} ψ'_v`) and 2-hop (`ψ'_u^† U'_{uv} U'_{vw} ψ'_w`) gauge-dressed
        meson bilinears are strictly invariant.
    (e) the 3-quark Levi-Civita baryon singlet `ε_{abc}` is strictly invariant under all `27`
        elements of `Δ(27) ⊂ SU(3)`. -/
theorem thm_mpgc_multi_vertex_gauss_covariance_and_invariance
    {d : ℕ}
    (gu gv gw Uuv Uvw Uwu : Matrix (Fin d) (Fin d) ℂ)
    (psiU psiV psiW : Fin d → ℂ)
    (hguL : guᴴ * gu = 1)
    (hgvL : gvᴴ * gv = 1) (hgwL : gwᴴ * gw = 1) :
    (mpgcGaugeLink gu gv Uuv * mpgcGaugeLink gv gw Uvw * mpgcGaugeLink gw gu Uwu =
      gu * (Uuv * Uvw * Uwu) * guᴴ) ∧
    (Matrix.trace (mpgcGaugeLink gu gv Uuv * mpgcGaugeLink gv gw Uvw * mpgcGaugeLink gw gu Uwu) =
      Matrix.trace (Uuv * Uvw * Uwu)) ∧
    (mpgcGaugeLink gu gv Uuv * mpgcGaugeLink gv gw Uvw = mpgcGaugeLink gu gw (Uuv * Uvw)) ∧
    (mpgcMesonBilinear (mpgcGaugeSpinor gu psiU) (mpgcGaugeSpinor gv psiV)
        (mpgcGaugeLink gu gv Uuv) = mpgcMesonBilinear psiU psiV Uuv) ∧
    (mpgcMesonBilinear (mpgcGaugeSpinor gu psiU) (mpgcGaugeSpinor gw psiW)
        (mpgcGaugeLink gu gv Uuv * mpgcGaugeLink gv gw Uvw) =
      mpgcMesonBilinear psiU psiW (Uuv * Uvw)) ∧
    (∀ (g : Fin 27) (a b c : Fin 3),
      mpgcBaryonAction (mpgcD27MatC g) a b c = mpgcLeviCivita3 a b c) := by
  have h2Hop : mpgcGaugeLink gu gv Uuv * mpgcGaugeLink gv gw Uvw = mpgcGaugeLink gu gw (Uuv * Uvw) := by
    unfold mpgcGaugeLink
    calc gu * Uuv * gvᴴ * (gv * Uvw * gwᴴ)
        = gu * Uuv * (gvᴴ * gv) * Uvw * gwᴴ := by simp only [Matrix.mul_assoc]
      _ = gu * Uuv * 1 * Uvw * gwᴴ := by rw [hgvL]
      _ = gu * (Uuv * Uvw) * gwᴴ := by simp only [Matrix.mul_one, Matrix.mul_assoc]
  have hTri : mpgcGaugeLink gu gv Uuv * mpgcGaugeLink gv gw Uvw * mpgcGaugeLink gw gu Uwu =
      gu * (Uuv * Uvw * Uwu) * guᴴ := by
    rw [h2Hop]
    unfold mpgcGaugeLink
    calc gu * (Uuv * Uvw) * gwᴴ * (gw * Uwu * guᴴ)
        = gu * (Uuv * Uvw) * (gwᴴ * gw) * Uwu * guᴴ := by simp only [Matrix.mul_assoc]
      _ = gu * (Uuv * Uvw) * 1 * Uwu * guᴴ := by rw [hgwL]
      _ = gu * (Uuv * Uvw * Uwu) * guᴴ := by simp only [Matrix.mul_one, Matrix.mul_assoc]
  have hTr : Matrix.trace (mpgcGaugeLink gu gv Uuv * mpgcGaugeLink gv gw Uvw * mpgcGaugeLink gw gu Uwu) =
      Matrix.trace (Uuv * Uvw * Uwu) := by
    rw [hTri, Matrix.trace_mul_comm]
    calc Matrix.trace (guᴴ * (gu * (Uuv * Uvw * Uwu)))
        = Matrix.trace ((guᴴ * gu) * (Uuv * Uvw * Uwu)) := by simp only [Matrix.mul_assoc]
      _ = Matrix.trace (1 * (Uuv * Uvw * Uwu)) := by rw [hguL]
      _ = Matrix.trace (Uuv * Uvw * Uwu) := by rw [Matrix.one_mul]
  refine ⟨hTri, hTr, h2Hop,
    mpgc_meson_bilinear_invariant gu gv Uuv psiU psiV hguL hgvL, ?_, ?_⟩
  · rw [h2Hop]
    exact mpgc_meson_bilinear_invariant gu gw (Uuv * Uvw) psiU psiW hguL hgwL
  · intro g a b c
    have hDetId : ∀ (M : Matrix (Fin 3) (Fin 3) ℂ) (x y z : Fin 3),
        mpgcBaryonAction M x y z = M.det * mpgcLeviCivita3 x y z := by
      intro M x y z
      have h0 : ∀ h, (⟨0, h⟩ : Fin 3) = 0 := fun _ => rfl
      have h1 : ∀ h, (⟨1, h⟩ : Fin 3) = 1 := fun _ => rfl
      have h2 : ∀ h, (⟨2, h⟩ : Fin 3) = 2 := fun _ => rfl
      rw [mpgc_baryon_eval, Matrix.det_fin_three]
      fin_cases x <;> fin_cases y <;> fin_cases z <;>
        simp only [mpgcLeviCivita3, h0, h1, h2] <;> ring
    rw [hDetId (mpgcD27MatC g) a b c, mpgc_d27MatC_det g, one_mul]

/-! ## Section 4: Exact CHSH Visibility Dephasing Threshold Theorem -/

/-- Depolarizing / equatorial spin-dephasing CHSH correlation `S(γ) = 2 √2 (1 - γ)`. -/
noncomputable def mpgcChsh (γ : ℝ) : ℝ :=
  2 * Real.sqrt 2 * (1 - γ)

/-- Exact DFS-breaking critical dephasing rate `γ_c = 1 - 1 / √2 ≈ 0.2928932188`. -/
noncomputable def mpgcGammaCrit : ℝ :=
  1 - 1 / Real.sqrt 2

/-- Unconditioned Garg-Mermin arrival-loss CHSH under arrival efficiency `η` and dephasing `γ`:
    `S_uncond(η, γ) = 2 √2 (1 - γ) η² + 2 (1 - η)²`. -/
noncomputable def mpgcUncondChsh (η γ : ℝ) : ℝ :=
  2 * Real.sqrt 2 * (1 - γ) * η ^ 2 + 2 * (1 - η) ^ 2

/-- Headline Theorem 4: Exact CHSH visibility dephasing threshold theorem:
    under spin-dephasing / depolarizing attenuation `S(γ) = 2 √2 (1 - γ)`:
    (a) exact Bell-violation threshold `S(γ) > 2 ↔ γ < 1 - 1 / √2`.
    (b) boundary identities `S(0) = 2 √2`, `S(γ_c) = 2`, `S(1) = 0`.
    (c) strict monotonic decay `γ₁ < γ₂ → S(γ₂) < S(γ₁)`.
    (d) tight rational bracket `29289 / 100000 < γ_c < 29290 / 100000`.
    (e) exact unconditioned Garg-Mermin arrival-loss extension
        `S_uncond(η, γ) > 2 ↔ √2 (1 - γ) η > 2 - η` for `η ∈ (0, 1]`. -/
theorem thm_mpgc_chsh_dephasing_threshold :
    (∀ γ : ℝ, 2 < mpgcChsh γ ↔ γ < mpgcGammaCrit) ∧
    (mpgcChsh 0 = 2 * Real.sqrt 2 ∧ mpgcChsh mpgcGammaCrit = 2 ∧ mpgcChsh 1 = 0) ∧
    (∀ γ₁ γ₂ : ℝ, γ₁ < γ₂ → mpgcChsh γ₂ < mpgcChsh γ₁) ∧
    ((29289 : ℝ) / 100000 < mpgcGammaCrit ∧ mpgcGammaCrit < (29290 : ℝ) / 100000) ∧
    (∀ η γ : ℝ, 0 < η → η ≤ 1 →
      (2 < mpgcUncondChsh η γ ↔ 2 - η < Real.sqrt 2 * (1 - γ) * η)) := by
  have hSq2Pos : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hSq2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt hSq2Pos
  have hSq2Sq : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
  refine ⟨?_, ⟨?_, ?_, ?_⟩, ?_, ⟨?_, ?_⟩, ?_⟩
  · intro γ
    unfold mpgcChsh mpgcGammaCrit
    constructor
    · intro h
      have h1 : 1 / Real.sqrt 2 < 1 - γ := by
        rw [div_lt_iff₀ hSq2Pos]
        nlinarith [hSq2Sq]
      linarith
    · intro h
      have h1 : 1 / Real.sqrt 2 < 1 - γ := by linarith
      rw [div_lt_iff₀ hSq2Pos] at h1
      nlinarith [hSq2Sq]
  · unfold mpgcChsh; ring
  · unfold mpgcChsh mpgcGammaCrit
    have hSub : 1 - (1 - 1 / Real.sqrt 2) = 1 / Real.sqrt 2 := by ring
    rw [hSub]
    field_simp [hSq2Ne]
  · unfold mpgcChsh; ring
  · intro γ₁ γ₂ hlt
    unfold mpgcChsh
    nlinarith [hSq2Pos]
  · -- 29289/100000 < 1 - 1/sqrt(2) <=> 1/sqrt(2) < 70711/100000 <=> 100000 < 70711 * sqrt(2)
    unfold mpgcGammaCrit
    have hLow : (100000 : ℝ) / 70711 < Real.sqrt 2 := by
      have hSq : ((100000 : ℝ) / 70711) ^ 2 < 2 := by norm_num
      have h1 : Real.sqrt (((100000 : ℝ) / 70711) ^ 2) < Real.sqrt 2 :=
        Real.sqrt_lt_sqrt (by positivity) hSq
      rwa [Real.sqrt_sq (by positivity)] at h1
    have hInv : 1 / Real.sqrt 2 < (70711 : ℝ) / 100000 := by
      rw [div_lt_div_iff₀ hSq2Pos (by norm_num : (0 : ℝ) < 100000)]
      have hM : (100000 : ℝ) < 70711 * Real.sqrt 2 := by
        rw [div_lt_iff₀ (by norm_num : (0 : ℝ) < 70711)] at hLow
        linarith
      linarith
    linarith
  · -- 1 - 1/sqrt(2) < 29290/100000 <=> 70710/100000 < 1/sqrt(2) <=> 70710 * sqrt(2) < 100000
    unfold mpgcGammaCrit
    have hHi : Real.sqrt 2 < (100000 : ℝ) / 70710 := by
      have hSq : (2 : ℝ) < ((100000 : ℝ) / 70710) ^ 2 := by norm_num
      have h1 : Real.sqrt 2 < Real.sqrt (((100000 : ℝ) / 70710) ^ 2) :=
        Real.sqrt_lt_sqrt (by norm_num) hSq
      rwa [Real.sqrt_sq (by positivity)] at h1
    have hInv : (70710 : ℝ) / 100000 < 1 / Real.sqrt 2 := by
      rw [div_lt_div_iff₀ (by norm_num : (0 : ℝ) < 100000) hSq2Pos]
      have hM : 70710 * Real.sqrt 2 < (100000 : ℝ) := by
        rw [lt_div_iff₀ (by norm_num : (0 : ℝ) < 70710)] at hHi
        linarith
      linarith
    linarith
  · intro η γ hηPos _hηLe
    unfold mpgcUncondChsh
    have hid : 2 * Real.sqrt 2 * (1 - γ) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
        2 * η * (Real.sqrt 2 * (1 - γ) * η - (2 - η)) := by ring
    constructor
    · intro h
      have hPos : 0 < 2 * η * (Real.sqrt 2 * (1 - γ) * η - (2 - η)) := by linarith
      have h2η : 0 < 2 * η := by linarith
      have hFac : 0 < Real.sqrt 2 * (1 - γ) * η - (2 - η) := by nlinarith
      linarith
    · intro h
      have h2η : 0 < 2 * η := by linarith
      have hProd : 0 < 2 * η * (Real.sqrt 2 * (1 - γ) * η - (2 - η)) :=
        mul_pos h2η (by linarith)
      linarith

/-! ## Section 5: Finite-Subgroup Single-Plaquette Boltzmann Freezing Separation vs Continuous `SU(3)` Zero Gap -/

/-- Exact doubled real trace `2 Re Tr(g) ∈ {-3, 0, 6}` on all `27` elements of `Δ(27)`:
    `g = 0` (`I`) has `2 Re Tr = 6`, central `g ∈ {9, 18}` (`ω I`, `ω² I`) have `-3`,
    and all `24` non-central elements have `0`. -/
def mpgcD27TwiceReTr (g : Fin 27) : ℤ :=
  if g.val = 0 then 6
  else if g.val = 9 ∨ g.val = 18 then -3
  else 0

/-- Explicit 1-parameter continuous diagonal `SU(3)` family `U(θ) = diag(e^{i θ}, e^{-i θ}, 1)`. -/
noncomputable def mpgcContSU3Mat (θ : ℝ) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.diagonal ![Complex.exp (Complex.I * (θ : ℂ)), Complex.exp (-(Complex.I * (θ : ℂ))), 1]

/-- Continuous 1-parameter `SU(3)` diagonal trace deficit
    `δ_cont(θ) = 1 - Re Tr(diag(e^{i θ}, e^{-i θ}, 1)) / 3 = (2 / 3) (1 - cos θ)`. -/
noncomputable def mpgcContSU3Deficit (θ : ℝ) : ℝ :=
  1 - (2 * Real.cos θ + 1) / 3

/-- Non-identity single-plaquette Boltzmann sum `Z_{≠0}(β) = ∑_{g ≠ 0} exp(-β δ(g))` for
    a finite group of size `m` with trace deficit `δ : Fin m → ℝ`. -/
noncomputable def mpgcFiniteNonIdWeight {m : ℕ} [NeZero m] (δ : Fin m → ℝ) (β : ℝ) : ℝ :=
  ∑ g ∈ Finset.univ.erase (0 : Fin m), Real.exp (-β * δ g)

private theorem mpgc_d27_trace_ninth :
    ∀ g : Fin 27,
      Matrix.trace (mpgcD27MatNinth g) + star (Matrix.trace (mpgcD27MatNinth g)) =
        (mpgcD27TwiceReTr g : Vibe.Ninth) := by
  decide

private theorem mpgc_two_re_omegaC (k : ℕ) :
    2 * (mpgcOmegaC k).re = if k % 3 = 0 then (2 : ℝ) else (-1 : ℝ) := by
  have hk : k % 3 < 3 := Nat.mod_lt k (by decide)
  unfold mpgcOmegaC
  revert hk; generalize k % 3 = r; intro hr
  interval_cases r
  · simp
  · simp [Vibe.Base.BinaryTetrahedral.omegaC]
  · simp [Vibe.Base.BinaryTetrahedral.omegaC2]

private theorem mpgc_d27_trace_C (g : Fin 27) :
    2 * (Matrix.trace (mpgcD27MatC g)).re = (mpgcD27TwiceReTr g : ℝ) := by
  have ha : mpgcD27A g < 3 := Nat.mod_lt _ (by decide)
  have hb : mpgcD27B g < 3 := Nat.mod_lt _ (by decide)
  have hc : mpgcD27C g < 3 := by unfold mpgcD27C; omega
  have hgVal : g.val = 9 * mpgcD27C g + 3 * mpgcD27A g + mpgcD27B g := by
    unfold mpgcD27A mpgcD27B mpgcD27C; omega
  simp only [Matrix.trace, Matrix.diag, Fin.sum_univ_three, mpgcD27MatC, Matrix.of_apply,
    Fin.val_zero, Fin.val_one, Fin.val_two, mpgcD27TwiceReTr, hgVal]
  revert ha hb hc
  generalize mpgcD27A g = a; generalize mpgcD27B g = b; generalize mpgcD27C g = c
  intro ha hb hc
  interval_cases a <;> interval_cases b <;> interval_cases c <;>
    simp [Complex.add_re, mul_add, mpgc_two_re_omegaC] <;> norm_num

private theorem mpgc_contSU3Mat_unitary (θ : ℝ) :
    (mpgcContSU3Mat θ)ᴴ * mpgcContSU3Mat θ = 1 := by
  have hStarPos : star (Complex.exp (Complex.I * (θ : ℂ))) =
      Complex.exp (-(Complex.I * (θ : ℂ))) := by
    rw [Complex.star_def, ← Complex.exp_conj, map_mul, Complex.conj_I, Complex.conj_ofReal, neg_mul]
  have hStarNeg : star (Complex.exp (-(Complex.I * (θ : ℂ)))) =
      Complex.exp (Complex.I * (θ : ℂ)) := by
    rw [Complex.star_def, ← Complex.exp_conj, map_neg, map_mul, Complex.conj_I,
      Complex.conj_ofReal, neg_mul, neg_neg]
  ext i j
  simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three, mpgcContSU3Mat,
    Matrix.diagonal_apply]
  fin_cases i <;> fin_cases j <;>
    simp [hStarPos, hStarNeg, ← Complex.exp_add]

private theorem mpgc_contSU3Mat_det (θ : ℝ) :
    Matrix.det (mpgcContSU3Mat θ) = 1 := by
  unfold mpgcContSU3Mat
  rw [Matrix.det_diagonal, Fin.prod_univ_three]
  simp [← Complex.exp_add]

private theorem mpgc_contSU3Mat_trace_deficit (θ : ℝ) :
    1 - (Matrix.trace (mpgcContSU3Mat θ)).re / 3 = mpgcContSU3Deficit θ := by
  have hRePos : (Complex.exp (Complex.I * (θ : ℂ))).re = Real.cos θ := by
    rw [mul_comm, Complex.exp_ofReal_mul_I_re]
  have hReNeg : (Complex.exp (-(Complex.I * (θ : ℂ)))).re = Real.cos θ := by
    rw [show -(Complex.I * (θ : ℂ)) = ((-θ : ℝ) : ℂ) * Complex.I by push_cast; ring,
      Complex.exp_ofReal_mul_I_re, Real.cos_neg]
  unfold mpgcContSU3Mat mpgcContSU3Deficit
  simp only [Matrix.trace, Matrix.diag, Fin.sum_univ_three, Matrix.diagonal_apply_eq,
    Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two, Matrix.head_cons,
    Matrix.tail_cons, Complex.add_re, Complex.one_re, hRePos, hReNeg]
  ring

private theorem mpgc_contSU3Mat_ne_one (θ : ℝ) (h0 : 0 < θ) (hpi : θ < Real.pi) :
    mpgcContSU3Mat θ ≠ 1 := by
  intro hEq
  have h00 := congrFun (congrFun hEq 0) 0
  simp only [mpgcContSU3Mat, Matrix.diagonal_apply_eq, Matrix.cons_val_zero, Matrix.one_apply_eq] at h00
  have hRe := congrArg Complex.re h00
  rw [mul_comm, Complex.exp_ofReal_mul_I_re, Complex.one_re] at hRe
  have hCosLt : Real.cos θ < Real.cos 0 :=
    Real.strictAntiOn_cos ⟨le_refl 0, le_of_lt Real.pi_pos⟩ ⟨le_of_lt h0, le_of_lt hpi⟩ h0
  rw [Real.cos_zero] at hCosLt
  linarith

/-- Headline Theorem 5: Exact finite-subgroup single-plaquette Boltzmann freezing separation vs
    continuous `SU(3)`:
    (a) For any finite group of size `m ≥ 2` with minimal non-identity trace gap `Δ_G > 0`
        (`δ(g) ≥ Δ_G` for all `g ≠ 0`) and `β > 0`, every non-identity plaquette weight is
        bounded by `exp(-β Δ_G)`, the total non-identity weight satisfies
        `Z_{≠0}(β) ≤ (m - 1) exp(-β Δ_G)`, and the exact single-plaquette defect probability
        satisfies `Z_{≠0}(β) / (1 + Z_{≠0}(β)) ≤ (m - 1) exp(-β Δ_G)`,
    (b) Single-plaquette Boltzmann freezing threshold: for any `ε ∈ (0, 1)`, whenever
        `β > (ln m + ln(1 / ε)) / Δ_G`, the non-identity defect probability is strictly below `ε`,
    (c) Concrete `Δ(27)` gap witness tied directly to the actual matrix representations:
        `Tr(mpgcD27MatNinth g) + star(Tr(mpgcD27MatNinth g)) = (mpgcD27TwiceReTr g : Vibe.Ninth)`
        and `2 Re Tr(mpgcD27MatC g) = mpgcD27TwiceReTr g` for all `g : Fin 27`, with `1` identity
        element (`2 Re Tr = 6`), `2` central elements (`-3`), and `24` non-central elements (`0`),
        giving exact minimal normalized trace gap `Δ_{Δ(27)} = 1 > 0`
        (`6 - 2 Re Tr(g) ≥ 6` for all `g ≠ 0`),
    (d) Continuous `SU(3)` has zero trace gap via the explicit diagonal family
        `U(θ) = diag(e^{i θ}, e^{-i θ}, 1)` satisfying `U(θ)ᴴ * U(θ) = 1`, `det U(θ) = 1`,
        `1 - Re Tr(U(θ)) / 3 = mpgcContSU3Deficit θ`, `θ ∈ (0, π) → U(θ) ≠ 1`, and for EVERY
        `ε > 0`, there exists `θ ∈ (0, π)` with `U(θ) ≠ 1` and `0 < δ_cont(θ) < ε`. -/
theorem thm_mpgc_finite_subgroup_peierls_freezing_vs_continuous_sun :
    (∀ {m : ℕ} [NeZero m], 2 ≤ m → ∀ (δ : Fin m → ℝ) (ΔG β : ℝ),
      0 < ΔG → 0 < β → (∀ g : Fin m, g ≠ 0 → ΔG ≤ δ g) →
      (∀ g : Fin m, g ≠ 0 → Real.exp (-β * δ g) ≤ Real.exp (-β * ΔG)) ∧
      mpgcFiniteNonIdWeight δ β ≤ ((m : ℝ) - 1) * Real.exp (-β * ΔG) ∧
      mpgcFiniteNonIdWeight δ β / (1 + mpgcFiniteNonIdWeight δ β) ≤
        ((m : ℝ) - 1) * Real.exp (-β * ΔG)) ∧
    (∀ {m : ℕ} [NeZero m], 2 ≤ m → ∀ (δ : Fin m → ℝ) (ΔG β ε : ℝ),
      0 < ΔG → 0 < ε → ε < 1 → (∀ g : Fin m, g ≠ 0 → ΔG ≤ δ g) →
      (Real.log (m : ℝ) + Real.log (1 / ε)) / ΔG < β →
      mpgcFiniteNonIdWeight δ β / (1 + mpgcFiniteNonIdWeight δ β) < ε) ∧
    ((∀ g : Fin 27,
        Matrix.trace (mpgcD27MatNinth g) + star (Matrix.trace (mpgcD27MatNinth g)) =
          (mpgcD27TwiceReTr g : Vibe.Ninth)) ∧
      (∀ g : Fin 27, 2 * (Matrix.trace (mpgcD27MatC g)).re = (mpgcD27TwiceReTr g : ℝ)) ∧
      (∀ g : Fin 27, g ≠ 0 → 6 - mpgcD27TwiceReTr g ≥ 6) ∧
      (Finset.univ.filter fun g : Fin 27 => mpgcD27TwiceReTr g = 6).card = 1 ∧
      (Finset.univ.filter fun g : Fin 27 => mpgcD27TwiceReTr g = -3).card = 2 ∧
      (Finset.univ.filter fun g : Fin 27 => mpgcD27TwiceReTr g = 0).card = 24) ∧
    ((∀ θ : ℝ,
        (mpgcContSU3Mat θ)ᴴ * mpgcContSU3Mat θ = 1 ∧
        Matrix.det (mpgcContSU3Mat θ) = 1 ∧
        1 - (Matrix.trace (mpgcContSU3Mat θ)).re / 3 = mpgcContSU3Deficit θ) ∧
      (∀ θ : ℝ, 0 < θ → θ < Real.pi → mpgcContSU3Mat θ ≠ 1) ∧
      (∀ ε : ℝ, 0 < ε → ∃ θ : ℝ, 0 < θ ∧ θ < Real.pi ∧
        mpgcContSU3Mat θ ≠ 1 ∧
        0 < mpgcContSU3Deficit θ ∧ mpgcContSU3Deficit θ < ε)) := by
  have hBound :
      ∀ {m : ℕ} [NeZero m], 2 ≤ m → ∀ (δ : Fin m → ℝ) (ΔG β : ℝ),
        0 < ΔG → 0 < β → (∀ g : Fin m, g ≠ 0 → ΔG ≤ δ g) →
        (∀ g : Fin m, g ≠ 0 → Real.exp (-β * δ g) ≤ Real.exp (-β * ΔG)) ∧
        mpgcFiniteNonIdWeight δ β ≤ ((m : ℝ) - 1) * Real.exp (-β * ΔG) ∧
        mpgcFiniteNonIdWeight δ β / (1 + mpgcFiniteNonIdWeight δ β) ≤
          ((m : ℝ) - 1) * Real.exp (-β * ΔG) := by
    intro m _ hm δ ΔG β hΔ hβ hGap
    have hTerm : ∀ g : Fin m, g ≠ 0 → Real.exp (-β * δ g) ≤ Real.exp (-β * ΔG) := fun g hg =>
      Real.exp_le_exp.mpr (by nlinarith [hGap g hg])
    have hNonneg : 0 ≤ mpgcFiniteNonIdWeight δ β := by
      unfold mpgcFiniteNonIdWeight
      exact Finset.sum_nonneg fun g _ => le_of_lt (Real.exp_pos _)
    have hCard : (Finset.univ.erase (0 : Fin m)).card = m - 1 := by
      rw [Finset.card_erase_of_mem (Finset.mem_univ _), Finset.card_fin]
    have hCardCast : ((m - 1 : ℕ) : ℝ) = (m : ℝ) - 1 := by
      have hm1 : 1 ≤ m := by omega
      simpa using (Nat.cast_sub (R := ℝ) hm1)
    have hSum : mpgcFiniteNonIdWeight δ β ≤ ((m : ℝ) - 1) * Real.exp (-β * ΔG) := by
      unfold mpgcFiniteNonIdWeight
      calc ∑ g ∈ Finset.univ.erase (0 : Fin m), Real.exp (-β * δ g)
          ≤ ∑ _g ∈ Finset.univ.erase (0 : Fin m), Real.exp (-β * ΔG) :=
            Finset.sum_le_sum fun g hg => hTerm g (Finset.ne_of_mem_erase hg)
        _ = ((Finset.univ.erase (0 : Fin m)).card : ℝ) * Real.exp (-β * ΔG) := by
            rw [Finset.sum_const, nsmul_eq_mul]
        _ = ((m : ℝ) - 1) * Real.exp (-β * ΔG) := by rw [hCard, hCardCast]
    have hProb : mpgcFiniteNonIdWeight δ β / (1 + mpgcFiniteNonIdWeight δ β) ≤
        ((m : ℝ) - 1) * Real.exp (-β * ΔG) := by
      have hLeSelf : mpgcFiniteNonIdWeight δ β / (1 + mpgcFiniteNonIdWeight δ β) ≤
          mpgcFiniteNonIdWeight δ β := by
        rw [div_le_iff₀ (by linarith)]
        nlinarith
      linarith
    exact ⟨hTerm, hSum, hProb⟩
  refine ⟨hBound, ?_, ⟨mpgc_d27_trace_ninth, mpgc_d27_trace_C, by decide, by decide, by decide, by decide⟩,
    ⟨fun θ => ⟨mpgc_contSU3Mat_unitary θ, mpgc_contSU3Mat_det θ, mpgc_contSU3Mat_trace_deficit θ⟩,
     mpgc_contSU3Mat_ne_one, ?_⟩⟩
  · intro m _ hm δ ΔG β ε hΔ hεPos hεLt hGap hβGt
    have hmPos : (0 : ℝ) < (m : ℝ) := by positivity
    have hLogM : 0 < Real.log (m : ℝ) := Real.log_pos (by exact_mod_cast (by omega : 1 < m))
    have hLogInv : 0 < Real.log (1 / ε) := Real.log_pos (by rw [one_lt_div hεPos]; exact hεLt)
    have hβPos : 0 < β := by
      have hNumPos : 0 < (Real.log (m : ℝ) + Real.log (1 / ε)) / ΔG := by positivity
      linarith
    obtain ⟨_, _, hProb⟩ := hBound hm δ ΔG β hΔ hβPos hGap
    have hMul : Real.log (m : ℝ) + Real.log (1 / ε) < β * ΔG := by
      rwa [div_lt_iff₀ hΔ] at hβGt
    have hExpLt : Real.exp (-β * ΔG) < ε / (m : ℝ) := by
      have hLogEq : Real.log ((m : ℝ) / ε) = Real.log (m : ℝ) + Real.log (1 / ε) := by
        rw [Real.log_div (ne_of_gt hmPos) (ne_of_gt hεPos),
          Real.log_div one_ne_zero (ne_of_gt hεPos), Real.log_one]
        ring
      have hExpPos : (m : ℝ) / ε < Real.exp (β * ΔG) := by
        have hArg : 0 < (m : ℝ) / ε := div_pos hmPos hεPos
        calc (m : ℝ) / ε = Real.exp (Real.log ((m : ℝ) / ε)) := (Real.exp_log hArg).symm
          _ < Real.exp (β * ΔG) := Real.exp_lt_exp.mpr (by linarith [hLogEq])
      have hNegExp : Real.exp (-β * ΔG) = (Real.exp (β * ΔG))⁻¹ := by
        rw [show -β * ΔG = -(β * ΔG) by ring, Real.exp_neg]
      rw [hNegExp, inv_lt_comm₀ (Real.exp_pos _) (div_pos hεPos hmPos)]
      simpa [inv_div] using hExpPos
    have hm1Lt : (m : ℝ) - 1 < (m : ℝ) := by linarith
    have hStep1 : ((m : ℝ) - 1) * Real.exp (-β * ΔG) < (m : ℝ) * (ε / (m : ℝ)) := by
      have hEPos : 0 < Real.exp (-β * ΔG) := Real.exp_pos _
      have hm1Pos : 0 < (m : ℝ) - 1 := by
        have : (2 : ℝ) ≤ (m : ℝ) := by exact_mod_cast hm
        linarith
      calc ((m : ℝ) - 1) * Real.exp (-β * ΔG)
          < (m : ℝ) * Real.exp (-β * ΔG) := mul_lt_mul_of_pos_right hm1Lt hEPos
        _ < (m : ℝ) * (ε / (m : ℝ)) := mul_lt_mul_of_pos_left hExpLt hmPos
    have hCancel : (m : ℝ) * (ε / (m : ℝ)) = ε := mul_div_cancel₀ ε (ne_of_gt hmPos)
    linarith
  · intro ε hε
    -- Choose θ = min 1 (Real.sqrt ε): then 0 < θ < π and
    -- δ_cont(θ) = (2/3)(1 - cos θ) = (4/3) sin²(θ/2) ≤ (4/3)(θ/2)² = θ²/3 ≤ ε/3 < ε!
    set θ := min (1 : ℝ) (Real.sqrt ε)
    have hSqPos : 0 < Real.sqrt ε := Real.sqrt_pos.mpr hε
    have hθPos : 0 < θ := lt_min (by norm_num) hSqPos
    have hθLe1 : θ ≤ 1 := min_le_left _ _
    have hθLeSq : θ ≤ Real.sqrt ε := min_le_right _ _
    have hPiGt : (3 : ℝ) < Real.pi := Real.pi_gt_three
    have hθLtPi : θ < Real.pi := by linarith
    have hHalfPos : 0 < θ / 2 := by linarith
    have hHalfLtPi : θ / 2 < Real.pi := by linarith
    have hSinPos : 0 < Real.sin (θ / 2) := Real.sin_pos_of_pos_of_lt_pi hHalfPos hHalfLtPi
    have hSinLe : Real.sin (θ / 2) ≤ θ / 2 := Real.sin_le (le_of_lt hHalfPos)
    have hCosId : 1 - Real.cos θ = 2 * Real.sin (θ / 2) ^ 2 := by
      have h2 : θ = 2 * (θ / 2) := by ring
      conv_lhs => rw [h2, Real.cos_two_mul']
      have hs := Real.sin_sq_add_cos_sq (θ / 2)
      nlinarith
    have hDefEq : mpgcContSU3Deficit θ = (4 / 3 : ℝ) * Real.sin (θ / 2) ^ 2 := by
      unfold mpgcContSU3Deficit
      linarith [hCosId]
    have hDefPos : 0 < mpgcContSU3Deficit θ := by
      rw [hDefEq]; positivity
    have hθSqLe : θ ^ 2 ≤ ε := by
      calc θ ^ 2 ≤ Real.sqrt ε ^ 2 := by nlinarith [hθPos, hθLeSq]
        _ = ε := Real.sq_sqrt (le_of_lt hε)
    have hDefLt : mpgcContSU3Deficit θ < ε := by
      rw [hDefEq]
      have hSinSqLe : Real.sin (θ / 2) ^ 2 ≤ (θ / 2) ^ 2 := by
        nlinarith [hSinPos, hSinLe]
      have h1 : (4 / 3 : ℝ) * Real.sin (θ / 2) ^ 2 ≤ θ ^ 2 / 3 := by linarith
      linarith
    exact ⟨θ, hθPos, hθLtPi, mpgc_contSU3Mat_ne_one θ hθPos hθLtPi, hDefPos, hDefLt⟩

end MultiPlaquetteGaugeAndChiralMirrors
end Vibe

end
