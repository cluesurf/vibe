module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.PosDef
public import Mathlib.LinearAlgebra.Matrix.SchurComplement
public import Vibe.Base.D4Roots
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.MathlibBridges
public import Vibe.CoxeterTransport
public import Vibe.CuspGrowth

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Curved `{3,4,3,4}` Bulk-to-3D-`{4,3,4}`-Horosphere Projection

Scope: Exact parabolic {4,3,4} horosphere Z^3 cusp invariance, Dirichlet-to-Neumann Schur-complement PSD bounds, W(B_3) vs W(F_4) isotropy contrast, and AdS_4/CFT_3 quadratic scaling roots.
Does not prove: Interacting continuum holographic duality or derivation of 3+1D quantum gravity from discrete bulk-to-horosphere projections.

Machine-checked Lean `4.35.0` formalization of the curved-bulk to flat-horosphere projection bridge:

1. **`thm_bhp_parabolic_horosphere_z3_and_cusp_fix`**:
   Exact `ℤ^3` parabolic horosphere subgroup `bhpHoroMat : ℤ × ℤ × ℤ → Mat5` inside
   `O^+(4,1; ℤ[√2])` (`Vibe.CoxeterTransport`). Proves group homomorphism
   `bhpHoroMat (m + n) = bhpHoroMat m * bhpHoroMat n`, universal commutativity, Lorentz form
   preservation `U(m)ᵀ (2B) U(m) = 2B`, exact cusp invariance `U(m) v_cusp = v_cusp`, horosphere
   sheet invariance `2 B(U(m) c_0, v_cusp) = -2`, exact 1-step generators matching
   `k_0 c_0, k_4 c_0, k_8 c_0`, exact step-2 Coxeter frame translations `T_1 = F_0 F_1`,
   `T_2 = F_4 F_5`, `T_3 = F_8 F_9`, and universal Euclidean distances `2 B(U(m) c_0, c_0) = -2 - 4 |m|^2`
   and `2 B(T^k c_0, c_0) = -2 - 16 |k|^2` for all `(k_0, k_1, k_2) : ℤ × ℤ × ℤ`.

2. **`thm_bhp_dtn_schur_complement_psd_and_harmonic_min`**:
   For general real symmetric block matrices `(A00, A0B, ABB)` of arbitrary dimensions `m, n` with
   `ABB.PosDef`, proves symmetry of the Dirichlet-to-Neumann Schur complement
   `S = A00 - A0B * ABB⁻¹ * A0Bᵀ`, the exact completion-of-squares energy identity around the unique
   discrete harmonic extension `uB* = -(ABB⁻¹ *ᵥ (A0Bᵀ *ᵥ u0))`, strict global energy minimization
   over all bulk extensions `uB`, and `Matrix.PosSemidef S` whenever the full bulk quadratic energy
   is nonnegative (plus concrete `2 × 2` block `PosDef` certificate via `MathlibBridges.posDef_fromBlocks11`).

3. **`thm_bhp_wb3_cubic_anisotropy_vs_wf4_isotropy`**:
   Bridges `Vibe.Base.D4.root24` against the 6 3D `{4,3,4}` cubic nearest-neighbor axes `±e_0, ±e_1, ±e_2`.
   Proves exact `SO(4)` quartic isotropy of normalized `D_4` (`(1/4) ∑ (r · k)^4 = 3 |k|^4`) versus
   the nonzero 3D cubic quartic harmonic defect `2(k_0^4 + k_1^4 + k_2^4) - (6/5) |k|^4`, witnessed
   on `(1,0,0)` (`+4/5`) vs `(1/√3, 1/√3, 1/√3)` (`-8/15`), proves invariance of `|k|^2` and
   `k_0^4 + k_1^4 + k_2^4` under the full 48-element signed permutation group `W(B_3)`, and proves
   exact `W(B_3)`-invariance of induced cubic DtN symbols.

4. **`thm_bhp_ads4_cft3_scaling_and_tier_c_boundary`**:
   Proves the exact discrete `AdS_4 / CFT_3` scaling relation `Δ(Δ - 3) = m^2 R^2`, Breitenlohner-Freedman
   bound `m^2 R^2 ≥ -9/4`, exact roots `Δ_± = (3 ± √(9 + 4 m^2 R^2))/2` with `Δ_+ + Δ_- = 3` and
   `Δ_+ Δ_- = -m^2 R^2`, massless marginal scaling `m = 0 → Δ_+ = 3`, bridge to exponential bulk
   volume growth `cuspShell D ≥ 18^D` (`Vibe.CuspGrowth`), exact equal-norm `(300)-(221)` splitting
   `Λ_bare (π/2, 0, 0) - Λ_bare (π/3, π/3, π/6) = √3 - 2 < 0`, and nonvanishing unit-sphere
   splitting `Λ(k_{100}) - Λ(k_{111}) = (2/3) c_{4,aniso} ≠ 0` for every `W(B_3)`-invariant quartic
   symbol with `c_{4,aniso} ≠ 0`. Finite-layer linear DtN projection neither cancels 3D `W(B_3)`
   quartic anisotropy nor proves interacting continuum `AdS_4 / CFT_3`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe

open Matrix

/-! ## Section 1: Exact `ℤ^3` Parabolic Horosphere Group in `O^+(4,1; ℤ[√2])` -/

/-- The three orthogonal horosphere layer facet normals `n_0, n_4, n_8` of `Vibe.CoxeterTransport`. -/
def bhpLayerNormal : Fin 3 → Vec5
  | ⟨0, _⟩ => facetNormal ⟨0, by decide⟩
  | ⟨1, _⟩ => facetNormal ⟨4, by decide⟩
  | ⟨2, _⟩ => facetNormal ⟨8, by decide⟩

/-- The three companion horosphere facet normals `n_1, n_5, n_9` forming step-2 frame translations `F_a F_{a+1}`. -/
def bhpPartnerNormal : Fin 3 → Vec5
  | ⟨0, _⟩ => facetNormal ⟨1, by decide⟩
  | ⟨1, _⟩ => facetNormal ⟨5, by decide⟩
  | ⟨2, _⟩ => facetNormal ⟨9, by decide⟩

/-- Step-2 Coxeter frame translations `T_0 = F_0 F_1`, `T_1 = F_4 F_5`, `T_2 = F_8 F_9`. -/
def bhpFrameT (j : Fin 3) : Mat5 :=
  mat5Mul (reflectionIn (bhpLayerNormal j)) (reflectionIn (bhpPartnerNormal j))

/-- Exact `ℤ^3` parabolic horosphere subgroup `U(m0, m1, m2) ∈ O^+(4,1; ℤ[√2])` fixing `cuspVertex`.
    On any `x : Vec5`, `U(m) x = x + (∑ m_a 2B(n_a, x) - |m|^2 2B(v, x)) v - 2B(v, x) ∑ m_a n_a`. -/
def bhpHoroMat (m0 m1 m2 : ℤ) : Mat5 :=
  let rv := twiceGramVecFast cuspVertex
  let r0 := twiceGramVecFast (bhpLayerNormal 0)
  let r1 := twiceGramVecFast (bhpLayerNormal 1)
  let r2 := twiceGramVecFast (bhpLayerNormal 2)
  let c0 := ZSqrt2.ofInt m0
  let c1 := ZSqrt2.ofInt m1
  let c2 := ZSqrt2.ofInt m2
  let cSq := ZSqrt2.ofInt (m0 * m0 + m1 * m1 + m2 * m2)
  fun i j =>
    let coeffV := c0 * r0 j + c1 * r1 j + c2 * r2 j - cSq * rv j
    let shiftW := c0 * bhpLayerNormal 0 i + c1 * bhpLayerNormal 1 i + c2 * bhpLayerNormal 2 i
    mat5Id i j + coeffV * cuspVertex i - rv j * shiftW

private theorem bhp_twiceGram_symm : (Matrix.of twiceGram)ᵀ = Matrix.of twiceGram := by
  rw [← toMat5_transpose, thm_coxeter_gram_and_center.1]

private theorem bhp_twiceForm_symm (u v : Vec5) : twiceForm u v = twiceForm v u := by
  rw [twiceForm, twiceForm, dot5_eq_dot, dot5_eq_dot, mat5Vec_eq_mulVec, mat5Vec_eq_mulVec,
    dotProduct_mulVec, dotProduct_comm, ← Matrix.mulVec_transpose, bhp_twiceGram_symm]

private theorem bhp_twiceForm_eq_fastDot (u x : Vec5) :
    twiceForm u x = ∑ k : Fin 5, twiceGramVecFast u k * x k := by
  rw [bhp_twiceForm_symm, twiceForm, dot5_eq_dot, mat5Vec_twiceGram_eq_fast, dotProduct]
  refine Finset.sum_congr rfl fun k _ => mul_comm _ _

private theorem bhp_twiceForm_add_right (u v w : Vec5) :
    twiceForm u (fun i => v i + w i) = twiceForm u v + twiceForm u w := by
  have hvw : (fun i => v i + w i) = v + w := rfl
  rw [twiceForm, twiceForm, twiceForm, dot5_eq_dot, dot5_eq_dot, dot5_eq_dot,
    mat5Vec_eq_mulVec, mat5Vec_eq_mulVec, mat5Vec_eq_mulVec, hvw, Matrix.mulVec_add, dotProduct_add]

private theorem bhp_twiceForm_add_left (u v w : Vec5) :
    twiceForm (fun i => u i + v i) w = twiceForm u w + twiceForm v w := by
  rw [bhp_twiceForm_symm (fun i => u i + v i) w, bhp_twiceForm_add_right,
    bhp_twiceForm_symm w u, bhp_twiceForm_symm w v]

private theorem bhp_twiceForm_sub_right (u v w : Vec5) :
    twiceForm u (fun i => v i - w i) = twiceForm u v - twiceForm u w := by
  have hvw : (fun i => v i - w i) = v - w := rfl
  rw [twiceForm, twiceForm, twiceForm, dot5_eq_dot, dot5_eq_dot, dot5_eq_dot,
    mat5Vec_eq_mulVec, mat5Vec_eq_mulVec, mat5Vec_eq_mulVec, hvw, Matrix.mulVec_sub, dotProduct_sub]

private theorem bhp_twiceForm_sub_left (u v w : Vec5) :
    twiceForm (fun i => u i - v i) w = twiceForm u w - twiceForm v w := by
  rw [bhp_twiceForm_symm (fun i => u i - v i) w, bhp_twiceForm_sub_right,
    bhp_twiceForm_symm w u, bhp_twiceForm_symm w v]

private theorem bhp_twiceForm_smul_right (u v : Vec5) (c : ZSqrt2) :
    twiceForm u (fun i => c * v i) = c * twiceForm u v := by
  have hcv : (fun i => c * v i) = c • v := rfl
  rw [twiceForm, twiceForm, dot5_eq_dot, dot5_eq_dot, mat5Vec_eq_mulVec, mat5Vec_eq_mulVec,
    hcv, Matrix.mulVec_smul, dotProduct_smul, smul_eq_mul]

private theorem bhp_twiceForm_smul_left (u v : Vec5) (c : ZSqrt2) :
    twiceForm (fun i => c * u i) v = c * twiceForm u v := by
  rw [bhp_twiceForm_symm (fun i => c * u i) v, bhp_twiceForm_smul_right, bhp_twiceForm_symm v u]

