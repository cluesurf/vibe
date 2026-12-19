module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Int.Interval
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Set.Finite.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.D4Roots

import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import Mathlib.Topology.Order.IntermediateValue

/-!
# Polar `dS₄` Causal Set of `{3,4,3,4}` and `D₄` Abelian `U(1)` Spin-1 Qutrit Mean-Field & D-Theory Scaling

Scope: Three self-contained, constructive Lean 4.35.0 theorems formalizing the algebraic, Lorentzian
causal-set, and Abelian `U(1)` finite-spin single-link mean-field cores of the polar `ℍ⁴ ↔ dS₄`
duality of the `{3,4,3,4}` hyperbolic 24-cell honeycomb and `D₄` root-lattice quantum links.

Does not prove: A finite-valence QCA directly on the polar orbit `W = Γ · n₀` (explicitly
obstructed by the infinite stabilizer `Stab_Γ(n₀)`), a dynamical separation between the Planck
scale and the late-time de Sitter Hubble radius `L_{dS,0}`, any non-Abelian `SU(2)` or `SU(3)`
quantum link mean-field or Monte Carlo 5D Coulomb phase boundary (the 2-loop `SU(3)`
asymptotic-freedom formula is an analytic perturbative scaling evaluation not linked to a proved
`SU(3)` 5D Coulomb phase boundary), or a 5D bulk lift of `{3,4,3,4}` from `ℍ⁴` to `ℍ⁵`.

Headline theorems:
1. `Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit.thm_pdsq_integer_gl5z_coxeter3434_and_polar_ds4_discreteness`:
   Exact integer signature-`(4, 1)` Gram matrix `gramV ∈ Matrix (Fin 5) (Fin 5) ℤ` (`det = -8`) and
   all five exact integer Coxeter reflections `S₀..S₄ ∈ GL(5, ℤ)` of `[3,4,3,4]`, verifying
   involutions, determinants `-1`, Lorentzian Gram preservation, orthochronous `O⁺(4, 1)` action,
   all 10 `[3,4,3,4]` Coxeter braid relations, arbitrary finite-word orbit closure inside
   `L_{3434} ∩ dS₄ ⊂ ℤ⁵ ∩ dS₄` (invariant parity lattice `2 ∣ x₀ ∧ 2 ∣ x₁`), exact integer
   Lorentzian inner products `⟨n₁, n₂⟩ ∈ ℤ` across `Γ · n₀`, zero intermediate spacelike angles
   `0 < |⟨n₁, n₂⟩| < 1`, and an exact unit lightcone gap `|⟨n₁, n₂⟩ - 1| ≥ 1` whenever
   `⟨n₁, n₂⟩ ≠ 1`.
2. `Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit.thm_pdsq_polar_ds4_causal_diamonds_finite_and_stabilizer_obstruction`:
   Exact `O⁺(4, 1)`-invariant `⟨n₁, n₂⟩ ≥ 2` strict partial order `CausalLt` on ambient `ℤ⁵ ∩ dS₄`,
   exact parity equivalence `2 < gramPairing n₁ n₂ ↔ 4 ≤ gramPairing n₁ n₂` on `L_{3434} ∩ dS₄`
   (including `Γ · n₀`) where every strict timelike pair satisfies `⟨n₁, n₂⟩ ≥ 2`, positive
   definiteness of `E³ = span(n₁, n₂)^⊥` with exact compact ellipsoid norm bound and
   `p₁ + p₂ ≤ k + 1`, explicit finite integer box containment proving `Set.Finite` for every strict
   and weak causal diamond in `ℤ⁵ ∩ dS₄`, the exact hyperbolic 2-step chain threshold identity
   `2 * 2^2 - 1 = 7` proving zero `CausalLt` 2-step chains for `k < 7` (hence zero strictly
   timelike 2-step chains for `k < 7` on `L_{3434} ∩ dS₄` and `Γ · n₀`), an explicit `k = 7`
   orbit witness `n₀ ≺ m ≺ n₂` inside `Γ · n₀`, and an explicit infinite-order stabilizer element
   `h ∈ Stab_Γ(n₀)` (`Tr(h) = 17 > 5`, `Tr(h^k) ≥ 5 + 12 k`, `h^k ≠ 1` for all `k > 0`, hence
   `Stab_Γ(n₀)` is infinite).
3. `Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit.thm_pdsq_d4_qutrit_s1_dtheory_coulomb_window_expansion`:
   Exact `D₄` root-lattice plaquette/coordination constants (`24` distinct roots, `8` triangles/link,
   `32` triangles/site, magnetic flux normalization `1` per plane, electric kinetic normalization
   `3` per axis), exact analytical solution of the `3 × 3` Abelian `U(1)` spin-`1` qutrit
   (`{-1, 0, +1}`) single-link mean-field secular equation yielding biconditional 5D Coulomb-phase
   critical couplings:
   - hypercubic `ℤ⁴` (`elecScale = 1`): `g_{5,c}²(ℤ⁴, S=1)⁴ = 16 / 3`,
   - bare anisotropic `D₄` (`elecScale = 1`, `c₅ = 1/√3`): `g_{5,c}²(D₄, S=1, bare)⁴ = 32`,
     strictly wider than `ℤ⁴` by `(32 / (16 / 3))^(1/4) = 6^(1/4) > 3/2`,
   - continuum-isotropy-matched `D₄` (`elecScale = 3`, `c₅ = 1` via Legendre transform of
     `(3 / (2 α_E)) F_{5μ}² + (α_B / 2) F_{μν}²`): `g_{5,c}²(D₄, S=1, matched)⁴ = 32 / 9 < 16 / 3`,
     proving the honest negative result that isotropy-matched `D₄` single-link mean-field shrinks
     the `U(1)` Coulomb window relative to `ℤ⁴` and excludes `e₅² = 2`.
   Also proves exact Abelian `U(1)` half-integer `S = 1/2` zero-gap ground-state degeneracy (`2 × 2`
   secular determinant, strict splitting `ε/4 - (2/√3)κ < ε/4 + (2/√3)κ` for `κ > 0`, constant
   expectation `1 / √3`), and evaluates the exact 2-loop `SU(3)` D-theory perturbative correlation
   length (`+ (51/121) ln(...)`) proving `exp(ln(ξ/a)) > 10^19` at `L₅ = 13`, `e₅² = 2` (where
   `e₅² = 2` lies inside the bare anisotropic `D₄`-only Abelian `U(1)` mean-field corridor
   `(16/3)^(1/4) < 2 < 32^(1/4)`).
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace PolarDeSitter3434CausalSetAndDTheoryQutrit

open scoped BigOperators Matrix

/-! ## Section 1: Exact `GL(5, ℤ)` `[3,4,3,4]` Coxeter Reflection Group and Polar `dS₄` Discreteness -/

/-- Rescaled pure-integer signature-`(4, 1)` Gram matrix `G_v` of the `[3,4,3,4]` Coxeter group
    in the basis `(v₀, v₁, v₂, v₃, v₄) = (e₀, e₁, √2 e₂, √2 e₃, e₄)` (`det G_v = -8`). -/
def gramV : Matrix (Fin 5) (Fin 5) ℤ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 2
    | 0, 1 => -1
    | 1, 0 => -1
    | 1, 1 => 2
    | 1, 2 => -2
    | 2, 1 => -2
    | 2, 2 => 4
    | 2, 3 => -2
    | 3, 2 => -2
    | 3, 3 => 4
    | 3, 4 => -2
    | 4, 3 => -2
    | 4, 4 => 2
    | _, _ => 0

/-- Real-valued Gram matrix `G_v` on `ℝ⁵`. -/
def gramVR : Matrix (Fin 5) (Fin 5) ℝ :=
  gramV.map (Int.cast : ℤ → ℝ)

/-- Exact doubled integer Lorentzian pairing `xᵀ G_v y = 2 ⟨x, y⟩_{4,1}` on `ℤ⁵`. -/
def gramPairing (x y : Fin 5 → ℤ) : ℤ :=
  x ⬝ᵥ gramV.mulVec y

/-- Real Lorentzian inner product `⟨x, y⟩_{4,1} = (1 / 2) xᵀ G_v y` on `ℝ⁵`. -/
def lorentzInnerR (x y : Fin 5 → ℝ) : ℝ :=
  (1 / 2 : ℝ) * (x ⬝ᵥ gramVR.mulVec y)

/-- All five exact integer Coxeter reflection generators `S₀, S₁, S₂, S₃, S₄ ∈ GL(5, ℤ)` of
    `[3,4,3,4]` in the rescaled integer `v`-basis. -/
def coxeterGen : Fin 5 → Matrix (Fin 5) (Fin 5) ℤ
  | 0 => Matrix.of fun i j =>
      match i.val, j.val with
      | 0, 0 => -1
      | 0, 1 => 1
      | 1, 1 => 1
      | 2, 2 => 1
      | 3, 3 => 1
      | 4, 4 => 1
      | _, _ => 0
  | 1 => Matrix.of fun i j =>
      match i.val, j.val with
      | 0, 0 => 1
      | 1, 0 => 1
      | 1, 1 => -1
      | 1, 2 => 2
      | 2, 2 => 1
      | 3, 3 => 1
      | 4, 4 => 1
      | _, _ => 0
  | 2 => Matrix.of fun i j =>
      match i.val, j.val with
      | 0, 0 => 1
      | 1, 1 => 1
      | 2, 1 => 1
      | 2, 2 => -1
      | 2, 3 => 1
      | 3, 3 => 1
      | 4, 4 => 1
      | _, _ => 0
  | 3 => Matrix.of fun i j =>
      match i.val, j.val with
      | 0, 0 => 1
      | 1, 1 => 1
      | 2, 2 => 1
      | 3, 2 => 1
      | 3, 3 => -1
      | 3, 4 => 1
      | 4, 4 => 1
      | _, _ => 0
  | 4 => Matrix.of fun i j =>
      match i.val, j.val with
      | 0, 0 => 1
      | 1, 1 => 1
      | 2, 2 => 1
      | 3, 3 => 1
      | 4, 3 => 2
      | 4, 4 => -1
      | _, _ => 0

/-- Evaluate a finite Coxeter word `w : List (Fin 5)` as a matrix product in `GL(5, ℤ)`. -/
def evalWord : List (Fin 5) → Matrix (Fin 5) (Fin 5) ℤ
  | [] => 1
  | i :: rest => coxeterGen i * evalWord rest

/-- Apply a finite Coxeter word `w : List (Fin 5)` to an integer 5-vector. -/
def applyWord (w : List (Fin 5)) (v : Fin 5 → ℤ) : Fin 5 → ℤ :=
  (evalWord w).mulVec v

/-- Base 24-cell facet normal `n₀ = v₄ = (0, 0, 0, 0, 1) ∈ ℤ⁵ ∩ dS₄` (`n₀ᵀ G_v n₀ = +2`). -/
def baseFacetNormal : Fin 5 → ℤ
  | ⟨4, _⟩ => 1
  | _ => 0

/-- Base 24-cell center `c₀ = (2, 4, 3, 2, 1) ∈ ℤ⁵ ∩ ℍ⁴` (`c₀ᵀ G_v c₀ = -2`). -/
def baseCellCenter : Fin 5 → ℤ
  | ⟨0, _⟩ => 2
  | ⟨1, _⟩ => 4
  | ⟨2, _⟩ => 3
  | ⟨3, _⟩ => 2
  | ⟨4, _⟩ => 1

/-- Ideal cusp null vertex `v_cusp = (0, 1, 1, 1, 1) ∈ ℤ⁵` (`v_cuspᵀ G_v v_cusp = 0`). -/
def cuspNullVertex : Fin 5 → ℤ
  | ⟨0, _⟩ => 0
  | _ => 1

/-- Exact invariant parity sublattice `L_{3434} = { x ∈ ℤ⁵ | 2 ∣ x₀ ∧ 2 ∣ x₁ }`, preserved by all
    five `[3,4,3,4]` Coxeter reflections and forcing `2 ∣ xᵀ G_v y` for every `x ∈ L_{3434}, y ∈ ℤ⁵`. -/
def InParityLattice (x : Fin 5 → ℤ) : Prop :=
  (2 : ℤ) ∣ x 0 ∧ (2 : ℤ) ∣ x 1

/-- Exact membership on the unit de Sitter hyperboloid `dS₄ = { x ∈ ℝ^{4,1} | ⟨x, x⟩ = +1 }`,
    written in doubled integer Gram coordinates `xᵀ G_v x = 2`. -/
def IsOnDS4 (x : Fin 5 → ℤ) : Prop :=
  gramPairing x x = 2

/-- The infinite polar facet-normal orbit `W = Γ · n₀ ⊂ L_{3434} ∩ dS₄`. -/
def polarOrbit : Set (Fin 5 → ℤ) :=
  { n | ∃ w : List (Fin 5), n = applyWord w baseFacetNormal }

/-- Exact integer Lorentzian inner product `⟨x, y⟩_{4,1} = (xᵀ G_v y) / 2` on `L_{3434}`. -/
def exactInner (x y : Fin 5 → ℤ) : ℤ :=
  gramPairing x y / 2

private theorem det4_eq_cofactors_int (A : Matrix (Fin 4) (Fin 4) ℤ) :
    A.det =
      A 0 0 * (A 1 1 * (A 2 2 * A 3 3 - A 2 3 * A 3 2) - A 1 2 * (A 2 1 * A 3 3 - A 2 3 * A 3 1) +
        A 1 3 * (A 2 1 * A 3 2 - A 2 2 * A 3 1)) -
      A 0 1 * (A 1 0 * (A 2 2 * A 3 3 - A 2 3 * A 3 2) - A 1 2 * (A 2 0 * A 3 3 - A 2 3 * A 3 0) +
        A 1 3 * (A 2 0 * A 3 2 - A 2 2 * A 3 0)) +
      A 0 2 * (A 1 0 * (A 2 1 * A 3 3 - A 2 3 * A 3 1) - A 1 1 * (A 2 0 * A 3 3 - A 2 3 * A 3 0) +
        A 1 3 * (A 2 0 * A 3 1 - A 2 1 * A 3 0)) -
      A 0 3 * (A 1 0 * (A 2 1 * A 3 2 - A 2 2 * A 3 1) - A 1 1 * (A 2 0 * A 3 2 - A 2 2 * A 3 0) +
        A 1 2 * (A 2 0 * A 3 1 - A 2 1 * A 3 0)) := by
  rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
  simp only [Matrix.det_fin_three, Matrix.submatrix_apply, Fin.isValue]
  have h00 : Fin.succAbove (0 : Fin 4) 0 = 1 := by decide
  have h01 : Fin.succAbove (0 : Fin 4) 1 = 2 := by decide
  have h02 : Fin.succAbove (0 : Fin 4) 2 = 3 := by decide
  have h10 : Fin.succAbove (1 : Fin 4) 0 = 0 := by decide
  have h11 : Fin.succAbove (1 : Fin 4) 1 = 2 := by decide
  have h12 : Fin.succAbove (1 : Fin 4) 2 = 3 := by decide
  have h20 : Fin.succAbove (2 : Fin 4) 0 = 0 := by decide
  have h21 : Fin.succAbove (2 : Fin 4) 1 = 1 := by decide
  have h22 : Fin.succAbove (2 : Fin 4) 2 = 3 := by decide
  have h30 : Fin.succAbove (3 : Fin 4) 0 = 0 := by decide
  have h31 : Fin.succAbove (3 : Fin 4) 1 = 1 := by decide
  have h32 : Fin.succAbove (3 : Fin 4) 2 = 2 := by decide
  simp only [h00, h01, h02, h10, h11, h12, h20, h21, h22, h30, h31, h32,
    show (Fin.succ (0 : Fin 3) : Fin 4) = 1 from rfl,
    show (Fin.succ (1 : Fin 3) : Fin 4) = 2 from rfl,
    show (Fin.succ (2 : Fin 3) : Fin 4) = 3 from rfl,
    show (0 : Fin 4).val = 0 from rfl, show (1 : Fin 4).val = 1 from rfl,
    show (2 : Fin 4).val = 2 from rfl, show (3 : Fin 4).val = 3 from rfl]
  ring

private theorem det5_eq_cofactors_int (M : Matrix (Fin 5) (Fin 5) ℤ) :
    M.det =
      ∑ j : Fin 5, (-1 : ℤ) ^ (j : ℕ) * M 0 j *
        (M.submatrix Fin.succ j.succAbove).det := by
  rw [Matrix.det_succ_row_zero]

private theorem gramV_det : gramV.det = -8 := by
  rw [det5_eq_cofactors_int, Fin.sum_univ_five]
  simp only [det4_eq_cofactors_int, Matrix.submatrix_apply, gramV]
  decide

private theorem gramV_symm : gramVᵀ = gramV := by
  ext i j
  fin_cases i <;> fin_cases j <;> rfl

private theorem fin5_val0 : (0 : Fin 5).val = 0 := rfl
private theorem fin5_val1 : (1 : Fin 5).val = 1 := rfl
private theorem fin5_val2 : (2 : Fin 5).val = 2 := rfl
private theorem fin5_val3 : (3 : Fin 5).val = 3 := rfl
private theorem fin5_val4 : (4 : Fin 5).val = 4 := rfl

private theorem gramPairing_expand (x y : Fin 5 → ℤ) :
    gramPairing x y =
      2 * x 0 * y 0 - x 0 * y 1 - x 1 * y 0 + 2 * x 1 * y 1
        - 2 * x 1 * y 2 - 2 * x 2 * y 1 + 4 * x 2 * y 2
        - 2 * x 2 * y 3 - 2 * x 3 * y 2 + 4 * x 3 * y 3
        - 2 * x 3 * y 4 - 2 * x 4 * y 3 + 2 * x 4 * y 4 := by
  simp only [gramPairing, dotProduct, Matrix.mulVec, Fin.sum_univ_five, gramV, Matrix.of_apply,
    fin5_val0, fin5_val1, fin5_val2, fin5_val3, fin5_val4]
  ring

private theorem gramPairing_quad_sos (x : Fin 5 → ℤ) :
    6 * gramPairing x x =
      3 * (2 * x 0 - x 1) ^ 2 + (3 * x 1 - 4 * x 2) ^ 2 +
        2 * (2 * x 2 - 3 * x 3) ^ 2 + 6 * (x 3 - 2 * x 4) ^ 2 - 12 * (x 4) ^ 2 := by
  rw [gramPairing_expand]
  ring

private theorem anchor_norms :
    gramPairing baseCellCenter baseCellCenter = -2 ∧
    gramPairing cuspNullVertex cuspNullVertex = 0 ∧
    gramPairing baseFacetNormal baseFacetNormal = 2 := by
  refine ⟨?_, ?_, ?_⟩ <;> (rw [gramPairing_expand]; decide)

private theorem coxeterGen_sq (i : Fin 5) : coxeterGen i * coxeterGen i = 1 := by
  fin_cases i <;> (ext r c; fin_cases r <;> fin_cases c <;> decide)

private theorem coxeterGen_det (i : Fin 5) : (coxeterGen i).det = -1 := by
  fin_cases i <;>
    (rw [det5_eq_cofactors_int, Fin.sum_univ_five]
     simp only [det4_eq_cofactors_int, Matrix.submatrix_apply, coxeterGen]
     decide)

private theorem coxeterGen_preserves_gramV (i : Fin 5) :
    (coxeterGen i)ᵀ * gramV * coxeterGen i = gramV := by
  fin_cases i <;> (ext r c; fin_cases r <;> fin_cases c <;> decide)

private theorem coxeterGen_orthochronous (i : Fin 5) :
    0 < ((coxeterGen i).mulVec baseCellCenter) 4 := by
  fin_cases i <;> decide

