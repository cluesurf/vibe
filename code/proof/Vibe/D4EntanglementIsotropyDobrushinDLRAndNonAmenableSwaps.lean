module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.MeasureTheory.Integral.IntervalIntegral.FundThmCalculus

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.MeanValue
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# D_4 Entanglement Isotropy, Dobrushin DLR Uniqueness, and Non-Amenable {3, 4, 3, 4} Swap Bounds

Scope: Three explicit-witness, custom-axiom-free (standard Lean/Mathlib axioms only) Lean 4.35.0
public headline theorems formalizing the algebraic and analytic foundations of the `D_4` vs `Z^4`
entanglement isotropy, Dobrushin DLR uniqueness, and non-amenable `{3, 4, 3, 4}` swap-bound study:
(1) explicit nearest-neighbor root sets of `Z^2, A_2, Z^3, D_3, Z^4, D_4`, antipodal odd-moment
    vanishing (`1, 3, 5`) and spherical 5-design quartic isotropy on `D_4` (`12 ‖n‖^4`) and `A_2`
    (`(9 / 4) ‖n‖^4`), explicit `4 × 4` orthogonal Hadamard involution `H_4` and sextic
    non-isotropy (`12` vs `18`), quartic non-isotropy witnesses on `Z^2, Z^3, D_3, Z^4`, actual
    `4 × 4` `D_4` basis `Matrix.det = -2 s^4` and integer lattice bijection, and true `D_4^*`
    dual-lattice minimality (`‖g‖^2 ≥ 1`) with unit-covolume slab spacing ceiling `2^{-1/4}`,
(2) first-principles `D_4` (`8` triangles, `16` distinct self-excluded neighbor links) vs `Z^4`
    (`6` squares, `18` distinct self-excluded neighbor links) combinatorics (`9 / 8` ratio),
    1D-axial `D_4` partition `[[0, 16], [6, 8]]` and Perron eigenvector `(16, 4 + 4 √7)` derived
    directly from the neighbor edge list, finite and infinite-volume neighbor-sum `sSup` Dobrushin
    contraction, `S^3` Weyl Haar `intervalIntegral` identities (`1, 1 / 4, 4 / (3 π)`), and `SU(2)`
    Dobrushin thresholds across Georgii `tanh`, Bessel Cauchy-Schwarz, and Weyl `L^1`,
(3) unconditional `{3, 4, 3, 4}` Steinberg shell/edge floors (`100 e_R ≥ 2151 B_R`), `Filter.Tendsto`
    `O(1 / R) → 0` Euclidean decay on `Z^4`, and `intermediate_value_Icc` cavity (`b = q - 1`) and
    site (`q = b + 1`) multi-phase coexistence for all `b ≥ 18` and reduced field `0 < H ≤ 1 / 10`.

Does not prove: Finite-region free-fermion correlation-matrix eigensolves, multi-radius ball or
Voronoi 24-cell shift variances, numerical Widom Fermi-surface flux quadrature or fitted slopes,
interacting many-body entanglement spectra, continuum Yang-Mills existence or mass gap, numerical
Bessel variance monotonicity over `κ > 0`, `SU(3)` Weyl quadrature, multi-arm `B_3..B_17` block
thresholds, intermediate crossover windows `[0.317, 18.563]` and `[0.601, 49.500]`, or loop-corrected
critical fields on `{3, 4, 3, 4}` beyond the Bethe tree cavity and site equations. The `{3, 4, 3, 4}`
Steinberg shell/edge recurrences and `Z^4` Ehrhart polynomials are taken as stated structural inputs
in this standalone module (`{3, 4, 3, 4}` shell growth is formally proved from `O^+(4, 1)` over
`Z[√2]` in `Vibe.CuspGrowth`, and `Z^4` Ehrhart formulas are BFS-checked in the companion TypeScript
laboratory), along with the Widom scaling link and single-link `SU(2)` sensitivity bounds.

Headline theorems:
1. `Vibe.D4EntanglementIsotropyDobrushinDLRAndNonAmenableSwaps.thm_d4_widom_spherical_five_design_isotropy_and_dual_slab_spacings`
2. `Vibe.D4EntanglementIsotropyDobrushinDLRAndNonAmenableSwaps.thm_d4_wilson_plaquette_neighbor_gain_and_dobrushin_dlr_uniqueness`
3. `Vibe.D4EntanglementIsotropyDobrushinDLRAndNonAmenableSwaps.thm_nonamenable_3434_edge_boundary_floor_and_swap_bound_obstruction`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace D4EntanglementIsotropyDobrushinDLRAndNonAmenableSwaps

/-! ## Section 1: Root and Neighbor Lattices, Quartic Spherical 5-Design Isotropy, and Dual Slab Spacings -/

/-- Inner product on `ℝ^2`. -/
def dotProductTwo (first second : Fin 2 → ℝ) : ℝ :=
  first 0 * second 0 + first 1 * second 1

/-- Squared Euclidean norm on `ℝ^2`. -/
def squaredNormTwo (vector : Fin 2 → ℝ) : ℝ :=
  dotProductTwo vector vector

/-- Inner product on `ℝ^3`. -/
def dotProductThree (first second : Fin 3 → ℝ) : ℝ :=
  first 0 * second 0 + first 1 * second 1 + first 2 * second 2

/-- Squared Euclidean norm on `ℝ^3`. -/
def squaredNormThree (vector : Fin 3 → ℝ) : ℝ :=
  dotProductThree vector vector

/-- Inner product on `ℝ^4`. -/
def dotProductFour (first second : Fin 4 → ℝ) : ℝ :=
  first 0 * second 0 + first 1 * second 1 + first 2 * second 2 + first 3 * second 3

/-- Squared Euclidean norm on `ℝ^4`. -/
def squaredNormFour (vector : Fin 4 → ℝ) : ℝ :=
  dotProductFour vector vector

/-- Explicit 4 nearest-neighbor unit vectors of `ℤ^2`. -/
def z2NeighborVector (index : Fin 4) : Fin 2 → ℝ :=
  match index.val with
  | 0 => ![1, 0]
  | 1 => ![-1, 0]
  | 2 => ![0, 1]
  | _ => ![0, -1]

/-- Explicit 6 unit-length root vectors of the triangular lattice `A_2`. -/
def a2UnitRootVector (index : Fin 6) : Fin 2 → ℝ :=
  match index.val with
  | 0 => ![1, 0]
  | 1 => ![-1, 0]
  | 2 => ![1 / 2, Real.sqrt 3 / 2]
  | 3 => ![-(1 / 2), -(Real.sqrt 3 / 2)]
  | 4 => ![-(1 / 2), Real.sqrt 3 / 2]
  | _ => ![1 / 2, -(Real.sqrt 3 / 2)]

/-- Explicit 6 nearest-neighbor unit vectors of `ℤ^3`. -/
def z3NeighborVector (index : Fin 6) : Fin 3 → ℝ :=
  match index.val with
  | 0 => ![1, 0, 0]
  | 1 => ![-1, 0, 0]
  | 2 => ![0, 1, 0]
  | 3 => ![0, -1, 0]
  | 4 => ![0, 0, 1]
  | _ => ![0, 0, -1]

/-- Explicit 12 root vectors of `D_3` (face-centered cubic), permutations of `(±1, ±1, 0)`. -/
def d3RootVector (index : Fin 12) : Fin 3 → ℝ :=
  match index.val with
  | 0 => ![1, 1, 0]
  | 1 => ![1, -1, 0]
  | 2 => ![-1, 1, 0]
  | 3 => ![-1, -1, 0]
  | 4 => ![1, 0, 1]
  | 5 => ![1, 0, -1]
  | 6 => ![-1, 0, 1]
  | 7 => ![-1, 0, -1]
  | 8 => ![0, 1, 1]
  | 9 => ![0, 1, -1]
  | 10 => ![0, -1, 1]
  | _ => ![0, -1, -1]

/-- Explicit 8 nearest-neighbor unit vectors of `ℤ^4`. -/
def z4NeighborVector (index : Fin 8) : Fin 4 → ℝ :=
  match index.val with
  | 0 => ![1, 0, 0, 0]
  | 1 => ![-1, 0, 0, 0]
  | 2 => ![0, 1, 0, 0]
  | 3 => ![0, -1, 0, 0]
  | 4 => ![0, 0, 1, 0]
  | 5 => ![0, 0, -1, 0]
  | 6 => ![0, 0, 0, 1]
  | _ => ![0, 0, 0, -1]

/-- Explicit 24 root vectors of `D_4`, permutations of `(±1, ±1, 0, 0)`. -/
def d4RootVector (index : Fin 24) : Fin 4 → ℝ :=
  match index.val with
  | 0 => ![1, 1, 0, 0]
  | 1 => ![1, -1, 0, 0]
  | 2 => ![-1, 1, 0, 0]
  | 3 => ![-1, -1, 0, 0]
  | 4 => ![1, 0, 1, 0]
  | 5 => ![1, 0, -1, 0]
  | 6 => ![-1, 0, 1, 0]
  | 7 => ![-1, 0, -1, 0]
  | 8 => ![1, 0, 0, 1]
  | 9 => ![1, 0, 0, -1]
  | 10 => ![-1, 0, 0, 1]
  | 11 => ![-1, 0, 0, -1]
  | 12 => ![0, 1, 1, 0]
  | 13 => ![0, 1, -1, 0]
  | 14 => ![0, -1, 1, 0]
  | 15 => ![0, -1, -1, 0]
  | 16 => ![0, 1, 0, 1]
  | 17 => ![0, 1, 0, -1]
  | 18 => ![0, -1, 0, 1]
  | 19 => ![0, -1, 0, -1]
  | 20 => ![0, 0, 1, 1]
  | 21 => ![0, 0, 1, -1]
  | 22 => ![0, 0, -1, 1]
  | _ => ![0, 0, -1, -1]

/-- Quadratic directional moment sum in 2D. -/
def quadraticMomentSumTwo (count : ℕ) (vectors : Fin count → Fin 2 → ℝ) (normal : Fin 2 → ℝ) : ℝ :=
  ∑ index : Fin count, (dotProductTwo normal (vectors index)) ^ 2

/-- Quartic directional moment sum in 2D. -/
def quarticMomentSumTwo (count : ℕ) (vectors : Fin count → Fin 2 → ℝ) (normal : Fin 2 → ℝ) : ℝ :=
  ∑ index : Fin count, (dotProductTwo normal (vectors index)) ^ 4

/-- Quadratic directional moment sum in 3D. -/
def quadraticMomentSumThree
    (count : ℕ) (vectors : Fin count → Fin 3 → ℝ) (normal : Fin 3 → ℝ) : ℝ :=
  ∑ index : Fin count, (dotProductThree normal (vectors index)) ^ 2

/-- Quartic directional moment sum in 3D. -/
def quarticMomentSumThree
    (count : ℕ) (vectors : Fin count → Fin 3 → ℝ) (normal : Fin 3 → ℝ) : ℝ :=
  ∑ index : Fin count, (dotProductThree normal (vectors index)) ^ 4

/-- Quadratic directional moment sum in 4D. -/
def quadraticMomentSumFour
    (count : ℕ) (vectors : Fin count → Fin 4 → ℝ) (normal : Fin 4 → ℝ) : ℝ :=
  ∑ index : Fin count, (dotProductFour normal (vectors index)) ^ 2

/-- Quartic directional moment sum in 4D. -/
def quarticMomentSumFour
    (count : ℕ) (vectors : Fin count → Fin 4 → ℝ) (normal : Fin 4 → ℝ) : ℝ :=
  ∑ index : Fin count, (dotProductFour normal (vectors index)) ^ 4

/-- Sextic directional moment sum in 4D. -/
def sexticMomentSumFour
    (count : ℕ) (vectors : Fin count → Fin 4 → ℝ) (normal : Fin 4 → ℝ) : ℝ :=
  ∑ index : Fin count, (dotProductFour normal (vectors index)) ^ 6

/-- Explicit 24 integer root vectors of `D_4`, permutations of `(±1, ±1, 0, 0)`. -/
def d4RootInt (index : Fin 24) : Fin 4 → ℤ :=
  match index.val with
  | 0 => ![1, 1, 0, 0]
  | 1 => ![1, -1, 0, 0]
  | 2 => ![-1, 1, 0, 0]
  | 3 => ![-1, -1, 0, 0]
  | 4 => ![1, 0, 1, 0]
  | 5 => ![1, 0, -1, 0]
  | 6 => ![-1, 0, 1, 0]
  | 7 => ![-1, 0, -1, 0]
  | 8 => ![1, 0, 0, 1]
  | 9 => ![1, 0, 0, -1]
  | 10 => ![-1, 0, 0, 1]
  | 11 => ![-1, 0, 0, -1]
  | 12 => ![0, 1, 1, 0]
  | 13 => ![0, 1, -1, 0]
  | 14 => ![0, -1, 1, 0]
  | 15 => ![0, -1, -1, 0]
  | 16 => ![0, 1, 0, 1]
  | 17 => ![0, 1, 0, -1]
  | 18 => ![0, -1, 0, 1]
  | 19 => ![0, -1, 0, -1]
  | 20 => ![0, 0, 1, 1]
  | 21 => ![0, 0, 1, -1]
  | 22 => ![0, 0, -1, 1]
  | _ => ![0, 0, -1, -1]

/-- Unit-covolume scaling factor `2^{-1/4}` for the integer `D_4` lattice (`|det(s B_{D_4})| = 1`). -/
def d4UnitCovolumeScale : ℝ :=
  (Real.sqrt (Real.sqrt 2))⁻¹

/-- Maximum dual-lattice interplanar slab spacing `d_max = 2^{-1/4}` on unit-covolume `D_4`. -/
def d4MinimalDualSlabSpacing : ℝ :=
  d4UnitCovolumeScale

/-- Root-hyperplane interplanar slab spacing `d_root = 2^{-3/4}` on unit-covolume `D_4`. -/
def d4RootHyperplaneSlabSpacing : ℝ :=
  d4UnitCovolumeScale / Real.sqrt 2

/-- Minimal-dual unit normal `(1, 0, 0, 0)` on `D_4` and `ℤ^4`. -/
def d4MinimalDualUnitNormal : Fin 4 → ℝ :=
  ![1, 0, 0, 0]

/-- Root-hyperplane unit normal `(1 / √2, 1 / √2, 0, 0)` on `D_4`. -/
def d4RootHyperplaneUnitNormal : Fin 4 → ℝ :=
  ![(Real.sqrt 2)⁻¹, (Real.sqrt 2)⁻¹, 0, 0]

/-- Integer `D_4` lattice membership: even coordinate sum `z_0 + z_1 + z_2 + z_3 ∈ 2 ℤ`. -/
def isD4IntegerLatticePoint (point : Fin 4 → ℤ) : Prop :=
  Even (point 0 + point 1 + point 2 + point 3)

/-- Dual-lattice `D_4^*` membership: integer inner product with every point of the integer `D_4`
    lattice (`∀ z ∈ D_4, g · z ∈ ℤ`). -/
def isD4DualVector (dualVector : Fin 4 → ℝ) : Prop :=
  ∀ point : Fin 4 → ℤ, isD4IntegerLatticePoint point →
    ∃ integerPairing : ℤ,
      dotProductFour dualVector (fun axis => (point axis : ℝ)) = (integerPairing : ℝ)

/-- Unit-covolume embedding of an integer `D_4` point into `ℝ^4`. -/
def d4UnitCovolumeEmbedding (point : Fin 4 → ℤ) : Fin 4 → ℝ :=
  fun axis => d4UnitCovolumeScale * (point axis : ℝ)

/-- Unit-covolume embedding of an integer `ℤ^4` point into `ℝ^4`. -/
def z4UnitCovolumeEmbedding (point : Fin 4 → ℤ) : Fin 4 → ℝ :=
  fun axis => (point axis : ℝ)

/-- Integer `4 × 4` basis matrix of `D_4` with rows
    `(1, 1, 0, 0), (1, -1, 0, 0), (0, 1, -1, 0), (0, 0, 1, -1)`. -/
def d4BasisIntMatrix : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of ![
    ![1, 1, 0, 0],
    ![1, -1, 0, 0],
    ![0, 1, -1, 0],
    ![0, 0, 1, -1]
  ]

/-- Real `4 × 4` basis matrix of `D_4` scaled by `scale`, with rows
    `(scale, scale, 0, 0), (scale, -scale, 0, 0), (0, scale, -scale, 0), (0, 0, scale, -scale)`. -/