private theorem bhp_basis_gram :
    twiceForm cuspVertex cuspVertex = 0 ∧
    (∀ a : Fin 3, twiceForm cuspVertex (bhpLayerNormal a) = 0) ∧
    (∀ a b : Fin 3, twiceForm (bhpLayerNormal a) (bhpLayerNormal b) = if a = b then ZSqrt2.two else 0) ∧
    twiceForm cuspVertex baseCenter = ZSqrt2.ofInt (-2) ∧
    (∀ a : Fin 3, twiceForm (bhpLayerNormal a) baseCenter = ZSqrt2.ofInt (-2)) ∧
    twiceForm baseCenter baseCenter = ZSqrt2.ofInt (-2) := by
  refine ⟨by decide, ?_, ?_, by decide, ?_, by decide⟩
  · intro a; fin_cases a <;> decide
  · intro a b; fin_cases a <;> fin_cases b <;> decide
  · intro a; fin_cases a <;> decide

private theorem bhp_horoMat_vec (m0 m1 m2 : ℤ) (x : Vec5) :
    mat5Vec (bhpHoroMat m0 m1 m2) x =
      fun i =>
        x i +
          (ZSqrt2.ofInt m0 * twiceForm (bhpLayerNormal 0) x +
           ZSqrt2.ofInt m1 * twiceForm (bhpLayerNormal 1) x +
           ZSqrt2.ofInt m2 * twiceForm (bhpLayerNormal 2) x -
           ZSqrt2.ofInt (m0 * m0 + m1 * m1 + m2 * m2) * twiceForm cuspVertex x) *
            cuspVertex i -
          twiceForm cuspVertex x *
            (ZSqrt2.ofInt m0 * bhpLayerNormal 0 i +
             ZSqrt2.ofInt m1 * bhpLayerNormal 1 i +
             ZSqrt2.ofInt m2 * bhpLayerNormal 2 i) := by
  funext i
  rw [mat5Vec, sum5_eq_sum]
  dsimp only [bhpHoroMat]
  set rv := twiceGramVecFast cuspVertex
  set r0 := twiceGramVecFast (bhpLayerNormal 0)
  set r1 := twiceGramVecFast (bhpLayerNormal 1)
  set r2 := twiceGramVecFast (bhpLayerNormal 2)
  set c0 := ZSqrt2.ofInt m0
  set c1 := ZSqrt2.ofInt m1
  set c2 := ZSqrt2.ofInt m2
  set cSq := ZSqrt2.ofInt (m0 * m0 + m1 * m1 + m2 * m2)
  set shiftW := c0 * bhpLayerNormal 0 i + c1 * bhpLayerNormal 1 i + c2 * bhpLayerNormal 2 i
  have hId : (∑ j : Fin 5, mat5Id i j * x j) = x i := by
    rw [← sum5_eq_sum]
    change mat5Vec mat5Id x i = x i
    rw [mat5Vec_eq_mulVec, toMat5_id, Matrix.one_mulVec]
  have hTerm : (∑ j : Fin 5,
      (mat5Id i j + (c0 * r0 j + c1 * r1 j + c2 * r2 j - cSq * rv j) * cuspVertex i -
        rv j * shiftW) * x j) =
      (∑ j : Fin 5, mat5Id i j * x j) +
      (c0 * cuspVertex i) * (∑ j : Fin 5, r0 j * x j) +
      (c1 * cuspVertex i) * (∑ j : Fin 5, r1 j * x j) +
      (c2 * cuspVertex i) * (∑ j : Fin 5, r2 j * x j) -
      (cSq * cuspVertex i) * (∑ j : Fin 5, rv j * x j) -
      shiftW * (∑ j : Fin 5, rv j * x j) := by
    simp only [Finset.mul_sum, ← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun j _ => by ring
  change (∑ j : Fin 5,
      (mat5Id i j + (c0 * r0 j + c1 * r1 j + c2 * r2 j - cSq * rv j) * cuspVertex i -
        rv j * shiftW) * x j) = _
  rw [hTerm, hId, ← bhp_twiceForm_eq_fastDot, ← bhp_twiceForm_eq_fastDot,
    ← bhp_twiceForm_eq_fastDot, ← bhp_twiceForm_eq_fastDot]
  ring

private theorem bhp_horo_twiceForm_v (m0 m1 m2 : ℤ) (x : Vec5) :
    twiceForm cuspVertex (mat5Vec (bhpHoroMat m0 m1 m2) x) = twiceForm cuspVertex x := by
  rw [bhp_horoMat_vec]
  simp only [bhp_twiceForm_sub_right, bhp_twiceForm_add_right, bhp_twiceForm_smul_right]
  rw [bhp_basis_gram.1, bhp_basis_gram.2.1 0, bhp_basis_gram.2.1 1, bhp_basis_gram.2.1 2]
  ring

private theorem bhp_zsqrt2_two_mul (k : ℤ) :
    ZSqrt2.ofInt (2 * k) = ZSqrt2.ofInt k * ZSqrt2.two := by
  have h2 : ZSqrt2.two = (2 : ZSqrt2) := by ext <;> rfl
  change ((2 * k : ℤ) : ZSqrt2) = (k : ZSqrt2) * ZSqrt2.two
  rw [h2, Int.cast_mul, mul_comm]
  norm_num

private theorem bhp_horo_twiceForm_w (m0 m1 m2 : ℤ) (a : Fin 3) (x : Vec5) :
    twiceForm (bhpLayerNormal a) (mat5Vec (bhpHoroMat m0 m1 m2) x) =
      twiceForm (bhpLayerNormal a) x -
        ZSqrt2.ofInt (2 * (match a.val with | 0 => m0 | 1 => m1 | _ => m2)) *
          twiceForm cuspVertex x := by
  rw [bhp_horoMat_vec]
  simp only [bhp_twiceForm_sub_right, bhp_twiceForm_add_right, bhp_twiceForm_smul_right]
  have hv := bhp_basis_gram.2.1 a
  rw [bhp_twiceForm_symm cuspVertex (bhpLayerNormal a)] at hv
  have h0 := bhp_basis_gram.2.2.1 a 0
  have h1 := bhp_basis_gram.2.2.1 a 1
  have h2 := bhp_basis_gram.2.2.1 a 2
  rw [hv, h0, h1, h2]
  fin_cases a
  · change twiceForm (bhpLayerNormal 0) x + _ -
      twiceForm cuspVertex x * (ZSqrt2.ofInt m0 * ZSqrt2.two + ZSqrt2.ofInt m1 * 0 + ZSqrt2.ofInt m2 * 0) =
      twiceForm (bhpLayerNormal 0) x - ZSqrt2.ofInt (2 * m0) * twiceForm cuspVertex x
    rw [bhp_zsqrt2_two_mul m0]; ring
  · change twiceForm (bhpLayerNormal 1) x + _ -
      twiceForm cuspVertex x * (ZSqrt2.ofInt m0 * 0 + ZSqrt2.ofInt m1 * ZSqrt2.two + ZSqrt2.ofInt m2 * 0) =
      twiceForm (bhpLayerNormal 1) x - ZSqrt2.ofInt (2 * m1) * twiceForm cuspVertex x
    rw [bhp_zsqrt2_two_mul m1]; ring
  · change twiceForm (bhpLayerNormal 2) x + _ -
      twiceForm cuspVertex x * (ZSqrt2.ofInt m0 * 0 + ZSqrt2.ofInt m1 * 0 + ZSqrt2.ofInt m2 * ZSqrt2.two) =
      twiceForm (bhpLayerNormal 2) x - ZSqrt2.ofInt (2 * m2) * twiceForm cuspVertex x
    rw [bhp_zsqrt2_two_mul m2]; ring

private theorem bhp_mat5Vec_unit (A : Mat5) (j : Fin 5) :
    mat5Vec A (unitVec5 j) = fun i => A i j := by
  funext i
  rw [mat5Vec, sum5_eq_sum, Finset.sum_eq_single j]
  · simp only [unitVec5, ↓reduceIte]
    change A i j * (1 : ZSqrt2) = A i j
    rw [mul_one]
  · intro k _ hk
    simp only [unitVec5, hk, ↓reduceIte]
    change A i k * (0 : ZSqrt2) = 0
    rw [mul_zero]
  · intro h; exact absurd (Finset.mem_univ j) h

private theorem bhp_mat5Vec_mul (A B : Mat5) (x : Vec5) :
    mat5Vec (mat5Mul A B) x = mat5Vec A (mat5Vec B x) := by
  rw [mat5Vec_eq_mulVec, toMat5_mul, ← Matrix.mulVec_mulVec, ← mat5Vec_eq_mulVec, ← mat5Vec_eq_mulVec]

private theorem bhp_zsqrt2_ofInt_add (a b : ℤ) :
    ZSqrt2.ofInt (a + b) = ZSqrt2.ofInt a + ZSqrt2.ofInt b := by
  ext <;> rfl

private theorem bhp_zsqrt2_ofInt_mul (a b : ℤ) :
    ZSqrt2.ofInt (a * b) = ZSqrt2.ofInt a * ZSqrt2.ofInt b := by
  change ((a * b : ℤ) : ZSqrt2) = (a : ZSqrt2) * (b : ZSqrt2)
  exact Int.cast_mul a b

private theorem bhp_zsqrt2_scale2 (z : ZSqrt2) :
    ZSqrt2.scale 2 z = (2 : ZSqrt2) * z := by
  rcases z with ⟨za, zb⟩
  ext
  · change 2 * za = (ZSqrt2.ofInt 2).a * za + 2 * (ZSqrt2.ofInt 2).b * zb
    dsimp [ZSqrt2.ofInt]; ring
  · change 2 * zb = (ZSqrt2.ofInt 2).a * zb + (ZSqrt2.ofInt 2).b * za
    dsimp [ZSqrt2.ofInt]; ring

private theorem bhp_horo_mul (m0 m1 m2 n0 n1 n2 : ℤ) :
    mat5Mul (bhpHoroMat m0 m1 m2) (bhpHoroMat n0 n1 n2) =
      bhpHoroMat (m0 + n0) (m1 + n1) (m2 + n2) := by
  funext i j
  rw [← congrFun (bhp_mat5Vec_unit (mat5Mul (bhpHoroMat m0 m1 m2) (bhpHoroMat n0 n1 n2)) j) i,
    ← congrFun (bhp_mat5Vec_unit (bhpHoroMat (m0 + n0) (m1 + n1) (m2 + n2)) j) i,
    bhp_mat5Vec_mul]
  set x := unitVec5 j
  have hm0 : twiceForm (bhpLayerNormal 0) (mat5Vec (bhpHoroMat n0 n1 n2) x) =
      twiceForm (bhpLayerNormal 0) x - ZSqrt2.ofInt (2 * n0) * twiceForm cuspVertex x :=
    bhp_horo_twiceForm_w n0 n1 n2 0 x
  have hm1 : twiceForm (bhpLayerNormal 1) (mat5Vec (bhpHoroMat n0 n1 n2) x) =
      twiceForm (bhpLayerNormal 1) x - ZSqrt2.ofInt (2 * n1) * twiceForm cuspVertex x :=
    bhp_horo_twiceForm_w n0 n1 n2 1 x
  have hm2 : twiceForm (bhpLayerNormal 2) (mat5Vec (bhpHoroMat n0 n1 n2) x) =
      twiceForm (bhpLayerNormal 2) x - ZSqrt2.ofInt (2 * n2) * twiceForm cuspVertex x :=
    bhp_horo_twiceForm_w n0 n1 n2 2 x
  have h1 := bhp_horoMat_vec m0 m1 m2 (mat5Vec (bhpHoroMat n0 n1 n2) x)
  rw [bhp_horo_twiceForm_v, hm0, hm1, hm2] at h1
  have hn := bhp_horoMat_vec n0 n1 n2 x
  have hm := bhp_horoMat_vec (m0 + n0) (m1 + n1) (m2 + n2) x
  have h1i := congrFun h1 i
  have hni := congrFun hn i
  have hmi := congrFun hm i
  rw [h1i, hni, hmi]
  simp only [bhp_zsqrt2_ofInt_add, bhp_zsqrt2_ofInt_mul]
  rw [show ZSqrt2.ofInt 2 = (2 : ZSqrt2) from rfl]
  ring

private theorem bhp_horo_lorentz (m0 m1 m2 : ℤ) :
    mat5Mul (mat5Transpose (bhpHoroMat m0 m1 m2)) (mat5Mul twiceGram (bhpHoroMat m0 m1 m2)) =
      twiceGram := by
  have hForm : ∀ x y : Vec5,
      twiceForm (mat5Vec (bhpHoroMat m0 m1 m2) x) (mat5Vec (bhpHoroMat m0 m1 m2) y) = twiceForm x y := by
    intro x y
    rw [bhp_horoMat_vec, bhp_horoMat_vec]
    simp only [bhp_twiceForm_sub_left, bhp_twiceForm_add_left, bhp_twiceForm_smul_left,
      bhp_twiceForm_sub_right, bhp_twiceForm_add_right, bhp_twiceForm_smul_right]
    have hv0 := bhp_basis_gram.1
    have hvw0 := bhp_basis_gram.2.1 0
    have hvw1 := bhp_basis_gram.2.1 1
    have hvw2 := bhp_basis_gram.2.1 2
    have hvw0' := hvw0; rw [bhp_twiceForm_symm] at hvw0'
    have hvw1' := hvw1; rw [bhp_twiceForm_symm] at hvw1'
    have hvw2' := hvw2; rw [bhp_twiceForm_symm] at hvw2'
    have h00 : twiceForm (bhpLayerNormal 0) (bhpLayerNormal 0) = ZSqrt2.two := by decide
    have h01 : twiceForm (bhpLayerNormal 0) (bhpLayerNormal 1) = 0 := by decide
    have h02 : twiceForm (bhpLayerNormal 0) (bhpLayerNormal 2) = 0 := by decide
    have h10 : twiceForm (bhpLayerNormal 1) (bhpLayerNormal 0) = 0 := by decide
    have h11 : twiceForm (bhpLayerNormal 1) (bhpLayerNormal 1) = ZSqrt2.two := by decide
    have h12 : twiceForm (bhpLayerNormal 1) (bhpLayerNormal 2) = 0 := by decide
    have h20 : twiceForm (bhpLayerNormal 2) (bhpLayerNormal 0) = 0 := by decide
    have h21 : twiceForm (bhpLayerNormal 2) (bhpLayerNormal 1) = 0 := by decide
    have h22 : twiceForm (bhpLayerNormal 2) (bhpLayerNormal 2) = ZSqrt2.two := by decide
    rw [hv0, hvw0, hvw1, hvw2, hvw0', hvw1', hvw2',
      h00, h01, h02, h10, h11, h12, h20, h21, h22]
    have hSymX0 := bhp_twiceForm_symm x (bhpLayerNormal 0)
    have hSymX1 := bhp_twiceForm_symm x (bhpLayerNormal 1)
    have hSymX2 := bhp_twiceForm_symm x (bhpLayerNormal 2)
    have hSymXV := bhp_twiceForm_symm x cuspVertex
    rw [hSymX0, hSymX1, hSymX2, hSymXV]
    have h2 : ZSqrt2.two = (2 : ZSqrt2) := by ext <;> rfl
    have hSq : ZSqrt2.ofInt (m0 * m0 + m1 * m1 + m2 * m2) =
        ZSqrt2.ofInt m0 * ZSqrt2.ofInt m0 + ZSqrt2.ofInt m1 * ZSqrt2.ofInt m1 +
          ZSqrt2.ofInt m2 * ZSqrt2.ofInt m2 := by
      simp only [bhp_zsqrt2_ofInt_add, bhp_zsqrt2_ofInt_mul]
    rw [h2, hSq]
    ring
  funext i j
  have hLhs :
      mat5Mul (mat5Transpose (bhpHoroMat m0 m1 m2)) (mat5Mul twiceGram (bhpHoroMat m0 m1 m2)) i j =
        twiceForm (mat5Vec (bhpHoroMat m0 m1 m2) (unitVec5 i))
                  (mat5Vec (bhpHoroMat m0 m1 m2) (unitVec5 j)) := by
    rw [bhp_mat5Vec_unit, bhp_mat5Vec_unit, twiceForm, dot5_eq_dot, mat5Vec_eq_mulVec, dotProduct]
    unfold mat5Mul
    simp only [sum5_eq_sum, mat5Transpose, Matrix.mulVec, dotProduct, Matrix.of_apply]
    refine Finset.sum_congr rfl fun r _ => ?_
    change bhpHoroMat m0 m1 m2 r i * (∑ c : Fin 5, twiceGram r c * bhpHoroMat m0 m1 m2 c j) =
      bhpHoroMat m0 m1 m2 r i * (∑ c : Fin 5, twiceGram r c * bhpHoroMat m0 m1 m2 c j)
    rfl
  rw [hLhs, hForm (unitVec5 i) (unitVec5 j)]
  rw [twiceForm, dot5_eq_dot, bhp_mat5Vec_unit, dotProduct, Finset.sum_eq_single i]
  · simp only [unitVec5, ↓reduceIte]
    rw [show ZSqrt2.one = (1 : ZSqrt2) from rfl, one_mul]
  · intro k _ hk
    simp only [unitVec5, hk, ↓reduceIte]
    rw [show ZSqrt2.zero = (0 : ZSqrt2) from rfl, zero_mul]
  · intro h; exact absurd (Finset.mem_univ i) h

private theorem bhp_partner_normal_eq (j : Fin 3) :
    bhpPartnerNormal j = fun i => ZSqrt2.ofInt 2 * cuspVertex i - bhpLayerNormal j i := by
  funext i
  fin_cases j <;> fin_cases i <;> decide

private theorem bhp_reflection_vec (n x : Vec5) :
    mat5Vec (reflectionIn n) x = fun i => x i - n i * twiceForm n x := by
  funext i
  rw [mat5Vec, sum5_eq_sum]
  have hDot : (∑ k : Fin 5, mat5Vec twiceGram n k * x k) = twiceForm n x := by
    rw [bhp_twiceForm_symm, twiceForm, dot5, sum5_eq_sum]
    exact Finset.sum_congr rfl fun k _ => mul_comm _ _
  have hKron : (∑ k : Fin 5, mat5Id i k * x k) = x i := by
    rw [← sum5_eq_sum]
    change mat5Vec mat5Id x i = x i
    rw [mat5Vec_eq_mulVec, toMat5_id, Matrix.one_mulVec]
  change (∑ k : Fin 5, (mat5Id i k - n i * mat5Vec twiceGram n k) * x k) = x i - n i * twiceForm n x
  simp only [sub_mul, mul_assoc, Finset.sum_sub_distrib, ← Finset.mul_sum, hDot, hKron]

private theorem bhp_frameT_eq_horoMat :
    bhpHoroMat 2 0 0 = bhpFrameT 0 ∧
    bhpHoroMat 0 2 0 = bhpFrameT 1 ∧
    bhpHoroMat 0 0 2 = bhpFrameT 2 := by
  have hGen : ∀ j : Fin 3, ∀ x : Vec5,
      mat5Vec (bhpFrameT j) x =
        fun i =>
          x i +
            (ZSqrt2.ofInt 2 * twiceForm (bhpLayerNormal j) x -
              ZSqrt2.ofInt 4 * twiceForm cuspVertex x) * cuspVertex i -
            ZSqrt2.ofInt 2 * twiceForm cuspVertex x * bhpLayerNormal j i := by
    intro j x
    dsimp only [bhpFrameT]
    rw [bhp_mat5Vec_mul, bhp_reflection_vec, bhp_reflection_vec]
    set p := bhpPartnerNormal j
    set w := bhpLayerNormal j
    have hp : p = fun i => ZSqrt2.ofInt 2 * cuspVertex i - w i := bhp_partner_normal_eq j
    have hv_w : twiceForm w cuspVertex = 0 := by
      rw [bhp_twiceForm_symm]; exact bhp_basis_gram.2.1 j
    have hww : twiceForm w w = ZSqrt2.two := by
      have h := bhp_basis_gram.2.2.1 j j
      simpa using h
    have hp_x : twiceForm p x = ZSqrt2.ofInt 2 * twiceForm cuspVertex x - twiceForm w x := by
      rw [hp, bhp_twiceForm_sub_left, bhp_twiceForm_smul_left]
    have hw_p : twiceForm w p = -ZSqrt2.two := by
      rw [hp, bhp_twiceForm_sub_right, bhp_twiceForm_smul_right, hv_w, hww]; ring
    have hw_sub : twiceForm w (fun i => x i - p i * twiceForm p x) =
        twiceForm w x + ZSqrt2.two * twiceForm p x := by
      rw [bhp_twiceForm_sub_right, show (fun i => p i * twiceForm p x) = (fun i => twiceForm p x * p i) by
            funext i; ring, bhp_twiceForm_smul_right, hw_p]
      ring
    funext i
    dsimp only
    rw [hw_sub]
    have hpi : p i = ZSqrt2.ofInt 2 * cuspVertex i - w i := congrFun hp i
    rw [hp_x, hpi]
    have h2 : ZSqrt2.two = (2 : ZSqrt2) := by ext <;> rfl
    have h2' : ZSqrt2.ofInt 2 = (2 : ZSqrt2) := rfl
    have h4 : ZSqrt2.ofInt 4 = (4 : ZSqrt2) := rfl
    rw [h2, h2', h4]
    ring
  have hEq : ∀ j : Fin 3, ∀ m0 m1 m2 : ℤ,
      (j = 0 → m0 = 2 ∧ m1 = 0 ∧ m2 = 0) →
      (j = 1 → m0 = 0 ∧ m1 = 2 ∧ m2 = 0) →
      (j = 2 → m0 = 0 ∧ m1 = 0 ∧ m2 = 2) →
      bhpHoroMat m0 m1 m2 = bhpFrameT j := by
    intro j m0 m1 m2 h0 h1 h2
    funext i k
    rw [← congrFun (bhp_mat5Vec_unit (bhpHoroMat m0 m1 m2) k) i,
      ← congrFun (bhp_mat5Vec_unit (bhpFrameT j) k) i,
      congrFun (bhp_horoMat_vec m0 m1 m2 (unitVec5 k)) i,
      congrFun (hGen j (unitVec5 k)) i]
    fin_cases j
    · obtain ⟨rfl, rfl, rfl⟩ := h0 rfl
      change _ = unitVec5 k i + (ZSqrt2.ofInt 2 * twiceForm (bhpLayerNormal 0) (unitVec5 k) -
          ZSqrt2.ofInt 4 * twiceForm cuspVertex (unitVec5 k)) * cuspVertex i -
          ZSqrt2.ofInt 2 * twiceForm cuspVertex (unitVec5 k) * bhpLayerNormal 0 i
      have h4 : ZSqrt2.ofInt (2 * 2 + 0 * 0 + 0 * 0) = ZSqrt2.ofInt 4 := rfl
      have hz : ZSqrt2.ofInt 0 = 0 := rfl
      rw [h4, hz]; ring
    · obtain ⟨rfl, rfl, rfl⟩ := h1 rfl
      change _ = unitVec5 k i + (ZSqrt2.ofInt 2 * twiceForm (bhpLayerNormal 1) (unitVec5 k) -
          ZSqrt2.ofInt 4 * twiceForm cuspVertex (unitVec5 k)) * cuspVertex i -
          ZSqrt2.ofInt 2 * twiceForm cuspVertex (unitVec5 k) * bhpLayerNormal 1 i
      have h4 : ZSqrt2.ofInt (0 * 0 + 2 * 2 + 0 * 0) = ZSqrt2.ofInt 4 := rfl
      have hz : ZSqrt2.ofInt 0 = 0 := rfl
      rw [h4, hz]; ring
    · obtain ⟨rfl, rfl, rfl⟩ := h2 rfl
      change _ = unitVec5 k i + (ZSqrt2.ofInt 2 * twiceForm (bhpLayerNormal 2) (unitVec5 k) -
          ZSqrt2.ofInt 4 * twiceForm cuspVertex (unitVec5 k)) * cuspVertex i -
          ZSqrt2.ofInt 2 * twiceForm cuspVertex (unitVec5 k) * bhpLayerNormal 2 i
      have h4 : ZSqrt2.ofInt (0 * 0 + 0 * 0 + 2 * 2) = ZSqrt2.ofInt 4 := rfl
      have hz : ZSqrt2.ofInt 0 = 0 := rfl
      rw [h4, hz]; ring
  exact ⟨hEq 0 2 0 0 (fun _ => ⟨rfl, rfl, rfl⟩) (by decide) (by decide),
         hEq 1 0 2 0 (by decide) (fun _ => ⟨rfl, rfl, rfl⟩) (by decide),
         hEq 2 0 0 2 (by decide) (by decide) (fun _ => ⟨rfl, rfl, rfl⟩)⟩

/-- Headline Theorem 1 (Exact `ℤ^3` Parabolic Horosphere Group, `u_j^2 = T_j`, and Universal `Z^3` Metric):
    1. `bhpHoroMat m0 m1 m2` forms a faithful abelian `ℤ^3` subgroup of `O^+(4,1; ℤ[√2])` for ALL
       `m0, m1, m2, n0, n1, n2 : ℤ` (`U(0,0,0) = I_5`, `U(m) U(n) = U(m+n)`, `U(m)ᵀ (2B) U(m) = 2B`).
    2. Every `U(m)` fixes `cuspVertex` and preserves the horosphere slice `2 B(U(m) c_0, v_cusp) = -2`.
    3. Every `U(m)` generates exact flat Euclidean parabolic metric distances
       `2 B(U(m) c_0, c_0) = -2 - 4(m_0^2 + m_1^2 + m_2^2)` across all `(m_0, m_1, m_2) : ℤ^3`.
    4. Exact `{3,4,3,4}` generator bridge: unit translations carry `c_0` to its octahedral layer neighbors
       `k_0 c_0, k_4 c_0, k_8 c_0`, squaring to the step-2 frame translations `T_0 = F_0 F_1`,
       `T_1 = F_4 F_5`, `T_2 = F_8 F_9` with `2 B(T^k c_0, c_0) = -2 - 16(k_0^2 + k_1^2 + k_2^2)`
       for ALL `(k_0, k_1, k_2) : ℤ^3`. -/
theorem thm_bhp_parabolic_horosphere_z3_and_cusp_fix :
    (bhpHoroMat 0 0 0 = mat5Id ∧
      (∀ m0 m1 m2 n0 n1 n2 : ℤ,
        mat5Mul (bhpHoroMat m0 m1 m2) (bhpHoroMat n0 n1 n2) =
          bhpHoroMat (m0 + n0) (m1 + n1) (m2 + n2) ∧
        mat5Mul (bhpHoroMat m0 m1 m2) (bhpHoroMat n0 n1 n2) =
          mat5Mul (bhpHoroMat n0 n1 n2) (bhpHoroMat m0 m1 m2)) ∧
      (∀ m0 m1 m2 : ℤ,
        mat5Mul (mat5Transpose (bhpHoroMat m0 m1 m2)) (mat5Mul twiceGram (bhpHoroMat m0 m1 m2)) =
          twiceGram ∧
        mat5Vec (bhpHoroMat m0 m1 m2) cuspVertex = cuspVertex ∧
        twiceForm (mat5Vec (bhpHoroMat m0 m1 m2) baseCenter) cuspVertex = ZSqrt2.ofInt (-2) ∧
        twiceForm (mat5Vec (bhpHoroMat m0 m1 m2) baseCenter) baseCenter =
          ZSqrt2.ofInt (-2 - 4 * (m0 * m0 + m1 * m1 + m2 * m2)))) ∧
    (mat5Vec (bhpHoroMat 1 0 0) baseCenter = mat5Vec (transport ⟨0, by decide⟩) baseCenter ∧
      mat5Vec (bhpHoroMat 0 1 0) baseCenter = mat5Vec (transport ⟨4, by decide⟩) baseCenter ∧
      mat5Vec (bhpHoroMat 0 0 1) baseCenter = mat5Vec (transport ⟨8, by decide⟩) baseCenter ∧
      bhpHoroMat 2 0 0 = bhpFrameT 0 ∧
      bhpHoroMat 0 2 0 = bhpFrameT 1 ∧
      bhpHoroMat 0 0 2 = bhpFrameT 2 ∧
      ∀ k0 k1 k2 : ℤ,
        twiceForm (mat5Vec (bhpHoroMat (2 * k0) (2 * k1) (2 * k2)) baseCenter) baseCenter =
          ZSqrt2.ofInt (-2 - 16 * (k0 * k0 + k1 * k1 + k2 * k2))) := by
  have hId : bhpHoroMat 0 0 0 = mat5Id := by
    funext i j
    rw [← congrFun (bhp_mat5Vec_unit (bhpHoroMat 0 0 0) j) i,
      congrFun (bhp_horoMat_vec 0 0 0 (unitVec5 j)) i]
    have hz : ZSqrt2.ofInt 0 = 0 := rfl
    have hz2 : ZSqrt2.ofInt (0 * 0 + 0 * 0 + 0 * 0) = 0 := rfl
    rw [hz, hz2]
    by_cases hij : i = j
    · subst hij
      simp only [unitVec5, mat5Id, ↓reduceIte]
      rw [show ZSqrt2.one = (1 : ZSqrt2) from rfl]
      ring
    · have he1 : unitVec5 j i = ZSqrt2.zero := ite_eq_right_iff.mpr (fun h => absurd h hij)
      have he2 : mat5Id i j = ZSqrt2.zero := ite_eq_right_iff.mpr (fun h => absurd h hij)
      rw [he1, he2, show ZSqrt2.zero = (0 : ZSqrt2) from rfl]
      ring
  have hStepVec : ∀ (a : Fin 24) (w : Vec5),
      (mat5Vec (transport a) baseCenter = fun i => baseCenter i + ZSqrt2.scale 2 (facetNormal a i)) →
      w = facetNormal a →
      ∀ m0 m1 m2 : ℤ,
      (ZSqrt2.ofInt m0 * ZSqrt2.ofInt (-2) + ZSqrt2.ofInt m1 * ZSqrt2.ofInt (-2) +
        ZSqrt2.ofInt m2 * ZSqrt2.ofInt (-2) -
        ZSqrt2.ofInt (m0 * m0 + m1 * m1 + m2 * m2) * ZSqrt2.ofInt (-2) = 0) →
      ((fun i => ZSqrt2.ofInt m0 * bhpLayerNormal 0 i + ZSqrt2.ofInt m1 * bhpLayerNormal 1 i +
        ZSqrt2.ofInt m2 * bhpLayerNormal 2 i) = w) →
      mat5Vec (bhpHoroMat m0 m1 m2) baseCenter = mat5Vec (transport a) baseCenter := by
    intro a w hT hw m0 m1 m2 hC hS
    rw [hT, bhp_horoMat_vec, bhp_basis_gram.2.2.2.1,
      bhp_basis_gram.2.2.2.2.1 0, bhp_basis_gram.2.2.2.2.1 1, bhp_basis_gram.2.2.2.2.1 2]
    funext i
    have hCi := congrFun hS i
    rw [hw] at hCi
    rw [hC, zero_mul, add_zero, hCi, bhp_zsqrt2_scale2, show ZSqrt2.ofInt (-2) = (-2 : ZSqrt2) from rfl]
    ring
  have hT_vec : ∀ a : Fin 24,
      mat5Vec (transport a) baseCenter = fun i => baseCenter i + ZSqrt2.scale 2 (facetNormal a i) := by
    intro a
    unfold transport
    rw [bhp_mat5Vec_mul]
    have hZ : mat5Vec centralInversion baseCenter = baseCenter := thm_central_inversion_properties.2.2.2.1
    rw [hZ, faceReflection, bhp_reflection_vec, thm_24_facets_geometry.2.2.2.1 a]
    funext i
    rw [bhp_zsqrt2_scale2, show ZSqrt2.ofInt (-2) = (-2 : ZSqrt2) from rfl]
    ring
  have hStep0 : mat5Vec (bhpHoroMat 1 0 0) baseCenter = mat5Vec (transport ⟨0, by decide⟩) baseCenter := by
    refine hStepVec ⟨0, by decide⟩ (bhpLayerNormal 0) (hT_vec _) rfl 1 0 0 (by decide) ?_
    funext i; have hz : ZSqrt2.ofInt 0 = 0 := rfl; have ho : ZSqrt2.ofInt 1 = 1 := rfl; rw [hz, ho]; ring
  have hStep1 : mat5Vec (bhpHoroMat 0 1 0) baseCenter = mat5Vec (transport ⟨4, by decide⟩) baseCenter := by
    refine hStepVec ⟨4, by decide⟩ (bhpLayerNormal 1) (hT_vec _) rfl 0 1 0 (by decide) ?_
    funext i; have hz : ZSqrt2.ofInt 0 = 0 := rfl; have ho : ZSqrt2.ofInt 1 = 1 := rfl; rw [hz, ho]; ring
  have hStep2 : mat5Vec (bhpHoroMat 0 0 1) baseCenter = mat5Vec (transport ⟨8, by decide⟩) baseCenter := by
    refine hStepVec ⟨8, by decide⟩ (bhpLayerNormal 2) (hT_vec _) rfl 0 0 1 (by decide) ?_
    funext i; have hz : ZSqrt2.ofInt 0 = 0 := rfl; have ho : ZSqrt2.ofInt 1 = 1 := rfl; rw [hz, ho]; ring
  have hFixCusp : ∀ m0 m1 m2 : ℤ, mat5Vec (bhpHoroMat m0 m1 m2) cuspVertex = cuspVertex := by
    intro m0 m1 m2
    funext i
    rw [bhp_horoMat_vec, bhp_twiceForm_symm (bhpLayerNormal 0) cuspVertex,
      bhp_twiceForm_symm (bhpLayerNormal 1) cuspVertex,
      bhp_twiceForm_symm (bhpLayerNormal 2) cuspVertex]
    rw [bhp_basis_gram.1, bhp_basis_gram.2.1 0, bhp_basis_gram.2.1 1, bhp_basis_gram.2.1 2]
    ring
  have hDist : ∀ m0 m1 m2 : ℤ,
      twiceForm (mat5Vec (bhpHoroMat m0 m1 m2) baseCenter) baseCenter =
        ZSqrt2.ofInt (-2 - 4 * (m0 * m0 + m1 * m1 + m2 * m2)) := by
    intro m0 m1 m2
    rw [bhp_horoMat_vec]
    simp only [bhp_twiceForm_sub_left, bhp_twiceForm_add_left, bhp_twiceForm_smul_left]
    rw [bhp_twiceForm_symm (bhpLayerNormal 0) baseCenter,
      bhp_twiceForm_symm (bhpLayerNormal 1) baseCenter,
      bhp_twiceForm_symm (bhpLayerNormal 2) baseCenter]
    have hc := bhp_basis_gram.2.2.2.1
    rw [hc, bhp_basis_gram.2.2.2.2.2]
    have hb0 : twiceForm baseCenter (bhpLayerNormal 0) = ZSqrt2.ofInt (-2) := by
      rw [bhp_twiceForm_symm]; exact bhp_basis_gram.2.2.2.2.1 0
    have hb1 : twiceForm baseCenter (bhpLayerNormal 1) = ZSqrt2.ofInt (-2) := by
      rw [bhp_twiceForm_symm]; exact bhp_basis_gram.2.2.2.2.1 1
    have hb2 : twiceForm baseCenter (bhpLayerNormal 2) = ZSqrt2.ofInt (-2) := by
      rw [bhp_twiceForm_symm]; exact bhp_basis_gram.2.2.2.2.1 2
    rw [hb0, hb1, hb2]
    have hSub : ∀ a b : ℤ, ZSqrt2.ofInt (a - b) = ZSqrt2.ofInt a - ZSqrt2.ofInt b := fun a b => by
      ext <;> rfl
    have hNeg2 : ZSqrt2.ofInt (-2) = (-2 : ZSqrt2) := rfl
    have h4 : ZSqrt2.ofInt 4 = (4 : ZSqrt2) := rfl
    have hSq : ZSqrt2.ofInt (m0 * m0 + m1 * m1 + m2 * m2) =
        ZSqrt2.ofInt m0 * ZSqrt2.ofInt m0 + ZSqrt2.ofInt m1 * ZSqrt2.ofInt m1 +
          ZSqrt2.ofInt m2 * ZSqrt2.ofInt m2 := by
      simp only [bhp_zsqrt2_ofInt_add, bhp_zsqrt2_ofInt_mul]
    rw [hSub, bhp_zsqrt2_ofInt_mul, hSq, hNeg2, h4]
    ring
  have hSheet : ∀ m0 m1 m2 : ℤ,
      twiceForm (mat5Vec (bhpHoroMat m0 m1 m2) baseCenter) cuspVertex = ZSqrt2.ofInt (-2) := by
    intro m0 m1 m2
    rw [bhp_twiceForm_symm, bhp_horo_twiceForm_v, bhp_basis_gram.2.2.2.1]
  refine ⟨⟨hId, ?_, ?_⟩, hStep0, hStep1, hStep2, bhp_frameT_eq_horoMat.1, bhp_frameT_eq_horoMat.2.1,
    bhp_frameT_eq_horoMat.2.2, ?_⟩
  · intro m0 m1 m2 n0 n1 n2
    refine ⟨bhp_horo_mul m0 m1 m2 n0 n1 n2, ?_⟩
    rw [bhp_horo_mul, bhp_horo_mul, add_comm m0 n0, add_comm m1 n1, add_comm m2 n2]
  · intro m0 m1 m2
    exact ⟨bhp_horo_lorentz m0 m1 m2, hFixCusp m0 m1 m2, hSheet m0 m1 m2, hDist m0 m1 m2⟩
  · intro k0 k1 k2
    rw [hDist (2 * k0) (2 * k1) (2 * k2)]
    congr 1
    ring


/-! ## Section 2: General Block Dirichlet-to-Neumann (DtN) Schur Complement & Harmonic Minimization -/

/-- Dirichlet-to-Neumann (DtN) Schur complement boundary operator `S = A_00 - A_0B A_BB⁻¹ A_0Bᵀ`. -/
noncomputable def dtnSchur {m n : ℕ}
    (A00 : Matrix (Fin m) (Fin m) ℝ)
    (A0B : Matrix (Fin m) (Fin n) ℝ)
    (ABB : Matrix (Fin n) (Fin n) ℝ) : Matrix (Fin m) (Fin m) ℝ :=
  A00 - A0B * ABB⁻¹ * A0Bᵀ

/-- Discrete harmonic extension `u_B^* = - A_BB⁻¹ (A_0Bᵀ u_0)` minimizing the bulk quadratic energy. -/
noncomputable def harmonicExt {m n : ℕ}
    (A0B : Matrix (Fin m) (Fin n) ℝ)
    (ABB : Matrix (Fin n) (Fin n) ℝ)
    (u0 : Fin m → ℝ) : Fin n → ℝ :=
  -(ABB⁻¹ *ᵥ (A0Bᵀ *ᵥ u0))

/-- Full bulk quadratic Dirichlet energy `E(u_0, u_B) = u_0ᵀ A_00 u_0 + 2 u_0ᵀ A_0B u_B + u_Bᵀ A_BB u_B`. -/
def bulkBlockEnergy {m n : ℕ}
    (A00 : Matrix (Fin m) (Fin m) ℝ)
    (A0B : Matrix (Fin m) (Fin n) ℝ)
    (ABB : Matrix (Fin n) (Fin n) ℝ)
    (u0 : Fin m → ℝ) (uB : Fin n → ℝ) : ℝ :=
  u0 ⬝ᵥ (A00 *ᵥ u0) + 2 * (u0 ⬝ᵥ (A0B *ᵥ uB)) + uB ⬝ᵥ (ABB *ᵥ uB)

private theorem real_hermitian_iff_symm {k : ℕ} (M : Matrix (Fin k) (Fin k) ℝ) :
    M.IsHermitian ↔ Mᵀ = M := by
  have hConj : Mᴴ = Mᵀ := Matrix.conjTranspose_eq_transpose_of_trivial M
  constructor
  · intro h; rw [← hConj]; exact h
  · intro h; change Mᴴ = M; rw [hConj]; exact h

private theorem real_posDef_inv_symm {k : ℕ} {M : Matrix (Fin k) (Fin k) ℝ}
    (hM : M.PosDef) : (M⁻¹)ᵀ = M⁻¹ := by
  have hSym : Mᵀ = M := (real_hermitian_iff_symm M).mp hM.isHermitian
  have hDet : IsUnit M.det := (Matrix.isUnit_iff_isUnit_det M).mp hM.isUnit
  have hLR : M * M⁻¹ = 1 := Matrix.mul_nonsing_inv M hDet
  have hT : (M⁻¹)ᵀ * M = 1 := by
    calc (M⁻¹)ᵀ * M = (M⁻¹)ᵀ * Mᵀ := by rw [hSym]
      _ = (M * M⁻¹)ᵀ := by rw [Matrix.transpose_mul]
      _ = 1 := by rw [hLR, Matrix.transpose_one]
  calc (M⁻¹)ᵀ = (M⁻¹)ᵀ * (M * M⁻¹) := by rw [hLR, Matrix.mul_one]
    _ = ((M⁻¹)ᵀ * M) * M⁻¹ := by rw [Matrix.mul_assoc]
    _ = M⁻¹ := by rw [hT, Matrix.one_mul]

private theorem finsupp_quad_eq_dot {ι : Type*} [Fintype ι]
    (M : Matrix ι ι ℝ) (x : ι →₀ ℝ) :
    (x.sum fun i xi => x.sum fun j xj => xi * M i j * xj) =
      (fun i => x i) ⬝ᵥ (M *ᵥ (fun i => x i)) := by
  rw [Finsupp.sum_fintype _ _ (fun _ => by simp)]
  simp only [dotProduct, Matrix.mulVec]
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [Finsupp.sum_fintype _ _ (fun _ => by simp), Finset.mul_sum]
  refine Finset.sum_congr rfl fun j _ => by ring

private theorem real_posDef_dot_pos {k : ℕ} {M : Matrix (Fin k) (Fin k) ℝ}
    (hM : M.PosDef) {v : Fin k → ℝ} (hv : v ≠ 0) : 0 < v ⬝ᵥ (M *ᵥ v) := by
  let x : Fin k →₀ ℝ := Finsupp.equivFunOnFinite.symm v
  have hxEq : (fun i => x i) = v := rfl
  have hxNe : x ≠ 0 := by
    intro h0
    apply hv
    funext i
    exact congrArg (fun f : Fin k →₀ ℝ => f i) h0
  have hxPos : 0 < x.sum fun i xi => x.sum fun j xj => xi * M i j * xj := by
    simpa only [star_trivial] using hM.2 hxNe
  rw [finsupp_quad_eq_dot, hxEq] at hxPos
  exact hxPos

/-- Exact equivalence between `bulkBlockEnergy` and the Mathlib block matrix quadratic form
    `fromBlocks A_00 A_0B A_0Bᵀ A_BB`. -/
private theorem bulkBlockEnergy_eq_fromBlocks {m n : ℕ}
    (A00 : Matrix (Fin m) (Fin m) ℝ)
    (A0B : Matrix (Fin m) (Fin n) ℝ)
    (ABB : Matrix (Fin n) (Fin n) ℝ)
    (u0 : Fin m → ℝ) (uB : Fin n → ℝ) :
    bulkBlockEnergy A00 A0B ABB u0 uB =
      (Sum.elim u0 uB) ⬝ᵥ ((Matrix.fromBlocks A00 A0B A0Bᵀ ABB) *ᵥ (Sum.elim u0 uB)) := by
  have hSymTerm : uB ⬝ᵥ (A0Bᵀ *ᵥ u0) = u0 ⬝ᵥ (A0B *ᵥ uB) := by
    rw [Matrix.dotProduct_mulVec, Matrix.vecMul_transpose, dotProduct_comm]
  have hInl : (Sum.elim u0 uB) ∘ Sum.inl = u0 := rfl
  have hInr : (Sum.elim u0 uB) ∘ Sum.inr = uB := rfl
  simp only [Matrix.fromBlocks_mulVec, dotProduct, Fintype.sum_sum_type, Sum.elim_inl, Sum.elim_inr,
    hInl, hInr, Pi.add_apply]
  have h1 : (∑ x : Fin m, u0 x * ((A00 *ᵥ u0) x + (A0B *ᵥ uB) x)) =
      u0 ⬝ᵥ (A00 *ᵥ u0) + u0 ⬝ᵥ (A0B *ᵥ uB) := by
    simp only [mul_add, Finset.sum_add_distrib, dotProduct]
  have h2 : (∑ x : Fin n, uB x * ((A0Bᵀ *ᵥ u0) x + (ABB *ᵥ uB) x)) =
      uB ⬝ᵥ (A0Bᵀ *ᵥ u0) + uB ⬝ᵥ (ABB *ᵥ uB) := by
    simp only [mul_add, Finset.sum_add_distrib, dotProduct]
  rw [h1, h2, hSymTerm]
  unfold bulkBlockEnergy
  ring

/-- Headline Theorem 2 (General Block DtN Schur Complement Symmetry, Harmonic Minimization & PSD):
    For ANY dimensions `m, n : ℕ`, ANY real symmetric `A_00`, ANY coupling block `A_0B`, and ANY
    positive-definite bulk core `A_BB.PosDef`:
    1. `S = A_00 - A_0B A_BB⁻¹ A_0Bᵀ` is symmetric (`Sᵀ = S` and `S.IsHermitian`).
    2. Exact completion-of-squares energy identity around `u_B^* = -A_BB⁻¹ A_0Bᵀ u_0`:
       `E(u_0, u_B) = u_0ᵀ S u_0 + (u_B - u_B^*)ᵀ A_BB (u_B - u_B^*)` for ALL `u_0, u_B`.
    3. `u_B^*` attains exact boundary energy `E(u_0, u_B^*) = u_0ᵀ S u_0` and is the UNIQUE strict
       global minimizer over all bulk extensions (`u_0ᵀ S u_0 < E(u_0, u_B)` whenever `u_B ≠ u_B^*`).
    4. If the full bulk quadratic form `fromBlocks A_00 A_0B A_0Bᵀ A_BB` is positive semidefinite
       (nonnegative total Dirichlet energy), then `S.PosSemidef`.
    5. Concrete `1 + 1` hyperbolic slab DtN Schur complement certificate via
       `Vibe.Base.MathlibBridges.posDef_fromBlocks11`. -/
theorem thm_bhp_dtn_schur_complement_psd_and_harmonic_min :
    (∀ {m n : ℕ}
      (A00 : Matrix (Fin m) (Fin m) ℝ)
      (A0B : Matrix (Fin m) (Fin n) ℝ)
      (ABB : Matrix (Fin n) (Fin n) ℝ),
      A00ᵀ = A00 → ABB.PosDef →
      let S := dtnSchur A00 A0B ABB
      let uStar := harmonicExt A0B ABB
      Sᵀ = S ∧
      S.IsHermitian ∧
      (∀ u0 uB,
        bulkBlockEnergy A00 A0B ABB u0 uB =
          u0 ⬝ᵥ (S *ᵥ u0) + (uB - uStar u0) ⬝ᵥ (ABB *ᵥ (uB - uStar u0))) ∧
      (∀ u0, bulkBlockEnergy A00 A0B ABB u0 (uStar u0) = u0 ⬝ᵥ (S *ᵥ u0)) ∧
      (∀ u0 uB, uB ≠ uStar u0 → u0 ⬝ᵥ (S *ᵥ u0) < bulkBlockEnergy A00 A0B ABB u0 uB) ∧
      ((Matrix.fromBlocks A00 A0B A0Bᵀ ABB).PosSemidef → S.PosSemidef)) ∧
    (let A : Matrix (Fin 1) (Fin 1) ℝ := Matrix.of fun _ _ => 24
     let B : Matrix (Fin 1) (Fin 1) ℝ := Matrix.of fun _ _ => -1
     let D : Matrix (Fin 1) (Fin 1) ℝ := Matrix.of fun _ _ => 18
     (Matrix.fromBlocks A B Bᴴ D).PosDef ∧
     (dtnSchur D Bᵀ A) 0 0 = (431 / 24 : ℝ)) := by
  refine ⟨?_, ?_⟩
  · intro m n A00 A0B ABB h00 hBB S uStar
    have hBB_sym : ABBᵀ = ABB := (real_hermitian_iff_symm ABB).mp hBB.isHermitian
    have hInv_sym : (ABB⁻¹)ᵀ = ABB⁻¹ := real_posDef_inv_symm hBB
    have hDetBB : IsUnit ABB.det := (Matrix.isUnit_iff_isUnit_det ABB).mp hBB.isUnit
    have hLR : ABB * ABB⁻¹ = 1 := Matrix.mul_nonsing_inv ABB hDetBB
    have hSymm : Sᵀ = S := by
      dsimp only [S, dtnSchur]
      rw [Matrix.transpose_sub, h00, Matrix.transpose_mul, Matrix.transpose_mul,
        Matrix.transpose_transpose, hInv_sym, Matrix.mul_assoc]
    have hHerm : S.IsHermitian := (real_hermitian_iff_symm S).mpr hSymm
    have hAbbStar : ∀ u0 : Fin m → ℝ, ABB *ᵥ (uStar u0) = -(A0Bᵀ *ᵥ u0) := by
      intro u0
      dsimp only [uStar, harmonicExt]
      rw [Matrix.mulVec_neg, Matrix.mulVec_mulVec, hLR, Matrix.one_mulVec]
    have hComp : ∀ u0 uB,
        bulkBlockEnergy A00 A0B ABB u0 uB =
          u0 ⬝ᵥ (S *ᵥ u0) + (uB - uStar u0) ⬝ᵥ (ABB *ᵥ (uB - uStar u0)) := by
      intro u0 uB
      have hCross : uB ⬝ᵥ (ABB *ᵥ uStar u0) = -(u0 ⬝ᵥ (A0B *ᵥ uB)) := by
        rw [hAbbStar u0, dotProduct_neg, Matrix.dotProduct_mulVec, Matrix.vecMul_transpose, dotProduct_comm]
      have hCross2 : uStar u0 ⬝ᵥ (ABB *ᵥ uB) = -(u0 ⬝ᵥ (A0B *ᵥ uB)) := by
        calc uStar u0 ⬝ᵥ (ABB *ᵥ uB)
            = (uStar u0 ᵥ* ABB) ⬝ᵥ uB := Matrix.dotProduct_mulVec _ _ _
          _ = uB ⬝ᵥ (uStar u0 ᵥ* ABB) := dotProduct_comm _ _
          _ = uB ⬝ᵥ (uStar u0 ᵥ* ABBᵀ) := by rw [hBB_sym]
          _ = uB ⬝ᵥ (ABB *ᵥ uStar u0) := by rw [Matrix.vecMul_transpose]
          _ = -(u0 ⬝ᵥ (A0B *ᵥ uB)) := hCross
      have hQuadStar : uStar u0 ⬝ᵥ (ABB *ᵥ uStar u0) =
          u0 ⬝ᵥ ((A0B * ABB⁻¹ * A0Bᵀ) *ᵥ u0) := by
        calc uStar u0 ⬝ᵥ (ABB *ᵥ uStar u0)
            = uStar u0 ⬝ᵥ (-(A0Bᵀ *ᵥ u0)) := by rw [hAbbStar u0]
          _ = -(uStar u0 ⬝ᵥ (A0Bᵀ *ᵥ u0)) := dotProduct_neg _ _
          _ = -((-(ABB⁻¹ *ᵥ (A0Bᵀ *ᵥ u0))) ⬝ᵥ (A0Bᵀ *ᵥ u0)) := rfl
          _ = (ABB⁻¹ *ᵥ (A0Bᵀ *ᵥ u0)) ⬝ᵥ (A0Bᵀ *ᵥ u0) := by rw [neg_dotProduct, neg_neg]
          _ = (A0Bᵀ *ᵥ u0) ⬝ᵥ (ABB⁻¹ *ᵥ (A0Bᵀ *ᵥ u0)) := dotProduct_comm _ _
          _ = (u0 ᵥ* A0B) ⬝ᵥ (ABB⁻¹ *ᵥ (A0Bᵀ *ᵥ u0)) := by
                conv_lhs => arg 1; rw [← Matrix.vecMul_transpose, Matrix.transpose_transpose]
          _ = u0 ⬝ᵥ (A0B *ᵥ (ABB⁻¹ *ᵥ (A0Bᵀ *ᵥ u0))) := (Matrix.dotProduct_mulVec _ _ _).symm
          _ = u0 ⬝ᵥ ((A0B * ABB⁻¹ * A0Bᵀ) *ᵥ u0) := by
                rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec]
      have hSchurApply : u0 ⬝ᵥ (S *ᵥ u0) =
          u0 ⬝ᵥ (A00 *ᵥ u0) - u0 ⬝ᵥ ((A0B * ABB⁻¹ * A0Bᵀ) *ᵥ u0) := by
        dsimp only [S, dtnSchur]
        rw [Matrix.sub_mulVec, dotProduct_sub]
      unfold bulkBlockEnergy
      rw [Matrix.mulVec_sub, dotProduct_sub, sub_dotProduct, sub_dotProduct,
        hCross, hCross2, hQuadStar, hSchurApply]
      ring
    have hAtStar : ∀ u0, bulkBlockEnergy A00 A0B ABB u0 (uStar u0) = u0 ⬝ᵥ (S *ᵥ u0) := by
      intro u0
      rw [hComp u0 (uStar u0), sub_self, Matrix.mulVec_zero, dotProduct_zero, add_zero]
    have hMin : ∀ u0 uB, uB ≠ uStar u0 → u0 ⬝ᵥ (S *ᵥ u0) < bulkBlockEnergy A00 A0B ABB u0 uB := by
      intro u0 uB hne
      rw [hComp u0 uB]
      have hDiffNe : uB - uStar u0 ≠ 0 := sub_ne_zero.mpr hne
      have hPos : 0 < (uB - uStar u0) ⬝ᵥ (ABB *ᵥ (uB - uStar u0)) :=
        real_posDef_dot_pos hBB hDiffNe
      linarith
    have hPSD : (Matrix.fromBlocks A00 A0B A0Bᵀ ABB).PosSemidef → S.PosSemidef := by
      intro hBlk
      refine ⟨hHerm, ?_⟩
      intro x
      simp only [star_trivial]
      rw [finsupp_quad_eq_dot, ← hAtStar (fun i => x i), bulkBlockEnergy_eq_fromBlocks]
      let z : Fin m ⊕ Fin n →₀ ℝ := Finsupp.equivFunOnFinite.symm (Sum.elim (fun i => x i) (uStar (fun i => x i)))
      have hzEq : (fun s => z s) = Sum.elim (fun i => x i) (uStar (fun i => x i)) := rfl
      have hNonneg : 0 ≤ z.sum fun i zi => z.sum fun j zj =>
          zi * (Matrix.fromBlocks A00 A0B A0Bᵀ ABB) i j * zj := by
        simpa only [star_trivial] using hBlk.2 z
      rw [finsupp_quad_eq_dot, hzEq] at hNonneg
      exact hNonneg
    exact ⟨hSymm, hHerm, hComp, hAtStar, hMin, hPSD⟩
  · intro A B D
    have hA_diag : A = Matrix.diagonal (fun _ : Fin 1 => (24 : ℝ)) := by
      ext i j; fin_cases i; fin_cases j; rfl
    have hA : A.PosDef := by
      rw [hA_diag, Matrix.posDef_diagonal_iff]
      intro _; norm_num
    have hAinv : A⁻¹ 0 0 = (1 / 24 : ℝ) := by
      have hDet : IsUnit A.det := (Matrix.isUnit_iff_isUnit_det A).mp hA.isUnit
      have hMul : (A * A⁻¹) 0 0 = 1 := by rw [Matrix.mul_nonsing_inv A hDet]; rfl
      rw [Matrix.mul_apply, Fin.sum_univ_one] at hMul
      have hA00 : A 0 0 = 24 := rfl
      rw [hA00] at hMul
      linarith
    have hSval : (D - Bᴴ * A⁻¹ * B) 0 0 = (431 / 24 : ℝ) := by
      simp only [Matrix.sub_apply, Matrix.mul_apply, Matrix.conjTranspose_apply,
        Fin.sum_univ_one, star_trivial]
      change 18 - ((-1 : ℝ) * A⁻¹ 0 0 * (-1 : ℝ)) = 431 / 24
      rw [hAinv]
      norm_num
    have hS_diag : (D - Bᴴ * A⁻¹ * B) = Matrix.diagonal (fun _ : Fin 1 => (431 / 24 : ℝ)) := by
      ext i j; fin_cases i; fin_cases j
      change (D - Bᴴ * A⁻¹ * B) 0 0 = 431 / 24
      exact hSval
    have hS_pd : (D - Bᴴ * A⁻¹ * B).PosDef := by
      rw [hS_diag, Matrix.posDef_diagonal_iff]
      intro _; norm_num
    refine ⟨Vibe.Base.MathlibBridges.posDef_fromBlocks11 B D hA hS_pd, ?_⟩
    have hTrans : Bᴴ = Bᵀ := Matrix.conjTranspose_eq_transpose_of_trivial B
    have hDtnEq : dtnSchur D Bᵀ A = D - Bᴴ * A⁻¹ * B := by
      dsimp only [dtnSchur]
      rw [Matrix.transpose_transpose, ← hTrans]
    rw [hDtnEq, hSval]


/-! ## Section 3: 3D `{4,3,4}` Cubic `W(B_3)` Degree-4 Anisotropy vs 4D `D_4` `SO(4)` Isotropy -/

/-- Exact 6 horosphere nearest-neighbor unit axes `±e_0, ±e_1, ±e_2` of the 3D cubic `{4,3,4}` cusp slice. -/
def cubicAxis (a : Fin 6) (i : Fin 3) : ℤ :=
  if a.val / 2 = i.val then (if a.val % 2 = 0 then 1 else -1) else 0

/-- 3D quartic cubic defect `I_4(k) - (3/5) |k|^4` scaled by 2 to match `∑_a (e_a · k)^4`. -/
noncomputable def cubicQuarticDefect (k : Fin 3 → ℝ) : ℝ :=
  2 * (k 0 ^ 4 + k 1 ^ 4 + k 2 ^ 4) - (6 / 5 : ℝ) * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ^ 2

/-- Permutation table of `S_3` on `Fin 3` (`6` elements). -/
def perm3 (p : Fin 6) : Fin 3 → Fin 3
  | i => match p.val, i.val with
    | 0, 0 => 0 | 0, 1 => 1 | 0, 2 => 2
    | 1, 0 => 0 | 1, 1 => 2 | 1, 2 => 1
    | 2, 0 => 1 | 2, 1 => 0 | 2, 2 => 2
    | 3, 0 => 1 | 3, 1 => 2 | 3, 2 => 0
    | 4, 0 => 2 | 4, 1 => 0 | 4, 2 => 1
    | 5, 0 => 2 | 5, 1 => 1 | _, _ => 0

/-- Exact 48-element signed permutation group `W(B_3) = (ℤ/2)^3 ⋊ S_3` stabilizing `cuspVertex` in `W(F_4)`. -/
structure SignedPerm3 where
  s0 : Bool
  s1 : Bool
  s2 : Bool
  perm : Fin 6
  deriving DecidableEq, Fintype

/-- Linear action of `g ∈ W(B_3)` on `k ∈ ℝ^3`. -/
def wb3Act (g : SignedPerm3) (k : Fin 3 → ℝ) : Fin 3 → ℝ
  | ⟨0, _⟩ => (if g.s0 then 1 else -1) * k (perm3 g.perm 0)
  | ⟨1, _⟩ => (if g.s1 then 1 else -1) * k (perm3 g.perm 1)
  | ⟨2, _⟩ => (if g.s2 then 1 else -1) * k (perm3 g.perm 2)

private theorem wb3_card_48 : Fintype.card SignedPerm3 = 48 := by
  decide

private theorem cubicAxis_moments (k : Fin 3 → ℝ) :
    (∑ a : Fin 6, (∑ i : Fin 3, (cubicAxis a i : ℝ) * k i) ^ 2 =
      2 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)) ∧
    (∑ a : Fin 6, (∑ i : Fin 3, (cubicAxis a i : ℝ) * k i) ^ 4 =
      2 * (k 0 ^ 4 + k 1 ^ 4 + k 2 ^ 4)) := by
  simp only [Fin.sum_univ_six, Fin.sum_univ_three, cubicAxis]
  norm_num
  constructor <;> ring

