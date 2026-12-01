module

public import Mathlib.Algebra.Order.Star.Real
public import Mathlib.Algebra.Polynomial.AlgebraMap
public import Mathlib.Algebra.Quaternion
public import Mathlib.GroupTheory.SpecificGroups.Quaternion
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.PosDef
public import Mathlib.LinearAlgebra.Matrix.SchurComplement
public import Mathlib.LinearAlgebra.Matrix.SpecialLinearGroup
public import Mathlib.LinearAlgebra.RootSystem.Defs
public import Mathlib.LinearAlgebra.RootSystem.IsValuedIn
public import Mathlib.LinearAlgebra.RootSystem.Reduced
public import Mathlib.LinearAlgebra.UnitaryGroup
public import Mathlib.NumberTheory.Zsqrtd.Basic
public import Mathlib.RingTheory.Polynomial.Cyclotomic.Basic
public import Mathlib.RingTheory.Polynomial.Cyclotomic.Roots
public import Mathlib.RingTheory.RootsOfUnity.Complex
public import Vibe.Base.BinaryTetrahedral
public import Vibe.Base.D4Roots
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.Q8

import Mathlib.Algebra.Star.BigOperators
import Mathlib.LinearAlgebra.LinearIndependent.Defs
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Canonical Mathlib Structural Bridges

Leaf bridge module connecting the shared base constructions in `Vibe.Base` directly to Mathlib's
native algebraic, group-theoretic, and matrix-analysis structures:
1. **`d4RootPairing`**: genuine Mathlib `RootPairing (Fin 24) ℚ (Fin 4 → ℚ) (Fin 4 → ℚ)` built
   directly from `Vibe.Base.D4.root24`, certified with `IsRootSystem`, `IsReduced`, and
   `IsCrystallographic`.
2. **`q8Mat_mem_specialUnitaryGroup` & `q8ToQuatGroup` / `quatGroupToQ8` / `quatGroupToSU2`**:
   membership of every `Vibe.Base.Q8.mat g` in Mathlib's `Matrix.specialUnitaryGroup (Fin 2) ℂ`,
   explicit bijective multiplication-preserving isomorphism with Mathlib's `QuaternionGroup 2`,
   and injective group homomorphism `QuaternionGroup 2 →* Matrix.specialUnitaryGroup (Fin 2) ℂ`.
3. **`det_block_lower_triangular_real`**: generic `(m + n) × (m + n)` block-triangular
   Nelson-Barr real-determinant theorem via `Matrix.det_fromBlocks_zero₁₂`.
4. **`posDef_fromBlocks11`, `posDef_fin2_sylvester`, `posDef_fin3_sylvester`**: reusable block
   Schur-complement and `2 × 2` / `3 × 3` Hermitian Sylvester criteria yielding genuine Mathlib
   `Matrix.PosDef` via `Matrix.PosDef.fromBlocks₁₁`.
5. **Cyclotomic polynomials & complex primitive roots**: `Polynomial.cyclotomic` for `Φ_3` and
   `Φ_9` over `ℤ`, complex `IsPrimitiveRoot` bridges for `ω`, `ζ_9`, and `ζ_18`, `aeval` root
   vanishing for `ζ_9`, and unit-circle norm `‖ζ_18‖ = 1`.
6. **Binary tetrahedral `2T` ↔ `SL(2, ZMod 3)` ↔ `Quaternion` ↔ `SU(2)`**: explicit bijection
   `sl23EquivSL`, faithful group homomorphism `sl23ToSU2`, Hurwitz unit embedding
   `quat2ToRatQuat : Quat2 → Quaternion ℚ` with unit `Quaternion.normSq` and multiplication
   preservation, and real-quaternion `mat2OfRealQuat : Quaternion ℝ → M_2(ℂ)` embedding into
   `Matrix.specialUnitaryGroup (Fin 2) ℂ`.
7. **Discrete `O^+(4,1; Zsqrtd 2)` & continuous `SO^+(3,1)` boosts**: exact `{3,4,3,4}` Coxeter
   Lorentzian Gram matrix `twiceGramZsqrtd` (`det = -2`), `IsLorentzZsqrtd` group closure and
   `det = ±1`, and continuous `3+1D` boost `boostDirMat` preserving `eta4` with `det = 1`.
8. **Real `2 × 2` `Matrix.PosDef` & `Matrix.unitaryGroup` consumer bridges**: symmetric real
   Sylvester criterion `posDef_fin2_real_sylvester`, unitary membership from `Uᴴ * U = 1`, and
   Euclidean `Complex.normSq` preservation for `Matrix.unitaryGroup n ℂ`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace MathlibBridges

open scoped Matrix

/-! ## Section 1: Mathlib `RootPairing` for `D_4` (`IsRootSystem`, `IsReduced`, `IsCrystallographic`) -/

/-- Standard Euclidean dot-product bilinear pairing on `ℚ^4`. -/
def d4Bilin : (Fin 4 → ℚ) →ₗ[ℚ] (Fin 4 → ℚ) →ₗ[ℚ] ℚ where
  toFun v :=
    { toFun := fun w => ∑ μ : Fin 4, v μ * w μ
      map_add' := fun w1 w2 => by
        simp only [Pi.add_apply, mul_add, Finset.sum_add_distrib]
      map_smul' := fun c w => by
        simp only [Pi.smul_apply, smul_eq_mul, RingHom.id_apply, Finset.mul_sum]
        refine Finset.sum_congr rfl fun μ _ => by ring }
  map_add' v1 v2 := by
    apply LinearMap.ext
    intro w
    change (∑ μ : Fin 4, (v1 μ + v2 μ) * w μ) =
      (∑ μ : Fin 4, v1 μ * w μ) + ∑ μ : Fin 4, v2 μ * w μ
    simp only [add_mul, Finset.sum_add_distrib]
  map_smul' c v := by
    apply LinearMap.ext
    intro w
    change (∑ μ : Fin 4, (c * v μ) * w μ) = c * ∑ μ : Fin 4, v μ * w μ
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun μ _ => by ring

private theorem d4Bilin_flip : d4Bilin.flip = d4Bilin := by
  apply LinearMap.ext
  intro v
  apply LinearMap.ext
  intro w
  change (∑ μ : Fin 4, w μ * v μ) = ∑ μ : Fin 4, v μ * w μ
  refine Finset.sum_congr rfl fun μ _ => mul_comm _ _

private theorem d4Bilin_bijective : Function.Bijective d4Bilin := by
  rw [Function.bijective_iff_has_inverse]
  refine ⟨fun f μ => f (Pi.single μ (1 : ℚ)), ?_, ?_⟩
  · intro v
    funext μ
    change (∑ ν : Fin 4, v ν * (Pi.single μ (1 : ℚ) : Fin 4 → ℚ) ν) = v μ
    rw [Finset.sum_eq_single μ]
    · simp only [Pi.single_eq_same, mul_one]
    · intro ν _ hν
      simp only [Pi.single_eq_of_ne hν, mul_zero]
    · intro h
      exact absurd (Finset.mem_univ μ) h
  · intro f
    apply LinearMap.ext
    intro w
    have hw : w = ∑ μ : Fin 4, w μ • (Pi.single μ (1 : ℚ) : Fin 4 → ℚ) := by
      funext ν
      simp only [Finset.sum_apply, Pi.smul_apply, smul_eq_mul]
      rw [Finset.sum_eq_single ν]
      · simp only [Pi.single_eq_same, mul_one]
      · intro μ _ hμ
        simp only [Pi.single_eq_of_ne (Ne.symm hμ), mul_zero]
      · intro h
        exact absurd (Finset.mem_univ ν) h
    change (∑ μ : Fin 4, f (Pi.single μ (1 : ℚ)) * w μ) = f w
    conv_rhs => rw [hw]
    rw [map_sum]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [map_smul, smul_eq_mul, mul_comm]

private theorem d4Bilin_isPerfPair : d4Bilin.IsPerfPair where
  bijective_left := d4Bilin_bijective
  bijective_right := by
    rw [d4Bilin_flip]
    exact d4Bilin_bijective

private theorem d4_root24_inj :
    ∀ i j : Fin 24,
      (∀ μ : Fin 4, Vibe.Base.D4.root24 i μ = Vibe.Base.D4.root24 j μ) → i = j := by
  decide

/-- Embedding of the `24` `D_4` roots from `Vibe.Base.D4.root24` into `ℚ^4`. -/
def d4RootEmb : Fin 24 ↪ (Fin 4 → ℚ) where
  toFun i μ := (Vibe.Base.D4.root24 i μ : ℚ)
  inj' i j h := by
    apply d4_root24_inj i j
    intro μ
    have hμ : (Vibe.Base.D4.root24 i μ : ℚ) = (Vibe.Base.D4.root24 j μ : ℚ) := congrFun h μ
    exact Int.cast_inj.mp hμ