def d4BasisMatrix (scale : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of ![
    ![scale, scale, 0, 0],
    ![scale, -scale, 0, 0],
    ![0, scale, -scale, 0],
    ![0, 0, scale, -scale]
  ]

/-- Explicit `4 × 4` orthogonal Hadamard involution `H_4 ∈ W(F_4)` with entries `±1 / 2`,
    mapping `![1, 0, 0, 0]` to `![1 / 2, 1 / 2, 1 / 2, 1 / 2]` and preserving the `D_4` root set. -/
def hadamardFourMatrix : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of ![
    ![1 / 2, 1 / 2, 1 / 2, 1 / 2],
    ![1 / 2, -(1 / 2), 1 / 2, -(1 / 2)],
    ![1 / 2, 1 / 2, -(1 / 2), -(1 / 2)],
    ![1 / 2, -(1 / 2), -(1 / 2), 1 / 2]
  ]

private theorem sqrt_three_sq : (Real.sqrt 3) ^ 2 = 3 :=
  Real.sq_sqrt (by norm_num)

private theorem sqrt_two_sq : (Real.sqrt 2) ^ 2 = 2 :=
  Real.sq_sqrt (by norm_num)

private theorem sqrt_two_pos : 0 < Real.sqrt 2 :=
  Real.sqrt_pos.mpr (by norm_num)

private theorem sqrt_three_pos : 0 < Real.sqrt 3 :=
  Real.sqrt_pos.mpr (by norm_num)

private theorem d4UnitCovolumeScale_pos : 0 < d4UnitCovolumeScale := by
  unfold d4UnitCovolumeScale
  exact inv_pos.mpr (Real.sqrt_pos.mpr sqrt_two_pos)

private theorem d4UnitCovolumeScale_pow_four : d4UnitCovolumeScale ^ 4 = 1 / 2 := by
  unfold d4UnitCovolumeScale
  have hInnerPos : 0 ≤ Real.sqrt 2 := le_of_lt sqrt_two_pos
  have hSq1 : (Real.sqrt (Real.sqrt 2)) ^ 2 = Real.sqrt 2 := Real.sq_sqrt hInnerPos
  have hPow4 : (Real.sqrt (Real.sqrt 2)) ^ 4 = 2 := by
    calc (Real.sqrt (Real.sqrt 2)) ^ 4
        = ((Real.sqrt (Real.sqrt 2)) ^ 2) ^ 2 := by ring
      _ = (Real.sqrt 2) ^ 2 := by rw [hSq1]
      _ = 2 := sqrt_two_sq
  rw [inv_pow, hPow4]
  norm_num

private theorem z2_vectors_injective_and_norms :
    Function.Injective z2NeighborVector ∧
    (∀ index : Fin 4, squaredNormTwo (z2NeighborVector index) = 1) := by
  constructor
  · intro i j hij
    have h0 := congrFun hij 0
    have h1 := congrFun hij 1
    fin_cases i <;> fin_cases j <;> try rfl
    all_goals
      exfalso
      simp only [z2NeighborVector, Matrix.cons_val_zero, Matrix.cons_val_one] at h0 h1
      linarith
  · intro i
    fin_cases i <;> simp [squaredNormTwo, dotProductTwo, z2NeighborVector]

private theorem a2_vectors_injective_and_norms :
    Function.Injective a2UnitRootVector ∧
    (∀ index : Fin 6, squaredNormTwo (a2UnitRootVector index) = 1) := by
  constructor
  · intro i j hij
    have h0 := congrFun hij 0
    have h1 := congrFun hij 1
    fin_cases i <;> fin_cases j <;> try rfl
    all_goals
      exfalso
      simp only [a2UnitRootVector, Matrix.cons_val_zero, Matrix.cons_val_one] at h0 h1
      linarith [sqrt_three_pos]
  · intro i
    fin_cases i <;> simp [squaredNormTwo, dotProductTwo, a2UnitRootVector] <;>
      nlinarith [sqrt_three_sq]

private theorem z3_vectors_injective_and_norms :
    Function.Injective z3NeighborVector ∧
    (∀ index : Fin 6, squaredNormThree (z3NeighborVector index) = 1) := by
  constructor
  · intro i j hij
    have h0 := congrFun hij 0
    have h1 := congrFun hij 1
    have h2 := congrFun hij 2
    fin_cases i <;> fin_cases j <;> try rfl
    all_goals
      exfalso
      simp only [z3NeighborVector, Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.cons_val_two, Matrix.head_cons, Matrix.tail_cons] at h0 h1 h2
      linarith
  · intro i
    fin_cases i <;> simp [squaredNormThree, dotProductThree, z3NeighborVector]

private def d3RootIntLookup (index : Fin 12) : Fin 3 → ℤ :=
  match index.val with
  | 0 => ![1, 1, 0]
  | 1 => ![1, -1, 0]
  | 2 => ![-1, 1, 0]
  | 3 => ![-1, -1, 0]
  | 4 => ![1, 0, 1]
  | 5 => ![1, 0, -1]
  | 6 => ![-1, 0, 1]
  | 7 => ![-1, 0, -1]
  | 8 => ![0, 1, 1]
  | 9 => ![0, 1, -1]
  | 10 => ![0, -1, 1]
  | _ => ![0, -1, -1]

private theorem d3_vectors_injective_and_norms :
    Function.Injective d3RootVector ∧
    (∀ index : Fin 12, squaredNormThree (d3RootVector index) = 2) := by
  have hCast : ∀ (i : Fin 12) (axis : Fin 3), d3RootVector i axis = (d3RootIntLookup i axis : ℝ) := by
    intro i axis
    fin_cases i <;> fin_cases axis <;> norm_num [d3RootVector, d3RootIntLookup]
  have hIntInj : Function.Injective d3RootIntLookup := by
    intro i j hij
    have hDec : ∀ a b : Fin 12,
        (d3RootIntLookup a 0 = d3RootIntLookup b 0 ∧
         d3RootIntLookup a 1 = d3RootIntLookup b 1 ∧
         d3RootIntLookup a 2 = d3RootIntLookup b 2) → a = b := by
      decide
    exact hDec i j ⟨congrFun hij 0, congrFun hij 1, congrFun hij 2⟩
  have hIntNorm : ∀ i : Fin 12,
      d3RootIntLookup i 0 * d3RootIntLookup i 0 +
      d3RootIntLookup i 1 * d3RootIntLookup i 1 +
      d3RootIntLookup i 2 * d3RootIntLookup i 2 = 2 := by
    decide
  constructor
  · intro i j hij
    apply hIntInj
    funext axis
    exact Int.cast_injective (by rw [← hCast i axis, ← hCast j axis, hij])
  · intro i
    unfold squaredNormThree dotProductThree
    rw [hCast i 0, hCast i 1, hCast i 2]
    exact_mod_cast hIntNorm i

private theorem z4_vectors_injective_and_norms :
    Function.Injective z4NeighborVector ∧
    (∀ index : Fin 8, squaredNormFour (z4NeighborVector index) = 1) := by
  constructor
  · intro i j hij
    have h0 := congrFun hij 0
    have h1 := congrFun hij 1
    have h2 := congrFun hij 2
    have h3 := congrFun hij 3
    fin_cases i <;> fin_cases j <;> try rfl
    all_goals
      exfalso
      simp only [z4NeighborVector, Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons] at h0 h1 h2 h3
      linarith
  · intro i
    fin_cases i <;> simp [squaredNormFour, dotProductFour, z4NeighborVector]

private theorem d4_vectors_injective_and_norms :
    Function.Injective d4RootVector ∧
    (∀ index : Fin 24, squaredNormFour (d4RootVector index) = 2) ∧
    (∀ index : Fin 24, isD4IntegerLatticePoint (d4RootInt index)) ∧
    (∀ (index : Fin 24) (axis : Fin 4), d4RootVector index axis = (d4RootInt index axis : ℝ)) := by
  have hCast : ∀ (i : Fin 24) (axis : Fin 4), d4RootVector i axis = (d4RootInt i axis : ℝ) := by
    intro i axis
    fin_cases i <;> fin_cases axis <;> norm_num [d4RootVector, d4RootInt]
  have hIntInj : Function.Injective d4RootInt := by
    intro i j hij
    have hDec : ∀ a b : Fin 24,
        (d4RootInt a 0 = d4RootInt b 0 ∧
         d4RootInt a 1 = d4RootInt b 1 ∧
         d4RootInt a 2 = d4RootInt b 2 ∧
         d4RootInt a 3 = d4RootInt b 3) → a = b := by
      decide
    exact hDec i j ⟨congrFun hij 0, congrFun hij 1, congrFun hij 2, congrFun hij 3⟩
  have hIntNorm : ∀ i : Fin 24,
      d4RootInt i 0 * d4RootInt i 0 +
      d4RootInt i 1 * d4RootInt i 1 +
      d4RootInt i 2 * d4RootInt i 2 +
      d4RootInt i 3 * d4RootInt i 3 = 2 := by
    decide
  have hIntParity : ∀ i : Fin 24,
      (d4RootInt i 0 + d4RootInt i 1 + d4RootInt i 2 + d4RootInt i 3) % 2 = 0 := by
    decide
  refine ⟨?_, ?_, ?_, hCast⟩
  · intro i j hij
    apply hIntInj
    funext axis
    exact Int.cast_injective (by rw [← hCast i axis, ← hCast j axis, hij])
  · intro i
    unfold squaredNormFour dotProductFour
    rw [hCast i 0, hCast i 1, hCast i 2, hCast i 3]
    exact_mod_cast hIntNorm i
  · intro i
    have hMod := hIntParity i
    exact ⟨(d4RootInt i 0 + d4RootInt i 1 + d4RootInt i 2 + d4RootInt i 3) / 2, by omega⟩

private theorem fin24_sum_expand (f : Fin 24 → ℝ) :
    (∑ i : Fin 24, f i) =
      f ⟨0, by decide⟩ + f ⟨1, by decide⟩ + f ⟨2, by decide⟩ + f ⟨3, by decide⟩ +
      f ⟨4, by decide⟩ + f ⟨5, by decide⟩ + f ⟨6, by decide⟩ + f ⟨7, by decide⟩ +
      f ⟨8, by decide⟩ + f ⟨9, by decide⟩ + f ⟨10, by decide⟩ + f ⟨11, by decide⟩ +
      f ⟨12, by decide⟩ + f ⟨13, by decide⟩ + f ⟨14, by decide⟩ + f ⟨15, by decide⟩ +
      f ⟨16, by decide⟩ + f ⟨17, by decide⟩ + f ⟨18, by decide⟩ + f ⟨19, by decide⟩ +
      f ⟨20, by decide⟩ + f ⟨21, by decide⟩ + f ⟨22, by decide⟩ + f ⟨23, by decide⟩ := by
  have hList : List.finRange 24 =
      [⟨0, by decide⟩, ⟨1, by decide⟩, ⟨2, by decide⟩, ⟨3, by decide⟩,
       ⟨4, by decide⟩, ⟨5, by decide⟩, ⟨6, by decide⟩, ⟨7, by decide⟩,
       ⟨8, by decide⟩, ⟨9, by decide⟩, ⟨10, by decide⟩, ⟨11, by decide⟩,
       ⟨12, by decide⟩, ⟨13, by decide⟩, ⟨14, by decide⟩, ⟨15, by decide⟩,
       ⟨16, by decide⟩, ⟨17, by decide⟩, ⟨18, by decide⟩, ⟨19, by decide⟩,
       ⟨20, by decide⟩, ⟨21, by decide⟩, ⟨22, by decide⟩, ⟨23, by decide⟩] := by
    decide
  rw [Fin.sum_univ_def, hList]
  simp only [List.map_cons, List.map_nil, List.sum_cons, List.sum_nil, add_zero]
  ring

private theorem z2_moments_exact (normal : Fin 2 → ℝ) :
    quadraticMomentSumTwo 4 z2NeighborVector normal = 2 * squaredNormTwo normal ∧
    quarticMomentSumTwo 4 z2NeighborVector normal = 2 * (normal 0 ^ 4 + normal 1 ^ 4) := by
  constructor
  · simp [quadraticMomentSumTwo, Fin.sum_univ_four, squaredNormTwo, dotProductTwo,
      z2NeighborVector]
    ring
  · simp [quarticMomentSumTwo, Fin.sum_univ_four, dotProductTwo, z2NeighborVector]
    ring

private theorem a2_moments_exact (normal : Fin 2 → ℝ) :
    quadraticMomentSumTwo 6 a2UnitRootVector normal = 3 * squaredNormTwo normal ∧
    quarticMomentSumTwo 6 a2UnitRootVector normal = (9 / 4) * (squaredNormTwo normal) ^ 2 := by
  have hS3 : (Real.sqrt 3) ^ 2 = 3 := sqrt_three_sq
  have hS3Four : (Real.sqrt 3) ^ 4 = 9 := by
    calc (Real.sqrt 3) ^ 4 = ((Real.sqrt 3) ^ 2) ^ 2 := by ring
      _ = 3 ^ 2 := by rw [hS3]
      _ = 9 := by norm_num
  constructor
  · simp [quadraticMomentSumTwo, Fin.sum_univ_six, squaredNormTwo, dotProductTwo,
      a2UnitRootVector]
    nlinarith [hS3]
  · simp only [quarticMomentSumTwo, Fin.sum_univ_six, squaredNormTwo, dotProductTwo,
      a2UnitRootVector, Fin.isValue, Matrix.cons_val_zero, Matrix.cons_val_one]
    calc (normal 0 * 1 + normal 1 * 0) ^ 4 + (normal 0 * -1 + normal 1 * 0) ^ 4 +
          (normal 0 * (1 / 2) + normal 1 * (Real.sqrt 3 / 2)) ^ 4 +
          (normal 0 * -(1 / 2) + normal 1 * -(Real.sqrt 3 / 2)) ^ 4 +
          (normal 0 * -(1 / 2) + normal 1 * (Real.sqrt 3 / 2)) ^ 4 +
          (normal 0 * (1 / 2) + normal 1 * -(Real.sqrt 3 / 2)) ^ 4
        = (9 / 4) * normal 0 ^ 4 + (3 / 2) * (Real.sqrt 3) ^ 2 * normal 0 ^ 2 * normal 1 ^ 2 +
            (1 / 4) * (Real.sqrt 3) ^ 4 * normal 1 ^ 4 := by ring
      _ = (9 / 4) * normal 0 ^ 4 + (3 / 2) * 3 * normal 0 ^ 2 * normal 1 ^ 2 +
            (1 / 4) * 9 * normal 1 ^ 4 := by rw [hS3, hS3Four]
      _ = (9 / 4) * (normal 0 * normal 0 + normal 1 * normal 1) ^ 2 := by ring

private theorem z3_moments_exact (normal : Fin 3 → ℝ) :
    quadraticMomentSumThree 6 z3NeighborVector normal = 2 * squaredNormThree normal ∧
    quarticMomentSumThree 6 z3NeighborVector normal =
      2 * (normal 0 ^ 4 + normal 1 ^ 4 + normal 2 ^ 4) := by
  constructor
  · simp [quadraticMomentSumThree, Fin.sum_univ_six, squaredNormThree, dotProductThree,
      z3NeighborVector]
    ring
  · simp [quarticMomentSumThree, Fin.sum_univ_six, dotProductThree, z3NeighborVector]
    ring

private theorem d3_moments_exact (normal : Fin 3 → ℝ) :
    quadraticMomentSumThree 12 d3RootVector normal = 8 * squaredNormThree normal ∧
    quarticMomentSumThree 12 d3RootVector normal =
      12 * (squaredNormThree normal) ^ 2 - 4 * (normal 0 ^ 4 + normal 1 ^ 4 + normal 2 ^ 4) := by
  constructor
  · simp [quadraticMomentSumThree, Fin.sum_univ_succ, squaredNormThree, dotProductThree,
      d3RootVector]
    ring
  · simp [quarticMomentSumThree, Fin.sum_univ_succ, squaredNormThree, dotProductThree,
      d3RootVector]
    ring

private theorem z4_moments_exact (normal : Fin 4 → ℝ) :
    quadraticMomentSumFour 8 z4NeighborVector normal = 2 * squaredNormFour normal ∧
    quarticMomentSumFour 8 z4NeighborVector normal =
      2 * (normal 0 ^ 4 + normal 1 ^ 4 + normal 2 ^ 4 + normal 3 ^ 4) := by
  constructor
  · simp [quadraticMomentSumFour, Fin.sum_univ_eight, squaredNormFour, dotProductFour,
      z4NeighborVector]
    ring
  · simp [quarticMomentSumFour, Fin.sum_univ_eight, dotProductFour, z4NeighborVector]
    ring

private theorem d4_moments_exact (normal : Fin 4 → ℝ) :
    quadraticMomentSumFour 24 d4RootVector normal = 12 * squaredNormFour normal ∧
    quarticMomentSumFour 24 d4RootVector normal = 12 * (squaredNormFour normal) ^ 2 := by
  constructor
  · unfold quadraticMomentSumFour squaredNormFour
    rw [fin24_sum_expand]
    simp only [dotProductFour, d4RootVector, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
    ring
  · unfold quarticMomentSumFour squaredNormFour
    rw [fin24_sum_expand]
    simp only [dotProductFour, d4RootVector, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
    ring

private theorem d4_sextic_formula (normal : Fin 4 → ℝ) :
    sexticMomentSumFour 24 d4RootVector normal =
      12 * (normal 0 ^ 6 + normal 1 ^ 6 + normal 2 ^ 6 + normal 3 ^ 6) +
      60 * ((normal 0 ^ 4 * normal 1 ^ 2 + normal 0 ^ 2 * normal 1 ^ 4) +
            (normal 0 ^ 4 * normal 2 ^ 2 + normal 0 ^ 2 * normal 2 ^ 4) +
            (normal 0 ^ 4 * normal 3 ^ 2 + normal 0 ^ 2 * normal 3 ^ 4) +
            (normal 1 ^ 4 * normal 2 ^ 2 + normal 1 ^ 2 * normal 2 ^ 4) +
            (normal 1 ^ 4 * normal 3 ^ 2 + normal 1 ^ 2 * normal 3 ^ 4) +
            (normal 2 ^ 4 * normal 3 ^ 2 + normal 2 ^ 2 * normal 3 ^ 4)) := by
  unfold sexticMomentSumFour
  rw [fin24_sum_expand]
  simp only [dotProductFour, d4RootVector, Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
  ring

private theorem d4_sextic_witnesses :
    let axisNormal : Fin 4 → ℝ := ![1, 0, 0, 0]
    let hadamardNormal : Fin 4 → ℝ := ![1 / 2, 1 / 2, 1 / 2, 1 / 2]
    let rootNormal : Fin 4 → ℝ := ![(Real.sqrt 2)⁻¹, (Real.sqrt 2)⁻¹, 0, 0]
    squaredNormFour axisNormal = 1 ∧
    squaredNormFour hadamardNormal = 1 ∧
    squaredNormFour rootNormal = 1 ∧
    sexticMomentSumFour 24 d4RootVector axisNormal = 12 ∧
    sexticMomentSumFour 24 d4RootVector hadamardNormal = 12 ∧
    sexticMomentSumFour 24 d4RootVector rootNormal = 18 := by
  dsimp only
  have hS2 : (Real.sqrt 2) ^ 2 = 2 := sqrt_two_sq
  have hInvSq : ((Real.sqrt 2)⁻¹) ^ 2 = 1 / 2 := by
    rw [inv_pow, hS2]
    norm_num
  have hInvPow4 : ((Real.sqrt 2)⁻¹) ^ 4 = 1 / 4 := by
    calc ((Real.sqrt 2)⁻¹) ^ 4 = (((Real.sqrt 2)⁻¹) ^ 2) ^ 2 := by ring
      _ = (1 / 2) ^ 2 := by rw [hInvSq]
      _ = 1 / 4 := by norm_num
  have hInvPow6 : ((Real.sqrt 2)⁻¹) ^ 6 = 1 / 8 := by
    calc ((Real.sqrt 2)⁻¹) ^ 6 = (((Real.sqrt 2)⁻¹) ^ 2) ^ 3 := by ring
      _ = (1 / 2) ^ 3 := by rw [hInvSq]
      _ = 1 / 8 := by norm_num
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · simp [squaredNormFour, dotProductFour]
  · simp [squaredNormFour, dotProductFour]; norm_num
  · simp [squaredNormFour, dotProductFour]
    have hSum : (Real.sqrt 2)⁻¹ * (Real.sqrt 2)⁻¹ + (Real.sqrt 2)⁻¹ * (Real.sqrt 2)⁻¹ =
        2 * ((Real.sqrt 2)⁻¹) ^ 2 := by ring
    rw [hSum, hInvSq]
    norm_num
  · rw [d4_sextic_formula]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
    norm_num
  · rw [d4_sextic_formula]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
    norm_num
  · rw [d4_sextic_formula]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
    rw [hInvSq, hInvPow4, hInvPow6]
    norm_num

private theorem non_five_design_quartic_witnesses :
    (∃ first second : Fin 2 → ℝ,
      squaredNormTwo first = 1 ∧ squaredNormTwo second = 1 ∧
      quarticMomentSumTwo 4 z2NeighborVector first ≠
        quarticMomentSumTwo 4 z2NeighborVector second) ∧
    (∃ first second : Fin 3 → ℝ,
      squaredNormThree first = 1 ∧ squaredNormThree second = 1 ∧
      quarticMomentSumThree 6 z3NeighborVector first ≠
        quarticMomentSumThree 6 z3NeighborVector second) ∧
    (∃ first second : Fin 3 → ℝ,
      squaredNormThree first = 1 ∧ squaredNormThree second = 1 ∧
      quarticMomentSumThree 12 d3RootVector first ≠
        quarticMomentSumThree 12 d3RootVector second) ∧
    (∃ first second : Fin 4 → ℝ,
      squaredNormFour first = 1 ∧ squaredNormFour second = 1 ∧
      quarticMomentSumFour 8 z4NeighborVector first ≠
        quarticMomentSumFour 8 z4NeighborVector second) := by
  have hInvTwoSq : ((Real.sqrt 2)⁻¹) ^ 2 = 1 / 2 := by
    rw [inv_pow, sqrt_two_sq]; norm_num
  have hInvThreeSq : ((Real.sqrt 3)⁻¹) ^ 2 = 1 / 3 := by
    rw [inv_pow, sqrt_three_sq]; norm_num
  have hInvThreePow4 : ((Real.sqrt 3)⁻¹) ^ 4 = 1 / 9 := by
    calc ((Real.sqrt 3)⁻¹) ^ 4 = (((Real.sqrt 3)⁻¹) ^ 2) ^ 2 := by ring
      _ = (1 / 3) ^ 2 := by rw [hInvThreeSq]
      _ = 1 / 9 := by norm_num
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨![1, 0], ![(Real.sqrt 2)⁻¹, (Real.sqrt 2)⁻¹], ?_, ?_, ?_⟩
    · simp [squaredNormTwo, dotProductTwo]
    · simp [squaredNormTwo, dotProductTwo]
      have hEq : (Real.sqrt 2)⁻¹ * (Real.sqrt 2)⁻¹ + (Real.sqrt 2)⁻¹ * (Real.sqrt 2)⁻¹ =
          2 * ((Real.sqrt 2)⁻¹) ^ 2 := by ring
      rw [hEq, hInvTwoSq]; norm_num
    · rw [(z2_moments_exact _).2, (z2_moments_exact _).2]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one]
      have hPow4 : ((Real.sqrt 2)⁻¹) ^ 4 = 1 / 4 := by
        calc ((Real.sqrt 2)⁻¹) ^ 4 = (((Real.sqrt 2)⁻¹) ^ 2) ^ 2 := by ring
          _ = (1 / 2) ^ 2 := by rw [hInvTwoSq]
          _ = 1 / 4 := by norm_num
      rw [hPow4]; norm_num
  · refine ⟨![1, 0, 0], ![(Real.sqrt 3)⁻¹, (Real.sqrt 3)⁻¹, (Real.sqrt 3)⁻¹], ?_, ?_, ?_⟩
    · simp [squaredNormThree, dotProductThree]
    · simp [squaredNormThree, dotProductThree]
      have hEq : (Real.sqrt 3)⁻¹ * (Real.sqrt 3)⁻¹ + (Real.sqrt 3)⁻¹ * (Real.sqrt 3)⁻¹ +
          (Real.sqrt 3)⁻¹ * (Real.sqrt 3)⁻¹ = 3 * ((Real.sqrt 3)⁻¹) ^ 2 := by ring
      rw [hEq, hInvThreeSq]; norm_num
    · rw [(z3_moments_exact _).2, (z3_moments_exact _).2]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
        Matrix.head_cons, Matrix.tail_cons]
      have hEval : (2 : ℝ) * (((Real.sqrt 3)⁻¹) ^ 4 + ((Real.sqrt 3)⁻¹) ^ 4 +
          ((Real.sqrt 3)⁻¹) ^ 4) = 2 / 3 := by
        rw [hInvThreePow4]; norm_num
      rw [hEval]; norm_num
  · refine ⟨![1, 0, 0], ![(Real.sqrt 3)⁻¹, (Real.sqrt 3)⁻¹, (Real.sqrt 3)⁻¹], ?_, ?_, ?_⟩
    · simp [squaredNormThree, dotProductThree]
    · simp [squaredNormThree, dotProductThree]
      have hEq : (Real.sqrt 3)⁻¹ * (Real.sqrt 3)⁻¹ + (Real.sqrt 3)⁻¹ * (Real.sqrt 3)⁻¹ +
          (Real.sqrt 3)⁻¹ * (Real.sqrt 3)⁻¹ = 3 * ((Real.sqrt 3)⁻¹) ^ 2 := by ring
      rw [hEq, hInvThreeSq]; norm_num
    · rw [(d3_moments_exact _).2, (d3_moments_exact _).2]
      have hN1 : squaredNormThree ![1, 0, 0] = 1 := by simp [squaredNormThree, dotProductThree]
      have hN2 : squaredNormThree ![(Real.sqrt 3)⁻¹, (Real.sqrt 3)⁻¹, (Real.sqrt 3)⁻¹] = 1 := by
        simp [squaredNormThree, dotProductThree]
        have hEq : (Real.sqrt 3)⁻¹ * (Real.sqrt 3)⁻¹ + (Real.sqrt 3)⁻¹ * (Real.sqrt 3)⁻¹ +
            (Real.sqrt 3)⁻¹ * (Real.sqrt 3)⁻¹ = 3 * ((Real.sqrt 3)⁻¹) ^ 2 := by ring
        rw [hEq, hInvThreeSq]; norm_num
      rw [hN1, hN2]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
        Matrix.head_cons, Matrix.tail_cons]
      have hEval : ((Real.sqrt 3)⁻¹) ^ 4 + ((Real.sqrt 3)⁻¹) ^ 4 + ((Real.sqrt 3)⁻¹) ^ 4 = 1 / 3 := by
        rw [hInvThreePow4]; norm_num
      rw [hEval]; norm_num
  · refine ⟨![1, 0, 0, 0], ![1 / 2, 1 / 2, 1 / 2, 1 / 2], ?_, ?_, ?_⟩
    · simp [squaredNormFour, dotProductFour]
    · simp [squaredNormFour, dotProductFour]; norm_num
    · rw [(z4_moments_exact _).2, (z4_moments_exact _).2]
      norm_num

private def d4AntipodalIndex (index : Fin 24) : Fin 24 :=
  ⟨4 * (index.val / 4) + (3 - index.val % 4), by omega⟩

private def a2AntipodalIndex (index : Fin 6) : Fin 6 :=
  ⟨2 * (index.val / 2) + (1 - index.val % 2), by omega⟩

private def hadamardRootIndex (index : Fin 24) : Fin 24 :=
  match index.val with
  | 0 => ⟨4, by decide⟩
  | 1 => ⟨16, by decide⟩
  | 2 => ⟨19, by decide⟩
  | 3 => ⟨7, by decide⟩
  | 4 => ⟨0, by decide⟩
  | 5 => ⟨20, by decide⟩
  | 6 => ⟨23, by decide⟩
  | 7 => ⟨3, by decide⟩
  | 8 => ⟨8, by decide⟩
  | 9 => ⟨12, by decide⟩
  | 10 => ⟨15, by decide⟩
  | 11 => ⟨11, by decide⟩
  | 12 => ⟨9, by decide⟩
  | 13 => ⟨14, by decide⟩
  | 14 => ⟨13, by decide⟩
  | 15 => ⟨10, by decide⟩
  | 16 => ⟨1, by decide⟩
  | 17 => ⟨21, by decide⟩
  | 18 => ⟨22, by decide⟩
  | 19 => ⟨2, by decide⟩
  | 20 => ⟨5, by decide⟩
  | 21 => ⟨17, by decide⟩
  | 22 => ⟨18, by decide⟩
  | _ => ⟨6, by decide⟩

private theorem d4_antipodal_and_odd_moments :
    (∀ i : Fin 24, ∃ j : Fin 24, ∀ axis : Fin 4, d4RootVector j axis = -(d4RootVector i axis)) ∧
    (∀ (normal : Fin 4 → ℝ) (k : ℕ),
      ∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ (2 * k + 1) = 0) ∧
    (∀ normal : Fin 4 → ℝ,
      (∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ 1 = 0) ∧
      (∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ 3 = 0) ∧
      (∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ 5 = 0)) := by
  have hInv : Function.Involutive d4AntipodalIndex := by
    intro i
    fin_cases i <;> decide
  have hNeg : ∀ (i : Fin 24) (axis : Fin 4),
      d4RootVector (d4AntipodalIndex i) axis = -(d4RootVector i axis) := by
    intro i axis
    fin_cases i <;> fin_cases axis <;> norm_num [d4RootVector, d4AntipodalIndex]
  have hAllOdd : ∀ (normal : Fin 4 → ℝ) (k : ℕ),
      ∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ (2 * k + 1) = 0 := by
    intro normal k
    let perm : Equiv.Perm (Fin 24) := Function.Involutive.toPerm d4AntipodalIndex hInv
    have hSum :
        ∑ i : Fin 24, (dotProductFour normal (d4RootVector (perm i))) ^ (2 * k + 1) =
          ∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ (2 * k + 1) :=
      Equiv.sum_comp perm (fun i => (dotProductFour normal (d4RootVector i)) ^ (2 * k + 1))
    have hTermNeg : ∀ i : Fin 24,
        (dotProductFour normal (d4RootVector (perm i))) ^ (2 * k + 1) =
          -((dotProductFour normal (d4RootVector i)) ^ (2 * k + 1)) := by
      intro i
      have hDot : dotProductFour normal (d4RootVector (perm i)) =
          -(dotProductFour normal (d4RootVector i)) := by
        change dotProductFour normal (d4RootVector (d4AntipodalIndex i)) = _
        unfold dotProductFour
        rw [hNeg i 0, hNeg i 1, hNeg i 2, hNeg i 3]
        ring
      rw [hDot]
      exact Odd.neg_pow ⟨k, rfl⟩ _
    have hEqNeg :
        ∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ (2 * k + 1) =
          -(∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ (2 * k + 1)) := by
      calc ∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ (2 * k + 1)
          = ∑ i : Fin 24, (dotProductFour normal (d4RootVector (perm i))) ^ (2 * k + 1) := hSum.symm
        _ = ∑ i : Fin 24, -((dotProductFour normal (d4RootVector i)) ^ (2 * k + 1)) :=
            Finset.sum_congr rfl (fun i _ => hTermNeg i)
        _ = -(∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ (2 * k + 1)) := by
            rw [Finset.sum_neg_distrib]
    linarith
  exact ⟨fun i => ⟨d4AntipodalIndex i, hNeg i⟩, hAllOdd,
    fun normal => ⟨hAllOdd normal 0, hAllOdd normal 1, hAllOdd normal 2⟩⟩

private theorem a2_antipodal_and_odd_moments :
    (∀ i : Fin 6, ∃ j : Fin 6, ∀ axis : Fin 2, a2UnitRootVector j axis = -(a2UnitRootVector i axis)) ∧
    (∀ (normal : Fin 2 → ℝ) (k : ℕ),
      ∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ (2 * k + 1) = 0) ∧
    (∀ normal : Fin 2 → ℝ,
      (∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ 1 = 0) ∧
      (∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ 3 = 0) ∧
      (∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ 5 = 0)) := by
  have hInv : Function.Involutive a2AntipodalIndex := by
    intro i
    fin_cases i <;> decide
  have hNeg : ∀ (i : Fin 6) (axis : Fin 2),
      a2UnitRootVector (a2AntipodalIndex i) axis = -(a2UnitRootVector i axis) := by
    intro i axis
    fin_cases i <;> fin_cases axis <;> simp [a2UnitRootVector, a2AntipodalIndex]
  have hAllOdd : ∀ (normal : Fin 2 → ℝ) (k : ℕ),
      ∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ (2 * k + 1) = 0 := by
    intro normal k
    let perm : Equiv.Perm (Fin 6) := Function.Involutive.toPerm a2AntipodalIndex hInv
    have hSum :
        ∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector (perm i))) ^ (2 * k + 1) =
          ∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ (2 * k + 1) :=
      Equiv.sum_comp perm (fun i => (dotProductTwo normal (a2UnitRootVector i)) ^ (2 * k + 1))
    have hTermNeg : ∀ i : Fin 6,
        (dotProductTwo normal (a2UnitRootVector (perm i))) ^ (2 * k + 1) =
          -((dotProductTwo normal (a2UnitRootVector i)) ^ (2 * k + 1)) := by
      intro i
      have hDot : dotProductTwo normal (a2UnitRootVector (perm i)) =
          -(dotProductTwo normal (a2UnitRootVector i)) := by
        change dotProductTwo normal (a2UnitRootVector (a2AntipodalIndex i)) = _
        unfold dotProductTwo
        rw [hNeg i 0, hNeg i 1]
        ring
      rw [hDot]
      exact Odd.neg_pow ⟨k, rfl⟩ _
    have hEqNeg :
        ∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ (2 * k + 1) =
          -(∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ (2 * k + 1)) := by
      calc ∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ (2 * k + 1)
          = ∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector (perm i))) ^ (2 * k + 1) := hSum.symm
        _ = ∑ i : Fin 6, -((dotProductTwo normal (a2UnitRootVector i)) ^ (2 * k + 1)) :=
            Finset.sum_congr rfl (fun i _ => hTermNeg i)
        _ = -(∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ (2 * k + 1)) := by
            rw [Finset.sum_neg_distrib]
    linarith
  exact ⟨fun i => ⟨a2AntipodalIndex i, hNeg i⟩, hAllOdd,
    fun normal => ⟨hAllOdd normal 0, hAllOdd normal 1, hAllOdd normal 2⟩⟩

private def twoHadamardIntMatrix : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of ![
    ![1, 1, 1, 1],
    ![1, -1, 1, -1],
    ![1, 1, -1, -1],
    ![1, -1, -1, 1]
  ]