private theorem coxeter_braid_relations :
    (coxeterGen 0 * coxeterGen 1) ^ 3 = 1 ∧
    (coxeterGen 1 * coxeterGen 2) ^ 4 = 1 ∧
    (coxeterGen 2 * coxeterGen 3) ^ 3 = 1 ∧
    (coxeterGen 3 * coxeterGen 4) ^ 4 = 1 ∧
    coxeterGen 0 * coxeterGen 2 = coxeterGen 2 * coxeterGen 0 ∧
    coxeterGen 0 * coxeterGen 3 = coxeterGen 3 * coxeterGen 0 ∧
    coxeterGen 0 * coxeterGen 4 = coxeterGen 4 * coxeterGen 0 ∧
    coxeterGen 1 * coxeterGen 3 = coxeterGen 3 * coxeterGen 1 ∧
    coxeterGen 1 * coxeterGen 4 = coxeterGen 4 * coxeterGen 1 ∧
    coxeterGen 2 * coxeterGen 4 = coxeterGen 4 * coxeterGen 2 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · ext r c; fin_cases r <;> fin_cases c <;> decide
  · ext r c; fin_cases r <;> fin_cases c <;> decide
  · ext r c; fin_cases r <;> fin_cases c <;> decide
  · ext r c; fin_cases r <;> fin_cases c <;> decide
  · ext r c; fin_cases r <;> fin_cases c <;> decide
  · ext r c; fin_cases r <;> fin_cases c <;> decide
  · ext r c; fin_cases r <;> fin_cases c <;> decide
  · ext r c; fin_cases r <;> fin_cases c <;> decide
  · ext r c; fin_cases r <;> fin_cases c <;> decide
  · ext r c; fin_cases r <;> fin_cases c <;> decide

private theorem evalWord_preserves_gramV (w : List (Fin 5)) :
    (evalWord w)ᵀ * gramV * evalWord w = gramV := by
  induction w with
  | nil =>
      simp [evalWord]
  | cons i rest ih =>
      simp only [evalWord, Matrix.transpose_mul]
      calc
        (evalWord rest)ᵀ * (coxeterGen i)ᵀ * gramV * (coxeterGen i * evalWord rest)
            = (evalWord rest)ᵀ * ((coxeterGen i)ᵀ * gramV * coxeterGen i) * evalWord rest := by
              simp [Matrix.mul_assoc]
        _ = (evalWord rest)ᵀ * gramV * evalWord rest := by
              rw [coxeterGen_preserves_gramV i]
        _ = gramV := ih

private theorem gramPairing_mulVec_of_preserves {M : Matrix (Fin 5) (Fin 5) ℤ}
    (hM : Mᵀ * gramV * M = gramV) (x y : Fin 5 → ℤ) :
    gramPairing (M.mulVec x) (M.mulVec y) = gramPairing x y := by
  unfold gramPairing
  calc
    (M.mulVec x) ⬝ᵥ gramV.mulVec (M.mulVec y)
        = (gramV.mulVec (M.mulVec y)) ⬝ᵥ (M.mulVec x) := dotProduct_comm _ _
    _ = ((gramV.mulVec (M.mulVec y)) ᵥ* M) ⬝ᵥ x := Matrix.dotProduct_mulVec _ _ _
    _ = (Mᵀ.mulVec (gramV.mulVec (M.mulVec y))) ⬝ᵥ x := by rw [← Matrix.mulVec_transpose]
    _ = ((Mᵀ * gramV * M).mulVec y) ⬝ᵥ x := by
          rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, Matrix.mul_assoc]
    _ = (gramV.mulVec y) ⬝ᵥ x := by rw [hM]
    _ = x ⬝ᵥ gramV.mulVec y := dotProduct_comm _ _

private theorem coxeterGen_preserves_parity (i : Fin 5) {x : Fin 5 → ℤ}
    (hx : InParityLattice x) :
    InParityLattice ((coxeterGen i).mulVec x) := by
  rcases hx with ⟨⟨a, ha⟩, ⟨b, hb⟩⟩
  fin_cases i
  · constructor
    · refine ⟨b - a, ?_⟩
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, coxeterGen, Matrix.of_apply,
        fin5_val0, fin5_val1, fin5_val2, fin5_val3, fin5_val4]
      omega
    · refine ⟨b, ?_⟩
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, coxeterGen, Matrix.of_apply,
        fin5_val0, fin5_val1, fin5_val2, fin5_val3, fin5_val4]
      omega
  · constructor
    · refine ⟨a, ?_⟩
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, coxeterGen, Matrix.of_apply,
        fin5_val0, fin5_val1, fin5_val2, fin5_val3, fin5_val4]
      omega
    · refine ⟨a - b + x 2, ?_⟩
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, coxeterGen, Matrix.of_apply,
        fin5_val0, fin5_val1, fin5_val2, fin5_val3, fin5_val4]
      omega
  · constructor
    · refine ⟨a, ?_⟩
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, coxeterGen, Matrix.of_apply,
        fin5_val0, fin5_val1, fin5_val2, fin5_val3, fin5_val4]
      omega
    · refine ⟨b, ?_⟩
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, coxeterGen, Matrix.of_apply,
        fin5_val0, fin5_val1, fin5_val2, fin5_val3, fin5_val4]
      omega
  · constructor
    · refine ⟨a, ?_⟩
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, coxeterGen, Matrix.of_apply,
        fin5_val0, fin5_val1, fin5_val2, fin5_val3, fin5_val4]
      omega
    · refine ⟨b, ?_⟩
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, coxeterGen, Matrix.of_apply,
        fin5_val0, fin5_val1, fin5_val2, fin5_val3, fin5_val4]
      omega
  · constructor
    · refine ⟨a, ?_⟩
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, coxeterGen, Matrix.of_apply,
        fin5_val0, fin5_val1, fin5_val2, fin5_val3, fin5_val4]
      omega
    · refine ⟨b, ?_⟩
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, coxeterGen, Matrix.of_apply,
        fin5_val0, fin5_val1, fin5_val2, fin5_val3, fin5_val4]
      omega

private theorem evalWord_preserves_parity (w : List (Fin 5)) {x : Fin 5 → ℤ}
    (hx : InParityLattice x) :
    InParityLattice (applyWord w x) := by
  induction w with
  | nil =>
      simpa [applyWord, evalWord] using hx
  | cons i rest ih =>
      unfold applyWord
      simp only [evalWord, ← Matrix.mulVec_mulVec]
      exact coxeterGen_preserves_parity i ih

private theorem baseFacetNormal_in_parity : InParityLattice baseFacetNormal :=
  ⟨⟨0, by decide⟩, ⟨0, by decide⟩⟩

private theorem applyWord_baseFacetNormal_closure (w : List (Fin 5)) :
    IsOnDS4 (applyWord w baseFacetNormal) ∧ InParityLattice (applyWord w baseFacetNormal) := by
  refine ⟨?_, evalWord_preserves_parity w baseFacetNormal_in_parity⟩
  unfold IsOnDS4 applyWord
  rw [gramPairing_mulVec_of_preserves (evalWord_preserves_gramV w)]
  exact anchor_norms.2.2

private theorem two_dvd_gramPairing_of_parity {x y : Fin 5 → ℤ} (hx : InParityLattice x) :
    (2 : ℤ) ∣ gramPairing x y := by
  rcases hx with ⟨⟨a, ha⟩, ⟨b, hb⟩⟩
  rw [gramPairing_expand, ha, hb]
  refine ⟨2 * a * y 0 - a * y 1 - b * y 0 + 2 * b * y 1 - 2 * b * y 2 - x 2 * y 1 +
    2 * x 2 * y 2 - x 2 * y 3 - x 3 * y 2 + 2 * x 3 * y 3 - x 3 * y 4 - x 4 * y 3 +
    x 4 * y 4, ?_⟩
  ring

private theorem orbit_inner_eq_int {n₁ n₂ : Fin 5 → ℤ}
    (h₁ : n₁ ∈ polarOrbit) (_h₂ : n₂ ∈ polarOrbit) :
    (gramPairing n₁ n₂ : ℝ) / 2 = (exactInner n₁ n₂ : ℝ) := by
  rcases h₁ with ⟨w₁, rfl⟩
  have hPar : InParityLattice (applyWord w₁ baseFacetNormal) :=
    (applyWord_baseFacetNormal_closure w₁).2
  rcases two_dvd_gramPairing_of_parity (y := n₂) hPar with ⟨q, hq⟩
  have hDiv : exactInner (applyWord w₁ baseFacetNormal) n₂ = q := by
    unfold exactInner
    omega
  rw [hDiv, hq]
  push_cast
  ring

/--
Scope: Proves exact `GL(5, ℤ)` integrality and all 10 Coxeter braid relations of the `[3,4,3,4]`
reflection group preserving the signature-`(4, 1)` integer Gram matrix `gramV` (`det = -8`),
establishes arbitrary finite-word orbit closure `Γ · n₀ ⊂ L_{3434} ∩ dS₄ ⊂ ℤ⁵ ∩ dS₄`, and proves
exact integer Lorentzian inner products with zero intermediate spacelike angles and an exact unit
lightcone gap `|⟨n₁, n₂⟩ - 1| ≥ 1` whenever `⟨n₁, n₂⟩ ≠ 1`.

Does not prove: Finite valence of the polar orbit graph or a dynamical scale hierarchy separating
the discrete de Sitter radius `L_dS` from the Planck length.
-/
theorem thm_pdsq_integer_gl5z_coxeter3434_and_polar_ds4_discreteness :
    gramV.det = -8 ∧
    gramVᵀ = gramV ∧
    (∀ x : Fin 5 → ℤ,
      6 * gramPairing x x =
        3 * (2 * x 0 - x 1) ^ 2 + (3 * x 1 - 4 * x 2) ^ 2 +
          2 * (2 * x 2 - 3 * x 3) ^ 2 + 6 * (x 3 - 2 * x 4) ^ 2 - 12 * (x 4) ^ 2) ∧
    (gramPairing baseCellCenter baseCellCenter = -2 ∧
     gramPairing cuspNullVertex cuspNullVertex = 0 ∧
     gramPairing baseFacetNormal baseFacetNormal = 2) ∧
    (∀ i : Fin 5,
      coxeterGen i * coxeterGen i = 1 ∧
      (coxeterGen i).det = -1 ∧
      (coxeterGen i)ᵀ * gramV * coxeterGen i = gramV ∧
      0 < ((coxeterGen i).mulVec baseCellCenter) 4) ∧
    ((coxeterGen 0 * coxeterGen 1) ^ 3 = 1 ∧
     (coxeterGen 1 * coxeterGen 2) ^ 4 = 1 ∧
     (coxeterGen 2 * coxeterGen 3) ^ 3 = 1 ∧
     (coxeterGen 3 * coxeterGen 4) ^ 4 = 1 ∧
     coxeterGen 0 * coxeterGen 2 = coxeterGen 2 * coxeterGen 0 ∧
     coxeterGen 0 * coxeterGen 3 = coxeterGen 3 * coxeterGen 0 ∧
     coxeterGen 0 * coxeterGen 4 = coxeterGen 4 * coxeterGen 0 ∧
     coxeterGen 1 * coxeterGen 3 = coxeterGen 3 * coxeterGen 1 ∧
     coxeterGen 1 * coxeterGen 4 = coxeterGen 4 * coxeterGen 1 ∧
     coxeterGen 2 * coxeterGen 4 = coxeterGen 4 * coxeterGen 2) ∧
    (∀ w : List (Fin 5),
      (evalWord w)ᵀ * gramV * evalWord w = gramV ∧
      IsOnDS4 (applyWord w baseFacetNormal) ∧
      InParityLattice (applyWord w baseFacetNormal)) ∧
    (∀ x y : Fin 5 → ℤ, InParityLattice x → (2 : ℤ) ∣ gramPairing x y) ∧
    (∀ n₁ ∈ polarOrbit, ∀ n₂ ∈ polarOrbit,
      (gramPairing n₁ n₂ : ℝ) / 2 = (exactInner n₁ n₂ : ℝ) ∧
      ¬ (0 < |(gramPairing n₁ n₂ : ℝ) / 2| ∧ |(gramPairing n₁ n₂ : ℝ) / 2| < 1) ∧
      ((gramPairing n₁ n₂ : ℝ) / 2 ≠ 1 → (1 : ℝ) ≤ |(gramPairing n₁ n₂ : ℝ) / 2 - 1|)) := by
  refine ⟨gramV_det, gramV_symm, gramPairing_quad_sos, anchor_norms, ?_, coxeter_braid_relations,
    ?_, fun _ _ hx => two_dvd_gramPairing_of_parity hx, ?_⟩
  · intro i
    exact ⟨coxeterGen_sq i, coxeterGen_det i, coxeterGen_preserves_gramV i,
      coxeterGen_orthochronous i⟩
  · intro w
    exact ⟨evalWord_preserves_gramV w, (applyWord_baseFacetNormal_closure w).1,
      (applyWord_baseFacetNormal_closure w).2⟩
  · intro n₁ h₁ n₂ h₂
    have hEq := orbit_inner_eq_int h₁ h₂
    refine ⟨hEq, ?_, ?_⟩
    · rw [hEq]
      rintro ⟨hPos, hLt⟩
      have hAbsInt : |(exactInner n₁ n₂ : ℝ)| = ((exactInner n₁ n₂).natAbs : ℝ) := by
        rw [← Int.cast_abs, Int.abs_eq_natAbs, Int.cast_natCast]
      rw [hAbsInt] at hPos hLt
      have hPosNat : 0 < (exactInner n₁ n₂).natAbs := by exact_mod_cast hPos
      have hLtNat : (exactInner n₁ n₂).natAbs < 1 := by exact_mod_cast hLt
      omega
    · intro hNe
      rw [hEq] at hNe ⊢
      have hNeInt : exactInner n₁ n₂ ≠ 1 := by
        intro hEq1
        apply hNe
        exact_mod_cast hEq1
      have hSub : (exactInner n₁ n₂ : ℝ) - 1 = ((exactInner n₁ n₂ - 1 : ℤ) : ℝ) := by
        push_cast; ring
      rw [hSub, ← Int.cast_abs, Int.abs_eq_natAbs, Int.cast_natCast]
      have hGeOne : (1 : ℕ) ≤ (exactInner n₁ n₂ - 1).natAbs := by omega
      exact_mod_cast hGeOne

/-! ## Section 2: Globally Hyperbolic `dS₄` Causal Set, Diamond Finiteness, `k = 7` Threshold, and Infinite Stabilizer -/

/-- Orthochronous `O⁺(4, 1)` membership for an integer `5 × 5` matrix preserving `G_v` and
    sending the base timelike center `c₀` into the future sheet `t(M c₀) > 0`. -/
def IsOrthochronous41 (M : Matrix (Fin 5) (Fin 5) ℤ) : Prop :=
  Mᵀ * gramV * M = gramV ∧ 0 < (M.mulVec baseCellCenter) 4

/-- Future timelike `⟨n₁, n₂⟩_{4,1} ≥ 2` strict partial order `n₁ ≺ n₂` on ambient `ℤ⁵ ∩ dS₄`:
    `n₁ᵀ G_v n₂ ≥ 4` and future-directed time coordinate `t(n₁) < t(n₂)` (equivalently
    `⟨n₂ - n₁, c₀⟩_{4,1} < 0`). On `L_{3434} ∩ dS₄` (including the Coxeter orbit `Γ · n₀`),
    where `2 ∣ n₁ᵀ G_v n₂`, this coincides with all strictly timelike pairs `⟨n₁, n₂⟩_{4,1} > 1`. -/
def CausalLt (n₁ n₂ : Fin 5 → ℤ) : Prop :=
  4 ≤ gramPairing n₁ n₂ ∧ n₁ 4 < n₂ 4

/-- Strict timelike causal diamond `{ m ∈ ℤ⁵ ∩ dS₄ | n₁ ≺ m ∧ m ≺ n₂ }`. -/
def CausalDiamond (n₁ n₂ : Fin 5 → ℤ) : Set (Fin 5 → ℤ) :=
  { m | IsOnDS4 m ∧ CausalLt n₁ m ∧ CausalLt m n₂ }

/-- Weak causal diamond including lightlike boundaries (`⟨n₁, m⟩ ≥ 1`, `⟨m, n₂⟩ ≥ 1`). -/
def WeakCausalDiamond (n₁ n₂ : Fin 5 → ℤ) : Set (Fin 5 → ℤ) :=
  { m | IsOnDS4 m ∧ 2 ≤ gramPairing n₁ m ∧ 2 ≤ gramPairing m n₂ ∧ n₁ 4 < m 4 ∧ m 4 < n₂ 4 }

/-- Explicit linear integer box radius containing every lattice point in `WeakCausalDiamond n₁ n₂`. -/
def diamondBoxRadius (n₁ n₂ : Fin 5 → ℤ) : ℤ :=
  12 * (1 + max |n₁ 4| |n₂ 4|)

/-- Explicit finite integer hypercube `[-B, B]^5 ⊂ ℤ⁵`. -/
def integerBoxFinset (B : ℤ) : Finset (Fin 5 → ℤ) :=
  Fintype.piFinset (fun _ : Fin 5 => Finset.Icc (-B) B)

/-- Explicit Coxeter word placing the midpoint witness `m = (2, 4, 3, 3, 5)` inside `Γ · n₀`. -/
def chainMidpointWord : List (Fin 5) :=
  [4, 3, 2, 1, 2, 0, 1, 2, 3]

/-- Explicit midpoint witness `m ∈ Γ · n₀` with `n₀ ≺ m` (`⟨n₀, m⟩ = 2`). -/
def chainMidpointWitness : Fin 5 → ℤ
  | ⟨0, _⟩ => 2
  | ⟨1, _⟩ => 4
  | ⟨2, _⟩ => 3
  | ⟨3, _⟩ => 3
  | ⟨4, _⟩ => 5

/-- Explicit Coxeter word placing the `k = 7` future endpoint `n₂ = (8, 16, 12, 12, 19)` inside `Γ · n₀`. -/
def chainFutureWord : List (Fin 5) :=
  [4, 3, 2, 1, 2, 0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 1, 2, 3]

/-- Explicit `k = 7` future endpoint witness `n₂ ∈ Γ · n₀` with `n₀ ≺ m ≺ n₂` and `⟨n₀, n₂⟩ = 7`. -/
def chainFutureWitness : Fin 5 → ℤ
  | ⟨0, _⟩ => 8
  | ⟨1, _⟩ => 16
  | ⟨2, _⟩ => 12
  | ⟨3, _⟩ => 12
  | ⟨4, _⟩ => 19

/-- Explicit Coxeter word in `Stab_Γ(n₀)` forming the product of reflections in facets orthogonal
    to `n₀` with loxodromic trace `17`. -/
def stabilizerInfiniteWord : List (Fin 5) :=
  [3, 4, 3, 2, 1, 2, 0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 1, 2]

/-- Explicit infinite-order element `h ∈ Stab_Γ(n₀)` (`Tr(h) = 17`, `h n₀ = n₀`). -/
def stabilizerInfiniteGen : Matrix (Fin 5) (Fin 5) ℤ :=
  evalWord stabilizerInfiniteWord

/-- The stabilizer subgroup `Stab_Γ(n₀) ⊂ GL(5, ℤ)` of the base facet normal `n₀`. -/
def stabilizerOfBaseNormal : Set (Matrix (Fin 5) (Fin 5) ℤ) :=
  { M | (∃ w : List (Fin 5), M = evalWord w) ∧ M.mulVec baseFacetNormal = baseFacetNormal }

private theorem lorentzInnerR_expand (x y : Fin 5 → ℝ) :
    lorentzInnerR x y =
      x 0 * y 0 - (1 / 2) * x 0 * y 1 - (1 / 2) * x 1 * y 0 + x 1 * y 1
        - x 1 * y 2 - x 2 * y 1 + 2 * x 2 * y 2
        - x 2 * y 3 - x 3 * y 2 + 2 * x 3 * y 3
        - x 3 * y 4 - x 4 * y 3 + x 4 * y 4 := by
  simp only [lorentzInnerR, gramVR, dotProduct, Matrix.mulVec, Matrix.map_apply,
    Fin.sum_univ_five, gramV, Matrix.of_apply,
    fin5_val0, fin5_val1, fin5_val2, fin5_val3, fin5_val4]
  norm_num
  ring

private theorem lorentzInnerR_symm (x y : Fin 5 → ℝ) :
    lorentzInnerR x y = lorentzInnerR y x := by
  rw [lorentzInnerR_expand, lorentzInnerR_expand]
  ring

private theorem lorentzInnerR_add_left (x y z : Fin 5 → ℝ) :
    lorentzInnerR (x + y) z = lorentzInnerR x z + lorentzInnerR y z := by
  rw [lorentzInnerR_expand, lorentzInnerR_expand, lorentzInnerR_expand]
  simp only [Pi.add_apply]
  ring