/-- Exact lookup table mapping integer `D_4` root coordinates back to `Fin 24`. -/
def d4RootIndex (v0 v1 v2 v3 : ℤ) : Fin 24 :=
  match v0, v1, v2, v3 with
  |  1,  1,  0,  0 => ⟨0, by decide⟩
  |  1, -1,  0,  0 => ⟨1, by decide⟩
  | -1,  1,  0,  0 => ⟨2, by decide⟩
  | -1, -1,  0,  0 => ⟨3, by decide⟩
  |  1,  0,  1,  0 => ⟨4, by decide⟩
  |  1,  0, -1,  0 => ⟨5, by decide⟩
  | -1,  0,  1,  0 => ⟨6, by decide⟩
  | -1,  0, -1,  0 => ⟨7, by decide⟩
  |  1,  0,  0,  1 => ⟨8, by decide⟩
  |  1,  0,  0, -1 => ⟨9, by decide⟩
  | -1,  0,  0,  1 => ⟨10, by decide⟩
  | -1,  0,  0, -1 => ⟨11, by decide⟩
  |  0,  1,  1,  0 => ⟨12, by decide⟩
  |  0,  1, -1,  0 => ⟨13, by decide⟩
  |  0, -1,  1,  0 => ⟨14, by decide⟩
  |  0, -1, -1,  0 => ⟨15, by decide⟩
  |  0,  1,  0,  1 => ⟨16, by decide⟩
  |  0,  1,  0, -1 => ⟨17, by decide⟩
  |  0, -1,  0,  1 => ⟨18, by decide⟩
  |  0, -1,  0, -1 => ⟨19, by decide⟩
  |  0,  0,  1,  1 => ⟨20, by decide⟩
  |  0,  0,  1, -1 => ⟨21, by decide⟩
  |  0,  0, -1,  1 => ⟨22, by decide⟩
  |  0,  0, -1, -1 => ⟨23, by decide⟩
  | _, _, _, _ => ⟨0, by decide⟩

/-- Exact integer inner product between two `D_4` roots. -/
def d4DotZ (i j : Fin 24) : ℤ :=
  Vibe.Base.D4.root24 i 0 * Vibe.Base.D4.root24 j 0 +
  Vibe.Base.D4.root24 i 1 * Vibe.Base.D4.root24 j 1 +
  Vibe.Base.D4.root24 i 2 * Vibe.Base.D4.root24 j 2 +
  Vibe.Base.D4.root24 i 3 * Vibe.Base.D4.root24 j 3

/-- Exact Weyl reflection index `s_i(j)` on the `24` roots of `D_4`. -/
def d4ReflectIdx (i j : Fin 24) : Fin 24 :=
  let d := d4DotZ j i
  d4RootIndex
    (Vibe.Base.D4.root24 j 0 - d * Vibe.Base.D4.root24 i 0)
    (Vibe.Base.D4.root24 j 1 - d * Vibe.Base.D4.root24 i 1)
    (Vibe.Base.D4.root24 j 2 - d * Vibe.Base.D4.root24 i 2)
    (Vibe.Base.D4.root24 j 3 - d * Vibe.Base.D4.root24 i 3)

private theorem d4Bilin_root (i j : Fin 24) :
    d4Bilin (d4RootEmb i) (d4RootEmb j) = (d4DotZ i j : ℚ) := by
  change (∑ μ : Fin 4, (Vibe.Base.D4.root24 i μ : ℚ) * (Vibe.Base.D4.root24 j μ : ℚ)) =
    (d4DotZ i j : ℚ)
  rw [Fin.sum_univ_four]
  unfold d4DotZ
  simp only [Int.cast_add, Int.cast_mul]

private theorem d4_dotZ_self : ∀ i : Fin 24, d4DotZ i i = 2 := by
  decide

private theorem d4_reflectIdx_invol : ∀ i j : Fin 24, d4ReflectIdx i (d4ReflectIdx i j) = j := by
  intro i
  fin_cases i <;> decide

private theorem d4_reflectIdx_spec :
    ∀ (i j : Fin 24) (μ : Fin 4),
      Vibe.Base.D4.root24 j μ - d4DotZ j i * Vibe.Base.D4.root24 i μ =
        Vibe.Base.D4.root24 (d4ReflectIdx i j) μ := by
  intro i
  fin_cases i <;> decide

private theorem d4_dotZ_eq_two : ∀ i j : Fin 24, d4DotZ i j = 2 → i = j := by
  decide

private theorem d4_dotZ_eq_neg_two :
    ∀ (i j : Fin 24) (μ : Fin 4), d4DotZ i j = -2 →
      Vibe.Base.D4.root24 i μ = -Vibe.Base.D4.root24 j μ := by
  intro i
  fin_cases i <;> decide

/-- Canonical Mathlib `RootPairing` for the simply-laced `24`-root `D_4` root system over `ℚ^4`. -/
noncomputable def d4RootPairing : RootPairing (Fin 24) ℚ (Fin 4 → ℚ) (Fin 4 → ℚ) where
  toLinearMap := d4Bilin
  isPerfPair_toLinearMap := by exact d4Bilin_isPerfPair
  root := d4RootEmb
  coroot := d4RootEmb
  root_coroot_two i := by
    rw [d4Bilin_root, d4_dotZ_self i]
    simp only [Int.cast_ofNat]
  reflectionPerm i :=
    { toFun := d4ReflectIdx i
      invFun := d4ReflectIdx i
      left_inv := by exact d4_reflectIdx_invol i
      right_inv := by exact d4_reflectIdx_invol i }
  reflectionPerm_root i j := by
    funext μ
    rw [d4Bilin_root]
    change (Vibe.Base.D4.root24 j μ : ℚ) - (d4DotZ j i : ℚ) * (Vibe.Base.D4.root24 i μ : ℚ) =
      (Vibe.Base.D4.root24 (d4ReflectIdx i j) μ : ℚ)
    have hZ := congrArg (Int.cast : ℤ → ℚ) (d4_reflectIdx_spec i j μ)
    simpa only [Int.cast_sub, Int.cast_mul] using hZ
  reflectionPerm_coroot i j := by
    funext μ
    have hSym : d4Bilin (d4RootEmb i) (d4RootEmb j) = (d4DotZ j i : ℚ) := by
      rw [d4Bilin_root]
      have hZ : d4DotZ i j = d4DotZ j i := by
        unfold d4DotZ
        ring
      rw [hZ]
    rw [hSym]
    change (Vibe.Base.D4.root24 j μ : ℚ) - (d4DotZ j i : ℚ) * (Vibe.Base.D4.root24 i μ : ℚ) =
      (Vibe.Base.D4.root24 (d4ReflectIdx i j) μ : ℚ)
    have hZ := congrArg (Int.cast : ℤ → ℚ) (d4_reflectIdx_spec i j μ)
    simpa only [Int.cast_sub, Int.cast_mul] using hZ

