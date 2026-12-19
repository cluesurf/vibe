module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.Order.Filter.AtTopBot.Basic
public import Mathlib.Topology.Order.Basic

import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Analysis.SpecialFunctions.Pow.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Infinite Hurwitz `π = 1 + i` `D₄` Fractal Blocking Tower and Branching 5D Hyperbolic `SU(3)` RG Scaling

Scope: Three explicit, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) the Hurwitz `π = 1 + i` matrix `M_π` (`M_πᵀ M_π = 2 I₄`, `det M_π = 4`, `M_π² = 2 R_{90°}`,
    `R_{90°}² = -I₄`, `M_π⁴ = -4 I₄`, `M_π⁸ = 16 I₄`, `M_π / √2 ∈ SO(4)`), universal `D₄` closure,
    `π² D₄ = 2 D₄`, exact Hurwitz duality `M_π⁻¹ D₄ = D₄* = ℋ`, Klein four-group quotient
    `D₄ / π D₄ ≅ ℤ₂ × ℤ₂` with unit 3-simplex representatives, `24 ↔ 24` root-shell bijection,
    full `W(F₄)` normalization, Dynkin diagram flip `s₁ ↔ s₄, s₂ ↔ s₃`, and strict outerness.
(2) all-scale spherical 5-design isotropy (`∑ ((M_π^k v) · p)⁴ = 2^(2k) · 12 · (‖p‖²)²`, exact
    2nd moment, vanishing odd moments) for all `k : ℕ`, Hausdorff dimension `log 4 / log √2 = 4`,
    4D conformal action weight invariance, 1-step non-coplanar octahedral edge blocking (`6` paths
    with centroid `U₀ / 2`, `3` common apexes, 4-triangle spanning tent), and 2-step `2 D₄`
    coplanar 4-triangle subdivision.
(3) exact `SU(3)` Casimir `C_2(p, q)` and `1 - 4 / β`, leading weak-coupling (`O(β⁰)`) analytical
    heat-kernel Migdal-Kadanoff recursion and fixed point `β_*`, 4D asymptotic freedom, exact
    `3 / 2` overshoot cut on `D₄` (`λ = √2`) vs `ℤ⁴` (`λ = 2`), `λ → 1⁺` limit `3 / 2` and
    continuum overshoot `2 π² / 11 ∈ (1.79, 1.80)` (Wilson normalization `β = 6 / g²`), leading
    strong-coupling (`a_{1,0} ≈ β/18`) analytical MK approximation `β_c = 18 B_hyp^(-1/(b_area-1))`
    with monotone Coulomb widening, mean-field `ν = 1 / 2`, and `{3, 3, 3, 4, 3}`
    (`B_hyp = 147 / 10`) vs flat 5D (`B_flat = 2 √2`) gap certificates.

Does not prove: Full non-hierarchical 4D Yang-Mills mass gap (Migdal-Kadanoff RG is a
hierarchical bond-moving approximation that overestimates continuum `b_0^{YM}` by `2 π² / 11` as
`λ → 1` and drops non-Abelian plaquette-plaquette frustration), the full multi-character integral
MK-RG operator `F_{n+1}(U) ∝ (∑_r d_r a_r^{b_area} χ_r(U))^{b_bond}`, or derivations of
`C_2(p, q)`, `1 - (3 / β) C_2`, the `-(3 / 4)(b_bond - 1)` curvature shift, `a_{1,0} ≈ β / 18`,
or `b_0^{YM} = 11 / (16 π²)` from `SU(3)` Haar integration or 1-loop QCD perturbation theory
inside Lean (Section 3 proves exact algebraic, limit, derivative, monotonicity, and numerical gap
properties of these two closed-form analytical MK approximations). Does not derive the external
geometric input constants `B_hyp = 1617 / 110 = 147 / 10` and `B_flat = 2 √2` from
`{3, 3, 3, 4, 3}` honeycomb geometry inside this Lean module (they are taken from the outer-shell
bulk-graph growth analysis). Does not prove non-hierarchical 5D pure-Wilson `SU(3)` Monte Carlo
phase order (which exhibits a strongly first-order bulk transition on flat lattices rather than a
continuous UV fixed point), numerical multi-character Gauss-Legendre Weyl quadrature tables, or
direct un-coarse-grained Monte Carlo on the full hyperbolic `{3, 3, 3, 4, 3}` 2-complex.

Headline theorems:
1. `Vibe.FractalHurwitzD4TowerAndBranching5DSU3RG.thm_fhd4_hurwitz_pi_self_similar_d4_tower_klein_quotient_and_wf4_outer_aut`
2. `Vibe.FractalHurwitzD4TowerAndBranching5DSU3RG.thm_fhd4_all_scale_5design_isotropy_conformal_weight_and_octahedral_subdivision`
3. `Vibe.FractalHurwitzD4TowerAndBranching5DSU3RG.thm_fhd4_su3_casimir_mk_beta_overshoot_and_hyperbolic_branching_scaling`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace FractalHurwitzD4TowerAndBranching5DSU3RG

open scoped BigOperators Matrix

/-! ## Section 1: Exact Hurwitz `π = 1 + i` Matrix, `D₄` Tower, Klein Four-Group Quotient, and `W(F₄)` Outer Automorphism -/

/-- Exact `4 × 4` integer matrix `M_π` representing left multiplication by the Hurwitz prime
    `π = 1 + i` on quaternions `q = x₀ + x₁ i + x₂ j + x₃ k ∈ ℍ ≅ ℝ⁴`. -/
def hurwitzPiMat : Matrix (Fin 4) (Fin 4) ℤ :=
  !![1, -1, 0, 0;
     1,  1, 0, 0;
     0,  0, 1, -1;
     0,  0, 1,  1]

/-- Exact `4 × 4` integer `90°` left-isoclinic rotation matrix `R_{90°}` satisfying
    `M_π² = 2 R_{90°}` and `R_{90°}² = -I₄`. -/
def rot90Mat : Matrix (Fin 4) (Fin 4) ℤ :=
  !![0, -1, 0,  0;
     1,  0, 0,  0;
     0,  0, 0, -1;
     0,  0, 1,  0]

/-- Real lift `M_π ∈ Matrix (Fin 4) (Fin 4) ℝ`. -/
def hurwitzPiMatR : Matrix (Fin 4) (Fin 4) ℝ :=
  hurwitzPiMat.map (Int.cast : ℤ → ℝ)

/-- Normalized `45°` Clifford rotation matrix `M_π / √2 ∈ SO(4)`. -/
def hurwitzUnitRotR : Matrix (Fin 4) (Fin 4) ℝ :=
  ((Real.sqrt 2)⁻¹ : ℝ) • hurwitzPiMatR

/-- Integer Euclidean inner product on `ℤ⁴`. -/
def vecDotZ (u v : Fin 4 → ℤ) : ℤ :=
  ∑ i : Fin 4, u i * v i

/-- Integer squared Euclidean norm on `ℤ⁴`. -/
def vecNormSqZ (v : Fin 4 → ℤ) : ℤ :=
  vecDotZ v v

/-- Real Euclidean inner product on `ℝ⁴`. -/
def vecDotR (u v : Fin 4 → ℝ) : ℝ :=
  ∑ i : Fin 4, u i * v i

/-- Real squared Euclidean norm on `ℝ⁴`. -/
def vecNormSqR (v : Fin 4 → ℝ) : ℝ :=
  vecDotR v v

/-- Membership predicate for the `D₄` checkerboard lattice `{v ∈ ℤ⁴ : 2 ∣ v₀ + v₁ + v₂ + v₃}`. -/
def isD4 (v : Fin 4 → ℤ) : Prop :=
  (2 : ℤ) ∣ (v 0 + v 1 + v 2 + v 3)

/-- Membership predicate for the Hurwitz integer lattice `ℋ = D₄* = ℤ⁴ ∪ (ℤ⁴ + (1/2, 1/2, 1/2, 1/2))`,
    parameterized by doubled integer coordinates of uniform parity. -/
def isHurwitzDual (x : Fin 4 → ℝ) : Prop :=
  ∃ a : Fin 4 → ℤ,
    (∀ i : Fin 4, x i = (a i : ℝ) / 2) ∧
    a 0 % 2 = a 1 % 2 ∧ a 1 % 2 = a 2 % 2 ∧ a 2 % 2 = a 3 % 2

/-- Parity homomorphism `χ(w) = ((w₀ + w₁) % 2, (w₁ + w₃) % 2)` identifying `D₄ / π D₄ ≅ ℤ₂ × ℤ₂`. -/
def cosetParityChi (w : Fin 4 → ℤ) : ℤ × ℤ :=
  ((w 0 + w 1) % 2, (w 1 + w 3) % 2)

/-- The four minimal coset representatives of `D₄ / π D₄` forming a regular unit 3-simplex in `D₄`. -/
def cosetRep (i : Fin 4) : Fin 4 → ℤ :=
  match i.val with
  | 0 => ![0, 0, 0, 0]
  | 1 => ![1, 1, 0, 0]
  | 2 => ![1, 0, 1, 0]
  | _ => ![0, 1, 1, 0]

/-- The `24` minimal `D₄` roots (`‖v‖² = 2`), arranged in `12` consecutive antipodal pairs `(v, -v)`. -/
def d4Root (i : Fin 24) : Fin 4 → ℤ :=
  match i.val with
  | 0  => ![ 1,  1,  0,  0]
  | 1  => ![-1, -1,  0,  0]
  | 2  => ![ 1, -1,  0,  0]
  | 3  => ![-1,  1,  0,  0]
  | 4  => ![ 1,  0,  1,  0]
  | 5  => ![-1,  0, -1,  0]
  | 6  => ![ 1,  0, -1,  0]
  | 7  => ![-1,  0,  1,  0]
  | 8  => ![ 1,  0,  0,  1]
  | 9  => ![-1,  0,  0, -1]
  | 10 => ![ 1,  0,  0, -1]
  | 11 => ![-1,  0,  0,  1]
  | 12 => ![ 0,  1,  1,  0]
  | 13 => ![ 0, -1, -1,  0]
  | 14 => ![ 0,  1, -1,  0]
  | 15 => ![ 0, -1,  1,  0]
  | 16 => ![ 0,  1,  0,  1]
  | 17 => ![ 0, -1,  0, -1]
  | 18 => ![ 0,  1,  0, -1]
  | 19 => ![ 0, -1,  0,  1]
  | 20 => ![ 0,  0,  1,  1]
  | 21 => ![ 0,  0, -1, -1]
  | 22 => ![ 0,  0,  1, -1]
  | _  => ![ 0,  0, -1,  1]

/-- Real lift of the `24` minimal `D₄` roots. -/
def d4RootR (i : Fin 24) : Fin 4 → ℝ :=
  fun μ => (d4Root i μ : ℝ)

/-- The `24` second-shell `D₄` vectors (`‖v‖² = 4`, long `F₄` roots): `8` axis vectors `±2 e_k`
    followed by `16` diagonal vectors `(±1, ±1, ±1, ±1)`. -/
def d4SecondShell (i : Fin 24) : Fin 4 → ℤ :=
  match i.val with
  | 0  => ![ 2,  0,  0,  0]
  | 1  => ![-2,  0,  0,  0]
  | 2  => ![ 0,  2,  0,  0]
  | 3  => ![ 0, -2,  0,  0]
  | 4  => ![ 0,  0,  2,  0]
  | 5  => ![ 0,  0, -2,  0]
  | 6  => ![ 0,  0,  0,  2]
  | 7  => ![ 0,  0,  0, -2]
  | 8  => ![ 1,  1,  1,  1]
  | 9  => ![ 1,  1,  1, -1]
  | 10 => ![ 1,  1, -1,  1]
  | 11 => ![ 1,  1, -1, -1]
  | 12 => ![ 1, -1,  1,  1]
  | 13 => ![ 1, -1,  1, -1]
  | 14 => ![ 1, -1, -1,  1]
  | 15 => ![ 1, -1, -1, -1]
  | 16 => ![-1,  1,  1,  1]
  | 17 => ![-1,  1,  1, -1]
  | 18 => ![-1,  1, -1,  1]
  | 19 => ![-1,  1, -1, -1]
  | 20 => ![-1, -1,  1,  1]
  | 21 => ![-1, -1,  1, -1]
  | 22 => ![-1, -1, -1,  1]
  | _  => ![-1, -1, -1, -1]

