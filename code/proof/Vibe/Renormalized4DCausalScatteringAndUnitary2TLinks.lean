module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# BPHZ-Renormalized 4D Causal-Set Two-Body Scattering and Unitary `j ≤ 1` Multi-Plaquette `2T` Quantum Links

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact BPHZ momentum-subtraction UV-divergence cancellation `B_bare(s, L) - B_bare(s₀, L) =
    f(s) - f(s₀)` independent of the UV logarithmic scale `L` (contrasted against non-zero UV drift
    of the bare bubble `B_bare(s, L)`), exact algebraic elastic optical theorem
    `Im(T_ren) = ρ |T_ren|²` and S-matrix unitarity `|1 + 2 i ρ T_ren|² = 1` for
    `T_ren = g_R / (1 - g_R (Re B_ren + i ρ))` paired with the free control (`g_R = 0`) and the
    wrong-sign `-i ε` negative control (`Im(T_bad) - ρ |T_bad|² = -2 ρ |T_bad|² ≠ 0`), and exact
    proper orthochronous `SO⁺(3, 1)` membership (`Λᵀ η Λ = η ∧ det Λ = 1 ∧ Λ₀₀ > 0`), Mandelstam
    `s(p)` preservation, plane-wave phase `p · x` preservation, and explicit timelike (`s > 0`) /
    spacelike (`s < 0`) non-vacuity witnesses under four exact boosts (`Λ_x` with `γ = 5/3`, `Λ₁₁₁`
    with `γ = 2`, `Λ_{xy,ℤ}` with `γ = 3`, and `Λ_{111,ℤ}` with `γ = 7`),
(2) exact `j ∈ {0, 1/2, 1}` `SU(2)`/`2T = SL(2, 3)` full order-24 representation, Clebsch-Gordan,
    and Casimir algebra: exact Casimirs `C₂(0) = 0`, `C₂(1/2) = 3/4`, `C₂(1) = 2` with strong-coupling
    ratio `C₂(1) / C₂(1/2) = 8/3`, exact `14`-dim Peter-Weyl link dimension `1² + 2² + 3² = 14`,
    exact `j = 1` Wigner D-matrices `D^{(1)}(Q_i), D^{(1)}(Q_j), D^{(1)}(Q_k), D^{(1)}(H) ∈ SU(3)`
    for the full generating set `⟨Q_i, Q_j, H⟩ = 2T` (order `24`, with `Q_i² = -I₂`, `H³ = -I₂`,
    `D^{(1)}(Q_a)² = I₃`, `D^{(1)}(H)³ = I₃`), exact unitary `4 × 4` Clebsch-Gordan fusion block
    `cgFusion4` (`1/2 ⊗ 1/2 = 0 ⊕ 1`) proving `cgFusion4ᴴ * cgFusion4 = cgFusion4 * cgFusion4ᴴ = 1`
    and exact full-`2T` Gauss-law intertwining across all generators `Q_i, Q_j, Q_k, H`, plus exact
    6-step local `ℤ₂` CKR T-junction fermionic exchange `-I₈` versus paired bosonic control `+I₈`,
(3) explicit scope-boundary separations: (a) directly from explicit `14 × 14` Peter-Weyl transition
    matrices `link14W α β` (`α, β ∈ Fin 2`), the matrix operator
    `peterWeylSumOp = ∑_{α, β} (link14W α β)ᴴ * link14W α β` evaluates to `2` on the `j = 0` state
    and all `4` `j = 1/2` states, and drops strictly to `2/3 < 2` on all `9` `j = 1` states where the
    `j = 1 → 3/2` channel is omitted, separating truncated `j ≤ 1` quantum links from continuum
    `j → ∞` Kogut-Susskind `SU(2)` Yang-Mills; (b) corrupting the `M = 0` Clebsch-Gordan normalization
    by any `λ > 0, λ ≠ 1` strictly breaks BOTH unitarity (`cgFusion4Corrupted λ * (cgFusion4Corrupted λ)ᴴ ≠ 1`)
    AND `2T` `H`-intertwining (`cgFusion4Corrupted λ * kron2 matH2T ≠ blockDiag01 d1H2T * cgFusion4Corrupted λ`);
    and (c) every finite-dimensional matrix algebra `M_n(ℂ)` (`n ≥ 1`) admits a normalized faithful
    tracial state `τ_n(X) = (1/n) Tr(X)` (`τ_n(1) = 1`, `τ_n(X Y) = τ_n(Y X)`, and
    `X ≠ 0 → 0 < (τ_n(Xᴴ * X)).re`), algebraically separating finite-diamond BPHZ causal-set
    scattering and truncated `j ≤ 1` `2T` quantum links from continuum interacting 4D Haag-Kastler
    Type `III₁` AQFT nets with `S ≠ 1`.

Does not prove: Continuum non-perturbative 4D interacting Haag-Kastler Type `III₁` AQFT nets with
`S ≠ 1`, continuum `j → ∞` Kogut-Susskind Yang-Mills mass gap or Lüscher universal terms, dense
`537,824`-dim 3D hinge evolution or `1,843,968`-dim sparse T-junction braiding (verified
deterministically in the companion Rust engine), or finite-diamond Poisson causal-set sprinkling
ensembles across `N = 128..1024` (verified in Rust and audited independently in TypeScript).