/-- `d4RootPairing` spans `ℚ^4` on both root and coroot sides (`RootPairing.IsRootSystem`). -/
-- [helper]
theorem d4RootPairing_isRootSystem : d4RootPairing.IsRootSystem := by
  have hSpan : Submodule.span ℚ (Set.range d4RootPairing.root) = ⊤ := by
    rw [Submodule.eq_top_iff']
    intro v
    have hr0 : d4RootPairing.root ⟨0, by decide⟩ ∈
        Submodule.span ℚ (Set.range d4RootPairing.root) :=
      Submodule.subset_span ⟨⟨0, by decide⟩, rfl⟩
    have hr1 : d4RootPairing.root ⟨1, by decide⟩ ∈
        Submodule.span ℚ (Set.range d4RootPairing.root) :=
      Submodule.subset_span ⟨⟨1, by decide⟩, rfl⟩
    have hr4 : d4RootPairing.root ⟨4, by decide⟩ ∈
        Submodule.span ℚ (Set.range d4RootPairing.root) :=
      Submodule.subset_span ⟨⟨4, by decide⟩, rfl⟩
    have hr8 : d4RootPairing.root ⟨8, by decide⟩ ∈
        Submodule.span ℚ (Set.range d4RootPairing.root) :=
      Submodule.subset_span ⟨⟨8, by decide⟩, rfl⟩
    have hComb :
        v = ((v 0 + v 1 - v 2 - v 3) / 2 : ℚ) • d4RootPairing.root ⟨0, by decide⟩ +
            ((v 0 - v 1 - v 2 - v 3) / 2 : ℚ) • d4RootPairing.root ⟨1, by decide⟩ +
            v 2 • d4RootPairing.root ⟨4, by decide⟩ +
            v 3 • d4RootPairing.root ⟨8, by decide⟩ := by
      funext μ
      fin_cases μ
      · change v 0 =
          ((v 0 + v 1 - v 2 - v 3) / 2 : ℚ) * ((1 : ℤ) : ℚ) +
          ((v 0 - v 1 - v 2 - v 3) / 2 : ℚ) * ((1 : ℤ) : ℚ) +
          v 2 * ((1 : ℤ) : ℚ) + v 3 * ((1 : ℤ) : ℚ)
        simp only [Int.cast_one]
        ring
      · change v 1 =
          ((v 0 + v 1 - v 2 - v 3) / 2 : ℚ) * ((1 : ℤ) : ℚ) +
          ((v 0 - v 1 - v 2 - v 3) / 2 : ℚ) * ((-1 : ℤ) : ℚ) +
          v 2 * ((0 : ℤ) : ℚ) + v 3 * ((0 : ℤ) : ℚ)
        simp only [Int.cast_one, Int.cast_neg, Int.cast_zero]
        ring
      · change v 2 =
          ((v 0 + v 1 - v 2 - v 3) / 2 : ℚ) * ((0 : ℤ) : ℚ) +
          ((v 0 - v 1 - v 2 - v 3) / 2 : ℚ) * ((0 : ℤ) : ℚ) +
          v 2 * ((1 : ℤ) : ℚ) + v 3 * ((0 : ℤ) : ℚ)
        simp only [Int.cast_one, Int.cast_zero]
        ring
      · change v 3 =
          ((v 0 + v 1 - v 2 - v 3) / 2 : ℚ) * ((0 : ℤ) : ℚ) +
          ((v 0 - v 1 - v 2 - v 3) / 2 : ℚ) * ((0 : ℤ) : ℚ) +
          v 2 * ((0 : ℤ) : ℚ) + v 3 * ((1 : ℤ) : ℚ)
        simp only [Int.cast_one, Int.cast_zero]
        ring
    rw [hComb]
    exact Submodule.add_mem _
      (Submodule.add_mem _
        (Submodule.add_mem _ (Submodule.smul_mem _ _ hr0) (Submodule.smul_mem _ _ hr1))
        (Submodule.smul_mem _ _ hr4))
      (Submodule.smul_mem _ _ hr8)
  exact ⟨hSpan, hSpan⟩

/-- `d4RootPairing` is a reduced root pairing (`RootPairing.IsReduced`). -/
-- [helper]
theorem d4RootPairing_isReduced : d4RootPairing.IsReduced := by
  refine ⟨fun i j hNotInd => ?_⟩
  obtain ⟨g, hSum, k, hk⟩ := Fintype.not_linearIndependent_iff.mp hNotInd
  rw [Fin.sum_univ_two] at hSum
  have hLin : g 0 • d4RootEmb i + g 1 • d4RootEmb j = 0 := hSum
  have hEqI : g 0 * 2 + g 1 * (d4DotZ j i : ℚ) = 0 := by
    have h := congrArg (fun v => d4Bilin v (d4RootEmb i)) hLin
    simp only [map_add, map_smul, map_zero, LinearMap.add_apply, LinearMap.smul_apply,
      LinearMap.zero_apply, smul_eq_mul, d4Bilin_root, d4_dotZ_self, Int.cast_ofNat] at h
    exact h
  have hEqJ : g 0 * (d4DotZ i j : ℚ) + g 1 * 2 = 0 := by
    have h := congrArg (fun v => d4Bilin v (d4RootEmb j)) hLin
    simp only [map_add, map_smul, map_zero, LinearMap.add_apply, LinearMap.smul_apply,
      LinearMap.zero_apply, smul_eq_mul, d4Bilin_root, d4_dotZ_self, Int.cast_ofNat] at h
    exact h
  have hSym : d4DotZ j i = d4DotZ i j := by
    unfold d4DotZ
    ring
  rw [hSym] at hEqI
  have hDetQ : (4 : ℚ) - (d4DotZ i j : ℚ) ^ 2 = 0 := by
    have h0 : g 0 * ((4 : ℚ) - (d4DotZ i j : ℚ) ^ 2) = 0 := by
      linear_combination 2 * hEqI - (d4DotZ i j : ℚ) * hEqJ
    have h1 : g 1 * ((4 : ℚ) - (d4DotZ i j : ℚ) ^ 2) = 0 := by
      linear_combination -(d4DotZ i j : ℚ) * hEqI + 2 * hEqJ
    fin_cases k
    · exact (mul_eq_zero.mp h0).resolve_left hk
    · exact (mul_eq_zero.mp h1).resolve_left hk
  have hDetZ : (d4DotZ i j) ^ 2 = 4 := by
    have hQ : ((d4DotZ i j ^ 2 : ℤ) : ℚ) = ((4 : ℤ) : ℚ) := by
      simp only [Int.cast_pow, Int.cast_ofNat]
      linarith
    exact Int.cast_inj.mp hQ
  have hCases : d4DotZ i j = 2 ∨ d4DotZ i j = -2 := by
    have hFac : (d4DotZ i j - 2) * (d4DotZ i j + 2) = 0 := by linarith
    rcases mul_eq_zero.mp hFac with hPos | hNeg
    · exact Or.inl (by linarith)
    · exact Or.inr (by linarith)
  rcases hCases with hPos | hNeg
  · exact Or.inl (congrArg d4RootPairing.root (d4_dotZ_eq_two i j hPos))
  · refine Or.inr ?_
    funext μ
    change (Vibe.Base.D4.root24 i μ : ℚ) = -(Vibe.Base.D4.root24 j μ : ℚ)
    have hZ := congrArg (Int.cast : ℤ → ℚ) (d4_dotZ_eq_neg_two i j μ hNeg)
    simpa only [Int.cast_neg] using hZ

/-- `d4RootPairing` is crystallographic (`RootPairing.IsCrystallographic`). -/
-- [helper]
theorem d4RootPairing_isCrystallographic : d4RootPairing.IsCrystallographic := by
  refine ⟨fun i j => ⟨d4DotZ i j, ?_⟩⟩
  rw [eq_intCast]
  exact (d4Bilin_root i j).symm

/-! ## Section 2: `Q_8` Membership in `Matrix.specialUnitaryGroup` & `QuaternionGroup 2` Isomorphism -/

private theorem q8_det_int : ∀ g : Fin 8,
    Vibe.Base.Q8.gSub
      (Vibe.Base.Q8.gMul (Vibe.Base.Q8.matInt g 0 0) (Vibe.Base.Q8.matInt g 1 1))
      (Vibe.Base.Q8.gMul (Vibe.Base.Q8.matInt g 0 1) (Vibe.Base.Q8.matInt g 1 0)) =
    (1, 0) := by
  decide

/-- Every element of `Vibe.Base.Q8.mat` lies in Mathlib's `Matrix.specialUnitaryGroup (Fin 2) ℂ`. -/
-- [helper]
theorem q8Mat_mem_specialUnitaryGroup (g : Fin 8) :
    Vibe.Base.Q8.mat g ∈ Matrix.specialUnitaryGroup (Fin 2) ℂ := by
  rw [Matrix.mem_specialUnitaryGroup_iff]
  refine ⟨Matrix.mem_unitaryGroup_iff'.mpr ?_, ?_⟩
  · rw [Matrix.star_eq_conjTranspose]
    exact Vibe.Base.Q8.mat_unit_left g
  · rw [Matrix.det_fin_two]
    simp only [Vibe.Base.Q8.mat, Matrix.of_apply]
    rw [← Vibe.Base.Q8.gToC_mul, ← Vibe.Base.Q8.gToC_mul, ← Vibe.Base.Q8.gToC_sub, q8_det_int g]
    simp [Vibe.Base.Q8.gToC]

/-- Forward isomorphism `Fin 8 → QuaternionGroup 2` (`i ↦ a 1`, `j ↦ xa 0`, `k ↦ xa 3`). -/
def q8ToQuatGroup (g : Fin 8) : QuaternionGroup 2 :=
  match g.val with
  | 0 => QuaternionGroup.a 0
  | 1 => QuaternionGroup.a 2
  | 2 => QuaternionGroup.a 1
  | 3 => QuaternionGroup.a 3
  | 4 => QuaternionGroup.xa 0
  | 5 => QuaternionGroup.xa 2
  | 6 => QuaternionGroup.xa 3
  | _ => QuaternionGroup.xa 1

/-- Inverse isomorphism `QuaternionGroup 2 → Fin 8`. -/
def quatGroupToQ8 : QuaternionGroup 2 → Fin 8
  | QuaternionGroup.a k =>
    match k.val with
    | 0 => ⟨0, by decide⟩
    | 1 => ⟨2, by decide⟩
    | 2 => ⟨1, by decide⟩
    | _ => ⟨3, by decide⟩
  | QuaternionGroup.xa k =>
    match k.val with
    | 0 => ⟨4, by decide⟩
    | 1 => ⟨7, by decide⟩
    | 2 => ⟨5, by decide⟩
    | _ => ⟨6, by decide⟩

/-- Left inverse `quatGroupToQ8 (q8ToQuatGroup g) = g`. -/
-- [helper]
theorem q8ToQuatGroup_left_inv (g : Fin 8) : quatGroupToQ8 (q8ToQuatGroup g) = g := by
  fin_cases g <;> rfl

/-- Right inverse `q8ToQuatGroup (quatGroupToQ8 x) = x`. -/
-- [helper]
theorem q8ToQuatGroup_right_inv (x : QuaternionGroup 2) :
    q8ToQuatGroup (quatGroupToQ8 x) = x := by
  cases x with
  | a k => fin_cases k <;> rfl
  | xa k => fin_cases k <;> rfl

/-- Forward multiplication preservation `q8ToQuatGroup (Q8.mul g h) = q8ToQuatGroup g * q8ToQuatGroup h`. -/
-- [helper]
theorem q8ToQuatGroup_mul (g h : Fin 8) :
    q8ToQuatGroup (Vibe.Base.Q8.mul g h) = q8ToQuatGroup g * q8ToQuatGroup h := by
  revert g h
  decide

/-- Inverse multiplication preservation `quatGroupToQ8 (x * y) = Q8.mul (quatGroupToQ8 x) (quatGroupToQ8 y)`. -/
-- [helper]
theorem quatGroupToQ8_mul (x y : QuaternionGroup 2) :
    quatGroupToQ8 (x * y) = Vibe.Base.Q8.mul (quatGroupToQ8 x) (quatGroupToQ8 y) := by
  have h := congrArg quatGroupToQ8 (q8ToQuatGroup_mul (quatGroupToQ8 x) (quatGroupToQ8 y))
  rw [q8ToQuatGroup_left_inv, q8ToQuatGroup_right_inv, q8ToQuatGroup_right_inv] at h
  exact h.symm

/-- Faithful group homomorphism embedding Mathlib's `QuaternionGroup 2` into
    `Matrix.specialUnitaryGroup (Fin 2) ℂ` via `Vibe.Base.Q8.mat`. -/
noncomputable def quatGroupToSU2 : QuaternionGroup 2 →* Matrix.specialUnitaryGroup (Fin 2) ℂ where
  toFun x := ⟨Vibe.Base.Q8.mat (quatGroupToQ8 x), q8Mat_mem_specialUnitaryGroup (quatGroupToQ8 x)⟩
  map_one' := Subtype.ext Vibe.Base.Q8.mat_zero
  map_mul' x y := Subtype.ext (by
    change Vibe.Base.Q8.mat (quatGroupToQ8 (x * y)) =
      Vibe.Base.Q8.mat (quatGroupToQ8 x) * Vibe.Base.Q8.mat (quatGroupToQ8 y)
    rw [quatGroupToQ8_mul, Vibe.Base.Q8.mat_mul])