/-- Real orthogonal reflection matrix `I₄ - (2 / ‖r‖²) r rᵀ` across the hyperplane `r⊥`. -/
def reflMatR (r : Fin 4 → ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j => (if i = j then (1 : ℝ) else 0) - 2 * r i * r j / vecNormSqR r

/-- Bourbaki-ordered `D₄`-integral simple roots of `F₄`: `α₁, α₂` long (`‖α‖² = 4`) and `α₃, α₄` short (`‖α‖² = 2`). -/
def f4SimpleRoot (i : Fin 4) : Fin 4 → ℝ :=
  match i.val with
  | 0 => ![1, -1, -1, -1]
  | 1 => ![0,  0,  0,  2]
  | 2 => ![0,  0,  1, -1]
  | _ => ![0,  1, -1,  0]

/-- The four `F₄` Coxeter reflection generators `s₁, s₂` (long) and `s₃, s₄` (short). -/
def f4ReflGen (i : Fin 4) : Matrix (Fin 4) (Fin 4) ℝ :=
  reflMatR (f4SimpleRoot i)

/-- Conjugation by `M_π` on `4 × 4` real matrices: `M_π A M_π⁻¹ = (1/2) M_π A M_πᵀ`. -/
def hurwitzConjR (A : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  (1 / 2 : ℝ) • (hurwitzPiMatR * A * hurwitzPiMatRᵀ)

/-- Inductive characterization of the `F₄` Weyl group `W(F₄)` generated by `s₁, s₂, s₃, s₄`. -/
inductive InWF4 : Matrix (Fin 4) (Fin 4) ℝ → Prop
  | one : InWF4 1
  | gen (i : Fin 4) : InWF4 (f4ReflGen i)
  | mul {A B : Matrix (Fin 4) (Fin 4) ℝ} : InWF4 A → InWF4 B → InWF4 (A * B)

/-- Explicit inner Weyl element `w_swap = (s₁ s₂ s₃ s₂ s₁) s₃ ∈ W(F₄)` aligning `M_π / √2` with
    the canonical `F₄` Dynkin diagram reflection `s₁ ↔ s₄, s₂ ↔ s₃`. -/
def f4DiagramAlignWeyl : Matrix (Fin 4) (Fin 4) ℝ :=
  (f4ReflGen 0 * f4ReflGen 1 * f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 0) * f4ReflGen 2

/-- Orthogonal outer automorphism `τ = w_swap (M_π / √2)` inducing `s₁ ↔ s₄` and `s₂ ↔ s₃`. -/
def f4DiagramAutoMat : Matrix (Fin 4) (Fin 4) ℝ :=
  f4DiagramAlignWeyl * hurwitzUnitRotR

private def vec4Hash (v : Fin 4 → ℤ) : ℤ :=
  1000 * v 0 + 100 * v 1 + 10 * v 2 + v 3

private def d4RootInvHash (c : ℤ) : Fin 24 :=
  match c with
  | 1100  => 0
  | -1100 => 1
  | 900   => 2
  | -900  => 3
  | 1010  => 4
  | -1010 => 5
  | 990   => 6
  | -990  => 7
  | 1001  => 8
  | -1001 => 9
  | 999   => 10
  | -999  => 11
  | 110   => 12
  | -110  => 13
  | 90    => 14
  | -90   => 15
  | 101   => 16
  | -101  => 17
  | 99    => 18
  | -99   => 19
  | 11    => 20
  | -11   => 21
  | 9     => 22
  | _     => 23

private def d4ShellInvHash (c : ℤ) : Fin 24 :=
  match c with
  | 2000  => 0
  | -2000 => 1
  | 200   => 2
  | -200  => 3
  | 20    => 4
  | -20   => 5
  | 2     => 6
  | -2    => 7
  | 1111  => 8
  | 1109  => 9
  | 1091  => 10
  | 1089  => 11
  | 911   => 12
  | 909   => 13
  | 891   => 14
  | 889   => 15
  | -889  => 16
  | -891  => 17
  | -909  => 18
  | -911  => 19
  | -1089 => 20
  | -1091 => 21
  | -1109 => 22
  | _     => 23

private def f4Gen0Explicit : Matrix (Fin 4) (Fin 4) ℝ :=
  (1 / 2 : ℝ) • !![1,  1,  1,  1;
                   1,  1, -1, -1;
                   1, -1,  1, -1;
                   1, -1, -1,  1]

private def f4Gen1Explicit : Matrix (Fin 4) (Fin 4) ℝ :=
  !![1, 0, 0,  0;
     0, 1, 0,  0;
     0, 0, 1,  0;
     0, 0, 0, -1]

private def f4Gen2Explicit : Matrix (Fin 4) (Fin 4) ℝ :=
  !![1, 0, 0, 0;
     0, 1, 0, 0;
     0, 0, 0, 1;
     0, 0, 1, 0]

private def f4Gen3Explicit : Matrix (Fin 4) (Fin 4) ℝ :=
  !![1, 0, 0, 0;
     0, 0, 1, 0;
     0, 1, 0, 0;
     0, 0, 0, 1]

private theorem f4ReflGen_explicit :
    f4ReflGen 0 = f4Gen0Explicit ∧
    f4ReflGen 1 = f4Gen1Explicit ∧
    f4ReflGen 2 = f4Gen2Explicit ∧
    f4ReflGen 3 = f4Gen3Explicit := by
  refine ⟨?_, ?_, ?_, ?_⟩ <;>
    (ext a b; fin_cases a <;> fin_cases b <;>
      simp [f4ReflGen, reflMatR, f4SimpleRoot, vecNormSqR, vecDotR, Fin.sum_univ_four,
        f4Gen0Explicit, f4Gen1Explicit, f4Gen2Explicit, f4Gen3Explicit] <;> norm_num)

private theorem hurwitzPiMat_mul_transpose :
    hurwitzPiMatᵀ * hurwitzPiMat = (2 : ℤ) • (1 : Matrix (Fin 4) (Fin 4) ℤ) ∧
    hurwitzPiMat * hurwitzPiMatᵀ = (2 : ℤ) • (1 : Matrix (Fin 4) (Fin 4) ℤ) := by
  constructor <;> (ext i j; fin_cases i <;> fin_cases j <;>
    simp [hurwitzPiMat, Matrix.mul_apply, Fin.sum_univ_four])

private theorem hurwitzPiMat_det :
    Matrix.det hurwitzPiMat = 4 := by
  rw [Matrix.det_succ_row_zero]
  simp [Fin.sum_univ_four, Matrix.det_fin_three, hurwitzPiMat, Fin.succAbove]

private theorem hurwitzPiMat_powers :
    hurwitzPiMat ^ 2 = (2 : ℤ) • rot90Mat ∧
    rot90Mat ^ 2 = -(1 : Matrix (Fin 4) (Fin 4) ℤ) ∧
    hurwitzPiMat ^ 4 = (-4 : ℤ) • (1 : Matrix (Fin 4) (Fin 4) ℤ) ∧
    hurwitzPiMat ^ 8 = (16 : ℤ) • (1 : Matrix (Fin 4) (Fin 4) ℤ) := by
  have hSq : hurwitzPiMat ^ 2 = (2 : ℤ) • rot90Mat := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [pow_two, hurwitzPiMat, rot90Mat, Matrix.mul_apply, Fin.sum_univ_four]
  have hRotSq : rot90Mat ^ 2 = -(1 : Matrix (Fin 4) (Fin 4) ℤ) := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [pow_two, rot90Mat, Matrix.mul_apply, Fin.sum_univ_four]
  have h4 : hurwitzPiMat ^ 4 = (-4 : ℤ) • (1 : Matrix (Fin 4) (Fin 4) ℤ) := by
    have hEq : hurwitzPiMat ^ 4 = (hurwitzPiMat ^ 2) ^ 2 := by
      calc hurwitzPiMat ^ 4 = hurwitzPiMat ^ (2 * 2) := rfl
        _ = (hurwitzPiMat ^ 2) ^ 2 := pow_mul hurwitzPiMat 2 2
    rw [hEq, hSq, pow_two, smul_mul_smul_comm,
      show rot90Mat * rot90Mat = rot90Mat ^ 2 from (pow_two rot90Mat).symm, hRotSq]
    ext i j
    fin_cases i <;> fin_cases j <;> simp
  have h8 : hurwitzPiMat ^ 8 = (16 : ℤ) • (1 : Matrix (Fin 4) (Fin 4) ℤ) := by
    have hEq : hurwitzPiMat ^ 8 = (hurwitzPiMat ^ 4) ^ 2 := by
      calc hurwitzPiMat ^ 8 = hurwitzPiMat ^ (4 * 2) := rfl
        _ = (hurwitzPiMat ^ 4) ^ 2 := pow_mul hurwitzPiMat 4 2
    rw [hEq, h4, pow_two, smul_mul_smul_comm]
    ext i j
    fin_cases i <;> fin_cases j <;> simp
  exact ⟨hSq, hRotSq, h4, h8⟩

private theorem hurwitzPiMatR_orth_and_unit_so4 :
    hurwitzPiMatRᵀ * hurwitzPiMatR = (2 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) ∧
    hurwitzPiMatR * hurwitzPiMatRᵀ = (2 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) ∧
    hurwitzUnitRotRᵀ * hurwitzUnitRotR = 1 ∧
    hurwitzUnitRotR * hurwitzUnitRotRᵀ = 1 ∧
    Matrix.det hurwitzUnitRotR = 1 := by
  have hSqrt2Sq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSqrt2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hMTM : hurwitzPiMatRᵀ * hurwitzPiMatR = (2 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hurwitzPiMatR, hurwitzPiMat, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have hMMT : hurwitzPiMatR * hurwitzPiMatRᵀ = (2 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hurwitzPiMatR, hurwitzPiMat, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have hUTU : hurwitzUnitRotRᵀ * hurwitzUnitRotR = 1 := by
    unfold hurwitzUnitRotR
    rw [Matrix.transpose_smul, smul_mul_smul_comm, hMTM, smul_smul]
    have hOne : (Real.sqrt 2)⁻¹ * (Real.sqrt 2)⁻¹ * 2 = 1 := by
      field_simp [hSqrt2Ne]
      linarith [hSqrt2Sq]
    rw [hOne, one_smul]
  have hUUT : hurwitzUnitRotR * hurwitzUnitRotRᵀ = 1 := by
    unfold hurwitzUnitRotR
    rw [Matrix.transpose_smul, smul_mul_smul_comm, hMMT, smul_smul]
    have hOne : (Real.sqrt 2)⁻¹ * (Real.sqrt 2)⁻¹ * 2 = 1 := by
      field_simp [hSqrt2Ne]
      linarith [hSqrt2Sq]
    rw [hOne, one_smul]
  have hDetR : Matrix.det hurwitzPiMatR = 4 := by
    change ((Int.castRingHom ℝ).mapMatrix hurwitzPiMat).det = 4
    rw [← RingHom.map_det, hurwitzPiMat_det]
    norm_num
  have hDetU : Matrix.det hurwitzUnitRotR = 1 := by
    unfold hurwitzUnitRotR
    rw [Matrix.det_smul, Fintype.card_fin, hDetR]
    have hPow4 : (Real.sqrt 2) ^ 4 = 4 := by
      calc (Real.sqrt 2) ^ 4 = ((Real.sqrt 2) ^ 2) ^ 2 := by ring
      _ = 2 ^ 2 := by rw [hSqrt2Sq]
      _ = 4 := by norm_num
    rw [inv_pow, hPow4]
    norm_num
  exact ⟨hMTM, hMMT, hUTU, hUUT, hDetU⟩

private theorem hurwitzPiMat_mulVec_coords (v : Fin 4 → ℤ) :
    hurwitzPiMat.mulVec v 0 = v 0 - v 1 ∧
    hurwitzPiMat.mulVec v 1 = v 0 + v 1 ∧
    hurwitzPiMat.mulVec v 2 = v 2 - v 3 ∧
    hurwitzPiMat.mulVec v 3 = v 2 + v 3 := by
  refine ⟨?_, ?_, ?_, ?_⟩ <;>
    (simp [hurwitzPiMat, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; try ring)

private theorem hurwitzPiMatR_mulVec_coords (x : Fin 4 → ℝ) :
    hurwitzPiMatR.mulVec x 0 = x 0 - x 1 ∧
    hurwitzPiMatR.mulVec x 1 = x 0 + x 1 ∧
    hurwitzPiMatR.mulVec x 2 = x 2 - x 3 ∧
    hurwitzPiMatR.mulVec x 3 = x 2 + x 3 := by
  refine ⟨?_, ?_, ?_, ?_⟩ <;>
    (simp [hurwitzPiMatR, hurwitzPiMat, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; try ring)

private theorem hurwitzPiMat_normSqZ (v : Fin 4 → ℤ) :
    vecNormSqZ (hurwitzPiMat.mulVec v) = 2 * vecNormSqZ v := by
  have hc := hurwitzPiMat_mulVec_coords v
  simp only [vecNormSqZ, vecDotZ, Fin.sum_univ_four, hc.1, hc.2.1, hc.2.2.1, hc.2.2.2]
  ring

private theorem hurwitzPiMat_mulVec_injective :
    Function.Injective hurwitzPiMat.mulVec := by
  intro u v huv
  have hu := hurwitzPiMat_mulVec_coords u
  have hv := hurwitzPiMat_mulVec_coords v
  have h0 : u 0 - u 1 = v 0 - v 1 := by
    have := congr_fun huv 0; linarith [hu.1, hv.1]
  have h1 : u 0 + u 1 = v 0 + v 1 := by
    have := congr_fun huv 1; linarith [hu.2.1, hv.2.1]
  have h2 : u 2 - u 3 = v 2 - v 3 := by
    have := congr_fun huv 2; linarith [hu.2.2.1, hv.2.2.1]
  have h3 : u 2 + u 3 = v 2 + v 3 := by
    have := congr_fun huv 3; linarith [hu.2.2.2, hv.2.2.2]
  funext i
  fin_cases i <;> dsimp <;> omega

private theorem hurwitzPiMat_maps_into_d4 (v : Fin 4 → ℤ) :
    isD4 (hurwitzPiMat.mulVec v) := by
  have hc := hurwitzPiMat_mulVec_coords v
  unfold isD4
  refine ⟨v 0 + v 2, ?_⟩
  linarith [hc.1, hc.2.1, hc.2.2.1, hc.2.2.2]

private theorem hurwitzPiMat_sq_d4_eq_two_d4 :
    (∀ v : Fin 4 → ℤ, isD4 v →
      ∃ u : Fin 4 → ℤ, isD4 u ∧ (hurwitzPiMat ^ 2).mulVec v = (2 : ℤ) • u) ∧
    (∀ w : Fin 4 → ℤ, isD4 w →
      ∃ v : Fin 4 → ℤ, isD4 v ∧ (hurwitzPiMat ^ 2).mulVec v = (2 : ℤ) • w) := by
  have hSq := hurwitzPiMat_powers.1
  have hRotCoords : ∀ x : Fin 4 → ℤ,
      rot90Mat.mulVec x 0 = -x 1 ∧
      rot90Mat.mulVec x 1 = x 0 ∧
      rot90Mat.mulVec x 2 = -x 3 ∧
      rot90Mat.mulVec x 3 = x 2 := by
    intro x
    refine ⟨?_, ?_, ?_, ?_⟩ <;>
      simp [rot90Mat, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
  constructor
  · intro v hv
    refine ⟨rot90Mat.mulVec v, ?_, ?_⟩
    · rcases hv with ⟨k, hk⟩
      have hr := hRotCoords v
      refine ⟨k - v 1 - v 3, ?_⟩
      linarith [hr.1, hr.2.1, hr.2.2.1, hr.2.2.2]
    · rw [hSq, Matrix.smul_mulVec]
  · intro w hw
    refine ⟨-(rot90Mat.mulVec w), ?_, ?_⟩
    · rcases hw with ⟨k, hk⟩
      have hr := hRotCoords w
      refine ⟨w 1 + w 3 - k, ?_⟩
      simp only [Pi.neg_apply]
      linarith [hr.1, hr.2.1, hr.2.2.1, hr.2.2.2]
    · rw [hSq, Matrix.smul_mulVec, Matrix.mulVec_neg, Matrix.mulVec_mulVec,
        ← pow_two, hurwitzPiMat_powers.2.1, Matrix.neg_mulVec, Matrix.one_mulVec,
        smul_neg, smul_neg, neg_neg]

private theorem hurwitz_preimage_iff_hurwitzDual (x : Fin 4 → ℝ) :
    (∃ w : Fin 4 → ℤ, isD4 w ∧ hurwitzPiMatR.mulVec x = fun i => (w i : ℝ)) ↔
      isHurwitzDual x := by
  have hx := hurwitzPiMatR_mulVec_coords x
  constructor
  · rintro ⟨w, ⟨m, hm⟩, hEq⟩
    have h0 : x 0 - x 1 = (w 0 : ℝ) := by simpa [hx.1] using congr_fun hEq 0
    have h1 : x 0 + x 1 = (w 1 : ℝ) := by simpa [hx.2.1] using congr_fun hEq 1
    have h2 : x 2 - x 3 = (w 2 : ℝ) := by simpa [hx.2.2.1] using congr_fun hEq 2
    have h3 : x 2 + x 3 = (w 3 : ℝ) := by simpa [hx.2.2.2] using congr_fun hEq 3
    let a : Fin 4 → ℤ := ![w 0 + w 1, w 1 - w 0, w 2 + w 3, w 3 - w 2]
    refine ⟨a, ?_, ?_, ?_, ?_⟩
    · intro i
      fin_cases i
      · change x 0 = ((w 0 + w 1 : ℤ) : ℝ) / 2; push_cast; linarith
      · change x 1 = ((w 1 - w 0 : ℤ) : ℝ) / 2; push_cast; linarith
      · change x 2 = ((w 2 + w 3 : ℤ) : ℝ) / 2; push_cast; linarith
      · change x 3 = ((w 3 - w 2 : ℤ) : ℝ) / 2; push_cast; linarith
    · simp only [a, Matrix.cons_val_zero, Matrix.cons_val_one]; omega
    · simp only [a, Matrix.cons_val]; omega
    · simp only [a, Matrix.cons_val]; omega
  · rintro ⟨a, ha, hp01, hp12, hp23⟩
    let w : Fin 4 → ℤ := ![(a 0 - a 1) / 2, (a 0 + a 1) / 2, (a 2 - a 3) / 2, (a 2 + a 3) / 2]
    have hd01 : (2 : ℤ) ∣ (a 0 - a 1) := by omega
    have hs01 : (2 : ℤ) ∣ (a 0 + a 1) := by omega
    have hd23 : (2 : ℤ) ∣ (a 2 - a 3) := by omega
    have hs23 : (2 : ℤ) ∣ (a 2 + a 3) := by omega
    refine ⟨w, ?_, ?_⟩
    · unfold isD4
      simp only [w, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      omega
    · funext i
      have ha0 := ha 0; have ha1 := ha 1; have ha2 := ha 2; have ha3 := ha 3
      fin_cases i
      · change hurwitzPiMatR.mulVec x 0 = (((a 0 - a 1) / 2 : ℤ) : ℝ)
        rw [hx.1]
        have hcast : ((a 0 - a 1) / 2 : ℤ) * 2 = a 0 - a 1 := Int.ediv_mul_cancel hd01
        have hR : (((a 0 - a 1) / 2 : ℤ) : ℝ) * 2 = (a 0 : ℝ) - (a 1 : ℝ) := by exact_mod_cast hcast
        linarith
      · change hurwitzPiMatR.mulVec x 1 = (((a 0 + a 1) / 2 : ℤ) : ℝ)
        rw [hx.2.1]
        have hcast : ((a 0 + a 1) / 2 : ℤ) * 2 = a 0 + a 1 := Int.ediv_mul_cancel hs01
        have hR : (((a 0 + a 1) / 2 : ℤ) : ℝ) * 2 = (a 0 : ℝ) + (a 1 : ℝ) := by exact_mod_cast hcast
        linarith
      · change hurwitzPiMatR.mulVec x 2 = (((a 2 - a 3) / 2 : ℤ) : ℝ)
        rw [hx.2.2.1]
        have hcast : ((a 2 - a 3) / 2 : ℤ) * 2 = a 2 - a 3 := Int.ediv_mul_cancel hd23
        have hR : (((a 2 - a 3) / 2 : ℤ) : ℝ) * 2 = (a 2 : ℝ) - (a 3 : ℝ) := by exact_mod_cast hcast
        linarith
      · change hurwitzPiMatR.mulVec x 3 = (((a 2 + a 3) / 2 : ℤ) : ℝ)
        rw [hx.2.2.2]
        have hcast : ((a 2 + a 3) / 2 : ℤ) * 2 = a 2 + a 3 := Int.ediv_mul_cancel hs23
        have hR : (((a 2 + a 3) / 2 : ℤ) : ℝ) * 2 = (a 2 : ℝ) + (a 3 : ℝ) := by exact_mod_cast hcast
        linarith

private theorem hurwitzDual_iff_d4_dual_lattice (x : Fin 4 → ℝ) :
    isHurwitzDual x ↔
      (∀ v : Fin 4 → ℤ, isD4 v → ∃ m : ℤ, vecDotR x (fun i => (v i : ℝ)) = (m : ℝ)) := by
  constructor
  · rintro ⟨a, ha, hp01, hp12, hp23⟩ v ⟨k, hk⟩
    have hEven : (2 : ℤ) ∣ (a 0 * v 0 + a 1 * v 1 + a 2 * v 2 + a 3 * v 3) := by
      have hMod : (a 0 * v 0 + a 1 * v 1 + a 2 * v 2 + a 3 * v 3) -
          a 0 * (v 0 + v 1 + v 2 + v 3) =
          (a 1 - a 0) * v 1 + (a 2 - a 0) * v 2 + (a 3 - a 0) * v 3 := by ring
      have h10 : (2 : ℤ) ∣ (a 1 - a 0) := by omega
      have h20 : (2 : ℤ) ∣ (a 2 - a 0) := by omega
      have h30 : (2 : ℤ) ∣ (a 3 - a 0) := by omega
      rcases h10 with ⟨q1, hq1⟩
      rcases h20 with ⟨q2, hq2⟩
      rcases h30 with ⟨q3, hq3⟩
      refine ⟨a 0 * k + q1 * v 1 + q2 * v 2 + q3 * v 3, ?_⟩
      rw [hk, hq1, hq2, hq3] at hMod
      linarith
    rcases hEven with ⟨m, hm⟩
    refine ⟨m, ?_⟩
    have hR : (a 0 : ℝ) * (v 0 : ℝ) + (a 1 : ℝ) * (v 1 : ℝ) +
        (a 2 : ℝ) * (v 2 : ℝ) + (a 3 : ℝ) * (v 3 : ℝ) = 2 * (m : ℝ) := by
      exact_mod_cast hm
    simp only [vecDotR, Fin.sum_univ_four, ha 0, ha 1, ha 2, ha 3]
    linarith
  · intro hDual
    have hAxis : ∀ j : Fin 4, ∃ a_j : ℤ, 2 * x j = (a_j : ℝ) := by
      intro j
      let e2 : Fin 4 → ℤ := fun i => if i = j then 2 else 0
      have he2 : isD4 e2 := by
        unfold isD4
        fin_cases j <;> simp [e2]
      rcases hDual e2 he2 with ⟨m, hm⟩
      refine ⟨m, ?_⟩
      fin_cases j <;> (dsimp; simp [vecDotR, e2] at hm; linarith)
    choose a ha2 using hAxis
    have ha : ∀ i : Fin 4, x i = (a i : ℝ) / 2 := fun i => by linarith [ha2 i]
    have hPair : ∀ (u : Fin 4 → ℤ), isD4 u →
        (2 : ℤ) ∣ (a 0 * u 0 + a 1 * u 1 + a 2 * u 2 + a 3 * u 3) := by
      intro u hu
      rcases hDual u hu with ⟨m, hm⟩
      refine ⟨m, ?_⟩
      have hR : (a 0 : ℝ) * (u 0 : ℝ) + (a 1 : ℝ) * (u 1 : ℝ) +
          (a 2 : ℝ) * (u 2 : ℝ) + (a 3 : ℝ) * (u 3 : ℝ) = 2 * (m : ℝ) := by
        simp only [vecDotR, Fin.sum_univ_four, ha 0, ha 1, ha 2, ha 3] at hm
        linarith
      exact_mod_cast hR
    have h01 := hPair ![1, 1, 0, 0] (by unfold isD4; norm_num)
    have h12 := hPair ![0, 1, 1, 0] (by unfold isD4; norm_num)
    have h23 := hPair ![0, 0, 1, 1] (by unfold isD4; norm_num)
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
      mul_one, mul_zero, add_zero, zero_add] at h01 h12 h23
    exact ⟨a, ha, by omega, by omega, by omega⟩

private theorem klein_four_kernel_iff (w : Fin 4 → ℤ) (hw : isD4 w) :
    cosetParityChi w = (0, 0) ↔ ∃ u : Fin 4 → ℤ, isD4 u ∧ hurwitzPiMat.mulVec u = w := by
  constructor
  · intro hChi
    have h01 : (w 0 + w 1) % 2 = 0 := congr_arg Prod.fst hChi
    have h13 : (w 1 + w 3) % 2 = 0 := congr_arg Prod.snd hChi
    rcases hw with ⟨k, hk⟩
    let u : Fin 4 → ℤ := ![(w 0 + w 1) / 2, (w 1 - w 0) / 2, (w 2 + w 3) / 2, (w 3 - w 2) / 2]
    refine ⟨u, ?_, ?_⟩
    · unfold isD4
      simp only [u, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      omega
    · have hu := hurwitzPiMat_mulVec_coords u
      funext i
      fin_cases i
      · change hurwitzPiMat.mulVec u 0 = w 0; rw [hu.1]; simp only [u, Matrix.cons_val_zero, Matrix.cons_val_one]; omega
      · change hurwitzPiMat.mulVec u 1 = w 1; rw [hu.2.1]; simp only [u, Matrix.cons_val_zero, Matrix.cons_val_one]; omega
      · change hurwitzPiMat.mulVec u 2 = w 2; rw [hu.2.2.1]; simp only [u, Matrix.cons_val]; omega
      · change hurwitzPiMat.mulVec u 3 = w 3; rw [hu.2.2.2]; simp only [u, Matrix.cons_val]; omega
  · rintro ⟨u, ⟨k, hk⟩, hEq⟩
    have hu := hurwitzPiMat_mulVec_coords u
    have hw0 : w 0 = u 0 - u 1 := by rw [← hEq, hu.1]
    have hw1 : w 1 = u 0 + u 1 := by rw [← hEq, hu.2.1]
    have hw2 : w 2 = u 2 - u 3 := by rw [← hEq, hu.2.2.1]
    have hw3 : w 3 = u 2 + u 3 := by rw [← hEq, hu.2.2.2]
    unfold cosetParityChi
    ext <;> simp only [hw0, hw1, hw3] <;> omega

private theorem klein_four_quotient_structure :
    (∀ v w : Fin 4 → ℤ,
      cosetParityChi (v + w) =
        (((cosetParityChi v).1 + (cosetParityChi w).1) % 2,
         ((cosetParityChi v).2 + (cosetParityChi w).2) % 2)) ∧
    (∀ v : Fin 4 → ℤ, isD4 v → ∃ u : Fin 4 → ℤ, isD4 u ∧ hurwitzPiMat.mulVec u = (2 : ℤ) • v) ∧
    (∀ i : Fin 4, isD4 (cosetRep i)) ∧
    (∀ i j : Fin 4, i ≠ j → vecNormSqZ (cosetRep i - cosetRep j) = 2) ∧
    (∀ i j : Fin 4, cosetParityChi (cosetRep i) = cosetParityChi (cosetRep j) → i = j) ∧
    (∀ w : Fin 4 → ℤ, isD4 w →
      ∃! i : Fin 4, ∃ u : Fin 4 → ℤ, isD4 u ∧ w = cosetRep i + hurwitzPiMat.mulVec u) := by
  have hHom : ∀ v w : Fin 4 → ℤ,
      cosetParityChi (v + w) =
        (((cosetParityChi v).1 + (cosetParityChi w).1) % 2,
         ((cosetParityChi v).2 + (cosetParityChi w).2) % 2) := by
    intro v w
    unfold cosetParityChi
    ext <;> simp only [Pi.add_apply] <;> omega
  have hOrder2 : ∀ v : Fin 4 → ℤ, isD4 v →
      ∃ u : Fin 4 → ℤ, isD4 u ∧ hurwitzPiMat.mulVec u = (2 : ℤ) • v := by
    intro v hv
    have h2v : isD4 ((2 : ℤ) • v) := by
      rcases hv with ⟨k, hk⟩
      refine ⟨2 * k, ?_⟩
      simp only [Pi.smul_apply, smul_eq_mul]
      linarith
    have hChi0 : cosetParityChi ((2 : ℤ) • v) = (0, 0) := by
      unfold cosetParityChi
      ext <;> simp only [Pi.smul_apply, smul_eq_mul] <;> omega
    exact (klein_four_kernel_iff ((2 : ℤ) • v) h2v).mp hChi0
  have hRepD4 : ∀ i : Fin 4, isD4 (cosetRep i) := by
    intro i; fin_cases i <;> (unfold isD4 cosetRep; norm_num)
  have hSimplex : ∀ i j : Fin 4, i ≠ j → vecNormSqZ (cosetRep i - cosetRep j) = 2 := by
    intro i j hij
    fin_cases i <;> fin_cases j <;>
      simp_all [vecNormSqZ, vecDotZ, cosetRep, Fin.sum_univ_four]
  have hInj : ∀ i j : Fin 4, cosetParityChi (cosetRep i) = cosetParityChi (cosetRep j) → i = j := by
    intro i j hij
    fin_cases i <;> fin_cases j <;> simp_all [cosetParityChi, cosetRep]
  have hUnique : ∀ w : Fin 4 → ℤ, isD4 w →
      ∃! i : Fin 4, ∃ u : Fin 4 → ℤ, isD4 u ∧ w = cosetRep i + hurwitzPiMat.mulVec u := by
    intro w hw
    have hMatch : ∃ i : Fin 4, cosetParityChi (cosetRep i) = cosetParityChi w := by
      have hb0 : (w 0 + w 1) % 2 = 0 ∨ (w 0 + w 1) % 2 = 1 := by omega
      have hb1 : (w 1 + w 3) % 2 = 0 ∨ (w 1 + w 3) % 2 = 1 := by omega
      rcases hb0 with h0 | h0 <;> rcases hb1 with h1 | h1
      · exact ⟨0, by unfold cosetParityChi cosetRep; simp [h0, h1]⟩
      · exact ⟨1, by unfold cosetParityChi cosetRep; simp [h0, h1]⟩
      · exact ⟨2, by unfold cosetParityChi cosetRep; simp [h0, h1]⟩
      · exact ⟨3, by unfold cosetParityChi cosetRep; simp [h0, h1]⟩
    rcases hMatch with ⟨i, hi⟩
    refine ⟨i, ?_, ?_⟩
    · have hDiffD4 : isD4 (w - cosetRep i) := by
        rcases hw with ⟨kw, hkw⟩
        rcases hRepD4 i with ⟨ki, hki⟩
        refine ⟨kw - ki, ?_⟩
        simp only [Pi.sub_apply]
        linarith
      have hDiffChi : cosetParityChi (w - cosetRep i) = (0, 0) := by
        have hFst : (cosetRep i 0 + cosetRep i 1) % 2 = (w 0 + w 1) % 2 := congr_arg Prod.fst hi
        have hSnd : (cosetRep i 1 + cosetRep i 3) % 2 = (w 1 + w 3) % 2 := congr_arg Prod.snd hi
        unfold cosetParityChi
        ext <;> simp only [Pi.sub_apply] <;> omega
      rcases (klein_four_kernel_iff (w - cosetRep i) hDiffD4).mp hDiffChi with ⟨u, hu, huEq⟩
      refine ⟨u, hu, ?_⟩
      funext μ
      have := congr_fun huEq μ
      simp only [Pi.sub_apply, Pi.add_apply] at this ⊢
      linarith
    · rintro j ⟨u, hu, hEq⟩
      have hDiff : w - cosetRep j = hurwitzPiMat.mulVec u := by
        funext μ; have := congr_fun hEq μ; simp only [Pi.sub_apply, Pi.add_apply] at this ⊢; linarith
      have hDiffD4 : isD4 (w - cosetRep j) := by rw [hDiff]; exact hurwitzPiMat_maps_into_d4 u
      have hZero : cosetParityChi (w - cosetRep j) = (0, 0) :=
        (klein_four_kernel_iff (w - cosetRep j) hDiffD4).mpr ⟨u, hu, hDiff.symm⟩
      have hChiEq : cosetParityChi (cosetRep j) = cosetParityChi w := by
        have hFst : ((w - cosetRep j) 0 + (w - cosetRep j) 1) % 2 = 0 := congr_arg Prod.fst hZero
        have hSnd : ((w - cosetRep j) 1 + (w - cosetRep j) 3) % 2 = 0 := congr_arg Prod.snd hZero
        simp only [Pi.sub_apply] at hFst hSnd
        unfold cosetParityChi
        ext <;> omega
      exact hInj j i (hChiEq.trans hi.symm)
  exact ⟨hHom, hOrder2, hRepD4, hSimplex, hInj, hUnique⟩

private theorem d4Root_of_coords (a b c d : ℤ)
    (ha : a = -1 ∨ a = 0 ∨ a = 1) (hb : b = -1 ∨ b = 0 ∨ b = 1)
    (hc : c = -1 ∨ c = 0 ∨ c = 1) (hd : d = -1 ∨ d = 0 ∨ d = 1)
    (hSum : a ^ 2 + b ^ 2 + c ^ 2 + d ^ 2 = 2) :
    d4Root (d4RootInvHash (vec4Hash ![a, b, c, d])) = ![a, b, c, d] := by
  rcases ha with rfl | rfl | rfl <;> rcases hb with rfl | rfl | rfl <;>
    rcases hc with rfl | rfl | rfl <;> rcases hd with rfl | rfl | rfl <;>
    first | (exfalso; revert hSum; decide) | decide

private theorem d4Root_complete_and_injective :
    Function.Injective d4Root ∧
    (∀ v : Fin 4 → ℤ, vecNormSqZ v = 2 ↔ ∃ i : Fin 24, d4Root i = v) ∧
    (∀ i : Fin 24, isD4 (d4Root i)) := by
  have hLeftInv : ∀ i : Fin 24, d4RootInvHash (vec4Hash (d4Root i)) = i := by
    intro i; fin_cases i <;> decide
  have hInj : Function.Injective d4Root := by
    intro i j hij
    have h1 := congr_arg (fun v => d4RootInvHash (vec4Hash v)) hij
    simpa only [hLeftInv] using h1
  have hD4 : ∀ i : Fin 24, isD4 (d4Root i) := by
    intro i; fin_cases i <;> (unfold isD4 d4Root; norm_num)
  have hNorm : ∀ i : Fin 24, vecNormSqZ (d4Root i) = 2 := by
    intro i; fin_cases i <;> simp [vecNormSqZ, vecDotZ, d4Root, Fin.sum_univ_four]
  have hIff : ∀ v : Fin 4 → ℤ, vecNormSqZ v = 2 ↔ ∃ i : Fin 24, d4Root i = v := by
    intro v
    constructor
    · intro hv
      have hSum : v 0 ^ 2 + v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2 = 2 := by
        simp only [vecNormSqZ, vecDotZ, Fin.sum_univ_four] at hv
        linarith
      have hBnd : ∀ μ : Fin 4, v μ = -1 ∨ v μ = 0 ∨ v μ = 1 := by
        intro μ
        have hSqLe : v μ ^ 2 ≤ 2 := by
          fin_cases μ <;> dsimp <;>
            nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2), sq_nonneg (v 3)]
        have hLo : -1 ≤ v μ := by nlinarith
        have hHi : v μ ≤ 1 := by nlinarith
        omega
      have hvEq : ![v 0, v 1, v 2, v 3] = v := by
        funext μ; fin_cases μ <;> rfl
      refine ⟨d4RootInvHash (vec4Hash ![v 0, v 1, v 2, v 3]), ?_⟩
      rw [d4Root_of_coords (v 0) (v 1) (v 2) (v 3) (hBnd 0) (hBnd 1) (hBnd 2) (hBnd 3) hSum, hvEq]
    · rintro ⟨i, rfl⟩
      exact hNorm i
  exact ⟨hInj, hIff, hD4⟩

private theorem d4SecondShell_diag_mem (w : Fin 4 → ℤ)
    (h0 : w 0 = 1 ∨ w 0 = -1) (h1 : w 1 = 1 ∨ w 1 = -1)
    (h2 : w 2 = 1 ∨ w 2 = -1) (h3 : w 3 = 1 ∨ w 3 = -1) :
    ∃ i : Fin 24, d4SecondShell i = w := by
  rcases h0 with s0 | s0 <;> rcases h1 with s1 | s1 <;>
    rcases h2 with s2 | s2 <;> rcases h3 with s3 | s3
  · exact ⟨8,  by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨9,  by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨10, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨11, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨12, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨13, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨14, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨15, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨16, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨17, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨18, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨19, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨20, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨21, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨22, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩
  · exact ⟨23, by funext μ; fin_cases μ <;> simp [d4SecondShell, s0, s1, s2, s3]⟩

private theorem d4SecondShell_iff (w : Fin 4 → ℤ) :
    vecNormSqZ w = 4 ↔ ∃ i : Fin 24, d4SecondShell i = w := by
  have hNorm : ∀ i : Fin 24, vecNormSqZ (d4SecondShell i) = 4 := by
    intro i; fin_cases i <;> simp [vecNormSqZ, vecDotZ, d4SecondShell, Fin.sum_univ_four]
  have hSq4 : ∀ z : ℤ, z ^ 2 = 4 → z = 2 ∨ z = -2 := by
    intro z hz
    have hProd : (z - 2) * (z + 2) = 0 := by linarith
    rcases mul_eq_zero.mp hProd with h | h
    · left; linarith
    · right; linarith
  constructor
  · intro hw
    have hSum : w 0 ^ 2 + w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2 = 4 := by
      simp only [vecNormSqZ, vecDotZ, Fin.sum_univ_four] at hw
      linarith
    by_cases h0 : w 0 ^ 2 = 4
    · have h1 : w 1 = 0 := by nlinarith [h0, sq_nonneg (w 1), sq_nonneg (w 2), sq_nonneg (w 3)]
      have h2 : w 2 = 0 := by nlinarith [h0, sq_nonneg (w 1), sq_nonneg (w 2), sq_nonneg (w 3)]
      have h3 : w 3 = 0 := by nlinarith [h0, sq_nonneg (w 1), sq_nonneg (w 2), sq_nonneg (w 3)]
      rcases hSq4 (w 0) h0 with h0v | h0v
      · exact ⟨0, by funext μ; fin_cases μ <;> simp [d4SecondShell, h0v, h1, h2, h3]⟩
      · exact ⟨1, by funext μ; fin_cases μ <;> simp [d4SecondShell, h0v, h1, h2, h3]⟩
    · by_cases h1 : w 1 ^ 2 = 4
      · have h0z : w 0 = 0 := by nlinarith [h1, sq_nonneg (w 0), sq_nonneg (w 2), sq_nonneg (w 3)]
        have h2z : w 2 = 0 := by nlinarith [h1, sq_nonneg (w 0), sq_nonneg (w 2), sq_nonneg (w 3)]
        have h3z : w 3 = 0 := by nlinarith [h1, sq_nonneg (w 0), sq_nonneg (w 2), sq_nonneg (w 3)]
        rcases hSq4 (w 1) h1 with h1v | h1v
        · exact ⟨2, by funext μ; fin_cases μ <;> simp [d4SecondShell, h0z, h1v, h2z, h3z]⟩
        · exact ⟨3, by funext μ; fin_cases μ <;> simp [d4SecondShell, h0z, h1v, h2z, h3z]⟩
      · by_cases h2 : w 2 ^ 2 = 4
        · have h0z : w 0 = 0 := by nlinarith [h2, sq_nonneg (w 0), sq_nonneg (w 1), sq_nonneg (w 3)]
          have h1z : w 1 = 0 := by nlinarith [h2, sq_nonneg (w 0), sq_nonneg (w 1), sq_nonneg (w 3)]
          have h3z : w 3 = 0 := by nlinarith [h2, sq_nonneg (w 0), sq_nonneg (w 1), sq_nonneg (w 3)]
          rcases hSq4 (w 2) h2 with h2v | h2v
          · exact ⟨4, by funext μ; fin_cases μ <;> simp [d4SecondShell, h0z, h1z, h2v, h3z]⟩
          · exact ⟨5, by funext μ; fin_cases μ <;> simp [d4SecondShell, h0z, h1z, h2v, h3z]⟩
        · by_cases h3 : w 3 ^ 2 = 4
          · have h0z : w 0 = 0 := by nlinarith [h3, sq_nonneg (w 0), sq_nonneg (w 1), sq_nonneg (w 2)]
            have h1z : w 1 = 0 := by nlinarith [h3, sq_nonneg (w 0), sq_nonneg (w 1), sq_nonneg (w 2)]
            have h2z : w 2 = 0 := by nlinarith [h3, sq_nonneg (w 0), sq_nonneg (w 1), sq_nonneg (w 2)]
            rcases hSq4 (w 3) h3 with h3v | h3v
            · exact ⟨6, by funext μ; fin_cases μ <;> simp [d4SecondShell, h0z, h1z, h2z, h3v]⟩
            · exact ⟨7, by funext μ; fin_cases μ <;> simp [d4SecondShell, h0z, h1z, h2z, h3v]⟩
          · have hLe1 : ∀ μ : Fin 4, w μ ^ 2 ≤ 1 := by
              intro μ
              have hLe4 : w μ ^ 2 ≤ 4 := by
                fin_cases μ <;> dsimp <;>
                  nlinarith [sq_nonneg (w 0), sq_nonneg (w 1), sq_nonneg (w 2), sq_nonneg (w 3)]
              have hNe4 : w μ ^ 2 ≠ 4 := by fin_cases μ <;> dsimp <;> assumption
              have hAbs : -2 ≤ w μ ∧ w μ ≤ 2 := ⟨by nlinarith, by nlinarith⟩
              have hNot2 : w μ ≠ 2 ∧ w μ ≠ -2 :=
                ⟨fun hc => hNe4 (by rw [hc]; norm_num), fun hc => hNe4 (by rw [hc]; norm_num)⟩
              have hRange : -1 ≤ w μ ∧ w μ ≤ 1 := by omega
              nlinarith
            have hEq1 : ∀ μ : Fin 4, w μ = 1 ∨ w μ = -1 := by
              intro μ
              have hSq : w μ ^ 2 = 1 := by
                fin_cases μ <;> dsimp <;> nlinarith [hLe1 0, hLe1 1, hLe1 2, hLe1 3]
              have hLo : -1 ≤ w μ := by nlinarith
              have hHi : w μ ≤ 1 := by nlinarith
              have hNe0 : w μ ≠ 0 := by intro hz; rw [hz] at hSq; norm_num at hSq
              omega
            exact d4SecondShell_diag_mem w (hEq1 0) (hEq1 1) (hEq1 2) (hEq1 3)
  · rintro ⟨i, rfl⟩
    exact hNorm i

private theorem d4SecondShell_complete_and_bijection :
    Function.Injective d4SecondShell ∧
    (∀ w : Fin 4 → ℤ, vecNormSqZ w = 4 ↔ ∃ i : Fin 24, d4SecondShell i = w) ∧
    (∀ i : Fin 24, isD4 (d4SecondShell i)) ∧
    (∀ v : Fin 4 → ℤ, vecNormSqZ v = 2 → vecNormSqZ (hurwitzPiMat.mulVec v) = 4) ∧
    (∀ w : Fin 4 → ℤ, vecNormSqZ w = 4 → ∃! v : Fin 4 → ℤ, vecNormSqZ v = 2 ∧ hurwitzPiMat.mulVec v = w) := by
  have hLeftInv : ∀ i : Fin 24, d4ShellInvHash (vec4Hash (d4SecondShell i)) = i := by
    intro i; fin_cases i <;> decide
  have hInj : Function.Injective d4SecondShell := by
    intro i j hij
    have h1 := congr_arg (fun v => d4ShellInvHash (vec4Hash v)) hij
    simpa only [hLeftInv] using h1
  have hD4 : ∀ i : Fin 24, isD4 (d4SecondShell i) := by
    intro i; fin_cases i <;> (unfold isD4 d4SecondShell; norm_num)
  have hChiAll : ∀ i : Fin 24, cosetParityChi (d4SecondShell i) = (0, 0) := by
    intro i; fin_cases i <;> decide
  have hMap : ∀ v : Fin 4 → ℤ, vecNormSqZ v = 2 → vecNormSqZ (hurwitzPiMat.mulVec v) = 4 := by
    intro v hv; rw [hurwitzPiMat_normSqZ, hv]; norm_num
  have hBij : ∀ w : Fin 4 → ℤ, vecNormSqZ w = 4 →
      ∃! v : Fin 4 → ℤ, vecNormSqZ v = 2 ∧ hurwitzPiMat.mulVec v = w := by
    intro w hw
    rcases (d4SecondShell_iff w).mp hw with ⟨i, rfl⟩
    rcases (klein_four_kernel_iff (d4SecondShell i) (hD4 i)).mp (hChiAll i) with ⟨v, _, hvEq⟩
    have hvNorm : vecNormSqZ v = 2 := by
      have h2 := hurwitzPiMat_normSqZ v
      rw [hvEq, hw] at h2
      linarith
    refine ⟨v, ⟨hvNorm, hvEq⟩, ?_⟩
    rintro v' ⟨_, hv'Eq⟩
    exact hurwitzPiMat_mulVec_injective (hv'Eq.trans hvEq.symm)
  exact ⟨hInj, d4SecondShell_iff, hD4, hMap, hBij⟩

private theorem hurwitzConjR_hom_and_order4 :
    (hurwitzConjR 1 = 1) ∧
    (∀ A B : Matrix (Fin 4) (Fin 4) ℝ, hurwitzConjR (A * B) = hurwitzConjR A * hurwitzConjR B) ∧
    (∀ A : Matrix (Fin 4) (Fin 4) ℝ, hurwitzConjR (hurwitzConjR (hurwitzConjR (hurwitzConjR A))) = A) := by
  have hOrth := hurwitzPiMatR_orth_and_unit_so4
  have hOne : hurwitzConjR 1 = 1 := by
    unfold hurwitzConjR
    rw [Matrix.mul_one, hOrth.2.1, smul_smul]
    norm_num
  have hMul : ∀ A B, hurwitzConjR (A * B) = hurwitzConjR A * hurwitzConjR B := by
    intro A B
    unfold hurwitzConjR
    rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
    have hMid : hurwitzPiMatR * A * hurwitzPiMatRᵀ * (hurwitzPiMatR * B * hurwitzPiMatRᵀ) =
        (2 : ℝ) • (hurwitzPiMatR * (A * B) * hurwitzPiMatRᵀ) := by
      calc hurwitzPiMatR * A * hurwitzPiMatRᵀ * (hurwitzPiMatR * B * hurwitzPiMatRᵀ)
          = hurwitzPiMatR * A * (hurwitzPiMatRᵀ * hurwitzPiMatR) * B * hurwitzPiMatRᵀ := by
            simp only [Matrix.mul_assoc]
        _ = hurwitzPiMatR * A * ((2 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) * B * hurwitzPiMatRᵀ := by
            rw [hOrth.1]
        _ = (2 : ℝ) • (hurwitzPiMatR * (A * B) * hurwitzPiMatRᵀ) := by
            simp only [Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one, Matrix.mul_assoc]
    rw [hMid, smul_smul]
    norm_num
  have hSqR : hurwitzPiMatR ^ 2 = (2 : ℝ) • (rot90Mat.map (Int.cast : ℤ → ℝ)) := by
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [pow_two, hurwitzPiMatR, hurwitzPiMat, rot90Mat, Matrix.mul_apply, Fin.sum_univ_four] <;>
      norm_num
  have hRotSqR : (rot90Mat.map (Int.cast : ℤ → ℝ)) ^ 2 = -(1 : Matrix (Fin 4) (Fin 4) ℝ) := by
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [pow_two, rot90Mat, Matrix.mul_apply, Fin.sum_univ_four]
  have hPow4R : hurwitzPiMatR ^ 4 = (-4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
    have hEq4 : hurwitzPiMatR ^ 4 = (hurwitzPiMatR ^ 2) ^ 2 := by
      calc hurwitzPiMatR ^ 4 = hurwitzPiMatR ^ (2 * 2) := rfl
        _ = (hurwitzPiMatR ^ 2) ^ 2 := pow_mul hurwitzPiMatR 2 2
    rw [hEq4, hSqR, pow_two, smul_mul_smul_comm,
      show (rot90Mat.map (Int.cast : ℤ → ℝ)) * (rot90Mat.map (Int.cast : ℤ → ℝ)) =
        (rot90Mat.map (Int.cast : ℤ → ℝ)) ^ 2 from (pow_two _).symm, hRotSqR]
    ext i j; fin_cases i <;> fin_cases j <;> simp <;> norm_num
  have hOrd4 : ∀ A, hurwitzConjR (hurwitzConjR (hurwitzConjR (hurwitzConjR A))) = A := by
    intro A
    unfold hurwitzConjR
    simp only [Matrix.mul_smul, Matrix.smul_mul, smul_smul, Matrix.mul_assoc]
    have hL : hurwitzPiMatR * (hurwitzPiMatR * (hurwitzPiMatR * (hurwitzPiMatR * A))) =
        (-4 : ℝ) • A := by
      calc hurwitzPiMatR * (hurwitzPiMatR * (hurwitzPiMatR * (hurwitzPiMatR * A)))
          = (hurwitzPiMatR ^ 4) * A := by simp only [pow_succ, pow_zero, Matrix.one_mul, Matrix.mul_assoc]
        _ = (-4 : ℝ) • A := by rw [hPow4R, Matrix.smul_mul, Matrix.one_mul]
    have hR : hurwitzPiMatRᵀ * (hurwitzPiMatRᵀ * (hurwitzPiMatRᵀ * hurwitzPiMatRᵀ)) =
        (-4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
      calc hurwitzPiMatRᵀ * (hurwitzPiMatRᵀ * (hurwitzPiMatRᵀ * hurwitzPiMatRᵀ))
          = (hurwitzPiMatR ^ 4)ᵀ := by
            simp only [pow_succ, pow_zero, Matrix.one_mul, Matrix.transpose_mul, Matrix.mul_assoc]
        _ = (-4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
            rw [hPow4R, Matrix.transpose_smul, Matrix.transpose_one]
    have hScale : ((1 / 2 : ℝ) * ((1 / 2 : ℝ) * ((1 / 2 : ℝ) * (1 / 2 : ℝ)))) = (1 / 16 : ℝ) := by
      norm_num
    rw [hScale, hR]
    simp only [Matrix.mul_smul, Matrix.mul_one, smul_smul]
    rw [hL, smul_smul]
    norm_num
  exact ⟨hOne, hMul, hOrd4⟩

private theorem f4_coxeter_relations :
    (∀ i : Fin 4, f4ReflGen i * f4ReflGen i = 1) ∧
    (f4ReflGen 0 * f4ReflGen 1) ^ 3 = 1 ∧
    (f4ReflGen 1 * f4ReflGen 2) ^ 4 = 1 ∧
    (f4ReflGen 2 * f4ReflGen 3) ^ 3 = 1 ∧
    (f4ReflGen 0 * f4ReflGen 2) ^ 2 = 1 ∧
    (f4ReflGen 0 * f4ReflGen 3) ^ 2 = 1 ∧
    (f4ReflGen 1 * f4ReflGen 3) ^ 2 = 1 := by
  have hG := f4ReflGen_explicit
  have hInv : ∀ i : Fin 4, f4ReflGen i * f4ReflGen i = 1 := by
    intro i
    fin_cases i
    · change f4ReflGen 0 * f4ReflGen 0 = 1; rw [hG.1]
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [f4Gen0Explicit, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
    · change f4ReflGen 1 * f4ReflGen 1 = 1; rw [hG.2.1]
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [f4Gen1Explicit, Matrix.mul_apply, Fin.sum_univ_four]
    · change f4ReflGen 2 * f4ReflGen 2 = 1; rw [hG.2.2.1]
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [f4Gen2Explicit, Matrix.mul_apply, Fin.sum_univ_four]
    · change f4ReflGen 3 * f4ReflGen 3 = 1; rw [hG.2.2.2]
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [f4Gen3Explicit, Matrix.mul_apply, Fin.sum_univ_four]
  have h01 : (f4ReflGen 0 * f4ReflGen 1) ^ 3 = 1 := by
    let P01 : Matrix (Fin 4) (Fin 4) ℝ :=
      (1 / 2 : ℝ) • !![1,  1,  1, -1;
                       1,  1, -1,  1;
                       1, -1,  1,  1;
                       1, -1, -1, -1]
    have hP : f4ReflGen 0 * f4ReflGen 1 = P01 := by
      rw [hG.1, hG.2.1]
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [f4Gen0Explicit, f4Gen1Explicit, P01, Matrix.mul_apply, Fin.sum_univ_four]
    have hSq : P01 * P01 = P01ᵀ := by
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [P01, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
    have hCub : P01ᵀ * P01 = 1 := by
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [P01, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
    rw [hP, pow_succ, pow_two, hSq, hCub]
  have h12 : (f4ReflGen 1 * f4ReflGen 2) ^ 4 = 1 := by
    let P12 : Matrix (Fin 4) (Fin 4) ℝ :=
      !![1, 0,  0, 0;
         0, 1,  0, 0;
         0, 0,  0, 1;
         0, 0, -1, 0]
    let Q12 : Matrix (Fin 4) (Fin 4) ℝ :=
      !![1, 0,  0,  0;
         0, 1,  0,  0;
         0, 0, -1,  0;
         0, 0,  0, -1]
    have hP : f4ReflGen 1 * f4ReflGen 2 = P12 := by
      rw [hG.2.1, hG.2.2.1]
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [f4Gen1Explicit, f4Gen2Explicit, P12, Matrix.mul_apply, Fin.sum_univ_four]
    have hSq : P12 ^ 2 = Q12 := by
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [pow_two, P12, Q12, Matrix.mul_apply, Fin.sum_univ_four]
    have hQ2 : Q12 ^ 2 = 1 := by
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [pow_two, Q12, Matrix.mul_apply, Fin.sum_univ_four]
    have hP4 : P12 ^ 4 = (P12 ^ 2) ^ 2 := by
      calc P12 ^ 4 = P12 ^ (2 * 2) := rfl
        _ = (P12 ^ 2) ^ 2 := pow_mul P12 2 2
    rw [hP, hP4, hSq, hQ2]
  have h23 : (f4ReflGen 2 * f4ReflGen 3) ^ 3 = 1 := by
    let P23 : Matrix (Fin 4) (Fin 4) ℝ :=
      !![1, 0, 0, 0;
         0, 0, 1, 0;
         0, 0, 0, 1;
         0, 1, 0, 0]
    have hP : f4ReflGen 2 * f4ReflGen 3 = P23 := by
      rw [hG.2.2.1, hG.2.2.2]
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [f4Gen2Explicit, f4Gen3Explicit, P23, Matrix.mul_apply, Fin.sum_univ_four]
    have hSq : P23 * P23 = P23ᵀ := by
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [P23, Matrix.mul_apply, Fin.sum_univ_four]
    have hCub : P23ᵀ * P23 = 1 := by
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [P23, Matrix.mul_apply, Fin.sum_univ_four]
    rw [hP, pow_succ, pow_two, hSq, hCub]
  have h02 : (f4ReflGen 0 * f4ReflGen 2) ^ 2 = 1 := by
    let P02 : Matrix (Fin 4) (Fin 4) ℝ :=
      (1 / 2 : ℝ) • !![1,  1,  1,  1;
                       1,  1, -1, -1;
                       1, -1, -1,  1;
                       1, -1,  1, -1]
    have hP : f4ReflGen 0 * f4ReflGen 2 = P02 := by
      rw [hG.1, hG.2.2.1]
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [f4Gen0Explicit, f4Gen2Explicit, P02, Matrix.mul_apply, Fin.sum_univ_four]
    rw [hP, pow_two]
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [P02, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have h03 : (f4ReflGen 0 * f4ReflGen 3) ^ 2 = 1 := by
    let P03 : Matrix (Fin 4) (Fin 4) ℝ :=
      (1 / 2 : ℝ) • !![1,  1,  1,  1;
                       1, -1,  1, -1;
                       1,  1, -1, -1;
                       1, -1, -1,  1]
    have hP : f4ReflGen 0 * f4ReflGen 3 = P03 := by
      rw [hG.1, hG.2.2.2]
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [f4Gen0Explicit, f4Gen3Explicit, P03, Matrix.mul_apply, Fin.sum_univ_four]
    rw [hP, pow_two]
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [P03, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have h13 : (f4ReflGen 1 * f4ReflGen 3) ^ 2 = 1 := by
    let P13 : Matrix (Fin 4) (Fin 4) ℝ :=
      !![1, 0, 0,  0;
         0, 0, 1,  0;
         0, 1, 0,  0;
         0, 0, 0, -1]
    have hP : f4ReflGen 1 * f4ReflGen 3 = P13 := by
      rw [hG.2.1, hG.2.2.2]
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [f4Gen1Explicit, f4Gen3Explicit, P13, Matrix.mul_apply, Fin.sum_univ_four]
    rw [hP, pow_two]
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [P13, Matrix.mul_apply, Fin.sum_univ_four]
  exact ⟨hInv, h01, h12, h23, h02, h03, h13⟩

private def hurwitzPiMatRExplicit : Matrix (Fin 4) (Fin 4) ℝ :=
  !![1, -1, 0,  0;
     1,  1, 0,  0;
     0,  0, 1, -1;
     0,  0, 1,  1]

private def conjR0Explicit : Matrix (Fin 4) (Fin 4) ℝ :=
  !![0, 0, 0, 1;
     0, 1, 0, 0;
     0, 0, 1, 0;
     1, 0, 0, 0]

private def conjR2Explicit : Matrix (Fin 4) (Fin 4) ℝ :=
  !![1, 0,  0, 0;
     0, 1,  0, 0;
     0, 0, -1, 0;
     0, 0,  0, 1]

private def conjR3Explicit : Matrix (Fin 4) (Fin 4) ℝ :=
  (1 / 2 : ℝ) • !![ 1,  1, -1, -1;
                    1,  1,  1,  1;
                   -1,  1,  1, -1;
                   -1,  1, -1,  1]

private theorem hurwitzPiMatR_eq_explicit :
    hurwitzPiMatR = hurwitzPiMatRExplicit := by
  ext a b; fin_cases a <;> fin_cases b <;>
    simp [hurwitzPiMatR, hurwitzPiMat, hurwitzPiMatRExplicit]

private theorem hurwitzConjR_gen0 :
    hurwitzConjR (f4ReflGen 0) = conjR0Explicit ∧
    reflMatR ![1, 0, 0, -1] = conjR0Explicit := by
  have hG := f4ReflGen_explicit
  refine ⟨?_, ?_⟩
  · unfold hurwitzConjR
    rw [hG.1, hurwitzPiMatR_eq_explicit]
    let L0 : Matrix (Fin 4) (Fin 4) ℝ :=
      (1 / 2 : ℝ) • !![0, 0,  2,  2;
                       2, 2,  0,  0;
                       0, 0,  2, -2;
                       2, -2, 0,  0]
    have hL : hurwitzPiMatRExplicit * f4Gen0Explicit = L0 := by
      ext a b; fin_cases a <;> fin_cases b <;>
        (simp only [Matrix.mul_apply, Matrix.smul_apply, smul_eq_mul, Fin.sum_univ_four,
          hurwitzPiMatRExplicit, f4Gen0Explicit, L0, Matrix.of_apply, Matrix.cons_val',
          Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; norm_num)
    rw [hL]
    ext a b; fin_cases a <;> fin_cases b <;>
      (simp only [Matrix.smul_apply, Matrix.mul_apply, Matrix.transpose_apply, smul_eq_mul,
        Fin.sum_univ_four, L0, hurwitzPiMatRExplicit, conjR0Explicit, Matrix.of_apply,
        Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; norm_num)
  · ext a b; fin_cases a <;> fin_cases b <;>
      simp [reflMatR, vecNormSqR, vecDotR, Fin.sum_univ_four, conjR0Explicit] <;> norm_num

private theorem hurwitzConjR_gen1 :
    hurwitzConjR (f4ReflGen 1) = f4ReflGen 2 := by
  have hG := f4ReflGen_explicit
  unfold hurwitzConjR
  rw [hG.2.1, hG.2.2.1, hurwitzPiMatR_eq_explicit]
  let L1 : Matrix (Fin 4) (Fin 4) ℝ :=
    !![1, -1, 0,  0;
       1,  1, 0,  0;
       0,  0, 1,  1;
       0,  0, 1, -1]
  have hL : hurwitzPiMatRExplicit * f4Gen1Explicit = L1 := by
    ext a b; fin_cases a <;> fin_cases b <;>
      (simp only [Matrix.mul_apply, Fin.sum_univ_four, hurwitzPiMatRExplicit, f4Gen1Explicit, L1,
        Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.cons_val]; norm_num)
  rw [hL]
  ext a b; fin_cases a <;> fin_cases b <;>
    (simp only [Matrix.smul_apply, Matrix.mul_apply, Matrix.transpose_apply, smul_eq_mul,
      Fin.sum_univ_four, L1, hurwitzPiMatRExplicit, f4Gen2Explicit, Matrix.of_apply,
      Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; norm_num)

private theorem hurwitzConjR_gen2 :
    hurwitzConjR (f4ReflGen 2) = conjR2Explicit ∧
    reflMatR ![0, 0, 2, 0] = conjR2Explicit ∧
    f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2 = conjR2Explicit := by
  have hG := f4ReflGen_explicit
  refine ⟨?_, ?_, ?_⟩
  · unfold hurwitzConjR
    rw [hG.2.2.1, hurwitzPiMatR_eq_explicit]
    let L2 : Matrix (Fin 4) (Fin 4) ℝ :=
      !![1, -1,  0, 0;
         1,  1,  0, 0;
         0,  0, -1, 1;
         0,  0,  1, 1]
    have hL : hurwitzPiMatRExplicit * f4Gen2Explicit = L2 := by
      ext a b; fin_cases a <;> fin_cases b <;>
        (simp only [Matrix.mul_apply, Fin.sum_univ_four, hurwitzPiMatRExplicit, f4Gen2Explicit, L2,
          Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
          Matrix.cons_val]; norm_num)
    rw [hL]
    ext a b; fin_cases a <;> fin_cases b <;>
      (simp only [Matrix.smul_apply, Matrix.mul_apply, Matrix.transpose_apply, smul_eq_mul,
        Fin.sum_univ_four, L2, hurwitzPiMatRExplicit, conjR2Explicit, Matrix.of_apply,
        Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; norm_num)
  · ext a b; fin_cases a <;> fin_cases b <;>
      (simp [reflMatR, vecNormSqR, vecDotR, Fin.sum_univ_four, conjR2Explicit]; try norm_num)
  · rw [hG.2.2.1, hG.2.1]
    have h21 : f4Gen2Explicit * f4Gen1Explicit =
        !![1, 0, 0, 0; 0, 1, 0, 0; 0, 0, 0, -1; 0, 0, 1, 0] := by
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [f4Gen2Explicit, f4Gen1Explicit, Matrix.mul_apply, Fin.sum_univ_four]
    rw [h21]
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [f4Gen2Explicit, conjR2Explicit, Matrix.mul_apply, Fin.sum_univ_four]

private theorem hurwitzConjR_gen3 :
    hurwitzConjR (f4ReflGen 3) = conjR3Explicit ∧
    reflMatR ![-1, 1, -1, -1] = conjR3Explicit := by
  have hG := f4ReflGen_explicit
  refine ⟨?_, ?_⟩
  · unfold hurwitzConjR
    rw [hG.2.2.2, hurwitzPiMatR_eq_explicit]
    let L3 : Matrix (Fin 4) (Fin 4) ℝ :=
      !![1, 0, -1,  0;
         1, 0,  1,  0;
         0, 1,  0, -1;
         0, 1,  0,  1]
    have hL : hurwitzPiMatRExplicit * f4Gen3Explicit = L3 := by
      ext a b; fin_cases a <;> fin_cases b <;>
        (simp only [Matrix.mul_apply, Fin.sum_univ_four, hurwitzPiMatRExplicit, f4Gen3Explicit, L3,
          Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
          Matrix.cons_val]; norm_num)
    rw [hL]
    ext a b; fin_cases a <;> fin_cases b <;>
      (simp only [Matrix.smul_apply, Matrix.mul_apply, Matrix.transpose_apply, smul_eq_mul,
        Fin.sum_univ_four, L3, hurwitzPiMatRExplicit, conjR3Explicit, Matrix.of_apply,
        Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; norm_num)
  · ext a b; fin_cases a <;> fin_cases b <;>
      simp [reflMatR, vecNormSqR, vecDotR, Fin.sum_univ_four, conjR3Explicit] <;> norm_num

private theorem hurwitzConjR_on_f4_generators :
    (hurwitzConjR (f4ReflGen 0) = reflMatR ![1, 0, 0, -1] ∧
     hurwitzConjR (f4ReflGen 0) =
       (f4ReflGen 0 * f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2) * f4ReflGen 3 *
       (f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2 * f4ReflGen 0)) ∧
    (hurwitzConjR (f4ReflGen 1) = f4ReflGen 2) ∧
    (hurwitzConjR (f4ReflGen 2) = reflMatR ![0, 0, 2, 0] ∧
     hurwitzConjR (f4ReflGen 2) = f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2) ∧
    (hurwitzConjR (f4ReflGen 3) = reflMatR ![-1, 1, -1, -1] ∧
     hurwitzConjR (f4ReflGen 3) =
       (f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2 * f4ReflGen 1) * f4ReflGen 0 *
       (f4ReflGen 1 * f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2)) := by
  have hG := f4ReflGen_explicit
  have hS212 := hurwitzConjR_gen2.2.2
  let D23 : Matrix (Fin 4) (Fin 4) ℝ :=
    !![1, 0,  0,  0;
       0, 1,  0,  0;
       0, 0, -1,  0;
       0, 0,  0, -1]
  let U1 : Matrix (Fin 4) (Fin 4) ℝ :=
    (1 / 2 : ℝ) • !![1,  1, -1,  1;
                     1,  1,  1, -1;
                     1, -1, -1, -1;
                     1, -1,  1,  1]
  have hU1 : f4ReflGen 0 * f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2 = U1 := by
    calc f4ReflGen 0 * f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2
        = f4ReflGen 0 * (f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2) := by simp only [Matrix.mul_assoc]
      _ = f4Gen0Explicit * conjR2Explicit := by rw [hG.1, hS212]
      _ = U1 := by
          ext a b; fin_cases a <;> fin_cases b <;>
            simp [f4Gen0Explicit, conjR2Explicit, U1, Matrix.mul_apply, Fin.sum_univ_four]
  have hU1T : f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2 * f4ReflGen 0 = U1ᵀ := by
    rw [hS212, hG.1]
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [f4Gen0Explicit, conjR2Explicit, U1, Matrix.mul_apply, Fin.sum_univ_four]
  have hD23L : f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2 * f4ReflGen 1 = D23 := by
    rw [hS212, hG.2.1]
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [conjR2Explicit, f4Gen1Explicit, D23, Matrix.mul_apply, Fin.sum_univ_four]
  have hD23R : f4ReflGen 1 * f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2 = D23 := by
    calc f4ReflGen 1 * f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2
        = f4ReflGen 1 * (f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 2) := by simp only [Matrix.mul_assoc]
      _ = f4Gen1Explicit * conjR2Explicit := by rw [hS212, hG.2.1]
      _ = D23 := by
          ext a b; fin_cases a <;> fin_cases b <;>
            simp [conjR2Explicit, f4Gen1Explicit, D23, Matrix.mul_apply, Fin.sum_univ_four]
  have hW0 : U1 * f4Gen3Explicit * U1ᵀ = conjR0Explicit := by
    let M0 : Matrix (Fin 4) (Fin 4) ℝ :=
      (1 / 2 : ℝ) • !![1, -1,  1,  1;
                       1,  1,  1, -1;
                       1, -1, -1, -1;
                       1,  1, -1,  1]
    have hM : U1 * f4Gen3Explicit = M0 := by
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [U1, f4Gen3Explicit, M0, Matrix.mul_apply, Fin.sum_univ_four]
    rw [hM]
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [M0, U1, conjR0Explicit, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have hW3 : D23 * f4Gen0Explicit * D23 = conjR3Explicit := by
    let M3 : Matrix (Fin 4) (Fin 4) ℝ :=
      (1 / 2 : ℝ) • !![ 1,  1,  1,  1;
                        1,  1, -1, -1;
                       -1,  1, -1,  1;
                       -1,  1,  1, -1]
    have hM : D23 * f4Gen0Explicit = M3 := by
      ext a b; fin_cases a <;> fin_cases b <;>
        simp [D23, f4Gen0Explicit, M3, Matrix.mul_apply, Fin.sum_univ_four]
    rw [hM]
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [M3, D23, conjR3Explicit, Matrix.mul_apply, Fin.sum_univ_four]
  refine ⟨⟨?_, ?_⟩, hurwitzConjR_gen1, ⟨?_, ?_⟩, ⟨?_, ?_⟩⟩
  · rw [hurwitzConjR_gen0.1, hurwitzConjR_gen0.2]
  · rw [hurwitzConjR_gen0.1, hU1, hU1T, hG.2.2.2, hW0]
  · rw [hurwitzConjR_gen2.1, hurwitzConjR_gen2.2.1]
  · rw [hurwitzConjR_gen2.1, hS212]
  · rw [hurwitzConjR_gen3.1, hurwitzConjR_gen3.2]
  · rw [hurwitzConjR_gen3.1, hD23L, hD23R, hG.1, hW3]

private def wAlignExplicit : Matrix (Fin 4) (Fin 4) ℝ :=
  !![0, 1, 0, 0;
     1, 0, 0, 0;
     0, 0, 0, 1;
     0, 0, 1, 0]

private theorem f4DiagramAlignWeyl_eq_explicit :
    f4DiagramAlignWeyl = wAlignExplicit := by
  have hG := f4ReflGen_explicit
  let A121 : Matrix (Fin 4) (Fin 4) ℝ :=
    !![1, 0,  0,  0;
       0, 1,  0,  0;
       0, 0,  0, -1;
       0, 0, -1,  0]
  let B0 : Matrix (Fin 4) (Fin 4) ℝ :=
    (1 / 2 : ℝ) • !![1,  1, -1, -1;
                     1,  1,  1,  1;
                     1, -1,  1, -1;
                     1, -1, -1,  1]
  let S01 : Matrix (Fin 4) (Fin 4) ℝ :=
    !![0, 1, 0, 0;
       1, 0, 0, 0;
       0, 0, 1, 0;
       0, 0, 0, 1]
  have h12 : f4Gen1Explicit * f4Gen2Explicit =
      !![1, 0, 0, 0; 0, 1, 0, 0; 0, 0, 0, 1; 0, 0, -1, 0] := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [f4Gen1Explicit, f4Gen2Explicit, Matrix.mul_apply, Fin.sum_univ_four]
  have h121 : f4ReflGen 1 * f4ReflGen 2 * f4ReflGen 1 = A121 := by
    rw [hG.2.1, hG.2.2.1, h12]
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [f4Gen1Explicit, A121, Matrix.mul_apply, Fin.sum_univ_four]
  have hB0 : f4Gen0Explicit * A121 = B0 := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [f4Gen0Explicit, A121, B0, Matrix.mul_apply, Fin.sum_univ_four]
  have hS01 : B0 * f4Gen0Explicit = S01 := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [B0, f4Gen0Explicit, S01, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have hW : S01 * f4Gen2Explicit = wAlignExplicit := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [S01, f4Gen2Explicit, wAlignExplicit, Matrix.mul_apply, Fin.sum_univ_four]
  unfold f4DiagramAlignWeyl
  calc (f4ReflGen 0 * f4ReflGen 1 * f4ReflGen 2 * f4ReflGen 1 * f4ReflGen 0) * f4ReflGen 2
      = (f4ReflGen 0 * (f4ReflGen 1 * f4ReflGen 2 * f4ReflGen 1) * f4ReflGen 0) * f4ReflGen 2 := by
        simp only [Matrix.mul_assoc]
    _ = (f4Gen0Explicit * A121 * f4Gen0Explicit) * f4Gen2Explicit := by
        rw [h121, hG.1, hG.2.2.1]
    _ = wAlignExplicit := by rw [hB0, hS01, hW]

private theorem f4DiagramAutoMat_flip :
    f4DiagramAutoMat * f4ReflGen 0 * f4DiagramAutoMatᵀ = f4ReflGen 3 ∧
    f4DiagramAutoMat * f4ReflGen 1 * f4DiagramAutoMatᵀ = f4ReflGen 2 ∧
    f4DiagramAutoMat * f4ReflGen 2 * f4DiagramAutoMatᵀ = f4ReflGen 1 ∧
    f4DiagramAutoMat * f4ReflGen 3 * f4DiagramAutoMatᵀ = f4ReflGen 0 := by
  have hG := f4ReflGen_explicit
  have hDecomp : ∀ A : Matrix (Fin 4) (Fin 4) ℝ,
      f4DiagramAutoMat * A * f4DiagramAutoMatᵀ =
        wAlignExplicit * hurwitzConjR A * wAlignExplicitᵀ := by
    intro A
    have hSqrt2Sq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hSqrt2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
    have hHalf : (Real.sqrt 2)⁻¹ * (Real.sqrt 2)⁻¹ = (1 / 2 : ℝ) := by
      field_simp [hSqrt2Ne]; linarith [hSqrt2Sq]
    unfold f4DiagramAutoMat hurwitzUnitRotR hurwitzConjR
    rw [f4DiagramAlignWeyl_eq_explicit]
    simp only [Matrix.transpose_mul, Matrix.transpose_smul, Matrix.mul_smul, Matrix.smul_mul,
      smul_smul, hHalf, Matrix.mul_assoc]
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [hDecomp, hurwitzConjR_gen0.1, hG.2.2.2]
    let T0 : Matrix (Fin 4) (Fin 4) ℝ := !![0, 1, 0, 0; 0, 0, 0, 1; 1, 0, 0, 0; 0, 0, 1, 0]
    have hT : wAlignExplicit * conjR0Explicit = T0 := by
      ext a b; fin_cases a <;> fin_cases b <;>
        (simp only [Matrix.mul_apply, Fin.sum_univ_four, wAlignExplicit, conjR0Explicit, T0,
          Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
          Matrix.cons_val]; norm_num)
    rw [hT]
    ext a b; fin_cases a <;> fin_cases b <;>
      (simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four, T0, wAlignExplicit,
        f4Gen3Explicit, Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero,
        Matrix.cons_val_one, Matrix.cons_val]; norm_num)
  · rw [hDecomp, hurwitzConjR_gen1, hG.2.2.1]
    let T1 : Matrix (Fin 4) (Fin 4) ℝ := !![0, 1, 0, 0; 1, 0, 0, 0; 0, 0, 1, 0; 0, 0, 0, 1]
    have hT : wAlignExplicit * f4Gen2Explicit = T1 := by
      ext a b; fin_cases a <;> fin_cases b <;>
        (simp only [Matrix.mul_apply, Fin.sum_univ_four, wAlignExplicit, f4Gen2Explicit, T1,
          Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
          Matrix.cons_val]; norm_num)
    rw [hT]
    ext a b; fin_cases a <;> fin_cases b <;>
      (simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four, T1, wAlignExplicit,
        f4Gen2Explicit, Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero,
        Matrix.cons_val_one, Matrix.cons_val]; norm_num)
  · rw [hDecomp, hurwitzConjR_gen2.1, hG.2.1]
    let T2 : Matrix (Fin 4) (Fin 4) ℝ := !![0, 1, 0, 0; 1, 0, 0, 0; 0, 0, 0, 1; 0, 0, -1, 0]
    have hT : wAlignExplicit * conjR2Explicit = T2 := by
      ext a b; fin_cases a <;> fin_cases b <;>
        (simp only [Matrix.mul_apply, Fin.sum_univ_four, wAlignExplicit, conjR2Explicit, T2,
          Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
          Matrix.cons_val]; norm_num)
    rw [hT]
    ext a b; fin_cases a <;> fin_cases b <;>
      (simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four, T2, wAlignExplicit,
        f4Gen1Explicit, Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero,
        Matrix.cons_val_one, Matrix.cons_val]; norm_num)
  · rw [hDecomp, hurwitzConjR_gen3.1, hG.1]
    let T3 : Matrix (Fin 4) (Fin 4) ℝ :=
      (1 / 2 : ℝ) • !![ 1, 1,  1,  1;
                        1, 1, -1, -1;
                       -1, 1, -1,  1;
                       -1, 1,  1, -1]
    have hT : wAlignExplicit * conjR3Explicit = T3 := by
      ext a b; fin_cases a <;> fin_cases b <;>
        (simp only [Matrix.mul_apply, Matrix.smul_apply, smul_eq_mul, Fin.sum_univ_four,
          wAlignExplicit, conjR3Explicit, T3, Matrix.of_apply, Matrix.cons_val',
          Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; norm_num)
    rw [hT]
    ext a b; fin_cases a <;> fin_cases b <;>
      (simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.smul_apply, smul_eq_mul,
        Fin.sum_univ_four, T3, wAlignExplicit, f4Gen0Explicit, Matrix.of_apply, Matrix.cons_val',
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; norm_num)

private theorem wf4_properties_and_outer_automorphism :
    (∀ g, InWF4 g → gᵀ * g = 1 ∧ g * gᵀ = 1 ∧ InWF4 gᵀ) ∧
    (∀ g, InWF4 g → ∀ v : Fin 4 → ℤ, isD4 v →
      ∃ w : Fin 4 → ℤ, isD4 w ∧ g.mulVec (fun μ => (v μ : ℝ)) = fun μ => (w μ : ℝ)) ∧
    (∀ g, InWF4 g ↔ InWF4 (hurwitzConjR g)) ∧
    (InWF4 f4DiagramAlignWeyl ∧
     f4DiagramAutoMat * f4ReflGen 0 * f4DiagramAutoMatᵀ = f4ReflGen 3 ∧
     f4DiagramAutoMat * f4ReflGen 1 * f4DiagramAutoMatᵀ = f4ReflGen 2 ∧
     f4DiagramAutoMat * f4ReflGen 2 * f4DiagramAutoMatᵀ = f4ReflGen 1 ∧
     f4DiagramAutoMat * f4ReflGen 3 * f4DiagramAutoMatᵀ = f4ReflGen 0) ∧
    (¬ ∃ g : Matrix (Fin 4) (Fin 4) ℝ, InWF4 g ∧ g * f4ReflGen 1 * gᵀ = f4ReflGen 2) := by
  have hG := f4ReflGen_explicit
  have hGenSym : ∀ i : Fin 4, (f4ReflGen i)ᵀ = f4ReflGen i := by
    intro i; fin_cases i
    · change (f4ReflGen 0)ᵀ = f4ReflGen 0; rw [hG.1]
      ext a b; fin_cases a <;> fin_cases b <;> simp [f4Gen0Explicit]
    · change (f4ReflGen 1)ᵀ = f4ReflGen 1; rw [hG.2.1]
      ext a b; fin_cases a <;> fin_cases b <;> simp [f4Gen1Explicit]
    · change (f4ReflGen 2)ᵀ = f4ReflGen 2; rw [hG.2.2.1]
      ext a b; fin_cases a <;> fin_cases b <;> simp [f4Gen2Explicit]
    · change (f4ReflGen 3)ᵀ = f4ReflGen 3; rw [hG.2.2.2]
      ext a b; fin_cases a <;> fin_cases b <;> simp [f4Gen3Explicit]
  have hGenInv := f4_coxeter_relations.1
  have hOrth : ∀ g, InWF4 g → gᵀ * g = 1 ∧ g * gᵀ = 1 ∧ InWF4 gᵀ := by
    intro g hg
    induction hg with
    | one => exact ⟨by simp, by simp, by simpa using InWF4.one⟩
    | gen i =>
      rw [hGenSym i]
      exact ⟨hGenInv i, hGenInv i, InWF4.gen i⟩
    | @mul A B _ _ ihA ihB =>
      refine ⟨?_, ?_, ?_⟩
      · calc (A * B)ᵀ * (A * B)
            = Bᵀ * (Aᵀ * A) * B := by simp only [Matrix.transpose_mul, Matrix.mul_assoc]
          _ = Bᵀ * 1 * B := by rw [ihA.1]
          _ = 1 := by rw [Matrix.mul_one, ihB.1]
      · calc (A * B) * (A * B)ᵀ
            = A * (B * Bᵀ) * Aᵀ := by simp only [Matrix.transpose_mul, Matrix.mul_assoc]
          _ = A * 1 * Aᵀ := by rw [ihB.2.1]
          _ = 1 := by rw [Matrix.mul_one, ihA.2.1]
      · rw [Matrix.transpose_mul]; exact InWF4.mul ihB.2.2 ihA.2.2
  have hD4Gen : ∀ (i : Fin 4) (v : Fin 4 → ℤ), isD4 v →
      ∃ w : Fin 4 → ℤ, isD4 w ∧ (f4ReflGen i).mulVec (fun μ => (v μ : ℝ)) = fun μ => (w μ : ℝ) := by
    intro i v ⟨k, hk⟩
    fin_cases i
    · change ∃ w : Fin 4 → ℤ, isD4 w ∧ (f4ReflGen 0).mulVec (fun μ => (v μ : ℝ)) = fun μ => (w μ : ℝ)
      let s : ℤ := k - v 1 - v 2 - v 3
      let w : Fin 4 → ℤ := ![v 0 - s, v 1 + s, v 2 + s, v 3 + s]
      refine ⟨w, ⟨k + s, ?_⟩, ?_⟩
      · simp only [w, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; linarith
      · have hsR : (2 : ℝ) * (s : ℝ) = (v 0 : ℝ) - (v 1 : ℝ) - (v 2 : ℝ) - (v 3 : ℝ) := by
          have hsZ : 2 * s = v 0 - v 1 - v 2 - v 3 := by dsimp [s]; linarith
          exact_mod_cast hsZ
        rw [hG.1]
        funext μ; fin_cases μ <;>
          (simp [f4Gen0Explicit, Matrix.mulVec, dotProduct, Fin.sum_univ_four, w]; linarith)
    · change ∃ w : Fin 4 → ℤ, isD4 w ∧ (f4ReflGen 1).mulVec (fun μ => (v μ : ℝ)) = fun μ => (w μ : ℝ)
      let w : Fin 4 → ℤ := ![v 0, v 1, v 2, -v 3]
      refine ⟨w, ⟨k - v 3, ?_⟩, ?_⟩
      · simp only [w, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; linarith
      · rw [hG.2.1]
        funext μ; fin_cases μ <;>
          (simp [f4Gen1Explicit, Matrix.mulVec, dotProduct, Fin.sum_univ_four, w])
    · change ∃ w : Fin 4 → ℤ, isD4 w ∧ (f4ReflGen 2).mulVec (fun μ => (v μ : ℝ)) = fun μ => (w μ : ℝ)
      let w : Fin 4 → ℤ := ![v 0, v 1, v 3, v 2]
      refine ⟨w, ⟨k, ?_⟩, ?_⟩
      · simp only [w, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; linarith
      · rw [hG.2.2.1]
        funext μ; fin_cases μ <;>
          (simp [f4Gen2Explicit, Matrix.mulVec, dotProduct, Fin.sum_univ_four, w])
    · change ∃ w : Fin 4 → ℤ, isD4 w ∧ (f4ReflGen 3).mulVec (fun μ => (v μ : ℝ)) = fun μ => (w μ : ℝ)
      let w : Fin 4 → ℤ := ![v 0, v 2, v 1, v 3]
      refine ⟨w, ⟨k, ?_⟩, ?_⟩
      · simp only [w, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; linarith
      · rw [hG.2.2.2]
        funext μ; fin_cases μ <;>
          (simp [f4Gen3Explicit, Matrix.mulVec, dotProduct, Fin.sum_univ_four, w])
  have hD4 : ∀ g, InWF4 g → ∀ v : Fin 4 → ℤ, isD4 v →
      ∃ w : Fin 4 → ℤ, isD4 w ∧ g.mulVec (fun μ => (v μ : ℝ)) = fun μ => (w μ : ℝ) := by
    intro g hg
    induction hg with
    | one => intro v hv; exact ⟨v, hv, by simp⟩
    | gen i => exact hD4Gen i
    | mul _ _ ihA ihB =>
      intro v hv
      rcases ihB v hv with ⟨w1, hw1, hEq1⟩
      rcases ihA w1 hw1 with ⟨w2, hw2, hEq2⟩
      exact ⟨w2, hw2, by rw [← Matrix.mulVec_mulVec, hEq1, hEq2]⟩
  have hConjHom := hurwitzConjR_hom_and_order4
  have hConjGens := hurwitzConjR_on_f4_generators
  have hConjFwd : ∀ g, InWF4 g → InWF4 (hurwitzConjR g) := by
    intro g hg
    induction hg with
    | one => rw [hConjHom.1]; exact InWF4.one
    | gen i =>
      fin_cases i
      · change InWF4 (hurwitzConjR (f4ReflGen 0))
        rw [hConjGens.1.2]
        exact InWF4.mul (InWF4.mul (InWF4.mul (InWF4.mul (InWF4.mul (InWF4.gen 0) (InWF4.gen 2))
          (InWF4.gen 1)) (InWF4.gen 2)) (InWF4.gen 3))
          (InWF4.mul (InWF4.mul (InWF4.mul (InWF4.gen 2) (InWF4.gen 1)) (InWF4.gen 2)) (InWF4.gen 0))
      · change InWF4 (hurwitzConjR (f4ReflGen 1))
        rw [hConjGens.2.1]; exact InWF4.gen 2
      · change InWF4 (hurwitzConjR (f4ReflGen 2))
        rw [hConjGens.2.2.1.2]
        exact InWF4.mul (InWF4.mul (InWF4.gen 2) (InWF4.gen 1)) (InWF4.gen 2)
      · change InWF4 (hurwitzConjR (f4ReflGen 3))
        rw [hConjGens.2.2.2.2]
        exact InWF4.mul (InWF4.mul (InWF4.mul (InWF4.mul (InWF4.mul (InWF4.gen 2) (InWF4.gen 1))
          (InWF4.gen 2)) (InWF4.gen 1)) (InWF4.gen 0))
          (InWF4.mul (InWF4.mul (InWF4.mul (InWF4.gen 1) (InWF4.gen 2)) (InWF4.gen 1)) (InWF4.gen 2))
    | mul _ _ ihA ihB => rw [hConjHom.2.1]; exact InWF4.mul ihA ihB
  have hConjIff : ∀ g, InWF4 g ↔ InWF4 (hurwitzConjR g) := by
    intro g
    refine ⟨hConjFwd g, fun h => ?_⟩
    rw [← hConjHom.2.2 g]
    exact hConjFwd _ (hConjFwd _ (hConjFwd _ h))
  have hAlignIn : InWF4 f4DiagramAlignWeyl :=
    InWF4.mul (InWF4.mul (InWF4.mul (InWF4.mul (InWF4.mul (InWF4.gen 0) (InWF4.gen 1))
      (InWF4.gen 2)) (InWF4.gen 1)) (InWF4.gen 0)) (InWF4.gen 2)
  have hFlip := f4DiagramAutoMat_flip
  have hOuter : ¬ ∃ g : Matrix (Fin 4) (Fin 4) ℝ, InWF4 g ∧ g * f4ReflGen 1 * gᵀ = f4ReflGen 2 := by
    rintro ⟨g, hg, hConj⟩
    have hgT := hOrth g hg
    let v0 : Fin 4 → ℤ := ![0, 0, 1, -1]
    have hv0D4 : isD4 v0 := by unfold isD4; norm_num [v0]
    rcases hD4 gᵀ hgT.2.2 v0 hv0D4 with ⟨w, _, hwEq⟩
    have hS3v0 : (f4ReflGen 2).mulVec (fun μ => (v0 μ : ℝ)) = -(fun μ => (v0 μ : ℝ)) := by
      rw [hG.2.2.1]
      funext μ; fin_cases μ <;>
        simp [f4Gen2Explicit, Matrix.mulVec, dotProduct, Fin.sum_univ_four, v0]
    have hS2w : (f4ReflGen 1).mulVec (fun μ => (w μ : ℝ)) = -(fun μ => (w μ : ℝ)) := by
      calc (f4ReflGen 1).mulVec (fun μ => (w μ : ℝ))
          = (f4ReflGen 1).mulVec (gᵀ.mulVec (fun μ => (v0 μ : ℝ))) := by rw [hwEq]
        _ = (gᵀ * (g * f4ReflGen 1 * gᵀ)).mulVec (fun μ => (v0 μ : ℝ)) := by
            rw [Matrix.mulVec_mulVec]
            congr 1
            calc f4ReflGen 1 * gᵀ = 1 * (f4ReflGen 1 * gᵀ) := by rw [Matrix.one_mul]
              _ = (gᵀ * g) * (f4ReflGen 1 * gᵀ) := by rw [hgT.1]
              _ = gᵀ * (g * f4ReflGen 1 * gᵀ) := by simp only [Matrix.mul_assoc]
        _ = gᵀ.mulVec ((f4ReflGen 2).mulVec (fun μ => (v0 μ : ℝ))) := by
            rw [hConj, ← Matrix.mulVec_mulVec]
        _ = gᵀ.mulVec (-(fun μ => (v0 μ : ℝ))) := by rw [hS3v0]
        _ = -(fun μ => (w μ : ℝ)) := by rw [Matrix.mulVec_neg, hwEq]
    have hNormEq : vecNormSqR (fun μ => (w μ : ℝ)) = vecNormSqR (fun μ => (v0 μ : ℝ)) := by
      have hDot : ∀ u : Fin 4 → ℝ, vecNormSqR (gᵀ.mulVec u) = vecNormSqR u := by
        intro u
        have hEq1 : (gᵀ.mulVec u) ⬝ᵥ (gᵀ.mulVec u) = u ⬝ᵥ ((g * gᵀ).mulVec u) := by
          calc (gᵀ.mulVec u) ⬝ᵥ (gᵀ.mulVec u)
              = (u ᵥ* g) ⬝ᵥ (gᵀ.mulVec u) := by
                conv_lhs => lhs; rw [Matrix.mulVec_transpose]
            _ = u ⬝ᵥ (g.mulVec (gᵀ.mulVec u)) := (Matrix.dotProduct_mulVec u g (gᵀ.mulVec u)).symm
            _ = u ⬝ᵥ ((g * gᵀ).mulVec u) := by rw [Matrix.mulVec_mulVec]
        have hEq2 : vecNormSqR (gᵀ.mulVec u) = (gᵀ.mulVec u) ⬝ᵥ (gᵀ.mulVec u) := rfl
        have hEq3 : vecNormSqR u = u ⬝ᵥ u := rfl
        rw [hEq2, hEq1, hgT.2.1, Matrix.one_mulVec, hEq3]
      rw [← hwEq, hDot]
    have hwNormZ : w 0 ^ 2 + w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2 = 2 := by
      have hR : (w 0 : ℝ) ^ 2 + (w 1 : ℝ) ^ 2 + (w 2 : ℝ) ^ 2 + (w 3 : ℝ) ^ 2 = 2 := by
        simp only [vecNormSqR, vecDotR, Fin.sum_univ_four, v0] at hNormEq
        norm_num at hNormEq
        linarith
      exact_mod_cast hR
    have hw0 : w 0 = 0 := by
      have h := congr_fun hS2w 0
      rw [hG.2.1] at h
      simp only [f4Gen1Explicit, Matrix.mulVec, dotProduct, Fin.sum_univ_four, Pi.neg_apply] at h
      have hR : (w 0 : ℝ) = 0 := by norm_num at h; linarith
      exact_mod_cast hR
    have hw1 : w 1 = 0 := by
      have h := congr_fun hS2w 1
      rw [hG.2.1] at h
      simp only [f4Gen1Explicit, Matrix.mulVec, dotProduct, Fin.sum_univ_four, Pi.neg_apply] at h
      have hR : (w 1 : ℝ) = 0 := by norm_num at h; linarith
      exact_mod_cast hR
    have hw2 : w 2 = 0 := by
      have h := congr_fun hS2w 2
      rw [hG.2.1] at h
      simp only [f4Gen1Explicit, Matrix.mulVec, dotProduct, Fin.sum_univ_four, Pi.neg_apply] at h
      have hR : (w 2 : ℝ) = 0 := by norm_num at h; linarith
      exact_mod_cast hR
    rw [hw0, hw1, hw2] at hwNormZ
    have hSq2 : w 3 ^ 2 = 2 := by linarith
    have hLo : -1 ≤ w 3 := by nlinarith
    have hHi : w 3 ≤ 1 := by nlinarith
    have hCase : w 3 = -1 ∨ w 3 = 0 ∨ w 3 = 1 := by omega
    rcases hCase with h | h | h <;> (rw [h] at hSq2; norm_num at hSq2)
  exact ⟨hOrth, hD4, hConjIff, ⟨hAlignIn, hFlip.1, hFlip.2.1, hFlip.2.2.1, hFlip.2.2.2⟩, hOuter⟩

private theorem f4DiagramAutoMat_orth :
    f4DiagramAutoMatᵀ * f4DiagramAutoMat = 1 ∧
    f4DiagramAutoMat * f4DiagramAutoMatᵀ = 1 := by
  have hAlignOrth :=
    wf4_properties_and_outer_automorphism.1 f4DiagramAlignWeyl
      wf4_properties_and_outer_automorphism.2.2.2.1.1
  have hUTU := hurwitzPiMatR_orth_and_unit_so4.2.2.1
  have hUUT := hurwitzPiMatR_orth_and_unit_so4.2.2.2.1
  refine ⟨?_, ?_⟩
  · unfold f4DiagramAutoMat
    calc (f4DiagramAlignWeyl * hurwitzUnitRotR)ᵀ * (f4DiagramAlignWeyl * hurwitzUnitRotR)
        = hurwitzUnitRotRᵀ * (f4DiagramAlignWeylᵀ * f4DiagramAlignWeyl) * hurwitzUnitRotR := by
            simp only [Matrix.transpose_mul, Matrix.mul_assoc]
      _ = hurwitzUnitRotRᵀ * 1 * hurwitzUnitRotR := by rw [hAlignOrth.1]
      _ = 1 := by rw [Matrix.mul_one, hUTU]
  · unfold f4DiagramAutoMat
    calc (f4DiagramAlignWeyl * hurwitzUnitRotR) * (f4DiagramAlignWeyl * hurwitzUnitRotR)ᵀ
        = f4DiagramAlignWeyl * (hurwitzUnitRotR * hurwitzUnitRotRᵀ) * f4DiagramAlignWeylᵀ := by
            simp only [Matrix.transpose_mul, Matrix.mul_assoc]
      _ = f4DiagramAlignWeyl * 1 * f4DiagramAlignWeylᵀ := by rw [hUUT]
      _ = 1 := by rw [Matrix.mul_one, hAlignOrth.2.1]

/--
Scope: Formalizes the exact `4 × 4` Hurwitz prime `π = 1 + i` left-multiplication matrix `M_π`
on `ℍ ≅ ℝ⁴` (`M_πᵀ M_π = M_π M_πᵀ = 2 I₄`, `det M_π = 4`, `M_π² = 2 R_{90°}`, `R_{90°}² = -I₄`,
`M_π⁴ = -4 I₄`, `M_π⁸ = 16 I₄`, and `M_π / √2 ∈ SO(4)`), proves universal `D₄` lattice closure
`M_π(D₄) ⊆ D₄`, exact two-step doubling `π² D₄ = 2 D₄`, and exact Hurwitz duality
`M_π⁻¹ D₄ = D₄* = ℋ`, proves the exact Klein four-group quotient `D₄ / π D₄ ≅ ℤ₂ × ℤ₂` via
`χ(w) = ((w₀ + w₁) % 2, (w₁ + w₃) % 2)` with four unit regular 3-simplex coset representatives,
proves the exact `24 ↔ 24` bijection from minimal `D₄` roots (`‖v‖² = 2`) onto second-shell `D₄`
vectors (`‖w‖² = 4`), verifies all `F₄` Coxeter presentation relations for `s₁, s₂` (long) and
`s₃, s₄` (short), proves two-sided orthogonality for every `g ∈ W(F₄)` and for the diagram
automorphism `τ = f4DiagramAutoMat`, proves `M_π` normalizes the entire `W(F₄)` group while
swapping long and short reflections, constructs the explicit inner-Weyl-adjusted `F₄` Dynkin
diagram flip `s₁ ↔ s₄, s₂ ↔ s₃`, and proves unconditionally that no element of `W(F₄)` can
conjugate `s₂` to `s₃` (strict outerness).

Does not prove: Enumerative group order `|W(F₄)| = 1,152` by breadth-first search or non-perturbative
lattice gauge dynamics on the `D₄` tower.
-/
theorem thm_fhd4_hurwitz_pi_self_similar_d4_tower_klein_quotient_and_wf4_outer_aut :
    -- (1) Exact Hurwitz π = 1 + i matrix algebra and SO(4) similarity
    (hurwitzPiMatᵀ * hurwitzPiMat = (2 : ℤ) • (1 : Matrix (Fin 4) (Fin 4) ℤ) ∧
     hurwitzPiMat * hurwitzPiMatᵀ = (2 : ℤ) • (1 : Matrix (Fin 4) (Fin 4) ℤ) ∧
     Matrix.det hurwitzPiMat = 4 ∧
     hurwitzPiMat ^ 2 = (2 : ℤ) • rot90Mat ∧
     rot90Mat ^ 2 = -(1 : Matrix (Fin 4) (Fin 4) ℤ) ∧
     hurwitzPiMat ^ 4 = (-4 : ℤ) • (1 : Matrix (Fin 4) (Fin 4) ℤ) ∧
     hurwitzPiMat ^ 8 = (16 : ℤ) • (1 : Matrix (Fin 4) (Fin 4) ℤ) ∧
     hurwitzUnitRotRᵀ * hurwitzUnitRotR = 1 ∧
     Matrix.det hurwitzUnitRotR = 1) ∧
    -- (2) Universal D₄ lattice closure, π² D₄ = 2 D₄, and exact duality M_π⁻¹ D₄ = D₄* = ℋ
    ((∀ v : Fin 4 → ℤ, isD4 v → isD4 (hurwitzPiMat.mulVec v)) ∧
     (∀ v : Fin 4 → ℤ, isD4 v → ∃ u : Fin 4 → ℤ, isD4 u ∧ (hurwitzPiMat ^ 2).mulVec v = (2 : ℤ) • u) ∧
     (∀ w : Fin 4 → ℤ, isD4 w → ∃ v : Fin 4 → ℤ, isD4 v ∧ (hurwitzPiMat ^ 2).mulVec v = (2 : ℤ) • w) ∧
     (∀ x : Fin 4 → ℝ,
       (∃ w : Fin 4 → ℤ, isD4 w ∧ hurwitzPiMatR.mulVec x = fun i => (w i : ℝ)) ↔ isHurwitzDual x) ∧
     (∀ x : Fin 4 → ℝ,
       isHurwitzDual x ↔ (∀ v : Fin 4 → ℤ, isD4 v → ∃ m : ℤ, vecDotR x (fun i => (v i : ℝ)) = (m : ℝ)))) ∧
    -- (3) Exact Klein four-group quotient D₄ / π D₄ ≅ ℤ₂ × ℤ₂ and regular 3-simplex representatives
    ((∀ w : Fin 4 → ℤ, isD4 w →
       (cosetParityChi w = (0, 0) ↔ ∃ u : Fin 4 → ℤ, isD4 u ∧ hurwitzPiMat.mulVec u = w)) ∧
     (∀ v w : Fin 4 → ℤ,
       cosetParityChi (v + w) =
         (((cosetParityChi v).1 + (cosetParityChi w).1) % 2,
          ((cosetParityChi v).2 + (cosetParityChi w).2) % 2)) ∧
     (∀ v : Fin 4 → ℤ, isD4 v → ∃ u : Fin 4 → ℤ, isD4 u ∧ hurwitzPiMat.mulVec u = (2 : ℤ) • v) ∧
     (∀ i : Fin 4, isD4 (cosetRep i)) ∧
     (∀ i j : Fin 4, i ≠ j → vecNormSqZ (cosetRep i - cosetRep j) = 2) ∧
     (∀ i j : Fin 4, cosetParityChi (cosetRep i) = cosetParityChi (cosetRep j) → i = j) ∧
     (∀ w : Fin 4 → ℤ, isD4 w →
       ∃! i : Fin 4, ∃ u : Fin 4 → ℤ, isD4 u ∧ w = cosetRep i + hurwitzPiMat.mulVec u)) ∧
    -- (4) Exact 24 ↔ 24 root-shell bijection, F₄ Coxeter relations, full W(F₄) normalization, and strict outer automorphism
    (Function.Injective d4Root ∧
     Function.Injective d4SecondShell ∧
     (∀ v : Fin 4 → ℤ, vecNormSqZ v = 2 ↔ ∃ i : Fin 24, d4Root i = v) ∧
     (∀ w : Fin 4 → ℤ, vecNormSqZ w = 4 ↔ ∃ i : Fin 24, d4SecondShell i = w) ∧
     (∀ v : Fin 4 → ℤ, vecNormSqZ v = 2 → vecNormSqZ (hurwitzPiMat.mulVec v) = 4) ∧
     (∀ w : Fin 4 → ℤ, vecNormSqZ w = 4 → ∃! v : Fin 4 → ℤ, vecNormSqZ v = 2 ∧ hurwitzPiMat.mulVec v = w) ∧
     (∀ i : Fin 4, f4ReflGen i * f4ReflGen i = 1) ∧
     (f4ReflGen 0 * f4ReflGen 1) ^ 3 = 1 ∧
     (f4ReflGen 1 * f4ReflGen 2) ^ 4 = 1 ∧
     (f4ReflGen 2 * f4ReflGen 3) ^ 3 = 1 ∧
     (f4ReflGen 0 * f4ReflGen 2) ^ 2 = 1 ∧
     (f4ReflGen 0 * f4ReflGen 3) ^ 2 = 1 ∧
     (f4ReflGen 1 * f4ReflGen 3) ^ 2 = 1 ∧
     hurwitzConjR (f4ReflGen 0) = reflMatR ![1, 0, 0, -1] ∧
     hurwitzConjR (f4ReflGen 1) = f4ReflGen 2 ∧
     hurwitzConjR (f4ReflGen 2) = reflMatR ![0, 0, 2, 0] ∧
     hurwitzConjR (f4ReflGen 3) = reflMatR ![-1, 1, -1, -1] ∧
     (∀ g, InWF4 g → gᵀ * g = 1 ∧ g * gᵀ = 1) ∧
     (∀ g, InWF4 g ↔ InWF4 (hurwitzConjR g)) ∧
     InWF4 f4DiagramAlignWeyl ∧
     f4DiagramAutoMatᵀ * f4DiagramAutoMat = 1 ∧
     f4DiagramAutoMat * f4DiagramAutoMatᵀ = 1 ∧
     f4DiagramAutoMat * f4ReflGen 0 * f4DiagramAutoMatᵀ = f4ReflGen 3 ∧
     f4DiagramAutoMat * f4ReflGen 1 * f4DiagramAutoMatᵀ = f4ReflGen 2 ∧
     f4DiagramAutoMat * f4ReflGen 2 * f4DiagramAutoMatᵀ = f4ReflGen 1 ∧
     f4DiagramAutoMat * f4ReflGen 3 * f4DiagramAutoMatᵀ = f4ReflGen 0 ∧
     (¬ ∃ g : Matrix (Fin 4) (Fin 4) ℝ, InWF4 g ∧ g * f4ReflGen 1 * gᵀ = f4ReflGen 2)) := by
  refine ⟨⟨hurwitzPiMat_mul_transpose.1, hurwitzPiMat_mul_transpose.2, hurwitzPiMat_det,
      hurwitzPiMat_powers.1, hurwitzPiMat_powers.2.1, hurwitzPiMat_powers.2.2.1,
      hurwitzPiMat_powers.2.2.2, hurwitzPiMatR_orth_and_unit_so4.2.2.1,
      hurwitzPiMatR_orth_and_unit_so4.2.2.2.2⟩,
    ⟨fun v _ => hurwitzPiMat_maps_into_d4 v, hurwitzPiMat_sq_d4_eq_two_d4.1,
      hurwitzPiMat_sq_d4_eq_two_d4.2, hurwitz_preimage_iff_hurwitzDual,
      hurwitzDual_iff_d4_dual_lattice⟩,
    ⟨klein_four_kernel_iff, klein_four_quotient_structure.1, klein_four_quotient_structure.2.1,
      klein_four_quotient_structure.2.2.1, klein_four_quotient_structure.2.2.2.1,
      klein_four_quotient_structure.2.2.2.2.1, klein_four_quotient_structure.2.2.2.2.2⟩,
    ⟨d4Root_complete_and_injective.1, d4SecondShell_complete_and_bijection.1,
      d4Root_complete_and_injective.2.1, d4SecondShell_complete_and_bijection.2.1,
      d4SecondShell_complete_and_bijection.2.2.2.1, d4SecondShell_complete_and_bijection.2.2.2.2,
      f4_coxeter_relations.1, f4_coxeter_relations.2.1, f4_coxeter_relations.2.2.1,
      f4_coxeter_relations.2.2.2.1, f4_coxeter_relations.2.2.2.2.1,
      f4_coxeter_relations.2.2.2.2.2.1, f4_coxeter_relations.2.2.2.2.2.2,
      hurwitzConjR_on_f4_generators.1.1, hurwitzConjR_on_f4_generators.2.1,
      hurwitzConjR_on_f4_generators.2.2.1.1, hurwitzConjR_on_f4_generators.2.2.2.1,
      fun g hg => ⟨(wf4_properties_and_outer_automorphism.1 g hg).1,
        (wf4_properties_and_outer_automorphism.1 g hg).2.1⟩,
      wf4_properties_and_outer_automorphism.2.2.1,
      wf4_properties_and_outer_automorphism.2.2.2.1.1,
      f4DiagramAutoMat_orth.1,
      f4DiagramAutoMat_orth.2,
      wf4_properties_and_outer_automorphism.2.2.2.1.2.1,
      wf4_properties_and_outer_automorphism.2.2.2.1.2.2.1,
      wf4_properties_and_outer_automorphism.2.2.2.1.2.2.2.1,
      wf4_properties_and_outer_automorphism.2.2.2.1.2.2.2.2,
      wf4_properties_and_outer_automorphism.2.2.2.2⟩⟩

/-! ## Section 2: All-Scale Spherical 5-Design Isotropy, Conformal Action Weight, and Octahedral vs Coplanar Subdivision -/

/-- Four times the squared Euclidean area of the triangle `(0, a, b)` in `ℝ⁴`:
    `4 A_△(0, a, b)² = ‖a‖² ‖b‖² - (a · b)²`. -/
def triangleAreaSqFour (a b : Fin 4 → ℝ) : ℝ :=
  vecNormSqR a * vecNormSqR b - (vecDotR a b) ^ 2

/-- Squared Euclidean area `A_△(0, a, b)² = (‖a‖² ‖b‖² - (a · b)²) / 4` of the triangle `(0, a, b)`. -/
def triangleAreaSq (a b : Fin 4 → ℝ) : ℝ :=
  triangleAreaSqFour a b / 4

/-- Dimensionless 4D Yang-Mills plaquette action weight ratio
    `(N_fine · A_fine²) / (N_coarse · A_coarse²)`. -/
def conformalActionWeight (nFine aFine nCoarse aCoarse : ℝ) : ℝ :=
  (nFine * aFine ^ 2) / (nCoarse * aCoarse ^ 2)

/-- Canonical fine `D₄` triangle edge `u₀ = (1, 1, 0, 0)`. -/
def canonFineU : Fin 4 → ℤ :=
  ![1, 1, 0, 0]

/-- Canonical fine `D₄` triangle edge `w₀ = (1, 0, 1, 0)`. -/
def canonFineW : Fin 4 → ℤ :=
  ![1, 0, 1, 0]

/-- Canonical 1-step coarse `π D₄` triangle edge `U₀ = M_π u₀ = (0, 2, 0, 0)`. -/
def canonCoarseU : Fin 4 → ℤ :=
  hurwitzPiMat.mulVec canonFineU

/-- Canonical 1-step coarse `π D₄` triangle edge `W₀ = M_π w₀ = (1, 1, 1, 1)`. -/
def canonCoarseW : Fin 4 → ℤ :=
  hurwitzPiMat.mulVec canonFineW

/-- The `6` intermediate fine `D₄` vertices forming the regular octahedron of 2-step fine paths
    `0 → p_j → U₀` along the coarse edge `U₀ = (0, 2, 0, 0)`. -/
def octPathVertex (j : Fin 6) : Fin 4 → ℤ :=
  match j.val with
  | 0 => ![ 1, 1,  0,  0]
  | 1 => ![-1, 1,  0,  0]
  | 2 => ![ 0, 1,  1,  0]
  | 3 => ![ 0, 1, -1,  0]
  | 4 => ![ 0, 1,  0,  1]
  | _ => ![ 0, 1,  0, -1]

/-- The `3` common fine `D₄` apex vertices adjacent to all three vertices `{0, U₀, W₀}` of the
    canonical coarse `π D₄` triangle. -/
def commonTentApex (j : Fin 3) : Fin 4 → ℤ :=
  match j.val with
  | 0 => ![1, 1, 0, 0]
  | 1 => ![0, 1, 1, 0]
  | _ => ![0, 1, 0, 1]

/-- Oriented 3-edge boundary sum `ω(a, b) + ω(b, c) + ω(c, a)` of a triangle `(a, b, c)`. -/
def orientedTriangleLoop (ω : (Fin 4 → ℤ) → (Fin 4 → ℤ) → ℝ) (a b c : Fin 4 → ℤ) : ℝ :=
  ω a b + ω b c + ω c a

private def octInvHash (c : ℤ) : Fin 6 :=
  match c with
  | 1100 => 0
  | -900 => 1
  | 110  => 2
  | 90   => 3
  | 101  => 4
  | _    => 5

private def apexInvHash (c : ℤ) : Fin 3 :=
  match c with
  | 1100 => 0
  | 110  => 1
  | _    => 2

private theorem sum_fin24_explicit (f : Fin 24 → ℝ) :
    (∑ i : Fin 24, f i) =
      (f 0 + f 1) + (f 2 + f 3) + (f 4 + f 5) + (f 6 + f 7) +
      (f 8 + f 9) + (f 10 + f 11) + (f 12 + f 13) + (f 14 + f 15) +
      (f 16 + f 17) + (f 18 + f 19) + (f 20 + f 21) + (f 22 + f 23) := by
  rw [show (Finset.univ : Finset (Fin 24)) =
    {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23} by decide]
  simp only [Finset.sum_insert, Finset.mem_insert, Finset.mem_singleton, Finset.sum_singleton,
    Fin.reduceEq, or_self, not_false_eq_true]
  ring

private theorem d4_base_5design_identities (q : Fin 4 → ℝ) :
    (∀ m : ℕ, (∑ i : Fin 24, (vecDotR (d4RootR i) q) ^ (2 * m + 1)) = 0) ∧
    (∑ i : Fin 24, (vecDotR (d4RootR i) q) ^ 2) = 12 * vecNormSqR q ∧
    (∑ i : Fin 24, (vecDotR (d4RootR i) q) ^ 4) = 12 * (vecNormSqR q) ^ 2 := by
  have hd0  : vecDotR (d4RootR 0)  q =  q 0 + q 1 := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]
  have hd1  : vecDotR (d4RootR 1)  q = -(q 0 + q 1) := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd2  : vecDotR (d4RootR 2)  q =  q 0 - q 1 := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd3  : vecDotR (d4RootR 3)  q = -(q 0 - q 1) := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd4  : vecDotR (d4RootR 4)  q =  q 0 + q 2 := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]
  have hd5  : vecDotR (d4RootR 5)  q = -(q 0 + q 2) := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd6  : vecDotR (d4RootR 6)  q =  q 0 - q 2 := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd7  : vecDotR (d4RootR 7)  q = -(q 0 - q 2) := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd8  : vecDotR (d4RootR 8)  q =  q 0 + q 3 := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]
  have hd9  : vecDotR (d4RootR 9)  q = -(q 0 + q 3) := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd10 : vecDotR (d4RootR 10) q =  q 0 - q 3 := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd11 : vecDotR (d4RootR 11) q = -(q 0 - q 3) := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd12 : vecDotR (d4RootR 12) q =  q 1 + q 2 := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]
  have hd13 : vecDotR (d4RootR 13) q = -(q 1 + q 2) := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd14 : vecDotR (d4RootR 14) q =  q 1 - q 2 := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd15 : vecDotR (d4RootR 15) q = -(q 1 - q 2) := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd16 : vecDotR (d4RootR 16) q =  q 1 + q 3 := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]
  have hd17 : vecDotR (d4RootR 17) q = -(q 1 + q 3) := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd18 : vecDotR (d4RootR 18) q =  q 1 - q 3 := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd19 : vecDotR (d4RootR 19) q = -(q 1 - q 3) := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd20 : vecDotR (d4RootR 20) q =  q 2 + q 3 := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]
  have hd21 : vecDotR (d4RootR 21) q = -(q 2 + q 3) := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd22 : vecDotR (d4RootR 22) q =  q 2 - q 3 := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hd23 : vecDotR (d4RootR 23) q = -(q 2 - q 3) := by simp [d4RootR, d4Root, vecDotR, Fin.sum_univ_four]; ring
  have hOdd : ∀ m : ℕ, (∑ i : Fin 24, (vecDotR (d4RootR i) q) ^ (2 * m + 1)) = 0 := by
    intro m
    rw [sum_fin24_explicit, hd0, hd1, hd2, hd3, hd4, hd5, hd6, hd7, hd8, hd9, hd10, hd11,
      hd12, hd13, hd14, hd15, hd16, hd17, hd18, hd19, hd20, hd21, hd22, hd23]
    have hNeg : ∀ x : ℝ, x ^ (2 * m + 1) + (-x) ^ (2 * m + 1) = 0 := fun x => by
      rw [Odd.neg_pow ⟨m, rfl⟩]; ring
    simp only [hNeg, add_zero]
  have h2 : (∑ i : Fin 24, (vecDotR (d4RootR i) q) ^ 2) = 12 * vecNormSqR q := by
    rw [sum_fin24_explicit, hd0, hd1, hd2, hd3, hd4, hd5, hd6, hd7, hd8, hd9, hd10, hd11,
      hd12, hd13, hd14, hd15, hd16, hd17, hd18, hd19, hd20, hd21, hd22, hd23]
    simp only [vecNormSqR, vecDotR, Fin.sum_univ_four]
    ring
  have h4 : (∑ i : Fin 24, (vecDotR (d4RootR i) q) ^ 4) = 12 * (vecNormSqR q) ^ 2 := by
    rw [sum_fin24_explicit, hd0, hd1, hd2, hd3, hd4, hd5, hd6, hd7, hd8, hd9, hd10, hd11,
      hd12, hd13, hd14, hd15, hd16, hd17, hd18, hd19, hd20, hd21, hd22, hd23]
    simp only [vecNormSqR, vecDotR, Fin.sum_univ_four]
    ring
  exact ⟨hOdd, h2, h4⟩

private theorem hurwitzPiMatR_pow_transpose_normSq (k : ℕ) (p : Fin 4 → ℝ) :
    vecNormSqR (((hurwitzPiMatR ^ k)ᵀ).mulVec p) = (2 : ℝ) ^ k * vecNormSqR p := by
  have hStep : ∀ q : Fin 4 → ℝ, vecNormSqR (hurwitzPiMatRᵀ.mulVec q) = 2 * vecNormSqR q := by
    intro q
    simp only [vecNormSqR, vecDotR, hurwitzPiMatR, hurwitzPiMat, Matrix.mulVec, dotProduct,
      Matrix.transpose_apply, Fin.sum_univ_four]
    norm_num
    ring
  induction k generalizing p with
  | zero =>
    simp [Matrix.transpose_one, Matrix.one_mulVec]
  | succ k ih =>
    rw [pow_succ, Matrix.transpose_mul, ← Matrix.mulVec_mulVec, hStep, ih, pow_succ]
    ring

private theorem hurwitz_all_scale_5design_isotropy (k : ℕ) (p : Fin 4 → ℝ) :
    (∀ m : ℕ, (∑ i : Fin 24, (vecDotR ((hurwitzPiMatR ^ k).mulVec (d4RootR i)) p) ^ (2 * m + 1)) = 0) ∧
    (∑ i : Fin 24, (vecDotR ((hurwitzPiMatR ^ k).mulVec (d4RootR i)) p) ^ 2) =
      (2 : ℝ) ^ k * 12 * vecNormSqR p ∧
    (∑ i : Fin 24, (vecDotR ((hurwitzPiMatR ^ k).mulVec (d4RootR i)) p) ^ 4) =
      (2 : ℝ) ^ (2 * k) * 12 * (vecNormSqR p) ^ 2 := by
  let q : Fin 4 → ℝ := ((hurwitzPiMatR ^ k)ᵀ).mulVec p
  have hAdj : ∀ v : Fin 4 → ℝ, vecDotR ((hurwitzPiMatR ^ k).mulVec v) p = vecDotR v q := by
    intro v
    change ((hurwitzPiMatR ^ k).mulVec v) ⬝ᵥ p = v ⬝ᵥ (((hurwitzPiMatR ^ k)ᵀ).mulVec p)
    rw [Matrix.dotProduct_mulVec, Matrix.vecMul_transpose]
  have hBase := d4_base_5design_identities q
  have hNormQ : vecNormSqR q = (2 : ℝ) ^ k * vecNormSqR p :=
    hurwitzPiMatR_pow_transpose_normSq k p
  refine ⟨?_, ?_, ?_⟩
  · intro m
    simp_rw [hAdj]
    exact hBase.1 m
  · simp_rw [hAdj]
    rw [hBase.2.1, hNormQ]
    ring
  · simp_rw [hAdj]
    rw [hBase.2.2, hNormQ]
    have hPow : ((2 : ℝ) ^ k) ^ 2 = (2 : ℝ) ^ (2 * k) := by
      rw [← pow_mul, mul_comm]
    calc 12 * ((2 : ℝ) ^ k * vecNormSqR p) ^ 2
        = 12 * ((2 : ℝ) ^ k) ^ 2 * (vecNormSqR p) ^ 2 := by ring
      _ = (2 : ℝ) ^ (2 * k) * 12 * (vecNormSqR p) ^ 2 := by rw [hPow]; ring

private theorem hausdorff_dim_and_conformal_weight :
    Real.log 4 / Real.log (Real.sqrt 2) = 4 ∧
    (∀ lam nCoarse aFine : ℝ, 0 < lam → 0 < nCoarse → 0 < aFine →
      conformalActionWeight (lam ^ 4 * nCoarse) aFine nCoarse (lam ^ 2 * aFine) = 1) ∧
    conformalActionWeight 4 1 1 2 = 1 := by
  have hLog2Pos : 0 < Real.log 2 := Real.log_pos (by norm_num)
  have hLog2Ne : Real.log 2 ≠ 0 := ne_of_gt hLog2Pos
  have hHaus : Real.log 4 / Real.log (Real.sqrt 2) = 4 := by
    have h4 : Real.log (4 : ℝ) = 2 * Real.log 2 := by
      have hEq : (4 : ℝ) = (2 : ℝ) ^ (2 : ℕ) := by norm_num
      rw [hEq, Real.log_pow]
      norm_num
    rw [h4, Real.log_sqrt (by norm_num)]
    field_simp [hLog2Ne]
    ring
  have hConf : ∀ lam nCoarse aFine : ℝ, 0 < lam → 0 < nCoarse → 0 < aFine →
      conformalActionWeight (lam ^ 4 * nCoarse) aFine nCoarse (lam ^ 2 * aFine) = 1 := by
    intro lam nCoarse aFine hlam hn ha
    unfold conformalActionWeight
    have hDen : nCoarse * (lam ^ 2 * aFine) ^ 2 ≠ 0 := by positivity
    field_simp [hDen]
  have hConfInst : conformalActionWeight 4 1 1 2 = 1 := by
    unfold conformalActionWeight
    norm_num
  exact ⟨hHaus, hConf, hConfInst⟩

private theorem triangle_area_scaling_and_octahedral_subdivision :
    (∀ a b : Fin 4 → ℝ,
      triangleAreaSq (hurwitzPiMatR.mulVec a) (hurwitzPiMatR.mulVec b) = 4 * triangleAreaSq a b) ∧
    (canonCoarseU = ![0, 2, 0, 0] ∧ canonCoarseW = ![1, 1, 1, 1] ∧
     triangleAreaSq (fun μ => (canonCoarseU μ : ℝ)) (fun μ => (canonCoarseW μ : ℝ)) =
       4 * triangleAreaSq (fun μ => (canonFineU μ : ℝ)) (fun μ => (canonFineW μ : ℝ))) ∧
    (¬ ∃ v : Fin 4 → ℤ, isD4 v ∧ (2 : ℤ) • v = canonCoarseU) ∧
    (∀ (p : Fin 4 → ℤ) (α β : ℝ), isD4 p → 0 ≤ α → 0 ≤ β → α + β ≤ 1 →
      (∀ μ : Fin 4, (p μ : ℝ) = α * (canonCoarseU μ : ℝ) + β * (canonCoarseW μ : ℝ)) →
      p = 0 ∨ p = canonCoarseU ∨ p = canonCoarseW) ∧
    (Function.Injective octPathVertex ∧
     (∀ p : Fin 4 → ℤ,
       (isD4 p ∧ vecNormSqZ p = 2 ∧ vecNormSqZ (canonCoarseU - p) = 2) ↔
         ∃ j : Fin 6, octPathVertex j = p) ∧
     (∀ μ : Fin 4, (∑ j : Fin 6, (octPathVertex j μ : ℝ)) / 6 = (canonCoarseU μ : ℝ) / 2)) ∧
    (Function.Injective commonTentApex ∧
     (∀ a : Fin 4 → ℤ,
       (isD4 a ∧ vecNormSqZ a = 2 ∧ vecNormSqZ (a - canonCoarseU) = 2 ∧ vecNormSqZ (a - canonCoarseW) = 2) ↔
         ∃ j : Fin 3, commonTentApex j = a) ∧
     (∀ (ω : (Fin 4 → ℤ) → (Fin 4 → ℤ) → ℝ), (∀ x y, ω y x = -ω x y) →
       orientedTriangleLoop ω 0 (commonTentApex 0) (commonTentApex 2) +
       orientedTriangleLoop ω canonCoarseU (commonTentApex 1) (commonTentApex 0) +
       orientedTriangleLoop ω canonCoarseW (commonTentApex 2) (commonTentApex 1) +
       orientedTriangleLoop ω (commonTentApex 0) (commonTentApex 1) (commonTentApex 2) =
         ω 0 (commonTentApex 0) + ω (commonTentApex 0) canonCoarseU +
         ω canonCoarseU (commonTentApex 1) + ω (commonTentApex 1) canonCoarseW +
         ω canonCoarseW (commonTentApex 2) + ω (commonTentApex 2) 0) ∧
     (vecNormSqZ (commonTentApex 0) = 2 ∧ vecNormSqZ (commonTentApex 1) = 2 ∧ vecNormSqZ (commonTentApex 2) = 2 ∧
      vecNormSqZ (commonTentApex 1 - commonTentApex 0) = 2 ∧
      vecNormSqZ (commonTentApex 2 - commonTentApex 1) = 2 ∧
      vecNormSqZ (commonTentApex 0 - commonTentApex 2) = 2 ∧
      vecNormSqZ (canonCoarseU - commonTentApex 0) = 2 ∧
      vecNormSqZ (canonCoarseU - commonTentApex 1) = 2 ∧
      vecNormSqZ (canonCoarseW - commonTentApex 1) = 2 ∧
      vecNormSqZ (canonCoarseW - commonTentApex 2) = 2)) := by
  have hDotScale : ∀ a b : Fin 4 → ℝ,
      vecDotR (hurwitzPiMatR.mulVec a) (hurwitzPiMatR.mulVec b) = 2 * vecDotR a b := by
    intro a b
    have ha := hurwitzPiMatR_mulVec_coords a
    have hb := hurwitzPiMatR_mulVec_coords b
    simp only [vecDotR, Fin.sum_univ_four, ha.1, ha.2.1, ha.2.2.1, ha.2.2.2,
      hb.1, hb.2.1, hb.2.2.1, hb.2.2.2]
    ring
  have hAreaScale : ∀ a b : Fin 4 → ℝ,
      triangleAreaSq (hurwitzPiMatR.mulVec a) (hurwitzPiMatR.mulVec b) = 4 * triangleAreaSq a b := by
    intro a b
    unfold triangleAreaSq triangleAreaSqFour vecNormSqR
    rw [hDotScale a a, hDotScale b b, hDotScale a b]
    ring
  have hU : canonCoarseU = ![0, 2, 0, 0] := by
    funext μ; fin_cases μ <;>
      simp [canonCoarseU, canonFineU, hurwitzPiMat, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
  have hW : canonCoarseW = ![1, 1, 1, 1] := by
    funext μ; fin_cases μ <;>
      simp [canonCoarseW, canonFineW, hurwitzPiMat, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
  have hCanonArea :
      triangleAreaSq (fun μ => (canonCoarseU μ : ℝ)) (fun μ => (canonCoarseW μ : ℝ)) =
        4 * triangleAreaSq (fun μ => (canonFineU μ : ℝ)) (fun μ => (canonFineW μ : ℝ)) := by
    have hUR : (fun μ => (canonCoarseU μ : ℝ)) = hurwitzPiMatR.mulVec (fun μ => (canonFineU μ : ℝ)) := by
      funext μ; fin_cases μ <;>
        (simp [hU, canonFineU, hurwitzPiMatR, hurwitzPiMat, Matrix.mulVec, dotProduct, Fin.sum_univ_four];
         try norm_num)
    have hWR : (fun μ => (canonCoarseW μ : ℝ)) = hurwitzPiMatR.mulVec (fun μ => (canonFineW μ : ℝ)) := by
      funext μ; fin_cases μ <;>
        simp [hW, canonFineW, hurwitzPiMatR, hurwitzPiMat, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    rw [hUR, hWR]
    exact hAreaScale _ _
  have hNoHalf : ¬ ∃ v : Fin 4 → ℤ, isD4 v ∧ (2 : ℤ) • v = canonCoarseU := by
    rintro ⟨v, ⟨k, hk⟩, hv⟩
    have h0 : 2 * v 0 = 0 := by simpa [hU] using congr_fun hv 0
    have h1 : 2 * v 1 = 2 := by simpa [hU] using congr_fun hv 1
    have h2 : 2 * v 2 = 0 := by simpa [hU] using congr_fun hv 2
    have h3 : 2 * v 3 = 0 := by simpa [hU] using congr_fun hv 3
    omega
  have hNoCoplanar : ∀ (p : Fin 4 → ℤ) (α β : ℝ), isD4 p → 0 ≤ α → 0 ≤ β → α + β ≤ 1 →
      (∀ μ : Fin 4, (p μ : ℝ) = α * (canonCoarseU μ : ℝ) + β * (canonCoarseW μ : ℝ)) →
      p = 0 ∨ p = canonCoarseU ∨ p = canonCoarseW := by
    intro p α β ⟨k, hk⟩ hα hβ hSum hCoords
    have hp0 : (p 0 : ℝ) = β := by simpa [hU, hW] using hCoords 0
    have hp1 : (p 1 : ℝ) = α * 2 + β := by simpa [hU, hW] using hCoords 1
    have hp2 : (p 2 : ℝ) = β := by simpa [hU, hW] using hCoords 2
    have hp3 : (p 3 : ℝ) = β := by simpa [hU, hW] using hCoords 3
    have hp0Lo : (0 : ℤ) ≤ p 0 := by exact_mod_cast (hp0.symm ▸ hβ : (0 : ℝ) ≤ (p 0 : ℝ))
    have hp0Hi : p 0 ≤ 1 := by
      have hβ1 : β ≤ 1 := by linarith
      exact_mod_cast (hp0.symm ▸ hβ1 : (p 0 : ℝ) ≤ (1 : ℝ))
    have hCase0 : p 0 = 0 ∨ p 0 = 1 := by omega
    rcases hCase0 with h0z | h0o
    · have hβ0 : β = 0 := by rw [h0z] at hp0; simpa using hp0.symm
      have hp2z : p 2 = 0 := by
        have : (p 2 : ℝ) = 0 := by linarith
        exact_mod_cast this
      have hp3z : p 3 = 0 := by
        have : (p 3 : ℝ) = 0 := by linarith
        exact_mod_cast this
      have hp1Lo : (0 : ℤ) ≤ p 1 := by
        have : (0 : ℝ) ≤ (p 1 : ℝ) := by linarith
        exact_mod_cast this
      have hp1Hi : p 1 ≤ 2 := by
        have : (p 1 : ℝ) ≤ (2 : ℝ) := by linarith
        exact_mod_cast this
      have hCase1 : p 1 = 0 ∨ p 1 = 2 := by omega
      rcases hCase1 with h1z | h1t
      · left; funext μ; fin_cases μ <;> simp [h0z, h1z, hp2z, hp3z]
      · right; left; funext μ; fin_cases μ <;> simp [hU, h0z, h1t, hp2z, hp3z]
    · have hβ1 : β = 1 := by rw [h0o] at hp0; simpa using hp0.symm
      have hα0 : α = 0 := by linarith
      have hp1o : p 1 = 1 := by
        have : (p 1 : ℝ) = (1 : ℝ) := by linarith
        exact_mod_cast this
      have hp2o : p 2 = 1 := by
        have : (p 2 : ℝ) = (1 : ℝ) := by linarith
        exact_mod_cast this
      have hp3o : p 3 = 1 := by
        have : (p 3 : ℝ) = (1 : ℝ) := by linarith
        exact_mod_cast this
      right; right; funext μ; fin_cases μ <;> simp [hW, h0o, hp1o, hp2o, hp3o]
  have hOctLeftInv : ∀ j : Fin 6, octInvHash (vec4Hash (octPathVertex j)) = j := by
    intro j; fin_cases j <;> decide
  have hOctInj : Function.Injective octPathVertex := by
    intro i j hij
    have h1 := congr_arg (fun v => octInvHash (vec4Hash v)) hij
    simpa only [hOctLeftInv] using h1
  have hOctIff : ∀ p : Fin 4 → ℤ,
      (isD4 p ∧ vecNormSqZ p = 2 ∧ vecNormSqZ (canonCoarseU - p) = 2) ↔
        ∃ j : Fin 6, octPathVertex j = p := by
    intro p
    constructor
    · rintro ⟨_, hp2, hUp2⟩
      have hSum1 : p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2 = 2 := by
        simp only [vecNormSqZ, vecDotZ, Fin.sum_univ_four] at hp2; linarith
      have hSum2 : p 0 ^ 2 + (2 - p 1) ^ 2 + p 2 ^ 2 + p 3 ^ 2 = 2 := by
        simp only [vecNormSqZ, vecDotZ, Fin.sum_univ_four, Pi.sub_apply, hU] at hUp2
        norm_num at hUp2; linarith
      have hp1 : p 1 = 1 := by linarith
      have hRest : p 0 ^ 2 + p 2 ^ 2 + p 3 ^ 2 = 1 := by rw [hp1] at hSum1; linarith
      have hBnd : ∀ x : ℤ, x ^ 2 ≤ 1 → x = -1 ∨ x = 0 ∨ x = 1 := by
        intro x hx
        have hLo : -1 ≤ x := by nlinarith
        have hHi : x ≤ 1 := by nlinarith
        omega
      have hOctCoords : ∀ a c d : ℤ,
          (a = -1 ∨ a = 0 ∨ a = 1) → (c = -1 ∨ c = 0 ∨ c = 1) → (d = -1 ∨ d = 0 ∨ d = 1) →
          a ^ 2 + c ^ 2 + d ^ 2 = 1 →
          octPathVertex (octInvHash (vec4Hash ![a, 1, c, d])) = ![a, 1, c, d] := by
        intro a c d ha hc hd hR
        rcases ha with rfl | rfl | rfl <;> rcases hc with rfl | rfl | rfl <;>
          rcases hd with rfl | rfl | rfl <;>
          first | (exfalso; revert hR; decide) | decide
      have h0 := hBnd (p 0) (by nlinarith [sq_nonneg (p 2), sq_nonneg (p 3)])
      have h2 := hBnd (p 2) (by nlinarith [sq_nonneg (p 0), sq_nonneg (p 3)])
      have h3 := hBnd (p 3) (by nlinarith [sq_nonneg (p 0), sq_nonneg (p 2)])
      have hpEq : ![p 0, 1, p 2, p 3] = p := by
        funext μ; fin_cases μ <;> simp [hp1]
      refine ⟨octInvHash (vec4Hash ![p 0, 1, p 2, p 3]), ?_⟩
      rw [hOctCoords (p 0) (p 2) (p 3) h0 h2 h3 hRest, hpEq]
    · rintro ⟨j, rfl⟩
      fin_cases j <;> refine ⟨by unfold isD4 octPathVertex; norm_num,
        by simp [vecNormSqZ, vecDotZ, octPathVertex, Fin.sum_univ_four],
        by simp [vecNormSqZ, vecDotZ, octPathVertex, hU, Fin.sum_univ_four]⟩
  have hOctCentroid : ∀ μ : Fin 4,
      (∑ j : Fin 6, (octPathVertex j μ : ℝ)) / 6 = (canonCoarseU μ : ℝ) / 2 := by
    intro μ
    fin_cases μ <;>
      (simp [Fin.sum_univ_succ, octPathVertex, hU]; try norm_num)
  have hApexLeftInv : ∀ j : Fin 3, apexInvHash (vec4Hash (commonTentApex j)) = j := by
    intro j; fin_cases j <;> decide
  have hApexInj : Function.Injective commonTentApex := by
    intro i j hij
    have h1 := congr_arg (fun v => apexInvHash (vec4Hash v)) hij
    simpa only [hApexLeftInv] using h1
  have hApexIff : ∀ a : Fin 4 → ℤ,
      (isD4 a ∧ vecNormSqZ a = 2 ∧ vecNormSqZ (a - canonCoarseU) = 2 ∧ vecNormSqZ (a - canonCoarseW) = 2) ↔
        ∃ j : Fin 3, commonTentApex j = a := by
    intro a
    constructor
    · rintro ⟨haD4, ha2, haU, haW⟩
      have hUa : vecNormSqZ (canonCoarseU - a) = 2 := by
        simp only [vecNormSqZ, vecDotZ, Fin.sum_univ_four, Pi.sub_apply] at haU ⊢; linarith
      rcases (hOctIff a).mp ⟨haD4, ha2, hUa⟩ with ⟨j, rfl⟩
      fin_cases j
      · exact ⟨0, by funext μ; fin_cases μ <;> simp [commonTentApex, octPathVertex]⟩
      · exfalso; simp [vecNormSqZ, vecDotZ, octPathVertex, hW, Fin.sum_univ_four] at haW
      · exact ⟨1, by funext μ; fin_cases μ <;> simp [commonTentApex, octPathVertex]⟩
      · exfalso; simp [vecNormSqZ, vecDotZ, octPathVertex, hW, Fin.sum_univ_four] at haW
      · exact ⟨2, by funext μ; fin_cases μ <;> simp [commonTentApex, octPathVertex]⟩
      · exfalso; simp [vecNormSqZ, vecDotZ, octPathVertex, hW, Fin.sum_univ_four] at haW
    · rintro ⟨j, rfl⟩
      fin_cases j <;> refine ⟨by unfold isD4 commonTentApex; norm_num,
        by simp [vecNormSqZ, vecDotZ, commonTentApex, Fin.sum_univ_four],
        by simp [vecNormSqZ, vecDotZ, commonTentApex, hU, Fin.sum_univ_four],
        by simp [vecNormSqZ, vecDotZ, commonTentApex, hW, Fin.sum_univ_four]⟩
  have hTentCancel : ∀ (ω : (Fin 4 → ℤ) → (Fin 4 → ℤ) → ℝ), (∀ x y, ω y x = -ω x y) →
      orientedTriangleLoop ω 0 (commonTentApex 0) (commonTentApex 2) +
      orientedTriangleLoop ω canonCoarseU (commonTentApex 1) (commonTentApex 0) +
      orientedTriangleLoop ω canonCoarseW (commonTentApex 2) (commonTentApex 1) +
      orientedTriangleLoop ω (commonTentApex 0) (commonTentApex 1) (commonTentApex 2) =
        ω 0 (commonTentApex 0) + ω (commonTentApex 0) canonCoarseU +
        ω canonCoarseU (commonTentApex 1) + ω (commonTentApex 1) canonCoarseW +
        ω canonCoarseW (commonTentApex 2) + ω (commonTentApex 2) 0 := by
    intro ω hAlt
    unfold orientedTriangleLoop
    have h01 := hAlt (commonTentApex 0) (commonTentApex 1)
    have h12 := hAlt (commonTentApex 1) (commonTentApex 2)
    have h20 := hAlt (commonTentApex 2) (commonTentApex 0)
    linarith
  have hTentEdges :
      vecNormSqZ (commonTentApex 0) = 2 ∧ vecNormSqZ (commonTentApex 1) = 2 ∧ vecNormSqZ (commonTentApex 2) = 2 ∧
      vecNormSqZ (commonTentApex 1 - commonTentApex 0) = 2 ∧
      vecNormSqZ (commonTentApex 2 - commonTentApex 1) = 2 ∧
      vecNormSqZ (commonTentApex 0 - commonTentApex 2) = 2 ∧
      vecNormSqZ (canonCoarseU - commonTentApex 0) = 2 ∧
      vecNormSqZ (canonCoarseU - commonTentApex 1) = 2 ∧
      vecNormSqZ (canonCoarseW - commonTentApex 1) = 2 ∧
      vecNormSqZ (canonCoarseW - commonTentApex 2) = 2 := by
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
      simp [vecNormSqZ, vecDotZ, commonTentApex, hU, hW, Fin.sum_univ_four]
  exact ⟨hAreaScale, ⟨hU, hW, hCanonArea⟩, hNoHalf, hNoCoplanar,
    ⟨hOctInj, hOctIff, hOctCentroid⟩, ⟨hApexInj, hApexIff, hTentCancel, hTentEdges⟩⟩

private theorem two_step_coplanar_four_triangle_subdivision (u w : Fin 4 → ℤ)
    (hu : isD4 u) (hw : isD4 w)
    (hu2 : vecNormSqZ u = 2) (hw2 : vecNormSqZ w = 2) (huw2 : vecNormSqZ (u - w) = 2) :
    isD4 (u + w) ∧
    vecNormSqZ ((2 : ℤ) • u - u) = 2 ∧
    vecNormSqZ ((u + w) - (2 : ℤ) • u) = 2 ∧
    vecNormSqZ ((u + w) - u) = 2 ∧
    vecNormSqZ ((u + w) - w) = 2 ∧
    vecNormSqZ ((2 : ℤ) • w - (u + w)) = 2 ∧
    vecNormSqZ ((2 : ℤ) • w - w) = 2 ∧
    triangleAreaSq (fun μ => (((2 : ℤ) • u) μ : ℝ)) (fun μ => (((2 : ℤ) • w) μ : ℝ)) =
      16 * triangleAreaSq (fun μ => (u μ : ℝ)) (fun μ => (w μ : ℝ)) ∧
    Real.sqrt (triangleAreaSq (fun μ => (((2 : ℤ) • u) μ : ℝ)) (fun μ => (((2 : ℤ) • w) μ : ℝ))) =
      4 * Real.sqrt (triangleAreaSq (fun μ => (u μ : ℝ)) (fun μ => (w μ : ℝ))) ∧
    (∀ (ω : (Fin 4 → ℤ) → (Fin 4 → ℤ) → ℝ), (∀ x y, ω y x = -ω x y) →
      orientedTriangleLoop ω 0 u w +
      orientedTriangleLoop ω u ((2 : ℤ) • u) (u + w) +
      orientedTriangleLoop ω w (u + w) ((2 : ℤ) • w) +
      orientedTriangleLoop ω w u (u + w) =
        ω 0 u + ω u ((2 : ℤ) • u) + ω ((2 : ℤ) • u) (u + w) +
        ω (u + w) ((2 : ℤ) • w) + ω ((2 : ℤ) • w) w + ω w 0) := by
  have huwD4 : isD4 (u + w) := by
    rcases hu with ⟨ku, hku⟩
    rcases hw with ⟨kw, hkw⟩
    refine ⟨ku + kw, ?_⟩
    simp only [Pi.add_apply]
    linarith
  have he1 : (2 : ℤ) • u - u = u := by funext μ; simp; ring
  have he2 : (u + w) - (2 : ℤ) • u = -(u - w) := by funext μ; simp; ring
  have he3 : (u + w) - u = w := by funext μ; simp
  have he4 : (u + w) - w = u := by funext μ; simp
  have he5 : (2 : ℤ) • w - (u + w) = -(u - w) := by funext μ; simp; ring
  have he6 : (2 : ℤ) • w - w = w := by funext μ; simp; ring
  have hNegNorm : vecNormSqZ (-(u - w)) = 2 := by
    simp only [vecNormSqZ, vecDotZ, Fin.sum_univ_four, Pi.neg_apply, neg_mul_neg] at huw2 ⊢
    exact huw2
  have hAreaSq : triangleAreaSq (fun μ => (((2 : ℤ) • u) μ : ℝ)) (fun μ => (((2 : ℤ) • w) μ : ℝ)) =
      16 * triangleAreaSq (fun μ => (u μ : ℝ)) (fun μ => (w μ : ℝ)) := by
    unfold triangleAreaSq triangleAreaSqFour vecNormSqR vecDotR
    simp only [Fin.sum_univ_four, Pi.smul_apply, smul_eq_mul, Int.cast_mul, Int.cast_ofNat]
    ring
  have hAreaLin :
      Real.sqrt (triangleAreaSq (fun μ => (((2 : ℤ) • u) μ : ℝ)) (fun μ => (((2 : ℤ) • w) μ : ℝ))) =
        4 * Real.sqrt (triangleAreaSq (fun μ => (u μ : ℝ)) (fun μ => (w μ : ℝ))) := by
    rw [hAreaSq, Real.sqrt_mul (by norm_num)]
    have hSqrt16 : Real.sqrt (16 : ℝ) = 4 := by
      have : (16 : ℝ) = 4 ^ 2 := by norm_num
      rw [this, Real.sqrt_sq (by norm_num)]
    rw [hSqrt16]
  have hCancel : ∀ (ω : (Fin 4 → ℤ) → (Fin 4 → ℤ) → ℝ), (∀ x y, ω y x = -ω x y) →
      orientedTriangleLoop ω 0 u w +
      orientedTriangleLoop ω u ((2 : ℤ) • u) (u + w) +
      orientedTriangleLoop ω w (u + w) ((2 : ℤ) • w) +
      orientedTriangleLoop ω w u (u + w) =
        ω 0 u + ω u ((2 : ℤ) • u) + ω ((2 : ℤ) • u) (u + w) +
        ω (u + w) ((2 : ℤ) • w) + ω ((2 : ℤ) • w) w + ω w 0 := by
    intro ω hAlt
    unfold orientedTriangleLoop
    have h1 := hAlt u w
    have h2 := hAlt u (u + w)
    have h3 := hAlt w (u + w)
    linarith
  exact ⟨huwD4, by rw [he1]; exact hu2, by rw [he2]; exact hNegNorm, by rw [he3]; exact hw2,
    by rw [he4]; exact hu2, by rw [he5]; exact hNegNorm, by rw [he6]; exact hw2,
    hAreaSq, hAreaLin, hCancel⟩

/--
Scope: Formalizes all-scale spherical 5-design rotational isotropy on the Hurwitz `π = 1 + i`
`D₄` tower (exact vanishing of all odd moments `2 m + 1`, exact 2nd-moment isotropy
`2^k · 12 · ‖p‖²`, and exact 4th-moment isotropy `2^(2k) · 12 · (‖p‖²)²` for every `k : ℕ` and
every `p : Fin 4 → ℝ`), proves exact Hausdorff dimension `log 4 / log √2 = 4` and 4D conformal
plaquette action weight invariance `(λ⁴ N_coarse) · a² / (N_coarse · (λ² a)²) = 1` (specifically
`4 · 1² / (1 · 2²) = 1`), and proves the exact 1-step non-coplanar octahedral versus 2-step
coplanar triangle subdivision theorem: `A_△(0, M_π a, M_π b)² = 4 A_△(0, a, b)²` universally,
canonical coarse triangle `(0, U₀, W₀)` has `U₀ = (0, 2, 0, 0)` and `W₀ = (1, 1, 1, 1)` with no
fine `D₄` half-vector `v = U₀ / 2` and zero non-vertex coplanar fine `D₄` points anywhere in
`(0, U₀, W₀)`, exactly `6` fine `D₄` octahedral 2-step paths `0 → p_j → U₀` with centroid `U₀ / 2`,
exactly `3` common fine `D₄` apexes forming a 4-triangle fine equilateral spanning tent (all 10 fine
`D₄` edge norms equal to `2`, including the 3 internal central-triangle edges) with exact algebraic
boundary cancellation, and universal 2-step `2 D₄` coplanar 4-triangle subdivision with exact
area ratio `4` and exact oriented boundary cancellation.

Does not prove: Non-Abelian plaquette-averaged Wilson loop blocking weights beyond the Abelian
oriented 2-chain Stokes boundary identity.
-/
theorem thm_fhd4_all_scale_5design_isotropy_conformal_weight_and_octahedral_subdivision :
    -- (1) All-scale spherical 5-design isotropy across every fractal scale k ∈ ℕ
    ((∀ (k : ℕ) (p : Fin 4 → ℝ) (m : ℕ),
       (∑ i : Fin 24, (vecDotR ((hurwitzPiMatR ^ k).mulVec (d4RootR i)) p) ^ (2 * m + 1)) = 0) ∧
     (∀ (k : ℕ) (p : Fin 4 → ℝ),
       (∑ i : Fin 24, (vecDotR ((hurwitzPiMatR ^ k).mulVec (d4RootR i)) p) ^ 2) =
         (2 : ℝ) ^ k * 12 * vecNormSqR p) ∧
     (∀ (k : ℕ) (p : Fin 4 → ℝ),
       (∑ i : Fin 24, (vecDotR ((hurwitzPiMatR ^ k).mulVec (d4RootR i)) p) ^ 4) =
         (2 : ℝ) ^ (2 * k) * 12 * (vecNormSqR p) ^ 2)) ∧
    -- (2) Exact Hausdorff dimension d_H = 4 and 4D conformal action weight invariance
    (Real.log 4 / Real.log (Real.sqrt 2) = 4 ∧
     (∀ lam nCoarse aFine : ℝ, 0 < lam → 0 < nCoarse → 0 < aFine →
       conformalActionWeight (lam ^ 4 * nCoarse) aFine nCoarse (lam ^ 2 * aFine) = 1) ∧
     conformalActionWeight 4 1 1 2 = 1) ∧
    -- (3) Exact 1-step non-coplanar octahedral edge blocking and 4-triangle spanning tent
    ((∀ a b : Fin 4 → ℝ,
       triangleAreaSq (hurwitzPiMatR.mulVec a) (hurwitzPiMatR.mulVec b) = 4 * triangleAreaSq a b) ∧
     canonCoarseU = ![0, 2, 0, 0] ∧
     canonCoarseW = ![1, 1, 1, 1] ∧
     triangleAreaSq (fun μ => (canonCoarseU μ : ℝ)) (fun μ => (canonCoarseW μ : ℝ)) =
       4 * triangleAreaSq (fun μ => (canonFineU μ : ℝ)) (fun μ => (canonFineW μ : ℝ)) ∧
     (¬ ∃ v : Fin 4 → ℤ, isD4 v ∧ (2 : ℤ) • v = canonCoarseU) ∧
     (∀ (p : Fin 4 → ℤ) (α β : ℝ), isD4 p → 0 ≤ α → 0 ≤ β → α + β ≤ 1 →
       (∀ μ : Fin 4, (p μ : ℝ) = α * (canonCoarseU μ : ℝ) + β * (canonCoarseW μ : ℝ)) →
       p = 0 ∨ p = canonCoarseU ∨ p = canonCoarseW) ∧
     Function.Injective octPathVertex ∧
     (∀ p : Fin 4 → ℤ,
       (isD4 p ∧ vecNormSqZ p = 2 ∧ vecNormSqZ (canonCoarseU - p) = 2) ↔
         ∃ j : Fin 6, octPathVertex j = p) ∧
     (∀ μ : Fin 4, (∑ j : Fin 6, (octPathVertex j μ : ℝ)) / 6 = (canonCoarseU μ : ℝ) / 2) ∧
     Function.Injective commonTentApex ∧
     (∀ a : Fin 4 → ℤ,
       (isD4 a ∧ vecNormSqZ a = 2 ∧ vecNormSqZ (a - canonCoarseU) = 2 ∧ vecNormSqZ (a - canonCoarseW) = 2) ↔
         ∃ j : Fin 3, commonTentApex j = a) ∧
     (∀ (ω : (Fin 4 → ℤ) → (Fin 4 → ℤ) → ℝ), (∀ x y, ω y x = -ω x y) →
       orientedTriangleLoop ω 0 (commonTentApex 0) (commonTentApex 2) +
       orientedTriangleLoop ω canonCoarseU (commonTentApex 1) (commonTentApex 0) +
       orientedTriangleLoop ω canonCoarseW (commonTentApex 2) (commonTentApex 1) +
       orientedTriangleLoop ω (commonTentApex 0) (commonTentApex 1) (commonTentApex 2) =
         ω 0 (commonTentApex 0) + ω (commonTentApex 0) canonCoarseU +
         ω canonCoarseU (commonTentApex 1) + ω (commonTentApex 1) canonCoarseW +
         ω canonCoarseW (commonTentApex 2) + ω (commonTentApex 2) 0) ∧
     (vecNormSqZ (commonTentApex 0) = 2 ∧
      vecNormSqZ (commonTentApex 1) = 2 ∧
      vecNormSqZ (commonTentApex 2) = 2 ∧
      vecNormSqZ (commonTentApex 1 - commonTentApex 0) = 2 ∧
      vecNormSqZ (commonTentApex 2 - commonTentApex 1) = 2 ∧
      vecNormSqZ (commonTentApex 0 - commonTentApex 2) = 2 ∧
      vecNormSqZ (canonCoarseU - commonTentApex 0) = 2 ∧
      vecNormSqZ (canonCoarseU - commonTentApex 1) = 2 ∧
      vecNormSqZ (canonCoarseW - commonTentApex 1) = 2 ∧
      vecNormSqZ (canonCoarseW - commonTentApex 2) = 2)) ∧
    -- (4) Universal 2-step coplanar 4-triangle subdivision on π² D₄ = 2 D₄
    (∀ u w : Fin 4 → ℤ, isD4 u → isD4 w →
      vecNormSqZ u = 2 → vecNormSqZ w = 2 → vecNormSqZ (u - w) = 2 →
      isD4 (u + w) ∧
      vecNormSqZ ((2 : ℤ) • u - u) = 2 ∧
      vecNormSqZ ((u + w) - (2 : ℤ) • u) = 2 ∧
      vecNormSqZ ((u + w) - u) = 2 ∧
      vecNormSqZ ((u + w) - w) = 2 ∧
      vecNormSqZ ((2 : ℤ) • w - (u + w)) = 2 ∧
      vecNormSqZ ((2 : ℤ) • w - w) = 2 ∧
      Real.sqrt (triangleAreaSq (fun μ => (((2 : ℤ) • u) μ : ℝ)) (fun μ => (((2 : ℤ) • w) μ : ℝ))) =
        4 * Real.sqrt (triangleAreaSq (fun μ => (u μ : ℝ)) (fun μ => (w μ : ℝ))) ∧
      (∀ (ω : (Fin 4 → ℤ) → (Fin 4 → ℤ) → ℝ), (∀ x y, ω y x = -ω x y) →
        orientedTriangleLoop ω 0 u w +
        orientedTriangleLoop ω u ((2 : ℤ) • u) (u + w) +
        orientedTriangleLoop ω w (u + w) ((2 : ℤ) • w) +
        orientedTriangleLoop ω w u (u + w) =
          ω 0 u + ω u ((2 : ℤ) • u) + ω ((2 : ℤ) • u) (u + w) +
          ω (u + w) ((2 : ℤ) • w) + ω ((2 : ℤ) • w) w + ω w 0)) := by
  refine ⟨⟨fun k p m => (hurwitz_all_scale_5design_isotropy k p).1 m,
      fun k p => (hurwitz_all_scale_5design_isotropy k p).2.1,
      fun k p => (hurwitz_all_scale_5design_isotropy k p).2.2⟩,
    hausdorff_dim_and_conformal_weight,
    ⟨triangle_area_scaling_and_octahedral_subdivision.1,
      triangle_area_scaling_and_octahedral_subdivision.2.1.1,
      triangle_area_scaling_and_octahedral_subdivision.2.1.2.1,
      triangle_area_scaling_and_octahedral_subdivision.2.1.2.2,
      triangle_area_scaling_and_octahedral_subdivision.2.2.1,
      triangle_area_scaling_and_octahedral_subdivision.2.2.2.1,
      triangle_area_scaling_and_octahedral_subdivision.2.2.2.2.1.1,
      triangle_area_scaling_and_octahedral_subdivision.2.2.2.2.1.2.1,
      triangle_area_scaling_and_octahedral_subdivision.2.2.2.2.1.2.2,
      triangle_area_scaling_and_octahedral_subdivision.2.2.2.2.2.1,
      triangle_area_scaling_and_octahedral_subdivision.2.2.2.2.2.2.1,
      triangle_area_scaling_and_octahedral_subdivision.2.2.2.2.2.2.2.1,
      triangle_area_scaling_and_octahedral_subdivision.2.2.2.2.2.2.2.2⟩,
    fun u w hu hw hu2 hw2 huw2 =>
      let h := two_step_coplanar_four_triangle_subdivision u w hu hw hu2 hw2 huw2
      ⟨h.1, h.2.1, h.2.2.1, h.2.2.2.1, h.2.2.2.2.1, h.2.2.2.2.2.1, h.2.2.2.2.2.2.1,
        h.2.2.2.2.2.2.2.2.1, h.2.2.2.2.2.2.2.2.2⟩⟩

/-! ## Section 3: Exact `SU(3)` Casimir, Leading Analytical Migdal-Kadanoff Overshoot, and Branching 5D Hyperbolic RG Scaling -/

/-- Exact quadratic Casimir `C_2(p, q) = (p² + q² + p q + 3 p + 3 q) / 3` of the `SU(3)` irrep `(p, q)`. -/
def su3CasimirC2 (p q : ℕ) : ℝ :=
  ((p : ℝ) ^ 2 + (q : ℝ) ^ 2 + (p : ℝ) * (q : ℝ) + 3 * (p : ℝ) + 3 * (q : ℝ)) / 3

/-- Leading weak-coupling `SU(3)` Wilson character ratio `1 - (3 / β) C_2(p, q)`. -/
def su3WeakCharRatio (p q : ℕ) (β : ℝ) : ℝ :=
  1 - (3 / β) * su3CasimirC2 p q

/-- Leading weak-coupling (`O(β⁰)`) analytical `SU(3)` heat-kernel Migdal-Kadanoff recursion
    `β'(β) = (b_bond / b_area) β - (3 / 4) (b_bond - 1)`. -/
def mkBetaNext (bArea bBond β : ℝ) : ℝ :=
  (bBond / bArea) * β - (3 / 4) * (bBond - 1)

/-- Single-step leading weak-coupling analytical Migdal-Kadanoff coupling shift `Δβ = β'(β) - β`. -/
def mkDeltaBeta (bArea bBond β : ℝ) : ℝ :=
  mkBetaNext bArea bBond β - β

/-- 4D per-log-scale leading weak-coupling analytical Migdal-Kadanoff slope magnitude
    `|Δβ| / ln λ = (3 / 4) (λ² - 1) / ln λ`. -/
def mkSlope4D (lam : ℝ) : ℝ :=
  ((3 / 4) * (lam ^ 2 - 1)) / Real.log lam

/-- Continuum 4D pure `SU(3)` one-loop beta-function coefficient `b_0^{YM} = 11 / (16 π²)`. -/
def continuumSu3B0 : ℝ :=
  11 / (16 * Real.pi ^ 2)

/-- Continuum 4D `SU(3)` slope magnitude `|dβ_{ℤ⁴} / d ln λ| = 12 b_0^{YM} = 33 / (4 π²)` under the
    standard `ℤ⁴` Wilson coupling normalization `β = 6 / g²` (matching `b_0^{MK} / b_0^{YM}`). -/
def continuumSu3SlopeZ4 : ℝ :=
  12 * continuumSu3B0

/-- Exact `λ → 1⁺` limit `(3 / 4) · 2 = 3 / 2` of the leading weak-coupling analytical MK slope. -/
def mkContinuumLimitSlope : ℝ :=
  (3 / 4) * 2

/-- Leading weak-coupling (`O(β⁰)`) analytical heat-kernel MK fixed point
    `β_*(B_hyp, b_area) = (3 / 4) b_area (B_hyp - 1) / (B_hyp - b_area)` for `B_hyp > b_area > 1`. -/
def mkBranchingBetaStar (bHyp bArea : ℝ) : ℝ :=
  (3 / 4) * bArea * (bHyp - 1) / (bHyp - bArea)

/-- Leading strong-coupling (`a_{1,0} ≈ β / 18`, single fundamental character) analytical MK
    approximation `β' = 18 B_hyp (β / 18)^{b_area}`, physically asymptotic only in the
    large-branching small-`β_c` regime (`B_hyp ≫ b_area`, `β_c ≪ 18`). -/
def mkStrongCouplingNext (bArea bHyp β : ℝ) : ℝ :=
  18 * bHyp * (β / 18) ^ bArea

/-- Critical coupling `β_c(B_hyp, b_area) = 18 B_hyp^(-1 / (b_area - 1))` of the leading
    strong-coupling (`a_{1,0} ≈ β / 18`, single fundamental character) analytical MK
    approximation (physically asymptotic only in the large-branching regime `B_hyp ≫ b_area`,
    `β_c ≪ 18`). -/
def mkStrongCouplingBetaC (bHyp bArea : ℝ) : ℝ :=
  18 * bHyp ^ (-(1 / (bArea - 1)))

/-- Correlation-length critical exponent `ν = ln λ / ln y₁`. -/
def corrLengthExponent (lam y1 : ℝ) : ℝ :=
  Real.log lam / Real.log y1

/-- External geometric input constant `B_hyp = 1,617 / 110 = 147 / 10` for the `{3, 3, 3, 4, 3}`
    outer-shell bulk-graph branching ratio (taken from the outer-shell bulk-graph growth analysis
    and not derived from `{3, 3, 3, 4, 3}` honeycomb geometry inside this Lean module). -/
def hyperbolic33343Branching : ℝ :=
  1617 / 110

/-- External geometric input constant `B_flat = 2 √2` for the flat 5D fractal `D₄` bond-moving
    multiplicity (taken from the geometric growth comparison and not derived from lattice
    geometry inside this Lean module). -/
def flat5DD4Branching : ℝ :=
  2 * Real.sqrt 2

private theorem su3_casimir_and_weak_ratio :
    su3CasimirC2 1 0 = 4 / 3 ∧
    su3CasimirC2 0 1 = 4 / 3 ∧
    su3CasimirC2 1 1 = 3 ∧
    (∀ p q : ℕ, su3CasimirC2 p q = su3CasimirC2 q p) ∧
    (∀ β : ℝ, su3WeakCharRatio 1 0 β = 1 - 4 / β) := by
  refine ⟨by unfold su3CasimirC2; norm_num, by unfold su3CasimirC2; norm_num,
    by unfold su3CasimirC2; norm_num, ?_, ?_⟩
  · intro p q; unfold su3CasimirC2; ring
  · intro β; unfold su3WeakCharRatio su3CasimirC2; ring

private theorem mk_4d_asymptotic_freedom_and_overshoot :
    (∀ lam β : ℝ, 1 < lam →
      mkDeltaBeta (lam ^ 2) (lam ^ 2) β = -(3 / 4) * (lam ^ 2 - 1) ∧
      mkDeltaBeta (lam ^ 2) (lam ^ 2) β < 0) ∧
    mkSlope4D (Real.sqrt 2) = 3 / (2 * Real.log 2) ∧
    mkSlope4D 2 = 9 / (4 * Real.log 2) ∧
    mkSlope4D 2 / mkSlope4D (Real.sqrt 2) = 3 / 2 ∧
    (((2 : ℝ) ^ 2 - 1) / Real.log 2) / (((Real.sqrt 2) ^ 2 - 1) / Real.log (Real.sqrt 2)) = 3 / 2 ∧
    (∀ lam : ℝ, 1 < lam → mkContinuumLimitSlope < mkSlope4D lam) ∧
    Filter.Tendsto mkSlope4D (nhdsWithin 1 (Set.Ioi 1)) (nhds mkContinuumLimitSlope) ∧
    continuumSu3SlopeZ4 = 33 / (4 * Real.pi ^ 2) ∧
    mkContinuumLimitSlope / continuumSu3SlopeZ4 = 2 * Real.pi ^ 2 / 11 ∧
    (179 / 100 : ℝ) < 2 * Real.pi ^ 2 / 11 ∧
    2 * Real.pi ^ 2 / 11 < (180 / 100 : ℝ) := by
  have hLog2Pos : 0 < Real.log 2 := Real.log_pos (by norm_num)
  have hLog2Ne : Real.log 2 ≠ 0 := ne_of_gt hLog2Pos
  have hSqrt2Sq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have h4D : ∀ lam β : ℝ, 1 < lam →
      mkDeltaBeta (lam ^ 2) (lam ^ 2) β = -(3 / 4) * (lam ^ 2 - 1) ∧
      mkDeltaBeta (lam ^ 2) (lam ^ 2) β < 0 := by
    intro lam β hlam
    have hLamSqPos : 0 < lam ^ 2 := by positivity
    have hLamSqNe : lam ^ 2 ≠ 0 := ne_of_gt hLamSqPos
    have hEq : mkDeltaBeta (lam ^ 2) (lam ^ 2) β = -(3 / 4) * (lam ^ 2 - 1) := by
      unfold mkDeltaBeta mkBetaNext
      rw [div_self hLamSqNe]
      ring
    have hGt1 : 1 < lam ^ 2 := by nlinarith
    exact ⟨hEq, by rw [hEq]; nlinarith⟩
  have hSlopeD4 : mkSlope4D (Real.sqrt 2) = 3 / (2 * Real.log 2) := by
    unfold mkSlope4D
    rw [hSqrt2Sq, Real.log_sqrt (by norm_num)]
    field_simp [hLog2Ne]
    ring
  have hSlopeZ4 : mkSlope4D 2 = 9 / (4 * Real.log 2) := by
    unfold mkSlope4D
    field_simp [hLog2Ne]
    ring
  have hRatio : mkSlope4D 2 / mkSlope4D (Real.sqrt 2) = 3 / 2 := by
    rw [hSlopeZ4, hSlopeD4]
    field_simp [hLog2Ne]
    ring
  have hRawRatio :
      (((2 : ℝ) ^ 2 - 1) / Real.log 2) / (((Real.sqrt 2) ^ 2 - 1) / Real.log (Real.sqrt 2)) = 3 / 2 := by
    rw [hSqrt2Sq, Real.log_sqrt (by norm_num)]
    field_simp [hLog2Ne]
    ring
  have hStrictAbove : ∀ lam : ℝ, 1 < lam → mkContinuumLimitSlope < mkSlope4D lam := by
    intro lam hlam
    have hLogPos : 0 < Real.log lam := Real.log_pos hlam
    have hLamSqPos : 0 < lam ^ 2 := by positivity
    have hLamSqNe : lam ^ 2 ≠ 1 := by nlinarith
    have hLogLt : Real.log (lam ^ 2) < lam ^ 2 - 1 :=
      Real.log_lt_sub_one_of_pos hLamSqPos hLamSqNe
    have hLogPow : Real.log (lam ^ 2) = 2 * Real.log lam := by
      rw [Real.log_pow]; norm_num
    unfold mkContinuumLimitSlope mkSlope4D
    rw [lt_div_iff₀ hLogPos]
    linarith [hLogLt, hLogPow]
  have hTendsto : Filter.Tendsto mkSlope4D (nhdsWithin 1 (Set.Ioi 1)) (nhds mkContinuumLimitSlope) := by
    have hDerivLog : HasDerivAt Real.log 1 1 := by
      simpa using Real.hasDerivAt_log (by norm_num : (1 : ℝ) ≠ 0)
    have hSlopeLog : Filter.Tendsto (fun x : ℝ => Real.log x / (x - 1))
        (nhdsWithin 1 (Set.Ioi 1)) (nhds 1) := by
      have h1 := hasDerivAt_iff_tendsto_slope.mp hDerivLog
      have h2 : Filter.Tendsto (slope Real.log 1) (nhdsWithin 1 (Set.Ioi 1)) (nhds 1) :=
        h1.mono_left (nhdsWithin_mono 1 fun x hx => ne_of_gt hx)
      refine h2.congr' ?_
      filter_upwards [self_mem_nhdsWithin] with x hx
      simp [slope_def_field, Real.log_one]
    have hNum : Filter.Tendsto (fun x : ℝ => (3 / 4 : ℝ) * (x + 1))
        (nhdsWithin 1 (Set.Ioi 1)) (nhds mkContinuumLimitSlope) := by
      have hCont : Continuous (fun x : ℝ => (3 / 4 : ℝ) * (x + 1)) := by fun_prop
      have hAt : Filter.Tendsto (fun x : ℝ => (3 / 4 : ℝ) * (x + 1)) (nhds 1)
          (nhds ((3 / 4 : ℝ) * (1 + 1))) := hCont.continuousAt
      have hEq : (3 / 4 : ℝ) * (1 + 1) = mkContinuumLimitSlope := by
        unfold mkContinuumLimitSlope; ring
      rw [hEq] at hAt
      exact hAt.mono_left nhdsWithin_le_nhds
    have hDiv := hNum.div hSlopeLog (by norm_num : (1 : ℝ) ≠ 0)
    rw [div_one] at hDiv
    refine hDiv.congr' ?_
    filter_upwards [self_mem_nhdsWithin] with x hx
    have hSubNe : x - 1 ≠ 0 := sub_ne_zero.mpr (ne_of_gt hx)
    have hLogNe : Real.log x ≠ 0 := ne_of_gt (Real.log_pos hx)
    simp only [Pi.div_apply, mkSlope4D]
    field_simp [hSubNe, hLogNe]
    ring
  have hContSlope : continuumSu3SlopeZ4 = 33 / (4 * Real.pi ^ 2) := by
    unfold continuumSu3SlopeZ4 continuumSu3B0
    have hPiNe : Real.pi ≠ 0 := Real.pi_ne_zero
    field_simp [hPiNe]
    ring
  have hOvershoot : mkContinuumLimitSlope / continuumSu3SlopeZ4 = 2 * Real.pi ^ 2 / 11 := by
    rw [hContSlope]
    unfold mkContinuumLimitSlope
    have hPiNe : Real.pi ≠ 0 := Real.pi_ne_zero
    field_simp [hPiNe]
    ring
  have hPiLo : (3.1415 : ℝ) < Real.pi := Real.pi_gt_d4
  have hPiHi : Real.pi < (3.1416 : ℝ) := Real.pi_lt_d4
  have hBndLo : (179 / 100 : ℝ) < 2 * Real.pi ^ 2 / 11 := by nlinarith
  have hBndHi : 2 * Real.pi ^ 2 / 11 < (180 / 100 : ℝ) := by nlinarith
  exact ⟨h4D, hSlopeD4, hSlopeZ4, hRatio, hRawRatio, hStrictAbove, hTendsto,
    hContSlope, hOvershoot, hBndLo, hBndHi⟩

private theorem mk_branching_5d_widening_and_mean_field :
    (∀ bHyp bArea β : ℝ, 1 < bArea → bArea < bHyp →
      (mkBetaNext bArea bHyp β = β ↔ β = mkBranchingBetaStar bHyp bArea) ∧
      0 < mkBranchingBetaStar bHyp bArea ∧
      mkBetaNext bArea bHyp β - mkBranchingBetaStar bHyp bArea =
        (bHyp / bArea) * (β - mkBranchingBetaStar bHyp bArea)) ∧
    (∀ bHyp1 bHyp2 bArea : ℝ, 1 < bArea → bArea < bHyp1 → bHyp1 < bHyp2 →
      mkBranchingBetaStar bHyp2 bArea < mkBranchingBetaStar bHyp1 bArea ∧
      3 / mkBranchingBetaStar bHyp1 bArea < 3 / mkBranchingBetaStar bHyp2 bArea) ∧
    (∀ bHyp bArea : ℝ, 1 < bArea → 0 < bHyp →
      0 < mkStrongCouplingBetaC bHyp bArea ∧
      mkStrongCouplingNext bArea bHyp (mkStrongCouplingBetaC bHyp bArea) =
        mkStrongCouplingBetaC bHyp bArea ∧
      HasDerivAt (mkStrongCouplingNext bArea bHyp) bArea (mkStrongCouplingBetaC bHyp bArea)) ∧
    (∀ bHyp1 bHyp2 bArea : ℝ, 1 < bArea → 0 < bHyp1 → bHyp1 < bHyp2 →
      mkStrongCouplingBetaC bHyp2 bArea < mkStrongCouplingBetaC bHyp1 bArea) ∧
    (∀ lam : ℝ, 1 < lam → corrLengthExponent lam (lam ^ 2) = 1 / 2) ∧
    (hyperbolic33343Branching = 147 / 10 ∧
     mkBranchingBetaStar hyperbolic33343Branching 2 = 411 / 254 ∧
     mkBranchingBetaStar flat5DD4Branching 2 = (3 / 4) * (3 + Real.sqrt 2) ∧
     mkBranchingBetaStar hyperbolic33343Branching 2 < mkBranchingBetaStar flat5DD4Branching 2 ∧
     mkBranchingBetaStar flat5DD4Branching 2 / mkBranchingBetaStar hyperbolic33343Branching 2 =
       (127 / 274) * (3 + Real.sqrt 2) ∧
     (204 / 100 : ℝ) <
       mkBranchingBetaStar flat5DD4Branching 2 / mkBranchingBetaStar hyperbolic33343Branching 2 ∧
     mkBranchingBetaStar flat5DD4Branching 2 / mkBranchingBetaStar hyperbolic33343Branching 2 <
       (205 / 100 : ℝ) ∧
     mkStrongCouplingBetaC hyperbolic33343Branching 2 = 60 / 49 ∧
     mkStrongCouplingBetaC flat5DD4Branching 2 = 9 / Real.sqrt 2 ∧
     mkStrongCouplingBetaC hyperbolic33343Branching 2 < mkStrongCouplingBetaC flat5DD4Branching 2 ∧
     mkStrongCouplingBetaC flat5DD4Branching 2 / mkStrongCouplingBetaC hyperbolic33343Branching 2 =
       147 / (20 * Real.sqrt 2) ∧
     (519 / 100 : ℝ) <
       mkStrongCouplingBetaC flat5DD4Branching 2 / mkStrongCouplingBetaC hyperbolic33343Branching 2 ∧
     mkStrongCouplingBetaC flat5DD4Branching 2 / mkStrongCouplingBetaC hyperbolic33343Branching 2 <
       (520 / 100 : ℝ)) := by
  have hFP : ∀ bHyp bArea β : ℝ, 1 < bArea → bArea < bHyp →
      (mkBetaNext bArea bHyp β = β ↔ β = mkBranchingBetaStar bHyp bArea) ∧
      0 < mkBranchingBetaStar bHyp bArea ∧
      mkBetaNext bArea bHyp β - mkBranchingBetaStar bHyp bArea =
        (bHyp / bArea) * (β - mkBranchingBetaStar bHyp bArea) := by
    intro bHyp bArea β hbA hbH
    have hAreaPos : 0 < bArea := by linarith
    have hAreaNe : bArea ≠ 0 := ne_of_gt hAreaPos
    have hDiffPos : 0 < bHyp - bArea := by linarith
    have hDiffNe : bHyp - bArea ≠ 0 := ne_of_gt hDiffPos
    have hStarPos : 0 < mkBranchingBetaStar bHyp bArea := by
      unfold mkBranchingBetaStar
      have hNum : 0 < (3 / 4 : ℝ) * bArea * (bHyp - 1) := by nlinarith
      exact div_pos hNum hDiffPos
    have hLin : mkBetaNext bArea bHyp β - mkBranchingBetaStar bHyp bArea =
        (bHyp / bArea) * (β - mkBranchingBetaStar bHyp bArea) := by
      unfold mkBetaNext mkBranchingBetaStar
      field_simp [hAreaNe, hDiffNe]
      ring
    have hIff : mkBetaNext bArea bHyp β = β ↔ β = mkBranchingBetaStar bHyp bArea := by
      constructor
      · intro hEq
        have hSub : ((bHyp - bArea) / bArea) * (β - mkBranchingBetaStar bHyp bArea) = 0 := by
          have : (bHyp / bArea - 1) * (β - mkBranchingBetaStar bHyp bArea) = 0 := by linarith [hLin, hEq]
          have hFac : bHyp / bArea - 1 = (bHyp - bArea) / bArea := by field_simp [hAreaNe]
          rwa [hFac] at this
        have hFacNe : (bHyp - bArea) / bArea ≠ 0 := div_ne_zero hDiffNe hAreaNe
        have hZero := (mul_eq_zero.mp hSub).resolve_left hFacNe
        linarith
      · intro hEq
        rw [hEq] at hLin ⊢
        linarith
    exact ⟨hIff, hStarPos, hLin⟩
  have hMonoHK : ∀ bHyp1 bHyp2 bArea : ℝ, 1 < bArea → bArea < bHyp1 → bHyp1 < bHyp2 →
      mkBranchingBetaStar bHyp2 bArea < mkBranchingBetaStar bHyp1 bArea ∧
      3 / mkBranchingBetaStar bHyp1 bArea < 3 / mkBranchingBetaStar bHyp2 bArea := by
    intro bHyp1 bHyp2 bArea hbA hb1 hb12
    have hPos1 : 0 < bHyp1 - bArea := by linarith
    have hAreaPos : 0 < bArea := by linarith
    have hDecomp : ∀ x : ℝ, bArea < x →
        mkBranchingBetaStar x bArea = (3 / 4) * bArea * (1 + (bArea - 1) / (x - bArea)) := by
      intro x hx
      have hxNe : x - bArea ≠ 0 := ne_of_gt (by linarith)
      unfold mkBranchingBetaStar
      field_simp [hxNe]
      ring
    have hLt : mkBranchingBetaStar bHyp2 bArea < mkBranchingBetaStar bHyp1 bArea := by
      rw [hDecomp bHyp2 (by linarith), hDecomp bHyp1 hb1]
      have hDivLt : (bArea - 1) / (bHyp2 - bArea) < (bArea - 1) / (bHyp1 - bArea) :=
        div_lt_div_of_pos_left (by linarith) hPos1 (by linarith)
      nlinarith
    have hStar2Pos : 0 < mkBranchingBetaStar bHyp2 bArea := (hFP bHyp2 bArea 0 hbA (by linarith)).2.1
    have hCoulomb : 3 / mkBranchingBetaStar bHyp1 bArea < 3 / mkBranchingBetaStar bHyp2 bArea :=
      div_lt_div_of_pos_left (by norm_num) hStar2Pos hLt
    exact ⟨hLt, hCoulomb⟩
  have hStrong : ∀ bHyp bArea : ℝ, 1 < bArea → 0 < bHyp →
      0 < mkStrongCouplingBetaC bHyp bArea ∧
      mkStrongCouplingNext bArea bHyp (mkStrongCouplingBetaC bHyp bArea) =
        mkStrongCouplingBetaC bHyp bArea ∧
      HasDerivAt (mkStrongCouplingNext bArea bHyp) bArea (mkStrongCouplingBetaC bHyp bArea) := by
    intro bHyp bArea hbA hbH
    have hSubNe : bArea - 1 ≠ 0 := ne_of_gt (by linarith)
    have hPowPos : 0 < bHyp ^ (-(1 / (bArea - 1))) := Real.rpow_pos_of_pos hbH _
    have hBetaPos : 0 < mkStrongCouplingBetaC bHyp bArea := by
      unfold mkStrongCouplingBetaC; positivity
    have hBetaDiv : mkStrongCouplingBetaC bHyp bArea / 18 = bHyp ^ (-(1 / (bArea - 1))) := by
      unfold mkStrongCouplingBetaC; ring
    have hFixed : mkStrongCouplingNext bArea bHyp (mkStrongCouplingBetaC bHyp bArea) =
        mkStrongCouplingBetaC bHyp bArea := by
      unfold mkStrongCouplingNext
      rw [hBetaDiv, ← Real.rpow_mul (le_of_lt hbH)]
      have hMul : bHyp * bHyp ^ (-(1 / (bArea - 1)) * bArea) = bHyp ^ (-(1 / (bArea - 1))) := by
        calc bHyp * bHyp ^ (-(1 / (bArea - 1)) * bArea)
            = bHyp ^ (1 : ℝ) * bHyp ^ (-(1 / (bArea - 1)) * bArea) := by rw [Real.rpow_one]
          _ = bHyp ^ (1 + -(1 / (bArea - 1)) * bArea) := by rw [← Real.rpow_add hbH]
          _ = bHyp ^ (-(1 / (bArea - 1))) := by congr 1; field_simp [hSubNe]; ring
      calc 18 * bHyp * bHyp ^ (-(1 / (bArea - 1)) * bArea)
          = 18 * (bHyp * bHyp ^ (-(1 / (bArea - 1)) * bArea)) := by ring
        _ = 18 * bHyp ^ (-(1 / (bArea - 1))) := by rw [hMul]
        _ = mkStrongCouplingBetaC bHyp bArea := rfl
    have hDeriv : HasDerivAt (mkStrongCouplingNext bArea bHyp) bArea (mkStrongCouplingBetaC bHyp bArea) := by
      have hInner : HasDerivAt (fun β : ℝ => β / 18) (1 / 18) (mkStrongCouplingBetaC bHyp bArea) := by
        simpa using (hasDerivAt_id (mkStrongCouplingBetaC bHyp bArea)).div_const (18 : ℝ)
      have hPowDeriv : HasDerivAt (fun x : ℝ => x ^ bArea)
          (bArea * (mkStrongCouplingBetaC bHyp bArea / 18) ^ (bArea - 1))
          (mkStrongCouplingBetaC bHyp bArea / 18) :=
        Real.hasDerivAt_rpow_const (Or.inl (ne_of_gt (by rw [hBetaDiv]; exact hPowPos)))
      have hComp := (hPowDeriv.comp (mkStrongCouplingBetaC bHyp bArea) hInner).const_mul (18 * bHyp)
      have hVal : (18 * bHyp) * (bArea * (mkStrongCouplingBetaC bHyp bArea / 18) ^ (bArea - 1) * (1 / 18)) =
          bArea := by
        rw [hBetaDiv, ← Real.rpow_mul (le_of_lt hbH)]
        have hExp : -(1 / (bArea - 1)) * (bArea - 1) = -1 := by
          field_simp [hSubNe]
        rw [hExp, Real.rpow_neg_one]
        have hbNe : bHyp ≠ 0 := ne_of_gt hbH
        field_simp [hbNe]
      have hComp' : HasDerivAt (mkStrongCouplingNext bArea bHyp)
          ((18 * bHyp) * (bArea * (mkStrongCouplingBetaC bHyp bArea / 18) ^ (bArea - 1) * (1 / 18)))
          (mkStrongCouplingBetaC bHyp bArea) := hComp
      rwa [hVal] at hComp'
    exact ⟨hBetaPos, hFixed, hDeriv⟩
  have hMonoStrong : ∀ bHyp1 bHyp2 bArea : ℝ, 1 < bArea → 0 < bHyp1 → bHyp1 < bHyp2 →
      mkStrongCouplingBetaC bHyp2 bArea < mkStrongCouplingBetaC bHyp1 bArea := by
    intro bHyp1 bHyp2 bArea hbA hb1 hb12
    unfold mkStrongCouplingBetaC
    have hExpPos : 0 < 1 / (bArea - 1) := div_pos zero_lt_one (by linarith)
    have hb2 : 0 < bHyp2 := by linarith
    rw [Real.rpow_neg (le_of_lt hb1), Real.rpow_neg (le_of_lt hb2)]
    have hPow1Pos : 0 < bHyp1 ^ (1 / (bArea - 1)) := Real.rpow_pos_of_pos hb1 _
    have hPowLt : bHyp1 ^ (1 / (bArea - 1)) < bHyp2 ^ (1 / (bArea - 1)) :=
      Real.rpow_lt_rpow (le_of_lt hb1) hb12 hExpPos
    have hInvLt : (bHyp2 ^ (1 / (bArea - 1)))⁻¹ < (bHyp1 ^ (1 / (bArea - 1)))⁻¹ :=
      inv_strictAnti₀ hPow1Pos hPowLt
    linarith
  have hNu : ∀ lam : ℝ, 1 < lam → corrLengthExponent lam (lam ^ 2) = 1 / 2 := by
    intro lam hlam
    have hLogNe : Real.log lam ≠ 0 := ne_of_gt (Real.log_pos hlam)
    unfold corrLengthExponent
    rw [Real.log_pow]
    push_cast
    field_simp [hLogNe]
  have hSqrt2Sq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSqrt2Pos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrt2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt hSqrt2Pos
  have hSqrt2Bnd : (14142 / 10000 : ℝ) < Real.sqrt 2 ∧ Real.sqrt 2 < (14143 / 10000 : ℝ) := by
    constructor <;> nlinarith [hSqrt2Sq, hSqrt2Pos]
  have hHypEq : hyperbolic33343Branching = 147 / 10 := by
    unfold hyperbolic33343Branching; norm_num
  have hStarHyp : mkBranchingBetaStar hyperbolic33343Branching 2 = 411 / 254 := by
    unfold mkBranchingBetaStar hyperbolic33343Branching; norm_num
  have hStarFlat : mkBranchingBetaStar flat5DD4Branching 2 = (3 / 4) * (3 + Real.sqrt 2) := by
    unfold mkBranchingBetaStar flat5DD4Branching
    have hDenNe : 2 * Real.sqrt 2 - 2 ≠ 0 := by linarith [hSqrt2Bnd.1]
    have hSub1Ne : Real.sqrt 2 - 1 ≠ 0 := by linarith [hSqrt2Bnd.1]
    field_simp [hDenNe, hSub1Ne]
    nlinarith [hSqrt2Sq]
  have hStarLt : mkBranchingBetaStar hyperbolic33343Branching 2 < mkBranchingBetaStar flat5DD4Branching 2 := by
    rw [hStarHyp, hStarFlat]; linarith [hSqrt2Bnd.1]
  have hHKRatio :
      mkBranchingBetaStar flat5DD4Branching 2 / mkBranchingBetaStar hyperbolic33343Branching 2 =
        (127 / 274) * (3 + Real.sqrt 2) := by
    rw [hStarFlat, hStarHyp]; ring
  have hHKLo : (204 / 100 : ℝ) <
      mkBranchingBetaStar flat5DD4Branching 2 / mkBranchingBetaStar hyperbolic33343Branching 2 := by
    rw [hHKRatio]; linarith [hSqrt2Bnd.1]
  have hHKHi :
      mkBranchingBetaStar flat5DD4Branching 2 / mkBranchingBetaStar hyperbolic33343Branching 2 <
        (205 / 100 : ℝ) := by
    rw [hHKRatio]; linarith [hSqrt2Bnd.2]
  have hStrongAt2 : ∀ bHyp : ℝ, mkStrongCouplingBetaC bHyp 2 = 18 / bHyp := by
    intro bHyp
    unfold mkStrongCouplingBetaC
    have hExp : -(1 / ((2 : ℝ) - 1)) = (-1 : ℝ) := by norm_num
    rw [hExp, Real.rpow_neg_one, div_eq_mul_inv]
  have hStrongHyp : mkStrongCouplingBetaC hyperbolic33343Branching 2 = 60 / 49 := by
    rw [hStrongAt2, hHypEq]; norm_num
  have hStrongFlat : mkStrongCouplingBetaC flat5DD4Branching 2 = 9 / Real.sqrt 2 := by
    rw [hStrongAt2]; unfold flat5DD4Branching; field_simp [hSqrt2Ne]; ring
  have hStrongLt :
      mkStrongCouplingBetaC hyperbolic33343Branching 2 < mkStrongCouplingBetaC flat5DD4Branching 2 := by
    rw [hStrongHyp, hStrongFlat]
    rw [lt_div_iff₀ hSqrt2Pos]
    linarith [hSqrt2Bnd.2]
  have hStrongRatio :
      mkStrongCouplingBetaC flat5DD4Branching 2 / mkStrongCouplingBetaC hyperbolic33343Branching 2 =
        147 / (20 * Real.sqrt 2) := by
    rw [hStrongFlat, hStrongHyp]
    field_simp [hSqrt2Ne]
    ring
  have hStrongLo : (519 / 100 : ℝ) <
      mkStrongCouplingBetaC flat5DD4Branching 2 / mkStrongCouplingBetaC hyperbolic33343Branching 2 := by
    rw [hStrongRatio, lt_div_iff₀ (by positivity)]
    linarith [hSqrt2Bnd.2]
  have hStrongHi :
      mkStrongCouplingBetaC flat5DD4Branching 2 / mkStrongCouplingBetaC hyperbolic33343Branching 2 <
        (520 / 100 : ℝ) := by
    rw [hStrongRatio, div_lt_iff₀ (by positivity)]
    linarith [hSqrt2Bnd.1]
  exact ⟨hFP, hMonoHK, hStrong, hMonoStrong, hNu,
    ⟨hHypEq, hStarHyp, hStarFlat, hStarLt, hHKRatio, hHKLo, hHKHi,
      hStrongHyp, hStrongFlat, hStrongLt, hStrongRatio, hStrongLo, hStrongHi⟩⟩

/--
Scope: Formalizes the `SU(3)` quadratic Casimir formula `C_2(p, q)` (`C_2(1, 0) = C_2(0, 1) = 4 / 3`,
`C_2(1, 1) = 3`) and fundamental weak-coupling ratio `1 - 4 / β`, and proves exact algebraic, limit,
derivative, monotonicity, and numerical gap properties of two closed-form analytical Migdal-Kadanoff
approximations: the leading weak-coupling (`O(β⁰)`) analytical heat-kernel MK recursion `mkBetaNext`
(4D asymptotic freedom `Δβ = -(3 / 4)(λ² - 1) < 0` for all `λ > 1` and `β`, exact `3 / 2`
finite-`λ` overshoot cut on fractal `D₄` (`λ = √2`) vs `ℤ⁴` (`λ = 2`), `mkSlope4D λ → 3 / 2` as
`λ → 1⁺` while staying strictly above `3 / 2` for `λ > 1`, continuum overestimation factor
`2 π² / 11 ∈ (1.79, 1.80)` under the standard `ℤ⁴` Wilson coupling normalization `β = 6 / g²`
where `|dβ_{ℤ⁴} / d ln λ| = 12 b_0^{YM} = 33 / (4 π²)` matching `b_0^{MK} / b_0^{YM}`, and the
branching 5D fixed point `β_*(B_hyp, b_area)`), and the leading strong-coupling (`a_{1,0} ≈ β / 18`,
single fundamental character) analytical MK approximation `mkStrongCouplingNext` (fixed point
`β_c(B_hyp, b_area) = 18 B_hyp^(-1 / (b_area - 1))` with exact `HasDerivAt` eigenvalue `y₁ = b_area`,
physically asymptotic only in the large-branching small-`β_c` regime `B_hyp ≫ b_area`, `β_c ≪ 18`).
Proves strict monotone Coulomb-phase widening in `B_hyp` under both approximations, the exact
`λ`-independent mean-field exponent `ν = log λ / log(λ²) = 1 / 2` for all `λ > 1`, and the
numerical gap certificates comparing the external geometric input constants
`B_hyp = 1617 / 110 = 147 / 10` (`{3, 3, 3, 4, 3}`) and `B_flat = 2 √2` (flat 5D).

Does not prove: The full multi-character integral MK-RG operator
`F_{n+1}(U) ∝ (∑_r d_r a_r^{b_area} χ_r(U))^{b_bond}`, or derivations of `C_2(p, q)`,
`1 - (3 / β) C_2`, the `-(3 / 4)(b_bond - 1)` curvature shift, `a_{1,0} ≈ β / 18`, or
`b_0^{YM} = 11 / (16 π²)` from `SU(3)` Haar integration or 1-loop QCD perturbation theory inside
Lean (Section 3 proves exact algebraic, limit, derivative, monotonicity, and numerical gap
properties of these two closed-form analytical MK approximations). Does not derive the external
geometric input constants `B_hyp = 1617 / 110 = 147 / 10` and `B_flat = 2 √2` from
`{3, 3, 3, 4, 3}` honeycomb geometry inside this Lean module (they are taken from the outer-shell
bulk-graph growth analysis). Does not prove the Clay 4D Yang-Mills mass gap (hierarchical
bond-moving omits non-Abelian plaquette frustration and inflates `b_0^{YM}` by `2 π² / 11` in
the `β = 6 / g²` Wilson normalization), finite-`β` validity of `mkStrongCouplingNext` outside the
large-branching small-`β_c` regime (`B_hyp ≫ b_area`, `β_c ≪ 18`), multi-character numerical
Gauss-Legendre Weyl integration tables, or a second-order bulk transition in full non-hierarchical
5D pure-Wilson `SU(3)` Monte Carlo.
-/
theorem thm_fhd4_su3_casimir_mk_beta_overshoot_and_hyperbolic_branching_scaling :
    -- (1) Exact SU(3) quadratic Casimir and weak-coupling fundamental ratio
    (su3CasimirC2 1 0 = 4 / 3 ∧
     su3CasimirC2 0 1 = 4 / 3 ∧
     su3CasimirC2 1 1 = 3 ∧
     (∀ p q : ℕ, su3CasimirC2 p q = su3CasimirC2 q p) ∧
     (∀ β : ℝ, su3WeakCharRatio 1 0 β = 1 - 4 / β)) ∧
    -- (2) Leading weak-coupling analytical MK 4D asymptotic freedom, 3/2 D₄ vs ℤ⁴ cut, and 2π²/11 overshoot
    ((∀ lam β : ℝ, 1 < lam →
       mkDeltaBeta (lam ^ 2) (lam ^ 2) β = -(3 / 4) * (lam ^ 2 - 1) ∧
       mkDeltaBeta (lam ^ 2) (lam ^ 2) β < 0) ∧
     mkSlope4D (Real.sqrt 2) = 3 / (2 * Real.log 2) ∧
     mkSlope4D 2 = 9 / (4 * Real.log 2) ∧
     mkSlope4D 2 / mkSlope4D (Real.sqrt 2) = 3 / 2 ∧
     (((2 : ℝ) ^ 2 - 1) / Real.log 2) / (((Real.sqrt 2) ^ 2 - 1) / Real.log (Real.sqrt 2)) = 3 / 2 ∧
     (∀ lam : ℝ, 1 < lam → mkContinuumLimitSlope < mkSlope4D lam) ∧
     Filter.Tendsto mkSlope4D (nhdsWithin 1 (Set.Ioi 1)) (nhds mkContinuumLimitSlope) ∧
     continuumSu3SlopeZ4 = 33 / (4 * Real.pi ^ 2) ∧
     mkContinuumLimitSlope / continuumSu3SlopeZ4 = 2 * Real.pi ^ 2 / 11 ∧
     (179 / 100 : ℝ) < 2 * Real.pi ^ 2 / 11 ∧
     2 * Real.pi ^ 2 / 11 < (180 / 100 : ℝ)) ∧
    -- (3) Leading weak/strong analytical MK 5D branching fixed points, widening, ν = 1/2, and {3,3,3,4,3} input gap
    ((∀ bHyp bArea β : ℝ, 1 < bArea → bArea < bHyp →
       (mkBetaNext bArea bHyp β = β ↔ β = mkBranchingBetaStar bHyp bArea) ∧
       0 < mkBranchingBetaStar bHyp bArea ∧
       mkBetaNext bArea bHyp β - mkBranchingBetaStar bHyp bArea =
         (bHyp / bArea) * (β - mkBranchingBetaStar bHyp bArea)) ∧
     (∀ bHyp1 bHyp2 bArea : ℝ, 1 < bArea → bArea < bHyp1 → bHyp1 < bHyp2 →
       mkBranchingBetaStar bHyp2 bArea < mkBranchingBetaStar bHyp1 bArea ∧
       3 / mkBranchingBetaStar bHyp1 bArea < 3 / mkBranchingBetaStar bHyp2 bArea) ∧
     (∀ bHyp bArea : ℝ, 1 < bArea → 0 < bHyp →
       0 < mkStrongCouplingBetaC bHyp bArea ∧
       mkStrongCouplingNext bArea bHyp (mkStrongCouplingBetaC bHyp bArea) =
         mkStrongCouplingBetaC bHyp bArea ∧
       HasDerivAt (mkStrongCouplingNext bArea bHyp) bArea (mkStrongCouplingBetaC bHyp bArea)) ∧
     (∀ bHyp1 bHyp2 bArea : ℝ, 1 < bArea → 0 < bHyp1 → bHyp1 < bHyp2 →
       mkStrongCouplingBetaC bHyp2 bArea < mkStrongCouplingBetaC bHyp1 bArea) ∧
     (∀ lam : ℝ, 1 < lam → corrLengthExponent lam (lam ^ 2) = 1 / 2) ∧
     hyperbolic33343Branching = 147 / 10 ∧
     mkBranchingBetaStar hyperbolic33343Branching 2 = 411 / 254 ∧
     mkBranchingBetaStar flat5DD4Branching 2 = (3 / 4) * (3 + Real.sqrt 2) ∧
     mkBranchingBetaStar hyperbolic33343Branching 2 < mkBranchingBetaStar flat5DD4Branching 2 ∧
     mkBranchingBetaStar flat5DD4Branching 2 / mkBranchingBetaStar hyperbolic33343Branching 2 =
       (127 / 274) * (3 + Real.sqrt 2) ∧
     (204 / 100 : ℝ) <
       mkBranchingBetaStar flat5DD4Branching 2 / mkBranchingBetaStar hyperbolic33343Branching 2 ∧
     mkBranchingBetaStar flat5DD4Branching 2 / mkBranchingBetaStar hyperbolic33343Branching 2 <
       (205 / 100 : ℝ) ∧
     mkStrongCouplingBetaC hyperbolic33343Branching 2 = 60 / 49 ∧
     mkStrongCouplingBetaC flat5DD4Branching 2 = 9 / Real.sqrt 2 ∧
     mkStrongCouplingBetaC hyperbolic33343Branching 2 < mkStrongCouplingBetaC flat5DD4Branching 2 ∧
     mkStrongCouplingBetaC flat5DD4Branching 2 / mkStrongCouplingBetaC hyperbolic33343Branching 2 =
       147 / (20 * Real.sqrt 2) ∧
     (519 / 100 : ℝ) <
       mkStrongCouplingBetaC flat5DD4Branching 2 / mkStrongCouplingBetaC hyperbolic33343Branching 2 ∧
     mkStrongCouplingBetaC flat5DD4Branching 2 / mkStrongCouplingBetaC hyperbolic33343Branching 2 <
       (520 / 100 : ℝ)) := by
  exact ⟨su3_casimir_and_weak_ratio, mk_4d_asymptotic_freedom_and_overshoot,
    mk_branching_5d_widening_and_mean_field⟩

end FractalHurwitzD4TowerAndBranching5DSU3RG
end Vibe

end
end