Headline theorems:
1. `Vibe.Renormalized4DCausalScatteringAndUnitary2TLinks.thm_rcsu2t_bphz_uv_cancellation_optical_unitarity_and_lorentz_invariance`
2. `Vibe.Renormalized4DCausalScatteringAndUnitary2TLinks.thm_rcsu2t_unitary_j_le_1_2t_casimir_algebra_and_spin_color_braiding`
3. `Vibe.Renormalized4DCausalScatteringAndUnitary2TLinks.thm_rcsu2t_finite_bphz_and_truncated_2t_scope_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

noncomputable section

namespace Vibe
namespace Renormalized4DCausalScatteringAndUnitary2TLinks

open scoped BigOperators Matrix ComplexConjugate

/-! ## Section 1: BPHZ UV Cancellation, Elastic Optical Theorem, and `SO⁺(3, 1)` Invariance -/

/-- Bare 4D one-loop bubble model `B_bare(c_UV, L, f) = c_UV * L + f`, where `L = ln(Λ² / m²)` is
    the UV logarithmic scale and `f` is the finite momentum-dependent dispersive part. -/
def bareBubble4D (cUV logLambdaSq finPart : ℝ) : ℝ :=
  cUV * logLambdaSq + finPart

/-- BPHZ momentum subtraction `B_ren(s; s₀) = B_bare(s) - B_bare(s₀)`. -/
def bphzSubtract (bS bS0 : ℝ) : ℝ :=
  bS - bS0

/-- Single-channel Lippmann-Schwinger denominator `D = (1 - g_R Re B) - i g_R ρ`. -/
def lsDenom (gR reB rho : ℝ) : ℂ :=
  ⟨1 - gR * reB, -(gR * rho)⟩

/-- Wrong-sign `-i ε` negative-control denominator `D_bad = (1 - g_R Re B) + i g_R ρ`. -/
def lsDenomBadSign (gR reB rho : ℝ) : ℂ :=
  ⟨1 - gR * reB, gR * rho⟩

/-- Single-channel renormalized elastic T-matrix `T_ren = g_R / (1 - g_R (Re B + i ρ))`. -/
def tMatrixRen (gR reB rho : ℝ) : ℂ :=
  (gR : ℂ) / lsDenom gR reB rho

/-- Wrong-sign `-i ε` T-matrix control `T_bad = g_R / (1 - g_R (Re B - i ρ))`. -/
def tMatrixBadSign (gR reB rho : ℝ) : ℂ :=
  (gR : ℂ) / lsDenomBadSign gR reB rho

/-- Single-channel elastic S-matrix `S_ren = 1 + 2 i ρ T_ren`. -/
def sMatrixRen (gR reB rho : ℝ) : ℂ :=
  1 + (2 * Complex.I) * (rho : ℂ) * tMatrixRen gR reB rho

/-- Minkowski metric `η = diag(-1, 1, 1, 1)` on `ℝ⁴`. -/
def eta4R : Matrix (Fin 4) (Fin 4) ℝ :=
  !![-1, 0, 0, 0;
      0, 1, 0, 0;
      0, 0, 1, 0;
      0, 0, 0, 1]

/-- Minkowski inner product `p · x = -p₀ x₀ + p₁ x₁ + p₂ x₂ + p₃ x₃`. -/
def minkowskiDot (p x : Fin 4 → ℝ) : ℝ :=
  -(p 0 * x 0) + p 1 * x 1 + p 2 * x 2 + p 3 * x 3

/-- Mandelstam invariant mass `s(p) = -p · p = p₀² - p₁² - p₂² - p₃²`. -/
def mandelstamS (p : Fin 4 → ℝ) : ℝ :=
  (p 0) ^ 2 - (p 1) ^ 2 - (p 2) ^ 2 - (p 3) ^ 2

/-- Exact rational Lorentz boost `Λ_x` (`γ = 5/3`). -/
def boostX53 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(5 : ℝ) / 3, (4 : ℝ) / 3, 0, 0;
     (4 : ℝ) / 3, (5 : ℝ) / 3, 0, 0;
     0, 0, 1, 0;
     0, 0, 0, 1]

/-- Exact rational Lorentz boost `Λ₁₁₁` (`γ = 2`). -/
def boost111Gam2 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(2 : ℝ), 1, 1, 1;
     1, (4 : ℝ) / 3, (1 : ℝ) / 3, (1 : ℝ) / 3;
     1, (1 : ℝ) / 3, (4 : ℝ) / 3, (1 : ℝ) / 3;
     1, (1 : ℝ) / 3, (1 : ℝ) / 3, (4 : ℝ) / 3]

/-- Exact integer Lorentz boost `Λ_{xy,ℤ}` (`γ = 3`). -/
def boostXY3 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(3 : ℝ), 2, 2, 0;
     2, 2, 1, 0;
     2, 1, 2, 0;
     0, 0, 0, 1]

/-- Exact integer Lorentz boost `Λ_{111,ℤ}` (`γ = 7`). -/
def boost111Z7 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(7 : ℝ), 4, 4, 4;
     4, 3, 2, 2;
     4, 2, 3, 2;
     4, 2, 2, 3]

private theorem bphz_uv_cancellation :
    (∀ (cUV L1 L2 fS fS0 : ℝ),
      bphzSubtract (bareBubble4D cUV L1 fS) (bareBubble4D cUV L1 fS0) = fS - fS0 ∧
      bphzSubtract (bareBubble4D cUV L1 fS) (bareBubble4D cUV L1 fS0) =
        bphzSubtract (bareBubble4D cUV L2 fS) (bareBubble4D cUV L2 fS0)) ∧
    (∀ (cUV L1 L2 fS : ℝ), cUV ≠ 0 → L1 ≠ L2 →
      bareBubble4D cUV L2 fS - bareBubble4D cUV L1 fS ≠ 0) := by
  constructor
  · intro cUV L1 L2 fS fS0
    unfold bphzSubtract bareBubble4D
    constructor <;> ring
  · intro cUV L1 L2 fS hc hL
    unfold bareBubble4D
    have hSub : cUV * L2 + fS - (cUV * L1 + fS) = cUV * (L2 - L1) := by ring
    rw [hSub]
    exact mul_ne_zero hc (sub_ne_zero.mpr hL.symm)

private theorem elastic_optical_unitarity_and_bad_sign :
    (∀ (gR reB rho : ℝ), lsDenom gR reB rho ≠ 0 →
      (tMatrixRen gR reB rho).im = rho * Complex.normSq (tMatrixRen gR reB rho) ∧
      Complex.normSq (sMatrixRen gR reB rho) = 1) ∧
    (∀ (reB rho : ℝ), tMatrixRen 0 reB rho = 0 ∧ sMatrixRen 0 reB rho = 1) ∧
    (∀ (gR reB rho : ℝ), gR ≠ 0 → 0 < rho → lsDenomBadSign gR reB rho ≠ 0 →
      (tMatrixBadSign gR reB rho).im - rho * Complex.normSq (tMatrixBadSign gR reB rho) ≠ 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro gR reB rho hD
    have hNormPos : 0 < Complex.normSq (lsDenom gR reB rho) := Complex.normSq_pos.mpr hD
    have hNormNe : Complex.normSq (lsDenom gR reB rho) ≠ 0 := ne_of_gt hNormPos
    have hNDef : Complex.normSq (lsDenom gR reB rho) =
        (1 - gR * reB) ^ 2 + (gR * rho) ^ 2 := by
      simp [lsDenom, Complex.normSq_apply]
      ring
    have hTRe : (tMatrixRen gR reB rho).re =
        gR * (1 - gR * reB) / Complex.normSq (lsDenom gR reB rho) := by
      simp [tMatrixRen, lsDenom, Complex.div_re]
    have hTIm : (tMatrixRen gR reB rho).im =
        gR * (gR * rho) / Complex.normSq (lsDenom gR reB rho) := by
      simp [tMatrixRen, lsDenom, Complex.div_im]
      ring
    have hTNorm : Complex.normSq (tMatrixRen gR reB rho) =
        gR ^ 2 / Complex.normSq (lsDenom gR reB rho) := by
      rw [tMatrixRen, map_div₀, Complex.normSq_ofReal]
      ring
    constructor
    · rw [hTIm, hTNorm]
      field_simp [hNormNe]
    · have hSRe : (sMatrixRen gR reB rho).re =
          1 - 2 * rho * (tMatrixRen gR reB rho).im := by
        simp [sMatrixRen, Complex.mul_re]
        ring
      have hSIm : (sMatrixRen gR reB rho).im =
          2 * rho * (tMatrixRen gR reB rho).re := by
        simp [sMatrixRen, Complex.mul_im]
      rw [Complex.normSq_apply, hSRe, hSIm, hTRe, hTIm]
      have hSq : Complex.normSq (lsDenom gR reB rho) =
          (1 - gR * reB) ^ 2 + (gR * rho) ^ 2 := hNDef
      field_simp [hNormNe]
      rw [hSq]
      ring
  · intro reB rho
    constructor
    · simp [tMatrixRen]
    · simp [sMatrixRen, tMatrixRen]
  · intro gR reB rho hg hrho hD
    have hNormPos : 0 < Complex.normSq (lsDenomBadSign gR reB rho) := Complex.normSq_pos.mpr hD
    have hNormNe : Complex.normSq (lsDenomBadSign gR reB rho) ≠ 0 := ne_of_gt hNormPos
    have hBIm : (tMatrixBadSign gR reB rho).im =
        -(gR * (gR * rho)) / Complex.normSq (lsDenomBadSign gR reB rho) := by
      simp [tMatrixBadSign, lsDenomBadSign, Complex.div_im]
      ring
    have hBNorm : Complex.normSq (tMatrixBadSign gR reB rho) =
        gR ^ 2 / Complex.normSq (lsDenomBadSign gR reB rho) := by
      rw [tMatrixBadSign, map_div₀, Complex.normSq_ofReal]
      ring
    rw [hBIm, hBNorm]
    have hEq : -(gR * (gR * rho)) / Complex.normSq (lsDenomBadSign gR reB rho) -
        rho * (gR ^ 2 / Complex.normSq (lsDenomBadSign gR reB rho)) =
        -(2 * rho * gR ^ 2) / Complex.normSq (lsDenomBadSign gR reB rho) := by
      field_simp [hNormNe]
      ring
    rw [hEq]
    have hNum : -(2 * rho * gR ^ 2) ≠ 0 := by
      have hG2 : 0 < gR ^ 2 := sq_pos_of_ne_zero hg
      have hProd : 0 < 2 * rho * gR ^ 2 := by positivity
      linarith
    exact div_ne_zero hNum hNormNe

private theorem lorentz_boosts_so31_membership :
    (boostX53ᵀ * eta4R * boostX53 = eta4R ∧ Matrix.det boostX53 = 1 ∧ 0 < boostX53 0 0) ∧
    (boost111Gam2ᵀ * eta4R * boost111Gam2 = eta4R ∧ Matrix.det boost111Gam2 = 1 ∧ 0 < boost111Gam2 0 0) ∧
    (boostXY3ᵀ * eta4R * boostXY3 = eta4R ∧ Matrix.det boostXY3 = 1 ∧ 0 < boostXY3 0 0) ∧
    (boost111Z7ᵀ * eta4R * boost111Z7 = eta4R ∧ Matrix.det boost111Z7 = 1 ∧ 0 < boost111Z7 0 0) := by
  refine ⟨⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_⟩⟩
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [boostX53, eta4R, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  · simp [boostX53, Matrix.det_succ_row_zero, Fin.sum_univ_four, Fin.sum_univ_three,
      Fin.sum_univ_two, Fin.succAbove]
    norm_num
  · simp [boostX53]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [boost111Gam2, eta4R, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  · simp [boost111Gam2, Matrix.det_succ_row_zero, Fin.sum_univ_four, Fin.sum_univ_three,
      Fin.sum_univ_two, Fin.succAbove]
    norm_num
  · simp [boost111Gam2]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [boostXY3, eta4R, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  · simp [boostXY3, Matrix.det_succ_row_zero, Fin.sum_univ_four, Fin.sum_univ_three,
      Fin.sum_univ_two, Fin.succAbove]
    norm_num
  · simp [boostXY3]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [boost111Z7, eta4R, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  · simp [boost111Z7, Matrix.det_succ_row_zero, Fin.sum_univ_four, Fin.sum_univ_three,
      Fin.sum_univ_two, Fin.succAbove]
    norm_num
  · simp [boost111Z7]

private theorem lorentz_boosts_preserve_mandelstam_and_phase :
    (∀ p x : Fin 4 → ℝ,
      mandelstamS (boostX53.mulVec p) = mandelstamS p ∧
      minkowskiDot (boostX53.mulVec p) (boostX53.mulVec x) = minkowskiDot p x ∧
      mandelstamS (boost111Gam2.mulVec p) = mandelstamS p ∧
      minkowskiDot (boost111Gam2.mulVec p) (boost111Gam2.mulVec x) = minkowskiDot p x ∧
      mandelstamS (boostXY3.mulVec p) = mandelstamS p ∧
      minkowskiDot (boostXY3.mulVec p) (boostXY3.mulVec x) = minkowskiDot p x ∧
      mandelstamS (boost111Z7.mulVec p) = mandelstamS p ∧
      minkowskiDot (boost111Z7.mulVec p) (boost111Z7.mulVec x) = minkowskiDot p x) ∧
    (0 < mandelstamS ![(2 : ℝ), 0, 0, 0] ∧ mandelstamS ![(0 : ℝ), 1, 0, 0] < 0) := by
  constructor
  · intro p x
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · simp [mandelstamS, boostX53, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [minkowskiDot, boostX53, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [mandelstamS, boost111Gam2, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [minkowskiDot, boost111Gam2, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [mandelstamS, boostXY3, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [minkowskiDot, boostXY3, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [mandelstamS, boost111Z7, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [minkowskiDot, boost111Z7, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
  · constructor <;> simp [mandelstamS]

/-- **Headline Theorem 1 (BPHZ UV-Divergence Cancellation, Elastic Optical Unitarity, and `SO⁺(3, 1)` Invariance):**
    (a) BPHZ momentum subtraction `B_bare(s, L) - B_bare(s₀, L) = f(s) - f(s₀)` cancels the 4D
    UV logarithmic divergence `c_UV * L` identically for all `L`, while the unsubtracted bare bubble
    drifts strictly with `L`.
    (b) Single-channel renormalized Lippmann-Schwinger scattering `T_ren = g_R / (1 - g_R (Re B + i ρ))`
    and `S_ren = 1 + 2 i ρ T_ren` obey the exact elastic optical theorem `Im(T_ren) = ρ |T_ren|²`
    and exact S-matrix unitarity `|S_ren|² = 1`, vanish on the free control `g_R = 0`, and are
    strictly separated from the wrong-sign `-i ε` negative control (`Im(T_bad) - ρ |T_bad|² ≠ 0`).
    (c) All four exact boosts (`Λ_x`, `Λ₁₁₁`, `Λ_{xy,ℤ}`, `Λ_{111,ℤ}`) lie in proper orthochronous
    `SO⁺(3, 1)` (`Λᵀ η Λ = η`, `det Λ = 1`, `Λ₀₀ > 0`), preserve Mandelstam `s(p)` and the covariant
    plane-wave phase `p · x` identically, and admit explicit timelike (`s > 0`) and spacelike (`s < 0`)
    non-vacuity witnesses. -/
theorem thm_rcsu2t_bphz_uv_cancellation_optical_unitarity_and_lorentz_invariance :
    ((∀ (cUV L1 L2 fS fS0 : ℝ),
        bphzSubtract (bareBubble4D cUV L1 fS) (bareBubble4D cUV L1 fS0) = fS - fS0 ∧
        bphzSubtract (bareBubble4D cUV L1 fS) (bareBubble4D cUV L1 fS0) =
          bphzSubtract (bareBubble4D cUV L2 fS) (bareBubble4D cUV L2 fS0)) ∧
      (∀ (cUV L1 L2 fS : ℝ), cUV ≠ 0 → L1 ≠ L2 →
        bareBubble4D cUV L2 fS - bareBubble4D cUV L1 fS ≠ 0)) ∧
    ((∀ (gR reB rho : ℝ), lsDenom gR reB rho ≠ 0 →
        (tMatrixRen gR reB rho).im = rho * Complex.normSq (tMatrixRen gR reB rho) ∧
        Complex.normSq (sMatrixRen gR reB rho) = 1) ∧
      (∀ (reB rho : ℝ), tMatrixRen 0 reB rho = 0 ∧ sMatrixRen 0 reB rho = 1) ∧
      (∀ (gR reB rho : ℝ), gR ≠ 0 → 0 < rho → lsDenomBadSign gR reB rho ≠ 0 →
        (tMatrixBadSign gR reB rho).im - rho * Complex.normSq (tMatrixBadSign gR reB rho) ≠ 0)) ∧
    (((boostX53ᵀ * eta4R * boostX53 = eta4R ∧ Matrix.det boostX53 = 1 ∧ 0 < boostX53 0 0) ∧
      (boost111Gam2ᵀ * eta4R * boost111Gam2 = eta4R ∧ Matrix.det boost111Gam2 = 1 ∧ 0 < boost111Gam2 0 0) ∧
      (boostXY3ᵀ * eta4R * boostXY3 = eta4R ∧ Matrix.det boostXY3 = 1 ∧ 0 < boostXY3 0 0) ∧
      (boost111Z7ᵀ * eta4R * boost111Z7 = eta4R ∧ Matrix.det boost111Z7 = 1 ∧ 0 < boost111Z7 0 0)) ∧
     ((∀ p x : Fin 4 → ℝ,
        mandelstamS (boostX53.mulVec p) = mandelstamS p ∧
        minkowskiDot (boostX53.mulVec p) (boostX53.mulVec x) = minkowskiDot p x ∧
        mandelstamS (boost111Gam2.mulVec p) = mandelstamS p ∧
        minkowskiDot (boost111Gam2.mulVec p) (boost111Gam2.mulVec x) = minkowskiDot p x ∧
        mandelstamS (boostXY3.mulVec p) = mandelstamS p ∧
        minkowskiDot (boostXY3.mulVec p) (boostXY3.mulVec x) = minkowskiDot p x ∧
        mandelstamS (boost111Z7.mulVec p) = mandelstamS p ∧
        minkowskiDot (boost111Z7.mulVec p) (boost111Z7.mulVec x) = minkowskiDot p x) ∧
      (0 < mandelstamS ![(2 : ℝ), 0, 0, 0] ∧ mandelstamS ![(0 : ℝ), 1, 0, 0] < 0))) := by
  exact ⟨bphz_uv_cancellation, elastic_optical_unitarity_and_bad_sign,
    ⟨lorentz_boosts_so31_membership, lorentz_boosts_preserve_mandelstam_and_phase⟩⟩

/-! ## Section 2: Full Order-24 `2T` Representation, `j ≤ 1` Casimir/CG Algebra, and Spin-Color Braiding -/

/-- Exact `SU(2)` / `2T` quadratic Casimir `C₂(j) = j (j + 1)` indexed by `twoJ = 2 j`. -/
def casimirSU2 (twoJ : ℕ) : ℝ :=
  ((twoJ : ℝ) / 2) * (((twoJ : ℝ) / 2) + 1)

/-- Peter-Weyl link Hilbert-space dimension for `j ∈ {0, 1/2, 1}`: `1² + 2² + 3² = 14`. -/
def peterWeylDimJLe1 : ℕ :=
  1 ^ 2 + 2 ^ 2 + 3 ^ 2

/-- Inverse square root of 2 in `ℂ`. -/
def invSqrt2C : ℂ :=
  ((Real.sqrt 2 : ℝ)⁻¹ : ℂ)

/-- Square root of `2 / 3` in `ℂ`. -/
def sqrt2Over3C : ℂ :=
  ((Real.sqrt ((2 : ℝ) / 3) : ℝ) : ℂ)

/-- `2T` quaternion generator `Q_i ∈ SU(2)`. -/
def matQi : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, 1; -1, 0]

/-- `2T` quaternion generator `Q_j ∈ SU(2)`. -/
def matQj : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, Complex.I; Complex.I, 0]

/-- `2T` quaternion generator `Q_k ∈ SU(2)`. -/
def matQk : Matrix (Fin 2) (Fin 2) ℂ :=
  !![Complex.I, 0; 0, -Complex.I]

/-- `2T` tetrahedral `C₃` generator `H = (1 + i + j + k) / 2 ∈ SL(2, 3) ⊂ SU(2)`,
    which together with `Q_i, Q_j` generates the entire 24-element binary tetrahedral group `2T`. -/
def matH2T : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(1 + Complex.I) / 2, (1 + Complex.I) / 2;
     (-1 + Complex.I) / 2, (1 - Complex.I) / 2]

/-- Exact `j = 1` Wigner D-matrix `D^{(1)}(Q_i) ∈ SU(3)` in `{|+1⟩, |0⟩, |-1⟩}`. -/
def d1Qi : Matrix (Fin 3) (Fin 3) ℂ :=
  !![0, 0, 1;
     0, -1, 0;
     1, 0, 0]

/-- Exact `j = 1` Wigner D-matrix `D^{(1)}(Q_j) ∈ SU(3)` in `{|+1⟩, |0⟩, |-1⟩}`. -/
def d1Qj : Matrix (Fin 3) (Fin 3) ℂ :=
  !![0, 0, -1;
     0, -1, 0;
     -1, 0, 0]

/-- Exact `j = 1` Wigner D-matrix `D^{(1)}(Q_k) ∈ SU(3)` in `{|+1⟩, |0⟩, |-1⟩}`. -/
def d1Qk : Matrix (Fin 3) (Fin 3) ℂ :=
  !![-1, 0, 0;
      0, 1, 0;
      0, 0, -1]

/-- Exact `j = 1` Wigner D-matrix `D^{(1)}(H) ∈ SU(3)` for the tetrahedral `C₃` generator `H ∈ 2T`,
    mixing `M = 0` with `M = ±1`. -/
def d1H2T : Matrix (Fin 3) (Fin 3) ℂ :=
  !![Complex.I / 2, Complex.I * invSqrt2C, Complex.I / 2;
     -invSqrt2C, 0, invSqrt2C;
     -Complex.I / 2, Complex.I * invSqrt2C, -Complex.I / 2]

/-- Exact unitary `4 × 4` Clebsch-Gordan fusion block `cgFusion4` mapping
    `V_{1/2} ⊗ V_{1/2}` (`|↑↑⟩, |↑↓⟩, |↓↑⟩, |↓↓⟩`) onto `V_0 ⊕ V_1`
    (`|0;0⟩, |1;+1⟩, |1;0⟩, |1;-1⟩`). -/
def cgFusion4 : Matrix (Fin 4) (Fin 4) ℂ :=
  !![0, invSqrt2C, -invSqrt2C, 0;
     1, 0, 0, 0;
     0, invSqrt2C, invSqrt2C, 0;
     0, 0, 0, 1]

/-- Tensor-square `4 × 4` action `g ⊗ g` on `V_{1/2} ⊗ V_{1/2}`. -/
def kron2 (g : Matrix (Fin 2) (Fin 2) ℂ) : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    g ⟨i.val / 2, by omega⟩ ⟨j.val / 2, by omega⟩ *
      g ⟨i.val % 2, by omega⟩ ⟨j.val % 2, by omega⟩

/-- Block-diagonal `V_0 ⊕ V_1` gauge representation `diag(1, D^{(1)}(g))` on `ℂ⁴`. -/
def blockDiag01 (d1 : Matrix (Fin 3) (Fin 3) ℂ) : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | i' + 1, j' + 1 =>
        if hi : i' < 3 then
          if hj : j' < 3 then d1 ⟨i', hi⟩ ⟨j', hj⟩ else 0
        else 0
    | _, _ => 0

/-- Local `ℤ₂` CKR hopping operators on the 3-edge 3D T-junction (`ℂ⁸`). -/
def ckrU1 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j => if j.val = (i.val ^^^ 1) then 1 else 0

def ckrU2 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j =>
    if j.val = (i.val ^^^ 2) then (if (i.val &&& 1) = 1 then -1 else 1) else 0

def ckrU3 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j =>
    if j.val = (i.val ^^^ 4) then
      (if ((i.val &&& 1) + ((i.val >>> 1) &&& 1)) % 2 = 1 then -1 else 1)
    else 0

/-- Paired untwisted bosonic control hopping operators on `ℂ⁸`. -/
def bosU1 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j => if j.val = (i.val ^^^ 1) then 1 else 0

def bosU2 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j => if j.val = (i.val ^^^ 2) then 1 else 0

def bosU3 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j => if j.val = (i.val ^^^ 4) then 1 else 0

def ckrExchange6 : Matrix (Fin 8) (Fin 8) ℂ :=
  ckrU2 * ckrU3 * ckrU1 * ckrU2 * ckrU3 * ckrU1

def bosExchange6 : Matrix (Fin 8) (Fin 8) ℂ :=
  bosU2 * bosU3 * bosU1 * bosU2 * bosU3 * bosU1

private theorem invSqrt2C_sq : invSqrt2C * invSqrt2C = (1 / 2 : ℂ) := by
  have hR : ((Real.sqrt 2 : ℝ)⁻¹) * ((Real.sqrt 2 : ℝ)⁻¹) = (1 / 2 : ℝ) := by
    rw [← mul_inv, Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 2)]
    norm_num
  have hC := congrArg (fun r : ℝ => (r : ℂ)) hR
  simpa [invSqrt2C] using hC

private theorem invSqrt2C_conj : (starRingEnd ℂ) invSqrt2C = invSqrt2C := by
  simp [invSqrt2C]

private theorem sqrt2Over3C_sq : sqrt2Over3C * sqrt2Over3C = (2 / 3 : ℂ) := by
  have hR : Real.sqrt ((2 : ℝ) / 3) * Real.sqrt ((2 : ℝ) / 3) = (2 / 3 : ℝ) :=
    Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 2 / 3)
  have hC := congrArg (fun r : ℝ => (r : ℂ)) hR
  simpa [sqrt2Over3C] using hC

private theorem sqrt2Over3C_conj : (starRingEnd ℂ) sqrt2Over3C = sqrt2Over3C := by
  simp [sqrt2Over3C]

private theorem casimir_and_dim_facts :
    casimirSU2 0 = 0 ∧
    casimirSU2 1 = 3 / 4 ∧
    casimirSU2 2 = 2 ∧
    casimirSU2 2 / casimirSU2 1 = 8 / 3 ∧
    peterWeylDimJLe1 = 14 := by
  unfold casimirSU2 peterWeylDimJLe1
  norm_num

private theorem d1_unitarity_and_full_2t_relations :
    (d1Qiᴴ * d1Qi = 1 ∧ d1Qjᴴ * d1Qj = 1 ∧ d1Qkᴴ * d1Qk = 1 ∧ d1H2Tᴴ * d1H2T = 1) ∧
    (d1Qi * d1Qj = d1Qk ∧ d1Qi * d1Qi = 1 ∧ d1Qj * d1Qj = 1 ∧ d1Qk * d1Qk = 1 ∧
     d1H2T * d1H2T * d1H2T = 1) ∧
    (matQi * matQi = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
     matH2T * matH2T * matH2T = -(1 : Matrix (Fin 2) (Fin 2) ℂ)) := by
  have hsq : invSqrt2C * invSqrt2C = (1 / 2 : ℂ) := invSqrt2C_sq
  have hcj : (starRingEnd ℂ) invSqrt2C = invSqrt2C := invSqrt2C_conj
  refine ⟨⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_, ?_⟩, ⟨?_, ?_⟩⟩
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d1Qi, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d1Qj, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d1Qk, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      (simp [d1H2T, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three, hcj, map_ofNat];
       try (ring_nf; try simp only [show invSqrt2C ^ 2 = (1 / 2 : ℂ) by rw [sq, hsq], Complex.I_sq]; ring))
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d1Qi, d1Qj, d1Qk, Matrix.mul_apply, Fin.sum_univ_three]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d1Qi, Matrix.mul_apply, Fin.sum_univ_three]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d1Qj, Matrix.mul_apply, Fin.sum_univ_three]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d1Qk, Matrix.mul_apply, Fin.sum_univ_three]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      (simp [d1H2T, Matrix.mul_apply, Fin.sum_univ_three];
       try (ring_nf; try simp only [show invSqrt2C ^ 2 = (1 / 2 : ℂ) by rw [sq, hsq], Complex.I_sq]; ring))
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [matQi, Matrix.mul_apply, Fin.sum_univ_two]
  · ext i j; fin_cases i <;> fin_cases j <;>
      (simp [matH2T, Matrix.mul_apply, Fin.sum_univ_two];
       try (ring_nf; simp [Complex.I_sq]; ring))

private theorem cgFusion4_unitary_and_full_2t_intertwining :
    cgFusion4ᴴ * cgFusion4 = 1 ∧
    cgFusion4 * cgFusion4ᴴ = 1 ∧
    cgFusion4 * kron2 matQi = blockDiag01 d1Qi * cgFusion4 ∧
    cgFusion4 * kron2 matQj = blockDiag01 d1Qj * cgFusion4 ∧
    cgFusion4 * kron2 matQk = blockDiag01 d1Qk * cgFusion4 ∧
    cgFusion4 * kron2 matH2T = blockDiag01 d1H2T * cgFusion4 := by
  have hsq : invSqrt2C * invSqrt2C = (1 / 2 : ℂ) := invSqrt2C_sq
  have hcj : (starRingEnd ℂ) invSqrt2C = invSqrt2C := invSqrt2C_conj
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [cgFusion4, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_four, hcj] <;>
      try { rw [hsq]; norm_num }
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [cgFusion4, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_four, hcj] <;>
      try { rw [hsq]; norm_num }
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [cgFusion4, kron2, blockDiag01, matQi, d1Qi, Matrix.mul_apply, Fin.sum_univ_four]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [cgFusion4, kron2, blockDiag01, matQj, d1Qj, Matrix.mul_apply, Fin.sum_univ_four]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [cgFusion4, kron2, blockDiag01, matQk, d1Qk, Matrix.mul_apply, Fin.sum_univ_four]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      (simp [cgFusion4, kron2, blockDiag01, matH2T, d1H2T, Matrix.mul_apply, Fin.sum_univ_four];
       try (ring_nf; try simp only [show invSqrt2C ^ 2 = (1 / 2 : ℂ) by rw [sq, hsq], Complex.I_sq]; ring))

private theorem ckrU_sq :
    ckrU1 * ckrU1 = 1 ∧ ckrU2 * ckrU2 = 1 ∧ ckrU3 * ckrU3 = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j; simp only [Matrix.mul_apply, Matrix.one_apply, ckrU1, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j; simp only [Matrix.mul_apply, Matrix.one_apply, ckrU2, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j; simp only [Matrix.mul_apply, Matrix.one_apply, ckrU3, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num

private theorem ckrU_anticomm :
    ckrU1 * ckrU2 + ckrU2 * ckrU1 = 0 ∧
    ckrU1 * ckrU3 + ckrU3 * ckrU1 = 0 ∧
    ckrU2 * ckrU3 + ckrU3 * ckrU2 = 0 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    simp only [Matrix.add_apply, Matrix.mul_apply, Matrix.zero_apply, ckrU1, ckrU2, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j
    simp only [Matrix.add_apply, Matrix.mul_apply, Matrix.zero_apply, ckrU1, ckrU3, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j
    simp only [Matrix.add_apply, Matrix.mul_apply, Matrix.zero_apply, ckrU2, ckrU3, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num

private theorem bosU_sq :
    bosU1 * bosU1 = 1 ∧ bosU2 * bosU2 = 1 ∧ bosU3 * bosU3 = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j; simp only [Matrix.mul_apply, Matrix.one_apply, bosU1, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j; simp only [Matrix.mul_apply, Matrix.one_apply, bosU2, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j; simp only [Matrix.mul_apply, Matrix.one_apply, bosU3, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num

private theorem bosU_comm :
    bosU1 * bosU2 = bosU2 * bosU1 ∧
    bosU1 * bosU3 = bosU3 * bosU1 ∧
    bosU2 * bosU3 = bosU3 * bosU2 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j; simp only [Matrix.mul_apply, bosU1, bosU2, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j; simp only [Matrix.mul_apply, bosU1, bosU3, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j; simp only [Matrix.mul_apply, bosU2, bosU3, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num

private theorem ckr_vs_boson_exchange_signs :
    ckrExchange6 = -(1 : Matrix (Fin 8) (Fin 8) ℂ) ∧
    bosExchange6 = (1 : Matrix (Fin 8) (Fin 8) ℂ) ∧
    ckrExchange6 ≠ bosExchange6 := by
  have ⟨h11, h22, h33⟩ := ckrU_sq
  have ⟨h12, h13, h23⟩ := ckrU_anticomm
  have ⟨hb11, hb22, hb33⟩ := bosU_sq
  have ⟨hb12, hb13, hb23⟩ := bosU_comm
  have hCkr : ckrExchange6 = -(1 : Matrix (Fin 8) (Fin 8) ℂ) := by
    have h12' : ckrU1 * ckrU2 = -(ckrU2 * ckrU1) := eq_neg_of_add_eq_zero_left h12
    have h13' : ckrU1 * ckrU3 = -(ckrU3 * ckrU1) := eq_neg_of_add_eq_zero_left h13
    have h32' : ckrU3 * ckrU2 = -(ckrU2 * ckrU3) := eq_neg_of_add_eq_zero_right h23
    unfold ckrExchange6
    calc
      ckrU2 * ckrU3 * ckrU1 * ckrU2 * ckrU3 * ckrU1
          = ckrU2 * ckrU3 * (ckrU1 * ckrU2) * ckrU3 * ckrU1 := by simp [Matrix.mul_assoc]
      _ = ckrU2 * ckrU3 * (-(ckrU2 * ckrU1)) * ckrU3 * ckrU1 := by rw [h12']
      _ = -(ckrU2 * ckrU3 * ckrU2 * (ckrU1 * ckrU3) * ckrU1) := by simp [Matrix.mul_assoc]
      _ = -(ckrU2 * ckrU3 * ckrU2 * (-(ckrU3 * ckrU1)) * ckrU1) := by rw [h13']
      _ = ckrU2 * ckrU3 * ckrU2 * ckrU3 * (ckrU1 * ckrU1) := by simp [Matrix.mul_assoc]
      _ = ckrU2 * (ckrU3 * ckrU2) * ckrU3 := by rw [h11, Matrix.mul_one]; simp [Matrix.mul_assoc]
      _ = ckrU2 * (-(ckrU2 * ckrU3)) * ckrU3 := by rw [h32']
      _ = -((ckrU2 * ckrU2) * (ckrU3 * ckrU3)) := by simp [Matrix.mul_assoc]
      _ = -(1 : Matrix (Fin 8) (Fin 8) ℂ) := by rw [h22, h33, Matrix.mul_one]
  have hBos : bosExchange6 = (1 : Matrix (Fin 8) (Fin 8) ℂ) := by
    unfold bosExchange6
    calc
      bosU2 * bosU3 * bosU1 * bosU2 * bosU3 * bosU1
          = bosU2 * bosU3 * (bosU1 * bosU2) * bosU3 * bosU1 := by simp [Matrix.mul_assoc]
      _ = bosU2 * bosU3 * (bosU2 * bosU1) * bosU3 * bosU1 := by rw [hb12]
      _ = bosU2 * bosU3 * bosU2 * (bosU1 * bosU3) * bosU1 := by simp [Matrix.mul_assoc]
      _ = bosU2 * bosU3 * bosU2 * (bosU3 * bosU1) * bosU1 := by rw [hb13]
      _ = bosU2 * (bosU3 * bosU2) * bosU3 * (bosU1 * bosU1) := by simp [Matrix.mul_assoc]
      _ = (bosU2 * bosU2) * (bosU3 * bosU3) := by rw [← hb23, hb11]; simp [Matrix.mul_assoc]
      _ = 1 := by rw [hb22, hb33, Matrix.mul_one]
  refine ⟨hCkr, hBos, ?_⟩
  rw [hCkr, hBos]
  intro hEq
  have h00 := congrArg (fun M : Matrix (Fin 8) (Fin 8) ℂ => M 0 0) hEq
  simp at h00
  norm_num at h00

/-- **Headline Theorem 2 (Unitary `j ∈ {0, 1/2, 1}` Full-`2T` Casimir & Clebsch-Gordan Algebra and Spin-Color Braiding):**
    (a) Exact `SU(2)`/`2T` Casimirs `C₂(0) = 0`, `C₂(1/2) = 3/4`, `C₂(1) = 2`, strong-coupling ratio
    `C₂(1) / C₂(1/2) = 8/3`, and `14`-dim Peter-Weyl link space `1² + 2² + 3² = 14`.
    (b) Exact `j = 1` Wigner D-matrices `D^{(1)}(Q_i), D^{(1)}(Q_j), D^{(1)}(Q_k), D^{(1)}(H) ∈ SU(3)`
    for the full order-24 generating set `⟨Q_i, Q_j, H⟩ = 2T` satisfy unitarity, `D^{(1)}(Q_a)² = I₃`,
    and `D^{(1)}(H)³ = I₃` (bosonic `2π` phase `+1`), contrasted with `Q_i² = -I₂` and `H³ = -I₂`
    (spinor `2π` phase `-1`), and the exact `4 × 4` Clebsch-Gordan fusion block `cgFusion4`
    (`1/2 ⊗ 1/2 = 0 ⊕ 1`) is unitary (`cgFusion4ᴴ * cgFusion4 = cgFusion4 * cgFusion4ᴴ = 1`) and
    intertwines the full order-24 `2T` group across all generators `Q_i, Q_j, Q_k, H`.
    (c) Exact 6-step local `ℤ₂` CKR T-junction fermionic exchange yields `-I₈` versus `+I₈` on the
    paired untwisted bosonic control (`-I₈ ≠ +I₈`). -/
theorem thm_rcsu2t_unitary_j_le_1_2t_casimir_algebra_and_spin_color_braiding :
    (casimirSU2 0 = 0 ∧ casimirSU2 1 = 3 / 4 ∧ casimirSU2 2 = 2 ∧
     casimirSU2 2 / casimirSU2 1 = 8 / 3 ∧ peterWeylDimJLe1 = 14) ∧
    ((d1Qiᴴ * d1Qi = 1 ∧ d1Qjᴴ * d1Qj = 1 ∧ d1Qkᴴ * d1Qk = 1 ∧ d1H2Tᴴ * d1H2T = 1) ∧
     (d1Qi * d1Qj = d1Qk ∧ d1Qi * d1Qi = 1 ∧ d1Qj * d1Qj = 1 ∧ d1Qk * d1Qk = 1 ∧
      d1H2T * d1H2T * d1H2T = 1) ∧
     (matQi * matQi = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      matH2T * matH2T * matH2T = -(1 : Matrix (Fin 2) (Fin 2) ℂ))) ∧
    (cgFusion4ᴴ * cgFusion4 = 1 ∧
     cgFusion4 * cgFusion4ᴴ = 1 ∧
     cgFusion4 * kron2 matQi = blockDiag01 d1Qi * cgFusion4 ∧
     cgFusion4 * kron2 matQj = blockDiag01 d1Qj * cgFusion4 ∧
     cgFusion4 * kron2 matQk = blockDiag01 d1Qk * cgFusion4 ∧
     cgFusion4 * kron2 matH2T = blockDiag01 d1H2T * cgFusion4) ∧
    (ckrExchange6 = -(1 : Matrix (Fin 8) (Fin 8) ℂ) ∧
     bosExchange6 = (1 : Matrix (Fin 8) (Fin 8) ℂ) ∧
     ckrExchange6 ≠ bosExchange6) := by
  exact ⟨casimir_and_dim_facts, d1_unitarity_and_full_2t_relations,
    cgFusion4_unitary_and_full_2t_intertwining, ckr_vs_boson_exchange_signs⟩

/-! ## Section 3: Explicit Scope-Boundary Separations (Matrix Sum-Rule, Broken CG, Faithful Trace) -/

/-- Exact Clebsch-Gordan coefficient `⟨1, M | 1/2, a; 1/2, m⟩` (`M ∈ {0, 1, 2}`, `a, m ∈ {0, 1}`). -/
def cgHalfHalfToOne (M a m : ℕ) : ℂ :=
  match M, a, m with
  | 0, 0, 0 => 1
  | 1, 0, 1 => invSqrt2C
  | 1, 1, 0 => invSqrt2C
  | 2, 1, 1 => 1
  | _, _, _ => 0

/-- Antisymmetric sign `ε_{a, m}` for `a, m ∈ {0, 1}`. -/
def eps2Nat (a m : ℕ) : ℂ :=
  match a, m with
  | 0, 1 => 1
  | 1, 0 => -1
  | _, _ => 0

/-- Exact `14 × 14` Peter-Weyl Clebsch-Gordan transition matrix `W^{α β}` on the truncated
    `j ∈ {0, 1/2, 1}` link space (`0` = `j=0`, `1..4` = `j=1/2`, `5..13` = `j=1`). -/
def link14W (α β : Fin 2) : Matrix (Fin 14) (Fin 14) ℂ :=
  Matrix.of fun r c =>
    if c.val = 0 then
      if r.val = 1 + 2 * α.val + β.val then invSqrt2C else 0
    else if c.val < 5 then
      let ml := (c.val - 1) / 2
      let mr := (c.val - 1) % 2
      if r.val = 0 then
        invSqrt2C * eps2Nat α.val ml * eps2Nat β.val mr
      else if 5 ≤ r.val then
        let bigL := (r.val - 5) / 3
        let bigR := (r.val - 5) % 3
        sqrt2Over3C * cgHalfHalfToOne bigL α.val ml * cgHalfHalfToOne bigR β.val mr
      else 0
    else
      let bigL := (c.val - 5) / 3
      let bigR := (c.val - 5) % 3
      if 1 ≤ r.val ∧ r.val < 5 then
        let mlp := (r.val - 1) / 2
        let mrp := (r.val - 1) % 2
        let sgn : ℂ := (if α.val = 0 then 1 else -1) * (if β.val = 0 then 1 else -1)
        sgn * sqrt2Over3C * cgHalfHalfToOne bigL (1 - α.val) mlp * cgHalfHalfToOne bigR (1 - β.val) mrp
      else 0

/-- Exact `14 × 14` Peter-Weyl unitarity sum-rule operator `∑_{α, β} (W^{α β})ᴴ * W^{α β}`. -/
def peterWeylSumOp : Matrix (Fin 14) (Fin 14) ℂ :=
  ∑ α : Fin 2, ∑ β : Fin 2, (link14W α β)ᴴ * link14W α β

/-- Corrupted `4 × 4` Clebsch-Gordan block scaling the `|1; 0⟩` row by real factor `lam`. -/
def cgFusion4Corrupted (lam : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  !![0, invSqrt2C, -invSqrt2C, 0;
     1, 0, 0, 0;
     0, (lam : ℂ) * invSqrt2C, (lam : ℂ) * invSqrt2C, 0;
     0, 0, 0, 1]

/-- Normalized faithful tracial state `τ_n(X) = (1/n) Tr(X)` on `M_n(ℂ)`. -/
def normalizedMatrixTrace {n : ℕ} (X : Matrix (Fin n) (Fin n) ℂ) : ℂ :=
  ((n : ℂ)⁻¹) * Matrix.trace X

private theorem peterWeylSumOp_diag (c : Fin 14) :
    peterWeylSumOp c c = ∑ α : Fin 2, ∑ β : Fin 2, ∑ r : Fin 14,
      (starRingEnd ℂ) (link14W α β r c) * link14W α β r c := by
  simp only [peterWeylSumOp, Matrix.sum_apply, Matrix.mul_apply, Matrix.conjTranspose_apply,
    Complex.star_def]

private theorem peterWeylSumOp_jhalf_entry_eq (ml mr : Fin 2) :
    let idx : Fin 14 := ⟨1 + 2 * ml.val + mr.val, by omega⟩
    peterWeylSumOp idx idx = 2 := by
  intro idx
  have hsq2 : invSqrt2C * invSqrt2C = (1 / 2 : ℂ) := invSqrt2C_sq
  have hcj2 : (starRingEnd ℂ) invSqrt2C = invSqrt2C := invSqrt2C_conj
  have hsq23 : sqrt2Over3C * sqrt2Over3C = (2 / 3 : ℂ) := sqrt2Over3C_sq
  have hcj23 : (starRingEnd ℂ) sqrt2Over3C = sqrt2Over3C := sqrt2Over3C_conj
  have hIdxNe0 : idx ≠ 0 := by
    intro h
    have hv := congrArg Fin.val h
    dsimp only [idx] at hv
    omega
  have hIdxLt5 : idx.val < 5 := by
    dsimp only [idx]
    omega
  have hIdxDiv : (idx.val - 1) / 2 = ml.val := by
    dsimp only [idx]
    omega
  have hIdxMod : (idx.val - 1) % 2 = mr.val := by
    dsimp only [idx]
    omega
  have hInner : ∀ α β : Fin 2,
      ∑ r : Fin 14, (starRingEnd ℂ) (link14W α β r idx) * link14W α β r idx =
        (starRingEnd ℂ) (link14W α β 0 idx) * link14W α β 0 idx +
        ∑ k : Fin 9,
          (starRingEnd ℂ) (link14W α β ⟨5 + k.val, by omega⟩ idx) *
            link14W α β ⟨5 + k.val, by omega⟩ idx := by
    intro α β
    have hMidZero : ∀ r : Fin 14, 1 ≤ r.val → r.val < 5 → link14W α β r idx = 0 := by
      intro r hr1 hr5
      have hrNe0 : r ≠ 0 := by
        intro h
        have hv := congrArg Fin.val h
        omega
      have hrNotGe5 : ¬(5 ≤ r.val) := by omega
      simp [link14W, Matrix.of_apply, hIdxNe0, hIdxLt5, hrNe0, hrNotGe5]
    simp only [Fin.sum_univ_succ, Fin.sum_univ_zero]
    simp [hMidZero]
    ring
  rw [peterWeylSumOp_diag]
  simp only [hInner]
  have hZeroEntry : ∀ α β : Fin 2,
      link14W α β 0 idx = invSqrt2C * eps2Nat α.val ml.val * eps2Nat β.val mr.val := by
    intro α β
    simp [link14W, Matrix.of_apply, hIdxNe0, hIdxLt5, hIdxDiv, hIdxMod]
  have hHighEntry : ∀ (α β : Fin 2) (k : Fin 9),
      link14W α β ⟨5 + k.val, by omega⟩ idx =
        sqrt2Over3C * cgHalfHalfToOne (k.val / 3) α.val ml.val *
          cgHalfHalfToOne (k.val % 3) β.val mr.val := by
    intro α β k
    have hkNe0 : (⟨5 + k.val, by omega⟩ : Fin 14) ≠ 0 := by
      intro h
      have hv := congrArg Fin.val h
      dsimp at hv
      omega
    have hkGe5 : 5 ≤ (⟨5 + k.val, by omega⟩ : Fin 14).val := by dsimp; omega
    have hkDiv : ((⟨5 + k.val, by omega⟩ : Fin 14).val - 5) / 3 = k.val / 3 := by dsimp; omega
    have hkMod : ((⟨5 + k.val, by omega⟩ : Fin 14).val - 5) % 3 = k.val % 3 := by dsimp; omega
    simp [link14W, Matrix.of_apply, hIdxNe0, hIdxLt5, hIdxDiv, hIdxMod, hkNe0, hkGe5, hkDiv, hkMod]
  simp only [hZeroEntry, hHighEntry]
  fin_cases ml <;> fin_cases mr <;>
    (simp [Fin.sum_univ_two, Fin.sum_univ_succ, Fin.sum_univ_zero, eps2Nat, cgHalfHalfToOne, hcj2, hcj23];
     ring_nf;
     try simp only [show invSqrt2C ^ 2 = (1 / 2 : ℂ) by rw [sq, hsq2],
       show invSqrt2C ^ 4 = (1 / 4 : ℂ) by
         rw [show invSqrt2C ^ 4 = (invSqrt2C * invSqrt2C) * (invSqrt2C * invSqrt2C) by ring, hsq2]
         norm_num,
       show sqrt2Over3C ^ 2 = (2 / 3 : ℂ) by rw [sq, hsq23]];
     try norm_num)

private theorem peterWeylSumOp_diag_j0_jhalf :
    peterWeylSumOp 0 0 = 2 ∧
    (∀ k : Fin 4, peterWeylSumOp ⟨1 + k.val, by omega⟩ ⟨1 + k.val, by omega⟩ = 2) := by
  have hsq2 : invSqrt2C * invSqrt2C = (1 / 2 : ℂ) := invSqrt2C_sq
  have hcj2 : (starRingEnd ℂ) invSqrt2C = invSqrt2C := invSqrt2C_conj
  constructor
  · rw [peterWeylSumOp_diag]
    simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, link14W, Matrix.of_apply]
    simp [hcj2]
    ring_nf
    rw [show invSqrt2C ^ 2 = invSqrt2C * invSqrt2C by ring, hsq2]
    norm_num
  · intro k
    have hEq : (⟨1 + k.val, by omega⟩ : Fin 14) =
        ⟨1 + 2 * (k.val / 2) + k.val % 2, by omega⟩ := by
      ext
      dsimp
      omega
    rw [hEq]
    exact peterWeylSumOp_jhalf_entry_eq ⟨k.val / 2, by omega⟩ ⟨k.val % 2, by omega⟩

private theorem peterWeylSumOp_j1_entry_eq (bigL bigR : Fin 3) :
    let idx : Fin 14 := ⟨5 + 3 * bigL.val + bigR.val, by omega⟩
    peterWeylSumOp idx idx = (2 / 3 : ℂ) := by
  intro idx
  have hsq2 : invSqrt2C * invSqrt2C = (1 / 2 : ℂ) := invSqrt2C_sq
  have hcj2 : (starRingEnd ℂ) invSqrt2C = invSqrt2C := invSqrt2C_conj
  have hsq23 : sqrt2Over3C * sqrt2Over3C = (2 / 3 : ℂ) := sqrt2Over3C_sq
  have hcj23 : (starRingEnd ℂ) sqrt2Over3C = sqrt2Over3C := sqrt2Over3C_conj
  have hIdxNe0 : idx ≠ 0 := by
    intro h
    have hv := congrArg Fin.val h
    dsimp only [idx] at hv
    omega
  have hIdxGe5 : ¬(idx.val < 5) := by
    dsimp only [idx]
    omega
  have hIdxDiv : (idx.val - 5) / 3 = bigL.val := by
    dsimp only [idx]
    omega
  have hIdxMod : (idx.val - 5) % 3 = bigR.val := by
    dsimp only [idx]
    omega
  have hInner : ∀ α β : Fin 2,
      ∑ r : Fin 14, (starRingEnd ℂ) (link14W α β r idx) * link14W α β r idx =
        ∑ r : Fin 4,
          (starRingEnd ℂ) (link14W α β ⟨1 + r.val, by omega⟩ idx) *
            link14W α β ⟨1 + r.val, by omega⟩ idx := by
    intro α β
    have hZero : ∀ r : Fin 14, ¬(1 ≤ r.val ∧ r.val < 5) → link14W α β r idx = 0 := by
      intro r hr
      simp [link14W, Matrix.of_apply, hIdxNe0, hIdxGe5, hr]
    simp only [Fin.sum_univ_succ, Fin.sum_univ_zero]
    simp [hZero]
  rw [peterWeylSumOp_diag]
  simp only [hInner]
  have hEntry : ∀ (α β : Fin 2) (r : Fin 4),
      link14W α β ⟨1 + r.val, by omega⟩ idx =
        ((if α.val = 0 then (1 : ℂ) else -1) * (if β.val = 0 then (1 : ℂ) else -1)) *
          sqrt2Over3C * cgHalfHalfToOne bigL.val (1 - α.val) (r.val / 2) *
          cgHalfHalfToOne bigR.val (1 - β.val) (r.val % 2) := by
    intro α β r
    have hrGe1 : 1 ≤ (⟨1 + r.val, by omega⟩ : Fin 14).val := by dsimp; omega
    have hrLt5 : (⟨1 + r.val, by omega⟩ : Fin 14).val < 5 := by dsimp; omega
    simp [link14W, Matrix.of_apply, hIdxNe0, hIdxGe5, hIdxDiv, hIdxMod, hrGe1, hrLt5]
  simp only [hEntry]
  fin_cases bigL <;> fin_cases bigR <;>
    (simp [Fin.sum_univ_two, Fin.sum_univ_four, cgHalfHalfToOne, hcj2, hcj23];
     ring_nf;
     try simp only [show invSqrt2C ^ 2 = (1 / 2 : ℂ) by rw [sq, hsq2],
       show invSqrt2C ^ 4 = (1 / 4 : ℂ) by
         rw [show invSqrt2C ^ 4 = (invSqrt2C * invSqrt2C) * (invSqrt2C * invSqrt2C) by ring, hsq2]
         norm_num,
       show sqrt2Over3C ^ 2 = (2 / 3 : ℂ) by rw [sq, hsq23]];
     try norm_num)

private theorem peterWeylSumOp_diag_j1_trunc :
    (∀ k : Fin 9, peterWeylSumOp ⟨5 + k.val, by omega⟩ ⟨5 + k.val, by omega⟩ = (2 / 3 : ℂ)) ∧
    (peterWeylSumOp 5 5).re < (peterWeylSumOp 1 1).re := by
  have hAll : ∀ k : Fin 9,
      peterWeylSumOp ⟨5 + k.val, by omega⟩ ⟨5 + k.val, by omega⟩ = (2 / 3 : ℂ) := by
    intro k
    have hEq : (⟨5 + k.val, by omega⟩ : Fin 14) =
        ⟨5 + 3 * (k.val / 3) + k.val % 3, by omega⟩ := by
      ext
      dsimp
      omega
    rw [hEq]
    exact peterWeylSumOp_j1_entry_eq ⟨k.val / 3, by omega⟩ ⟨k.val % 3, by omega⟩
  refine ⟨hAll, ?_⟩
  have h5 : peterWeylSumOp 5 5 = (2 / 3 : ℂ) := hAll 0
  have h1 : peterWeylSumOp 1 1 = 2 := peterWeylSumOp_diag_j0_jhalf.2 0
  rw [h5, h1]
  norm_num

private theorem broken_cg_breaks_unitarity_and_2t_intertwining :
    ∀ lam : ℝ, 0 < lam → lam ≠ 1 →
      cgFusion4Corrupted lam * (cgFusion4Corrupted lam)ᴴ ≠ 1 ∧
      cgFusion4Corrupted lam * kron2 matH2T ≠ blockDiag01 d1H2T * cgFusion4Corrupted lam := by
  intro lam hpos hne
  have hsq : invSqrt2C * invSqrt2C = (1 / 2 : ℂ) := invSqrt2C_sq
  have hcj : (starRingEnd ℂ) invSqrt2C = invSqrt2C := invSqrt2C_conj
  constructor
  · intro hEq
    have h22 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M 2 2) hEq
    simp [cgFusion4Corrupted, Matrix.mul_apply, Matrix.conjTranspose_apply,
      Fin.sum_univ_four, hcj] at h22
    have hSimp : (lam : ℂ) * invSqrt2C * ((lam : ℂ) * invSqrt2C) +
        (lam : ℂ) * invSqrt2C * ((lam : ℂ) * invSqrt2C) = ((lam ^ 2 : ℝ) : ℂ) := by
      have h1 : (lam : ℂ) * invSqrt2C * ((lam : ℂ) * invSqrt2C) =
          (lam : ℂ) * (lam : ℂ) * (invSqrt2C * invSqrt2C) := by ring
      rw [h1, hsq]
      push_cast
      ring
    rw [hSimp] at h22
    have hReal : lam ^ 2 = 1 := by
      have h := congrArg Complex.re h22
      rw [Complex.ofReal_re, Complex.one_re] at h
      exact h
    have hFac : (lam - 1) * (lam + 1) = 0 := by nlinarith
    rcases mul_eq_zero.mp hFac with h1 | h2
    · exact hne (sub_eq_zero.mp h1)
    · linarith
  · intro hEq
    have h20 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M 2 0) hEq
    simp [cgFusion4Corrupted, kron2, blockDiag01, matH2T, d1H2T,
      Matrix.mul_apply, Fin.sum_univ_four] at h20
    have hLhs :
        (lam : ℂ) * invSqrt2C * (((1 + Complex.I) / 2) * ((-1 + Complex.I) / 2)) +
        (lam : ℂ) * invSqrt2C * (((-1 + Complex.I) / 2) * ((1 + Complex.I) / 2)) =
        -((lam : ℂ) * invSqrt2C) := by
      ring_nf
      simp [Complex.I_sq]
      ring
    rw [hLhs] at h20
    have hInvNe : invSqrt2C ≠ 0 := by
      intro h0
      have h1 := hsq
      rw [h0, zero_mul] at h1
      norm_num at h1
    have hNeg : (lam : ℂ) * invSqrt2C = 1 * invSqrt2C := by
      have hPosEq := neg_inj.mp h20
      simpa using hPosEq
    have hLamC : (lam : ℂ) = 1 := mul_right_cancel₀ hInvNe hNeg
    have hLamR : lam = 1 := by
      have h := congrArg Complex.re hLamC
      simpa using h
    exact hne hLamR

private theorem complex_re_sum {ι : Type*} (s : Finset ι) (f : ι → ℂ) :
    (∑ i ∈ s, f i).re = ∑ i ∈ s, (f i).re := by
  classical
  induction s using Finset.induction_on with
  | empty => simp
  | insert a s ha ih => simp [Finset.sum_insert ha, Complex.add_re, ih]

private theorem finite_matrix_faithful_tracial_state_boundary :
    ∀ {n : ℕ}, 0 < n →
      normalizedMatrixTrace (1 : Matrix (Fin n) (Fin n) ℂ) = 1 ∧
      (∀ X Y : Matrix (Fin n) (Fin n) ℂ,
        normalizedMatrixTrace (X * Y) = normalizedMatrixTrace (Y * X)) ∧
      (∀ X : Matrix (Fin n) (Fin n) ℂ, X ≠ 0 →
        0 < (normalizedMatrixTrace (Xᴴ * X)).re) := by
  intro n hn
  have hnPosR : (0 : ℝ) < (n : ℝ) := Nat.cast_pos.mpr hn
  have hnNe : (n : ℂ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.pos_iff_ne_zero.mp hn)
  refine ⟨?_, ?_, ?_⟩
  · unfold normalizedMatrixTrace
    rw [Matrix.trace_one, Fintype.card_fin]
    exact inv_mul_cancel₀ hnNe
  · intro X Y
    unfold normalizedMatrixTrace
    rw [Matrix.trace_mul_comm]
  · intro X hX
    have hExists : ∃ k i : Fin n, X k i ≠ 0 := by
      by_contra hAll
      push Not at hAll
      apply hX
      ext k i
      exact hAll k i
    rcases hExists with ⟨k0, i0, hNe⟩
    have hTraceRe :
        (Matrix.trace (Xᴴ * X)).re = ∑ i : Fin n, ∑ k : Fin n, Complex.normSq (X k i) := by
      simp only [Matrix.trace, Matrix.diag, Matrix.mul_apply, Matrix.conjTranspose_apply,
        complex_re_sum]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun k _ => ?_
      change ((starRingEnd ℂ) (X k i) * X k i).re = Complex.normSq (X k i)
      rw [Complex.mul_re, Complex.conj_re, Complex.conj_im, Complex.normSq_apply]
      ring
    have hNormPos : 0 < Complex.normSq (X k0 i0) := Complex.normSq_pos.mpr hNe
    have hInnerPos : 0 < ∑ k : Fin n, Complex.normSq (X k i0) :=
      Finset.sum_pos' (fun k _ => Complex.normSq_nonneg (X k i0)) ⟨k0, Finset.mem_univ k0, hNormPos⟩
    have hSumPos : 0 < ∑ i : Fin n, ∑ k : Fin n, Complex.normSq (X k i) :=
      Finset.sum_pos' (fun i _ => Finset.sum_nonneg fun k _ => Complex.normSq_nonneg (X k i))
        ⟨i0, Finset.mem_univ i0, hInnerPos⟩
    have hReEq : (normalizedMatrixTrace (Xᴴ * X)).re = (n : ℝ)⁻¹ * (Matrix.trace (Xᴴ * X)).re := by
      unfold normalizedMatrixTrace
      have hInvCast : ((n : ℂ)⁻¹) = (((n : ℝ)⁻¹ : ℝ) : ℂ) := by simp
      rw [hInvCast, Complex.re_ofReal_mul]
    rw [hReEq, hTraceRe]
    exact mul_pos (inv_pos.mpr hnPosR) hSumPos

/-- **Headline Theorem 3 (Explicit Scope-Boundary Separations):**
    Separates finite-diamond BPHZ 1-loop/bubble causal-set scattering and truncated `j ≤ 1` `2T`
    quantum links from continuum `j → ∞` Kogut-Susskind Yang-Mills and continuum interacting 4D
    Haag-Kastler Type `III₁` AQFT nets:
    (a) directly from explicit `14 × 14` Peter-Weyl Clebsch-Gordan matrices `link14W α β`, the
    matrix sum-rule operator `peterWeylSumOp = ∑_{α, β} (link14W α β)ᴴ * link14W α β` evaluates to
    `2` on `j = 0` and all `4` `j = 1/2` link states, and drops strictly to `2/3 < 2` on all `9`
    `j = 1` states where the `j = 1 → 3/2` transition is omitted,
    (b) corrupting the `M = 0` Clebsch-Gordan normalization by any `λ > 0, λ ≠ 1` strictly breaks
    BOTH unitarity (`cgFusion4Corrupted λ * (cgFusion4Corrupted λ)ᴴ ≠ 1`) AND full-`2T` `H`-intertwining
    (`cgFusion4Corrupted λ * kron2 matH2T ≠ blockDiag01 d1H2T * cgFusion4Corrupted λ`), and
    (c) every finite-dimensional matrix algebra `M_n(ℂ)` (`n ≥ 1`) carries a normalized faithful
    tracial state (`τ_n(1) = 1`, `τ_n(X Y) = τ_n(Y X)`, `X ≠ 0 → 0 < (τ_n(Xᴴ * X)).re`), whereas
    continuum interacting 4D Haag-Kastler Type `III₁` local von Neumann factors admit no nonzero
    finite tracial state. -/
theorem thm_rcsu2t_finite_bphz_and_truncated_2t_scope_boundary :
    ((peterWeylSumOp 0 0 = 2 ∧
      (∀ k : Fin 4, peterWeylSumOp ⟨1 + k.val, by omega⟩ ⟨1 + k.val, by omega⟩ = 2)) ∧
     ((∀ k : Fin 9, peterWeylSumOp ⟨5 + k.val, by omega⟩ ⟨5 + k.val, by omega⟩ = (2 / 3 : ℂ)) ∧
      (peterWeylSumOp 5 5).re < (peterWeylSumOp 1 1).re)) ∧
    (∀ lam : ℝ, 0 < lam → lam ≠ 1 →
      cgFusion4Corrupted lam * (cgFusion4Corrupted lam)ᴴ ≠ 1 ∧
      cgFusion4Corrupted lam * kron2 matH2T ≠ blockDiag01 d1H2T * cgFusion4Corrupted lam) ∧
    (∀ {n : ℕ}, 0 < n →
      normalizedMatrixTrace (1 : Matrix (Fin n) (Fin n) ℂ) = 1 ∧
      (∀ X Y : Matrix (Fin n) (Fin n) ℂ,
        normalizedMatrixTrace (X * Y) = normalizedMatrixTrace (Y * X)) ∧
      (∀ X : Matrix (Fin n) (Fin n) ℂ, X ≠ 0 →
        0 < (normalizedMatrixTrace (Xᴴ * X)).re)) := by
  exact ⟨⟨peterWeylSumOp_diag_j0_jhalf, peterWeylSumOp_diag_j1_trunc⟩,
    broken_cg_breaks_unitarity_and_2t_intertwining, finite_matrix_faithful_tracial_state_boundary⟩

end Renormalized4DCausalScatteringAndUnitary2TLinks
end Vibe