private theorem q8_matInt_inj :
    ∀ g h : Fin 8,
      (∀ i j : Fin 2, Vibe.Base.Q8.matInt g i j = Vibe.Base.Q8.matInt h i j) → g = h := by
  decide

private theorem gToC_inj {x y : ℤ × ℤ} (h : Vibe.Base.Q8.gToC x = Vibe.Base.Q8.gToC y) :
    x = y := by
  have hRe : (x.1 : ℝ) = (y.1 : ℝ) := by
    have h1 := congrArg Complex.re h
    simpa [Vibe.Base.Q8.gToC] using h1
  have hIm : (x.2 : ℝ) = (y.2 : ℝ) := by
    have h2 := congrArg Complex.im h
    simpa [Vibe.Base.Q8.gToC] using h2
  exact Prod.ext (Int.cast_inj.mp hRe) (Int.cast_inj.mp hIm)

/-- Faithfulness (injectivity) of `quatGroupToSU2`. -/
-- [helper]
theorem quatGroupToSU2_injective : Function.Injective quatGroupToSU2 := by
  intro x y hxy
  have hMat : Vibe.Base.Q8.mat (quatGroupToQ8 x) = Vibe.Base.Q8.mat (quatGroupToQ8 y) :=
    congrArg Subtype.val hxy
  have hQ8 : quatGroupToQ8 x = quatGroupToQ8 y := by
    apply q8_matInt_inj
    intro i j
    have hij := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => M i j) hMat
    exact gToC_inj hij
  have hEq := congrArg q8ToQuatGroup hQ8
  rwa [q8ToQuatGroup_right_inv, q8ToQuatGroup_right_inv] at hEq

/-! ## Section 3: Generic `(m + n) × (m + n)` Block-Triangular Nelson-Barr Real Determinant -/

/-- Generic `(m + n) × (m + n)` lower-block-triangular complex Nelson-Barr real-determinant theorem:
    for ANY real blocks `A ∈ M_m(ℝ)`, `D ∈ M_n(ℝ)` and ANY complex CP-violating block
    `C ∈ M_{n × m}(ℂ)`, the determinant of `fromBlocks (A.map ofReal) 0 C (D.map ofReal)` equals
    `((A.det * D.det : ℝ) : ℂ)` and has zero imaginary part. -/
-- [helper]
theorem det_block_lower_triangular_real {m n : Type*}
    [Fintype m] [DecidableEq m] [Fintype n] [DecidableEq n]
    (A : Matrix m m ℝ) (C : Matrix n m ℂ) (D : Matrix n n ℝ) :
    (Matrix.fromBlocks (A.map Complex.ofReal) (0 : Matrix m n ℂ) C (D.map Complex.ofReal)).det =
      ((A.det * D.det : ℝ) : ℂ) ∧
    ((Matrix.fromBlocks (A.map Complex.ofReal) (0 : Matrix m n ℂ) C (D.map Complex.ofReal)).det).im =
      0 := by
  have hDet :
      (Matrix.fromBlocks (A.map Complex.ofReal) (0 : Matrix m n ℂ) C (D.map Complex.ofReal)).det =
        ((A.det * D.det : ℝ) : ℂ) := by
    rw [Matrix.det_fromBlocks_zero₁₂]
    have hA : (A.map Complex.ofReal).det = (A.det : ℂ) :=
      (Complex.ofRealHom.map_det A).symm
    have hD : (D.map Complex.ofReal).det = (D.det : ℂ) :=
      (Complex.ofRealHom.map_det D).symm
    rw [hA, hD, Complex.ofReal_mul]
  exact ⟨hDet, by rw [hDet, Complex.ofReal_im]⟩

/-! ## Section 4: Hermitian Schur-Complement & `2 × 2` / `3 × 3` Sylvester `Matrix.PosDef` Criteria -/

private theorem inv_pos_of_starOrdered {K : Type*}
    [Field K] [PartialOrder K] [StarRing K] [StarOrderedRing K]
    {a : K} (ha : 0 < a) : 0 < a⁻¹ := by
  have haNe : a ≠ 0 := ne_of_gt ha
  have hStar : star a = a := ha.le.star_eq
  have hStarInv : star a⁻¹ = a⁻¹ := by rw [star_inv₀, hStar]
  have hEq : star a⁻¹ * a * a⁻¹ = a⁻¹ := by
    rw [hStarInv, inv_mul_cancel₀ haNe, one_mul]
  have hNonneg : 0 ≤ a⁻¹ := by
    rw [← hEq]
    exact star_left_conjugate_nonneg ha.le a⁻¹
  exact lt_of_le_of_ne hNonneg (Ne.symm (inv_ne_zero haNe))

private theorem posDef_fin1 {K : Type*}
    [Field K] [PartialOrder K] [StarRing K] [StarOrderedRing K]
    (A : Matrix (Fin 1) (Fin 1) K) (h : 0 < A 0 0) : A.PosDef := by
  have hEq : A = Matrix.diagonal (fun _ : Fin 1 => A 0 0) := by
    ext i j
    fin_cases i
    fin_cases j
    simp [Matrix.diagonal]
  rw [hEq, Matrix.posDef_diagonal_iff]
  intro _
  exact h

/-- Block Schur-complement positive-definiteness bridge built on Mathlib's
    `Matrix.PosDef.fromBlocks₁₁`, `Matrix.det_fromBlocks₁₁`, and
    `Matrix.PosSemidef.posDef_iff_det_ne_zero`. -/
-- [helper]
theorem posDef_fromBlocks11 {m n K : Type*}
    [Fintype m] [DecidableEq m] [Fintype n] [DecidableEq n]
    [Field K] [PartialOrder K] [StarRing K] [StarOrderedRing K]
    {A : Matrix m m K} (B : Matrix m n K) (D : Matrix n n K)
    (hA : A.PosDef) (hS : (D - Bᴴ * A⁻¹ * B).PosDef) :
    (Matrix.fromBlocks A B Bᴴ D).PosDef := by
  let _ : Invertible A := hA.isUnit.invertible
  have hPSD : (Matrix.fromBlocks A B Bᴴ D).PosSemidef :=
    (hA.fromBlocks₁₁ B D).mpr hS.posSemidef
  have hADet : A.det ≠ 0 := ((Matrix.isUnit_iff_isUnit_det A).mp hA.isUnit).ne_zero
  have hSDet : (D - Bᴴ * A⁻¹ * B).det ≠ 0 :=
    ((Matrix.isUnit_iff_isUnit_det _).mp hS.isUnit).ne_zero
  have hDet : (Matrix.fromBlocks A B Bᴴ D).det ≠ 0 := by
    rw [Matrix.det_fromBlocks₁₁, Matrix.invOf_eq_nonsing_inv]
    exact mul_ne_zero hADet hSDet
  exact hPSD.posDef_iff_det_ne_zero.mpr hDet

/-- Reusable `2 × 2` Hermitian Sylvester criterion yielding genuine Mathlib `Matrix.PosDef`
    (instantiates immediately over `ℝ` and over `ℂ` under `ComplexOrder`). -/
-- [helper]
theorem posDef_fin2_sylvester {K : Type*}
    [Field K] [PartialOrder K] [StarRing K] [StarOrderedRing K] [PosMulStrictMono K]
    (M : Matrix (Fin 2) (Fin 2) K)
    (hHerm : M.IsHermitian)
    (h1 : 0 < M 0 0)
    (h2 : 0 < M.det) :
    M.PosDef := by
  let e : Fin 1 ⊕ Fin 1 ≃ Fin 2 :=
    { toFun := Sum.elim (fun _ => 0) (fun _ => 1)
      invFun := fun i => if i = 0 then Sum.inl 0 else Sum.inr 0
      left_inv := fun x => by
        rcases x with i | i
        · rw [Fin.eq_zero i]; rfl
        · rw [Fin.eq_zero i]; rfl
      right_inv := fun i => by fin_cases i <;> rfl }
  let A : Matrix (Fin 1) (Fin 1) K := Matrix.of fun _ _ => M 0 0
  let B : Matrix (Fin 1) (Fin 1) K := Matrix.of fun _ _ => M 0 1
  let D : Matrix (Fin 1) (Fin 1) K := Matrix.of fun _ _ => M 1 1
  have hSub : M.submatrix e e = Matrix.fromBlocks A B Bᴴ D := by
    ext x y
    rcases x with i | i <;> rcases y with j | j
    · rfl
    · rfl
    · change M 1 0 = star (M 0 1)
      exact (hHerm.apply 1 0).symm
    · rfl
  have hA : A.PosDef := posDef_fin1 A h1
  let _ : Invertible A := hA.isUnit.invertible
  have hADet : A.det = M 0 0 := Matrix.det_fin_one A
  have hMulEq : M.det = M 0 0 * (D - Bᴴ * A⁻¹ * B) 0 0 := by
    have hDetBlock := Matrix.det_fromBlocks₁₁ A B Bᴴ D
    rw [← hSub, Matrix.det_submatrix_equiv_self, hADet, Matrix.invOf_eq_nonsing_inv,
      Matrix.det_fin_one] at hDetBlock
    exact hDetBlock
  have hM00Ne : M 0 0 ≠ 0 := ne_of_gt h1
  have hSEq : (D - Bᴴ * A⁻¹ * B) 0 0 = (M 0 0)⁻¹ * M.det := by
    rw [hMulEq, ← mul_assoc, inv_mul_cancel₀ hM00Ne, one_mul]
  have hS : (D - Bᴴ * A⁻¹ * B).PosDef :=
    posDef_fin1 _ (by rw [hSEq]; exact mul_pos (inv_pos_of_starOrdered h1) h2)
  have hSubPD : (M.submatrix e e).PosDef := by
    rw [hSub]
    exact posDef_fromBlocks11 B D hA hS
  simpa only [Matrix.submatrix_submatrix, Equiv.self_comp_symm, Matrix.submatrix_id_id] using
    hSubPD.submatrix e.symm.injective

