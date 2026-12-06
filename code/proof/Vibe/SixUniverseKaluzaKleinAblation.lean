module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Vibe.Base.D4Roots
public import Vibe.Base.BinaryTetrahedral
public import Vibe.CuspGrowth

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Six-Universe Kaluza-Klein Channel Folding, Dimensional Ablation & Concentric Dispersion

Scope: Exact D_3 octahedral failure vs D_4 rank-4 isotropy, Kaluza-Klein channel-folding unitarity and Z_3 fiber algebra, six-universe curvature-gap and sink separation, and concentric shell dispersion mass gaps.
Does not prove: Experimental falsification of alternative cosmological models or dynamical selection among the six lattices.

Machine-checked Lean `4.35.0` formalization of the unified 24-slot ternary automaton across the six
Euclidean and hyperbolic geometries in 2D, 3D, and 4D (`{6,3}`, `{6,4}`, `D_3`, `{3,4,4}`,
`D_4 = {3,4,3,3}`, `{3,4,3,4}`):

1. **`thm_suka_d3_octahedral_fail_so3_isotropy_vs_d4_exact`**:
   Proves exact 24-slot factorization `6 * 4 = 12 * 2 = 8 * 3 = 24 * 1 = 24` (`3^24 = 282429536481`),
   exact 4th-order `SO(2)` isotropy of 2D `{6,3}`, exact 4th-order `SO(3)` rotational isotropy
   obstructions for BOTH 3D `D_3` (`sum r_x^4 = 8 != 12 = 3 sum r_x^2 r_y^2`, unit-sphere splitting
   `32/3 - 8 = 8/3`) AND 3D `{3,4,4}` octahedral normals (`sum n_x^4 = 8 != 24 = 3 sum n_x^2 n_y^2`,
   unit-sphere splitting `56/3 - 8 = 32/3`), and exact 4th-order `SO(4)` isotropy restoration on
   4D `D_4` (`12 = 12`, `sum (r . k)^4 = 12 |k|^4`) directly from `Vibe.Base.D4.root24`.

2. **`thm_suka_kk_channel_folding_unitarity_and_z3_fiber`**:
   Constructs the exact discrete Kaluza-Klein decomposition `2T = Q_8 union omega Q_8 union omega^2 Q_8`
   directly on `Vibe.Base.BinaryTetrahedral.hurwitz2T`, proves `Q_8` is normal in `2T`, proves the
   exact `24 = 8 * 3` bijection `Fin 8 x Fin 3 <-> Fin 24` and quotient homomorphism `2T / Q_8 = Z_3`,
   proves exact `O^+(3, 1, Z)` Lorentz reflection closure and `Q_3` right-angled commutation for the
   8 `{3,4,4}` octahedral face normals, and proves exact reversibility `U^{-1} = C^{-1} o P`,
   `Q` conservation, `V_1` conservation, `l^2` unitarity, `CPT` oddness, and `Z_3` cyclic flavor
   covariance for channel-folded `{3,4,4}` dynamics (instantiated with a concrete channel-mixing
   face-dependent `Z_3` holonomy collision).

3. **`thm_suka_six_universe_curvature_gap_and_sink_separation`**:
   Proves exact closed-form polynomial shell growth sequences for `{6,3}`, `D_3`, `D_4` versus exact
   RACG recurrence exponential shell growth sequences for `{6,4}` (`2 + sqrt 3`), `{3,4,4}`
   (`9 * 5^{n-1} - 1`, exact base `5`), and `{3,4,3,4}` (`> 18`, directly bridging `Vibe.CuspGrowth`),
   proves strict ordering `1 < 2 + sqrt 3 < 5 < 18`, vanishing Euclidean surface-to-volume ratio
   `2 d / (2 R + 1) -> 0`, the elementary algebraic corollary of Cheeger's spectral-radius bound
   (taking `rho <= sqrt(d^2 - h^2)` as hypothesis to deduce `1 - rho / d >= (h / d)^2 / 2 > 0`),
   and the exact open-sink QEC cooling margin theorem separating sustained hyperbolic cooling
   `M(t) >= M_* > 0` (`eta < 1`) from closed/saturated-bath overheating collapse `M(t) -> 0` (`eta = 1`).

4. **`thm_suka_concentric_shell_dispersion_and_mass_gap`**:
   Constructs the exact unitary `2 L`-component concentric radial-shell Bloch step `U_L(k, theta)`
   for every `L >= 1` (`L = 1, 2, 3, 4`), proves exact `l^2` unitarity, derives the exact closed-form
   Bloch dispersion `cos(L omega) = cos(theta) cos(k)` (`cos(L omega) = cos(k)` at `theta = 0`),
   proves the acoustic and optical mass gaps `m(L, theta) = theta / L > 0` and `(2 pi - theta) / L`,
   proves the universal group-velocity bound `|v_g| <= 1 / L` (strictly `< 1 / L` when `sin theta != 0`),
   and establishes an explicit non-vacuous scope separation between 2D/3D channel-folded analogues
   and 4D `{3,4,3,4}`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace SixUniverseKaluzaKleinAblation

open Vibe.Base.D4
open Vibe.Base.BinaryTetrahedral
open scoped Matrix

/-! ## Section 0: Small Finite-Sum Helpers -/

private theorem suka_sum_fin2 {α : Type*} [AddCommMonoid α] (f : Fin 2 → α) :
    (∑ i : Fin 2, f i) = f 0 + f 1 := by
  have hU : (Finset.univ : Finset (Fin 2)) = {0, 1} := by decide
  rw [hU, Finset.sum_insert (by decide), Finset.sum_singleton]

private theorem suka_sum_fin3 {α : Type*} [AddCommMonoid α] (f : Fin 3 → α) :
    (∑ i : Fin 3, f i) = f 0 + f 1 + f 2 := by
  have hU : (Finset.univ : Finset (Fin 3)) = {0, 1, 2} := by decide
  rw [hU, Finset.sum_insert (by decide), Finset.sum_insert (by decide), Finset.sum_singleton,
    add_assoc]

private theorem suka_sum_fin4 {α : Type*} [AddCommMonoid α] (f : Fin 4 → α) :
    (∑ i : Fin 4, f i) = f 0 + f 1 + f 2 + f 3 := by
  have hU : (Finset.univ : Finset (Fin 4)) = {0, 1, 2, 3} := by decide
  rw [hU, Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_singleton, add_assoc, add_assoc]

private theorem suka_sum_fin6 {α : Type*} [AddCommMonoid α] (f : Fin 6 → α) :
    (∑ i : Fin 6, f i) = f 0 + f 1 + f 2 + f 3 + f 4 + f 5 := by
  have hU : (Finset.univ : Finset (Fin 6)) = {0, 1, 2, 3, 4, 5} := by decide
  rw [hU, Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_singleton]
  simp only [add_assoc]

private theorem suka_sum_fin8 {α : Type*} [AddCommMonoid α] (f : Fin 8 → α) :
    (∑ i : Fin 8, f i) =
      f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 := by
  have hU : (Finset.univ : Finset (Fin 8)) = {0, 1, 2, 3, 4, 5, 6, 7} := by decide
  rw [hU, Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_singleton]
  simp only [add_assoc]

private theorem suka_sum_fin12 {α : Type*} [AddCommMonoid α] (f : Fin 12 → α) :
    (∑ i : Fin 12, f i) =
      f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 + f 9 + f 10 + f 11 := by
  have hU : (Finset.univ : Finset (Fin 12)) =
      {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11} := by decide
  rw [hU, Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_singleton]
  simp only [add_assoc]

/-! ## Section 1: Exact 4th-Order `SO(d)` Isotropy Across 2D, 3D, and 4D Geometries -/

/-- Integer Kronecker delta on `Fin 3`. -/
def delta3 (μ ν : Fin 3) : ℤ :=
  if μ = ν then 1 else 0

/-- Exact scaled 2D hexagonal `{6,3}` neighbor vectors of squared norm `4`. -/
noncomputable def hex6Vec (m : Fin 6) (μ : Fin 2) : ℝ :=
  if μ = 0 then
    match m with
    | ⟨0, _⟩ => 2
    | ⟨1, _⟩ => 1
    | ⟨2, _⟩ => -1
    | ⟨3, _⟩ => -2
    | ⟨4, _⟩ => -1
    | ⟨5, _⟩ => 1
  else
    match m with
    | ⟨0, _⟩ => 0
    | ⟨1, _⟩ => Real.sqrt 3
    | ⟨2, _⟩ => Real.sqrt 3
    | ⟨3, _⟩ => 0
    | ⟨4, _⟩ => -Real.sqrt 3
    | ⟨5, _⟩ => -Real.sqrt 3

/-- Exact integer coordinates of the 12 3D `D_3` (rhombic dodecahedral / FCC) root vectors
    `(+-1, +-1, 0)` and permutations. -/
def d3Root (r : Fin 12) (μ : Fin 3) : ℤ :=
  match r.val, μ.val with
  |  0, 0 =>  1 |  0, 1 =>  1
  |  1, 0 =>  1 |  1, 1 => -1
  |  2, 0 => -1 |  2, 1 =>  1
  |  3, 0 => -1 |  3, 1 => -1
  |  4, 0 =>  1 |  4, 2 =>  1
  |  5, 0 =>  1 |  5, 2 => -1
  |  6, 0 => -1 |  6, 2 =>  1
  |  7, 0 => -1 |  7, 2 => -1
  |  8, 1 =>  1 |  8, 2 =>  1
  |  9, 1 =>  1 |  9, 2 => -1
  | 10, 1 => -1 | 10, 2 =>  1
  | 11, 1 => -1 | 11, 2 => -1
  | _, _ => 0

/-- Exact integer coordinates of the 8 3D `{3,4,4}` octahedral face normals `(+-1, +-1, +-1)`. -/
def oct8Normal (f : Fin 8) (μ : Fin 3) : ℤ :=
  match μ.val with
  | 0 => if f.val / 4 = 0 then 1 else -1
  | 1 => if (f.val / 2) % 2 = 0 then 1 else -1
  | _ => if f.val % 2 = 0 then 1 else -1

/-- 2D hexagonal `{6,3}` exact squared norm `4` for every neighbor vector. -/
-- [helper]
theorem hex6Vec_normSq (m : Fin 6) : (∑ μ : Fin 2, hex6Vec m μ ^ 2) = 4 := by
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  rw [suka_sum_fin2]
  fin_cases m <;> simp only [hex6Vec, ↓reduceIte, one_ne_zero] <;> nlinarith [hSq3]

/-- 2D hexagonal `{6,3}` exact 2nd-order `SO(2)` isotropy. -/
-- [helper]
theorem hex6Vec_moment2_poly (k : Fin 2 → ℝ) :
    (∑ m : Fin 6, (∑ μ : Fin 2, hex6Vec m μ * k μ) ^ 2) =
      12 * (k 0 ^ 2 + k 1 ^ 2) := by
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  rw [suka_sum_fin6]
  simp only [suka_sum_fin2, hex6Vec, ↓reduceIte, one_ne_zero]
  linear_combination (4 * k 1 ^ 2) * hSq3

/-- 2D hexagonal `{6,3}` exact 4th-order `SO(2)` isotropy (zero quartic defect). -/
-- [helper]
theorem hex6Vec_moment4_poly (k : Fin 2 → ℝ) :
    (∑ m : Fin 6, (∑ μ : Fin 2, hex6Vec m μ * k μ) ^ 4) =
      36 * (k 0 ^ 2 + k 1 ^ 2) ^ 2 := by
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hSq3_4 : Real.sqrt 3 ^ 4 = 9 := by
    calc
      Real.sqrt 3 ^ 4 = (Real.sqrt 3 ^ 2) ^ 2 := by ring
      _ = 3 ^ 2 := by rw [hSq3]
      _ = 9 := by norm_num
  rw [suka_sum_fin6]
  simp only [suka_sum_fin2, hex6Vec, ↓reduceIte, one_ne_zero]
  linear_combination (24 * k 0 ^ 2 * k 1 ^ 2) * hSq3 + (4 * k 1 ^ 4) * hSq3_4

/-- Every 3D `D_3` root has squared norm `2`. -/
-- [helper]
theorem d3Root_normSq : ∀ r : Fin 12, (∑ μ : Fin 3, d3Root r μ ^ 2) = 2 := by
  decide

/-- 3D `D_3` exact 2nd-order isotropic moment tensor `8 delta_{mu nu}`. -/
-- [helper]
theorem d3Root_moment2 :
    ∀ μ ν : Fin 3, (∑ r : Fin 12, d3Root r μ * d3Root r ν) = 8 * delta3 μ ν := by
  decide

