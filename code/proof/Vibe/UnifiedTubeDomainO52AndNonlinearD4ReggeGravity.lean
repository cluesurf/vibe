module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Arcosh
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Gaussian.GaussianIntegral
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Block
public import Mathlib.Data.Matrix.Mul
public import Mathlib.GroupTheory.Perm.Basic
public import Mathlib.GroupTheory.Perm.Sign
public import Mathlib.LinearAlgebra.Matrix.Block
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Data.Fintype.Perm
import Mathlib.Data.Fintype.Pi
import Mathlib.Data.Fintype.Prod
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import Mathlib.Topology.Order.IntermediateValue

/-!
# Unified Forward Tube `T_+`, `O(5, 2; ℤ)` / `II_{10, 2}` Parent, and Nonlinear 3+1D `D₄` Regge Gravity Bridges

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) the compact-stabilizer Forward Tube `T_+ = ℝ^{3, 1} + i V_+` inside `O(4, 2; ℤ)` on
`L_{4, 2} = D_{3, 1} ⊕ U` (exact `P_*^⊥ ∩ L_{4, 2} = D₄`, exact `|Stab(P_*)| = 3,072` and
`|Stab_{SO⁺}(P_*)| = 768` bijections, Borel/Cayley tube identities, and basis conjugations), with
the 7D `O(5, 2; ℤ)` parent `L_{5, 2} = D₄ ⊕ U ⊕ ⟨-2⟩` (`L_{5, 1} ⊕ ℤ e_s`, `L_{4, 2} ⊕ ℤ v_+`,
exact `D₃ ⊕ U`, `SO(1, 1; ℂ)` Wick continuation, signatures `(5, 2)` / `(10, 2)`, and `II_{10, 2}`),
(2) `D₄` 16-cell vs `ℤ⁴` Kuhn 4-simplex quality (`2×` fatness, `√2 < 2` aspect, canonical
`v₀`-anchored Gram condition numbers `κ(G_{D4, v₀}) < 14 < 29 < κ(G_{Kuhn, v₀})`), conditional
`HasDerivAt` Regge/Schläfli variation reduction, and 4D GHP DeWitt/EH kinetic signs (`-3 / 2`),
(3) abstract diagonal-pencil positivity for Hamber-Williams hinge curvature-squared
(`4 ∑_t (A_t ε_t)² / V_t`), 1D Fresnel convergence (`π / a`), and 4D Litim-cutoff FRG fixed points,
DEP `(34, 24, 12)` no-go, and tree-level IR-matched UV cutoff `g(0.231 M_{Pl,red}) ∈ (21/10⁴, 22/10⁴)`.

Does not prove: (a) ghost-freeness of Hamber-Williams hinge curvature-squared `∑_t (A_t ε_t)² / V_t`
(in 4D it approximates Riemann-squared `∫ √g R_{μνρσ}²`, carrying a nonzero Weyl-squared `C²`
projection and perturbative Stelle 1977 spin-2 ghost tension, unlike pure scalar `∫ √g R²`);
(b) the geometric 4-simplex dihedral-angle Schläfli identity `∑_{t ⊂ σ} A_t dθ_{t,σ} = 0`
(Theorem 2 Part 2 proves the conditional `HasDerivAt` reduction assuming `∑_t A_t ε'_t = 0`),
definiteness of the 31-mode `D₄` Hessians `H_E` and `H_{HW}` (Theorem 3 Part 1 proves the abstract
simultaneously diagonalized threshold), FRG stability-matrix critical exponents, IR→UV RK4 flows,
or `62,208`-simplex numerical Regge convergence (verified in the companion TS laboratory);
(c) non-perturbative `a → 0` continuum 3+1D quantum gravity path-integral or infinite-dimensional
Fresnel measure existence, or dynamical `(3, 1)` slicing inside `L_{5, 2} ⊂ II_{10, 2}` without
auxiliary-time constraints.

Headline theorems:
1. `Vibe.UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.thm_utdr_forward_tube_d4_compact_stabilizer_and_o52_simultaneous_parent`
2. `Vibe.UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.thm_utdr_d4_16cell_simplex_quality_ratio_and_4d_schlafli_regge_identities`
3. `Vibe.UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.thm_utdr_hinge_r2_stabilization_fresnel_and_4d_frg_weak_uv_cutoff`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace UnifiedTubeDomainO52AndNonlinearD4ReggeGravity

open scoped BigOperators Matrix ComplexConjugate
open Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding (gramV6 coxeter33343Gen)

/-! ## Section 0: Shared Matrix Determinant and Reflection Algebra Helpers -/

private theorem det_one_add_mul_comm {n m : ℕ} {R : Type*} [CommRing R]
    (A : Matrix (Fin n) (Fin m) R) (B : Matrix (Fin m) (Fin n) R) :
    (1 + A * B).det = (1 + B * A).det := by
  let M₁ : Matrix (Fin n ⊕ Fin m) (Fin n ⊕ Fin m) R := Matrix.fromBlocks 1 A (-B) 1
  let M₂ : Matrix (Fin n ⊕ Fin m) (Fin n ⊕ Fin m) R := Matrix.fromBlocks 1 (-A) 0 1
  have h12 : M₁ * M₂ = Matrix.fromBlocks 1 0 (-B) (1 + B * A) := by
    change Matrix.fromBlocks 1 A (-B) 1 * Matrix.fromBlocks 1 (-A) 0 1 = _
    rw [Matrix.fromBlocks_multiply]
    congr 1 <;> simp [add_comm]
  have h21 : M₂ * M₁ = Matrix.fromBlocks (1 + A * B) 0 (-B) 1 := by
    change Matrix.fromBlocks 1 (-A) 0 1 * Matrix.fromBlocks 1 A (-B) 1 = _
    rw [Matrix.fromBlocks_multiply]
    congr 1 <;> simp
  have hdet12 : (M₁ * M₂).det = (1 + B * A).det := by
    rw [h12, Matrix.det_fromBlocks_zero₁₂, Matrix.det_one, one_mul]
  have hdet21 : (M₂ * M₁).det = (1 + A * B).det := by
    rw [h21, Matrix.det_fromBlocks_zero₁₂, Matrix.det_one, mul_one]
  calc
    (1 + A * B).det = (M₂ * M₁).det := hdet21.symm
    _ = M₂.det * M₁.det := Matrix.det_mul M₂ M₁
    _ = M₁.det * M₂.det := mul_comm _ _
    _ = (M₁ * M₂).det := (Matrix.det_mul M₁ M₂).symm
    _ = (1 + B * A).det := hdet12

private theorem det_one_sub_vecMulVec {n : ℕ} {R : Type*} [CommRing R]
    (u v : Fin n → R) :
    (1 - Matrix.vecMulVec u v).det = 1 - u ⬝ᵥ v := by
  let A : Matrix (Fin n) (Fin 1) R := Matrix.of fun i _ => -u i
  let B : Matrix (Fin 1) (Fin n) R := Matrix.of fun _ j => v j
  have hAB : 1 + A * B = 1 - Matrix.vecMulVec u v := by
    ext i j
    simp [A, B, Matrix.mul_apply, Matrix.vecMulVec_apply, sub_eq_add_neg]
  have hBA : 1 + B * A = Matrix.of (fun (_ _ : Fin 1) => 1 - u ⬝ᵥ v) := by
    ext i j
    fin_cases i; fin_cases j
    simp [A, B, Matrix.mul_apply, dotProduct, sub_eq_add_neg, mul_comm, Finset.sum_neg_distrib]
  rw [← hAB, det_one_add_mul_comm A B, hBA, Matrix.det_fin_one]
  rfl

/-! ## Section 1: Forward Tube `T_+`, `D₄` Compact Stabilizer, and `O(5, 2; ℤ)` / `II_{10, 2}` Parent -/

/-- Exact `6 × 6` ambient Gram matrix `G_{4, 2} = diag(-1, 1, 1, 1) ⊕ U` of signature `(4, 2)`. -/
def gram42 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![-1, 0, 0, 0, 0, 0;
      0, 1, 0, 0, 0, 0;
      0, 0, 1, 0, 0, 0;
      0, 0, 0, 1, 0, 0;
      0, 0, 0, 0, 0, 1;
      0, 0, 0, 0, 1, 0]

/-- Exact `6 × 6` lattice basis columns of `L_{4, 2} = D_{3, 1} ⊕ U` inside `ℤ⁶`. -/
def latticeBasis42 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![ 1,  0,  0, 0, 0, 0;
     -1,  1,  0, 0, 0, 0;
      0, -1,  1, 1, 0, 0;
      0,  0, -1, 1, 0, 0;
      0,  0,  0, 0, 1, 0;
      0,  0,  0, 0, 0, 1]

/-- Basis Gram matrix `G_{L_{4, 2}} = B_{4, 2}ᵀ G_{4, 2} B_{4, 2}` (`det = +4`). -/
def gramL42 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![ 0, -1,  0,  0, 0, 0;
     -1,  2, -1, -1, 0, 0;
      0, -1,  2,  0, 0, 0;
      0, -1,  0,  2, 0, 0;
      0,  0,  0,  0, 0, 1;
      0,  0,  0,  0, 1, 0]

/-- Membership predicate for `L_{4, 2} = D_{3, 1} ⊕ U` inside `ℤ⁶`: `x₀ + x₁ + x₂ + x₃` is even. -/
def isInL42 (v : Fin 6 → ℤ) : Prop :=
  Even (v 0 + v 1 + v 2 + v 3)

/-- First generator `p₁ = (2, 0, 0, 0, 1, 1) ∈ L_{4, 2}` of the negative 2-plane `P_*` (`Q = -2`). -/
def pStar1 : Fin 6 → ℤ :=
  ![2, 0, 0, 0, 1, 1]

/-- Second generator `p₂ = (0, 0, 0, 0, 1, -1) ∈ L_{4, 2}` of the negative 2-plane `P_*` (`Q = -2`). -/
def pStar2 : Fin 6 → ℤ :=
  ![0, 0, 0, 0, 1, -1]

/-- Exact `6 × 4` basis matrix `M_{D4}` of `P_*^⊥ ∩ L_{4, 2}` inside `ℤ⁶`. -/
def basisD4In42 : Matrix (Fin 6) (Fin 4) ℤ :=
  !![ 0,  0, -1,  1;
      1,  0,  0,  0;
     -1,  1,  0,  0;
      0, -1,  1,  1;
      0,  0, -1,  1;
      0,  0, -1,  1]

/-- Canonical `4 × 4` Cartan Gram matrix of the 24-cell lattice `D₄` (`det = +4`). -/
def gramD4 : Matrix (Fin 4) (Fin 4) ℤ :=
  !![ 2, -1,  0,  0;
     -1,  2, -1, -1;
      0, -1,  2,  0;
      0, -1,  0,  2]

/-- Four mutually orthogonal unit vectors `e₁, e₂, e₃, e₄` (`Q = +1`) spanning `P_*^⊥ ⊗ ℝ`. -/
def orthoUnit42 (k : Fin 4) : Fin 6 → ℤ :=
  match k with
  | ⟨0, _⟩ => ![0, 1, 0, 0, 0, 0]
  | ⟨1, _⟩ => ![0, 0, 1, 0, 0, 0]
  | ⟨2, _⟩ => ![0, 0, 0, 1, 0, 0]
  | ⟨3, _⟩ => ![1, 0, 0, 0, 1, 1]

/-- Lie algebra dimension `dim 𝔰𝔬(n) = n (n - 1) / 2`. -/
def dimSO (n : ℕ) : ℕ :=
  n * (n - 1) / 2

/-- Doubled positive-definite Euclidean majorant `2 H_*` associated with `P_* ⊕ P_*^⊥`. -/
def twoHStar42 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![ 6, 0, 0, 0, -4, -4;
      0, 2, 0, 0,  0,  0;
      0, 0, 2, 0,  0,  0;
      0, 0, 0, 2,  0,  0;
     -4, 0, 0, 0,  4,  2;
     -4, 0, 0, 0,  2,  4]

/-- Predicate that a `6 × 6` integer matrix preserves the negative 2-plane `P_*` (over `ℚ`,
    equivalently `2 g(p_a) ∈ ℤ p₁ + ℤ p₂` with integer action on `q_± = (p₁ ± p₂) / 2`). -/
def preservesPStarPlane (g : Matrix (Fin 6) (Fin 6) ℤ) : Prop :=
  (∃ a b : ℚ, (g.map (Int.cast : ℤ → ℚ)) *ᵥ (fun i => (pStar1 i : ℚ)) =
      a • (fun i => (pStar1 i : ℚ)) + b • (fun i => (pStar2 i : ℚ))) ∧
  (∃ c d : ℚ, (g.map (Int.cast : ℤ → ℚ)) *ᵥ (fun i => (pStar2 i : ℚ)) =
      c • (fun i => (pStar1 i : ℚ)) + d • (fun i => (pStar2 i : ℚ)))

/-- Stabilizer subtype `Stab_{O(L_{4, 2})}(P_*)` inside `O(4, 2; ℤ)`.
    Every basis-coordinate `O(L_{4, 2})`-stabilizer of `P_*` maps `q_+ = (p₁ + p₂) / 2` into
    `{±q_+, ±q_-} ⊂ ℤ⁶` and fixes `L_{4, 2}`, hence preserves `ℤ⁶ = L_{4, 2} + ℤ q_+` and coincides
    bijectively with `StabPStar42` via `latticeBasis42` conjugation (proved below). -/
def StabPStar42 : Type :=
  { g : Matrix (Fin 6) (Fin 6) ℤ //
    gᵀ * gram42 * g = gram42 ∧ (∀ v, isInL42 v → isInL42 (g *ᵥ v)) ∧ preservesPStarPlane g }

/-- `6 × 2` basis matrix `[p₁ | p₂]` for the negative-definite 2-plane `P_*`. -/
def pStarBasisMat : Matrix (Fin 6) (Fin 2) ℤ :=
  Matrix.of fun i j => if j = 0 then pStar1 i else pStar2 i

/-- Basis-coordinate representatives of `p₁` and `p₂` inside `L_{4, 2}`
    (`latticeBasis42 *ᵥ pStar1InL42Basis = pStar1`, `latticeBasis42 *ᵥ pStar2InL42Basis = pStar2`). -/
def pStar1InL42Basis : Fin 6 → ℤ := ![2, 2, 1, 1, 1, 1]
def pStar2InL42Basis : Fin 6 → ℤ := ![0, 0, 0, 0, 1, -1]

/-- Predicate that a `6 × 6` `L_{4, 2}` basis-coordinate matrix preserves `P_*` over `ℚ`. -/
def preservesPStarPlaneBasis (B : Matrix (Fin 6) (Fin 6) ℤ) : Prop :=
  (∃ a b : ℚ, (B.map (Int.cast : ℤ → ℚ)) *ᵥ (fun i => (pStar1InL42Basis i : ℚ)) =
      a • (fun i => (pStar1InL42Basis i : ℚ)) + b • (fun i => (pStar2InL42Basis i : ℚ))) ∧
  (∃ c d : ℚ, (B.map (Int.cast : ℤ → ℚ)) *ᵥ (fun i => (pStar2InL42Basis i : ℚ)) =
      c • (fun i => (pStar1InL42Basis i : ℚ)) + d • (fun i => (pStar2InL42Basis i : ℚ)))

/-- Exact `2 × 2` induced action matrix of `s ∈ StabPStar42` on the `P_*` basis `(p₁, p₂)`,
    extracted via the orthogonal `-2 I₂` Gram pairing. -/
def inducedPStarOfStab (s : StabPStar42) : Matrix (Fin 2) (Fin 2) ℤ :=
  Matrix.of fun a b =>
    -((if a = 0 then pStar1 else pStar2) ⬝ᵥ
      (gram42 *ᵥ (s.1 *ᵥ (if b = 0 then pStar1 else pStar2)))) / 2

/-- Proper `SO⁺(L_{4, 2})` stabilizer subgroup of `P_*`: determinant `+1` AND orientation-preserving
    on the negative-definite 2-plane `P_*` (`det|_{P_*} = +1`). -/
def StabPStar42SOPlus : Type :=
  { s : StabPStar42 // s.1.det = 1 ∧ (inducedPStarOfStab s).det = 1 }

/-- Hyperoctahedral signed-permutation group `W(B_n) = S_n ⋉ (ℤ/2ℤ)^n`. -/
abbrev SignedPerm (n : ℕ) : Type :=
  Equiv.Perm (Fin n) × (Fin n → Bool)

/-- Sign integer `+1` or `-1` associated with a boolean flip. -/
def boolSign (b : Bool) : ℤ :=
  if b then -1 else 1

/-- Determinant of a signed permutation `h = (σ, s) ∈ W(B_n)`. -/
def signedPermDet {n : ℕ} (h : SignedPerm n) : ℤ :=
  (Equiv.Perm.sign h.1 : ℤ) * ∏ i : Fin n, boolSign (h.2 i)

/-- Standard `n × n` integer signed-permutation matrix (`det = signedPermDet g`). -/
def signedPermMat {n : ℕ} (g : SignedPerm n) : Matrix (Fin n) (Fin n) ℤ :=
  Matrix.of fun i j => if g.1 j = i then boolSign (g.2 j) else 0

/-- Induced `2 × 2` signed-permutation matrix of `h ∈ W(B₂)` on `(p₁, p₂)`. -/
def inducedPStarMat (h : SignedPerm 2) : Matrix (Fin 2) (Fin 2) ℤ :=
  signedPermMat h

/-- Proper orientation-preserving subgroup `SO(B_n) = {h ∈ W(B_n) | det h = +1}`. -/
abbrev ProperSignedPerm (n : ℕ) : Type :=
  { h : SignedPerm n // signedPermDet h = 1 }

/-- Half-sum vectors `q_+ = (p₁ + p₂)/2 = (1, 0, 0, 0, 1, 0)` and `q_- = (p₁ - p₂)/2 = (1, 0, 0, 0, 0, 1)`. -/
def qPlus42 : Fin 6 → ℤ := ![1, 0, 0, 0, 1, 0]
def qMinus42 : Fin 6 → ℤ := ![1, 0, 0, 0, 0, 1]

/-- Unimodular `6 × 6` integer basis matrix `[q_+, q_-, e₁, e₂, e₃, e₄]` of `ℤ⁶` (`det = -1`). -/
def qBasis42 : Matrix (Fin 6) (Fin 6) ℤ :=
  Matrix.of fun i j =>
    match j with
    | ⟨0, _⟩ => qPlus42 i
    | ⟨1, _⟩ => qMinus42 i
    | ⟨2, _⟩ => orthoUnit42 0 i
    | ⟨3, _⟩ => orthoUnit42 1 i
    | ⟨4, _⟩ => orthoUnit42 2 i
    | ⟨5, _⟩ => orthoUnit42 3 i

/-- Explicit integer inverse of `qBasis42`. -/
def qBasis42Inv : Matrix (Fin 6) (Fin 6) ℤ :=
  !![ 1, 0, 0, 0,  0, -1;
      1, 0, 0, 0, -1,  0;
      0, 1, 0, 0,  0,  0;
      0, 0, 1, 0,  0,  0;
      0, 0, 0, 1,  0,  0;
     -1, 0, 0, 0,  1,  1]

/-- Action of `h ∈ W(B₂)` on `p₁, p₂`, returning the integer image of `q_+ = (p₁ + p₂)/2`. -/
def actWB2OnQPlus (h : SignedPerm 2) : Fin 6 → ℤ :=
  let s0 := boolSign (h.2 0)
  let s1 := boolSign (h.2 1)
  if h.1 0 = 0 then
    fun i => ((s0 * pStar1 i + s1 * pStar2 i) / 2)
  else
    fun i => ((s0 * pStar2 i + s1 * pStar1 i) / 2)

/-- Action of `h ∈ W(B₂)` on `p₁, p₂`, returning the integer image of `q_- = (p₁ - p₂)/2`. -/
def actWB2OnQMinus (h : SignedPerm 2) : Fin 6 → ℤ :=
  let s0 := boolSign (h.2 0)
  let s1 := boolSign (h.2 1)
  if h.1 0 = 0 then
    fun i => ((s0 * pStar1 i - s1 * pStar2 i) / 2)
  else
    fun i => ((s0 * pStar2 i - s1 * pStar1 i) / 2)

/-- Induced `2 × 2` integer matrix of `h ∈ W(B₂)` on the `(q_+, q_-)` basis (`det = signedPermDet h`). -/
def qActionMat (h : SignedPerm 2) : Matrix (Fin 2) (Fin 2) ℤ :=
  !![actWB2OnQPlus h 4, actWB2OnQMinus h 4;
     actWB2OnQPlus h 5, actWB2OnQMinus h 5]

/-- Action of `g ∈ W(B₄)` on the orthogonal unit basis vector `orthoUnit42 k`. -/
def actWB4OnUnit (g : SignedPerm 4) (k : Fin 4) : Fin 6 → ℤ :=
  fun i => boolSign (g.2 k) * orthoUnit42 (g.1 k) i

/-- Constructive `6 × 6` integer matrix representation of `(h, g) ∈ W(B₂) × W(B₄)` on `L_{4, 2}`:
    `v ↦ (x₀ - w) h(q_+) + (x₀ - u) h(q_-) + x₁ g(e₁) + x₂ g(e₂) + x₃ g(e₃) + (-x₀ + u + w) g(e₄)`. -/
def stabMatrixOfWB2WB4 (hg : SignedPerm 2 × SignedPerm 4) : Matrix (Fin 6) (Fin 6) ℤ :=
  let h := hg.1
  let g := hg.2
  let qp := actWB2OnQPlus h
  let qm := actWB2OnQMinus h
  let u0 := actWB4OnUnit g 0
  let u1 := actWB4OnUnit g 1
  let u2 := actWB4OnUnit g 2
  let u3 := actWB4OnUnit g 3
  Matrix.of fun i j =>
    match j with
    | ⟨0, _⟩ => qp i + qm i - u3 i
    | ⟨1, _⟩ => u0 i
    | ⟨2, _⟩ => u1 i
    | ⟨3, _⟩ => u2 i
    | ⟨4, _⟩ => -qm i + u3 i
    | ⟨5, _⟩ => -qp i + u3 i

/-- Exact `4`-vector Minkowski inner product over `ℝ`. -/
def eta4R (a b : Fin 4 → ℝ) : ℝ :=
  -a 0 * b 0 + a 1 * b 1 + a 2 * b 2 + a 3 * b 3

/-- Exact `4`-vector Minkowski inner product over `ℂ` (bilinear, no conjugation). -/
def eta4C (a b : Fin 4 → ℂ) : ℂ :=
  -a 0 * b 0 + a 1 * b 1 + a 2 * b 2 + a 3 * b 3

/-- Exact `6`-vector bilinear pairing for `G_{4, 2}` over `ℂ`. -/
def gram42C (a b : Fin 6 → ℂ) : ℂ :=
  -a 0 * b 0 + a 1 * b 1 + a 2 * b 2 + a 3 * b 3 + a 4 * b 5 + a 5 * b 4

/-- Forward lightcone tube domain `T_+ = ℝ^{3, 1} + i V_+ ⊂ ℂ⁴`. -/
def inForwardTube (z : Fin 4 → ℂ) : Prop :=
  0 < (z 0).im ∧ eta4R (fun μ => (z μ).im) (fun μ => (z μ).im) < 0

/-- Borel / Cayley null embedding `Z(z) = (z₀, z₁, z₂, z₃, -(1/2) η(z, z), 1) ∈ ℂ⁶`. -/
def borelZ (z : Fin 4 → ℂ) : Fin 6 → ℂ :=
  ![z 0, z 1, z 2, z 3, -(1 / 2 : ℂ) * eta4C z z, 1]

/-- Canonical 24-cell point `z_* = (1 + i, 0, 0, 0) ∈ T_+`. -/
def zStarPoint : Fin 4 → ℂ :=
  ![1 + Complex.I, 0, 0, 0]

/-- Eichler-Siegel horospherical translation `T_v` in ambient `ℤ⁶` for `v = ∑ c_j b_j ∈ D_{3, 1}`. -/
def d31VecOfCoords (c : Fin 4 → ℤ) : Fin 4 → ℤ :=
  ![c 0, -c 0 + c 1, -c 1 + c 2 + c 3, -c 2 + c 3]

/-- Half-norm `(1/2) η(v, v)` for `v = d31VecOfCoords c ∈ D_{3, 1}`. -/
def d31HalfNorm (c : Fin 4 → ℤ) : ℤ :=
  -c 0 * c 1 + c 1 ^ 2 - c 1 * c 2 - c 1 * c 3 + c 2 ^ 2 + c 3 ^ 2

/-- Ambient `6 × 6` integer matrix of `T_v` for `v = d31VecOfCoords c ∈ D_{3, 1}`. -/
def eichlerSiegelTv42Ambient (c : Fin 4 → ℤ) : Matrix (Fin 6) (Fin 6) ℤ :=
  let v := d31VecOfCoords c
  let h := d31HalfNorm c
  !![  1,    0,    0,    0, 0, v 0;
       0,    1,    0,    0, 0, v 1;
       0,    0,    1,    0, 0, v 2;
       0,    0,    0,    1, 0, v 3;
     v 0, -v 1, -v 2, -v 3, 1, -h;
       0,    0,    0,    0, 0, 1]

/-- `L_{4, 2}` basis matrix of `T_v` for any `c : Fin 4 → ℤ` (exact polynomial in `c`). -/
def eichlerSiegelTv42Basis (c : Fin 4 → ℤ) : Matrix (Fin 6) (Fin 6) ℤ :=
  let h := d31HalfNorm c
  let p0 := -c 1
  let p1 := -c 0 + 2 * c 1 - c 2 - c 3
  let p2 := -c 1 + 2 * c 2
  let p3 := -c 1 + 2 * c 3
  !![ 1,  0,  0,  0, 0, c 0;
      0,  1,  0,  0, 0, c 1;
      0,  0,  1,  0, 0, c 2;
      0,  0,  0,  1, 0, c 3;
     -p0, -p1, -p2, -p3, 1, -h;
      0,  0,  0,  0, 0, 1]

/-- Proper conformal inversion `J_+ = diag(-1, 1, 1, 1) ⊕ [[0, 1], [1, 0]]` in ambient `ℤ⁶`. -/
def properInversionJPlus42 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![-1, 0, 0, 0, 0, 0;
      0, 1, 0, 0, 0, 0;
      0, 0, 1, 0, 0, 0;
      0, 0, 0, 1, 0, 0;
      0, 0, 0, 0, 0, 1;
      0, 0, 0, 0, 1, 0]

/-- Proper conformal inversion `J_+` in `L_{4, 2}` basis coordinates. -/
def properInversionJPlus42Basis : Matrix (Fin 6) (Fin 6) ℤ :=
  !![-1, 0, 0, 0, 0, 0;
     -2, 1, 0, 0, 0, 0;
     -1, 0, 1, 0, 0, 0;
     -1, 0, 0, 1, 0, 0;
      0, 0, 0, 0, 0, 1;
      0, 0, 0, 0, 1, 0]

/-- Improper conformal inversion `J` swapping `u ↔ w` in `L_{4, 2}` basis coordinates. -/
def conformalInversionJ42Basis : Matrix (Fin 6) (Fin 6) ℤ :=
  !![1, 0, 0, 0, 0, 0;
     0, 1, 0, 0, 0, 0;
     0, 0, 1, 0, 0, 0;
     0, 0, 0, 1, 0, 0;
     0, 0, 0, 0, 0, 1;
     0, 0, 0, 0, 1, 0]

/-- Holomorphic action of `J_+` on `z ∈ T_+`: `z ↦ (2 / η(z, z)) (z₀, -z₁, -z₂, -z₃)`. -/
def jPlusTubeAction (z : Fin 4 → ℂ) : Fin 4 → ℂ :=
  let s : ℂ := 2 / eta4C z z
  ![s * z 0, -s * z 1, -s * z 2, -s * z 3]

/-- Integer Lorentz boost `Λ_{xy}` (`γ = 3`) in `L_{4, 2}` basis coordinates. -/
def boostXY42Basis : Matrix (Fin 6) (Fin 6) ℤ :=
  !![1, 0, 2, 2, 0, 0;
     1, 1, 3, 3, 0, 0;
     1, 0, 3, 2, 0, 0;
     1, 0, 2, 3, 0, 0;
     0, 0, 0, 0, 1, 0;
     0, 0, 0, 0, 0, 1]

/-- Integer Lorentz boost `Λ_{111}` (`γ = 7`) in `L_{4, 2}` basis coordinates. -/
def boost11142Basis : Matrix (Fin 6) (Fin 6) ℤ :=
  !![3, 0, 0,  8, 0, 0;
     4, 1, 0, 12, 0, 0;
     2, 0, 1,  6, 0, 0;
     4, 0, 0, 11, 0, 0;
     0, 0, 0,  0, 1, 0;
     0, 0, 0,  0, 0, 1]

/-- Pure-integer `φ⁴` hyperbolic scaling element `H_v = T_v K_{-v}` for `v = (0, 1, 1, 0)`
    (`c = (0, 1, 1, 1)`) in `L_{4, 2}` basis coordinates. -/
def hyperbolicHv42Basis : Matrix (Fin 6) (Fin 6) ℤ :=
  let tv := eichlerSiegelTv42Basis ![0, 1, 1, 1]
  let tneg := eichlerSiegelTv42Basis ![0, -1, -1, -1]
  tv * (conformalInversionJ42Basis * tneg * conformalInversionJ42Basis)

/-- Ambient `7 × 7` Gram matrix of `L_{5, 2} = D₄ ⊕ U ⊕ ⟨-2⟩` inside `ℤ⁷`. -/
def gram52Ambient : Matrix (Fin 7) (Fin 7) ℤ :=
  !![1, 0, 0, 0, 0, 0,  0;
     0, 1, 0, 0, 0, 0,  0;
     0, 0, 1, 0, 0, 0,  0;
     0, 0, 0, 1, 0, 0,  0;
     0, 0, 0, 0, 0, 1,  0;
     0, 0, 0, 0, 1, 0,  0;
     0, 0, 0, 0, 0, 0, -2]

/-- Exact `7 × 7` lattice basis columns of `L_{5, 2} = D₄ ⊕ U ⊕ ⟨-2⟩` inside `ℤ⁷`. -/
def latticeBasis52 : Matrix (Fin 7) (Fin 7) ℤ :=
  !![ 1,  0,  0, 0, 0, 0, 0;
     -1,  1,  0, 0, 0, 0, 0;
      0, -1,  1, 1, 0, 0, 0;
      0,  0, -1, 1, 0, 0, 0;
      0,  0,  0, 0, 1, 0, 0;
      0,  0,  0, 0, 0, 1, 0;
      0,  0,  0, 0, 0, 0, 1]

/-- Even integer Gram matrix `G_{5, 2} = B_{5, 2}ᵀ G_{5, 2, amb} B_{5, 2}` (`det = +8`, sig `(5, 2)`). -/
def gramL52 : Matrix (Fin 7) (Fin 7) ℤ :=
  !![ 2, -1,  0,  0, 0, 0,  0;
     -1,  2, -1, -1, 0, 0,  0;
      0, -1,  2,  0, 0, 0,  0;
      0, -1,  0,  2, 0, 0,  0;
      0,  0,  0,  0, 0, 1,  0;
      0,  0,  0,  0, 1, 0,  0;
      0,  0,  0,  0, 0, 0, -2]

/-- Normal vector `e_s = (0, 0, 0, 0, 0, 0, 1)` (`Q = -2`) splitting `L_{5, 2} = L_{5, 1} ⊕ ℤ e_s`. -/
def vecES52Basis : Fin 7 → ℤ :=
  ![0, 0, 0, 0, 0, 0, 1]

/-- Exact `7 × 6` embedding of `{3, 3, 3, 4, 3}` simple roots `L_{5, 1} = e_s^⊥` in `L_{5, 2}` basis. -/
def embed51In52Basis : Matrix (Fin 7) (Fin 6) ℤ :=
  !![0, 0,  1, -2, 2, -1;
     1, 0,  1, -2, 2, -2;
     0, 1,  0, -1, 1, -1;
     0, 0,  1, -1, 1, -2;
     0, 0, -1,  1, 0,  0;
     0, 0,  0, -1, 2, -2;
     0, 0,  0,  0, 0,  0]

/-- Direct-sum unimodular change-of-basis matrix `P_{51} = [embed51In52Basis | e_s]` (`det = -1`). -/
def directSum51Mat : Matrix (Fin 7) (Fin 7) ℤ :=
  Matrix.of fun i j =>
    if h : j.val < 6 then embed51In52Basis i ⟨j.val, h⟩ else vecES52Basis i

/-- Explicit unimodular inverse of `directSum51Mat`. -/
def directSum51Inv : Matrix (Fin 7) (Fin 7) ℤ :=
  !![0, 1, 0, 0, 1, -1, 0;
     1, 0, 1, 1, 2, -2, 0;
     2, 0, 0, 2, 3, -3, 0;
     2, 0, 0, 2, 4, -3, 0;
     2, 0, 0, 1, 3, -2, 0;
     1, 0, 0, 0, 1, -1, 0;
     0, 0, 0, 0, 0,  0, 1]

/-- Lifted `[3, 3, 3, 4, 3]` Coxeter reflection `R_k ∈ GL(7, ℤ)` on `L_{5, 2}` basis. -/
def liftedCoxeter33343Gen (k : Fin 6) : Matrix (Fin 7) (Fin 7) ℤ :=
  let r : Fin 7 → ℤ := fun i => embed51In52Basis i k
  let normSq : ℤ := r ⬝ᵥ (gramL52 *ᵥ r)
  let cov : Fin 7 → ℤ := fun j => (2 * (gramL52 *ᵥ r) j) / normSq
  1 - Matrix.vecMulVec r cov

/-- Coxeter matrix of `[3, 3, 3, 4, 3]`. -/
def coxeterOrder33343 (i j : Fin 6) : ℕ :=
  match i.val, j.val with
  | a, b =>
    if a = b then 1
    else if (a = 3 ∧ b = 4) ∨ (a = 4 ∧ b = 3) then 4
    else if a + 1 = b ∨ b + 1 = a then 3
    else 2

/-- Normal vector `v_+ = (2, 0, 0, 0, 0, 0, 1)` ambient = `(2, 2, 1, 1, 0, 0, 1)` in `L_{5, 2}` basis (`Q = +2`). -/
def vecVPlus52Basis : Fin 7 → ℤ :=
  ![2, 2, 1, 1, 0, 0, 1]

/-- Exact `7 × 6` embedding `L_{4, 2} = v_+^⊥` inside `L_{5, 2}` basis (`s = y₀`). -/
def embed42In52Basis : Matrix (Fin 7) (Fin 6) ℤ :=
  !![1, 0, 0, 0, 0, 0;
     0, 1, 0, 0, 0, 0;
     0, 0, 1, 0, 0, 0;
     0, 0, 0, 1, 0, 0;
     0, 0, 0, 0, 1, 0;
     0, 0, 0, 0, 0, 1;
     1, 0, 0, 0, 0, 0]

/-- Direct-sum unimodular change-of-basis matrix `P_{42} = [embed42In52Basis | v_+]` (`det = -1`). -/
def directSum42Mat : Matrix (Fin 7) (Fin 7) ℤ :=
  !![1, 0, 0, 0, 0, 0, 2;
     0, 1, 0, 0, 0, 0, 2;
     0, 0, 1, 0, 0, 0, 1;
     0, 0, 0, 1, 0, 0, 1;
     0, 0, 0, 0, 1, 0, 0;
     0, 0, 0, 0, 0, 1, 0;
     1, 0, 0, 0, 0, 0, 1]

/-- Explicit unimodular inverse of `directSum42Mat`. -/
def directSum42Inv : Matrix (Fin 7) (Fin 7) ℤ :=
  !![-1, 0, 0, 0, 0, 0, 2;
     -2, 1, 0, 0, 0, 0, 2;
     -1, 0, 1, 0, 0, 0, 1;
     -1, 0, 0, 1, 0, 0, 1;
      0, 0, 0, 0, 1, 0, 0;
      0, 0, 0, 0, 0, 1, 0;
      1, 0, 0, 0, 0, 0, -1]

/-- Global `GL(7, ℤ)` lift of any `L_{4, 2}` operator `A` onto `L_{5, 2} = L_{4, 2} ⊕ ℤ v_+`. -/
def lift42To52 (A : Matrix (Fin 6) (Fin 6) ℤ) : Matrix (Fin 7) (Fin 7) ℤ :=
  let blk : Matrix (Fin 7) (Fin 7) ℤ :=
    Matrix.of fun i j =>
      if hi : i.val < 6 then
        if hj : j.val < 6 then A ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
      else
        if j.val = 6 then 1 else 0
  directSum42Mat * blk * directSum42Inv

/-- Exact `7 × 5` basis of the shared intersection `L_{5, 1} ∩ L_{4, 2} = D₃ ⊕ U` in `L_{5, 2}` basis. -/
def basisD3PlusUIn52 : Matrix (Fin 7) (Fin 5) ℤ :=
  !![0, 0, 0, 0, 0;
     1, 0, 0, 0, 0;
     0, 1, 0, 0, 0;
     0, 0, 1, 0, 0;
     0, 0, 0, 1, 0;
     0, 0, 0, 0, 1;
     0, 0, 0, 0, 0]

/-- `5 × 5` Gram matrix of `D₃ ⊕ U` (`det = -4`). -/
def gramD3PlusU : Matrix (Fin 5) (Fin 5) ℤ :=
  !![ 2, -1, -1, 0, 0;
     -1,  2,  0, 0, 0;
     -1,  0,  2, 0, 0;
      0,  0,  0, 0, 1;
      0,  0,  0, 1, 0]

/-- `2 × 2` Gram matrix of the Wick 2-plane `span(v_+, e_s)` inside `L_{5, 2}` (`det = -8`). -/
def gramWickPlane : Matrix (Fin 2) (Fin 2) ℤ :=
  !![ 2, -2;
     -2, -2]

/-- Complex Wick rapidity `ψ_Wick = log(1 + √2) + i π / 2`. -/
def psiWick : ℂ :=
  ((Real.log (1 + Real.sqrt 2) : ℝ) : ℂ) + Complex.I * ((Real.pi / 2 : ℝ) : ℂ)

/-- Exact `SO(1, 1; ℂ) < SO(5, 2; ℂ)` Wick continuation matrix in ambient `(x₀, x₁, x₂, x₃, u, w, s)`
    coordinates acting on the `(x₀, s)` Wick plane and fixing `D₃ ⊕ U` pointwise. -/
def wickMat52C (ψ : ℂ) : Matrix (Fin 7) (Fin 7) ℂ :=
  let c := Complex.cosh ψ
  let s := Complex.sinh ψ
  let rt2 : ℂ := (Real.sqrt 2 : ℝ)
  !![      c, 0, 0, 0, 0, 0, rt2 * s;
           0, 1, 0, 0, 0, 0,       0;
           0, 0, 1, 0, 0, 0,       0;
           0, 0, 0, 1, 0, 0,       0;
           0, 0, 0, 0, 1, 0,       0;
           0, 0, 0, 0, 0, 1,       0;
     s / rt2, 0, 0, 0, 0, 0,       c]

/-- Integer `SO⁺(L_{5, 2})` Wick-plane boost of rapidity `arcosh(3) = 2 log(1 + √2)` (`Tr = 11`). -/
def boostWick52Basis : Matrix (Fin 7) (Fin 7) ℤ :=
  !![3, 0, 0, 0, 0, 0, 4;
     2, 1, 0, 0, 0, 0, 4;
     1, 0, 1, 0, 0, 0, 2;
     1, 0, 0, 1, 0, 0, 2;
     0, 0, 0, 0, 1, 0, 0;
     0, 0, 0, 0, 0, 1, 0;
     2, 0, 0, 0, 0, 0, 3]

/-- Canonical `8 × 8` `E₈` Cartan matrix (`det = +1`, even, positive definite). -/
def gramE8 : Matrix (Fin 8) (Fin 8) ℤ :=
  !![ 2, -1,  0,  0,  0,  0,  0,  0;
     -1,  2, -1,  0,  0,  0,  0,  0;
      0, -1,  2, -1,  0,  0,  0,  0;
      0,  0, -1,  2, -1,  0,  0,  0;
      0,  0,  0, -1,  2, -1,  0, -1;
      0,  0,  0,  0, -1,  2, -1,  0;
      0,  0,  0,  0,  0, -1,  2,  0;
      0,  0,  0,  0, -1,  0,  0,  2]

/-- Canonical `12 × 12` even unimodular lattice `II_{10, 2} = E₈ ⊕ U₁ ⊕ U₂` (`det = +1`). -/
def gramII102 : Matrix (Fin 12) (Fin 12) ℤ :=
  Matrix.of fun i j =>
    if hi : i.val < 8 then
      if hj : j.val < 8 then gramE8 ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
    else if (i.val = 8 ∧ j.val = 9) ∨ (i.val = 9 ∧ j.val = 8) then 1
    else if (i.val = 10 ∧ j.val = 11) ∨ (i.val = 11 ∧ j.val = 10) then 1
    else 0

/-- Exact primitive isometric `12 × 7` embedding of `L_{5, 2}` into `II_{10, 2}`. -/
def embedL52ToII102 : Matrix (Fin 12) (Fin 7) ℤ :=
  !![0, 0, 0, 1, 0, 0,  0;
     0, 0, 0, 2, 0, 0,  0;
     0, 0, 0, 3, 0, 0,  0;
     0, 0, 0, 4, 0, 0,  0;
     0, 0, 1, 4, 0, 0,  0;
     0, 1, 0, 2, 0, 0,  0;
     1, 0, 0, 1, 0, 0,  0;
     0, 0, 0, 2, 0, 0,  0;
     0, 0, 0, 0, 1, 0,  0;
     0, 0, 0, 0, 0, 1,  0;
     0, 0, 0, 0, 0, 0,  1;
     0, 0, 0, 0, 0, 0, -1]

/-- Integer `7 × 12` left inverse proving primitivity of `L_{5, 2} ↪ II_{10, 2}`. -/
def leftInvL52InII102 : Matrix (Fin 7) (Fin 12) ℤ :=
  !![-1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0;
     -2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0;
     -4, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0;
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0;
      0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0;
      0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0;
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0]

/-- Exact primitive `12 × 5` orthogonal complement `L_{5, 2}^⊥ ∩ II_{10, 2} = D₄ ⊕ ⟨+2⟩`. -/
def orthoL52InII102 : Matrix (Fin 12) (Fin 5) ℤ :=
  !![0, 0, 0, 1, 0;
     0, 1, 0, 0, 0;
     1, 0, 1, 0, 0;
     0, 0, 2, 0, 0;
     0, 0, 3, 0, 0;
     0, 0, 2, 0, 0;
     0, 0, 1, 0, 0;
     0, 0, 2, 0, 0;
     0, 0, 0, 0, 0;
     0, 0, 0, 0, 0;
     0, 0, 0, 0, 1;
     0, 0, 0, 0, 1]

/-- Integer `5 × 12` left inverse proving primitivity of `D₄ ⊕ ⟨+2⟩ ↪ II_{10, 2}`. -/
def leftInvOrthoInII102 : Matrix (Fin 5) (Fin 12) ℤ :=
  !![0, 0, 1, 0, 0, 0, -1, 0, 0, 0, 0, 0;
     0, 1, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0;
     0, 0, 0, 0, 0, 0,  1, 0, 0, 0, 0, 0;
     1, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0;
     0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 1, 0]

/-- `5 × 5` Gram matrix of `D₄ ⊕ ⟨+2⟩` (`det = +8`). -/
def gramD4PlusA1 : Matrix (Fin 5) (Fin 5) ℤ :=
  !![ 2, -1,  0,  0, 0;
     -1,  2, -1, -1, 0;
      0, -1,  2,  0, 0;
      0, -1,  0,  2, 0;
      0,  0,  0,  0, 2]

/-- Invertible `7 × 7` integer congruence matrix (`det = -24`) diagonalizing `gramL52`
    to `diag(2, 6, 12, 4, 2, -2, -2)`, exhibiting exact signature `(5, 2)`. -/
def congL52Int : Matrix (Fin 7) (Fin 7) ℤ :=
  !![1, 1, 1, 1, 0,  0, 0;
     0, 2, 2, 2, 0,  0, 0;
     0, 0, 3, 1, 0,  0, 0;
     0, 0, 0, 2, 0,  0, 0;
     0, 0, 0, 0, 1,  1, 0;
     0, 0, 0, 0, 1, -1, 0;
     0, 0, 0, 0, 0,  0, 1]

/-- Rational lift of `congL52Int` (`det = -24 ≠ 0`). -/
def congL52Q : Matrix (Fin 7) (Fin 7) ℚ :=
  congL52Int.map (Int.cast : ℤ → ℚ)

/-- Diagonal signature-`(5, 2)` entries `(2, 6, 12, 4, 2, -2, -2)` of `congL52Qᵀ * gramL52Q * congL52Q`. -/
def diagSig52 : Fin 7 → ℚ :=
  ![(2 : ℚ), 6, 12, 4, 2, -2, -2]

/-- Upper-triangular `8 × 8` integer congruence matrix (`det = 40,320`) diagonalizing `gramE8`
    to `diag(2, 6, 12, 20, 30, 42, 56, 8)`. -/
def congE8Int : Matrix (Fin 8) (Fin 8) ℤ :=
  !![1, 1, 1, 1, 1, 1, 1,  3;
     0, 2, 2, 2, 2, 2, 2,  6;
     0, 0, 3, 3, 3, 3, 3,  9;
     0, 0, 0, 4, 4, 4, 4, 12;
     0, 0, 0, 0, 5, 5, 5, 15;
     0, 0, 0, 0, 0, 6, 6, 10;
     0, 0, 0, 0, 0, 0, 7,  5;
     0, 0, 0, 0, 0, 0, 0,  8]

/-- `4 × 4` integer congruence matrix (`det = -4`) diagonalizing `U₁ ⊕ U₂` to `diag(2, 2, -2, -2)`. -/
def congU2Int : Matrix (Fin 4) (Fin 4) ℤ :=
  !![1, 0,  1,  0;
     1, 0, -1,  0;
     0, 1,  0,  1;
     0, 1,  0, -1]

/-- Block-diagonal `12 × 12` integer congruence matrix (`det = -161,280`) diagonalizing `gramII102`
    to `diag(2, 6, 12, 20, 30, 42, 56, 8, 2, 2, -2, -2)`, exhibiting exact signature `(10, 2)`. -/
def congII102Int : Matrix (Fin 12) (Fin 12) ℤ :=
  Matrix.of fun i j =>
    if hi : i.val < 8 then
      if hj : j.val < 8 then congE8Int ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
    else if hj : j.val < 8 then 0
    else congU2Int ⟨i.val - 8, by omega⟩ ⟨j.val - 8, by omega⟩

/-- Rational lift of `congII102Int` (`det = -161,280 ≠ 0`). -/
def congII102Q : Matrix (Fin 12) (Fin 12) ℚ :=
  congII102Int.map (Int.cast : ℤ → ℚ)

/-- Diagonal signature-`(10, 2)` entries `(2, 6, 12, 20, 30, 42, 56, 8, 2, 2, -2, -2)`
    of `congII102Qᵀ * gramII102Q * congII102Q`. -/
def diagSig102 : Fin 12 → ℚ :=
  ![(2 : ℚ), 6, 12, 20, 30, 42, 56, 8, 2, 2, -2, -2]

/-! ### Private Proofs for Section 1 -/

private theorem pStar_gram_and_negdef :
    isInL42 pStar1 ∧ isInL42 pStar2 ∧
    pStar1 ⬝ᵥ (gram42 *ᵥ pStar1) = -2 ∧
    pStar2 ⬝ᵥ (gram42 *ᵥ pStar2) = -2 ∧
    pStar1 ⬝ᵥ (gram42 *ᵥ pStar2) = 0 ∧
    (∀ a b : ℝ, (a ≠ 0 ∨ b ≠ 0) →
      let w : Fin 6 → ℝ := fun i => a * (pStar1 i : ℝ) + b * (pStar2 i : ℝ)
      w ⬝ᵥ ((gram42.map (Int.cast : ℤ → ℝ)) *ᵥ w) < 0) := by
  refine ⟨⟨1, by decide⟩, ⟨0, by decide⟩, by decide, by decide, by decide, ?_⟩
  intro a b hab
  dsimp only
  have hEval :
      (fun i => a * (pStar1 i : ℝ) + b * (pStar2 i : ℝ)) ⬝ᵥ
        ((gram42.map (Int.cast : ℤ → ℝ)) *ᵥ (fun i => a * (pStar1 i : ℝ) + b * (pStar2 i : ℝ))) =
      -2 * (a ^ 2 + b ^ 2) := by
    simp [dotProduct, Matrix.mulVec, Fin.sum_univ_six, gram42, pStar1, pStar2]
    ring
  rw [hEval]
  have hsq : a ^ 2 + b ^ 2 > 0 := by
    rcases hab with ha | hb
    · have : 0 < a ^ 2 := sq_pos_of_ne_zero ha
      nlinarith [sq_nonneg b]
    · have : 0 < b ^ 2 := sq_pos_of_ne_zero hb
      nlinarith [sq_nonneg a]
  linarith

private theorem basisD4In42_is_d4_perp :
    (∀ k : Fin 4, isInL42 (fun i => basisD4In42 i k)) ∧
    basisD4In42ᵀ *ᵥ (gram42 *ᵥ pStar1) = 0 ∧
    basisD4In42ᵀ *ᵥ (gram42 *ᵥ pStar2) = 0 ∧
    basisD4In42ᵀ * gram42 * basisD4In42 = gramD4 ∧
    gramD4.det = 4 ∧
    (∀ x : Fin 4 → ℝ, (∃ i, x i ≠ 0) →
      0 < x ⬝ᵥ ((gramD4.map (Int.cast : ℤ → ℝ)) *ᵥ x)) := by
  refine ⟨?_, by decide, by decide, by decide, ?_, ?_⟩
  · intro k
    fin_cases k
    · exact ⟨0, by decide⟩
    · exact ⟨0, by decide⟩
    · exact ⟨0, by decide⟩
    · exact ⟨1, by decide⟩
  · decide
  · intro x ⟨i, hi⟩
    have hQuad :
        2 * (x ⬝ᵥ ((gramD4.map (Int.cast : ℤ → ℝ)) *ᵥ x)) =
          (2 * x 0 - x 1) ^ 2 + (x 1 - 2 * x 2) ^ 2 + (x 1 - 2 * x 3) ^ 2 + (x 1) ^ 2 := by
      simp [dotProduct, Matrix.mulVec, Fin.sum_univ_four, gramD4]
      ring
    have hnn : 0 ≤ (2 * x 0 - x 1) ^ 2 + (x 1 - 2 * x 2) ^ 2 + (x 1 - 2 * x 3) ^ 2 + (x 1) ^ 2 :=
      by positivity
    have hne : (2 * x 0 - x 1) ^ 2 + (x 1 - 2 * x 2) ^ 2 + (x 1 - 2 * x 3) ^ 2 + (x 1) ^ 2 ≠ 0 := by
      intro h0
      have hx1 : x 1 = 0 := by
        nlinarith [sq_nonneg (2 * x 0 - x 1), sq_nonneg (x 1 - 2 * x 2), sq_nonneg (x 1 - 2 * x 3)]
      have hx0 : x 0 = 0 := by
        nlinarith [sq_nonneg (x 1 - 2 * x 2), sq_nonneg (x 1 - 2 * x 3)]
      have hx2 : x 2 = 0 := by
        nlinarith [sq_nonneg (2 * x 0 - x 1), sq_nonneg (x 1 - 2 * x 3)]
      have hx3 : x 3 = 0 := by
        nlinarith [sq_nonneg (2 * x 0 - x 1), sq_nonneg (x 1 - 2 * x 2)]
      fin_cases i
      · exact hi hx0
      · exact hi hx1
      · exact hi hx2
      · exact hi hx3
    linarith [lt_of_le_of_ne hnn hne.symm]

private theorem basisD4In42_exact_iff :
    ∀ v : Fin 6 → ℤ,
      (isInL42 v ∧ v ⬝ᵥ (gram42 *ᵥ pStar1) = 0 ∧ v ⬝ᵥ (gram42 *ᵥ pStar2) = 0) ↔
        ∃ c : Fin 4 → ℤ, basisD4In42 *ᵥ c = v := by
  intro v
  constructor
  · rintro ⟨⟨m, hm⟩, h1, h2⟩
    have h1' : -(v 0 * 2) + v 4 + v 5 = 0 := by
      simpa [dotProduct, Matrix.mulVec, Fin.sum_univ_six, gram42, pStar1] using h1
    have h2' : -v 4 + v 5 = 0 := by
      simpa [dotProduct, Matrix.mulVec, Fin.sum_univ_six, gram42, pStar2] using h2
    refine ⟨![v 1, v 1 + v 2, m - v 0, m], ?_⟩
    ext i
    fin_cases i <;>
      (simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, basisD4In42]; try omega)
  · rintro ⟨c, rfl⟩
    refine ⟨⟨c 3, ?_⟩, ?_, ?_⟩
    · simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, basisD4In42]
      ring
    · simp [dotProduct, Matrix.mulVec, Fin.sum_univ_six, Fin.sum_univ_four, gram42, pStar1, basisD4In42]
      ring
    · simp [dotProduct, Matrix.mulVec, Fin.sum_univ_six, Fin.sum_univ_four, gram42, pStar2, basisD4In42]

private theorem twoHStar42_preserves_of_stab (g : Matrix (Fin 6) (Fin 6) ℤ)
    (hGram : gᵀ * gram42 * g = gram42) (hPlane : preservesPStarPlane g) :
    gᵀ * twoHStar42 * g = twoHStar42 := by
  have hDecomp :
      twoHStar42 =
        gram42 + gram42 +
        Matrix.vecMulVec (gram42 *ᵥ pStar1) (gram42 *ᵥ pStar1) +
        Matrix.vecMulVec (gram42 *ᵥ pStar1) (gram42 *ᵥ pStar1) +
        Matrix.vecMulVec (gram42 *ᵥ pStar2) (gram42 *ᵥ pStar2) +
        Matrix.vecMulVec (gram42 *ᵥ pStar2) (gram42 *ᵥ pStar2) := by
    decide
  rcases hPlane with ⟨⟨a, b, hp1⟩, ⟨c, d, hp2⟩⟩
  let gQ : Matrix (Fin 6) (Fin 6) ℚ := g.map (Int.cast : ℤ → ℚ)
  let GQ : Matrix (Fin 6) (Fin 6) ℚ := gram42.map (Int.cast : ℤ → ℚ)
  let p1Q : Fin 6 → ℚ := fun i => (pStar1 i : ℚ)
  let p2Q : Fin 6 → ℚ := fun i => (pStar2 i : ℚ)
  have hGQ : gQᵀ * GQ * gQ = GQ := by
    ext i j
    have hij := congrArg (Int.cast : ℤ → ℚ) (congrFun (congrFun hGram i) j)
    simpa [gQ, GQ, Matrix.mul_apply, Matrix.transpose_apply] using hij
  have hPair : ∀ u v : Fin 6 → ℚ, (gQ *ᵥ u) ⬝ᵥ (GQ *ᵥ (gQ *ᵥ v)) = u ⬝ᵥ (GQ *ᵥ v) := by
    intro u v
    calc
      (gQ *ᵥ u) ⬝ᵥ (GQ *ᵥ (gQ *ᵥ v)) = (GQ *ᵥ (gQ *ᵥ v)) ⬝ᵥ (gQ *ᵥ u) := dotProduct_comm _ _
      _ = ((GQ *ᵥ (gQ *ᵥ v)) ᵥ* gQ) ⬝ᵥ u := Matrix.dotProduct_mulVec _ _ _
      _ = (gQᵀ *ᵥ (GQ *ᵥ (gQ *ᵥ v))) ⬝ᵥ u := by rw [← Matrix.mulVec_transpose]
      _ = u ⬝ᵥ (gQᵀ *ᵥ (GQ *ᵥ (gQ *ᵥ v))) := dotProduct_comm _ _
      _ = u ⬝ᵥ ((gQᵀ * GQ * gQ) *ᵥ v) := by simp [Matrix.mulVec_mulVec, Matrix.mul_assoc]
      _ = u ⬝ᵥ (GQ *ᵥ v) := by rw [hGQ]
  have hp11 : p1Q ⬝ᵥ (GQ *ᵥ p1Q) = -2 := by
    simp [p1Q, GQ, gram42, pStar1, dotProduct, Matrix.mulVec, Fin.sum_univ_six]; norm_num
  have hp22 : p2Q ⬝ᵥ (GQ *ᵥ p2Q) = -2 := by
    simp [p2Q, GQ, gram42, pStar2, dotProduct, Matrix.mulVec, Fin.sum_univ_six]; norm_num
  have hp12 : p1Q ⬝ᵥ (GQ *ᵥ p2Q) = 0 := by
    simp [p1Q, p2Q, GQ, gram42, pStar1, pStar2, dotProduct, Matrix.mulVec, Fin.sum_univ_six]
  have hp21 : p2Q ⬝ᵥ (GQ *ᵥ p1Q) = 0 := by
    simp [p1Q, p2Q, GQ, gram42, pStar1, pStar2, dotProduct, Matrix.mulVec, Fin.sum_univ_six]
  have h11 := hPair p1Q p1Q
  have h22 := hPair p2Q p2Q
  have h12 := hPair p1Q p2Q
  rw [show gQ *ᵥ p1Q = a • p1Q + b • p2Q from hp1, hp11] at h11
  rw [show gQ *ᵥ p2Q = c • p1Q + d • p2Q from hp2, hp22] at h22
  rw [show gQ *ᵥ p1Q = a • p1Q + b • p2Q from hp1,
      show gQ *ᵥ p2Q = c • p1Q + d • p2Q from hp2, hp12] at h12
  have hab1 : a ^ 2 + b ^ 2 = 1 := by
    have : (a • p1Q + b • p2Q) ⬝ᵥ (GQ *ᵥ (a • p1Q + b • p2Q)) = -2 * (a ^ 2 + b ^ 2) := by
      simp [Matrix.mulVec_add, Matrix.mulVec_smul, dotProduct_add, add_dotProduct,
        dotProduct_smul, smul_dotProduct, hp11, hp22, hp12, hp21]
      ring
    linarith
  have hcd1 : c ^ 2 + d ^ 2 = 1 := by
    have : (c • p1Q + d • p2Q) ⬝ᵥ (GQ *ᵥ (c • p1Q + d • p2Q)) = -2 * (c ^ 2 + d ^ 2) := by
      simp [Matrix.mulVec_add, Matrix.mulVec_smul, dotProduct_add, add_dotProduct,
        dotProduct_smul, smul_dotProduct, hp11, hp22, hp12, hp21]
      ring
    linarith
  have habcd0 : a * c + b * d = 0 := by
    have : (a • p1Q + b • p2Q) ⬝ᵥ (GQ *ᵥ (c • p1Q + d • p2Q)) = -2 * (a * c + b * d) := by
      simp [Matrix.mulVec_add, Matrix.mulVec_smul, dotProduct_add, add_dotProduct,
        dotProduct_smul, smul_dotProduct, hp11, hp22, hp12, hp21]
      ring
    linarith
  have hOrthRows : a ^ 2 + c ^ 2 = 1 ∧ b ^ 2 + d ^ 2 = 1 ∧ a * b + c * d = 0 := by
    have hdetSq : (a * d - b * c) ^ 2 = 1 := by
      have hid : (a * d - b * c) ^ 2 = (a ^ 2 + b ^ 2) * (c ^ 2 + d ^ 2) - (a * c + b * d) ^ 2 := by
        ring
      rw [hid, hab1, hcd1, habcd0]
      norm_num
    have hdet : a * d - b * c = 1 ∨ a * d - b * c = -1 := sq_eq_one_iff.mp hdetSq
    rcases hdet with hd1 | hdm1
    · refine ⟨?_, ?_, ?_⟩
      · nlinarith [sq_nonneg (a - d), sq_nonneg (b + c)]
      · nlinarith [sq_nonneg (a - d), sq_nonneg (b + c)]
      · nlinarith [sq_nonneg (a - d), sq_nonneg (b + c)]
    · refine ⟨?_, ?_, ?_⟩
      · nlinarith [sq_nonneg (a + d), sq_nonneg (b - c)]
      · nlinarith [sq_nonneg (a + d), sq_nonneg (b - c)]
      · nlinarith [sq_nonneg (a + d), sq_nonneg (b - c)]
  have hDual1 : gQᵀ *ᵥ (GQ *ᵥ (a • p1Q + b • p2Q)) = GQ *ᵥ p1Q := by
    rw [show a • p1Q + b • p2Q = gQ *ᵥ p1Q from hp1.symm]
    rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, hGQ]
  have hDual2 : gQᵀ *ᵥ (GQ *ᵥ (c • p1Q + d • p2Q)) = GQ *ᵥ p2Q := by
    rw [show c • p1Q + d • p2Q = gQ *ᵥ p2Q from hp2.symm]
    rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, hGQ]
  let u1 := GQ *ᵥ p1Q
  let u2 := GQ *ᵥ p2Q
  let w1 := gQᵀ *ᵥ u1
  let w2 := gQᵀ *ᵥ u2
  have hw1 : w1 = a • u1 + c • u2 := by
    ext i
    have h1 := congrFun hDual1 i
    have h2 := congrFun hDual2 i
    simp only [Matrix.mulVec_add, Matrix.mulVec_smul, Pi.add_apply, Pi.smul_apply, smul_eq_mul] at h1 h2
    show w1 i = a * u1 i + c * u2 i
    have h1' : a * w1 i + b * w2 i = u1 i := h1
    have h2' : c * w1 i + d * w2 i = u2 i := h2
    linear_combination a * h1' + c * h2' - w1 i * hOrthRows.1 - w2 i * hOrthRows.2.2
  have hw2 : w2 = b • u1 + d • u2 := by
    ext i
    have h1 := congrFun hDual1 i
    have h2 := congrFun hDual2 i
    simp only [Matrix.mulVec_add, Matrix.mulVec_smul, Pi.add_apply, Pi.smul_apply, smul_eq_mul] at h1 h2
    show w2 i = b * u1 i + d * u2 i
    have h1' : a * w1 i + b * w2 i = u1 i := h1
    have h2' : c * w1 i + d * w2 i = u2 i := h2
    linear_combination b * h1' + d * h2' - w1 i * hOrthRows.2.2 - w2 i * hOrthRows.2.1
  have hRank2 :
      gQᵀ * (Matrix.vecMulVec u1 u1 + Matrix.vecMulVec u2 u2) * gQ =
        Matrix.vecMulVec u1 u1 + Matrix.vecMulVec u2 u2 := by
    ext i j
    have hTerm : ∀ u : Fin 6 → ℚ,
        (gQᵀ * Matrix.vecMulVec u u * gQ) i j = (gQᵀ *ᵥ u) i * (gQᵀ *ᵥ u) j := by
      intro u
      simp only [Matrix.mul_apply, Matrix.vecMulVec_apply, Matrix.mulVec, dotProduct,
        Matrix.transpose_apply]
      calc
        ∑ x : Fin 6, (∑ y : Fin 6, gQ y i * (u y * u x)) * gQ x j
            = ∑ x : Fin 6, (∑ y : Fin 6, gQ y i * u y) * (gQ x j * u x) := by
              refine Finset.sum_congr rfl fun x _ => ?_
              rw [Finset.sum_mul, Finset.sum_mul]
              refine Finset.sum_congr rfl fun y _ => by ring
        _ = (∑ y : Fin 6, gQ y i * u y) * (∑ x : Fin 6, gQ x j * u x) := by
              rw [← Finset.mul_sum]
    rw [Matrix.mul_add, Matrix.add_mul, Matrix.add_apply, hTerm u1, hTerm u2]
    change w1 i * w1 j + w2 i * w2 j = u1 i * u1 j + u2 i * u2 j
    rw [hw1, hw2]
    simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul]
    linear_combination (u1 i * u1 j) * hab1 + (u2 i * u2 j) * hcd1 +
      (u1 i * u2 j + u2 i * u1 j) * habcd0
  have hFullQ : gQᵀ * (twoHStar42.map (Int.cast : ℤ → ℚ)) * gQ = twoHStar42.map (Int.cast : ℤ → ℚ) := by
    have hDecQ : twoHStar42.map (Int.cast : ℤ → ℚ) =
        (2 : ℚ) • GQ + (2 : ℚ) • (Matrix.vecMulVec u1 u1 + Matrix.vecMulVec u2 u2) := by
      have hu1 : u1 = fun k => ((gram42 *ᵥ pStar1) k : ℚ) := by
        ext k; simp [u1, GQ, p1Q, Matrix.mulVec, dotProduct]
      have hu2 : u2 = fun k => ((gram42 *ᵥ pStar2) k : ℚ) := by
        ext k; simp [u2, GQ, p2Q, Matrix.mulVec, dotProduct]
      rw [hDecomp, hu1, hu2]
      ext i j
      simp only [Matrix.map_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul,
        Matrix.vecMulVec_apply, GQ, Int.cast_add, Int.cast_mul]
      ring
    rw [hDecQ, Matrix.mul_add, Matrix.add_mul, Matrix.mul_smul, Matrix.smul_mul,
      Matrix.mul_smul, Matrix.smul_mul, hGQ, hRank2]
  ext i j
  have hij := congrFun (congrFun hFullQ i) j
  have hLHS : ((gᵀ * twoHStar42 * g) i j : ℚ) = (gQᵀ * (twoHStar42.map (Int.cast : ℤ → ℚ)) * gQ) i j := by
    simp [gQ, Matrix.mul_apply, Matrix.transpose_apply]
  rw [← hLHS, Matrix.map_apply] at hij
  exact Int.cast_injective hij

private theorem twoHStar42_entry_bound (v : Fin 6 → ℤ) :
    ∑ i : Fin 6, (v i) ^ 2 ≤ 5 * (v ⬝ᵥ (twoHStar42 *ᵥ v)) := by
  have hEval :
      v ⬝ᵥ (twoHStar42 *ᵥ v) =
        v 0 * (6 * v 0 + -4 * v 4 + -4 * v 5) + v 1 * (2 * v 1) +
        v 2 * (2 * v 2) + v 3 * (2 * v 3) +
        v 4 * (-4 * v 0 + 4 * v 4 + 2 * v 5) + v 5 * (-4 * v 0 + 2 * v 4 + 4 * v 5) := by
    simp [dotProduct, Matrix.mulVec, Fin.sum_univ_six, twoHStar42]
  rw [hEval]
  simp only [Fin.sum_univ_six]
  have hSOS :
      116 * (5 * (v 0 * (6 * v 0 + -4 * v 4 + -4 * v 5) +
                  v 1 * (2 * v 1) + v 2 * (2 * v 2) + v 3 * (2 * v 3) +
                  v 4 * (-4 * v 0 + 4 * v 4 + 2 * v 5) +
                  v 5 * (-4 * v 0 + 2 * v 4 + 4 * v 5)) -
             (v 0 ^ 2 + v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2 + v 4 ^ 2 + v 5 ^ 2)) =
        (58 * v 0 - 40 * (v 4 + v 5)) ^ 2 + 82 * (v 4 + v 5) ^ 2 +
        522 * (v 4 - v 5) ^ 2 + 1044 * (v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2) := by
    ring
  nlinarith [sq_nonneg (58 * v 0 - 40 * (v 4 + v 5)), sq_nonneg (v 4 + v 5),
    sq_nonneg (v 4 - v 5), sq_nonneg (v 1), sq_nonneg (v 2), sq_nonneg (v 3)]

private theorem stabPStar42_entry_abs_le_five (s : StabPStar42) (i j : Fin 6) :
    |s.1 i j| ≤ 5 := by
  have hH := twoHStar42_preserves_of_stab s.1 s.2.1 s.2.2.2
  let col : Fin 6 → ℤ := fun k => s.1 k j
  have hColH : col ⬝ᵥ (twoHStar42 *ᵥ col) = twoHStar42 j j := by
    have hij := congrFun (congrFun hH j) j
    rw [← hij]
    simp only [col, dotProduct, Matrix.mulVec, Matrix.mul_apply, Matrix.transpose_apply]
    calc
      ∑ k : Fin 6, s.1 k j * ∑ l : Fin 6, twoHStar42 k l * s.1 l j
          = ∑ k : Fin 6, ∑ l : Fin 6, s.1 k j * twoHStar42 k l * s.1 l j := by
            refine Finset.sum_congr rfl fun k _ => ?_
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun l _ => by ring
      _ = ∑ l : Fin 6, ∑ k : Fin 6, s.1 k j * twoHStar42 k l * s.1 l j := Finset.sum_comm
      _ = ∑ l : Fin 6, (∑ k : Fin 6, s.1 k j * twoHStar42 k l) * s.1 l j := by
            refine Finset.sum_congr rfl fun l _ => (Finset.sum_mul _ _ _).symm
  have hDiagLe : twoHStar42 j j ≤ 6 := by
    fin_cases j <;> decide
  have hSum := twoHStar42_entry_bound col
  rw [hColH] at hSum
  have hSingle : (col i) ^ 2 ≤ ∑ k : Fin 6, (col k) ^ 2 := by
    refine Finset.single_le_sum (fun k _ => sq_nonneg (col k)) (Finset.mem_univ i)
  have hSqLe : (s.1 i j) ^ 2 ≤ 30 := by
    change (col i) ^ 2 ≤ 30
    linarith
  have hAbsSq : |s.1 i j| ^ 2 ≤ 30 := by simpa [sq_abs] using hSqLe
  have hAbsLt : |s.1 i j| < 6 := by nlinarith [abs_nonneg (s.1 i j)]
  omega

private theorem stabPStar42_finite : Finite StabPStar42 := by
  let encode : StabPStar42 → (Fin 6 → Fin 6 → Fin 11) := fun s i j =>
    ⟨(s.1 i j + 5).toNat, by
      have hb := stabPStar42_entry_abs_le_five s i j
      have h1 : -5 ≤ s.1 i j := neg_le_of_abs_le hb
      have h2 : s.1 i j ≤ 5 := le_of_abs_le hb
      omega⟩
  refine Finite.of_injective encode ?_
  intro s₁ s₂ hEq
  apply Subtype.ext
  ext i j
  have hij := congrFun (congrFun hEq i) j
  have hval : (s₁.1 i j + 5).toNat = (s₂.1 i j + 5).toNat := congrArg Fin.val hij
  have hb1 := stabPStar42_entry_abs_le_five s₁ i j
  have hb2 := stabPStar42_entry_abs_le_five s₂ i j
  have h1a : -5 ≤ s₁.1 i j := neg_le_of_abs_le hb1
  have h2a : -5 ≤ s₂.1 i j := neg_le_of_abs_le hb2
  omega

private theorem fin2_eq_zero_or_one (y : Fin 2) : y = 0 ∨ y = 1 := by
  fin_cases y <;> simp

private theorem actWB2_eval_ground (sw b0 b1 : Bool) :
    let h : SignedPerm 2 := (if sw then Equiv.swap 0 1 else 1, fun i => if i = 0 then b0 else b1)
    (∀ i, actWB2OnQPlus h i + actWB2OnQMinus h i =
        boolSign (h.2 0) * (if h.1 0 = 0 then pStar1 i else pStar2 i)) ∧
    (∀ i, actWB2OnQPlus h i - actWB2OnQMinus h i =
        boolSign (h.2 1) * (if h.1 0 = 0 then pStar2 i else pStar1 i)) ∧
    (actWB2OnQPlus h ⬝ᵥ (gram42 *ᵥ actWB2OnQPlus h) = -1) ∧
    (actWB2OnQMinus h ⬝ᵥ (gram42 *ᵥ actWB2OnQMinus h) = -1) ∧
    (actWB2OnQPlus h ⬝ᵥ (gram42 *ᵥ actWB2OnQMinus h) = 0) ∧
    (∀ k : Fin 4, actWB2OnQPlus h ⬝ᵥ (gram42 *ᵥ orthoUnit42 k) = 0) ∧
    (∀ k : Fin 4, actWB2OnQMinus h ⬝ᵥ (gram42 *ᵥ orthoUnit42 k) = 0) ∧
    (actWB2OnQPlus h 0 + actWB2OnQPlus h 1 + actWB2OnQPlus h 2 + actWB2OnQPlus h 3) % 2 = 1 ∧
    (actWB2OnQMinus h 0 + actWB2OnQMinus h 1 + actWB2OnQMinus h 2 + actWB2OnQMinus h 3) % 2 = 1 := by
  cases sw <;> cases b0 <;> cases b1 <;>
    refine ⟨?_, ?_, by decide, by decide, by decide, ?_, ?_, by decide, by decide⟩ <;>
    (intro x; fin_cases x <;> decide)

private theorem actWB2_eval (h : SignedPerm 2) :
    (∀ i, actWB2OnQPlus h i + actWB2OnQMinus h i =
        boolSign (h.2 0) * (if h.1 0 = 0 then pStar1 i else pStar2 i)) ∧
    (∀ i, actWB2OnQPlus h i - actWB2OnQMinus h i =
        boolSign (h.2 1) * (if h.1 0 = 0 then pStar2 i else pStar1 i)) ∧
    (actWB2OnQPlus h ⬝ᵥ (gram42 *ᵥ actWB2OnQPlus h) = -1) ∧
    (actWB2OnQMinus h ⬝ᵥ (gram42 *ᵥ actWB2OnQMinus h) = -1) ∧
    (actWB2OnQPlus h ⬝ᵥ (gram42 *ᵥ actWB2OnQMinus h) = 0) ∧
    (∀ k : Fin 4, actWB2OnQPlus h ⬝ᵥ (gram42 *ᵥ orthoUnit42 k) = 0) ∧
    (∀ k : Fin 4, actWB2OnQMinus h ⬝ᵥ (gram42 *ᵥ orthoUnit42 k) = 0) ∧
    (actWB2OnQPlus h 0 + actWB2OnQPlus h 1 + actWB2OnQPlus h 2 + actWB2OnQPlus h 3) % 2 = 1 ∧
    (actWB2OnQMinus h 0 + actWB2OnQMinus h 1 + actWB2OnQMinus h 2 + actWB2OnQMinus h 3) % 2 = 1 := by
  rcases h with ⟨σ, s⟩
  have hσ : σ = 1 ∨ σ = Equiv.swap 0 1 := by
    by_cases h0 : σ 0 = 0
    · left
      apply Equiv.ext
      intro x
      fin_cases x
      · exact h0
      · have h1 : σ 1 ≠ 0 := fun hx => absurd (σ.injective (hx.trans h0.symm)) (by decide)
        rcases fin2_eq_zero_or_one (σ 1) with h10 | h11
        · exact absurd h10 h1
        · exact h11
    · right
      have h01 : σ 0 = 1 := by
        rcases fin2_eq_zero_or_one (σ 0) with h00 | h01
        · exact absurd h00 h0
        · exact h01
      apply Equiv.ext
      intro x
      fin_cases x
      · simpa using h01
      · have h1 : σ 1 ≠ 1 := fun hx => absurd (σ.injective (hx.trans h01.symm)) (by decide)
        rcases fin2_eq_zero_or_one (σ 1) with h10 | h11
        · simpa using h10
        · exact absurd h11 h1
  have hfun : s = fun i => if i = 0 then s 0 else s 1 := by
    ext i; fin_cases i <;> rfl
  rcases hσ with rfl | rfl
  · rw [hfun]
    simpa using actWB2_eval_ground false (s 0) (s 1)
  · rw [hfun]
    simpa using actWB2_eval_ground true (s 0) (s 1)

private theorem orthoUnit42_gram (a b : Fin 4) :
    orthoUnit42 a ⬝ᵥ (gram42 *ᵥ orthoUnit42 b) = if a = b then 1 else 0 := by
  fin_cases a <;> fin_cases b <;> decide

private theorem orthoUnit42_parity (k : Fin 4) :
    (orthoUnit42 k 0 + orthoUnit42 k 1 + orthoUnit42 k 2 + orthoUnit42 k 3) % 2 = 1 := by
  fin_cases k <;> decide

private theorem stabMatrixOfWB2WB4_props (hg : SignedPerm 2 × SignedPerm 4) :
    (stabMatrixOfWB2WB4 hg)ᵀ * gram42 * stabMatrixOfWB2WB4 hg = gram42 ∧
    (∀ v, isInL42 v → isInL42 (stabMatrixOfWB2WB4 hg *ᵥ v)) ∧
    preservesPStarPlane (stabMatrixOfWB2WB4 hg) := by
  rcases hg with ⟨h, g⟩
  have hwb2 := actWB2_eval h
  have hGramCol : ∀ a b : Fin 6,
      (fun i => stabMatrixOfWB2WB4 (h, g) i a) ⬝ᵥ
        (gram42 *ᵥ (fun i => stabMatrixOfWB2WB4 (h, g) i b)) = gram42 a b := by
    have hu : ∀ k l : Fin 4,
        actWB4OnUnit g k ⬝ᵥ (gram42 *ᵥ actWB4OnUnit g l) = if k = l then 1 else 0 := by
      intro k l
      have h1 : actWB4OnUnit g k ⬝ᵥ (gram42 *ᵥ actWB4OnUnit g l) =
          boolSign (g.2 k) * boolSign (g.2 l) *
            (orthoUnit42 (g.1 k) ⬝ᵥ (gram42 *ᵥ orthoUnit42 (g.1 l))) := by
        simp [actWB4OnUnit, dotProduct, Matrix.mulVec, Finset.mul_sum]
        refine Finset.sum_congr rfl fun i _ => ?_
        refine Finset.sum_congr rfl fun j _ => by ring
      rw [h1, orthoUnit42_gram]
      by_cases hkl : k = l
      · subst hkl
        have hsq : boolSign (g.2 k) * boolSign (g.2 k) = 1 := by cases g.2 k <;> decide
        simp [hsq]
      · have hne : g.1 k ≠ g.1 l := fun heq => hkl (g.1.injective heq)
        simp [hkl, hne]
    have hqp_u : ∀ k : Fin 4, actWB2OnQPlus h ⬝ᵥ (gram42 *ᵥ actWB4OnUnit g k) = 0 := by
      intro k
      have h1 : actWB2OnQPlus h ⬝ᵥ (gram42 *ᵥ actWB4OnUnit g k) =
          boolSign (g.2 k) * (actWB2OnQPlus h ⬝ᵥ (gram42 *ᵥ orthoUnit42 (g.1 k))) := by
        simp [actWB4OnUnit, dotProduct, Matrix.mulVec, Finset.mul_sum]
        refine Finset.sum_congr rfl fun i _ => ?_
        refine Finset.sum_congr rfl fun j _ => by ring
      rw [h1, hwb2.2.2.2.2.2.1 (g.1 k), mul_zero]
    have hqm_u : ∀ k : Fin 4, actWB2OnQMinus h ⬝ᵥ (gram42 *ᵥ actWB4OnUnit g k) = 0 := by
      intro k
      have h1 : actWB2OnQMinus h ⬝ᵥ (gram42 *ᵥ actWB4OnUnit g k) =
          boolSign (g.2 k) * (actWB2OnQMinus h ⬝ᵥ (gram42 *ᵥ orthoUnit42 (g.1 k))) := by
        simp [actWB4OnUnit, dotProduct, Matrix.mulVec, Finset.mul_sum]
        refine Finset.sum_congr rfl fun i _ => ?_
        refine Finset.sum_congr rfl fun j _ => by ring
      rw [h1, hwb2.2.2.2.2.2.2.1 (g.1 k), mul_zero]
    have hSymm : ∀ x y : Fin 6 → ℤ, x ⬝ᵥ (gram42 *ᵥ y) = y ⬝ᵥ (gram42 *ᵥ x) := by
      intro x y
      simp [dotProduct, Matrix.mulVec, Fin.sum_univ_six, gram42]
      ring
    have hLin : ∀ (c1 c2 c3 : ℤ) (x1 x2 x3 y : Fin 6 → ℤ),
        (fun i => c1 * x1 i + c2 * x2 i + c3 * x3 i) ⬝ᵥ (gram42 *ᵥ y) =
          c1 * (x1 ⬝ᵥ (gram42 *ᵥ y)) + c2 * (x2 ⬝ᵥ (gram42 *ᵥ y)) + c3 * (x3 ⬝ᵥ (gram42 *ᵥ y)) := by
      intro c1 c2 c3 x1 x2 x3 y
      simp [dotProduct, Finset.sum_add_distrib, Finset.mul_sum, add_mul, mul_assoc]
    have hLinR : ∀ (c1 c2 c3 : ℤ) (x y1 y2 y3 : Fin 6 → ℤ),
        x ⬝ᵥ (gram42 *ᵥ (fun i => c1 * y1 i + c2 * y2 i + c3 * y3 i)) =
          c1 * (x ⬝ᵥ (gram42 *ᵥ y1)) + c2 * (x ⬝ᵥ (gram42 *ᵥ y2)) + c3 * (x ⬝ᵥ (gram42 *ᵥ y3)) := by
      intro c1 c2 c3 x y1 y2 y3
      rw [hSymm, hLin, hSymm y1 x, hSymm y2 x, hSymm y3 x]
    have hpp := hwb2.2.2.1
    have hmm := hwb2.2.2.2.1
    have hpm := hwb2.2.2.2.2.1
    have hmp : actWB2OnQMinus h ⬝ᵥ (gram42 *ᵥ actWB2OnQPlus h) = 0 := by rw [hSymm, hpm]
    have hu_qp : ∀ k, actWB4OnUnit g k ⬝ᵥ (gram42 *ᵥ actWB2OnQPlus h) = 0 := fun k => by
      rw [hSymm, hqp_u]
    have hu_qm : ∀ k, actWB4OnUnit g k ⬝ᵥ (gram42 *ᵥ actWB2OnQMinus h) = 0 := fun k => by
      rw [hSymm, hqm_u]
    intro a b
    have hcol : ∀ k : Fin 6, (fun i => stabMatrixOfWB2WB4 (h, g) i k) =
        match k with
        | ⟨0, _⟩ => fun i => 1 * actWB2OnQPlus h i + 1 * actWB2OnQMinus h i + (-1) * actWB4OnUnit g 3 i
        | ⟨1, _⟩ => actWB4OnUnit g 0
        | ⟨2, _⟩ => actWB4OnUnit g 1
        | ⟨3, _⟩ => actWB4OnUnit g 2
        | ⟨4, _⟩ => fun i => 0 * actWB2OnQPlus h i + (-1) * actWB2OnQMinus h i + 1 * actWB4OnUnit g 3 i
        | ⟨5, _⟩ => fun i => (-1) * actWB2OnQPlus h i + 0 * actWB2OnQMinus h i + 1 * actWB4OnUnit g 3 i := by
      intro k
      ext i
      fin_cases k <;> (simp [stabMatrixOfWB2WB4]; try ring)
    rw [hcol a, hcol b]
    fin_cases a <;> fin_cases b <;>
      (dsimp only
       simp only [hLin, hLinR, hpp, hmm, hpm, hmp, hqp_u, hqm_u, hu_qp, hu_qm, hu]
       decide)
  refine ⟨?_, ?_, ?_⟩
  · ext a b
    have hcol := hGramCol a b
    rw [← hcol]
    simp only [Matrix.mul_apply, Matrix.transpose_apply, dotProduct, Matrix.mulVec]
    calc
      ∑ k : Fin 6, (∑ l : Fin 6, stabMatrixOfWB2WB4 (h, g) l a * gram42 l k) *
          stabMatrixOfWB2WB4 (h, g) k b
          = ∑ k : Fin 6, ∑ l : Fin 6,
              stabMatrixOfWB2WB4 (h, g) l a * gram42 l k * stabMatrixOfWB2WB4 (h, g) k b := by
            refine Finset.sum_congr rfl fun k _ => Finset.sum_mul _ _ _
      _ = ∑ l : Fin 6, ∑ k : Fin 6,
              stabMatrixOfWB2WB4 (h, g) l a * gram42 l k * stabMatrixOfWB2WB4 (h, g) k b :=
            Finset.sum_comm
      _ = ∑ l : Fin 6, stabMatrixOfWB2WB4 (h, g) l a *
            ∑ k : Fin 6, gram42 l k * stabMatrixOfWB2WB4 (h, g) k b := by
            refine Finset.sum_congr rfl fun l _ => ?_
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun k _ => by ring
  · intro v hv
    rcases hv with ⟨m, hm⟩
    have huPar : ∀ k : Fin 4,
        (actWB4OnUnit g k 0 + actWB4OnUnit g k 1 + actWB4OnUnit g k 2 + actWB4OnUnit g k 3) % 2 = 1 := by
      intro k
      have h1 := orthoUnit42_parity (g.1 k)
      have h2 : actWB4OnUnit g k 0 + actWB4OnUnit g k 1 + actWB4OnUnit g k 2 + actWB4OnUnit g k 3 =
          boolSign (g.2 k) * (orthoUnit42 (g.1 k) 0 + orthoUnit42 (g.1 k) 1 +
            orthoUnit42 (g.1 k) 2 + orthoUnit42 (g.1 k) 3) := by
        simp [actWB4OnUnit]; ring
      rw [h2]
      cases g.2 k <;> simp [boolSign] <;> omega
    have hSum :
        (stabMatrixOfWB2WB4 (h, g) *ᵥ v) 0 + (stabMatrixOfWB2WB4 (h, g) *ᵥ v) 1 +
        (stabMatrixOfWB2WB4 (h, g) *ᵥ v) 2 + (stabMatrixOfWB2WB4 (h, g) *ᵥ v) 3 =
          (v 0 - v 5) * (actWB2OnQPlus h 0 + actWB2OnQPlus h 1 + actWB2OnQPlus h 2 + actWB2OnQPlus h 3) +
          (v 0 - v 4) * (actWB2OnQMinus h 0 + actWB2OnQMinus h 1 + actWB2OnQMinus h 2 + actWB2OnQMinus h 3) +
          v 1 * (actWB4OnUnit g 0 0 + actWB4OnUnit g 0 1 + actWB4OnUnit g 0 2 + actWB4OnUnit g 0 3) +
          v 2 * (actWB4OnUnit g 1 0 + actWB4OnUnit g 1 1 + actWB4OnUnit g 1 2 + actWB4OnUnit g 1 3) +
          v 3 * (actWB4OnUnit g 2 0 + actWB4OnUnit g 2 1 + actWB4OnUnit g 2 2 + actWB4OnUnit g 2 3) +
          (-v 0 + v 4 + v 5) * (actWB4OnUnit g 3 0 + actWB4OnUnit g 3 1 + actWB4OnUnit g 3 2 + actWB4OnUnit g 3 3) := by
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_six, stabMatrixOfWB2WB4, Matrix.of_apply]
      ring
    unfold isInL42
    rw [hSum, Int.even_iff]
    have hqpP := hwb2.2.2.2.2.2.2.2.1
    have hqmP := hwb2.2.2.2.2.2.2.2.2
    have hu0P := huPar 0
    have hu1P := huPar 1
    have hu2P := huPar 2
    have hu3P := huPar 3
    -- Reduce mod 2: each factor has residue 1 mod 2, so the sum mod 2 equals v 0 + v 1 + v 2 + v 3.
    have hMod : ∀ a b : ℤ, b % 2 = 1 → (a * b) % 2 = a % 2 := by
      intro a b hb
      rw [Int.mul_emod, hb, mul_one, Int.emod_emod]
    set t0 := (v 0 - v 5) * (actWB2OnQPlus h 0 + actWB2OnQPlus h 1 + actWB2OnQPlus h 2 + actWB2OnQPlus h 3)
    set t1 := (v 0 - v 4) * (actWB2OnQMinus h 0 + actWB2OnQMinus h 1 + actWB2OnQMinus h 2 + actWB2OnQMinus h 3)
    set t2 := v 1 * (actWB4OnUnit g 0 0 + actWB4OnUnit g 0 1 + actWB4OnUnit g 0 2 + actWB4OnUnit g 0 3)
    set t3 := v 2 * (actWB4OnUnit g 1 0 + actWB4OnUnit g 1 1 + actWB4OnUnit g 1 2 + actWB4OnUnit g 1 3)
    set t4 := v 3 * (actWB4OnUnit g 2 0 + actWB4OnUnit g 2 1 + actWB4OnUnit g 2 2 + actWB4OnUnit g 2 3)
    set t5 := (-v 0 + v 4 + v 5) * (actWB4OnUnit g 3 0 + actWB4OnUnit g 3 1 + actWB4OnUnit g 3 2 + actWB4OnUnit g 3 3)
    have h0 : t0 % 2 = (v 0 - v 5) % 2 := hMod _ _ hqpP
    have h1 : t1 % 2 = (v 0 - v 4) % 2 := hMod _ _ hqmP
    have h2 : t2 % 2 = (v 1) % 2 := hMod _ _ hu0P
    have h3 : t3 % 2 = (v 2) % 2 := hMod _ _ hu1P
    have h4 : t4 % 2 = (v 3) % 2 := hMod _ _ hu2P
    have h5 : t5 % 2 = (-v 0 + v 4 + v 5) % 2 := hMod _ _ hu3P
    omega
  · -- Show `stabMatrixOfWB2WB4 (h, g)` maps `pStar1` and `pStar2` into `span(pStar1, pStar2)`.
    have hP1Int : stabMatrixOfWB2WB4 (h, g) *ᵥ pStar1 =
        fun i => boolSign (h.2 0) * (if h.1 0 = 0 then pStar1 i else pStar2 i) := by
      ext i
      have hsum : (stabMatrixOfWB2WB4 (h, g) *ᵥ pStar1) i =
          actWB2OnQPlus h i + actWB2OnQMinus h i := by
        simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, stabMatrixOfWB2WB4, pStar1]
        ring
      rw [hsum, hwb2.1 i]
    have hP2Int : stabMatrixOfWB2WB4 (h, g) *ᵥ pStar2 =
        fun i => boolSign (h.2 1) * (if h.1 0 = 0 then pStar2 i else pStar1 i) := by
      ext i
      have hdiff : (stabMatrixOfWB2WB4 (h, g) *ᵥ pStar2) i =
          actWB2OnQPlus h i - actWB2OnQMinus h i := by
        simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, stabMatrixOfWB2WB4, pStar2]
        ring
      rw [hdiff, hwb2.2.1 i]
    by_cases h0 : h.1 0 = 0
    · refine ⟨⟨(boolSign (h.2 0) : ℚ), 0, ?_⟩, ⟨0, (boolSign (h.2 1) : ℚ), ?_⟩⟩
      · ext i
        have hi := congrFun hP1Int i
        simp only [h0, ↓reduceIte] at hi
        simpa [Matrix.mulVec, dotProduct, Fin.sum_univ_six] using congrArg (Int.cast : ℤ → ℚ) hi
      · ext i
        have hi := congrFun hP2Int i
        simp only [h0, ↓reduceIte] at hi
        simpa [Matrix.mulVec, dotProduct, Fin.sum_univ_six] using congrArg (Int.cast : ℤ → ℚ) hi
    · refine ⟨⟨0, (boolSign (h.2 0) : ℚ), ?_⟩, ⟨(boolSign (h.2 1) : ℚ), 0, ?_⟩⟩
      · ext i
        have hi := congrFun hP1Int i
        simp only [h0, ↓reduceIte] at hi
        simpa [Matrix.mulVec, dotProduct, Fin.sum_univ_six] using congrArg (Int.cast : ℤ → ℚ) hi
      · ext i
        have hi := congrFun hP2Int i
        simp only [h0, ↓reduceIte] at hi
        simpa [Matrix.mulVec, dotProduct, Fin.sum_univ_six] using congrArg (Int.cast : ℤ → ℚ) hi

private theorem stabMatrixOfWB2WB4_injective : Function.Injective stabMatrixOfWB2WB4 := by
  intro ⟨h₁, g₁⟩ ⟨h₂, g₂⟩ hEq
  have h1p := actWB2_eval h₁
  have h2p := actWB2_eval h₂
  -- Read off `g₁ = g₂` from columns 1, 2, 3 and `e_4 = (1, 0, 0, 0, 1, 1)`.
  have hActUnit : ∀ k : Fin 4, actWB4OnUnit g₁ k = actWB4OnUnit g₂ k := by
    intro k
    fin_cases k
    · ext i; exact congrFun (congrFun hEq i) 1
    · ext i; exact congrFun (congrFun hEq i) 2
    · ext i; exact congrFun (congrFun hEq i) 3
    · ext i
      have hvec := congrFun (congrArg (· *ᵥ orthoUnit42 3) hEq) i
      have heval : ∀ (h : SignedPerm 2) (g : SignedPerm 4),
          (stabMatrixOfWB2WB4 (h, g) *ᵥ orthoUnit42 3) i = actWB4OnUnit g 3 i := by
        intro h g
        simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, stabMatrixOfWB2WB4, orthoUnit42]
      rw [heval, heval] at hvec
      exact hvec
  have hgEq : g₁ = g₂ := by
    have hPairEq : ∀ k : Fin 4, g₁.1 k = g₂.1 k ∧ g₁.2 k = g₂.2 k := by
      intro k
      have hk := hActUnit k
      have hdot : orthoUnit42 (g₁.1 k) ⬝ᵥ (gram42 *ᵥ actWB4OnUnit g₁ k) =
          orthoUnit42 (g₁.1 k) ⬝ᵥ (gram42 *ᵥ actWB4OnUnit g₂ k) := by rw [hk]
      have hL : orthoUnit42 (g₁.1 k) ⬝ᵥ (gram42 *ᵥ actWB4OnUnit g₁ k) = boolSign (g₁.2 k) := by
        have : orthoUnit42 (g₁.1 k) ⬝ᵥ (gram42 *ᵥ actWB4OnUnit g₁ k) =
            boolSign (g₁.2 k) * (orthoUnit42 (g₁.1 k) ⬝ᵥ (gram42 *ᵥ orthoUnit42 (g₁.1 k))) := by
          simp [actWB4OnUnit, dotProduct, Matrix.mulVec, Finset.mul_sum]
          refine Finset.sum_congr rfl fun i _ => ?_
          refine Finset.sum_congr rfl fun j _ => by ring
        rw [this, orthoUnit42_gram]
        simp
      have hR : orthoUnit42 (g₁.1 k) ⬝ᵥ (gram42 *ᵥ actWB4OnUnit g₂ k) =
          boolSign (g₂.2 k) * (if g₁.1 k = g₂.1 k then 1 else 0) := by
        have : orthoUnit42 (g₁.1 k) ⬝ᵥ (gram42 *ᵥ actWB4OnUnit g₂ k) =
            boolSign (g₂.2 k) * (orthoUnit42 (g₁.1 k) ⬝ᵥ (gram42 *ᵥ orthoUnit42 (g₂.1 k))) := by
          simp [actWB4OnUnit, dotProduct, Matrix.mulVec, Finset.mul_sum]
          refine Finset.sum_congr rfl fun i _ => ?_
          refine Finset.sum_congr rfl fun j _ => by ring
        rw [this, orthoUnit42_gram]
      rw [hL, hR] at hdot
      have hPerm : g₁.1 k = g₂.1 k := by
        by_contra hne
        simp [hne] at hdot
        cases hb : g₁.2 k <;> simp [hb, boolSign] at hdot
      simp [hPerm] at hdot
      have hSign : g₁.2 k = g₂.2 k := by
        cases h1s : g₁.2 k <;> cases h2s : g₂.2 k <;> simp [h1s, h2s, boolSign] at hdot ⊢
      exact ⟨hPerm, hSign⟩
    exact Prod.ext (Equiv.ext fun k => (hPairEq k).1) (funext fun k => (hPairEq k).2)
  -- Read off `h₁ = h₂` from action on `pStar1` and `pStar2`.
  have hP1Eq : stabMatrixOfWB2WB4 (h₁, g₁) *ᵥ pStar1 = stabMatrixOfWB2WB4 (h₂, g₂) *ᵥ pStar1 := by
    rw [hEq]
  have hP2Eq : stabMatrixOfWB2WB4 (h₁, g₁) *ᵥ pStar2 = stabMatrixOfWB2WB4 (h₂, g₂) *ᵥ pStar2 := by
    rw [hEq]
  have hEvalP1 : ∀ (h : SignedPerm 2) (g : SignedPerm 4) (i : Fin 6),
      (stabMatrixOfWB2WB4 (h, g) *ᵥ pStar1) i =
        boolSign (h.2 0) * (if h.1 0 = 0 then pStar1 i else pStar2 i) := by
    intro h g i
    have hsum : (stabMatrixOfWB2WB4 (h, g) *ᵥ pStar1) i = actWB2OnQPlus h i + actWB2OnQMinus h i := by
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, stabMatrixOfWB2WB4, pStar1]
      ring
    rw [hsum, (actWB2_eval h).1 i]
  have hEvalP2 : ∀ (h : SignedPerm 2) (g : SignedPerm 4) (i : Fin 6),
      (stabMatrixOfWB2WB4 (h, g) *ᵥ pStar2) i =
        boolSign (h.2 1) * (if h.1 0 = 0 then pStar2 i else pStar1 i) := by
    intro h g i
    have hdiff : (stabMatrixOfWB2WB4 (h, g) *ᵥ pStar2) i = actWB2OnQPlus h i - actWB2OnQMinus h i := by
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, stabMatrixOfWB2WB4, pStar2]
      ring
    rw [hdiff, (actWB2_eval h).2.1 i]
  have h1_0 := congrFun hP1Eq 0
  have h1_4 := congrFun hP1Eq 4
  have h2_0 := congrFun hP2Eq 0
  have h2_4 := congrFun hP2Eq 4
  rw [hEvalP1, hEvalP1] at h1_0 h1_4
  rw [hEvalP2, hEvalP2] at h2_0 h2_4
  have hp10 : pStar1 0 = 2 := rfl
  have hp20 : pStar2 0 = 0 := rfl
  have hp14 : pStar1 4 = 1 := rfl
  have hp24 : pStar2 4 = 1 := rfl
  rw [hp10, hp20] at h1_0 h2_0
  rw [hp14, hp24] at h1_4 h2_4
  have hPerm0 : h₁.1 0 = 0 ↔ h₂.1 0 = 0 := by
    constructor <;> intro hz
    · by_contra hne
      simp [hz, hne] at h1_0
      cases hb : h₁.2 0 <;> simp [hb, boolSign] at h1_0
    · by_contra hne
      simp [hz, hne] at h1_0
      cases hb : h₂.2 0 <;> simp [hb, boolSign] at h1_0
  have hSign0 : h₁.2 0 = h₂.2 0 := by
    simp only [ite_self, mul_one] at h1_4
    cases a : h₁.2 0 <;> cases b : h₂.2 0 <;> simp [a, b, boolSign] at h1_4 ⊢
  have hSign1 : h₁.2 1 = h₂.2 1 := by
    simp only [ite_self, mul_one] at h2_4
    cases a : h₁.2 1 <;> cases b : h₂.2 1 <;> simp [a, b, boolSign] at h2_4 ⊢
  have hPermEq : h₁.1 = h₂.1 := by
    have h0eq : h₁.1 0 = h₂.1 0 := by
      rcases fin2_eq_zero_or_one (h₁.1 0) with a | a <;>
        rcases fin2_eq_zero_or_one (h₂.1 0) with b | b
      · rw [a, b]
      · have := hPerm0.mp a; rw [b] at this; exact absurd this (by decide)
      · have := hPerm0.mpr b; rw [a] at this; exact absurd this (by decide)
      · rw [a, b]
    apply Equiv.ext
    intro x
    fin_cases x
    · exact h0eq
    · change h₁.1 1 = h₂.1 1
      have hne1 : h₁.1 1 ≠ h₁.1 0 := fun hx => absurd (h₁.1.injective hx) (by decide)
      have hne2 : h₂.1 1 ≠ h₂.1 0 := fun hx => absurd (h₂.1.injective hx) (by decide)
      rw [h0eq] at hne1
      rcases fin2_eq_zero_or_one (h₁.1 1) with a | a <;>
        rcases fin2_eq_zero_or_one (h₂.1 1) with b | b
      · rw [a, b]
      · exfalso
        rcases fin2_eq_zero_or_one (h₂.1 0) with h00 | h00
        · exact hne1 (a.trans h00.symm)
        · exact hne2 (b.trans h00.symm)
      · exfalso
        rcases fin2_eq_zero_or_one (h₂.1 0) with h00 | h00
        · exact hne2 (b.trans h00.symm)
        · exact hne1 (a.trans h00.symm)
      · rw [a, b]
  have hhEq : h₁ = h₂ := by
    refine Prod.ext hPermEq ?_
    ext x
    fin_cases x
    · exact hSign0
    · exact hSign1
  exact Prod.ext hhEq hgEq

private theorem card_signedPerm (n : ℕ) :
    Fintype.card (SignedPerm n) = n.factorial * 2 ^ n := by
  rw [Fintype.card_prod, Fintype.card_perm, Fintype.card_fun, Fintype.card_bool, Fintype.card_fin]

private theorem card_properSignedPerm_mul_two (n : ℕ) (hn : 0 < n) :
    2 * Fintype.card (ProperSignedPerm n) = Fintype.card (SignedPerm n) := by
  let i0 : Fin n := ⟨0, hn⟩
  let flip0 : SignedPerm n → SignedPerm n := fun ⟨σ, s⟩ =>
    ⟨σ, fun i => if i = i0 then !(s i) else s i⟩
  have hDetFlip : ∀ h : SignedPerm n, signedPermDet (flip0 h) = -signedPermDet h := by
    intro ⟨σ, s⟩
    simp only [signedPermDet, flip0]
    have hProd :
        ∏ i : Fin n, boolSign (if i = i0 then !s i else s i) =
          -(∏ i : Fin n, boolSign (s i)) := by
      rw [← Finset.mul_prod_erase Finset.univ _ (Finset.mem_univ i0),
        ← Finset.mul_prod_erase Finset.univ (fun i => boolSign (s i)) (Finset.mem_univ i0)]
      have hRest :
          ∏ i ∈ Finset.univ.erase i0, boolSign (if i = i0 then !s i else s i) =
            ∏ i ∈ Finset.univ.erase i0, boolSign (s i) := by
        refine Finset.prod_congr rfl fun i hi => ?_
        rw [ite_eq_right (Finset.ne_of_mem_erase hi)]
      rw [ite_eq_left rfl, hRest]
      have hBS : boolSign (!s i0) = -boolSign (s i0) := by cases s i0 <;> decide
      rw [hBS, neg_mul]
    rw [hProd, mul_neg]
  have hDetPM : ∀ h : SignedPerm n, signedPermDet h = 1 ∨ signedPermDet h = -1 := by
    intro ⟨σ, s⟩
    have hProdPM : ∏ i : Fin n, boolSign (s i) = 1 ∨ ∏ i : Fin n, boolSign (s i) = -1 := by
      have hsq : (∏ i : Fin n, boolSign (s i)) ^ 2 = 1 := by
        rw [← Finset.prod_pow]
        refine Finset.prod_eq_one fun i _ => ?_
        cases s i <;> decide
      exact sq_eq_one_iff.mp hsq
    have hSigPM : (Equiv.Perm.sign σ : ℤ) = 1 ∨ (Equiv.Perm.sign σ : ℤ) = -1 := by
      rcases Int.units_eq_one_or (Equiv.Perm.sign σ) with h1 | hm1
      · left; simp [h1]
      · right; simp [hm1]
    rcases hSigPM with ha | ha <;> rcases hProdPM with hb | hb <;>
      simp [signedPermDet, ha, hb]
  have hFlipInvol : ∀ h : SignedPerm n, flip0 (flip0 h) = h := by
    intro ⟨σ, s⟩
    ext i
    · rfl
    · by_cases hi : i = i0 <;> simp [flip0, hi]
  let equiv : ProperSignedPerm n ⊕ ProperSignedPerm n ≃ SignedPerm n :=
    { toFun := fun x => Sum.elim (fun p => p.1) (fun p => flip0 p.1) x
      invFun := fun h =>
        if hd : signedPermDet h = 1 then Sum.inl ⟨h, hd⟩
        else Sum.inr ⟨flip0 h, by
          rw [hDetFlip]
          rcases hDetPM h with h1 | hm1
          · exact absurd h1 hd
          · rw [hm1]; ring⟩
      left_inv := by
        intro x
        rcases x with ⟨h, hd⟩ | ⟨h, hd⟩
        · simp [Sum.elim_inl, hd]
        · have hne : signedPermDet (flip0 h) ≠ 1 := by rw [hDetFlip, hd]; decide
          simp [Sum.elim_inr, hne, hFlipInvol]
      right_inv := by
        intro h
        by_cases hd : signedPermDet h = 1
        · simp [hd, Sum.elim_inl]
        · simp [hd, Sum.elim_inr, hFlipInvol] }
  have hcard := Fintype.card_congr equiv
  rw [Fintype.card_sum] at hcard
  omega

private theorem signedPermMat_det {n : ℕ} (g : SignedPerm n) :
    (signedPermMat g).det = signedPermDet g := by
  rw [Matrix.det_apply]
  have hZero : ∀ σ ∈ (Finset.univ : Finset (Equiv.Perm (Fin n))), σ ≠ g.1 →
      Equiv.Perm.sign σ • ∏ i : Fin n, signedPermMat g (σ i) i = 0 := by
    intro σ _ hne
    have hex : ∃ i : Fin n, g.1 i ≠ σ i := by
      by_contra hall
      push Not at hall
      exact hne (Equiv.ext fun i => (hall i).symm)
    rcases hex with ⟨i₀, hi₀⟩
    have hProd : ∏ i : Fin n, signedPermMat g (σ i) i = 0 := by
      refine Finset.prod_eq_zero (Finset.mem_univ i₀) ?_
      simp [signedPermMat, hi₀]
    rw [hProd, smul_zero]
  rw [Finset.sum_eq_single g.1 hZero (fun h => absurd (Finset.mem_univ g.1) h)]
  simp only [signedPermMat, Matrix.of_apply, ↓reduceIte, signedPermDet]
  rfl

private theorem actWB2_qAction_and_pStar_ground (sw b0 b1 : Bool) :
    let h : SignedPerm 2 := (if sw then Equiv.swap 0 1 else 1, fun i => if i = 0 then b0 else b1)
    (∀ i : Fin 6, actWB2OnQPlus h i =
        qActionMat h 0 0 * qPlus42 i + qActionMat h 1 0 * qMinus42 i) ∧
    (∀ i : Fin 6, actWB2OnQMinus h i =
        qActionMat h 0 1 * qPlus42 i + qActionMat h 1 1 * qMinus42 i) ∧
    (qActionMat h).det = signedPermDet h ∧
    (∀ i : Fin 6, actWB2OnQPlus h i + actWB2OnQMinus h i =
        inducedPStarMat h 0 0 * pStar1 i + inducedPStarMat h 1 0 * pStar2 i) ∧
    (∀ i : Fin 6, actWB2OnQPlus h i - actWB2OnQMinus h i =
        inducedPStarMat h 0 1 * pStar1 i + inducedPStarMat h 1 1 * pStar2 i) := by
  cases sw <;> cases b0 <;> cases b1 <;>
    refine ⟨fun i => by fin_cases i <;> decide,
      fun i => by fin_cases i <;> decide,
      by decide,
      fun i => by fin_cases i <;> decide,
      fun i => by fin_cases i <;> decide⟩

private theorem actWB2_qAction_and_pStar (h : SignedPerm 2) :
    (∀ i : Fin 6, actWB2OnQPlus h i =
        qActionMat h 0 0 * qPlus42 i + qActionMat h 1 0 * qMinus42 i) ∧
    (∀ i : Fin 6, actWB2OnQMinus h i =
        qActionMat h 0 1 * qPlus42 i + qActionMat h 1 1 * qMinus42 i) ∧
    (qActionMat h).det = signedPermDet h ∧
    (∀ i : Fin 6, actWB2OnQPlus h i + actWB2OnQMinus h i =
        inducedPStarMat h 0 0 * pStar1 i + inducedPStarMat h 1 0 * pStar2 i) ∧
    (∀ i : Fin 6, actWB2OnQPlus h i - actWB2OnQMinus h i =
        inducedPStarMat h 0 1 * pStar1 i + inducedPStarMat h 1 1 * pStar2 i) := by
  rcases h with ⟨σ, s⟩
  have hσ : σ = 1 ∨ σ = Equiv.swap 0 1 := by
    by_cases h0 : σ 0 = 0
    · left
      apply Equiv.ext
      intro x
      fin_cases x
      · exact h0
      · have h1 : σ 1 ≠ 0 := fun hx => absurd (σ.injective (hx.trans h0.symm)) (by decide)
        rcases fin2_eq_zero_or_one (σ 1) with h10 | h11
        · exact absurd h10 h1
        · exact h11
    · right
      have h01 : σ 0 = 1 := by
        rcases fin2_eq_zero_or_one (σ 0) with h00 | h01
        · exact absurd h00 h0
        · exact h01
      apply Equiv.ext
      intro x
      fin_cases x
      · simpa using h01
      · have h1 : σ 1 ≠ 1 := fun hx => absurd (σ.injective (hx.trans h01.symm)) (by decide)
        rcases fin2_eq_zero_or_one (σ 1) with h10 | h11
        · simpa using h10
        · exact absurd h11 h1
  have hfun : s = fun i => if i = 0 then s 0 else s 1 := by
    ext i; fin_cases i <;> rfl
  rcases hσ with rfl | rfl
  · rw [hfun]; simpa using actWB2_qAction_and_pStar_ground false (s 0) (s 1)
  · rw [hfun]; simpa using actWB2_qAction_and_pStar_ground true (s 0) (s 1)

private theorem stabMatrixOfWB2WB4_det_and_pStar (hg : SignedPerm 2 × SignedPerm 4) :
    (stabMatrixOfWB2WB4 hg).det = signedPermDet hg.1 * signedPermDet hg.2 ∧
    stabMatrixOfWB2WB4 hg * pStarBasisMat = pStarBasisMat * inducedPStarMat hg.1 ∧
    (inducedPStarMat hg.1).det = signedPermDet hg.1 ∧
    inducedPStarOfStab ⟨stabMatrixOfWB2WB4 hg, stabMatrixOfWB2WB4_props hg⟩ = inducedPStarMat hg.1 := by
  rcases hg with ⟨h, g⟩
  have hq := actWB2_qAction_and_pStar h
  let e : Fin 2 ⊕ Fin 4 ≃ Fin 6 := finSumFinEquiv
  let blk : Matrix (Fin 6) (Fin 6) ℤ :=
    Matrix.reindex e e (Matrix.fromBlocks (qActionMat h) 0 0 (signedPermMat g))
  have he0 : e.symm 0 = Sum.inl 0 := (Equiv.symm_apply_eq e).mpr (by decide)
  have he1 : e.symm 1 = Sum.inl 1 := (Equiv.symm_apply_eq e).mpr (by decide)
  have he2 : e.symm 2 = Sum.inr 0 := (Equiv.symm_apply_eq e).mpr (by decide)
  have he3 : e.symm 3 = Sum.inr 1 := (Equiv.symm_apply_eq e).mpr (by decide)
  have he4 : e.symm 4 = Sum.inr 2 := (Equiv.symm_apply_eq e).mpr (by decide)
  have he5 : e.symm 5 = Sum.inr 3 := (Equiv.symm_apply_eq e).mpr (by decide)
  have hConj : stabMatrixOfWB2WB4 (h, g) * qBasis42 = qBasis42 * blk := by
    ext i j
    fin_cases j
    · change (stabMatrixOfWB2WB4 (h, g) * qBasis42) i 0 = (qBasis42 * blk) i 0
      have h0 : (stabMatrixOfWB2WB4 (h, g) * qBasis42) i 0 = actWB2OnQPlus h i := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, stabMatrixOfWB2WB4, qBasis42, qPlus42]
      have hR : (qBasis42 * blk) i 0 =
          qPlus42 i * qActionMat h 0 0 + qMinus42 i * qActionMat h 1 0 := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, blk, qBasis42,
          Matrix.reindex_apply, Matrix.submatrix_apply, he0, he1, he2, he3, he4, he5]
      rw [h0, hR, hq.1 i]; ring
    · change (stabMatrixOfWB2WB4 (h, g) * qBasis42) i 1 = (qBasis42 * blk) i 1
      have h1 : (stabMatrixOfWB2WB4 (h, g) * qBasis42) i 1 = actWB2OnQMinus h i := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, stabMatrixOfWB2WB4, qBasis42, qMinus42]
      have hR : (qBasis42 * blk) i 1 =
          qPlus42 i * qActionMat h 0 1 + qMinus42 i * qActionMat h 1 1 := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, blk, qBasis42,
          Matrix.reindex_apply, Matrix.submatrix_apply, he0, he1, he2, he3, he4, he5]
      rw [h1, hR, hq.2.1 i]; ring
    · change (stabMatrixOfWB2WB4 (h, g) * qBasis42) i 2 = (qBasis42 * blk) i 2
      have h2 : (stabMatrixOfWB2WB4 (h, g) * qBasis42) i 2 = actWB4OnUnit g 0 i := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, stabMatrixOfWB2WB4, qBasis42, orthoUnit42]
      have hR : (qBasis42 * blk) i 2 =
          ∑ k : Fin 4, orthoUnit42 k i * signedPermMat g k 0 := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, Fin.sum_univ_four, blk, qBasis42,
          Matrix.reindex_apply, Matrix.submatrix_apply, he0, he1, he2, he3, he4, he5]
      rw [h2, hR]
      rw [Finset.sum_eq_single (g.1 0)]
      · simp [actWB4OnUnit, signedPermMat, mul_comm]
      · intro k _ hk; simp [signedPermMat, hk.symm]
      · intro hmem; exact absurd (Finset.mem_univ _) hmem
    · change (stabMatrixOfWB2WB4 (h, g) * qBasis42) i 3 = (qBasis42 * blk) i 3
      have h3 : (stabMatrixOfWB2WB4 (h, g) * qBasis42) i 3 = actWB4OnUnit g 1 i := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, stabMatrixOfWB2WB4, qBasis42, orthoUnit42]
      have hR : (qBasis42 * blk) i 3 =
          ∑ k : Fin 4, orthoUnit42 k i * signedPermMat g k 1 := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, Fin.sum_univ_four, blk, qBasis42,
          Matrix.reindex_apply, Matrix.submatrix_apply, he0, he1, he2, he3, he4, he5]
      rw [h3, hR]
      rw [Finset.sum_eq_single (g.1 1)]
      · simp [actWB4OnUnit, signedPermMat, mul_comm]
      · intro k _ hk; simp [signedPermMat, hk.symm]
      · intro hmem; exact absurd (Finset.mem_univ _) hmem
    · change (stabMatrixOfWB2WB4 (h, g) * qBasis42) i 4 = (qBasis42 * blk) i 4
      have h4 : (stabMatrixOfWB2WB4 (h, g) * qBasis42) i 4 = actWB4OnUnit g 2 i := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, stabMatrixOfWB2WB4, qBasis42, orthoUnit42]
      have hR : (qBasis42 * blk) i 4 =
          ∑ k : Fin 4, orthoUnit42 k i * signedPermMat g k 2 := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, Fin.sum_univ_four, blk, qBasis42,
          Matrix.reindex_apply, Matrix.submatrix_apply, he0, he1, he2, he3, he4, he5]
      rw [h4, hR]
      rw [Finset.sum_eq_single (g.1 2)]
      · simp [actWB4OnUnit, signedPermMat, mul_comm]
      · intro k _ hk; simp [signedPermMat, hk.symm]
      · intro hmem; exact absurd (Finset.mem_univ _) hmem
    · change (stabMatrixOfWB2WB4 (h, g) * qBasis42) i 5 = (qBasis42 * blk) i 5
      have h5 : (stabMatrixOfWB2WB4 (h, g) * qBasis42) i 5 = actWB4OnUnit g 3 i := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, stabMatrixOfWB2WB4, qBasis42, orthoUnit42]
      have hR : (qBasis42 * blk) i 5 =
          ∑ k : Fin 4, orthoUnit42 k i * signedPermMat g k 3 := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, Fin.sum_univ_four, blk, qBasis42,
          Matrix.reindex_apply, Matrix.submatrix_apply, he0, he1, he2, he3, he4, he5]
      rw [h5, hR]
      rw [Finset.sum_eq_single (g.1 3)]
      · simp [actWB4OnUnit, signedPermMat, mul_comm]
      · intro k _ hk; simp [signedPermMat, hk.symm]
      · intro hmem; exact absurd (Finset.mem_univ _) hmem
  have hQInv : qBasis42 * qBasis42Inv = 1 := by decide
  have hQDetNe : qBasis42.det ≠ 0 := by
    intro h0
    have := congrArg Matrix.det hQInv
    rw [Matrix.det_mul, h0, zero_mul, Matrix.det_one] at this
    exact zero_ne_one this
  have hDet : (stabMatrixOfWB2WB4 (h, g)).det = signedPermDet h * signedPermDet g := by
    have hD := congrArg Matrix.det hConj
    rw [Matrix.det_mul, Matrix.det_mul] at hD
    have hBlkDet : blk.det = signedPermDet h * signedPermDet g := by
      dsimp only [blk]
      rw [Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, hq.2.2.1, signedPermMat_det]
    rw [hBlkDet] at hD
    exact mul_right_cancel₀ hQDetNe (hD.trans (mul_comm _ _))
  have hPStar : stabMatrixOfWB2WB4 (h, g) * pStarBasisMat = pStarBasisMat * inducedPStarMat h := by
    ext i j
    fin_cases j
    · change (stabMatrixOfWB2WB4 (h, g) * pStarBasisMat) i 0 = (pStarBasisMat * inducedPStarMat h) i 0
      have hL : (stabMatrixOfWB2WB4 (h, g) * pStarBasisMat) i 0 =
          actWB2OnQPlus h i + actWB2OnQMinus h i := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, stabMatrixOfWB2WB4, pStarBasisMat, pStar1]
        ring
      have hR : (pStarBasisMat * inducedPStarMat h) i 0 =
          pStar1 i * inducedPStarMat h 0 0 + pStar2 i * inducedPStarMat h 1 0 := by
        simp [Matrix.mul_apply, Fin.sum_univ_two, pStarBasisMat]
      rw [hL, hR, hq.2.2.2.1 i]; ring
    · change (stabMatrixOfWB2WB4 (h, g) * pStarBasisMat) i 1 = (pStarBasisMat * inducedPStarMat h) i 1
      have hL : (stabMatrixOfWB2WB4 (h, g) * pStarBasisMat) i 1 =
          actWB2OnQPlus h i - actWB2OnQMinus h i := by
        simp [Matrix.mul_apply, Fin.sum_univ_six, stabMatrixOfWB2WB4, pStarBasisMat, pStar2]
        ring
      have hR : (pStarBasisMat * inducedPStarMat h) i 1 =
          pStar1 i * inducedPStarMat h 0 1 + pStar2 i * inducedPStarMat h 1 1 := by
        simp [Matrix.mul_apply, Fin.sum_univ_two, pStarBasisMat]
      rw [hL, hR, hq.2.2.2.2 i]; ring
  have hIndDet : (inducedPStarMat h).det = signedPermDet h := signedPermMat_det h
  have hIndEq : inducedPStarOfStab ⟨stabMatrixOfWB2WB4 (h, g), stabMatrixOfWB2WB4_props (h, g)⟩ =
      inducedPStarMat h := by
    have hP11 : pStar1 ⬝ᵥ (gram42 *ᵥ pStar1) = -2 := by decide
    have hP22 : pStar2 ⬝ᵥ (gram42 *ᵥ pStar2) = -2 := by decide
    have hP12 : pStar1 ⬝ᵥ (gram42 *ᵥ pStar2) = 0 := by decide
    have hP21 : pStar2 ⬝ᵥ (gram42 *ᵥ pStar1) = 0 := by decide
    have hCol : ∀ b : Fin 2,
        stabMatrixOfWB2WB4 (h, g) *ᵥ (if b = 0 then pStar1 else pStar2) =
          fun i => inducedPStarMat h 0 b * pStar1 i + inducedPStarMat h 1 b * pStar2 i := by
      intro b
      ext i
      have hij := congrFun (congrFun hPStar i) b
      have hL : (stabMatrixOfWB2WB4 (h, g) * pStarBasisMat) i b =
          (stabMatrixOfWB2WB4 (h, g) *ᵥ (if b = 0 then pStar1 else pStar2)) i := by
        fin_cases b <;> simp [Matrix.mul_apply, Matrix.mulVec, dotProduct, pStarBasisMat]
      have hR : (pStarBasisMat * inducedPStarMat h) i b =
          pStar1 i * inducedPStarMat h 0 b + pStar2 i * inducedPStarMat h 1 b := by
        simp [Matrix.mul_apply, Fin.sum_univ_two, pStarBasisMat]
      rw [← hL, hij, hR]; ring
    ext a b
    unfold inducedPStarOfStab
    simp only [Matrix.of_apply]
    rw [hCol b]
    have hLin : ∀ (u : Fin 6 → ℤ) (c0 c1 : ℤ),
        u ⬝ᵥ (gram42 *ᵥ (fun i => c0 * pStar1 i + c1 * pStar2 i)) =
          c0 * (u ⬝ᵥ (gram42 *ᵥ pStar1)) + c1 * (u ⬝ᵥ (gram42 *ᵥ pStar2)) := by
      intro u c0 c1
      simp [dotProduct, Matrix.mulVec, Fin.sum_univ_six, gram42]
      ring
    rw [hLin]
    fin_cases a
    · change -(inducedPStarMat h 0 b * (pStar1 ⬝ᵥ (gram42 *ᵥ pStar1)) +
        inducedPStarMat h 1 b * (pStar1 ⬝ᵥ (gram42 *ᵥ pStar2))) / 2 = inducedPStarMat h 0 b
      rw [hP11, hP12]; omega
    · change -(inducedPStarMat h 0 b * (pStar2 ⬝ᵥ (gram42 *ᵥ pStar1)) +
        inducedPStarMat h 1 b * (pStar2 ⬝ᵥ (gram42 *ᵥ pStar2))) / 2 = inducedPStarMat h 1 b
      rw [hP21, hP22]; omega
  exact ⟨hDet, hPStar, hIndDet, hIndEq⟩

private theorem pStar_plane_int_coords (A : Matrix (Fin 6) (Fin 6) ℚ)
    (hGram : Aᵀ * (gram42.map (Int.cast : ℤ → ℚ)) * A = gram42.map (Int.cast : ℤ → ℚ))
    (hL42 : ∀ v : Fin 6 → ℤ, isInL42 v →
      ∃ w : Fin 6 → ℤ, isInL42 w ∧ A *ᵥ (fun i => (v i : ℚ)) = (fun i => (w i : ℚ)))
    (hPlane :
      (∃ a b : ℚ, A *ᵥ (fun i => (pStar1 i : ℚ)) =
        a • (fun i => (pStar1 i : ℚ)) + b • (fun i => (pStar2 i : ℚ))) ∧
      (∃ c d : ℚ, A *ᵥ (fun i => (pStar2 i : ℚ)) =
        c • (fun i => (pStar1 i : ℚ)) + d • (fun i => (pStar2 i : ℚ)))) :
    ∃ h : SignedPerm 2,
      A *ᵥ (fun i => (pStar1 i : ℚ)) = (fun i => ((actWB2OnQPlus h i + actWB2OnQMinus h i : ℤ) : ℚ)) ∧
      A *ᵥ (fun i => (pStar2 i : ℚ)) = (fun i => ((actWB2OnQPlus h i - actWB2OnQMinus h i : ℤ) : ℚ)) ∧
      A *ᵥ (fun i => (qPlus42 i : ℚ)) = (fun i => (actWB2OnQPlus h i : ℚ)) ∧
      A *ᵥ (fun i => (qMinus42 i : ℚ)) = (fun i => (actWB2OnQMinus h i : ℚ)) := by
  let GQ : Matrix (Fin 6) (Fin 6) ℚ := gram42.map (Int.cast : ℤ → ℚ)
  let p1Q : Fin 6 → ℚ := fun i => (pStar1 i : ℚ)
  let p2Q : Fin 6 → ℚ := fun i => (pStar2 i : ℚ)
  obtain ⟨w1, ⟨m1, hm1⟩, hw1⟩ := hL42 pStar1 ⟨1, by decide⟩
  obtain ⟨w2, ⟨m2, hm2⟩, hw2⟩ := hL42 pStar2 ⟨0, by decide⟩
  rcases hPlane with ⟨⟨a, b, hp1⟩, ⟨c, d, hp2⟩⟩
  have hw1_1 : w1 1 = 0 := by
    have h := (congrFun (hw1.symm.trans hp1) 1)
    simp [pStar1, pStar2] at h; exact h
  have hw1_2 : w1 2 = 0 := by
    have h := (congrFun (hw1.symm.trans hp1) 2)
    simp [pStar1, pStar2] at h; exact h
  have hw1_3 : w1 3 = 0 := by
    have h := (congrFun (hw1.symm.trans hp1) 3)
    simp [pStar1, pStar2] at h; exact h
  have hw2_1 : w2 1 = 0 := by
    have h := (congrFun (hw2.symm.trans hp2) 1)
    simp [pStar1, pStar2] at h; exact h
  have hw2_2 : w2 2 = 0 := by
    have h := (congrFun (hw2.symm.trans hp2) 2)
    simp [pStar1, pStar2] at h; exact h
  have hw2_3 : w2 3 = 0 := by
    have h := (congrFun (hw2.symm.trans hp2) 3)
    simp [pStar1, pStar2] at h; exact h
  have haInt : a = (m1 : ℚ) := by
    have h0 := congrFun (hw1.symm.trans hp1) 0
    have hw10 : w1 0 = m1 + m1 := by omega
    simp only [pStar1, pStar2, Pi.add_apply, Pi.smul_apply, smul_eq_mul, Matrix.cons_val_zero] at h0
    push_cast at h0
    have hcast : ((w1 0 : ℤ) : ℚ) = (m1 : ℚ) + (m1 : ℚ) := by exact_mod_cast hw10
    linarith
  have hbInt : b = ((w1 4 - m1 : ℤ) : ℚ) := by
    have h4 := congrFun (hw1.symm.trans hp1) 4
    simp only [pStar1, pStar2, Pi.add_apply, Pi.smul_apply, smul_eq_mul] at h4
    have h4' : (w1 4 : ℚ) = a * 1 + b * 1 := by simpa using h4
    push_cast
    linarith
  have hcInt : c = (m2 : ℚ) := by
    have h0 := congrFun (hw2.symm.trans hp2) 0
    have hw20 : w2 0 = m2 + m2 := by omega
    simp only [pStar1, pStar2, Pi.add_apply, Pi.smul_apply, smul_eq_mul, Matrix.cons_val_zero] at h0
    push_cast at h0
    have hcast : ((w2 0 : ℤ) : ℚ) = (m2 : ℚ) + (m2 : ℚ) := by exact_mod_cast hw20
    linarith
  have hdInt : d = ((w2 4 - m2 : ℤ) : ℚ) := by
    have h4 := congrFun (hw2.symm.trans hp2) 4
    simp only [pStar1, pStar2, Pi.add_apply, Pi.smul_apply, smul_eq_mul] at h4
    have h4' : (w2 4 : ℚ) = c * 1 + d * 1 := by simpa using h4
    push_cast
    linarith
  have hPair : ∀ u v : Fin 6 → ℚ, (A *ᵥ u) ⬝ᵥ (GQ *ᵥ (A *ᵥ v)) = u ⬝ᵥ (GQ *ᵥ v) := by
    intro u v
    calc
      (A *ᵥ u) ⬝ᵥ (GQ *ᵥ (A *ᵥ v)) = (GQ *ᵥ (A *ᵥ v)) ⬝ᵥ (A *ᵥ u) := dotProduct_comm _ _
      _ = ((GQ *ᵥ (A *ᵥ v)) ᵥ* A) ⬝ᵥ u := Matrix.dotProduct_mulVec _ _ _
      _ = (Aᵀ *ᵥ (GQ *ᵥ (A *ᵥ v))) ⬝ᵥ u := by rw [← Matrix.mulVec_transpose]
      _ = u ⬝ᵥ (Aᵀ *ᵥ (GQ *ᵥ (A *ᵥ v))) := dotProduct_comm _ _
      _ = u ⬝ᵥ ((Aᵀ * GQ * A) *ᵥ v) := by simp [Matrix.mulVec_mulVec, Matrix.mul_assoc]
      _ = u ⬝ᵥ (GQ *ᵥ v) := by rw [hGram]
  have hp11 : p1Q ⬝ᵥ (GQ *ᵥ p1Q) = -2 := by
    simp [p1Q, GQ, gram42, pStar1, dotProduct, Matrix.mulVec, Fin.sum_univ_six]; norm_num
  have hp22 : p2Q ⬝ᵥ (GQ *ᵥ p2Q) = -2 := by
    simp [p2Q, GQ, gram42, pStar2, dotProduct, Matrix.mulVec, Fin.sum_univ_six]; norm_num
  have hp12 : p1Q ⬝ᵥ (GQ *ᵥ p2Q) = 0 := by
    simp [p1Q, p2Q, GQ, gram42, pStar1, pStar2, dotProduct, Matrix.mulVec, Fin.sum_univ_six]
  have hp21 : p2Q ⬝ᵥ (GQ *ᵥ p1Q) = 0 := by
    simp [p1Q, p2Q, GQ, gram42, pStar1, pStar2, dotProduct, Matrix.mulVec, Fin.sum_univ_six]
  set aZ : ℤ := m1
  set bZ : ℤ := w1 4 - m1
  set cZ : ℤ := m2
  set dZ : ℤ := w2 4 - m2
  have habQ : a ^ 2 + b ^ 2 = 1 := by
    have h11 := hPair p1Q p1Q
    rw [show A *ᵥ p1Q = a • p1Q + b • p2Q from hp1, hp11] at h11
    have : (a • p1Q + b • p2Q) ⬝ᵥ (GQ *ᵥ (a • p1Q + b • p2Q)) = -2 * (a ^ 2 + b ^ 2) := by
      simp [Matrix.mulVec_add, Matrix.mulVec_smul, dotProduct_add, add_dotProduct,
        dotProduct_smul, smul_dotProduct, hp11, hp22, hp12, hp21]; ring
    linarith
  have hcdQ : c ^ 2 + d ^ 2 = 1 := by
    have h22 := hPair p2Q p2Q
    rw [show A *ᵥ p2Q = c • p1Q + d • p2Q from hp2, hp22] at h22
    have : (c • p1Q + d • p2Q) ⬝ᵥ (GQ *ᵥ (c • p1Q + d • p2Q)) = -2 * (c ^ 2 + d ^ 2) := by
      simp [Matrix.mulVec_add, Matrix.mulVec_smul, dotProduct_add, add_dotProduct,
        dotProduct_smul, smul_dotProduct, hp11, hp22, hp12, hp21]; ring
    linarith
  have habcdQ : a * c + b * d = 0 := by
    have h12 := hPair p1Q p2Q
    rw [show A *ᵥ p1Q = a • p1Q + b • p2Q from hp1,
        show A *ᵥ p2Q = c • p1Q + d • p2Q from hp2, hp12] at h12
    have : (a • p1Q + b • p2Q) ⬝ᵥ (GQ *ᵥ (c • p1Q + d • p2Q)) = -2 * (a * c + b * d) := by
      simp [Matrix.mulVec_add, Matrix.mulVec_smul, dotProduct_add, add_dotProduct,
        dotProduct_smul, smul_dotProduct, hp11, hp22, hp12, hp21]; ring
    linarith
  have habZ : aZ ^ 2 + bZ ^ 2 = 1 := by
    have : ((aZ ^ 2 + bZ ^ 2 : ℤ) : ℚ) = (1 : ℚ) := by push_cast; rw [← haInt, ← hbInt]; exact habQ
    exact Int.cast_injective this
  have hcdZ : cZ ^ 2 + dZ ^ 2 = 1 := by
    have : ((cZ ^ 2 + dZ ^ 2 : ℤ) : ℚ) = (1 : ℚ) := by push_cast; rw [← hcInt, ← hdInt]; exact hcdQ
    exact Int.cast_injective this
  have habcdZ : aZ * cZ + bZ * dZ = 0 := by
    have : ((aZ * cZ + bZ * dZ : ℤ) : ℚ) = (0 : ℚ) := by
      push_cast; rw [← haInt, ← hbInt, ← hcInt, ← hdInt]; exact habcdQ
    exact Int.cast_injective this
  have hPairs :
      (aZ = 1 ∧ bZ = 0 ∧ cZ = 0 ∧ dZ = 1) ∨
      (aZ = 1 ∧ bZ = 0 ∧ cZ = 0 ∧ dZ = -1) ∨
      (aZ = -1 ∧ bZ = 0 ∧ cZ = 0 ∧ dZ = 1) ∨
      (aZ = -1 ∧ bZ = 0 ∧ cZ = 0 ∧ dZ = -1) ∨
      (aZ = 0 ∧ bZ = 1 ∧ cZ = 1 ∧ dZ = 0) ∨
      (aZ = 0 ∧ bZ = 1 ∧ cZ = -1 ∧ dZ = 0) ∨
      (aZ = 0 ∧ bZ = -1 ∧ cZ = 1 ∧ dZ = 0) ∨
      (aZ = 0 ∧ bZ = -1 ∧ cZ = -1 ∧ dZ = 0) := by
    have h1 : aZ = 0 ∨ aZ = 1 ∨ aZ = -1 := by
      have : -1 ≤ aZ ∧ aZ ≤ 1 := ⟨by nlinarith [sq_nonneg aZ, sq_nonneg bZ],
        by nlinarith [sq_nonneg aZ, sq_nonneg bZ]⟩
      omega
    have h2 : bZ = 0 ∨ bZ = 1 ∨ bZ = -1 := by
      have : -1 ≤ bZ ∧ bZ ≤ 1 := ⟨by nlinarith [sq_nonneg aZ, sq_nonneg bZ],
        by nlinarith [sq_nonneg aZ, sq_nonneg bZ]⟩
      omega
    have h3 : cZ = 0 ∨ cZ = 1 ∨ cZ = -1 := by
      have : -1 ≤ cZ ∧ cZ ≤ 1 := ⟨by nlinarith [sq_nonneg cZ, sq_nonneg dZ],
        by nlinarith [sq_nonneg cZ, sq_nonneg dZ]⟩
      omega
    have h4 : dZ = 0 ∨ dZ = 1 ∨ dZ = -1 := by
      have : -1 ≤ dZ ∧ dZ ≤ 1 := ⟨by nlinarith [sq_nonneg cZ, sq_nonneg dZ],
        by nlinarith [sq_nonneg cZ, sq_nonneg dZ]⟩
      omega
    rcases h1 with ha1 | ha1 | ha1 <;> rcases h2 with hb1 | hb1 | hb1 <;>
      rcases h3 with hc1 | hc1 | hc1 <;> rcases h4 with hd1 | hd1 | hd1 <;>
      (try (rw [ha1, hb1] at habZ; norm_num at habZ)) <;>
      (try (rw [hc1, hd1] at hcdZ; norm_num at hcdZ)) <;>
      (try (rw [ha1, hb1, hc1, hd1] at habcdZ; norm_num at habcdZ)) <;>
      simp [ha1, hb1, hc1, hd1]
  have hFinish : ∀ (h : SignedPerm 2),
      A *ᵥ p1Q = (fun i => ((actWB2OnQPlus h i + actWB2OnQMinus h i : ℤ) : ℚ)) →
      A *ᵥ p2Q = (fun i => ((actWB2OnQPlus h i - actWB2OnQMinus h i : ℤ) : ℚ)) →
      A *ᵥ p1Q = (fun i => ((actWB2OnQPlus h i + actWB2OnQMinus h i : ℤ) : ℚ)) ∧
      A *ᵥ p2Q = (fun i => ((actWB2OnQPlus h i - actWB2OnQMinus h i : ℤ) : ℚ)) ∧
      A *ᵥ (fun i => (qPlus42 i : ℚ)) = (fun i => (actWB2OnQPlus h i : ℚ)) ∧
      A *ᵥ (fun i => (qMinus42 i : ℚ)) = (fun i => (actWB2OnQMinus h i : ℚ)) := by
    intro h h1 h2
    have hqp : (fun i => (qPlus42 i : ℚ)) = (1 / 2 : ℚ) • (p1Q + p2Q) := by
      ext i; fin_cases i <;> simp [qPlus42, p1Q, p2Q, pStar1, pStar2]; norm_num
    have hqm : (fun i => (qMinus42 i : ℚ)) = (1 / 2 : ℚ) • (p1Q - p2Q) := by
      ext i; fin_cases i <;> simp [qMinus42, p1Q, p2Q, pStar1, pStar2]; norm_num
    refine ⟨h1, h2, ?_, ?_⟩
    · rw [hqp, Matrix.mulVec_smul, Matrix.mulVec_add, h1, h2]
      ext i; simp only [Pi.smul_apply, Pi.add_apply, smul_eq_mul]; push_cast; ring
    · rw [hqm, Matrix.mulVec_smul, Matrix.mulVec_sub, h1, h2]
      ext i; simp only [Pi.smul_apply, Pi.sub_apply, smul_eq_mul]; push_cast; ring
  have hCheck : ∀ (sw b0 b1 : Bool),
      let h : SignedPerm 2 := (if sw then Equiv.swap 0 1 else 1, fun i => if i = 0 then b0 else b1)
      aZ = inducedPStarMat h 0 0 → bZ = inducedPStarMat h 1 0 →
      cZ = inducedPStarMat h 0 1 → dZ = inducedPStarMat h 1 1 →
      ∃ h' : SignedPerm 2,
        A *ᵥ p1Q = (fun i => ((actWB2OnQPlus h' i + actWB2OnQMinus h' i : ℤ) : ℚ)) ∧
        A *ᵥ p2Q = (fun i => ((actWB2OnQPlus h' i - actWB2OnQMinus h' i : ℤ) : ℚ)) ∧
        A *ᵥ (fun i => (qPlus42 i : ℚ)) = (fun i => (actWB2OnQPlus h' i : ℚ)) ∧
        A *ᵥ (fun i => (qMinus42 i : ℚ)) = (fun i => (actWB2OnQMinus h' i : ℚ)) := by
    intro sw b0 b1 h ha' hb' hc' hd'
    refine ⟨h, hFinish h ?_ ?_⟩
    · rw [hp1, haInt, hbInt]
      ext i
      have hq := (actWB2_qAction_and_pStar h).2.2.2.1 i
      rw [← ha', ← hb'] at hq
      simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul]
      exact_mod_cast hq.symm
    · rw [hp2, hcInt, hdInt]
      ext i
      have hq := (actWB2_qAction_and_pStar h).2.2.2.2 i
      rw [← hc', ← hd'] at hq
      simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul]
      exact_mod_cast hq.symm
  rcases hPairs with ⟨ha1, hb1, hc1, hd1⟩ | ⟨ha1, hb1, hc1, hd1⟩ | ⟨ha1, hb1, hc1, hd1⟩ |
      ⟨ha1, hb1, hc1, hd1⟩ | ⟨ha1, hb1, hc1, hd1⟩ | ⟨ha1, hb1, hc1, hd1⟩ |
      ⟨ha1, hb1, hc1, hd1⟩ | ⟨ha1, hb1, hc1, hd1⟩
  · exact hCheck false false false (ha1.trans (by decide)) (hb1.trans (by decide)) (hc1.trans (by decide)) (hd1.trans (by decide))
  · exact hCheck false false true (ha1.trans (by decide)) (hb1.trans (by decide)) (hc1.trans (by decide)) (hd1.trans (by decide))
  · exact hCheck false true false (ha1.trans (by decide)) (hb1.trans (by decide)) (hc1.trans (by decide)) (hd1.trans (by decide))
  · exact hCheck false true true (ha1.trans (by decide)) (hb1.trans (by decide)) (hc1.trans (by decide)) (hd1.trans (by decide))
  · exact hCheck true false false (ha1.trans (by decide)) (hb1.trans (by decide)) (hc1.trans (by decide)) (hd1.trans (by decide))
  · exact hCheck true false true (ha1.trans (by decide)) (hb1.trans (by decide)) (hc1.trans (by decide)) (hd1.trans (by decide))
  · exact hCheck true true false (ha1.trans (by decide)) (hb1.trans (by decide)) (hc1.trans (by decide)) (hd1.trans (by decide))
  · exact hCheck true true true (ha1.trans (by decide)) (hb1.trans (by decide)) (hc1.trans (by decide)) (hd1.trans (by decide))

private theorem stabMatrixOfWB2WB4_surjective (s : StabPStar42) :
    ∃ hg : SignedPerm 2 × SignedPerm 4, stabMatrixOfWB2WB4 hg = s.1 := by
  let sQ : Matrix (Fin 6) (Fin 6) ℚ := s.1.map (Int.cast : ℤ → ℚ)
  have hGramQ : sQᵀ * (gram42.map (Int.cast : ℤ → ℚ)) * sQ = gram42.map (Int.cast : ℤ → ℚ) := by
    ext i j
    have hij := congrArg (Int.cast : ℤ → ℚ) (congrFun (congrFun s.2.1 i) j)
    simpa [sQ, Matrix.mul_apply, Matrix.transpose_apply] using hij
  have hL42Q : ∀ v : Fin 6 → ℤ, isInL42 v →
      ∃ w : Fin 6 → ℤ, isInL42 w ∧ sQ *ᵥ (fun i => (v i : ℚ)) = (fun i => (w i : ℚ)) := by
    intro v hv
    refine ⟨s.1 *ᵥ v, s.2.2.1 v hv, ?_⟩
    ext i; simp [sQ, Matrix.mulVec, dotProduct]
  obtain ⟨h, hP1Q, hP2Q, hQPQ, hQMQ⟩ := pStar_plane_int_coords sQ hGramQ hL42Q s.2.2.2
  have hSqp : s.1 *ᵥ qPlus42 = actWB2OnQPlus h := by
    ext i
    have hi := congrFun hQPQ i
    have hL : (sQ *ᵥ (fun k => (qPlus42 k : ℚ))) i = ((s.1 *ᵥ qPlus42) i : ℚ) := by
      simp [sQ, Matrix.mulVec, dotProduct]
    rw [hL] at hi
    exact Int.cast_injective hi
  have hSqm : s.1 *ᵥ qMinus42 = actWB2OnQMinus h := by
    ext i
    have hi := congrFun hQMQ i
    have hL : (sQ *ᵥ (fun k => (qMinus42 k : ℚ))) i = ((s.1 *ᵥ qMinus42) i : ℚ) := by
      simp [sQ, Matrix.mulVec, dotProduct]
    rw [hL] at hi
    exact Int.cast_injective hi
  have hPairZ : ∀ u v : Fin 6 → ℤ, (s.1 *ᵥ u) ⬝ᵥ (gram42 *ᵥ (s.1 *ᵥ v)) = u ⬝ᵥ (gram42 *ᵥ v) := by
    intro u v
    calc
      (s.1 *ᵥ u) ⬝ᵥ (gram42 *ᵥ (s.1 *ᵥ v)) = (gram42 *ᵥ (s.1 *ᵥ v)) ⬝ᵥ (s.1 *ᵥ u) := dotProduct_comm _ _
      _ = ((gram42 *ᵥ (s.1 *ᵥ v)) ᵥ* s.1) ⬝ᵥ u := Matrix.dotProduct_mulVec _ _ _
      _ = (s.1ᵀ *ᵥ (gram42 *ᵥ (s.1 *ᵥ v))) ⬝ᵥ u := by rw [← Matrix.mulVec_transpose]
      _ = u ⬝ᵥ (s.1ᵀ *ᵥ (gram42 *ᵥ (s.1 *ᵥ v))) := dotProduct_comm _ _
      _ = u ⬝ᵥ ((s.1ᵀ * gram42 * s.1) *ᵥ v) := by simp [Matrix.mulVec_mulVec, Matrix.mul_assoc]
      _ = u ⬝ᵥ (gram42 *ᵥ v) := by rw [s.2.1]
  have hSp1 : s.1 *ᵥ pStar1 = fun i => actWB2OnQPlus h i + actWB2OnQMinus h i := by
    ext i
    have hi := congrFun hP1Q i
    have hL : (sQ *ᵥ (fun k => (pStar1 k : ℚ))) i = ((s.1 *ᵥ pStar1) i : ℚ) := by
      simp [sQ, Matrix.mulVec, dotProduct]
    rw [hL] at hi
    exact Int.cast_injective hi
  have hSp2 : s.1 *ᵥ pStar2 = fun i => actWB2OnQPlus h i - actWB2OnQMinus h i := by
    ext i
    have hi := congrFun hP2Q i
    have hL : (sQ *ᵥ (fun k => (pStar2 k : ℚ))) i = ((s.1 *ᵥ pStar2) i : ℚ) := by
      simp [sQ, Matrix.mulVec, dotProduct]
    rw [hL] at hi
    exact Int.cast_injective hi
  have hwb2 := actWB2_eval h
  have hUnitOrth : ∀ k : Fin 4,
      (s.1 *ᵥ orthoUnit42 k) ⬝ᵥ (gram42 *ᵥ pStar1) = 0 ∧
      (s.1 *ᵥ orthoUnit42 k) ⬝ᵥ (gram42 *ᵥ pStar2) = 0 ∧
      (s.1 *ᵥ orthoUnit42 k) ⬝ᵥ (gram42 *ᵥ (s.1 *ᵥ orthoUnit42 k)) = 1 := by
    intro k
    have ho1 : (s.1 *ᵥ orthoUnit42 k) ⬝ᵥ (gram42 *ᵥ (s.1 *ᵥ pStar1)) = 0 := by
      rw [hPairZ]; fin_cases k <;> decide
    have ho2 : (s.1 *ᵥ orthoUnit42 k) ⬝ᵥ (gram42 *ᵥ (s.1 *ᵥ pStar2)) = 0 := by
      rw [hPairZ]; fin_cases k <;> decide
    have hq1 : (s.1 *ᵥ orthoUnit42 k) ⬝ᵥ (gram42 *ᵥ (s.1 *ᵥ orthoUnit42 k)) = 1 := by
      rw [hPairZ, orthoUnit42_gram]; simp
    have hSignCancel : ∀ (b : Bool) (u w : Fin 6 → ℤ),
        u ⬝ᵥ (gram42 *ᵥ (fun i => boolSign b * w i)) = 0 → u ⬝ᵥ (gram42 *ᵥ w) = 0 := by
      intro b u w huw
      have hfac : u ⬝ᵥ (gram42 *ᵥ (fun i => boolSign b * w i)) = boolSign b * (u ⬝ᵥ (gram42 *ᵥ w)) := by
        simp [dotProduct, Matrix.mulVec, Finset.mul_sum]
        refine Finset.sum_congr rfl fun i _ => ?_
        refine Finset.sum_congr rfl fun j _ => by ring
      rw [hfac] at huw
      cases b <;> simp [boolSign] at huw ⊢ <;> omega
    have hSp1' : s.1 *ᵥ pStar1 = fun i => boolSign (h.2 0) * (if h.1 0 = 0 then pStar1 i else pStar2 i) := by
      ext i; rw [hSp1]; exact hwb2.1 i
    have hSp2' : s.1 *ᵥ pStar2 = fun i => boolSign (h.2 1) * (if h.1 0 = 0 then pStar2 i else pStar1 i) := by
      ext i; rw [hSp2]; exact hwb2.2.1 i
    rw [hSp1'] at ho1
    rw [hSp2'] at ho2
    by_cases hh0 : h.1 0 = 0
    · simp only [hh0, ↓reduceIte] at ho1 ho2
      exact ⟨hSignCancel (h.2 0) _ _ ho1, hSignCancel (h.2 1) _ _ ho2, hq1⟩
    · simp only [hh0, ↓reduceIte] at ho1 ho2
      exact ⟨hSignCancel (h.2 1) _ _ ho2, hSignCancel (h.2 0) _ _ ho1, hq1⟩
  let lOf : (Fin 6 → ℤ) → Fin 4 := fun v =>
    if v 1 ≠ 0 then 0 else if v 2 ≠ 0 then 1 else if v 3 ≠ 0 then 2 else 3
  let bOf : (Fin 6 → ℤ) → Bool := fun v =>
    if v 1 ≠ 0 then decide (v 1 < 0)
    else if v 2 ≠ 0 then decide (v 2 < 0)
    else if v 3 ≠ 0 then decide (v 3 < 0)
    else decide (v 0 < 0)
  have hUnitClassify : ∀ v : Fin 6 → ℤ,
      v ⬝ᵥ (gram42 *ᵥ pStar1) = 0 →
      v ⬝ᵥ (gram42 *ᵥ pStar2) = 0 →
      v ⬝ᵥ (gram42 *ᵥ v) = 1 →
      v = fun i => boolSign (bOf v) * orthoUnit42 (lOf v) i := by
    intro v h1 h2 hQ
    have h1' : -(v 0 * 2) + v 4 + v 5 = 0 := by
      simpa [dotProduct, Matrix.mulVec, Fin.sum_univ_six, gram42, pStar1] using h1
    have h2' : -v 4 + v 5 = 0 := by
      simpa [dotProduct, Matrix.mulVec, Fin.sum_univ_six, gram42, pStar2] using h2
    have hv4 : v 4 = v 0 := by omega
    have hv5 : v 5 = v 0 := by omega
    have hSumSq : v 0 ^ 2 + v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2 = 1 := by
      have hQ' : v 0 * (-v 0) + v 1 * v 1 + v 2 * v 2 + v 3 * v 3 + v 4 * v 5 + v 5 * v 4 = 1 := by
        simpa [dotProduct, Matrix.mulVec, Fin.sum_univ_six, gram42] using hQ
      rw [hv4, hv5] at hQ'
      linarith
    have h0r : v 0 = 0 ∨ v 0 = 1 ∨ v 0 = -1 := by
      have : -1 ≤ v 0 ∧ v 0 ≤ 1 := ⟨by nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2), sq_nonneg (v 3)],
        by nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2), sq_nonneg (v 3)]⟩
      omega
    have h1r : v 1 = 0 ∨ v 1 = 1 ∨ v 1 = -1 := by
      have : -1 ≤ v 1 ∧ v 1 ≤ 1 := ⟨by nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2), sq_nonneg (v 3)],
        by nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2), sq_nonneg (v 3)]⟩
      omega
    have h2r : v 2 = 0 ∨ v 2 = 1 ∨ v 2 = -1 := by
      have : -1 ≤ v 2 ∧ v 2 ≤ 1 := ⟨by nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2), sq_nonneg (v 3)],
        by nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2), sq_nonneg (v 3)]⟩
      omega
    have h3r : v 3 = 0 ∨ v 3 = 1 ∨ v 3 = -1 := by
      have : -1 ≤ v 3 ∧ v 3 ≤ 1 := ⟨by nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2), sq_nonneg (v 3)],
        by nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2), sq_nonneg (v 3)]⟩
      omega
    rcases h0r with hv0 | hv0 | hv0 <;> rcases h1r with hv1 | hv1 | hv1 <;>
      rcases h2r with hv2 | hv2 | hv2 <;> rcases h3r with hv3 | hv3 | hv3 <;>
      (try (rw [hv0, hv1, hv2, hv3] at hSumSq; norm_num at hSumSq)) <;>
      (ext i; fin_cases i <;> simp [lOf, bOf, boolSign, orthoUnit42, hv0, hv1, hv2, hv3, hv4, hv5])
  let σFun : Fin 4 → Fin 4 := fun k => lOf (s.1 *ᵥ orthoUnit42 k)
  let sgnFun : Fin 4 → Bool := fun k => bOf (s.1 *ᵥ orthoUnit42 k)
  have hUnitRep : ∀ k : Fin 4, s.1 *ᵥ orthoUnit42 k = fun i => boolSign (sgnFun k) * orthoUnit42 (σFun k) i :=
    fun k => hUnitClassify _ (hUnitOrth k).1 (hUnitOrth k).2.1 (hUnitOrth k).2.2
  have hInj : Function.Injective σFun := by
    intro k l hkl
    by_contra hne
    have h0 : (s.1 *ᵥ orthoUnit42 k) ⬝ᵥ (gram42 *ᵥ (s.1 *ᵥ orthoUnit42 l)) = 0 := by
      rw [hPairZ, orthoUnit42_gram]; simp [hne]
    rw [hUnitRep k, hUnitRep l] at h0
    have h1 : (fun i => boolSign (sgnFun k) * orthoUnit42 (σFun k) i) ⬝ᵥ
        (gram42 *ᵥ (fun i => boolSign (sgnFun l) * orthoUnit42 (σFun l) i)) =
        boolSign (sgnFun k) * boolSign (sgnFun l) *
          (orthoUnit42 (σFun k) ⬝ᵥ (gram42 *ᵥ orthoUnit42 (σFun l))) := by
      simp [dotProduct, Matrix.mulVec, Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      refine Finset.sum_congr rfl fun j _ => by ring
    rw [h1, hkl, orthoUnit42_gram] at h0
    simp only [↓reduceIte, mul_one] at h0
    cases hsk : sgnFun k <;> cases hsl : sgnFun l <;> simp [hsk, hsl, boolSign] at h0
  let g : SignedPerm 4 := (Equiv.ofBijective σFun (Finite.injective_iff_bijective.mp hInj), sgnFun)
  refine ⟨(h, g), ?_⟩
  have hOnQ : stabMatrixOfWB2WB4 (h, g) * qBasis42 = s.1 * qBasis42 := by
    ext i j
    have hL : (stabMatrixOfWB2WB4 (h, g) * qBasis42) i j =
        (stabMatrixOfWB2WB4 (h, g) *ᵥ (fun r => qBasis42 r j)) i := rfl
    have hR : (s.1 * qBasis42) i j = (s.1 *ᵥ (fun r => qBasis42 r j)) i := rfl
    rw [hL, hR]
    fin_cases j
    · change (stabMatrixOfWB2WB4 (h, g) *ᵥ qPlus42) i = (s.1 *ᵥ qPlus42) i
      rw [hSqp]
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, stabMatrixOfWB2WB4, qPlus42]
    · change (stabMatrixOfWB2WB4 (h, g) *ᵥ qMinus42) i = (s.1 *ᵥ qMinus42) i
      rw [hSqm]
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, stabMatrixOfWB2WB4, qMinus42]
    · change (stabMatrixOfWB2WB4 (h, g) *ᵥ orthoUnit42 0) i = (s.1 *ᵥ orthoUnit42 0) i
      rw [hUnitRep 0]
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, stabMatrixOfWB2WB4, orthoUnit42, actWB4OnUnit, g]
    · change (stabMatrixOfWB2WB4 (h, g) *ᵥ orthoUnit42 1) i = (s.1 *ᵥ orthoUnit42 1) i
      rw [hUnitRep 1]
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, stabMatrixOfWB2WB4, orthoUnit42, actWB4OnUnit, g]
    · change (stabMatrixOfWB2WB4 (h, g) *ᵥ orthoUnit42 2) i = (s.1 *ᵥ orthoUnit42 2) i
      rw [hUnitRep 2]
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, stabMatrixOfWB2WB4, orthoUnit42, actWB4OnUnit, g]
    · change (stabMatrixOfWB2WB4 (h, g) *ᵥ orthoUnit42 3) i = (s.1 *ᵥ orthoUnit42 3) i
      rw [hUnitRep 3]
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, stabMatrixOfWB2WB4, orthoUnit42, actWB4OnUnit, g]
  have hQInv : qBasis42 * qBasis42Inv = 1 := by decide
  calc
    stabMatrixOfWB2WB4 (h, g) = stabMatrixOfWB2WB4 (h, g) * (qBasis42 * qBasis42Inv) := by
      rw [hQInv, Matrix.mul_one]
    _ = (stabMatrixOfWB2WB4 (h, g) * qBasis42) * qBasis42Inv := by rw [Matrix.mul_assoc]
    _ = (s.1 * qBasis42) * qBasis42Inv := by rw [hOnQ]
    _ = s.1 * (qBasis42 * qBasis42Inv) := by rw [Matrix.mul_assoc]
    _ = s.1 := by rw [hQInv, Matrix.mul_one]

private theorem stabPStar42_bijections_and_basis_equiv :
    (∀ s : StabPStar42, s.1 * pStarBasisMat = pStarBasisMat * inducedPStarOfStab s) ∧
    (∃ e : (SignedPerm 2 × SignedPerm 4) ≃ StabPStar42,
      ∀ hg, (e hg).1 = stabMatrixOfWB2WB4 hg) ∧
    (∃ e : (ProperSignedPerm 2 × ProperSignedPerm 4) ≃ StabPStar42SOPlus,
      ∀ hg, (e hg).1.1 = stabMatrixOfWB2WB4 (hg.1.1, hg.2.1)) ∧
    (∀ B : Matrix (Fin 6) (Fin 6) ℤ,
      (Bᵀ * gramL42 * B = gramL42 ∧ preservesPStarPlaneBasis B) ↔
        ∃ s : StabPStar42, s.1 * latticeBasis42 = latticeBasis42 * B) := by
  have hFullMap : Function.Bijective
      (fun hg : SignedPerm 2 × SignedPerm 4 =>
        (⟨stabMatrixOfWB2WB4 hg, stabMatrixOfWB2WB4_props hg⟩ : StabPStar42)) := by
    refine ⟨?_, ?_⟩
    · intro hg1 hg2 hEq
      exact stabMatrixOfWB2WB4_injective (congrArg Subtype.val hEq)
    · intro s
      obtain ⟨hg, hhg⟩ := stabMatrixOfWB2WB4_surjective s
      exact ⟨hg, Subtype.ext hhg⟩
  have hIndAll : ∀ s : StabPStar42, s.1 * pStarBasisMat = pStarBasisMat * inducedPStarOfStab s := by
    intro s
    obtain ⟨hg, hhg⟩ := stabMatrixOfWB2WB4_surjective s
    have hs : s = ⟨stabMatrixOfWB2WB4 hg, stabMatrixOfWB2WB4_props hg⟩ := Subtype.ext hhg.symm
    rw [hs]
    have hdp := stabMatrixOfWB2WB4_det_and_pStar hg
    rw [hdp.2.2.2]
    exact hdp.2.1
  let toSOPlus : ProperSignedPerm 2 × ProperSignedPerm 4 → StabPStar42SOPlus := fun hg =>
    let s : StabPStar42 := ⟨stabMatrixOfWB2WB4 (hg.1.1, hg.2.1), stabMatrixOfWB2WB4_props (hg.1.1, hg.2.1)⟩
    ⟨s, by
      have hdp := stabMatrixOfWB2WB4_det_and_pStar (hg.1.1, hg.2.1)
      refine ⟨?_, ?_⟩
      · change (stabMatrixOfWB2WB4 (hg.1.1, hg.2.1)).det = 1
        rw [hdp.1, hg.1.2, hg.2.2, mul_one]
      · rw [hdp.2.2.2, hdp.2.2.1, hg.1.2]⟩
  have hSOPlusBij : Function.Bijective toSOPlus := by
    refine ⟨?_, ?_⟩
    · intro a b hEq
      have hMat : stabMatrixOfWB2WB4 (a.1.1, a.2.1) = stabMatrixOfWB2WB4 (b.1.1, b.2.1) :=
        congrArg (fun x : StabPStar42SOPlus => x.1.1) hEq
      have hPair := stabMatrixOfWB2WB4_injective hMat
      exact Prod.ext (Subtype.ext (congrArg Prod.fst hPair)) (Subtype.ext (congrArg Prod.snd hPair))
    · intro ⟨s, hsDet, hsPDet⟩
      obtain ⟨⟨h, g⟩, hhg⟩ := stabMatrixOfWB2WB4_surjective s
      have hs : s = ⟨stabMatrixOfWB2WB4 (h, g), stabMatrixOfWB2WB4_props (h, g)⟩ := Subtype.ext hhg.symm
      have hdp := stabMatrixOfWB2WB4_det_and_pStar (h, g)
      have hhDet : signedPermDet h = 1 := by
        rw [hs, hdp.2.2.2, hdp.2.2.1] at hsPDet
        exact hsPDet
      have hgDet : signedPermDet g = 1 := by
        rw [hs] at hsDet
        change (stabMatrixOfWB2WB4 (h, g)).det = 1 at hsDet
        rw [hdp.1, hhDet, one_mul] at hsDet
        exact hsDet
      refine ⟨(⟨h, hhDet⟩, ⟨g, hgDet⟩), ?_⟩
      apply Subtype.ext
      exact hs.symm
  have hBasisEquiv : ∀ B : Matrix (Fin 6) (Fin 6) ℤ,
      (Bᵀ * gramL42 * B = gramL42 ∧ preservesPStarPlaneBasis B) ↔
        ∃ s : StabPStar42, s.1 * latticeBasis42 = latticeBasis42 * B := by
    let twoInvB : Matrix (Fin 6) (Fin 6) ℤ :=
      !![2, 0,  0,  0, 0, 0;
         2, 2,  0,  0, 0, 0;
         1, 1,  1, -1, 0, 0;
         1, 1,  1,  1, 0, 0;
         0, 0,  0,  0, 2, 0;
         0, 0,  0,  0, 0, 2]
    have hB2InvR : latticeBasis42 * twoInvB = (2 : ℤ) • 1 := by decide
    have hB2InvL : twoInvB * latticeBasis42 = (2 : ℤ) • 1 := by decide
    have hGramL42 : latticeBasis42ᵀ * gram42 * latticeBasis42 = gramL42 := by decide
    have hP1B : latticeBasis42 *ᵥ pStar1InL42Basis = pStar1 := by decide
    have hP2B : latticeBasis42 *ᵥ pStar2InL42Basis = pStar2 := by decide
    let BQ : Matrix (Fin 6) (Fin 6) ℚ := latticeBasis42.map (Int.cast : ℤ → ℚ)
    let BInvQ : Matrix (Fin 6) (Fin 6) ℚ := (1 / 2 : ℚ) • twoInvB.map (Int.cast : ℤ → ℚ)
    have hBQR : BQ * BInvQ = 1 := by
      ext i j
      have hij := congrArg (Int.cast : ℤ → ℚ) (congrFun (congrFun hB2InvR i) j)
      have hL : (BQ * BInvQ) i j = (1 / 2 : ℚ) * ((latticeBasis42 * twoInvB) i j : ℚ) := by
        simp only [BQ, BInvQ, Matrix.mul_apply, Matrix.map_apply, Matrix.smul_apply, smul_eq_mul,
          Int.cast_sum, Int.cast_mul, Finset.mul_sum]
        refine Finset.sum_congr rfl fun k _ => by ring
      rw [hL, hij]
      by_cases h : i = j <;> simp [h, Matrix.one_apply]
    have hBQL : BInvQ * BQ = 1 := by
      ext i j
      have hij := congrArg (Int.cast : ℤ → ℚ) (congrFun (congrFun hB2InvL i) j)
      have hL : (BInvQ * BQ) i j = (1 / 2 : ℚ) * ((twoInvB * latticeBasis42) i j : ℚ) := by
        simp only [BQ, BInvQ, Matrix.mul_apply, Matrix.map_apply, Matrix.smul_apply, smul_eq_mul,
          Int.cast_sum, Int.cast_mul, Finset.mul_sum]
        refine Finset.sum_congr rfl fun k _ => by ring
      rw [hL, hij]
      by_cases h : i = j <;> simp [h, Matrix.one_apply]
    have hL42Iff : ∀ v : Fin 6 → ℤ, isInL42 v ↔ ∃ c : Fin 6 → ℤ, latticeBasis42 *ᵥ c = v := by
      intro v
      constructor
      · rintro ⟨m, hm⟩
        refine ⟨![v 0, v 0 + v 1, m - v 3, m, v 4, v 5], ?_⟩
        ext i; fin_cases i <;>
          (simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, latticeBasis42]; try omega)
      · rintro ⟨c, rfl⟩
        exact ⟨c 3, by simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, latticeBasis42]; ring⟩
    intro B
    constructor
    · rintro ⟨hBGram, hBPlane⟩
      let BM : Matrix (Fin 6) (Fin 6) ℚ := B.map (Int.cast : ℤ → ℚ)
      let AQ : Matrix (Fin 6) (Fin 6) ℚ := BQ * BM * BInvQ
      have hGL42Q : BQᵀ * (gram42.map (Int.cast : ℤ → ℚ)) * BQ = gramL42.map (Int.cast : ℤ → ℚ) := by
        ext i j
        have hij := congrArg (Int.cast : ℤ → ℚ) (congrFun (congrFun hGramL42 i) j)
        simpa [BQ, Matrix.mul_apply, Matrix.transpose_apply] using hij
      have hBMGramQ : BMᵀ * (gramL42.map (Int.cast : ℤ → ℚ)) * BM = gramL42.map (Int.cast : ℤ → ℚ) := by
        ext i j
        have hij := congrArg (Int.cast : ℤ → ℚ) (congrFun (congrFun hBGram i) j)
        simpa [BM, Matrix.mul_apply, Matrix.transpose_apply] using hij
      have hAQGram : AQᵀ * (gram42.map (Int.cast : ℤ → ℚ)) * AQ = gram42.map (Int.cast : ℤ → ℚ) := by
        have hG42 : gram42.map (Int.cast : ℤ → ℚ) =
            BInvQᵀ * (gramL42.map (Int.cast : ℤ → ℚ)) * BInvQ := by
          calc
            gram42.map (Int.cast : ℤ → ℚ)
                = (BQ * BInvQ)ᵀ * (gram42.map (Int.cast : ℤ → ℚ)) * (BQ * BInvQ) := by
                  rw [hBQR]; simp
            _ = BInvQᵀ * (BQᵀ * (gram42.map (Int.cast : ℤ → ℚ)) * BQ) * BInvQ := by
                  simp [Matrix.transpose_mul, Matrix.mul_assoc]
            _ = BInvQᵀ * (gramL42.map (Int.cast : ℤ → ℚ)) * BInvQ := by rw [hGL42Q]
        calc
          AQᵀ * (gram42.map (Int.cast : ℤ → ℚ)) * AQ
              = BInvQᵀ * BMᵀ * (BQᵀ * (gram42.map (Int.cast : ℤ → ℚ)) * BQ) * BM * BInvQ := by
                simp [AQ, Matrix.transpose_mul, Matrix.mul_assoc]
          _ = BInvQᵀ * (BMᵀ * (gramL42.map (Int.cast : ℤ → ℚ)) * BM) * BInvQ := by
                rw [hGL42Q]; simp [Matrix.mul_assoc]
          _ = BInvQᵀ * (gramL42.map (Int.cast : ℤ → ℚ)) * BInvQ := by rw [hBMGramQ]
          _ = gram42.map (Int.cast : ℤ → ℚ) := hG42.symm
      have hAQL42 : ∀ v : Fin 6 → ℤ, isInL42 v →
          ∃ w : Fin 6 → ℤ, isInL42 w ∧ AQ *ᵥ (fun i => (v i : ℚ)) = (fun i => (w i : ℚ)) := by
        intro v hv
        obtain ⟨c, rfl⟩ := (hL42Iff v).mp hv
        refine ⟨latticeBasis42 *ᵥ (B *ᵥ c), (hL42Iff _).mpr ⟨B *ᵥ c, rfl⟩, ?_⟩
        have hBQc : (fun i => ((latticeBasis42 *ᵥ c) i : ℚ)) = BQ *ᵥ (fun i => (c i : ℚ)) := by
          ext i; simp [BQ, Matrix.mulVec, dotProduct]
        have hAQB : AQ * BQ = BQ * BM := by
          dsimp only [AQ]; rw [Matrix.mul_assoc, hBQL, Matrix.mul_one]
        rw [hBQc, Matrix.mulVec_mulVec, hAQB, ← Matrix.mulVec_mulVec]
        ext i; simp [BQ, BM, Matrix.mulVec, dotProduct]
      have hAQPlane :
          (∃ a b : ℚ, AQ *ᵥ (fun i => (pStar1 i : ℚ)) =
            a • (fun i => (pStar1 i : ℚ)) + b • (fun i => (pStar2 i : ℚ))) ∧
          (∃ c d : ℚ, AQ *ᵥ (fun i => (pStar2 i : ℚ)) =
            c • (fun i => (pStar1 i : ℚ)) + d • (fun i => (pStar2 i : ℚ))) := by
        have hP1Q : (fun i => (pStar1 i : ℚ)) = BQ *ᵥ (fun i => (pStar1InL42Basis i : ℚ)) := by
          ext i; rw [← hP1B]; simp [BQ, Matrix.mulVec, dotProduct]
        have hP2Q : (fun i => (pStar2 i : ℚ)) = BQ *ᵥ (fun i => (pStar2InL42Basis i : ℚ)) := by
          ext i; rw [← hP2B]; simp [BQ, Matrix.mulVec, dotProduct]
        have hAQB : AQ * BQ = BQ * BM := by
          dsimp only [AQ]; rw [Matrix.mul_assoc, hBQL, Matrix.mul_one]
        rcases hBPlane with ⟨⟨a, b, h1⟩, ⟨c, d, h2⟩⟩
        refine ⟨⟨a, b, ?_⟩, ⟨c, d, ?_⟩⟩
        · rw [hP1Q, Matrix.mulVec_mulVec, hAQB, ← Matrix.mulVec_mulVec, h1,
            Matrix.mulVec_add, Matrix.mulVec_smul, Matrix.mulVec_smul, ← hP1Q, ← hP2Q]
        · rw [hP2Q, Matrix.mulVec_mulVec, hAQB, ← Matrix.mulVec_mulVec, h2,
            Matrix.mulVec_add, Matrix.mulVec_smul, Matrix.mulVec_smul, ← hP1Q, ← hP2Q]
      obtain ⟨h, _, _, hQP, _⟩ := pStar_plane_int_coords AQ hAQGram hAQL42 hAQPlane
      -- Every standard basis vector `e_j` lies in `L_{4, 2}` (`j = 4, 5`) or `q_+ + L_{4, 2}` (`j = 0..3`),
      -- so every column `AQ *ᵥ e_j` has integer coordinates!
      have hColInt : ∀ j : Fin 6, ∃ w : Fin 6 → ℤ,
          (fun i => AQ i j) = fun i => (w i : ℚ) := by
        intro j
        let ej : Fin 6 → ℤ := fun i => if i = j then 1 else 0
        have hColEq : (fun i => AQ i j) = AQ *ᵥ (fun i => (ej i : ℚ)) := by
          ext i; simp [ej, Matrix.mulVec, dotProduct]
        rw [hColEq]
        by_cases hj : isInL42 ej
        · obtain ⟨w, _, hw⟩ := hAQL42 ej hj
          exact ⟨w, hw⟩
        · have hDiffL42 : isInL42 (fun i => ej i - qPlus42 i) := by
            fin_cases j
            · exact ⟨0, by decide⟩
            · exact ⟨0, by decide⟩
            · exact ⟨0, by decide⟩
            · exact ⟨0, by decide⟩
            · exact absurd ⟨0, by decide⟩ hj
            · exact absurd ⟨0, by decide⟩ hj
          obtain ⟨w, _, hw⟩ := hAQL42 (fun i => ej i - qPlus42 i) hDiffL42
          refine ⟨fun i => actWB2OnQPlus h i + w i, ?_⟩
          have hSplit : (fun i => (ej i : ℚ)) =
              (fun i => (qPlus42 i : ℚ)) + (fun i => ((ej i - qPlus42 i : ℤ) : ℚ)) := by
            ext i; simp only [Pi.add_apply]; push_cast; ring
          rw [hSplit, Matrix.mulVec_add, hQP, hw]
          ext i; simp only [Pi.add_apply]; push_cast; ring
      let g : Matrix (Fin 6) (Fin 6) ℤ := Matrix.of fun i j => (hColInt j).choose i
      have hgMap : g.map (Int.cast : ℤ → ℚ) = AQ := by
        ext i j
        have hc := congrFun (hColInt j).choose_spec i
        simpa [g] using hc.symm
      have hgGram : gᵀ * gram42 * g = gram42 := by
        ext i j
        have hij := congrFun (congrFun hAQGram i) j
        rw [← hgMap] at hij
        have hL : ((gᵀ * gram42 * g) i j : ℚ) =
            ((g.map (Int.cast : ℤ → ℚ))ᵀ * (gram42.map (Int.cast : ℤ → ℚ)) *
              (g.map (Int.cast : ℤ → ℚ))) i j := by
          simp [Matrix.mul_apply, Matrix.transpose_apply]
        rw [← hL, Matrix.map_apply] at hij
        exact Int.cast_injective hij
      have hgL42 : ∀ v, isInL42 v → isInL42 (g *ᵥ v) := by
        intro v hv
        obtain ⟨w, hw, hEq⟩ := hAQL42 v hv
        have hgEq : g *ᵥ v = w := by
          ext i
          have hi := congrFun hEq i
          rw [← hgMap] at hi
          have hL : ((g.map (Int.cast : ℤ → ℚ)) *ᵥ (fun k => (v k : ℚ))) i = ((g *ᵥ v) i : ℚ) := by
            simp [Matrix.mulVec, dotProduct]
          rw [hL] at hi
          exact Int.cast_injective hi
        rw [hgEq]; exact hw
      have hgPlane : preservesPStarPlane g := by
        unfold preservesPStarPlane
        rw [hgMap]
        exact hAQPlane
      refine ⟨⟨g, hgGram, hgL42, hgPlane⟩, ?_⟩
      have hConjQ : (g * latticeBasis42).map (Int.cast : ℤ → ℚ) =
          (latticeBasis42 * B).map (Int.cast : ℤ → ℚ) := by
        have h1 : (g * latticeBasis42).map (Int.cast : ℤ → ℚ) = AQ * BQ := by
          ext i j; rw [← hgMap]; simp [BQ, Matrix.mul_apply]
        have h2 : (latticeBasis42 * B).map (Int.cast : ℤ → ℚ) = BQ * BM := by
          ext i j; simp [BQ, BM, Matrix.mul_apply]
        rw [h1, h2]
        dsimp only [AQ]
        rw [Matrix.mul_assoc, hBQL, Matrix.mul_one]
      ext i j
      have hij := congrFun (congrFun hConjQ i) j
      simpa using hij
    · rintro ⟨s, hConj⟩
      have hBGram : Bᵀ * gramL42 * B = gramL42 := by
        calc
          Bᵀ * gramL42 * B = Bᵀ * (latticeBasis42ᵀ * gram42 * latticeBasis42) * B := by
            rw [hGramL42]
          _ = (latticeBasis42 * B)ᵀ * gram42 * (latticeBasis42 * B) := by
            simp [Matrix.transpose_mul, Matrix.mul_assoc]
          _ = (s.1 * latticeBasis42)ᵀ * gram42 * (s.1 * latticeBasis42) := by rw [hConj]
          _ = latticeBasis42ᵀ * (s.1ᵀ * gram42 * s.1) * latticeBasis42 := by
            simp [Matrix.transpose_mul, Matrix.mul_assoc]
          _ = latticeBasis42ᵀ * gram42 * latticeBasis42 := by rw [s.2.1]
          _ = gramL42 := hGramL42
      have hBPlane : preservesPStarPlaneBasis B := by
        let BM : Matrix (Fin 6) (Fin 6) ℚ := B.map (Int.cast : ℤ → ℚ)
        let sQ : Matrix (Fin 6) (Fin 6) ℚ := s.1.map (Int.cast : ℤ → ℚ)
        have hConjQ : sQ * BQ = BQ * BM := by
          ext i j
          have hij := congrArg (Int.cast : ℤ → ℚ) (congrFun (congrFun hConj i) j)
          simpa [sQ, BQ, BM, Matrix.mul_apply] using hij
        have hP1Q : (fun i => (pStar1 i : ℚ)) = BQ *ᵥ (fun i => (pStar1InL42Basis i : ℚ)) := by
          ext i; rw [← hP1B]; simp [BQ, Matrix.mulVec, dotProduct]
        have hP2Q : (fun i => (pStar2 i : ℚ)) = BQ *ᵥ (fun i => (pStar2InL42Basis i : ℚ)) := by
          ext i; rw [← hP2B]; simp [BQ, Matrix.mulVec, dotProduct]
        rcases s.2.2.2 with ⟨⟨a, b, h1⟩, ⟨c, d, h2⟩⟩
        refine ⟨⟨a, b, ?_⟩, ⟨c, d, ?_⟩⟩
        · have hEq : BQ *ᵥ (BM *ᵥ (fun i => (pStar1InL42Basis i : ℚ))) =
              BQ *ᵥ (a • (fun i => (pStar1InL42Basis i : ℚ)) +
                b • (fun i => (pStar2InL42Basis i : ℚ))) := by
            rw [Matrix.mulVec_mulVec, ← hConjQ, ← Matrix.mulVec_mulVec, ← hP1Q, h1,
              Matrix.mulVec_add, Matrix.mulVec_smul, Matrix.mulVec_smul, ← hP1Q, ← hP2Q]
          have := congrArg (BInvQ *ᵥ ·) hEq
          simpa [BM, Matrix.mulVec_mulVec, ← Matrix.mul_assoc, hBQL] using this
        · have hEq : BQ *ᵥ (BM *ᵥ (fun i => (pStar2InL42Basis i : ℚ))) =
              BQ *ᵥ (c • (fun i => (pStar1InL42Basis i : ℚ)) +
                d • (fun i => (pStar2InL42Basis i : ℚ))) := by
            rw [Matrix.mulVec_mulVec, ← hConjQ, ← Matrix.mulVec_mulVec, ← hP2Q, h2,
              Matrix.mulVec_add, Matrix.mulVec_smul, Matrix.mulVec_smul, ← hP1Q, ← hP2Q]
          have := congrArg (BInvQ *ᵥ ·) hEq
          simpa [BM, Matrix.mulVec_mulVec, ← Matrix.mul_assoc, hBQL] using this
      exact ⟨hBGram, hBPlane⟩
  exact ⟨hIndAll, ⟨Equiv.ofBijective _ hFullMap, fun _ => rfl⟩,
    ⟨Equiv.ofBijective toSOPlus hSOPlusBij, fun _ => rfl⟩, hBasisEquiv⟩

private theorem ambient_basis_conjugations_42 :
    (∀ c : Fin 4 → ℤ,
      eichlerSiegelTv42Ambient c * latticeBasis42 = latticeBasis42 * eichlerSiegelTv42Basis c) ∧
    properInversionJPlus42 * latticeBasis42 = latticeBasis42 * properInversionJPlus42Basis := by
  refine ⟨?_, by decide⟩
  intro c
  ext i j
  fin_cases i <;> fin_cases j <;>
    (simp [Matrix.mul_apply, Fin.sum_univ_six, eichlerSiegelTv42Ambient, eichlerSiegelTv42Basis,
      latticeBasis42, d31VecOfCoords, d31HalfNorm]; try ring)

private theorem borel_tube_identities :
    (∀ z : Fin 4 → ℂ, gram42C (borelZ z) (borelZ z) = 0) ∧
    (∀ z : Fin 4 → ℂ,
      gram42C (star (borelZ z)) (borelZ z) =
        ((2 * eta4R (fun μ => (z μ).im) (fun μ => (z μ).im) : ℝ) : ℂ)) ∧
    inForwardTube zStarPoint ∧
    ((1 - Complex.I) • borelZ zStarPoint =
      fun i => ((pStar1 i : ℝ) : ℂ) + Complex.I * ((pStar2 i : ℝ) : ℂ)) ∧
    (∀ (c : Fin 4 → ℤ) (z : Fin 4 → ℂ),
      (eichlerSiegelTv42Ambient c).map (Int.cast : ℤ → ℂ) *ᵥ borelZ z =
        borelZ (fun μ => z μ + ((d31VecOfCoords c μ : ℤ) : ℂ))) ∧
    (∀ (c : Fin 4 → ℤ) (z : Fin 4 → ℂ),
      inForwardTube z → inForwardTube (fun μ => z μ + ((d31VecOfCoords c μ : ℤ) : ℂ))) ∧
    (∀ z : Fin 4 → ℂ, inForwardTube z →
      eta4C z z ≠ 0 ∧
      inForwardTube (jPlusTubeAction z) ∧
      (properInversionJPlus42.map (Int.cast : ℤ → ℂ)) *ᵥ borelZ z =
        (-(1 / 2 : ℂ) * eta4C z z) • borelZ (jPlusTubeAction z)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro z
    simp [gram42C, borelZ, eta4C]
    ring
  · intro z
    apply Complex.ext
    · simp [gram42C, borelZ, eta4C, eta4R]
      ring
    · simp [gram42C, borelZ, eta4C, eta4R]
      ring
  · simp [inForwardTube, zStarPoint, eta4R]
  · ext i
    fin_cases i <;>
      (simp [borelZ, zStarPoint, eta4C, pStar1, pStar2]
       try (apply Complex.ext <;> simp <;> ring))
  · intro c z
    ext i
    fin_cases i <;>
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, eichlerSiegelTv42Ambient,
        d31VecOfCoords, d31HalfNorm, borelZ, eta4C]
    ring
  · intro c z hz
    simpa [inForwardTube, eta4R] using hz
  · intro z ⟨hy0, hyEta⟩
    set x0 := (z 0).re; set x1 := (z 1).re; set x2 := (z 2).re; set x3 := (z 3).re
    set y0 := (z 0).im; set y1 := (z 1).im; set y2 := (z 2).im; set y3 := (z 3).im
    have hYPos : 0 < y0 ^ 2 - y1 ^ 2 - y2 ^ 2 - y3 ^ 2 := by
      simp only [eta4R] at hyEta
      linarith
    have hEtaRe : (eta4C z z).re = (-x0 ^ 2 + x1 ^ 2 + x2 ^ 2 + x3 ^ 2) -
        (-y0 ^ 2 + y1 ^ 2 + y2 ^ 2 + y3 ^ 2) := by
      simp [eta4C, x0, x1, x2, x3, y0, y1, y2, y3]
      ring
    have hEtaIm : (eta4C z z).im = 2 * (-x0 * y0 + x1 * y1 + x2 * y2 + x3 * y3) := by
      simp [eta4C, x0, x1, x2, x3, y0, y1, y2, y3]
      ring
    have hEtaNe : eta4C z z ≠ 0 := by
      intro h0
      have hre : (eta4C z z).re = 0 := by rw [h0]; simp
      have him : (eta4C z z).im = 0 := by rw [h0]; simp
      rw [hEtaRe] at hre
      rw [hEtaIm] at him
      have hxy : x0 * y0 = x1 * y1 + x2 * y2 + x3 * y3 := by linarith
      have hIdent :
          y0 ^ 2 * (-x0 ^ 2 + x1 ^ 2 + x2 ^ 2 + x3 ^ 2) =
            (y0 ^ 2 - y1 ^ 2 - y2 ^ 2 - y3 ^ 2) * (x1 ^ 2 + x2 ^ 2 + x3 ^ 2) +
            (x1 * y2 - x2 * y1) ^ 2 + (x1 * y3 - x3 * y1) ^ 2 + (x2 * y3 - x3 * y2) ^ 2 +
            ((x1 * y1 + x2 * y2 + x3 * y3) ^ 2 - (x0 * y0) ^ 2) := by
        ring
      have hsqeq : (x1 * y1 + x2 * y2 + x3 * y3) ^ 2 - (x0 * y0) ^ 2 = 0 := by
        rw [hxy]; ring
      rw [hsqeq, add_zero] at hIdent
      have hLHSNonneg : 0 ≤ y0 ^ 2 * (-x0 ^ 2 + x1 ^ 2 + x2 ^ 2 + x3 ^ 2) := by
        rw [hIdent]
        have h1 : 0 ≤ (y0 ^ 2 - y1 ^ 2 - y2 ^ 2 - y3 ^ 2) * (x1 ^ 2 + x2 ^ 2 + x3 ^ 2) := by
          positivity
        nlinarith [sq_nonneg (x1 * y2 - x2 * y1), sq_nonneg (x1 * y3 - x3 * y1),
          sq_nonneg (x2 * y3 - x3 * y2)]
      have hEtaXNeg : -x0 ^ 2 + x1 ^ 2 + x2 ^ 2 + x3 ^ 2 < 0 := by linarith
      have hNeg : y0 ^ 2 * (-x0 ^ 2 + x1 ^ 2 + x2 ^ 2 + x3 ^ 2) < 0 :=
        mul_neg_of_pos_of_neg (sq_pos_of_pos hy0) hEtaXNeg
      linarith
    have hEtaJ : eta4C (jPlusTubeAction z) (jPlusTubeAction z) = 4 / eta4C z z := by
      have hj0 : jPlusTubeAction z 0 = 2 / eta4C z z * z 0 := by simp [jPlusTubeAction]
      have hj1 : jPlusTubeAction z 1 = -(2 / eta4C z z) * z 1 := by simp [jPlusTubeAction]
      have hj2 : jPlusTubeAction z 2 = -(2 / eta4C z z) * z 2 := by simp [jPlusTubeAction]
      have hj3 : jPlusTubeAction z 3 = -(2 / eta4C z z) * z 3 := by simp [jPlusTubeAction]
      have hL : eta4C (jPlusTubeAction z) (jPlusTubeAction z) =
          -(jPlusTubeAction z 0 * jPlusTubeAction z 0) +
          jPlusTubeAction z 1 * jPlusTubeAction z 1 +
          jPlusTubeAction z 2 * jPlusTubeAction z 2 +
          jPlusTubeAction z 3 * jPlusTubeAction z 3 := by
        unfold eta4C; ring
      have hZ : -(z 0 * z 0) + z 1 * z 1 + z 2 * z 2 + z 3 * z 3 = eta4C z z := by
        unfold eta4C; ring
      rw [hL, hj0, hj1, hj2, hj3]
      calc
        -(2 / eta4C z z * z 0 * (2 / eta4C z z * z 0)) +
            -(2 / eta4C z z) * z 1 * (-(2 / eta4C z z) * z 1) +
            -(2 / eta4C z z) * z 2 * (-(2 / eta4C z z) * z 2) +
            -(2 / eta4C z z) * z 3 * (-(2 / eta4C z z) * z 3)
            = 4 * (-(z 0 * z 0) + z 1 * z 1 + z 2 * z 2 + z 3 * z 3) / (eta4C z z) ^ 2 := by
              ring
        _ = 4 * eta4C z z / (eta4C z z) ^ 2 := by rw [hZ]
        _ = 4 / eta4C z z := by field_simp [hEtaNe]
    have hProj :
        (properInversionJPlus42.map (Int.cast : ℤ → ℂ)) *ᵥ borelZ z =
          (-(1 / 2 : ℂ) * eta4C z z) • borelZ (jPlusTubeAction z) := by
      ext i
      fin_cases i
      · simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, properInversionJPlus42, borelZ,
          jPlusTubeAction]
        field_simp [hEtaNe]
      · simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, properInversionJPlus42, borelZ,
          jPlusTubeAction]
        field_simp [hEtaNe]
      · simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, properInversionJPlus42, borelZ,
          jPlusTubeAction]
        field_simp [hEtaNe]
      · simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, properInversionJPlus42, borelZ,
          jPlusTubeAction]
        field_simp [hEtaNe]
      · simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, properInversionJPlus42, borelZ, hEtaJ]
        field_simp [hEtaNe]
        norm_num
      · simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, properInversionJPlus42, borelZ]
    have hy0Prime : 0 < (jPlusTubeAction z 0).im := by
      have hNormPos : 0 < Complex.normSq (eta4C z z) := Complex.normSq_pos.mpr hEtaNe
      have hImEq : (jPlusTubeAction z 0).im =
          2 * (y0 * (eta4C z z).re - x0 * (eta4C z z).im) / Complex.normSq (eta4C z z) := by
        simp [jPlusTubeAction, Complex.div_im, Complex.div_re, x0, y0]
        field_simp [hNormPos.ne']
        ring
      rw [hImEq]
      refine div_pos ?_ hNormPos
      have hNumSOS :
          y0 * (y0 * (eta4C z z).re - x0 * (eta4C z z).im) =
            (y0 * x0 - (x1 * y1 + x2 * y2 + x3 * y3)) ^ 2 +
            (x1 * y2 - x2 * y1) ^ 2 + (x1 * y3 - x3 * y1) ^ 2 + (x2 * y3 - x3 * y2) ^ 2 +
            (y0 ^ 2 - y1 ^ 2 - y2 ^ 2 - y3 ^ 2) * (x1 ^ 2 + x2 ^ 2 + x3 ^ 2) +
            y0 ^ 2 * (y0 ^ 2 - y1 ^ 2 - y2 ^ 2 - y3 ^ 2) := by
        rw [hEtaRe, hEtaIm]
        ring
      have hLastPos : 0 < y0 ^ 2 * (y0 ^ 2 - y1 ^ 2 - y2 ^ 2 - y3 ^ 2) :=
        mul_pos (sq_pos_of_pos hy0) hYPos
      have hMidNN : 0 ≤ (y0 ^ 2 - y1 ^ 2 - y2 ^ 2 - y3 ^ 2) * (x1 ^ 2 + x2 ^ 2 + x3 ^ 2) := by
        positivity
      have hProdPos : 0 < y0 * (y0 * (eta4C z z).re - x0 * (eta4C z z).im) := by
        rw [hNumSOS]
        have hsq1 := sq_nonneg (y0 * x0 - (x1 * y1 + x2 * y2 + x3 * y3))
        have hsq2 := sq_nonneg (x1 * y2 - x2 * y1)
        have hsq3 := sq_nonneg (x1 * y3 - x3 * y1)
        have hsq4 := sq_nonneg (x2 * y3 - x3 * y2)
        linarith
      have hFacPos : 0 < y0 * (eta4C z z).re - x0 * (eta4C z z).im :=
        pos_of_mul_pos_right hProdPos hy0.le
      linarith
    have hyEtaPrime : eta4R (fun μ => (jPlusTubeAction z μ).im)
        (fun μ => (jPlusTubeAction z μ).im) < 0 := by
      have hJPres : ∀ a b : Fin 6 → ℂ,
          gram42C ((properInversionJPlus42.map (Int.cast : ℤ → ℂ)) *ᵥ a)
                  ((properInversionJPlus42.map (Int.cast : ℤ → ℂ)) *ᵥ b) = gram42C a b := by
        intro a b
        simp [gram42C, Matrix.mulVec, dotProduct, Fin.sum_univ_six, properInversionJPlus42]
        ring
      have hHerm : ∀ w : Fin 4 → ℂ,
          gram42C (star (borelZ w)) (borelZ w) =
            ((2 * eta4R (fun μ => (w μ).im) (fun μ => (w μ).im) : ℝ) : ℂ) := by
        intro w
        apply Complex.ext
        · simp [gram42C, borelZ, eta4C, eta4R]
          ring
        · simp [gram42C, borelZ, eta4C, eta4R]
          ring
      set q : ℂ := -(1 / 2 : ℂ) * eta4C z z
      have hqNe : q ≠ 0 := mul_ne_zero (by norm_num) hEtaNe
      have hStarJ : star ((properInversionJPlus42.map (Int.cast : ℤ → ℂ)) *ᵥ borelZ z) =
          (properInversionJPlus42.map (Int.cast : ℤ → ℂ)) *ᵥ star (borelZ z) := by
        ext i
        fin_cases i <;>
          simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, properInversionJPlus42,
            Pi.star_apply]
      have hScale : gram42C (star (q • borelZ (jPlusTubeAction z))) (q • borelZ (jPlusTubeAction z)) =
          (star q * q) * gram42C (star (borelZ (jPlusTubeAction z))) (borelZ (jPlusTubeAction z)) := by
        simp only [gram42C, Pi.star_apply, Pi.smul_apply, smul_eq_mul, star_mul']
        ring
      have hEqC :
          ((2 * eta4R (fun μ => (z μ).im) (fun μ => (z μ).im) : ℝ) : ℂ) =
            (star q * q) *
              ((2 * eta4R (fun μ => (jPlusTubeAction z μ).im)
                (fun μ => (jPlusTubeAction z μ).im) : ℝ) : ℂ) := by
        calc
          ((2 * eta4R (fun μ => (z μ).im) (fun μ => (z μ).im) : ℝ) : ℂ)
              = gram42C (star (borelZ z)) (borelZ z) := (hHerm z).symm
          _ = gram42C ((properInversionJPlus42.map (Int.cast : ℤ → ℂ)) *ᵥ star (borelZ z))
                      ((properInversionJPlus42.map (Int.cast : ℤ → ℂ)) *ᵥ borelZ z) :=
                (hJPres _ _).symm
          _ = gram42C (star ((properInversionJPlus42.map (Int.cast : ℤ → ℂ)) *ᵥ borelZ z))
                      ((properInversionJPlus42.map (Int.cast : ℤ → ℂ)) *ᵥ borelZ z) := by
                rw [hStarJ]
          _ = gram42C (star (q • borelZ (jPlusTubeAction z))) (q • borelZ (jPlusTubeAction z)) := by
                rw [hProj]
          _ = (star q * q) * gram42C (star (borelZ (jPlusTubeAction z)))
                (borelZ (jPlusTubeAction z)) := hScale
          _ = (star q * q) *
                ((2 * eta4R (fun μ => (jPlusTubeAction z μ).im)
                  (fun μ => (jPlusTubeAction z μ).im) : ℝ) : ℂ) := by
                rw [hHerm]
      have hqNorm : star q * q = ((Complex.normSq q : ℝ) : ℂ) := by
        apply Complex.ext <;> simp [Complex.normSq_apply]
        ring
      rw [hqNorm] at hEqC
      have hReEq := congrArg Complex.re hEqC
      simp only [Complex.ofReal_re, Complex.mul_re, Complex.ofReal_im, zero_mul, sub_zero] at hReEq
      have hqPos : 0 < Complex.normSq q := Complex.normSq_pos.mpr hqNe
      by_contra hNotNeg
      push Not at hNotNeg
      have hRHSNonneg : 0 ≤ Complex.normSq q * (2 * eta4R (fun μ => (jPlusTubeAction z μ).im)
          (fun μ => (jPlusTubeAction z μ).im)) := mul_nonneg hqPos.le (by linarith)
      linarith
    exact ⟨hEtaNe, ⟨hy0Prime, hyEtaPrime⟩, hProj⟩

private theorem gramL52_det_even_sig :
    latticeBasis52ᵀ * gram52Ambient * latticeBasis52 = gramL52 ∧
    latticeBasis42ᵀ * gram42 * latticeBasis42 = gramL42 ∧
    gramL52.det = 8 ∧
    (∀ i : Fin 7, Even (gramL52 i i)) ∧
    gramL42.det = 4 ∧
    gramV6.det = -4 ∧
    gramD3PlusU.det = -4 ∧
    gramWickPlane.det = -8 := by
  have hDet52 : gramL52.det = 8 := by
    let Uminus2 : Matrix (Fin 3) (Fin 3) ℤ := !![0, 1, 0; 1, 0, 0; 0, 0, -2]
    let e : Fin 4 ⊕ Fin 3 ≃ Fin 7 := finSumFinEquiv
    have hReindex : Matrix.reindex e e (Matrix.fromBlocks gramD4 0 0 Uminus2) = gramL52 := by
      ext i j; fin_cases i <;> fin_cases j <;> decide
    have hDetD4 : gramD4.det = 4 := by decide
    have hDetU : Uminus2.det = 2 := by decide
    rw [← hReindex, Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, hDetD4, hDetU]
    norm_num
  have hEven52 : ∀ i : Fin 7, Even (gramL52 i i) := by
    intro i
    fin_cases i
    · exact ⟨1, by decide⟩
    · exact ⟨1, by decide⟩
    · exact ⟨1, by decide⟩
    · exact ⟨1, by decide⟩
    · exact ⟨0, by decide⟩
    · exact ⟨0, by decide⟩
    · exact ⟨-1, by decide⟩
  have hDet42 : gramL42.det = 4 := by
    let gramD31 : Matrix (Fin 4) (Fin 4) ℤ :=
      !![ 0, -1,  0,  0;
         -1,  2, -1, -1;
          0, -1,  2,  0;
          0, -1,  0,  2]
    let U1 : Matrix (Fin 2) (Fin 2) ℤ := !![0, 1; 1, 0]
    let e : Fin 4 ⊕ Fin 2 ≃ Fin 6 := finSumFinEquiv
    have hReindex : Matrix.reindex e e (Matrix.fromBlocks gramD31 0 0 U1) = gramL42 := by
      ext i j; fin_cases i <;> fin_cases j <;> decide
    have hDetD31 : gramD31.det = -4 := by decide
    have hDetU1 : U1.det = -1 := by decide
    rw [← hReindex, Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, hDetD31, hDetU1]
    norm_num
  have hDetV6 : gramV6.det = -4 := by
    let P : Matrix (Fin 6) (Fin 6) ℤ :=
      !![1, 1, 1, 1, 2, 2;
         0, 2, 2, 2, 4, 4;
         0, 0, 3, 3, 6, 6;
         0, 0, 0, 4, 8, 8;
         0, 0, 0, 0, 5, 5;
         0, 0, 0, 0, 0, 2]
    have hCong : Pᵀ * gramV6 * P = Matrix.diagonal ![2, 6, 12, 20, 20, -4] := by decide
    have hDetP : P.det = 240 := by
      rw [Matrix.det_of_isUpperTriangular]
      · decide
      · intro i j hij; fin_cases i <;> fin_cases j <;> simp [P] at hij ⊢
    have hD := congrArg Matrix.det hCong
    rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_transpose, hDetP, Matrix.det_diagonal] at hD
    have hProd : (∏ i : Fin 6, (![2, 6, 12, 20, 20, -4] : Fin 6 → ℤ) i) = -230400 := by decide
    rw [hProd] at hD
    omega
  have hDetD3U : gramD3PlusU.det = -4 := by
    let gramD3 : Matrix (Fin 3) (Fin 3) ℤ := !![2, -1, -1; -1, 2, 0; -1, 0, 2]
    let U1 : Matrix (Fin 2) (Fin 2) ℤ := !![0, 1; 1, 0]
    let e : Fin 3 ⊕ Fin 2 ≃ Fin 5 := finSumFinEquiv
    have hReindex : Matrix.reindex e e (Matrix.fromBlocks gramD3 0 0 U1) = gramD3PlusU := by
      ext i j; fin_cases i <;> fin_cases j <;> decide
    have hDetD3 : gramD3.det = 4 := by decide
    have hDetU1 : U1.det = -1 := by decide
    rw [← hReindex, Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, hDetD3, hDetU1]
    norm_num
  have hDetWick : gramWickPlane.det = -8 := by decide
  exact ⟨by decide, by decide, hDet52, hEven52, hDet42, hDetV6, hDetD3U, hDetWick⟩

private theorem l52_splitting1_euclidean_33343 :
    vecES52Basis ⬝ᵥ (gramL52 *ᵥ vecES52Basis) = -2 ∧
    embed51In52Basisᵀ *ᵥ (gramL52 *ᵥ vecES52Basis) = 0 ∧
    embed51In52Basisᵀ * gramL52 * embed51In52Basis = gramV6 ∧
    directSum51Mat * directSum51Inv = 1 ∧
    directSum51Inv * directSum51Mat = 1 ∧
    (∀ k : Fin 6,
      (liftedCoxeter33343Gen k)ᵀ * gramL52 * liftedCoxeter33343Gen k = gramL52 ∧
      liftedCoxeter33343Gen k * liftedCoxeter33343Gen k = 1 ∧
      (liftedCoxeter33343Gen k).det = -1 ∧
      liftedCoxeter33343Gen k *ᵥ vecES52Basis = vecES52Basis ∧
      liftedCoxeter33343Gen k * embed51In52Basis = embed51In52Basis * coxeter33343Gen k) ∧
    (∀ i j : Fin 6,
      (liftedCoxeter33343Gen i * liftedCoxeter33343Gen j) ^ coxeterOrder33343 i j = 1 ∧
      ∀ m : ℕ, 0 < m → m < coxeterOrder33343 i j →
        (liftedCoxeter33343Gen i * liftedCoxeter33343Gen j) ^ m ≠ 1) := by
  have hGen : ∀ k : Fin 6,
      (liftedCoxeter33343Gen k)ᵀ * gramL52 * liftedCoxeter33343Gen k = gramL52 ∧
      liftedCoxeter33343Gen k * liftedCoxeter33343Gen k = 1 ∧
      (liftedCoxeter33343Gen k).det = -1 ∧
      liftedCoxeter33343Gen k *ᵥ vecES52Basis = vecES52Basis ∧
      liftedCoxeter33343Gen k * embed51In52Basis = embed51In52Basis * coxeter33343Gen k := by
    intro k
    have hDet : (liftedCoxeter33343Gen k).det = -1 := by
      unfold liftedCoxeter33343Gen
      rw [det_one_sub_vecMulVec]
      fin_cases k <;> decide
    fin_cases k
    · exact ⟨by decide, by decide, hDet, by decide, by decide⟩
    · exact ⟨by decide, by decide, hDet, by decide, by decide⟩
    · exact ⟨by decide, by decide, hDet, by decide, by decide⟩
    · exact ⟨by decide, by decide, hDet, by decide, by decide⟩
    · exact ⟨by decide, by decide, hDet, by decide, by decide⟩
    · exact ⟨by decide, by decide, hDet, by decide, by decide⟩
  have hBraidLT : ∀ i j : Fin 6, i < j →
      (liftedCoxeter33343Gen i * liftedCoxeter33343Gen j) ^ coxeterOrder33343 i j = 1 ∧
      ∀ m : ℕ, 0 < m → m < coxeterOrder33343 i j →
        (liftedCoxeter33343Gen i * liftedCoxeter33343Gen j) ^ m ≠ 1 := by
    intro i j hij
    fin_cases i <;> fin_cases j <;>
      first
      | exact absurd hij (by decide)
      | (refine ⟨by decide, fun m hm0 hmlt => ?_⟩; dsimp [coxeterOrder33343] at hmlt; interval_cases m <;> decide)
  have hInvPow : ∀ (A B : Matrix (Fin 7) (Fin 7) ℤ) (m : ℕ),
      A * B = 1 → B * A = 1 → (A ^ m = 1 ↔ B ^ m = 1) := by
    intro A B m hAB hBA
    have hProd : A ^ m * B ^ m = 1 := by
      induction m with
      | zero => simp
      | succ k ih =>
        calc
          A ^ (k + 1) * B ^ (k + 1) = A ^ k * (A * B) * B ^ k := by
            rw [pow_succ, pow_succ']; simp [Matrix.mul_assoc]
          _ = A ^ k * B ^ k := by rw [hAB, Matrix.mul_one]
          _ = 1 := ih
    constructor <;> intro h
    · rw [h, Matrix.one_mul] at hProd; exact hProd
    · rw [h, Matrix.mul_one] at hProd; exact hProd
  refine ⟨by decide, by decide, by decide, by decide, by decide, hGen, ?_⟩
  intro i j
  rcases lt_trichotomy i j with hij | rfl | hji
  · exact hBraidLT i j hij
  · have hOrd : coxeterOrder33343 i i = 1 := by simp [coxeterOrder33343]
    rw [hOrd, pow_one]
    exact ⟨(hGen i).2.1, fun m hm0 hmlt => by omega⟩
  · have hOrdEq : coxeterOrder33343 i j = coxeterOrder33343 j i := by
      fin_cases i <;> fin_cases j <;> decide
    have hAB : (liftedCoxeter33343Gen i * liftedCoxeter33343Gen j) *
        (liftedCoxeter33343Gen j * liftedCoxeter33343Gen i) = 1 := by
      calc
        _ = liftedCoxeter33343Gen i * (liftedCoxeter33343Gen j * liftedCoxeter33343Gen j) *
              liftedCoxeter33343Gen i := by simp [Matrix.mul_assoc]
        _ = liftedCoxeter33343Gen i * liftedCoxeter33343Gen i := by rw [(hGen j).2.1, Matrix.mul_one]
        _ = 1 := (hGen i).2.1
    have hBA : (liftedCoxeter33343Gen j * liftedCoxeter33343Gen i) *
        (liftedCoxeter33343Gen i * liftedCoxeter33343Gen j) = 1 := by
      calc
        _ = liftedCoxeter33343Gen j * (liftedCoxeter33343Gen i * liftedCoxeter33343Gen i) *
              liftedCoxeter33343Gen j := by simp [Matrix.mul_assoc]
        _ = liftedCoxeter33343Gen j * liftedCoxeter33343Gen j := by rw [(hGen i).2.1, Matrix.mul_one]
        _ = 1 := (hGen j).2.1
    have hSwap := hBraidLT j i hji
    rw [hOrdEq]
    exact ⟨(hInvPow _ _ _ hAB hBA).mpr hSwap.1,
      fun m hm0 hmlt hEq => hSwap.2 m hm0 hmlt ((hInvPow _ _ _ hAB hBA).mp hEq)⟩

private theorem lift42To52_preserves_all (A : Matrix (Fin 6) (Fin 6) ℤ)
    (hA : Aᵀ * gramL42 * A = gramL42) :
    (lift42To52 A)ᵀ * gramL52 * lift42To52 A = gramL52 ∧
    lift42To52 A *ᵥ vecVPlus52Basis = vecVPlus52Basis ∧
    (lift42To52 A).trace = A.trace + 1 := by
  have hInvL : directSum42Inv * directSum42Mat = 1 := by decide
  have hInvR : directSum42Mat * directSum42Inv = 1 := by decide
  let blk : Matrix (Fin 7) (Fin 7) ℤ :=
    Matrix.of fun i j =>
      if hi : i.val < 6 then
        if hj : j.val < 6 then A ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
      else if j.val = 6 then 1 else 0
  let Gblk : Matrix (Fin 7) (Fin 7) ℤ :=
    Matrix.of fun i j =>
      if hi : i.val < 6 then
        if hj : j.val < 6 then gramL42 ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
      else if j.val = 6 then 2 else 0
  have hDiagG : directSum42Matᵀ * gramL52 * directSum42Mat = Gblk := by decide
  have hBlkGram : blkᵀ * Gblk * blk = Gblk := by
    ext i j
    by_cases hi : i.val < 6 <;> by_cases hj : j.val < 6
    · have hij := congrFun (congrFun hA ⟨i.val, hi⟩) ⟨j.val, hj⟩
      have hL : (blkᵀ * Gblk * blk) i j = (Aᵀ * gramL42 * A) ⟨i.val, hi⟩ ⟨j.val, hj⟩ := by
        simp only [Matrix.mul_apply, Matrix.transpose_apply, blk, Gblk, Matrix.of_apply,
          Fin.sum_univ_seven, Fin.sum_univ_six, hi, hj, ↓reduceDIte]
        fin_cases i <;> fin_cases j <;> simp at hi hj ⊢
      rw [hL, hij]
      simp [Gblk, hi, hj]
    · have hj6 : j = 6 := by omega
      subst hj6
      simp only [Matrix.mul_apply, Matrix.transpose_apply, blk, Gblk, Matrix.of_apply,
        Fin.sum_univ_seven, hi, ↓reduceDIte]
      fin_cases i <;> simp at hi ⊢
    · have hi6 : i = 6 := by omega
      subst hi6
      simp only [Matrix.mul_apply, Matrix.transpose_apply, blk, Gblk, Matrix.of_apply,
        Fin.sum_univ_seven, hj, ↓reduceDIte]
      fin_cases j <;> simp at hj ⊢
    · have hi6 : i = 6 := by omega
      have hj6 : j = 6 := by omega
      subst hi6; subst hj6
      simp [Matrix.mul_apply, Matrix.transpose_apply, blk, Gblk, Fin.sum_univ_seven]
  have hGram52FromBlk : gramL52 = directSum42Invᵀ * Gblk * directSum42Inv := by
    calc
      gramL52 = 1ᵀ * gramL52 * 1 := by simp
      _ = (directSum42Mat * directSum42Inv)ᵀ * gramL52 * (directSum42Mat * directSum42Inv) := by
        rw [hInvR]
      _ = directSum42Invᵀ * (directSum42Matᵀ * gramL52 * directSum42Mat) * directSum42Inv := by
        simp [Matrix.transpose_mul, Matrix.mul_assoc]
      _ = directSum42Invᵀ * Gblk * directSum42Inv := by rw [hDiagG]
  have hPres : (lift42To52 A)ᵀ * gramL52 * lift42To52 A = gramL52 := by
    change (directSum42Mat * blk * directSum42Inv)ᵀ * gramL52 *
        (directSum42Mat * blk * directSum42Inv) = gramL52
    calc
      (directSum42Mat * blk * directSum42Inv)ᵀ * gramL52 *
          (directSum42Mat * blk * directSum42Inv)
          = directSum42Invᵀ * blkᵀ * (directSum42Matᵀ * gramL52 * directSum42Mat) *
              blk * directSum42Inv := by
            simp [Matrix.transpose_mul, Matrix.mul_assoc]
      _ = directSum42Invᵀ * (blkᵀ * Gblk * blk) * directSum42Inv := by
            rw [hDiagG]; simp [Matrix.mul_assoc]
      _ = directSum42Invᵀ * Gblk * directSum42Inv := by rw [hBlkGram]
      _ = gramL52 := hGram52FromBlk.symm
  have hFixVPlus : lift42To52 A *ᵥ vecVPlus52Basis = vecVPlus52Basis := by
    have hV6 : directSum42Inv *ᵥ vecVPlus52Basis = ![0, 0, 0, 0, 0, 0, 1] := by decide
    have hBlkE6 : blk *ᵥ ![0, 0, 0, 0, 0, 0, 1] = ![0, 0, 0, 0, 0, 0, 1] := by
      ext i
      fin_cases i <;> simp [blk, Matrix.mulVec, dotProduct, Fin.sum_univ_seven]
    have hP6 : directSum42Mat *ᵥ ![0, 0, 0, 0, 0, 0, 1] = vecVPlus52Basis := by decide
    change (directSum42Mat * blk * directSum42Inv) *ᵥ vecVPlus52Basis = vecVPlus52Basis
    rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, hV6, hBlkE6, hP6]
  have hTrace : (lift42To52 A).trace = A.trace + 1 := by
    change (directSum42Mat * blk * directSum42Inv).trace = A.trace + 1
    rw [Matrix.trace_mul_cycle, hInvL, Matrix.one_mul]
    simp [Matrix.trace, Matrix.diag, blk, Fin.sum_univ_seven, Fin.sum_univ_six]
  exact ⟨hPres, hFixVPlus, hTrace⟩

private theorem l52_splitting2_lorentzian_42 :
    vecVPlus52Basis ⬝ᵥ (gramL52 *ᵥ vecVPlus52Basis) = 2 ∧
    embed42In52Basisᵀ *ᵥ (gramL52 *ᵥ vecVPlus52Basis) = 0 ∧
    embed42In52Basisᵀ * gramL52 * embed42In52Basis = gramL42 ∧
    directSum42Mat * directSum42Inv = 1 ∧
    directSum42Inv * directSum42Mat = 1 ∧
    (∀ c : Fin 4 → ℤ,
      (lift42To52 (eichlerSiegelTv42Basis c))ᵀ * gramL52 * lift42To52 (eichlerSiegelTv42Basis c) = gramL52 ∧
      lift42To52 (eichlerSiegelTv42Basis c) *ᵥ vecVPlus52Basis = vecVPlus52Basis) ∧
    ((lift42To52 boostXY42Basis)ᵀ * gramL52 * lift42To52 boostXY42Basis = gramL52 ∧
      lift42To52 boostXY42Basis *ᵥ vecVPlus52Basis = vecVPlus52Basis) ∧
    ((lift42To52 boost11142Basis)ᵀ * gramL52 * lift42To52 boost11142Basis = gramL52 ∧
      lift42To52 boost11142Basis *ᵥ vecVPlus52Basis = vecVPlus52Basis) ∧
    ((lift42To52 properInversionJPlus42Basis)ᵀ * gramL52 * lift42To52 properInversionJPlus42Basis = gramL52 ∧
      lift42To52 properInversionJPlus42Basis *ᵥ vecVPlus52Basis = vecVPlus52Basis) ∧
    ((lift42To52 hyperbolicHv42Basis)ᵀ * gramL52 * lift42To52 hyperbolicHv42Basis = gramL52 ∧
      lift42To52 hyperbolicHv42Basis *ᵥ vecVPlus52Basis = vecVPlus52Basis ∧
      (lift42To52 hyperbolicHv42Basis).trace = 12) := by
  have hTvGram : ∀ c : Fin 4 → ℤ,
      (eichlerSiegelTv42Basis c)ᵀ * gramL42 * eichlerSiegelTv42Basis c = gramL42 := by
    intro c
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Matrix.transpose_apply, eichlerSiegelTv42Basis, d31HalfNorm,
        gramL42, Fin.sum_univ_six] <;>
      ring
  have hXY : boostXY42Basisᵀ * gramL42 * boostXY42Basis = gramL42 := by decide
  have h111 : boost11142Basisᵀ * gramL42 * boost11142Basis = gramL42 := by decide
  have hJp : properInversionJPlus42Basisᵀ * gramL42 * properInversionJPlus42Basis = gramL42 := by decide
  have hHv : hyperbolicHv42Basisᵀ * gramL42 * hyperbolicHv42Basis = gramL42 := by decide
  have hHvTr : hyperbolicHv42Basis.trace = 11 := by decide
  refine ⟨by decide, by decide, by decide, by decide, by decide, ?_, ?_, ?_, ?_, ?_⟩
  · intro c
    have h := lift42To52_preserves_all (eichlerSiegelTv42Basis c) (hTvGram c)
    exact ⟨h.1, h.2.1⟩
  · have h := lift42To52_preserves_all boostXY42Basis hXY
    exact ⟨h.1, h.2.1⟩
  · have h := lift42To52_preserves_all boost11142Basis h111
    exact ⟨h.1, h.2.1⟩
  · have h := lift42To52_preserves_all properInversionJPlus42Basis hJp
    exact ⟨h.1, h.2.1⟩
  · have h := lift42To52_preserves_all hyperbolicHv42Basis hHv
    refine ⟨h.1, h.2.1, ?_⟩
    rw [h.2.2, hHvTr]
    norm_num

private theorem wick_continuation_and_shared_d3u :
    basisD3PlusUIn52ᵀ *ᵥ (gramL52 *ᵥ vecES52Basis) = 0 ∧
    basisD3PlusUIn52ᵀ *ᵥ (gramL52 *ᵥ vecVPlus52Basis) = 0 ∧
    (∀ v : Fin 7 → ℤ,
      (v ⬝ᵥ (gramL52 *ᵥ vecES52Basis) = 0 ∧ v ⬝ᵥ (gramL52 *ᵥ vecVPlus52Basis) = 0) ↔
        ∃ c : Fin 5 → ℤ, basisD3PlusUIn52 *ᵥ c = v) ∧
    basisD3PlusUIn52ᵀ * gramL52 * basisD3PlusUIn52 = gramD3PlusU ∧
    (Matrix.of ![vecVPlus52Basis, vecES52Basis]) * gramL52 *
      (Matrix.of ![vecVPlus52Basis, vecES52Basis])ᵀ = gramWickPlane ∧
    Complex.cosh psiWick = Complex.I ∧
    Complex.sinh psiWick = Complex.I * ((Real.sqrt 2 : ℝ) : ℂ) ∧
    (∀ ψ : ℂ,
      (wickMat52C ψ)ᵀ * (gram52Ambient.map (Int.cast : ℤ → ℂ)) * wickMat52C ψ =
        gram52Ambient.map (Int.cast : ℤ → ℂ) ∧
      (wickMat52C ψ).det = 1 ∧
      wickMat52C ψ * (basisD3PlusUIn52.map (Int.cast : ℤ → ℂ)) =
        basisD3PlusUIn52.map (Int.cast : ℤ → ℂ) ∧
      wickMat52C ψ * ((latticeBasis52 * basisD3PlusUIn52).map (Int.cast : ℤ → ℂ)) =
        (latticeBasis52 * basisD3PlusUIn52).map (Int.cast : ℤ → ℂ)) ∧
    wickMat52C psiWick *ᵥ ![1, 0, 0, 0, 0, 0, 0] = Complex.I • ![1, 0, 0, 0, 0, 0, 1] ∧
    wickMat52C psiWick *ᵥ ![0, 0, 0, 0, 0, 0, 1] = Complex.I • ![2, 0, 0, 0, 0, 0, 1] ∧
    boostWick52Basisᵀ * gramL52 * boostWick52Basis = gramL52 ∧
    boostWick52Basis.trace = 11 ∧
    Real.arcosh 3 = 2 * Real.log (1 + Real.sqrt 2) := by
  have hD3UIff : ∀ v : Fin 7 → ℤ,
      (v ⬝ᵥ (gramL52 *ᵥ vecES52Basis) = 0 ∧ v ⬝ᵥ (gramL52 *ᵥ vecVPlus52Basis) = 0) ↔
        ∃ c : Fin 5 → ℤ, basisD3PlusUIn52 *ᵥ c = v := by
    intro v
    constructor
    · rintro ⟨hES, hVP⟩
      have hES' : -2 * v 6 = 0 := by
        simpa [dotProduct, Matrix.mulVec, Fin.sum_univ_seven, gramL52, vecES52Basis] using hES
      have hVP' : v 0 * 2 + -(v 6 * 2) = 0 := by
        have h1 : gramL52 *ᵥ vecVPlus52Basis = ![2, 0, 0, 0, 0, 0, -2] := by decide
        rw [h1] at hVP
        simpa [dotProduct, Fin.sum_univ_seven] using hVP
      refine ⟨![v 1, v 2, v 3, v 4, v 5], ?_⟩
      ext i
      fin_cases i <;>
        (simp [Matrix.mulVec, dotProduct, Fin.sum_univ_five, basisD3PlusUIn52]; try omega)
    · rintro ⟨c, rfl⟩
      have h1 : gramL52 *ᵥ vecES52Basis = ![0, 0, 0, 0, 0, 0, -2] := by decide
      have h2 : gramL52 *ᵥ vecVPlus52Basis = ![2, 0, 0, 0, 0, 0, -2] := by decide
      rw [h1, h2]
      constructor <;>
        simp [dotProduct, Matrix.mulVec, Fin.sum_univ_seven, Fin.sum_univ_five, basisD3PlusUIn52]
  have h1rt2Pos : 0 < 1 + Real.sqrt 2 := by positivity
  have hInvRt2 : (1 + Real.sqrt 2)⁻¹ = Real.sqrt 2 - 1 := by
    have hsq : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
    field_simp [h1rt2Pos.ne']
    nlinarith
  have hCoshR : Real.cosh (Real.log (1 + Real.sqrt 2)) = Real.sqrt 2 := by
    rw [Real.cosh_eq, Real.exp_neg, Real.exp_log h1rt2Pos, hInvRt2]
    ring
  have hSinhR : Real.sinh (Real.log (1 + Real.sqrt 2)) = 1 := by
    rw [Real.sinh_eq, Real.exp_neg, Real.exp_log h1rt2Pos, hInvRt2]
    ring
  have hCoshPsi : Complex.cosh psiWick = Complex.I := by
    unfold psiWick
    rw [Complex.cosh_add, mul_comm Complex.I _, Complex.cosh_mul_I, Complex.sinh_mul_I]
    rw [← Complex.ofReal_cosh, ← Complex.ofReal_sinh, ← Complex.ofReal_cos, ← Complex.ofReal_sin]
    rw [hCoshR, hSinhR, Real.cos_pi_div_two, Real.sin_pi_div_two]
    simp
  have hSinhPsi : Complex.sinh psiWick = Complex.I * ((Real.sqrt 2 : ℝ) : ℂ) := by
    unfold psiWick
    rw [Complex.sinh_add, mul_comm Complex.I _, Complex.cosh_mul_I, Complex.sinh_mul_I]
    rw [← Complex.ofReal_cosh, ← Complex.ofReal_sinh, ← Complex.ofReal_cos, ← Complex.ofReal_sin]
    rw [hCoshR, hSinhR, Real.cos_pi_div_two, Real.sin_pi_div_two]
    simp [mul_comm]
  have hRt2Sq : ((Real.sqrt 2 : ℝ) : ℂ) ^ 2 = 2 := by
    rw [← Complex.ofReal_pow, Real.sq_sqrt (by norm_num)]
    norm_num
  have hRt2Ne : ((Real.sqrt 2 : ℝ) : ℂ) ≠ 0 := by
    exact_mod_cast (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 2)).ne'
  have hWickPres : ∀ ψ : ℂ,
      (wickMat52C ψ)ᵀ * (gram52Ambient.map (Int.cast : ℤ → ℂ)) * wickMat52C ψ =
        gram52Ambient.map (Int.cast : ℤ → ℂ) ∧
      (wickMat52C ψ).det = 1 ∧
      wickMat52C ψ * (basisD3PlusUIn52.map (Int.cast : ℤ → ℂ)) =
        basisD3PlusUIn52.map (Int.cast : ℤ → ℂ) ∧
      wickMat52C ψ * ((latticeBasis52 * basisD3PlusUIn52).map (Int.cast : ℤ → ℂ)) =
        (latticeBasis52 * basisD3PlusUIn52).map (Int.cast : ℤ → ℂ) := by
    intro ψ
    have hId : Complex.cosh ψ ^ 2 - Complex.sinh ψ ^ 2 = 1 := Complex.cosh_sq_sub_sinh_sq ψ
    have hGram : (wickMat52C ψ)ᵀ * (gram52Ambient.map (Int.cast : ℤ → ℂ)) * wickMat52C ψ =
        gram52Ambient.map (Int.cast : ℤ → ℂ) := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        (simp [Matrix.mul_apply, Matrix.transpose_apply, wickMat52C, gram52Ambient,
          Fin.sum_univ_seven]
         try field_simp [hRt2Ne]
         try rw [hRt2Sq]
         try linear_combination hId
         try linear_combination 2 * hId
         try linear_combination -2 * hId
         try ring)
    have hDet : (wickMat52C ψ).det = 1 := by
      let W2 : Matrix (Fin 2) (Fin 2) ℂ :=
        !![Complex.cosh ψ, ((Real.sqrt 2 : ℝ) : ℂ) * Complex.sinh ψ;
           Complex.sinh ψ / ((Real.sqrt 2 : ℝ) : ℂ), Complex.cosh ψ]
      let eSwap : Fin 7 ≃ Fin 7 := Equiv.swap 1 6
      let e : Fin 2 ⊕ Fin 5 ≃ Fin 7 := finSumFinEquiv.trans eSwap
      have he0 : e.symm 0 = Sum.inl 0 := (Equiv.symm_apply_eq e).mpr (by decide)
      have he1 : e.symm 1 = Sum.inr 4 := (Equiv.symm_apply_eq e).mpr (by decide)
      have he2 : e.symm 2 = Sum.inr 0 := (Equiv.symm_apply_eq e).mpr (by decide)
      have he3 : e.symm 3 = Sum.inr 1 := (Equiv.symm_apply_eq e).mpr (by decide)
      have he4 : e.symm 4 = Sum.inr 2 := (Equiv.symm_apply_eq e).mpr (by decide)
      have he5 : e.symm 5 = Sum.inr 3 := (Equiv.symm_apply_eq e).mpr (by decide)
      have he6 : e.symm 6 = Sum.inl 1 := (Equiv.symm_apply_eq e).mpr (by decide)
      have hReindex : Matrix.reindex e e (Matrix.fromBlocks W2 0 0 (1 : Matrix (Fin 5) (Fin 5) ℂ)) =
          wickMat52C ψ := by
        ext i j
        fin_cases i <;> fin_cases j <;>
          simp [Matrix.reindex_apply, Matrix.submatrix_apply, he0, he1, he2, he3, he4, he5, he6,
            W2, wickMat52C]
      rw [← hReindex, Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, Matrix.det_one,
        mul_one, Matrix.det_fin_two]
      simp only [W2, Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one]
      have hProd : ((Real.sqrt 2 : ℝ) : ℂ) * Complex.sinh ψ *
          (Complex.sinh ψ / ((Real.sqrt 2 : ℝ) : ℂ)) = Complex.sinh ψ ^ 2 := by
        field_simp [hRt2Ne]
      rw [hProd]
      linear_combination hId
    have hFixBasis : wickMat52C ψ * (basisD3PlusUIn52.map (Int.cast : ℤ → ℂ)) =
        basisD3PlusUIn52.map (Int.cast : ℤ → ℂ) := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [Matrix.mul_apply, Fin.sum_univ_seven, wickMat52C, basisD3PlusUIn52]
    have hFixAmb : wickMat52C ψ * ((latticeBasis52 * basisD3PlusUIn52).map (Int.cast : ℤ → ℂ)) =
        (latticeBasis52 * basisD3PlusUIn52).map (Int.cast : ℤ → ℂ) := by
      have hAmb : latticeBasis52 * basisD3PlusUIn52 =
          !![0,  0, 0, 0, 0;
             1,  0, 0, 0, 0;
            -1,  1, 1, 0, 0;
             0, -1, 1, 0, 0;
             0,  0, 0, 1, 0;
             0,  0, 0, 0, 1;
             0,  0, 0, 0, 0] := by decide
      rw [hAmb]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [Matrix.mul_apply, Fin.sum_univ_seven, wickMat52C]
    exact ⟨hGram, hDet, hFixBasis, hFixAmb⟩
  have hWickEE : wickMat52C psiWick *ᵥ ![1, 0, 0, 0, 0, 0, 0] =
      Complex.I • ![1, 0, 0, 0, 0, 0, 1] := by
    ext i
    fin_cases i <;>
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_seven, wickMat52C, hCoshPsi, hSinhPsi]
  have hWickES : wickMat52C psiWick *ᵥ ![0, 0, 0, 0, 0, 0, 1] =
      Complex.I • ![2, 0, 0, 0, 0, 0, 1] := by
    ext i
    fin_cases i <;>
      (simp [Matrix.mulVec, dotProduct, Fin.sum_univ_seven, wickMat52C, hCoshPsi, hSinhPsi]
       try linear_combination Complex.I * hRt2Sq)
  have hArcosh : Real.arcosh 3 = 2 * Real.log (1 + Real.sqrt 2) := by
    have hNonneg : 0 ≤ 2 * Real.log (1 + Real.sqrt 2) := by
      have : (1 : ℝ) ≤ 1 + Real.sqrt 2 := by linarith [Real.sqrt_nonneg 2]
      exact mul_nonneg (by norm_num) (Real.log_nonneg this)
    have hCosh2 : Real.cosh (2 * Real.log (1 + Real.sqrt 2)) = 3 := by
      rw [two_mul, Real.cosh_add, hCoshR, hSinhR, Real.mul_self_sqrt (by norm_num)]
      norm_num
    rw [← hCosh2, Real.arcosh_cosh hNonneg]
  exact ⟨by decide, by decide, hD3UIff, by decide, by decide, hCoshPsi, hSinhPsi, hWickPres,
    hWickEE, hWickES, by decide, by decide, hArcosh⟩

private theorem gramL52_and_ii102_signatures :
    congL52Q.det = -24 ∧
    congL52Qᵀ * (gramL52.map (Int.cast : ℤ → ℚ)) * congL52Q = Matrix.diagonal diagSig52 ∧
    (∀ i : Fin 7, i.val < 5 → 0 < diagSig52 i) ∧
    (∀ i : Fin 7, 5 ≤ i.val → diagSig52 i < 0) ∧
    (Finset.univ.filter fun i : Fin 7 => 0 < diagSig52 i).card = 5 ∧
    (Finset.univ.filter fun i : Fin 7 => diagSig52 i < 0).card = 2 ∧
    congII102Q.det = -161280 ∧
    congII102Qᵀ * (gramII102.map (Int.cast : ℤ → ℚ)) * congII102Q = Matrix.diagonal diagSig102 ∧
    (∀ i : Fin 12, i.val < 10 → 0 < diagSig102 i) ∧
    (∀ i : Fin 12, 10 ≤ i.val → diagSig102 i < 0) ∧
    (Finset.univ.filter fun i : Fin 12 => 0 < diagSig102 i).card = 10 ∧
    (Finset.univ.filter fun i : Fin 12 => diagSig102 i < 0).card = 2 := by
  have hDet52Z : congL52Int.det = -24 := by
    let PD4 : Matrix (Fin 4) (Fin 4) ℤ :=
      !![1, 1, 1, 1;
         0, 2, 2, 2;
         0, 0, 3, 1;
         0, 0, 0, 2]
    let PU3 : Matrix (Fin 3) (Fin 3) ℤ := !![1, 1, 0; 1, -1, 0; 0, 0, 1]
    let e : Fin 4 ⊕ Fin 3 ≃ Fin 7 := finSumFinEquiv
    have hReindex : Matrix.reindex e e (Matrix.fromBlocks PD4 0 0 PU3) = congL52Int := by
      ext i j; fin_cases i <;> fin_cases j <;> decide
    have hDetD4 : PD4.det = 12 := by decide
    have hDetU3 : PU3.det = -2 := by decide
    rw [← hReindex, Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, hDetD4, hDetU3]
    norm_num
  have hDet52Q : congL52Q.det = -24 := by
    have hmap := (RingHom.map_det (Int.castRingHom ℚ) congL52Int).symm
    simpa [congL52Q, RingHom.mapMatrix_apply, hDet52Z] using hmap
  have hCong52Z : congL52Intᵀ * gramL52 * congL52Int =
      Matrix.diagonal ![2, 6, 12, 4, 2, -2, -2] := by decide
  have hCong52Q : congL52Qᵀ * (gramL52.map (Int.cast : ℤ → ℚ)) * congL52Q =
      Matrix.diagonal diagSig52 := by
    ext i j
    have hij := congrArg (Int.cast : ℤ → ℚ) (congrFun (congrFun hCong52Z i) j)
    have hL : (congL52Qᵀ * (gramL52.map (Int.cast : ℤ → ℚ)) * congL52Q) i j =
        ((congL52Intᵀ * gramL52 * congL52Int) i j : ℚ) := by
      simp [congL52Q, Matrix.mul_apply, Matrix.transpose_apply]
    rw [hL, hij]
    fin_cases i <;> fin_cases j <;> simp [diagSig52]
  have hPos52 : ∀ i : Fin 7, i.val < 5 → 0 < diagSig52 i := by
    intro i hi; fin_cases i <;> simp [diagSig52] at hi ⊢
  have hNeg52 : ∀ i : Fin 7, 5 ≤ i.val → diagSig52 i < 0 := by
    intro i hi; fin_cases i <;> simp [diagSig52] at hi ⊢
  have hDetE8P : congE8Int.det = 40320 := by
    rw [Matrix.det_of_isUpperTriangular]
    · decide
    · intro i j hij; fin_cases i <;> fin_cases j <;> simp [congE8Int] at hij ⊢
  have hDetU2P : congU2Int.det = -4 := by decide
  let U2 : Matrix (Fin 4) (Fin 4) ℤ :=
    !![0, 1, 0, 0;
       1, 0, 0, 0;
       0, 0, 0, 1;
       0, 0, 1, 0]
  let e12 : Fin 8 ⊕ Fin 4 ≃ Fin 12 := finSumFinEquiv
  have hCongReindex : Matrix.reindex e12 e12 (Matrix.fromBlocks congE8Int 0 0 congU2Int) =
      congII102Int := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hGramReindex : Matrix.reindex e12 e12 (Matrix.fromBlocks gramE8 0 0 U2) = gramII102 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hDet102Z : congII102Int.det = -161280 := by
    rw [← hCongReindex, Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, hDetE8P, hDetU2P]
    norm_num
  have hDet102Q : congII102Q.det = -161280 := by
    have hmap := (RingHom.map_det (Int.castRingHom ℚ) congII102Int).symm
    simpa [congII102Q, RingHom.mapMatrix_apply, hDet102Z] using hmap
  have hCongE8Z : congE8Intᵀ * gramE8 * congE8Int =
      Matrix.diagonal ![2, 6, 12, 20, 30, 42, 56, 8] := by decide
  have hCongU2Z : congU2Intᵀ * U2 * congU2Int = Matrix.diagonal ![2, 2, -2, -2] := by decide
  have hCong102Z : congII102Intᵀ * gramII102 * congII102Int =
      Matrix.diagonal ![2, 6, 12, 20, 30, 42, 56, 8, 2, 2, -2, -2] := by
    have hBlk :
        (Matrix.fromBlocks congE8Int 0 0 congU2Int)ᵀ *
          (Matrix.fromBlocks gramE8 0 0 U2) *
          (Matrix.fromBlocks congE8Int 0 0 congU2Int) =
        Matrix.fromBlocks (Matrix.diagonal ![2, 6, 12, 20, 30, 42, 56, 8]) 0 0
          (Matrix.diagonal ![2, 2, -2, -2]) := by
      rw [Matrix.fromBlocks_transpose, Matrix.fromBlocks_multiply, Matrix.fromBlocks_multiply]
      simp [hCongE8Z, hCongU2Z]
    have hR : Matrix.reindex e12 e12
        (Matrix.fromBlocks (Matrix.diagonal (![2, 6, 12, 20, 30, 42, 56, 8] : Fin 8 → ℤ)) 0 0
          (Matrix.diagonal (![2, 2, -2, -2] : Fin 4 → ℤ))) =
        Matrix.diagonal (![2, 6, 12, 20, 30, 42, 56, 8, 2, 2, -2, -2] : Fin 12 → ℤ) := by
      ext i j; fin_cases i <;> fin_cases j <;> decide
    have hReindexT :
        (Matrix.reindex e12 e12 (Matrix.fromBlocks congE8Int 0 0 congU2Int))ᵀ =
          Matrix.reindex e12 e12 (Matrix.fromBlocks congE8Int 0 0 congU2Int)ᵀ := rfl
    have hReindexMul : ∀ A B : Matrix (Fin 8 ⊕ Fin 4) (Fin 8 ⊕ Fin 4) ℤ,
        Matrix.reindex e12 e12 A * Matrix.reindex e12 e12 B = Matrix.reindex e12 e12 (A * B) := by
      intro A B
      ext i j
      simp only [Matrix.reindex_apply, Matrix.submatrix_apply, Matrix.mul_apply]
      exact Equiv.sum_comp e12.symm (fun k => A (e12.symm i) k * B k (e12.symm j))
    rw [← hCongReindex, ← hGramReindex, ← hR, hReindexT, hReindexMul, hReindexMul, hBlk]
  have hCong102Q : congII102Qᵀ * (gramII102.map (Int.cast : ℤ → ℚ)) * congII102Q =
      Matrix.diagonal diagSig102 := by
    ext i j
    have hij := congrArg (Int.cast : ℤ → ℚ) (congrFun (congrFun hCong102Z i) j)
    have hL : (congII102Qᵀ * (gramII102.map (Int.cast : ℤ → ℚ)) * congII102Q) i j =
        ((congII102Intᵀ * gramII102 * congII102Int) i j : ℚ) := by
      simp [congII102Q, Matrix.mul_apply, Matrix.transpose_apply]
    rw [hL, hij]
    fin_cases i <;> fin_cases j <;> simp [diagSig102]
  have hPos102 : ∀ i : Fin 12, i.val < 10 → 0 < diagSig102 i := by
    intro i hi; fin_cases i <;> simp [diagSig102] at hi ⊢
  have hNeg102 : ∀ i : Fin 12, 10 ≤ i.val → diagSig102 i < 0 := by
    intro i hi; fin_cases i <;> simp [diagSig102] at hi ⊢
  exact ⟨hDet52Q, hCong52Q, hPos52, hNeg52, by decide, by decide,
    hDet102Q, hCong102Q, hPos102, hNeg102, by decide, by decide⟩

private theorem ii102_unimodular_and_l52_primitive_embedding :
    gramII102.det = 1 ∧
    (∀ i : Fin 12, Even (gramII102 i i)) ∧
    embedL52ToII102ᵀ * gramII102 * embedL52ToII102 = gramL52 ∧
    leftInvL52InII102 * embedL52ToII102 = 1 ∧
    orthoL52InII102ᵀ * gramII102 * embedL52ToII102 = 0 ∧
    orthoL52InII102ᵀ * gramII102 * orthoL52InII102 = gramD4PlusA1 ∧
    leftInvOrthoInII102 * orthoL52InII102 = 1 ∧
    gramD4PlusA1.det = 8 := by
  have hDetE8 : gramE8.det = 1 := by
    have hCong : congE8Intᵀ * gramE8 * congE8Int =
        Matrix.diagonal ![2, 6, 12, 20, 30, 42, 56, 8] := by decide
    have hDetP : congE8Int.det = 40320 := by
      rw [Matrix.det_of_isUpperTriangular]
      · decide
      · intro i j hij; fin_cases i <;> fin_cases j <;> simp [congE8Int] at hij ⊢
    have hD := congrArg Matrix.det hCong
    rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_transpose, hDetP, Matrix.det_diagonal] at hD
    have hProd : (∏ i : Fin 8, (![2, 6, 12, 20, 30, 42, 56, 8] : Fin 8 → ℤ) i) = 1625702400 := by
      decide
    rw [hProd] at hD
    omega
  have hDetII102 : gramII102.det = 1 := by
    let U2 : Matrix (Fin 4) (Fin 4) ℤ :=
      !![0, 1, 0, 0;
         1, 0, 0, 0;
         0, 0, 0, 1;
         0, 0, 1, 0]
    let e : Fin 8 ⊕ Fin 4 ≃ Fin 12 := finSumFinEquiv
    have hReindex : Matrix.reindex e e (Matrix.fromBlocks gramE8 0 0 U2) = gramII102 := by
      ext i j
      fin_cases i <;> fin_cases j <;> decide
    have hDetU2 : U2.det = 1 := by decide
    rw [← hReindex, Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, hDetE8, hDetU2, mul_one]
  have hEven102 : ∀ i : Fin 12, Even (gramII102 i i) := by
    intro i
    fin_cases i
    · exact ⟨1, by decide⟩
    · exact ⟨1, by decide⟩
    · exact ⟨1, by decide⟩
    · exact ⟨1, by decide⟩
    · exact ⟨1, by decide⟩
    · exact ⟨1, by decide⟩
    · exact ⟨1, by decide⟩
    · exact ⟨1, by decide⟩
    · exact ⟨0, by decide⟩
    · exact ⟨0, by decide⟩
    · exact ⟨0, by decide⟩
    · exact ⟨0, by decide⟩
  have hDetD4A1 : gramD4PlusA1.det = 8 := by
    let A1 : Matrix (Fin 1) (Fin 1) ℤ := !![2]
    let e : Fin 4 ⊕ Fin 1 ≃ Fin 5 := finSumFinEquiv
    have hReindex : Matrix.reindex e e (Matrix.fromBlocks gramD4 0 0 A1) = gramD4PlusA1 := by
      ext i j; fin_cases i <;> fin_cases j <;> decide
    have hDetD4 : gramD4.det = 4 := by decide
    have hDetA1 : A1.det = 2 := by decide
    rw [← hReindex, Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, hDetD4, hDetA1]
    norm_num
  exact ⟨hDetII102, hEven102, by decide, by decide, by decide, by decide, by decide, hDetD4A1⟩

/-- **Headline Theorem 1**: Exact compact-stabilizer Forward Tube `T_+ = ℝ^{3, 1} + i V_+` inside
    pure Lorentzian `O(4, 2; ℤ)` on `L_{4, 2} = D_{3, 1} ⊕ U` (including exact `P_*^⊥ ∩ L_{4, 2} = D₄`
    equality, exact bijections `|Stab(P_*)| = 3,072` and `|Stab_{SO⁺}(P_*)| = 768` with `det = +1`
    and `det|_{P_*} = +1`, equivalence with basis-coordinate `O(L_{4, 2})`-stabilizers, and
    ambient-to-basis conjugations), simultaneous 7D `O(5, 2; ℤ)` parent lattice
    `L_{5, 2} = D₄ ⊕ U ⊕ ⟨-2⟩` holding both Euclidean `{3, 3, 3, 4, 3}` (conjugated exactly to
    `coxeter33343Gen` with sharp braid order lower bounds) and Lorentzian `L_{4, 2}` as orthogonal
    direct summands intersecting strictly along `D₃ ⊕ U`, exact `SO(1, 1; ℂ)` Wick continuation
    (`det = 1`, fixing `D₃ ⊕ U` pointwise), explicit rational congruence signatures `(5, 2)` and
    `(10, 2)`, and primitive isometric embedding into 12D even unimodular `II_{10, 2}`. -/
theorem thm_utdr_forward_tube_d4_compact_stabilizer_and_o52_simultaneous_parent :
    -- (1) Negative-definite 2-plane P_* with Gram = -2 I_2 and exact D_4 24-cell orthogonal complement
    (isInL42 pStar1 ∧ isInL42 pStar2 ∧
      pStar1 ⬝ᵥ (gram42 *ᵥ pStar1) = -2 ∧
      pStar2 ⬝ᵥ (gram42 *ᵥ pStar2) = -2 ∧
      pStar1 ⬝ᵥ (gram42 *ᵥ pStar2) = 0 ∧
      (∀ a b : ℝ, (a ≠ 0 ∨ b ≠ 0) →
        let w : Fin 6 → ℝ := fun i => a * (pStar1 i : ℝ) + b * (pStar2 i : ℝ)
        w ⬝ᵥ ((gram42.map (Int.cast : ℤ → ℝ)) *ᵥ w) < 0) ∧
      (∀ k : Fin 4, isInL42 (fun i => basisD4In42 i k)) ∧
      basisD4In42ᵀ *ᵥ (gram42 *ᵥ pStar1) = 0 ∧
      basisD4In42ᵀ *ᵥ (gram42 *ᵥ pStar2) = 0 ∧
      (∀ v : Fin 6 → ℤ,
        (isInL42 v ∧ v ⬝ᵥ (gram42 *ᵥ pStar1) = 0 ∧ v ⬝ᵥ (gram42 *ᵥ pStar2) = 0) ↔
          ∃ c : Fin 4 → ℤ, basisD4In42 *ᵥ c = v) ∧
      basisD4In42ᵀ * gram42 * basisD4In42 = gramD4 ∧
      gramD4.det = 4 ∧
      (∀ x : Fin 4 → ℝ, (∃ i, x i ≠ 0) →
        0 < x ⬝ᵥ ((gramD4.map (Int.cast : ℤ → ℝ)) *ᵥ x))) ∧
    -- (2) Compact stabilizer obstruction, exact |StabPStar42| = 3072 & true SO^+ |StabPStar42SOPlus| = 768
    --     bijections, determinant & P_*-orientation formulas, and basis-coordinate equivalence
    (dimSO 5 = 10 ∧ dimSO 4 + dimSO 2 = 7 ∧ dimSO 4 + dimSO 2 < dimSO 5 ∧
      Finite StabPStar42 ∧
      Function.Injective stabMatrixOfWB2WB4 ∧
      (∀ s : StabPStar42, ∃ hg : SignedPerm 2 × SignedPerm 4, stabMatrixOfWB2WB4 hg = s.1) ∧
      (∀ hg, (stabMatrixOfWB2WB4 hg)ᵀ * gram42 * stabMatrixOfWB2WB4 hg = gram42 ∧
        (∀ v, isInL42 v → isInL42 (stabMatrixOfWB2WB4 hg *ᵥ v)) ∧
        preservesPStarPlane (stabMatrixOfWB2WB4 hg)) ∧
      (∀ hg : SignedPerm 2 × SignedPerm 4,
        (stabMatrixOfWB2WB4 hg).det = signedPermDet hg.1 * signedPermDet hg.2 ∧
        stabMatrixOfWB2WB4 hg * pStarBasisMat = pStarBasisMat * inducedPStarMat hg.1 ∧
        (inducedPStarMat hg.1).det = signedPermDet hg.1) ∧
      (∀ s : StabPStar42, s.1 * pStarBasisMat = pStarBasisMat * inducedPStarOfStab s) ∧
      (∃ e : (SignedPerm 2 × SignedPerm 4) ≃ StabPStar42,
        ∀ hg, (e hg).1 = stabMatrixOfWB2WB4 hg) ∧
      Fintype.card (SignedPerm 2 × SignedPerm 4) = 3072 ∧
      (∀ [Fintype StabPStar42], Fintype.card StabPStar42 = 3072) ∧
      (∃ e : (ProperSignedPerm 2 × ProperSignedPerm 4) ≃ StabPStar42SOPlus,
        ∀ hg, (e hg).1.1 = stabMatrixOfWB2WB4 (hg.1.1, hg.2.1)) ∧
      Fintype.card (ProperSignedPerm 2 × ProperSignedPerm 4) = 768 ∧
      (∀ [Fintype StabPStar42SOPlus], Fintype.card StabPStar42SOPlus = 768) ∧
      (∀ B : Matrix (Fin 6) (Fin 6) ℤ,
        (Bᵀ * gramL42 * B = gramL42 ∧ preservesPStarPlaneBasis B) ↔
          ∃ s : StabPStar42, s.1 * latticeBasis42 = latticeBasis42 * B)) ∧
    -- (3) Symbolic Borel/Cayley tube embedding, z_* -> p_1 + i p_2, T_v equivariance, J_+ : T_+ -> T_+,
    --     and ambient-to-basis conjugations via latticeBasis42
    ((∀ z : Fin 4 → ℂ, gram42C (borelZ z) (borelZ z) = 0) ∧
      (∀ z : Fin 4 → ℂ, gram42C (star (borelZ z)) (borelZ z) =
        ((2 * eta4R (fun μ => (z μ).im) (fun μ => (z μ).im) : ℝ) : ℂ)) ∧
      inForwardTube zStarPoint ∧
      ((1 - Complex.I) • borelZ zStarPoint =
        fun i => ((pStar1 i : ℝ) : ℂ) + Complex.I * ((pStar2 i : ℝ) : ℂ)) ∧
      (∀ (c : Fin 4 → ℤ) (z : Fin 4 → ℂ),
        (eichlerSiegelTv42Ambient c).map (Int.cast : ℤ → ℂ) *ᵥ borelZ z =
          borelZ (fun μ => z μ + ((d31VecOfCoords c μ : ℤ) : ℂ))) ∧
      (∀ (c : Fin 4 → ℤ) (z : Fin 4 → ℂ),
        inForwardTube z → inForwardTube (fun μ => z μ + ((d31VecOfCoords c μ : ℤ) : ℂ))) ∧
      (∀ z : Fin 4 → ℂ, inForwardTube z →
        eta4C z z ≠ 0 ∧ inForwardTube (jPlusTubeAction z) ∧
        (properInversionJPlus42.map (Int.cast : ℤ → ℂ)) *ᵥ borelZ z =
          (-(1 / 2 : ℂ) * eta4C z z) • borelZ (jPlusTubeAction z)) ∧
      (∀ c : Fin 4 → ℤ,
        eichlerSiegelTv42Ambient c * latticeBasis42 = latticeBasis42 * eichlerSiegelTv42Basis c) ∧
      properInversionJPlus42 * latticeBasis42 = latticeBasis42 * properInversionJPlus42Basis) ∧
    -- (4) Single 7D O(5, 2; Z) parent L_{5, 2} with simultaneous Euclidean {3,3,3,4,3} and
    --     Lorentzian L_{4, 2} orthogonal direct sums, exact D_3 + U intersection, SO(1,1;C) Wick
    --     continuation, explicit signatures (5, 2) & (10, 2), and II_{10, 2} parent
    (latticeBasis52ᵀ * gram52Ambient * latticeBasis52 = gramL52 ∧
      latticeBasis42ᵀ * gram42 * latticeBasis42 = gramL42 ∧
      gramL52.det = 8 ∧ (∀ i : Fin 7, Even (gramL52 i i)) ∧
      congL52Q.det = -24 ∧
      congL52Qᵀ * (gramL52.map (Int.cast : ℤ → ℚ)) * congL52Q = Matrix.diagonal diagSig52 ∧
      (∀ i : Fin 7, i.val < 5 → 0 < diagSig52 i) ∧
      (∀ i : Fin 7, 5 ≤ i.val → diagSig52 i < 0) ∧
      (Finset.univ.filter fun i : Fin 7 => 0 < diagSig52 i).card = 5 ∧
      (Finset.univ.filter fun i : Fin 7 => diagSig52 i < 0).card = 2 ∧
      vecES52Basis ⬝ᵥ (gramL52 *ᵥ vecES52Basis) = -2 ∧
      embed51In52Basisᵀ *ᵥ (gramL52 *ᵥ vecES52Basis) = 0 ∧
      embed51In52Basisᵀ * gramL52 * embed51In52Basis = gramV6 ∧ gramV6.det = -4 ∧
      directSum51Mat * directSum51Inv = 1 ∧ directSum51Inv * directSum51Mat = 1 ∧
      (∀ k : Fin 6, (liftedCoxeter33343Gen k)ᵀ * gramL52 * liftedCoxeter33343Gen k = gramL52 ∧
        liftedCoxeter33343Gen k * liftedCoxeter33343Gen k = 1 ∧
        (liftedCoxeter33343Gen k).det = -1 ∧
        liftedCoxeter33343Gen k *ᵥ vecES52Basis = vecES52Basis ∧
        liftedCoxeter33343Gen k * embed51In52Basis = embed51In52Basis * coxeter33343Gen k) ∧
      (∀ i j : Fin 6,
        (liftedCoxeter33343Gen i * liftedCoxeter33343Gen j) ^ coxeterOrder33343 i j = 1 ∧
        ∀ m : ℕ, 0 < m → m < coxeterOrder33343 i j →
          (liftedCoxeter33343Gen i * liftedCoxeter33343Gen j) ^ m ≠ 1) ∧
      vecVPlus52Basis ⬝ᵥ (gramL52 *ᵥ vecVPlus52Basis) = 2 ∧
      embed42In52Basisᵀ *ᵥ (gramL52 *ᵥ vecVPlus52Basis) = 0 ∧
      embed42In52Basisᵀ * gramL52 * embed42In52Basis = gramL42 ∧ gramL42.det = 4 ∧
      directSum42Mat * directSum42Inv = 1 ∧ directSum42Inv * directSum42Mat = 1 ∧
      (∀ c : Fin 4 → ℤ,
        (lift42To52 (eichlerSiegelTv42Basis c))ᵀ * gramL52 * lift42To52 (eichlerSiegelTv42Basis c) = gramL52 ∧
        lift42To52 (eichlerSiegelTv42Basis c) *ᵥ vecVPlus52Basis = vecVPlus52Basis) ∧
      ((lift42To52 boostXY42Basis)ᵀ * gramL52 * lift42To52 boostXY42Basis = gramL52 ∧
        lift42To52 boostXY42Basis *ᵥ vecVPlus52Basis = vecVPlus52Basis) ∧
      ((lift42To52 boost11142Basis)ᵀ * gramL52 * lift42To52 boost11142Basis = gramL52 ∧
        lift42To52 boost11142Basis *ᵥ vecVPlus52Basis = vecVPlus52Basis) ∧
      ((lift42To52 properInversionJPlus42Basis)ᵀ * gramL52 * lift42To52 properInversionJPlus42Basis = gramL52 ∧
        lift42To52 properInversionJPlus42Basis *ᵥ vecVPlus52Basis = vecVPlus52Basis) ∧
      ((lift42To52 hyperbolicHv42Basis)ᵀ * gramL52 * lift42To52 hyperbolicHv42Basis = gramL52 ∧
        lift42To52 hyperbolicHv42Basis *ᵥ vecVPlus52Basis = vecVPlus52Basis ∧
        (lift42To52 hyperbolicHv42Basis).trace = 12) ∧
      basisD3PlusUIn52ᵀ *ᵥ (gramL52 *ᵥ vecES52Basis) = 0 ∧
      basisD3PlusUIn52ᵀ *ᵥ (gramL52 *ᵥ vecVPlus52Basis) = 0 ∧
      (∀ v : Fin 7 → ℤ,
        (v ⬝ᵥ (gramL52 *ᵥ vecES52Basis) = 0 ∧ v ⬝ᵥ (gramL52 *ᵥ vecVPlus52Basis) = 0) ↔
          ∃ c : Fin 5 → ℤ, basisD3PlusUIn52 *ᵥ c = v) ∧
      basisD3PlusUIn52ᵀ * gramL52 * basisD3PlusUIn52 = gramD3PlusU ∧ gramD3PlusU.det = -4 ∧
      (Matrix.of ![vecVPlus52Basis, vecES52Basis]) * gramL52 *
        (Matrix.of ![vecVPlus52Basis, vecES52Basis])ᵀ = gramWickPlane ∧
      gramWickPlane.det = -8 ∧
      Complex.cosh psiWick = Complex.I ∧
      Complex.sinh psiWick = Complex.I * ((Real.sqrt 2 : ℝ) : ℂ) ∧
      (∀ ψ : ℂ,
        (wickMat52C ψ)ᵀ * (gram52Ambient.map (Int.cast : ℤ → ℂ)) * wickMat52C ψ =
          gram52Ambient.map (Int.cast : ℤ → ℂ) ∧
        (wickMat52C ψ).det = 1 ∧
        wickMat52C ψ * (basisD3PlusUIn52.map (Int.cast : ℤ → ℂ)) =
          basisD3PlusUIn52.map (Int.cast : ℤ → ℂ) ∧
        wickMat52C ψ * ((latticeBasis52 * basisD3PlusUIn52).map (Int.cast : ℤ → ℂ)) =
          (latticeBasis52 * basisD3PlusUIn52).map (Int.cast : ℤ → ℂ)) ∧
      wickMat52C psiWick *ᵥ ![1, 0, 0, 0, 0, 0, 0] = Complex.I • ![1, 0, 0, 0, 0, 0, 1] ∧
      wickMat52C psiWick *ᵥ ![0, 0, 0, 0, 0, 0, 1] = Complex.I • ![2, 0, 0, 0, 0, 0, 1] ∧
      boostWick52Basisᵀ * gramL52 * boostWick52Basis = gramL52 ∧
      boostWick52Basis.trace = 11 ∧
      Real.arcosh 3 = 2 * Real.log (1 + Real.sqrt 2) ∧
      gramII102.det = 1 ∧
      (∀ i : Fin 12, Even (gramII102 i i)) ∧
      congII102Q.det = -161280 ∧
      congII102Qᵀ * (gramII102.map (Int.cast : ℤ → ℚ)) * congII102Q = Matrix.diagonal diagSig102 ∧
      (∀ i : Fin 12, i.val < 10 → 0 < diagSig102 i) ∧
      (∀ i : Fin 12, 10 ≤ i.val → diagSig102 i < 0) ∧
      (Finset.univ.filter fun i : Fin 12 => 0 < diagSig102 i).card = 10 ∧
      (Finset.univ.filter fun i : Fin 12 => diagSig102 i < 0).card = 2 ∧
      embedL52ToII102ᵀ * gramII102 * embedL52ToII102 = gramL52 ∧
      leftInvL52InII102 * embedL52ToII102 = 1 ∧
      orthoL52InII102ᵀ * gramII102 * embedL52ToII102 = 0 ∧
      orthoL52InII102ᵀ * gramII102 * orthoL52InII102 = gramD4PlusA1 ∧
      leftInvOrthoInII102 * orthoL52InII102 = 1 ∧
      gramD4PlusA1.det = 8) := by
  have hP := pStar_gram_and_negdef
  have hD4 := basisD4In42_is_d4_perp
  have hStabBij := stabPStar42_bijections_and_basis_equiv
  have hConj42 := ambient_basis_conjugations_42
  have hBorel := borel_tube_identities
  have hDets := gramL52_det_even_sig
  have hSigs := gramL52_and_ii102_signatures
  have hS1 := l52_splitting1_euclidean_33343
  have hS2 := l52_splitting2_lorentzian_42
  have hWick := wick_continuation_and_shared_d3u
  have h102 := ii102_unimodular_and_l52_primitive_embedding
  have hCardFull : Fintype.card (SignedPerm 2 × SignedPerm 4) = 3072 := by
    rw [Fintype.card_prod, card_signedPerm 2, card_signedPerm 4]
    norm_num
  have hCardSO : Fintype.card (ProperSignedPerm 2 × ProperSignedPerm 4) = 768 := by
    rw [Fintype.card_prod]
    have h2 := card_properSignedPerm_mul_two 2 (by omega)
    have h4 := card_properSignedPerm_mul_two 4 (by omega)
    rw [card_signedPerm 2] at h2
    rw [card_signedPerm 4] at h4
    have hc2 : Fintype.card (ProperSignedPerm 2) = 4 := by norm_num at h2; omega
    have hc4 : Fintype.card (ProperSignedPerm 4) = 192 := by norm_num at h4; omega
    rw [hc2, hc4]
  have hCardStab : ∀ [Fintype StabPStar42], Fintype.card StabPStar42 = 3072 := by
    intro _
    obtain ⟨e, _⟩ := hStabBij.2.1
    rw [← Fintype.card_congr e, hCardFull]
  have hCardStabSO : ∀ [Fintype StabPStar42SOPlus], Fintype.card StabPStar42SOPlus = 768 := by
    intro _
    obtain ⟨e, _⟩ := hStabBij.2.2.1
    rw [← Fintype.card_congr e, hCardSO]
  refine ⟨⟨hP.1, hP.2.1, hP.2.2.1, hP.2.2.2.1, hP.2.2.2.2.1, hP.2.2.2.2.2,
      hD4.1, hD4.2.1, hD4.2.2.1, basisD4In42_exact_iff, hD4.2.2.2.1, hD4.2.2.2.2.1,
      hD4.2.2.2.2.2⟩,
    ⟨by decide, by decide, by decide, stabPStar42_finite, stabMatrixOfWB2WB4_injective,
      stabMatrixOfWB2WB4_surjective, stabMatrixOfWB2WB4_props,
      fun hg => ⟨(stabMatrixOfWB2WB4_det_and_pStar hg).1,
        (stabMatrixOfWB2WB4_det_and_pStar hg).2.1, (stabMatrixOfWB2WB4_det_and_pStar hg).2.2.1⟩,
      hStabBij.1, hStabBij.2.1, hCardFull, hCardStab,
      hStabBij.2.2.1, hCardSO, hCardStabSO, hStabBij.2.2.2⟩,
    ⟨hBorel.1, hBorel.2.1, hBorel.2.2.1, hBorel.2.2.2.1, hBorel.2.2.2.2.1, hBorel.2.2.2.2.2.1,
      hBorel.2.2.2.2.2.2, hConj42.1, hConj42.2⟩,
    ⟨hDets.1, hDets.2.1, hDets.2.2.1, hDets.2.2.2.1,
      hSigs.1, hSigs.2.1, hSigs.2.2.1, hSigs.2.2.2.1, hSigs.2.2.2.2.1, hSigs.2.2.2.2.2.1,
      hS1.1, hS1.2.1, hS1.2.2.1, hDets.2.2.2.2.2.1, hS1.2.2.2.1, hS1.2.2.2.2.1,
      hS1.2.2.2.2.2.1, hS1.2.2.2.2.2.2,
      hS2.1, hS2.2.1, hS2.2.2.1, hDets.2.2.2.2.1, hS2.2.2.2.1, hS2.2.2.2.2.1,
      hS2.2.2.2.2.2.1, hS2.2.2.2.2.2.2.1, hS2.2.2.2.2.2.2.2.1,
      hS2.2.2.2.2.2.2.2.2.1, hS2.2.2.2.2.2.2.2.2.2,
      hWick.1, hWick.2.1, hWick.2.2.1, hWick.2.2.2.1, hDets.2.2.2.2.2.2.1,
      hWick.2.2.2.2.1, hDets.2.2.2.2.2.2.2,
      hWick.2.2.2.2.2.1, hWick.2.2.2.2.2.2.1, hWick.2.2.2.2.2.2.2.1,
      hWick.2.2.2.2.2.2.2.2.1, hWick.2.2.2.2.2.2.2.2.2.1,
      hWick.2.2.2.2.2.2.2.2.2.2.1, hWick.2.2.2.2.2.2.2.2.2.2.2.1,
      hWick.2.2.2.2.2.2.2.2.2.2.2.2,
      h102.1, h102.2.1,
      hSigs.2.2.2.2.2.2.1, hSigs.2.2.2.2.2.2.2.1, hSigs.2.2.2.2.2.2.2.2.1,
      hSigs.2.2.2.2.2.2.2.2.2.1, hSigs.2.2.2.2.2.2.2.2.2.2.1, hSigs.2.2.2.2.2.2.2.2.2.2.2,
      h102.2.2.1, h102.2.2.2.1, h102.2.2.2.2.1, h102.2.2.2.2.2.1,
      h102.2.2.2.2.2.2.1, h102.2.2.2.2.2.2.2⟩⟩

/-! ## Section 2: `D₄` 16-Cell 4-Simplex Quality Dominance, 4D Regge/Schläfli Variation, and GHP Sign Theorem -/

/-- Five vertices of the canonical `D₄` 16-cell 4-simplex inside the unit cube `[0, 1]⁴`. -/
def d4SimplexVert (k : Fin 5) : Fin 4 → ℝ :=
  match k with
  | ⟨0, _⟩ => ![0, 0, 0, 0]
  | ⟨1, _⟩ => ![1, 1, 0, 0]
  | ⟨2, _⟩ => ![1, 0, 0, 0]
  | ⟨3, _⟩ => ![1/2, 1/2, -1/2, -1/2]
  | ⟨4, _⟩ => ![1/2, 1/2, 1/2, -1/2]

/-- Five vertices of the canonical `ℤ⁴` Kuhn-Freudenthal 4-simplex inside `[0, 1]⁴`. -/
def kuhnSimplexVert (k : Fin 5) : Fin 4 → ℝ :=
  match k with
  | ⟨0, _⟩ => ![0, 0, 0, 0]
  | ⟨1, _⟩ => ![1, 0, 0, 0]
  | ⟨2, _⟩ => ![1, 1, 0, 0]
  | ⟨3, _⟩ => ![1, 1, 1, 0]
  | ⟨4, _⟩ => ![1, 1, 1, 1]

/-- Euclidean squared distance between two vertices of a 4-simplex. -/
def edgeLenSq4 (v : Fin 5 → Fin 4 → ℝ) (i j : Fin 5) : ℝ :=
  ∑ α : Fin 4, (v i α - v j α) ^ 2

/-- `4 × 4` edge-vector matrix `U_{D4}` (columns `w_a - w_0`, `a = 1..4`). -/
def edgeMatD4Simplex : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun α a => d4SimplexVert a.succ α - d4SimplexVert 0 α

/-- `4 × 4` edge-vector matrix `U_{Kuhn}` (columns `v_a - v_0`, `a = 1..4`). -/
def edgeMatKuhnSimplex : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun α a => kuhnSimplexVert a.succ α - kuhnSimplexVert 0 α

/-- `4 × 4` edge Gram matrix `G_{D4, 4s} = U_{D4}ᵀ U_{D4}` (`det = 1 / 4`). -/
def gramD4Simplex : Matrix (Fin 4) (Fin 4) ℝ :=
  edgeMatD4Simplexᵀ * edgeMatD4Simplex

/-- `4 × 4` edge Gram matrix `G_{Kuhn} = U_{Kuhn}ᵀ U_{Kuhn}` (`det = 1`). -/
def gramKuhnSimplex : Matrix (Fin 4) (Fin 4) ℝ :=
  edgeMatKuhnSimplexᵀ * edgeMatKuhnSimplex

/-- Exact 4-volume `V_4 = √(det G) / 24` of the canonical `D₄` 16-cell 4-simplex (`= 1 / 48`). -/
def volD4Simplex : ℝ := Real.sqrt gramD4Simplex.det / 24

/-- Exact 4-volume `V_4 = √(det G) / 24` of the canonical `ℤ⁴` Kuhn 4-simplex (`= 1 / 24`). -/
def volKuhnSimplex : ℝ := Real.sqrt gramKuhnSimplex.det / 24

/-- Dimensionless 4-simplex fatness `Θ_4 = V_4 / ℓ_max⁴`. -/
def fatnessD4Simplex : ℝ := volD4Simplex / (Real.sqrt 2) ^ 4
def fatnessKuhnSimplex : ℝ := volKuhnSimplex / (2 : ℝ) ^ 4

/-- Exact 4D Regge action `S_Regge(s) = ∑_t A_t(s) ε_t(s)` on a finite hinge index set `ι`. -/
def reggeAction {ι : Type*} [Fintype ι] (A ε : ι → ℝ → ℝ) (s : ℝ) : ℝ :=
  ∑ t : ι, A t s * ε t s

/-- Frobenius squared norm `‖h‖_F² = ∑_{μ, ν} h_{μν}²` of a `4 × 4` real matrix. -/
def frobNormSq4 (h : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  ∑ μ : Fin 4, ∑ ν : Fin 4, h μ ν ^ 2

/-- Trace `Tr(h) = ∑_μ h_{μμ}` of a `4 × 4` real matrix. -/
def trace4 (h : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  ∑ μ : Fin 4, h μ μ

/-- Continuum 4D DeWitt supermetric quadratic form `h_{μν} G^{μναβ} h_{αβ} = ‖h‖_F² - (Tr h)²`
    for symmetric `h` on flat `δ_{μν}`. -/
def dewittForm4D (h : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  frobNormSq4 h - trace4 h ^ 2

/-- Continuum 4D Euclidean Einstein-Hilbert linearized kinetic quadratic form in momentum space `k`:
    `(1/8) (‖k‖² ‖h‖_F² - 2 ‖k · h‖² + 2 (kᵀ h k) Tr(h) - ‖k‖² (Tr h)²)`. -/
def ehKinetic4D (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  let kSq := ∑ α : Fin 4, k α ^ 2
  let khSq := ∑ ν : Fin 4, (∑ μ : Fin 4, k μ * h μ ν) ^ 2
  let kHk := ∑ μ : Fin 4, ∑ ν : Fin 4, k μ * h μ ν * k ν
  (1 / 8 : ℝ) * (kSq * frobNormSq4 h - 2 * khSq + 2 * kHk * trace4 h - kSq * trace4 h ^ 2)

/-- Pure linearized 4D diffeomorphism perturbation `h_{μν} = k_μ ξ_ν + k_ν ξ_μ`. -/
def diffeoTensor4D (k ξ : Fin 4 → ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun μ ν => k μ * ξ ν + k ν * ξ μ

/-! ### Private Proofs for Section 2 -/

private theorem d4_vs_kuhn_simplex_geometry :
    (∀ i j : Fin 5, i ≠ j → 1 ≤ edgeLenSq4 d4SimplexVert i j ∧ edgeLenSq4 d4SimplexVert i j ≤ 2) ∧
    edgeLenSq4 d4SimplexVert 0 1 = 2 ∧
    edgeLenSq4 d4SimplexVert 0 2 = 1 ∧
    (∀ i j : Fin 5, i ≠ j → 1 ≤ edgeLenSq4 kuhnSimplexVert i j ∧ edgeLenSq4 kuhnSimplexVert i j ≤ 4) ∧
    edgeLenSq4 kuhnSimplexVert 0 4 = 4 ∧
    edgeLenSq4 kuhnSimplexVert 0 1 = 1 ∧
    Real.sqrt 2 < 2 ∧
    gramD4Simplex.det = 1 / 4 ∧
    gramKuhnSimplex.det = 1 ∧
    volD4Simplex = 1 / 48 ∧
    volKuhnSimplex = 1 / 24 ∧
    fatnessD4Simplex = 1 / 192 ∧
    fatnessKuhnSimplex = 1 / 384 ∧
    fatnessD4Simplex / fatnessKuhnSimplex = 2 := by
  have hEdgesD4 : ∀ i j : Fin 5, i ≠ j →
      1 ≤ edgeLenSq4 d4SimplexVert i j ∧ edgeLenSq4 d4SimplexVert i j ≤ 2 := by
    intro i j hij
    fin_cases i <;> fin_cases j <;>
      simp [edgeLenSq4, d4SimplexVert, Fin.sum_univ_four] at hij ⊢ <;> norm_num
  have hEdgesKuhn : ∀ i j : Fin 5, i ≠ j →
      1 ≤ edgeLenSq4 kuhnSimplexVert i j ∧ edgeLenSq4 kuhnSimplexVert i j ≤ 4 := by
    intro i j hij
    fin_cases i <;> fin_cases j <;>
      simp [edgeLenSq4, kuhnSimplexVert, Fin.sum_univ_four] at hij ⊢ <;> norm_num
  have hDetU4D : edgeMatD4Simplex.det = -1 / 2 := by
    let M2 : Matrix (Fin 4) (Fin 4) ℤ :=
      !![2, 2,  1,  1;
         2, 0,  1,  1;
         0, 0, -1,  1;
         0, 0, -1, -1]
    have hEq2 : (2 : ℝ) • edgeMatD4Simplex = M2.map (Int.cast : ℤ → ℝ) := by
      ext i j; fin_cases i <;> fin_cases j <;>
        (simp [M2, edgeMatD4Simplex, d4SimplexVert]; try norm_num)
    have hDetM2 : M2.det = -8 := by decide
    have hDet2 : ((2 : ℝ) • edgeMatD4Simplex).det = -8 := by
      have hmap := (RingHom.map_det (Int.castRingHom ℝ) M2).symm
      rw [hEq2]
      simpa [RingHom.mapMatrix_apply, hDetM2] using hmap
    rw [Matrix.det_smul, Fintype.card_fin] at hDet2
    linarith
  have hDetUKuhn : edgeMatKuhnSimplex.det = 1 := by
    rw [Matrix.det_of_isUpperTriangular]
    · simp [edgeMatKuhnSimplex, kuhnSimplexVert, Fin.prod_univ_four]
    · intro i j hij
      fin_cases i <;> fin_cases j <;> simp [edgeMatKuhnSimplex, kuhnSimplexVert] at hij ⊢
  have hDetGD4 : gramD4Simplex.det = 1 / 4 := by
    rw [gramD4Simplex, Matrix.det_mul, Matrix.det_transpose, hDetU4D]
    norm_num
  have hDetGKuhn : gramKuhnSimplex.det = 1 := by
    rw [gramKuhnSimplex, Matrix.det_mul, Matrix.det_transpose, hDetUKuhn]
    norm_num
  have hVolD4 : volD4Simplex = 1 / 48 := by
    rw [volD4Simplex, hDetGD4]
    have hsq : Real.sqrt (1 / 4 : ℝ) = 1 / 2 := by
      rw [← Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 1 / 2)]
      norm_num
    rw [hsq]; norm_num
  have hVolKuhn : volKuhnSimplex = 1 / 24 := by
    rw [volKuhnSimplex, hDetGKuhn, Real.sqrt_one]
  have hFatD4 : fatnessD4Simplex = 1 / 192 := by
    rw [fatnessD4Simplex, hVolD4]
    have h4 : (Real.sqrt 2) ^ 4 = 4 := by
      calc
        (Real.sqrt 2) ^ 4 = ((Real.sqrt 2) ^ 2) ^ 2 := by ring
        _ = 2 ^ 2 := by rw [Real.sq_sqrt (by norm_num)]
        _ = 4 := by norm_num
    rw [h4]; norm_num
  have hFatKuhn : fatnessKuhnSimplex = 1 / 384 := by
    rw [fatnessKuhnSimplex, hVolKuhn]; norm_num
  refine ⟨hEdgesD4,
    by simp [edgeLenSq4, d4SimplexVert, Fin.sum_univ_four]; norm_num,
    by simp [edgeLenSq4, d4SimplexVert, Fin.sum_univ_four],
    hEdgesKuhn,
    by simp [edgeLenSq4, kuhnSimplexVert, Fin.sum_univ_four]; norm_num,
    by simp [edgeLenSq4, kuhnSimplexVert, Fin.sum_univ_four],
    ?_, hDetGD4, hDetGKuhn, hVolD4, hVolKuhn, hFatD4, hFatKuhn, by rw [hFatD4, hFatKuhn]; norm_num⟩
  have hsq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  nlinarith [Real.sqrt_nonneg 2]

private theorem d4_vs_kuhn_condition_numbers :
    -- Exact spectral bounds for G_{D4,4s}: eigenvalues in [2 - √3, 2 + √3], achieved on eigenvectors
    (∀ x : Fin 4 → ℝ,
      (2 - Real.sqrt 3) * (∑ i : Fin 4, x i ^ 2) ≤ x ⬝ᵥ (gramD4Simplex *ᵥ x) ∧
      x ⬝ᵥ (gramD4Simplex *ᵥ x) ≤ (2 + Real.sqrt 3) * (∑ i : Fin 4, x i ^ 2)) ∧
    (∃ v : Fin 4 → ℝ, (∑ i : Fin 4, v i ^ 2) > 0 ∧
      v ⬝ᵥ (gramD4Simplex *ᵥ v) = (2 + Real.sqrt 3) * (∑ i : Fin 4, v i ^ 2)) ∧
    (∃ w : Fin 4 → ℝ, (∑ i : Fin 4, w i ^ 2) > 0 ∧
      w ⬝ᵥ (gramD4Simplex *ᵥ w) = (2 - Real.sqrt 3) * (∑ i : Fin 4, w i ^ 2)) ∧
    (2 + Real.sqrt 3) / (2 - Real.sqrt 3) = 7 + 4 * Real.sqrt 3 ∧
    7 + 4 * Real.sqrt 3 < 14 ∧
    -- Exact Rayleigh condition-number lower bound for the canonical v_0-anchored Gram matrix
    -- G_{Kuhn, v_0}: κ(G_{Kuhn, v_0}) > 29 > 2.07 * κ(G_{D4, v_0}). Note: κ(G_{v_i}) depends on
    -- origin choice (at v_2 = (1, 1, 0, 0) the Kuhn simplex decouples to φ^4 ≈ 6.854), whereas
    -- fatness Θ_4 (2x) and edge aspect ratio l_max / l_min (√2 < 2) are intrinsic invariants.
    (∀ lMin lMax : ℝ, 0 < lMin →
      (∀ x : Fin 4 → ℝ,
        lMin * (∑ i : Fin 4, x i ^ 2) ≤ x ⬝ᵥ (gramKuhnSimplex *ᵥ x) ∧
        x ⬝ᵥ (gramKuhnSimplex *ᵥ x) ≤ lMax * (∑ i : Fin 4, x i ^ 2)) →
      29 < lMax / lMin ∧ (207 / 100 : ℝ) * (7 + 4 * Real.sqrt 3) < lMax / lMin) := by
  have hRt3Sq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hRt3Pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hRt3Lt2 : Real.sqrt 3 < 2 := by nlinarith [hRt3Sq, hRt3Pos]
  have hRt3Gt1 : 1 < Real.sqrt 3 := by nlinarith [hRt3Sq, hRt3Pos]
  have hQuadD4 : ∀ x : Fin 4 → ℝ,
      x ⬝ᵥ (gramD4Simplex *ᵥ x) =
        2 * x 0 ^ 2 + 2 * x 0 * (x 1 + x 2 + x 3) +
        (x 1 ^ 2 + x 2 ^ 2 + x 3 ^ 2) + (x 1 * x 2 + x 1 * x 3 + x 2 * x 3) := by
    intro x
    simp [dotProduct, Matrix.mulVec, Fin.sum_univ_four, gramD4Simplex, edgeMatD4Simplex,
      d4SimplexVert, Matrix.mul_apply]
    ring
  have hSpecD4 : ∀ x : Fin 4 → ℝ,
      (2 - Real.sqrt 3) * (∑ i : Fin 4, x i ^ 2) ≤ x ⬝ᵥ (gramD4Simplex *ᵥ x) ∧
      x ⬝ᵥ (gramD4Simplex *ᵥ x) ≤ (2 + Real.sqrt 3) * (∑ i : Fin 4, x i ^ 2) := by
    intro x
    rw [hQuadD4]
    simp only [Fin.sum_univ_four]
    set s := x 1 + x 2 + x 3
    set d := (x 1 - x 2) ^ 2 + (x 1 - x 3) ^ 2 + (x 2 - x 3) ^ 2
    have hdNN : 0 ≤ d := by positivity
    constructor
    · have hId :
          6 * ((2 * x 0 ^ 2 + 2 * x 0 * s + (x 1 ^ 2 + x 2 ^ 2 + x 3 ^ 2) +
                (x 1 * x 2 + x 1 * x 3 + x 2 * x 3)) -
              (2 - Real.sqrt 3) * (x 0 ^ 2 + x 1 ^ 2 + x 2 ^ 2 + x 3 ^ 2)) =
            2 * Real.sqrt 3 * (Real.sqrt 3 * x 0 + s) ^ 2 + (2 * Real.sqrt 3 - 3) * d := by
        simp only [s, d]
        linear_combination -(2 * Real.sqrt 3 * x 0 ^ 2 + 4 * x 0 * (x 1 + x 2 + x 3)) * hRt3Sq
      have hCoef : 0 ≤ 2 * Real.sqrt 3 - 3 := by nlinarith [hRt3Sq, hRt3Pos]
      have hRHS : 0 ≤ 2 * Real.sqrt 3 * (Real.sqrt 3 * x 0 + s) ^ 2 + (2 * Real.sqrt 3 - 3) * d := by
        nlinarith [sq_nonneg (Real.sqrt 3 * x 0 + s), mul_nonneg hCoef hdNN]
      linarith
    · have hId :
          6 * ((2 + Real.sqrt 3) * (x 0 ^ 2 + x 1 ^ 2 + x 2 ^ 2 + x 3 ^ 2) -
              (2 * x 0 ^ 2 + 2 * x 0 * s + (x 1 ^ 2 + x 2 ^ 2 + x 3 ^ 2) +
                (x 1 * x 2 + x 1 * x 3 + x 2 * x 3))) =
            2 * Real.sqrt 3 * (Real.sqrt 3 * x 0 - s) ^ 2 + (2 * Real.sqrt 3 + 3) * d := by
        simp only [s, d]
        linear_combination -(2 * Real.sqrt 3 * x 0 ^ 2 - 4 * x 0 * (x 1 + x 2 + x 3)) * hRt3Sq
      have hRHS : 0 ≤ 2 * Real.sqrt 3 * (Real.sqrt 3 * x 0 - s) ^ 2 + (2 * Real.sqrt 3 + 3) * d := by
        nlinarith [sq_nonneg (Real.sqrt 3 * x 0 - s), mul_nonneg (by linarith : (0 : ℝ) ≤ 2 * Real.sqrt 3 + 3) hdNN]
      linarith
  have hEigMax : ∃ v : Fin 4 → ℝ, (∑ i : Fin 4, v i ^ 2) > 0 ∧
      v ⬝ᵥ (gramD4Simplex *ᵥ v) = (2 + Real.sqrt 3) * (∑ i : Fin 4, v i ^ 2) := by
    refine ⟨![Real.sqrt 3, 1, 1, 1], ?_, ?_⟩
    · simp [Fin.sum_univ_four]
      nlinarith [hRt3Sq]
    · rw [hQuadD4]
      simp [Fin.sum_univ_four]
      nlinarith [hRt3Sq]
  have hEigMin : ∃ w : Fin 4 → ℝ, (∑ i : Fin 4, w i ^ 2) > 0 ∧
      w ⬝ᵥ (gramD4Simplex *ᵥ w) = (2 - Real.sqrt 3) * (∑ i : Fin 4, w i ^ 2) := by
    refine ⟨![-Real.sqrt 3, 1, 1, 1], ?_, ?_⟩
    · simp [Fin.sum_univ_four]
      nlinarith [hRt3Sq]
    · rw [hQuadD4]
      simp [Fin.sum_univ_four]
      nlinarith [hRt3Sq]
  have hKappaD4 : (2 + Real.sqrt 3) / (2 - Real.sqrt 3) = 7 + 4 * Real.sqrt 3 := by
    have hne : (2 - Real.sqrt 3 : ℝ) ≠ 0 := by linarith
    field_simp [hne]
    nlinarith [hRt3Sq]
  have hKappaD4Lt14 : 7 + 4 * Real.sqrt 3 < 14 := by nlinarith [hRt3Sq, hRt3Pos]
  have hKuhnBound : ∀ lMin lMax : ℝ, 0 < lMin →
      (∀ x : Fin 4 → ℝ,
        lMin * (∑ i : Fin 4, x i ^ 2) ≤ x ⬝ᵥ (gramKuhnSimplex *ᵥ x) ∧
        x ⬝ᵥ (gramKuhnSimplex *ᵥ x) ≤ lMax * (∑ i : Fin 4, x i ^ 2)) →
      29 < lMax / lMin ∧ (207 / 100 : ℝ) * (7 + 4 * Real.sqrt 3) < lMax / lMin := by
    intro lMin lMax hMinPos hSpec
    -- Test vectors: v = (2, 4, 5, 6) gives lMax >= 671 / 81 and u = (11, -17, 15, -6) gives lMin <= 190 / 671.
    let v : Fin 4 → ℝ := ![2, 4, 5, 6]
    let u : Fin 4 → ℝ := ![11, -17, 15, -6]
    have hvSpec := (hSpec v).2
    have huSpec := (hSpec u).1
    have hvNorm : (∑ i : Fin 4, v i ^ 2) = 81 := by
      simp [v, Fin.sum_univ_four]; norm_num
    have hvQuad : v ⬝ᵥ (gramKuhnSimplex *ᵥ v) = 671 := by
      simp [v, dotProduct, Matrix.mulVec, Fin.sum_univ_four, gramKuhnSimplex,
        edgeMatKuhnSimplex, kuhnSimplexVert, Matrix.mul_apply]; norm_num
    have huNorm : (∑ i : Fin 4, u i ^ 2) = 671 := by
      simp [u, Fin.sum_univ_four]; norm_num
    have huQuad : u ⬝ᵥ (gramKuhnSimplex *ᵥ u) = 190 := by
      simp [u, dotProduct, Matrix.mulVec, Fin.sum_univ_four, gramKuhnSimplex,
        edgeMatKuhnSimplex, kuhnSimplexVert, Matrix.mul_apply]; norm_num
    rw [hvNorm, hvQuad] at hvSpec
    rw [huNorm, huQuad] at huSpec
    have hMaxGe : (671 / 81 : ℝ) ≤ lMax := by linarith
    have hMinLe : lMin ≤ 190 / 671 := by linarith
    have hRatio : (450241 / 15390 : ℝ) ≤ lMax / lMin := by
      rw [le_div_iff₀ hMinPos]
      nlinarith
    refine ⟨by linarith, ?_⟩
    -- 2.07 * (7 + 4 √3) < 2.07 * 14 = 28.98 < 29 < 450241 / 15390
    nlinarith [hKappaD4Lt14]
  exact ⟨hSpecD4, hEigMax, hEigMin, hKappaD4, hKappaD4Lt14, hKuhnBound⟩

private theorem hasDerivAt_finset_sum {ι : Type*} [DecidableEq ι] (s : Finset ι)
    (f : ι → ℝ → ℝ) (f' : ι → ℝ) (x₀ : ℝ) (hf : ∀ t ∈ s, HasDerivAt (f t) (f' t) x₀) :
    HasDerivAt (fun x => ∑ t ∈ s, f t x) (∑ t ∈ s, f' t) x₀ := by
  induction s using Finset.induction_on with
  | empty =>
    simpa using hasDerivAt_const x₀ (0 : ℝ)
  | @insert a s ha ih =>
    have hfun : (fun x => ∑ t ∈ insert a s, f t x) = fun x => f a x + ∑ t ∈ s, f t x := by
      ext x
      exact Finset.sum_insert ha
    rw [hfun, Finset.sum_insert ha]
    exact (hf a (Finset.mem_insert_self a s)).add
      (ih (fun t ht => hf t (Finset.mem_insert_of_mem ht)))

private theorem regge_variation_and_schlafli {ι : Type*} [Fintype ι] [DecidableEq ι]
    (A ε : ι → ℝ → ℝ) (A' ε' : ι → ℝ) (s₀ : ℝ)
    (hA : ∀ t, HasDerivAt (A t) (A' t) s₀)
    (hε : ∀ t, HasDerivAt (ε t) (ε' t) s₀) :
    HasDerivAt (reggeAction A ε)
      ((∑ t : ι, A' t * ε t s₀) + (∑ t : ι, A t s₀ * ε' t)) s₀ ∧
    ((∑ t : ι, A t s₀ * ε' t) = 0 →
      HasDerivAt (reggeAction A ε) (∑ t : ι, A' t * ε t s₀) s₀) := by
  have hMain : HasDerivAt (reggeAction A ε)
      ((∑ t : ι, A' t * ε t s₀) + (∑ t : ι, A t s₀ * ε' t)) s₀ := by
    have hTerm : ∀ t ∈ (Finset.univ : Finset ι),
        HasDerivAt (fun s => A t s * ε t s) (A' t * ε t s₀ + A t s₀ * ε' t) s₀ :=
      fun t _ => (hA t).mul (hε t)
    have hSum := hasDerivAt_finset_sum Finset.univ (fun t s => A t s * ε t s)
      (fun t => A' t * ε t s₀ + A t s₀ * ε' t) s₀ hTerm
    change HasDerivAt (fun s => ∑ t : ι, A t s * ε t s) _ s₀
    simpa [Finset.sum_add_distrib] using hSum
  refine ⟨hMain, fun hSch => ?_⟩
  simpa [hSch, add_zero] using hMain

private theorem ghp_dewitt_and_eh_kinetic_4d :
    -- (1) DeWitt supermetric: +‖h‖_F² on traceless modes vs -12 c² = -3 ‖c I₄‖_F² on conformal
    (∀ h : Matrix (Fin 4) (Fin 4) ℝ, trace4 h = 0 →
      dewittForm4D h = frobNormSq4 h ∧ 0 ≤ dewittForm4D h) ∧
    (∀ c : ℝ, dewittForm4D (c • (1 : Matrix (Fin 4) (Fin 4) ℝ)) = -12 * c ^ 2 ∧
      dewittForm4D (c • (1 : Matrix (Fin 4) (Fin 4) ℝ)) =
        -3 * frobNormSq4 (c • (1 : Matrix (Fin 4) (Fin 4) ℝ))) ∧
    -- (2) Linearized 4D Einstein-Hilbert kinetic form: +(1/8) on TT, -(3/16) on conformal
    --     (exact canonical Frobenius ratio -3/2), and identically 0 on all diffeomorphisms!
    (∀ (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ),
      trace4 h = 0 → (∀ ν : Fin 4, ∑ μ : Fin 4, k μ * h μ ν = 0) →
      ehKinetic4D k h = (1 / 8 : ℝ) * (∑ α : Fin 4, k α ^ 2) * frobNormSq4 h) ∧
    (∀ (k : Fin 4 → ℝ) (c : ℝ),
      ehKinetic4D k (c • (1 : Matrix (Fin 4) (Fin 4) ℝ)) =
        -(3 / 16 : ℝ) * (∑ α : Fin 4, k α ^ 2) *
          frobNormSq4 (c • (1 : Matrix (Fin 4) (Fin 4) ℝ))) ∧
    ((-(3 / 16 : ℝ)) / (1 / 8 : ℝ) = -(3 / 2 : ℝ)) ∧
    (∀ (k ξ : Fin 4 → ℝ), ehKinetic4D k (diffeoTensor4D k ξ) = 0) := by
  refine ⟨?_, ?_, ?_, ?_, by norm_num, ?_⟩
  · intro h hTr
    refine ⟨by simp [dewittForm4D, hTr], ?_⟩
    rw [dewittForm4D, hTr]
    simp only [ne_eq, OfNat.ofNat_ne_zero, not_false_eq_true, zero_pow, sub_zero, frobNormSq4]
    exact Finset.sum_nonneg fun μ _ => Finset.sum_nonneg fun ν _ => sq_nonneg (h μ ν)
  · intro c
    have hF : frobNormSq4 (c • (1 : Matrix (Fin 4) (Fin 4) ℝ)) = 4 * c ^ 2 := by
      simp [frobNormSq4, Fin.sum_univ_four]; ring
    have hT : trace4 (c • (1 : Matrix (Fin 4) (Fin 4) ℝ)) = 4 * c := by
      simp [trace4]
    rw [dewittForm4D, hF, hT]
    constructor <;> ring
  · intro k h hTr hTrans
    unfold ehKinetic4D
    have hkh : (∑ ν : Fin 4, (∑ μ : Fin 4, k μ * h μ ν) ^ 2) = 0 := by
      refine Finset.sum_eq_zero fun ν _ => by rw [hTrans ν]; ring
    rw [hTr, hkh]
    ring
  · intro k c
    have hF : frobNormSq4 (c • (1 : Matrix (Fin 4) (Fin 4) ℝ)) = 4 * c ^ 2 := by
      simp [frobNormSq4, Fin.sum_univ_four]; ring
    have hT : trace4 (c • (1 : Matrix (Fin 4) (Fin 4) ℝ)) = 4 * c := by
      simp [trace4]
    unfold ehKinetic4D
    rw [hF, hT]
    simp [Fin.sum_univ_four]
    ring
  · intro k ξ
    unfold ehKinetic4D frobNormSq4 trace4 diffeoTensor4D
    simp only [Fin.sum_univ_four, Matrix.of_apply]
    ring

/-- **Headline Theorem 2**: Exact 4-simplex geometric quality comparison of the `D₄` 16-cell
    4-simplex against the `ℤ⁴` Kuhn 4-simplex (intrinsic vertex-ordering-invariant `2×` fatness
    ratio `Θ_4 = V_4 / ℓ_max⁴` and `√2 < 2` edge aspect ratio with universal min/max edge bounds,
    plus the canonical `v₀`-anchored edge-vector Gram condition numbers
    `κ(G_{D4, v₀}) = 7 + 4 √3 < 14 < 29 < κ(G_{Kuhn, v₀})` with explicit eigenvector attainment;
    note that `κ(G_{v_i})` depends on origin choice, e.g. at `v₂ = (1, 1, 0, 0)` the Kuhn simplex
    decouples to `φ⁴ ≈ 6.854`), conditional 4D Regge first-variation reduction via `HasDerivAt`
    given the Schläfli vanishing hypothesis `∑_t A_t ε'_t = 0` (the geometric 4-simplex dihedral
    Schläfli identity `∑_{t ⊂ σ} A_t dθ_{t,σ} = 0` is verified numerically in the TS lab, not
    proved from dihedral angles in Lean), and continuum 4D Gibbons-Hawking-Perry DeWitt supermetric
    and linearized Einstein-Hilbert kinetic sign theorems (`+1/8` TT, `-3/16` conformal, exact
    `-3 / 2` Frobenius ratio, and identically zero linearized diffeomorphisms). -/
theorem thm_utdr_d4_16cell_simplex_quality_ratio_and_4d_schlafli_regge_identities :
    -- (1) D_4 16-cell vs Z^4 Kuhn 4-simplex intrinsic quality (fatness, aspect) & v_0-anchored Gram κ
    ((∀ i j : Fin 5, i ≠ j → 1 ≤ edgeLenSq4 d4SimplexVert i j ∧ edgeLenSq4 d4SimplexVert i j ≤ 2) ∧
      edgeLenSq4 d4SimplexVert 0 1 = 2 ∧ edgeLenSq4 d4SimplexVert 0 2 = 1 ∧
      (∀ i j : Fin 5, i ≠ j → 1 ≤ edgeLenSq4 kuhnSimplexVert i j ∧ edgeLenSq4 kuhnSimplexVert i j ≤ 4) ∧
      edgeLenSq4 kuhnSimplexVert 0 4 = 4 ∧ edgeLenSq4 kuhnSimplexVert 0 1 = 1 ∧
      Real.sqrt 2 < 2 ∧
      gramD4Simplex.det = 1 / 4 ∧ gramKuhnSimplex.det = 1 ∧
      volD4Simplex = 1 / 48 ∧ volKuhnSimplex = 1 / 24 ∧
      fatnessD4Simplex = 1 / 192 ∧ fatnessKuhnSimplex = 1 / 384 ∧
      fatnessD4Simplex / fatnessKuhnSimplex = 2 ∧
      (∀ x : Fin 4 → ℝ,
        (2 - Real.sqrt 3) * (∑ i : Fin 4, x i ^ 2) ≤ x ⬝ᵥ (gramD4Simplex *ᵥ x) ∧
        x ⬝ᵥ (gramD4Simplex *ᵥ x) ≤ (2 + Real.sqrt 3) * (∑ i : Fin 4, x i ^ 2)) ∧
      (∃ v : Fin 4 → ℝ, (∑ i : Fin 4, v i ^ 2) > 0 ∧
        v ⬝ᵥ (gramD4Simplex *ᵥ v) = (2 + Real.sqrt 3) * (∑ i : Fin 4, v i ^ 2)) ∧
      (∃ w : Fin 4 → ℝ, (∑ i : Fin 4, w i ^ 2) > 0 ∧
        w ⬝ᵥ (gramD4Simplex *ᵥ w) = (2 - Real.sqrt 3) * (∑ i : Fin 4, w i ^ 2)) ∧
      (2 + Real.sqrt 3) / (2 - Real.sqrt 3) = 7 + 4 * Real.sqrt 3 ∧
      7 + 4 * Real.sqrt 3 < 14 ∧
      (∀ lMin lMax : ℝ, 0 < lMin →
        (∀ x : Fin 4 → ℝ,
          lMin * (∑ i : Fin 4, x i ^ 2) ≤ x ⬝ᵥ (gramKuhnSimplex *ᵥ x) ∧
          x ⬝ᵥ (gramKuhnSimplex *ᵥ x) ≤ lMax * (∑ i : Fin 4, x i ^ 2)) →
        29 < lMax / lMin ∧ (207 / 100 : ℝ) * (7 + 4 * Real.sqrt 3) < lMax / lMin)) ∧
    -- (2) Conditional 4D Regge first variation reduction given the Schläfli vanishing hypothesis
    (∀ (m : ℕ) (A ε : Fin m → ℝ → ℝ) (A' ε' : Fin m → ℝ) (s₀ : ℝ),
      (∀ t, HasDerivAt (A t) (A' t) s₀) →
      (∀ t, HasDerivAt (ε t) (ε' t) s₀) →
      HasDerivAt (reggeAction A ε)
        ((∑ t : Fin m, A' t * ε t s₀) + (∑ t : Fin m, A t s₀ * ε' t)) s₀ ∧
      ((∑ t : Fin m, A t s₀ * ε' t) = 0 →
        HasDerivAt (reggeAction A ε) (∑ t : Fin m, A' t * ε t s₀) s₀)) ∧
    -- (3) Continuum 4D Gibbons-Hawking-Perry DeWitt & linearized EH kinetic sign theorem
    ((∀ h : Matrix (Fin 4) (Fin 4) ℝ, trace4 h = 0 →
        dewittForm4D h = frobNormSq4 h ∧ 0 ≤ dewittForm4D h) ∧
      (∀ c : ℝ, dewittForm4D (c • (1 : Matrix (Fin 4) (Fin 4) ℝ)) = -12 * c ^ 2 ∧
        dewittForm4D (c • (1 : Matrix (Fin 4) (Fin 4) ℝ)) =
          -3 * frobNormSq4 (c • (1 : Matrix (Fin 4) (Fin 4) ℝ))) ∧
      (∀ (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ),
        trace4 h = 0 → (∀ ν : Fin 4, ∑ μ : Fin 4, k μ * h μ ν = 0) →
        ehKinetic4D k h = (1 / 8 : ℝ) * (∑ α : Fin 4, k α ^ 2) * frobNormSq4 h) ∧
      (∀ (k : Fin 4 → ℝ) (c : ℝ),
        ehKinetic4D k (c • (1 : Matrix (Fin 4) (Fin 4) ℝ)) =
          -(3 / 16 : ℝ) * (∑ α : Fin 4, k α ^ 2) *
            frobNormSq4 (c • (1 : Matrix (Fin 4) (Fin 4) ℝ))) ∧
      ((-(3 / 16 : ℝ)) / (1 / 8 : ℝ) = -(3 / 2 : ℝ)) ∧
      (∀ (k ξ : Fin 4 → ℝ), ehKinetic4D k (diffeoTensor4D k ξ) = 0)) := by
  have hGeom := d4_vs_kuhn_simplex_geometry
  have hCond := d4_vs_kuhn_condition_numbers
  have hGHP := ghp_dewitt_and_eh_kinetic_4d
  refine ⟨⟨hGeom.1, hGeom.2.1, hGeom.2.2.1, hGeom.2.2.2.1,
      hGeom.2.2.2.2.1, hGeom.2.2.2.2.2.1, hGeom.2.2.2.2.2.2.1,
      hGeom.2.2.2.2.2.2.2.1, hGeom.2.2.2.2.2.2.2.2.1,
      hGeom.2.2.2.2.2.2.2.2.2.1, hGeom.2.2.2.2.2.2.2.2.2.2.1,
      hGeom.2.2.2.2.2.2.2.2.2.2.2.1, hGeom.2.2.2.2.2.2.2.2.2.2.2.2.1,
      hGeom.2.2.2.2.2.2.2.2.2.2.2.2.2,
      hCond.1, hCond.2.1, hCond.2.2.1, hCond.2.2.2.1, hCond.2.2.2.2.1, hCond.2.2.2.2.2⟩,
    fun m A ε A' ε' s₀ hA hε => regge_variation_and_schlafli A ε A' ε' s₀ hA hε,
    hGHP⟩

/-! ## Section 3: Hamber-Williams Hinge Curvature-Squared Threshold, Lorentzian Fresnel Convergence, and 4D FRG Flow -/

/-- Negative-definite Euclidean Einstein-Hilbert conformal quadratic form `Q_EH(v) = -∑_i λ_i v_i²`
    in a simultaneous generalized eigenbasis. -/
def conformalQuadEH {n : ℕ} (lam v : Fin n → ℝ) : ℝ :=
  -(∑ i : Fin n, lam i * v i ^ 2)

/-- Positive-definite Hamber-Williams hinge curvature-squared quadratic form `Q_{HW}(v) = ∑_i μ_i v_i²`
    in a simultaneous generalized eigenbasis (representing `4 ∑_t (A_t ε_t)² / V_t`, which in 4D
    approximates Riemann-squared `∫ √g R_{μνρσ}²` with a nonzero `C²` projection and therefore
    carries the perturbative Stelle 1977 spin-2 ghost tension, unlike pure scalar `∫ √g R²`). -/
def hingeQuadR2 {n : ℕ} (mu v : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, mu i * v i ^ 2

/-- Type-II covariant Litim-cutoff `d = 4` FRG coefficient `B₁(λ; N_S, N_D, N_V)`. -/
def frgB1 (lam nS nD nV : ℝ) : ℝ :=
  let d := 1 - 2 * lam
  (1 / (2 * Real.pi)) * (10 / (3 * d) - 6 / (d ^ 2) - 14 / 3) +
    (nS + 2 * nD - 4 * nV) / (6 * Real.pi)

/-- Type-II covariant Litim-cutoff `d = 4` FRG coefficient `B₂(λ)`. -/
def frgB2 (lam : ℝ) : ℝ :=
  let d := 1 - 2 * lam
  (1 / (2 * Real.pi)) * (-5 / (6 * d) + 1 / (d ^ 2))

/-- Anomalous dimension `η_N(g, λ; N_S, N_D, N_V) = g B₁ / (1 - g B₂)`. -/
def frgEtaN (g lam nS nD nV : ℝ) : ℝ :=
  g * frgB1 lam nS nD nV / (1 - g * frgB2 lam)

/-- Exact 4D Litim-cutoff Wetterich/Reuter Newton beta function `β_g = (2 + η_N) g`. -/
def frgBetaG (g lam nS nD nV : ℝ) : ℝ :=
  (2 + frgEtaN g lam nS nD nV) * g

/-- Exact 4D Litim-cutoff Wetterich/Reuter cosmological-constant beta function `β_λ`. -/
def frgBetaLambda (g lam nS nD nV : ℝ) : ℝ :=
  let η := frgEtaN g lam nS nD nV
  let d := 1 - 2 * lam
  let mVac := nS - 4 * nD + 2 * nV
  (η - 2) * lam + (g / (4 * Real.pi)) * (10 * (1 - η / 6) / d - 8 + mVac)

/-- Tree-level IR-matched dimensionless Newton coupling `g(k_UV) = G_N k_UV² = (1 / (8 π)) * 0.231²`
    at the `{3, 3, 3, 4, 3}` UV cutoff `k_UV = 0.231 M_{Pl,red}` (full IR→UV RK4 running is
    verified in the companion TypeScript laboratory, not integrated in Lean). -/
def gNewtonAtD4UVCutoff : ℝ :=
  (1 / (8 * Real.pi)) * (231 / 1000 : ℝ) ^ 2

/-! ### Private Proofs for Section 3 -/

private theorem hinge_r2_positivity_and_sharpness {n : ℕ} (hn : 0 < n)
    (lam mu : Fin n → ℝ) (hLam : ∀ i, 0 < lam i) (hMu : ∀ i, 0 < mu i) :
    (∀ v : Fin n → ℝ, v ≠ 0 → conformalQuadEH lam v < 0) ∧
    (∀ v : Fin n → ℝ, v ≠ 0 → 0 < hingeQuadR2 mu v) ∧
    (let αCrit := Finset.univ.sup' (Finset.univ_nonempty_iff.mpr ⟨⟨0, hn⟩⟩) (fun i => lam i / mu i)
     (∀ α : ℝ, αCrit < α → ∀ v : Fin n → ℝ, v ≠ 0 →
       0 < conformalQuadEH lam v + α * hingeQuadR2 mu v) ∧
     (∀ α : ℝ, α ≤ αCrit → ∃ v : Fin n → ℝ, v ≠ 0 ∧
       conformalQuadEH lam v + α * hingeQuadR2 mu v ≤ 0)) := by
  have hne : (Finset.univ : Finset (Fin n)).Nonempty :=
    Finset.univ_nonempty_iff.mpr ⟨⟨0, hn⟩⟩
  have hSumPos : ∀ (c v : Fin n → ℝ), (∀ i, 0 < c i) → v ≠ 0 →
      0 < ∑ i : Fin n, c i * v i ^ 2 := by
    intro c v hc hv
    have hex : ∃ i : Fin n, v i ≠ 0 := by
      by_contra h
      push Not at h
      exact hv (funext h)
    rcases hex with ⟨i₀, hi₀⟩
    have hTermPos : 0 < c i₀ * v i₀ ^ 2 := mul_pos (hc i₀) (sq_pos_of_ne_zero hi₀)
    have hGe : c i₀ * v i₀ ^ 2 ≤ ∑ i : Fin n, c i * v i ^ 2 :=
      Finset.single_le_sum (fun i _ => mul_nonneg (hc i).le (sq_nonneg (v i))) (Finset.mem_univ i₀)
    linarith
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro v hv
    unfold conformalQuadEH
    linarith [hSumPos lam v hLam hv]
  · intro v hv
    exact hSumPos mu v hMu hv
  · intro α hα v hv
    have hComb :
        conformalQuadEH lam v + α * hingeQuadR2 mu v =
          ∑ i : Fin n, (α * mu i - lam i) * v i ^ 2 := by
      unfold conformalQuadEH hingeQuadR2
      rw [Finset.mul_sum, ← Finset.sum_neg_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun i _ => by ring
    rw [hComb]
    refine hSumPos (fun i => α * mu i - lam i) v ?_ hv
    intro i
    have hle : lam i / mu i ≤ Finset.univ.sup' hne (fun j => lam j / mu j) :=
      Finset.le_sup' (fun j => lam j / mu j) (Finset.mem_univ i)
    have hlt : lam i / mu i < α := lt_of_le_of_lt hle hα
    have hmul := (div_lt_iff₀ (hMu i)).mp hlt
    linarith
  · intro α hα
    obtain ⟨i₀, _, hi₀⟩ := Finset.exists_mem_eq_sup' hne (fun i => lam i / mu i)
    let e : Fin n → ℝ := fun i => if i = i₀ then 1 else 0
    refine ⟨e, ?_, ?_⟩
    · intro h0
      have := congrFun h0 i₀
      simp [e] at this
    · have hEH : conformalQuadEH lam e = -lam i₀ := by
        unfold conformalQuadEH
        simp [e]
      have hR2 : hingeQuadR2 mu e = mu i₀ := by
        unfold hingeQuadR2
        simp [e]
      rw [hEH, hR2]
      have hle : α ≤ lam i₀ / mu i₀ := by simpa [hi₀] using hα
      have hmul := (le_div_iff₀ (hMu i₀)).mp hle
      linarith

private theorem fresnel_oscillatory_vs_euclidean_divergence (a : ℝ) (ha : 0 < a) :
    Filter.Tendsto (fun x : ℝ => Real.exp (a * x ^ 2)) Filter.atTop Filter.atTop ∧
    ¬ MeasureTheory.Integrable (fun x : ℝ => Real.exp (a * x ^ 2)) ∧
    (∀ δ : ℝ, 0 < δ →
      let b : ℂ := (δ : ℂ) - Complex.I * (a : ℂ)
      (∀ x : ℝ, ‖Complex.exp (-b * (x : ℂ) ^ 2)‖ = Real.exp (-δ * x ^ 2) ∧
        ‖Complex.exp (-b * (x : ℂ) ^ 2)‖ ≤ 1) ∧
      MeasureTheory.Integrable (fun x : ℝ => Complex.exp (-b * (x : ℂ) ^ 2)) ∧
      ‖∫ x : ℝ, Complex.exp (-b * (x : ℂ) ^ 2)‖ ^ 2 = Real.pi / Real.sqrt (δ ^ 2 + a ^ 2)) ∧
    Filter.Tendsto (fun δ : ℝ => Real.pi / Real.sqrt (δ ^ 2 + a ^ 2))
      (nhdsWithin 0 (Set.Ioi 0)) (nhds (Real.pi / a)) := by
  have hDivTop : Filter.Tendsto (fun x : ℝ => Real.exp (a * x ^ 2)) Filter.atTop Filter.atTop := by
    have hsq : Filter.Tendsto (fun x : ℝ => x ^ 2) Filter.atTop Filter.atTop :=
      Filter.tendsto_pow_atTop (by norm_num : 2 ≠ 0)
    exact Real.tendsto_exp_atTop.comp (Filter.Tendsto.const_mul_atTop ha hsq)
  have hNotInt : ¬ MeasureTheory.Integrable (fun x : ℝ => Real.exp (a * x ^ 2)) := by
    have hEq : (fun x : ℝ => Real.exp (a * x ^ 2)) = fun x : ℝ => Real.exp (-(-a) * x ^ 2) := by
      ext x; ring_nf
    rw [hEq, integrable_exp_neg_mul_sq_iff]
    linarith
  have hFresnel : ∀ δ : ℝ, 0 < δ →
      let b : ℂ := (δ : ℂ) - Complex.I * (a : ℂ)
      (∀ x : ℝ, ‖Complex.exp (-b * (x : ℂ) ^ 2)‖ = Real.exp (-δ * x ^ 2) ∧
        ‖Complex.exp (-b * (x : ℂ) ^ 2)‖ ≤ 1) ∧
      MeasureTheory.Integrable (fun x : ℝ => Complex.exp (-b * (x : ℂ) ^ 2)) ∧
      ‖∫ x : ℝ, Complex.exp (-b * (x : ℂ) ^ 2)‖ ^ 2 = Real.pi / Real.sqrt (δ ^ 2 + a ^ 2) := by
    intro δ hδ
    let b : ℂ := (δ : ℂ) - Complex.I * (a : ℂ)
    have hbRe : b.re = δ := by simp [b]
    have hbIm : b.im = -a := by simp [b]
    have hbPos : 0 < b.re := by rw [hbRe]; exact hδ
    have hNormB : ‖b‖ = Real.sqrt (δ ^ 2 + a ^ 2) := by
      rw [Complex.norm_def, Complex.normSq_apply, hbRe, hbIm]
      ring_nf
    refine ⟨?_, ?_, ?_⟩
    · intro x
      have hn : ‖Complex.exp (-b * (x : ℂ) ^ 2)‖ = Real.exp (-δ * x ^ 2) := by
        rw [norm_cexp_neg_mul_sq, hbRe]
      refine ⟨hn, ?_⟩
      rw [hn]
      have hnp : -δ * x ^ 2 ≤ 0 := by nlinarith [sq_nonneg x]
      exact Real.exp_le_one_iff.mpr hnp
    · exact integrable_cexp_neg_mul_sq hbPos
    · have hSq := integral_gaussian_sq_complex hbPos
      have hNormSq := congrArg (fun z : ℂ => ‖z‖) hSq
      rw [norm_pow, norm_div, Complex.norm_real, Real.norm_of_nonneg Real.pi_pos.le, hNormB] at hNormSq
      exact hNormSq
  have hLimit : Filter.Tendsto (fun δ : ℝ => Real.pi / Real.sqrt (δ ^ 2 + a ^ 2))
      (nhdsWithin 0 (Set.Ioi 0)) (nhds (Real.pi / a)) := by
    have hCont : ContinuousAt (fun δ : ℝ => Real.pi / Real.sqrt (δ ^ 2 + a ^ 2)) 0 := by
      refine ContinuousAt.div continuousAt_const ?_ ?_
      · exact (Real.continuous_sqrt.comp ((continuous_pow 2).add continuous_const)).continuousAt
      · simp [Real.sqrt_sq ha.le, ha.ne']
    have hVal : Real.pi / Real.sqrt ((0 : ℝ) ^ 2 + a ^ 2) = Real.pi / a := by
      simp [Real.sqrt_sq ha.le]
    rw [← hVal]
    exact hCont.tendsto.mono_left nhdsWithin_le_nhds
  exact ⟨hDivTop, hNotInt, hFresnel, hLimit⟩

private theorem frg_fixed_point_from_u (nS nD nV u : ℝ) (hu : 0 < u)
    (hDenPos : 0 < 24 * u ^ 2 - 15 * u + 14 - (nS + 2 * nD - 4 * nV))
    (hEtaDenPos : 0 < 18 * u ^ 2 - 10 * u + 14 - (nS + 2 * nD - 4 * nV))
    (hCubicZero :
      -2 * (u - 1) * (24 * u ^ 2 - 15 * u + 14 - (nS + 2 * nD - 4 * nV)) +
        u * (40 * u - 3 * (8 - (nS - 4 * nD + 2 * nV))) = 0) :
    let lam := (u - 1) / (2 * u)
    let g := 12 * Real.pi / (24 * u ^ 2 - 15 * u + 14 - (nS + 2 * nD - 4 * nV))
    0 < g ∧ lam < 1 / 2 ∧ 0 < 1 - g * frgB2 lam ∧
    frgBetaG g lam nS nD nV = 0 ∧ frgBetaLambda g lam nS nD nV = 0 := by
  set M := nS + 2 * nD - 4 * nV
  set V := nS - 4 * nD + 2 * nV
  set D := 24 * u ^ 2 - 15 * u + 14 - M
  set lam := (u - 1) / (2 * u)
  set g := 12 * Real.pi / D
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have hgPos : 0 < g := div_pos (by positivity) hDenPos
  have h1m2lam : 1 - 2 * lam = 1 / u := by
    simp only [lam]
    field_simp [hu.ne']
    ring
  have hLamLt : lam < 1 / 2 := by
    have : 0 < 1 - 2 * lam := by rw [h1m2lam]; positivity
    linarith
  have hB1 : frgB1 lam nS nD nV = (20 * u - 36 * u ^ 2 - 28 + 2 * M) / (12 * Real.pi) := by
    unfold frgB1
    rw [h1m2lam]
    simp only [M]
    field_simp [hu.ne', hPiPos.ne']
    ring
  have hB2 : frgB2 lam = (-5 * u + 6 * u ^ 2) / (12 * Real.pi) := by
    unfold frgB2
    rw [h1m2lam]
    field_simp [hu.ne', hPiPos.ne']
    ring
  have hOneSubGB2 : 1 - g * frgB2 lam = (18 * u ^ 2 - 10 * u + 14 - M) / D := by
    rw [hB2]
    have hgDef : g = 12 * Real.pi / D := rfl
    rw [hgDef]
    field_simp [hDenPos.ne', hPiPos.ne']
    simp only [D]
    ring
  have hDenPosEta : 0 < 1 - g * frgB2 lam := by
    rw [hOneSubGB2]
    exact div_pos hEtaDenPos hDenPos
  have hEtaEq : frgEtaN g lam nS nD nV = -2 := by
    unfold frgEtaN
    rw [hB1, hOneSubGB2]
    have hgDef : g = 12 * Real.pi / D := rfl
    rw [hgDef]
    set E := 18 * u ^ 2 - 10 * u + 14 - M
    field_simp [hDenPos.ne', hPiPos.ne', hEtaDenPos.ne']
    simp only [E]
    ring
  have hBetaG : frgBetaG g lam nS nD nV = 0 := by
    unfold frgBetaG
    rw [hEtaEq]
    ring
  have hBetaLam : frgBetaLambda g lam nS nD nV = 0 := by
    unfold frgBetaLambda
    rw [hEtaEq, h1m2lam]
    have hEq : (-2 - 2) * lam + g / (4 * Real.pi) * (10 * (1 - -2 / 6) / (1 / u) - 8 + (nS - 4 * nD + 2 * nV)) =
        (-2 * (u - 1) * D + u * (40 * u - 3 * (8 - V))) / (u * D) := by
      have hgDef : g = 12 * Real.pi / D := rfl
      have hlamDef : lam = (u - 1) / (2 * u) := rfl
      rw [hgDef, hlamDef]
      field_simp [hu.ne', hDenPos.ne', hPiPos.ne']
      simp only [V]
      ring
    rw [hEq, hCubicZero, zero_div]
  exact ⟨hgPos, hLamLt, hDenPosEta, hBetaG, hBetaLam⟩

private theorem frg_nogo_overscalarized_sm :
    ∀ g lam : ℝ, 0 < g → lam < 1 / 2 →
      ¬ (frgBetaG g lam 34 24 12 = 0 ∧ frgBetaLambda g lam 34 24 12 = 0) := by
  intro g lam hg hLam ⟨hBG, hBL⟩
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have hdPos : 0 < 1 - 2 * lam := by linarith
  set u := 1 / (1 - 2 * lam)
  have huPos : 0 < u := div_pos one_pos hdPos
  have h1m2lam : 1 - 2 * lam = 1 / u := by simp [u]
  have hLamEq : lam = (u - 1) / (2 * u) := by
    have : 1 - 2 * lam = 1 / u := h1m2lam
    field_simp [huPos.ne'] at this ⊢
    linarith
  have hEtaEq : frgEtaN g lam 34 24 12 = -2 := by
    unfold frgBetaG at hBG
    rcases mul_eq_zero.mp hBG with h2 | hg0
    · linarith
    · linarith
  have hB1 : frgB1 lam 34 24 12 = (20 * u - 36 * u ^ 2 + 40) / (12 * Real.pi) := by
    unfold frgB1
    rw [h1m2lam]
    field_simp [huPos.ne', hPiPos.ne']
    ring
  have hB2 : frgB2 lam = (-5 * u + 6 * u ^ 2) / (12 * Real.pi) := by
    unfold frgB2
    rw [h1m2lam]
    field_simp [huPos.ne', hPiPos.ne']
    ring
  have hDenEtaNe : 1 - g * frgB2 lam ≠ 0 := by
    intro h0
    unfold frgEtaN at hEtaEq
    rw [h0, div_zero] at hEtaEq
    norm_num at hEtaEq
  set D := 24 * u ^ 2 - 15 * u - 20
  have hGmulD : g * D = 12 * Real.pi := by
    unfold frgEtaN at hEtaEq
    have hmul := (div_eq_iff hDenEtaNe).mp hEtaEq
    rw [hB1, hB2] at hmul
    field_simp [hPiPos.ne'] at hmul
    simp only [D]
    linarith
  have hDPos : 0 < D := by
    have hR : 0 < 12 * Real.pi := by positivity
    nlinarith
  have hgVal : g = 12 * Real.pi / D := eq_div_of_mul_eq hDPos.ne' hGmulD
  unfold frgBetaLambda at hBL
  rw [hEtaEq, h1m2lam, hLamEq, hgVal] at hBL
  have hBLFrac :
      (-2 - 2) * ((u - 1) / (2 * u)) +
        12 * Real.pi / D / (4 * Real.pi) * (10 * (1 - -2 / 6) / (1 / u) - 8 + (34 - 4 * 24 + 2 * 12)) =
        (-48 * u ^ 3 + 118 * u ^ 2 - 128 * u - 40) / (u * D) := by
    field_simp [huPos.ne', hDPos.ne', hPiPos.ne']
    simp only [D]
    ring
  rw [hBLFrac] at hBL
  have hNumZero : -48 * u ^ 3 + 118 * u ^ 2 - 128 * u - 40 = 0 :=
    (div_eq_zero_iff.mp hBL).resolve_right (mul_pos huPos hDPos).ne'
  have hQuadPos : 0 < 48 * u ^ 2 - 118 * u + 128 := by
    have hSOS : 48 * (48 * u ^ 2 - 118 * u + 128) = (48 * u - 59) ^ 2 + 2663 := by ring
    nlinarith [sq_nonneg (48 * u - 59)]
  have hNeg : -48 * u ^ 3 + 118 * u ^ 2 - 128 * u - 40 < 0 := by
    have hProd : 0 < u * (48 * u ^ 2 - 118 * u + 128) := mul_pos huPos hQuadPos
    linarith
  linarith

private theorem frg_existence_and_uv_cutoff :
    -- (1) Exact λ = 0 screening formulas & Dona-Eichhorn-Percacci bound
    (∀ nS nD nV : ℝ,
      frgB1 0 nS nD nV = (nS + 2 * nD - 4 * nV - 22) / (6 * Real.pi) ∧
      frgB1 0 nS nD nV - 2 * frgB2 0 = (nS + 2 * nD - 4 * nV - 23) / (6 * Real.pi)) ∧
    (frgB1 0 0 0 0 < 0 ∧ frgB1 0 4 24 12 < 0 ∧ frgB1 0 10 24 45 < 0 ∧ 0 < frgB1 0 34 24 12) ∧
    -- (2) Existence of UV non-Gaussian fixed point with strict 0 < 1 - g_* B_2(λ_*)
    --     for Pure Gravity, SM+3ν_R, and Minimal Spin(10)
    (∃ gStar lamStar : ℝ, 69 / 100 < gStar ∧ gStar < 74 / 100 ∧ lamStar < 1 / 2 ∧
      0 < 1 - gStar * frgB2 lamStar ∧
      frgBetaG gStar lamStar 0 0 0 = 0 ∧ frgBetaLambda gStar lamStar 0 0 0 = 0) ∧
    (∃ gStar lamStar : ℝ, 41 / 10 < gStar ∧ gStar < 43 / 10 ∧ lamStar < 1 / 2 ∧
      0 < 1 - gStar * frgB2 lamStar ∧
      frgBetaG gStar lamStar 4 24 12 = 0 ∧ frgBetaLambda gStar lamStar 4 24 12 = 0) ∧
    (∃ gStar lamStar : ℝ, 25 / 100 < gStar ∧ gStar < 26 / 100 ∧ lamStar < 1 / 2 ∧
      0 < 1 - gStar * frgB2 lamStar ∧
      frgBetaG gStar lamStar 10 24 45 = 0 ∧ frgBetaLambda gStar lamStar 10 24 45 = 0) ∧
    -- (3) Exact global algebraic no-go for over-scalarized SM (34, 24, 12)
    (∀ g lam : ℝ, 0 < g → lam < 1 / 2 →
      ¬ (frgBetaG g lam 34 24 12 = 0 ∧ frgBetaLambda g lam 34 24 12 = 0)) ∧
    -- (4) Tree-level IR-matched UV anchor g(0.231 M_{Pl,red}) ∈ (21/10000, 22/10000) < 1% of g_*
    (21 / 10000 < gNewtonAtD4UVCutoff ∧ gNewtonAtD4UVCutoff < 22 / 10000 ∧
      ∀ gStar : ℝ, 1 / 4 < gStar → gNewtonAtD4UVCutoff < (1 / 100) * gStar) := by
  have hPiGt : (3.1415 : ℝ) < Real.pi := Real.pi_gt_d4
  have hPiLt : Real.pi < (3.1416 : ℝ) := Real.pi_lt_d4
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have hLam0 : ∀ nS nD nV : ℝ,
      frgB1 0 nS nD nV = (nS + 2 * nD - 4 * nV - 22) / (6 * Real.pi) ∧
      frgB1 0 nS nD nV - 2 * frgB2 0 = (nS + 2 * nD - 4 * nV - 23) / (6 * Real.pi) := by
    intro nS nD nV
    unfold frgB1 frgB2
    constructor <;> (field_simp [hPiPos.ne']; ring)
  have hSigns : frgB1 0 0 0 0 < 0 ∧ frgB1 0 4 24 12 < 0 ∧
      frgB1 0 10 24 45 < 0 ∧ 0 < frgB1 0 34 24 12 := by
    refine ⟨?_, ?_, ?_, ?_⟩
    · rw [(hLam0 0 0 0).1]; exact div_neg_of_neg_of_pos (by norm_num) (by positivity)
    · rw [(hLam0 4 24 12).1]; exact div_neg_of_neg_of_pos (by norm_num) (by positivity)
    · rw [(hLam0 10 24 45).1]; exact div_neg_of_neg_of_pos (by norm_num) (by positivity)
    · rw [(hLam0 34 24 12).1]; exact div_pos (by norm_num) (by positivity)
  -- Helper IVT root builder on `[uLo, uHi]` where cubic `N(uLo) > 0 > N(uHi)`.
  have hIVT : ∀ (nS nD nV uLo uHi : ℝ), uLo ≤ uHi →
      let N : ℝ → ℝ := fun u =>
        -2 * (u - 1) * (24 * u ^ 2 - 15 * u + 14 - (nS + 2 * nD - 4 * nV)) +
          u * (40 * u - 3 * (8 - (nS - 4 * nD + 2 * nV)))
      N uHi ≤ 0 → 0 ≤ N uLo → ∃ u ∈ Set.Icc uLo uHi, N u = 0 := by
    intro nS nD nV uLo uHi hle N hHi hLo
    have hCont : ContinuousOn N (Set.Icc uLo uHi) := by
      dsimp only [N]
      fun_prop
    exact intermediate_value_Icc' hle hCont ⟨hHi, hLo⟩
  -- Pure gravity (0, 0, 0) on u ∈ [16/10, 165/100]
  have hPure : ∃ gStar lamStar : ℝ, 69 / 100 < gStar ∧ gStar < 74 / 100 ∧ lamStar < 1 / 2 ∧
      0 < 1 - gStar * frgB2 lamStar ∧
      frgBetaG gStar lamStar 0 0 0 = 0 ∧ frgBetaLambda gStar lamStar 0 0 0 = 0 := by
    obtain ⟨u, ⟨huLo, huHi⟩, hN0⟩ :=
      hIVT 0 0 0 (16 / 10) (165 / 100) (by norm_num) (by norm_num) (by norm_num)
    have huPos : 0 < u := by linarith
    have hDenLo : (5144 / 100 : ℝ) ≤ 24 * u ^ 2 - 15 * u + 14 - (0 + 2 * 0 - 4 * 0) := by
      nlinarith
    have hDenHi : 24 * u ^ 2 - 15 * u + 14 - (0 + 2 * 0 - 4 * 0) ≤ 5459 / 100 := by
      nlinarith
    have hDenPos : 0 < 24 * u ^ 2 - 15 * u + 14 - (0 + 2 * 0 - 4 * 0) := by linarith
    have hEtaDenPos : 0 < 18 * u ^ 2 - 10 * u + 14 - (0 + 2 * 0 - 4 * 0) := by nlinarith
    have hFP := frg_fixed_point_from_u 0 0 0 u huPos hDenPos hEtaDenPos hN0
    refine ⟨12 * Real.pi / (24 * u ^ 2 - 15 * u + 14 - (0 + 2 * 0 - 4 * 0)),
      (u - 1) / (2 * u), ?_, ?_, hFP.2.1, hFP.2.2.1, hFP.2.2.2.1, hFP.2.2.2.2⟩
    · rw [lt_div_iff₀ hDenPos]; nlinarith
    · rw [div_lt_iff₀ hDenPos]; nlinarith
  -- SM + 3 ν_R (4, 24, 12) on u ∈ [7/100, 8/100]
  have hSM : ∃ gStar lamStar : ℝ, 41 / 10 < gStar ∧ gStar < 43 / 10 ∧ lamStar < 1 / 2 ∧
      0 < 1 - gStar * frgB2 lamStar ∧
      frgBetaG gStar lamStar 4 24 12 = 0 ∧ frgBetaLambda gStar lamStar 4 24 12 = 0 := by
    obtain ⟨u, ⟨huLo, huHi⟩, hN0⟩ :=
      hIVT 4 24 12 (7 / 100) (8 / 100) (by norm_num) (by norm_num) (by norm_num)
    have huPos : 0 < u := by linarith
    have hDenLo : (895 / 100 : ℝ) ≤ 24 * u ^ 2 - 15 * u + 14 - (4 + 2 * 24 - 4 * 12) := by
      nlinarith
    have hDenHi : 24 * u ^ 2 - 15 * u + 14 - (4 + 2 * 24 - 4 * 12) ≤ 907 / 100 := by
      nlinarith
    have hDenPos : 0 < 24 * u ^ 2 - 15 * u + 14 - (4 + 2 * 24 - 4 * 12) := by linarith
    have hEtaDenPos : 0 < 18 * u ^ 2 - 10 * u + 14 - (4 + 2 * 24 - 4 * 12) := by nlinarith
    have hFP := frg_fixed_point_from_u 4 24 12 u huPos hDenPos hEtaDenPos hN0
    refine ⟨12 * Real.pi / (24 * u ^ 2 - 15 * u + 14 - (4 + 2 * 24 - 4 * 12)),
      (u - 1) / (2 * u), ?_, ?_, hFP.2.1, hFP.2.2.1, hFP.2.2.2.1, hFP.2.2.2.2⟩
    · rw [lt_div_iff₀ hDenPos]; nlinarith
    · rw [div_lt_iff₀ hDenPos]; nlinarith
  -- Minimal Spin(10) (10, 24, 45) on u ∈ [11/10, 115/100]
  have hSpin10 : ∃ gStar lamStar : ℝ, 25 / 100 < gStar ∧ gStar < 26 / 100 ∧ lamStar < 1 / 2 ∧
      0 < 1 - gStar * frgB2 lamStar ∧
      frgBetaG gStar lamStar 10 24 45 = 0 ∧ frgBetaLambda gStar lamStar 10 24 45 = 0 := by
    obtain ⟨u, ⟨huLo, huHi⟩, hN0⟩ :=
      hIVT 10 24 45 (11 / 10) (115 / 100) (by norm_num) (by norm_num) (by norm_num)
    have huPos : 0 < u := by linarith
    have hDenLo : (1485 / 10 : ℝ) ≤ 24 * u ^ 2 - 15 * u + 14 - (10 + 2 * 24 - 4 * 45) := by
      nlinarith
    have hDenHi : 24 * u ^ 2 - 15 * u + 14 - (10 + 2 * 24 - 4 * 45) ≤ 1505 / 10 := by
      nlinarith
    have hDenPos : 0 < 24 * u ^ 2 - 15 * u + 14 - (10 + 2 * 24 - 4 * 45) := by linarith
    have hEtaDenPos : 0 < 18 * u ^ 2 - 10 * u + 14 - (10 + 2 * 24 - 4 * 45) := by nlinarith
    have hFP := frg_fixed_point_from_u 10 24 45 u huPos hDenPos hEtaDenPos hN0
    refine ⟨12 * Real.pi / (24 * u ^ 2 - 15 * u + 14 - (10 + 2 * 24 - 4 * 45)),
      (u - 1) / (2 * u), ?_, ?_, hFP.2.1, hFP.2.2.1, hFP.2.2.2.1, hFP.2.2.2.2⟩
    · rw [lt_div_iff₀ hDenPos]; nlinarith
    · rw [div_lt_iff₀ hDenPos]; nlinarith
  -- Weak-coupling UV anchor g(0.231 M_{Pl,red})
  have hGuvLo : (21 / 10000 : ℝ) < gNewtonAtD4UVCutoff := by
    unfold gNewtonAtD4UVCutoff
    rw [one_div, mul_comm, ← div_eq_mul_inv, lt_div_iff₀ (by positivity : (0 : ℝ) < 8 * Real.pi)]
    nlinarith
  have hGuvHi : gNewtonAtD4UVCutoff < 22 / 10000 := by
    unfold gNewtonAtD4UVCutoff
    rw [one_div, mul_comm, ← div_eq_mul_inv, div_lt_iff₀ (by positivity : (0 : ℝ) < 8 * Real.pi)]
    nlinarith
  refine ⟨hLam0, hSigns, hPure, hSM, hSpin10, frg_nogo_overscalarized_sm,
    hGuvLo, hGuvHi, fun gStar hg => by linarith⟩

/-- **Headline Theorem 3**: Abstract generalized-eigenbasis positivity threshold and sharpness
    for a simultaneously diagonalized definite quadratic-form pair `Q_EH + α Q_{HW}` modeling
    Hamber-Williams hinge curvature-squared stabilization (`4 ∑_t (A_t ε_t)² / V_t`, which in 4D
    approximates Riemann-squared `∫ √g R_{μνρσ}²` with a nonzero `C²` projection and Stelle
    spin-2 ghost tension; negative-definiteness of `H_E` and positive-definiteness of the 31-mode
    `D₄` Hessian `H_{HW}` are verified numerically in the TS lab), exact 1D Euclidean Gaussian
    divergence vs Abel-regulated Lorentzian Fresnel Bochner integrability and `δ → 0⁺` limit
    `π / a` (does not construct an infinite-dimensional measure), and exact 4D Litim-cutoff
    Wetterich/Reuter FRG fixed-point existence with strict `0 < 1 - g_* B₂(λ_*)` for pure gravity,
    Standard Model + `3 ν_R`, and minimal `Spin(10)`, global algebraic no-go for over-scalarized
    Standard Model `(34, 24, 12)`, and tree-level IR-matched UV cutoff
    `g(0.231 M_{Pl,red}) ∈ (21/10⁴, 22/10⁴) < g_* / 100`. -/
theorem thm_utdr_hinge_r2_stabilization_fresnel_and_4d_frg_weak_uv_cutoff :
    -- (1) Abstract diagonal-pencil positivity threshold and sharpness for Q_EH + α Q_{HW}
    (∀ (n : ℕ) (hn : 0 < n) (lam mu : Fin n → ℝ),
      (∀ i, 0 < lam i) → (∀ i, 0 < mu i) →
      (∀ v : Fin n → ℝ, v ≠ 0 → conformalQuadEH lam v < 0) ∧
      (∀ v : Fin n → ℝ, v ≠ 0 → 0 < hingeQuadR2 mu v) ∧
      (let αCrit := Finset.univ.sup' (Finset.univ_nonempty_iff.mpr ⟨⟨0, hn⟩⟩) (fun i => lam i / mu i)
       (∀ α : ℝ, αCrit < α → ∀ v : Fin n → ℝ, v ≠ 0 →
         0 < conformalQuadEH lam v + α * hingeQuadR2 mu v) ∧
       (∀ α : ℝ, α ≤ αCrit → ∃ v : Fin n → ℝ, v ≠ 0 ∧
         conformalQuadEH lam v + α * hingeQuadR2 mu v ≤ 0))) ∧
    -- (2) Exact 1D Euclidean Gaussian divergence vs Abel-regulated Lorentzian Fresnel convergence
    (∀ a : ℝ, 0 < a →
      Filter.Tendsto (fun x : ℝ => Real.exp (a * x ^ 2)) Filter.atTop Filter.atTop ∧
      ¬ MeasureTheory.Integrable (fun x : ℝ => Real.exp (a * x ^ 2)) ∧
      (∀ δ : ℝ, 0 < δ →
        let b : ℂ := (δ : ℂ) - Complex.I * (a : ℂ)
        (∀ x : ℝ, ‖Complex.exp (-b * (x : ℂ) ^ 2)‖ = Real.exp (-δ * x ^ 2) ∧
          ‖Complex.exp (-b * (x : ℂ) ^ 2)‖ ≤ 1) ∧
        MeasureTheory.Integrable (fun x : ℝ => Complex.exp (-b * (x : ℂ) ^ 2)) ∧
        ‖∫ x : ℝ, Complex.exp (-b * (x : ℂ) ^ 2)‖ ^ 2 = Real.pi / Real.sqrt (δ ^ 2 + a ^ 2)) ∧
      Filter.Tendsto (fun δ : ℝ => Real.pi / Real.sqrt (δ ^ 2 + a ^ 2))
        (nhdsWithin 0 (Set.Ioi 0)) (nhds (Real.pi / a))) ∧
    -- (3) Exact 4D Litim-cutoff Wetterich/Reuter FRG fixed points (with 0 < 1 - g_* B_2(λ_*)),
    --     DEP no-go, and tree-level IR-matched UV cutoff
    ((∀ nS nD nV : ℝ,
        frgB1 0 nS nD nV = (nS + 2 * nD - 4 * nV - 22) / (6 * Real.pi) ∧
        frgB1 0 nS nD nV - 2 * frgB2 0 = (nS + 2 * nD - 4 * nV - 23) / (6 * Real.pi)) ∧
      (frgB1 0 0 0 0 < 0 ∧ frgB1 0 4 24 12 < 0 ∧ frgB1 0 10 24 45 < 0 ∧ 0 < frgB1 0 34 24 12) ∧
      (∃ gStar lamStar : ℝ, 69 / 100 < gStar ∧ gStar < 74 / 100 ∧ lamStar < 1 / 2 ∧
        0 < 1 - gStar * frgB2 lamStar ∧
        frgBetaG gStar lamStar 0 0 0 = 0 ∧ frgBetaLambda gStar lamStar 0 0 0 = 0) ∧
      (∃ gStar lamStar : ℝ, 41 / 10 < gStar ∧ gStar < 43 / 10 ∧ lamStar < 1 / 2 ∧
        0 < 1 - gStar * frgB2 lamStar ∧
        frgBetaG gStar lamStar 4 24 12 = 0 ∧ frgBetaLambda gStar lamStar 4 24 12 = 0) ∧
      (∃ gStar lamStar : ℝ, 25 / 100 < gStar ∧ gStar < 26 / 100 ∧ lamStar < 1 / 2 ∧
        0 < 1 - gStar * frgB2 lamStar ∧
        frgBetaG gStar lamStar 10 24 45 = 0 ∧ frgBetaLambda gStar lamStar 10 24 45 = 0) ∧
      (∀ g lam : ℝ, 0 < g → lam < 1 / 2 →
        ¬ (frgBetaG g lam 34 24 12 = 0 ∧ frgBetaLambda g lam 34 24 12 = 0)) ∧
      (21 / 10000 < gNewtonAtD4UVCutoff ∧ gNewtonAtD4UVCutoff < 22 / 10000 ∧
        ∀ gStar : ℝ, 1 / 4 < gStar → gNewtonAtD4UVCutoff < (1 / 100) * gStar)) :=
  ⟨fun _ hn lam mu hLam hMu => hinge_r2_positivity_and_sharpness hn lam mu hLam hMu,
   fun a ha => fresnel_oscillatory_vs_euclidean_divergence a ha,
   frg_existence_and_uv_cutoff⟩

end UnifiedTubeDomainO52AndNonlinearD4ReggeGravity
end Vibe
end