private theorem lorentzInnerR_add_right (x y z : Fin 5 → ℝ) :
    lorentzInnerR x (y + z) = lorentzInnerR x y + lorentzInnerR x z := by
  rw [lorentzInnerR_symm, lorentzInnerR_add_left, lorentzInnerR_symm, lorentzInnerR_symm z x]

private theorem lorentzInnerR_sub_left (x y z : Fin 5 → ℝ) :
    lorentzInnerR (x - y) z = lorentzInnerR x z - lorentzInnerR y z := by
  rw [lorentzInnerR_expand, lorentzInnerR_expand, lorentzInnerR_expand]
  simp only [Pi.sub_apply]
  ring

private theorem lorentzInnerR_sub_right (x y z : Fin 5 → ℝ) :
    lorentzInnerR x (y - z) = lorentzInnerR x y - lorentzInnerR x z := by
  rw [lorentzInnerR_symm, lorentzInnerR_sub_left, lorentzInnerR_symm, lorentzInnerR_symm z x]

private theorem lorentzInnerR_smul_left (c : ℝ) (x y : Fin 5 → ℝ) :
    lorentzInnerR (c • x) y = c * lorentzInnerR x y := by
  rw [lorentzInnerR_expand, lorentzInnerR_expand]
  simp only [Pi.smul_apply, smul_eq_mul]
  ring

private theorem lorentzInnerR_smul_right (c : ℝ) (x y : Fin 5 → ℝ) :
    lorentzInnerR x (c • y) = c * lorentzInnerR x y := by
  rw [lorentzInnerR_symm, lorentzInnerR_smul_left, lorentzInnerR_symm]

private theorem lorentzInnerR_neg_left (x y : Fin 5 → ℝ) :
    lorentzInnerR (-x) y = -lorentzInnerR x y := by
  rw [lorentzInnerR_expand, lorentzInnerR_expand]
  simp only [Pi.neg_apply]
  ring

private theorem lorentzInnerR_cast (x y : Fin 5 → ℤ) :
    lorentzInnerR (fun i => (x i : ℝ)) (fun i => (y i : ℝ)) = (gramPairing x y : ℝ) / 2 := by
  rw [lorentzInnerR_expand, gramPairing_expand]
  push_cast
  ring

private theorem gramPairing_baseCellCenter (x : Fin 5 → ℤ) :
    gramPairing x baseCellCenter = -2 * x 4 := by
  rw [gramPairing_expand]
  dsimp only [baseCellCenter]
  ring

private def weightedSpatialDot (x y : Fin 5 → ℝ) : ℝ :=
  (1 / 4 : ℝ) * (2 * x 0 - x 1) * (2 * y 0 - y 1) +
  (1 / 12 : ℝ) * (3 * x 1 - 4 * x 2) * (3 * y 1 - 4 * y 2) +
  (1 / 6 : ℝ) * (2 * x 2 - 3 * x 3) * (2 * y 2 - 3 * y 3) +
  (1 / 2 : ℝ) * (x 3 - 2 * x 4) * (y 3 - 2 * y 4)

private theorem lorentzInnerR_eq_spatial_sub_time (x y : Fin 5 → ℝ) :
    lorentzInnerR x y = weightedSpatialDot x y - x 4 * y 4 := by
  rw [lorentzInnerR_expand]
  unfold weightedSpatialDot
  ring

private theorem weightedSpatialDot_self_nonneg (x : Fin 5 → ℝ) :
    0 ≤ weightedSpatialDot x x := by
  unfold weightedSpatialDot
  nlinarith [sq_nonneg (2 * x 0 - x 1), sq_nonneg (3 * x 1 - 4 * x 2),
    sq_nonneg (2 * x 2 - 3 * x 3), sq_nonneg (x 3 - 2 * x 4)]

private theorem weightedSpatialDot_cs (x y : Fin 5 → ℝ) :
    (weightedSpatialDot x y) ^ 2 ≤ weightedSpatialDot x x * weightedSpatialDot y y := by
  set a0 := (2 * x 0 - x 1) / 2
  set a1 := (3 * x 1 - 4 * x 2) / (2 * Real.sqrt 3)
  set a2 := (2 * x 2 - 3 * x 3) / Real.sqrt 6
  set a3 := (x 3 - 2 * x 4) / Real.sqrt 2
  set b0 := (2 * y 0 - y 1) / 2
  set b1 := (3 * y 1 - 4 * y 2) / (2 * Real.sqrt 3)
  set b2 := (2 * y 2 - 3 * y 3) / Real.sqrt 6
  set b3 := (y 3 - 2 * y 4) / Real.sqrt 2
  have hS2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hS3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hS6 : Real.sqrt 6 ^ 2 = 6 := Real.sq_sqrt (by norm_num)
  have hDot : weightedSpatialDot x y = a0 * b0 + a1 * b1 + a2 * b2 + a3 * b3 := by
    unfold weightedSpatialDot
    simp only [a0, a1, a2, a3, b0, b1, b2, b3]
    field_simp
    rw [hS2, hS3, hS6]
    ring
  have hXX : weightedSpatialDot x x = a0 ^ 2 + a1 ^ 2 + a2 ^ 2 + a3 ^ 2 := by
    unfold weightedSpatialDot
    simp only [a0, a1, a2, a3]
    field_simp
    rw [hS2, hS3, hS6]
    ring
  have hYY : weightedSpatialDot y y = b0 ^ 2 + b1 ^ 2 + b2 ^ 2 + b3 ^ 2 := by
    unfold weightedSpatialDot
    simp only [b0, b1, b2, b3]
    field_simp
    rw [hS2, hS3, hS6]
    ring
  rw [hDot, hXX, hYY]
  have hLagrange :
      (a0 ^ 2 + a1 ^ 2 + a2 ^ 2 + a3 ^ 2) * (b0 ^ 2 + b1 ^ 2 + b2 ^ 2 + b3 ^ 2) -
        (a0 * b0 + a1 * b1 + a2 * b2 + a3 * b3) ^ 2 =
      (a0 * b1 - a1 * b0) ^ 2 + (a0 * b2 - a2 * b0) ^ 2 + (a0 * b3 - a3 * b0) ^ 2 +
      (a1 * b2 - a2 * b1) ^ 2 + (a1 * b3 - a3 * b1) ^ 2 + (a2 * b3 - a3 * b2) ^ 2 := by
    ring
  nlinarith [sq_nonneg (a0 * b1 - a1 * b0), sq_nonneg (a0 * b2 - a2 * b0),
    sq_nonneg (a0 * b3 - a3 * b0), sq_nonneg (a1 * b2 - a2 * b1),
    sq_nonneg (a1 * b3 - a3 * b1), sq_nonneg (a2 * b3 - a3 * b2)]

private theorem future_causal_inner_nonpos {v w : Fin 5 → ℝ}
    (hv : lorentzInnerR v v ≤ 0) (hvt : 0 < v 4)
    (hw : lorentzInnerR w w ≤ 0) (hwt : 0 < w 4) :
    lorentzInnerR v w ≤ 0 := by
  rw [lorentzInnerR_eq_spatial_sub_time] at hv hw ⊢
  have hCS := weightedSpatialDot_cs v w
  have hSpV : weightedSpatialDot v v ≤ v 4 * v 4 := by linarith
  have hSpW : weightedSpatialDot w w ≤ w 4 * w 4 := by linarith
  have hVnn := weightedSpatialDot_self_nonneg v
  have hWnn := weightedSpatialDot_self_nonneg w
  have hSq : (weightedSpatialDot v w) ^ 2 ≤ (v 4 * w 4) ^ 2 := by nlinarith
  have hProdPos : 0 < v 4 * w 4 := mul_pos hvt hwt
  nlinarith

private theorem future_timelike_inner_neg {v w : Fin 5 → ℝ}
    (hv : lorentzInnerR v v < 0) (hvt : 0 < v 4)
    (hw : lorentzInnerR w w < 0) (hwt : 0 < w 4) :
    lorentzInnerR v w < 0 := by
  rw [lorentzInnerR_eq_spatial_sub_time] at hv hw ⊢
  have hCS := weightedSpatialDot_cs v w
  have hSpV : weightedSpatialDot v v < v 4 * v 4 := by linarith
  have hSpW : weightedSpatialDot w w < w 4 * w 4 := by linarith
  have hVnn := weightedSpatialDot_self_nonneg v
  have hWnn := weightedSpatialDot_self_nonneg w
  have hSq : (weightedSpatialDot v w) ^ 2 < (v 4 * w 4) ^ 2 := by nlinarith
  have hProdPos : 0 < v 4 * w 4 := mul_pos hvt hwt
  nlinarith