/-- Reusable `3 × 3` Hermitian Sylvester criterion yielding genuine Mathlib `Matrix.PosDef`
    from strict positivity of the three leading principal minors (`M 0 0`,
    `M 0 0 * M 1 1 - M 0 1 * M 1 0`, and `M.det`). -/
-- [helper]
theorem posDef_fin3_sylvester {K : Type*}
    [Field K] [PartialOrder K] [StarRing K] [StarOrderedRing K] [PosMulStrictMono K]
    (M : Matrix (Fin 3) (Fin 3) K)
    (hHerm : M.IsHermitian)
    (h1 : 0 < M 0 0)
    (h2 : 0 < M 0 0 * M 1 1 - M 0 1 * M 1 0)
    (h3 : 0 < M.det) :
    M.PosDef := by
  let e : Fin 2 ⊕ Fin 1 ≃ Fin 3 :=
    { toFun := Sum.elim Fin.castSucc (fun _ => 2)
      invFun := fun i => if h : i.val < 2 then Sum.inl ⟨i.val, h⟩ else Sum.inr 0
      left_inv := fun x => by
        rcases x with i | i
        · fin_cases i <;> rfl
        · rw [Fin.eq_zero i]; rfl
      right_inv := fun i => by fin_cases i <;> rfl }
  let A : Matrix (Fin 2) (Fin 2) K := M.submatrix Fin.castSucc Fin.castSucc
  let B : Matrix (Fin 2) (Fin 1) K := Matrix.of fun i _ => M i.castSucc 2
  let D : Matrix (Fin 1) (Fin 1) K := Matrix.of fun _ _ => M 2 2
  have hSub : M.submatrix e e = Matrix.fromBlocks A B Bᴴ D := by
    ext x y
    rcases x with i | i <;> rcases y with j | j
    · rfl
    · rfl
    · change M 2 j.castSucc = star (M j.castSucc 2)
      exact (hHerm.apply 2 j.castSucc).symm
    · rfl
  have hADetEq : A.det = M 0 0 * M 1 1 - M 0 1 * M 1 0 := by
    rw [Matrix.det_fin_two]
    rfl
  have hADetPos : 0 < A.det := by
    rw [hADetEq]
    exact h2
  have hA : A.PosDef := posDef_fin2_sylvester A (hHerm.submatrix Fin.castSucc) h1 hADetPos
  let _ : Invertible A := hA.isUnit.invertible
  have hMulEq : M.det = A.det * (D - Bᴴ * A⁻¹ * B) 0 0 := by
    have hDetBlock := Matrix.det_fromBlocks₁₁ A B Bᴴ D
    rw [← hSub, Matrix.det_submatrix_equiv_self, Matrix.invOf_eq_nonsing_inv,
      Matrix.det_fin_one] at hDetBlock
    exact hDetBlock
  have hADetNe : A.det ≠ 0 := ne_of_gt hADetPos
  have hSEq : (D - Bᴴ * A⁻¹ * B) 0 0 = (A.det)⁻¹ * M.det := by
    rw [hMulEq, ← mul_assoc, inv_mul_cancel₀ hADetNe, one_mul]
  have hS : (D - Bᴴ * A⁻¹ * B).PosDef :=
    posDef_fin1 _ (by rw [hSEq]; exact mul_pos (inv_pos_of_starOrdered hADetPos) h3)
  have hSubPD : (M.submatrix e e).PosDef := by
    rw [hSub]
    exact posDef_fromBlocks11 B D hA hS
  simpa only [Matrix.submatrix_submatrix, Equiv.self_comp_symm, Matrix.submatrix_id_id] using
    hSubPD.submatrix e.symm.injective

/-! ## Section 5: Mathlib Cyclotomic Polynomials & Complex Primitive Roots -/

/-- Exact third cyclotomic polynomial `Φ_3(X) = X^2 + X + 1` over `ℤ`. -/
-- [helper]
theorem cyclotomic_three_int :
    Polynomial.cyclotomic 3 ℤ = Polynomial.X ^ 2 + Polynomial.X + 1 :=
  Polynomial.cyclotomic_three ℤ

/-- Exact ninth cyclotomic polynomial `Φ_9(X) = X^6 + X^3 + 1` over `ℤ`. -/
-- [helper]
theorem cyclotomic_nine_int :
    Polynomial.cyclotomic 9 ℤ = Polynomial.X ^ 6 + Polynomial.X ^ 3 + 1 := by
  have h : Polynomial.cyclotomic (3 ^ (1 + 1)) ℤ =
      ∑ i ∈ Finset.range 3, ((Polynomial.X : Polynomial ℤ) ^ (3 ^ 1)) ^ i :=
    Polynomial.cyclotomic_prime_pow_eq_geom_sum Nat.prime_three
  change Polynomial.cyclotomic (3 ^ (1 + 1)) ℤ = _
  rw [h, Finset.sum_range_succ, Finset.sum_range_succ, Finset.sum_range_succ,
    Finset.sum_range_zero]
  simp only [pow_zero, pow_one, zero_add]
  ring

/-- Primitive complex cube root of unity `ω = exp(2 π i / 3)`. -/
-- [helper]
theorem isPrimitiveRoot_omega_complex :
    IsPrimitiveRoot (Complex.exp (2 * Real.pi * Complex.I / 3)) 3 := by
  have h := Complex.isPrimitiveRoot_exp 3 (by decide)
  rw [Nat.cast_ofNat] at h
  exact h

/-- Primitive complex 9th root of unity `ζ_9 = exp(2 π i / 9)`. -/
-- [helper]
theorem isPrimitiveRoot_zeta9_complex :
    IsPrimitiveRoot (Complex.exp (2 * Real.pi * Complex.I / 9)) 9 := by
  have h := Complex.isPrimitiveRoot_exp 9 (by decide)
  rw [Nat.cast_ofNat] at h
  exact h

/-- Primitive complex 18th root of unity `ζ_18 = exp(2 π i / 18)`. -/
-- [helper]
theorem isPrimitiveRoot_zeta18_complex :
    IsPrimitiveRoot (Complex.exp (2 * Real.pi * Complex.I / 18)) 18 := by
  have h := Complex.isPrimitiveRoot_exp 18 (by decide)
  rw [Nat.cast_ofNat] at h
  exact h

/-- Complex primitive 9th root `ζ_9` vanishes under `Polynomial.aeval` on `Φ_9 ∈ ℤ[X]`. -/
-- [helper]
theorem zeta9_aeval_cyclotomic9 :
    Polynomial.aeval (Complex.exp (2 * Real.pi * Complex.I / 9)) (Polynomial.cyclotomic 9 ℤ) = 0 := by
  rw [← Polynomial.eval_map_algebraMap, Polynomial.map_cyclotomic]
  exact isPrimitiveRoot_zeta9_complex.isRoot_cyclotomic (by decide)

/-- Complex primitive 18th root `ζ_18` has exact unit modulus `‖ζ_18‖ = 1`. -/
-- [helper]
theorem zeta18_norm_eq_one :
    ‖Complex.exp (2 * Real.pi * Complex.I / 18)‖ = 1 :=
  isPrimitiveRoot_zeta18_complex.norm'_eq_one (by decide)

/-! ## Section 6: Binary Tetrahedral `2T` ↔ `SL(2, ZMod 3)` ↔ `Quaternion` ↔ `SU(2)` -/

/-- Canonical embedding `Fin 24 → Matrix.SpecialLinearGroup (Fin 2) (ZMod 3)` wrapping `sl23Mat`. -/
def sl23ToSL (g : Fin 24) : Matrix.SpecialLinearGroup (Fin 2) (ZMod 3) :=
  ⟨Vibe.Base.BinaryTetrahedral.sl23Mat g, Vibe.Base.BinaryTetrahedral.sl23Mat_det_one g⟩

/-- Bijectivity of `sl23ToSL : Fin 24 → Matrix.SpecialLinearGroup (Fin 2) (ZMod 3)`. -/
-- [helper]
theorem sl23ToSL_bijective : Function.Bijective sl23ToSL := by
  refine ⟨?_, ?_⟩
  · intro g h hgh
    exact Vibe.Base.BinaryTetrahedral.sl23Mat_inj (congrArg Subtype.val hgh)
  · intro A
    obtain ⟨g, hg⟩ := Vibe.Base.BinaryTetrahedral.sl23Mat_surj A.val A.prop
    exact ⟨g, Subtype.ext hg⟩

/-- Canonical bijection `Fin 24 ≃ Matrix.SpecialLinearGroup (Fin 2) (ZMod 3)`. -/
noncomputable def sl23EquivSL : Fin 24 ≃ Matrix.SpecialLinearGroup (Fin 2) (ZMod 3) :=
  Equiv.ofBijective sl23ToSL sl23ToSL_bijective

private theorem sl23EquivSL_symm_one : sl23EquivSL.symm 1 = 0 := by
  apply sl23EquivSL.injective
  rw [Equiv.apply_symm_apply]
  apply Subtype.ext
  exact Vibe.Base.BinaryTetrahedral.sl23Mat_zero.symm

