module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Prod
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Algebra
public import Vibe.Base.BinaryTetrahedral
public import Vibe.PlanckLengthMeshRatio
public import Vibe.WalkInducedGravityAndHorizonEntropy

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.IntervalCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Curved-Space Overlap Pauli-Villars Audit and Proposed Extension Candidate `U_*^{3×2}` (`Δ(27) × 2T`)

Scope: Exact non-Abelian Delta(27) < SU(3) presentation over Z[zeta_9] and C (order 27, center Z_3, det = 1, unitarity), product group Delta(27) x 2T of order 648 with faithful 2T spinor sign rep2(-1) = -I_2, abstract layer-composition unitarity and simultaneous color-weak local Gauss commutation for Proposed Extension Candidate (Proposal 008) U_*^{3x2} on 24-cell triangular plaquettes, exact 3-quark Levi-Civita baryon and quark-antiquark meson color-singlet invariance under Delta(27), and exact algebraic sign structure of the curved-space overlap Lichnerowicz kernel K_lich and Pauli-Villars subtraction kernels.
Does not prove: Resolution of curved-space overlap induced gravity (K_lich is strongly repulsive at m_0 = 1.0 with r = -0.4670 and N_eff = -66.4, mirror PV fails with r = 0.5624 < 11/12 and breaks locality/RP, and symmetric additive PV reverts to the flat chordal tadpole with sub-cutoff non-unitary bosonic ghosts M_PV = 2.0 < sqrt(16/3) = 2.3094, leaving the sign of one-loop curved-space overlap induced gravity at m_0 = 1.0 OPEN), adoption of U_*^{3x2} as base dynamics, 4D Brillouin-zone numerical quadrature inside Lean, continuum SU(3) x SU(2) Yang-Mills beta -> infinity scaling, or dynamical confinement string tension.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.Algebra`,
`Vibe.Base.BinaryTetrahedral`, `Vibe.PlanckLengthMeshRatio`, and
`Vibe.WalkInducedGravityAndHorizonEntropy` with five machine-checked headline theorems
(and one demoted `private theorem` helper):

1. `Vibe.CurvedOverlapAndSU3UnifiedQCA.thm_cosu_delta27_nonabelian_presentation_and_su3_embedding`:
   Constructs `Δ(27) = ⟨C, S⟩ ⊂ SU(3)` directly over the exact cyclotomic ring `ℤ[ζ₉]`
   (`Vibe.Ninth`) using `ω = Ninth.omega = ζ₉³`, proving `|Δ(27)| = 27`, exact group laws,
   `C³ = S³ = I`, `S C S⁻¹ = ω C`, `[C, S] ≠ 0`, exact center `Z(Δ(27)) = {I, ω I, ω² I} ≅ ℤ₃`,
   faithfulness, unitarity, and unit determinant `det = 1`.
2. `Vibe.CurvedOverlapAndSU3UnifiedQCA.thm_cosu_product_group_delta27_x_2t_order_and_spinor_sign`:
   Constructs the unified color-weak gauge group `Δ(27) × 2T` of exact order `27 × 24 = 648`
   with its faithful `6 × 6` unitary representation on `ℂ²_weak ⊗ ℂ³_color`, proving exact group
   homomorphism and unitarity, faithful `2T` spinor sign `rep2(-1) = -I₂` (`det = 1`), and
   order-6 central element `(-ω) I₆`.
3. `Vibe.CurvedOverlapAndSU3UnifiedQCA.thm_cosu_unified_ustar32_unitarity_and_simultaneous_gauss_commutation`:
   Proves abstract layer-composition unitarity and all-time simultaneous color-weak Gauss
   commutation `((U_*^{3×2})^t) G = G ((U_*^{3×2})^t)` (taking per-layer unitarity and commutation
   as hypotheses, while `test/verify/curved-overlap-and-su3-unified-qca.ts` tests finite-dimensional
   realizations) for Proposed Extension Candidate (Proposal 008) `U_*^{3×2} = U_E · U_B · S_cov · C`,
   plus exact local `Δ(27) × 2T` gauge covariance and simultaneous Wilson-holonomy trace invariance
   on an oriented 24-cell triangular plaquette.
4. `Vibe.CurvedOverlapAndSU3UnifiedQCA.thm_cosu_three_quark_baryon_and_meson_singlet_invariance`:
   Proves the general `3 × 3` Levi-Civita determinant identity `(M ⊗ M ⊗ M) ε = det(M) ε`,
   exact invariance of the 3-quark baryon singlet `ε_{abc}` and quark-antiquark meson singlet
   `δ_{ab}` under all `27` elements of `Δ(27)`, contrasted with an explicit non-singlet failure.
5. `Vibe.CurvedOverlapAndSU3UnifiedQCA.thm_cosu_pauli_villars_uv_doubler_sign_cancellation`:
   Proves the algebraic sign flip of the curved overlap Lichnerowicz kernel
   `K_lich(b, S²) = -b / (2 (b² + S²) (r + b))` (`> 0` on `b < 0`, `< 0` on `b > 0`), the pointwise
   identity of mirror Pauli-Villars subtraction `K_lich(b, S²) - K_lich(|b|, S²)`, and positivity
   and monotonicity of additive Pauli-Villars subtraction `1 / λ - 1 / (λ + M²)`. This algebraic
   diagnostic does NOT resolve curved-space overlap induced gravity at `m₀ = 1.0`, which remains
   OPEN (`K_lich` is repulsive at `r = -0.4670`, mirror PV fails at `r = 0.5624 < 11/12` and breaks
   locality/RP, and symmetric additive PV reverts to the flat chordal tadpole with sub-cutoff
   non-unitary bosonic ghosts `M_PV = 2.0 < √(16/3) = 2.3094`).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CurvedOverlapAndSU3UnifiedQCA

open scoped Matrix

/-! ## Section 1: Exact Non-Abelian `Δ(27) ⊂ SU(3)` over `ℤ[ζ₉]` (`Vibe.Ninth`) and `ℂ` -/

/-- Cube-root-of-unity power `ω^{k mod 3}` inside `Vibe.Ninth` (`ℤ[ζ₉]`, with `ω = ζ₉³`). -/
def d27OmegaNinth (k : ℕ) : Vibe.Ninth :=
  match k % 3 with
  | 0 => Vibe.Ninth.one
  | 1 => Vibe.Ninth.omega
  | _ => Vibe.Ninth.mul Vibe.Ninth.omega Vibe.Ninth.omega

/-- Complex cube-root-of-unity power `ω^{k mod 3} ∈ ℂ` bridging `Vibe.Base.BinaryTetrahedral.omegaC`. -/
noncomputable def d27OmegaC (k : ℕ) : ℂ :=
  match k % 3 with
  | 0 => 1
  | 1 => Vibe.Base.BinaryTetrahedral.omegaC
  | _ => Vibe.Base.BinaryTetrahedral.omegaC2

/-- Clock exponent `a ∈ {0, 1, 2}` of `g = 9 c + 3 a + b ∈ Fin 27`. -/
def d27A (g : Fin 27) : ℕ :=
  (g.val / 3) % 3

/-- Shift exponent `b ∈ {0, 1, 2}` of `g = 9 c + 3 a + b ∈ Fin 27`. -/
def d27B (g : Fin 27) : ℕ :=
  g.val % 3

/-- Central phase exponent `c ∈ {0, 1, 2}` of `g = 9 c + 3 a + b ∈ Fin 27`. -/
def d27C (g : Fin 27) : ℕ :=
  g.val / 9

/-- Exact group multiplication on `Fin 27` realizing `Δ(27) = ⟨C, S | C³ = S³ = 1, S C = ω C S⟩`:
    `(a₁, b₁, c₁) · (a₂, b₂, c₂) = ((a₁ + a₂) mod 3, (b₁ + b₂) mod 3, (c₁ + c₂ + b₁ a₂) mod 3)`. -/
def d27Mul (g h : Fin 27) : Fin 27 :=
  let a := (d27A g + d27A h) % 3
  let b := (d27B g + d27B h) % 3
  let c := (d27C g + d27C h + d27B g * d27A h) % 3
  ⟨9 * c + 3 * a + b, by omega⟩

/-- Exact group inverse on `Fin 27`:
    `(a, b, c)⁻¹ = ((-a) mod 3, (-b) mod 3, (-c + a b) mod 3)`. -/
def d27Inv (g : Fin 27) : Fin 27 :=
  let a := (3 - d27A g) % 3
  let b := (3 - d27B g) % 3
  let c := (3 - d27C g + d27A g * d27B g) % 3
  ⟨9 * c + 3 * a + b, by omega⟩

/-- Clock generator `C = diag(1, ω, ω²)` (`a = 1, b = 0, c = 0`, index `3`). -/
def d27GenC : Fin 27 :=
  ⟨3, by decide⟩

/-- Cyclic shift generator `S` (`(S)_{0,1} = (S)_{1,2} = (S)_{2,0} = 1`, `a = 0, b = 1, c = 0`, index `1`). -/
def d27GenS : Fin 27 :=
  ⟨1, by decide⟩

/-- Central phase generator `ω I₃` (`a = 0, b = 0, c = 1`, index `9`). -/
def d27GenW : Fin 27 :=
  ⟨9, by decide⟩

/-- Faithful `3 × 3` matrix representation of `Δ(27)` over `ℤ[ζ₉]` (`Vibe.Ninth`):
    `(ω^c C^a S^b)_{i, j} = δ_{(i + b) mod 3, j} · ω^{(c + a i) mod 3}`. -/
def d27MatNinth (g : Fin 27) : Matrix (Fin 3) (Fin 3) Vibe.Ninth :=
  Matrix.of fun i j =>
    if (i.val + d27B g) % 3 = j.val then d27OmegaNinth (d27C g + d27A g * i.val) else 0

/-- Faithful `3 × 3` complex `SU(3)` representation of `Δ(27)` using `BinaryTetrahedral.omegaC`. -/
noncomputable def d27MatC (g : Fin 27) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j =>
    if (i.val + d27B g) % 3 = j.val then d27OmegaC (d27C g + d27A g * i.val) else 0

private theorem cosu_omegaNinth_eq_of_mod_eq {p q : ℕ} (h : p % 3 = q % 3) :
    d27OmegaNinth p = d27OmegaNinth q := by
  unfold d27OmegaNinth
  rw [h]

private theorem cosu_omegaC_eq_of_mod_eq {p q : ℕ} (h : p % 3 = q % 3) :
    d27OmegaC p = d27OmegaC q := by
  unfold d27OmegaC
  rw [h]

private theorem cosu_omegaNinth_mul (p q : ℕ) :
    d27OmegaNinth p * d27OmegaNinth q = d27OmegaNinth (p + q) := by
  have hMod : (p + q) % 3 = (p % 3 + q % 3) % 3 := Nat.add_mod p q 3
  have hp : p % 3 < 3 := Nat.mod_lt p (by decide)
  have hq : q % 3 < 3 := Nat.mod_lt q (by decide)
  unfold d27OmegaNinth
  rw [hMod]
  revert hp hq
  generalize p % 3 = r
  generalize q % 3 = s
  intro hr hs
  interval_cases r <;> interval_cases s <;> decide

private theorem cosu_omegaNinth_star (p : ℕ) :
    star (d27OmegaNinth p) = d27OmegaNinth (3 - p % 3) := by
  have hp : p % 3 < 3 := Nat.mod_lt p (by decide)
  unfold d27OmegaNinth
  revert hp
  generalize p % 3 = r
  intro hr
  interval_cases r <;> decide

private theorem cosu_omegaNinth_det_prod (c a : ℕ) :
    d27OmegaNinth c * d27OmegaNinth (c + a) * d27OmegaNinth (c + a * 2) = 1 := by
  rw [cosu_omegaNinth_mul, cosu_omegaNinth_mul]
  have h3 : (c + (c + a) + (c + a * 2)) % 3 = 0 := by omega
  unfold d27OmegaNinth
  rw [h3]
  rfl

private theorem cosu_omegaC_mul (p q : ℕ) :
    d27OmegaC p * d27OmegaC q = d27OmegaC (p + q) := by
  have hMod : (p + q) % 3 = (p % 3 + q % 3) % 3 := Nat.add_mod p q 3
  have hp : p % 3 < 3 := Nat.mod_lt p (by decide)
  have hq : q % 3 < 3 := Nat.mod_lt q (by decide)
  unfold d27OmegaC
  rw [hMod]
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
  revert hp hq
  generalize p % 3 = r
  generalize q % 3 = s
  intro hr hs
  interval_cases r <;> interval_cases s <;>
    simp [hW2, hW3, hW3', hW4]

private theorem cosu_omegaC_star (p : ℕ) :
    star (d27OmegaC p) = d27OmegaC (3 - p % 3) := by
  have hp : p % 3 < 3 := Nat.mod_lt p (by decide)
  unfold d27OmegaC
  have hStarW2 : star Vibe.Base.BinaryTetrahedral.omegaC2 = Vibe.Base.BinaryTetrahedral.omegaC := by
    rw [← Vibe.Base.BinaryTetrahedral.star_omegaC, star_star]
  revert hp
  generalize p % 3 = r
  intro hr
  interval_cases r <;> simp [Vibe.Base.BinaryTetrahedral.star_omegaC, hStarW2]

private theorem cosu_omegaC_det_prod (c a : ℕ) :
    d27OmegaC c * d27OmegaC (c + a) * d27OmegaC (c + a * 2) = 1 := by
  rw [cosu_omegaC_mul, cosu_omegaC_mul]
  have h3 : (c + (c + a) + (c + a * 2)) % 3 = 0 := by omega
  unfold d27OmegaC
  rw [h3]
  rfl

private theorem cosu_d27Mul_zero_left : ∀ g : Fin 27, d27Mul 0 g = g := by decide
private theorem cosu_d27Mul_zero_right : ∀ g : Fin 27, d27Mul g 0 = g := by decide
private theorem cosu_d27Mul_assoc : ∀ g h k : Fin 27,
    d27Mul (d27Mul g h) k = d27Mul g (d27Mul h k) := by
  intro g
  fin_cases g <;> decide
private theorem cosu_d27Mul_inv_left : ∀ g : Fin 27, d27Mul (d27Inv g) g = 0 := by decide
private theorem cosu_d27Mul_inv_right : ∀ g : Fin 27, d27Mul g (d27Inv g) = 0 := by decide
private theorem cosu_d27_center_iff :
    ∀ g : Fin 27, (∀ h : Fin 27, d27Mul g h = d27Mul h g) ↔ g.val % 9 = 0 := by decide

private theorem cosu_d27B_mul (g h : Fin 27) : d27B (d27Mul g h) = (d27B g + d27B h) % 3 := by
  dsimp only [d27Mul, d27B]; omega
private theorem cosu_d27A_mul (g h : Fin 27) : d27A (d27Mul g h) = (d27A g + d27A h) % 3 := by
  dsimp only [d27Mul, d27A]; omega
private theorem cosu_d27C_mul (g h : Fin 27) :
    d27C (d27Mul g h) = (d27C g + d27C h + d27B g * d27A h) % 3 := by
  dsimp only [d27Mul, d27C]; omega
private theorem cosu_d27B_inv (g : Fin 27) : d27B (d27Inv g) = (3 - d27B g) % 3 := by
  dsimp only [d27Inv, d27B]; omega
private theorem cosu_d27A_inv (g : Fin 27) : d27A (d27Inv g) = (3 - d27A g) % 3 := by
  dsimp only [d27Inv, d27A]; omega
private theorem cosu_d27C_inv (g : Fin 27) :
    d27C (d27Inv g) = (3 - d27C g + d27A g * d27B g) % 3 := by
  dsimp only [d27Inv, d27C]; omega

private theorem cosu_ite_sum3 {α : Type*} [AddMonoid α] (x : Fin 3) (v : α) :
    (if (0 : Fin 3) = x then v else 0) +
    (if (1 : Fin 3) = x then v else 0) +
    (if (2 : Fin 3) = x then v else 0) = v := by
  fin_cases x <;> simp

private theorem cosu_d27MatNinth_zero : d27MatNinth 0 = 1 := by
  apply Matrix.ext
  intro i j
  fin_cases i <;> fin_cases j <;> decide

private theorem cosu_d27MatNinth_mul (g h : Fin 27) :
    d27MatNinth (d27Mul g h) = d27MatNinth g * d27MatNinth h := by
  apply Matrix.ext
  intro i j
  rw [Matrix.mul_apply, Fin.sum_univ_three]
  set k0 : Fin 3 := ⟨(i.val + d27B g) % 3, Nat.mod_lt _ (by decide)⟩
  have hModShift :
      ∀ (x y : ℕ), ((x + y) % 3 + d27B h) % 3 = (x + (y + d27B h) % 3) % 3 := by
    intro x y; omega
  have hExpEq :
      (d27C g + d27A g * i.val + (d27C h + d27A h * ((i.val + d27B g) % 3))) % 3 =
      ((d27C g + d27C h + d27B g * d27A h) % 3 + ((d27A g + d27A h) % 3) * i.val) % 3 := by
    have hB1 : d27B g < 3 := Nat.mod_lt _ (by decide)
    have hI : i.val < 3 := i.isLt
    revert hB1 hI
    generalize d27B g = b1
    generalize i.val = iv
    intro hb1 hi
    interval_cases b1 <;> interval_cases iv <;> omega
  have hTerm : ∀ k : Fin 3,
      d27MatNinth g i k * d27MatNinth h k j =
        if k = k0 then
          if (i.val + (d27B g + d27B h) % 3) % 3 = j.val then
            d27OmegaNinth ((d27C g + d27C h + d27B g * d27A h) % 3 +
              ((d27A g + d27A h) % 3) * i.val)
          else 0
        else 0 := by
    intro k
    unfold d27MatNinth
    simp only [Matrix.of_apply]
    by_cases hk : k = k0
    · subst hk
      simp only [k0, ↓reduceIte]
      have hCond : ((i.val + d27B g) % 3 + d27B h) % 3 = (i.val + (d27B g + d27B h) % 3) % 3 :=
        hModShift i.val (d27B g)
      rw [hCond]
      by_cases hj : (i.val + (d27B g + d27B h) % 3) % 3 = j.val
      · simp only [hj, ↓reduceIte, cosu_omegaNinth_mul]
        exact cosu_omegaNinth_eq_of_mod_eq hExpEq
      · simp only [hj, ↓reduceIte, mul_zero]
    · have hNe : (i.val + d27B g) % 3 ≠ k.val := by
        intro hEq
        exact hk (Fin.ext hEq.symm)
      simp only [hk, hNe, ↓reduceIte, zero_mul]
  rw [hTerm 0, hTerm 1, hTerm 2, cosu_ite_sum3]
  unfold d27MatNinth
  simp only [Matrix.of_apply, cosu_d27B_mul, cosu_d27A_mul, cosu_d27C_mul]

private theorem cosu_d27MatNinth_conjTranspose (g : Fin 27) :
    (d27MatNinth g)ᴴ = d27MatNinth (d27Inv g) := by
  apply Matrix.ext
  intro i j
  simp only [Matrix.conjTranspose_apply, d27MatNinth, Matrix.of_apply,
    cosu_d27B_inv, cosu_d27A_inv, cosu_d27C_inv]
  have hIff : (j.val + d27B g) % 3 = i.val ↔ (i.val + (3 - d27B g) % 3) % 3 = j.val := by
    have hb : d27B g < 3 := Nat.mod_lt _ (by decide)
    have hi : i.val < 3 := i.isLt
    have hj : j.val < 3 := j.isLt
    omega
  by_cases hCond : (j.val + d27B g) % 3 = i.val
  · have hCond2 : (i.val + (3 - d27B g) % 3) % 3 = j.val := hIff.mp hCond
    simp only [hCond, hCond2, ↓reduceIte, cosu_omegaNinth_star]
    apply cosu_omegaNinth_eq_of_mod_eq
    have ha : d27A g < 3 := Nat.mod_lt _ (by decide)
    have hb : d27B g < 3 := Nat.mod_lt _ (by decide)
    have hc : d27C g < 3 := by unfold d27C; omega
    have hi : i.val < 3 := i.isLt
    have hj : j.val < 3 := j.isLt
    revert hb hi hj hCond
    generalize d27B g = b
    generalize i.val = iv
    generalize j.val = jv
    intro hb hi hj hCond
    interval_cases b <;> interval_cases iv <;> interval_cases jv <;> omega
  · have hCond2 : ¬ ((i.val + (3 - d27B g) % 3) % 3 = j.val) := fun h => hCond (hIff.mpr h)
    simp only [hCond, hCond2, ↓reduceIte, star_zero]

private theorem cosu_d27MatNinth_unit_left (g : Fin 27) :
    (d27MatNinth g)ᴴ * d27MatNinth g = 1 := by
  rw [cosu_d27MatNinth_conjTranspose, ← cosu_d27MatNinth_mul, cosu_d27Mul_inv_left,
    cosu_d27MatNinth_zero]

private theorem cosu_d27MatNinth_det (g : Fin 27) : (d27MatNinth g).det = 1 := by
  rw [Matrix.det_fin_three]
  revert g
  decide

private theorem cosu_d27MatNinth_inj : Function.Injective d27MatNinth := by
  have hDec : ∀ g h : Fin 27, d27MatNinth g = d27MatNinth h → g = h := by decide
  exact hDec

private theorem cosu_d27MatC_zero : d27MatC 0 = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [d27MatC, d27A, d27B, d27C, d27OmegaC]

private theorem cosu_d27MatC_mul (g h : Fin 27) :
    d27MatC (d27Mul g h) = d27MatC g * d27MatC h := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_three]
  set k0 : Fin 3 := ⟨(i.val + d27B g) % 3, Nat.mod_lt _ (by decide)⟩
  have hModShift :
      ∀ (x y : ℕ), ((x + y) % 3 + d27B h) % 3 = (x + (y + d27B h) % 3) % 3 := by
    intro x y; omega
  have hExpEq :
      (d27C g + d27A g * i.val + (d27C h + d27A h * ((i.val + d27B g) % 3))) % 3 =
      ((d27C g + d27C h + d27B g * d27A h) % 3 + ((d27A g + d27A h) % 3) * i.val) % 3 := by
    have hB1 : d27B g < 3 := Nat.mod_lt _ (by decide)
    have hI : i.val < 3 := i.isLt
    revert hB1 hI
    generalize d27B g = b1
    generalize i.val = iv
    intro hb1 hi
    interval_cases b1 <;> interval_cases iv <;> omega
  have hTerm : ∀ k : Fin 3,
      d27MatC g i k * d27MatC h k j =
        if k = k0 then
          if (i.val + (d27B g + d27B h) % 3) % 3 = j.val then
            d27OmegaC ((d27C g + d27C h + d27B g * d27A h) % 3 +
              ((d27A g + d27A h) % 3) * i.val)
          else 0
        else 0 := by
    intro k
    unfold d27MatC
    simp only [Matrix.of_apply]
    by_cases hk : k = k0
    · subst hk
      simp only [k0, ↓reduceIte]
      rw [hModShift i.val (d27B g)]
      by_cases hj : (i.val + (d27B g + d27B h) % 3) % 3 = j.val
      · simp only [hj, ↓reduceIte, cosu_omegaC_mul]
        exact cosu_omegaC_eq_of_mod_eq hExpEq
      · simp only [hj, ↓reduceIte, mul_zero]
    · have hNe : (i.val + d27B g) % 3 ≠ k.val := fun hEq => hk (Fin.ext hEq.symm)
      simp only [hk, hNe, ↓reduceIte, zero_mul]
  rw [hTerm 0, hTerm 1, hTerm 2, cosu_ite_sum3]
  unfold d27MatC
  simp only [Matrix.of_apply, cosu_d27B_mul, cosu_d27A_mul, cosu_d27C_mul]

private theorem cosu_d27MatC_conjTranspose (g : Fin 27) :
    (d27MatC g)ᴴ = d27MatC (d27Inv g) := by
  ext i j
  simp only [Matrix.conjTranspose_apply, d27MatC, Matrix.of_apply,
    cosu_d27B_inv, cosu_d27A_inv, cosu_d27C_inv]
  have hIff : (j.val + d27B g) % 3 = i.val ↔ (i.val + (3 - d27B g) % 3) % 3 = j.val := by
    have hb : d27B g < 3 := Nat.mod_lt _ (by decide)
    have hi : i.val < 3 := i.isLt
    have hj : j.val < 3 := j.isLt
    omega
  by_cases hCond : (j.val + d27B g) % 3 = i.val
  · have hCond2 : (i.val + (3 - d27B g) % 3) % 3 = j.val := hIff.mp hCond
    simp only [hCond, hCond2, ↓reduceIte, cosu_omegaC_star]
    apply cosu_omegaC_eq_of_mod_eq
    have ha : d27A g < 3 := Nat.mod_lt _ (by decide)
    have hb : d27B g < 3 := Nat.mod_lt _ (by decide)
    have hc : d27C g < 3 := by unfold d27C; omega
    have hi : i.val < 3 := i.isLt
    have hj : j.val < 3 := j.isLt
    revert hb hi hj hCond
    generalize d27B g = b
    generalize i.val = iv
    generalize j.val = jv
    intro hb hi hj hCond
    interval_cases b <;> interval_cases iv <;> interval_cases jv <;> omega
  · have hCond2 : ¬ ((i.val + (3 - d27B g) % 3) % 3 = j.val) := fun h => hCond (hIff.mpr h)
    simp only [hCond, hCond2, ↓reduceIte, star_zero]

private theorem cosu_d27MatC_unit_left (g : Fin 27) : (d27MatC g)ᴴ * d27MatC g = 1 := by
  rw [cosu_d27MatC_conjTranspose, ← cosu_d27MatC_mul, cosu_d27Mul_inv_left, cosu_d27MatC_zero]

private theorem cosu_d27MatC_unit_right (g : Fin 27) : d27MatC g * (d27MatC g)ᴴ = 1 := by
  rw [cosu_d27MatC_conjTranspose, ← cosu_d27MatC_mul, cosu_d27Mul_inv_right, cosu_d27MatC_zero]

private theorem cosu_d27MatC_det (g : Fin 27) : (d27MatC g).det = 1 := by
  rw [Matrix.det_fin_three]
  have hb : d27B g < 3 := Nat.mod_lt _ (by decide)
  unfold d27MatC
  simp only [Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
  revert hb
  generalize d27B g = b
  intro hb
  interval_cases b
  · simp [cosu_omegaC_det_prod]
  · simp [cosu_omegaC_det_prod]
  · simp [cosu_omegaC_det_prod]

/-- Headline Theorem 1: Exact non-Abelian `Δ(27) ⊂ SU(3)` presentation over `ℤ[ζ₉]` (`Vibe.Ninth`):
    exact group laws of order `27`, `C³ = S³ = I`, `S C S⁻¹ = ω C`, `[C, S] ≠ 0`, exact center
    `Z(Δ(27)) = {I, ω I, ω² I} ≅ ℤ₃`, faithful homomorphism, exact unitarity, and `det = 1`. -/
theorem thm_cosu_delta27_nonabelian_presentation_and_su3_embedding :
    (Fintype.card (Fin 27) = 27 ∧
      (∀ g : Fin 27, d27Mul 0 g = g ∧ d27Mul g 0 = g ∧
        d27Mul (d27Inv g) g = 0 ∧ d27Mul g (d27Inv g) = 0) ∧
      (∀ g h k : Fin 27, d27Mul (d27Mul g h) k = d27Mul g (d27Mul h k))) ∧
    (d27MatNinth d27GenC * d27MatNinth d27GenC * d27MatNinth d27GenC = 1 ∧
      d27MatNinth d27GenS * d27MatNinth d27GenS * d27MatNinth d27GenS = 1 ∧
      d27MatNinth d27GenS * d27MatNinth d27GenC * d27MatNinth (d27Inv d27GenS) =
        Vibe.Ninth.omega • d27MatNinth d27GenC ∧
      d27MatNinth d27GenC * d27MatNinth d27GenS ≠ d27MatNinth d27GenS * d27MatNinth d27GenC) ∧
    (Function.Injective d27MatNinth ∧
      (∀ g h : Fin 27, d27MatNinth (d27Mul g h) = d27MatNinth g * d27MatNinth h) ∧
      (∀ g : Fin 27, (d27MatNinth g)ᴴ * d27MatNinth g = 1 ∧ (d27MatNinth g).det = 1) ∧
      (∀ g : Fin 27, (∀ h : Fin 27, d27Mul g h = d27Mul h g) ↔ g.val % 9 = 0)) := by
  refine ⟨⟨Fintype.card_fin 27,
      fun g => ⟨cosu_d27Mul_zero_left g, cosu_d27Mul_zero_right g,
        cosu_d27Mul_inv_left g, cosu_d27Mul_inv_right g⟩,
      cosu_d27Mul_assoc⟩,
    ⟨by decide, by decide, by decide, by decide⟩,
    ⟨cosu_d27MatNinth_inj, cosu_d27MatNinth_mul,
      fun g => ⟨cosu_d27MatNinth_unit_left g, cosu_d27MatNinth_det g⟩,
      cosu_d27_center_iff⟩⟩

/-! ## Section 2: Unified Product Group `Δ(27) × 2T` (`|G| = 648`) & Faithful `2T` Spinor Sign -/

/-- Unified discrete Standard-Model color × weak gauge group `Δ(27) × 2T` (`|G| = 27 × 24 = 648`). -/
abbrev Prod32 := Fin 27 × Fin 24

/-- Componentwise multiplication on `Δ(27) × 2T`. -/
def prod32Mul (x y : Prod32) : Prod32 :=
  (d27Mul x.1 y.1, Vibe.Base.BinaryTetrahedral.sl23Mul x.2 y.2)

/-- Componentwise group inverse on `Δ(27) × 2T`. -/
def prod32Inv (x : Prod32) : Prod32 :=
  (d27Inv x.1, Vibe.Base.BinaryTetrahedral.sl23Inv x.2)

/-- Weak-isospin projection `Fin 6 -> Fin 2` (`0,1,2 -> 0`; `3,4,5 -> 1`). -/
def cosuFin6Hi (k : Fin 6) : Fin 2 :=
  match k.val with
  | 0 | 1 | 2 => 0
  | _ => 1

/-- Color projection `Fin 6 -> Fin 3` (`0,3 -> 0`; `1,4 -> 1`; `2,5 -> 2`). -/
def cosuFin6Lo (k : Fin 6) : Fin 3 :=
  match k.val with
  | 0 | 3 => 0
  | 1 | 4 => 1
  | _ => 2

/-- Faithful `6 × 6` unitary representation of `Δ(27) × 2T` on `ℂ²_weak ⊗ ℂ³_color`:
    `(rep2(w) ⊗ rep3(c))_{(a, b), (a', b')} = rep2(w)_{a, a'} · rep3(c)_{b, b'}`. -/
noncomputable def prod32Rep6 (x : Prod32) : Matrix (Fin 6) (Fin 6) ℂ :=
  Matrix.of fun i j =>
    Vibe.Base.BinaryTetrahedral.rep2 x.2 (cosuFin6Hi i) (cosuFin6Hi j) *
    d27MatC x.1 (cosuFin6Lo i) (cosuFin6Lo j)

private theorem cosu_rep2_conjTranspose (w : Fin 24) :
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
          Vibe.Base.BinaryTetrahedral.rep2 w) * (Vibe.Base.BinaryTetrahedral.rep2 w)ᴴ := by
        rw [hInv]
    _ = Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv w) *
          (Vibe.Base.BinaryTetrahedral.rep2 w * (Vibe.Base.BinaryTetrahedral.rep2 w)ᴴ) := by
        rw [Matrix.mul_assoc]
    _ = Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv w) := by
        rw [hRight, Matrix.mul_one]

private theorem cosu_prod32Rep6_zero : prod32Rep6 (0, 0) = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [prod32Rep6, cosuFin6Hi, cosuFin6Lo, Vibe.Base.BinaryTetrahedral.rep2_zero,
      cosu_d27MatC_zero]

private theorem cosu_prod32Rep6_mul (x y : Prod32) :
    prod32Rep6 (prod32Mul x y) = prod32Rep6 x * prod32Rep6 y := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_six]
  simp only [prod32Rep6, prod32Mul, Matrix.of_apply,
    Vibe.Base.BinaryTetrahedral.rep2_mul, cosu_d27MatC_mul,
    Matrix.mul_apply, Fin.sum_univ_two, Fin.sum_univ_three]
  have hHi0 : cosuFin6Hi 0 = 0 := rfl
  have hHi1 : cosuFin6Hi 1 = 0 := rfl
  have hHi2 : cosuFin6Hi 2 = 0 := rfl
  have hHi3 : cosuFin6Hi 3 = 1 := rfl
  have hHi4 : cosuFin6Hi 4 = 1 := rfl
  have hHi5 : cosuFin6Hi 5 = 1 := rfl
  have hLo0 : cosuFin6Lo 0 = 0 := rfl
  have hLo1 : cosuFin6Lo 1 = 1 := rfl
  have hLo2 : cosuFin6Lo 2 = 2 := rfl
  have hLo3 : cosuFin6Lo 3 = 0 := rfl
  have hLo4 : cosuFin6Lo 4 = 1 := rfl
  have hLo5 : cosuFin6Lo 5 = 2 := rfl
  rw [hHi0, hHi1, hHi2, hHi3, hHi4, hHi5, hLo0, hLo1, hLo2, hLo3, hLo4, hLo5]
  ring

private theorem cosu_prod32Rep6_conjTranspose (x : Prod32) :
    (prod32Rep6 x)ᴴ = prod32Rep6 (prod32Inv x) := by
  ext i j
  simp only [Matrix.conjTranspose_apply, prod32Rep6, prod32Inv, Matrix.of_apply, star_mul']
  have h2 := congrFun (congrFun (cosu_rep2_conjTranspose x.2) (cosuFin6Hi i)) (cosuFin6Hi j)
  have h3 := congrFun (congrFun (cosu_d27MatC_conjTranspose x.1) (cosuFin6Lo i)) (cosuFin6Lo j)
  simp only [Matrix.conjTranspose_apply] at h2 h3
  rw [h2, h3, mul_comm]

private theorem cosu_prod32Rep6_unit (x : Prod32) :
    (prod32Rep6 x)ᴴ * prod32Rep6 x = 1 ∧ prod32Rep6 x * (prod32Rep6 x)ᴴ = 1 := by
  constructor
  · rw [cosu_prod32Rep6_conjTranspose, ← cosu_prod32Rep6_mul]
    have hId : prod32Mul (prod32Inv x) x = (0, 0) :=
      Prod.ext (cosu_d27Mul_inv_left x.1) (Vibe.Base.BinaryTetrahedral.sl23Mul_inv_left x.2)
    rw [hId, cosu_prod32Rep6_zero]
  · rw [cosu_prod32Rep6_conjTranspose, ← cosu_prod32Rep6_mul]
    have hId : prod32Mul x (prod32Inv x) = (0, 0) :=
      Prod.ext (cosu_d27Mul_inv_right x.1) (Vibe.Base.BinaryTetrahedral.sl23Mul_inv_right x.2)
    rw [hId, cosu_prod32Rep6_zero]

/-- Headline Theorem 2: Exact unified color-weak gauge group `Δ(27) × 2T` (`|G| = 648`),
    faithful `6 × 6` unitary representation on `ℂ²_weak ⊗ ℂ³_color`, exact `2T` spinor sign
    `rep2(-1) = -I₂` (`det = 1`), and order-6 central color-weak phase `(-ω) I₆`. -/
theorem thm_cosu_product_group_delta27_x_2t_order_and_spinor_sign :
    Fintype.card Prod32 = 648 ∧
    (∀ x y : Prod32, prod32Rep6 (prod32Mul x y) = prod32Rep6 x * prod32Rep6 y) ∧
    (∀ x : Prod32, (prod32Rep6 x)ᴴ * prod32Rep6 x = 1 ∧ prod32Rep6 x * (prod32Rep6 x)ᴴ = 1) ∧
    (Vibe.Base.BinaryTetrahedral.rep2 ⟨1, by decide⟩ = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      (Vibe.Base.BinaryTetrahedral.rep2 ⟨1, by decide⟩).det = 1 ∧
      prod32Rep6 (d27GenW, ⟨1, by decide⟩) =
        (-Vibe.Base.BinaryTetrahedral.omegaC) • (1 : Matrix (Fin 6) (Fin 6) ℂ)) := by
  have hRep2Neg :
      Vibe.Base.BinaryTetrahedral.rep2 ⟨1, by decide⟩ = -(1 : Matrix (Fin 2) (Fin 2) ℂ) := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Vibe.Base.BinaryTetrahedral.rep2, Vibe.Base.BinaryTetrahedral.rep2Int,
        Vibe.Base.Q8.gToC]
  have hCard : Fintype.card Prod32 = 648 := by
    rw [Fintype.card_prod, Fintype.card_fin, Fintype.card_fin]
  have hCentral :
      prod32Rep6 (d27GenW, ⟨1, by decide⟩) =
        (-Vibe.Base.BinaryTetrahedral.omegaC) • (1 : Matrix (Fin 6) (Fin 6) ℂ) := by
    ext i j
    have h2 := congrFun (congrFun hRep2Neg (cosuFin6Hi i)) (cosuFin6Hi j)
    dsimp only [prod32Rep6, Matrix.of_apply]
    rw [h2]
    fin_cases i <;> fin_cases j <;>
      simp [cosuFin6Hi, cosuFin6Lo, d27MatC, d27GenW, d27A, d27B, d27C, d27OmegaC]
  exact ⟨hCard, cosu_prod32Rep6_mul, cosu_prod32Rep6_unit,
    ⟨hRep2Neg, Vibe.Base.BinaryTetrahedral.rep2_det_one ⟨1, by decide⟩, hCentral⟩⟩

/-! ## Section 3: Unified `U_*^{3×2}` Unitarity & Simultaneous Color-Weak Local Gauss Commutation -/

/-- Unified 4-layer link-bearing step operator `U_*^{3×2} = U_E · U_B · S_cov · C`. -/
def cosuUnifiedStep32 {n : ℕ} (C S UB UE : Matrix (Fin n) (Fin n) ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  UE * UB * S * C

/-- Oriented 24-cell triangular plaquette carrying simultaneous `Δ(27) × 2T` links on edges
    `e0: v0 -> v1`, `e1: v1 -> v2`, `e2: v2 -> v0`. -/
structure TriPlaq32 where
  e0 : Prod32
  e1 : Prod32
  e2 : Prod32

/-- Simultaneous local `Δ(27) × 2T` vertex gauge transformation `(g0, g1, g2)` on a 24-cell
    triangular plaquette: `e0 -> g1 e0 g0⁻¹`, `e1 -> g2 e1 g1⁻¹`, `e2 -> g0 e2 g2⁻¹`. -/
def cosuTriGauge32 (g0 g1 g2 : Prod32) (p : TriPlaq32) : TriPlaq32 :=
  ⟨prod32Mul (prod32Mul g1 p.e0) (prod32Inv g0),
   prod32Mul (prod32Mul g2 p.e1) (prod32Inv g1),
   prod32Mul (prod32Mul g0 p.e2) (prod32Inv g2)⟩

/-- Ordered `Δ(27)` color Wilson holonomy `W_Δ^{(3)} = rep3(c2) rep3(c1) rep3(c0)`. -/
noncomputable def cosuTriHolColor (p : TriPlaq32) : Matrix (Fin 3) (Fin 3) ℂ :=
  d27MatC p.e2.1 * d27MatC p.e1.1 * d27MatC p.e0.1

/-- Ordered `2T` weak-isospin Wilson holonomy `W_Δ^{(2)} = rep2(w2) rep2(w1) rep2(w0)`. -/
noncomputable def cosuTriHolWeak (p : TriPlaq32) : Matrix (Fin 2) (Fin 2) ℂ :=
  Vibe.Base.BinaryTetrahedral.rep2 p.e2.2 *
  Vibe.Base.BinaryTetrahedral.rep2 p.e1.2 *
  Vibe.Base.BinaryTetrahedral.rep2 p.e0.2

private theorem cosu_unitary_mul {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℂ)
    (hAL : Aᴴ * A = 1) (hAR : A * Aᴴ = 1) (hBL : Bᴴ * B = 1) (hBR : B * Bᴴ = 1) :
    (A * B)ᴴ * (A * B) = 1 ∧ (A * B) * (A * B)ᴴ = 1 := by
  constructor
  · rw [Matrix.conjTranspose_mul]
    calc Bᴴ * Aᴴ * (A * B) = Bᴴ * ((Aᴴ * A) * B) := by simp only [Matrix.mul_assoc]
      _ = Bᴴ * (1 * B) := by rw [hAL]
      _ = Bᴴ * B := by rw [Matrix.one_mul]
      _ = 1 := hBL
  · rw [Matrix.conjTranspose_mul]
    calc A * B * (Bᴴ * Aᴴ) = A * ((B * Bᴴ) * Aᴴ) := by simp only [Matrix.mul_assoc]
      _ = A * (1 * Aᴴ) := by rw [hBR]
      _ = A * Aᴴ := by rw [Matrix.one_mul]
      _ = 1 := hAR

private theorem cosu_comm_mul {n : ℕ} (A B G : Matrix (Fin n) (Fin n) ℂ)
    (hAG : A * G = G * A) (hBG : B * G = G * B) :
    (A * B) * G = G * (A * B) := by
  calc (A * B) * G = A * (B * G) := by rw [Matrix.mul_assoc]
    _ = A * (G * B) := by rw [hBG]
    _ = (A * G) * B := by rw [← Matrix.mul_assoc]
    _ = (G * A) * B := by rw [hAG]
    _ = G * (A * B) := by rw [Matrix.mul_assoc]

private theorem cosu_comm_pow {n : ℕ} (U G : Matrix (Fin n) (Fin n) ℂ)
    (hUG : U * G = G * U) : ∀ t : ℕ, (U ^ t) * G = G * (U ^ t) := by
  intro t
  induction t with
  | zero => rw [pow_zero, Matrix.one_mul, Matrix.mul_one]
  | succ m ih =>
    rw [pow_succ]
    exact cosu_comm_mul (U ^ m) U G ih hUG

/-- Headline Theorem 3: Abstract layer-composition unitarity and all-time simultaneous color-weak
    Gauss commutation for Proposed Extension Candidate (Proposal 008)
    `U_*^{3×2} = U_E · U_B · S_cov · C` (taking per-layer unitarity and Gauss commutation as
    hypotheses, while `test/verify/curved-overlap-and-su3-unified-qca.ts` tests finite-dimensional
    realizations), plus simultaneous `Δ(27)` color and `2T` weak Wilson-holonomy gauge covariance
    and trace invariance on an oriented 24-cell triangle. -/
theorem thm_cosu_unified_ustar32_unitarity_and_simultaneous_gauss_commutation :
    (∀ {n : ℕ} (C S UB UE G : Matrix (Fin n) (Fin n) ℂ),
      Cᴴ * C = 1 → C * Cᴴ = 1 →
      Sᴴ * S = 1 → S * Sᴴ = 1 →
      UBᴴ * UB = 1 → UB * UBᴴ = 1 →
      UEᴴ * UE = 1 → UE * UEᴴ = 1 →
      C * G = G * C → S * G = G * S → UB * G = G * UB → UE * G = G * UE →
      let U := cosuUnifiedStep32 C S UB UE
      Uᴴ * U = 1 ∧ U * Uᴴ = 1 ∧ ∀ t : ℕ, (U ^ t) * G = G * (U ^ t)) ∧
    (∀ (g0 g1 g2 : Prod32) (p : TriPlaq32),
      cosuTriHolColor (cosuTriGauge32 g0 g1 g2 p) =
        d27MatC g0.1 * cosuTriHolColor p * d27MatC (d27Inv g0.1) ∧
      Matrix.trace (cosuTriHolColor (cosuTriGauge32 g0 g1 g2 p)) =
        Matrix.trace (cosuTriHolColor p) ∧
      cosuTriHolWeak (cosuTriGauge32 g0 g1 g2 p) =
        Vibe.Base.BinaryTetrahedral.rep2 g0.2 * cosuTriHolWeak p *
          Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0.2) ∧
      Matrix.trace (cosuTriHolWeak (cosuTriGauge32 g0 g1 g2 p)) =
        Matrix.trace (cosuTriHolWeak p)) := by
  refine ⟨?_, ?_⟩
  · intro n C S UB UE G hCL hCR hSL hSR hBL hBR hEL hER hCG hSG hBG hEG
    dsimp only [cosuUnifiedStep32]
    have h1 := cosu_unitary_mul UE UB hEL hER hBL hBR
    have h2 := cosu_unitary_mul (UE * UB) S h1.1 h1.2 hSL hSR
    have h3 := cosu_unitary_mul (UE * UB * S) C h2.1 h2.2 hCL hCR
    have hc1 := cosu_comm_mul UE UB G hEG hBG
    have hc2 := cosu_comm_mul (UE * UB) S G hc1 hSG
    have hc3 := cosu_comm_mul (UE * UB * S) C G hc2 hCG
    exact ⟨h3.1, h3.2, cosu_comm_pow _ G hc3⟩
  · intro g0 g1 g2 p
    have hInvC : ∀ c : Fin 27, d27MatC (d27Inv c) * d27MatC c = 1 := fun c => by
      rw [← cosu_d27MatC_mul, cosu_d27Mul_inv_left, cosu_d27MatC_zero]
    have hInvW : ∀ w : Fin 24,
        Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv w) *
          Vibe.Base.BinaryTetrahedral.rep2 w = 1 := fun w => by
      rw [← Vibe.Base.BinaryTetrahedral.rep2_mul,
        Vibe.Base.BinaryTetrahedral.sl23Mul_inv_left, Vibe.Base.BinaryTetrahedral.rep2_zero]
    have hConjC :
        cosuTriHolColor (cosuTriGauge32 g0 g1 g2 p) =
          d27MatC g0.1 * cosuTriHolColor p * d27MatC (d27Inv g0.1) := by
      unfold cosuTriHolColor cosuTriGauge32 prod32Mul prod32Inv
      simp only [cosu_d27MatC_mul]
      calc d27MatC g0.1 * d27MatC p.e2.1 * d27MatC (d27Inv g2.1) *
            (d27MatC g2.1 * d27MatC p.e1.1 * d27MatC (d27Inv g1.1)) *
            (d27MatC g1.1 * d27MatC p.e0.1 * d27MatC (d27Inv g0.1))
          = d27MatC g0.1 * d27MatC p.e2.1 * (d27MatC (d27Inv g2.1) * d27MatC g2.1) *
              d27MatC p.e1.1 * (d27MatC (d27Inv g1.1) * d27MatC g1.1) *
              d27MatC p.e0.1 * d27MatC (d27Inv g0.1) := by simp only [Matrix.mul_assoc]
        _ = d27MatC g0.1 * d27MatC p.e2.1 * 1 * d27MatC p.e1.1 * 1 *
              d27MatC p.e0.1 * d27MatC (d27Inv g0.1) := by rw [hInvC g2.1, hInvC g1.1]
        _ = d27MatC g0.1 * (d27MatC p.e2.1 * d27MatC p.e1.1 * d27MatC p.e0.1) *
              d27MatC (d27Inv g0.1) := by simp only [Matrix.mul_one, Matrix.mul_assoc]
    have hTrC :
        Matrix.trace (cosuTriHolColor (cosuTriGauge32 g0 g1 g2 p)) =
          Matrix.trace (cosuTriHolColor p) := by
      rw [hConjC, Matrix.trace_mul_comm]
      calc Matrix.trace (d27MatC (d27Inv g0.1) * (d27MatC g0.1 * cosuTriHolColor p))
          = Matrix.trace ((d27MatC (d27Inv g0.1) * d27MatC g0.1) * cosuTriHolColor p) := by
            simp only [Matrix.mul_assoc]
        _ = Matrix.trace (1 * cosuTriHolColor p) := by rw [hInvC g0.1]
        _ = Matrix.trace (cosuTriHolColor p) := by rw [Matrix.one_mul]
    have hConjW :
        cosuTriHolWeak (cosuTriGauge32 g0 g1 g2 p) =
          Vibe.Base.BinaryTetrahedral.rep2 g0.2 * cosuTriHolWeak p *
            Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0.2) := by
      unfold cosuTriHolWeak cosuTriGauge32 prod32Mul prod32Inv
      simp only [Vibe.Base.BinaryTetrahedral.rep2_mul]
      calc Vibe.Base.BinaryTetrahedral.rep2 g0.2 * Vibe.Base.BinaryTetrahedral.rep2 p.e2.2 *
            Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g2.2) *
            (Vibe.Base.BinaryTetrahedral.rep2 g2.2 * Vibe.Base.BinaryTetrahedral.rep2 p.e1.2 *
              Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g1.2)) *
            (Vibe.Base.BinaryTetrahedral.rep2 g1.2 * Vibe.Base.BinaryTetrahedral.rep2 p.e0.2 *
              Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0.2))
          = Vibe.Base.BinaryTetrahedral.rep2 g0.2 * Vibe.Base.BinaryTetrahedral.rep2 p.e2.2 *
              (Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g2.2) *
                Vibe.Base.BinaryTetrahedral.rep2 g2.2) *
              Vibe.Base.BinaryTetrahedral.rep2 p.e1.2 *
              (Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g1.2) *
                Vibe.Base.BinaryTetrahedral.rep2 g1.2) *
              Vibe.Base.BinaryTetrahedral.rep2 p.e0.2 *
              Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0.2) := by
            simp only [Matrix.mul_assoc]
        _ = Vibe.Base.BinaryTetrahedral.rep2 g0.2 * Vibe.Base.BinaryTetrahedral.rep2 p.e2.2 * 1 *
              Vibe.Base.BinaryTetrahedral.rep2 p.e1.2 * 1 *
              Vibe.Base.BinaryTetrahedral.rep2 p.e0.2 *
              Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0.2) := by
            rw [hInvW g2.2, hInvW g1.2]
        _ = Vibe.Base.BinaryTetrahedral.rep2 g0.2 *
              (Vibe.Base.BinaryTetrahedral.rep2 p.e2.2 * Vibe.Base.BinaryTetrahedral.rep2 p.e1.2 *
                Vibe.Base.BinaryTetrahedral.rep2 p.e0.2) *
              Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0.2) := by
            simp only [Matrix.mul_one, Matrix.mul_assoc]
    have hTrW :
        Matrix.trace (cosuTriHolWeak (cosuTriGauge32 g0 g1 g2 p)) =
          Matrix.trace (cosuTriHolWeak p) := by
      rw [hConjW, Matrix.trace_mul_comm]
      calc Matrix.trace
              (Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0.2) *
                (Vibe.Base.BinaryTetrahedral.rep2 g0.2 * cosuTriHolWeak p))
          = Matrix.trace
              ((Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0.2) *
                Vibe.Base.BinaryTetrahedral.rep2 g0.2) * cosuTriHolWeak p) := by
            simp only [Matrix.mul_assoc]
        _ = Matrix.trace (1 * cosuTriHolWeak p) := by rw [hInvW g0.2]
        _ = Matrix.trace (cosuTriHolWeak p) := by rw [Matrix.one_mul]
    exact ⟨hConjC, hTrC, hConjW, hTrW⟩

/-! ## Section 4: Exact 3-Quark Baryon (`ε_{abc}`) & `q q̄` Meson Color-Singlet Invariance -/

/-- Exact 3-color Levi-Civita tensor `ε_{abc} ∈ {-1, 0, +1}` on `Fin 3`. -/
def cosuLeviCivita3 (a b c : Fin 3) : ℂ :=
  match a.val, b.val, c.val with
  | 0, 1, 2 | 1, 2, 0 | 2, 0, 1 => 1
  | 0, 2, 1 | 2, 1, 0 | 1, 0, 2 => -1
  | _, _, _ => 0

/-- Action of `M ⊗ M ⊗ M` on the 3-quark Levi-Civita baryon state `ε_{abc}`. -/
def cosuBaryonAction (M : Matrix (Fin 3) (Fin 3) ℂ) (a b c : Fin 3) : ℂ :=
  ∑ i : Fin 3, ∑ j : Fin 3, ∑ k : Fin 3, M a i * M b j * M c k * cosuLeviCivita3 i j k

/-- Action of `M ⊗ M^*` on the quark-antiquark color-singlet meson `δ_{ab}`. -/
def cosuMesonAction (M : Matrix (Fin 3) (Fin 3) ℂ) (a b : Fin 3) : ℂ :=
  ∑ i : Fin 3, M a i * star (M b i)

private theorem cosu_baryon_eval (M : Matrix (Fin 3) (Fin 3) ℂ) (a b c : Fin 3) :
    cosuBaryonAction M a b c =
      M a 0 * M b 1 * M c 2 + M a 1 * M b 2 * M c 0 + M a 2 * M b 0 * M c 1 -
      M a 0 * M b 2 * M c 1 - M a 2 * M b 1 * M c 0 - M a 1 * M b 0 * M c 2 := by
  unfold cosuBaryonAction
  simp only [Fin.sum_univ_three, cosuLeviCivita3, Fin.val_zero, Fin.val_one, Fin.val_two]
  ring

/-- Headline Theorem 4: Exact `3`-quark Levi-Civita baryon determinant identity
    `(M ⊗ M ⊗ M) ε = det(M) ε`, exact `Δ(27)` color-singlet invariance of both the 3-quark
    baryon `ε_{abc}` and `q q̄` meson `δ_{ab}` across all `27` elements of `Δ(27)`, contrasted
    with explicit non-singlet color-charged Gauss failure under the shift generator `S`. -/
theorem thm_cosu_three_quark_baryon_and_meson_singlet_invariance :
    (∀ (M : Matrix (Fin 3) (Fin 3) ℂ) (a b c : Fin 3),
      cosuBaryonAction M a b c = M.det * cosuLeviCivita3 a b c) ∧
    (∀ (g : Fin 27) (a b c : Fin 3),
      cosuBaryonAction (d27MatC g) a b c = cosuLeviCivita3 a b c) ∧
    (∀ (g : Fin 27) (a b : Fin 3),
      cosuMesonAction (d27MatC g) a b = if a = b then 1 else 0) ∧
    (d27MatC d27GenS 0 0 = 0 ∧ d27MatC d27GenS 0 0 ≠ (1 : ℂ)) := by
  have hDetId : ∀ (M : Matrix (Fin 3) (Fin 3) ℂ) (a b c : Fin 3),
      cosuBaryonAction M a b c = M.det * cosuLeviCivita3 a b c := by
    intro M a b c
    have h0 : ∀ h, (⟨0, h⟩ : Fin 3) = 0 := fun _ => rfl
    have h1 : ∀ h, (⟨1, h⟩ : Fin 3) = 1 := fun _ => rfl
    have h2 : ∀ h, (⟨2, h⟩ : Fin 3) = 2 := fun _ => rfl
    rw [cosu_baryon_eval, Matrix.det_fin_three]
    fin_cases a <;> fin_cases b <;> fin_cases c <;>
      simp only [cosuLeviCivita3, h0, h1, h2] <;> ring
  refine ⟨hDetId, ?_, ?_, ?_⟩
  · intro g a b c
    rw [hDetId (d27MatC g) a b c, cosu_d27MatC_det g, one_mul]
  · intro g a b
    have hUnit := congrFun (congrFun (cosu_d27MatC_unit_right g) a) b
    rw [Matrix.mul_apply, Matrix.one_apply] at hUnit
    simpa [cosuMesonAction, Matrix.conjTranspose_apply] using hUnit
  · have hZero : d27MatC d27GenS 0 0 = 0 := by
      simp [d27MatC, d27GenS, d27B]
    exact ⟨hZero, by rw [hZero]; norm_num⟩

/-! ## Section 5: Exact Curved-Space Overlap Pauli-Villars UV Doubler Sign Cancellation -/

/-- Exact curved-space overlap Lichnerowicz derivative
    `K_lich(b, S²) = ∂/∂(S²) ln(2 m₀² (1 + b / r)) = -b / (2 (b² + S²) (√(b² + S²) + b))`. -/
noncomputable def cosuLichKernel (b s2 : ℝ) : ℝ :=
  -b / (2 * (b ^ 2 + s2) * (Real.sqrt (b ^ 2 + s2) + b))

/-- Exact UV-doubler-matched mirror Pauli-Villars kernel
    `K_mirror(b, S²) = K_lich(b, S²) - K_lich(|b|, S²)`. -/
noncomputable def cosuMirrorPVKernel (b s2 : ℝ) : ℝ :=
  cosuLichKernel b s2 - cosuLichKernel |b| s2

/-- Exact chordal overlap squared eigenvalue `Δ_ov(m₀, b, S²) = 2 m₀² (1 + b / √(b² + S²))`. -/
noncomputable def cosuChordEig (m0 b s2 : ℝ) : ℝ :=
  2 * m0 ^ 2 * (1 + b / Real.sqrt (b ^ 2 + s2))

/-- Covariant additive Pauli-Villars subtracted propagator `1 / λ - 1 / (λ + M²)`. -/
noncomputable def cosuAddPVProp (lam M2 : ℝ) : ℝ :=
  1 / lam - 1 / (lam + M2)

private theorem cosu_abs_lt_sqrt (b s2 : ℝ) (hs2 : 0 < s2) :
    |b| < Real.sqrt (b ^ 2 + s2) := by
  have hSqPos : 0 ≤ b ^ 2 + s2 := by positivity
  have hLt : |b| ^ 2 < b ^ 2 + s2 := by
    rw [sq_abs]
    linarith
  calc |b| = Real.sqrt (|b| ^ 2) := (Real.sqrt_sq (abs_nonneg b)).symm
    _ < Real.sqrt (b ^ 2 + s2) := Real.sqrt_lt_sqrt (sq_nonneg |b|) hLt

/-- Headline Theorem 5: Algebraic sign structure of the curved-space overlap Lichnerowicz kernel
    and Pauli-Villars subtraction kernels (diagnostic only, NOT a resolution of curved-space
    overlap induced gravity, which remains OPEN at `m₀ = 1.0`):
    1. `K_lich(b, S²) > 0` on the physical IR Weyl cone `b < 0` and `K_lich(b, S²) < 0` on the UV
       doubler region `b > 0` (proving the origin of the negative unsubtracted curved kernel
       `r = -0.4670`, `N_eff = -66.4`).
    2. Mirror Pauli-Villars subtraction `K_mirror(b, S²) = K_lich(b, S²) - K_lich(|b|, S²)`
       vanishes identically on `b ≥ 0` and equals `(-b) / (√(b² + S²) · S²) > 0` on `b < 0`
       (non-local, breaks reflection positivity, and still fails `11/12` at `m₀ = 1.0`).
    3. Additive Pauli-Villars subtraction `1 / λ - 1 / (λ + M²) = M² / (λ (λ + M²)) ∈ (0, 1 / λ)`
       is strictly increasing in `M² > 0` (when applied symmetrically to flat chordal propagators
       at `M_PV = 2 m₀ = 2.0 < √(16/3) = 2.3094`, it reverts to the flat chordal tadpole with
       sub-cutoff non-unitary bosonic ghosts rather than solving curved-space overlap gravity).
    4. Constant-mass doubler subtraction `1 / Δ_ov - 1 / (4 m₀²)` is strictly positive for `s2 > 0`. -/
theorem thm_cosu_pauli_villars_uv_doubler_sign_cancellation :
    (∀ b s2 : ℝ, 0 < s2 →
      (b < 0 → 0 < cosuLichKernel b s2) ∧
      (0 < b → cosuLichKernel b s2 < 0)) ∧
    (∀ b s2 : ℝ, 0 < s2 →
      (0 ≤ b → cosuMirrorPVKernel b s2 = 0) ∧
      (b < 0 → cosuMirrorPVKernel b s2 = (-b) / (Real.sqrt (b ^ 2 + s2) * s2) ∧
        0 < cosuMirrorPVKernel b s2)) ∧
    (∀ lam M2 : ℝ, 0 < lam → 0 < M2 →
      cosuAddPVProp lam M2 = M2 / (lam * (lam + M2)) ∧
      0 < cosuAddPVProp lam M2 ∧
      cosuAddPVProp lam M2 < 1 / lam) ∧
    (∀ lam M2a M2b : ℝ, 0 < lam → 0 < M2a → M2a < M2b →
      cosuAddPVProp lam M2a < cosuAddPVProp lam M2b) ∧
    (∀ m0 b s2 : ℝ, 0 < m0 → 0 < s2 →
      0 < cosuChordEig m0 b s2 ∧
      cosuChordEig m0 b s2 < 4 * m0 ^ 2 ∧
      0 < 1 / cosuChordEig m0 b s2 - 1 / (4 * m0 ^ 2)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro b s2 hs2
    have hAbsLt := cosu_abs_lt_sqrt b s2 hs2
    have hR2Pos : 0 < b ^ 2 + s2 := by positivity
    have hRPlusB : 0 < Real.sqrt (b ^ 2 + s2) + b := by
      have hNeg : -|b| ≤ b := neg_abs_le b
      linarith
    constructor
    · intro hbNeg
      unfold cosuLichKernel
      have hNumPos : 0 < -b := by linarith
      exact div_pos hNumPos (by positivity)
    · intro hbPos
      unfold cosuLichKernel
      have hDenPos : 0 < 2 * (b ^ 2 + s2) * (Real.sqrt (b ^ 2 + s2) + b) := by positivity
      exact div_neg_of_neg_of_pos (by linarith) hDenPos
  · intro b s2 hs2
    have hAbsLt := cosu_abs_lt_sqrt b s2 hs2
    have hR2Pos : 0 < b ^ 2 + s2 := by positivity
    have hRPos : 0 < Real.sqrt (b ^ 2 + s2) := Real.sqrt_pos.mpr hR2Pos
    constructor
    · intro hbNonneg
      unfold cosuMirrorPVKernel
      rw [abs_of_nonneg hbNonneg, sub_self]
    · intro hbNeg
      have hAbsEq : |b| = -b := abs_of_neg hbNeg
      have hUpos : 0 < -b := by linarith
      have hRSub : 0 < Real.sqrt (b ^ 2 + s2) + b := by linarith
      have hRAdd : 0 < Real.sqrt (b ^ 2 + s2) + (-b) := by linarith
      have hSqR : Real.sqrt (b ^ 2 + s2) ^ 2 = b ^ 2 + s2 := Real.sq_sqrt (le_of_lt hR2Pos)
      have hDiffSq : (Real.sqrt (b ^ 2 + s2) + b) * (Real.sqrt (b ^ 2 + s2) + (-b)) = s2 := by
        nlinarith [hSqR]
      have hEq : cosuMirrorPVKernel b s2 = (-b) / (Real.sqrt (b ^ 2 + s2) * s2) := by
        unfold cosuMirrorPVKernel cosuLichKernel
        rw [hAbsEq]
        set r := Real.sqrt (b ^ 2 + s2)
        have hNegB2 : (-b) ^ 2 = b ^ 2 := by ring
        rw [hNegB2, ← hSqR, Real.sqrt_sq (le_of_lt hRPos)]
        have hrNe : r ≠ 0 := ne_of_gt hRPos
        have hs2Ne : s2 ≠ 0 := ne_of_gt hs2
        have hSubNe : r + b ≠ 0 := ne_of_gt hRSub
        have hAddNe : r + -b ≠ 0 := ne_of_gt hRAdd
        calc -b / (2 * r ^ 2 * (r + b)) - -(-b) / (2 * r ^ 2 * (r + -b))
            = (-b * (2 * r)) / (2 * r ^ 2 * ((r + b) * (r + -b))) := by
              field_simp [hrNe, hSubNe, hAddNe]
              ring
          _ = (-b * (2 * r)) / (2 * r ^ 2 * s2) := by rw [hDiffSq]
          _ = -b / (r * s2) := by
              field_simp [hrNe, hs2Ne]
      refine ⟨hEq, ?_⟩
      rw [hEq]
      exact div_pos hUpos (mul_pos hRPos hs2)
  · intro lam M2 hLam hM2
    have hSumPos : 0 < lam + M2 := by linarith
    have hEq : cosuAddPVProp lam M2 = M2 / (lam * (lam + M2)) := by
      unfold cosuAddPVProp
      field_simp [ne_of_gt hLam, ne_of_gt hSumPos]
      ring
    refine ⟨hEq, ?_, ?_⟩
    · rw [hEq]; positivity
    · unfold cosuAddPVProp
      have hSubPos : 0 < 1 / (lam + M2) := by positivity
      linarith
  · intro lam M2a M2b hLam hM2a hLt
    unfold cosuAddPVProp
    have hPa : 0 < lam + M2a := by linarith
    have hPb : 0 < lam + M2b := by linarith
    have hInv : 1 / (lam + M2b) < 1 / (lam + M2a) := by
      rw [div_lt_div_iff₀ hPb hPa]
      linarith
    linarith
  · intro m0 b s2 hm0 hs2
    have hAbsLt := cosu_abs_lt_sqrt b s2 hs2
    have hR2Pos : 0 < b ^ 2 + s2 := by positivity
    have hRPos : 0 < Real.sqrt (b ^ 2 + s2) := Real.sqrt_pos.mpr hR2Pos
    have hNegLe : -|b| ≤ b := neg_abs_le b
    have hLeAbs : b ≤ |b| := le_abs_self b
    have hFracGt : -1 < b / Real.sqrt (b ^ 2 + s2) := by
      rw [lt_div_iff₀ hRPos]
      linarith
    have hFracLt : b / Real.sqrt (b ^ 2 + s2) < 1 := by
      rw [div_lt_iff₀ hRPos]
      linarith
    have hEigPos : 0 < cosuChordEig m0 b s2 := by
      unfold cosuChordEig
      have h1 : 0 < 1 + b / Real.sqrt (b ^ 2 + s2) := by linarith
      positivity
    have hEigLt : cosuChordEig m0 b s2 < 4 * m0 ^ 2 := by
      unfold cosuChordEig
      have h2 : 1 + b / Real.sqrt (b ^ 2 + s2) < 2 := by linarith
      have hM2 : 0 < 2 * m0 ^ 2 := by positivity
      nlinarith
    have hDiffPos : 0 < 1 / cosuChordEig m0 b s2 - 1 / (4 * m0 ^ 2) := by
      have h4m : 0 < 4 * m0 ^ 2 := by positivity
      have hInv : 1 / (4 * m0 ^ 2) < 1 / cosuChordEig m0 b s2 := by
        rw [div_lt_div_iff₀ h4m hEigPos]
        linarith
      linarith
    exact ⟨hEigPos, hEigLt, hDiffPos⟩

/-! ## Section 6: Curved-Overlap Pauli-Villars `N_eff` Positivity & Induced Planck-Ratio Criterion -/

/-- Sakharov induced Planck-to-mesh ratio `ℓ_P / a = 1 / (2 √((π / 3) N_eff I_b))`. -/
noncomputable def cosuInducedRatio (Neff Ib : ℝ) : ℝ :=
  1 / (2 * Real.sqrt ((Real.pi / 3) * Neff * Ib))

/-- Private helper bridging recycled `11/12` and `44/45` thresholds from
    `Vibe.WalkInducedGravityAndHorizonEntropy` and `Vibe.PlanckLengthMeshRatio`. -/
private theorem thm_cosu_curved_overlap_neff_positivity_and_planck_ratio_criterion :
    (∀ If Ib : ℝ, 0 < Ib →
      (0 < Vibe.WalkInducedGravityAndHorizonEntropy.wigSm3Neff (If / Ib) ↔ (11 / 12) * Ib < If) ∧
      (0 < Vibe.WalkInducedGravityAndHorizonEntropy.wigMinSmNeff (If / Ib) ↔ (44 / 45) * Ib < If)) ∧
    (∀ IfPV Ib : ℝ, 0 < Ib → IfPV ≤ (11 / 12) * Ib →
      Vibe.WalkInducedGravityAndHorizonEntropy.wigSm3Neff (IfPV / Ib) ≤ 0) ∧
    (∀ IfPV IbPV : ℝ, 0 < IbPV → (11 / 12) * IbPV < IfPV →
      0 < Vibe.WalkInducedGravityAndHorizonEntropy.wigSm3Neff (IfPV / IbPV) ∧
      0 < cosuInducedRatio
        (Vibe.WalkInducedGravityAndHorizonEntropy.wigSm3Neff (IfPV / IbPV)) IbPV) ∧
    (∀ N1 I1 N2 I2 : ℝ, 0 < N1 → 0 < I1 → 0 < N2 → 0 < I2 → N1 * I1 < N2 * I2 →
      cosuInducedRatio N2 I2 < cosuInducedRatio N1 I1) := by
  have hpi : (0 : ℝ) < Real.pi := Real.pi_pos
  have hSm3 : ∀ r : ℝ, 0 < Vibe.WalkInducedGravityAndHorizonEntropy.wigSm3Neff r ↔ 11 / 12 < r := by
    intro r
    unfold Vibe.WalkInducedGravityAndHorizonEntropy.wigSm3Neff
    exact ⟨by intro h; linarith, by intro h; linarith⟩
  have hMinSm : ∀ r : ℝ, 0 < Vibe.WalkInducedGravityAndHorizonEntropy.wigMinSmNeff r ↔ 44 / 45 < r := by
    intro r
    unfold Vibe.WalkInducedGravityAndHorizonEntropy.wigMinSmNeff
    exact ⟨by intro h; linarith, by intro h; linarith⟩
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro If Ib hIb
    constructor
    · rw [hSm3 (If / Ib), lt_div_iff₀ hIb]
    · rw [hMinSm (If / Ib), lt_div_iff₀ hIb]
  · intro IfPV Ib hIb hLe
    have hNot : ¬ (0 < Vibe.WalkInducedGravityAndHorizonEntropy.wigSm3Neff (IfPV / Ib)) := by
      rw [hSm3 (IfPV / Ib), lt_div_iff₀ hIb]
      linarith
    exact le_of_not_gt hNot
  · intro IfPV IbPV hIb hGt
    have hNeffPos : 0 < Vibe.WalkInducedGravityAndHorizonEntropy.wigSm3Neff (IfPV / IbPV) := by
      rw [hSm3 (IfPV / IbPV), lt_div_iff₀ hIb]
      exact hGt
    refine ⟨hNeffPos, ?_⟩
    unfold cosuInducedRatio
    have hArgPos :
        0 < (Real.pi / 3) * Vibe.WalkInducedGravityAndHorizonEntropy.wigSm3Neff (IfPV / IbPV) * IbPV := by
      positivity
    have hSqPos :
        0 < Real.sqrt ((Real.pi / 3) *
          Vibe.WalkInducedGravityAndHorizonEntropy.wigSm3Neff (IfPV / IbPV) * IbPV) :=
      Real.sqrt_pos.mpr hArgPos
    positivity
  · intro N1 I1 N2 I2 hN1 hI1 hN2 hI2 hProdLt
    unfold cosuInducedRatio
    have hA1 : 0 < (Real.pi / 3) * N1 * I1 := by positivity
    have hA2 : 0 < (Real.pi / 3) * N2 * I2 := by positivity
    have hArgLt : (Real.pi / 3) * N1 * I1 < (Real.pi / 3) * N2 * I2 := by
      have hPi3 : 0 < Real.pi / 3 := by positivity
      calc (Real.pi / 3) * N1 * I1 = (Real.pi / 3) * (N1 * I1) := by ring
        _ < (Real.pi / 3) * (N2 * I2) := mul_lt_mul_of_pos_left hProdLt hPi3
        _ = (Real.pi / 3) * N2 * I2 := by ring
    have hSq1 : 0 < Real.sqrt ((Real.pi / 3) * N1 * I1) := Real.sqrt_pos.mpr hA1
    have hSq2 : 0 < Real.sqrt ((Real.pi / 3) * N2 * I2) := Real.sqrt_pos.mpr hA2
    have hSqLt : Real.sqrt ((Real.pi / 3) * N1 * I1) < Real.sqrt ((Real.pi / 3) * N2 * I2) :=
      Real.sqrt_lt_sqrt (le_of_lt hA1) hArgLt
    rw [div_lt_div_iff₀ (by positivity) (by positivity)]
    linarith

end CurvedOverlapAndSU3UnifiedQCA
end Vibe

end