/-- 3D `D_3` exact quartic moments: axial `8` versus `3 * cross = 12` (`8 != 12`). -/
-- [helper]
theorem d3Root_quartic_defect_exact :
    (∑ r : Fin 12, d3Root r 0 ^ 4) = 8 ∧
    (∑ r : Fin 12, d3Root r 0 ^ 2 * d3Root r 1 ^ 2) = 4 ∧
    (∑ r : Fin 12, d3Root r 0 ^ 4) ≠ 3 * (∑ r : Fin 12, d3Root r 0 ^ 2 * d3Root r 1 ^ 2) := by
  decide

/-- Exact 3D `D_3` quartic polynomial contraction displaying the nonzero `W(B_3)` harmonic defect. -/
-- [helper]
theorem d3Root_moment4_poly (k : Fin 3 → ℝ) :
    (∑ r : Fin 12, (∑ μ : Fin 3, (d3Root r μ : ℝ) * k μ) ^ 4) =
      12 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ^ 2 - 4 * (k 0 ^ 4 + k 1 ^ 4 + k 2 ^ 4) := by
  rw [suka_sum_fin12]
  simp only [suka_sum_fin3, d3Root]
  norm_num
  ring

/-- Every 3D `{3,4,4}` octahedral face normal has squared norm `3`. -/
-- [helper]
theorem oct8Normal_normSq : ∀ f : Fin 8, (∑ μ : Fin 3, oct8Normal f μ ^ 2) = 3 := by
  decide

/-- 3D `{3,4,4}` octahedral normals exact 2nd-order isotropic moment tensor `8 delta_{mu nu}`. -/
-- [helper]
theorem oct8Normal_moment2 :
    ∀ μ ν : Fin 3, (∑ f : Fin 8, oct8Normal f μ * oct8Normal f ν) = 8 * delta3 μ ν := by
  decide

/-- 3D `{3,4,4}` octahedral exact quartic moments: axial `8` versus `3 * cross = 24` (`8 != 24`). -/
-- [helper]
theorem oct8Normal_quartic_defect_exact :
    (∑ f : Fin 8, oct8Normal f 0 ^ 4) = 8 ∧
    (∑ f : Fin 8, oct8Normal f 0 ^ 2 * oct8Normal f 1 ^ 2) = 8 ∧
    (∑ f : Fin 8, oct8Normal f 0 ^ 4) ≠ 3 * (∑ f : Fin 8, oct8Normal f 0 ^ 2 * oct8Normal f 1 ^ 2) := by
  decide

/-- Exact 3D `{3,4,4}` octahedral quartic polynomial contraction displaying the nonzero defect. -/
-- [helper]
theorem oct8Normal_moment4_poly (k : Fin 3 → ℝ) :
    (∑ f : Fin 8, (∑ μ : Fin 3, (oct8Normal f μ : ℝ) * k μ) ^ 4) =
      24 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ^ 2 - 16 * (k 0 ^ 4 + k 1 ^ 4 + k 2 ^ 4) := by
  rw [suka_sum_fin8]
  simp only [suka_sum_fin3, oct8Normal]
  norm_num
  ring

/-- 4D `D_4` exact quartic axial and cross moments match `12 = 3 * 4 = 12` directly from
    `Vibe.Base.D4.root24`. -/
-- [helper]
theorem d4Root24_quartic_exact_match :
    (∑ r : Fin 24, root24 r 0 ^ 4) = 12 ∧
    (∑ r : Fin 24, root24 r 0 ^ 2 * root24 r 1 ^ 2) = 4 ∧
    (∑ r : Fin 24, root24 r 0 ^ 4) = 3 * (∑ r : Fin 24, root24 r 0 ^ 2 * root24 r 1 ^ 2) := by
  decide

/-- Exact 4D `D_4` quartic `SO(4)` isotropic polynomial contraction `12 |k|^4` (zero defect). -/
-- [helper]
theorem d4Root24_moment4_poly (k : Fin 4 → ℝ) :
    (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : ℝ) * k μ) ^ 4) =
      12 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2 + k 3 ^ 2) ^ 2 := by
  rw [root24_sum_dot_pow4 k, suka_sum_fin4]

/-- Unit axis vector `(1, 0, 0)` in `R^3`. -/
def unitAxis3 : Fin 3 → ℝ := fun μ => if μ = 0 then 1 else 0

/-- Unit body-diagonal vector `(1/sqrt 3, 1/sqrt 3, 1/sqrt 3)` in `R^3`. -/
noncomputable def unitDiag3 : Fin 3 → ℝ := fun _ => 1 / Real.sqrt 3

/-- Headline Theorem 1 (`thm_suka_d3_octahedral_fail_so3_isotropy_vs_d4_exact`):
    Unified 24-slot factorization across all six universes (`6*4 = 12*2 = 8*3 = 24*1 = 24`,
    `3^24 = 282429536481`), exact 4th-order `SO(2)` isotropy of 2D `{6,3}`, exact `O(a^2)` quartic
    `SO(3)` isotropy obstructions for BOTH 3D `D_3` (`8 != 12`, unit-sphere splitting `8/3`) AND
    3D `{3,4,4}` octahedral normals (`8 != 24`, unit-sphere splitting `32/3`), contrasted directly
    with exact 4th-order `SO(4)` isotropy restoration on 4D `D_4` (`12 = 12`, `sum (r . k)^4 = 12 |k|^4`). -/
theorem thm_suka_d3_octahedral_fail_so3_isotropy_vs_d4_exact :
    (6 * 4 = 24 ∧ 12 * 2 = 24 ∧ 8 * 3 = 24 ∧ 24 * 1 = 24 ∧ (3 : ℕ) ^ 24 = 282429536481) ∧
    (∀ k : Fin 2 → ℝ,
      (∑ m : Fin 6, (∑ μ : Fin 2, hex6Vec m μ * k μ) ^ 4) = 36 * (k 0 ^ 2 + k 1 ^ 2) ^ 2) ∧
    ((∑ r : Fin 12, d3Root r 0 ^ 4) = 8 ∧
     3 * (∑ r : Fin 12, d3Root r 0 ^ 2 * d3Root r 1 ^ 2) = 12 ∧
     (∑ r : Fin 12, d3Root r 0 ^ 4) ≠ 3 * (∑ r : Fin 12, d3Root r 0 ^ 2 * d3Root r 1 ^ 2) ∧
     (∀ k : Fin 3 → ℝ,
       (∑ r : Fin 12, (∑ μ : Fin 3, (d3Root r μ : ℝ) * k μ) ^ 4) =
         12 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ^ 2 - 4 * (k 0 ^ 4 + k 1 ^ 4 + k 2 ^ 4)) ∧
     (∑ r : Fin 12, (∑ μ : Fin 3, (d3Root r μ : ℝ) * unitDiag3 μ) ^ 4) -
       (∑ r : Fin 12, (∑ μ : Fin 3, (d3Root r μ : ℝ) * unitAxis3 μ) ^ 4) = 8 / 3) ∧
    ((∑ f : Fin 8, oct8Normal f 0 ^ 4) = 8 ∧
     3 * (∑ f : Fin 8, oct8Normal f 0 ^ 2 * oct8Normal f 1 ^ 2) = 24 ∧
     (∑ f : Fin 8, oct8Normal f 0 ^ 4) ≠ 3 * (∑ f : Fin 8, oct8Normal f 0 ^ 2 * oct8Normal f 1 ^ 2) ∧
     (∀ k : Fin 3 → ℝ,
       (∑ f : Fin 8, (∑ μ : Fin 3, (oct8Normal f μ : ℝ) * k μ) ^ 4) =
         24 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ^ 2 - 16 * (k 0 ^ 4 + k 1 ^ 4 + k 2 ^ 4)) ∧
     (∑ f : Fin 8, (∑ μ : Fin 3, (oct8Normal f μ : ℝ) * unitDiag3 μ) ^ 4) -
       (∑ f : Fin 8, (∑ μ : Fin 3, (oct8Normal f μ : ℝ) * unitAxis3 μ) ^ 4) = 32 / 3) ∧
    ((∑ r : Fin 24, root24 r 0 ^ 4) = 12 ∧
     3 * (∑ r : Fin 24, root24 r 0 ^ 2 * root24 r 1 ^ 2) = 12 ∧
     ∀ k : Fin 4 → ℝ,
       (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : ℝ) * k μ) ^ 4) =
         12 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2 + k 3 ^ 2) ^ 2) := by
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hInvSq : (1 / Real.sqrt 3) ^ 2 = (1 / 3 : ℝ) := by
    rw [div_pow, one_pow, hSq3]
  have hInv4 : (1 / Real.sqrt 3) ^ 4 = (1 / 9 : ℝ) := by
    calc
      (1 / Real.sqrt 3) ^ 4 = ((1 / Real.sqrt 3) ^ 2) ^ 2 := by ring
      _ = (1 / 3 : ℝ) ^ 2 := by rw [hInvSq]
      _ = 1 / 9 := by norm_num
  have hD3Split :
      (∑ r : Fin 12, (∑ μ : Fin 3, (d3Root r μ : ℝ) * unitDiag3 μ) ^ 4) -
        (∑ r : Fin 12, (∑ μ : Fin 3, (d3Root r μ : ℝ) * unitAxis3 μ) ^ 4) = 8 / 3 := by
    rw [d3Root_moment4_poly unitDiag3, d3Root_moment4_poly unitAxis3]
    simp only [unitDiag3, unitAxis3]
    rw [hInvSq, hInv4]
    norm_num
  have hOctSplit :
      (∑ f : Fin 8, (∑ μ : Fin 3, (oct8Normal f μ : ℝ) * unitDiag3 μ) ^ 4) -
        (∑ f : Fin 8, (∑ μ : Fin 3, (oct8Normal f μ : ℝ) * unitAxis3 μ) ^ 4) = 32 / 3 := by
    rw [oct8Normal_moment4_poly unitDiag3, oct8Normal_moment4_poly unitAxis3]
    simp only [unitDiag3, unitAxis3]
    rw [hInvSq, hInv4]
    norm_num
  refine ⟨by decide, hex6Vec_moment4_poly, ?_, ?_, ?_⟩
  · refine ⟨d3Root_quartic_defect_exact.1, by decide, d3Root_quartic_defect_exact.2.2,
      d3Root_moment4_poly, hD3Split⟩
  · refine ⟨oct8Normal_quartic_defect_exact.1, by decide, oct8Normal_quartic_defect_exact.2.2,
      oct8Normal_moment4_poly, hOctSplit⟩
  · refine ⟨d4Root24_quartic_exact_match.1, by decide, d4Root24_moment4_poly⟩

/-! ## Section 2: Discrete Kaluza-Klein `24 = 8 x 3` Channel Folding & `2T / Q_8 = Z_3` Fiber -/

/-- Order-3 Hurwitz quaternion unit `omega = (-1 + i + j + k) / 2` in `Quat2`. -/
def omega2T : Quat2 :=
  ⟨-1, 1, 1, 1⟩

/-- Exact powers `omega^c` for `c : Fin 3` in `Quat2`. -/
def omegaPow (c : Fin 3) : Quat2 :=
  match c.val with
  | 0 => quat2One
  | 1 => omega2T
  | _ => quat2Conj omega2T

/-- The 8 elements of `Q_8 = {+-1, +-i, +-j, +-k}` inside `hurwitz2T`. -/
def q8Elem (f : Fin 8) : Quat2 :=
  hurwitz2T ⟨f.val, by omega⟩

/-- Exact `2T` coset decomposition `kkCosetElem f c = omega^c * q_f` realizing `2T = Q_8 u w Q_8 u w^2 Q_8`. -/
def kkCosetElem (f : Fin 8) (c : Fin 3) : Quat2 :=
  quat2Mul (omegaPow c) (q8Elem f)

/-- Exact `2T -> Z_3` quotient homomorphism assigning each Hurwitz unit its `Q_8`-coset index:
    `0` for `Q_8`, `1` for `omega Q_8` (`a*b*c*d = -1`), `2` for `omega^2 Q_8` (`a*b*c*d = +1`). -/
def cosetOf2T (g : Fin 24) : Fin 3 :=
  let q := hurwitz2T g
  if q.a % 2 = 0 then ⟨0, by decide⟩
  else if q.a * q.b * q.c * q.d = -1 then ⟨1, by decide⟩
  else ⟨2, by decide⟩

/-- Explicit index bijection `kkPack : Fin 8 x Fin 3 -> Fin 24` locating `omega^c * q_f` in `hurwitz2T`. -/
def kkPack (p : Fin 8 × Fin 3) : Fin 24 :=
  let target := kkCosetElem p.1 p.2
  match (List.finRange 24).find? (fun i => decide (hurwitz2T i = target)) with
  | some i => i
  | none => ⟨0, by decide⟩