private theorem wb3_invariants (g : SignedPerm3) (k : Fin 3 → ℝ) :
    (wb3Act g k 0 ^ 2 + wb3Act g k 1 ^ 2 + wb3Act g k 2 ^ 2 = k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ∧
    (wb3Act g k 0 ^ 4 + wb3Act g k 1 ^ 4 + wb3Act g k 2 ^ 4 = k 0 ^ 4 + k 1 ^ 4 + k 2 ^ 4) ∧
    (Real.cos (wb3Act g k 0) + Real.cos (wb3Act g k 1) + Real.cos (wb3Act g k 2) =
      Real.cos (k 0) + Real.cos (k 1) + Real.cos (k 2)) := by
  rcases g with ⟨s0, s1, s2, p⟩
  dsimp only [wb3Act]
  have hp : ∀ f : Fin 3 → ℝ, f (perm3 p 0) + f (perm3 p 1) + f (perm3 p 2) = f 0 + f 1 + f 2 := by
    intro f
    fin_cases p <;> simp [perm3] <;> ring
  have hcosSgn : ∀ (b : Bool) (x : ℝ), Real.cos ((if b then (1 : ℝ) else -1) * x) = Real.cos x := by
    intro b x; cases b <;> simp [Real.cos_neg]
  have hsqSgn : ∀ (b : Bool) (x : ℝ), ((if b then (1 : ℝ) else -1) * x) ^ 2 = x ^ 2 := by
    intro b x; cases b <;> simp
  have h4Sgn : ∀ (b : Bool) (x : ℝ), ((if b then (1 : ℝ) else -1) * x) ^ 4 = x ^ 4 := by
    intro b x
    cases b
    · simp; ring
    · simp
  refine ⟨?_, ?_, ?_⟩
  · simp only [hsqSgn]; exact hp (fun i => k i ^ 2)
  · simp only [h4Sgn]; exact hp (fun i => k i ^ 4)
  · simp only [hcosSgn]; exact hp (fun i => Real.cos (k i))

/-- Headline Theorem 3 (3D `W(B_3)` Cubic Degree-4 Anisotropy vs 4D `D_4` `W(F_4)` Isotropy):
    1. Directly from `Vibe.Base.D4.root24`, the 24 unit-normalized `D_4` roots `r / √2` satisfy exact
       `SO(4)` quartic isotropy `(1/4) ∑_r (r · k)^4 = 3 (|k|^2)^2` for ALL `k ∈ ℝ^4` (zero defect).
    2. By sharp contrast, the 6 3D `{4,3,4}` horosphere neighbors `±e_0, ±e_1, ±e_2` match at order 2
       (`2 |k|^2`) yet break `SO(3)` isotropy at order 4 with exact cubic harmonic defect
       `2(k_0^4 + k_1^4 + k_2^4) - (6/5)|k|^4`, witnessed on unit vectors `k_{100} = (1,0,0)`
       (`+4/5`) vs `k_{111} = (1/√3, 1/√3, 1/√3)` (`-8/15`), with `(100)-(111)` gap `4/3 > 0`.
    3. The exact 48-element signed permutation stabilizer `W(B_3)` preserves BOTH `|k|^2` and
       `k_0^4 + k_1^4 + k_2^4`, and leaves every induced DtN polynomial/lattice symbol
       `Λ(k) = f(k_0^2 + k_1^2 + k_2^2, k_0^4 + k_1^4 + k_2^4, ∑ cos k_i)` invariant, proving
       that `W(B_3)` symmetry NEVER constrains `c_{4,aniso}` to vanish. -/
theorem thm_bhp_wb3_cubic_anisotropy_vs_wf4_isotropy :
    (∀ k4 : Fin 4 → ℝ,
      ((1 / 2 : ℝ) * ∑ r : Fin 24, (∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ : ℝ) * k4 μ) ^ 2 =
        6 * ∑ μ : Fin 4, k4 μ ^ 2) ∧
      ((1 / 4 : ℝ) * ∑ r : Fin 24, (∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ : ℝ) * k4 μ) ^ 4 =
        3 * (∑ μ : Fin 4, k4 μ ^ 2) ^ 2)) ∧
    (∀ k3 : Fin 3 → ℝ,
      ∑ a : Fin 6, (∑ i : Fin 3, (cubicAxis a i : ℝ) * k3 i) ^ 4 -
        (6 / 5 : ℝ) * (k3 0 ^ 2 + k3 1 ^ 2 + k3 2 ^ 2) ^ 2 = cubicQuarticDefect k3) ∧
    (let k100 : Fin 3 → ℝ := fun i => if i = 0 then 1 else 0
     let s3 : ℝ := 1 / Real.sqrt 3
     let k111 : Fin 3 → ℝ := fun _ => s3
     (k100 0 ^ 2 + k100 1 ^ 2 + k100 2 ^ 2 = 1 ∧
      k111 0 ^ 2 + k111 1 ^ 2 + k111 2 ^ 2 = 1 ∧
      cubicQuarticDefect k100 = (4 / 5 : ℝ) ∧
      cubicQuarticDefect k111 = -(8 / 15 : ℝ) ∧
      cubicQuarticDefect k100 - cubicQuarticDefect k111 = (4 / 3 : ℝ))) ∧
    (Fintype.card SignedPerm3 = 48 ∧
      ∀ (F : ℝ → ℝ → ℝ → ℝ) (g : SignedPerm3) (k : Fin 3 → ℝ),
        let Λ : (Fin 3 → ℝ) → ℝ := fun q =>
          F (q 0 ^ 2 + q 1 ^ 2 + q 2 ^ 2)
            (q 0 ^ 4 + q 1 ^ 4 + q 2 ^ 4)
            (Real.cos (q 0) + Real.cos (q 1) + Real.cos (q 2))
        Λ (wb3Act g k) = Λ k) := by
  refine ⟨?_, ?_, ?_, wb3_card_48, ?_⟩
  · intro k4
    rw [Vibe.Base.D4.root24_sum_dot_sq k4, Vibe.Base.D4.root24_sum_dot_pow4 k4]
    constructor <;> ring
  · intro k3
    rw [(cubicAxis_moments k3).2]
    rfl
  · intro k100 s3 k111
    have hSqrt3Sq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hS3Sq : s3 ^ 2 = 1 / 3 := by
      dsimp only [s3]
      rw [div_pow, one_pow, hSqrt3Sq]
    have hS3Pow4 : s3 ^ 4 = 1 / 9 := by
      rw [show s3 ^ 4 = (s3 ^ 2) ^ 2 by ring, hS3Sq]
      norm_num
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · dsimp only [k100]; norm_num
    · dsimp only [k111]; rw [hS3Sq]; norm_num
    · dsimp only [cubicQuarticDefect, k100]; norm_num
    · dsimp only [cubicQuarticDefect, k111]; rw [hS3Sq, hS3Pow4]; norm_num
    · dsimp only [cubicQuarticDefect, k100, k111]; rw [hS3Sq, hS3Pow4]; norm_num
  · intro F g k Λ
    dsimp only [Λ]
    have hInv := wb3_invariants g k
    rw [hInv.1, hInv.2.1, hInv.2.2]