private theorem future_timelike_reverse_cs {v w : Fin 5 → ℝ}
    (hv : lorentzInnerR v v < 0) (hvt : 0 < v 4)
    (hw : lorentzInnerR w w < 0) (hwt : 0 < w 4) :
    lorentzInnerR v w ≤ -Real.sqrt ((-lorentzInnerR v v) * (-lorentzInnerR w w)) := by
  have hNeg : lorentzInnerR v w < 0 := future_timelike_inner_neg hv hvt hw hwt
  rw [lorentzInnerR_eq_spatial_sub_time] at hv hw hNeg ⊢
  have hCS := weightedSpatialDot_cs v w
  have hVnn := weightedSpatialDot_self_nonneg v
  have hWnn := weightedSpatialDot_self_nonneg w
  set sv : ℝ := Real.sqrt (weightedSpatialDot v v)
  set sw : ℝ := Real.sqrt (weightedSpatialDot w w)
  have hSqrtV : sv ^ 2 = weightedSpatialDot v v := Real.sq_sqrt hVnn
  have hSqrtW : sw ^ 2 = weightedSpatialDot w w := Real.sq_sqrt hWnn
  have hsvNn : 0 ≤ sv := Real.sqrt_nonneg _
  have hswNn : 0 ≤ sw := Real.sqrt_nonneg _
  have hsvLt : sv < v 4 := by
    rw [Real.sqrt_lt' hvt]
    nlinarith
  have hswLt : sw < w 4 := by
    rw [Real.sqrt_lt' hwt]
    nlinarith
  have hMid : weightedSpatialDot v w ≤ sv * sw := by
    have hSqProd : (sv * sw) ^ 2 = weightedSpatialDot v v * weightedSpatialDot w w := by
      calc
        (sv * sw) ^ 2 = sv ^ 2 * sw ^ 2 := by ring
        _ = weightedSpatialDot v v * weightedSpatialDot w w := by rw [hSqrtV, hSqrtW]
    have hRnn : 0 ≤ sv * sw := mul_nonneg hsvNn hswNn
    nlinarith
  have hGapPos : 0 ≤ v 4 * w 4 - sv * sw := by nlinarith
  have hGapLe : v 4 * w 4 - sv * sw ≤ v 4 * w 4 - weightedSpatialDot v w := by linarith
  have hSqLe : (v 4 * w 4 - sv * sw) ^ 2 ≤ (v 4 * w 4 - weightedSpatialDot v w) ^ 2 := by
    nlinarith
  have hIdent : (v 4 * w 4 - sv * sw) ^ 2 -
      (-(weightedSpatialDot v v - v 4 * v 4)) * (-(weightedSpatialDot w w - w 4 * w 4)) =
      (sv * w 4 - sw * v 4) ^ 2 := by
    rw [← hSqrtV, ← hSqrtW]
    ring
  have hMain : (-(weightedSpatialDot v v - v 4 * v 4)) *
      (-(weightedSpatialDot w w - w 4 * w 4)) ≤
      (v 4 * w 4 - weightedSpatialDot v w) ^ 2 := by
    nlinarith [sq_nonneg (sv * w 4 - sw * v 4)]
  have hSqrtLe : Real.sqrt ((-(weightedSpatialDot v v - v 4 * v 4)) *
      (-(weightedSpatialDot w w - w 4 * w 4))) ≤ v 4 * w 4 - weightedSpatialDot v w := by
    rw [Real.sqrt_le_left (by linarith)]
    exact hMain
  rw [lorentzInnerR_eq_spatial_sub_time v v, lorentzInnerR_eq_spatial_sub_time w w]
  linarith

private theorem orth_to_timelike_pos_def {v u : Fin 5 → ℝ}
    (hv : lorentzInnerR v v < 0) (horth : lorentzInnerR v u = 0) :
    0 ≤ lorentzInnerR u u ∧ (lorentzInnerR u u = 0 → u = 0) := by
  rw [lorentzInnerR_eq_spatial_sub_time] at hv horth ⊢
  have hCS := weightedSpatialDot_cs v u
  have hVnn := weightedSpatialDot_self_nonneg v
  have hUnn := weightedSpatialDot_self_nonneg u
  have hVtSqPos : 0 < v 4 * v 4 := by linarith
  have hDotEq : weightedSpatialDot v u = v 4 * u 4 := by linarith
  rw [hDotEq] at hCS
  have hLe : (u 4 * u 4) * (v 4 * v 4) ≤ weightedSpatialDot u u * (v 4 * v 4) := by
    have hStep : (v 4 * u 4) ^ 2 = (u 4 * u 4) * (v 4 * v 4) := by ring
    nlinarith
  have hNonneg : 0 ≤ weightedSpatialDot u u - u 4 * u 4 := by nlinarith
  refine ⟨hNonneg, ?_⟩
  intro hZero
  have hEq : weightedSpatialDot u u = u 4 * u 4 := by linarith
  have hUnnZero : weightedSpatialDot u u = 0 := by
    have hStrict : weightedSpatialDot u u * (v 4 * v 4 - weightedSpatialDot v v) ≤ 0 := by
      have hStep : (v 4 * u 4) ^ 2 = weightedSpatialDot u u * (v 4 * v 4) := by
        rw [hEq]; ring
      nlinarith
    nlinarith
  have hU4Zero : u 4 = 0 := by nlinarith
  unfold weightedSpatialDot at hUnnZero
  have h3 : u 3 - 2 * u 4 = 0 := by
    nlinarith [sq_nonneg (2 * u 0 - u 1), sq_nonneg (3 * u 1 - 4 * u 2),
      sq_nonneg (2 * u 2 - 3 * u 3), sq_nonneg (u 3 - 2 * u 4)]
  have h2 : 2 * u 2 - 3 * u 3 = 0 := by
    nlinarith [sq_nonneg (2 * u 0 - u 1), sq_nonneg (3 * u 1 - 4 * u 2),
      sq_nonneg (2 * u 2 - 3 * u 3), sq_nonneg (u 3 - 2 * u 4)]
  have h1 : 3 * u 1 - 4 * u 2 = 0 := by
    nlinarith [sq_nonneg (2 * u 0 - u 1), sq_nonneg (3 * u 1 - 4 * u 2),
      sq_nonneg (2 * u 2 - 3 * u 3), sq_nonneg (u 3 - 2 * u 4)]
  have h0 : 2 * u 0 - u 1 = 0 := by
    nlinarith [sq_nonneg (2 * u 0 - u 1), sq_nonneg (3 * u 1 - 4 * u 2),
      sq_nonneg (2 * u 2 - 3 * u 3), sq_nonneg (u 3 - 2 * u 4)]
  funext i
  match i with
  | ⟨0, _⟩ => change u 0 = 0; linarith
  | ⟨1, _⟩ => change u 1 = 0; linarith
  | ⟨2, _⟩ => change u 2 = 0; linarith
  | ⟨3, _⟩ => change u 3 = 0; linarith
  | ⟨4, _⟩ => change u 4 = 0; linarith

private theorem orth_to_ds4_pair_pos_def {n₁ n₂ u : Fin 5 → ℝ}
    (h1 : lorentzInnerR n₁ n₁ = 1) (h2 : lorentzInnerR n₂ n₂ = 1)
    (hk : 1 < lorentzInnerR n₁ n₂)
    (hu1 : lorentzInnerR n₁ u = 0) (hu2 : lorentzInnerR n₂ u = 0) :
    0 ≤ lorentzInnerR u u ∧ (lorentzInnerR u u = 0 → u = 0) := by
  have hv : lorentzInnerR (n₂ - n₁) (n₂ - n₁) < 0 := by
    rw [lorentzInnerR_sub_left, lorentzInnerR_sub_right, lorentzInnerR_sub_right,
      lorentzInnerR_symm n₂ n₁, h1, h2]
    linarith
  have horth : lorentzInnerR (n₂ - n₁) u = 0 := by
    rw [lorentzInnerR_sub_left, hu2, hu1, sub_self]
  exact orth_to_timelike_pos_def hv horth

private theorem matrix_preserves_lorentzInnerR {M : Matrix (Fin 5) (Fin 5) ℤ}
    (hM : Mᵀ * gramV * M = gramV) (x y : Fin 5 → ℝ) :
    lorentzInnerR ((M.map (Int.cast : ℤ → ℝ)).mulVec x) ((M.map (Int.cast : ℤ → ℝ)).mulVec y) =
      lorentzInnerR x y := by
  set MR : Matrix (Fin 5) (Fin 5) ℝ := M.map (Int.cast : ℤ → ℝ)
  have hMR : MRᵀ * gramVR * MR = gramVR := by
    ext i j
    have hEntry := congrFun (congrFun hM i) j
    have hCast : ((Mᵀ * gramV * M) i j : ℝ) = (gramV i j : ℝ) := by exact_mod_cast hEntry
    simpa [MR, gramVR, Matrix.mul_apply, Matrix.transpose_apply, Matrix.map_apply,
      Int.cast_sum, Int.cast_mul] using hCast
  unfold lorentzInnerR
  congr 1
  calc
    (MR.mulVec x) ⬝ᵥ gramVR.mulVec (MR.mulVec y)
        = (gramVR.mulVec (MR.mulVec y)) ⬝ᵥ (MR.mulVec x) := dotProduct_comm _ _
    _ = ((gramVR.mulVec (MR.mulVec y)) ᵥ* MR) ⬝ᵥ x := Matrix.dotProduct_mulVec _ _ _
    _ = (MRᵀ.mulVec (gramVR.mulVec (MR.mulVec y))) ⬝ᵥ x := by rw [← Matrix.mulVec_transpose]
    _ = ((MRᵀ * gramVR * MR).mulVec y) ⬝ᵥ x := by
          rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, Matrix.mul_assoc]
    _ = (gramVR.mulVec y) ⬝ᵥ x := by rw [hMR]
    _ = x ⬝ᵥ gramVR.mulVec y := dotProduct_comm _ _

private theorem orthochronous_preserves_future_timelike {M : Matrix (Fin 5) (Fin 5) ℤ}
    (hM : IsOrthochronous41 M) {v : Fin 5 → ℤ}
    (hv : gramPairing v v < 0) (hvt : 0 < v 4) :
    0 < (M.mulVec v) 4 := by
  set MR : Matrix (Fin 5) (Fin 5) ℝ := M.map (Int.cast : ℤ → ℝ)
  set vR : Fin 5 → ℝ := fun i => (v i : ℝ)
  set cR : Fin 5 → ℝ := fun i => (baseCellCenter i : ℝ)
  have hMvR : (fun i => ((M.mulVec v) i : ℝ)) = MR.mulVec vR := by
    funext i
    simp [MR, vR, Matrix.mulVec, dotProduct]
  have hMcR : (fun i => ((M.mulVec baseCellCenter) i : ℝ)) = MR.mulVec cR := by
    funext i
    simp [MR, cR, Matrix.mulVec, dotProduct]
  have hvR : lorentzInnerR vR vR < 0 := by
    rw [lorentzInnerR_cast]; exact div_neg_of_neg_of_pos (by exact_mod_cast hv) (by norm_num)
  have hcR : lorentzInnerR cR cR < 0 := by
    rw [lorentzInnerR_cast, anchor_norms.1]; norm_num
  have hMcNorm : lorentzInnerR (MR.mulVec cR) (MR.mulVec cR) < 0 := by
    rw [matrix_preserves_lorentzInnerR hM.1]; exact hcR
  have hMvNorm : lorentzInnerR (MR.mulVec vR) (MR.mulVec vR) < 0 := by
    rw [matrix_preserves_lorentzInnerR hM.1]; exact hvR
  have hMctPos : 0 < (MR.mulVec cR) 4 := by
    rw [← hMcR]; dsimp only; exact_mod_cast hM.2
  have hVcNeg : lorentzInnerR vR cR < 0 := by
    rw [lorentzInnerR_cast, gramPairing_baseCellCenter]
    have hvtR : (0 : ℝ) < (v 4 : ℝ) := by exact_mod_cast hvt
    push_cast; linarith
  have hMvMcNeg : lorentzInnerR (MR.mulVec vR) (MR.mulVec cR) < 0 := by
    rw [matrix_preserves_lorentzInnerR hM.1]; exact hVcNeg
  by_contra hNotPos
  have hLe : (M.mulVec v) 4 ≤ 0 := by omega
  have hMv4Le : (MR.mulVec vR) 4 ≤ 0 := by
    rw [← hMvR]; dsimp only; exact_mod_cast hLe
  have hMv4Ne : (MR.mulVec vR) 4 ≠ 0 := by
    intro h0
    have hPos : 0 ≤ lorentzInnerR (MR.mulVec vR) (MR.mulVec vR) := by
      rw [lorentzInnerR_eq_spatial_sub_time, h0]
      linarith [weightedSpatialDot_self_nonneg (MR.mulVec vR)]
    linarith
  have hNegMv4Pos : 0 < (-MR.mulVec vR) 4 := by
    simp only [Pi.neg_apply]
    exact lt_of_le_of_ne (by linarith) (by intro h; apply hMv4Ne; linarith)
  have hNegMvNorm : lorentzInnerR (-MR.mulVec vR) (-MR.mulVec vR) < 0 := by
    rw [lorentzInnerR_neg_left, lorentzInnerR_symm, lorentzInnerR_neg_left, neg_neg]
    exact hMvNorm
  have hOpp := future_timelike_inner_neg hNegMvNorm hNegMv4Pos hMcNorm hMctPos
  rw [lorentzInnerR_neg_left] at hOpp
  linarith

private theorem orthochronous_mul {A B : Matrix (Fin 5) (Fin 5) ℤ}
    (hA : IsOrthochronous41 A) (hB : IsOrthochronous41 B) :
    IsOrthochronous41 (A * B) := by
  refine ⟨?_, ?_⟩
  · simp only [Matrix.transpose_mul]
    calc
      Bᵀ * Aᵀ * gramV * (A * B) = Bᵀ * (Aᵀ * gramV * A) * B := by simp [Matrix.mul_assoc]
      _ = Bᵀ * gramV * B := by rw [hA.1]
      _ = gramV := hB.1
  · rw [← Matrix.mulVec_mulVec]
    have hBvNorm : gramPairing (B.mulVec baseCellCenter) (B.mulVec baseCellCenter) < 0 := by
      rw [gramPairing_mulVec_of_preserves hB.1, anchor_norms.1]
      decide
    exact orthochronous_preserves_future_timelike hA hBvNorm hB.2

private theorem evalWord_orthochronous (w : List (Fin 5)) :
    IsOrthochronous41 (evalWord w) := by
  induction w with
  | nil =>
      exact ⟨by simp [evalWord], by decide⟩
  | cons i rest ih =>
      exact orthochronous_mul ⟨coxeterGen_preserves_gramV i, coxeterGen_orthochronous i⟩ ih

private theorem orthochronous_preserves_causalLt {M : Matrix (Fin 5) (Fin 5) ℤ}
    (hM : IsOrthochronous41 M) {n₁ n₂ : Fin 5 → ℤ}
    (h1 : IsOnDS4 n₁) (h2 : IsOnDS4 n₂) :
    CausalLt (M.mulVec n₁) (M.mulVec n₂) ↔ CausalLt n₁ n₂ := by
  have hPair : gramPairing (M.mulVec n₁) (M.mulVec n₂) = gramPairing n₁ n₂ :=
    gramPairing_mulVec_of_preserves hM.1 n₁ n₂
  constructor
  · rintro ⟨hGe, hTime⟩
    rw [hPair] at hGe
    refine ⟨hGe, ?_⟩
    by_contra hNotLt
    have hDiffNorm : gramPairing (n₁ - n₂) (n₁ - n₂) < 0 := by
      have hSub : gramPairing (n₁ - n₂) (n₁ - n₂) =
          gramPairing n₁ n₁ - 2 * gramPairing n₁ n₂ + gramPairing n₂ n₂ := by
        rw [gramPairing_expand, gramPairing_expand, gramPairing_expand, gramPairing_expand]
        simp only [Pi.sub_apply]; ring
      rw [hSub, h1, h2]; omega
    have hNe4 : n₁ 4 ≠ n₂ 4 := by
      intro hEq4
      have hPos : 0 ≤ 6 * gramPairing (n₁ - n₂) (n₁ - n₂) := by
        rw [gramPairing_quad_sos]
        simp only [Pi.sub_apply, hEq4, sub_self, ne_eq, OfNat.ofNat_ne_zero, not_false_eq_true,
          zero_pow, mul_zero, sub_zero]
        nlinarith [sq_nonneg (2 * (n₁ 0 - n₂ 0) - (n₁ 1 - n₂ 1)),
          sq_nonneg (3 * (n₁ 1 - n₂ 1) - 4 * (n₁ 2 - n₂ 2)),
          sq_nonneg (2 * (n₁ 2 - n₂ 2) - 3 * (n₁ 3 - n₂ 3)),
          sq_nonneg ((n₁ 3 - n₂ 3) - 2 * (n₁ 4 - n₂ 4))]
      omega
    have hPos4 : 0 < (n₁ - n₂) 4 := by
      simp only [Pi.sub_apply]; omega
    have hFwd := orthochronous_preserves_future_timelike hM hDiffNorm hPos4
    have hLin : (M.mulVec (n₁ - n₂)) 4 = (M.mulVec n₁) 4 - (M.mulVec n₂) 4 := by
      rw [Matrix.mulVec_sub]; rfl
    rw [hLin] at hFwd
    omega
  · rintro ⟨hGe, hTime⟩
    refine ⟨by rw [hPair]; exact hGe, ?_⟩
    have hDiffNorm : gramPairing (n₂ - n₁) (n₂ - n₁) < 0 := by
      have hSub : gramPairing (n₂ - n₁) (n₂ - n₁) =
          gramPairing n₂ n₂ - 2 * gramPairing n₁ n₂ + gramPairing n₁ n₁ := by
        rw [gramPairing_expand, gramPairing_expand, gramPairing_expand, gramPairing_expand]
        simp only [Pi.sub_apply]; ring
      rw [hSub, h1, h2]; omega
    have hPos4 : 0 < (n₂ - n₁) 4 := by simp only [Pi.sub_apply]; omega
    have hFwd := orthochronous_preserves_future_timelike hM hDiffNorm hPos4
    have hLin : (M.mulVec (n₂ - n₁)) 4 = (M.mulVec n₂) 4 - (M.mulVec n₁) 4 := by
      rw [Matrix.mulVec_sub]; rfl
    rw [hLin] at hFwd
    omega

private theorem causal_chain_inner_lower {n₁ m n₂ : Fin 5 → ℤ}
    (h1 : IsOnDS4 n₁) (hm : IsOnDS4 m) (h2 : IsOnDS4 n₂)
    (h1m : CausalLt n₁ m) (hm2 : CausalLt m n₂) :
    14 ≤ gramPairing n₁ n₂ := by
  set x1 : Fin 5 → ℝ := fun i => (n₁ i : ℝ)
  set xm : Fin 5 → ℝ := fun i => (m i : ℝ)
  set x2 : Fin 5 → ℝ := fun i => (n₂ i : ℝ)
  set a : ℝ := lorentzInnerR x1 xm
  set b : ℝ := lorentzInnerR xm x2
  set u : Fin 5 → ℝ := x1 - a • xm
  set w : Fin 5 → ℝ := x2 - b • xm
  have hx1 : lorentzInnerR x1 x1 = 1 := by rw [lorentzInnerR_cast, h1]; norm_num
  have hxm : lorentzInnerR xm xm = 1 := by rw [lorentzInnerR_cast, hm]; norm_num
  have hx2 : lorentzInnerR x2 x2 = 1 := by rw [lorentzInnerR_cast, h2]; norm_num
  have haGe : (2 : ℝ) ≤ a := by
    dsimp only [a]; rw [lorentzInnerR_cast]
    have : (4 : ℝ) ≤ (gramPairing n₁ m : ℝ) := by exact_mod_cast h1m.1
    linarith
  have hbGe : (2 : ℝ) ≤ b := by
    dsimp only [b]; rw [lorentzInnerR_cast]
    have : (4 : ℝ) ≤ (gramPairing m n₂ : ℝ) := by exact_mod_cast hm2.1
    linarith
  have huOrth : lorentzInnerR u xm = 0 := by
    dsimp only [u]; rw [lorentzInnerR_sub_left, lorentzInnerR_smul_left, hxm]; ring
  have hwOrth : lorentzInnerR w xm = 0 := by
    dsimp only [w]
    rw [lorentzInnerR_sub_left, lorentzInnerR_smul_left, hxm, lorentzInnerR_symm x2 xm]
    ring
  have huNorm : lorentzInnerR u u = -(a ^ 2 - 1) := by
    dsimp only [u]
    simp only [lorentzInnerR_sub_left, lorentzInnerR_sub_right, lorentzInnerR_smul_left,
      lorentzInnerR_smul_right, lorentzInnerR_symm xm x1, hx1, hxm]
    ring
  have hwNorm : lorentzInnerR w w = -(b ^ 2 - 1) := by
    dsimp only [w]
    simp only [lorentzInnerR_sub_left, lorentzInnerR_sub_right, lorentzInnerR_smul_left,
      lorentzInnerR_smul_right, lorentzInnerR_symm x2 xm, hx2, hxm]
    ring
  have huNeg : lorentzInnerR (-u) (-u) < 0 := by
    rw [lorentzInnerR_neg_left, lorentzInnerR_symm, lorentzInnerR_neg_left, neg_neg, huNorm]
    nlinarith
  have hwNeg : lorentzInnerR w w < 0 := by rw [hwNorm]; nlinarith
  have hv1Norm : lorentzInnerR (xm - x1) (xm - x1) < 0 := by
    rw [lorentzInnerR_sub_left, lorentzInnerR_sub_right, lorentzInnerR_sub_right,
      lorentzInnerR_symm xm x1, hx1, hxm]
    linarith
  have hv1t : 0 < (xm - x1) 4 := by
    simp only [Pi.sub_apply, xm, x1]
    have : (n₁ 4 : ℝ) < (m 4 : ℝ) := by exact_mod_cast h1m.2
    linarith
  have hNegU_v1 : lorentzInnerR (-u) (xm - x1) < 0 := by
    have hEq : xm - x1 = (1 - a) • xm + (-u) := by
      funext i
      simp only [u, Pi.add_apply, Pi.sub_apply, Pi.smul_apply, Pi.neg_apply, smul_eq_mul]
      ring
    rw [hEq, lorentzInnerR_add_right, lorentzInnerR_smul_right, lorentzInnerR_neg_left, huOrth]
    linarith
  have hNegUt : 0 < (-u) 4 := by
    by_contra hNot
    have hNe : (-u) 4 ≠ 0 := by
      intro h0
      have hNonneg : 0 ≤ lorentzInnerR (-u) (-u) := by
        rw [lorentzInnerR_eq_spatial_sub_time, h0]
        linarith [weightedSpatialDot_self_nonneg (-u)]
      linarith
    have hUt : 0 < u 4 := by
      have : (-u) 4 ≤ 0 := le_of_not_gt hNot
      simp only [Pi.neg_apply] at this hNe
      exact lt_of_le_of_ne (by linarith) (by intro h; apply hNe; linarith)
    have hUneg : lorentzInnerR u u < 0 := by rw [huNorm]; nlinarith
    have hOpp := future_timelike_inner_neg hUneg hUt hv1Norm hv1t
    rw [lorentzInnerR_neg_left] at hNegU_v1
    linarith
  have hv2Norm : lorentzInnerR (x2 - xm) (x2 - xm) < 0 := by
    rw [lorentzInnerR_sub_left, lorentzInnerR_sub_right, lorentzInnerR_sub_right,
      lorentzInnerR_symm x2 xm, hx2, hxm]
    linarith
  have hv2t : 0 < (x2 - xm) 4 := by
    simp only [Pi.sub_apply, xm, x2]
    have : (m 4 : ℝ) < (n₂ 4 : ℝ) := by exact_mod_cast hm2.2
    linarith
  have hW_v2 : lorentzInnerR w (x2 - xm) < 0 := by
    have hEq : x2 - xm = (b - 1) • xm + w := by
      funext i; simp only [w, Pi.add_apply, Pi.sub_apply, Pi.smul_apply, smul_eq_mul]; ring
    rw [hEq, lorentzInnerR_add_right, lorentzInnerR_smul_right, hwOrth]
    linarith
  have hWt : 0 < w 4 := by
    by_contra hNot
    have hNe : w 4 ≠ 0 := by
      intro h0
      have hNonneg : 0 ≤ lorentzInnerR w w := by
        rw [lorentzInnerR_eq_spatial_sub_time, h0]
        linarith [weightedSpatialDot_self_nonneg w]
      linarith
    have hNegWt : 0 < (-w) 4 := by
      have : w 4 ≤ 0 := le_of_not_gt hNot
      simp only [Pi.neg_apply]
      exact lt_of_le_of_ne (by linarith) (by intro h; apply hNe; linarith)
    have hNegWnorm : lorentzInnerR (-w) (-w) < 0 := by
      rw [lorentzInnerR_neg_left, lorentzInnerR_symm, lorentzInnerR_neg_left, neg_neg]
      exact hwNeg
    have hOpp := future_timelike_inner_neg hNegWnorm hNegWt hv2Norm hv2t
    rw [lorentzInnerR_neg_left] at hOpp
    linarith
  have hRevCS := future_timelike_reverse_cs huNeg hNegUt hwNeg hWt
  rw [lorentzInnerR_neg_left] at hRevCS
  have ha3 : (3 : ℝ) ≤ a ^ 2 - 1 := by nlinarith
  have hb3 : (3 : ℝ) ≤ b ^ 2 - 1 := by nlinarith
  have hProdBound : (3 : ℝ) ≤ Real.sqrt ((-lorentzInnerR (-u) (-u)) * (-lorentzInnerR w w)) := by
    rw [lorentzInnerR_neg_left, lorentzInnerR_symm, lorentzInnerR_neg_left, neg_neg, huNorm, hwNorm]
    rw [Real.le_sqrt (by norm_num) (by nlinarith)]
    nlinarith
  have hInner12 : lorentzInnerR x1 x2 = a * b + lorentzInnerR u w := by
    have hx1Eq : x1 = a • xm + u := by funext i; simp [u]
    have hx2Eq : x2 = b • xm + w := by funext i; simp [w]
    calc
      lorentzInnerR x1 x2 = lorentzInnerR (a • xm + u) (b • xm + w) := by
        conv_lhs => rw [hx1Eq, hx2Eq]
      _ = a * b * lorentzInnerR xm xm + a * lorentzInnerR xm w + b * lorentzInnerR u xm +
          lorentzInnerR u w := by
        simp only [lorentzInnerR_add_left, lorentzInnerR_add_right, lorentzInnerR_smul_left,
          lorentzInnerR_smul_right]
        ring
      _ = a * b + lorentzInnerR u w := by
        rw [hxm, huOrth, lorentzInnerR_symm xm w, hwOrth]; ring
  have hGe7 : (7 : ℝ) ≤ lorentzInnerR x1 x2 := by
    rw [hInner12]
    nlinarith
  rw [lorentzInnerR_cast] at hGe7
  have hGe14R : (14 : ℝ) ≤ (gramPairing n₁ n₂ : ℝ) := by linarith
  exact_mod_cast hGe14R

private theorem weak_diamond_ellipsoid_and_sum_bound {n₁ m n₂ : Fin 5 → ℤ}
    (h1 : IsOnDS4 n₁) (hm : IsOnDS4 m) (h2 : IsOnDS4 n₂)
    (h12 : CausalLt n₁ n₂)
    (hp1 : 2 ≤ gramPairing n₁ m) (hp2 : 2 ≤ gramPairing m n₂)
    (ht1 : n₁ 4 < m 4) (ht2 : m 4 < n₂ 4) :
    gramPairing n₁ m + gramPairing m n₂ ≤ gramPairing n₁ n₂ + 2 ∧
    0 ≤ 1 - (2 * ((gramPairing n₁ n₂ : ℝ) / 2) * ((gramPairing n₁ m : ℝ) / 2) *
      ((gramPairing m n₂ : ℝ) / 2) - ((gramPairing n₁ m : ℝ) / 2) ^ 2 -
      ((gramPairing m n₂ : ℝ) / 2) ^ 2) / (((gramPairing n₁ n₂ : ℝ) / 2) ^ 2 - 1) := by
  set x1 : Fin 5 → ℝ := fun i => (n₁ i : ℝ)
  set xm : Fin 5 → ℝ := fun i => (m i : ℝ)
  set x2 : Fin 5 → ℝ := fun i => (n₂ i : ℝ)
  set k : ℝ := (gramPairing n₁ n₂ : ℝ) / 2
  set p1 : ℝ := (gramPairing n₁ m : ℝ) / 2
  set p2 : ℝ := (gramPairing m n₂ : ℝ) / 2
  have hx1 : lorentzInnerR x1 x1 = 1 := by rw [lorentzInnerR_cast, h1]; norm_num
  have hxm : lorentzInnerR xm xm = 1 := by rw [lorentzInnerR_cast, hm]; norm_num
  have hx2 : lorentzInnerR x2 x2 = 1 := by rw [lorentzInnerR_cast, h2]; norm_num
  have h12R : lorentzInnerR x1 x2 = k := lorentzInnerR_cast n₁ n₂
  have h1mR : lorentzInnerR x1 xm = p1 := lorentzInnerR_cast n₁ m
  have hm2R : lorentzInnerR xm x2 = p2 := lorentzInnerR_cast m n₂
  have hkGe : (2 : ℝ) ≤ k := by
    have : (4 : ℝ) ≤ (gramPairing n₁ n₂ : ℝ) := by exact_mod_cast h12.1
    dsimp only [k]; linarith
  have hp1Ge : (1 : ℝ) ≤ p1 := by
    have : (2 : ℝ) ≤ (gramPairing n₁ m : ℝ) := by exact_mod_cast hp1
    dsimp only [p1]; linarith
  have hp2Ge : (1 : ℝ) ≤ p2 := by
    have : (2 : ℝ) ≤ (gramPairing m n₂ : ℝ) := by exact_mod_cast hp2
    dsimp only [p2]; linarith
  constructor
  · have hv1 : lorentzInnerR (xm - x1) (xm - x1) ≤ 0 := by
      rw [lorentzInnerR_sub_left, lorentzInnerR_sub_right, lorentzInnerR_sub_right,
        lorentzInnerR_symm xm x1, hx1, hxm, h1mR]
      linarith
    have hv2 : lorentzInnerR (x2 - xm) (x2 - xm) ≤ 0 := by
      rw [lorentzInnerR_sub_left, lorentzInnerR_sub_right, lorentzInnerR_sub_right,
        lorentzInnerR_symm x2 xm, hx2, hxm, hm2R]
      linarith
    have hvt1 : 0 < (xm - x1) 4 := by
      simp only [Pi.sub_apply, xm, x1]; exact_mod_cast sub_pos.mpr ht1
    have hvt2 : 0 < (x2 - xm) 4 := by
      simp only [Pi.sub_apply, xm, x2]; exact_mod_cast sub_pos.mpr ht2
    have hCross := future_causal_inner_nonpos hv1 hvt1 hv2 hvt2
    have hSum : lorentzInnerR (x2 - x1) (x2 - x1) =
        lorentzInnerR (xm - x1) (xm - x1) + lorentzInnerR (x2 - xm) (x2 - xm) +
        2 * lorentzInnerR (xm - x1) (x2 - xm) := by
      have hSplit : x2 - x1 = (xm - x1) + (x2 - xm) := by funext i; simp [Pi.sub_apply, Pi.add_apply]
      rw [hSplit, lorentzInnerR_add_left, lorentzInnerR_add_right, lorentzInnerR_add_right,
        lorentzInnerR_symm (x2 - xm) (xm - x1)]
      ring
    have hLhs : lorentzInnerR (x2 - x1) (x2 - x1) = 2 * (1 - k) := by
      rw [lorentzInnerR_sub_left, lorentzInnerR_sub_right, lorentzInnerR_sub_right,
        lorentzInnerR_symm x2 x1, hx1, hx2, h12R]; ring
    have hR1 : lorentzInnerR (xm - x1) (xm - x1) = 2 * (1 - p1) := by
      rw [lorentzInnerR_sub_left, lorentzInnerR_sub_right, lorentzInnerR_sub_right,
        lorentzInnerR_symm xm x1, hx1, hxm, h1mR]; ring
    have hR2 : lorentzInnerR (x2 - xm) (x2 - xm) = 2 * (1 - p2) := by
      rw [lorentzInnerR_sub_left, lorentzInnerR_sub_right, lorentzInnerR_sub_right,
        lorentzInnerR_symm x2 xm, hx2, hxm, hm2R]; ring
    have hInR : (gramPairing n₁ m : ℝ) + (gramPairing m n₂ : ℝ) ≤ (gramPairing n₁ n₂ : ℝ) + 2 := by
      dsimp only [k, p1, p2] at hLhs hR1 hR2
      linarith
    exact_mod_cast hInR
  · have hDenPos : 0 < k ^ 2 - 1 := by nlinarith
    have hDenNe : k ^ 2 - 1 ≠ 0 := ne_of_gt hDenPos
    set α : ℝ := (k * p2 - p1) / (k ^ 2 - 1)
    set β : ℝ := (k * p1 - p2) / (k ^ 2 - 1)
    set u : Fin 5 → ℝ := xm - (α • x1 + β • x2)
    have hu1 : lorentzInnerR x1 u = 0 := by
      dsimp only [u]
      simp only [lorentzInnerR_sub_right, lorentzInnerR_add_right, lorentzInnerR_smul_right,
        h1mR, hx1, h12R]
      dsimp only [α, β]
      field_simp
      ring
    have hu2 : lorentzInnerR x2 u = 0 := by
      dsimp only [u]
      simp only [lorentzInnerR_sub_right, lorentzInnerR_add_right, lorentzInnerR_smul_right,
        lorentzInnerR_symm x2 xm, hm2R, lorentzInnerR_symm x2 x1, h12R, hx2]
      dsimp only [α, β]
      field_simp
      ring
    have huNonneg : 0 ≤ lorentzInnerR u u :=
      (orth_to_ds4_pair_pos_def hx1 hx2 (by linarith) hu1 hu2).1
    have huEq : lorentzInnerR u u =
        1 - (2 * k * p1 * p2 - p1 ^ 2 - p2 ^ 2) / (k ^ 2 - 1) := by
      dsimp only [u]
      simp only [lorentzInnerR_sub_left, lorentzInnerR_sub_right, lorentzInnerR_add_left,
        lorentzInnerR_add_right, lorentzInnerR_smul_left, lorentzInnerR_smul_right,
        lorentzInnerR_symm xm x1, lorentzInnerR_symm x2 xm, lorentzInnerR_symm x2 x1,
        hx1, hxm, hx2, h12R, h1mR, hm2R]
      dsimp only [α, β]
      field_simp
      ring
    linarith

private theorem sq_le_sq_abs_bound {a b : ℤ} (hb : 0 ≤ b) (h : a ^ 2 ≤ b ^ 2) :
    -b ≤ a ∧ a ≤ b := by
  constructor <;> nlinarith

private theorem weak_diamond_mem_box (n₁ n₂ m : Fin 5 → ℤ)
    (hm : m ∈ WeakCausalDiamond n₁ n₂) :
    m ∈ integerBoxFinset (diamondBoxRadius n₁ n₂) := by
  rcases hm with ⟨hDS4, _, _, ht1, ht2⟩
  set T : ℤ := max |n₁ 4| |n₂ 4|
  have hTnn : 0 ≤ T := le_trans (abs_nonneg (n₁ 4)) (le_max_left _ _)
  have hm4Lo : -T ≤ m 4 := by
    have h1 : -|n₁ 4| ≤ n₁ 4 := neg_abs_le (n₁ 4)
    have h2 : |n₁ 4| ≤ T := le_max_left _ _
    omega
  have hm4Hi : m 4 ≤ T := by
    have h1 : n₂ 4 ≤ |n₂ 4| := le_abs_self (n₂ 4)
    have h2 : |n₂ 4| ≤ T := le_max_right _ _
    omega
  have hm4Sq : (m 4) ^ 2 ≤ T ^ 2 := by nlinarith
  have hSos := gramPairing_quad_sos m
  rw [hDS4] at hSos
  have hSumEq :
      3 * (2 * m 0 - m 1) ^ 2 + (3 * m 1 - 4 * m 2) ^ 2 +
        2 * (2 * m 2 - 3 * m 3) ^ 2 + 6 * (m 3 - 2 * m 4) ^ 2 = 12 * (1 + (m 4) ^ 2) := by
    linarith
  have hSumLe :
      3 * (2 * m 0 - m 1) ^ 2 + (3 * m 1 - 4 * m 2) ^ 2 +
        2 * (2 * m 2 - 3 * m 3) ^ 2 + 6 * (m 3 - 2 * m 4) ^ 2 ≤ 12 * (1 + T ^ 2) := by
    nlinarith
  have h3d : (m 3 - 2 * m 4) ^ 2 ≤ (2 * (1 + T)) ^ 2 := by
    nlinarith [sq_nonneg (2 * m 0 - m 1), sq_nonneg (3 * m 1 - 4 * m 2),
      sq_nonneg (2 * m 2 - 3 * m 3)]
  have ⟨h3Lo, h3Hi⟩ := sq_le_sq_abs_bound (by omega) h3d
  have hm3Lo : -(4 * (1 + T)) ≤ m 3 := by omega
  have hm3Hi : m 3 ≤ 4 * (1 + T) := by omega
  have h2d : (2 * m 2 - 3 * m 3) ^ 2 ≤ (3 * (1 + T)) ^ 2 := by
    nlinarith [sq_nonneg (2 * m 0 - m 1), sq_nonneg (3 * m 1 - 4 * m 2),
      sq_nonneg (m 3 - 2 * m 4)]
  have ⟨h2Lo, h2Hi⟩ := sq_le_sq_abs_bound (by omega) h2d
  have hm2Lo : -(8 * (1 + T)) ≤ m 2 := by omega
  have hm2Hi : m 2 ≤ 8 * (1 + T) := by omega
  have h1d : (3 * m 1 - 4 * m 2) ^ 2 ≤ (4 * (1 + T)) ^ 2 := by
    nlinarith [sq_nonneg (2 * m 0 - m 1), sq_nonneg (2 * m 2 - 3 * m 3),
      sq_nonneg (m 3 - 2 * m 4)]
  have ⟨h1Lo, h1Hi⟩ := sq_le_sq_abs_bound (by omega) h1d
  have hm1Lo : -(12 * (1 + T)) ≤ m 1 := by omega
  have hm1Hi : m 1 ≤ 12 * (1 + T) := by omega
  have h0d : (2 * m 0 - m 1) ^ 2 ≤ (2 * (1 + T)) ^ 2 := by
    nlinarith [sq_nonneg (3 * m 1 - 4 * m 2), sq_nonneg (2 * m 2 - 3 * m 3),
      sq_nonneg (m 3 - 2 * m 4)]
  have ⟨h0Lo, h0Hi⟩ := sq_le_sq_abs_bound (by omega) h0d
  have hm0Lo : -(7 * (1 + T)) ≤ m 0 := by omega
  have hm0Hi : m 0 ≤ 7 * (1 + T) := by omega
  unfold integerBoxFinset diamondBoxRadius
  rw [Fintype.mem_piFinset]
  intro i
  rw [Finset.mem_Icc]
  match i with
  | ⟨0, _⟩ => change -(12 * (1 + T)) ≤ m 0 ∧ m 0 ≤ 12 * (1 + T); omega
  | ⟨1, _⟩ => change -(12 * (1 + T)) ≤ m 1 ∧ m 1 ≤ 12 * (1 + T); omega
  | ⟨2, _⟩ => change -(12 * (1 + T)) ≤ m 2 ∧ m 2 ≤ 12 * (1 + T); omega
  | ⟨3, _⟩ => change -(12 * (1 + T)) ≤ m 3 ∧ m 3 ≤ 12 * (1 + T); omega
  | ⟨4, _⟩ => change -(12 * (1 + T)) ≤ m 4 ∧ m 4 ≤ 12 * (1 + T); omega

private theorem evalWord_append (u v : List (Fin 5)) :
    evalWord (u ++ v) = evalWord u * evalWord v := by
  induction u with
  | nil => simp [evalWord]
  | cons i rest ih => simp [evalWord, ih, Matrix.mul_assoc]

private theorem applyWord_append (u v : List (Fin 5)) (x : Fin 5 → ℤ) :
    applyWord (u ++ v) x = applyWord u (applyWord v x) := by
  unfold applyWord
  rw [evalWord_append, Matrix.mulVec_mulVec]

private theorem chain_midpoint_eq :
    chainMidpointWitness = applyWord chainMidpointWord baseFacetNormal := by
  have hSplit : chainMidpointWord = [4, 3, 2, 1, 2] ++ [0, 1, 2, 3] := rfl
  rw [hSplit, applyWord_append]
  have h1 : applyWord [0, 1, 2, 3] baseFacetNormal =
      (fun i : Fin 5 => match i.val with | 0 => 2 | 1 => 2 | 2 => 1 | 3 => 1 | _ => 1) := by
    funext i; fin_cases i <;> decide
  rw [h1]
  funext i; fin_cases i <;> decide

private theorem chain_future_eq :
    chainFutureWitness = applyWord chainFutureWord baseFacetNormal := by
  have hSplit : chainFutureWord =
      [4, 3, 2, 1, 2] ++ ([0, 1, 2, 3, 4] ++ ([3, 2, 1, 0] ++ [2, 1, 2, 3])) := rfl
  rw [hSplit, applyWord_append, applyWord_append, applyWord_append]
  have h1 : applyWord [2, 1, 2, 3] baseFacetNormal =
      (fun i : Fin 5 => match i.val with | 0 => 0 | 1 => 2 | 2 => 2 | 3 => 1 | _ => 1) := by
    funext i; fin_cases i <;> decide
  rw [h1]
  have h2 : applyWord [3, 2, 1, 0]
      (fun i : Fin 5 => match i.val with | 0 => 0 | 1 => 2 | 2 => 2 | 3 => 1 | _ => 1) =
      (fun i : Fin 5 => match i.val with | 0 => 2 | 1 => 4 | 2 => 3 | 3 => 3 | _ => 1) := by
    funext i; fin_cases i <;> decide
  rw [h2]
  have h3 : applyWord [0, 1, 2, 3, 4]
      (fun i : Fin 5 => match i.val with | 0 => 2 | 1 => 4 | 2 => 3 | 3 => 3 | _ => 1) =
      (fun i : Fin 5 => match i.val with | 0 => 8 | 1 => 10 | 2 => 6 | 3 => 5 | _ => 5) := by
    funext i; fin_cases i <;> decide
  rw [h3]
  funext i; fin_cases i <;> decide

private theorem chain_witness_verified :
    chainMidpointWitness = applyWord chainMidpointWord baseFacetNormal ∧
    chainFutureWitness = applyWord chainFutureWord baseFacetNormal ∧
    IsOnDS4 baseFacetNormal ∧
    IsOnDS4 chainMidpointWitness ∧
    IsOnDS4 chainFutureWitness ∧
    CausalLt baseFacetNormal chainMidpointWitness ∧
    CausalLt chainMidpointWitness chainFutureWitness ∧
    gramPairing baseFacetNormal chainMidpointWitness = 4 ∧
    gramPairing chainMidpointWitness chainFutureWitness = 4 ∧
    gramPairing baseFacetNormal chainFutureWitness = 14 := by
  refine ⟨chain_midpoint_eq, chain_future_eq, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · exact anchor_norms.2.2
  · rw [IsOnDS4, gramPairing_expand]; decide
  · rw [IsOnDS4, gramPairing_expand]; decide
  · refine ⟨?_, by decide⟩; rw [gramPairing_expand]; decide
  · refine ⟨?_, by decide⟩; rw [gramPairing_expand]; decide
  · rw [gramPairing_expand]; decide
  · rw [gramPairing_expand]; decide
  · rw [gramPairing_expand]; decide

private def stabilizerInfiniteMat : Matrix (Fin 5) (Fin 5) ℤ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 0, 2 => -4
    | 0, 3 => 8
    | 1, 1 => 1
    | 1, 2 => -8
    | 1, 3 => 16
    | 2, 2 => -5
    | 2, 3 => 12
    | 3, 2 => -8
    | 3, 3 => 19
    | 4, 2 => -8
    | 4, 3 => 18
    | 4, 4 => 1
    | _, _ => 0

private def stabChunkA : Matrix (Fin 5) (Fin 5) ℤ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => 1
    | 2, 2 => 1
    | 3, 2 => 2
    | 3, 3 => -1
    | 4, 2 => 2
    | 4, 3 => -2
    | 4, 4 => 1
    | _, _ => 0

private def stabChunkB1 : Matrix (Fin 5) (Fin 5) ℤ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => 1
    | 0, 2 => -2
    | 0, 3 => 2
    | 1, 0 => 1
    | 1, 2 => -2
    | 1, 3 => 4
    | 2, 2 => -1
    | 2, 3 => 3
    | 3, 3 => 1
    | 4, 4 => 1
    | _, _ => 0

private def stabChunkB2 : Matrix (Fin 5) (Fin 5) ℤ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => -1
    | 0, 1 => 1
    | 1, 0 => -1
    | 1, 2 => 2
    | 2, 0 => -1
    | 2, 2 => 1
    | 2, 3 => 1
    | 3, 0 => -2
    | 3, 2 => 2
    | 3, 3 => 1
    | 4, 0 => -2
    | 4, 2 => 2
    | 4, 4 => 1
    | _, _ => 0

private def stabChunkB3 : Matrix (Fin 5) (Fin 5) ℤ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 0 => 1
    | 1, 1 => 1
    | 1, 2 => -2
    | 1, 3 => 2
    | 2, 0 => 1
    | 2, 2 => -1
    | 2, 3 => 2
    | 3, 3 => 1
    | 4, 4 => 1
    | _, _ => 0

private theorem stabilizerInfiniteGen_eq_mat :
    stabilizerInfiniteGen = stabilizerInfiniteMat := by
  have hSplit : stabilizerInfiniteWord =
      [3, 4, 3] ++ ([2, 1, 2, 0, 1, 2] ++ ([3, 4, 3, 2, 1, 0] ++ [2, 1, 2])) := rfl
  unfold stabilizerInfiniteGen
  rw [hSplit, evalWord_append, evalWord_append, evalWord_append]
  have hA : evalWord [3, 4, 3] = stabChunkA := by
    ext r c; fin_cases r <;> fin_cases c <;> decide
  have hB1 : evalWord [2, 1, 2, 0, 1, 2] = stabChunkB1 := by
    ext r c; fin_cases r <;> fin_cases c <;> decide
  have hB2 : evalWord [3, 4, 3, 2, 1, 0] = stabChunkB2 := by
    ext r c; fin_cases r <;> fin_cases c <;> decide
  have hB3 : evalWord [2, 1, 2] = stabChunkB3 := by
    ext r c; fin_cases r <;> fin_cases c <;> decide
  rw [hA, hB1, hB2, hB3]
  ext r c; fin_cases r <;> fin_cases c <;> decide

private theorem stabilizerInfiniteGen_fixes_n0 :
    stabilizerInfiniteGen.mulVec baseFacetNormal = baseFacetNormal := by
  rw [stabilizerInfiniteGen_eq_mat]
  funext i; fin_cases i <;> decide

private theorem stabilizerInfiniteGen_cubic :
    stabilizerInfiniteGen ^ 3 =
      (15 : ℤ) • stabilizerInfiniteGen ^ 2 - (15 : ℤ) • stabilizerInfiniteGen + 1 := by
  rw [stabilizerInfiniteGen_eq_mat]
  ext r c
  fin_cases r <;> fin_cases c <;> decide

private theorem stabilizerInfiniteGen_traces_base :
    Matrix.trace (stabilizerInfiniteGen ^ 0) = 5 ∧
    Matrix.trace (stabilizerInfiniteGen ^ 1) = 17 ∧
    Matrix.trace (stabilizerInfiniteGen ^ 2) = 197 := by
  rw [stabilizerInfiniteGen_eq_mat]
  refine ⟨?_, ?_, ?_⟩ <;>
    (simp only [Matrix.trace, Matrix.diag, Fin.sum_univ_five]; decide)

private theorem stabilizerInfiniteGen_pow_step (k : ℕ) :
    stabilizerInfiniteGen ^ (k + 3) =
      (15 : ℤ) • stabilizerInfiniteGen ^ (k + 2) -
        (15 : ℤ) • stabilizerInfiniteGen ^ (k + 1) +
        stabilizerInfiniteGen ^ k := by
  calc
    stabilizerInfiniteGen ^ (k + 3) = stabilizerInfiniteGen ^ 3 * stabilizerInfiniteGen ^ k := by
      rw [← pow_add, add_comm]
    _ = ((15 : ℤ) • stabilizerInfiniteGen ^ 2 - (15 : ℤ) • stabilizerInfiniteGen + 1) *
        stabilizerInfiniteGen ^ k := by rw [stabilizerInfiniteGen_cubic]
    _ = (15 : ℤ) • (stabilizerInfiniteGen ^ 2 * stabilizerInfiniteGen ^ k) -
        (15 : ℤ) • (stabilizerInfiniteGen * stabilizerInfiniteGen ^ k) +
        stabilizerInfiniteGen ^ k := by
      rw [add_mul, sub_mul, one_mul, smul_mul_assoc, smul_mul_assoc]
    _ = (15 : ℤ) • stabilizerInfiniteGen ^ (k + 2) -
        (15 : ℤ) • stabilizerInfiniteGen ^ (k + 1) +
        stabilizerInfiniteGen ^ k := by
      rw [← pow_add, add_comm 2 k, ← pow_succ']

private theorem stabilizerInfiniteGen_trace_recurrence (k : ℕ) :
    Matrix.trace (stabilizerInfiniteGen ^ (k + 3)) =
      15 * Matrix.trace (stabilizerInfiniteGen ^ (k + 2)) -
        15 * Matrix.trace (stabilizerInfiniteGen ^ (k + 1)) +
        Matrix.trace (stabilizerInfiniteGen ^ k) := by
  rw [stabilizerInfiniteGen_pow_step k]
  simp only [Matrix.trace_add, Matrix.trace_sub, Matrix.trace_smul, smul_eq_mul]

private theorem stabilizerInfiniteGen_trace_diffs (k : ℕ) :
    12 ≤ Matrix.trace (stabilizerInfiniteGen ^ (k + 1)) -
        Matrix.trace (stabilizerInfiniteGen ^ k) ∧
    Matrix.trace (stabilizerInfiniteGen ^ (k + 1)) -
        Matrix.trace (stabilizerInfiniteGen ^ k) <
      Matrix.trace (stabilizerInfiniteGen ^ (k + 2)) -
        Matrix.trace (stabilizerInfiniteGen ^ (k + 1)) := by
  induction k with
  | zero =>
      have hB := stabilizerInfiniteGen_traces_base
      simp only [Nat.zero_add]
      omega
  | succ m ih =>
      have hRec := stabilizerInfiniteGen_trace_recurrence m
      have hEq1 : m + 1 + 1 = m + 2 := rfl
      have hEq2 : m + 1 + 2 = m + 3 := rfl
      rw [hEq1, hEq2]
      omega

private theorem stabilizerInfiniteGen_trace_growth (k : ℕ) :
    5 + 12 * (k : ℤ) ≤ Matrix.trace (stabilizerInfiniteGen ^ k) := by
  induction k with
  | zero =>
      have h0 := stabilizerInfiniteGen_traces_base.1
      omega
  | succ m ih =>
      have hDiff := (stabilizerInfiniteGen_trace_diffs m).1
      push_cast
      omega

private theorem stabilizerInfiniteGen_trace_strictMono :
    StrictMono (fun k : ℕ => Matrix.trace (stabilizerInfiniteGen ^ k)) := by
  refine strictMono_nat_of_lt_succ ?_
  intro k
  have hDiff := (stabilizerInfiniteGen_trace_diffs k).1
  omega

private theorem stabilizerInfiniteGen_pow_in_stabilizer (k : ℕ) :
    stabilizerInfiniteGen ^ k ∈ stabilizerOfBaseNormal := by
  induction k with
  | zero =>
      exact ⟨⟨[], by simp [evalWord]⟩, by simp⟩
  | succ m ih =>
      rcases ih with ⟨⟨wm, hwm⟩, hFix⟩
      refine ⟨⟨wm ++ stabilizerInfiniteWord, ?_⟩, ?_⟩
      · rw [pow_succ, hwm, stabilizerInfiniteGen, evalWord_append]
      · rw [pow_succ, ← Matrix.mulVec_mulVec, stabilizerInfiniteGen_fixes_n0, hFix]

/--
Scope: Proves `O⁺(4, 1)`-invariance and strict partial-order axioms of the `⟨n₁, n₂⟩ ≥ 2` causal
relation `CausalLt` on ambient `ℤ⁵ ∩ dS₄`, proves the exact parity-lattice equivalence
`InParityLattice n₁ → (2 < gramPairing n₁ n₂ ↔ 4 ≤ gramPairing n₁ n₂)` showing `CausalLt`
captures every strictly timelike pair (`⟨n₁, n₂⟩ > 1`) on `L_{3434} ∩ dS₄` and `Γ · n₀`, proves
positive definiteness of `E³ = span(n₁, n₂)^⊥` with the exact compact ellipsoid bound and
`p₁ + p₂ ≤ k + 1`, proves explicit finite integer box containment yielding `Set.Finite` for every
strict and weak causal diamond in `ℤ⁵ ∩ dS₄`, proves the exact `k = 7` hyperbolic 2-step chain
threshold for `CausalLt` (hence zero strictly timelike 2-step chains for `k < 7` on
`L_{3434} ∩ dS₄` and `Γ · n₀`) with an explicit `Γ · n₀` witness `n₀ ≺ m ≺ n₂`, and proves the
infinite-order stabilizer obstruction via an explicit element `h ∈ Stab_Γ(n₀)` (`Tr(h) = 17`,
`Tr(h^k) ≥ 5 + 12 k`, `h^k ≠ 1` for all `k > 0`, proving `Stab_Γ(n₀)` is infinite).

Does not prove: Zero strictly timelike 2-step chains for `k < 7` on ambient `ℤ⁵ ∩ dS₄` outside
`L_{3434}` (where half-integer pairings `⟨n₁, n₂⟩ = 3/2` are permitted), exact cardinality counts
of individual causal diamonds for all `k ≥ 2`, or a finite-valence local causal dynamics directly
on the polar orbit `Γ · n₀`.
-/
theorem thm_pdsq_polar_ds4_causal_diamonds_finite_and_stabilizer_obstruction :
    (∀ x : Fin 5 → ℤ, gramPairing x baseCellCenter = -2 * x 4) ∧
    (∀ n₁ n₂ : Fin 5 → ℤ, InParityLattice n₁ →
      (2 < gramPairing n₁ n₂ ↔ 4 ≤ gramPairing n₁ n₂)) ∧
    (∀ w : List (Fin 5), IsOrthochronous41 (evalWord w)) ∧
    (∀ M : Matrix (Fin 5) (Fin 5) ℤ, IsOrthochronous41 M →
      ∀ n₁ n₂ : Fin 5 → ℤ, IsOnDS4 n₁ → IsOnDS4 n₂ →
        (CausalLt (M.mulVec n₁) (M.mulVec n₂) ↔ CausalLt n₁ n₂)) ∧
    ((∀ n : Fin 5 → ℤ, IsOnDS4 n → ¬ CausalLt n n) ∧
     (∀ n₁ n₂ : Fin 5 → ℤ, CausalLt n₁ n₂ → ¬ CausalLt n₂ n₁) ∧
     (∀ n₁ m n₂ : Fin 5 → ℤ, IsOnDS4 n₁ → IsOnDS4 m → IsOnDS4 n₂ →
       CausalLt n₁ m → CausalLt m n₂ → CausalLt n₁ n₂)) ∧
    (∀ n₁ n₂ : Fin 5 → ℝ,
      lorentzInnerR n₁ n₁ = 1 → lorentzInnerR n₂ n₂ = 1 → 1 < lorentzInnerR n₁ n₂ →
      ∀ u : Fin 5 → ℝ, lorentzInnerR n₁ u = 0 → lorentzInnerR n₂ u = 0 →
        0 ≤ lorentzInnerR u u ∧ (lorentzInnerR u u = 0 → u = 0)) ∧
    (∀ n₁ m n₂ : Fin 5 → ℤ,
      IsOnDS4 n₁ → IsOnDS4 m → IsOnDS4 n₂ → CausalLt n₁ n₂ →
      2 ≤ gramPairing n₁ m → 2 ≤ gramPairing m n₂ → n₁ 4 < m 4 → m 4 < n₂ 4 →
        gramPairing n₁ m + gramPairing m n₂ ≤ gramPairing n₁ n₂ + 2 ∧
        0 ≤ 1 - (2 * ((gramPairing n₁ n₂ : ℝ) / 2) * ((gramPairing n₁ m : ℝ) / 2) *
          ((gramPairing m n₂ : ℝ) / 2) - ((gramPairing n₁ m : ℝ) / 2) ^ 2 -
          ((gramPairing m n₂ : ℝ) / 2) ^ 2) / (((gramPairing n₁ n₂ : ℝ) / 2) ^ 2 - 1)) ∧
    (∀ n₁ n₂ : Fin 5 → ℤ,
      (∀ m ∈ WeakCausalDiamond n₁ n₂, m ∈ integerBoxFinset (diamondBoxRadius n₁ n₂)) ∧
      (CausalDiamond n₁ n₂).Finite ∧
      (WeakCausalDiamond n₁ n₂).Finite) ∧
    (2 * (2 : ℝ) ^ 2 - 1 = 7 ∧
     (∀ a b k : ℤ, 2 ≤ a → 2 ≤ b →
       (a : ℝ) * (b : ℝ) + Real.sqrt (((a : ℝ) ^ 2 - 1) * ((b : ℝ) ^ 2 - 1)) ≤ (k : ℝ) →
         7 ≤ k) ∧
     (∀ n₁ m n₂ : Fin 5 → ℤ, IsOnDS4 n₁ → IsOnDS4 m → IsOnDS4 n₂ →
       CausalLt n₁ m → CausalLt m n₂ → 14 ≤ gramPairing n₁ n₂)) ∧
    (chainMidpointWitness = applyWord chainMidpointWord baseFacetNormal ∧
     chainFutureWitness = applyWord chainFutureWord baseFacetNormal ∧
     IsOnDS4 baseFacetNormal ∧ IsOnDS4 chainMidpointWitness ∧ IsOnDS4 chainFutureWitness ∧
     CausalLt baseFacetNormal chainMidpointWitness ∧
     CausalLt chainMidpointWitness chainFutureWitness ∧
     gramPairing baseFacetNormal chainMidpointWitness = 4 ∧
     gramPairing chainMidpointWitness chainFutureWitness = 4 ∧
     gramPairing baseFacetNormal chainFutureWitness = 14) ∧
    (stabilizerInfiniteGen ∈ stabilizerOfBaseNormal ∧
     Matrix.trace stabilizerInfiniteGen = 17 ∧
     (∀ k : ℕ, 5 + 12 * (k : ℤ) ≤ Matrix.trace (stabilizerInfiniteGen ^ k)) ∧
     (∀ k : ℕ, 0 < k → stabilizerInfiniteGen ^ k ≠ 1) ∧
     (∀ k : ℕ, (stabilizerInfiniteGen ^ k).mulVec baseFacetNormal = baseFacetNormal) ∧
     stabilizerOfBaseNormal.Infinite) := by
  refine ⟨gramPairing_baseCellCenter, ?_, evalWord_orthochronous,
    fun _ hM _ _ h1 h2 => orthochronous_preserves_causalLt hM h1 h2,
    ?_, fun _ _ h1 h2 hk _ hu1 hu2 => orth_to_ds4_pair_pos_def h1 h2 hk hu1 hu2,
    fun _ _ _ h1 hm h2 h12 hp1 hp2 ht1 ht2 =>
      weak_diamond_ellipsoid_and_sum_bound h1 hm h2 h12 hp1 hp2 ht1 ht2,
    ?_, ?_, chain_witness_verified, ?_⟩
  · intro n₁ n₂ hPar
    rcases two_dvd_gramPairing_of_parity (y := n₂) hPar with ⟨q, hq⟩
    rw [hq]
    omega
  · refine ⟨?_, ?_, ?_⟩
    · intro n hn hLt
      rw [IsOnDS4] at hn
      exact absurd hLt.1 (by omega)
    · intro n₁ n₂ h12 h21
      unfold CausalLt at h12 h21
      omega
    · intro n₁ m n₂ h1 hm h2 h1m hm2
      exact ⟨le_trans (by decide : (4 : ℤ) ≤ 14) (causal_chain_inner_lower h1 hm h2 h1m hm2),
        lt_trans h1m.2 hm2.2⟩
  · intro n₁ n₂
    have hWeakSub : WeakCausalDiamond n₁ n₂ ⊆ (integerBoxFinset (diamondBoxRadius n₁ n₂) : Set _) :=
      fun m hm => weak_diamond_mem_box n₁ n₂ m hm
    have hWeakFin : (WeakCausalDiamond n₁ n₂).Finite :=
      (integerBoxFinset (diamondBoxRadius n₁ n₂)).finite_toSet.subset hWeakSub
    have hStrictSub : CausalDiamond n₁ n₂ ⊆ WeakCausalDiamond n₁ n₂ := by
      intro m hm
      exact ⟨hm.1, le_trans (by decide : (2 : ℤ) ≤ 4) hm.2.1.1,
        le_trans (by decide : (2 : ℤ) ≤ 4) hm.2.2.1, hm.2.1.2, hm.2.2.2⟩
    exact ⟨fun m hm => weak_diamond_mem_box n₁ n₂ m hm, hWeakFin.subset hStrictSub, hWeakFin⟩
  · refine ⟨by norm_num, ?_, fun _ _ _ h1 hm h2 h1m hm2 =>
      causal_chain_inner_lower h1 hm h2 h1m hm2⟩
    intro a b k ha hb hLe
    have haR : (2 : ℝ) ≤ (a : ℝ) := by exact_mod_cast ha
    have hbR : (2 : ℝ) ≤ (b : ℝ) := by exact_mod_cast hb
    have ha3 : (3 : ℝ) ≤ (a : ℝ) ^ 2 - 1 := by nlinarith
    have hb3 : (3 : ℝ) ≤ (b : ℝ) ^ 2 - 1 := by nlinarith
    have hSqrt : (3 : ℝ) ≤ Real.sqrt (((a : ℝ) ^ 2 - 1) * ((b : ℝ) ^ 2 - 1)) := by
      rw [Real.le_sqrt (by norm_num) (by nlinarith)]
      nlinarith
    have h7R : (7 : ℝ) ≤ (k : ℝ) := by nlinarith
    exact_mod_cast h7R
  · refine ⟨⟨⟨stabilizerInfiniteWord, rfl⟩, stabilizerInfiniteGen_fixes_n0⟩, ?_,
      stabilizerInfiniteGen_trace_growth, ?_, ?_, ?_⟩
    · simpa only [pow_one] using stabilizerInfiniteGen_traces_base.2.1
    · intro k hk hEq
      have hTr1 : Matrix.trace (stabilizerInfiniteGen ^ k) = 5 := by
        rw [hEq]
        simpa only [pow_zero] using stabilizerInfiniteGen_traces_base.1
      have hGrow := stabilizerInfiniteGen_trace_growth k
      omega
    · intro k
      exact (stabilizerInfiniteGen_pow_in_stabilizer k).2
    · refine Set.infinite_of_injective_forall_mem
        (f := fun k : ℕ => stabilizerInfiniteGen ^ k) ?_ stabilizerInfiniteGen_pow_in_stabilizer
      intro j k hEq
      have hTr : Matrix.trace (stabilizerInfiniteGen ^ j) =
          Matrix.trace (stabilizerInfiniteGen ^ k) := congrArg Matrix.trace hEq
      exact stabilizerInfiniteGen_trace_strictMono.injective hTr

/-! ## Section 3: `D₄` Plaquette Normalization, Spin-1 Qutrit Mean-Field Theory, and 2-Loop `SU(3)` D-Theory -/

/-- Exact integer inner product between two `D₄` roots (each of squared norm `2`). -/
def d4RootDot (i j : Fin 24) : ℤ :=
  ∑ μ : Fin 4, Vibe.Base.D4.root24 i μ * Vibe.Base.D4.root24 j μ

/-- All `D₄` roots forming an equilateral triangle with root `i` (`u · v = 1`, unit angle `60°`). -/
def d4LinkTriangles (i : Fin 24) : Finset (Fin 24) :=
  Finset.univ.filter (fun j => d4RootDot i j = 1)

/-- All unordered pairs `{i, j}` (`i < j`) of `D₄` roots forming an equilateral triangle incident
    to the origin (`96` incident triangles, i.e., `96 / 3 = 32` triangles per lattice site). -/
def d4OriginTriangles : Finset (Fin 24 × Fin 24) :=
  Finset.univ.filter (fun p => p.1 < p.2 ∧ d4RootDot p.1 p.2 = 1)

/-- Unit-normalized `D₄` root vector `û_r = root24 r / √2`. -/
def unitRoot24 (r : Fin 24) (μ : Fin 4) : ℝ :=
  (Vibe.Base.D4.root24 r μ : ℝ) / Real.sqrt 2

/-- Tree-level magnetic flux continuum normalization per coordinate plane `(μ, ν)` on `D₄`,
    summing `(1 / 3) * B_{μν}(û, v̂)²` over all `96` origin-incident equilateral triangles where
    `B_{μν}(û, v̂) = (1 / 2) * (û_μ v̂_ν - û_ν v̂_μ)`. -/
def d4MagneticNormPerPlane (μ ν : Fin 4) : ℝ :=
  ∑ p ∈ d4OriginTriangles,
    (1 / 3 : ℝ) *
      ((1 / 2 : ℝ) * (unitRoot24 p.1 μ * unitRoot24 p.2 ν -
        unitRoot24 p.1 ν * unitRoot24 p.2 μ)) ^ 2

/-- Tree-level electric kinetic continuum normalization per coordinate axis `μ` on `D₄`,
    summing `(1 / 2) * û_μ²` over all `24` directed unit roots (`12` undirected links per site). -/
def d4ElectricNormPerAxis (μ : Fin 4) : ℝ :=
  (1 / 2 : ℝ) * ∑ r : Fin 24, (unitRoot24 r μ) ^ 2

/-- Single-link `3 × 3` Abelian `U(1)` spin-`1` qutrit (`m ∈ {-1, 0, +1}`) mean-field Hamiltonian
    `H_MF(ε, κ) = ε (S^z)² - 2 κ (S⁺ + S⁻) / (2 √2)`. -/
def qutritMFHamiltonian (ε κ : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => ε
    | 0, 1 => -κ
    | 1, 0 => -κ
    | 1, 2 => -κ
    | 2, 1 => -κ
    | 2, 2 => ε
    | _, _ => 0

/-- Normalized Abelian `U(1)` spin-`1` link operator `(S⁺ + S⁻) / (2 √2)` in the `{-1, 0, +1}` basis. -/
def qutritLinkOperator : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => 1 / 2
    | 1, 0 => 1 / 2
    | 1, 2 => 1 / 2
    | 2, 1 => 1 / 2
    | _, _ => 0

/-- Exact analytical ground-state eigenvalue `λ_-(ε, κ) = (ε - √(ε² + 8 κ²)) / 2` of the Abelian
    `U(1)` spin-`1` mean-field Hamiltonian `qutritMFHamiltonian ε κ`. -/
def qutritGroundEnergy (ε κ : ℝ) : ℝ :=
  (ε - Real.sqrt (ε ^ 2 + 8 * κ ^ 2)) / 2

/-- Exact analytical ground-state link expectation `u_MF(ε, κ) = 2 κ / √(ε² + 8 κ²)` of
    `qutritLinkOperator` in the ground state of `qutritMFHamiltonian ε κ`. -/
def qutritGroundExpectation (ε κ : ℝ) : ℝ :=
  2 * κ / Real.sqrt (ε ^ 2 + 8 * κ ^ 2)

/-- Existence of a nonzero 5D Coulomb-phase single-link mean-field order parameter `u > 0` for the
    Abelian `U(1)` spin-`1` qutrit quantum link model with `nPlaq` plaquettes per link, plaquette
    length `plaqLen`, electric Hamiltonian scale factor `elecScale`, and 5D squared coupling
    `g5Sq`. Note that Legendre-transforming `H_E = (α_E g₅² / 2) ∑_ℓ E_ℓ²` on `D₄` gives the 5D
    Euclidean action `(3 / (2 α_E)) F_{5μ}² + (α_B / 2) F_{μν}²` per site, so bare `elecScale = 1`
    has anisotropic 5th-direction speed `c₅ = 1 / √3`, while 5D isotropy (`c₅ = 1`) requires
    `elecScale = 3`. -/
def HasQutritCoulombSolution (nPlaq : ℝ) (plaqLen : ℕ) (elecScale g5Sq : ℝ) : Prop :=
  ∃ u : ℝ, 0 < u ∧
    u = qutritGroundExpectation ((g5Sq / 2) * elecScale)
          ((nPlaq / (2 * g5Sq)) * u ^ (plaqLen - 1))

/-- Single-link `2 × 2` Abelian `U(1)` spin-`1/2` qubit (`m ∈ {-1/2, +1/2}`) mean-field Hamiltonian
    `H_MF(ε, κ) = ε (S^z)² - 2 κ (S⁺ + S⁻) / (2 √(3/4))`. -/
def qubitMFHamiltonian (ε κ : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => ε / 4
    | 0, 1 => -(2 / Real.sqrt 3) * κ
    | 1, 0 => -(2 / Real.sqrt 3) * κ
    | 1, 1 => ε / 4
    | _, _ => 0

/-- Normalized Abelian `U(1)` spin-`1/2` link operator `(S⁺ + S⁻) / (2 √(3/4))` in the
    `{-1/2, +1/2}` basis. -/
def qubitLinkOperator : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => 1 / Real.sqrt 3
    | 1, 0 => 1 / Real.sqrt 3
    | _, _ => 0

/-- Exact 2-loop 4D `SU(N)` D-theory perturbative correlation-length logarithm `ln(ξ(L₅) / a)`
    with `1 / g₄² = L₅ / e₅²`, `β₀ = 11 N / (48 π²)`, and `β₁ = 34 N² / (3 (16 π²)²)`, so
    `ln(ξ/a) = 1 / (2 β₀ g₄²) + (β₁ / (2 β₀²)) ln(β₀ g₄²)`. -/
def dTheoryTwoLoopLogXi (colorsN e5Sq layersL5 : ℝ) : ℝ :=
  (24 * Real.pi ^ 2 * layersL5) / (11 * colorsN * e5Sq) +
    (51 / 121 : ℝ) * Real.log ((11 * colorsN * e5Sq) / (48 * Real.pi ^ 2 * layersL5))

private theorem d4_root24_injective : Function.Injective Vibe.Base.D4.root24 := by
  intro i j h
  have hDec : ∀ a b : Fin 24,
      (∀ μ : Fin 4, Vibe.Base.D4.root24 a μ = Vibe.Base.D4.root24 b μ) → a = b := by
    decide
  exact hDec i j (fun μ => congrFun h μ)

private theorem d4_rootDot_symm (i j : Fin 24) : d4RootDot i j = d4RootDot j i := by
  unfold d4RootDot
  refine Finset.sum_congr rfl fun μ _ => mul_comm _ _

private theorem d4_rootDot_self_ne_one (i : Fin 24) : d4RootDot i i ≠ 1 := by
  have hNorm : d4RootDot i i = 2 := by
    unfold d4RootDot
    have h := Vibe.Base.D4.root24_normSq i
    simpa only [sq] using h
  omega

private theorem d4_link_triangles_card (i : Fin 24) : (d4LinkTriangles i).card = 8 := by
  revert i
  decide

private theorem sum_d4OriginTriangles_double {α : Type*} [AddCommMonoid α]
    (f : Fin 24 → Fin 24 → α) (hf : ∀ i j, f i j = f j i) :
    (∑ p ∈ d4OriginTriangles, f p.1 p.2) + (∑ p ∈ d4OriginTriangles, f p.1 p.2) =
      ∑ i : Fin 24, ∑ j ∈ d4LinkTriangles i, f i j := by
  let Slt : Finset (Fin 24 × Fin 24) := d4OriginTriangles
  let Sgt : Finset (Fin 24 × Fin 24) :=
    Finset.univ.filter (fun p : Fin 24 × Fin 24 => p.2 < p.1 ∧ d4RootDot p.1 p.2 = 1)
  let Sall : Finset (Fin 24 × Fin 24) :=
    Finset.univ.filter (fun p : Fin 24 × Fin 24 => d4RootDot p.1 p.2 = 1)
  have hDisj : Disjoint Slt Sgt := by
    rw [Finset.disjoint_left]
    intro p hp1 hp2
    simp only [Slt, Sgt, d4OriginTriangles, Finset.mem_filter, Finset.mem_univ, true_and] at hp1 hp2
    exact lt_asymm hp1.1 hp2.1
  have hUnion : Slt ∪ Sgt = Sall := by
    ext ⟨i, j⟩
    simp only [Slt, Sgt, Sall, d4OriginTriangles, Finset.mem_union, Finset.mem_filter,
      Finset.mem_univ, true_and]
    constructor
    · rintro (⟨_, h⟩ | ⟨_, h⟩) <;> exact h
    · intro hDot
      rcases lt_trichotomy i j with hLt | hEq | hGt
      · exact Or.inl ⟨hLt, hDot⟩
      · subst hEq
        exact absurd hDot (d4_rootDot_self_ne_one i)
      · exact Or.inr ⟨hGt, hDot⟩
  have hSwap : ∑ p ∈ Sgt, f p.1 p.2 = ∑ p ∈ Slt, f p.1 p.2 := by
    refine Finset.sum_bij (fun p _ => (p.2, p.1)) ?_ ?_ ?_ ?_
    · intro p hp
      simp only [Sgt, Slt, d4OriginTriangles, Finset.mem_filter, Finset.mem_univ, true_and] at hp ⊢
      exact ⟨hp.1, by rw [d4_rootDot_symm]; exact hp.2⟩
    · intro p1 _ p2 _ hEq
      cases p1; cases p2
      simp only [Prod.mk.injEq] at hEq
      exact Prod.ext hEq.2 hEq.1
    · intro p hp
      refine ⟨(p.2, p.1), ?_, rfl⟩
      simp only [Sgt, Slt, d4OriginTriangles, Finset.mem_filter, Finset.mem_univ, true_and] at hp ⊢
      exact ⟨hp.1, by rw [d4_rootDot_symm]; exact hp.2⟩
    · intro p _
      exact hf p.1 p.2
  have hAll : ∑ p ∈ Sall, f p.1 p.2 = ∑ i : Fin 24, ∑ j ∈ d4LinkTriangles i, f i j := by
    simp only [Sall, d4LinkTriangles, Finset.sum_filter, Fintype.sum_prod_type]
  calc
    (∑ p ∈ d4OriginTriangles, f p.1 p.2) + (∑ p ∈ d4OriginTriangles, f p.1 p.2)
        = (∑ p ∈ Slt, f p.1 p.2) + (∑ p ∈ Sgt, f p.1 p.2) := by rw [hSwap]
    _ = ∑ p ∈ Slt ∪ Sgt, f p.1 p.2 := (Finset.sum_union hDisj).symm
    _ = ∑ p ∈ Sall, f p.1 p.2 := by rw [hUnion]
    _ = ∑ i : Fin 24, ∑ j ∈ d4LinkTriangles i, f i j := hAll

private theorem d4_origin_triangles_card : d4OriginTriangles.card = 96 := by
  have hDbl := sum_d4OriginTriangles_double (fun (_ _ : Fin 24) => (1 : ℕ)) (fun _ _ => rfl)
  simp only [Finset.sum_const, smul_eq_mul, mul_one, d4_link_triangles_card,
    Finset.card_univ, Fintype.card_fin] at hDbl
  omega

private theorem d4_link_mag_row (μ ν : Fin 4) (hNe : μ ≠ ν) (i : Fin 24) :
    (∑ j ∈ d4LinkTriangles i,
      (Vibe.Base.D4.root24 i μ * Vibe.Base.D4.root24 j ν -
        Vibe.Base.D4.root24 i ν * Vibe.Base.D4.root24 j μ) ^ 2) =
      4 * (Vibe.Base.D4.root24 i μ ^ 2 + Vibe.Base.D4.root24 i ν ^ 2) := by
  fin_cases μ <;> fin_cases ν
  all_goals first
    | exact absurd rfl hNe
    | (fin_cases i <;> decide)

private theorem d4_magnetic_int_sum (μ ν : Fin 4) (hNe : μ ≠ ν) :
    (∑ p ∈ d4OriginTriangles,
      (Vibe.Base.D4.root24 p.1 μ * Vibe.Base.D4.root24 p.2 ν -
        Vibe.Base.D4.root24 p.1 ν * Vibe.Base.D4.root24 p.2 μ) ^ 2) = 48 := by
  have hSymm : ∀ i j : Fin 24,
      (Vibe.Base.D4.root24 i μ * Vibe.Base.D4.root24 j ν -
        Vibe.Base.D4.root24 i ν * Vibe.Base.D4.root24 j μ) ^ 2 =
      (Vibe.Base.D4.root24 j μ * Vibe.Base.D4.root24 i ν -
        Vibe.Base.D4.root24 j ν * Vibe.Base.D4.root24 i μ) ^ 2 := by
    intro i j; ring
  have hDbl := sum_d4OriginTriangles_double
    (fun i j => (Vibe.Base.D4.root24 i μ * Vibe.Base.D4.root24 j ν -
      Vibe.Base.D4.root24 i ν * Vibe.Base.D4.root24 j μ) ^ 2) hSymm
  have hRhs :
      (∑ i : Fin 24, ∑ j ∈ d4LinkTriangles i,
        (Vibe.Base.D4.root24 i μ * Vibe.Base.D4.root24 j ν -
          Vibe.Base.D4.root24 i ν * Vibe.Base.D4.root24 j μ) ^ 2) = 96 := by
    simp_rw [d4_link_mag_row μ ν hNe, ← Finset.mul_sum, Finset.sum_add_distrib]
    have hMμ : ∑ i : Fin 24, Vibe.Base.D4.root24 i μ ^ 2 = 12 := by
      have h := Vibe.Base.D4.root24_moment2 μ μ
      have hd : Vibe.Base.D4.deltaZ μ μ = 1 := by simp [Work.Base.D4.deltaZ]
      rw [hd, mul_one] at h
      simpa only [sq] using h
    have hMν : ∑ i : Fin 24, Vibe.Base.D4.root24 i ν ^ 2 = 12 := by
      have h := Vibe.Base.D4.root24_moment2 ν ν
      have hd : Vibe.Base.D4.deltaZ ν ν = 1 := by simp [Work.Base.D4.deltaZ]
      rw [hd, mul_one] at h
      simpa only [sq] using h
    rw [hMμ, hMν]
    norm_num
  linarith

private theorem d4_magnetic_norm_eq_one (μ ν : Fin 4) (hNe : μ ≠ ν) :
    d4MagneticNormPerPlane μ ν = 1 := by
  have hSqrt2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hTerm : ∀ p : Fin 24 × Fin 24,
      (1 / 3 : ℝ) *
        ((1 / 2 : ℝ) * (unitRoot24 p.1 μ * unitRoot24 p.2 ν -
          unitRoot24 p.1 ν * unitRoot24 p.2 μ)) ^ 2 =
      ((1 / 48 : ℝ) *
        (((Vibe.Base.D4.root24 p.1 μ * Vibe.Base.D4.root24 p.2 ν -
          Vibe.Base.D4.root24 p.1 ν * Vibe.Base.D4.root24 p.2 μ : ℤ) : ℝ) ^ 2)) := by
    intro p
    unfold unitRoot24
    have hS2Ne : Real.sqrt 2 ≠ 0 := by positivity
    push_cast
    field_simp
    have hPow4 : Real.sqrt 2 ^ 4 = 4 := by
      calc
        Real.sqrt 2 ^ 4 = (Real.sqrt 2 ^ 2) ^ 2 := by ring
        _ = 4 := by rw [hSqrt2Sq]; norm_num
    rw [hPow4]
    ring
  unfold d4MagneticNormPerPlane
  simp_rw [hTerm, ← Finset.mul_sum]
  have hCastSum :
      (∑ p ∈ d4OriginTriangles,
        (((Vibe.Base.D4.root24 p.1 μ * Vibe.Base.D4.root24 p.2 ν -
          Vibe.Base.D4.root24 p.1 ν * Vibe.Base.D4.root24 p.2 μ : ℤ) : ℝ) ^ 2)) = (48 : ℝ) := by
    have hInt := d4_magnetic_int_sum μ ν hNe
    have hIntR :
        ((∑ p ∈ d4OriginTriangles,
          (Vibe.Base.D4.root24 p.1 μ * Vibe.Base.D4.root24 p.2 ν -
            Vibe.Base.D4.root24 p.1 ν * Vibe.Base.D4.root24 p.2 μ) ^ 2 : ℤ) : ℝ) = (48 : ℝ) := by
      exact_mod_cast hInt
    simpa [Int.cast_sum, Int.cast_pow, Int.cast_sub, Int.cast_mul] using hIntR
  rw [hCastSum]
  norm_num

private theorem d4_electric_norm_eq_three (μ : Fin 4) :
    d4ElectricNormPerAxis μ = 3 := by
  have hSqrt2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  unfold d4ElectricNormPerAxis unitRoot24
  have hTerm : ∀ r : Fin 24,
      ((Vibe.Base.D4.root24 r μ : ℝ) / Real.sqrt 2) ^ 2 =
        (1 / 2 : ℝ) * ((Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r μ : ℝ)) := by
    intro r
    rw [div_pow, hSqrt2Sq]
    ring
  simp_rw [hTerm, ← Finset.mul_sum]
  have hMom := Vibe.Base.D4.root24_moment2 μ μ
  have hDelta : Vibe.Base.D4.deltaZ μ μ = 1 := by simp [Work.Base.D4.deltaZ]
  rw [hDelta, mul_one] at hMom
  have hMomR : (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r μ : ℝ)) = 12 := by
    have hCast : ((∑ r : Fin 24, Vibe.Base.D4.root24 r μ * Vibe.Base.D4.root24 r μ : ℤ) : ℝ) = 12 := by
      exact_mod_cast hMom
    simpa [Int.cast_sum, Int.cast_mul] using hCast
  rw [hMomR]
  norm_num

private theorem fin3_val0 : (0 : Fin 3).val = 0 := rfl
private theorem fin3_val1 : (1 : Fin 3).val = 1 := rfl
private theorem fin3_val2 : (2 : Fin 3).val = 2 := rfl

private theorem qutrit_secular_eq (ε κ lam : ℝ) :
    (qutritMFHamiltonian ε κ - lam • (1 : Matrix (Fin 3) (Fin 3) ℝ)).det =
      (ε - lam) * (lam ^ 2 - ε * lam - 2 * κ ^ 2) := by
  rw [Matrix.det_fin_three]
  simp only [qutritMFHamiltonian, Matrix.sub_apply, Matrix.smul_apply, Matrix.one_apply,
    Matrix.of_apply, smul_eq_mul, fin3_val0, fin3_val1, fin3_val2]
  norm_num
  ring

private theorem qutrit_ground_eigenstate (ε κ : ℝ) (hε : 0 < ε) (hκ : 0 < κ) :
    ∃ v : Fin 3 → ℝ,
      v ⬝ᵥ v = 1 ∧
      (qutritMFHamiltonian ε κ).mulVec v = qutritGroundEnergy ε κ • v ∧
      v ⬝ᵥ qutritLinkOperator.mulVec v = qutritGroundExpectation ε κ ∧
      qutritGroundEnergy ε κ < 0 ∧
      qutritGroundEnergy ε κ < ε := by
  set R : ℝ := Real.sqrt (ε ^ 2 + 8 * κ ^ 2)
  have hRsq : R ^ 2 = ε ^ 2 + 8 * κ ^ 2 := Real.sq_sqrt (by positivity)
  have hRgt : ε < R := by
    rw [Real.lt_sqrt (le_of_lt hε)]
    nlinarith
  have hRpos : 0 < R := lt_trans hε hRgt
  have hDenPos : 0 < 2 * R * (R + ε) := by positivity
  set N : ℝ := Real.sqrt (2 * R * (R + ε))
  have hNsq : N ^ 2 = 2 * R * (R + ε) := Real.sq_sqrt (le_of_lt hDenPos)
  have hNpos : 0 < N := Real.sqrt_pos.mpr hDenPos
  have hNne : N ≠ 0 := ne_of_gt hNpos
  let v : Fin 3 → ℝ := fun i =>
    match i.val with
    | 0 => 2 * κ / N
    | 1 => (ε + R) / N
    | _ => 2 * κ / N
  refine ⟨v, ?_, ?_, ?_, ?_, ?_⟩
  · simp only [v, dotProduct, Fin.sum_univ_three, fin3_val0, fin3_val1, fin3_val2]
    field_simp
    nlinarith [hRsq, hNsq]
  · funext i
    have hEqR : Real.sqrt (ε ^ 2 + 8 * κ ^ 2) = R := rfl
    fin_cases i <;>
      (simp only [v, qutritMFHamiltonian, qutritGroundEnergy, Matrix.mulVec, dotProduct,
        Fin.sum_univ_three, Pi.smul_apply, smul_eq_mul, Matrix.of_apply,
        fin3_val0, fin3_val1, fin3_val2, hEqR]
       field_simp
       nlinarith [hRsq])
  · simp only [v, qutritLinkOperator, qutritGroundExpectation, Matrix.mulVec, dotProduct,
      Fin.sum_univ_three, Matrix.of_apply, fin3_val0, fin3_val1, fin3_val2]
    have hRne : R ≠ 0 := ne_of_gt hRpos
    have hReNe : R + ε ≠ 0 := by linarith
    have hEqR : Real.sqrt (ε ^ 2 + 8 * κ ^ 2) = R := rfl
    rw [hEqR]
    field_simp
    nlinarith [hNsq]
  · unfold qutritGroundEnergy
    linarith
  · unfold qutritGroundEnergy
    linarith

private theorem qutrit_self_consistency_equiv {nPlaq elecScale g5Sq u : ℝ} {plaqLen : ℕ}
    (hn : 0 < nPlaq) (hs : 0 < elecScale) (hg : 0 < g5Sq) (hu : 0 < u) (hL : 2 ≤ plaqLen) :
    u = qutritGroundExpectation ((g5Sq / 2) * elecScale)
          ((nPlaq / (2 * g5Sq)) * u ^ (plaqLen - 1)) ↔
      (u ^ 2 < 1 / 2 ∧
        elecScale ^ 2 * g5Sq ^ 4 = 4 * nPlaq ^ 2 * (u ^ 2) ^ (plaqLen - 2) * (1 - 2 * u ^ 2)) := by
  set ε : ℝ := (g5Sq / 2) * elecScale
  set κ : ℝ := (nPlaq / (2 * g5Sq)) * u ^ (plaqLen - 1)
  have hεPos : 0 < ε := by positivity
  have hκPos : 0 < κ := by positivity
  have hRadPos : 0 < ε ^ 2 + 8 * κ ^ 2 := by positivity
  have hSqrtPos : 0 < Real.sqrt (ε ^ 2 + 8 * κ ^ 2) := Real.sqrt_pos.mpr hRadPos
  have hPowSplit : (u ^ (plaqLen - 1)) ^ 2 = u ^ 2 * (u ^ 2) ^ (plaqLen - 2) := by
    have hExp : 2 * (plaqLen - 1) = 2 + 2 * (plaqLen - 2) := by omega
    calc
      (u ^ (plaqLen - 1)) ^ 2 = u ^ (2 * (plaqLen - 1)) := by rw [← pow_mul, mul_comm]
      _ = u ^ (2 + 2 * (plaqLen - 2)) := by rw [hExp]
      _ = u ^ 2 * u ^ (2 * (plaqLen - 2)) := by rw [pow_add]
      _ = u ^ 2 * (u ^ 2) ^ (plaqLen - 2) := by rw [pow_mul]
  constructor
  · intro hEq
    unfold qutritGroundExpectation at hEq
    have hMul : u * Real.sqrt (ε ^ 2 + 8 * κ ^ 2) = 2 * κ := by
      have hNe : Real.sqrt (ε ^ 2 + 8 * κ ^ 2) ≠ 0 := ne_of_gt hSqrtPos
      exact (eq_div_iff hNe).mp hEq
    have hSq : u ^ 2 * (ε ^ 2 + 8 * κ ^ 2) = 4 * κ ^ 2 := by
      have := congrArg (fun x : ℝ => x ^ 2) hMul
      rw [mul_pow, Real.sq_sqrt (le_of_lt hRadPos)] at this
      linarith
    have hCore : u ^ 2 * ε ^ 2 = 4 * κ ^ 2 * (1 - 2 * u ^ 2) := by linarith
    have hLtHalf : u ^ 2 < 1 / 2 := by
      have hPosL : 0 < u ^ 2 * ε ^ 2 := by positivity
      have hPosR : 0 < 4 * κ ^ 2 := by positivity
      nlinarith
    refine ⟨hLtHalf, ?_⟩
    have hu2Ne : u ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos hu)
    have hgNe : g5Sq ≠ 0 := ne_of_gt hg
    have hSub : u ^ 2 * ((g5Sq / 2) * elecScale) ^ 2 =
        4 * ((nPlaq / (2 * g5Sq)) * u ^ (plaqLen - 1)) ^ 2 * (1 - 2 * u ^ 2) := hCore
    simp only [mul_pow] at hSub
    rw [hPowSplit] at hSub
    field_simp at hSub
    nlinarith
  · rintro ⟨_, hAlg⟩
    unfold qutritGroundExpectation
    have hNe : Real.sqrt (ε ^ 2 + 8 * κ ^ 2) ≠ 0 := ne_of_gt hSqrtPos
    rw [eq_div_iff hNe]
    have hSqEq : (u * Real.sqrt (ε ^ 2 + 8 * κ ^ 2)) ^ 2 = (2 * κ) ^ 2 := by
      rw [mul_pow, Real.sq_sqrt (le_of_lt hRadPos)]
      dsimp only [ε, κ]
      simp only [mul_pow]
      rw [hPowSplit]
      have hgNe : g5Sq ≠ 0 := ne_of_gt hg
      field_simp
      nlinarith
    have hLpos : 0 ≤ u * Real.sqrt (ε ^ 2 + 8 * κ ^ 2) := by positivity
    have hRpos : 0 ≤ 2 * κ := by positivity
    nlinarith

private theorem qutrit_z4_threshold {g5Sq : ℝ} (hg : 0 < g5Sq) :
    HasQutritCoulombSolution 6 4 1 g5Sq ↔ g5Sq ^ 4 ≤ 16 / 3 := by
  constructor
  · rintro ⟨u, hu, hEq⟩
    have ⟨_, hAlg⟩ := (qutrit_self_consistency_equiv (by norm_num) (by norm_num) hg hu (by omega)).mp hEq
    set t : ℝ := u ^ 2
    have htnn : 0 ≤ t := sq_nonneg u
    have hFact : (1 / 27 : ℝ) - t ^ 2 * (1 - 2 * t) =
        (1 / 27 : ℝ) * (3 * t - 1) ^ 2 * (6 * t + 1) := by ring
    have hLe : t ^ 2 * (1 - 2 * t) ≤ 1 / 27 := by
      nlinarith [sq_nonneg (3 * t - 1)]
    have hAlg' : g5Sq ^ 4 = 144 * (t ^ 2 * (1 - 2 * t)) := by
      have hSimp : (4 - 2 : ℕ) = 2 := rfl
      rw [hSimp] at hAlg
      dsimp only [t]
      linarith
    linarith
  · intro hLe
    set f : ℝ → ℝ := fun t => 144 * t ^ 2 * (1 - 2 * t)
    have hCont : ContinuousOn f (Set.Icc (0 : ℝ) (1 / 3)) := by
      fun_prop
    have hMem : g5Sq ^ 4 ∈ Set.Icc (f 0) (f (1 / 3)) := by
      constructor
      · simp only [f]; norm_num; positivity
      · have : f (1 / 3) = 16 / 3 := by simp only [f]; norm_num
        linarith
    rcases intermediate_value_Icc (by norm_num : (0 : ℝ) ≤ 1 / 3) hCont hMem with ⟨t, htIcc, hft⟩
    have htPos : 0 < t := by
      rcases lt_or_eq_of_le htIcc.1 with hLt | hZero
      · exact hLt
      · exfalso
        have : f t = 0 := by rw [← hZero]; simp [f]
        have hPos4 : 0 < g5Sq ^ 4 := by positivity
        linarith
    refine ⟨Real.sqrt t, Real.sqrt_pos.mpr htPos, ?_⟩
    rw [qutrit_self_consistency_equiv (by norm_num) (by norm_num) hg (Real.sqrt_pos.mpr htPos)
      (by omega)]
    rw [Real.sq_sqrt (le_of_lt htPos)]
    refine ⟨by linarith [htIcc.2], ?_⟩
    have hEq : 144 * t ^ 2 * (1 - 2 * t) = g5Sq ^ 4 := hft
    norm_num
    linarith

private theorem qutrit_d4_threshold {elecScale g5Sq : ℝ} (hs : 0 < elecScale) (hg : 0 < g5Sq) :
    HasQutritCoulombSolution 8 3 elecScale g5Sq ↔ elecScale ^ 2 * g5Sq ^ 4 ≤ 32 := by
  constructor
  · rintro ⟨u, hu, hEq⟩
    have ⟨_, hAlg⟩ := (qutrit_self_consistency_equiv (by norm_num) hs hg hu (by omega)).mp hEq
    set t : ℝ := u ^ 2
    have hLe : t * (1 - 2 * t) ≤ 1 / 8 := by nlinarith [sq_nonneg (t - 1 / 4)]
    have hAlg' : elecScale ^ 2 * g5Sq ^ 4 = 256 * (t * (1 - 2 * t)) := by
      have : (u ^ 2) ^ (3 - 2) = t := by simp [t]
      rw [this] at hAlg
      linarith
    linarith
  · intro hLe
    set f : ℝ → ℝ := fun t => 256 * t * (1 - 2 * t)
    have hCont : ContinuousOn f (Set.Icc (0 : ℝ) (1 / 4)) := by
      fun_prop
    have hMem : elecScale ^ 2 * g5Sq ^ 4 ∈ Set.Icc (f 0) (f (1 / 4)) := by
      constructor
      · simp only [f]; norm_num; positivity
      · have : f (1 / 4) = 32 := by simp only [f]; norm_num
        linarith
    rcases intermediate_value_Icc (by norm_num : (0 : ℝ) ≤ 1 / 4) hCont hMem with ⟨t, htIcc, hft⟩
    have htPos : 0 < t := by
      rcases lt_or_eq_of_le htIcc.1 with hLt | hZero
      · exact hLt
      · exfalso
        have : f t = 0 := by rw [← hZero]; simp [f]
        have hPos4 : 0 < elecScale ^ 2 * g5Sq ^ 4 := by positivity
        linarith
    refine ⟨Real.sqrt t, Real.sqrt_pos.mpr htPos, ?_⟩
    rw [qutrit_self_consistency_equiv (by norm_num) hs hg (Real.sqrt_pos.mpr htPos) (by omega)]
    rw [Real.sq_sqrt (le_of_lt htPos)]
    refine ⟨by linarith [htIcc.2], ?_⟩
    have hEq : 256 * t * (1 - 2 * t) = elecScale ^ 2 * g5Sq ^ 4 := hft
    norm_num
    linarith

private theorem rpow_quarter_lt_of_pow4_lt {a b : ℝ} (ha : 0 ≤ a) (hLt : a ^ 4 < b) :
    a < b ^ (1 / 4 : ℝ) := by
  have h1 : (a ^ 4) ^ (1 / 4 : ℝ) < b ^ (1 / 4 : ℝ) :=
    Real.rpow_lt_rpow (by positivity) hLt (by norm_num)
  have h2 : (a ^ 4) ^ (1 / 4 : ℝ) = a := by
    rw [← Real.rpow_natCast a 4, ← Real.rpow_mul ha]
    norm_num
  linarith

private theorem lt_rpow_quarter_of_lt_pow4 {a b : ℝ} (ha : 0 ≤ a) (hb : 0 ≤ b) (hLt : a < b ^ 4) :
    a ^ (1 / 4 : ℝ) < b := by
  have h1 : a ^ (1 / 4 : ℝ) < (b ^ 4) ^ (1 / 4 : ℝ) :=
    Real.rpow_lt_rpow ha hLt (by norm_num)
  have h2 : (b ^ 4) ^ (1 / 4 : ℝ) = b := by
    rw [← Real.rpow_natCast b 4, ← Real.rpow_mul hb]
    norm_num
  linarith

private theorem fin2_val0 : (0 : Fin 2).val = 0 := rfl
private theorem fin2_val1 : (1 : Fin 2).val = 1 := rfl

private theorem qubit_secular_eq (ε κ lam : ℝ) :
    (qubitMFHamiltonian ε κ - lam • (1 : Matrix (Fin 2) (Fin 2) ℝ)).det =
      (lam - (ε / 4 - (2 / Real.sqrt 3) * κ)) * (lam - (ε / 4 + (2 / Real.sqrt 3) * κ)) := by
  rw [Matrix.det_fin_two]
  simp only [qubitMFHamiltonian, Matrix.sub_apply, Matrix.smul_apply, Matrix.one_apply,
    Matrix.of_apply, smul_eq_mul, fin2_val0, fin2_val1]
  norm_num
  ring

private theorem qubit_zero_gap_and_ground_expectation (ε κ : ℝ) (hκ : 0 < κ) :
    ε / 4 - (2 / Real.sqrt 3) * κ < ε / 4 + (2 / Real.sqrt 3) * κ ∧
    ∃ v : Fin 2 → ℝ,
      v ⬝ᵥ v = 1 ∧
      (qubitMFHamiltonian ε κ).mulVec v = (ε / 4 - (2 / Real.sqrt 3) * κ) • v ∧
      v ⬝ᵥ qubitLinkOperator.mulVec v = 1 / Real.sqrt 3 := by
  have hSplitPos : 0 < (2 / Real.sqrt 3) * κ := by positivity
  refine ⟨by linarith, ?_⟩
  set s2 : ℝ := Real.sqrt 2
  have hs2Sq : s2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hs2Ne : s2 ≠ 0 := by positivity
  let v : Fin 2 → ℝ := fun _ => 1 / s2
  refine ⟨v, ?_, ?_, ?_⟩
  · simp only [v, dotProduct, Fin.sum_univ_two]
    field_simp
    nlinarith [hs2Sq]
  · funext i
    fin_cases i <;>
      (simp only [v, qubitMFHamiltonian, Matrix.mulVec, dotProduct, Fin.sum_univ_two,
        Pi.smul_apply, smul_eq_mul, Matrix.of_apply, fin2_val0, fin2_val1]
       ring)
  · simp only [v, qubitLinkOperator, Matrix.mulVec, dotProduct, Fin.sum_univ_two, Matrix.of_apply,
      fin2_val0, fin2_val1]
    have hs3Ne : Real.sqrt 3 ≠ 0 := by positivity
    field_simp
    nlinarith [hs2Sq]

private theorem su3_dtheory_13layers_exceeds_1e19 :
    (10 : ℝ) ^ 19 < Real.exp (dTheoryTwoLoopLogXi 3 2 13) := by
  have hPiLo : (3.14 : ℝ) < Real.pi := Real.pi_gt_d2
  have hPiHi : Real.pi < (3.15 : ℝ) := Real.pi_lt_d2
  have hPiSqLo : (9.8596 : ℝ) < Real.pi ^ 2 := by nlinarith
  have hPiSqHi : Real.pi ^ 2 < (9.9225 : ℝ) := by nlinarith
  have hOneLoop : (46.6 : ℝ) < (24 * Real.pi ^ 2 * 13) / (11 * 3 * 2) := by nlinarith
  have hExp1_27 : (27 / 10 : ℝ) < Real.exp 1 := by
    have h9 := Real.exp_one_gt_d9
    linarith
  have hExp5Gt100 : (100 : ℝ) < Real.exp 5 := by
    have hPow : (100 : ℝ) < (27 / 10 : ℝ) ^ 5 := by norm_num
    have hExpPow : (27 / 10 : ℝ) ^ 5 < Real.exp 5 := by
      calc
        (27 / 10 : ℝ) ^ 5 < (Real.exp 1) ^ 5 :=
          pow_lt_pow_left₀ hExp1_27 (by norm_num) (by norm_num)
        _ = Real.exp ((5 : ℕ) * (1 : ℝ)) := (Real.exp_nat_mul 1 5).symm
        _ = Real.exp 5 := by norm_num
    exact lt_trans hPow hExpPow
  have hExpNeg5 : Real.exp (-5 : ℝ) < (1 / 100 : ℝ) := by
    rw [Real.exp_neg, inv_lt_comm₀ (Real.exp_pos 5) (by norm_num)]
    norm_num
    exact hExp5Gt100
  have hArgGtHundredth : (1 / 100 : ℝ) < (11 * (3 : ℝ) * 2) / (48 * Real.pi ^ 2 * 13) := by
    rw [div_lt_div_iff₀ (by norm_num) (by positivity)]
    nlinarith
  have hExpLtArg : Real.exp (-5 : ℝ) < (11 * (3 : ℝ) * 2) / (48 * Real.pi ^ 2 * 13) :=
    lt_trans hExpNeg5 hArgGtHundredth
  have hLogGtNeg5 : (-5 : ℝ) < Real.log ((11 * (3 : ℝ) * 2) / (48 * Real.pi ^ 2 * 13)) := by
    have h := Real.log_lt_log (Real.exp_pos (-5 : ℝ)) hExpLtArg
    simpa [Real.log_exp] using h
  have hLogGt44 : (44 : ℝ) < dTheoryTwoLoopLogXi 3 2 13 := by
    unfold dTheoryTwoLoopLogXi
    nlinarith
  have hExp1_19_7 : (19 / 7 : ℝ) < Real.exp 1 := by
    have h9 := Real.exp_one_gt_d9
    linarith
  have hPowGt : (10 : ℝ) ^ 19 < (19 / 7 : ℝ) ^ 44 := by norm_num
  have hExpPow44 : (19 / 7 : ℝ) ^ 44 < Real.exp 44 := by
    calc
      (19 / 7 : ℝ) ^ 44 < (Real.exp 1) ^ 44 :=
        pow_lt_pow_left₀ hExp1_19_7 (by norm_num) (by norm_num)
      _ = Real.exp ((44 : ℕ) * (1 : ℝ)) := (Real.exp_nat_mul 1 44).symm
      _ = Real.exp 44 := by norm_num
  exact lt_trans (lt_trans hPowGt hExpPow44) (Real.exp_lt_exp.mpr hLogGt44)

/--
Scope: Proves the exact `D₄` root-lattice plaquette/coordination constants (`24` distinct roots,
`8` triangles/link, `32` triangles/site, magnetic flux normalization `1` per plane, electric
kinetic normalization `3` per axis), solves the exact `3 × 3` Abelian `U(1)` spin-`1` qutrit
single-link mean-field secular equation yielding biconditional 5D Coulomb-phase critical couplings:
- `g_{5,c}²(ℤ⁴, S=1)⁴ = 16 / 3` (`elecScale = 1`),
- bare anisotropic `D₄` (`elecScale = 1`, `c₅ = 1/√3`): `g_{5,c}²(D₄, S=1, bare)⁴ = 32`, strictly
  wider than `ℤ⁴` (`(3/2) < (32 / (16 / 3))^(1/4)`),
- continuum-isotropy-matched `D₄` (`elecScale = 3`, `c₅ = 1` via Legendre transform of the 5D
  Euclidean action `(3 / (2 α_E)) F_{5μ}² + (α_B / 2) F_{μν}²`):
  `g_{5,c}²(D₄, S=1, matched)⁴ = 32 / 9 < 16 / 3` (`(32 / 9)^(1/4) < (16 / 3)^(1/4)`), proving the
  honest negative result that isotropy-matched `D₄` single-link mean-field shrinks the Abelian
  `U(1)` Coulomb window relative to `ℤ⁴` and excludes `e₅² = 2`.
Also proves the exact Abelian `U(1)` half-integer `S = 1/2` zero electric gap (`ε/4 - ε/4 = 0`),
`2 × 2` secular determinant, strict splitting `ε/4 - (2/√3)κ < ε/4 + (2/√3)κ` for `κ > 0`, and
constant ground-state expectation `1 / √3`, and evaluates the analytic 2-loop `SU(3)` D-theory
correlation-length formula (`+ (51/121) ln(...)`) proving `(10 : ℝ)^19 < exp(dTheoryTwoLoopLogXi 3 2 13)`
at `e₅² = 2` (which lies inside the bare anisotropic `D₄`-only Abelian `U(1)` mean-field corridor
`(16 / 3)^(1/4) < 2 < 32^(1/4)`).

Does not prove: Any non-Abelian `SU(2)` or `SU(3)` quantum link mean-field or non-perturbative 5D
Monte Carlo Coulomb phase boundary (the 2-loop `SU(3)` asymptotic-freedom evaluation is a pure
analytic perturbative scaling formula and is not linked to a proved `SU(3)` 5D Coulomb phase
boundary), or an embedding of `D₄ × {0, ..., L₅ - 1}` inside bare 4-dimensional `{3,4,3,4}`
(`ℍ⁴`) without an internal layer stack or 5D bulk lift.
-/
theorem thm_pdsq_d4_qutrit_s1_dtheory_coulomb_window_expansion :
    ((Finset.univ.image Vibe.Base.D4.root24).card = 24 ∧ Function.Injective Vibe.Base.D4.root24 ∧
     (∀ i : Fin 24, (d4LinkTriangles i).card = 8) ∧
     d4OriginTriangles.card = 96 ∧ d4OriginTriangles.card / 3 = 32 ∧
     (∀ μ ν : Fin 4, μ ≠ ν → d4MagneticNormPerPlane μ ν = 1) ∧
     (∀ μ : Fin 4, d4ElectricNormPerAxis μ = 3)) ∧
    ((∀ ε κ lam : ℝ,
        (qutritMFHamiltonian ε κ - lam • (1 : Matrix (Fin 3) (Fin 3) ℝ)).det =
          (ε - lam) * (lam ^ 2 - ε * lam - 2 * κ ^ 2)) ∧
     (∀ ε κ : ℝ, 0 < ε → 0 < κ →
        ∃ v : Fin 3 → ℝ,
          v ⬝ᵥ v = 1 ∧
          (qutritMFHamiltonian ε κ).mulVec v = qutritGroundEnergy ε κ • v ∧
          v ⬝ᵥ qutritLinkOperator.mulVec v = qutritGroundExpectation ε κ ∧
          qutritGroundEnergy ε κ < 0 ∧
          qutritGroundEnergy ε κ < ε)) ∧
    ((∀ g5Sq : ℝ, 0 < g5Sq → (HasQutritCoulombSolution 6 4 1 g5Sq ↔ g5Sq ^ 4 ≤ 16 / 3)) ∧
     (∀ g5Sq : ℝ, 0 < g5Sq → (HasQutritCoulombSolution 8 3 1 g5Sq ↔ g5Sq ^ 4 ≤ 32)) ∧
     (∀ g5Sq : ℝ, 0 < g5Sq → (HasQutritCoulombSolution 8 3 3 g5Sq ↔ g5Sq ^ 4 ≤ 32 / 9))) ∧
    ((3 / 2 : ℝ) < (32 / (16 / 3)) ^ (1 / 4 : ℝ) ∧
     (32 / 9 : ℝ) < 16 / 3 ∧
     (32 / 9 : ℝ) ^ (1 / 4 : ℝ) < (16 / 3 : ℝ) ^ (1 / 4 : ℝ)) ∧
    ((∀ ε : ℝ,
        qubitMFHamiltonian ε 0 0 0 = ε / 4 ∧
        qubitMFHamiltonian ε 0 1 1 = ε / 4 ∧
        qubitMFHamiltonian ε 0 1 1 - qubitMFHamiltonian ε 0 0 0 = 0) ∧
     (∀ ε κ lam : ℝ,
        (qubitMFHamiltonian ε κ - lam • (1 : Matrix (Fin 2) (Fin 2) ℝ)).det =
          (lam - (ε / 4 - (2 / Real.sqrt 3) * κ)) * (lam - (ε / 4 + (2 / Real.sqrt 3) * κ))) ∧
     (∀ ε κ : ℝ, 0 < κ →
        ε / 4 - (2 / Real.sqrt 3) * κ < ε / 4 + (2 / Real.sqrt 3) * κ ∧
        ∃ v : Fin 2 → ℝ,
          v ⬝ᵥ v = 1 ∧
          (qubitMFHamiltonian ε κ).mulVec v = (ε / 4 - (2 / Real.sqrt 3) * κ) • v ∧
          v ⬝ᵥ qubitLinkOperator.mulVec v = 1 / Real.sqrt 3)) ∧
    ((16 / 3 : ℝ) ^ (1 / 4 : ℝ) < (2 : ℝ) ∧
     (2 : ℝ) < (32 : ℝ) ^ (1 / 4 : ℝ) ∧
     ¬ HasQutritCoulombSolution 6 4 1 2 ∧
     HasQutritCoulombSolution 8 3 1 2 ∧
     ¬ HasQutritCoulombSolution 8 3 3 2 ∧
     (10 : ℝ) ^ 19 < Real.exp (dTheoryTwoLoopLogXi 3 2 13)) := by
  refine ⟨⟨?_, d4_root24_injective, d4_link_triangles_card,
    d4_origin_triangles_card, by rw [d4_origin_triangles_card],
    d4_magnetic_norm_eq_one, d4_electric_norm_eq_three⟩,
    ⟨qutrit_secular_eq, qutrit_ground_eigenstate⟩, ?_, ?_, ?_, ?_⟩
  · rw [Finset.card_image_of_injective _ d4_root24_injective, Finset.card_univ, Fintype.card_fin]
  · refine ⟨fun _ hg => qutrit_z4_threshold hg, ?_, ?_⟩
    · intro g5Sq hg
      have h := qutrit_d4_threshold (elecScale := 1) (by norm_num) hg
      simpa using h
    · intro g5Sq hg
      have h := qutrit_d4_threshold (elecScale := 3) (by norm_num) hg
      constructor
      · intro hSol
        have hLe := h.mp hSol
        linarith
      · intro hLe
        exact h.mpr (by linarith)
  · refine ⟨rpow_quarter_lt_of_pow4_lt (by norm_num) (by norm_num), by norm_num,
      Real.rpow_lt_rpow (by norm_num) (by norm_num) (by norm_num)⟩
  · refine ⟨?_, qubit_secular_eq, qubit_zero_gap_and_ground_expectation⟩
    intro ε
    exact ⟨rfl, rfl, sub_self _⟩
  · refine ⟨lt_rpow_quarter_of_lt_pow4 (by norm_num) (by norm_num) (by norm_num),
      rpow_quarter_lt_of_pow4_lt (by norm_num) (by norm_num),
      ?_, ?_, ?_, su3_dtheory_13layers_exceeds_1e19⟩
    · rw [qutrit_z4_threshold (by norm_num)]
      norm_num
    · have h := qutrit_d4_threshold (elecScale := 1) (g5Sq := 2) (by norm_num) (by norm_num)
      exact h.mpr (by norm_num)
    · have h := qutrit_d4_threshold (elecScale := 3) (g5Sq := 2) (by norm_num) (by norm_num)
      rw [h]
      norm_num

end PolarDeSitter3434CausalSetAndDTheoryQutrit
end Vibe

end