/-- Explicit inverse bijection `kkUnpack : Fin 24 -> Fin 8 x Fin 3`. -/
def kkUnpack (g : Fin 24) : Fin 8 × Fin 3 :=
  let c := cosetOf2T g
  let q := quat2Mul (omegaPow (-c)) (hurwitz2T g)
  let f :=
    match (List.finRange 8).find? (fun j => decide (q8Elem j = q)) with
    | some j => j
    | none => ⟨0, by decide⟩
  (f, c)

/-- Exact `2T` group multiplication index table on `Fin 24` inherited from `quat2Mul`. -/
def mul2TIdx (x y : Fin 24) : Fin 24 :=
  let prod := quat2Mul (hurwitz2T x) (hurwitz2T y)
  match (List.finRange 24).find? (fun i => decide (hurwitz2T i = prod)) with
  | some i => i
  | none => ⟨0, by decide⟩

/-- `omega2T` has exact order `3` in `2T`. -/
-- [helper]
theorem omega2T_order3 :
    isHurwitz2T omega2T = true ∧
    quat2Mul omega2T omega2T = quat2Conj omega2T ∧
    quat2Mul (quat2Mul omega2T omega2T) omega2T = quat2One := by
  decide

/-- `Q_8` is closed under multiplication, inversion, and conjugation by all 24 elements of `2T`
    (proving `Q_8` is a normal subgroup of `2T`). -/