private theorem sl23EquivSL_symm_mul (A B : Matrix.SpecialLinearGroup (Fin 2) (ZMod 3)) :
    sl23EquivSL.symm (A * B) =
      Vibe.Base.BinaryTetrahedral.sl23Mul (sl23EquivSL.symm A) (sl23EquivSL.symm B) := by
  apply sl23EquivSL.injective
  rw [Equiv.apply_symm_apply]
  apply Subtype.ext
  change A.val * B.val =
    Vibe.Base.BinaryTetrahedral.sl23Mat
      (Vibe.Base.BinaryTetrahedral.sl23Mul (sl23EquivSL.symm A) (sl23EquivSL.symm B))
  rw [Vibe.Base.BinaryTetrahedral.sl23Mat_mul]
  have hA : Vibe.Base.BinaryTetrahedral.sl23Mat (sl23EquivSL.symm A) = A.val :=
    congrArg Subtype.val (sl23EquivSL.apply_symm_apply A)
  have hB : Vibe.Base.BinaryTetrahedral.sl23Mat (sl23EquivSL.symm B) = B.val :=
    congrArg Subtype.val (sl23EquivSL.apply_symm_apply B)
  rw [hA, hB]

/-- Faithful group homomorphism embedding Mathlib's `Matrix.SpecialLinearGroup (Fin 2) (ZMod 3)`
    into `Matrix.specialUnitaryGroup (Fin 2) ℂ` via `Vibe.Base.BinaryTetrahedral.rep2`. -/
noncomputable def sl23ToSU2 :
    Matrix.SpecialLinearGroup (Fin 2) (ZMod 3) →* Matrix.specialUnitaryGroup (Fin 2) ℂ where
  toFun A :=
    ⟨Vibe.Base.BinaryTetrahedral.rep2 (sl23EquivSL.symm A),
      Vibe.Base.BinaryTetrahedral.rep2_mem_specialUnitaryGroup (sl23EquivSL.symm A)⟩
  map_one' := by
    apply Subtype.ext
    change Vibe.Base.BinaryTetrahedral.rep2 (sl23EquivSL.symm 1) = 1
    rw [sl23EquivSL_symm_one, Vibe.Base.BinaryTetrahedral.rep2_zero]
  map_mul' A B := by
    apply Subtype.ext
    change Vibe.Base.BinaryTetrahedral.rep2 (sl23EquivSL.symm (A * B)) =
      Vibe.Base.BinaryTetrahedral.rep2 (sl23EquivSL.symm A) *
        Vibe.Base.BinaryTetrahedral.rep2 (sl23EquivSL.symm B)
    rw [sl23EquivSL_symm_mul, Vibe.Base.BinaryTetrahedral.rep2_mul]

private theorem rep2Int_inj :
    ∀ g h : Fin 24,
      (∀ i j : Fin 2,
        Vibe.Base.BinaryTetrahedral.rep2Int g i j =
          Vibe.Base.BinaryTetrahedral.rep2Int h i j) → g = h := by
  decide

/-- Faithfulness (injectivity) of `sl23ToSU2`. -/
-- [helper]
theorem sl23ToSU2_injective : Function.Injective sl23ToSU2 := by
  intro A B hAB
  have hMat :
      Vibe.Base.BinaryTetrahedral.rep2 (sl23EquivSL.symm A) =
        Vibe.Base.BinaryTetrahedral.rep2 (sl23EquivSL.symm B) :=
    congrArg Subtype.val hAB
  have hIdx : sl23EquivSL.symm A = sl23EquivSL.symm B := by
    apply rep2Int_inj
    intro i j
    have hij :
        (1 / 2 : ℂ) *
            Vibe.Base.Q8.gToC (Vibe.Base.BinaryTetrahedral.rep2Int (sl23EquivSL.symm A) i j) =
          (1 / 2 : ℂ) *
            Vibe.Base.Q8.gToC (Vibe.Base.BinaryTetrahedral.rep2Int (sl23EquivSL.symm B) i j) :=
      congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => M i j) hMat
    have hHalfNe : (1 / 2 : ℂ) ≠ 0 := by norm_num
    exact gToC_inj (mul_left_cancel₀ hHalfNe hij)
  exact sl23EquivSL.symm.injective hIdx

/-- Canonical embedding of doubled integer Hurwitz quaternions `Quat2` into Mathlib's
    `Quaternion ℚ`, sending `(a, b, c, d)` to `(a/2, b/2, c/2, d/2)`. -/
def quat2ToRatQuat (q : Vibe.Base.BinaryTetrahedral.Quat2) : Quaternion ℚ :=
  ⟨(q.a : ℚ) / 2, (q.b : ℚ) / 2, (q.c : ℚ) / 2, (q.d : ℚ) / 2⟩

/-- Every 24-element Hurwitz unit `hurwitz2T i` has exact unit norm `Quaternion.normSq = 1`
    in Mathlib's `Quaternion ℚ`. -/
-- [helper]
theorem hurwitz2T_ratQuat_normSq (i : Fin 24) :
    Quaternion.normSq (quat2ToRatQuat (Vibe.Base.BinaryTetrahedral.hurwitz2T i)) = 1 := by
  have hZ :
      Vibe.Base.BinaryTetrahedral.quat2Norm4 (Vibe.Base.BinaryTetrahedral.hurwitz2T i) = 4 :=
    Vibe.Base.BinaryTetrahedral.hurwitz2T_norm4 _ (Vibe.Base.BinaryTetrahedral.hurwitz2T_mem i)
  have hQ :
      ((Vibe.Base.BinaryTetrahedral.quat2Norm4
        (Vibe.Base.BinaryTetrahedral.hurwitz2T i) : ℤ) : ℚ) = 4 := by
    rw [hZ]
    norm_num
  unfold Vibe.Base.BinaryTetrahedral.quat2Norm4 Vibe.Base.BinaryTetrahedral.quat2Dot at hQ
  simp only [Int.cast_add, Int.cast_mul] at hQ
  rw [Quaternion.normSq_def']
  dsimp only [quat2ToRatQuat]
  linear_combination (1 / 4 : ℚ) * hQ

/-- Exact multiplication preservation of `quat2ToRatQuat` on all `24 × 24` Hurwitz units. -/
-- [helper]
theorem hurwitz2T_ratQuat_mul (i j : Fin 24) :
    quat2ToRatQuat
        (Vibe.Base.BinaryTetrahedral.quat2Mul
          (Vibe.Base.BinaryTetrahedral.hurwitz2T i)
          (Vibe.Base.BinaryTetrahedral.hurwitz2T j)) =
      quat2ToRatQuat (Vibe.Base.BinaryTetrahedral.hurwitz2T i) *
        quat2ToRatQuat (Vibe.Base.BinaryTetrahedral.hurwitz2T j) := by
  have hHalf : ∀ k : ℤ, k % 2 = 0 → ((k / 2 : ℤ) : ℚ) / 2 = (k : ℚ) / 4 := fun k hk => by
    have hZ : 2 * (k / 2) = k := by omega
    have hQ : (2 : ℚ) * ((k / 2 : ℤ) : ℚ) = (k : ℚ) := by
      have h := congrArg (Int.cast : ℤ → ℚ) hZ
      simpa only [Int.cast_mul, Int.cast_ofNat] using h
    linarith
  have hEven :=
    Vibe.Base.BinaryTetrahedral.hurwitz2T_mul_even
      (Vibe.Base.BinaryTetrahedral.hurwitz2T i)
      (Vibe.Base.BinaryTetrahedral.hurwitz2T_mem i)
      (Vibe.Base.BinaryTetrahedral.hurwitz2T j)
      (Vibe.Base.BinaryTetrahedral.hurwitz2T_mem j)
  unfold Vibe.Base.BinaryTetrahedral.quat2IsEven at hEven
  have ⟨ha, hb, hc, hd⟩ := of_decide_eq_true hEven
  apply Quaternion.ext
  · change (((Vibe.Base.BinaryTetrahedral.quat2RawMul
      (Vibe.Base.BinaryTetrahedral.hurwitz2T i)
      (Vibe.Base.BinaryTetrahedral.hurwitz2T j)).a / 2 : ℤ) : ℚ) / 2 =
        (quat2ToRatQuat (Vibe.Base.BinaryTetrahedral.hurwitz2T i) *
          quat2ToRatQuat (Vibe.Base.BinaryTetrahedral.hurwitz2T j)).re
    rw [hHalf _ ha, Quaternion.re_mul]
    dsimp only [Vibe.Base.BinaryTetrahedral.quat2RawMul, quat2ToRatQuat]
    simp only [Int.cast_sub, Int.cast_mul]
    ring
  · change (((Vibe.Base.BinaryTetrahedral.quat2RawMul
      (Vibe.Base.BinaryTetrahedral.hurwitz2T i)
      (Vibe.Base.BinaryTetrahedral.hurwitz2T j)).b / 2 : ℤ) : ℚ) / 2 =
        (quat2ToRatQuat (Vibe.Base.BinaryTetrahedral.hurwitz2T i) *
          quat2ToRatQuat (Vibe.Base.BinaryTetrahedral.hurwitz2T j)).imI
    rw [hHalf _ hb, Quaternion.imI_mul]
    dsimp only [Vibe.Base.BinaryTetrahedral.quat2RawMul, quat2ToRatQuat]
    simp only [Int.cast_add, Int.cast_sub, Int.cast_mul]
    ring
  · change (((Vibe.Base.BinaryTetrahedral.quat2RawMul
      (Vibe.Base.BinaryTetrahedral.hurwitz2T i)
      (Vibe.Base.BinaryTetrahedral.hurwitz2T j)).c / 2 : ℤ) : ℚ) / 2 =
        (quat2ToRatQuat (Vibe.Base.BinaryTetrahedral.hurwitz2T i) *
          quat2ToRatQuat (Vibe.Base.BinaryTetrahedral.hurwitz2T j)).imJ
    rw [hHalf _ hc, Quaternion.imJ_mul]
    dsimp only [Vibe.Base.BinaryTetrahedral.quat2RawMul, quat2ToRatQuat]
    simp only [Int.cast_add, Int.cast_sub, Int.cast_mul]
    ring
  · change (((Vibe.Base.BinaryTetrahedral.quat2RawMul
      (Vibe.Base.BinaryTetrahedral.hurwitz2T i)
      (Vibe.Base.BinaryTetrahedral.hurwitz2T j)).d / 2 : ℤ) : ℚ) / 2 =
        (quat2ToRatQuat (Vibe.Base.BinaryTetrahedral.hurwitz2T i) *
          quat2ToRatQuat (Vibe.Base.BinaryTetrahedral.hurwitz2T j)).imK
    rw [hHalf _ hd, Quaternion.imK_mul]
    dsimp only [Vibe.Base.BinaryTetrahedral.quat2RawMul, quat2ToRatQuat]
    simp only [Int.cast_add, Int.cast_sub, Int.cast_mul]
    ring

/-- Canonical `2 × 2` complex matrix representation of a real quaternion `q = a + b i + c j + d k`. -/
noncomputable def mat2OfRealQuat (q : Quaternion ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(q.re : ℂ) + (q.imI : ℂ) * Complex.I, (q.imJ : ℂ) + (q.imK : ℂ) * Complex.I;
     -(q.imJ : ℂ) + (q.imK : ℂ) * Complex.I, (q.re : ℂ) - (q.imI : ℂ) * Complex.I]

/-- Multiplicative homomorphism `mat2OfRealQuat (p * q) = mat2OfRealQuat p * mat2OfRealQuat q`. -/
-- [helper]
theorem mat2OfRealQuat_mul (p q : Quaternion ℝ) :
    mat2OfRealQuat (p * q) = mat2OfRealQuat p * mat2OfRealQuat q := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_two]
  fin_cases i <;> fin_cases j <;>
    apply Complex.ext <;> simp [mat2OfRealQuat] <;> ring

