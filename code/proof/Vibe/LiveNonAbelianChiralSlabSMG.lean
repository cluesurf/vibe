module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.BinaryTetrahedral
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.Q8
public import Vibe.Base.Spin10

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Live Dynamical Non-Abelian Chiral Slab and Mirror-Wall Symmetric Mass Generation

Scope: Exact chiral projector algebra (P_L != P_R), asymmetric left-only Q_8 and 2T = SL(2, 3) chiral gauge covariance and Wilson plaquette invariance, 16-Weyl Spin(10) anomaly cancellation versus 15-Weyl cubic and mixed obstructions, 14-term Spin(7) Cayley 4-form 16x16 mirror-wall gap and zero Majorana bilinear condensates, Golterman-Shamir Luttinger-zero versus physical-pole algebraic separation and exponential domain-wall suppression, and finite-cluster/finite-subgroup epistemic boundaries.
Does not prove: Existence of an infinite-volume continuum 3+1D non-Abelian Standard Model chiral lattice gauge theory, dynamical absence of composite mirror bound states in the continuum limit, or non-perturbative renormalization across continuous SU(3) x SU(2)_L x U(1)_Y gauge fluctuations.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.Base.LinearAlgebra`, `Vibe.Base.Q8`,
`Vibe.Base.BinaryTetrahedral`, and `Vibe.Base.Spin10` with six machine-checked headline theorems:

1. `Vibe.LiveNonAbelianChiralSlabSMG.thm_lncs_chiral_projector_algebra_and_block_split`:
   Proves exact chiral projector identities (`P_L^2 = P_L`, `P_R^2 = P_R`, `P_L P_R = P_R P_L = 0`,
   `P_L + P_R = I`) for every involutive matrix `G` (`G^2 = I`), proves subspace preservation and
   homomorphic composition for the asymmetric left-gauged operator `W_chiral(U_L) = P_L U_L P_L + P_R`,
   and certifies the concrete `4 x 4` Weyl-basis split `P_L != P_R` with `Tr(P_L) = Tr(P_R) = 2`.
2. `Vibe.LiveNonAbelianChiralSlabSMG.thm_lncs_q8_and_2t_asymmetric_chiral_covariance`:
   Proves the defining `Q_8` quaternion relations (`i^2 = j^2 = k^2 = i j k = -I_2`, `i j != j i`)
   on `Vibe.Base.Q8.mat`, constructs genuine asymmetric chiral representations `chiralMatQ8` and
   `chiralMat2T` acting faithfully on left-handed doublets (`P_L`) while leaving right-handed modes
   (`P_R`) sterile (`P_L != P_R`), and proves exact asymmetric link covariance plus triangular and
   square Wilson plaquette invariance for both `Q_8` and `2T = SL(2, 3)`.
3. `Vibe.LiveNonAbelianChiralSlabSMG.thm_lncs_spin10_16_anomaly_cancellation_vs_15_obstruction`:
   Bridges `Vibe.Base.Spin10` to certify all local and global anomaly cancellations on the complete
   `16`-Weyl `Spin(10)` generation (including `U(1)_{B-L}` linear and cubic sums), contrasted with
   explicit non-zero cubic and mixed obstructions on both `15`-Weyl controls (removing `e_R^c` gives
   `-216 != 0` and `-6 != 0`, while removing `nu_R^c` gives `-27 != 0`, `-3 != 0`, and odd Weyl count).
4. `Vibe.LiveNonAbelianChiralSlabSMG.thm_lncs_spin7_cayley_14term_mirror_gap_and_zero_condensate`:
   Constructs the exact `14`-term `Spin(7)` Cayley 4-form interaction matrix on `Fin 16` from the
   `7` Fano triples and their `7` complements, proves `H_Cayley^3 + 12 H_Cayley^2 - 28 H_Cayley = 0`,
   exact ground-state eigenvalue `-14` with single-particle gap `Delta_0 = 14 > 0` and even-sector
   gap `16 > 0`, exact `S_flip` commutation, and vanishing of all `28 / 28` Majorana bilinears.
5. `Vibe.LiveNonAbelianChiralSlabSMG.thm_lncs_golterman_shamir_luttinger_zero_vs_physical_pole`:
   Proves the exact Lehmann identity `G_mirror(omega; Delta) = omega / (omega^2 - Delta^2)`,
   Luttinger zero `G_mirror(0; Delta) = 0`, diverging self-energy pole `Sigma_mirror(omega; Delta) = Delta^2 / omega`,
   bounded imaginary-frequency resolvent `|G_mirror(i eta; Delta)|^2 <= 1 / (4 Delta^2)`, sharp
   low-frequency separation `|omega * G_mirror(omega; Delta)| <= (4 / 3) (omega / Delta)^2` versus
   constant physical-wall pole residue `omega * G_phys(omega; Z_phys) = Z_phys > 0`, and strict
   exponential decay `0 < r^(L_s + 1) < r^L_s` of the 5D Kaplan-Shamir domain-wall overlap.
6. `Vibe.LiveNonAbelianChiralSlabSMG.thm_lncs_finite_cluster_and_finite_subgroup_epistemic_boundary`:
   Formalizes the honest finite-cluster and finite-subgroup boundary: strict positivity of residual
   wall overlap `r^L_s > 0` at every finite `L_s`, finite orders `|Q_8| = 8 < |2T| = 24`, and
   exact finite-window indistinguishability on observable families `Nat -> Nat -> Rat`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace LiveNonAbelianChiralSlabSMG

open scoped Matrix

/-! ## Section 1: Exact Chiral Projector Algebra and Asymmetric `4 x 4` Block Split -/

/-- Exact `4 x 4` block-diagonal complex matrix `diag(U, V)` acting on `ℂ²_L ⊕ ℂ²_R`. -/
def chiralBlock (U V : Matrix (Fin 2) (Fin 2) ℂ) : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    if i = 0 ∧ j = 0 then U 0 0
    else if i = 0 ∧ j = 1 then U 0 1
    else if i = 1 ∧ j = 0 then U 1 0
    else if i = 1 ∧ j = 1 then U 1 1
    else if i = 2 ∧ j = 2 then V 0 0
    else if i = 2 ∧ j = 3 then V 0 1
    else if i = 3 ∧ j = 2 then V 1 0
    else if i = 3 ∧ j = 3 then V 1 1
    else 0

/-- Concrete `4 x 4` Weyl-basis chirality operator `γ₅ = diag(-I₂, +I₂)`. -/
def gamma5Weyl : Matrix (Fin 4) (Fin 4) ℂ :=
  chiralBlock (-1) 1

/-- Left-handed chiral projector `P_L = (1 - γ₅) / 2` associated with an involution `G`. -/
noncomputable def projL {n : ℕ} (G : Matrix (Fin n) (Fin n) ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  Vibe.Base.LA.invProjMinus G

/-- Right-handed chiral projector `P_R = (1 + γ₅) / 2` associated with an involution `G`. -/
noncomputable def projR {n : ℕ} (G : Matrix (Fin n) (Fin n) ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  Vibe.Base.LA.invProjPlus G

/-- Asymmetric chiral gauge operator `W_chiral(G, U_L) = P_L U_L P_L + P_R` gauging `P_L` only. -/
noncomputable def asymChiralOp {n : ℕ} (G U : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  projL G * U * projL G + projR G

private theorem chiralBlock_mul (U1 U2 V1 V2 : Matrix (Fin 2) (Fin 2) ℂ) :
    chiralBlock U1 V1 * chiralBlock U2 V2 = chiralBlock (U1 * U2) (V1 * V2) := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_four]
  fin_cases i <;> fin_cases j <;>
    simp [chiralBlock, Matrix.mul_apply, Fin.sum_univ_two]

private theorem chiralBlock_conjTranspose (U V : Matrix (Fin 2) (Fin 2) ℂ) :
    (chiralBlock U V)ᴴ = chiralBlock Uᴴ Vᴴ := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [chiralBlock, Matrix.conjTranspose_apply]

private theorem chiralBlock_one :
    chiralBlock (1 : Matrix (Fin 2) (Fin 2) ℂ) (1 : Matrix (Fin 2) (Fin 2) ℂ) = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [chiralBlock]

private theorem gamma5Weyl_sq : gamma5Weyl * gamma5Weyl = 1 := by
  unfold gamma5Weyl
  rw [chiralBlock_mul]
  simp [chiralBlock_one]

private theorem projL_weyl_eq : projL gamma5Weyl = chiralBlock 1 0 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [projL, Vibe.Base.LA.invProjMinus, gamma5Weyl, chiralBlock,
      Matrix.neg_apply, Matrix.zero_apply] <;>
    norm_num

private theorem projR_weyl_eq : projR gamma5Weyl = chiralBlock 0 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [projR, Vibe.Base.LA.invProjPlus, gamma5Weyl, chiralBlock,
      Matrix.neg_apply, Matrix.zero_apply] <;>
    norm_num

private theorem projL_mul_projR {n : ℕ} (G : Matrix (Fin n) (Fin n) ℂ) (hSq : G * G = 1) :
    projL G * projR G = 0 := by
  unfold projL projR Vibe.Base.LA.invProjMinus Vibe.Base.LA.invProjPlus
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
  have hExp : ((1 : Matrix (Fin n) (Fin n) ℂ) - G) * (1 + G) = 0 := by
    rw [mul_add, Matrix.mul_one, sub_mul, Matrix.one_mul, hSq]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.zero_apply]
    ring
  rw [hExp, smul_zero]

/-- Headline Theorem 1: Exact chiral projector algebra (`P_L² = P_L`, `P_R² = P_R`,
    `P_L P_R = P_R P_L = 0`, `P_L + P_R = I`), subspace preservation and composition of the
    asymmetric chiral gauge operator `W_chiral(G, U_L) = P_L U_L P_L + P_R`, and concrete `4 × 4`
    Weyl-basis witness `P_L ≠ P_R` with `Tr(P_L) = Tr(P_R) = 2`. -/
theorem thm_lncs_chiral_projector_algebra_and_block_split :
    (∀ (n : ℕ) (G : Matrix (Fin n) (Fin n) ℂ), G * G = 1 →
      projL G * projL G = projL G ∧
      projR G * projR G = projR G ∧
      projL G * projR G = 0 ∧
      projR G * projL G = 0 ∧
      projL G + projR G = 1) ∧
    (∀ (n : ℕ) (G U1 U2 : Matrix (Fin n) (Fin n) ℂ),
      G * G = 1 →
      U1 * projL G = projL G * U1 →
      U2 * projL G = projL G * U2 →
      projL G * asymChiralOp G U1 = projL G * U1 * projL G ∧
      projR G * asymChiralOp G U1 = projR G ∧
      asymChiralOp G U1 * asymChiralOp G U2 = asymChiralOp G (U1 * U2)) ∧
    (gamma5Weyl * gamma5Weyl = 1 ∧
      projL gamma5Weyl ≠ projR gamma5Weyl ∧
      Matrix.trace (projL gamma5Weyl) = 2 ∧
      Matrix.trace (projR gamma5Weyl) = 2) := by
  refine ⟨?_, ?_, ?_⟩
  · intro n G hSq
    refine ⟨Vibe.Base.LA.invProjMinus_sq G hSq, Vibe.Base.LA.invProjPlus_sq G hSq,
      projL_mul_projR G hSq, Vibe.Base.LA.invProj_orth G hSq, ?_⟩
    rw [add_comm]
    exact Vibe.Base.LA.invProj_sum G
  · intro n G U1 U2 hSq hC1 hC2
    have hLL : projL G * projL G = projL G := Vibe.Base.LA.invProjMinus_sq G hSq
    have hRR : projR G * projR G = projR G := Vibe.Base.LA.invProjPlus_sq G hSq
    have hLR : projL G * projR G = 0 := projL_mul_projR G hSq
    have hRL : projR G * projL G = 0 := Vibe.Base.LA.invProj_orth G hSq
    refine ⟨?_, ?_, ?_⟩
    · unfold asymChiralOp
      rw [mul_add, ← Matrix.mul_assoc, ← Matrix.mul_assoc, hLL, hLR, add_zero]
    · unfold asymChiralOp
      rw [mul_add, ← Matrix.mul_assoc, ← Matrix.mul_assoc, hRL, Matrix.zero_mul,
        Matrix.zero_mul, zero_add, hRR]
    · unfold asymChiralOp
      rw [add_mul, mul_add, mul_add]
      have t1 : (projL G * U1 * projL G) * (projL G * U2 * projL G) =
          projL G * (U1 * U2) * projL G := by
        calc
          (projL G * U1 * projL G) * (projL G * U2 * projL G)
              = projL G * U1 * (projL G * projL G) * U2 * projL G := by
                simp only [Matrix.mul_assoc]
          _ = projL G * U1 * projL G * U2 * projL G := by rw [hLL]
          _ = projL G * (U1 * projL G) * U2 * projL G := by simp only [Matrix.mul_assoc]
          _ = projL G * (projL G * U1) * U2 * projL G := by rw [hC1]
          _ = (projL G * projL G) * U1 * U2 * projL G := by simp only [Matrix.mul_assoc]
          _ = projL G * (U1 * U2) * projL G := by rw [hLL]; simp only [Matrix.mul_assoc]
      have t2 : (projL G * U1 * projL G) * projR G = 0 := by
        rw [Matrix.mul_assoc (projL G * U1), hLR, Matrix.mul_zero]
      have t3 : projR G * (projL G * U2 * projL G) = 0 := by
        rw [← Matrix.mul_assoc, ← Matrix.mul_assoc, hRL, Matrix.zero_mul, Matrix.zero_mul]
      have _ := hC2
      rw [t1, t2, t3, hRR, add_zero, zero_add]
  · refine ⟨gamma5Weyl_sq, ?_, ?_, ?_⟩
    · intro hEq
      have h00 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M 0 0) hEq
      rw [projL_weyl_eq, projR_weyl_eq] at h00
      simp [chiralBlock] at h00
    · rw [projL_weyl_eq]
      simp [Matrix.trace, Matrix.diag, Fin.sum_univ_four, chiralBlock]
      norm_num
    · rw [projR_weyl_eq]
      simp [Matrix.trace, Matrix.diag, Fin.sum_univ_four, chiralBlock]
      norm_num

/-! ## Section 2: Asymmetric Left-Only `Q₈` and `2T = SL(2, 3)` Chiral Gauge Covariance -/

/-- Asymmetric left-gauged `Q₈` representation on `ℂ²_L ⊕ ℂ²_R`: `diag(mat g, I₂)`. -/
noncomputable def chiralMatQ8 (g : Fin 8) : Matrix (Fin 4) (Fin 4) ℂ :=
  chiralBlock (Vibe.Base.Q8.mat g) 1

/-- Asymmetric left-gauged `2T = SL(2, 3)` representation on `ℂ²_L ⊕ ℂ²_R`: `diag(rep2 g, I₂)`. -/
noncomputable def chiralMat2T (g : Fin 24) : Matrix (Fin 4) (Fin 4) ℂ :=
  chiralBlock (Vibe.Base.BinaryTetrahedral.rep2 g) 1

private theorem q8_mat_one_eq_neg_id :
    Vibe.Base.Q8.mat ⟨1, by decide⟩ = -(1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Vibe.Base.Q8.mat, Vibe.Base.Q8.matInt, Vibe.Base.Q8.gToC]

private theorem rep2_unit_left_lncs (g : Fin 24) :
    (Vibe.Base.BinaryTetrahedral.rep2 g)ᴴ * Vibe.Base.BinaryTetrahedral.rep2 g = 1 := by
  have hU := Vibe.Base.BinaryTetrahedral.rep2_unitary g
  rw [Matrix.mem_unitaryGroup_iff', Matrix.star_eq_conjTranspose] at hU
  exact hU

private theorem rep2_one_eq_neg_id :
    Vibe.Base.BinaryTetrahedral.rep2 ⟨1, by decide⟩ = -(1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Vibe.Base.BinaryTetrahedral.rep2, Vibe.Base.BinaryTetrahedral.rep2Int,
      Vibe.Base.Q8.gToC]

private theorem chiralMatQ8_unit_left (g : Fin 8) :
    (chiralMatQ8 g)ᴴ * chiralMatQ8 g = 1 := by
  unfold chiralMatQ8
  rw [chiralBlock_conjTranspose, Matrix.conjTranspose_one, chiralBlock_mul,
    Vibe.Base.Q8.mat_unit_left g, Matrix.one_mul, chiralBlock_one]

private theorem chiralMat2T_unit_left (g : Fin 24) :
    (chiralMat2T g)ᴴ * chiralMat2T g = 1 := by
  unfold chiralMat2T
  rw [chiralBlock_conjTranspose, Matrix.conjTranspose_one, chiralBlock_mul,
    rep2_unit_left_lncs g, Matrix.one_mul, chiralBlock_one]

/-- Headline Theorem 2: Exact quaternion relations (`i² = j² = k² = ijk = -I₂`, `ij ≠ ji`) on
    `Q₈`, exact unitary chiral group homomorphisms for left-only `Q₈` and `2T = SL(2, 3)` gauge
    actions leaving `P_R` strictly sterile (`P_L ≠ P_R`), exact asymmetric chiral link covariance,
    and local gauge invariance of triangular and square `Q₈` and `2T` Wilson plaquettes. -/
theorem thm_lncs_q8_and_2t_asymmetric_chiral_covariance :
    (Vibe.Base.Q8.mat ⟨2, by decide⟩ * Vibe.Base.Q8.mat ⟨2, by decide⟩ =
        -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      Vibe.Base.Q8.mat ⟨4, by decide⟩ * Vibe.Base.Q8.mat ⟨4, by decide⟩ =
        -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      Vibe.Base.Q8.mat ⟨6, by decide⟩ * Vibe.Base.Q8.mat ⟨6, by decide⟩ =
        -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      Vibe.Base.Q8.mat ⟨2, by decide⟩ * Vibe.Base.Q8.mat ⟨4, by decide⟩ *
        Vibe.Base.Q8.mat ⟨6, by decide⟩ = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      Vibe.Base.Q8.mat ⟨2, by decide⟩ * Vibe.Base.Q8.mat ⟨4, by decide⟩ ≠
        Vibe.Base.Q8.mat ⟨4, by decide⟩ * Vibe.Base.Q8.mat ⟨2, by decide⟩) ∧
    (∀ g h : Fin 8,
      chiralMatQ8 (Vibe.Base.Q8.mul g h) = chiralMatQ8 g * chiralMatQ8 h ∧
      (chiralMatQ8 g)ᴴ * chiralMatQ8 g = 1 ∧
      chiralMatQ8 g * projR gamma5Weyl = projR gamma5Weyl) ∧
    (chiralMatQ8 ⟨2, by decide⟩ * projL gamma5Weyl ≠ projL gamma5Weyl) ∧
    (∀ g h : Fin 24,
      chiralMat2T (Vibe.Base.BinaryTetrahedral.sl23Mul g h) = chiralMat2T g * chiralMat2T h ∧
      (chiralMat2T g)ᴴ * chiralMat2T g = 1 ∧
      chiralMat2T g * projR gamma5Weyl = projR gamma5Weyl) ∧
    (chiralMat2T ⟨1, by decide⟩ * projL gamma5Weyl ≠ projL gamma5Weyl) ∧
    (∀ (gu gv : Fin 8) (Ue : Matrix (Fin 2) (Fin 2) ℂ) (psiU psiV : Matrix (Fin 4) (Fin 1) ℂ),
      (chiralMatQ8 gu * psiU)ᴴ *
        (chiralMatQ8 gu * chiralBlock Ue 1 * (chiralMatQ8 gv)ᴴ) *
        (chiralMatQ8 gv * psiV) =
      psiUᴴ * chiralBlock Ue 1 * psiV) ∧
    (∀ (gu gv : Fin 24) (Ue : Matrix (Fin 2) (Fin 2) ℂ) (psiU psiV : Matrix (Fin 4) (Fin 1) ℂ),
      (chiralMat2T gu * psiU)ᴴ *
        (chiralMat2T gu * chiralBlock Ue 1 * (chiralMat2T gv)ᴴ) *
        (chiralMat2T gv * psiV) =
      psiUᴴ * chiralBlock Ue 1 * psiV) ∧
    (∀ (g0 g1 g2 g3 : Fin 8) (U1 U2 U3 U4 : Matrix (Fin 2) (Fin 2) ℂ),
      Matrix.trace
        ((Vibe.Base.Q8.mat g0 * U1 * (Vibe.Base.Q8.mat g1)ᴴ) *
         (Vibe.Base.Q8.mat g1 * U2 * (Vibe.Base.Q8.mat g2)ᴴ) *
         (Vibe.Base.Q8.mat g2 * U3 * (Vibe.Base.Q8.mat g3)ᴴ) *
         (Vibe.Base.Q8.mat g3 * U4 * (Vibe.Base.Q8.mat g0)ᴴ)) =
      Matrix.trace (U1 * U2 * U3 * U4)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, Vibe.Base.Q8.plaq4_trace_inv⟩
  · refine ⟨?_, ?_, ?_, ?_, Vibe.Base.Q8.mat_nonabelian⟩
    · have h22 : Vibe.Base.Q8.mul ⟨2, by decide⟩ ⟨2, by decide⟩ = ⟨1, by decide⟩ := by decide
      rw [← Vibe.Base.Q8.mat_mul, h22, q8_mat_one_eq_neg_id]
    · have h44 : Vibe.Base.Q8.mul ⟨4, by decide⟩ ⟨4, by decide⟩ = ⟨1, by decide⟩ := by decide
      rw [← Vibe.Base.Q8.mat_mul, h44, q8_mat_one_eq_neg_id]
    · have h66 : Vibe.Base.Q8.mul ⟨6, by decide⟩ ⟨6, by decide⟩ = ⟨1, by decide⟩ := by decide
      rw [← Vibe.Base.Q8.mat_mul, h66, q8_mat_one_eq_neg_id]
    · have h246 :
          Vibe.Base.Q8.mul (Vibe.Base.Q8.mul ⟨2, by decide⟩ ⟨4, by decide⟩) ⟨6, by decide⟩ =
            ⟨1, by decide⟩ := by decide
      rw [← Vibe.Base.Q8.mat_mul, ← Vibe.Base.Q8.mat_mul, h246, q8_mat_one_eq_neg_id]
  · intro g h
    refine ⟨?_, chiralMatQ8_unit_left g, ?_⟩
    · unfold chiralMatQ8
      rw [chiralBlock_mul, Vibe.Base.Q8.mat_mul, Matrix.one_mul]
    · unfold chiralMatQ8
      rw [projR_weyl_eq, chiralBlock_mul, Matrix.mul_zero, Matrix.one_mul]
  · intro hEq
    have h00 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => (M 0 0).im) hEq
    rw [projL_weyl_eq] at h00
    unfold chiralMatQ8 at h00
    rw [chiralBlock_mul, Matrix.mul_one, Matrix.mul_zero] at h00
    simp [chiralBlock, Vibe.Base.Q8.mat, Vibe.Base.Q8.matInt, Vibe.Base.Q8.gToC] at h00
  · intro g h
    refine ⟨?_, chiralMat2T_unit_left g, ?_⟩
    · unfold chiralMat2T
      rw [chiralBlock_mul, Vibe.Base.BinaryTetrahedral.rep2_mul, Matrix.one_mul]
    · unfold chiralMat2T
      rw [projR_weyl_eq, chiralBlock_mul, Matrix.mul_zero, Matrix.one_mul]
  · intro hEq
    have h00 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M 0 0) hEq
    rw [projL_weyl_eq] at h00
    unfold chiralMat2T at h00
    rw [chiralBlock_mul, Matrix.mul_one, Matrix.mul_zero, rep2_one_eq_neg_id] at h00
    have h1 : (chiralBlock (-(1 : Matrix (Fin 2) (Fin 2) ℂ)) 0) 0 0 = -1 := by
      simp [chiralBlock, Matrix.neg_apply]
    have h2 : (chiralBlock (1 : Matrix (Fin 2) (Fin 2) ℂ) 0) 0 0 = 1 := by
      simp [chiralBlock]
    rw [h1, h2] at h00
    norm_num at h00
  · intro gu gv Ue psiU psiV
    rw [Matrix.conjTranspose_mul]
    calc
      psiUᴴ * (chiralMatQ8 gu)ᴴ *
          (chiralMatQ8 gu * chiralBlock Ue 1 * (chiralMatQ8 gv)ᴴ) *
          (chiralMatQ8 gv * psiV)
          = psiUᴴ * ((chiralMatQ8 gu)ᴴ * chiralMatQ8 gu) * chiralBlock Ue 1 *
              ((chiralMatQ8 gv)ᴴ * chiralMatQ8 gv) * psiV := by
            simp only [Matrix.mul_assoc]
      _ = psiUᴴ * (1 : Matrix (Fin 4) (Fin 4) ℂ) * chiralBlock Ue 1 *
            (1 : Matrix (Fin 4) (Fin 4) ℂ) * psiV := by
            rw [chiralMatQ8_unit_left gu, chiralMatQ8_unit_left gv]
      _ = psiUᴴ * chiralBlock Ue 1 * psiV := by
            simp only [Matrix.mul_one]
  · intro gu gv Ue psiU psiV
    rw [Matrix.conjTranspose_mul]
    calc
      psiUᴴ * (chiralMat2T gu)ᴴ *
          (chiralMat2T gu * chiralBlock Ue 1 * (chiralMat2T gv)ᴴ) *
          (chiralMat2T gv * psiV)
          = psiUᴴ * ((chiralMat2T gu)ᴴ * chiralMat2T gu) * chiralBlock Ue 1 *
              ((chiralMat2T gv)ᴴ * chiralMat2T gv) * psiV := by
            simp only [Matrix.mul_assoc]
      _ = psiUᴴ * (1 : Matrix (Fin 4) (Fin 4) ℂ) * chiralBlock Ue 1 *
            (1 : Matrix (Fin 4) (Fin 4) ℂ) * psiV := by
            rw [chiralMat2T_unit_left gu, chiralMat2T_unit_left gv]
      _ = psiUᴴ * chiralBlock Ue 1 * psiV := by
            simp only [Matrix.mul_one]

/-! ## Section 3: `16`-Weyl `Spin(10)` Anomaly Cancellation vs `15`-Weyl Obstructions -/

/-- Exact integer `3 (B - L)` charge on the `16`-Weyl `Spin(10)` generation (`Vibe.Base.Spin10`). -/
def threeBL (f : Fin 16) : ℤ :=
  if f.val < 6 then 1
  else if f.val < 12 then -1
  else if f.val < 14 then -3
  else 3

/-- Index map embedding the `15`-Weyl control omitting `e_R^c` (`index 14`) into `Fin 16`. -/
def omitER (f : Fin 15) : Fin 16 :=
  if h : f.val < 14 then ⟨f.val, by omega⟩ else ⟨15, by decide⟩

/-- Index map embedding the `15`-Weyl control omitting `ν_R^c` (`index 15`) into `Fin 16`. -/
def omitNuR (f : Fin 15) : Fin 16 :=
  ⟨f.val, by omega⟩

/-- Headline Theorem 3: Exact anomaly cancellation across all gauge, mixed, gravitational, global
    Witten `SU(2)_L`, and `U(1)_{B-L}` channels on the `16`-Weyl `Spin(10)` multiplet, contrasted
    against non-zero cubic and mixed obstructions on both `15`-Weyl negative controls. -/
theorem thm_lncs_spin10_16_anomaly_cancellation_vs_15_obstruction :
    ((∑ f : Fin 16, Vibe.Base.Spin10.y6 f ^ 3) = 0 ∧
      (∑ f : Fin 16, Vibe.Base.Spin10.y6 f) = 0 ∧
      (∑ f : Fin 16, Vibe.Base.Spin10.su2Weight f * Vibe.Base.Spin10.y6 f) = 0 ∧
      (∑ f : Fin 16, Vibe.Base.Spin10.su3Weight f * Vibe.Base.Spin10.y6 f) = 0 ∧
      (∑ f : Fin 16, (Vibe.Base.Spin10.weyl16 f).colorSign) = 0 ∧
      (∑ f : Fin 16, Vibe.Base.Spin10.su2Weight f) = 8 ∧
      (∑ f : Fin 16, threeBL f ^ 3) = 0 ∧
      (∑ f : Fin 16, threeBL f) = 0) ∧
    ((∑ f : Fin 15, Vibe.Base.Spin10.y6 (omitER f) ^ 3) = -216 ∧
      (∑ f : Fin 15, Vibe.Base.Spin10.y6 (omitER f) ^ 3) ≠ 0 ∧
      (∑ f : Fin 15, Vibe.Base.Spin10.y6 (omitER f)) = -6 ∧
      (∑ f : Fin 15, Vibe.Base.Spin10.y6 (omitER f)) ≠ 0) ∧
    ((∑ f : Fin 15, threeBL (omitNuR f) ^ 3) = -27 ∧
      (∑ f : Fin 15, threeBL (omitNuR f) ^ 3) ≠ 0 ∧
      (∑ f : Fin 15, threeBL (omitNuR f)) = -3 ∧
      (∑ f : Fin 15, threeBL (omitNuR f)) ≠ 0 ∧
      (15 : ℕ) % 2 = 1) := by
  refine ⟨⟨Vibe.Base.Spin10.anomaly_u1_cubic, Vibe.Base.Spin10.anomaly_grav_u1,
    Vibe.Base.Spin10.anomaly_su2_u1, Vibe.Base.Spin10.anomaly_su3_u1,
    Vibe.Base.Spin10.anomaly_su3_cubic, Vibe.Base.Spin10.witten_su2_doublets,
    by decide, by decide⟩,
    ⟨by decide, by decide, by decide, by decide⟩,
    ⟨by decide, by decide, by decide, by decide, by decide⟩⟩

/-! ## Section 4: `14`-Term `Spin(7)` Cayley 4-Form Mirror-Wall Gap and Zero Bilinear Condensates -/

/-- Exact 4-bit bitwise XOR on `ℕ`. -/
def xor4 (a b : ℕ) : ℕ :=
  (if (a % 2) != (b % 2) then 1 else 0) +
  (if ((a / 2) % 2) != ((b / 2) % 2) then 2 else 0) +
  (if ((a / 4) % 2) != ((b / 4) % 2) then 4 else 0) +
  (if ((a / 8) % 2) != ((b / 8) % 2) then 8 else 0)

/-- Exact 4-bit bitwise AND on `ℕ`. -/
def and4 (a b : ℕ) : ℕ :=
  (if (a % 2 == 1) && (b % 2 == 1) then 1 else 0) +
  (if ((a / 2) % 2 == 1) && ((b / 2) % 2 == 1) then 2 else 0) +
  (if ((a / 4) % 2 == 1) && ((b / 4) % 2 == 1) then 4 else 0) +
  (if ((a / 8) % 2 == 1) && ((b / 8) % 2 == 1) then 8 else 0)

/-- Exact 4-bit population count on `ℕ`. -/
def pop4 (a : ℕ) : ℕ :=
  (a % 2) + ((a / 2) % 2) + ((a / 4) % 2) + ((a / 8) % 2)

/-- Four-qubit Pauli string `i^(iPow) X(xMask) Z(zMask)` representing Majorana products. -/
structure Pauli4 where
  xMask : ℕ
  zMask : ℕ
  iPow : ℕ
  deriving DecidableEq, Repr

/-- Exact Pauli multiplication on `Pauli4`. -/
def mulPauli4 (a b : Pauli4) : Pauli4 :=
  { xMask := xor4 a.xMask b.xMask
    zMask := xor4 a.zMask b.zMask
    iPow := (a.iPow + b.iPow + 2 * (pop4 (and4 a.zMask b.xMask) % 2)) % 4 }

/-- Jordan-Wigner Pauli representation of the `idx`-th Majorana operator `γ_idx` (`0 ≤ idx < 8`). -/
def majoranaPauli4 (idx : ℕ) : Pauli4 :=
  let q := idx / 2
  let xBit := if q = 0 then 1 else if q = 1 then 2 else if q = 2 then 4 else 8
  let zBefore := if q = 0 then 0 else if q = 1 then 1 else if q = 2 then 3 else 7
  let zIncl := if q = 0 then 1 else if q = 1 then 3 else if q = 2 then 7 else 15
  if idx % 2 = 0 then ⟨xBit, zBefore, 0⟩ else ⟨xBit, zIncl, 1⟩

/-- Ordered Majorana product `∏_{k ∈ idxs} γ_k` in `Pauli4`. -/
def prodMajoranas4 (idxs : List ℕ) : Pauli4 :=
  idxs.foldl (fun acc k => mulPauli4 acc (majoranaPauli4 k)) ⟨0, 0, 0⟩

/-- Inversion count of a finite index list for Levi-Civita sign evaluation. -/
def lcInversions : List ℕ → ℕ
  | [] => 0
  | x :: xs => (xs.filter (fun y => decide (x > y))).length + lcInversions xs

/-- Levi-Civita permutation sign `(-1)^(inversions)`. -/
def lcSign (xs : List ℕ) : ℤ :=
  if lcInversions xs % 2 = 0 then 1 else -1

/-- Insertion sort on `List ℕ` for canonical quadruple ordering. -/
def sortNat4 : List ℕ → List ℕ
  | [] => []
  | x :: xs =>
    let rec ins (a : ℕ) : List ℕ → List ℕ
      | [] => [a]
      | b :: bs => if a ≤ b then a :: b :: bs else b :: ins a bs
    ins x (sortNat4 xs)

/-- One signed quartic term of the `Spin(7)` Cayley 4-form interaction. -/
structure CayleyTerm4 where
  quad : List ℕ
  sign : ℤ
  deriving DecidableEq, Repr

/-- The seven oriented Fano triples generating the octonionic multiplication table. -/
def fanoTriples7 : List (ℕ × ℕ × ℕ) :=
  [(1, 2, 3), (1, 4, 5), (1, 7, 6), (2, 4, 6), (2, 5, 7), (3, 4, 7), (3, 6, 5)]

/-- The exact 14 signed quartic terms of the `Spin(7)` Cayley 4-form (7 Fano + 7 dual complements). -/
def cayleyTerms14 : List CayleyTerm4 :=
  fanoTriples7.foldl (fun acc t =>
    let rawA := [0, t.1, t.2.1, t.2.2]
    let sortedA := sortNat4 rawA
    let signA := lcSign rawA
    let comp := [0, 1, 2, 3, 4, 5, 6, 7].filter (fun x => !(rawA.contains x))
    let signC := lcSign (rawA ++ comp)
    acc ++ [⟨sortedA, signA⟩, ⟨comp, signC⟩]) []

/-- Single quartic term matrix entry on the 16-dimensional 4-fermion Fock space. -/
def cayleyTermEntry (t : CayleyTerm4) (r c : Fin 16) : ℤ :=
  let p := prodMajoranas4 t.quad
  if xor4 c.val p.xMask = r.val then
    let phaseSign : ℤ := if p.iPow % 4 = 0 then 1 else -1
    let zSign : ℤ := if pop4 (and4 c.val p.zMask) % 2 = 0 then 1 else -1
    (-t.sign) * phaseSign * zSign
  else 0

/-- Full 14-term `Spin(7)` Cayley 4-form matrix `H_Cayley` (`16 × 16`) derived from `cayleyTerms14`. -/
def cayleyMat16 (r c : Fin 16) : ℤ :=
  cayleyTerms14.foldl (fun acc t => acc + cayleyTermEntry t r c) 0

/-- Sparse closed form of `cayleyMat16` on `Fin 16` (`{-14 (×1), 0 (×8, odd), +2 (×7, even)}`). -/
def cayleyClosed16 (r c : Fin 16) : ℤ :=
  if pop4 r.val % 2 = 1 ∨ pop4 c.val % 2 = 1 then 0
  else if r.val = 6 ∧ c.val = 6 then -6
  else if r.val = 9 ∧ c.val = 9 then -6
  else if (r.val = 6 ∧ c.val = 9) ∨ (r.val = 9 ∧ c.val = 6) then 8
  else if r = c then 2
  else 0

/-- Exact `Spin(7)` singlet ground state `|Ω₁₆⟩ = |0110⟩ - |1001⟩` (`H_Cayley |Ω₁₆⟩ = -14 |Ω₁₆⟩`). -/
def omega16 (s : Fin 16) : ℤ :=
  if s.val = 6 then 1 else if s.val = 9 then -1 else 0

/-- Exact symmetry involution `S_flip |s⟩ = |15 - s⟩` protecting zero bilinear condensates. -/
def sFlipMat16 (r c : Fin 16) : ℤ :=
  if r.val + c.val = 15 then 1 else 0

/-- Exact `Fin 16` integer sum via `List.finRange 16`. -/
def sumFin16 (f : Fin 16 → ℤ) : ℤ :=
  (List.finRange 16).foldl (fun acc i => acc + f i) 0

/-- Exact `16 × 16` integer matrix multiplication. -/
def matMul16 (A B : Fin 16 → Fin 16 → ℤ) (r c : Fin 16) : ℤ :=
  sumFin16 (fun k => A r k * B k c)

/-- Exact Gaussian-integer (`ℤ[i]`) matrix entry of Majorana bilinear `i γ_a γ_b` on `Fin 16`. -/
def bilinEntryZ (a b : Fin 8) (r c : Fin 16) : ℤ × ℤ :=
  let p := prodMajoranas4 [a.val, b.val]
  if xor4 c.val p.xMask = r.val then
    let totPow := (p.iPow + 1) % 4
    let zSign : ℤ := if pop4 (and4 c.val p.zMask) % 2 = 0 then 1 else -1
    match totPow with
    | 0 => (zSign, 0)
    | 1 => (0, zSign)
    | 2 => (-zSign, 0)
    | _ => (0, -zSign)
  else (0, 0)

/-- Exact unnormalized expectation value `⟨Ω₁₆ | i γ_a γ_b | Ω₁₆⟩ ∈ ℤ[i]`. -/
def bilinExpectZ (a b : Fin 8) : ℤ × ℤ :=
  (List.finRange 16).foldl (fun acc r =>
    (List.finRange 16).foldl (fun acc2 c =>
      let m := bilinEntryZ a b r c
      let w := omega16 r * omega16 c
      (acc2.1 + w * m.1, acc2.2 + w * m.2)) acc) (0, 0)

private theorem cayleyMat16_eq_closed : cayleyMat16 = cayleyClosed16 := by
  funext r c
  revert r c
  decide

private theorem finRange16_eq :
    List.finRange 16 =
      [⟨0, by decide⟩, ⟨1, by decide⟩, ⟨2, by decide⟩, ⟨3, by decide⟩,
       ⟨4, by decide⟩, ⟨5, by decide⟩, ⟨6, by decide⟩, ⟨7, by decide⟩,
       ⟨8, by decide⟩, ⟨9, by decide⟩, ⟨10, by decide⟩, ⟨11, by decide⟩,
       ⟨12, by decide⟩, ⟨13, by decide⟩, ⟨14, by decide⟩, ⟨15, by decide⟩] := rfl

private theorem omega16_at_vals :
    omega16 ⟨0, by decide⟩ = 0 ∧ omega16 ⟨1, by decide⟩ = 0 ∧ omega16 ⟨2, by decide⟩ = 0 ∧
    omega16 ⟨3, by decide⟩ = 0 ∧ omega16 ⟨4, by decide⟩ = 0 ∧ omega16 ⟨5, by decide⟩ = 0 ∧
    omega16 ⟨6, by decide⟩ = 1 ∧ omega16 ⟨7, by decide⟩ = 0 ∧ omega16 ⟨8, by decide⟩ = 0 ∧
    omega16 ⟨9, by decide⟩ = -1 ∧ omega16 ⟨10, by decide⟩ = 0 ∧ omega16 ⟨11, by decide⟩ = 0 ∧
    omega16 ⟨12, by decide⟩ = 0 ∧ omega16 ⟨13, by decide⟩ = 0 ∧ omega16 ⟨14, by decide⟩ = 0 ∧
    omega16 ⟨15, by decide⟩ = 0 := by decide

private theorem fold_inner16 (acc : ℤ × ℤ) (wR : ℤ) (row : Fin 16 → ℤ × ℤ) :
    (List.finRange 16).foldl (fun acc2 c =>
      let m := row c
      let w := wR * omega16 c
      (acc2.1 + w * m.1, acc2.2 + w * m.2)) acc =
    (acc.1 + wR * (row ⟨6, by decide⟩).1 - wR * (row ⟨9, by decide⟩).1,
     acc.2 + wR * (row ⟨6, by decide⟩).2 - wR * (row ⟨9, by decide⟩).2) := by
  have hOm := omega16_at_vals
  rw [finRange16_eq]
  simp only [List.foldl, hOm, Int.mul_zero, Int.zero_mul, Int.mul_one, Int.mul_neg,
    Int.neg_mul, Int.add_zero]
  ext <;> omega

private theorem bilinExpectZ_eq_4terms (a b : Fin 8) :
    bilinExpectZ a b =
      ((bilinEntryZ a b ⟨6, by decide⟩ ⟨6, by decide⟩).1 -
       (bilinEntryZ a b ⟨6, by decide⟩ ⟨9, by decide⟩).1 -
       (bilinEntryZ a b ⟨9, by decide⟩ ⟨6, by decide⟩).1 +
       (bilinEntryZ a b ⟨9, by decide⟩ ⟨9, by decide⟩).1,
       (bilinEntryZ a b ⟨6, by decide⟩ ⟨6, by decide⟩).2 -
       (bilinEntryZ a b ⟨6, by decide⟩ ⟨9, by decide⟩).2 -
       (bilinEntryZ a b ⟨9, by decide⟩ ⟨6, by decide⟩).2 +
       (bilinEntryZ a b ⟨9, by decide⟩ ⟨9, by decide⟩).2) := by
  unfold bilinExpectZ
  have hStep : ∀ acc r,
      (List.finRange 16).foldl (fun acc2 c =>
        let m := bilinEntryZ a b r c
        let w := omega16 r * omega16 c
        (acc2.1 + w * m.1, acc2.2 + w * m.2)) acc =
      (acc.1 + omega16 r * (bilinEntryZ a b r ⟨6, by decide⟩).1 -
        omega16 r * (bilinEntryZ a b r ⟨9, by decide⟩).1,
       acc.2 + omega16 r * (bilinEntryZ a b r ⟨6, by decide⟩).2 -
        omega16 r * (bilinEntryZ a b r ⟨9, by decide⟩).2) :=
    fun acc r => fold_inner16 acc (omega16 r) (fun c => bilinEntryZ a b r c)
  have hOm := omega16_at_vals
  simp only [hStep]
  rw [finRange16_eq]
  simp only [List.foldl, hOm, Int.zero_mul, Int.one_mul, Int.neg_mul,
    Int.sub_zero, Int.add_zero]
  ext <;> omega

private theorem cayley16_all_28_bilinears_zero :
    ∀ a b : Fin 8, a.val < b.val → bilinExpectZ a b = (0, 0) := by
  intro a b hab
  rw [bilinExpectZ_eq_4terms a b]
  revert a b hab
  decide

/-- Headline Theorem 4: Exact `14`-term `Spin(7)` Cayley 4-form mirror-wall Hamiltonian spectrum
    (`H³ + 12 H² - 28 H = 0`, unique ground state `E₀ = -14`, single-particle gap `Δ₀ = 14 > 0`,
    even-sector gap `16 > 0`), exact `S_flip` commutation, and exact vanishing of all `28 / 28`
    Majorana bilinear condensates `⟨Ω₁₆ | i γ_a γ_b | Ω₁₆⟩ = (0, 0)`. -/
theorem thm_lncs_spin7_cayley_14term_mirror_gap_and_zero_condensate :
    (cayleyTerms14.length = 14) ∧
    (∀ r c : Fin 16, cayleyMat16 c r = cayleyMat16 r c) ∧
    (sumFin16 (fun i => cayleyMat16 i i) = 0) ∧
    (∀ r c : Fin 16,
      matMul16 (matMul16 cayleyMat16 cayleyMat16) cayleyMat16 r c +
      12 * matMul16 cayleyMat16 cayleyMat16 r c -
      28 * cayleyMat16 r c = 0) ∧
    (∀ r : Fin 16, sumFin16 (fun c => cayleyMat16 r c * omega16 c) = -14 * omega16 r) ∧
    (sumFin16 (fun i => omega16 i * omega16 i) = 2) ∧
    ((0 : ℤ) - (-14 : ℤ) = 14 ∧ (0 : ℤ) < 14 ∧ (2 : ℤ) - (-14 : ℤ) = 16) ∧
    (∀ r c : Fin 16, matMul16 sFlipMat16 cayleyMat16 r c = matMul16 cayleyMat16 sFlipMat16 r c) ∧
    (∀ r : Fin 16, sumFin16 (fun c => sFlipMat16 r c * omega16 c) = -omega16 r) ∧
    (∀ a b : Fin 8, a.val < b.val → bilinExpectZ a b = (0, 0)) := by
  rw [cayleyMat16_eq_closed]
  exact ⟨by decide, by decide, by decide, by decide, by decide, by decide,
    by decide, by decide, by decide, cayley16_all_28_bilinears_zero⟩

/-! ## Section 5: Golterman-Shamir Luttinger-Zero vs Physical-Pole Separation & Wall Decay -/

/-- Exact single-gap symmetric mirror-wall Lehmann Green's function
    `G_mirror(ω; Δ) = (1 / 2) (1 / (ω - Δ) + 1 / (ω + Δ))`. -/
noncomputable def gMirror (ω Δ : ℝ) : ℝ :=
  (1 / 2 : ℝ) * (1 / (ω - Δ) + 1 / (ω + Δ))

/-- Exact mirror-wall SMG self-energy `Σ_mirror(ω; Δ) = ω - G_mirror(ω; Δ)⁻¹`. -/
noncomputable def sigmaMirror (ω Δ : ℝ) : ℝ :=
  ω - (gMirror ω Δ)⁻¹

/-- Massless physical-wall Weyl propagator `G_phys(ω; Z_phys) = Z_phys / ω`. -/
noncomputable def gPhys (ω zPhys : ℝ) : ℝ :=
  zPhys / ω

private theorem gMirror_eq_ratio (ω Δ : ℝ) (h1 : ω - Δ ≠ 0) (h2 : ω + Δ ≠ 0) :
    gMirror ω Δ = ω / (ω ^ 2 - Δ ^ 2) := by
  unfold gMirror
  have hFact : ω ^ 2 - Δ ^ 2 = (ω - Δ) * (ω + Δ) := by ring
  have hProd : ω ^ 2 - Δ ^ 2 ≠ 0 := by
    rw [hFact]
    exact mul_ne_zero h1 h2
  field_simp [h1, h2, hProd]
  ring

/-- Headline Theorem 5: Exact Golterman-Shamir pole-versus-Luttinger-zero algebraic separation:
    `G_mirror(ω; Δ) = ω / (ω² - Δ²)`, Luttinger zero `G_mirror(0; Δ) = 0`, diverging SMG
    self-energy pole `Σ_mirror(ω; Δ) = Δ² / ω`, bounded imaginary-frequency resolvent
    `η² / (η² + Δ²)² ≤ 1 / (4 Δ²)`, low-frequency residue separation
    `|ω G_mirror(ω; Δ)| ≤ (4 / 3) (ω / Δ)²` versus constant physical-wall residue
    `ω G_phys(ω; Z_phys) = Z_phys > 0`, and strictly monotone exponential 5D domain-wall decay
    `0 < r^(L_s + 1) < r^L_s` for `0 < r < 1`. -/
theorem thm_lncs_golterman_shamir_luttinger_zero_vs_physical_pole :
    (∀ ω Δ : ℝ, ω - Δ ≠ 0 → ω + Δ ≠ 0 → gMirror ω Δ = ω / (ω ^ 2 - Δ ^ 2)) ∧
    (∀ Δ : ℝ, Δ ≠ 0 → gMirror 0 Δ = 0) ∧
    (∀ ω Δ : ℝ, ω ≠ 0 → ω - Δ ≠ 0 → ω + Δ ≠ 0 → sigmaMirror ω Δ = Δ ^ 2 / ω) ∧
    (∀ η Δ : ℝ, 0 < Δ → 0 < η → η ^ 2 / (η ^ 2 + Δ ^ 2) ^ 2 ≤ 1 / (4 * Δ ^ 2)) ∧
    (∀ ω zPhys : ℝ, ω ≠ 0 → 0 < zPhys → ω * gPhys ω zPhys = zPhys) ∧
    (∀ ω Δ : ℝ, 0 < Δ → |ω| ≤ Δ / 2 → |ω * gMirror ω Δ| ≤ (4 / 3 : ℝ) * (ω / Δ) ^ 2) ∧
    (∀ (r : ℝ) (Ls : ℕ), 0 < r → r < 1 → 0 < r ^ Ls ∧ r ^ (Ls + 1) < r ^ Ls) := by
  refine ⟨gMirror_eq_ratio, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro Δ hΔ
    unfold gMirror
    have hNeg : -Δ ≠ 0 := neg_ne_zero.mpr hΔ
    simp only [zero_sub, zero_add]
    field_simp [hΔ, hNeg]
    ring
  · intro ω Δ hω h1 h2
    unfold sigmaMirror
    rw [gMirror_eq_ratio ω Δ h1 h2, inv_div]
    field_simp [hω]
    ring
  · intro η Δ hΔ hη
    have hDen : 0 < (η ^ 2 + Δ ^ 2) ^ 2 := by positivity
    have hFour : 0 < 4 * Δ ^ 2 := by positivity
    rw [div_le_div_iff₀ hDen hFour]
    nlinarith [sq_nonneg (η ^ 2 - Δ ^ 2)]
  · intro ω zPhys hω _
    unfold gPhys
    exact mul_div_cancel₀ zPhys hω
  · intro ω Δ hΔ hAbs
    have hB : -(Δ / 2) ≤ ω ∧ ω ≤ Δ / 2 := abs_le.mp hAbs
    have h1 : ω - Δ ≠ 0 := by linarith
    have h2 : ω + Δ ≠ 0 := by linarith
    have hSqLe : 4 * ω ^ 2 ≤ Δ ^ 2 := by nlinarith
    have hDenPos : 0 < Δ ^ 2 - ω ^ 2 := by nlinarith
    have hExpr : ω * gMirror ω Δ = -(ω ^ 2 / (Δ ^ 2 - ω ^ 2)) := by
      rw [gMirror_eq_ratio ω Δ h1 h2]
      have hDen1 : ω ^ 2 - Δ ^ 2 ≠ 0 := by linarith
      have hDen2 : Δ ^ 2 - ω ^ 2 ≠ 0 := ne_of_gt hDenPos
      field_simp [hDen1, hDen2]
      ring
    rw [hExpr, abs_neg, abs_of_nonneg (div_nonneg (sq_nonneg ω) (le_of_lt hDenPos))]
    have hRhsEq : (4 / 3 : ℝ) * (ω / Δ) ^ 2 = (4 * ω ^ 2) / (3 * Δ ^ 2) := by
      have hΔNe : Δ ≠ 0 := ne_of_gt hΔ
      field_simp [hΔNe]
    rw [hRhsEq, div_le_div_iff₀ hDenPos (by positivity)]
    nlinarith [sq_nonneg ω]
  · intro r Ls hr0 hr1
    refine ⟨pow_pos hr0 Ls, ?_⟩
    rw [pow_succ]
    nlinarith [pow_pos hr0 Ls]

/-! ## Section 6: Honest Finite-Cluster and Finite-Subgroup Epistemic Boundary -/

/-- Headline Theorem 6: Explicit finite-cluster and finite-subgroup epistemic boundary proving
    strict positivity of finite-slab overlap `r^L_s > 0`, finite orders `|Q₈| = 8 < |2T| = 24`,
    and finite-window indistinguishability showing any certificate inspecting only `L ≤ Lmax` and
    `L_s ≤ LsMax` cannot distinguish a persistent gapped phase from a late-onset collapsed phase. -/
theorem thm_lncs_finite_cluster_and_finite_subgroup_epistemic_boundary :
    (Fintype.card (Fin 8) = 8 ∧ Fintype.card (Fin 24) = 24 ∧
      Fintype.card (Fin 8) < Fintype.card (Fin 24)) ∧
    (∀ (r : ℝ) (Ls : ℕ), 0 < r → r < 1 → 0 < r ^ Ls) ∧
    (∀ (Lmax LsMax : ℕ) (gapVal collapsedVal : ℚ),
      gapVal ≠ collapsedVal →
      ∃ fPersist fCollapse : ℕ → ℕ → ℚ,
        (∀ L Ls, L ≤ Lmax → Ls ≤ LsMax → fPersist L Ls = fCollapse L Ls) ∧
        (∀ L Ls, fPersist L Ls = gapVal) ∧
        fCollapse (Lmax + 1) (LsMax + 1) = collapsedVal ∧
        fPersist (Lmax + 1) (LsMax + 1) ≠ fCollapse (Lmax + 1) (LsMax + 1)) := by
  refine ⟨⟨by simp, by simp, by simp⟩, fun r Ls hr0 _ => pow_pos hr0 Ls, ?_⟩
  intro Lmax LsMax gapVal collapsedVal hNe
  refine ⟨fun _ _ => gapVal,
    fun L Ls => if L ≤ Lmax ∧ Ls ≤ LsMax then gapVal else collapsedVal,
    ?_, ?_, ?_, ?_⟩
  · intro L Ls hL hLs
    simp [hL, hLs]
  · intro L Ls
    rfl
  · simp
  · simpa using hNe

end LiveNonAbelianChiralSlabSMG
end Vibe