-- [helper]
theorem q8_normal_in_2T :
    (∀ f g : Fin 8, ∃ h : Fin 8, quat2Mul (q8Elem f) (q8Elem g) = q8Elem h) ∧
    (∀ g : Fin 24, ∀ f : Fin 8, ∃ f' : Fin 8,
      quat2Mul (quat2Mul (hurwitz2T g) (q8Elem f)) (quat2Conj (hurwitz2T g)) = q8Elem f') := by
  decide

/-- Exact `24 = 8 x 3` bijection and quotient group homomorphism `2T / Q_8 = Z_3`. -/
-- [helper]
theorem kk_coset_bijection_and_hom :
    (∀ p : Fin 8 × Fin 3, hurwitz2T (kkPack p) = kkCosetElem p.1 p.2) ∧
    (∀ p : Fin 8 × Fin 3, kkUnpack (kkPack p) = p) ∧
    (∀ g : Fin 24, kkPack (kkUnpack g) = g) ∧
    (∀ x y : Fin 24, hurwitz2T (mul2TIdx x y) = quat2Mul (hurwitz2T x) (hurwitz2T y)) ∧
    (∀ x y : Fin 24, cosetOf2T (mul2TIdx x y) = cosetOf2T x + cosetOf2T y) ∧
    (∀ g : Fin 24, cosetOf2T g = 0 ↔ g.val < 8) := by
  decide

/-- Exact `O^+(3, 1, Z)` Lorentz face normals `n_f = (1, +-1, +-1, +-1)` for `{3,4,4}`. -/
def octLorentzNormal (f : Fin 8) (μ : Fin 4) : ℤ :=
  match μ.val with
  | 0 => 1
  | 1 => oct8Normal f 0
  | 2 => oct8Normal f 1
  | _ => oct8Normal f 2

/-- Minkowski inner product `⟨u, v⟩_J = -u_0 v_0 + u_1 v_1 + u_2 v_2 + u_3 v_3` on `Z^4`. -/
def minkDot4 (u v : Fin 4 → ℤ) : ℤ :=
  -(u 0 * v 0) + u 1 * v 1 + u 2 * v 2 + u 3 * v 3

/-- Exact integer facet reflection `R_f(v) = v - ⟨v, n_f⟩_J n_f` in `O^+(3, 1, Z)` for `{3,4,4}`. -/
def octReflectMat (f : Fin 8) : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of fun i j =>
    (if i = j then 1 else 0) - octLorentzNormal f i * (if j = 0 then -octLorentzNormal f j else octLorentzNormal f j)

/-- Minkowski metric matrix `J = diag(-1, 1, 1, 1)` on `Fin 4`. -/
def minkMetric4 : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of fun i j => if i = j then (if i = 0 then -1 else 1) else 0

/-- Adjacency predicate of the octahedral commutation graph `Q_3`: `⟨n_f, n_g⟩_J = 0`. -/
def octAdj (f g : Fin 8) : Bool :=
  decide (minkDot4 (octLorentzNormal f) (octLorentzNormal g) = 0)

/-- Exact `O^+(3, 1, Z)` Lorentz geometry and `Q_3` right-angled Coxeter relations of `{3,4,4}`. -/
-- [helper]
theorem oct_lorentz_racg_exact :
    (∀ f : Fin 8, minkDot4 (octLorentzNormal f) (octLorentzNormal f) = 2) ∧
    (∀ f : Fin 8, (∑ g : Fin 8, if octAdj f g then (1 : ℕ) else 0) = 3) ∧
    (∀ f : Fin 8, octReflectMat f * octReflectMat f = 1) ∧
    (∀ f : Fin 8, (octReflectMat f)ᵀ * minkMetric4 * octReflectMat f = minkMetric4) ∧
    (∀ f g : Fin 8, octAdj f g = true → octReflectMat f * octReflectMat g = octReflectMat g * octReflectMat f) := by
  decide

/-- Channel-folded `{3,4,4}` state over a finite vertex set `V`: `8` octahedral faces x `3` fiber channels. -/
abbrev FoldedState (V : Type*) := V → Fin 8 → Fin 3 → ℤ

/-- Propagation operator `P` exchanging `(v, f, c)` with `(nbr(v, f), c)` across shared faces. -/
def kkProp {V : Type*} (nbr : V × Fin 8 → V × Fin 8) (S : FoldedState V) : FoldedState V :=
  fun v f c =>
    let p := nbr (v, f)
    S p.1 p.2 c

/-- Cyclic `Z_3` fiber shift `(T_omega S) v f c = S v f (c + 1)` generated by left multiplication by `omega`. -/
def z3Shift {V : Type*} (S : FoldedState V) : FoldedState V :=
  fun v f c => S v f (c + 1)

/-- Charge conjugation / negation `(-S) v f c = -(S v f c)`. -/
def cptNeg {V : Type*} (S : FoldedState V) : FoldedState V :=
  fun v f c => -(S v f c)

/-- Total net valence `Q(S) = sum_{v, f, c} S v f c`. -/
def totalValence {V : Type*} [Fintype V] (S : FoldedState V) : ℤ :=
  ∑ v : V, ∑ f : Fin 8, ∑ c : Fin 3, S v f c

/-- Total `V_1` activity `sum_{v, f, c} |S v f c|`. -/
def totalActivity {V : Type*} [Fintype V] (S : FoldedState V) : ℤ :=
  ∑ v : V, ∑ f : Fin 8, ∑ c : Fin 3, |S v f c|

/-- Total `l^2` squared norm `sum_{v, f, c} (S v f c)^2`. -/
def totalNormSq {V : Type*} [Fintype V] (S : FoldedState V) : ℤ :=
  ∑ v : V, ∑ f : Fin 8, ∑ c : Fin 3, (S v f c) ^ 2

/-- Opposite octahedral face involution `f -> 7 - f` (negating all three signs `(+-1, +-1, +-1)`). -/
def octOpp (f : Fin 8) : Fin 8 :=
  ⟨7 - f.val, by omega⟩

/-- Face-dependent `Z_3` holonomy shift: `+1` on the 4 even-parity tetrahedral faces and `+2`
    on the 4 odd-parity tetrahedral faces. -/
def octFiberHolonomy (f : Fin 8) : Fin 3 :=
  if (f.val / 4 + (f.val / 2) % 2 + f.val % 2) % 2 = 0 then ⟨1, by decide⟩ else ⟨2, by decide⟩

/-- Concrete non-trivial `Z_3`-equivariant channel-mixing local reversible collision `C_hol` on `8 x 3` slots. -/
def kkHolonomyCollision (s : Fin 8 → Fin 3 → ℤ) : Fin 8 → Fin 3 → ℤ :=
  fun f c => s (octOpp f) (c + octFiberHolonomy f)

/-- Exact inverse of `kkHolonomyCollision`. -/
def kkHolonomyCollisionInv (s : Fin 8 → Fin 3 → ℤ) : Fin 8 → Fin 3 → ℤ :=
  fun f c => s (octOpp f) (c - octFiberHolonomy (octOpp f))

/-- Pointwise lifting of a local 24-slot collision to all cells `v : V`. -/
def liftLocal {V : Type*} (C_loc : (Fin 8 → Fin 3 → ℤ) → (Fin 8 → Fin 3 → ℤ))
    (S : FoldedState V) : FoldedState V :=
  fun v => C_loc (S v)

private theorem octOpp_invol : ∀ f : Fin 8, octOpp (octOpp f) = f := by
  decide

private theorem kkHolonomyCollision_left_inv (s : Fin 8 → Fin 3 → ℤ) :
    kkHolonomyCollisionInv (kkHolonomyCollision s) = s := by
  funext f c
  simp only [kkHolonomyCollisionInv, kkHolonomyCollision, octOpp_invol]
  have hSub : c - octFiberHolonomy (octOpp f) + octFiberHolonomy (octOpp f) = c :=
    sub_add_cancel c (octFiberHolonomy (octOpp f))
  rw [hSub]

private theorem kkHolonomyCollision_right_inv (s : Fin 8 → Fin 3 → ℤ) :
    kkHolonomyCollision (kkHolonomyCollisionInv s) = s := by
  funext f c
  simp only [kkHolonomyCollisionInv, kkHolonomyCollision, octOpp_invol]
  have hAdd : c + octFiberHolonomy f - octFiberHolonomy f = c :=
    add_sub_cancel_right c (octFiberHolonomy f)
  rw [hAdd]

private theorem sum_fin3_shift (a : Fin 3) (g : Fin 3 → ℤ) :
    (∑ c : Fin 3, g (c + a)) = ∑ c : Fin 3, g c := by
  have h00 : (0 : Fin 3) + 0 = 0 := by decide
  have h10 : (1 : Fin 3) + 0 = 1 := by decide
  have h20 : (2 : Fin 3) + 0 = 2 := by decide
  have h01 : (0 : Fin 3) + 1 = 1 := by decide
  have h11 : (1 : Fin 3) + 1 = 2 := by decide
  have h21 : (2 : Fin 3) + 1 = 0 := by decide
  have h02 : (0 : Fin 3) + 2 = 2 := by decide
  have h12 : (1 : Fin 3) + 2 = 0 := by decide
  have h22 : (2 : Fin 3) + 2 = 1 := by decide
  rw [suka_sum_fin3, suka_sum_fin3]
  fin_cases a
  · change g ((0 : Fin 3) + 0) + g ((1 : Fin 3) + 0) + g ((2 : Fin 3) + 0) = g 0 + g 1 + g 2
    rw [h00, h10, h20]
  · change g ((0 : Fin 3) + 1) + g ((1 : Fin 3) + 1) + g ((2 : Fin 3) + 1) = g 0 + g 1 + g 2
    rw [h01, h11, h21]; ring
  · change g ((0 : Fin 3) + 2) + g ((1 : Fin 3) + 2) + g ((2 : Fin 3) + 2) = g 0 + g 1 + g 2
    rw [h02, h12, h22]; ring

private theorem sum_fin8_octOpp (g : Fin 8 → ℤ) :
    (∑ f : Fin 8, g (octOpp f)) = ∑ f : Fin 8, g f := by
  rw [suka_sum_fin8, suka_sum_fin8]
  have h0 : octOpp 0 = 7 := by decide
  have h1 : octOpp 1 = 6 := by decide
  have h2 : octOpp 2 = 5 := by decide
  have h3 : octOpp 3 = 4 := by decide
  have h4 : octOpp 4 = 3 := by decide
  have h5 : octOpp 5 = 2 := by decide
  have h6 : octOpp 6 = 1 := by decide
  have h7 : octOpp 7 = 0 := by decide
  rw [h0, h1, h2, h3, h4, h5, h6, h7]
  ring

private theorem kkHolonomyCollision_sum_preserve (ϕ : ℤ → ℤ) (s : Fin 8 → Fin 3 → ℤ) :
    (∑ f : Fin 8, ∑ c : Fin 3, ϕ (kkHolonomyCollision s f c)) =
      ∑ f : Fin 8, ∑ c : Fin 3, ϕ (s f c) := by
  have hInner : ∀ f : Fin 8,
      (∑ c : Fin 3, ϕ (s (octOpp f) (c + octFiberHolonomy f))) =
        ∑ c : Fin 3, ϕ (s (octOpp f) c) :=
    fun f => sum_fin3_shift (octFiberHolonomy f) (fun c => ϕ (s (octOpp f) c))
  simp only [kkHolonomyCollision, hInner]
  exact sum_fin8_octOpp (fun f => ∑ c : Fin 3, ϕ (s f c))

private theorem kkProp_sum_preserve {V : Type*} [Fintype V] [DecidableEq V]
    (nbr : V × Fin 8 → V × Fin 8) (hInvol : ∀ p, nbr (nbr p) = p)
    (ϕ : ℤ → ℤ) (S : FoldedState V) :
    (∑ v : V, ∑ f : Fin 8, ∑ c : Fin 3, ϕ (kkProp nbr S v f c)) =
      ∑ v : V, ∑ f : Fin 8, ∑ c : Fin 3, ϕ (S v f c) := by
  have hL : (∑ v : V, ∑ f : Fin 8, ∑ c : Fin 3, ϕ (kkProp nbr S v f c)) =
      ∑ p : V × Fin 8, ∑ c : Fin 3, ϕ (S (nbr p).1 (nbr p).2 c) := by
    rw [Fintype.sum_prod_type]
    rfl
  have hR : (∑ v : V, ∑ f : Fin 8, ∑ c : Fin 3, ϕ (S v f c)) =
      ∑ p : V × Fin 8, ∑ c : Fin 3, ϕ (S p.1 p.2 c) := by
    rw [Fintype.sum_prod_type]
  rw [hL, hR]
  exact Fintype.sum_equiv (Equiv.ofBijective nbr
    ⟨fun a b h => by have := congrArg nbr h; rwa [hInvol, hInvol] at this,
     fun b => ⟨nbr b, hInvol b⟩⟩)
    (fun p => ∑ c : Fin 3, ϕ (S (nbr p).1 (nbr p).2 c))
    (fun p => ∑ c : Fin 3, ϕ (S p.1 p.2 c))
    (fun _ => rfl)

/-- Headline Theorem 2 (`thm_suka_kk_channel_folding_unitarity_and_z3_fiber`):
    Exact discrete Kaluza-Klein decomposition `2T = Q_8 u omega Q_8 u omega^2 Q_8` (`2T / Q_8 = Z_3`),
    exact `O^+(3, 1, Z)` Lorentz reflection geometry for `{3,4,4}`, and exact reversibility
    `U^{-1} = C^{-1} o P`, `Q` conservation, `V_1` conservation, `l^2` unitarity, `CPT` covariance,
    and `Z_3` cyclic flavor fiber symmetry for channel-folded `{3,4,4}` dynamics `U = P o C_hol`. -/
theorem thm_suka_kk_channel_folding_unitarity_and_z3_fiber :
    (isHurwitz2T omega2T = true ∧
     quat2Mul (quat2Mul omega2T omega2T) omega2T = quat2One ∧
     (∀ g : Fin 24, ∀ f : Fin 8, ∃ f' : Fin 8,
       quat2Mul (quat2Mul (hurwitz2T g) (q8Elem f)) (quat2Conj (hurwitz2T g)) = q8Elem f')) ∧
    ((∀ p : Fin 8 × Fin 3, hurwitz2T (kkPack p) = kkCosetElem p.1 p.2) ∧
     (∀ p : Fin 8 × Fin 3, kkUnpack (kkPack p) = p) ∧
     (∀ g : Fin 24, kkPack (kkUnpack g) = g) ∧
     (∀ x y : Fin 24, cosetOf2T (mul2TIdx x y) = cosetOf2T x + cosetOf2T y) ∧
     (∀ g : Fin 24, cosetOf2T g = 0 ↔ g.val < 8)) ∧
    ((∀ f : Fin 8, minkDot4 (octLorentzNormal f) (octLorentzNormal f) = 2) ∧
     (∀ f : Fin 8, octReflectMat f * octReflectMat f = 1) ∧
     (∀ f : Fin 8, (octReflectMat f)ᵀ * minkMetric4 * octReflectMat f = minkMetric4) ∧
     (∀ f g : Fin 8, octAdj f g = true →
       octReflectMat f * octReflectMat g = octReflectMat g * octReflectMat f)) ∧
    (∀ (V : Type) [Fintype V] [DecidableEq V]
      (nbr : V × Fin 8 → V × Fin 8), (∀ p, nbr (nbr p) = p) →
      let U : FoldedState V → FoldedState V := fun S => kkProp nbr (liftLocal kkHolonomyCollision S)
      let Uinv : FoldedState V → FoldedState V := fun S => liftLocal kkHolonomyCollisionInv (kkProp nbr S)
      ∀ S : FoldedState V,
        Uinv (U S) = S ∧
        U (Uinv S) = S ∧
        totalValence (U S) = totalValence S ∧
        totalActivity (U S) = totalActivity S ∧
        totalNormSq (U S) = totalNormSq S ∧
        U (cptNeg S) = cptNeg (U S) ∧
        U (z3Shift S) = z3Shift (U S)) := by
  refine ⟨⟨omega2T_order3.1, omega2T_order3.2.2, q8_normal_in_2T.2⟩,
    ⟨kk_coset_bijection_and_hom.1, kk_coset_bijection_and_hom.2.1,
     kk_coset_bijection_and_hom.2.2.1, kk_coset_bijection_and_hom.2.2.2.2.1,
     kk_coset_bijection_and_hom.2.2.2.2.2⟩,
    ⟨oct_lorentz_racg_exact.1, oct_lorentz_racg_exact.2.2.1,
     oct_lorentz_racg_exact.2.2.2.1, oct_lorentz_racg_exact.2.2.2.2⟩, ?_⟩
  intro V _ _ nbr hInvol U Uinv S
  have hPropInvol : ∀ T : FoldedState V, kkProp nbr (kkProp nbr T) = T := by
    intro T; funext v f c
    simp only [kkProp]
    have hEq := hInvol (v, f)
    rw [Prod.ext_iff] at hEq
    rw [hEq.1, hEq.2]
  have hLeft : Uinv (U S) = S := by
    simp only [Uinv, U, hPropInvol]
    funext v f c
    change kkHolonomyCollisionInv (kkHolonomyCollision (S v)) f c = S v f c
    rw [kkHolonomyCollision_left_inv]
  have hRight : U (Uinv S) = S := by
    simp only [Uinv, U]
    have hLoc : liftLocal kkHolonomyCollision (liftLocal kkHolonomyCollisionInv (kkProp nbr S)) =
        kkProp nbr S := by
      funext v f c
      change kkHolonomyCollision (kkHolonomyCollisionInv (kkProp nbr S v)) f c = kkProp nbr S v f c
      rw [kkHolonomyCollision_right_inv]
    rw [hLoc, hPropInvol]
  have hQ : totalValence (U S) = totalValence S := by
    unfold totalValence
    calc
      (∑ v : V, ∑ f : Fin 8, ∑ c : Fin 3, U S v f c)
          = ∑ v : V, ∑ f : Fin 8, ∑ c : Fin 3, id (kkProp nbr (liftLocal kkHolonomyCollision S) v f c) := rfl
      _ = ∑ v : V, ∑ f : Fin 8, ∑ c : Fin 3, id (liftLocal kkHolonomyCollision S v f c) :=
        kkProp_sum_preserve nbr hInvol id (liftLocal kkHolonomyCollision S)
      _ = ∑ v : V, ∑ f : Fin 8, ∑ c : Fin 3, S v f c :=
        Finset.sum_congr rfl fun v _ => kkHolonomyCollision_sum_preserve id (S v)
  have hV1 : totalActivity (U S) = totalActivity S := by
    unfold totalActivity
    rw [kkProp_sum_preserve nbr hInvol abs]
    refine Finset.sum_congr rfl fun v _ => ?_
    exact kkHolonomyCollision_sum_preserve abs (S v)
  have hL2 : totalNormSq (U S) = totalNormSq S := by
    unfold totalNormSq
    rw [kkProp_sum_preserve nbr hInvol (fun x => x ^ 2)]
    refine Finset.sum_congr rfl fun v _ => ?_
    exact kkHolonomyCollision_sum_preserve (fun x => x ^ 2) (S v)
  have hCPT : U (cptNeg S) = cptNeg (U S) := by
    funext v f c
    rfl
  have hZ3 : U (z3Shift S) = z3Shift (U S) := by
    funext v f c
    simp only [U, kkProp, liftLocal, kkHolonomyCollision, z3Shift]
    have hComm : c + octFiberHolonomy (nbr (v, f)).2 + 1 =
        c + 1 + octFiberHolonomy (nbr (v, f)).2 := by
      rw [add_assoc, add_comm (octFiberHolonomy (nbr (v, f)).2) 1, ← add_assoc]
    rw [hComm]
  exact ⟨hLeft, hRight, hQ, hV1, hL2, hCPT, hZ3⟩

/-! ## Section 3: Six-Universe Curvature, Spectral Gap & Open-Sink QEC Separation -/

/-- Closed-form coordination shell sequence of 2D Euclidean hexagonal `{6,3}`: `1, 6, 12, 18, ...`. -/
def shellE2 : ℕ → ℕ
  | 0 => 1
  | n + 1 => 6 * (n + 1)

/-- Closed-form coordination shell sequence of 3D Euclidean `D_3` (FCC): `1, 12, 42, 92, 162, ...`. -/
def shellE3 : ℕ → ℕ
  | 0 => 1
  | n + 1 => 10 * (n + 1) ^ 2 + 2

/-- Closed-form coordination shell sequence of 4D Euclidean `D_4` (`{3,4,3,3}`): `1, 24, 144, 456, 1056, ...`. -/
def shellE4 : ℕ → ℕ
  | 0 => 1
  | n + 1 => 16 * (n + 1) ^ 3 + 8 * (n + 1)

/-- Closed-form RACG shell recurrence of 2D hyperbolic `{6,4}` (`W(C_6)`):
    `1, 6, 24, 90, 336, ...` with `a_{n+2} = 4 a_{n+1} - a_n` (`n >= 1`). -/
def shellH2 : ℕ → ℕ
  | 0 => 1
  | 1 => 6
  | 2 => 24
  | n + 3 => 4 * shellH2 (n + 2) - shellH2 (n + 1)

/-- Closed-form RACG shell recurrence of 3D hyperbolic `{3,4,4}` (`W(Q_3)`):
    `1, 8, 44, 224, 1124, ...` with `a_{n+2} = 6 a_{n+1} - 5 a_n` (`n >= 1`). -/
def shellH3 : ℕ → ℕ
  | 0 => 1
  | 1 => 8
  | 2 => 44
  | n + 3 => 6 * shellH3 (n + 2) - 5 * shellH3 (n + 1)

/-- Exact growth rate of `{6,4}`: `lambda_{6,4} = 2 + sqrt 3`. -/
noncomputable def lambdaH2 : ℝ := 2 + Real.sqrt 3

/-- Exact `shellH2` monotonicity, `>= 3` step lower bound, and `3.73` asymptotic step bound. -/
-- [helper]
theorem shellH2_exponential_growth :
    (shellH2 0 = 1 ∧ shellH2 1 = 6 ∧ shellH2 2 = 24 ∧ shellH2 3 = 90) ∧
    (∀ n : ℕ, 373 * shellH2 (n + 1) ≤ 100 * shellH2 (n + 2) ∧
              100 * shellH2 (n + 2) ≤ 400 * shellH2 (n + 1)) ∧
    (∀ n : ℕ, shellH2 n ≥ 3 ^ n) := by
  have hStep : ∀ n : ℕ,
      373 * shellH2 (n + 1) ≤ 100 * shellH2 (n + 2) ∧
      100 * shellH2 (n + 2) ≤ 400 * shellH2 (n + 1) := by
    intro n
    induction n with
    | zero => decide
    | succ k ih =>
      obtain ⟨hL, hU⟩ := ih
      change 373 * shellH2 (k + 2) ≤ 100 * (4 * shellH2 (k + 2) - shellH2 (k + 1)) ∧
             100 * (4 * shellH2 (k + 2) - shellH2 (k + 1)) ≤ 400 * shellH2 (k + 2)
      omega
  have hPow : ∀ n : ℕ, shellH2 n ≥ 3 ^ n := by
    intro n
    induction n with
    | zero => decide
    | succ k ih =>
      cases k with
      | zero => decide
      | succ m =>
        have hS := (hStep m).1
        change shellH2 (m + 2) ≥ 3 ^ (m + 2)
        have hP : 3 ^ (m + 2) = 3 * 3 ^ (m + 1) := by ring
        rw [hP]
        omega
  exact ⟨by decide, hStep, hPow⟩

/-- Exact closed form `shellH3 (n + 1) = 9 * 5^n - 1` and `shellH3 n >= 5^n` for `{3,4,4}`. -/
-- [helper]
theorem shellH3_exact_closed_form :
    (shellH3 0 = 1 ∧ shellH3 1 = 8 ∧ shellH3 2 = 44 ∧ shellH3 3 = 224) ∧
    (∀ n : ℕ, shellH3 (n + 1) = 9 * 5 ^ n - 1) ∧
    (∀ n : ℕ, shellH3 n ≥ 5 ^ n) := by
  have hPair : ∀ n : ℕ,
      shellH3 (n + 1) = 9 * 5 ^ n - 1 ∧
      shellH3 (n + 2) = 9 * 5 ^ (n + 1) - 1 := by
    intro n
    induction n with
    | zero => decide
    | succ k ih =>
      refine ⟨ih.2, ?_⟩
      change 6 * shellH3 (k + 2) - 5 * shellH3 (k + 1) = 9 * 5 ^ (k + 2) - 1
      rw [ih.1, ih.2]
      have h5k : 1 ≤ 5 ^ k := Nat.one_le_pow k 5 (by decide)
      have hP1 : 5 ^ (k + 1) = 5 * 5 ^ k := by ring
      have hP2 : 5 ^ (k + 2) = 25 * 5 ^ k := by ring
      rw [hP1, hP2]
      omega
  have hClosed : ∀ n : ℕ, shellH3 (n + 1) = 9 * 5 ^ n - 1 := fun n => (hPair n).1
  have hGe : ∀ n : ℕ, shellH3 n ≥ 5 ^ n := by
    intro n
    cases n with
    | zero => decide
    | succ k =>
      rw [hClosed k]
      have h5k : 1 ≤ 5 ^ k := Nat.one_le_pow k 5 (by decide)
      have hP : 5 ^ (k + 1) = 5 * 5 ^ k := by ring
      rw [hP]
      omega
  exact ⟨by decide, hClosed, hGe⟩

/-- Exact characteristic equation and strict ordering of the three hyperbolic growth bases
    `1 < 2 + sqrt 3 < 5 < 18`. -/
-- [helper]
theorem hyperbolic_growth_base_hierarchy :
    lambdaH2 ^ 2 - 4 * lambdaH2 + 1 = 0 ∧
    (1 : ℝ) < lambdaH2 ∧ lambdaH2 < 5 ∧ (5 : ℝ) < 18 := by
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hSqrtPos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrtLt2 : Real.sqrt 3 < 2 := by
    nlinarith [hSq3, hSqrtPos]
  refine ⟨?_, ?_, ?_, by norm_num⟩
  · unfold lambdaH2
    nlinarith [hSq3]
  · unfold lambdaH2
    linarith
  · unfold lambdaH2
    linarith

/-- Exact shell domination: for every radius `n >= 2`, each hyperbolic geometry strictly dominates
    its flat Euclidean twin (`shellE2 < shellH2`, `shellE3 < shellH3`, `shellE4 < ballShell`). -/
-- [helper]
theorem hyperbolic_dominates_euclidean_shells :
    (∀ n : ℕ, n ≥ 2 → shellE2 n < shellH2 n) ∧
    (∀ n : ℕ, n ≥ 2 → shellE3 n < shellH3 n) ∧
    (∀ n : ℕ, n ≥ 2 → shellE4 n < Vibe.ballShell n) := by
  have hH2Ge : ∀ k : ℕ, shellH2 (k + 2) ≥ 24 * 3 ^ k := by
    intro k
    induction k with
    | zero => decide
    | succ m ih =>
      have hStep' : 373 * shellH2 (m + 2) ≤ 100 * shellH2 (m + 3) :=
        (shellH2_exponential_growth.2.1 (m + 1)).1
      have hP : 24 * 3 ^ (m + 1) = 3 * (24 * 3 ^ m) := by ring
      change shellH2 (m + 3) ≥ 24 * 3 ^ (m + 1)
      rw [hP]
      omega
  have hE2Bound : ∀ k : ℕ, 6 * (k + 2) < 24 * 3 ^ k := by
    intro k
    induction k with
    | zero => decide
    | succ m ih =>
      have hP : 24 * 3 ^ (m + 1) = 3 * (24 * 3 ^ m) := by ring
      rw [hP]
      omega
  have h2 : ∀ k : ℕ, shellE2 (k + 2) < shellH2 (k + 2) := by
    intro k
    have hGe := hH2Ge k
    have hCmp := hE2Bound k
    change 6 * (k + 2) < shellH2 (k + 2)
    omega
  have hE3Bound : ∀ k : ℕ, 10 * (k + 2) ^ 2 + 2 < 9 * 5 ^ (k + 1) - 1 := by
    intro k
    induction k with
    | zero => decide
    | succ m ih =>
      have hP : 5 ^ (m + 2) = 5 * 5 ^ (m + 1) := by ring
      have hSq : (m + 3) ^ 2 = (m + 2) ^ 2 + 2 * m + 5 := by ring
      have hM : 2 * m + 5 ≤ 3 * (m + 2) ^ 2 := by nlinarith
      have h5Pos : 1 ≤ 5 ^ (m + 1) := Nat.one_le_pow (m + 1) 5 (by decide)
      change 10 * (m + 3) ^ 2 + 2 < 9 * 5 ^ (m + 2) - 1
      rw [hP, hSq]
      omega
  have h3 : ∀ k : ℕ, shellE3 (k + 2) < shellH3 (k + 2) := by
    intro k
    have hClosed : shellH3 (k + 2) = 9 * 5 ^ (k + 1) - 1 := shellH3_exact_closed_form.2.1 (k + 1)
    have h5 := hE3Bound k
    change 10 * (k + 2) ^ 2 + 2 < shellH3 (k + 2)
    omega
  have hBallGe : ∀ k : ℕ, Vibe.ballShell (k + 2) ≥ 456 * 18 ^ k := by
    intro k
    induction k with
    | zero => decide
    | succ m ih =>
      have hStep' : 1827 * Vibe.ballShell (m + 2) ≤ 100 * Vibe.ballShell (m + 3) :=
        (Vibe.thm_cusp_and_ball_growth_rate_bounds.2.1 (m + 2) (by omega)).1
      have h18 : 18 * Vibe.ballShell (m + 2) ≤ Vibe.ballShell (m + 3) := by omega
      have hP : 456 * 18 ^ (m + 1) = 18 * (456 * 18 ^ m) := by ring
      change Vibe.ballShell (m + 3) ≥ 456 * 18 ^ (m + 1)
      rw [hP]
      omega
  have hE4Bound : ∀ k : ℕ, 16 * (k + 2) ^ 3 + 8 * (k + 2) < 456 * 18 ^ k := by
    intro k
    induction k with
    | zero => decide
    | succ m ih =>
      have hP : 456 * 18 ^ (m + 1) = 18 * (456 * 18 ^ m) := by ring
      have hExpand :
          16 * (m + 3) ^ 3 + 8 * (m + 3) + (272 * m ^ 3 + 1584 * m ^ 2 + 3160 * m + 2136) =
            18 * (16 * (m + 2) ^ 3 + 8 * (m + 2)) := by ring
      have hLe : 16 * (m + 3) ^ 3 + 8 * (m + 3) ≤ 18 * (16 * (m + 2) ^ 3 + 8 * (m + 2)) := by
        omega
      change 16 * (m + 3) ^ 3 + 8 * (m + 3) < 456 * 18 ^ (m + 1)
      rw [hP]
      omega
  have h4 : ∀ k : ℕ, shellE4 (k + 2) < Vibe.ballShell (k + 2) := by
    intro k
    have hB := hBallGe k
    have h18 := hE4Bound k
    change 16 * (k + 2) ^ 3 + 8 * (k + 2) < Vibe.ballShell (k + 2)
    omega
  refine ⟨fun n hn => ?_, fun n hn => ?_, fun n hn => ?_⟩
  · obtain ⟨k, rfl⟩ := Nat.exists_eq_add_of_le' hn; exact h2 k
  · obtain ⟨k, rfl⟩ := Nat.exists_eq_add_of_le' hn; exact h3 k
  · obtain ⟨k, rfl⟩ := Nat.exists_eq_add_of_le' hn; exact h4 k

/-- Algebraic corollary of Cheeger's spectral-radius bound: taking the discrete Cheeger inequality
    `rho <= sqrt(d^2 - h^2)` (`0 < h <= d`) as hypothesis, proves `1 - rho / d >= (h / d)^2 / 2 > 0`
    via `sqrt(1 - x^2) <= 1 - x^2 / 2`. -/
-- [helper]
theorem cheeger_spectral_gap_lower_bound (d h rho : ℝ)
    (hd : 0 < d) (hh : 0 < h) (hLe : h ≤ d)
    (hRho : rho ≤ Real.sqrt (d ^ 2 - h ^ 2)) :
    1 - rho / d ≥ (h / d) ^ 2 / 2 ∧ (h / d) ^ 2 / 2 > 0 := by
  have hNonneg : 0 ≤ d ^ 2 - h ^ 2 := by nlinarith
  have hSq : Real.sqrt (d ^ 2 - h ^ 2) ^ 2 = d ^ 2 - h ^ 2 := Real.sq_sqrt hNonneg
  have hSqrtLe : Real.sqrt (d ^ 2 - h ^ 2) ≤ d - h ^ 2 / (2 * d) := by
    have hRhsNonneg : 0 ≤ d - h ^ 2 / (2 * d) := by
      have h1 : h ^ 2 ≤ d ^ 2 := by nlinarith
      have h2 : h ^ 2 / (2 * d) ≤ d / 2 := by
        rw [div_le_div_iff₀ (by positivity) (by norm_num)]
        nlinarith
      linarith
    have hSqCmp : Real.sqrt (d ^ 2 - h ^ 2) ^ 2 ≤ (d - h ^ 2 / (2 * d)) ^ 2 := by
      rw [hSq]
      have hExpand : (d - h ^ 2 / (2 * d)) ^ 2 = d ^ 2 - h ^ 2 + (h ^ 2 / (2 * d)) ^ 2 := by
        field_simp
        ring
      rw [hExpand]
      have hPosSq : 0 ≤ (h ^ 2 / (2 * d)) ^ 2 := sq_nonneg _
      linarith
    nlinarith [Real.sqrt_nonneg (d ^ 2 - h ^ 2)]
  have hDiv : rho / d ≤ 1 - (h / d) ^ 2 / 2 := by
    have hStep : rho / d ≤ (d - h ^ 2 / (2 * d)) / d :=
      div_le_div_of_nonneg_right (le_trans hRho hSqrtLe) (le_of_lt hd)
    have hEq : (d - h ^ 2 / (2 * d)) / d = 1 - (h / d) ^ 2 / 2 := by
      field_simp
    rwa [hEq] at hStep
  refine ⟨by linarith, by positivity⟩

/-- Open-sink syndrome-bath error occupation `e_t` under bit-flip noise `p` and bath return fraction `eta`:
    `e_0 = 0`, `e_{t+1} = (1 - 2 p) eta e_t + p`. -/
def sinkBathError (p eta : ℝ) : ℕ → ℝ
  | 0 => 0
  | t + 1 => (1 - 2 * p) * eta * sinkBathError p eta t + p

/-- Exact steady-state cooling margin `M_*(p, eta) = (1 - eta)(1 - 2 p) / (2 (1 - (1 - 2 p) eta))`. -/
noncomputable def sinkSteadyMargin (p eta : ℝ) : ℝ :=
  ((1 - eta) * (1 - 2 * p)) / (2 * (1 - (1 - 2 * p) * eta))

/-- Exact open-sink QEC cooling theorem: for `p in (0, 1/2)` and `eta in [0, 1)`, the cooling margin
    `1/2 - sinkBathError p eta t` remains bounded uniformly above `sinkSteadyMargin p eta > 0` for
    all `t : N`, whereas at `eta = 1` (closed/flat saturated bath) `1/2 - sinkBathError p 1 t = (1/2) (1 - 2 p)^t`. -/
-- [helper]
theorem open_sink_qec_margin_vs_closed_collapse (p : ℝ) (hp0 : 0 < p) (hpHalf : p < 1 / 2) :
    (∀ eta : ℝ, 0 ≤ eta → eta < 1 →
      0 < sinkSteadyMargin p eta ∧
      ∀ t : ℕ, 1 / 2 - sinkBathError p eta t ≥ sinkSteadyMargin p eta) ∧
    (∀ t : ℕ, 1 / 2 - sinkBathError p 1 t = (1 / 2) * (1 - 2 * p) ^ t) ∧
    (∀ eta1 eta2 : ℝ, 0 ≤ eta1 → eta1 < eta2 → eta2 < 1 →
      sinkSteadyMargin p eta2 < sinkSteadyMargin p eta1) := by
  have h12p : 0 < 1 - 2 * p := by linarith
  have h12pLt1 : 1 - 2 * p < 1 := by linarith
  refine ⟨?_, ?_, ?_⟩
  · intro eta hEta0 hEta1
    have hDenPos : 0 < 1 - (1 - 2 * p) * eta := by nlinarith
    have hMpos : 0 < sinkSteadyMargin p eta := by
      unfold sinkSteadyMargin
      have hNum : 0 < (1 - eta) * (1 - 2 * p) := mul_pos (by linarith) h12p
      positivity
    refine ⟨hMpos, ?_⟩
    have hBound : ∀ t : ℕ, sinkBathError p eta t ≤ p / (1 - (1 - 2 * p) * eta) := by
      intro t
      induction t with
      | zero =>
        simp only [sinkBathError]
        positivity
      | succ k ih =>
        simp only [sinkBathError]
        have hMul : (1 - 2 * p) * eta * sinkBathError p eta k ≤
            (1 - 2 * p) * eta * (p / (1 - (1 - 2 * p) * eta)) :=
          mul_le_mul_of_nonneg_left ih (by positivity)
        have hEq : (1 - 2 * p) * eta * (p / (1 - (1 - 2 * p) * eta)) + p =
            p / (1 - (1 - 2 * p) * eta) := by
          field_simp
          ring
        linarith
    intro t
    have hGap : 1 / 2 - p / (1 - (1 - 2 * p) * eta) = sinkSteadyMargin p eta := by
      unfold sinkSteadyMargin
      field_simp
      ring
    linarith [hBound t]
  · intro t
    induction t with
    | zero =>
      simp only [sinkBathError, pow_zero]
      ring
    | succ k ih =>
      simp only [sinkBathError, mul_one, pow_succ]
      linear_combination (1 - 2 * p) * ih
  · intro eta1 eta2 hE1 hLt hE2
    have hD1 : 0 < 1 - (1 - 2 * p) * eta1 := by nlinarith
    have hD2 : 0 < 1 - (1 - 2 * p) * eta2 := by nlinarith
    unfold sinkSteadyMargin
    rw [div_lt_div_iff₀ (by positivity) (by positivity)]
    have hDiff :
        (1 - eta1) * (1 - 2 * p) * (2 * (1 - (1 - 2 * p) * eta2)) -
        (1 - eta2) * (1 - 2 * p) * (2 * (1 - (1 - 2 * p) * eta1)) =
          4 * p * (1 - 2 * p) * (eta2 - eta1) := by ring
    have hPos : 0 < 4 * p * (1 - 2 * p) * (eta2 - eta1) := by
      have hSub : 0 < eta2 - eta1 := by linarith
      positivity
    linarith

/-- Headline Theorem 3 (`thm_suka_six_universe_curvature_gap_and_sink_separation`):
    Exact six-universe growth and sink separation: closed-form Euclidean polynomial shell sequences
    and vanishing surface-to-volume ratio `2 d / (2 R + 1) -> 0` vs exact RACG hyperbolic exponential
    shell sequences `1 < 2 + sqrt 3 < 5 < 18` (`{6,4}`, `{3,4,4}`, `{3,4,3,4}` bridged to
    `Vibe.CuspGrowth`), algebraic Cheeger corollary (`rho <= sqrt(d^2 - h^2)` implies
    `1 - rho / d >= (h / d)^2 / 2 > 0`), and open-sink QEC cooling margin survival
    `M(t) >= M_* > 0` (`eta < 1`) vs closed/saturated-bath collapse `M(t) = (1/2)(1 - 2 p)^t`. -/
theorem thm_suka_six_universe_curvature_gap_and_sink_separation :
    (lambdaH2 ^ 2 - 4 * lambdaH2 + 1 = 0 ∧
     (1 : ℝ) < lambdaH2 ∧ lambdaH2 < 5 ∧ (5 : ℝ) < 18) ∧
    ((∀ n : ℕ, shellH2 n ≥ 3 ^ n) ∧
     (∀ n : ℕ, shellH3 (n + 1) = 9 * 5 ^ n - 1) ∧
     (∀ D : ℕ, Vibe.cuspShell D ≥ 18 ^ D) ∧
     (∀ n : ℕ, n ≥ 2 → shellE2 n < shellH2 n ∧ shellE3 n < shellH3 n ∧ shellE4 n < Vibe.ballShell n)) ∧
    (∀ (d : ℕ) (ε : ℝ), 0 < ε → ∃ R : ℕ, (2 * (d : ℝ)) / (2 * (R : ℝ) + 1) < ε) ∧
    (∀ d h rho : ℝ, 0 < d → 0 < h → h ≤ d → rho ≤ Real.sqrt (d ^ 2 - h ^ 2) →
      1 - rho / d ≥ (h / d) ^ 2 / 2 ∧ (h / d) ^ 2 / 2 > 0) ∧
    (∀ p : ℝ, 0 < p → p < 1 / 2 →
      (∀ eta : ℝ, 0 ≤ eta → eta < 1 →
        0 < sinkSteadyMargin p eta ∧
        ∀ t : ℕ, 1 / 2 - sinkBathError p eta t ≥ sinkSteadyMargin p eta) ∧
      (∀ t : ℕ, 1 / 2 - sinkBathError p 1 t = (1 / 2) * (1 - 2 * p) ^ t)) := by
  refine ⟨hyperbolic_growth_base_hierarchy,
    ⟨shellH2_exponential_growth.2.2,
     shellH3_exact_closed_form.2.1,
     Vibe.thm_unconditional_cusp_shell_exp,
     fun n hn => ⟨hyperbolic_dominates_euclidean_shells.1 n hn,
                  hyperbolic_dominates_euclidean_shells.2.1 n hn,
                  hyperbolic_dominates_euclidean_shells.2.2 n hn⟩⟩,
    ?_, cheeger_spectral_gap_lower_bound,
    fun p hp0 hp1 => ⟨(open_sink_qec_margin_vs_closed_collapse p hp0 hp1).1,
                      (open_sink_qec_margin_vs_closed_collapse p hp0 hp1).2.1⟩⟩
  intro d ε hε
  obtain ⟨R, hR⟩ := exists_nat_gt ((d : ℝ) / ε)
  refine ⟨R, ?_⟩
  have hDen : (0 : ℝ) < 2 * (R : ℝ) + 1 := by positivity
  rw [div_lt_iff₀ hDen]
  have hMul : (d : ℝ) < (R : ℝ) * ε := (div_lt_iff₀ hε).mp hR
  nlinarith

/-! ## Section 4: Concentric `L`-Shell Radial Propagation Dispersion (`L = 1, 2, 3, 4`) -/

/-- Exact unitary factor `e^{i x} = cos x + i sin x` in `C`. -/
noncomputable def unitPhase (x : ℝ) : ℂ :=
  ⟨Real.cos x, Real.sin x⟩

private theorem unitPhase_normSq (x : ℝ) :
    (unitPhase x).re ^ 2 + (unitPhase x).im ^ 2 = 1 := by
  simp only [unitPhase]
  exact Real.cos_sq_add_sin_sq x

private theorem unitPhase_mul (x y : ℝ) :
    unitPhase x * unitPhase y = unitPhase (x + y) := by
  apply Complex.ext
  · simp only [unitPhase, Complex.mul_re, Real.cos_add]
  · simp only [unitPhase, Complex.mul_im, Real.sin_add]
    ring

private theorem unitPhase_pow (x : ℝ) (n : ℕ) :
    unitPhase x ^ n = unitPhase ((n : ℝ) * x) := by
  induction n with
  | zero =>
    apply Complex.ext <;> simp [unitPhase]
  | succ m ih =>
    rw [pow_succ, ih, unitPhase_mul]
    have hCast : ((m + 1 : ℕ) : ℝ) * x = (m : ℝ) * x + x := by
      push_cast; ring
    rw [hCast]

private theorem unitPhase_add_neg (x : ℝ) :
    unitPhase x + unitPhase (-x) = ((2 * Real.cos x : ℝ) : ℂ) := by
  apply Complex.ext
  · simp only [unitPhase, Complex.add_re, Complex.ofReal_re, Real.cos_neg]; ring
  · simp only [unitPhase, Complex.add_im, Complex.ofReal_im, Real.sin_neg]; ring

private theorem unitPhase_mul_neg (x : ℝ) :
    unitPhase x * unitPhase (-x) = 1 := by
  rw [unitPhase_mul, add_neg_cancel]
  apply Complex.ext <;> simp [unitPhase]

/-- Squared Euclidean norm `|z|^2 = re^2 + im^2` of a complex amplitude. -/
def cNormSq (z : ℂ) : ℝ :=
  z.re ^ 2 + z.im ^ 2

private theorem cNormSq_mul (w z : ℂ) : cNormSq (w * z) = cNormSq w * cNormSq z := by
  simp only [cNormSq, Complex.mul_re, Complex.mul_im]
  ring

private theorem cNormSq_unitPhase_mul (x : ℝ) (z : ℂ) :
    cNormSq (unitPhase x * z) = cNormSq z := by
  rw [cNormSq_mul]
  have h1 : cNormSq (unitPhase x) = 1 := unitPhase_normSq x
  rw [h1, one_mul]

/-- Local `2 x 2` unitary Dirac coin at the innermost shell (`j = 0`) of an `L`-shell concentric cell. -/
noncomputable def coreCoinR (θ : ℝ) (a b : ℂ) : ℂ :=
  (Real.cos θ : ℂ) * a + Complex.I * (Real.sin θ : ℂ) * b

/-- Left-moving output of the `2 x 2` unitary core coin. -/
noncomputable def coreCoinL (θ : ℝ) (a b : ℂ) : ℂ :=
  Complex.I * (Real.sin θ : ℂ) * a + (Real.cos θ : ℂ) * b

private theorem coreCoin_unitary (θ : ℝ) (a b : ℂ) :
    cNormSq (coreCoinR θ a b) + cNormSq (coreCoinL θ a b) = cNormSq a + cNormSq b := by
  have hCS : Real.cos θ ^ 2 + Real.sin θ ^ 2 = 1 := Real.cos_sq_add_sin_sq θ
  simp only [cNormSq, coreCoinR, coreCoinL, Complex.add_re, Complex.add_im,
    Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
    Complex.I_re, Complex.I_im]
  linear_combination (a.re ^ 2 + a.im ^ 2 + b.re ^ 2 + b.im ^ 2) * hCS

/-- Exact `2 L`-component concentric radial-shell Bloch step `U_L(k, theta) = S_L(k) o C_0(theta)`
    for any `L >= 1` (`dir = 0` right-moving, `dir = 1` left-moving, `j : Fin L` concentric layer). -/
noncomputable def concentricBlochStep (L : ℕ) (hL : 0 < L) (k θ : ℝ)
    (ψ : Fin 2 × Fin L → ℂ) : Fin 2 × Fin L → ℂ :=
  let afterCoin : Fin 2 × Fin L → ℂ := fun p =>
    if p.2.val = 0 then
      if p.1.val = 0 then
        coreCoinR θ (ψ (⟨0, by decide⟩, ⟨0, hL⟩)) (ψ (⟨1, by decide⟩, ⟨0, hL⟩))
      else
        coreCoinL θ (ψ (⟨0, by decide⟩, ⟨0, hL⟩)) (ψ (⟨1, by decide⟩, ⟨0, hL⟩))
    else ψ p
  fun p =>
    if h0 : p.2.val = 0 then
      let blochFactor := if p.1.val = 0 then unitPhase k else unitPhase (-k)
      blochFactor * afterCoin (p.1, ⟨L - 1, by omega⟩)
    else
      afterCoin (p.1, ⟨p.2.val - 1, by omega⟩)

/-- Exact `l^2` unitarity of `concentricBlochStep` for EVERY `L >= 1`, `k`, `theta`. -/
-- [helper]
theorem concentricBlochStep_unitary (L : ℕ) (hL : 0 < L) (k θ : ℝ)
    (ψ : Fin 2 × Fin L → ℂ) :
    (∑ p : Fin 2 × Fin L, cNormSq (concentricBlochStep L hL k θ ψ p)) =
      ∑ p : Fin 2 × Fin L, cNormSq (ψ p) := by
  let afterCoin : Fin 2 × Fin L → ℂ := fun p =>
    if p.2.val = 0 then
      if p.1.val = 0 then
        coreCoinR θ (ψ (⟨0, by decide⟩, ⟨0, hL⟩)) (ψ (⟨1, by decide⟩, ⟨0, hL⟩))
      else
        coreCoinL θ (ψ (⟨0, by decide⟩, ⟨0, hL⟩)) (ψ (⟨1, by decide⟩, ⟨0, hL⟩))
    else ψ p
  let prevFin : Fin L → Fin L := fun j =>
    if h0 : j.val = 0 then ⟨L - 1, by omega⟩ else ⟨j.val - 1, by omega⟩
  let nextFin : Fin L → Fin L := fun j =>
    if hLast : j.val + 1 = L then ⟨0, hL⟩ else ⟨j.val + 1, by omega⟩
  have hShiftEquiv : Function.Bijective prevFin := by
    refine ⟨fun a b hab => ?_, fun b => ⟨nextFin b, ?_⟩⟩
    · ext
      by_cases ha : a.val = 0 <;> by_cases hb : b.val = 0
      · omega
      · simp only [prevFin, ha, hb, ↓reduceDIte, Fin.mk.injEq] at hab; omega
      · simp only [prevFin, ha, hb, ↓reduceDIte, Fin.mk.injEq] at hab; omega
      · simp only [prevFin, ha, hb, ↓reduceDIte, Fin.mk.injEq] at hab; omega
    · ext
      by_cases hb : b.val + 1 = L
      · simp only [nextFin, hb, ↓reduceDIte, prevFin]; omega
      · simp only [nextFin, hb, ↓reduceDIte, prevFin]
        have hNe : ¬ (b.val + 1 = 0) := by omega
        simp only [hNe, ↓reduceDIte]; omega
  have hStepNorm : ∀ d : Fin 2, ∀ j : Fin L,
      cNormSq (concentricBlochStep L hL k θ ψ (d, j)) = cNormSq (afterCoin (d, prevFin j)) := by
    intro d j
    by_cases hj : j.val = 0
    · simp only [concentricBlochStep, afterCoin, prevFin, hj, ↓reduceDIte]
      split_ifs <;> exact cNormSq_unitPhase_mul _ _
    · simp only [concentricBlochStep, afterCoin, prevFin, hj, ↓reduceDIte]
  rw [Fintype.sum_prod_type, Fintype.sum_prod_type]
  have hShiftSum :
      (∑ d : Fin 2, ∑ j : Fin L, cNormSq (concentricBlochStep L hL k θ ψ (d, j))) =
        ∑ d : Fin 2, ∑ j : Fin L, cNormSq (afterCoin (d, j)) := by
    refine Finset.sum_congr rfl fun d _ => ?_
    calc
      (∑ j : Fin L, cNormSq (concentricBlochStep L hL k θ ψ (d, j))) =
          ∑ j : Fin L, cNormSq (afterCoin (d, prevFin j)) :=
        Finset.sum_congr rfl fun j _ => hStepNorm d j
      _ = ∑ j : Fin L, cNormSq (afterCoin (d, j)) :=
        Fintype.sum_equiv (Equiv.ofBijective prevFin hShiftEquiv) _ _ (fun _ => rfl)
  rw [hShiftSum, Finset.sum_comm]
  conv_rhs => rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [suka_sum_fin2, suka_sum_fin2]
  by_cases hj : j.val = 0
  · have hjEq : j = ⟨0, hL⟩ := Fin.ext hj
    subst hjEq
    simp only [afterCoin, Fin.val_zero, Fin.val_one, ↓reduceIte, one_ne_zero]
    exact coreCoin_unitary θ (ψ (0, ⟨0, hL⟩)) (ψ (1, ⟨0, hL⟩))
  · simp only [afterCoin, hj, ↓reduceIte]

/-- Exact concentric `L`-shell eigenvalue dispersion theorem: if `U_L(k, theta) psi = e^{i omega} psi`
    with nonzero inner-shell amplitude `(psi(0,0), psi(1,0)) != (0, 0)`, then
    `cos(L omega) = cos(theta) cos(k)`. -/
-- [helper]
theorem concentricBlochStep_dispersion (L : ℕ) (hL : 0 < L) (k θ ω : ℝ)
    (ψ : Fin 2 × Fin L → ℂ)
    (hEig : ∀ p, concentricBlochStep L hL k θ ψ p = unitPhase ω * ψ p)
    (hNonzero : ψ (0, ⟨0, hL⟩) ≠ 0 ∨ ψ (1, ⟨0, hL⟩) ≠ 0) :
    Real.cos ((L : ℝ) * ω) = Real.cos θ * Real.cos k := by
  let z : ℂ := unitPhase ω
  let a : ℂ := ψ (0, ⟨0, hL⟩)
  let b : ℂ := ψ (1, ⟨0, hL⟩)
  let cR : ℂ := coreCoinR θ a b
  let cL : ℂ := coreCoinL θ a b
  have hChain : ∀ m : ℕ, (hm : m < L) →
      (m = 0 ∨ (z ^ m * ψ (0, ⟨m, hm⟩) = cR ∧ z ^ m * ψ (1, ⟨m, hm⟩) = cL)) := by
    intro m
    induction m with
    | zero => intro _; exact Or.inl rfl
    | succ r ih =>
      intro hr
      right
      have hrLt : r < L := by omega
      have hR := hEig (0, ⟨r + 1, hr⟩)
      have hL_ := hEig (1, ⟨r + 1, hr⟩)
      cases r with
      | zero =>
        dsimp only [concentricBlochStep] at hR hL_
        simp only [Nat.succ_ne_zero, ↓reduceDIte, Nat.add_sub_cancel, ↓reduceIte,
          Fin.val_zero, Fin.val_one, one_ne_zero] at hR hL_
        rw [pow_one]
        exact ⟨hR.symm, hL_.symm⟩
      | succ q =>
        have hPrev := (ih hrLt).resolve_left (Nat.succ_ne_zero q)
        dsimp only [concentricBlochStep] at hR hL_
        simp only [Nat.succ_ne_zero, ↓reduceDIte, Nat.add_sub_cancel] at hR hL_
        have hEqR : z * ψ (0, ⟨q + 2, hr⟩) = ψ (0, ⟨q + 1, hrLt⟩) := hR.symm
        have hEqL : z * ψ (1, ⟨q + 2, hr⟩) = ψ (1, ⟨q + 1, hrLt⟩) := hL_.symm
        constructor
        · calc
            z ^ (q + 2) * ψ (0, ⟨q + 2, hr⟩) = z ^ (q + 1) * (z * ψ (0, ⟨q + 2, hr⟩)) := by ring
            _ = z ^ (q + 1) * ψ (0, ⟨q + 1, hrLt⟩) := by rw [hEqR]
            _ = cR := hPrev.1
        · calc
            z ^ (q + 2) * ψ (1, ⟨q + 2, hr⟩) = z ^ (q + 1) * (z * ψ (1, ⟨q + 2, hr⟩)) := by ring
            _ = z ^ (q + 1) * ψ (1, ⟨q + 1, hrLt⟩) := by rw [hEqL]
            _ = cL := hPrev.2
  have hWrap : z ^ L * a = unitPhase k * cR ∧ z ^ L * b = unitPhase (-k) * cL := by
    have h0R := hEig (0, ⟨0, hL⟩)
    have h0L := hEig (1, ⟨0, hL⟩)
    cases hL1 : L with
    | zero => omega
    | succ m =>
      cases m with
      | zero =>
        subst hL1
        dsimp only [concentricBlochStep] at h0R h0L
        simp only [↓reduceDIte, Nat.sub_self, ↓reduceIte,
          Fin.val_zero, Fin.val_one, one_ne_zero] at h0R h0L
        rw [pow_one]
        exact ⟨h0R.symm, h0L.symm⟩
      | succ q =>
        have hLast : q + 1 < L := by omega
        have hC := (hChain (q + 1) hLast).resolve_left (Nat.succ_ne_zero q)
        have hSub : L - 1 = q + 1 := by omega
        have hNe0 : L - 1 ≠ 0 := by omega
        dsimp only [concentricBlochStep] at h0R h0L
        simp only [↓reduceDIte, hNe0, ↓reduceIte,
          Fin.val_zero, Fin.val_one, one_ne_zero] at h0R h0L
        have hFinEq : (⟨L - 1, by omega⟩ : Fin L) = ⟨q + 1, hLast⟩ := Fin.ext hSub
        rw [hFinEq] at h0R h0L
        have hPowSplit : z ^ (q + 1 + 1) = z ^ (q + 1) * z := by ring
        constructor
        · calc
            z ^ (q + 1 + 1) * a = z ^ (q + 1) * (z * a) := by rw [hPowSplit]; ring
            _ = z ^ (q + 1) * (unitPhase k * ψ (0, ⟨q + 1, hLast⟩)) := by rw [← h0R]
            _ = unitPhase k * (z ^ (q + 1) * ψ (0, ⟨q + 1, hLast⟩)) := by ring
            _ = unitPhase k * cR := by rw [hC.1]
        · calc
            z ^ (q + 1 + 1) * b = z ^ (q + 1) * (z * b) := by rw [hPowSplit]; ring
            _ = z ^ (q + 1) * (unitPhase (-k) * ψ (1, ⟨q + 1, hLast⟩)) := by rw [← h0L]
            _ = unitPhase (-k) * (z ^ (q + 1) * ψ (1, ⟨q + 1, hLast⟩)) := by ring
            _ = unitPhase (-k) * cL := by rw [hC.2]
  have hDet :
      (z ^ L - unitPhase k * (Real.cos θ : ℂ)) * (z ^ L - unitPhase (-k) * (Real.cos θ : ℂ)) +
        ((Real.sin θ : ℂ) ^ 2) = 0 := by
    have hE1 : (z ^ L - unitPhase k * (Real.cos θ : ℂ)) * a =
        unitPhase k * Complex.I * (Real.sin θ : ℂ) * b := by
      have := hWrap.1
      dsimp only [cR, coreCoinR] at this
      linear_combination this
    have hE2 : (z ^ L - unitPhase (-k) * (Real.cos θ : ℂ)) * b =
        unitPhase (-k) * Complex.I * (Real.sin θ : ℂ) * a := by
      have := hWrap.2
      dsimp only [cL, coreCoinL] at this
      linear_combination this
    have hPh1 : unitPhase k * unitPhase (-k) = 1 := unitPhase_mul_neg k
    have hI2 : Complex.I ^ 2 = -1 := Complex.I_sq
    rcases hNonzero with ha | hb
    · have hMulA :
          ((z ^ L - unitPhase k * (Real.cos θ : ℂ)) *
           (z ^ L - unitPhase (-k) * (Real.cos θ : ℂ)) + (Real.sin θ : ℂ) ^ 2) * a = 0 := by
        calc
          ((z ^ L - unitPhase k * (Real.cos θ : ℂ)) *
           (z ^ L - unitPhase (-k) * (Real.cos θ : ℂ)) + (Real.sin θ : ℂ) ^ 2) * a
              = (z ^ L - unitPhase (-k) * (Real.cos θ : ℂ)) *
                  ((z ^ L - unitPhase k * (Real.cos θ : ℂ)) * a) +
                (Real.sin θ : ℂ) ^ 2 * a := by ring
          _ = (z ^ L - unitPhase (-k) * (Real.cos θ : ℂ)) *
                  (unitPhase k * Complex.I * (Real.sin θ : ℂ) * b) +
                (Real.sin θ : ℂ) ^ 2 * a := by rw [hE1]
          _ = unitPhase k * Complex.I * (Real.sin θ : ℂ) *
                  ((z ^ L - unitPhase (-k) * (Real.cos θ : ℂ)) * b) +
                (Real.sin θ : ℂ) ^ 2 * a := by ring
          _ = unitPhase k * Complex.I * (Real.sin θ : ℂ) *
                  (unitPhase (-k) * Complex.I * (Real.sin θ : ℂ) * a) +
                (Real.sin θ : ℂ) ^ 2 * a := by rw [hE2]
          _ = ((unitPhase k * unitPhase (-k)) * Complex.I ^ 2 + 1) *
                  (Real.sin θ : ℂ) ^ 2 * a := by ring
          _ = 0 := by rw [hPh1, hI2]; ring
      exact (mul_eq_zero.mp hMulA).resolve_right ha
    · have hMulB :
          ((z ^ L - unitPhase k * (Real.cos θ : ℂ)) *
           (z ^ L - unitPhase (-k) * (Real.cos θ : ℂ)) + (Real.sin θ : ℂ) ^ 2) * b = 0 := by
        calc
          ((z ^ L - unitPhase k * (Real.cos θ : ℂ)) *
           (z ^ L - unitPhase (-k) * (Real.cos θ : ℂ)) + (Real.sin θ : ℂ) ^ 2) * b
              = (z ^ L - unitPhase k * (Real.cos θ : ℂ)) *
                  ((z ^ L - unitPhase (-k) * (Real.cos θ : ℂ)) * b) +
                (Real.sin θ : ℂ) ^ 2 * b := by ring
          _ = (z ^ L - unitPhase k * (Real.cos θ : ℂ)) *
                  (unitPhase (-k) * Complex.I * (Real.sin θ : ℂ) * a) +
                (Real.sin θ : ℂ) ^ 2 * b := by rw [hE2]
          _ = unitPhase (-k) * Complex.I * (Real.sin θ : ℂ) *
                  ((z ^ L - unitPhase k * (Real.cos θ : ℂ)) * a) +
                (Real.sin θ : ℂ) ^ 2 * b := by ring
          _ = unitPhase (-k) * Complex.I * (Real.sin θ : ℂ) *
                  (unitPhase k * Complex.I * (Real.sin θ : ℂ) * b) +
                (Real.sin θ : ℂ) ^ 2 * b := by rw [hE1]
          _ = ((unitPhase k * unitPhase (-k)) * Complex.I ^ 2 + 1) *
                  (Real.sin θ : ℂ) ^ 2 * b := by ring
          _ = 0 := by rw [hPh1, hI2]; ring
      exact (mul_eq_zero.mp hMulB).resolve_right hb
  have hCS : (Real.cos θ : ℂ) ^ 2 + (Real.sin θ : ℂ) ^ 2 = 1 := by
    exact_mod_cast Real.cos_sq_add_sin_sq θ
  have hPoly : (z ^ L) ^ 2 - (2 * Real.cos θ * Real.cos k : ℝ) * (z ^ L) + 1 = 0 := by
    have hSumK : unitPhase k + unitPhase (-k) = ((2 * Real.cos k : ℝ) : ℂ) := unitPhase_add_neg k
    have hPh1 : unitPhase k * unitPhase (-k) = 1 := unitPhase_mul_neg k
    calc
      (z ^ L) ^ 2 - ((2 * Real.cos θ * Real.cos k : ℝ) : ℂ) * (z ^ L) + 1
          = (z ^ L) ^ 2 - ((2 * Real.cos k : ℝ) : ℂ) * (Real.cos θ : ℂ) * (z ^ L) +
              ((Real.cos θ : ℂ) ^ 2 + (Real.sin θ : ℂ) ^ 2) := by
            rw [hCS]; push_cast; ring
      _ = (z ^ L) ^ 2 - (unitPhase k + unitPhase (-k)) * (Real.cos θ : ℂ) * (z ^ L) +
              (unitPhase k * unitPhase (-k)) * (Real.cos θ : ℂ) ^ 2 + (Real.sin θ : ℂ) ^ 2 := by
            rw [hSumK, hPh1]; ring
      _ = (z ^ L - unitPhase k * (Real.cos θ : ℂ)) *
            (z ^ L - unitPhase (-k) * (Real.cos θ : ℂ)) + (Real.sin θ : ℂ) ^ 2 := by ring
      _ = 0 := hDet
  have hZL : z ^ L = unitPhase ((L : ℝ) * ω) := unitPhase_pow ω L
  have hZInv : unitPhase (-((L : ℝ) * ω)) * (z ^ L) = 1 := by
    rw [hZL, unitPhase_mul, neg_add_cancel]
    apply Complex.ext <;> simp [unitPhase]
  have hCosC : ((2 * Real.cos ((L : ℝ) * ω) : ℝ) : ℂ) = ((2 * Real.cos θ * Real.cos k : ℝ) : ℂ) := by
    have hMulInv :
        unitPhase (-((L : ℝ) * ω)) *
          ((z ^ L) ^ 2 - ((2 * Real.cos θ * Real.cos k : ℝ) : ℂ) * (z ^ L) + 1) = 0 := by
      rw [hPoly, mul_zero]
    have hReduce :
        z ^ L + unitPhase (-((L : ℝ) * ω)) - ((2 * Real.cos θ * Real.cos k : ℝ) : ℂ) = 0 := by
      calc
        z ^ L + unitPhase (-((L : ℝ) * ω)) - ((2 * Real.cos θ * Real.cos k : ℝ) : ℂ)
            = (unitPhase (-((L : ℝ) * ω)) * z ^ L) * z ^ L -
                ((2 * Real.cos θ * Real.cos k : ℝ) : ℂ) * (unitPhase (-((L : ℝ) * ω)) * z ^ L) +
                unitPhase (-((L : ℝ) * ω)) := by
              rw [hZInv]; ring
        _ = unitPhase (-((L : ℝ) * ω)) *
              ((z ^ L) ^ 2 - ((2 * Real.cos θ * Real.cos k : ℝ) : ℂ) * (z ^ L) + 1) := by ring
        _ = 0 := hMulInv
    rw [hZL, unitPhase_add_neg] at hReduce
    exact sub_eq_zero.mp hReduce
  have hRe := congrArg Complex.re hCosC
  simp only [Complex.ofReal_re] at hRe
  linarith

/-- Exact concentric `L`-shell acoustic mass gap `m(L, theta) = theta / L`. -/
noncomputable def concentricMassGap (L : ℕ) (θ : ℝ) : ℝ :=
  θ / (L : ℝ)

/-- Exact concentric `L`-shell group velocity `v_g = (cos theta sin k) / (L sin(L omega))`. -/
noncomputable def concentricGroupVel (L : ℕ) (k θ ω : ℝ) : ℝ :=
  (Real.cos θ * Real.sin k) / ((L : ℝ) * Real.sin ((L : ℝ) * ω))

/-- Universal group velocity bound `|v_g| <= 1 / L` (strictly `< 1 / L` when `sin theta != 0`). -/
-- [helper]
theorem concentricGroupVel_bound (L : ℕ) (hL : 0 < L) (k θ ω : ℝ)
    (hDisp : Real.cos ((L : ℝ) * ω) = Real.cos θ * Real.cos k)
    (hSinNe : Real.sin ((L : ℝ) * ω) ≠ 0) :
    concentricGroupVel L k θ ω ^ 2 ≤ 1 / (L : ℝ) ^ 2 ∧
    |concentricGroupVel L k θ ω| ≤ 1 / (L : ℝ) ∧
    (Real.sin θ ≠ 0 → concentricGroupVel L k θ ω ^ 2 < 1 / (L : ℝ) ^ 2) := by
  have hLpos : (0 : ℝ) < (L : ℝ) := Nat.cast_pos.mpr hL
  have hSinSq : Real.sin ((L : ℝ) * ω) ^ 2 = Real.sin θ ^ 2 + Real.cos θ ^ 2 * Real.sin k ^ 2 := by
    have h1 : Real.sin ((L : ℝ) * ω) ^ 2 + Real.cos ((L : ℝ) * ω) ^ 2 = 1 :=
      Real.sin_sq_add_cos_sq _
    have h2 : Real.sin θ ^ 2 + Real.cos θ ^ 2 = 1 := Real.sin_sq_add_cos_sq θ
    have h3 : Real.sin k ^ 2 + Real.cos k ^ 2 = 1 := Real.sin_sq_add_cos_sq k
    rw [hDisp] at h1
    nlinarith
  have hSinSqPos : 0 < Real.sin ((L : ℝ) * ω) ^ 2 := sq_pos_of_ne_zero hSinNe
  have hDenPos : 0 < ((L : ℝ) * Real.sin ((L : ℝ) * ω)) ^ 2 := by positivity
  have hSqLe : concentricGroupVel L k θ ω ^ 2 ≤ 1 / (L : ℝ) ^ 2 := by
    unfold concentricGroupVel
    rw [div_pow, div_le_div_iff₀ hDenPos (by positivity)]
    have hS : Real.cos θ ^ 2 * Real.sin k ^ 2 ≤ Real.sin ((L : ℝ) * ω) ^ 2 := by
      nlinarith [sq_nonneg (Real.sin θ)]
    nlinarith [sq_pos_of_pos hLpos]
  have hAbsLe : |concentricGroupVel L k θ ω| ≤ 1 / (L : ℝ) := by
    have hAbsSq : |concentricGroupVel L k θ ω| ^ 2 ≤ (1 / (L : ℝ)) ^ 2 := by
      rw [sq_abs, div_pow, one_pow]
      exact hSqLe
    have hRhsPos : 0 ≤ 1 / (L : ℝ) := by positivity
    nlinarith [abs_nonneg (concentricGroupVel L k θ ω)]
  refine ⟨hSqLe, hAbsLe, ?_⟩
  intro hSinTh
  have hSinThPos : 0 < Real.sin θ ^ 2 := sq_pos_of_ne_zero hSinTh
  unfold concentricGroupVel
  rw [div_pow, div_lt_div_iff₀ hDenPos (by positivity)]
  nlinarith [sq_pos_of_pos hLpos]

/-- Headline Theorem 4 (`thm_suka_concentric_shell_dispersion_and_mass_gap`):
    Exact `2 L`-component unitary concentric radial-shell Bloch evolution (`L = 1, 2, 3, 4`),
    exact closed-form dispersion `cos(L omega) = cos(theta) cos(k)` (`cos(L omega) = cos(k)` at `theta = 0`),
    exact acoustic and optical mass gaps `m(L, theta) = theta / L > 0`, universal group-velocity bound
    `|v_g| <= 1 / L` (strictly `< 1 / L` for `sin theta != 0`), and explicit non-vacuous scope separation
    between 2D/3D channel-folded analogues (`L = 2, 3, 4`) and 4D `{3,4,3,4}` (`L = 1`). -/
theorem thm_suka_concentric_shell_dispersion_and_mass_gap :
    (∀ (L : ℕ) (hL : 0 < L) (k θ : ℝ) (ψ : Fin 2 × Fin L → ℂ),
      (∑ p : Fin 2 × Fin L, cNormSq (concentricBlochStep L hL k θ ψ p)) =
        ∑ p : Fin 2 × Fin L, cNormSq (ψ p)) ∧
    (∀ (L : ℕ) (hL : 0 < L) (k θ ω : ℝ) (ψ : Fin 2 × Fin L → ℂ),
      (∀ p, concentricBlochStep L hL k θ ψ p = unitPhase ω * ψ p) →
      (ψ (0, ⟨0, hL⟩) ≠ 0 ∨ ψ (1, ⟨0, hL⟩) ≠ 0) →
      Real.cos ((L : ℝ) * ω) = Real.cos θ * Real.cos k) ∧
    (∀ (L : ℕ), 0 < L → ∀ θ : ℝ, 0 < θ →
      0 < concentricMassGap L θ ∧
      Real.cos ((L : ℝ) * concentricMassGap L θ) = Real.cos θ * Real.cos 0 ∧
      Real.cos ((L : ℝ) * ((2 * Real.pi - θ) / (L : ℝ))) = Real.cos θ * Real.cos 0) ∧
    (∀ (L : ℕ), 0 < L → ∀ k θ ω : ℝ,
      Real.cos ((L : ℝ) * ω) = Real.cos θ * Real.cos k →
      Real.sin ((L : ℝ) * ω) ≠ 0 →
      |concentricGroupVel L k θ ω| ≤ 1 / (L : ℝ) ∧
      (Real.sin θ ≠ 0 → concentricGroupVel L k θ ω ^ 2 < 1 / (L : ℝ) ^ 2)) ∧
    ((∀ θ : ℝ, 0 < θ →
        concentricMassGap 4 θ < concentricMassGap 3 θ ∧
        concentricMassGap 3 θ < concentricMassGap 2 θ ∧
        concentricMassGap 2 θ < concentricMassGap 1 θ) ∧
     ((1 / 4 : ℝ) < 1 / 3 ∧ (1 / 3 : ℝ) < 1 / 2 ∧ (1 / 2 : ℝ) < 1) ∧
     ((∑ r : Fin 12, d3Root r 0 ^ 4) ≠ 3 * (∑ r : Fin 12, d3Root r 0 ^ 2 * d3Root r 1 ^ 2) ∧
      (∑ f : Fin 8, oct8Normal f 0 ^ 4) ≠ 3 * (∑ f : Fin 8, oct8Normal f 0 ^ 2 * oct8Normal f 1 ^ 2) ∧
      (∑ r : Fin 24, root24 r 0 ^ 4) = 3 * (∑ r : Fin 24, root24 r 0 ^ 2 * root24 r 1 ^ 2))) := by
  refine ⟨concentricBlochStep_unitary, concentricBlochStep_dispersion, ?_, ?_, ?_⟩
  · intro L hL θ hθ
    have hLpos : (0 : ℝ) < (L : ℝ) := Nat.cast_pos.mpr hL
    have hLne : (L : ℝ) ≠ 0 := ne_of_gt hLpos
    refine ⟨div_pos hθ hLpos, ?_, ?_⟩
    · unfold concentricMassGap
      rw [mul_div_cancel₀ θ hLne, Real.cos_zero, mul_one]
    · rw [mul_div_cancel₀ _ hLne, Real.cos_two_pi_sub, Real.cos_zero, mul_one]
  · intro L hL k θ ω hDisp hSinNe
    have hB := concentricGroupVel_bound L hL k θ ω hDisp hSinNe
    exact ⟨hB.2.1, hB.2.2⟩
  · refine ⟨fun θ hθ => ?_, by norm_num,
      ⟨d3Root_quartic_defect_exact.2.2, oct8Normal_quartic_defect_exact.2.2,
       d4Root24_quartic_exact_match.2.2⟩⟩
    unfold concentricMassGap
    refine ⟨?_, ?_, ?_⟩ <;> norm_num <;> linarith

end SixUniverseKaluzaKleinAblation
end Vibe

end