private theorem mat2OfRealQuat_one :
    mat2OfRealQuat 1 = (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j
  · change ((1 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) * Complex.I = 1; simp
  · change ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) * Complex.I = 0; simp
  · change -((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) * Complex.I = 0; simp
  · change ((1 : ℝ) : ℂ) - ((0 : ℝ) : ℂ) * Complex.I = 1; simp

private theorem mat2OfRealQuat_conjTranspose (q : Quaternion ℝ) :
    (mat2OfRealQuat q)ᴴ = mat2OfRealQuat (star q) := by
  ext i j
  rw [Matrix.conjTranspose_apply]
  fin_cases i <;> fin_cases j <;>
    apply Complex.ext <;> simp [mat2OfRealQuat]

/-- Every unit real quaternion (`Quaternion.normSq q = 1`) maps into Mathlib's
    `Matrix.specialUnitaryGroup (Fin 2) ℂ`. -/
-- [helper]
theorem realQuatToSU2 (q : Quaternion ℝ) (hq : Quaternion.normSq q = 1) :
    mat2OfRealQuat q ∈ Matrix.specialUnitaryGroup (Fin 2) ℂ := by
  rw [Matrix.mem_specialUnitaryGroup_iff]
  refine ⟨Matrix.mem_unitaryGroup_iff'.mpr ?_, ?_⟩
  · rw [Matrix.star_eq_conjTranspose, mat2OfRealQuat_conjTranspose, ← mat2OfRealQuat_mul,
      Quaternion.star_mul_self, hq, Quaternion.coe_one, mat2OfRealQuat_one]
  · rw [Matrix.det_fin_two]
    have hNorm : q.re ^ 2 + q.imI ^ 2 + q.imJ ^ 2 + q.imK ^ 2 = 1 := by
      rw [← Quaternion.normSq_def']
      exact hq
    apply Complex.ext
    · simp [mat2OfRealQuat]
      linear_combination hNorm
    · simp [mat2OfRealQuat]
      ring

/-! ## Section 7: Discrete `O^+(4,1; Zsqrtd 2)` Lorentz Preservation & Continuous `SO^+(3,1)` Boosts -/

/-- Exact doubled `{3,4,3,4}` Coxeter Lorentzian Gram matrix `2 B` over Mathlib's `Zsqrtd 2`
    (`det(2 B) = -2`), matching `Vibe.twiceGram` entry-for-entry. -/
def twiceGramZsqrtd : Matrix (Fin 5) (Fin 5) (Zsqrtd 2) :=
  Matrix.of fun i j : Fin 5 =>
    match i.val, j.val with
    | 0, 0 => ⟨2, 0⟩
    | 0, 1 => ⟨-1, 0⟩
    | 1, 0 => ⟨-1, 0⟩
    | 1, 1 => ⟨2, 0⟩
    | 1, 2 => ⟨0, -1⟩
    | 2, 1 => ⟨0, -1⟩
    | 2, 2 => ⟨2, 0⟩
    | 2, 3 => ⟨-1, 0⟩
    | 3, 2 => ⟨-1, 0⟩
    | 3, 3 => ⟨2, 0⟩
    | 3, 4 => ⟨0, -1⟩
    | 4, 3 => ⟨0, -1⟩
    | 4, 4 => ⟨2, 0⟩
    | _, _ => ⟨0, 0⟩

/-- Lorentzian form preservation predicate `Mᵀ * (2 B) * M = 2 B` over `Zsqrtd 2`. -/
def IsLorentzZsqrtd (M : Matrix (Fin 5) (Fin 5) (Zsqrtd 2)) : Prop :=
  Mᵀ * twiceGramZsqrtd * M = twiceGramZsqrtd

/-- Exact nonzero determinant `det(twiceGramZsqrtd) = -2` in `Zsqrtd 2`. -/
-- [helper]
theorem twiceGramZsqrtd_det : twiceGramZsqrtd.det = (-2 : Zsqrtd 2) := by
  rw [Matrix.det_succ_row_zero, Fin.sum_univ_five]
  have h02 : twiceGramZsqrtd 0 2 = 0 := rfl
  have h03 : twiceGramZsqrtd 0 3 = 0 := rfl
  have h04 : twiceGramZsqrtd 0 4 = 0 := rfl
  rw [h02, h03, h04]
  simp only [mul_zero, zero_mul, add_zero]
  rw [Vibe.Base.LA.det_fin4_eq_sum, Vibe.Base.LA.det_fin4_eq_sum]
  decide

/-- The identity matrix preserves `twiceGramZsqrtd`. -/
-- [helper]
theorem isLorentzZsqrtd_one : IsLorentzZsqrtd 1 := by
  unfold IsLorentzZsqrtd
  rw [Matrix.transpose_one, Matrix.one_mul, Matrix.mul_one]

/-- Multiplicative closure of `IsLorentzZsqrtd` over `Matrix (Fin 5) (Fin 5) (Zsqrtd 2)`. -/
-- [helper]
theorem isLorentzZsqrtd_mul (A B : Matrix (Fin 5) (Fin 5) (Zsqrtd 2))
    (hA : IsLorentzZsqrtd A) (hB : IsLorentzZsqrtd B) :
    IsLorentzZsqrtd (A * B) := by
  unfold IsLorentzZsqrtd at hA hB ⊢
  rw [Matrix.transpose_mul]
  calc Bᵀ * Aᵀ * twiceGramZsqrtd * (A * B)
      = Bᵀ * (Aᵀ * twiceGramZsqrtd * A) * B := by simp only [Matrix.mul_assoc]
    _ = Bᵀ * twiceGramZsqrtd * B := by rw [hA]
    _ = twiceGramZsqrtd := hB

private theorem two_not_sq_int (n : ℤ) : (2 : ℤ) ≠ n * n := by
  intro h
  have hLo : -1 ≤ n := by
    by_contra hlt
    have hProd : 0 ≤ (-n - 2) * (-n + 2) := mul_nonneg (by omega) (by omega)
    have hEq : (-n - 2) * (-n + 2) = n * n - 4 := by ring
    linarith
  have hHi : n ≤ 1 := by
    by_contra hlt
    have hProd : 0 ≤ (n - 2) * (n + 2) := mul_nonneg (by omega) (by omega)
    have hEq : (n - 2) * (n + 2) = n * n - 4 := by ring
    linarith
  have hCases : n = -1 ∨ n = 0 ∨ n = 1 := by omega
  rcases hCases with rfl | rfl | rfl <;> omega

private theorem zsqrtd2_mul_eq_zero {a b : Zsqrtd 2} (h : a * b = 0) : a = 0 ∨ b = 0 := by
  have hNorm : a.norm * b.norm = 0 := by
    rw [← Zsqrtd.norm_mul, h, Zsqrtd.norm_zero]
  rcases mul_eq_zero.mp hNorm with ha | hb
  · exact Or.inl ((Zsqrtd.norm_eq_zero two_not_sq_int a).mp ha)
  · exact Or.inr ((Zsqrtd.norm_eq_zero two_not_sq_int b).mp hb)

/-- Every matrix preserving `twiceGramZsqrtd` over `Zsqrtd 2` has determinant `1` or `-1`. -/
-- [helper]
theorem det_eq_pm_one_of_isLorentzZsqrtd (M : Matrix (Fin 5) (Fin 5) (Zsqrtd 2))
    (hM : IsLorentzZsqrtd M) :
    M.det = 1 ∨ M.det = -1 := by
  have hDet : (Mᵀ * twiceGramZsqrtd * M).det = twiceGramZsqrtd.det :=
    congrArg Matrix.det hM
  rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_transpose, twiceGramZsqrtd_det] at hDet
  have hZero : (-2 : Zsqrtd 2) * ((M.det - 1) * (M.det + 1)) = 0 := by
    linear_combination hDet
  rcases zsqrtd2_mul_eq_zero hZero with hNegTwo | hFac
  · exact absurd hNegTwo (by decide)
  · rcases zsqrtd2_mul_eq_zero hFac with hPos | hNeg
    · exact Or.inl (sub_eq_zero.mp hPos)
    · exact Or.inr (eq_neg_of_add_eq_zero_left hNeg)

/-- Minkowski metric `η = diag(-1, 1, 1, 1)` on `ℝ^4`. -/
def eta4 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j : Fin 4 =>
    match i.val, j.val with
    | 0, 0 => -1
    | 1, 1 => 1
    | 2, 2 => 1
    | 3, 3 => 1
    | _, _ => 0

/-- General continuous `3+1D` Lorentz boost matrix `Λ(u, ch, sh)` along spatial unit vector
    `(ux, uy, uz)` with hyperbolic parameters `(ch, sh)` (`ch^2 - sh^2 = 1`). -/
def boostDirMat (ux uy uz ch sh : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j : Fin 4 =>
    match i.val, j.val with
    | 0, 0 => ch
    | 0, 1 => -sh * ux
    | 0, 2 => -sh * uy
    | 0, 3 => -sh * uz
    | 1, 0 => -sh * ux
    | 2, 0 => -sh * uy
    | 3, 0 => -sh * uz
    | 1, 1 => 1 + (ch - 1) * ux * ux
    | 1, 2 => (ch - 1) * ux * uy
    | 1, 3 => (ch - 1) * ux * uz
    | 2, 1 => (ch - 1) * uy * ux
    | 2, 2 => 1 + (ch - 1) * uy * uy
    | 2, 3 => (ch - 1) * uy * uz
    | 3, 1 => (ch - 1) * uz * ux
    | 3, 2 => (ch - 1) * uz * uy
    | _, _ => 1 + (ch - 1) * uz * uz

/-- Every continuous `3+1D` Lorentz boost along a unit direction `(ux, uy, uz)` with
    `ch^2 - sh^2 = 1` preserves `eta4` (`Bᵀ * eta4 * B = eta4`) and satisfies `B.det = 1`. -/
-- [helper]
theorem boostDir_preserves_eta_and_det_one (ux uy uz ch sh : ℝ)
    (hU : ux ^ 2 + uy ^ 2 + uz ^ 2 = 1) (hH : ch ^ 2 - sh ^ 2 = 1) :
    (boostDirMat ux uy uz ch sh)ᵀ * eta4 * boostDirMat ux uy uz ch sh = eta4 ∧
    (boostDirMat ux uy uz ch sh).det = 1 := by
  constructor
  · ext i j
    simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp [boostDirMat, eta4]
    · linear_combination sh ^ 2 * hU - hH
    · linear_combination (-sh * (ch - 1) * ux) * hU
    · linear_combination (-sh * (ch - 1) * uy) * hU
    · linear_combination (-sh * (ch - 1) * uz) * hU
    · linear_combination (-sh * (ch - 1) * ux) * hU
    · linear_combination ((ch - 1) ^ 2 * ux ^ 2) * hU + (ux ^ 2) * hH
    · linear_combination ((ch - 1) ^ 2 * ux * uy) * hU + (ux * uy) * hH
    · linear_combination ((ch - 1) ^ 2 * ux * uz) * hU + (ux * uz) * hH
    · linear_combination (-sh * (ch - 1) * uy) * hU
    · linear_combination ((ch - 1) ^ 2 * uy * ux) * hU + (uy * ux) * hH
    · linear_combination ((ch - 1) ^ 2 * uy ^ 2) * hU + (uy ^ 2) * hH
    · linear_combination ((ch - 1) ^ 2 * uy * uz) * hU + (uy * uz) * hH
    · linear_combination (-sh * (ch - 1) * uz) * hU
    · linear_combination ((ch - 1) ^ 2 * uz * ux) * hU + (uz * ux) * hH
    · linear_combination ((ch - 1) ^ 2 * uz * uy) * hU + (uz * uy) * hH
    · linear_combination ((ch - 1) ^ 2 * uz ^ 2) * hU + (uz ^ 2) * hH
  · rw [Vibe.Base.LA.det_fin4_eq_sum]
    simp [boostDirMat]
    linear_combination (1 - ch) * hU + (ux ^ 2 + uy ^ 2 + uz ^ 2) * hH

/-! ## Section 8: Real `2 × 2` `Matrix.PosDef` & `Matrix.unitaryGroup` Consumer Bridges -/

/-- Real `2 × 2` symmetric Sylvester criterion yielding genuine Mathlib `Matrix.PosDef`
    from `M 1 0 = M 0 1`, `0 < M 0 0`, and `0 < M 0 0 * M 1 1 - M 0 1 * M 0 1`. -/
-- [helper]
theorem posDef_fin2_real_sylvester (M : Matrix (Fin 2) (Fin 2) ℝ)
    (hSym : M 1 0 = M 0 1)
    (h1 : 0 < M 0 0)
    (h2 : 0 < M 0 0 * M 1 1 - M 0 1 * M 0 1) :
    M.PosDef := by
  have hHerm : M.IsHermitian := by
    ext i j
    rw [Matrix.conjTranspose_apply, star_trivial]
    fin_cases i <;> fin_cases j
    · rfl
    · exact hSym
    · exact hSym.symm
    · rfl
  have hDet : 0 < M.det := by
    rw [Matrix.det_fin_two, hSym]
    exact h2
  exact posDef_fin2_sylvester M hHerm h1 hDet

/-- Membership in Mathlib's `Matrix.unitaryGroup n ℂ` from left unitarity `Uᴴ * U = 1`. -/
-- [helper]
theorem mem_unitaryGroup_of_conjTranspose_mul {n : Type*} [Fintype n] [DecidableEq n]
    (U : Matrix n n ℂ) (h : Uᴴ * U = 1) :
    U ∈ Matrix.unitaryGroup n ℂ := by
  rw [Matrix.mem_unitaryGroup_iff', Matrix.star_eq_conjTranspose]
  exact h

/-- Every unitary matrix `U ∈ Matrix.unitaryGroup n ℂ` preserves the squared Euclidean vector
    norm `∑ i, Complex.normSq ((U.val.mulVec v) i) = ∑ i, Complex.normSq (v i)`. -/
-- [helper]
theorem unitaryGroup_normSq_preserved {n : Type*} [Fintype n] [DecidableEq n]
    (U : Matrix.unitaryGroup n ℂ) (v : n → ℂ) :
    ∑ i : n, Complex.normSq ((U.val.mulVec v) i) = ∑ i : n, Complex.normSq (v i) := by
  have hNormVec : ∀ w : n → ℂ,
      ((∑ i : n, Complex.normSq (w i) : ℝ) : ℂ) = ∑ i : n, star (w i) * w i := fun w => by
    rw [Complex.ofReal_sum]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Complex.star_def, Complex.normSq_eq_conj_mul_self]
  have hU : U.valᴴ * U.val = 1 := by
    rw [← Matrix.star_eq_conjTranspose]
    exact Matrix.UnitaryGroup.star_mul_self U
  have hC :
      ((∑ i : n, Complex.normSq ((U.val.mulVec v) i) : ℝ) : ℂ) =
        ((∑ i : n, Complex.normSq (v i) : ℝ) : ℂ) := by
    rw [hNormVec, hNormVec]
    calc ∑ i : n, star ((U.val.mulVec v) i) * (U.val.mulVec v) i
        = ∑ i : n, (∑ j : n, star (U.val i j) * star (v j)) * (∑ k : n, U.val i k * v k) := by
            refine Finset.sum_congr rfl fun i _ => ?_
            simp only [Matrix.mulVec, dotProduct, star_sum, star_mul']
      _ = ∑ i : n, ∑ j : n, ∑ k : n, star (v j) * ((U.valᴴ j i * U.val i k) * v k) := by
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [Finset.sum_mul]
            refine Finset.sum_congr rfl fun j _ => ?_
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun k _ => ?_
            rw [Matrix.conjTranspose_apply]
            ring
      _ = ∑ j : n, ∑ k : n, star (v j) * ((∑ i : n, U.valᴴ j i * U.val i k) * v k) := by
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun j _ => ?_
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun k _ => ?_
            rw [← Finset.mul_sum, ← Finset.sum_mul]
      _ = ∑ j : n, ∑ k : n, star (v j) * (((U.valᴴ * U.val) j k) * v k) := by
            refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun k _ => ?_
            rw [Matrix.mul_apply]
      _ = ∑ j : n, ∑ k : n, star (v j) * (((1 : Matrix n n ℂ) j k) * v k) := by
            rw [hU]
      _ = ∑ j : n, star (v j) * v j := by
            refine Finset.sum_congr rfl fun j _ => ?_
            rw [Finset.sum_eq_single j]
            · simp only [Matrix.one_apply_eq, one_mul]
            · intro k _ hkj
              simp only [Matrix.one_apply_ne (Ne.symm hkj), zero_mul, mul_zero]
            · intro h
              exact absurd (Finset.mem_univ j) h
  have hRe := congrArg Complex.re hC
  simpa only [Complex.ofReal_re] using hRe

end MathlibBridges
end Base
end Vibe