/-! ## Section 4: `AdS_4 / CFT_3` Scaling Dimension, BF Bound, Cusp Growth & Tier-C Boundary -/

/-- Exact `AdS_4 / CFT_3` (`d = 3`) conformal scaling roots `Δ_± = (3 ± √(9 + 4 m^2 R^2)) / 2`. -/
noncomputable def ads4DeltaPlus (mSqR2 : ℝ) : ℝ :=
  (3 + Real.sqrt (9 + 4 * mSqR2)) / 2

noncomputable def ads4DeltaMinus (mSqR2 : ℝ) : ℝ :=
  (3 - Real.sqrt (9 + 4 * mSqR2)) / 2

/-- Headline Theorem 4 (`AdS_4 / CFT_3` Scaling Dimension, Discrete BF Threshold & `W(B_3)` Anisotropy):
    1. Exact algebraic completion of squares `Δ(Δ - 3) = m^2 R^2 ↔ (2Δ - 3)^2 = 9 + 4 m^2 R^2`,
       forcing the Breitenlohner-Freedman stability bound `m^2 R^2 ≥ -9/4` for every real `Δ`.
    2. Above the BF bound (`m^2 R^2 ≥ -9/4`), both `Δ_+` and `Δ_-` solve `Δ(Δ - 3) = m^2 R^2`, satisfy
       the exact shadow-duality invariants `Δ_+ + Δ_- = 3` and `Δ_+ Δ_- = -m^2 R^2`, saturate at
       `Δ_± = 3/2` when `m^2 R^2 = -9/4`, and yield `Δ_+ = 3, Δ_- = 0` in the massless limit.
    3. Connects directly to `Vibe.CuspGrowth.thm_cusp_growth_ge_18` (`cuspShell D ≥ 18^D` for all `D`).
    4. Exact non-cancellation witnesses separating discrete finite-layer projection from continuum
       interacting `AdS_4 / CFT_3` and isotropic restoration:
       (a) The `W(B_3)`-invariant bare lattice dispersion `Λ_bare(k) = 2(3 - cos k_0 - cos k_1 - cos k_2)`
           satisfies `Λ_bare (π/2, 0, 0) - Λ_bare (π/3, π/3, π/6) = √3 - 2 < 0` on the equal-norm
           sphere `|k|^2 = π^2 / 4`.
       (b) Every `W(B_3)`-invariant quartic symbol
           `Λ(k) = c_0 + c_2 |k|^2 + c_{4,iso} |k|^4 + c_{4,aniso} (k_0^4 + k_1^4 + k_2^4)`
           with `c_{4,aniso} ≠ 0` satisfies `Λ(k_{100}) - Λ(k_{111}) = (2/3) c_{4,aniso} ≠ 0` on
           the unit sphere `|k_{100}|^2 = |k_{111}|^2 = 1`. -/