private theorem hadamard_four_properties :
    hadamardFourMatrix.transpose * hadamardFourMatrix = 1 ∧
    hadamardFourMatrix * hadamardFourMatrix = 1 ∧
    hadamardFourMatrix.mulVec ![1, 0, 0, 0] = ![1 / 2, 1 / 2, 1 / 2, 1 / 2] ∧
    (∀ i : Fin 24, ∃ j : Fin 24, hadamardFourMatrix.mulVec (d4RootVector i) = d4RootVector j) ∧
    (∀ normal : Fin 4 → ℝ,
      sexticMomentSumFour 24 d4RootVector (hadamardFourMatrix.mulVec normal) =
        sexticMomentSumFour 24 d4RootVector normal) := by
  have hInv : Function.Involutive hadamardRootIndex := by
    intro i
    fin_cases i <;> decide
  have hCastRoot := d4_vectors_injective_and_norms.2.2.2
  have hEntryCast : ∀ row col : Fin 4,
      hadamardFourMatrix row col = (twoHadamardIntMatrix row col : ℝ) / 2 := by
    intro row col
    fin_cases row <;> fin_cases col <;>
      simp [hadamardFourMatrix, twoHadamardIntMatrix] <;>
      norm_num
  have hIntRootMap : ∀ (i : Fin 24) (axis : Fin 4),
      twoHadamardIntMatrix axis 0 * d4RootInt i 0 +
      twoHadamardIntMatrix axis 1 * d4RootInt i 1 +
      twoHadamardIntMatrix axis 2 * d4RootInt i 2 +
      twoHadamardIntMatrix axis 3 * d4RootInt i 3 =
        2 * d4RootInt (hadamardRootIndex i) axis := by
    decide
  have hRootMap : ∀ i : Fin 24,
      hadamardFourMatrix.mulVec (d4RootVector i) = d4RootVector (hadamardRootIndex i) := by
    intro i
    funext axis
    rw [Matrix.mulVec, dotProduct, Fin.sum_univ_four,
      hEntryCast axis 0, hEntryCast axis 1, hEntryCast axis 2, hEntryCast axis 3,
      hCastRoot i 0, hCastRoot i 1, hCastRoot i 2, hCastRoot i 3,
      hCastRoot (hadamardRootIndex i) axis]
    have hReal :
        (twoHadamardIntMatrix axis 0 : ℝ) * (d4RootInt i 0 : ℝ) +
        (twoHadamardIntMatrix axis 1 : ℝ) * (d4RootInt i 1 : ℝ) +
        (twoHadamardIntMatrix axis 2 : ℝ) * (d4RootInt i 2 : ℝ) +
        (twoHadamardIntMatrix axis 3 : ℝ) * (d4RootInt i 3 : ℝ) =
          2 * (d4RootInt (hadamardRootIndex i) axis : ℝ) := by
      exact_mod_cast hIntRootMap i axis
    linarith
  have hSymDot : ∀ u v : Fin 4 → ℝ,
      dotProductFour (hadamardFourMatrix.mulVec u) v =
        dotProductFour u (hadamardFourMatrix.mulVec v) := by
    intro u v
    simp only [dotProductFour, hadamardFourMatrix, Matrix.mulVec, dotProduct, Fin.sum_univ_four,
      Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
    ring
  refine ⟨?_, ?_, ?_, fun i => ⟨hadamardRootIndex i, hRootMap i⟩, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hadamardFourMatrix, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four] <;>
      norm_num
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hadamardFourMatrix, Matrix.mul_apply, Fin.sum_univ_four] <;>
      norm_num
  · funext i
    fin_cases i <;>
      simp [hadamardFourMatrix, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
  · intro normal
    unfold sexticMomentSumFour
    let perm : Equiv.Perm (Fin 24) := Function.Involutive.toPerm hadamardRootIndex hInv
    calc ∑ i : Fin 24, (dotProductFour (hadamardFourMatrix.mulVec normal) (d4RootVector i)) ^ 6
        = ∑ i : Fin 24, (dotProductFour normal (hadamardFourMatrix.mulVec (d4RootVector i))) ^ 6 := by
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [hSymDot]
      _ = ∑ i : Fin 24, (dotProductFour normal (d4RootVector (perm i))) ^ 6 := by
          refine Finset.sum_congr rfl fun i _ => ?_
          change (dotProductFour normal (hadamardFourMatrix.mulVec (d4RootVector i))) ^ 6 =
            (dotProductFour normal (d4RootVector (hadamardRootIndex i))) ^ 6
          rw [hRootMap i]
      _ = ∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ 6 :=
          Equiv.sum_comp perm (fun i => (dotProductFour normal (d4RootVector i)) ^ 6)

private theorem d4_basis_matrix_det_and_bijection :
    (∀ (scale : ℝ) (row col : Fin 4),
      d4BasisMatrix scale row col = scale * (d4BasisIntMatrix row col : ℝ)) ∧
    (∀ scale : ℝ, Matrix.det (d4BasisMatrix scale) = -(2 * scale ^ 4)) ∧
    |Matrix.det (d4BasisMatrix d4UnitCovolumeScale)| = 1 ∧
    Function.Injective
      (fun coefficients : Fin 4 → ℤ =>
        fun axis : Fin 4 => ∑ index : Fin 4, coefficients index * d4BasisIntMatrix index axis) ∧
    (∀ point : Fin 4 → ℤ,
      isD4IntegerLatticePoint point ↔
        ∃ coefficients : Fin 4 → ℤ,
          ∀ axis : Fin 4, point axis = ∑ index : Fin 4, coefficients index * d4BasisIntMatrix index axis) := by
  have hDet : ∀ scale : ℝ, Matrix.det (d4BasisMatrix scale) = -(2 * scale ^ 4) := by
    intro scale
    rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
    simp only [Matrix.det_fin_three, Matrix.submatrix_apply, d4BasisMatrix, Matrix.of_apply,
      Fin.succ_zero_eq_one, Fin.succ_one_eq_two,
      Fin.succAbove, Fin.castSucc, Fin.lt_def, Fin.val_zero, Fin.val_one, Fin.val_two]
    norm_num [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two, Matrix.cons_val_three,
      Matrix.head_cons, Matrix.tail_cons]
    ring
  refine ⟨?_, hDet, ?_, ?_, ?_⟩
  · intro scale row col
    fin_cases row <;> fin_cases col <;> simp [d4BasisMatrix, d4BasisIntMatrix]
  · rw [hDet, d4UnitCovolumeScale_pow_four]
    norm_num
  · intro c1 c2 hEq
    have h0 := congrFun hEq 0
    have h1 := congrFun hEq 1
    have h2 := congrFun hEq 2
    have h3 := congrFun hEq 3
    simp only [Fin.sum_univ_four, d4BasisIntMatrix, Matrix.of_apply, Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons,
      Matrix.tail_cons] at h0 h1 h2 h3
    funext k
    fin_cases k
    · change c1 0 = c2 0; omega
    · change c1 1 = c2 1; omega
    · change c1 2 = c2 2; omega
    · change c1 3 = c2 3; omega
  · intro point
    constructor
    · rintro ⟨halfSum, hHalf⟩
      refine ⟨![halfSum, point 0 - halfSum, -(point 2 + point 3), -point 3], ?_⟩
      intro axis
      fin_cases axis
      · simp [Fin.sum_univ_four, d4BasisIntMatrix]
      · simp [Fin.sum_univ_four, d4BasisIntMatrix]; omega
      · simp [Fin.sum_univ_four, d4BasisIntMatrix]
      · simp [Fin.sum_univ_four, d4BasisIntMatrix]
    · rintro ⟨coefficients, hCoeff⟩
      have h0 := hCoeff 0
      have h1 := hCoeff 1
      have h2 := hCoeff 2
      have h3 := hCoeff 3
      simp only [Fin.sum_univ_four, d4BasisIntMatrix, Matrix.of_apply, Matrix.cons_val_zero,
        Matrix.cons_val_one, Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons,
        Matrix.tail_cons] at h0 h1 h2 h3
      exact ⟨coefficients 0, by omega⟩

private theorem d4_dual_minimality_exact :
    (isD4DualVector ![1, 0, 0, 0] ∧ squaredNormFour ![1, 0, 0, 0] = 1) ∧
    (isD4DualVector ![1 / 2, 1 / 2, 1 / 2, 1 / 2] ∧
      squaredNormFour ![1 / 2, 1 / 2, 1 / 2, 1 / 2] = 1) ∧
    (isD4DualVector ![1, 1, 0, 0] ∧ squaredNormFour ![1, 1, 0, 0] = 2) ∧
    (∀ dualVector : Fin 4 → ℝ, isD4DualVector dualVector →
      (∃ axis : Fin 4, dualVector axis ≠ 0) → 1 ≤ squaredNormFour dualVector) := by
  refine ⟨⟨?_, ?_⟩, ⟨?_, ?_⟩, ⟨?_, ?_⟩, ?_⟩
  · intro point _
    refine ⟨point 0, ?_⟩
    simp [dotProductFour]
  · simp [squaredNormFour, dotProductFour]
  · intro point hEven
    rcases hEven with ⟨halfSum, hHalf⟩
    refine ⟨halfSum, ?_⟩
    have hHalfReal :
        (point 0 : ℝ) + (point 1 : ℝ) + (point 2 : ℝ) + (point 3 : ℝ) =
          (halfSum : ℝ) + (halfSum : ℝ) := by
      exact_mod_cast hHalf
    simp only [dotProductFour, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
    linarith
  · simp [squaredNormFour, dotProductFour]; norm_num
  · intro point _
    refine ⟨point 0 + point 1, ?_⟩
    simp [dotProductFour]
  · simp [squaredNormFour, dotProductFour]; norm_num
  · intro dualVector hDual ⟨axisNe, hAxisNe⟩
    obtain ⟨k01p, hk01p⟩ := hDual ![1, 1, 0, 0] ⟨1, by decide⟩
    obtain ⟨k01m, hk01m⟩ := hDual ![1, -1, 0, 0] ⟨0, by decide⟩
    obtain ⟨k23p, hk23p⟩ := hDual ![0, 0, 1, 1] ⟨1, by decide⟩
    obtain ⟨k23m, hk23m⟩ := hDual ![0, 0, 1, -1] ⟨0, by decide⟩
    obtain ⟨k02p, hk02p⟩ := hDual ![1, 0, 1, 0] ⟨1, by decide⟩
    simp only [dotProductFour, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons, Int.cast_one, Int.cast_zero,
      Int.cast_neg, mul_one, mul_zero, mul_neg, add_zero, zero_add] at hk01p hk01m hk23p hk23m hk02p
    set a0 : ℤ := k01p + k01m
    set a1 : ℤ := k01p - k01m
    set a2 : ℤ := k23p + k23m
    set a3 : ℤ := k23p - k23m
    have ha0 : (a0 : ℝ) = 2 * dualVector 0 := by push_cast [a0]; linarith
    have ha1 : (a1 : ℝ) = 2 * dualVector 1 := by push_cast [a1]; linarith
    have ha2 : (a2 : ℝ) = 2 * dualVector 2 := by push_cast [a2]; linarith
    have ha3 : (a3 : ℝ) = 2 * dualVector 3 := by push_cast [a3]; linarith
    have hSum02Real : ((a0 + a2 : ℤ) : ℝ) = ((2 * k02p : ℤ) : ℝ) := by
      push_cast
      linarith [ha0, ha2, hk02p]
    have hSum02 : a0 + a2 = 2 * k02p := Int.cast_injective hSum02Real
    have hNonzeroInt : a0 ≠ 0 ∨ a1 ≠ 0 ∨ a2 ≠ 0 ∨ a3 ≠ 0 := by
      fin_cases axisNe
      · left; intro h; apply hAxisNe; change dualVector 0 = 0; rw [h, Int.cast_zero] at ha0; linarith
      · right; left; intro h; apply hAxisNe; change dualVector 1 = 0; rw [h, Int.cast_zero] at ha1; linarith
      · right; right; left; intro h; apply hAxisNe; change dualVector 2 = 0; rw [h, Int.cast_zero] at ha2; linarith
      · right; right; right; intro h; apply hAxisNe; change dualVector 3 = 0; rw [h, Int.cast_zero] at ha3; linarith
    have hSumSqInt : (4 : ℤ) ≤ a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3 := by
      have hMod : a0 % 2 = 0 ∨ a0 % 2 = 1 := by omega
      rcases hMod with hEven0 | hOdd0
      · have hEven1 : a1 % 2 = 0 := by omega
        have hEven2 : a2 % 2 = 0 := by omega
        have hEven3 : a3 % 2 = 0 := by omega
        have hSqNonneg0 : 0 ≤ a0 * a0 := mul_self_nonneg a0
        have hSqNonneg1 : 0 ≤ a1 * a1 := mul_self_nonneg a1
        have hSqNonneg2 : 0 ≤ a2 * a2 := mul_self_nonneg a2
        have hSqNonneg3 : 0 ≤ a3 * a3 := mul_self_nonneg a3
        rcases hNonzeroInt with h | h | h | h
        · have : 4 ≤ a0 * a0 := by
            have hAbs : a0 ≤ -2 ∨ 2 ≤ a0 := by omega
            rcases hAbs with hL | hR <;> nlinarith
          linarith
        · have : 4 ≤ a1 * a1 := by
            have hAbs : a1 ≤ -2 ∨ 2 ≤ a1 := by omega
            rcases hAbs with hL | hR <;> nlinarith
          linarith
        · have : 4 ≤ a2 * a2 := by
            have hAbs : a2 ≤ -2 ∨ 2 ≤ a2 := by omega
            rcases hAbs with hL | hR <;> nlinarith
          linarith
        · have : 4 ≤ a3 * a3 := by
            have hAbs : a3 ≤ -2 ∨ 2 ≤ a3 := by omega
            rcases hAbs with hL | hR <;> nlinarith
          linarith
      · have hOdd1 : a1 % 2 = 1 := by omega
        have hOdd2 : a2 % 2 = 1 := by omega
        have hOdd3 : a3 % 2 = 1 := by omega
        have hGe0 : 1 ≤ a0 * a0 := by
          have hAbs : a0 ≤ -1 ∨ 1 ≤ a0 := by omega
          rcases hAbs with hL | hR <;> nlinarith
        have hGe1 : 1 ≤ a1 * a1 := by
          have hAbs : a1 ≤ -1 ∨ 1 ≤ a1 := by omega
          rcases hAbs with hL | hR <;> nlinarith
        have hGe2 : 1 ≤ a2 * a2 := by
          have hAbs : a2 ≤ -1 ∨ 1 ≤ a2 := by omega
          rcases hAbs with hL | hR <;> nlinarith
        have hGe3 : 1 ≤ a3 * a3 := by
          have hAbs : a3 ≤ -1 ∨ 1 ≤ a3 := by omega
          rcases hAbs with hL | hR <;> nlinarith
        linarith
    have hSumSqReal : (4 : ℝ) ≤ (a0 : ℝ) * (a0 : ℝ) + (a1 : ℝ) * (a1 : ℝ) +
        (a2 : ℝ) * (a2 : ℝ) + (a3 : ℝ) * (a3 : ℝ) := by
      exact_mod_cast hSumSqInt
    rw [ha0, ha1, ha2, ha3] at hSumSqReal
    unfold squaredNormFour dotProductFour
    linarith

private theorem d4_dual_slab_spacings_exact :
    (∀ dualVector : Fin 4 → ℝ, isD4DualVector dualVector →
      (∃ axis : Fin 4, dualVector axis ≠ 0) →
      d4UnitCovolumeScale / Real.sqrt (squaredNormFour dualVector) ≤ d4MinimalDualSlabSpacing ∧
      (∀ point : Fin 4 → ℤ, isD4IntegerLatticePoint point →
        ∃ integerPairing : ℤ,
          dotProductFour (fun axis => dualVector axis / Real.sqrt (squaredNormFour dualVector))
            (d4UnitCovolumeEmbedding point) =
              (integerPairing : ℝ) *
                (d4UnitCovolumeScale / Real.sqrt (squaredNormFour dualVector)))) ∧
    d4UnitCovolumeScale / Real.sqrt (squaredNormFour ![1, 0, 0, 0]) = d4MinimalDualSlabSpacing ∧
    d4UnitCovolumeScale / Real.sqrt (squaredNormFour ![1 / 2, 1 / 2, 1 / 2, 1 / 2]) =
      d4MinimalDualSlabSpacing ∧
    d4UnitCovolumeScale / Real.sqrt (squaredNormFour ![1, 1, 0, 0]) =
      d4RootHyperplaneSlabSpacing ∧
    0 < d4RootHyperplaneSlabSpacing ∧
    d4RootHyperplaneSlabSpacing < d4MinimalDualSlabSpacing ∧
    d4MinimalDualSlabSpacing < 1 ∧
    d4MinimalDualSlabSpacing ^ 4 = 1 / 2 ∧
    d4RootHyperplaneSlabSpacing ^ 4 = 1 / 8 ∧
    d4MinimalDualSlabSpacing / d4RootHyperplaneSlabSpacing = Real.sqrt 2 ∧
    squaredNormFour d4MinimalDualUnitNormal = 1 ∧
    squaredNormFour d4RootHyperplaneUnitNormal = 1 ∧
    (∀ point : Fin 4 → ℤ,
      dotProductFour d4MinimalDualUnitNormal (d4UnitCovolumeEmbedding point) =
        (point 0 : ℝ) * d4MinimalDualSlabSpacing ∧
      dotProductFour d4RootHyperplaneUnitNormal (d4UnitCovolumeEmbedding point) =
        ((point 0 + point 1 : ℤ) : ℝ) * d4RootHyperplaneSlabSpacing) ∧
    (∀ point : Fin 4 → ℤ, isD4IntegerLatticePoint point →
      ∃ halfSum : ℤ,
        dotProductFour ![1 / 2, 1 / 2, 1 / 2, 1 / 2] (d4UnitCovolumeEmbedding point) =
          (halfSum : ℝ) * d4MinimalDualSlabSpacing) ∧
    (∃ minimalStep rootStep : Fin 4 → ℤ,
      isD4IntegerLatticePoint minimalStep ∧
      isD4IntegerLatticePoint rootStep ∧
      dotProductFour d4MinimalDualUnitNormal (d4UnitCovolumeEmbedding minimalStep) =
        d4MinimalDualSlabSpacing ∧
      dotProductFour ![1 / 2, 1 / 2, 1 / 2, 1 / 2] (d4UnitCovolumeEmbedding minimalStep) =
        d4MinimalDualSlabSpacing ∧
      dotProductFour d4RootHyperplaneUnitNormal (d4UnitCovolumeEmbedding rootStep) =
        d4RootHyperplaneSlabSpacing) ∧
    (∀ point : Fin 4 → ℤ,
      dotProductFour d4MinimalDualUnitNormal (z4UnitCovolumeEmbedding point) =
        (point 0 : ℝ) * 1) := by
  have hS2Pos : 0 < Real.sqrt 2 := sqrt_two_pos
  have hS2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt hS2Pos
  have hScalePos : 0 < d4UnitCovolumeScale := d4UnitCovolumeScale_pos
  have hScalePow4 : d4UnitCovolumeScale ^ 4 = 1 / 2 := d4UnitCovolumeScale_pow_four
  have hS2GtOne : 1 < Real.sqrt 2 := by
    have : Real.sqrt 1 < Real.sqrt 2 := Real.sqrt_lt_sqrt (by norm_num) (by norm_num)
    simpa using this
  have hScaleLtOne : d4UnitCovolumeScale < 1 := by
    unfold d4UnitCovolumeScale
    have hOuterGtOne : 1 < Real.sqrt (Real.sqrt 2) := by
      have : Real.sqrt 1 < Real.sqrt (Real.sqrt 2) :=
        Real.sqrt_lt_sqrt (by norm_num) hS2GtOne
      simpa using this
    exact inv_lt_one_of_one_lt₀ hOuterGtOne
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro dualVector hDual hNonzero
    have hNormGe : 1 ≤ squaredNormFour dualVector :=
      d4_dual_minimality_exact.2.2.2 dualVector hDual hNonzero
    have hSqrtGe : 1 ≤ Real.sqrt (squaredNormFour dualVector) := by
      have h := Real.sqrt_le_sqrt hNormGe
      simpa using h
    constructor
    · unfold d4MinimalDualSlabSpacing
      exact div_le_self (le_of_lt hScalePos) hSqrtGe
    · intro point hEven
      obtain ⟨integerPairing, hPair⟩ := hDual point hEven
      refine ⟨integerPairing, ?_⟩
      have hExpand :
          dotProductFour (fun axis => dualVector axis / Real.sqrt (squaredNormFour dualVector))
            (d4UnitCovolumeEmbedding point) =
              dotProductFour dualVector (fun axis => (point axis : ℝ)) *
                (d4UnitCovolumeScale / Real.sqrt (squaredNormFour dualVector)) := by
        unfold dotProductFour d4UnitCovolumeEmbedding
        ring
      rw [hExpand, hPair]
  · rw [d4_dual_minimality_exact.1.2]
    simp [d4MinimalDualSlabSpacing]
  · rw [d4_dual_minimality_exact.2.1.2]
    simp [d4MinimalDualSlabSpacing]
  · rw [d4_dual_minimality_exact.2.2.1.2]
    rfl
  · unfold d4RootHyperplaneSlabSpacing
    exact div_pos hScalePos hS2Pos
  · unfold d4RootHyperplaneSlabSpacing d4MinimalDualSlabSpacing
    exact div_lt_self hScalePos hS2GtOne
  · exact hScaleLtOne
  · exact hScalePow4
  · unfold d4RootHyperplaneSlabSpacing
    rw [div_pow, hScalePow4]
    have hS2Pow4 : (Real.sqrt 2) ^ 4 = 4 := by
      calc (Real.sqrt 2) ^ 4 = ((Real.sqrt 2) ^ 2) ^ 2 := by ring
        _ = 2 ^ 2 := by rw [sqrt_two_sq]
        _ = 4 := by norm_num
    rw [hS2Pow4]
    norm_num
  · unfold d4MinimalDualSlabSpacing d4RootHyperplaneSlabSpacing
    field_simp [ne_of_gt hScalePos, hS2Ne]
  · simp [squaredNormFour, dotProductFour, d4MinimalDualUnitNormal]
  · simp [squaredNormFour, dotProductFour, d4RootHyperplaneUnitNormal]
    have hInvSq : ((Real.sqrt 2)⁻¹) ^ 2 = 1 / 2 := by
      rw [inv_pow, sqrt_two_sq]; norm_num
    have hEq : (Real.sqrt 2)⁻¹ * (Real.sqrt 2)⁻¹ + (Real.sqrt 2)⁻¹ * (Real.sqrt 2)⁻¹ =
        2 * ((Real.sqrt 2)⁻¹) ^ 2 := by ring
    rw [hEq, hInvSq]; norm_num
  · intro point
    constructor
    · simp [dotProductFour, d4MinimalDualUnitNormal, d4UnitCovolumeEmbedding,
        d4MinimalDualSlabSpacing]
      ring
    · simp [dotProductFour, d4RootHyperplaneUnitNormal, d4UnitCovolumeEmbedding,
        d4RootHyperplaneSlabSpacing]
      ring
  · intro point hEven
    obtain ⟨halfSum, hPair⟩ := d4_dual_minimality_exact.2.1.1 point hEven
    refine ⟨halfSum, ?_⟩
    have hExpand :
        dotProductFour ![1 / 2, 1 / 2, 1 / 2, 1 / 2] (d4UnitCovolumeEmbedding point) =
          dotProductFour ![1 / 2, 1 / 2, 1 / 2, 1 / 2] (fun axis => (point axis : ℝ)) *
            d4MinimalDualSlabSpacing := by
      unfold dotProductFour d4UnitCovolumeEmbedding d4MinimalDualSlabSpacing
      ring
    rw [hExpand, hPair]
  · refine ⟨![1, 1, 0, 0], ![1, 0, 1, 0], ?_, ?_, ?_, ?_, ?_⟩
    · exact ⟨1, by decide⟩
    · exact ⟨1, by decide⟩
    · simp [dotProductFour, d4MinimalDualUnitNormal, d4UnitCovolumeEmbedding,
        d4MinimalDualSlabSpacing]
    · simp [dotProductFour, d4UnitCovolumeEmbedding, d4MinimalDualSlabSpacing]
      ring
    · simp [dotProductFour, d4RootHyperplaneUnitNormal, d4UnitCovolumeEmbedding,
        d4RootHyperplaneSlabSpacing]
      ring
  · intro point
    simp [dotProductFour, d4MinimalDualUnitNormal, z4UnitCovolumeEmbedding]

/-- Headline Theorem 1 (`D_4` Spherical 5-Design Widom Quartic Isotropy and Dual Slab Spacings):
    Constructs the explicit nearest-neighbor root sets of `ℤ^2, A_2, ℤ^3, D_3, ℤ^4, D_4`,
    proves `D_4` root lattice parity, antipodal pairing and vanishing odd moments (`1, 3, 5`) plus
    exact quartic spherical 5-design isotropy on `D_4` (`12 ‖n‖^4`) and `A_2` (`(9 / 4) ‖n‖^4`),
    constructs the explicit `4 × 4` orthogonal Hadamard involution `H_4` preserving the `D_4` root
    set and sextic moment while separating `12` from `18`, exhibits strict quartic non-isotropy
    witnesses on `ℤ^2, ℤ^3, D_3, ℤ^4`, proves `Matrix.det (d4BasisMatrix scale) = -2 scale^4`,
    `|det(d4BasisMatrix 2^{-1/4})| = 1`, and the `ℤ^4 ↔ D_4` integer basis bijection, and proves
    global `D_4^*` dual-lattice minimality (`‖g‖^2 ≥ 1`) with unit-covolume slab spacing ceiling
    `d_max = 2^{-1/4}` attained at both `![1, 0, 0, 0]` and `![1 / 2, 1 / 2, 1 / 2, 1 / 2]`. -/
theorem thm_d4_widom_spherical_five_design_isotropy_and_dual_slab_spacings :
    (Function.Injective z2NeighborVector ∧ (∀ i : Fin 4, squaredNormTwo (z2NeighborVector i) = 1)) ∧
    (Function.Injective a2UnitRootVector ∧ (∀ i : Fin 6, squaredNormTwo (a2UnitRootVector i) = 1)) ∧
    (Function.Injective z3NeighborVector ∧ (∀ i : Fin 6, squaredNormThree (z3NeighborVector i) = 1)) ∧
    (Function.Injective d3RootVector ∧ (∀ i : Fin 12, squaredNormThree (d3RootVector i) = 2)) ∧
    (Function.Injective z4NeighborVector ∧ (∀ i : Fin 8, squaredNormFour (z4NeighborVector i) = 1)) ∧
    (Function.Injective d4RootVector ∧
      (∀ i : Fin 24, squaredNormFour (d4RootVector i) = 2) ∧
      (∀ i : Fin 24, isD4IntegerLatticePoint (d4RootInt i)) ∧
      (∀ (i : Fin 24) (axis : Fin 4), d4RootVector i axis = (d4RootInt i axis : ℝ))) ∧
    ((∀ i : Fin 24, ∃ j : Fin 24, ∀ axis : Fin 4, d4RootVector j axis = -(d4RootVector i axis)) ∧
      (∀ (normal : Fin 4 → ℝ) (k : ℕ),
        ∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ (2 * k + 1) = 0) ∧
      (∀ normal : Fin 4 → ℝ,
        (∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ 1 = 0) ∧
        (∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ 3 = 0) ∧
        (∑ i : Fin 24, (dotProductFour normal (d4RootVector i)) ^ 5 = 0))) ∧
    ((∀ i : Fin 6, ∃ j : Fin 6, ∀ axis : Fin 2, a2UnitRootVector j axis = -(a2UnitRootVector i axis)) ∧
      (∀ (normal : Fin 2 → ℝ) (k : ℕ),
        ∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ (2 * k + 1) = 0) ∧
      (∀ normal : Fin 2 → ℝ,
        (∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ 1 = 0) ∧
        (∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ 3 = 0) ∧
        (∑ i : Fin 6, (dotProductTwo normal (a2UnitRootVector i)) ^ 5 = 0))) ∧
    (∀ normal : Fin 4 → ℝ,
      quadraticMomentSumFour 24 d4RootVector normal = 12 * squaredNormFour normal ∧
      quarticMomentSumFour 24 d4RootVector normal = 12 * (squaredNormFour normal) ^ 2) ∧
    (∀ normal : Fin 2 → ℝ,
      quadraticMomentSumTwo 6 a2UnitRootVector normal = 3 * squaredNormTwo normal ∧
      quarticMomentSumTwo 6 a2UnitRootVector normal = (9 / 4) * (squaredNormTwo normal) ^ 2) ∧
    (∀ normal : Fin 3 → ℝ,
      quadraticMomentSumThree 12 d3RootVector normal = 8 * squaredNormThree normal) ∧
    (∃ first second : Fin 2 → ℝ,
      squaredNormTwo first = 1 ∧ squaredNormTwo second = 1 ∧
      quarticMomentSumTwo 4 z2NeighborVector first ≠
        quarticMomentSumTwo 4 z2NeighborVector second) ∧
    (∃ first second : Fin 3 → ℝ,
      squaredNormThree first = 1 ∧ squaredNormThree second = 1 ∧
      quarticMomentSumThree 6 z3NeighborVector first ≠
        quarticMomentSumThree 6 z3NeighborVector second) ∧
    (∃ first second : Fin 3 → ℝ,
      squaredNormThree first = 1 ∧ squaredNormThree second = 1 ∧
      quarticMomentSumThree 12 d3RootVector first ≠
        quarticMomentSumThree 12 d3RootVector second) ∧
    (∃ first second : Fin 4 → ℝ,
      squaredNormFour first = 1 ∧ squaredNormFour second = 1 ∧
      quarticMomentSumFour 8 z4NeighborVector first ≠
        quarticMomentSumFour 8 z4NeighborVector second) ∧
    (hadamardFourMatrix.transpose * hadamardFourMatrix = 1 ∧
     hadamardFourMatrix * hadamardFourMatrix = 1 ∧
     hadamardFourMatrix.mulVec ![1, 0, 0, 0] = ![1 / 2, 1 / 2, 1 / 2, 1 / 2] ∧
     (∀ i : Fin 24, ∃ j : Fin 24, hadamardFourMatrix.mulVec (d4RootVector i) = d4RootVector j) ∧
     (∀ normal : Fin 4 → ℝ,
       sexticMomentSumFour 24 d4RootVector (hadamardFourMatrix.mulVec normal) =
         sexticMomentSumFour 24 d4RootVector normal)) ∧
    (let axisNormal : Fin 4 → ℝ := ![1, 0, 0, 0]
     let hadamardNormal : Fin 4 → ℝ := ![1 / 2, 1 / 2, 1 / 2, 1 / 2]
     let rootNormal : Fin 4 → ℝ := ![(Real.sqrt 2)⁻¹, (Real.sqrt 2)⁻¹, 0, 0]
     squaredNormFour axisNormal = 1 ∧
     squaredNormFour hadamardNormal = 1 ∧
     squaredNormFour rootNormal = 1 ∧
     sexticMomentSumFour 24 d4RootVector axisNormal = 12 ∧
     sexticMomentSumFour 24 d4RootVector hadamardNormal = 12 ∧
     sexticMomentSumFour 24 d4RootVector rootNormal = 18) ∧
    ((∀ (scale : ℝ) (row col : Fin 4),
       d4BasisMatrix scale row col = scale * (d4BasisIntMatrix row col : ℝ)) ∧
     (∀ scale : ℝ, Matrix.det (d4BasisMatrix scale) = -(2 * scale ^ 4)) ∧
     |Matrix.det (d4BasisMatrix d4UnitCovolumeScale)| = 1 ∧
     Function.Injective
       (fun coefficients : Fin 4 → ℤ =>
         fun axis : Fin 4 => ∑ index : Fin 4, coefficients index * d4BasisIntMatrix index axis) ∧
     (∀ point : Fin 4 → ℤ,
       isD4IntegerLatticePoint point ↔
         ∃ coefficients : Fin 4 → ℤ,
           ∀ axis : Fin 4, point axis = ∑ index : Fin 4, coefficients index * d4BasisIntMatrix index axis)) ∧
    ((isD4DualVector ![1, 0, 0, 0] ∧ squaredNormFour ![1, 0, 0, 0] = 1) ∧
     (isD4DualVector ![1 / 2, 1 / 2, 1 / 2, 1 / 2] ∧
       squaredNormFour ![1 / 2, 1 / 2, 1 / 2, 1 / 2] = 1) ∧
     (isD4DualVector ![1, 1, 0, 0] ∧ squaredNormFour ![1, 1, 0, 0] = 2) ∧
     (∀ dualVector : Fin 4 → ℝ, isD4DualVector dualVector →
       (∃ axis : Fin 4, dualVector axis ≠ 0) → 1 ≤ squaredNormFour dualVector)) ∧
    ((∀ dualVector : Fin 4 → ℝ, isD4DualVector dualVector →
       (∃ axis : Fin 4, dualVector axis ≠ 0) →
       d4UnitCovolumeScale / Real.sqrt (squaredNormFour dualVector) ≤ d4MinimalDualSlabSpacing ∧
       (∀ point : Fin 4 → ℤ, isD4IntegerLatticePoint point →
         ∃ integerPairing : ℤ,
           dotProductFour (fun axis => dualVector axis / Real.sqrt (squaredNormFour dualVector))
             (d4UnitCovolumeEmbedding point) =
               (integerPairing : ℝ) *
                 (d4UnitCovolumeScale / Real.sqrt (squaredNormFour dualVector)))) ∧
     d4UnitCovolumeScale / Real.sqrt (squaredNormFour ![1, 0, 0, 0]) = d4MinimalDualSlabSpacing ∧
     d4UnitCovolumeScale / Real.sqrt (squaredNormFour ![1 / 2, 1 / 2, 1 / 2, 1 / 2]) =
       d4MinimalDualSlabSpacing ∧
     d4UnitCovolumeScale / Real.sqrt (squaredNormFour ![1, 1, 0, 0]) =
       d4RootHyperplaneSlabSpacing ∧
     0 < d4RootHyperplaneSlabSpacing ∧
     d4RootHyperplaneSlabSpacing < d4MinimalDualSlabSpacing ∧
     d4MinimalDualSlabSpacing < 1 ∧
     d4MinimalDualSlabSpacing ^ 4 = 1 / 2 ∧
     d4RootHyperplaneSlabSpacing ^ 4 = 1 / 8 ∧
     d4MinimalDualSlabSpacing / d4RootHyperplaneSlabSpacing = Real.sqrt 2 ∧
     squaredNormFour d4MinimalDualUnitNormal = 1 ∧
     squaredNormFour d4RootHyperplaneUnitNormal = 1 ∧
     (∀ point : Fin 4 → ℤ,
       dotProductFour d4MinimalDualUnitNormal (d4UnitCovolumeEmbedding point) =
         (point 0 : ℝ) * d4MinimalDualSlabSpacing ∧
       dotProductFour d4RootHyperplaneUnitNormal (d4UnitCovolumeEmbedding point) =
         ((point 0 + point 1 : ℤ) : ℝ) * d4RootHyperplaneSlabSpacing) ∧
     (∀ point : Fin 4 → ℤ, isD4IntegerLatticePoint point →
       ∃ halfSum : ℤ,
         dotProductFour ![1 / 2, 1 / 2, 1 / 2, 1 / 2] (d4UnitCovolumeEmbedding point) =
           (halfSum : ℝ) * d4MinimalDualSlabSpacing) ∧
     (∃ minimalStep rootStep : Fin 4 → ℤ,
       isD4IntegerLatticePoint minimalStep ∧
       isD4IntegerLatticePoint rootStep ∧
       dotProductFour d4MinimalDualUnitNormal (d4UnitCovolumeEmbedding minimalStep) =
         d4MinimalDualSlabSpacing ∧
       dotProductFour ![1 / 2, 1 / 2, 1 / 2, 1 / 2] (d4UnitCovolumeEmbedding minimalStep) =
         d4MinimalDualSlabSpacing ∧
       dotProductFour d4RootHyperplaneUnitNormal (d4UnitCovolumeEmbedding rootStep) =
         d4RootHyperplaneSlabSpacing) ∧
     (∀ point : Fin 4 → ℤ,
       dotProductFour d4MinimalDualUnitNormal (z4UnitCovolumeEmbedding point) =
         (point 0 : ℝ) * 1)) := by
  exact ⟨z2_vectors_injective_and_norms,
    a2_vectors_injective_and_norms,
    z3_vectors_injective_and_norms,
    d3_vectors_injective_and_norms,
    z4_vectors_injective_and_norms,
    d4_vectors_injective_and_norms,
    d4_antipodal_and_odd_moments,
    a2_antipodal_and_odd_moments,
    d4_moments_exact,
    a2_moments_exact,
    fun normal => (d3_moments_exact normal).1,
    non_five_design_quartic_witnesses.1,
    non_five_design_quartic_witnesses.2.1,
    non_five_design_quartic_witnesses.2.2.1,
    non_five_design_quartic_witnesses.2.2.2,
    hadamard_four_properties,
    d4_sextic_witnesses,
    d4_basis_matrix_det_and_bijection,
    d4_dual_minimality_exact,
    d4_dual_slab_spacings_exact⟩

/-! ## Section 2: Wilson Plaquette Combinatorics, Abstract Dobrushin Uniqueness, and `S^3` Weyl `L^1` -/

/-- Exact integer 4-vector for lattice gauge link and plaquette combinatorics. -/
structure IntegerVectorFour where
  coordinateZero : ℤ
  coordinateOne : ℤ
  coordinateTwo : ℤ
  coordinateThree : ℤ
  deriving DecidableEq, Repr

/-- Zero integer 4-vector (origin vertex). -/
def originIntegerVectorFour : IntegerVectorFour :=
  ⟨0, 0, 0, 0⟩

/-- Coordinatewise sum of two integer 4-vectors. -/
def addIntegerVectorFour (first second : IntegerVectorFour) : IntegerVectorFour :=
  ⟨first.coordinateZero + second.coordinateZero,
   first.coordinateOne + second.coordinateOne,
   first.coordinateTwo + second.coordinateTwo,
   first.coordinateThree + second.coordinateThree⟩

/-- Exact integer inner product on `ℤ^4`. -/
def dotIntegerVectorFour (first second : IntegerVectorFour) : ℤ :=
  first.coordinateZero * second.coordinateZero +
  first.coordinateOne * second.coordinateOne +
  first.coordinateTwo * second.coordinateTwo +
  first.coordinateThree * second.coordinateThree

/-- Exact integer squared norm on `ℤ^4`. -/
def squaredNormIntegerVectorFour (vector : IntegerVectorFour) : ℤ :=
  dotIntegerVectorFour vector vector

/-- Lexicographic order predicate on `IntegerVectorFour` for canonical undirected edges. -/
def lexicographicLessOrEqualIntegerVectorFour (first second : IntegerVectorFour) : Bool :=
  if first.coordinateZero ≠ second.coordinateZero then
    decide (first.coordinateZero < second.coordinateZero)
  else if first.coordinateOne ≠ second.coordinateOne then
    decide (first.coordinateOne < second.coordinateOne)
  else if first.coordinateTwo ≠ second.coordinateTwo then
    decide (first.coordinateTwo < second.coordinateTwo)
  else
    decide (first.coordinateThree ≤ second.coordinateThree)

/-- Canonical undirected lattice edge `{u, v}` represented as an ordered vertex pair. -/
def canonicalUndirectedEdge
    (firstVertex secondVertex : IntegerVectorFour) : IntegerVectorFour × IntegerVectorFour :=
  if lexicographicLessOrEqualIntegerVectorFour firstVertex secondVertex then
    (firstVertex, secondVertex)
  else
    (secondVertex, firstVertex)

/-- Explicit 24 integer root vectors of `D_4`. -/
def d4IntegerRoot (index : Fin 24) : IntegerVectorFour :=
  match index.val with
  | 0 => ⟨1, 1, 0, 0⟩
  | 1 => ⟨1, -1, 0, 0⟩
  | 2 => ⟨-1, 1, 0, 0⟩
  | 3 => ⟨-1, -1, 0, 0⟩
  | 4 => ⟨1, 0, 1, 0⟩
  | 5 => ⟨1, 0, -1, 0⟩
  | 6 => ⟨-1, 0, 1, 0⟩
  | 7 => ⟨-1, 0, -1, 0⟩
  | 8 => ⟨1, 0, 0, 1⟩
  | 9 => ⟨1, 0, 0, -1⟩
  | 10 => ⟨-1, 0, 0, 1⟩
  | 11 => ⟨-1, 0, 0, -1⟩
  | 12 => ⟨0, 1, 1, 0⟩
  | 13 => ⟨0, 1, -1, 0⟩
  | 14 => ⟨0, -1, 1, 0⟩
  | 15 => ⟨0, -1, -1, 0⟩
  | 16 => ⟨0, 1, 0, 1⟩
  | 17 => ⟨0, 1, 0, -1⟩
  | 18 => ⟨0, -1, 0, 1⟩
  | 19 => ⟨0, -1, 0, -1⟩
  | 20 => ⟨0, 0, 1, 1⟩
  | 21 => ⟨0, 0, 1, -1⟩
  | 22 => ⟨0, 0, -1, 1⟩
  | _ => ⟨0, 0, -1, -1⟩

/-- Explicit 8 integer signed unit vectors of `ℤ^4`. -/
def z4IntegerUnit (index : Fin 8) : IntegerVectorFour :=
  match index.val with
  | 0 => ⟨1, 0, 0, 0⟩
  | 1 => ⟨-1, 0, 0, 0⟩
  | 2 => ⟨0, 1, 0, 0⟩
  | 3 => ⟨0, -1, 0, 0⟩
  | 4 => ⟨0, 0, 1, 0⟩
  | 5 => ⟨0, 0, -1, 0⟩
  | 6 => ⟨0, 0, 0, 1⟩
  | _ => ⟨0, 0, 0, -1⟩

/-- List of all `D_4` root indices `j` forming an equilateral triangle `(0, r_j, r_i)` on
    the link `0 → r_i` (`r_j · r_i = 1`, equivalently `∃ k, r_j + r_k = r_i`). -/
def d4IncidentTriangleIndices (linkIndex : Fin 24) : List (Fin 24) :=
  (List.finRange 24).filter
    (fun apexIndex => decide (dotIntegerVectorFour (d4IntegerRoot apexIndex) (d4IntegerRoot linkIndex) = 1))

/-- Full list of the `2` other undirected edges from every equilateral triangle incident to `0 → r_i`. -/
def d4UngaugedNeighborEdgeList (linkIndex : Fin 24) : List (IntegerVectorFour × IntegerVectorFour) :=
  (d4IncidentTriangleIndices linkIndex).flatMap fun apexIndex =>
    [canonicalUndirectedEdge originIntegerVectorFour (d4IntegerRoot apexIndex),
     canonicalUndirectedEdge (d4IntegerRoot apexIndex) (d4IntegerRoot linkIndex)]

/-- List of all `ℤ^4` unit indices `j` perpendicular to `e_i` (indexing the `6` unit square
    plaquettes incident to `0 → e_i`). -/
def z4IncidentSquareIndices (linkIndex : Fin 8) : List (Fin 8) :=
  (List.finRange 8).filter
    (fun perpendicularIndex =>
      decide (dotIntegerVectorFour (z4IntegerUnit perpendicularIndex) (z4IntegerUnit linkIndex) = 0))

/-- Full list of the `3` other undirected edges from every unit square incident to `0 → e_i`. -/
def z4UngaugedNeighborEdgeList (linkIndex : Fin 8) : List (IntegerVectorFour × IntegerVectorFour) :=
  let endpoint := z4IntegerUnit linkIndex
  (z4IncidentSquareIndices linkIndex).flatMap fun perpendicularIndex =>
    let cornerOrigin := z4IntegerUnit perpendicularIndex
    let cornerEndpoint := addIntegerVectorFour endpoint cornerOrigin
    [canonicalUndirectedEdge originIntegerVectorFour cornerOrigin,
     canonicalUndirectedEdge cornerOrigin cornerEndpoint,
     canonicalUndirectedEdge endpoint cornerEndpoint]

/-- Classification of `D_4` link displacements under 1D-axial gauge fixing along `(0, 0, 1, 1)`. -/
inductive D4AxialClass where
  | frozen
  | classU
  | classR
  deriving DecidableEq, Repr

/-- Coordinatewise difference `second - first` of two integer 4-vectors. -/
def subIntegerVectorFour (second first : IntegerVectorFour) : IntegerVectorFour :=
  ⟨second.coordinateZero - first.coordinateZero,
   second.coordinateOne - first.coordinateOne,
   second.coordinateTwo - first.coordinateTwo,
   second.coordinateThree - first.coordinateThree⟩

/-- 1D-axial gauge class of a `D_4` displacement vector with respect to the gauge axis
    `(0, 0, 1, 1)`: `frozen` for `±(0, 0, 1, 1)`, `classU` for displacements orthogonal to
    `(0, 0, 1, 1)` (`r_2 + r_3 = 0`), and `classR` for the remaining `16` roots. -/
def d4AxialClassOfDisplacement (displacement : IntegerVectorFour) : D4AxialClass :=
  if displacement = ⟨0, 0, 1, 1⟩ ∨ displacement = ⟨0, 0, -1, -1⟩ then
    D4AxialClass.frozen
  else if displacement.coordinateTwo + displacement.coordinateThree = 0 then
    D4AxialClass.classU
  else
    D4AxialClass.classR

/-- 1D-axial gauge class of an undirected lattice edge `{u, v}` (orientation-invariant). -/
def d4AxialClassOfEdge (edge : IntegerVectorFour × IntegerVectorFour) : D4AxialClass :=
  d4AxialClassOfDisplacement (subIntegerVectorFour edge.2 edge.1)

/-- Number of distinct neighbor edges in `d4UngaugedNeighborEdgeList linkIndex` belonging to a given
    1D-axial gauge class. -/
def d4AxialNeighborClassCount (linkIndex : Fin 24) (targetClass : D4AxialClass) : ℕ :=
  ((d4UngaugedNeighborEdgeList linkIndex).filter
    (fun edge => decide (d4AxialClassOfEdge edge = targetClass))).length

/-- Exact 1D-axial `D_4` Dobrushin Perron eigenvalue `4 + 4 √7` of the `2 × 2` neighbor matrix
    `[[0, 16], [6, 8]]`. -/
def d4AxialPerronEigenvalue : ℝ :=
  4 + 4 * Real.sqrt 7

/-- Exact `S^3` Haar Weyl density `(2 / π) sin² θ` on `[0, π]`. -/
def su2WeylHaarDensity (angle : ℝ) : ℝ :=
  (2 / Real.pi) * (Real.sin angle) ^ 2

/-- Exact `SU(2)` un-gauged Georgii oscillation `tanh` Dobrushin threshold on `D_4`:
    `16 tanh β = 1 ↔ β = (1 / 2) log (17 / 15)`. -/
def su2GeorgiiThresholdD4 : ℝ :=
  (1 / 2) * Real.log (17 / 15)

/-- Exact `SU(2)` un-gauged Georgii oscillation `tanh` Dobrushin threshold on `ℤ^4`:
    `18 tanh β = 1 ↔ β = (1 / 2) log (19 / 17)`. -/
def su2GeorgiiThresholdZ4 : ℝ :=
  (1 / 2) * Real.log (19 / 17)

/-- Exact `SU(2)` un-gauged Bessel Cauchy-Schwarz Dobrushin threshold on `D_4`:
    `16 (β / 2) = 1 ↔ β = 1 / 8`. -/
def su2BesselCauchySchwarzThresholdD4 : ℝ :=
  1 / 8

/-- Exact `SU(2)` un-gauged Bessel Cauchy-Schwarz Dobrushin threshold on `ℤ^4`:
    `18 (β / 2) = 1 ↔ β = 1 / 9`. -/
def su2BesselCauchySchwarzThresholdZ4 : ℝ :=
  1 / 9

/-- Exact `SU(2)` un-gauged `S^3` Weyl `L^1` Dobrushin threshold on `D_4`:
    `16 (4 / (3 π)) β = 1 ↔ β = 3 π / 64`. -/
def su2WeylL1ThresholdD4 : ℝ :=
  3 * Real.pi / 64

/-- Exact `SU(2)` un-gauged `S^3` Weyl `L^1` Dobrushin threshold on `ℤ^4`:
    `18 (4 / (3 π)) β = 1 ↔ β = π / 24`. -/
def su2WeylL1ThresholdZ4 : ℝ :=
  Real.pi / 24

private theorem canonicalUndirectedEdge_eq_iff (a b c d : IntegerVectorFour) :
    canonicalUndirectedEdge a b = canonicalUndirectedEdge c d →
      (a = c ∧ b = d) ∨ (a = d ∧ b = c) := by
  unfold canonicalUndirectedEdge
  split_ifs <;> intro h <;> cases h <;> simp

private theorem d4_int_roots_props :
    Function.Injective d4IntegerRoot ∧
    (∀ i : Fin 24, squaredNormIntegerVectorFour (d4IntegerRoot i) = 2) ∧
    (∀ i j : Fin 24,
      dotIntegerVectorFour (d4IntegerRoot j) (d4IntegerRoot i) = 1 ↔
      ∃ k : Fin 24, addIntegerVectorFour (d4IntegerRoot j) (d4IntegerRoot k) = d4IntegerRoot i) ∧
    (∀ i : Fin 24, (d4IncidentTriangleIndices i).length = 8) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · exact by decide
  · exact by decide
  · exact by decide
  · exact by decide

private theorem z4_int_units_props :
    Function.Injective z4IntegerUnit ∧
    (∀ i : Fin 8, squaredNormIntegerVectorFour (z4IntegerUnit i) = 1) ∧
    (∀ i : Fin 8, (z4IncidentSquareIndices i).length = 6) := by
  refine ⟨?_, ?_, ?_⟩
  · exact by decide
  · exact by decide
  · exact by decide

private theorem d4_ungauged_neighbor_edges_exact (linkIndex : Fin 24) :
    (d4UngaugedNeighborEdgeList linkIndex).length = 16 ∧
    (d4UngaugedNeighborEdgeList linkIndex).Nodup := by
  have hInj := d4_int_roots_props.1
  have hNorm := d4_int_roots_props.2.1
  have hLen8 := d4_int_roots_props.2.2.2 linkIndex
  have hOrigNorm : squaredNormIntegerVectorFour originIntegerVectorFour = 0 := by decide
  have hRootNeOrig : ∀ k : Fin 24, d4IntegerRoot k ≠ originIntegerVectorFour := by
    intro k hk
    have h2 := hNorm k
    rw [hk, hOrigNorm] at h2
    omega
  have hMemDot : ∀ j ∈ d4IncidentTriangleIndices linkIndex,
      dotIntegerVectorFour (d4IntegerRoot j) (d4IntegerRoot linkIndex) = 1 := by
    intro j hj
    unfold d4IncidentTriangleIndices at hj
    rw [List.mem_filter] at hj
    exact of_decide_eq_true hj.2
  have hSubNodup : (d4IncidentTriangleIndices linkIndex).Nodup :=
    (List.nodup_finRange 24).filter _
  constructor
  · unfold d4UngaugedNeighborEdgeList
    rw [List.length_flatMap]
    have hMapConst :
        (d4IncidentTriangleIndices linkIndex).map
          (fun apexIndex =>
            [canonicalUndirectedEdge originIntegerVectorFour (d4IntegerRoot apexIndex),
             canonicalUndirectedEdge (d4IntegerRoot apexIndex) (d4IntegerRoot linkIndex)].length) =
        List.replicate (d4IncidentTriangleIndices linkIndex).length 2 := by
      apply List.ext_getElem
      · simp
      · intro idx h1 h2; simp
    rw [hMapConst, List.sum_replicate, smul_eq_mul, hLen8]
  · unfold d4UngaugedNeighborEdgeList
    rw [List.nodup_flatMap]
    refine ⟨?_, ?_⟩
    · intro j hj
      rw [List.nodup_cons, List.mem_singleton]
      refine ⟨?_, List.nodup_singleton _⟩
      intro hEq
      rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨h1, _⟩
      · exact hRootNeOrig j h1.symm
      · exact hRootNeOrig linkIndex h1.symm
    · exact hSubNodup.pairwise_of_forall_ne fun j₁ hj₁ j₂ hj₂ hne => by
        intro e he₁ he₂
        have hDot1 := hMemDot j₁ hj₁
        have hDot2 := hMemDot j₂ hj₂
        have hNeRoot : d4IntegerRoot j₁ ≠ d4IntegerRoot j₂ := fun h => hne (hInj h)
        have hJ1NeLink : d4IntegerRoot j₁ ≠ d4IntegerRoot linkIndex := by
          intro h
          rw [h] at hDot1
          have hN := hNorm linkIndex
          unfold squaredNormIntegerVectorFour at hN
          omega
        simp only [List.mem_cons, List.not_mem_nil, or_false] at he₁ he₂
        rcases he₁ with rfl | rfl <;> rcases he₂ with hEq | hEq
        · rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨_, h2⟩ | ⟨h1, _⟩
          · exact hNeRoot h2
          · exact hRootNeOrig j₂ h1.symm
        · rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨h1, _⟩
          · exact hRootNeOrig j₂ h1.symm
          · exact hRootNeOrig linkIndex h1.symm
        · rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨_, h2⟩
          · exact hRootNeOrig j₁ h1
          · exact hRootNeOrig linkIndex h2
        · rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨h1, _⟩
          · exact hNeRoot h1
          · exact hJ1NeLink h1

private theorem z4_ungauged_neighbor_edges_exact (linkIndex : Fin 8) :
    (z4UngaugedNeighborEdgeList linkIndex).length = 18 ∧
    (z4UngaugedNeighborEdgeList linkIndex).Nodup := by
  have hInj := z4_int_units_props.1
  have hNorm := z4_int_units_props.2.1
  have hLen6 := z4_int_units_props.2.2 linkIndex
  have hOrigNorm : squaredNormIntegerVectorFour originIntegerVectorFour = 0 := by decide
  have hUnitNeOrig : ∀ k : Fin 8, z4IntegerUnit k ≠ originIntegerVectorFour := by
    intro k hk
    have h1 := hNorm k
    rw [hk, hOrigNorm] at h1
    omega
  have hMemDot : ∀ j ∈ z4IncidentSquareIndices linkIndex,
      dotIntegerVectorFour (z4IntegerUnit j) (z4IntegerUnit linkIndex) = 0 := by
    intro j hj
    unfold z4IncidentSquareIndices at hj
    rw [List.mem_filter] at hj
    exact of_decide_eq_true hj.2
  have hCornerNorm : ∀ j ∈ z4IncidentSquareIndices linkIndex,
      squaredNormIntegerVectorFour (addIntegerVectorFour (z4IntegerUnit linkIndex) (z4IntegerUnit j)) = 2 := by
    intro j hj
    have hDot := hMemDot j hj
    have hNe := hNorm linkIndex
    have hNj := hNorm j
    unfold squaredNormIntegerVectorFour dotIntegerVectorFour addIntegerVectorFour at *
    linarith
  have hPerpNeLink : ∀ j ∈ z4IncidentSquareIndices linkIndex,
      z4IntegerUnit j ≠ z4IntegerUnit linkIndex := by
    intro j hj hEq
    have hDot := hMemDot j hj
    rw [hEq] at hDot
    have hN := hNorm linkIndex
    unfold squaredNormIntegerVectorFour at hN
    omega
  have hCornerNeOrig : ∀ j ∈ z4IncidentSquareIndices linkIndex,
      addIntegerVectorFour (z4IntegerUnit linkIndex) (z4IntegerUnit j) ≠ originIntegerVectorFour := by
    intro j hj hEq
    have hC := hCornerNorm j hj
    rw [hEq, hOrigNorm] at hC
    omega
  have hCornerNeUnit : ∀ j ∈ z4IncidentSquareIndices linkIndex, ∀ k : Fin 8,
      addIntegerVectorFour (z4IntegerUnit linkIndex) (z4IntegerUnit j) ≠ z4IntegerUnit k := by
    intro j hj k hEq
    have hC := hCornerNorm j hj
    rw [hEq, hNorm k] at hC
    omega
  have hAddCancel : ∀ u v w : IntegerVectorFour,
      addIntegerVectorFour u v = addIntegerVectorFour u w → v = w := by
    intro ⟨u0, u1, u2, u3⟩ ⟨v0, v1, v2, v3⟩ ⟨w0, w1, w2, w3⟩ h
    have h0 : u0 + v0 = u0 + w0 := congrArg IntegerVectorFour.coordinateZero h
    have h1 : u1 + v1 = u1 + w1 := congrArg IntegerVectorFour.coordinateOne h
    have h2 : u2 + v2 = u2 + w2 := congrArg IntegerVectorFour.coordinateTwo h
    have h3 : u3 + v3 = u3 + w3 := congrArg IntegerVectorFour.coordinateThree h
    congr 1 <;> omega
  have hSubNodup : (z4IncidentSquareIndices linkIndex).Nodup :=
    (List.nodup_finRange 8).filter _
  constructor
  · unfold z4UngaugedNeighborEdgeList
    rw [List.length_flatMap]
    have hMapConst :
        (z4IncidentSquareIndices linkIndex).map
          (fun perpIndex =>
            [canonicalUndirectedEdge originIntegerVectorFour (z4IntegerUnit perpIndex),
             canonicalUndirectedEdge (z4IntegerUnit perpIndex)
               (addIntegerVectorFour (z4IntegerUnit linkIndex) (z4IntegerUnit perpIndex)),
             canonicalUndirectedEdge (z4IntegerUnit linkIndex)
               (addIntegerVectorFour (z4IntegerUnit linkIndex) (z4IntegerUnit perpIndex))].length) =
        List.replicate (z4IncidentSquareIndices linkIndex).length 3 := by
      apply List.ext_getElem
      · simp
      · intro idx h1 h2; simp
    rw [hMapConst, List.sum_replicate, smul_eq_mul, hLen6]
  · unfold z4UngaugedNeighborEdgeList
    rw [List.nodup_flatMap]
    refine ⟨?_, ?_⟩
    · intro j hj
      rw [List.nodup_cons, List.nodup_cons]
      refine ⟨?_, ?_, List.nodup_singleton _⟩
      · simp only [List.mem_cons, List.not_mem_nil, or_false, not_or]
        constructor
        · intro hEq
          rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨h1, _⟩
          · exact hUnitNeOrig j h1.symm
          · exact hCornerNeOrig j hj h1.symm
        · intro hEq
          rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨h1, _⟩
          · exact hUnitNeOrig linkIndex h1.symm
          · exact hCornerNeOrig j hj h1.symm
      · rw [List.mem_singleton]
        intro hEq
        rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨h1, _⟩
        · exact hPerpNeLink j hj h1
        · exact hCornerNeUnit j hj j h1.symm
    · exact hSubNodup.pairwise_of_forall_ne fun j₁ hj₁ j₂ hj₂ hne => by
        intro e he₁ he₂
        have hNeUnit : z4IntegerUnit j₁ ≠ z4IntegerUnit j₂ := fun h => hne (hInj h)
        simp only [List.mem_cons, List.not_mem_nil, or_false] at he₁ he₂
        rcases he₁ with rfl | rfl | rfl <;> rcases he₂ with hEq | hEq | hEq
        · rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨_, h2⟩ | ⟨h1, _⟩
          · exact hNeUnit h2
          · exact hUnitNeOrig j₂ h1.symm
        · rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨h1, _⟩
          · exact hUnitNeOrig j₂ h1.symm
          · exact hCornerNeOrig j₂ hj₂ h1.symm
        · rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨h1, _⟩
          · exact hUnitNeOrig linkIndex h1.symm
          · exact hCornerNeOrig j₂ hj₂ h1.symm
        · rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨_, h2⟩
          · exact hUnitNeOrig j₁ h1
          · exact hCornerNeOrig j₁ hj₁ h2
        · rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨h1, _⟩
          · exact hNeUnit h1
          · exact hCornerNeUnit j₂ hj₂ j₁ h1.symm
        · rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨h1, _⟩
          · exact hPerpNeLink j₁ hj₁ h1
          · exact hCornerNeUnit j₂ hj₂ j₁ h1.symm
        · rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨_, h2⟩
          · exact hUnitNeOrig linkIndex h1
          · exact hCornerNeOrig j₁ hj₁ h2
        · rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨h1, _⟩ | ⟨h1, _⟩
          · exact hPerpNeLink j₂ hj₂ h1.symm
          · exact hCornerNeUnit j₂ hj₂ linkIndex h1.symm
        · rcases canonicalUndirectedEdge_eq_iff _ _ _ _ hEq with ⟨_, h2⟩ | ⟨h1, _⟩
          · exact hNeUnit (hAddCancel _ _ _ h2)
          · exact hCornerNeUnit j₂ hj₂ linkIndex h1.symm

private theorem d4_self_edge_not_in_neighbors :
    ∀ linkIndex : Fin 24,
      canonicalUndirectedEdge originIntegerVectorFour (d4IntegerRoot linkIndex) ∉
        d4UngaugedNeighborEdgeList linkIndex := by
  decide

private theorem z4_self_edge_not_in_neighbors :
    ∀ linkIndex : Fin 8,
      canonicalUndirectedEdge originIntegerVectorFour (z4IntegerUnit linkIndex) ∉
        z4UngaugedNeighborEdgeList linkIndex := by
  decide

private theorem d4_axial_class_edge_symm (u v : IntegerVectorFour) :
    d4AxialClassOfEdge (u, v) = d4AxialClassOfEdge (v, u) := by
  rcases u with ⟨u0, u1, u2, u3⟩
  rcases v with ⟨v0, v1, v2, v3⟩
  unfold d4AxialClassOfEdge d4AxialClassOfDisplacement subIntegerVectorFour
  have hFrozenIff :
      ((⟨v0 - u0, v1 - u1, v2 - u2, v3 - u3⟩ : IntegerVectorFour) = ⟨0, 0, 1, 1⟩ ∨
       (⟨v0 - u0, v1 - u1, v2 - u2, v3 - u3⟩ : IntegerVectorFour) = ⟨0, 0, -1, -1⟩) ↔
      ((⟨u0 - v0, u1 - v1, u2 - v2, u3 - v3⟩ : IntegerVectorFour) = ⟨0, 0, 1, 1⟩ ∨
       (⟨u0 - v0, u1 - v1, u2 - v2, u3 - v3⟩ : IntegerVectorFour) = ⟨0, 0, -1, -1⟩) := by
    simp only [IntegerVectorFour.mk.injEq]
    omega
  have hOrthIff :
      (v2 - u2) + (v3 - u3) = 0 ↔ (u2 - v2) + (u3 - v3) = 0 := by
    omega
  simp only [hFrozenIff, hOrthIff]

private theorem d4_axial_partition_exact :
    (∀ u v : IntegerVectorFour, d4AxialClassOfEdge (u, v) = d4AxialClassOfEdge (v, u)) ∧
    (((List.finRange 24).filter
        (fun i => decide (d4AxialClassOfDisplacement (d4IntegerRoot i) = D4AxialClass.frozen))).length = 2 ∧
     ((List.finRange 24).filter
        (fun i => decide (d4AxialClassOfDisplacement (d4IntegerRoot i) = D4AxialClass.classU))).length = 6 ∧
     ((List.finRange 24).filter
        (fun i => decide (d4AxialClassOfDisplacement (d4IntegerRoot i) = D4AxialClass.classR))).length = 16) ∧
    (∀ i : Fin 24,
      d4AxialClassOfDisplacement (d4IntegerRoot i) = D4AxialClass.classU →
        d4AxialNeighborClassCount i D4AxialClass.frozen = 0 ∧
        d4AxialNeighborClassCount i D4AxialClass.classU = 0 ∧
        d4AxialNeighborClassCount i D4AxialClass.classR = 16) ∧
    (∀ i : Fin 24,
      d4AxialClassOfDisplacement (d4IntegerRoot i) = D4AxialClass.classR →
        d4AxialNeighborClassCount i D4AxialClass.frozen = 2 ∧
        d4AxialNeighborClassCount i D4AxialClass.classU = 6 ∧
        d4AxialNeighborClassCount i D4AxialClass.classR = 8) := by
  refine ⟨d4_axial_class_edge_symm, ?_, ?_, ?_⟩
  · exact by decide
  · exact by decide
  · exact by decide

private theorem dobrushin_scalar_contraction (alpha discrepancy : ℝ)
    (hAlphaLt : alpha < 1) (hDiscrepancyNonneg : 0 ≤ discrepancy)
    (hContract : discrepancy ≤ alpha * discrepancy) :
    discrepancy = 0 := by
  have hDiffPos : 0 < 1 - alpha := by linarith
  have hProdNonpos : (1 - alpha) * discrepancy ≤ 0 := by nlinarith
  have hProdNonneg : 0 ≤ (1 - alpha) * discrepancy := mul_nonneg (le_of_lt hDiffPos) hDiscrepancyNonneg
  have hProdZero : (1 - alpha) * discrepancy = 0 := le_antisymm hProdNonpos hProdNonneg
  exact (mul_eq_zero.mp hProdZero).resolve_left (ne_of_gt hDiffPos)

private theorem dobrushin_finite_matrix_stability
    {ι : Type*} [Fintype ι] [Nonempty ι]
    (interdependence : ι → ι → ℝ) (discrepancy : ι → ℝ) (alpha perturbation : ℝ)
    (hMatrixNonneg : ∀ i j, 0 ≤ interdependence i j)
    (hRowSumBound : ∀ i, ∑ j : ι, interdependence i j ≤ alpha)
    (hAlphaLt : alpha < 1)
    (hDiscrepancyNonneg : ∀ i, 0 ≤ discrepancy i)
    (hInequality : ∀ i, discrepancy i ≤ perturbation + ∑ j : ι, interdependence i j * discrepancy j) :
    ∀ i, discrepancy i ≤ perturbation / (1 - alpha) := by
  obtain ⟨maxIndex, _, hMax⟩ :=
    Finset.exists_max_image (Finset.univ : Finset ι) discrepancy Finset.univ_nonempty
  have hMaxNonneg : 0 ≤ discrepancy maxIndex := hDiscrepancyNonneg maxIndex
  have hSumLe :
      ∑ j : ι, interdependence maxIndex j * discrepancy j ≤ alpha * discrepancy maxIndex := by
    calc ∑ j : ι, interdependence maxIndex j * discrepancy j
        ≤ ∑ j : ι, interdependence maxIndex j * discrepancy maxIndex := by
          refine Finset.sum_le_sum fun j _ => ?_
          exact mul_le_mul_of_nonneg_left (hMax j (Finset.mem_univ j)) (hMatrixNonneg maxIndex j)
      _ = (∑ j : ι, interdependence maxIndex j) * discrepancy maxIndex := by
          rw [← Finset.sum_mul]
      _ ≤ alpha * discrepancy maxIndex :=
          mul_le_mul_of_nonneg_right (hRowSumBound maxIndex) hMaxNonneg
  have hStep : discrepancy maxIndex ≤ perturbation + alpha * discrepancy maxIndex :=
    le_trans (hInequality maxIndex) (by linarith)
  have hDiffPos : 0 < 1 - alpha := by linarith
  have hMaxBound : discrepancy maxIndex ≤ perturbation / (1 - alpha) := by
    rw [le_div_iff₀ hDiffPos]
    linarith
  intro i
  exact le_trans (hMax i (Finset.mem_univ i)) hMaxBound

private theorem dobrushin_finite_matrix_uniqueness
    {ι : Type*} [Fintype ι] [Nonempty ι]
    (interdependence : ι → ι → ℝ) (discrepancy : ι → ℝ) (alpha : ℝ)
    (hMatrixNonneg : ∀ i j, 0 ≤ interdependence i j)
    (hRowSumBound : ∀ i, ∑ j : ι, interdependence i j ≤ alpha)
    (hAlphaLt : alpha < 1)
    (hDiscrepancyNonneg : ∀ i, 0 ≤ discrepancy i)
    (hInequality : ∀ i, discrepancy i ≤ ∑ j : ι, interdependence i j * discrepancy j) :
    ∀ i, discrepancy i = 0 := by
  have hStab := dobrushin_finite_matrix_stability interdependence discrepancy alpha 0
    hMatrixNonneg hRowSumBound hAlphaLt hDiscrepancyNonneg (fun i => by simpa using hInequality i)
  intro i
  have hLe : discrepancy i ≤ 0 := by simpa using hStab i
  exact le_antisymm hLe (hDiscrepancyNonneg i)

private theorem dobrushin_infinite_volume_supremum_contraction
    (neighbors : ℕ → Finset ℕ) (interdependence : ℕ → ℕ → ℝ) (discrepancy : ℕ → ℝ)
    (alpha perturbation : ℝ)
    (hMatrixNonneg : ∀ i j, 0 ≤ interdependence i j)
    (hRowSumBound : ∀ i, ∑ j ∈ neighbors i, interdependence i j ≤ alpha)
    (hAlphaBounds : 0 ≤ alpha ∧ alpha < 1)
    (hPertNonneg : 0 ≤ perturbation)
    (hDiscrepancyNonneg : ∀ i, 0 ≤ discrepancy i)
    (hBdd : BddAbove (Set.range discrepancy))
    (hInequality : ∀ i, discrepancy i ≤ perturbation + ∑ j ∈ neighbors i, interdependence i j * discrepancy j) :
    0 ≤ perturbation / (1 - alpha) ∧
    sSup (Set.range discrepancy) ≤ perturbation / (1 - alpha) ∧
    (perturbation = 0 → sSup (Set.range discrepancy) = 0 ∧ ∀ i, discrepancy i = 0) := by
  have hNonempty : (Set.range discrepancy).Nonempty := Set.range_nonempty discrepancy
  have hSupNonneg : 0 ≤ sSup (Set.range discrepancy) :=
    le_trans (hDiscrepancyNonneg 0) (le_csSup hBdd ⟨0, rfl⟩)
  have hPointwise : ∀ i, discrepancy i ≤ perturbation + alpha * sSup (Set.range discrepancy) := by
    intro i
    have hSumLe :
        ∑ j ∈ neighbors i, interdependence i j * discrepancy j ≤
          alpha * sSup (Set.range discrepancy) := by
      calc ∑ j ∈ neighbors i, interdependence i j * discrepancy j
          ≤ ∑ j ∈ neighbors i, interdependence i j * sSup (Set.range discrepancy) := by
            refine Finset.sum_le_sum fun j _ => ?_
            exact mul_le_mul_of_nonneg_left (le_csSup hBdd ⟨j, rfl⟩) (hMatrixNonneg i j)
        _ = (∑ j ∈ neighbors i, interdependence i j) * sSup (Set.range discrepancy) := by
            rw [← Finset.sum_mul]
        _ ≤ alpha * sSup (Set.range discrepancy) :=
            mul_le_mul_of_nonneg_right (hRowSumBound i) hSupNonneg
    linarith [hInequality i, hSumLe]
  have hSupLe : sSup (Set.range discrepancy) ≤ perturbation + alpha * sSup (Set.range discrepancy) := by
    refine csSup_le hNonempty ?_
    rintro _ ⟨i, rfl⟩
    exact hPointwise i
  have hDiffPos : 0 < 1 - alpha := by linarith [hAlphaBounds.2]
  have hDivNonneg : 0 ≤ perturbation / (1 - alpha) := div_nonneg hPertNonneg (le_of_lt hDiffPos)
  have hBound : sSup (Set.range discrepancy) ≤ perturbation / (1 - alpha) := by
    rw [le_div_iff₀ hDiffPos]
    linarith [hAlphaBounds.1]
  refine ⟨hDivNonneg, hBound, ?_⟩
  intro hZero
  rw [hZero, zero_div] at hBound
  have hSupZero : sSup (Set.range discrepancy) = 0 := le_antisymm hBound hSupNonneg
  refine ⟨hSupZero, ?_⟩
  intro i
  have hLeSup : discrepancy i ≤ sSup (Set.range discrepancy) := le_csSup hBdd ⟨i, rfl⟩
  exact le_antisymm (le_trans hLeSup hBound) (hDiscrepancyNonneg i)

private theorem su2_weyl_haar_normalization :
    ∫ angle in (0 : ℝ)..Real.pi, su2WeylHaarDensity angle = 1 := by
  let antiderivative : ℝ → ℝ :=
    fun angle => (1 / Real.pi) * (angle - Real.sin angle * Real.cos angle)
  have hDeriv : ∀ angle ∈ Set.uIcc (0 : ℝ) Real.pi,
      HasDerivAt antiderivative (su2WeylHaarDensity angle) angle := by
    intro angle _
    have hSinCos :
        HasDerivAt (fun t => Real.sin t * Real.cos t)
          (Real.cos angle * Real.cos angle + Real.sin angle * (-Real.sin angle)) angle :=
      (Real.hasDerivAt_sin angle).mul (Real.hasDerivAt_cos angle)
    have hSub :
        HasDerivAt (fun t => t - Real.sin t * Real.cos t)
          (1 - (Real.cos angle * Real.cos angle + Real.sin angle * (-Real.sin angle))) angle :=
      (hasDerivAt_id angle).sub hSinCos
    have hScaled := hSub.const_mul (1 / Real.pi)
    convert hScaled using 1
    unfold su2WeylHaarDensity
    have hTrig :
        1 - (Real.cos angle * Real.cos angle + Real.sin angle * -Real.sin angle) =
          2 * (Real.sin angle) ^ 2 := by
      nlinarith [Real.sin_sq_add_cos_sq angle]
    rw [hTrig]
    ring
  have hInt : IntervalIntegrable su2WeylHaarDensity MeasureTheory.volume 0 Real.pi := by
    refine Continuous.intervalIntegrable ?_ 0 Real.pi
    unfold su2WeylHaarDensity
    exact continuous_const.mul (Real.continuous_sin.pow 2)
  rw [intervalIntegral.integral_eq_sub_of_hasDerivAt hDeriv hInt]
  have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
  dsimp only [antiderivative]
  simp [Real.sin_pi, Real.sin_zero, hPiNe]

private theorem su2_weyl_haar_variance :
    ∫ angle in (0 : ℝ)..Real.pi, (Real.cos angle) ^ 2 * su2WeylHaarDensity angle = 1 / 4 := by
  let antiderivative : ℝ → ℝ :=
    fun angle => (1 / (4 * Real.pi)) * (angle - Real.sin (4 * angle) / 4)
  have hDeriv : ∀ angle ∈ Set.uIcc (0 : ℝ) Real.pi,
      HasDerivAt antiderivative ((Real.cos angle) ^ 2 * su2WeylHaarDensity angle) angle := by
    intro angle _
    have hFour : HasDerivAt (fun t : ℝ => 4 * t) 4 angle := by
      simpa using (hasDerivAt_id angle).const_mul (4 : ℝ)
    have hSinFour : HasDerivAt (fun t : ℝ => Real.sin (4 * t)) (Real.cos (4 * angle) * 4) angle :=
      (Real.hasDerivAt_sin (4 * angle)).comp angle hFour
    have hDivFour : HasDerivAt (fun t : ℝ => Real.sin (4 * t) / 4) (Real.cos (4 * angle)) angle := by
      convert hSinFour.div_const 4 using 1
      ring
    have hSub : HasDerivAt (fun t : ℝ => t - Real.sin (4 * t) / 4) (1 - Real.cos (4 * angle)) angle :=
      (hasDerivAt_id angle).sub hDivFour
    have hScaled := hSub.const_mul (1 / (4 * Real.pi))
    convert hScaled using 1
    unfold su2WeylHaarDensity
    have hCos4 : Real.cos (4 * angle) = 1 - 8 * (Real.sin angle) ^ 2 * (Real.cos angle) ^ 2 := by
      have h1 : 4 * angle = 2 * (2 * angle) := by ring
      have hPyth : Real.cos (2 * angle) ^ 2 = 1 - Real.sin (2 * angle) ^ 2 := by
        linarith [Real.sin_sq_add_cos_sq (2 * angle)]
      rw [h1, Real.cos_two_mul', hPyth, Real.sin_two_mul]
      ring
    rw [hCos4]
    ring
  have hInt :
      IntervalIntegrable (fun angle => (Real.cos angle) ^ 2 * su2WeylHaarDensity angle)
        MeasureTheory.volume 0 Real.pi := by
    refine Continuous.intervalIntegrable ?_ 0 Real.pi
    unfold su2WeylHaarDensity
    exact (Real.continuous_cos.pow 2).mul (continuous_const.mul (Real.continuous_sin.pow 2))
  rw [intervalIntegral.integral_eq_sub_of_hasDerivAt hDeriv hInt]
  have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
  have hSin4Pi : Real.sin (4 * Real.pi) = 0 := by
    have hEq : (4 : ℝ) * Real.pi = (4 : ℕ) * Real.pi := by norm_num
    rw [hEq]
    exact Real.sin_nat_mul_pi 4
  dsimp only [antiderivative]
  rw [hSin4Pi]
  simp [Real.sin_zero]
  field_simp [hPiNe]

private theorem su2_weyl_haar_l1_exact :
    ∫ angle in (0 : ℝ)..Real.pi, |Real.cos angle| * su2WeylHaarDensity angle = 4 / (3 * Real.pi) := by
  let antiderivative : ℝ → ℝ := fun angle => (2 / (3 * Real.pi)) * (Real.sin angle) ^ 3
  have hContFull : Continuous (fun angle => |Real.cos angle| * su2WeylHaarDensity angle) := by
    unfold su2WeylHaarDensity
    exact (continuous_abs.comp Real.continuous_cos).mul
      (continuous_const.mul (Real.continuous_sin.pow 2))
  have hSplit :=
    intervalIntegral.integral_add_adjacent_intervals
      (hContFull.intervalIntegrable (μ := MeasureTheory.volume) 0 (Real.pi / 2))
      (hContFull.intervalIntegrable (μ := MeasureTheory.volume) (Real.pi / 2) Real.pi)
  rw [← hSplit]
  have hDerivPos : ∀ angle ∈ Set.uIcc (0 : ℝ) (Real.pi / 2),
      HasDerivAt antiderivative (Real.cos angle * su2WeylHaarDensity angle) angle := by
    intro angle _
    have hSin := Real.hasDerivAt_sin angle
    have hPow : HasDerivAt (fun t => (Real.sin t) ^ 3)
        (3 * (Real.sin angle) ^ 2 * Real.cos angle) angle := by
      have hCube : (fun t : ℝ => (Real.sin t) ^ 3) = fun t => Real.sin t * Real.sin t * Real.sin t := by
        funext t; ring
      rw [hCube]
      convert (hSin.mul hSin).mul hSin using 1
      dsimp only [Pi.mul_apply]
      ring
    have hScaled := hPow.const_mul (2 / (3 * Real.pi))
    convert hScaled using 1
    unfold su2WeylHaarDensity
    ring
  have hDerivNeg : ∀ angle ∈ Set.uIcc (Real.pi / 2) Real.pi,
      HasDerivAt (fun t => -antiderivative t) (-(Real.cos angle * su2WeylHaarDensity angle)) angle := by
    intro angle _
    have hSin := Real.hasDerivAt_sin angle
    have hPow : HasDerivAt (fun t => (Real.sin t) ^ 3)
        (3 * (Real.sin angle) ^ 2 * Real.cos angle) angle := by
      have hCube : (fun t : ℝ => (Real.sin t) ^ 3) = fun t => Real.sin t * Real.sin t * Real.sin t := by
        funext t; ring
      rw [hCube]
      convert (hSin.mul hSin).mul hSin using 1
      dsimp only [Pi.mul_apply]
      ring
    have hScaled := (hPow.const_mul (2 / (3 * Real.pi))).neg
    convert hScaled using 1
    unfold su2WeylHaarDensity
    ring
  have hLeftEq :
      ∫ angle in (0 : ℝ)..(Real.pi / 2), |Real.cos angle| * su2WeylHaarDensity angle =
        ∫ angle in (0 : ℝ)..(Real.pi / 2), Real.cos angle * su2WeylHaarDensity angle := by
    refine intervalIntegral.integral_congr fun angle hAngle => ?_
    have hMem : angle ∈ Set.Icc (0 : ℝ) (Real.pi / 2) := by
      rwa [Set.uIcc_of_le (by linarith [Real.pi_pos])] at hAngle
    have hCosNonneg : 0 ≤ Real.cos angle :=
      Real.cos_nonneg_of_mem_Icc ⟨by linarith [Real.pi_pos, hMem.1], hMem.2⟩
    rw [abs_of_nonneg hCosNonneg]
  have hRightEq :
      ∫ angle in (Real.pi / 2)..Real.pi, |Real.cos angle| * su2WeylHaarDensity angle =
        ∫ angle in (Real.pi / 2)..Real.pi, -(Real.cos angle * su2WeylHaarDensity angle) := by
    refine intervalIntegral.integral_congr fun angle hAngle => ?_
    have hMem : angle ∈ Set.Icc (Real.pi / 2) Real.pi := by
      rwa [Set.uIcc_of_le (by linarith [Real.pi_pos])] at hAngle
    have hCosNonpos : Real.cos angle ≤ 0 := by
      have hShift : angle - Real.pi ∈ Set.Icc (-(Real.pi / 2)) 0 := by
        constructor <;> linarith [hMem.1, hMem.2]
      have hPos : 0 ≤ Real.cos (angle - Real.pi) :=
        Real.cos_nonneg_of_mem_Icc ⟨hShift.1, by linarith [Real.pi_pos, hShift.2]⟩
      rw [Real.cos_sub_pi] at hPos
      linarith
    rw [abs_of_nonpos hCosNonpos]
    ring
  have hContPos : Continuous (fun angle => Real.cos angle * su2WeylHaarDensity angle) := by
    unfold su2WeylHaarDensity
    exact Real.continuous_cos.mul (continuous_const.mul (Real.continuous_sin.pow 2))
  rw [hLeftEq, hRightEq,
    intervalIntegral.integral_eq_sub_of_hasDerivAt hDerivPos (hContPos.intervalIntegrable 0 (Real.pi / 2)),
    intervalIntegral.integral_eq_sub_of_hasDerivAt hDerivNeg (hContPos.neg.intervalIntegrable (Real.pi / 2) Real.pi)]
  dsimp only [antiderivative]
  rw [Real.sin_pi_div_two, Real.sin_zero, Real.sin_pi]
  ring

private theorem tanh_eq_exp_two_ratio (x : ℝ) :
    Real.tanh x = (Real.exp (2 * x) - 1) / (Real.exp (2 * x) + 1) := by
  rw [Real.tanh_eq_sinh_div_cosh, Real.sinh_eq, Real.cosh_eq]
  have hExpPos : 0 < Real.exp x := Real.exp_pos x
  have hExpNe : Real.exp x ≠ 0 := ne_of_gt hExpPos
  have hDen1 : Real.exp x + Real.exp (-x) ≠ 0 := ne_of_gt (add_pos hExpPos (Real.exp_pos (-x)))
  have hDen2 : Real.exp (2 * x) + 1 ≠ 0 := ne_of_gt (by positivity)
  have hTwo : Real.exp (2 * x) = Real.exp x * Real.exp x := by
    rw [← Real.exp_add]; ring_nf
  have hNeg : Real.exp (-x) = (Real.exp x)⁻¹ := Real.exp_neg x
  rw [hTwo, hNeg]
  field_simp [hExpNe, hDen1, hDen2]

private theorem hasDerivAt_sinh_local (t : ℝ) : HasDerivAt Real.sinh (Real.cosh t) t := by
  have hEq : Real.sinh = fun s => (Real.exp s - Real.exp (-s)) / 2 := funext Real.sinh_eq
  rw [hEq, Real.cosh_eq]
  have hNeg : HasDerivAt (fun s => Real.exp (-s)) (Real.exp (-t) * (-1)) t :=
    (Real.hasDerivAt_exp (-t)).comp t (hasDerivAt_id t).neg
  convert ((Real.hasDerivAt_exp t).sub hNeg).div_const 2 using 1
  ring

private theorem hasDerivAt_cosh_local (t : ℝ) : HasDerivAt Real.cosh (Real.sinh t) t := by
  have hEq : Real.cosh = fun s => (Real.exp s + Real.exp (-s)) / 2 := funext Real.cosh_eq
  rw [hEq, Real.sinh_eq]
  have hNeg : HasDerivAt (fun s => Real.exp (-s)) (Real.exp (-t) * (-1)) t :=
    (Real.hasDerivAt_exp (-t)).comp t (hasDerivAt_id t).neg
  convert ((Real.hasDerivAt_exp t).add hNeg).div_const 2 using 1
  ring

private theorem tanh_lt_self_of_pos {x : ℝ} (hx : 0 < x) : Real.tanh x < x := by
  let gap : ℝ → ℝ := fun t => t * Real.cosh t - Real.sinh t
  have hDeriv : ∀ t : ℝ, HasDerivAt gap (t * Real.sinh t) t := by
    intro t
    have h1 : HasDerivAt (fun s => s * Real.cosh s) (1 * Real.cosh t + t * Real.sinh t) t :=
      (hasDerivAt_id t).mul (hasDerivAt_cosh_local t)
    convert h1.sub (hasDerivAt_sinh_local t) using 1
    ring
  have hCont : ContinuousOn gap (Set.Icc 0 x) := by
    refine Continuous.continuousOn ?_
    exact (continuous_id.mul Real.continuous_cosh).sub Real.continuous_sinh
  have hDiff : DifferentiableOn ℝ gap (Set.Ioo 0 x) :=
    fun t _ => (hDeriv t).differentiableAt.differentiableWithinAt
  obtain ⟨c, hc, hMvt⟩ := exists_deriv_eq_slope gap hx hCont hDiff
  have hGapZero : gap 0 = 0 := by simp [gap]
  have hSinhPos : 0 < Real.sinh c := by
    rw [Real.sinh_eq]
    have hExpLt : Real.exp (-c) < Real.exp c := Real.exp_lt_exp.mpr (by linarith [hc.1])
    linarith
  have hDerivAtC : deriv gap c = c * Real.sinh c := (hDeriv c).deriv
  have hSlopePos : 0 < (gap x - gap 0) / (x - 0) := by
    rw [← hMvt, hDerivAtC]
    exact mul_pos hc.1 hSinhPos
  have hGapPos : 0 < gap x := by
    rw [hGapZero, sub_zero, sub_zero, div_pos_iff_of_pos_right hx] at hSlopePos
    exact hSlopePos
  have hCoshPos : 0 < Real.cosh x := Real.cosh_pos x
  rw [Real.tanh_eq_sinh_div_cosh, div_lt_iff₀ hCoshPos]
  dsimp only [gap] at hGapPos
  linarith

private theorem su2_dobrushin_thresholds_exact :
    (16 * Real.tanh su2GeorgiiThresholdD4 = 1 ∧
     18 * Real.tanh su2GeorgiiThresholdZ4 = 1 ∧
     Real.tanh su2GeorgiiThresholdD4 / Real.tanh su2GeorgiiThresholdZ4 = 9 / 8 ∧
     (9 / 8) * su2GeorgiiThresholdZ4 < su2GeorgiiThresholdD4 ∧
     16 * Real.tanh (625 / 10000) < 1) ∧
    (16 * (su2BesselCauchySchwarzThresholdD4 / 2) = 1 ∧
     18 * (su2BesselCauchySchwarzThresholdZ4 / 2) = 1 ∧
     su2BesselCauchySchwarzThresholdD4 / su2BesselCauchySchwarzThresholdZ4 = 9 / 8 ∧
     16 * ((1249 / 10000 : ℝ) / 2) < 1 ∧
     18 * ((1111 / 10000 : ℝ) / 2) < 1) ∧
    (16 * ((4 / (3 * Real.pi)) * su2WeylL1ThresholdD4) = 1 ∧
     18 * ((4 / (3 * Real.pi)) * su2WeylL1ThresholdZ4) = 1 ∧
     su2WeylL1ThresholdD4 / su2WeylL1ThresholdZ4 = 9 / 8 ∧
     4 / (3 * Real.pi) < 1 / 2 ∧
     su2BesselCauchySchwarzThresholdD4 < su2WeylL1ThresholdD4) ∧
    (0 < (16 : ℝ) ∧
     0 < d4AxialPerronEigenvalue ∧
     (0 : ℝ) * 16 + 16 * d4AxialPerronEigenvalue = d4AxialPerronEigenvalue * 16 ∧
     (6 : ℝ) * 16 + 8 * d4AxialPerronEigenvalue =
       d4AxialPerronEigenvalue * d4AxialPerronEigenvalue ∧
     (∀ iU iR : Fin 24,
       d4AxialClassOfDisplacement (d4IntegerRoot iU) = D4AxialClass.classU →
       d4AxialClassOfDisplacement (d4IntegerRoot iR) = D4AxialClass.classR →
       (d4AxialNeighborClassCount iU D4AxialClass.classU : ℝ) * 16 +
         (d4AxialNeighborClassCount iU D4AxialClass.classR : ℝ) * d4AxialPerronEigenvalue =
           d4AxialPerronEigenvalue * 16 ∧
       (d4AxialNeighborClassCount iR D4AxialClass.classU : ℝ) * 16 +
         (d4AxialNeighborClassCount iR D4AxialClass.classR : ℝ) * d4AxialPerronEigenvalue =
           d4AxialPerronEigenvalue * d4AxialPerronEigenvalue) ∧
     d4AxialPerronEigenvalue ^ 2 - 8 * d4AxialPerronEigenvalue - 96 = 0 ∧
     14 < d4AxialPerronEigenvalue ∧
     d4AxialPerronEigenvalue < 16) := by
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have hPiNe : Real.pi ≠ 0 := ne_of_gt hPiPos
  have hPiGtThree : (3 : ℝ) < Real.pi := Real.pi_gt_three
  have hTanhD4 : Real.tanh su2GeorgiiThresholdD4 = 1 / 16 := by
    unfold su2GeorgiiThresholdD4
    rw [tanh_eq_exp_two_ratio]
    have hMul : 2 * ((1 / 2) * Real.log (17 / 15)) = Real.log (17 / 15) := by ring
    rw [hMul, Real.exp_log (by norm_num)]
    norm_num
  have hTanhZ4 : Real.tanh su2GeorgiiThresholdZ4 = 1 / 18 := by
    unfold su2GeorgiiThresholdZ4
    rw [tanh_eq_exp_two_ratio]
    have hMul : 2 * ((1 / 2) * Real.log (19 / 17)) = Real.log (19 / 17) := by ring
    rw [hMul, Real.exp_log (by norm_num)]
    norm_num
  have hGeorgiiRatioGt : (9 / 8) * su2GeorgiiThresholdZ4 < su2GeorgiiThresholdD4 := by
    unfold su2GeorgiiThresholdD4 su2GeorgiiThresholdZ4
    have hPowLt : ((19 / 17 : ℝ) ^ (9 : ℕ)) < (17 / 15 : ℝ) ^ (8 : ℕ) := by norm_num
    have hLogLt : Real.log ((19 / 17 : ℝ) ^ (9 : ℕ)) < Real.log ((17 / 15 : ℝ) ^ (8 : ℕ)) :=
      Real.log_lt_log (by positivity) hPowLt
    rw [Real.log_pow, Real.log_pow] at hLogLt
    norm_num at hLogLt
    linarith
  have hGeorgiiCert : 16 * Real.tanh (625 / 10000) < 1 := by
    have hLt := tanh_lt_self_of_pos (by norm_num : (0 : ℝ) < 625 / 10000)
    linarith
  have hSqrt7Sq : (Real.sqrt 7) ^ 2 = 7 := Real.sq_sqrt (by norm_num)
  have hSqrt7Gt : (5 / 2 : ℝ) < Real.sqrt 7 := by
    have : Real.sqrt (25 / 4) < Real.sqrt 7 := Real.sqrt_lt_sqrt (by norm_num) (by norm_num)
    have hEq : Real.sqrt (25 / 4) = 5 / 2 := by
      rw [show (25 / 4 : ℝ) = (5 / 2) ^ 2 by norm_num, Real.sqrt_sq (by norm_num)]
    linarith
  have hSqrt7Lt : Real.sqrt 7 < 3 := by
    have : Real.sqrt 7 < Real.sqrt 9 := Real.sqrt_lt_sqrt (by norm_num) (by norm_num)
    have hEq : Real.sqrt 9 = 3 := by
      rw [show (9 : ℝ) = 3 ^ 2 by norm_num, Real.sqrt_sq (by norm_num)]
    linarith
  have hPerronQuad : d4AxialPerronEigenvalue ^ 2 - 8 * d4AxialPerronEigenvalue - 96 = 0 := by
    unfold d4AxialPerronEigenvalue
    nlinarith [hSqrt7Sq]
  have hPerronRow1 : (0 : ℝ) * 16 + 16 * d4AxialPerronEigenvalue = d4AxialPerronEigenvalue * 16 := by
    ring
  have hPerronRow2 :
      (6 : ℝ) * 16 + 8 * d4AxialPerronEigenvalue =
        d4AxialPerronEigenvalue * d4AxialPerronEigenvalue := by
    nlinarith [hPerronQuad]
  refine ⟨⟨?_, ?_, ?_, hGeorgiiRatioGt, hGeorgiiCert⟩,
    ⟨?_, ?_, ?_, by norm_num, by norm_num⟩,
    ⟨?_, ?_, ?_, ?_, ?_⟩,
    ⟨by norm_num, ?_, hPerronRow1, hPerronRow2, ?_, hPerronQuad, ?_, ?_⟩⟩
  · rw [hTanhD4]; norm_num
  · rw [hTanhZ4]; norm_num
  · rw [hTanhD4, hTanhZ4]; norm_num
  · unfold su2BesselCauchySchwarzThresholdD4; norm_num
  · unfold su2BesselCauchySchwarzThresholdZ4; norm_num
  · unfold su2BesselCauchySchwarzThresholdD4 su2BesselCauchySchwarzThresholdZ4; norm_num
  · unfold su2WeylL1ThresholdD4; field_simp [hPiNe]; ring
  · unfold su2WeylL1ThresholdZ4; field_simp [hPiNe]; ring
  · unfold su2WeylL1ThresholdD4 su2WeylL1ThresholdZ4; field_simp [hPiNe]; norm_num
  · rw [div_lt_div_iff₀ (by positivity) (by norm_num)]
    linarith
  · unfold su2BesselCauchySchwarzThresholdD4 su2WeylL1ThresholdD4
    linarith
  · unfold d4AxialPerronEigenvalue
    linarith
  · intro iU iR hiU hiR
    have hU := d4_axial_partition_exact.2.2.1 iU hiU
    have hR := d4_axial_partition_exact.2.2.2 iR hiR
    rw [hU.2.1, hU.2.2, hR.2.1, hR.2.2]
    norm_num
    exact ⟨by linarith [hPerronRow1], by linarith [hPerronRow2]⟩
  · unfold d4AxialPerronEigenvalue
    linarith
  · unfold d4AxialPerronEigenvalue
    linarith

/-- Headline Theorem 2 (`D_4` Wilson Plaquette Neighbor Gain and Dobrushin DLR Uniqueness):
    Proves directly over the `24` `D_4` root vectors and `8` `ℤ^4` signed unit vectors that every
    `D_4` link lies in `8` equilateral triangles with `16` pairwise-distinct self-excluded un-gauged
    neighbor links (at most `1` shared plaquette per neighbor pair), whereas every `ℤ^4` link lies
    in `6` squares with `18` pairwise-distinct self-excluded un-gauged neighbor links (exact `9 / 8`
    Dobrushin gain despite `4 / 3` plaquette ratio), derives the 1D-axial `D_4` partition
    `[[0, 16], [6, 8]]` and strictly positive Perron eigenvector `(16, 4 + 4 √7)` directly from
    `d4UngaugedNeighborEdgeList`, proves abstract scalar, finite-matrix, and infinite-volume
    neighbor-sum `sSup` Dobrushin contraction and Neumann stability theorems, evaluates the exact
    `S^3` Weyl Haar normalization (`1`), variance (`1 / 4`), and `L^1` sensitivity constant
    (`4 / (3 π)`) via Mathlib `intervalIntegral`, and establishes the exact `SU(2)` Dobrushin
    thresholds and `9 / 8` ratios across Georgii `tanh`, Bessel Cauchy-Schwarz, and `S^3` Weyl `L^1`. -/
theorem thm_d4_wilson_plaquette_neighbor_gain_and_dobrushin_dlr_uniqueness :
    (∀ i : Fin 24,
      (∀ j : Fin 24,
        dotIntegerVectorFour (d4IntegerRoot j) (d4IntegerRoot i) = 1 ↔
        ∃ k : Fin 24, addIntegerVectorFour (d4IntegerRoot j) (d4IntegerRoot k) = d4IntegerRoot i) ∧
      (d4IncidentTriangleIndices i).length = 8 ∧
      (d4UngaugedNeighborEdgeList i).length = 16 ∧
      (d4UngaugedNeighborEdgeList i).Nodup ∧
      canonicalUndirectedEdge originIntegerVectorFour (d4IntegerRoot i) ∉
        d4UngaugedNeighborEdgeList i) ∧
    (∀ i : Fin 8,
      (z4IncidentSquareIndices i).length = 6 ∧
      (z4UngaugedNeighborEdgeList i).length = 18 ∧
      (z4UngaugedNeighborEdgeList i).Nodup ∧
      canonicalUndirectedEdge originIntegerVectorFour (z4IntegerUnit i) ∉
        z4UngaugedNeighborEdgeList i) ∧
    ((∀ u v : IntegerVectorFour, d4AxialClassOfEdge (u, v) = d4AxialClassOfEdge (v, u)) ∧
     (((List.finRange 24).filter
         (fun i => decide (d4AxialClassOfDisplacement (d4IntegerRoot i) = D4AxialClass.frozen))).length = 2 ∧
      ((List.finRange 24).filter
         (fun i => decide (d4AxialClassOfDisplacement (d4IntegerRoot i) = D4AxialClass.classU))).length = 6 ∧
      ((List.finRange 24).filter
         (fun i => decide (d4AxialClassOfDisplacement (d4IntegerRoot i) = D4AxialClass.classR))).length = 16) ∧
     (∀ i : Fin 24,
       d4AxialClassOfDisplacement (d4IntegerRoot i) = D4AxialClass.classU →
         d4AxialNeighborClassCount i D4AxialClass.frozen = 0 ∧
         d4AxialNeighborClassCount i D4AxialClass.classU = 0 ∧
         d4AxialNeighborClassCount i D4AxialClass.classR = 16) ∧
     (∀ i : Fin 24,
       d4AxialClassOfDisplacement (d4IntegerRoot i) = D4AxialClass.classR →
         d4AxialNeighborClassCount i D4AxialClass.frozen = 2 ∧
         d4AxialNeighborClassCount i D4AxialClass.classU = 6 ∧
         d4AxialNeighborClassCount i D4AxialClass.classR = 8)) ∧
    ((8 : ℚ) / 6 = 4 / 3 ∧ (18 : ℚ) / 16 = 9 / 8) ∧
    (∀ alpha discrepancy : ℝ,
      alpha < 1 → 0 ≤ discrepancy → discrepancy ≤ alpha * discrepancy → discrepancy = 0) ∧
    (∀ (n : ℕ) [NeZero n] (interdependence : Fin n → Fin n → ℝ) (discrepancy : Fin n → ℝ)
      (alpha perturbation : ℝ),
      (∀ i j, 0 ≤ interdependence i j) →
      (∀ i, ∑ j : Fin n, interdependence i j ≤ alpha) →
      alpha < 1 →
      (∀ i, 0 ≤ discrepancy i) →
      (∀ i, discrepancy i ≤ perturbation + ∑ j : Fin n, interdependence i j * discrepancy j) →
      (∀ i, discrepancy i ≤ perturbation / (1 - alpha)) ∧
      (perturbation = 0 → ∀ i, discrepancy i = 0)) ∧
    (∀ (neighbors : ℕ → Finset ℕ) (interdependence : ℕ → ℕ → ℝ) (discrepancy : ℕ → ℝ)
      (alpha perturbation : ℝ),
      (∀ i j, 0 ≤ interdependence i j) →
      (∀ i, ∑ j ∈ neighbors i, interdependence i j ≤ alpha) →
      (0 ≤ alpha ∧ alpha < 1) →
      0 ≤ perturbation →
      (∀ i, 0 ≤ discrepancy i) →
      BddAbove (Set.range discrepancy) →
      (∀ i, discrepancy i ≤ perturbation + ∑ j ∈ neighbors i, interdependence i j * discrepancy j) →
      0 ≤ perturbation / (1 - alpha) ∧
      sSup (Set.range discrepancy) ≤ perturbation / (1 - alpha) ∧
      (perturbation = 0 → sSup (Set.range discrepancy) = 0 ∧ ∀ i, discrepancy i = 0)) ∧
    ((∫ angle in (0 : ℝ)..Real.pi, su2WeylHaarDensity angle = 1) ∧
     (∫ angle in (0 : ℝ)..Real.pi, (Real.cos angle) ^ 2 * su2WeylHaarDensity angle = 1 / 4) ∧
     (∫ angle in (0 : ℝ)..Real.pi, |Real.cos angle| * su2WeylHaarDensity angle = 4 / (3 * Real.pi))) ∧
    ((16 * Real.tanh su2GeorgiiThresholdD4 = 1 ∧
      18 * Real.tanh su2GeorgiiThresholdZ4 = 1 ∧
      Real.tanh su2GeorgiiThresholdD4 / Real.tanh su2GeorgiiThresholdZ4 = 9 / 8 ∧
      (9 / 8) * su2GeorgiiThresholdZ4 < su2GeorgiiThresholdD4 ∧
      16 * Real.tanh (625 / 10000) < 1) ∧
     (16 * (su2BesselCauchySchwarzThresholdD4 / 2) = 1 ∧
      18 * (su2BesselCauchySchwarzThresholdZ4 / 2) = 1 ∧
      su2BesselCauchySchwarzThresholdD4 / su2BesselCauchySchwarzThresholdZ4 = 9 / 8 ∧
      16 * ((1249 / 10000 : ℝ) / 2) < 1 ∧
      18 * ((1111 / 10000 : ℝ) / 2) < 1) ∧
     (16 * ((4 / (3 * Real.pi)) * su2WeylL1ThresholdD4) = 1 ∧
      18 * ((4 / (3 * Real.pi)) * su2WeylL1ThresholdZ4) = 1 ∧
      su2WeylL1ThresholdD4 / su2WeylL1ThresholdZ4 = 9 / 8 ∧
      4 / (3 * Real.pi) < 1 / 2 ∧
      su2BesselCauchySchwarzThresholdD4 < su2WeylL1ThresholdD4) ∧
     (0 < (16 : ℝ) ∧
      0 < d4AxialPerronEigenvalue ∧
      (0 : ℝ) * 16 + 16 * d4AxialPerronEigenvalue = d4AxialPerronEigenvalue * 16 ∧
      (6 : ℝ) * 16 + 8 * d4AxialPerronEigenvalue =
        d4AxialPerronEigenvalue * d4AxialPerronEigenvalue ∧
      (∀ iU iR : Fin 24,
        d4AxialClassOfDisplacement (d4IntegerRoot iU) = D4AxialClass.classU →
        d4AxialClassOfDisplacement (d4IntegerRoot iR) = D4AxialClass.classR →
        (d4AxialNeighborClassCount iU D4AxialClass.classU : ℝ) * 16 +
          (d4AxialNeighborClassCount iU D4AxialClass.classR : ℝ) * d4AxialPerronEigenvalue =
            d4AxialPerronEigenvalue * 16 ∧
        (d4AxialNeighborClassCount iR D4AxialClass.classU : ℝ) * 16 +
          (d4AxialNeighborClassCount iR D4AxialClass.classR : ℝ) * d4AxialPerronEigenvalue =
            d4AxialPerronEigenvalue * d4AxialPerronEigenvalue) ∧
      d4AxialPerronEigenvalue ^ 2 - 8 * d4AxialPerronEigenvalue - 96 = 0 ∧
      14 < d4AxialPerronEigenvalue ∧
      d4AxialPerronEigenvalue < 16)) := by
  refine ⟨?_, ?_, d4_axial_partition_exact, by norm_num, ?_, ?_, ?_, ?_, su2_dobrushin_thresholds_exact⟩
  · intro i
    exact ⟨d4_int_roots_props.2.2.1 i, d4_int_roots_props.2.2.2 i,
      (d4_ungauged_neighbor_edges_exact i).1, (d4_ungauged_neighbor_edges_exact i).2,
      d4_self_edge_not_in_neighbors i⟩
  · intro i
    exact ⟨z4_int_units_props.2.2 i,
      (z4_ungauged_neighbor_edges_exact i).1, (z4_ungauged_neighbor_edges_exact i).2,
      z4_self_edge_not_in_neighbors i⟩
  · intro alpha discrepancy hAlphaLt hNonneg hContract
    exact dobrushin_scalar_contraction alpha discrepancy hAlphaLt hNonneg hContract
  · intro n _ interdependence discrepancy alpha perturbation hMat hRow hAlpha hNonneg hIneq
    refine ⟨dobrushin_finite_matrix_stability interdependence discrepancy alpha perturbation
      hMat hRow hAlpha hNonneg hIneq, ?_⟩
    intro hZero
    subst hZero
    exact dobrushin_finite_matrix_uniqueness interdependence discrepancy alpha
      hMat hRow hAlpha hNonneg (fun i => by simpa using hIneq i)
  · intro neighbors interdependence discrepancy alpha perturbation hMat hRow hAlpha hPert hNonneg hBdd hIneq
    exact dobrushin_infinite_volume_supremum_contraction neighbors interdependence discrepancy
      alpha perturbation hMat hRow hAlpha hPert hNonneg hBdd hIneq
  · exact ⟨su2_weyl_haar_normalization, su2_weyl_haar_variance, su2_weyl_haar_l1_exact⟩

/-! ## Section 3: Non-Amenable `{3, 4, 3, 4}` Edge-Boundary Floor, Euclidean Decay, and Tree Coexistence -/

/-- Exact spherical shell counts `s_R = |∂_V B_R|` of the 4D hyperbolic honeycomb `{3, 4, 3, 4}`
    satisfying the Steinberg cubic recurrence `s_{n+4} + 51 s_{n+2} = 21 s_{n+3} + 23 s_{n+1}`
    with exact initial values `(1, 24, 456, 8376)`. -/
def steinbergShellCount : ℕ → ℕ
  | 0 => 1
  | 1 => 24
  | 2 => 456
  | 3 => 8376
  | n + 4 =>
      21 * steinbergShellCount (n + 3) + 23 * steinbergShellCount (n + 1) -
        51 * steinbergShellCount (n + 2)

/-- Exact cumulative ball volume `B_R = ∑_{k ≤ R} s_k` on `{3, 4, 3, 4}`. -/
def steinbergBallVolume : ℕ → ℕ
  | 0 => steinbergShellCount 0
  | radius + 1 => steinbergBallVolume radius + steinbergShellCount (radius + 1)

/-- Exact bipartite 24-regular edge boundary `e_R = |∂_E B_R|` on `{3, 4, 3, 4}`:
    `e_0 = 24`, `e_{R+1} = 24 s_{R+1} - e_R`. -/
def steinbergEdgeBoundary : ℕ → ℕ
  | 0 => 24
  | radius + 1 => 24 * steinbergShellCount (radius + 1) - steinbergEdgeBoundary radius

/-- Exact 4D `ℤ^4` `L^∞` cube vertex volume `(2 R + 1)^4`. -/
def z4CubeVolume (radius : ℕ) : ℕ :=
  (2 * radius + 1) ^ 4

/-- Exact 4D `ℤ^4` `L^∞` cube outgoing edge boundary `8 (2 R + 1)^3`. -/
def z4CubeEdgeBoundary (radius : ℕ) : ℕ :=
  8 * (2 * radius + 1) ^ 3

/-- Edge-boundary-to-volume ratio `|∂_E Q_R| / |Q_R|` on the 4D `ℤ^4` `L^∞` cube. -/
def z4CubeEdgeBoundaryRatio (radius : ℕ) : ℝ :=
  (z4CubeEdgeBoundary radius : ℝ) / (z4CubeVolume radius : ℝ)

/-- Exact 4D `ℤ^4` `L^1`-ball vertex volume `(2 R^4 + 4 R^3 + 10 R^2 + 8 R + 3) / 3`. -/
def z4L1BallVolume (radius : ℕ) : ℕ :=
  (2 * radius ^ 4 + 4 * radius ^ 3 + 10 * radius ^ 2 + 8 * radius + 3) / 3

/-- Exact 4D `ℤ^4` `L^1`-ball edge boundary `8 (4 R^3 + 6 R^2 + 8 R + 3) / 3`. -/
def z4L1BallEdgeBoundary (radius : ℕ) : ℕ :=
  (8 * (4 * radius ^ 3 + 6 * radius ^ 2 + 8 * radius + 3)) / 3

/-- Edge-boundary-to-volume ratio `|∂_E B_R^{(1)}| / |B_R^{(1)}|` on the 4D `ℤ^4` `L^1`-ball. -/
def z4L1BallEdgeBoundaryRatio (radius : ℕ) : ℝ :=
  (z4L1BallEdgeBoundary radius : ℝ) / (z4L1BallVolume radius : ℝ)

/-- Inverse hyperbolic tangent `(1 / 2) log ((1 + u) / (1 - u))` on `(-1, 1)`. -/
def inverseHyperbolicTangent (argument : ℝ) : ℝ :=
  (1 / 2) * Real.log ((1 + argument) / (1 - argument))

/-- Smooth globally defined Bethe-Peierls cavity residual
    `tanh ((x - H) / b) - tanh β * tanh x` on a `q`-regular Bethe tree with cavity branching
    `b = q - 1` and dimensionless reduced external field `H = β h`, whose zeros equal the exact
    Ising tree cavity fixed points. -/
def betheCavityResidual
    (branching inverseTemperature reducedField cavityField : ℝ) : ℝ :=
  Real.tanh ((cavityField - reducedField) / branching) -
    Real.tanh inverseTemperature * Real.tanh cavityField

/-- Exact Bethe-Peierls cavity magnetization fixed-point map
    `m ↦ tanh (H + b * artanh (tanh β * m))` on `(-1, 1)` for cavity branching `b = q - 1` and
    dimensionless reduced external field `H = β h`. -/
def betheMagnetizationMap
    (branching inverseTemperature reducedField magnetization : ℝ) : ℝ :=
  Real.tanh
    (reducedField + branching * inverseHyperbolicTangent (Real.tanh inverseTemperature * magnetization))

/-- Exact Bethe-Peierls site magnetization on a `q`-regular Bethe tree (`q = b + 1` incident
    edges) induced by a cavity magnetization fixed point at `β = 1 / 10` and dimensionless reduced
    external field `H = β h`:
    `m_site = tanh (H + (b + 1) * artanh (tanh (1 / 10) * m_cavity))`. -/
def betheSiteMagnetization (branching : ℕ) (reducedField : ℝ) (cavityMagnetization : ℝ) : ℝ :=
  Real.tanh
    (reducedField +
      ((branching + 1 : ℕ) : ℝ) *
        inverseHyperbolicTangent (Real.tanh (1 / 10 : ℝ) * cavityMagnetization))

private theorem steinberg_ball_volume_eq_sum (radius : ℕ) :
    steinbergBallVolume radius = ∑ k ∈ Finset.range (radius + 1), steinbergShellCount k := by
  induction radius with
  | zero => simp [steinbergBallVolume]
  | succ r ih =>
    rw [steinbergBallVolume, Finset.sum_range_succ, ih]

private theorem steinberg_shell_sharp_ratio_from_four :
    ∀ n : ℕ,
      (182787 * steinbergShellCount (n + 4) ≤ 10000 * steinbergShellCount (n + 5) ∧
       10000 * steinbergShellCount (n + 5) ≤ 182800 * steinbergShellCount (n + 4)) ∧
      (182787 * steinbergShellCount (n + 5) ≤ 10000 * steinbergShellCount (n + 6) ∧
       10000 * steinbergShellCount (n + 6) ≤ 182800 * steinbergShellCount (n + 5)) ∧
      (182787 * steinbergShellCount (n + 6) ≤ 10000 * steinbergShellCount (n + 7) ∧
       10000 * steinbergShellCount (n + 7) ≤ 182800 * steinbergShellCount (n + 6)) := by
  intro n
  induction n with
  | zero => decide
  | succ m ih =>
    obtain ⟨⟨h1L, h1U⟩, ⟨h2L, h2U⟩, ⟨h3L, h3U⟩⟩ := ih
    refine ⟨⟨h2L, h2U⟩, ⟨h3L, h3U⟩, ?_⟩
    have hSub : 51 * steinbergShellCount (m + 6) ≤
        21 * steinbergShellCount (m + 7) + 23 * steinbergShellCount (m + 5) := by
      omega
    have hRec :
        steinbergShellCount (m + 8) + 51 * steinbergShellCount (m + 6) =
          21 * steinbergShellCount (m + 7) + 23 * steinbergShellCount (m + 5) := by
      change (21 * steinbergShellCount (m + 7) + 23 * steinbergShellCount (m + 5) -
        51 * steinbergShellCount (m + 6)) + 51 * steinbergShellCount (m + 6) =
        21 * steinbergShellCount (m + 7) + 23 * steinbergShellCount (m + 5)
      omega
    constructor
    · change 182787 * steinbergShellCount (m + 7) ≤ 10000 * steinbergShellCount (m + 8)
      omega
    · change 10000 * steinbergShellCount (m + 8) ≤ 182800 * steinbergShellCount (m + 7)
      omega

private theorem steinberg_shell_ratio_all (radius : ℕ) :
    182787 * steinbergShellCount radius ≤ 10000 * steinbergShellCount (radius + 1) := by
  match radius with
  | 0 => decide
  | 1 => decide
  | 2 => decide
  | 3 => decide
  | n + 4 => exact (steinberg_shell_sharp_ratio_from_four n).1.1

private theorem steinberg_shell_ge_18 (radius : ℕ) :
    18 * steinbergShellCount radius ≤ steinbergShellCount (radius + 1) := by
  have h := steinberg_shell_ratio_all radius
  omega

private theorem steinberg_shell_recurrence_exact (radius : ℕ) :
    steinbergShellCount (radius + 4) + 51 * steinbergShellCount (radius + 2) =
      21 * steinbergShellCount (radius + 3) + 23 * steinbergShellCount (radius + 1) := by
  have h18 : 18 * steinbergShellCount (radius + 2) ≤ steinbergShellCount (radius + 3) :=
    steinberg_shell_ge_18 (radius + 2)
  change (21 * steinbergShellCount (radius + 3) + 23 * steinbergShellCount (radius + 1) -
    51 * steinbergShellCount (radius + 2)) + 51 * steinbergShellCount (radius + 2) =
    21 * steinbergShellCount (radius + 3) + 23 * steinbergShellCount (radius + 1)
  omega

private theorem steinberg_vertex_floor_sharp (radius : ℕ) :
    172787 * steinbergBallVolume radius + 10000 ≤ 182787 * steinbergShellCount radius := by
  induction radius with
  | zero => decide
  | succ r ih =>
    have hRatio := steinberg_shell_ratio_all r
    rw [steinbergBallVolume]
    omega

private theorem steinberg_edge_boundary_bounds_from_four :
    ∀ n : ℕ,
      22755 * steinbergShellCount (n + 4) ≤ 1000 * steinbergEdgeBoundary (n + 4) ∧
      1000 * steinbergEdgeBoundary (n + 4) ≤ 22756 * steinbergShellCount (n + 4) := by
  intro n
  induction n with
  | zero => decide
  | succ m ih =>
    obtain ⟨hLo, hHi⟩ := ih
    obtain ⟨hShellLo, hShellHi⟩ := (steinberg_shell_sharp_ratio_from_four m).1
    have hEdgeSub : steinbergEdgeBoundary (m + 4) ≤ 24 * steinbergShellCount (m + 5) := by
      omega
    have hEdgeRec :
        steinbergEdgeBoundary (m + 5) + steinbergEdgeBoundary (m + 4) =
          24 * steinbergShellCount (m + 5) := by
      change (24 * steinbergShellCount (m + 5) - steinbergEdgeBoundary (m + 4)) +
        steinbergEdgeBoundary (m + 4) = 24 * steinbergShellCount (m + 5)
      omega
    change 22755 * steinbergShellCount (m + 5) ≤ 1000 * steinbergEdgeBoundary (m + 5) ∧
      1000 * steinbergEdgeBoundary (m + 5) ≤ 22756 * steinbergShellCount (m + 5)
    omega

private theorem steinberg_edge_boundary_recurrence_exact (radius : ℕ) :
    steinbergEdgeBoundary (radius + 1) + steinbergEdgeBoundary radius =
      24 * steinbergShellCount (radius + 1) := by
  have hLe : steinbergEdgeBoundary radius ≤ 24 * steinbergShellCount (radius + 1) := by
    match radius with
    | 0 => decide
    | 1 => decide
    | 2 => decide
    | 3 => decide
    | n + 4 =>
      have hHi := (steinberg_edge_boundary_bounds_from_four n).2
      have h18 := steinberg_shell_ge_18 (n + 4)
      omega
  change (24 * steinbergShellCount (radius + 1) - steinbergEdgeBoundary radius) +
    steinbergEdgeBoundary radius = 24 * steinbergShellCount (radius + 1)
  omega

private theorem steinberg_edge_floor_sharp (radius : ℕ) :
    2151 * steinbergBallVolume radius ≤ 100 * steinbergEdgeBoundary radius := by
  match radius with
  | 0 => decide
  | 1 => decide
  | 2 => decide
  | 3 => decide
  | n + 4 =>
    have hVert := steinberg_vertex_floor_sharp (n + 4)
    have hEdge := (steinberg_edge_boundary_bounds_from_four n).1
    -- 22755 * 172787 = 3931768185 > 3931748370 = 21510 * 182787
    omega

private theorem steinberg_dominant_root_bracket :
    ∃ dominantRoot ∈ Set.Icc (182787 / 10000 : ℝ) (182788 / 10000),
      dominantRoot ^ 3 - 21 * dominantRoot ^ 2 + 51 * dominantRoot - 23 = 0 := by
  let poly : ℝ → ℝ := fun x => x ^ 3 - 21 * x ^ 2 + 51 * x - 23
  have hCont : ContinuousOn poly (Set.Icc (182787 / 10000 : ℝ) (182788 / 10000)) := by
    refine Continuous.continuousOn ?_
    exact (((continuous_id.pow 3).sub (continuous_const.mul (continuous_id.pow 2))).add
      (continuous_const.mul continuous_id)).sub continuous_const
  have hNeg : poly (182787 / 10000 : ℝ) ≤ 0 := by dsimp only [poly]; norm_num
  have hPos : 0 ≤ poly (182788 / 10000 : ℝ) := by dsimp only [poly]; norm_num
  exact intermediate_value_Icc (by norm_num) hCont ⟨hNeg, hPos⟩

private theorem tendsto_const_div_nat_add_one (constant : ℝ) :
    Filter.Tendsto (fun radius : ℕ => constant / ((radius : ℝ) + 1)) Filter.atTop (nhds 0) := by
  have hInv : Filter.Tendsto (fun radius : ℕ => ((radius : ℝ) + 1)⁻¹) Filter.atTop (nhds 0) := by
    have h1 : Filter.Tendsto (fun radius : ℕ => (radius : ℝ) + 1) Filter.atTop Filter.atTop :=
      Filter.tendsto_atTop_add_const_right Filter.atTop (1 : ℝ) tendsto_natCast_atTop_atTop
    exact tendsto_inv_atTop_zero.comp h1
  simpa [div_eq_mul_inv] using hInv.const_mul constant

private theorem z4_euclidean_decay_exact :
    (∀ radius : ℕ, z4CubeEdgeBoundaryRatio radius = 8 / (2 * (radius : ℝ) + 1)) ∧
    Filter.Tendsto z4CubeEdgeBoundaryRatio Filter.atTop (nhds 0) ∧
    (∀ radius : ℕ,
      3 ∣ (2 * radius ^ 4 + 4 * radius ^ 3 + 10 * radius ^ 2 + 8 * radius + 3) ∧
      3 ∣ (4 * radius ^ 3 + 6 * radius ^ 2 + 8 * radius + 3) ∧
      0 ≤ z4L1BallEdgeBoundaryRatio radius ∧
      z4L1BallEdgeBoundaryRatio radius ≤ 24 / ((radius : ℝ) + 1)) ∧
    Filter.Tendsto z4L1BallEdgeBoundaryRatio Filter.atTop (nhds 0) := by
  have hCubeEq : ∀ radius : ℕ, z4CubeEdgeBoundaryRatio radius = 8 / (2 * (radius : ℝ) + 1) := by
    intro radius
    unfold z4CubeEdgeBoundaryRatio z4CubeEdgeBoundary z4CubeVolume
    push_cast
    have hPos : (0 : ℝ) < 2 * (radius : ℝ) + 1 := by positivity
    have hNe : (2 * (radius : ℝ) + 1) ≠ 0 := ne_of_gt hPos
    field_simp [hNe]
  have hCubeTendsto : Filter.Tendsto z4CubeEdgeBoundaryRatio Filter.atTop (nhds 0) := by
    refine tendsto_of_tendsto_of_tendsto_of_le_of_le tendsto_const_nhds
      (tendsto_const_div_nat_add_one 8) ?_ ?_
    · intro radius
      rw [hCubeEq radius]
      positivity
    · intro radius
      rw [hCubeEq radius]
      exact div_le_div_of_nonneg_left (by norm_num) (by positivity) (by linarith)
  have hL1Props : ∀ radius : ℕ,
      3 ∣ (2 * radius ^ 4 + 4 * radius ^ 3 + 10 * radius ^ 2 + 8 * radius + 3) ∧
      3 ∣ (4 * radius ^ 3 + 6 * radius ^ 2 + 8 * radius + 3) ∧
      0 ≤ z4L1BallEdgeBoundaryRatio radius ∧
      z4L1BallEdgeBoundaryRatio radius ≤ 24 / ((radius : ℝ) + 1) := by
    intro radius
    have hDivVol : 3 ∣ (2 * radius ^ 4 + 4 * radius ^ 3 + 10 * radius ^ 2 + 8 * radius + 3) := by
      have hMod : (2 * radius ^ 4 + 4 * radius ^ 3 + 10 * radius ^ 2 + 8 * radius + 3) % 3 = 0 := by
        have hR : radius % 3 = 0 ∨ radius % 3 = 1 ∨ radius % 3 = 2 := by omega
        rcases hR with h | h | h <;>
          simp [Nat.add_mod, Nat.mul_mod, Nat.pow_mod, h]
      exact Nat.dvd_of_mod_eq_zero hMod
    have hDivEdge : 3 ∣ (4 * radius ^ 3 + 6 * radius ^ 2 + 8 * radius + 3) := by
      have hMod : (4 * radius ^ 3 + 6 * radius ^ 2 + 8 * radius + 3) % 3 = 0 := by
        have hR : radius % 3 = 0 ∨ radius % 3 = 1 ∨ radius % 3 = 2 := by omega
        rcases hR with h | h | h <;>
          simp [Nat.add_mod, Nat.mul_mod, Nat.pow_mod, h]
      exact Nat.dvd_of_mod_eq_zero hMod
    have hVolEq : 3 * z4L1BallVolume radius =
        2 * radius ^ 4 + 4 * radius ^ 3 + 10 * radius ^ 2 + 8 * radius + 3 :=
      Nat.mul_div_cancel' hDivVol
    have hEdgeEq : 3 * z4L1BallEdgeBoundary radius =
        8 * (4 * radius ^ 3 + 6 * radius ^ 2 + 8 * radius + 3) :=
      Nat.mul_div_cancel' (dvd_mul_of_dvd_right hDivEdge 8)
    have hVolPos : 0 < (z4L1BallVolume radius : ℝ) := by
      have hNatPos : 0 < z4L1BallVolume radius := by omega
      exact_mod_cast hNatPos
    have hBoundNat :
        (radius + 1) * (3 * z4L1BallEdgeBoundary radius) ≤ 24 * (3 * z4L1BallVolume radius) := by
      rw [hVolEq, hEdgeEq]
      have hDiff :
          24 * (2 * radius ^ 4 + 4 * radius ^ 3 + 10 * radius ^ 2 + 8 * radius + 3) =
            (radius + 1) * (8 * (4 * radius ^ 3 + 6 * radius ^ 2 + 8 * radius + 3)) +
              (16 * radius ^ 4 + 16 * radius ^ 3 + 128 * radius ^ 2 + 104 * radius + 48) := by
        ring
      omega
    have hBoundCancel : (radius + 1) * z4L1BallEdgeBoundary radius ≤ 24 * z4L1BallVolume radius := by
      have hMul3 : 3 * ((radius + 1) * z4L1BallEdgeBoundary radius) ≤
          3 * (24 * z4L1BallVolume radius) := by
        have hL : 3 * ((radius + 1) * z4L1BallEdgeBoundary radius) =
            (radius + 1) * (3 * z4L1BallEdgeBoundary radius) := by ring
        have hR : 3 * (24 * z4L1BallVolume radius) = 24 * (3 * z4L1BallVolume radius) := by ring
        rw [hL, hR]
        exact hBoundNat
      exact Nat.le_of_mul_le_mul_left hMul3 (by norm_num)
    have hBoundReal :
        ((radius : ℝ) + 1) * (z4L1BallEdgeBoundary radius : ℝ) ≤ 24 * (z4L1BallVolume radius : ℝ) := by
      exact_mod_cast hBoundCancel
    refine ⟨hDivVol, hDivEdge, ?_, ?_⟩
    · unfold z4L1BallEdgeBoundaryRatio
      positivity
    · unfold z4L1BallEdgeBoundaryRatio
      rw [div_le_div_iff₀ hVolPos (by positivity)]
      linarith
  have hL1Tendsto : Filter.Tendsto z4L1BallEdgeBoundaryRatio Filter.atTop (nhds 0) :=
    tendsto_of_tendsto_of_tendsto_of_le_of_le tendsto_const_nhds
      (tendsto_const_div_nat_add_one 24)
      (fun r => (hL1Props r).2.2.1)
      (fun r => (hL1Props r).2.2.2)
  exact ⟨hCubeEq, hCubeTendsto, hL1Props, hL1Tendsto⟩

private theorem tanh_abs_lt_one (x : ℝ) : |Real.tanh x| < 1 := by
  rw [tanh_eq_exp_two_ratio]
  have hExpPos : 0 < Real.exp (2 * x) := Real.exp_pos (2 * x)
  have hDenPos : 0 < Real.exp (2 * x) + 1 := by linarith
  rw [abs_div, abs_of_pos hDenPos, div_lt_one hDenPos, abs_lt]
  constructor <;> linarith

private theorem tanh_strict_mono : StrictMono Real.tanh := by
  intro x y hxy
  rw [tanh_eq_exp_two_ratio, tanh_eq_exp_two_ratio]
  have hExpLt : Real.exp (2 * x) < Real.exp (2 * y) := Real.exp_lt_exp.mpr (by linarith)
  have hDenX : 0 < Real.exp (2 * x) + 1 := by positivity
  have hDenY : 0 < Real.exp (2 * y) + 1 := by positivity
  rw [div_lt_div_iff₀ hDenX hDenY]
  nlinarith

private theorem tanh_inverseHyperbolicTangent {u : ℝ} (hu : |u| < 1) :
    Real.tanh (inverseHyperbolicTangent u) = u := by
  rw [abs_lt] at hu
  unfold inverseHyperbolicTangent
  rw [tanh_eq_exp_two_ratio]
  have hNumPos : 0 < 1 + u := by linarith
  have hDenPos : 0 < 1 - u := by linarith
  have hMul : 2 * ((1 / 2) * Real.log ((1 + u) / (1 - u))) = Real.log ((1 + u) / (1 - u)) := by
    ring
  rw [hMul, Real.exp_log (div_pos hNumPos hDenPos)]
  field_simp [ne_of_gt hDenPos]
  ring

private theorem bethe_cavity_iff_magnetization
    (branching inverseTemperature externalField cavityField : ℝ) (hBranchNe : branching ≠ 0) :
    betheCavityResidual branching inverseTemperature externalField cavityField = 0 ↔
      betheMagnetizationMap branching inverseTemperature externalField (Real.tanh cavityField) =
        Real.tanh cavityField := by
  unfold betheCavityResidual betheMagnetizationMap
  have hAbsProd : |Real.tanh inverseTemperature * Real.tanh cavityField| < 1 := by
    rw [abs_mul]
    have h1 := tanh_abs_lt_one inverseTemperature
    have h2 := tanh_abs_lt_one cavityField
    nlinarith [abs_nonneg (Real.tanh inverseTemperature), abs_nonneg (Real.tanh cavityField)]
  constructor
  · intro hZero
    have hEq :
        Real.tanh ((cavityField - externalField) / branching) =
          Real.tanh (inverseHyperbolicTangent (Real.tanh inverseTemperature * Real.tanh cavityField)) := by
      rw [tanh_inverseHyperbolicTangent hAbsProd]
      linarith
    have hArg := tanh_strict_mono.injective hEq
    have hCavity :
        externalField + branching * inverseHyperbolicTangent (Real.tanh inverseTemperature * Real.tanh cavityField) =
          cavityField := by
      rw [← hArg]
      field_simp [hBranchNe]
      ring
    rw [hCavity]
  · intro hFix
    have hArg := tanh_strict_mono.injective hFix
    have hDiv :
        (cavityField - externalField) / branching =
          inverseHyperbolicTangent (Real.tanh inverseTemperature * Real.tanh cavityField) := by
      rw [div_eq_iff hBranchNe]
      linarith [hArg]
    rw [hDiv, tanh_inverseHyperbolicTangent hAbsProd, sub_self]

private theorem tanh_lower_bound_one_tenth : (21 / 221 : ℝ) ≤ Real.tanh (1 / 10) := by
  rw [tanh_eq_exp_two_ratio]
  have hExp1 : (11 / 10 : ℝ) ≤ Real.exp (1 / 10) := by
    linarith [Real.add_one_le_exp (1 / 10 : ℝ)]
  have hExp2 : (121 / 100 : ℝ) ≤ Real.exp (2 * (1 / 10)) := by
    have hSq : Real.exp (2 * (1 / 10)) = Real.exp (1 / 10) * Real.exp (1 / 10) := by
      rw [← Real.exp_add]; ring_nf
    rw [hSq]
    nlinarith
  have hDenPos : 0 < Real.exp (2 * (1 / 10)) + 1 := by positivity
  rw [le_div_iff₀ hDenPos]
  linarith

private theorem tanh_lower_bound_one_half : (1 / 3 : ℝ) ≤ Real.tanh (1 / 2) := by
  rw [tanh_eq_exp_two_ratio]
  have hExp1 : (2 : ℝ) ≤ Real.exp (2 * (1 / 2)) := by
    have hEq : (2 : ℝ) * (1 / 2) = 1 := by norm_num
    rw [hEq]
    linarith [Real.add_one_le_exp (1 : ℝ)]
  have hDenPos : 0 < Real.exp (2 * (1 / 2)) + 1 := by positivity
  rw [le_div_iff₀ hDenPos]
  linarith

private theorem tanh_lower_bound_one : (65 / 97 : ℝ) ≤ Real.tanh 1 := by
  rw [tanh_eq_exp_two_ratio]
  have hHalf : (3 / 2 : ℝ) ≤ Real.exp (1 / 2) := by
    have h := Real.add_one_le_exp (1 / 2 : ℝ)
    linarith
  have hOne : (9 / 4 : ℝ) ≤ Real.exp 1 := by
    have hEq : Real.exp 1 = Real.exp (1 / 2) * Real.exp (1 / 2) := by
      rw [← Real.exp_add]; norm_num
    rw [hEq]
    nlinarith
  have hTwo : (81 / 16 : ℝ) ≤ Real.exp (2 * 1) := by
    have hEq : Real.exp (2 * 1) = Real.exp 1 * Real.exp 1 := by
      rw [← Real.exp_add]; norm_num
    rw [hEq]
    nlinarith
  have hDenPos : 0 < Real.exp (2 * 1) + 1 := by positivity
  rw [le_div_iff₀ hDenPos]
  linarith

private theorem bethe_nonzero_field_coexistence_general
    (branching externalField : ℝ)
    (hBranch : 18 ≤ branching)
    (hFieldPos : 0 < externalField)
    (hFieldLe : externalField ≤ 1 / 10) :
    (∃ positiveMagnetization : ℝ,
      0 < positiveMagnetization ∧ positiveMagnetization < 1 ∧
      betheMagnetizationMap branching (1 / 10) externalField positiveMagnetization =
        positiveMagnetization) ∧
    (∃ negativeMagnetization : ℝ,
      -1 < negativeMagnetization ∧ negativeMagnetization < -(65 / 97) ∧
      betheMagnetizationMap branching (1 / 10) externalField negativeMagnetization =
        negativeMagnetization) := by
  have hBranchPos : 0 < branching := by linarith
  have hBranchNe : branching ≠ 0 := ne_of_gt hBranchPos
  let residual : ℝ → ℝ := betheCavityResidual branching (1 / 10) externalField
  have hCont : Continuous residual := by
    unfold residual betheCavityResidual
    have hTanhCont : Continuous Real.tanh := by
      have hEq : Real.tanh = fun t => Real.sinh t / Real.cosh t :=
        funext Real.tanh_eq_sinh_div_cosh
      rw [hEq]
      exact Real.continuous_sinh.div Real.continuous_cosh (fun t => ne_of_gt (Real.cosh_pos t))
    exact (hTanhCont.comp ((continuous_id.sub continuous_const).div_const branching)).sub
      (continuous_const.mul hTanhCont)
  have hTanhBetaPos : 0 < Real.tanh (1 / 10) := by
    have h := tanh_lower_bound_one_tenth
    linarith
  have hTanhBetaLt : Real.tanh (1 / 10) < 1 / 10 :=
    tanh_lt_self_of_pos (by norm_num)
  have hAtZeroNeg : residual 0 < 0 := by
    dsimp only [residual, betheCavityResidual]
    have hArgNeg : (0 - externalField) / branching < 0 :=
      div_neg_of_neg_of_pos (by linarith) hBranchPos
    have hTanhNeg : Real.tanh ((0 - externalField) / branching) < 0 := by
      have h := tanh_strict_mono hArgNeg
      simpa [Real.tanh_zero] using h
    rw [Real.tanh_zero]
    linarith
  have hAtNegOnePos : 0 < residual (-1) := by
    dsimp only [residual, betheCavityResidual]
    have hShiftPos : 0 < (1 + externalField) / branching :=
      div_pos (by linarith) hBranchPos
    have hShiftLe : (1 + externalField) / branching ≤ 11 / 180 := by
      rw [div_le_iff₀ hBranchPos]
      nlinarith
    have hFirstBound : Real.tanh ((1 + externalField) / branching) < 11 / 180 :=
      lt_of_lt_of_le (tanh_lt_self_of_pos hShiftPos) hShiftLe
    have hArgNegEq : (-1 - externalField) / branching = -((1 + externalField) / branching) := by
      ring
    rw [hArgNegEq, Real.tanh_neg, Real.tanh_neg]
    have hProd : (21 / 221 : ℝ) * (65 / 97) ≤ Real.tanh (1 / 10) * Real.tanh 1 :=
      mul_le_mul tanh_lower_bound_one_tenth tanh_lower_bound_one (by norm_num) (by linarith)
    linarith
  have hAtNegBranchNeg : residual (-branching) < 0 := by
    dsimp only [residual, betheCavityResidual]
    have hArgEq : (-branching - externalField) / branching = -(1 + externalField / branching) := by
      field_simp [hBranchNe]
      ring
    rw [hArgEq, Real.tanh_neg, Real.tanh_neg]
    have hOneLt : 1 < 1 + externalField / branching := by
      have : 0 < externalField / branching := div_pos hFieldPos hBranchPos
      linarith
    have hTanhGt : (65 / 97 : ℝ) < Real.tanh (1 + externalField / branching) :=
      lt_of_le_of_lt tanh_lower_bound_one (tanh_strict_mono hOneLt)
    have hTanhBranchLt : Real.tanh branching < 1 := (abs_lt.mp (tanh_abs_lt_one branching)).2
    have hProdLt : Real.tanh (1 / 10) * Real.tanh branching < 1 / 10 := by
      nlinarith
    linarith
  have hAtPosBranchPos : 0 < residual branching := by
    dsimp only [residual, betheCavityResidual]
    have hArgGt : (1 / 2 : ℝ) < (branching - externalField) / branching := by
      rw [lt_div_iff₀ hBranchPos]
      linarith
    have hTanhGt : (1 / 3 : ℝ) < Real.tanh ((branching - externalField) / branching) :=
      lt_of_le_of_lt tanh_lower_bound_one_half (tanh_strict_mono hArgGt)
    have hTanhBranchLt : Real.tanh branching < 1 := (abs_lt.mp (tanh_abs_lt_one branching)).2
    have hProdLt : Real.tanh (1 / 10) * Real.tanh branching < 1 / 10 := by
      nlinarith
    linarith
  constructor
  · obtain ⟨xPos, hxIcc, hxZero⟩ :=
      intermediate_value_Icc (le_of_lt hBranchPos) hCont.continuousOn
        ⟨le_of_lt hAtZeroNeg, le_of_lt hAtPosBranchPos⟩
    have hxGtZero : 0 < xPos := by
      rcases eq_or_lt_of_le hxIcc.1 with hEq | hLt
      · exfalso
        rw [← hEq] at hxZero
        linarith
      · exact hLt
    refine ⟨Real.tanh xPos, ?_, (abs_lt.mp (tanh_abs_lt_one xPos)).2, ?_⟩
    · have h := tanh_strict_mono hxGtZero
      simpa [Real.tanh_zero] using h
    · exact (bethe_cavity_iff_magnetization branching (1 / 10) externalField xPos hBranchNe).mp hxZero
  · have hNegBranchLt : -branching ≤ -1 := by linarith
    obtain ⟨xNeg, hxIcc, hxZero⟩ :=
      intermediate_value_Icc hNegBranchLt hCont.continuousOn
        ⟨le_of_lt hAtNegBranchNeg, le_of_lt hAtNegOnePos⟩
    have hxLtNegOne : xNeg < -1 := by
      rcases eq_or_lt_of_le hxIcc.2 with hEq | hLt
      · exfalso
        rw [hEq] at hxZero
        linarith
      · exact hLt
    refine ⟨Real.tanh xNeg, (abs_lt.mp (tanh_abs_lt_one xNeg)).1, ?_, ?_⟩
    · have h1 : Real.tanh xNeg < Real.tanh (-1) := tanh_strict_mono hxLtNegOne
      rw [Real.tanh_neg] at h1
      linarith [tanh_lower_bound_one]
    · exact (bethe_cavity_iff_magnetization branching (1 / 10) externalField xNeg hBranchNe).mp hxZero

private theorem bethe_site_magnetization_coexistence
    (branching : ℕ) (reducedField : ℝ)
    (hBranch : 18 ≤ branching)
    (hFieldPos : 0 < reducedField)
    (hFieldLe : reducedField ≤ 1 / 10) :
    ∃ positiveCavity negativeCavity : ℝ,
      0 < positiveCavity ∧
      positiveCavity < betheSiteMagnetization branching reducedField positiveCavity ∧
      betheSiteMagnetization branching reducedField positiveCavity < 1 ∧
      -1 < betheSiteMagnetization branching reducedField negativeCavity ∧
      betheSiteMagnetization branching reducedField negativeCavity < negativeCavity ∧
      negativeCavity < -(65 / 97) ∧
      (65 / 97 : ℝ) <
        betheSiteMagnetization branching reducedField positiveCavity -
          betheSiteMagnetization branching reducedField negativeCavity ∧
      betheMagnetizationMap (branching : ℝ) (1 / 10) reducedField positiveCavity = positiveCavity ∧
      betheMagnetizationMap (branching : ℝ) (1 / 10) reducedField negativeCavity = negativeCavity := by
  have hBranchReal : (18 : ℝ) ≤ (branching : ℝ) := by exact_mod_cast hBranch
  obtain ⟨⟨mPos, hmPosGt, hmPosLt, hmPosFix⟩, ⟨mNeg, hmNegGt, hmNegLt, hmNegFix⟩⟩ :=
    bethe_nonzero_field_coexistence_general (branching : ℝ) reducedField hBranchReal hFieldPos hFieldLe
  have hTanhBetaPos : 0 < Real.tanh (1 / 10) := by
    linarith [tanh_lower_bound_one_tenth]
  have hTanhBetaLtOne : Real.tanh (1 / 10) < 1 :=
    (abs_lt.mp (tanh_abs_lt_one (1 / 10))).2
  have hPosArtanhPos : 0 < inverseHyperbolicTangent (Real.tanh (1 / 10) * mPos) := by
    unfold inverseHyperbolicTangent
    set u : ℝ := Real.tanh (1 / 10) * mPos
    have huPos : 0 < u := mul_pos hTanhBetaPos hmPosGt
    have huLtOne : u < 1 := by nlinarith
    have hDenPos : 0 < 1 - u := by linarith
    have hRatioGtOne : 1 < (1 + u) / (1 - u) := by
      rw [one_lt_div hDenPos]
      linarith
    have hLogPos : 0 < Real.log ((1 + u) / (1 - u)) := Real.log_pos hRatioGtOne
    linarith
  have hNegArtanhNeg : inverseHyperbolicTangent (Real.tanh (1 / 10) * mNeg) < 0 := by
    unfold inverseHyperbolicTangent
    set u : ℝ := Real.tanh (1 / 10) * mNeg
    have huNeg : u < 0 := mul_neg_of_pos_of_neg hTanhBetaPos (by linarith)
    have huGtNegOne : -1 < u := by nlinarith
    have hNumPos : 0 < 1 + u := by linarith
    have hDenPos : 0 < 1 - u := by linarith
    have hRatioPos : 0 < (1 + u) / (1 - u) := div_pos hNumPos hDenPos
    have hRatioLtOne : (1 + u) / (1 - u) < 1 := by
      rw [div_lt_one hDenPos]
      linarith
    have hLogNeg : Real.log ((1 + u) / (1 - u)) < 0 := Real.log_neg hRatioPos hRatioLtOne
    linarith
  have hSitePosGt : mPos < betheSiteMagnetization branching reducedField mPos := by
    calc mPos = betheMagnetizationMap (branching : ℝ) (1 / 10) reducedField mPos := hmPosFix.symm
      _ < betheSiteMagnetization branching reducedField mPos := by
          unfold betheMagnetizationMap betheSiteMagnetization
          apply tanh_strict_mono
          push_cast
          linarith
  have hSiteNegLt : betheSiteMagnetization branching reducedField mNeg < mNeg := by
    calc betheSiteMagnetization branching reducedField mNeg
        < betheMagnetizationMap (branching : ℝ) (1 / 10) reducedField mNeg := by
          unfold betheMagnetizationMap betheSiteMagnetization
          apply tanh_strict_mono
          push_cast
          linarith
      _ = mNeg := hmNegFix
  refine ⟨mPos, mNeg, hmPosGt, hSitePosGt,
    (abs_lt.mp (tanh_abs_lt_one _)).2,
    (abs_lt.mp (tanh_abs_lt_one _)).1,
    hSiteNegLt, hmNegLt, by linarith, hmPosFix, hmNegFix⟩

/-- Headline Theorem 3 (Non-Amenable `{3, 4, 3, 4}` Edge-Boundary Floor and Swap-Bound Obstruction):
    Proves unconditionally for all radii `R : ℕ` on `{3, 4, 3, 4}` that the Steinberg shell and
    bipartite edge-boundary sequences satisfy exact recurrences without underflow, strict shell
    growth `s_{R+1} ≥ 18 s_R`, uniform vertex-boundary floor `18 s_R > 17 B_R`, and sharp uniform
    edge-boundary floor `100 e_R ≥ 2151 B_R` (locking the per-site two-replica swap penalty above
    `(2151 / 25) J > 86 J` for every `R : ℕ` and `J > 0`), brackets the dominant Steinberg root in
    `[18.2787, 18.2788]`, contrasts with exact `Filter.Tendsto` `O(1 / R) → 0` Euclidean decay on
    both 4D `ℤ^4` `L^∞` cubes and `L^1` balls, and proves via `intermediate_value_Icc` that
    `q`-regular Bethe trees with cavity branching `b = q - 1 ≥ 18` (including `b = 23` and `b = 18`)
    and dimensionless reduced external field `0 < H ≤ 1 / 10` (including `H = 1 / 10` and
    `H = 1 / 100`) admit coexisting cavity fixed points `m_+ > 0` and `m_- < -65 / 97` inducing
    coexisting site magnetizations `m_site^+ > m_+ > 0`, `m_site^- < m_- < -65 / 97`, and
    `m_site^+ - m_site^- > 65 / 97`. -/
theorem thm_nonamenable_3434_edge_boundary_floor_and_swap_bound_obstruction :
    (∀ radius : ℕ,
      steinbergBallVolume radius = ∑ k ∈ Finset.range (radius + 1), steinbergShellCount k ∧
      steinbergShellCount (radius + 4) + 51 * steinbergShellCount (radius + 2) =
        21 * steinbergShellCount (radius + 3) + 23 * steinbergShellCount (radius + 1) ∧
      steinbergEdgeBoundary (radius + 1) + steinbergEdgeBoundary radius =
        24 * steinbergShellCount (radius + 1) ∧
      18 * steinbergShellCount radius ≤ steinbergShellCount (radius + 1) ∧
      17 * steinbergBallVolume radius < 18 * steinbergShellCount radius ∧
      21 * steinbergBallVolume radius ≤ steinbergEdgeBoundary radius ∧
      2151 * steinbergBallVolume radius ≤ 100 * steinbergEdgeBoundary radius) ∧
    (∀ (coupling : ℝ) (radius : ℕ), 0 < coupling →
      (2151 / 25) * coupling ≤
        4 * coupling * ((steinbergEdgeBoundary radius : ℝ) / (steinbergBallVolume radius : ℝ))) ∧
    (∃ dominantRoot ∈ Set.Icc (182787 / 10000 : ℝ) (182788 / 10000),
      dominantRoot ^ 3 - 21 * dominantRoot ^ 2 + 51 * dominantRoot - 23 = 0) ∧
    ((∀ radius : ℕ, z4CubeEdgeBoundaryRatio radius = 8 / (2 * (radius : ℝ) + 1)) ∧
     Filter.Tendsto z4CubeEdgeBoundaryRatio Filter.atTop (nhds 0) ∧
     (∀ radius : ℕ,
       3 ∣ (2 * radius ^ 4 + 4 * radius ^ 3 + 10 * radius ^ 2 + 8 * radius + 3) ∧
       3 ∣ (4 * radius ^ 3 + 6 * radius ^ 2 + 8 * radius + 3) ∧
       0 ≤ z4L1BallEdgeBoundaryRatio radius ∧
       z4L1BallEdgeBoundaryRatio radius ≤ 24 / ((radius : ℝ) + 1)) ∧
     Filter.Tendsto z4L1BallEdgeBoundaryRatio Filter.atTop (nhds 0)) ∧
    (∀ branching reducedField : ℝ,
      18 ≤ branching → 0 < reducedField → reducedField ≤ 1 / 10 →
      (∃ positiveMagnetization : ℝ,
        0 < positiveMagnetization ∧ positiveMagnetization < 1 ∧
        betheMagnetizationMap branching (1 / 10) reducedField positiveMagnetization =
          positiveMagnetization) ∧
      (∃ negativeMagnetization : ℝ,
        -1 < negativeMagnetization ∧ negativeMagnetization < -(65 / 97) ∧
        betheMagnetizationMap branching (1 / 10) reducedField negativeMagnetization =
          negativeMagnetization)) ∧
    (∀ (branching : ℕ) (reducedField : ℝ),
      18 ≤ branching → 0 < reducedField → reducedField ≤ 1 / 10 →
      ∃ positiveCavity negativeCavity : ℝ,
        0 < positiveCavity ∧
        positiveCavity < betheSiteMagnetization branching reducedField positiveCavity ∧
        betheSiteMagnetization branching reducedField positiveCavity < 1 ∧
        -1 < betheSiteMagnetization branching reducedField negativeCavity ∧
        betheSiteMagnetization branching reducedField negativeCavity < negativeCavity ∧
        negativeCavity < -(65 / 97) ∧
        (65 / 97 : ℝ) <
          betheSiteMagnetization branching reducedField positiveCavity -
            betheSiteMagnetization branching reducedField negativeCavity ∧
        betheMagnetizationMap (branching : ℝ) (1 / 10) reducedField positiveCavity = positiveCavity ∧
        betheMagnetizationMap (branching : ℝ) (1 / 10) reducedField negativeCavity = negativeCavity) ∧
    (∀ branching ∈ ({(23 : ℕ), 18} : Set ℕ),
      ∀ reducedField ∈ ({(1 / 10 : ℝ), 1 / 100} : Set ℝ),
        ∃ positiveCavity negativeCavity : ℝ,
          0 < positiveCavity ∧
          positiveCavity < betheSiteMagnetization branching reducedField positiveCavity ∧
          betheSiteMagnetization branching reducedField negativeCavity < negativeCavity ∧
          negativeCavity < -(65 / 97) ∧
          (65 / 97 : ℝ) <
            betheSiteMagnetization branching reducedField positiveCavity -
              betheSiteMagnetization branching reducedField negativeCavity ∧
          betheMagnetizationMap (branching : ℝ) (1 / 10) reducedField positiveCavity = positiveCavity ∧
          betheMagnetizationMap (branching : ℝ) (1 / 10) reducedField negativeCavity = negativeCavity) := by
  refine ⟨?_, ?_, steinberg_dominant_root_bracket, z4_euclidean_decay_exact,
    bethe_nonzero_field_coexistence_general, bethe_site_magnetization_coexistence, ?_⟩
  · intro radius
    have hVertSharp := steinberg_vertex_floor_sharp radius
    have hEdgeSharp := steinberg_edge_floor_sharp radius
    refine ⟨steinberg_ball_volume_eq_sum radius,
      steinberg_shell_recurrence_exact radius,
      steinberg_edge_boundary_recurrence_exact radius,
      steinberg_shell_ge_18 radius, ?_, ?_, hEdgeSharp⟩
    · omega
    · omega
  · intro coupling radius hCouplingPos
    have hEdgeNat := steinberg_edge_floor_sharp radius
    have hVolNatPos : 0 < steinbergBallVolume radius := by
      cases radius with
      | zero => decide
      | succ r =>
        have hS := steinberg_vertex_floor_sharp (r + 1)
        have hRec : steinbergBallVolume (r + 1) =
            steinbergBallVolume r + steinbergShellCount (r + 1) := rfl
        have hShellPos : 0 < steinbergShellCount (r + 1) := by
          have h0 : 0 < steinbergShellCount 0 := by decide
          have hAll : ∀ k : ℕ, 0 < steinbergShellCount k := by
            intro k
            induction k with
            | zero => exact h0
            | succ m ihm =>
              have h18 := steinberg_shell_ge_18 m
              omega
          exact hAll (r + 1)
        omega
    have hVolPos : (0 : ℝ) < (steinbergBallVolume radius : ℝ) := by exact_mod_cast hVolNatPos
    have hEdgeReal :
        (2151 : ℝ) * (steinbergBallVolume radius : ℝ) ≤ 100 * (steinbergEdgeBoundary radius : ℝ) := by
      exact_mod_cast hEdgeNat
    have hRatio : (2151 / 100 : ℝ) ≤
        (steinbergEdgeBoundary radius : ℝ) / (steinbergBallVolume radius : ℝ) := by
      rw [le_div_iff₀ hVolPos]
      linarith
    have hMul := mul_le_mul_of_nonneg_left hRatio (show (0 : ℝ) ≤ 4 * coupling by linarith)
    linarith
  · intro branching hBranch reducedField hField
    have hBranchGe : 18 ≤ branching := by
      rcases hBranch with rfl | rfl <;> omega
    have hFieldPos : 0 < reducedField := by
      rcases hField with rfl | rfl <;> norm_num
    have hFieldLe : reducedField ≤ 1 / 10 := by
      rcases hField with rfl | rfl <;> norm_num
    obtain ⟨mPos, mNeg, hmPosGt, hSitePosGt, _, _, hSiteNegLt, hmNegLt, hDiffGt, hmPosFix, hmNegFix⟩ :=
      bethe_site_magnetization_coexistence branching reducedField hBranchGe hFieldPos hFieldLe
    exact ⟨mPos, mNeg, hmPosGt, hSitePosGt, hSiteNegLt, hmNegLt, hDiffGt, hmPosFix, hmNegFix⟩

end D4EntanglementIsotropyDobrushinDLRAndNonAmenableSwaps
end Vibe

end
end