theorem thm_bhp_ads4_cft3_scaling_and_tier_c_boundary :
    (∀ Δ mSqR2 : ℝ, Δ * (Δ - 3) = mSqR2 ↔ (2 * Δ - 3) ^ 2 = 9 + 4 * mSqR2) ∧
    (∀ Δ mSqR2 : ℝ, Δ * (Δ - 3) = mSqR2 → -(9 / 4 : ℝ) ≤ mSqR2) ∧
    (∀ mSqR2 : ℝ, -(9 / 4 : ℝ) ≤ mSqR2 →
      ads4DeltaPlus mSqR2 * (ads4DeltaPlus mSqR2 - 3) = mSqR2 ∧
      ads4DeltaMinus mSqR2 * (ads4DeltaMinus mSqR2 - 3) = mSqR2 ∧
      ads4DeltaPlus mSqR2 + ads4DeltaMinus mSqR2 = 3 ∧
      ads4DeltaPlus mSqR2 * ads4DeltaMinus mSqR2 = -mSqR2 ∧
      (3 / 2 : ℝ) ≤ ads4DeltaPlus mSqR2 ∧
      ads4DeltaMinus mSqR2 ≤ (3 / 2 : ℝ)) ∧
    (ads4DeltaPlus 0 = 3 ∧ ads4DeltaMinus 0 = 0 ∧
      ads4DeltaPlus (-(9 / 4 : ℝ)) = (3 / 2 : ℝ) ∧ ads4DeltaMinus (-(9 / 4 : ℝ)) = (3 / 2 : ℝ)) ∧
    (∀ D : Nat, cuspShell D ≥ 18 ^ D) ∧
    (let Λbare : (Fin 3 → ℝ) → ℝ := fun k => 2 * (3 - Real.cos (k 0) - Real.cos (k 1) - Real.cos (k 2))
     let k300 : Fin 3 → ℝ := ![Real.pi / 2, 0, 0]
     let k221 : Fin 3 → ℝ := ![Real.pi / 3, Real.pi / 3, Real.pi / 6]
     (∀ g : SignedPerm3, ∀ k : Fin 3 → ℝ, Λbare (wb3Act g k) = Λbare k) ∧
     k300 0 ^ 2 + k300 1 ^ 2 + k300 2 ^ 2 = k221 0 ^ 2 + k221 1 ^ 2 + k221 2 ^ 2 ∧
     Λbare k300 - Λbare k221 = Real.sqrt 3 - 2 ∧
     Λbare k300 < Λbare k221) ∧
    (∀ c0 c2 c4_iso c4_aniso : ℝ,
      let Λ : (Fin 3 → ℝ) → ℝ := fun k =>
        c0 + c2 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) +
        c4_iso * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ^ 2 +
        c4_aniso * (k 0 ^ 4 + k 1 ^ 4 + k 2 ^ 4)
      let k100 : Fin 3 → ℝ := ![1, 0, 0]
      let k111 : Fin 3 → ℝ := fun _ => 1 / Real.sqrt 3
      (∀ g : SignedPerm3, ∀ k : Fin 3 → ℝ, Λ (wb3Act g k) = Λ k) ∧
      k100 0 ^ 2 + k100 1 ^ 2 + k100 2 ^ 2 = 1 ∧
      k111 0 ^ 2 + k111 1 ^ 2 + k111 2 ^ 2 = 1 ∧
      (c4_aniso ≠ 0 → Λ k100 - Λ k111 = (2 / 3 : ℝ) * c4_aniso ∧ Λ k100 ≠ Λ k111)) := by
  refine ⟨?_, ?_, ?_, ?_, Vibe.thm_unconditional_cusp_shell_exp, ?_, ?_⟩
  · intro Δ mSqR2
    constructor <;> intro h <;> linarith [show (2 * Δ - 3) ^ 2 = 4 * (Δ * (Δ - 3)) + 9 by ring]
  · intro Δ mSqR2 h
    have hSq : (2 * Δ - 3) ^ 2 = 9 + 4 * mSqR2 := by linarith [show (2 * Δ - 3) ^ 2 = 4 * (Δ * (Δ - 3)) + 9 by ring]
    have hNonneg : 0 ≤ (2 * Δ - 3) ^ 2 := sq_nonneg _
    linarith
  · intro mSqR2 hBF
    have hDisc : 0 ≤ 9 + 4 * mSqR2 := by linarith
    have hSq : Real.sqrt (9 + 4 * mSqR2) ^ 2 = 9 + 4 * mSqR2 := Real.sq_sqrt hDisc
    have hSqrtNN : 0 ≤ Real.sqrt (9 + 4 * mSqR2) := Real.sqrt_nonneg _
    dsimp only [ads4DeltaPlus, ads4DeltaMinus]
    refine ⟨?_, ?_, by ring, ?_, by linarith, by linarith⟩
    · linear_combination (1 / 4 : ℝ) * hSq
    · linear_combination (1 / 4 : ℝ) * hSq
    · linear_combination -(1 / 4 : ℝ) * hSq
  · have h9 : Real.sqrt 9 = 3 := by
      rw [show (9 : ℝ) = 3 ^ 2 by norm_num, Real.sqrt_sq (by norm_num)]
    dsimp only [ads4DeltaPlus, ads4DeltaMinus]
    norm_num [h9]
  · intro Λbare k300 k221
    have hk300_0 : k300 0 = Real.pi / 2 := rfl
    have hk300_1 : k300 1 = 0 := rfl
    have hk300_2 : k300 2 = 0 := rfl
    have hk221_0 : k221 0 = Real.pi / 3 := rfl
    have hk221_1 : k221 1 = Real.pi / 3 := rfl
    have hk221_2 : k221 2 = Real.pi / 6 := rfl
    have hDiff : Λbare k300 - Λbare k221 = Real.sqrt 3 - 2 := by
      dsimp only [Λbare]
      rw [hk300_0, hk300_1, hk300_2, hk221_0, hk221_1, hk221_2,
        Real.cos_pi_div_two, Real.cos_zero, Real.cos_pi_div_three, Real.cos_pi_div_six]
      ring
    have hSqrt3Lt2 : Real.sqrt 3 < 2 := (Real.sqrt_lt' (by norm_num)).mpr (by norm_num)
    refine ⟨?_, ?_, hDiff, by linarith⟩
    · intro g k
      dsimp only [Λbare]
      have hInv := (wb3_invariants g k).2.2
      linarith
    · rw [hk300_0, hk300_1, hk300_2, hk221_0, hk221_1, hk221_2]
      ring
  · intro c0 c2 c4_iso c4_aniso Λ k100 k111
    have hSqrt3Sq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hS3Sq : (1 / Real.sqrt 3) ^ 2 = (1 / 3 : ℝ) := by
      rw [div_pow, one_pow, hSqrt3Sq]
    have hS3Pow4 : (1 / Real.sqrt 3) ^ 4 = (1 / 9 : ℝ) := by
      rw [show (1 / Real.sqrt 3) ^ 4 = ((1 / Real.sqrt 3) ^ 2) ^ 2 by ring, hS3Sq]
      norm_num
    refine ⟨?_, ?_, ?_, ?_⟩
    · intro g k
      dsimp only [Λ]
      have hInv := wb3_invariants g k
      rw [hInv.1, hInv.2.1]
    · dsimp only [k100]; norm_num
    · dsimp only [k111]; rw [hS3Sq]; norm_num
    · intro hNe
      have hk0 : (![1, 0, 0] : Fin 3 → ℝ) 0 = 1 := rfl
      have hk1 : (![1, 0, 0] : Fin 3 → ℝ) 1 = 0 := rfl
      have hk2 : (![1, 0, 0] : Fin 3 → ℝ) 2 = 0 := rfl
      have hDiff : Λ k100 - Λ k111 = (2 / 3 : ℝ) * c4_aniso := by
        dsimp only [Λ, k100, k111]
        rw [hk0, hk1, hk2, hS3Sq, hS3Pow4]
        ring
      refine ⟨hDiff, ?_⟩
      intro hEq
      have hZero : (2 / 3 : ℝ) * c4_aniso = 0 := by linarith
      exact (mul_ne_zero (by norm_num) hNe) hZero

end Vibe

end
